/* newgrid-open-guard-i.dom.spec.js — 시트 0.9.15 «0.9.15_새그리드» 열린 47 가름 ④ «지킴 빈 8 줄» 지킴 시험(intel-탑-b-ngopen · 탑-b 261216 · 바탕 ng 25578fbfa · 앱 0)
 *   줄마다 G<행> 하나 · 시트 원문 뜻 그대로 · 이미 고쳐졌으면 초가 맞음 · 빨 = 그 줄 ⓐ→ⓑ(가름 표 _triage/TRIAGE-NG-OPEN-47.md)
 *   G72  NEWGRID-HANDLE-COLOR-UNIFY-01      열·행 손잡이(머리띠·[+]) = 한 꼴(테두리·바탕·글 색 넷 다 같음 · 현빈 12793 «통일»)
 *   G75  NEWGRID-VS-OLD-INTERACTION-AUDIT-01 대조표 ⑷ [+] = 앞 줄 베끼기 — 열 쪽(행 쪽은 range-106 X3) · 열 [+] 진짜 클릭 = 새 열 칸 = 앞 열 칸 글·꾸밈(data-bg) 베낌 · id 새것
 *   G81  NEWGRID-ASSET-FIT-CELL-WIDTH-01     칸 안 에셋 고르고 패널 프리셋 «Tall»·«Logo» 진짜 클릭 = 칸 안 너비 × 그 프리셋 비율(1:1 고정 ✕ · 현빈 13038)
 *   G85  NEWGRID-ASSET-DRAG-OUT-KEEPS-SIZE-01 칸 에셋을 끌어 그리드 «위» 글 앞에 놓기 = 크기·높이 그대로 · 저장 너비 px · 저장→다시 열기 뒤도 같은 너비(V85 = 아래 글 · ⇧⌘Z 길)
 *   G87  NEWGRID-RIGHT-PANEL-8910-STD-01     그리드 고름 Design 겉 절 = 표준 차례(SECTION_ORDER) · Position·Layout·Fill·Stroke·Appearance·Effects 있음 · 칸 수 피커 = Layout 묶음 안 · Templates 있으면 처음 접힘
 *   G104 NEWGRID-BG-OPTIONS-PARITY-01        칸 하나 고름 → 패널 Fill hex · Appearance 모서리 = 그 칸에만(옆 칸·호스트 그대로)
 *   G116 LAYER-DROP-INTO-FLOW-FRAME-01       레이어 패널 섹션 글 줄 → 보통 흐름 프레임 줄 가운데 놓기 = 그 프레임 안
 *   G120 NEWGRID-SCEN-T2-STALE-BANDS-01      8×8 → 패널 열·행 칸 1·1 진짜 입력 = 머리띠 1·1 · 1×1 칸 가운데 = 끝 경계 손잡이에 안 덮임 · 진짜 클릭 = 그 칸 고름
 * ★고름·끌기·입력 = page.mouse / keyboard 진짜 길 · 차림만 evaluate · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/newgrid-open-guard-i.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)
const { showComp, rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const BASE = 860;
const RATIO = { tall: 1032 / BASE, logo: 64 / 200 };   // drag-utils.js ASSET_PRESETS · 바탕 860(prop-asset.js data-w) · Logo 고정 너비 200(frame-grid-9470-r2 RATIO 와 같은 값)

/* 섹션 하나 · (before 글) · 새 그리드 · (after 글) — 돌려줌 = 그리드·칸 id(읽는 차례) */
async function scene(page, { cols = 2, rows = 1, before = false, after = false, frame = false, pad = 8 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ cols, rows, before, after, frame, pad }) => {
    window.applyZoom?.(100); window.state.pageSettings.padXExcludesAsset = true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    const put = (id, content) => { reset(); const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; };
    if (before) put('tTop', '그리드 위 글');
    let F = null;
    if (frame) { reset(); window.addFrameBlock(); F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(F.id, { width: 600, height: 160 }); }
    reset(); const g = window.addFrameGrid({ cols, rows, colGap: 16, rowGap: 16, cellPad: pad }); const h = document.getElementById(g);
    if (after) put('tSec', '그리드 아래 글');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    return { host: g, cells: cells.map((k) => k.id), sec: sec.id, F: F && F.id };
  }, { cols, rows, before, after, frame, pad });
  await settle(page);
  return { errs, ...ids };
}
const rectOf = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center', behavior: 'instant' }); return null; }, id).then(() => waitStableRect(page, `#${id}`));
const sel = (page) => page.evaluate(() => ({ active: window._activeFrame?.id || null, sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).filter(Boolean) }));
/* 그리드 고름 = 칸 가운데 진짜 클릭 하나(9470 ① 첫 클릭 = 그리드) */
async function pickHost(page, s, k = 0) {
  const r = await rectOf(page, s.cells[k]);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const got = await sel(page);
  expect(got.active === s.host && got.sel.includes(s.host), `[전제] 첫 클릭 = 그리드 고름 ${JSON.stringify(got)}`).toBe(true);
  return r;
}
/* 칸 고름 = 그리드 고른 채 같은 칸 가운데 둘째 진짜 클릭 */
async function pickCell(page, s, k = 0) {
  const r = await pickHost(page, s, k);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const got = await sel(page);
  expect(got.active, `[전제] 둘째 클릭 = 칸 ${s.cells[k]} 고름 ${JSON.stringify(got)}`).toBe(s.cells[k]);
}
/* 패널 숫자·글 칸 진짜 입력(⌘A → 치기 → Enter) */
async function typeField(page, id, text) {
  const loc = page.locator(`#${id}`);
  await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox();
  expect(b, `[전제] 패널 칸 #${id} 보임`).toBeTruthy();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(text)); await page.keyboard.press('Enter'); await frames2(page);
}

