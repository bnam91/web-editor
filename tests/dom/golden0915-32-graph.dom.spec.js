/* golden0915-32-graph.dom.spec.js — 0.9.15 Component 목표 패널 정답지(f4 · 지디 B 261212) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/32.tsv Component 줄(md5 2d942b3e) · 영어 라벨 = ctgt 11 열 «라벨 «…»» · 공용 = _golden0915.js */
const { goldenBlock } = require('./_golden0915.js');

goldenBlock('graph(bar)', { add: "addGraphBlock()", cls: 'graph-block', blockTitle: 'Graph',
  rows: [
    {"line": 2, "f": "grb-type-v · grb-type-h · grb-type-line · grb-type-pair · gr", "sec": {"key": "kind"}, "ord": 1, "ids": ["grb-type"], "labels": ["Chart type"], "endSlot": false, "dim": false, "parity": false, "values": ["Vertical bar", "Horizontal bar", "Line", "Comparison bar", "Pie", "Radar"]},
    {"line": 3, "f": "grb-show-vlabel · grb-show-xlabel", "sec": {"key": "content"}, "ord": 21, "ids": ["grb-show-vlabel", "grb-show-xlabel"], "labels": ["Show values", "Show categories", "Values", "Categories"], "endSlot": false, "dim": false, "parity": false, "sub": "Labels", "title": "Show values"},
    {"line": 4, "f": "grb-series-a · grb-series-b(계열 이름)", "sec": {"key": "content"}, "ord": 11, "ids": ["grb-series-a", "grb-series-b"], "labels": ["Series A", "Series B"], "endSlot": false, "dim": false, "parity": true, "sub": "Data", "why": "ctgt 32:4 PARITY 대기"},
    {"line": 5, "f": ".grb-data-item: .grb-data-label-input · .grb-data-val-input ", "sec": {"key": "content"}, "ord": 12, "ids": [], "labels": ["Value"], "endSlot": true, "dim": false, "parity": true, "sub": "Data"},
    {"line": 6, "f": "grb-data-color-{0,1,2,3,4}-{color,hex,alpha}(항목마다)", "sec": {"key": "content"}, "ord": 13, "ids": [], "labels": ["Item N fill"], "endSlot": false, "dim": false, "parity": true, "sub": "Data"},
    {"line": 7, "f": ".grb-seg-add(+ 마디 추가 · 항목마다) · 마디 줄 .grb-seg-item(.grb-data-", "sec": {"key": "content"}, "ord": 12, "ids": [], "labels": ["Segment"], "endSlot": true, "dim": false, "parity": true, "sub": "Data"},
    {"line": 8, "f": "grb-add-item(+ 항목 추가)", "sec": {"key": "content"}, "ord": null, "ids": ["grb-add-item"], "labels": [], "endSlot": true, "dim": false, "parity": true, "sub": "Data", "title": "Add item"},
    {"line": 9, "f": "grb-pct-size-number(둘째 글 크기 · _bar.typography)", "sec": {"key": "content"}, "ord": 22, "ids": ["grb-pct-size-number"], "labels": ["Secondary text size", "Sub size"], "endSlot": false, "dim": false, "parity": false, "sub": "Labels", "title": "Secondary text size"},
    {"line": 10, "f": "grb-vlabel-{color,hex,alpha} · grb-xlabel-{color,hex,alpha}", "sec": {"key": "special", "title": "Graph"}, "ord": 2, "ids": [], "labels": ["Value color", "Category color"], "endSlot": false, "dim": false, "parity": false},
    {"line": 11, "f": "grb-shape-select(모양 5) · grb-shape-file-btn · grb-shape-file", "sec": {"key": "special", "title": "Shape"}, "ord": 2, "ids": ["grb-shape-select", "grb-shape-file-btn", "grb-shape-file-input"], "labels": ["Shape"], "endSlot": true, "dim": false, "parity": false, "values": ["Basic bar", "Person", "Pill bottle", "Drop", "Custom SVG"], "title": "Import SVG"},
    {"line": 34, "f": ".grb-data-label-input(항목 이름 칸 · 항목마다 · 보기 값 «항목 n»)", "sec": {"key": "content"}, "ord": 12, "ids": [], "labels": ["Item N"], "endSlot": false, "dim": false, "parity": false, "sub": "Data", "vis": [{"sel": ".grb-data-item .grb-data-label-input", "not": ".grb-seg-item", "min": 5, "per": ".grb-data-item"}]},
    {"line": 35, "f": ".grb-seg-add(+ 마디 추가 · 항목마다 · 막대 기본 다섯)", "sec": {"key": "content"}, "ord": 12, "ids": [], "labels": ["Segment"], "endSlot": true, "dim": false, "parity": false, "sub": "Data", "title": "Add segment", "vis": [{"sel": ".grb-seg-add", "min": 5, "per": ".grb-data-item"}]},
    {"line": 36, "f": "grb-show-axis · grb-show-grid · grb-show-line", "sec": {"key": "content"}, "ord": 31, "ids": ["grb-show-axis", "grb-show-grid", "grb-show-line"], "labels": ["Show axis", "Show grid", "Show line overlay", "Overlay"], "endSlot": false, "dim": false, "parity": false, "sub": "Axis & Grid", "title": "Show line overlay"}
  ] });

