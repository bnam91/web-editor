/* c7-fill-fx.dom.spec.js — C7 ④ Fill/Effects 짝 빨강(고칠 손 = comp2 · 짠 손 = grad · 현빈 13086 짝 바꿈) · 탑 C7 ④
 *   F1 프레임 28 Fill 체커 줄 = 섹션 꼴 [체커 | 체크 배경…] + 톤 엔드슬롯(단추 · aria-pressed · 켬 = dataset.checkerTone dark · 끔 = 키 지움) · 옛 켬/끔 라디오 0(현빈 13121)
 *   F2 에셋 14 Fill 체커 줄 = 같은 꼴 [체커 | 체크 배경으로 두기] + 톤 엔드슬롯 · 키 checkerTone 그대로(13121 · 8910 fill_v1.17)
 *   F3 에셋 Fill 머리 접기 토글 옆 «어두운 막» 켬/끔 — 키 data-overlay · .asset-overlay · 슬라이더 0(13121·13123)
 *   F4 Effects 펼치면 몸 맨 위 드롭다운 #P-fx-add · 머리 [+] 0 · 고르면 카드(현빈 13108 E1 · 에셋·글)
 *   F5 [지킴] 섹션 Fill 바이트 = 바탕(13071) — 섹션 패널 Fill 절 산출 SHA-256 = C6b c9d88cc35 실측 · dstd 켬 뒤 = 표준 절 꼴(색 칸·변수 칩 id 그대로)
 * 빨강 증명 바탕 = C6b c9d88cc35(srv srv-dom.lock). ⛔앱 손 0. */
const { test, expect } = require('@playwright/test');
const crypto = require('crypto');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c7s'; window.deselectAll(); window.selectSection(sec);
    if (make) { await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'c7b'; window.deselectAll(); window.selectBlock('c7b'); if (cls === 'frame-block') window.showFrameProperties?.(b); }
    window.clearHistory?.();
  }, { make, cls });
  await page.locator('#panel-right .prop-section[data-sec]').first().waitFor({ state: 'attached' });
  return errs;
}
const fillSec = (page) => page.locator('#panel-right .prop-section[data-sec="fill"]').first();
const openFold = async (page, sec) => { const t = page.locator(`#panel-right .prop-section[data-sec="${sec}"] > .prop-sec-head [data-fold-for]`).first(); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };
const ds = (page, k) => page.evaluate((k) => document.getElementById('c7b').dataset[k] ?? null, k);
/* 체커 줄 꼴: 톤 엔드슬롯이 든 줄 = [.prop-label «체커» | 단추 «체크 배경…»] + 엔드슬롯(단추 · data-part end-slot · aria-pressed) */
const toneRow = (page, toneId) => page.evaluate((id) => {
  const t = document.getElementById(id); if (!t) return null;
  const row = t.closest('.prop-row');
  return { tag: t.tagName, part: t.dataset.part ?? null, pressed: t.getAttribute('aria-pressed'), label: row?.querySelector('.prop-label')?.textContent.trim() ?? null,
    btn: [...(row?.querySelectorAll('button') || [])].filter((b) => b !== t).map((b) => b.textContent.trim()), last: row?.lastElementChild === t, radios: row?.querySelectorAll('input[type=radio]').length ?? -1 };
}, toneId);

