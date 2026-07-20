import assert from 'node:assert/strict';
import { MidiMapping, midiNoteName } from '../src/midi-map.js';

assert.equal(midiNoteName(60), 'C4');
assert.equal(midiNoteName(127), 'G9');
assert.equal(midiNoteName(null), '—');

const mapping = new MidiMapping();
mapping.beginLearn();
assert.equal(mapping.process({ channel: 10, note: 64, velocity: 0 }).type, 'ignored');
assert.equal(mapping.learning, true);

const learned = mapping.process({ channel: 10, note: 64, velocity: 112 });
assert.deepEqual(learned, { type: 'learned', channel: 10, note: 64, velocity: 112 });
assert.equal(mapping.channel, 10);
assert.equal(mapping.note, 64);
assert.equal(mapping.process({ channel: 9, note: 64, velocity: 127 }).type, 'ignored');
assert.equal(mapping.process({ channel: 10, note: 65, velocity: 127 }).type, 'ignored');
assert.equal(mapping.process({ channel: 10, note: 64, velocity: 1 }).type, 'trigger');

mapping.setChannel('any');
assert.equal(mapping.process({ channel: 3, note: 64, velocity: 90 }).type, 'trigger');
mapping.clear();
assert.equal(mapping.process({ channel: 3, note: 64, velocity: 90 }).type, 'ignored');

mapping.beginLearn();
mapping.cancelLearn();
assert.equal(mapping.learning, false);
assert.equal(mapping.process({ channel: 2, note: 36, velocity: 127 }).type, 'ignored');

console.log('MIDI mapping OK', { learned: 'CH 10 / E4 / 64', omni: true });
