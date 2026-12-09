/* frame-grid-p2b.dom.spec.js — P2 남은 넷 (GRID-FRAME-MODE · 지디 261124 GO)
 * B1~B3 = D3 «여러 칸 골라 일괄»: 칸 하나 고른 뒤 ⇧클릭으로 같은 그리드의 칸을 더 고르고, 칸 패널에서 바꾼 값이 고른 칸 모두에 들어간다.
 *   ★기대 고침(PARITY 22 · 지디 261209 · frame-grid.js:983-984 «칸 고른 채 ⇧ = 앵커~누른 칸 직사각형 범위» · 엑셀 꼴 · 네갭 가름 · 샤샤):
 *     B1·B2 ⇧ 끝 칸 = 3×1 범위 [c0,c1,c2] · B1 장면 3×2 = 범위 밖(아래 줄) 칸 무변 · B3 ⇧ 다시 = 앵커~새 칸으로 범위 다시 잡음(빼기 없음)
 *   (옛 그리드 «모든 칸» 여백·배경·모서리 = 대조표 A 행 · 열 기본값 없이 칸마다 박는다 = D3)
 * ⛔앱 0 · 9510 무접촉(_root-harness). 고정 대기 0(dom-fixed-wait-census).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page, { rows = 1 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (rows) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, cellPad: 24 }); const h = document.getElementById(id);
    for (const k of h.children) { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '80px'; k.appendChild(g); }
    if (rows === 2) { window.frameGridResize(h, 3, 2); for (const k of h.children) if (window.isFrameGridCell(k) && !k.querySelector('.gap-block')) { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '80px'; k.appendChild(g); } }
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    const ks = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc));
    return { host: id, c0: ks[0].id, c1: ks[1].id, c2: ks[2].id, below: ks.slice(3).map((k) => k.id) };
  }, rows);
  return { errs, ...ids };
}
const pickOnly = (page, id) => page.evaluate((id) => { window.deselectAll(); const k = document.getElementById(id); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, id);
async function shiftClick(page, id) {
  const a = await waitStableRect(page, `#${id}`);
  await page.keyboard.down('Shift'); await page.mouse.click(a.left + 6, a.top + 6); await page.keyboard.up('Shift');
}
/* C7c 기대 고침(nk-c7c-51 C · 표준 Fill F2 · ce86d12d8 prop-frame.js): 칠 없음이면 색 칸(#ss-bg-hex) 대신 머리 ＋(#ss-fill-add) → 차림 = ＋ 진짜 클릭으로 칠 켬(값 넣기 뜻 그대로) */
async function fillOn(page) { if (await page.locator('#ss-bg-hex').count()) return; const a = page.locator('#ss-fill-add'); expect(await a.count(), '[전제] 칠 없음 = 머리 ＋(#ss-fill-add)').toBe(1); await a.click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); expect(await page.locator('#ss-bg-hex').count(), '[전제] ＋ 뒤 색 칸').toBe(1); }
const put = (page, id, v) => page.evaluate(({ id, v }) => {
  const el = document.getElementById(id); if (!el) return false;
  el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
}, { id, v });
const look = (page, ids) => page.evaluate((ids) => ids.map(id => { const cs = getComputedStyle(document.getElementById(id)); return [cs.paddingTop, cs.backgroundColor, cs.borderTopLeftRadius].join(' '); }), ids);
const picked = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter(k => k.classList.contains('fg-cell-selected')).map(k => k.id), host);

test('B1 칸 고르고 ⇧클릭 = 앵커~누른 칸 범위(3×1) · 칸 패널 값 → 범위 칸 모두(범위 밖 아래 줄 무변)', async ({ page }) => {
  const s = await scene(page, { rows: 2 });
  expect(s.below.length, '[전제] 3×2 = 아래 줄 셋').toBe(3);
  await pickOnly(page, s.c0);
  await shiftClick(page, s.c2);
  expect(await picked(page, s.host), '⇧클릭 = 앵커(c0)~누른 칸(c2) 범위(PARITY 22)').toEqual([s.c0, s.c1, s.c2]);
  expect(await page.evaluate((c0) => window._activeFrame?.id === c0 && !!document.getElementById('ss-pady-num'), s.c0), '패널은 처음 칸 그대로').toBe(true);
  const beforeBelow = await look(page, s.below);
  await fillOn(page);
  expect(await picked(page, s.host), '[전제] ＋ 뒤도 고른 칸 그대로').toEqual([s.c0, s.c1, s.c2]);
  expect(await put(page, 'ss-pady-num', 30)).toBe(true);
  expect(await put(page, 'ss-bg-hex', '#ffeecc')).toBe(true);
  expect(await put(page, 'ss-radius-num', 9)).toBe(true);
  const [l0, l1, l2] = await look(page, [s.c0, s.c1, s.c2]);
  expect(l0).toBe('30px rgb(255, 238, 204) 9px');
  expect([l1, l2], '범위 칸 모두 같은 값').toEqual([l0, l0]);
  expect(await look(page, s.below), '범위 밖(아래 줄) 칸 무변').toEqual(beforeBelow);
  expect(s.errs).toEqual([]);
});

