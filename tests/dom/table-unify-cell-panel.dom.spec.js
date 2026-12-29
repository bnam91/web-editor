/* table-unify-cell-panel.dom.spec.js — 0.9.14 표 통일 4단계 «고른 칸 패널»(PLAN S4 · BRIEF-T1 · 시안 v3 renderPanel).
 * 자: 칸을 고르면 패널 = 칸 패널(절 순서 Layout → Fill → Stroke → Typography → Special «Cell») · 바꾼 값은 «고른 칸만» td 인라인 style 에.
 *   여럿 고르고 값이 다르면 Mix · 열 색(colored)과 겹치면 칸 값이 이김(열 색을 다시 칠해도) · ⌘Z 한 번 = 한 걸음.
 * [음성] 칸 안 고르면 옛 블럭 패널(#tbl-show-header) 그대로 · 칸 패널 바꿈은 새 dataset 키 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page, opts = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z'], ['D', '4', 'w']], ...o });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
  }, opts);
  return errs;
}
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);
const fsOf = (page) => page.evaluate(() => [...window.__b.querySelectorAll('tbody td')].map((t) => t.style.fontSize));
const setNum = async (page, id, v) => { await page.fill(`#${id}`, String(v)); await page.press(`#${id}`, 'Enter'); };

test('C1 칸 하나 고름 → 칸 패널(절 순서) · 크기 바꿈 → 그 칸만', async ({ page }) => {
  const errs = await setup(page);
  await td(page, 2, 2).click();
  await expect(page.locator('#tblc-halign-group')).toHaveCount(1);
  const order = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((s) => s.dataset.sec).filter((k) => k !== 'template'));
  // 절 순서는 틀(_panel-frame · SECTION_ORDER)이 정한다 — Typography 자리는 전역 PR-ORDER-V1 몫이라 여기선 «있다»만 잰다
  expect(order.filter((k) => k !== 'typography')).toEqual(['layout', 'fill', 'stroke', 'special']);
  expect(order).toContain('typography');
  await setNum(page, 'tblc-size-number', 40);
  const fs = await fsOf(page);
  expect(fs[4]).toBe('40px');
  expect(fs.filter((v) => v).length).toBe(1);
  expect(errs).toEqual([]);
});

test('C2 ⌘클릭 두 칸 → 둘만 · 값이 다르면 Mix', async ({ page }) => {
  const errs = await setup(page);
  await td(page, 1, 1).click();
  await setNum(page, 'tblc-size-number', 40);
  await td(page, 3, 3).click({ modifiers: ['ControlOrMeta'] });
  await expect(page.locator('#tblc-size-number')).toHaveAttribute('placeholder', 'Mix');
  await setNum(page, 'tblc-size-number', 20);
  const fs = await fsOf(page);
  expect([fs[0], fs[8]]).toEqual(['20px', '20px']);
  expect(fs.filter((v) => v).length).toBe(2);
  expect(errs).toEqual([]);
});

test('C3 칸 배경·글자색 = 열 색(colored)보다 이김 · 열 색 다시 칠해도', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { window.__b.dataset.style = 'colored'; window.__applyTableColColors(window.__b, ['#eeeeee', '#eeeeee', '#eeeeee'], ['#111111', '#111111', '#111111']); });
  await td(page, 2, 2).click();
  await setNum(page, 'tblc-bg-hex', '336699');
  await setNum(page, 'tblc-color-hex', 'aa0000');
  const look = () => page.evaluate(() => { const s = getComputedStyle(window.__b.querySelectorAll('tbody tr')[1].children[1]); return [s.backgroundColor, s.color]; });
  expect(await look()).toEqual(['rgb(51, 102, 153)', 'rgb(170, 0, 0)']);
  await page.evaluate(() => window.__applyTableColColors(window.__b));
  expect(await look()).toEqual(['rgb(51, 102, 153)', 'rgb(170, 0, 0)']);
  expect(errs).toEqual([]);
});

test('C4 ⌘Z 한 번 = 칸 서식 한 걸음 · 새 dataset 키 0', async ({ page }) => {
  const errs = await setup(page);
  const ds0 = await page.evaluate(() => JSON.stringify({ ...window.__b.dataset }));
  await td(page, 2, 2).click();
  // 길만 갈래(장부 FAMILY-ON-0916.md:135-137 · chart 켬 = 세로 정렬 단추가 Component 탭 special:Cell 낱개 [data-tblc-va] 로 옮김) — 단언은 두 길 같음
  if (await page.evaluate(() => !!window.dstdApply?.FAMILY?.chart)) {
    const tabBtn = (t) => page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
    await tabBtn('component').click();
    await expect(tabBtn('component'), '[전제] Component 탭 눌림').toHaveAttribute('aria-selected', 'true');
    await page.locator('#panel-right [data-tblc-va][data-va="top"]').click();
    await tabBtn('design').click();
    await expect(tabBtn('design'), '[전제] Design 탭 눌림').toHaveAttribute('aria-selected', 'true');
  } else await page.locator('#tblc-valign-group [data-va="top"]').click();
  await setNum(page, 'tblc-size-number', 36);
  expect(await page.evaluate(() => JSON.stringify({ ...document.querySelector('.table-block').dataset }))).toBe(ds0);
  await page.locator('#canvas').focus().catch(() => {});
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('ControlOrMeta+z');
  const st = await page.evaluate(() => { const t = document.querySelector('.table-block tbody tr:nth-child(2) td:nth-child(2)'); return [t.style.verticalAlign, t.style.fontSize]; });
  expect(st).toEqual(['top', '']);
  expect(errs).toEqual([]);
});

test('[음성] C5 칸 안 고르면 옛 블럭 패널', async ({ page }) => {
  const errs = await setup(page);
  await expect(page.locator('#tbl-show-header')).toHaveCount(1);
  await expect(page.locator('#tblc-halign-group')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('C6 Esc 한 번 = 칸 고르기만 풀고 블럭 패널 · 표는 골라진 채', async ({ page }) => {
  const errs = await setup(page);
  await td(page, 2, 2).click();
  await expect(page.locator('#tblc-halign-group')).toHaveCount(1);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Escape');
  await expect(page.locator('#tbl-show-header')).toHaveCount(1);
  expect(await page.evaluate(() => [document.querySelectorAll('td.cell-selected').length, window.__b.classList.contains('selected')])).toEqual([0, true]);
  expect(errs).toEqual([]);
});
