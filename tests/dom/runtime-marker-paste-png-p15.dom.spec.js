/* runtime-marker-paste-png-p15.dom.spec.js — P1.5 ❶(태양 실측 261125 · 지디 GO): 런타임 표식이 «붙여넣기 사본»과 «PNG 내보내기 클론»에 새지 않는다.
 * 까닭: 복사가 살아 있는 DOM 을 담는다 → 마우스 아래 글 블럭의 지나감 표식(gd-hov-tbwrap · gd-hov-frame — P1.5 ㉮ 7b2196e0e)·gd-has-sel(ⓗ)이
 *   사본에 실리고, _hovSwap 은 자기가 단 요소만 벗기므로 사본은 영영 품는다 → 그 사본 행/글자 프레임 위에 마우스가 오면
 *   «.row.gd-hov-tbwrap:hover { outline:none }»(editor-blocks.css 2907·2908)이 글 블럭 위가 아닌데도 선다.
 *   PNG 클론(export-image.js prepareCloneForCapture)도 같은 표식을 싣는다(그림 영향은 hover 불가라 0 으로 보임 · 그래도 0 이어야).
 * 자: P1 붙여넣기 직후(동기)·마우스 치우고 두 프레임 뒤 사본에 지나감 표식 0 · 사본 행 위 hover 화면 = 원본 행 위 hover 화면(outline)
 *     P2 PNG 내보내기 순간 body 에 붙는 섹션 클론 outerHTML 에 지나감 표식·gd-has-sel 0
 * 명부 = 앱 window.runtimeMarkers(⛔손으로 다시 안 씀) 중 지나감 갈래 이름. 옛 코드(이 고침 전) 빨강. */
const { test, expect } = require('@playwright/test'); const { waitStableRect } = require('./_root-harness.js');   /* #39 멈춘 자리 자 */
const { SCENES, boot, build } = require('../measure/frame-grid-perf/_scene.js');
test.describe.configure({ timeout: 90000 });
const HOV = ['gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov-sec', 'gd-hov', 'frame-see-through'];
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  const errs = await boot(page);
  await build(page, SCENES.find((x) => x.key === 'S3'), 'new');
  const id = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'); const tb = h.children[0].querySelector('.text-block'); if (!tb.id) tb.id = 'rmSrc'; tb.scrollIntoView({ block: 'center' }); window.selectBlock(tb.id); return tb.id; });
  await frames(page);
  const r = await waitStableRect(page, `[id="${id}"]`).then((b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 }));
  await page.mouse.move(r.x, r.y, { steps: 4 }); await frames(page); await frames(page);
  return { errs, id };
}

