/* frame-grid-p2a.dom.spec.js — P2 첫 묶음: 프레임 공용 길이 그리드 칸/호스트를 «보통 스택»으로 다루던 High 7 (GRID-FRAME-MODE-P2A-01)
 * 근거 = 지디 handoff/P15-grid-frame-shared-paths-census-261124.md 의 #1~#7. 규칙 하나: 칸은 «자리»지 «오브젝트»가 아니다
 *   (슬라이드 칸 sldCell 과 같은 결 — 끌어 빼기·묶기·복사·복제·지우기 0) · 호스트 직속은 언제나 칸뿐(없는 칸 0).
 * H1 칸 끌기 · H2 레이어 패널 칸 줄 끌기 · H3 칸 ⌘G/⌘⌥G · H4 호스트 진입 후 ⌘V · H5 MCP moveBlock · H6 여백 넣기 · H7 .row 안 호스트에서 칸 ⌫/⌘C⌘V/⌘D
 * 양성대조: 고치기 전 판(d411e169c)에서 H1~H7 빨강(이 파일 첫 커밋 제목). ⛔앱을 «안» 띄운다(_root-harness · 9510 무접촉).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page, { inRow = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (inRow) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '밖 글자' });
    const tOut = [...sec.querySelectorAll('.text-block')].pop(); tOut.id = 'tOut';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, cellPad: 24 }); const h = document.getElementById(id);
    for (const k of h.children) { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '80px'; k.appendChild(g); }
    if (inRow) { const row = document.createElement('div'); row.className = 'row'; row.id = 'rHost'; row.dataset.layout = 'stack'; h.before(row); row.appendChild(h); }   // 템플릿 넣기 꼴(template-system.js:597-604)
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { host: id, c0: h.children[0].id, c1: h.children[1].id };
  }, inRow);
  return { errs, ...ids };
}
const shape = (page, host) => page.evaluate((host) => {
  const h = document.getElementById(host);
  if (!h) return { gone: true };
  return { cells: [...h.children].filter(k => k.dataset.gridCell === 'true').length, strays: [...h.children].filter(k => k.dataset.gridCell !== 'true').map(k => k.className.split(' ')[0]), abs: [...h.children].filter(k => k.style.position === 'absolute').length, grids: document.querySelectorAll('#canvas [data-layout="grid"]').length };
}, host);
const OK = { cells: 2, strays: [], abs: 0, grids: 1 };
const pickOnly = (page, id) => page.evaluate((id) => { window.deselectAll(); document.getElementById(id).classList.add('selected'); window._activeFrame = document.getElementById(id); }, id);

test('H1 칸 끌기 — 고른 칸을 섹션으로 끌어도 칸은 제자리', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c0);
  const a = await waitStableRect(page, `#${s.c0}`);
  const b = await page.evaluate(() => { const r = document.querySelector('.section-block').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - 20 }; });
  await page.mouse.move(a.left + 6, a.top + 6); await page.mouse.down();
  await page.mouse.move(a.left + 20, a.top + 20, { steps: 3 }); await page.mouse.move(b.x, b.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector('.dragging'));
  expect(await page.evaluate((c0) => document.getElementById(c0)?.parentElement?.dataset.layout, s.c0), '칸의 부모 = 호스트 그대로').toBe('grid');
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

/* ★기대 바뀜(9392 merge 전 빚 · 시험 기대 · 네갭 가름 · 13141 100 78547b61d · layer-panel-items.js:950·1039): 칸 줄 끌기 = 자리 다시 채움 · «합친 칸 있는 그리드에서만» 시작 막힘(옛 P2a H2 = 늘 막음) */
test('H2 레이어 패널 — 보통 그리드 칸 줄 = 끌기 시작 됨 · 합친 칸 있는 그리드 칸 줄 = 시작 막힘(13141 100)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((c0) => {
    window.buildLayerPanel();   // 칸에 자식이 생긴 뒤의 줄(자식 있으면 묶음 머리 · 없으면 낱 줄 — 두 꼴 다 makeLayerFrameItem)
    const k0 = document.getElementById(c0), k1 = k0.nextElementSibling;
    k1.innerHTML = '';   // 칸 2 = 빈 칸(낱 줄 꼴)
    window.buildLayerPanel();
    // P1.5 ⑵-b(현빈 261124 A) — 호스트는 접힌 채 시작 · 칸 줄은 펼칠 때 그린다 ⇒ 사용자가 하듯 호스트를 펼친 뒤 잰다
    k0.parentElement._layerGroup?.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const handles = [k0._layerItem, k1._layerItem].filter(Boolean);   // ⛔closest 묶음 머리를 잡지 마라 — 그건 호스트 줄이다(호스트는 끌 수 있어야 한다)
    if (handles.length !== 2) return { noRow: true };
    return handles.map(el => { const ev = new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }); window.layerDragSrc = null; el.dispatchEvent(ev); return { prevented: ev.defaultPrevented, src: !!window.layerDragSrc }; });
  }, s.c0);
  expect(Array.isArray(r) && r.length === 2, '전제 — 칸 두 꼴(묶음 머리·낱 줄)의 레이어 줄').toBe(true);
  expect(r.every(x => !x.prevented && x.src), '보통 그리드 칸 줄 끌기 = 시작 됨(13141 100)').toBe(true);
  const m = await page.evaluate(({ host, c0 }) => {
    window.frameGridMerge(document.getElementById(host), 0, 0, 0, 1); window.buildLayerPanel();   // 합친 칸 그리드(1×2 → 한 칸)
    const h = document.getElementById(host); h._layerGroup?.classList.contains('collapsed') && h._layerGroup.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const k = [...h.children].find((x) => window.isFrameGridCell(x)); const el = k?._layerItem; if (!el) return { noRow: true };
    const ev = new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }); window.layerDragSrc = null; el.dispatchEvent(ev); return { prevented: ev.defaultPrevented, src: !!window.layerDragSrc };
  }, s);
  expect(m, '합친 칸 있는 그리드 칸 줄 끌기 = 시작 막힘(13141 100)').toEqual({ prevented: true, src: false });
  expect(s.errs).toEqual([]);
});

