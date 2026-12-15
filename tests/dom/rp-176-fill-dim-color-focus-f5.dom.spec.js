/* rp-176-fill-dim-color-focus-f5.dom.spec.js — #176(지디 · 현빈 OK «같이 고쳐 · 0.9.15 · 같은 방법») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 s0fill · 앱 0 · train 59e806e1d 위
 *   흐린 칸 다섯 자리 = 지금 누름·포커스 0(pointer-events:none · native disabled):
 *     ① Fill 색 칸 — css/editor-props.css:1551 :is(input,button){pointer-events:none} (흐린 자리 = 여러 고름 그라데이션 섞임 · prop-multisel.js:255)
 *     ② prop-shape.js:712 if (off) n.disabled (가림막 원 = 원 갯수 칸)
 *     ③ prop-text-wireup-align.js:158 아이콘 텍스트 아이콘 색 pick·hex disabled (자리표 아이콘)
 *     ④ prop-label-group.js:36 _lgDimNA 묶음 못 쓰는 칸 전부 disabled (태그 묶음 Typography)
 *     ⑤ prop-grid.js:3473 Width sizing select disabled (떠 있는 그리드)
 *     ⑥ cvbsel-size(단순 카드 카드 고름 · Typography 크기 · 감싼 div pointer-events:none) ⑦ cvb-iconbg-hex(아이콘 모드 Transparent · 까닭 title 없음)
 *     ⑧ 흐린 칸 옆 견본 input type=color native disabled(cvbsel-text-pick · cvb-iconbg-pick) — 조건 = srv COND-176-tpl9-쟝.md
 *   자리마다 흐린 상태에서 진짜 마우스 누름: ★포커스 받음 · ★맨 글자 단축키 안 탐(v·t 쳐도 블럭 수·도구 그대로) · ★aria-disabled=true(자기·조상) · ★까닭 title(누른 자리)
 *     [지킴] 값 안 바뀜(칸 · 블럭) · [양성대조] 흐리지 않은 같은 칸 = 값 바뀜 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function fresh(page) {
  return page.evaluate(async () => { document.getElementById('canvas').querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); return sec.id; });
}
async function add(page, fn, cls, prep) {
  return page.evaluate(async ([fn, cls, prep]) => {
    const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll(`#canvas ${cls}`)); await (new Function(`return (${fn})`))();
    const b = [...document.querySelectorAll(`#canvas ${cls}`)].find((x) => !before.has(x));
    if (prep) await (new Function('b', `return (async () => { ${prep} })()`))(b);
    window.deselectAll(); window.selectBlock?.(b.id); return b.id;
  }, [fn, cls, prep || '']);
}
/* 칸이 사는 탭으로(절 key 꼴 = _comp-tab rpTabFor 와 같은 갈래) */
async function toTabOf(page, sel) {
  const k = await page.evaluate((s) => { const e = document.querySelector(s), c = e && e.closest('#panel-right .prop-section[data-sec]'); if (!c) return null;
    const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; }, sel);
  if (k) await rpTab(page, k);
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await raf(page);
  return k;
}
const valOf = (page, sel) => page.evaluate((s) => document.querySelector(s)?.value ?? null, sel);
const nBlocks = (page) => page.evaluate(() => document.querySelectorAll('#canvas .text-block, #canvas .gap-block').length);

