/* U403 빈 Component 탭 실물(대성 261227 청) — 42·44·54·66·69·69m: Component 탭 열고 .prop-section[data-std-doc^=section-component] 개수·보이는 줄([data-rid] 보임)·보이는 값 칸 수 + 패널 스샷 · 판정 없음(진단) */
const { test } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const shotPath = (f) => (process.env.U403_PNG ? require('path').join(process.env.U403_PNG, f) : test.info().outputPath(f));
test.use({ viewport: { width: 1440, height: 900 } });
for (const n of ['42', '44', '54', '66', '69', '69m']) test(`Component 탭 ${n}`, async ({ page }) => {
  test.setTimeout(90000); await boot(page); await openBlock(page, n);
  await page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click());
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-std-doc^="section-component"]'), null, { timeout: 5000 }).catch(() => {});   /* 탭 그림 끝 · 고정 대기 0(W3) · 없으면 comp 0 으로 찍힘 */
  const r = await page.evaluate(() => {
    const vis = (e) => !!e.getClientRects().length;
    const secs = [...document.querySelectorAll('#panel-right .prop-section[data-std-doc^="section-component"]')];
    const all = [...document.querySelectorAll('#panel-right .prop-section')].filter(vis);
    return { comp: secs.length, compVis: secs.filter(vis).length, docs: [...new Set(secs.map((s) => s.dataset.stdDoc))],
      rows: secs.reduce((a, s) => a + [...s.querySelectorAll('[data-rid]')].filter(vis).length, 0),
      ctls: secs.reduce((a, s) => a + [...s.querySelectorAll('input, select, button, [contenteditable="true"]')].filter(vis).length, 0),
      visSecs: all.map((s) => s.dataset.sec + (s.dataset.stdDoc ? '@' + s.dataset.stdDoc.replace('section-', '').replace('@main', '') : '')) };
  });
  console.log(`[comptab ${n}] ${JSON.stringify(r)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath(`comptab-${n}.png`) });
});
