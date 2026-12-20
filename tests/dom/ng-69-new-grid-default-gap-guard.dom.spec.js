/* ng-69-new-grid-default-gap-guard — 시트 0.9.15 69 NEWGRID-DEFAULT-COLUMN-GAP 지킴(가름 ⓐ 이미 고쳐짐 후보 · 고친 커밋 139efb202 ② · intel-탑-b-ngopen · 탑-b 261217 · 바탕 ng 1e3b314eb · 앱 0)
 *   원문(현빈 12784): 최초 새 그리드 블럭 추가시 옛 그리드 블럭처럼 칼럼간 간격이 있으면 좋겠어 → 처음 넣을 때 칼럼 간격 기본 = 옛 그리드 기본 거터(GRID_DEFAULTS.gap 24 · grid-block.js:71)
 *   있는 시험은 다 opts 를 주고 넣음(간격 직접) → «단추로 넣은» 길의 간격을 재는 칸이 없어 이 파일 하나
 *   G1 섹션 더하기 단추 → 새 그리드 단추(#fp-newgrid-btn) 진짜 클릭 = 그리드 하나 · 칼럼 간격 computed 24px(0 아님) · 행 간격 24px · 두 칸 사이 화면 틈 > 0
 *   (frame-grid-9470-audit A4 와 같은 넣기 길 · 고정 대기 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 «처음부터 만들기» = 관리자 입구(audit A4 와 같은 차림)
const { clickAt } = require('./_click-at.js');

const ADD_SEC = '.fp-btn.primary[onclick="addSection()"]';
const grids = (page) => page.evaluate(() => document.querySelectorAll('#canvas [data-layout="grid"]').length);

test('G1 단추로 처음 넣은 새 그리드 = 칼럼·행 간격 24px(옛 그리드 기본 거터) · 칸 사이 틈 보임', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const add = await waitStableRect(page, ADD_SEC);
  await clickAt(page, add.cx, add.cy, { sel: `${ADD_SEC}, ${ADD_SEC} *` }, { label: 'add-section' });
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  const b = await waitStableRect(page, '#fp-newgrid-btn');
  await clickAt(page, b.cx, b.cy, { sel: '#fp-newgrid-btn, #fp-newgrid-btn *' }, { label: 'newgrid' });
  await expect.poll(() => grids(page)).toBe(1);
  const g = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'), cs = getComputedStyle(h);
    const k = [...h.children].filter((x) => x.dataset.gridCell === 'true').map((x) => x.getBoundingClientRect()).sort((a, c) => a.left - c.left);
    const z = h.getBoundingClientRect().width / h.offsetWidth;
    return { col: cs.columnGap, row: cs.rowGap, cells: k.length, gapPx: k.length > 1 ? Math.round((k[1].left - k[0].right) / z) : null }; });
  expect(g.cells, '[전제] 옛 두 칸 꼴').toBe(2);
  expect({ col: g.col, row: g.row, gapPx: g.gapPx }, `G1 간격(${JSON.stringify(g)})`).toEqual({ col: '24px', row: '24px', gapPx: 24 });
  expect(errs).toEqual([]);
});
