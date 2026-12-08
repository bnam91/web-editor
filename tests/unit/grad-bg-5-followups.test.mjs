/* GRAD-BG-5-FOLLOWUPS-01 ①③ (지디 261204 GO · 시트 160)
 *   실행: node --test tests/unit/grad-bg-5-followups.test.mjs · 소스에서 그 함수만 떠서 가짜 꼴로 돌린다(DOM 0)
 *   ① 주석 라벨 배경 — js/props/prop-annotation.js _applyAnnotLabelBoxStyle 이 background 단축을 쓰면 image·size·repeat·position 이 되돌려진다
 *     가짜 style = 단축 꼴만 본뜸(CSS 규칙: 단축은 빠진 긴 이름을 초기값으로 · 단색 → 색 · 그라데이션 → 그림)
 *     A0 양성대조 단색 → 바탕색 = 그 값 · 글자색·테두리 그대로   A1 단색 넣어도 따로 둔 그림(url)·크기·반복·위치 그대로
 *     A2 그라데이션 → 그림 = 그 값 · 바탕색 transparent · 크기·반복·위치 그대로   A3 양성대조 그라데이션 → 단색 = 그라데이션 그림 안 남음
 *   ③ MCP updateChatBlock 색 — js/blocks/chat-block.js _setColor · _colorRe
 *     C1 bgLeft 선형 그라데이션(피커 문법) 받음   C2 bgRight 원형 그라데이션 받음
 *     C3 양성대조 — 그 밖은 그대로 거절: 글자색(colorLeft) 그라데이션 · 뒤 선언 꼬리 · url( · conic · 아무 글자 / 단색 hex 받음 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readSrc } from './_srcread.js';
const { sliceBlock } = createRequire(import.meta.url)('./_slice-block.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
/* 읽기 = readSrc(CRLF 정규화 · win-portability ①-3) · 자르기 = 공용 sliceBlock(짝 괄호 · slice-block-shared SB-16) · 한 줄 선언 = 줄 정규식 */
const line = (src, re, what) => { const m = re.exec(src); assert.ok(m, `${what} 못 찾음`); return m[0]; };
const strip = (s) => s.replace(/^import .*$/mg, '').replace(/^export default .*$/mg, '').replace(/^export \{[\s\S]*?\};/mg, '').replace(/\bexport\s+/g, '');

/* ── ① ── */
const ANN = readSrc(ROOT, 'js/props/prop-annotation.js');
const FILL = readSrc(ROOT, 'js/props/_fill-section.js');
const applyLabel = new Function(
  strip(line(FILL, /^export const fillKindOfCss = [^\n]*;/m, 'fillKindOfCss')) + '\n'
  + line(ANN, /^const _gradOf = [^\n]*;/m, '_gradOf') + '\n'
  + sliceBlock(ANN, 'function _applyAnnotLabelBoxStyle(') + '\nreturn _applyAnnotLabelBoxStyle;')();

