/* dstd-chart — 묶음 chart(29 그리드 · 37 인포그래픽 · 30 표 · 55 듀오 · 32 그래프) 다리 · 덮개(js/dstd/bridge/chart.js byBlock)
 * 블럭당 시험 하나: 넣기 메뉴가 부르는 add 함수로 새로 넣음 → FAMILY.chart 켬/끔
 * D1 끔 = dstdApply 지운 판과 패널 html·serializeProject 같음 · 켬 = [data-std-doc] ≥ 1(양성대조)
 * D2 살아 있음 = 판정 a 칸 값 넣기 → 블럭 반영(원문 배선 기준 기대값) → window.undo() 로 되돌아옴(입력칸 포커스 ⌘Z 는 글 되돌리기로 샘)
 * D3 흐림 = [data-std-dim] 칸 ≥ 1 · 칸 안 컨트롤 disabled · title = 까닭 · 눌러도 블럭 outerHTML 무변
 * D4 = 다리에 놓은 a 칸 id(B.a · bridge/chart.js byBlock) 가 .prop-std-rest 안에 0 · 모두 .prop-std 안(c 칸 자리는 안 잼)
 * D4 칠 겹 = 판정 2 고쳐 씀 · 색 칸 color-text:0-0 · 눈 color-text:end(− 는 라벨 줄에 칸 없음 · a 에서 뺌) · Appearance = 블럭 .ui-appearance 덩어리 통째(corners → {p}-opacity) — rpqa graph fill 겹 쪼개짐
 * 기대값 근거: grd-width-number change → updateGridBlock width → data-grid-width(prop-grid.js _grdWireWidth)
 *   tbl-size-number change → data-font-size(prop-table.js applySize) · grb-label-size-number change → data-label-size(prop-graph.js applyLabelSize)
 * 지디 261223 판 ⓑ(현빈 답 대기 t2738) — 32 그래프 크기 칸 = 옛 부위 라벨과 함께 보임 · 표준 틀 밖 rest 아님 = 옛 몸 자리(bridge exc.typography.skip 'weight-size') */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const snap = (page, id) => page.evaluate(({ id, PANEL }) => {
  const b = document.getElementById(id); window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL });

const GRD = ['grd-x-number', 'grd-y-number', 'grd-width-number', 'grd-ratio', 'grd-cellpady-number', 'grd-use-padx', 'grd-cellall-bg-hex', 'grd-stroke-body', 'grd-opacity', 'open-anim-btn', 'grd-col-gap-number', 'grd-row-gap-number', 'grd-child-gap-number'];
const BLOCKS = [
  { n: '29', cls: 'grid-block', add: () => window.addGridBlock({ via: 'script' }), d2: { id: 'grd-width-number', v: '400', key: 'gridWidth' }, a: GRD },
  { n: '37', cls: 'grid-block', add: () => window.addInfographicBlock(), d2: { id: 'grd-width-number', v: '400', key: 'gridWidth' }, a: GRD },
  { n: '30', cls: 'table-block', add: () => window.addTableBlock(), d2: { id: 'tbl-size-number', v: '20', key: 'fontSize' }, a: ['tbl-x-number', 'tbl-y-number', 'tbl-pad-number', 'tbl-font-picker', 'tbl-size-number', 'tbl-text-hex', 'tbl-fill-eye', 'tbl-opacity', 'tbl-stroke-body'] },
  { n: '55', cls: 'grid-block', add: () => window.addDuoBlock({ via: 'script' }), d2: { id: 'grd-width-number', v: '400', key: 'gridWidth' }, a: GRD },
  { n: '32', cls: 'graph-block', add: () => window.addGraphBlock(), d2: { id: 'grb-label-size-number', v: '20', key: 'labelSize' }, a: ['grb-x-number', 'grb-y-number', 'grb-w-number', 'grb-h-number', 'grb-ratio', 'grb-label-size-number', 'grb-label-hex', 'grb-fillsec-eye', 'grb-opacity', 'grb-fx-shadow', 'grb-item-gap-number', 'grb-seg-gap-number', 'grb-xlabel-hex'] },
];

