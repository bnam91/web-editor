/* rp-212-padhint-focus-f4 — 우측패널 #212(T1 15366 7-4 덧 · 지디 판 · 탑 261215 · 앱 0 · 바탕 train 9f6e99062) · t1b-train-f4 7-4(클래스·변수만 잼)를 «보이는 픽셀»로 갈음한 새 파일(줄마다 파일)
 *   표 고름 → 좌우 패딩 숫자칸(#tbl-padx-number)
 *   P1 [빨] 진짜 클릭(포커스) 동안 = 패딩 자리 띠 픽셀 보임 · 600ms(400ms 넘게) 포커스 유지해도 보임 · Esc 로 포커스 나가면 = 띠 픽셀 사라짐
 *   P2 [빨] 칸 위에 마우스만 올림(호버 · 클릭 0) 동안 = 띠 픽셀 보임
 *   PC [대조] 섹션 좌우 패딩 라벨 끌기(#sec-padx-number-scrub) 하는 동안 = 띠 픽셀 보임(지금 초)
 * 잼: 띠 = 블럭(표)·섹션 안쪽의 왼 패딩 자리 화면 캡처 평균색 — 띠 없는 첫 캡처(바탕)와 견준 색 차(채널 합 > COLOR_DIFF) = «보임» · 캡처 해독 = 쪽 안 Image→canvas(새 의존 0)
 *   600ms = performance.now 조건 기다림(고정 대기 0) · 띠 거둠 타이머(~400ms)를 넘기려는 뜻.
 * 안 잰 것: 프레임 패딩 칸 · 섹션 아래 패딩 · 패딩 비주얼 끔(게이트) · 실앱.
 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const COLOR_DIFF = 12;   // 평균색 채널 합 차 — 이 위 = 띠 보임
const PAD = 24;
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const hintOff = (page) => page.waitForFunction(() => !document.body.classList.contains('gdt-pad-on'), null, { timeout: 3000 });
const elapsed = (page, ms) => page.evaluate(() => performance.now()).then((t0) => page.waitForFunction(([t0, ms]) => performance.now() - t0 >= ms, [t0, ms], { polling: 'raf', timeout: ms + 3000 }));
async function avgColor(page, clip) {
  const b64 = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    return [r / n, gg / n, b / n]; }, b64);
}
const diff = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
/* 표 고름 · 좌우 패딩 PAD 로 놓고 띠가 거둬질 때까지 기다림 → 왼 패딩 자리(세로 가운데 절반) 클립 */
async function tableScene(page) {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await rpTab(page, 'design');   // 좌우 패딩 칸 = Design 보기(Component 보기면 숨음 · _comp-tab.js)
  await page.waitForFunction(() => !!document.getElementById('tbl-padx-number')?.getClientRects().length, null, { timeout: 3000 }).catch(() => {});
  expect(await page.evaluate(() => !!document.getElementById('tbl-padx-number')?.getClientRects().length), '[전제] Design 보기 · #tbl-padx-number 보임').toBe(true);
  await page.evaluate((v) => { const e = document.getElementById('tbl-padx-number'); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); }, PAD);
  await hintOff(page);
  const clip = await page.evaluate((v) => { const b = window.__gT || document.querySelector('#canvas .table-block.selected, #canvas .table-block'); b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect(), z = r.width / b.offsetWidth, w = Math.max(2, Math.floor(v * z) - 2);
    return { x: Math.round(r.left + 1), y: Math.round(r.top + r.height * 0.25), width: w, height: Math.max(4, Math.round(r.height * 0.5)) }; }, PAD);
  await f2(page);
  /* [전제] 클립 자리 맞음 — 띠 없는 바탕 한 장 → 값 넣은 «직후»(거둠 타이머 앞) 같은 클립에 띠 보임 → 거둬질 때까지 기다림 */
  await hintOff(page).catch(() => {});
  const base0 = await avgColor(page, clip);
  await page.evaluate((v) => { const e = document.getElementById('tbl-padx-number'); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); }, PAD + 1);
  const on0 = diff(await avgColor(page, clip), base0);
  expect(on0 > COLOR_DIFF, `[전제] 값 넣은 직후 클립 자리에 띠 보임(색 차 ${on0.toFixed(1)} · 클립 ${JSON.stringify(clip)})`).toBe(true);
  await page.evaluate(() => { const e = document.getElementById('tbl-padx-number'); e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); });
  await hintOff(page);
  await f2(page);
  return clip;
}

