/* label-ellipsis-off-red-mk2.dom.spec.js — LABEL-ELLIPSIS-OFF-TOO-0917-01 빨 시험(탑-b 갈래 B · 짓는 손 미카사2 · 고친 이 f7 아님 · Rating 줄 고친 이 f3)
 * 뜻 = 줄마다 라벨 scrollWidth ≤ clientWidth(글 다 보임). 앱 js/css 읽기 0 — 값은 실측(69d479590 프로브 261229):
 *   끔(apply.js FAMILY 아홉 false = 옛 패널 · 하네스 overlay):
 *     Comparison Component «Column 2 ★» 60/56 · CardList Component «Label position» 68/56 · «Fill (all cards)» 64/56 · Chat Component «Rating» ×3 31/27
 *     글 블럭 Design VAR 칩 Primary 34/24 · Secondary 48/35 · Accent 32/21(칩 줄 한 줄 유지 · 칩 줄 가로 스크롤 허용)
 *     Coupon Component 미리보기 «GODITOR 회원 전용» 91/81(넘치면 말줄임 + title = 전문 기대)
 *   켬(기본): Stroke 프리셋 · Asset Standard · Chat % = 기록만(이미 고쳐진 줄 · 단언 0)
 *   켬 덧(탑-b · 지디 판): 36 챗 Component 별점 줄 — 패널 240(기본)·200(body --panel-right-w:200px) 두 폭에서
 *     «Rating» scrollWidth ≤ clientWidth + 별 미리보기 마지막 칸 오른끝 ≤ 별점 줄 오른끝(줄 기준)
 *   빨 = 69d479590(바탕) · Rating 줄은 dc4e8c3db 도 빨 · 초 = d633e87a6(f3) — 옛/딴 판은 GD1001_ROOT=<체크아웃> 로
 * 장면 = chat-fill-labels-red-f4 꼴(새 섹션 + 블럭 + 합성 클릭 + 패널 멈춤 기다림) */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
console.log('[ROOT]', ROOT);   /* 판 대조 = GD1001_ROOT 가 먹었나 눈으로 */

const BLOCKS = { cmp: ['addComparisonBlock()', 'comparison-block'], cdl: ['addCardListBlock()', 'cardlist-block'], chat: ['addChatBlock()', 'chat-block'],
  cpn: ['addCouponBlock()', 'coupon-block'], txt: ["addTextBlock('body')", 'text-block'], ast: ["addAssetBlock('standard')", 'asset-block'], shp: ["addShapeBlock('rectangle')", 'shape-block'] };
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const HELPERS = () => { window.__le = {
  vis: (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden',
  own: (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(),
  m: (e) => ({ text: (e.textContent || '').trim(), sw: e.scrollWidth, cw: e.clientWidth, ok: e.scrollWidth <= e.clientWidth }) }; };

/* 켬 = 깃발 아홉 다 true(_u403-S1 boot 과 같은 꼴 · 판 기본값에 기대지 않음) */
async function allOn(page) {
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = true; }); });
}
const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function panelSettled(page, msg) {
  await expect.poll(async () => { const a = await panelHTML(page, 1); const b = await panelHTML(page, 2); return a === b && a.length > 0; }, { timeout: 30000, message: msg }).toBe(true);
}
async function scene(page, key, { off = false, tab = 'design', panelW = null } = {}) {
  const [add, cls] = BLOCKS[key];
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(HELPERS);
  const errs = await bootApp(page, off ? { overlay: offOverlay() } : undefined);
  if (!off) await allOn(page);
  if (panelW) await page.evaluate((w) => document.body.style.setProperty('--panel-right-w', w + 'px'), panelW);
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); });
  await page.evaluate((a) => { window.__before = new Set(document.querySelectorAll('*')); (0, eval)(a); }, add);
  await page.waitForFunction((c) => [...document.querySelectorAll('#canvas .' + c)].some((e) => !window.__before.has(e)), cls);
  await page.evaluate((c) => {
    const t = [...document.querySelectorAll('#canvas .' + c)].find((e) => !window.__before.has(e)); window.deselectAll?.();
    t.scrollIntoView({ block: 'center' }); const b = t.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 5, clientY: b.top + 5 };
    t.dispatchEvent(new MouseEvent('mousedown', o)); t.dispatchEvent(new MouseEvent('mouseup', o)); t.dispatchEvent(new MouseEvent('click', o));
  }, cls);
  await panelSettled(page, key + ' 패널이 안 멈춘다');
  await page.evaluate((tb) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab);
  await panelSettled(page, key + ' ' + tab + ' 탭 패널이 안 멈춘다');
  return errs;
}
/* 패널 안 보이는 라벨 중 제 글(정확히/앞머리) = t 인 것 전부 잼 */
const labels = (page, re) => page.evaluate((src) => { const { vis, own, m } = window.__le; const R = new RegExp(src);
  return [...document.querySelectorAll('#panel-right *')].filter((e) => vis(e) && R.test(own(e))).map(m); }, re.source);

