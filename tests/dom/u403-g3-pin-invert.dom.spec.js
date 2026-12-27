/* u403-g3-pin-invert — U403 G3 📌 뒤집기(#txt-ratio · 시험 손 · 앱 코드 손 0)
 * 앱 = js/dstd/apply.js invert 고리(X.invert → data-std-invert · 📌 · title 두 뜻 · .active = aria-pressed≠true) + bridge/text.js PIN_FROM_HUG(['dimensions:end'] → layout '{p}-ratio')
 *   aria-pressed·aria-label = 앱 값(Hug) 그대로 = _layout-section.js _layOwnChain(prop-text-template.js end: { id:'txt-ratio', on: data-hug, title }) · 클릭 = prop-text-wireup-position.js #txt-ratio(data-hug 켬/끔 → showTextProperties 다시)
 * 기대 글 = 돌 때 앱 소스에서 읽음(📌·두 뜻 title·Hug 라벨·옛 사슬 아이콘 path) · 색 = 하드코딩 0(같은 자리 복제 단추 «안 눌림/눌림» 계산 배경과 비교)
 * 블럭 = 01·04(check-census STATES · _u403-S3 openBlock) · 양성 = bootApp overlay 로 bridge/text.js 의 invert 열쇠만 걷음 → 같은 단언 빨(test.fail) */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const grab = (f, re, what) => { const m = src(f).match(re); if (!m) throw new Error(`${f} ${what} 못 읽음`); return m[1]; };
const APPLY = 'js/dstd/apply.js', BRIDGE = '/js/dstd/bridge/text.js';
const PIN = grab(APPLY, /stdInvert = '';\s*n\.textContent = '([^']+)'/, 'invert 그림');   // apply.js:166
const TITLE_INV = grab(APPLY, /stdInvert = '';[^\n]*?n\.title = '([^']+)'/, 'invert title');   // apply.js:166
const HUG = grab('js/props/prop-text-template.js', /end: \{ id: 'txt-ratio'[^}]*title: '([^']+)'/, 'Hug 라벨');   // prop-text-template.js:196
const CHAIN_D = grab('js/props/_layout-section.js', /const LAY_CHAIN_ICON = _layIcon\('<path d="([^"]+)"/, '사슬 아이콘');   // _layout-section.js:15
const INV_ENTRY = ', invert: PIN_FROM_HUG }';   // bridge/text.js:42
const BLOCKS = ['01', '04'];

test.use({ viewport: { width: 1600, height: 1400 } });

/* 잼(단언 0) — Design 탭 #txt-ratio 사실 + 복제 단추 두 개(안 눌림 = .active 뺌·aria-pressed false / 눌림 = .active 붙임)의 계산 배경 */
async function measure(page) {
  await page.mouse.move(2, 2);   // hover 칠 빼기
  await page.waitForFunction(() => { const b = document.querySelector('#panel-right #txt-ratio'); return !b || b.getAnimations().length === 0; }, null, { timeout: 5000 });   /* 배경 transition 끝 = 도는 애니 0(고정 대기 0 · W3 래칫 1307 지킴) */
  return page.evaluate(() => {
    const b = document.querySelector('#panel-right #txt-ratio');
    if (!b) return { has: false };
    const bg = (e) => getComputedStyle(e).backgroundColor;
    const ref = (active) => { const c = b.cloneNode(true); c.removeAttribute('id'); c.classList.toggle('active', active); c.setAttribute('aria-pressed', 'false'); b.after(c); const v = bg(c); c.remove(); return v; };
    const tb = window.__u3T;
    return {
      has: true, vis: b.getClientRects().length > 0, inStd: !!b.closest('.prop-std'),
      inv: 'stdInvert' in b.dataset, active: b.classList.contains('active'),
      pressed: b.getAttribute('aria-pressed'), label: b.getAttribute('aria-label'), title: b.getAttribute('title'),
      text: b.textContent.trim(), svgD: b.querySelector('svg path')?.getAttribute('d') || null,
      bg: bg(b), bgOff: ref(false), bgOn: ref(true),
      hug: tb?.dataset?.hug ?? null,
    };
  });
}

/* 장면 — 블럭 열고 Hug 켬(앱 키 data-hug='true') → 앱 제 길 showTextProperties 로 다시 그림 → Design 탭 */
async function sceneHugOn(page, n) {
  await openBlock(page, n);
  await page.evaluate(() => { window.__u3T.dataset.hug = 'true'; window.showTextProperties(window.__u3T); });
  const tb = await tab(page, 'design');
  return { tb, ...(await measure(page)) };
}

function checkOn(r) {
  const J = JSON.stringify(r);
  expect.soft(r.tb, `Design 탭 · 기대 true|notabs · ${J}`).toBeTruthy();
  expect.soft([r.has, r.vis, r.inStd], `#txt-ratio 있음·보임·표준 절 안 · 기대 [true,true,true] · ${J}`).toEqual([true, true, true]);
  expect.soft(r.hug, `[전제] 앱 data-hug · 기대 'true' · ${J}`).toBe('true');
  expect.soft(r.text, `그림 · 기대 ${PIN} · 실제 ${r.text}`).toBe(PIN);
  expect.soft(r.inv, `data-std-invert · 기대 true · ${J}`).toBe(true);
  expect.soft(r.active, `.active(Hug 켬 = 안 눌림 꼴) · 기대 false · ${J}`).toBe(false);
  expect.soft(r.bgOn !== r.bgOff, `[자] 눌림/안 눌림 복제 배경이 달라야 잴 수 있음 · ${r.bgOn} vs ${r.bgOff}`).toBe(true);
  expect.soft(r.bg, `배경 = 안 눌림 꼴 · 기대 ${r.bgOff} · 실제 ${r.bg}`).toBe(r.bgOff);
  expect.soft(r.pressed, `aria-pressed = 앱 Hug 값 · 기대 'true' · ${J}`).toBe('true');
  expect.soft(r.label, `aria-label · 기대 ${HUG} · 실제 ${r.label}`).toBe(HUG);
  expect.soft(r.title, `title 두 뜻 · 기대 ${TITLE_INV} · 실제 ${r.title}`).toBe(TITLE_INV);
  expect.soft(r.title, `title 에 Hug 라벨 · 기대 «${HUG}» 포함`).toContain(HUG);
}

for (const n of BLOCKS) {
  test(`G3 ${n} — Hug 켬: 📌 · data-std-invert · 안 눌림 꼴 · aria 앱 값 → 클릭 = Hug 끔: 눌림 꼴 · 뒤집기 유지`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await boot(page);
    const r1 = await sceneHugOn(page, n);
    checkOn(r1);
    await page.locator('#panel-right #txt-ratio').click();   // 앱 배선 = data-hug 지움 → showTextProperties 다시
    await page.waitForFunction(() => window.__u3T.dataset.hug === undefined, null, { timeout: 5000 }).catch(() => {});
    const r2 = await measure(page);
    const J = JSON.stringify(r2);
    expect.soft(r2.hug, `클릭 뒤 앱 data-hug · 기대 없음(null) · ${J}`).toBe(null);
    expect.soft([r2.has, r2.inStd], `다시 그린 뒤 #txt-ratio 표준 절 안 · ${J}`).toEqual([true, true]);
    expect.soft(r2.active, `.active(Hug 끔 = 눌림 꼴) · 기대 true · ${J}`).toBe(true);
    expect.soft(r2.bg, `배경 = 눌림 꼴 · 기대 ${r2.bgOn} · 실제 ${r2.bg}`).toBe(r2.bgOn);
    expect.soft(r2.pressed, `aria-pressed · 기대 'false' · ${J}`).toBe('false');
    expect.soft(r2.text, `그림 · 기대 ${PIN} · 실제 ${r2.text}`).toBe(PIN);
    expect.soft(r2.inv, `다시 그린 뒤 data-std-invert · 기대 true · ${J}`).toBe(true);
    expect.soft(r2.label, `aria-label · 기대 ${HUG}`).toBe(HUG);
    expect.soft(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror · 기대 0').toEqual([]);
  });

  test(`G3 ${n} — 깃발 끔: 옛 꼴(사슬 아이콘 · data-std-invert 없음 · .active = Hug)`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await boot(page);
    await page.evaluate(() => { const F = window.dstdApply.FAMILY; for (const k of Object.keys(F)) Object.defineProperty(F, k, { get: () => false, set: () => {}, configurable: true, enumerable: true }); });   // probe v3b 꼴 · openBlock 의 «다 켬» 무시
    const r = await sceneHugOn(page, n);
    const famOn = await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).filter((k) => window.dstdApply.FAMILY[k]));
    const J = JSON.stringify(r);
    expect(famOn, '[전제] 켠 FAMILY 열쇠 0').toEqual([]);
    expect.soft([r.has, r.inStd], `#txt-ratio 있음 · 표준 절 밖 · 기대 [true,false] · ${J}`).toEqual([true, false]);
    expect.soft(r.inv, `data-std-invert · 기대 false · ${J}`).toBe(false);
    expect.soft(r.text.includes(PIN), `${PIN} 없음 · ${J}`).toBe(false);
    expect.soft(r.svgD, `옛 사슬 아이콘 path · 기대 ${CHAIN_D}`).toBe(CHAIN_D);
    expect.soft(r.title, `title = 옛 Hug 라벨 · 기대 ${HUG}`).toBe(HUG);
    expect.soft([r.pressed, r.active], `옛 꼴 Hug 켬 = 눌림 · 기대 ['true', true] · ${J}`).toEqual(['true', true]);
    expect.soft(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror · 기대 0').toEqual([]);
  });
}

