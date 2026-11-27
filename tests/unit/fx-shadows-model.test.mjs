/* fx-shadows-model.test.mjs — t13B-05 다중 그림자 «모델»(js/effects-shadow.js · DOM 없음)
 *   실행: node --test tests/unit/fx-shadows-model.test.mjs
 *   재는 것 = dataset ↔ 목록 한 축: 옛 6키 읽기 · 쓰기 규칙(옛 꼴로 적을 수 있으면 옛 바이트 · 아니면 배열만) · 사람 값 죄기.
 *   그리기·패널·저장 왕복은 tests/dom/fx-shadows-multi.dom.spec.js.
 *   effects-shadow.js 의 import 셋(명부·텍스트 그림자 두 파일)은 대역으로 둔다 — 이 시험은 그 셋을 안 잰다.
 *   F* = svg 필터 글자(fxShadowSvgFilter · 순수).
 *   양성대조: _patches/T13B05-U1-CTL-always-array.patch(옛 꼴 쓰기 가지 삭제) → M2·M4 빨강 ·
 *             _patches/T13B05-U2-CTL-merge-order.patch(drop 쌓는 순서 뒤집음) → F2 빨강(+ DOM G4).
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
const { M, E } = await (async () => {
  const tmp = mkTmpRoot('gd-fxsh-');
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
  fs.mkdirSync(path.join(tmp, 'props'));
  fs.writeFileSync(path.join(tmp, 'effects-registry.js'), 'export const registerFxType = () => 0; export const fxIsCardOpen = () => true; export const fxSetCardOpen = () => {};\n');
  fs.writeFileSync(path.join(tmp, 'props', 'prop-text-wireup-shadow.js'), 'export const readShadowState = () => ({}); export const writeTextShadow = () => {}; export const TEXT_SHADOW_KEYS = [];\n');
  fs.writeFileSync(path.join(tmp, 'props', 'prop-text-template.js'), "export const textShadowControlsHtml = () => '';\n");
  for (const f of ['effects-shadow.js', 'shape-ellipse.js', 'shape-star.js']) {
    if (fs.existsSync(path.join(ROOT, 'js', f))) fs.copyFileSync(path.join(ROOT, 'js', f), path.join(tmp, f));
  }
  return { M: await import(pathToFileURL(path.join(tmp, 'effects-shadow.js')).href), E: await import(pathToFileURL(path.join(tmp, 'shape-ellipse.js')).href) };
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

test('M5 저장값은 범위로 안 죈다(소수·blur>40 유지) · 사람 값(patch)은 R4 범위(현빈 261119 · X·Y·Spread ±30000 · Blur 0~250 · 소수)로 죈다', () => {
  const s = el('shape-block');
  M.setFxShadows(s, [{ type: 'inner', x: 0, y: 4.8, blur: 66.6, op: 21 }], { history: false });
  assert.deepEqual(M.fxShadowsOf(s)[0], { type: 'inner', on: true, x: 0, y: 4.8, blur: 66.6, spread: 0, color: '#000000', op: 21 });
  M.setFxShadowRow(s, 0, { x: 999, spread: -999, blur: 3.6 }, { history: false });
  const r = M.fxShadowsOf(s)[0];
  assert.deepEqual([r.x, r.spread, r.blur, r.y], [999, -999, 3.6, 4.8], 'R4 안 = 그대로(소수 포함)');
  M.setFxShadowRow(s, 0, { x: 40000, y: -40000, spread: 31000, blur: 300, op: 120 }, { history: false });
  const r2 = M.fxShadowsOf(s)[0];
  assert.deepEqual([r2.x, r2.y, r2.spread, r2.blur, r2.op], [30000, -30000, 30000, 250, 100], 'R4 끝으로 죔');
  assert.deepEqual(M.FX_SHADOWS_RANGES, { x: [-30000, 30000], y: [-30000, 30000], blur: [0, 250], spread: [-30000, 30000], op: [0, 100] });
  assert.deepEqual(M.FX_SHADOW_RANGES.x, [-20, 20], '옛 6키 범위는 그대로(옛 API·옛 문서)');
  const f = el('shape-block'); M.setFxShadows(f, [{ x: 2.5 }], { history: false });
  assert.ok(f.dataset.fxShadows, '소수 한 줄은 옛 6키로 못 적는다 → 배열');
});

test('M6 에셋도 inner·spread 를 받는다(★기대 바뀜 W3 · 대성 261127 ⓐ = Inner 상자 · Drop spread 상자) · 도형/프레임 = 있음', () => {
  const a = el('asset-block'); M.setFxShadows(a, [{ type: 'inner', spread: 4 }, { x: 1 }], { history: false });
  assert.deepEqual(M.fxShadowsOf(a).map(r => [r.type, r.spread]), [['inner', 4], ['drop', 0]]);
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

/* ══ F — svg 필터 글자(도형 갈래) ══ */
const oldEllFilter = (s) => (E.ellipseInnerSVG({ shadow: s, id: 'X' }).match(/<filter[\s\S]*?<\/filter>/) || [''])[0];

test('F1 ★원 옛 이너 그림자와 같은 사슬 — 정원 160px · 세기 35 의 px 값을 viewBox 로 되돌리면 옛 글자(id 만 다름)', () => {
  const H = 160, k = 100 / H;
  const got = M.fxShadowSvgFilter([{ type: 'inner', x: 0, y: 3 * H / 100, blur: 2 * 5 * H / 100, op: 35 * 0.6 }], { id: 'eish-X', k: [k, k], region: 'bbox' });
  assert.ok(oldEllFilter(35).length > 50, '[전제] 옛 필터 글자를 뽑았다');
  assert.equal(got, oldEllFilter(35));
});

