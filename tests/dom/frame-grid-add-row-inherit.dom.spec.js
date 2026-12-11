/* frame-grid-add-row-inherit.dom.spec.js — 새 그리드 [+] 새 행(현빈 12690 · 지디 · 탑 → 탑-fill)
 *   옛 그리드 ＋(js/blocks/grid-block.js gridResizeTo · t5-15 «새 행 = 직전 행 통째(높이 + 칸마다 꾸밈)»)와 같은 일 · 내용(칸 안 블럭)은 안 베낌
 *   R1 직전 행 px 높이 → 새 행 같은 px
 *   R2 새 행 칸 꾸밈 = 바로 위 칸(같은 열)의 바탕·안쪽 여백·둥글기(dataset·인라인) · 새 칸 안 블럭 = 위 칸 사본(수·종류 같음 · id 는 위와 다름) · 자리 dataset(gr·gc·span) 은 제 자리 · ⌘Z 한 번 = 행 하나
 *      ★기대 바뀜(d2aa46383 · 12-08 지디 13168 106 ③ 덧): 옛 기대는 «새 칸 안 블럭 0 · 내용 안 베낌»(12-06). 지디 결정 = 옛 그리드 [+] 가 꾸밈 + 글(lines)까지 베낀 것과 같게(grid-block.js copyCell(sr,sc,false) · 새 행 = 직전 행 칸) → frame-grid.js _copyPrevTrack 이 새 칸이 비면 앞 칸 자식 블럭을 cloneNode(id 새로)
 *   R3 직전 행 auto(내용 높이) → 새 빈 행도 그 그려진 높이(옛은 줄을 베껴서 같은 높이였다)
 *   R4 최소 행 높이 한 값(현빈 12688 · 지디) — FRAME_GRID_CELL_MIN_H 14 → 40 → 72(9470 ③ 지디 261207 · 8 배수 · 옛 기본 칸 본문 두 줄) 하나를 셋이 씀:
 *      새 그리드 넣자마자 빈 행 높이 = 72 · [+] 새 빈 행 = 72 · 빈 칸 최소 = 72
 *   R5 옛 문서(칸 min-height:14px 로 저장된 그리드)를 열면(캔버스에 넣고 rebindAll) 바이트 0 — 로드 때 안 고침(D1)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/frame-grid-add-row-inherit.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page, { pad = 24, gapH = 80 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ pad, gapH }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, cellPad: pad }); const h = document.getElementById(id);
    [...h.children].forEach((k, i) => {
      k.querySelectorAll('.gap-block').forEach(g => g.remove());
      if (gapH) { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = gapH + 'px'; k.appendChild(g); }
      const bg = ['#fde68a', '#bfdbfe'][i]; k.dataset.bg = bg; k.style.background = bg;
      k.dataset.radius = String(8 + i * 4); k.style.borderRadius = (8 + i * 4) + 'px';
    });
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    return id;
  }, { pad, gapH });
  return { errs, host };
}
async function plusRow(page, host) {
  await waitStableRect(page, `#${host}`);
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]').click());
}
const look = (page, host) => page.evaluate((host) => {
  const h = document.getElementById(host);
  const cells = [...h.children].filter(k => k.dataset.gridCell === 'true').map(k => ({
    gr: +k.dataset.gr, gc: +k.dataset.gc, grs: +k.dataset.grs, gcs: +k.dataset.gcs, kids: k.children.length, kidIds: [...k.children].map(c => c.id), kidCls: [...k.children].map(c => c.className.split(' ')[0]), sel: k.classList.contains('selected'),
    bg: k.dataset.bg, sbg: k.style.backgroundColor, pad: k.style.padding, padY: k.dataset.padY, padX: k.dataset.padX, rad: k.dataset.radius, srad: k.style.borderRadius, h: k.offsetHeight, id: k.id,
  }));
  return { rows: window.readFrameGrid(h).rows, cells };
}, host);
const strip = ({ gr, grs, kids, kidIds, kidCls, h, id, sel, ...deco }) => deco;   // 꾸밈만(자리·내용·높이·id 뺌)

test('R1 직전 행 px 높이 물려받기 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(({ host }) => window.frameGridSetRowHeight(document.getElementById(host), 0, 120), s);
  await plusRow(page, s.host);
  expect((await look(page, s.host)).rows, 'R1 새 행 = 직전 행 px').toEqual(['120px', '120px']);
  await page.evaluate(() => window.undo());
  expect((await look(page, s.host)).rows.length, '⌘Z 한 번 = ＋ 하나').toBe(1);
  expect(s.errs).toEqual([]);
});

/* R2 따로(지혜맥 짧은 판 · 탑 — 한 test 에 R1 뒤로 묶여 R1 이 먼저 지면 R2 는 바탕에서 안 잼 = 양성대조 없음) */
test('R2 새 행 칸 꾸밈 = 바로 위 칸 · 새 칸 안 블럭 = 위 칸 사본(수·종류 같음 · id 새로) · 칸 id 새로', async ({ page }) => {
  const s = await scene(page);
  await plusRow(page, s.host);
  const L = await look(page, s.host);
  const top = L.cells.filter(k => k.gr === 0), neu = L.cells.filter(k => k.gr === 1);
  expect(neu.length, '[전제] 새 행 칸 둘').toBe(2);
  for (const n of neu) {
    const up = top.find(k => k.gc === n.gc);
    expect(strip(n), `R2 ${n.gc}열 꾸밈 = 위 칸`).toEqual(strip(up));
    expect([n.grs, n.gcs, n.sel], `R2 ${n.gc}열 자리 span 1 · 고름 0`).toEqual([1, 1, false]);
    expect(up.kids, '[전제] 위 칸에 블럭이 있다(scene 이 넣은 gap-block) — 아니면 «베낌» 을 못 잼').toBeGreaterThan(0);
    expect([n.kids, n.kidCls], `R2 ${n.gc}열 새 칸 안 블럭 = 위 칸 사본(수·종류) · d2aa46383`).toEqual([up.kids, up.kidCls]);
    expect(n.kidIds.filter(i => up.kidIds.includes(i)), `R2 ${n.gc}열 베낀 블럭 id 는 위와 다름(새로)`).toEqual([]);
    expect(n.kidIds.every(Boolean), `R2 ${n.gc}열 베낀 블럭 id 있음`).toBe(true);
    expect(n.id === up.id, 'R2 id 새로').toBe(false);
  }
  expect(s.errs).toEqual([]);
});