/* 흐린 칸 검사 한 벌 — state = 블럭 값 읽기(문자열) · keys = 값 넣어 보기(글 칸 = 글 + Enter · select = ArrowDown) */
async function dimCheck(page, tag, sel, state, keys, clickSel = sel) {
  const tab = await toTabOf(page, sel);
  const cbox = await page.locator(clickSel).first().boundingBox().catch(() => null);
  const pre = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null;
    return { tag: e.tagName, disabled: !!e.disabled, aria: e.closest('[aria-disabled="true"]')?.getAttribute('aria-disabled') ?? null }; }, sel);
  if (pre) Object.assign(pre, { w: cbox?.width ?? 0, h: cbox?.height ?? 0 });
  console.log(`${tag} DIM PRE`, tab, JSON.stringify(pre));
  expect(pre && pre.w > 0 && pre.h > 0, `[전제] ${tag} 흐린 칸 ${sel} 보임 ${JSON.stringify(pre)}`).toBe(true);
  const box = cbox;
  const px = box.x + box.width / 2, py = box.y + box.height / 2;
  const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return { at: e ? `${e.tagName}#${e.id}.${String(e.className).slice(0, 30)}` : null, title: e?.closest('[title]')?.getAttribute('title') || '' }; }, [px, py]);
  const v0 = await valOf(page, sel), s0 = await state(), n0 = await nBlocks(page);
  await page.mouse.click(px, py); await raf(page);
  const foc = await page.evaluate((s) => { const a = document.activeElement, e = document.querySelector(s); return { active: a ? `${a.tagName}#${a.id}` : null, on: !!e && (a === e || e.contains(a)), aria: !!a?.closest?.('[aria-disabled="true"]') }; }, sel);
  /* 맨 글자 단축키 = editor.js keydown 이 받는 쪽 — 받는 쪽(e.target)이 칸(INPUT·SELECT)이면 단축키 갈래가 빠진다(입력칸 가드). 블럭 고름 중엔 T 가 블럭 몫으로 먹혀 블럭 수만으론 못 잼(probe) */
  await page.evaluate(() => { window.__kt = []; window.__ktH = (e) => { if (e.key === 'v' || e.key === 't') window.__kt.push(`${e.target.tagName}#${e.target.id}`); }; window.addEventListener('keydown', window.__ktH, true); });
  await page.keyboard.press('v'); await page.keyboard.press('t'); await raf(page);
  const kt = await page.evaluate(() => { window.removeEventListener('keydown', window.__ktH, true); return window.__kt; });
  const n1 = await nBlocks(page);
  for (const k of keys) await page.keyboard.press(k);
  await raf(page);
  const v1 = await valOf(page, sel), s1 = await state();
  console.log(`${tag} DIM`, JSON.stringify({ hit, foc, kt, n0, n1, v0, v1, same: s0 === s1 }));
  expect.soft(foc.on, `★${tag} 흐린 칸 누름 = 포커스 받음(지금 ${foc.active})`).toBe(true);
  const fieldId = /^#[\w-]+$/.test(sel) ? sel.slice(1) : '';   // 긴 선택자(④)면 태그만 봄
  expect.soft(kt.length === 2 && kt.every((k) => /^(INPUT|SELECT|TEXTAREA)#/.test(k) && (!fieldId || k.endsWith('#' + fieldId))), `★${tag} 흐린 칸에서 v·t = 칸이 받음(단축키 안 탐 · 받은 쪽 ${JSON.stringify(kt)})`).toBe(true);
  expect.soft(n1, `[지킴] ${tag} v·t 뒤 블럭 수 그대로 ${n0}`).toBe(n0);
  expect.soft(foc.on && foc.aria, `★${tag} 포커스 자리 aria-disabled=true(자기·조상)`).toBe(true);
  expect.soft(hit.title.length > 0, `★${tag} 누른 자리(${hit.at}) = 까닭 title 보임`).toBe(true);
  expect.soft(v1, `[지킴] ${tag} 칸 값 안 바뀜`).toBe(v0);
  expect.soft(s1, `[지킴] ${tag} 블럭 값 안 바뀜`).toBe(s0);
}
/* 양성대조 — 흐리지 않은 같은 칸 = 값 바뀜 */
async function liveCheck(page, tag, sel, state, keys) {
  await toTabOf(page, sel);
  const pre = await page.evaluate((s) => { const e = document.querySelector(s); return e ? { disabled: !!e.disabled, aria: !!e.closest('[aria-disabled="true"]') } : null; }, sel);
  expect(pre && !pre.disabled && !pre.aria, `[양성대조 전제] ${tag} ${sel} 안 흐림 ${JSON.stringify(pre)}`).toBe(true);
  const s0 = await state();
  if (typeof keys === 'function') await keys();
  else { await page.locator(sel).first().click(); await raf(page); for (const k of keys) await page.keyboard.press(k); }
  await raf(page);
  const s1 = await state();
  console.log(`${tag} LIVE`, JSON.stringify({ s0: String(s0).slice(0, 80), s1: String(s1).slice(0, 80) }));
  expect(s1 !== s0, `[양성대조] ${tag} 안 흐린 같은 칸 = 값 바뀜`).toBe(true);
}
const selectAll = ['Meta+a'];
const typed = (s) => [...selectAll, ...s.split(''), 'Enter'];

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1500, height: 1100 }); });

