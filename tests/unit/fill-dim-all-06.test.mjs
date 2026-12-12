/* ⑥ comparison #43(지디) — fillSectionHTML dimAllWhy 옵트인: Fill 절 통째 흐림 + 까닭 · 안 넘김 = 부모(e2b3b309b) 바이트(sha256 골든) */
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = process.env.GD1001_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const _dir = mkTmpRoot('fill-dim-all-06-');
fs.copyFileSync(path.join(ROOT, 'js', 'props', '_fill-section.js'), path.join(_dir, 'fill-section.mjs'));
fs.copyFileSync(path.join(ROOT, 'js', 'props', '_helpers.js'), path.join(_dir, '_helpers.js')); fs.writeFileSync(path.join(_dir, 'package.json'), '{"type":"module"}');   // S1(0.9.15): − 아이콘 = _helpers.js MINUS_ICON_SVG import(공용 한 곳) → 사본 곁에 둠
const { fillSectionHTML } = await import(pathToFileURL(path.join(_dir, 'fill-section.mjs')).href);
const cf = '<div class="prop-color-field"><div class="prop-color-swatch" style="background:#ff0000"><input type="color" id="x-color" value="#ff0000"></div><input type="text" class="prop-color-hex" id="x-hex" value="FF0000" maxlength="7" aria-label="Color"></div>';
const b = { prefix: 'p', colorHtml: cf };
const WHY = '비교표는 칸마다 색을 Component «Column Colors» 에서 정해요';

test('D1 dimAllWhy = Fill 절 있음 · 겹 줄 하나 · 칸·버튼 전부 disabled+aria-disabled+까닭 title · id 0', () => {
  const h = fillSectionHTML({ prefix: 'cmp-fill', std: true, dimAllWhy: WHY });
  assert.match(h, /<div class="ui-fill" data-part="fill" data-dim-all="" data-std-form=""/);
  assert.equal((h.match(/class="ui-fill-layer"/g) || []).length, 1);
  const ctrls = h.match(/<(input|button)\b[^>]*>/g) || [];
  assert.ok(ctrls.length >= 3);
  for (const c of ctrls) {
    assert.match(c, / disabled aria-disabled="true" title="비교표는 칸마다 색을 Component «Column Colors» 에서 정해요"/);
    assert.doesNotMatch(c, /\bid=/);
  }
  assert.doesNotMatch(h, /\bid="/);
  assert.match(h, /opacity:var\(--ui-disabled-opacity\)/);
});
test('D2 까닭 이스케이프', () => {
  assert.match(fillSectionHTML({ ...b, dimAllWhy: 'a "b" <c>' }), /title="a &quot;b&quot; &lt;c>"/);
});
test('D3 안 넘김(·빈 글자) = 부모 바이트 — 옵션 조합 14 sha256', () => {
  const combos = [b, { ...b, on: false }, { ...b, kind: 'linear' }, { ...b, kind: 'image' }, { ...b, hiddenWhy: '' }, { ...b, hiddenWhy: '', hidden: true }, { ...b, hiddenWhy: '', hidden: 'mixed' },
    { ...b, slotsBelow: '<div class="ui-stroke-slot"></div>' }, { ...b, removeWhy: '못 지움' }, { ...b, std: true }, { ...b, std: true, on: false }, { ...b, varChips: true }, { ...b, varChips: '까닭 "x"' }, { ...b, dimAllWhy: '' }];
  const got = combos.map((o) => crypto.createHash('sha256').update(fillSectionHTML(o)).digest('hex').slice(0, 16));
  /* ★기대 바뀜(S1 덧 K2 · 261212): Fill ＋/− aria·title «칠 더하기/칠 지우기» → «Add fill/Remove fill» · 눈 aria «숨기기/보이기» → «Hide/Show»(XREVIEW-QA-S1) 낱말만 → 해시 새 값 ·
     부모 바이트 지킴 = 그 낱말들을 옛 글로 되돌린 산출이 옛 해시 14 와 «그대로» 같다(아래 둘째 단언) */
  assert.deepEqual(got, ['cdf89cabcda3aed5', 'b2c65f2847a0f3bc', '051115f3d5c0aae5', 'd2e7771254b761c5', '2d34e08bd94133e7', '881decaf4459e616', 'a2812176de3b26d7', 'f4f3c3821a96ff92', '3678785fd07227a8', '75c1986671fd1ee3', '021b46275678076d', '26454ccce1918eb3', 'da9451715352ed5a', 'cdf89cabcda3aed5']);
  const back = combos.map((o) => crypto.createHash('sha256').update(fillSectionHTML(o).split('Remove fill').join('칠 지우기').split('Add fill').join('칠 더하기').split('aria-label="Hide"').join('aria-label="숨기기"').split('aria-label="Show"').join('aria-label="보이기"')).digest('hex').slice(0, 16));
  assert.deepEqual(back, ['322d6b31a00abe98', 'b2c65f2847a0f3bc', 'c0358b143a0326dc', '484d2eb3fcb4f317', 'df10622a17284f9d', '22a2d1748abf5f6b', '0a806a89f059e6f2', '2975d1bd9cf3d21f', '693fad4c66f57be2', '8807002f201ba4d2', '021b46275678076d', 'b13b951f1129c561', '8eb234be04f30543', '322d6b31a00abe98'], '★그 낱말 밖 바이트가 바뀌었다');
});
