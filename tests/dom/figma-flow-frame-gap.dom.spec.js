/* figma-flow-frame-gap.dom.spec.js — 0.9.13 FIGMA-FLOW-FRAME-GAP-01(대성 261126 · 일반 결함 · G19 실측에서 나옴)
 *   흐름(stack) 프레임은 Figma JSON 에서 노드 없이 섹션 흐름으로 펴진다(export-figma-json.js _processFrameBlock).
 *   그때 ⑴ 자식 사이 간격(flex column gap · 저장 data-gap → style.gap save-load.js 복원)을 안 냄 → 앱은 40px 띄움 · Figma 0
 *   ⑵ 차례 = 직속 블럭 먼저 · 안 프레임(글 틀 포함) 뒤 → 섞인 프레임은 DOM 차례와 다름
 *   F1 gap 40 프레임 — 글 · gap 40 · 글
 *   F2 섞인 프레임 [글 틀 A, 간격 블럭 30, 글 틀 B] — A · gap 30 · B(DOM 차례)
 *   F3 [지킴] gap 0 프레임 — 글 · 글(사이 gap 0)
 *   F4 [지킴] 자유 프레임 — frame 노드 하나 · 안에 gap 노드 0
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/figma-flow-frame-gap.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, { gap = 0, mixed = false, free = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ({ gap, mixed, free }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1"><div class="section-hitzone"></div><div class="section-inner"></div></div>');
    const f = window.makeFrameBlock(free ? {} : { fullWidth: true, bg: '#eeeeee' });
    document.querySelector('#sec1 .section-inner').appendChild(f);
    const tf = (k, t) => { const { block: tb } = window.makeTextBlock(k); tb.querySelector('[class^="tb-"]').textContent = t; const w = window._makeTextFrame(); w.appendChild(tb); return w; };
    f.appendChild(tf('h2', '글A'));
    if (mixed) { const g = window.makeGapBlock(); g.style.height = '30px'; g.dataset.h = '30'; f.appendChild(g); }
    f.appendChild(tf('body', '글B'));
    if (gap) { f.dataset.gap = String(gap); f.style.gap = gap + 'px'; }
    window.rebindAll?.({ preserveHistory: true });
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    const kids = [...f.children].filter((k) => k.classList.contains('frame-block'));
    const z = f.getBoundingClientRect().width / f.offsetWidth || 1;   // 캔버스 배율
    const between = kids.length > 1 && !mixed ? Math.round((kids[1].getBoundingClientRect().top - kids[0].getBoundingClientRect().bottom) / z) : null;
    const j = window.buildFigmaExportJSON(null);
    const sec = (function find(x) { if (!x || typeof x !== 'object') return null; if (x.id === 'sec1') return x; for (const v of Object.values(x)) { const h = find(v); if (h) return h; } return null; })(j);
    const pick = (b) => b.type === 'gap' ? `gap ${b.height}` : b.type === 'text' ? `text ${String(b.text || b.content || '').trim()}` : b.type;
    const list = (sec && sec.blocks || []).map(pick);
    const frameNode = (sec && sec.blocks || []).find((b) => b.type === 'frame');
    return { between, list, frameKids: frameNode ? (frameNode.children || frameNode.blocks || []).map(pick) : null };
  }, { gap, mixed, free });
  return { errs, ...r };
}

test('F1 gap 40 흐름 프레임 — Figma 글 · gap 40 · 글(앱과 같음)', async ({ page }) => {
  const s = await scene(page, { gap: 40 });
  expect(s.between, '[전제] 앱 두 글 틀 사이 40').toBe(40);
  expect(s.list).toEqual(['text 글A', 'gap 40', 'text 글B']);
  expect(s.errs).toEqual([]);
});

test('F2 섞인 흐름 프레임 [글 틀, 간격 블럭 30, 글 틀] — Figma 차례 = DOM 차례', async ({ page }) => {
  const s = await scene(page, { mixed: true });
  expect(s.list).toEqual(['text 글A', 'gap 30', 'text 글B']);
  expect(s.errs).toEqual([]);
});

test('F3 [지킴] gap 0 흐름 프레임 — 글 · 글', async ({ page }) => {
  const s = await scene(page, {});
  expect(s.between).toBe(0);
  expect(s.list).toEqual(['text 글A', 'text 글B']);
  expect(s.errs).toEqual([]);
});

test('F4 [지킴] 자유 프레임 — frame 노드 하나 · 안에 gap 0', async ({ page }) => {
  const s = await scene(page, { free: true, gap: 40 });
  expect(s.list).toEqual(['frame']);
  expect((s.frameKids || []).filter((k) => String(k).startsWith('gap'))).toEqual([]);
  expect(s.errs).toEqual([]);
});
