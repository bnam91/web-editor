/* gf-convert-g19.dom.spec.js — 그리드=프레임모드 19 GRID-FRAME-GAP-G19-01 «그리드 밑 블럭»(G19 .grd-children · childGap) 변환(대성 261126 판정 · 실측 표 MEASURE-gf-g19-261126.md)
 *   앞: 자식 있으면 [호스트, 자식들] 을 투명 stack 프레임(data-gf-wrap = 옛 childGap 원문 · data-gap = gridChildGap 값)으로 감쌈 · 감싼 프레임 = 옛 row 안(되돌림 row 규칙과 짝)
 *   되돌림: wrap 맨 앞이 호스트면 옛 그리드 + 그릇에 나머지 자식 · childGap = 원문 · wrap 걷기 · 호스트 앞 블럭·wrap 꾸밈 바뀜 = 거절
 *   W1 앞 — 감싼 프레임·자리(자식 dy · 폭 = 옛 ±1 · 감싼 위끝 = 옛 그리드 위끝 ±1)
 *   W2 되돌림 왕복 — 자식 id·차례 같음 · childGap 원문 · wrap 0 · 그리드 = row 안
 *   W3 childGap 없는 그리드(기본 24) → wrap gap 24 · 되돌리면 childGap 키 없음
 *   W4 [거절] wrap 안 호스트 앞에 블럭 → 되돌리기 거절 · DOM 무변
 *   W5 [거절] wrap 배경 바꿈 → 되돌리기 거절 · DOM 무변
 *   W6 [지킴] 자식 없는 그리드 = 감싸기 없음(지금 꼴)
 *   W7 저장·다시 열기 뒤 되돌림 = 왕복 같음
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-g19.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const OPTS = { cols: [{ width: 1, lines: [{ type: 'h3', text: '왼' }] }, { width: 1, lines: [{ type: 'body', text: '오른' }] }], rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 16 };

async function scene(page, childGap, kids = ['body', 'h2']) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ({ o, childGap, kids }) => {
    const wait = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const { block: g } = window.addGridBlock(o);
    for (const k of kids) window.addGridChild(g, k);
    if (childGap != null) g.dataset.childGap = String(childGap);
    window.applyGridChildGap?.(g); window.renderGridBlock(g); await wait();
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    const z = g.getBoundingClientRect().width / g.offsetWidth || 1, gt = g.getBoundingClientRect().top;
    const kidEls = [...g.querySelectorAll(':scope > .grd-children > *')];
    const st = sec.getBoundingClientRect().top;   // 위끝은 섹션 기준(변환 뒤 rebind 가 배율을 바꿀 수 있다 — 화면 절대값은 배율마다 다름)
    return { id: g.id, z, kidIds: kidEls.map((k) => k.id), old: { top: Math.round((gt - st) / z), kids: kidEls.map((k) => { const b = k.getBoundingClientRect(); return { dy: Math.round((b.top - gt) / z), w: Math.round(b.width / z) }; }) } };
  }, { o: OPTS, childGap, kids });
  return { errs, ...r };
}

test('W1 앞 — 자식 있으면 투명 stack 프레임으로 감쌈 · row 안 · 자식 자리 = 옛 ±1', async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(async ({ id }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { why: f.why };
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    const W = ((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host); if (!W) return { why: ['감싼 프레임 없음'] };
    const cs = getComputedStyle(W), z = W.getBoundingClientRect().width / W.offsetWidth || 1, wt = W.getBoundingClientRect().top;
    const kids = [...W.children].slice(1);
    return { why: [], first: W.firstElementChild === f.host, wrap: { gfWrap: W.dataset.gfWrap, gap: W.dataset.gap, cssGap: cs.rowGap, dir: cs.flexDirection, bg: cs.backgroundColor, free: W.dataset.freeLayout ?? null, inRow: W.parentElement.classList.contains('row') },
      top: Math.round((wt - W.closest('.section-block').getBoundingClientRect().top) / z), kidIds: kids.map((k) => k.id), kids: kids.map((k) => { const b = k.getBoundingClientRect(); return { dy: Math.round((b.top - wt) / z), w: Math.round(b.width / z) }; }), leftover: !!f.host.querySelector('.grd-children') };
  }, { id: s.id });
  expect(r.why).toEqual([]);
  expect(r.first).toBe(true);
  expect(r.wrap).toEqual({ gfWrap: '40', gap: '40', cssGap: '40px', dir: 'column', bg: 'rgba(0, 0, 0, 0)', free: null, inRow: true });
  expect(r.kidIds).toEqual(s.kidIds);
  expect(r.leftover).toBe(false);
  expect(Math.abs(r.top - s.old.top), `감싼 위끝 ${r.top} vs 옛 ${s.old.top}`).toBeLessThanOrEqual(1);
  s.old.kids.forEach((k, i) => { expect(Math.abs(r.kids[i].dy - k.dy), `자식 ${i} dy`).toBeLessThanOrEqual(1); expect(Math.abs(r.kids[i].w - k.w), `자식 ${i} 폭`).toBeLessThanOrEqual(1); });
  expect(s.errs).toEqual([]);
});

const roundTrip = (page, id, reopen) => page.evaluate(async ({ id, reopen }) => {
  const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { why: f.why };
  if (reopen) { const cv = document.getElementById('canvas'); cv.innerHTML = cv.innerHTML; window.rebindAll({ preserveHistory: true }); }
  const b = window.gfConvertFrameToGrid(document.getElementById(id)); if (!b.ok) return { why: b.why };
  const g = b.block;
  return { why: [], childGap: g.dataset.childGap ?? null, kidIds: [...g.querySelectorAll(':scope > .grd-children > *')].map((k) => k.id),
    wraps: document.querySelectorAll('#canvas [data-gf-wrap]').length, inRow: g.parentElement.classList.contains('row'), rowInSec: g.parentElement.parentElement.classList.contains('section-inner') };
}, { id, reopen });

test('W2 되돌림 왕복 — 자식 id·차례 · childGap 원문 · wrap 0 · row 안', async ({ page }) => {
  const s = await scene(page, 40);
  expect(await roundTrip(page, s.id, false)).toEqual({ why: [], childGap: '40', kidIds: s.kidIds, wraps: 0, inRow: true, rowInSec: true });
  expect(s.errs).toEqual([]);
});

test('W3 childGap 없는 그리드(기본 24) → wrap gap 24 · 되돌리면 childGap 키 없음', async ({ page }) => {
  const s = await scene(page, null);
  const w = await page.evaluate(({ id }) => { const f = window.gfConvertGridToFrame(document.getElementById(id)); const W = f.ok && ((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host); const out = W ? { gfWrap: W.dataset.gfWrap, gap: W.dataset.gap } : { why: f.why }; if (f.ok) window.gfConvertFrameToGrid(f.host); return out; }, { id: s.id });
  expect(w).toEqual({ gfWrap: '', gap: '24' });
  const s2 = await scene(page, null);
  expect(await roundTrip(page, s2.id, false)).toEqual({ why: [], childGap: null, kidIds: s2.kidIds, wraps: 0, inRow: true, rowInSec: true });
  expect(s.errs).toEqual([]);
});

for (const [name, fn, word] of [
  ['W4 [거절] wrap 안 호스트 앞에 블럭', '(W) => { W.insertBefore(window.makeGapBlock(), W.firstElementChild); }', '감싼 프레임'],
  ['W5 [거절] wrap 배경 바꿈', '(W) => { W.style.background = "#ff0000"; W.dataset.bg = "#ff0000"; }', '감싼 프레임'],
]) test(`${name} — 되돌리기 거절 · DOM 무변`, async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(({ id, fn }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
    const W = ((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host); if (!W) return { conv: ['감싼 프레임 없음'] };
    (0, eval)(fn)(W);
    const html = document.getElementById('canvas').innerHTML; let b, threw = null;
    try { b = window.gfConvertFrameToGrid(f.host); } catch (e) { threw = String(e && e.message); }
    return { threw, ok: b && b.ok, why: ((b && b.why) || []).join(' '), same: document.getElementById('canvas').innerHTML === html };
  }, { id: s.id, fn });
  expect(r.conv).toBeUndefined();
  expect(r.threw).toBe(null);
  expect(r.ok).toBe(false);
  expect(r.why).toContain(word);
  expect(r.same).toBe(true);
  expect(s.errs).toEqual([]);
});

test('W6 [지킴] 자식 없는 그리드 = 감싸기 없음', async ({ page }) => {
  const s = await scene(page, 40, []);
  const r = await page.evaluate(({ id }) => { const f = window.gfConvertGridToFrame(document.getElementById(id)); return { ok: f.ok, wrap: f.ok ? !!((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host) : null, parent: f.ok ? f.host.parentElement.className : null }; }, { id: s.id });
  expect(r).toEqual({ ok: true, wrap: false, parent: 'section-inner' });
  expect(s.errs).toEqual([]);
});

test('W7 저장·다시 열기 뒤 되돌림 — 왕복 같음', async ({ page }) => {
  const s = await scene(page, 40);
  expect(await roundTrip(page, s.id, true)).toEqual({ why: [], childGap: '40', kidIds: s.kidIds, wraps: 0, inRow: true, rowInSec: true });
  expect(s.errs).toEqual([]);
});

/* ── 2조각(지디 독립 리뷰 e0dd464aa · 대성 261127) ─────────────────────────────────────────────
 *   W8 [거절] wrap data 만 바뀐 편집(레이어 이름 dataset.layerName · layer-panel-items.js:85) — 앞 판 잣대(cssText·배경)엔 안 걸려 이름·id 를 버렸다
 *   W9 HTML 내보내기에 data-gf-* 0(wrap 의 data-gf-wrap·data-gf-wrap-css 포함 · export-html.js:179 는 호스트 안만 뗐다)
 *   W10 앞 바꿔치기 중 던짐(rebindAll 주입) → ok:false · 옛 그리드 outerHTML 같음(자식 꼴 포함) · wrap 0
 *   W11 되돌림 바꿔치기 중 던짐 → ok:false · wrap outerHTML 같음
 *   W12 되돌림 때 wrap 안 drop-indicator 는 옛 그릇에 안 감(자식 2 그대로) */
