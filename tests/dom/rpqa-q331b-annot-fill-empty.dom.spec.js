/* rpqa-q331b-annot-fill-empty.dom.spec.js — 0.9.14 331 덧(미카사 52판 ◑ B1 · 탑 261201) 주석 Fill 빈 칠
 *   주석 labelBg 'transparent' = 빈 칠(머리 ＋ 만 · 칠 줄 0 — 옛: «000000 0%» 줄이 남고 ＋ 없음) · − = 칠 지움(transparent · 옛 키 그대로)
 *   · ＋ = 기존 기본 색(ANNOT_DEFAULTS.labelBg · 새 hex 0)으로 켬 · 옛 문서 transparent = 패널 열어도 바이트 무변 · 같은 Fill «글자색» 줄 손 0.
 *   진짜 클릭: 라벨 눌러 고름 → − → 빈 캔버스 눌러 풂 → 라벨 다시 눌러 고름.
 *   ★빨강 기대(바탕 871170b10): E1(칠 줄 남음 · ＋ 없음) · E2(＋ 없음). E3 = 지킴(바탕도 초록). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (opts) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const a = window.makeAnnotationBlock(Object.assign({ points: [[40, 40], [200, 110]], text: 'M' }, opts)); a.id = 'rN'; sec.appendChild(a);
    window.bindAnnotationSelect?.(a); window.deselectAll?.();
  }, opts || {});
  return errs;
}
/* ★관문 4 깜빡임(탑 261202 · 인텔 q331p 계측 ae4fdbccd): 장면을 막 만든 뒤 라벨이 화면에서 ~2초 동안 위로 움직인다(배율 40 · scaler 애니 0 · rect y 119.8 → 94.8 → 79.8)
   → rect 를 한 번 잰 점이 누를 땐 섹션 제목(tb-h2) 위 = 글 블럭이 골라짐(E1 3/3·E2 2/3·E4 1/3 · 이벤트 대상 tb-h2). 누름 점은 그대로(라벨 가운데) · 멎은 뒤 다시 재고 · 고름 확인 */
async function settled(page, sel) {   // 같은 rect 가 30 rAF(~0.5초) 이어질 때까지
  await page.evaluate(() => { window.__stK = null; window.__stN = 0; });
  await page.waitForFunction((sel) => { const r = document.querySelector(sel).getBoundingClientRect(), k = [r.x, r.y, r.width, r.height].join();
    if (window.__stK !== k) { window.__stK = k; window.__stN = 0; return false; } return ++window.__stN >= 30; }, sel, { polling: 'raf', timeout: 15000 });
}
async function clickLabel(page) {
  await settled(page, '#rN .annot-label');
  const b = await page.locator('#rN .annot-label').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => page.evaluate(() => document.getElementById('rN').classList.contains('selected')), { message: '라벨 눌렀는데 rN 이 안 골라짐' }).toBe(true);
}
async function clickEmpty(page) { const b = await page.locator('#canvas .section-block').first().boundingBox(); await page.mouse.click(b.x + b.width - 20, b.y + b.height - 20); }
const fillUi = (page) => page.evaluate(() => {
  const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  return { layers: f ? f.querySelectorAll('.ui-fill-layer').length : -1, add: !!f?.querySelector('#annot-fill-add'), key: document.getElementById('rN').dataset.labelBg ?? null,
    textColor: !!document.getElementById('annot-label-color-hex') };
});

test('E1 − 누르고 다시 고름 = 빈 칠(머리 ＋ 만 · 줄 0) · 키 transparent · 글자색 줄 그대로', async ({ page }) => {
  const errs = await scene(page);
  await clickLabel(page);
  await page.waitForSelector('#annot-fill-remove');
  await page.locator('#annot-fill-remove').click();
  await clickEmpty(page);
  await clickLabel(page);
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]');
  await expect.poll(() => fillUi(page)).toEqual({ layers: 0, add: true, key: 'transparent', textColor: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E2 ＋ = 기존 기본 색으로 켬(새 hex 0) · ＋ 사라짐', async ({ page }) => {
  const errs = await scene(page, { labelBg: 'transparent' });
  await clickLabel(page);
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]');
  await page.locator('#annot-fill-add').click();
  const dflt = await page.evaluate(() => window.ANNOT_DEFAULTS.labelBg);
  await expect.poll(() => fillUi(page)).toEqual({ layers: 1, add: false, key: dflt, textColor: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E3 [지킴] 옛 문서 labelBg transparent — 패널 열어도 블럭 바이트 무변', async ({ page }) => {
  const errs = await scene(page, { labelBg: 'transparent' });
  const attrs = () => page.evaluate(() => document.getElementById('rN').outerHTML.replace(/ class="[^"]*"/, ''));
  const before = await attrs();
  await clickLabel(page);
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]');
  await clickEmpty(page);
  expect(await attrs()).toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 331 덧 2(미카사 54판 ◑ A2 · 탑 261201) — 같은 패널에서 HEX 바꾼 뒤 바로 − → ＋ = 패널 «열 때» 색이 돌아왔다(2/2) · 기억할 색 = − 누르는 그 순간의 labelBg
 *   ★빨강 기대(바탕 96a42eed0 = cf4a91dfe 받은 판): E4(＋ 뒤 = 패널 열 때 색 #ffffff). */
test('E4 HEX 33aa66 확정 → − → ＋ = 33aa66(누르는 순간 색 · 패널 열 때 색 아님)', async ({ page }) => {
  const errs = await scene(page);
  await clickLabel(page);
  await page.waitForSelector('#annot-label-bg-hex');
  await page.locator('#annot-label-bg-hex').fill('33aa66');
  await page.locator('#annot-label-bg-hex').press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('rN').dataset.labelBg)).toMatch(/^#33aa66/i);
  await page.locator('#annot-fill-remove').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('rN').dataset.labelBg)).toBe('transparent');
  await page.locator('#annot-fill-add').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('rN').dataset.labelBg)).toMatch(/^#33aa66/i);
  expect(errs, errs.join(' | ')).toEqual([]);
});
