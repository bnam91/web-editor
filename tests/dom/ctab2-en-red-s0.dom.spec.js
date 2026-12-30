/* ctabEN2 빨 기대 덤프(s0pos · 탑 261230 · 지디 판 · 앱 0 · 바탕 A 091eb300b) — 대성 WORDS-ctab-ANSWER-ds 12fda4fa «표 밖 켬 한글» 덧 + prop-grid 두 title
//   CT2_MODE=D CT_OUT=<폴더> = 덤프만(켬·끔 글 모음 · 끔 패널 바이트 · 블럭 html · 단언 0) — 이 판으로 기대 md 를 세움
//   장면: 기본 11·46·29·37·55 · 46 점 마커 · 46 항목 클릭 · 줄 고름(11·29·37·55 캔버스 첫 «line/row» 진짜 클릭 = 줄 복사 단추 자리 찾기)
//   CT2_MODE=D3 = 줄 칸 자리 다시(11 기본 · 29·37·55 줄 두 번 누름 · 29·37 두번누름+Esc) × 켬/끔 = 12 · 글마다 vis(사용자 눈에 뜸)
//   ⛔ 변수 칸 서랍 = 숨은 DOM(토글 display:none · 대성 261230) = 뺌 · 덤프에 떠도 기대 줄 아님 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { bootApp, ROOT } = require('./_root-harness.js');
const OUT = process.env.CT_OUT || '';
const put = (n, o) => { if (!OUT) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n), JSON.stringify(o, null, 1)); };

/* 블럭 넣는 법 = check-census STATES(시험 나무 글 · _u403-S3·형광펜 꼴) */
const cen = fs.readFileSync(path.join(__dirname, 'check-census.dom.spec.js'), 'utf8');
const grabConst = (name) => { const m = cen.match(new RegExp(`^const ${name} = ([\\s\\S]*?);\\n`, 'm')); if (!m) throw new Error(`check-census ${name} 못 읽음`); return m[1]; };
const STATES = vm.runInNewContext(`const ICON_SVG = ${grabConst('ICON_SVG')}; ${grabConst('STATES')}`);
const RECIPE = Object.fromEntries(STATES.filter((s) => s[2] !== 'SPECIAL').map(([n, , add, cls]) => [n, { n, add, cls }]));


