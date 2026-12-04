/* text-width-stale-376 — 0.9.14_t10 376 TEXT-PANEL-WIDTH-STALE-OVERFLOW-01(지디 261203 · 375 ③ 곁)
 *   일반 텍스트(프레임) 패널 Width 는 저장값 data-width 를 먼저 읽는다(js/props/prop-text.js currentW) →
 *   행보다 넓은 옛 저장값(예 870 · 그리는 폭 = 부모 내용 폭 · .frame-block max-width:100%)이면 손잡이·패널을 손대기 전까지 패널 ≠ 화면.
 * 고침 꼴 = 375 ③: 읽기만 그리는 폭 · 저장값 덮기는 손댈 때만 · 새 키 0.
 * S1 ★넘친 옛 저장값 문서를 열고(직렬화 → 다시 그림 → rebindAll) 블럭을 «누르기만» → 패널 Width = 프레임 offsetWidth
 * S2 ★같은 상태에서 저장값 무변 — data-width · style.width 그대로(열기·고르기만으로 안 씀)
 * S3 양성대조 — 행 안에 맞는 저장값(400) 문서 → 패널 = 400 = 그리는 폭(고치기 전·뒤 초록)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
/* 지디 규칙 261204(×20 · 12248 G1 교훈) — 빨강 난 그 판에 남길 뿌리 로그: 누름마다 e.target · elementFromPoint · 고른 id · 포커스 */
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { window.__clkLog = []; const id = (e) => (e && (e.id || (e.className && String(e.className).split(' ')[0]) || e.tagName)) || null;
  ['pointerdown', 'click'].forEach((t) => document.addEventListener(t, (e) => { window.__clkLog.push({ t, x: e.clientX, y: e.clientY, target: id(e.target), efp: id(document.elementFromPoint(e.clientX, e.clientY)),
    picked: [...document.querySelectorAll('#canvas .selected')].map((s) => s.id), focus: id(document.activeElement) }); }, true)); }); });
