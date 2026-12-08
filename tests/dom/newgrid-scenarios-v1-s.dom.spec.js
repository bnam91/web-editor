/* newgrid-scenarios-v1-s.dom.spec.js — 현빈 13407 · 지디 · 시나리오 시험 v1 · 시험 손 = ds(고친 손 아님)
 *   근거 = /tmp/ds-scenarios-v1.md(현빈 13147 · 13152 범위 · 13154·13156 «레이어 확인» 칸) · S1~S11 한 시나리오 = test 하나
 *   사용자 손(넣기·글 치기·[+]·거터·합치기/풀기·피커·균등·프리셋·끌기·⌘C/⌘V·⌘D·⌘Z/⇧⌘Z·내보내기 단추) = 진짜 page.mouse / page.keyboard
 *   장면 꾸밈(섹션 하나 · 아래 글 · 칸 바탕색 · 열 비율 같은 «시나리오 요점 아닌» 것)만 window API
 *   S1  3열 아이콘+글: 단추로 넣기 → 피커 3×1 → 칸마다 아이콘(메뉴)·제목(h2)·본문 치기 → 아이콘 자석(왼·가운데 붙음 · align-self) → 열 간격 40 = 칸 사이 같음 → 미리보기 = 3칸 한 줄·같은 너비·글 그대로
 *   S2  2×2 이미지+캡션: 칸마다 에셋(Square·Wide 메뉴) = 칸 안 너비 × 프리셋 비율 · 캡션 치기 → 가운데 정렬 단추 = text-align center
 *   S3  표처럼: 4×3 · 첫 행 머리 글 · 나머지 숫자 → 행 높이 칸 셋 80 = 행마다 칸 높이 같음 · 칸 테두리 1 = 선 층(.fg-lines) 그려짐
 *   S4  합치기: 3×3 · A•1 오른쪽과 합치기 ×2 = 머리 띠(3칸 · 칸 7) → 띠 안 글 → 풀기 = 칸 9 · 글 A•1 → ⌘Z = 다시 띠 · 글 그대로
 *   S5  행 [+] ×4: 2×1 → 행 5 · 새 행 높이 = 직전 행(기본 222 · 13249 ① · 12690) · 행 사이 24 같음 → 칸 10 다 글 → 행 사이 그대로
 *   S6  에셋 비율: 칸 A 에셋(Square) → 패널 Wide = 칸 너비 × 575/860 → 칸 밖(아래 글 아래)으로 끌어 빼기 = 그리드 밖 · 크기 그대로 → 칸 B 에 다시 넣기 = 칸 B 안 · 칸 너비 안
 *   S7  거터: 칸 고른 채 거터 +60 → 50:50 4px 모자란 자리 = 같음(자석) → 피커 3×1 → «균등» = 세 열 같음 → 열 [+] = 새 열 너비 = 다른 열
 *   S8  복붙·되돌리기: 칸 A 글 ⌘C → 칸 B 글 고름 ⌘V = 칸 B 안 · 그리드 ⌘D = 그리드 둘 → ⌘Z 한 칸씩(복제 → 붙임) → ⇧⌘Z 한 칸씩
 *   S9  저장·다시 열기: 3×2 · 글 · 합침(진짜) · 비율·칸 정렬(꾸밈) → 다시 열기 = 칸 이름·자리·span·정렬·크기·글 그대로 · 레이어 그리드 줄·칸 줄 처음 접힘
 *   S10 내보내기(PNG 만 · Figma = 지금 범위 밖 «sometime»): 섹션 «이 섹션 내보내기» 진짜 클릭 → PNG 폭·높이 = 섹션 · 칸 바탕색 상자 = 화면 칸 자리(±2)
 *   S11 피커: 2×2 → 3×2 → 2×3 · 칸 안 글이 제 자리(gr·gc) 따라감 · 비율 1:3 친 뒤 «균등» = 두 열 같음
 *   끝마다 «레이어 확인» layerCheck = 이름(Grid · A•1 꼴) · 순서 = 캔버스 읽는 순서 · 캔버스 고름 = 레이어 줄 고름·스크롤·부모 펼침 · ⌘Z/⇧⌘Z 뒤 레이어 = 캔버스 · 다시 열기 뒤 같음 + 그리드·칸 줄 처음 접힘(/tmp/FIGMA-13111.md ①)
 *   ⚠️하네스 한계(electronAPI 가짜): «앱 닫고 다시 열기» = serializeProject → applyProjectData(진짜 프로젝트 여는 길 · layer-89-92 N93 · cellname-139 C4 꼴) · 파일 저장 ⌘S 는 못 잼
 * ⛔고정 대기 0 · ⛔점 옮겨 초록 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { clickAt, freePointOn } = require('./_click-at.js');

test.describe.configure({ timeout: 240000 });

const DOT = '•';
const BLK = '.text-block, .asset-block, .icon-circle-block';
const NEW_GAP = 24;   // js/frame-grid.js FRAME_GRID_NEW_GAP — 단추로 넣은 그리드 열·행 간격
const ROW0 = 222;   // 새 그리드 기본 행 높이(13249 ① · 0f710619a) — 판62 대성·네갭: 옛 «빈 행 최소 72» 기대는 이것·12690 과 부딪힘
const COL_GAP = 40;   // S1 사용자가 치는 열 간격
const ROW_H = 80;     // S3 사용자가 치는 행 높이
const CANVAS_REF_W = 860;   // 에셋 프리셋 높이의 기준 폭(js/drag-utils.js ASSET_PRESETS · 860 기준)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const cssId = (id) => `[id="${id}"]`;
const design = (desc) => test.info().annotations.push({ type: '설계 기대', description: desc });

/* ══ 장면 · 고르기 · 넣기 ══════════════════════════════════════════════ */
async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const sec = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return sec.id;
  });
  await settle(page);
  return { errs, sec };
}
/* 툴바 «그리드(새)» 진짜 클릭 → 새 호스트 id */
async function insertGrid(page) {
  const before = await page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].map((h) => h.id));
  await clickUI(page, '#fp-newgrid-btn', '그리드(새) 단추');
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length), { message: '단추 = 새 그리드 1' }).toBe(before.length + 1);
  const host = await page.evaluate((before) => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].find((h) => !before.includes(h.id)).id, before);
  await settle(page);
  return host;
}
/* 수지 판58 — C7c 합친 머리: 칸 선·블럭 배경·칸 합치기·열 비율·행 높이 = Component 탭 · 칸 수 피커·간격 = Design(Layout) (탑 판정 · 13427 ③)
   → 우측 패널 칸이 지금 보기에서 숨었으면 다른 탭(Design|Component)을 진짜 클릭해 보이게(_comp-tab.js rpTab 꼴 · 이 파일 안 · 바탕 162f0f158 에 그 파일 없음) · 두 탭 다 안 보이면 빨강 */
