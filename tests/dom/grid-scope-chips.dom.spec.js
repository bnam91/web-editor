/* grid-scope-chips.dom.spec.js — 그리드 패널 ⑥ «대상» 기억 + GRID-PANEL-EMPTY-TYPOGRAPHY-TITLE-ONLY-01 · prop-hint ≤2 · 틀(data-sec) 이관.
 *   ★기대 바뀜(② U2 · 345 grid v1.1 현빈 OK 13678 · DESIGN-② D6) — 스코프칩(블록·열·행·글줄) 걷힘 → #grd-target 고르개.
 *   옛 S1·S1b·S2·S3(칩 모양·누름·숨김)은 걷음 — 고르개 값·흐림은 grid-dc-0914 T1·T2. 파일 이름은 이력 때문에 그대로.
 * 양성대조(되돌리면 빨강):
 *   S4 ← showGridProperties 의 `if (addrArg === null) _grdScopeFilter.delete(block)` 를 지우면 → 재선택 뒤 대상 남음 빨강.
 *   S5 ← _grdTypoParts 의 `if (!hit) return { typo: '', fill: '' }` 를 옛 「Typography 제목만」 절로 되돌리면 빨강.
 *   S6 ← 지운 힌트 하나(예: 「행/열 사이 간격(px)」)를 되살리면 줄 선택 상태 prop-hint 3 → 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)

async function scene(page, { rows = 2, cols = 2 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(({ rows, cols }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="kS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="row" id="kR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:200px"></div></div></div>');
    const L = (t) => [{ type: 'body', text: t }, { type: 'image' }];
    const { block: g } = window.makeGridBlock({ cols: Array.from({ length: cols }, (_, i) => ({ width: 1, lines: L('칸' + i) })), rows: Array.from({ length: rows }, () => ({ height: 'auto' })) });
    g.id = 'kG'; document.getElementById('kR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.applyZoom?.(100);
  }, { rows, cols });
  return errs;
}
const open = (page, addr) => page.evaluate((addr) => window.showGridProperties(document.getElementById('kG'), addr), addr);
const shown = (page, sel) => page.evaluate((sel) => { const el = document.querySelector(sel); return !!el && !!el.offsetParent; }, sel);
const target = (page) => page.locator('#grd-target');

test('S4 «대상» 은 다시 그려도 유지(updateGridBlock) · 명시적 null 재선택이면 처음 값', async ({ page }) => {
  const errs = await scene(page);
  await open(page, null);
  await page.selectOption('#grd-target', 'all');
  await page.evaluate(() => window.updateGridBlock('kG', { colGap: 30 }));
  await expect(target(page), '★다시 그려도 유지').toHaveValue('all');
  await open(page, null);
  await expect(target(page), '★재선택 = 처음 값').toHaveValue('block');
  expect(errs).toEqual([]);
});

test('S5 GRID-PANEL-EMPTY-TYPOGRAPHY-TITLE-ONLY-01 — 블럭만 고르면 Typography 절 없음(빈 제목 머리 0) · 글자 줄을 고르면 있음', async ({ page }) => {
  const errs = await scene(page);
  await open(page, null);
  const r = await page.evaluate(() => ({
    sec: !!document.querySelector('#panel-right .panel-body > [data-sec="typography"]'),
    bare: [...document.querySelectorAll('#panel-right .panel-body .prop-section')].filter(s => s.querySelector(':scope > .prop-section-title')?.textContent.trim() === 'Typography' && s.querySelectorAll('input,select,button').length === 0).length,
  }));
  expect(r, '★빈 Typography 머리').toEqual({ sec: false, bare: 0 });
  await open(page, { r: 0, c: 0, li: 0 });
  expect(await page.evaluate(() => !!document.querySelector('#panel-right .panel-body > [data-sec="typography"] #grd-typo-size-number')), '글자 줄 = Typography 절 안 크기 칸').toBe(true);
  expect(errs).toEqual([]);
});

test('S6 prop-hint ≤ 2 · 라벨과 같은 title 0 — 블럭·글자 줄·그림 줄·빈 칸 상태 전부', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => window.updateGridBlock('kG', { patchCell: { r: 1, c: 1, lines: [] } }));
  const out = {};
  for (const [n, a] of [['block', null], ['text', { r: 0, c: 0, li: 0 }], ['image', { r: 0, c: 0, li: 1 }], ['empty', { r: 1, c: 1, li: null }]]) {
    await open(page, a);
    out[n] = await page.evaluate(() => {
      const body = document.querySelector('#panel-right .panel-body');
      return {
        hints: body.querySelectorAll('.prop-hint').length,
        dupTitle: [...body.querySelectorAll('.prop-label[title]')].filter(l => l.title.trim() === l.textContent.trim()).map(l => l.title),
      };
    });
  }
  /* L2 — 옛 전제: 글자 줄 = 2(요약 + 「줄이면 잘린…」 · 꽉 참). ★342 요청 바뀜 · 지디 허락(현빈 12478) — 「줄이면 잘린…」을 걷어 이제 요약 1 뿐.
     «≤ 2» 단언은 그대로 · 걷힌 힌트가 돌아오면 이 전제(1)가 빨강 — 342 문구 자체는 grid-panel-hints-align-row H1 이 지킨다. */
  expect(out.text.hints, '[전제] 글자 줄 상태 = 힌트 1(요약 · 342 걷힘 뒤)').toBe(1);
  for (const [n, r] of Object.entries(out)) {
    expect(r.hints, `★${n}: prop-hint ${r.hints} > 2`).toBeLessThanOrEqual(2);
    expect(r.dupTitle, `★${n}: 라벨을 되풀이하는 title`).toEqual([]);
  }
  expect(errs).toEqual([]);
});

