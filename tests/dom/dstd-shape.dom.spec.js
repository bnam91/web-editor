/* dstd-shape — 묶음 shape 다리(js/dstd/bridge/shape.js) · 블럭 11(22~27 도형 · 33 구분선 · 34 간격 · 44 월계수 · 45 브리지 · 46 방사형)
 * 블럭은 넣기 메뉴가 부르는 add 함수로 새로 넣음 · 시험 안에서만 dstdApply.FAMILY.shape = true(끝에 끔)
 * D1 끔 = dstdApply 지운 판과 패널 html·저장 바이트 같음 · 켬 = [data-std-doc] ≥ 1(양성대조)
 * D2 판정 a 칸 하나(Opacity 는 11 블럭 모두 a · 조사 g1~g8 appearance) 값 넣기 → 블럭 반영(원문 뜻: Opacity 50 = readBlockOpacity 50) → ⌘Z 로 옛 값
 * D3 흐림 칸 = disabled 또는 readOnly 또는 aria-disabled · title = 까닭 · 눌러도 블럭 무변
 * D4 rest 안에 a 칸 id 0 · 끔 판 패널에 있던 a 칸은 모두 .prop-std 안 · c 칸은 rest 에 있어도 없어도 됨(첫 판 = 지금 자리)
 * template·export 절 = 첫 판 옛 몸 · Selection 색 = 판정 ① (가) 는 card·chart 몫 → 기대 안 함
 * 지디 261223 판 ⓑ(현빈 답 대기 t2738) — 46 방사형 크기 칸 = 옛 부위 라벨과 함께 보임 · 표준 틀 밖 rest 아님 = 옛 몸 자리(bridge exc.typography.skip 'weight-size') */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* c = 조사 판정 c 칸(블럭 → [[이름, 선택자…]]) · 근거 = rp-serve catalog/docs/dstd/g<n>.json */
const A_SHAPE = ['{p}-x-number', '{p}-y-number', '{p}-rot-num', '{p}-rot-90', '{p}-flip-h', '{p}-flip-v', '{p}-w-num', '{p}-h-num', '{p}-ratio', '{p}-opacity', 'shape-stroke-body', '{p}-fx-list'];
const A_XY = ['{p}-x-number', '{p}-y-number', '{p}-opacity'];
/* Templates 표준 틀(판정 4 (가) 반영 중 · 시험 전) — 블럭 11 모두 bridge sec.template */
const A_TPL = ['blk-tpl-name', 'blk-tpl-folder', 'blk-tpl-folder-new-wrap', 'blk-tpl-tags', 'blk-tpl-save'];
/* a = 다리(js/dstd/bridge/shape.js)에 놓은 앱 id · D4 는 c 수가 아니라 a 자리만 잼(지디 시험 규칙 · 통과조건 = 원문·카탈로그 main) */
const BLOCKS = [
  { no: '22', sel: '.shape-block[data-shape-type="rectangle"]', add: "window.addShapeBlock('rectangle')", p: 'shape', a: [...A_SHAPE, 'shape-fill-row'], c: [['가림막', '#shape-fx-redact']] },
  { no: '25', sel: '.shape-block[data-shape-type="ellipse"]', add: "window.addShapeBlock('ellipse')", p: 'shape', a: [...A_SHAPE, 'shape-fill-row', 'shape-ellipse-gap-num'], c: [['가림막', '#shape-fx-redact']] },
  { no: '26', sel: '.shape-block[data-shape-type="polygon"]', add: "window.addShapeBlock('polygon')", p: 'shape', a: [...A_SHAPE, 'shape-fill-row'], c: [] },
  { no: '27', sel: '.shape-block[data-shape-type="star"]', add: "window.addShapeBlock('star')", p: 'shape', a: [...A_SHAPE, 'shape-fill-row', 'shape-star-gap-num'], c: [['별점', '#shape-star-fill-on', '#shape-star-fill-off']] },
  { no: '23', sel: '.shape-block[data-shape-type="line"]', add: "window.addShapeBlock('line')", p: 'shape', a: A_SHAPE, c: [['Ends', '#shape-stroke-start', '#shape-stroke-end']] },
  { no: '24', sel: '.shape-block[data-shape-type="arrow"]', add: "window.addShapeBlock('arrow')", p: 'shape', a: A_SHAPE, c: [['끝점', '#shape-stroke-start', '#shape-stroke-end']] },
  { no: '33', sel: '.divider-block', add: 'window.addDividerBlock()', p: 'dvd', pad: 'dvd-padx-number', a: [...A_XY, 'dvd-width-number', 'dvd-length-number'], c: [] },
  { no: '34', sel: '.gap-block', add: 'window.addGapBlock()', p: 'gap', a: ['gap-w-number', 'gap-number', 'gap-ratio', '{p}-opacity'], c: [['높이 프리셋', '.gap-preset-btn[data-h]']] },
  { no: '44', sel: '.laurel-block', add: 'window.addLaurelBlock()', p: 'lrl', a: [...A_XY, 'lrl-fullbleed-toggle', 'lrl-all-color-row', 'lrl-grid-col-gap-num', 'lrl-grid-row-gap-num'], c: [['All sizes', '#lrl-all-height-num'], ['그리드 피커', '#lrl-grid-picker'], ['All gaps', '#lrl-all-gap-num'], ['All fills', '#lrl-all-fill']] },
  { no: '45', sel: '.bridge-block', add: 'window.addBridgeBlock()', p: 'brg', a: A_XY, c: [['회전 슬라이드', '#brg-rot-slide']] },
  { no: '46', sel: '.radial-block', add: 'window.addRadialBlock()', p: 'rdl', pad: 'rdl-padx-number', a: [...A_XY, 'rdl-fullbleed-toggle', 'rdl-clip-toggle', 'rdl-typo-font-weight', 'rdl-typo-size-number', 'rdl-stroke-body'], c: [['점 크기·아이콘', '#rdl-dot', '#rdl-icon'], ['칸 크기', '#rdl-cell'], ['반지름', '#rdl-radius'], ['시작 각도', '#rdl-start'], ['끝 각도·중심·되돌리기', '#rdl-end', '#rdl-cx', '#rdl-angle-reset'], ['라벨 부위 글귀', '[data-sec="typography"] .prop-field-label'], ['점 색·칸 채움', '#rdl-dotcolor', '#rdl-cellfill'], ['가운데 배경·글자', '#rdl-center-bg', '#rdl-center-color'], ['라벨 색', '#rdl-labelcolor'], ['연결선 종류', '#rdl-line-select'], ['선 연장', '#rdl-lineext-number']] },
];

