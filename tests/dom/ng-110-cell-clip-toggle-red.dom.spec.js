/* ng-110-cell-clip-toggle-red.dom.spec.js — #110 새 그리드 칸 패널 Clip content 체크 꺼냄 · 빨 먼저(intel-탑-b-245 · 탑-b 261219 · 현빈 확정 0.9.15 · 바탕 ng 518b258e2 · 앱 0)
 *   잣대: 칸 패널에 옛 프레임 패널 꼴 Clip content(#ss-clip-toggle · prop-frame.js layoutPadExcludeClipHTML · 키 data-clip-content · 새 키 0)
 *   칸 기본 = «안 자름 + 줄임»(css max-width:100%) 그대로 · 켜면 그 칸만 자름
 *   장면(ngopen 6df0791a0 장면 빌림) = 2열×1행 새 그리드(행 120 · 칸 패딩 8) · 칸 0 에 에셋 600×60 · 칸 고름 = 진짜 클릭
 *   ★탑-b 판 261219(기본 뒤집기 0 · ngopen 4702f65d8 꼴): 보이는 기본 = 안 자름(줄임이라 넘칠 것 없음) · 체크 = 키 'true' 일 때만 켬 · 켜면 줄임 풀고 자름
 *   뜻 = 꺼짐(키 없음) = 줄여 넣기 ↔ 켬 = 안 줄이고 자르기
 *   R1 칸 고름 → Clip content 보임 · 막힘 아님 · 기본 꺼짐
 *   R2 켬 → data-clip-content 'true' · 에셋 600 그대로(줄임 풀림) · 칸 오른끝 +4 점 = 에셋 아님(잘림) · ⌘Z 한 번 = 키 없음
 *   R4 켬 → 끔 = 키 지움 · 칸 저장 바이트 처음과 같음 · 줄임 돌아옴(탑-b 261219 덧)
 *   K3 [지킴] 옛 문서 칸(키 없음 · 옛 토글 'false') 저장·다시 열기 = 보임 무변(키·에셋 폭) · 줄임
 *   R3 켬 → 저장·다시 열기(getSerializedCanvas → restoreSnapshot) = 'true' · 600 · 잘림 · 다시 고름 체크 켬
 *   K1 [지킴] 새 칸 기본 = 키 없음 · 줄임 그대로 · 저장 바이트에 키 없음(칸 computed overflow 단언 0 · 칸 CSS 기본 clip 그대로)
 *   K2 [대조] 일반 프레임 Clip content 단추 옛 그대로(누름 = 뒤집힘 · computed overflow clip/visible 전제 · ⌘Z 한 번 = 앞 값)
 *   진짜 마우스·키 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const CLIP = 'label.ui-check:has(#ss-clip-toggle)';
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { grid = true } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (grid) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    let box, host = null;
    if (grid) {
      host = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }));
      host.dataset.gridRows = JSON.stringify([{ s: '120px' }]); window.applyFrameGrid(host);
      box = [...host.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0];
    } else {
      const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); box = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e));
    }
    box.id = box.id || 'clipBox';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = box; window.addAssetBlock?.({});
    const ab = [...box.querySelectorAll('.asset-block')].pop(); ab.id = 'aWide'; ab.style.width = '600px'; ab.style.height = '60px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.(); window.clearHistory?.(); window.pushHistory?.();
    box.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { box: box.id, host: host?.id ?? null };
  }, grid);
  await settle(page);
  return { errs, ...ids };
}
/* 진짜 클릭으로 그 틀 고름(그리드 → 칸 · 에셋 아래 빈 자리) ≤3 */
async function pickBox(page, s) {
  const on = () => page.evaluate((id) => { const b = document.getElementById(id); return window._activeFrame === b && b.classList.contains('selected'); }, s.box);
  for (let i = 0; i < 3 && !(await on()); i++) {
    const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.bottom - 10 }; }, s.box);
    await page.mouse.click(p.x, p.y); await frames2(page);
  }
  expect(await on(), '[전제] 진짜 클릭 = 그 틀(칸) 고름').toBe(true);
  await settle(page);
}
const clipVal = (page, s) => page.evaluate((id) => document.getElementById(id).dataset.clipContent ?? null, s.box);
const checked = (page) => page.evaluate(() => !!document.querySelector('#panel-right #ss-clip-toggle')?.checked);
async function clickClip(page) {
  const l = page.locator(`#panel-right ${CLIP}`).first();
  expect(await l.count(), '[전제] 패널 Clip content 있음').toBeGreaterThan(0);
  await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); await settle(page);
}
const look = (page, s) => page.evaluate((id) => {
  const b = document.getElementById(id), a = document.getElementById('aWide'), r = b.getBoundingClientRect();
  const at = document.elementFromPoint(r.right + 4, a.getBoundingClientRect().top + 30);
  return { clip: b.dataset.clipContent ?? null, aw: a.offsetWidth, seenOutside: !!(at && (at === a || a.contains(at))) };
}, s.box);
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); await settle(page); };
const ov = (page, s) => page.evaluate((id) => { const b = document.getElementById(id), a = b.querySelector('#aWide');
  return { clip: b.dataset.clipContent ?? null, ov: getComputedStyle(b).overflow, aw: a?.offsetWidth ?? null, cw: b.clientWidth }; }, s.box);
