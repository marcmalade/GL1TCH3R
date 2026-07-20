import assert from 'node:assert/strict';
import { SCENE_NAMES, SCENE_PROGRAM_KEYS, createSeededRandom, densityControlToScale, generatePresetId } from '../src/engine.js';

assert.equal(SCENE_NAMES.length, 66, 'le vocabulaire de base doit contenir 66 familles');
assert.equal(SCENE_PROGRAM_KEYS.length, 12, 'les 12 variantes graphiques doivent pouvoir être préchargées');
assert.equal(new Set(SCENE_PROGRAM_KEYS).size, 12, 'chaque variante graphique doit être unique');

const first = createSeededRandom('G8-SACRED-GEOMETRY');
const second = createSeededRandom('G8-SACRED-GEOMETRY');
const sequenceA = Array.from({ length: 48 }, () => first());
const sequenceB = Array.from({ length: 48 }, () => second());
assert.deepEqual(sequenceA, sequenceB, 'un même ID doit régénérer exactement la même suite');
assert.ok(sequenceA.every((value) => value >= 0 && value < 1), 'les paramètres doivent rester normalisés');

const ids = new Set(Array.from({ length: 24 }, () => generatePresetId()));
assert.equal(ids.size, 24, 'les IDs successifs doivent être distincts');
assert.ok([...ids].every((id) => /^G8-[0-9A-Z]{7}-[0-9A-Z]{7}$/.test(id)), 'format ID invalide');
assert.ok(densityControlToScale(0.15) < 0.1, 'la densité minimale doit être réellement clairsemée');
assert.equal(densityControlToScale(0.75), 0.75, 'la densité historique doit rester le point neutre');
assert.ok(densityControlToScale(1.65) > 1.75, 'la densité maximale doit enrichir franchement la trame');

console.log('Generative seeds OK', { families: SCENE_NAMES.length, sample: [...ids][0] });
