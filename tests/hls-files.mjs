import assert from 'node:assert/strict';
import { createLocalHlsBundle, isHlsManifest } from '../src/hls-files.js';

const playlist = new File([
  '#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="key.bin"\n#EXTINF:1,\nsegments/part01.ts\n#EXT-X-ENDLIST'
], 'show.m3u8', { type: 'application/vnd.apple.mpegurl' });
const segment = new File(['segment'], 'part01.ts', { type: 'video/mp2t' });
Object.defineProperty(segment, 'webkitRelativePath', { value: 'segments/part01.ts' });
const key = new File(['key'], 'key.bin', { type: 'application/octet-stream' });

assert.equal(isHlsManifest(playlist), true);
assert.equal(isHlsManifest(new File(['x'], 'track.mp3')), false);

const bundle = await createLocalHlsBundle([segment, key, playlist]);
const rewritten = await (await fetch(bundle.url)).text();
assert.match(rewritten, /#EXT-X-KEY:METHOD=AES-128,URI="blob:/);
assert.match(rewritten, /\nblob:[^\n]+\n#EXT-X-ENDLIST/);
bundle.revoke();

await assert.rejects(
  createLocalHlsBundle([playlist, key]),
  /Segment HLS introuvable.*part01\.ts/
);

console.log('Local HLS bundle OK', { playlist: '.m3u8', localSegments: true, keyUri: true });

{
  const makeFile = (name, path, body) => {
    const file = new File([body], name);
    Object.defineProperty(file, 'webkitRelativePath', { value: path });
    return file;
  };
  const manifest = makeFile('show.m3u8', 'show/levels/show.m3u8',
    '#EXTM3U\n#EXTINF:1,\n../shared/part%2001.ts?version=1\n#EXT-X-ENDLIST');
  const actual = makeFile('part 01.ts', 'show/shared/part 01.ts', 'right segment');
  const decoy = makeFile('part 01.ts', 'show/levels/shared/part 01.ts', 'wrong segment');
  const nested = await createLocalHlsBundle([manifest, actual, decoy]);
  try {
    const text = await (await fetch(nested.url)).text();
    const blobUri = text.split('\n').find((line) => line.startsWith('blob:'));
    assert.equal(await (await fetch(blobUri)).text(), 'right segment',
      'resolve .. relative to the selected manifest, not the manifest folder without ..');
  } finally {
    nested.revoke();
  }
}
