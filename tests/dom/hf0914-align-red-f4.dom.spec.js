/* hf0914-align-red-f4.dom.spec.js — 0.9.14.1 핫픽스 정렬 실패 시험 먼저(현빈 15501·15493 · 지디 park 예외 · 설계 정본 시안 v2.6.7.8 a9eda63b9 position_v1.12 · layout_v1.44) · f4 · 앱 0 · 바탕 v0.9.14 ffb3db993
 *   블럭 일곱(28·29·37·39·48·55·ng) Design 탭:
 *     H1 Position 정렬 줄 하나(data-float-align-row 보이는 것 1) · 위 라벨 .prop-field-label «Alignment» · 긴 이름 title(빈 글 0)
 *     H2 Position 절 머리 엔드 슬롯 button[data-part=end-slot] title·aria «Child align» · aria-haspopup="dialog" · IAL 단추 있으면 그 바로 뒤
 *     ★✗2(네갭 ec37d0a3) H3 의 칸 = 대각(1·3) → «⌘Z 한 칸 = 칸 누르기 전» 이 두 축 한 번에 되돌림을 잼
 *     H3 누르면 [role=dialog][aria-label=«Child align»] + grid-picker 칸 9 · 칸(1행 3열 = 위·오른) 누름 = 숨김 자리로 산 옛 inner 릴레이(오른 + 위) 누름과 같은 블럭 값(dataset · style)
 *     H4 Design Layout 같은 값 정렬(28·ng #ss-align-group · 29·37 #grd-valign-group · 39·48·55 있으면) = Design 탭에서 안 보임 · id 는 문서에 있음(숨김 자리) · Component 탭·grd-halign 손 0
 *   섹션 70·71·74 Layout(★지디 판 261214 덧): S1 정렬 줄 하나(#sec-align-group · 가로 단추 셋 · 세로 0) · 라벨 «Alignment» · title «안의 블럭 정렬» · 줄 끝 = «Also align text» 사슬만 · Child align 엔드 슬롯 0
 *   H5(지디 판 덧) 28 프레임 안 글 블럭 + 사슬 켬 → Child align 가로(오른) 칸 = 그 글 블럭 text-align 같이 right
 *   계약 = srv HF-0914.1-CONTRACT-s0pos.md 02fbe616(단추 [data-child-align] · 팝오버 [data-child-align-pop] 처음 hidden · 머리 사슬(블럭) · 칸 button 9 aria · .active ≤1 · Esc 닫힘 · ⌘Z 한 칸 · inner 줄 0)
 *   ⛔섹션 세로 행 흐림 · 섹션 팝오버 사슬 자리 = 탑·지디 답 뒤 · ⛔섹션 Child align 값 같음(옛 inner 짝 없음)은 안 잼 · 옛 프로젝트 저장 바이트 = 앱 손 문(따로) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* openBlock = _golden0915.js openBlockE 꼴 그대로(v0.9.14 바탕엔 그 파일 없음 · 0.9.15 도움) */
async function openBlock(page, add, cls) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  return errs;
}
const press = (sel) => `(() => { const el = ${sel}; el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect(), x = b.left + Math.min(8, b.width / 2), y = b.top + Math.min(8, b.height / 2), t = document.elementFromPoint(x, y) || el;
  const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: x, clientY: y }; ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); })()`;
async function openNg(page) {
  await page.setViewportSize({ width: 1600, height: 1100 }); await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.deselectAll?.(); await window.addSection();
    window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window._activeFrame = null;
    window.__gT = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.waitForFunction(() => !!window.__gT, null, { timeout: 15000 });
  await page.evaluate((js) => (0, eval)(js), press('window.__gT'));
  await expect.poll(() => page.evaluate(() => window.__gT.classList.contains('selected')), { message: '[전제] 새 그리드 호스트 고름', timeout: 6000 }).toBe(true);
}
const B = [['28', 'addFrameBlock()', 'frame-block', '#ss-align-group'], ['29', 'addGridBlock()', 'grid-block', '#grd-valign-group'], ['37', 'addInfographicBlock()', 'grid-block', '#grd-valign-group'],
  ['39', 'addBuzzBlock()', 'frame-block', null], ['48', 'addBannerBlock()', 'frame-block', null], ['55', 'addDuoBlock()', 'grid-block', null], ['ng', null, null, '#ss-align-group']];
