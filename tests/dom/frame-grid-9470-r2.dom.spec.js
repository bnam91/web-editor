/* frame-grid-9470-r2.dom.spec.js — 현빈 13038 · 9470 5deb1074c 지역예선 2차 피드백(시트 0.9.15 81 되돌림 · 85 · 86 새) · 지디·대성 261207
 *   ★고름·끌기·단추는 다 page.mouse 진짜 길(대성 13038 규칙 · eval 합성 고름 0)
 *   81 칸에 넣은 에셋 = 칸 안 너비 × «에셋 프리셋 비율 그대로»(Standard 780:860 · Square 1:1 · Tall 1032:860 · Wide 575:860 · Logo 64:200 · Small 1:1 — drag-utils.js ASSET_PRESETS · 바탕 860 = prop-asset.js:203 data-w) · 1:1 고정 아님
 *      P1 넣기(칸을 진짜 클릭으로 고른 뒤 addAssetBlock(프리셋)) · P2 칸 안 에셋을 고르고 패널 «Wide» 단추 = 칸 너비 × 575:860
 *   85 칸에서 에셋을 끌어 칸 밖에 놓으면 크기·높이 그대로(놓는 순간 그려진 너비를 px 로 · 칸 안 동안 저장값 손 0 = cell-size C26·fit T5 그대로) · ⌘Z 한 번 = 칸 안 · 옛 저장값
 *      (frame-grid-cell-size C26 머리 «칸에서 빼면 원래 크기» 는 85 가 뒤집음 — 대성 261207 (가))
 *   86 새 칸 세로 정렬 기본 = 가운데(현빈 요청 · 옛 그리드 기본은 top — grid-block.js:69 · 기존 문서 저장값 손 0 · 새 칸만)
 *      Y1 #fp-newgrid-btn 진짜 클릭 → 칸마다 justify-content center · Y2 [+] 열 진짜 클릭 → 새 칸도 가운데 · Y3 [지킴] opts 길(시험·MCP·변환) 칸 = 손 0
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-r2.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');
/* ★기대 바뀜(C7c 합친 머리 · 네갭 ⑶ Wide 진단 · 대성): 에셋 패널 프리셋 단추(Standard·Square·…·Wide) = kind 띠(#psec-kind · _panel-frame.js:167 _isCompKey kind) = Component 탭
   · Design 보기에선 editor-props.css:138 이 kind 띠를 숨겨 0×0 → 누르기 전 Component 탭(showComp 넷 · B 23 · 294l 과 같은 길) · 누른 뒤 Design 으로 · 누름 점(단추 가운데)·단언 그대로 */