async function panelShow(page, sel, label) {
  const vis = () => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
  if (await vis()) return;
  const inPanel = await page.evaluate((s) => !!document.querySelector(s)?.closest('#panel-right'), sel);
  if (!inPanel) return;
  for (const k of ['component', 'design']) {
    const t = `#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`;
    const ok = await page.evaluate((t) => { const e = document.querySelector(t); return !!e && !e.disabled && e.getAttribute('aria-selected') !== 'true' && e.getClientRects().length > 0; }, t);
    if (!ok) continue;
    const r = await waitStableRect(page, t); await clickAt(page, r.cx, r.cy, { sel: `${t}, ${t} *` }, { label: `패널 ${k} 탭(${label})` }); await frames2(page);
    if (await vis()) return;
  }
  expect(await vis(), `[전제] ${label}(${sel}) — Design·Component 어느 탭에서도 안 보임 = UI 없음 = 결함 후보`).toBe(true);
}
/* 패널·툴바 단추 진짜 클릭(누르기 직전 elementFromPoint) */
async function clickUI(page, sel, label) {
  const loc = page.locator(sel);
  await expect(loc, `[전제] ${label} 있음(${sel}) — 없으면 UI 없음 = 결함 후보`).toHaveCount(1);
  await panelShow(page, sel, label);
  await loc.scrollIntoViewIfNeeded();
  const r = await waitStableRect(page, sel);
  await page.mouse.move(r.cx, r.cy);
  const hit = await clickAt(page, r.cx, r.cy, { sel: `${sel}, ${sel} *` }, { label });   // 단추 안 아이콘(svg line)을 맞혀도 그 단추 — fp-new-grid-btn.dom.spec.js:23 꼴(수지 판55 «맞힌 요소 line»)
  await frames2(page);
  return hit;
}
/* 숫자 칸 진짜 치기: 세 번 클릭 → ⌘A → 값 → Enter */
async function typeNum(page, sel, v, label = sel) {
  const loc = page.locator(sel);
  await expect(loc, `[전제] ${label} 있음`).toHaveCount(1);
  await panelShow(page, sel, label);
  await loc.scrollIntoViewIfNeeded();
  const r = await waitStableRect(page, sel);
  await page.mouse.click(r.cx, r.cy, { clickCount: 3 });
  await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter');
  await frames2(page);
}
/* 툴바 펼침 메뉴(dd = fp-text-dropdown | fp-asset-dropdown) → 항목(onclick 머리) 진짜 클릭 */
async function addMenu(page, dd, item, label) {
  await clickUI(page, `#${dd} > .fp-dropdown-trigger`, `툴바 ${dd}`);
  const sel = `#${dd} .fp-menu-item[onclick^="${item}"]`;
  await expect(page.locator(sel), `[전제] 메뉴 ${label} 보임`).toBeVisible();
  await clickUI(page, sel, `메뉴 ${label}`);
}
/* 캔버스 요소를 누를 점 — 캔버스 창 밖이면 그리로 굴림(사용자가 굴리는 것) · 멈춘 사각형 · 그 요소를 맞히는 점 */
async function pointOn(page, id) {
  await page.evaluate((id) => { const e = document.getElementById(id), w = document.getElementById('canvas-wrap'); const r = e.getBoundingClientRect(), b = w.getBoundingClientRect();
    if (r.top < b.top || r.bottom > b.bottom) e.scrollIntoView({ block: 'center', behavior: 'instant' }); }, id);
  await settle(page);
  await waitStableRect(page, cssId(id));
  return freePointOn(page, cssId(id));
}
const isSel = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return false;
  if (e.classList.contains('frame-block')) return window._activeFrame === e && !e.querySelector('.selected');
  return e.classList.contains('selected'); }, id);
/* 진짜 클릭(via = 누를 요소 · 기본 자기)·Esc(한 겹 올라가기 frameGridEscUp)로 id 를 고름 — 상태를 보고 한 걸음씩(눈 감은 횟수 0) */
async function selectEl(page, id, via = id, label = id) {
  for (let i = 0; i < 8 && !(await isSel(page, id)); i++) {   // 겹마다 한 클릭(그리드 → 칸 → 글) · Esc 걸음 포함
    const inside = await page.evaluate((id) => { const t = document.getElementById(id); return !!t.querySelector('.selected') || !!(window._activeFrame && window._activeFrame !== t && t.contains(window._activeFrame)) || !!t.querySelector('.editing'); }, id);
    if (inside) await page.keyboard.press('Escape');
    else {   /* 수지 판56 — 첫 클릭 = 바깥(97 설계: 아직 안 들어간 프레임이 누름을 받음) → 그 바깥 고름 확인 → 다음 클릭에 한 겹 안 · 마지막 = via 자기(기대 그대로 · 누름 점 그대로) */
      const [x, y] = await pointOn(page, via);
      const h = await page.evaluate(({ x, y, via }) => { const e = document.elementFromPoint(x, y), v = document.getElementById(via); if (!e || !v) return { kind: 'none', d: e ? e.id || e.tagName : null };
        if (e === v || v.contains(e)) return { kind: 'self' };
        const f = e.closest('.frame-block'); return f && f.contains(v) && f !== v ? { kind: 'outer', id: f.id } : { kind: 'other', d: e.id || (typeof e.className === 'string' ? e.className : e.tagName) }; }, { x, y, via });
      if (h.kind === 'outer') {
        await clickAt(page, x, y, { sel: cssId(h.id) }, { label: `고르기 ${label} — 첫 클릭 = 바깥 ${h.id}` }); await frames2(page);
        expect(await isSel(page, h.id) || await page.evaluate((o) => { const a = window._activeFrame; return !!a && document.getElementById(o).contains(a); }, h.id), `[전제] 첫 클릭 = 바깥 ${h.id} 고름(97)`).toBe(true);
      } else await clickAt(page, x, y, { sel: cssId(via) }, { label: `고르기 ${label}` });
    }
    await frames2(page);
  }
  expect(await isSel(page, id), `[전제] 진짜 클릭·Esc 로 ${label} 고름`).toBe(true);
}
const firstBlockIn = (page, id) => page.evaluate(({ id, BLK }) => document.getElementById(id).querySelector(BLK)?.id || null, { id, BLK });
const selectCell = async (page, cell, label) => selectEl(page, cell, (await firstBlockIn(page, cell)) || cell, label || `칸 ${cell}`);
const selectHost = async (page, host) => { const k = await cellsOf(page, host); return selectEl(page, host, (await firstBlockIn(page, k[0].id)) || k[0].id, '그리드'); };
const blocksIn = (page, id) => page.evaluate(({ id, BLK }) => [...document.getElementById(id).querySelectorAll(BLK)].map((b) => b.id), { id, BLK });
/* 넣기 뒤 새로 생긴 블럭(그 칸 안) */
async function newBlockIn(page, cell, before, label) {
  await expect.poll(() => blocksIn(page, cell).then((a) => a.filter((x) => !before.includes(x)).length), { message: `${label} = 고른 칸 안에 새 블럭 1` }).toBe(1);
  return (await blocksIn(page, cell)).find((x) => !before.includes(x));
}
const textOf = (page, id) => page.evaluate((id) => (document.getElementById(id)?.querySelector('[class^="tb-"]')?.textContent || '').trim(), id);
/* 글 블럭 진짜 고름 → 더블클릭 = 편집 → (안내 글 아니면 ⌘A) → 치기 → Esc */
async function typeInto(page, id, text) {
  await selectEl(page, id, id, `글 ${id}`);
  const [x, y] = await pointOn(page, id);
  await page.mouse.dblclick(x, y);
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('editing'), id), { message: `[전제] 고른 글 ${id} 더블클릭 = 편집` }).toBe(true);
  if (!(await page.evaluate((id) => !!document.getElementById(id).querySelector('[data-is-placeholder="true"]'), id))) await page.keyboard.press('Meta+a');
  await page.keyboard.type(text);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate((id) => !document.getElementById(id).classList.contains('editing'), id), { message: `[전제] Esc = 편집 끝 ${id}` }).toBe(true);
  await expect.poll(() => textOf(page, id), { message: `${id} 글 = «${text}»` }).toBe(text);
}
/* 칸에 글 넣기 — 칸에 글이 있으면(안내 글) 그 글에 치고, 없으면 칸 고름 → 툴바 Body → 치기 */
async function fillCell(page, cell, text) {
  const t = await page.evaluate((cell) => document.getElementById(cell).querySelector('.text-block')?.id || null, cell);
  if (t) { await typeInto(page, t, text); return t; }
  await selectCell(page, cell);
  const before = await blocksIn(page, cell);
  await addMenu(page, 'fp-text-dropdown', "addTextBlock('body')", 'Body');
  const n = await newBlockIn(page, cell, before, `칸 ${cell} Body`);
  await typeInto(page, n, text);
  return n;
}
/* 그리드 칸(행·열 차례) */
const cellsOf = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true')
  .map((k) => ({ id: k.id, gr: +k.dataset.gr || 0, gc: +k.dataset.gc || 0, grs: +k.dataset.grs || 1, gcs: +k.dataset.gcs || 1 }))
  .sort((a, b) => (a.gr - b.gr) || (a.gc - b.gc)), host);
const tracks = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { cols: g.cols.slice(), rows: g.rows.slice() }; }, host);
const cellAt = async (page, host, r, c) => (await cellsOf(page, host)).find((k) => k.gr === r && k.gc === c)?.id;
/* 칸 상자(레이아웃 px = 화면 ÷ 배율 · 호스트 기준) */
const cellBoxes = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), hr = h.getBoundingClientRect(), k = hr.width / h.offsetWidth;
  return [...h.children].filter((x) => x.dataset.gridCell === 'true').map((x) => { const r = x.getBoundingClientRect();
    return { id: x.id, gr: +x.dataset.gr || 0, gc: +x.dataset.gc || 0, l: (r.left - hr.left) / k, t: (r.top - hr.top) / k, r: (r.right - hr.left) / k, b: (r.bottom - hr.top) / k, w: x.offsetWidth, h: x.offsetHeight }; }); }, host);
