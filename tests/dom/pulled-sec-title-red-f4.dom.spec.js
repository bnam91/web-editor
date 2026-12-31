/* pulled-sec-title-red-f4.dom.spec.js — 35 Step · 36 Chat 깃발 켬 Design 탭 «끌어온 글자색/선택 색» 절 제목 빨 시험(f4 · 고칠 손 아님 · 판정 다른 손)
 *  뜻(지디 판 · 탑-b 글): Design 탭 끌어온 선택 색 절 제목 = «Selection Colors» 하나 · «Step»·«Chat» 제목 절 Design 에 0 · Component 탭 Step 절 남음
 *  끌어온 절 = data-sec="selection"(data-std-doc section-selection@main) — de7135a77 켬 실측(f4 탐침):
 *    35 Design … selection:«Step» · Component kind:Type · special:«Step» · content · special:Colors
 *    36 Design … selection:«Chat» · Component content
 *  P = Component 탭 Step 절 남음(양성 · 바탕에서도 초) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const B = { 35: ['addStepBlock()', '.step-block', 'Step'], 36: ['addChatBlock()', '.chat-block', 'Chat'] };
let stableN = 0;   // 값 술어 · 프레임마다 다시 부름 · 앞 프레임 innerHTML 과 같으면 참(유닛 waitfn P2 · 지디 판 · 형광펜 가드 고침 꼴)
const stable = (page) => page.waitForFunction((k) => { const h = document.getElementById('panel-right').innerHTML; const same = window[k] === h; window[k] = h; return same; }, `__stStable${++stableN}`, { polling: 'raf', timeout: 20000 });
const titles = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section')].filter((s) => s.getClientRects().length > 0)
  .map((s) => ({ sec: s.dataset.sec || '', t: (s.querySelector('.prop-sec-title-text')?.textContent || '').trim() })));
/* 블럭 만들고 캔버스에서 진짜 클릭으로 고름 → Design 탭 */
async function scene(page, nn) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); });
  await page.evaluate((a) => { (0, eval)('window.' + a); window.deselectAll?.(); }, B[nn][0]);
  const pt = await page.evaluate((s) => { const e = [...document.querySelectorAll('#canvas ' + s)].pop(); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + Math.min(20, r.width / 2), r.top + Math.min(20, r.height / 2)]; }, B[nn][1]);
  await page.mouse.click(pt[0], pt[1]);
  await stable(page);
  expect(await page.evaluate(() => document.querySelector('#panel-right .prop-block-label')?.textContent || ''), `${nn} [전제] 고른 블럭 패널`).toContain(B[nn][2]);
  expect(await page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]')?.getAttribute('aria-selected')), `${nn} [전제] 처음 = Design 탭`).toBe('true');
  return errs;
}
const tab = async (page, t) => { await page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`).click(); await stable(page); };

for (const nn of ['35', '36']) {
  test(`PT ${nn} ${B[nn][2]} Design — 끌어온 선택 색 절 제목 = «Selection Colors» 하나`, async ({ page }) => {
    const errs = await scene(page, nn);
    const t = await titles(page);
    expect(t.filter((s) => s.sec === 'selection').map((s) => s.t), `${nn} Design selection 절 제목`).toEqual(['Selection Colors']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`PT ${nn} ${B[nn][2]} Design — «Step»·«Chat» 제목 절 0`, async ({ page }) => {
    const errs = await scene(page, nn);
    const t = await titles(page);
    expect(t.filter((s) => ['Step', 'Chat'].includes(s.t)).map((s) => `${s.sec}:${s.t}`), `${nn} Design 에 Step·Chat 제목 절`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('PT P 35 Step Component — Step 절 남음(양성)', async ({ page }) => {
  const errs = await scene(page, '35');
  await tab(page, 'component');
  const t = await titles(page);
  expect(t.filter((s) => s.t === 'Step').length, `P Component 탭 Step 절(잰 ${JSON.stringify(t.map((s) => s.sec + ':' + s.t))})`).toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
