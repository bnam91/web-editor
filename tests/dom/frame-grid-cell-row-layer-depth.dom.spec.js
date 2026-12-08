/* frame-grid-cell-row-layer-depth.dom.spec.js — 현빈 12675 «칸 1·1 에 넣은 에셋만 레이어가 이상» (sec_6oy8m 꼴)
 * 칸 안 에셋은 넣기 길(insertAfterSelected → 칸.appendChild)에서 .row 감싸개째 들어간다 — 보통 프레임과 같은 꼴이라 넣기는 맞다.
 * 틀린 곳 = 레이어 패널: row 속 블럭을 그릴 때(layer-panel.js appendRowToLayer) 에셋·프레임 줄에 깊이를 안 넘겨 깊이 1(섹션 직속 꼴)로 그렸다
 *   ⇒ 칸 1·1 무리 안에 있어도 들여쓰기가 섹션 줄과 같아 «칸 밖»으로 보였다.
 * 자: D1 칸 안 row 에셋 줄 깊이 = 칸 깊이 + 1 = 옆 Body 줄 깊이 · D2 칸 안 row 속 프레임 줄도 같은 규칙 · D3 저장·Figma 내보내기 = 에셋이 칸 안(영향 없음 확인) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const hostId = window.addFrameGrid({ cols: 2, rows: 1 }); const host = document.getElementById(hostId);
    const cells = [...host.children].filter((k) => k.dataset.gridCell === 'true');
    const into = (fn) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[0]; fn(); window._activeFrame = null; };
    const bT = new Set(c.querySelectorAll('.text-block')); into(() => window.addTextBlock('body', { content: 'Body' }));
    const tb = [...c.querySelectorAll('.text-block')].find((t) => !bT.has(t));
    const bA = new Set(c.querySelectorAll('.asset-block')); into(() => window.addAssetBlock());
    const ab = [...c.querySelectorAll('.asset-block')].find((a) => !bA.has(a));
    // D2 — 칸 1·2 에 row 감싸개 속 프레임(붙여넣기·컴포넌트 넣기 꼴)
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bF = new Set(c.querySelectorAll('.frame-block')); window.addFrameBlock();
    const F = [...c.querySelectorAll('.frame-block')].find((x) => !bF.has(x) && !host.contains(x));
    const row = document.createElement('div'); row.className = 'row'; row.dataset.layout = 'stack'; row.appendChild(F); cells[1].appendChild(row);
    window.deselectAll(); window.buildLayerPanel();
    return { hostId, cells: cells.map((k) => k.id), tb: tb?.id, ab: ab?.id, F: F?.id,
      abInRowInCell: !!ab && ab.parentElement?.classList.contains('row') && ab.parentElement.parentElement === cells[0],
      tbInCell: !!tb && cells[0].contains(tb) };
  });
  return { errs, ...r };
}
const open = (page, id) => page.evaluate((id) => { const el = document.getElementById(id); const g = el._layerGroup || el._layerItem?.closest('.layer-row-group'); if (g?.classList.contains('collapsed')) g.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, id);
const depth = (page, id) => page.evaluate((id) => { const it = document.getElementById(id)?._layerItem; if (!it?.isConnected) return null; const ind = it.matches('.layer-indents') ? it : it.querySelector('.layer-indents'); return ind ? Number(ind.style.getPropertyValue('--depth')) : null; }, id);

test('D1 칸 안 .row 에셋 줄 = 칸 깊이 + 1 = 옆 Body 줄 깊이(칸 밖으로 안 보임)', async ({ page }) => {
  const s = await scene(page);
  expect({ abInRowInCell: s.abInRowInCell, tbInCell: s.tbInCell }, '[전제] 현빈 꼴 — 에셋은 칸 1·1 안 .row 감싸개 속 · Body 도 칸 1·1').toEqual({ abInRowInCell: true, tbInCell: true });
  await open(page, s.hostId); await page.evaluate(() => Promise.resolve()); await open(page, s.cells[0]);
  const cellD = await depth(page, s.cells[0]);
  expect(cellD, '[전제] 칸 줄 그려짐').not.toBeNull();
  expect({ asset: await depth(page, s.ab), body: await depth(page, s.tb) }, '에셋·Body 줄 깊이 = 칸 + 1').toEqual({ asset: cellD + 1, body: cellD + 1 });
  expect(s.errs).toEqual([]);
});

test('D2 칸 안 .row 속 프레임 줄도 칸 깊이 + 1 · 다시 짓기(refreshLayerFrames)도 같은 깊이', async ({ page }) => {
  const s = await scene(page);
  await open(page, s.hostId); await page.evaluate(() => Promise.resolve()); await open(page, s.cells[1]);
  const cellD = await depth(page, s.cells[1]);
  expect(await depth(page, s.F), '프레임 줄 깊이 = 칸 + 1').toBe(cellD + 1);
  await page.evaluate((id) => window.refreshLayerFrames?.([document.getElementById(id)]), s.F);
  expect(await depth(page, s.F), '다시 지은 뒤도 칸 + 1').toBe(cellD + 1);
});

test('D3 저장·Figma 내보내기 = 에셋이 칸 1·1 안(영향 없음)', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((a) => {
    const d = document.createElement('div'); d.innerHTML = window.getSerializedCanvas();
    const savedIn = !!d.querySelector(`#${a.cell} #${a.ab}`);
    let cellNode = null; const walk = (n) => { if (!n || typeof n !== 'object' || cellNode) return; if (Array.isArray(n)) return n.forEach(walk); if (n.id === a.cell) { cellNode = n; return; } Object.values(n).forEach(walk); };
    walk(window.buildFigmaExportJSON());
    const has = (n) => !!n && typeof n === 'object' && (n.id === a.ab || (Array.isArray(n) ? n.some(has) : Object.values(n).some(has)));
    return { savedIn, figmaIn: has(cellNode?.children) };
  }, { cell: s.cells[0], ab: s.ab });
  expect(r, '저장 문자열·Figma JSON 모두 에셋이 칸 1·1 밑').toEqual({ savedIn: true, figmaIn: true });
});