/* 칸 안쪽 너비(패딩 뺀 레이아웃 px) */
const innerW = (page, cell) => page.evaluate((cell) => { const k = document.getElementById(cell), cs = getComputedStyle(k); return k.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); }, cell);
const sizeOf = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return { w: e.offsetWidth, h: e.offsetHeight }; }, id);
/* 피커(Grid C×R) 칸 진짜 클릭 — 그리드 고른 패널 */
async function pickSize(page, host, cols, rows) {
  await selectHost(page, host);
  await clickUI(page, `#ss-grid-picker .grid-picker-cell[data-r="${rows}"][data-c="${cols}"]`, `피커 ${cols}×${rows}`);
  await expect.poll(() => tracks(page, host).then((t) => [t.cols.length, t.rows.length]), { message: `피커 = ${cols}열 ${rows}행` }).toEqual([cols, rows]);
  await settle(page);
}
/* 캔버스 블럭 진짜 끌기(고른 뒤 누름 → 걸음 → 놓기 · cell-magnet dragTA 꼴) · to = 잡은 점이 갈 화면 점 */
async function dragBlock(page, id, to) {
  await selectEl(page, id, id, `끌 블럭 ${id}`);
  const [x, y] = await pointOn(page, id);
  const tgt = typeof to === 'function' ? await to(x, y) : to;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 6, y + 6, { steps: 3 });
  await page.mouse.move(tgt.x, tgt.y, { steps: 14 }); await frames2(page); await page.mouse.move(tgt.x, tgt.y + 0.5); await frames2(page);
  const guide = await page.evaluate(() => document.querySelectorAll('.smart-guide').length);
  await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector('.dragging')); await settle(page);
  return guide;
}
/* 칸 안쪽 상자와 블럭 상자(화면 px · 같은 좌표계 차만 씀) */
const geoIn = (page, cell, id) => page.evaluate(({ cell, id }) => { const k = document.getElementById(cell), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth;
  const t = document.getElementById(id).getBoundingClientRect();
  return { inner: { l: r.left + parseFloat(cs.paddingLeft) * sc, r: r.right - parseFloat(cs.paddingRight) * sc }, blk: { l: t.left, r: t.right, t: t.top, w: t.width }, sc }; }, { cell, id });
/* 열 거터 끌기(gutter-equal-145 pull 꼴) — 칸 고른 채 */
const gutterPt = (page, i) => page.evaluate((i) => { const g = document.querySelector(`#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="${i}"]:not(.fg-gutter-end)`); if (!g) return null; const r = g.getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: r.top + Math.min(20, r.height / 3) }; }, i);
async function pullGutter(page, i, dx) {
  const g = await gutterPt(page, i); expect(g, `[전제] 열 거터 ${i}`).toBeTruthy();
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x + dx / 2, g.y, { steps: 4 }); await page.mouse.move(g.x + dx, g.y, { steps: 6 }); await frames2(page);
  await page.mouse.up(); await frames2(page);
}
const colPx = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), k = h.getBoundingClientRect().width / h.offsetWidth; return getComputedStyle(h).gridTemplateColumns.split(/\s+/).map((v) => parseFloat(v) * k); }, host);
const spread = (a) => Math.max(...a) - Math.min(...a);
/* 다시 열기 = 진짜 프로젝트 여는 길(serializeProject → applyProjectData) */
async function reopen(page) {
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await settle(page);
}
/* 고른 것 다 풀기 = 진짜 Esc(한 겹씩) */
async function escAll(page) {
  for (let i = 0; i < 5; i++) {
    if (!(await page.evaluate(() => !!document.querySelector('#canvas .selected:not(.section-block), #canvas .editing')))) return;
    await page.keyboard.press('Escape'); await frames2(page);
  }
}

