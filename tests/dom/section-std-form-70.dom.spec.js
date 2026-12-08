/* section-std-form-70.dom.spec.js — 409 ④ 섹션(70 · 71 · 74) 표준 절 꼴 빨강(STD-SECTION-SHARED-PARTS-01 ④ · 지디 (가) · 설계 md ⑧-2 ④ · ⑨ · ⑩)
 *
 * 기준판 = 시안 8910 tp/0914-std-base 67578ce 표준 절 최신(fill_v1.12 · selection_v1.3) · 앱 바탕 = 열차 bf83b3fac(409① 고르개 [라이트|다크] 든 판)
 * 71(섹션 몸 클릭) = 70 과 같은 그리개(showSectionProperties) → 70 으로 잼 · 74 = data-thumb="youtube" 섹션
 *   F1 Fill — 따로 선 [Background Image | 이미지 선택 · 라이트 · 다크] 줄 없음(그 길 = 고르개 이미지 탭 · 409① picker-image-tone-modal P1~P3 가 지킴) — 70 · 74
 *   F2 Fill 머리 — ＋(.prop-sec-add) 없음 · 맨 끝 = 접기 토글(aria-expanded · 처음 true) (fill_v1.11 ② · 현빈 12383②)
 *   F3 Fill 칠 줄 — 줄 끝 눈(#sec-fill-eye) · −(#sec-fill-remove) 안 보임(fill_v1.11 ① · id 남김)
 *   F4 Fill 토글 끔 ⇒ 칠 줄 안 보임 · data-fill-hidden=1 · 배경색 값 그대로 / 켬 ⇒ 같은 값 되돌아옴(지디 261204 (2) 섹션 Fill 끔 = 투명으로 보임 · 값 기억 · 기존 키)
 *   F5 Fill Effects — 한 줄 [Effects | 드롭다운](select · 항목 - · 메시 그라데이션 · 노트 무늬 · 파티클) (fill_v1.10 · 현빈 12381) · 옛 세 단추 줄(#sec-fx-seg) 안 보임
 *   S1 Selection Colors — 몸 = 공용 selectionColorsSectionHTML 꼴([data-own="selection"]) · 머리 끝 접기 토글(처음 펼침 · 누르면 줄 접힘) (selection_v1.3 · 현빈 12383①)
 *   C1 [지킴 · 지금 초록] 70 · 74 Component 탭 흐림·막힘(409② 틀 · Component 0 블럭)
 *   T1 [③ 표본 · 지디 판정 ② · 현빈 12384② · 시안 8910 acf17f8] 에셋 · 프레임 — 칠 줄 끝 눈·− 숨김 뒤 «칠 끄기» 사람 길 = 머리 토글(공용 fillHeadToolsHTML std) · 끔 = 칠 안 보임 · 켬 = 값 그대로
 * 앱 코드 손 0(빨강 판) · 고침 판 = 표준 꼴 갈래(tp/0914-std-form-base) 위.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/section-std-form-70.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend',
      '<div class="section-block" data-section="1" id="sf70" style="background-color:#336699"><div class="section-hitzone"></div>'
      + '<div class="section-inner"><div style="height:120px"></div></div></div>'
      + '<div class="section-block" data-section="2" id="sf74" data-thumb="youtube" style="background-color:#ffffff"><div class="section-hitzone"></div>'
      + '<div class="section-inner"><div style="height:120px"></div></div></div>');
    window.rebindAll?.();
  });
  return errs;
}
const show = (page, id) => page.evaluate((id) => window.showSectionProperties(document.getElementById(id)), id);
const vis = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); return !!(e && e.getClientRects().length); }, sel);
const head = (page, key) => page.evaluate((key) => {
  const s = document.querySelector(`#panel-right .prop-section[data-sec="${key}"]`); if (!s) return null;
  const h = s.querySelector('.prop-sec-head, .prop-section-title-row');
  const btns = h ? [...h.querySelectorAll('button')].filter((b) => b.getClientRects().length) : [];
  const last = btns[btns.length - 1];
  return { add: !!(h && [...h.querySelectorAll('.prop-sec-add')].some((b) => b.getClientRects().length)), lastExp: last ? last.getAttribute('aria-expanded') : null };
}, key);
const foldBtn = (page, key) => page.locator(`#panel-right .prop-section[data-sec="${key}"] :is(.prop-sec-head, .prop-section-title-row) button[aria-expanded]`).last();

for (const id of ['sf70', 'sf74']) {
  test(`F1 ${id} Fill — 따로 선 Background Image 줄 없음`, async ({ page }) => {
    const errs = await setup(page); await show(page, id);
    expect(await vis(page, '#sec-bg-img-row'), '[이미지 선택 | 라이트 · 다크] 줄 = 고르개 이미지 탭으로(409①)').toBe(false);
    expect(await vis(page, '#sec-bg-chk-light')).toBe(false);
    expect(await vis(page, '#sec-bg-chk-dark')).toBe(false);
    expect(errs).toEqual([]);
  });
}

test('F2 Fill 머리 — ＋ 없음 · 맨 끝 접기 토글(처음 펼침)', async ({ page }) => {
  const errs = await setup(page); await show(page, 'sf70');
  const h = await head(page, 'fill');
  expect(h, 'Fill 절').not.toBeNull();
  expect(h.add, '머리 ＋').toBe(false);
  expect(h.lastExp, '머리 맨 끝 = 접기 토글 aria-expanded').toBe('true');
  expect(errs).toEqual([]);
});

test('F3 Fill 칠 줄 끝 눈 보임 · − 안 보임(id 남김 · 13540 ①)', async ({ page }) => {
  const errs = await setup(page); await show(page, 'sf70');
  expect(await vis(page, '#sec-fill-eye'), '★눈 보임(잠시 숨김 = 눈 · 13540 ①)').toBe(true);   // ★기대 바뀜 현빈 13540 ①(pos 790532bb3): 옛 눈 안 보임(false)
  expect(await vis(page, '#sec-fill-remove'), '−').toBe(false);
  expect(await page.locator('#panel-right #sec-fill-eye').count(), 'id 남김').toBe(1);
  expect(errs).toEqual([]);
});

test('F4 Fill 토글 = 접기/펴기만(칠 그대로) · 잠시 숨김 = 눈(13540 ①)', async ({ page }) => {
  const errs = await setup(page); await show(page, 'sf70');
  const bg0 = await page.evaluate(() => document.getElementById('sf70').style.backgroundColor);
  expect(await foldBtn(page, 'fill').count(), 'Fill 머리 접기 토글').toBe(1);
  await foldBtn(page, 'fill').click();
  expect(await vis(page, '#sec-bg-color'), '접힘 = 칠 줄 안 보임').toBe(false);
  expect(await page.evaluate(() => document.getElementById('sf70').getAttribute('data-fill-hidden')), '★접기 = 숨김 키 0(13540 ① · 옛 1)').toBe(null);   // ★기대 바뀜 현빈 13540 ①
  expect(await page.evaluate(() => document.getElementById('sf70').style.backgroundColor), '값 기억').toBe(bg0);
  await foldBtn(page, 'fill').click();
  expect(await vis(page, '#sec-bg-color')).toBe(true);
  expect(await page.evaluate(() => document.getElementById('sf70').getAttribute('data-fill-hidden'))).toBe(null);
  expect(await page.evaluate(() => document.getElementById('sf70').style.backgroundColor)).toBe(bg0);
  /* ★13540 ① — 옛 «끔 = 숨김 키 1» 뜻은 눈으로 옮겨 잼 */
  await page.locator('#panel-right #sec-fill-eye').click();   // ★현빈 13540 ① 잠시 숨김 = 눈
  await expect.poll(() => page.evaluate(() => document.getElementById('sf70').getAttribute('data-fill-hidden')), { message: '★눈 = 숨김 키 1(13540 ①)' }).toBe('1');
  expect(await page.evaluate(() => document.getElementById('sf70').style.backgroundColor), '★눈 숨김 = 값 기억(13540 ①)').toBe(bg0);
  await page.locator('#panel-right #sec-fill-eye').click();   // ★현빈 13540 ①
  await expect.poll(() => page.evaluate(() => document.getElementById('sf70').getAttribute('data-fill-hidden')), { message: '★눈 다시 = 키 없음(13540 ①)' }).toBe(null);
  expect(errs).toEqual([]);
});

