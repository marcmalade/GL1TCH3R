import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value))
};

const { PresetLibrary } = await import('../src/presets.js');
const library = new PresetLibrary();
const settings = {
  sensitivity: 2.4,
  micGateDb: -46,
  releaseMs: 180,
  transient: 2.1,
  lead: 1.7,
  density: 0.66,
  resolution: 'max',
  colors: true
};
const engine = {
  schema: 8,
  id: 'G8-TEST777-PI31415',
  model: 52,
  seed: 7.072026,
  math: [0.6180339, 0.3141593, 0.7071068, 0.7777777],
  densityBase: 0.5,
  density: 0.33,
  palette: 6,
  easterEgg: false
};

const inputSnapshot = 'data:image/webp;base64,UklGRg==';
const record = library.save(library.create(engine, settings, inputSnapshot));
assert.equal(library.list().length, 1);
assert.deepEqual(record.engine.math, engine.math);
assert.equal(record.settings.colors, true);
assert.equal(record.settings.micGateDb, -46);
assert.equal(record.settings.releaseMs, 180);
assert.equal(record.inputSnapshot, inputSnapshot);

const serialized = library.serialize(record);
library.remove(record.id);
assert.equal(library.list().length, 0);
const imported = library.import(serialized);
assert.equal(imported.id, record.id);
assert.deepEqual(imported.engine, record.engine, 'l’import doit conserver tous les paramètres graphiques');

const restored = new PresetLibrary();
assert.equal(restored.list()[0].id, record.id, 'l’archive doit survivre au redémarrage');
assert.throws(() => restored.import('{"format":"UNKNOWN"}'), /invalide/i);

console.log('Preset library OK', { id: record.id, bytes: serialized.length });
