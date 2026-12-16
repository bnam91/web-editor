/* rp-359-layer-multi-reorder-f5.dom.spec.js — #359 LAYER-MULTI-REORDER-DRAG-01 빨 먼저(f5 시험 손 · train 92db56ce2 위 · 앱 0 · 탑 261217 · 고칠 손 jihye-탑-h)
 *   원문: 레이어 패널 같은 부모 안 여럿(⌘ 고름)을 한 줄 끌어 옮기면 고른 것 «다» 옮겨져야(Figma · 고른 것끼리 차례 그대로) — 지금 끈 줄 하나만
 *   근거 = f4 탐침 hub t25-r2-probe-f4.log v4·v5 (장면·도움 = f4-261215/tb/t25/probe.js 그대로 베낌 · 자유 프레임 P 안 A·B·C·D · 레이어 = 위가 앞 = DOM 거꾸로)
 *   ★규칙(지디 #359 ⓑ 261217): 고른 것끼리 «원래 쌓임 차례(z)» 지킴 · 패널 = 그 쌓임의 보기(위가 앞 = DOM 거꾸로) ⇒ DOM·패널 둘 다 단언(서로 뒤집힌 같은 말)
 *     처음 DOM A,B,C,D(아래→위) = 패널 D,C,B,A · 고른 것 차례는 원래 쌓임대로(A 가 C 아래 · A 가 B 아래)
 *   ★V4 A·C 고름 → A 줄을 D 줄 위로 = DOM B,D,A,C · 패널 C,A,D,B · 지금 DOM B,C,D,A(A 만)
 *   ★V5 A·B 고름 → A 줄을 C 줄 위로 = DOM C,A,B,D · 패널 D,B,A,C · 지금 DOM B,C,A,D(A 만)
 *   (v1 기대 A,C,D,B · D,A,B,C 는 «끈 줄 먼저» 로 적어 고른 둘의 원래 쌓임을 뒤집었음 — f5 갈음 · 지디 판)
 *   [대조] A 하나만 → D 줄 위 = 레이어 A,D,C,B(지금도 초 · 자가 산다) · ⌘Z 한 칸(이력 «레이어 차례 바꾸기» 하나)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const kid = (id, x, y, bg) => `<div class="frame-block" id="${id}" data-offset-x="${x}" data-offset-y="${y}" style="position:absolute;left:${x}px;top:${y}px;width:200px;height:150px;background:${bg}"></div>`;
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="inA">
      <div class="gap-block" id="g0" data-type="gap" style="height:40px"></div>
      <div class="frame-block" id="P" data-free-layout="true" style="width:860px;height:320px;position:relative;background:#eee">${kid('A', 20, 20, '#0a0')}${kid('B', 120, 80, '#c00')}${kid('C', 220, 40, '#00c')}</div>
      <div class="gap-block" id="gEnd" data-type="gap" style="height:40px"></div></div></div>`);
    const sec = document.getElementById('sA');
    for (const [id, txt] of [['TF', '옮길 글 하나'], ['TG', '옮길 글 둘']]) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addTextBlock('body', { content: txt }); const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.closest('.frame-block[data-text-frame]').id = id; }
    window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  });
  await mark(page);
  return errs;
}
const mark = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#layer-panel-body *')];
  const rowOf = (id) => all.find((el) => el._dragTarget?.id === id && el.getAttribute('draggable') === 'true') || all.find((el) => el._dragTarget?.id === id);
  document.querySelectorAll('[data-lt]').forEach((e) => e.removeAttribute('data-lt'));
  for (const id of ['A', 'B', 'C', 'D', 'TF', 'TG']) rowOf(id)?.setAttribute('data-lt', 'row-' + id);
});
const L = (k) => `#layer-panel-body [data-lt="${k}"]`;
const parents = (page) => page.evaluate(() => ({ TF: document.getElementById('TF')?.parentElement?.id || document.getElementById('TF')?.parentElement?.className?.split(' ')[0], TG: document.getElementById('TG')?.parentElement?.id || document.getElementById('TG')?.parentElement?.className?.split(' ')[0] }));
const pRows = (page) => page.evaluate(() => { const P = document.getElementById('P'); const all = [...document.querySelectorAll('#layer-panel-body *')].filter((el) => el.getAttribute('draggable') === 'true' && el._dragTarget && el._dragTarget.parentElement === P && el.offsetParent);
  return [...new Map(all.map((el) => [el._dragTarget.id, el.getBoundingClientRect().top])).entries()].sort((a, b) => a[1] - b[1]).map(([id]) => id); });
const expand = (page) => page.evaluate(() => { window.buildLayerPanel?.(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); });


async function scene(page) {
  const errs = await setup(page);
  await page.evaluate(() => { const P = document.getElementById('P'); P.insertAdjacentHTML('beforeend', '<div class="frame-block" id="D" data-offset-x="320" data-offset-y="60" style="position:absolute;left:320px;top:60px;width:200px;height:150px;background:#c0c"></div>'); window.rebindAll(); window.deselectAll(); window.clearHistory?.(); });
  await expand(page); await raf(page); await mark(page);
  return errs;
}
async function pick(page, ids) {
  await page.locator(L('row-' + ids[0])).click(); await raf(page);
  for (const id of ids.slice(1)) { await page.keyboard.down('Meta'); await page.locator(L('row-' + id)).click(); await page.keyboard.up('Meta'); await raf(page); }
  await mark(page);
  const sel = await page.evaluate((ids) => ids.filter((i) => document.getElementById(i).classList.contains('selected')), ids);
  expect(sel, `[전제] 레이어 ⌘누름으로 ${ids} 고름`).toEqual(ids);
}
async function dragAbove(page, from, to) {
  await page.evaluate(() => { window.__lbl = []; const o = window.pushHistory; window.pushHistory = function (l) { window.__lbl.push(String(l)); return o.apply(this, arguments); }; });
  await page.locator(L('row-' + from)).dragTo(page.locator(L('row-' + to)), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  await expand(page); await raf(page);
  return { rows: (await pRows(page)).join(','), dom: await page.evaluate(() => [...document.getElementById('P').children].map((e) => e.id).join(',')), lbl: await page.evaluate(() => window.__lbl) };
}
for (const [nm, ids, from, to, want, wantDom] of [['V4 A·C → A 를 D 위', ['A', 'C'], 'A', 'D', 'C,A,D,B', 'B,D,A,C'], ['V5 A·B → A 를 C 위', ['A', 'B'], 'A', 'C', 'D,B,A,C', 'C,A,B,D']]) {
  test(`#359 ★${nm} = 고른 둘 다 옮김(원래 쌓임 차례 지킴) · DOM ${wantDom} · 패널 ${want}`, async ({ page }) => {
    const errs = await scene(page);
    expect((await pRows(page)).join(','), '[전제] 처음 레이어 D,C,B,A').toBe('D,C,B,A');
    await pick(page, ids);
    const r = await dragAbove(page, from, to);
    expect.soft(r.dom, `★${nm} DOM 차례(아래→위) = 원래 쌓임 지킴`).toBe(wantDom);
    expect.soft(r.rows, `★${nm} 패널 차례(위→아래 = DOM 거꾸로 · 이력 ${JSON.stringify(r.lbl)})`).toBe(want);
    expect.soft(r.rows.split(',').reverse().join(','), '[자] 패널 = DOM 거꾸로(보기 자 같은 말)').toBe(r.dom);
    expect.soft(r.lbl.length, '★이력 한 칸').toBe(1);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
test('#359 [대조] A 하나만 → D 줄 위 = 레이어 A,D,C,B', async ({ page }) => {
  const errs = await scene(page);
  await pick(page, ['A']);
  const r = await dragAbove(page, 'A', 'D');
  expect([r.dom, r.rows], '[대조] 하나 끌기 = DOM B,C,D,A · 패널 A,D,C,B').toEqual(['B,C,D,A', 'A,D,C,B']);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
