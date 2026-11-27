/* fx-shadows-review2.dom.spec.js — t13B-05 둘째 리뷰(지디 261127 f14ba8889 «거의 수렴»)
 *   W1 ★그림자 «먼저»·그라데이션 «나중» 넣은 사각·타원(저장 속성 순서 filter,fill) — 다시 열기(rebindAll) = 도형 바이트 무변 ·
 *      ⌘Z / ⌘⇧Z 왕복 뒤 라이브 도형 = 그 스냅숏의 도형(속성 순서까지)
 *   W2 프레임 Inner — 지나가는(hover) 중에도 z-index 200 자식 위에 띠(hover 덮개 규칙이 Inner 겹 z 를 100 으로 되돌리지 않음)
 *   W3 프레임 Inner — 프레임 «뒤»에 놓인 형제(같은 줄 · 위에 겹침)를 Inner 띠가 덮지 않는다(겹 z 가 프레임 밖으로 새지 않음)
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC = (id, inner) => `<div class="section-block" id="${id}" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div>${inner}<div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`;
async function boot(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove()); });
  return errs;
}
const settle = async (page) => { await page.evaluate(() => { window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100); }); await waitZoomSettled(page, 100); await frame2(page); };
const pixAt = async (page, x, y) => page.evaluate(async ([b64, x, y]) => {
  const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
  return [...g.getImageData(Math.round(x), Math.round(y), 1, 1).data].slice(0, 3);
}, [(await page.screenshot()).toString('base64'), x, y]);
const isRed = ([r, g, b]) => r > 180 && g < 90 && b < 90;
const isGreen = ([r, g, b]) => g > 130 && r < 60 && b < 110;

for (const type of ['rectangle', 'ellipse']) {
  test(`W1 ★${type} 그림자→그라데이션 — 다시 열기 무변 · ⌘Z/⌘⇧Z 왕복 = 스냅숏`, async ({ page }) => {
    const errs = await boot(page);
    const saved = await page.evaluate(([type, html]) => {
      document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
      const { block: sb } = window.makeShapeBlock(type); sb.id = 'wSh';
      const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'wShF'; w.dataset.width = '120'; w.dataset.height = '120'; w.style.width = '120px'; w.style.height = '120px';
      w.appendChild(sb); document.getElementById('wR').appendChild(w);
      window.rebindAll?.();
      window.setFxShadows(sb, [{ type: 'drop', x: 4, y: 4, blur: 2, color: '#ff0000', op: 100 }, { type: 'inner', y: 6, color: '#000000', op: 100 }], { history: false });
      const g = { type: 'linear', angle: 90, stops: [{ color: '#ff0000', pos: 0 }, { color: '#0000ff', pos: 100 }] };
      window._applyShapeGradient(sb, sb.querySelector('svg'), { css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', ...g });
      sb.dataset.shapeColor = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)'; sb.dataset.shapeGradient = JSON.stringify(g);
      const html2 = document.getElementById('wS').outerHTML; document.getElementById('wS').remove(); return html2;
    }, [type, SEC('wS', '<div class="row" id="wR" data-layout="stack"></div>')]);
    const shape0 = await page.evaluate((s) => { const d = document.createElement('div'); d.innerHTML = s; return d.querySelector('#wSh').outerHTML; }, saved);
    /* 고침(둘째 리뷰 ①) = 그라데이션을 나중에 넣어도 fill 이 filter 앞(다시 묶기와 같은 순서) — f14ba8889 에선 filter,fill 로 적혀 열 때 바뀌었다 */
    expect(shape0, '저장 순서 = fill, filter(다시 묶기와 같음)').toMatch(/fill="url\(#grad-wSh\)" filter="url\(#fxsh-wSh\)"/);
    /* 다시 열기 */
    await page.evaluate((s) => { document.getElementById('canvas').insertAdjacentHTML('beforeend', s); window.watchAllFx?.(document); }, saved);
    await settle(page);
    const live = () => page.evaluate(() => document.getElementById('wSh').outerHTML.replace(/ class="[^"]*"/, ''));
    const strip = (h) => h.replace(/ class="[^"]*"/, '');
    expect(await live(), '열기만 = 도형 바이트 무변').toBe(strip(shape0));
    /* ⌘Z / ⌘⇧Z 왕복 */
    await page.evaluate(() => window.pushHistory?.('W1 앞'));
    const snap = await live();
    await page.evaluate(() => { document.getElementById('wShF').style.width = '140px'; document.getElementById('wShF').dataset.width = '140'; window.pushHistory?.('W1 넓힘'); });
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z');
    await expect.poll(() => page.evaluate(() => document.getElementById('wShF').dataset.width)).toBe('120');
    expect(await live(), '⌘Z 뒤 = 스냅숏').toBe(snap);
    await page.keyboard.press('Meta+Shift+z');
    await expect.poll(() => page.evaluate(() => document.getElementById('wShF').dataset.width)).toBe('140');
    await page.keyboard.press('Meta+z');
    await expect.poll(() => page.evaluate(() => document.getElementById('wShF').dataset.width)).toBe('120');
    expect(await live(), '⌘⇧Z·⌘Z 왕복 뒤 = 스냅숏').toBe(snap);
    expect(errs).toEqual([]);
  });
}