goldenBlock('graph(line)', { add: "addGraphBlock()", cls: 'graph-block', blockTitle: 'Graph', pre: async (page) => { const s = page.locator('#grb-type'); if (await s.count() && await s.evaluate((e) => e.tagName === 'SELECT')) await s.selectOption('line'); else await page.locator('#grb-type-line').click(); await page.waitForFunction((t) => { const s = document.getElementById('grb-type'); if (s && s.tagName === 'SELECT') return s.value === t; return !!document.getElementById('grb-type-' + t)?.classList.contains('active'); }, 'line'); },
  rows: [
    {"line": 12, "f": "grb-point-number · grb-pointstyle-select · grb-smooth-toggle", "sec": {"key": "special", "title": "Line"}, "ord": 4, "ids": ["grb-point-number", "grb-pointstyle-select", "grb-smooth-toggle"], "labels": ["Dot size", "Dot shape", "Smooth"], "endSlot": true, "dim": false, "parity": false}
  ] });

goldenBlock('graph(pie)', { add: "addGraphBlock()", cls: 'graph-block', blockTitle: 'Graph', pre: async (page) => { const s = page.locator('#grb-type'); if (await s.count() && await s.evaluate((e) => e.tagName === 'SELECT')) await s.selectOption('pie'); else await page.locator('#grb-type-pie').click(); await page.waitForFunction((t) => { const s = document.getElementById('grb-type'); if (s && s.tagName === 'SELECT') return s.value === t; return !!document.getElementById('grb-type-' + t)?.classList.contains('active'); }, 'pie'); },
  rows: [
    {"line": 13, "f": "grb-pie-donut-toggle · grb-pie-hole-number · (도넛 끔)", "sec": {"key": "special", "title": "Pie"}, "ord": 1, "ids": ["grb-pie-donut-toggle", "grb-pie-gap-number", "grb-pie-start-number", "grb-pie-leggap-number", "grb-pie-rank-toggle", "grb-pie-name-toggle", "grb-pie-legend-toggle"], "labels": ["Donut", "Slice gap", "Start angle", "Legend gap", "Show rank", "Show names", "Show legend"], "endSlot": false, "dim": false, "parity": false, "hidden": ["grb-pie-hole-number"]},
    {"line": 14, "f": "grb-pie-slice-section: grb-pie-slice-name(보기 글) · .grb-seg-i", "sec": {"key": "special", "title": "Slice"}, "ord": 2, "ids": ["grb-pie-slice-section", "grb-pie-slice-name"], "labels": ["Slice"], "endSlot": true, "dim": false, "parity": true}
  ] });

goldenBlock('graph(pie donut)', { add: "addGraphBlock()", cls: 'graph-block', blockTitle: 'Graph', pre: async (page) => { const s = page.locator('#grb-type'); if (await s.count() && await s.evaluate((e) => e.tagName === 'SELECT')) await s.selectOption('pie'); else await page.locator('#grb-type-pie').click(); await page.waitForFunction((t) => { const s = document.getElementById('grb-type'); if (s && s.tagName === 'SELECT') return s.value === t; return !!document.getElementById('grb-type-' + t)?.classList.contains('active'); }, 'pie'); await page.locator('#grb-pie-donut-toggle').evaluate((e) => { if (!e.checked) e.click(); }); await page.waitForFunction(() => document.querySelector('.graph-block')?.dataset.pieDonut === '1' && document.getElementById('grb-pie-donut-toggle')?.checked === true); },
  rows: [
    {"line": 13, "f": "grb-pie-donut-toggle · grb-pie-hole-number · (도넛 켬)", "sec": {"key": "special", "title": "Pie"}, "ord": 1, "ids": ["grb-pie-donut-toggle", "grb-pie-hole-number", "grb-pie-gap-number", "grb-pie-start-number", "grb-pie-leggap-number", "grb-pie-rank-toggle", "grb-pie-name-toggle", "grb-pie-legend-toggle"], "labels": ["Donut", "Hole size", "Slice gap", "Start angle", "Legend gap", "Show rank", "Show names", "Show legend"], "endSlot": false, "dim": false, "parity": false}
  ] });

