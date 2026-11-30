/* free-list-front.dom.spec.js — 0.9.14 306 LAYER-FREE-LIST-TOP-IS-FRONT-01(현빈 11505 Figma 레이어 꼴 · 지디 261201)
 * 자유 층(자유 프레임·그룹·섹션 직속 떠 있는 토막) 목록 = «위 줄 = 위에 그려짐(DOM 뒤)». 놓기 셈은 한 벌(freeDomRef): 선 바로 아래 줄의 «뒤» · 맨 아래 = DOM 맨 앞.
 * 흐름 프레임·섹션 흐름 줄은 DOM 차례 그대로(음성). asset-overlay 손 0.
 * 장면: 섹션 › 자유 P(A·B·C 겹침) · 그룹 G(g1·g2) · 흐름 K(k1·k2) · 흐름 글 TF·T2 · 떠 있는 글 X1·X2(DOM 차례)
 * F1 [양성] 줄 차례 = P [C,B,A] · G [g2,g1] · 떠 있는 [X2,X1] · K [k1,k2](음성 그대로) · F2 [양성] 맨 위 줄(C)이 정말 위에 그려짐(겹친 칸 실측)
 * F3 [양성] A → B 줄 위 띠 = 보이는 [C,A,B] · DOM [B,A,C] · F4 [양성] 밖 TF → B 줄 위 띠 = 보이는 [C,TF,B,A] · DOM [A,B,TF,C]
 * F5 [양성] 그룹(174) TF → g1 줄 위 띠 = DOM [g1,TF,g2] · F6 [양성] 여럿(TF·T2 ⌘) → g1 줄 위 띠 = 보이는 [g2,TF,T2,g1] · DOM [g1,T2,TF,g2]
 * F7 [양성] 떠 있는 X1 → X2 줄 위 띠 = 보이는 [X1,X2] · DOM X2,X1 · F8 [양성] 경계 — 떠 있는 X1 을 흐름 줄(TF 위) 자리에 = 떠 있는 채 맨 위(DOM 맨 뒤)
 * F9 [양성] ⌘[ (맨 위 C) = DOM [A,C,B] · 줄 [B,C,A](한 칸 아래로) · F10 [음성] 흐름 K: k2 → k1 줄 위 띠 = DOM [k2,k1] */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const kid = (id, x, y, bg) => `<div class="frame-block" id="${id}" data-offset-x="${x}" data-offset-y="${y}" style="position:absolute;left:${x}px;top:${y}px;width:200px;height:150px;background:${bg}"></div>`;
    const fk = (id) => `<div class="frame-block" id="${id}" style="width:300px;height:40px;background:#cde"></div>`;
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="inA">
      <div class="gap-block" id="g0" data-type="gap" style="height:40px"></div>
      <div class="frame-block" id="P" data-free-layout="true" style="width:860px;height:320px;position:relative;background:#eee">${kid('A', 20, 20, '#0a0')}${kid('B', 120, 80, '#c00')}${kid('C', 220, 40, '#00c')}</div>
      <div class="frame-block" id="G" data-group="true" data-free-layout="true" style="width:400px;height:160px;position:relative">${kid('g1', 0, 0, '#aa0')}${kid('g2', 100, 10, '#0aa')}</div>
      <div class="frame-block" id="K" style="width:600px;background:#ffe">${fk('k1')}${fk('k2')}</div>
      <div class="gap-block" id="gEnd" data-type="gap" style="height:40px"></div></div></div>`);
    const sec = document.getElementById('sA');
    const text = (label, id) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: label }); const k = [...sec.querySelectorAll('.text-block')].find((q) => !b.has(q)); const w = k.closest('.frame-block[data-text-frame]') || k; w.id = id; return w; };
    text('옮길 글', 'TF'); text('둘째 글', 'T2');
    for (const id of ['X1', 'X2']) { const w = text('떠 ' + id, id); window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(w) || w); }
    window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  });
  await mark(page);
  return errs;
}
const IDS = ['A', 'B', 'C', 'g1', 'g2', 'k1', 'k2', 'TF', 'T2', 'X1', 'X2'];
const mark = (page) => page.evaluate((IDS) => {
  window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  const all = [...document.querySelectorAll('#layer-panel-body *')];
  const posOf = (id) => { const e = document.getElementById(id); return (window.OverlayFloat?.posElOf?.(e)) || e; };
  const rowOf = (id) => { const t = posOf(id); return all.find((el) => el._dragTarget === t && el.getAttribute('draggable') === 'true') || all.find((el) => el._dragTarget === t); };
  document.querySelectorAll('[data-lt]').forEach((e) => e.removeAttribute('data-lt'));
  for (const id of IDS) rowOf(id)?.setAttribute('data-lt', 'row-' + id);
}, IDS);
const L = (k) => `#layer-panel-body [data-lt="${k}"]`;
const dom = (page, id) => page.evaluate((id) => [...document.getElementById(id).children].map((e) => e.id).filter(Boolean), id);
const floats = (page) => page.evaluate(() => [...document.getElementById('sA').children].filter((c) => c.id && c.id !== 'inA' && [...c.classList].some((n) => n.endsWith('-block'))).map((c) => c.id));
/* 줄 차례 — 그 그릇(id)의 직계 대상을 가진 줄을 패널 차례대로 */
const rows = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return [...document.querySelectorAll('#layer-panel-body [data-lt]')].map((r) => r.getAttribute('data-lt').slice(4)).filter((id) => { const e = document.getElementById(id); const p = (window.OverlayFloat?.posElOf?.(e)) || e; return p.parentElement === h; }); }, host);
const drop = async (page, src, dst, y = 2) => { await page.locator(L(src)).dragTo(page.locator(L(dst)), { targetPosition: { x: 30, y } }); await raf(page); await mark(page); };
const topAt = (page, a, b) => page.evaluate(([a, b]) => {
  const st = document.createElement('style'); st.textContent = '#P > * { pointer-events: auto !important; }'; document.head.appendChild(st);
  const ra = document.getElementById(a).getBoundingClientRect(), rb = document.getElementById(b).getBoundingClientRect();
  const x = (Math.max(ra.left, rb.left) + Math.min(ra.right, rb.right)) / 2, y = (Math.max(ra.top, rb.top) + Math.min(ra.bottom, rb.bottom)) / 2;
  const hit = document.elementsFromPoint(x, y).find((e) => e.id === a || e.id === b)?.id || null; st.remove(); return hit;
}, [a, b]);

