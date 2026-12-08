/* frame-stack-to-free-296 — 현빈 0.9.10 FRAME-STACK-TO-FREE-NO-WAY-BACK-01: stack → free (피그마 Remove auto layout). 자식이 지금 자리·크기 그대로 좌표로 고정된다.
 * 칸: F1 자리·크기·프레임·이웃 불변 · 투명 간격 블럭 걷힘 · 패널 줄 F1b 소수 자리 그대로 F2 ⌘Z 한 번·⌘⇧Z F3 안쪽 프레임 모드 그대로(깊이 3) F4 줌 40 도 같다
 *     F5 끌기가 좌표로 된다 F6 free→stack→free 왕복 — 옛 free 좌표 안 되살림 · 자리 유지 F7 다시 묶어도(rebindAll) 유지 N1 [음성] 이웃·버즈 Layout 무접촉 N2 패딩 0 N3 옛 저장본 꼴 N4 free 에서 바꾼 폭 N5 정말 겹친 자식
 * 양성대조: _convertStackToFree 를 걷으면(free 단추 없음) F1~F7 빨강 · N1 초록. F8 은 그리드 폭 줄을, F9·F10 은 transform 푸는 줄을 걷으면 빨강. 장면 준비만 evaluate — 고르기·단추·끌기·키는 진짜. 자리는 offset(레이아웃 px)으로 재 줌을 안 탄다. */
const { test, expect } = require('@playwright/test');
const { showComp, rpTab } = require('./_comp-tab.js');   // ★기대 바뀜(C6b 이음 가름 · 366 C 차례 5 — Free/Stack = kind «Type»(8910 psec-kind) · Design 숨김 → 지디 ⑴ 단언 둘(Design 숨음 + Component 보임·눌림) · 탑 261208)
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, { zoom = 100, depth = 2, grid = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ zoom, depth, grid }) => {
    const FR = '.frame-block:not([data-text-frame])';
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block');
    const within = (par, fn, sel) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par; const b = new Set(sec.querySelectorAll(sel)); fn(); const e = [...sec.querySelectorAll(sel)].find((x) => !b.has(x)); window._activeFrame = null; return e; };
    const frame = (par, opts) => within(par, () => window.addFrameBlock(opts), FR);
    const gap = (par, h) => { const g = window.makeGapBlock(); g.style.height = h + 'px'; g.dataset.h = h; par.appendChild(g); window.bindBlock?.(g); };
    const root = frame(null, { fullWidth: true });
    gap(root, 24);
    const text = within(root, () => window.addTextBlock('body', { content: '글자 AAA' }), '.text-block').closest('.frame-block[data-text-frame]');
    gap(root, 30);
    const tbl = within(root, () => window.addTableBlock(), '.table-block'); const row = tbl.closest('.row') || tbl; if (!row.id) row.id = 'tRow';
    gap(root, 16);
    const gridEl = grid ? within(root, () => window.addGridBlock({ cols: 3 }), '.grid-block') : null;
    const chain = []; let par = root;
    for (let d = 2; d <= depth; d++) { const f = frame(par, { fullWidth: true }); within(f, () => window.addTextBlock('body', { content: 'd' + d }), '.text-block'); chain.push(f.id); par = f; }
    const nb = frame(null, {}); window.updateFrameBlock(nb.id, { width: 400, height: 120 });
    window.deselectAll(); window.clearHistory?.(); window.applyZoom?.(zoom); root.scrollIntoView({ block: 'center' });
    return { root: root.id, text: text.id, row: row.id, chain, nb: nb.id, grid: gridEl?.id };
  }, { zoom, depth, grid });
  await page.waitForFunction((zoom) => { const t = document.getElementById('canvas-scaler')?.style.transform; const same = t === window.__zt; window.__zt = t; return same && (zoom === 100 || /scale/.test(t || '')); }, zoom, { polling: 150 });
  await raf(page); return { errs, ...ids };
}
/* 뿌리 기준 레이아웃 자리·크기 — 자손 전부 */
const snap = (page, root) => page.evaluate((rid) => { const r = document.getElementById(rid); const off = (el) => { let x = 0, y = 0; for (let e = el; e && e !== r; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; }; const it = {}; r.querySelectorAll('.text-block,.table-block,.frame-block,.grid-block').forEach((e) => { it[e.id] = [...off(e), e.offsetWidth, e.offsetHeight]; }); return { it, h: r.offsetHeight, w: r.offsetWidth, mode: r.dataset.freeLayout || 'stack', gaps: r.querySelectorAll(':scope > .gap-block').length }; }, root);
const sameSpots = (a, b) => { expect(Object.keys(b.it).sort()).toEqual(Object.keys(a.it).sort()); for (const k of Object.keys(a.it)) a.it[k].forEach((v, i) => expect(Math.abs(b.it[k][i] - v), `${k} 칸${i}`).toBeLessThanOrEqual(1)); };
const pickRoot = async (page, id) => { const L = await page.evaluate((id) => { const it = document.getElementById(id)._layerItem; it.scrollIntoView({ block: 'center' }); const q = it.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, id); await page.mouse.click(L[0], L[1]); await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 프레임 고름').toBe(true); };
const toFree = async (page) => { await rpTab(page, 'design'); await (await showComp(page, '#ss-to-free-btn')).click(); await expect(page.locator('#ss-to-stack-btn'), '패널이 free 로(Component 보기)').toBeVisible(); await rpTab(page, 'design'); };
const toStack = async (page) => { await rpTab(page, 'design'); await (await showComp(page, '#ss-to-stack-btn')).click(); await expect(page.locator('#ss-to-free-btn'), 'stack 으로(Component 보기)').toBeVisible(); await rpTab(page, 'design'); };   // ★기대 바뀜(C6b 이음 · 차례 5) — 옛 = #ss-to-stack-btn 곧장 click
const nbBox = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight, e.dataset.freeLayout]; }, id);

