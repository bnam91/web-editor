/* ko4-name-red-tph — 0.9.16 «켬에도 한글» 이름 넷(35 스텝 · 41 인증서 · 67 그라디언트 · 57·58 목업) 켬 영어 빨 시험 · jihye-탑-h(시험 손 · 기대 손 jihye-탑-ial · 판정 f8 · 탑 배정 · 지디 GO · 261231)
 * 기대 = jihye-탑-ial ko4-name-red-expect-ial.md 944ce045(B 안 봄) · 지금 = D 덤프판만(단언 0) — 덤프 뒤 단언 줄(N1~N7·N4t · G1~G4)·끔 고정본 커밋
 * 깃발 = 35·41 dstdApply.FAMILY.card · 67·57·58 FAMILY.asset(기대 «공통») · 켬 = 패널 그리기 전 true · 끔 = false(나머지 부팅 그대로) · 켬 → 끔 → 다시 켬(다시 엶)
 * 57·58 = 목업 한 패널(bridge/asset.js:115 · DOM 가름 없음) → 57 = iphone · 58 = macbook 두 장면으로 잼
 * 덧(지디 261231 스티커 ②): 59·61·63·64·73·73n(숫자만) 막힌 − 까닭 title · 눈 = FAMILY.sticker · probe 칸 <p>-remove·<p>-eye
 * 덧(지디 판 2): 41 모드·배치·대상(#crt-mode·#crt-preset·#crt-fx-target) · 67 타입(#grad-style) 이 켬에서 «보이는 한글»로 남는지 = 같은 probe 로 덤프
 * 난수 고정 = 카드 T 8eca9379c 꼴(mulberry32 · 씨 0x5eed0916 · addInitScript) · 끔 두 판(r1·r2) = 따로 시험(c62 1369801c2 교훈: 한 page 두 부팅 = 저장 문서 다시 읽음)
 * 기대 갈음 = 탑-ial beb299cb(944ce045 갈음 · 스티커 R1~R6 · 도형 P1~P3 덧 · 빨 17)
 * ★단언 판(A 덤프 ko4-D-out-7c4c0d68d-jh 5005cbdb · 41s ko4-D-out-6c0450e32-jh 68e574cb 뒤): 기대 df40cb3e(N1·N5·N6·N7 → 지킴 G5~G8 · 41 → 41s 스택 · 41s aria·끌기 title N2a·N2b·N3a·N3b 덧 · 빨 18) · 끔 고정본 fixtures/ko4/off-A.json = 41s 덤프 off-r1.json 바이트 그대로(dec2c9db · r1 = r2)
 * KO4_MODE=D KO4_OUT=<폴더> = 덤프만 · 없음 = 단언 판 */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp } = require('./_root-harness.js');

const MODE = process.env.KO4_MODE || 'T';
const OUT = process.env.KO4_OUT || null;
const HAN = /[ᄀ-ᇿ㄰-㆏가-힯]/;
const RAND_SEED = 0x5eed0916;
const crypto = require('crypto');
const DIR = path.join(__dirname, 'fixtures', 'ko4');
const EXP = path.join(DIR, 'ko4-name-red-expect-ial.md'), EXP_MD5 = '8ef245ad';
const OFF = path.join(DIR, 'off-A.json');
/* 기대 줄(ial ef6fc203 표 글자째 · [장면, 탭|star, 칸 id, 잴 것, 켬 기대, 줄, 빨|지킴]) · 자리 = A 켬 덤프에서 그 글이 보인 탭(스티커 − 는 숨은 DOM title)
   잴 것: row = 그 칸 옛 .prop-row 안 보이는 제 글 | std = 그 칸 표준 줄 [data-rid] 안 보이는 제 글 | text = 단추 글 | title | aria | has = 그 탭 보이는 글에 있음 */
