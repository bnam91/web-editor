/* runtime-marker-paste-png-p15.dom.spec.js — P1.5 ❶(태양 실측 261125 · 지디 GO): 런타임 표식이 «붙여넣기 사본»과 «PNG 내보내기 클론»에 새지 않는다.
 * 까닭: 복사가 살아 있는 DOM 을 담는다 → 마우스 아래 글 블럭의 지나감 표식(gd-hov-tbwrap · gd-hov-frame — P1.5 ㉮ 7b2196e0e)·gd-has-sel(ⓗ)이
 *   사본에 실리고, _hovSwap 은 자기가 단 요소만 벗기므로 사본은 영영 품는다 → 그 사본 행/글자 프레임 위에 마우스가 오면
 *   «.row.gd-hov-tbwrap:hover { outline:none }»(editor-blocks.css 2907·2908)이 글 블럭 위가 아닌데도 선다.
 *   PNG 클론(export-image.js prepareCloneForCapture)도 같은 표식을 싣는다(그림 영향은 hover 불가라 0 으로 보임 · 그래도 0 이어야).
 * 자: P1 붙여넣기 직후(동기)·마우스 치우고 두 프레임 뒤 사본에 지나감 표식 0 · 사본 행 위 hover 화면 = 원본 행 위 hover 화면(outline)
 *     P2 PNG 내보내기 순간 body 에 붙는 섹션 클론 outerHTML 에 지나감 표식·gd-has-sel 0
 * 명부 = 앱 window.runtimeMarkers(⛔손으로 다시 안 씀) 중 지나감 갈래 이름. 옛 코드(이 고침 전) 빨강. */
const { test, expect } = require('@playwright/test');
const { SCENES, boot, build } = require('../measure/frame-grid-perf/_scene.js');
test.describe.configure({ timeout: 90000 });
const HOV = ['gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov-sec', 'gd-hov', 'frame-see-through'];
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  const errs = await boot(page);
  await build(page, SCENES.find((x) => x.key === 'S3'), 'new');
  const id = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'); const tb = h.children[0].querySelector('.text-block'); if (!tb.id) tb.id = 'rmSrc'; tb.scrollIntoView({ block: 'center' }); window.selectBlock(tb.id); return tb.id; });
  await frames(page);
  const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);
  await page.mouse.move(r.x, r.y, { steps: 4 }); await frames(page); await frames(page);
  return { errs, id };
}

test('P1 붙여넣기 사본 = 지나감 표식 0(직후·두 프레임 뒤) · 사본 행 hover 화면 = 원본 행 hover 화면', async ({ page }) => {
  const { errs, id } = await scene(page);
  const pre = await page.evaluate(({ id, HOV }) => { const tb = document.getElementById(id); const up = [tb.closest('.row'), tb.closest('.frame-block[data-text-frame]')].filter(Boolean); return up.flatMap((e) => [...e.classList].filter((c) => HOV.includes(c))); }, { id, HOV });
  expect(pre.length, '[전제] 원본 둘레에 지나감 표식이 산다(마우스가 글 블럭 위)').toBeGreaterThan(0);
  const got = await page.evaluate(({ HOV }) => {
    const before = new Set([...document.querySelectorAll('#canvas *')]);
    window.copySelected(); window.pasteClipboard();
    const fresh = [...document.querySelectorAll('#canvas *')].filter((e) => !before.has(e));
    window.__rmFresh = fresh;
    return { n: fresh.length, hov: fresh.flatMap((e) => [...e.classList].filter((c) => HOV.includes(c))) };
  }, { HOV });
  expect(got.n, '[전제] 사본이 섰다').toBeGreaterThan(0);
  expect(got.hov, '붙여넣기 직후 사본 = 지나감 표식 0').toEqual([]);
  await page.mouse.move(5, 5); await frames(page); await frames(page);
  expect(await page.evaluate(({ HOV }) => window.__rmFresh.filter((e) => e.isConnected).flatMap((e) => [...e.classList].filter((c) => HOV.includes(c))), { HOV }), '두 프레임 뒤 사본 = 0').toEqual([]);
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
    const srcSel = document.querySelectorAll('#canvas .section-block .selected, #canvas .section-block.selected').length;   // 전제: 원본에 고름이 «있다» — 없으면 아래 selected 0 지킴 줄이 헛돈다
    const seen = []; const oA = Node.prototype.appendChild;
    Node.prototype.appendChild = function (n) { if (this === document.body && n && n.classList && n.classList.contains('section-block')) seen.push(n.outerHTML); return oA.call(this, n); };
    let err = null;   // 하네스엔 그림 읽기가 실패할 수 있다(Event) — 클론은 그 전에 body 에 붙으므로 잡은 클론으로 잰다
    try { await window.exportSection(document.querySelector('#canvas .section-block'), 'png', 860, { returnDataUrl: true }); } catch (e) { err = String(e && e.type || e); } finally { Node.prototype.appendChild = oA; }
    const names = [...HOV, 'gd-has-sel', 'selected', 'multi-selected'];   // 붙여넣기에선 남기는 고름 둘도 PNG 클론에선 벗겨져야(고름 표시가 그림에 나오면 안 됨 · 지디 261125)
    return { srcSel, clones: seen.length, err, leak: seen.flatMap((h) => names.filter((c) => new RegExp(`class="[^"]*\\b${c}\\b`).test(h))) };
  }, { HOV });
  expect(r.srcSel, '[전제] 원본 섹션에 selected 가 있다(지킴 줄이 헛돌지 않게)').toBeGreaterThan(0);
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
