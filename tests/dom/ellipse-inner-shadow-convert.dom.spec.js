/* ellipse-inner-shadow-convert.dom.spec.js — t13B-05 W4 원 옛 «이너 그림자»(dataset.ellipseShadow) 흡수 (현빈 D1 흡수 · R1 타원 차이 허용 · 대성 261127 «열 때 읽기만 · 저장은 고칠 때만»)
 *   E1 ★변환 전후 픽셀 — 정원 100·160·333 × 세기 1·35·100: «전» = 옛 키 그대로 그린 화면 · «후» = 같은 블럭을 고친 꼴(같은 줄을 다시 씀 → 배열 · 옛 키 지움) ·
 *      같은 사각형 전 채널 차 최댓값 = 0 · ★양성대조 = 변환값 y+1 판은 차 > 0
 *   E2 타원 200×100 — 차를 «기록»만(R1 허용 · 수치는 보고)
 *   E3 ★열기만 = 무변 — 옛 원이 든 장면에서 watchAllFx · 다른 블럭 그림자 편집 · 저장(getSerializedCanvas) → 그 원의 outerHTML·저장 조각 바이트 무변
 *   E4 패널 — 옛 토글(shape-ellipse-shadow-toggle) 없음 · 효과 카드에 Inner 한 줄(읽은 값) · 카드에서 고치면 그때 배열 · ⌘Z 한 번 = 옛 키 돌아옴
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function setup(page, list) {
  await page.setViewportSize({ width: 1400, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate((list) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="eS" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:40px"></div>${list.map((_, i) => `<div class="row" id="eR${i}" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:40px"></div>`).join('')}</div></div>`);
    list.forEach(([id, W, H, s], i) => {
      const { block: sb } = window.makeShapeBlock('ellipse'); sb.id = id;
      const w = document.createElement('div'); w.className = 'frame-block'; w.id = id + 'F';
      w.dataset.width = String(W); w.dataset.height = String(H); w.style.width = W + 'px'; w.style.height = H + 'px';
      w.appendChild(sb); document.getElementById('eR' + i).appendChild(w);
      sb.dataset.shapeColor = '#3366cc'; sb.querySelector('svg').style.color = '#3366cc';
      if (s) sb.dataset.ellipseShadow = String(s);
      window.refreshShapeInnerSVG(sb);
    });
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  }, list);
  await waitZoomSettled(page, 100);
  return errs;
}
const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
/** 블럭 사각형(+여백 4) 한 장 — 스크롤 멎은 뒤. */
const shot = async (page, id) => {
  const q = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.floor(r.left) - 4, y: Math.floor(r.top) - 4, width: Math.ceil(r.width) + 8, height: Math.ceil(r.height) + 8 }; }, id);
  await frame2(page);
  return { q, b64: (await page.screenshot({ clip: q })).toString('base64') };
};
const maxDiff = (page, a, b) => page.evaluate(async ([a, b]) => {
  const dec = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
  const A = await dec(a), B = await dec(b);
  if (A.length !== B.length) return 999;
  let m = 0, n = 0; for (let k = 0; k < A.length; k++) { const d = Math.abs(A[k] - B[k]); if (d > m) m = d; if (d) n++; }
  return m;
}, [a, b]);
const rewrite = (page, id, dy = 0) => page.evaluate(([id, dy]) => { const e = document.getElementById(id); const rows = window.fxShadowsOf(e).map(r => ({ ...r, y: r.y + dy })); return window.setFxShadows(e, rows, { history: false }).ok; }, [id, dy]);

const CASES = [];
for (const D of [100, 160, 333]) for (const s of [1, 35, 100]) CASES.push([`c${D}_${s}`, D, D, s]);

