/* rpqa-172-icon.dom.spec.js — 0.9.14 우측패널 검수 g1 «0.9.13 감» 줄 · 아이콘 원·iconify(탑 out-g1.md · 갈래 172)
 *   C32 g1#32 아이콘 원 «이미지 선택» = 회색 secondary(iconify Content 단추 꼴 · 꽉 찬 파랑 0)
 *   C33 g1#33 아이콘 원·iconify «Size» 칸 아이콘 같음(# 중립)
 *   C34 g1#34 아이콘 원 Padding 막힘 — 라벨은 또렷 · 숫자 칸만 흐림·막힘 · 까닭 title 이 손 닿는 조상에
 *   C35 g1#35 iconify 새 아이콘 이름 자리 «(없음)» 0
 *   C36 g1#36 iconify Layout 정렬 라벨 = «Alignment» 위(글·에셋 Layout 꼴)
 *   C39 g1#39 iconify Library «(불러오기 실패)» 0(저장소 길 없음 = 앱에서만) · 저장 단추 이모지 0
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-172-icon.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, add, cls, openFn, fresh = true) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = fresh ? await bootApp(page) : [];
  await page.evaluate(async ({ add, cls, openFn, fresh }) => {
    const c = document.getElementById('canvas');
    if (fresh) { c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); }
    window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window[openFn](b);
  }, { add, cls, openFn, fresh });
  return errs;
}
const circle = (page, fresh) => open(page, 'window.addIconCircleBlock()', 'icon-circle-block', 'showIconCircleProperties', fresh);
const iconify = (page, fresh) => open(page, "window.addIconifyBlock('', '', 64)", 'icon-block', 'showIconifyProperties', fresh);

test('C32 아이콘 원 이미지 선택 = secondary', async ({ page }) => {
  const errs = await circle(page);
  const cls = await page.evaluate(() => document.getElementById('icb-upload-btn').className);
  console.log('C32', cls);
  expect(cls).toContain('secondary');
  expect(cls).not.toContain('primary');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C33 Size 칸 아이콘 같음', async ({ page }) => {
  const errs = await circle(page);
  const a = await page.evaluate(() => document.getElementById('icb-size-number-scrub').innerHTML);
  await iconify(page, false);
  const b = await page.evaluate(() => document.getElementById('icn-size-number-scrub').innerHTML);
  console.log('C33', a === b, a.slice(0, 80), '|', b.slice(0, 80));
  expect(a).toBe(b);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C34 아이콘 원 Padding 막힘 — 라벨 또렷 · 까닭 손 닿음', async ({ page }) => {
  const errs = await circle(page);
  const r = await page.evaluate(() => {
    const n = document.getElementById('icb-padx-number'), cell = n.closest('.ui-s2-cell'), lab = cell.querySelector(':scope > span');
    const eff = (el) => { let o = 1; for (let a = el; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return Math.round(o * 100) / 100; };
    let t = n.parentElement; while (t && getComputedStyle(t).pointerEvents === 'none') t = t.parentElement;
    let hit = t; while (hit && !hit.getAttribute('title')) hit = hit.parentElement;
    return { layout: window.__b.parentElement?.dataset.layout, label: lab.textContent.trim(), labelOp: eff(lab), inputOp: eff(n), dis: (n.disabled || n.getAttribute('aria-disabled') === 'true') || getComputedStyle(n).pointerEvents === 'none', why: hit?.getAttribute('title') || '' };
  });
  console.log('C34', JSON.stringify(r));
  expect(r.layout).not.toBe('cols');
  expect(r.labelOp, '라벨 흐림 0').toBe(1);
  expect(r.inputOp, '숫자 칸 흐림').toBeLessThan(1);
  expect(r.dis).toBe(true);
  expect(r.why, '손 닿는 조상의 까닭 title').toMatch(/가로 배치/);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C35 iconify 새 아이콘 이름 자리', async ({ page }) => {
  const errs = await iconify(page);
  const t = await page.evaluate(() => document.getElementById('icn-name-label').textContent.trim());
  console.log('C35', t);
  expect(t).not.toBe('(없음)');
  expect(t).not.toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C36 iconify 정렬 라벨 Alignment 위', async ({ page }) => {
  const errs = await iconify(page);
  const r = await page.evaluate(() => { const g = document.getElementById('icn-align-group'), s = g.closest('.prop-section');
    /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7): 표준 줄 위 라벨 = .toplab(section-position@main alignment 줄 label top @lbl-alignment) · 옛 .prop-field-label 도 셈 */
    return { field: [...s.querySelectorAll('.prop-field-label, .toplab')].map((e) => e.textContent.trim()), rowLabel: g.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() || '' }; });
  console.log('C36', JSON.stringify(r));
  expect(r.field).toContain('Align');   // ★기대 갈음(지디 261227 16 갈래 (가) · b14d25e1): 표준 Position alignment 줄 라벨 짧은 꼴 «Align»(232ee6588) · #icn-align-group 자리 그대로
  expect(r.rowLabel).toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C39 iconify Library 실패 낱말 · 이모지', async ({ page }) => {
  const errs = await iconify(page);
  await page.waitForFunction(() => document.querySelector('#icn-preset-cat option')?.textContent !== '로딩중...', null, { timeout: 5000 }).catch(() => {});
  const r = await page.evaluate(() => ({ opt: document.querySelector('#icn-preset-cat option')?.textContent || '', api: !!window.electronAPI?.svgPresets?.list, save: document.getElementById('icn-preset-save-btn').textContent.trim() }));
  console.log('C39', JSON.stringify(r));
  if (!r.api) expect(r.opt, '저장소 길 없음 ≠ 실패').not.toBe('(불러오기 실패)');
  expect(/\p{Extended_Pictographic}/u.test(r.save), `이모지 0: ${r.save}`).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});