async function wideComp(page) { await rpTab(page, 'design'); await page.evaluate(() => { document.querySelectorAll('[data-ss-wide]').forEach((e) => e.removeAttribute('data-ss-wide')); const b = [...document.querySelectorAll('#panel-right .prop-preset-btn')].find((x) => /Wide/.test(x.textContent)); if (b) b.setAttribute('data-ss-wide', '1'); });
  await showComp(page, '#panel-right [data-ss-wide="1"]', { what: '에셋 프리셋 «Wide»(kind · Component)' }); }

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const BASE = 860;
const RATIO = { std: 780 / BASE, square: 1, tall: 1032 / BASE, wide: 575 / BASE, logo: 64 / 200, small: 1 };

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100); window.state.pageSettings.padXExcludesAsset = true;   // 실앱 기본(꽉 채움)
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
  });
  return errs;
}
async function gridScene(page, cols, rows) {
  const errs = await boot(page);
  const host = await page.evaluate(({ cols, rows }) => {
    const id = window.addFrameGrid({ cols, rows, colGap: 24, rowGap: 24, cellPad: 16 });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  }, { cols, rows });
  await settle(page);
  return { errs, host };
}
/* 칸 고르기 = 칸 빈 곳 진짜 클릭 두 번(9470 ① 첫 = 그리드 · 둘째 = 칸) — 고른 것 없음에서 */
async function pickCell(page, host, k) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await frames2(page);
  /* 칸을 화면 가운데로 — 윗줄 칸에 에셋이 들어가 아랫줄이 밀리면 칸 4 가운데가 아래 떠 있는 패널(.fp-btn) 밑(인텔 d06883082 [전제] 빨강: hit BUTTON.fp-btn · y 1052/1100) · 누르는 점(칸 가운데)·단언 손 0 */
  const id = await page.evaluate(({ host, k }) => { const c = document.getElementById(host).children[k]; c.scrollIntoView({ block: 'center', behavior: 'instant' }); return c.id; }, { host, k });
  const r = await waitStableRect(page, `#${id}`); const p = { x: r.cx, y: r.cy };   // 칸 가운데(빈 칸) — 위 왼 모서리는 열 머리띠가 칸 윗변을 덮어 머리띠를 누름(인텔 첫 판 P1 P2 V85 [전제] 빨강)
  const who = () => page.evaluate(({ id, p }) => { const e = document.elementFromPoint(p.x, p.y), d = (x) => x ? `${x.tagName}#${x.id}.${String(x.className).split(' ')[0]}` : null;
    return { hit: d(e), hitBlock: d(e?.closest('[id^="ss_"],.frame-block,.asset-block,.text-block')), sel: [...document.querySelectorAll('.selected')].map(d), active: window._activeFrame?.id || null,
      p, vh: innerHeight, cell: (() => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })() }; }, { id, p });
  const w0 = await who();
  /* 지디 261208: 굴린 뒤 누를 점 = 그 그리드 호스트 안(칸·칸 안·호스트 자신 — 첫 클릭은 그리드를 고름 9470 ①이라 칸 가운데 맨 위 = 호스트) · 떠 있는 패널·손잡이 덮개는 호스트 밖 → 빨강(덮임을 숨기지 않음) */
  expect(await page.evaluate(({ host, p }) => { const e = document.elementFromPoint(p.x, p.y); return !!e && !!e.closest(`#${host}`); }, { host, p }), `[전제] 칸 ${k} 누를 점이 그 그리드 안(덮개 없음) · ${JSON.stringify(w0)}`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page); const w1 = await who();
  await page.mouse.click(p.x, p.y); await frames2(page); const w2 = await who();
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected') && window._activeFrame?.id === id, id), `[전제] 진짜 클릭으로 칸 ${k} 고름 · 누르기 전 ${JSON.stringify(w0)} · 첫 뒤 ${JSON.stringify(w1)} · 둘째 뒤 ${JSON.stringify(w2)}`).toBe(true);
  return id;
}
const putAsset = (page, preset) => page.evaluate((preset) => {
  const c = document.getElementById('canvas'), before = new Set(c.querySelectorAll('.asset-block'));
  window.addAssetBlock(preset); const n = [...c.querySelectorAll('.asset-block')].find((e) => !before.has(e)); n.id = `A_${preset || 'std'}`; return n.id;
}, preset);
const box = (page, id) => page.evaluate((id) => { const n = document.getElementById(id), cell = n.closest('[data-grid-cell="true"]');
  const cs = cell ? getComputedStyle(cell) : null;
  return { w: n.offsetWidth, h: n.offsetHeight, sw: n.style.width, sh: n.style.height, inCell: !!cell, cw: cell ? cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : null }; }, id);

