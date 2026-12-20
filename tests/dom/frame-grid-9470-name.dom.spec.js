/* frame-grid-9470-name.dom.spec.js — 현빈 12800 · 0.9.15 시트 76 · 지디 판정 261207 (9470 일곱째)
 *   새 그리드 칸 «보이는 이름» = 열 글자 + • + 행 숫자(A•1 · 현빈 글 그대로 · 옛 범위 이름 A1 과 따로) · 열 글자 = 옛 gridColLabel(grid-block.js:4527 · A…Z AA)
 *   ★보일 때만 — data-layer-name·주소(data-gr/gc)·저장 키 무변 · 저장된 이름이 자동 꼴(«칸 r·c»)일 때만 새 이름으로 보임 · 사용자가 바꾼 이름은 그대로
 *   나오는 곳: 레이어 줄 · 패널 칸 머리 · 경로(#gf-path) · 머리띠 글 · Figma 칸 프레임 이름(export JSON name — 렌더러 쪽은 tests/unit/figma-grid-cell-name.test.mjs)
 *   L0 이름 함수 frameGridCellName(r,c) — (0,0)=A•1 · (2,25)=Z•3 · (0,26)=AA•1 (AA 셈 자체는 tests/unit/grid-reorder.test.mjs gridColLabel 26→AA 가 지킴)
 *   L1 3×3 캔버스 — 레이어 줄 A•1…C•3 · 패널 칸 머리 · 경로 마디 · 머리띠 A·B·C / 1·2·3 · data-layer-name 은 «칸 r·c» 그대로
 *   L2 옛 저장본(«칸 r·c» 저장) 그대로 열기 — 바이트 무변 · 보임만 A•1
 *   L3 사용자가 바꾼 이름 그대로 — 레이어 줄 · Figma 이름 둘 다
 *   L4 Figma 보내는 쪽 — 칸 프레임 name = A•1(자동 꼴) · 칸 아닌 프레임에는 name 키 0
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-name.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const DOT = '•';   // U+2022 — 지디 판정 261207(현빈 12800 글 그대로)
const N = (col, row) => `${col}${DOT}${row}`;

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 3, cellPad: 8 });
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; window.addFrameBlock();   // 칸 아닌 프레임(L4) — 넣기 길로(섹션에 맨 붙이면 내보내기가 안 봄)
    [...c.querySelectorAll('.section-block .frame-block')].filter((e) => !e.closest('[data-layout="grid"]') && e.dataset.layout !== 'grid').pop().id = 'PLAIN';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.();
    return id;
  });
  return { errs, host };
}
const cellAt = (r, c) => `[data-grid-cell="true"][data-gr="${r}"][data-gc="${c}"]`;
const layerNames = (page, host) => page.evaluate((host) => {
  const h = document.getElementById(host);
  window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.buildLayerPanel?.(); window.highlightBlock?.(h, h._layerItem);   // 칸 줄은 접힌 채 안 그림(P1.5 ⑵-b) — 호스트를 고르면 펼침(12248 ⓔ · 캔버스 누름과 같은 길)
  const out = {};
  document.querySelectorAll('.layer-item').forEach((w) => { const t = w._dragTarget; if (t && t.parentElement === h && t.dataset.gridCell === 'true') out[`${t.dataset.gr},${t.dataset.gc}`] = w.querySelector('.layer-item-name')?.textContent; });
  return out;
}, host);
const figmaCells = (page) => page.evaluate(() => {
  const j = window.buildFigmaExportJSON(null); const out = [];
  const walk = (v) => { if (!v || typeof v !== 'object') return; if (typeof v.type === 'string' && v.id) out.push({ id: v.id, type: v.type, hasName: 'name' in v, name: v.name }); Object.values(v).forEach(walk); };
  walk(j); return out;
});

test('L0 이름 함수 — A•1 · Z•3 · AA•1', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(() => typeof window.frameGridCellName === 'function' ? [[0, 0], [2, 25], [0, 26]].map(([r, c]) => window.frameGridCellName(r, c)) : null);
  expect(r, '★frameGridCellName(r,c)').toEqual([N('A', 1), N('Z', 3), N('AA', 1)]);
  expect(s.errs).toEqual([]);
});

test('L1 3×3 — 레이어 줄 · 패널 칸 머리 · 경로 · 머리띠 = A•1 꼴 · data-layer-name 무변', async ({ page }) => {
  const s = await scene(page);
  const want = {}; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) want[`${r},${c}`] = N('ABC'[c], r + 1);
  expect(await layerNames(page, s.host), '★레이어 줄').toEqual(want);
  const stored = await page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true').map((k) => k.dataset.layerName), s.host);
  expect(stored, 'data-layer-name 무변(자동 꼴 그대로 저장)').toEqual(['칸 1·1', '칸 1·2', '칸 1·3', '칸 2·1', '칸 2·2', '칸 2·3', '칸 3·1', '칸 3·2', '칸 3·3']);
  await page.evaluate(({ host, sel }) => {
    const h = document.getElementById(host), k = h.querySelector(sel);
    window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); window.showFrameHandles?.(k);
  }, { host: s.host, sel: cellAt(1, 2) });
  await page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));   // 경로 = 패널 몸 MutationObserver 가 그림(frame-grid.js _armPath) — 같은 evaluate 안에선 옛 경로(지혜맥 9ddcbbdb5 L1)
  const ui = await page.evaluate(() => {
    return { head: document.getElementById('ss-gcell-at')?.textContent.trim(), path: document.getElementById('gf-path')?.textContent || '',
      bands: [...document.querySelectorAll('#ss-handles-overlay .fg-band')].map((b) => b.textContent) };
  });
  expect(ui.head, '★패널 칸 머리(#432 «Cell A•2» 꼴)').toBe('Cell ' + N('C', 2));
  expect(ui.path, '★경로 마디').toContain(N('C', 2));
  expect(ui.bands, '머리띠 = 옛 gridColLabel / 행 숫자').toEqual(['A', 'B', 'C', '1', '2', '3']);
  expect(s.errs).toEqual([]);
});

test('L2 옛 저장본 그대로 열기 — 저장 바이트 무변 · 보임만 A•1', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((host) => {
    const h = document.getElementById(host), sec = h.parentElement.closest('.section-block') || h.parentElement;
    const html = h.outerHTML; h.remove(); sec.insertAdjacentHTML('beforeend', html); window.rebindAll({ preserveHistory: true });
    const h2 = document.getElementById(host);
    return { same: h2.outerHTML.replace(/ class="[^"]*"/g, '') === html.replace(/ class="[^"]*"/g, ''), name: h2.querySelector('[data-gr="0"][data-gc="0"]').dataset.layerName };
  }, s.host);
  expect(r.same, '옛 저장본 바이트(클래스 표지 뺌) 무변').toBe(true);
  expect(r.name).toBe('칸 1·1');
  expect((await layerNames(page, s.host))['0,0'], '★보임 = A•1').toBe(N('A', 1));
  expect(s.errs).toEqual([]);
});

test('L3 사용자가 바꾼 이름 그대로 — 레이어 줄 · Figma', async ({ page }) => {
  const s = await scene(page);
  const id = await page.evaluate(({ host, sel }) => { const k = document.getElementById(host).querySelector(sel); k.dataset.layerName = '히어로'; return k.id; }, { host: s.host, sel: cellAt(0, 1) });
  expect((await layerNames(page, s.host))['0,1'], '레이어 줄 = 사용자 이름').toBe('히어로');
  const fc = (await figmaCells(page)).find((x) => x.id === id);
  expect(fc?.name, 'Figma 이름 = 사용자 이름').toBe('히어로');
  expect(s.errs).toEqual([]);
});

test('L4 Figma 보내는 쪽 — 칸 프레임 name = A•1 · 칸 아닌 프레임 name 키 0', async ({ page }) => {
  const s = await scene(page);
  const ids = await page.evaluate(({ host }) => { const h = document.getElementById(host); return { a1: h.querySelector('[data-gr="0"][data-gc="0"]').id, c3: h.querySelector('[data-gr="2"][data-gc="2"]').id }; }, s);
  const all = await figmaCells(page);
  expect(all.find((x) => x.id === ids.a1)?.name, '★A•1').toBe(N('A', 1));
  expect(all.find((x) => x.id === ids.c3)?.name, '★C•3').toBe(N('C', 3));
  expect(all.find((x) => x.id === 'PLAIN')?.hasName, '칸 아닌 프레임 = name 키 0').toBe(false);
  expect(all.find((x) => x.id === s.host)?.hasName, '그리드 호스트 = name 키 0').toBe(false);
  expect(s.errs).toEqual([]);
});
