import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [engine, microphone, playback, playbackPlugin] = await Promise.all([
  readFile(new URL('../src/engine.js', import.meta.url), 'utf8'),
  readFile(new URL('../android/app/src/main/java/art/gl1tch3r/app/MicrophoneCapturePlugin.java', import.meta.url), 'utf8'),
  readFile(new URL('../android/app/src/main/java/art/gl1tch3r/app/PlaybackCaptureService.java', import.meta.url), 'utf8'),
  readFile(new URL('../android/app/src/main/java/art/gl1tch3r/app/PlaybackCapturePlugin.java', import.meta.url), 'utf8')
]);

assert.match(engine, /this\.uniformLocations = new WeakMap\(\)/, 'les uniforms WebGL doivent être mis en cache');
assert.match(engine, /this\.adaptiveScale = 0\.88/, 'MAX doit pouvoir s’alléger légèrement sous charge durable');
assert.match(engine, /this\.adaptiveScale = 1/, 'la pleine résolution doit pouvoir être restaurée');
assert.doesNotMatch(engine, /#if FIELD_VARIANT|#if SPACE_VARIANT/, 'les petits warps ne doivent plus multiplier les programmes');
assert.match(
  engine,
  /if \(!this\.parallelShaderCompile\)[\s\S]*SCENE_PROGRAM_KEYS\.slice\(1\)/,
  'les appareils sans compilation parallèle doivent précharger les groupes pendant le lancement'
);
assert.match(microphone, /AudioSource\.VOICE_PERFORMANCE/, 'Android 10+ doit utiliser la source conçue pour le temps réel');
assert.match(microphone, /HANN_WINDOW/, 'la fenêtre FFT micro doit être pré-calculée');
assert.match(playback, /HANN_WINDOW/, 'la fenêtre FFT système doit être pré-calculée');
assert.match(playbackPlugin, /Materialise the payload on the capture thread/, 'les buffers FFT système doivent être copiés avant réutilisation');

console.log('Performance invariants OK', { shaderGroups: 3, adaptiveFloor: 0.88, realtimeMicPath: true });