const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
let stableN = 0;   // 값 술어 · 프레임마다 다시 부름 · 앞 프레임 innerHTML 과 같으면 참
const stable = (page) => page.waitForFunction((k) => { const h = document.getElementById('panel-right').innerHTML; const same = window[k] === h; window[k] = h; return same; }, `__ctStable${++stableN}`, { polling: 'raf', timeout: 30000 });
const tab = (page, t) => page.evaluate((x) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`); if (!b || b.disabled) return false; if (b.getAttribute('aria-selected') !== 'true') b.click(); return b.getAttribute('aria-selected') === 'true'; }, t);
const unfold = (page) => page.evaluate(() => { let n = 0; for (const s of document.querySelectorAll('#panel-right .panel-body .prop-section[data-sec]'))
  for (const b of s.querySelectorAll('[data-fold-for][aria-expanded="false"]')) { if (b.closest('.prop-section') !== s) continue; b.click(); n++; } return n; });

async function boot(page, off) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = off ? await bootApp(page, { overlay: offOverlay() }) : await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  return errs;
}
/* 블럭 하나 넣고 패널 · 두 탭 · 글 모음 { t: 탭, id: 가장 가까운 id, k: 갈래, s: 글 } · html = 탭 패널 바이트(블럭 id → «ID») */
async function openRead(page, blk, act, plant) {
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
  await expect.poll(() => page.evaluate((i) => document.getElementById('panel-right').innerHTML.includes(i), id), { message: `[전제] 패널 = ${blk.n} 블럭` }).toBe(true);
  await stable(page);
  let actNote = null;
  if (act) { actNote = await act(page, id); await stable(page); }
  const r = { strs: [], html: {}, actNote };
  for (const t of ['design', 'component']) {
    if (!(await tab(page, t))) continue;
    await stable(page); if (await unfold(page)) await stable(page);
    if (plant) await page.evaluate(({ units, i }) => {   /* 심음 = 칸 글만 패널 DOM 에서 한글→영어(앱 파일 손 0) */
      const P = document.getElementById('panel-right');
      const near = (e) => { for (let x = e; x && x !== P; x = x.parentElement) if (x.id) return x.id.split(i).join('«ID»'); return ''; };
      for (const [id, k, ko, en] of units) {
        if (k === 'text' || k === 'option') { const w = document.createTreeWalker(P, NodeFilter.SHOW_TEXT);
          for (let x = w.nextNode(); x; x = w.nextNode()) if (x.nodeValue.trim() === ko && near(x.parentElement) === id && (x.parentElement.tagName === 'OPTION') === (k === 'option')) x.nodeValue = x.nodeValue.replace(ko, en); }
        else { const a = k === 'optgroup' ? 'label' : k; for (const e of P.querySelectorAll(`[${a}]`)) if (e.getAttribute(a) === ko && near(e) === id) e.setAttribute(a, en); }
      }
    }, { units: plant, i: id });
    const m = await page.evaluate(({ t, i }) => {
      const P = document.getElementById('panel-right'); const out = [];
      const near = (e) => { for (let x = e; x && x !== P; x = x.parentElement) if (x.id) return x.id.split(i).join('«ID»'); return ''; };
      const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';   /* D3 덧: 사용자 눈에 뜨는가(숨은 DOM 가름) */
      const w = document.createTreeWalker(P, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.nodeValue.trim(); if (s && !n.parentElement.closest('script,style')) out.push({ t, id: near(n.parentElement), k: n.parentElement.tagName === 'OPTION' ? 'option' : 'text', s, vis: shown(n.parentElement.tagName === 'OPTION' ? n.parentElement.closest('select') : n.parentElement) }); }
      for (const e of P.querySelectorAll('[title],[aria-label],[placeholder],optgroup[label]'))
        for (const a of ['title', 'aria-label', 'placeholder', 'label']) { if (a === 'label' && e.tagName !== 'OPTGROUP') continue; const s = e.getAttribute(a); if (s && s.trim()) out.push({ t, id: near(e), k: a === 'label' ? 'optgroup' : a, s, vis: shown(e.tagName === 'OPTGROUP' ? e.closest('select') : e) }); }
      return { strs: out, html: P.innerHTML.split(i).join('«ID»') };
    }, { t, i: id });
    r.strs.push(...m.strs); r.html[t] = m.html;
  }
  return { id, ...r };
}

/* 장면 손 = ctab-ts-en-red-s0 D2 와 같은 꼴(패널 칸 = 덤프 html 의 id·value · 캔버스 = 진짜 클릭) */
const setVal = (sel, v) => (page) => page.evaluate(({ sel, v }) => { const e = document.querySelector(`#panel-right ${sel}`); if (!e) return `없음 ${sel}`;
  e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return `값 ${sel}=${e.value}`; }, { sel, v });
const clickSel = (sel) => (page) => page.evaluate((sel) => { const e = document.querySelector(`#panel-right ${sel}`); if (!e) return `없음 ${sel}`; e.click(); return `누름 ${sel} checked=${e.checked ?? ''}`; }, sel);
const clickItem = async (page, id) => {
  const k = await page.evaluate((i) => { const b = document.getElementById(i); const c = [...b.querySelectorAll('[class*="item"]')].find((e) => e.getBoundingClientRect().width > 4);
    if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: c.className, html: b.outerHTML.split(i).join('«ID»') }; }, id);
  if (!k) return { note: '항목 없음' };
  await page.mouse.click(k.x, k.y);
  return { note: `클릭 ${k.cls}`, html: k.html };
};

