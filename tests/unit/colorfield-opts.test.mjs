/* colorfield-opts — 0.9.14 STD128-SHARED-PARTS ① colorFieldHTML 옵션(시트 142행) · 탑 W4 261127
 * G0 = 옵션 없이 부른 결과 = 바꾸기 «전» 결과(골든 fixtures/colorfield-default-golden.json · 바닥 train-k17 db7fef338 산출)
 * O* = 더한 옵션 · C* = 손짠 색 칸 8 → 부품(옛 id 그대로) — 표 ~/tp-briefs/out-tp-0914-colorfield-opts.md
 * ⚠️되돌리면 빨개진다: 기본 산출이 한 바이트라도 바뀌거나 · 칸이 다시 손짠 swatch 로 돌아가는 순간.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { loadColorPicker, DEFAULT_CASES } from './_colorfield-load.mjs';

const require = createRequire(import.meta.url);
const { stripCommentsTA } = require('./_strip-comments.js');
const { readSrc } = require('./_srcread.js');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const code = (f) => stripCommentsTA(readSrc(HERE, '../../js', f));
const M = await loadColorPicker();
const cf = (o) => M.colorFieldHTML(o);

test('G0 ★옵션 없이 = 바꾸기 전과 바이트 같음(6 꼴)', () => {
  const gold = JSON.parse(readSrc(HERE, 'fixtures/colorfield-default-golden.json'));
  assert.deepEqual(DEFAULT_CASES.map(cf), gold);
});

test('O1 alpha:false — 투명도 칸 안 냄(나머지 그대로)', () => {
  const s = cf({ idPrefix: 'x', hex: '#112233', alpha: false });
  assert.ok(!s.includes('prop-color-alpha') && !s.includes('x-alpha'));
  assert.equal(s, cf({ idPrefix: 'x', hex: '#112233' }).replace(/\n\s*<label class="prop-color-alpha"[\s\S]*?<\/label>/, ''));
});

test('O2 empty:true — HEX 빈 값 · 스와치 swatch-none(배경 없음) · placeholder 그대로 · 피커 값 = 받은 hex', () => {
  const s = cf({ idPrefix: 'x', hex: '#112233', alpha: false, empty: true, placeholder: '없음' });
  assert.match(s, /<div class="prop-color-swatch swatch-none">/);
  assert.match(s, /id="x-hex" value="" maxlength="7"/);
  assert.match(s, /placeholder="없음"/);
  assert.match(s, /id="x-color" value="#112233"/);
});

test('O3 ids:{color,hex} — 옛 id 지킴(한쪽만 줘도 다른 쪽은 기본)', () => {
  const s = cf({ idPrefix: 'p', hex: '#000000', ids: { color: 'p' } });
  assert.match(s, /type="color" id="p" /);
  assert.match(s, /id="p-hex"/);
  assert.match(cf({ idPrefix: 'p', hex: '#000000', ids: { color: 'c1', hex: 'h1' } }), /id="c1"[\s\S]*id="h1"/);
});

test('O4 label — HEX aria-label(옛 이름 지킴 · 기본 Color)', () => {
  assert.match(cf({ idPrefix: 'p', hex: '#000000', label: '칸 배경색' }), /aria-label="칸 배경색"/);
});

test('O5 swatch 배경 = gradientCss 가 있으면 그 값(rgba·var 옛 그대로 칠함)', () => {
  assert.match(cf({ idPrefix: 'p', hex: '#000000', gradientCss: 'rgba(0, 0, 0, 0.5)' }), /style="background:rgba\(0, 0, 0, 0.5\)"/);
});

const G = code('props/prop-grid.js');
const CELLS = [
  ['C1 grid 모든 칸 배경', G, /colorFieldHTML\(\{ idPrefix: 'grd-cellall-bg', ids: \{ color: 'grd-cellall-bg' \}/],
  ['C2 grid 칸 배경', G, /colorFieldHTML\(\{ idPrefix: 'grd-cell-bg', ids: \{ color: 'grd-cell-bg' \}/],
  ['C3 grid 줄 색', G, /colorFieldHTML\(\{ idPrefix: id\('color'\), ids: \{ color: id\('color'\), hex: id\('hex'\) \}/],
  ['C4 grid 칸 테두리 색', G, /colorFieldHTML\(\{ idPrefix: 'grd-border-color', ids: \{ color: 'grd-border-color' \}/],
  ['C5 grid 구분선 색', G, /colorFieldHTML\(\{ idPrefix: 'grd-divider'/],
  ['C6 grid 알약 배경', G, /colorFieldHTML\(\{ idPrefix: 'grd-badge'/],
  ['C7 text 태그 배경', code('props/prop-text.js'), /colorFieldHTML\(\{ idPrefix: 'label-bg', [^\n]*alpha: false/],
  ['C8 section 글 색', code('props/text-selection-colors.js'), /colorFieldHTML\(\{ idPrefix: `\$\{prefix\}-\$\{t\}`, ids: \{ color: `\$\{prefix\}-\$\{t\}` \}[^\n]*alpha: false/],   // #421 ② 섹션 글 색 줄 = 공용 도우미(섹션 'sec-txt' · 그룹 'grp-txt')
];
for (const [name, s, re] of CELLS) test(`${name} = 부품(옛 id)`, () => assert.match(s, re));

test('C9 손짠 swatch 0 — 그 8칸 id 로 된 <input type="color" 직접 0(부품 안에서만)', () => {
  const hand = (s, id) => s.includes(`<input type="color" id="${id}"`);
  for (const id of ['grd-cellall-bg', 'grd-cell-bg', "${id('color')}", 'grd-border-color', 'grd-divider-color', 'grd-badge-color']) assert.ok(!hand(G, id), id);
  assert.ok(!hand(code('props/prop-text-template.js'), 'label-bg-color'));
  assert.ok(!hand(code('props/prop-section.js'), 'sec-txt-${t}'));
});

/* S0 대성 ⑧ · 지디 13249 — mixed:true(여럿 고름 값 다름 = Mixed). 기본 끔 = 바이트 0(M0 글자 = 바닥 top/0914-S0-freeze2 산출) */
const M0_BASE = "\n    <div class=\"prop-color-field\">\n      <div class=\"prop-color-swatch\" style=\"background:#336699\">\n        <input type=\"color\" id=\"m-color\" value=\"#336699\">\n      </div>\n      <input type=\"text\" class=\"prop-color-hex\" id=\"m-hex\" value=\"336699\" maxlength=\"7\" aria-label=\"Color\" placeholder=\"x\">\n      <label class=\"prop-color-alpha\" title=\"Opacity\">\n        <input type=\"text\" class=\"prop-color-alpha-input\" id=\"m-alpha\" value=\"40\" aria-label=\"Opacity\">\n        <span class=\"prop-color-alpha-suffix\">%</span>\n      </label>\n    </div>\n  ";
test('M0 mixed 안 줌·false = 바닥 산출 글자 그대로', () => {
  const o = { idPrefix: 'm', hex: '#336699', alpha: 40, placeholder: 'x' };
  assert.equal(cf(o), M0_BASE);
  assert.equal(cf({ ...o, mixed: false }), M0_BASE);
  assert.deepEqual(DEFAULT_CASES.map((c) => cf({ ...c, mixed: false })), DEFAULT_CASES.map(cf));
});