test('B2 일괄 바꿈 = ⌘Z 한 번에 고른 칸 모두 되돌림', async ({ page }) => {
  const s = await scene(page);
  const orig = await look(page, [s.c0, s.c1, s.c2]);
  await pickOnly(page, s.c0);
  await shiftClick(page, s.c2);
  expect(await picked(page, s.host), '[전제] ⇧ = 범위 3×1').toEqual([s.c0, s.c1, s.c2]);
  await page.evaluate(() => window.ensureHistoryCheckpoint?.('시험 기준'));
  expect(await put(page, 'ss-pady-num', 30)).toBe(true);
  const mid = await look(page, [s.c0, s.c1, s.c2]);
  expect(mid.every((x) => x.startsWith('30px')), '전제 — 셋 다 바뀌었다').toBe(true);
  await page.evaluate(() => window.undo());
  expect(await look(page, [s.c0, s.c1, s.c2]), '⌘Z 한 번 = 셋 다 원래').toEqual(orig);
  expect(s.errs).toEqual([]);
});

test('B3 ⇧ 없는 클릭이면 고른 칸이 풀린다 · 저장본에 «고름» 표식 0 · 다시 ⇧클릭 = 앵커~새 칸 범위 다시(엑셀 꼴 · 빼기 없음)', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c0);
  await shiftClick(page, s.c1);
  expect(await picked(page, s.host), '⇧ c1 = 범위 c0~c1').toEqual([s.c0, s.c1]);
  await shiftClick(page, s.c2);
  expect(await picked(page, s.host), '⇧ c2 = 범위 c0~c2').toEqual([s.c0, s.c1, s.c2]);
  expect(await page.evaluate(() => (window.getSerializedCanvas?.() || '').includes('fg-cell-selected')), '저장본에 고름 표식이 안 샌다').toBe(false);
  await shiftClick(page, s.c1);
  expect(await picked(page, s.host), '다시 ⇧ c1 = 앵커 c0~c1 범위로 다시 잡음(빼기 아님)').toEqual([s.c0, s.c1]);
  const a = await waitStableRect(page, `#${s.c1}`);
  await page.mouse.click(a.left + 6, a.top + 6);
  expect(await picked(page, s.host), '⇧ 없는 클릭 = 풀림').toEqual([]);
  expect(s.errs).toEqual([]);
});

/* ⑷ 칸 배경 이미지 «실제로 넣기» — 대조표 C 의 «배경 이미지 단추»는 있음만 쟀다(parity). 진짜 파일 입력(setInputFiles)으로 넣는다. */
const PNG_1PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
test('B4 칸 배경 이미지 — 파일 넣기 = 그 칸에만 그림 · 칸 자리·크기 무변 · 저장본에 실림 · ⌘Z 로 걷힘', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c1);
  const geo = () => page.evaluate((ids) => ids.map(id => { const k = document.getElementById(id); return [k.parentElement?.dataset.layout, k.style.gridColumn, k.offsetWidth, k.offsetHeight].join('|'); }), [s.c0, s.c1, s.c2]);
  /* C7c 기대 고침(nk-c7c-51 C · 12777 R9): 28 프레임 = «이미지 선택» 파일 칸(#ss-bg-img-input) 걷힘 · 그림 넣기 = 색 칩 고르개 이미지 탭 goya-cp:image(prop-frame.js _putBgImg · 같은 키 dataset.bgImg) · C7c 시험 꼴(fill-12777 R9) */
  await fillOn(page);
  const g0 = await geo();
  await page.evaluate(() => window.ensureHistoryCheckpoint?.('시험 기준'));
  expect(await page.evaluate(() => document.getElementById('ss-bg-color')?.dataset.cpModes || ''), '[전제] 칩 고르개 이미지 탭').toContain('image');
  await page.evaluate((src) => document.getElementById('ss-bg-color').dispatchEvent(new CustomEvent('goya-cp:image', { bubbles: true, detail: { src, fit: 'fill', commit: true } })), 'data:image/png;base64,' + PNG_1PX.toString('base64'));
  await page.waitForFunction((c1) => !!document.getElementById(c1).dataset.bgImg, s.c1);
  const r = await page.evaluate(({ c0, c1, c2 }) => ({
    img: getComputedStyle(document.getElementById(c1)).backgroundImage.startsWith('url('),
    others: [c0, c2].map(id => getComputedStyle(document.getElementById(id)).backgroundImage),
    saved: (window.getSerializedCanvas?.() || '').includes('data-bg-img'),
  }), s);
  expect(r).toEqual({ img: true, others: ['none', 'none'], saved: true });
  expect(await geo(), '칸 자리·크기 무변(그리드 그대로)').toEqual(g0);
  await page.evaluate(() => window.undo());
  expect(await page.evaluate((c1) => { const k = document.getElementById(c1); return [!!k?.dataset.bgImg, k && getComputedStyle(k).backgroundImage]; }, s.c1), '⌘Z = 그림 걷힘').toEqual([false, 'none']);
  expect(s.errs).toEqual([]);
});