test('P1 81 칸에 넣은 에셋 = 칸 안 너비 × 프리셋 비율(Standard·Square·Tall·Wide·Logo·Small)', async ({ page }) => {
  const s = await gridScene(page, 3, 2);
  const got = {};
  for (const [k, preset] of [[0, null], [1, 'square'], [2, 'tall'], [3, 'wide'], [4, 'logo'], [5, 'small']]) {
    await pickCell(page, s.host, k);
    const id = await putAsset(page, preset); await frames2(page);
    const b = await box(page, id), key = preset || 'std';
    got[key] = { w: Math.abs(b.w - b.cw) <= 1, h: Math.abs(b.h - Math.round(b.cw * RATIO[key])) <= 1, raw: `${b.w}×${b.h} 칸 ${b.cw}` };
  }
  const want = Object.fromEntries(Object.keys(RATIO).map((k) => [k, { w: true, h: true }]));
  expect(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, { w: v.w, h: v.h }])), `★칸 안 너비 × 프리셋 비율 ${JSON.stringify(got)}`).toEqual(want);
  expect(s.errs).toEqual([]);
});

test('P2 81 칸 안 에셋 고르고 패널 «Wide» = 칸 안 너비 × 575:860', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  await pickCell(page, s.host, 0);
  const id = await putAsset(page, 'square'); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 둘째 = 에셋
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  await wideComp(page);
  const btn = page.locator('#panel-right .prop-preset-btn', { hasText: 'Wide' });
  await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page); await rpTab(page, 'design');
  const b = await box(page, id);
  expect({ inCell: b.inCell, w: Math.abs(b.w - b.cw) <= 1, h: Math.abs(b.h - Math.round(b.cw * RATIO.wide)) <= 1 }, `★받음 ${b.w}×${b.h} · 칸 ${b.cw}`).toEqual({ inCell: true, w: true, h: true });
  expect(s.errs).toEqual([]);
});

/* V85 [지킴](지디 85b 판정 · 대성 261208) — 빨강→초록 아님 · 칸 밖 빼기 → ⌘Z 칸 안 calc → ⇧⌘Z 칸 밖 px 유지를 지킴
 *   srv 탐침(zz-v85-probe · 97ff1d9ca = 고침 전 · 7db68dc4c = 고침 뒤 · 두 나무 같음): drop 안 pushHistory = push-before(옮기기 전) → history.js:293~300 싼 게이트가 버림
 *   · 끝 상태 칸은 ⌘Z 때 undo() 의 ensureHistoryCheckpoint(history.js:587)가 dragend 가 px 굳힌 «뒤» 라이브를 찍음 → 고침 전에도 ⇧⌘Z 860 병 없음 · 85b(dragend restamp) = 보험
 *   ★b0 저장 너비가 px 가 아님([전제] calc) = dragend 굳힘 길(block-drag.js bindPlacementDrag)을 실제로 탐 — px 면 이 시험은 아무것도 안 지킴 */
