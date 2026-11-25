/* cmp-figma-fmt-json.dom.spec.js — B3(대성 261125 · PLAN-cmp-B-261125 「산출」): 컴패리전 칸 서식 키 11 → Figma JSON(export-figma-json 비교 절)
 *   X0 [지킴] 키 없는 비교 = 비교 블럭 JSON 바이트 무변(id 뺀 sha256 · 바탕 base/cmp-d10c369b7 에서 떠 박음)
 *   X1 글 칸 = 키 11 그대로 실림(CMP_ROW_KEEP 정규화 값) · 키 없는 칸 = 새 키 0
 *   X2 그림 칸 = 서식 키 안 실림(글 칸만 · PLAN «그림 칸엔 안 씀») · dataset 에 명부 밖 값이 들어와도 걸러 실음(fontSize 200 → 96 · 'red;}' → 없음)
 *   양성대조(CTL) = export-figma-json.js 를 바탕으로 → X1·X2 빨강 · X0 초록 */
const { test, expect } = require('@playwright/test');
const crypto = require('crypto');
const { bootApp } = require('./_root-harness.js');

const FMT = { fontFamily: 'Noto Serif KR', fontSize: 20, fontWeight: 300, fontStyle: 'italic', textDecoration: 'underline line-through', lineHeight: 1.5, letterSpacing: 2, textAlign: 'left', cellVAlign: 'top', textColor: '#ff0000', cellBg: '#00ff00' };
async function cmpJson(page, cols, raw) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const j = await page.evaluate(async ([cols, raw]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x));
    if (cols) window.updateComparisonBlock(el.id, { cols });
    if (raw) { const cs = JSON.parse(el.dataset.cols); Object.assign(cs[0].rows[0], raw); el.dataset.cols = JSON.stringify(cs); }   // 명부를 안 거친 값(옛 문서·손 편집)
    const o = window.buildFigmaExportJSON(null), J = typeof o === 'string' ? JSON.parse(o) : o;
    const find = (x) => { if (!x || typeof x !== 'object') return null; if (x.type === 'comparison' && x.id === el.id) return x; for (const v of Object.values(x)) { const f = find(v); if (f) return f; } return null; };
    const t = find(J); if (t) delete t.id;
    return t;
  }, [cols, raw]);
  return { errs, j };
}

test('X0 [지킴] 키 없는 비교 = JSON 바이트 무변', async ({ page }) => {
  const { errs, j } = await cmpJson(page);
  expect(crypto.createHash('sha256').update(JSON.stringify(j)).digest('hex')).toBe('0118601cea8f229f89af1745967d325498128952749cdd3959e41fe180278543');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X1 글 칸 = 키 11 실림 · 키 없는 칸 = 새 키 0', async ({ page }) => {
  const { errs, j } = await cmpJson(page, [{ title: 'A', rows: [{ type: 'text', text: '서식', ...FMT }, { type: 'text', text: '보통' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }]);
  const [r0, r1] = j.cols[0].rows;
  expect(r0).toEqual({ type: 'text', text: '서식', ...FMT });
  expect(r1).toEqual({ type: 'text', text: '보통' });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X2 그림 칸 = 서식 키 안 실림 · 명부 밖 값은 걸러 실음', async ({ page }) => {
  const a = await cmpJson(page, [{ title: 'A', rows: [{ type: 'image', imgSrc: '', text: '' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }] }], { fontSize: 20, textColor: '#ff0000' });
  expect(Object.keys(a.j.cols[0].rows[0]).filter((k) => k in FMT)).toEqual([]);
  const b = await cmpJson(page, null, { fontSize: 200, textColor: 'red;}', textAlign: 'center' });
  const r = b.j.cols[0].rows[0];
  expect([r.fontSize ?? null, 'textColor' in r, 'textAlign' in r]).toEqual([96, false, false]);
  expect([...a.errs, ...b.errs]).toEqual([]);
});