const SH = "The fill is the sticker's shape — it can't be removed yet", HL = "Can't remove yet — the highlight would disappear";
const ROWS = [
  ['41s', 'design', 'crt-sheetw-number', 'row', 'Sheet size', 'N2', '빨'],
  ['41s', 'design', 'crt-jitter-number', 'row', 'Scatter', 'N3', '빨'],
  ['41s', 'design', 'crt-sheetw-number', 'aria', 'Sheet size', 'N2a', '빨'],   // 지디 261231 «41s 한글 aria·title 넣음» · 기대 df40cb3e
  ['41s', 'design', 'crt-sheetw-number-scrub', 'title', 'Sheet size · drag to change', 'N2b', '빨'],
  ['41s', 'design', 'crt-jitter-number', 'aria', 'Scatter', 'N3a', '빨'],
  ['41s', 'design', 'crt-jitter-number-scrub', 'title', 'Scatter · drag to change', 'N3b', '빨'],
  ['41s', 'design', 'crt-reshuffle', 'text', 'Reroll', 'N4', '빨'],
  ['41s', 'design', 'crt-reshuffle', 'title', 'Reroll to a different arrangement when Scatter is above 0', 'N4t', '빨'],
  ['61', 'design', 'stk-icon-fill-remove', 'title', "Can't remove yet — the icon would disappear", 'R1', '빨'],
  ['64', 'design', 'stk-hl-fill-remove', 'title', HL, 'R2', '빨'],
  ['63', 'design', 'stk-hlb-fill-remove', 'title', HL, 'R3', '빨'],
  ['59', 'design', 'stk-bg-fill-remove', 'title', SH, 'R4', '빨'],
  ['73', 'design', 'stk-bg-fill-remove', 'title', SH, 'R5', '빨'],
  ['73n', 'design', 'stk-bg-fill-remove', 'title', "Can't remove yet — the number would disappear", 'R6', '빨'],
  ['25', 'design', 'shape-ellipse-colors-reset', 'text', 'Clear circle colors', 'P1', '빨'],
  ['27', 'star', 'shape-star-one-reset', 'text', 'Clear star color', 'P2', '빨'],
  ['27', 'star', 'shape-star-one-done', 'text', 'Finish', 'P3', '빨'],
  ['27', 'star', 'shape-star-one-row', 'title', 'Only star 2 changes color — clear it to follow the block color (Esc to finish)', 'P4', '빨'],   // 고른 별 = enterStarMode(b, 1) → N = 2
  ...['61', '64', '63', '59', '73', '73n'].map((k) => [k, 'design', { 61: 'stk-icon-fill-remove', 64: 'stk-hl-fill-remove', 63: 'stk-hlb-fill-remove' }[k] || 'stk-bg-fill-remove', 'aria', 'Remove fill', 'R 지킴', '지킴']),
  ['25', 'design', null, 'has', 'Circle 1', 'P 지킴', '지킴'], ['25', 'design', null, 'has', 'Circle 2', 'P 지킴', '지킴'], ['27', 'star', null, 'has', 'Star 2', 'P 지킴', '지킴'],
  ['35', 'design', 'stb-title-size-number', 'std', 'Title', 'G5', '지킴'],   // 갈음(지디 270101 · 카탈로그 4dc48b177 title-size labs {35:"Title"} · 옛 A «Title size»)
  ['67', 'design', 'grad-dir-row', 'std', 'Direction', 'G6', '지킴'],
  ['57', 'component', 'mkp-sec-id-input', 'std', 'Section|Import', 'G7', '지킴'],   // 갈음(다리 7762f8488 mkp-sec-id-input:0-1 = mkp-capture-btn 가져오기 · 옛 A «Section»)
  ['58', 'component', 'mkp-sec-id-input', 'std', 'Section|Import', 'G8', '지킴'],   // 갈음(위와 같음)
  ['41', 'component', 'crt-mode', 'std', 'Mode', 'G4', '지킴'], ['41', 'design', 'crt-fx-target', 'std', 'Target', 'G4', '지킴'],
  ['41s', 'component', 'crt-preset', 'std', 'Preset', 'G4', '지킴'], ['67', 'component', 'grad-style', 'std', 'Type', 'G4', '지킴'],   // 67 갈음(카탈로그 4dc48b177 grad-style lab @lbl-style→@lbl-type · 옛 A «Style»)
  ['57', 'component', 'mkp-sec-id-input', 'aria', 'Section ID', 'G2', '지킴'], ['58', 'component', 'mkp-sec-id-input', 'aria', 'Section ID', 'G2', '지킴'],
  ['41s', 'design', null, 'has', 'Sheet height', 'G2', '지킴'], ['41s', 'component', null, 'has', 'Samples', 'G2', '지킴'],
  ['57', 'component', null, 'has', 'Import', 'G2', '지킴'], ['58', 'component', null, 'has', 'Import', 'G2', '지킴'],
];
const measure = (f, id, what, want) => {
  if (what === 'has') return f.texts.some((x) => x.t === want) ? want : `(없음) ${f.texts.map((x) => x.t).join('|')}`;
  const p = f.probe[id]; if (!p || !p.on) return '(칸 없음)';
  if (what === 'row') return (p.rowWords || []).join('|');
  if (what === 'std') return (p.stdWords || []).join('|');
  return p[what];
};
/* 장면 = [넣기, 블럭 클래스, 깃발, 잴 칸 id(빨 칸 + 지디 판 2 칸)] */
const SC = {
  '35': ['return window.addStepBlock({})', 'step-block', 'card', ['stb-title-size-number']],
  '41': ['return window.addCertBlock({})', 'cert-block', 'card', ['crt-sheetw-number', 'crt-jitter-number', 'crt-reshuffle', 'crt-mode', 'crt-preset', 'crt-fx-target']],
  /* ★A 덤프(7c4c0d68d) 뒤 덧: 새 cert 기본 = 격자(cert-block.js:37 현빈 261114) → 스택 칸(N2~N4t · 배치 #crt-preset) 없음 → 스택 장면 41s = addCertBlock({ mode: 'stack' }) · 41(격자)은 모드·대상 잼으로 남김 */
  '41s': ["return window.addCertBlock({ mode: 'stack' })", 'cert-block', 'card', ['crt-sheetw-number', 'crt-jitter-number', 'crt-reshuffle', 'crt-mode', 'crt-preset', 'crt-fx-target', 'crt-sheetw-number-scrub', 'crt-jitter-number-scrub']],   // 끌기 손잡이 #<칸>-scrub title(_layout-section.js:191 · 지디 261231 N2a·N3a)
  '67': ['return window.addGradientBlock({})', 'gradient-block', 'asset', ['grad-dir-row', 'grad-direction', 'grad-style']],
  '57': ["return window.addMockupBlock({ deviceKey: 'iphone' })", 'mockup-block', 'asset', ['mkp-sec-id-input']],
  '58': ["return window.addMockupBlock({ deviceKey: 'macbook' })", 'mockup-block', 'asset', ['mkp-sec-id-input']],
  /* 덧(지디 261231 ② · 대성 낱말) 스티커 막힌 − 까닭(prop-sticker.js:281·307·334·350) · 눈(①) 같이 잼 · 장면 = tests/dom/_u403-S1.js 꼴(shape 늘 밝힘 = 마지막 shape 기억 안 탐) */
  '59': ["return window.addStickerBlock({ shape: 'circle' })", 'sticker-block', 'sticker', ['stk-bg-fill-remove', 'stk-bg-fill-eye']],
  '61': ["return window.addStickerBlock({ shape: 'icon' })", 'sticker-block', 'sticker', ['stk-icon-fill-remove', 'stk-icon-fill-eye']],
  '63': ["return window.addStickerBlock({ shape: 'highlightB' })", 'sticker-block', 'sticker', ['stk-hlb-fill-remove', 'stk-hlb-fill-eye']],
  '64': ["return window.addStickerBlock({ shape: 'highlight' })", 'sticker-block', 'sticker', ['stk-hl-fill-remove', 'stk-hl-fill-eye']],
  '73': ["return window.addStickerBlock({ shape: 'circle', count: '1' })", 'sticker-block', 'sticker', ['stk-bg-fill-remove', 'stk-bg-fill-eye']],
  /* 덧(지디 261231 en-kr4 덧 셋 · shape 깃발): 25 원 둘 «개별 색 지우기»(prop-shape.js:269) · 27 별 둘 + 고른 별 모드 «이 별 색 지우기»·«개별 선택 끝내기»(:295·:296)
     원·별 개수 = 블럭 키(ellipseCount·starCount) 2 를 넣기 때 박음(패널은 키를 읽음 · rp-403·golden0915 시험은 칸에 2 넣음 = 같은 키) · 27 고른 별 = enterStarMode(b, 1)(rp-403 R6 꼴) → 탭 누름 = 모드 나감이라 Design 탭 먼저 고르고 모드 들어간 뒤 탭 안 누르고 읽음 */
  '25': ["const b = window.addShapeBlock('ellipse'); const x = b || [...document.querySelectorAll('#canvas .shape-block')].pop(); x.dataset.ellipseCount = '2'; window.refreshShapeInnerSVG?.(x); return b", 'shape-block', 'shape', ['shape-ellipse-colors-reset', 'shape-ellipse-c0-row']],
  '27': ["const b = window.addShapeBlock('star'); const x = b || [...document.querySelectorAll('#canvas .shape-block')].pop(); x.dataset.starCount = '2'; window.refreshShapeInnerSVG?.(x); return b", 'shape-block', 'shape', ['shape-star-one-reset', 'shape-star-one-done', 'shape-star-one-row'], 'star'],
  '73n': ["return window.addStickerBlock({ shape: 'circle', count: '1', countShape: 'none' })", 'sticker-block', 'sticker', ['stk-bg-fill-remove', 'stk-bg-fill-eye']],   // 숫자만 꼴(:350 isCountNone 갈래)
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
    const e = P.querySelector('#' + i) || document.getElementById(i);   // 다리 drop(보관함)으로 패널 밖일 수 있음 → 문서에서도 찾음(탑-ial beb299cb «보임 말고 DOM title»)
    if (!e) return [i, { on: false }];
    const std = e.closest('[data-rid]'), row = e.closest('.prop-row');
    return [i, { on: true, inPanel: P.contains(e), vis: vis(e), tag: e.tagName.toLowerCase(), sec: e.closest('[data-sec]')?.dataset.sec || '',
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
/* 27 고른 별 모드 읽기 — Design 탭 고름 → 모드 들어감 → 패널 다시 그림 → 탭 안 누르고 읽음(누르면 별 밖 mousedown = 모드 나감) */
async function starRead(page, id, ids) {
  await tab(page, 'design');
  const ok = await page.evaluate((i) => { const b = document.getElementById(i); const r = window.enterStarMode?.(b, 1); window.showShapeProperties?.(b); return r === true; }, id);
  await settled(page, id);
  return { modeOk: ok, html: await grab(page, id), f: await facts(page, ids) };
}
async function offAll(page) {
  const got = {};
  for (const k of Object.keys(SC)) {
    await flag(page, SC[k][2], false);
    const id = await make(page, k); await open(page, id);
    const h = {}; let any = false;
    for (const t of ['design', 'component']) if (await tab(page, t)) { any = true; h[t] = await settled(page, id); }
    if (!any) h.panel = await settled(page, id);
    if (SC[k][4] === 'star') h.star = (await starRead(page, id, SC[k][3])).html;
    await page.evaluate(() => window.exitStarMode?.());
    got[k] = h;
  }
  return got;
}

if (MODE !== 'D') test('E0 기대 고정 — ial md5', () => {
  expect(crypto.createHash('md5').update(fs.readFileSync(EXP)).digest('hex').slice(0, 8)).toBe(EXP_MD5);
});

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
    const star = SC[k][4] === 'star' ? {} : null;
    if (star) {   // 켬 → 끔 → 다시 켬 · 고른 별 모드 (다시 엶마다 모드 나갔다 들어감)
      for (const [lab, v] of [['on1', true], ['off', false], ['on2', true]]) {
        await page.evaluate(() => window.exitStarMode?.()); await flag(page, f, v); await open(page, id);
        const r = await starRead(page, id, ids); star[lab] = { modeOk: r.modeOk, f: r.f, ko: ko(r.f) };
      }
    }
    const data = await page.evaluate((i) => { const d = document.getElementById(i).dataset; return { mode: d.mode || '', shapeType: d.shapeType || '', ellipseCount: d.ellipseCount || '', starCount: d.starCount || '', shape: d.shape || '', count: d.count || '', countShape: d.countShape || '', device: d.device || '' }; }, id);
    dump(`on-${k}`, { id, data, star, errs, family: await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), on1, off, on2,
      ko: Object.fromEntries(Object.entries(on1).map(([t, v]) => [t, v && ko(v)])) });
    if (MODE !== 'D') {
      for (const [, t, cid, what, want, row, kind] of ROWS.filter((w) => w[0] === k)) for (const [lab, r] of [['켬', t === 'star' ? star.on1 : on1], ['끔→켬', t === 'star' ? star.on2 : on2]]) {
        if (t === 'star') expect(r.modeOk, `[전제] ${row} ${lab} 고른 별 모드 섬`).toBe(true);
        const f = t === 'star' ? r.f : r[t];
        expect(f, `[전제] ${k} ${t} 탭 있음`).toBeTruthy();
        if (what === 'row' || what === 'std' || what === 'text') expect.soft(f.probe[cid]?.vis, `[전제] ${row} ${lab} #${cid} 보임`).toBe(true);
        expect.soft(measure(f, cid, what, want), `${kind === '빨' ? '★' : ''}${row} ${k} ${lab} ${t} ${cid ? '#' + cid + ' ' : ''}${what} = ${want}(${kind})`).toBe(want);
      }
    }
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), `pageerror 0 ${k}`).toEqual([]);
  });
}

