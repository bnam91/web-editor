/* grid-width-fit-344.dom.spec.js — 344 ◑ 회송(미카사 98판 · 지디 261206): Width 한 줄 안 sizing select 글이 잘림(«Fil | F.»)
 *   W1 sizing select 의 고른 글(Fixed · Fill)이 select 안쪽 폭(clientWidth − 좌우 padding) 안에 다 든다 — 글 폭 = 같은 글꼴 canvas measureText
 *      + scrollWidth ≤ clientWidth(지디 문구 그대로)
 *   W2 숫자 칸(#grd-width-number)도 값(«860» 꼴)이 다 보인다 — select 를 넓혀 숫자가 잘리면 안 됨
 *   상태 = 그리드 3×2 · 모드 fill / fixed 둘 · 숫자 비움 / 860
 * 하네스 = grid-picker-343-344(앱 안 띄움 · 레포 파일만)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js grid-width-fit-344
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

const fitRead = (page) => page.evaluate(() => {
  const s = document.getElementById('grd-width-mode'), n = document.getElementById('grd-width-number');
  const cv = document.createElement('canvas').getContext('2d');
  const tw = (el, t) => { const cs = getComputedStyle(el); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return cv.measureText(t).width; };
  const inner = (el) => { const cs = getComputedStyle(el); return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); };
  const opt = s.options[s.selectedIndex];
  return { mode: s.value, text: opt.textContent.trim(), textW: Math.ceil(tw(s, opt.textContent.trim())), innerW: Math.floor(inner(s)), sw: s.scrollWidth, cw: s.clientWidth,
    num: n.value || n.placeholder || '', numW: Math.ceil(tw(n, n.value || '860')), numInner: Math.floor(inner(n)) };
});
for (const mode of ['fill', 'fixed']) {
  test(`W1·W2 344 Width 한 줄 — 모드 ${mode} 글 다 보임 · 숫자 칸도`, async ({ page }) => {
    const errs = await boot(page);
    await page.evaluate((fx) => window.__mount(fx), FIX_3x2);
    await page.evaluate((mode) => { const s = document.getElementById('grd-width-mode'); s.value = mode; if (mode === 'fixed') { const n = document.getElementById('grd-width-number'); n.value = '860'; } }, mode);
    const r = await fitRead(page);
    expect.soft(r.textW, `★W1 «${r.text}» 글 폭 ${r.textW} > select 안쪽 ${r.innerW}(잘림)`).toBeLessThanOrEqual(r.innerW);
    expect.soft(r.sw, `★W1 scrollWidth ${r.sw} > clientWidth ${r.cw}`).toBeLessThanOrEqual(r.cw);
    expect.soft(r.numW, `★W2 숫자 «860» 폭 ${r.numW} > 숫자 칸 안쪽 ${r.numInner}`).toBeLessThanOrEqual(r.numInner);
    expect(errs).toEqual([]);
  });
}
