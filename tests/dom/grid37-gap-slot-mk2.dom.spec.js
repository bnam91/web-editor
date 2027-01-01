/* grid37-gap-slot-mk2.dom.spec.js — 37 인포그래픽 간격 칸(지디 GO · 다리만 · 켬만 · 시험 손 = 미카사2 · 판 f8 · Span 단언 뺌 = 지디 갈음)
 *   흠(대성 one-slot-two 3bd6950f): 켬 다리 chart 'gap:0-1' 한 칸에 행 간격·블럭 간격 둘 → 19·19(끔 63·97) · 끝 잘림.
 *   장면 = 대성 실측: addInfographicBlock() → #grd-rows-number = 2 → addGridChild(b,'body') → openPanelForBlock(b) → Design 탭 · [전제] gridKids(b) = 1.
 *   켬 단언(all-on):
 *     G1 행 간격 상자(#grd-row-gap-number 의 .prop-icon-input) offsetWidth ≥ 제 .slot × 0.8(input 은 아이콘 자리 빼 0.71 이라 상자로 · 대성) · 칸 안 잘림(scrollWidth ≤ clientWidth)
 *     G2 블럭 간격(#grd-child-gap-number) 보임 · 안 잘림 · 진짜 키로 40 → dataset.childGap 40 · .grd-children row-gap·margin-top 40px
 *     + 켬 이름표 «Block gap»(카탈로그 lbl-block-gap · 지디 덧)
 *   끔(all-off) = [measure] + G2 값 먹음. dev 켬 상자 45/90 · 잘림 참 → f3 49be55388 90/90 · 잘림 0. 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');

const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${on}`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 30000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);
/* 폭 = offsetWidth / 제 .slot offsetWidth · 넘침 = scrollHeight / clientHeight(레이아웃 px · Z3) · 누름 = 가운데 점 맨 위 요소가 그 단추 */
const look = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); if (!e) return null; const s = e.closest('.slot');
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
  return { vis: e.getClientRects().length > 0, slot: !!s, w: e.offsetWidth, slotW: s ? s.offsetWidth : null, sh: e.scrollHeight, ch: e.clientHeight, x, y, hit: !!h && (h === e || e.contains(h)) }; }, id);
async function bootMode(page, mode) {
  const on = mode === 'all-on';
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: famOverlay(on) });
  const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === on), `[전제] FAMILY 다 ${on}(${mode})`).toBe(true);
}
function judgeBtn(g, id, mode) {
  console.log(`[measure] ${mode} #${id} ${JSON.stringify(g)}`);
  expect(g && g.vis, `[전제] ${mode} #${id} 보임`).toBe(true);
  expect(g.hit, `★${mode} #${id} 가운데 누름 = 그 단추`).toBe(true);
  if (mode !== 'all-on') return;   // 끔 = 잣대 [measure] 만(켬만 단언 · 지디 판)
  expect(g.slot, `[전제] 켬 #${id} 표준 줄 .slot 안`).toBe(true);
  expect(g.w >= g.slotW * 0.8, `★켬 #${id} 폭 ${g.w} ≥ 제 .slot ${g.slotW} × 0.8`).toBe(true);
  expect(g.sh <= g.ch, `★켬 #${id} 글 안 넘침(scrollHeight ${g.sh} ≤ clientHeight ${g.ch})`).toBe(true);
}

async function scene(page, mode) {
  await bootMode(page, mode);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.__gz = new Set(document.querySelectorAll('*')); });
  await page.evaluate(() => window.addInfographicBlock());
  await expect.poll(() => page.evaluate(() => { window.__b = [...document.querySelectorAll('#canvas .grid-block')].find((e) => !window.__gz.has(e)); return !!window.__b; }), { timeout: 30000, message: '[전제] 37 grid-block 생김' }).toBe(true);
  await page.evaluate(() => { window.deselectAll?.(); window.openPanelForBlock(window.__b); });
  await settle(page, `${mode} 37 고름`);
  await page.waitForSelector('#grd-rows-number', { state: 'attached', timeout: 15000 });
  await page.evaluate(() => { const e = document.getElementById('grd-rows-number'); e.value = '2'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await settle(page, `${mode} 행 2`);
  await page.evaluate(() => window.addGridChild(window.__b, 'body'));
  await expect.poll(() => page.evaluate(() => window.gridKids?.(window.__b)?.length ?? -1), { timeout: 15000, message: '[전제] gridKids(b) = 1(그리드 안 더한 블럭)' }).toBe(1);
  await page.evaluate(() => { window.deselectAll?.(); window.openPanelForBlock(window.__b); });
  await settle(page, `${mode} 다시 엶`);
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.evaluate((e) => e.click()); await settle(page, `${mode} Design 탭`); }
  for (const id of ['grd-row-gap-number', 'grd-child-gap-number']) await page.waitForSelector('#' + id, { state: 'attached', timeout: 15000 });
  await showAny(page, '#grd-row-gap-number');
}
const clip = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); const box = e.closest('.prop-icon-input'), s = (box || e).closest('.slot');
  return { vis: e.getClientRects().length > 0, box: !!box, boxW: box ? box.offsetWidth : null, slot: !!s, slotW: s ? s.offsetWidth : null, sw: e.scrollWidth, cw: e.clientWidth }; }, id);