test('F2 쌓는 순서 — drop 은 원래 그림 밑(뒤 줄부터) · inner 는 위(뒤 줄부터) · 숨긴 줄 빠짐 · 다 숨기면 빈 글자', () => {
  const f = M.fxShadowSvgFilter([{ type: 'drop' }, { type: 'inner' }, { type: 'drop', on: false }, { type: 'drop' }, { type: 'inner' }], { id: 'f' });
  const merge = [...f.matchAll(/<feMergeNode in="([^"]+)"\/>/g)].map(m => m[1]);
  assert.deepEqual(merge, ['drop3', 'drop', 'SourceGraphic', 'inner4', 'inner1']);
  assert.equal(M.fxShadowSvgFilter([{ on: false }], { id: 'f' }), '');
});

test('F3 축마다 환산 · spread = feMorphology(drop 양수 dilate · 음수 erode · inner 양수 dilate) · blur 0 = 흐림 없음', () => {
  const f = M.fxShadowSvgFilter([{ type: 'drop', x: 10, y: 4, blur: 8, spread: 2 }], { id: 'f', k: [0.5, 1] });
  assert.match(f, /stdDeviation="2 4"/);
  assert.match(f, /dx="5" dy="4"/);
  assert.match(f, /<feMorphology in="SourceAlpha" operator="dilate" radius="1 2"/);
  assert.match(M.fxShadowSvgFilter([{ type: 'drop', spread: -3 }], { id: 'f' }), /operator="erode" radius="3"/);
  assert.match(M.fxShadowSvgFilter([{ type: 'inner', spread: 3 }], { id: 'f' }), /<feMorphology in="inv" operator="dilate"/);
  assert.doesNotMatch(M.fxShadowSvgFilter([{ blur: 0 }], { id: 'f' }), /feGaussianBlur/);
});

test('F4 영역 — bbox = 옛 −20% 글자 · 배열 = userSpaceOnUse(viewBox 단위)', () => {
  assert.match(M.fxShadowSvgFilter([{}], { id: 'f' }), /x="-20%" y="-20%" width="140%" height="140%"/);
  assert.match(M.fxShadowSvgFilter([{}], { id: 'f', region: [-5, -6, 110, 112] }), /filterUnits="userSpaceOnUse" x="-5" y="-6" width="110" height="112"/);
});

/* ── W4 원 옛 «이너 그림자»(dataset.ellipseShadow 세기 1~100) 흡수 — 열 때 읽기만 새 꼴 · 저장 바이트는 그 블럭 고칠 때만(대성 261127) ── */
const ell = (ds = {}, H = 160, W = H) => ({ dataset: { shapeType: 'ellipse', ...ds }, classList: { contains: (c) => c === 'shape-block' },
  offsetWidth: W, offsetHeight: H, parentElement: { dataset: {} } });

test('E1 변환식 — fxShadowFromEllipse(세기, 화면 높이) = inner · x 0 · y 3H/100 · blur 10H/100 · op 세기×0.6', () => {
  assert.equal(typeof M.fxShadowFromEllipse, 'function');
  assert.deepEqual(M.fxShadowFromEllipse(35, 160), { type: 'inner', on: true, x: 0, y: 4.8, blur: 16, spread: 0, color: '#000000', op: 21 });
  assert.deepEqual(M.fxShadowFromEllipse(1, 100), { type: 'inner', on: true, x: 0, y: 3, blur: 10, spread: 0, color: '#000000', op: 0.6 });
  assert.equal(M.fxShadowFromEllipse(100, 333).blur, 33.3);
  assert.equal(M.fxShadowFromEllipse(null, 100), null, '꺼짐 = null');
});

test('E2 읽기만 — fxShadowsOf(옛 원) = inner 한 줄 · dataset 무변(열기만으로 안 바뀜)', () => {
  const s = ell({ ellipseShadow: '35' });
  const before = JSON.stringify(s.dataset);
  assert.deepEqual(M.fxShadowsOf(s), [M.fxShadowFromEllipse(35, 160)]);
  M.applyFxShadow(s);
  assert.equal(JSON.stringify(s.dataset), before, '읽기·그리기는 키를 안 바꾼다');
  const both = ell({ ellipseShadow: '35', fxShadow: 'on' });
  assert.deepEqual(M.fxShadowsOf(both).map((r) => r.type), ['drop', 'inner'], '옛 drop 6키 + 옛 이너 = 두 줄');
});

test('E3 고칠 때만 흡수 — setFxShadows(옛 원) = ellipseShadow 지움 · 배열로 · 원이 아니면 손 0', () => {
  const s = ell({ ellipseShadow: '35' });
  M.setFxShadows(s, M.fxShadowsOf(s), { history: false });
  assert.equal(s.dataset.ellipseShadow, undefined, '옛 키 걷힘');
  assert.deepEqual(JSON.parse(s.dataset.fxShadows), [{ type: 'inner', on: true, x: 0, y: 4.8, blur: 16, spread: 0, color: '#000000', op: 21 }]);
  const r = el('shape-block', { shapeType: 'rectangle', ellipseShadow: '35' });
  assert.deepEqual(M.fxShadowsOf(r), [], '원 아닌 도형의 낡은 키는 안 읽음(옛 그리개도 원만 그림)');
});