const lineClick = async (page, id) => {
  const k = await page.evaluate((i) => { const b = document.getElementById(i); const c = [...b.querySelectorAll('[class*="line"],[class*="row"]')].find((e) => e.getBoundingClientRect().width > 4 && e.getBoundingClientRect().height > 4);
    const html = b.outerHTML.split(i).join('«ID»');
    if (!c) return { html }; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: String(c.className), html }; }, id);
  if (k.x == null) return { note: '줄 없음', html: k.html };
  await page.mouse.click(k.x, k.y);
  return { note: `클릭 ${k.cls}`, html: k.html };
};
const SC = [
  ['11', 'def', null], ['46', 'def', null], ['29', 'def', null], ['37', 'def', null], ['55', 'def', null],
  ['46', 'dot', setVal('#rdl-marker', 'dot')], ['46', 'item', clickItem],
  ['11', 'line', lineClick], ['29', 'line', lineClick], ['37', 'line', lineClick], ['55', 'line', lineClick],
];
/* D3 = 줄 칸 자리 다시(탑 261230 · D 에서 :1679 줄 복사 단추 안 뜸 · :1492 = 11 말풍선 패널 #ln-line-panel 안에만) · 글마다 vis · 단언 0 */
const lineTwice = async (page, id) => { const a = await lineClick(page, id); if (a.note === '줄 없음') return a; await stable(page);
  const b = await lineClick(page, id); return { note: `두 번 · ${a.note} / ${b.note}` }; };
const lineDbl = async (page, id) => {
  const k = await page.evaluate((i) => { const b = document.getElementById(i); const c = [...b.querySelectorAll('[class*="line"],[class*="row"]')].find((e) => e.getBoundingClientRect().width > 4 && e.getBoundingClientRect().height > 4);
    if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: String(c.className) }; }, id);
  if (!k) return { note: '줄 없음' };
  await page.mouse.dblclick(k.x, k.y); await page.keyboard.press('Escape');
  return { note: `두번누름 ${k.cls} · Esc` }; };
const SC3 = [['11', 'def', null], ['29', 'line2', lineTwice], ['37', 'line2', lineTwice], ['55', 'line2', lineTwice], ['29', 'dbl', lineDbl], ['37', 'dbl', lineDbl]];
if (process.env.CT2_MODE === 'D3') for (const [n, name, act] of SC3) for (const off of [false, true]) {
  test(`D3 ${n}-${name} ${off ? '끔' : '켬'} 덤프`, async ({ page }) => {
    const blk = RECIPE[n];
    expect(blk, `[전제] census ${n} 있음`).toBeTruthy();
    const errs = await boot(page, off);
    const S = await openRead(page, blk, act);
    put(`${n}-${name}-${off ? 'off' : 'on'}.json`, { n, name, cls: blk.cls, errs, act: S.actNote, strs: S.strs, html: off ? S.html : undefined });
  });
}
if (process.env.CT2_MODE === 'D') for (const [n, name, act] of SC) for (const off of [false, true]) {
  test(`D ${n}-${name} ${off ? '끔' : '켬'} 덤프`, async ({ page }) => {
    const blk = RECIPE[n];
    expect(blk, `[전제] census ${n} 있음`).toBeTruthy();
    const errs = await boot(page, off);
    const flags = await page.evaluate(() => ({ ...window.dstdApply.FAMILY }));
    const S = await openRead(page, blk, act);
    put(`${n}-${name}-${off ? 'off' : 'on'}.json`, { n, name, cls: blk.cls, flags, errs, act: S.actNote, strs: S.strs, html: off ? S.html : undefined });
  });
}

/* ── 단언 판(CT2_MODE 없음) · 기대 먼저 = fixtures/ctab2/EXPECT-ctab2-en-s0pos-261230.md(md5 = EXP_MD5) · 칸 표는 그 md 에서 읽음 · 자 = ctab-ts-en-red-s0 단언 꼴 그대로 ── */
const FX = path.join(__dirname, 'fixtures', 'ctab2');
const EXP = path.join(FX, 'EXPECT-ctab2-en-s0pos-261230.md');
const EXP_MD5 = 'd20e15f9';
const OFF = path.join(FX, 'off-091eb300b.json');
const crypto = require('crypto');
const cell = (x) => x.replace(/\\\|/g, '|');
const UNITS = fs.readFileSync(EXP, 'utf8').split('\n').map((l) => l.match(/^\| (\d+) \| ([\w-]+) \| ((?:[^|\\]|\\.)*?) \| (text|title|aria-label|placeholder|option|optgroup) \| ((?:[^|\\]|\\.)*?) \| ((?:[^|\\]|\\.)*?) \| [^|]+ \|$/))
  .filter(Boolean).map((m) => ({ no: +m[1], sc: m[2], id: cell(m[3]), k: m[4], ko: cell(m[5]), en: cell(m[6]) }));
