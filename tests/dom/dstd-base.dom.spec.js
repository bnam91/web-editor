/* dstd-base — P4 바탕 고리 D1(js/dstd/apply.js · _panel-frame.js renderPanel 한 줄)
 * D1 깃발 끔(기본): 글 H1·Body 를 넣고 골랐을 때 패널 [data-std-doc] 0 · propPanel.innerHTML = dstdApply 지운 판과 같음 · serializeProject 바이트 같음
 * 양성대조: 시험 안에서 FAMILY.text = true → [data-std-doc] ≥ 1 · html 달라짐(그 뒤 끔으로 되돌림)
 * H1 = 넣기 메뉴에 H1 줄이 없어 메뉴가 부르는 같은 함수 addTextBlock('h1') · Body = 글 메뉴 «Body» 단추 진짜 누름 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const snap = (page, id) => page.evaluate(({ id, PANEL }) => {
  const b = document.getElementById(id); window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL });

test.describe('dstd 바탕 고리 D1', () => {
  for (const kind of ['h1', 'body']) {
    test(`D1 ${kind} — 끔 = 옛 바이트 · 켬 대조`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      const ids0 = await page.evaluate(async () => { await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); return [...document.querySelectorAll('#canvas .text-block')].map((e) => e.id); });
      if (kind === 'h1') await page.evaluate(() => window.addTextBlock('h1'));
      else { await page.click('#fp-text-dropdown .fp-dropdown-trigger'); await page.click('#fp-text-menu .fp-menu-item:text-is("Body")'); }
      await settle(page);
      const id = await page.evaluate((ids0) => [...document.querySelectorAll('#canvas .text-block')].map((e) => e.id).find((x) => !ids0.includes(x)), ids0);
      expect(id, '새 글 블럭').toBeTruthy();

      const on = await snap(page, id);
      expect(on.std, '끔 = [data-std-doc] 0').toBe(0);
      const keep = await page.evaluate(() => { const f = window.dstdApply; window.__dstdF = f; window.dstdApply = undefined; return !!f; });
      expect(keep).toBe(true);
      const off = await snap(page, id);
      expect(on.html, '끔 = dstdApply 지운 판과 html 같음').toBe(off.html);
      expect(on.proj, '저장 바이트 같음').toBe(off.proj);

      await page.evaluate(() => { window.dstdApply = window.__dstdF; });
      const id2 = id;
      const base = await snap(page, id2);
      await page.evaluate(() => { window.dstdApply.FAMILY.text = true; });
      const ctl = await snap(page, id2);
      await page.evaluate(() => { window.dstdApply.FAMILY.text = false; });
      expect(ctl.std, '양성대조 켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);
      expect(ctl.html, '양성대조 켬 = html 달라짐').not.toBe(base.html);
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
