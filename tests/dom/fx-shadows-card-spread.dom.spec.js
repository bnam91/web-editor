/* fx-shadows-card-spread.dom.spec.js — 19판 A(대성 261127) 곁 고침: 그림자 카드 «Spread» 칸이 카드 오른쪽 밖으로 잘림
 *   S1 도형 · S2 프레임 — Drop·Inner 두 줄 카드에서 각 줄 Spread 칸(오른쪽 끝) ≤ 카드 오른쪽 끝 · ≤ 그 줄(.prop-row · overflow hidden) 오른쪽 끝
 *      · 같은 줄 Blur 칸도 줄 안 · X·Y 줄도 줄 안(두 칸 줄 = FigCraft effects.rs:181-186 반 칸 둘)
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const ROWS = [{ type: 'drop', x: 4, y: 4, blur: 6, spread: 2, color: '#000000', op: 40 }, { type: 'inner', x: 0, y: 3, blur: 4, spread: 1, color: '#000000', op: 30 }];
async function scene(page, kind) {
  await page.setViewportSize({ width: 1400, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(([kind, ROWS]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="sR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`);
    let t;
    if (kind === 'shape') {
      const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'sT';
      const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'sTF'; w.dataset.width = '120'; w.dataset.height = '120'; w.style.width = '120px'; w.style.height = '120px';
      w.appendChild(sb); document.getElementById('sR').appendChild(w); t = sb;
    } else {
      const fr = window.makeFrameBlock({ fullWidth: false }); fr.id = 'sT';
      fr.style.width = '200px'; fr.dataset.width = '200'; fr.style.height = '120px'; fr.dataset.height = '120'; fr.dataset.hMode = 'fixed'; fr.style.background = '#ddeeff';
      document.getElementById('sR').appendChild(fr); t = fr;
    }
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    window.setFxShadows(t, ROWS, { history: false });
  }, [kind, ROWS]);
  await waitZoomSettled(page, 100);
  const p = await page.evaluate(() => { const e = document.getElementById('sT'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + 10, q.top + 10]; });
  await page.mouse.click(p[0], p[1]);
  return errs;
}

for (const [name, kind, P] of [['S1 도형', 'shape', 'shape'], ['S2 프레임', 'frame', 'ss']]) {
  test(`${name} — Drop·Inner 줄의 Spread 칸이 카드·줄 안`, async ({ page }) => {
    const errs = await scene(page, kind);
    await expect.poll(() => page.evaluate((P) => !!document.getElementById(`${P}-fxsh-card`), P)).toBe(true);
    await page.evaluate((P) => { const b = document.getElementById(`${P}-fxsh-body`); if (b && b.hidden) document.getElementById(`${P}-fxsh-head`).click(); }, P);
    const m = await page.evaluate((P) => {
      const card = document.getElementById(`${P}-fxsh-card`).getBoundingClientRect();
      const ids = [[`${P}-fxsh-spread-num`, `${P}-fxsh-blur-num`, `${P}-fxsh-y-num`], [`${P}-fxsh-r1-spread-num`, `${P}-fxsh-r1-blur-num`, `${P}-fxsh-r1-y-num`]];
      return { card: card.right, rows: ids.map(r => r.map(id => { const e = document.getElementById(id); if (!e) return null; const q = e.getBoundingClientRect(), row = e.closest('.prop-row').getBoundingClientRect(); return { id, r: Math.round(q.right * 10) / 10, w: Math.round(q.width), row: Math.round(row.right * 10) / 10 }; })) };
    }, P);
    console.log(`[${name}] ` + JSON.stringify(m));
    for (const row of m.rows) for (const f of row) {
      expect(f, '칸이 있다').not.toBeNull();
      expect(f.w, `${f.id} 폭 > 0`).toBeGreaterThan(20);
      expect(f.r, `${f.id} 오른쪽 끝 ≤ 줄 오른쪽 끝(잘림 없음)`).toBeLessThanOrEqual(f.row + 0.5);
      expect(f.r, `${f.id} 오른쪽 끝 ≤ 카드 오른쪽 끝`).toBeLessThanOrEqual(m.card + 0.5);
    }
    expect(errs).toEqual([]);
  });
}