/* ══ 레이어 확인(13154·13156) ══════════════════════════════════════════ */
/* 그리드 줄 접혀 있으면 꺾쇠 진짜 클릭(cellname-139 openGridRow 꼴) */
async function expandGrids(page) {
  const hosts = await page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].map((h) => h.id));
  for (const h of hosts) {
    const c = await page.evaluate((host) => { const g = document.getElementById(host), it = g._layerItem, ch = it && it.isConnected && it.querySelector('.layer-chevron'); if (!ch) return null;
      it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, col: !!g._layerGroup?.classList.contains('collapsed') }; }, h);
    expect(c, `[레이어] 그리드 ${h} 줄 꺾쇠`).toBeTruthy();
    if (c.col) { await page.mouse.click(c.x, c.y); await frames2(page); }
  }
}
/* 레이어 쪽 vs 캔버스 쪽 — 줄 차례(레이어 문서 차례) · 캔버스 읽는 차례(위→아래 · 왼→오) · 칸 이름(보임 vs 자리 글자•행) */
const layerRead = (page) => page.evaluate(({ DOT, BLK }) => {
  const sec = document.querySelector('#canvas .section-block'), inner = sec.querySelector('.section-inner') || sec;
  const pos = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.left)]; };
  const byRead = (a, b) => { const p = pos(a), q = pos(b); return (p[0] - q[0]) || (p[1] - q[1]); };
  /* 판58 — C7c 합친 머리: 줄이 요소의 _layerItem 이 아니라 줄의 _dragTarget 로 걸린 꼴(layer-panel.js rowTop 꼴) · 글 래퍼(data-text-frame)·도형 래퍼 = 안 블럭 줄이 그 단위 줄 */
  const rowOf = new Map(); document.querySelectorAll('#layer-panel-body *').forEach((r) => { if (r._dragTarget && !rowOf.has(r._dragTarget)) rowOf.set(r._dragTarget, r); });
  const live = (e) => { if (e._layerItem && e._layerItem.isConnected) return e._layerItem; const r = rowOf.get(e); if (r && r.isConnected) return r;
    const kid = e.matches('.frame-block[data-text-frame], .frame-block[data-free-layout]') && e.children.length === 1 ? e.firstElementChild : null;
    return kid ? ((kid._layerItem && kid._layerItem.isConnected && kid._layerItem) || rowOf.get(kid) || null) : null; };
  const tag = (e) => e.id + '(' + [...e.classList].slice(0, 2).join('.') + (e.dataset.textFrame ? ' text-frame' : '') + ')';   // 줄 없음 = 무엇인지 찍음
  const order = (els) => [...els.filter(live).sort((a, b) => (live(a).compareDocumentPosition(live(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map((e) => e.id), ...els.filter((e) => !live(e)).map((e) => '∅' + tag(e))];
  const nm = (e) => (live(e) ? (live(e).querySelector('.layer-item-name')?.textContent || '').trim() : null);
  const col = (c) => { let s = ''; for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  const top = [...inner.querySelectorAll(BLK + ', .frame-block')].filter((e) => !e.parentElement.closest('.frame-block'));
  const hosts = [...inner.querySelectorAll('.frame-block[data-layout="grid"]')];
  return {
    top: { canvas: [...top].sort(byRead).map((e) => e.id), layer: order(top) },
    hosts: hosts.map((h) => { const cells = [...h.children].filter((k) => k.dataset.gridCell === 'true');
      return { id: h.id, name: nm(h), collapsed: h._layerGroup ? h._layerGroup.classList.contains('collapsed') : null,
        canvas: [...cells].sort(byRead).map((e) => e.id), layer: order(cells),
        names: Object.fromEntries(cells.map((k) => [k.id, nm(k)])), want: Object.fromEntries(cells.map((k) => [k.id, col(+k.dataset.gc || 0) + DOT + ((+k.dataset.gr || 0) + 1)])),
        folds: Object.fromEntries(cells.filter((k) => k.querySelector(BLK)).map((k) => [k.id, k._layerGroup ? k._layerGroup.classList.contains('collapsed') : null])) }; }),
  };
}, { DOT, BLK });
const layerSide = (r) => ({ top: r.top.layer, hosts: r.hosts.map((h) => ({ name: h.name, cells: h.layer, names: h.names })) });
const canvasSide = (r) => ({ top: r.top.canvas, hosts: r.hosts.map((h) => ({ name: 'Grid', cells: h.canvas, names: h.want })) });
async function layerEqCanvas(page, label) {
  await expandGrids(page);
  await expect.poll(async () => { const r = await layerRead(page); return JSON.stringify(layerSide(r)) === JSON.stringify(canvasSide(r)) ? 'same' : JSON.stringify({ layer: layerSide(r), canvas: canvasSide(r) }); },
    { message: `«레이어 확인» ${label} — 레이어 이름(Grid · A•1 꼴)·순서 = 캔버스 읽는 순서`, timeout: 5000 }).toBe('same');
}
/* 레이어 패널 스크롤 칸 안에 그 줄이 보이나(layer-89-92 rowVis 꼴) */
const rowState = (page, id) => page.evaluate((id) => { const e = document.getElementById(id), it = e && e._layerItem; if (!it || !it.isConnected) return { row: false };
  let sc = null; for (let x = it.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight) { sc = x; break; } }
  const r = it.getBoundingClientRect(), b = (sc || document.documentElement).getBoundingClientRect();
  const opened = []; for (let p = e.parentElement; p && !p.classList.contains('section-block'); p = p.parentElement) if (p._layerGroup) opened.push(!p._layerGroup.classList.contains('collapsed'));
  return { row: true, active: it.classList.contains('active'), visible: r.height > 0 && r.top >= b.top && r.bottom <= b.bottom, parentsOpen: opened.every(Boolean) }; }, id);

async function layerCheck(page, label) {
  /* ① 이름·순서 = 캔버스 */
  await layerEqCanvas(page, `${label} ①`);
  /* ② 캔버스 고름 = 레이어 줄 고름·스크롤·부모 펼침 — 첫 그리드 · 읽는 차례 첫 칸의 첫 블럭(없으면 칸) */
  const r0 = await layerRead(page);
  const firstCell = r0.hosts[0].canvas[0], target = (await firstBlockIn(page, firstCell)) || firstCell;
  await escAll(page);
  await page.evaluate(() => { const p = document.querySelector('#layer-panel-body .layer-section'); p && p.scrollIntoView({ block: 'start', behavior: 'instant' }); });
  await selectEl(page, target, target, `«레이어 확인» 캔버스 고름 ${target}`);
  await expect.poll(() => rowState(page, target), { message: `«레이어 확인» ${label} ② 캔버스 고름 = 그 레이어 줄 active · 패널 보이는 칸 안 · 부모(칸·그리드) 줄 펼침`, timeout: 5000 })
    .toEqual({ row: true, active: true, visible: true, parentsOpen: true });
  /* ③ ⌘Z 뒤 레이어 = 캔버스 · ⇧⌘Z 뒤 = 그대로 */
  await escAll(page);
  /* 판62 — ③ 다섯(S1 S2 S3 S6 S11) 같은 꼴 빨강 → 가름용 진단: 걸음마다 이력 끝(getHistoryTip) · 문서 첫 다른 곳 앞뒤 글 찍음(단언 그대로)
     ⌘Z 와 ⇧⌘Z 사이에 이력이 늘면(레이어 꺾쇠 클릭·Esc 가 이력 한 칸?) = 다시하기 줄이 끊긴 것 → 빨강 글에 hist 로 보임 */
  const tip = () => page.evaluate(() => { const t = window.getHistoryTip?.(); return t ? JSON.stringify(t) : '-'; });
  /* 판66 S10 — ⌘Z 때 이력 4→5(패널 칸 입력이 ⌘Z 순간 커밋된 꼴) → ⌘Z 전에 포커스 풀어(사용자가 빈 데 누르는 것과 같은 커밋) 이력 끝이 멈춘 뒤 잼 */
  await page.evaluate(() => document.activeElement?.blur?.()); await settle(page);
  const hist = [['전', await tip()]];
  /* 판66 S1 — 첫 다름 = 칸 div draggable="true"↔"false" 하나뿐 = 런타임 속성(block-drag.js:3054 가 칸을 false 로 다시 씀 · 내용 아님) → 견줄 때 draggable 만 뺌 */
  const norm = (x) => x.replace(/ draggable="(?:true|false)"/g, '');
  const ser0 = norm(await page.evaluate(() => window.getSerializedCanvas()));
  await page.keyboard.press('Meta+z'); await settle(page); hist.push(['⌘Z', await tip()]);
  await layerEqCanvas(page, `${label} ③ ⌘Z 뒤`);
  await escAll(page); hist.push(['레이어·Esc 뒤', await tip()]);
  await page.keyboard.press('Meta+Shift+z'); await settle(page); hist.push(['⇧⌘Z', await tip()]);
  await layerEqCanvas(page, `${label} ③ ⇧⌘Z 뒤`);
  await escAll(page); hist.push(['끝', await tip()]);
  const ser1 = norm(await page.evaluate(() => window.getSerializedCanvas()));
  let at = 0; while (at < ser0.length && ser0[at] === ser1[at]) at++;
  const W = 90, cut = (x) => x.slice(Math.max(0, at - W), at + W);
  expect(ser1 === ser0, `«레이어 확인» ${label} ③ ⌘Z → ⇧⌘Z = 문서 그대로 · 이력 ${hist.map(([k, v]) => k + ' ' + v).join(' → ')} · 길이 ${ser0.length}→${ser1.length} · 첫 다름 @${at} 전«${cut(ser0)}» 뒤«${cut(ser1)}»`).toBe(true);
  /* ④ 저장 → 다시 열기 = 처음 접힘(그리드·칸 줄) · 이름·순서 그대로 */
  await expandGrids(page);
  const pre = await layerRead(page);
  await reopen(page);
  const r1 = await layerRead(page);
  design('다시 연 문서 = 그리드 줄·칸 줄 처음 접힘(/tmp/FIGMA-13111.md ① · layer-89-92 N93a)');
  expect(r1.hosts.map((h) => h.collapsed), `«레이어 확인» ${label} ④ 다시 연 뒤 그리드 줄 처음 접힘`).toEqual(r1.hosts.map(() => true));
  await expandGrids(page);
  const r2 = await layerRead(page);
  expect(r2.hosts.map((h) => Object.values(h.folds).every((v) => v === true)), `«레이어 확인» ${label} ④ 다시 연 뒤 칸 줄 처음 접힘 ${JSON.stringify(r2.hosts.map((h) => h.folds))}`).toEqual(r2.hosts.map(() => true));
  const named = (r) => ({ top: r.top.layer, hosts: r.hosts.map((h) => h.layer.map((id) => h.names[id])) });
  expect(named(r2), `«레이어 확인» ${label} ④ 다시 연 뒤 레이어 이름·순서 그대로`).toEqual(named(pre));
  await layerEqCanvas(page, `${label} ④ 다시 연 뒤`);
}

/* ══ S1 ══════════════════════════════════════════════════════════════ */
test('S1 3열 아이콘+글 — 넣기 → 3×1 → 아이콘·제목·본문 → 자석 가운데 → 간격 40 → 미리보기 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 3, 1);
  const cells = await cellsOf(page, host);
  expect(cells.length, '3×1 = 칸 3').toBe(3);
  const icons = [];
  for (const [i, k] of cells.entries()) {
    const body0 = await page.evaluate((id) => document.getElementById(id).querySelector('.text-block')?.id || null, k.id);   // 단추 안내 글(있으면 = 본문 자리)
    await selectCell(page, k.id);
    let before = await blocksIn(page, k.id);
    await addMenu(page, 'fp-asset-dropdown', 'addIconCircleBlock(', '아이콘');
    const icon = await newBlockIn(page, k.id, before, `칸 ${i + 1} 아이콘`); icons.push(icon);
    await selectEl(page, icon, icon, `아이콘 ${i + 1}`);
    before = await blocksIn(page, k.id);
    await addMenu(page, 'fp-text-dropdown', "addTextBlock('h2')", 'Heading');
    const title = await newBlockIn(page, k.id, before, `칸 ${i + 1} 제목`);
    await typeInto(page, title, `제목 ${i + 1}`);
    if (body0) await typeInto(page, body0, `본문 ${i + 1}`);
    else { await selectEl(page, title, title, `제목 ${i + 1}`); before = await blocksIn(page, k.id);
      await addMenu(page, 'fp-text-dropdown', "addTextBlock('body')", 'Body');
      await typeInto(page, await newBlockIn(page, k.id, before, `칸 ${i + 1} 본문`), `본문 ${i + 1}`); }
  }
  const content = await page.evaluate(({ ids }) => ids.map((id) => [...document.getElementById(id).querySelectorAll('.icon-circle-block, .text-block')].map((b) => (b.classList.contains('icon-circle-block') ? 'icon' : (b.querySelector('[class^="tb-"]')?.textContent || '').trim()))), { ids: cells.map((k) => k.id) });
  content.forEach((c, i) => expect([...c].sort(), `S1 칸 ${i + 1} = 아이콘 + 제목 + 본문`).toEqual(['icon', `본문 ${i + 1}`, `제목 ${i + 1}`].sort()));
  /* 자석(13125 · 칸에 블럭 셋 = 가로만 붙음): 아이콘을 칸 안쪽 왼 4px → 붙음(start) → 가운데 4px → 붙음(center) */
  design('칸 안 블럭 끌기 = 칸 안쪽 왼·가운데 화면 8px 안이면 자석(frame-grid-9470-cell-magnet · 가로 = 늘)');
  /* 판58 — 아이콘 기본 240(block-factory.js makeIconCircleBlock)이 3열 칸 안쪽을 거의 채워(틈 4.7px) 끌기 거리 −0.7px = 끌기 안 섬 → 자석을 잴 수 없음(시험 탓)
     → 사용자처럼 패널 Size 를 120 으로 쳐서 줄인 뒤 잼(#icb-size-number · prop-icon-circle.js) · 자석 기대 그대로 */
  await selectEl(page, icons[0], icons[0], '아이콘 1');
  await typeNum(page, '#icb-size-number', 120, '아이콘 Size');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).dataset.size, icons[0]), { message: '[전제] 아이콘 Size 120' }).toBe('120');
  let g = await geoIn(page, cells[0].id, icons[0]);
  expect(g.blk.w < g.inner.r - g.inner.l, `[전제] 아이콘이 칸 안쪽보다 좁음(넓으면 칸 넘침 = 결함 후보) 아이콘 ${g.blk.w.toFixed(0)} · 칸 안쪽 ${(g.inner.r - g.inner.l).toFixed(0)}`).toBe(true);
  await dragBlock(page, icons[0], (x, y) => ({ x: x + (g.inner.l + 4 - g.blk.l), y }));   // 잡은 점 ↔ 블럭 왼 거리 그대로 옮김 · 세로 그대로
  g = await geoIn(page, cells[0].id, icons[0]);
  const a1 = await page.evaluate((id) => ((e) => e.style.alignSelf || (e.parentElement.classList.contains('row') ? e.parentElement.style.alignSelf : '') || '')(document.getElementById(id)), icons[0]);
  expect({ align: ['flex-start', 'start'].includes(a1), edge: Math.abs(g.blk.l - g.inner.l) <= 1 }, `S1 자석 왼 align-self=${a1} 차 ${(g.blk.l - g.inner.l).toFixed(1)}`).toEqual({ align: true, edge: true });
  const mid = (gg) => (gg.inner.l + gg.inner.r) / 2 - gg.blk.w / 2;
  await dragBlock(page, icons[0], (x, y) => ({ x: x + (mid(g) + 4 - g.blk.l), y }));
  g = await geoIn(page, cells[0].id, icons[0]);
  const a2 = await page.evaluate((id) => ((e) => e.style.alignSelf || (e.parentElement.classList.contains('row') ? e.parentElement.style.alignSelf : '') || '')(document.getElementById(id)), icons[0]);
  expect({ align: a2, centered: Math.abs((g.blk.l + g.blk.r) / 2 - (g.inner.l + g.inner.r) / 2) <= 1 }, 'S1 자석 가운데 = align-self center · 가운데 ±1').toEqual({ align: 'center', centered: true });
  /* 칸 사이 간격 = 패널 열 간격 진짜 치기 */
  await selectHost(page, host);
  await typeNum(page, '#ss-grid-colgap', COL_GAP, '열 간격');
  await expect.poll(() => page.evaluate((h) => getComputedStyle(document.getElementById(h)).columnGap, host), { message: 'S1 열 간격 = 친 값' }).toBe(`${COL_GAP}px`);
  const bx = (await cellBoxes(page, host)).sort((a, b) => a.gc - b.gc);
  const gaps = bx.slice(1).map((b, i) => b.l - bx[i].r);
  expect(gaps.every((v) => Math.abs(v - COL_GAP) <= 1), `S1 칸 사이 간격 다 ${COL_GAP} ${JSON.stringify(gaps)}`).toBe(true);
  /* 미리보기 = 3칸 한 줄 · 같은 너비 · 친 글 그대로 */
  await escAll(page);
  await clickUI(page, '#rp-preview-btn', 'Preview 단추');
  await expect.poll(() => page.evaluate(() => document.body.classList.contains('preview-mode')), { message: 'S1 미리보기 들어감' }).toBe(true);
  const pv = await page.evaluate(() => { const h = document.querySelector('#preview-content .frame-block[data-layout="grid"]'); if (!h) return null;
    const ks = [...h.children].filter((k) => k.dataset.gridCell === 'true'); const rs = ks.map((k) => k.getBoundingClientRect());
    return { n: ks.length, topSpread: Math.max(...rs.map((r) => r.top)) - Math.min(...rs.map((r) => r.top)), wSpread: Math.max(...rs.map((r) => r.width)) - Math.min(...rs.map((r) => r.width)), texts: ks.map((k) => [...k.querySelectorAll('.text-block [class^="tb-"]')].map((t) => t.textContent.trim()).sort()) }; });
  expect(pv, 'S1 미리보기에 그리드').toBeTruthy();
  expect({ n: pv.n, oneRow: pv.topSpread <= 1, sameW: pv.wSpread <= 1, texts: pv.texts }, 'S1 미리보기 = 3칸 한 줄 · 같은 너비 · 글 그대로')
    .toEqual({ n: 3, oneRow: true, sameW: true, texts: [1, 2, 3].map((i) => [`본문 ${i}`, `제목 ${i}`].sort()) });
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => document.body.classList.contains('preview-mode')), { message: 'S1 Esc = 미리보기 나옴' }).toBe(false);
  await layerCheck(page, 'S1');
  expect(s.errs).toEqual([]);
});

