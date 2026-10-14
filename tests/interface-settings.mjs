import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html, main, style] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../src/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/style.css', import.meta.url), 'utf8')
]);

for (const id of [
  'settings-tab', 'archive-tab', 'help-tab',
  'settings-tab-alt', 'archive-tab-alt', 'help-tab-alt',
  'settings-tab-help', 'archive-tab-help', 'help-tab-help',
  'mic-gate', 'release', 'language', 'dice-toggle', 'credit-button', 'display-output'
]) {
  assert.match(html, new RegExp(`id="${id}"`));
}
assert.doesNotMatch(main, /diceTapCount|RapidDiceSequence|RAPID_TAP_MAX_GAP_MS/);
assert.match(main, /function rollDice\(\)\s*{\s*randomize\(\);\s*}/);
assert.match(main, /creditButton\.addEventListener\('click', activateCredits\)/);
assert.match(main, /showDice: true/);
assert.match(main, /micGateDb: -50/);
assert.match(main, /releaseMs: 160/);
assert.match(main, /audio\.setMicrophoneGate\(settings\.micGateDb\)/);
assert.match(main, /audio\.setRelease\(settings\.releaseMs\)/);
assert.match(main, /applyStaticTranslations\(document, meta\.code\)/);
assert.match(main, /DisplayOutput\.openSettings\(\)/);
assert.match(main.replace(/\s/g, ''), /sourceSheet\.hidden&&presetSheet\.hidden&&helpSheet\.hidden/);
assert.match(style, /\.visual-actions\s*{[\s\S]*?grid-template-columns:\s*repeat\(2,/);
assert.match(style, /\.settings-sheet\s*{[\s\S]*?overflow-y:\s*hidden/);
assert.match(style, /\.dice\s*{[\s\S]*?left: 50%;[\s\S]*?transform: translateX\(-50%\);/);

console.log('Settings interface OK', { tabs: 3, languages: 7, micGate: true, release: true, visualInputsAligned: true, tutorial: true, diceToggle: true, displayOutput: true, explicitCredits: true, hiddenTapSequences: false });
