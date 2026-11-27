/* fx-shadows-review.dom.spec.js — t13B-05 리뷰(지디 261127 05a997a09 «수렴 아님») «그럴듯 여섯»을 시험으로 가른다
 *   V1 ★열기만 = 문서 무변 — 배열 도형을 레이아웃 없는 자리(숨은 섹션 · 부모에 data-width 없음)에서 열어도 svg filter 글 바이트 무변
 *      (fxShadowBoxPx 의 dataset 폴백 100 으로 다시 지으면 = 바뀜) · 다시 보이게 하면 실제 크기로 그려도 바이트 같음
 *   V2 h2c(썸네일 길) — 프레임 Inner(빨강 y 8)가 «띠»로 찍힌다(통째 칠 아님) · 양성대조 = 걸기 전 빨강 0
 *   V3 h2c(썸네일 길) — 도형 Drop(빨강 y 10)이 도형 밖으로 찍힌다(svg overflow 잘림 아님) · 양성대조 = 걸기 전 0
 *   V4 프레임 Inner — 자식이 z-index 200 이어도 Inner 띠가 자식 위
 *   V5 타원 아닌 도형에 남은 data-ellipse-shadow — 그림자 편집해도 그 키 무변(옛 원 흡수는 타원만)
 *   V7 그 손질을 세 h2c 소비자(save-load 썸네일 · export-image 폴백 · capture-safety)가 다 부른다(글자 닻)
 *   V6 ⌘Z 로 배열 앞(키 없음)으로 돌린 도형 — 크기가 바뀌어도 배열 그림이 다시 생기지 않는다(ResizeObserver 남은 것 0) · 바닥 3bd6f6592 에서도 초록 = 결함 아님(⌘Z 는 요소를 새로 짓는다) · 지키는 칸
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const OFF = { type: 'drop', on: false };   /* 꺼진 둘째 줄 = 배열 꼴(한 줄 drop 은 옛 6키로 적힌다) */
const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC = (id, inner, style = '') => `<div class="section-block" id="${id}" data-section="1" style="background:#ffffff;${style}"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div>${inner}<div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`;
async function boot(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove()); });
  return errs;
}
const settle = async (page) => { await page.evaluate(() => { window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100); }); await waitZoomSettled(page, 100); await frame2(page); };
/** 빨강 픽셀 수(h2c 결과 canvas) */
/* 썸네일·PNG 폴백과 같은 걸음 — 클론을 body 에 붙이고 → h2c-prep 손질(prepFxShadowsForH2C) → html2canvas(클론) */
const h2cReds = (page, secId) => page.evaluate(async (secId) => {
  const clone = document.getElementById(secId).cloneNode(true); clone.id = secId + '_c'; clone.style.width = '860px'; document.body.appendChild(clone);
  const m = await import(new URL('js/io/h2c-prep.js', document.baseURI).href);
  m.prepFxShadowsForH2C(clone);
  const cv = await window.html2canvas(clone, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
  clone.remove();
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
  return n;
}, secId);

test('V1 ★열기만 = 무변 — 레이아웃 없는 자리에서 열어도 svg filter 바이트 무변', async ({ page }) => {
  const errs = await boot(page);
  /* 저장본 만들기 — 부모에 data-width 없는 160 상자 안 도형(폴백이 100 으로 빗나가는 자리) */
  const saved = await page.evaluate((html) => {
    document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'vSh';
    const w = document.createElement('div'); w.id = 'vBox'; w.style.cssText = 'width:160px;height:160px'; w.appendChild(sb);
    document.getElementById('vR').appendChild(w);
    sb.style.width = '160px'; sb.style.height = '160px';
    window.setFxShadows(sb, [{ type: 'drop', x: 4, y: 4, blur: 2, spread: 0, color: '#ff0000', op: 100 }, { type: 'drop', on: false }], { history: false });
    const html2 = document.getElementById('vS').outerHTML; document.getElementById('vS').remove(); return html2;
  }, SEC('vS', '<div class="row" id="vR" data-layout="stack"></div>'));
  const f0 = saved.match(/<filter id="fxsh-vSh"[\s\S]*?<\/filter>/)[0];
  /* 숨은 섹션으로 열기 */
  await page.evaluate((s) => { document.getElementById('canvas').insertAdjacentHTML('beforeend', s.replace('style="background:#ffffff;"', 'style="background:#ffffff;display:none"')); window.watchAllFx?.(document); }, saved);
  await settle(page);
  const f1 = await page.evaluate(() => document.querySelector('#vSh svg > filter[id^="fxsh-"]').outerHTML);
  expect(f1, '숨은 채 열기만 = filter 글 무변').toBe(f0);
  await page.evaluate(() => { document.getElementById('vS').style.display = ''; });
  await frame2(page); await frame2(page);
  const f2 = await page.evaluate(() => document.querySelector('#vSh svg > filter[id^="fxsh-"]').outerHTML);
  expect(f2, '보이게 한 뒤(실제 크기) = 저장 때와 같은 글').toBe(f0);
  expect(errs).toEqual([]);
});

async function innerFrameScene(page, withShadow, kidZ = null) {
  await page.evaluate(([withShadow, kidZ, html]) => {
    document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
    const fr = window.makeFrameBlock({ fullWidth: false }); fr.id = 'vFr';
    fr.style.width = '240px'; fr.dataset.width = '240'; fr.style.height = '200px'; fr.dataset.height = '200'; fr.dataset.hMode = 'fixed'; fr.style.minHeight = '200px'; fr.style.background = '#ddeeff';
    document.getElementById('vR2').appendChild(fr);
    if (kidZ != null) { const k = document.createElement('div'); k.id = 'vKid'; k.style.cssText = `position:absolute;left:0;top:0;width:240px;height:200px;background:#00aa44;z-index:${kidZ}`; fr.appendChild(k); }
    if (withShadow) window.setFxShadows(fr, [{ type: 'inner', x: 0, y: 8, blur: 0, spread: 0, color: '#ff0000', op: 100 }], { history: false });
  }, [withShadow, kidZ, SEC('vS2', '<div class="row" id="vR2" data-layout="stack"></div>')]);
  await settle(page);
}

test('V2 h2c — 프레임 Inner = 띠(통째 칠 아님) · 양성대조 0', async ({ page }) => {
  await boot(page);
  await innerFrameScene(page, false);
  const off = await h2cReds(page, 'vS2');
  await page.evaluate(() => document.getElementById('vS2').remove());
  await innerFrameScene(page, true);
  const on = await h2cReds(page, 'vS2');
  console.log('[V2] ' + JSON.stringify({ off, on }));
  expect(off, '[양성대조] 걸기 전 0').toBe(0);
  expect(on, '띠 240×8 ≈ 1920 (통째 칠이면 ≈ 48000)').toBeGreaterThan(800);
  expect(on, '통째 칠 아님').toBeLessThan(4000);
});

test('V3 h2c — 도형 Drop 이 도형 밖으로 찍힌다 · 양성대조 0', async ({ page }) => {
  await boot(page);
  const scene = (withShadow) => page.evaluate(([withShadow, html]) => {
    document.getElementById('vS3')?.remove();
    document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'vSh3';
    const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'vSh3F'; w.dataset.width = '100'; w.dataset.height = '100'; w.style.width = '100px'; w.style.height = '100px';
    w.appendChild(sb); document.getElementById('vR3').appendChild(w);
    window.rebindAll?.();
    if (withShadow) window.setFxShadows(sb, [{ type: 'drop', x: 0, y: 10, blur: 0, spread: 0, color: '#ff0000', op: 100 }, { type: 'drop', on: false }], { history: false });
  }, [withShadow, SEC('vS3', '<div class="row" id="vR3" data-layout="stack"></div>')]);
  await scene(false); await settle(page);
  const off = await h2cReds(page, 'vS3');
  await scene(true); await settle(page);
  const on = await h2cReds(page, 'vS3');
  console.log('[V3] ' + JSON.stringify({ off, on }));
  expect(off).toBe(0);
  expect(on, '도형 아래 띠 100×10 ≈ 1000').toBeGreaterThan(500);
});

test('V4 프레임 Inner — 자식 z-index 200 위에도 띠', async ({ page }) => {
  await boot(page);
  await innerFrameScene(page, true, 200);
  const q = await page.evaluate(() => { const e = document.getElementById('vFr'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [(r.left + r.right) / 2, r.top + 3]; });
  await frame2(page);
  const px = await page.evaluate(async ([b64, x, y]) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    return [...g.getImageData(Math.round(x), Math.round(y), 1, 1).data].slice(0, 3);
  }, [(await page.screenshot()).toString('base64'), q[0], q[1]]);
  expect(px[0] > 180 && px[1] < 90 && px[2] < 90, `위쪽 띠 = 빨강 ${px}`).toBe(true);
});

test('V5 타원 아닌 도형의 data-ellipse-shadow — 그림자 편집해도 무변', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate((html) => {
    document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'vSh5'; sb.dataset.ellipseShadow = '35';
    document.getElementById('vR5').appendChild(sb);
    window.setFxShadows(sb, [{ type: 'drop', y: 4 }, { type: 'drop', on: false }], { history: false });
    return sb.dataset.ellipseShadow ?? null;
  }, SEC('vS5', '<div class="row" id="vR5" data-layout="stack"></div>'));
  expect(r).toBe('35');
});