test('F1 stack → free — 자리·크기·프레임 그대로 · 자식 좌표 · 투명 간격 걷힘 · 이웃 그대로', async ({ page }) => {
  const { errs, root, text, row, nb } = await scene(page); const nb0 = await nbBox(page, nb);
  await pickRoot(page, root); const s0 = await snap(page, root); expect(s0.mode).toBe('stack'); expect(s0.gaps).toBe(3);
  await toFree(page);
  const s1 = await snap(page, root); sameSpots(s0, s1);
  expect([s1.mode, s1.gaps, s1.w], '모드·간격·폭').toEqual(['true', 0, s0.w]); expect(Math.abs(s1.h - s0.h)).toBeLessThanOrEqual(1);
  const at = await page.evaluate(([t, r]) => [t, r].map((i) => { const e = document.getElementById(i); return [e.style.position, e.dataset.offsetX === String(Math.round(parseFloat(e.style.left))), e.dataset.offsetY === String(Math.round(parseFloat(e.style.top)))]; }), [text, row]);
  expect(at).toEqual([['absolute', true, true], ['absolute', true, true]]);
  expect(await nbBox(page, nb), '이웃').toEqual(nb0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F1b 화면 자리 소수까지 그대로 — 표 줄의 화면 위치가 안 변한다', async ({ page }) => {
  const { errs, root, row } = await scene(page); await pickRoot(page, root);
  const rel = () => page.evaluate(([r, c]) => { const a = document.getElementById(r), q = a.getBoundingClientRect(), k = q.width / a.offsetWidth; return (document.getElementById(c).getBoundingClientRect().top - q.top) / k; }, [root, row]);
  const y0 = await rel(); await toFree(page); expect(Math.abs((await rel()) - y0), '반올림으로 튀지 않는다').toBeLessThan(0.02);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F2 ⌘Z 한 번에 stack · ⌘⇧Z 에 free', async ({ page }) => {
  const { errs, root } = await scene(page); await pickRoot(page, root); const s0 = await snap(page, root); await toFree(page); const s1 = await snap(page, root);
  await page.evaluate(() => window.deselectAll()); await page.keyboard.press('Meta+z');
  await expect.poll(() => snap(page, root).then((s) => s.mode), '⌘Z').toBe('stack'); const u = await snap(page, root); expect(u.gaps).toBe(3); sameSpots(s0, u);
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(() => snap(page, root).then((s) => s.mode), '⌘⇧Z').toBe('true'); sameSpots(s1, await snap(page, root));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F3 깊이 3 — 그 프레임 한 층만 바뀌고 안쪽은 stack 그대로', async ({ page }) => {
  const { errs, root, chain } = await scene(page, { depth: 3 }); await pickRoot(page, root); const s0 = await snap(page, root); await toFree(page);
  sameSpots(s0, await snap(page, root));
  expect(await page.evaluate((c) => c.map((i) => document.getElementById(i).dataset.freeLayout || 'stack'), chain)).toEqual(['stack', 'stack']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F4 줌 40 — 좌표가 줌을 안 먹는다', async ({ page }) => {
  const { errs, root } = await scene(page, { zoom: 40 }); await pickRoot(page, root); const s0 = await snap(page, root); await toFree(page);
  sameSpots(s0, await snap(page, root));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F5 전환 뒤 자식 끌기가 좌표로 된다', async ({ page }) => {
  const { errs, root, text } = await scene(page); await pickRoot(page, root); await toFree(page);
  const before = await page.evaluate((id) => document.getElementById(id).style.left, text);
  const q = await waitStableRect(page, '#' + text).then((r) => [r.left, r.top, r.width, r.height]);
  const cx = q[0] + q[2] / 2, cy = q[1] + q[3] / 2;
  await page.mouse.dblclick(cx, cy); await raf(page);  // B안(현빈 261107): 고른 프레임의 자식은 더블클릭 진입으로 잡는다(한 번 클릭은 프레임)
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + q[2] * 0.1, cy, { steps: 6 }); await page.mouse.up(); await raf(page);
  await expect.poll(() => page.evaluate((id) => parseInt(document.getElementById(id).style.left), text), '가로로 옮겨졌다').toBeGreaterThan(parseInt(before));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F6 free → stack → free 왕복 — 자리 유지 · 옛 좌표 안 되살림', async ({ page }) => {
  const { errs, root, text } = await scene(page); await pickRoot(page, root); await toFree(page); const s1 = await snap(page, root);
  await page.evaluate((id) => { const e = document.getElementById(id); e.style.top = (parseInt(e.style.top) + 3) + 'px'; }, text);   // free 에서 조금 옮긴 값 — 다음 전환이 흐름 자리로 세워야 한다
  const s1b = await snap(page, root);
  await toStack(page); const s2 = await snap(page, root);
  await toFree(page); const s3 = await snap(page, root); sameSpots(s2, s3);
  expect(s3.mode).toBe('true'); expect(s1.mode).toBe('true'); expect(s1b.it[text][1]).toBe(s1.it[text][1] + 3);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F7 다시 묶어도(rebindAll · 재오픈 길) free · 자리 유지', async ({ page }) => {
  const { errs, root } = await scene(page); await pickRoot(page, root); await toFree(page); const s1 = await snap(page, root);
  await page.evaluate(() => window.rebindAll?.()); await raf(page); const s2 = await snap(page, root); expect(s2.mode).toBe('true'); sameSpots(s1, s2);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F8 그리드 든 stack — 그리드가 프레임의 80% 로 안 줄고 ⌘Z 로 돌아온다 · 다시 묶어도 그 폭', async ({ page }) => {
  const { errs, root, grid } = await scene(page, { grid: true }); await pickRoot(page, root); const s0 = await snap(page, root);
  expect(s0.it[grid][2], '[전제] 그리드가 프레임 폭').toBe(s0.w);
  await toFree(page); const s1 = await snap(page, root); sameSpots(s0, s1); expect(s1.it[grid][2]).toBe(s0.it[grid][2]);
  await page.evaluate(() => window.deselectAll()); await page.keyboard.press('Meta+z');
  await expect.poll(() => snap(page, root).then((s) => s.mode), '⌘Z').toBe('stack'); sameSpots(s0, await snap(page, root));
  await page.keyboard.press('Meta+Shift+z'); await expect.poll(() => snap(page, root).then((s) => s.mode), '⌘⇧Z').toBe('true');
  await page.evaluate(() => window.rebindAll?.()); await raf(page); expect((await snap(page, root)).it[grid][2], '다시 묶은 뒤').toBe(s0.it[grid][2]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* 회전 상자의 자리 — 회전은 중심축이라 bbox 가 안 변해야 안 튄 것이다. 프레임 기준이 아니라 캔버스 기준으로 잰다. */
const boxes = (page, ids) => page.evaluate((ids) => { const c = document.getElementById('canvas').getBoundingClientRect(); return ids.map((i) => { const q = document.getElementById(i).getBoundingClientRect(); return [q.left - c.left, q.top - c.top, q.width, q.height]; }); }, ids);
const sameBoxes = (a, b) => a.forEach((x, i) => x.forEach((v, j) => expect(Math.abs(b[i][j] - v), `상자${i} 칸${j} ${v}→${b[i][j]}`).toBeLessThan(0.02)));
test('F9 회전한 stack — 줄 폭이 안 줄고 자식 상자가 안 튄다 · 회전 그대로 · ⌘Z', async ({ page }) => {
  const { errs, root, text, row } = await scene(page); await pickRoot(page, root);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  const deg = page.locator('#ss-rotate-deg'); await deg.fill('15'); await deg.press('Tab');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).style.transform, root), '[전제] 회전').toContain('rotate(15deg)');
  const ids = [root, text, row]; const s0 = await snap(page, root), b0 = await boxes(page, ids);
  await toFree(page); sameSpots(s0, await snap(page, root)); sameBoxes(b0, await boxes(page, ids));
  expect(await page.evaluate((id) => document.getElementById(id).style.transform, root)).toContain('rotate(15deg)');
  await page.evaluate(() => window.deselectAll()); await page.keyboard.press('Meta+z');
  await expect.poll(() => snap(page, root).then((s) => s.mode), '⌘Z').toBe('stack'); sameBoxes(b0, await boxes(page, ids));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F10 회전한 자식 — 그 자식 상자가 소수까지 안 튄다 · 회전 그대로', async ({ page }) => {
  const { errs, root, chain } = await scene(page, { depth: 2 }); const f = chain[0];
  await page.evaluate((id) => { const e = document.getElementById(id); e.classList.add('selected'); window.showFrameProperties(e); }, f);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  const deg = page.locator('#ss-rotate-deg'); await deg.fill('15'); await deg.press('Tab');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).style.transform, f), '[전제] 회전').toContain('rotate(15deg)');
  await page.evaluate(() => window.deselectAll()); await pickRoot(page, root);
  const b0 = await boxes(page, [f]); await toFree(page); sameBoxes(b0, await boxes(page, [f]));
  expect(await page.evaluate((id) => document.getElementById(id).style.transform, f)).toContain('rotate(15deg)');
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* 왕복 — 패딩·옛 저장본 꼴. 폭은 레이아웃 offsetWidth. */
const padScene = async (page, pad, old) => { const r = await scene(page); await page.evaluate(({ root, text, pad, old }) => { const f = document.getElementById(root); f.style.width = f.offsetWidth + 'px'; f.dataset.padX = String(pad); f.style.paddingLeft = f.style.paddingRight = pad + 'px'; if (old) { const t = document.getElementById(text); t.dataset.stackW = String(old); t.style.alignSelf = 'center'; window._applyStackChildWidths(f); } window.clearHistory?.(); }, { ...r, pad, old }); await pickRoot(page, r.root); return r; };
const widthOf = (page, id) => page.evaluate((id) => document.getElementById(id).offsetWidth, id);
const trip = async (page) => { await toFree(page); await toStack(page); };
test('F11 패딩 40 왕복 둘 — 자식 폭이 안 준다 · 파생 규약 그대로', async ({ page }) => {
  const { errs, root, text, nb } = await padScene(page, 40); const nb0 = await nbBox(page, nb); const w0 = await widthOf(page, text);
  expect(w0, '[전제] 패딩을 먹은 폭').toBe(await page.evaluate((id) => document.getElementById(id).clientWidth - 80, root));
  await trip(page); expect(await widthOf(page, text), '왕복 1').toBe(w0);
  await trip(page); expect(await widthOf(page, text), '왕복 2').toBe(w0);
  const nb1 = await nbBox(page, nb); expect(nb1.filter((_, i) => i !== 1), '이웃 크기·모드').toEqual(nb0.filter((_, i) => i !== 1));
  expect(Math.abs(nb1[1] - nb0[1]), '이웃 세로 — free→stack 의 정수 읽기(왕복당 1 이내)').toBeLessThanOrEqual(2);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('N2 [음성] 패딩 0 왕복 — 폭 그대로 · stackW 안 남긴다', async ({ page }) => {
  const { errs, text } = await padScene(page, 0); const w0 = await widthOf(page, text);
  await toFree(page); expect(await page.evaluate((id) => document.getElementById(id).dataset.stackW ?? null, text), 'free 에 뜻을 안 남긴다').toBeNull();
  await toStack(page); expect(await widthOf(page, text)).toBe(w0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* 62 IAL-FRAME-SIZE-PAD-01 — 옛 기대 «stackW − 2·pad»(현빈 10-11)를 지디 11505(Figma · Fixed 자식은 패딩에 안 깎임)로. N3 은 둘로 나눈다:
   N3a 옛 저장본(인라인 220 · 뜻 300 · 패딩 40)은 «열기만»으론 220 그대로 · 저장 바이트 무변 / N3b 패딩을 만지면 300 · 왕복에도 300. */
const oldSaved = async (page) => { const r = await padScene(page, 40); await page.evaluate(({ text }) => { const t = document.getElementById(text); t.dataset.stackW = '300'; t.style.width = '220px'; t.style.alignSelf = 'center'; window.clearHistory?.(); }, r); return r; };
const reopen296 = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
const bytesOf = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return [e.offsetWidth, e.getAttribute('style'), e.dataset.stackW]; }, id);
test('N3a [음성] 옛 stack 저장본 꼴(인라인 220 · stackW 300 · 패딩 40) — 열기만으론 220 그대로 · 저장 바이트 무변', async ({ page }) => {
  const { errs, text } = await oldSaved(page);
  const b0 = await bytesOf(page, text); expect([b0[0], b0[2]], '[전제] 저장본 값').toEqual([220, '300']);
  const ser0 = await page.evaluate(() => window.serializeProject()); expect(ser0, '[전제] 저장 바이트에 옛 인라인 220').toContain('width: 220px');
  await reopen296(page);
  expect(await bytesOf(page, text), '다시 열기 — 폭·인라인 style·뜻 그대로').toEqual(b0);
  expect(await page.evaluate(() => window.serializeProject()), '다시 저장 — 옛 인라인 220 그대로(열기가 다시 파생 안 함)').toContain('width: 220px');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('N3b 옛 저장본 꼴 — 패딩을 만지면 Fixed 뜻 300 으로(안 깎임) · 왕복에도 300', async ({ page }) => {
  const { errs, text } = await oldSaved(page); const read = () => page.evaluate((id) => { const e = document.getElementById(id); return [e.offsetWidth, e.dataset.stackW]; }, text);
  expect(await read(), '[전제] 저장본 값').toEqual([220, '300']);
  await padTo(page, 30); await expect.poll(read, '패딩 만짐 → 300').toEqual([300, '300']);
  await trip(page); expect(await read(), '왕복').toEqual([300, '300']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('N4 [음성] free 에서 폭을 바꾸면 그 폭이 새 뜻 — Fixed 500 그대로(패딩 40 에 안 깎임 · 62 지디 11505)', async ({ page }) => {
  const { errs, text } = await padScene(page, 40); await toFree(page);
  await page.evaluate((id) => { document.getElementById(id).style.width = '500px'; }, text);
  await toStack(page);
  expect(await page.evaluate((id) => { const e = document.getElementById(id); return [e.offsetWidth, e.dataset.stackW]; }, text)).toEqual([500, '500']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* ⌘G 틀(style.width 100%) — 도형 둘을 묶고 stack. 묶기까지 장면, stack 단추·패딩 칸은 진짜. */
const shapeWrap = async (page, w) => { await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const ids = await page.evaluate(async (w) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block');
    const mk = () => { window.deselectAll(); window.selectSection(sec); const b = new Set(sec.querySelectorAll('.frame-block')); window.addShapeBlock('rectangle'); const e = [...sec.querySelectorAll('.frame-block')].find((x) => !b.has(x)); e.style.width = w + 'px'; e.dataset.width = String(w); return e; };
    const A = mk(), B = mk(); window.deselectAll(); A.classList.add('selected'); B.classList.add('selected'); window.wrapSelectedBlocksInFrame();
    const f = A.parentElement.closest('.frame-block'); window.deselectAll(); window.clearHistory?.(); f.scrollIntoView({ block: 'center' }); return { f: f.id, a: A.id, b: B.id, sw: f.style.width }; }, w);
  await pickRoot(page, ids.f); return { errs, ...ids }; };
const padTo = async (page, v) => { const i = page.locator('#ss-padx-num'); await i.fill(String(v)); await i.press('Tab'); };
test('F12 ⌘G 틀 100% — 도형 폭 150 이 stack 에서 안 늘어난다', async ({ page }) => {
  const { errs, f, a, b, sw } = await shapeWrap(page, 150); expect(sw, '[전제] 틀 100%').toBe('100%');
  await toStack(page);
  expect([await widthOf(page, a), await widthOf(page, b)]).toEqual([150, 150]); expect(await page.evaluate((id) => document.getElementById(id).style.width, f)).toBe('100%');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F13 ⌘G 틀 100% — 도형 80 · 패딩 40·50 에서 Fixed 80 그대로(안 풀리고 안 깎임 · 62 지디 11505)', async ({ page }) => {
  const { errs, a } = await shapeWrap(page, 80);
  await toStack(page);
  await padTo(page, 40); await expect.poll(() => widthOf(page, a), '패딩 40').toBe(80);
  await padTo(page, 50); await expect.poll(() => widthOf(page, a), '패딩 50').toBe(80);
  await padTo(page, 0); await expect.poll(() => widthOf(page, a), '패딩 0').toBe(80);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* 간격 없이 붙은 자식 — 높이가 소수인 글자 바로 아래 프레임. stack→free 뒤 자리 그대로 stack 으로 돌아온다. */
const adjScene = async (page, side) => { await page.setViewportSize({ width: 1500, height: 1400 }); const errs = []; (await bootApp(page)).forEach((e) => errs.push(e));
  const r = await page.evaluate(async (side) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); const FR = '.frame-block:not([data-text-frame])';
    const within = (par, fn, sel) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par; const b = new Set(sec.querySelectorAll(sel)); fn(); const e = [...sec.querySelectorAll(sel)].find((x) => !b.has(x)); window._activeFrame = null; return e; };
    const root = within(null, () => window.addFrameBlock({ fullWidth: true }), FR); const t = within(root, () => window.addTextBlock('body', { content: '글자' }), '.text-block').closest('.frame-block[data-text-frame]'); const k = within(root, () => window.addFrameBlock({ fullWidth: false }), FR); window.updateFrameBlock(k.id, { width: 300, height: 60 });
    window.deselectAll(); window.clearHistory?.(); root.scrollIntoView({ block: 'center' }); return { root: root.id, t: t.id, k: k.id }; }, side);
  await pickRoot(page, r.root); return { errs, ...r }; };
test('F14 간격 없이 붙은 자식 — 왕복이 «나란히» 로 안 막힌다 · 폭·순서 그대로', async ({ page }) => {
  const { errs, root, t, k } = await adjScene(page); const dialogs = []; page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss(); });
  const s0 = await snap(page, root); await trip(page); expect(dialogs).toEqual([]); const s1 = await snap(page, root); expect(s1.mode).toBe('stack'); sameSpots(s0, s1);
  expect(await page.evaluate(([a, b]) => document.getElementById(a).compareDocumentPosition(document.getElementById(b)) & 4, [t, k]), '순서').toBe(4);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('N5 [음성] 정말 겹친 자식(2px 이상)은 여전히 나란함 — alert · free 그대로', async ({ page }) => {
  const { errs, root, k } = await adjScene(page); const dialogs = []; page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss(); });
  await toFree(page); await page.evaluate((id) => { const e = document.getElementById(id); e.style.top = (parseFloat(e.style.top) - 2) + 'px'; }, k);
  /* ★DEV-BASELINE-RED-4-01 — 경고는 90f24acfd(FRAME-STACK-BUTTON-NATIVE-ALERT-01)부터 네이티브 alert 이 아니라 앱 안 토스트(#editor-toast) — frame-stack-sidebyside-toast SB1 과 같은 자로 잰다 */
  await rpTab(page, 'design'); await (await showComp(page, '#ss-to-stack-btn')).click();   // ★기대 바뀜(C6b 이음 · 차례 5)
  await expect.poll(() => page.evaluate(() => { const e = document.getElementById('editor-toast'); return e?.classList.contains('show') ? e.textContent : ''; }), '나란히 토스트').toContain('나란히');
  expect(dialogs, '네이티브 대화창 0').toEqual([]);
  expect((await snap(page, root)).mode).toBe('true');
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* 자식 프레임 끌기 — 진짜 마우스. 전환한 같은 세션에서. */
const STEPS = 12;
const centerOf = (page, id) => waitStableRect(page, '#' + id).then((q) => [q.left + q.width / 2, q.top + q.height / 2, q.height]);
const dragKid = async (page, id, to) => { const c = await centerOf(page, id); await page.mouse.click(c[0], c[1]); await raf(page); await page.mouse.click(c[0], c[1]); await raf(page); await page.mouse.move(c[0], c[1]); await page.mouse.down(); for (let i = 1; i <= STEPS; i++) { await page.mouse.move(c[0] + (to[0] - c[0]) * i / STEPS, c[1] + (to[1] - c[1]) * i / STEPS); await raf(page); } await page.mouse.up(); await raf(page); };
test('F15 free 로 바꾼 뒤 자식 프레임이 좌표로 끌린다', async ({ page }) => {
  const { errs, root, k } = await adjScene(page); await toFree(page); const a = await page.evaluate((id) => document.getElementById(id).style.top, k);
  const c = await centerOf(page, k);
  await dragKid(page, k, [c[0], c[1] + c[2]]);   // 제 높이만큼 아래로 — 배율을 안 탄다 await expect.poll(() => page.evaluate((id) => parseFloat(document.getElementById(id).style.top), k), '아래로 옮겨졌다').toBeGreaterThan(parseFloat(a));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F16 왕복한 stack 의 자식 프레임이 다시 HTML5 로 끌린다 — draggable · 위치 표시 안 남음', async ({ page }) => {
  const { errs, k } = await adjScene(page); await trip(page);
  expect(await page.evaluate((id) => document.getElementById(id).getAttribute('draggable'), k)).toBe('true');
  expect(await page.evaluate((id) => [document.getElementById(id).style.position, document.getElementById(id).style.left], k)).toEqual(['', '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('F17 왕복 셋 — 자리·아래 이웃이 안 쌓인다', async ({ page }) => {
  const { errs, root, nb } = await scene(page); await pickRoot(page, root);
  const y = () => page.evaluate(([r, n]) => { const c = document.getElementById('canvas'), cr = c.getBoundingClientRect(), k = cr.width / c.offsetWidth || 1; const out = [(document.getElementById(n).getBoundingClientRect().top - cr.top) / k]; document.getElementById(r).querySelectorAll('.text-block,.table-block').forEach((e) => out.push((e.getBoundingClientRect().top - cr.top) / k)); return out; }, [root, nb]);
  const a = await y(); await trip(page); await trip(page); await trip(page); const b = await y();
  a.forEach((v, i) => expect(Math.abs(b[i] - v), `칸${i} ${v}→${b[i]}`).toBeLessThan(0.5));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('N1 [음성] free 프레임은 stack 단추 그대로 · free 단추 없음', async ({ page }) => {
  const { errs, nb } = await scene(page); await pickRoot(page, nb);
  await showComp(page, '#ss-to-stack-btn'); await expect(page.locator('#ss-to-free-btn')).toHaveCount(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