test('W8 [거절] wrap 레이어 이름만 바꿈 — 되돌리기 거절 · DOM 무변', async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(({ id }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
    f.host.parentElement.dataset.layerName = '내 묶음';
    const html = document.getElementById('canvas').innerHTML, b = window.gfConvertFrameToGrid(f.host);
    return { ok: b.ok, why: (b.why || []).join(' '), same: document.getElementById('canvas').innerHTML === html };
  }, { id: s.id });
  expect(r.conv).toBeUndefined();
  expect([r.ok, r.same]).toEqual([false, true]);
  expect(r.why).toContain('감싼 프레임');
  expect(s.errs).toEqual([]);
});

/* 관리자 문(export-html.js:101 · C7c 7233679ed HTML-EXPORT-ADMIN-ONLY-01) — 관리자 켜기 = gf-convert-out.dom.spec.js:46 꼴 · GF_NOADMIN=1 = 양성대조(안 켬 → Blob 0 바이트 = 빨강이어야 함 · 대성 261209) */
const GF_ADMIN = process.env.GF_NOADMIN !== '1';
test('W9 HTML 내보내기 — data-gf-* 0(감싼 프레임 표식 포함)', async ({ page }) => {
  const s = await scene(page, 40);
  const html = await page.evaluate(async ({ id, admin }) => {
    window.gfConvertGridToFrame(document.getElementById(id));
    if (admin) window.__admin._forceState({ ok: true, isAdmin: true });
    const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = '';
    HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); };
    try { await window.exportHTMLFile(); } finally { window.Blob = OB; HTMLAnchorElement.prototype.click = oc; }
    return b;
  }, { id: s.id, admin: GF_ADMIN });
  expect(html.length).toBeGreaterThan(1000);
  expect(html.match(/data-gf-[a-z-]+/g) || []).toEqual([]);
  expect(s.errs).toEqual([]);
});