test('M1 mixed:true — 칸 data-mixed="1" · HEX 빈 값 + placeholder Mixed · 스와치 인라인 색 없음', () => {
  const s = cf({ idPrefix: 'm', hex: '#336699', placeholder: 'x', mixed: true });
  assert.match(s, /<div class="prop-color-field" data-mixed="1">/);
  assert.match(s, /id="m-hex" value="" maxlength="7"/);
  assert.match(s, /placeholder="Mixed"/);
  assert.ok(!s.includes('placeholder="x"'));
  assert.match(s, /<div class="prop-color-swatch">\s*<input type="color" id="m-color" value="#336699">/);
});

test('M2 배선 — 섞임 중 blur 는 빈 칸 지킴(getCurrent null) · 칠하면 data-mixed 걷힘 · 빗금 css 는 data-mixed 칸에만', () => {
  const js = code('props/color-picker.js');
  assert.match(js, /getCurrent: \(\) => \(swatch\.parentElement\?\.dataset\.mixed === '1' \? null :/);
  assert.match(js, /const apply = \(\) => \{[^}]*swatch\.parentElement\?\.removeAttribute\('data-mixed'\)/);
  assert.match(readSrc(HERE, '../../css', 'color-picker.css'), /\.prop-color-field\[data-mixed="1"\] > \.prop-color-swatch \{ background: repeating-linear-gradient/);
});
