/* gif-sec-12765.dom.spec.js — 어드민 애니 단추(#open-anim-btn)를 Export 절 → Design 탭 표준 GIF 절(현빈 12765 Q2 · 지디 · 탑 · 시안 gif_v1.3)
 *   gif_v1.3 = 별도 절 data-sec="gif" · 제목 «GIF» · 머리 엔드슬롯 = 공용 접기 토글([data-fold-for] · 아래 화살표) · 첫 상태 접힘 · 몸 = 앱 GIF 단추 그대로(막힘·까닭 그대로)
 *   차례 = … Effects → [Special] → GIF → Templates → Export · 절 id(txt/asset/grd/sld-anim-section) · 단추 id · 배선 그대로
 *   G1 글·에셋·그리드·슬라이드 — 단추 = GIF 절 몸 · 절 id 그대로 · 접힘(몸 hidden · 토글 aria-expanded false) · Export 절엔 단추 0 · GIF 가 Templates·Export 앞
 *   G2 접기 토글 누름 = 펼침(단추 보임) · 다시 누름 = 접힘
 *   G3 비어드민 = 펼친 뒤 단추 보이되 안 눌림(disabled · aria-disabled · 까닭 title — 옛 rp-u6 B1 과 같은 막힘)
 * 빨강 기대: 바탕 be28893f0 = G1·G2·G3 빨강(단추가 Export 절 · 접기 토글 없음). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const KINDS = [
  ['text', "addTextBlock('h1')", 'text-block', 'txt-anim-section'],
  ['asset', "addAssetBlock('standard')", 'asset-block', 'asset-anim-section'],
  ['grid', 'addGridBlock()', 'grid-block', 'grd-anim-section'],
  ['slide', 'addSlideBlock()', 'slide-block', 'sld-anim-section'],
];

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'gx';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, cls });
  await page.waitForSelector('#open-anim-btn', { state: 'attached' });
  return errs;
}
const look = (page, secId) => page.evaluate((secId) => {
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((x) => x.dataset.sec);
  const b = document.getElementById('open-anim-btn'), s = b?.closest('.prop-section[data-sec]');
  const tog = s?.querySelector(':scope > .prop-sec-head [data-fold-for]'), body = document.getElementById(`${secId}-body`);
  const ex = document.querySelector('#panel-right .prop-section[data-sec="export"]');
  return { sec: s?.dataset.sec ?? null, id: s?.id ?? null, title: (s?.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent || '').trim(),
    tog: !!tog, open: tog?.getAttribute('aria-expanded') ?? null, bodyHidden: body ? body.hidden : null, btnVis: !!(b && b.getClientRects().length),
    inExport: !!(ex && b && ex.contains(b)), gifAt: secs.indexOf('gif'), tplAt: secs.indexOf('template'), exAt: secs.indexOf('export'), effAt: secs.indexOf('effects'), specialAt: secs.lastIndexOf('special') };
}, secId);
const fold = (page) => page.click('#panel-right .prop-section[data-sec="gif"] > .prop-sec-head [data-fold-for]');

for (const [name, make, cls, secId] of KINDS) {
  test(`G1 ${name} — 단추 = GIF 절 몸(접힘) · 절 id 그대로 · Export 절 단추 0 · 차례 Effects·Special → GIF → Templates·Export`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    const r = await look(page, secId);
    console.log('[G1]', name, JSON.stringify(r));
    expect(r, '★GIF 절(data-sec=gif · 제목 GIF · 절 id 그대로) · 머리 접기 토글 · 첫 상태 접힘 · Export 절엔 단추 0').toEqual(expect.objectContaining({ sec: 'gif', id: secId, title: 'GIF', tog: true, open: 'false', bodyHidden: true, btnVis: false, inExport: false }));
    expect(r.gifAt > r.effAt && r.gifAt > r.specialAt, '★GIF 가 Effects·[Special] 뒤').toBe(true);
    if (r.tplAt >= 0) expect(r.gifAt < r.tplAt, '★GIF 가 Templates 앞').toBe(true);
    if (r.exAt >= 0) expect(r.gifAt < r.exAt, '★GIF 가 Export 앞').toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('G2 접기 토글 — 누름 = 펼침(단추 보임) · 다시 누름 = 접힘', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('h1')", 'text-block');
  expect((await look(page, 'txt-anim-section')).tog, '[전제] GIF 절 머리 접기 토글').toBe(true);
  await fold(page);
  await expect(page.locator('#open-anim-btn'), '★펼쳤는데 단추가 안 보인다').toBeVisible();
  expect((await look(page, 'txt-anim-section')).open, '★펼침 = aria-expanded true').toBe('true');
  await fold(page);
  await expect(page.locator('#open-anim-btn'), '★접었는데 단추가 보인다').toBeHidden();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G3 비어드민 — 펼친 뒤 단추 보이되 안 눌림 · 까닭 title(막힘 그대로)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('h1')", 'text-block');
  expect((await look(page, 'txt-anim-section')).tog, '[전제] GIF 절 머리 접기 토글').toBe(true);
  await fold(page);
  const b = await page.evaluate(() => { const x = document.getElementById('open-anim-btn'); return { vis: x.getClientRects().length > 0, disabled: x.disabled, aria: x.getAttribute('aria-disabled'), title: x.title }; });
  expect(b, '★비어드민 = 보이되 막힘').toMatchObject({ vis: true, disabled: true, aria: 'true' });
  expect(b.title, '★까닭 툴팁').not.toBe('');
  expect(errs, errs.join(' | ')).toEqual([]);
});