test('W10 앞 바꿔치기 중 던짐 — ok:false · 옛 그리드 그대로(자식 꼴 포함) · wrap 0', async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(({ id }) => {
    const b = document.getElementById(id), html = b.outerHTML, orig = window.rebindAll;
    window.rebindAll = () => { throw new Error('주입'); };
    let x; try { x = window.gfConvertGridToFrame(b); } finally { window.rebindAll = orig; }
    const now = document.getElementById(id);
    return { ok: x.ok, same: !!now && now.outerHTML === html, wraps: document.querySelectorAll('#canvas [data-gf-wrap]').length };
  }, { id: s.id });
  expect(r).toEqual({ ok: false, same: true, wraps: 0 });
  expect(s.errs).toEqual([]);
});

test('W11 되돌림 바꿔치기 중 던짐 — ok:false · 감싼 프레임 그대로', async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(({ id }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
    const W = f.host.parentElement, html = W.outerHTML, orig = window.rebindAll;
    window.rebindAll = () => { throw new Error('주입'); };
    let y; try { y = window.gfConvertFrameToGrid(f.host); } finally { window.rebindAll = orig; }
    return { ok: y.ok, same: W.isConnected && W.outerHTML === html, grids: document.querySelectorAll('#canvas .grid-block').length };
  }, { id: s.id });
  expect(r).toEqual({ ok: false, same: true, grids: 0 });
  expect(s.errs).toEqual([]);
});