test('H3 칸 둘 ⌘G · ⌘⌥G — 호스트 직속에 그룹/프레임이 안 생기고 칸은 absolute 가 안 된다', async ({ page }) => {
  const s = await scene(page);
  for (const asGroup of [true, false]) {
    await page.evaluate(({ c0, c1, asGroup }) => { window.deselectAll(); document.getElementById(c0).classList.add('selected'); document.getElementById(c1).classList.add('selected'); window.wrapSelectedBlocksInFrame({ asGroup }); }, { ...s, asGroup });
    expect(await shape(page, s.host), `asGroup=${asGroup}`).toEqual(OK);
  }
  expect(s.errs).toEqual([]);
});

test('H4 호스트에 «들어간» 채 ⌘V — 붙인 것은 칸으로(호스트 직속 0)', async ({ page }) => {
  const s = await scene(page);
  /* ⌘C·⌘V 는 편집기 함수로 직접(copySelected · pasteClipboard) — 하네스의 키 ⌘V 는 붙여넣기에 안 닿았다(실측 3/3 · 글자 수 그대로) */
  const n0 = await page.evaluate(() => { window.selectBlock('tOut'); window.copySelected(); return document.querySelectorAll('.text-block').length; });
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window._enteredFrame = h; window.pasteClipboard(); }, s.host);
  expect(await page.evaluate(() => document.querySelectorAll('.text-block').length), `전제 — 붙여넣기가 실제로 됐다(전 ${n0} → +1)`).toBe(n0 + 1);
  expect(await shape(page, s.host)).toEqual(OK);
  expect(await page.evaluate((host) => [...document.getElementById(host).querySelectorAll('.text-block')].length, s.host), '붙인 글자는 칸 안에').toBe(1);
  expect(s.errs).toEqual([]);
});

test('H5 MCP moveBlock — 칸 옆으로 옮기기·칸 옮기기는 거절', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(({ c0 }) => [window.moveBlock('tOut', { afterId: c0 }), window.moveBlock('tOut', { beforeId: c0 }), window.moveBlock(c0, { afterId: 'tOut' })], s);
  expect(r, '셋 다 false').toEqual([false, false, false]);
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

test('H6 칸 뒤에 여백 넣기(우클릭 메뉴·MCP) — 여백은 칸 안 끝으로', async ({ page }) => {
  const s = await scene(page);
  const gid = await page.evaluate(({ c0 }) => window.insertGapAfterBlock(c0, 30), s);
  expect(await shape(page, s.host)).toEqual(OK);
  expect(await page.evaluate(({ gid, c0 }) => document.getElementById(gid)?.parentElement?.id === c0, { gid, c0: s.c0 }), '새 여백의 부모 = 그 칸').toBe(true);
  expect(s.errs).toEqual([]);
});

test('H7a .row 안 호스트에서 칸 하나 ⌫ — 그리드째 지우기 0', async ({ page }) => {
  const s = await scene(page, { inRow: true });
  await pickOnly(page, s.c0);
  await page.keyboard.press('Delete');
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

test('H7b .row 안 호스트에서 칸 ⌘C → ⌘V — 그리드 통째 복사 0', async ({ page }) => {
  const s = await scene(page, { inRow: true });
  await pickOnly(page, s.c0);
  await page.evaluate(() => window.copySelected());
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.querySelector('.section-block')); window._activeFrame = null; window.pasteClipboard(); });
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

test('H7c .row 안 호스트에서 칸 ⌘D — 그리드 통째 복제 0', async ({ page }) => {
  const s = await scene(page, { inRow: true });
  await pickOnly(page, s.c0);
  await page.keyboard.press('Meta+d');
  await page.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

/* ── Med 3 (근거 #8~#10) ── */
test('M8 칸 패널·손잡이 — 위치·크기·템플릿 절과 크기 손잡이가 없다(모서리 손잡이만)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(({ c0, host }) => {
    const k = document.getElementById(c0);
    window.showFrameProperties(k); window.showFrameHandles?.(k);
    const has = (id) => !!document.getElementById(id);
    const out = { cellW: has('ss-width-slider'), cellH: has('ss-height-slider'), resize: document.querySelectorAll('.ss-resize-handle').length, radius: document.querySelectorAll('.ss-radius-handle').length };
    window.hideFrameHandles?.(); window.showFrameProperties(document.getElementById(host));
    out.hostW = has('ss-width-num');   // 호스트 폭(= 옛 그리드 폭)은 그대로 · C7c 기대 고침(nk-c7c-51 C): 표준 Layout L2 가 슬라이더 걷음 · 숫자 #ss-width-num(prop-frame.js layoutSizeRowHTML w.id) = 같은 폭 칸
    return out;
  }, s);
  expect(r).toEqual({ cellW: false, cellH: false, resize: 0, radius: r.radius, hostW: true });
  expect(r.radius, '모서리 손잡이는 남는다').toBeGreaterThan(0);
  expect(s.errs).toEqual([]);
});

test('M9 updateFrameBlock(MCP) — 칸 폭·높이 · 호스트 간격·정렬·높이는 거절(이유) · 칸 정렬·칠은 받음', async ({ page }) => {
  const s = await scene(page);
  /* ★기대 바뀜(빚 · 네갭 가름): 새 그리드는 칸 인라인 폭을 더 안 씀(받은 cellStyleW "") → 칸 폭 단언 = «update_frame_block 거절 전·후 같음»(전 값과 견줌) · 거절 다섯(block-factory.js:7163) 그대로 */
  const w0 = await page.evaluate(({ c0 }) => document.getElementById(c0).style.width, s);
  const r = await page.evaluate(({ c0, host }) => ({
    cellW: window.updateFrameBlock(c0, { width: 200 }).ok,
    cellH: window.updateFrameBlock(c0, { height: 300 }).ok,
    hostGap: window.updateFrameBlock(host, { gap: 10 }).ok,
    hostAlign: window.updateFrameBlock(host, { alignItems: 'center' }).ok,
    hostH: window.updateFrameBlock(host, { height: 400 }).ok,
    cellBg: window.updateFrameBlock(c0, { bg: '#ffeecc' }).ok,
    cellStyleW: document.getElementById(c0).style.width, hostDisplay: document.getElementById(host).style.display, hostGapStyle: document.getElementById(host).style.columnGap,
  }), s);
  expect(r).toEqual({ cellW: false, cellH: false, hostGap: false, hostAlign: false, hostH: false, cellBg: true, cellStyleW: w0, hostDisplay: 'grid', hostGapStyle: '0px' });
  expect(s.errs).toEqual([]);
});

test('M10 cleanupSection — 칸이 다 빈 그리드도 지우지 않는다', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ host }) => { document.getElementById(host).querySelectorAll('.gap-block').forEach(g => g.remove()); window.cleanupSection(document.querySelector('.section-block').id); }, s);
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

