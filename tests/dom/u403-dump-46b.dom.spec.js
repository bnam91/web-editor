/* u403-dump-46b — 덤프만(판정 0) · component-tab-catalog «ⓐⓑ 46 #rdl-labelcolor — 되돌림» 길 그대로 재현 · 바탕 6ffa1c85c 초 ↔ G1 ccc4cdb06 «Design 탭에서 보임» 빨
 * 베낌(require 0): boot · ST['46'] · openAndLocate(46 · cond '' · PRE 없음) · poke 의 pick(pool 차례 · live() · mark 꼴) — 값 바꿈(fill/click)은 안 함
 * heldByRule 은 뺌 — 읽기만(DOM 손 0) · 단언 = 없음(pageerror 수만 찍음) */
const { test } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SVG2 = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect width='12' height='24' fill='#ff0000'/><rect x='12' width='12' height='24' fill='#0000ff'/></svg>";
const ST = { '46': ['addRadialBlock()', 'radial-block', ''] };
const NN = '46', ID = 'rdl-labelcolor', COND = '', SEL = `[id^="${ID}"]`;

async function boot(page, on) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await page.evaluate((on) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = on; }); }, on);
  return errs;
}
/* openAndLocate 베낌(46 길만 남김: add = addSection + eval · cls ≠ section/grid · openPanelForBlock) — loc 셈 그대로 */
async function openAndLocate(page, nn, cond, sels) {
  const [add, cls, base] = ST[nn];
  return page.evaluate(async ({ add, cls, conds, sels, PNG, SVG2 }) => {
    const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    window.deselectAll?.();
    const before = new Set(document.querySelectorAll('.' + cls));
    let b = null;
    window.addSection(); (0, eval)(add);
    for (let k = 0; k < 200 && !b; k++) { b = [...document.querySelectorAll('.' + cls)].filter((e) => !before.has(e)).pop(); if (!b) await new Promise((r) => setTimeout(r, 50)); }
    if (!b) return { err: 'no block ' + cls };
    window.__addr = null; window.__ctB = b.id;
    for (const c of conds) if (c) new Function('b', 'PNG', 'SVG2', c)(b, PNG, SVG2);
    await raf();
    window.deselectAll?.();
    window.openPanelForBlock(b);
    await raf(); await raf();
    const tabOf = (c) => { const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
      return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; };
    const PART = 'select.prop-select, [data-slot="number"], .prop-color-row, [class*="color-field"], [id$="-hex"], label.ui-check, input[type=checkbox], .prop-align-group, .prop-align-btn, [data-part], .ui-fill, .ui-stroke-std, '
      + 'button.prop-action-btn, .prop-btn, .prop-btn-full, .prop-btn-sm, .prop-btn-danger, .prop-export-btn, input.prop-input, .prop-text, .prop-textarea, .prop-icon-btn, .prop-chain-btn, .prop-count-btn, .prop-type-group, .prop-preset-btn, '
      + '.prop-style-group, .prop-rot-btns, .font-picker-trigger, .prop-cell-card, .cv-chips, .tb-badge, .tpl-reco-chip, .ui-edge-row';
    const loc = sels.map((s) => {
      const all = [...document.querySelectorAll('#panel-right ' + s)];
      const where = all.map((e) => { const c = e.closest('#panel-right .prop-section[data-sec]'); return c ? tabOf(c) : 'out'; });
      const secs = all.map((e) => e.closest('#panel-right .prop-section[data-sec]')?.dataset.sec || 'out');
      const titles = all.map((e) => e.closest('#panel-right .prop-section[data-sec]')?.querySelector('.prop-sec-title-text, .prop-section-title, .prop-sec-head')?.textContent.trim() || '');
      const e = all[0], row = e && (e.closest('.prop-row, .prop-color-row, [data-slot], [data-part], .ui-fill, .ui-stroke-std, .ui-layout, .prop-cell-card, .ui-fill-slot, .prop-type-group, .ui-edge-row') || (e.matches(PART) ? e : null));
      const part = !!e && (e.matches(PART) || !!e.closest(PART) || !!e.querySelector(PART));
      return { s, where, secs, titles, row: !!row, part };
    });
    const pageOpen = !!document.querySelector('#panel-right #page-grid-on');
    return { loc, blk: b.className.slice(0, 60), pageOpen };
  }, { add, cls, conds: [base, cond], sels, PNG, SVG2 });
}
/* poke 의 pick 베낌(Design 탭 누름 · 보이는 짝 먼저 · scrollIntoView · vis · pool · live · mark) + 덤프 덧(vis 를 정한 row 의 꼴) */
const pick = (page, sel) => page.evaluate(async (sel) => {
  const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.click(); await raf();
  document.querySelectorAll('[data-ct-poke]').forEach((x) => x.removeAttribute('data-ct-poke'));
  const all = [...document.querySelectorAll('#panel-right ' + sel)].filter((x) => x.closest('.prop-section[data-sec]'));
  if (!all.length) return { err: '칸 없음' };
  all.sort((a, b) => (b.getClientRects().length > 0) - (a.getClientRects().length > 0));
  const e = all[0]; e.scrollIntoView({ block: 'center' }); await raf();
  const row = e.closest('.prop-row, .prop-color-row, [data-slot], [data-part], .ui-fill, .ui-fill-slot') || e;
  const vis = row.getClientRects().length > 0 && e.getClientRects().length > 0;
  const rowInfo = { tag: row.tagName.toLowerCase(), id: row.id, cls: String(row.className), display: getComputedStyle(row).display, styleAttr: row.getAttribute('style') || '', stdShell: row.hasAttribute('data-std-shell'), rects: row.getClientRects().length, eId: e.id, eRects: e.getClientRects().length };
  const live = (x) => x.getClientRects().length > 0 && !x.matches(':disabled, [readonly]') && !x.closest('[aria-disabled="true"], [data-disabled]');
  const on = (x) => x.matches('.active, .is-active, .selected, .on, [aria-pressed="true"], [aria-checked="true"], [aria-selected="true"]');
  const rowOf = (x) => x.closest('.prop-color-row, .prop-color-field, .prop-row') || x;
  const own = [...new Set(all.flatMap((x) => [x, ...x.querySelectorAll('*')]))];
  const hasLive = own.some((y) => y.matches('select, input:not([type=hidden]):not([type=color]), button, .cv-chip, .prop-color-swatch') && live(y));
  const pool = hasLive ? own : [...new Set([...own, ...all.flatMap((x) => [...rowOf(x).querySelectorAll('*')])])];
  const gp = pool.find((x) => x.matches('[data-grid-picker]')) || all[0].closest('[data-grid-picker]');
  const mark = (x, how, extra = {}) => { x.setAttribute('data-ct-poke', '1'); return { vis, rowInfo, hasLive, poolIds: pool.map((y) => y.id).filter(Boolean), how, id: x.id || x.className, tag: x.tagName.toLowerCase(), type: x.type || '', val: x.value ?? '', idx: x.selectedIndex ?? -1, n: x.options ? x.options.length : 0, max: x.max ?? '', ...extra }; };
  if (gp) {
    const cells = [...gp.querySelectorAll('.grid-picker > *')];
    if (!cells.some((c) => c.getClientRects().length)) { const f = gp.querySelector('[id$="-fold"], [data-part="end-slot"] button, button'); return f && live(f) ? mark(f, 'fold') : { vis, rowInfo, err: '피커 칸 안 보임·접기 단추 없음' }; }
    const c = cells.filter(live).find((c, i) => i >= 9 && !on(c)) || cells.filter(live).find((c) => !on(c));
    if (c) return mark(c, 'click');
  }
  let x = pool.find((y) => y.matches('select') && live(y)); if (x) return mark(x, 'select');
  x = pool.find((y) => y.matches('.cv-chip') && live(y) && !on(y)); if (x) return mark(x, 'click');
  x = pool.find((y) => y.matches('input[type=checkbox], input[type=radio]') && live(y)); if (x) return mark(x, 'click');
  x = pool.find((y) => y.matches('input:not([type=hidden]):not([type=color])') && live(y)); if (x) return mark(x, /hex/.test(x.id) || /^#?[0-9a-f]{6}$/i.test(x.value) ? 'hex' : 'num');
  x = pool.find((y) => y.matches('.prop-color-swatch, [id*="swatch"], [id$="-sw"], [class*="swatch"]') && live(y)); if (x) return mark(x, 'swatch');
  x = pool.find((y) => y.matches('button:not([id$="-open"])') && live(y) && !on(y)) || pool.find((y) => y.matches('button') && live(y)); if (x) return mark(x, 'click');
  return { vis, rowInfo, err: '켜진 칸 없음', html: rowOf(e).outerHTML.replace(/\s+/g, ' ').slice(0, 700) };
}, sel);
/* 탭 하나에서 [id^=rdl-labelcolor] 전부 · 조상 꼴 */
const census = (page, tab, id) => page.evaluate(async ({ tab, id }) => {
  const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`)?.click(); await raf();
  const tabOf = (c) => { const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; };
  return [...document.querySelectorAll(`#panel-right [id^="${id}"]`)].map((e) => {
    const hid = e.closest('[hidden]'), sec = e.closest('.prop-section[data-sec]'), doc = e.closest('[data-std-doc]'), shell = e.closest('[data-std-shell]'), slot = e.closest('.slot[data-k]'), lrow = e.closest('[data-rid]');
    return { id: e.id, tag: e.tagName.toLowerCase(), type: e.type || '', cls: String(e.className), vis: e.getClientRects().length > 0,
      hidden: hid ? { id: hid.id, cls: String(hid.className) } : null, sec: sec ? sec.dataset.sec : null, secTab: sec ? tabOf(sec) : null, secHidden: sec ? sec.hidden : null,
      inRest: !!e.closest('.prop-std-rest'), inDrop: !!e.closest('.prop-std-drop'), stdDoc: doc ? doc.getAttribute('data-std-doc') : null,
      shell: shell ? { cls: String(shell.className), display: getComputedStyle(shell).display, rects: shell.getClientRects().length } : null, slotK: slot ? slot.dataset.k : null, rid: lrow ? lrow.dataset.rid : null };
  });
}, { tab, id });

