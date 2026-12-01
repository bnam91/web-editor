/* figma-paste-shapes.dom.spec.js — 313 FIGMA-PASTE-MORE-SHAPES-01(141◑ 사각형 bb30cec85 의 다음 · 지디 261201 · 지시서 JJ-313-261201)
 *   옛: 원·별·다각형·투명도·그라데이션 칠이 «빈 그림 칸»(asset)으로 왔다(원·별·다각형) · 투명도·그라데이션은 사각형도 버려졌다.
 *   새(가져오기 = Figma 기준): 고디터 shape(사각형과 같은 래퍼 frame + makeShapeBlock(type)) · 칠 색·크기 · 별 꼭짓점·통통함 · 칠 alpha · 노드 opacity · 그라데이션 정지점.
 *   ★클립보드 = 진짜 kiwi 바이트 — 픽스처 clip-2-rect 의 사각형 노드를 시험 안에서 바꿔(종류·count·starInnerScale·fillPaints·opacity) 다시 감싼다(FP11 공격 클립 꼴).
 *     미카사 원바이트(fileKey·S3)는 커밋 안 함. 기대값 = 지은 노드에서 뽑은 값(손 hex 아님).
 *   SH1 원 · SH2 별(7 꼭짓점 · 안쪽 0.5) · SH3 다각형(3) · SH4 칠 alpha 0.5×0.8 + 노드 opacity 0.6 · SH5 선형 그라데이션(정지점 둘 · 왼→오 = 90deg)
 *   SH6 원형 그라데이션 = radial · SH7 원뿔(ANGULAR) = 첫 정지점 단색 + 알림
 * ⛔고정 대기 0 · 크기는 offsetWidth(화면 px 금지). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const FX = path.join(__dirname, '../unit/fixtures/figma-paste');
async function kiwi() {
  const { pathToFileURL } = require('url');
  const nm = (p) => pathToFileURL(path.join(__dirname, '../../node_modules', p)).href;
  const { inflateSync, deflateSync } = await import(nm('fflate/esm/index.mjs'));
  const { decompress } = await import(nm('fzstd/esm/index.mjs'));
  const { decodeBinarySchema, compileSchema } = await import(nm('kiwi-schema/kiwi-esm.js'));
  return { inflateSync, deflateSync, decompress, decodeBinarySchema, compileSchema };
}
/** clip-2-rect 의 사각형 노드를 mut 로 바꾼 클립보드 html + 바꾼 노드 */
async function clipWith(mut) {
  const K = await kiwi();
  const h = fs.readFileSync(path.join(FX, 'clip-2-rect.html'), 'utf8');
  const buf = Buffer.from(h.slice(h.indexOf('(figma)') + 7, h.indexOf('(/figma)')), 'base64');
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const n0 = dv.getUint32(12, true), c0 = buf.subarray(16, 16 + n0);
  const n1 = dv.getUint32(16 + n0, true), c1 = buf.subarray(20 + n0, 20 + n0 + n1);
  const S = K.compileSchema(K.decodeBinarySchema(K.inflateSync(c0)));
  const msg = S.decodeMessage(K.decompress(c1));
  const node = msg.nodeChanges.find((x) => /RECTANGLE$/.test(x.type));
  mut(node);
  const m = K.deflateSync(S.encodeMessage(msg));
  const u32 = (x) => { const b = Buffer.alloc(4); b.writeUInt32LE(x); return b; };
  const out = Buffer.concat([buf.subarray(0, 12), u32(c0.length), c0, u32(m.length), Buffer.from(m)]);
  return { html: `<span data-buffer="<!--(figma)${out.toString('base64')}(/figma)-->"></span>`, node };
}
const ch = (v) => Math.round(Math.fround(v) * 255);   // kiwi 색 = float32(0.9 → 0.89999997 → 229) — 앱이 푸는 값과 같은 자
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
const rgb = (c, a = 1) => (a < 1 ? `rgba(${ch(c.r)}, ${ch(c.g)}, ${ch(c.b)}, ${a})` : `rgb(${ch(c.r)}, ${ch(c.g)}, ${ch(c.b)})`);
const SOLID = (r, g, b, a = 1, opacity = 1) => ({ type: 'SOLID', color: { r, g, b, a }, opacity, visible: true, blendMode: 'NORMAL' });
const GRAD = (type) => ({ type, opacity: 1, visible: true, blendMode: 'NORMAL', transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
  stops: [{ color: { r: 1, g: 0, b: 0, a: 1 }, position: 0 }, { color: { r: 0, g: 0, b: 1, a: 1 }, position: 1 }] });

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    await window.addSection();
    window.__t = []; const o = window.showToast; window.showToast = (m, ...a) => { window.__t.push(String(m)); return o?.(m, ...a); };
    window.deselectAll?.(); document.activeElement?.blur?.();
  });
  return errs;
}
async function paste(page, html) {
  const ok = await page.evaluate((html) => {
    const dt = new DataTransfer(); dt.setData('text/html', html); dt.setData('text/plain', '');
    const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
    document.dispatchEvent(ev); return ev.defaultPrevented;
  }, html);
  expect(ok).toBe(true);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .section-block').length)).toBe(2);
}
const look = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
  const s = sec.querySelector('.shape-block'), w = s?.parentElement, svg = s?.querySelector('svg');
  let grad = null; try { grad = s?.dataset.shapeGradient ? JSON.parse(s.dataset.shapeGradient) : null; } catch (_) { grad = 'BAD'; }
  return {
    shapes: sec.querySelectorAll('.shape-block').length, assets: sec.querySelectorAll('.asset-block').length,
    type: s?.dataset.shapeType || null, wrapFrame: !!w?.classList.contains('frame-block'),
    rgb: svg ? getComputedStyle(svg).color : null, w: w?.offsetWidth ?? null, h: w?.offsetHeight ?? null,
    starPoints: s?.dataset.starPoints ?? null, starInner: s?.dataset.starInner ?? null, polys: svg ? svg.querySelectorAll('polygon').length : 0,
    vertices: svg?.querySelector('polygon')?.getAttribute('points')?.trim().split(/\s+/).length ?? 0,
    opacity: s ? [s.dataset.opacity ?? null, s.style.opacity || null] : null,
    grad, defStops: svg ? [...svg.querySelectorAll('linearGradient stop, radialGradient stop')].map((x) => x.getAttribute('stop-color')) : [],
    toasts: window.__t.slice(),
  };
});

