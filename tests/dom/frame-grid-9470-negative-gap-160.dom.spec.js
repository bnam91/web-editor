/* frame-grid-9470-negative-gap-160.dom.spec.js — 현빈 13160 · 시트 0.9.15 NEWGRID-NEGATIVE-GAP-01 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   열·행 간격 −50 까지(옛 grid-block.js:202·206 MIN −50 · 새 frame-grid.js:47 _gap = Math.max(0, …) 가 막음)
 *   G1 그리드 고르고 패널 열 간격 숫자 칸(#ss-grid-colgap) 진짜 입력 −50 = 저장 data-grid-col-gap −50 · 슬라이더 min ≤ −50 · 값 −50
 *   G2 그리기: 두 칸이 50px 겹침(B 왼 − A 오른 = −50 ±1) · 행도 같음(행 간격 −50 → 아래 칸 위 − 위 칸 아래 = −50)
 *   G3 Figma 내보내기(buildFigmaExportJSON): 그리드 노드 칸 자식 x 사이 = −50(±1)
 *   G4 옛 0 이상 값 무변: 간격 16 = 저장 16 · 그림 16(지킴)
 *   G5 −50 저장 → 다시 열기(serializeProject → applyProjectData) = 간격 −50 · 겹침 같음(보정 두 번 먹음 0) · 다시 저장 바이트 같음
 *   G6 −50 → 0 으로 되돌림 = 호스트·칸 style 이 처음과 같음(보정 style 남음 0)
 *   G7 양수 간격(16) 그리드 저장 → 다시 열기 → 저장 = 칸 style 바이트 무변(applyFrameGrid 가 칸 width·height·marginLeft·marginTop 비움 · 지디 103 ⓐ 지킴)
 *   ⚠지디 103 ⓑ: G2 옛 캡처 대조 때 글 든 칸(내용 높이 행) 표본도 넣음 — 행 −간격 height calc 가 글 칸에서 넘치는 꼴 볼 것(캡처 오면)
 *   지디 103: 간격 손잡이 = 새 그리드에 없음 → 그 칸 뺌 · 저장 꼴 = 지금 간격 키 숫자만(새 키·새 style 저장 0 · 음수 그림 보정은 applyFrameGrid 에서만)
 *   ⚠G2 겹침 기대 = ds 옛 그리드 −50 실물 캡처(13161 · 칸 선·바깥 선 켬) 오면 그 꼴로 고침
 *   고름 = 칸 빈 곳 진짜 클릭(9470 ① 첫 = 그리드) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { colGap = 16, rowGap = 16, rows = 1 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ colGap, rowGap, rows }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows, colGap, rowGap, cellPad: 8 });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { colGap, rowGap, rows });
  await settle(page);
  return { errs, host };
}
const cellsAt = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc))
  .map((k) => { const r = k.getBoundingClientRect(), s = r.width / k.offsetWidth; return { l: r.left / s, r: r.right / s, t: r.top / s, b: r.bottom / s, gr: +k.dataset.gr, gc: +k.dataset.gc }; }), host);
async function pickGrid(page, host) {
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, host);
  const r = await waitStableRect(page, `#${cid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
}
async function typeGap(page, ax, v) {
  const box = page.locator(`#ss-grid-${ax}gap`); expect(await box.count(), `[전제] 패널 ${ax} 간격 숫자 칸`).toBe(1);
  await box.scrollIntoViewIfNeeded(); await box.click({ clickCount: 3 }); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}

test('G1 패널 열 간격 숫자 칸 진짜 입력 −50 = 저장 −50 · 슬라이더 min ≤ −50 · 값 −50', async ({ page }) => {
  const s = await scene(page); await pickGrid(page, s.host);
  await typeGap(page, 'col', -50);
  const got = await page.evaluate((host) => { const sl = document.getElementById('ss-grid-colgap-slider'); return { ds: document.getElementById(host).dataset.gridColGap, min: sl ? Number(sl.min) : null, sv: sl ? Number(sl.value) : null }; }, s.host);
  expect({ ds: got.ds, minOk: got.min != null && got.min <= -50, sv: got.sv }, `G1 ${JSON.stringify(got)}`).toEqual({ ds: '-50', minOk: true, sv: -50 });
  expect(s.errs).toEqual([]);
});
test('G2 열·행 간격 −50(진짜 입력) = 칸이 50px 겹쳐 그려짐', async ({ page }) => {
  const s = await scene(page, { rows: 2 }); await pickGrid(page, s.host);
  await typeGap(page, 'col', -50); await typeGap(page, 'row', -50);
  const k = await cellsAt(page, s.host), A = k.find((x) => x.gr === 0 && x.gc === 0), B = k.find((x) => x.gr === 0 && x.gc === 1), C = k.find((x) => x.gr === 1 && x.gc === 0);
  expect({ col: Math.round(B.l - A.r), row: Math.round(C.t - A.b) }, 'G2 겹침(캔버스 px)').toEqual({ col: -50, row: -50 });
  expect(s.errs).toEqual([]);
});
test('G3 열 간격 −50 · Figma 내보내기 칸 자식 x 사이 = −50', async ({ page }) => {
  const s = await scene(page); await pickGrid(page, s.host); await typeGap(page, 'col', -50);
  /* 내보내기 걷기 = 다른 spec 꼴(frame-grid-9470-name · cell-frame-figma-width): 값마다 Object.values 로 · 호스트 노드 = id 같고 children 배열 · 칸 = children[].block.noClip */
  const gap = await page.evaluate((host) => { const j = window.buildFigmaExportJSON(null); let hn = null;
    const walk = (v) => { if (!v || typeof v !== 'object' || hn) return; if (Array.isArray(v)) return v.forEach(walk); if (v.id === host && Array.isArray(v.children)) { hn = v; return; } Object.values(v).forEach(walk); };
    walk(j); if (!hn) return null;
    const cs = hn.children.filter((c) => c && c.block && c.block.noClip).sort((a, z) => a.x - z.x);
    return cs.length >= 2 ? cs[1].x - (cs[0].x + (cs[0].w || cs[0].block.width)) : null; }, s.host);
  expect(gap != null, '[전제] 내보내기에 그리드 칸 자식 둘').toBe(true);
  expect(Math.round(gap), 'G3 내보내기 칸 사이').toBe(-50);
  expect(s.errs).toEqual([]);
});
test('G4 옛 0 이상 값 무변 — 간격 16 = 저장 16 · 그림 16(지킴)', async ({ page }) => {
  const s = await scene(page, { colGap: 16 });
  const k = await cellsAt(page, s.host);
  expect({ ds: await page.evaluate((h) => document.getElementById(h).dataset.gridColGap, s.host), gap: Math.round(k[1].l - k[0].r) }, 'G4').toEqual({ ds: '16', gap: 16 });
  expect(s.errs).toEqual([]);
});

