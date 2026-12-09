/* frame-grid-9470-block-bg-105.dom.spec.js — 104·105 NEWGRID-BLOCK-BG-WRAP-01 · 현빈 13236 «3으로 가보자» · 설계 /tmp/ds-105-wrap.md · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭 · ★저장 구조 바뀜 → 커밋 뒤 지디 독립 적대 리뷰
 *   새 그리드 블럭 배경 = 바깥 프레임(stack)이 [그리드 + 밑 블럭] 을 감쌈 · Fill(색·이미지·불투명·위치) · Padding(위아래 = 이웃 밂 · 좌우 = 풀블리드 drag-utils.js:293 applyBlockFullBleed 꼴 → 칸 폭 옛과 같음)
 *   · 모서리 = Appearance · 그림자 = Effects · 바깥 선 = 바깥 프레임 Stroke · 저장: 배경 좌우 여백 = 섹션 패딩이면 기존 fullBleed 키만 · 다르면 새 키 하나(data-bleed-x 꼴)
 *   ⚠켜는 단추 id = #ss-grid-bbg-toggle 짐작(옛 그리드 #grd-bbg-toggle 꼴) — 네갭 자리 정해지면 그 id 로 한 줄 고침 · 켠 뒤 패널 = 바깥 프레임 짐작([전제]로 잼)
 *   BG1 그리드 진짜 클릭 고름 → 블럭 배경 켬 진짜 클릭 = 바깥 프레임 생김 · 그리드가 그 안 · 바깥 프레임 Fill 켬
 *   BG2 바깥 프레임 Padding 상하·좌우 40 진짜 입력 = 위 글·아래 글이 밀림(바깥 프레임 위·아래 안쪽 40) · 칸 폭 = 켜기 전과 같음(±1 · 풀블리드)
 *   BG3 바깥 프레임 Fill 색(#ss-bg-hex) · 코너(#ss-radius-num) · 선(#ss-border-w-num) 진짜 입력 = 바깥 프레임에 걸림(그리드 호스트엔 안 걸림)
 *   BG4 저장 → 다시 열기(rebind 한 번 지난 저장 기준 · 지디 ⓐ) 같음 · 좌우 여백 = 섹션 패딩이면 data-bleed-x 0 · 다르면 바깥 프레임에 data-bleed-x 하나
 *   BG5(지디 줄이기 · 되돌림) 옛 문서 blockBgOn 변환 = 거절 그대로(따로 줄)
 *   BG6 블럭 배경 켬 → 진짜 ⌘Z 한 번 = 바깥 프레임 0 · 켜기 전 저장본
 *   BG7(지디 판정 · 새 단추 0 · 있는 놓기 길): b 캔버스 진짜 끌기 = 바깥 프레임 자식 · 그리드 뒤 · 배경 안 · 다시 열기 같음 · a 레이어 page.dragAndDrop = 틀 안 · 그리드 뒤(지디 261208 ⓐ · C7c 66 _acceptIntoFrame · 40행 FigCraft · 옛 (가) «다음 형제» 걷음)
 *   BG8~BG12(리뷰 9b9018127 토글 고칠 것 · 네갭 꼴 정해지면 맞춤): BG8 끄기(#ss-grid-bbg-off) = 감싼 틀 걷고 켜기 전 저장 바이트 · BG9-free/g19 자유 배치·G19 감싸기(data-gf-wrap) 안 호스트 = 켬 단추 disabled+title(두 겹 0 · 높이 0 아님)
 *     BG10 그리드 고르기 누름 = 이력 길이 그대로 · BG10b 이미 켬 + 켬 단추 = 고르기만(이력 0) · BG11 블리드 뒤 패딩 제외 토글·폭 칸 = 칸 폭 그대로 · BG12 감싼 틀 = 넘친 글 안 자름(clip 끔)
 *   BG13~BG15(리뷰 2차 3a05ec7cf · blocking 1 + 비차단 · 바탕 1069613d7): BG13 바깥 프레임 배경 그림 + 회전(bg-layer .sec-bg-clip 층) 켠 채 끄기 = section-inner 직속 .sec-bg-clip 0 · 저장본 0
 *     BG14 밑 블럭 넣었다 끄기 = 그 블럭 인라인 width 켜기 전과 같음(스택 px 안 남음) · BG15 바깥 프레임(감싼 틀) 패널에서 끄기 단추 = BG8 같은 결과
 *   BG16·BG17(다음 판 ②③ · 지디 105 리뷰 3차 · 시트 105): BG16 블리드 감싼 틀을 다른 그리드 칸 안으로 옮김 = 칸 밖 넘침 0 · 섹션으로 다시 꺼냄 = 블리드 다시 붙음(폭 옮기기 전과 같음)
 *     BG17 감싼 틀 안 absolute 블럭 · 끄기 = 화면 자리 그대로(기준 상자 섹션으로 바뀌어도 튐 0 · ungroup 좌표 옮김 꼴 section-drag.js ungroupBlock)
 *   ⛔고정 대기 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const TOGGLE = '#ss-grid-bbg-toggle';
/* C7c 합친 머리 e6fd32380 기대 고침(근거: 네갭 가름 srv /tmp/nk-c7c-51.md «B 옮김» · 탑 판정 13427 ③ — 새 그리드 판(블럭 배경 켬·끔·감싼 틀 끔) = Component 탭 special «Grid» · prop-frame.js sec('special', _bbgSelfHtml + _gridHostHtml))
   → 누름은 Component 탭으로 바꾼 뒤(_comp-tab showComp 넷: Design 숨음 · 탭 진짜 누름 · Component 보임 · 눌림) · 누른 뒤 Design 으로 돌아옴 · 누름 점(단추 가운데)·단언 뜻 그대로 */