test('P1 붙여넣기 사본 = 지나감 표식 0(직후·두 프레임 뒤) · 사본 행 hover 화면 = 원본 행 hover 화면', async ({ page }) => {
  const { errs, id } = await scene(page);
  const pre = await page.evaluate(({ id, HOV }) => { const tb = document.getElementById(id); const up = [tb.closest('.row'), tb.closest('.frame-block[data-text-frame]')].filter(Boolean); return up.flatMap((e) => [...e.classList].filter((c) => HOV.includes(c))); }, { id, HOV });
  expect(pre.length, '[전제] 원본 둘레에 지나감 표식이 산다(마우스가 글 블럭 위)').toBeGreaterThan(0);
  const got = await page.evaluate(({ HOV }) => {
    HOV = [...HOV, 'gd-has-sel'];   // 리뷰(261125): 검사 목록에 gd-has-sel 도
    const before = new Set([...document.querySelectorAll('#canvas *')]);
    /* 전제(리뷰 «원본만 봄» 구멍) — 표식이 «복사되는 하위 트리 안»인지: copySelected 가 읽는 outerHTML 을 잡는다 */
    const d = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML'); const read = [];
    Object.defineProperty(Element.prototype, 'outerHTML', { configurable: true, get() { const h = d.get.call(this); read.push(h); return h; }, set: d.set });
    try { window.copySelected(); } finally { Object.defineProperty(Element.prototype, 'outerHTML', d); }
    window.__rmCopied = [...new Set(read.flatMap((h) => HOV.filter((c) => new RegExp(`class="[^"]*(?<![\\w-])${c}(?![\\w-])`).test(h))))];
    window.pasteClipboard();
    const fresh = [...document.querySelectorAll('#canvas *')].filter((e) => !before.has(e));
    window.__rmFresh = fresh;
    return { n: fresh.length, copied: window.__rmCopied, hov: fresh.flatMap((e) => [...e.classList].filter((c) => HOV.includes(c))) };
  }, { HOV });
  expect(got.copied.length, `[전제] 복사되는 html 안에 표식 ${JSON.stringify(got.copied)}`).toBeGreaterThan(0);
  expect(got.n, '[전제] 사본이 섰다').toBeGreaterThan(0);
  expect(got.hov, '붙여넣기 직후 사본 = 지나감 표식 0').toEqual([]);
  await page.mouse.move(5, 5); await frames(page); await frames(page);
  // gd-has-sel 은 사본이 고름을 품으면(붙여넣기 KEEP) 앱 _hmApply 가 그 사본 프레임에 다시 다는 게 맞다 — 품은 고름 없이 선 것만 샘
  expect(await page.evaluate(({ HOV }) => window.__rmFresh.filter((e) => e.isConnected).flatMap((e) => [...e.classList].filter((c) => [...HOV, 'gd-has-sel'].includes(c) && !(c === 'gd-has-sel' && e.querySelector('.selected')))), { HOV }), '두 프레임 뒤 사본 = 0').toEqual([]);
  // 화면: 사본 글자 프레임(또는 행) 위 · 글 블럭 밖 자리에 마우스 → outline 은 원본 같은 자리 hover 와 같아야(옛 :has 뜻 = 글 블럭 hover 일 때만 끔)
  const probe = async (root) => page.evaluate(async (root) => {
    const tb = root === 'copy' ? window.__rmFresh.find((e) => e.classList?.contains('text-block') && e.isConnected) : document.getElementById('rmSrc');
    const host = tb?.closest('.frame-block[data-text-frame]') || tb?.closest('.row');
    if (!host) return null;
    const hr = host.getBoundingClientRect(), tr = tb.getBoundingClientRect();
    const pts = [[hr.left + 2, hr.top + 2], [hr.right - 2, hr.bottom - 2], [hr.left + 2, hr.bottom - 2], [hr.right - 2, hr.top + 2]];
    const p = pts.find(([x, y]) => !(x >= tr.left && x <= tr.right && y >= tr.top && y <= tr.bottom));
    return p ? { x: p[0], y: p[1], sel: host.id || '' } : { none: true };
  }, root);
  const outlineAt = async (pt, root) => { await page.mouse.move(pt.x, pt.y); await frames(page); return page.evaluate((root) => { const tb = root === 'copy' ? window.__rmFresh.find((e) => e.classList?.contains('text-block') && e.isConnected) : document.getElementById('rmSrc'); const host = tb.closest('.frame-block[data-text-frame]') || tb.closest('.row'); const cs = getComputedStyle(host); return { hover: host.matches(':hover'), outlineStyle: cs.outlineStyle }; }, root); };
  const pc = await probe('copy'), po = await probe('orig');
  if (pc && !pc.none && po && !po.none) {
    const oc = await outlineAt(pc, 'copy'), oo = await outlineAt(po, 'orig');
    console.log('[P1 hover 화면] 사본', JSON.stringify(oc), '· 원본', JSON.stringify(oo));
    expect(oc, '사본 글자 프레임 위(글 블럭 밖) hover 화면 = 원본 같은 자리').toEqual(oo);
  } else console.log('[P1 hover 화면] 글 블럭 밖 자리가 없는 꼴 — 화면 비교 건너뜀(표식 0 만 잼)', JSON.stringify({ pc, po }));
  expect(errs).toEqual([]);
});

