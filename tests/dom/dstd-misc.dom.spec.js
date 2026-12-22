/* misc(72 여럿 고름 · 75 Page) = 다음 판(블럭 없이 그리는 패널 · famOf(null)) — 첫 판 건너뜀(대성 261223) */
/* dstd-misc — misc 묶음(72 여럿 고름 흐름 갈래 C · 75 페이지) D1~D4 · 꼴 = dstd-base.dom.spec.js
 * 기대값 근거 = 조사 /Users/a1/rp-serve/catalog/docs/dstd/g4.json(72) · g6.json(75) 판정 a/b/c — 지어진 다리에서 뽑지 않음
 * ⚠️두 패널은 renderPanel(null) — apply.js famOf(null) 이 묶음을 못 찾아 공용 고침(대역 요소 data-dstd-panel) 전엔 D1 양성대조부터 빨강이 맞다 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const snap = (page, open) => page.evaluate(({ open, PANEL }) => {
  window[open]();
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { open, PANEL });

/* g6 75: c = Section gap · Exclude asset blocks · Columns 줄 · Collapse/Expand(4) · g4 72 [C]: c = 세로 균등 · 폰트 크기+적용(2) */
const CASES = {
  page: { open: 'showPageProperties', c: ['#section-gap-number', '#page-padx-asset', '#page-grid-opts', '#spl-collapse-all'],
    dim: [['layout', 'dimensions', '0-0'], ['layout', 'dimensions', '0-1'], ['layout', 'dimensions', 'end'], ['layout', 'exclude-padding', '0-0'], ['layout', 'clip-content', '0-0']] },
  multi: { open: 'showFlowMultiSelPanel', c: ['.msp-dist-btn', '#msp-font-size'],
    dim: [['layout', 'dimensions', 'end'], ['layout', 'exclude-padding', '0-0'], ['layout', 'clip-content', '0-0'], ['typography', 'font', '0-0'], ['typography', 'weight-size', '0-0'],
      ['typography', 'line-height', '0-0'], ['typography', 'line-height', '0-1'], ['typography', 'text-alignment', '0-0']] },
};

test.describe.skip('dstd misc 묶음 D1~D4', () => {
  for (const kind of Object.keys(CASES)) {
    test(`misc ${kind} — D1 끔/켬 · D2 · D3 · D4`, async ({ page }) => {
      const C = CASES[kind];
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      await page.evaluate(async (kind) => {
        await window.addSection();
        const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s);
        if (kind !== 'multi') return;
        const ids0 = new Set([...document.querySelectorAll('#canvas .text-block')].map((e) => e.id));
        for (let i = 0; i < 3; i++) { window.addTextBlock('body'); window.selectSection(s); }
        window.deselectAll?.();
        [...document.querySelectorAll('#canvas .text-block')].filter((e) => !ids0.has(e.id)).forEach((e) => e.classList.add("selected"));
      }, kind);
      await settle(page);
      if (kind === 'multi') expect(await page.evaluate(() => window.hasFlowMultiSel()), '흐름 여럿 고름 3').toBe(true);

      /* D1 끔 = 옛 바이트 */
      const on = await snap(page, C.open);
      expect(on.std, '끔 = [data-std-doc] 0').toBe(0);
      await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
      const off = await snap(page, C.open);
      await page.evaluate(() => { window.dstdApply = window.__dstdF; });
      expect(on.html, '끔 = dstdApply 지운 판과 html 같음').toBe(off.html);
      expect(on.proj, '저장 바이트 같음').toBe(off.proj);

      try {
        await page.evaluate(() => { window.dstdApply.FAMILY.misc = true; });
        const ctl = await snap(page, C.open);
        expect(ctl.std, '양성대조 켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);

        /* D3 흐림 — 칸마다 data-std-dim = 까닭 · 안 컨트롤 disabled+title · 눌러도 무변 */
        const d3 = await page.evaluate(({ PANEL, dim }) => {
          const p = document.querySelector(PANEL), before = JSON.stringify(window.serializeProject()), bad = [];
          for (const [s, rid, k] of dim) {
            const slot = p.querySelector(`[data-sec="${s}"] [data-rid="${rid}"] .slot[data-k$=":${k}"]`);
            if (!slot || !slot.dataset.stdDim) { bad.push(`${s}/${rid}:${k} 흐림 없음`); continue; }
            slot.querySelectorAll('input,select,button,textarea').forEach((c) => { if (!c.disabled || c.title !== slot.dataset.stdDim) bad.push(`${rid}:${k} 컨트롤 산 채`); c.click(); });
          }
          return { bad, same: before === JSON.stringify(window.serializeProject()) };
        }, { PANEL, dim: C.dim });
        expect(d3.bad, 'D3 흐림 칸').toEqual([]);
        expect(d3.same, 'D3 눌러도 블럭 무변').toBe(true);

        /* D4 rest = 조사 c 개수 */
        const d4 = await page.evaluate(({ PANEL, c }) => c.filter((q) => document.querySelector(PANEL).querySelector(`.prop-std-rest ${q}`)).length, { PANEL, c: C.c });
        expect(d4, 'D4 rest 안 c 칸 수 = 조사 c 수').toBe(C.c.length);

        /* D2 살아 있음 — 75 Export 폭(a) 780 → 저장 표 gdt.pageExport.w = 780(원문 prop-page.js _saveExportPref) · 페이지 내보내기 설정은 이력 밖이라 ⌘Z 대신 다시 그려도 780 유지
         * 72 = 판정 a 칸이 다른 절(W·H=size · 정렬=Position 몫)이라 다리 0 → D2 없음(보고) */
        if (kind === 'page') {
          const w = await page.evaluate(({ PANEL }) => {
            const sel = document.querySelector(PANEL).querySelector('.prop-std #page-export-width');
            if (!sel) return 'no-bridge';
            sel.value = '780'; sel.dispatchEvent(new Event('change', { bubbles: true }));
            const v = JSON.parse(localStorage.getItem('gdt.pageExport') || '{}').w;
            window.showPageProperties();
            return `${v}/${document.getElementById('page-export-width').value}`;
          }, { PANEL });
          expect(w, 'D2 Export 폭 살아 있음').toBe('780/780');
        }
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.misc = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
