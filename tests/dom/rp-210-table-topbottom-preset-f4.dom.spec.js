/* rp-210-table-topbottom-preset-f4 — #210 T1-15360-7-2 표 «위아래 외곽선만» 프리셋(탑 ASSIGN-T-261216 · 고칠 손 jihye-탑-g · 앱 0 · 바탕 train 9074159cd)
 *   자리 = 표 Stroke 절 edge-select(_stroke-section.js edgeSelectHTML · 프리셋 단추 [data-edge-preset] 지금 = all · outer · inner · none)
 *   P1 [빨] 프리셋 단추 중 하나를 진짜 누르면(시작 = 모두 켬) 선 = 위·아래 외곽만:
 *        저장 키 showOuterY ≠ 'false' · showOuterX = showVLines = showHLines = 'false' · 무리 data-value «top,bottom» · 그 단추 aria-pressed=true
 *        (단추 이름·키는 안 박음 — 결과로 찾음 · 없으면 빨)
 *   PC [대조] 낱 단추로 같은 꼴(Left 끔 = 좌우 묶음 · Inner horizontal · Inner vertical 끔) = 같은 저장 키·data-value(읽는 자 맞음) — 지금 초
 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const G = '#panel-right #tbl-stroke-edges';
async function scene(page) {
  const errs = await openBlock(page, 'addTableBlock()', 'table-block'); await f2(page);
  const vis = () => page.evaluate((g) => !!document.querySelector(g)?.getClientRects().length, G);
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  expect(await vis(), '[전제] 표 Stroke 선 고르개(#tbl-stroke-edges) 보임').toBe(true);
  return errs;
}
const state = (page) => page.evaluate((g) => { const t = window.__gT || document.querySelector('#canvas .table-block'), d = t.dataset; return { keys: [d.showOuterY || '', d.showOuterX || '', d.showVLines || '', d.showHLines || ''].join('|'), value: document.querySelector(g)?.dataset.value }; }, G);
const WANT = { keys: '|false|false|false', value: 'top,bottom' };
const WANT2 = { keys: 'true|false|false|false', value: 'top,bottom' };   // showOuterY 를 'true' 로 써도 같은 뜻
const allOn = async (page) => { await page.locator(`${G} [data-edge-preset="all"]`).click(); await f2(page); expect((await state(page)).value, '[전제] 모두 켬').toBe('top,right,bottom,left,inner-h,inner-v'); };
test('P1 [빨] #210 표 «위아래 외곽선만» 프리셋 — 누르면 위·아래 외곽만', async ({ page }) => {
  const errs = await scene(page);
  const presets = await page.$$eval(`${G} [data-edge-preset]`, (bs) => bs.filter((b) => b.getClientRects().length).map((b) => b.dataset.edgePreset));
  const tried = [];
  let hit = null;
  for (const p of presets) {
    await allOn(page);
    await page.locator(`${G} [data-edge-preset="${p}"]`).click(); await f2(page);
    const s = await state(page); tried.push(`${p}→${s.value}`);
    const ok = s.value === WANT.value && (s.keys === WANT.keys || s.keys === WANT2.keys);
    if (ok) { hit = { p, pressed: await page.locator(`${G} [data-edge-preset="${p}"]`).getAttribute('aria-pressed') }; break; }
  }
  expect(hit, `#210 P1 «위아래 외곽선만» 프리셋 없음(프리셋 ${presets.join('·')} · 누른 결과 ${tried.join(' · ')})`).not.toBeNull();
  expect(hit.pressed, '#210 P1 그 프리셋 눌림 표시').toBe('true');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('PC [대조] 낱 단추로 위·아래만 = 같은 저장 키·data-value', async ({ page }) => {
  const errs = await scene(page);
  await allOn(page);
  for (const e of ['left', 'inner-h', 'inner-v']) { await page.locator(`${G} [data-stroke-edge="${e}"]`).click(); await f2(page); }
  const s = await state(page);
  expect(s.value === WANT.value && (s.keys === WANT.keys || s.keys === WANT2.keys), `[대조] 낱 단추 위·아래만(${JSON.stringify(s)})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