test('V6 ⌘Z 로 배열 앞으로 — 크기 바꿔도 배열 그림 안 생김', async ({ page }) => {
  await boot(page);
  await page.evaluate((html) => {
    document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'vSh6';
    const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'vSh6F'; w.dataset.width = '100'; w.dataset.height = '100'; w.style.width = '100px'; w.style.height = '100px';
    w.appendChild(sb); document.getElementById('vR6').appendChild(w);
  }, SEC('vS6', '<div class="row" id="vR6" data-layout="stack"></div>'));
  await settle(page);
  await page.evaluate(() => { window.pushHistory?.('시험 앞'); });
  await page.evaluate(() => window.setFxShadows(document.getElementById('vSh6'), [{ type: 'drop', y: 6, color: '#ff0000', op: 100 }, { type: 'drop', on: false }]));
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => document.getElementById('vSh6')?.dataset.fxShadows ?? null)).toBeNull();
  const before = await page.evaluate(() => document.getElementById('vSh6').outerHTML);
  await page.evaluate(() => { const w = document.getElementById('vSh6F'); w.style.width = '150px'; w.style.height = '150px'; });
  await frame2(page); await frame2(page);
  const after = await page.evaluate(() => ({ html: document.getElementById('vSh6').outerHTML, ro: !!document.getElementById('vSh6')._fxShRO }));
  expect(after.html.includes('fxsh-'), '배열 그림이 다시 생기지 않음').toBe(false);
  expect(after.html).toBe(before);
});

test('V7 h2c 소비자 셋이 다 prepFxShadowsForH2C(clone) 을 부른다', () => {
  for (const f of ['js/io/save-load.js', 'js/io/export-image.js', 'js/io/capture-safety.js']) {
    const t = fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
    const lift = t.indexOf('liftSvgTransformsForH2C(clone)'), prep = t.indexOf('prepFxShadowsForH2C(clone)');
    expect(prep, `${f} 가 안 부른다`).toBeGreaterThan(0);
    expect(prep, `${f} — 클론을 붙인 뒤(lift 다음)`).toBeGreaterThan(lift);
  }
});