test('#176 ① Fill 색 칸(여러 고름 그라데이션 섞임)', async ({ page }) => {
  const errs = await bootApp(page);
  const mk = (grad) => page.evaluate(async (grad) => {
    document.getElementById('canvas').querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(), out = [];
    for (const mk of ['addFrameBlock', 'addFrameBlock', 'addAssetBlock']) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.frame-block:not([data-text-frame]), .asset-block')); await window[mk]();
      out.push([...sec.querySelectorAll('.frame-block:not([data-text-frame]), .asset-block')].find((x) => !before.has(x)).id); }
    const m = await import('/js/props/_fill-section.js');
    out.forEach((id) => { const it = m.fillKindOf(document.getElementById(id)); it.k.paint(it.block, '#336699'); });
    if (grad) document.getElementById(out[0]).dataset.bg = 'linear-gradient(90deg, #ff0000, #0000ff)';
    window.deselectAll(); out.forEach((id) => document.getElementById(id).classList.add('selected')); window.showFlowMultiSelPanel();
    return out;
  }, grad);
  const st = (ids) => () => page.evaluate((ids) => JSON.stringify(ids.map((id) => { const b = document.getElementById(id); return [b.dataset.bg ?? null, b.style.backgroundColor]; })), ids);
  const live = await mk(false); await raf(page);
  await liveCheck(page, '①', '#msp-fill-hex', st(live), typed('12ab34'));
  const ids = await mk(true); await raf(page);
  expect(await page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="fill"] .prop-color-field')?.getAttribute('aria-disabled')), '[전제] ① 그라데이션 섞임 = 색 칸 흐림').toBe('true');
  await dimCheck(page, '①', '#msp-fill-hex', st(ids), typed('12ab34'));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#176 ② 도형 원 갯수 칸(가림막 = disabled)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const st = (id) => () => page.evaluate((i) => String(document.getElementById(i).dataset.ellipseCount ?? ''), id);
  const live = await add(page, "window.addShapeBlock('ellipse')", '.shape-block');
  await liveCheck(page, '②', '#shape-ellipse-count-num', st(live), typed('3'));
  const id = await add(page, "window.addShapeBlock('ellipse')", '.shape-block', "b.dataset.shapeRedact = 'true';");
  await dimCheck(page, '②', '#shape-ellipse-count-num', st(id), typed('3'));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#176 ③ 아이콘 텍스트 아이콘 색(자리표 = disabled)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const st = (id) => () => page.evaluate((i) => String(document.getElementById(i).dataset.imgSrc ?? ''), id);
  const SVG = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#222222"/></svg>').toString('base64');
  const live = await add(page, 'window.addIconTextBlock()', '.icon-text-block', `window.updateIconTextBlock?.(b.id, { imgSrc: ${JSON.stringify(SVG)} });`);
  await liveCheck(page, '③', '#itb-icon-color-hex', st(live), typed('12ab34'));
  const id = await add(page, 'window.addIconTextBlock()', '.icon-text-block');
  await dimCheck(page, '③', '#itb-icon-color-hex', st(id), typed('12ab34'));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#176 ④ 태그 묶음 못 쓰는 칸(Typography = disabled)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const SEL = '#panel-right .prop-section[data-sec="typography"] input[type="number"], #panel-right .prop-section[data-sec="typography"] input.prop-number';
  const live = await add(page, "window.addTextBlock('body')", '.text-block');
  const stLive = () => page.evaluate((i) => document.getElementById(i).querySelector('[class^="tb-"]').getAttribute('style') || '', live);
  await liveCheck(page, '④', SEL, stLive, typed('31'));
  const id = await add(page, 'window.addLabelGroupBlock()', '.label-group-block, [data-type="label-group"]');
  const st = () => page.evaluate((i) => document.getElementById(i).outerHTML, id);
  await dimCheck(page, '④', SEL, st, typed('31'));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#176 ⑤ 그리드 Width sizing(떠 있음 = disabled)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const st = (id) => () => page.evaluate((i) => { const b = document.getElementById(i); return JSON.stringify({ ...b.dataset, _w: b.style.width }); }, id);
  const live = await add(page, 'window.addGridBlock()', '.grid-block');
  await liveCheck(page, '⑤', '#grd-width-mode', st(live), async () => {
    const other = await page.evaluate(() => [...document.getElementById('grd-width-mode').options].find((o) => !o.selected)?.value);
    await page.locator('#grd-width-mode').selectOption(other); await raf(page); });
  const id = await add(page, 'window.addGridBlock()', '.grid-block', "const m = await import('/js/overlay-float.js'); m.enterFloat(m.posElOf(b));");
  expect(await page.evaluate((i) => document.getElementById(i).dataset.overlayBlock, id), '[전제] ⑤ 그리드 떠 있음').toBe('true');
  await dimCheck(page, '⑤', '#grd-width-mode', st(id), ['ArrowDown', 'ArrowUp', 'Enter']);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* ── 덧 셋(지디 · COND-176-tpl9-쟝) — 단순 카드 ── */
const POP = (page) => page.evaluate(() => { const p = document.querySelector('.goya-cp-popover'); return !!p && !p.hidden; });
async function card(page, prep) { return add(page, 'window.addCanvasBlock()', '.canvas-block', prep); }
const cardState = (id) => (page) => page.evaluate((i) => { const d = document.getElementById(i).dataset; return JSON.stringify([d.cards, d.titleSize, d.descSize, d.iconBg ?? null, d.labelPos ?? null]); }, id);
async function pickOne(page, id) { await page.evaluate((i) => { const b = document.getElementById(i); window.cvbCardSelect(b, [0]); window.showSimpleCardProperties(b); }, id); await raf(page); }

test('#176 ⑥ 단순 카드 고른 카드 Typography 크기(cvbsel-size · 늘 흐림)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  /* [양성대조] 블럭 패널 같은 뜻 칸(제목 크기 cvb-title-number) = 값 바뀜 */
  const live = await card(page);
  await liveCheck(page, '⑥', '#cvb-title-number', () => cardState(live)(page), typed('33'));
  const id = await card(page); await pickOne(page, id);
  await dimCheck(page, '⑥', '#cvbsel-size', () => cardState(id)(page), typed('33'));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#176 ⑦ 단순 카드 아이콘 Fill hex(Transparent = 흐림)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const ICON = "b.dataset.iconMode = 'true'; window.renderCanvas?.(b);";
  const live = await card(page, ICON);
  await liveCheck(page, '⑦', '#cvb-iconbg-hex', () => page.evaluate((i) => JSON.stringify({ ...document.getElementById(i).dataset }), live), typed('#12ab34'));
  const id = await card(page, ICON);
  await toTabOf(page, '#cvb-iconbg-transparent-btn'); await page.locator('#cvb-iconbg-transparent-btn').click(); await raf(page);
  expect(await page.evaluate(() => document.getElementById('cvb-iconbg-hex')?.getAttribute('aria-disabled')), '[전제] ⑦ Transparent 누름 = hex 흐림').toBe('true');
  await dimCheck(page, '⑦', '#cvb-iconbg-hex', () => page.evaluate((i) => JSON.stringify({ ...document.getElementById(i).dataset }), id), typed('#12ab34'));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* ⑧ 견본 color input — 견본 누름 = 포커스가 그 input · 고르개 안 열림 · aria-disabled · 까닭 title · 값 무변 · [양성대조] 안 흐린 견본 = 고르개 열림 */
async function swatchLive(page, tag, sel) {
  await toTabOf(page, sel);
  expect(await page.evaluate((s) => document.querySelector(s)?.disabled, sel), `[양성대조 전제] ${tag} ${sel} 안 흐림`).toBe(false);
  const sw = await page.locator(sel).locator('xpath=..').boundingBox();
  await page.mouse.click(sw.x + sw.width / 2, sw.y + sw.height / 2); await raf(page);
  expect(await POP(page), `[양성대조] ${tag} 안 흐린 견본 누름 = 고르개 열림`).toBe(true);
  await page.keyboard.press('Escape'); await raf(page);
}
test('#176 ⑧a 고른 카드 글자색 견본(cvbsel-text-pick · 라벨 아래 = disabled)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const live = await card(page, "b.dataset.labelPos = 'top'; window.renderCanvas?.(b);"); await pickOne(page, live);
  await swatchLive(page, '⑧a', '#cvbsel-text-pick');
  const id = await card(page); await pickOne(page, id);
  await dimCheck(page, '⑧a', '#cvbsel-text-pick', () => cardState(id)(page), ['Enter', 'Space'], '#cvbsel-text-pick >> xpath=..');
  expect.soft(await POP(page), '★⑧a 흐린 견본 = 고르개 안 열림').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#176 ⑧b 아이콘 Fill 견본(cvb-iconbg-pick · Transparent = disabled)', async ({ page }) => {
  const errs = await bootApp(page); await fresh(page);
  const ICON = "b.dataset.iconMode = 'true'; window.renderCanvas?.(b);";
  await card(page, ICON);
  await swatchLive(page, '⑧b', '#cvb-iconbg-pick');
  const id = await card(page, ICON);
  await toTabOf(page, '#cvb-iconbg-transparent-btn'); await page.locator('#cvb-iconbg-transparent-btn').click(); await raf(page);
  await dimCheck(page, '⑧b', '#cvb-iconbg-pick', () => cardState(id)(page), ['Enter', 'Space'], '#cvb-iconbg-pick >> xpath=..');
  expect.soft(await POP(page), '★⑧b 흐린 견본 = 고르개 안 열림').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
