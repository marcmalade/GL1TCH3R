import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import vm from 'node:vm';
import { stampServiceWorker } from '../scripts/stamp-service-worker.mjs';

const tmp = resolve(tmpdir());
const root = await mkdtemp(join(tmp, 'gl1tch3r-test-'));
const template = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
const staticPaths = [
  'index.html', 'manifest.webmanifest', 'logo.png',
  'icon.svg', 'icon-192.png', 'icon-512.png'
];
const assetPaths = ['assets/index-hash.js', 'assets/index-hash.css', 'assets/extra/hls-hash.js'];

try {
  await mkdir(join(root, 'assets', 'extra'), { recursive: true });
  for (const path of [...staticPaths, ...assetPaths]) await writeFile(join(root, path), path);
  const worker = join(root, 'sw.js');
  await writeFile(worker, template);
  const version = await stampServiceWorker(root);
  const script = await readFile(worker, 'utf8');

  // A changed HTML shell can keep the same asset names but still needs a new worker.
  await writeFile(join(root, 'index.html'), 'changed HTML');
  await writeFile(worker, template);
  assert.notEqual(await stampServiceWorker(root), version);

  const events = new Map();
  const data = new Map();
  let active;
  let installed = false;
  let clientsClaimed = false;
  const deleted = [];
  const offline = new Error('offline');
  vm.runInNewContext(script, {
    URL,
    self: {
      location: { origin: 'https://gl1tch3r.test' },
      addEventListener(name, callback) { events.set(name, callback); },
      skipWaiting() { installed = true; },
      clients: { claim() { clientsClaimed = true; } }
    },
    caches: {
      async open(name) {
        active = name;
        return {
          async addAll(paths) { for (const path of paths) data.set(path, path); },
          async match(path) { return data.get(path); }
        };
      },
      async keys() { return [version, 'gl1tch3r-v19', 'unrelated-app']; },
      async delete(key) { deleted.push(key); }
    },
    fetch: async () => { throw offline; }
  });
  async function lifecycle(name) {
    let promise;
    events.get(name)({ waitUntil(task) { promise = task; } });
    await promise;
  }
  function request(path, mode = 'same-origin') {
    let response;
    const url = new URL(path, 'https://gl1tch3r.test').href;
    events.get('fetch')({ request: { url, mode, method: 'GET' }, respondWith(promise) { response = promise; } });
    return response;
  }

  await lifecycle('install');
  assert.equal(installed, true);
  assert.equal(active, version);
  assert.deepEqual([...data.keys()].sort(), [...staticPaths, ...assetPaths].map(p => '/' + p).sort(),
    'the first installation must cache every hashed app chunk before it controls the page');
  await lifecycle('activate');
  assert.equal(clientsClaimed, true);
  assert.deepEqual(deleted, ['gl1tch3r-v19']);
  assert.equal(await request('/index.html?offline=1', 'navigate'), '/index.html');
  for (const path of assetPaths) assert.equal(await request('/' + path), '/' + path);
  assert.equal(request('/missing.js'), undefined, 'do not serve index.html as script');
  assert.equal(request('https://elsewhere.test/stream.m3u8'), undefined, 'leave external media to the browser');
} finally {
  if (dirname(resolve(root)) === tmp) await rm(root, { recursive: true, force: true });
}

console.log('Production PWA offline bootstrap OK');