test('F5 Fill Effects = 한 줄 [Effects | 드롭다운]', async ({ page }) => {
  const errs = await setup(page); await show(page, 'sf70');
  const r = await page.evaluate(() => {
    const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
    const sel = f && [...f.querySelectorAll('select')].find((s) => s.getClientRects().length && [...s.options].some((o) => /메시/.test(o.textContent)));
    return sel ? [...sel.options].map((o) => o.textContent.trim()) : null;
  });
  expect(r, 'Effects 드롭다운').toEqual(['-', '메시 그라데이션', '노트 무늬', '파티클']);
  expect(await vis(page, '#sec-fx-seg'), '옛 세 단추 줄').toBe(false);
  expect(errs).toEqual([]);
});

test('S1 Selection Colors — 공용 꼴 · 머리 끝 접기 토글', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { window.selectSection(document.getElementById('sf70')); window.addTextBlock('body'); });
  await show(page, 'sf70');
  expect(await page.locator('#panel-right .prop-section[data-sec="selection"] .prop-color-row').count(), '[지킴] 섹션 Selection Colors 줄 있음(글 블럭 하나)').toBeGreaterThan(0);
  expect(await page.locator('#panel-right .prop-section[data-sec="selection"] [data-own="selection"]').count(), '공용 selectionColorsSectionHTML 몸').toBe(1);
  const h = await head(page, 'selection');
  expect(h && h.lastExp, '머리 끝 접기 토글(처음 펼침)').toBe('true');
  expect(await foldBtn(page, 'selection').count()).toBe(1);
  await foldBtn(page, 'selection').click();
  expect(await vis(page, '.prop-section[data-sec="selection"] .prop-color-row'), '누르면 줄 접힘').toBe(false);
  expect(errs).toEqual([]);
});

