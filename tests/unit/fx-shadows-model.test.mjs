/* fx-shadows-model.test.mjs — t13B-05 다중 그림자 «모델»(js/effects-shadow.js · DOM 없음)
 *   실행: node --test tests/unit/fx-shadows-model.test.mjs
 *   재는 것 = dataset ↔ 목록 한 축: 옛 6키 읽기 · 쓰기 규칙(옛 꼴로 적을 수 있으면 옛 바이트 · 아니면 배열만) · 사람 값 죄기.
 *   그리기·패널·저장 왕복은 tests/dom/fx-shadows-multi.dom.spec.js.
 *   effects-shadow.js 의 import 셋(명부·텍스트 그림자 두 파일)은 대역으로 둔다 — 이 시험은 그 셋을 안 잰다.
 *   양성대조: _patches/T13B05-U1-CTL-always-array.patch(옛 꼴 쓰기 가지 삭제) → M2·M4 빨강.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire as _cr } from 'node:module';
const { mkTmpRoot } = _cr(import.meta.url)('./_tmproot.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
globalThis.window = globalThis.window || {};   /* 제품 코드가 window.pushHistory?.() 를 부른다 — 이름만 서면 된다 */
const M = await (async () => {
  const tmp = mkTmpRoot('gd-fxsh-');
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
  fs.mkdirSync(path.join(tmp, 'props'));
  fs.writeFileSync(path.join(tmp, 'effects-registry.js'), 'export const registerFxType = () => 0; export const fxIsCardOpen = () => true; export const fxSetCardOpen = () => {};\n');
  fs.writeFileSync(path.join(tmp, 'props', 'prop-text-wireup-shadow.js'), 'export const readShadowState = () => ({}); export const writeTextShadow = () => {}; export const TEXT_SHADOW_KEYS = [];\n');
  fs.writeFileSync(path.join(tmp, 'props', 'prop-text-template.js'), "export const textShadowControlsHtml = () => '';\n");
  for (const f of ['effects-shadow.js', 'shape-ellipse.js', 'shape-star.js']) {
    if (fs.existsSync(path.join(ROOT, 'js', f))) fs.copyFileSync(path.join(ROOT, 'js', f), path.join(tmp, f));
  }
  return import(pathToFileURL(path.join(tmp, 'effects-shadow.js')).href);
})();

/** 가짜 블럭 — dataset 과 클래스만(style 없음 ⇒ applyFxShadow 는 그리지 않는다). */
const el = (cls, ds = {}) => ({ dataset: { ...ds }, classList: { contains: (c) => c === cls } });

test('M0 전제 — 다중 문이 실렸다', () => {
  for (const k of ['fxShadowsOf', 'setFxShadows', 'setFxShadowRow', 'addFxShadowRow', 'removeFxShadowRow', 'fxShadowsFlatAble', 'setFxShadow', 'fxShadowOf']) assert.equal(typeof M[k], 'function', k);
});

test('M1 옛 6키 = drop 한 줄로 읽힌다 · 키 없음 = 빈 목록 · 눈 끔 = on:false', () => {
  assert.deepEqual(M.fxShadowsOf(el('shape-block')), []);
  assert.deepEqual(M.fxShadowsOf(el('shape-block', { fxShadow: 'on', fxShadowX: '9', fxShadowColor: '#112233' })),
    [{ type: 'drop', on: true, x: 9, y: 2, blur: 4, spread: 0, color: '#112233', op: 50 }]);
  assert.equal(M.fxShadowsOf(el('shape-block', { fxShadow: 'off' }))[0].on, false);
});

test('M2 ★한 줄 drop(spread 0 · 정수) 은 옛 setFxShadow 와 «같은 dataset» 으로 쓰인다', () => {
  const a = el('asset-block'), b = el('asset-block');
  M.setFxShadow(a, { state: 'on' }, { history: false });
  M.setFxShadow(a, { x: 9, blur: 20, op: 80, color: '#112233' }, { history: false });
  M.addFxShadowRow(b, {}, { history: false });
  M.setFxShadowRow(b, 0, { x: 9, blur: 20, op: 80, color: '#112233' }, { history: false });
  assert.deepEqual(b.dataset, a.dataset);
  assert.deepEqual(b.dataset, { fxShadow: 'on', fxShadowX: '9', fxShadowBlur: '20', fxShadowOp: '80', fxShadowColor: '#112233' });
});

