/* rp-256-asset-dblclick-keep-size-f5.dom.spec.js — 우측패널 RP-NEXT15 #256(T2-15510-28 «에셋 더블클릭하면 안 이미지가 너비맞춤») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · ng 92919bf5d 위
 *   에셋(맞춤 cover · 블럭과 다른 비율 그림 4:1) 더블클릭 = 편집 진입 → 보이던 그림 크기 그대로(너비맞춤으로 안 바뀜)
 *   자리 짐작 = image-handling.js:79-90 enterImageEditMode — data-img-w 없으면 initW = frameW(늘 너비맞춤)
 *   [지킴] 한 번 편집해 둔 그림(data-img-w 있음)은 다시 더블클릭해도 그 크기 그대로(applyImageTransform) */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');

const png = (page) => page.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#3b82f6'; g.fillRect(0, 0, 800, 200); g.fillStyle = '#f59e0b'; g.fillRect(300, 50, 200, 100); return c.toDataURL('image/png'); });
/* 보이는 그림 크기(화면 px) — 편집 전 = object-fit 셈(cover·contain · 그 밖 = 상자 그대로) · 편집 중 = 상자 그대로(objectFit fill + 너비 박음) */
const shown = (page, id) => page.evaluate((i) => {
  const img = document.getElementById(i).querySelector('.asset-img'), r = img.getBoundingClientRect(), f = getComputedStyle(img).objectFit, nw = img.naturalWidth, nh = img.naturalHeight;
  const s = f === 'cover' ? Math.max(r.width / nw, r.height / nh) : f === 'contain' ? Math.min(r.width / nw, r.height / nh) : null;
  return { fit: f, w: s ? nw * s : r.width, h: s ? nh * s : r.height, box: [r.width, r.height].map((v) => Math.round(v * 10) / 10), editing: document.getElementById(i).classList.contains('img-editing'), dataW: document.getElementById(i).dataset.imgW ?? null };
}, id);
async function dbl(page, id) {
  const c = await page.evaluate((i) => { const b = document.getElementById(i); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(c.x, c.y); await raf(page);
  await page.mouse.dblclick(c.x, c.y);
  await page.waitForFunction((i) => document.getElementById(i).classList.contains('img-editing'), id); await raf(page);
}

test('#256 에셋 더블클릭 = 보이던 그림 크기 그대로(너비맞춤 0)', async ({ page }) => {
  const errs = await openBlock(page, 'addAssetBlock()', 'asset-block'); await raf(page);
  const src = await png(page);
  const id = await page.evaluate((s) => { const a = window.__gT; window.setAssetImageFromSrc(a, s); return a.id; }, src);
  await page.waitForFunction((i) => { const im = document.getElementById(i)?.querySelector('.asset-img'); return im && im.complete && im.naturalWidth > 0; }, id); await raf(page);
  const pre = await shown(page, id);
  console.log('ASSET-SHAPE pre', JSON.stringify(pre));
  expect(pre.dataW, '[전제] 편집 기록(data-img-w) 없음 = 첫 진입').toBeNull();
  expect(pre.fit, '[전제] 맞춤 cover(기본)').toBe('cover');
  expect(Math.abs(pre.w - pre.box[0]) > 4 || Math.abs(pre.h - pre.box[1]) > 4, '[전제] 그림 비율 ≠ 블럭 비율(cover 가 잘라 보임)').toBe(true);
  await dbl(page, id);
  const post = await shown(page, id);
  console.log('ASSET-SHAPE post', JSON.stringify(post));
  expect.soft(Math.abs(post.w - pre.w), `★더블클릭 뒤 그림 너비 = 보이던 너비(${pre.w.toFixed(1)} → ${post.w.toFixed(1)} · #256 너비맞춤 0)`).toBeLessThanOrEqual(1.5);
  expect.soft(Math.abs(post.h - pre.h), `★더블클릭 뒤 그림 높이 = 보이던 높이(${pre.h.toFixed(1)} → ${post.h.toFixed(1)})`).toBeLessThanOrEqual(1.5);
  /* [지킴] 편집 기록 있는 그림 — 나갔다 다시 들어와도 그 크기 */
  await page.keyboard.press('Escape'); await page.waitForFunction((i) => !document.getElementById(i).classList.contains('img-editing'), id); await raf(page);
  await dbl(page, id);
  const again = await shown(page, id);
  expect.soft(Math.abs(again.w - post.w), '[지킴] 다시 더블클릭 = 앞 편집 크기 그대로').toBeLessThanOrEqual(1.5);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
