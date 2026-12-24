/* grid-col-cover-hint.dom.spec.js — 2-3 «덮임 표시»(0.9.14 빚 · 지디 최종 · 근거 13678 승인 시안 «칸 값이 이기는 칸 = 여러 값/덮임 표시로 드러냄» · DESIGN-②-grid.md §2 :131)
 *   옛 그리드 대상 «열(Column)» 일 때 Fill(#grd-cellall-bg·-hex)·패딩(#grd-cellall-padding·-pad-t/r/b/l·-pad-chain) 칸(모서리 칸은 제외 — 아래 [지킴]):
 *     ⑴ 그 열 칸이 «전부» 칸 값으로 덮였으면 = 흐림(disabled) + 까닭 «이 열은 칸마다 값이 있어요 — 칸·행 대상으로 바꾸세요»(11848)
 *     ⑵ «일부만» 덮였으면 = 산 칸 + «여러 값» placeholder + title 까닭(열 기본값이 안 덮인 칸엔 먹음)
 *     ⑶ 안 덮였으면 = 지금 그대로 · 새 키 0 · 쓰기 길(patchCol) 무변
 *   A 전부 덮임(칸마다 다른 값) · B 전부 덮임(값 같음) · C 일부 덮임 · D 안 덮임 × Fill·패딩
 *   [지킴] Row · 모든 칸 대상은 같은 그리드에서도 무변(덮임 표시 0) · D 쓰기 = patchCol(열 기본값만 · 칸 키 0)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/grid-col-cover-hint.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const R1 = '이 열은 칸마다 값이 있어요', R2 = '칸·행 대상으로 바꾸세요';
const COL_DEF = { bg: '#ffffff', padding: 20, radius: 0 };

async function scene(page, cells, colDef = COL_DEF) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(({ cells, colDef }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="pS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="row" id="pR" data-layout="stack"></div></div></div>');
    const ln = (t) => [{ type: 'body', text: t }];
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: ln('A') }, { width: 1, lines: ln('B') }], rows: [{ height: 'auto' }, { height: 'auto' }, { height: 'auto' }] });
    g.id = 'pG'; document.getElementById('pR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.applyZoom?.(100);
    if (colDef) window.updateGridBlock('pG', { patchCol: { index: 0, ...colDef } });
    for (const [r, v] of cells) window.updateGridBlock('pG', { patchCell: { r, c: 0, ...v } });
    window.clearHistory?.();
  }, { cells, colDef });
  return errs;
}
/* 칸 (0,0)(글줄 있음)을 고른 채 대상 고르개 = target */
async function openTarget(page, target) {
  await page.evaluate(() => window.showGridProperties(document.getElementById('pG'), { r: 0, c: 0, li: 0 }));
  const has = await page.evaluate((t) => [...(document.getElementById('grd-target')?.options || [])].some((o) => o.value === t), target);
  expect(has, `[전제] 대상 고르개에 «${target}» 있음`).toBe(true);
  await page.evaluate((t) => { const s = document.getElementById('grd-target'); s.value = t; s.dispatchEvent(new Event('change', { bubbles: true })); }, target);
  expect(await page.evaluate(() => document.getElementById('grd-target')?.value), `[전제] 대상 = ${target}`).toBe(target);
}
/* 한 줄 묶음(= 그 칸을 감싼 data-scope 상자) 안 모든 컨트롤의 상태 */
const grp = (page, anchorSel) => page.evaluate((sel) => {
  const a = document.querySelector(sel); const g = a && a.closest('[data-scope]'); if (!g) return null;
  const els = [...g.querySelectorAll('input, select, button, textarea')].filter((e) => !e.closest('.prop-panel-tabs') && e.type !== 'hidden');
  const own = (e) => e.title || e.closest('[title]')?.title || '';
  return { n: els.length, off: els.filter((e) => (e.disabled || e.getAttribute('aria-disabled') === 'true')).length,
    allReason: els.every((e) => (e.disabled || e.getAttribute('aria-disabled') === 'true') && own(e).includes('This column has per-cell values') && own(e).includes('switch the target to cells or rows')),  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
    anyReason: els.some((e) => own(e).includes('This column has per-cell values')),
    many: els.filter((e) => e.placeholder === '여러 값').map((e) => ({ id: e.id, off: (e.disabled || e.getAttribute('aria-disabled') === 'true'), title: own(e) })),
    main: (() => { const m = a.matches('input,select') ? a : a.querySelector('input'); return m ? { id: m.id, off: (m.disabled || m.getAttribute('aria-disabled') === 'true'), value: m.value, ph: m.placeholder, title: own(m) } : null; })() };
}, anchorSel);
/* ★모서리(grd-cellall-radius)는 뺀다(쟝 짚음) — 칸 = data-scope «all» 뿐이라 대상 «열» 이면 지금도 «대상이 «열»이면 못 바꿔요» 흐림(_grdApplyTarget) = 덮임 표시 몫 아님 → 아래 [지킴] 으로 «열 대상 흐림 그대로» 만 잼 */
const FIELDS = [['Fill', '#grd-cellall-bg'], ['패딩', '#grd-cellall-padding']];

const ALL_DIFF = [[0, { bg: '#111111', padding: 10, radius: 4 }], [1, { bg: '#222222', padding: 12, radius: 6 }], [2, { bg: '#333333', padding: 14, radius: 8 }]];
const ALL_SAME = [[0, { bg: '#111111', padding: 10, radius: 4 }], [1, { bg: '#111111', padding: 10, radius: 4 }], [2, { bg: '#111111', padding: 10, radius: 4 }]];
const SOME = [[1, { bg: '#222222', padding: 12, radius: 6 }]];

