/* fx-shadows-render.dom.spec.js — t13B-05 다중 그림자 «그리기» (현빈 261119 · 피그마 Effects 꼴)
 *   실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/fx-shadows-render.dom.spec.js --workers=1
 *   기법(코드): 도형 = svg 안 <filter>(줄마다 사슬 → feMerge) · 프레임 = drop(spread 0) filter + drop(spread≠0)·inner box-shadow · 에셋 = drop 만.
 *   G0 전제 — 다리·장면·배율 멎음
 *   G1 옛 6키 문서 = 안 바뀐다: watchAllFx 앞뒤 outerHTML 바이트 동일 · 저장 왕복 뒤 키·인라인 filter 그대로 · 새 꼴(fxShadows·svg 필터) 0
 *   G2 사각 도형 Inner + Drop — svg 필터 · 안 위쪽 띠 = inner 색 · 밖 오른쪽 = drop 색 · 가운데·왼쪽 밖 무변(양성대조 = 걸기 전 같은 점)
 *   G3 Spread — drop spread 6(blur 0) 의 오른쪽 띠 폭 ≈ 6px · spread 0 = 0px(양성대조)
 *   G4 쌓는 순서 — 같은 자리 drop 둘: 앞 줄 색이 보인다 · 순서를 바꾸면 다른 색
 *   G5 프레임 — inner = --fxsh-inner ::after 겹(W2 · 자식 위 · 안 위쪽 띠 어두움) · drop spread 0 = filter · drop spread = box-shadow
 *   G6 ⌘Z 한 번 = 걸기 전(키 0 · svg 필터 0) · 저장→다시 열기 = 같은 필터 글자·같은 픽셀
 *   G7 크기 바꿈 → 필터 viewBox 값이 다시 지어져 화면 px 고정(dy = y×100/H)
 *   양성대조: _patches/T13B05-U2-CTL-merge-order.patch(drop 쌓는 순서 뒤집음) → G4 빨강.
 * ⛔page.waitForTimeout 0곳 — 조건 기다림만.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="gS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="gR1" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="gR2" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="gR3" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:80px"></div></div></div>`);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'gSh';
    const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'gShF';
    w.dataset.width = '100'; w.dataset.height = '100'; w.style.width = '100px'; w.style.height = '100px';
    w.appendChild(sb); document.getElementById('gR1').appendChild(w);
    sb.querySelectorAll('[fill]').forEach(n => { if (n.getAttribute('fill') !== 'none') n.setAttribute('fill', '#00aa44'); });
    sb.dataset.shapeColor = '#00aa44'; sb.querySelector('svg').style.color = '#00aa44';
    const fr = window.makeFrameBlock({ fullWidth: false }); fr.id = 'gFr';
    fr.style.width = '160px'; fr.dataset.width = '160'; fr.style.height = '100px'; fr.dataset.height = '100'; fr.dataset.hMode = 'fixed';
    fr.style.background = '#ddeeff';
    document.getElementById('gR2').appendChild(fr);
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; const x = cv.getContext('2d'); x.fillStyle = '#ff6600'; x.fillRect(0, 0, 120, 80);
    const r = window.makeAssetBlock(); const ab = r.block || r; ab.id = 'gA'; document.getElementById('gR3').appendChild(ab);
    window.rebindAll?.(); window.updateAssetBlock('gA', { imgSrc: cv.toDataURL('image/png') });
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  });
  await waitZoomSettled(page, 100);
  return errs;
}

/** 블럭 화면 사각형(가운데로 스크롤한 뒤). */
const rect = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; }, id);
/** 화면 점들의 [r,g,b] — 스크린샷 한 장에서. */
const pix = async (page, pts) => {
  const buf = await page.screenshot();
  return page.evaluate(async ({ b64, pts }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return pts.map(([X, Y]) => { const d = x.getImageData(Math.round(X), Math.round(Y), 1, 1).data; return [d[0], d[1], d[2]]; });
  }, { b64: buf.toString('base64'), pts });
};
const isRed = ([r, g, b]) => r > 180 && g < 90 && b < 90;
const isBlue = ([r, g, b]) => b > 180 && r < 90 && g < 90;
const isGreen = ([r, g, b]) => g > 130 && r < 60 && b < 110;
const filterOf = (page, id) => page.evaluate((id) => { const f = document.querySelector(`#${id} svg.shape-svg > filter[id^="fxsh-"]`); return f ? f.outerHTML : null; }, id);
const rows = (page, id, list) => page.evaluate(([id, list]) => window.setFxShadows(document.getElementById(id), list, { history: false }).ok, [id, list]);
/** 그린 뒤(인라인·svg 가 바뀐 뒤) 한 프레임 — 조건: 두 rAF. */
const frame = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

