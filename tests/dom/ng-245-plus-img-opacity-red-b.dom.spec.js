/* ng-245-plus-img-opacity-red-b.dom.spec.js — #245 결함 의심(샤샤 · 앱에서 아직 안 잼) 빨 먼저 · 탑-b 261221 · imac-탑-b-빨 · 앱 0 · 바탕 5ee559271 · 꼴 = ng-245-frame-plus-to-grid-red-b R15b
 *   의심: 그림 배경 + 배경 투명도 50 프레임 → ＋ = 칸 둘의 그림이 불투명하게 보임
 *   잣대 = 투명도 든 프레임의 그림은 ::before 만 그림(본체 computed background-image none) · ::before opacity 0.5 — ＋ 뒤 두 칸도 같아야 함
 *   R1 ★아래 ＋ · R2 ★우측 ＋ = 두 칸 다 본체 그림 none · ::before 에 그 그림 · 투명도 0.5 · ⌘Z 한 번 = 처음
 *   K1 투명도 없는 그림 프레임 ＋(아래·우측) = 두 칸 본체에 그 그림(옛대로 · R15b)
 *   K2 투명도 50 색(#EFEFEF) 프레임 ＋(아래·우측) = 두 칸 본체 칠 없음 · ::before 그 색 · 투명도 0.5
 *   그림·색·투명도 = 패널 진짜 손 · ＋ = 진짜 클릭 · 스크롤 멎음 기다림(H4 꼴) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');
require('./_ng-admin.js');
const PNG8 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
const NONE = 'rgba(0, 0, 0, 0)', GREY = 'rgb(239, 239, 239)';
const f2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const saved = async (page) => (await page.evaluate(() => window.serializeProject())).replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, '').replace(/\sdraggable=\\?"[^"\\]*\\?"/g, '');
const desel = async (page) => { await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await f2(page); };

async function scene(page) {   // 섹션 = [Stack 프레임 F(글 + 에셋)]
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom(100); document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); await window.addSection(); });
  await waitZoomSettled(page, 100);
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#canvas .section-block').getBoundingClientRect().top - document.getElementById('canvas-wrap').getBoundingClientRect().top)), { message: '[전제] 캔버스 스크롤 닿음 — addSection 의 부드러운 scrollIntoView(block start)' }).toBeLessThanOrEqual(1);
  const n = await page.evaluate(() => {
    const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock({ fullWidth: true }); const f = [...sec.querySelectorAll('.frame-block')].pop(); f.id = 'F';
    window.deselectAll(); window.selectSection(sec); f.classList.add('selected'); window._activeFrame = f; window._enteredFrame = f;
    const b0 = new Set(sec.querySelectorAll('.text-block, .asset-block')); window.addTextBlock('body'); window.addAssetBlock('small');
    // 프레임 «다음 형제» 로 난 블럭은 단위째 프레임 안으로(R15b 장면과 같음)
    [...sec.querySelectorAll('.text-block, .asset-block')].filter((e) => !b0.has(e) && !f.contains(e)).forEach((e) => { let u = e; while (u.parentElement && u.parentElement !== f.parentElement) u = u.parentElement; if (u !== f) f.appendChild(u); });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return { kids: f.querySelectorAll('.text-block, .asset-block').length, free: f.dataset.freeLayout === 'true' };
  });
  await f2(page);
  expect(n, '[전제] Stack 프레임 · 글 + 에셋 둘').toEqual({ kids: 2, free: false });
  return errs;
}
async function pick(page) {   // Stack(fullWidth) 프레임은 캔버스 누름으로 안 골라짐(R15b pick 의 끝 길) → 앱의 프레임 고름 문
  await page.evaluate(() => { const f = document.getElementById('F'); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.showFrameHandles(f); });
  await f2(page);
}
async function putImage(page) {   // Fill 칩 고르개 Image 탭 · 파일 고르기 진짜
  await pick(page); await rpTab(page, 'design');
  const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover'), '[전제] Fill 칩 고르개 열림').toBeVisible();
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]);
  await chooser.setFiles({ name: 'r245.png', mimeType: 'image/png', buffer: PNG8 });
  await page.waitForFunction(() => !!document.getElementById('F').dataset.bgImg);
  await page.keyboard.press('Escape'); await desel(page);
}
async function type(page, loc, v) { await loc.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await f2(page); }
async function putColor(page) { await pick(page); await rpTab(page, 'design'); await type(page, page.locator('#panel-right #ss-bg-hex').first(), 'EFEFEF'); await desel(page); }
async function putOpacity(page) { await pick(page); await rpTab(page, 'design'); await type(page, await showComp(page, '#ss-bgopa-num', { what: '배경 투명도' }), '50'); await rpTab(page, 'design'); await desel(page); }

/* 화면 값 — 본체 · ::before(그려질 때만 · content none = null) · 그림은 처음 그림과 견줘 'IMG'/'none'/그 밖 글 */
const look = (page, img) => page.evaluate((img) => {
  const im = (v) => (v === 'none' ? 'none' : img && v.includes(img) ? 'IMG' : v.slice(0, 80));
  const one = (x) => { const c = getComputedStyle(x), b = getComputedStyle(x, '::before');
    return { img: im(c.backgroundImage), color: c.backgroundColor, op: c.opacity, layer: !!x.querySelector(':scope > .sec-bg-clip'), before: ['none', 'normal'].includes(b.content) ? null : { img: im(b.backgroundImage), color: b.backgroundColor, op: b.opacity } }; };
  const f = document.getElementById('F'), g = window.isFrameGridHost(f) ? window.readFrameGrid(f) : null;
  return { frame: one(f), grid: g && { rows: g.rows.length, cols: g.cols.length }, cells: g && [...g.cells].sort((a, b) => a.r - b.r || a.c - b.c).map((k) => one(k.el)) };
}, img);