test('V85 [지킴] 칸에서 에셋 끌어 칸 밖에 놓기 = 너비·높이 그대로 · ⌘Z 한 번 = 칸 안 · 옛 저장값 · ⇧⌘Z 한 번 = 칸 밖 px 그대로', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  await pickCell(page, s.host, 0);
  const id = await putAsset(page, null); await frames2(page);
  /* 놓을 자리 = 그리드 아래 글 블럭(섹션 직속) */
  await page.evaluate((host) => { const h = document.getElementById(host), sec = h.closest('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '아래 글' }); const t = [...sec.querySelectorAll('.text-block')].pop(); t.id = 'tBelow'; window.rebindAll({ preserveHistory: true });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); h.scrollIntoView({ block: 'start', behavior: 'instant' }); }, s.host);
  await settle(page);
  const b0 = await box(page, id);
  expect(b0.inCell, '[전제] 칸 안').toBe(true);
  expect(/^\d+(\.\d+)?px$/.test(b0.sw), `[전제] 칸 안 저장 너비 = px 아님(굳힘 길을 탐) · 받음 ${b0.sw}`).toBe(false);
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  const t = await waitStableRect(page, '#tBelow');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy + 10, { steps: 3 });
  await page.mouse.move(t.cx, t.top + t.height * 0.75, { steps: 14 }); await frames2(page); await page.mouse.move(t.cx + 1, t.top + t.height * 0.75); await frames2(page);
  expect(await page.evaluate(() => !!document.querySelector('.dragging')), '[전제] 끌기 시작').toBe(true);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  const b1 = await box(page, id);
  expect(b1.inCell, '[전제] 칸 밖에 놓임').toBe(false);
  expect({ w: Math.abs(b1.w - b0.w) <= 1, h: b1.h === b0.h, px: /^\d+(\.\d+)?px$/.test(b1.sw) }, `★크기 그대로(${b0.w}×${b0.h} → ${b1.w}×${b1.h} · 저장 너비 ${b1.sw})`).toEqual({ w: true, h: true, px: true });
  await page.keyboard.press('Meta+z');
  await expect.poll(() => box(page, id).then((b) => ({ inCell: b.inCell, sw: b.sw })), '⌘Z 한 번 = 칸 안 · 옛 저장 너비').toEqual({ inCell: true, sw: b0.sw });
  /* 지디 85 — ⇧⌘Z 한 번 = 놓은 뒤 그대로(칸 밖 · 저장 px · 화면 너비) · 섹션 너비(860)로 펴지면 빨강(지킴) */
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(() => box(page, id).then((b) => ({ inCell: b.inCell, sw: b.sw, w: Math.abs(b.w - b1.w) <= 1 })),
    `V85 ⇧⌘Z 한 번 = 칸 밖 · 저장 너비 ${b1.sw} 그대로 · 화면 너비 ≈ ${b1.w}(±1)`).toEqual({ inCell: false, sw: b1.sw, w: true });
  expect(s.errs).toEqual([]);
});

/* N88 — 0.9.15 88행 NEWGRID-CELL-ASSET-PRESET-SAVED-WIDTH-01(지디 · 대성 261208 · 빨강 = 샤샤 · 고침 = 네갭)
 *   칸 안 에셋 → 패널 프리셋 단추 = js/props/prop-asset.js:476~487 «패딩 제외 ON» 길이 «섹션» padX 로 음수 마진 + calc(100% + 2·padX) 를 씀(칸 안인데)
 *   → 그려진 건 칸이 눌러 맞아 보여도(P2 초록) 저장 width = calc(100% + 146px) · margin −73 꼴 · 다시 열면/칸 밖 빼면 그 값이 산다
 *   단언: ① 저장 꼴에 섹션 padX 음수 마진·calc(100% + 2·padX) 없음 ② 패널 Size 너비 숫자 = 그려진 너비(±1) ③ 저장 → 다시 열기 = 그려진 너비 같음
 *   길 = 칸 진짜 클릭 고름 · 에셋 넣기 · 진짜 클릭 두 번 에셋 고름 · 패널 «Wide» 진짜 클릭 · 고정 대기 0 */
test('N88 칸 안 에셋 패널 프리셋 «Wide» = 저장 width 에 섹션 패딩 음수 마진·calc 없음 · 패널 Size 너비 = 그려진 너비 · 다시 열기 같음', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  await pickCell(page, s.host, 0);
  const id = await putAsset(page, 'square'); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 둘째 = 에셋
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  await wideComp(page);
  const btn = page.locator('#panel-right .prop-preset-btn', { hasText: 'Wide' });
  await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
  expect(!!bb, '[전제] 패널 «Wide» 단추 보임').toBe(true);
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page); await rpTab(page, 'design');
  const got = await page.evaluate((id) => { const a = document.getElementById(id), inner = a.closest('.section-inner');
    const padX = inner && inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined ? parseInt(inner.dataset.paddingX, 10) : (window.state.pageSettings.padX || 0);
    const num = document.getElementById('asset-w-number');
    return { inCell: !!a.closest('[data-grid-cell="true"]'), padX, sw: a.style.width, ml: a.style.marginLeft, mr: a.style.marginRight, w: a.offsetWidth, num: num ? Number(num.value) : null }; }, id);
  expect(got.inCell, '[전제] 칸 안 그대로').toBe(true);
  expect(got.padX > 0, `[전제] 섹션 padX > 0(받음 ${got.padX}) — 0 이면 이 길을 안 탐`).toBe(true);
  expect({ ml: got.ml === `-${got.padX}px`, mr: got.mr === `-${got.padX}px`, sw: got.sw === `calc(100% + ${got.padX * 2}px)` },
    `N88 저장 꼴에 섹션 패딩 없음 · 받음 width=${got.sw} margin=${got.ml}/${got.mr} · 섹션 padX ${got.padX}`).toEqual({ ml: false, mr: false, sw: false });
  expect(got.num != null && Math.abs(got.num - got.w) <= 1, `N88 패널 Size 너비 ${got.num} = 그려진 너비 ${got.w}(±1)`).toBe(true);
  const rt = await page.evaluate((id) => { const ser = window.getSerializedCanvas(); window.restoreSnapshot({ canvas: ser, settings: window.state.pageSettings, selection: null });
    const a = document.getElementById(id); return a ? a.offsetWidth : -1; }, id);
  await frames2(page);
  expect(Math.abs(rt - got.w) <= 1, `N88 저장 → 다시 열기 그려진 너비 ${rt} = ${got.w}(±1)`).toBe(true);
  expect(s.errs).toEqual([]);
});

