/* ng-245-plus-img-rot-adj-red-b.dom.spec.js — #245 그림 배경의 회전·색보정·타일 · 빨 먼저 · 탑-b 261222 · imac-탑-b-빨 · 앱 0 · 바탕 5ee559271 · 꼴 = ng-245-plus-img-opacity-red-b
 *   앱에서 확정(미카사 261222 · hub-0915/mikasa/QA-rc4-2chk E): ＋ 뒤 두 칸에서 회전·색보정 사라짐 · 저장 → 다시 열기 = 사라진 채 · ⌘Z 한 번 = 온전 · 바깥 틀에 회전·타일 키 남음
 *   잣대 = 두 칸의 화면 값(그림 층 .sec-bg-img 회전 각·filter · 그림·반복·자리) = ＋ 누르기 전 프레임 값
 *   R1 ★회전 30 아래 ＋ · R2 ★색보정(채도 −1) 아래 ＋ · R3 ★타일+회전+색보정 아래 ＋ · R4 ★같은 겹침 우측 ＋
 *      = 두 칸 화면 값 그대로 · 바깥 틀 bgRotate·bgRepeat 키 0 · 저장 → 다시 열기 같음 · ⌘Z 한 번 = 처음
 *   R5 ★타일만 아래 ＋ = 바깥 틀에 타일 키(bgRepeat) 0 — K1 과 갈라 둠(K1 은 지금 초여야 하는 지킴)
 *   K1 [지킴] 타일만 = 화면 반복 그대로 · K2 [지킴] 회전·색보정 없는 그림 = 본체 그림 옛대로(둘 다 다시 열기·⌘Z 까지)
 *   그림·타일 = 고르개 진짜 손 · ＋ = 진짜 클릭 · 회전·색보정 = 앱 함수 길(미카사 E 와 같음 · 배경 편집 창 «완료» 가 쓰는 키 + 같은 commit 두 줄 · 편집 창 손 길은 안 잼)
 *   ⌘Z = 화면 값만 견줌 — 회전 프레임은 그림 none 인 본체의 background-position 글자가 되돌릴 때 바뀜(미카사 E · 화면 같음) → 저장본 바이트는 기록만
 *   스크롤 멎음 기다림(H4 꼴) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const PNG8 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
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
async function putImage(page, fit) {   // Fill 칩 고르개 Image 탭 · (맞춤 고르기) · 파일 고르기 진짜
  await pick(page); await rpTab(page, 'design');
  const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover'), '[전제] Fill 칩 고르개 열림').toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await f2(page);
  if (fit) { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await f2(page); }
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await chooser.setFiles({ name: 'r245.png', mimeType: 'image/png', buffer: PNG8 });
  await page.waitForFunction(() => !!document.getElementById('F').dataset.bgImg);
  await page.keyboard.press('Escape'); await desel(page);
}
/* 회전·색보정 — 배경 편집 «완료» 가 남기는 꼴(image-handling.js beforeCommit → frame 어댑터 commit) */
async function putFx(page, { rot, px, adj }) {
  await page.evaluate(({ rot, px, adj }) => {
    const f = document.getElementById('F');
    if (rot) f.dataset.bgRotate = String(rot);
    if (px) { const w = f.clientWidth; f.dataset.bgSize = `${w}px ${w}px`; f.dataset.bgPos = `0px ${Math.round((f.clientHeight - w) / 2)}px`; }   // 회전만 = 편집 창처럼 px 크기·자리(네모 그림 cover)
    if (adj) window.applyImgColorAdjust(window.ensureBgLayer(f), { exposure: 0, contrast: 0, saturation: -1, temperature: 0, tint: 0, highlights: 0, shadows: 0 });
    window.syncFrameBgVars(f); window.applyFrameBgImageInline(f); window.pushHistory();
  }, { rot, px, adj });
  await desel(page);
}

