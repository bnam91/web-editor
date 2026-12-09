/* slide-padx-26.dom.spec.js — g3#26(지디 판정 · 탑 발주): slide «패딩 제외» = 표준 Layout 2군 자리(layout_v1.4 · Layout 맨 아래)
 *   P1 섹션 좌우 패딩 있음 → #sld-fullbleed 가 Layout 절(data-sec=layout) 맨 아래 줄 · 체크 부품(label.ui-check) 그대로
 *   P2 Padding 절 없음(체크 하나뿐이던 빈 Padding 절 걷음)
 *   P3 배선 그대로 — 켜면 dataset.fullBleed 'true' · 끄면 키 없음(저장 키 무변)
 *   P4 사진 모드(옛 저장본 · cellMode 없음 — 새 슬라이드는 프레임 칸 모드라 사람 길 = 옛 문서 열기뿐 · slide-frame-cells F0b 꼴)도 같은 자리
 *      P1 = 새 슬라이드(프레임 칸 모드)를 단언으로 박음
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/slide-padx-26.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, { photo = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (photo) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const inner = sec.querySelector('.section-inner'); inner.dataset.paddingX = '40'; window.applyPadXToSection(inner, 40);
    if (photo) { const { row, block } = window.makeSlideBlock({}); inner.appendChild(row); window.bindBlock?.(block); }
    else window.addSlideBlock();
    const b = sec.querySelector('.slide-block'); if (!b) throw new Error('새 slide-block 없음');
    window.__b = b; window.deselectAll?.(); b.classList.add('selected'); window.showSlideProperties(b);
  }, photo);
  await page.waitForSelector('#sld-fullbleed', { state: 'attached' });
  return errs;
}
const where = (page) => page.evaluate(() => {
  const cb = document.getElementById('sld-fullbleed'), s = cb?.closest('.prop-section');
  const rows = s ? [...s.querySelectorAll('.prop-row')].filter((r) => r.offsetParent && !r.closest('.prop-sec-head')) : [];
  return { sec: s?.dataset.sec || null, last: rows.length > 0 && rows[rows.length - 1].contains(cb), part: !!cb?.closest('label.ui-check'),
    padSec: !!document.querySelector('#panel-right .prop-section[data-sec="padding"]') };
});

test('P1·P2 slide 패딩 제외 = Layout 맨 아래 · Padding 절 없음', async ({ page }) => {
  const errs = await open(page);
  const r = await where(page);
  console.log('P1', JSON.stringify(r));
  expect(await page.evaluate(() => window.__b.dataset.cellMode), '[전제] 새 슬라이드 = 프레임 칸 모드').toBe('frame');
  expect(r).toEqual({ sec: 'layout', last: true, part: true, padSec: true });   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — f6: Padding 절 = 흐림 + 까닭 칸(prop-slide.js:146 · 242 RPQA-G3-PADDING-01 ⑥) · «패딩 제외» 는 그대로 Layout 맨 아래(위 sec/last)
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P3 배선 그대로 — 켜기·끄기 = dataset.fullBleed', async ({ page }) => {
  const errs = await open(page);
  await page.locator('label.ui-check:has(#sld-fullbleed)').click();
  expect(await page.evaluate(() => window.__b.dataset.fullBleed)).toBe('true');
  await page.waitForSelector('#sld-fullbleed', { state: 'attached' });
  if (!(await page.locator('#sld-fullbleed').isChecked())) await page.evaluate(() => window.showSlideProperties(window.__b));
  await page.locator('label.ui-check:has(#sld-fullbleed)').click();
  expect(await page.evaluate(() => 'fullBleed' in window.__b.dataset)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P4 사진 모드(옛 저장본)도 Layout 맨 아래', async ({ page }) => {
  const errs = await open(page, { photo: true });
  expect(await page.evaluate(() => window.__b.dataset.cellMode || null), '[전제] 사진 모드 = cellMode 없음').toBe(null);
  const r = await where(page);
  console.log('P4', JSON.stringify(r));
  expect(r).toEqual({ sec: 'layout', last: true, part: true, padSec: true });   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — f6: Padding 절 = 흐림 + 까닭 칸(prop-slide.js:146 · 242 RPQA-G3-PADDING-01 ⑥) · «패딩 제외» 는 그대로 Layout 맨 아래(위 sec/last)
  expect(errs, errs.join('\n')).toEqual([]);
});