/* C7c 기대 고침(대성 판67 · C7c Fill 표준 F2 · p2b B1 과 같은 꼴): 칠 없음이면 색 칸(#ss-bg-hex) 안 보이고 머리 ＋(#ss-fill-add) → ＋ 진짜 클릭으로 칠 켬 뒤 같은 값
   선(#ss-border-w-num)이 안 보이면 = Stroke 절 접힘 → 공용 접기 단추 [data-fold-title="Stroke"] 진짜 클릭 뒤 같은 값(아이맥 I73 · 옛 짐작 #ss-stroke-on 은 없는 id) */
const _vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
async function headOn(page, field, add) { if (await _vis(page, field)) return; expect(await _vis(page, add), `[전제] ${field} 안 보임 = 머리 ${add} 보임`).toBe(true); await page.locator(add).click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); expect(await _vis(page, field), `[전제] ${add} 뒤 ${field} 보임`).toBe(true); }
async function compClick(page, sel, what) {
  await rpTab(page, 'design');
  const loc = await showComp(page, sel, { what });
  const b = await loc.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
  await rpTab(page, 'design');
}

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const put = (fn, id) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.text-block')); fn(); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; };
    put(() => window.addTextBlock('body', { content: '위 글' }), 'tTop');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 });
    put(() => window.addTextBlock('body', { content: '아래 글' }), 'tBot');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, sec: sec.id };
  });
  await settle(page);
  return { errs, ...ids };
}
const geo = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), w = h.parentElement, cs = [...h.children].filter((k) => window.isFrameGridCell(k)).map((k) => k.offsetWidth);
  const r = (el) => el.getBoundingClientRect(), k = r(h).width / (h.offsetWidth || 1);
  return { wrapped: !!(w && w.classList.contains('frame-block') && !w.dataset.gridCell && w.id !== host), wId: w && w.classList.contains('frame-block') ? w.id : null, cells: cs,
    topGap: (r(h).top - r(document.getElementById('tTop')).bottom) / k, botGap: (r(document.getElementById('tBot')).top - r(h).bottom) / k }; }, host);
async function turnOn(page, s) {
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '1'); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, s.host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  expect(await page.locator(TOGGLE).count(), `[전제] 블럭 배경 켬 단추 ${TOGGLE}`).toBe(1);
  await compClick(page, TOGGLE, '블럭 배경 켬');
}
async function typeNum(page, sel, v) { const box = page.locator(sel); expect(await box.count(), `[전제] ${sel}`).toBe(1); await box.scrollIntoViewIfNeeded(); await box.click({ clickCount: 3 }); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page); }
async function wrapperPanel(page, s) {   // 켠 뒤 패널 = 바깥 프레임(짐작 · [전제])
  const g = await geo(page, s.host);
  expect(await page.evaluate((wid) => window._activeFrame?.id === wid, g.wId), `[전제] 켠 뒤 고른 것 = 바깥 프레임 ${g.wId}`).toBe(true);
  return g;
}

