/* grid-panel-hints-align-row.dom.spec.js — 12478 옛 그리드 블럭 우측 패널 두 줄(현빈 12478 · 지디 판정 261205)
 *   ⑴ 342 GRID-PANEL-REMOVE-HINTS-01 — Layout 절 그리드 피커 밑 .prop-hint 둘 걷기
 *        «줄이면 잘린 칸 내용은 사라진다 (⌘Z 복원)» · «행 높이는 «최소» — 내용이 크면 늘어난다»(rows ≥ 2)
 *        (js/props/prop-grid.js:4170 · 현빈 11612 · 12108 «패널 안 힌트 0» 과 같은 뜻)
 *   ⑵ 340 GRID-PANEL-ALIGN-ONE-ROW-01 — Layout 절 가로 정렬 · 세로 정렬 두 .prop-row(:4178 · :4186) → 한 줄
 *        꼴 = Position 절 Alignment(js/props/_helpers.js:363 floatAlignRowHTML — .prop-field-label 위 + .prop-row 하나 안 .prop-align-group 둘)
 *        라벨 = «Cell alignment»(지디 ⓐ — Position «Alignment» 와 한 패널에 같은 이름 둘 금지) · 두 묶음 title «가로 · 모든 열» / «세로 · 블록» 뜻 그대로
 *        범위 = data-scope 를 각 묶음으로(지디 ⓑ) — 열 칩이면 세로 묶음만 숨고 줄은 남는다 · 블록 칩이면 가로 묶음만 숨는다
 *   ★기대 바뀜(C8 A · 37b2a8c65 · 현빈 13077 · 탑 (가) · 12829 · HINTS-ALIGN-ROW-SORT ⓐ · 지디 OK): 340 «한 줄 + Cell alignment» → 가로 = Component Content 끝(라벨 «가로 정렬») · Layout = 세로 3 만(라벨 0). A1·A2 = 새 자리·라벨·범위로(단언 수·뜻 지킴 · 대상 고르개 13678 = A2)
 *   블럭 셋(지디 ⓒ) — grid · duo · infographic 은 같은 showGridProperties 패널.
 * ⛔고정 대기 0(tests/unit/dom-fixed-wait-census). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { toChild } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변
const { rpTab } = require('./_comp-tab.js');   // 가로 정렬 = Component Content 끝(data-sec=content) · 세로 3 = Layout(Design) — 칸 보이기·잼 전에 그 탭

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
  const rh = h?.closest('.prop-row'), sec = (e) => e?.closest('#panel-right .prop-section[data-sec]')?.dataset.sec ?? null;
  return {
    has: [!!h, !!v],
    sec: [sec(h), sec(v)],   // 새 설계(C8 A · 13077) — 가로 = Component Content · 세로 = Layout
    hLabel: rh?.querySelector(':scope > .prop-label')?.textContent.trim() ?? null,   // 가로 줄 라벨
    cellAlignLabels: [...document.querySelectorAll('#panel-right .prop-field-label, #panel-right .prop-label')].filter((e) => /Cell alignment/i.test(e.textContent)).length,
    title: [h?.getAttribute('title') || '', v?.closest('[title]')?.getAttribute('title') || ''],   // 세로 title = 묶음 감싸개(div[role=group])
    scope: [h?.closest('[data-scope]')?.dataset.scope || null, v?.closest('[data-scope]')?.dataset.scope || null],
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

  test(`A1 ${name} ⑵ 가로·세로 정렬 = 새 설계 자리(가로 Content · 세로 Layout) · 라벨 «Cell alignment» 0 · 묶음 title 뜻 그대로`, async ({ page }) => {
    const errs = await scene(page);
    const r = await alignRow(page);
    expect(r.has, '[전제] 가로·세로 묶음 둘 다 있음').toEqual([true, true]);
    /* ★기대 바뀜(C8 A · 37b2a8c65 · 현빈 13077 «2줄 → 1줄» · 탑 (가) · 12829 · HINTS-ALIGN-ROW-SORT ⓐ) — 옛 340(12-05) = Layout 한 줄 + 라벨 «Cell alignment» → 가로 = Component Content 끝(라벨 «가로 정렬» · 열 범위) · Layout = 블록 범위 세로 3 만(라벨 0) */
    expect({ sec: r.sec, hLabel: r.hLabel, cellAlignLabels: r.cellAlignLabels }, JSON.stringify(r)).toEqual({ sec: ['content', 'layout'], hLabel: 'Alignment', cellAlignLabels: 0 });
    expect(r.scope, '묶음 범위 — 가로 col · 세로 block').toEqual(['col', 'block']);
    expect(r.title[0], '가로 묶음 title').toMatch(/Horizontal alignment.*all columns/);
    expect(r.title[1], '세로 묶음 title').toMatch(/Vertical align.*block/);   // ★낡음 갈음(f3 감사 261219) — c36ed65dc 공용 P13 낱말 영어(«세로 정렬 · 블록» → «Vertical align · block») · 뜻 같음 · 옛 /세로.*블록/
    expect(errs).toEqual([]);
  });
}