/* ── Low 4 (근거 #11~#14) ── */
test('L11 칸 고르고 ⌘[ ⌘](moveSelectedBlocks) — 칸 순서 무변', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c1);
  // 키 길(⌘[ ⌘]) — moveSelectedBlocks 는 바이트 잠금(U0)이라 막음은 frame-grid.js capture 에 있다
  const order = await page.evaluate(({ host }) => {
    for (const code of ['BracketLeft', 'BracketRight', 'BracketLeft']) document.dispatchEvent(new KeyboardEvent('keydown', { code, key: code === 'BracketLeft' ? '[' : ']', metaKey: true, bubbles: true, cancelable: true }));
    return [...document.getElementById(host).children].map(k => k.id);
  }, s);
  expect(order).toEqual([s.c0, s.c1]);
  expect(s.errs).toEqual([]);
});

test('L12·L13 정렬이 칸에 alignSelf·margin 을 안 쓴다(여러 칸 정렬 · 호스트 정렬 전파)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(async ({ c0, c1 }) => {
    const ms = await import('/js/props/prop-multisel.js');   // 이미 실린 모듈과 같은 실체
    const fg = await import('/js/frame-geometry.js');
    ms.alignFlowBlock(document.getElementById(c0), 'center');
    fg.applyFrameHAlignToChild(document.getElementById(c1), 'flex-end');
    return [c0, c1].map(id => { const st = document.getElementById(id).style; return [st.alignSelf, st.margin]; });
  }, s);
  expect(r).toEqual([['', ''], ['', '']]);
  expect(s.errs).toEqual([]);
});

test('L14 칸 우클릭 메뉴 — «블록 템플릿으로 저장» 숨김 · 호스트도 숨김(#199)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(({ c0, host }) => {
    const shown = (el) => { const b = el.getBoundingClientRect(); window._openBlockContextMenu({ preventDefault() {}, stopPropagation() {}, clientX: b.left + 5, clientY: b.top + 5, target: el }, el); const it = document.getElementById('bcm-save-template'); const v = it ? it.style.display !== 'none' : null; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return v; };
    return { cell: shown(document.getElementById(c0)), host: shown(document.getElementById(host)) };
  }, s);
  expect(r).toEqual({ cell: false, host: false });   // #199(T1-15360-5-2 · 261219) 새 그리드 호스트도 줄 뺌
  expect(s.errs).toEqual([]);
});

/* ── P2 본편 ① 칸 다 지움(데이터 손실 쪽 · 지디 261124 순서 1) ── */
test('U1 칸 둘 다 골라 ⌫ — 칸·칸 안 내용이 사라지지 않는다', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ c0, c1 }) => { window.deselectAll(); document.getElementById(c0).classList.add('selected'); document.getElementById(c1).classList.add('selected'); window._activeFrame = document.getElementById(c1); }, s);
  await page.keyboard.press('Delete');
  expect(await shape(page, s.host)).toEqual(OK);
  expect(await page.evaluate(({ host }) => document.getElementById(host).querySelectorAll('.gap-block').length, s), '칸 안 내용 그대로').toBe(2);
  expect(s.errs).toEqual([]);
});

test('U2 deleteBlock(칸 id · MCP delete_block·정리) — 거절 · 호스트 id 는 그리드째 지움(의도)', async ({ page }) => {
  const s = await scene(page);
  expect(await page.evaluate(({ c0 }) => window.deleteBlock(c0), s)).toBe(false);
  expect(await shape(page, s.host)).toEqual(OK);
  expect(await page.evaluate(({ host }) => window.deleteBlock(host), s)).toBe(true);
  expect(await shape(page, s.host)).toEqual({ gone: true });
  expect(s.errs).toEqual([]);
});

test('U3 칸이 빠진 그리드(옛 저장본·모르는 길)에 넣기 — 빠진 칸을 빈 칸으로 다시 세우고 거기에(호스트 직속 0)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(({ host, c0, c1 }) => {
    const h = document.getElementById(host);
    document.getElementById(c0).remove(); document.getElementById(c1).remove();   // 칸 다 빠진 상태(로드는 고치지 않는다 — D1)
    const sec = h.closest('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = h; window.addTextBlock('body', { content: '빈 그리드로' }); window._activeFrame = null;
    const tb = [...document.querySelectorAll('.text-block')].find(e => e.textContent.includes('빈 그리드로'));
    return { inCell: !!tb?.closest('[data-grid-cell]'), cellAt: tb?.closest('[data-grid-cell]') ? [+tb.closest('[data-grid-cell]').dataset.gr, +tb.closest('[data-grid-cell]').dataset.gc] : null };
  }, s);
  expect(r).toEqual({ inCell: true, cellAt: [0, 0] });
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

