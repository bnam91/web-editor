/* t13c-07b-ifg-iconify-circle — 0.9.13 110행 t13C-07 되돌림(채점 261125):
 *   인포그래픽 «원» 줄 고른 채 Iconify «삽입» = 섹션에 아이콘 블럭(icn_…)이 따로 생김 · 원 줄 패널 «이미지 교체…» = 파일 창.
 *   ★기대(현빈 1017t1i2 «인포그라피 블럭에서는 이미지 넣을 일이 없어» · 원 줄 아이콘 = iconify):
 *   C1 원 줄 고름 → Iconify 모달 «삽입»(콜백 없는 길 — 네트워크 없이 즐겨찾기 칸으로 고름) → 그 원 안 그림이 바뀜 · 아이콘 블럭 0 · 다른 원 무변
 *   C2 원 줄 패널 단추 = «아이콘 교체…» · 누르면 Iconify 모달(파일 창 아님)
 *   C3 줄 안 고름(블럭만) → «삽입» = 옛 길(섹션에 아이콘 블럭 하나)
 *   곁: «아이콘 크기» 라벨 잘림 0(t13c-07 I1 과 같은 자)
 * ⛔고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)

const FAV_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2 L22 22 L2 22 Z" fill="currentColor"/></svg>';

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = await bootApp(page);
  await page.click('.fp-btn.primary[onclick="addSection()"]');   // ★기대 바뀜(판): 툴바 단축키 표기(toolbar-shortcut-tip · data-sc)가 title 을 «새 섹션 추가  S» 로 바꿈 → title 대신 그 시험과 같은 손잡이(onclick) · 뜻 그대로
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  const id = await page.evaluate(async (svg) => {
    const g = window.addInfographicBlock();
    await (window.whenGridRatiosSettled?.() ?? Promise.resolve());
    window.listStickerFavorites = () => [{ shape: 'icon', iconName: 'test:tri', iconSvg: svg }];   // 즐겨찾기 칸 = 네트워크 없이 «삽입» 길을 탄다
    return g?.id;
  }, FAV_SVG);
  expect(id, '[전제] 인포그래픽').toBeTruthy();
  return { errs, id };
}
const srcs = (page, id) => page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.grd-img-circle img.grd-img')].map((i) => i.getAttribute('src')), id);
const iconBlocks = (page) => page.evaluate(() => document.querySelectorAll('#canvas .icon-block').length);
/** 첫 원 줄을 고른다(블럭 고름 + 활성 줄) · 패널 다시 그림 */
const pickCircleLine = (page, id) => page.evaluate((id) => {
  const g = document.getElementById(id), f = g.querySelector('.grd-img-circle');
  const a = { r: +f.dataset.r, c: +f.dataset.c, li: +f.dataset.line };
  window.selectBlock(id); window.grdSetActiveLine(g, a); window.showGridProperties(g);
  return a;
}, id);
async function insertViaModal(page) {
  await page.evaluate(() => window.openIconifyModal(null, { favorites: true }));
  await page.click('.iconify-subtab[data-subtab="favorite"]');
  await page.click('#iconify-fav-grid .iconify-fav-cell');
  await page.click('#iconify-insert-btn');
}

test('C1 원 줄 고른 채 Iconify «삽입» → 그 원 안 · 아이콘 블럭 0', async ({ page }) => {
  const { errs, id } = await scene(page);
  const s0 = await srcs(page, id), b0 = await iconBlocks(page);
  const a = await pickCircleLine(page, id);
  expect(await page.evaluate(() => !!window.ifgSelectedIconLine?.()), `★[전제] 원 줄 고름 인식 ${JSON.stringify(a)}`).toBe(true);
  await insertViaModal(page);
  await expect.poll(() => srcs(page, id).then((s) => s[0] !== s0[0]), '★첫 원 그림이 바뀜').toBe(true);
  const s1 = await srcs(page, id);
  expect(s1.slice(1), '★다른 원 무변').toEqual(s0.slice(1));
  expect(await iconBlocks(page), '★섹션에 아이콘 블럭 안 생김').toBe(b0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 원 줄 패널 «아이콘 교체…» → Iconify 모달(파일 창 아님) · 라벨 잘림 0', async ({ page }) => {
  const { errs, id } = await scene(page);
  await pickCircleLine(page, id);
  await showAny(page, '#grd-img-pick-btn');
  const btn = page.locator('#grd-img-pick-btn');
  await expect(btn, '★원 줄 단추 낱말').toHaveText('Replace icon');   // ★기대 바뀜(s0pos e8513a0e3 · 옛 그리드 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
  let chooser = false;
  page.on('filechooser', () => { chooser = true; });
  await page.evaluate(() => { window.__fileInputs = 0; const ce = document.createElement.bind(document); document.createElement = (t, ...r) => { const e = ce(t, ...r); if (String(t).toLowerCase() === 'input') window.__fileInputs++; return e; }; });
  await btn.click();
  await expect(page.locator('#iconify-search-input'), '★Iconify 모달').toBeVisible();
  expect([chooser, await page.evaluate(() => window.__fileInputs)], '★파일 창 0').toEqual([false, 0]);
  await insertViaModal(page);   // 콜백 길도 같은 원으로
  await expect.poll(() => iconBlocks(page), '★아이콘 블럭 0').toBe(0);
  await page.evaluate((id) => { window.selectBlock(id); window.grdSetActiveLine(document.getElementById(id), null); window.showGridProperties(document.getElementById(id)); }, id);
  expect(await page.evaluate(() => { const l = document.getElementById('grd-ifg-icon-scale')?.closest('.prop-row')?.querySelector('.prop-label'); return l ? { t: l.textContent.trim(), cut: l.scrollWidth > l.clientWidth + 0.5 } : null; }), '곁 ★아이콘 크기 라벨 잘림 0').toEqual({ t: 'Icon size', cut: false });   // ★기대 바뀜(s0pos e8513a0e3 · 옛 그리드 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C3 줄 안 고름 → «삽입» = 옛 길(아이콘 블럭 하나)', async ({ page }) => {
  const { errs, id } = await scene(page);
  const s0 = await srcs(page, id), b0 = await iconBlocks(page);
  await page.evaluate((id) => { window.selectBlock(id); window.grdSetActiveLine(document.getElementById(id), null); }, id);
  await insertViaModal(page);
  await expect.poll(() => iconBlocks(page), '★아이콘 블럭 +1(옛 길)').toBe(b0 + 1);
  expect(await srcs(page, id), '★원 무변').toEqual(s0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