test('W12 되돌림 — wrap 안 drop-indicator 는 옛 그릇에 안 감', async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(({ id }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
    const d = document.createElement('div'); d.className = 'drop-indicator'; f.host.parentElement.appendChild(d);
    const b = window.gfConvertFrameToGrid(f.host); if (!b.ok) return { why: b.why };
    return { kids: b.block.querySelectorAll(':scope > .grd-children > *').length, ind: b.block.querySelectorAll('.drop-indicator').length };
  }, { id: s.id });
  expect(r).toEqual({ kids: 2, ind: 0 });
  expect(s.errs).toEqual([]);
});

/* G19 3조각(대성 261127) — 프레임 안 그리드 + 밑 블럭: 거절 → 감싼 stack 프레임이 프레임 안 자리 꼴(PLACE — 자유 position/left/top/폭 · stack flex-shrink 0·align-self·stackW)을 받음 · 호스트는 감싼 프레임 안 꽉 폭
 *   장면 = review3 S8 길(addGridBlock → 그리드 밑 블럭 2 · childGap 40 → 자유: makeAbsolute + fitGridWidthToFreeFrame · stack: 블럭 째 + align-self · 자유→stack 단추 __convertFreeLayoutToStack)
 *   실측(accff56da · 손 0): 자유 = 옛 블럭 absolute 20·30 · 폭 637(gridWidth) · 높이 268 · 그리드 48 · 자식 dy 88·186(= 그리드 + gap 40 · 감싼 flex column gap 과 같은 꼴)
 *   W13 자유 프레임 — 감싼 프레임 = 옛 블럭 겉 ±1 · 자식 dy ±1 · 호스트 자리 꼴 0 · 감싼 프레임 옮긴 뒤 되돌리면 옮긴 자리 · 모델·자식·childGap 같음
 *   W14 stack 프레임(가운데) — 겉 ±1 · 되돌림 align-self 그대로 · 그 프레임 안
 *   W15 자유 → stack 단추(flex-shrink 0 · stackW) — 감싼 프레임이 stackW·flex-shrink 받음 · 되돌림 꼴(fs·as·w·sw) = 옛 그대로
 *   W16 [거절 그대로] 프레임 안 감싼 프레임 — 이름만 바꿈 · 배경 바꿈 = 되돌리기 거절 · DOM 무변 */
