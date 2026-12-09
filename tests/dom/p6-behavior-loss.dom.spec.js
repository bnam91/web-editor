/* p6-behavior-loss.dom.spec.js — 덧동작 끊김 셋(감사 BEHAVIOR-LOSS-AUDIT §4 ①②③ · 앱 = 92d10470c · 다른 손 시험)
 *   BL1 인포카드 표준 눈 = 카드 배경 숨김(computed 칠 없음) · 값(bg 키) 그대로 · 눈 다시 = 같은 색 · ⌘Z 한 칸씩
 *   BL1b 인포카드 숨김 → 저장 → 다시 열기 = 숨김 유지
 *   BL2 배너02 숨김 = 캔버스 그라데이션 손잡이 걷음 · 다시 보임 = 다시 그림
 *   BL3 심플카드 숨김 직후 Card 제목 색 칸 = 새(자동 어두운) 색 · 눈 다시 = 옛 색 — 패널 다시 열기 없이
 * 양성대조: GD1001_ROOT=<808095933 판 체크아웃> 이면 BL1·BL1b·BL2·BL3 빨강(92d10470c 앞 동작). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const GRAD = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';
const settleAnim = (page) => page.evaluate(() => Promise.all(document.getAnimations().map((an) => an.finished.catch(() => {}))));
const blur = (page) => page.evaluate(() => document.activeElement?.blur?.());

async function freshSection(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.confirm = () => true; document.getElementById('canvas').querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); });
  return errs;
}

/* ---- BL1 인포카드 ---- */
async function infoScene(page) {
  const errs = await freshSection(page);
  await page.evaluate(() => { window.addInfoCardBlock();
    const b = [...document.querySelectorAll('#canvas .infocard-block')].pop(); b.id = 'blIc'; b.dataset.bg = '#ff0000'; window.renderInfoCardBlock(b);
    window.deselectAll(); window.selectBlock(b.id); window.showInfoCardProperties(b); window.clearHistory?.(); });
  await page.waitForSelector('#ifc-fill-eye', { state: 'attached' });
  return errs;
}
const icState = (page) => page.evaluate(async () => { await Promise.all(document.getAnimations().map((an) => an.finished.catch(() => {})));
  const b = document.getElementById('blIc'); const cs = getComputedStyle(b);
  return { painted: /rgb\(255, 0, 0\)/.test(cs.backgroundColor) || /rgb\(255, 0, 0\)/.test(cs.backgroundImage), bg: b.dataset.bg ?? null, hid: b.getAttribute('data-fill-hidden'), pos: window.getHistoryTip().pos }; });