test.describe('dstd 묶음 chart D1~D4', () => {
  for (const B of BLOCKS) {
    test(`chart ${B.n} — 끔 옛 바이트 · 켬 다리·흐림·rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      const ids0 = await page.evaluate(async (cls) => { await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); return [...document.querySelectorAll('#canvas .' + cls)].map((e) => e.id); }, B.cls);
      await page.evaluate(`(${B.add.toString()})()`);
      await settle(page);
      const id = await page.evaluate(({ ids0, cls }) => [...document.querySelectorAll('#canvas .' + cls)].map((e) => e.id).find((x) => !ids0.includes(x)), { ids0, cls: B.cls });
      expect(id, '새 블럭').toBeTruthy();
      try {
        const on = await snap(page, id);
        expect(on.std, 'D1 끔 = [data-std-doc] 0').toBe(0);
        await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
        const off = await snap(page, id);
        await page.evaluate(() => { window.dstdApply = window.__dstdF; });
        expect(on.html, 'D1 끔 = 지운 판 html 같음').toBe(off.html);
        expect(on.proj, 'D1 저장 바이트 같음').toBe(off.proj);

        /* 지디 261223 판 ⓑ · 다른 손 검토 반영 — 끔 판 옛 부위 라벨 = 칸 품은 .prop-sec-body 맨 윗단 덩어리 앞 형제 거슬러 첫 .prop-field-label */
        const offLbl = (B.n === '32') ? await page.evaluate(({ x, PANEL }) => { const el = document.querySelector(PANEL)?.querySelector('#' + CSS.escape(x)); let top = el; while (top?.parentElement && !top.parentElement.matches('.prop-sec-body')) top = top.parentElement; if (!top?.parentElement) return ''; for (let s = top.previousElementSibling; s; s = s.previousElementSibling) { const l = s.matches('.prop-field-label') ? s : [...s.querySelectorAll('.prop-field-label')].pop(); if (l) return l.textContent.trim(); } return ''; }, { x: 'grb-label-size-number', PANEL }) : '';
        if (B.n === '32') expect(offLbl, '지디 261223 판 ⓑ 끔 판 옛 부위 라벨 있음(빈 글 = 빨강)').not.toBe('');
        await page.evaluate(() => { window.dstdApply.FAMILY.chart = true; });
        const ctl = await snap(page, id);
        expect(ctl.std, 'D1 켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);

        const d2 = await page.evaluate(({ id, d }) => {
          const b = document.getElementById(id), el = document.getElementById(d.id);
          if (!el) return { miss: true };
          const before = b.dataset[d.key];
          el.value = d.v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
          document.activeElement?.blur?.();
          return { before, after: document.getElementById(id).dataset[d.key] };
        }, { id, d: B.d2 });
        expect(d2.miss, `D2 ${B.d2.id} 있음`).toBeFalsy();
        expect(d2.after, `D2 ${B.d2.id} → data-${B.d2.key}`).toBe(B.d2.v);
        await page.evaluate(() => window.undo());
        await settle(page);
        expect(await page.evaluate(({ id, k }) => document.getElementById(id)?.dataset[k], { id, k: B.d2.key }), 'D2 ⌘Z 되돌림').toBe(d2.before);

        const d3 = await page.evaluate(({ id, PANEL, A }) => {
          const b = document.getElementById(id); window.openPanelForBlock(b);
          const p = document.querySelector(PANEL), bad = [];
          const slots = [...p.querySelectorAll('[data-std-dim]')];
          const html0 = document.getElementById(id).outerHTML;
          for (const s of slots) for (const c of s.querySelectorAll('input,select,button,textarea')) {
            if (!c.disabled || c.title !== s.dataset.stdDim) bad.push(c.id || c.outerHTML.slice(0, 60));
            c.click();
          }
          return { n: slots.length, bad, same: document.getElementById(id).outerHTML === html0, inRest: A.filter((x) => p.querySelector('.prop-std-rest #' + CSS.escape(x))), notStd: A.filter((x) => p.querySelector('#' + CSS.escape(x)) && !p.querySelector('.prop-std #' + CSS.escape(x))), miss: A.filter((x) => !p.querySelector('#' + CSS.escape(x))) };
        }, { id, PANEL, A: B.a });
        expect(d3.n, 'D3 흐림 칸 ≥ 1').toBeGreaterThanOrEqual(1);
        expect(d3.bad, 'D3 disabled · title = 까닭').toEqual([]);
        expect(d3.same, 'D3 눌러도 블럭 무변').toBe(true);
        expect(d3.inRest, 'D4 rest 안 a 칸 0').toEqual([]);
        expect(d3.notStd, 'D4 a 칸 모두 .prop-std 안').toEqual([]);
        if (B.n === '32') expect(await page.evaluate(({ x, PANEL, offLbl }) => { const el = document.querySelector(PANEL)?.querySelector('#' + CSS.escape(x)); const l = [...(el?.closest('[data-std-keep-old]')?.querySelectorAll('.prop-field-label') || [])].find((n) => n.textContent.trim() === offLbl); return { vis: !!el?.offsetParent, lbl: l ? offLbl : null, lblVis: !!l?.offsetParent, rest: !!el?.closest('.prop-std-rest') }; }, { x: 'grb-label-size-number', PANEL, offLbl }), '지디 261223 판 ⓑ 크기 칸 = 끔 판 옛 부위 라벨(같은 글·보임)과 함께 보임(rest 아님 · 옛 몸 자리)').toEqual({ vis: true, lbl: offLbl, lblVis: true, rest: false });
        expect(d3.miss, 'D4 a 칸 id 패널에 있음(동적 id = prefix 붙임)').not.toContain(B.d2.id);
        expect(errs, 'pageerror 0').toEqual([]);
      } finally {
        await page.evaluate(() => { if (window.dstdApply) window.dstdApply.FAMILY.chart = false; });
      }
    });
  }
});
