/* frame-grid-9470-host-height-98.dom.spec.js — 지디 98 (방향 다시 · 리뷰 a1cf70736 미수렴 뒤 · 대성 261208) · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   새 방향 = 그리는 길만: 그리드 호스트 data-height 를 min-height 로 그림 · 저장값 손 0 · 행 track 손 0(auto 그대로) · 패널 높이 칸 = data-height 만 바꿈
 *   K1 옛 data-height 210 · track 141+141 열기 → 보이는 282 · 저장 data-height 210 그대로 · 행 그대로
 *   K2 옛 data-height 210 · track 75+75 열기 → 보이는 210 · 행 75+75 그대로 · 칸 넘침 0
 *   K3 그리드 고르고 패널 높이 칸(#ss-height-num) 진짜 입력 = data-height 바뀜 · 행 손 0 · 진짜 ⌘Z 한 번 = 옛 data-height
 *   KB1 리뷰 B1 막음: 행 100+400 그리드 · 패널에 «300» 한 글자씩 진짜 입력 = 행 100+400 그대로(비율 손 0) · data-height 300
 *   KB3 리뷰 B3 막음: auto 두 행 + 옛 data-height 300 문서 열기 = 행 auto auto 그대로
 *   2차 리뷰(53a418ecc · /tmp/review2-98-53a418ecc.md) 비차단 덧: KN1 H=600 · 내용 작은 auto 두 행 · 아래 손잡이 1px 진짜 끌기 = 행이 stretch 높이(≈300) px 로 안 굳음
 *   KN2 그리드 + 글 여럿 고름(진짜 클릭 · ⇧클릭) 리사이즈 손잡이 진짜 끌기 = 그리드 호스트 style.height 안 박힘(data-height 꼴) · 뒤 그리드 편집(간격 진짜 입력)에도 보이는 높이 그대로
 *   KN4 패널 높이 칸 비우고 Enter = data-height 걷힘
 *   KX1~KX4(지디 ⓓ 덧 · 옛 문서 data-height 210 · 행 141+141 그대로 열고): KX1 Figma 내보내기 그리드 노드 height = 그려진 높이(인라인 210 아님) · KX2 PNG 찍기 사본(prepareCloneForCapture · 판10 뒤 차림 고침) 칸 다 보임 · KX3 HTML 내보내기(exportHTMLFile) 따로 연 페이지 그리드 높이 = 그려진 + 내보낸 그리드 인라인 min-height = data-height px · 일반 프레임 안 박힘 · 내보내기 전후 문서 바이트 같음 · KX4 일반 프레임 data-height 300 = 높이 300 그대로(규칙 = [data-layout=grid] 한정)
 *   KH5(네갭 캡처 판 · 대성): data-height 420 · track 100+100 · 칸 배경(칸 고름 → #ss-bg-hex) · 칸 사이 선(#ss-gl-col-w) · 바깥 선(#ss-gl-outer-w) 패널 진짜 입력으로 켤 때마다 = 호스트 style.height 빔 · min-height 420 · 다시 열기 뒤도
 *   «보이는 높이» = 호스트 내용 상자(offsetHeight − 위·아래 패딩) · 열기 = serializeProject → applyProjectData(진짜 여는 길) · 리뷰 전문 /tmp/review-98-a1cf70736.md · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');   // C7c 합친 머리 — 새 그리드 판 = Component 탭(네갭 nk-c7c-51 «B 옮김» · 탑 13427 ③)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* 옛 문서 차림: rowPx = 행 track px(둘) · dh = 박힌 data-height(+ style.height) → 저장 → 진짜 여는 길로 열기 */
async function oldDoc(page, { rowPx, dh, rows = null }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ rowPx, dh, rows }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 0, rowGap: 0, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify((rows || [rowPx + 'px', rowPx + 'px']).map((v) => ({ s: v }))); window.applyFrameGrid(h);
    if (dh != null) { h.dataset.height = String(dh); h.style.height = dh + 'px'; }
    window.deselectAll(); window._activeFrame = null;
    const d = JSON.parse(window.serializeProject()); c.innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { rowPx, dh, rows });
  await settle(page);
  return { errs, host };
}
const look = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), cs = getComputedStyle(h);
  const vis = h.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), hb = h.getBoundingClientRect().bottom - parseFloat(cs.paddingBottom) * (h.getBoundingClientRect().height / h.offsetHeight);
  const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
  const over = cells.filter((k) => k.getBoundingClientRect().bottom > hb + 1 || k.scrollHeight > k.clientHeight + 1).length;
  const rows = window.readFrameGrid(h).rows, sum = rows.reduce((a, t) => a + (parseFloat(t) || 0), 0);
  return { vis: Math.round(vis), over, inlineH: h.style.height || '', rows, sum, dh: h.dataset.height || '' }; }, host);

