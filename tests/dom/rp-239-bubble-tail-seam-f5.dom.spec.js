/* rp-239-bubble-tail-seam-f5.dom.spec.js — 우측패널 RP-NEXT15 #239(T2-15510-11 «191배율 — 말꼬리와 사각형 사이 실선 경계 보임») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f6 · 앱 0 · train c2ad9aff0 위로 이음(261219 · 지디 판 ⓐ 꼬리 쪽 몸 모서리 줄임 CSS · 고칠 손 f7)
 *   새 문서 · 말풍선(꼬리 left) · 줌 191% → 꼬리 위 칸마다(세로 줄) «몸 색 → 다른 색 → 몸/꼬리 색» 끼인 줄 0 (실화면 픽셀 · page.screenshot)
 *   ★옛 문서 저장 바이트 무변(고침 = CSS 만 · 옛 문서도 같이 고쳐짐)
 *   자리 짐작 = css/editor-blocks.css:4038-4048 .tb-bubble-tail(19×16 · bottom 10px · fill --bubble-bg) — 맞닿는 면 서브픽셀 틈 */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');
const { waitZoomSettled } = require('./_root-harness.js');

/* [지킴] 키 없는 옛 문서 = 고르고 풀기만 해도 저장 바이트 같음(지디 261219 · 새 키는 손댄 때만) */
async function bytesSame(page) {
  const s0 = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { const b = window.__gT; if (window.selectBlock) window.selectBlock(b); else b.click(); });
  await raf(page);
  return page.evaluate((a) => { window.deselectAll(); return a === window.serializeProject(); }, s0);
}
test('#239 말풍선 줌 191% — 꼬리·몸 사이 끼인 줄 0', async ({ page }) => {
  const errs = await openBlock(page, "addSpeechBubbleBlock('left')", 'text-block'); await raf(page);
  const s0 = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { window.deselectAll(); window.applyZoom(191); });
  await waitZoomSettled(page, 191).catch(() => {});
  await page.evaluate(() => { window.__gT.querySelector('.tb-bubble-tail').scrollIntoView({ block: 'center', inline: 'center' }); });
  await page.mouse.move(2, 2); await raf(page); await raf(page);   /* v2: 고정 대기 걷음(census W3) */
  const m = await page.evaluate(() => { const b = window.__gT, t = b.querySelector('.tb-bubble-tail'), body = b.querySelector('.tb-bubble'), tr = t.getBoundingClientRect(), br = body.getBoundingClientRect();
    return { tail: [tr.left, tr.top, tr.width, tr.height], body: [br.left, br.top, br.width, br.height], bg: getComputedStyle(body).backgroundColor, dir: b.dataset.tail, zoom: document.getElementById('zoom-display')?.textContent?.trim() }; });
  console.log('BUB-TAIL', JSON.stringify(m));
  expect(m.tail[2] > 0 && m.body[2] > 0, '[전제] 꼬리·몸 보임').toBe(true);
  const pad = 10, clip = { x: Math.floor(m.tail[0]) - 2, y: Math.floor(m.tail[1]) - pad, width: Math.ceil(m.tail[2]) + 4, height: Math.ceil(m.tail[3]) + pad * 2 };
  const buf = await page.screenshot({ clip });
  const r = await page.evaluate(async ({ b64, bg }) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
    const [R, G, B] = bg.match(/\d+/g).map(Number), far = (i) => Math.abs(d[i] - R) + Math.abs(d[i + 1] - G) + Math.abs(d[i + 2] - B);
    let cols = 0, seams = [], both = 0;
    for (let x = 0; x < c.width; x++) {
      const col = []; for (let y = 0; y < c.height; y++) col.push(far((y * c.width + x) * 4));
      const fill = col.map((v) => v <= 12); const first = fill.indexOf(true), last = fill.lastIndexOf(true);
      if (first < 0 || last - first < 4) continue; cols++;
      /* 이음선 = 몸 색 사이 «얇은» 띠(1~3px 연속) — 둥근 모서리 밖 같은 큰 틈(생긴 꼴)은 안 셈 */
      let run = 0, thin = [], worst = 0;
      for (let y = first; y <= last + 1; y++) { if (y <= last && !fill[y]) { run++; worst = Math.max(worst, col[y]); } else { if (run >= 1 && run <= 3) thin.push([y - run, run]); run = 0; } }
      if (thin.length) seams.push({ x, thin, worst }); else both++;
    }
    return { w: c.width, h: c.height, cols, clean: both, seams: seams.slice(0, 12), nSeam: seams.length };
  }, { b64: buf.toString('base64'), bg: m.bg });
  console.log('BUB-SEAM', JSON.stringify(r));
  expect(r.cols, '[전제] 꼬리 자리에 몸 색 세로 줄 있음').toBeGreaterThan(4);
  expect.soft(r.nSeam, '★몸 색 사이 끼인 얇은 다른 색 줄(1~3px) 0(꼬리·몸 이음선 · #239)').toBe(0);
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100).catch(() => {});
  expect.soft(await page.evaluate((a) => { window.deselectAll(); return a === window.serializeProject(); }, s0), '★옛 문서(키 없음) 저장 바이트 무변(고침 = CSS · 줌 오가도)').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