test('E1 ★정원 변환 전후 픽셀 차 0 · 양성대조 y+1 > 0', async ({ page }) => {
  const errs = await setup(page, CASES);
  const out = [];
  for (const [id, D, , s] of CASES) {
    const before = await shot(page, id);
    expect(await rewrite(page, id)).toBe(true);
    expect(await page.evaluate((id) => document.getElementById(id).dataset.ellipseShadow, id), `${id} 옛 키 걷힘`).toBeUndefined();
    const after = await shot(page, id);
    const d = await maxDiff(page, before.b64, after.b64);
    out.push([id, d]);
    expect(d, `${id} 전후 차`).toBe(0);
  }
  /* 양성대조 — 시험이 그림자를 실제로 본다 */
  const [cid] = CASES[7];   // 333 · 35
  const b = await shot(page, cid);
  await rewrite(page, cid, 1);
  const a = await shot(page, cid);
  expect(await maxDiff(page, b.b64, a.b64), '[양성대조] y+1 은 차가 난다').toBeGreaterThan(0);
  console.log('[E1] ' + JSON.stringify(out));
  expect(errs).toEqual([]);
});

test('E2 타원 200×100 — 차 기록만(R1)', async ({ page }) => {
  await setup(page, [['o1', 200, 100, 35]]);
  const before = await shot(page, 'o1');
  await rewrite(page, 'o1');
  const after = await shot(page, 'o1');
  console.log('[E2] 타원 200×100 세기 35 전후 최대 채널 차 = ' + await maxDiff(page, before.b64, after.b64));
});

test('E3 ★열기만 = 무변 · 다른 블럭 편집 · 저장 → 그 원 바이트 무변', async ({ page }) => {
  await setup(page, [['k1', 160, 160, 35], ['k2', 100, 100, 0]]);
  const html0 = await page.evaluate(() => document.getElementById('k1').outerHTML);
  await page.evaluate(() => window.watchAllFx?.(document));
  await page.evaluate(() => window.setFxShadows(document.getElementById('k2'), [{ type: 'inner', y: 4 }, { type: 'drop', x: 3 }], { history: false }));
  await frame2(page);
  expect(await page.evaluate(() => document.getElementById('k1').outerHTML), '옛 원 무변(열기·다른 편집)').toBe(html0);
  const saved = await page.evaluate(() => window.getSerializedCanvas());
  expect(saved).toContain('data-ellipse-shadow="35"');
  const k1Saved = await page.evaluate((s) => { const d = document.createElement('div'); d.innerHTML = s; const e = d.querySelector('#k1'); return e ? { es: e.dataset.ellipseShadow, fx: e.dataset.fxShadows ?? null, f: e.querySelector('filter')?.id || null } : null; }, saved);
  expect(k1Saved).toEqual({ es: '35', fx: null, f: 'eish-k1' });
});

test('E4 패널 — 옛 토글 없음 · 카드 Inner 한 줄 · 고치면 배열 · ⌘Z 한 번 = 옛 키', async ({ page }) => {
  await setup(page, [['p1', 160, 160, 35]]);
  const p = await page.evaluate(() => { const e = document.getElementById('p1'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await page.mouse.click(p[0], p[1]);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('shape-fx-add') || !!document.getElementById('shape-fxsh-card'))).toBe(true);
  expect(await page.evaluate(() => !!document.getElementById('shape-ellipse-shadow-toggle')), '옛 토글 걷힘').toBe(false);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('shape-fxsh-card'))).toBe(true);
  expect(await page.evaluate(() => document.getElementById('p1').dataset.ellipseShadow), '패널 열기만 = 무변').toBe('35');
  await page.evaluate(() => { const b = document.getElementById('shape-fxsh-body'); if (b && b.hidden) document.getElementById('shape-fxsh-head').click(); });
  expect(await page.inputValue('#shape-fxsh-type')).toBe('inner');
  expect(await page.inputValue('#shape-fxsh-y-num')).toBe('4.8');
  await page.fill('#shape-fxsh-y-num', '6'); await page.dispatchEvent('#shape-fxsh-y-num', 'change');
  await expect.poll(() => page.evaluate(() => document.getElementById('p1').dataset.fxShadows ?? null)).not.toBeNull();
  expect(await page.evaluate(() => document.getElementById('p1').dataset.ellipseShadow)).toBeUndefined();
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => document.getElementById('p1').dataset.ellipseShadow ?? null)).toBe('35');
  expect(await page.evaluate(() => document.getElementById('p1').dataset.fxShadows ?? null)).toBeNull();
});