/* N88b — 지디 88 판정 ②(대성·네갭 261208 · 빨강 = 샤샤 · 가드 고침 = 네갭): 숨은 칸 바닥
 *   0e6d6d1b0 고침의 «패널 Size = ab.offsetWidth/offsetHeight»(prop-asset.js:520 근처)에 바닥 없음 → 칸이 숨었으면(display:none · 접힌 섹션) offset 0
 *   → wNumber 0 + applyH(0) = 저장 height 0px · 단언: 숨은 칸에서 프리셋 눌러도 저장 height ≠ 0px · 패널 너비 숫자 ≠ 0
 *   길 = 칸 진짜 클릭 · 에셋 넣기 · 진짜 클릭 두 번 고름(패널 뜸) → 그 칸 숨김(준비 · evaluate) → 패널 «Wide» 진짜 클릭 · 고정 대기 0 */
test('N88b 숨은 칸(display:none) 안 에셋 패널 프리셋 «Wide» = 저장 height 0px 아님 · 패널 너비 0 아님', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  const cellId = await pickCell(page, s.host, 0);
  const id = await putAsset(page, 'square'); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 둘째 = 에셋
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  const h0 = await page.evaluate((id) => document.getElementById(id).style.height, id);
  await page.evaluate((c) => { document.getElementById(c).style.display = 'none'; }, cellId); await frames2(page);   // 준비: 칸 숨김(패널은 그대로)
  expect(await page.evaluate((id) => document.getElementById(id).offsetWidth, id), '[전제] 숨은 칸 = 에셋 그려진 너비 0').toBe(0);
  await wideComp(page);
  const btn = page.locator('#panel-right .prop-preset-btn', { hasText: 'Wide' });
  await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
  expect(!!bb, '[전제] 패널 «Wide» 단추 보임').toBe(true);
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page); await rpTab(page, 'design');
  const got = await page.evaluate((id) => { const a = document.getElementById(id), n = document.getElementById('asset-w-number'); return { sh: a.style.height, num: n ? Number(n.value) : null }; }, id);
  expect({ h0px: got.sh === '0px', num0: got.num === 0 }, `N88b 숨은 칸 프리셋 뒤 저장 height=${got.sh}(전 ${h0}) · 패널 너비 ${got.num}`).toEqual({ h0px: false, num0: false });
  expect(s.errs).toEqual([]);
});

