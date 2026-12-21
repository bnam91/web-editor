/* p6-cond-fields.dom.spec.js — ⑥ 조건부 칸 셋(b5e41a6f8 · 다른 손 시험): 조건 밖 = 흐림+까닭+값 안 받음 · 조건 안 = 산 칸(칠함 · ⌘Z 한 걸음)
 *   F1 인포카드 «강조»   — 가격·리뷰 꼴에서만 산다(그 밖 = «가격·리뷰 꼴에서만 써요»)
 *   F2 카드 «상단 라벨 배경» — 라벨 «위+아래»(labelPos both)에서만 산다(그 밖 = «라벨이 위·아래일 때만 써요»)
 *   F3 카드 «설명 색»    — 설명 요소(.cvb-card-desc)가 있는 카드에서만 산다(그 밖 = «설명이 있는 카드에서만 써요»)
 *   빨강 기대: deb9168d6(고치기 전) = 조건 밖 시험 셋 빨강(칸이 산 채 aria-disabled 없음) · 조건 안 셋은 초록.
 *   ⛔고정 시간 대기 없음 — 조건 대기만(locator 자동 대기 · expect.poll).
 *   실행: npx playwright test --config=tests/dom/playwright.dom.config.js p6-cond-fields */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#cvb-desc-color-hex": 'component', "#cvb-text-bg-top-raw": 'component', "#ifc-accent-hex": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강

const ACC_WHY = '가격·리뷰 꼴에서만 써요';
const TOP_WHY = 'Only when the label is above or below';   // ★기대 바뀜(s0pos b821793ff · 심플카드 까닭 영어 · 지디 · 단언 수 같음)
const DESC_WHY = 'Only for cards with a description';   // ★기대 바뀜(s0pos b821793ff · 심플카드 까닭 영어 · 지디 · 단언 수 같음)
const RED = 'rgb(255, 0, 0)';
const SEC = `<div class="section-block" id="sCF" data-section="1" data-name="sCF"><div class="section-hitzone"></div><div class="section-inner" id="innerCF">
  <div id="slotCF"></div></div></div>`;

async function infoScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addInfoCardBlock();
    const b = [...document.querySelectorAll('#canvas .infocard-block')].pop(); b.id = 'cfB';
    window.deselectAll(); window.selectBlock('cfB'); window.showInfoCardProperties(b); window.clearHistory?.();   // 고름 = 사람 클릭 꼴 — 안 고르면 ⌘Z 복원(history.js restoreSnapshot → deselectAll · _restoreSelection 고름 없음)이 패널을 페이지로 바꿔 #ifc-variant 가 사라진다(F1b 둘째 꼴 30s · f4)
  });
  return errs;
}
async function cardScene(page, opts = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(([sec, o]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple', ...o });
    made.block.id = 'cfB';
    document.getElementById('slotCF').replaceWith(made.row);
    window.rebindAll?.(); window.deselectAll?.();
    window.renderCanvas(made.block);
    window.showSimpleCardProperties(made.block); window.clearHistory?.();
  }, [SEC, opts]);
  await page.waitForFunction(() => !!document.getElementById('cvb-desc-color-hex'));
  return errs;
}

