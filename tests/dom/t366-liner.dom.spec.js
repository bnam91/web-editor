/* t366-liner.dom.spec.js — 366 갈래 T 13 라이너 Typography (가)(탑 정함 · 8910 typography_v1.3 typo-liner · id·저장·배선 바뀜 0)
 *   L1 자리: #lnr-fontsize = Component 탭 Curve 절(special · 12777 R14 현빈 12829 «표준에 없는 칸 = Component») · Typography Font 줄 = 표준 굵기 select 하나(보이는 숫자 칸 0) · #lnr-letterspacing = Line Height 옆 LS 열(.prop-lhls-row) · 옛 #lnr-typo-slots 0
 *   L2 배선 그대로: #lnr-fontsize 바꿈 → 미러 font-size · #lnr-letterspacing 바꿈 → dataset.liner.letterSpacing
 *   L4 끌기(현빈 12595 · 수지 id 대조): #lnr-fontsize-scrub = Curve 안(Component 절 · 이 열차 Component 탭 몸 = 빈 틀이라 Design 보기) · #lnr-letterspacing-scrub = Typography 안(Design 탭) · 오른쪽으로 끌면 값 늚
 *   L5 글자크기 숫자 보임(미카사 107 · 1440×900 · Component 탭): #lnr-fontsize 글이 칸 안에 다 들어감(scrollWidth ≤ clientWidth) · 양성대조 = 상자를 줄이면 넘침
 *   L3 못 받는 칸 흐림: B·I(지디 판정 · SVG 안 먹음) · U·S·H·점·글로우 · 줄간격 · 스타일 번호(있으면) = disabled + aria-disabled + title(까닭)
 *   P  실측(판정 재료 · 단언 0): 꾸밈 줄 B·I 누름 → 곡선 글(svg text) font-weight / font-style 이 바뀌나 · 다시 고름 뒤 남나 → 먹으면 보임 · 안 먹으면 흐림
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRectOrNull } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
test.describe.configure({ mode: 'serial' });

async function clickEl(page, expr) {
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const settle = (page) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))))); return a === b && a.length > 0; }, { timeout: 30000 }).toBe(true);
async function pickLiner(page) {
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__lnBefore = new Set(document.querySelectorAll('.liner-block')); window.addLinerBlock('arc-up'); });
  await page.evaluate(() => { window.__ln = [...document.querySelectorAll('.liner-block')].filter((e) => !window.__lnBefore.has(e)).pop(); window.deselectAll?.(); });
  await clickEl(page, 'window.__ln'); await settle(page);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#lnr-fontsize')), { timeout: 20000 }).toBe(true); await settle(page);
}
const tab = async (page, k) => { await clickEl(page, `document.querySelector('#panel-right [data-rp-tab="${k}"]')`); await settle(page); };   // 12777 R14 — 글자크기 = Curve(Component 절 · special) · 탭 몸 아직 빈 틀이라 Design 보기에서 보임(탐침 261207: component 탭 = Curve rects 0)
const svgFont = (page) => page.evaluate(() => { const t = window.__ln.querySelector('svg text, svg textPath'); const cs = t && getComputedStyle(t); return cs ? [cs.fontWeight, cs.fontStyle] : null; });

test('L1·L2·L3 라이너 Typography — 자리 · 배선 · 흐림', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  await pickLiner(page);
  const r = await page.evaluate(() => {
    const ty = document.querySelector('#panel-right .prop-section[data-sec="typography"]');
    const fs = document.querySelector('#lnr-fontsize'), ls = document.querySelector('#lnr-letterspacing');
    const dim = (e) => !!(e && e.disabled && e.getAttribute('aria-disabled') === 'true' && e.title);
    const q = (s) => ty && ty.querySelector(s);
    return { slots: !!document.querySelector('#lnr-typo-slots'),
      /* ★기대 갈음(지디 261227 16 갈래 (가) · b14d25e1 · 50c4fdd16): 표준 Typography 몸 = 글자크기 #lnr-fontsize = weight-size 줄(굵기와 같은 줄 · 다른 칸) · 자간 = line-height 줄 · 옛 = 굵기 select 부모 안 · .prop-lhls-row */
      fsRow: !!(fs && ty && ty.contains(fs) && fs.closest('[data-rid="weight-size"]')?.querySelector('select[id$="-font-weight"]')),
      tyNum: (() => { const row = fs && fs.closest('[data-rid="weight-size"]'); return row ? [...row.querySelectorAll('input')].filter((i) => i.getClientRects().length && i.type !== 'hidden').map((i) => i.id).join(',') : '-'; })(),
      lsRow: !!(ls && ty.contains(ls) && ls.closest('[data-rid="line-height"]')),
      dims: ['[id$="-bold-btn"]', '[id$="-italic-btn"]', '[id$="-underline-btn"]', '[id$="-strike-btn"]', '[id$="-highlight-btn"]', '[id$="-dot-btn"]', '[id$="-glow-btn"]', 'input[aria-label="줄간격"]'].map((s) => [s, q(s) ? dim(q(s)) : 'none']) };
  });
  const bad = [];
  if (r.slots) bad.push('L1 옛 #lnr-typo-slots 남음');
  if (!r.fsRow) bad.push('L1 #lnr-fontsize 가 Design Typography Font 줄(굵기 옆) 아님');
  if (r.tyNum !== 'lnr-fontsize') bad.push('L1 Typography Font 줄 보이는 숫자 칸 = #lnr-fontsize 하나 아님 · ' + r.tyNum);   // ★기대 바뀜(V · typo-liner): 옛 «보이는 칸 0» → 굵기 옆 글자크기 하나
  if (!r.lsRow) bad.push('L1 #lnr-letterspacing 가 LS 열 아님');
  r.dims.forEach(([s, v]) => { if (v !== true) bad.push('L3 흐림 아님 ' + s + ' ' + v); });
  /* L2 */
  await page.evaluate(() => { const n = document.querySelector('#lnr-fontsize'); n.value = '40'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  const mf = await page.evaluate(() => window.__ln.querySelector('.tb-liner')?.style.fontSize);
  if (mf !== '40px') bad.push('L2 글자크기 배선 ' + mf);
  await page.evaluate(() => { const n = document.querySelector('#lnr-letterspacing'); n.value = '3'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  const lsv = await page.evaluate(() => JSON.parse(window.__ln.dataset.liner || '{}').letterSpacing);
  if (lsv !== 3) bad.push('L2 자간 배선 ' + lsv);
  /* L4 끌기 */
  for (const [h, n, k, home] of [['#lnr-fontsize-scrub', '#lnr-fontsize', 'design', '.prop-section[data-sec="typography"]'], ['#lnr-letterspacing-scrub', '#lnr-letterspacing', 'design', '.prop-section[data-sec="typography"]']]) {   // ★기대 바뀜(V · typo-liner · bff4d4127): 글자크기 끌기도 Design Typography 안
    /* ★기대 바뀜(차례 5 · pos f41843736 · 12829): 글자크기 끌기 = Curve(special) = Component — Design 숨음 + Component 보이고 눌림 단언 뒤 끌기 · 자간 = Typography(Design) 그대로 */
    await tab(page, k);
    expect(await page.evaluate(([h]) => { const e = document.querySelector(h), ty = document.querySelector('#panel-right .prop-section[data-sec="typography"]'); return !!e && !!ty && ty.contains(e) && e.getClientRects().length > 0 && document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view') !== 'component'; }, [h]), `★${h} — Design 보기 Typography 안에 보임(옛 «Design 숨음» 그물 자리 · typo-liner)`).toBe(true);
    const box = (await page.evaluate(([h, home]) => { const e = document.querySelector(h), ty = document.querySelector('#panel-right ' + home); return !!e && !!ty && ty.contains(e) && !!e.getClientRects().length; }, [h, home])) ? await waitStableRectOrNull(page, h, { center: true }).then((r) => r && [r.cx, r.cy]) : null;   // #39 누름 자리 = waitStableRect(center)
    if (!box) { bad.push(`L4 끌기 손잡이 없음(${home} 안 · ${k} 탭에서 보임) ${h}`); continue; }
    const v0 = await page.evaluate((n) => +document.querySelector(n).value, n);
    await page.mouse.move(box[0], box[1]); await page.mouse.down(); await page.mouse.move(box[0] + 5, box[1], { steps: 5 }); await page.mouse.up();
    const v1 = await page.evaluate((n) => +document.querySelector(n).value, n);
    if (!(v1 > v0)) bad.push(`L4 끌어도 값 그대로 ${n} ${v0} → ${v1}`);
  }
  console.log('[LNR]', JSON.stringify(r), mf, lsv);
  expect(bad, '★366 T 라이너').toEqual([]);
});

test('L5 라이너 글자크기 숫자 보임 — 1440×900 창(미카사 107)', async ({ page }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1440, height: 900 }); await bootApp(page);
  await pickLiner(page);   // Curve = Component 절이지만 이 열차의 Component 탭 몸은 아직 빈 틀(7bc524c4c ②) — 절은 Design 보기에 그려짐
  await tab(page, 'design');   // ★기대 바뀜(V · 지디 261212 · 8910 typography_v1.3 typo-liner · bff4d4127): 글자크기 = Design Typography Font 줄 → 잼은 Design 에서
  await expect(page.locator('#panel-right .prop-section[data-sec="typography"] #lnr-fontsize'), '★라이너 글자크기 = Design Typography 안에 보임').toBeVisible();
  const r = await page.evaluate(() => { const n = document.querySelector('#lnr-fontsize'), box = n.closest('.prop-icon-input');
    const fit = () => n.scrollWidth <= n.clientWidth && n.clientWidth > 0;   // 두 측정 견줌(화면 px 상수 0)
    const ok = fit(), was = box.style.flex; box.style.flex = '0 1 0'; const ctl = fit(); box.style.flex = was;   // 양성대조 — 상자를 0 으로 줄이면 숫자가 넘쳐야
    return { ok, ctl, v: n.value }; });
  console.log('[LNR-W]', JSON.stringify(r));
  expect(r.ctl, '[양성대조] 상자를 줄여도 넘침을 못 잡음 — 자가 죽음').toBe(false);
  expect(r.ok, '★라이너 글자크기 숫자가 칸에 안 들어감(' + r.v + ')').toBe(true);
});

test('P 실측 — 꾸밈 줄 B·I 가 곡선 글에 먹나(판정 재료 · 단언 0)', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  await pickLiner(page);
  const out = { before: await svgFont(page) };
  for (const k of ['bold', 'italic']) {
    const sel = `document.querySelector('#panel-right [id$="-${k}-btn"]')`;
    const has = await page.evaluate((s) => { const b = (0, eval)(s); return b ? { vis: !!b.getClientRects().length, dis: b.disabled } : null; }, sel);
    if (!has || has.dis) { out[k] = { has }; continue; }
    const b0 = await svgFont(page);
    await clickEl(page, sel);
    await expect.poll(() => svgFont(page), { timeout: 3000 }).not.toEqual(b0).catch(() => {});   // 안 먹으면 그대로(판정 재료)
    const after = await svgFont(page);
    await page.evaluate(() => window.deselectAll?.()); await clickEl(page, 'window.__ln'); await settle(page);
    out[k] = { has, after, reselect: await svgFont(page), btnActive: await page.evaluate((s) => (0, eval)(s)?.classList.contains('active'), sel) };
  }
  console.log('[LNR-P] ' + JSON.stringify(out));
});
