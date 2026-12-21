/* #377 TABLE-CELL-PADDING-SECOND-FIELD-SHOWS-8-01 빨(f3 · 고칠 손 s0fill · 시험만)
 *   원문 C: «표 칸 패딩 둘째 칸이 값은 0 인데 8 로 보임(보이는 숫자 ≠ 실제 값)» · 범위 0.9.15(대성 표지 261219)
 *   장면: 새 표(addTableBlock) 고름 → Padding 절 둘째 칸 #tbl-padx-number
 *   지디 판 (다): 새 표는 저장 값을 그려진 값(8)으로 · 옛 표(키 '0')는 무변(E117 칸 = 그려진 값 지킴 · 옛 문서 바이트 무변)
 *   P1 새 표 = data-table-pad-x '8' · 칸 8 · 그림 8(지금 키 '0' = 빨)
 *   P2 [지킴] 옛 표(키 '0' · 인라인 패딩 없음) 다시 고름 = 그림 8 · 칸 8 · 키 '0' 그대로(고르기만으로 바이트 바뀜 0)
 *   PC [대조] 칸에 20 넣음 = 셋 다 20(쓰기 길은 맞음)
 *   고정 대기 0 · 바탕 train 282b1a50f */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');

const read = (page) => page.evaluate(() => {
  const b = document.querySelector('#canvas .table-block.selected') || document.querySelector('#canvas .table-block');
  const f = document.getElementById('tbl-padx-number');
  return { shown: f ? Number(f.value) : null, saved: b ? Number(b.dataset.tablePadX) : null, drawnL: b ? parseFloat(getComputedStyle(b).paddingLeft) : null, drawnR: b ? parseFloat(getComputedStyle(b).paddingRight) : null };
});

test('P1 새 표 Side padding — 저장 키 8 · 칸 8 · 그림 8(지디 다)', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await expect.poll(() => page.evaluate(() => !!document.getElementById('tbl-padx-number')), '[전제] #tbl-padx-number 있음').toBe(true);
  const r = await read(page);
  console.log('DBG P1 ' + JSON.stringify(r));
  expect(r.drawnL, '[전제] 좌우 패딩 같음').toBe(r.drawnR);
  expect(r.saved, `새 표 저장 키 data-table-pad-x = 8 이어야(지금 ${r.saved})`).toBe(8);
  expect(r.shown, '칸 = 8').toBe(8);
  expect(r.drawnL, '그림 = 8').toBe(8);
});

test('P2 [지킴] 옛 표(키 0 · 인라인 없음) 다시 고름 = 그림 8 · 칸 8 · 키 0 무변', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await page.evaluate(() => {
    const b = document.querySelector('#canvas .table-block');
    b.dataset.tablePadX = '0'; b.style.removeProperty('padding-left'); b.style.removeProperty('padding-right');
    window.deselectAll?.();
  });
  const box = await page.locator('#canvas .table-block').boundingBox();
  await page.mouse.click(box.x + 3, box.y + 3);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#canvas .table-block.selected') && !!document.getElementById('tbl-padx-number')), '[전제] 옛 표 다시 골라 패널').toBe(true);
  const r = await read(page);
  console.log('DBG P2 ' + JSON.stringify(r));
  const raw = await page.evaluate(() => document.querySelector('#canvas .table-block').getAttribute('data-table-pad-x'));
  expect(raw, '옛 표 키 그대로 «0»').toBe('0');
  expect(r.drawnL, '그림 8 무변').toBe(8);
  expect(r.shown, '칸 = 그려진 값 8(E117)').toBe(8);
});

test('PC [대조] 둘째 칸에 20 넣음 = 보이는 · 저장 · 그려진 다 20', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await page.evaluate(() => { const e = document.getElementById('tbl-padx-number'); e.value = '20'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => read(page), '20 넣은 뒤').toEqual({ shown: 20, saved: 20, drawnL: 20, drawnR: 20 });
});