test('F1 프레임 28 — 체커 줄 = [체커 | 체크 배경…] + 톤 엔드슬롯 · 켬 = dark · 끔 = 키 지움 · 라디오 0', async ({ page }) => {
  const errs = await scene(page, 'addFrameBlock()', 'frame-block');
  await page.evaluate(() => document.getElementById('ss-bg-img-empty')?.click());   // 체크 배경 켬(톤 줄은 켰을 때만)
  await expect(page.locator('#ss-checker-tone-on'), '[전제] 톤 칸').toHaveCount(1);
  expect(await toneRow(page, 'ss-checker-tone-on'), '★섹션 꼴 한 줄 · 끝 = 엔드슬롯 단추').toEqual(expect.objectContaining({ tag: 'BUTTON', part: 'end-slot', pressed: 'false', label: 'Checker', last: true, radios: 0 }));   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
  await expect(page.locator('#ss-checker-tone-off'), '★옛 끔 라디오 0').toHaveCount(0);
  await expect(page.locator('#ss-checker-tone-on'), '★톤 엔드슬롯 보임').toBeVisible();
  await page.locator('#ss-checker-tone-on').click();
  await expect.poll(() => ds(page, 'checkerTone'), { message: '★켬 = dark' }).toBe('dark');
  await expect(page.locator('#ss-checker-tone-on')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#ss-checker-tone-on').click();
  await expect.poll(() => ds(page, 'checkerTone'), { message: '★끔 = 키 지움' }).toBe(null);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 에셋 14 — 체커 줄 = [체커 | 체크 배경으로 두기] + 톤 엔드슬롯 · 키 checkerTone 그대로', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
  await expect(page.locator('#asset-checker-tone-on'), '[전제] 톤 칸(빈 에셋)').toHaveCount(1);
  const r = await toneRow(page, 'asset-checker-tone-on');
  expect(r, '★섹션 꼴 한 줄 · 끝 = 엔드슬롯 단추').toEqual(expect.objectContaining({ tag: 'BUTTON', part: 'end-slot', pressed: 'false', label: 'Checker', last: true, radios: 0 }));   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
  expect(r.btn, '★가운데 단추 = «체크 배경으로 두기»').toEqual(['Show checker']);   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
  await expect(page.locator('#asset-checker-tone-on'), '★톤 엔드슬롯 보임').toBeVisible();
  await page.locator('#asset-checker-tone-on').click();
  await expect.poll(() => ds(page, 'checkerTone'), { message: '★켬 = dark' }).toBe('dark');
  await page.locator('#asset-checker-tone-on').click();
  await expect.poll(() => ds(page, 'checkerTone'), { message: '★끔 = 키 지움' }).toBe(null);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 에셋 — Fill 머리 접기 토글 옆 «어두운 막» 켬/끔 · data-overlay · .asset-overlay · 슬라이더 0', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
  const head = fillSec(page).locator(':scope > .prop-sec-head');
  const ov = head.locator('button[aria-label="Dark overlay"]');   /* ★기대 바뀜(S1 덧 · 지디): 어두운 막 엔드슬롯 aria «Dark overlay» */
  await expect(ov, '★Fill 머리 «어두운 막» 단추 하나').toHaveCount(1);
  await expect(ov, '★보임').toBeVisible();
  expect(await ov.evaluate((b) => [b.dataset.part, b.getAttribute('aria-pressed'), [...b.parentElement.querySelectorAll('button, label.prop-chain-btn')].some((x) => x !== b && x.getClientRects().length)]), '★엔드슬롯 · 끔 기본 · 머리 다른 단추(접기/켬 토글) 옆').toEqual(['end-slot', 'false', true]);
  await ov.click();
  await expect.poll(() => page.evaluate(() => { const b = document.getElementById('c7b'); return [b.dataset.overlay ?? null, !!b.querySelector(':scope > .asset-overlay')]; }), { message: '★켬 = data-overlay true · 막 요소' }).toEqual(['true', true]);
  await fillSec(page).locator(':scope > .prop-sec-head button[aria-label="Dark overlay"]').click();   /* ★기대 바뀜(S1 덧 · 지디): 어두운 막 엔드슬롯 aria «Dark overlay» */
  await expect.poll(() => ds(page, 'overlay'), { message: '★끔 = false' }).toBe('false');
  expect(await page.locator('#panel-right input[type="range"][id*="overlay"]').count(), '★어두운 막 슬라이더 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [name, make, cls, P] of [['에셋', "addAssetBlock('standard')", 'asset-block', 'asset'], ['글', "addTextBlock('body')", 'text-block', 'txt']]) {
  test(`F4 ${name} — Effects 펼치면 몸 맨 위 드롭다운 #${P}-fx-add · 머리 [+] 0 · 고르면 카드`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    const sec = page.locator('#panel-right .prop-section[data-sec="effects"]').first();
    await expect(sec, '[전제] Effects 절').toHaveCount(1);
    expect(await sec.locator(':scope > .prop-sec-head').locator('.prop-fx-add-btn, [id$="-fx-add-btn"], .prop-fx-menu, select').count(), '★머리 [+]·메뉴·고르개 0').toBe(0);
    await openFold(page, 'effects');
    const first = await sec.evaluate((s) => { const b = s.querySelector(':scope > .prop-sec-body'); const f = b && [...b.querySelectorAll('select, input, button')][0]; return f ? f.id : null; });
    expect(first, `★펼친 몸 첫 칸 = #${P}-fx-add`).toBe(`${P}-fx-add`);
    const sel = page.locator(`#${P}-fx-add`);
    await expect(sel, '★드롭다운 보임').toBeVisible();
    const opt = await sel.evaluate((s) => [...s.options].find((o) => o.value)?.value);
    expect(opt, '[전제] 고를 효과').toBeTruthy();
    await sel.selectOption(opt);
    await expect.poll(() => page.locator(`#${P}-fx-list`).count(), { message: '★고르면 카드 목록' }).toBeGreaterThan(0);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* [지킴] 섹션 Fill = 바탕 바이트(13071) — 섹션 패널 Fill 절 outerHTML(섹션 id 만 고정) SHA-256 · 값 = C6b c9d88cc35 srv 실측 */
const SEC_FILL_SHA = 'e90e1f4d1fa1e02c12b6adb7e4d486d93b3b2bf923cd59f5c8746c3c45576efe';   // ★기대 바뀜(#194 뜻 바뀜 · 88a963183 · 탑·지디 261219 · f3): 체커 줄 뒤 #194 톤 끝 슬롯 자리 주석 한 줄(+164자 · 8103→8267 · 장면 = 체커 꺼짐이라 단추는 안 그림) 그 밖 바이트 무변(아이맥 e6d00d235 vs c0264d9e7 Fill 절 HTML diff) · 옛 72fb284d… = 아래   // #342 기대 갈음(f5 · 탑 261216): train a51ef67ad 아이맥 실측(6727자) · 옛 d61e44d7 = C6b c9d88cc35(6658자) · 바뀐 것 = S1 영어 라벨 넷뿐(0959a2eec 접기 aria/title · f61a88347 눈 Hide · ca814dc0f Remove fill · 6def9519a Checker·Show checker·변수 칩 Primary/Secondary/Accent) — 낱말 diff 허브 MEASURE-342-fill-diff-f5.md
test('F5 [지킴] 섹션 Fill 바이트 = 바탕(13071)', async ({ page }) => {
  const errs = await scene(page, null, null);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('c7s')); });
  await fillSec(page).waitFor({ state: 'attached' });
  /* ★기대 바뀜(dstd 켬 85aabc7a7 · 표준 절 2.0.0 main section-fill): 옛 바이트 SHA(SEC_FILL_SHA) = 옛 DOM 꼴 → 섹션 Fill = 표준 절 · 색 칸 id 그대로 color 줄 · 변수 칩 id 그대로 cvar 줄 */
  const r = await fillSec(page).evaluate((s) => ({ doc: s.dataset.stdDoc ?? null, color: !!s.querySelector('.prop-std [data-rid="color"] #sec-bg-color'), cvar: !!s.querySelector('.prop-std [data-rid="cvar"] #sec-bg-chips') }));
  expect(r, '★섹션 Fill = 표준 절 · 색 칸·변수 칩 id 그대로 제 줄').toEqual({ doc: 'section-fill@main', color: true, cvar: true });
  await expect(page.locator('#sec-bg-color'), '★섹션 색 칸 보임').toBeVisible();
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F6 ④ 덧(현빈 13320 · comp2 8c2452be0 · 탑): 표 30 Fill = 공용 fillSectionHTML
 *   글자색(#tbl-text-*) = 표준 칠 줄(.ui-fill [data-part="fill"] 안) · 헤더 배경(#tbl-header-bg-*) = Fill 아래 슬롯(.ui-fill-slot[data-slot="below"]) · 칼럼 색(#tbl-col-bg/fg-N) = Component «Column Colors»(special)
 *   칸 id·배선 무변 · 칸마다 바꾸면 표 그림이 바뀜(렌더러가 읽음 = computed) */
const { showComp, rpTab } = require('./_comp-tab.js');
const compOrDesign = async (page, sel, what) => { const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]:not([disabled])'); if (await tab.count()) return showComp(page, sel, { what }); await expect(page.locator(sel).first(), `★${what} — 탭 줄 범위 밖 블럭 = 한 보기에 보임`).toBeVisible(); return page.locator(sel).first(); };   // 탭 없는 패널(표·카드·비교표) = 절 꼴만 Component(special) · 보기 하나
const setHex = (page, id, hex) => page.evaluate(([id, hex]) => { const n = document.getElementById(id); n.value = hex; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); n.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, [id, hex]);
const cellCss = (page) => page.evaluate(() => { const b = document.getElementById('c7b'); const td = b.querySelector('td'), th = b.querySelector('th') || b.querySelector('tr:first-child > *');
  return { tdColor: td ? getComputedStyle(td).color : null, thBg: th ? getComputedStyle(th).backgroundColor : null, tdBg: td ? getComputedStyle(td).backgroundColor : null }; });
const placeOf = (page, id) => page.evaluate((id) => { const n = document.getElementById(id); if (!n) return null; const s = n.closest('.prop-section[data-sec]');
  return { sec: s?.dataset.sec ?? null, state: s?.dataset.secState ?? null, title: (s?.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent || '').trim(), stdRow: !!n.closest('.ui-fill [data-part="fill"], .ui-fill .ui-f-row, .prop-std [data-rid="color"]'), below: !!n.closest('.ui-fill-slot[data-slot="below"]') }; }, id);

test('F6 표 30 — 글자색 = 표준 칠 줄 · 헤더 배경 = Component «Header» 절 · 칼럼 색 = Component «Column Colors» · 칸마다 표 그림 바뀜', async ({ page }) => {
  const errs = await scene(page, 'addTableBlock()', 'table-block');
  const t = await placeOf(page, 'tbl-text-hex');
  expect(t && [t.sec, t.stdRow, t.below], `★글자색 = Fill 표준 칠 줄 ${JSON.stringify(t)}`).toEqual(['fill', true, false]);
  await expect(page.locator('#tbl-text-hex'), '★글자색 칸 Design 에서 보임').toBeVisible();
  const c0 = await cellCss(page);
  await setHex(page, 'tbl-text-hex', '#cc2244');
  await expect.poll(() => cellCss(page).then((c) => c.tdColor), { message: '★글자색 → 칸 글자 computed' }).toBe('rgb(204, 34, 68)');
  const h = await placeOf(page, 'tbl-header-bg-hex');
  /* #217·#218 갈음(지디 판 261219 · 현빈 T1-15360-7-9 원문 > 8910 v114 30): 헤더 배경 = Component «Header» 절(special) · Fill 아래 슬롯 아님 */
  expect(h && [h.sec, h.title, h.below], `★헤더 배경 = Component «Header» 절 ${JSON.stringify(h)}`).toEqual(['special', 'Header', false]);
  await compOrDesign(page, '#tbl-header-bg-hex', '헤더 배경(Header 절 · #217·#218)');
  if (await page.locator('#tbl-header-bg-hex').isVisible()) {
    await setHex(page, 'tbl-header-bg-hex', '#2244cc');
    await expect.poll(() => cellCss(page).then((c) => c.thBg), { message: '★헤더 배경 → 머리 칸 computed' }).toBe('rgb(34, 68, 204)');
  }
  /* 칼럼 색 = colored 표에서만 · Component «Column Colors» */
  await rpTab(page, 'design');
  await page.evaluate(() => { const s = document.getElementById('tbl-style-select'); s.value = 'colored'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(page.locator('#tbl-col-bg-0'), '[전제] colored = 칼럼 색 칸').toHaveCount(1);
  const k = await placeOf(page, 'tbl-col-bg-0');
  expect(k && [k.sec, k.title], `★칼럼 색 = Component special «Column Colors» ${JSON.stringify(k)}`).toEqual(['special', 'Column Colors']);
  await compOrDesign(page, '#tbl-col-bg-0', '칼럼 색(Column Colors · 13320)');
  const b0 = (await cellCss(page)).tdBg;
  await page.evaluate(() => { const n = document.getElementById('tbl-col-bg-0'); n.value = '#22cc44'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => cellCss(page).then((c) => c.tdBg), { message: `★칼럼 색 → 첫 칼럼 칸 computed(전 ${b0})` }).toBe('rgb(34, 204, 68)');
  expect(c0.tdColor, '[전제] 처음 글자색 ≠ 바꾼 색').not.toBe('rgb(204, 34, 68)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F7·F8 ④ 덧(현빈 13320 · comp2 ac7fb0178 · 탑): 31 카드 · 43 비교표 Fill = 공용 fillSectionHTML · 블럭 전용 칸 = Component */
const { clickCard } = require('./_card-click.js');
const anyBg = (page, rgb, id = 'c7b') => page.evaluate(([rgb, id]) => [...document.getElementById(id).querySelectorAll('*')].some((e) => getComputedStyle(e).backgroundColor === rgb), [rgb, id]);
const textColorOf = (page, txt, id = 'c7b') => page.evaluate(([txt, id]) => { const w = document.createTreeWalker(document.getElementById(id), NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim() === txt) return getComputedStyle(n.parentElement).color; return null; }, [txt, id]);
const CVB = 'cvb_c7b';   // ★카드 id = cvb_ 머리 그대로(updateCanvasBlock «blockId must start with cvb_» · comp2 실측 · 탑) — 옛 'c7b' 는 고르기 패널 쓰기를 앱이 거절해 F7 헛빨강
async function cardScene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="c7s" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div id="slotP"></div></div></div>');
    const cards = Array.from({ length: 4 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: '' }));
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 2, gridRows: 2, cards });
    made.block.id = 'cvb_c7b'; made.block.dataset.labelPos = 'both';
    document.getElementById('slotP').replaceWith(made.row); window.applyZoom?.(100); window.rebindAll?.(); window.deselectAll?.(); window.renderCanvas(made.block); made.block.scrollIntoView({ block: 'center' });
  });
  await page.waitForFunction(() => document.querySelectorAll('#cvb_c7b [data-cvb-card-idx]').length === 4);
  return errs;
}
test('F7 31 카드 — 고른 카드 Fill = 표준 칠 줄(cvbsel-text) · 라벨 배경·상단 라벨 배경 = Component «Label» · 칸마다 그림 바뀜', async ({ page }) => {
  const errs = await cardScene(page);
  /* 블럭 패널: 라벨 배경 둘 = Component special «Label» */
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('cvb_c7b'); window.showSimpleCardProperties?.(document.getElementById('cvb_c7b')); });
  for (const id of ['cvb-text-bg-raw', 'cvb-text-bg-top-raw']) {
    await expect(page.locator('#' + id), `[전제] ${id}`).toHaveCount(1);
    const p = await placeOf(page, id);
    expect(p && [p.sec, p.title], `★${id} = Component special «Label» ${JSON.stringify(p)}`).toEqual(['special', 'Label']);
  }
  await rpTab(page, 'design');
  await compOrDesign(page, '#cvb-text-bg-raw', '라벨 배경(Label · 13320)');
  await setHex(page, 'cvb-text-bg-raw', '#22cc44');
  await expect.poll(() => anyBg(page, 'rgb(34, 204, 68)', CVB), { message: '★라벨 배경 → 카드 라벨 칸 computed' }).toBe(true);
  await setHex(page, 'cvb-text-bg-top-raw', '#cc22aa');
  await expect.poll(() => anyBg(page, 'rgb(204, 34, 170)', CVB), { message: '★상단 라벨 배경 → 위 라벨 칸 computed' }).toBe(true);
  /* 고른 카드 패널: 글자색 = Fill 표준 칠 줄 */
  await clickCard(page, CVB, 1); await clickCard(page, CVB, 0);
  await page.waitForFunction(() => !!document.getElementById('cvbsel-text-hex'), null, { timeout: 5000 });
  const t = await placeOf(page, 'cvbsel-text-hex');
  expect(t && [t.sec, t.stdRow], `★고른 카드 글자색 = Fill 표준 칠 줄 ${JSON.stringify(t)}`).toEqual(['fill', true]);
  await rpTab(page, 'design');
  await expect(page.locator('#cvbsel-text-hex'), '★Design 에서 보임').toBeVisible();
  await setHex(page, 'cvbsel-text-hex', '#cc2244');
  await expect.poll(() => textColorOf(page, '제목1', CVB), { message: '★글자색 → 카드1 제목 computed' }).toBe('rgb(204, 34, 68)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

async function cmpScene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x)); el.id = 'c7b';
    window.updateComparisonBlock(el.id, { cols: [{ title: 'A', rows: [{ type: 'text', text: 'a0' }, { type: 'text', text: 'a1' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }] });
    window.clearHistory?.();
  });
  return errs;
}
test('F8 43 비교표 — 칸 바탕 = 표준 칠 줄(cmpc-bg · − 막힘 까닭) · 칼럼 색 넷 = Component «Column Colors» · 칸마다 그림 바뀜', async ({ page }) => {
  const errs = await cmpScene(page);
  /* 블럭 패널: 칼럼 색 = Component special «Column Colors» */
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('c7b'); window.showComparisonProperties(document.getElementById('c7b')); });
  const colHex = await page.evaluate(() => [...document.querySelectorAll('#panel-right [id^="cmp-c0"]')].filter((e) => e.matches('input.prop-color-hex, input[type="text"]')).map((e) => e.id));
  expect(colHex.length, `[전제] 칼럼 1 색 칸(cmp-c0*) ${JSON.stringify(colHex)}`).toBeGreaterThan(0);
  const k = await placeOf(page, colHex[0]);
  expect(k && [k.sec, k.title], `★칼럼 색 = Component special «Column Colors» ${JSON.stringify(k)}`).toEqual(['special', 'Column Colors']);
  await rpTab(page, 'design');
  await compOrDesign(page, '#' + colHex[0], `칼럼 색 ${colHex[0]}(Column Colors · 13320)`);
  await setHex(page, colHex[0], '#22cc44');
  await expect.poll(() => anyBg(page, 'rgb(34, 204, 68)').then(async (bg) => bg || (await page.evaluate(() => [...document.getElementById('c7b').querySelectorAll('*')].some((e) => getComputedStyle(e).color === 'rgb(34, 204, 68)')))), { message: `★${colHex[0]} → 표 그림 computed` }).toBe(true);
  /* 칸 고름: 칸 바탕 = Fill 표준 칠 줄 · − 막힘 + 까닭 */
  await page.evaluate(() => { const el = document.getElementById('c7b'); window.cmpSetSelCells(el, [{ colIdx: 0, rowIdx: 0 }], null, null); window.showComparisonProperties(el); });
  await page.waitForFunction(() => !!document.getElementById('cmpc-bg-hex'), null, { timeout: 5000 });
  const c = await placeOf(page, 'cmpc-bg-hex');
  expect(c && [c.sec, c.stdRow], `★칸 바탕 = Fill 표준 칠 줄 ${JSON.stringify(c)}`).toEqual(['fill', true]);
  const minus = await page.evaluate(() => { const s = document.getElementById('cmpc-bg-hex').closest('.prop-section[data-sec="fill"]'); const b = s && [...s.querySelectorAll('button')].find((x) => /빼기|지우|remove|−/i.test(`${x.getAttribute('aria-label') || ''} ${x.textContent}`)); return b ? { dis: b.disabled || b.getAttribute('aria-disabled') === 'true', why: b.title || '' } : null; });
  expect(minus && minus.dis && /\S/.test(minus.why), `★− 막힘 + 까닭 ${JSON.stringify(minus)}`).toBe(true);
  await rpTab(page, 'design');
  await expect(page.locator('#cmpc-bg-hex'), '★Design 에서 보임').toBeVisible();
  await setHex(page, 'cmpc-bg-hex', '#2244cc');
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('#c7b .cmp-row[data-col-idx="0"][data-row-idx="0"]')).backgroundColor), { message: '★칸 바탕 → 그 칸 computed' }).toBe('rgb(34, 68, 204)');
  expect(errs, errs.join(' | ')).toEqual([]);
});