/* ══ G72 ══ */
test('G72 열·행 손잡이(머리띠·[+]) = 한 꼴 — 테두리·바탕·글 색 넷 다 같음(현빈 12793 «통일»)', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 2 });
  await pickHost(page, s);
  await page.mouse.move(5, 5); await frames2(page);   // hover 색 빼고 잼
  const look = await page.evaluate(() => { const o = document.getElementById('ss-handles-overlay');
    const one = (q) => { const e = o.querySelector(q); if (!e) return null; const cs = getComputedStyle(e); return [cs.borderTopColor, cs.borderTopStyle, cs.backgroundColor, cs.color].join(' | '); };
    return { bandCol: one('.fg-band[data-axis="col"]'), bandRow: one('.fg-band[data-axis="row"]'), addCol: one('.fg-add[data-axis="col"]'), addRow: one('.fg-add[data-axis="row"]') }; });
  expect(Object.values(look).every(Boolean), `[전제] 손잡이 넷 다 섬 ${JSON.stringify(look)}`).toBe(true);
  expect(new Set(Object.values(look)).size, `G72 열·행 머리띠·[+] 꼴 한 가지 ${JSON.stringify(look)}`).toBe(1);
  expect(s.errs).toEqual([]);
});

/* ══ G75 ══ */
test('G75 대조표 ⑷ 열 [+] 진짜 클릭 = 새 열 칸 = 앞 열 칸 글·꾸밈 베낌(id 새것)', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 1 });
  await page.evaluate(({ b }) => { const B = document.getElementById(b); window.deselectAll(); window._activeFrame = B; window.addTextBlock('body', { content: '칸 B 글' });
    B.dataset.bg = '#FFEEAA'; B.style.backgroundColor = '#FFEEAA'; window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, { b: s.cells[1] });
  await pickHost(page, s);
  const add = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay > .fg-add[data-axis="col"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(add, '[전제] 열 [+] 보임').toBeTruthy();
  await page.mouse.click(add.x, add.y); await frames2(page);
  const got = await page.evaluate(({ host, b }) => { const h = document.getElementById(host), g = window.readFrameGrid(h);
    const at = (c) => g.cells.find((k) => k.r === 0 && k.c === c)?.el;
    const C = at(2), B = document.getElementById(b), txt = (e) => [...(e?.querySelectorAll('.text-block') || [])].map((t) => t.textContent.trim());
    return { cols: g.cols.length, newText: txt(C), newBg: C?.dataset.bg || null, sameIds: [...(C?.querySelectorAll('[id]') || [])].some((e) => B.querySelector('#' + CSS.escape(e.id))) }; }, { host: s.host, b: s.cells[1] });
  expect(got, 'G75 새 열 칸 = 앞 열 칸 글 «칸 B 글» · data-bg 같음 · 겹친 id 0').toEqual({ cols: 3, newText: ['칸 B 글'], newBg: '#FFEEAA', sameIds: false });
  expect(s.errs).toEqual([]);
});