test('BL1 인포카드 표준 눈 = 카드 배경 숨김 · 값 지킴 · 눈 다시 = 같은 색 · ⌘Z 한 칸씩', async ({ page }) => {
  const errs = await infoScene(page);
  const s0 = await icState(page);
  expect([s0.painted, s0.bg, s0.hid], '[전제] 빨강 칠 보임 · 숨김 키 없음').toEqual([true, '#ff0000', null]);
  await page.click('#ifc-fill-eye');
  await expect.poll(async () => { const s = await icState(page); return [s.painted, s.bg, s.hid]; }, { message: '★눈 = 칠 안 그림(computed) · bg 값 그대로 · 숨김 키 1' }).toEqual([false, '#ff0000', '1']);
  expect((await icState(page)).pos, '★눈 한 번 = 이력 +1').toBe(s0.pos + 1);
  await page.click('#ifc-fill-eye');
  await expect.poll(async () => { const s = await icState(page); return [s.painted, s.bg, s.hid]; }, { message: '★눈 다시 = 같은 빨강 · 키 걷힘' }).toEqual([true, '#ff0000', null]);
  expect((await icState(page)).pos, '★눈 두 번째 = 이력 +1 더').toBe(s0.pos + 2);
  await blur(page); await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const s = await icState(page); return [s.painted, s.hid, s.pos]; }, { message: '★⌘Z 한 칸 = 숨김 상태' }).toEqual([false, '1', s0.pos + 1]);
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const s = await icState(page); return [s.painted, s.hid, s.pos]; }, { message: '★⌘Z 또 한 칸 = 처음(빨강 보임)' }).toEqual([true, null, s0.pos]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('BL1b 인포카드 숨김 → 저장 → 다시 열기 = 숨김 유지 · 값 그대로', async ({ page }) => {
  const errs = await infoScene(page);
  await page.click('#ifc-fill-eye');
  await expect.poll(async () => (await icState(page)).hid, { message: '[전제] 눈 = 숨김 키 1' }).toBe('1');
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await expect.poll(async () => { const s = await icState(page); return [s.painted, s.bg, s.hid]; }, { message: '★다시 열기 = 칠 안 그림 · bg 값 · 숨김 키 유지' }).toEqual([false, '#ff0000', '1']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ---- BL2 배너02 손잡이 ---- */
const gradHandles = (page, id) => page.evaluate((id) => [...document.querySelectorAll('.grad-line-overlay')].filter((o) => o._gradBlock?.id === id).length, id);

test('BL2 배너02 숨김 = 그라데이션 손잡이 걷음 · 다시 보임 = 다시 그림', async ({ page }) => {
  const errs = await freshSection(page);
  await page.evaluate((G) => { window.addBanner02Block();
    const b = [...document.querySelectorAll('#canvas .banner02-block')].pop(); b.id = 'blBn'; b.dataset.bg = G; window.renderBanner02(b);
    window.deselectAll(); window.selectBlock(b.id); window.showBanner02Properties(b); window.clearHistory?.(); }, GRAD);
  await page.waitForSelector('#bn2-fill-eye', { state: 'attached' });
  await expect.poll(() => gradHandles(page, 'blBn'), { message: '[전제] 그라데이션 칠 = 패널 열 때 손잡이 그려짐' }).toBeGreaterThan(0);
  await page.click('#bn2-fill-eye');
  await expect.poll(() => page.evaluate(() => document.getElementById('blBn').getAttribute('data-fill-hidden')), { message: '[전제] 눈 = 숨김 키 1' }).toBe('1');
  await expect.poll(() => gradHandles(page, 'blBn'), { message: '★숨김 = 손잡이 걷음(옛 − 처럼)' }).toBe(0);
  await page.click('#bn2-fill-eye');
  await expect.poll(() => page.evaluate(() => document.getElementById('blBn').getAttribute('data-fill-hidden')), { message: '[전제] 눈 다시 = 키 걷힘' }).toBeNull();
  await expect.poll(() => gradHandles(page, 'blBn'), { message: '★다시 보임 = 손잡이 다시 그림' }).toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ---- BL3 심플카드 Card 제목 색 칸 ---- */
test('BL3 심플카드 숨김 직후 Card 제목 색 칸 = 어두운 새 색 · 눈 다시 = 옛 색 (패널 다시 열기 없이)', async ({ page }) => {
  const errs = await freshSection(page);
  const id = await page.evaluate(() => { window.addCanvasBlock({ cardMode: 'simple' }); const b = [...document.querySelectorAll('#canvas .canvas-block')].pop();
    b.dataset.textBg = '#ff0000'; b.dataset.titleColor = '#ffffff'; window.renderCanvas?.(b); window.deselectAll(); window.selectBlock(b.id); window.showSimpleCardProperties(b); window.clearHistory?.(); return b.id; });
  await page.waitForSelector('#cvb-textbg-fill-eye', { state: 'attached' });
  const titleHex = async () => { await rpTab(page, 'component'); return page.evaluate(() => document.getElementById('cvb-title-color-hex')?.value ?? null); };
  expect(await titleHex(), '[전제] 켬 = 제목 색 칸 흰색').toMatch(/ffffff/i);
  await rpTab(page, 'design'); await page.click('#cvb-textbg-fill-eye');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).dataset.titleColor, id), { message: '[전제] 눈 = 제목 색 키 어두워짐' }).toBe('#222222');
  await expect.poll(titleHex, { message: '★숨김 직후 = 칸이 새(어두운) 색(다시 열기 없이)' }).toMatch(/222222/i);
  await rpTab(page, 'design'); await page.click('#cvb-textbg-fill-eye');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).dataset.titleColor, id), { message: '[전제] 눈 다시 = 제목 색 키 흰색' }).toBe('#ffffff');
  await expect.poll(titleHex, { message: '★눈 다시 = 칸이 옛 색' }).toMatch(/ffffff/i);
  expect(errs, errs.join(' | ')).toEqual([]);
});
