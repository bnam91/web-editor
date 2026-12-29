/* q2-grid-red-f4.dom.spec.js — Q2 그리드 패널 줄맞춤 빨 시험(짓는 손 f4 · 돌리는 손 다른 손)
 * 기대 = 탑-b 글(T1~T4) + 런타임 잼만 · 바탕 385385938 깃발 켬 = T1~T3 빨 · T4 = 안 바뀜 대조(바탕 잰 꼴 픽스처)
 * 장면 = 깃발 그 판 파일 그대로 · 새 섹션에 블럭 놓고 누름 · Design 탭 · 끔 판 = 하네스 overlay 로 apply.js FAMILY 아홉 false(앱 파일 손 0)
 * T1 29·37 Layout «Grid picker» 머리 왼끝 = «Dimensions» 이름표 왼끝(±1)
 * T2 29 Stroke 끔 = «All cells stroke» 왼끝 = 프리셋 줄 왼끝(±1)
 * T3a 29·37 Appearance Opacity·Corner radius 이름표 아래끝 ≤ 칸 위끝(둘 다) · T3b 두 칸(감싼 칸 상자) 왼끝·오른끝 같음(±1) · T3p 양성 = Opacity 라벨 끌기 값 바뀜
 * T4 28·31·43 Appearance·Layout 상자 잰 꼴 = 바탕 켬 · 끔 패널 html = 바탕 끔(픽스처 fixtures/q2-grid-base-385385938.json · Q2_BASE_WRITE=1 로 바탕에서 한 번 뜸) */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

const FIX = path.join(__dirname, 'fixtures', 'q2-grid-base-385385938.json');
const WRITE = process.env.Q2_BASE_WRITE === '1';
const BLOCKS = { 29: ['addGridBlock()', 'grid-block'], 37: ['addInfographicBlock()', 'grid-block'], 28: ['addFrameBlock()', 'frame-block'], 31: ['addCanvasBlock()', 'canvas-block'], 43: ['addComparisonBlock()', 'comparison-block'] };
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const HELPERS = () => { window.__q2 = {
  vis: (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden',
  own: (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(),
  rect: (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; } }; };

const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function panelSettled(page, msg) {
  await expect.poll(async () => { const a = await panelHTML(page, 1); const b = await panelHTML(page, 2); return a === b && a.length > 0; }, { timeout: 30000, message: msg }).toBe(true);
}
async function scene(page, nn, { off = false } = {}) {
  const [add, cls] = BLOCKS[nn];
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(HELPERS);
  const errs = await bootApp(page, off ? { overlay: offOverlay() } : undefined);
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); });
  await page.evaluate((a) => { window.__before = new Set(document.querySelectorAll('*')); (0, eval)(a); }, add);
  await page.waitForFunction((c) => [...document.querySelectorAll('#canvas .' + c)].some((e) => !window.__before.has(e)), cls);
  await page.evaluate((c) => {
    const t = [...document.querySelectorAll('#canvas .' + c)].find((e) => !window.__before.has(e)); window.__tid = t.id; window.deselectAll?.();
    t.scrollIntoView({ block: 'center' }); const b = t.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 5, clientY: b.top + 5 };
    t.dispatchEvent(new MouseEvent('mousedown', o)); t.dispatchEvent(new MouseEvent('mouseup', o)); t.dispatchEvent(new MouseEvent('click', o));
  }, cls);
  await panelSettled(page, nn + ' 패널이 안 멈춘다');
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await panelSettled(page, nn + ' Design 탭 패널이 안 멈춘다');
  return errs;
}
/* 절 안 보이는 글 하나의 자리 */
const textRect = (page, sec, text) => page.evaluate(([s, x]) => { const { vis, own, rect } = window.__q2;
  const S = document.querySelector(`#panel-right .prop-section[data-sec="${s}"]`); if (!vis(S)) return null;
  const e = [...S.querySelectorAll('*')].find((el) => vis(el) && own(el) === x); return e ? rect(e) : null; }, [sec, text]);
