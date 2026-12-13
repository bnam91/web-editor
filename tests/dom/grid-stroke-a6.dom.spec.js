/* grid-stroke-a6.dom.spec.js — rpqa A6(지디 판정 261129 · 현빈 위임) 그리드 Stroke 절
 *   S1 몸 맨 위 미리셋 한 줄 [모두 · 안쪽 · 바깥 · 가로 · 세로 · 없음] — 있는 키만(cellBorderWidth · cellBorderEdges · blockOutline) · 한 번 = ⌘Z 한 걸음
 *   S2 «블럭 외곽선» = 하위 머리 ＋/−(켜짐이 보임) · 꺼지면 몸(변 고르개) 없음 · ＋ = 네 변
 *   S3 «칸 사이 줄» = 하위 머리 ＋/− · 꺼지면 몸 없음 · ＋ = 경계 모두 · − = 모두 끔
 *   S4 머리 ＋/− = 칸 테두리만(외곽선·칸 사이 줄 키는 안 건드림)
 *   S5 옛 문서 = 패널 열어도 저장 바이트 무변 · 새 키 0
 * 빨강 기대: 8b8307df7 = S1·S2·S3 빨강(미리셋 없음 · 하위 머리 없음 — 몸 컨트롤이 늘 보임 g3#5) · S4·S5 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)

async function scene(page, ds = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (ds) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const inner = document.querySelector('#canvas .section-block .section-inner');
    inner.insertAdjacentHTML('beforeend', '<div class="row" id="a6R" data-layout="stack"></div>');
    const L = (t) => [{ type: 'body', text: t }];
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: L('A') }, { width: 1, lines: L('B') }], rows: [{ height: 'auto' }, { height: 'auto' }] });
    g.id = 'a6G'; Object.assign(g.dataset, ds); document.getElementById('a6R').appendChild(g);
    window.rebindAll?.(); window.renderGridBlock(g);
    window.deselectAll(); g.classList.add('selected'); window.showGridProperties(g);
  }, ds);
  return errs;
}
const keys = (page) => page.evaluate(() => { const d = document.getElementById('a6G').dataset;
  return { w: d.cellBorderWidth ?? null, e: d.cellBorderEdges ?? null, o: d.blockOutline ?? null, col: d.colRuleOn ?? null, row: d.rowRuleOn ?? null }; });
const stroke = (page) => page.locator('.prop-section[data-sec="stroke"]');
const click = (page, sel) => page.evaluate((s) => document.querySelector(s).click(), sel);

test('A6 S1 미리셋 한 줄 — 몸 맨 위 · 여섯 · 각 키 · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await scene(page, { cellBorderWidth: '2' });
  const row = stroke(page).locator('#grd-stroke-preset');
  await expect(row, '★미리셋 줄').toHaveCount(1);
  expect(await row.locator('[data-stroke-preset]').evaluateAll((bs) => bs.map((b) => b.dataset.strokePreset + ':' + b.textContent.trim())))
    .toEqual(['all:All', 'inner:Inner', 'outer:Outer', 'h:H', 'v:V', 'none:None']);   // ★기대 바뀜(s0pos P13 미리셋 영어 · 지디 판 · 탑 261213): 모두·안쪽·바깥·가로·세로·없음 → All·Inner·Outer·H·V·None · 단언 수 같음
  /* 몸 맨 위 = 절 몸 첫 컨트롤 줄 */
  expect(await page.evaluate(() => { const body = document.querySelector('.prop-section[data-sec="stroke"] .prop-sec-body');
    const first = body.querySelector('.prop-row, .prop-type-group'); return first?.closest('#grd-stroke-preset') ? 'preset' : (first?.id || first?.className); }), '★몸 맨 위').toBe('preset');
  const want = {
    inner: { w: '2', e: 'top,vsep', o: null }, h: { w: '2', e: 'top', o: null }, v: { w: '2', e: 'vsep', o: null },
    all: { w: '2', e: null, o: null }, outer: { w: '0', o: 'top,right,bottom,left' }, none: { w: '0', o: null },
  };
  for (const [k, v] of Object.entries(want)) {
    await click(page, `#grd-stroke-preset [data-stroke-preset="${k}"]`);
    const got = await keys(page);
    expect({ w: got.w, ...(k === 'outer' || k === 'none' ? {} : { e: got.e }), o: got.o || null }, `★미리셋 ${k}`).toEqual(v);
    expect(await page.locator(`#grd-stroke-preset [data-stroke-preset="${k}"]`).getAttribute('aria-pressed'), `${k} 켜짐 표시`).toBe('true');
  }
  /* ⌘Z 한 걸음 — 없음 → (바로 앞) 바깥 */
  await page.evaluate(() => window.undo?.());
  expect((await keys(page)).o, '⌘Z 한 번 = 바로 앞 미리셋(바깥)').toBe('top,right,bottom,left');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A6 S2 블럭 외곽선 하위 머리 ＋/− — 꺼짐 = 몸 없음 · ＋ = 네 변 · − = 끔', async ({ page }) => {
  const errs = await scene(page, { cellBorderWidth: '1' });
  await showAny(page, '#grd-outline-on', { want: 'component' });
  const on = page.locator('#panel-right #grd-grid-section #grd-outline-on');   // ② U12 — 외곽선·칸 사이 줄 하위 머리 = Component «Grid» 절(stroke 절엔 없다)
  await expect(on, '★외곽선 하위 머리 ＋/−').toHaveCount(1);
  expect(await on.isChecked()).toBe(false);
  await expect(page.locator('#grd-outline-group'), '★꺼짐 = 변 고르개 없음(g3#5)').toHaveCount(0);
  await click(page, '#grd-outline-on');
  expect((await keys(page)).o).toBe('top,right,bottom,left');
  await expect(page.locator('#grd-outline-group'), '켬 = 변 고르개').toHaveCount(1);
  expect(await page.locator('#grd-outline-on').isChecked()).toBe(true);
  await click(page, '#grd-outline-on');
  expect((await keys(page)).o || null).toBeNull();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A6 S3 칸 사이 줄 하위 머리 ＋/− — 꺼짐 = 몸 없음 · ＋ = 경계 모두 · − = 모두 끔', async ({ page }) => {
  const errs = await scene(page, {});
  await showAny(page, '#grd-rule-on', { want: 'component' });
  const on = page.locator('#panel-right #grd-grid-section #grd-rule-on');
  await expect(on, '★칸 사이 줄 하위 머리 ＋/−').toHaveCount(1);
  await expect(page.locator('#grd-rule-body'), '★꺼짐 = 몸 없음').toHaveCount(0);
  await click(page, '#grd-rule-on');
  const k = await keys(page);
  expect([k.col, k.row]).toEqual(['1', '1']);
  await expect(page.locator('#grd-rule-body'), '켬 = 몸').toBeVisible();
  await click(page, '#grd-rule-on');
  const k2 = await keys(page);
  expect([k2.col, k2.row].some((v) => /1/.test(v || '')), '− = 경계 모두 끔(모두 끈 목록은 빈 값으로 접힌다)').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A6 S4 머리 ＋/− = 칸 테두리만', async ({ page }) => {
  const errs = await scene(page, { cellBorderWidth: '2', blockOutline: 'top,bottom', colRuleOn: '1' });
  await click(page, '#grd-stroke-on');
  expect(await keys(page)).toEqual({ w: '0', e: null, o: 'top,bottom', col: '1', row: null });
  await click(page, '#grd-stroke-on');
  const k = await keys(page);   /* 다시 켠 굵기 = 옛 동작(지난 굵기 아님 · 0 이면 1) — A6 밖 · 여기선 «다른 키 무변»만 */
  expect({ on: Number(k.w) > 0, e: k.e, o: k.o, col: k.col }).toEqual({ on: true, e: null, o: 'top,bottom', col: '1' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A6 S5 옛 문서 — 패널 열고 저장 바이트 무변', async ({ page }) => {
  const errs = await scene(page, { cellBorderWidth: '1', cellBorderEdges: 'top', blockOutline: 'left', colRuleOn: '1', rowRuleOn: '0' });
  const a = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { const g = document.getElementById('a6G'); g.classList.add('selected'); window.showGridProperties(g); window.deselectAll(); });
  const b = await page.evaluate(() => window.serializeProject());
  expect(b === a, '저장 바이트 무변').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
