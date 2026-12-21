/* rpqa-172-asset-gap.dom.spec.js — 0.9.14 우측패널 검수 g1 «0.9.13 감» 줄 · 에셋(logo)·디바이더·Gap(탑 out-g1.md · 갈래 172)
 *   B26 g1#26 에셋(logo) Width 칸 막힘 → 까닭 title
 *   B27 g1#27 에셋(logo) Collab «갯수» → «개수» · 콜라보 꺼짐일 때 개수 줄이 켜는 길이란 걸 title 로
 *   B29 g1#29 디바이더 Type 단추 낱말 = 영어(Horizontal · Vertical — 에셋·글 Type 꼴)
 *   B31 g1#31 Gap Height 칸 단위(px) · 프리셋 칩 단위 title · 칩 줄 폭 = Height 줄 폭
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-172-asset-gap.dom.spec.js */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');

async function open(page, add, cls, openFn) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, openFn }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window[openFn](b);
  }, { add, cls, openFn });
  return errs;
}
const logo = (page) => open(page, "window.addAssetBlock('logo')", 'asset-block', 'showAssetProperties');

test('B26 로고 Width 막힘 까닭', async ({ page }) => {
  const errs = await logo(page);
  const r = await page.evaluate(() => { const n = document.getElementById('asset-w-number'); return { dis: window.__dimState(n), title: n.title }; });   /* ★기대 바뀜(S1 덧 · DISABLED-TEXT-INPUT-TO-ARIA-01): 숫자 칸 흐림 = readonly + aria-disabled → _dim-field.js __dimState */
  console.log('B26', JSON.stringify(r));
  expect(r.dis).toBe(true);
  expect(r.title, '막힌 W 칸 까닭').not.toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B27 로고 Collab 개수 낱말 · 꺼짐일 때 켜는 길 title', async ({ page }) => {
  const errs = await logo(page);
  const r = await page.evaluate(() => { const n = document.getElementById('asset-collab-count-num'); const row = n.closest('.prop-row');
    return { on: document.getElementById('asset-collab-toggle')?.checked, label: row.querySelector('.prop-label').textContent.trim(), title: row.getAttribute('title') || '' }; });
  console.log('B27', JSON.stringify(r));
  expect(r.on).toBe(false);
  expect(r.label).toBe('개수');
  expect(r.title, '꺼짐 — 개수 2 이상 = 켜짐').toMatch(/콜라보/);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B29 디바이더 Type 단추 낱말', async ({ page }) => {
  const errs = await open(page, 'window.addDividerBlock()', 'divider-block', 'showDividerProperties');
  const t = await page.evaluate(() => [...document.querySelectorAll('#dvd-dir-group button')].map((b) => b.textContent.trim()));
  console.log('B29', JSON.stringify(t));
  expect(t).toEqual(['Horizontal', 'Vertical']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B31 Gap 단위 · 칩 줄 폭', async ({ page }) => {
  const errs = await open(page, 'window.addGapBlock(undefined, { asSibling: true })', 'gap-block', 'showGapProperties');
  const r = await page.evaluate(() => { const n = document.getElementById('gap-number'); const chips = document.querySelector('.gap-preset-row');
    return { unit: n.parentElement.querySelector('.prop-unit')?.textContent.trim() || '', chipTitle: chips.querySelector('.gap-preset-btn').title,
      rowW: Math.round(n.closest('.prop-row').getBoundingClientRect().width), chipW: Math.round(chips.getBoundingClientRect().width) }; });
  console.log('B31', JSON.stringify(r));
  expect(r.unit).toBe('px');
  expect(r.chipTitle).toMatch(/px/);
  expect(r.chipW, '칩 줄 폭 = Height 줄 폭').toBe(r.rowW);
  expect(errs, errs.join('\n')).toEqual([]);
});