for (const [name, cells] of [['A 전부 덮임(칸마다 다른 값)', ALL_DIFF], ['B 전부 덮임(같은 값)', ALL_SAME]]) {
  for (const [f, sel] of FIELDS) {
    test(`⑴ ${name} · ${f} = 흐림 + 까닭 «${R1} — ${R2}»`, async ({ page }) => {
      const errs = await scene(page, cells);
      await openTarget(page, 'col');
      const g = await grp(page, sel);
      expect(g, `[전제] ${f} 칸 있음`).not.toBeNull();
      expect(g.n, `[전제] ${f} 묶음에 컨트롤`).toBeGreaterThan(0);
      expect(g.allReason, `${f} 묶음 컨트롤 전부 disabled + 까닭 ${JSON.stringify(g.main)}`).toBe(true);
      expect(errs, errs.join('\n')).toEqual([]);
    });
  }
}
for (const [f, sel] of FIELDS) {
  test(`⑵ C 일부 덮임 · ${f} = 산 칸 + «여러 값» placeholder + title 까닭(열 기본값)`, async ({ page }) => {
    const errs = await scene(page, SOME);
    await openTarget(page, 'col');
    const g = await grp(page, sel);
    expect(g, `[전제] ${f} 칸 있음`).not.toBeNull();
    expect(g.main?.off, `${f} 산 칸(disabled 아님) ${JSON.stringify(g.main)}`).toBe(false);
    expect(g.many.length, `${f} «여러 값» placeholder 있음`).toBeGreaterThan(0);
    expect(g.many.some((m) => !m.off && /the column default applies only to the other/.test(m.title)), `${f} 여러 값 칸 title 까닭에 «열 기본값» ${JSON.stringify(g.many)}`).toBe(true);
    expect(g.anyReason, `${f} ⑴ 의 흐림 까닭은 안 붙음(일부 = 산 칸)`).toBe(false);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
for (const [f, sel] of FIELDS) {
  test(`⑶ D 안 덮임 · ${f} = 지금 그대로(덮임 까닭 0 · 여러 값 0)`, async ({ page }) => {
    const errs = await scene(page, [], { bg: '#eeeeee', padding: 20, radius: 6 });
    await openTarget(page, 'col');
    const g = await grp(page, sel);
    expect(g, `[전제] ${f} 칸 있음`).not.toBeNull();
    expect(g.anyReason, `${f} 덮임 까닭 없음`).toBe(false);
    expect(g.many, `${f} «여러 값» 없음`).toEqual([]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
test('⑶ D 안 덮임 · 패딩 = 산 칸 · 값 = 열 기본값 20 · 쓰기 = patchCol(열 기본값만 · 칸 키 0 · 새 키 0)', async ({ page }) => {
  const errs = await scene(page, [], { bg: '#eeeeee', padding: 20, radius: 6 });
  await openTarget(page, 'col');
  const g = await grp(page, '#grd-cellall-padding');
  expect([g.main.off, g.main.value], '산 칸 · 값 20').toEqual([false, '20']);
  await page.evaluate(() => { const el = document.getElementById('grd-cellall-padding'); el.value = '33'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  const m = await page.evaluate(() => { const d = document.getElementById('pG').dataset; return { cols: JSON.parse(d.cols || '[]'), cells: JSON.parse(d.cells || '[]') }; });
  expect(m.cols[0]?.padding, '열 기본값 padding 33').toBe(33);
  expect(m.cells.flat().filter((c) => c && c.padding !== undefined), '칸 키 0(patchCol 길만)').toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});
for (const t of ['row', 'all']) {
  for (const [f, sel] of FIELDS.slice(0, 2)) {
    test(`[지킴] 같은 그리드(A 전부 덮임)에서도 대상 «${t}» · ${f} = 덮임 표시 0 · 산 칸`, async ({ page }) => {
      const errs = await scene(page, ALL_DIFF);
      await openTarget(page, t);
      const g = await grp(page, sel);
      expect(g, `[전제] ${f} 칸 있음`).not.toBeNull();
      expect([g.anyReason, g.off], `${f} 덮임 까닭 0 · disabled 0`).toEqual([false, 0]);
      expect(errs, errs.join('\n')).toEqual([]);
    });
  }
}

/* [지킴] 모서리 = 열 대상 흐림 그대로(data-scope «all» · 일반 까닭 · 덮임 까닭 아님) — 덮임 여부와 무관 */
for (const [name, cells, colDef] of [['A 전부 덮임', ALL_DIFF, COL_DEF], ['C 일부 덮임', SOME, COL_DEF], ['D 안 덮임', [], { bg: '#eeeeee', padding: 20, radius: 6 }]]) {
  test(`[지킴] 모서리 · ${name} · 대상 «열» = 지금도 흐림(대상이 «열»이면 못 바꿔요) · 덮임 까닭 0`, async ({ page }) => {
    const errs = await scene(page, cells, colDef);
    await openTarget(page, 'col');
    const r = await page.evaluate(() => { const e = document.getElementById('grd-cellall-radius'); return e && { off: (e.disabled || e.getAttribute('aria-disabled') === 'true'), title: e.title || e.closest('[title]')?.title || '' }; });   // ★기대 바뀜(301138ad3 S1 ③④ 흐린 글·숫자 칸 = readOnly + aria-disabled · isFieldOff 꼴 · 지디 판 · 탑 261215)
    expect(r, '[전제] 모서리 칸 있음').not.toBeNull();
    expect(r.off, '열 대상 = 흐림').toBe(true);
    expect(r.title, '일반 까닭 그대로').toContain("Locked: target is a column");   // ★기대 바뀜(#322 · f8): 흐림 글 영어
    expect(r.title.includes('이 열은 칸마다 값이 있어요'), '덮임 까닭 아님').toBe(false);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
