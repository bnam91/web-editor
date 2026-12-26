/* U403 Q1 눈 가림 진단(탑 261227) — b3a6b5891 Q1 판에서 눈 단추 click 이 «<label class=prop-color-alpha> subtree intercepts pointer events» 로 120초 못 누름(22·25·26·27·45)
 * 잼: 실앱 창 1440×900 과 1600×1400 에서 눈 단추 가운데 elementFromPoint = 눈(또는 그 안)인가 · 눈·알파 사각 · 겹침 넓이 · 판정 없음(진단 · 실패 = 가려짐 근거) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const CASES = [['22', '#shape-fill-eye'], ['45', '#brg-fill-eye'], ['32', '#grb-fillsec-eye']];
for (const [w, h] of [[1440, 900], [1600, 1400]]) for (const [n, eye] of CASES) {
  test(`눈 가림 ${n} @${w}×${h}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: w, height: h });
    await boot(page); await openBlock(page, n);
    const r = await page.evaluate((sel) => {
      const e = document.querySelector('#panel-right ' + sel); if (!e) return { err: '눈 없음' };
      e.scrollIntoView({ block: 'center' });
      const b = e.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, hit = document.elementFromPoint(cx, cy);
      const row = e.closest('.prop-color-row, .ui-fill, .prop-row') || e.parentElement, a = row && row.querySelector('.prop-color-alpha'), ab = a && a.getBoundingClientRect();
      const ov = ab ? Math.max(0, Math.min(b.right, ab.right) - Math.max(b.left, ab.left)) * Math.max(0, Math.min(b.bottom, ab.bottom) - Math.max(b.top, ab.top)) : 0;
      const R = (x) => x && [x.left, x.top, x.width, x.height].map(Math.round);
      return { ok: !!hit && (hit === e || e.contains(hit)), hit: hit && (hit.id || hit.className || hit.tagName), eye: R(b), alpha: R(ab), overlap: Math.round(ov), rowW: row && Math.round(row.getBoundingClientRect().width), rowCols: row && getComputedStyle(row).gridTemplateColumns };
    }, eye);
    console.log(`[eyehit ${n} ${w}x${h}] ${JSON.stringify(r)}`);
    if (!r.err) await page.screenshot({ path: test.info().outputPath(`eyehit-${n}-${w}.png`), clip: { x: Math.max(0, r.eye[0] - 260), y: Math.max(0, r.eye[1] - 40), width: 320, height: 100 } });
    expect(r.ok, `눈 가운데를 누르면 ${r.hit} 가 받음`).toBe(true);
  });
}
