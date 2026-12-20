/* asset-273-crop-maxk-f4 — #273 (가) 집행 빨 먼저(지디 · 탑 261215 · 앱 0 · 바탕 train 56718f1eb)
 *   규칙: 편집 든 에셋 틀 끌기 = 그림 배율 k = max(새W/옛W, 새H/옛H) · imgW·imgX·imgY 같은 k(크롭 왼위 시작점 비율 유지) — s0pos 탐침 crop273-maxk.log 꼴
 *   지금(T5-10 = 가로 비율 k 만): 세로만 늘리면 그림이 안 커져 틀 아래가 빔.
 *   R1 [빨] #273 sfb9mfs 꼴 전폭(틀 305×150 · imgW 305 · x 0 · y 0) SE 세로만 +100 = 그림이 틀을 덮음(빈 칸 0 · 그림 rect ⊇ 틀 rect) · 크롭 왼위 시작점 비율 같음(±1%)
 *   C1 [대조] 틀 400×200 · img 600 · x −80 · y −100 가로만 +100 = 750 · −100 · −125(지금 값 = maxk 값)
 *   C2 [대조] 같은 차림 ⇧ 대각 +100(비율 그대로 500×250) = 750 · −100 · −125
 *   C3 [대조] 편집 안 든 에셋 세로만 +100 = 그림이 틀 채움(무변)
 *   C4 [대조] 옛 저장본(data-img-w/x/y + img 인라인) 끌기 없이 열기→저장 = 에셋 블럭 바이트 같음
 * 잼: 틀·그림 = rect ÷ 배율(레이아웃 px) · 크롭 왼위 = (−imgX/imgW, −imgY/imgH) · 줌 100 + 가라앉음 기다림 · 고정 대기 0.
 * 안 잰 것: 위·왼 손잡이(N·W) · 회전된 에셋 · ⌘Z · 실앱.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };

/* 그림 원본 400×200(2:1) · 틀 크기·편집 꼴을 받아 옛 저장본 꼴(data-img-w/x/y + img 인라인)로 심음 · edit=null 이면 편집 안 함 */
async function scene(page, frame, edit) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([frame, edit]) => {
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 200; const g = cv.getContext('2d'); g.fillStyle = '#3366cc'; g.fillRect(0, 0, 400, 200); g.fillStyle = '#cc3333'; g.fillRect(0, 0, 100, 100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sS-in"><div class="gap-block" data-type="gap" style="height:30px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sS'));
    const before = new Set([...document.querySelectorAll('#canvas .asset-block')].map(e => e.id)); window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find(e => !before.has(e.id)); window.setAssetImageFromSrc(ab, cv.toDataURL('image/png'));
    ab.style.width = frame[0] + 'px'; ab.style.height = frame[1] + 'px';
    if (edit) { ab.dataset.imgW = String(edit[0]); ab.dataset.imgX = String(edit[1]); ab.dataset.imgY = String(edit[2]);
      const img = ab.querySelector('.asset-img'); Object.assign(img.style, { position: 'absolute', objectFit: 'cover', width: edit[0] + 'px', height: 'auto', left: edit[1] + 'px', top: edit[2] + 'px' }); }
    window.deselectAll?.(); return ab.id;
  }, [frame, edit]);
  await page.waitForFunction(() => [...document.querySelectorAll('#sS img')].every(i => i.complete && i.naturalWidth > 0));
  await waitZoomSettled(page, 100); await f2(page);
  return { errs, id };
}
const geo = (page, id) => page.evaluate((id) => {
  const ab = document.getElementById(id), img = ab.querySelector('.asset-img'); const a = ab.getBoundingClientRect(), i = img.getBoundingClientRect(), z = a.width / ab.offsetWidth, r = (v) => Math.round(v * 10) / 10;
  return { fw: r(a.width / z), fh: r(a.height / z), iw: r(i.width / z), ih: r(i.height / z), ix: r((i.left - a.left) / z), iy: r((i.top - a.top) / z),
    dW: ab.dataset.imgW == null ? null : +ab.dataset.imgW, dX: ab.dataset.imgX == null ? null : +ab.dataset.imgX, dY: ab.dataset.imgY == null ? null : +ab.dataset.imgY };
}, id);
async function select(page, id) {
  const c = await page.evaluate((id) => { const el = document.getElementById(id); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
  await page.mouse.click(c[0], c[1]);
  await until(page, () => !!document.querySelector('.asset-overlay-handle.se'));
  expect(await page.evaluate(() => !!document.querySelector('.asset-overlay-handle.se')), '[전제] 고르면 SE 손잡이').toBe(true);
}
async function dragSE(page, dx, dy, shift = false) {
  const h = await page.evaluate(() => { const r = document.querySelector('.asset-overlay-handle.se').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  if (shift) await page.keyboard.down('Shift');
  await page.mouse.move(h[0], h[1]); await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(h[0] + dx * k / 10, h[1] + dy * k / 10);
  await page.mouse.up(); if (shift) await page.keyboard.up('Shift'); await f2(page);
}
const tl = (g) => [-g.ix / g.iw, -g.iy / g.ih];

test('R1 [빨] #273 전폭 꼴(틀 305×150 · imgW 305) 세로만 +100 = 그림이 틀 덮음 · 크롭 왼위 비율 같음', async ({ page }) => {
  const { errs, id } = await scene(page, [305, 150], [305, 0, 0]);
  await select(page, id);
  const g0 = await geo(page, id);
  await dragSE(page, 0, 100);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 305×250(세로만)').toEqual([305, 250]);
  const cover = g1.ix <= 1 && g1.iy <= 1 && g1.ix + g1.iw >= g1.fw - 1 && g1.iy + g1.ih >= g1.fh - 1;
  const t0 = tl(g0), t1 = tl(g1), same = Math.abs(t0[0] - t1[0]) <= 0.01 && Math.abs(t0[1] - t1[1]) <= 0.01;
  expect({ cover, tlSame: same }, `#273 세로만 늘린 틀을 그림이 안 덮음(그림 ${g1.iw}×${g1.ih} @ ${g1.ix},${g1.iy} · 틀 ${g1.fw}×${g1.fh} · 크롭 왼위 ${t0.map((v) => v.toFixed(3))} → ${t1.map((v) => v.toFixed(3))})`).toEqual({ cover: true, tlSame: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const [id, dx, dy, shift, note] of [['C1', 100, 0, false, '가로만 +100'], ['C2', 100, 50, true, '⇧ 대각 +100']]) {
  test(`${id} [대조] 틀 400×200 · img 600 · −80 · −100 ${note} = 750 · −100 · −125`, async ({ page }) => {
    const { errs, id: aid } = await scene(page, [400, 200], [600, -80, -100]);
    await select(page, aid);
    await dragSE(page, dx, dy, shift);
    const g = await geo(page, aid);
    expect([g.fw, g.fh], `[전제] 틀 500×${shift ? 250 : 200}`).toEqual([500, shift ? 250 : 200]);
    expect({ iw: Math.round(g.iw), ix: Math.round(g.ix), iy: Math.round(g.iy), dW: Math.round(g.dW), dX: Math.round(g.dX), dY: Math.round(g.dY) }, `[대조] ${note} = 지금 값(maxk 와 같음)`).toEqual({ iw: 750, ix: -100, iy: -125, dW: 750, dX: -100, dY: -125 });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('C3 [대조] 편집 안 든 에셋 세로만 +100 = 그림이 틀 채움', async ({ page }) => {
  const { errs, id } = await scene(page, [400, 200], null);
  await select(page, id);
  await dragSE(page, 0, 100);
  const g = await geo(page, id);
  expect([g.fw, g.fh], '[전제] 틀 400×300').toEqual([400, 300]);
  expect({ fill: Math.abs(g.iw - g.fw) <= 2 && Math.abs(g.ih - g.fh) <= 2 && Math.abs(g.ix) <= 2 && Math.abs(g.iy) <= 2, dW: g.dW }, '[대조] 편집 안 든 에셋 = 그림이 틀 채움 · dataset.imgW 없음').toEqual({ fill: true, dW: null });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C4 [대조] 옛 저장본 꼴(data-img-w/x/y + img 인라인) 끌기 없이 열기 → 저장 = 바이트 같음', async ({ page }) => {
  const { errs } = await scene(page, [400, 200], [600, -80, -100]);
  /* 에셋 블럭 바이트만(★첫 판: 섹션 안 인라인 패딩이 열기 때 붙어 프로젝트 통째 견줌이 에셋 밖 차로 빨 → 블럭 하나로 좁힘) */
  const same = await page.evaluate(async () => { const blk = (html) => { const d = document.createElement('div'); d.innerHTML = html; const ab = d.querySelector('.asset-block'); if (!ab) return null; ab.classList.remove('selected'); return ab.outerHTML; };
    const pa = JSON.parse(window.serializeProject()), a = blk(pa.pages[0].canvas);
    document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(pa); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const b = blk(JSON.parse(window.serializeProject()).pages[0].canvas); if (!a || !b) return 'no asset';
    return a === b ? true : (() => { let i = 0; while (a[i] === b[i]) i++; return `@${i} «${a.slice(Math.max(0, i - 40)).slice(0, 100)}» vs «${b.slice(Math.max(0, i - 40)).slice(0, 100)}»`; })(); });
  expect(same, '[대조] 옛 저장본 열기→저장 바이트').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