const tip = (page) => page.evaluate(() => window.getHistoryTip());
/* 칸 상태 — 입력 · 칸(.prop-color-field) · 감싸개(줄) 세 곳 */
const state = (page, hexSel) => page.evaluate((s) => {   // dis(disabled 속성)는 안 잼 — 집 규칙 = aria-disabled
  const h = document.querySelector(s), f = h.closest('.prop-color-field'), w = f.parentElement.closest('.prop-row, .prop-color-row');
  return { dis: h.disabled, aria: h.getAttribute('aria-disabled'), fTitle: f.title, wTitle: w.title };
}, hexSel);
/* 값 넣기 시도 — 진짜 누름(흐린 칸에 force) + 입력·바뀜 사건 직접(가드 길까지) */
async function poke(page, hexSel, val) {
  await rpTabFor(page, hexSel, RPTF_TAB[hexSel]);
  const hex = page.locator(hexSel);
  await hex.click({ force: true });
  await page.locator(hexSel).locator('xpath=ancestor::div[contains(@class,"prop-color-field")]//div[contains(@class,"prop-color-swatch")]').click({ force: true });
  await page.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [hexSel, val]);
}
/* 산 칸에 값 쓰고 Enter(= 확정) → 칠함 → ⌘Z 한 번 = 한 칸 아래 · 처음 모습 */
async function liveEdit(page, hexSel, val, read) {
  await rpTabFor(page, hexSel, RPTF_TAB[hexSel]);
  const hex = page.locator(hexSel);
  await expect(hex).toBeEnabled();
  const before = await read(page), t0 = await tip(page);
  await hex.fill(val); await hex.press('Enter');
  await expect.poll(() => read(page), { message: '값 쓰면 캔버스가 칠해진다' }).toBe(RED);
  const t1 = await tip(page);
  expect(t1.pos - t0.pos, '확정 = 이력 한 칸').toBe(1);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => read(page), { message: '⌘Z 한 번 = 처음 칠' }).toBe(before);
  const t2 = await tip(page);
  expect([t2.pos - t1.pos, t2.len - t1.len], '⌘Z = 한 칸 아래 · 칸 수 그대로').toEqual([-1, 0]);
}
const expectLive = async (page, hexSel) => expect(await state(page, hexSel), '조건 안 = 산 칸').toMatchObject({ aria: null, fTitle: '' });
async function expectDim(page, hexSel, why) {
  await rpTabFor(page, hexSel, RPTF_TAB[hexSel]);
  expect(await state(page, hexSel), '조건 밖 = 흐림+까닭').toMatchObject({ aria: 'true', fTitle: why, wTitle: why });
}

const accRead = (page) => page.evaluate(() => { const b = document.getElementById('cfB'); const e = b.querySelector('.ifc-discount') || b.querySelector('.ifc-stars span'); return e ? getComputedStyle(e).color : 'none'; });
const topRead = (page) => page.evaluate(() => [...document.querySelectorAll('#cfB .cvb-card-title')].map((e) => getComputedStyle(e.parentElement).backgroundColor).join('|'));
const descRead = (page) => page.evaluate(() => { const e = document.querySelector('#cfB .cvb-card-desc'); return e ? getComputedStyle(e).color : 'none'; });
const ds = (page, k) => page.evaluate((k) => document.getElementById('cfB').dataset[k] ?? null, k);

const ACC = '#ifc-accent-hex', TOP = '#cvb-text-bg-top-raw', DESC = '#cvb-desc-color-hex';

