/* chat-fill-labels-red-f4.dom.spec.js — ⑫⑬ 빨 시험(지디 판 · 짓는 손 f4 · 돌리는 손 다른 손)
 * 기대 근거 = 옛 패널 = b0bc1ebdd 를 apply.js FAMILY 아홉 false 로 띄운 런타임(f4 잰 261229 · GD1001_ROOT=b0bc + overlay):
 *   ⑫ 챗(36) Design Fill 두 줄 이름표 = «Left fill» · «Right fill»(어느 말풍선인지 갈림) — 8896 켬 = «Color» · «Color»
 *   ⑬ InfoCard 넷(49·51·52·53) 기본 = 칠 빔(«Add fill» 단추만) → 이름표 0 · Step(35) 기본 = 카드 칠 칸 숨음 → 카드 줄 이름표 0 · 배지 줄 이름표 하나
 *     ⇒ 보이는 이름표 수 = 보이는 칠 칸(hex) 수(칸 숨으면 이름표도 숨음) — 8896 켬 = InfoCard «Color» 홀로 1 · Step «Color» 둘(칸 하나)
 *   Step 배지 줄(#stb-num-bg-hex) 이름표 = «Badge fill» = ★지디 판 · 옛과 일부러 다름(옛 «배지 배경») → 끔 양성으로 대조 안 함
 *   모달(38) icon·icon-stack(색 되는 svg 아이콘) Fill 아이콘 색 줄(#mdl-ic-hex) 이름표 = «Icon color» = ★지디 판 261229(옛 «아이콘색» · 8896 켬 «Color») → 끔 양성 없음
 * 장면 = 깃발 그 판 파일 그대로 · 새 섹션에 블럭 놓고 누름 · Design 탭 · 끔 양성 = 하네스 overlay 로 apply.js FAMILY 아홉 false(앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

const BLOCKS = { 38: ['addModalBlock()', 'modal-block'], 36: ['addChatBlock()', 'chat-block'], 49: ['addInfoCardBlock()', 'infocard-block'], 51: ['addPriceCardBlock()', 'infocard-block'], 52: ['addReviewCardBlock()', 'infocard-block'], 53: ['addCountupBlock()', 'infocard-block'], 35: ['addStepBlock()', 'step-block'] };
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const HELPERS = () => { window.__cf = {
  vis: (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden',
  own: (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() }; };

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
    const t = [...document.querySelectorAll('#canvas .' + c)].find((e) => !window.__before.has(e)); window.deselectAll?.();
    t.scrollIntoView({ block: 'center' }); const b = t.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 5, clientY: b.top + 5 };
    t.dispatchEvent(new MouseEvent('mousedown', o)); t.dispatchEvent(new MouseEvent('mouseup', o)); t.dispatchEvent(new MouseEvent('click', o));
  }, cls);
  await panelSettled(page, nn + ' 패널이 안 멈춘다');
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await panelSettled(page, nn + ' Design 탭 패널이 안 멈춘다');
  return errs;
}
/* Fill 절 잼 — 보이는 줄 이름표(절 머리 글 뺌)와 차례 · 보이는 칠 칸(hex) 수 · 칸 id 별 같은 줄 이름표 */
const fillShape = (page) => page.evaluate(() => { const { vis, own } = window.__cf;
  const S = [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"]')].find(vis); if (!S) return null;
  const labs = [...S.querySelectorAll('.prop-field-label, .labtxt, .prop-label')].filter((e) => vis(e) && own(e));
  const hex = [...S.querySelectorAll('input.prop-color-hex')].filter(vis);
  const tok = (v) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;visibility:hidden;width:${v}`; document.body.appendChild(d); const w = d.offsetWidth; d.remove(); return w; };   /* 토큰 → 레이아웃 px(offsetWidth · 배율 무관 · Z3) */ const rowLabel = (id) => { const i = document.getElementById(id); if (!vis(i)) return null; const t = i.getBoundingClientRect();
    const near = labs.map((l) => ({ l, d: Math.abs(l.getBoundingClientRect().top + l.getBoundingClientRect().height / 2 - (t.top + t.height / 2)) })).sort((a, b) => a.d - b.d)[0];
    return near && near.d <= tok('var(--ui-space-3)') ? own(near.l) : null; };   /* 12 = --ui-space-3 */
  return { labels: labs.map(own), hex: hex.map((h) => h.id), badge: rowLabel('stb-num-bg-hex'), icon: rowLabel('mdl-ic-hex') }; });

/* ⑫ 챗 두 줄 이름표 = 옛 글 «Left fill» · «Right fill» */
for (const off of [false, true]) test(`⑫ 36 챗 Fill 두 줄 이름표 = «Left fill» · «Right fill»(갈림)${off ? ' — 끔 양성' : ''}`, async ({ page }) => {
  const errs = await scene(page, 36, { off });
  const f = await fillShape(page);
  expect(f, '[전제] Fill 절 보임').not.toBeNull();
  expect(f.hex, '[전제] 두 말풍선 칠 칸 보임').toEqual(['chb-bg-left-hex', 'chb-bg-right-hex']);
  expect(f.labels, '★Fill 두 줄 이름표 = 어느 말풍선인지 갈리는 옛 글 · 잰 ' + JSON.stringify(f.labels)).toEqual(['Left fill', 'Right fill']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑬ 칠 빔/숨음 = 이름표 홀로 0(보이는 이름표 수 = 보이는 칠 칸 수) */
for (const nn of [49, 51, 52, 53, 35]) for (const off of [false, true]) test(`⑬ ${nn} 칠 ${nn === 35 ? '카드 칸 숨음' : '빔'} = Fill 이름표 홀로 0(이름표 수 = 칠 칸 수)${off ? ' — 끔 양성' : ''}`, async ({ page }) => {
  const errs = await scene(page, nn, { off });
  const f = await fillShape(page);
  expect(f, '[전제] Fill 절 보임').not.toBeNull();
  if (nn === 35) expect(f.hex, '[전제] Step 기본 = 카드 칠 칸 숨음 · 배지 칸만 보임').toEqual(['stb-num-bg-hex']);
  else expect(f.hex, '[전제] InfoCard 기본 = 칠 빔(칸 0)').toEqual([]);
  expect(f.labels.length, `★보이는 이름표 수 = 보이는 칠 칸 수 ${f.hex.length} · 잰 ` + JSON.stringify(f.labels)).toBe(f.hex.length);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑬ Step 배지 줄 이름표 = «Badge fill»(지디 판 · 옛 «배지 배경» 과 일부러 다름 → 끔 양성 없음) */
test('⑬ 35 Step 배지 줄(#stb-num-bg-hex) 이름표 = «Badge fill»', async ({ page }) => {
  const errs = await scene(page, 35);
  const f = await fillShape(page);
  expect(f, '[전제] Fill 절 보임').not.toBeNull();
  expect(f.badge, '★배지 줄 이름표 = «Badge fill» · 잰 ' + JSON.stringify(f.badge) + ' · 줄 이름표 ' + JSON.stringify(f.labels)).toBe('Badge fill');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑫ 모달 icon·icon-stack 아이콘 색 줄 이름표 = «Icon color»(지디 판 · 옛 «아이콘색» 과 일부러 다름 → 끔 양성 없음) */
for (const v of ['icon', 'icon-stack']) test(`⑫ 38 모달 ${v} Fill 아이콘 색 줄(#mdl-ic-hex) 이름표 = «Icon color»`, async ({ page }) => {
  const errs = await scene(page, 38);
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await panelSettled(page, 'Component 탭 패널이 안 멈춘다');
  await page.selectOption('#mdl-variant', v);
  await expect.poll(() => page.evaluate(() => document.querySelector('#canvas .modal-block')?.dataset.variant), { message: '[전제] 모달 변형 = ' + v }).toBe(v);
  expect(await page.evaluate(() => { const m = document.querySelector('#canvas .modal-block'); return !!m.querySelector('.mdl-icon svg') && !m.querySelector('.mdl-icon img'); }), '[전제] 색 되는 아이콘(svg · raster 아님)').toBe(true);
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await panelSettled(page, 'Design 탭 패널이 안 멈춘다');
  const f = await fillShape(page);
  expect(f, '[전제] Fill 절 보임').not.toBeNull();
  expect(f.hex.includes('mdl-ic-hex'), '[전제] 아이콘 색 칸 보임 · 칸 ' + JSON.stringify(f.hex)).toBe(true);
  expect(f.icon, '★아이콘 색 줄 이름표 = «Icon color» · 잰 ' + JSON.stringify(f.icon) + ' · 줄 이름표 ' + JSON.stringify(f.labels)).toBe('Icon color');
  expect(errs, errs.join(' | ')).toEqual([]);
});
