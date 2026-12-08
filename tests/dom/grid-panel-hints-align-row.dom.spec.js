/* grid-panel-hints-align-row.dom.spec.js — 12478 옛 그리드 블럭 우측 패널 두 줄(현빈 12478 · 지디 판정 261205)
 *   ⑴ 342 GRID-PANEL-REMOVE-HINTS-01 — Layout 절 그리드 피커 밑 .prop-hint 둘 걷기
 *        «줄이면 잘린 칸 내용은 사라진다 (⌘Z 복원)» · «행 높이는 «최소» — 내용이 크면 늘어난다»(rows ≥ 2)
 *        (js/props/prop-grid.js:4170 · 현빈 11612 · 12108 «패널 안 힌트 0» 과 같은 뜻)
 *   ⑵ 340 GRID-PANEL-ALIGN-ONE-ROW-01 — Layout 절 가로 정렬 · 세로 정렬 두 .prop-row(:4178 · :4186) → 한 줄
 *        꼴 = Position 절 Alignment(js/props/_helpers.js:363 floatAlignRowHTML — .prop-field-label 위 + .prop-row 하나 안 .prop-align-group 둘)
 *        라벨 = «Cell alignment»(지디 ⓐ — Position «Alignment» 와 한 패널에 같은 이름 둘 금지) · 두 묶음 title «가로 · 모든 열» / «세로 · 블록» 뜻 그대로
 *        범위 = data-scope 를 각 묶음으로(지디 ⓑ) — 열 칩이면 세로 묶음만 숨고 줄은 남는다 · 블록 칩이면 가로 묶음만 숨는다
 *   블럭 셋(지디 ⓒ) — grid · duo · infographic 은 같은 showGridProperties 패널.
 * ⛔고정 대기 0(tests/unit/dom-fixed-wait-census). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* 그리드 2×2(행 둘 = 둘째 힌트가 뜨는 꼴) — grid-scope-chips 와 같은 장면 */
async function gridScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="kS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="row" id="kR" data-layout="stack"></div></div></div>');
    const L = (t) => [{ type: 'body', text: t }];
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: L('칸0') }, { width: 1, lines: L('칸1') }], rows: [{ height: 'auto' }, { height: 'auto' }] });
    g.id = 'kG'; document.getElementById('kR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.applyZoom?.(100);
    window.showGridProperties(g, null);
  });
  return errs;
}
/* duo · infographic — 새 섹션에 넣고 그 패널(rpqa-g3-0913 open 과 같은 꼴) */
async function addScene(page, add) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.grid-block')); (0, eval)(add);
    const b = [...sec.querySelectorAll('.grid-block')].find((x) => !before.has(x)); if (!b) throw new Error('새 grid-block 없음');
    window.showGridProperties(b, null);
  }, add);
  return errs;
}
const KINDS = [['grid', (p) => gridScene(p)], ['duo', (p) => addScene(p, 'window.addDuoBlock()')], ['infographic', (p) => addScene(p, 'window.addInfographicBlock()')]];

const hints = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-hint')].map((e) => e.textContent.trim())
  .filter((t) => /잘린 칸 내용|내용이 크면 늘어난다/.test(t)));
const alignRow = (page) => page.evaluate(() => {
  const h = document.getElementById('grd-halign-group'), v = document.getElementById('grd-valign-group');
  const rh = h?.closest('.prop-row'), rv = v?.closest('.prop-row'), lab = rh?.previousElementSibling;
  return {
    has: [!!h, !!v], oneRow: !!rh && rh === rv,
    label: lab?.classList.contains('prop-field-label') ? lab.textContent.trim() : null,
    rowLabels: rh ? rh.querySelectorAll('.prop-label').length : null,
    title: [h?.getAttribute('title') || '', v?.getAttribute('title') || ''],
    scope: [h?.dataset.scope || null, v?.dataset.scope || null],
  };
});
const shown = (page, sel) => page.evaluate((sel) => { const el = document.querySelector(sel); return !!el && !!el.offsetParent; }, sel);

for (const [name, scene] of KINDS) {
  test(`H1 ${name} ⑴ Layout 힌트 둘 0(잘린 칸 내용 · 행 높이 최소)`, async ({ page }) => {
    const errs = await scene(page);
    expect(await page.evaluate(() => !!document.getElementById('grd-grid-picker')), '[전제] 그리드 피커(Layout 절) 그려짐').toBe(true);
    expect(await hints(page)).toEqual([]);
    expect(errs).toEqual([]);
  });

  test(`A1 ${name} ⑵ 가로·세로 정렬 = 한 줄 · 라벨 «Cell alignment» · 묶음 title 뜻 그대로`, async ({ page }) => {
    const errs = await scene(page);
    const r = await alignRow(page);
    expect(r.has, '[전제] 가로·세로 묶음 둘 다 있음').toEqual([true, true]);
    expect({ oneRow: r.oneRow, label: r.label, rowLabels: r.rowLabels }, JSON.stringify(r)).toEqual({ oneRow: true, label: 'Cell alignment', rowLabels: 0 });
    expect(r.title[0], '가로 묶음 title').toMatch(/가로.*모든 열/);
    expect(r.title[1], '세로 묶음 title').toMatch(/세로.*블록/);
    expect(errs).toEqual([]);
  });
}

