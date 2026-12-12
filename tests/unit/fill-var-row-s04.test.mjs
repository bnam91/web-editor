/* S0-4(195·492 · 8910 fill_v1.18 VAR 줄) — fillSectionHTML varChips 옵트인: 안 넘김 = 옛 바이트 · true = 색 줄 바로 아래 빈 `${p}-color-chips` · 글자 = 흐림+까닭 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = process.env.GD1001_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const _dir = mkTmpRoot('fill-var-s04-');
fs.copyFileSync(path.join(ROOT, 'js', 'props', '_fill-section.js'), path.join(_dir, 'fill-section.mjs'));
fs.copyFileSync(path.join(ROOT, 'js', 'props', '_helpers.js'), path.join(_dir, '_helpers.js')); fs.writeFileSync(path.join(_dir, 'package.json'), '{"type":"module"}');   // S1(0.9.15): − 아이콘 = _helpers.js MINUS_ICON_SVG import(공용 한 곳) → 사본 곁에 둠
const { fillSectionHTML } = await import(pathToFileURL(path.join(_dir, 'fill-section.mjs')).href);
const base = { prefix: 'shape-fill', colorHtml: '<div class="prop-color-field"></div>' };

test('V1 안 넘김 = 옛 바이트(varChips undefined/false 같음)', () => {
  assert.equal(fillSectionHTML({ ...base, varChips: false }), fillSectionHTML(base));
  assert.doesNotMatch(fillSectionHTML(base), /cv-chips/);
});
test('V2 true = .ui-fill 바로 뒤 빈 VAR 줄(hidden · 부르는 쪽 배선)', () => {
  const h = fillSectionHTML({ ...base, varChips: true });
  assert.ok(h.startsWith(fillSectionHTML(base)));
  assert.match(h, /<\/div><div class="cv-chips" id="shape-fill-color-chips" hidden><\/div>$/);
});
test('V3 글자 = 흐림 줄 + 까닭 title(이스케이프) · 칠 없음이면 줄 0', () => {
  const h = fillSectionHTML({ ...base, varChips: '이 블럭은 "변수" <못> 받음' });
  assert.match(h, /aria-disabled="true" title="이 블럭은 &quot;변수&quot; &lt;못> 받음"/);
  assert.match(h, /opacity:var\(--ui-disabled-opacity\)/);
  assert.doesNotMatch(fillSectionHTML({ ...base, on: false, varChips: true }), /cv-chips/);
});
