/* page-layout-guide-75.dom.spec.js — 75 페이지 패널 Layout Guide 절(10b4fc256 · 지디 판정 0.9.14 몫)
 *   기대 = 8910 layoutguide_v1.3(절 머리 공용 접기 · 현빈 12385) + v1.4(«그리드 가이드» 줄 끝 엔드슬롯 «칼럼 · 거터» 여닫이 · 시트 12702)
 *   G1 머리 접기 단추 + 엔드슬롯 있음 · 엔드슬롯 처음 닫힘(칼럼·거터 줄 숨음)
 *   G2 머리 접기·엔드슬롯 열고 닫기 = 저장 0 — serializeProject 바이트 같음 · 안 저장 깃발 0 · localStorage 같음(13664 새 키 0) · 패널 다시 그려도 여닫이 이어짐(메모리)
 *   G3 엔드슬롯 칸(칼럼 수) 값 → 캔버스 가이드 칼럼 수 바뀜(그림을 잼 — 섹션 한 줄 화면 픽셀의 칼럼색 구간 수) · 체크 끄면 칸 흐림만(줄은 엔드슬롯이 정함)
 *   G4 ⌘Z — 여닫이는 이력 0: 진짜 편집(섹션 간격 · pushHistory) 뒤 ⌘Z = 그 편집만 되돌림 · 엔드슬롯 열림·가이드 칼럼 그대로 · 여닫이만 한 뒤 ⌘Z = 이력 꼭대기·바이트 그대로
 *   빨강 먼저 = 08db7ab63(S0 얼림 후보 · 엔드슬롯·머리 접기 없음) · GD1001_ROOT 로 같은 시험
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/page-layout-guide-75.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SEC = '<div class="section-block" id="sP75" data-section="1" data-name="sP75"><div class="section-hitzone"></div><div class="section-inner" id="sP75-in">'
  + '<div class="gap-block" data-type="gap" style="height:160px"></div></div></div>';
const LG = '#panel-right .prop-section[data-sec="special"]';
const FOLD = `${LG} > .prop-sec-head [data-fold-for]`;
const ES = '#page-grid-opts-btn';

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate((html) => {
    try { localStorage.removeItem('gdt.gridGuide'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    window.showPageProperties();
  }, SEC);
  await expect(page.locator('#page-grid-on')).toBeAttached();
  return errs;
}
const shown = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.closest('[hidden]') && e.getClientRects().length > 0; }, sel);
const snap = (page) => page.evaluate(() => ({ bytes: window.serializeProject(), dirty: window.hasUnsavedChanges(),
  ls: JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])), tip: JSON.stringify(window.getHistoryTip?.() ?? null) }));
const gridOn = (page, on) => page.evaluate((on) => { const el = document.getElementById('page-grid-on'); el.checked = on; el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new Event('input', { bubbles: true })); }, on);

/* 섹션 한 줄(화면 픽셀)의 칼럼색 구간 수 — 그림을 잼(l1-guide-align 꼴) */
async function guideRuns(page) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b64 = (await page.locator('#sP75-in').screenshot()).toString('base64');
  return page.evaluate(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const y = Math.min(20, img.height - 1), d = cx.getImageData(0, y, img.width, 1).data;
    let runs = 0, inRun = false;
    for (let x = 0; x < img.width; x++) { const r = d[x * 4], g = d[x * 4 + 1]; const red = r - g > 8; if (red && !inRun) runs++; inRun = red; }
    return runs;
  }, b64);
}

test('G1 Layout Guide 절 — 머리 접기 단추 · «그리드 가이드» 줄 끝 엔드슬롯 · 엔드슬롯 처음 닫힘', async ({ page }) => {
  const errs = await setup(page);
  await expect(page.locator(FOLD), '머리 접기 단추(layoutguide_v1.3)').toHaveCount(1);
  expect(await page.locator(FOLD).getAttribute('aria-expanded'), '처음 펼침').toBe('true');
  const es = page.locator(ES);
  await expect(es, '엔드슬롯(layoutguide_v1.4)').toHaveCount(1);
  expect(await es.evaluate((b) => ({ part: b.dataset.part, ctl: b.getAttribute('aria-controls'), label: b.getAttribute('aria-label'),
    sameRow: b.closest('.prop-row') === document.getElementById('page-grid-on').closest('.prop-row') })),
  '엔드슬롯 = 그리드 가이드 줄 끝 · 칼럼·거터 줄 여닫이').toEqual({ part: 'end-slot', ctl: 'page-grid-opts', label: '칼럼 · 거터', sameRow: true });
  expect(await es.getAttribute('aria-pressed'), '처음 닫힘').toBe('false');
  expect(await shown(page, '#page-grid-cols'), '처음 = 칼럼·거터 줄 숨음').toBe(false);
  expect(errs).toEqual([]);
});