async function open(page, add, cls) { if (add) await openBlock(page, add, cls); else await openNg(page); await rpTab(page, 'design'); await raf(page); }
const readPos = (page) => page.evaluate(() => {
  const S = document.querySelector('#panel-right .prop-section[data-sec="position"]'); if (!S) return null; const vis = (e) => !!e.getClientRects().length;
  const rows = [...S.querySelectorAll('[data-float-align-row]')].filter(vis), lab = rows[0]?.previousElementSibling;
  const head = S.querySelector(':scope > .prop-section-title-row, :scope > .prop-sec-head') || S.querySelector('.prop-section-title-row, .prop-sec-head');
  const ca = [...(head?.querySelectorAll('[data-part="end-slot"]') || [])].find((b) => (b.getAttribute('aria-label') || b.title) === 'Child align');
  const ial = [...(head?.querySelectorAll('button') || [])].find((b) => /Ignore Auto Layout/i.test(b.title || b.getAttribute('aria-label') || ''));
  return { inner: document.querySelectorAll('#panel-right [data-float-align-row="inner"]').length, rows: rows.map((r) => r.dataset.floatAlignRow), label: lab?.classList.contains('prop-field-label') ? lab.textContent.trim() : null, labTitle: lab?.getAttribute('title') || '',
    ca: ca ? { dca: ca.hasAttribute('data-child-align'), title: ca.title, aria: ca.getAttribute('aria-label'), pop: ca.getAttribute('aria-haspopup'), afterIal: ial ? ial.nextElementSibling === ca : null } : null }; });
const openCA = (page, scope) => page.evaluate((scope) => { const S = document.querySelector(scope); const b = [...(S?.querySelectorAll('[data-part="end-slot"]') || [])].find((x) => (x.getAttribute('aria-label') || x.title) === 'Child align');
  if (!b) return null; b.click(); return true; }, scope);
const dlg = (page) => page.evaluate(() => { const d = [...document.querySelectorAll('#panel-right [role="dialog"][aria-label="Child align"]')].find((x) => x.getClientRects().length); return d ? { cells: d.querySelectorAll('.grid-picker-cell').length } : null; });
const popInfo = (page) => page.evaluate(() => { const d = document.querySelector('#panel-right [data-child-align-pop]'); if (!d) return null; const cs = [...d.querySelectorAll('.grid-picker-cell')];
  return { role: d.getAttribute('role'), shown: !!d.getClientRects().length && !d.hidden, chain: !!d.querySelector('[data-align-text-chain]'), btn: cs.every((c) => c.tagName === 'BUTTON' && c.getAttribute('aria-label') && c.dataset.r && c.dataset.c), active: cs.filter((c) => c.classList.contains('active')).length }; });
const blockState = (page) => page.evaluate(() => { const b = window.__gT; const ds = { ...b.dataset }; return JSON.stringify({ ds, css: b.style.cssText }); });