/* ★기대 바뀜(② U2 · 345 grid v1.1 현빈 OK 13678 · DESIGN-② D6 · 현빈 11848 «못 받는 칸 = 흐림») — 옛 스코프칩(숨김) → «대상» 고르개(#grd-target · 흐림+까닭).
 *   묶음 범위 무변: 가로 = 'col'(블럭·열에서 산 칸) · 세로 = 'block'(블럭만) · 어느 대상에서도 라벨·줄·두 묶음은 안 숨는다. 행·열·칸 대상은 칸을 고른 뒤에만 있어 글자 줄을 고르고 잰다. */
const cellAlignState = (page) => page.evaluate(() => {
  const vis = (el) => !!el && el.getClientRects().length > 0;
  const h = document.getElementById('grd-halign-group'), v = document.getElementById('grd-valign-group');
  const row = h?.closest('.prop-row');
  const st = (g) => { if (!vis(g)) return '숨음'; const b = [...g.querySelectorAll('button')]; return b.every((x) => !x.disabled) ? '산' : b.every((x) => x.disabled && x.getAttribute('aria-disabled') === 'true' && x.title) ? '흐림' : '섞임'; };
  return { row: vis(row), h: st(h), v: st(v) };   // 라벨은 A1 이 맡는다
});
/* 가로(Content) · 세로(Layout) 가 다른 탭이라 둘을 탭마다 잰다 — row = 가로 줄이 늘 보임 · v = 세로 묶음 상태 */
const cellAlignBoth = async (page) => {
  await rpTab(page, 'component'); const a = await cellAlignState(page);
  await rpTab(page, 'design'); const b = await cellAlignState(page);
  return { row: a.row, h: a.h, v: b.v };
};
for (const [name, scene] of KINDS) {
  test(`A2 ${name} ⑵ 대상 범위 — 줄은 늘 보이고 못 받는 묶음만 흐림`, async ({ page }) => {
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
    const scope = await page.evaluate(() => ['grd-halign-group', 'grd-valign-group'].map((id) => document.getElementById(id)?.closest('[data-scope]')?.dataset.scope));
    expect(scope, 'data-scope = 가로 col · 세로 block(C8 부터 세로는 묶음 감싸개에)').toEqual(['col', 'block']);
    /* ★기대 바뀜(0.9.14.1 · 현빈 15546 «섹션 빼고 Layout 절 보이는 정렬 단추 0» · 지디 판) — 세로 묶음(#grd-valign-group · Layout) = 숨음(숨은 릴레이) · 세로 정렬 = Position «안의 블럭 정렬» 줄 t·m·b(대상 블럭에서 산 · 아래 따로 잼) */
    const want = { block: ['산', '숨음'], all: ['흐림', '숨음'], row: ['흐림', '숨음'], col: ['산', '숨음'], cell: ['흐림', '숨음'] };
    for (const [t, [h, v]] of Object.entries(want)) {
      await page.selectOption('#grd-target', t);
      await expect(page.locator('#grd-target')).toHaveValue(t);
      expect(await cellAlignBoth(page), `★대상 ${t}`).toEqual({ row: true, h, v });
    }
    /* 세로 정렬 새 자리 — 대상 블럭 · Position «안의 블럭 정렬» 줄 t·m·b 산(옛 세로 묶음 block «산» 자리) */
    await page.selectOption('#grd-target', 'block'); await rpTab(page, 'design'); await toChild(page);
    expect(await page.evaluate(() => ['t', 'm', 'b'].map((k) => { const b = document.querySelector(`#panel-right [data-float-align-row="child"] [data-float-align="${k}"]`); return !!b && b.getClientRects().length > 0 && !b.disabled; })), '★대상 block 세로 = Position 안의 블럭 줄 t·m·b 산').toEqual([true, true, true]);
    expect(errs).toEqual([]);
  });
}