test('BG1 그리드 고름 → 블럭 배경 켬 = 바깥 프레임 생김 · 그리드가 그 안 · Fill 켬', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s);
  const g = await geo(page, s.host);
  const fill = g.wId ? await page.evaluate((wid) => { const w = document.getElementById(wid), bg = getComputedStyle(w).backgroundColor; return bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'; }, g.wId) : false;
  expect({ wrapped: g.wrapped, fill }, `BG1 ${JSON.stringify(g)}`).toEqual({ wrapped: true, fill: true });
  expect(s.errs).toEqual([]);
});
test('BG2 바깥 프레임 Padding 상하·좌우 40 = 위·아래 글 밀림(안쪽 40) · 칸 폭 = 켜기 전과 같음(풀블리드)', async ({ page }) => {
  const s = await scene(page);
  const g0 = await geo(page, s.host);
  await turnOn(page, s); await wrapperPanel(page, s);
  await typeNum(page, '#ss-pady-num', 40); await typeNum(page, '#ss-padx-num', 40);
  const g1 = await geo(page, s.host);
  const pad = await page.evaluate((wid) => { const cs = getComputedStyle(document.getElementById(wid)); return { t: parseFloat(cs.paddingTop), b: parseFloat(cs.paddingBottom) }; }, g1.wId);
  expect({ padT: pad.t, padB: pad.b, pushedTop: g1.topGap >= g0.topGap + 39, pushedBot: g1.botGap >= g0.botGap + 39, cells: g1.cells.every((w, i) => Math.abs(w - g0.cells[i]) <= 1) },
    `BG2 전 ${JSON.stringify(g0)} · 뒤 ${JSON.stringify(g1)}`).toEqual({ padT: 40, padB: 40, pushedTop: true, pushedBot: true, cells: true });
  expect(s.errs).toEqual([]);
});
test('BG3 바깥 프레임 Fill 색 · 코너 · 선 = 바깥 프레임에 걸림 · 그리드 호스트엔 안 걸림', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  await headOn(page, '#ss-bg-hex', '#ss-fill-add'); await typeNum(page, '#ss-bg-hex', 'FFEECC'); await typeNum(page, '#ss-radius-num', 12);
  /* 아이맥 I73(b2b423c31) 고침: #ss-stroke-on 은 js 에 없음(git grep 0) · Stroke 머리 = 공용 접기 단추(_helpers.js:556 foldToggleHTML · 접힘이면 몸 hidden) → 펼치기 단추 진짜 클릭(가운데) 뒤 같은 값 */
  await headOn(page, '#ss-border-w-num', '[data-fold-for][data-fold-title="Stroke"][aria-expanded="false"]'); await typeNum(page, '#ss-border-w-num', 2);
  const r = await page.evaluate(({ wid, host }) => { const w = getComputedStyle(document.getElementById(wid)), h = getComputedStyle(document.getElementById(host));
    return { wBg: w.backgroundColor, wRad: w.borderTopLeftRadius, wBw: w.borderTopWidth, hRad: h.borderTopLeftRadius, hBw: h.borderTopWidth }; }, { wid: g.wId, host: s.host });
  expect({ wBg: r.wBg, wRad: r.wRad, wBw: r.wBw, hRad: r.hRad, hBw: r.hBw }, 'BG3').toEqual({ wBg: 'rgb(255, 238, 204)', wRad: '12px', wBw: '2px', hRad: '0px', hBw: '0px' });
  expect(s.errs).toEqual([]);
});
for (const [name, same] of [['BG4a 좌우 여백 = 섹션 패딩', true], ['BG4b 좌우 여백 ≠ 섹션 패딩', false]]) {
  test(`${name} — 저장 → 다시 열기 같음(rebind 한 번 지난 기준) · data-bleed-x ${same ? '0' : '하나'}`, async ({ page }) => {
    const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
    const secPad = await page.evaluate((sec) => { const inner = document.getElementById(sec).querySelector('.section-inner'); return Math.round(parseFloat(getComputedStyle(inner).paddingLeft)); }, s.sec);
    await typeNum(page, '#ss-padx-num', same ? secPad : secPad + 8);
    const r = await page.evaluate(async (wid) => { window.deselectAll(); window._activeFrame = null;
      const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));   // 지디 ⓐ — rebind 한 번 지난 저장 기준
      const a = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(a)); const b = window.serializeProject();
      const w = document.getElementById(wid); return { same: a === b, bleed: w ? w.getAttribute('data-bleed-x') : 'gone', keys: w ? Object.keys(w.dataset).filter((k) => /^bleed/.test(k)).length : -1 }; }, g.wId);
    expect({ same: r.same, bleedCount: r.keys }, `${name} ${JSON.stringify(r)} · 섹션 padX ${secPad}`).toEqual({ same: true, bleedCount: same ? 0 : 1 });
    expect(s.errs).toEqual([]);
  });
}
/* BG5 기대 되돌림(지디 105 줄이기 · 리뷰 9b9018127 1~6 = 변환 길): 옛 문서 blockBgOn 변환 = 거절 그대로(따로 줄) · 문서 손 0 */
test('BG5 옛 문서(grid-block · blockBgOn 1) 변환 = 거절 그대로(«블럭 배경» · 옛 그리드 그대로 · 지디 줄이기)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    if (typeof window.gfConvertGridToFrame !== 'function' || typeof window.addGridBlock !== 'function') return { skip: true };
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addGridBlock(); const g = [...document.querySelectorAll('#canvas .grid-block')].pop();
    Object.assign(g.dataset, { blockBgOn: '1', blockBgColor: '#ffeecc', blockBgPadY: '40', blockBgPadX: '24', blockBgRadius: '12' }); window.renderGridBlock?.(g);
    const res = window.gfConvertGridToFrame(g);
    return { ok: !!(res && res.ok), why: (res && res.why) || [], oldStays: !!g.isConnected && g.classList.contains('grid-block') };
  });
  expect(r.skip, '[전제] 변환기 · 옛 그리드 입구 있음').not.toBe(true);
  expect({ ok: r.ok, bgWhy: r.why.join(' ').includes('블럭 배경'), oldStays: r.oldStays }, `BG5 ${JSON.stringify(r)}`).toEqual({ ok: false, bgWhy: true, oldStays: true });
  expect(errs).toEqual([]);
});
test('BG6 블럭 배경 켬 → 진짜 ⌘Z 한 번 = 바깥 프레임 0 · 켜기 전 저장본', async ({ page }) => {
  const s = await scene(page);
  const ser0 = await page.evaluate(() => window.getSerializedCanvas());
  await turnOn(page, s);
  expect((await geo(page, s.host)).wrapped, '[전제] 켬 = 감쌈').toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  const g = await geo(page, s.host);
  expect({ wrapped: g.wrapped, back: (await page.evaluate(() => window.getSerializedCanvas())) === ser0 }, 'BG6').toEqual({ wrapped: false, back: true });
  expect(s.errs).toEqual([]);
});

/* BG7 — 지디 판정: «그리드 밑 블럭» 새 단추 0 · 바깥 프레임 안 그리드 밑에 레이어·캔버스 있는 놓기 길로 놓으면 같은 배경 */
const bg7 = (page, host, wid) => page.evaluate(({ host, wid }) => { const w = document.getElementById(wid), t = document.getElementById('tBot'), h = document.getElementById(host);
  if (!w || !t) return null; const unit = [...w.children].find((k) => k.contains(t)), wr = w.getBoundingClientRect(), tr = t.getBoundingClientRect();
  return { child: !!unit, afterGrid: !!(unit && (h.compareDocumentPosition(unit) & Node.DOCUMENT_POSITION_FOLLOWING)), inside: tr.top >= wr.top - 1 && tr.bottom <= wr.bottom + 1 && tr.left >= wr.left - 1 && tr.right <= wr.right + 1 }; }, { host, wid });
const reopenSame = (page) => page.evaluate(async () => { window.deselectAll(); window._activeFrame = null;
  const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));   // 지디 ⓐ rebind 한 번 지난 기준
  const a = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(a)); return a === window.serializeProject(); });