test('SH1 원(ELLIPSE) → shape ellipse · 칠 RGB · 크기', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.type = 'ELLIPSE'; n.fillPaints = [SOLID(0.2, 0.4, 0.8)]; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  expect({ shapes: g.shapes, assets: g.assets, type: g.type, wrapFrame: g.wrapFrame }).toEqual({ shapes: 1, assets: 0, type: 'ellipse', wrapFrame: true });
  expect([g.rgb, g.w, g.h]).toEqual([rgb(node.fillPaints[0].color), Math.round(node.size.x), Math.round(node.size.y)]);
  expect(errs).toEqual([]);
});

test('SH2 별(STAR · count 7 · starInnerScale 0.5) → shape star · 꼭짓점 7(점 14) · 통통함 50 · 칠 RGB', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.type = 'STAR'; n.count = 7; n.starInnerScale = 0.5; n.fillPaints = [SOLID(0.9, 0.7, 0.1)]; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  expect({ shapes: g.shapes, type: g.type, starPoints: g.starPoints, starInner: g.starInner, vertices: g.vertices })
    .toEqual({ shapes: 1, type: 'star', starPoints: String(node.count), starInner: String(Math.round(node.starInnerScale * 100)), vertices: node.count * 2 });
  expect([g.rgb, g.w, g.h]).toEqual([rgb(node.fillPaints[0].color), Math.round(node.size.x), Math.round(node.size.y)]);
  expect(errs).toEqual([]);
});

test('SH3 다각형(REGULAR_POLYGON · count 3) → shape polygon · 칠 RGB', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.type = 'REGULAR_POLYGON'; n.count = 3; n.fillPaints = [SOLID(0.1, 0.6, 0.3)]; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  expect({ shapes: g.shapes, type: g.type, rgb: g.rgb }).toEqual({ shapes: 1, type: 'polygon', rgb: rgb(node.fillPaints[0].color) });
  expect(errs).toEqual([]);
});

test('SH4 칠 alpha(color.a 0.5 × paint 0.8) → 칠 rgba(…, 0.4) · 노드 opacity 0.6 → 블럭 투명도 60', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.fillPaints = [SOLID(0.2, 0.4, 0.8, 0.5, 0.8)]; n.opacity = 0.6; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  const p = node.fillPaints[0], a = Math.round(p.color.a * p.opacity * 100) / 100;
  expect({ type: g.type, rgb: g.rgb, opacity: g.opacity }).toEqual({ type: 'rectangle', rgb: rgb(p.color, a), opacity: [String(Math.round(node.opacity * 100)), String(Math.round(node.opacity * 100) / 100)] });
  expect(errs).toEqual([]);
});

test('SH5 선형 그라데이션(정지점 둘 · 항등 변환 = 왼→오) → shapeGradient linear 90deg · 정지점 색·자리', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.fillPaints = [GRAD('GRADIENT_LINEAR')]; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  const st = node.fillPaints[0].stops;
  expect(g.grad && { type: g.grad.type, angle: g.grad.angle, stops: g.grad.stops.map((x) => [x.color, x.offset]) })
    .toEqual({ type: 'linear', angle: 90, stops: st.map((x) => [hex(x.color), x.position]) });
  expect(g.defStops.length, 'svg 그라데이션 정지점').toBe(st.length);
  expect(errs).toEqual([]);
});

test('SH6 원형 그라데이션(GRADIENT_RADIAL) → shapeGradient radial · 정지점', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.fillPaints = [GRAD('GRADIENT_RADIAL')]; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  expect(g.grad && { type: g.grad.type, stops: g.grad.stops.map((x) => x.color) }).toEqual({ type: 'radial', stops: node.fillPaints[0].stops.map((x) => hex(x.color)) });
  expect(errs).toEqual([]);
});

test('SH7 원뿔 그라데이션(GRADIENT_ANGULAR) → 첫 정지점 단색 + 알림(무엇을 근사했는지)', async ({ page }) => {
  const { html, node } = await clipWith((n) => { n.fillPaints = [GRAD('GRADIENT_ANGULAR')]; });
  const errs = await scene(page); await paste(page, html);
  const g = await look(page);
  expect({ shapes: g.shapes, grad: g.grad, rgb: g.rgb }).toEqual({ shapes: 1, grad: null, rgb: rgb(node.fillPaints[0].stops[0].color) });
  expect(g.toasts.join(' '), '근사 알림').toContain('첫 색');
  expect(errs).toEqual([]);
});
