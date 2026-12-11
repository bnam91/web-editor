/* p6-tabmove-probe — ⑥ 복합 블럭의 칸이 «Component 탭에 정말 있다»는 DOM 근거(0d3262457 f6 켬 · 현빈 13590 · 지디 조건 ⑴).
 *   옛 시험을 고친 tests(⑥ f6 탭 옮김) 가 누르는 칸마다 (블럭 종류, 칸) 한 쌍 = 시험 하나:
 *   블럭 넣기 → 고르기 → rpTab component → 그 칸이 DOM 에 붙었고(attached) 보인다(visible).
 *   ★칸이 아예 안 그려지면(진짜 빠짐) 이 시험이 빨강 — 탭만 고쳐 초록이 되는 길을 막는다.
 *   앱 손 0 · 새 칸 0 — 보기만. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab, rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#chb-color-left-hex": 'component', "#crt-float-toggle": 'design', "#crt-fx-rot-number": 'design', "#crt-fx-shadow": 'design', "#crt-fx-target": 'design', "#crt-fx-tilt-number": 'design', "#crt-gapx-number": 'design', "#crt-gapy-number": 'design', "#crt-sheeth-number": 'design', "#cvb-img-shape-group": 'component', "#cvb-title-color-hex": 'component', "#grb-grid-hex": 'design', "#mdl-bw-number": 'design', "#mdl-isize-number": 'component', "#rdl-end-number": 'design', "#rdl-item-label": 'component', "#stb-title-color-hex": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강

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
  ['coupon', 'addCouponBlock', undefined, '.coupon-block', '', ['[data-cpn-preset]', '#cpn-presets']],   // ★#cpn-presets = rpqa-shared-s17 쿠폰 칩 줄 시험이 rpTabFor 로 누르는 칸(통합 줄 ea9 새 빨강 · EA9-TRIAGE)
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

/* ★p6x 덧(a7dfa34db 새 빨강 19 고침 · imac-탑-f5): 고친 시험이 rpTabFor 로 누르는 칸 (블럭, 칸) — 탭은 칸이 든 절이 정함(rpTabFor · Component 절 = Component 탭 · 그 밖 = Design 탭)
   그 탭에서 붙고(attached) 보인다(visible) · 진짜 안 그려지면 빨강(탭만 고쳐 초록 길 막음) */
