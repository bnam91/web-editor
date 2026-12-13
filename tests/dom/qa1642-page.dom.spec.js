/* qa1642-page.dom.spec.js — 현빈 직접 QA 16:42(판 9bfc8c903) W4 페이지 ③~⑧(task-qa1642.md · 시트 0.9.13 NEW-현빈QA-1642-03~08)
 *   ③ Export 절 참고 이미지 = 라벨 · 숫자 · [접기][펼치기] 한 줄
 *   ④ «참고 이미지» 라벨 옆 숫자 뱃지(숫자만) · «연결된 참고 이미지 0개» 줄 걷음
 *   ⑤ prop-hint «에셋 블록은 좌우 패딩 일괄 적용에서 제외됩니다.» 걷음
 *   ⑥ 레이아웃 가이드 두 줄(그리드 가이드 · 패딩 비주얼)에 색 코드 + 불투명도(표준 colorField · Fill 줄 꼴) · 기본 불투명도 10(옛 고정 0.1 그대로)
 *   ⑦ 칼럼 줄 [6][12][12칸] 사이 간격이 같다(한 줄 규격)
 *   ⑧ 페이지 Export 절 = Layout Guide 아래 + 머리 엔드슬롯 [+](섹션 Export 와 같은 꼴 · 처음 접힘)
 * 빨강 기대: refs/tp-srv/stk2 9bfc8c903 = P3·P4·P5·P6·P7·P8 빨강 6. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function openPage(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  await page.waitForSelector('#page-grid-on', { state: 'attached' });
  return errs;
}
const openExport = (page) => page.evaluate(() => { const t = document.getElementById('page-export-toggle'); if (t && t.getAttribute('aria-expanded') !== 'true') t.click(); });

test('P3 참고 이미지 = 라벨 · 숫자 · 접기 · 펼치기 한 줄', async ({ page }) => {
  const errs = await openPage(page);
  await openExport(page);
  const r = await page.evaluate(() => {
    const row = (id) => document.getElementById(id)?.closest('.prop-row') || null;
    const a = row('spl-collapse-all');
    return { same: !!a && a === row('spl-expand-all') && a === row('spl-link-count'),
      label: a ? [...a.querySelectorAll('.prop-label, .prop-field-label')].map((e) => e.textContent.trim()) : null };
  });
  expect(r.same, '★③ 접기·펼치기·숫자가 한 줄(.prop-row)이 아니다').toBe(true);
  expect(r.label, '★③ 그 줄 라벨').toEqual(['Reference images']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P4 숫자 뱃지(숫자만) · «연결된 참고 이미지» 안내 줄 없음', async ({ page }) => {
  const errs = await openPage(page);
  await openExport(page);
  const r = await page.evaluate(() => ({
    badge: document.getElementById('spl-link-count')?.textContent.trim() ?? null,
    hint: [...document.querySelectorAll('#panel-right .prop-hint')].some((h) => /연결된 참고 이미지/.test(h.textContent)),
  }));
  expect(r.badge, '★④ 뱃지 = 숫자만').toBe('0');
  expect(r.hint, '★④ 옛 안내 줄').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P5 에셋 제외 안내 prop-hint 없음', async ({ page }) => {
  const errs = await openPage(page);
  const hint = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-hint')].some((h) => /에셋 블록은 좌우 패딩/.test(h.textContent)));
  expect(hint, '★⑤').toBe(false);
  await expect(page.locator('#page-padx-asset'), '[전제] 에셋블록 제외 체크는 그대로').toBeAttached();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P6 레이아웃 가이드 색 코드 + 불투명도 — 기본 10 · 바꾸면 그 투명도로 칠함', async ({ page }) => {
  const errs = await openPage(page);
  const ids = ['page-grid-hex', 'page-grid-alpha', 'page-pad-hint-hex', 'page-pad-hint-alpha'];
  const r = await page.evaluate((ids) => ids.map((id) => { const e = document.getElementById(id); return e ? { v: e.value, sec: e.closest('.prop-section[data-sec]')?.dataset.secState } : null; }), ids);
  expect(r, '★⑥ 칸 넷(색 코드 · 불투명도 × 두 줄)').toEqual([
    { v: 'FF0000', sec: 'special:Layout Guide' }, { v: '10', sec: 'special:Layout Guide' }, { v: '00D6FF', sec: 'special:Layout Guide' }, { v: '10', sec: 'special:Layout Guide' }]);
  const set = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
  await set('page-grid-alpha', '50');
  await set('page-pad-hint-hex', '14B8A6');
  const v = await page.evaluate(() => ({ g: document.documentElement.style.getPropertyValue('--gdt-grid-color'), p: document.documentElement.style.getPropertyValue('--gdt-padhint-color') }));
  expect(v.g, '★⑥ 그리드 불투명도 50').toBe('rgba(255, 0, 0, 0.5)');
  expect(v.p, '★⑥ 패딩 비주얼 색 코드(불투명도 기본 10 그대로)').toBe('rgba(20, 184, 166, 0.1)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P7 칼럼 줄 [6][12][칸] 사이 간격이 같다', async ({ page }) => {
  const errs = await openPage(page);
  await page.evaluate(() => { const e = document.getElementById('page-grid-on'); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); });   // ★기대 바뀜(306 — 그리드 가이드 꺼짐이면 칼럼 줄 숨김 · 켜고 잰다 · 안 켜면 rect 0 이라 헛통과)
  const g = await page.evaluate(() => {
    const [b6, b12] = document.querySelectorAll('#page-grid-col-presets .prop-preset-btn');
    const n = document.getElementById('page-grid-cols');
    const R = (e) => e.getBoundingClientRect();
    return { a: R(b12).left - R(b6).right, b: R(n).left - R(b12).right };
  });
  expect(Math.abs(g.a - g.b), `★⑦ 간격 6→12 ${g.a} · 12→칸 ${g.b}`).toBeLessThanOrEqual(0.5);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P8 Export 절 = Layout Guide 아래 · 머리 [+] · 처음 접힘 · 누르면 펼침', async ({ page }) => {
  const errs = await openPage(page);
  const r = await page.evaluate(() => {
    const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
    const t = (k) => secs.findIndex((s) => s.dataset.secState === k);   // special 절은 data-title 이 없다 — 상태 키(special:제목 · export)로
    const tog = document.getElementById('page-export-toggle');
    return { guide: t('special:Layout Guide'), exp: t('export'), tog: !!tog && !!tog.closest('.prop-sec-head'), expanded: tog?.getAttribute('aria-expanded') ?? null,
      formHidden: document.getElementById('page-export-form')?.hidden ?? null };
  });
  expect(r.guide, '[전제] Layout Guide 절').toBeGreaterThanOrEqual(0);
  expect(r.exp, '★⑧ Export 가 Layout Guide 아래').toBeGreaterThan(r.guide);
  expect(r.tog, '★⑧ 머리 [+]').toBe(true);
  expect([r.expanded, r.formHidden], '★⑧ 처음 접힘').toEqual(['false', true]);
  await page.click('#page-export-toggle');
  await expect(page.locator('#page-export-all-btn'), '★⑧ [+] 누르면 내보내기 단추').toBeVisible();
  expect(errs, errs.join(' | ')).toEqual([]);
});
