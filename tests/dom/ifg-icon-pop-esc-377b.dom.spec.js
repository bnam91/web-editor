/* ifg-icon-pop-esc-377b.dom.spec.js — 377 회송(미카사 79판 G2 · 지디 판정 ⓐ 261205)
 *   인포그래픽 편집 모드(grid-ifg-edit.js) 안에서 아이콘 더블클릭 = 팝오버 + 그리드 패널로 갈아끼움.
 *   ★f(grid-ifg-edit.js _checkPanel 주석) — 팝오버가 0 이 되면 «인포그래픽 편집» 패널로 돌아온다. Esc 한 번 = 한 단계(팝오버만 · 편집 모드 그대로 · Figma 꼴).
 *   G1 ★포커스 밖 Esc → 팝오버 닫힘 · 편집 모드 켜짐 · 패널 = 인포그래픽 편집   ← 983c7f244 의 stopPropagation 이 편집 모드 keydown(_queueCheck)까지 막아 Grid Block 이 남았다
 *   G2 검색칸 포커스 채 Esc → 같음(미카사 79판 G2 «패널 바뀜» = 맞는 동작)
 *   G3 [양성] 그 뒤 Esc 한 번 더 = 편집 모드 나감 · 편집 패널 걷힘
 *   (아이콘 텍스트 블럭 = 편집 모드 없음 · icon-pop-esc-377 E1·E2 그대로)
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.openIfgIconPopover === 'function' && typeof window.enterIfgEditMode === 'function');
  await page.click('.fp-btn.primary[title^="새 섹션 추가"]');
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  const id = await page.evaluate(() => window.addInfographicBlock()?.id);
  expect(id, '[전제] 인포그래픽').toBeTruthy();
  await page.evaluate(async (id) => { await (window.whenGridRatiosSettled?.() ?? Promise.resolve()); document.getElementById(id).scrollIntoView({ block: 'center' }); window.clearHistory?.(); }, id);
  await waitStableRect(page, `[id="${id}"]`);
  return { errs, id };
}
const ptOf = (page, id, sel) => page.evaluate(([id, sel]) => { const r = document.getElementById(id).querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, [id, sel]);
const TITLE = '.grd-cell[data-r="0"][data-c="0"] .grd-line', ICON = '.grd-cell[data-r="0"][data-c="0"] .grd-img-frame[data-line]';
const look = (page, id) => page.evaluate((id) => ({
  pop: !!document.getElementById('grd-ifg-iconpop'),
  editing: !!window.isIfgEditing?.(document.getElementById(id)),
  panel: document.getElementById('ifg-edit-panel') ? 'ifg-edit' : (document.querySelector('#panel-right .prop-block-name')?.textContent || '').trim(),
}), id);
async function openPop(page, id) {
  const t = await ptOf(page, id, TITLE);
  await page.mouse.click(t.x, t.y); await page.mouse.dblclick(t.x, t.y);
  await expect.poll(() => look(page, id).then((s) => s.editing), '[전제] 인포그래픽 편집 모드').toBe(true);
  const i = await ptOf(page, id, ICON);
  await page.mouse.dblclick(i.x, i.y);
  await expect.poll(() => look(page, id).then((s) => s.pop), '[전제] 편집 모드 안 아이콘 더블클릭 = 팝오버').toBe(true);
  expect((await look(page, id)).panel, '[전제] 팝오버 동안 = 그리드 패널(편집 패널 아님)').not.toBe('ifg-edit');
}

test('G1 ★포커스 밖 Esc = 팝오버만 · 편집 모드 그대로 · 패널 = 인포그래픽 편집(★f)', async ({ page }) => {
  const { errs, id } = await scene(page);
  await openPop(page, id);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Escape');
  await expect.poll(() => look(page, id), { message: '★Esc 뒤 편집 패널로 안 돌아왔다(Grid Block 이 남음)' }).toEqual({ pop: false, editing: true, panel: 'ifg-edit' });
  expect(errs).toEqual([]);
});

test('G2 검색칸 포커스 채 Esc = 같음(미카사 79판 G2 = 맞는 동작)', async ({ page }) => {
  const { errs, id } = await scene(page);
  await openPop(page, id);
  expect(await page.evaluate(() => !!document.activeElement?.closest?.('#grd-ifg-iconpop')), '[전제] 포커스 = 팝오버 검색칸').toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => look(page, id), { message: '★검색칸 Esc 뒤 편집 모드·편집 패널' }).toEqual({ pop: false, editing: true, panel: 'ifg-edit' });
  expect(errs).toEqual([]);
});

test('G3 [양성] 팝오버 닫은 뒤 Esc 한 번 더 = 편집 모드 나감', async ({ page }) => {
  const { errs, id } = await scene(page);
  await openPop(page, id);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Escape');
  await expect.poll(() => look(page, id).then((s) => s.pop)).toBe(false);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Escape');
  await expect.poll(() => look(page, id).then(({ editing, panel }) => ({ editing, edPanel: panel === 'ifg-edit' })), { message: '★두 번째 Esc 가 편집 모드를 안 끝냈다' }).toEqual({ editing: false, edPanel: false });
  expect(errs).toEqual([]);
});
