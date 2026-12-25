/* cardlist-label-alpha-red-f4 — 0.9.16 카드 목록 Label «Fill (all cards)» 불투명도(%) 빨 먼저(f4 · 현빈 GO 9499 물음 · 지디 · 탑 261225 · 바탕 235a2fc48 + 시험 0f9881a01 · 앱 0)
 *   물음(현빈 9499): 카드리스트 Label Fill(all cards) 색은 먹는데 % 칸(불투명도)이 라벨 칸에 안 먹는 듯
 *   장면 = 새 섹션 + Card List(window.addCardListBlock = Component 드롭다운 «Card List» 줄) · 호스트 고름 = 진짜 클릭 · Label mode 단추 진짜 클릭
 *     → Fill (all cards) 색 코드 칸 #cdl-label-color-hex 에 0068FF + Enter(색 확정) · 라벨 칸 = 카드마다 [data-card-role="label"]
 *   알파 = 라벨 칸 계산 background-color 의 넷째 값(rgb = 1) · 소수 둘째 자리 반올림
 *   R1 % 칸 #cdl-label-color-alpha 에 50 + Enter = 라벨 칸 알파 전부 0.5
 *   R2 R1 뒤 호스트 다시 고름(고름 풀고 진짜 클릭) = 다시 그린 % 칸 값 50
 *   R3 색 견본 진짜 클릭 → 피커 팝업 불투명도 칸에 50 + Enter = 라벨 칸 알파 전부 0.5
 *   R4 R1 뒤 ⌘Z 한 번 = 알파 1 · 칠 #0068ff 그대로(이력 한 칸 · [전제] % 50 이 무언가를 바꿨어야)
 *   R1~R4 = Overlay · Separate 둘 다
 *   K1 [양성대조] 라벨 칸에 알파 0.5 칠을 손으로 심으면 R1 읽개 = 0.5(읽개가 초를 낼 수 있음)
 *   O1 관찰(단언 0 · 지디 ② 공수 근거 · console [관찰] 줄): 눈 #cdl-label-fill-eye aria-disabled·title · 라벨 프레임 직접 고름 → 그 Fill 줄 % 50 이 먹나
 * 안 잰 것: Hidden 모드 · 그라데이션 칠 · 내보내기(PNG·Figma) · 저장→열기. */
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
const alphas = async (page, host) => [...new Set((await labs(page, host)).map((l) => l.a))];

for (const mode of ['overlay', 'separate']) {
  test(`R1 ${mode} · Fill (all cards) % 50 + Enter = 라벨 칸 알파 0.5`, async ({ page }) => {
    const s = await setup(page, mode);
    await pct50(page);
    expect(await alphas(page, s.host), `카드 Label Fill % 50 → 라벨 칸 알파(${mode} · 칸 ${JSON.stringify(await labs(page, s.host))})`).toEqual([0.5]);
    expect(s.errs).toEqual([]);
  });
  test(`R2 ${mode} · % 50 뒤 호스트 다시 고름 = % 칸 50`, async ({ page }) => {
    const s = await setup(page, mode);
    await pct50(page);
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await raf(page);
    await pickHost(page, s.host);
    expect(await page.locator('#cdl-label-color-alpha').inputValue(), `카드 Label Fill % 칸 다시 그린 값(${mode})`).toBe('50');
    expect(s.errs).toEqual([]);
  });
  test(`R3 ${mode} · 색 견본 → 피커 불투명도 50 = 라벨 칸 알파 0.5`, async ({ page }) => {
    const s = await setup(page, mode);
    await clickQ(page, '.prop-color-swatch:has(#cdl-label-color)');
    const op = page.locator('.goya-cp-alpha-input:visible').first();
    expect(await op.count(), '[전제] 피커 팝업 불투명도 칸 보임').toBe(1);
    await op.click(); await op.fill('50'); await op.press('Enter'); await raf(page);
    expect(await alphas(page, s.host), `카드 Label 피커 불투명도 50 → 라벨 칸 알파(${mode})`).toEqual([0.5]);
    expect(s.errs).toEqual([]);
  });
  test(`R4 ${mode} · % 50 뒤 ⌘Z 한 번 = 알파 1 · 칠 #0068ff`, async ({ page }) => {
    const s = await setup(page, mode);
    await pct50(page);
    const l1 = await labs(page, s.host);
    expect(JSON.stringify(l1) !== JSON.stringify(s.l0), `[전제] % 50 이 라벨 칸을 바꿈(알파 안 먹으면 여기서 빨 · 지금 ${JSON.stringify(l1)})`).toBe(true);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
    const l2 = await labs(page, s.host);
    expect({ a: [...new Set(l2.map((l) => l.a))], bg: [...new Set(l2.map((l) => l.bg))] }, `카드 Label % 50 ⌘Z 한 번(${mode})`).toEqual({ a: [1], bg: ['#0068ff'] });
    expect(s.errs).toEqual([]);
  });
  test(`O1 ${mode} · 관찰(단언 0) 눈 단추 · 라벨 프레임 직접 Fill %`, async ({ page }) => {
    const s = await setup(page, mode);
    const eye = await page.evaluate(() => { const e = document.getElementById('cdl-label-fill-eye'); return e ? { ariaDisabled: e.getAttribute('aria-disabled'), disabled: !!e.disabled, title: e.getAttribute('title') } : null; });
    const lab = await page.evaluate((h) => document.getElementById(h).querySelector('[data-card-role="label"]')?.id || null, s.host);
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await raf(page);
    const steps = [];
    for (let i = 0; i < 4 && lab; i++) { await waitStableRect(page, `#${lab}`); const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + 4, y: r.top + r.height / 2 }; }, lab); await page.mouse.click(p.x, p.y, { clickCount: 1 }); await raf(page);
      const af = await page.evaluate(() => (window._activeFrame ? (window._activeFrame.dataset.cardRole || window._activeFrame.id) : null)); steps.push(af); if (af === 'label') break; }
    const panel = await page.evaluate(() => ({ alphas: [...document.querySelectorAll('#panel-right .prop-color-alpha-input')].filter((e) => e.getClientRects().length).map((e) => e.id) }));
    let direct = null;
    const fid = steps[steps.length - 1] === 'label' ? (panel.alphas.find((id) => /^ss-/.test(id)) || null) : null;
    if (fid) { const a = page.locator(`#${fid}`); await a.click(); await a.fill('50'); await a.press('Enter'); await raf(page);
      direct = await page.evaluate((id) => { const e = document.getElementById(id); return { c: getComputedStyle(e).backgroundColor, bg: e.dataset.bg ?? null }; }, lab); }
    console.log(`[관찰] ${mode} ${JSON.stringify({ eye, lab, steps, panelAlphas: panel.alphas, fillAlphaId: fid, labelAfterDirect50: direct })}`);
    expect(s.errs).toEqual([]);
  });
}
test('K1 [양성대조] 라벨 칸에 알파 0.5 칠 손으로 심음 = 읽개 0.5', async ({ page }) => {
  const s = await setup(page, 'overlay');
  await page.evaluate((h) => document.getElementById(h).querySelectorAll('[data-card-role="label"]').forEach((l) => { l.style.background = ''; l.style.backgroundColor = 'rgba(0, 104, 255, 0.5)'; }), s.host);
  expect(await alphas(page, s.host), '[양성대조] 심은 알파 0.5 읽힘').toEqual([0.5]);
  expect(s.errs).toEqual([]);
});
