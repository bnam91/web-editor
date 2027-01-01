// 형광펜·글로우 title 켬 영어 — 빨 시험 (s0pos · 261230 · 지디 배정 ② · 쓴 이 f3 · 판정 f8)
// 기대 먼저 = tests/dom/fixtures/hilite/EXPECT-hilite-title-s0pos-261230.md (md5 = EXP_MD5 · 덧 1·2 = B 보기 전 · 지디·f8 판) · 영어 = 대성 낱말(frame-k-scope-ans-ds.md 5aba53ab · 탑 전함 넷)
// 잴 것 = #panel-right 안 title(두 탭 · 접힘 폄) · 단추 #txt-highlight-btn(HL) · #txt-glow-btn(GL) · 앱 js/css 안 읽음
// 돌림: GD1001_ROOT=<A|B 나무> npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/hilite-title-red-s0.dom.spec.js --retries=0 --workers=1
//   HL_MODE=D HL_OUT=<폴더> = 덤프만(끔 고정본 뜨기 · X 블럭 찾기 · 단언 0)
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { bootApp, ROOT } = require('./_root-harness.js');

const KO_HEAD = '형광펜';
const GL_HEAD = '글로우';
const W = { HL: 'Highlight (as wide as the text — or just the selected text)', GL: 'Glow (just the selected text, if any is selected)',
  GHL: 'Gradient text can\'t be highlighted — switch to a solid color to turn it on', GGL: 'Gradient text can\'t glow — the light would cover it. Switch to a solid color to turn it on' };
const HANGUL = /[\uAC00-\uD7A3]/;
const FX = path.join(__dirname, 'fixtures/hilite');
const EXP = path.join(FX, 'EXPECT-hilite-title-s0pos-261230.md');
const EXP_MD5 = '23cc25cd';   // 덧 4 갈음(옛 2a61460b)
const OFF = path.join(FX, 'off-3e954b8f9.json');
const XBLK = '10';   // 덧 2 ③ = D 판(ROOT A) 실측이 정함
const MODE = process.env.HL_MODE || 'T';
const OUT = process.env.HL_OUT || '';
const put = (n, o) => { if (!OUT) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n), JSON.stringify(o, null, 1)); };

/* 묶음 = apply.js FAMILY_SEL(글로 읽음 · _u403-S3 꼴) · 블럭 넣는 법 = check-census STATES(시험 나무 글) */
const famSrc = fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').match(/export const FAMILY_SEL = (\{[\s\S]*?\n\});/);
const FAMILY_SEL = famSrc ? vm.runInNewContext(`(${famSrc[1]})`) : {};
const hasText = (f) => [].concat(FAMILY_SEL[f] || []).join(' ').includes('.text-block');
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const cen = fs.readFileSync(path.join(__dirname, 'check-census.dom.spec.js'), 'utf8');
const grabConst = (name) => { const m = cen.match(new RegExp(`^const ${name} = ([\\s\\S]*?);\\n`, 'm')); if (!m) throw new Error(`check-census ${name} 못 읽음`); return m[1]; };
const STATES = vm.runInNewContext(`const ICON_SVG = ${grabConst('ICON_SVG')}; ${grabConst('STATES')}`);
const RECIPE = STATES.filter((s) => s[2] !== 'SPECIAL').map(([n, , add, cls]) => ({ n, add, cls }));
const TEXT_BODY = { n: 'body', add: "addTextBlock('body')", cls: 'text-block' };