test('P1 [빨] #212 표 좌우 패딩 칸 포커스(진짜 클릭) 동안 띠 보임 · 600ms 뒤도 보임 · Esc 뒤 사라짐', async ({ page }) => {
  const clip = await tableScene(page);
  const base = await avgColor(page, clip);
  const n = page.locator('#panel-right #tbl-padx-number'); await n.scrollIntoViewIfNeeded(); await n.click(); await f2(page);
  expect(await page.evaluate(() => document.activeElement?.id), '[전제] 진짜 클릭 = 칸 포커스').toBe('tbl-padx-number');
  const on1 = diff(await avgColor(page, clip), base);
  await elapsed(page, 600);
  const on2 = diff(await avgColor(page, clip), base);
  await page.keyboard.press('Escape'); await page.evaluate(() => document.activeElement?.blur?.()); await hintOff(page).catch(() => {}); await f2(page);
  const off = diff(await avgColor(page, clip), base);
  expect({ focus: on1 > COLOR_DIFF, after600: on2 > COLOR_DIFF, blurGone: off <= COLOR_DIFF },
    `#212 표 패딩 칸 포커스 동안 띠 픽셀(색 차 포커스 ${on1.toFixed(1)} · 600ms 뒤 ${on2.toFixed(1)} · 나간 뒤 ${off.toFixed(1)} · 문턱 ${COLOR_DIFF})`).toEqual({ focus: true, after600: true, blurGone: true });
});

test('P2 [빨] #212 표 좌우 패딩 칸 호버(클릭 0) 동안 띠 보임', async ({ page }) => {
  const clip = await tableScene(page);
  const base = await avgColor(page, clip);
  const b = await page.locator('#panel-right #tbl-padx-number').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await f2(page);
  expect(await page.evaluate(() => document.activeElement?.id || null), '[전제] 호버만 = 포커스 0').not.toBe('tbl-padx-number');
  const on = diff(await avgColor(page, clip), base);
  expect(on > COLOR_DIFF, `#212 표 패딩 칸 호버 동안 띠 픽셀(색 차 ${on.toFixed(1)} · 문턱 ${COLOR_DIFF})`).toBe(true);
});

test('PC [대조] 섹션 좌우 패딩 라벨 끌기 동안 띠 보임', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await page.evaluate(async () => { window.deselectAll(); await window.showSectionProperties(document.querySelector('#canvas .section-block')); });
  await page.waitForFunction(() => !!document.getElementById('sec-padx-number-scrub'), null, { timeout: 3000 });
  await hintOff(page).catch(() => {});
  const clip = await page.evaluate(() => { const inner = document.querySelector('#canvas .section-block .section-inner'); inner.scrollIntoView({ block: 'center' }); const r = inner.getBoundingClientRect();
    const pl = parseFloat(getComputedStyle(inner).paddingLeft) || 0, z = r.width / inner.offsetWidth, w = Math.max(2, Math.floor(pl * z) - 2);
    return { x: Math.round(r.left + 1), y: Math.round(r.top + r.height * 0.25), width: w, height: Math.max(4, Math.round(r.height * 0.5)) }; });
  expect(clip.width > 4, `[전제] 섹션 왼 패딩 자리 있음(폭 ${clip.width})`).toBe(true);
  const base = await avgColor(page, clip);
  const s = await page.locator('#panel-right #sec-padx-number-scrub').boundingBox();
  await page.mouse.move(s.x + s.width / 2, s.y + s.height / 2); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(s.x + s.width / 2 + i * 3, s.y + s.height / 2);
  await f2(page);
  const on = diff(await avgColor(page, clip), base);
  await page.mouse.up();
  expect(on > COLOR_DIFF, `[대조] 섹션 패딩 라벨 끌기 동안 띠 픽셀(색 차 ${on.toFixed(1)} · 문턱 ${COLOR_DIFF})`).toBe(true);
});
