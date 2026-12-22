/* DESIGN-TAB-STD-IMPORT-01 — 설정 panelLabelStyle { form, lang }
 * U3: 허용 목록(main/settings-allow.js TOP)이 좋은 값만 통과 · 나쁜 값 거절
 * U4: 기본값 두 벌(main.js DEFAULT_SETTINGS ↔ js/settings/settings-store.js FALLBACK) 같은 값
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { filterSettingsPatch } = require(path.join(ROOT, 'main', 'settings-allow.js'));

test('U3 panelLabelStyle 허용 목록', () => {
  for (const form of ['asis', 'short', 'top', 'none']) for (const lang of ['en', 'ko']) {
    const r = filterSettingsPatch({ panelLabelStyle: { form, lang } }, {});
    assert.deepStrictEqual(r.patch.panelLabelStyle, { form, lang });
    assert.deepStrictEqual(r.rejected, []);
  }
  const bad = [
    { form: 'x', lang: 'en' }, { form: 'asis', lang: 'jp' }, { form: 'x' }, { lang: 'en' },
    'asis', null, ['asis', 'en'], { form: 'asis', lang: 'en', extra: 1 },
    JSON.parse('{"form":"asis","lang":"en","__proto__":{"polluted":1}}'),
  ];
  for (const v of bad) {
    const r = filterSettingsPatch({ panelLabelStyle: v }, {});
    assert.ok(!('panelLabelStyle' in r.patch), JSON.stringify(v));
    assert.deepStrictEqual(r.rejected, ['panelLabelStyle']);
  }
  assert.strictEqual({}.polluted, undefined);
});

test('U4 기본값 두 벌 panelLabelStyle 같음 = { asis, en }', () => {
  const grab = (file) => {
    const m = fs.readFileSync(path.join(ROOT, file), 'utf8').match(/panelLabelStyle:\s*(\{[^}]*\})/);
    assert.ok(m, file);
    return new Function('return ' + m[1])();
  };
  const main = grab('main.js');
  assert.deepStrictEqual(main, { form: 'asis', lang: 'en' });
  assert.deepStrictEqual(grab('js/settings/settings-store.js'), main);
});