for (const [n, add, cls, same] of B) {
  test(`H1·H2 ${n} — Position 정렬 줄 하나 «Alignment» · 절 머리 «Child align» 엔드 슬롯`, async ({ page }) => {
    await open(page, add, cls); const r = await readPos(page);
    expect(r, `[전제] ${n} Position 절 있음`).toBeTruthy();
    expect.soft(r.rows.length, `★${n} H1 정렬 줄 하나(지금 ${r.rows.join(',')})`).toBe(1);
    expect.soft(r.inner, `★${n} H1 inner 줄 0(계약 4)`).toBe(0);
    expect.soft(r.label, `★${n} H1 라벨 «Alignment»`).toBe('Alignment');
    expect.soft(r.labTitle.length > 0, `★${n} H1 라벨 긴 이름 title`).toBe(true);
    expect.soft(r.ca && { dca: r.ca.dca, title: r.ca.title, aria: r.ca.aria, pop: r.ca.pop }, `★${n} H2 절 머리 엔드 슬롯 [data-child-align] «Child align» · aria-haspopup dialog`).toEqual({ dca: true, title: 'Child align', aria: 'Child align', pop: 'dialog' });
    if (r.ca && r.ca.afterIal !== null) expect.soft(r.ca.afterIal, `★${n} H2 IAL 단추 바로 뒤`).toBe(true);
  });
  test(`H3 ${n} — Child align 팝오버 칸 9 · 위·오른 칸 = 옛 inner 릴레이(오른+위) 같은 값`, async ({ page }) => {
    await open(page, add, cls);
    const p0 = await popInfo(page);
    expect.soft(p0 && { role: p0.role, shown: p0.shown }, `★${n} H3 팝오버 [data-child-align-pop] role=dialog · 처음 숨음`).toEqual({ role: 'dialog', shown: false });
    const ok = await openCA(page, '#panel-right .prop-section[data-sec="position"]');
    expect.soft(ok, `★${n} H3 Child align 단추 있음`).toBe(true);
    if (!ok) return;
    await raf(page); const d = await dlg(page);
    expect.soft(d, `★${n} H3 dialog «Child align» · 칸 9`).toEqual({ cells: 9 });
    if (!d) return;
    const p1 = await popInfo(page);
    /* ★지디 판 덧 — 칸 = button + 기존 grid-picker 클래스 재사용 · 리셋 px 0: 같은 grid-picker 안 div.grid-picker-cell 과 계산 꼴 같음 */
    const look = await page.evaluate(() => { const g = document.querySelector('#panel-right [data-child-align-pop] .grid-picker'), b = g?.querySelector('.grid-picker-cell'); if (!b) return null;
      const d = document.createElement('div'); d.className = 'grid-picker-cell'; g.appendChild(d); const K = ['paddingTop', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'borderTopStyle', 'width', 'height', 'backgroundColor', 'borderRadius'];
      const a = getComputedStyle(b), c = getComputedStyle(d), diff = K.filter((k) => a[k] !== c[k]).map((k) => `${k} ${a[k]}≠${c[k]}`); d.remove(); return diff; });
    expect.soft(look, `★${n} H3 칸 button 꼴 = grid-picker 칸 꼴(리셋 px 0)`).toEqual([]);
    expect.soft(p1 && { chain: p1.chain, btn: p1.btn, activeOk: p1.active <= 1 }, `★${n} H3 머리 사슬 · 칸 = button(aria · data-r/c) · .active ≤1`).toEqual({ chain: true, btn: true, activeOk: true });
    await page.keyboard.press('Escape'); await raf(page);
    expect.soft(await dlg(page), `★${n} H3 Esc = 닫힘`).toBeNull();
    await openCA(page, '#panel-right .prop-section[data-sec="position"]'); await raf(page);
    const before = await blockState(page);
    await page.evaluate(() => { const c = document.querySelector('#panel-right [role="dialog"][aria-label="Child align"] .grid-picker-cell[data-r="1"][data-c="3"]') || [...document.querySelectorAll('#panel-right [role="dialog"][aria-label="Child align"] .grid-picker-cell')][2]; c.click(); });
    await raf(page); const viaCell = await blockState(page);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('ControlOrMeta+z'); await raf(page);
    expect.soft(await blockState(page), `★${n} H3 ⌘Z 한 칸 = 칸 누르기 전`).toBe(before);
    await open(page, add, cls);
    const relayed = await page.evaluate(() => { const frame = !!document.querySelector('#panel-right #ss-align-left');
      const sel = frame ? ['#ss-align-right', '#ss-align-top'] : ['#grd-halign-group [data-ha="right"]', '#grd-valign-group [data-va="top"]'];
      return sel.map((s) => { const e = document.querySelector('#panel-right ' + s); if (!e) return s + ' 없음'; e.click(); return 'ok'; }); });
    expect(relayed, `[전제] ${n} 숨김 자리 옛 inner 릴레이 둘 있음(id 살림)`).toEqual(['ok', 'ok']);
    await raf(page); const viaRelay = await blockState(page);
    expect.soft(viaCell, `★${n} H3 위·오른 칸 = 옛 inner(오른+위) 같은 블럭 값`).toBe(viaRelay);
  });
  test(`H4 ${n} — Design Layout 같은 값 정렬 안 보임 · id 살림`, async ({ page }) => {
    await open(page, add, cls);
    const r = await page.evaluate((same) => { const sels = same ? [same] : ['#ss-align-group', '#grd-valign-group']; return sels.map((s) => { const e = document.querySelector(s); return { s, has: !!e, vis: !!e && !!e.getClientRects().length }; }); }, same);
    if (same) expect(r[0].has, `[전제·★] ${n} ${same} id 문서에 있음(숨김 자리)`).toBe(true);
    expect.soft(r.filter((x) => x.has && x.vis).map((x) => x.s), `★${n} H4 Design 탭에 같은 값 정렬 안 보임`).toEqual([]);
  });
}