/* S6b ★342 요청 바뀜 · 지디 허락(현빈 12478 · 지디 (가) 261205) — grid · duo · infographic «글자 줄» 상태에 342 두 문구 0.
 *   전제 = 힌트 1(줄 요약 span#grd-line-summary — 342 문구 아님 · 다른 칸 · 요청 밖) · «≤ 2» 는 S6 그대로.
 *   H1(grid-panel-hints-align-row)은 블럭 상태만 잰다 → 글자 줄 상태는 여기서. 패널은 showGridProperties 로 연다(누름 0).
 *   양성대조: 바탕 67612f6bf(342 전) = 「줄이면 잘린 칸 내용은 사라진다」가 남아 빨강. */
async function kindScene(page, add) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.grid-block')); (0, eval)(add);
    const b = [...sec.querySelectorAll('.grid-block')].find((x) => !before.has(x)); if (!b) throw new Error('새 grid-block 없음');
    b.id = 'kG';
  }, add);
  return errs;
}
const HINT342 = /잘린 칸 내용|내용이 크면 늘어난다/;
for (const [name, mk] of [['grid', (p) => scene(p)], ['duo', (p) => kindScene(p, 'window.addDuoBlock()')], ['infographic', (p) => kindScene(p, 'window.addInfographicBlock()')]]) {
  test(`S6b ${name} 글자 줄 상태 — 342 두 문구 0 · 힌트 1(줄 요약) · ≤ 2`, async ({ page }) => {
    const errs = await mk(page);
    const addr = await page.evaluate(() => {   // 모델에서 첫 글자 줄(text 가 있는 줄)
      const m = window.getGridModel(document.getElementById('kG'));
      for (let r = 0; r < m.cells.length; r++) for (let c = 0; c < m.cells[r].length; c++) {
        const li = (m.cells[r][c].lines || []).findIndex((l) => typeof l?.text === 'string');
        if (li >= 0) return { r, c, li };
      }
      return null;
    });
    expect(addr, '[전제] 글자 줄이 있다').not.toBe(null);
    await open(page, addr);
    const r = await page.evaluate((src) => {
      const body = document.querySelector('#panel-right .panel-body'); const hs = [...body.querySelectorAll('.prop-hint')];
      return { typo: !!body.querySelector('[data-sec="typography"] #grd-typo-size-number'), n: hs.length,
        summary: hs.length === 1 && hs[0].id === 'grd-line-summary', h342: hs.map((h) => h.textContent.trim()).filter((t) => new RegExp(src).test(t)) };
    }, HINT342.source);
    expect(r.typo, '[전제] 글자 줄 상태(Typography 크기 칸)').toBe(true);
    expect(r.h342, '★342 두 문구 0').toEqual([]);
    expect(r.n, '★prop-hint ≤ 2').toBeLessThanOrEqual(2);
    expect({ n: r.n, summary: r.summary }, '[전제] 힌트 1 = 줄 요약').toEqual({ n: 1, summary: true });
    expect(errs).toEqual([]);
  });
}

/* S7 ★기대 바뀜(② U4 · DESIGN-② D3) — #grd-cell-body 접이는 걷혔다: 칸 여백·모서리·배경은 제 표준 절(Padding·Appearance·Fill)에 있어 판정에 안 걸리고, 딴 절(Content)로 옮기면 빨강.
 *   양성대조 그 자체: 칸 여백 줄(#grd-cell-padding)을 몸통 밖(Content 절 몸 바로 아래)으로 옮기면 judgePanel 이 「소유 위반: grd-cell-padding」을 낸다.
 *   (이 단언이 빨강이면 = 제외가 id/접두 전역으로 새고 있다.) */
