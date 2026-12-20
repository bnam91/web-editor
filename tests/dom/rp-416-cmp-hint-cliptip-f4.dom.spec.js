/* rp-416-cmp-hint-cliptip-f4.dom.spec.js — #416 빨 덧 둘(지디 · #416 안 고침 · 바탕 train 6b17438bf)
 *   R1 칸 고름(캔버스 진짜 누름) → Component 탭 줄 절 머리 힌트(span.prop-hint · line-host lnCmpHost head
 *      «칼럼 N · N행 · 줄 없음 — 줄을 더하면 지금 글이 첫 줄이 된다») 보이는 글 한글 0
 *   R1b 지디 넓힘 — 이웃 같은 꼴 line-host 머리: 챗 «메시지 N · 줄 없음…» · 심플카드 «카드 N · 줄을 고르거나 더하세요» = 한글 0(같은 커밋)
 *   R2 [지킴 · train 6b17438bf 에서 이미 초] 1440×900 창 · 패널 기본 폭 — 말줄임으로 잘린 라벨은 진짜 hover 뒤 title 이 그 글 통째를 담는다
 *      (공용 꼴 = prop-label-tip.js syncPropLabelTip · VAR 칩 판과 같음) · 블럭 고름(Design·Component) + 칸 고름
 *   K  [전제] 잘린 라벨이 실제로 있다(Image background · Column 2 · Header text color · Highlight scale · Image scale 중)
 * title 의 낱말(#393) 은 단언 0 — «잘린 글을 담느냐»만. ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
async function scene(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async (png) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'cmpS'; window.deselectAll(); window.selectSection(sec);
    window.addComparisonBlock({}); const el = [...sec.querySelectorAll('.comparison-block')].pop(); window.__blk = el;
    window.updateComparisonBlock(el.id, { cols: [{ title: 'A', rows: [{ type: 'text', text: 'a0' }, { type: 'image', imgSrc: png, text: '' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }] });
    el.scrollIntoView({ block: 'center' });
  }, PNG);
  return errs;
}
const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function clickCell(page, c, r) {
  const sel = `#${await page.evaluate(() => window.__blk.id)} .cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`;
  await page.locator(sel).click(); await raf(page);
  await page.locator(sel).click(); await raf(page);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(window.__blk) || []).length > 0, null, { timeout: 3000 });
}

test('R1 #416 칸 고름 → Component 줄 절 머리 힌트 한글 0', async ({ page }) => {
  const errs = await scene(page);
  await clickCell(page, 0, 0);
  await rpTab(page, 'component');
  const h = await page.evaluate(() => [...document.querySelectorAll('#panel-right [data-scope="line"] span.prop-hint')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()));
  console.log('[R1] 머리 힌트', JSON.stringify(h));
  expect(h.length, '[전제] 칸 고른 Component 탭에 줄 절 머리 힌트 보임').toBeGreaterThan(0);
  expect(h.filter((t) => /[\uac00-\ud7a3]/.test(t)), 'R1 ★줄 절 머리 힌트 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const headOf = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right [data-scope="line"] span.prop-hint, #panel-right #grd-line-summary')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()));
test('R1b #416 넓힘 — 챗(메시지 N · 줄 없음) · 심플카드(카드 N) 줄 절 머리 한글 0', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const heads = {};
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'lhS'; window.deselectAll(); window.selectSection(sec);
    window.addChatBlock({}); window.__chat = [...sec.querySelectorAll('.chat-block')].pop();
    window.deselectAll(); window.selectSection(sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple', gridCols: 2, gridRows: 1 }); (sec.querySelector('.section-inner') || sec).appendChild(made.row); window.rebindAll?.();
    window.__card = made.block;
  });
  const show = async (fn, arg) => { await page.evaluate(fn, arg); await rpTab(page, 'component'); await raf(page); return headOf(page); };
  // 챗 — 패널(메시지 하나면 합성 주소 li:null = «메시지 1 · 줄 없음…» · 아니면 첫 메시지 주소)
  heads.chatNone = { h: await show(() => { const b = window.__chat; window.deselectAll(); b.classList.add('selected'); window.grdSetActiveLine(b, { r: 0, c: 0, li: null }); window.showChatProperties(b); }) };
  // 심플카드 — 카드 고름(li:null = «카드 1 · 줄을 고르거나 더하세요»)
  heads.card = { h: await show(() => { const b = window.__card; window.deselectAll(); b.classList.add('selected'); window.grdSetActiveLine(b, { r: 0, c: 0, li: null }); window.showSimpleCardProperties(b); }) };
  console.log('[R1b]', JSON.stringify(heads));
  const ko = [];
  for (const [k, v] of Object.entries(heads)) {
    expect(v.h.length, `[전제] ${k} 줄 절 머리 보임`).toBeGreaterThan(0);
    for (const t of v.h) if (/[\uac00-\ud7a3]/.test(t)) ko.push(`${k}: ${t}`);
  }
  expect(ko, 'R1b ★챗·카드 줄 절 머리 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const clipped = (page) => page.evaluate(() => {
  const out = []; let i = 0;
  for (const el of document.querySelectorAll('#panel-right *')) {
    if (!el.getClientRects().length || el.children.length) continue;
    const cs = getComputedStyle(el); if (cs.textOverflow !== 'ellipsis') continue;
    const t = (el.textContent || '').trim(); if (!t || el.scrollWidth <= el.clientWidth + 1) continue;
    el.setAttribute('data-r416-clip', String(i)); out.push({ i: i++, t, cls: (el.className || el.tagName).toString().slice(0, 40) });
  }
  return out;
});
async function hoverCheck(page, tag, bad, seen) {
  for (const x of await clipped(page)) {
    const loc = page.locator(`[data-r416-clip="${x.i}"]`);
    await loc.hover(); await raf(page);
    const title = await loc.evaluate((e) => e.getAttribute('title') || '');
    seen.push(x.t);
    if (!title.includes(x.t)) bad.push(`[${tag}] ${x.cls} «${x.t}» title=«${title.slice(0, 40)}»`);
  }
  await page.evaluate(() => document.querySelectorAll('[data-r416-clip]').forEach((e) => e.removeAttribute('data-r416-clip')));
}
test('R2 [지킴] #416 1440×900 잘린(말줄임) 라벨 = hover title 이 글 통째', async ({ page }) => {
  const errs = await scene(page);
  const bad = [], seen = [];
  await page.locator(`#${await page.evaluate(() => window.__blk.id)}`).click({ position: { x: 4, y: 4 } }); await raf(page);
  await page.waitForFunction(() => !!document.getElementById('cmp-c0HdBg-color'), null, { timeout: 5000 });
  for (const tab of ['design', 'component']) { await rpTab(page, tab); await hoverCheck(page, `블럭/${tab}`, bad, seen); }
  await clickCell(page, 0, 1);
  for (const tab of ['design', 'component']) { await rpTab(page, tab); await hoverCheck(page, `그림 칸/${tab}`, bad, seen); }
  console.log('[R2] 잘린 라벨', JSON.stringify([...new Set(seen)]));
  const NAMED = ['Image background', 'Column 2', 'Header text color', 'Highlight scale', 'Image scale'];
  expect(NAMED.filter((n) => seen.some((t) => t.startsWith(n))).length, `K [전제] 잘린 라벨이 있다(${NAMED.join(' · ')} 중)`).toBeGreaterThan(0);
  expect([...new Set(bad)], 'R2 ★잘린 라벨 hover title = 글 통째').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
