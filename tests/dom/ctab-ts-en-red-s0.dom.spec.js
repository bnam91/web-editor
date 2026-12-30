// ㉯ 글·도형 켬 영어 — 빨 시험 (s0pos · 261230 · 지디 OK · 쓴 이 imac-탑-f3 · 판정 f8)
// 근거 = 대성 WORDS-ctab-ANSWER-ds.md dd19486d ㉯ 표 text·shape 줄 + ㉰ 절(prop-grid.js:1491·:1677 = 뺌 · 차트 merge 뒤) · 바탕 A = eacb01124
// 잴 것 = #panel-right 안 글(글 마디 · title · aria-label · placeholder · option · optgroup label) · 두 탭 · 접힘 폄 · 앱 js/css 안 읽음
// 돌림: GD1001_ROOT=<A|B 나무> npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/ctab-ts-en-red-s0.dom.spec.js --retries=0 --workers=1
//   CT_MODE=D CT_OUT=<폴더> = 덤프만(켬·끔 글 모음 · 끔 패널 바이트 · 단언 0) — 이 판으로 기대 md(자리·뺄 줄)를 세움
//   CT_MODE=D2 = 기본 장면에 안 뜨는 줄의 장면 덤프(09 탕후루 · 12 스택 · 25 가림막 · 33 %너비 · 46 점 마커 · 46 항목 클릭) · 단언 0
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { bootApp, ROOT } = require('./_root-harness.js');

const MODE = process.env.CT_MODE || 'T';
const OUT = process.env.CT_OUT || '';
const put = (n, o) => { if (!OUT) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n), JSON.stringify(o, null, 1)); };

/* 블럭 넣는 법 = check-census STATES(시험 나무 글 · _u403-S3·형광펜 꼴) */
const cen = fs.readFileSync(path.join(__dirname, 'check-census.dom.spec.js'), 'utf8');
const grabConst = (name) => { const m = cen.match(new RegExp(`^const ${name} = ([\\s\\S]*?);\\n`, 'm')); if (!m) throw new Error(`check-census ${name} 못 읽음`); return m[1]; };
const STATES = vm.runInNewContext(`const ICON_SVG = ${grabConst('ICON_SVG')}; ${grabConst('STATES')}`);
const RECIPE = Object.fromEntries(STATES.filter((s) => s[2] !== 'SPECIAL').map(([n, , add, cls]) => [n, { n, add, cls }]));
/* text 01~12 · shape 22~27·33·34·44·45·46 · prop-grid 두 title = 29·37·55 */
const BLOCKS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '22', '23', '24', '25', '26', '27', '33', '34', '44', '45', '46', '29', '37', '55'];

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
async function openRead(page, blk, act) {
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
    const m = await page.evaluate(({ t, i }) => {
      const P = document.getElementById('panel-right'); const out = [];
      const near = (e) => { for (let x = e; x && x !== P; x = x.parentElement) if (x.id) return x.id.split(i).join('«ID»'); return ''; };
      const w = document.createTreeWalker(P, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.nodeValue.trim(); if (s && !n.parentElement.closest('script,style')) out.push({ t, id: near(n.parentElement), k: n.parentElement.tagName === 'OPTION' ? 'option' : 'text', s }); }
      for (const e of P.querySelectorAll('[title],[aria-label],[placeholder],optgroup[label]'))
        for (const a of ['title', 'aria-label', 'placeholder', 'label']) { if (a === 'label' && e.tagName !== 'OPTGROUP') continue; const s = e.getAttribute(a); if (s && s.trim()) out.push({ t, id: near(e), k: a === 'label' ? 'optgroup' : a, s }); }
      return { strs: out, html: P.innerHTML.split(i).join('«ID»') };
    }, { t, i: id });
    r.strs.push(...m.strs); r.html[t] = m.html;
  }
  return { id, ...r };
}

if (MODE === 'D') for (const n of BLOCKS) for (const off of [false, true]) {
  test(`D ${n} ${off ? '끔' : '켬'} 덤프`, async ({ page }) => {
    const blk = RECIPE[n];
    expect(blk, `[전제] census ${n} 있음`).toBeTruthy();
    const errs = await boot(page, off);
    const flags = await page.evaluate(() => ({ ...window.dstdApply.FAMILY }));
    const S = await openRead(page, blk);
    put(`${n}-${off ? 'off' : 'on'}.json`, { n, cls: blk.cls, flags, errs, strs: S.strs, html: off ? S.html : undefined });
  });
}

/* D2 = 기본 장면에 안 뜨는 ㉯ 줄의 장면(패널 칸 손 = 덤프 html 의 id·value · 46 항목 = 캔버스 진짜 클릭) · 단언 0 */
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
const D2 = [
  ['09', 'tang', setVal('#lg-style-select', 'Tanghulu')],
  ['12', 'stack', clickSel('[data-qt-layout="stack"]')],
  ['25', 'mask', clickSel('#shape-redact-toggle')],
  ['33', 'wpct', setVal('#dvd-wpct-number', '50')],
  ['46', 'dot', setVal('#rdl-marker', 'dot')],
  ['46', 'item', clickItem],
];
if (MODE === 'D2') for (const [n, name, act] of D2) for (const off of [false, true]) {
  test(`D2 ${n}-${name} ${off ? '끔' : '켬'} 덤프`, async ({ page }) => {
    const blk = RECIPE[n];
    expect(blk, `[전제] census ${n} 있음`).toBeTruthy();
    const errs = await boot(page, off);
    const S = await openRead(page, blk, act);
    put(`${n}-${name}-${off ? 'off' : 'on'}.json`, { n, name, cls: blk.cls, errs, act: S.actNote, strs: S.strs, html: off ? S.html : undefined });
  });
}
