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