test('P2 PNG 내보내기 클론 = 지나감 표식·gd-has-sel·고름(selected·multi-selected) 0', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await page.evaluate(async ({ HOV }) => {
    const srcSel = document.querySelectorAll('#canvas .section-block .selected, #canvas .section-block.selected').length;
    const srcSec = document.querySelector('#canvas .section-block'); const srcMarks = [...new Set([srcSec, ...srcSec.querySelectorAll('[class]')].flatMap((e) => [...e.classList].filter((c) => [...HOV, 'gd-has-sel'].includes(c))))];   // 리뷰: 지나감·gd-has-sel 전제   // 전제: 원본에 고름이 «있다» — 없으면 아래 selected 0 지킴 줄이 헛돈다
    const seen = []; const oA = Node.prototype.appendChild;
    Node.prototype.appendChild = function (n) { if (this === document.body && n && n.classList && n.classList.contains('section-block')) seen.push(n.outerHTML); return oA.call(this, n); };
    let err = null;   // 하네스엔 그림 읽기가 실패할 수 있다(Event) — 클론은 그 전에 body 에 붙으므로 잡은 클론으로 잰다
    try { await window.exportSection(document.querySelector('#canvas .section-block'), 'png', 860, { returnDataUrl: true }); } catch (e) { err = String(e && e.type || e); } finally { Node.prototype.appendChild = oA; }
    const names = [...HOV, 'gd-has-sel', 'selected', 'multi-selected'];   // 붙여넣기에선 남기는 고름 둘도 PNG 클론에선 벗겨져야(고름 표시가 그림에 나오면 안 됨 · 지디 261125)
    return { srcSel, srcMarks, clones: seen.length, err, leak: seen.flatMap((h) => names.filter((c) => new RegExp(`class="[^"]*\\b${c}\\b`).test(h))) };
  }, { HOV });
  expect(r.srcSel, '[전제] 원본 섹션에 selected 가 있다(지킴 줄이 헛돌지 않게)').toBeGreaterThan(0);
  expect(r.srcMarks, `[전제] 원본 섹션에 지나감 표식·gd-has-sel 이 산다 ${JSON.stringify(r.srcMarks)}`).toEqual(expect.arrayContaining(['gd-has-sel']));
  expect(r.srcMarks.some((c) => HOV.includes(c)), '[전제] 원본 섹션에 지나감 표식 하나 이상').toBe(true);
  expect(r.clones, '[전제] 클론을 잡았다').toBeGreaterThan(0);
  expect(r.leak, 'PNG 클론 = 지나감 표식·gd-has-sel 0').toEqual([]);
  expect(errs).toEqual([]);
});

/* P3 ❶ 다섯째 길(지디 261125 GO) — 칸 범위 복사(frame-grid.js frameGridCopyCells)는 칸 자식의 «살아 있는» outerHTML 을 담고
 *   붙이기(frameGridPasteCells)는 .selected 만 벗겼다 → 마우스가 칸 안 글 블럭 위일 때 복사하면 지나감 표식이 새 칸 사본에 남는다. */
