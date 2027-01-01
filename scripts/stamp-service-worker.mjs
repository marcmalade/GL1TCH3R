import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const staticFiles = [
  'index.html', 'manifest.webmanifest', 'logo.png',
  'icon.svg', 'icon-192.png', 'icon-512.png'
];

async function findAssets(root, dir = 'assets') {
  const entries = await readdir(join(root, dir), { withFileTypes: true });
  const result = await Promise.all(entries.map((entry) => {
    const path = dir + '/' + entry.name;
    return entry.isDirectory() ? findAssets(root, path) : [path];
  }));
  return result.flat();
}

export async function stampServiceWorker(root) {
  const worker = join(root, 'sw.js');
  const template = await readFile(worker, 'utf8');
  const cacheMarker = "/* build-cache */ 'gl1tch3r-dev'";
  const shellMarker = '/* build-shell */ []';
  if (!template.includes(cacheMarker) || !template.includes(shellMarker)) {
    throw new Error('Expected the GL1TCH3R service worker build template.');
  }

  const paths = [...staticFiles, ...await findAssets(root)].sort();
  const hash = createHash('sha256').update(template);
  for (const path of paths) {
    hash.update('\0' + path + '\0').update(await readFile(join(root, path)));
  }
  const version = 'gl1tch3r-' + hash.digest('hex').slice(0, 16);
  await writeFile(worker, template
    .replace(cacheMarker, JSON.stringify(version))
    .replace(shellMarker, JSON.stringify(paths.map((path) => '/' + path))), 'utf8');
  return version;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log('Offline cache version:', await stampServiceWorker(resolve('dist')));
}