test('G2 머리 접기·엔드슬롯 여닫이 = 저장 0(바이트·안 저장 깃발·localStorage 같음) · 패널 다시 그려도 여닫이 이어짐', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await snap(page);
  const es = page.locator(ES);
  await es.click();
  expect(await es.getAttribute('aria-pressed'), '누르면 열림').toBe('true');
  expect(await shown(page, '#page-grid-cols'), '열림 = 칼럼 칸 보임').toBe(true);
  expect(await shown(page, '#page-grid-gut'), '열림 = 거터 칸 보임').toBe(true);
  await page.evaluate(() => window.showPageProperties());   // 다시 그림 — 메모리 여닫이 이어짐(문서·localStorage 0)
  expect(await page.locator(ES).getAttribute('aria-pressed'), '다시 그려도 열림').toBe('true');
  expect(await shown(page, '#page-grid-cols'), '다시 그려도 칸 보임').toBe(true);
  await page.locator(ES).click();
  expect(await page.locator(ES).getAttribute('aria-pressed'), '다시 누르면 닫힘').toBe('false');
  expect(await shown(page, '#page-grid-cols'), '닫힘 = 칸 숨음').toBe(false);
  await page.locator(FOLD).click();
  expect(await page.locator(FOLD).getAttribute('aria-expanded'), '머리 접기 = 닫힘').toBe('false');
  expect(await shown(page, '#page-grid-on'), '닫힘 = 절 몸 숨음').toBe(false);
  await page.locator(FOLD).click();
  expect(await shown(page, '#page-grid-on'), '다시 펼침').toBe(true);
  const s1 = await snap(page);
  expect(s1.bytes === s0.bytes, '저장 바이트(serializeProject) 같음').toBe(true);
  expect(s1.dirty, '안 저장 깃발 0').toBe(false);
  expect(s1.ls, 'localStorage 같음(새 키 0)').toBe(s0.ls);
  expect(s1.tip, '이력 꼭대기 같음').toBe(s0.tip);
  expect(errs).toEqual([]);
});

test('G3 엔드슬롯 칸 값 → 캔버스 가이드 바뀜 · 체크 끄면 칸 흐림만(줄 그대로)', async ({ page }) => {
  const errs = await setup(page);
  await gridOn(page, true);
  await page.locator(ES).click();
  expect(await guideRuns(page), '전제 — 칼럼 12').toBe(12);
  await page.locator('#page-grid-cols').fill('6');
  await page.locator('#page-grid-cols').dispatchEvent('input');
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--gdt-grid-n')), '칼럼 변수').toBe('6');
  expect(await guideRuns(page), '칸 6 → 캔버스 가이드 칼럼 6').toBe(6);
  await page.locator('#page-grid-col-presets [data-cols="12"]').click();
  expect(await guideRuns(page), '프리셋 12 → 칼럼 12').toBe(12);
  await gridOn(page, false);
  expect(await shown(page, '#page-grid-cols'), '체크 끔 = 줄 그대로(여닫이는 엔드슬롯)').toBe(true);
  expect(await page.locator('#page-grid-cols').isDisabled(), '체크 끔 = 칸 흐림').toBe(true);
  expect(await guideRuns(page), '체크 끔 = 가이드 0').toBe(0);
  expect(errs).toEqual([]);
});

test('G4 ⌘Z — 여닫이 이력 0: 진짜 편집만 되돌림 · 엔드슬롯 열림·가이드 그대로', async ({ page }) => {
  const errs = await setup(page);
  await gridOn(page, true);
  const before = await page.evaluate(() => getComputedStyle(document.getElementById('canvas')).gap);
  // 여닫이만 → ⌘Z: 이력 그대로. 꼭대기는 체크 켬 뒤 가라앉힌 다음 잼(체크·여닫이 몫을 가름 — 첫 판: 체크 켬 뒤 곧바로 재면 len 1→2)
  const tipNow = () => page.evaluate(() => JSON.stringify(window.getHistoryTip?.() ?? null));
  await page.waitForTimeout(400); const tSettle = await tipNow(); await page.waitForTimeout(400);
  console.log('P75 tip 체크 켬 뒤', tSettle, '· 0.4초 뒤', await tipNow());
  // 이력 바탕 = 지금 캔버스(시험 차림이 섹션을 이력 밖에서 넣음 → 판2: 바탕 없이 ⌘Z 면 «초기 상태»(섹션 넣기 전)로 돌아가 바이트가 바뀜 = 차림 탓 · 여닫이 무관)
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.('p75 바탕'); });
  console.log('P75 tip 바탕', await tipNow());
  const t0 = await snap(page);
  await page.locator(ES).click();
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(300);
  const tc = await snap(page); console.log('P75 tip 여닫이 뒤', tc.tip);
  expect(tc.tip, '여닫이 = 이력 0(⌘Z 앞)').toBe(t0.tip);
  await page.keyboard.press('Meta+z');
  const t1 = await snap(page); console.log('P75 tip ⌘Z 뒤', t1.tip, '· 섹션 남음', t1.bytes.includes('sP75'));
  expect(t1.bytes === t0.bytes, '여닫이 뒤 ⌘Z — 바이트 그대로').toBe(true);
  expect(await page.locator(ES).getAttribute('aria-pressed'), '⌘Z 가 여닫이를 안 되돌림').toBe('true');
  // 진짜 편집(섹션 간격 · commit = pushHistory) → ⌘Z = 그 편집만
  const g = page.locator('#section-gap-number');
  await g.fill('37'); await g.dispatchEvent('input'); await g.dispatchEvent('change'); await g.press('Enter');
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('canvas')).gap), '전제 — 간격 바뀜').toBe('37px');
  const runs = await guideRuns(page);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.getElementById('canvas')).gap), { message: '⌘Z = 간격 되돌림(양성)' }).toBe(before);
  expect(await page.locator(ES).getAttribute('aria-pressed'), '⌘Z 뒤 엔드슬롯 열림 그대로').toBe('true');
  expect(await shown(page, '#page-grid-cols'), '⌘Z 뒤 칼럼 칸 보임 그대로').toBe(true);
  expect(await guideRuns(page), '⌘Z 뒤 가이드 칼럼 그대로').toBe(runs);
  expect(errs).toEqual([]);
});