async function clickPlus(page, dir) {   // 프레임 아래 끝을 창 60% 에 놓고 거기서 멎음 → ＋ 임자 확인 → 진짜 클릭
  await pick(page);
  /* 늦은 부드러운 스크롤이 끌고 가면 다시 놓고 다시 잼 — 8 프레임 내리 제자리여야 참 */
  await expect.poll(() => page.evaluate(async () => {
    const f = document.getElementById('F'), w = document.getElementById('canvas-wrap'), off = () => f.getBoundingClientRect().bottom - innerHeight * 0.6;
    if (Math.abs(off()) > 1) w.scrollTop += off();
    for (let i = 0; i < 8; i++) { await new Promise((r) => requestAnimationFrame(r)); if (Math.abs(off()) > 1) return false; }
    return true; }), { message: '[전제] 스크롤 멎음 — 프레임 아래 끝 = 창 60%' }).toBe(true);
  const p = await page.evaluate((dir) => { const b = document.querySelector(`.fg-to-grid[data-dir="${dir}"]`); if (!b) return null;
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.elementFromPoint(x, y);
    return { x, y, own: e?.closest('.fg-to-grid') === b, at: e ? String(e.id || e.getAttribute('class')).slice(0, 40) : null }; }, dir);
  expect(p, `[전제] 고른 프레임 ${dir} ＋ 있음`).toBeTruthy();
  expect(p.own, `[전제] ${dir} ＋ 누를 점 임자 = 그 ＋(${p.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await f2(page);
}
/* 프레임 F 의 화면 값 = want 확인(전제) → ＋ → 두 칸 = 같은 값 · 호스트 칠 0 → ⌘Z 한 번 = 처음 */
async function run(page, errs, dir, want, tag) {
  const img = await page.evaluate(() => document.getElementById('F').dataset.bgImg || null);
  const a = await look(page, img);
  expect(a, `[전제] ${tag} ＋ 누르기 전 프레임 화면 값`).toEqual({ frame: want, grid: null, cells: null });
  const sv0 = await saved(page);
  await clickPlus(page, dir);
  const b = await look(page, img); console.log(`#245 ${tag}`, JSON.stringify(b));
  expect(b.grid, `[전제] ${tag} ＋ 뒤 새 그리드`).toEqual(dir === 'down' ? { rows: 2, cols: 1 } : { rows: 1, cols: 2 });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await f2(page);
  const c = await look(page, img), sv1 = await saved(page);
  /* soft = 칸 값이 빨이어도 호스트·⌘Z 결과까지 한 판에 다 보이게(빨은 그대로 빨) */
  expect.soft(b.cells, `★${tag} ＋ 뒤 두 칸 화면 값 = 프레임 처음 값`).toEqual([want, want]);
  expect.soft({ img: b.frame.img, color: b.frame.color, before: b.frame.before }, `★${tag} 호스트 = 칠·그림 0`).toEqual({ img: 'none', color: NONE, before: null });
  expect.soft(c, `★${tag} ⌘Z 한 번 = 처음(화면 값)`).toEqual(a);
  expect.soft(sv1 === sv0, `★${tag} ⌘Z 한 번 = 처음(저장본 바이트 · draggable 뺌)`).toBe(true);
  expect(errs).toEqual([]);
}
const base = { img: 'none', color: NONE, op: '1', layer: false, before: null };
const DIRS = [['down', '아래'], ['right', '우측']];

DIRS.forEach(([dir, ko], i) => test(`R${i + 1} ★그림 배경 + 투명도 50 프레임 ${ko} ＋ = 두 칸 본체 그림 none · ::before 그 그림 · 투명도 0.5 · ⌘Z 한 번 = 처음`, async ({ page }) => {
  const errs = await scene(page); await putImage(page); await putOpacity(page);
  const c = await page.evaluate(() => getComputedStyle(document.getElementById('F'), '::before').backgroundColor);   // 그림 밑 색 = 재는 것 아님 · 처음 값 그대로 견줌
  await run(page, errs, dir, { ...base, before: { img: 'IMG', color: c, op: '0.5' } }, `R${i + 1} 그림+투명도 ${dir}`);
}));
for (const [dir, ko] of DIRS) test(`K1 [지킴] 투명도 없는 그림 프레임 ${ko} ＋ = 두 칸 본체에 그 그림(옛대로)`, async ({ page }) => {
  const errs = await scene(page); await putImage(page);
  const c = await page.evaluate(() => getComputedStyle(document.getElementById('F')).backgroundColor);
  await run(page, errs, dir, { ...base, img: 'IMG', color: c }, `K1 그림 ${dir}`);
});
for (const [dir, ko] of DIRS) test(`K2 [지킴] 투명도 50 색 프레임 ${ko} ＋ = 두 칸 본체 칠 없음 · ::before 그 색 · 투명도 0.5`, async ({ page }) => {
  const errs = await scene(page); await putColor(page); await putOpacity(page);
  await run(page, errs, dir, { ...base, before: { img: 'none', color: GREY, op: '0.5' } }, `K2 색+투명도 ${dir}`);
});