/* ══ S2 ══════════════════════════════════════════════════════════════ */
test('S2 2×2 이미지+캡션 — 에셋 Square·Wide = 칸 너비 × 비율 · 캡션 가운데 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 2, 2);
  const cells = await cellsOf(page, host);
  expect(cells.length, '2×2 = 칸 4').toBe(4);
  design('칸에 에셋 넣기 = 칸 안 너비 × 프리셋 비율(frame-grid-9470-fit T3 · 860 기준 높이 비)');
  for (const [i, k] of cells.entries()) {
    const preset = i < 2 ? 'square' : 'wide';
    await selectCell(page, k.id);
    let before = await blocksIn(page, k.id);
    await addMenu(page, 'fp-asset-dropdown', `addAssetBlock('${preset}')`, preset);
    const a = await newBlockIn(page, k.id, before, `칸 ${i + 1} 에셋 ${preset}`);
    const ratio = await page.evaluate((p) => window.ASSET_PRESETS[p].height, preset) / CANVAS_REF_W;
    const cw = await innerW(page, k.id);
    await expect.poll(() => sizeOf(page, a).then((z) => ({ w: Math.abs(z.w - cw) <= 1, h: Math.abs(z.h - cw * ratio) <= 1 })), { message: `S2 칸 ${i + 1} ${preset} = 칸 안 너비 ${cw} × ${ratio.toFixed(3)}` }).toEqual({ w: true, h: true });
    await selectEl(page, a, a, `에셋 ${i + 1}`);
    before = await blocksIn(page, k.id);
    await addMenu(page, 'fp-text-dropdown', "addTextBlock('caption')", 'Caption');
    const cap = await newBlockIn(page, k.id, before, `칸 ${i + 1} 캡션`);
    await typeInto(page, cap, `캡션 ${i + 1}`);
    await selectEl(page, cap, cap, `캡션 ${i + 1}`);
    await clickUI(page, '#txt-align-group .prop-align-btn[data-align="center"]', '가운데 정렬');
    await expect.poll(() => page.evaluate((id) => getComputedStyle(document.getElementById(id).querySelector('[class^="tb-"]')).textAlign, cap), { message: `S2 캡션 ${i + 1} 가운데` }).toBe('center');
  }
  await layerCheck(page, 'S2');
  expect(s.errs).toEqual([]);
});

/* ══ S3 ══════════════════════════════════════════════════════════════ */
test('S3 표처럼 — 4×3 · 머리 글·숫자 · 행 높이 80 · 칸 테두리 켜기 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 4, 3);
  const cells = await cellsOf(page, host);
  expect(cells.length, '4×3 = 칸 12').toBe(12);
  const want = {};
  for (const k of cells) { want[k.id] = k.gr === 0 ? `머리 ${k.gc + 1}` : String(k.gr * 4 + k.gc); await fillCell(page, k.id, want[k.id]); }
  const got = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, [...document.getElementById(id).querySelectorAll('.text-block [class^="tb-"]')].map((t) => t.textContent.trim()).join('|')])), cells.map((k) => k.id));
  expect(got, 'S3 칸마다 친 글 하나').toEqual(want);
  await selectHost(page, host);
  for (let r = 0; r < 3; r++) await typeNum(page, `#ss-grid-rowh-${r}`, ROW_H, `${r + 1}행 높이`);
  await expect.poll(() => tracks(page, host).then((t) => t.rows), { message: 'S3 행 높이 셋 = 친 값' }).toEqual([1, 2, 3].map(() => `${ROW_H}px`));
  const bx = await cellBoxes(page, host);
  expect([0, 1, 2].map((r) => spread(bx.filter((b) => b.gr === r).map((b) => b.h))), 'S3 행마다 칸 높이 같음').toEqual([0, 0, 0]);
  expect(spread(bx.map((b) => b.h)), 'S3 모든 행 높이 같음').toBe(0);
  await typeNum(page, '#ss-gl-box-w', 1, '칸 테두리 굵기');
  await expect.poll(() => page.evaluate((h) => ({ w: window.readFrameGridLines(document.getElementById(h))?.box?.w || 0, layer: (document.getElementById(h).querySelector(':scope > .fg-lines')?.childElementCount || 0) > 0 }), host), { message: 'S3 칸 테두리 켜짐 = 모델 1 · 선 층 그려짐' })
    .toEqual({ w: 1, layer: true });
  await layerCheck(page, 'S3');
  expect(s.errs).toEqual([]);
});