for (const r of (MODE === 'D' ? ['r1', 'r2'] : ['A'])) {
  test(`OFF-${r} 끔 — 25·27(+고른 별)·35·41·41s·67·57·58·59·61·63·64·73·73n 패널 HTML 덤프(r1·r2 바이트 같아야 고정본)`, async ({ page }) => {
    test.setTimeout(300000);
    const errs = await boot(page);
    const got = await offAll(page);
    dump(`off-${r}`, got);
    if (MODE !== 'D') {
      const want = JSON.parse(fs.readFileSync(OFF, 'utf8')), diff = [];
      for (const k of Object.keys(want)) for (const t of Object.keys(want[k])) {
        const gs = String(got[k]?.[t] ?? ''), ws = String(want[k][t]); if (gs === ws) continue;
        let i = 0; while (i < gs.length && i < ws.length && gs[i] === ws[i]) i++;
        const lineAt = (s) => { let n = 0; for (const ln of s.split('\n')) { if (i <= n + ln.length) return ln; n += ln.length + 1; } return ''; };   // 첫 다른 자리 i 가 든 줄(고정 창 0)
        console.log(`[끔 다름] ${k}/${t} 첫 다른 자리 ${i}\n  got : ${JSON.stringify(lineAt(gs))}\n  want: ${JSON.stringify(lineAt(ws))}`);
        diff.push(`${k}/${t} 길이 ${gs.length} ≠ ${ws.length}`);
      }
      expect(diff, 'G1 끔 패널 바이트 = A 고정본(끔 바이트 0 어김)').toEqual([]);
    }
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  });
}
