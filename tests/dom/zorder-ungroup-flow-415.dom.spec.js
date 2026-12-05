/* zorder-ungroup-flow-415.dom.spec.js — 415 ZORDER-UNGROUP-FLOW-LAYER-01(371 리뷰 r3 F4 · ~/.gd-work/reviews/371-zlayer-r3-261204.md)
 *   병: 섹션 직속 흐름 ⌘G 그룹 G 를 ⌘] 로 떠 있는 S1 위에 올린 뒤 ⌘⇧G 로 풀면, 흐름으로 돌아온 자식이 G 의 층(data-z-layer)을 못 받아 S1 아래로 꺼진다.
 *   판정(Figma — 푼 자식은 그룹의 z 자리 그대로): 흐름으로 다시 태어난 자식 단위마다 G 의 닻을 잇는다.
 *   장면 = 371 과 같은 꼴: 흐름 A T C(T 높이 200) · 떠 있는 S1(T 왼 0~200) · S2(T 100~300) · P = T∩S1∩S2 · Q = T∩S1.
 *   U1 ★올린 G(A+T) 풀기 → T 는 S1 위 · S2 아래 그대로 · 푼 단위 둘 다 닻 = S1
 *   U2 [음성] 안 올린 흐름 그룹 풀기 → 층 키·칸 값 0(옛 문서 꼴 그대로)
 *   U3 [양성] ⌘Z = 풀기 전(올린 G) 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sZ'; window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    const add = (fn, tag) => { const before = new Set(inner.children); window.deselectAll(); window.selectSection(sec); fn(); const u = [...inner.children].find((x) => !before.has(x)); u.dataset.probe = tag; return u; };
    ['A', 'T', 'C'].forEach((t) => add(() => window.addTextBlock('body'), t));
    const tb = inner.querySelector('[data-probe="T"] .text-block'); tb.dataset.probe = 'T'; tb.style.height = '200px'; tb.style.background = 'rgb(255, 0, 0)';   // 묶기·풀기에 줄이 바뀌어도 블럭이 probe 를 든다
    inner.querySelector('[data-probe="A"] .text-block').dataset.probe = 'A';
    const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    const s = sec.getBoundingClientRect(), t = tb.getBoundingClientRect(), k = s.width / sec.offsetWidth;
    const tx = Math.round((t.left - s.left) / k), ty = Math.round((t.top - s.top) / k);
    const mk = (tag, x, y, color) => { const u = add(() => window.addShapeBlock('rectangle'), tag); m.enterFloat(u);
      u.style.width = '200px'; u.style.height = '200px'; u.dataset.width = '200'; u.dataset.height = '200';
      u.querySelectorAll('.shape-block, svg, rect, path').forEach((e) => { e.style.background = color; e.setAttribute?.('fill', color); });
      m._applyOverlayPos(u, x, y); return u; };
    mk('S1', tx, ty, 'rgb(0, 0, 255)'); mk('S2', tx + 100, ty, 'rgb(0, 160, 0)');
    window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  return errs;
}
const topAt = (page) => page.evaluate(() => {
  const t = document.querySelector('#sZ .text-block[data-probe="T"]').getBoundingClientRect(), k = document.getElementById('sZ').getBoundingClientRect().width / document.getElementById('sZ').offsetWidth;
  const at = (dx) => { const e = document.elementFromPoint(t.left + dx * k, t.top + 100 * k); return e?.closest('[data-probe]')?.dataset.probe || null; };
  return { P: at(150), Q: at(50) };
});
/* A·T 를 흐름 ⌘G — 돌려줌 = 그룹이 섹션 본문 직속인가 */
const groupAT = (page) => page.evaluate(() => {
  window.deselectAll(); ['A', 'T'].forEach((p) => document.querySelector(`#sZ .text-block[data-probe="${p}"]`).classList.add('selected'));
  window.wrapSelectedBlocksInFrame({ asGroup: true });
  const G = document.querySelector('#sZ .frame-block[data-group="true"]'); G.id ||= 'gAT'; G.dataset.probe = 'G'; window.deselectAll();   // 진입 안 한 프레임 자식은 pointer-events:none(editor-blocks.css «미선택 상태: 자식 pointer-events 차단») ⇒ 그룹이 있는 동안 그 자리 hit = 그룹 틀
  return { inner: G.parentElement.matches('.section-block > .section-inner'), id: G.id };
});
const raiseG = async (page) => {
  await page.evaluate(() => { const G = document.querySelector('#sZ .frame-block[data-group="true"]'); window.deselectAll(); G.classList.add('selected'); G.closest('.section-block').classList.add('selected'); });
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
};
const ungroup = async (page) => { await page.evaluate(() => { window.ungroupBlock(document.querySelector('#sZ .frame-block[data-group="true"]')); window.pushHistory('다음 일'); }); await raf(page); };
const keys = (page) => page.evaluate(() => {
  const s1 = document.querySelector('#sZ > [data-probe="S1"]');
  return { lifted: [...document.querySelectorAll('#sZ > .section-inner > [data-z-layer]')].map((u) => (u.dataset.zLayer === s1.id ? 'S1' : u.dataset.zLayer) + ':' + (u.querySelector('[data-probe]')?.dataset.probe || u.dataset.probe)).sort(),
    flz: /--flz/.test(document.getElementById('sZ').innerHTML), ovz: /--ovz/.test(document.getElementById('sZ').innerHTML) };
});

