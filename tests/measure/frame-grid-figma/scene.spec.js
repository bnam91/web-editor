/* scene.spec.js — scene-snippet.js 를 헤드리스 편집기에서 돌려 «기대 그림»(호스트 PNG)과 «기대 Figma JSON»(호스트 노드)을 낸다.
 * 미카사 실기: 같은 스니펫을 실앱(이 가지 판 · 격리 프로필) 콘솔에 붙여 넣고 Figma 로 올린 뒤 이 PNG 와 대조. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('../../dom/_root-harness.js');
const OUT = process.env.FG_FIGMA_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-figma');
test('재현 장면 — 기대 PNG · JSON', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const snippet = fs.readFileSync(path.join(__dirname, 'scene-snippet.js'), 'utf8');
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove()); await window.addSection(); window.selectSection(c.querySelector('.section-block')); });
  const id = await page.evaluate((src) => (0, eval)(src), snippet);
  await page.mouse.move(1490, 1190);
  fs.mkdirSync(OUT, { recursive: true });
  await page.evaluate((id) => { window.deselectAll(); document.getElementById(id).scrollIntoView({ block: 'center' }); }, id);
  await page.locator(`#${id}`).screenshot({ path: path.join(OUT, 'expected-editor.png') });
  const node = await page.evaluate(async (id) => {
    const ps = { bg: '#ffffff', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    let f = null; const walk = (o) => { if (!o || typeof o !== 'object' || f) return; if (o.type === 'frame' && o.id === id) { f = o; return; } Object.values(o).forEach(walk); }; walk(json);
    return f;
  }, id);
  fs.writeFileSync(path.join(OUT, 'expected-figma-node.json'), JSON.stringify(node, null, 1));
  expect(node && node.children.length, '장면 = 칸 5개').toBe(5);
  expect(errs).toEqual([]);
});