async function frameScene(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ({ kind, o }) => {
    const wait = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    if (kind === 'stack') window.addFrameBlock({ fullWidth: true }); else window.addFrameBlock();
    const fr = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop();
    window.deselectAll(); window.selectSection(sec);
    const { row, block } = window.addGridBlock(o);
    window.addGridChild(block, 'body'); window.addGridChild(block, 'h2'); block.dataset.childGap = '40'; window.applyGridChildGap(block);
    if (kind !== 'stack') { fr.appendChild(block); row.remove(); block.style.position = 'absolute'; block.style.left = '20px'; block.style.top = '30px'; window.fitGridWidthToFreeFrame(block, fr); }
    else { fr.dataset.alignItems = 'center'; fr.appendChild(block); row.remove(); block.style.alignSelf = 'center'; }
    window.rebindAll({ preserveHistory: true }); await wait();
    if (kind === 'free2stack') { window.__convertFreeLayoutToStack(fr); await wait(); }
    const b = document.getElementById(block.id);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    const z = b.getBoundingClientRect().width / b.offsetWidth || 1, F = fr.getBoundingClientRect(), B = b.getBoundingClientRect();
    return { id: b.id, frId: fr.id, inFrame: b.parentElement === fr, pick: { fs: b.style.flexShrink, as: b.style.alignSelf, w: b.style.width, sw: b.dataset.stackW ?? null },
      box: [B.left - F.left, B.top - F.top, B.width, B.height].map((v) => Math.round(v / z)),
      kids: [...b.querySelectorAll(':scope > .grd-children > *')].map((k) => Math.round((k.getBoundingClientRect().top - B.top) / z)), kidIds: [...b.querySelectorAll(':scope > .grd-children > *')].map((k) => k.id),
      model: JSON.stringify(window.getGridModel(b)) };
  }, { kind, o: OPTS });
  return { errs, ...r };
}
const fwdInFrame = (page, s, moveX) => page.evaluate(async ({ id, frId, moveX }) => {
  const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { why: f.why };
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
  const fr = document.getElementById(frId), W = f.host.parentElement;
  if (!W || W.dataset.gfWrap === undefined) return { why: ['감싼 프레임 없음'] };
  const z = W.getBoundingClientRect().width / W.offsetWidth || 1, F = fr.getBoundingClientRect(), B = W.getBoundingClientRect();
  const out = { why: [], wrapInFrame: W.parentElement === fr, first: W.firstElementChild === f.host,
    box: [B.left - F.left, B.top - F.top, B.width, B.height].map((v) => Math.round(v / z)),
    kids: [...W.children].slice(1).map((k) => Math.round((k.getBoundingClientRect().top - B.top) / z)),
    hostPlace: ['position', 'left', 'top', 'flex-shrink', 'align-self'].map((q) => f.host.style.getPropertyValue(q)).join('') + (f.host.dataset.stackW ?? '') + (f.host.dataset.gfPlace ?? ''),
    wrapPick: { fs: W.style.flexShrink, as: W.style.alignSelf, sw: W.dataset.stackW ?? null, pos: W.style.position } };
  if (moveX) { W.style.left = (parseFloat(W.style.left) + moveX) + 'px'; await new Promise((res) => requestAnimationFrame(() => setTimeout(res, 30))); }
  const M = W.getBoundingClientRect(), Fm = fr.getBoundingClientRect(), zm = M.width / W.offsetWidth || 1; out.moved = [M.left - Fm.left, M.top - Fm.top].map((v) => Math.round(v / zm));   // W13 — F·배율 z 를 M 과 같은 순간 다시 잼(옮기는 사이 프레임이 밀려 옛 F 기준 기대가 2~5px 어긋남 · ×20 실측 f3 261213)
  const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { ...out, why: back.why };
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
  const g = back.block, G = g.getBoundingClientRect(), F2 = fr.getBoundingClientRect(), z2 = G.width / g.offsetWidth || 1;   // 되돌림 rebind 가 배율을 바꿀 수 있다(W1 과 같은 까닭) — 그 뒤 배율로 잼
  return { ...out, back: { inFrame: g.parentElement === fr, at: [G.left - F2.left, G.top - F2.top, G.width].map((v) => Math.round(v / z2)), childGap: g.dataset.childGap ?? null,
    kidIds: [...g.querySelectorAll(':scope > .grd-children > *')].map((k) => k.id), wraps: document.querySelectorAll('#canvas [data-gf-wrap]').length,
    model: JSON.stringify(window.getGridModel(g)), pick: { fs: g.style.flexShrink, as: g.style.alignSelf, w: g.style.width, sw: g.dataset.stackW ?? null } } };
}, { id: s.id, frId: s.frId, moveX });
const near = (a, b, what) => a.forEach((v, i) => expect(Math.abs(v - b[i]), `${what} ${a} vs 옛 ${b}`).toBeLessThanOrEqual(1));

