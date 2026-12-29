/* tbl-header-hide-red-f8.dom.spec.js — ⑦ 표 Header 끔 → 다시 열기 빨 시험(탑-b 261229 · 짓는 손 f8 · 고치는 손 대성)
 * 장면 = grade 표 grade-in/g4-onlyon14-3.md(a0cb087e) ⓐ: 표 블럭 · Component 탭 #tbl-show-header 진짜 클릭(끔) → 다른 블럭 고름 → 그 표 다시 고름
 * 셀 것 = 바탕 b0bc1ebdd 끔 런타임 잼: Header 켬이면 Component 탭에 네 칸(#tbl-header-size-number · -bg-color · -text-color · -font) + 그 이름표 보임 ·
 *   끔(같은 패널)·끔 뒤 다시 열기 = 넷·이름표 다 안 보임 (8896 끔 같음 · 8896 켬 = 다시 열면 넷 다시 보임)
 * 이름표 = 런타임으로 가름: «켬에서 보이던 글 − 끔(같은 패널)에서도 보이는 글» (하드코딩 0)
 * H1 켬(그 판 깃발 그대로) 다시 열기 = 숨음 · H2 양성 = 같은 패널 끔 숨음 → 다시 켬 → 다시 열기 = 넷 보임 · H3 끔(깃발 아홉 false) = 바탕 끔 같음(다시 열어도 숨음)
 * 바탕 8896091fe 켬 = H1 빨 · H2·H3 초 기대(H4 덧 = 빨) · 앱 js/css 안 읽음 · 고정 기다림 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const FOUR = ['tbl-header-size-number', 'tbl-header-bg-color', 'tbl-header-text-color', 'tbl-header-font'];

async function scene(page, { off = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  if (off) {
    await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); Object.freeze(F); });
    expect(await page.evaluate(() => Object.values(window.dstdApply.FAMILY).filter(Boolean).length), '[전제] 깃발 아홉 다 false').toBe(0);
  }
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection(); const secs = c.querySelectorAll('.section-block');
    window.selectSection(secs[0]); window.addTableBlock(); window.selectSection(secs[1]); window.addTextBlock('body');
    const t = c.querySelector('.table-block'), o = c.querySelector('.text-block');
    window.deselectAll(); window.selectBlock(t.id); return { t: t.id, o: o.id };
  });
  await panelIs(page, ids.t);
  return { errs, ...ids };
}
const panelIs = (page, id) => expect.poll(() => page.evaluate((i) => !!document.getElementById(i)?.classList.contains('selected') && !!document.getElementById('tbl-show-header'), id), { message: '[전제] 표 패널' }).toBe(true);
async function componentTab(page) {
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  await t.click();
  await expect(t, '[전제] Component 탭 눌림').toHaveAttribute('aria-selected', 'true');
}
/* 보이는 네 칸 · 그 줄 안 보이는 이름표(줄 = 표준 .lrow · 없으면 가장 가까운 .tbl-header-ctl·.prop-row · 칸 제 몸·«%» 뺌 · 글로 다른 절과 안 섞음) */
const look = (page) => page.evaluate((four) => {
  const v = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const labels = [];
  for (const i of four) { const e = document.getElementById(i); const row = e && (e.closest('.lrow') || e.closest('.tbl-header-ctl, .prop-row')); if (!row) continue;
    for (const x of row.querySelectorAll('*')) if (v(x) && own(x) && !x.contains(e) && !e.contains(x) && own(x) !== '%' && !labels.includes(own(x))) labels.push(own(x)); }
  return { four: four.filter((i) => v(document.getElementById(i))), labels };
}, FOUR);
async function toggleHeader(page, want) {
  const p = await page.evaluate(() => { const c = document.getElementById('tbl-show-header'); if (!c || !c.getClientRects().length) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(p, '[전제] #tbl-show-header 보임').not.toBeNull();
  await page.mouse.click(p.x, p.y);
  await expect.poll(() => page.evaluate(() => document.querySelector('#canvas .table-block').dataset.showHeader ?? 'true'), { message: `[전제] Header ${want ? '켬' : '끔'}` }).toBe(want ? 'true' : 'false');
}
async function reopen(page, { t, o }) {
  await page.evaluate((i) => { window.deselectAll(); window.selectBlock(i); }, o);
  await expect.poll(() => page.evaluate((i) => document.getElementById(i)?.classList.contains('selected'), o), { message: '[전제] 다른 블럭 고름' }).toBe(true);
  await page.evaluate((i) => { window.deselectAll(); window.selectBlock(i); }, t);
  await panelIs(page, t);
  await componentTab(page);
}
/* 켬 → 끔(같은 패널): 넷 숨음 · 이름표 = 켬에서 보이고 끔에서 안 보이는 글 */
async function offSamePanel(page) {
  await componentTab(page);
  const on = await look(page);
  expect(on.four, '[전제] Header 켬 = Component 탭에 네 칸 보임').toEqual(FOUR);
  await toggleHeader(page, false);
  await expect.poll(async () => (await look(page)).four, { message: '같은 패널 끔 = 네 칸 숨음(grade ⓐ 같은 패널 줄 = 칸 넷만 잼)' }).toEqual([]);
  const labels = on.labels;
  expect(labels.length, '[전제] 켬에서 네 칸 줄의 이름표 있음').toBeGreaterThan(0);
  return labels;
}

test('H1 Header 끔 → 다른 블럭 → 그 표 다시 고름 = Header 네 칸·이름표 안 보임(바탕 꼴)', async ({ page }) => {
  const s = await scene(page);
  const labels = await offSamePanel(page);
  await reopen(page, s);
  await expect.poll(async () => { const r = await look(page); return { four: r.four, labels: r.labels }; }, { message: `다시 연 Component 탭 · 이름표 ${JSON.stringify(labels)}` }).toEqual({ four: [], labels: [] });
  expect(await page.evaluate(() => document.getElementById('tbl-show-header').checked), '체크칸 끔 그대로').toBe(false);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('H2 양성 — 같은 패널 끔 = 숨음 · 다시 켬 → 다시 열기 = Header 네 칸·이름표 보임', async ({ page }) => {
  const s = await scene(page);
  const labels = await offSamePanel(page);
  await toggleHeader(page, true);
  await reopen(page, s);
  await expect.poll(async () => { const r = await look(page); return { four: r.four, labels: r.labels }; }, { message: `다시 켠 뒤 다시 연 Component 탭 · 이름표 ${JSON.stringify(labels)}` }).toEqual({ four: FOUR, labels });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('H3 끔(깃발 아홉 false) — Header 끔 → 다시 열기 = 바탕 끔과 같이 안 보임', async ({ page }) => {
  const s = await scene(page, { off: true });
  const labels = await offSamePanel(page);
  await reopen(page, s);
  await expect.poll(async () => { const r = await look(page); return { four: r.four, labels: r.labels }; }, { message: `끔 · 다시 연 Component 탭 · 이름표 ${JSON.stringify(labels)}` }).toEqual({ four: [], labels: [] });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* H4(탑 261229 덧 · 바탕 b0bc 끔 잰 꼴) — 같은 패널에서 끔 = 그 자리에서 네 칸 + 그 줄 이름표 다 안 보임 */
test('H4 같은 패널 #tbl-show-header 끔 = 그 자리에서 Header 네 칸·이름표 안 보임', async ({ page }) => {
  const s = await scene(page);
  await componentTab(page);
  const on = await look(page);
  expect(on.four, '[전제] Header 켬 = Component 탭에 네 칸 보임').toEqual(FOUR);
  expect(on.labels.length, '[전제] 켬에서 네 칸 줄의 이름표 있음').toBeGreaterThan(0);
  await toggleHeader(page, false);
  await expect.poll(() => look(page), { message: `같은 패널 끔 · 이름표 ${JSON.stringify(on.labels)}` }).toEqual({ four: [], labels: [] });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