const SEC = [['70', 'addSection()', 'label'], ['71', 'addSection()', 'label'], ['74', 'addYoutubeThumbSection()', 'label']];   // 71(몸 빈 곳) = 같은 섹션 패널 · 라벨로 연다(comp-tab-scope 꼴)
async function openSec(page, add, how) {
  await page.setViewportSize({ width: 1600, height: 1100 }); await bootApp(page);
  await page.evaluate(() => { window.__before = new Set(document.querySelectorAll('#canvas .section-block')); });
  await page.evaluate((a) => (0, eval)('window.' + a), add);
  await page.waitForFunction(() => [...document.querySelectorAll('#canvas .section-block')].some((s) => !window.__before.has(s)), null, { timeout: 30000 });
  await page.evaluate(() => { window.__gT = [...document.querySelectorAll('#canvas .section-block')].filter((s) => !window.__before.has(s)).pop(); window.deselectAll?.(); });
  if (how === 'label') await page.evaluate((js) => (0, eval)(js), press("window.__gT.querySelector('.section-label')"));
  else { const p = await page.evaluate(() => { const s = window.__gT; s.scrollIntoView({ block: 'center' }); const b = s.getBoundingClientRect();
    for (let y = b.top + 12; y < b.bottom - 12; y += 6) for (let x = b.left + 12; x < b.right - 12; x += 6) { const h = document.elementFromPoint(x, y); if (h && s.contains(h) && !h.closest('.text-block, .asset-block, .frame-block, .shape-block, .section-label')) return [x, y]; } return null; });
    expect(p, '[전제] 71 섹션 몸 빈 점').not.toBeNull(); await page.mouse.click(p[0], p[1]); }
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #sec-align-group')), { message: '[전제] 섹션 패널(#sec-align-group)', timeout: 8000 }).toBe(true);
  await rpTab(page, 'design').catch(() => {}); await raf(page);
}
for (const [n, add, how] of SEC) {
  test(`S1 ${n} 섹션 — 정렬 줄 하나 «Alignment»(title 안의 블럭 정렬) · 가로 셋 · 끝 = 사슬만 · Child align 0`, async ({ page }) => {
    await openSec(page, add, how);
    const r = await page.evaluate(() => { const g = document.getElementById('sec-align-group'), row = g.closest('.prop-row'), slot = g.closest('[data-part="layout"]') || row.parentElement;
      const kids = [...row.children].filter((c) => c.getClientRects().length), lab = slot.querySelector('.prop-field-label, .prop-label');
      return { label: lab ? lab.textContent.trim() : null, title: lab?.getAttribute('title') ?? null, btns: g.querySelectorAll('button').length,
        lastChain: !!kids[kids.length - 1]?.matches('[data-align-text-chain]'), ca: document.querySelectorAll('#panel-right [data-child-align], #panel-right [data-part="end-slot"][aria-label="Child align"]').length }; });
    expect.soft(r, `★${n} S1 섹션 정렬 줄 꼴`).toEqual({ label: 'Alignment', title: '안의 블럭 정렬', btns: 3, lastChain: true, ca: 0 });
  });
}