test('[양성] bridge/text.js invert 열쇠 걷음 → 01 Hug 켬 단언 빨', async ({ page }) => {
  test.fail();
  test.setTimeout(90000);
  const body = src(BRIDGE.slice(1));
  if (!body.includes(INV_ENTRY)) { console.log(`[양성 전제 깨짐] bridge 에 «${INV_ENTRY}» 없음 → test.fail 빨`); return; }
  const errs = await bootApp(page, { overlay: new Map([[BRIDGE, Buffer.from(body.split(INV_ENTRY).join(' }'))]]) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  const served = await page.evaluate(async (p) => (await (await fetch(p)).text()), BRIDGE);
  const r = await sceneHugOn(page, '01');
  const pe = errs.filter((e) => !/ResizeObserver/.test(e));
  /* 전제가 안 서면 단언 없이 return → test.fail 이 «통과» 빨(헛빨로 초록 막음) */
  const pre = { stripped: !served.includes('invert: PIN_FROM_HUG'), has: r.has, inStd: r.inStd, hug: r.hug, pe: pe.length };
  if (!pre.stripped || !r.has || !r.inStd || r.hug !== 'true' || pe.length) { console.log(`[양성 전제 깨짐 · 무효 → test.fail 빨] ${JSON.stringify(pre)}`); return; }
  console.log(`[양성] invert 걷음 · ${JSON.stringify({ inv: r.inv, text: r.text, active: r.active, title: r.title })}`);
  checkOn(r);
});
