/* U403 70·71·74 «절 통째 상태 까닭» 양성(지디 261227 (가) · 탑) — 다리 'special:Layout' stateWhy '*'
 * «높이 고정 + 숨은 블럭 n>0 일 때만 Component 절이 보임»(section-pin.js refreshPanel · data-std-comp-sec 절째 display) 이 참인지 실물로:
 *   S0 핀 전(숨은 블럭 0) = Component 몫 절(#sec-pin-hidden-row 든 data-std-comp-sec) 안 보임 — 음성 칸(상태가 꺼지면 없어야)
 *   S1 앱 📌(#sec-pin-btn) 누름 → 키 큰 블럭 하나 더해 넘침 → 섹션 다시 고름 → Component 탭: 그 절·Hidden blocks 줄 보임 · 숨은 수 ≥ 1
 *   S2 산 칸: 전체 보기(#sec-pin-peek-btn) 누르면 aria-pressed true · 핀 해제(#sec-pin-off-btn) 누르면 isPinned false + 그 절 다시 안 보임
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/u403-sec70-pin-comp.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const SEC = () => document.querySelector('#canvas .section-block.selected') || [...document.querySelectorAll('#canvas .section-block')].pop();
const look = () => { const row = document.getElementById('sec-pin-hidden-row'); const cs = row?.closest('.prop-section[data-std-comp-sec]');
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const btn = (id) => { const b = document.getElementById(id); return b ? { vis: vis(b), disabled: !!b.disabled, pressed: b.getAttribute('aria-pressed') } : null; };
  return { row: !!row, inComp: !!cs, compSec: cs?.dataset.stdCompSec || '', secVis: vis(cs), rowVis: vis(row), n: row?.querySelector('.sec-pin-hidden-n')?.textContent || '',
    tab: document.querySelector('#panel-right [data-rp-tab="component"]') ? '있음' : '없음', peek: btn('sec-pin-peek-btn'), off: btn('sec-pin-off-btn') }; };
const compTab = (page) => page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click());

for (const n of ['70']) test(`S 70 높이 고정 + 숨은 블럭 → Component 절 보임(상태 까닭 참)`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  await compTab(page); await settle(page);
  const s0 = await page.evaluate(look); console.log(`[sec70 S0] ${JSON.stringify(s0)}`);
  expect(s0.secVis || s0.rowVis, `★S0 핀 전 = Component 몫 절 안 보임 ${JSON.stringify(s0)}`).toBe(false);

  /* 앱 손: Design 탭 📌 누름 → 넘칠 블럭(고정 px 900) 더함 */
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const pinned = await page.evaluate((SECsrc) => { const sec = (0, eval)(SECsrc)(); const b = document.getElementById('sec-pin-btn'); if (!b) return 'no-btn'; b.click(); return window.sectionPin.isPinned(sec); }, `(${SEC})`);
  expect(pinned, '앱 📌 = 고정됨').toBe(true);
  await page.evaluate((SECsrc) => { const sec = (0, eval)(SECsrc)(); const inner = sec.querySelector('.section-inner') || sec;
    inner.insertAdjacentHTML('beforeend', '<div class="row" id="u403pinRow"><div class="text-block" id="u403pinTall" style="height:900px;background:#ff00aa"><p style="margin:0">숨을 칸</p></div></div>'); }, `(${SEC})`);
  await settle(page);
  await page.evaluate((SECsrc) => { const sec = (0, eval)(SECsrc)(); window.deselectAll?.(); window.selectSection(sec); }, `(${SEC})`); await settle(page);
  await compTab(page); await settle(page);
  const s1 = await page.evaluate(look); const hid = await page.evaluate((SECsrc) => window.sectionPin.hiddenBlocks((0, eval)(SECsrc)()).length, `(${SEC})`);
  console.log(`[sec70 S1] hidden=${hid} ${JSON.stringify(s1)}`);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('sec70-pinned-comp.png') });
  expect(hid, '숨은 블럭 ≥ 1(표본 맞음)').toBeGreaterThan(0);
  expect.soft(s1.inComp, `★S1 Hidden blocks 줄이 Component 몫 절(data-std-comp-sec) 안 ${JSON.stringify(s1)}`).toBe(true);
  expect.soft(s1.secVis && s1.rowVis, `★S1 그 절·줄 보임 ${JSON.stringify(s1)}`).toBe(true);
  expect.soft(Number(s1.n), `★S1 숨은 수 = hiddenBlocks ${hid}`).toBe(hid);
  expect.soft(s1.peek && s1.peek.vis && !s1.peek.disabled, `★S1 전체 보기 단추 보임·산 ${JSON.stringify(s1.peek)}`).toBe(true);
  expect.soft(s1.off && s1.off.vis && !s1.off.disabled, `★S1 핀 해제 단추 보임·산 ${JSON.stringify(s1.off)}`).toBe(true);

  /* S2 산 칸 — 앱 클릭 사건 */
  await page.locator('#sec-pin-peek-btn').click(); await settle(page);
  const pk = await page.evaluate(() => document.getElementById('sec-pin-peek-btn')?.getAttribute('aria-pressed'));
  expect.soft(pk, '★S2 전체 보기 누름 = aria-pressed true').toBe('true');
  await page.locator('#sec-pin-off-btn').click(); await settle(page);
  const s2 = await page.evaluate((SECsrc) => ({ pinned: window.sectionPin.isPinned((0, eval)(SECsrc)()), ...(() => { const row = document.getElementById('sec-pin-hidden-row'); const cs = row?.closest('.prop-section[data-std-comp-sec]'); const r = cs?.getBoundingClientRect(); return { secVis: !!r && r.width > 0 && r.height > 0 }; })() }), `(${SEC})`);
  console.log(`[sec70 S2] peek=${pk} ${JSON.stringify(s2)}`);
  expect.soft(s2.pinned, '★S2 핀 해제 누름 = 고정 풀림').toBe(false);
  expect.soft(s2.secVis, '★S2 풀린 뒤 Component 몫 절 다시 안 보임').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