goldenBlock('graph(radial)', { add: "addGraphBlock()", cls: 'graph-block', blockTitle: 'Graph', pre: async (page) => { const s = page.locator('#grb-type'); if (await s.count() && await s.evaluate((e) => e.tagName === 'SELECT')) await s.selectOption('radial'); else await page.locator('#grb-type-radial').click(); await page.waitForFunction((t) => { const s = document.getElementById('grb-type'); if (s && s.tagName === 'SELECT') return s.value === t; return !!document.getElementById('grb-type-' + t)?.classList.contains('active'); }, 'radial'); },
  rows: [
    {"line": 15, "f": "grb-radial-shape · grb-radial-line · grb-radial-center(selec", "sec": {"key": "special", "title": "Radial"}, "ord": 1, "ids": ["grb-radial-shape", "grb-radial-line", "grb-radial-center"], "labels": ["Shape", "Line", "Center"], "endSlot": false, "dim": false, "parity": false, "values": ["Circle", "Polygon"]},
    {"line": 16, "f": "grb-radial-marker · grb-radial-marker-dot · grb-radial-marke", "sec": {"key": "special", "title": "Radial"}, "ord": 2, "ids": ["grb-radial-marker", "grb-radial-marker-dot", "grb-radial-marker-asset"], "labels": ["Marker"], "endSlot": false, "dim": false, "parity": false, "values": ["Dot", "Image"]},
    {"line": 17, "f": "grb-radial-img-<i>(항목마다 견본 select)", "sec": {"key": "special", "title": "Radial"}, "ord": 6, "ids": [], "labels": ["Image"], "endSlot": false, "dim": false, "parity": false}
  ] });


/* G0s — Content 하위 절(P8 · ctgt 32 6 열 «content(<이름>)») 차례·소속 · 하위 절 = content 안 중첩 .prop-section[data-sec] 또는 형제 [data-sec^="content-"] · 이름 = 머리 제목 글 통째 */
const { test, expect } = require('@playwright/test');
const { openBlock: openC7 } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const SUBS = ["Data", "Labels", "Axis & Grid"];
const MEMBER = [{"line": 3, "sel": "#grb-show-vlabel", "sub": "Labels"}, {"line": 3, "sel": "#grb-show-xlabel", "sub": "Labels"}, {"line": 9, "sel": "#grb-pct-size-number", "sub": "Labels"}, {"line": 36, "sel": "#grb-show-axis", "sub": "Axis & Grid"}, {"line": 36, "sel": "#grb-show-grid", "sub": "Axis & Grid"}, {"line": 36, "sel": "#grb-show-line", "sub": "Axis & Grid"}, {"line": 34, "sel": ".grb-data-item .grb-data-label-input", "sub": "Data"}, {"line": 35, "sel": ".grb-seg-add", "sub": "Data"}];
const subsOf = (page) => page.evaluate(() => {
  const c = document.querySelector('#panel-right .prop-section[data-sec="content"]');
  const subs = [...(c ? c.querySelectorAll('.prop-section[data-sec]') : []), ...document.querySelectorAll('#panel-right .prop-section[data-sec^="content-"]')]
    .filter((s) => s.getClientRects().length).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  return subs.map((s) => s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '');
});
const subOfEl = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll('#panel-right ' + sel)].map((e) => {
  for (let x = e.closest('.prop-section[data-sec]'); x; x = x.parentElement?.closest('.prop-section[data-sec]') || null) {
    if (x.dataset.sec !== 'content' || x.parentElement?.closest('.prop-section[data-sec="content"]')) return x.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '';
  }
  return null;
}), sel);
test('G0s graph(bar) — Content 하위 절 차례 = ' + SUBS.join(' → ') + ' · 줄 소속', async ({ page }) => {
  await openC7(page, 'addGraphBlock()', 'graph-block'); await rpTab(page, 'component');
  expect.soft(await subsOf(page), '★graph(bar) Content 하위 절 차례(P8 · 각 ≤7 줄)').toEqual(SUBS);
  for (const m of MEMBER) {
    const got = await subOfEl(page, m.sel);
    expect.soft(got.length, `★ctgt:${m.line} ${m.sel} 있음`).toBeGreaterThan(0);
    expect.soft([...new Set(got)], `★ctgt:${m.line} ${m.sel} = 하위 절 ${m.sub} 안`).toEqual([m.sub]);
  }
});
