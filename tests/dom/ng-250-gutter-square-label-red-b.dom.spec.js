/* ng-250-gutter-square-label-red-b.dom.spec.js — #250 T2-15510-22 빨 먼저(기능) · imac-탑-b-빨 · 앱 0
 *   현빈 원문: 간격 높이 조절때 ★정사각형 되는 순간 표시 + 칸 선택하면 높이 표시(피그마처럼, 갭블럭은 이미 높이 보임)
 *   지디 판(261216 · 탑-b 전달): 있는 크기/갭 라벨 꼴 재사용(#ss-handles-overlay · gap-height-label.js «H N») · «W × H» 같아지는 순간 라벨 끝 «□» 덧 · 칸 높이 = 같은 라벨 H 값
 *   단언 = 꼴 무관(라벨 class·자리 안 봄 · #ss-handles-overlay 안 «보이는 글»만): ① 행 경계 끄는 중 칸 높이 숫자 보임 ② W=H 일 때만 «□» ③ 1px 어긋나면(W±1) «□» 없음 ④ 놓으면 «□» 사라짐 ⑤ 칸 하나 고르면 그 칸 높이 숫자 보임
 *   대조(초): K1 갭 블럭 하나 고름 = 오버레이에 갭 높이 숫자(있는 기능) · [전제] 행 경계 끌기 = 행 0 높이 바뀜 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const ovText = (page) => page.evaluate(() => { const ov = document.getElementById('ss-handles-overlay'); if (!ov) return '';
  return [...ov.querySelectorAll('*')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0')
    .map((e) => { const ps = (k) => { const c = getComputedStyle(e, k).content; if (!c || c === 'none' || c === 'normal') return '';   // 가상 글(::before/::after — 갭 라벨 «H» 숫자 = attr(data-h))도 «보이는 글»
      return c.replace(/attr\(([\w-]+)\)/g, (m, a) => JSON.stringify(e.getAttribute(a) || '')).replace(/"([^"]*)"/g, '$1').replace(/\s+/g, ' '); };
    return ps('::before') + [...e.childNodes].map((n) => (n.nodeType === 3 ? n.textContent : n.tagName === 'INPUT' && n.getClientRects().length ? n.value : '')).join('') + ps('::after'); }).join(' '); });
const hasNum = (txt, n) => new RegExp(`(^|\\D)${n}(\\D|$)`).test(txt);

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: '80px' }]); window.applyFrameGrid(h);
    window.deselectAll(); window._activeFrame = null;
    h.scrollIntoView({ block: 'start', behavior: 'instant' }); document.getElementById('canvas-wrap')?.scrollBy?.(0, -60);
    return id;
  });
  await frames2(page);
  return { errs, host };
}
const cell00 = (page, host) => page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 0 && +x.dataset.gc === 0);
  const b = k.getBoundingClientRect(); return { id: k.id, w: k.offsetWidth, h: k.offsetHeight, k: b.height / k.offsetHeight, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, host);
async function pickHost(page, host) {   // 9470 ① 첫 클릭 = 그리드(빈 칸 B2) · 굳힘: 고름 비움 → 진짜 클릭 셋까지 → 안 되면 앱 고름 문(showFrameProperties·showFrameHandles) · 고정 대기 0
  const on = () => page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host);
  for (let n = 0; n < 3 && !(await on()); n++) {
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    const p = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 1 && +x.dataset.gc === 1); const b = k.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, host);
    await frames2(page); await page.mouse.click(p.x, p.y); await frames2(page);
  }
  if (!(await on())) { await page.evaluate((h) => { const e = document.getElementById(h); window.deselectAll(); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); window.showFrameHandles?.(e); }, host); await frames2(page); }
  expect(await on(), '[전제] 그리드 고름').toBe(true);
}
const gutter0 = (page) => page.evaluate(() => { const g = [...document.querySelectorAll('#ss-handles-overlay .fg-gutter[data-axis="row"]')].find((e) => e.dataset.i === '0' && !e.classList.contains('fg-gutter-end'));
  if (!g || !g.getClientRects().length) return null; const r = g.getBoundingClientRect(); return { x: r.left + Math.min(40, r.width / 4), y: r.top + r.height / 2 }; });

test('R1 ★행 경계 끄는 중 — ① 칸 높이 숫자 ② W=H 때만 «□» ③ W±1 때 «□» 없음 ④ 놓으면 «□» 사라짐', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s.host);
  const c0 = await cell00(page, s.host), g = await gutter0(page);
  expect(g, '[전제] 행 0·1 사이 경계 손잡이(.fg-gutter row i=0) 보임').toBeTruthy();
  expect(c0.h, '[전제] 행 0 높이 80').toBe(80);
  const W = c0.w;
  expect(W, '[전제] 칸 폭 > 행 높이(끌어 내려 정사각 닿음)').toBeGreaterThan(100);
  expect(await ovText(page), '[전제] 끌기 전 오버레이에 «□» 없음').not.toContain('□');
  await page.mouse.move(g.x, g.y); await page.mouse.down();
  let y = g.y;
  const goH = async (target) => {   // 행 0 높이 = target 이 될 때까지(배율 k · 반올림 맞춤)
    for (let n = 0; n < 6; n++) { const h = (await cell00(page, s.host)).h; if (h === target) return h; y += (target - h) * c0.k; await page.mouse.move(g.x, y, { steps: 4 }); await frames2(page); }
    return (await cell00(page, s.host)).h;
  };
  const at = {};
  for (const [key, tgt] of [['mid', 150], ['minus1', W - 1], ['square', W], ['plus1', W + 1]]) {
    const h = await goH(tgt);
    expect(h, `[전제] 끄는 중 행 0 높이 = ${tgt}(${key})`).toBe(tgt);
    at[key] = { h, txt: await ovText(page) };
  }
  await goH(W); const sqAgain = await ovText(page);
  await page.mouse.up(); await frames2(page);
  const after = { h: (await cell00(page, s.host)).h, txt: await ovText(page) };
  console.log('#250', W, JSON.stringify(at), 'AFTER', JSON.stringify(after));
  expect(after.h, '[전제] 놓은 뒤 행 0 = W(끈 값 남음)').toBe(W);
  expect.soft(hasNum(at.mid.txt, 150), `★① 끄는 중 칸 높이 150 보임(오버레이 글 «${at.mid.txt.trim()}»)`).toBe(true);
  expect.soft({ sq: at.square.txt.includes('□'), sqAgain: sqAgain.includes('□') }, `★② W=H(${W}) 때 «□»`).toEqual({ sq: true, sqAgain: true });
  expect.soft({ minus1: at.minus1.txt.includes('□'), plus1: at.plus1.txt.includes('□'), mid: at.mid.txt.includes('□') }, '★③ W−1·W+1·150 때 «□» 없음').toEqual({ minus1: false, plus1: false, mid: false });
  expect.soft(after.txt.includes('□'), '★④ 놓으면 «□» 사라짐').toBe(false);
  expect(s.errs).toEqual([]);
});
test('R2 ★칸 하나 고르면 — ⑤ 오버레이에 그 칸 높이 숫자', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((host) => { const h = document.getElementById(host); h.dataset.gridRows = JSON.stringify([{ s: '137px' }, { s: '80px' }]); window.applyFrameGrid(h); }, s.host);
  await pickHost(page, s.host);
  const c = await cell00(page, s.host);
  expect(c.h, '[전제] 행 0 높이 137').toBe(137);
  await page.mouse.click(c.cx, c.cy); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id && document.getElementById(id).classList.contains('selected'), c.id), '[전제] 둘째 클릭 = 칸 0·0 고름').toBe(true);
  const txt = await ovText(page);
  expect(hasNum(txt, 137), `★⑤ 칸 고름 = 높이 137 보임(오버레이 글 «${txt.trim()}»)`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 갭 블럭 하나 고름 — 오버레이에 갭 높이 숫자(있는 라벨)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const gh = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window.addGapBlock?.(64); const g = c.querySelector('.gap-block'); if (!g) return null; window.deselectAll(); g.scrollIntoView({ block: 'center' }); window.__gap = g; return g.offsetHeight; });
  expect(gh, '[전제] 갭 블럭 있음').toBeTruthy();
  const p = await page.evaluate(() => { const b = window.__gap.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.click(p.x, p.y); await frames2(page); await frames2(page);
  const txt = await ovText(page);
  expect(hasNum(txt, gh), `K1 갭 높이 ${gh} 보임(오버레이 글 «${txt.trim()}»)`).toBe(true);
  expect(errs).toEqual([]);
});