test('G0 전제 — 다리 · 장면 · 프레임 기본 자름(래퍼)', async ({ page }) => {
  const errs = await setup(page);
  expect(await page.evaluate(() => ['fxShadowsOf', 'setFxShadows', 'setFxShadowRow', 'addFxShadowRow', 'removeFxShadowRow', 'watchAllFx'].map(k => typeof window[k]))).toEqual(Array(6).fill('function'));
  expect(await page.evaluate(() => ['gSh', 'gShF', 'gFr', 'gA'].map(id => !!document.getElementById(id)))).toEqual([true, true, true, true]);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('gShF')).overflow), '[전제] 래퍼는 기본으로 자른다(아래 G2 의 visible 이 뜻을 가진다)').toBe('clip');   // 76행 t13B-03 리뷰3 ④ — 프레임 기본 자름 hidden → clip(css/editor-blocks.css · 자르기만 · 숨은 스크롤 없음) · f408c9983 기대 바뀜 꼴
  expect(errs).toEqual([]);
});

test('G1 ★옛 6키 문서는 안 바뀐다 — watchAllFx 앞뒤 바이트 · 저장 왕복 · 새 꼴 0', async ({ page }) => {
  const errs = await setup(page);
  for (const id of ['gSh', 'gFr', 'gA']) await page.evaluate((id) => window.setFxShadow(document.getElementById(id), { state: 'on', x: 7, y: 5, blur: 6, op: 70, color: '#112233' }, { history: false }), id);
  const snap = () => page.evaluate(() => ['gSh', 'gFr', 'gA'].map(id => document.getElementById(id).outerHTML));
  const before = await snap();
  await page.evaluate(() => window.watchAllFx(document.getElementById('canvas')));
  expect(await snap(), '★watchAllFx(문서 연 뒤 길)가 옛 6키 블럭을 한 바이트도 안 바꾼다').toEqual(before);
  const st = () => page.evaluate(() => ['gSh', 'gFr', 'gA'].map(id => { const e = document.getElementById(id);
    return { keys: Object.fromEntries(Object.entries(e.dataset).filter(([k]) => k.startsWith('fxShadow'))), filter: e.style.filter, box: e.style.boxShadow, svgF: e.querySelectorAll('filter[id^="fxsh-"]').length }; }));
  const s0 = await st();
  for (const s of s0) { expect(s.filter, '[전제] 옛 그리기 = drop-shadow').toContain('drop-shadow'); expect(s.keys.fxShadows).toBeUndefined(); expect(s.svgF).toBe(0); expect(s.box).toBe(''); }
  const data = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(data));
  await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
  await page.waitForFunction(() => !!document.getElementById('gA'));
  expect(await st(), '★저장 왕복 — 키·인라인 filter 그대로 · 새 꼴 0').toEqual(s0);
  expect(errs).toEqual([]);
});

