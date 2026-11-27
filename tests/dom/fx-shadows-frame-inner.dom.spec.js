/* fx-shadows-frame-inner.dom.spec.js — t13B-05 W2 «프레임 Inner = 자식 위» (현빈 261119 R3 · 미카사 피그마 실측)
 *   ⚠FigCraft 는 «칠 위·자식 아래»(crates/render/src/draw.rs:745 · crates/svg/src/lib.rs:571) — 최신 현빈 결정(R3)이 이김(대성 261127 판정).
 *   기법: 프레임 인라인 CSS 변수 --fxsh-inner(inset box-shadow 목록) → .frame-block[data-fx-shadows]::after 한 겹(자식 위 · 클릭 통과).
 *   F1 자식이 프레임을 꽉 채워도 Inner(빨강 · y 6 · blur 0)가 자식 «위»에 보인다 · 양성대조 = 걸기 전 같은 점은 자식 색
 *   F2 인라인 = --fxsh-inner 에 inset · 프레임 자신 box-shadow 에 inset 없음(자식 아래로 안 감)
 *   F3 줄 지움 → --fxsh-inner 없어짐 · style 바이트 = 걸기 전
 *   F4 Drop spread 는 그대로 프레임 box-shadow(바깥) · Drop spread 0 = filter(옛 기법)
 *   F5 덮개 겹은 클릭을 안 가로챈다(pointer-events none) — 그 점에 잡히는 요소 = 걸기 전과 같음
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1400, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="iS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="iR" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`);
    const fr = window.makeFrameBlock({ fullWidth: false }); fr.id = 'iFr';
    fr.style.width = '200px'; fr.dataset.width = '200'; fr.style.height = '120px'; fr.dataset.height = '120'; fr.dataset.hMode = 'fixed';
    fr.style.background = '#ddeeff';
    const kid = document.createElement('div'); kid.id = 'iKid'; kid.style.cssText = 'position:absolute;left:0;top:0;width:200px;height:120px;background:#00aa44;z-index:5';
    fr.appendChild(kid);
    document.getElementById('iR').appendChild(fr);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  });
  await waitZoomSettled(page, 100);
  return errs;
}
const rect = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }, id);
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
const isGreen = ([r, g, b]) => g > 130 && r < 60 && b < 110;
const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const INNER = { type: 'inner', x: 0, y: 6, blur: 0, spread: 0, color: '#ff0000', op: 100 };
const set = (page, rows) => page.evaluate((rows) => window.setFxShadows(document.getElementById('iFr'), rows, { history: false }).ok, rows);

test('F1 Inner 가 자식 위에 보인다 · 양성대조 = 걸기 전 자식 색', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.deselectAll?.());
  let q = await rect(page, 'iFr');
  const pt = [[(q.l + q.r) / 2, q.t + 3]];
  expect(isGreen((await pix(page, pt))[0]), '[양성대조] 걸기 전 = 자식 초록').toBe(true);
  expect(await set(page, [INNER])).toBe(true);
  await frame2(page);
  q = await rect(page, 'iFr');
  const k = await page.evaluate(() => { const r = document.getElementById('iKid').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });   /* 프레임은 min-height 520 이라 «프레임 가운데»는 자식 밖 — 자식 가운데를 잰다(수지 탐침) · 다시 스크롤하지 않음(q 가 낡음) */
  const p = await pix(page, [[(q.l + q.r) / 2, q.t + 3], [(k.l + k.r) / 2, (k.t + k.b) / 2]]);
  expect(isRed(p[0]), `위쪽 띠 = Inner 빨강(자식 위) ${p[0]}`).toBe(true);
  expect(isGreen(p[1]), `가운데 = 자식 초록 그대로 ${p[1]}`).toBe(true);
  expect(errs).toEqual([]);
});

test('F2 인라인 = --fxsh-inner(inset) · 프레임 box-shadow 에 inset 없음', async ({ page }) => {
  await setup(page);
  await set(page, [INNER]);
  const st = await page.evaluate(() => { const f = document.getElementById('iFr'); return { v: f.style.getPropertyValue('--fxsh-inner'), bs: f.style.boxShadow }; });
  expect(st.v).toContain('inset');
  expect(st.bs).not.toContain('inset');
});

test('F3 줄 지움 → 변수 없음 · style 바이트 = 걸기 전', async ({ page }) => {
  await setup(page);
  const before = await page.evaluate(() => document.getElementById('iFr').getAttribute('style'));
  await set(page, [INNER]);
  await set(page, []);
  expect(await page.evaluate(() => document.getElementById('iFr').getAttribute('style'))).toBe(before);
});

test('F4 Drop spread = 바깥 box-shadow · Drop spread 0 = filter', async ({ page }) => {
  await setup(page);
  await set(page, [{ type: 'drop', x: 4, y: 4, blur: 0, spread: 3, color: '#000000', op: 100 }, { type: 'drop', x: 2, y: 2, blur: 2, spread: 0, color: '#000000', op: 50 }]);
  const st = await page.evaluate(() => { const f = document.getElementById('iFr'); return { bs: f.style.boxShadow, fl: f.style.filter, v: f.style.getPropertyValue('--fxsh-inner') }; });
  expect(st.bs).toContain('3px');
  expect(st.bs).not.toContain('inset');
  expect(st.fl).toContain('drop-shadow');
  expect(st.v).toBe('');
});

test('F5 덮개 겹은 클릭을 안 막는다', async ({ page }) => {
  await setup(page);
  const q = await rect(page, 'iFr');
  const at = () => page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id || null, [(q.l + q.r) / 2, q.t + 3]);
  const before = await at();   /* 고르지 않은 프레임은 자식 클릭을 막아 두는 게 옛 규칙 — 걸기 «전»과 같은 것이 잡히면 된다 */
  await set(page, [INNER]);
  expect(await at()).toBe(before);
});