/* ══ G81 ══ */
test('G81 칸 안 에셋 고르고 패널 프리셋 «Tall»·«Logo» 진짜 클릭 = 칸 안 너비 × 그 프리셋 비율', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 1, pad: 16 });
  await pickCell(page, s, 0);
  const id = await page.evaluate(() => { const c = document.getElementById('canvas'), b = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock('square');
    const n = [...c.querySelectorAll('.asset-block')].find((e) => !b.has(e)); n.id = 'A_g81'; return n.id; });
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const box = () => page.evaluate((id) => { const n = document.getElementById(id), cell = n.closest('[data-grid-cell="true"]'), cs = getComputedStyle(cell);
    return { w: n.offsetWidth, h: n.offsetHeight, cw: cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) }; }, id);
  const got = {};
  for (const name of ['Tall', 'Logo']) {
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    const r = await rectOf(page, id);
    await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
    expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), `[전제] 진짜 클릭으로 에셋 고름(${name})`).toBe(true);
    await rpTab(page, 'design');
    await page.evaluate((name) => { document.querySelectorAll('[data-g81]').forEach((e) => e.removeAttribute('data-g81'));
      const b = [...document.querySelectorAll('#panel-right .prop-preset-btn')].find((x) => x.textContent.trim() === name); if (b) b.setAttribute('data-g81', '1'); }, name);
    await showComp(page, '#panel-right [data-g81="1"]', { what: `에셋 프리셋 «${name}»(kind · Component)` });
    const bb = await page.locator('#panel-right [data-g81="1"]').boundingBox();
    await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page); await rpTab(page, 'design'); await settle(page);
    const b = await box(); const k = name.toLowerCase();
    got[k] = { w: Math.abs(b.w - b.cw) <= 1, h: Math.abs(b.h - Math.round(b.cw * RATIO[k])) <= 1, raw: `${b.w}×${b.h} 칸 ${b.cw}` };
  }
  expect({ tall: { w: got.tall.w, h: got.tall.h }, logo: { w: got.logo.w, h: got.logo.h } }, `G81 칸 안 너비 × 프리셋 비율 ${JSON.stringify(got)}`).toEqual({ tall: { w: true, h: true }, logo: { w: true, h: true } });
  expect(s.errs).toEqual([]);
});

/* ══ G85 ══ */
test('G85 칸 에셋을 끌어 그리드 «위» 글 앞에 놓기 = 크기·높이 그대로 · 저장 너비 px · 저장→다시 열기 뒤도 같은 너비', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 1, pad: 16, before: true });
  await pickCell(page, s, 0);
  const id = await page.evaluate(() => { const c = document.getElementById('canvas'), b = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    const n = [...c.querySelectorAll('.asset-block')].find((e) => !b.has(e)); n.id = 'A_g85'; window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); return n.id; });
  await settle(page);
  const box = () => page.evaluate((id) => { const n = document.getElementById(id); return { w: n.offsetWidth, h: n.offsetHeight, sw: n.style.width, inCell: !!n.closest('[data-grid-cell="true"]') }; }, id);
  await page.evaluate(() => document.getElementById('tTop').scrollIntoView({ block: 'start', behavior: 'instant' })); await settle(page);
  const b0 = await box();
  expect(b0.inCell, '[전제] 칸 안').toBe(true);
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  const t = await waitStableRect(page, '#tTop');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy - 10, { steps: 3 });
  await page.mouse.move(t.cx, t.top + t.height * 0.25, { steps: 14 }); await frames2(page); await page.mouse.move(t.cx + 1, t.top + t.height * 0.25); await frames2(page);
  expect(await page.evaluate(() => !!document.querySelector('.dragging')), '[전제] 끌기 시작').toBe(true);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await settle(page);
  const b1 = await box();
  expect(b1.inCell, '[전제] 칸 밖(그리드 위)에 놓임').toBe(false);
  const b2 = await page.evaluate((id) => { const ser = window.getSerializedCanvas(); window.restoreSnapshot({ canvas: ser, settings: {}, selection: null }); const n = document.getElementById(id); return { w: n.offsetWidth, h: n.offsetHeight, sw: n.style.width }; }, id);
  expect({ w: Math.abs(b1.w - b0.w) <= 1, h: Math.abs(b1.h - b0.h) <= 1, px: /^\d+(\.\d+)?px$/.test(b1.sw), reW: Math.abs(b2.w - b0.w) <= 1, reH: Math.abs(b2.h - b0.h) <= 1 },
    `G85 크기 그대로 ${b0.w}×${b0.h} → 놓음 ${b1.w}×${b1.h}(${b1.sw}) → 다시 열기 ${b2.w}×${b2.h}(${b2.sw})`).toEqual({ w: true, h: true, px: true, reW: true, reH: true });
  expect(s.errs).toEqual([]);
});

