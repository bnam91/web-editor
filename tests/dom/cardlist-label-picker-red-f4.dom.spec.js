/* cardlist-label-picker-red-f4 — 카드 목록 Label «Fill (all cards)» 색 견본 → 피커 빨 먼저(f4 · 지디 GO · 탑 261226 · 앱 0)
 *   원문(미카사3 실앱 9e790d988): 라벨 Fill 스와치 누름 → 피커 안 뜸 + «Uncaught TypeError: Cannot read properties of null (reading 'a')» 누른 수만큼
 *   장면 = cardlist-label-alpha-red-f4 setup 그대로(새 섹션 + Card List · 호스트 진짜 클릭 · Label mode 단추 · #cdl-label-color-hex 0068FF + Enter)
 *   P1 Overlay·Separate × (% 100 · % 50): 스와치 .prop-color-swatch:has(#cdl-label-color) 진짜 클릭
 *     ① 페이지 안 색 피커 뜸 = 보이는 .goya-cp-alpha-input 있음 · 누른 뒤 pageerror 0
 *     ② 피커 알파 칸 값 = 지금 패널 % 칸(#cdl-label-color-alpha) 값
 *     ③ 실패 글에 «누르기 직전» 라벨 색 값 문자열 박제: 라벨 dataset.bg · style.backgroundColor · style.background · 계산 background-color · 패널 hex/%/color 칸 값
 *   ★지킴 줄(지디 261226): 바탕 235a2fc48 빨 2 = % 50 칸 옛 «% 안 먹음» 탓 · 피커 결함 아님 · 실앱 9e790d988 TypeError reading 'a' 2회는 하네스 재현 0 · 까닭 모름
 * 안 잰 것: 피커 안에서 색 고르기 · 그라데이션 칸 · 여러 번 누름. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const visible = (page, q) => page.evaluate((q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0; }, q);
const clickQ = async (page, q) => { const p = await page.evaluate((q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, q);
  expect(p, `[전제] 보이는 ${q}`).toBeTruthy(); await page.mouse.click(p.x, p.y); await raf(page); };
const labs = (page, host) => page.evaluate((h) => [...document.getElementById(h).querySelectorAll('[data-card-role="label"]')].map((l) => { const c = getComputedStyle(l).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); const p = m ? m[1].split(',').map((x) => x.trim()) : [];
  return { a: p.length === 4 ? Math.round(+p[3] * 100) / 100 : p.length === 3 ? 1 : null, bg: (l.dataset.bg || '').toLowerCase(), c }; }), host);

async function pickHost(page, host) {
  await waitStableRect(page, `#${host}`);
  const p = await page.evaluate((h) => { const r = document.getElementById(h).getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const e = document.elementFromPoint(x, y); return { x, y, inside: !!e && document.getElementById(h).contains(e) }; }, host);
  expect(p.inside, '[전제] 누를 점 = 카드 목록 안').toBe(true);
  await page.mouse.click(p.x, p.y); await raf(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h, host), '[전제] 첫 클릭 = 카드 목록 호스트').toBe(true);
  if (!(await visible(page, '[data-cdl="label:mode"]'))) await rpTab(page, 'component');
  expect(await visible(page, '[data-cdl="label:mode"]'), '[전제] Card 절 Label mode 단추 보임').toBe(true);
}
async function setup(page, mode) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const before = new Set([...document.querySelectorAll('.frame-block')].map((f) => f.id));
    window.addCardListBlock();
    const h = [...document.querySelectorAll('.frame-block')].find((f) => !before.has(f.id) && window.isCardListHost?.(f));
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return h ? h.id : null;
  });
  expect(host, '[전제] 카드 목록 호스트').toBeTruthy();
  await pickHost(page, host);
  await clickQ(page, `[data-cdl="label:mode"][data-mode="${mode}"]`);
  expect(await page.evaluate((h) => { const H = document.getElementById(h); return H.dataset.cardLabelHide !== 'true' && String(H.dataset.cardLabelPos || '').startsWith('overlay-'); }, host), `[전제] Label mode ${mode}`).toBe(mode === 'overlay');
  const hex = page.locator('#cdl-label-color-hex'); await hex.fill('0068FF'); await hex.press('Enter'); await raf(page);
  const l0 = await labs(page, host);
  expect({ n: l0.length > 0, bg: [...new Set(l0.map((l) => l.bg))], a: [...new Set(l0.map((l) => l.a))] }, '[전제] 라벨 칸 칠 #0068ff · 알파 1').toEqual({ n: true, bg: ['#0068ff'], a: [1] });
  return { errs, host, l0 };
}
const pct50 = async (page) => { const a = page.locator('#cdl-label-color-alpha'); await a.click(); await a.fill('50'); await a.press('Enter'); await raf(page); };
const before = (page, host) => page.evaluate((h) => { const l = document.getElementById(h).querySelector('[data-card-role="label"]'); const v = (id) => document.getElementById(id)?.value ?? null;
  return { ds: l.dataset.bg ?? null, sBgc: l.style.backgroundColor || '', sBg: l.style.background || '', cBg: getComputedStyle(l).backgroundColor, hex: v('cdl-label-color-hex'), pct: v('cdl-label-color-alpha'), color: v('cdl-label-color') }; }, host);
for (const mode of ['overlay', 'separate']) {
  for (const pct of [100, 50]) {
    test(`P1 ${mode} % ${pct} · 라벨 Fill 스와치 = 피커 뜸 · 알파 = % · 오류 0`, async ({ page }) => {
      const s = await setup(page, mode);
      if (pct === 50) { await pct50(page); }
      const pre = await before(page, s.host);
      expect(pre.pct, `[전제] 패널 % = ${pct}`).toBe(String(pct));
      const e0 = s.errs.length;
      await clickQ(page, '.prop-color-swatch:has(#cdl-label-color)');
      const op = page.locator('.goya-cp-alpha-input:visible');
      const shown = await op.count();
      const pa = shown ? await op.first().inputValue() : null;
      expect({ shown: shown > 0, alpha: pa, errs: s.errs.slice(e0) }, `카드 Label Fill 스와치 피커(${mode} · % ${pct} · 누르기 직전 ${JSON.stringify(pre)})`).toEqual({ shown: true, alpha: String(pct), errs: [] });
    });
  }
}
