/* figma-clipboard-shapes.test.mjs — 313 FIGMA-PASTE-MORE-SHAPES-01 클립보드 쪽(js/io/figma-clipboard.js figmaClipToFrames).
 * 픽스처 clip-2-rect 의 사각형 노드를 바꿔(종류·count·starInnerScale·fillPaints·opacity) 실는 키를 잰다. 기대 = 그 노드 값.
 * K1 원·별·다각형 = shape 키(ellipse·star·polygon) · fill · 별 starPoints(count)·starInner(×100) · 다각형 sides
 * K2 칠 alpha = color.a × paint.opacity → fillOpacity · 노드 opacity → opacity (1 이면 키 없음)
 * K3 선형 그라데이션 = gradient {type linear · angle(변환에서) · stops #rrggbb·offset} · 원형 = radial · 원뿔/다이아 = fill 첫 정지점 + approxPaints
 * K4 [보안] 범위 밖 숫자 자름 · 정지점 상한 16 · 사각형 옛 키(fill·radius) 그대로(141 C7)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkTmpRoot('gd-figshapes-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(tmp, 'figma-clipboard.js'), fs.readFileSync(path.join(ROOT, 'js/io/figma-clipboard.js'), 'utf8').replace(/'\.\.\/\.\.\/node_modules\/([^']+)'/g, (_, r) => `'${pathToFileURL(path.join(ROOT, 'node_modules', r)).href}'`));
const M = await import(pathToFileURL(path.join(tmp, 'figma-clipboard.js')).href);
const base = () => M.decodeFigmaClipboard(fs.readFileSync(path.join(ROOT, 'tests/unit/fixtures/figma-paste/clip-2-rect.html'), 'utf8')).message;
const kid = (mut) => { const m = base(); mut(m.nodeChanges.find((x) => /RECTANGLE$/.test(x.type))); const r = M.figmaClipToFrames(m); return { k: r.frames[0].children[0], r }; };
const SOLID = (r, g, b, a = 1, opacity = 1) => ({ type: 'SOLID', color: { r, g, b, a }, opacity, visible: true });
const hx = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const ID = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
const GRAD = (type, transform = ID, stops = [[1, 0, 0, 0], [0, 0, 1, 1]]) => ({ type, visible: true, opacity: 1, transform, stops: stops.map(([r, g, b, p]) => ({ color: { r, g, b, a: 1 }, position: p })) });

test('K1 원·별·다각형 → shape 키 · fill · 별 꼭짓점·통통함 · 다각형 변', () => {
  const p = SOLID(0.2, 0.4, 0.8);
  assert.deepEqual(((o) => ({ type: o.type, shape: o.shape, fill: o.fill }))(kid((n) => { n.type = 'ELLIPSE'; n.fillPaints = [p]; }).k), { type: 'RECTANGLE', shape: 'ellipse', fill: hx(p.color) });
  const s = kid((n) => { n.type = 'STAR'; n.count = 7; n.starInnerScale = 0.5; n.fillPaints = [p]; }).k;
  assert.deepEqual({ shape: s.shape, starPoints: s.starPoints, starInner: s.starInner }, { shape: 'star', starPoints: 7, starInner: 50 });
  const g = kid((n) => { n.type = 'REGULAR_POLYGON'; n.count = 6; n.fillPaints = [p]; });
  assert.deepEqual({ shape: g.k.shape, sides: g.k.sides, approx: g.r.approxShapes }, { shape: 'polygon', sides: 6, approx: 1 });
  assert.equal(kid((n) => { n.type = 'REGULAR_POLYGON'; n.count = 3; n.fillPaints = [p]; }).r.approxShapes, 0, '삼각형 = 근사 아님');
});
test('K2 칠 alpha = color.a × paint.opacity · 노드 opacity · 1 이면 키 없음', () => {
  const k = kid((n) => { n.fillPaints = [SOLID(0.2, 0.4, 0.8, 0.5, 0.8)]; n.opacity = 0.6; }).k;
  assert.deepEqual({ fillOpacity: k.fillOpacity, opacity: k.opacity }, { fillOpacity: 0.4, opacity: 0.6 });
  const k1 = kid((n) => { n.fillPaints = [SOLID(0.2, 0.4, 0.8)]; }).k;
  assert.equal('fillOpacity' in k1 || 'opacity' in k1, false);
});
test('K3 그라데이션 — 선형(항등 = 90deg · 세로 = 180deg) · 원형 · 원뿔/다이아 = 첫 정지점 + approxPaints', () => {
  const l = kid((n) => { n.fillPaints = [GRAD('GRADIENT_LINEAR')]; }).k;
  assert.deepEqual(l.gradient, { type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }] });
  assert.equal(l.fill, '#ff0000', '단색 물러남 자리 = 첫 정지점');
  const v = kid((n) => { n.size = { x: 100, y: 100 }; n.fillPaints = [GRAD('GRADIENT_LINEAR', { m00: 0, m01: 1, m02: 0, m10: -1, m11: 0, m12: 1 })]; }).k;
  assert.equal(v.gradient.angle, 180, '위→아래');
  assert.equal(kid((n) => { n.fillPaints = [GRAD('GRADIENT_RADIAL')]; }).k.gradient.type, 'radial');
  for (const t of ['GRADIENT_ANGULAR', 'GRADIENT_DIAMOND']) {
    const a = kid((n) => { n.fillPaints = [GRAD(t)]; });
    assert.deepEqual({ fill: a.k.fill, gradient: a.k.gradient, approx: a.r.approxPaints }, { fill: '#ff0000', gradient: undefined, approx: 1 }, t);
  }
});
test('K4 [보안] 범위 자름 · 정지점 16 · 사각형 옛 키 그대로', () => {
  const s = kid((n) => { n.type = 'STAR'; n.count = 999; n.starInnerScale = 7; n.fillPaints = [SOLID(1, 1, 1)]; }).k;
  assert.deepEqual([s.starPoints, s.starInner], [12, 95]);
  const many = kid((n) => { n.fillPaints = [GRAD('GRADIENT_LINEAR', ID, Array.from({ length: 40 }, (_, i) => [0, 0, 0, i / 39]))]; }).k;
  assert.equal(many.gradient.stops.length, 16);
  const r = kid((n) => { n.fillPaints = [SOLID(0.85, 0.85, 0.85)]; n.cornerRadius = 8; }).k;
  assert.deepEqual(r, { name: r.name, x: r.x, y: r.y, width: r.width, height: r.height, type: 'RECTANGLE', fill: '#d9d9d9', radius: 8 }, '141 사각형 키 그대로(새 키 0)');
});
