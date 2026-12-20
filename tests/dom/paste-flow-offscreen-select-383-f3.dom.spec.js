/* paste-flow-offscreen-select-383-f3 — #383 PASTE-FLOW-OFFSCREEN-NOT-SELECTED-01(갈래 A · 잠정 0.9.16 후보 · 탑 판 261219 «train 에서 보통 블럭 복사·붙이기로» · 빨 손 f3 · 고칠 손 f9 · 앱 0 · 바탕 train 21e3e2f82 · 근거 미카사 mikasa/r253b-005ec0cfd QA-r253b(칸 길 = 갈래 B 따로))
 *   원문(미카사 실앱): 섹션 고른 채 붙이기 = 붙은 것이 섹션 흐름 끝쪽(화면 밖 · top 2944 · 화면 44~900)에 들어가고 고름도 안 옮겨 감 · Figma = 붙인 것 고름 + 보이게 굴림
 *   장면: 긴 섹션(맨 위 글 T1 + 키 큰 갭 넷 600 = 흐름 끝이 화면 밖) · T1 고름 → 앱 copySelected → 그 섹션 고름 → 앱 pasteClipboard(진짜 ⌘V 0)
 *   P1 [빨] 붙인 새 글 블럭 = 캔버스 보이는 자리 안(일부라도) · P2 [빨] 골라짐(.selected · 패널 머리 .prop-block-id[data-copy-id] = 새 id 또는 그 글 틀 id · #383 P2 자 결함 고침: 옛 #rp-block-id-badge = DOM 에 없는 요소(grid-block.js 주석 · 실측 2026-10-07))
 *   PC [지킴] 짧은 섹션(갭 0 · 붙일 자리 화면 안) = 같은 붙이기에 캔버스 스크롤 0(이미 보이면 안 굴림)
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function run(page, gaps) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async (gaps) => {
    window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...c.querySelectorAll('.text-block')].find((e) => !before.has(e));
    (t.querySelector('[contenteditable]') || t).textContent = '붙일 글';
    const inner = sec.querySelector('.section-inner');
    for (let i = 0; i < gaps; i++) inner.insertAdjacentHTML('beforeend', '<div class="gap-block" data-type="gap" style="height:600px"></div>');
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    t.scrollIntoView({ block: 'start', behavior: 'instant' });
    window.__383 = { sec: sec.id, t: t.id, texts: [...c.querySelectorAll('.text-block')].map((e) => e.id) };
  }, gaps);
  await f2(page);
  const r = await page.evaluate(() => {
    const wrap = document.getElementById('canvas-wrap');
    window.deselectAll(); window.selectBlock(window.__383.t); window.copySelected();
    window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById(window.__383.sec));
    const s0 = wrap.scrollTop;
    /* 진단(#383 P1 흔들림 가름 · 단언 무변): 붙이기 뒤 rAF 마다 [차례, 굴림 px, 새 글 top] 12 칸 */
    const known = new Set(window.__383.texts); window.__383s = []; let f = 0;
    const FRAMES = 12;   // rAF «칸 수»(화면 px 문턱 아님 · census Z3 가 같은 줄 rect 옆 숫자 견줌으로 잡아 상수로 뺌)
    const tick = () => { const nw = [...document.querySelectorAll('#canvas .text-block')].find((e) => !known.has(e.id)); window.__383s.push([f, Math.round(wrap.scrollTop - s0), nw ? Math.round(nw.getBoundingClientRect().top) : null]); if (++f < FRAMES) requestAnimationFrame(tick); };
    window.pasteClipboard(); tick();
    return { s0 };
  });
  await f2(page); await f2(page);
  const out = await page.evaluate((s0) => {
    const wrap = document.getElementById('canvas-wrap'), wr = wrap.getBoundingClientRect();
    const nw = [...document.querySelectorAll('#canvas .text-block')].filter((e) => !window.__383.texts.includes(e.id));
    const t = nw[0], fr = t?.getBoundingClientRect(), tf = t?.closest('.frame-block[data-text-frame]');
    const bEl = document.querySelector('#panel-right .prop-block-id[data-copy-id]'), hasBadge = !!bEl, badge = bEl?.getAttribute('data-copy-id') || '';   // #383 P2 자 결함 — 없는 #rp-block-id-badge 대신 패널 머리 id 칸(뜻 같음)
    return { n: nw.length, visible: !!fr && fr.bottom > wr.top && fr.top < wr.bottom, top: fr ? Math.round(fr.top) : null, view: [Math.round(wr.top), Math.round(wr.bottom)],
      selected: !!t && (t.classList.contains('selected') || !!tf?.classList.contains('selected')), hasBadge, badge, badgeIsNew: !!t && (badge === t.id || badge === tf?.id), scrolled: wrap.scrollTop - s0, frames: JSON.stringify(window.__383s || []) };
  }, r.s0);
  return { errs, out };
}
test('P1·P2 [빨] #383 섹션 고른 채 붙이기(흐름 끝 화면 밖) = 붙인 블럭 화면 안 · 골라짐 · 패널 머리 새 id', async ({ page }) => {
  const { errs, out } = await run(page, 4);
  expect(out.n, `[전제] 새 글 블럭 하나(${JSON.stringify(out)})`).toBe(1);
  expect(out.hasBadge, '[전제] 패널 머리 .prop-block-id[data-copy-id] 있음').toBe(true);
  expect({ visible: out.visible, selected: out.selected, badgeIsNew: out.badgeIsNew }, `#383 붙인 블럭 top ${out.top} · 보이는 자리 ${out.view} · 패널 머리 ${out.badge} · 굴림 ${out.scrolled} · 차례[f,굴림,top] ${out.frames}`).toEqual({ visible: true, selected: true, badgeIsNew: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('PC [지킴] 붙일 자리가 이미 화면 안 = 캔버스 스크롤 0', async ({ page }) => {
  const { errs, out } = await run(page, 0);
  expect({ n: out.n, visible: out.visible, scrolled: out.scrolled }, `PC ${JSON.stringify(out)}`).toEqual({ n: 1, visible: true, scrolled: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
