import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  LANGUAGE_OPTIONS,
  languageMeta,
  normalizeLanguage,
  translate,
  translationKeys
} from '../src/i18n.js';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
assert.deepEqual(LANGUAGE_OPTIONS.map(({ code }) => code), ['fr', 'en', 'de', 'es', 'zh', 'ja', 'ar']);
assert.equal(normalizeLanguage('de-DE'), 'de');
assert.equal(normalizeLanguage('unknown'), 'fr');
assert.equal(languageMeta('ar').direction, 'rtl');

const referenceKeys = translationKeys('fr').sort();
for (const { code } of LANGUAGE_OPTIONS) {
  assert.deepEqual(translationKeys(code).sort(), referenceKeys, `${code} doit couvrir toutes les traductions`);
  for (const key of referenceKeys) assert.notEqual(translate(code, key), key, `${code}: traduction absente pour ${key}`);
}

const staticKeys = [...html.matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)].map((match) => match[1]);
for (const key of staticKeys) assert.ok(referenceKeys.includes(key), `clé HTML inconnue: ${key}`);
assert.equal(translate('en', 'status.saved', { id: 'G8-TEST' }), 'G8-TEST SAVED');

console.log('Languages OK', { languages: LANGUAGE_OPTIONS.length, keys: referenceKeys.length, rtl: 'ar' });