/* ── P2 본편 ② 호스트 레이아웃 절 · 정렬 단추 (D6 «같은 패널») ── */
const hostPanel = (page, host) => page.evaluate((host) => { window.showFrameProperties(document.getElementById(host)); }, host);
const panel_ = (page, id) => page.evaluate((id) => { window.showFrameProperties(document.getElementById(id)); }, id);
const setNum = async (page, id, v) => { await page.evaluate(({ id, v }) => { const el = document.getElementById(id); el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, { id, v }); };

test('Y1 호스트 Layout 절 — 자유/스택 바꾸기 없음 · 열·행 수와 간격 칸이 지금 값으로', async ({ page }) => {
  const s = await scene(page);
  await hostPanel(page, s.host);
  expect(await page.evaluate(() => ({
    toFree: !!document.getElementById('ss-to-free-btn'), toStack: !!document.getElementById('ss-to-stack-btn'),
    cols: document.getElementById('ss-grid-cols')?.value, rows: document.getElementById('ss-grid-rows')?.value,
    cg: document.getElementById('ss-grid-colgap')?.value, rg: document.getElementById('ss-grid-rowgap')?.value,
  }))).toEqual({ toFree: false, toStack: false, cols: '2', rows: '1', cg: '0', rg: '0' });
  expect(s.errs).toEqual([]);
});

test('Y2 열·행 수 — 늘리면 빈 칸 · 줄이면 밖 칸 빠짐(내용 있으면 알림) · ⌘Z 한 번 = 한 바꿈', async ({ page }) => {
  const s = await scene(page);
  await hostPanel(page, s.host);
  await setNum(page, 'ss-grid-cols', 3);
  /* ★기대 바뀜(빚 · 12690 _newRowSeed · frame-grid.js:249): 늘린 새 행 = 직전 행 높이 px(옛 «auto auto») → 늘리기 «전» 직전 행 그려진 높이를 재 둠 · 줄이기 알림 단언 그대로 */
  const h0 = await page.evaluate(({ host }) => Math.round(parseFloat(getComputedStyle(document.getElementById(host)).gridTemplateRows.split(' ').pop())), s);
  await setNum(page, 'ss-grid-rows', 2);
  const grown = await page.evaluate(({ host }) => { const h = document.getElementById(host); return { cells: h.querySelectorAll(':scope > [data-grid-cell]').length, cols: h.style.gridTemplateColumns, rows: h.style.gridTemplateRows }; }, s);
  expect(grown).toEqual({ cells: 6, cols: '1fr 1fr 1fr', rows: `auto minmax(${h0}px, auto)` });
  await setNum(page, 'ss-grid-cols', 1);   // 칸 (0,1) 에 gap 내용이 있다 → 지워짐 + 알림
  const shrunk = await page.evaluate(({ host }) => ({ cells: document.getElementById(host).querySelectorAll(':scope > [data-grid-cell]').length, toast: /Cleared \d+ cells? — ⌘Z to undo/.test(document.body.innerText) }), s);  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(shrunk).toEqual({ cells: 2, toast: true });
  await page.evaluate(() => window.undo());
  expect(await page.evaluate(({ host }) => document.getElementById(host).querySelectorAll(':scope > [data-grid-cell]').length, s), '⌘Z 한 번 = 줄이기 전(6칸)').toBe(6);
  expect(s.errs).toEqual([]);
});

test('Y3 열/행 간격 — 호스트 column/row-gap 과 data-grid-*-gap 이 같이', async ({ page }) => {
  const s = await scene(page);
  await hostPanel(page, s.host);
  await setNum(page, 'ss-grid-colgap', 12);
  await setNum(page, 'ss-grid-rowgap', 30);
  expect(await page.evaluate(({ host }) => { const h = document.getElementById(host); return [h.style.columnGap, h.style.rowGap, h.dataset.gridColGap, h.dataset.gridRowGap]; }, s)).toEqual(['12px', '30px', '12', '30']);
  expect(s.errs).toEqual([]);
});

test('Y4 호스트 정렬 단추 — 호스트가 아니라 모든 칸에 · 칸은 행 높이로 계속 늘어난다', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ c1 }) => { document.getElementById(c1).querySelector('.gap-block').style.height = '200px'; }, s);   // 칸 높이를 다르게 — 늘어남이 풀리면 칸 0 이 짧아진다
  await hostPanel(page, s.host);
  await page.evaluate(() => { document.getElementById('ss-align-hcenter').click(); document.getElementById('ss-align-vcenter').click(); });
  const r = await page.evaluate(({ host, c0, c1 }) => {
    const h = document.getElementById(host), k0 = document.getElementById(c0), k1 = document.getElementById(c1);
    return { hostAI: h.style.alignItems, hostJC: h.style.justifyContent, cells: [k0, k1].map(k => [k.style.alignItems, k.style.justifyContent]), sameH: Math.round(k0.getBoundingClientRect().height) === Math.round(k1.getBoundingClientRect().height) };
  }, s);
  expect(r).toEqual({ hostAI: '', hostJC: '', cells: [['center', 'center'], ['center', 'center']], sameH: true });
  expect(s.errs).toEqual([]);
});

/* ── P2 본편 ③ Figma 내보내기 — 칸이 세로로 쌓이던 것(위험③ 변환 충실도 · Figma 실기는 미카사 몫 · 재현 장면 = tests/measure/frame-grid-figma) ── */
test('F1 Figma JSON — 그리드 = 자유 프레임 노드 하나 · 칸 = 살아 있는 자리의 자유 프레임(2열×2행) · 칸 안 글자 노드', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(async ({ host }) => {
    const h = document.getElementById(host);
    window.frameGridResize(h, 2, 2); window.frameGridSetGap(h, 'col', 20); window.frameGridSetGap(h, 'row', 10);
    const sec = h.closest('.section-block');
    [...h.children].forEach((k, i) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '칸글자' + i }); });
    window.deselectAll(); window._activeFrame = null;
    const ps = { bg: '#eeeeee', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    let found = null; const walk = (o) => { if (!o || typeof o !== 'object' || found) return; if (o.type === 'frame' && o.id === host) { found = o; return; } Object.values(o).forEach(walk); };
    walk(json);
    if (!found) return { found: false };
    const cells = [...h.children].filter(k => k.dataset.gridCell === 'true');
    const txt = (n) => JSON.stringify(n).match(/칸글자\d/g) || [];
    return {
      found: true, free: found.free, n: found.children.length,
      xs: [...new Set(found.children.map(c => c.x))].length, ys: [...new Set(found.children.map(c => c.y))].length,
      matchLive: found.children.every((c, i) => c.x === cells[i].offsetLeft && c.y === cells[i].offsetTop && c.block.width === cells[i].offsetWidth),
      cellsFree: found.children.every(c => c.block.type === 'frame' && c.block.free === true),
      texts: found.children.map(c => txt(c.block)).flat().sort(),
    };
  }, s);
  expect(r).toEqual({ found: true, free: true, n: 4, xs: 2, ys: 2, matchLive: true, cellsFree: true, texts: ['칸글자0', '칸글자1', '칸글자2', '칸글자3'] });
  expect(s.errs).toEqual([]);
});

