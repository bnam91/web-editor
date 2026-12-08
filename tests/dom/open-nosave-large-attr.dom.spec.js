/* open-nosave-large-attr — 413 OPEN-NOSAVE-LARGE-ATTR-01 (지디 261205 GO · OPEN-NOSAVE 리뷰 r1 minor 2)
 * 왜: OPEN-NOSAVE 탐침은 속성 합이 256K 넘는 요소를 «묻지 않고 편집»으로 셌다(shortcut). 하프톤 덮개(img.asset-halftone · PNG data URL ×2 해상도)는
 *     열 때 억제 창 «뒤»에 붙는데 src 가 MB 단위라 편집으로 세져 → 열기만 해도 proj.json 다시 씀.
 *     인텔 실앱 c56/c57(열차 9b13e1044): 하프톤 판 열기만 8/8 다시 씀(덮개 src 2.39MB · 8.08MB) · 센 변이 = childList IMG.asset-halftone 하나 · 하프톤 없는 판 4/4 그대로.
 * 칸: K1 큰 덮개 붙임 = 편집 아님 · K2 큰 덮개 다시 굽기(src 바뀜) = 편집 아님 · K3 진짜 길(data-halftone 판 applyProjectData → 덮개 > 256K) = 미저장 0 · 세대 그대로
 *     K4 [양성] 덮개가 아닌 그림의 큰 src 바뀜 = 편집 · K5 [음성] 큰 덮개 class 뗌 = 세대 오름(class 변이는 미저장엔 원래 안 닿음 · save-load meaningful) · (N6 «안 벗기는 요소의 큰 속성 = 편집»은 open-nosave-stripped 그대로)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, ORIGIN } = require('./_root-harness.js');

const PID = 'proj_1700000000413';
const released = (page) => page.waitForFunction(() => window.state._suppressAutoSave === false);
const frames = (page) => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 0)))));
const BIG = (c) => 'data:image/png;base64,' + c.repeat(300000);   // 256K 넘는 data URL(내용은 안 읽힌다 · 길이만)

async function open(page, canvas) {
  await bootApp(page);
  await page.goto(`${ORIGIN}/index.html?project=${PID}`);
  await page.waitForFunction(() => typeof window.applyProjectData === 'function' && typeof window.addSection === 'function' && document.readyState === 'complete', null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.addSection(); });
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 15000 });
  await page.evaluate((c) => {
    if (c === 'NOISE') {   // 잡음 사진 1200×800 — 덮개 PNG 가 256K 를 넘게
      const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 800; const x = cv.getContext('2d'); const im = x.createImageData(1200, 800);
      let s = 12345; for (let i = 0; i < im.data.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; im.data[i] = s & 255; im.data[i + 1] = (s >> 8) & 255; im.data[i + 2] = (s >> 16) & 255; im.data[i + 3] = 255; }
      x.putImageData(im, 0, 0);
      const ht = JSON.stringify({ size: 8, gap: 10, angle: 45, shape: 'circle', color: 'image', bg: 'white' }).replace(/"/g, '&quot;');
      c = '<div class="section-block" id="sec_la"><div class="section-inner">'
        + `<div class="asset-block has-image" id="ab_la" data-halftone="${ht}" style="width: 860px;"><div class="asset-img-clip"><img class="asset-img" style="width: 100%; display: block;" src="${cv.toDataURL('image/png')}"></div></div>`
        + '</div></div>';
    }
    const s = JSON.parse(window.serializeProject()); s.pages.forEach((p) => { p.canvas = c; }); window.applyProjectData(s);
  }, canvas);
  await released(page); await frames(page);
}
const PLAIN = '<div class="section-block" id="sec_la"><div class="section-inner">'
  + '<div class="text-block" id="tb_la"><div class="tb-body">글</div></div>'
  + '<div class="asset-block has-image" id="ab_la" style="width: 300px;"><div class="asset-img-clip"><img class="asset-img" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></div></div>'
  + '</div></div>';
const state = (page) => page.evaluate(() => ({ unsaved: window.hasUnsavedChanges(), gen: window.__canvasGen() }));
const after = async (page, fn, arg) => { await page.evaluate(fn, arg); await frames(page); return state(page); };

test('K1 큰 하프톤 덮개 붙임(창 뒤) — 편집 아님', async ({ page }) => {
  await open(page, PLAIN);
  const s0 = await state(page);
  expect(s0.unsaved, '전제 — 연 뒤 미저장 0').toBe(false);
  const s1 = await after(page, (src) => { const h = document.createElement('img'); h.className = 'asset-halftone'; h.id = 'ht_la'; h.setAttribute('src', src); document.querySelector('#ab_la .asset-img-clip').appendChild(h); }, BIG('A'));
  expect(s1, '★직렬화가 지우는 큰 덮개 붙임이 편집으로 잡혔다').toEqual(s0);
});

test('K2 큰 하프톤 덮개 다시 굽기(src 바뀜) — 편집 아님', async ({ page }) => {
  await open(page, PLAIN);
  await after(page, (src) => { const h = document.createElement('img'); h.className = 'asset-halftone'; h.id = 'ht_la'; h.setAttribute('src', src); document.querySelector('#ab_la .asset-img-clip').appendChild(h); }, BIG('A'));
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 15000 });   // (옛 판) 붙임 저장이 끝나기를 — 이 칸은 다시 굽기만 잰다
  const s1 = await state(page);
  const s2 = await after(page, (src) => { document.getElementById('ht_la').setAttribute('src', src); document.getElementById('ht_la').dataset.htSig = 'k2'; }, BIG('B'));
  expect({ unsaved: s2.unsaved, gen: s2.gen }, '★큰 덮개 다시 굽기가 편집으로 잡혔다').toEqual({ unsaved: false, gen: s1.gen });
});

test('K3 진짜 길 — data-halftone 판을 열면 덮개(> 256K)가 붙어도 미저장 0 · 세대 그대로', async ({ page }) => {
  test.setTimeout(60000);
  await open(page, 'NOISE');
  const s0 = await state(page);
  await page.waitForFunction(() => (document.querySelector('#ab_la .asset-img-clip > img.asset-halftone')?.getAttribute('src') || '').length > 262144, null, { timeout: 30000, polling: 100 });
  await frames(page);
  expect(await state(page), '★열기만 했는데 하프톤 덮개가 편집으로 잡혔다').toEqual(s0);
  expect(s0.unsaved).toBe(false);
});

test('K4 [양성] 덮개 아닌 그림의 큰 src 바뀜 = 편집', async ({ page }) => {
  await open(page, PLAIN);
  const s1 = await after(page, (src) => document.querySelector('#ab_la img.asset-img').setAttribute('src', src), BIG('C'));
  expect(s1.unsaved, '★저장본에 실리는 그림 src 바뀜이 편집으로 안 잡혔다').toBe(true);
});

test('K5 [음성] 큰 덮개에서 class 를 떼면(이제 저장본에 실림) = 세대 오름', async ({ page }) => {
  await open(page, PLAIN);
  await after(page, (src) => { const h = document.createElement('img'); h.className = 'asset-halftone'; h.id = 'ht_la'; h.setAttribute('src', src); document.querySelector('#ab_la .asset-img-clip').appendChild(h); }, BIG('A'));
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 15000 });
  const s0 = await state(page);
  const s1 = await after(page, () => { document.getElementById('ht_la').className = 'asset-extra'; });
  expect(s1.gen, '★벗김에서 빠지는 큰 요소 변이가 세대를 안 올렸다').toBeGreaterThan(s0.gen);   // class 변이는 미저장(meaningful)엔 원래 안 닿고 세대(_isGenNeutral → 탐침)로만 잡힌다
});
