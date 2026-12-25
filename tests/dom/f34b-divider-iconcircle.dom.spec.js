/* f34b-divider-iconcircle.dom.spec.js — 미카사 34b 고침 시험 손(imac-탑-s0pos · f3 고침 둘 · 지디)
 *   ④ 5f5b090be 33 구분선 — 블럭은 늘 꽉 폭(align-self 로 안 움직임) → 흐름 정렬 l·c·r = 안 선(hr) 자리
 *     D1 선 폭 300(Layout Width) → l·c·r 누름 = 선 x 가 블럭 안쪽(패딩 안) 왼/가운데/오른 ±1 · ⌘Z 한 번 = 앞 자리
 *     D2 블럭·선 둘 다 꽉 폭(선 너비 값 없음) = 정렬 l·c·r 흐림 + 까닭 «선이 꽉 차서 정렬할 자리가 없어요 — 선 폭을 줄이세요»
 *   ③ 9c13ab1b3 20 아이콘원 Fill = 13540 ① 표준 꼴(data-std-form)
 *     I1 칠 있음 = 눈 보임 · − 숨김 · 눈 누름 = 칠 숨김(data-fill-hidden · 원 배경 투명) / 다시 = 보임 · ⌘Z 한 번 = 숨김 앞
 *     I2 빈 원 = 머리 ＋ 만(눈·− 없음)
 *   콘솔 오류 0 · 재는 값 = 레이아웃 px(offset*) — 화면 px 아님(dom-screen-px-census)
 *   빨강 먼저 = 앞 머리(④ a824e4382 · ③ cc1c35911) → 초록 = 고침(5f5b090be · 9c13ab1b3) · F34B=④|③ 로 거름 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const ONLY = process.env.F34B ? process.env.F34B.split(',') : null;
const on = (k) => !ONLY || ONLY.includes(k);
const LINE_FULL_WHY = 'The line is full width, so there is no room to align — make the line narrower';  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'f34b';
    window.deselectAll(); window.selectBlock('f34b'); window.clearHistory?.();
  }, { make, cls });
  await page.locator('#panel-right .prop-block-label').first().waitFor({ state: 'attached' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return errs;
}
const undo = (page) => page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); });

if (on('④')) test.describe('④ 33 구분선 흐름 정렬 = 안 선 자리', () => {
  /* 선(hr) 가로 자리 — 블럭 안쪽(테두리·패딩 안) 기준 왼 틈 · 오른 틈 (레이아웃 px · offset 사슬) */
  const line = (page) => page.evaluate(() => {
    const b = document.getElementById('f34b'), hr = b.querySelector('.dvd-line'), cs = getComputedStyle(b);
    const x = (e) => { let v = 0; for (let n = e; n; n = n.offsetParent) v += n.offsetLeft + (n === e ? 0 : n.clientLeft); return v; };
    const inL = x(b) + b.clientLeft + parseFloat(cs.paddingLeft), inW = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const l = x(hr) - inL;
    return { l: Math.round(l), r: Math.round(inW - l - hr.offsetWidth), w: hr.offsetWidth, inW: Math.round(inW) };
  });
  const btn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();

  test('D1 선 폭 300 → l·c·r = 선 x 안쪽 왼/가운데/오른 ±1 · ⌘Z 한 번', async ({ page }) => {
    const errs = await scene(page, 'addDividerBlock()', 'divider-block');
    const w = page.locator('#dvd-width-number');
    await w.fill('300'); await w.press('Enter');
    await expect.poll(() => line(page).then((s) => s.w), { message: '[전제] 선 폭 300' }).toBe(300);
    expect((await line(page)).inW, '[전제] 안쪽이 선보다 넓다(움직일 틈)').toBeGreaterThan(320);
    for (const [k, ok] of [['r', (s) => Math.abs(s.r) <= 1], ['l', (s) => Math.abs(s.l) <= 1], ['c', (s) => Math.abs(s.l - s.r) <= 2]]) {
      await expect(btn(page, k), `[전제] ${k} 산`).toBeEnabled();
      const before = await line(page);
      await btn(page, k).click();
      await expect.poll(() => line(page).then(ok), { message: `★${k} 누름 = 선이 안쪽 ${k} ±1` }).toBe(true);
      if (k === 'r') {   // ⌘Z 한 번 = 누르기 앞 자리
        await undo(page);
        await expect.poll(() => line(page).then((s) => [s.l, s.r]), { message: '★⌘Z 한 번 = 앞 자리' }).toEqual([before.l, before.r]);
        await btn(page, k).click();
        await expect.poll(() => line(page).then(ok), { message: '★다시 r' }).toBe(true);
      }
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test('D2 블럭·선 꽉 폭 = 정렬 l·c·r 흐림 + 까닭', async ({ page }) => {
    const errs = await scene(page, 'addDividerBlock()', 'divider-block');
    expect(await page.evaluate(() => document.getElementById('f34b').dataset.lineWidth ?? null), '[전제] 선 너비 값 없음 = 꽉 폭').toBe(null);
    const s = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align]')]
      .filter((b) => 'lcr'.includes(b.dataset.floatAlign)).map((b) => [b.dataset.floatAlign, { off: b.disabled, why: b.title }])));
    const dead = { off: true, why: LINE_FULL_WHY };
    expect(s).toEqual({ l: dead, c: dead, r: dead });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
});