/* F2 — 미카사 Figma 실기(261124 · d0a9836be): 칸 안 글이 안 보였다 — 칸 안 글자 틀이 «높이 0 · 폭 null» 프레임 + 그 안 글 상자가 섹션 기준 폭(716).
 *   ⇒ 노드 JSON 에서: 칸 안 어떤 노드도 높이 0 프레임이 아니고 · 글 상자(x·y·폭·높이)는 칸 상자 «안». */
test('F2 Figma JSON — 칸 안 글자: 높이 0 프레임 없음 · 글 상자 ⊂ 칸(칸 기준 폭·자리)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(async ({ host }) => {
    const h = document.getElementById(host);
    const sec = h.closest('.section-block');
    [...h.children].forEach((k, i) => { k.querySelectorAll('.gap-block').forEach(g => g.remove()); window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '칸글자' + i }); });
    window.deselectAll(); window._activeFrame = null;
    const ps = { bg: '#eeeeee', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    let f = null; const walk = (o) => { if (!o || typeof o !== 'object' || f) return; if (o.type === 'frame' && o.id === host) { f = o; return; } Object.values(o).forEach(walk); }; walk(json);
    if (!f) return { found: false };
    const bad = [];
    f.children.forEach((c, ci) => {
      const cell = c.block;
      const look = (kids, ox, oy) => kids.forEach((k) => {
        const b = k.block, x = ox + k.x, y = oy + k.y;
        if (b.type === 'frame' && !(b.height > 0)) bad.push(`칸${ci}: 높이 ${b.height} 프레임`);
        if (b.type === 'text') {
          const w = Math.min(k.w || 0, b.liveWidth || k.w || 0) || k.w;
          if (x < 0 || y < 0 || x + k.w > cell.width + 0.5 || y + (b.height || 0) > cell.height + 0.5) bad.push(`칸${ci}: 글 상자 ${x},${y},${k.w}x${b.height} ⊄ 칸 ${cell.width}x${cell.height}`);
        }
        if (b.type === 'frame' && Array.isArray(b.children)) look(b.children, x, y);
      });
      look(cell.children, 0, 0);
    });
    const texts = (JSON.stringify(f).match(/칸글자\d/g) || []).length;
    /* ③c(미카사 재실기) — 말과 산출을 맞춘다: 칸 안 글 = 칸 노드의 «직계» 글 블럭(사이 프레임 0) + noClip(렌더러 글 상자 자르기 끔 · 렌더러 쪽은 유닛 figma-grid-cell-text-noclip) */
    const direct = f.children.map((c) => c.block.children.filter((k) => k.block.type === 'text').map((k) => ({ direct: true, noClip: k.block.noClip === true })));
    const nested = f.children.some((c) => c.block.children.some((k) => k.block.type === 'frame'));
    const cellNoClip = f.children.map((c) => c.block.noClip === true);   // ③d — 칸 프레임도(앱은 칸이 자라 안 자른다)
    return { found: true, bad, texts, direct, nested, cellNoClip, hostNoClip: f.noClip === true };
  }, s);
  expect(r).toEqual({ found: true, bad: [], texts: 2, direct: [[{ direct: true, noClip: true }], [{ direct: true, noClip: true }]], nested: false, cellNoClip: [true, true], hostNoClip: false });
  expect(s.errs).toEqual([]);
});

/* ── P2 B2 track 크기 · 칸 합치기/풀기 (대조표 A 열 비율·행 높이 · C 칸 머리 · F 합치기/풀기) ── */
test('Z1 열 비율 «1:2:1» · 행 높이(px / 비우면 auto) — 호스트 track 이 바뀐다 · 잘못된 비율은 안 먹는다', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ host }) => window.frameGridResize(document.getElementById(host), 3, 2), s);
  await hostPanel(page, s.host);
  expect(await page.evaluate(() => [!!document.getElementById('ss-grid-ratio'), !!document.getElementById('ss-grid-rowh-0'), !!document.getElementById('ss-grid-rowh-1')]), '입력 칸').toEqual([true, true, true]);
  await setNum(page, 'ss-grid-ratio', '1:2:1');
  await setNum(page, 'ss-grid-rowh-1', 150);
  const a = await page.evaluate(({ host }) => [document.getElementById(host).style.gridTemplateColumns, document.getElementById(host).style.gridTemplateRows], s);
  expect(a).toEqual(['1fr 2fr 1fr', 'auto minmax(150px, auto)']);
  await setNum(page, 'ss-grid-ratio', '1:x');   // 열 수와 안 맞음 · 숫자 아님 → 그대로
  await setNum(page, 'ss-grid-rowh-1', '');      // 비움 → auto
  const b = await page.evaluate(({ host }) => [document.getElementById(host).style.gridTemplateColumns, document.getElementById(host).style.gridTemplateRows], s);
  expect(b).toEqual(['1fr 2fr 1fr', 'auto auto']);
  expect(s.errs).toEqual([]);
});

test('Z2 칸 패널 — 자유/스택 바꾸기 없음 · 칸 머리(R·C · span) · 합치기/풀기 단추', async ({ page }) => {
  const s = await scene(page);
  await panel_(page, s.c0);
  expect(await page.evaluate(() => ({ toFree: !!document.getElementById('ss-to-free-btn'), head: document.getElementById('ss-gcell-at')?.textContent.trim(), right: !!document.getElementById('ss-gcell-merge-right'), down: !!document.getElementById('ss-gcell-merge-down'), un: !!document.getElementById('ss-gcell-unmerge') })))
    .toEqual({ toFree: false, head: 'Cell A•1', right: true, down: true, un: true });   // 12800 — 칸 머리 = 보이는 이름(옛 «칸 1·1»)
  expect(s.errs).toEqual([]);
});

