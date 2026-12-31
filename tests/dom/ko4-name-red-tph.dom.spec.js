/* ko4-name-red-tph — 0.9.16 «켬에도 한글» 이름 넷(35 스텝 · 41 인증서 · 67 그라디언트 · 57·58 목업) 켬 영어 빨 시험 · jihye-탑-h(시험 손 · 기대 손 jihye-탑-ial · 판정 f8 · 탑 배정 · 지디 GO · 261231)
 * 기대 = jihye-탑-ial ko4-name-red-expect-ial.md 944ce045(B 안 봄) · 지금 = D 덤프판만(단언 0) — 덤프 뒤 단언 줄(N1~N7·N4t · G1~G4)·끔 고정본 커밋
 * 깃발 = 35·41 dstdApply.FAMILY.card · 67·57·58 FAMILY.asset(기대 «공통») · 켬 = 패널 그리기 전 true · 끔 = false(나머지 부팅 그대로) · 켬 → 끔 → 다시 켬(다시 엶)
 * 57·58 = 목업 한 패널(bridge/asset.js:115 · DOM 가름 없음) → 57 = iphone · 58 = macbook 두 장면으로 잼
 * 덧(지디 판 2): 41 모드·배치·대상(#crt-mode·#crt-preset·#crt-fx-target) · 67 타입(#grad-style) 이 켬에서 «보이는 한글»로 남는지 = 같은 probe 로 덤프
 * 난수 고정 = 카드 T 8eca9379c 꼴(mulberry32 · 씨 0x5eed0916 · addInitScript) · 끔 두 판(r1·r2) = 따로 시험(c62 1369801c2 교훈: 한 page 두 부팅 = 저장 문서 다시 읽음)
 * KO4_MODE=D KO4_OUT=<폴더> */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp } = require('./_root-harness.js');

const MODE = process.env.KO4_MODE || 'T';
const OUT = process.env.KO4_OUT || null;
const HAN = /[ᄀ-ᇿ㄰-㆏가-힯]/;
const RAND_SEED = 0x5eed0916;
/* 장면 = [넣기, 블럭 클래스, 깃발, 잴 칸 id(빨 칸 + 지디 판 2 칸)] */
const SC = {
  '35': ['return window.addStepBlock({})', 'step-block', 'card', ['stb-title-size-number']],
  '41': ['return window.addCertBlock({})', 'cert-block', 'card', ['crt-sheetw-number', 'crt-jitter-number', 'crt-reshuffle', 'crt-mode', 'crt-preset', 'crt-fx-target']],
  '67': ['return window.addGradientBlock({})', 'gradient-block', 'asset', ['grad-dir-row', 'grad-direction', 'grad-style']],
  '57': ["return window.addMockupBlock({ deviceKey: 'iphone' })", 'mockup-block', 'asset', ['mkp-sec-id-input']],
  '58': ["return window.addMockupBlock({ deviceKey: 'macbook' })", 'mockup-block', 'asset', ['mkp-sec-id-input']],
};