/* K1 기대(지디 ⓓ CSS 만 · D1 지킴 · 로드 DOM·저장 바이트·더티 이력 0): 그려진 높이 = max(칸 내용 · data-height) · 넘침 0 + 열기만 하면 저장 바이트 같음 — 단언 뜻 그대로(근거 줄 = 지디 ⓓ) */
test('K1 옛 data-height 210 · track 282 열기 = 보이는 282 · 저장 data-height 210 그대로 · 행 그대로', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 141, dh: 210 });
  const l = await look(page, s.host);
  expect({ vis: Math.abs(l.vis - 282) <= 1, over: l.over, dh: l.dh, rows: l.rows }, `K1 ${JSON.stringify(l)}`).toEqual({ vis: true, over: 0, dh: '210', rows: ['141px', '141px'] });
  const again = await page.evaluate(async () => { const __o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(__o));   /* 지디 ⓐ(section-toolbar 는 저장본에 원래 있음 · 열 때 rebind 가 심음) — «rebind 한 번 지난 저장» 기준으로 견줌 */ const a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); const b = window.serializeProject(); const __d = (a, b) => { if (a === b) return ''; const T = (s) => s.split(/(?<=[>,{}\[\]])/); const A = T(a), B = T(b); let k = 0; while (k < A.length && k < B.length && A[k] === B[k]) k++; return ` · 첫 다른 조각 #${k}/${A.length}·${B.length} 전 «${A[k - 1] ?? ''}${A[k] ?? '(끝)'}» 뒤 «${B[k - 1] ?? ''}${B[k] ?? '(끝)'}»`; };   /* UNIT9 #5(fixed-window W1) — 고정 창(±80 글자) 대신 구조 조각(태그·JSON 경계 뒤 자름) 첫 다름 · 진단 글만 · 판정 손 0 */ return { same: a === b, diff: __d(a, b) }; });   // diff = 진단 메시지만(판정 손 0)
  expect(again.same, `K1 다시 저장 → 다시 열기 = 바이트 같음(그리는 길만 · 저장값 손 0)${again.diff}`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('K2 옛 data-height 210 · track 150 열기 = 보이는 210 · 행 75+75 그대로 · 칸 넘침 0', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 75, dh: 210 });
  const l = await look(page, s.host);
  expect({ vis: Math.abs(l.vis - 210) <= 1, over: l.over, rows: l.rows, dh: l.dh }, `K2 ${JSON.stringify(l)}`).toEqual({ vis: true, over: 0, rows: ['75px', '75px'], dh: '210' });
  expect(s.errs).toEqual([]);
});
async function pickGrid(page, host) {
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, host);
  const r = await waitStableRect(page, `#${cid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  const box = page.locator('#ss-height-num'); expect(await box.count(), '[전제] 패널 높이 칸').toBe(1); await box.scrollIntoViewIfNeeded();
  return box;
}
test('K3 패널 높이 칸 진짜 입력 = data-height 바뀜 · 행 손 0 · 진짜 ⌘Z 한 번 = 옛 data-height', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 100, dh: 210 });
  const l0 = await look(page, s.host), box = await pickGrid(page, s.host);
  await box.click({ clickCount: 3 }); await page.keyboard.type('320'); await page.keyboard.press('Enter'); await frames2(page);
  const l1 = await look(page, s.host);
  expect({ dh: l1.dh, rows: l1.rows }, `K3 ${JSON.stringify(l1)}`).toEqual({ dh: '320', rows: l0.rows });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await look(page, s.host)).dh, 'K3 ⌘Z 한 번 = 옛 data-height').toBe('210');
  expect(s.errs).toEqual([]);
});
test('KB1 리뷰 B1 — 행 100+400 · 패널에 «300» 한 글자씩 진짜 입력 = 행 그대로(비율 손 0) · data-height 300', async ({ page }) => {
  const s = await oldDoc(page, { dh: null, rows: ['100px', '400px'] });
  const box = await pickGrid(page, s.host);
  await box.click({ clickCount: 3 }); for (const ch of '300') await page.keyboard.type(ch); await page.keyboard.press('Enter'); await frames2(page);
  const l = await look(page, s.host);
  expect({ rows: l.rows, dh: l.dh }, `KB1 ${JSON.stringify(l)}`).toEqual({ rows: ['100px', '400px'], dh: '300' });
  expect(s.errs).toEqual([]);
});
test('KB3 리뷰 B3 — auto 두 행 + 옛 data-height 300 문서 열기 = 행 auto auto 그대로', async ({ page }) => {
  const s = await oldDoc(page, { dh: 300, rows: ['auto', 'auto'] });
  expect((await look(page, s.host)).rows, 'KB3 행 auto 그대로').toEqual(['auto', 'auto']);
  expect(s.errs).toEqual([]);
});

test('KN1 H=600 · 내용 작은 auto 두 행 · 아래 손잡이 1px 진짜 끌기 = 행이 stretch 높이 px 로 안 굳음', async ({ page }) => {
  const s = await oldDoc(page, { dh: 600, rows: ['auto', 'auto'] });
  const l0 = await look(page, s.host);
  expect(Math.abs(l0.vis - 600) <= 1, `[전제] 보이는 600(min-height) ${JSON.stringify(l0)}`).toBe(true);
  await pickGrid(page, s.host);
  const h = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.s');
  await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx, h.cy + 1, { steps: 2 }); await page.mouse.up(); await frames2(page);
  const l1 = await look(page, s.host);
  expect(l1.rows.every((t) => t === 'auto' || parseFloat(t) < 200), `KN1 행 ${JSON.stringify(l1.rows)}(stretch ≈300 px 로 굳으면 빨강)`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('KN2 그리드 + 글 여럿 고름 리사이즈 = 호스트 style.height 안 박힘 · 뒤 그리드 편집에도 보이는 높이 그대로', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 100, dh: null });
  await page.evaluate(() => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '옆 글' }); [...c.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = 'tX'; window.deselectAll(); });
  await settle(page);
  await pickGrid(page, s.host);
  const t = await waitStableRect(page, '#tX'); await page.keyboard.down('Shift'); await page.mouse.click(t.cx, t.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected') && document.getElementById('tX').classList.contains('selected'), s.host), '[전제] 그리드 + 글 여럿 고름').toBe(true);
  const hd = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.se');
  await page.mouse.move(hd.cx, hd.cy); await page.mouse.down(); await page.mouse.move(hd.cx + 20, hd.cy + 40, { steps: 6 }); await page.mouse.up(); await frames2(page);
  const l1 = await look(page, s.host);
  expect(l1.inlineH, `KN2 호스트 style.height 안 박힘 ${JSON.stringify(l1)}`).toBe('');
  await page.evaluate(() => window.deselectAll()); await pickGrid(page, s.host);
  const gap = page.locator('#ss-grid-colgap'); await gap.scrollIntoViewIfNeeded(); await gap.click({ clickCount: 3 }); await page.keyboard.type('20'); await page.keyboard.press('Enter'); await frames2(page);
  expect(Math.abs((await look(page, s.host)).vis - l1.vis) <= 1, 'KN2 그리드 편집 뒤 보이는 높이 그대로').toBe(true);
  expect(s.errs).toEqual([]);
});
test('KN4 패널 높이 칸 비우고 Enter = data-height 걷힘', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 100, dh: 320 });
  const box = await pickGrid(page, s.host);
  await box.click({ clickCount: 3 }); await page.keyboard.press('Backspace'); await page.keyboard.press('Enter'); await frames2(page);
  expect((await look(page, s.host)).dh, 'KN4 data-height 걷힘').toBe('');
  expect(s.errs).toEqual([]);
});

/* KH5 기대 고침(지디 ⓓ CSS 만 · 대성 261208): ⓓ 뒤 인라인 height 는 문서에 남는 게 맞음(로드·저장 손 0) → 기대 = 그려진 높이 420 · 넘침 0 · 저장값(data-height · 인라인 height) 무변 · 단언 뜻(켤 때마다 · 다시 열기 뒤도) 그대로 */
test('KH5 칸 배경 · 칸 사이 선 · 바깥 선 켤 때마다 = 그려진 높이 420 · 넘침 0 · data-height·인라인 height 무변 · 다시 열기 뒤도', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 100, dh: 420 });
  const hostSt = async () => { const l = await look(page, s.host); const ih = await page.evaluate((host) => document.getElementById(host).style.height || '', s.host); return { vis: l.vis, over: l.over, dh: l.dh, ih }; };
  const st0 = await hostSt();
  const ok = (st) => Math.abs(st.vis - 420) <= 1 && st.over === 0 && st.dh === '420' && st.ih === st0.ih;
  expect(ok(st0), `[전제] 연 뒤 ${JSON.stringify(st0)}`).toBe(true);
  /* ① 칸 배경 — 칸 고름(진짜 클릭 두 번) → 패널 배경 hex 진짜 입력 */
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, s.host);
  const r = await waitStableRect(page, `#${cid}`); await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.dataset.gridCell === 'true'), '[전제] 칸 고름').toBe(true);
  /* C7c 기대 고침(대성 판67 · C7c Fill 표준 F2 · p2b B1 꼴): 칠 없음 칸 = 색 칸 0 · 머리 ＋(#ss-fill-add) 진짜 클릭으로 칠 켬 뒤 같은 값 */
  if (!(await page.locator('#ss-bg-hex').count())) { const add = page.locator('#ss-fill-add'); expect(await add.count(), '[전제] 칠 없음 = 머리 ＋(#ss-fill-add)').toBe(1); await add.click(); await frames2(page); }
  const hex = page.locator('#ss-bg-hex'); expect(await hex.count(), '[전제] 칸 배경 hex 칸').toBe(1);
  await hex.scrollIntoViewIfNeeded(); await hex.click({ clickCount: 3 }); await page.keyboard.type('FFEECC'); await page.keyboard.press('Enter'); await frames2(page);
  expect(ok(await hostSt()), `KH5 칸 배경 뒤 ${JSON.stringify(await hostSt())}`).toBe(true);
  /* ② 칸 사이 선 · ③ 바깥 선 — 그리드 고름 → 굵기 1 진짜 입력 */
  await page.evaluate(() => window.deselectAll()); await frames2(page);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 그리드 고름').toBe(true);
  for (const k of ['col', 'outer']) {
    expect(await page.locator(`#ss-gl-${k}-w`).count(), `[전제] #ss-gl-${k}-w`).toBe(1);
    await rpTab(page, 'design'); const w = await showComp(page, `#ss-gl-${k}-w`, { what: `KH5 ${k} 선(Component «Grid»)` });   // C7c 기대 고침(nk-c7c-51 B) — 입력 뜻 그대로
    await w.scrollIntoViewIfNeeded(); await w.click({ clickCount: 3 }); await page.keyboard.type('1'); await page.keyboard.press('Enter'); await frames2(page);
    expect(ok(await hostSt()), `KH5 ${k} 선 켠 뒤 ${JSON.stringify(await hostSt())}`).toBe(true);
  }
  await rpTab(page, 'design');
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); window.clearHistory?.(); });
  await settle(page);
  expect(ok(await hostSt()), `KH5 다시 열기 뒤 ${JSON.stringify(await hostSt())}`).toBe(true);
  expect(s.errs).toEqual([]);
});