test('W13 자유 프레임 안 그리드 + 밑 블럭 — 감싼 프레임이 자리 꼴 · 겉 같음 · 옮긴 뒤 되돌리면 옮긴 자리', async ({ page }) => {
  const s = await frameScene(page, 'free');
  expect(s.inFrame, '[전제] 그리드가 자유 프레임 직속').toBe(true);
  const r = await fwdInFrame(page, s, 30);
  expect(r.why).toEqual([]);
  expect([r.wrapInFrame, r.first, r.hostPlace, r.wrapPick.pos]).toEqual([true, true, '', 'absolute']);
  near(r.box, s.box, '감싼 겉'); near(r.kids, s.kids, '자식 dy');
  expect(r.back.inFrame).toBe(true);
  near(r.back.at, [...r.moved, s.box[2]], '되돌림 자리');
  expect([r.back.childGap, r.back.kidIds, r.back.wraps, r.back.model]).toEqual(['40', s.kidIds, 0, s.model]);
  expect(s.errs).toEqual([]);
});

test('W14 stack 프레임(가운데) 안 그리드 + 밑 블럭 — 겉 같음 · 되돌림 align-self 그대로 · 그 프레임 안', async ({ page }) => {
  const s = await frameScene(page, 'stack');
  expect(s.inFrame).toBe(true);
  const r = await fwdInFrame(page, s, 0);
  expect(r.why).toEqual([]);
  expect([r.wrapInFrame, r.first, r.hostPlace, r.wrapPick.as]).toEqual([true, true, '', 'center']);
  near(r.box, s.box, '감싼 겉'); near(r.kids, s.kids, '자식 dy');
  expect([r.back.inFrame, r.back.pick, r.back.childGap, r.back.kidIds, r.back.wraps, r.back.model]).toEqual([true, s.pick, '40', s.kidIds, 0, s.model]);
  near(r.back.at, s.box.slice(0, 3), '되돌림 겉');
  expect(s.errs).toEqual([]);
});

test('W15 자유 → stack 단추(flex-shrink 0 · stackW) 안 그리드 + 밑 블럭 — 감싼 프레임이 stackW·flex-shrink · 되돌림 꼴 = 옛', async ({ page }) => {
  const s = await frameScene(page, 'free2stack');
  expect([s.inFrame, s.pick.fs, !!s.pick.sw], '[전제] stack 단추가 flex-shrink 0 · stackW').toEqual([true, '0', true]);
  const r = await fwdInFrame(page, s, 0);
  expect(r.why).toEqual([]);
  expect([r.wrapInFrame, r.first, r.hostPlace, r.wrapPick.fs, r.wrapPick.sw]).toEqual([true, true, '', '0', s.pick.sw]);
  near(r.box, s.box, '감싼 겉'); near(r.kids, s.kids, '자식 dy');
  expect([r.back.inFrame, r.back.pick, r.back.childGap, r.back.kidIds, r.back.wraps, r.back.model]).toEqual([true, s.pick, '40', s.kidIds, 0, s.model]);
  expect(s.errs).toEqual([]);
});

test('W16 [거절 그대로] 프레임 안 감싼 프레임 — 이름만 바꿈 · 배경 바꿈 = 되돌리기 거절 · DOM 무변', async ({ page }) => {
  const s = await frameScene(page, 'free');
  const r = await page.evaluate(({ id }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
    const W = f.host.parentElement, cv = document.getElementById('canvas'), out = [];
    for (const edit of [() => { W.dataset.layerName = '내 묶음'; }, () => { delete W.dataset.layerName; W.style.background = '#ff0000'; W.dataset.bg = '#ff0000'; }]) {
      edit(); const html = cv.innerHTML, b = window.gfConvertFrameToGrid(f.host);
      out.push({ ok: b.ok, wrap: (b.why || []).join(' ').includes('감싼 프레임'), same: cv.innerHTML === html });
    }
    return { out };
  }, { id: s.id });
  expect(r.conv).toBeUndefined();
  expect(r.out).toEqual([{ ok: false, wrap: true, same: true }, { ok: false, wrap: true, same: true }]);
  expect(s.errs).toEqual([]);
});
