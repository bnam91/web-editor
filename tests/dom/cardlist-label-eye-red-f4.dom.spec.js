/* cardlist-label-eye-red-f4 — 0.9.16 카드 목록 Label «Fill (all cards)» 줄 눈 = 라벨 바탕 칠 숨김(Figma 꼴) 빨 먼저(f4 · 현빈 GO · 지디 ㈎ · 탑 261225 · 판 b4591f056 = 9e790d988 + 5863b5656 · 앱 0)
 *   뜻(지디 ㈎): 눈 = 라벨 칸 «바탕 칠»만 숨김 · 라벨 글 보임 · 기존 Label mode «Hidden»(data-card-label-hide) 과 따로 놂
 *   장면 = cardlist-label-alpha-red-f4 setup 그대로(새 섹션 + Card List · 호스트 진짜 클릭 · Label mode 단추 진짜 클릭 · #cdl-label-color-hex 0068FF + Enter)
 *   눈 = #cdl-label-fill-eye 진짜 클릭 · 바탕 = 라벨 칸 [data-card-role="label"] 계산 background-color 알파(none/transparent = 0)
 *   글 = 라벨 칸 안 .text-block: checkVisibility(opacity·visibility) · 계산 color · 글자(눈 앞과 같아야)
 *   E1 눈 누름 = 모든 라벨 바탕 알파 0 · 글 그대로 보임 · data-card-label-hide 안 켜짐   (실패 글에 눈 aria-disabled·title 실음 = «막힘» 읽기)
 *   E2 다시 누름 = 바탕 #0068ff 알파 1
 *   E3 % 50(#cdl-label-color-alpha) 둔 채 눈 끔 → 켬 = 알파 0.5
 *   E4 숨김 둔 채 저장→다시 열기(serializeProject → applyProjectData) = 알파 0 유지
 *   E5 숨김 뒤 ⌘Z 한 번 = 알파 1 · ⇧⌘Z = 알파 0
 *   E6 숨김 뒤 exportHTMLFile → 내려받은 HTML 을 따로 연 페이지 = 라벨 바탕 알파 0 · 글 보임
 *   E7a 눈 끔 → Hidden 켬 → 원래 모드 = 여전히 알파 0 · E7b(지키기) Hidden 켬 → 원래 모드(눈 손 0) = 알파 1
 *   [전제] E2~E7a = E1 숨김이 먼저 일어나야(지금 판은 거기서 빨)
 *   K1 [양성대조] 라벨 바탕을 손으로 transparent 로 심으면 읽개 = 알파 0 · 글 보임
 *   O1 관찰(단언 0 · console [관찰]) 옛 저장본(칠 숨김 키 없음 = 이 장면 그대로) 다시 열기 = 바탕 보임
 * 안 잰 것: PNG 픽셀 · Figma 내보내기 · 그라데이션 칠 · 카드 하나만 고름. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const fs = require('fs');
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
const setupT = async (page, mode) => { const s = await setup(page, mode); s.t0 = (await look(page, s.host)).map((l) => l.text); expect(s.t0.every((t) => t && t.vis && t.s), `[전제] 라벨 글 보임 ${JSON.stringify(s.t0)}`).toBe(true); return s; };
const LAB_JS = (root) => [...root.querySelectorAll('[data-card-role="label"]')].map((l) => { const c = getComputedStyle(l).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); const p = m ? m[1].split(',').map((x) => x.trim()) : [];
  const a = c === 'transparent' || c === 'none' ? 0 : p.length === 4 ? Math.round(+p[3] * 100) / 100 : p.length === 3 ? 1 : null;
  const t = l.querySelector('.text-block'); const tc = t ? getComputedStyle(t) : null;
  return { a, bg: (l.dataset.bg || '').toLowerCase(), c, text: t ? { vis: t.checkVisibility({ opacityProperty: true, visibilityProperty: true }), color: tc.color, s: (t.textContent || '').trim() } : null }; });
const look = (page, host) => page.evaluate(({ h, f }) => (0, eval)(`(${f})`)(document.getElementById(h)), { h: host, f: LAB_JS.toString() });
const as = (L) => [...new Set(L.map((l) => l.a))];
const texts = (L) => L.map((l) => l.text);
const eyeState = (page) => page.evaluate(() => { const e = document.getElementById('cdl-label-fill-eye'); return e ? { ariaDisabled: e.getAttribute('aria-disabled'), title: e.getAttribute('title'), pressed: e.getAttribute('aria-pressed') } : null; });
const hideKey = (page, host) => page.evaluate((h) => document.getElementById(h).dataset.cardLabelHide || null, host);
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await raf(page); };
async function eye(page) { if (!(await visible(page, '#cdl-label-fill-eye'))) await rpTab(page, 'component'); await clickQ(page, '#cdl-label-fill-eye'); }
async function hideFill(page, s, mode) {   // E1 길 + [전제] 숨김 일어남
  const e0 = await eyeState(page);
  await eye(page);
  const L = await look(page, s.host);
  expect(as(L), `[전제] 눈 누름 = 라벨 바탕 숨김(${mode} · 눈 ${JSON.stringify(e0)} · 칸 ${JSON.stringify(L.map((l) => l.c))})`).toEqual([0]);
  return L;
}

for (const mode of ['overlay', 'separate']) {
  test(`E1 ${mode} · 눈 누름 = 라벨 바탕 투명 · 글 그대로 · Hidden 안 켜짐`, async ({ page }) => {
    const s = await setupT(page, mode);
    const e0 = await eyeState(page);
    await eye(page);
    const L = await look(page, s.host);
    expect({ a: as(L), text: texts(L), hide: await hideKey(page, s.host) }, `카드 Label Fill 눈 누름(${mode} · 눈 ${JSON.stringify(e0)})`).toEqual({ a: [0], text: s.t0, hide: null });
    expect(s.errs).toEqual([]);
  });
  test(`E2 ${mode} · 눈 다시 누름 = 바탕 #0068ff 돌아옴`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await eye(page);
    const L = await look(page, s.host);
    expect({ a: as(L), bg: [...new Set(L.map((l) => l.bg))], text: texts(L) }, `카드 Label Fill 눈 다시 누름(${mode})`).toEqual({ a: [1], bg: ['#0068ff'], text: s.t0 });
    expect(s.errs).toEqual([]);
  });
  test(`E3 ${mode} · % 50 둔 채 눈 끔→켬 = 알파 0.5`, async ({ page }) => {
    const s = await setupT(page, mode);
    await pct50(page);
    expect(as(await look(page, s.host)), '[전제] % 50 = 알파 0.5(9e790d988 고침)').toEqual([0.5]);
    await hideFill(page, s, mode);
    await eye(page);
    expect(as(await look(page, s.host)), `카드 Label % 50 눈 끔→켬 알파(${mode})`).toEqual([0.5]);
    expect(s.errs).toEqual([]);
  });
  test(`E4 ${mode} · 숨김 둔 채 저장→다시 열기 = 숨김 유지`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await raf(page);
    const L = await look(page, s.host);
    expect({ n: L.length, a: as(L), text: texts(L) }, `카드 Label Fill 숨김 다시 열기(${mode})`).toEqual({ n: s.l0.length, a: [0], text: s.t0 });
    expect(s.errs).toEqual([]);
  });
  test(`E5 ${mode} · 숨김 뒤 ⌘Z = 보임 · ⇧⌘Z = 숨김`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await key(page, 'Meta+z'); const u = as(await look(page, s.host));
    await key(page, 'Meta+Shift+z'); const r = as(await look(page, s.host));
    expect({ undo: u, redo: r }, `카드 Label Fill 숨김 ⌘Z·⇧⌘Z(${mode})`).toEqual({ undo: [1], redo: [0] });
    expect(s.errs).toEqual([]);
  });
  test(`E6 ${mode} · 숨김 뒤 HTML 내보내기 = 바탕 투명`, async ({ page, context }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
    const html = fs.readFileSync(await dh.path(), 'utf8');
    const xp = await context.newPage();
    await xp.route('**/*', (rq) => { const u = rq.request().url(); if (u === 'http://clx.test/export.html') return rq.fulfill({ contentType: 'text/html', body: html }); if (u.startsWith('data:') || u.startsWith('blob:')) return rq.continue(); return rq.abort(); });
    await xp.goto('http://clx.test/export.html');
    const L = await xp.evaluate((f) => (0, eval)(`(${f})`)(document), LAB_JS.toString());
    expect(L.length, '[전제] 내보낸 HTML 라벨 칸 수 = 라이브').toBe(s.l0.length);
    expect({ a: as(L), textVis: [...new Set(L.map((l) => l.text?.vis))] }, `카드 Label Fill 숨김 HTML 내보내기(${mode})`).toEqual({ a: [0], textVis: [true] });
    expect(s.errs).toEqual([]);
  });
  test(`E7a ${mode} · 눈 끔 → Hidden 켬 → 원래 모드 = 여전히 칠 숨김`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await clickQ(page, '[data-cdl="label:mode"][data-mode="hide"]');
    expect(await hideKey(page, s.host), '[전제] Hidden 켬').toBe('true');
    await clickQ(page, `[data-cdl="label:mode"][data-mode="${mode}"]`);
    expect(await hideKey(page, s.host), '[전제] Hidden 끔').toBe(null);
    expect(as(await look(page, s.host)), `카드 Label 눈 끔 → Hidden 켬·끔 뒤 바탕(${mode})`).toEqual([0]);
    expect(s.errs).toEqual([]);
  });
  test(`E7b ${mode} · [지키기] Hidden 켬 → 원래 모드(눈 손 0) = 바탕 그대로`, async ({ page }) => {
    const s = await setupT(page, mode);
    await clickQ(page, '[data-cdl="label:mode"][data-mode="hide"]');
    expect(await hideKey(page, s.host), '[전제] Hidden 켬').toBe('true');
    await clickQ(page, `[data-cdl="label:mode"][data-mode="${mode}"]`);
    expect({ a: as(await look(page, s.host)), hide: await hideKey(page, s.host) }, `카드 Label Hidden 켬·끔 뒤 바탕(${mode})`).toEqual({ a: [1], hide: null });
    expect(s.errs).toEqual([]);
  });
}
test('K1 [양성대조] 라벨 바탕 손으로 transparent = 읽개 알파 0 · 글 보임', async ({ page }) => {
  const s = await setupT(page, 'overlay');
  await page.evaluate((h) => document.getElementById(h).querySelectorAll('[data-card-role="label"]').forEach((l) => { l.style.background = ''; l.style.backgroundColor = 'transparent'; }), s.host);
  const L = await look(page, s.host);
  expect({ a: as(L), text: texts(L) }, '[양성대조] 심은 투명 바탕 읽힘').toEqual({ a: [0], text: s.t0 });
  console.log(`[관찰] K1 눈 ${JSON.stringify(await eyeState(page))}`);
  expect(s.errs).toEqual([]);
});
test('O1 관찰(단언 0) 옛 저장본 다시 열기 = 바탕 보임', async ({ page }) => {
  const s = await setupT(page, 'overlay');
  const keys = await page.evaluate((h) => Object.keys(document.getElementById(h).dataset).filter((k) => /hide|eye|fillHid|bgHid/i.test(k)), s.host);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await raf(page);
  console.log(`[관찰] O1 ${JSON.stringify({ hideLikeKeys: keys, a: as(await look(page, s.host)) })}`);
  expect(s.errs).toEqual([]);
});