/* ⑶ OS 클립보드 TSV — 옛 그리드 grdCopyRange 는 claimInternalClipboard(TSV) 로 OS 에도 올렸다(엑셀·시트에 붙으면 표).
   새 그리드 칸 범위 복사(frameGridCopyCells)도 같은 자로 올린다. ⇧클릭으로 고른 칸(D3)이 곧 «칸 범위»다. */
async function textScene(page) {
  const s = await scene(page);
  await page.evaluate(({ host }) => {
    const h = document.getElementById(host); window.frameGridResize(h, 3, 2);
    const sec = document.querySelector('.section-block');
    const put = (k, t) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: t }); window._activeFrame = null; };
    const ks = [...h.children]; put(ks[0], '가'); put(ks[1], '나\t탭'); put(ks[3], '라');
    window.deselectAll(); window.__os = []; window._writeSpy = window.claimInternalClipboard;
    window.claimInternalClipboard = (t) => { window.__os.push(t); return window._writeSpy(t); };
  }, s);
  const ids = await page.evaluate(({ host }) => [...document.getElementById(host).children].map(k => k.id), s);
  return { ...s, ks: ids };
}
test('R5 ⇧로 고른 칸 범위 ⌘C → OS 에 TSV(행 = 줄바꿈 · 칸 = 탭 · 칸 안 탭/줄바꿈은 빈칸)', async ({ page }) => {
  const s = await textScene(page);
  await pickOnly(page, s.ks[0]);
  await shiftClick(page, s.ks[4]);
  expect(await page.evaluate(() => window.frameGridCopyCells()), '⇧로 고른 칸이 칸 범위 복사에 닿는다').toBe(true);
  expect(await page.evaluate(() => window.__os)).toEqual(['가\t나 탭\n라\t']);
  expect(s.errs).toEqual([]);
});
test('R6 글이 없는 칸 범위면 OS 에 «고디터 그리드 칸 w×h»(옛 그리드와 같은 말)', async ({ page }) => {
  const s = await textScene(page);
  await pickOnly(page, s.ks[2]);
  await shiftClick(page, s.ks[5]);
  expect(await page.evaluate(() => window.frameGridCopyCells())).toBe(true);
  expect(await page.evaluate(() => window.__os)).toEqual(['고디터 그리드 칸 1×2']);
  expect(s.errs).toEqual([]);
});

/* ══ D4 칸 선 한 벌(호스트 data-grid-lines · 파생 층 .fg-lines) — 지디 261124 조건 ①②③ ══ */
const LINES = { box: { w: 2, color: '#ff0000' }, col: { on: true, w: 6, color: '#00aa00' }, row: { on: true, w: 6, color: '#0000ff' }, outer: { w: 4, color: '#111111', sides: [true, false, true, false] } };
async function linesScene(page) {
  const s = await scene(page);
  await page.evaluate(({ host, L }) => { const h = document.getElementById(host); window.frameGridResize(h, 3, 2); window.frameGridSetGap(h, 'col', 20); window.frameGridSetGap(h, 'row', 20); window.frameGridSetLines(h, L); window.clearHistory?.(); }, { host: s.host, L: LINES });
  return s;
}
const layers = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return { n: [...h.children].filter(window.isGridLinesLayer).length, marks: h.querySelectorAll('.fg-lines i').length, cells: [...h.children].filter(window.isFrameGridCell).length }; }, host);
// 3×2 · col 2경계×2행(칸마다) = 4 · row 1경계×3열 = 3 · box 6칸 · outer 1 ⇒ 14
const FULL = { n: 1, marks: 14, cells: 6 };