test('BG7a 켬 → 아래 글 레이어 줄을 바깥 프레임 목록 끝으로 page.dragAndDrop = 틀 안 · 그리드 뒤(지디 261208 ⓐ · C7c 66 _acceptIntoFrame · BG7b 와 같음) · 다시 열기 뒤도', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  await typeNum(page, '#ss-pady-num', 40);
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  const m = await page.evaluate(({ host, wid }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
    const src = document.getElementById('tBot')._layerItem, w = document.getElementById(wid), list = w._layerGroup?.querySelector(':scope > .layer-row-children');
    if (w._layerGroup?.classList.contains('collapsed')) w._layerGroup.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));   /* 판26: 꺾쇠 = SVG(click() 없음) */
    /* 판28 가름: 그리드 줄이 펼쳐 있으면 목록 아래 끝 점이 그 칸 줄들(안쪽 목록) 사이에 낄 수 있음 → 그리드 줄 접어 바깥 프레임 목록의 마지막 아이 = 그리드 한 줄 · 그래도 그리드 앞이면 앱 놓기 자리 */
    const hg = document.getElementById(host)._layerGroup; if (hg && !hg.classList.contains('collapsed')) hg.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    if (!src || !list) return null; src.setAttribute('data-ss-drag', 'src'); list.setAttribute('data-ss-drag', 'dst'); list.scrollIntoView({ block: 'center', behavior: 'instant' });
    const hg2 = document.getElementById(host)._layerGroup;
    return { ah: src.getBoundingClientRect().height, bh: list.getBoundingClientRect().height, gridFolded: !hg2 || hg2.classList.contains('collapsed'), lastIsGrid: list.lastElementChild?._dragTarget?.id === host || list.lastElementChild === hg2 }; }, { host: s.host, wid: g.wId });
  expect({ folded: m?.gridFolded, last: m?.lastIsGrid }, `[전제] 그리드 줄 접힘 · 바깥 프레임 목록 마지막 아이 = 그리드 ${JSON.stringify(m)}`).toEqual({ folded: true, last: true });
  expect(m && m.bh > 0, `[전제] 아래 글 줄 · 바깥 프레임 자식 목록 ${JSON.stringify(m)}`).toBe(true);
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: m.bh - 2 } }); await frames2(page);
  const order7 = await page.evaluate((wid) => [...document.getElementById(wid).children].map((k) => k.id || k.className.split(' ')[0]).join(' > '), g.wId);
  /* 기대 바뀜(지디 BG7a = (가) · 근거 layer-panel-items.js:964 프레임 자식 목록 drop 처리기 0 · 옛부터 f408187f3 · 레이어로 프레임 안 놓기 = 새 줄 116 LAYER-DROP-INTO-FLOW-FRAME-01 0.9.15 sometime)
     레이어 길 = 바깥 프레임 다음 형제 · 캔버스 길(BG7b)은 바깥 프레임 안 그리드 밑 그대로 */
  /* ★기대 바뀜 다시(지디 261208 ⓐ · 대성 판67): C7c 표준 길이 이김 — C7c 66행 LAYER-PANEL-DROP-INTO-FRAME-01 _acceptIntoFrame(block-drag.js · layer-panel-items.js _bindLayerInto)
     레이어 줄을 프레임 자식 목록에 놓으면 «안으로» · 40행 FigCraft(Figma 도 프레임 줄 안 놓기 됨) ⇒ 기대 = 블럭 배경 틀 안 · 그리드 뒤(BG7b 캔버스 끌기 결과와 같음) · 다시 열기 뒤도 · 옛 (가) «다음 형제» 걷음 */
  expect(await bg7(page, s.host, g.wId), `BG7a 레이어 길 = 틀 안 · 그리드 뒤(BG7b 와 같음) · 바깥 프레임 자식 차례 ${order7}`).toEqual({ child: true, afterGrid: true, inside: true });
  expect(await reopenSame(page), 'BG7a 저장 → 다시 열기 같음').toBe(true);
  expect(await bg7(page, s.host, g.wId), 'BG7a 다시 열기 뒤도 틀 안 · 그리드 뒤').toEqual({ child: true, afterGrid: true, inside: true });
  expect(s.errs).toEqual([]);
});
test('BG7b 켬 → 아래 글 진짜 클릭 고름 → 바깥 프레임 안 그리드 밑(아래 여백)으로 캔버스 진짜 끌기 = 바깥 프레임 자식 · 그리드 뒤 · 배경 안 · 다시 열기 같음', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  await typeNum(page, '#ss-pady-num', 40);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; document.getElementById('tBot').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await settle(page);
  const r = await waitStableRect(page, '#tBot'); await page.mouse.click(r.cx, r.cy); await frames2(page);
  if (!(await page.evaluate(() => document.getElementById('tBot').classList.contains('selected')))) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
  expect(await page.evaluate(() => document.getElementById('tBot').classList.contains('selected')), '[전제] 아래 글 고름').toBe(true);
  const to = await page.evaluate(({ host, wid }) => { const w = document.getElementById(wid).getBoundingClientRect(), h = document.getElementById(host).getBoundingClientRect(); return { x: h.left + 60, y: Math.min(w.bottom - 12, h.bottom + 20) }; }, { host: s.host, wid: g.wId });
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy - 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 14 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  expect(await bg7(page, s.host, g.wId), 'BG7b').toEqual({ child: true, afterGrid: true, inside: true });
  expect(await reopenSame(page), 'BG7b 저장 → 다시 열기 같음').toBe(true);
  expect(s.errs).toEqual([]);
});