const shownClip = (page) => page.evaluate((sel) => { const l = document.querySelector(`#panel-right ${sel}`); if (!l) return { has: false }; const rr = l.getBoundingClientRect(), cs = getComputedStyle(l);
  return { has: true, shown: rr.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && !l.closest('[hidden]'), blocked: l.getAttribute('aria-disabled') === 'true' || !!document.querySelector('#ss-clip-toggle')?.disabled, checked: !!document.querySelector('#ss-clip-toggle')?.checked }; }, CLIP);

/* ★기대 바뀜(지디 261226 100행 ⓑ «키 없음 = 켬 · 끔 = 키 false» · 이웃 맞춤 imac-탑-b-빨): R1·R2·R3·R4·R6 = 새 칸 기본 켬 · 누르면 끔(키 'false') · 다시 누르면 켬('true') — 단언 세기 그대로 · 값만 새 뜻 */
test('R1 칸 고름 → 패널 Clip content 보임 · 막힘 아님 · 켬(키 없음 = 켬 · 100 ⓑ)', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  expect(await shownClip(page), 'R1 칸 패널 Clip content').toEqual({ has: true, shown: true, blocked: false, checked: true });
  expect(s.errs).toEqual([]);
});
/* ★기대 바뀜(지디 261226 102 ⓑ «다시 켬 = 키 지움(키 없음 = 켬) · 켜고 끄기는 자식 크기 안 바꿈» · 이웃 맞춤 imac-탑-b-빨): R2·R3·R6 다시 켬 = 키 없음 · 줄임 그대로(옛 = 'true' · 줄임 풀림 600) — 세기 그대로 · 값만 */
test('R2 끔 → 켬 = 키 없음 · 줄임 그대로 · 칸 밖 잘림 · ⌘Z 한 번 = 키 false(102 ⓑ)', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  await clickClip(page);
  expect({ clip: await clipVal(page, s), checked: await checked(page) }, '[전제] 기본 켬에서 누름 = 끔 · 키 false').toEqual({ clip: 'false', checked: false });
  await clickClip(page);
  const g = await look(page, s);
  const cw = (await ov(page, s)).cw;
  expect({ checked: await checked(page), clip: g.clip, shrunk: g.aw <= cw, seenOutside: g.seenOutside }, `R2 켬 (${JSON.stringify({ ...g, cw })})`).toEqual({ checked: true, clip: null, shrunk: true, seenOutside: false });
  await undo(page);
  expect({ clip: await clipVal(page, s), checked: await checked(page) }, 'R2 ⌘Z 한 번 = 앞 값 키 false · 체크 끔').toEqual({ clip: 'false', checked: false });
  expect(s.errs).toEqual([]);
});
test('R4 켬 → 끔 = 키 false · 저장 바이트(칸) = 처음 + data-clip-content="false" 하나 · 줄임 돌아옴(100 ⓑ)', async ({ page }) => {
  const s = await scene(page);
  const savedCell = () => page.evaluate((id) => new DOMParser().parseFromString(window.getSerializedCanvas(), 'text/html').getElementById(id)?.outerHTML ?? null, s.box);
  const b0 = await savedCell();
  await pickBox(page, s);
  if (!(await checked(page))) await clickClip(page);
  expect(await checked(page), '[전제] 켬').toBe(true);
  await clickClip(page);
  const g = await ov(page, s);
  expect({ checked: await checked(page), clip: g.clip, shrunk: g.aw <= g.cw }, `R4 끔 (${JSON.stringify(g)})`).toEqual({ checked: false, clip: 'false', shrunk: true });
  await page.evaluate(() => window.deselectAll()); await settle(page);
  const want = await page.evaluate((b0) => { const t = document.createElement('template'); t.innerHTML = b0; const e = t.content.firstElementChild; e.setAttribute('data-clip-content', 'false'); return e.outerHTML; }, b0);
  expect(await savedCell(), 'R4 끔 저장 바이트 = 처음 + 키 false 하나').toBe(want);
  expect(s.errs).toEqual([]);
});
/* K3 옛 문서 칸(키 없음 · 옛 토글이 쓴 'false') 열기 = 보임 무변 — 두 다리 */
for (const v of [ 'false', null ]) {
  test(`K3 [지킴] 옛 문서 칸 키 ${v} 열기 = 보임 무변`, async ({ page }) => {
    const s = await scene(page);
    const r = await page.evaluate(async ({ id, v }) => {
      const b = document.getElementById(id), a = () => document.getElementById('aWide');
      if (v === 'false') b.dataset.clipContent = 'false'; else delete b.dataset.clipContent;
      const m = () => { const c = document.getElementById(id); return { clip: c.dataset.clipContent ?? null, aw: a().offsetWidth, cw: c.clientWidth }; };
      const before = m(); const ser = window.getSerializedCanvas(); window.deselectAll(); window.restoreSnapshot({ canvas: ser, settings: {}, selection: null });
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      return { before, after: m() };
    }, { id: s.box, v });
    expect(r.after, `K3 ${v} (${JSON.stringify(r)})`).toEqual(r.before);
    expect({ clip: r.after.clip, shrunk: r.after.aw <= r.after.cw }, `K3 ${v} 줄임`).toEqual({ clip: v, shrunk: true });
    expect(s.errs).toEqual([]);
  });
}
test('R3 켬 → 저장·다시 열기 = 켬 그대로', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  await clickClip(page);
  expect(await clipVal(page, s), '[전제] 기본 켬에서 누름 = 끔(100 ⓑ)').toBe('false');
  await clickClip(page);
  expect(await clipVal(page, s), '[전제] 다시 켬 = 키 없음(102 ⓑ)').toBeNull();
  await page.evaluate(() => { const ser = window.getSerializedCanvas(); window.deselectAll(); window.restoreSnapshot({ canvas: ser, settings: {}, selection: null }); });
  await settle(page);
  const g = await look(page, s);
  const cw3 = (await ov(page, s)).cw;
  expect({ clip: g.clip, shrunk: g.aw <= cw3, seenOutside: g.seenOutside }, `R3 다시 열기 (${JSON.stringify({ ...g, cw: cw3 })})`).toEqual({ clip: null, shrunk: true, seenOutside: false });
  await pickBox(page, s);
  expect(await checked(page), 'R3 다시 고름 체크 켬').toBe(true);
  expect(s.errs).toEqual([]);
});
test('K1 [지킴] 새 칸 기본 = 키 없음 · 줄임(max-width 100%) 그대로 · 저장 바이트에 키 없음', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((id) => { const b = document.getElementById(id), a = b.querySelector('#aWide');
    const d = new DOMParser().parseFromString(window.getSerializedCanvas(), 'text/html'), sb = d.getElementById(id);
    return { clip: b.dataset.clipContent ?? null, shrunk: a.offsetWidth <= b.clientWidth, saved: !!sb, savedKey: sb?.getAttribute('data-clip-content') ?? null }; }, s.box);
  expect(r, 'K1').toEqual({ clip: null, shrunk: true, saved: true, savedKey: null });
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 일반 프레임 Clip content = 누름 값 뒤집힘 · ⌘Z 한 번 = 앞 값', async ({ page }) => {
  const s = await scene(page, { grid: false });
  await pickBox(page, s);
  const c0 = await checked(page), v0 = await clipVal(page, s);
  await clickClip(page);
  expect({ checked: await checked(page), v: await clipVal(page, s) }, 'K2 뒤집힘').toEqual({ checked: !c0, v: c0 ? 'false' : 'true' });
  expect((await ov(page, s)).ov, '[전제] 일반 프레임 축 값 = computed overflow').toBe(c0 ? 'visible' : 'clip');   // 프레임 계열만 · 칸은 CSS 기본 clip 그대로라 ov 단언 0(탑-b 261219)
  await undo(page);
  expect(await clipVal(page, s), 'K2 ⌘Z 한 번').toBe(v0);
  expect(s.errs).toEqual([]);
});
/* 샤샤 리뷰 5b421277c #9·#10 빨 덧(intel-탑-b-ngopen · 탑-b 261219 · 고침 2638c0786 · 바탕 5b421277c 에서 빨)
 *   R5 옛→새 바꾼 칸(data-gf-cell 표식 + 키 'false' = frame-grid-convert.js 가 쓰는 꼴) 켬 → 끔 = 'false' 그대로(켜기 전 값) · overflow visible
 *   R6 켬 칸 Figma JSON = block.clip true(렌더러가 자름) · K4 [지킴] 안 켠 칸 = clip 키 0 · noClip 그대로 */