/* ══ G87 ══ */
test('G87 그리드 고름 Design 겉 절 = 표준 차례 · Position·Layout·Fill·Stroke·Appearance·Effects · 피커 = Layout 묶음 안 · Templates 있으면 처음 접힘', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 2 });
  await pickHost(page, s);
  await rpTab(page, 'design');
  const got = await page.evaluate(() => {
    const body = document.querySelector('#panel-right .panel-body');
    const secs = [...(body?.children || [])].filter((e) => e.classList.contains('prop-section') && e.getClientRects().length && (e.dataset.sec || e.dataset.secGroup));
    const keys = secs.map((e) => (e.dataset.sec || e.dataset.secGroup).split(' '));
    const flat = keys.flat();
    const ORDER = ['kind', 'content', 'position', 'size', 'layout', 'padding', 'fill', 'stroke', 'appearance', 'typography', 'selection', 'effects', 'special', 'gif', 'template', 'export'];   // _section-spec.js SECTION_ORDER(+grid 예외 padding→layout 는 묶음 안)
    const rank = secs.map((e, i) => Math.min(...keys[i].map((k) => { const n = ORDER.indexOf(k); return n < 0 ? 99 : n; })));
    const tpl = body.querySelector('.prop-section[data-sec="template"]');
    const picker = document.getElementById('ss-grid-picker');
    /* Layout 묶음 = 머리 «Layout» 하나의 .prop-sec-group(data-sec-group = size·layout·padding 중 든 것 · _panel-frame.js:92 SECTION_TITLE.layout) */
    const lg = secs.find((e) => e.classList.contains('prop-sec-group') && (e.querySelector('.prop-sec-title-text')?.textContent || '').trim() === 'Layout');
    if (lg) flat.push('layout');
    /* Templates 접힘 = 절 몸 hidden · 또는 폼(.prop-tpl-form) hidden + 여닫이 aria-expanded=false(_panel-frame.js:236·242 · prop-frame.js:727 꼴) */
    const tplClosed = (t) => !!t.querySelector(':scope > .prop-sec-body[hidden]') || (!!t.querySelector('.prop-tpl-form') && [...t.querySelectorAll('.prop-tpl-form')].every((x) => x.hidden)
      && [...t.querySelectorAll('[aria-expanded]')].every((x) => x.getAttribute('aria-expanded') === 'false'));
    return { keys: keys.map((k) => k.join('+')), ordered: rank.every((v, i) => i === 0 || v >= rank[i - 1]),
      has: ['position', 'layout', 'fill', 'stroke', 'appearance', 'effects'].filter((k) => !flat.includes(k)),
      pickerInLayout: !!picker && !!lg && lg.contains(picker),
      tplFolded: tpl ? tplClosed(tpl) : 'none' };
  });
  expect({ ordered: got.ordered, missing: got.has, pickerInLayout: got.pickerInLayout, tplFolded: got.tplFolded === 'none' ? true : got.tplFolded },
    `G87 Design 절 ${JSON.stringify(got.keys)} · Templates ${got.tplFolded}`).toEqual({ ordered: true, missing: [], pickerInLayout: true, tplFolded: true });
  expect(s.errs).toEqual([]);
});

