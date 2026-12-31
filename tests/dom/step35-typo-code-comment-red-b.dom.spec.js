/* step35-typo-code-comment-red-b.dom.spec.js — 35 스텝 우측 패널에 소스 주석 글이 화면 글로 그려짐(탑 261231 · 지디 배정 · 짓는 손 imac-탑-b-빨 · 판정 f8 · 앱 0)
 * 잰 것 = 35 고른 패널(#panel-right) 의 «보이는» 글 마디(getClientRects 있음 · visibility ≠ hidden) — Design·Component 두 탭
 * 기대 = 소스 주석 꼴 글(/* … *\/ · // …) 0 · 박은 글(A 56490ab46 깃발 다 끔 덤프에서 내 눈으로 본 것) «★C7 13320·13073 T1» 든 글 0
 * 장면: ⓐ 판 깃발 그대로(부팅 = 9/9 켬) ⓑ 부팅 → 깃발 다 끔 → 패널 다시 · 덤프(A 56490ab46): ⓐ 0 · ⓑ Design Typography 절(psec-typography-body) div 글 하나
 * ⓐ = 바탕 초 줄(지킴) · ⓑ = A 빨 · 고정 기다림 0(poll) · 고친 손 글·가지 안 봄 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');

const SEEN = '★C7 13320·13073 T1';   // A 56490ab46 끔 덤프 · Design Typography 절 · 글 앞머리 /* ★C7 13320·13073 T1 — 둘째 글 크기(설명 stb-desc-size-number) = …
const CODE = /\/\*|\*\/|(^|\s)\/\/\s/;
const texts = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'); const out = [];
  const w = document.createTreeWalker(P, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); const e = n.parentElement; if (!t || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue;
    out.push({ t, sec: (e.closest('.prop-section[data-sec]') || { getAttribute: () => '' }).getAttribute('data-sec'), eid: (e.closest('[id]') || {}).id || '' }); }
  return out;
});
const settle = (page) => expect.poll(() => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => { const a = document.getElementById('panel-right').innerHTML; requestAnimationFrame(() => res(a === document.getElementById('panel-right').innerHTML && a.length > 0)); }))), { message: '패널 멈춤' }).toBe(true);

for (const off of [false, true]) test(`35 스텝 패널 보이는 글에 소스 주석 0 — ${off ? 'ⓑ 부팅 → 깃발 다 끔 → 패널' : 'ⓐ 판 깃발 그대로'}`, async ({ page }) => {
  test.setTimeout(120000);
  const errs = await openBlock(page, 'addStepBlock()', 'step-block');
  if (off) { await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); window.openPanelForBlock(window.__ccT); }); await settle(page); }
  const bad = [];
  for (const t of ['design', 'component']) {
    const x = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
    if (!(await x.count()) || (await x.isDisabled()) || (await x.getAttribute('aria-disabled')) === 'true') continue;
    if ((await x.getAttribute('aria-selected')) !== 'true') await x.click();
    await expect(x).toHaveAttribute('aria-selected', 'true'); await settle(page);
    const all = await texts(page);
    expect(all.length, `[전제] ${t} 탭 보이는 글 있음`).toBeGreaterThan(0);
    if (t === 'design') expect(await page.locator('#panel-right .prop-section[data-sec="typography"]').count(), '[전제] Design 탭 Typography 절 있음').toBeGreaterThan(0);
    for (const x2 of all) if (CODE.test(x2.t) || x2.t.includes(SEEN)) bad.push(`${t} · ${x2.sec || '-'} · #${x2.eid} · «${x2.t.slice(0, 90)}»`);
  }
  expect(bad, `소스 주석 꼴 보이는 글 ${bad.length}:\n${bad.join('\n')}`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