/* H5 사슬 켜고 Child align 가로 → 바로 안 글 블럭 text-align 같이(옛 inner 와 같은 길 · overlay-float.js _alignTextOf) */
/* ★네갭 계약 리뷰 ec37d0a3 ✗1 — 사슬 단계는 옛 inner 손잡이 안에만 → 칸도 그 문 · 가로만(2·3) + 대각(1·3) 둘 다 */
for (const [r, c, nm] of [[2, 3, '오른(2행 3열)'], [1, 3, '대각 위·오른(1행 3열)']]) {
test(`H5 28 — 사슬 켬 + Child align ${nm} = 프레임 안 글 블럭 text-align right`, async ({ page }) => {
  await openBlock(page, 'addFrameBlock()', 'frame-block');
  await page.evaluate(() => { const sec = window.__gT.closest('.section-block'); window._activeFrame = null; window.selectSection?.(sec); window.addTextBlock?.('body'); const t = [...sec.querySelectorAll('.text-block')].filter((x) => !window.__gT.contains(x)).pop(); let u = t; const r = t?.closest('.row'); if (r && !r.contains(window.__gT)) u = r; window.__gT._acceptIntoFrame?.(u, null); });   // 프레임 받기 몸(레이어 놓기 · parity5 꼴)
  const has = await page.evaluate(() => [...window.__gT.querySelectorAll('.text-block')].filter((t) => t.parentElement?.closest('.frame-block:not([data-text-frame="true"]), .grid-block') === window.__gT).length);
  expect(has, '[전제] 프레임 바로 안 글 블럭 하나').toBeGreaterThan(0);
  await page.evaluate((js) => { window.deselectAll?.(); (0, eval)(js); }, press('window.__gT'));
  await rpTab(page, 'design'); await raf(page);
  const ok = await openCA(page, '#panel-right .prop-section[data-sec="position"]');
  expect.soft(ok, '★H5 Child align 단추 있음').toBe(true);
  if (!ok) return;
  await raf(page);
  await page.evaluate(() => { if (window.ALIGN_TEXT_CHAIN && !window.ALIGN_TEXT_CHAIN.on) document.querySelector('#panel-right [data-child-align-pop] [data-align-text-chain], #panel-right [data-align-text-chain]')?.click(); });
  expect(await page.evaluate(() => !!window.ALIGN_TEXT_CHAIN?.on), '[전제] 사슬 켬').toBe(true);
  await page.evaluate(([r, c]) => { document.querySelector(`#panel-right [data-child-align-pop] .grid-picker-cell[data-r="${r}"][data-c="${c}"]`)?.click(); }, [r, c]);
  await raf(page);
  const ta = await page.evaluate(() => [...window.__gT.querySelectorAll('.text-block')].filter((t) => t.parentElement?.closest('.frame-block:not([data-text-frame="true"]), .grid-block') === window.__gT)
    .map((t) => getComputedStyle(t.querySelector('[contenteditable]') || t).textAlign));
  expect.soft(ta, `★H5 사슬 켬 + Child align ${nm} = 글 블럭 text-align right`).toEqual(ta.map(() => 'right'));
});
}

/* H5 양성대조(지디 판 덧) — 사슬 끔이면 Child align 가로 칸 눌러도 글 text-align 무변 */
test('H5- 28 — 사슬 끔 + Child align 오른 = 프레임 안 글 text-align 그대로', async ({ page }) => {
  await openBlock(page, 'addFrameBlock()', 'frame-block');
  await page.evaluate(() => { const sec = window.__gT.closest('.section-block'); window._activeFrame = null; window.selectSection?.(sec); window.addTextBlock?.('body'); const t = [...sec.querySelectorAll('.text-block')].filter((x) => !window.__gT.contains(x)).pop(); let u = t; const r = t?.closest('.row'); if (r && !r.contains(window.__gT)) u = r; window.__gT._acceptIntoFrame?.(u, null); });   // 프레임 받기 몸(레이어 놓기 · parity5 꼴)
  const txt = () => page.evaluate(() => [...window.__gT.querySelectorAll('.text-block')].filter((t) => t.parentElement?.closest('.frame-block:not([data-text-frame="true"]), .grid-block') === window.__gT)
    .map((t) => getComputedStyle(t.querySelector('[contenteditable]') || t).textAlign));
  const t0 = await txt();
  expect(t0.length, '[전제] 프레임 바로 안 글 블럭').toBeGreaterThan(0);
  expect(t0.includes('right'), '[전제] 처음 right 아님').toBe(false);
  await page.evaluate((js) => { window.deselectAll?.(); (0, eval)(js); }, press('window.__gT'));
  await rpTab(page, 'design'); await raf(page);
  const ok = await openCA(page, '#panel-right .prop-section[data-sec="position"]');
  expect.soft(ok, '★H5- Child align 단추 있음').toBe(true);
  if (!ok) return;
  await raf(page);
  await page.evaluate(() => { if (window.ALIGN_TEXT_CHAIN?.on) document.querySelector('#panel-right [data-child-align-pop] [data-align-text-chain], #panel-right [data-align-text-chain]')?.click(); });
  expect(await page.evaluate(() => window.ALIGN_TEXT_CHAIN ? !window.ALIGN_TEXT_CHAIN.on : null), '[전제] 사슬 끔').toBe(true);
  await page.evaluate(() => { document.querySelector('#panel-right [data-child-align-pop] .grid-picker-cell[data-r="2"][data-c="3"]')?.click(); });
  await raf(page);
  expect.soft(await txt(), '★H5- 사슬 끔 = 글 text-align 그대로').toEqual(t0);
});
