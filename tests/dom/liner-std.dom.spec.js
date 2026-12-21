/* liner-std — 라이너(곡선 텍스트) Curve 절 표준 꼴(탑 261127 · 미카사 18판 곁)
 *   L1 슬라이더 = Radius 하나(현빈 13540 ③) · 넷 칸(lnr-fontsize·-curvature·-letterspacing·-startangle) = 숫자 칸(표준 블럭 슬롯 숫자 · 라벨 끌기 손잡이) · -outline-width = Curve 밖(Stroke · 13540 ②) · 옛 «-val» 글 0
 *   L2 프리셋 다섯 판 모두 — 보이는 라벨(.prop-label · .ui-check-label)·프리셋 select 글이 칸 폭 안(잘림 0)
 *   L3 숫자 칸 입력 = 옛 슬라이더와 같은 길(dataset.liner 키 그대로 · change = ⌘Z 한 칸)
 * 바탕(refs/tp-srv/std128-h e72248414) = L1·L2 빨강 기대 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const IDS = ['lnr-fontsize', 'lnr-curvature', 'lnr-letterspacing', 'lnr-startangle', 'lnr-outline-width'];
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window.addLinerBlock('arc-up');
    const blk = sec.querySelector('.liner-block'); blk.id = 'lnS'; window.applyLiner(blk); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  const xy = await page.evaluate(() => { const e = document.getElementById('lnS'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 10]; });
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.evaluate(() => { if (!document.getElementById('lnr-preset')) window.showTextProperties?.(document.getElementById('lnS')); });
  await page.waitForFunction(() => !!document.getElementById('lnr-preset'), null, { timeout: 5000 });
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — Curve 칸(special) = Component 탭 · L1~L3 다 이 장면
  return errs;
}
/* 잘림 = 라벨 scrollWidth > clientWidth · select 는 고른 글 폭(캔버스 measureText) > 글 칸 폭(안 여백·화살표 14 뺌) */
const cut = (page) => page.evaluate(() => {
  const ctx = document.createElement('canvas').getContext('2d');
  const sel = [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"] select')]   /* ★기대 바뀜(13 앱 반영 · Preset 이 Curve → 새 절 Liner · 두 special 절 다 잼 · 빈 단언 막음) */.filter((e) => e.offsetParent).filter((e) => {
    const cs = getComputedStyle(e); ctx.font = `${cs.fontSize} ${cs.fontFamily}`;
    return ctx.measureText(e.selectedOptions[0]?.textContent.trim() || '').width > e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 14; });
  return [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"] .prop-label, #panel-right .prop-section[data-sec="special"] .ui-check-label')]
    .filter((e) => e.offsetParent && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 0.5).concat(sel)
    .map((e) => (e.tagName === 'SELECT' ? e.selectedOptions[0].textContent : e.textContent).trim()); });

test('L1 Curve 슬라이더 = Radius 하나(③) · 넷 칸 = 숫자 칸 + 끌기 손잡이 · 외곽선 굵기 Curve 밖(②) · -val 글 0', async ({ page }) => {
  const errs = await scene(page);
  /* ★기대 바뀜(c8b · 현빈 13540 ②③):
   *   ③ Curve Radius = 공용 슬라이더 → Curve 절 range 0 → 1(그 하나 = radius)
   *   ② 외곽선 굵기(lnr-outline-width) = Curve 를 떠나 Stroke 절 → Curve 다섯 칸 → 넷(숫자 칸·끌기 손잡이 단언은 넷에 그대로) · Curve 안 lnr-outline-width(-scrub) 0 으로 따로 잼
   *   -val 글 0 = 다섯 id 그대로 잼(뺀 단언 0) */
  const CURVE = IDS.filter((id) => id !== 'lnr-outline-width');
  const r = await page.evaluate(([ids, curve]) => ({
    range: [...document.querySelectorAll('#liner-controls-section input[type="range"]')].map((e) => /radius/.test(e.id)),
    kinds: curve.map((id) => document.getElementById(id)?.type ?? null),
    scrub: curve.map((id) => !!document.getElementById(`${id}-scrub`)),
    val: ids.filter((id) => document.getElementById(`${id}-val`)),
    outlineInCurve: !!document.querySelector('#liner-controls-section #lnr-outline-width, #liner-controls-section #lnr-outline-width-scrub'),
  }), [IDS, CURVE]);
  expect(r).toEqual({ range: [true], kinds: CURVE.map(() => 'number'), scrub: CURVE.map(() => true), val: [], outlineInCurve: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L2 프리셋 다섯 판 — 보이는 라벨 잘림 0', async ({ page }) => {
  await scene(page);
  const all = {};
  for (const pv of ['round', 'arc-up', 'arc-down', 'wave', 'circle']) {
    await page.selectOption('#lnr-preset', pv); await raf(page);
    const c = await cut(page); if (c.length) all[pv] = c;
  }
  expect(all, '잘린 라벨(프리셋 → 글)').toEqual({});
});

test('L3 숫자 칸 입력 — dataset.liner 키 그대로 · change = ⌘Z 한 칸', async ({ page }) => {
  const errs = await scene(page);
  const set = (id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
  const ds = () => page.evaluate(() => JSON.parse(document.getElementById('lnS').dataset.liner));
  await page.selectOption('#lnr-preset', 'wave'); await raf(page);
  await set('lnr-letterspacing', 3); await set('lnr-startangle', 90); await set('lnr-outline-width', 2); await set('lnr-curvature', 60);
  const d = await ds();
  expect([d.letterSpacing, d.startAngle, d.strokeWidth, d.curvature]).toEqual([3, 90, 2, 60]);
  await set('lnr-fontsize', 40);
  expect(await page.evaluate(() => document.querySelector('#lnS .tb-liner').style.fontSize)).toBe('40px');
  await page.evaluate(() => window.undo?.()); await raf(page);
  expect(await page.evaluate(() => document.querySelector('#lnS .tb-liner').style.fontSize), '⌘Z 한 칸 = 글자크기만 되돌림').not.toBe('40px');
  expect((await ds()).curvature, '곡률은 그대로').toBe(60);
  expect(errs, errs.join(' | ')).toEqual([]);
});