test('Z3 오른쪽과 합치기 — 앵커 span 2 · 가려진 칸 빠짐(내용 지움 · 알림 0 = 현빈 13613·13617) · ⌘Z 한 번 · 풀기 = 빈 칸 다시', async ({ page }) => {
  const s = await scene(page);
  await panel_(page, s.c0);
  await page.evaluate(() => document.getElementById('ss-gcell-merge-right').click());
  const m = await page.evaluate(({ host, c0 }) => { const h = document.getElementById(host), k = document.getElementById(c0); return { cells: h.querySelectorAll(':scope > [data-grid-cell]').length, span: [k.dataset.grs, k.dataset.gcs], col: k.style.gridColumn, toast: document.body.innerText.includes('내용이 지워졌어요') }; }, s);
  /* ★기대 바뀜(현빈 확정 13613·13617 · 대성): 새 그리드 합치기 = 엑셀 꼴 · 알림 0(합친 뒤 토스트·경고 0) → toast false · 내용 지움·⌘Z 기대는 그대로 */
  expect(m).toEqual({ cells: 1, span: ['1', '2'], col: '1 / span 2', toast: false });
  await page.evaluate(() => window.undo());
  expect(await page.evaluate(({ host }) => document.getElementById(host).querySelectorAll(':scope > [data-grid-cell]').length, s), '⌘Z 한 번 = 합치기 전').toBe(2);
  await panel_(page, s.c0);
  await page.evaluate(() => document.getElementById('ss-gcell-merge-right').click());
  await panel_(page, s.c0);
  await page.evaluate(() => document.getElementById('ss-gcell-unmerge').click());
  const u = await page.evaluate(({ host, c0 }) => { const h = document.getElementById(host), k = document.getElementById(c0); return { cells: h.querySelectorAll(':scope > [data-grid-cell]').length, span: [k.dataset.grs, k.dataset.gcs] }; }, s);
  expect(u).toEqual({ cells: 2, span: ['1', '1'] });
  expect(await shape(page, s.host)).toEqual(OK);
  expect(s.errs).toEqual([]);
});

/* ── P2 B3 캔버스 손잡이(대조표 F · 옛 그리드 거터 끌기·끝 ＋) — 호스트를 고르면 오버레이(#ss-handles-overlay)에 선다 · 저장·내보내기에 안 샌다 ── */
const pickHost = async (page, host) => { await waitStableRect(page, `#${host}`);   /* 배율 맞추기가 늦게 끝나면 끄는 도중 배율이 바뀌어 캔버스 px 환산이 어긋났다(전수 묶음에서만 1회씩 · 단독 초록) */
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host); await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .fg-gutter').length > 0); };
const gut = (page) => page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay .fg-gutter:not(.fg-gutter-end)')].map(g => { const r = g.getBoundingClientRect(); return { ax: g.dataset.axis, i: +g.dataset.i, cx: g.dataset.axis === 'row' ? r.left + r.width / 4 : r.left + r.width / 2, cy: g.dataset.axis === 'col' ? r.top + r.height / 4 : r.top + r.height / 2 }; }));   // 경계만 · 누름 자리는 열·행 손잡이가 겹치는 «가운데 교차»를 피해 1/4 자리(마지막 행 «아래 끝» 손잡이는 따로 셈)
test('K1 호스트 고름 → 열·행 경계 손잡이(C-1 · R-1)가 칸 사이 간격 가운데 · ＋ 둘 · 고름 풀면 걷힘 · 캔버스 HTML 에 0', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ host }) => { const h = document.getElementById(host); window.frameGridResize(h, 3, 2); window.frameGridSetGap(h, 'col', 20); window.frameGridSetGap(h, 'row', 10); }, s);
  await pickHost(page, s.host);
  const g = await gut(page);
  expect([g.filter(x => x.ax === 'col').length, g.filter(x => x.ax === 'row').length]).toEqual([2, 1]);
  const mid = await page.evaluate(({ host }) => { const k = [...document.getElementById(host).children]; const a = k[0].getBoundingClientRect(), b = k[1].getBoundingClientRect(), d = k[3].getBoundingClientRect(); return { col0: (a.right + b.left) / 2, row0: (a.bottom + d.top) / 2 }; }, s);
  expect(Math.abs(g.find(x => x.ax === 'col' && x.i === 0).cx - mid.col0), '열 0|1 경계 = 간격 가운데(x)').toBeLessThan(2);
  expect(Math.abs(g.find(x => x.ax === 'row' && x.i === 0).cy - mid.row0), '행 0|1 경계 = 간격 가운데(y)').toBeLessThan(2);
  expect(await page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .fg-add').length)).toBe(2);
  expect(await page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .fg-gutter-end[data-axis="row"]').length), '마지막 행 아래 끝 손잡이 하나').toBe(1);
  expect(await page.evaluate(() => /fg-gutter|fg-add/.test(document.getElementById('canvas').innerHTML)), '캔버스(저장 대상)에 손잡이 0').toBe(false);
  await page.evaluate(() => { window.deselectAll(); window.hideFrameHandles(); });
  expect(await page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .fg-gutter, #ss-handles-overlay .fg-add').length)).toBe(0);
  expect(s.errs).toEqual([]);
});
test('K2 열 경계 끌기 → 왼쪽 열 넓어지고 오른쪽 좁아짐(합 그대로) · ⌘Z 한 번에 되돌림', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s.host);
  const w0 = await page.evaluate(({ c0, c1 }) => [document.getElementById(c0).offsetWidth, document.getElementById(c1).offsetWidth], s);
  const g = (await gut(page)).find(x => x.ax === 'col' && x.i === 0);
  const sc = await page.evaluate(({ host }) => { const h = document.getElementById(host); return h.getBoundingClientRect().width / h.offsetWidth; }, s);
  await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx + 20, g.cy, { steps: 4 }); await page.mouse.move(g.cx + 60, g.cy, { steps: 6 }); await page.mouse.move(g.cx + 60, g.cy); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r(true)))); await page.mouse.up();   // 끝 자리 이동을 한 번 더 + 한 프레임 — 부하에서 마지막 mousemove 가 놓기보다 늦던 것(srv load 12 · 5px 어긋남 1회)
  const w1 = await page.evaluate(({ c0, c1 }) => [document.getElementById(c0).offsetWidth, document.getElementById(c1).offsetWidth], s);
  expect(Math.abs((w1[0] - w0[0]) - 60 / sc), '왼쪽 열 = 끈 만큼(캔버스 px)').toBeLessThan(3);
  expect(Math.abs((w1[0] + w1[1]) - (w0[0] + w0[1])), '두 열 합 그대로').toBeLessThan(2);
  await page.evaluate(() => window.undo());
  const w2 = await page.evaluate(({ c0, c1 }) => [document.getElementById(c0).offsetWidth, document.getElementById(c1).offsetWidth], s);
  expect(w2, '⌘Z 한 번').toEqual(w0);
  expect(s.errs).toEqual([]);
});
test('K3 행 경계 끌기 → 그 행 최소 높이(px) · K4 끝 ＋ → 열·행 하나씩 늘고 ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ host }) => window.frameGridResize(document.getElementById(host), 2, 2), s);
  await pickHost(page, s.host);
  const g = (await gut(page)).find(x => x.ax === 'row' && x.i === 0);
  const h0 = await page.evaluate(({ c0 }) => document.getElementById(c0).offsetHeight, s);
  const sc = await page.evaluate(({ host }) => { const h = document.getElementById(host); return h.getBoundingClientRect().width / h.offsetWidth; }, s);
  await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx, g.cy + 20, { steps: 4 }); await page.mouse.move(g.cx, g.cy + 50, { steps: 6 }); await page.mouse.move(g.cx, g.cy + 50); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r(true)))); await page.mouse.up();
  const r = await page.evaluate(({ host, c0 }) => ({ rows: document.getElementById(host).style.gridTemplateRows, h: document.getElementById(c0).offsetHeight }), s);
  expect(r.rows.startsWith('minmax(')).toBe(true);
  expect(Math.abs(r.h - (h0 + 50 / sc))).toBeLessThan(3);
  await pickHost(page, s.host);
  const add = await page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay .fg-add')].map(b => b.dataset.axis));
  expect(add.sort()).toEqual(['col', 'row']);
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]').click());
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]').click());
  const n = await page.evaluate(({ host }) => window.readFrameGrid(document.getElementById(host)), s);
  expect([n.cols.length, n.rows.length]).toEqual([3, 3]);
  await page.evaluate(() => window.undo());
  expect(await page.evaluate(({ host }) => window.readFrameGrid(document.getElementById(host)).rows.length, s), '⌘Z 한 번 = ＋ 하나').toBe(2);
  expect(s.errs).toEqual([]);
});