for (const mode of ['all-on', 'all-off']) {
  test(`G1 ${mode} — 행 간격 상자 ≥ 제 .slot × 0.8 · 칸 안 잘림`, async ({ page }) => {
    await scene(page, mode);
    const g = await clip(page, 'grd-row-gap-number');
    console.log(`[measure] G1 ${mode} ${JSON.stringify(g)}`);
    expect(g.vis, `[전제] ${mode} #grd-row-gap-number 보임`).toBe(true);
    if (mode !== 'all-on') return;
    expect({ box: g.box, slot: g.slot }, '[전제] 켬 상자(.prop-icon-input)·.slot 있음').toEqual({ box: true, slot: true });
    expect(g.boxW >= g.slotW * 0.8, `★켬 행 간격 상자 ${g.boxW} ≥ 제 .slot ${g.slotW} × 0.8`).toBe(true);
    expect(g.sw <= g.cw, `★켬 행 간격 칸 안 잘림(scrollWidth ${g.sw} ≤ clientWidth ${g.cw})`).toBe(true);
  });
  test(`G2 ${mode} — 블럭 간격 보임 · 안 잘림 · 40 → childGap 40 · .grd-children 40px`, async ({ page }) => {
    await scene(page, mode);
    await showAny(page, '#grd-child-gap-number');
    const g = await clip(page, 'grd-child-gap-number');
    console.log(`[measure] G2 ${mode} ${JSON.stringify(g)}`);
    expect(g.vis, `★${mode} #grd-child-gap-number 보임`).toBe(true);
    if (mode === 'all-on') expect(g.sw <= g.cw, `★켬 블럭 간격 칸 안 잘림(scrollWidth ${g.sw} ≤ clientWidth ${g.cw})`).toBe(true);
    /* 이름표 = 칸에서 위로 올라 처음 만나는 잎 글(칸 상자 밖 · 절 닿기 전) · 켬 = 카탈로그 lbl-block-gap «Block gap»(f3 a78e632a5 · 지디 판) */
    const lab = await page.evaluate(() => { const e = document.getElementById('grd-child-gap-number'); const own = e.closest('.prop-icon-input') || e;
      for (let p = own.parentElement; p && !p.matches('.prop-section, #panel-right'); p = p.parentElement) {
        const t = [...p.querySelectorAll('*')].filter((x) => !own.contains(x) && !x.children.length && x.textContent.trim()).map((x) => x.textContent.trim());
        if (t.length) return t; }
      return []; });
    console.log(`[measure] G2 ${mode} label ${JSON.stringify(lab)}`);
    if (mode === 'all-on') expect(lab, '★켬 블럭 간격 이름표 = «Block gap»(카탈로그 lbl-block-gap)').toContain('Block gap');
    const pt = await page.evaluate(() => { const e = document.getElementById('grd-child-gap-number'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; });
    expect(pt.hit, `★${mode} 블럭 간격 칸 가운데 누름 = 그 칸`).toBe(true);
    await page.mouse.click(pt.x, pt.y);
    await page.keyboard.press('Meta+a'); await page.keyboard.type('40'); await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => { const c = window.__b.querySelector('.grd-children'); const cs = c && getComputedStyle(c);
      return { childGap: window.__b.dataset.childGap, rowGap: cs?.rowGap ?? null, marginTop: cs?.marginTop ?? null }; }), { timeout: 10000, message: `★${mode} 블럭 간격 40 먹음` })
      .toEqual({ childGap: '40', rowGap: '40px', marginTop: '40px' });
  });
}