let stableN = 0;   // 값 술어 · 프레임마다 다시 부름 · 앞 프레임 innerHTML 과 같으면 참(유닛 P2 · 지디 판)
const stable = (page) => page.waitForFunction((k) => { const h = document.getElementById('panel-right').innerHTML; const same = window[k] === h; window[k] = h; return same; }, `__hlStable${++stableN}`, { polling: 'raf', timeout: 30000 });
const tab = (page, t) => page.evaluate((x) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`); if (!b || b.disabled) return false; if (b.getAttribute('aria-selected') !== 'true') b.click(); return b.getAttribute('aria-selected') === 'true'; }, t);
const unfold = (page) => page.evaluate(() => { let n = 0; for (const s of document.querySelectorAll('#panel-right .panel-body .prop-section[data-sec]'))
  for (const b of s.querySelectorAll('[data-fold-for][aria-expanded="false"]')) { if (b.closest('.prop-section') !== s) continue; b.click(); n++; } return n; });

async function boot(page, on) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = on === null ? await bootApp(page, { overlay: offOverlay() }) : await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  if (on !== null) {
    const famKeys = await page.evaluate(() => Object.keys(window.dstdApply.FAMILY));
    expect(on.filter((k) => !famKeys.includes(k)), `[전제] 고른 묶음이 FAMILY 에 있음 · FAMILY ${famKeys.join(',')}`).toEqual([]);
    await page.evaluate((keys) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = keys.includes(k); }); }, on);
  }
  return errs;
}
/* 블럭 하나 넣고 패널 · 두 탭 모음 · secHead = 바이트 뜰 절 고르는 title 앞머리 */
async function openRead(page, blk, { grad = false, secHead = KO_HEAD } = {}) {
  const id = await page.evaluate(async ({ add, cls }) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop());
    const before = new Set(document.querySelectorAll('#canvas .' + cls));
    await (0, eval)('window.' + add);
    const b = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !before.has(e));
    if (b) window.openPanelForBlock(b);
    return b ? b.id : null;
  }, blk);
  expect(id, `[전제] ${blk.n} 블럭 지음`).toBeTruthy();
  await expect.poll(() => page.evaluate((i) => document.getElementById('panel-right').innerHTML.includes(i), id), { message: '[전제] 패널 = 그 블럭' }).toBe(true);
  if (grad) {
    expect(await page.evaluate(() => typeof window.applyTextGradient), '[전제] applyTextGradient 있음').toBe('function');
    await page.evaluate((i) => { const b = document.getElementById(i); window.applyTextGradient(b, { css: 'linear-gradient(90deg, #cc2244 0%, #2244cc 100%)' }, { commit: true }); window.deselectAll?.(); window.openPanelForBlock(b); }, id);
    await expect.poll(() => page.evaluate(() => !!document.getElementById('txt-highlight-btn')?.disabled), { message: '[전제] 그라데이션 장면 섬(형광펜 단추 막힘)' }).toBe(true);
  }
  await stable(page);
  const r = { titles: [], secs: {}, HL: null, GL: null };
  for (const t of ['design', 'component']) {
    if (!(await tab(page, t))) continue;
    await stable(page); if (await unfold(page)) await stable(page);
    const m = await page.evaluate(({ head, i }) => {
      const P = document.getElementById('panel-right');
      const els = [...P.querySelectorAll('[title]')];
      const hit = els.find((e) => e.getAttribute('title').startsWith(head)) || (head === '형광펜' ? document.getElementById('txt-highlight-btn') : null);
      const sec = hit?.closest('.prop-section');
      const vt = (x) => { const e = document.getElementById(x); return e && e.getClientRects().length ? e.getAttribute('title') : null; };
      return { titles: els.map((e) => e.getAttribute('title')), sec: sec ? sec.outerHTML.split(i).join('«ID»') : null, HL: vt('txt-highlight-btn'), GL: vt('txt-glow-btn') };
    }, { head: secHead, i: id });
    r.titles.push(...m.titles); r.secs[t] = m.sec; r.HL ??= m.HL; r.GL ??= m.GL;
  }
  const n = (f) => r.titles.filter(f).length;
  const count = { EN: n((x) => x === W.HL), KO: n((x) => x.startsWith(KO_HEAD)), GLEN: n((x) => x === W.GL), GLKO: n((x) => x.startsWith(GL_HEAD)) };
  return { id, count, secs: r.secs, HL: r.HL, GL: r.GL };
}
async function scene(page, on, opt = {}) {
  const errs = await boot(page, on);
  const S = await openRead(page, opt.blk || TEXT_BODY, opt);
  if (!opt.blk && !opt.grad) expect(S.count.EN + S.count.KO, `[전제] 형광펜 자리가 패널에 있음(없으면 장면 못 세움) · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
  if (opt.grad) expect({ HL: S.HL != null, GL: S.GL != null }, '[전제] 그라데이션 장면 두 단추 보임(막힘 title 은 «형광펜» 앞머리 아님 · D2 판 이 전제 탓 빨 = 결과 본 뒤 고침)').toEqual({ HL: true, GL: true });
  return { errs, ...S };
}
const famText = () => Object.keys(FAMILY_SEL).find(hasText);
const famOther = () => (FAMILY_SEL.card && !hasText('card') ? 'card' : Object.keys(FAMILY_SEL).find((f) => !hasText(f)));
const bytesDiff = (got, want) => Object.keys(want || {}).filter((t) => got[t] !== want[t]).map((t) => {
  const g = got[t] ?? '', w = want[t] ?? ''; let i = 0; while (i < g.length && i < w.length && g[i] === w[i]) i++;
  const L = g.slice(0, i).split('\n').length;   // 빨 글에 그 줄 통째(고정 창 0 · 유닛 W1 · 지디 판)
  return `${t} 첫 다른 자리 ${i}(${L} 줄) got ${JSON.stringify(g.split('\n')[L - 1])} want ${JSON.stringify(w.split('\n')[L - 1])}`; });
