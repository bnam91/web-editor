/* row-select-layer-0914.dom.spec.js — 0.9.14 ROW-SELECT-UI-01 (탑 W6 · 미카사 16판 D 곁)
 *   증상: 여러 칸 Row(옛 저장본 flex/grid 두 칸↑ · Figma 가져오기의 .col 줄)를 UI 로 고를 길이 없다.
 *   뿌리: 302127c3e «col 개념 제거 Phase 5» 가 appendRowToLayer 에서 makeLayerRowGroup 부름을 뺐다 ⇒ Row 머리 줄이 트리에 0.
 *   기준: FigCraft «레이어 패널에서 그 층을 누르면 그 층이 골라진다».
 * 칸
 *   R1 두 칸 Row → 레이어 패널에 그 Row 머리 줄이 있다(_dragTarget === row) · 그 밑에 두 칸 블럭 줄
 *   R2 머리 줄 누름 → Row 패널(#row-height-number) · 캔버스 .row-active · 머리 줄 .active
 *   R3 Esc → .row-active 0 · 머리 줄 .active 0 (deselectAll 셀렉터)
 *   R4 캔버스 빈 곳(#canvas-wrap · 섹션 밖) 누름 → Row 선택 풀림
 *   N1 음성 — 한 블럭짜리 stack Row 만 있는 문서는 Row 머리 줄 0(트리 무변)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function setup(page, multi) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async (multi) => {
    document.getElementById('canvas').querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection();
    const sec = document.querySelector('#canvas > .section-block');
    window.selectSection?.(sec);
    window.addTextBlock('heading', { content: 'HEAD' });
    /* 픽스처 = 옛 저장본(flex 두 칸 · save-load 가 그리드 변환을 끈 뒤 그대로 남음) · Figma 가져오기(_buildRowHTML 'cols')와 같은 꼴.
       img2 프리셋은 2026-06-08 부터 canvas-block 이라 여러 칸 Row 를 안 만든다. */
    if (multi) {
      const ab = (id) => `<div class="col" data-flex="1" style="flex:1"><div class="asset-block" id="${id}" data-align="center" data-overlay="false"><div class="asset-overlay"></div></div></div>`;
      sec.querySelector('.section-inner').insertAdjacentHTML('beforeend',
        `<div class="row" id="row_w6fx" data-layout="flex" data-ratio-str="1*1">${ab('ab_w6a')}${ab('ab_w6b')}</div>`);
    }
    window.buildLayerPanel?.(); window.deselectAll?.(); window.clearHistory?.();
  }, multi);
  return errs;
}
const rowState = (page) => page.evaluate(() => {
  const row = [...document.querySelectorAll('#canvas .row')].find(r => r.querySelectorAll(':scope > .col').length > 1) || null;
  const groups = [...document.querySelectorAll('#layer-panel-body .layer-row-group')].filter(g => g._dragTarget?.classList?.contains('row'));
  const g = row ? groups.find(x => x._dragTarget === row) : null;
  return {
    hasRow: !!row, rowGroups: groups.length, found: !!g,
    kids: g ? g.querySelectorAll(':scope > .layer-row-children > .layer-item').length : -1,
    rowActive: document.querySelectorAll('#canvas .row.row-active').length,
    headActive: document.querySelectorAll('#layer-panel-body .layer-row-header.active').length,
    rowPanel: !!document.getElementById('row-height-number'),
  };
});

test('R1 두 칸 Row → 레이어에 Row 머리 줄 · 밑에 두 칸', async ({ page }) => {
  const errs = await setup(page, true);
  const s = await rowState(page);
  expect(s.hasRow, '[전제] 두 칸 Row 가 캔버스에 있다').toBe(true);
  expect(s.found, 'Row 머리 줄이 레이어에 없다').toBe(true);
  expect(s.kids, 'Row 밑 블럭 줄 = 두 칸').toBe(2);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R2 머리 줄 누름 → Row 패널 · .row-active · 머리 .active', async ({ page }) => {
  const errs = await setup(page, true);
  const ok = await page.evaluate(() => {
    const row = [...document.querySelectorAll('#canvas .row')].find(r => r.querySelectorAll(':scope > .col').length > 1);
    const g = [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find(x => x._dragTarget === row);
    if (!g) return false;
    g.closest('.layer-section')?.classList.remove('collapsed');
    g.querySelector(':scope > .layer-row-header').click();
    return true;
  });
  expect(ok, 'Row 머리 줄이 레이어에 없다').toBe(true);
  const s = await rowState(page);
  expect(s.rowPanel, 'Row 패널이 안 열렸다').toBe(true);
  expect(s.rowActive, '캔버스 Row 선택 표시').toBe(1);
  expect(s.headActive, '레이어 머리 줄 .active').toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R3 Esc → Row 선택 풀림', async ({ page }) => {
  const errs = await setup(page, true);
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('#canvas .row')].find(r => r.querySelectorAll(':scope > .col').length > 1);
    [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find(x => x._dragTarget === row)
      ?.querySelector(':scope > .layer-row-header').click();
    document.activeElement?.blur?.();
  });
  expect((await rowState(page)).rowActive, '[전제] Row 가 골라졌다').toBe(1);
  await page.keyboard.press('Escape');
  const s = await rowState(page);
  expect(s.rowActive, 'Esc 뒤 .row-active 남음').toBe(0);
  expect(s.headActive, 'Esc 뒤 머리 줄 .active 남음').toBe(0);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R4 캔버스 빈 곳 누름 → Row 선택 풀림', async ({ page }) => {
  const errs = await setup(page, true);
  await page.evaluate(() => {
    const row = document.getElementById('row_w6fx');
    [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find(x => x._dragTarget === row)
      ?.querySelector(':scope > .layer-row-header').click();
    /* #39 누를 점 = evaluate 밖에서 잼 — */
    /* 캔버스 감싸개·섹션 상자 = 공용 waitStableRect(멈춘 뒤) */
    /* 점 셈은 그대로 */
  }); const wR = await waitStableRect(page, '#canvas-wrap'), sR = await waitStableRect(page, '#canvas > .section-block'); const pt = { x: (wR.left + sR.left) / 2, y: sR.top + 20, gap: sR.left - wR.left };
  expect((await rowState(page)).rowActive, '[전제] Row 가 골라졌다').toBe(1);
  expect(pt.gap, '[전제] 섹션 왼쪽에 빈 캔버스가 있다').toBeGreaterThan(20);
  expect(await page.evaluate(({ x, y }) => !document.elementFromPoint(x, y)?.closest('.section-block'), pt), '[전제] 누를 자리가 섹션 밖').toBe(true);
  await page.mouse.click(pt.x, pt.y);
  const s = await rowState(page);
  expect(s.rowActive, '빈 곳 뒤 .row-active 남음').toBe(0);
  expect(s.headActive, '빈 곳 뒤 머리 줄 .active 남음').toBe(0);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N1 음성 — 한 블럭 Row 만 있는 문서는 Row 머리 줄 0', async ({ page }) => {
  const errs = await setup(page, false);
  const s = await rowState(page);
  expect(s.rowGroups, '한 블럭 Row 에 머리 줄이 생겼다(트리 꼴 바뀜)').toBe(0);
  expect(errs, errs.join('\n')).toEqual([]);
});
