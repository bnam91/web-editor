/* U403 앱 다섯 켬 화면(탑-b 280fe6e75 · 지디 261227 «켬 길 = 출시 모습» · FAMILY 기본 text·asset·shape 켬) — 탑 = 시험 손 · 1440×900 스샷 · 콘솔 오류 0
 *  A09 label-group Fill 머리 접기 #lg-fill-toggle = 산 단추(누르면 aria-expanded 뒤집힘) · 몸 ＋ 없음
 *  A13 liner: #lnr-fontsize·#lnr-letterspacing = 표준 칸 weight-size:0-1·line-height:0-1 안 · 늦은 Stroke 절(#lnr-stroke-section) 표준(data-std-doc) · Liner/Curve 머리 접기
 *  A14 asset 14~19: 몸 #asset-bg-img-empty 없음 · 머리 순서 [overlay · checker 톤 · 접기] · 채움 없음이면 몸 ＋(#asset-fill-add) 눌러 ＋ 사라짐 · 양성 = asset 끔이면 몸 단추 있음
 *  A21 iconify: Effects 절 없음 · 양성 = asset 끔이면 있음
 *  못 잼: 09 도형 묶임 장면(selectedItem && boundName) = 장면 없음 → Q1 실앱 줄 · 35 = card 끔 → 끔 탐침만 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
test.use({ viewport: { width: 1440, height: 900 } });
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector('#panel-right ' + s); return !!(e && e.getClientRects().length); }, sel);
const shot = (page, n) => page.locator('#panel-right').screenshot({ path: test.info().outputPath(`app5-${n}.png`) }).catch(() => {});
const reopen = async (page, fam) => { await page.evaluate((f) => { Object.assign(window.dstdApply.FAMILY, f); window.deselectAll?.(); window.__a5Page = document.getElementById('panel-right').innerHTML; window.openPanelForBlock(window.__u3T); }, fam); await page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; return h.length > 200 && h !== window.__a5Page; }, null, { timeout: 15000 }); };
const foldFlips = async (page, sel) => { const a = await page.evaluate((s) => document.querySelector('#panel-right ' + s)?.getAttribute('aria-expanded'), sel); await page.locator('#panel-right ' + sel).click(); const b = await page.evaluate((s) => document.querySelector('#panel-right ' + s)?.getAttribute('aria-expanded'), sel); return { a, b }; };

test('A09 label-group — Fill 머리 접기 산 단추 · 몸 ＋ 없음', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '09'); await shot(page, '09');
  expect(await vis(page, '#lg-fill-toggle'), '★A09 #lg-fill-toggle 보임').toBe(true);
  const f = await foldFlips(page, '#lg-fill-toggle'); console.log(`[app5 09] fold ${JSON.stringify(f)}`);
  expect(f.a !== f.b && f.b != null, '★A09 접기 누름 = aria-expanded 뒤집힘(죽은 단추 아님)').toBe(true);
  expect(await vis(page, '#lg-fill-add'), '★A09 몸 ＋ 없음(채움 늘 켬)').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A13 liner — 자간·크기 표준 칸 · 늦은 Stroke 표준 · 머리 접기', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '13'); await shot(page, '13');
  const r = await page.evaluate(() => { const q = (s) => document.querySelector('#panel-right ' + s); const inSlot = (id, rid) => !!q(`.prop-std [data-rid="${rid}"] .slot #${id}`);
    const st = q('#lnr-stroke-section'); const heads = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => /liner|curve/i.test(s.dataset.sec + ' ' + (s.querySelector('.prop-section-title')?.textContent || '')));
    return { size: inSlot('lnr-fontsize', 'weight-size'), ls: inSlot('lnr-letterspacing', 'line-height'), stroke: !!st, strokeStd: !!(st && (st.hasAttribute('data-std-doc') || st.querySelector('[data-std-doc]') || st.closest('[data-std-doc]'))), folds: heads.map((s) => [s.dataset.sec, !!s.querySelector('.ui-fold[data-fold-for]')]) }; });
  console.log(`[app5 13] ${JSON.stringify(r)}`);
  expect.soft(r.size, '★A13 #lnr-fontsize = weight-size:0-1 표준 칸 안').toBe(true);
  expect.soft(r.ls, '★A13 #lnr-letterspacing = line-height:0-1 표준 칸 안').toBe(true);
  expect.soft(r.stroke && r.strokeStd, '★A13 늦은 Stroke 절 표준(data-std-doc)').toBe(true);
  /* 지디 261227: 다시 그림(섹션 고름 → 13 다시 고름) 뒤에도 크기·자간 표준 칸 — 집 하나(다리 열쇠)는 그릴 때마다 놓아야 */
  const r2 = await page.evaluate(() => { const t = window.__u3T; window.selectSection?.(t.closest('.section-block')); window.openPanelForBlock(t);
    const q = (s) => document.querySelector('#panel-right ' + s); return { size: !!q('.prop-std [data-rid="weight-size"] .slot #lnr-fontsize'), ls: !!q('.prop-std [data-rid="line-height"] .slot #lnr-letterspacing'), n: document.querySelectorAll('#panel-right #lnr-fontsize').length }; });
  console.log(`[app5 13 again] ${JSON.stringify(r2)}`);
  expect.soft(r2.size && r2.ls && r2.n === 1, `★A13 다시 그림 뒤 크기·자간 표준 칸 · 하나뿐 ${JSON.stringify(r2)}`).toBe(true);
  expect.soft(r.folds.length > 0 && r.folds.every(([, f]) => f), `★A13 Liner/Curve 머리 접기 ${JSON.stringify(r.folds)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const n of ['14', '15', '16', '17', '18', '19']) {
  test(`A14 asset ${n} — 머리 [overlay·톤·접기] · Show checker 없음 · 몸 ＋ · 양성 = 끔이면 몸 단추`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n); await shot(page, n);
    expect(await vis(page, '#asset-bg-img-empty'), `★A14 ${n} 몸 «Show checker» 없음`).toBe(false);
    const ord = await page.evaluate(() => { const h = document.querySelector('#panel-right .prop-section[data-sec="fill"] .prop-section-header, #panel-right .prop-section[data-sec="fill"] .prop-sec-head') || document.querySelector('#panel-right .prop-section[data-sec="fill"]');
      const ids = ['asset-overlay-toggle', 'asset-checker-tone-on', 'asset-fill-toggle'].map((id) => { const e = document.getElementById(id); return e && h && h.contains(e) && e.getClientRects().length ? id : null; });
      const xs = ids.map((id) => id && document.getElementById(id).getBoundingClientRect().left); return { ids, xs }; });
    console.log(`[app5 ${n}] head ${JSON.stringify(ord)}`);
    expect(ord.ids[2], `★A14 ${n} 머리 접기 #asset-fill-toggle`).toBe('asset-fill-toggle');
    expect(ord.ids[0], `★A14 ${n} 머리 overlay #asset-overlay-toggle`).toBe('asset-overlay-toggle');
    const xs = ord.xs.filter((x) => x != null); expect(xs, `★A14 ${n} 머리 순서 overlay→톤→접기(왼→오)`).toEqual([...xs].sort((a, b) => a - b));
    if (await vis(page, '#asset-fill-add')) { await page.locator('#panel-right #asset-fill-add').click(); await page.waitForFunction(() => !document.querySelector('#panel-right #asset-fill-add')?.getClientRects().length, null, { timeout: 5000 }).catch(() => {}); expect(await vis(page, '#asset-fill-add'), `★A14 ${n} 몸 ＋ 누름 → 채움 생김(＋ 사라짐)`).toBe(false); }
    else test.info().annotations.push({ type: '못 잼', description: `${n} 처음부터 채움 있음 → ＋ 길 안 잼` });
    if (n === '14') {   /* mol-hint 글 (가)(지디 261227 · 대성 f2bee6137): Component 탭 asset-ratio 줄 0-0 = 문서 글(«Ratio» 등) 보임 + 끝 칸 사슬 · 스샷 */
      await page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click());
      const h = await page.evaluate(() => { const r = document.querySelector('#panel-right [data-rid="asset-ratio"]'); const z = r?.querySelector('.slot[data-k$=":0-0"]'); return { row: !!r, txt: (z?.textContent || '').trim(), vis: !!(z && z.getClientRects().length), chain: !!r?.querySelector('#asset-ratio') }; });
      console.log(`[app5 14 hint] ${JSON.stringify(h)}`); await shot(page, '14-component');
      expect.soft(h.vis && h.txt.length > 0, `★mol-hint 14 asset-ratio 0-0 글 보임 «${h.txt}»`).toBe(true);
      expect.soft(h.chain, '★mol-hint 14 끝 칸 사슬 #asset-ratio 그대로').toBe(true);
      await page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.click());
    }
    await reopen(page, { asset: false });
    expect(await vis(page, '#asset-bg-img-empty'), `[양성] A14 ${n} asset 끔이면 몸 «Show checker» 있음`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('A21 iconify — Effects 절 없음 · 양성 = asset 끔이면 있음', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '21'); await shot(page, '21');
  expect(await vis(page, '.prop-section[data-sec="effects"]'), '★A21 켬 = Effects 절 없음').toBe(false);
  await reopen(page, { asset: false });
  expect(await vis(page, '.prop-section[data-sec="effects"]'), '[양성] A21 asset 끔이면 Effects 절 있음').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