test('G5 −50 저장 → 다시 열기 = 간격 −50 · 겹침 같음(두 번 먹음 0) · 다시 저장 바이트 같음', async ({ page }) => {
  const s = await scene(page); await pickGrid(page, s.host); await typeGap(page, 'col', -50);
  const k0 = await cellsAt(page, s.host), gap0 = Math.round(k0[1].l - k0[0].r);
  const r = await page.evaluate(async (host) => { window.deselectAll(); window._activeFrame = null; const __o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(__o));   /* 지디 ⓐ(section-toolbar 는 저장본에 원래 있음 · 열 때 rebind 가 심음) — «rebind 한 번 지난 저장» 기준으로 견줌 */ const a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); window.clearHistory?.();
    const b = window.serializeProject(); const __d = (a, b) => { if (a === b) return ''; const T = (s) => s.split(/(?<=[>,{}\[\]])/); const A = T(a), B = T(b); let k = 0; while (k < A.length && k < B.length && A[k] === B[k]) k++; return ` · 첫 다른 조각 #${k}/${A.length}·${B.length} 전 «${A[k - 1] ?? ''}${A[k] ?? '(끝)'}» 뒤 «${B[k - 1] ?? ''}${B[k] ?? '(끝)'}»`; };   /* UNIT9 #5(fixed-window W1) — 고정 창(±80 글자) 대신 구조 조각(태그·JSON 경계 뒤 자름) 첫 다름 · 진단 글만 · 판정 손 0 */
    return { ds: document.getElementById(host)?.dataset.gridColGap, same: a === b, diff: __d(a, b) }; }, s.host);   // diff = 진단 메시지만(판정 손 0)
  await settle(page);
  const k1 = await cellsAt(page, s.host), gap1 = Math.round(k1[1].l - k1[0].r);
  expect({ ds: r.ds, gap: gap1, sameAsBefore: gap1 === gap0, bytes: r.same }, `G5 열기 전 겹침 ${gap0} · 뒤 ${gap1}${r.diff}`).toEqual({ ds: '-50', gap: -50, sameAsBefore: true, bytes: true });
  expect(s.errs).toEqual([]);
});
test('G6 −50 → 0 으로 되돌림 = 호스트·칸 style 처음과 같음(보정 style 남음 0)', async ({ page }) => {
  const s = await scene(page, { colGap: 0 });
  const st = () => page.evaluate((host) => { const h = document.getElementById(host); return [h.getAttribute('style') || '', ...[...h.children].filter((k) => window.isFrameGridCell(k)).map((k) => k.getAttribute('style') || '')]; }, s.host);
  const st0 = await st();
  await pickGrid(page, s.host); await typeGap(page, 'col', -50); await typeGap(page, 'col', 0);
  expect(await st(), 'G6 0 으로 되돌린 뒤 style = 처음').toEqual(st0);
  expect(s.errs).toEqual([]);
});

test('G7 양수 간격 16 그리드 · 저장 → 다시 열기 → 저장 = 칸 style 바이트 무변(지킴)', async ({ page }) => {
  const s = await scene(page, { colGap: 16, rowGap: 16, rows: 2 });
  const r = await page.evaluate(async (host) => { const cst = () => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => k.getAttribute('style') || '');
    const __o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(__o));   /* 지디 ⓐ(section-toolbar 는 저장본에 원래 있음 · 열 때 rebind 가 심음) — «rebind 한 번 지난 저장» 기준으로 견줌 */ 
    const st0 = cst(), a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); window.clearHistory?.();
    const b = window.serializeProject(); const __d = (a, b) => { if (a === b) return ''; const T = (s) => s.split(/(?<=[>,{}\[\]])/); const A = T(a), B = T(b); let k = 0; while (k < A.length && k < B.length && A[k] === B[k]) k++; return ` · 첫 다른 조각 #${k}/${A.length}·${B.length} 전 «${A[k - 1] ?? ''}${A[k] ?? '(끝)'}» 뒤 «${B[k - 1] ?? ''}${B[k] ?? '(끝)'}»`; };   /* UNIT9 #5(fixed-window W1) — 고정 창(±80 글자) 대신 구조 조각(태그·JSON 경계 뒤 자름) 첫 다름 · 진단 글만 · 판정 손 0 */
    return { cells: JSON.stringify(cst()) === JSON.stringify(st0), bytes: a === b, diff: __d(a, b) }; }, s.host);   // diff = 진단 메시지만(판정 손 0)
  expect({ cells: r.cells, bytes: r.bytes }, `G7 칸 style · 저장 바이트 같음${r.diff}`).toEqual({ cells: true, bytes: true });
  expect(s.errs).toEqual([]);
});
