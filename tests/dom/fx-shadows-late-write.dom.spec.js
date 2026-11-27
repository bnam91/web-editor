/* fx-shadows-late-write.dom.spec.js — 78 후속(대성 261127) «⌘Z 한 칸 먹통» 결정적 재현
 *   병: 넓힘 + pushHistory 를 같은 틱에 → 그 칸엔 «옛 크기 filter» 가 찍힌다 → 다음 프레임 RO(_watchSize)가 크기 따라 filter 를 다시 씀
 *       → ⌘Z 첫머리 ensureHistoryCheckpoint('현재 상태') 가 «다름» 으로 칸을 하나 더 쌓고 ⌘Z 는 그 칸만 먹는다(폭 그대로).
 *   L1 사각·타원·프레임 × Drop·Inner — 같은 틱 넓힘+push → RO 돈 뒤(rAF 둘) ⌘Z 한 번 = 옛 폭 · ⌘⇧Z 한 번 = 새 폭
 *   (train 전수 W1 fx-shadows-review2:29 가 부하 때만 2/10 빨강이던 것을 부하 없이 — W1 시험은 그대로)
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const ROW = {
  drop: { type: 'drop', x: 4, y: 4, blur: 2, spread: 0, color: '#ff0000', op: 100 },
  inner: { type: 'inner', x: 0, y: 6, blur: 2, spread: 0, color: '#000000', op: 100 },
};

for (const kind of ['rectangle', 'ellipse', 'frame']) for (const type of ['drop', 'inner']) {
  test(`L1 ${kind} ${type} — 같은 틱 넓힘+push → RO 뒤 ⌘Z 한 번 = 옛 폭`, async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 1000 });
    const errs = await bootApp(page);
    await page.evaluate(([kind, row]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
      c.insertAdjacentHTML('beforeend', `<div class="section-block" id="lS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="lR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`);
      let t, box;
      if (kind === 'frame') {
        t = box = window.makeFrameBlock({ fullWidth: false }); t.id = 'lT';
        t.style.width = '120px'; t.dataset.width = '120'; t.style.height = '120px'; t.dataset.height = '120'; t.dataset.hMode = 'fixed'; t.style.background = '#ddeeff';
        document.getElementById('lR').appendChild(t);
      } else {
        ({ block: t } = window.makeShapeBlock(kind)); t.id = 'lT';
        box = document.createElement('div'); box.className = 'frame-block'; box.id = 'lTF'; box.dataset.width = '120'; box.dataset.height = '120'; box.style.width = '120px'; box.style.height = '120px';
        box.appendChild(t); document.getElementById('lR').appendChild(box);
      }
      box.dataset.lBox = '1';
      window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
      window.setFxShadows(t, [row, { type: 'drop', on: false }], { history: false });   /* 꺼진 둘째 줄 = 배열 꼴 */
    }, [kind, ROW[type]]);
    await waitZoomSettled(page, 100);
    await frame2(page);
    const W = () => page.evaluate(() => document.querySelector('[data-l-box]').dataset.width);
    await page.evaluate(() => window.pushHistory?.('L 앞'));
    /* ★같은 틱 — 넓히고 곧바로 칸을 찍는다(RO 는 아직 안 돌았다) */
    await page.evaluate(() => { const b = document.querySelector('[data-l-box]'); b.style.width = '140px'; b.dataset.width = '140'; window.pushHistory?.('L 넓힘'); });
    await frame2(page);   /* RO 가 돈 뒤 */
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z');
    await expect.poll(W, { message: '⌘Z 한 번 = 옛 폭 120', timeout: 3000 }).toBe('120');
    await page.keyboard.press('Meta+Shift+z');
    await expect.poll(W, { message: '⌘⇧Z 한 번 = 새 폭 140', timeout: 3000 }).toBe('140');
    expect(errs).toEqual([]);
  });
}