test('R5 옛→새 바꾼 칸(키 false) 켬 → 끔 = false 그대로 · 넘침 보임', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((id) => { const b = document.getElementById(id); b.dataset.gfCell = '{}'; b.dataset.clipContent = 'false'; window.clearHistory?.(); window.pushHistory?.(); }, s.box);
  await pickBox(page, s);
  expect(await checked(page), '[전제] 바꾼 칸 = 체크 끔').toBe(false);
  await clickClip(page);
  expect(await clipVal(page, s), '[전제] 켬').toBe('true');
  await clickClip(page);
  const g = await ov(page, s);
  expect({ checked: await checked(page), clip: g.clip, ov: g.ov }, `R5 끔 (${JSON.stringify(g)})`).toEqual({ checked: false, clip: 'false', ov: 'visible' });
  expect(s.errs).toEqual([]);
});
const figmaCell = (page, id) => page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null;
  (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j);
  return hit ? { noClip: hit.noClip ?? null, clip: hit.clip ?? null } : null; }, id);
test('R6 켬 칸 Figma JSON = clip true · K4 [지킴] 안 켠 칸 = clip 키 0 · noClip 그대로', async ({ page }) => {
  const s = await scene(page);
  expect(await figmaCell(page, s.box), 'K4 안 켠 칸').toEqual({ noClip: true, clip: null });
  await pickBox(page, s);
  await clickClip(page);
  expect(await clipVal(page, s), '[전제] 기본 켬에서 누름 = 끔(100 ⓑ)').toBe('false');
  await clickClip(page);
  expect(await clipVal(page, s), '[전제] 다시 켬 = 키 없음(102 ⓑ)').toBeNull();
  expect(await figmaCell(page, s.box), 'R6 다시 켠 칸 = 키 없는 칸과 같은 내보내기(K4 · 102 ⓑ · 101 접음)').toEqual({ noClip: true, clip: null });
  expect(s.errs).toEqual([]);
});