test('F1a 인포카드 강조 — 스탯 꼴(조건 밖) = 흐림+까닭 · 눌러도 값 0 · 이력 0', async ({ page }) => {
  const errs = await infoScene(page);
  await expectDim(page, ACC, ACC_WHY);
  const [c0, a0, t0] = [await accRead(page), await ds(page, 'accentColor'), await tip(page)];
  await poke(page, ACC, 'FF0000');
  expect([await accRead(page), await ds(page, 'accentColor'), await tip(page)], '값·칠·이력 무변').toEqual([c0, a0, t0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F1b 인포카드 강조 — 가격·리뷰 꼴(조건 안) = 산 칸 · 칠함 · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await infoScene(page);
  for (const v of ['price', 'review']) {
    /* 꼴마다 «지금 블럭의» 패널이 그려졌는지(#ifc-variant 값 = 블럭 꼴) 기다린 뒤 탭 — 앞 꼴 ⌘Z 뒤 패널 다시 그림 · 고정 sleep 0 */
    await page.waitForFunction(() => { const s = document.getElementById('ifc-variant'), b = document.getElementById('cfB'); return !!s && !!b && s.value === (b.dataset.variant || s.value); });
    await rpTabFor(page, '#ifc-variant', 'component');
    await page.selectOption('#ifc-variant', v);
    await page.waitForFunction((v) => document.getElementById('ifc-variant')?.value === v, v);   // change → updateInfoCardBlock → 패널 다시 그림(prop-infocard.js:88) 뒤 새 select
    await expect(page.locator(ACC), `${v} 꼴 = 강조 칸 산다`).toBeEnabled();
    await expect.poll(() => ds(page, 'variant')).toBe(v);
    await rpTabFor(page, ACC, RPTF_TAB[ACC]);
    await expectLive(page, ACC);
    await liveEdit(page, ACC, 'FF0000', accRead);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2a 카드 상단 라벨 배경 — 라벨 아래(조건 밖) = 흐림+까닭 · 눌러도 값 0 · 이력 0', async ({ page }) => {
  const errs = await cardScene(page);
  expect(await ds(page, 'labelPos'), '[전제] 라벨 위+아래 아님').not.toBe('both');
  await expectDim(page, TOP, TOP_WHY);
  await rpTabFor(page, '#cvb-text-bg-top-clear', 'component');
  await expect(page.locator('#cvb-text-bg-top-clear'), '✕ 도 흐림(aria-disabled · 까닭)').toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#cvb-text-bg-top-clear')).toHaveAttribute('title', TOP_WHY);
  await page.evaluate(() => { const b = document.getElementById('cfB'); b.dataset.textBgTop = '#00ff00'; window.renderCanvas(b); window.showSimpleCardProperties(b); window.clearHistory?.(); });
  await rpTabFor(page, '#cvb-text-bg-top-clear', 'component');
  const [k0, kt0] = [await topRead(page), await tip(page)];
  await page.locator('#cvb-text-bg-top-clear').click({ force: true });
  expect([await ds(page, 'textBgTop'), await topRead(page), await tip(page)], '✕ 눌러도 무변').toEqual(['#00ff00', k0, kt0]);
  await page.evaluate(() => { const b = document.getElementById('cfB'); delete b.dataset.textBgTop; window.renderCanvas(b); window.showSimpleCardProperties(b); window.clearHistory?.(); });
  await expectDim(page, TOP, TOP_WHY);
  const [c0, t0] = [await topRead(page), await tip(page)];
  await poke(page, TOP, '#ff0000');
  expect([await ds(page, 'textBgTop'), await topRead(page), await tip(page)], '값·칠·이력 무변').toEqual([null, c0, t0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2b 카드 상단 라벨 배경 — 라벨 위+아래(조건 안) = 산 칸 · 칠함 · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await cardScene(page);
  await rpTabFor(page, '#cvb-label-pos-group [data-pos="both"]', 'design');
  await page.locator('#cvb-label-pos-group [data-pos="both"]').click();
  await expect.poll(() => ds(page, 'labelPos')).toBe('both');
  await rpTabFor(page, TOP, RPTF_TAB[TOP]);
  await expect(page.locator(TOP), '위+아래 = 상단 라벨 배경 산다').toBeEnabled();
  await expectLive(page, TOP);
  await liveEdit(page, TOP, '#ff0000', async (p) => (await topRead(p)).includes(RED) ? RED : await topRead(p));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3a 카드 설명 색 — 설명 없는 카드(조건 밖) = 흐림+까닭 · 눌러도 값 0 · 이력 0', async ({ page }) => {
  const errs = await cardScene(page, { cards: [{ title: '제목', desc: '' }] });
  expect(await descRead(page), '[전제] 설명 요소 없음').toBe('none');
  await expectDim(page, DESC, DESC_WHY);
  const [d0, t0] = [await ds(page, 'descColor'), await tip(page)];
  await poke(page, DESC, 'FF0000');
  expect([await ds(page, 'descColor'), await tip(page)], '값·이력 무변').toEqual([d0, t0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3b 카드 설명 색 — 설명 있는 옛 저장 카드(조건 안) = 산 칸 · 칠함 · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await cardScene(page, { cards: [{ title: '제목', desc: '옛 설명', imgSrc: '', cellBg: '' }] });
  expect(await descRead(page), '[전제] 설명 요소 있음').not.toBe('none');
  await rpTabFor(page, DESC, RPTF_TAB[DESC]);
  await expectLive(page, DESC);
  await liveEdit(page, DESC, 'FF0000', descRead);
  expect(errs, errs.join(' | ')).toEqual([]);
});
