/* rpqa-q326c-flow-align-r1.dom.spec.js — 0.9.14 326 덧 회송(지디 적대 리뷰 1회차 · ~/.gd-work/reviews/326-r1-261202.md · 탑 261202) 결함 다섯
 *   ① 글 정렬 단추(Typography)·⌥A/S/D 가 alignSelf 만 쓰고 키 안 고침 → Position 은 Right · 상자는 왼쪽
 *   ② 자유 변형(tfCorners) 글에 흐름 정렬 뒤 applyFxFreeTransform 안 부름 → 낡은 translate
 *   ③ 자유 배치 프레임 안 글(절대 요소)인데 산 단추 → 막힘 단추(까닭 title)여야
 *   ④ 바깥 .row 를 가까운 글 프레임보다 먼저 잡음 → 줄(모달) 통째 움직임
 *   ⑤ 줄 안 맨 글(옛 여러 칸 .row > .col > 글) — 단추가 줄 margin 을 0 으로 덮음 → 막힘 단추 · 줄 손 0
 *   바탕 장면 = rpqa-q326b 와 같다(빈 섹션 · body 글 'MMMM' · 폭 칸 300 Enter).
 *   ⑥(탑 261202 덧) free→stack 이 글 프레임 alignSelf 를 다시 쓰는 두 자리 = 키 걷음(저장 바이트 바뀌는 길) → 걷힘 · ⌘Z 한 번에 돌아옴
 *   ★빨강 기대(바탕 794891706): R1a · R1b · R2 · R3 · R4 · R5 · R6 */
const { test, expect } = require('@playwright/test');
const { showComp } = require('./_comp-tab.js');   // ★기대 바뀜(C6b 넓은 판 가름 · 366 C 차례 5 — 그 칸 = Component 절 · Design 보기 숨김 → 탭 열고 누름 · 탑 261208)
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

const tfSel = '.frame-block[data-text-frame]';
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection({ skipDefaultBlock: true }); window.deselectAll?.(); window.selectSection?.(sec);
    window.addTextBlock('body');
    const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop();
    tb.id = 'rTb';
    const ce = tb.querySelector('[class^="tb-"]'); ce.textContent = 'MMMM'; delete ce.dataset.isPlaceholder; ce.style.color = '#000000';
    window.deselectAll?.(); window.showTextProperties(tb);
  });
  await page.waitForSelector('#txt-width-number');
  await page.locator('#txt-width-number').fill('300');
  await page.locator('#txt-width-number').press('Enter');
  await expect.poll(() => page.evaluate((s) => document.querySelector(s).offsetWidth, tfSel)).toBe(300);
  return errs;
}
const place = (page) => page.evaluate((tfSel) => {
  const tf = document.querySelector(`#canvas ${tfSel}`); const inner = tf.parentElement;
  const cs = getComputedStyle(inner), ir = inner.getBoundingClientRect(), r = tf.getBoundingClientRect();
  return { key: tf.dataset.align ?? null, L: Math.round(r.left - (ir.left + parseFloat(cs.paddingLeft))), R: Math.round((ir.right - parseFloat(cs.paddingRight)) - r.right) };
}, tfSel);
const side = (p) => (p.L <= 1 ? 'left' : p.R <= 1 ? 'right' : Math.abs(p.L - p.R) <= 1 ? 'center' : `?${p.L}/${p.R}`);
const btn = (page, k) => page.locator(`#panel-right [data-float-align-row] [data-float-align="${k}"]`);
const reopen = (page) => page.evaluate(() => { window.deselectAll?.(); window.showTextProperties(document.getElementById('rTb')); });
const flowUi = (page) => page.evaluate(() => {
  const bs = [...document.querySelectorAll('#panel-right [data-float-align-row] [data-float-align]')];
  return { n: bs.length, dis: bs.filter((b) => b.disabled).length, active: bs.filter((b) => b.classList.contains('active')).map((b) => b.dataset.floatAlign).join() };
});

