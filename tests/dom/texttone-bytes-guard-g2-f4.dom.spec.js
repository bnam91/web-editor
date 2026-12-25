/* texttone-bytes-guard-g2-f4 — 공용 글 톤(js/canvas-contrast.js syncFrameGridTextTone) 지킴 G2(f4 · 지디 261226 · 탑 · 판 9fa66a37c + 8fc635b54)
 *   까닭: 9fa66a37c 가 공용 글 톤 «밝음→아님» 갈래에서 data-fill-hidden 칸 안이면 표지를 지우지 않고 빈 값으로 둠 → fill-hidden 없는 그리드는 옛 바이트 그대로여야
 *   기댓값 = 바탕 4dfe2d747 판에서 같은 장면으로 찍은 저장 바이트(탐침 Pg2 261226 · 9fa66a37c 판 찍은 값과도 같았음)
 *   바이트 = serializeProject 문자열에서 그 블럭 HTML 을 DOMParser 로 풀어 블럭 data-text-tone + 글 요소(.tb-* · [data-tone-auto] · [style*=color]) 의 style.color · data-tone-auto
 *   G2a frame-grid(addFrameGrid 2×1 · 칸마다 본문 글) 칸 0 칠 #111111 → syncFrameGridTextTone = 칸 0 글 color·표지 rgb(242, 242, 242) · 칸 1 그대로
 *       → 칸 0 칠 #ffffff → syncFrameGridTextTone = 두 칸 글 color '' · 표지 없음(바뀐 갈래 · fill-hidden 없음 = 옛처럼 지움)
 *   G2b grid-block(addGridBlock · 섹션 칠 #111111) = 블럭 data-text-tone light · 칸 글(grd-line) color rgb(242, 242, 242) · 표지 없음
 *   [전제] 두 장면 다 [data-fill-hidden] 0
 *   K3 [양성대조] G2a 밝은 칠 뒤 칸 글에 data-tone-auto="" 를 손으로 심으면 바이트 ≠ 기댓값
 * 안 잰 것: 다른 칠 색 · 그라데이션 · 표 · 그래프 글 톤 · 다시 열기. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { bootApp } = require('./_root-harness.js');
const BYTES = (id) => { const S = window.serializeProject(); let html = null; const walk = (v) => { if (html) return; if (typeof v === 'string') { if (v.includes(`id="${id}"`)) html = v; } else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(JSON.parse(S)); if (!html) return null;
  const b = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').getElementById(id); if (!b) return { found: 'no-el' };
  return { tone: b.getAttribute('data-text-tone'), els: [...b.querySelectorAll('.tb-h1, .tb-h2, .tb-h3, .tb-body, .tb-caption, .tb-label, [data-tone-auto], [style*="color"]')].map((e) => ({ k: (e.className || e.tagName).toString().split(' ')[0], color: e.style.color || '', auto: e.getAttribute('data-tone-auto') })) }; };
const FG_DARK = { tone: null, els: [{ k: 'tb-body', color: 'rgb(242, 242, 242)', auto: 'rgb(242, 242, 242)' }, { k: 'tb-body', color: '', auto: null }] };
const FG_LIGHT = { tone: null, els: [{ k: 'tb-body', color: '', auto: null }, { k: 'tb-body', color: '', auto: null }] };
const GB_DARK = { tone: 'light', els: [{ k: 'grd-line', color: 'rgb(242, 242, 242)', auto: null }, { k: 'grd-line', color: 'rgb(242, 242, 242)', auto: null }] };

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; });
  return errs;
}
async function frameGrid(page, plantEmpty = false) {
  return page.evaluate(async ({ f, plantEmpty }) => { const B = (0, eval)(`(${f})`);
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 12 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    cells.forEach((cell, i) => { window.deselectAll(); window._activeFrame = cell; window.addTextBlock('body', { content: `칸 ${i}` }); });
    window.rebindAll?.({ preserveHistory: true });
    const paint = (c) => { cells[0].dataset.bg = c; cells[0].style.background = c; };
    paint('#111111'); window.__gdTextTone.syncFrameGridTextTone(h); await new Promise((r) => requestAnimationFrame(r));
    const dark = B(id);
    paint('#ffffff'); window.__gdTextTone.syncFrameGridTextTone(h); await new Promise((r) => requestAnimationFrame(r));
    if (plantEmpty) h.querySelectorAll('.tb-body').forEach((t) => { t.dataset.toneAuto = ''; });
    return { dark, light: B(id), fh: h.querySelectorAll('[data-fill-hidden]').length }; }, { f: BYTES.toString(), plantEmpty });
}

test('G2a frame-grid · fill-hidden 없음 = 글 톤 저장 바이트 옛 그대로', async ({ page }) => {
  const errs = await boot(page);
  const r = await frameGrid(page);
  expect(r.fh, '[전제] data-fill-hidden 0').toBe(0);
  expect({ dark: r.dark, light: r.light }, 'G2a 프레임 그리드 글 톤 저장 바이트(어두운 칠 → 밝은 칠)').toEqual({ dark: FG_DARK, light: FG_LIGHT });
  expect(errs).toEqual([]);
});
test('G2b grid-block · fill-hidden 없음 = 글 톤 저장 바이트 옛 그대로', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(async (f) => { const B = (0, eval)(`(${f})`);
    const sec = document.querySelector('#canvas .section-block'); sec.dataset.bg = '#111111'; sec.style.background = '#111111';
    const before = new Set([...document.querySelectorAll('.grid-block')].map((e) => e.id));
    window.addGridBlock({});
    const g = [...document.querySelectorAll('.grid-block')].find((e) => !before.has(e.id));
    if (!g) return null;
    window.renderGridBlock(g); await new Promise((r) => requestAnimationFrame(r));
    return { dark: B(g.id), fh: g.querySelectorAll('[data-fill-hidden]').length }; }, BYTES.toString());
  expect(r, '[전제] 옛 그리드 블럭 생김').toBeTruthy();
  expect(r.fh, '[전제] data-fill-hidden 0').toBe(0);
  expect(r.dark, 'G2b 옛 그리드 블럭 글 톤 저장 바이트(어두운 섹션)').toEqual(GB_DARK);
  expect(errs).toEqual([]);
});
test('K3 [양성대조] 밝은 칠 뒤 표지 빈 값 손 심음 = 바이트 ≠ 기댓값', async ({ page }) => {
  const errs = await boot(page);
  const r = await frameGrid(page, true);
  expect(JSON.stringify(r.light) !== JSON.stringify(FG_LIGHT), `[양성대조] 심은 빈 표지 잡음(${JSON.stringify(r.light)})`).toBe(true);
  expect(errs).toEqual([]);
});