test('M3 줄 둘 · inner · spread = 배열만 남고 옛 6키는 0 · 다시 읽으면 같은 목록', () => {
  const s = el('shape-block', { fxShadow: 'on', fxShadowX: '9' });
  M.addFxShadowRow(s, { type: 'inner', y: 3, spread: 2 }, { history: false });
  assert.deepEqual(Object.keys(s.dataset), ['fxShadows']);
  const rows = M.fxShadowsOf(s);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { type: 'drop', on: true, x: 9, y: 2, blur: 4, spread: 0, color: '#000000', op: 50 });
  assert.deepEqual(rows[1], { type: 'inner', on: true, x: 2, y: 3, blur: 4, spread: 2, color: '#000000', op: 50 });
  assert.deepEqual(M.fxShadowsOf({ dataset: { fxShadows: s.dataset.fxShadows } }), rows, '왕복');
  const one = el('shape-block'); M.setFxShadows(one, [{ type: 'drop', spread: 3 }], { history: false });
  assert.deepEqual(Object.keys(one.dataset), ['fxShadows'], 'spread ≠ 0 한 줄도 배열');
});

test('M4 줄을 지워 «옛 꼴 한 줄»이 되면 옛 6키로 돌아온다 · 마지막 줄 ✕ = 키 0', () => {
  const s = el('shape-block');
  M.setFxShadows(s, [{ x: 5 }, { type: 'inner' }], { history: false });
  assert.ok(s.dataset.fxShadows);
  M.removeFxShadowRow(s, 1, { history: false });
  assert.deepEqual(s.dataset, { fxShadow: 'on', fxShadowX: '5' });
  M.removeFxShadowRow(s, 0, { history: false });
  assert.deepEqual(s.dataset, {});
});

test('M5 저장값은 범위로 안 죈다(소수·blur>40 유지) · 사람 값(patch)은 옛 범위·정수로 죈다', () => {
  const s = el('shape-block');
  M.setFxShadows(s, [{ type: 'inner', x: 0, y: 4.8, blur: 66.6, op: 21 }], { history: false });
  assert.deepEqual(M.fxShadowsOf(s)[0], { type: 'inner', on: true, x: 0, y: 4.8, blur: 66.6, spread: 0, color: '#000000', op: 21 });
  M.setFxShadowRow(s, 0, { x: 999, spread: -999, blur: 3.6 }, { history: false });
  const r = M.fxShadowsOf(s)[0];
  assert.deepEqual([r.x, r.spread, r.blur, r.y], [20, -20, 4, 4.8]);
  const f = el('shape-block'); M.setFxShadows(f, [{ x: 2.5 }], { history: false });
  assert.ok(f.dataset.fxShadows, '소수 한 줄은 옛 6키로 못 적는다 → 배열');
});

test('M6 에셋 = inner·spread 없음(R2 대기) · 도형/프레임 = 있음', () => {
  const a = el('asset-block'); M.setFxShadows(a, [{ type: 'inner', spread: 4 }, { x: 1 }], { history: false });
  assert.deepEqual(M.fxShadowsOf(a).map(r => [r.type, r.spread]), [['drop', 0], ['drop', 0]]);
  const f = el('frame-block'); M.setFxShadows(f, [{ type: 'inner', spread: 4 }], { history: false });
  assert.deepEqual(M.fxShadowsOf(f).map(r => [r.type, r.spread]), [['inner', 4]]);
});

test('M7 깨진 JSON = 빈 목록(던지지 않는다) · 옛 문(fxShadowOf·setFxShadow)은 배열 블럭에서 첫 줄을 본다', () => {
  assert.deepEqual(M.fxShadowsOf({ dataset: { fxShadows: '{oops' } }), []);
  const s = el('shape-block'); M.setFxShadows(s, [{ x: 7 }, { type: 'inner' }], { history: false });
  assert.equal(M.fxShadowOf(s).x, 7);
  M.setFxShadow(s, { state: 'off' }, { history: false });
  assert.equal(M.fxShadowsOf(s)[0].on, false);
  assert.equal(M.fxShadowsOf(s).length, 2, '옛 문이 둘째 줄을 안 지운다');
  M.setFxShadow(s, { state: 'none' }, { history: false });
  assert.deepEqual(s.dataset, {});
});