const SCENES = { 'def-11': { n: '11', act: null }, '29-line2': { n: '29', act: lineTwice }, '46-item': { n: '46', act: clickItem }, '46-dot': { n: '46', act: setVal('#rdl-marker', 'dot') } };
const SCN = Object.keys(SCENES);
const miss = (S, us) => us.flatMap((u) => { const at = S.strs.filter((x) => x.id === u.id && x.k === u.k).map((x) => x.s);
  const ko = at.includes(u.ko), en = at.includes(u.en); return ko || !en ? [`#${u.no} ${u.sc} ${u.id} ${u.k}: 한글 ${ko ? '남음' : '0'} · 영어 ${en ? '있음' : '0'}`] : []; });
async function sceneRun(page, sc, { off = false, plant = false } = {}) {
  const { n, act } = SCENES[sc]; const blk = RECIPE[n];
  expect(blk, `[전제] census ${n} 있음`).toBeTruthy();
  const errs = await boot(page, off);
  const flags = await page.evaluate(() => Object.values(window.dstdApply.FAMILY));
  expect(flags.every((v) => v === !off), `[전제] FAMILY 다 ${off ? 'false(overlay)' : 'true'}`).toBe(true);
  const us = UNITS.filter((u) => u.sc === sc);
  const S = await openRead(page, blk, act, plant ? us.map((u) => [u.id, u.k, u.ko, u.en]) : null);
  return { errs, us, ...S };
}
if (!process.env.CT2_MODE) {
  test('E0 기대 고정 — EXPECT md5 · 칸 18 · 장면 4', () => {
    expect(crypto.createHash('md5').update(fs.readFileSync(EXP)).digest('hex').slice(0, 8)).toBe(EXP_MD5);
    expect(UNITS.length, '칸 수').toBe(18);
    expect([...new Set(UNITS.map((u) => u.sc))].sort(), '장면').toEqual([...SCN].sort());
  });
  for (const sc of SCN) {
    test(`ON-${sc} 켬 — 칸 한글 0 · 영어 글자째`, async ({ page }) => {
      const S = await sceneRun(page, sc);
      expect(S.us.length, '[전제] 이 장면 칸 있음').toBeGreaterThan(0);
      expect(miss(S, S.us), `★켬 ${sc} 칸 ${S.us.length}`).toEqual([]);
      expect(S.errs, S.errs.join(' | ')).toEqual([]);
    });
    test(`OFF-${sc} 끔 — 패널 두 탭 바이트 = A 고정본`, async ({ page }) => {
      const S = await sceneRun(page, sc, { off: true });
      const F = JSON.parse(fs.readFileSync(OFF, 'utf8'))[sc];
      expect(F, `[전제] 고정본 ${sc} 있음`).toBeTruthy();
      const got = Object.fromEntries(Object.entries(S.html).map(([t, h]) => [t, { len: h.length, sha256: crypto.createHash('sha256').update(h).digest('hex') }]));
      expect(got, `끔 ${sc} 패널 바이트 다름`).toEqual(F);
      expect(S.errs, S.errs.join(' | ')).toEqual([]);
    });
    test(`PL-${sc} 심음 양성 — 칸 글만 DOM 에서 영어로 바꾼 판 = 켬 자 초`, async ({ page }) => {
      const S = await sceneRun(page, sc, { plant: true });
      expect(miss(S, S.us), `심음 ${sc} 칸 ${S.us.length}`).toEqual([]);
      expect(S.errs, S.errs.join(' | ')).toEqual([]);
    });
  }
}
