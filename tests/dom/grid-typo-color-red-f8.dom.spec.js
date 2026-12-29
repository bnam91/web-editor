/* grid-typo-color-red-f8.dom.spec.js — ⑧ 그리드 줄 글자색 고르개 빨 시험(탑-b 261229 · 짓는 손 f8 · 고치는 손 대성)
 * 장면 = grade 표 grade-in/g4-onlyon14-3.md(a0cb087e) ⓑ: 그리드 29 줄(0,0) 누름 → 두 번 누름 → ⌘A → «AAA BBB CCC» 침 → «BBB» 고름 → Design › Fill «Text» #grd-typo-color 가운데 진짜 클릭
 * 셀 것 = 바탕 b0bc1ebdd 끔에서 그 클릭으로 열리는 것을 런타임으로 잰 요소: 보이는 .goya-cp-popover 1 · .goya-cp-spectrum 1 (8896 끔도 같음 · 8896 켬 = 0·0)
 * G1 켬(그 판 깃발 그대로) = 열림 · G2 양성 = 같은 꼴 다른 색 칸(글 블럭 BBB 고른 뒤 #txt-color · 바탕·켬 둘 다 열림) · G3 끔(깃발 아홉 false) = 바탕 끔과 같이 열림
 * 바탕 8896091fe 켬 = G1 빨(0·0) · G2·G3 초 기대 · 앱 js/css 안 읽음 · 고정 기다림 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = '<div class="section-block" id="sA" data-section="1" data-name="sA"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>';

async function boot(page, { off = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  if (off) {
    await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); Object.freeze(F); });
    expect(await page.evaluate(() => Object.values(window.dstdApply.FAMILY).filter(Boolean).length), '[전제] 깃발 아홉 다 false').toBe(0);
  }
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
  }, SEC);
  return errs;
}
const addBlock = (page, kind) => page.evaluate((k) => {
  const before = new Set([...document.querySelectorAll('#canvas [id]')].map((e) => e.id));
  document.getElementById('sA').classList.add('selected');
  if (k === 'grid') window.addGridBlock({}); else window.addTextBlock('body', { content: 'AAA BBB CCC' });
  return [...document.querySelectorAll(`#canvas .${k === 'grid' ? 'grid-block' : 'text-block'}`)].filter((e) => !before.has(e.id)).pop()?.id || null;
}, kind);

/* 글자칸 누름 → 두 번 누름(편집) → (그리드면 ⌘A·침) → «BBB» 고름 */
async function selectBBB(page, host, { type }) {
  const r = await waitStableRect(page, host, { center: true });
  await page.mouse.click(r.left + r.width / 2, r.top + r.height / 2);
  await page.mouse.dblclick(r.left + r.width - 10, r.top + r.height / 2);
  await expect.poll(() => page.evaluate((h) => { const e = document.querySelector(h); return !!e && e.isContentEditable; }, host), { message: '[전제] 글자칸 편집 들어감' }).toBe(true);
  if (type) {
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('AAA BBB CCC');
    await expect.poll(() => page.evaluate((h) => document.querySelector(h)?.innerText, host), { message: '[전제] 친 글' }).toBe('AAA BBB CCC');
  }
  await page.keyboard.press('End');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowLeft');
  await expect.poll(() => page.evaluate((h) => { const s = getSelection(); const e = document.querySelector(h); return { str: s.toString(), inHost: !!e && e.contains(s.anchorNode) && e.contains(s.focusNode) }; }, host), { message: '[전제] 글자칸 안 «BBB» 고름' }).toEqual({ str: 'BBB', inHost: true });
}
/* 색 칸 가운데 진짜 클릭(그 점 맞음 = 그 칸) */
async function clickCentre(page, id) {
  const p = await page.evaluate((i) => {
    const e = document.getElementById(i); if (!e || !e.getClientRects().length) return null;
    e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const h = document.elementFromPoint(x, y); return { x, y, hit: h === e || e.contains(h), tab: document.querySelector('#panel-right .prop-panel-tabs [aria-selected="true"]')?.dataset.rpTab || '' };
  }, id);
  expect(p, `[전제] #${id} 보임`).not.toBeNull();
  expect(p.hit, `[전제] #${id} 가운데 점 = 그 칸`).toBe(true);
  await page.mouse.click(p.x, p.y);
}
const opened = (page) => page.evaluate(() => {
  const v = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0).length;
  return { popover: v('.goya-cp-popover'), spectrum: v('.goya-cp-spectrum') };
});
const OPEN = { popover: 1, spectrum: 1 };

async function gridScene(page) {
  const id = await addBlock(page, 'grid');
  expect(id, '[전제] 그리드 블럭').toBeTruthy();
  const line = `#${id} .grd-line[data-r="0"][data-c="0"]`;
  await selectBBB(page, line, { type: true });
  return line;
}

test('G1 그리드 줄 «BBB» 고른 뒤 Fill «Text» #grd-typo-color 진짜 클릭 = 색 고르개 열림(바탕 끔과 같은 요소)', async ({ page }) => {
  const errs = await boot(page);
  const line = await gridScene(page);
  await clickCentre(page, 'grd-typo-color');
  await expect.poll(() => opened(page), { message: '#grd-typo-color 클릭 뒤 보이는 .goya-cp-popover·.goya-cp-spectrum' }).toEqual(OPEN);
  expect(await page.evaluate((l) => document.querySelector(l)?.innerText, line), '줄 글 그대로').toBe('AAA BBB CCC');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 양성 — 글 블럭 «BBB» 고른 뒤 Fill «Text» #txt-color 진짜 클릭 = 색 고르개 열림', async ({ page }) => {
  const errs = await boot(page);
  const id = await addBlock(page, 'text');
  expect(id, '[전제] 글 블럭').toBeTruthy();
  await selectBBB(page, `#${id} [class^="tb-"]`, { type: false });
  await clickCentre(page, 'txt-color');
  await expect.poll(() => opened(page), { message: '#txt-color 클릭 뒤 보이는 .goya-cp-popover·.goya-cp-spectrum' }).toEqual(OPEN);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G3 끔(깃발 아홉 false) — 그리드 줄 #grd-typo-color 진짜 클릭 = 바탕 끔과 같이 열림', async ({ page }) => {
  const errs = await boot(page, { off: true });
  const line = await gridScene(page);
  await clickCentre(page, 'grd-typo-color');
  await expect.poll(() => opened(page), { message: '끔 #grd-typo-color 클릭 뒤 보이는 .goya-cp-popover·.goya-cp-spectrum' }).toEqual(OPEN);
  expect(await page.evaluate((l) => document.querySelector(l)?.innerText, line), '줄 글 그대로').toBe('AAA BBB CCC');
  expect(errs, errs.join(' | ')).toEqual([]);
});
