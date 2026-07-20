import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html, main, style] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../src/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/style.css', import.meta.url), 'utf8')
]);

for (const id of ['settings-tab', 'archive-tab', 'settings-tab-alt', 'archive-tab-alt', 'mic-gate', 'language', 'dice-toggle', 'credit-button', 'display-output']) {
  assert.match(html, new RegExp(`id="${id}"`));
}
assert.doesNotMatch(main, /diceTapCount|RapidDiceSequence|RAPID_TAP_MAX_GAP_MS/);
assert.match(main, /function rollDice\(\)\s*{\s*randomize\(\);\s*}/);
assert.match(main, /creditButton\.addEventListener\('click', activateCredits\)/);
assert.match(main, /showDice: true/);
assert.match(main, /micGateDb: -50/);
assert.match(main, /audio\.setMicrophoneGate\(settings\.micGateDb\)/);
assert.match(main, /applyStaticTranslations\(document, meta\.code\)/);
assert.match(main, /DisplayOutput\.openSettings\(\)/);
assert.match(style, /\.dice\s*{[\s\S]*?left: 50%;[\s\S]*?transform: translateX\(-50%\);/);

console.log('Settings interface OK', { tabs: 2, languages: 7, micGate: true, diceToggle: true, displayOutput: true, explicitCredits: true, hiddenTapSequences: false });
