/* h2c-decor-blur.dom.spec.js — 0.9.13 230 DECORBLUR-H2C-SHARP «html2canvas 가 꾸밈 흐림을 안 그린다»
 *
 * ★왜: html2canvas 1.4.1 은 CSS `filter: blur()` 를 안 그린다 ⇒ 웹 빌드 PNG 폴백·목록 썸네일(captureThumbnail = h2c 전용)에
 *   흐림 켠 에셋이 «선명 원본»으로 찍힌다(탑 실측: 줄무늬 그림 회색 비율 흐림 끔 0.070 / 켬 0.094 · 화면 blur 8).
 * 고침 = 클론(onclone 자리)에서 blur 걸린 그림을 canvas ctx.filter 로 «미리 흐려 구운» 그림으로 바꿔 끼움
 *   (js/io/capture-safety.js bakeFilterBlurForH2C · neutralizeObjectFitForH2C 꼴 · 원본 DOM 무변).
 *
 *   T1 ★음성대조 — 굽기를 끄면 h2c 결과가 선명(회색 비율 낮음)
 *   T2 ★고침 — 굽기를 켜면 흐림(회색 비율 높음) · 바꾼 장수 = 흐림 걸린 1장만
 *   T3 ★양성대조 — 흐림 없는 그림은 두 경우 모두 선명(계측기가 줄무늬를 «선명»으로 셀 줄 안다)
 *   T4 원본 DOM 무변 — 라이브 그림의 filter·src 그대로
 *
 * ⛔앱을 «안» 띄운다. 실행: npm run test:dom -- h2c-decor-blur
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const APP_CSS_LINKS = ['editor-base', 'editor-canvas', 'editor-layout', 'editor-blocks', 'editor-extra']
  .map(n => `<link rel="stylesheet" href="/css/${n}.css">`).join('\n');

const HARNESS = `<!doctype html><html><head><meta charset="utf-8">
${APP_CSS_LINKS}
<style>
  #canvas{width:860px;}
  .section-block{position:relative;background:#fff;}
  .section-inner{padding-left:72px;padding-right:72px;display:block;}
  .row{position:relative;display:flex;width:100%;}
</style>
<script src="/vendor/html2canvas/html2canvas.min.js"></script>
</head><body>
<div id="canvas-wrap"><div id="canvas-scaler"><div id="canvas">
  <div class="section-block" id="sec"><div class="section-inner" data-padding-x="72">
    <!-- ① 흐림 켠 에셋(data-decor-blur 8 · 그림 인라인 filter = writeImgFilter 가 쓰는 꼴) -->
    <div class="row" data-layout="stack">
      <div class="asset-block has-image" id="hostBlur" data-decor-blur="8" style="width:400px;height:200px;align-self:center;--decor-blur:8px">
        <div class="asset-img-clip"><img class="asset-img" id="blur" draggable="false" style="filter:blur(8px)"></div>
      </div>
    </div>
    <!-- ② 양성대조 — 흐림 없는 같은 그림 -->
    <div class="row" data-layout="stack">
      <div class="asset-block has-image" style="width:400px;height:200px;align-self:center;">
        <div class="asset-img-clip"><img class="asset-img" id="sharp" draggable="false"></div>
      </div>
    </div>
  </div></div>
</div></div></div>
<script type="module">
  import * as cs from '/js/io/capture-safety.js';
  window.__strip = cs.stripEditorOnlyForCapture;
  window.__objfit = cs.neutralizeObjectFitForH2C;
  window.__bake = cs.bakeFilterBlurForH2C;   // 고치기 전 = undefined(T2 빨강)
  /* 줄무늬 400×200 — 2px 검정/흰 세로줄. 선명 = 회색 거의 0 · blur 8 = 거의 전부 회색 */
  const c = document.createElement('canvas');
  c.width = 400; c.height = 200;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 400, 200);
  x.fillStyle = '#000'; for (let i = 0; i < 400; i += 4) x.fillRect(i, 0, 2, 200);
  const url = c.toDataURL('image/png');
  window.__src = url;
  await Promise.all(['blur', 'sharp'].map(id => new Promise(res => {
    const im = document.getElementById(id);
    im.onload = res; im.onerror = res; im.src = url;
  })));
  window.__ready = true;