/* ── 끔 줄(옛 패널) ── */
const OFF = [
  ['cmp', 'component', /^Column 2 ★$/, 'Comparison «Column 2»'],
  ['cdl', 'component', /^Label position$/, 'CardList «Label position»'],
  ['cdl', 'component', /^Fill \(all cards\)$/, 'CardList «Fill (all cards)»'],
  ['chat', 'component', /^Rating$/, 'Chat «Rating»'],
];
for (const [key, tab, re, name] of OFF) test(`끔 ${name} 라벨 글 다 보임(scrollWidth ≤ clientWidth)`, async ({ page }) => {
  const errs = await scene(page, key, { off: true, tab });
  const L = await labels(page, re);
  expect(L.length, `[전제] ${name} 라벨 보임`).toBeGreaterThan(0);
  expect(L.filter((x) => !x.ok), `★${name} 잘림 0 · 잰 ` + JSON.stringify(L)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 끔 · 글 블럭 VAR 칩 Primary·Secondary·Accent — 칩 글 다 보임 + 칩 줄 한 줄(가로 스크롤 허용) */
test('끔 글 블럭 VAR 칩 Primary·Secondary·Accent 글 다 보임 + 칩 줄 한 줄', async ({ page }) => {
  const errs = await scene(page, 'txt', { off: true, tab: 'design' });
  const r = await page.evaluate(() => { const { vis, m } = window.__le;
    const chips = [...document.querySelectorAll('#panel-right .cv-chip')].filter(vis);
    const want = ['Primary', 'Secondary', 'Accent'];
    const lab = chips.map((c) => c.querySelector('.cv-chip-label')).filter((e) => e && want.includes(e.textContent.trim()));
    const row = lab[0]?.closest('.cv-chip')?.parentElement;
    const tops = lab.map((e) => Math.round(e.closest('.cv-chip').getBoundingClientRect().top));
    const chipH = Math.max(...lab.map((e) => e.closest('.cv-chip').getBoundingClientRect().height));
    return { lab: lab.map(m), tops, chipH, rowH: row ? row.getBoundingClientRect().height : null };
  });
  expect(r.lab.map((x) => x.text), '[전제] 칩 셋 보임').toEqual(['Primary', 'Secondary', 'Accent']);
  expect(new Set(r.tops).size, '★칩 줄 한 줄(칩 윗변 같음) · 잰 ' + JSON.stringify(r)).toBe(1);
  expect(r.rowH, '★칩 줄 높이 = 한 줄(칩 높이 + 4 이하) · 잰 ' + JSON.stringify(r)).toBeLessThanOrEqual(r.chipH + 4);
  expect(r.lab.filter((x) => !x.ok), '★칩 글 잘림 0 · 잰 ' + JSON.stringify(r.lab)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 끔 · Coupon 미리보기 «GODITOR 회원 전용» — 다 보이거나, 넘치면 말줄임 + title = 전문 */
test('끔 Coupon 미리보기 «GODITOR 회원 전용» 다 보임(넘치면 말줄임 + title = 전문)', async ({ page }) => {
  const errs = await scene(page, 'cpn', { off: true, tab: 'component' });
  const r = await page.evaluate(() => { const { vis } = window.__le; const T = 'GODITOR 회원 전용';
    const hits = [...document.querySelectorAll('#panel-right *')].filter((e) => vis(e) && e.textContent.trim() === T && ![...e.children].some((k) => k.textContent.trim() === T));
    return hits.map((e) => { const box = [e, ...(function* up(x) { while ((x = x.parentElement) && x.id !== 'panel-right') yield x; })(e)].find((x) => x.clientWidth > 0) || e;
      const cs = getComputedStyle(box); const title = e.title || box.title || e.closest('[title]')?.title || '';
      return { tag: box.tagName, cls: String(box.className).slice(0, 40), sw: box.scrollWidth, cw: box.clientWidth, ellipsis: cs.textOverflow === 'ellipsis', title }; }); });
  expect(r.length, '[전제] 패널 미리보기 글 보임').toBeGreaterThan(0);
  for (const x of r) expect(x.sw <= x.cw || (x.ellipsis && x.title.includes('GODITOR 회원 전용')), '★다 보임 또는 말줄임+title 전문 · 잰 ' + JSON.stringify(x)).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 켬 덧: 36 챗 Component 별점 줄 — 패널 240·200 ── */
for (const w of [null, 200]) test(`켬 챗 별점 줄 «Rating» 다 보임 + 별 미리보기 줄 안(패널 ${w || '240 기본'})`, async ({ page }) => {
  const errs = await scene(page, 'chat', { tab: 'component', panelW: w });
  const r = await page.evaluate(() => { const { vis, own, m } = window.__le;
    const labs = [...document.querySelectorAll('#panel-right *')].filter((e) => vis(e) && own(e) === 'Rating');
    return { pw: Math.round(document.getElementById('panel-right').getBoundingClientRect().width), rows: labs.map((l) => {
      const chk = l.parentElement; const row = chk.parentElement; const rr = row.getBoundingClientRect();
      const rest = [...row.children].filter((k) => k !== chk && vis(k));
      const leaves = rest.flatMap((k) => [k, ...k.querySelectorAll('*')]).filter((e) => vis(e) && e.children.length === 0);
      const right = Math.max(...leaves.map((e) => e.getBoundingClientRect().right));
      return { label: m(l), rowRight: Math.round(rr.right * 10) / 10, starRight: Math.round(right * 10) / 10, nStar: leaves.length, rowCls: String(row.className).slice(0, 40) }; }) }; });
  expect(r.rows.length, '[전제] 별점 줄 보임').toBeGreaterThan(0);
  if (w) expect(r.pw, '[전제] 패널 폭 200 먹음').toBeLessThanOrEqual(202);
  for (const x of r.rows) {
    expect(x.nStar, '[전제] 별 미리보기 보임 · ' + JSON.stringify(x)).toBeGreaterThan(0);
    expect(x.label.ok, '★«Rating» 잘림 0 · 잰 ' + JSON.stringify(x)).toBe(true);
    expect(x.starRight, '★별 마지막 칸 오른끝 ≤ 줄 오른끝 · 잰 ' + JSON.stringify(x)).toBeLessThanOrEqual(x.rowRight + 0.5);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 켬 = 기록만(이미 고쳐진 줄 · 단언 0) ── */
const REC = [['shp', 'design', 'Stroke 프리셋'], ['ast', 'component', 'Asset Standard'], ['chat', 'design', 'Chat %']];
for (const [key, tab, name] of REC) test(`켬 ${name} 기록만`, async ({ page }) => {
  const errs = await scene(page, key, { tab });
  const over = await page.evaluate(() => { const { vis, own, m } = window.__le;
    return [...document.querySelectorAll('#panel-right *')].filter((e) => vis(e) && own(e) && !/INPUT|TEXTAREA|SELECT/.test(e.tagName)).map(m).filter((x) => !x.ok); });
  test.info().annotations.push({ type: '기록 ' + name, description: JSON.stringify(over) });
  console.log('[기록]', name, JSON.stringify(over));
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 켬 패널 240 · 블럭 01–69 각각 · Design·Component · 접힘 다 폄: .prop-std 안 보이는 .prop-label·.toplab 글 한글 0(지디 판) ──
 *   .prop-std 밖(옛 패널) = 셈 밖 · 빨 = 89b9431b0(표준 안 한글 22 · 35·66·65·33·62·68·21·67) · 블럭 넣기 = _u403-S1(B · boot = 깃발 다 켬 · openBlock) + 빈 번호 덧 */
const U = require('./_u403-S1.js');
const ICON = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10'/></svg>";
Object.assign(U.B, { '49': ['addInfoCardBlock()', 'infocard-block'], '50': ['addInnerCardBlock()', 'innercard-block'], '51': ['addPriceCardBlock()', 'infocard-block'],
  '52': ['addReviewCardBlock()', 'infocard-block'], '53': ['addCountupBlock()', 'infocard-block'], '54': ['addQABlock()', 'qa-block'],
  '60': ["addStickerBlock({shape:'text'})", 'sticker-block'], '61': [`addStickerBlock({shape:'icon',iconName:'mdi:circle',svg:"${ICON}",size:64})`, 'sticker-block'],
  '62': ["addStickerBlock({shape:'coin'})", 'sticker-block'], '63': ["addStickerBlock({shape:'highlightB'})", 'sticker-block'], '64': ["addStickerBlock({shape:'highlight'})", 'sticker-block'],
  '65': ["addStickerBlock({shape:'arrow'})", 'sticker-block'], '66': ["addStickerBlock({shape:'glow'})", 'sticker-block'] });
const NUMS = Object.keys(U.B).filter((n) => /^\d\d$/.test(n) && +n >= 1 && +n <= 69).sort();
const HANGUL = /[\u3131-\u318E\uAC00-\uD7A3]/;
const TOOL_SRC = '@main|ctrl-select';   /* 카탈로그 도구 낱말 꼴(지디 판 ⑤(가)) */
for (const n of NUMS) test(`켬 ${n} .prop-std 안 한글 0(보이는 글·title·aria-label) + 도구 글 0 + Templates 빈칸 글 한글 0 · Design·Component · 접힘 폄`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await U.boot(page);
  await U.openBlock(page, n);
  await panelSettled(page, n + ' 패널이 안 멈춘다');
  const hits = [];
  let seen = 0;
  for (const tab of ['design', 'component']) {
    await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab);
    await panelSettled(page, `${n} ${tab} 탭 패널이 안 멈춘다`);
    for (let k = 0; k < 4; k++) {   /* 접힘 폄 = 패널 안 aria-expanded=false 누름(펴면 새 접힘이 나올 수 있어 몇 바퀴) */
      const c = await page.evaluate(() => { const z = [...document.querySelectorAll('#panel-right [aria-expanded="false"]')].filter((e) => e.getClientRects().length); z.forEach((e) => e.click()); return z.length; });
      if (!c) break; await panelSettled(page, `${n} ${tab} 폄 뒤 패널이 안 멈춘다`);
    }
    /* u40439 ⑵ 넓힘: .prop-std 안 보이는 요소의 제 글 전부 + title + aria-label */
    const r = await page.evaluate(([src, tsrc]) => { const H = new RegExp(src), TOOL = new RegExp(tsrc, 'i');
      const els = [...new Set([...document.querySelectorAll('#panel-right .prop-std')].flatMap((s) => [s, ...s.querySelectorAll('*')]))].filter((e) => e.getClientRects().length > 0);
      const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
      const bad = [];
      for (const e of els) { const t = own(e), ti = e.getAttribute('title') || '', ar = e.getAttribute('aria-label') || '';
        if (H.test(t)) bad.push('text:' + t); if (H.test(ti)) bad.push('title:' + ti); if (H.test(ar)) bad.push('aria:' + ar);
        /* ⑤(가) 카탈로그 도구 낱말(«@main»·«ctrl-select» 꼴) 0 */
        for (const v of [t, ti, ar]) if (TOOL.test(v)) bad.push('tool:' + v); }
      /* ⑤(가) 빈칸 글(placeholder) 한글 0 — .prop-std 안 + Templates 절 */
      const tpl = document.querySelector('#panel-right #blk-tpl-section');
      for (const i of [...document.querySelectorAll('#panel-right .prop-std input, #panel-right .prop-std textarea'), ...(tpl ? tpl.querySelectorAll('input, textarea') : [])])
        if (i.getClientRects().length && H.test(i.placeholder || '')) bad.push('ph:' + i.placeholder);
      return { n: els.length, bad: [...new Set(bad)] }; }, [HANGUL.source, TOOL_SRC]);
    seen += r.n; r.bad.forEach((t) => hits.push(`${tab}:${t}`));
  }
  test.info().annotations.push({ type: `${n} 표준 이름표 수`, description: String(seen) });
  expect(hits, `★${n} .prop-std 안 한글 0(글·title·aria) · 도구 글 0 · 빈칸 글 한글 0 · 잰 ` + JSON.stringify(hits)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});


/* ── 켬 패널 240 덧(지디 판 · 빨 = 89b9431b0) ── */
/* 이름표 상자 = 제 요소(inline 이면 부모) — scroll ≤ client */
const FIT = "(e)=>{const b=getComputedStyle(e).display==='inline'?e.parentElement:e;return {text:e.textContent.trim(),sw:b.scrollWidth,cw:b.clientWidth,ok:b.scrollWidth<=b.clientWidth}}";
/* ① 43 Comparison Component «Column 2 ★» 두 자리(Content 줄 · Column Colors 줄) */
test('켬 43 Comparison «Column 2 ★» 두 자리(Content · Column Colors) 이름표 글 다 보임', async ({ page }) => {
  const errs = await scene(page, 'cmp', { tab: 'component' });
  const L = await page.evaluate((fit) => { const f = (0, eval)(fit); return [...document.querySelectorAll('#panel-right .prop-label, #panel-right .labtxt')].filter((e) => e.getClientRects().length && e.textContent.trim() === 'Column 2 ★')
    .map((e) => ({ ...f(e), sec: e.closest('.prop-section[data-sec]')?.querySelector('.prop-sec-title-text')?.textContent.trim() })); }, FIT);
  expect(L.map((x) => x.sec), '[전제] 두 자리 보임 · ' + JSON.stringify(L)).toEqual(expect.arrayContaining(['Content', 'Column Colors']));
  expect(L.filter((x) => !x.ok), '★«Column 2 ★» 잘림 0 · 잰 ' + JSON.stringify(L)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* ② 29·37·55 열 안 줄(두 칸 줄 · 열 고름) — 세로 정렬 줄 이름표 = «Column vertical align»(한글·«Nest valign» 0) + 글 다 보임 · 29 Columns 줄 이름표 한글 0 + 글 다 보임 */
const NEST = "window.updateGridBlock(b.id,{patchCell:{r:0,c:0,lineIndex:0,type:'duo',gap:8,valign:'top',cols:[{width:50,lines:[{type:'body',text:'a'}]},{width:50,lines:[{type:'body',text:'b'},{type:'body',text:'c'},{type:'body',text:'d'}]}]}});window.__addr={r:0,c:0,li:0,np:'0.0'}";
const GRID = { '29': 'addGridBlock()', '37': 'addInfographicBlock()', '55': 'addDuoBlock()' };
async function nestScene(page, n) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(HELPERS);
  const errs = await bootApp(page); await allOn(page);
  const ok = await page.evaluate(async ([add, cond]) => { const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.deselectAll?.(); const before = new Set(document.querySelectorAll('.grid-block')); window.addSection(); (0, eval)(add);
    let b; for (let i = 0; i < 100 && !b; i++) { b = [...document.querySelectorAll('.grid-block')].filter((e) => !before.has(e)).pop(); if (!b) await new Promise((r) => setTimeout(r, 50)); }
    if (!b) return false; new Function('b', cond)(b); await raf(); window.deselectAll?.(); window.showGridProperties(b, window.__addr); return true; }, [GRID[n], NEST]);
  expect(ok, '[전제] ' + n + ' 그리드 놓임').toBe(true);
  await panelSettled(page, n + ' 패널이 안 멈춘다');
  await page.evaluate(() => { const b = document.querySelector('#panel-right [data-rp-tab="component"]'); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await panelSettled(page, n + ' Component 탭 패널이 안 멈춘다');
  return errs;
}
for (const n of ['29', '37', '55']) test(`켬 ${n} 열 안 줄 세로 정렬 이름표 = «Column vertical align» · 글 다 보임`, async ({ page }) => {
  const errs = await nestScene(page, n);
  const r = await page.evaluate((fit) => { const f = (0, eval)(fit); const g = document.querySelector('#panel-right #grd-nest-valign-group');
    if (!g || !g.getClientRects().length) return null; const row = [...document.querySelectorAll('#panel-right [data-rid], #panel-right .prop-row')].find((r) => r.contains(g) && r !== g && r.querySelector('.labtxt, .prop-label')); const l = row?.querySelector('.labtxt, .prop-label'); return l ? f(l) : { text: null }; }, FIT);
  expect(r, '[전제] 열 세로 정렬 줄 보임').not.toBeNull();
  expect(r.text, '★이름표 글 · 잰 ' + JSON.stringify(r)).toBe('Column vertical align');
  expect(r.ok, '★글 다 보임 · 잰 ' + JSON.stringify(r)).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* ③ 29 Align(grd-halign-group) · 30 Vertical(tbl-valign-group) 단추 셋 = 한 줄(top 같음) · 폭 같음(±1px) · 단추 글 scroll ≤ client
 * ④ 29 Image·Align · 30 Vertical 단추마다 폭 ≥ 안 아이콘(svg) 폭(svg 가 같이 줄면 잴 수 없어 width 속성도 봄) — 빨 89b9431b0 = 29 단추 9.8px · 30 Vertical 세 줄로 쌓임 */
const BTNS = "(g)=>[...g.querySelectorAll('button')].filter((x)=>x.getClientRects().length).map((x)=>{const q=x.getBoundingClientRect(),sv=x.querySelector('svg');const iw=sv?Math.max(sv.getBoundingClientRect().width,parseFloat(sv.getAttribute('width'))||0):0;return {t:x.textContent.trim()||x.title,top:Math.round(q.top),w:Math.round(q.width*10)/10,sw:x.scrollWidth,cw:x.clientWidth,iw:Math.round(iw*10)/10}})";
for (const [n, gid] of [['29', 'grd-halign-group'], ['30', 'tbl-valign-group']]) test(`켬 ${n} ${n === '29' ? 'Align' : 'Vertical'} 단추 셋 한 줄 · 폭 같음 · 글 다 보임 · 폭 ≥ 아이콘`, async ({ page }) => {
  const errs = await onBlock(page, n); await tabTo(page, 'component');
  const B = await page.evaluate(([gid, f]) => { const g = document.getElementById(gid); return g && g.getClientRects().length ? (0, eval)(f)(g) : null; }, [gid, BTNS]);
  expect(B && B.length, '[전제] 단추 셋 보임 · ' + JSON.stringify(B)).toBe(3);
  expect(new Set(B.map((x) => x.top)).size, '★한 줄(top 같음) · 잰 ' + JSON.stringify(B)).toBe(1);
  expect(Math.max(...B.map((x) => x.w)) - Math.min(...B.map((x) => x.w)), '★폭 같음(±1px) · 잰 ' + JSON.stringify(B)).toBeLessThanOrEqual(1);
  expect(B.filter((x) => x.sw > x.cw), '★단추 글 잘림 0 · 잰 ' + JSON.stringify(B)).toEqual([]);
  expect(B.filter((x) => x.iw && x.w < x.iw), '★단추 폭 ≥ 아이콘 폭 · 잰 ' + JSON.stringify(B)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 29 Component 아이콘 단추(Image·Align 등) 폭 ≥ 안 아이콘 폭', async ({ page }) => {
  const errs = await onBlock(page, '29'); await tabTo(page, 'component');
  const B = await page.evaluate((f) => [...document.querySelectorAll('#panel-right .prop-std [data-rid]')].filter((r) => r.getClientRects().length && r.querySelector('button svg'))
    .flatMap((r) => (0, eval)(f)(r).filter((x) => x.iw).map((x) => ({ rid: r.dataset.rid, ...x }))), BTNS);
  expect(B.length, '[전제] 아이콘 단추 보임').toBeGreaterThan(0);
  expect(B.filter((x) => x.w < x.iw), '★단추 폭 ≥ 아이콘 폭 · 잰 ' + JSON.stringify(B)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 대성 표 ko22-labels-261230 d373d886 «빨 시험에 넣을 것» 덧 넷 + 21 빈 상태 글 ── */
const koOf = (page) => page.evaluate((src) => { const H = new RegExp(src); return [...document.querySelectorAll('#panel-right .prop-std .prop-label, #panel-right .prop-std .toplab')].filter((e) => e.getClientRects().length && H.test(e.textContent)).map((e) => e.textContent.trim()); }, HANGUL.source);
async function onBlock(page, n) { await page.setViewportSize({ width: 1500, height: 1100 }); const errs = await U.boot(page); await U.openBlock(page, n); await panelSettled(page, n + ' 패널이 안 멈춘다'); return errs; }
async function tabTo(page, tab) { await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab); await panelSettled(page, tab + ' 탭 패널이 안 멈춘다'); }
async function realClick(page, sel) { const l = page.locator('#panel-right ' + sel).first(); await expect(l, '[전제] ' + sel + ' 보임').toBeVisible(); await l.click(); await panelSettled(page, sel + ' 누른 뒤 패널이 안 멈춘다'); }
test('켬 35 스텝 칩 진짜 클릭 뒤(목록 다시 그림)에도 표준 이름표 한글 0', async ({ page }) => {
  const errs = await onBlock(page, '35'); await tabTo(page, 'component');
  await realClick(page, '[data-step-chip="1"]');
  const ko = [...await koOf(page)]; await tabTo(page, 'design'); ko.push(...(await koOf(page)).map((t) => 'design:' + t));
  expect(ko, '★스텝 2 누른 뒤 한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 33 세로 구분선 = Width %·Alignment 줄 안 보임', async ({ page }) => {
  const errs = await onBlock(page, '33'); await tabTo(page, 'component');
  await realClick(page, '[data-dir="vertical"]');
  const on = await page.evaluate(() => { const b = document.querySelector('#panel-right [data-dir="vertical"]'); return { active: !!b && (b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true'), blk: window.__u4T?.dataset?.dir ?? window.__u4T?.getAttribute('data-orientation') ?? null, w: Math.round(window.__u4T?.getBoundingClientRect().width), h: Math.round(window.__u4T?.getBoundingClientRect().height) }; });
  test.info().annotations.push({ type: '33 세로 누른 뒤', description: JSON.stringify(on) });
  expect(on.active, '[전제] Vertical 단추 켜짐 · ' + JSON.stringify(on)).toBe(true);
  const v = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std [data-rid]')].filter((r) => r.getClientRects().length).map((r) => r.querySelector('.labtxt, .prop-label')?.textContent.trim()).filter((t) => /^(Width %|Alignment|너비 %|정렬)$/.test(t || '')));
  expect(v, '★세로 = 너비 %·정렬 줄 0 · 잰 ' + JSON.stringify(v)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 67 원형 그라데이션 = Direction 줄 안 보임', async ({ page }) => {
  const errs = await onBlock(page, '67'); await tabTo(page, 'component');
  await page.locator('#panel-right #grad-style').selectOption('radial'); await panelSettled(page, 'radial 뒤 패널이 안 멈춘다');
  const st = await page.evaluate(() => ({ v: document.querySelector('#panel-right #grad-style')?.value, bg: getComputedStyle(window.__u4T).backgroundImage.slice(0, 40) + '|' + [...window.__u4T.querySelectorAll('*')].map((e) => getComputedStyle(e).backgroundImage).find((x) => /gradient/.test(x))?.slice(0, 40) }));
  test.info().annotations.push({ type: '67 radial 뒤', description: JSON.stringify(st) });
  expect(st.v, '[전제] Style = radial · ' + JSON.stringify(st)).toBe('radial');
  expect(st.bg, '[전제] 블럭이 원형으로 그려짐 · ' + JSON.stringify(st)).toMatch(/radial-gradient/);
  const v = []; for (const tab of ['design', 'component']) { await tabTo(page, tab);
    v.push(...await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std [data-rid]')].filter((r) => r.getClientRects().length).map((r) => r.querySelector('.labtxt, .prop-label')?.textContent.trim()).filter((t) => /^(Direction|방향)$/.test(t || '')))); }
  expect(v, '★원형 = 방향 줄 0 · 잰 ' + JSON.stringify(v)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [n, sel, what] of [['62', '[data-coin-metal="custom"]', 'Custom 재질'], ['65', '[data-arrow-kind="curve"]', '곡선(Bend)']]) test(`켬 ${n} ${what} 상태에서도 표준 이름표 한글 0`, async ({ page }) => {
  const errs = await onBlock(page, n); await tabTo(page, 'component');
  await realClick(page, sel);
  const ko = (await koOf(page)).map((t) => 'component:' + t); await tabTo(page, 'design'); ko.push(...(await koOf(page)).map((t) => 'design:' + t));
  expect(ko, `★${what} 한글 0 · 잰 ` + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 21 아이콘 빈 상태 글 = «No icon»', async ({ page }) => {
  const errs = await onBlock(page, '21'); await tabTo(page, 'component');
  const t = await page.evaluate(() => { const r = document.querySelector('#panel-right [data-rid="icn-name-label"]'); return r && r.getClientRects().length ? r.querySelector('.prop-label, .labtxt')?.textContent.trim() ?? r.textContent.trim() : null; });
  expect(t, '★빈 상태 글 · 잰 ' + JSON.stringify(t)).toBe('No icon');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 덧(지디 판 · 빨 d97204ab4 · 초 bcd242231) ── */
/* ① 그리드 29·37·55 칸(셀)·행·열·열 안 줄 고른 장면 + 표 30(블럭·칸) — .prop-std 안 이름표 한글 0 · 고름 = 캔버스 진짜 클릭(행 = 블럭 고름) */
const NEST2 = "window.updateGridBlock(b.id,{patchCell:{r:0,c:0,lineIndex:0,type:'duo',gap:8,valign:'top',cols:[{width:50,lines:[{type:'body',text:'a'}]},{width:50,lines:[{type:'body',text:'b'},{type:'body',text:'c'}]}]}})";
async function koBothTabs(page) { const ko = []; for (const tab of ['design', 'component']) { await tabTo(page, tab); ko.push(...(await koOf(page)).map((t) => tab + ':' + t)); } return ko; }
for (const n of ['29', '37', '55']) for (const what of ['행', '칸', '열', '열 안 줄']) test(`켬 ${n} 그리드 ${what} 고름 — 표준 이름표 한글 0`, async ({ page }) => {
  const errs = await onBlock(page, n);
  if (what !== '행') {
    await page.evaluate((c) => { const b = window.__u4T; new Function('b', c)(b); }, NEST2); await panelSettled(page, '중첩 뒤 패널이 안 멈춘다');
    const sel = { '칸': '.grd-cell', '열': '.grd-nested-col', '열 안 줄': '.grd-nested-col .grd-line' }[what];
    const id = await page.evaluate(() => window.__u4T.id);
    const l = page.locator(`#${id} ${sel}`).last(); await expect(l, '[전제] ' + sel + ' 보임').toBeVisible(); await l.click(); await panelSettled(page, what + ' 누른 뒤 패널이 안 멈춘다');
  }
  const crumb = await page.evaluate(() => document.querySelector('#panel-right .prop-breadcrumb')?.textContent.trim());
  const ko = await koBothTabs(page);
  test.info().annotations.push({ type: n + ' ' + what + ' crumb', description: String(crumb) });
  expect(ko, `★${n} ${what} 고름 한글 0 · crumb ${crumb} · 잰 ` + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const n of ['30', 'x:showTableCellProperties']) test(`켬 표 30 ${n === '30' ? '블럭' : '칸'} 고름 — 표준 이름표 한글 0`, async ({ page }) => {
  const errs = await onBlock(page, n);
  const ko = n === '30' ? await koBothTabs(page) : (await koOf(page)).map((t) => 'cell:' + t);
  expect(ko, '★표 30 한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* ② 12 인용구 Component Layout(qt-layout-group)·Align(qt-valign-group) 단추 — 글 scroll ≤ client · 폭 ≥ 아이콘 · 단추 글 = One line·Stack·Pre·Post */
test('켬 12 인용구 Layout·Align 단추 글 다 보임 · 폭 ≥ 아이콘 · 글 = One line·Stack·Pre·Post', async ({ page }) => {
  const errs = await onBlock(page, '12'); await tabTo(page, 'component');
  const G = await page.evaluate((f) => ['qt-layout-group', 'qt-valign-group'].map((id) => { const g = document.getElementById(id); return g && g.getClientRects().length ? (0, eval)(f)(g) : null; }), BTNS);
  expect(G[0], '[전제] Layout 단추 보임').not.toBeNull();
  expect(G[1], '[전제] Align 단추 보임').not.toBeNull();
  const all = [...G[0], ...G[1]];
  expect(all.filter((x) => x.sw > x.cw), '★단추 글 잘림 0 · 잰 ' + JSON.stringify(G)).toEqual([]);
  expect(all.filter((x) => x.iw && x.w < x.iw), '★단추 폭 ≥ 아이콘 폭 · 잰 ' + JSON.stringify(G)).toEqual([]);
  const txt = await page.evaluate(() => ['qt-layout-group', 'qt-valign-group'].flatMap((id) => [...document.getElementById(id).querySelectorAll('button')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()).filter(Boolean)));
  expect([...txt].sort(), '★단추 글 · 잰 ' + JSON.stringify(txt)).toEqual(['One line', 'Post', 'Pre', 'Stack']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── srv-탑 덧 3자리(지디 판 261230 · 기대 먼저 grade-in/미카사2-expect-reroll-lock-annot-261230.md 4bc066ff) · 빨 = 6c9c3d966 ── */
const btnOf = (page, rid) => page.evaluate((r) => { const row = document.querySelector(`#panel-right [data-rid="${r}"]`); if (!row || !row.getClientRects().length) return null;
  const b = row.matches('button') ? row : row.querySelector('button, label, .ui-check'); return b ? { text: b.textContent.trim(), aria: b.getAttribute('aria-label'), inAria: b.querySelector('input[aria-label]')?.getAttribute('aria-label') ?? null, title: b.title } : { text: null }; }, rid);   /* inAria = 단추 안 input 의 aria-label(G3 B 뒤 재는 자리 고침 · 지디 판 ④) */
test('켬 주석 Design Fill 줄 이름표 = «Text»', async ({ page }) => {
  const errs = await onBlock(page, 'x:showAnnotationProperties'); await tabTo(page, 'design');
  const L = await page.evaluate(() => { const S = [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"]')].find((s) => s.getClientRects().length); if (!S) return null;
    return [...S.querySelectorAll('.prop-label, .labtxt, .prop-field-label')].filter((e) => e.getClientRects().length && !e.closest('.prop-sec-head, .prop-section-title')).map((e) => e.textContent.trim()).filter(Boolean); });
  expect(L, '[전제] Fill 절 보임').not.toBeNull();
  expect(L, '★Fill 줄 이름표 · 잰 ' + JSON.stringify(L)).toEqual(['Text']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [n, rid] of [['62', 'stk-coin-reroll'], ['65', 'stk-arrow-reroll']]) test(`켬 ${n} 다시 뽑기 단추 글 = «Reroll»`, async ({ page }) => {
  const errs = await onBlock(page, n); await tabTo(page, 'component');
  /* G3 B 뒤 장면 고침 · 지디 판 ③(단언 무변): 65 다시 섞기 줄은 앱에서 hand 꼴에서만 보임 → hand 로 세운 뒤 봄(A 가 잰 건 straight 의 빈 std 줄 껍데기 · 99132c6d4 가 그것을 숨김) */
  if (n === '65') { await page.locator('#panel-right [data-arrow-kind="hand"]').first().click(); await expect.poll(() => btnOf(page, rid), '[전제] hand 뒤 ' + rid + ' 줄 섬').not.toBeNull(); }
  const b = await btnOf(page, rid);
  expect(b, '[전제] ' + rid + ' 줄 보임').not.toBeNull();
  expect(b.text, '★단추 글 · 잰 ' + JSON.stringify(b)).toBe('Reroll');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 62 각도 잠금 단추 글·aria-label = «Lock angle»', async ({ page }) => {
  const errs = await onBlock(page, '62'); await tabTo(page, 'component');
  const b = await btnOf(page, 'stk-coin-lock');
  expect(b, '[전제] stk-coin-lock 줄 보임').not.toBeNull();
  expect(b.text, '★단추 글 · 잰 ' + JSON.stringify(b)).toBe('Lock angle');
  expect(b.inAria, '★aria-label(단추 안 input · G3 B 뒤 재는 자리 고침 · 지디 판 ④ · 기대 뜻 무변) · 잰 ' + JSON.stringify(b)).toBe('Lock angle');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── srv-탑 도형 자리 넷(기대 먼저 grade-in/미카사2-expect-shape4-261230.md d5ec71a2 · 카탈로그 @lbl 영어) · 빨 = 6c9c3d966 ──
 *   판정: 33·34·45 → f8(f3 몫) · 46 → f3(f7 몫) */
const koIn = (page, sel, withOpt = false) => page.evaluate(([sel, src, withOpt]) => { const H = new RegExp(src); const out = []; let n = 0;
  for (const root of document.querySelectorAll(sel)) { if (!root.getClientRects().length) continue; n++;
    for (const e of [root, ...root.querySelectorAll('*')]) { if (!e.getClientRects().length && e.tagName !== 'OPTION') continue;
      if (e.tagName === 'OPTION' && !withOpt) continue;
      const t = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').trim();
      for (const [k, v] of [['text', t], ['title', e.getAttribute('title') || ''], ['aria', e.getAttribute('aria-label') || '']]) if (H.test(v)) out.push(k + ':' + v); } }
  return { n, ko: [...new Set(out)] }; }, [sel, HANGUL.source, withOpt]);
test('켬 33 구분선 정렬 단추 셋 한글 0(글·title·aria) [판정 f8]', async ({ page }) => {
  const errs = await onBlock(page, '33'); await tabTo(page, 'component');
  const nb = await page.evaluate(() => [...(document.querySelector('#panel-right #dvd-align-group, #panel-right [data-rid="dvd-align-group"]')?.querySelectorAll('button') || [])].filter((b) => b.getClientRects().length).length);
  expect(nb, '[전제] 정렬 단추 셋 보임').toBe(3);
  const r = await koIn(page, '#panel-right [data-rid="dvd-align-group"]');
  expect(r.ko, '★한글 0 · 잰 ' + JSON.stringify(r)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 34 프리셋 단추 title 한글 0(글·aria 도) [판정 f8]', async ({ page }) => {
  const errs = await onBlock(page, '34'); const ko = []; let n = 0;
  for (const tab of ['design', 'component']) { await tabTo(page, tab); const r = await koIn(page, '#panel-right .prop-preset-btn, #panel-right .gap-preset-btn'); n += r.n; ko.push(...r.ko.map((x) => tab + ':' + x)); }
  expect(n, '[전제] 프리셋 단추 보임').toBeGreaterThan(0);
  expect(ko, '★한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 45 말꼬리 Tail 줄 셋 한글 0(이름표·단추·title·aria·고르개) [판정 f8]', async ({ page }) => {
  const errs = await onBlock(page, '45'); const ko = []; let n = 0;
  for (const tab of ['design', 'component']) { await tabTo(page, tab); const r = await koIn(page, '#panel-right .prop-std [data-rid*="tail" i], #panel-right .prop-std [data-rid^="brg-"]', true); n += r.n; ko.push(...r.ko.map((x) => tab + ':' + x)); }
  expect(n, '[전제] Tail 줄 셋 이상 보임').toBeGreaterThanOrEqual(3);
  expect(ko, '★한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 46 레이디얼 Component 이름표·고르개 글 한글 0 + 영어 여덟 [판정 f3]', async ({ page }) => {
  const errs = await onBlock(page, '46'); await tabTo(page, 'component');
  const r = await koIn(page, '#panel-right .prop-std', true);
  const words = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std *')].filter((e) => e.getClientRects().length || e.tagName === 'OPTION').map((e) => [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').trim()).filter(Boolean));
  const want = ['Label', 'Cell size', 'Radius', 'Start angle', 'Center', 'Size', 'Center X', 'Position'];
  expect(r.ko, '★한글 0 · 잰 ' + JSON.stringify(r.ko)).toEqual([]);
  expect(want.filter((w) => !words.includes(w)), '★영어 여덟 다 보임 · 잰 ' + JSON.stringify(words)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── srv-탑 f3 en 자리 덧(기대 먼저 grade-in/미카사2-expect-f3en-261230.md ecbd50af · 낱말 rp/ans-common-words-261230.md 0fe56568) · 빨 = 6c9c3d966 · [판정 f8] ── */
async function koTabs(page, n, sel = '#panel-right .prop-std') { const errs = await onBlock(page, n); const ko = []; let N = 0;
  for (const tab of ['design', 'component']) { await tabTo(page, tab); const r = await koIn(page, sel, true); N += r.n; ko.push(...r.ko.map((x) => tab + ':' + x)); } return { errs, ko, N }; }
const optsOf = (page, re) => page.evaluate((src) => { const R = new RegExp(src); return [...document.querySelectorAll('#panel-right .prop-std select')].map((s) => [...s.options].map((o) => o.textContent.trim())).filter((o) => o.some((t) => R.test(t))); }, re.source);
test('켬 44 월계수 한글 0 + 접기 title = Expand·Collapse 하나씩 [판정 f8]', async ({ page }) => {
  const { errs, ko, N } = await koTabs(page, '44');
  expect(N, '[전제] .prop-std 보임').toBeGreaterThan(0);
  expect(ko, '★한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  const both = await page.evaluate(() => [...document.querySelectorAll('#panel-right [title]')].map((e) => e.title).filter((t) => /Expand/.test(t) && /Collapse/.test(t)));
  expect(both, '★Expand·Collapse 한 title 에 함께 0 · 잰 ' + JSON.stringify(both)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 27 별 별점·가림 title 포함 한글 0 [판정 f8]', async ({ page }) => {
  const { errs, ko, N } = await koTabs(page, '27');
  expect(N, '[전제] .prop-std 보임').toBeGreaterThan(0);
  expect(ko, '★한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 75 Page 내보내기 줄 보이는 글·title 한글 0(글 단언 0) [판정 f8]', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 }); const errs = await U.boot(page);
  await page.evaluate(() => { document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected')); window.deselectAll?.(); }); await panelSettled(page, '페이지 패널이 안 멈춘다');
  const has = await page.evaluate(() => /Export|내보내기/i.test(document.getElementById('panel-right').innerText));
  expect(has, '[전제] 페이지 패널 내보내기 줄 보임').toBe(true);
  const r = await koIn(page, '#panel-right');
  const ex = await page.evaluate((src) => { const H = new RegExp(src); const rows = [...document.querySelectorAll('#panel-right *')].filter((e) => e.getClientRects().length && /Export|내보내기/i.test([...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('') + (e.title || '')));
    return rows.flatMap((e) => { const row = e.closest('[data-rid], .prop-row, .prop-section') || e; return [...row.querySelectorAll('*'), row].flatMap((x) => [[...x.childNodes].filter((y) => y.nodeType === 3).map((y) => y.textContent).join('').trim(), x.title || '']).filter((t) => H.test(t)); }); }, HANGUL.source);
  test.info().annotations.push({ type: '75 패널 전체 한글(기록)', description: JSON.stringify(r.ko.slice(0, 30)) });
  expect([...new Set(ex)], '★내보내기 줄 한글 0 · 잰 ' + JSON.stringify([...new Set(ex)])).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 46 레이디얼 두 탭 한글 0 + 꼴·선 option 영어 [판정 f8]', async ({ page }) => {
  const { errs, ko } = await koTabs(page, '46');
  expect(ko, '★한글 0 · 잰 ' + JSON.stringify(ko)).toEqual([]);
  await tabTo(page, 'component'); const all = []; for (const tab of ['design', 'component']) { await tabTo(page, tab); all.push(...(await optsOf(page, /./)).flat()); }
  const want = ['Circle', 'Arc', 'Triangle', 'Square', 'Pentagon', 'Hexagon', 'Heptagon', 'Octagon', 'None', 'Orbit (circle)', 'Outline (polygon)', 'Spokes'];
  expect(want.filter((w) => !all.includes(w)), '★꼴·선 option 영어 다 · 잰 ' + JSON.stringify(all)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 33 정렬 단추 글 = Left·Center·Right · 45 이름표 Curve [판정 f8]', async ({ page }) => {
  const errs = await onBlock(page, '33'); await tabTo(page, 'component');
  const t = await page.evaluate(() => [...(document.querySelector('#panel-right [data-rid="dvd-align-group"]')?.querySelectorAll('button') || [])].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim()));
  expect(t, '★33 정렬 단추 글 · 잰 ' + JSON.stringify(t)).toEqual(['Left', 'Center', 'Right']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 45 말꼬리 곡률 이름표 = Curve [판정 f8]', async ({ page }) => {
  const errs = await onBlock(page, '45'); const L = [];
  for (const tab of ['design', 'component']) { await tabTo(page, tab); L.push(...await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std .prop-label, #panel-right .prop-std .labtxt')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()))); }
  expect(L, '★Curve 이름표 보임 · 잰 ' + JSON.stringify(L)).toContain('Curve');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── srv-탑 공용 짓개 한글(기대 먼저 grade-in/미카사2-expect-common-ko-261230.md ea9c1688 · 대성 ans-common-words 공용 몫) · 빨 = 6c9c3d966 켬 · [판정 f7] ── */
const COMMON_KO = /세로 자리는 흐름 차례가 정해요|비율 사슬|너비가 줄 폭에 맞춰져|모서리 따로|이 칸을 받지 않아요|숨기기 — 곧 지원|위치\(안쪽·가운데·바깥\)|펼치기|접기/;
const commonIn = (page) => page.evaluate((src) => { const R = new RegExp(src); const out = [];
  for (const e of document.querySelectorAll('#panel-right *')) { if (!e.getClientRects().length) continue;
    const t = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').trim();
    for (const [k, v] of [['text', t], ['title', e.getAttribute('title') || ''], ['aria', e.getAttribute('aria-label') || '']]) if (R.test(v)) out.push(k + ':' + v); }
  return [...new Set(out)]; }, COMMON_KO.source);
async function commonTabs(page) { const hit = []; for (const tab of ['design', 'component']) { await tabTo(page, tab); hit.push(...(await commonIn(page)).map((x) => tab + ':' + x)); } return hit; }
for (const n of ['01', '22', '36', '62']) test(`켬 ${n} 공용 짓개 한글 0(회전 흐름·펼치기/접기·비율 사슬·모서리·받지 않아요·Fill 숨기기·Stroke 위치) [판정 f7]`, async ({ page }) => {
  const errs = await onBlock(page, n);
  const hit = await commonTabs(page);
  expect(hit, '★공용 한글 0 · 잰 ' + JSON.stringify(hit)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('켬 75 Page 공용 짓개 한글 0 [판정 f7]', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 }); const errs = await U.boot(page);
  await page.evaluate(() => window.deselectAll?.()); await panelSettled(page, '페이지 패널이 안 멈춘다');
  const hit = await commonIn(page);
  expect(hit, '★공용 한글 0 · 잰 ' + JSON.stringify(hit)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('끔 대조 01·22·36·62 옛 패널 공용 한글 남음(≥1) [판정 f7]', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: offOverlay() });
  const per = {};
  for (const n of ['01', '22', '36', '62']) { await U.openBlock(page, n); await panelSettled(page, n + ' 끔 패널이 안 멈춘다'); per[n] = await commonTabs(page); }
  test.info().annotations.push({ type: '끔 공용 한글', description: JSON.stringify(per) });
  expect(Object.values(per).flat().length, '★끔 = 옛 한글 남음 · 잰 ' + JSON.stringify(per)).toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