/* ── KX1~KX4 지디 ⓓ 덧(대성 261208) — 내보내기 셋 + 일반 프레임 손 0 ── */
const drawnH = (page, host) => page.evaluate((host) => document.getElementById(host).offsetHeight, host);
test('KX1 옛 문서(210 · 행 282) Figma 내보내기 그리드 노드 height = 그려진 높이(인라인 210 아님)', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 141, dh: 210 });
  const h = await drawnH(page, s.host);
  expect(h > 260, `[전제] 그려진 높이 ≥ 행 282 쪽(${h})`).toBe(true);
  const fh = await page.evaluate((host) => { let n = null; const walk = (v) => { if (!v || typeof v !== 'object' || n) return; if (Array.isArray(v)) return v.forEach(walk); if (v.id === host && Array.isArray(v.children)) { n = v; return; } Object.values(v).forEach(walk); }; walk(window.buildFigmaExportJSON(null)); return n ? n.height : null; }, s.host);
  expect(fh != null, '[전제] 내보내기에 그리드 노드').toBe(true);
  expect({ same: Math.abs(fh - h) <= 1, not210: Math.abs(fh - 210) > 1 }, `KX1 Figma 높이 ${fh} · 그려진 ${h}`).toEqual({ same: true, not210: true });
  expect(s.errs).toEqual([]);
});
/* KX2 차림 고침(판10 [전제] «err [object Event]» = exportSection 이 html2canvas 전에 그림 불러오기 오류 이벤트로 던짐 짐작): 내보내기 통째 대신 PNG 찍기 사본을 만드는 문 prepareCloneForCapture(js/io/export-image.js:281 · exportSection 안 :652 와 같은 문)을 모듈로 불러 그 사본을 잼 · 단언 뜻 그대로 */
test('KX2 옛 문서 PNG 찍기 사본(prepareCloneForCapture) = 그리드 칸 다 보임(호스트 아래 ≥ 칸 아래) · 높이 = 그려진', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 141, dh: 210 });
  const h = await drawnH(page, s.host);
  const got = await page.evaluate(async (host) => {
    const m = await import(new URL('js/io/export-image.js', location.href).href);
    const sec = document.getElementById(host).closest('.section-block');
    const clone = await m.prepareCloneForCapture(sec, sec.offsetWidth, false);
    const g = clone.querySelector('[data-layout="grid"]');
    const out = g ? (() => { const r = g.getBoundingClientRect(), k = r.height / (g.offsetHeight || 1), cb = Math.max(...[...g.children].filter((x) => x.dataset && x.dataset.gridCell === 'true').map((x) => x.getBoundingClientRect().bottom)); return { h: g.offsetHeight, clipped: cb > r.bottom + k }; })() : null;
    clone.remove?.();
    return out;
  }, s.host);
  expect(got != null, '[전제] 찍기 사본에 그리드').toBe(true);
  expect({ clipped: got.clipped, same: Math.abs(got.h - h) <= 1 }, `KX2 찍기 사본 그리드 ${JSON.stringify(got)} · 그려진 ${h}`).toEqual({ clipped: false, same: true });
  expect(s.errs).toEqual([]);
});
test('KX3 옛 문서 HTML 내보내기 = 따로 연 페이지 그리드 높이 = 그려진 · 내보낸 html 그리드 인라인 min-height = data-height px · 일반 프레임 안 박힘 · 내보내기 전후 문서 저장 바이트 같음', async ({ page, context }) => {
  const s = await oldDoc(page, { rowPx: 141, dh: 210 });
  const fid = await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].filter((f) => f.dataset.layout !== 'grid').pop(); window.updateFrameBlock(F.id, { width: 400, height: 300 }); window.deselectAll(); return F.id; });
  await settle(page);
  const h = await drawnH(page, s.host), ser0 = await page.evaluate(() => window.serializeProject());
  const fmh0 = await page.evaluate((fid) => document.getElementById(fid).style.minHeight, fid);   // 일반 프레임 높이 길은 style.height + style.minHeight 같이 씀(prop-frame.js applyHeight · overlay-handles.js:463) → 열기 전부터 인라인 min-height 있음
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { /* C7c 7233679ed HTML-EXPORT-ADMIN-ONLY-01(export-html.js:100) — 관리자 켜기 = C7c 시험 꼴(block-opacity.dom.spec.js:88) */ window.__admin._forceState({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
  const html = require('fs').readFileSync(await dl.path(), 'utf8');
  const ser1 = await page.evaluate(() => window.serializeProject());
  expect(ser1 === ser0, 'KX3 내보내기 전후 문서 저장 바이트 같음(사본만 · 원본 손 0)').toBe(true);
  const p2 = await context.newPage(); await p2.setViewportSize({ width: 1500, height: 1100 }); await p2.setContent(html, { waitUntil: 'load' });
  const eh = await p2.evaluate(({ host, fid }) => { const g = document.getElementById(host), f = document.getElementById(fid); return g ? { h: g.offsetHeight, gmh: g.style.minHeight, fmh: f ? f.style.minHeight : null } : null; }, { host: s.host, fid });
  await p2.close();
  expect(eh != null, '[전제] 내보낸 HTML 에 그리드 호스트(id 같음)').toBe(true);
  expect({ same: Math.abs(eh.h - h) <= 1, not210: Math.abs(eh.h - 210) > 1, gridMinH: eh.gmh, frameMinH: eh.fmh }, `KX3 ${JSON.stringify(eh)} · 그려진 ${h}`).toEqual({ same: true, not210: true, gridMinH: '210px', frameMinH: fmh0 });   // 기대 고침(네갭 짚음 · 근거 export-html.js:180 사본 고침 셀렉터 = 그리드 한정): 일반 프레임 min-height = 내보내기 전 문서 그 값 그대로 · 바뀜 0
  expect(s.errs).toEqual([]);
});
test('KX4 일반 프레임(그리드 아님) data-height 300 = 높이 300 그대로(규칙 [data-layout=grid] 한정 · data-height 손 0)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(F.id, { width: 500, height: 300 });
    const d = JSON.parse(window.serializeProject()); c.innerHTML = ''; await window.applyProjectData(d);
    const G = document.getElementById(F.id); return { grid: G.dataset.layout === 'grid', dh: G.dataset.height || '', h: G.offsetHeight };
  });
  expect(r.grid, '[전제] 일반 프레임(그리드 아님)').toBe(false);
  expect({ dh: r.dh, h: r.h }, `KX4 ${JSON.stringify(r)}`).toEqual({ dh: '300', h: 300 });
  expect(errs).toEqual([]);
});
