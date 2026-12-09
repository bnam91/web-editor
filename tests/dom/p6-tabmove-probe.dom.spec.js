/* p6-tabmove-probe — ⑥ 복합 블럭의 칸이 «Component 탭에 정말 있다»는 DOM 근거(0d3262457 f6 켬 · 현빈 13590 · 지디 조건 ⑴).
 *   옛 시험을 고친 tests(⑥ f6 탭 옮김) 가 누르는 칸마다 (블럭 종류, 칸) 한 쌍 = 시험 하나:
 *   블럭 넣기 → 고르기 → rpTab component → 그 칸이 DOM 에 붙었고(attached) 보인다(visible).
 *   ★칸이 아예 안 그려지면(진짜 빠짐) 이 시험이 빨강 — 탭만 고쳐 초록이 되는 길을 막는다.
 *   앱 손 0 · 새 칸 0 — 보기만. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const GRAPH_PREP = (extra) => `b.dataset.pieName='1'; b.dataset.pieRank='1'; ${extra || ''} window.renderGraph(b); window.showGraphProperties(b);`;
/* [종류, 넣는 함수, 넣을 때 옵션, 블럭 클래스, 고른 뒤 준비(글자 · b = 그 블럭), [칸 셀렉터…]] */
const PAIRS = [
  ['chat', 'addChatBlock', undefined, '.chat-block', '', ['#chb-add-msg']],
  ['comparison', 'addComparisonBlock', { cols: [{ title: 'A', rows: [{ type: 'image', text: '', imgSrc: '', imgFit: 'cover' }, { type: 'text', text: 'a1' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }] }, '.comparison-block', '', ['.cmp-row-h', '.cmp-row-del', '.cmp-row-img']],
  ['table', 'addTableBlock', undefined, '.table-block', '', ['#tbl-col-ratio', '#tbl-merge-headers', '#tbl-valign-group', '#tbl-rowh-toggle', '#tbl-grid-picker', '#tbl-col-gap', '#tbl-row-gap']],
  ['cert', 'addCertBlock', undefined, '.cert-block', '', ['#crt-mode', '#crt-grid-picker']],   // 5차(p6x · idgrep)
  ['slide photo', 'addSlideBlock', { cellMode: 'photo' }, '.slide-block', '', ['#sld-add']],
  ['slide frame', 'addSlideBlock', undefined, '.slide-block', '', ['#sld-add-cell', '.sld-cell-row', '.sld-ch']],
  ['bridge', 'addBridgeBlock', undefined, '.bridge-block', '', ['#brg-shape']],
  ['laurel', 'addLaurelBlock', { gridCols: 2 }, '.laurel-block', '', ['.lrl-cell-toggle']],
  ['banner02', 'addBanner02Block', undefined, '.banner02-block', '', ['#bn2-variant', '#bn2-line-head-0', '[data-line-remove]']],
  ['radial', 'addRadialBlock', undefined, '.radial-block', '', ['#rdl-shape', '#rdl-marker']],
  ['step', 'addStepBlock', undefined, '.step-block', '', ['#stb-orient', '.stb-del-btn']],
  ['infocard', 'addInfoCardBlock', undefined, '.infocard-block', '', ['#ifc-variant']],
  ['coupon', 'addCouponBlock', undefined, '.coupon-block', '', ['[data-cpn-preset]']],
  ['simple-card', 'addCanvasBlock', undefined, '.canvas-block', "b.dataset.cardMode='simple'; b.dataset.iconMode='true'; window.showSimpleCardProperties(b);", ['#cvb-text-bg-raw', '#cvb-icon-color-hex', '#cvb-iconbg-hex']],
  ['graph bar-v', 'addGraphBlock', { chartType: 'bar-v' }, '.graph-block', '', ['#grb-type-v', '#grb-type-line', '#grb-data-list', '#grb-shape-select', '#grb-show-grid', '#grb-show-axis', '#grb-xlabel-hex']],
  ['graph line', 'addGraphBlock', { chartType: 'line' }, '.graph-block', '', ['#grb-pointstyle-select', '#grb-point-number']],
  ['graph pie', 'addGraphBlock', { chartType: 'pie' }, '.graph-block', GRAPH_PREP(), ['#grb-pie-donut-toggle', '#grb-pie-gap-number', '#grb-pie-start-number', '#grb-pie-name-fs', '#grb-pie-rank-fs']],
  ['graph pie donut', 'addGraphBlock', { chartType: 'pie' }, '.graph-block', GRAPH_PREP("b.dataset.pieDonut='1';"), ['#grb-pie-hole-number']],   // 구멍 칸 = 도너츠 토글 켠 때만 그려짐(prop-graph _donut)
  ['graph pie slice', 'addGraphBlock', { chartType: 'pie' }, '.graph-block', GRAPH_PREP('window.grbPieSelect(b, 1);'), ['#grb-pie-slice-section', '#grb-pie-grow-number', '#grb-pie-pull-number', '#grb-pie-tag-select']],   // 조각 라벨 select = 조각을 골라야 그려짐(pieSliceRowsHTML)
  ['graph radial', 'addGraphBlock', { chartType: 'radial' }, '.graph-block', '', ['#grb-radial-radius-number']],
];

for (const [kind, entry, opts, cls, prep, sels] of PAIRS) {
  for (const sel of sels) {
    test(`P ${kind} — ${sel} 이 Component 탭에 붙고 보인다`, async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      const errs = await bootApp(page);
      const id = await page.evaluate(async ({ entry, opts, cls, prep }) => {
        const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
        await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window._activeFrame = null;
        const before = new Set(document.querySelectorAll(cls));
        await window[entry](opts);
        const b = [...document.querySelectorAll(cls)].find((x) => !before.has(x));
        window.selectBlock(b.id);
        if (prep) new Function('b', prep)(b);
        return b.id;
      }, { entry, opts, cls, prep });
      await raf(page);
      await rpTab(page, 'component');
      const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
      await expect(tab, `[전제] ${kind} — Component 탭이 살아 있다`).toBeEnabled();
      await expect(tab, `[전제] ${kind} — Component 탭이 눌려 있다`).toHaveAttribute('aria-selected', 'true');
      const f = page.locator(`#panel-right ${sel}`).first();
      await expect(f, `★${kind} ${sel} — 패널에 그려졌다(attached)`).toBeAttached();
      await expect(f, `★${kind} ${sel} — Component 탭에서 보인다(visible)`).toBeVisible();
      expect(errs, errs.join(' | ')).toEqual([]);
      expect(id).toBeTruthy();
    });
  }
}
