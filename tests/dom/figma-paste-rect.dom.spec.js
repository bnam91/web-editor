/* figma-paste-rect.dom.spec.js — 141 ◑ FIGMA-CLIPBOARD-PASTE-01 고침(지디 261130): Figma 사각형(칠 SOLID)이 «빈 그림 asset» 으로 오던 것.
 *   기대 = 고디터 표준 사각형(convertAssetToRect 와 같은 틀 = makeFrameBlock 래퍼 + makeShapeBlock('rectangle')) · 칠 색 · 모서리 · 크기 그대로.
 *   ★기대값은 손으로 박은 hex 가 아니다 — 픽스처 clip 을 node 쪽에서 kiwi 로 풀어 그 사각형의 fillPaints·cornerRadius·size 에서 낸다.
 *   PR1 낱 사각형(clip-2-rect) · PR2 프레임 안 사각형(clip-4-frame › Rectangle 2) · PR3 [지킴] 그림 칠(clip-3-image) = 빈 그림 칸 그대로
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const FX = path.join(__dirname, '../unit/fixtures/figma-paste');
const clip = (c) => fs.readFileSync(path.join(FX, c + '.html'), 'utf8');

/** 픽스처 → 첫 사각형 노드(Figma 값 그대로) — FP11 bombHtml 과 같은 풀기 */
async function figmaRect(c) {
  const { pathToFileURL } = require('url');
  const nm = (p) => pathToFileURL(path.join(__dirname, '../../node_modules', p)).href;
  const { inflateSync } = await import(nm('fflate/esm/index.mjs'));
  const { decompress } = await import(nm('fzstd/esm/index.mjs'));
  const { decodeBinarySchema, compileSchema } = await import(nm('kiwi-schema/kiwi-esm.js'));
  const h = clip(c);
  const buf = Buffer.from(h.slice(h.indexOf('(figma)') + 7, h.indexOf('(/figma)')), 'base64');
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const n0 = dv.getUint32(12, true), c0 = buf.subarray(16, 16 + n0);
  const n1 = dv.getUint32(16 + n0, true), c1 = buf.subarray(20 + n0, 20 + n0 + n1);
  const msg = compileSchema(decodeBinarySchema(inflateSync(c0))).decodeMessage(decompress(c1));
  const n = msg.nodeChanges.find((x) => /RECTANGLE$/.test(x.type));
  const p = n.fillPaints.find((f) => f.type === 'SOLID' && f.visible !== false);
  const ch = (v) => Math.round(v * 255);
  return { rgb: `rgb(${ch(p.color.r)}, ${ch(p.color.g)}, ${ch(p.color.b)})`, radius: n.cornerRadius || 0, w: Math.round(n.size.x), h: Math.round(n.size.y), name: n.name };
}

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
const paste = (page, html) => page.evaluate((html) => {
  const dt = new DataTransfer(); dt.setData('text/html', html); dt.setData('text/plain', '');
  const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
  document.dispatchEvent(ev); return ev.defaultPrevented;
}, html);
/** 붙인 새 섹션(맨 끝)의 사각형 모습 */
const look = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
  const s = sec.querySelector('.shape-block'), w = s?.parentElement, svg = s?.querySelector('svg');
  return {
    shapes: sec.querySelectorAll('.shape-block').length, assets: sec.querySelectorAll('.asset-block').length,
    type: s?.dataset.shapeType || null, wrapFrame: !!w?.classList.contains('frame-block'),
    rgb: svg ? getComputedStyle(svg).color : null,
    radius: w ? parseFloat(getComputedStyle(w).borderTopLeftRadius) || 0 : null,
    w: w ? w.offsetWidth : null, h: w ? w.offsetHeight : null,   // CSS px(화면 배율 무관 · getBoundingClientRect 는 캔버스 배율 0.4 를 곱한 화면 px)
    name: w?.dataset.layerName || null,
  };
});

for (const [k, c] of [['PR1 낱 사각형', 'clip-2-rect'], ['PR2 프레임 안 사각형', 'clip-4-frame']]) {
  test(`${k}(${c}) → 고디터 사각형 · 칠 색 RGB = Figma fillPaints · 모서리 · 크기`, async ({ page }) => {
    const want = await figmaRect(c);
    const errs = await scene(page);
    expect(await paste(page, clip(c))).toBe(true);
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .section-block').length)).toBe(2);
    const got = await look(page);
    console.log(`[${k}] want=${JSON.stringify(want)} got=${JSON.stringify(got)}`);
    expect({ shapes: got.shapes, assets: got.assets, type: got.type, wrapFrame: got.wrapFrame }, '빈 그림 칸이 아니라 사각형(래퍼 프레임 + shape)').toEqual({ shapes: 1, assets: 0, type: 'rectangle', wrapFrame: true });
    expect(got.rgb, '칠 색 RGB = Figma fillPaints').toBe(want.rgb);
    expect(got.radius, '모서리 = Figma cornerRadius').toBe(want.radius);
    expect([got.w, got.h], '크기 = Figma size').toEqual([want.w, want.h]);
    expect(got.name, '레이어 이름 = Figma 이름').toBe(want.name);
    expect(errs).toEqual([]);
  });
}

test('PR3 [지킴] 그림 칠(clip-3-image) = 빈 그림 칸 그대로 · 사각형 0', async ({ page }) => {
  const errs = await scene(page);
  expect(await paste(page, clip('clip-3-image'))).toBe(true);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .section-block').length)).toBe(2);
  const got = await look(page);
  expect({ shapes: got.shapes, assets: got.assets }).toEqual({ shapes: 0, assets: 1 });
  expect(errs).toEqual([]);
});

/* PR4 모서리 ≠ 0 — 픽스처 둘은 cornerRadius 0(필드 없음)이라 모서리 길을 못 잰다 → 클립보드가 싣는 꼴(fill·radius)을 importFigmaFrames 에 바로 */
test('PR4 모서리 12 · 칠 #3366cc → 래퍼 radius 12px · overflow hidden · 칠 rgb(51, 102, 204)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(async () => (await import('/js/io/import-figma-json.js')).importFigmaFrames([{ name: 'F', width: 860, background: '#ffffff', children: [{ type: 'RECTANGLE', name: 'R12', x: 0, y: 0, width: 200, height: 80, fill: '#3366cc', radius: 12 }] }], null, { preserveHistory: true }));
  const got = await look(page);
  const ov = await page.evaluate(() => getComputedStyle([...document.querySelectorAll('#canvas .section-block')].pop().querySelector('.shape-block').parentElement).overflow);
  expect({ shapes: got.shapes, rgb: got.rgb, radius: got.radius, w: got.w, h: got.h, ov }).toEqual({ shapes: 1, rgb: 'rgb(51, 102, 204)', radius: 12, w: 200, h: 80, ov: 'hidden' });
  expect(errs).toEqual([]);
});
