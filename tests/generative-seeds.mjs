import assert from 'node:assert/strict';
import { SCENE_NAMES, createSeededRandom, generatePresetId } from '../src/engine.js';

assert.equal(SCENE_NAMES.length, 66, 'le vocabulaire de base doit contenir 66 familles');

const first = createSeededRandom('G8-SACRED-GEOMETRY');
const second = createSeededRandom('G8-SACRED-GEOMETRY');
const sequenceA = Array.from({ length: 48 }, () => first());
const sequenceB = Array.from({ length: 48 }, () => second());
assert.deepEqual(sequenceA, sequenceB, 'un même ID doit régénérer exactement la même suite');
assert.ok(sequenceA.every((value) => value >= 0 && value < 1), 'les paramètres doivent rester normalisés');

const ids = new Set(Array.from({ length: 24 }, () => generatePresetId()));
assert.equal(ids.size, 24, 'les IDs successifs doivent être distincts');
assert.ok([...ids].every((id) => /^G8-[0-9A-Z]{7}-[0-9A-Z]{7}$/.test(id)), 'format ID invalide');

console.log('Generative seeds OK', { families: SCENE_NAMES.length, sample: [...ids][0] });
