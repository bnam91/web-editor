/* rp-fnt1-font-group-labels-en-f4.dom.spec.js — 공용 글꼴 고르개 묶음 이름(지디 · LABEL-DISAMBIG FNT1 · 바탕 train 6754003f8 · 고칠 손 f9 · 앱 0)
 *   R1~R4 글·카드·모달·인용: 목록 묶음 이름(.font-group-label) 한글 0 · «Default»·«Korean» 있음(지금 «기본»·«한글»·«영문»·«시스템»·«설치 폰트»)
 *   R5 최근 쓴 글꼴 있을 때(글 블럭 · 앱 길 _pushRecentFont 와 같은 키 goditor_font_recent) 첫 묶음 = «Recent»(지금 «최근 사용»)
 *   #427 덧(지디 낱말): R6 핀 고정 글꼴 있음 → 묶음 Pinned · Recent · Default · Korean · English · System(+ 설치 폰트 있으면 Installed) · 한글 0
 *                      R7 찾기에 없는 글 침(진짜 키) → 그 줄 «No results»(지금 «결과 없음»)
 *   R8 FNT3 찾기 칸 placeholder «Search fonts…»(지금 «폰트 검색...» · 바탕 train 0c9465ff6)
 *   장면·손 = rp-409-font-default-word-f4 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const DEF = 'Default', DEF_TITLE = 'Block default font';
async function add(page, fn, cls) {
  return page.evaluate(([fn, cls]) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll(`#canvas ${cls}`)); (new Function(fn))(); const b = [...document.querySelectorAll(`#canvas ${cls}`)].find((e) => !pre.has(e));
    window.deselectAll(); window.selectBlock?.(b.id); b.scrollIntoView({ block: 'center' }); return b.id; }, [fn, cls]);
}
const trigOf = (page) => page.evaluate(() => { const s = document.querySelector('#panel-right'); if (!s) return null;   // 모달 Typography 는 data-sec 절 밖(unwrapSection)이라 패널 전체에서 찾음
  const t = [...s.querySelectorAll('[id$="-font-trigger"]')].find((e) => e.getClientRects().length); return t ? t.id : null; });
async function openList(page, trig) { const p = trig.replace(/-font-trigger$/, ''); await page.locator(`#${trig}`).click(); await raf(page);
  await page.waitForFunction((s) => document.querySelectorAll(s).length > 0, `#${p}-font-list .font-item`, { timeout: 5000 }).catch(() => {}); return p; }
const KINDS = { text: { fn: "window.addTextBlock('body')", cls: '.text-block' }, card: { fn: 'window.addCanvasBlock()', cls: '.canvas-block' },
  modal: { fn: 'window.addModalBlock()', cls: '.modal-block' }, quote: { fn: 'window.addQuoteBlock()', cls: '.quote-block' } };
async function scene(page, k, recent, pin) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (recent) => { localStorage.removeItem('goditor_font_pins'); localStorage.removeItem('goditor_font_recent');
    if (recent) { const u = await import('/js/props/prop-text-utils.js'); u._pushRecentFont(u.fontChain('Inter')); }
    if (recent === 'pin') { const u = await import('/js/props/prop-text-utils.js'); localStorage.setItem('goditor_font_pins', JSON.stringify([u.fontChain('Space Grotesk')])); }
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.addSection(); }, recent);
  await add(page, KINDS[k].fn, KINDS[k].cls); await raf(page); await rpTab(page, 'design'); await raf(page);
  let trig = await trigOf(page); if (!trig) { await rpTab(page, 'component'); await raf(page); trig = await trigOf(page); } expect(trig, `[전제] ${k} Typography 글꼴 고르개`).toBeTruthy();
  const p = await openList(page, trig);
  const g = await page.evaluate((p) => [...document.querySelectorAll(`#${p}-font-list .font-group-label`)].map((e) => e.textContent.trim()), p);
  return { errs, g, p };
}
const RN = { text: 1, card: 2, modal: 3, quote: 4 };
for (const k of Object.keys(KINDS)) {
  test(`R${RN[k]} ${k} 글꼴 고르개 묶음 이름 영어(Default · Korean · 한글 0)`, async ({ page }) => {
    const { errs, g } = await scene(page, k, false);
    console.log(`[R${RN[k]}]`, JSON.stringify(g));
    expect(g.length, `[전제] ${k} 묶음 이름 ≥ 3`).toBeGreaterThanOrEqual(3);
    expect({ ko: g.filter((t) => /[\uac00-\ud7a3]/.test(t)), Default: g.includes('Default'), Korean: g.includes('Korean') }, `R${RN[k]} ★${k} 묶음 이름`).toEqual({ ko: [], Default: true, Korean: true });
    expect(errs).toEqual([]);
  });
}
test('R5 최근 쓴 글꼴 있음 → 첫 묶음 «Recent»', async ({ page }) => {
  const { errs, g } = await scene(page, 'text', true);
  console.log('[R5]', JSON.stringify(g));
  expect(g.length, '[전제] 최근 묶음 + 고정 묶음').toBeGreaterThanOrEqual(4);
  expect(g[0], 'R5 ★최근 묶음 이름').toBe('Recent');
  expect(errs).toEqual([]);
});

test('R6 #427 핀 고정 있음 → 묶음 Pinned · English · System(· Installed) 영어 · 한글 0', async ({ page }) => {
  const { errs, g } = await scene(page, 'text', 'pin');
  console.log('[R6]', JSON.stringify(g));
  expect(g.length, '[전제] 핀·최근·고정 묶음').toBeGreaterThanOrEqual(5);
  const want = ['Pinned', 'Recent', 'Default', 'Korean', 'English', 'System'];
  expect({ ko: g.filter((t) => /[\uac00-\ud7a3]/.test(t)), miss: want.filter((w) => !g.includes(w)), extra: g.filter((t) => ![...want, 'Installed'].includes(t)) }, 'R6 ★묶음 이름(#427 낱말)').toEqual({ ko: [], miss: [], extra: [] });
  expect(errs).toEqual([]);
});
test('R7 #427 찾기에 없는 글 → «No results»', async ({ page }) => {
  const { errs, p } = await scene(page, 'text', false);
  await page.locator(`#${p}-font-search`).click(); await page.keyboard.type('zzqxnofont'); await raf(page);
  const g = await page.evaluate((p) => [...document.querySelectorAll(`#${p}-font-list .font-group-label`)].map((e) => e.textContent.trim()), p);
  const items = await page.evaluate((p) => document.querySelectorAll(`#${p}-font-list .font-item`).length, p);
  console.log('[R7]', JSON.stringify({ g, items }));
  expect(items, '[전제] 찾은 글꼴 0').toBe(0);
  expect(g, 'R7 ★찾기 없음 줄').toEqual(['No results']);
  expect(errs).toEqual([]);
});
test('R8 FNT3 글꼴 찾기 칸 placeholder = «Search fonts…»', async ({ page }) => {
  const { errs, p } = await scene(page, 'text', false);
  const ph = await page.evaluate((p) => document.getElementById(`${p}-font-search`)?.getAttribute('placeholder') ?? null, p);
  console.log('[R8]', JSON.stringify(ph));
  expect(ph, '[전제] 찾기 칸 있음').not.toBeNull();
  expect(ph, 'R8 ★찾기 칸 placeholder(LABEL-DISAMBIG FNT3)').toBe('Search fonts…');
  expect(errs).toEqual([]);
});