/* ── BG8~BG12 리뷰 9b9018127 토글 고칠 것(지디 줄이기 · 네갭 꼴 정해지면 맞춤) ── */
test('BG8 켬 → 끔(#ss-grid-bbg-off 진짜 클릭) = 감싼 틀 걷힘 · 켜기 전 저장 바이트 같음', async ({ page }) => {
  const s = await scene(page);
  const ser0 = await page.evaluate(() => window.getSerializedCanvas());
  await turnOn(page, s);
  expect((await geo(page, s.host)).wrapped, '[전제] 켬 = 감쌈').toBe(true);
  await selectGrid(page, s.host);   // 판26: 호스트 패널 끄기 단추는 호스트를 골라야 보임(켠 뒤 첫 클릭 = 바깥 → 들어감)
  // 네갭 3a05ec7cf: 끄기 = 따로 단추 #ss-grid-bbg-off(prop-frame.js:929 · 감싼 틀 걷고 제자리 · 밑 블럭 0 이면 켜기 전 바이트)
  expect(await page.locator('#ss-grid-bbg-off').count(), '[전제] 끄기 단추 #ss-grid-bbg-off').toBe(1);
  await compClick(page, '#ss-grid-bbg-off', '블럭 배경 끄기');
  expect({ wrapped: (await geo(page, s.host)).wrapped, back: (await page.evaluate(() => window.getSerializedCanvas())) === ser0 }, 'BG8').toEqual({ wrapped: false, back: true });
  expect(s.errs).toEqual([]);
});
for (const kind of ['free', 'g19']) test(`BG9-${kind} ${'free' === kind ? '자유 배치 프레임' : 'G19 감싸기(data-gf-wrap)'} 안 그리드 호스트 = 켬 단추 disabled+title(막힘) · 두 겹 0 · 호스트 높이 0 아님`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (kind) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(F.id, { width: 700, height: 400 });
    let id;
    if (kind === 'free') { F.dataset.freeLayout = 'true'; window.deselectAll(); window.selectSection(sec); window._activeFrame = F; id = window.addFrameGrid({ cols: 2, rows: 2 }); }
    else {   // G19 감싸기 차림 = 변환기가 남기는 꼴(frame-grid-convert.js:430 wrap.dataset.gfWrap = 옛 childGap) — 그리드를 그 틀 직속으로 옮김 · 판정 자리 frame-grid.js:482 parent.dataset.gfWrap
      window.deselectAll(); window.selectSection(sec); window._activeFrame = null; id = window.addFrameGrid({ cols: 2, rows: 2 }); F.dataset.gfWrap = ''; F.appendChild(document.getElementById(id)); }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); F.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, F: F.id };
  }, kind);
  await settle(page);
  const frames0 = await page.evaluate(() => document.querySelectorAll('#canvas .frame-block:not([data-text-frame]):not([data-grid-cell])').length);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x)); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, ids.host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  if (!(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), ids.host))) { await page.mouse.click(k.cx, k.cy); await frames2(page); }
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), ids.host), '[전제] 그리드 고름').toBe(true);
  const t = page.locator(TOGGLE);
  expect(await t.count(), `[전제] 켬 단추 ${TOGGLE}`).toBe(1);
  await rpTab(page, 'design'); await showComp(page, TOGGLE, { what: 'BG9 켬 단추(Component)' });   // C7c — 막힘·title 은 Component 보기에서 잼
  const blocked = await t.first().isDisabled();
  if (!blocked) { const b = await t.first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); }
  expect(blocked, `[막힘] ${kind}: 켬 단추 disabled(네갭 3a05ec7cf)`).toBe(true);
  const title = await t.first().getAttribute('title').catch(() => null); expect(!!(title && title.trim()), `[막힘 까닭 title] ${title}`).toBe(true);
  const r = await page.evaluate(({ host, frames0 }) => { const h = document.getElementById(host); return { added: document.querySelectorAll('#canvas .frame-block:not([data-text-frame]):not([data-grid-cell])').length - frames0, hostH: h.offsetHeight }; }, { host: ids.host, frames0 });
  expect({ noDouble: r.added <= 0, hostH: r.hostH > 0 }, `BG9 막힘 ${blocked} · ${JSON.stringify(r)}`).toEqual({ noDouble: true, hostH: true });
  expect(errs).toEqual([]);
});
test('BG10 그리드 고르기 누름 = 이력 길이 그대로(빈 이력 0)', async ({ page }) => {
  const s = await scene(page);
  const len0 = await page.evaluate(() => window.getHistoryTip?.().len);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '1'); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, s.host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  expect(await page.evaluate(() => window.getHistoryTip?.().len), 'BG10 이력 길이 그대로').toBe(len0);
  expect(s.errs).toEqual([]);
});
test('BG10b 이미 켬 상태에서 켬 단추 다시 = 고르기만(이력 길이 그대로 · 두 겹 0 · 네갭 3a05ec7cf)', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s);
  const g0 = await geo(page, s.host); expect(g0.wrapped, '[전제] 켬 = 감쌈').toBe(true);
  const st0 = await page.evaluate(() => ({ len: window.getHistoryTip?.().len, n: document.querySelectorAll('#canvas .frame-block:not([data-text-frame]):not([data-grid-cell])').length }));
  await turnOn(page, s);
  const st1 = await page.evaluate(() => ({ len: window.getHistoryTip?.().len, n: document.querySelectorAll('#canvas .frame-block:not([data-text-frame]):not([data-grid-cell])').length }));
  expect({ len: st1.len, n: st1.n, wid: (await geo(page, s.host)).wId }, 'BG10b').toEqual({ len: st0.len, n: st0.n, wid: g0.wId });
  expect(s.errs).toEqual([]);
});
test('BG11 블리드(좌우 ≠ 섹션 패딩) 뒤 바깥 프레임 «패딩 제외» 토글 = disabled([전제]) · 진짜 클릭 두 번 = 칸 폭 그대로', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  const secPad = await page.evaluate((sec) => Math.round(parseFloat(getComputedStyle(document.getElementById(sec).querySelector('.section-inner')).paddingLeft)), s.sec);
  await typeNum(page, '#ss-padx-num', secPad + 8);
  const c0 = (await geo(page, s.host)).cells;
  /* 네갭 cafb82185: 블럭 배경 틀에선 #ss-fullbleed-toggle disabled(좌우 Padding 이 블리드를 정함) → [전제] disabled · 그래도 진짜 클릭 두 번(무효여야) */
  const fb = page.locator('#ss-fullbleed-toggle'); expect(await fb.count(), '[전제] #ss-fullbleed-toggle').toBe(1);
  /* C7c 기대 고침(네갭 nk-c7c-51 BG11 덧): 패딩 제외 = checkHTML(_helpers.js:619 막힘 = aria-disabled + title · disabled 아님 · B10) → 막힘 뜻 그대로 둘 중 하나 */
  expect(await fb.evaluate((e) => e.disabled || e.getAttribute('aria-disabled') === 'true'), '[전제] 블럭 배경 틀 = 패딩 제외(풀블리드) 토글 막힘(cafb82185 · C7c aria-disabled)').toBe(true);
  { await fb.scrollIntoViewIfNeeded(); const b = await fb.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); }
  const c1 = (await geo(page, s.host)).cells;
  expect(c1.every((w, i) => Math.abs(w - c0[i]) <= 1), `BG11 칸 폭 ${JSON.stringify(c0)} → ${JSON.stringify(c1)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('BG12 감싼 틀 = 넘친 글 안 자름(clip 끔 · overflow visible)', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  const r = await page.evaluate((wid) => { const w = document.getElementById(wid); return { clip: w.dataset.clipContent || '', ov: getComputedStyle(w).overflow }; }, g.wId);
  expect({ clip: r.clip === 'true', ov: r.ov }, `BG12 ${JSON.stringify(r)}`).toEqual({ clip: false, ov: 'visible' });
  expect(s.errs).toEqual([]);
});

/* BG12b(UNIT9 #3·#4 · clip-axis R2·R4 · 지디 261210 · 대성): 감싼 틀(블럭 배경) clip 축 «양쪽» — 패널 Clip content(#ss-clip-toggle) 진짜 클릭
   켬 = data-clip-content 'true' · computed overflow clip(또는 hidden) · 끔 = 'false'(명시 끔 · 현빈 2026-09-28 끔) · computed overflow visible
   ⑦ 결정 = 감싼 틀 기본 clip 끔(BG12 · 넘친 글 안 자름) — 끔 쪽이 «있음»이라 R2 끔 칸 = 이 칸 */
test('BG12b 감싼 틀 Clip content 켬 = overflow clip · 끔 = data-clip-content false · overflow visible(축 양쪽 · 진짜 클릭)', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  const look = () => page.evaluate((wid) => { const w = document.getElementById(wid); return { attr: w.dataset.clipContent ?? null, ov: getComputedStyle(w).overflow }; }, g.wId);
  const flip = async () => {
    for (const tab of ['design', 'component']) { if (await page.locator('#panel-right label:has(#ss-clip-toggle)').first().isVisible()) break;
      const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`); if (await t.count() && !(await t.isDisabled())) { await t.click(); await frames2(page); } }
    const l = page.locator('#panel-right label:has(#ss-clip-toggle)').first(); expect(await l.isVisible(), '[전제] Clip content 스위치 보임').toBe(true);
    await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
  };
  const g0 = await look();
  expect(g0.ov, `[전제] 감싼 틀 기본 = overflow visible(BG12 · ${JSON.stringify(g0)})`).toBe('visible');
  await flip(); const g1 = await look();
  expect({ attr: g1.attr, ov: ['clip', 'hidden'].includes(g1.ov) }, `BG12b 켬 = 'true' · overflow clip/hidden(${JSON.stringify(g1)})`).toEqual({ attr: 'true', ov: true });
  await flip(); const g2 = await look();
  expect(g2.attr, 'BG12b 끔 = 명시 끔').toBe('false');
  expect(g2.ov, 'BG12b 끔 = overflow visible').toBe('visible');
  expect(s.errs).toEqual([]);
});

