/* 434행 TABLE-UNDO-RESTORE-ADDS-INLINE-PADDING-01 · flowalign6 ⑥table ③ 곁(#377 뒤 · f3 · 앱 = save-load 복원 tablePadX 한 줄) — 지디 지킴 셋
 *   탓: 복원(rebindAll · ⌘Z·열기)이 tablePadX>0 이면 인라인 padding 을 씀 → #377 새 기본 8 표마다 ⌘Z 뒤 바이트 바뀜
 *   R1 0.9.14 표(키 없음 / '0' · 인라인 없음) 열기→저장 바이트 같음
 *   R2 Side padding 12 로 바꾼 표 열기→저장 바이트·그림 같음
 *   R3 새 표 기본 8 → ⌘Z·다시 열기 = 바이트 같음 + 그림(PNG 한 장) 같음
 *   열기 = getSerializedCanvas → #canvas innerHTML → rebindAll(저장본 여는 길) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');

const tbl = (page) => page.evaluate(() => {
  const d = new DOMParser().parseFromString('<div id="r">' + window.getSerializedCanvas() + '</div>', 'text/html');
  const b = d.getElementById('r').querySelector('.table-block'); if (!b) return null;
  b.classList.remove('selected'); return b.outerHTML;
});
const drawn = (page) => page.evaluate(() => { const b = document.querySelector('#canvas .table-block'); const s = getComputedStyle(b); return [s.paddingLeft, s.paddingRight]; });
const reopen = async (page) => {
  await page.evaluate(() => { const html = window.getSerializedCanvas(); window.deselectAll?.(); document.getElementById('canvas').innerHTML = html; window.rebindAll?.(); window.deselectAll?.(); });
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#canvas .table-block')), '[전제] 다시 연 표 있음').toBe(true);
};
const shot = async (page) => { await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); return page.locator('#canvas .table-block').screenshot(); };

for (const [name, key] of [['키 없음', null], ["키 '0'", '0']]) {
  test(`R1 [지킴] 0.9.14 표(${name} · 인라인 없음) 열기→저장 바이트 같음`, async ({ page }) => {
    await openBlock(page, 'addTableBlock()', 'table-block');
    await page.evaluate((key) => { const b = document.querySelector('#canvas .table-block'); if (key === null) b.removeAttribute('data-table-pad-x'); else b.dataset.tablePadX = key; b.style.removeProperty('padding-left'); b.style.removeProperty('padding-right'); window.deselectAll?.(); }, key);
    const b0 = await tbl(page);
    await reopen(page);
    expect(await tbl(page), 'R1 열기→저장 바이트 같음').toBe(b0);
  });
}

test('R2 [지킴] Side padding 12 표 열기→저장 바이트·그림 같음', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await page.evaluate(() => { const e = document.getElementById('tbl-padx-number'); e.value = '12'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => drawn(page), '[전제] 12 그려짐').toEqual(['12px', '12px']);
  await page.evaluate(() => window.deselectAll?.());
  const b0 = await tbl(page);
  await reopen(page);
  expect(await tbl(page), 'R2 바이트 같음').toBe(b0);
  expect(await drawn(page), 'R2 그림 12 그대로').toEqual(['12px', '12px']);
});

test('R3 새 표 기본 8 → ⌘Z·다시 열기 = 바이트·그림(PNG) 같음', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await page.evaluate(() => window.deselectAll?.());
  const b0 = await tbl(page), p0 = await shot(page);
  expect(await drawn(page), '[전제] 새 표 그림 8').toEqual(['8px', '8px']);
  /* ⌘Z 길 — 한 걸음 바꾸고(표 선 두께 = pushHistory) 되돌림 */
  await page.evaluate(() => { window.pushHistory?.(); const b = document.querySelector('#canvas .table-block'); b.dataset.outerWidth = '3'; b.style.setProperty('--tbl-outer-w', '3px'); window.pushHistory?.(); document.activeElement?.blur?.(); window.undo(); });
  await expect.poll(() => tbl(page), 'R3 ⌘Z 한 번 = 바이트 같음').toBe(b0);
  await reopen(page);
  expect(await tbl(page), 'R3 다시 열기 = 바이트 같음').toBe(b0);
  expect(await drawn(page), 'R3 그림 8 그대로').toEqual(['8px', '8px']);
  expect((await shot(page)).equals(p0), 'R3 PNG 한 장 같음').toBe(true);
});