test('P3 칸 범위 붙여넣기 사본 = 지나감 표식·gd-has-sel 0', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate(({ id, HOV }) => {
    const tb = document.getElementById(id); const host = document.querySelector('#canvas [data-layout="grid"]');
    const src = [...host.children].find((k) => k.contains(tb)); const dst = [...host.children].find((k) => k !== src);
    const names = [...HOV, 'gd-has-sel'];
    const marks = (root) => [...root.querySelectorAll('[class]')].flatMap((e) => [...e.classList].filter((c) => names.includes(c)));
    const pre = marks(src);
    window.deselectAll(); src.classList.add('selected'); window._activeFrame = src;
    const copied = window.frameGridCopyCells();
    window.deselectAll(); dst.classList.add('selected'); window._activeFrame = dst;
    const pasted = window.frameGridPasteCells();
    return { pre, copied, pasted, dstN: dst.querySelectorAll('*').length, leak: marks(dst) };
  }, { id, HOV });
  expect(r.pre.length, '[전제] 복사하는 칸 자식에 지나감 표식이 산다(마우스가 칸 안 글 블럭 위)').toBeGreaterThan(0);
  expect([r.copied, r.pasted], '[전제] 칸 범위 복사·붙여넣기가 돌았다').toEqual([true, true]);
  expect(r.dstN, '[전제] 새 칸에 사본이 섰다').toBeGreaterThan(0);
  expect(r.leak, '칸 범위 붙여넣기 사본 = 지나감 표식·gd-has-sel 0').toEqual([]);
  expect(errs).toEqual([]);
});

/* P4 ❶ 회귀(독립 리뷰 261125) — PNG 클론이 명부 통째를 벗겨 «그림에 쓰는 표식» gd-tg-host 도 빠졌다(32c8ba37b)
 *   → .gd-tg-host span[style*=background-color]{-webkit-text-fill-color:currentColor}(editor-blocks.css) 가 클론에서 안 먹어
 *   그라데이션 글자 + 부분 형광펜 span 의 형광펜 구간 글자가 PNG 에서 사라진다(채움 transparent · 다시 다는 감시는 #canvas-scaler 만 봄 · 클론은 body).
 *   자 = PNG 클론이 body 에 붙는 순간 span 의 computed -webkit-text-fill-color(= 그 클론이 찍히는 그림의 채움) */
test('P4 PNG 클론 = 그라데이션 글자 안 형광펜 span 글자 채움이 살아 있다(gd-tg-host 남김)', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate(async (id) => {
    const tb = document.getElementById(id); const ce = tb.querySelector('[contenteditable]') || tb.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label') || tb;
    ce.setAttribute('style', (ce.getAttribute('style') || '') + ';background-image:linear-gradient(90deg,#ff0000,#0000ff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;');
    ce.innerHTML = '앞글 <span id="rmHl" style="background-color: rgb(255, 255, 0); color: rgb(0, 0, 0);">형광펜</span> 뒷글';
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const live = { host: ce.classList.contains('gd-tg-host'), fill: getComputedStyle(document.getElementById('rmHl')).webkitTextFillColor };
    window.deselectAll();
    const seen = []; const oA = Node.prototype.appendChild;
    Node.prototype.appendChild = function (n) { const ret = oA.call(this, n); if (this === document.body && n && n.classList && n.classList.contains('section-block')) { const sp = n.querySelector('#rmHl') || [...n.querySelectorAll('span')].find((x) => x.textContent === '형광펜'); seen.push({ fill: sp ? getComputedStyle(sp).webkitTextFillColor : null, host: !!sp?.parentElement?.classList.contains('gd-tg-host') }); } return ret; };
    try { await window.exportSection(tb.closest('.section-block'), 'png', 860, { returnDataUrl: true }); } catch (_) { /* 하네스 그림 읽기 Event — 클론은 그 전에 붙는다(P2 와 같음) */ } finally { Node.prototype.appendChild = oA; }
    return { live, seen };
  }, id);
  expect(r.live, '[전제] 라이브 = 표식 서고 형광펜 글자 채움 = 글자색').toEqual({ host: true, fill: 'rgb(0, 0, 0)' });
  expect(r.seen.length, '[전제] 클론을 잡았다').toBeGreaterThan(0);
  expect(r.seen[0], 'PNG 클론 = 표식 남고 형광펜 글자 채움 = 글자색(transparent 아님)').toEqual({ fill: 'rgb(0, 0, 0)', host: true });
  expect(errs).toEqual([]);
});