/* ── BG13~BG15 리뷰 2차(지디 · 3a05ec7cf) ── 끄기 = frameGridBlockBgOff · 블럭만 꺼냄(ungroupBlock section-drag.js:157 꼴) */
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
async function clickOff(page, id = '#ss-grid-bbg-off') { expect(await page.locator(id).count(), `[전제] 끄기 단추 ${id}`).toBe(1);
  await compClick(page, id, '블럭 배경 끄기 ' + id); }   // C7c — Component «Grid»
/* 판26 차림 고침: 켠 뒤 첫 클릭 = 바깥 프레임 고름(9470 ① 첫 클릭 = 바깥) · 호스트 패널 끄기 단추는 호스트를 골라야 보임 → 호스트 아니면 들어가는 두 번째 진짜 클릭 */
async function selectGrid(page, host) { await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '1'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  if (!(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host))) { await page.mouse.click(k.cx, k.cy); await frames2(page); }
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭(바깥 → 들어감) = 그리드 고름').toBe(true); }
const orphanClips = (page) => page.evaluate(() => { const live = document.querySelectorAll('#canvas .section-inner > .sec-bg-clip').length;
  const t = document.createElement('template'); t.innerHTML = window.getSerializedCanvas(); return { live, saved: t.content.querySelectorAll('.section-inner > .sec-bg-clip').length }; });

test('BG13 바깥 프레임 배경 그림 + 회전(.sec-bg-clip 층) 켠 채 끄기 = section-inner 직속 .sec-bg-clip 0 · 저장본 0', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  expect(await orphanClips(page), '[전제] 켜기 전후 section-inner 직속 층 0').toEqual({ live: 0, saved: 0 });
  const layer = await page.evaluate(({ wid, png }) => { const w = document.getElementById(wid); w.dataset.bgImg = png; w.dataset.bgRotate = '15'; window.applyFrameBgImageInline(w);
    return !!w.querySelector(':scope > .sec-bg-clip'); }, { wid: g.wId, png: PNG1 });   // 차림 — 그림·회전 키 + 그 키의 그리는 자(frame-bg.js:88) · 판정 bg-layer.js needsBgLayer(rot)
  expect(layer, '[전제] 바깥 프레임 직속 .sec-bg-clip 층 섬(bg-layer.js:115 ensureBgLayer)').toBe(true);
  await selectGrid(page, s.host); await clickOff(page);
  expect((await geo(page, s.host)).wrapped, '[전제] 끔 = 감싼 틀 걷힘').toBe(false);
  expect(await orphanClips(page), 'BG13 고아 층').toEqual({ live: 0, saved: 0 });
  expect(s.errs).toEqual([]);
});
/* BG15b(지디 리뷰 3차 덧 · 대성 261208): off-self 뒤 선택 표시 = 켜기 쪽과 같은 꼴 — 켬 뒤(고른 것 = 감싼 틀) · off-self 뒤(고른 것 = 호스트 · 53605ae03)
   견줌 칸: 섹션 .selected · 고른 것 .selected · _activeFrame = 고른 것 · 그 밖 .selected 수 · 고른 것의 레이어 줄 표시 class */