</script></body></html>`;

async function boot(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/__harness.html') return route.fulfill({ contentType: 'text/html', body: HARNESS });
    const file = path.join(REPO, decodeURIComponent(url.pathname));
    if (!file.startsWith(REPO) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ contentType: MIME[path.extname(file)] || 'text/plain', body: fs.readFileSync(file) });
  });
  await page.goto(`${ORIGIN}/__harness.html`);
  await page.waitForFunction(() => window.__ready === true);
  return errs;
}

/** captureThumbnail 줄 그대로: 클론 → 걷기 → 붙이기 → object-fit 중화 → (굽기) → h2c. 상자 안쪽(가장자리 16px 뺌) 회색 비율을 잰다. */
const shoot = (page, withFix) => page.evaluate(async (withFix) => {
  const sec = document.getElementById('sec');
  const clone = sec.cloneNode(true);
  window.__strip(clone);
  clone.style.cssText += ';position:fixed;top:-99999px;left:0;width:860px;margin:0;outline:none;';
  document.body.appendChild(clone);
  await window.__objfit(clone);
  const baked = withFix ? await window.__bake(clone) : 0;
  const cr = clone.getBoundingClientRect();
  const boxes = {};
  for (const id of ['blur', 'sharp']) {
    const r = clone.querySelector('#' + id).closest('.asset-block').getBoundingClientRect();
    boxes[id] = { x: Math.round(r.left - cr.left), y: Math.round(r.top - cr.top), w: Math.round(r.width), h: Math.round(r.height) };
  }
  const canvas = await html2canvas(clone, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
  const ctx = canvas.getContext('2d');
  const gray = {};
  for (const [id, b] of Object.entries(boxes)) {
    const d = ctx.getImageData(b.x + 16, b.y + 16, b.w - 32, b.h - 32).data;
    let g = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      n++;
      const R = d[i], G = d[i + 1], B = d[i + 2];
      if (Math.max(R, G, B) - Math.min(R, G, B) < 24 && R > 50 && R < 205) g++;
    }
    gray[id] = +(g / n).toFixed(3);
  }
  clone.remove();
  return { baked, gray };
}, withFix);

test('T1 ★음성대조 — 굽기를 끄면 h2c 가 흐림을 «안» 그린다(선명 원본)', async ({ page }) => {
  const errs = await boot(page);
  const r = await shoot(page, false);
  console.log('  T1(고치기 전):', JSON.stringify(r));
  expect(r.gray.blur, '★고치기 전인데 흐림이 그려졌다 — 전제(h2c 가 filter 를 모른다)가 깨졌다').toBeLessThan(0.3);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 ★고침 — 굽기를 켜면 h2c 결과도 흐리다 · 흐림 걸린 1장만 바꿈', async ({ page }) => {
  const errs = await boot(page);
  expect(await page.evaluate(() => typeof window.__bake), '★bakeFilterBlurForH2C 가 없다').toBe('function');
  const r = await shoot(page, true);
  console.log('  T2(고친 뒤):', JSON.stringify(r));
  expect(r.baked, '★바꾼 장수가 1 이 아니다(0 = 안 돎 · 2 = 흐림 없는 그림까지)').toBe(1);
  expect(r.gray.blur, `흐림 켠 그림의 회색 비율 ${r.gray.blur} — blur 8 이면 거의 전부 회색`).toBeGreaterThan(0.8);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3 ★양성대조 — 흐림 없는 그림은 두 경우 모두 선명(계측기 증명)', async ({ page }) => {
  await boot(page);
  const before = (await shoot(page, false)).gray.sharp;
  const after = await page.evaluate(() => typeof window.__bake) === 'function' ? (await shoot(page, true)).gray.sharp : before;
  console.log('  T3 sharp before:', before, ' after:', after);
  expect(before).toBeLessThan(0.3);
  expect(after).toBeLessThan(0.3);
});

test('T4 원본 DOM 무변 — 라이브 그림의 filter·src 그대로', async ({ page }) => {
  await boot(page);
  if (await page.evaluate(() => typeof window.__bake) === 'function') await shoot(page, true);
  const live = await page.evaluate(() => { const im = document.getElementById('blur'); return { f: im.style.filter, same: im.src === window.__src }; });
  expect(live).toEqual({ f: 'blur(8px)', same: true });
});
