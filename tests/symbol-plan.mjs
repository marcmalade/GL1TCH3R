import assert from 'node:assert/strict';
import { createSeededRandom, createSymbolPlan } from '../src/engine.js';

const inactive = createSymbolPlan(createSeededRandom('none'), 0);
assert.deepEqual(inactive.symbolIndices, [0, 0]);
assert.equal(inactive.symbolMode, 0);
assert.equal(inactive.symbolMix, 0);

for (const count of [1, 2, 8]) {
  const seenModes = new Set();
  for (let seed = 0; seed < 320; seed += 1) {
    const plan = createSymbolPlan(createSeededRandom(`symbols-${count}-${seed}`), count);
    seenModes.add(plan.symbolMode);
    assert.ok(plan.symbolMode >= 1 && plan.symbolMode <= 6);
    assert.ok(plan.symbolMix >= 0.78 && plan.symbolMix <= 1.12);
    assert.ok(plan.symbolSequenceRate >= 0.12 && plan.symbolSequenceRate <= 0.46);
    assert.ok(plan.symbolIndices.every((index) => index >= 0 && index < count));
    if (count > 1) assert.notEqual(plan.symbolIndices[0], plan.symbolIndices[1]);
  }
  assert.deepEqual([...seenModes].sort(), [1, 2, 3, 4, 5, 6]);
}

console.log('Symbol staging OK', { modes: 6, maximumBank: 8, alwaysActive: true });
