/* U403 38 Profile 절 받는 자(탑-b 40687fda2 · 탑) — 깃발 켬 · Component 탭
 *   P1 그려진 mdl-pf-*(기본 = img-btn·emoji) = 한 절 · 머리 «Profile» · content/kind 아님 · 보임
 *   P2 이미지 없음 = side·size·overlay 상자 0 · img-btn·emoji 산 / 이미지 넣은 뒤 = 다섯 산(지디 261227 막힌 칸 = 꺼진 칸 0)
 *   P3 content 절에 mdl-pf-* 0
 *   ★음성 = blk44(7ef64c62d · mdl-pf-* 가 content 절) — P1·P3 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const IDS = ['mdl-pf-img-btn', 'mdl-pf-side-group', 'mdl-pf-size-number', 'mdl-pf-overlay', 'mdl-pf-emoji'];

test('P 38 Profile 절', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '38');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const o = await page.evaluate((ids) => { const P = document.getElementById('panel-right'); const vis = (e) => !!e && e.getBoundingClientRect().height > 0;
    const f = ids.map((id) => { const e = P.querySelector(`#${id}`) || P.querySelector(`[data-rid="${id}"]`); const s = e?.closest('.prop-section');
      const head = s?.querySelector('.prop-sec-title, .prop-section-header, .prop-sec-head, .prop-section-title');
      const ctl = e ? [e, ...e.querySelectorAll('input,select,button,textarea,[role="button"]')].filter((c) => c.matches('input,select,button,textarea,[role="button"]') && vis(c)) : [];
      return { id, found: !!e, vis: vis(e), sec: s?.dataset.sec || '', head: (head?.textContent || '').trim().slice(0, 30), live: ctl.length > 0 && ctl.every((c) => !c.disabled) }; });
    const content = P.querySelector('.prop-section[data-sec="content"]'); const inContent = content ? [...content.querySelectorAll('[id^="mdl-pf-"]')].map((e) => e.id) : [];
    return { f, inContent }; }, IDS);
  console.log(`[p38pf] ${JSON.stringify(o)}`);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('p38pf-component.png') });
  const F = o.f.filter((x) => x.found && x.vis); /* 기본 상태엔 img-btn·emoji 만 그림 · side·size·overlay = 변형 상태(대성 blk45) → 그려진 것만 · 최소 둘 */
  const secs = new Set(F.map((x) => x.sec));
  expect.soft(F.length >= 2 && F.every((x) => x.vis) && secs.size === 1 && !secs.has('content') && !secs.has('kind') && !secs.has('') && F.every((x) => x.head.includes('Profile')), `★P1 한 절 Profile ${JSON.stringify(o.f)}`).toBe(true);
  /* P2(지디 261227 · 막힌 칸 = 꺼진 칸 0): 이미지 없음 = side·size·overlay 상자 0 · img-btn·emoji 산 / 이미지 있음 = 다섯 산 */
  const by = (L, id) => L.find((x) => x.id === id) || {};
  const DIM = ['mdl-pf-side-group', 'mdl-pf-size-number', 'mdl-pf-overlay'];
  expect.soft(DIM.every((id) => !by(o.f, id).vis) && by(o.f, 'mdl-pf-img-btn').live && by(o.f, 'mdl-pf-emoji').live, `★P2 이미지 없음: 셋 상자 0 · img-btn·emoji 산 ${JSON.stringify(o.f.map((x) => `${x.id}:${x.vis ? (x.live ? '산' : '막힘') : '0'}`))}`).toBe(true);
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const inp = page.locator('#panel-right #mdl-pf-img-input');
  if (await inp.count()) { await inp.setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: PNG }); await page.waitForFunction(() => !!document.querySelector('#canvas .modal-block[data-profile-img], #canvas [data-profile-img]'), null, { timeout: 5000 }).catch(() => {}); await settle(page); }
  const o2 = await page.evaluate((ids) => ids.map((id) => { const P = document.getElementById('panel-right'); const vis = (e) => !!e && e.getBoundingClientRect().height > 0; const e = P.querySelector(`#${id}`);
    const ctl = e ? [e, ...e.querySelectorAll('input,select,button,textarea,[role="button"]')].filter((c) => c.matches('input,select,button,textarea,[role="button"]') && vis(c)) : []; return { id, vis: vis(e), live: ctl.length > 0 && ctl.every((c) => !c.disabled) }; }), IDS);
  console.log(`[p38pf 이미지 뒤] ${JSON.stringify(o2)}`);
  expect.soft(await inp.count(), '#mdl-pf-img-input 있음').toBeGreaterThan(0);
  expect.soft(o2.every((x) => x.vis && x.live), `★P2 이미지 있음: 다섯 산 ${JSON.stringify(o2.map((x) => `${x.id}:${x.vis ? (x.live ? '산' : '막힘') : '0'}`))}`).toBe(true);
  expect.soft(o.inContent, '★P3 content 에 mdl-pf-* 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