test('u403-dump-46b — 46 #rdl-labelcolor 카탈로그 길 덤프(판정 0)', async ({ page }) => {
  const perr = [];
  page.on('pageerror', (e) => perr.push(String(e.message || e).slice(0, 200)));
  await boot(page, true);
  const r = await openAndLocate(page, NN, COND, [SEL]);
  const state = await page.evaluate(async () => {
    const b = document.getElementById(window.__ctB);
    let st = null, err = '';
    try { const m = await import('/js/blocks/radial-block.js'); st = m.radialStateOf(b); } catch (e) { err = String(e).slice(0, 200); }   /* 패널과 같은 읽기(prop-radial.js:147 radialStateOf) */
    return { labelPos: st && st.labelPos, labelColor: st && st.labelColor, bg: st && st.bg, marker: st && st.marker, dsLabelPos: b && b.dataset.labelPos, err };
  });
  const p = await pick(page, SEL);   /* 먼저 — catalog 길(openAndLocate → poke) 사이에 다른 탭 누름 0 */
  const designAll = await census(page, 'design', ID);
  const componentAll = await census(page, 'component', ID);
  console.log('[u403-dump-46b] ' + JSON.stringify({ blk: r.blk, err: r.err, pageOpen: r.pageOpen, loc: r.loc && r.loc[0], state, design: designAll, component: componentAll, poke: p, pageerrors: perr.length, perr: perr.slice(0, 3) }));
});