async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  await page.addInitScript((seed) => { let a = seed >>> 0;
    Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, RAND_SEED);
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function' && window.dstdApply.FAMILY, null, { timeout: 20000 });
  return errs;
}
const flag = (page, f, v) => page.evaluate(({ f, v }) => { window.dstdApply.FAMILY[f] = v; }, { f, v });
async function make(page, k) {
  const [add, cls] = SC[k];
  const id = await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); window.deselectAll?.();
    await window.addSection(); window.selectSection([...c.querySelectorAll('.section-block')].pop());
    const before = new Set(document.querySelectorAll('#canvas .' + cls));
    await new Function(add)();
    const b = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !before.has(e)); return b ? b.id : null;
  }, { add, cls });
  expect(id, `[전제] ${k} 블럭 지음`).toBeTruthy();
  await page.evaluate(() => window.deselectAll?.());
  return id;
}
const grab = (page, id) => page.evaluate((i) => document.getElementById('panel-right').innerHTML.split(i).join('«ID»'), id);
async function settled(page, id) {
  let a = await grab(page, id);
  await expect.poll(async () => { const b = await grab(page, id); const same = b === a; a = b; return same; }, { message: '[전제] 패널 멎음', intervals: [150, 300, 600, 1000] }).toBe(true);
  return a;
}
async function open(page, id) {
  await page.evaluate(() => { document.querySelector('#panel-right .panel-body')?.insertAdjacentHTML('beforeend', '<i id="tph-stale" hidden></i>'); });
  await page.evaluate((i) => window.openPanelForBlock(document.getElementById(i)), id);
  await expect.poll(() => page.evaluate((i) => document.getElementById('panel-right').innerHTML.includes(i) && !document.getElementById('tph-stale'), id), { message: '[전제] 패널 = 그 블럭 · 다시 그려짐' }).toBe(true);
}
async function tab(page, t) {
  const x = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
  if (!(await x.count())) return false;
  if ((await x.getAttribute('aria-selected')) !== 'true') await x.click();
  await expect(x).toHaveAttribute('aria-selected', 'true');
  return true;
}
/* 잼 = 보이는 글·title·aria 전수 + 칸마다 probe(그 칸 둘레 «보이는 이름»: 가장 가까운 표준 줄 [data-rid] · 옛 .prop-row · 그 안 보이는 제 글(select·option 안 뺌) · 칸 title·aria·글) */
const facts = (page, ids) => page.evaluate((ids) => {
  const P = document.getElementById('panel-right');
  const vis = (e) => e.getClientRects().length > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden';
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const texts = [], attrs = [];
  P.querySelectorAll('*').forEach((e) => { if (!vis(e)) return;
    const t = own(e); if (t && !e.closest('select')) texts.push({ t, tag: e.tagName.toLowerCase(), sec: e.closest('[data-sec]')?.dataset.sec || '', rid: e.closest('[data-rid]')?.dataset.rid || '' });
    if (e.title) attrs.push({ k: 'title', t: e.title });
    const a = e.getAttribute('aria-label'); if (a) attrs.push({ k: 'aria', t: a }); });
  const words = (box) => box ? [...box.querySelectorAll('*')].filter((e) => vis(e) && !e.closest('select') && own(e)).map(own) : null;
  const probe = Object.fromEntries(ids.map((i) => {
    const e = P.querySelector('#' + i);
    if (!e) return [i, { on: false }];
    const std = e.closest('[data-rid]'), row = e.closest('.prop-row');
    return [i, { on: true, vis: vis(e), tag: e.tagName.toLowerCase(), sec: e.closest('[data-sec]')?.dataset.sec || '',
      rid: std?.dataset.rid || '', stdWords: words(std), rowWords: words(row), rowVis: row ? vis(row) : null,
      title: e.title || '', aria: e.getAttribute('aria-label') || '', text: e.tagName === 'BUTTON' ? e.textContent.trim() : '',
      opts: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null }];
  }));
  const secs = [...P.querySelectorAll('.prop-section')].filter(vis).map((s) => ({ sec: s.dataset.sec || '', title: s.querySelector('.prop-sec-title-text')?.textContent.trim() || '' }));
  return { texts, attrs, secs, probe };
}, ids);
const ko = (f) => [...new Set([...f.texts.map((x) => `text|${x.t}`), ...f.attrs.map((x) => `${x.k}|${x.t}`)].filter((s) => HAN.test(s)))];
const dump = (n, o) => { if (!OUT) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n + '.json'), JSON.stringify(o, null, 1)); };
async function readTabs(page, id, ids) {
  const r = {};
  for (const t of ['design', 'component']) { if (!(await tab(page, t))) { r[t] = null; continue; } await settled(page, id); r[t] = await facts(page, ids); }
  if (!r.design && !r.component) { await settled(page, id); r.panel = await facts(page, ids); }
  return r;
}
async function offAll(page) {
  const got = {};
  for (const k of Object.keys(SC)) {
    await flag(page, SC[k][2], false);
    const id = await make(page, k); await open(page, id);
    const h = {}; let any = false;
    for (const t of ['design', 'component']) if (await tab(page, t)) { any = true; h[t] = await settled(page, id); }
    if (!any) h.panel = await settled(page, id);
    got[k] = h;
  }
  return got;
}

if (MODE !== 'D') test.skip('단언 판 = 기대 갈음(지디 판 2) 뒤 커밋', () => {});

for (const k of Object.keys(SC)) {
  test(`ON ${k} 켬(${SC[k][2]}) → 끔 → 다시 켬 — 덤프`, async ({ page }) => {
    test.setTimeout(90000);
    const [, , f, ids] = SC[k];
    const errs = await boot(page);
    await flag(page, f, true);
    const id = await make(page, k);
    await open(page, id); const on1 = await readTabs(page, id, ids);
    await flag(page, f, false); await open(page, id); const off = await readTabs(page, id, ids);
    await flag(page, f, true); await open(page, id); const on2 = await readTabs(page, id, ids);
    dump(`on-${k}`, { id, errs, family: await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), on1, off, on2,
      ko: Object.fromEntries(Object.entries(on1).map(([t, v]) => [t, v && ko(v)])) });
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), `pageerror 0 ${k}`).toEqual([]);
  });
}

for (const r of ['r1', 'r2']) {
  test(`OFF-${r} 끔 — 35·41·67·57·58 패널 HTML 덤프(r1·r2 바이트 같아야 고정본)`, async ({ page }) => {
    test.setTimeout(300000);
    const errs = await boot(page);
    const got = await offAll(page);
    dump(`off-${r}`, got);
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  });
}
