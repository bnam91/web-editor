/* newgrid-36-component-reinsert-drag-red-f4 — 0.9.16 B 36행 COMPONENT-GRID-REINSERT-UNBOUND-01 빨 먼저(f4 · 탑·지디 261225 «결함» 판 · 바탕 7f4fd573a · 앱 0)
 *   원문: 컴포넌트로 저장한 새 그리드를 다시 넣으면 안쪽 칸이 안 묶이는 듯(template-system.js subsection 갈래)
 *   실측(f4 261225 · 판 전): 다시 넣은 그리드 = 칸 맞음 · 클릭 차례(그리드→칸) 원본과 같음 · 열 띠 끌기 됨 · 저장→열기 그대로 · ★칸 안 글 끌기 = 안 옮겨짐(원본 = 옮겨짐)
 *   길 = 프레임 패널 «저장» 단추가 부르는 window.saveAsTemplate(…, 'subsection') → 템플릿 «삽입» 단추가 부르는 window.insertTemplate(e104 선례 · 템플릿 저장소 = 메모리)
 *     다시 넣은 뒤 원본 그리드는 걷음(누름 점·손잡이가 안 섞이게) · 끌기 = 칸 고름(진짜 클릭 둘) → 글 진짜 클릭 → 진짜 마우스 끌기(12 걸음) → 칸 B 가운데 아래
 *   RC [대조] 원본 그리드 같은 끌기 = 칸 A 글이 칸 B 로(01: 칸 B 글|칸 A 글)
 *   R1 다시 넣은 그리드 같은 끌기 = 원본과 같게 옮겨짐
 * 안 잰 것: 칸 밖으로 끌기 · 다른 블럭 갈래(그림·사각형) · 실앱 템플릿 브라우저 단추. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickCell, grid } = require('./_ng-clip-scene.js');

const ctr = (page, q) => page.evaluate((q) => { const e = document.querySelector(q); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, q);
async function dragTextToB(page, s) {
  await pickCell(page, s, 0);
  const tq = `#${s.cells[0]} .text-block`; const a = await ctr(page, tq);
  await page.mouse.click(a.x, a.y); await frames2(page);
  const b = await ctr(page, `#${s.cells[1]}`), p = await ctr(page, tq), to = { x: b.x, y: b.y + 20 };
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(p.x + (to.x - p.x) * i / 12, p.y + (to.y - p.y) * i / 12); await frames2(page); }
  await page.mouse.up(); await settle(page);
  return grid(page, s.host);
}
const MOVED = { cols: 2, rows: 1, text: ['00:', '01:칸 B 글|칸 A 글'] };

test('RC [대조] 원본 그리드 칸 A 글 → 칸 B 끌기 = 옮겨짐', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 1 });
  expect(await grid(page, s.host), '[전제]').toEqual({ cols: 2, rows: 1, text: ['00:칸 A 글', '01:칸 B 글'] });
  expect(await dragTextToB(page, s), '[대조] 원본 끌기').toEqual(MOVED);
  expect(s.errs).toEqual([]);
});
test('R1 컴포넌트로 저장한 새 그리드 다시 넣기 → 칸 A 글 → 칸 B 끌기 = 옮겨짐', async ({ page }) => {
  const s0 = await scene(page, { cols: 2, rows: 1 });
  const r = await page.evaluate(async (s) => {
    const store = new Map(); const base = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => k === 'saveTemplateCanvas' ? async (id, html) => { store.set(id, html); return { ok: true }; } : k === 'loadTemplateCanvas' ? async (id) => store.get(id) ?? null : base[k] });
    await window.saveAsTemplate(document.getElementById(s.host), 'r36', '기타', '', [], 'subsection');
    const tpl = window.loadTemplates().find((t) => t.name === 'r36');
    window.deselectAll(); window.selectSection(document.getElementById(s.sec));
    const before = new Set([...document.querySelectorAll('.frame-block')].map((f) => f.id));
    await window.insertTemplate(tpl);
    const NH = [...document.querySelectorAll('.frame-block')].find((f) => !before.has(f.id) && window.isFrameGridHost?.(f));
    document.getElementById(s.host).closest('.row')?.remove();
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return NH ? { host: NH.id, cells: [...NH.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id) } : null;
  }, s0);
  expect(r, '[전제] 다시 넣은 새 그리드 호스트').toBeTruthy();
  await settle(page);
  const s = { ...s0, ...r };
  expect(await grid(page, s.host), '[전제] 다시 넣은 그리드 = 칸 A 글 · 칸 B 글').toEqual({ cols: 2, rows: 1, text: ['00:칸 A 글', '01:칸 B 글'] });
  expect(await dragTextToB(page, s), '36행 다시 넣은 그리드 칸 안 글 끌기 = 원본처럼 옮겨짐').toEqual(MOVED);
  expect(s0.errs).toEqual([]);
});