/* ── P2 B4a 행·열 머리띠(옛 그리드 t3-04 U2a) — 끌어 순서 바꾸기 · 눌러 고르고 ⌫ = 그 행/열 지우기 ── */
const bands = (page) => page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay .fg-band')].map(b => { const r = b.getBoundingClientRect(); return { ax: b.dataset.axis, i: +b.dataset.i, cx: r.left + r.width / 2, cy: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
const labelAt = (page, host) => page.evaluate((host) => { const out = {}; [...document.getElementById(host).children].forEach(k => { const t = k.querySelector('.text-block'); if (t) out[t.textContent.trim()] = `${k.dataset.gr},${k.dataset.gc}`; }); return out; }, host);
async function gridAB(page, s, C = 2, R = 1) {
  await page.evaluate(({ host, C, R }) => {
    const h = document.getElementById(host); window.frameGridResize(h, C, R);
    const sec = h.closest('.section-block');
    [...h.children].forEach(k => { k.querySelectorAll('.gap-block').forEach(g => g.remove()); window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: `T${k.dataset.gr}${k.dataset.gc}` }); });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
  }, { host: s.host, C, R });
}
test('V1 머리띠 — 열마다 위 · 행마다 왼쪽 · 호스트 상자 밖 · 고름 풀면 걷힘', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 3, 2);
  await pickHost(page, s.host);
  const b = await bands(page);
  expect([b.filter(x => x.ax === 'col').length, b.filter(x => x.ax === 'row').length]).toEqual([3, 2]);
  const hr = await page.evaluate(({ host }) => { const r = document.getElementById(host).getBoundingClientRect(); return { t: r.top, l: r.left }; }, s);
  expect(b.filter(x => x.ax === 'col').every(x => x.b <= hr.t + 0.5), '열 머리띠 = 호스트 위').toBe(true);
  expect(b.filter(x => x.ax === 'row').every(x => x.r <= hr.l + 0.5), '행 머리띠 = 호스트 왼쪽').toBe(true);
  await page.evaluate(() => { window.deselectAll(); window.hideFrameHandles(); });
  expect(await page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .fg-band').length)).toBe(0);
  expect(s.errs).toEqual([]);
});
test('V2 열 머리띠 끌어 옮기기 — 내용이 열째 옮겨진다 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 3, 1);
  await pickHost(page, s.host);
  const b = (await bands(page)).filter(x => x.ax === 'col');
  await page.mouse.move(b[0].cx, b[0].cy); await page.mouse.down(); await page.mouse.move(b[0].cx + 10, b[0].cy, { steps: 3 });
  await page.mouse.move(b[2].r - 2, b[2].cy, { steps: 10 }); await page.mouse.move(b[2].r - 2, b[2].cy); await page.mouse.up();
  expect(await labelAt(page, s.host), 'T00 이 맨 끝 열로').toEqual({ T00: '0,2', T01: '0,0', T02: '0,1' });
  await page.evaluate(() => window.undo());
  expect(await labelAt(page, s.host), '⌘Z 한 번').toEqual({ T00: '0,0', T01: '0,1', T02: '0,2' });
  expect(s.errs).toEqual([]);
});
test('V3 머리띠 눌러 고르고 ⌫ — 그 열 지움(내용 있으면 알림) · ⌘Z 한 번 · 마지막 열은 막음', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 2, 1);
  await pickHost(page, s.host);
  let b = (await bands(page)).filter(x => x.ax === 'col');
  await page.mouse.click(b[0].cx, b[0].cy);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay > .fg-range'));   // 12795 — 고름 표지 = 머리띠 칠 → 옛 범위 상자
  await page.keyboard.press('Delete');
  const a = await page.evaluate(({ host }) => ({ cols: window.readFrameGrid(document.getElementById(host)).cols.length, toast: /Cleared \d+ cells? — ⌘Z to undo/.test(document.body.innerText) }), s);  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(a).toEqual({ cols: 1, toast: true });
  expect(await labelAt(page, s.host), '남은 열 = 옛 1열이 0열로').toEqual({ T01: '0,0' });
  await page.evaluate(() => window.undo());
  expect(await page.evaluate(({ host }) => window.readFrameGrid(document.getElementById(host)).cols.length, s), '⌘Z 한 번').toBe(2);
  await page.evaluate(({ host }) => window.frameGridResize(document.getElementById(host), 1, 1), s);
  await pickHost(page, s.host);
  b = (await bands(page)).filter(x => x.ax === 'col');
  await page.mouse.click(b[0].cx, b[0].cy);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay > .fg-range'));   // 12795 — 고름 표지 = 머리띠 칠 → 옛 범위 상자
  await page.keyboard.press('Delete');
  expect(await page.evaluate(({ host }) => ({ cols: window.readFrameGrid(document.getElementById(host)).cols.length, toast: document.body.innerText.includes("Can't delete the last column") }), s)).toEqual({ cols: 1, toast: true });   // ★뜻 바뀜 까닭(지디 261225 A 한→영 · 탑 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(s.errs).toEqual([]);
});
test('V4 합친 칸을 찢는 옮기기는 막는다(옛 그리드 Q2)', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 3, 1);
  const r = await page.evaluate(({ host }) => { const h = document.getElementById(host); window.frameGridMerge(h, 0, 0, 0, 1); return window.frameGridMoveTrack(h, 'col', 2, 1); }, s);
  expect(r.ok).toBe(false);
  expect(await page.evaluate(({ host }) => [...document.getElementById(host).children].map(k => `${k.dataset.gc}/${k.dataset.gcs}`), s)).toEqual(['0/2', '2/1']);
  expect(s.errs).toEqual([]);
});