const PAIRS_ANY = [
  ['cert', 'addCertBlock', undefined, '.cert-block', '', ['#crt-fx-shadow', '#crt-fx-target', '#crt-fx-tilt-number', '#crt-fx-rot-number', '#crt-sheeth-number', '#crt-float-toggle', '#crt-gapx-number', '#crt-gapy-number']],   // 새 블럭 기본 = 격자(cert-block ⑩),
  ['graph grid', 'addGraphBlock', { chartType: 'bar-v' }, '.graph-block', "b.dataset.showGrid = '1'; window.renderGraph(b); window.showGraphProperties(b);", ['#grb-grid-hex']],
  ['radial item', 'addRadialBlock', undefined, '.radial-block', 'window.showRadialProperties(b, 2);', ['#rdl-item-label']],   // 항목 라벨 = 항목을 골라야 그려짐(prop-radial _rdlSel)
  ['radial arc', 'addRadialBlock', undefined, '.radial-block', "b.dataset.shape = 'arc'; window.renderRadialBlock(b); window.showRadialProperties(b, -1);", ['#rdl-end-number']],   // 끝 각도 = 호일 때만(prop-radial isArc)
  ['modal', 'addModalBlock', undefined, '.modal-block', '', ['#mdl-bw-number']],   // F6-d: ＋(#mdl-stroke-on) 숨김 = 굵기 칸이 켬
  ['step', 'addStepBlock', undefined, '.step-block', '', ['#stb-title-color-hex']],
  ['modal icon', 'addModalBlock', { variant: 'icon' }, '.modal-block', 'window.showModalProperties(b);', ['#mdl-isize-number']],   // ★통합 줄 ea9 새 빨강: std128-w1 C5 가 rpTabFor 로 누르는 칸(Content 절 = Component 탭)
  ['card cvb', 'addCanvasBlock', undefined, '.canvas-block', '', ['#cvb-img-shape-group']],   // ★통합 줄 ea9 새 빨강: appearance-move-327 M4 가 rpTabFor 로 누르는 칸(Content 절 = Component 탭)
  ['chat', 'addChatBlock', undefined, '.chat-block', '', ['#chb-color-left-hex']],
  ['simple-card', 'addCanvasBlock', undefined, '.canvas-block', "b.dataset.cardMode='simple'; window.showSimpleCardProperties(b);", ['#cvb-title-color-hex']],
];
for (const [kind, entry, opts, cls, prep, sels] of PAIRS_ANY) {
  for (const sel of sels) {
    test(`PA ${kind} — ${sel} 이 제 절 탭에 붙고 보인다`, async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      const errs = await bootApp(page);
      await page.evaluate(async ({ entry, opts, cls, prep }) => {
        const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
        await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window._activeFrame = null;
        const before = new Set(document.querySelectorAll(cls));
        await window[entry](opts);
        const b = [...document.querySelectorAll(cls)].find((x) => !before.has(x));
        window.selectBlock(b.id);
        if (prep) new Function('b', prep)(b);
      }, { entry, opts, cls, prep });
      await raf(page);
      const f = page.locator(`#panel-right ${sel}`).first();
      await expect(f, `★${kind} ${sel} — 패널에 그려졌다(attached)`).toBeAttached();
      await rpTabFor(page, sel, RPTF_TAB[sel]);
      const sel2 = await f.evaluate((e) => (e.matches('input[type=checkbox]') ? e.closest('label') || e : e).tagName);   // 체크 = 칸(0 크기) 대신 감싼 label 로 봄
      const vis = sel2 === 'LABEL' ? page.locator(`#panel-right label:has(${sel})`).first() : f;
      await expect(vis, `★${kind} ${sel} — 제 절 탭에서 보인다(visible)`).toBeVisible();
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  }
}

/* ★줄 절 Component 이사(⑥ · pos 068ed28f8 챗 + 넓힘 비교·월계관·카드 · 지디 261210 · 13590): 줄 절(#ln-line-panel · 「+ 줄 추가」)이
   Component 보기에서 보이고 · 자리 = 첫 Component 절 몸 맨 앞(line-host _insertAfterHeader 와 같은 고름) · 진짜 안 그려지면(줄 절 없음) 빨강
   주소 = 칸(li:null) 고름 → 패널 다시 열기(lnAugment*Panel 이 그 주소로 줄 절을 얹는다 · comp-body-c5 B2 챗과 같은 길) */
const LINE_HOSTS = [
  ['chat', 'addChatBlock', undefined, '.chat-block', 'showChatProperties', '', { r: 0, c: 0, li: null }],
  ['comparison', 'addComparisonBlock', { cols: [{ title: 'A', rows: [{ type: 'text', text: 'a0' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }] }] }, '.comparison-block', 'showComparisonProperties', '', { r: 0, c: 0, li: null }],
  ['laurel', 'addLaurelBlock', { gridCols: 2 }, '.laurel-block', 'showLaurelProperties', '', { r: 0, c: 0, li: null }],
  ['simple-card', 'addCanvasBlock', undefined, '.canvas-block', 'showSimpleCardProperties', "b.dataset.cardMode = 'simple';", { r: 0, c: 0, li: null }],
];
for (const [kind, entry, opts, cls, show, prep, addr] of LINE_HOSTS) {
  test(`PL ${kind} — 줄 절(#ln-line-panel · 「+ 줄 추가」)이 Component 보기에 보인다 · 첫 Component 절 몸 맨 앞`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async ({ entry, opts, cls, show, prep, addr }) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window._activeFrame = null;
      const before = new Set(document.querySelectorAll(cls));
      await window[entry](opts);
      const b = [...document.querySelectorAll(cls)].find((x) => !before.has(x));
      if (prep) new Function('b', prep)(b);
      window.selectBlock(b.id); window.grdSetActiveLine(b, addr); window[show](b);
    }, { entry, opts, cls, show, prep, addr });
    await raf(page);
    await expect(page.locator('#panel-right #ln-line-panel'), `★${kind} — 줄 절이 패널에 그려졌다(attached)`).toBeAttached();
    await rpTab(page, 'component');
    await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), `[전제] ${kind} — Component 탭이 눌려 있다`).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-right #ln-line-panel'), `★${kind} — 줄 절이 Component 보기에서 보인다`).toBeVisible();
    await expect(page.locator('#panel-right #grd-line-add-kind'), `★${kind} — 「+ 줄 추가」가 Component 보기에서 보인다`).toBeVisible();
    const first = await page.evaluate(() => { const P = document.querySelector('#panel-right .panel-body');
      const body = P.querySelector(':scope > .prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]):not([data-sec-state="special:GIF"], [data-sec-state="special:Layout Guide"]) > .prop-sec-body');
      return !!body && body.firstElementChild?.id === 'ln-line-panel'; });
    expect(first, `★${kind} — 줄 절 자리 = 첫 Component 절 몸 맨 앞`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
