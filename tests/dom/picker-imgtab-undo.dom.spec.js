/* picker-imgtab-undo.dom.spec.js — PICKER-IMAGE-TAB-CLICK-MUTATES-NO-UNDO-01(지디 · 미카사 93판 곁 · 409 ①)
 *
 * [지킴] 시험(지디 줄 닫힘 · 결함 아님): 미카사 93판 «⌘Z 안 걷힘» = 이미지 탭(한 걸음) + [다크] 칩(둘째 걸음) 뒤 ⌘Z 한 번 = 톤만 걷힘 — 두 걸음에 ⌘Z 한 번
 *   이 파일 = 탭 걸음 ⌘Z 한 칸 · 저장 뒤 남음 0 · 두 걸음 순서를 지킨다(수지맥 83c19ce00 4 passed)
 * 꼴 판정(앱 근거): 고르개 탭 바꾸기 = 그 칠 종류로 «문서를 바꾸는» 한 걸음이 이 앱의 규약 — 단색 탭 _applySolidAndEmit({ commit:true, fromTab:true }) ·
 *   이미지 탭 goya-cp:image{ placeholder, commit:true }(color-picker.js) · Figma 도 칠 종류를 Image 로 바꾸면 빈 이미지 칠(바둑판)이 문서에 들고 ⌘Z 한 칸.
 *   ⇒ 고침 꼴 = «바뀌면 ⌘Z 한 칸에 되돌아감»(탭 누름 = 바뀜 0 꼴로 바꾸지 않음 · 앱 규약 유지)
 *   I1 그림·체크 없는 섹션 — 탭 누름 ⇒ (바뀌었으면) ⌘Z 한 칸 = 누르기 전 바이트 · 그 뒤 저장 → 다시 열기 ⇒ bgImgEmpty 0
 *   I2 색 바꾼 뒤 탭 누름 ⇒ ⌘Z 한 칸 = 색 바꾼 뒤(탭 전) · ⌘Z 한 칸 더 = 처음(걸음이 서로 안 먹음)
 *   I3 [지킴] 이미 체크 배경(라이트) 섹션 — 탭 누름 ⇒ 바이트 무변(받는 쪽 «이미 체크면 아무것도 안 함»)
 *   I5 미카사 순서 — 이미지 탭 → [다크] 칩 → Esc → ⌘Z 한 번 = 톤만 걷힘(체크 라이트 남음) · 한 번 더 = 탭 전 바이트
 *   I4 사람 길 그대로 — 캔버스에서 섹션 눌러 고름 → 고르개 열기 → 이미지 탭 → Esc 로 닫기 → ⌘Z(★blur 없이 · 사람은 초점을 안 치운다) ⇒ 한 칸 = 탭 전 · 저장·다시 열기 남음 0
 * ⚠ 편집과 ⌘Z 사이 page.screenshot 0(CDP 스샷 = 이력 한 칸 · 탑 주의)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/picker-imgtab-undo.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function setup(page, checker) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  /* 섹션 = 앱이 만드는 꼴(addSection) — 손 마크업은 되돌림이 앱 기본 꼴(.section-inner padding 32px)로 다시 그려 바이트가 갈렸다(b4fcb0e3e 수지맥 로그 · 시험 탓) */
  await page.evaluate(async (checker) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'itS1';
    if (checker) s.dataset.bgImgEmpty = '1';
    window.deselectAll?.(); window.selectSection(s); window.showSectionProperties(s);
  }, checker);
  await page.fill('#sec-bg-hex', '#336699'); await page.press('#sec-bg-hex', 'Enter'); await raf(page);   // 색 = 패널 길
  await page.evaluate(() => { document.activeElement?.blur?.(); const s = document.getElementById('itS1'); window.showSectionProperties(s); window.clearHistory?.(); });
  return errs;
}
const bytes = (page) => page.evaluate(() => window.getSerializedCanvas());
const diff = (a, b) => { if (a === b) return null; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return { at: i, lenA: a.length, lenB: b.length, pre: a.slice(Math.max(0, i - 80), i), a: a.slice(i, a.length - j), b: b.slice(i, b.length - j) }; };   // 바이트 다른 자리 = 다른 토막 그대로(고정 창 0 · fixed-window-census) + 앞 맥락
const st = (page) => page.evaluate(() => { const s = document.getElementById('itS1'); return { empty: s?.dataset.bgImgEmpty ?? null, cls: !!s?.classList.contains('sec-bg-empty') }; });
const hist = (page) => page.evaluate(() => ({ tip: !!window.getHistoryTip?.(), strip: window.getHistoryStripStats?.() }));
const tabOnly = async (page) => {
  await page.locator('#panel-right #sec-bg-color').locator('xpath=..').click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await raf(page);
  await page.keyboard.press('Escape'); await raf(page);
};
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); };
const reopenFile = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });

test('I1 [지킴] 탭 누름만 — 바뀌면 ⌘Z 한 칸 = 누르기 전 · 저장·다시 열기 뒤 남음 0', async ({ page }) => {
  const errs = await setup(page);
  const b0 = await bytes(page);
  expect(await st(page), '[전제] 체크 배경 없음').toEqual({ empty: null, cls: false });
  await tabOnly(page);
  const bt = await bytes(page), s1 = await st(page), changed = bt !== b0;
  console.log('[I1 탭 뒤 바이트 차이]', JSON.stringify(diff(b0, bt)));
  console.log('[I1 실측]', JSON.stringify({ s1, changed, h: await hist(page) }));
  if (changed) {
    await undo(page);
    console.log('[I1 ⌘Z 뒤]', JSON.stringify({ s: await st(page), h: await hist(page) }));
    expect(await st(page), '★⌘Z 한 칸 = 체크 배경 걷힘').toEqual({ empty: null, cls: false });
    const bu = await bytes(page); console.log('[I1 ⌘Z 뒤 바이트 차이]', JSON.stringify(diff(b0, bu)));
    expect(bu === b0, '★⌘Z 한 칸 = 탭 누르기 전 바이트').toBe(true);
  }
  await reopenFile(page); await raf(page);
  expect(await st(page), '★저장 → 다시 열기 뒤 bgImgEmpty 남음 0').toEqual({ empty: null, cls: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I2 [지킴] 색 바꾼 뒤 탭 누름 — ⌘Z 한 칸 = 탭 전 · 한 칸 더 = 처음', async ({ page }) => {
  const errs = await setup(page);
  const b0 = await bytes(page);
  await page.fill('#sec-bg-hex', '#12ab34'); await page.press('#sec-bg-hex', 'Enter'); await raf(page);
  const b1 = await bytes(page);
  expect(b1 !== b0, '[전제] 색 바꿈 = 바이트 바뀜').toBe(true);
  await tabOnly(page);
  const changed = (await bytes(page)) !== b1;
  console.log('[I2 실측]', JSON.stringify({ s: await st(page), changed, h: await hist(page) }));
  if (changed) {
    await undo(page);
    expect(await st(page), '★⌘Z 한 칸 = 체크 배경 걷힘').toEqual({ empty: null, cls: false });
    const bu = await bytes(page); console.log('[I2 ⌘Z 뒤 바이트 차이]', JSON.stringify(diff(b1, bu)));
    expect(bu === b1, '★⌘Z 한 칸 = 색 바꾼 뒤(탭 전) 바이트').toBe(true);
  }
  await undo(page);
  expect((await bytes(page)) === b0, '★⌘Z 한 칸 더 = 처음 바이트(색 걸음 그대로)').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I3 [지킴] 이미 체크 배경 섹션 — 탭 누름 = 바이트 무변', async ({ page }) => {
  const errs = await setup(page, true);
  const b0 = await bytes(page);
  await tabOnly(page);
  expect((await bytes(page)) === b0, '[지킴] 이미 체크 = 아무것도 안 함').toBe(true);
  expect(await st(page)).toEqual({ empty: '1', cls: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I4 [지킴] 사람 길 — 섹션 눌러 고름 → 고르개 → 이미지 탭 → Esc → ⌘Z(초점 그대로) = 탭 전 · 저장 뒤 남음 0', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { window.deselectAll?.(); });
  await page.locator('#itS1 .section-hitzone').click({ position: { x: 20, y: 10 }, force: true }); await raf(page);
  await expect(page.locator('#panel-right #sec-bg-color')).toHaveCount(1);
  await page.evaluate(() => window.clearHistory?.());
  const b0 = await bytes(page);
  await tabOnly(page);
  const changed = (await bytes(page)) !== b0;
  const focus = await page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName}#${a.id}.${a.className}`.slice(0, 80) : null; });
  console.log('[I4 실측]', JSON.stringify({ s: await st(page), changed, focus, h: await hist(page) }));
  await page.keyboard.press('Meta+z'); await raf(page);
  const bu = await bytes(page); console.log('[I4 ⌘Z 뒤]', JSON.stringify({ s: await st(page), d: diff(b0, bu), h: await hist(page) }));
  expect(await st(page), '★⌘Z 한 칸(초점 그대로) = 체크 배경 걷힘').toEqual({ empty: null, cls: false });
  expect(bu === b0, '★⌘Z 한 칸 = 탭 누르기 전 바이트').toBe(true);
  await reopenFile(page); await raf(page);
  expect(await st(page), '★저장 → 다시 열기 뒤 남음 0').toEqual({ empty: null, cls: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I5 [지킴] 미카사 순서 — 이미지 탭 → [다크] → Esc → ⌘Z 한 번 = 톤만 · 두 번 = 탭 전', async ({ page }) => {
  const errs = await setup(page);
  const b0 = await bytes(page);
  const tone = () => page.evaluate(() => document.getElementById('itS1')?.dataset.checkerTone ?? null);
  await page.locator('#panel-right #sec-bg-color').locator('xpath=..').click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await raf(page);
  await page.locator('.goya-cp-popover .goya-cp-panel[data-panel="image"] .prop-type-btn[data-cp-tone="dark"]').click(); await raf(page);
  await page.keyboard.press('Escape'); await raf(page);
  expect([await st(page), await tone()], '[전제] 두 걸음 뒤 = 체크 다크').toEqual([{ empty: '1', cls: true }, 'dark']);
  await page.keyboard.press('Meta+z'); await raf(page);
  console.log('[I5 ⌘Z 한 번]', JSON.stringify({ s: await st(page), tone: await tone(), h: await hist(page) }));
  expect([await st(page), await tone()], '★⌘Z 한 번 = 톤만 걷힘(체크 라이트 남음 · 탭 걸음 그대로)').toEqual([{ empty: '1', cls: true }, null]);
  await page.keyboard.press('Meta+z'); await raf(page);
  const bu = await bytes(page); console.log('[I5 ⌘Z 두 번 바이트 차이]', JSON.stringify(diff(b0, bu)));
  expect(await st(page), '★⌘Z 두 번 = 체크 배경 걷힘').toEqual({ empty: null, cls: false });
  expect(bu === b0, '★⌘Z 두 번 = 탭 누르기 전 바이트').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
