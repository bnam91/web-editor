/* fp-new-grid-btn.dom.spec.js — 현빈 12668 «버튼을 넣어달라고»(지디 열차 안 · 2026-12-06)
 *   하단 플로팅 툴바 옛 「그리드」 단추(#fp-grid-btn · addGridBlock) 바로 옆, 같은 무리에 「새 그리드」 단추(#fp-newgrid-btn · addFrameGrid).
 *   N0 자리·꼴 — 옛 단추 바로 다음 · 같은 클래스·크기·색 · 툴팁 「그리드(새)」 · 옛 단추 그대로(id·onclick·title)
 *   N1 ★진짜 클릭(mouse.click 좌표 · 누르기 직전 elementFromPoint) — 고른 섹션에 새 그리드(data-layout=grid) 1 · 옛 grid-block 0 · ⌘Z 한 번에 0
 *   N2 섹션 안 골랐으면 옛 단추와 같은 안내(툴바 흔듦 fp-shake + 같은 토스트 글) · 아무것도 안 생김
 * ⛔앱을 «안» 띄운다(_root-harness bootApp — 헤드리스 크로미움).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { clickAt } = require('./_click-at.js');

const NEW = '#fp-newgrid-btn';
const count = (page) => page.evaluate(() => ({
  fg: document.querySelectorAll('#canvas [data-layout="grid"]').length,
  gb: document.querySelectorAll('#canvas .grid-block').length,
  sec: document.querySelectorAll('#canvas .section-block').length,
}));
async function realClick(page, sel) {
  const r = await waitStableRect(page, sel);
  return clickAt(page, r.cx, r.cy, { sel: `${sel}, ${sel} *` }, { label: sel });
}

test('N0 옛 그리드 단추 바로 옆 · 같은 꼴 · 툴팁 「그리드(새)」 · 옛 단추 그대로', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(() => {
    const g = document.getElementById('fp-grid-btn'), n = document.getElementById('fp-newgrid-btn');
    const box = (e) => e && (({ width, height }) => ({ w: Math.round(width), h: Math.round(height) }))(e.getBoundingClientRect());
    const cs = (e) => e && (({ color, backgroundColor, padding, borderRadius }) => ({ color, backgroundColor, padding, borderRadius }))(getComputedStyle(e));
    return { has: !!n, next: g?.nextElementSibling === n, cls: n?.className, title: n?.getAttribute('title'), gb: box(g), nb: box(n), gs: cs(g), ns: cs(n),
      old: { title: g?.getAttribute('title'), onclick: g?.getAttribute('onclick') } };
  });
  expect(r.has, '★새 그리드 단추가 있다').toBe(true);
  expect(r.next, '옛 그리드 단추 바로 다음(같은 무리)').toBe(true);
  expect(r.cls).toBe('fp-btn');
  expect(r.title, '툴팁으로 옛 단추와 가른다').toBe('그리드(새)');
  expect(r.nb, '옛 단추와 같은 크기').toEqual(r.gb);
  expect(r.ns, '옛 단추와 같은 색·여백·모서리').toEqual(r.gs);
  expect(r.old, '옛 단추 그대로').toEqual({ title: 'Grid 추가', onclick: 'addGridBlock()' });
});

/* ★찾개 바뀜(C7c 합친 머리 · 네갭 읽기 · 대성): C7c 235 _paintShortcutTips(js/settings/settings-store.js:209) 가 새 섹션 단추 title 을 «새 섹션 추가  ⇧…»(단축키 덧) 로 바꿈 → [title="새 섹션 추가"] 못 찾음
   → C7c 다른 툴바 시험 꼴(corrupt-open.dom.spec.js:8 · load-input-gate-363 · gap-height-label-t13g02) onclick 찾개 · 같은 단추(index.html data-sc="addSection") · 누름 점·단언 그대로 */
const ADD_SEC = '.fp-btn.primary[onclick="addSection()"]';
test('N1 ★진짜 클릭 → 고른 섹션에 새 그리드 1 · ⌘Z 한 번에 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await bootApp(page);
  await realClick(page, ADD_SEC);
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  const c0 = await count(page);
  const hit = await realClick(page, NEW);
  await expect.poll(() => count(page).then(c => c.fg), `맞힌 요소 ${hit.hit}`).toBe(c0.fg + 1);
  const c1 = await count(page);
  expect(c1.gb, '옛 grid-block 은 안 생긴다').toBe(c0.gb);
  const inSec = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'); return !!h?.closest('.section-block'); });
  expect(inSec, '고른 섹션 안').toBe(true);
  await page.evaluate(() => window.deselectAll?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => count(page)).toEqual(c0);
});

test('N2 섹션 안 골랐으면 옛 단추와 같은 안내 · 아무것도 안 생김', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await bootApp(page);
  await realClick(page, ADD_SEC);
  await page.evaluate(() => { window.deselectAll?.(); window._activeFrame = null; });
  expect(await page.evaluate(() => !!window.getSelectedSection?.()), '★전제: 고른 섹션 없음').toBe(false);
  const probe = (sel) => page.evaluate(async (sel) => {
    const fp = document.getElementById('floating-panel'); const t = () => document.getElementById('editor-toast');
    fp.classList.remove('fp-shake'); if (t()) { t().textContent = ''; t().classList.remove('show'); }
    let shook = false; const mo = new MutationObserver(() => { if (fp.classList.contains('fp-shake')) shook = true; });
    mo.observe(fp, { attributes: true, attributeFilter: ['class'] });
    window.__probe = () => { mo.disconnect(); return { shook, toast: t()?.textContent || '', show: !!t()?.classList.contains('show') }; };
  }, sel);
  const c0 = await count(page);
  await probe('old'); await realClick(page, '#fp-grid-btn');
  await expect.poll(() => page.evaluate(() => document.getElementById('editor-toast')?.classList.contains('show') || false)).toBe(true);
  const old = await page.evaluate(() => window.__probe());
  await probe('new'); await realClick(page, NEW);
  await expect.poll(() => page.evaluate(() => document.getElementById('editor-toast')?.classList.contains('show') || false)).toBe(true);
  const neu = await page.evaluate(() => window.__probe());
  expect(old.shook && old.toast.length > 0, `★전제: 옛 단추는 안내한다 ${JSON.stringify(old)}`).toBe(true);
  expect(neu, '새 단추 = 옛 단추와 같은 안내').toEqual(old);
  expect(await count(page), '아무것도 안 생김').toEqual(c0);
});