test.describe('dstd 묶음 shape', () => {
  for (const B of BLOCKS) {
    test(`${B.no} ${B.sel} — D1~D4`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      const ids0 = await page.evaluate(async (sel) => { await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); return [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id); }, B.sel);
      await page.evaluate(B.add);
      await settle(page);
      const id = await page.evaluate(({ sel, ids0 }) => [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id).find((x) => x && !ids0.includes(x)), { sel: B.sel, ids0 });
      expect(id, '새 블럭').toBeTruthy();
      const snap = () => page.evaluate(({ id, PANEL }) => {
        window.openPanelForBlock(document.getElementById(id));
        const p = document.querySelector(PANEL);
        return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
      }, { id, PANEL });

      /* D1 */
      const off = await snap();
      expect(off.std, '끔 = [data-std-doc] 0').toBe(0);
      await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
      const none = await snap();
      await page.evaluate(() => { window.dstdApply = window.__dstdF; });
      expect(off.html, '끔 = dstdApply 지운 판과 html 같음').toBe(none.html);
      expect(off.proj, '저장 바이트 같음').toBe(none.proj);
      /* 앱 apply.js find() 와 같은 규칙 — 다리 값의 {p} 전부 갈음(replaceAll · 한 값에 {p} 둘 = text 흐름 정렬 줄째 다리) */
      const aIds = [...B.a, ...A_TPL].map((x) => x.replaceAll('{p}', B.p));
      const aHave = await page.evaluate(({ aIds, PANEL }) => { const p = document.querySelector(PANEL); return aIds.filter((x) => p.querySelector('#' + CSS.escape(x))); }, { aIds, PANEL });
      expect(aHave, '끔 판 패널에 a 칸 있음(양성대조)').toContain(`${B.p}-opacity`);

      /* 지디 261223 판 ⓑ · 다른 손 검토 반영 — 끔 판 옛 부위 라벨 = 칸 품은 .prop-sec-body 맨 윗단 덩어리 앞 형제 거슬러 첫 .prop-field-label */
      const offLbl = (B.no === '46') ? await page.evaluate(({ x, PANEL }) => { const el = document.querySelector(PANEL)?.querySelector('#' + CSS.escape(x)); let top = el; while (top?.parentElement && !top.parentElement.matches('.prop-sec-body')) top = top.parentElement; if (!top?.parentElement) return ''; for (let s = top.previousElementSibling; s; s = s.previousElementSibling) { const l = s.matches('.prop-field-label') ? s : [...s.querySelectorAll('.prop-field-label')].pop(); if (l) return l.textContent.trim(); } return ''; }, { x: 'rdl-typo-size-number', PANEL }) : '';
      if (B.no === '46') expect(offLbl, '지디 261223 판 ⓑ 끔 판 옛 부위 라벨 있음(빈 글 = 빨강)').not.toBe('');
      await page.evaluate(() => { window.dstdApply.FAMILY.shape = true; });
      try {
        const on = await snap();
        expect(on.std, '켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);
        expect(on.html, '켬 = html 달라짐').not.toBe(off.html);

        /* D2 — Opacity 50 → 블럭 50 → ⌘Z → 옛 값 */
        const op = `${B.p}-opacity`;
        const d2 = await page.evaluate(({ id, op, PANEL }) => {
          const b = document.getElementById(id), n = document.querySelector(`${PANEL} [data-std-doc] #${op}`);
          if (!n) return { moved: false };
          const was = window.readBlockOpacity?.(b) ?? 100;
          n.focus(); n.value = '50'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); n.blur();
          return { moved: true, was, now: window.readBlockOpacity?.(b) };
        }, { id, op, PANEL });
        expect(d2.moved, `D2 #${op} 가 표준 틀 안`).toBe(true);
        expect(d2.now, 'D2 Opacity 50 반영').toBe(50);
        await page.evaluate(() => window.undo());
        await settle(page);
        expect(await page.evaluate((id) => window.readBlockOpacity?.(document.getElementById(id)), id), 'D2 ⌘Z 옛 값').toBe(d2.was);

        /* D3 */
        await snap();
        const d3 = await page.evaluate(({ id, PANEL }) => {
          const b = document.getElementById(id), before = b.outerHTML, bad = [];
          const slots = [...document.querySelectorAll(`${PANEL} [data-std-dim]`)];
          for (const s of slots) {
            for (const c of s.querySelectorAll('input,select,button,textarea')) {
              const dim = c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true';
              if (!dim || c.title !== s.dataset.stdDim) bad.push(`${c.id || c.tagName}:${dim}:${c.title}`);
              c.click();
            }
          }
          return { n: slots.length, bad, same: b.outerHTML === before };
        }, { id, PANEL });
        expect(d3.bad, 'D3 흐림 = disabled|readOnly|aria-disabled + title 까닭').toEqual([]);
        expect(d3.same, 'D3 눌러도 블럭 무변').toBe(true);

        /* D4 */
        await snap();
        const d4 = await page.evaluate(({ aHave, PANEL }) => {
          const p = document.querySelector(PANEL);
          const inRest = aHave.filter((x) => p.querySelector(`.prop-std-rest #${CSS.escape(x)}`));
          const outStd = aHave.filter((x) => !p.querySelector(`.prop-std #${CSS.escape(x)}`));
          return { inRest, outStd };
        }, { aHave, PANEL });
        expect(d4.inRest, 'D4 rest 안에 a 칸 0').toEqual([]);
        expect(d4.outStd, 'D4 a 칸 모두 .prop-std 안').toEqual([]);
        if (B.no === '22') expect(await page.evaluate((PANEL) => { const n = document.querySelector(PANEL + ' #shape-stroke-sides'); return !!n && n.hidden && n.hasAttribute('data-std-drop'); }, PANEL), 'D4 drop 면별 굵기 = hidden + data-std-drop(판정 8 (가) 반영 중 · 시험 전 · 표준 안·rest 0 셈 밖)').toBe(true);
        if (B.no === '46') expect(await page.evaluate(({ x, PANEL, offLbl }) => { const el = document.querySelector(PANEL)?.querySelector('#' + CSS.escape(x)); const l = [...(el?.closest('[data-std-keep-old]')?.querySelectorAll('.prop-field-label') || [])].find((n) => n.textContent.trim() === offLbl); return { vis: !!el?.offsetParent, lbl: l ? offLbl : null, lblVis: !!l?.offsetParent, rest: !!el?.closest('.prop-std-rest') }; }, { x: 'rdl-typo-size-number', PANEL, offLbl }), '지디 261223 판 ⓑ 크기 칸 = 끔 판 옛 부위 라벨(같은 글·보임)과 함께 보임(rest 아님 · 옛 몸 자리)').toEqual({ vis: true, lbl: offLbl, lblVis: true, rest: false });

        /* D5 묶음 데이터 결함(tfix 261223) — Appearance = 앱 .ui-appearance 덩어리째 corners 줄 하나 · 패딩 칸 = indiv-pad 줄(rest 0) */
        const d5 = await page.evaluate(({ pad, PANEL }) => {
          const p = document.querySelector(PANEL);
          return { app: !!p.querySelector('.prop-std [data-rid="corners"] .ui-appearance'), appRest: !!p.querySelector('.prop-std-rest .ui-appearance'), pad: pad ? !!p.querySelector(`.prop-std [data-rid="indiv-pad"] #${pad}`) : true };
        }, { pad: B.pad, PANEL });
        expect(d5.app, 'D5 Appearance 덩어리 = corners 줄').toBe(true);
        expect(d5.appRest, 'D5 Appearance 덩어리 rest 0').toBe(false);
        expect(d5.pad, `D5 #${B.pad} = indiv-pad 줄`).toBe(true);
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.shape = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