test('R3 직전 행 auto(내용 높이) → 새 빈 행도 그 그려진 높이', async ({ page }) => {
  const s = await scene(page);   // 칸 = 안쪽 여백 24·24 + 갭 80 = 128
  const h0 = (await look(page, s.host)).cells.find(k => k.gr === 0).h;
  await plusRow(page, s.host);
  const L = await look(page, s.host);
  const n = L.cells.find(k => k.gr === 1);
  expect(Math.abs(n.h - h0), `R3 새 행 높이 ${n.h} ≈ 직전 행 ${h0}`).toBeLessThan(2);
  expect(s.errs).toEqual([]);
});

test('R4 새 그리드 넣자마자 빈 행 = 72 · [+] 새 빈 행 = 72(한 상수 · 9470 ③)', async ({ page }) => {
  const s = await scene(page, { pad: 0, gapH: 0 });   // 빈 칸 · 안쪽 여백 0
  const h0 = (await look(page, s.host)).cells.find(k => k.gr === 0).h;
  expect(h0, 'R4 새 그리드 빈 행 높이').toBe(72);
  await plusRow(page, s.host);
  const n = (await look(page, s.host)).cells.find(k => k.gr === 1);
  expect(n.h, 'R4 [+] 새 빈 행 높이').toBe(72);
  expect(s.errs).toEqual([]);
});

test('R5 옛 문서(칸 min-height 14px) 열기 = 바이트 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2 }); const h = document.getElementById(id);
    [...h.children].forEach(k => { k.style.minHeight = '14px'; });   // 옛 판이 저장한 꼴
    const before = h.outerHTML; const html = sec.outerHTML;
    sec.remove(); c.insertAdjacentHTML('beforeend', html); window.rebindAll();
    await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { before, after: document.getElementById(id).outerHTML };
  });
  expect(r.after, 'R5 옛 문서 바이트 그대로').toBe(r.before);
  expect(errs).toEqual([]);
});
