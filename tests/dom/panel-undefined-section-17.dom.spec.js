/* panel-undefined-section-17.dom.spec.js — 0.9.13 현빈QA 16:42 ⑰ «섹션 고르면 패널에 undefined 절(data-sec="undefined" · 제목·몸 undefined)»
 *   원인: js/props/prop-section.js 섹션 패널 sections 배열에 `colorRows ? panelSec('selection', …) : ''` — 고를 글자색이 없는 섹션이면 '' 가 그대로 들어가고
 *   js/props/_panel-frame.js buildPanelHTML 거름이 String(s.html) = "undefined" 라 빈 칸을 못 거름 → 키·제목 undefined 절을 그림(37fc3d54b 261123 부터 · 데이터는 무사).
 *   잰다: 글 블럭 없는 섹션(글자색 줄 0) 고름 → 패널에 data-sec="undefined" 0 · 절 제목에 «undefined» 글자 0 · 대조 = 글 있는 섹션도 0.
 * 빨강 기대: 74ceafe81 = U1 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

for (const withText of [false, true]) {
  test(`U1 섹션 패널에 undefined 절 없음 — 글 블럭 ${withText ? '있음(대조)' : '없음(글자색 줄 0)'}`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (withText) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); sec.id = 'uS';
      sec.querySelectorAll('.text-block, .frame-block[data-text-frame]').forEach((t) => t.closest('.row, .frame-block')?.remove() ?? t.remove());
      if (withText) { window.deselectAll(); window.selectSection(sec); window.addTextBlock('h2'); }
      window.deselectAll();
    }, withText);
    /* 섹션 패널을 직접 연다(selectSection + showSectionProperties) — 섹션 윗가장자리 클릭은 툴바·라벨에 걸려 장면이 흔들렸다(첫 판 b66c54bad 가 바탕에서도 초록 = 못 잼) */
    await page.evaluate(() => { const sec = document.getElementById('uS'); window.deselectAll(); window.selectSection(sec); window.showSectionProperties?.(sec); });
    await expect.poll(() => page.evaluate(() => window.getSelectedSection?.()?.id), { message: '[전제] 섹션 골라짐' }).toBe('uS');
    await page.waitForSelector('#panel-right .prop-section', { state: 'attached' });
    const bad = await page.evaluate(() => ({ undefSec: document.querySelectorAll('#panel-right [data-sec="undefined"]').length,
      undefText: [...document.querySelectorAll('#panel-right .prop-section-title, #panel-right [data-title]')].filter((e) => /undefined/.test(e.textContent + (e.getAttribute('data-title') || ''))).length }));
    expect(bad, '★undefined 절·제목 0').toEqual({ undefSec: 0, undefText: 0 });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