/* ══ G104 ══ */
test('G104 칸 하나 고름 → 패널 Fill hex · Appearance 모서리 = 그 칸에만(옆 칸·호스트 그대로)', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 1 });
  const look = () => page.evaluate(({ host, a, b }) => { const f = (id) => { const cs = getComputedStyle(document.getElementById(id)); return { bg: cs.backgroundColor, r: cs.borderTopLeftRadius }; };
    return { a: f(a), b: f(b), host: f(host) }; }, { host: s.host, a: s.cells[0], b: s.cells[1] });
  const l0 = await look();
  await pickCell(page, s, 0);
  await rpTab(page, 'design');
  if (await page.evaluate(() => !document.getElementById('ss-bg-hex')?.getClientRects().length && !!document.getElementById('ss-fill-add')?.getClientRects().length)) { await page.locator('#ss-fill-add').click(); await frames2(page); }
  await typeField(page, 'ss-bg-hex', '33AA55');
  await typeField(page, 'ss-radius-num', '12');
  await settle(page);
  const l1 = await look();
  expect({ aBg: l1.a.bg, aR: l1.a.r, b: l1.b, host: l1.host }, `G104 칸 A 만 칠·모서리 · 전 ${JSON.stringify(l0)}`).toEqual({ aBg: 'rgb(51, 170, 85)', aR: '12px', b: l0.b, host: l0.host });
  expect(s.errs).toEqual([]);
});

/* ══ G116 ══ */
test('G116 레이어 패널 섹션 글 줄 → 보통 흐름 프레임 줄 가운데 놓기 = 그 프레임 안', async ({ page }) => {
  const s = await scene(page, { frame: true, after: true });
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  const m = await page.evaluate(({ F }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
    const a = document.getElementById('tSec')?._layerItem, b = document.getElementById(F)?._layerItem;
    if (!a || !b || !b.getBoundingClientRect().height) return { missing: [!a && 'tSec', !b && F].filter(Boolean) };
    a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { F: s.F });
  expect(m.missing, '[전제] 레이어 줄 tSec · 프레임').toBeUndefined();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: m.bh / 2 } }); await frames2(page);
  expect(await page.evaluate(({ F }) => !!document.getElementById(F)?.contains(document.getElementById('tSec')), { F: s.F }), 'G116 글 = 그 흐름 프레임 안').toBe(true);
  expect(s.errs).toEqual([]);
});

/* ══ G120 ══ */
test('G120 8×8 → 패널 열·행 칸 1·1 진짜 입력 = 머리띠 1·1 · 1×1 칸 가운데 = 끝 경계 손잡이에 안 덮임 · 진짜 클릭 = 그 칸 고름', async ({ page }) => {
  const s = await scene(page, { cols: 8, rows: 8 });
  await pickHost(page, s);
  await rpTab(page, 'design');
  await typeField(page, 'ss-grid-cols', '1');
  await typeField(page, 'ss-grid-rows', '1');
  await settle(page);
  const st = await page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); const o = document.getElementById('ss-handles-overlay');
    return { grid: `${g.cols.length}×${g.rows.length}`, bandCol: o.querySelectorAll('.fg-band[data-axis="col"]').length, bandRow: o.querySelectorAll('.fg-band[data-axis="row"]').length }; }, s.host);
  expect(st, 'G120 패널 1·1 = 그리드 1×1 · 머리띠 1·1').toEqual({ grid: '1×1', bandCol: 1, bandRow: 1 });
  const cell = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x)); k.id = k.id || 'g120cell'; return k.id; }, s.host);
  const r = await waitStableRect(page, `#${cell}`);
  const hit = await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('#ss-handles-overlay > *')?.className || 'canvas') : null; }, { x: r.cx, y: r.cy });
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const got = await sel(page);
  expect({ hit, active: got.active }, `G120 1×1 칸 가운데 = 캔버스(손잡이 덮개 아님) · 진짜 클릭 = 칸 고름`).toEqual({ hit: 'canvas', active: cell });
  expect(s.errs).toEqual([]);
});
