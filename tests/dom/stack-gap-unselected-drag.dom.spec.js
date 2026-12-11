/* 스택 프레임을 안 고른 채 빈 데(gap)를 눌러 끌어도 프레임이 끌린다 · 그냥 누르면 프레임 패널이 뜬다.
   목업을 넣은 직후에는 프레임이 안 골라졌는데 그 자리 임자가 gap 이다.
   변이: js/block-drag.js dragstart 의 _gapSurfacePress 줄을 빼면 D1 빨강 · pointerdown 의 !_gapAsSurface 를 빼면 C1 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, openPos } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

async function insertMockup(page) {
  if (!(await page.isVisible('#plugin-mockup'))) await page.click('#fp-plugin-btn');
  await page.click('#plugin-mockup');
  await page.click('.mkp-device-card[data-device="iphone"]');
  await page.click('#mkp-insert-btn');
}
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = await bootApp(page);
  page.on('dialog', (d) => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); });
  await page.click('.fp-btn.primary[onclick="addSection()"]');
  const before = await page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block')].map((e) => e.id));
  await page.click('.fp-btn[onclick="addFrameBlock()"]');
  const fid = await page.evaluate((b) => [...document.querySelectorAll('#canvas .frame-block')].map((e) => e.id).find((id) => !b.includes(id)), before);
  { const r = await waitStableRect(page, '#' + fid); await page.mouse.dblclick(r.cx, r.cy); }   // ㉠(2026-11-09): 빈 프레임도 오브젝트 선택이면 다음 형제 — 여백 더블클릭으로 들어가 «안»에 넣는다
  await page.waitForFunction((s) => window._enteredFrame === document.querySelector(s), '#' + fid, { timeout: 5000 });
  await insertMockup(page);
  const aId = await page.evaluate(() => document.querySelector('#canvas .mockup-block').id);
  let fr = await waitStableRect(page, '#' + fid);
  await page.mouse.click(fr.left + 5, fr.top + 5);
  await rpTabFor(page, '#ss-to-stack-btn', 'component');   // ★FIXQ OLD-CLOSED-43 ⓐ·S — Free|Stack 칩 = Type 띠(kind) = Component 탭(dac841a1d A3 · rpTabFor 규칙)
  await page.click('#ss-to-stack-btn');
  await page.waitForFunction((id) => document.getElementById(id).dataset.freeLayout !== 'true', fid);
  const a = await waitStableRect(page, '#' + aId);
  await page.mouse.dblclick(a.cx, a.cy);   // B안(현빈 261107): 프레임 안 목업은 더블클릭 진입으로 고른다(옛: 한 번 더 클릭 = 드릴인)
  expect(await page.evaluate((i) => document.getElementById(i).classList.contains('selected'), aId), '[전제] 목업 고름').toBe(true);
  await insertMockup(page);
  fr = await waitStableRect(page, '#' + fid);
  const pt = [fr.left + 5, fr.top + 5];
  const pre = await page.evaluate(([x, y, f]) => ({ gap: !!document.elementFromPoint(x, y)?.classList.contains('gap-block'), frameSel: document.getElementById(f).classList.contains('selected') }), [...pt, fid]);
  expect(pre, '전제 — 프레임은 안 골라졌고 그 자리 임자가 gap 이다').toEqual({ gap: true, frameSel: false });
  return { errs, fid, pt };
}

test('C1 그냥 누르면 프레임 패널이 뜬다(gap 까지 안 내려간다)', async ({ page }) => {
  const { errs, fid, pt } = await scene(page);
  await page.mouse.click(pt[0], pt[1]);
  await expect.poll(() => page.evaluate((f) => document.getElementById(f).classList.contains('selected'), fid)).toBe(true);
  await openPos(page);   // ★기대 바뀜(현빈 12581 STD_FOLD_366 — 프레임 Position 처음 접힘 · #ss-flip-h = Position 칸) · 사람처럼 접기 단추 진짜 클릭(이미 열렸으면 손 0)
  await page.waitForSelector('#ss-flip-h');
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .gap-block.selected').length)).toBe(0);
  expect(errs).toEqual([]);
});

test('D1 안 고른 채 끌면 프레임이 끌린다(gap 아님 · 취소 안 됨)', async ({ page }) => {
  const { errs, fid, pt } = await scene(page);
  await page.evaluate(() => { window.__ds = []; window.addEventListener('dragstart', (e) => { const t = e.target; const c = t.id; setTimeout(() => window.__ds.push({ c, cancelled: e.defaultPrevented, gap: t.classList.contains('gap-block') }), 0); }, true); });
  await page.mouse.move(pt[0], pt[1]); await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(pt[0] + i * 6, pt[1] + i * 8);
  await expect.poll(() => page.evaluate(() => window.__ds.length)).toBeGreaterThan(0);
  const ds = await page.evaluate(() => window.__ds);
  const sel = await page.evaluate((f) => document.getElementById(f).classList.contains('selected'), fid);
  await page.mouse.up();
  expect(ds[0], '★끌기 임자 = 프레임 · 취소 안 됨').toEqual({ c: fid, cancelled: false, gap: false });
  expect(sel, '★끄는 동안 프레임이 골라져 있다').toBe(true);
  expect(errs).toEqual([]);
});
