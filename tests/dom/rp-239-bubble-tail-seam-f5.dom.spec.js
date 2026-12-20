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
test.use({ deviceScaleFactor: 2 });   /* v5(261219): 미카사 = 레티나(dpr 2) 191% · 헤드리스 dpr 1 = 맞닿는 줄 231 고름(v4 판 rise 0) */
test('#239 말풍선 줌 191% — 꼬리·몸 맞닿는 줄 밝은 실금 0', async ({ page }) => {
  const errs = await openBlock(page, "addSpeechBubbleBlock('left')", 'text-block'); await raf(page);
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100).catch(() => {});   /* v3(261219 · 인텔 바탕 판 바이트 빨): 처음 줌이 100 아니면 저장 비교가 줌 탓으로 갈림 → 같은 줌에서 앞뒤 잼 */
  /* v6(지디 GO 261219): 지킴 = 옛 말풍선 블럭 outerHTML 무변 + 꼬리 bbox 무변(줌 오감 · 제목 글 블럭 style 다시 씀은 말풍선 손 0 → 판 밖) */
  const bub = () => page.evaluate(() => { window.deselectAll(); const b = window.__gT, t = b.querySelector('.tb-bubble-tail').getBoundingClientRect(), o = b.getBoundingClientRect(); const k = b.cloneNode(true); [k, ...k.querySelectorAll('[style]')].forEach((e) => e.hasAttribute?.('style') && e.setAttribute('style', e.style.cssText));   /* v7: style 글 = 브라우저 정규형(cssText)으로 맞춰 잼 — 줌 길이 «font-family:'Pretendard',sans-serif» → «font-family: Pretendard, sans-serif;» 다시 씀(바탕 판 · 뜻 같음) */
    return { html: k.outerHTML.replace(/\s(selected|item-selected)\b/g, ''), tail: [t.left - o.left, t.top - o.top, t.width, t.height].map((v) => Math.round(v * 10) / 10) }; });
  const s0 = await bub();
  await page.evaluate(() => { window.deselectAll(); window.applyZoom(191); });
  await waitZoomSettled(page, 191).catch(() => {});
  await page.evaluate(() => { window.__gT.querySelector('.tb-bubble-tail').scrollIntoView({ block: 'center', inline: 'center' }); });
  await page.mouse.move(2, 2); await raf(page); await raf(page);   /* v2: 고정 대기 걷음(census W3) */
  const m = await page.evaluate(() => { const b = window.__gT, t = b.querySelector('.tb-bubble-tail'), body = b.querySelector('.tb-bubble'), tr = t.getBoundingClientRect(), br = body.getBoundingClientRect();
    return { tail: [tr.left, tr.top, tr.width, tr.height], body: [br.left, br.top, br.width, br.height], bg: getComputedStyle(body).backgroundColor, dir: b.dataset.tail, zoom: document.getElementById('zoom-display')?.textContent?.trim() }; });
  console.log('BUB-TAIL', JSON.stringify(m));
  expect(m.tail[2] > 0 && m.body[2] > 0, '[전제] 꼬리·몸 보임').toBe(true);
  /* v4(261219 · 미카사 ⓓ train debd58e1e 191%: 몸·꼬리 «맞닿는 면»에 1화소 밝은 실금 — 꼬리 가운데 열 몸 229 → 맞닿는 줄 239 → 꼬리 229 · 어두운 선 0 · 쐐기 끝 흐림은 판 밖)
     잼 = 꼬리 가운데 열 · 몸 아래 끝 ↔ 꼬리 윗변 맞닿는 줄(±2) 밝기 최대가 위(몸)·아래(꼬리) 3줄 떨어진 밝기보다 큼 = 실금 · [대조] 몸 안 한 열(같은 높이 띠)은 고름 */
  const geo = await page.evaluate(() => { const b = window.__gT, t = b.querySelector('.tb-bubble-tail').getBoundingClientRect(), y = b.querySelector('.tb-bubble').getBoundingClientRect();
    const seam = Math.abs(t.top - y.bottom) < Math.abs(t.bottom - y.top) ? y.bottom : y.top;   /* 꼬리가 몸 아래(보통) or 위 */
    return { tx: t.left + t.width / 2, bx: y.left + 6, by: y.top + y.height / 2, seam, dpr: window.devicePixelRatio || 1 }; });
  const lum = async (x, yc) => { const clip = { x: Math.round(x), y: Math.round(yc) - 8, width: 1, height: 16 }; const buf = await page.screenshot({ clip });
    return page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(Math.floor(im.width / 2), 0, 1, im.height).data, out = []; for (let k = 0; k < im.height; k++) out.push(Math.round((d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2]) / 3)); return out; }, buf.toString('base64')); };
  const col = await lum(geo.tx, geo.seam), ctl = await lum(geo.bx, geo.by);   /* v5: [대조] 몸 왼 안쪽 6px · 높이 가운데 열(글 없음 · v4 = 왼끝+8 · 맞닿는 줄 −12 → 몸 밖 흰 바탕 섞임 = 대조 빨) */
  const mid = Math.round(col.length / 2), win = [mid - 2 * geo.dpr, mid + 2 * geo.dpr].map(Math.round);
  let pk = win[0]; for (let k = win[0]; k <= win[1]; k++) if (col[k] > col[pk]) pk = k;
  const off = Math.round(3 * geo.dpr), up = col[Math.max(0, pk - off)], dn = col[Math.min(col.length - 1, pk + off)];
  const r = { col, ctl, pk, peak: col[pk], up, dn, rise: col[pk] - Math.max(up, dn), ctlSpread: Math.max(...ctl) - Math.min(...ctl) };
  console.log('BUB-SEAM4', JSON.stringify(r));
  /* [기록] 실금 픽셀 = 헤드리스 재현 0(dpr 1·2 · 맞닿는 줄 231 고름) · GPU 래스터/서브픽셀 짐작 · 실앱 미카사 191% 가 판(지디 GO 261219) → 빨/초 안 셈 · 잰 값만 남김 */
  console.log('BUB-SEAM4-REC', JSON.stringify({ sameFill: Math.abs(up - dn) <= 6, ctlEven: r.ctlSpread <= 3, seamOk: r.rise <= 3, rise: r.rise, ctlSpread: r.ctlSpread }));
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100).catch(() => {});
  const s1 = await bub();
  if (s1.html !== s0.html) { const a = s0.html, b = s1.html; let i = 0; while (i < a.length && a[i] === b[i]) i++; console.log('BUB-BYTES-DIFF', i,   /* v8: 고정 창(slice(a, b + N)) 0 — 기록 줄만 · 단언 아님 · fixed-window-census W1 */
      JSON.stringify(a.slice(Math.max(0, i - 80)).slice(0, 160)), JSON.stringify(b.slice(Math.max(0, i - 80)).slice(0, 160))); }
  expect.soft(s1.html === s0.html, '★옛 말풍선(키 없음) 블럭 outerHTML 무변(고침 = CSS · 줌 오가도)').toBe(true);
  expect.soft(s1.tail, `★꼬리 bbox 무변(블럭 기준 · 100% 앞뒤 · ${JSON.stringify(s0.tail)})`).toEqual(s0.tail);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
