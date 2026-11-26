/* figma-divider-drawn-width — 0.9.13 277: Figma JSON 가로 구분선에 «그려진» 선 폭·자리(drawnW·drawnX · 모델 px = .dvd-line offsetWidth/offsetLeft)가 실린다.
 *   J1 기본(꽉 참) = drawnW 가 블럭 안쪽 폭 · lineLength 80 과 무관 · J2 lineWidth 300 · padH 40 = 300 가운데 · J3 세로 = drawnW 없음(옛 그대로) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function dv(page, ds) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async (ds) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.divider-block')); window.addDividerBlock(); const el = [...document.querySelectorAll('.divider-block')].find((x) => !b.has(x));
    Object.assign(el.dataset, ds); window.applyDividerStyle?.(el);
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const hr = el.querySelector('.dvd-line'); const er = el.getBoundingClientRect(), hrr = hr.getBoundingClientRect(), k = er.width / el.offsetWidth;
    const o = window.buildFigmaExportJSON(null), J = typeof o === 'string' ? JSON.parse(o) : o;
    const find = (x) => { if (!x || typeof x !== 'object') return null; if (x.type === 'divider' && x.id === el.id) return x; for (const v of Object.values(x)) { const f = find(v); if (f) return f; } return null; };
    return { j: find(J), w: hr.offsetWidth, x: Math.round((hrr.left - er.left) / k), bw: el.clientWidth, hasApply: typeof window.applyDividerStyle === 'function' };
  }, ds);
  return { errs, ...r };
}

test('J1 기본 가로 = drawnW 가 그려진 폭(블럭 안쪽 폭) · lineLength 무관', async ({ page }) => {
  const r = await dv(page, { lineLength: '80' });
  expect(r.j, '[전제] JSON 에 구분선').toBeTruthy();
  expect(r.w, '[전제] 앱은 꽉 참').toBe(r.bw);
  expect([r.j.drawnW, r.j.drawnX]).toEqual([r.w, r.x]);
  expect(r.errs).toEqual([]);
});
test('J2 lineWidth 300 · padH 40 = 300 가운데', async ({ page }) => {
  const r = await dv(page, { lineWidth: '300', padH: '40' });
  expect(r.hasApply, '[전제] applyDividerStyle 이 창에').toBe(true);
  expect(r.w, '[전제] 앱 선 300').toBe(300);
  expect([r.j.drawnW, r.j.drawnX]).toEqual([300, r.x]);
});
test('J3 세로 = drawnW 없음(옛 그대로)', async ({ page }) => {
  const r = await dv(page, { lineDir: 'vertical' });
  expect(['drawnW', 'drawnX'].filter((k) => k in r.j)).toEqual([]);
});
