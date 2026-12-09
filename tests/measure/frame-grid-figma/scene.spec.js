/* scene.spec.js — scene-snippet.js 를 헤드리스 편집기에서 돌려 «기대 그림»(그리드마다 PNG)과 «기대 Figma JSON»(그리드마다 호스트 노드)을 낸다.
 * 미카사 실기: 같은 스니펫을 실앱(이 가지 판 · 격리 프로필) 콘솔에 붙여 넣고 Figma 로 올린 뒤 이 PNG·JSON 과 대조. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('../../dom/_root-harness.js');
const OUT = process.env.FG_FIGMA_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-figma');
test('재현 장면 A~D — 기대 PNG · JSON', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 2400 });
  const errs = await bootApp(page);
  await page.evaluate(() => window.applyZoom?.(100));   // 줌 100 — 선 1~2px 이 그대로 보이게(미카사 대조용)
  const snippet = fs.readFileSync(path.join(__dirname, 'scene-snippet.js'), 'utf8');
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove()); await window.addSection(); window.selectSection(c.querySelector('.section-block')); });
  const ids = await page.evaluate((src) => (0, eval)(src), snippet);
  await page.mouse.move(1490, 2390);
  fs.mkdirSync(OUT, { recursive: true });
  const names = ['A', 'B', 'C', 'D'];
  for (let i = 0; i < ids.length; i++) {
    await page.evaluate((id) => { window.deselectAll(); document.getElementById(id).scrollIntoView({ block: 'center' }); }, ids[i]);
    await page.locator(`#${ids[i]}`).screenshot({ path: path.join(OUT, `expected-editor-${names[i]}.png`) });
  }
  const nodes = await page.evaluate(async (ids) => {
    const ps = { bg: '#ffffff', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    return ids.map((id) => { let f = null; const walk = (o) => { if (!o || typeof o !== 'object' || f) return; if (o.type === 'frame' && o.id === id) { f = o; return; } Object.values(o).forEach(walk); }; walk(json); return f; });
  }, ids);
  fs.writeFileSync(path.join(OUT, 'expected-figma-nodes.json'), JSON.stringify(Object.fromEntries(names.map((n, i) => [n, nodes[i]])), null, 1));
  const kinds = nodes.map((f) => f && { cells: f.children.filter((c) => c.block.name !== 'grid-line').length, lines: f.children.filter((c) => c.block.name === 'grid-line').length });
  console.log(JSON.stringify({ ids, kinds }));
  // A 칸 5 · B 칸 6 + 줄(열 2경계×2행 + 행 1경계×3열 = 7) + 칸 테두리 6×4 + 바깥 4 = 35 · C 칸 6 + 칸 테두리(간격 0 · 맞닿은 변 한 줄) 첫 행 4+3+3 · 둘째 행 3+2+2 = 17 · D 칸 2
  expect(kinds[0]).toEqual({ cells: 5, lines: 0 });
  expect(kinds[1]).toEqual({ cells: 6, lines: 35 });
  expect(kinds[2]).toEqual({ cells: 6, lines: 17 });
  expect(kinds[3]).toEqual({ cells: 2, lines: 0 });
  expect(errs).toEqual([]);
});
