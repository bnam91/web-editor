/* liner-circle-size-181 — 0.9.13 181 t13F-05(현빈 261122 · 166 후속): 라이너 «원형» 의 «원 크기» 칸이 100 에서 바닥 — 원이 더 안 작아진다.
 *   원인: 원 크기 = dataset.liner.curvature(0~100) · 반지름 = 최대 × (1 − c/100 × 0.4) ⇒ 100 이 0.6(가장 작은 원)에서 멈춤.
 *   고침: 원형만 칸 상한 LINER_CIRCLE_SIZE_MAX(200 ⇒ 0.2) · 0~100 은 옛 식 그대로(옛 저장본 그림 무변) · 아치·물결은 0~100 그대로(100 = 반원).
 *   하한 근거: 반지름 바닥 8px(옛 Math.max(8, …)) · 글이 둘레를 넘치면 글자 맞춤 루프가 줄인다(바닥 6px) — 글자 안 넘침은 그 루프가 지킨다.
 * C1 linerCircleScale — 0·50·100 = 옛 값(1 · 0.8 · 0.6) · 200 = 0.2 · 넘으면 200 · NaN = 기본 50
 * C2 normLinerCurvature(preset, x) — circle 은 0~200 · 그 밖은 0~100(옛 normCurvature)
 * C3 패널 «원 크기» 슬라이더 max = 원형이면 200 · 프리셋 바꿀 때 max 를 고친 뒤 읽는다(아치로 가면 100 으로 잘림)
 * C4 옛 경로 무변 — 아치 곡률 150 이 와도 100 과 같은 경로(반원)
 * (DOM = tests/dom/liner-circle-size-181.dom.spec.js · 이 기계에선 안 돎)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { readSrc } from './_srcread.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = readSrc(ROOT, 'js', 'liner-transform.js');
const ctx = { window: {}, document: { readyState: 'complete', querySelectorAll: () => [], body: {} }, MutationObserver: class { observe() {} }, console };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(SRC, ctx);
const W = ctx.window;

test('C1 linerCircleScale — 0~100 옛 값 · 200 = 0.2 · 넘침 잘림 · NaN = 기본', () => {
  assert.equal(typeof W.linerCircleScale, 'function', '⛔linerCircleScale 없음');
  assert.equal(W.LINER_CIRCLE_SIZE_MAX, 200);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  near(W.linerCircleScale(0), 1); near(W.linerCircleScale(50), 0.8); near(W.linerCircleScale(100), 0.6);
  near(W.linerCircleScale(200), 0.2); near(W.linerCircleScale(999), 0.2); near(W.linerCircleScale(-5), 1); near(W.linerCircleScale('x'), 0.8);
});

test('C2 normLinerCurvature — circle 0~200 · 그 밖 0~100', () => {
  assert.equal(typeof W.normLinerCurvature, 'function', '⛔normLinerCurvature 없음');
  assert.equal(W.normLinerCurvature('circle', 150), 150);
  assert.equal(W.normLinerCurvature('circle', 300), 200);
  assert.equal(W.normLinerCurvature('arc-up', 150), 100);
  assert.equal(W.normLinerCurvature('wave', 40), 40);
  assert.equal(W.normLinerCurvature('circle', NaN), 50);
  assert.match(SRC, /cfg\.curvature\s*=\s*normLinerCurvature\(cfg\.preset, cfg\.curvature\)/, '⛔applyLiner 가 아직 0~100 으로 자른다');
});

test('C3 패널 원 크기 max — 원형 200 · 프리셋 바꿀 때 max 먼저 고침', () => {
  assert.match(SRC, /id: 'lnr-curvature',[^}]*min: 0, max: cfg\.preset === 'circle' \? LINER_CIRCLE_SIZE_MAX : 100 \}/);   // ★기대 바뀜(표준 블럭 슬롯 숫자 · 탑 워커 liner-std 261127)
  const i = SRC.indexOf('const read = () => {'), j = SRC.indexOf("curvature:     _lnrNum(propPanel, 'lnr-curvature'");   // ★기대 바뀜(표준 블럭 슬롯 숫자 · 탑 워커 liner-std 261127)
  const k = SRC.indexOf("cv0.max = String(pv0 === 'circle' ? LINER_CIRCLE_SIZE_MAX : 100)");
  assert.ok(i > 0 && k > i && k < j, '⛔read() 가 슬라이더 max 를 고치기 전에 값을 읽는다(아치로 가도 150 이 남음)');
});

test('C4 옛 경로 무변 — 아치 150 = 100(반원)', () => {
  assert.equal(W.buildLinerPathD('arc-up', 150, 400, 80, 12, 200, 188), W.buildLinerPathD('arc-up', 100, 400, 80, 12, 200, 188));
  assert.equal(W.buildLinerPathD('circle', 50, 400, 400, 12, 200, 100), 'M 200,300 A 100,100 0 1 1 200,100 A 100,100 0 1 1 200,300');
});