/* ══ S4 ══════════════════════════════════════════════════════════════ */
test('S4 칸 합치기 — 3×3 · 위 한 줄 합치기 → 띠 안 글 → 풀기 → ⌘Z · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 3, 3);
  const a = await cellAt(page, host, 0, 0);
  await selectCell(page, a, 'A•1');
  await clickUI(page, '#ss-gcell-merge-right', '오른쪽과 합치기');
  await expect.poll(() => cellsOf(page, host).then((ks) => ks.find((k) => k.gr === 0 && k.gc === 0)?.gcs), { message: 'S4 합치기 1번 = 2칸' }).toBe(2);
  await selectCell(page, await cellAt(page, host, 0, 0), 'A•1(2칸)');
  await clickUI(page, '#ss-gcell-merge-right', '오른쪽과 합치기');
  await expect.poll(() => cellsOf(page, host).then((ks) => ({ n: ks.length, gcs: ks.find((k) => k.gr === 0 && k.gc === 0)?.gcs })), { message: 'S4 위 한 줄 = 3칸 띠 · 칸 7' }).toEqual({ n: 7, gcs: 3 });
  const band = await cellAt(page, host, 0, 0);
  const bx = await cellBoxes(page, host), bb = bx.find((b) => b.id === band), row2 = bx.filter((b) => b.gr === 1);
  expect({ l: Math.abs(bb.l - Math.min(...row2.map((b) => b.l))) <= 1, r: Math.abs(bb.r - Math.max(...row2.map((b) => b.r))) <= 1 }, 'S4 띠 = 아래 행 첫 칸 왼 ~ 끝 칸 오른').toEqual({ l: true, r: true });
  const t = await fillCell(page, band, '머리 띠');
  /* 풀기 */
  await selectCell(page, band, '띠');
  await clickUI(page, '#ss-gcell-unmerge', '풀기');
  await expect.poll(() => cellsOf(page, host).then((ks) => ({ n: ks.length, gcs: ks.find((k) => k.gr === 0 && k.gc === 0)?.gcs })), { message: 'S4 풀기 = 칸 9 · A•1 1칸' }).toEqual({ n: 9, gcs: 1 });
  expect(await page.evaluate(({ t }) => document.getElementById(t)?.closest('[data-grid-cell="true"]')?.dataset.gc, { t }), 'S4 풀기 뒤 띠 글 = A•1').toBe('0');
  /* ⌘Z = 다시 띠 · 글 그대로 */
  await escAll(page);
  await page.keyboard.press('Meta+z'); await settle(page);
  await expect.poll(() => cellsOf(page, host).then((ks) => ({ n: ks.length, gcs: ks.find((k) => k.gr === 0 && k.gc === 0)?.gcs })), { message: 'S4 ⌘Z 한 번 = 다시 3칸 띠' }).toEqual({ n: 7, gcs: 3 });
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block [class^="tb-"]')].filter((e) => e.textContent.trim() === '머리 띠').map((e) => e.closest('[data-grid-cell="true"]')?.dataset.gcs)), 'S4 ⌘Z 뒤 «머리 띠» 하나 · 띠 칸 안').toEqual(['3']);
  await layerCheck(page, 'S4');
  expect(s.errs).toEqual([]);
});

/* ══ S5 ══════════════════════════════════════════════════════════════ */
test('S5 행 추가하며 채우기 — 2×1 [+] 행 ×4 → 칸마다 글 → 간격·최소 높이 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await selectHost(page, host);
  for (let i = 0; i < 4; i++) {
    const n0 = (await tracks(page, host)).rows.length;
    await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
    await clickUI(page, '#ss-handles-overlay .fg-add[data-axis="row"]', `행 [+] ${i + 1}`);
    await expect.poll(() => tracks(page, host).then((t) => t.rows.length), { message: `S5 [+] ${i + 1} = 행 +1` }).toBe(n0 + 1);
    await settle(page);
  }
  const rowGaps = (bx) => [1, 2, 3, 4].map((r) => Math.min(...bx.filter((b) => b.gr === r).map((b) => b.t)) - Math.max(...bx.filter((b) => b.gr === r - 1).map((b) => b.b)));
  let bx = await cellBoxes(page, host);
  expect(bx.length, 'S5 칸 10').toBe(10);
  design(`새 행 높이 = 직전 행 높이(12690 «[+] 새 행 = 직전 행 통째 · 높이 px 면 그 값») · 첫 행 = 기본 ${ROW0}(13249 ①) · 행 사이 = 넣을 때 간격 ${NEW_GAP}`);
  const rowH = [0, 1, 2, 3, 4].map((r) => Math.round(Math.max(...bx.filter((b) => b.gr === r).map((b) => b.h))));
  expect({ row0: Math.abs(rowH[0] - ROW0) <= 1, same: rowH.slice(1).map((h, i) => Math.abs(h - rowH[i]) <= 1) }, `S5 행 높이 ${JSON.stringify(rowH)} = 첫 행 ${ROW0} · 새 행 = 직전 행`).toEqual({ row0: true, same: [true, true, true, true] });
  expect(rowGaps(bx).map((v) => Math.abs(v - NEW_GAP) <= 1), `S5 행 사이 ${JSON.stringify(rowGaps(bx))}`).toEqual([true, true, true, true]);
  const cells = await cellsOf(page, host);
  for (const k of cells) await fillCell(page, k.id, `${k.gr + 1}행 ${k.gc + 1}열`);
  /* 아이맥 I75 진단(대성 · /tmp/ds-I75-diag/diag.txt): 마지막 칸 글이 «고른 채»라 고름 손잡이 tb-rotate-* 4 가 [class^=tb-] 에 같이 세져 «5행 2열||||» — 앱 결함 아님 · 시험 셈 탓
     → 셈 = 글 칸만(tb-rotate 손잡이 뺌) · 단언 뜻 그대로(칸 10 다 글) */
  const got = await page.evaluate((ids) => ids.map((id) => [...document.getElementById(id).querySelectorAll('.text-block [class^="tb-"]:not([class*="tb-rotate"])')].map((t) => t.textContent.trim()).join('|')), cells.map((k) => k.id));
  expect(got, 'S5 칸 10 다 글').toEqual(cells.map((k) => `${k.gr + 1}행 ${k.gc + 1}열`));
  bx = await cellBoxes(page, host);
  expect(rowGaps(bx).map((v) => Math.abs(v - NEW_GAP) <= 1), `S5 채운 뒤 행 사이 그대로 ${JSON.stringify(rowGaps(bx))}`).toEqual([true, true, true, true]);
  await layerCheck(page, 'S5');
  expect(s.errs).toEqual([]);
});

