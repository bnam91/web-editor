/* fx-shadows-dup.dom.spec.js — t13B-05 리뷰 ①(지디 261127 «수렴 아님» ★꼭) 붙여넣기·⌘D 사본의 도형 그림자 filter id 겹침
 *   병: 붙여넣기 문(_bindPastedEl)이 사본 안 [id] 를 새로 짓고 relinkShapeGradient 는 eish-·grad- 만 다시 잇는다 →
 *       사본의 filter="url(#fxsh-<원본id>)" 가 «원본 filter» 를 가리킴 → 원본 그림자를 고치면 사본 겉도 바뀐다(편집기·PNG).
 *   D1 ⌘D · D2 ⌘C/⌘V · D3 섹션 통째 복제(섹션 고르고 ⌘D) — 각각:
 *      (가) 문서 안 fxsh- filter id 겹침 0 · 도형마다 url(#…) 이 «제 svg 안» filter 를 가리킨다
 *      (나) 원본 그림자를 바꿔도 사본 픽셀 무변 · ★양성대조 = 사본 자신을 바꾸면 사본 픽셀이 바뀐다(시험이 그림자를 본다)
 *   (alt 끌기 복제는 앱에 없다 — block-drag altKey 0곳)
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const ROW = { type: 'drop', x: 0, y: 10, blur: 0, spread: 0, color: '#ff0000', op: 100 };
async function setup(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((ROW) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="dS" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="dR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'shp_dOrig';
    const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'ss_dOrigF'; w.dataset.width = '100'; w.dataset.height = '100'; w.style.width = '100px'; w.style.height = '100px';
    w.appendChild(sb); document.getElementById('dR').appendChild(w);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    window.setFxShadows(sb, [ROW, { type: 'drop', on: false }], { history: false });   /* 꺼진 둘째 줄 = 배열 꼴(한 줄 drop 은 옛 6키로 적힌다) */
  }, ROW);
  await waitZoomSettled(page, 100);
  return errs;
}
const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const clickShape = async (page, id) => {
  const p = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, id);
  await page.mouse.click(p[0], p[1]);
};
const copies = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .shape-block')].map(e => e.id).filter(id => id !== 'shp_dOrig'));
/** (가) — 겹침 · 제 svg 안을 가리키나 */
const links = (page) => page.evaluate(() => {
  const ids = [...document.querySelectorAll('filter[id^="fxsh-"]')].map(f => f.id);
  const dupIds = ids.filter((x, i) => ids.indexOf(x) !== i);
  const bad = [];
  document.querySelectorAll('#canvas .shape-block').forEach(b => {
    b.querySelectorAll('svg [filter^="url(#fxsh-"]').forEach(n => {
      const ref = n.getAttribute('filter').slice(5, -1);
      const own = b.querySelector('svg').querySelector(`:scope > filter[id="${ref}"]`);
      if (!own) bad.push(`${b.id}→${ref}`);
    });
  });
  return { n: ids.length, dupIds, bad };
});
const shot = async (page, id) => {
  const q = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.floor(r.left) - 4, y: Math.floor(r.top) - 4, width: Math.ceil(r.width) + 8, height: Math.ceil(r.height) + 24 }; }, id);
  await frame2(page);
  return (await page.screenshot({ clip: q })).toString('base64');
};
const setRow = (page, id, patch) => page.evaluate(([id, patch]) => window.setFxShadows(document.getElementById(id), [{ ...window.fxShadowsOf(document.getElementById(id))[0], ...patch }, { type: 'drop', on: false }], { history: false }).ok, [id, patch]);

async function judge(page, copyId) {
  const L = await links(page);
  console.log('[links] ' + JSON.stringify(L));
  expect(L.dupIds, 'fxsh- filter id 겹침').toEqual([]);
  expect(L.bad, '사본·원본 도형이 제 svg 안 filter 를 가리킨다').toEqual([]);
  const c0 = await shot(page, copyId);
  await setRow(page, 'shp_dOrig', { y: 2, color: '#0000ff' });
  expect(await shot(page, copyId), '원본 그림자를 바꿔도 사본 겉 무변').toBe(c0);
  await setRow(page, copyId, { y: 2, color: '#0000ff' });
  expect(await shot(page, copyId), '[양성대조] 사본 자신을 바꾸면 겉이 바뀐다').not.toBe(c0);
}

test('D1 ⌘D 사본 — filter id 제 것 · 원본 고쳐도 사본 무변', async ({ page }) => {
  const errs = await setup(page);
  await clickShape(page, 'shp_dOrig');
  await page.keyboard.press('Meta+d');
  await expect.poll(() => copies(page).then(a => a.length)).toBe(1);
  await judge(page, (await copies(page))[0]);
  expect(errs).toEqual([]);
});

test('D2 ⌘C/⌘V 사본 — 같은 시험', async ({ page }) => {
  await setup(page);
  await clickShape(page, 'shp_dOrig');
  await page.keyboard.press('Meta+c');
  await page.keyboard.press('Meta+v');
  await expect.poll(() => copies(page).then(a => a.length)).toBe(1);
  await judge(page, (await copies(page))[0]);
});

test('D3 섹션 통째 복제 — 같은 시험', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => { window.deselectAll?.(); window.selectSection(document.getElementById('dS')); });
  await page.keyboard.press('Meta+d');
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .section-block').length)).toBe(2);
  await expect.poll(() => copies(page).then(a => a.length)).toBe(1);
  await judge(page, (await copies(page))[0]);
});
