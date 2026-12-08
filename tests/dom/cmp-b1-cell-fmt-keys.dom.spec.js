/* cmp-b1-cell-fmt-keys.dom.spec.js — 컴패리전 B안 B1(현빈 261125 17:36 GO · PLAN-cmp-B-261125.md v2): 칸 서식 키 11 · 정규화 · 렌더.
 * 키 = fontFamily·fontSize·fontWeight·fontStyle·textDecoration·lineHeight·letterSpacing·textAlign·cellVAlign·textColor·cellBg(앱 dataset 기존 낱말 · 표 cellVAlign 규약).
 * 기준(업무진행법 40행): 칸 서식 > 열 서식(구글 시트) · 키 없는 칸 = 지금 산출 그대로(새 속성 0).
 * B1 정규화 — CMP_ROW_KEEP 이 범위 클램프·명부 밖 거절 · B2 렌더 — 키마다 계산된 스타일 · B3 칸 > 칼럼 글자색 · B4 키 없는 칸 = style 에 새 속성 0 · B5 왕복(getComparisonCols·직렬화) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const KEYS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textDecoration', 'lineHeight', 'letterSpacing', 'textAlign', 'cellVAlign', 'textColor', 'cellBg'];

async function scene(page, rowA) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (rowA) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x));
    const r = window.updateComparisonBlock(el.id, { cols: [{ title: 'A', titleColor: '#112233', rows: [rowA, { type: 'text', text: '보통' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }] });
    window.__upd = r;
    return el.id;
  }, rowA);
  await raf(page);
  return { errs, id };
}
const cell = (page, id, c, r) => page.evaluate(([id, c, r]) => {
  const el = document.querySelector(`#${id} .cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`); const cs = getComputedStyle(el);
  return { style: el.getAttribute('style') || '', fontSize: cs.fontSize, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, deco: cs.textDecorationLine, lh: cs.lineHeight, ls: cs.letterSpacing,
    ta: cs.textAlign, jc: cs.justifyContent, ai: cs.alignItems, color: cs.color, bg: cs.backgroundColor, ff: cs.fontFamily };
}, [id, c, r]);

test('B1 정규화 — 범위 클램프 · 명부 밖 거절 · 기본값은 키 없음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate((KEYS) => {
    const K = window.CMP_ROW_KEEP; const has = KEYS.filter((k) => typeof K[k] === 'function');
    if (has.length !== KEYS.length) return { has };
    return { has, fs: [K.fontSize(4), K.fontSize(200), K.fontSize('x')], fw: [K.fontWeight(650), K.fontWeight(50)], st: [K.fontStyle('italic'), K.fontStyle('normal'), K.fontStyle('oblique')],
      deco: [K.textDecoration('underline'), K.textDecoration('line-through underline'), K.textDecoration('overline')], lh: [K.lineHeight(0.2), K.lineHeight(9)], ls: [K.letterSpacing(-99), K.letterSpacing(99)],
      ta: [K.textAlign('left'), K.textAlign('center'), K.textAlign('justify')], va: [K.cellVAlign('top'), K.cellVAlign('middle'), K.cellVAlign('x')],
      col: [K.textColor('#ff0000'), K.textColor('red;}'), K.cellBg('#00ff00'), K.cellBg('url(x)')] };
  }, KEYS);
  expect(r.has, `키 ${KEYS.length}개가 명부에`).toEqual(KEYS);
  expect(r.fs, '크기 8~96 클램프 · 수 아님 = 무효').toEqual([8, 96, null]);
  expect(r.fw, '굵기 100 단위 · 100~900').toEqual([700, 100]);
  expect(r.st, '기울임 = italic 만 · normal = 키 없음').toEqual(['italic', '', null]);
  expect(r.deco, '밑줄·취소선 · 순서 정규화').toEqual(['underline', 'underline line-through', null]);
  expect([r.lh, r.ls], '줄간 0.8~3 · 자간 −10~50').toEqual([[0.8, 3], [-10, 50]]);
  expect([r.ta, r.va], '가로 left/right(가운데 = 키 없음) · 세로 top/bottom(가운데 = 키 없음)').toEqual([['left', '', null], ['top', '', null]]);
  expect(r.col, '색 = #hex 만').toEqual(['#ff0000', null, '#00ff00', null]);
  expect(errs).toEqual([]);
});

test('B2 렌더 — 칸 키마다 계산된 스타일 · B3 칸 글자색 > 칼럼 글자색', async ({ page }) => {
  const { errs, id } = await scene(page, { type: 'text', text: '서식 칸', fontFamily: "'Noto Sans KR', sans-serif", fontSize: 30, fontWeight: 800, fontStyle: 'italic', textDecoration: 'underline line-through',
    lineHeight: 1.6, letterSpacing: 2, textAlign: 'left', cellVAlign: 'top', textColor: '#ff0000', cellBg: '#00ff00' });
  expect(await page.evaluate(() => window.__upd?.ok), '[전제] API 가 받았다').toBe(true);
  const c = await cell(page, id, 0, 0);
  expect([c.fontSize, c.fontWeight, c.fontStyle], '크기·굵기·기울임').toEqual(['30px', '800', 'italic']);
  expect(c.deco, '밑줄 + 취소선').toBe('underline line-through');
  expect([c.lh, c.ls], '줄간 1.6 × 30 · 자간 2px').toEqual(['48px', '2px']);
  expect([c.ta, c.jc, c.ai], '가로 왼쪽 · 세로 위').toEqual(['left', 'flex-start', 'flex-start']);
  expect([c.color, c.bg], 'B3 칸 글자색이 칼럼 글자색(#112233 은 헤더 몫 · 칸 글자색은 칸 키) · 바탕').toEqual(['rgb(255, 0, 0)', 'rgb(0, 255, 0)']);
  expect(c.ff, '글꼴').toContain('Noto Sans KR');
  expect(errs).toEqual([]);
});

test('B4 키 없는 칸 = style 에 새 속성 0(지금 산출 그대로)', async ({ page }) => {
  const { errs, id } = await scene(page, { type: 'text', text: '키 있음', fontSize: 30 });
  const plain = await cell(page, id, 0, 1);
  for (const prop of ['font-family', 'font-style', 'text-decoration', 'line-height', 'letter-spacing', 'background', 'flex-start', 'flex-end'])
    expect(plain.style.includes(prop), `키 없는 칸 style 에 «${prop}» 없음`).toBe(false);
  expect(errs).toEqual([]);
});

test('B5 왕복 — getComparisonCols · 직렬화에 키가 남는다 · 무효 값은 버려진다', async ({ page }) => {
  const { errs, id } = await scene(page, { type: 'text', text: 'w', fontSize: 30, textAlign: 'right', cellBg: '#abcdef' });
  const r = await page.evaluate((id) => { const el = document.getElementById(id); const c = window.getComparisonCols(el.dataset)[0].rows[0];
    const bad = window.updateComparisonBlock(id, { cols: [{ title: 'A', rows: [{ type: 'text', text: 'w', fontSize: 'big', cellBg: 'url(x)' }] }, { title: 'B', rows: [{ type: 'text', text: 'b' }] }] });
    return { row: { fontSize: c.fontSize, textAlign: c.textAlign, cellBg: c.cellBg }, saved: window.serializeProject().includes('#abcdef'), bad: bad?.ok === false || bad?.code === 'INVALID' }; }, id);
  expect(r.row, '모델에 키').toEqual({ fontSize: 30, textAlign: 'right', cellBg: '#abcdef' });
  expect(r.saved, '저장본에 키').toBe(true);
  expect(r.bad, '무효 값 = 거절(INVALID)').toBe(true);
  expect(errs).toEqual([]);
});
