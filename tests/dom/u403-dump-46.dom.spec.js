/* U403 46 덤프(탑 · 지디 가름 청) — 판정 없음 · #rdl-labelcolor(-hex) 가 Design/Component 어디 · 어느 절 · rest 안인지 · labelPos 를 찍음 */
const { test } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');
test('U403 덤프 46 rdl-labelcolor 자리', async ({ page }) => {
  await boot(page);
  await openBlock(page, '46');
  const where = (t) => page.evaluate((tabName) => {
    const out = { tab: tabName, labelPos: window.__u3T?.dataset?.labelPos ?? null, labelPosAttr: window.__u3T?.getAttribute?.('data-label-pos') ?? null };
    for (const id of ['rdl-labelcolor', 'rdl-labelcolor-hex']) {
      const el = document.getElementById(id);
      if (!el) { out[id] = '없음'; continue; }
      const sec = el.closest('.prop-section'), doc = el.closest('[data-std-doc]');
      out[id] = { vis: !!el.getClientRects().length, inRest: !!el.closest('.prop-std-rest'), doc: doc?.dataset.stdDoc ?? null, secTab: sec?.dataset.secTab ?? null, sec: sec?.dataset.sec ?? null, secState: sec?.dataset.secState ?? null, hidden: !!el.closest('[hidden]'), row: el.closest('[data-rid],.lrow,.prop-row,.prop-color-row')?.className?.slice(0, 60) ?? null };
    }
    return out;
  }, t);
  const r = { design: (await tab(page, 'design'), await where('design')), component: (await tab(page, 'component'), await where('component')) };
  console.log('[u403-dump-46]', JSON.stringify(r));
});
