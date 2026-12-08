/* layer-shift-range.dom.spec.js — 0.9.14 295 LAYER-SHIFT-RANGE(현빈 11505 «Figma·스프레드시트 기준» · 지디 261130)
 * 레이어 = Figma 레이어 꼴: 레이어 줄 ⇧클릭 = 기준(마지막 홑클릭 줄)부터 그 줄까지 «보이는» 줄 전부 · ⌘클릭 = 하나씩 넣고 빼기. 캔버스 ⇧ = 무변(넣고 빼기 · 7042).
 * 장면: sA = t1 · t2 · F(자식 fc · 접힘) · t3 / sB = u0 · u1
 * R1 [양성] t1 → t3 ⇧ = t1·t2·F·t3 (접힌 F 속 fc 는 안 든다) · R2 F 펼침 = F 만(부모와 자식이 같이 보이면 부모만)
 * R3 [양성] 섹션 넘음 t3 → u0 ⇧ = t3·u0 · R4 ⌘ 뒤 ⇧ = t1 클릭 · u1 ⌘ · t3 ⇧ = t1·t2·F·t3·u1(⌘ 로 넣은 것 둠) · ⌘ t2 = 빼기
 * R5 ⇧ 다시 = 줄이기(t1 → t3 ⇧ → t2 ⇧ = t1·t2) · R6 [음성] 캔버스 ⇧ = t1·t3 만(무변) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ALL = ['t1', 't2', 'F', 'fc', 't3', 'u0', 'u1'];

async function scene(page, { expandF = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate((expandF) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const mkSec = (id) => { window.addSection(); const s = [...c.querySelectorAll('.section-block')].pop(); s.id = id; s.querySelectorAll('.text-block').forEach((t) => (t.closest('.frame-block[data-text-frame]') || t).remove()); return s; };
    const text = (sec, id) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock(); const k = [...sec.querySelectorAll('.text-block')].find((q) => !b.has(q)); k.id = id; k.querySelector('[contenteditable]').textContent = id; return k.closest('.frame-block[data-text-frame]') || k; };
    const sA = mkSec('sA');
    text(sA, 't1'); text(sA, 't2');
    window.deselectAll(); window.selectSection(sA); window._activeFrame = null; const bF = new Set(sA.querySelectorAll('.frame-block:not([data-text-frame])')); window.addFrameBlock();
    const F = [...sA.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !bF.has(x)); F.id = 'F'; delete F.dataset.freeLayout; F.style.height = ''; F.style.minHeight = '120px';
    const fcw = text(sA, 'fc'); F.appendChild(fcw);
    text(sA, 't3');
    const sB = mkSec('sB'); text(sB, 'u0'); text(sB, 'u1');
    window.deselectAll(); window._activeFrame = null; window.buildLayerPanel();
    const fRow = [...document.querySelectorAll('#layer-panel-body *')].find((r) => r._dragTarget === F && r.querySelector('.layer-chevron'));
    if (fRow) fRow.classList.toggle('collapsed', !expandF);
  }, expandF);
  await raf(page);
  return errs;
}
const order = (page) => page.evaluate(() => { const ids = ['t1', 't2', 'F', 't3', 'u0', 'u1']; const el = (i) => document.getElementById(i); return ids.slice(1).every((id, k) => el(ids[k]).compareDocumentPosition(el(id)) & Node.DOCUMENT_POSITION_FOLLOWING); });
const picked = (page) => page.evaluate((all) => all.filter((i) => document.getElementById(i)?.classList.contains('selected')), ALL);
const fcVisible = (page) => page.evaluate(() => { const fc = document.getElementById('fc'); const w = fc.closest('.frame-block[data-text-frame]'); const r = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-header')].find((x) => x._dragTarget === fc || x._dragTarget === w); return !!r && r.getClientRects().length > 0; });
async function row(page, id, mod) {
  const b = await page.evaluate((id) => {
    const el = document.getElementById(id); const w = el.closest('.frame-block[data-text-frame]');
    const rows = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-header')];
    const r = rows.find((x) => x._dragTarget === el || (w && x._dragTarget === w)) || rows.find((x) => x.parentElement?._dragTarget === el);
    if (!r) return null; r.scrollIntoView({ block: 'center' }); const nm = r.querySelector('.layer-item-name, .layer-row-name') || r; const q = nm.getBoundingClientRect(); return [q.left + Math.min(12, q.width / 2), q.top + q.height / 2];
  }, id);
  expect(b, `레이어 줄 ${id}`).not.toBe(null);
  if (mod) await page.keyboard.down(mod);
  await page.mouse.click(b[0], b[1]);
  if (mod) await page.keyboard.up(mod);
  await raf(page);
}

test('R1 [양성] t1 → t3 ⇧ = t1·t2·F·t3 · 접힌 F 속 fc 안 듦', async ({ page }) => {
  const errs = await scene(page);
  expect(await order(page), '[전제] 차례 t1 t2 F t3 | u0 u1').toBe(true);
  expect(await fcVisible(page), '[전제] F 접힘 = fc 줄 안 보임').toBe(false);
  await row(page, 't1'); expect(await picked(page)).toEqual(['t1']);
  await row(page, 't3', 'Shift');
  expect(await picked(page), '★사이 보이는 줄 전부').toEqual(['t1', 't2', 'F', 't3']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R2 F 펼침 · t1 → t3 ⇧ = 부모 F 만(자식 fc 안 따로)', async ({ page }) => {
  const errs = await scene(page, { expandF: true });
  expect(await fcVisible(page), '[전제] F 펼침 = fc 줄 보임').toBe(true);
  await row(page, 't1'); await row(page, 't3', 'Shift');
  expect(await picked(page)).toEqual(['t1', 't2', 'F', 't3']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 [양성] 섹션 넘음 · t2 → u0 ⇧ = t2·F·t3·u0', async ({ page }) => {
  const errs = await scene(page);
  await row(page, 't2'); await row(page, 'u0', 'Shift');
  expect(await picked(page), '★섹션 넘어 사이 줄 전부').toEqual(['t2', 'F', 't3', 'u0']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R4 ⌘ 뒤 ⇧ · t1 클릭 → u1 ⌘ → t3 ⇧ = t1·t2·F·t3·u1', async ({ page }) => {
  const errs = await scene(page);
  await row(page, 't1'); await row(page, 'u1', 'Meta');
  expect(await picked(page), '[전제] ⌘ = 넣기').toEqual(['t1', 'u1']);
  await row(page, 't3', 'Shift');
  expect(await picked(page), '★범위 + ⌘ 로 넣은 것 둠').toEqual(['t1', 't2', 'F', 't3', 'u1']);
  await row(page, 't2', 'Meta');
  expect(await picked(page), '⌘ = 빼기').toEqual(['t1', 'F', 't3', 'u1']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R5 ⇧ 다시 = 줄이기 · t1 → t3 ⇧ → t2 ⇧ = t1·t2', async ({ page }) => {
  const errs = await scene(page);
  await row(page, 't1'); await row(page, 't3', 'Shift');
  await row(page, 't2', 'Shift');
  expect(await picked(page), '★기준 t1 부터 다시').toEqual(['t1', 't2']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R6 [음성] 캔버스 ⇧ = 넣고 빼기 그대로(t1·t3 만)', async ({ page }) => {
  const errs = await scene(page);
  const at = (id) => page.evaluate((id) => { const el = document.getElementById(id); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + Math.min(20, r.width / 2), r.top + r.height / 2]; }, id);
  let p = await at('t1'); await page.mouse.click(p[0], p[1]); await raf(page);
  p = await at('t3'); await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift'); await raf(page);
  expect(await picked(page), '★캔버스 ⇧ 무변').toEqual(['t1', 't3']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