test('S1 grid ⑵ 범위 = 묶음마다 — 열 칩: 가로 보임 · 세로만 숨음 · 블록 칩: 세로 보임 · 가로만 숨음', async ({ page }) => {
  const errs = await gridScene(page);
  const r = await alignRow(page);
  expect(r.scope, 'data-scope 가 각 묶음에').toEqual(['col', 'block']);
  await page.click('#grd-scope-col');
  await expect.poll(() => page.evaluate(() => document.getElementById('grd-scope-chips').dataset.filter)).toBe('col');
  expect([await shown(page, '#grd-halign-group'), await shown(page, '#grd-valign-group')], '열 칩').toEqual([true, false]);
  await page.click('#grd-scope-col');   // 풀기
  await page.click('#grd-scope-block');
  await expect.poll(() => page.evaluate(() => document.getElementById('grd-scope-chips').dataset.filter)).toBe('block');
  expect([await shown(page, '#grd-halign-group'), await shown(page, '#grd-valign-group')], '블록 칩').toEqual([false, true]);
  expect(errs).toEqual([]);
});

/* ══ 340 회송(미카사 95판 G2 덧 2 · 지디 261205) — «행»·«글줄» 칩 = 두 묶음 다 숨는데 «Cell alignment» 이름만 남음(그리드·인포그래픽)
 *   기대: 두 묶음이 다 숨으면 줄째(라벨 포함) 숨김 · «열»/«블록» 칩은 라벨 + 그 묶음만 보임(지나친 숨김 막기).
 *   글자 줄을 골라(getGridModel 첫 text 줄 · showGridProperties) 글줄 칩을 켠 뒤 칩은 진짜 클릭 · 꺼진 칩(1행이면 행)은 건너뜀. */
const cellAlignShown = (page) => page.evaluate(() => {
  const vis = (el) => !!el && el.getClientRects().length > 0;
  const h = document.getElementById('grd-halign-group'), v = document.getElementById('grd-valign-group');
  const row = h?.closest('.prop-row'), lab = row?.previousElementSibling;
  return { label: lab?.classList.contains('prop-field-label') ? vis(lab) : null, row: vis(row), h: vis(h), v: vis(v) };
});
for (const [name, scene] of KINDS) {
  test(`A2 ${name} ⑵ 칩 범위 — 행·글줄 칩 = 줄째(라벨 포함) 숨김 · 열·블록 칩 = 라벨 + 그 묶음`, async ({ page }) => {
    const errs = await scene(page);
    const addr = await page.evaluate(() => {
      const b = document.querySelector('#canvas .grid-block'); const m = window.getGridModel(b);
      for (let r = 0; r < m.cells.length; r++) for (let c = 0; c < m.cells[r].length; c++) {
        const li = (m.cells[r][c].lines || []).findIndex((l) => typeof l?.text === 'string');
        if (li >= 0) { window.showGridProperties(b, { r, c, li }); return { r, c, li }; }
      }
      return null;
    });
    expect(addr, '[전제] 글자 줄을 골랐다').not.toBe(null);
    const want = { row: { label: false, row: false, h: false, v: false }, line: { label: false, row: false, h: false, v: false },
      col: { label: true, row: true, h: true, v: false }, block: { label: true, row: true, h: false, v: true } };
    const got = {};
    for (const s of ['row', 'line', 'col', 'block']) {
      if (await page.evaluate((s) => document.getElementById('grd-scope-' + s)?.disabled !== false, s)) continue;
      await page.click('#grd-scope-' + s);
      await expect.poll(() => page.evaluate(() => document.getElementById('grd-scope-chips')?.dataset.filter ?? null)).toBe(s);
      got[s] = await cellAlignShown(page);
      await page.click('#grd-scope-' + s);   // 풀기
      await expect.poll(() => page.evaluate(() => document.getElementById('grd-scope-chips')?.dataset.filter ?? null)).toBe(null);
    }
    console.log(`DBG A2 ${name} ${JSON.stringify(addr)} ${JSON.stringify(got)}`);
    expect(Object.keys(got), '[전제] 글줄 칩은 켜져 있다').toContain('line');
    for (const s of Object.keys(got)) expect(got[s], `★${s} 칩`).toEqual(want[s]);
    expect(await cellAlignShown(page), '풀면 다 보임').toEqual({ label: true, row: true, h: true, v: true });
    expect(errs).toEqual([]);
  });
}
