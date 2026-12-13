/* grid-picker-343-344.dom.spec.js — 343 GRID-PANEL-PICKER-LABEL-ENDSLOT-01 · 344 GRID-PANEL-LAYOUT-TIDY-01(현빈 11612·11762 · 시트 0.9.14_grid-v1 · 시안 gv1 «후»)
 * 바탕 열차 54541a9d3 에서 빨강(앱 코드 0) — 고침은 ds 342+340 열차 뒤 그 머리 위로.
 *   P1 343 머리 한 줄 = [«Grid picker» · «열 N, 행 M»(지금 칸 수) · 엔드슬롯 접기 토글(prop-chain-btn[data-part=end-slot])] · 옛 «Grid (N×M) — 칸 수 바꾸기» 꺾쇠 머리 없음
 *   P2 343 펼친 몸에 열/행 다시 안 나옴(옛 #grd-grid-picker-label «N × M» 줄 없음 · 피커 칸은 그대로 있음)
 *   P3 343 토글 = 몸 접힘/펼침(엔드슬롯 aria-expanded 따라감)
 *   P4 343 행 높이 = 같은 세 칸 꼴 [Row height | N행 | 엔드슬롯] · 꺾쇠 머리 없음 · 몸에 N 다시 안 나옴(지디 판정 261205 ①)
 *   P5 344 Layout 맨 위 = 그리드 피커 머리(Layout 묶음 첫 줄 · Width 줄보다 앞)
 *   P6 344 Width 줄 하나 — W 칸과 Width sizing(#grd-width-mode) 가 같은 줄(.ui-s2-main 하나) 안
 *   P7 341ⓐ 블럭 배경 Fill 머리 ＋ title = «블럭 배경 칠 더하기»(지디 261201 ⓐ · 꼴 무변)
 *   무변: 저장 키 — 패널을 그렸다고 블럭 dataset 이 바뀌지 않는다(P0 · 바탕에서도 초록)
 * 하네스 = grid-panel-fold.dom.spec.js 그대로(앱 안 띄움 · 레포 파일만 크로미움).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js grid-picker-343-344
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };

const HARNESS = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/css/editor-base.css">
<link rel="stylesheet" href="/css/editor-layout.css">
<link rel="stylesheet" href="/css/editor-canvas.css">
<link rel="stylesheet" href="/css/editor-panels.css">
<link rel="stylesheet" href="/css/editor-props.css">
<link rel="stylesheet" href="/css/color-picker.css">
<link rel="stylesheet" href="/css/editor-blocks.css"></head><body>
<div id="canvas"><div class="section-block"><div class="section-inner" id="host"></div></div></div>
<div id="panel-right"><div class="panel-body"></div></div>
<script src="/js/design-system.js"></script>
<script src="/js/io/section-serialize.js"></script>
<script>window.openIconifyModal = (cb) => cb({ svg: '<svg xmlns="http://www.w3.org/2000/svg"/>', size: 64 });</script>
<script type="module">
  import { makeGridBlock, getGridModel } from '/js/blocks/grid-block.js';
  import { showGridProperties } from '/js/props/prop-grid.js';
  window.__mk = makeGridBlock; window.__model = getGridModel; window.__open = showGridProperties;
  window.__ready = true;
</script></body></html>`;

function installMount(page) {
  return page.addInitScript(() => {
    window.__mount = (fx, addr) => {
      const HOST = document.getElementById('host');
      HOST.innerHTML = ''; document.querySelector('#panel-right .panel-body').innerHTML = '';
      const { row, block } = window.__mk(JSON.parse(JSON.stringify(fx)));
      HOST.appendChild(row); block.classList.add('selected');
      window.__b = block; window.__open(block, addr);
      return block;
    };
  });
}

async function boot(page) {
  await installMount(page);
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/__harness.html') return route.fulfill({ contentType: 'text/html', body: HARNESS });
    const file = path.join(REPO, url.pathname);
    if (!file.startsWith(REPO) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ contentType: MIME[path.extname(file)] || 'text/plain', body: fs.readFileSync(file) });
  });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${ORIGIN}/__harness.html`);
  await page.waitForFunction(() => window.__ready === true);
  await page.setViewportSize({ width: 1280, height: 900 });
  return errs;
}


const FIX_3x2 = {
  cols: [{ width: 1, lines: [] }, { width: 1, lines: [] }, { width: 1, lines: [] }],
  rows: [{ height: 'auto' }, { height: 'auto' }],
  cells: [
    [{ lines: [{ type: 'body', text: 'A' }] }, { lines: [{ type: 'body', text: 'B' }] }, { lines: [{ type: 'body', text: 'C' }] }],
    [{ lines: [{ type: 'body', text: 'D' }] }, { lines: [{ type: 'body', text: 'E' }] }, { lines: [{ type: 'body', text: 'F' }] }],
  ],
};
const mountRead = (page) => page.evaluate((fx) => {
  const ds0 = (() => { const { block } = window.__mk(JSON.parse(JSON.stringify(fx))); return JSON.stringify({ ...block.dataset }); })();
  const b = window.__mount(fx);
  const body = document.querySelector('#panel-right .panel-body');
  const picker = document.getElementById('grd-grid-picker');
  const row = (el) => el && el.closest('.prop-row, .ui-s2-main, .prop-sec-head, .prop-section-title-row');
  const pickHead = [...body.querySelectorAll('.prop-row, .prop-sec-head, .prop-section-title-row')].find((r) => /Grid picker/.test(r.textContent));
  const slot = pickHead && pickHead.querySelector('.prop-chain-btn[data-part="end-slot"]');
  const sbody = picker && picker.parentElement;
  const vis = (el) => !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  const label = document.getElementById('grd-grid-picker-label');
  const rowhHead = [...body.querySelectorAll('.prop-row, .prop-sec-head, .prop-section-title-row')].find((r) => /Row height/.test(r.textContent));
  const rowhSlot = rowhHead && rowhHead.querySelector('.prop-chain-btn[data-part="end-slot"]');
  const rowhOld = document.getElementById('grd-rowh-toggle');
  const rowhBody = document.getElementById('grd-rowh-body');
  const w = document.getElementById('grd-width-number'), wm = document.getElementById('grd-width-mode');
  const order = (a, z) => !!(a && z && (a.compareDocumentPosition(z) & Node.DOCUMENT_POSITION_FOLLOWING));
  return {
    oldHead: !!document.getElementById('grd-size-toggle') && /칸 수 바꾸기/.test(document.getElementById('grd-size-toggle').textContent),
    pickHeadText: pickHead ? pickHead.textContent.replace(/\s+/g, ' ').trim() : null,
    pickValues: ['grd-cols-number', 'grd-rows-number'].map((id) => pickHead?.querySelector('#' + id)?.value ?? null),
    slot: slot ? slot.getAttribute('aria-expanded') : null,
    bodyCells: picker ? picker.querySelectorAll('.grid-picker-cell').length : 0,
    labelInBody: !!(label && sbody && sbody.contains(label)),
    rowhHeadText: rowhHead ? rowhHead.textContent.replace(/\s+/g, ' ').trim() : null,
    rowhOldChevron: !!(rowhOld && /행 높이/.test(rowhOld.textContent) && rowhOld.querySelector('.prop-sec-chevron, svg')),
    rowhSlot: !!rowhSlot,
    rowhBodyRepeatsN: !!(rowhBody && /2\s*행/.test(rowhBody.textContent.replace(/행\s*[12]\b/g, ''))),
    pickAfterWidth: order(w, pickHead),
    pickBeforeRatio: order(pickHead, document.getElementById('grd-col-ratio')),
    widthSameRow: !!(w && wm && row(w) === row(wm)),
    dsSame: JSON.stringify({ ...b.dataset }) === ds0,
  };
}, FIX_3x2);

test('P0 무변 — 패널을 그려도 블럭 dataset 그대로(바탕에서도 초록)', async ({ page }) => {
  const errs = await boot(page); const r = await mountRead(page);
  expect(r.dsSame).toBe(true); expect(errs).toEqual([]);
});
test('P1 343 머리 한 줄 = Grid picker · 열 3, 행 2 · 엔드슬롯 접기 토글 · 옛 «칸 수 바꾸기» 머리 없음', async ({ page }) => {
  const errs = await boot(page); const r = await mountRead(page);
  expect.soft(r.oldHead, '옛 «Grid (N×M) — 칸 수 바꾸기» 머리가 남았다').toBe(false);
  expect.soft(r.pickHeadText, '«Grid picker» 머리 줄이 없다').toMatch(/Grid picker/);
  expect.soft(r.pickValues, '② D7(현빈 13671) — 머리 줄의 열·행 두 칸 = 지금 칸 수').toEqual(['3', '2']);
  expect.soft(r.slot, '머리 줄 끝에 엔드슬롯 접기 토글(prop-chain-btn[data-part=end-slot])이 없다').not.toBe(null);
  expect(errs).toEqual([]);
});
test('P2 343 펼친 몸에 열/행 다시 안 나옴 · 피커 칸은 그대로', async ({ page }) => {
  const errs = await boot(page); const r = await mountRead(page);
  expect.soft(r.labelInBody, '몸 안에 «N × M» 라벨(#grd-grid-picker-label)이 또 나온다').toBe(false);
  expect.soft(r.bodyCells, '피커 칸이 사라졌다').toBeGreaterThan(0);
  expect(errs).toEqual([]);
});
test('P3 343 엔드슬롯 토글 = 몸 접힘/펼침', async ({ page }) => {
  const errs = await boot(page);
  await mountRead(page);
  const r = await page.evaluate(() => {
    const body = document.querySelector('#panel-right .panel-body');
    const head = [...body.querySelectorAll('.prop-row, .prop-sec-head, .prop-section-title-row')].find((x) => /Grid picker/.test(x.textContent));
    const btn = head && head.querySelector('.prop-chain-btn[data-part="end-slot"]'); if (!btn) return null;
    const picker = document.getElementById('grd-grid-picker'), vis = () => !!picker.getClientRects().length;
    const a = [btn.getAttribute('aria-expanded'), vis()]; btn.click(); const z = [btn.getAttribute('aria-expanded'), vis()]; btn.click();
    return { a, z, back: [btn.getAttribute('aria-expanded'), vis()] };
  });
  expect(r, '엔드슬롯 토글이 없다').not.toBe(null);
  expect(r.a, '기대 바뀜(② U11 · 지디 판정 · 13671 부품 꼴 · 343 원문에 «처음 접힘» 없음) — 처음 = 펼침').toEqual(['true', true]);
  expect(r.z[1], '눌러도 몸 보임이 안 바뀐다').toBe(!r.a[1]);
  expect(r.back, '두 번 누르면 처음으로').toEqual(r.a);
  expect(errs).toEqual([]);
});
test('P4 343 행 높이 = 같은 세 칸 꼴 [Row height · 2행 · 엔드슬롯] · 꺾쇠 머리 없음 · 몸에 N 다시 안 나옴(지디 판정 ①)', async ({ page }) => {
  const errs = await boot(page); const r = await mountRead(page);
  expect.soft(r.rowhHeadText, '«Row height» 머리 줄이 없다').toMatch(/Row height/);
  expect.soft(r.rowhHeadText, '머리 줄에 행 수(2행)가 없다').toMatch(/2\s*행/);
  expect.soft(r.rowhSlot, '«Row height» 줄에 엔드슬롯 토글이 없다').toBe(true);
  expect.soft(r.rowhOldChevron, '옛 «행 높이 (N행)» 꺾쇠 머리가 남았다').toBe(false);
  expect.soft(r.rowhBodyRepeatsN, '펼친 몸에 «2행»이 또 나온다').toBe(false);
  expect(errs).toEqual([]);
});
/* 기대 바뀜(② D8 · 345 · layout_v1.31 L4) — 옛 «Layout 맨 위» → Dimensions(Width) → Padding → 피커 → 비율 */
test('P5 344 그리드 피커 머리 = Width 뒤 · 열 비율 앞', async ({ page }) => {
  const errs = await boot(page); const r = await mountRead(page);
  expect.soft(r.pickAfterWidth, '피커 머리가 Width 줄보다 앞').toBe(true);
  expect.soft(r.pickBeforeRatio, '피커 머리가 열 비율보다 뒤').toBe(true);
  expect(errs).toEqual([]);
});
test('P6 344 Width 줄 하나 — W 칸과 Width sizing 이 같은 줄', async ({ page }) => {
  const errs = await boot(page); const r = await mountRead(page);
  expect.soft(r.widthSameRow, '#grd-width-number 와 #grd-width-mode 가 다른 줄').toBe(true);
  expect(errs).toEqual([]);
});
test('P7 341ⓐ 블럭 배경 Fill 머리 ＋ title «블럭 배경 칠 더하기»', async ({ page }) => {
  const errs = await boot(page); await mountRead(page);
  const t = await page.evaluate(() => document.getElementById('grd-bbg-fill-add')?.getAttribute('title') ?? null);
  expect(t, '블럭 배경 ＋(#grd-bbg-fill-add) title').toBe('Add block fill');   // ★기대 바뀜(공용 P13 c36ed65dc · title 영어 · bt2 T6 b230f010b 핀 같은 낱말 · BISECT-A7-P7-874f · 지디 판 · 단언 수 같음)
  expect(errs).toEqual([]);
});
