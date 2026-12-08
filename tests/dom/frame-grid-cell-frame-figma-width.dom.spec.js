/* frame-grid-cell-frame-figma-width.dom.spec.js — 시트 «그리드=프레임모드» 29 GRID-FRAME-CELL-FRAME-WIDTH-PATH-01 = 의도(지디 261125)
 * 칸(그리드 = 흐름 부모)에 옮겨 넣은 프레임은 제 저장 폭(860)을 지키고 화면만 칸 폭 — 27(도형)과 같은 결정 ·
 * FigCraft crates/layout/src/lib.rs:900-904 «Fill track 은 고정 크기 자식을 무시하고 자식은 넘친다(Figma 실측)» = 고정 자식은 제 폭.
 * 지키는 것: Figma JSON 프레임 width = 화면 폭(칸) — 저장 860 을 읽어 Figma 에서 칸을 넘치지 않게 · 저장 폭은 무변. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

test('F29 칸에 옮긴 860 프레임 — Figma JSON width = 화면(칸) 폭 · 저장 860 무변', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameGrid({ cols: 2, rows: 1 }); const host = sec.querySelector('[data-layout="grid"]'); const cells = [...host.children].filter((k) => k.dataset.gridCell === 'true');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bF = new Set(document.querySelectorAll('.frame-block')); window.addFrameBlock(); const F = [...document.querySelectorAll('.frame-block')].find((x) => !bF.has(x) && !host.contains(x));
    window.updateFrameBlock(F.id, { width: 860, height: 200 });
    cells[0].appendChild(F);   // 끌어 넣기·붙여넣기 실측 꼴(cellsize-261125) = 저장 860 그대로 칸 안
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    let fn = null; const walk = (n) => { if (!n || typeof n !== 'object' || fn) return; if (Array.isArray(n)) return n.forEach(walk); if (n.id === F.id) { fn = n; return; } Object.values(n).forEach(walk); };
    walk(window.buildFigmaExportJSON());
    return { shown: F.offsetWidth, cellW: cells[0].clientWidth, styleW: F.style.width, dsW: F.dataset.width, figmaW: fn?.width ?? null };
  });
  console.log('[F29]', JSON.stringify(r));
  expect(r.shown, '[전제] 화면은 칸 폭').toBeLessThanOrEqual(r.cellW + 1);
  expect([r.styleW, r.dsW], '저장 폭 860 무변(화면만 맞춤)').toEqual(['860px', '860']);
  expect(r.figmaW, `Figma JSON width = 화면 폭 ${r.shown}(저장 860 아님)`).toBe(r.shown);
  expect(errs).toEqual([]);
});