/* ★기대 바뀜(까닭 = 지디 판정 (a) · 326-r2 · Figma 글 정렬은 상자를 안 움직인다) — Typography 글 정렬 = «글만» · 상자·키·눌린 칸은 Position 이 둔 오른쪽 그대로(옛 기대: 셋 다 왼) */
test('R1a ① Position 오른 → Typography 글 정렬 왼 = 글만 왼 · 상자·키·눌린 칸 오른 그대로', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  expect(side(await place(page)), '전제: 오른쪽').toBe('right');
  await page.locator('#panel-right .prop-align-btn[data-align="left"]').first().click({ timeout: 3000 });
  await reopen(page);
  const p = await place(page);
  const ta = await page.evaluate(() => document.getElementById('rTb').querySelector('[class^="tb-"]').style.textAlign);
  expect({ key: p.key, side: side(p), active: (await flowUi(page)).active, ta }).toEqual({ key: 'right', side: 'right', active: 'r', ta: 'left' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R1b ① Position 오른 → 글 눌러 고름 → ⌥A = 상자·키 왼', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const b = await page.locator(`#canvas ${tfSel}`).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.keyboard.press('Alt+KeyA');
  await expect.poll(async () => { const p = await place(page); return { key: p.key, side: side(p) }; }).toEqual({ key: 'left', side: 'left' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R2 ② 자유 변형 글 — 흐름 정렬 오른 뒤 그림(translate) = 다시 그린 값', async ({ page }) => {
  const errs = await scene(page);
  const ok = await page.evaluate(async () => { const ft = await import('/js/effects-freetransform.js');
    return ft.setFxFreeTransform(document.getElementById('rTb'), [[0, 0], [295.55, -6.78], [548.6, 160.03], [-70.33, 297.92]], { history: false }).ok !== false; });
  expect(ok, '전제: 자유 변형 걸림').toBe(true);
  await reopen(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const r = await page.evaluate((s) => { const tf = document.querySelector(s); const t1 = tf.style.translate;
    window.applyFxFreeTransform(document.getElementById('rTb')); return { key: tf.dataset.align, t1, t2: tf.style.translate }; }, tfSel);
  expect(r.key, '전제: 키 섰다').toBe('right');
  expect(r.t1, JSON.stringify(r)).toBe(r.t2);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 ③ 자유 배치 프레임 안 글(절대 요소) — 흐름 정렬 셋 = 막힘(까닭 title)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((s) => {
    const tf = document.querySelector(s); const inner = tf.parentElement;
    const fr = document.createElement('div'); fr.className = 'frame-block'; fr.id = 'rFree'; fr.dataset.freeLayout = 'true';
    fr.style.cssText = 'position:relative;width:600px;height:300px'; inner.appendChild(fr);
    fr.appendChild(tf); tf.style.position = 'absolute'; tf.style.left = '10px'; tf.style.top = '10px';
  }, tfSel);
  await reopen(page);
  const ui = await flowUi(page);
  const why = await page.evaluate(() => document.querySelector('#panel-right [data-float-align-row] [data-float-align]')?.title || '');
  expect({ n: ui.n, dis: ui.dis, why: why.length > 0 }).toEqual({ n: 3, dis: 3, why: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R4 ④ 줄(.row) 안 글 프레임 — 오른 = 글 프레임만 옮김 · 줄 키·margin 손 0', async ({ page }) => {
  const errs = await scene(page);
  const m0 = await page.evaluate((s) => {
    const tf = document.querySelector(s); const inner = tf.parentElement;
    const row = document.createElement('div'); row.className = 'row'; row.id = 'rRow';
    row.style.cssText = 'display:flex;flex-direction:column;width:600px;margin:0 auto'; inner.appendChild(row); row.appendChild(tf);
    return row.style.margin;
  }, tfSel);
  await reopen(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const r = await page.evaluate((s) => { const row = document.getElementById('rRow'); return { rowKey: row.dataset.align ?? null, rowMargin: row.style.margin, rowSelf: row.style.alignSelf, tfKey: document.querySelector(s).dataset.align ?? null }; }, tfSel);
  expect(r).toEqual({ rowKey: null, rowMargin: m0, rowSelf: '', tfKey: 'right' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★기대 바뀜(까닭 = 지디 리뷰 1회차 ④⑤) — 326 덧(794891706)이 «산 단추»로 살렸던 줄 안 맨 글의 흐름 정렬 셋(l·c·r 3칸)을 다시 막는다(까닭 title) · 그 칸에선 키가 줄에 박혀 줄째 움직이고 margin 을 덮었다 */
test('R5 ⑤ 옛 여러 칸 줄 안 맨 글(.row > .col > 글) — 막힘 단추 · 줄 margin 손 0', async ({ page }) => {
  const errs = await scene(page);
  const m0 = await page.evaluate((s) => {
    const tf = document.querySelector(s); const inner = tf.parentElement; const tb = document.getElementById('rTb');
    const row = document.createElement('div'); row.className = 'row'; row.id = 'rRow'; row.style.cssText = 'display:flex;margin:0 -20px';
    const col = document.createElement('div'); col.className = 'col'; row.appendChild(col); inner.appendChild(row); col.appendChild(tb); tf.remove();
    return row.style.margin;
  }, tfSel);
  await reopen(page);
  const ui = await flowUi(page);
  if (ui.n && !ui.dis) await btn(page, 'r').click({ timeout: 3000 });
  const margin = await page.evaluate(() => document.getElementById('rRow').style.margin);
  expect({ n: ui.n, dis: ui.dis, margin }).toEqual({ n: 3, dis: 3, margin: m0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R6 ⑥ 키 있던 글 프레임(폭 300 · right) — 프레임 stack→free 뒤 = 키 없음 · ⌘Z 한 번에 키 돌아옴', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const FR = '.frame-block:not([data-text-frame])';
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block');
    const within = (par, fn, sel) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par; const b = new Set(sec.querySelectorAll(sel)); fn(); const e = [...sec.querySelectorAll(sel)].find((x) => !b.has(x)); window._activeFrame = null; return e; };
    const root = within(null, () => window.addFrameBlock({ fullWidth: true }), FR);
    const tf = within(root, () => window.addTextBlock('body', { content: 'MMMM' }), '.text-block').closest('.frame-block[data-text-frame]');
    tf.style.width = '300px'; tf.style.maxWidth = '100%'; tf.dataset.width = '300'; tf.dataset.align = 'right'; tf.style.alignSelf = 'flex-end';
    window.deselectAll(); window.clearHistory?.();
    return { root: root.id, tf: tf.id };
  });
  const L = await page.evaluate((id) => { const it = document.getElementById(id)._layerItem; it.scrollIntoView({ block: 'center' }); const q = it.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, ids.root);
  await page.mouse.click(L[0], L[1]);
  await showComp(page, '#ss-to-free-btn'); await page.locator('#ss-to-free-btn').click(); await expect(page.locator('#ss-to-stack-btn'), '패널이 free 로').toBeVisible();
  const key = () => page.evaluate((id) => document.getElementById(id).dataset.align ?? null, ids.tf);
  /* ★기대 바뀜(까닭 = 지디 리뷰 2회차 ③ · 326-r2) — stack→free 가 alignSelf 지울 때 키도 걷는다(옛 기대: free 로 가도 키 그대로 · free→stack 에서 걷힘) */
  const afterFree = await key();
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).dataset.freeLayout || 'stack', ids.root), '⌘Z = stack 으로').toBe('stack');
  expect({ afterFree, undo: await key() }).toEqual({ afterFree: null, undo: 'right' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