/* ── P2 B4b 칸 범위 복사/붙여넣기(옛 t3-04 U2b) — ⛔하네스 키 ⌘V 는 붙여넣기에 안 닿는다 ⇒ 함수 직접 + «붙여넣기 됐다» 전제 ── */
const pickCells = (page, ids) => page.evaluate((ids) => { window.deselectAll(); ids.forEach(id => document.getElementById(id).classList.add('selected')); window._activeFrame = document.getElementById(ids[ids.length - 1]); }, ids);
const cellIdAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => [...document.getElementById(host).children].find(k => +k.dataset.gr === r && +k.dataset.gc === c)?.id, { host, r, c });
test('R1 칸 둘 복사 → 다른 칸에 붙이기 — 내용·칸 꾸밈째 · 새 id · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 2, 2);
  await page.evaluate(({ c0 }) => { const k = document.getElementById(c0); k.dataset.bg = '#ffeecc'; k.style.background = '#ffeecc'; }, s);
  const a = [await cellIdAt(page, s.host, 0, 0), await cellIdAt(page, s.host, 0, 1)];
  await pickCells(page, a);
  expect(await page.evaluate(() => window.frameGridCopyCells()), '복사 = 칸 범위').toBe(true);
  const tgt = await cellIdAt(page, s.host, 1, 0);
  await pickCells(page, [tgt]);
  const n0 = await page.evaluate(() => document.querySelectorAll('.text-block').length);
  expect(await page.evaluate(() => window.frameGridPasteCells())).toBe(true);
  expect(await page.evaluate(() => document.querySelectorAll('.text-block').length), '전제 — 붙여넣기가 실제로 됐다(옛 두 칸 글 지우고 둘 넣음 = 수 그대로)').toBe(n0);
  expect(await labelAt(page, s.host)).toEqual({ T00: '1,0', T01: '1,1' });
  const r = await page.evaluate(({ host }) => { const h = document.getElementById(host); const ids = [...h.querySelectorAll('[id]')].map(e => e.id); const k10 = [...h.children].find(k => k.dataset.gr === '1' && k.dataset.gc === '0'); return { uniq: new Set(ids).size === ids.length, bg: k10.dataset.bg }; }, s);
  expect(r).toEqual({ uniq: true, bg: '#ffeecc' });
  await page.evaluate(() => window.undo());
  expect(await labelAt(page, s.host), '⌘Z 한 번').toEqual({ T00: '0,0', T01: '0,1', T10: '1,0', T11: '1,1' });
  expect(s.errs).toEqual([]);
});
test('R2 그리드 밖으로 넘치는 칸은 버림(알림) · R3 뒤에 다른 복사가 있으면 칸 범위 붙여넣기 안 함', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 2, 1);
  await pickCells(page, [await cellIdAt(page, s.host, 0, 0), await cellIdAt(page, s.host, 0, 1)]);
  await page.evaluate(() => window.frameGridCopyCells());
  await pickCells(page, [await cellIdAt(page, s.host, 0, 1)]);
  expect(await page.evaluate(() => window.frameGridPasteCells())).toBe(true);
  expect(await page.evaluate(() => document.body.innerText.includes('그리드 밖')), '넘친 칸 알림').toBe(true);
  expect(await labelAt(page, s.host), '0,1 = 첫 칸 글 · 넘친 둘째는 버림').toEqual({ T00: '0,1' });
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('tOut'); window.copySelected(); });   // 뒤에 블럭 복사
  await pickCells(page, [await cellIdAt(page, s.host, 0, 0)]);
  expect(await page.evaluate(() => window.frameGridPasteCells()), '최신 클립이 블럭이면 칸 범위 붙여넣기 거짓').toBe(false);
  expect(s.errs).toEqual([]);
});
test('R4 키 ⌘C 가 칸 범위 복사에 닿는다(⌘V 는 하네스가 못 닿아 함수로 잼)', async ({ page }) => {
  const s = await scene(page);
  await gridAB(page, s, 2, 1);
  await pickCells(page, [await cellIdAt(page, s.host, 0, 0)]);
  await page.keyboard.press('Meta+c');
  expect(await page.evaluate(() => window.frameGridClipInfo?.()), '⌘C = 칸 범위 클립 1×1').toEqual({ h: 1, w: 1, fresh: true });
  expect(s.errs).toEqual([]);
});