/* ★A3(탑 · 지디 판 · 네갭 짚음 · 0.9.14.1) — 대상 block 밖(col·row·cell·all) = Position «안의 블럭 정렬» 줄도 막힘(근거 자리 = prop-grid.js _grdApplyTarget 훑기 · Position 몸 data-scope="block")
 *   ① 자식 모드 둔 채 대상 바꿈: 보이는 자식 줄 여섯 · 토글 둘 · 사슬 = disabled 또는 aria-disabled + title 빈 글 0 · 세로 b 진짜 누름 = 세로 값 무변
 *   ② 나 모드 둔 채 대상 바꿈: 토글 «자식» 진짜 누름 = 줄 안 바뀜(template 속 자식 줄은 훑기에 안 걸림 → 꺼낼 길 막힘을 잼) · 세로 값 무변
 *   누름 = page.mouse(막힌 칸이라 맞힌 요소 단언 없이 좌표만 · 앱이 거르는지 잼) · 세로 값 = 블럭 dataset.valign + 열/칸 JSON "valign" */
const vOf = (page) => page.evaluate(() => { const b = document.querySelector('#canvas .grid-block'); return JSON.stringify({ valign: b.dataset.valign ?? null, over: [...((b.dataset.cols || '') + (b.dataset.cells || '')).matchAll(/"valign":"(\w+)"/g)].map((m) => m[1]) }); });
const pickLine = (page) => page.evaluate(() => {
  const b = document.querySelector('#canvas .grid-block'); const m = window.getGridModel(b);
  for (let r = 0; r < m.cells.length; r++) for (let c = 0; c < m.cells[r].length; c++) { const li = (m.cells[r][c].lines || []).findIndex((l) => typeof l?.text === 'string'); if (li >= 0) { window.showGridProperties(b, { r, c, li }); return true; } }
  return false;
});
const mouseAt = async (page, sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); expect(b, `[전제] ${sel} 자리 있음`).not.toBe(null); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };
const blocked = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right [data-float-align-row="child"] [data-float-align], #panel-right [data-align-target-v], #panel-right [data-align-text-chain]')]
  .filter((b) => b.getClientRects().length > 0)
  .map((b) => `${b.dataset.floatAlign || b.dataset.alignTargetV || 'chain'}:${(b.disabled || b.getAttribute('aria-disabled') === 'true') && !!(b.title || '').trim() ? '막힘' : `산«${b.title || ''}»`}`));
for (const [name, scene] of KINDS) {
  for (const t of ['col', 'row', 'cell', 'all']) {
    test(`A3 ${name} 대상 ${t} — ① 자식 모드: 자식 줄·토글·사슬 막힘 · 세로 누름 무변 ② 나 모드: 토글 눌러도 줄 안 바뀜 · 값 무변`, async ({ page }) => {
      const errs = await scene(page);
      expect(await pickLine(page), '[전제] 글자 줄을 골랐다').toBe(true);
      await page.selectOption('#grd-target', 'block'); await rpTab(page, 'design');
      await toChild(page);   // ① 자식 모드(대상 block 에서 진짜 누름)
      await page.selectOption('#grd-target', t); await expect(page.locator('#grd-target')).toHaveValue(t); await rpTab(page, 'design');
      await expect(page.locator('#panel-right [data-float-align-row="child"]'), `[전제] ${t} 자식 모드 줄 그대로 보임`).toBeVisible();
      const b1 = await blocked(page);
      expect(b1.length, `[전제] 잰 칸 수(자식 6 · 토글 1 · 사슬 1 · #302 뜻 바뀜: 옛 토글 2 = 9) ${b1}`).toBe(8);
      expect(b1.filter((x) => !x.endsWith('막힘')), `★${name} 대상 ${t} 자식 모드 = 다 막힘(disabled/aria-disabled + title)`).toEqual([]);
      const v0 = await vOf(page);
      await mouseAt(page, '#panel-right [data-float-align-row="child"] [data-float-align="b"]');
      expect(await vOf(page), `★${name} 대상 ${t} 자식 줄 세로 b 누름 = 세로 값 무변`).toBe(v0);
      /* ② 나 모드 — 새 장면 */
      await scene(page); expect(await pickLine(page), '[전제] 글자 줄을 골랐다(②)').toBe(true);
      await page.selectOption('#grd-target', t); await expect(page.locator('#grd-target')).toHaveValue(t); await rpTab(page, 'design');
      await expect(page.locator('#panel-right [data-align-target-v="child"]'), `[전제] ${t} 나 모드 = 토글 끔(#302 뜻 바뀜 · 옛 = self 켜짐)`).toHaveAttribute('aria-pressed', 'false');
      const w0 = await vOf(page);
      await mouseAt(page, '#panel-right [data-align-target-v="child"]');
      expect(await page.locator('#panel-right [data-float-align-row="child"]').count(), `★${name} 대상 ${t} 나 모드 토글 «자식» 눌러도 줄 안 바뀜`).toBe(0);
      expect(await vOf(page), `★${name} 대상 ${t} 나 모드 토글 누름 = 세로 값 무변`).toBe(w0);
      expect(errs).toEqual([]);
    });
  }
}