const { loadSectionSpec, readPanel, judgePanel } = require('./_panel-sections.js');
test('S7 ★하위 접기 안 = 제외 · 밖으로 옮기면 소유 위반(그릇 단위 제외의 양성대조)', async ({ page }) => {
  const errs = await scene(page);
  const SPEC = loadSectionSpec();
  await open(page, { r: 0, c: 0, li: 0 });
  const inside = judgePanel(await readPanel(page), SPEC).filter(v => /grd-cell-(padding|radius|bg)\b/.test(v));
  expect(inside, '[전제] 표준 절에 있는 칸 여백·모서리·배경은 위반 0').toEqual([]);
  await page.evaluate(() => {
    const row = document.getElementById('grd-cell-padding').closest('.prop-row');
    document.querySelector('#panel-right .panel-body > [data-sec="content"] > .prop-sec-body').appendChild(row);
  });
  const outside = judgePanel(await readPanel(page), SPEC);
  expect(outside.join(' | '), '★Content 로 옮긴 칸 여백을 못 잡는다 — 제외가 전역으로 샌다').toContain('소유 위반: grd-cell-padding');
  expect(errs).toEqual([]);
});

/* S8 ★대상 × 고른 것 전수 — 페이지 에러 0 (U5 평가자 교차 지적: 조건부 마크업을 null 가드 없이 찾는 배선은 «기본 아닌 상태»에서만 죽는다).
 *   고른 것 7: 블럭 · 블럭(배경 켬 = Effects 절) · 글자 줄 · 그림 줄 · 원 그림 줄(원 효과) · 빈 칸 · 중첩(두 칸) 안 줄 — 열/행은 대상(row/col)으로 덮는다.
 *   대상 5: block · all · row · col · cell(없는 값 = 건너뜀을 센다 — 블럭만 고른 상태). 각 판 뒤 updateGridBlock 으로 한 번 더 그려 «대상이 걸린 채 재배선»도 지난다.
 *   양성대조: prop-grid.js 의 `document.getElementById('grd-nest-outer-btn')?.addEventListener` 에서 `?.` 를 `.` 로 바꾸면
 *     중첩 아닌 상태 전부에서 TypeError → 이 시험 빨강(errs ≠ []). */
test('S8 ★대상 5 × 고른 것 7 — 페이지 에러 0 · 판마다 패널이 섰다', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="kS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="row" id="kR" data-layout="stack"></div></div></div>');
    const { block: g } = window.makeGridBlock({ cols: [
      { width: 1, lines: [{ type: 'body', text: 'T' }, { type: 'image' }, { type: 'duo', cols: [{ width: 1, lines: [{ type: 'body', text: 'IN-A' }] }, { width: 1, lines: [{ type: 'body', text: 'IN-B' }] }] }, { type: 'image', imgShape: 'circle' }] },
      { width: 1, lines: [] },
    ], rows: [{ height: 'auto' }, { height: 'auto' }] });
    g.id = 'kG'; document.getElementById('kR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g);
  });
  const KINDS = [['block', null], ['blockBg', null], ['text', { r: 0, c: 0, li: 0 }], ['image', { r: 0, c: 0, li: 1 }], ['circle', { r: 0, c: 0, li: 3 }],
                 ['empty', { r: 0, c: 1, li: null }], ['nested', { r: 0, c: 0, li: 2, np: '0.0' }]];
  const ran = [];
  for (const [kind, addr] of KINDS) {
    await page.evaluate((on) => window.updateGridBlock('kG', { blockBg: { on } }), kind === 'blockBg');
    for (const filter of ['block', 'all', 'row', 'col', 'cell']) {
      await open(page, addr);
      if (!await page.locator(`#grd-target option[value="${filter}"]`).count()) { ran.push(`${kind}×${filter}:skip(없음)`); continue; }
      await page.selectOption('#grd-target', filter);
      await page.evaluate(() => window.updateGridBlock('kG', { colGap: 20 + Math.floor(Math.random() * 10) }));   // 대상 걸린 채 다시 그리기·배선
      expect(await page.evaluate(() => !!document.querySelector('#panel-right .panel-body > .prop-section[data-sec]')), `${kind}×${filter}: 패널`).toBe(true);
      ran.push(`${kind}×${filter}`);
    }
  }
  expect(ran.filter(r => !r.endsWith('skip(없음)')).length, '[전제] 판 수(있는 대상만)').toBeGreaterThanOrEqual(25);
  expect(errs, `★페이지 에러 — 판: ${ran.join(', ')}`).toEqual([]);
});

/* S9 M3 — 추론이 바뀌면(블럭↔칸) 고른 대상이 풀린다. 양성대조: _grdScopeFilter 의 at 비교를 지우면 빨강. */
test('S9 «대상» 은 «고른 때의 추론»에 묶인다 — 모든 칸을 보던 중 글자 줄을 고르면 칸 · 같은 추론의 재그리기는 유지', async ({ page }) => {
  const errs = await scene(page);
  await open(page, null);
  await page.selectOption('#grd-target', 'all');
  await page.evaluate(() => window.updateGridBlock('kG', { colGap: 28 }));
  await expect(target(page), '같은 추론 = 유지').toHaveValue('all');
  await open(page, { r: 0, c: 0, li: 0 });
  await expect(target(page), '★추론이 칸으로 바뀌면 풀림').toHaveValue('cell');
  await showAny(page, '#grd-line-summary');
  expect(await shown(page, '#grd-line-summary'), '글줄 요약이 보인다').toBe(true);
  expect(errs).toEqual([]);
});