if (on('③')) test.describe('③ 20 아이콘원 Fill 표준 꼴', () => {
  const vis = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }, id);
  const paint = (page) => page.evaluate(() => { const b = document.getElementById('f34b'), c = b.querySelector('.icb-circle');
    return { hidden: b.getAttribute('data-fill-hidden') === '1', clear: getComputedStyle(c).backgroundColor === 'rgba(0, 0, 0, 0)' }; });
  /* 칠 있음으로 — 빈 원이면 머리 ＋(앱 길) */
  const ensureFill = async (page) => { if (await vis(page, 'icb-fill-add')) await page.locator('#icb-fill-add').click(); await page.evaluate(() => window.clearHistory?.()); };

  test('I1 칠 있음 = 눈 보임 · − 숨김 · 눈 = 숨김/보임 · ⌘Z 한 번', async ({ page }) => {
    const errs = await scene(page, 'addIconCircleBlock()', 'icon-circle-block');
    await ensureFill(page);
    expect(await paint(page), '[전제] 칠 보임').toEqual({ hidden: false, clear: false });
    expect(await page.evaluate(() => !!document.querySelector('#panel-right .prop-section[data-sec="fill"] .ui-fill[data-std-form]')), '표준 꼴(data-std-form)').toBe(true);
    expect([await vis(page, 'icb-fill-eye'), await vis(page, 'icb-fill-remove')], '★눈 보임 · − 숨김').toEqual([true, false]);
    await page.locator('#icb-fill-eye').click();
    await expect.poll(() => paint(page), { message: '★눈 누름 = 칠 숨김' }).toEqual({ hidden: true, clear: true });
    await page.locator('#icb-fill-eye').click();
    await expect.poll(() => paint(page), { message: '★다시 = 보임' }).toEqual({ hidden: false, clear: false });
    await page.locator('#icb-fill-eye').click();
    await expect.poll(() => paint(page)).toEqual({ hidden: true, clear: true });
    await undo(page);
    await expect.poll(() => paint(page), { message: '★⌘Z 한 번 = 숨김 앞(보임)' }).toEqual({ hidden: false, clear: false });
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test('I2 빈 원 = 머리 ＋ 만', async ({ page }) => {
    const errs = await scene(page, 'addIconCircleBlock()', 'icon-circle-block');
    /* 빈 원 = 앱 끔 값(_paint('transparent') 와 같은 두 자리) */
    await page.evaluate(() => { const b = document.getElementById('f34b'); b.dataset.bgColor = 'transparent'; b.querySelector('.icb-circle').style.backgroundColor = 'transparent'; window.showIconCircleProperties(b); });
    await expect.poll(() => vis(page, 'icb-fill-add'), { message: '[전제] 빈 원 = ＋' }).toBe(true);
    expect([await vis(page, 'icb-fill-eye'), await vis(page, 'icb-fill-remove')], '★눈·− 없음').toEqual([false, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
});