function fakeLabel(pre = {}) {
  const t = { backgroundColor: '', backgroundImage: '', backgroundSize: '', backgroundRepeat: '', backgroundPosition: '', ...pre };
  const style = new Proxy(t, { set(o, k, v) {
    if (k === 'background') { const g = /gradient\(/i.test(v); o.backgroundColor = g ? 'transparent' : v; o.backgroundImage = g ? v : 'none'; o.backgroundSize = o.backgroundRepeat = o.backgroundPosition = 'initial'; }
    else o[k] = v;
    return true; } });
  return { style, classList: { toggle() {} } };
}
const ST = (labelBg) => ({ labelFontSize: 24, labelColor: '#1a1a1a', labelBg, labelBorderColor: '#1a1a1a', labelBorderStyle: 'solid', labelBorderWidth: 1, labelMode: 'text', labelImageRadius: 0, labelPad: null, labelRadius: null });
const OTHER = { backgroundImage: 'url("a.png")', backgroundSize: '10px 10px', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' };
const GRAD = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';

test('A0 양성대조 — 단색 → 바탕색 = 그 값 · 글자색·테두리 그대로', () => {
  const l = fakeLabel(); applyLabel(l, ST('#ff0000'));
  assert.equal(l.style.backgroundColor, '#ff0000');
  assert.deepEqual([l.style.color, l.style.borderColor, l.style.borderWidth], ['#1a1a1a', '#1a1a1a', '1px']);
});

test('A1 ① 단색 넣어도 따로 둔 그림·크기·반복·위치 그대로', () => {
  const l = fakeLabel(OTHER); applyLabel(l, ST('#ff0000'));
  assert.equal(l.style.backgroundColor, '#ff0000');
  assert.deepEqual({ backgroundImage: l.style.backgroundImage, backgroundSize: l.style.backgroundSize, backgroundRepeat: l.style.backgroundRepeat, backgroundPosition: l.style.backgroundPosition }, OTHER, '★background 단축이 다른 배경 속성을 되돌림');
});

test('A2 ① 그라데이션 → 그림 = 그 값 · 바탕색 transparent · 크기·반복·위치 그대로', () => {
  const l = fakeLabel(OTHER); applyLabel(l, ST(GRAD));
  assert.equal(l.style.backgroundImage, GRAD);
  assert.equal(l.style.backgroundColor, 'transparent');
  assert.deepEqual([l.style.backgroundSize, l.style.backgroundRepeat, l.style.backgroundPosition], ['10px 10px', 'no-repeat', 'center'], '★background 단축이 크기·반복·위치를 되돌림');
});

test('A3 양성대조 — 그라데이션 → 단색 = 그라데이션 그림 안 남음', () => {
  const l = fakeLabel({ backgroundImage: GRAD }); applyLabel(l, ST('#00ff00'));
  assert.equal(l.style.backgroundColor, '#00ff00');
  assert.ok(!/gradient\(/.test(l.style.backgroundImage), `그라데이션이 남음: ${l.style.backgroundImage}`);
});

/* ── ③ ── */
const CHAT = readSrc(ROOT, 'js/blocks/chat-block.js');
const { parseGradientStrict } = new Function(strip(readSrc(ROOT, 'js/props/gradient-model.js')) + '\n;return { parseGradientStrict };')();
const mkSet = (partial) => { const block = { dataset: {} }, applied = {};
  const set = new Function('partial', 'block', 'applied', 'parseGradientStrict',
    line(CHAT, /^\s*const _colorRe = [^\n]*;/m, '_colorRe') + '\n' + sliceBlock(CHAT, 'const _setColor = ') + ';\nreturn _setColor;')(partial, block, applied, parseGradientStrict);
  return { set, block, applied }; };
const one = (key, v) => { const s = mkSet({ [key]: v }); const err = s.set(key, key); return { err, ds: s.block.dataset[key] }; };

test('C1 ③ bgLeft 선형 그라데이션(피커 문법) 받음', () => {
  const r = one('bgLeft', GRAD);
  assert.equal(r.err, null, `★거절됨: ${JSON.stringify(r.err)}`);
  assert.equal(r.ds, GRAD);
});

test('C2 ③ bgRight 원형 그라데이션 받음', () => {
  const g = 'radial-gradient(circle, #ff0000 0%, #0000ff 100%)';
  const r = one('bgRight', g);
  assert.equal(r.err, null, `★거절됨: ${JSON.stringify(r.err)}`);
  assert.equal(r.ds, g);
});

test('C3 양성대조 — 그 밖은 그대로 거절 · 단색 hex 받음', () => {
  for (const [k, v] of [['colorLeft', GRAD], ['bgLeft', GRAD + ';color:red'], ['bgLeft', 'url(x.png)'], ['bgLeft', 'conic-gradient(from 0deg, #ff0000 0%, #0000ff 100%)'],
    ['bgLeft', 'linear-gradient(90deg, "a" 0%, #0000ff 100%)'], ['bgRight', 'red'], ['bgLeft', 'x'.repeat(65)]]) {
    const r = one(k, v);
    assert.equal(r.err && r.err.code, 'INVALID', `통과됨 ${k}=${v.slice(0, 60)}`);
    assert.equal(r.ds, undefined);
  }
  assert.deepEqual(one('bgLeft', '#ff0000'), { err: null, ds: '#ff0000' });
});