/* ══ S6 ══════════════════════════════════════════════════════════════ */
test('S6 에셋 넣고 비율 — 칸 에셋 → Wide → 칸 밖으로 끌어 빼기(크기 유지) → 다시 칸에 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await page.evaluate(({ sec }) => {   // 꾸밈: 그리드 아래 글(끌어 뺄 자리)
    const S = document.getElementById(sec); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    const b = new Set(S.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '아래 글' });
    [...S.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = 'tBot'; window.deselectAll(); window._activeFrame = null;
  }, s);
  await settle(page);
  const [A, B] = (await cellsOf(page, host)).map((k) => k.id);
  await selectCell(page, A, 'A•1');
  const before = await blocksIn(page, A);
  await addMenu(page, 'fp-asset-dropdown', "addAssetBlock('square')", 'Square');
  const as = await newBlockIn(page, A, before, 'S6 칸 A 에셋');
  await selectEl(page, as, as, '에셋');
  await clickUI(page, '.prop-preset-btn[data-h="575"]', '프리셋 Wide');
  const cw = await innerW(page, A);
  await expect.poll(() => sizeOf(page, as).then((z) => ({ w: Math.abs(z.w - cw) <= 1, h: Math.abs(z.h - cw * 575 / CANVAS_REF_W) <= 1 })), { message: `S6 Wide = 칸 안 너비 ${cw} × 575/860` }).toEqual({ w: true, h: true });
  const z0 = await sizeOf(page, as);
  /* 칸 밖: 아래 글의 아래 끝으로 */
  await dragBlock(page, as, async () => { const r = await waitStableRect(page, '#tBot'); return { x: r.cx, y: r.top + r.height - 2 }; });
  const out = await page.evaluate((id) => { const e = document.getElementById(id); return { inGrid: !!e.closest('[data-layout="grid"]'), inSec: !!e.closest('.section-block') }; }, as);
  expect(out, 'S6 칸 밖으로 끌어 빼기 = 그리드 밖 · 섹션 안').toEqual({ inGrid: false, inSec: true });
  const z1 = await sizeOf(page, as);
  design('칸 밖으로 끌어 빼기 = 크기 유지(시나리오 S6)');
  expect({ w: Math.abs(z1.w - z0.w) <= 1, h: Math.abs(z1.h - z0.h) <= 1 }, `S6 뺀 뒤 크기 그대로 ${JSON.stringify({ z0, z1 })}`).toEqual({ w: true, h: true });
  /* 다시 칸 B 에 */
  await dragBlock(page, as, async () => { const r = await waitStableRect(page, cssId(B)); return { x: r.cx, y: r.cy }; });
  const back = await page.evaluate(({ id, B }) => document.getElementById(id).closest('[data-grid-cell="true"]')?.id === B, { id: as, B });
  expect(back, 'S6 다시 넣기 = 칸 B 안').toBe(true);
  expect((await sizeOf(page, as)).w <= (await innerW(page, B)) + 1, 'S6 다시 넣은 에셋 = 칸 B 안 너비 안').toBe(true);
  await layerCheck(page, 'S6');
  expect(s.errs).toEqual([]);
});

/* ══ S7 ══════════════════════════════════════════════════════════════ */
test('S7 칸 사이 끌어 비율 — 거터 끌기 → 50:50 자석 → 3칸 균등 → 열 추가 새 열 너비 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  const [A] = (await cellsOf(page, host)).map((k) => k.id);
  await selectCell(page, A, 'A•1');
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]:not(.fg-gutter-end)'));
  await pullGutter(page, 0, 60);
  const p0 = await colPx(page, host);
  expect(Math.abs(p0[0] - p0[1]) > 4, `[전제] 거터 끌기 = 어긋남 ${p0.map((v) => v.toFixed(0))}`).toBe(true);
  design('거터 끌기 = 50:50 화면 8px 안 자석(gutter-equal-145 Q1)');
  const need = (p0[1] - p0[0]) / 2;
  await pullGutter(page, 0, need - Math.sign(need) * 4);
  const p1 = await colPx(page, host);
  expect(Math.abs(p1[0] - p1[1]) <= 0.5, `S7 50:50 자석 ${p1.map((v) => v.toFixed(1))}`).toBe(true);
  await pickSize(page, host, 3, 1);
  await clickUI(page, '#ss-grid-ratio-reset', '균등');
  await expect.poll(() => colPx(page, host).then((p) => p.length === 3 && spread(p) <= 1), { message: 'S7 균등 = 세 열 같음' }).toBe(true);
  await selectHost(page, host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]'));
  await clickUI(page, '#ss-handles-overlay .fg-add[data-axis="col"]', '열 [+]');
  await expect.poll(() => tracks(page, host).then((t) => t.cols.length), { message: 'S7 열 [+] = 4열' }).toBe(4);
  const p2 = await colPx(page, host);
  expect(spread(p2) <= 1, `S7 새 열 너비 = 다른 열 ${p2.map((v) => v.toFixed(1))}`).toBe(true);
  await layerCheck(page, 'S7');
  expect(s.errs).toEqual([]);
});

/* ══ S8 ══════════════════════════════════════════════════════════════ */
test('S8 복붙·되돌리기 — 칸 안 ⌘C/⌘V · 그리드 ⌘D · ⌘Z/⇧⌘Z 한 칸씩 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  const [A, B] = (await cellsOf(page, host)).map((k) => k.id);
  const tA = await fillCell(page, A, '복사할 글');
  const tB = await firstBlockIn(page, B);
  expect(tB, '[전제] 칸 B 안내 글').toBeTruthy();
  await selectEl(page, tA, tA, '칸 A 글');
  await page.keyboard.press('Meta+c');
  await selectEl(page, tB, tB, '칸 B 글');
  await page.keyboard.press('Meta+v');
  const bTexts = () => page.evaluate((B) => [...document.getElementById(B).querySelectorAll('.text-block [class^="tb-"]')].map((t) => t.textContent.trim()), B);
  await expect.poll(() => bTexts(page).then((a) => a.filter((x) => x === '복사할 글').length), { message: 'S8 ⌘V = 칸 B 안에 붙음' }).toBe(1);
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length);
  await selectHost(page, host);
  await page.keyboard.press('Meta+d');
  const grids = () => page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].map((h) => [...h.children].filter((k) => k.dataset.gridCell === 'true').length));
  await expect.poll(() => grids(page), { message: 'S8 ⌘D = 그리드 둘 · 칸 수 같음' }).toEqual([2, 2]);
  expect(n0, '[전제] 복제 전 그리드 하나').toBe(1);
  await escAll(page);
  const pasted = () => bTexts(page).then((a) => a.filter((x) => x === '복사할 글').length);
  await page.keyboard.press('Meta+z'); await settle(page);
  await expect.poll(async () => ({ grids: (await grids(page)).length, pasted: await pasted() }), { message: 'S8 ⌘Z 1 = 복제만 되돌림' }).toEqual({ grids: 1, pasted: 1 });
  await page.keyboard.press('Meta+z'); await settle(page);
  await expect.poll(async () => ({ grids: (await grids(page)).length, pasted: await pasted() }), { message: 'S8 ⌘Z 2 = 붙임 되돌림' }).toEqual({ grids: 1, pasted: 0 });
  await page.keyboard.press('Meta+Shift+z'); await settle(page);
  await expect.poll(async () => ({ grids: (await grids(page)).length, pasted: await pasted() }), { message: 'S8 ⇧⌘Z 1 = 붙임 다시' }).toEqual({ grids: 1, pasted: 1 });
  await page.keyboard.press('Meta+Shift+z'); await settle(page);
  await expect.poll(async () => ({ grids: (await grids(page)).length, pasted: await pasted() }), { message: 'S8 ⇧⌘Z 2 = 복제 다시' }).toEqual({ grids: 2, pasted: 1 });
  await layerCheck(page, 'S8');
  expect(s.errs).toEqual([]);
});

/* ══ S9 ══════════════════════════════════════════════════════════════ */
const gridState = (page, host) => page.evaluate(({ host, DOT }) => { const h = document.getElementById(host), g = window.readFrameGrid(h);
  const col = (c) => String.fromCharCode(65 + c);
  return { cols: g.cols, rows: g.rows, w: h.offsetWidth, h: h.offsetHeight,
    cells: Object.fromEntries([...h.children].filter((k) => k.dataset.gridCell === 'true').map((k) => [col(+k.dataset.gc || 0) + DOT + ((+k.dataset.gr || 0) + 1), {
      span: `${k.dataset.grs || 1}×${k.dataset.gcs || 1}`, jc: k.dataset.justifyContent || '', w: k.offsetWidth, h: k.offsetHeight,
      texts: [...k.querySelectorAll('.text-block')].map((t) => `${(t.querySelector('[class^="tb-"]')?.textContent || '').trim()}@${t.style.alignSelf || ''}`) }])) }; }, { host, DOT });
