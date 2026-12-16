/* rp-249-frame-hitstrip-f4 — #249 T2-15510-21 «[프레임 블럭] 섹션 히트스트립처럼 프레임블럭도 히트스트립»(새 기능 · 빨 먼저 · 탑 261216 · 앱 0 · 바탕 train 71f027dfb)
 *   섹션 히트스트립 = 섹션 위 가장자리 바로 위 띠(css/editor-extra.css:1532 .section-hitzone · bottom:100% · 36 화면px · z 8) · 누르면 섹션 고름
 *   R1 [빨] 프레임 위 가장자리 바로 위(12 화면px) 띠에 hover(띠 보임) 뒤 진짜 누름 = 그 프레임 고름(위에 글 블럭이 있어도 · 섹션 띠와 같은 꼴)
 *   R3 [빨] 띠 자리 hover = 커서 pointer + 옅은 채움 보임(띠 영역 픽셀 바뀜 · 섹션 띠와 같은 꼴 · 지디 ⓑ 261216)
 *   R2 [지킴 · s0fill 44ac9a3d7 판엔 빨] 띠 안 보일 때(hover 없이 바로 누름) 위 글 블럭 아래 끝 누름 = 위 글 블럭 고름(띠가 누름을 가로채지 않음)
 *   SH [대조] 섹션 띠 hover = 채움 보임(픽셀 바뀜 · 잼 자 산 것)
 *   SC [대조] 같은 자리 재기 꼴로 섹션 위 12px 누름 = 섹션 고름(지금 초 · 자 맞음)
 *   IC [지킴] 프레임 안 누름 = 그 프레임 고름(지금 초) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const STRIP_PX = 12;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s0 = await window.addSection(); const sec = await window.addSection(); sec.id = 'sH';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bt = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock('body', { content: 'above the frame '.repeat(6) }); const t = [...document.querySelectorAll('#canvas .text-block')].find((e) => !bt.has(e)); t.id = 'hT';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bf = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !bf.has(e) && !e.dataset.textFrame); fr.id = 'hF';
    window.deselectAll(); return { sec: sec.id, fr: fr.id, above: !!(t.compareDocumentPosition(fr) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
  expect(ids.above, '[전제] 글 블럭이 프레임 위(흐름 차례)').toBe(true);
  await page.evaluate(() => document.getElementById('hF').scrollIntoView({ block: 'center' })); await f2(page); await page.mouse.move(2, 2); await f2(page);
  return errs;
}
const ptAbove = (page, id) => page.evaluate(([i, d]) => { const r = document.getElementById(i).getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top - d)]; }, [id, STRIP_PX]);
const picked = (page) => page.evaluate(() => { const f = document.getElementById('hF'), s = document.getElementById('sH'), t = document.getElementById('hT');
  return f.classList.contains('selected') ? 'frame' : t.classList.contains('selected') || t.querySelector('.selected') ? 'text' : s.classList.contains('selected') ? 'section' : 'none'; });
const viaFrame = async (page, p) => { const c = await page.evaluate(() => { const r = document.getElementById('hF').getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(20, r.height / 2)]; }); await page.mouse.move(c[0], c[1], { steps: 4 }); await f2(page); await page.mouse.move(p[0], p[1], { steps: 4 }); await f2(page); await f2(page); };
test('R1 [빨] #249 프레임 위 가장자리 바로 위 12px 누름 = 프레임 고름', async ({ page }) => {
  const errs = await scene(page);
  const p = await ptAbove(page, 'hF'); await viaFrame(page, p); await page.mouse.click(p[0], p[1]); await f2(page);   /* 셋째 판(탑 · s0fill e1cc02b9b): 띠 = 프레임 위를 지날 때 섬 → 프레임 가운데 지나 띠로 올라가 누름 */
  const who = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e?.id || e?.className || e?.tagName || '').toString().slice(0, 40); }, p);
  expect(await picked(page), `#249 프레임 띠 누름 = 프레임 고름(누른 자리 임자 ${who})`).toBe('frame');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('SC [대조] 섹션 위 가장자리 바로 위 12px 누름 = 섹션 고름', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => document.getElementById('sH').scrollIntoView({ block: 'center' })); await f2(page); await page.mouse.move(2, 2); await f2(page);
  const p = await ptAbove(page, 'sH'); await page.mouse.click(p[0], p[1]); await f2(page);
  expect(await page.evaluate(() => document.getElementById('sH').classList.contains('selected')), '[대조] 섹션 띠 누름 = 섹션 고름').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('IC [지킴] 프레임 안 누름 = 프레임 고름', async ({ page }) => {
  const errs = await scene(page);
  const p = await page.evaluate(() => { const r = document.getElementById('hF').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(p[0], p[1]); await f2(page);
  expect(await picked(page), '[지킴] 프레임 안 누름').toBe('frame');
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* 띠 자리 둘레(띠 높이 40 화면px · 프레임 폭) 픽셀 — hover 전/후 바뀐 픽셀 수 */
async function bandDiff(page, id) {
  const box = await page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: Math.round(r.left) + 2, y: Math.max(0, Math.round(r.top) - 38), width: Math.max(4, Math.round(r.width) - 4), height: 36 }; }, id);
  const p = await ptAbove(page, id);
  await page.mouse.move(2, 2); await f2(page); await f2(page); const a = await page.screenshot({ clip: box });
  await page.mouse.move(p[0], p[1]); await f2(page); await f2(page); const b = await page.screenshot({ clip: box });
  const cursor = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? getComputedStyle(e).cursor : null; }, p);
  const changed = await page.evaluate(async ([a64, b64]) => { const ld = async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
    const A = await ld(a64), B = await ld(b64); let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 6) n++; return n; }, [a.toString('base64'), b.toString('base64')]);
  return { cursor, changed, area: box.width * box.height };
}
test('R3 [빨] #249 프레임 띠 hover = 커서 pointer + 옅은 채움 보임', async ({ page }) => {
  const errs = await scene(page);
  const p = await ptAbove(page, 'hF'); await viaFrame(page, p);
  /* 셋째 판: 띠 영역 픽셀 견줌은 섹션 hover 바뀜에 섞임(바탕에서도 11304/11304) → 그 점 맨 위 요소(또는 조상 8 단)의 칠·::before·::after 칠 알파 > 0 + 커서 */
  const d = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return null; const a = (c) => { const m = (c || '').match(/rgba?\(([^)]+)\)/); if (!m) return 0; const v = m[1].split(',').map((t) => parseFloat(t)); return v.length > 3 ? v[3] : 1; };
    let fill = 0, n = e; for (let i = 0; i < 8 && n && !n.classList?.contains('section-block'); i++, n = n.parentElement) { fill = Math.max(fill, a(getComputedStyle(n).backgroundColor), a(getComputedStyle(n, '::before').backgroundColor), a(getComputedStyle(n, '::after').backgroundColor)); if (n.classList?.contains('text-block') || n.classList?.contains('frame-block')) break; }
    return { owner: (e.id || e.className || e.tagName).toString().slice(0, 40), cursor: getComputedStyle(e).cursor, fill }; }, p);
  expect({ cursor: d?.cursor, fill: (d?.fill || 0) > 0 }, `#249 띠 hover(${JSON.stringify(d)})`).toEqual({ cursor: 'pointer', fill: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 [지킴] #249 띠 안 보일 때(hover 없이 바로 누름) 위 글 블럭 아래 끝 = 위 글 블럭 고름', async ({ page }) => {
  const errs = await scene(page);
  const p = await ptAbove(page, 'hF');
  const own = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('#hT'), p);
  expect(own, '[전제] 띠 자리 = 위 글 블럭 아래 끝').toBe(true);
  await page.mouse.click(p[0], p[1]); await f2(page);   /* move+down 같은 틀 = hover 표식(rAF) 서기 전 */
  expect(await picked(page), '띠 안 보일 때 누름 = 위 글 블럭(가로채지 않음)').toBe('text');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('SH [대조] 섹션 띠 hover = 채움 보임(잼 자)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => document.getElementById('sH').scrollIntoView({ block: 'center' })); await f2(page);
  const d = await bandDiff(page, 'sH');
  expect(d.changed > 0, `[대조] 섹션 띠 hover 바뀐 픽셀 ${d.changed}/${d.area} · 커서 ${d.cursor}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