const fixture = () => JSON.parse(fs.readFileSync(OFF, 'utf8'));

if (MODE !== 'D') test('E0 기대 고정 — EXPECT md5', () => {
  expect(crypto.createHash('md5').update(fs.readFileSync(EXP)).digest('hex').slice(0, 8)).toBe(EXP_MD5);
});

test('R0 양성 대조 — 심은 «형광펜 탐침» title 을 KO 셈이 잡음', async ({ page }) => {
  await scene(page, Object.keys(FAMILY_SEL));
  // 같은 DOM 에서 심기 앞·뒤를 셈(장면 셈은 두 탭 합이라 견줄 수 없음 · D 판 3≠2 = 이 자 탓 · 결과 본 뒤 고침)
  const n = await page.evaluate((h) => { const c = () => [...document.querySelectorAll('#panel-right [title]')].filter((e) => e.getAttribute('title').startsWith(h)).length;
    const a = c(); const s = document.createElement('span'); s.title = h + ' 탐침'; document.getElementById('panel-right').appendChild(s); return [a, c()]; }, KO_HEAD);
  expect(n[1]).toBe(n[0] + 1);
});

for (const [name, on, tag] of [['H-all', () => Object.keys(FAMILY_SEL), ''], ['H-text ⓐ', () => [famText()], ''], ['H-other ⓑ', () => [famOther()], ' [판정 any]']]) {
  test(`${name} 켬 — 형광펜·글로우 title 영어 · 한글 0${tag}`, async ({ page }) => {
    const keys = on();
    expect(keys.length > 0 && keys.every(Boolean), `[전제] 묶음 고름 ${JSON.stringify(keys)}`).toBe(true);
    if (name.startsWith('H-other')) expect(hasText(keys[0]), `[전제] ${keys[0]} = text-block 없는 묶음`).toBe(false);
    const S = await scene(page, keys);
    if (MODE === 'D') { put(`${name.split(' ')[0]}.json`, { keys, ...S }); return; }
    if (name.startsWith('H-other')) {   /* ★덧 4(결과 본 뒤 · 0.9.17 24행 지디 판 «영어 = 그 블럭 제 묶음 깃발»): 글 묶음 꺼진 판 = 글 블럭 단추 옛 한글 = H-off 와 같은 title 자(바이트 고정본 안 봄 · 넓힘 0) */
      expect(S.count.EN, `★덧4 글 묶음 끔·${keys.join(',')} 켬 = 영어 형광펜 title 0 · ${JSON.stringify(S.count)}`).toBe(0);
      expect(S.count.KO, `★덧4 글 묶음 끔·${keys.join(',')} 켬 = 옛 한글 있음 · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
      expect({ HL: S.HL?.startsWith(KO_HEAD), GL: S.GL?.startsWith(GL_HEAD) }, `★덧4 ${keys.join(',')} 켬 두 단추 옛 한글(끔 판과 같음) · ${S.HL} · ${S.GL}`).toEqual({ HL: true, GL: true });
    } else {
    expect(S.count.KO, `★켬 ${keys.join(',')} 한글 형광펜 title 남음 · ${JSON.stringify(S.count)}`).toBe(0);
    expect(S.count.EN, `★켬 ${keys.join(',')} 영어 형광펜 title 없음 · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
    expect({ HL: S.HL, GL: S.GL }, `★덧1 켬 ${keys.join(',')} 단색 두 단추 title`).toEqual({ HL: W.HL, GL: W.GL });
    }
    expect(S.errs, S.errs.join(' | ')).toEqual([]);
  });
}

test('H-off ⓒ 다 끔 — 옛 한글 그대로 · 영어 0 · 형광펜 절 바이트 = A 고정본', async ({ page }) => {
  const S = await scene(page, null);
  if (MODE === 'D') { put('H-off.json', S); return; }
  expect(S.count.EN, `★끔 영어 샘 · ${JSON.stringify(S.count)}`).toBe(0);
  expect(S.count.KO, `★끔 옛 한글 없음 · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
  expect({ HL: S.HL?.startsWith(KO_HEAD), GL: S.GL?.startsWith(GL_HEAD) }, `★덧1 끔 두 단추 옛 한글 · ${S.HL} · ${S.GL}`).toEqual({ HL: true, GL: true });
  const F = fixture();
  expect(bytesDiff(S.secs, { design: F.design, component: F.component }), '끔 형광펜 절 바이트 다름').toEqual([]);
  expect(S.errs, S.errs.join(' | ')).toEqual([]);
});

/* 덧 1 — 그라데이션 장면 */
for (const [name, on, tag] of [['G-text ⓐ', () => [famText()], ''], ['G-other ⓑ', () => [famOther()], ' [판정 any]']]) {
  test(`${name} 켬 그라데이션 — 형광펜·글로우 막힘 title 영어${tag}`, async ({ page }) => {
    const keys = on();
    expect(keys.length > 0 && keys.every(Boolean), `[전제] 묶음 고름 ${JSON.stringify(keys)}`).toBe(true);
    if (name.startsWith('G-other')) expect(hasText(keys[0]), `[전제] ${keys[0]} = text-block 없는 묶음`).toBe(false);
    const S = await scene(page, keys, { grad: true });
    if (MODE === 'D') { put(`${name.split(' ')[0]}.json`, { keys, ...S }); return; }
    if (name.startsWith('G-other')) expect({ HL: !!S.HL?.includes('그라데이션'), GL: HANGUL.test(S.GL || ''), en: [W.GHL, W.GGL, W.HL, W.GL].filter((x) => x === S.HL || x === S.GL) },   /* ★덧 4 — G-off 와 같은 title 자(바이트 안 봄) */
      `★덧4 글 묶음 끔·${keys.join(',')} 켬 그라데이션 = 옛 한글(끔 판과 같음) · ${S.HL} · ${S.GL}`).toEqual({ HL: true, GL: true, en: [] });
    else expect({ HL: S.HL, GL: S.GL }, `★켬 ${keys.join(',')} 그라데이션 두 단추 title`).toEqual({ HL: W.GHL, GL: W.GGL });
    expect(S.errs, S.errs.join(' | ')).toEqual([]);
  });
}
test('G-off ⓒ 다 끔 그라데이션 — 형광펜 «그라데이션» 한글 · 글로우 한글 · 영어 0 · 절 바이트 = A 고정본', async ({ page }) => {
  const S = await scene(page, null, { grad: true });
  if (MODE === 'D') { put('G-off.json', S); return; }
  expect({ HL: !!S.HL?.includes('그라데이션'), GL: HANGUL.test(S.GL || ''), en: [W.GHL, W.GGL, W.HL, W.GL].filter((x) => x === S.HL || x === S.GL) },
    `★끔 그라데이션 옛 한글 · ${S.HL} · ${S.GL}`).toEqual({ HL: true, GL: true, en: [] });
  const F = fixture();
  expect(F['G-off'], '[전제] 고정본 G-off 있음').toBeTruthy();
  expect(bytesDiff(S.secs, F['G-off']), '끔 그라데이션 절 바이트 다름').toEqual([]);
  expect(S.errs, S.errs.join(' | ')).toEqual([]);
});

/* 덧 2 ③ — 글 블럭 밖 블럭의 글로우 기본 title */
if (MODE === 'D') test('XD 덤프 — text-block 아닌 블럭 중 끔 패널 «글로우» title 든 첫 블럭 찾기', async ({ page }) => {
  test.setTimeout(900000);
  const errs = await boot(page, null);
  const found = [];
  for (const b of RECIPE.filter((x) => x.cls !== 'text-block')) {
    let S; try { S = await openRead(page, b, { secHead: GL_HEAD }); } catch (e) { found.push({ n: b.n, err: String(e.message).slice(0, 120) }); continue; }
    if (S.count.GLKO > 0) { found.push({ n: b.n, cls: b.cls, count: S.count, secs: S.secs }); break; }
  }
  put('XD.json', { errs, found });
});
if (MODE !== 'D') for (const [name, on] of [['X-all', () => Object.keys(FAMILY_SEL)], ['X-off', () => null]]) {
  test(`${name} 덧2 ③ 블럭 ${XBLK} 글로우 기본 title`, async ({ page }) => {
    const blk = RECIPE.find((x) => x.n === XBLK);
    expect(blk, `[전제] XBLK ${XBLK} 넣는 법 있음`).toBeTruthy();
    const keys = on();
    const S = await scene(page, keys, { blk, secHead: GL_HEAD });
    expect(S.count.GLKO + S.count.GLEN, `[전제] 글로우 자리 있음 · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
    if (keys) {
      expect({ ko: S.count.GLKO, en: S.count.GLEN > 0 }, `★켬 ${XBLK} 글로우 title · ${JSON.stringify(S.count)}`).toEqual({ ko: 0, en: true });
    } else {
      expect({ ko: S.count.GLKO > 0, en: S.count.GLEN }, `★끔 ${XBLK} 글로우 옛 한글 · ${JSON.stringify(S.count)}`).toEqual({ ko: true, en: 0 });
      const F = fixture();
      expect(F['X-off'], '[전제] 고정본 X-off 있음').toBeTruthy();
      expect(bytesDiff(S.secs, F['X-off']), '끔 글로우 절 바이트 다름').toEqual([]);
    }
    expect(S.errs, S.errs.join(' | ')).toEqual([]);
  });
}