test('L1 모델 → 층 «정확히 하나» · 선 수 = 모델대로 · 층은 누르기를 안 먹는다 · 선 없애면 층 0', async ({ page }) => {
  const s = await linesScene(page);
  expect(await layers(page, s.host)).toEqual(FULL);
  expect(await page.evaluate((host) => getComputedStyle(document.getElementById(host).querySelector('.fg-lines')).pointerEvents, s.host)).toBe('none');
  await page.evaluate((host) => window.frameGridSetLines(document.getElementById(host), null), s.host);
  expect(await layers(page, s.host)).toEqual({ n: 0, marks: 0, cells: 6 });
  expect(s.errs).toEqual([]);
});

test('L2 ★층 0 — 저장본 · 복사 · 레이어 패널 (모델 data-grid-lines 는 저장본에 있다) · HTML = 그리드마다 층 정확히 1', async ({ page }) => {
  const s = await linesScene(page);
  const r = await page.evaluate(async (host) => {
    const h = document.getElementById(host);
    const saved = window.getSerializedCanvas?.() || '';
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h;
    window.copySelected?.();
    const before = new Set([...document.querySelectorAll('[data-layout="grid"]')].map(x => x.id));
    window.pasteClipboard?.();
    await new Promise(r => requestAnimationFrame(r));   // 들어온 그리드를 다시 그리는 자는 MutationObserver(마이크로태스크) — 한 프레임 뒤에 잰다
    const pasted = [...document.querySelectorAll('[data-layout="grid"]')].filter(x => !before.has(x.id));
    window.buildLayerPanel();
    const lp = h._layerItem ? h._layerItem.closest('.layer-row-group, .layer-row-wrapper, .layer-item')?.parentElement : null;
    const lpTxt = document.getElementById('layer-panel-body')?.innerHTML || '';
    return {
      savedLayer: saved.includes('fg-lines'), savedModel: saved.includes('data-grid-lines'),
      pastedHosts: pasted.length,
      pastedLayers: pasted.map(p => [...p.children].filter(window.isGridLinesLayer).length),
      layerPanelHasLayer: /fg-lines/.test(lpTxt) || !!document.querySelector('#layer-panel-body [data-block-id$="fg-lines"]'),
      layerPanelHostKids: h._layerItem ? null : 'no-item',
    };
  }, s.host);
  expect(r.savedLayer, '저장본에 층 0').toBe(false);
  expect(r.savedModel, '저장본에 모델은 있다').toBe(true);
  expect(r.pastedHosts, '전제 — 붙여넣기가 됐다').toBe(1);
  expect(r.pastedLayers, '붙인 그리드 = 모델에서 다시 그린 층 «정확히 1»(복사본에 실려 온 층 0 · 두 겹 0)').toEqual([1]);
  expect(r.layerPanelHasLayer, '레이어 패널에 층 0').toBe(false);
  // 복사 묶음 자체에 층이 없다 — 붙이기가 다시 그리면 위 [1] 은 실린 층이 있어도 1 이 된다(두 겹 정리). 그래서 묶음을 직접 본다:
  //   프레임 복사는 _frameItem.html 을 실어 둔다 · 그 html 을 만드는 자리(_htmlSansGridLines)를 고른 호스트로 다시 부른다.
  const copied = await page.evaluate((host) => { const h = document.getElementById(host); window.deselectAll(); h.classList.add('selected'); window._activeFrame = h;
    const seen = []; const d = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML');
    Object.defineProperty(Element.prototype, 'outerHTML', { configurable: true, get() { const v = d.get.call(this); if (this.id === h.id) seen.push(v); return v; }, set: d.set });
    try { window.copySelected(); } finally { Object.defineProperty(Element.prototype, 'outerHTML', d); }
    return { liveHasLayer: !!h.querySelector('.fg-lines'), clones: seen.length, cloneLayers: seen.map(v => (v.match(/fg-lines/g) || []).length) };
  }, s.host);
  expect(copied.liveHasLayer, '전제 — 살아 있는 호스트엔 층이 있다').toBe(true);
  expect(copied.clones, '전제 — 복사가 호스트 html 을 묶음에 실었다').toBeGreaterThan(0);
  expect(copied.cloneLayers.every(n => n === 0), '복사 묶음 html 에 층 0').toBe(true);
  // HTML 내보내기 — 실제 다운로드 파일
  const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { /* C7c 7233679ed HTML-EXPORT-ADMIN-ONLY-01(export-html.js:100) — 관리자 켜기 = C7c 시험 꼴(block-opacity.dom.spec.js:88) */ window.__admin._forceState({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
  const html = require('fs').readFileSync(await dh.path(), 'utf8');
  // HTML 은 «문서»라 선이 보여야 한다(하프톤·원뿔 덮개 선례 · 지디 261124 정정) ⇒ 선 있는 그리드마다 층 «정확히 1»(두 겹 0)
  const hostsWithLines = (html.match(/data-grid-lines=/g) || []).length;
  expect(hostsWithLines, '전제 — HTML 에 선 있는 그리드 둘(원본 + 붙인 것)').toBe(2);
  expect((html.match(/class="fg-lines"/g) || []).length, 'HTML 층 = 그리드마다 정확히 1').toBe(hostsWithLines);
  expect(s.errs).toEqual([]);
});

test('L3 ★층 «정확히 1» — 로드(rebindAll) · ⌘Z/⌘⇧Z · applyFrameGrid 두 번 · 저장본 다시 열기 뒤', async ({ page }) => {
  const s = await linesScene(page);
  const r = await page.evaluate(async (host) => {
    const n = () => [...document.getElementById(host).children].filter(window.isGridLinesLayer).length;
    const out = {};
    window.rebindAll(); out.rebind = n();
    const h = document.getElementById(host); window.applyFrameGrid(h); window.applyFrameGrid(h); out.apply2 = n();
    window.ensureHistoryCheckpoint?.('기준'); window.frameGridSetGap(h, 'col', 40); window.pushHistory?.('간격');
    window.undo(); out.undo = n(); window.redo(); out.redo = n();
    const html = window.getSerializedCanvas();
    const c = document.getElementById('canvas'); c.innerHTML = typeof html === 'string' && html.trim().startsWith('<') ? html : (JSON.parse(html).canvas || html);
    window.rebindAll(); out.reopen = n();
    return out;
  }, s.host);
  expect(r).toEqual({ rebind: 1, apply2: 1, undo: 1, redo: 1, reopen: 1 });
  expect(await layers(page, s.host)).toEqual(FULL);
  expect(s.errs).toEqual([]);
});

test('L4 ★PNG(html2canvas 산출) — 열 사이 줄 색이 그 자리에 찍힌다 · 선 끈 판은 안 찍힌다(대조)', async ({ page }) => {
  const s = await linesScene(page);
  const shoot = () => page.evaluate(async (host) => {
    const ex = await import('/js/io/export-image.js');
    const h = document.getElementById(host), sec = h.closest('.section-block');
    const hr = h.getBoundingClientRect(), sr = sec.getBoundingClientRect(), k = hr.width / h.offsetWidth;
    const r = window.frameGridLineRects(h).find(x => x.kind === 'rule' && x.h > x.w);   // 첫 세로 줄
    const pt = { x: hr.left - sr.left + (h.clientLeft + r.x + r.w / 2) * k, y: hr.top - sr.top + (h.clientTop + r.y + r.h / 2) * k, cw: sr.width };
    window.deselectAll();
    const clone = await ex.prepareCloneForCapture(sec, 860, false); ex.renderComponentsInClone(clone);
    const { canvas } = await ex.captureCloneToCanvas(clone, 860, '#ffffff', false, sec); clone.remove();
    const q = canvas.width / pt.cw; const d = canvas.getContext('2d').getImageData(Math.round(pt.x * q), Math.round(pt.y * q), 1, 1).data;
    return [d[0], d[1], d[2]];
  }, s.host);
  const on = await shoot();
  expect(on[1] > 120 && on[0] < 80 && on[2] < 80, `줄 자리 = 초록(#00aa00) — 받음 rgb(${on})`).toBe(true);
  await page.evaluate((host) => { const h = document.getElementById(host); const m = window.readFrameGridLines(h); delete m.col; window.frameGridSetLines(h, m); }, s.host);
  const off = await page.evaluate(async (host) => {
    const ex = await import('/js/io/export-image.js'); const h = document.getElementById(host), sec = h.closest('.section-block');
    const clone = await ex.prepareCloneForCapture(sec, 860, false); ex.renderComponentsInClone(clone);
    const { canvas } = await ex.captureCloneToCanvas(clone, 860, '#ffffff', false, sec); clone.remove();
    return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, i, a) => i % 4 === 0 && a[i] < 60 && a[i + 1] > 140 && a[i + 2] < 60);
  }, s.host);
  expect(off, '열 사이 줄을 끈 판엔 초록이 한 점도 없다').toBe(false);
  expect(s.errs).toEqual([]);
});

test('L5 ★Figma JSON — 선마다 칠한 사각형 프레임 노드(층 자와 같은 자리·색)', async ({ page }) => {
  const s = await linesScene(page);
  const r = await page.evaluate(async (host) => {
    const ps = { bg: '#eeeeee', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    let found = null; const walk = (o) => { if (!o || typeof o !== 'object' || found) return; if (o.type === 'frame' && o.id === host) { found = o; return; } Object.values(o).forEach(walk); };
    walk(json);
    if (!found) return { found: false };
    const lines = found.children.filter(c => c.block.name === 'grid-line');
    const green = lines.filter(c => c.block.bg === '#00aa00');
    const rule = window.frameGridLineRects(document.getElementById(host)).find(x => x.kind === 'rule' && x.color === '#00aa00');
    return { found: true, cells: found.children.filter(c => c.block.name !== 'grid-line').length, lines: lines.length, green: green.length, firstGreenAt: green[0] ? [green[0].x, green[0].y, green[0].w, green[0].block.height] : null, rule: [rule.x, rule.y, rule.w, rule.h] };
  }, s.host);
  // 줄 4(초록) + 3(파랑) + 칸 테두리 6칸×4변 = 24 + 바깥(위·아래) 2 ⇒ 33
  expect(r).toMatchObject({ found: true, cells: 6, lines: 33, green: 4 });
  expect(r.firstGreenAt, '노드 자리·크기 = 화면 층과 같은 자').toEqual(r.rule);
  expect(s.errs).toEqual([]);
});

test('L6 패널 «칸 선» — 굵기·색 넣기 → 층 · ⌘Z 한 번에 선 걷힘', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((host) => { const h = document.getElementById(host); window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); }, s.host);
  expect(await page.evaluate(() => ['ss-gl-box-w', 'ss-gl-col-w', 'ss-gl-row-w', 'ss-gl-outer-w', 'ss-gl-outer-s0'].filter(i => !document.getElementById(i))), '칸 선 칸이 다 있다').toEqual([]);
  expect(await put(page, 'ss-gl-col-color', '#00aa00')).toBe(true);
  expect(await put(page, 'ss-gl-col-w', 3)).toBe(true);
  const r = await page.evaluate((host) => { const h = document.getElementById(host); return { model: window.readFrameGridLines(h), marks: h.querySelectorAll('.fg-lines i').length }; }, s.host);
  expect(r.model?.col).toMatchObject({ on: true, w: 3, color: '#00aa00' });
  expect(r.marks, '3열 1행 = 열 사이 줄 2').toBe(2);
  await page.evaluate(() => window.undo());
  expect(await page.evaluate((host) => document.getElementById(host).querySelectorAll('.fg-lines i').length, s.host), '⌘Z = 선 0').toBe(0);
  expect(s.errs).toEqual([]);
});

test('L7 칸 테두리 — 간격 0 이면 맞닿은 변 «한 줄»(옛 그리드와 같은 자리) · 간격 있으면 칸마다 네 변', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((host) => {
    const h = document.getElementById(host); window.frameGridResize(h, 2, 2);
    const sides = () => window.frameGridLineRects(h).filter(x => x.kind === 'box').map(x => x.sides.map(Number).join(''));
    window.frameGridSetGap(h, 'col', 0); window.frameGridSetGap(h, 'row', 0); window.frameGridSetLines(h, { box: { w: 2, color: '#ff0000' } });
    const g0 = sides();
    window.frameGridSetGap(h, 'col', 16); window.frameGridSetGap(h, 'row', 16);
    return { g0, g16: sides() };
  }, s.host);
  // 칸 순서 = (0,0)(0,1)(1,0)(1,1) · 변 순서 = 위·오른·아래·왼
  expect(r.g0, '간격 0 — 위는 첫 행만 · 왼은 첫 열만').toEqual(['1111', '1110', '0111', '0110']);
  expect(r.g16, '간격 16 — 칸마다 네 변').toEqual(['1111', '1111', '1111', '1111']);
  expect(s.errs).toEqual([]);
});