async function innerFrame(page, extra) {
  await page.evaluate(([html, extra]) => {
    document.getElementById('canvas').insertAdjacentHTML('beforeend', html);
    const fr = window.makeFrameBlock({ fullWidth: false }); fr.id = 'wFr';
    fr.style.width = '240px'; fr.dataset.width = '240'; fr.style.height = '200px'; fr.dataset.height = '200'; fr.dataset.hMode = 'fixed'; fr.style.minHeight = '200px'; fr.style.background = '#ddeeff';
    document.getElementById('wR2').appendChild(fr);
    if (extra === 'kid') { const k = document.createElement('div'); k.id = 'wKid'; k.style.cssText = 'position:absolute;left:0;top:0;width:240px;height:200px;background:#00aa44;z-index:200'; fr.appendChild(k); }
    if (extra === 'sib') {   /* 프레임 «뒤» 형제 — 같은 줄에서 프레임 위쪽 30px 를 덮는다(z auto · 나무 순서로 프레임 위) */
      const row = document.getElementById('wR2'); row.style.position = 'relative';
      const s = document.createElement('div'); s.id = 'wSib'; s.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:30px;background:#00aa44'; row.appendChild(s);
    }
    window.setFxShadows(fr, [{ type: 'inner', x: 0, y: 8, blur: 0, spread: 0, color: '#ff0000', op: 100 }], { history: false });
  }, [SEC('wS2', '<div class="row" id="wR2" data-layout="stack"></div>'), extra]);
  await settle(page);
  return page.evaluate(() => { const e = document.getElementById('wFr'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: r.top + 3, l: r.left, t: r.top }; });
}

test('W2 hover 중에도 Inner 띠가 z 200 자식 위', async ({ page }) => {
  await boot(page);
  const q = await innerFrame(page, 'kid');
  await frame2(page);
  expect(isRed(await pixAt(page, q.x, q.y)), '[전제] 안 지날 때 띠 빨강').toBe(true);
  await page.mouse.move(q.x, q.t + 100); await frame2(page);
  expect(await page.evaluate(() => document.getElementById('wFr').matches(':hover'))).toBe(true);
  const p = await pixAt(page, q.x, q.y);
  expect(isRed(p), `지나는 중 위쪽 띠 = 빨강 ${p}`).toBe(true);
});

test('W3 프레임 뒤 형제를 Inner 띠가 덮지 않는다', async ({ page }) => {
  await boot(page);
  const q = await innerFrame(page, 'sib');
  await frame2(page);
  const sib = await page.evaluate(() => { const r = document.getElementById('wSib').getBoundingClientRect(); return [r.top, r.bottom]; });
  expect(q.y > sib[0] && q.y < sib[1], `[전제] 재는 점이 형제 안 ${q.y} ${sib}`).toBe(true);
  const p = await pixAt(page, q.x, q.y);
  expect(isGreen(p), `형제 자리 = 형제 초록(Inner 빨강 아님) ${p}`).toBe(true);
});
