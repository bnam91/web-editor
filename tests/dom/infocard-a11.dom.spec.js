/* infocard-a11.dom.spec.js — rpqa A11(지디 판정 261129 · 현빈 위임) 인포카드·가격·후기 (prop-infocard.js)
 *   I1 Accent/Text/Sub = «Selection Colors» 절(이름·id·키 무변) · Fill 절엔 없음
 *   I2 Fill = 표준 겹(data-part=fill) on 기존 bg 키 · 빈 bg = 칠 없음(＋만) = 지금 모습
 *   I3 ＋ = bg 색 · 카드 배경 칠 · − = bg '' · 각 ⌘Z 한 걸음
 *   I4 옛 문서(bg 빈 · 색 셋) = 패널 열어도 저장 바이트 무변
 * 빨강 기대: 바닥 = I1·I2·I3 빨강 · I4 초록.
 * ※ R-2(11-27 02:01 «Fill 아래») 자리를 바꾼다 — 되돌리기 = prop-infocard.js sec('selection' → sec('fill' 한 줄. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, ds = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (ds) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addInfoCardBlock();
    const b = [...document.querySelectorAll('#canvas .infocard-block')].pop(); b.id = 'a11B'; Object.assign(b.dataset, ds); window.renderInfoCardBlock?.(b);
    window.deselectAll(); window.showInfoCardProperties(b); window.clearHistory?.();
  }, ds);
  return errs;
}
const bg = (page) => page.evaluate(() => document.getElementById('a11B').dataset.bg ?? null);

test('A11 I1 색 셋 = Selection Colors 절 · 이름·id 무변', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => ['ifc-accent', 'ifc-text', 'ifc-sub'].map((p) => { const c = document.getElementById(p + '-color');
    return [c?.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null, c?.closest('.prop-section[data-sec]')?.dataset.sec || null]; }));
  expect(r, '★Selection Colors 절').toEqual([['강조', 'special'], ['글자', 'special'], ['보조', 'special']]);   // ★기대 바뀜(0d3262457 f6 켬 · 13590 — 키 selection → special · 절 이름 «Selection Colors» 그대로) · 앞서(rpqa g4#40 · 탑 261202 «보이는 라벨 글만 한글» · id·키 무변)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A11 I2 Fill = 표준 겹 · 빈 bg = 칠 없음(＋만)', async ({ page }) => {
  const errs = await scene(page);
  expect(await bg(page) || '', '[전제] 새 카드 bg 빈').toBe('');
  const f = page.locator('.prop-section[data-sec="fill"]');
  await expect(f.locator('[data-part="fill"]'), '★표준 Fill 부품').toHaveCount(1);
  await expect(f.locator('[data-part="fill"][data-empty="1"]'), '★빈 = 칠 없음').toHaveCount(1);
  await expect(page.locator('#ifc-fill-add'), '★머리 ＋').toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A11 I3 ＋ = bg 색 · − = 빈 · ⌘Z 한 걸음씩', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => document.getElementById('ifc-fill-add').click());
  const v = await bg(page);
  expect(v, '★＋ = bg 색').toMatch(/^#[0-9a-f]{6}$/i);
  expect(await page.evaluate(() => document.getElementById('a11B').style.background !== ''), '★카드 배경 칠').toBe(true);
  await expect(page.locator('#ifc-bg-hex'), '＋ 뒤 색 칸').toHaveCount(1);
  await page.evaluate(() => document.getElementById('ifc-fill-remove').click());
  expect(await bg(page) || '', '★− = 빈(칠 없음)').toBe('');
  expect(await page.evaluate(() => document.getElementById('a11B').style.background), '− = 지금 모습').toBe('');
  await page.evaluate(() => window.undo?.());
  expect(await bg(page), '⌘Z 한 번 = ＋ 뒤').toBe(v);
  await page.evaluate(() => window.undo?.());
  expect(await bg(page) || '', '⌘Z 두 번 = 처음').toBe('');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A11 I4 옛 문서 — 패널 열고 저장 바이트 무변', async ({ page }) => {
  const errs = await scene(page, { accentColor: '#ff0000', textColor: '#00ff00', subColor: '#0000ff' });
  const a = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { window.showInfoCardProperties(document.getElementById('a11B')); window.deselectAll(); });
  const b = await page.evaluate(() => window.serializeProject());
  expect(b === a, '저장 바이트 무변').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