test.afterEach(async ({ page }, ti) => { if (ti.status === ti.expectedStatus) return; const log = await page.evaluate(() => window.__clkLog || null).catch((e) => 'page gone ' + e.message);
  console.log('CLKLOG', ti.title, 'repeat', ti.repeatEachIndex, JSON.stringify(log)); await ti.attach('clk-log', { body: JSON.stringify(log, null, 1), contentType: 'application/json' }); });
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 장면 = 흐름 본문 글 하나 · 프레임에 저장값(extra = 부모 내용 폭 + extra · 또는 abs 고정 px)을 박고 «문서 열기» 꼴(innerHTML 왕복 + rebindAll)로 다시 그린다 */
async function scene(page, { extra = null, abs = null }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ([extra, abs]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    window.deselectAll(); window.selectSection(sec);
    const before = new Set([...inner.children]); window.addTextBlock('body');
    const u = [...inner.children].find((x) => !before.has(x)); const tf = u.matches('.frame-block[data-text-frame]') ? u : u.querySelector('.frame-block[data-text-frame]');
    const par = tf.parentElement, cs = getComputedStyle(par), cap = Math.round(par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    const w = abs ?? (cap + extra);
    tf.style.width = w + 'px'; tf.dataset.width = String(w);
    const tfId = tf.id, tbId = tf.querySelector('.text-block').id;
    window.deselectAll();
    c.innerHTML = c.innerHTML; window.rebindAll?.(); window.clearHistory?.();   // 문서 열기 꼴 — 저장된 DOM 그대로 다시 그림
    return { tf: tfId, tb: tbId, w, cap };
  }, [extra, abs]);
  await waitZoomSettled(page, 100);
  return { errs, ...r };
}
/* 블럭 «누르기만» — 진짜 클릭(손잡이·패널 안 건드림) */
async function clickBlock(page, tbId) {
  const p = await page.evaluate((id) => { const q = document.getElementById(id).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, tbId);
  await page.mouse.click(p[0], p[1]); await raf(page);
}
const read = (page, tfId) => page.evaluate((id) => { const e = document.getElementById(id), n = document.getElementById('txt-width-number');
  return { drawn: e.offsetWidth, ds: e.dataset.width ?? null, style: e.style.width, panel: n ? Number(n.value) : null }; }, tfId);

test('S1 넘친 옛 저장값 문서 → 고르기만 → 패널 Width = 그리는 폭', async ({ page }) => {
  const s = await scene(page, { extra: 300 });
  await clickBlock(page, s.tb);
  const r = await read(page, s.tf);
  expect(r.drawn, '[전제] 그리는 폭 = 부모 내용 폭(max-width:100%)').toBe(s.cap);
  expect(r.panel, `★패널 Width(${r.panel}) = 그리는 폭(${r.drawn}) · 저장값 ${s.w} 아님`).toBe(r.drawn);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('S2 넘친 옛 저장값 문서 → 열기·고르기만으로 저장값 무변', async ({ page }) => {
  const s = await scene(page, { extra: 300 });
  await clickBlock(page, s.tb);
  const r = await read(page, s.tf);
  expect(r.panel, '[전제] 패널 열림').not.toBeNull();
  expect({ ds: r.ds, style: r.style }, `★저장값 ${s.w} 그대로`).toEqual({ ds: String(s.w), style: s.w + 'px' });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('S3 양성대조 — 행 안에 맞는 저장값(400) → 패널 = 400 = 그리는 폭', async ({ page }) => {
  const s = await scene(page, { abs: 400 });
  await clickBlock(page, s.tb);
  const r = await read(page, s.tf);
  expect({ drawn: r.drawn, panel: r.panel, ds: r.ds }, '★맞는 저장값 = 그대로').toEqual({ drawn: 400, panel: 400, ds: '400' });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* S4·S5(지디 261203 · 인텔 r376diag 실측) — 넘친 옛 저장값(행+300) 문서에서 «진짜 키»로 화면 폭을 치고 Enter → 씀 · ⌘Z 한 칸
 *   옛 S4·S5(fill → Enter)는 진짜 키 길을 안 탔다(fill 은 키 없이 값만 넣어 타이핑 유예 가드를 안 거침) → 고치기 전에도 초록 = 무효.
 *   실측(9905530b1 · a1e5093d2 · 42cbe9e0a): 칸 누름 → 7·9·6 키 → Enter = data-width 1096 그대로 · pushHistory 0 · undo 무변.
 *   걸음 = 블럭 누름 → 칸 누름(전체 선택) → keyboard.type(화면 폭) → Enter → 저장·칸·그림 = 화면 폭 · 이력 1 · undo 한 번 = 옛 저장값 */
const keyWidth = async (page, s, boxId, hitId) => {
  await clickBlock(page, hitId);
  const a = await read(page, boxId);
  expect({ ds: a.ds, panel: a.panel }, '[전제] 저장값 넘침 · 패널 = 화면(375 ③·376)').toEqual({ ds: String(s.w), panel: a.drawn });
  await page.evaluate(() => { window.__pH = 0; const f = window.pushHistory; window.pushHistory = function () { window.__pH++; return f.apply(this, arguments); }; });
  await page.locator('#txt-width-number').click(); await raf(page);
  await page.keyboard.type(String(a.drawn)); await page.keyboard.press('Enter'); await raf(page);
  const b = await read(page, boxId);
  expect({ ds: b.ds, style: b.style, panel: b.panel, drawn: b.drawn }, `★진짜 키 ${a.drawn} + Enter → 저장값 = 친 수 = 화면`).toEqual({ ds: String(a.drawn), style: a.drawn + 'px', panel: a.drawn, drawn: a.drawn });
  expect(await page.evaluate(() => window.__pH), '★Enter 한 번 = 이력 한 칸').toBe(1);
  await page.evaluate(() => window.undo()); await raf(page);
  const c = await read(page, boxId);
  expect({ ds: c.ds, style: c.style }, `★⌘Z 한 번 = 옛 저장값 ${s.w}`).toEqual({ ds: String(s.w), style: s.w + 'px' });
};

test('S4 넘친 옛 저장값 위에 진짜 키로 화면 폭 + Enter → data-width = 화면 폭 · ⌘Z 한 칸', async ({ page }) => {
  const s = await scene(page, { extra: 300 });
  await keyWidth(page, s, s.tf, s.tb);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('S5 아이콘 텍스트 넘친 옛 저장값 위에 진짜 키로 화면 폭 + Enter → data-width = 화면 폭 · ⌘Z 한 칸', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    window.deselectAll(); window.selectSection(sec); window.addIconTextBlock();
    const itb = inner.querySelector('.icon-text-block'), par = itb.parentElement, cs = getComputedStyle(par);
    const w = Math.round(par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) + 300;
    itb.style.width = w + 'px'; itb.dataset.width = String(w); const id = itb.id;
    window.deselectAll(); c.innerHTML = c.innerHTML; window.rebindAll?.(); window.clearHistory?.();   // 문서 열기 꼴
    return { id, w };
  });
  await waitZoomSettled(page, 100);
  await keyWidth(page, s, s.id, s.id);
  expect(errs, errs.join(' | ')).toEqual([]);
});