const selLook = (page, id) => page.evaluate((id) => { const t = document.getElementById(id), sec = t.closest('.section-block'), row = t._layerItem;
  return { secSel: sec.classList.contains('selected'), tSel: t.classList.contains('selected'), active: window._activeFrame === t,
    others: [...document.querySelectorAll('#canvas .selected')].filter((e) => e !== t && e !== sec).length,
    row: row ? [...row.classList].filter((c) => /select|active|current/.test(c)).sort().join(' ') : null }; }, id);
test('BG15b 감싼 틀 패널 끄기(off-self) 뒤 선택 표시 = 켬 뒤와 같은 꼴(고른 것만 바뀜)', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  const on = await selLook(page, g.wId);
  await clickOff(page, '#ss-grid-bbg-off-self');
  expect((await geo(page, s.host)).wrapped, '[전제] off-self = 걷힘').toBe(false);
  const off = await selLook(page, s.host);
  expect(off, `BG15b 켬 뒤 ${JSON.stringify(on)}`).toEqual(on);
  expect(on.tSel && on.active, '[전제] 켬 뒤 감싼 틀 고름 표시').toBe(true);
  expect(s.errs).toEqual([]);
});
/* BG14 다음 판 ① 빨강(대성 261208 판30 뒤 · fixme 걷음) — 옛 까닭 줄: 비차단 ① 다음 판 · 지디 105 리뷰 2차 · 시트 105(스택 px 폭 · 네갭 이번 판 안 함 · 대성 261208) · 빨강 판 섞지 않게 */
test('BG14 밑 블럭 넣었다(캔버스 진짜 끌기 · BG7b 꼴) 끄기 = 그 블럭 인라인 width 켜기 전과 같음(스택 px 안 남음)', async ({ page }) => {
  const s = await scene(page);
  const unitW = () => page.evaluate(() => { const t = document.getElementById('tBot'); let u = t; while (u.parentElement && !u.parentElement.classList.contains('section-inner') && !(u.parentElement.classList.contains('frame-block') && !u.parentElement.dataset.textFrame)) u = u.parentElement; return { id: u.id, w: u.style.width || '' }; });
  const w0 = await unitW();
  await turnOn(page, s); const g = await wrapperPanel(page, s);
  await typeNum(page, '#ss-pady-num', 40);
  /* 넣는 길 = 캔버스 끌기(BG7b 꼴 · 판30 초록) — 레이어 프레임 목록 놓기는 다음 형제(지디 BG7a (가) · layer-panel-items.js:964) 라 안 들어감 */
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; document.getElementById('tBot').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await settle(page);
  const r = await waitStableRect(page, '#tBot'); await page.mouse.click(r.cx, r.cy); await frames2(page);
  if (!(await page.evaluate(() => document.getElementById('tBot').classList.contains('selected')))) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
  const to = await page.evaluate(({ host, wid }) => { const w = document.getElementById(wid).getBoundingClientRect(), h = document.getElementById(host).getBoundingClientRect(); return { x: h.left + 60, y: Math.min(w.bottom - 12, h.bottom + 20) }; }, { host: s.host, wid: g.wId });
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy - 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 14 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  expect((await bg7(page, s.host, g.wId)).child, '[전제] 아래 글 = 바깥 프레임 자식').toBe(true);
  await selectGrid(page, s.host); await clickOff(page);
  const w1 = await unitW();
  expect({ wrapped: (await geo(page, s.host)).wrapped, w: w1.w }, `BG14 켜기 전 ${JSON.stringify(w0)} · 끈 뒤 ${JSON.stringify(w1)}`).toEqual({ wrapped: false, w: w0.w });
  expect(s.errs).toEqual([]);
});
test('BG15 바깥 프레임(감싼 틀) 진짜 클릭 고름 → 그 패널 끄기 단추 = 감싼 틀 걷힘 · 켜기 전 저장 바이트', async ({ page }) => {
  const s = await scene(page);
  const ser0 = await page.evaluate(() => window.getSerializedCanvas());
  await turnOn(page, s); const g = await wrapperPanel(page, s);
  await typeNum(page, '#ss-pady-num', 40);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const p = await page.evaluate(({ wid, host }) => { const w = document.getElementById(wid).getBoundingClientRect(), h = document.getElementById(host).getBoundingClientRect(); return { x: h.left + h.width / 2, y: (w.top + h.top) / 2 }; }, { wid: g.wId, host: s.host });   // 위 여백 40 가운데
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((wid) => window._activeFrame?.id === wid || document.getElementById(wid).classList.contains('selected'), g.wId), '[전제] 진짜 클릭 = 감싼 틀 고름').toBe(true);
  await clickOff(page, '#ss-grid-bbg-off-self');   // 네갭 53605ae03 — 감싼 틀 자기 패널 끄기 단추
  expect({ wrapped: (await geo(page, s.host)).wrapped }, 'BG15 감싼 틀 걷힘').toEqual({ wrapped: false });
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  expect((await page.evaluate(() => window.getSerializedCanvas())) === ser0, 'BG15 켜기 전 저장 바이트(패딩 40 은 감싼 틀 키라 함께 걷힘)').toBe(true);
  expect(s.errs).toEqual([]);
});