/* N88c · N90p — 미카사 118 Evaluator 덧(715caf6c3 · 대성 261208 · 빨강 = 샤샤 · 고침 = 네갭 · 93·자석과 같은 판)
 *   N88c 88 덧: 칸에 에셋 넣은 «직후» 진짜 클릭 고름 = 패널 Size 너비 숫자(#asset-w-number) = 그려진 너비 ±1(미카사: 860 vs 345 · 프리셋 누르면 맞음 = 0e6d6d1b0 길은 프리셋만)
 *   N90p 90 덧: 그리드 고름 = 우측 패널 머리 길(#gf-path) 그리드 칸 글 = «Grid»(지금 frame-grid.js _pathSegs '그리드') */
test('N88c 칸에 에셋 넣은 직후 진짜 클릭 고름 = 패널 Size 너비 숫자 = 그려진 너비(±1)', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  await pickCell(page, s.host, 0);
  const id = await putAsset(page, null); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 둘째 = 에셋
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  const got = await page.evaluate((id) => { const a = document.getElementById(id), n = document.getElementById('asset-w-number'); return { inCell: !!a.closest('[data-grid-cell="true"]'), w: a.offsetWidth, num: n ? Number(n.value) : null }; }, id);
  expect(got.inCell && got.num != null, `[전제] 칸 안 · 패널 너비 칸 있음 ${JSON.stringify(got)}`).toBe(true);
  expect(Math.abs(got.num - got.w) <= 1, `N88c 패널 너비 ${got.num} = 그려진 너비 ${got.w}(±1)`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('N90p 그리드 진짜 클릭 고름 = 우측 패널 머리 길(#gf-path) 그리드 칸 = «Grid»', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, s.host);
  const r = await waitStableRect(page, `#${cid}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 9470 ① 첫 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  const seg = await page.evaluate(() => { const b = document.querySelector('#gf-path .gf-path-seg[data-gf-path="grid"]'); return b ? b.textContent.trim() : null; });
  expect(seg !== null, '[전제] 우측 패널 머리 길에 그리드 칸 있음').toBe(true);
  expect(seg, 'N90p 길 그리드 칸 글 = Grid').toBe('Grid');
  expect(s.errs).toEqual([]);
});

const align = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true')
  .map((k) => ({ jc: getComputedStyle(k).justifyContent, d: k.dataset.justifyContent || null })), host);

test('Y1 86 새 그리드 단추 진짜 클릭 → 칸마다 세로 가운데', async ({ page }) => {
  const errs = await boot(page);
  const r = await waitStableRect(page, '#fp-newgrid-btn');
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const host = await page.evaluate(() => document.querySelector('#canvas [data-layout="grid"]')?.id);
  expect(host, '[전제] 새 그리드').toBeTruthy();
  const a = await align(page, host);
  expect(a.length, '[전제] 칸 둘').toBe(2);
  expect(a, '★세로 가운데').toEqual([{ jc: 'center', d: 'center' }, { jc: 'center', d: 'center' }]);
  expect(errs).toEqual([]);
});

test('Y2 86 [+] 열 진짜 클릭 → 새 칸도 세로 가운데', async ({ page }) => {
  const errs = await boot(page);
  const r = await waitStableRect(page, '#fp-newgrid-btn');
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const host = await page.evaluate(() => document.querySelector('#canvas [data-layout="grid"]').id);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]'));
  const p = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="col"]');
  await page.mouse.click(p.cx, p.cy); await frames2(page);
  const a = await align(page, host);
  expect(a.length, '[전제] 칸 셋').toBe(3);
  expect(a.every((x) => x.jc === 'center' && x.d === 'center'), `★새 칸도 가운데 ${JSON.stringify(a)}`).toBe(true);
  expect(errs).toEqual([]);
});

test('Y3 86 [지킴] opts 길 그리드(시험·MCP·변환) 칸 = 정렬 저장값 손 0', async ({ page }) => {
  const s = await gridScene(page, 2, 1);
  const a = await page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true').map((k) => ({ jc: k.style.justifyContent || null, d: k.dataset.justifyContent || null })), s.host);
  expect(a).toEqual([{ jc: null, d: null }, { jc: null, d: null }]);
  expect(s.errs).toEqual([]);
});
