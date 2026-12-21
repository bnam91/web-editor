/* frame-grid-resize-handles.dom.spec.js — 대조표 #1 · 현빈 12673 «새 그리드 모서리 핸들로 크기 조절 안 됨»(지디 261206 순서 ②)
 *   옛 그리드 = 손잡이 여덟(overlay-handles.js GRID_HANDLE_DIRS · 모서리 넷 = 폭+높이 · 변 넷 = 한 방향). 높이는 칸이 먹는다.
 *   새 그리드 호스트는 fullWidth 흐름 프레임이라 모서리 넷뿐이고 높이는 «자식이 정한다»로 버려졌다(overlay-handles.js isFullWidth).
 *   ★높이 = 행 track 이 먹는다(frame-grid.js applyFrameGrid 행 px = minmax 최소 높이) · 호스트 height 는 안 쓴다(block-factory.js update_frame_block 거절 자리와 같은 뜻).
 *   H1 손잡이 여덟(nw ne sw se n s e w) · 변 손잡이가 그 변 가운데
 *   H2 ★진짜 끌기 s 아래로 → 높이 +Δ(행 track px 로) · e 왼쪽으로 → 폭 −Δ · se → 둘 다 · ⌘Z 한 번에 그 전
 *   H3 저장 왕복 — 다시 열면 그 크기(폭·높이·행 track)
 * ⛔앱을 «안» 띄운다(_root-harness bootApp).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2 });
    const h = document.getElementById(id);
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h);
    window.clearHistory?.(); window.applyZoom(100);
    return id;
  });
  /* ★배율 고정(지혜맥 첫 판 H2 18→91 = 기대 98 · 7 모자람): 배율 전이(0.15s) 중에 잰 시작 크기와 끌기 배율이 갈렸다 → 100 으로 박고 멎은 뒤 잰다 */
  await waitZoomSettled(page, 100);
  return id;
}
const size = (page, id) => page.evaluate((id) => {
  const h = document.getElementById(id); const k = h.offsetWidth ? h.getBoundingClientRect().width / h.offsetWidth : 1;   // 그려진 배율(스타일 글자 아님)
  return { w: Math.round(h.getBoundingClientRect().width / k), h: Math.round(h.getBoundingClientRect().height / k), rows: h.dataset.gridRows || '', width: h.style.width, k };
}, id);
async function drag(page, dir, dx, dy) {
  const sel = `#ss-handles-overlay .ss-resize-handle.${dir}`;
  const r = await waitStableRect(page, sel);
  const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.className}|${e.dataset?.dir || ''}` : null; }, [r.cx, r.cy]);
  expect(hit, `누르기 직전 elementFromPoint = ${dir} 손잡이`).toBe(`ss-resize-handle ${dir}|${dir}`);
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  for (let i = 1; i <= 5; i++) await page.mouse.move(r.cx + dx * i / 5, r.cy + dy * i / 5);
  await page.mouse.up();
}
const reselect = (page, id) => page.evaluate((id) => { const h = document.getElementById(id); window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, id);

test('H1 손잡이 여덟 — 모서리 넷 + 변 넷(옛 그리드 GRID_HANDLE_DIRS 꼴) · 변 손잡이 = 변 가운데', async ({ page }) => {
  const id = await setup(page);
  await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.se');
  const r = await page.evaluate((id) => {
    const h = document.getElementById(id).getBoundingClientRect();
    const hs = [...document.querySelectorAll('#ss-handles-overlay .ss-resize-handle')];
    const c = (e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
    const at = Object.fromEntries(hs.map(e => [e.dataset.dir, c(e)]));
    return { dirs: hs.map(e => e.dataset.dir).sort(), at, box: { l: h.left, r: h.right, t: h.top, b: h.bottom } };
  }, id);
  expect(r.dirs, '★손잡이 여덟').toEqual(['e', 'n', 'ne', 'nw', 's', 'se', 'sw', 'w']);
  const mx = (r.box.l + r.box.r) / 2, my = (r.box.t + r.box.b) / 2;
  expect(Math.abs(r.at.s.x - mx) < 2 && Math.abs(r.at.s.y - r.box.b) < 2, `s = 아래 변 가운데 ${JSON.stringify(r.at.s)}`).toBe(true);
  expect(Math.abs(r.at.e.x - r.box.r) < 2 && Math.abs(r.at.e.y - my) < 2, `e = 오른 변 가운데 ${JSON.stringify(r.at.e)}`).toBe(true);
});

test('H2 ★진짜 끌기 — s 높이 +(행 track) · e 폭 − · se 둘 다 · ⌘Z 한 번에 그 전', async ({ page }) => {
  const id = await setup(page);
  const s0 = await size(page, id);
  await drag(page, 's', 0, 80);
  const s1 = await size(page, id);
  expect(Math.abs(s1.h - (s0.h + Math.round(80 / s0.k))) <= 3, `★s 끌기 = 높이 +${Math.round(80 / s0.k)} (${s0.h}→${s1.h} · k ${s0.k.toFixed(3)}→${s1.k.toFixed(3)} · rows ${s0.rows}→${s1.rows})`).toBe(true);
  expect(s1.w, 's 는 폭 안 바꿈').toBe(s0.w);
  expect(/px/.test(s1.rows) && s1.rows !== s0.rows, `높이는 행 track 이 먹는다 ${s1.rows}`).toBe(true);
  expect(await page.evaluate((id) => document.getElementById(id).style.height, id), '호스트 height 는 안 쓴다').toBe('');
  await page.evaluate(() => window.deselectAll?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => size(page, id).then(s => [s.h, s.rows])).toEqual([s0.h, s0.rows]);

  await reselect(page, id);
  await drag(page, 'e', -100, 0);
  const s2 = await size(page, id);
  expect(Math.abs(s2.w - (s0.w - Math.round(100 / s0.k))) <= 3, `★e 끌기 = 폭 −${Math.round(100 / s0.k)} (${s0.w}→${s2.w})`).toBe(true);
  expect(s2.h, 'e 는 높이 안 바꿈').toBe(s0.h);
  await page.evaluate(() => window.deselectAll?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => size(page, id).then(s => s.w)).toBe(s0.w);

  await reselect(page, id);
  await drag(page, 'se', -60, 50);
  const s3 = await size(page, id);
  expect(s3.w < s0.w - 20 && s3.h > s0.h + 20, `★se = 폭·높이 둘 다 ${JSON.stringify([s0.w, s0.h, s3.w, s3.h])}`).toBe(true);
});

test('H3 저장 왕복 — 다시 열면 그 크기', async ({ page }) => {
  const id = await setup(page);
  const s0 = await size(page, id);
  await drag(page, 'se', -80, 60);
  const s1 = await size(page, id);
  expect(s1.w !== s0.w && s1.h !== s0.h, '★전제: 크기가 바뀌었다').toBe(true);
  await page.evaluate(async () => { const s = window.serializeProject(); window.deselectAll(); await window.applyProjectData(JSON.parse(s)); });
  await expect.poll(() => size(page, id).then(s => [s.w, s.h, s.rows])).toEqual([s1.w, s1.h, s1.rows]);
});

/* H4 [지킴](지디 261206 ② 판정 (가)) — 흐름 새 그리드 = 옛 그리드(overlay-handles.js K3⒜ «맞은편 고정은 떠 있을 때만»)·Figma 오토 레이아웃 꼴 그대로(폭만 · 왼쪽 고정 · 코드 0).
 *   자유배치 프레임 안 새 그리드(position:absolute)는 w·n 을 끌면 «반대쪽» 이 제자리다(_onHandleMouseDown _anchor0 + frame-geometry.js anchoredLeftTop). 그걸 잠근다. */
test('H4 [지킴] 자유배치 프레임 안 새 그리드 — w 끌기 = 오른 끝 그대로 · n 끌기 = 아래 끝 그대로 · ⌘Z', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.addFrameBlock();
    const fr = [...c.querySelectorAll('.frame-block')].find(f => f.dataset.freeLayout === 'true');
    window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const gid = window.addFrameGrid({ cols: 2, rows: 2 });
    const h = document.getElementById(gid);
    /* ⚠️지금 앱 문(insertAfterSelected → settleRowInFreeFrame)은 새 그리드 호스트를 absolute 로 «안» 세운다 — hasPanelForBlock(frame-block) = false(panel-dispatch.js 표에 frame-block 없음)
       ⇒ 자유배치 프레임 안 새 그리드도 지금은 흐름 자식이다(따로 알림). 이 시험은 «absolute 새 그리드»의 손잡이 길(_anchor0)을 잠근다 — 자리는 손으로 세운다. */
    fr.appendChild(h);
    h.style.position = 'absolute'; h.style.left = '120px'; h.style.top = '80px'; h.dataset.offsetX = '120'; h.dataset.offsetY = '80';
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h);
    window.clearHistory?.(); window.applyZoom(100);
    return { gid, free: fr?.dataset.freeLayout, pos: h.style.position, inFr: h.parentElement === fr };
  });
  expect(id, '전제: 자유배치 프레임 직속 · absolute').toMatchObject({ free: 'true', pos: 'absolute', inFr: true });
  await waitZoomSettled(page, 100);
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#canvas .section-block').getBoundingClientRect().top - document.getElementById('canvas-wrap').getBoundingClientRect().top)), { message: '[전제] 캔버스 스크롤 닿음 — addSection 의 부드러운 scrollIntoView(block start)가 늦게 끝나면 b0 이 어긋남' }).toBeLessThanOrEqual(1);
  const box = () => page.evaluate((gid) => { const r = document.getElementById(gid).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, id.gid);
  const b0 = await box();
  await drag(page, 'w', -60, 0);
  const b1 = await box();
  expect(b1.l < b0.l - 40, `w 끌기 = 왼쪽으로 커짐 ${JSON.stringify([b0, b1])}`).toBe(true);
  expect(Math.abs(b1.r - b0.r) <= 2, `★w 끌기 = 오른 끝 그대로 ${b0.r}→${b1.r}`).toBe(true);
  await page.evaluate(() => window.deselectAll?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const b = await box(); return [Math.round(b.l), Math.round(b.r)]; }).toEqual([Math.round(b0.l), Math.round(b0.r)]);
  await reselect(page, id.gid);
  await drag(page, 'n', 0, -50);
  const b2 = await box();
  expect(b2.t < b0.t - 30, `n 끌기 = 위로 커짐 ${JSON.stringify([b0, b2])}`).toBe(true);
  expect(Math.abs(b2.b - b0.b) <= 3, `★n 끌기 = 아래 끝 그대로 ${b0.b}→${b2.b}`).toBe(true);
  await page.evaluate(() => window.deselectAll?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const b = await box(); return [Math.round(b.t), Math.round(b.b)]; }).toEqual([Math.round(b0.t), Math.round(b0.b)]);
});