test('U1 ★올린 흐름 그룹을 ⌘⇧G 로 풀면 자식이 그 층 그대로(S1 위 · S2 아래)', async ({ page }) => {
  const errs = await scene(page);
  expect(await groupAT(page), '[전제] 흐름 그룹이 섹션 본문 직속').toMatchObject({ inner: true });
  expect(await topAt(page), '[전제] 처음엔 떠 있는 것이 위').toEqual({ P: 'S2', Q: 'S1' });
  await raiseG(page);
  expect(await topAt(page), '[전제] ⌘] 한 번 = 그룹(G 틀)이 S1 위 · S2 아래').toEqual({ P: 'S2', Q: 'G' });
  await ungroup(page);
  expect(await page.evaluate(() => !!document.querySelector('#sZ .frame-block[data-group="true"]')), '[전제] 풀렸다').toBe(false);
  expect(await topAt(page), '★풀자 자식이 S1 아래로 꺼졌다').toEqual({ P: 'S2', Q: 'T' });
  expect((await keys(page)).lifted, '★푼 흐름 단위가 그룹의 닻(S1)을 못 이었다').toEqual(['S1:A', 'S1:T']);
  expect(errs).toEqual([]);
});

test('U2 [음성] 안 올린 흐름 그룹 풀기 — 층 키·칸 값 0(옛 문서 꼴)', async ({ page }) => {
  await scene(page);
  await groupAT(page);
  await ungroup(page);
  expect(await keys(page), '★안 올린 그룹을 풀었는데 층 값이 생겼다').toEqual({ lifted: [], flz: false, ovz: false });
  expect(await topAt(page)).toEqual({ P: 'S2', Q: 'S1' });
});

test('U3 [양성] 올린 그룹 풀기 뒤 ⌘Z = 올린 그룹 그대로', async ({ page }) => {
  await scene(page);
  await groupAT(page); await raiseG(page);
  await page.evaluate(() => { window.ungroupBlock(document.querySelector('#sZ .frame-block[data-group="true"]')); window.deselectAll(); });
  await page.keyboard.press('Meta+z'); await raf(page);
  expect(await page.evaluate(() => !!document.querySelector('#sZ .section-inner > .frame-block[data-group="true"][data-z-layer]')), '★⌘Z 가 올린 그룹을 못 되살렸다').toBe(true);
  expect(await topAt(page), '★⌘Z 뒤 올린 그룹이 S1 위가 아니다').toEqual({ P: 'S2', Q: 'G' });
});