/* 화면 값 — see = 본체 그림·그림 층(회전 각 · filter 와 그 정의 있음 · 그림 · 보임) · geo = 그리는 자의 반복·크기·자리 · keys = 회전·타일 키 */
const look = (page, img) => page.evaluate((img) => {
  const im = (v) => (v === 'none' ? 'none' : img && v.includes(img) ? 'IMG' : v.slice(0, 80));
  const one = (x) => {
    const c = getComputedStyle(x), ls = [...x.querySelectorAll(':scope > .sec-bg-clip > .sec-bg-img')], l = ls[0], k = l && getComputedStyle(l), box = l?.getBoundingClientRect();
    const m = k && k.transform !== 'none' ? new DOMMatrix(k.transform) : null, id = k?.filter.match(/#([\w-]+)/)?.[1], by = l ? k : c;
    return { see: { body: im(c.backgroundImage), layers: ls.length, img: k ? im(k.backgroundImage) : null, rot: m ? Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI) : 0, filter: k ? k.filter : 'none', filterDef: id ? !!document.getElementById(id) : null, shown: box ? box.width > 0 && box.height > 0 : null },
      geo: { repeat: by.backgroundRepeat, size: by.backgroundSize, pos: by.backgroundPosition, box: l ? [l.style.left, l.style.top, l.style.width, l.style.height] : null } }; };
  const f = document.getElementById('F'), g = window.isFrameGridHost(f) ? window.readFrameGrid(f) : null;
  return { frame: one(f), keys: { rot: f.dataset.bgRotate ?? null, repeat: f.dataset.bgRepeat ?? null }, grid: g && { rows: g.rows.length, cols: g.cols.length },
    cells: g && [...g.cells].sort((a, b) => a.r - b.r || a.c - b.c).map((k) => one(k.el)) };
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
/* ＋ → 저장 글 뜸 → ⌘Z 한 번 → (그 저장 글로) 다시 열기 · 때마다 화면 값 */
async function measure(page, dir, want, tag) {
  const img = await page.evaluate(() => document.getElementById('F').dataset.bgImg);
  const before = await look(page, img), sv0 = await saved(page);
  expect({ see: { ...before.frame.see, filter: before.frame.see.filter !== 'none' }, repeat: before.keys.repeat, rot: before.keys.rot, grid: before.grid }, `[전제] ${tag} ＋ 누르기 전 프레임`)
    .toEqual({ see: want.see, repeat: want.repeat ?? null, rot: want.see.rot ? String(want.see.rot) : null, grid: null });
  await clickPlus(page, dir);
  const plus = await look(page, img), json = await page.evaluate(() => window.serializeProject());
  const grid = dir === 'down' ? { rows: 2, cols: 1 } : { rows: 1, cols: 2 };
  expect(plus.grid, `[전제] ${tag} ＋ 뒤 새 그리드`).toEqual(grid);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await f2(page);
  const undo = await look(page, img), bytes = (await saved(page)) === sv0;
  /* 앱을 새로 켠 것처럼 — 색보정 필터 정의(body 의 svg · 저장본 밖)를 걷고 열어, 다시 지어지는지까지 봄 */
  await page.evaluate(async (json) => { window.deselectAll(); window._activeFrame = null; document.querySelectorAll('filter[id^="img-color-adj-"]').forEach((x) => x.remove());
    document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(json)); }, json);
  await f2(page);
  const reopen = await look(page, img);
  console.log(`#245 ${tag}`, JSON.stringify({ before, plus, undo, undoBytesSame: bytes, reopen }));
  expect(reopen.grid, `[전제] ${tag} 다시 연 뒤 새 그리드`).toEqual(grid);
  return { before, plus, undo, reopen };
}
/* soft = 하나가 빨이어도 나머지까지 한 판에 다 보이게(빨은 그대로 빨) */
function judge({ before, plus, undo, reopen }, tag, keys = true) {
  for (const [w, x] of [['＋ 뒤', plus], ['다시 연 뒤', reopen]]) {
    expect.soft(x.cells.map((k) => k.see), `★${tag} ${w} 두 칸 그림 층(회전·filter·그림) = ＋ 전`).toEqual([before.frame.see, before.frame.see]);
    expect.soft(x.cells.map((k) => k.geo), `★${tag} ${w} 두 칸 그림 반복·크기·자리 = ＋ 전`).toEqual([before.frame.geo, before.frame.geo]);
    expect.soft({ body: x.frame.see.body, layers: x.frame.see.layers }, `★${tag} ${w} 바깥 틀 그림 0`).toEqual({ body: 'none', layers: 0 });
    if (keys) expect.soft(x.keys, `★${tag} ${w} 바깥 틀 회전·타일 키 0`).toEqual({ rot: null, repeat: null });
  }
  expect.soft(undo, `★${tag} ⌘Z 한 번 = 처음(화면 값·키)`).toEqual(before);
}
const LAYER = { body: 'none', layers: 1, img: 'IMG', rot: 0, filter: false, filterDef: null, shown: true };
const BODY = { body: 'IMG', layers: 0, img: null, rot: 0, filter: false, filterDef: null, shown: null };
const ALL = { fit: 'tile', fx: { rot: 30, adj: true }, want: { see: { ...LAYER, rot: 30, filter: true, filterDef: true }, repeat: 'repeat' } };

for (const [id, name, dir, { fit, fx, want }] of [
  ['R1', '회전 30', 'down', { fx: { rot: 30, px: true }, want: { see: { ...LAYER, rot: 30 } } }],
  ['R2', '색보정(채도 −1)', 'down', { fx: { adj: true }, want: { see: { ...LAYER, filter: true, filterDef: true } } }],
  ['R3', '타일+회전+색보정', 'down', ALL],
  ['R4', '타일+회전+색보정', 'right', ALL],
]) test(`${id} ★그림 배경 ${name} 프레임 ${dir === 'down' ? '아래' : '우측'} ＋ = 두 칸 화면 값 그대로 · 바깥 틀 키 0 · 다시 열어도 같음 · ⌘Z 한 번 = 처음`, async ({ page }) => {
  const errs = await scene(page); await putImage(page, fit); await putFx(page, fx);
  judge(await measure(page, dir, want, `${id} ${name}`), `${id} ${name}`);
  expect(errs).toEqual([]);
});
test('R5 ★타일만 프레임 아래 ＋ = 바깥 틀에 타일 키 0 · 다시 열어도 0', async ({ page }) => {
  const errs = await scene(page); await putImage(page, 'tile');
  const m = await measure(page, 'down', { see: BODY, repeat: 'repeat' }, 'R5 타일');
  expect({ plus: m.plus.keys, reopen: m.reopen.keys }, '★R5 바깥 틀 회전·타일 키 0').toEqual({ plus: { rot: null, repeat: null }, reopen: { rot: null, repeat: null } });
  expect(errs).toEqual([]);
});
test('K1 [지킴] 타일만 프레임 아래 ＋ = 두 칸 화면 반복 그대로 · 다시 열어도 같음 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const errs = await scene(page); await putImage(page, 'tile');
  const m = await measure(page, 'down', { see: BODY, repeat: 'repeat' }, 'K1 타일');
  expect(m.before.frame.geo, '[전제] K1 ＋ 전 화면 = 반복').toMatchObject({ repeat: 'repeat', size: 'auto' });
  judge(m, 'K1 타일', false);   // 바깥 틀 키 = R5 몫
  expect(errs).toEqual([]);
});
test('K2 [지킴] 회전·색보정 없는 그림 프레임 아래 ＋ = 두 칸 본체에 그 그림(옛대로) · 다시 열어도 같음 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const errs = await scene(page); await putImage(page);
  judge(await measure(page, 'down', { see: BODY }, 'K2 그림'), 'K2 그림');
  expect(errs).toEqual([]);
});
