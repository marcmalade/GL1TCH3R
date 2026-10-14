import assert from 'node:assert/strict';
import {
  AudioEngine,
  controlResponseGain,
  frequencyToPitchControl,
  releaseCoefficient
} from '../src/audio.js';

function createEngine(mode) {
  const audioElement = { pause() {}, play() { return Promise.resolve(); } };
  const engine = new AudioEngine(audioElement);
  engine.isAndroid = mode === 'system';
  engine.mode = mode;
  engine.setSensitivity(2.2);
  engine.setMicrophoneGate(-50);
  engine.setRelease(160);
  engine.setResponse({ transient: 1.9, lead: 1.5 });
  return engine;
}

function spectrum(engine, bins) {
  engine.frequencyData.fill(0);
  for (const [start, end, value] of bins) engine.frequencyData.fill(value, start, end);
}

assert.equal(frequencyToPitchControl(50), 0, '50 Hz doit être le début de la course pitch');
assert.equal(frequencyToPitchControl(10000), 1, '10 kHz doit être la fin de la course pitch');
assert.ok(controlResponseGain(0.5, 0.5, 2.2, 3, 0.08, 1.8) < 0.1);
assert.equal(controlResponseGain(2.2, 0.5, 2.2, 3, 0.08, 1.8), 1);
assert.ok(controlResponseGain(3, 0.5, 2.2, 3, 0.08, 1.8) > 1.7);
assert.ok(releaseCoefficient(40) > releaseCoefficient(800) * 10,
  'un release court doit revenir au repos beaucoup plus vite');

const sweep = createEngine('microphone');
const sweepControls = [50, 100, 250, 1000, 4000, 10000].map((frequency) => {
  sweep.frequencyData.fill(2);
  const bin = Math.max(1, Math.min(106, Math.round(frequency / (48000 / 512))));
  sweep.frequencyData[bin] = 245;
  if (bin > 1) sweep.frequencyData[bin - 1] = 76;
  if (bin < sweep.frequencyData.length - 1) sweep.frequencyData[bin + 1] = 76;
  return sweep.dominantPitch(50, 10000);
});
for (let index = 1; index < sweepControls.length; index += 1) {
  assert.ok(sweepControls[index] >= sweepControls[index - 1] - 0.015,
    `le sweep pitch doit être monotone: ${sweepControls.join(', ')}`);
}
assert.ok(sweepControls[0] < 0.16, `les graves doivent rester en bas de course: ${sweepControls[0]}`);
assert.ok(sweepControls.at(-1) > 0.96, `10 kHz doit atteindre le haut de course: ${sweepControls.at(-1)}`);

const mic = createEngine('microphone');
// A very light gate should reject only the tablet's electrical/room floor.
spectrum(mic, [[1, 20, 3]]);
const micSilence = mic.analyseMicrophone(0.003, true);
assert.ok(micSilence.every((value) => value === 0), 'le gate micro doit fermer le bruit de fond');

const adjustableGate = createEngine('microphone');
spectrum(adjustableGate, [[1, 20, 24]]);
adjustableGate.setMicrophoneGate(-72);
const openGate = adjustableGate.analyseMicrophone(0.006, true);
assert.ok(openGate[3] > 0.15, `un gate ouvert doit laisser passer un signal discret: ${openGate[3]}`);
adjustableGate.resetAnalysis();
adjustableGate.setMicrophoneGate(-30);
spectrum(adjustableGate, [[1, 20, 72]]);
const closedGate = adjustableGate.analyseMicrophone(0.018, true);
assert.ok(closedGate.every((value) => value === 0), 'un gate fort doit rejeter le même environnement');

const heldTone = createEngine('microphone');
heldTone.setMicrophoneGate(-50);
spectrum(heldTone, [[2, 12, 62], [12, 38, 48]]);
for (let i = 0; i < 24; i += 1) heldTone.analyseMicrophone(0.008, true);
const stableTone = heldTone.analyseMicrophone(0.008, true);
assert.ok(stableTone[3] > 0.45, `une note tenue doit garder un corps stable: ${stableTone[3]}`);
for (let i = 0; i < 4; i += 1) {
  spectrum(heldTone, [[2, 12, 2], [12, 38, 2]]);
  heldTone.analyseMicrophone(0.0004, true);
}
const heldRelease = heldTone.analyseMicrophone(0.0004, true);
assert.ok(heldRelease[3] > 0.08, `le hold doit éviter une coupure abrupte: ${heldRelease[3]}`);
for (let i = 0; i < 40; i += 1) heldTone.analyseMicrophone(0.0001, true);
const releasedTone = heldTone.analyseMicrophone(0.0001, true);
assert.ok(releasedTone.every((value) => value === 0), 'le release dynamique doit finalement refermer le silence');

