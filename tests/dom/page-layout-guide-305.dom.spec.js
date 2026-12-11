/* page-layout-guide-305.dom.spec.js — 시트 0.9.14 305 PAGE-LAYOUT-GUIDE-ONE-ROW-01 · 현빈 결정 11-30 00:36 시안 ⓑ(~/Downloads/goditor-305-layoutguide/b-hide-hex.png)
 *   R1 «그리드 가이드»·«패딩 비주얼» — 체크 줄 + 색 줄 두 줄 → 한 줄: [체크 + 라벨] … [색 칸](색 칸 = 그 줄 오른쪽 끝)
 *   R2 그 두 색 칸만 hex 칸 안 보임(DOM 엔 남음 · id 무변) · 스와치 + % 두 칸 · 넘침 0
 *   R3 고르개 배선 그대로 — hex 칸에 값을 넣으면(숨어도) 스와치·가이드 색이 따라온다 · 다른 절 색 칸(공용 .prop-color-field)은 hex 그대로 보임
 * 빨강 기대: c2a861e43 = R1 둘 · R2 둘 빨강(지금 = 두 줄 · hex 보임) · R3 초록(배선은 이미 있음). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function openPage(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  await page.waitForSelector('#page-grid-on', { state: 'attached' });
  await page.evaluate(() => { const e = document.getElementById('page-grid-on'); if (!e.checked) { e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); } });
  return errs;
}
const geo = (page, on, pfx) => page.evaluate(([on, pfx]) => {
  const row = document.getElementById(on).closest('.prop-row'), f = document.getElementById(pfx + '-color').closest('.prop-color-field');
  const r = row.getBoundingClientRect(), fb = f.getBoundingClientRect(), hex = document.getElementById(pfx + '-hex'), al = document.getElementById(pfx + '-alpha');
  return { sameRow: row.contains(f), rightGap: Math.round(r.right - fb.right), hexShown: !!hex && hex.getClientRects().length > 0 && hex.getBoundingClientRect().width > 0,
    alphaShown: !!al && al.getBoundingClientRect().width > 0, fit: f.scrollWidth <= f.clientWidth + 1 && row.scrollWidth <= row.clientWidth + 1 };
}, [on, pfx]);

for (const [on, pfx] of [['page-grid-on', 'page-grid'], ['page-pad-hint-on', 'page-pad-hint']]) {
  test(`305 R1 ${on} — 체크 + 색 칸 한 줄 · 색 칸 = 오른쪽 끝`, async ({ page }) => {
    const errs = await openPage(page);
    const g = await geo(page, on, pfx);
    /* ★기대 바뀜(V · 현빈 12702 layoutguide_v1.4 10b4fc256 · 306-307 L3 16185dd8e 와 같은 근거): #page-grid-on 줄 = 체크 + 색 칸 + «그리드 가이드» 엔드슬롯 단추(#page-grid-opts-btn) → 색 칸 오른쪽 = 줄 끝 − 엔드슬롯 28 · page-pad-hint-on = 엔드슬롯 없음 → 0 그대로 */
    const END_SLOT = on === 'page-grid-on' ? 28 : 0;
    expect([g.sameRow, g.rightGap], JSON.stringify(g)).toEqual([true, END_SLOT]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`305 R2 ${pfx} 색 칸 — hex 안 보임 · % 보임 · 넘침 0`, async ({ page }) => {
    const errs = await openPage(page);
    const g = await geo(page, on, pfx);
    expect({ hex: g.hexShown, alpha: g.alphaShown, fit: g.fit }).toEqual({ hex: false, alpha: true, fit: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('305 R3 숨은 hex 배선 그대로 · 다른 절 색 칸 hex 는 보임', async ({ page }) => {
  const errs = await openPage(page);
  const r = await page.evaluate(() => {
    const hex = document.getElementById('page-grid-hex');
    hex.value = '00FF00'; hex.dispatchEvent(new Event('input', { bubbles: true })); hex.dispatchEvent(new Event('change', { bubbles: true }));
    const sw = document.getElementById('page-grid-color').closest('.prop-color-field').querySelector('.prop-color-swatch');
    /* Page 패널 색 칸 = Layout Guide 둘뿐 → 대조군: 같은 색 칸 사본을 다른 절 .prop-row 에 넣고 hex 가 보이는지(범위 새지 않음) */
    const host = [...document.querySelectorAll('#panel-right .prop-sec-body')].find((b) => !b.querySelector('[data-own="special:Layout Guide"]') && b.getClientRects().length);
    const others = [];
    if (host) { const row = document.createElement('div'); row.className = 'prop-row'; row.appendChild(sw.closest('.prop-color-field').cloneNode(true)); row.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); host.appendChild(row); others.push(row.firstChild); }
    const out = { sw: getComputedStyle(sw).backgroundColor, otherHex: others.map((f) => f.querySelector('.prop-color-hex')?.getBoundingClientRect().width > 0) };
    others.forEach((f) => f.parentElement.remove());
    return out;
  });
  expect(r.sw, '스와치 = hex 색(알파는 % 칸 몫)').toMatch(/^rgba?\(0, 255, 0[,)]/);
  expect(r.otherHex.length, '[전제] 다른 절 색 칸 하나 이상').toBeGreaterThan(0);
  expect(r.otherHex.every(Boolean), '공용 색 칸 hex 무변').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