/* ── 다음 판 ②③(지디 105 리뷰 3차 · 시트 105 · 대성 261208) ── */
async function layerDrop(page, srcId, dstId, where, open = []) {   // 레이어 진짜 끌기(page.dragAndDrop · 수지 프로브) · where = 'into'(줄 가운데) | 'below'(줄 아래 끝) · open = 펼칠 그리드 줄 id
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  /* 판31 차림 고침: 칸 줄은 그리드 줄이 접혀 있으면 안 섬([전제] 레이어 줄 없음) → 그리드 줄 꺾쇠로 펼침(SVG → dispatchEvent · 펼침 기억 layer-panel-items.js:1015) */
  for (const id of open) { await page.evaluate((id) => { const g = document.getElementById(id)?._layerGroup; if (g && g.classList.contains('collapsed')) g.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, id); await frames2(page); }
  const m = await page.evaluate(({ srcId, dstId }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
    const a = document.getElementById(srcId)?._layerItem, b = document.getElementById(dstId)?._layerItem;
    if (!a || !b || !b.getBoundingClientRect().height) return { missing: [!a && srcId, !b && dstId, b && !b.getBoundingClientRect().height && dstId + '(높이 0)'].filter(Boolean) }; a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { srcId, dstId });
  expect(m.missing, `[전제] 레이어 줄 ${srcId} · ${dstId}`).toBeUndefined();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: where === 'into' ? m.bh / 2 : m.bh - 2 } }); await frames2(page);
}
test('BG16 블리드 감싼 틀 → 다른 그리드 칸 안으로(레이어 칸 줄 위 놓기) = 칸 밖 넘침 0 · 섹션으로 다시 꺼냄 = 블리드 다시 붙음(폭 옮기기 전과 같음)', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  const secPad = await page.evaluate((sec) => Math.round(parseFloat(getComputedStyle(document.getElementById(sec).querySelector('.section-inner')).paddingLeft)), s.sec);
  await typeNum(page, '#ss-padx-num', secPad + 8);
  const g2 = await page.evaluate((sec) => { const S = document.getElementById(sec); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    const k = [...document.getElementById(id).children].find((x) => window.isFrameGridCell(x)); return { host: id, cell: k.id }; }, s.sec);   // 차림 — 받을 그리드(섹션 직속)
  const w0 = await page.evaluate((wid) => document.getElementById(wid).getBoundingClientRect().width, g.wId);
  await layerDrop(page, g.wId, g2.cell, 'into', [g2.host]);
  const inCell = await page.evaluate(({ wid, cell }) => { const w = document.getElementById(wid), k = document.getElementById(cell); const a = w.getBoundingClientRect(), b = k.getBoundingClientRect();
    return { parentIsCell: w.parentElement === k, overL: Math.round(b.left - a.left), overR: Math.round(a.right - b.right) }; }, { wid: g.wId, cell: g2.cell });
  expect(inCell.parentIsCell, `[전제] 감싼 틀 = 칸 직속 ${JSON.stringify(inCell)}`).toBe(true);
  expect({ overL: inCell.overL <= 1, overR: inCell.overR <= 1 }, `BG16 칸 안 넘침 ${JSON.stringify(inCell)}`).toEqual({ overL: true, overR: true });
  await layerDrop(page, g.wId, 'tTop', 'below');
  const out = await page.evaluate((wid) => { const w = document.getElementById(wid); return { inSec: !!w.parentElement?.classList.contains('section-inner'), w: w.getBoundingClientRect().width }; }, g.wId);
  expect(out.inSec, `[전제] 감싼 틀 = 섹션 직속으로 돌아옴 ${JSON.stringify(out)}`).toBe(true);
  expect(Math.abs(out.w - w0) <= 1, `BG16 꺼낸 뒤 블리드 다시 붙음 · 폭 ${w0} → ${out.w}`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('BG17 감싼 틀 안 absolute 블럭 · 끄기(#ss-grid-bbg-off) = 그 블럭 섹션 안쪽 기준 자리 그대로(튐 0)', async ({ page }) => {
  const s = await scene(page); await turnOn(page, s); const g = await wrapperPanel(page, s);
  await typeNum(page, '#ss-pady-num', 40);
  const a0 = await page.evaluate(({ wid }) => {   // 차림 — 아래 글을 감싼 틀 안(그리드 뒤)으로 옮겨 다시 묶고 absolute(감싼 틀 기준 left 30 · top 10)
    const w = document.getElementById(wid), t = document.getElementById('tBot'); let u = t; while (u.parentElement && !u.parentElement.classList.contains('section-inner')) u = u.parentElement;
    w.appendChild(u); u.style.position = 'absolute'; u.style.left = '30px'; u.style.top = '10px';
    [u, ...u.querySelectorAll('.text-block')].filter((e) => e.classList.contains('text-block')).forEach((b) => { b._blockBound = false; window.bindBlock(b); });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    const r = t.getBoundingClientRect(), ir = t.closest('.section-block').querySelector('.section-inner').getBoundingClientRect(); return { x: Math.round(r.left - ir.left), y: Math.round(r.top - ir.top), abs: getComputedStyle(u).position === 'absolute', inWrap: w.contains(t), wPos: getComputedStyle(w).position }; }, { wid: g.wId });
  expect({ abs: a0.abs, inWrap: a0.inWrap }, `[전제] 감싼 틀 안 absolute ${JSON.stringify(a0)}`).toEqual({ abs: true, inWrap: true });
  await selectGrid(page, s.host); await clickOff(page);
  expect((await geo(page, s.host)).wrapped, '[전제] 끔 = 걷힘').toBe(false);
  /* 자 바뀜(네갭 가름 · 진단 수지 2d031ecd1: 섹션 안쪽 기준 y 694−444 = 250 = 506−256 · x 같음 · 섹션이 화면에서 188 움직임 = 고르기 클릭·틀 걷힘 스크롤이 섞임 · 끄기 길엔 scrollIntoView 0)
     뜻 그대로 = 끈 뒤 자리 그대로 · 자 = section-inner 위·왼 끝 기준 */
  const a1 = await page.evaluate(() => { const t = document.getElementById('tBot'), r = t.getBoundingClientRect(), ir = t.closest('.section-block').querySelector('.section-inner').getBoundingClientRect(); return { x: Math.round(r.left - ir.left), y: Math.round(r.top - ir.top) }; });
  expect({ dx: Math.abs(a1.x - a0.x) <= 1, dy: Math.abs(a1.y - a0.y) <= 1 }, `BG17 자리 ${JSON.stringify(a0)} → ${JSON.stringify(a1)}`).toEqual({ dx: true, dy: true });
  expect(s.errs).toEqual([]);
});