function microphoneTail(releaseMs) {
  const engine = createEngine('microphone');
  engine.setRelease(releaseMs);
  spectrum(engine, [[2, 12, 62], [12, 38, 48]]);
  for (let i = 0; i < 24; i += 1) engine.analyseMicrophone(0.008, true);
  let result;
  for (let i = 0; i < 12; i += 1) {
    spectrum(engine, [[2, 12, 2], [12, 38, 2]]);
    result = engine.analyseMicrophone(0.0001, true);
  }
  return result;
}

const fastTail = microphoneTail(40);
const slowTail = microphoneTail(800);
assert.equal(fastTail[3], 0, 'le release minimal doit couper franchement le silence');
assert.ok(slowTail[3] > 0.15, `le release long doit conserver une traîne visible: ${slowTail[3]}`);

for (let i = 0; i < 4; i += 1) {
  spectrum(mic, [[1, 7, 80], [7, 24, 58], [24, 55, 34]]);
  mic.analyseMicrophone(0.018, true);
}
const lowVoice = mic.analyseMicrophone(0.018, true);
spectrum(mic, [[2, 10, 46], [10, 34, 92], [34, 62, 68]]);
const highVoice = mic.analyseMicrophone(0.024, true);
assert.ok(lowVoice[3] > 0.4, `voix ordinaire trop faible: ${lowVoice[3]}`);
assert.ok(highVoice[6] > lowVoice[6], 'la hauteur spectrale doit suivre une voix plus aiguë');
assert.ok(highVoice[7] > 0.45, `le changement de hauteur doit produire un soubresaut: ${highVoice[7]}`);

const music = createEngine('system');
for (let i = 0; i < 36; i += 1) {
  spectrum(music, [[1, 9, 175], [9, 42, 168], [42, 160, 142]]);
  music.analyseMusic(0.78, true);
}
const denseBed = music.analyseMusic(0.78, true);
assert.ok(denseBed[3] > 0.1 && denseBed[3] < 0.42,
  `un fond musical dense doit garder une large réserve dynamique sans compression: ${denseBed[3]}`);
assert.ok(denseBed[4] < 0.08, `un fond musical stable ne doit pas simuler un impact: ${denseBed[4]}`);
spectrum(music, [[1, 9, 235], [9, 42, 205], [42, 160, 190]]);
const musicPeak = music.analyseMusic(0.96, true);
assert.ok(musicPeak[4] > 0.75, `une crête musicale doit déclencher un impact: ${musicPeak[4]}`);
assert.ok(musicPeak[7] > 0.75, `une valeur extrême doit être exposée aux shaders: ${musicPeak[7]}`);

function musicAtSettings(sensitivity, transient, lead) {
  const engine = createEngine('system');
  engine.setSensitivity(sensitivity);
  engine.setResponse({ transient, lead });
  for (let i = 0; i < 36; i += 1) {
    spectrum(engine, [[1, 9, 175], [9, 42, 168], [42, 160, 142]]);
    engine.analyseMusic(0.78, true);
  }
  const bed = engine.analyseMusic(0.78, true);
  spectrum(engine, [[1, 9, 235], [9, 42, 215], [42, 160, 205]]);
  return { bed, peak: engine.analyseMusic(0.96, true) };
}

const minimumMusic = musicAtSettings(0.5, 0.5, 0.5);
const maximumMusic = musicAtSettings(3, 3, 2.5);
assert.ok(minimumMusic.bed[3] < 0.06, `la sensibilité minimale doit réellement calmer le fond: ${minimumMusic.bed[3]}`);
assert.ok(maximumMusic.bed[3] > minimumMusic.bed[3] * 8,
  `la sensibilité maximale doit être visiblement distincte: ${minimumMusic.bed[3]} / ${maximumMusic.bed[3]}`);
assert.ok(minimumMusic.peak[4] < 0.08, `les impacts minimum doivent rester rares: ${minimumMusic.peak[4]}`);
assert.ok(maximumMusic.peak[4] > 0.9, `les impacts maximum doivent frapper franchement: ${maximumMusic.peak[4]}`);
assert.ok(maximumMusic.peak[5] > minimumMusic.peak[5] * 8,
  `voix/lead doit avoir une vraie course: ${minimumMusic.peak[5]} / ${maximumMusic.peak[5]}`);

console.log('Audio profiles OK', {
  pitchSweep: sweepControls.map((value) => Number(value.toFixed(3))),
  micGate: micSilence[3],
  adjustableGate: [Number(openGate[3].toFixed(3)), closedGate[3]],
  heldTone: [Number(stableTone[3].toFixed(3)), Number(heldRelease[3].toFixed(3)), releasedTone[3]],
  releaseTail: [fastTail[3], Number(slowTail[3].toFixed(3))],
  micPitchJump: Number(highVoice[7].toFixed(3)),
  musicBed: Number(denseBed[3].toFixed(3)),
  musicPeak: Number(musicPeak[4].toFixed(3))
});