test('G2 사각 도형 Inner + Drop — svg 필터 · 안 위쪽 = inner · 밖 오른쪽 = drop · 나머지 무변', async ({ page }) => {
  const errs = await setup(page);
  const q = await rect(page, 'gSh');
  const P = [[q.l + q.w / 2, q.t + 4], [q.r + 6, q.t + q.h / 2], [q.l + q.w / 2, q.t + q.h / 2], [q.l - 6, q.t + q.h / 2]];   /* 안 위쪽 · 밖 오른쪽 · 가운데 · 밖 왼쪽 */
  const p0 = await pix(page, P);
  expect(isGreen(p0[0]) && isGreen(p0[2]), `[양성대조] 걸기 전 안쪽은 초록 ${JSON.stringify(p0)}`).toBe(true);
  expect(isRed(p0[1]), '[양성대조] 걸기 전 밖은 빨강 아님').toBe(false);
  expect(await rows(page, 'gSh', [{ type: 'drop', x: 12, y: 0, blur: 0, op: 100, color: '#ff0000' }, { type: 'inner', x: 0, y: 10, blur: 0, op: 100, color: '#0000ff' }])).toBe(true);
  const f = await filterOf(page, 'gSh');
  expect(f, 'svg 필터가 생겼다').toBeTruthy();
  expect(f).toContain('feComponentTransfer');
  expect(await page.evaluate(() => { const e = document.getElementById('gSh'); return { f: e.style.filter, attr: e.querySelector('svg.shape-svg > rect').getAttribute('filter'), ov: getComputedStyle(document.getElementById('gShF')).overflow }; }))
    .toEqual({ f: '', attr: expect.stringMatching(/^url\(#fxsh-/), ov: 'visible' });
  await frame(page);
  const p1 = await pix(page, P);
  expect(isBlue(p1[0]), `★안 위쪽 띠 = inner 색 ${JSON.stringify(p1[0])}`).toBe(true);
  expect(isRed(p1[1]), `★밖 오른쪽 = drop 색 ${JSON.stringify(p1[1])}`).toBe(true);
  expect(p1[2], '가운데 무변').toEqual(p0[2]);
  expect(p1[3], '밖 왼쪽 무변(drop 은 오른쪽으로만)').toEqual(p0[3]);
  expect(errs).toEqual([]);
});

test('G3 Spread — drop spread 6 의 오른쪽 띠 ≈ 6px · spread 0 = 0px(양성대조)', async ({ page }) => {
  const errs = await setup(page);
  const q = await rect(page, 'gSh');
  const line = Array.from({ length: 14 }, (_, i) => [q.r + 0.5 + i, q.t + q.h / 2]);
  const width = async () => (await pix(page, line)).filter(isRed).length;
  await rows(page, 'gSh', [{ type: 'drop', x: 0, y: 0, blur: 0, spread: 0, op: 100, color: '#ff0000' }, { type: 'inner', on: false }]);
  await frame(page);
  const w0 = await width();
  await rows(page, 'gSh', [{ type: 'drop', x: 0, y: 0, blur: 0, spread: 6, op: 100, color: '#ff0000' }]);
  await frame(page);
  expect(await filterOf(page, 'gSh')).toContain('feMorphology');
  const w6 = await width();
  console.log(`[G3] 오른쪽 빨강 띠 폭 spread0=${w0}px · spread6=${w6}px`);
  expect(w0, '[양성대조] spread 0 · blur 0 · 옮김 0 = 밖 띠 없음').toBe(0);
  expect(Math.abs(w6 - 6), `★spread 6 ≈ 6px (받은 ${w6})`).toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});

test('G4 쌓는 순서 — 같은 자리 drop 둘: 앞 줄이 위 · 순서를 바꾸면 그림이 바뀐다', async ({ page }) => {
  const errs = await setup(page);
  const q = await rect(page, 'gSh');
  const P = [[q.r + 5, q.t + q.h / 2]];
  const red = { type: 'drop', x: 10, y: 0, blur: 0, op: 100, color: '#ff0000' }, blue = { ...red, color: '#0000ff' };
  await rows(page, 'gSh', [red, blue]); await frame(page);
  const a = (await pix(page, P))[0];
  await rows(page, 'gSh', [blue, red]); await frame(page);
  const b = (await pix(page, P))[0];
  expect(isRed(a), `★[빨강, 파랑] = 빨강이 위 ${JSON.stringify(a)}`).toBe(true);
  expect(isBlue(b), `★[파랑, 빨강] = 파랑이 위 ${JSON.stringify(b)}`).toBe(true);
  expect(errs).toEqual([]);
});

test('G5 프레임 — inner = ::after 겹(안 위쪽 어두움) · drop spread 0 = filter · drop spread = box-shadow', async ({ page }) => {
  const errs = await setup(page);
  const q = await rect(page, 'gFr');
  const P = [[q.l + q.w / 2, q.t + 4], [q.l + q.w / 2, q.t + q.h / 2]];
  const p0 = await pix(page, P);
  await rows(page, 'gFr', [{ type: 'inner', x: 0, y: 10, blur: 0, op: 100, color: '#000000' }, { type: 'drop', x: 4, y: 4, blur: 2 }, { type: 'drop', x: 0, y: 0, blur: 0, spread: 3, color: '#ff0000', op: 100 }]);
  const st = await page.evaluate(() => { const e = document.getElementById('gFr'); return { f: e.style.filter, b: e.style.boxShadow, v: e.style.getPropertyValue('--fxsh-inner') }; });
  expect(st.f, 'drop(spread 0) = filter').toMatch(/^drop-shadow\(/);
  expect(st.v, '★기대 바뀜(t13B-05 W2 · 현빈 R3 «프레임 Inner = 자식 위»): inner = --fxsh-inner(::after 겹) · 프레임 box-shadow 엔 inset 없음').toMatch(/inset/);
  expect(st.b).not.toMatch(/inset/);
  expect(st.b, 'drop spread = box-shadow 넷째 값').toMatch(/0px 0px 0px 3px/);
  await frame(page);
  const p1 = await pix(page, P);
  expect(p1[0].every(v => v < 40), `★안 위쪽 띠 = inner 검정 ${JSON.stringify(p1[0])} (전 ${JSON.stringify(p0[0])})`).toBe(true);
  /* W2 — ::after 겹(z-index 100)이 합성 층을 하나 더 만들어 칠 색이 채널마다 1 씩 반올림이 갈린다(수지 실측 220,237,254 → 221,238,255) · 눈 차이 0 이라 ±2 로 잼 */
  expect(p1[1].every((v, i) => Math.abs(v - p0[1][i]) <= 2), `가운데 무변(±2) ${p1[1]} / ${p0[1]}`).toBe(true);
  /* 에셋 — ★기대 바뀜(W3 · 대성 261127 ⓐ): inner = --fxsh-inner(::before 상자) · drop spread = 상자 box-shadow */
  await rows(page, 'gA', [{ type: 'inner', y: 6 }, { type: 'drop', spread: 5 }]);
  expect(await page.evaluate(() => window.fxShadowsOf(document.getElementById('gA')).map(r => [r.type, r.spread]))).toEqual([['inner', 0], ['drop', 5]]);
  expect(await page.evaluate(() => document.getElementById('gA').style.boxShadow)).toMatch(/5px/);
  expect(await page.evaluate(() => document.getElementById('gA').style.getPropertyValue('--fxsh-inner'))).toMatch(/inset/);
  expect(errs).toEqual([]);
});

test('G6 ⌘Z 한 번 = 걸기 전 · 저장→다시 열기 = 같은 필터 글자 · 같은 픽셀', async ({ page }) => {
  const errs = await setup(page);
  const tip0 = await page.evaluate(() => window.getHistoryTip());
  await page.evaluate(() => window.setFxShadows(document.getElementById('gSh'), [{ type: 'inner', y: 8, blur: 4, color: '#0000ff', op: 90 }, { type: 'drop', x: 6, y: 6, blur: 3 }]));
  await page.evaluate(() => window.pushHistory?.('효과'));   /* 끝 표본 — 패널의 change 와 같은 자리 */
  expect((await page.evaluate(() => window.getHistoryTip())).pos, '이력 칸이 쌓였다').toBeGreaterThan(tip0.pos);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await page.waitForFunction(() => document.getElementById('gSh')?.dataset.fxShadows === undefined);
  expect(await page.evaluate(() => { const e = document.getElementById('gSh'); return { keys: Object.keys(e.dataset).filter(k => k.startsWith('fx')), svgF: e.querySelectorAll('filter[id^="fxsh-"]').length, attr: e.querySelectorAll('[filter^="url(#fxsh-"]').length }; }))
    .toEqual({ keys: [], svgF: 0, attr: 0 });
  await page.keyboard.press('Meta+Shift+z');
  await page.waitForFunction(() => document.getElementById('gSh')?.dataset.fxShadows !== undefined);
  const f0 = await filterOf(page, 'gSh');
  const pts = (q) => [[q.l + q.w / 2, q.t + 3], [q.r + 5, q.b + 5], [q.l + q.w / 2, q.t + q.h / 2]];   /* 안 위쪽(inner) · 오른쪽 아래 밖(drop) · 가운데 */
  const q0 = await rect(page, 'gSh'); await frame(page);
  const px0 = await pix(page, pts(q0));
  const data = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(data));
  await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
  await page.waitForFunction(() => !!document.querySelector('#gSh svg.shape-svg > filter[id^="fxsh-"]'));
  expect(await filterOf(page, 'gSh'), '★다시 열기 = 같은 필터 글자').toBe(f0);
  const q1 = await rect(page, 'gSh'); await frame(page);
  expect([q1.w, q1.h], '[전제] 같은 크기').toEqual([q0.w, q0.h]);
  expect(await pix(page, pts(q1)), '★다시 열기 = 같은 픽셀').toEqual(px0);
  expect(errs).toEqual([]);
});

test('G7 크기 바꿈 → 필터가 다시 지어져 화면 px 고정(dy = y×100/H)', async ({ page }) => {
  const errs = await setup(page);
  await rows(page, 'gSh', [{ type: 'inner', x: 0, y: 8, blur: 0, op: 100, color: '#0000ff' }]);
  const dy = () => page.evaluate(() => Number(document.querySelector('#gSh svg.shape-svg > filter feOffset').getAttribute('dy')));
  expect(await dy(), '100px 일 때 viewBox 값 = 8').toBe(8);
  await page.evaluate(() => { const w = document.getElementById('gShF'); w.style.height = '200px'; w.dataset.height = '200'; });
  await expect.poll(dy, { message: '★200px 로 키우면 4(= 8px 고정)' }).toBe(4);
  expect(errs).toEqual([]);
});
