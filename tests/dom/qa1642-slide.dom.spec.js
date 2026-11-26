/* qa1642-slide.dom.spec.js — 현빈 QA 1642 ㉑(+①②⑨⑱㉒) «슬라이드 모드 한 꼴» · 현빈 17:13 «예»(탑 전달 · 시안 건너뜀)
 *   근거: «L-4 ‹옛 슬라이더 걷음› ↔ 16:42 ①②⑨ ‹슬라이더 다시› → 17:13 엔드슬롯 토글 예»
 *   꼴: Layout 절 머리 엔드슬롯 슬라이드 단추(텍스트 Position txt-rot-slide 꼴) · 기본 = 숫자칸만(L-4 그대로) · 켜면 W·H·패딩·간격 숫자칸에 슬라이더
 *       · 슬라이더는 그 숫자칸을 움직인다(값·이력 길 = 숫자칸 배선 그대로) · 켬/끔 기억(패널 설정 goditor.laySlideMode · 문서 저장 0)
 *       · 막힌 칸(Hug · disabled · readonly)은 슬라이더 없음 · 부품 하나(_layout-section)가 모든 패널에
 *   장면: ①② 페이지(섹션 간격 · 좌우·상하 패딩) · ⑨ 섹션(좌우 · 아래 패딩) · ⑱ 텍스트(W · 상하 패딩) · ㉒ 갭 블럭 높이
 * 빨강 기대: refs/tp-srv/stk2 9bfc8c903 = 단추 없음 → L1(장면 넷)·L2·L3·L4 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SCENES = {   // 장면을 만드는 몸 = scene() 안(브라우저 쪽) · 여기는 잴 칸만
  page: { ids: ['section-gap-number', 'page-padx-number', 'page-pady-number'] },
  section: { ids: ['sec-padx-number', 'sec-padb-number'] },
  text: { ids: ['txt-width-number', 'txt-pv-number'], none: ['txt-height-number'] },
  gap: { ids: ['gap-number'] },
};

async function scene(page, name) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (name) => {
    try { localStorage.removeItem('goditor.laySlideMode'); } catch (_) {}
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    const S = { page: () => { window.deselectAll?.(); window.showPageProperties(); },
      section: async () => { const s = await window.addSection(); window.deselectAll(); window.selectSection(s); },
      text: async () => { const s = await window.addSection(); window.deselectAll(); window.selectSection(s); window.addTextBlock('body');
        const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.selectBlock(tb.id); window.showTextProperties?.(tb); },
      gap: async () => { const s = await window.addSection(); window.deselectAll(); window.selectSection(s); window.addGapBlock();
        const gb = [...document.querySelectorAll('#canvas .gap-block')].pop(); window.selectBlock?.(gb.id); window.showGapProperties(gb); } };
    await S[name]();
  }, name);
  return errs;
}
const BTN = '#panel-right .prop-sec-group .prop-sec-head .ui-lay-slide';
const sliders = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right input[type="range"][data-lay-for]')].map((s) => {
  const n = document.getElementById(s.dataset.layFor);
  return { for: s.dataset.layFor, same: !!n && s.min === n.min && s.max === n.max && s.value === n.value };
}));

for (const name of Object.keys(SCENES)) {
  test(`L1 ${name} — 머리 슬라이드 단추 · 기본 숫자칸만 · 켜면 그 칸들에 슬라이더(범위·값 = 숫자칸)`, async ({ page }) => {
    const errs = await scene(page, name);
    await expect(page.locator(BTN), '★㉑ Layout 머리 슬라이드 단추').toHaveCount(1);
    await expect(page.locator(BTN)).toHaveAttribute('aria-pressed', 'false');
    expect(await sliders(page), '★기본 = 숫자칸만(L-4)').toEqual([]);
    await page.click(BTN);
    await expect(page.locator(BTN)).toHaveAttribute('aria-pressed', 'true');
    const got = await sliders(page);
    for (const id of SCENES[name].ids) expect(got.find((g) => g.for === id), `★${name} ${id} 슬라이더(범위·값 같음)`).toEqual({ for: id, same: true });
    for (const id of SCENES[name].none || []) expect(got.some((g) => g.for === id), `★막힌 칸 ${id} 에는 슬라이더 없음`).toBe(false);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('L2 슬라이더 = 그 숫자칸을 움직임 · 놓으면 ⌘Z 한 걸음(페이지 섹션 간격)', async ({ page }) => {
  const errs = await scene(page, 'page');
  await page.click(BTN);
  const before = await page.evaluate(() => document.getElementById('canvas').style.gap);
  await page.evaluate(() => {
    const s = document.querySelector('input[type="range"][data-lay-for="section-gap-number"]');
    s.value = '37'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const r = await page.evaluate(() => ({ n: document.getElementById('section-gap-number').value, gap: document.getElementById('canvas').style.gap, st: window.state?.pageSettings?.gap }));
  expect(r, '★슬라이더 → 숫자칸 → 문서').toEqual({ n: '37', gap: '37px', st: 37 });
  await page.evaluate(() => window.undo?.());
  expect(await page.evaluate(() => document.getElementById('canvas').style.gap), '★⌘Z 한 걸음 = 앞 값').toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L3 숫자칸을 치면 슬라이더도 따라감', async ({ page }) => {
  const errs = await scene(page, 'section');
  await page.click(BTN);
  await page.fill('#sec-padx-number', '24');
  await page.press('#sec-padx-number', 'Enter');
  expect(await page.evaluate(() => document.querySelector('input[type="range"][data-lay-for="sec-padx-number"]').value)).toBe('24');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L4 켬/끔 기억 — 패널 다시 열어도 켜짐 · 다시 누르면 슬라이더 걷힘 · 키 지움', async ({ page }) => {
  const errs = await scene(page, 'page');
  await page.click(BTN);
  expect(await page.evaluate(() => localStorage.getItem('goditor.laySlideMode'))).toBe('1');
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  await expect(page.locator(BTN)).toHaveAttribute('aria-pressed', 'true');
  expect((await sliders(page)).length, '★다시 연 패널도 슬라이더').toBeGreaterThan(0);
  await page.click(BTN);
  expect(await sliders(page), '★끄면 걷힘').toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('goditor.laySlideMode'))).toBeNull();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L5 ㉑ 다듬기(탑 시안 32) — W/H 슬라이더 = 그 칸 «바로 밑 같은 폭» · 따로 줄 없음(빈 엔드슬롯 네모 없음) · Hug 칸은 비움 · 끝 슬롯은 숫자칸 줄에 그대로', async ({ page }) => {
  const errs = await scene(page, 'text');
  await page.click(BTN);
  const r = await page.evaluate(() => {
    const R = (e) => e.getBoundingClientRect();
    const s = document.querySelector('input[type="range"][data-lay-for="txt-width-number"]');
    const n = document.getElementById('txt-width-number');
    const box = n.closest('.prop-icon-input') || n;
    const main = n.closest('.ui-s2-main');
    const end = [...main.children].filter((c) => !c.classList.contains('ui-s2-cell'));
    const hCell = document.getElementById('txt-height-number')?.closest('.ui-s2-cell');
    return { sameCell: !!s && s.closest('.ui-s2-cell') === n.closest('.ui-s2-cell'),
      dw: s ? Math.abs(R(s).width - R(box).width) : null, below: s ? R(s).top >= R(box).bottom - 0.5 : null,
      rows: document.querySelectorAll('#panel-right .ui-lay-slide-row').length,
      hEmpty: !!hCell && !hCell.querySelector('input[type="range"]'),
      endOff: end.map((c) => Math.abs(R(c).bottom - R(box).bottom)) };
  });
  expect(r.sameCell, '★W 슬라이더가 Width 칸 안').toBe(true);
  expect(r.dw, '★같은 폭').toBeLessThanOrEqual(0.5);
  expect(r.below, '★숫자칸 바로 밑').toBe(true);
  expect(r.rows, '★따로 슬라이더 줄 없음(빈 엔드슬롯 네모 없음)').toBe(0);
  expect(r.hEmpty, '★Hug 칸은 비움').toBe(true);
  for (const d of r.endOff) expect(d, '★끝 슬롯은 숫자칸 줄에 맞춤').toBeLessThanOrEqual(0.5);
  expect(errs, errs.join(' | ')).toEqual([]);
});
