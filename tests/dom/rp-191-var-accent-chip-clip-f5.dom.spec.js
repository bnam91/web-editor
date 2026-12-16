/* rp-191-var-accent-chip-clip-f5.dom.spec.js — #191 VAR-ACCENT-CHIP-COL-END-CLIP-01 빨 먼저(f5 시험 손 · train aece5f46a 위 · 앱 0 · 탑 261217)
 *   원문(미카사 EYE-PROPOSALS-0915-9c0570286 ③): VAR 칩 줄 «Accent» 가 열 오른끝에서 잘림 — 지금·시안 둘 다 같음(앞부터) · 자리 = css/editor-props.css .cv-chips(끝 칼럼까지 쓰는 규칙 :93)
 *   ★1440×900(실앱 창 · 패널 기본 폭) · Design 탭 · 보이는 VAR 칩 줄(.cv-chips · 최근 줄 뺌) 마다:
 *     줄 scrollWidth ≤ clientWidth · 마지막 칩(Accent) 오른끝 ≤ 줄 오른끝 · ≤ 패널 몸 보이는 오른끝(스크롤 상자 left + clientWidth)
 *   장면 = 글 블럭 글 색 VAR 줄(#txt-color-chips) · 프레임 Fill VAR 줄(#ss-fill-color-chips) · [전제] 칩 이름에 accent 있음
 *   고정 대기 0 · 잣대만(값 고침 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const mclick = async (page, sel) => { const l = page.locator(sel).first(); if (!(await l.count())) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); const b = await l.boundingBox(); if (!b) return false; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); return true; };
/* 장면 = hf0914-align-red-f4 openBlock 꼴(새 섹션 · add* · 새 블럭 진짜 누름으로 고름) */
async function openBlock(page, add, cls) {
  await page.setViewportSize({ width: 1440, height: 900 }); const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.__gId = el.id; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  await expect.poll(() => page.evaluate(() => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === window.__gId), { message: '[전제] 새 블럭 패널 열림' }).toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  return errs;
}
/* 블럭 바이트 = 고른 표시(selected 등) 뺀 outerHTML · ⌘Z 가 노드를 갈아 끼움 → id 로 다시 잡음
   banner(48) 은 제 style height 만 뺌 = ⌘Z 뒤 height:260px 덧(#262 · 다른 줄) — 이 줄과 섞지 않음 */
const bytes = (page) => page.evaluate(() => { const b = document.getElementById(window.__gId); if (!b) return 'NO-BLOCK';
  const c = b.cloneNode(true); [c, ...c.querySelectorAll('*')].forEach((e) => { e.classList?.remove('selected', 'hover', 'is-hover', 'multi-selected'); if (e.classList && !e.classList.length) e.removeAttribute('class'); });
  if (c.matches('[data-banner-preset]')) c.style.removeProperty('height');
  return c.outerHTML; });
const POS = '#panel-right .prop-section[data-sec="position"]';
const rowBtn = (k) => `${POS} [data-float-align-row] .prop-align-btn[data-float-align="${k}"]`;
async function undoOnce(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('ControlOrMeta+z'); await raf(page); }
/* 한 장면: 누름(진짜 마우스) → 바뀜(전제) → ⌘Z 한 번 → 누르기 전 바이트 */
async function pressUndo(page, what, sel, tab = 'design', prep) {
  await rpTab(page, tab); await raf(page);
  if (prep) await prep(page);
  const s0 = await bytes(page);
  expect(await mclick(page, sel), `[전제] ${what} 단추 ${sel}`).toBe(true); await raf(page);
  const s1 = await bytes(page);
  expect(s1 !== s0, `[전제] ${what} 누름 = 블럭 바뀜`).toBe(true);
  await undoOnce(page);
  return { s0, s2: await bytes(page) };
}
const toChild = (page) => mclick(page, `${POS} [data-align-target-v="child"]`);

const measure = (page, sel) => page.evaluate((sel) => {
  const row = document.querySelector(sel); if (!row || !row.getClientRects().length) return { vis: false };
  const chips = [...row.querySelectorAll(':scope > .cv-chip, .cv-chip:not(.recent)')].filter((c) => c.getClientRects().length);
  const last = chips[chips.length - 1];
  let sc = row.parentElement; while (sc && sc !== document.body && !/(auto|scroll|hidden)/.test(getComputedStyle(sc).overflowX + getComputedStyle(sc).overflowY)) sc = sc.parentElement;
  const sr = sc.getBoundingClientRect(), rr = row.getBoundingClientRect(), lr = last?.getBoundingClientRect();
  return { vis: true, names: chips.map((c) => c.dataset.cvName), lastName: last?.dataset.cvName ?? null, sw: row.scrollWidth, cw: row.clientWidth,
    lastR: lr ? Math.round(lr.right * 10) / 10 : null, rowR: Math.round(rr.right * 10) / 10, bodyR: Math.round((sr.left + sc.clientWidth) * 10) / 10, sc: sc.id || sc.className };
}, sel);
async function check(page, sel, what) {
  await rpTab(page, 'design'); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {});
  const m = await measure(page, sel);
  expect(m.vis, `[전제] ${what} VAR 칩 줄 보임 ${sel}`).toBe(true);
  expect(m.names, `[전제] ${what} 칩에 accent 있음`).toContain('accent');
  expect.soft({ fits: m.sw <= m.cw, lastInRow: m.lastR <= m.rowR + 0.5, lastInBody: m.lastR <= m.bodyR + 0.5 },
    `★${what} 마지막 칩(${m.lastName}) 안 잘림 ${JSON.stringify(m)}`).toEqual({ fits: true, lastInRow: true, lastInBody: true });
}
test('#191 ★글 블럭 글 색 VAR 줄 — 마지막 칩(Accent) 열 끝 안 잘림(1440)', async ({ page }) => {
  const errs = await openBlock(page, "addTextBlock('body')", 'text-block');
  await check(page, '#panel-right #txt-color-chips', '글 색');
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#191 ★프레임 Fill VAR 줄 — 마지막 칩(Accent) 열 끝 안 잘림(1440)', async ({ page }) => {
  const errs = await openBlock(page, 'addFrameBlock()', 'frame-block');
  await check(page, '#panel-right #ss-fill-color-chips', '프레임 Fill');
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