test('S9 저장·다시 열기 — 칸 이름·순서·정렬·크기 그대로 · 레이어 처음 접힘 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 3, 2);
  await fillCell(page, await cellAt(page, host, 0, 0), '하나');
  await fillCell(page, await cellAt(page, host, 0, 1), '둘');
  await fillCell(page, await cellAt(page, host, 1, 2), '여섯');
  await selectCell(page, await cellAt(page, host, 1, 0), 'A•2');
  await clickUI(page, '#ss-gcell-merge-right', '오른쪽과 합치기');
  await expect.poll(() => cellsOf(page, host).then((ks) => ks.find((k) => k.gr === 1 && k.gc === 0)?.gcs), { message: '[전제] A•2 합침 2칸' }).toBe(2);
  await page.evaluate((host) => {   // 꾸밈: 열 비율 1:2:1 · C•2 세로 아래 · B•1 글 가운데
    const h = document.getElementById(host); window.frameGridSetColRatio(h, '1:2:1');
    const k = [...h.children].find((x) => x.dataset.gridCell === 'true' && x.dataset.gr === '1' && x.dataset.gc === '2'); k.style.justifyContent = 'flex-end'; k.dataset.justifyContent = 'flex-end';
    const b = [...h.children].find((x) => x.dataset.gridCell === 'true' && x.dataset.gr === '0' && x.dataset.gc === '1').querySelector('.text-block'); b.style.alignSelf = 'center';
  }, host);
  await escAll(page); await settle(page);
  const st0 = await gridState(page, host);
  await reopen(page);
  const st1 = await gridState(page, host);
  expect(st1, 'S9 다시 열기 = 칸 이름·span·정렬·크기·글 그대로').toEqual(st0);
  const r1 = await layerRead(page);
  expect(r1.hosts.map((h) => h.collapsed), 'S9 다시 연 뒤 그리드 줄 처음 접힘(/tmp/FIGMA-13111.md ①)').toEqual([true]);
  await expandGrids(page);
  const r2 = await layerRead(page);
  expect(Object.values(r2.hosts[0].folds).every((v) => v === true), `S9 다시 연 뒤 칸 줄 처음 접힘 ${JSON.stringify(r2.hosts[0].folds)}`).toBe(true);
  await layerCheck(page, 'S9');
  expect(s.errs).toEqual([]);
});

/* ══ S10 ═════════════════════════════════════════════════════════════ */
/* 실앱 PNG = main.js capture-section-cdp — 같은 CDP 명령으로 흉내(export-width-1000-upscale installCdpCapture 꼴) · 내려받은 Blob URL 가로챔 */
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => {
    const sc = Number(scale); const clipScale = (sc > 0 && sc <= 4) ? sc : 1;
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: clipScale }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.__blobs = [];
    window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old[k]) });
    const orig = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = orig(b); window.__blobs.push(u); return u; }; URL.revokeObjectURL = () => {}; });
}
test('S10 내보내기(PNG) — 섹션 내보내기 진짜 클릭 · 그림 크기 = 섹션 · 칸 자리 = 화면 · 레이어 확인', async ({ page }) => {
  test.info().annotations.push({ type: '범위', description: 'Figma 내보내기 = sometime(지금 범위 밖) · PNG 만' });
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 2, 2);
  await fillCell(page, await cellAt(page, host, 0, 0), 'PNG');
  const COLORS = [[255, 0, 170], [0, 180, 255], [48, 208, 48], [255, 170, 0]];
  await page.evaluate(({ host, COLORS }) => {   // 꾸밈: 칸 바탕색(그림에서 칸 자리를 찾는 표식)
    [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true').sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc))
      .forEach((k, i) => { const c = `rgb(${COLORS[i].join(',')})`; k.style.backgroundColor = c; k.dataset.bg = c; });
  }, { host, COLORS });
  await installCdpCapture(page);
  /* 섹션 고름 = 경로(#gf-path) 섹션 마디 진짜 클릭 */
  await selectCell(page, await cellAt(page, host, 0, 0), 'A•1');
  await clickUI(page, '#gf-path .gf-path-seg[data-gf-path="section"]', '경로 섹션 마디');
  await expect(page.locator('#sec-export-btn'), '[전제] 섹션 패널 «이 섹션 내보내기»').toHaveCount(1);
  expect(await page.evaluate(() => [document.getElementById('sec-export-format').value, document.getElementById('sec-export-width').value]), '[전제] 기본 = PNG 860').toEqual(['png', '860']);
  /* 판62 «#sec-export-btn 어느 탭에도 안 보임» = 결함 아님: Export 절은 처음 머리만(Q33 현빈 261120 · js/props/prop-section.js:792 #sec-export-form hidden) → 머리 ＋(#sec-export-toggle) 진짜 클릭으로 폄 */
  if (await page.evaluate(() => document.getElementById('sec-export-form')?.hidden === true)) {
    await clickUI(page, '#sec-export-toggle', 'Export 펼치기(＋)');
    await expect.poll(() => page.evaluate(() => document.getElementById('sec-export-form')?.hidden), { message: '[전제] Export 절 펼침' }).toBe(false);
  }
  await clickUI(page, '#sec-export-btn', '이 섹션 내보내기');
  await expect.poll(() => page.evaluate(() => window.__blobs.length), { message: 'S10 PNG 파일 하나 나옴', timeout: 20000 }).toBeGreaterThan(0);
  const r = await page.evaluate(async ({ host, COLORS }) => {
    const im = new Image(); im.src = window.__blobs[0]; await im.decode();
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    const D = cx.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height;
    const bbox = ([R, G, B]) => { let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4;
      if (Math.abs(D[i] - R) <= 12 && Math.abs(D[i + 1] - G) <= 12 && Math.abs(D[i + 2] - B) <= 12) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      return x1 < 0 ? null : { l: x0, t: y0, r: x1 + 1, b: y1 + 1 }; };
    const sec = document.getElementById(host).closest('.section-block'), sr = sec.getBoundingClientRect(), k = sr.width / sec.offsetWidth;
    const cells = [...document.getElementById(host).children].filter((x) => x.dataset.gridCell === 'true').sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    const screen = cells.map((c) => { const q = c.getBoundingClientRect(); return { l: (q.left - sr.left) / k, t: (q.top - sr.top) / k, r: (q.right - sr.left) / k, b: (q.bottom - sr.top) / k }; });
    return { W, H, secW: sec.offsetWidth, secH: sec.offsetHeight, png: COLORS.map(bbox), screen };
  }, { host, COLORS });
  design('PNG 860 = 섹션 화면 그대로(크기 · 칸 자리 ±2 레이아웃 px)');
  expect({ w: r.W === r.secW, h: Math.abs(r.H - r.secH) <= 1 }, `S10 PNG ${r.W}×${r.H} = 섹션 ${r.secW}×${r.secH}`).toEqual({ w: true, h: true });
  r.png.forEach((p, i) => {
    expect(p, `S10 PNG 에 칸 ${i + 1} 바탕색`).toBeTruthy();
    const d = ['l', 't', 'r', 'b'].map((f) => Math.abs(p[f] - r.screen[i][f]));
    expect(d.every((v) => v <= 2), `S10 칸 ${i + 1} 그림 자리 ${JSON.stringify(p)} = 화면 ${JSON.stringify(r.screen[i])}`).toBe(true);
  });
  await layerCheck(page, 'S10');
  expect(s.errs).toEqual([]);
});

/* ══ S11 ═════════════════════════════════════════════════════════════ */
test('S11 그리드 피커로 칸 수 바꾸기 — 2×2 → 3×2 → 2×3 · 내용 따라감 · 균등 · 레이어 확인', async ({ page }) => {
  const s = await boot(page);
  const host = await insertGrid(page);
  await pickSize(page, host, 2, 2);
  const put = {};
  for (const k of await cellsOf(page, host)) { put[`${k.gr},${k.gc}`] = `글 ${k.gr + 1}-${k.gc + 1}`; await fillCell(page, k.id, put[`${k.gr},${k.gc}`]); }
  const where = () => page.evaluate((host) => Object.fromEntries([...document.getElementById(host).querySelectorAll('.text-block')].map((t) => { const k = t.closest('[data-grid-cell="true"]');
    return [(t.querySelector('[class^="tb-"]')?.textContent || '').trim(), k ? `${k.dataset.gr},${k.dataset.gc}` : '✗']; })), host);
  const want = Object.fromEntries(Object.entries(put).map(([pos, txt]) => [txt, pos]));
  expect(await where(), '[전제] 2×2 칸마다 글').toEqual(want);
  design('피커로 칸 수 바꿔도 칸 안 내용 = 제 자리(gr·gc) 따라감(12818)');
  await pickSize(page, host, 3, 2);
  expect({ n: (await cellsOf(page, host)).length, where: await where() }, 'S11 3×2 = 칸 6 · 글 제 자리').toEqual({ n: 6, where: want });
  await pickSize(page, host, 2, 3);
  expect({ n: (await cellsOf(page, host)).length, where: await where() }, 'S11 2×3 = 칸 6 · 글 제 자리').toEqual({ n: 6, where: want });
  await typeNum(page, '#ss-grid-ratio', '1:3', '열 비율');
  await expect.poll(() => colPx(page, host).then((p) => p[1] > p[0] * 2), { message: '[전제] 1:3 = 둘째 열이 넓음' }).toBe(true);
  await clickUI(page, '#ss-grid-ratio-reset', '균등');
  await expect.poll(() => colPx(page, host).then((p) => spread(p) <= 1), { message: 'S11 균등 = 두 열 같음' }).toBe(true);
  await layerCheck(page, 'S11');
  expect(s.errs).toEqual([]);
});