test('F1 [양성] 자유 층 줄 = 위가 DOM 뒤 · 흐름 K 는 그대로', async ({ page }) => {
  const errs = await setup(page);
  expect(await dom(page, 'P'), '[전제] DOM').toEqual(['A', 'B', 'C']);
  expect(await rows(page, 'P'), '★자유 프레임').toEqual(['C', 'B', 'A']);
  expect(await rows(page, 'G'), '★그룹').toEqual(['g2', 'g1']);
  expect(await rows(page, 'sA'), '★섹션 떠 있는 토막').toEqual(['X2', 'X1']);
  expect(await rows(page, 'K'), '[음성] 흐름 프레임 그대로').toEqual(['k1', 'k2']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 [양성] 맨 위 줄(C)이 정말 위에 그려짐', async ({ page }) => {
  await setup(page);
  expect((await rows(page, 'P'))[0]).toBe('C');
  expect(await topAt(page, 'C', 'B'), '★겹친 칸 = C').toBe('C');
});

test('F3 [양성] A → B 줄 위 띠 = 보이는 [C,A,B] · DOM [B,A,C]', async ({ page }) => {
  await setup(page);
  await drop(page, 'row-A', 'row-B');
  expect(await dom(page, 'P')).toEqual(['B', 'A', 'C']);
  expect(await rows(page, 'P')).toEqual(['C', 'A', 'B']);
});

test('F4 [양성] 밖 TF → B 줄 위 띠 = 보이는 [C,TF,B,A] · DOM [A,B,TF,C]', async ({ page }) => {
  await setup(page);
  await drop(page, 'row-TF', 'row-B');
  expect(await dom(page, 'P')).toEqual(['A', 'B', 'TF', 'C']);
  expect(await rows(page, 'P')).toEqual(['C', 'TF', 'B', 'A']);
});

test('F5 [양성] 그룹(174) TF → g1 줄 위 띠 = DOM [g1,TF,g2]', async ({ page }) => {
  await setup(page);
  await drop(page, 'row-TF', 'row-g1');
  expect(await dom(page, 'G')).toEqual(['g1', 'TF', 'g2']);
  expect(await rows(page, 'G')).toEqual(['g2', 'TF', 'g1']);
});

test('F6 [양성] 여럿(TF·T2) → g1 줄 위 띠 = 보이던 차례 지킴 [g2,TF,T2,g1]', async ({ page }) => {
  await setup(page);
  await page.locator(L('row-TF')).click({ position: { x: 30, y: 6 } }); await raf(page);
  await page.keyboard.down('Meta'); await page.locator(L('row-T2')).click({ position: { x: 30, y: 6 } }); await page.keyboard.up('Meta'); await raf(page);
  expect(await page.evaluate(() => ['TF', 'T2'].every((id) => document.getElementById(id).querySelector('.text-block')?.classList.contains('selected') || document.getElementById(id).classList.contains('selected'))), '[전제] 둘 골림').toBe(true);
  await drop(page, 'row-TF', 'row-g1');
  expect(await dom(page, 'G')).toEqual(['g1', 'T2', 'TF', 'g2']);
  expect(await rows(page, 'G')).toEqual(['g2', 'TF', 'T2', 'g1']);
});

test('F7 [양성] 떠 있는 X1 → X2 줄 위 띠 = 보이는 [X1,X2] · DOM X2,X1', async ({ page }) => {
  await setup(page);
  await drop(page, 'row-X1', 'row-X2');
  expect(await floats(page)).toEqual(['X2', 'X1']);
  expect(await rows(page, 'sA')).toEqual(['X1', 'X2']);
});

test('F8 [양성] 경계 — 떠 있는 X1 을 흐름 줄(TF 위) 자리에 = 떠 있는 채 맨 위', async ({ page }) => {
  await setup(page);
  await drop(page, 'row-X1', 'row-TF');
  expect(await page.evaluate(() => document.getElementById('X1').parentElement.id), '떠 있는 채(섹션 직속)').toBe('sA');
  expect(await floats(page), '★맨 위 = DOM 맨 뒤').toEqual(['X2', 'X1']);
});

test('F9 [양성] ⌘[ (맨 위 C) = DOM [A,C,B] · 줄 한 칸 아래로 [B,C,A]', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => { window.deselectAll(); const c = document.getElementById('C'); window.restoreFrameSelectionFor?.(c); c.classList.add('selected'); });
  await page.keyboard.press('Meta+BracketLeft'); await raf(page); await mark(page);
  expect(await dom(page, 'P')).toEqual(['A', 'C', 'B']);
  expect(await rows(page, 'P')).toEqual(['B', 'C', 'A']);
});

test('F10 [음성] 흐름 K: k2 → k1 줄 위 띠 = DOM [k2,k1](옛 그대로)', async ({ page }) => {
  await setup(page);
  await drop(page, 'row-k2', 'row-k1');
  expect(await dom(page, 'K')).toEqual(['k2', 'k1']);
  expect(await rows(page, 'K')).toEqual(['k2', 'k1']);
});
