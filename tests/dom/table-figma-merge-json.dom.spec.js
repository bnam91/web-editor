/* table-figma-merge-json.dom.spec.js — ⑶ 합친 칸 B · 내보내기 몫 확인(렌더러 유닛 table-figma-merge-renderer 의 입력이 진짜 JSON 에 실리나)
 *   헤더 th colspan(mergedHeaderCols 가 그리는 꼴 · block-factory.js:4006) · 본문 td rowspan → Figma JSON 칸 colSpan/rowSpan · 가려진 자리 _spanned
 *   export-figma-json.js:758·767·771 이 이미 싣는다 → 지키는 칸(손 0 의 근거) · 칸은 DOM 으로 바로 합친다(합치기 UI 는 범위 밖) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('MJ 헤더 colspan 2 · 본문 rowspan 2 → JSON colSpan/rowSpan · 가려진 자리 _spanned', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addTableBlock();
    const b = [...document.querySelectorAll('#canvas .table-block')].pop();
    const th = b.querySelectorAll('thead tr th'); th[0].colSpan = 2; th[1].remove();
    const trs = b.querySelectorAll('tbody tr'); trs[0].querySelector('td').rowSpan = 2; trs[1].querySelector('td').remove();
    const j = window.buildFigmaExportJSON(null), o = typeof j === 'string' ? JSON.parse(j) : j;
    const find = (x) => { if (!x || typeof x !== 'object') return null; if (x.type === 'table' && x.id === b.id) return x; for (const v of Object.values(x)) { const f = find(v); if (f) return f; } return null; };
    const t = find(o);
    const hi = t.rows.findIndex((row) => row.header), bi = t.rows.findIndex((row) => !row.header);
    return {
      head: [t.rows[hi].cells[0].colSpan ?? null, !!t.rows[hi].cells[1]._spanned],
      body: [t.rows[bi].cells[0].rowSpan ?? null, !!t.rows[bi + 1].cells[0]._spanned],
      cols: t.rows.map((row) => row.cells.length).every((n) => n === t.colCount),
    };
  });
  expect(r).toEqual({ head: [2, true], body: [2, true], cols: true });
  expect(errs, errs.join('\n')).toEqual([]);
});