const idRect = (page, id) => page.evaluate((i) => { const { vis, rect } = window.__q2; const e = document.getElementById(i); return vis(e) ? rect(e) : null; }, id);

for (const nn of [29, 37]) test(`T1 ${nn} Layout «Grid picker» 머리 왼끝 = «Dimensions» 이름표 왼끝(±1)`, async ({ page }) => {
  const errs = await scene(page, nn);
  const dim = await textRect(page, 'layout', 'Dimensions'), pick = await textRect(page, 'layout', 'Grid picker');
  expect(dim, '[전제] Layout 절 «Dimensions» 보임').not.toBeNull();
  expect(pick, '[전제] Layout 절 «Grid picker» 보임').not.toBeNull();
  expect(Math.abs(pick.l - dim.l), `★Grid picker 왼끝 ${pick.l} − Dimensions 왼끝 ${dim.l}`).toBeLessThanOrEqual(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 29 Stroke 끔 = «All cells stroke» 왼끝 = 프리셋 줄 왼끝(±1)', async ({ page }) => {
  const errs = await scene(page, 29);
  const r = await page.evaluate(() => { const { vis, own, rect } = window.__q2;
    const S = document.querySelector('#panel-right .prop-section[data-sec="stroke"]'); if (!vis(S)) return null;
    const on = document.getElementById('grd-stroke-on');
    const head = [...S.querySelectorAll('*')].find((e) => vis(e) && own(e) === 'All cells stroke');
    const preset = [...S.querySelectorAll('.prop-type-btn')].filter(vis);
    return { strokeOn: !!on?.checked, head: head && rect(head), presetL: preset.length ? Math.min(...preset.map((b) => rect(b).l)) : null }; });
  expect(r, '[전제] Stroke 절 보임').not.toBeNull();
  expect(r.strokeOn, '[전제] Stroke 끔 상태').toBe(false);
  expect(r.head, '[전제] «All cells stroke» 보임').toBeTruthy();
  expect(r.presetL, '[전제] 프리셋 줄 보임').not.toBeNull();
  expect(Math.abs(r.head.l - r.presetL), `★All cells stroke 왼끝 ${r.head.l} − 프리셋 줄 왼끝 ${r.presetL}`).toBeLessThanOrEqual(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const APP = [['Opacity', 'grd-opacity'], ['Corner radius (px)', 'grd-cellall-radius']];
/* «칸» = 눈에 보이는 칸 상자 = 그 입력을 감싼 칸(.prop-icon-input[data-part=number] 류 · 지디 판 261229) — 안 입력 요소 아님 */
const fieldRect = (page, id) => page.evaluate((i) => { const { vis, rect } = window.__q2; const e = document.getElementById(i); if (!vis(e)) return null;
  const w = e.closest('.prop-icon-input[data-part="number"]') || e.closest('[data-part="number"]'); return vis(w) ? rect(w) : null; }, id);
/* T3 = 단언마다 test() 따로(지디 261229) — T3a 이름표 = 칸 위 · T3b 두 칸 왼끝·오른끝 같음 */
for (const nn of [29, 37]) test(`T3a ${nn} Appearance Opacity·Corner radius 이름표 아래끝 ≤ 칸 위끝(둘 다)`, async ({ page }) => {
  const errs = await scene(page, nn);
  for (const [lab, id] of APP) {
    const l = await textRect(page, 'appearance', lab), f = await fieldRect(page, id);
    expect(l, `[전제] «${lab}» 이름표 보임`).not.toBeNull();
    expect(f, `[전제] #${id} 감싼 칸 보임`).not.toBeNull();
    expect(l.b, `★«${lab}» 이름표 아래끝 ${l.b} ≤ 칸 위끝 ${f.t}`).toBeLessThanOrEqual(f.t);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const nn of [29, 37]) test(`T3b ${nn} Appearance Opacity·Corner radius 두 칸(감싼 칸 상자) 왼끝·오른끝 같음(±1)`, async ({ page }) => {
  const errs = await scene(page, nn);
  const got = [];
  for (const [, id] of APP) { const f = await fieldRect(page, id); expect(f, `[전제] #${id} 감싼 칸 보임`).not.toBeNull(); got.push(f); }
  expect({ l: Math.abs(got[0].l - got[1].l) <= 1, r: Math.abs(got[0].r - got[1].r) <= 1 }, `★두 칸 왼끝 ${got[0].l}/${got[1].l} · 오른끝 ${got[0].r}/${got[1].r}`).toEqual({ l: true, r: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3p 29 Appearance 양성 — Opacity 라벨 끌기(#grd-opacity-scrub · 왼쪽) = 값 바뀜', async ({ page }) => {
  const errs = await scene(page, 29);
  const val = () => page.evaluate(() => document.getElementById('grd-opacity')?.value);
  const before = await val();
  expect(before, '[전제] #grd-opacity 값 있음').toBeTruthy();
  const h = page.locator('#grd-opacity-scrub');
  await expect(h, '[전제] Opacity 끌 손잡이 하나').toHaveCount(1);
  await h.scrollIntoViewIfNeeded();
  const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - 12, b.y + b.height / 2, { steps: 4 }); await page.mouse.up();
  await expect.poll(val, { message: '양성 — 라벨 끌기 뒤 값 바뀜 · 앞 ' + before }).not.toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* T4 잼 — 절 상자 안 보이는 글·칸의 자리(절 왼위 기준) · 끔 패널 html(블럭 id 걷음) */
const boxShape = (page) => page.evaluate(() => { const { vis, own, rect } = window.__q2; const out = {};
  for (const k of ['appearance', 'layout', 'size']) { const S = document.querySelector(`#panel-right .prop-section[data-sec="${k}"]`); if (!vis(S)) continue; const o = rect(S);
    out[k] = { w: o.r - o.l, h: o.b - o.t, items: [...S.querySelectorAll('*')].filter((e) => vis(e) && (own(e) || /^(INPUT|SELECT|BUTTON)$/.test(e.tagName)))
      .map((e) => { const r = rect(e); return `${e.tagName}${e.id ? '#' + e.id : ''}|${own(e)}|${r.l - o.l},${r.t - o.t},${r.r - r.l},${r.b - r.t}`; }) }; }
  return out; });
const offHTML = (page) => page.evaluate(() => { const h = document.getElementById('panel-right').innerHTML; return window.__tid ? h.split(window.__tid).join('{BID}') : h; });
let base = WRITE ? { on: {}, off: {} } : JSON.parse(fs.readFileSync(FIX, 'utf8'));
for (const nn of [28, 31, 43]) {
  test(`T4 ${nn} 켬 Appearance·Layout 상자 잰 꼴 = 바탕 385385938 켬`, async ({ page }) => {
    const errs = await scene(page, nn);
    const got = await boxShape(page);
    expect(Object.keys(got).length, '[전제] Appearance·Layout(또는 Size) 절 보임').toBeGreaterThan(0);
    if (WRITE) { base.on[nn] = got; fs.writeFileSync(FIX, JSON.stringify(base, null, 1)); return; }
    expect(got, '★켬 상자 잰 꼴 = 바탕 그대로').toEqual(base.on[nn]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`T4 ${nn} 끔 패널 html = 바탕 385385938 끔`, async ({ page }) => {
    const errs = await scene(page, nn, { off: true });
    const got = await offHTML(page);
    expect(got.length, '[전제] 끔 패널 그려짐').toBeGreaterThan(0);
    if (WRITE) { base.off[nn] = got; fs.writeFileSync(FIX, JSON.stringify(base, null, 1)); return; }
    expect(got, '★끔 패널 html = 바탕 그대로').toBe(base.off[nn]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
