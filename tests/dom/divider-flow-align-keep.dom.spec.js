/* divider-flow-align-keep.dom.spec.js — 구분선 흐름 정렬(④ 5f5b090be · align-self → hr margin · 키 없음)이 applyDividerStyle 다시 그림(열기 · ⌘Z 복원)에도 그 쪽 — 237d01bc1 · 짠 손 = 다른 손 · ⛔앱 손 0
 *   장면 = 흐름 줄 안 구분선 · 패널 폭 칸으로 300(줄인 선 = hr width 있음) · 누름 = Position 흐름 정렬 진짜 단추
 *   D1 l / r → 저장·다시 열기(serializeProject → applyProjectData) → 그 쪽 그대로
 *   D2 l → 두께 바꿈 → ⌘Z 한 번 → 그 쪽 그대로(복원 길)
 *   D3 align-self 박힌 구분선 = 열기 → 저장 바이트 그대로
 *   D4 [지킴] 정렬 안 건 구분선 = 열기 → 저장 바이트 그대로 · 꽉 폭 = 정렬 셋 흐림 + 까닭
 *   바탕 a27c368f5 = D1 · D2 · D3 빨강 기대 · 기다림 = 값 조건(고정 sleep 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const FLOW = '#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]';
async function scene(page, narrow = true) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'dfS'; window.deselectAll(); window.selectSection(sec);
    await window.addDividerBlock(); const b = [...sec.querySelectorAll('.divider-block')].pop(); b.id = b.id || 'dfB'; window.__dfId = b.id;
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock(b.id);
  });
  await page.locator(FLOW).first().waitFor({ state: 'attached' });
  if (narrow) {
    const w = page.locator('#dvd-width-number').first();
    await expect(w, '[전제] 폭 칸').toBeVisible();
    await w.fill('300'); await w.press('Enter');
    await expect.poll(() => page.evaluate(() => !!document.querySelector('#' + window.__dfId + ' .dvd-line')?.style.width), { message: '[전제] 선 줄어듦(hr width)' }).toBe(true);
  }
  await page.evaluate(() => { window.deselectAll(); window.selectBlock(window.__dfId); window.clearHistory?.(); });
  await page.locator(FLOW).first().waitFor({ state: 'attached' });
  return errs;
}
/* 선의 자리 — 블럭 안쪽(패딩 뺀) 왼·오 여백(화면 px) + 선 폭 */
const side = (page) => page.evaluate(() => {
  const b = document.getElementById(window.__dfId), h = b.querySelector('.dvd-line'), br = b.getBoundingClientRect(), hr = h.getBoundingClientRect(), cs = getComputedStyle(b), z = br.width / b.offsetWidth || 1;
  const L = (hr.left - br.left) / z - parseFloat(cs.paddingLeft), R = (br.right - hr.right) / z - parseFloat(cs.paddingRight);
  return { at: L < 2 && R > 20 ? 'l' : R < 2 && L > 20 ? 'r' : Math.abs(L - R) < 2 ? 'c' : '?', w: Math.round(hr.width / z) };
});
const btn = (page, k) => page.locator(`${FLOW} [data-float-align="${k}"]`).first();
const press = async (page, k) => { await expect(btn(page, k), `[전제] 흐름 정렬 ${k} 산 단추`).toBeEnabled(); await btn(page, k).click(); };
const cmdZ = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };
const save = (page) => page.evaluate(() => window.serializeProject());
const savePages = (page) => page.evaluate(() => JSON.stringify(JSON.parse(window.serializeProject()).pages));   // 캔버스 바이트만 — 첫 열기에 빈 assetsTree 가 기본 폴더(무작위 id)로 차는 것 = 구분선과 무관(지혜맥 판 실측 · 거짓 빨강)
const reopen = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
const ready = (page) => expect.poll(() => page.evaluate(() => !!document.querySelector('#' + window.__dfId + ' .dvd-line')), { message: '[전제] 다시 연 뒤 구분선 그려짐' }).toBe(true);

for (const k of ['l', 'r']) {
  test(`D1 흐름 ${k} → 저장·다시 열기 → 그 쪽 그대로`, async ({ page }) => {
    const errs = await scene(page);
    await press(page, k);
    await expect.poll(() => side(page).then((s) => s.at), { message: `[전제] ${k} 자리` }).toBe(k);
    await reopen(page); await ready(page);
    await expect.poll(() => side(page).then((s) => s.at), { message: `★다시 연 뒤 ${k} 그대로(가운데로 가면 빨강)` }).toBe(k);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('D2 흐름 l → 두께 바꿈 → ⌘Z 한 번 → l 그대로(복원 길)', async ({ page }) => {
  const errs = await scene(page);
  await press(page, 'l');
  await expect.poll(() => side(page).then((s) => s.at), { message: '[전제] l 자리' }).toBe('l');
  await rpTab(page, 'component');   // 굵기 = Special «Line» 절 = Component 탭 칸(④ f4 켬 · Design 보기에선 숨음 · 51b7a322d 꼴) — 지혜맥 판 a27c→962c 실측 «element is not visible»
  const n = page.locator('#dvd-weight-number').first();
  await n.fill('6'); await n.press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById(window.__dfId).dataset.lineWeight), { message: '[전제] 두께 6' }).toBe('6');
  await cmdZ(page);
  await expect.poll(() => page.evaluate(() => document.getElementById(window.__dfId)?.dataset.lineWeight), { message: '[전제] ⌘Z = 두께 되돌림' }).not.toBe('6');
  await ready(page);
  await expect.poll(() => side(page).then((s) => s.at), { message: '★⌘Z 복원 뒤 l 그대로' }).toBe('l');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('D3 align-self 박힌 구분선 = 열기 → 저장 바이트 그대로', async ({ page }) => {
  const errs = await scene(page);
  await press(page, 'r');
  await expect.poll(() => side(page).then((s) => s.at), { message: '[전제] r 자리' }).toBe('r');
  await reopen(page); await ready(page);   // 첫 왕복 = 저장본 꼴로 안정
  const a = await save(page);
  await reopen(page); await ready(page);
  expect(await save(page), '★열기 → 저장 바이트').toBe(a);
  await expect.poll(() => side(page).then((s) => s.at)).toBe('r');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('D4 [지킴] 정렬 안 건 구분선 = 열기 → 저장 바이트 그대로 · 꽉 폭 = 정렬 셋 흐림 + 까닭', async ({ page }) => {
  const errs = await scene(page, false);
  for (const k of ['l', 'c', 'r']) {
    await expect(btn(page, k), `[지킴] 꽉 폭 ${k} 흐림`).toBeDisabled();
    expect(await btn(page, k).getAttribute('title'), `[지킴] ${k} 까닭`).toBeTruthy();
  }
  const a = await savePages(page);   // 첫 왕복 그대로 잼(구분선 바이트 쏠림 봄) · 견주는 것 = pages(캔버스)만
  await reopen(page); await ready(page);
  expect(await savePages(page), '[지킴] 정렬 없음 = 옛 바이트(pages)').toBe(a);
  expect(await page.evaluate(() => document.getElementById(window.__dfId).style.alignSelf), '[지킴] align-self 없음').toBe('');
  expect(errs, errs.join(' | ')).toEqual([]);
});
