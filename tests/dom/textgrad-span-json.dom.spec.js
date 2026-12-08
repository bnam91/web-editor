/* textgrad-span-json.dom.spec.js — 0.9.14 11 TEXT-GRAD-FIGMA-PAINT-SPAN-01 · 내보내기 몫
 *   앱 칠 구간(text-block-color.js syncTextGradGeometry: background-size w px · position 정렬 %)을 Figma JSON style.fill.span = { w, at } 로.
 *   D1 가운데 정렬 짧은 글 → span.w = 앱 background-size 폭 · at 0.5 · w < 내용폭
 *   D2 오른쪽 정렬 → at 1
 *   D0 [지킴] 단색 글 = fill 없음 · 칠 폭 = 내용폭(꽉 참) = fill 에 span 없음(옛 바이트)
 *   양성대조 = export-figma-json.js 를 바탕으로 → D1·D2 빨강 · D0 초록 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const CSS = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';
async function textJson(page, { align = 'center', grad = true, full = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ([align, grad, full, CSS]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const seen = new Set(document.querySelectorAll('#canvas .text-block'));
    window.addTextBlock('body', { content: '가나다', align });
    const tb = [...document.querySelectorAll('#canvas .text-block')].find((x) => !seen.has(x));
    const inner = tb.querySelector('.tb-body');
    if (grad) window.applyTextGradient(tb, { css: CSS });
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const cs = getComputedStyle(inner), cw = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (full) inner.style.backgroundSize = `${cw}px 100%`;
    const j = window.buildFigmaExportJSON(null), o = typeof j === 'string' ? JSON.parse(j) : j;
    const find = (x) => { if (!x || typeof x !== 'object') return null; if (x.type === 'text' && x.id === tb.id && x.style) return x; for (const v of Object.values(x)) { const f = find(v); if (f) return f; } return null; };   // JSON 글 = type 'text' · 블럭 id(figma-export-coverage FX-5 꼴 · 4af7364e4 수지 r1: 모양을 잘못 짚어 NOT_FOUND)
    const n = find(o);
    return { bs: inner.style.backgroundSize || null, bp: inner.style.backgroundPosition || null, cw, fill: n ? n.style.fill ?? null : 'NOT_FOUND' };
  }, [align, grad, full, CSS]);
  return { errs, r };
}

test('D1 가운데 정렬 → span = 앱 칠 폭 · at 0.5', async ({ page }) => {
  const { errs, r } = await textJson(page);
  const w = parseFloat(r.bs);
  expect([w > 0, w < r.cw - 0.5, r.bp], JSON.stringify(r)).toEqual([true, true, '50% 0%']);
  expect(r.fill && r.fill.span).toEqual({ w, at: 0.5 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('D2 오른쪽 정렬 → at 1', async ({ page }) => {
  const { errs, r } = await textJson(page, { align: 'right' });
  expect(r.fill && r.fill.span && r.fill.span.at, JSON.stringify(r)).toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('D0 [지킴] 단색 글 = fill 없음 · 꽉 찬 칠 = span 없음', async ({ page }) => {
  const a = await textJson(page, { grad: false });
  expect(a.r.fill).toBe(null);
  const b = await textJson(page, { full: true });
  expect([b.r.fill && b.r.fill.kind, b.r.fill && 'span' in b.r.fill], JSON.stringify(b.r)).toEqual(['gradient', false]);
  expect([...a.errs, ...b.errs]).toEqual([]);
});