test('C1 [지킴] 70 · 74 Component 탭 흐림·막힘', async ({ page }) => {
  const errs = await setup(page);
  for (const id of ['sf70', 'sf74']) {
    await show(page, id);
    const t = await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); return b && { dis: b.disabled, adis: b.getAttribute('aria-disabled') }; });
    expect(t, id).toEqual({ dis: true, adis: 'true' });
  }
  expect(errs).toEqual([]);
});

for (const [name, add, show, px, key] of [['asset', 'addAssetBlock', 'showAssetProperties', 'asset', 'bgColor'], ['frame', 'addFrameBlock', 'showFrameProperties', 'ss', 'bg']]) {
  test(`T1 [③ 표본] ${name} — 머리 토글 = 접기만 · 눈 = 칠 안 보임 · 다시 = 값 그대로(13540 ①)`, async ({ page }) => {
    const errs = await setup(page);
    const id = await page.evaluate(async ([add, show, key]) => {
      window.selectSection(document.getElementById('sf70')); await window[add]();
      const b = [...document.querySelectorAll(add === 'addAssetBlock' ? '#sf70 .asset-block' : '#sf70 .frame-block')].pop();
      b.dataset[key] = '#12ab34'; b.style.backgroundColor = '#12ab34'; window.selectBlock?.(b.id); window[show](b); return b.id;
    }, [add, show, key]);
    const st = () => page.evaluate(([id, px, key]) => { const b = document.getElementById(id), h = document.getElementById(`${px}-bg-hex`);
      return { row: !!(h && h.getClientRects().length), hid: b.getAttribute('data-fill-hidden'), val: b.dataset[key] }; }, [id, px, key]);
    expect(await page.locator(`#panel-right #${px}-fill-toggle`).count(), '머리 토글').toBe(1);
    expect(await st(), '[전제] 칠 줄 보임').toEqual({ row: true, hid: null, val: '#12ab34' });
    expect(await page.locator(`#panel-right #${px}-fill-eye`).isVisible(), '★줄 끝 눈 보임(13540 ① · 옛 12384② 숨김)').toBe(true);   // ★기대 바뀜 현빈 13540 ①
    await page.locator(`#panel-right #${px}-fill-toggle`).click();
    expect(await st(), '★토글 = 접기만: 칠 줄 안 보임 · 숨김 키 0 · 값 그대로(13540 ①)').toEqual({ row: false, hid: null, val: '#12ab34' });   // ★기대 바뀜 현빈 13540 ①(옛 hid '1')
    await page.locator(`#panel-right #${px}-fill-toggle`).click();
    expect(await st(), '펴기 = 되돌아옴 · 값 그대로').toEqual({ row: true, hid: null, val: '#12ab34' });
    await page.locator(`#panel-right #${px}-fill-eye`).click();   // ★현빈 13540 ① 잠시 숨김 = 눈
    await expect.poll(st, { message: '★눈 = 숨김 키 1 · 값 그대로(13540 ①)' }).toEqual(expect.objectContaining({ hid: '1', val: '#12ab34' }));
    await page.locator(`#panel-right #${px}-fill-eye`).click();   // ★현빈 13540 ①
    await expect.poll(st, { message: '★눈 다시 = 되돌아옴(13540 ①)' }).toEqual({ row: true, hid: null, val: '#12ab34' });
    expect(errs).toEqual([]);
  });
}
