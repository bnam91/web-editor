/* dstd-shape — 묶음 shape 다리(js/dstd/bridge/shape.js) · 블럭 11(22~27 도형 · 33 구분선 · 34 간격 · 44 월계수 · 45 브리지 · 46 방사형)
 * 블럭은 넣기 메뉴가 부르는 add 함수로 새로 넣음 · 시험 안에서만 dstdApply.FAMILY.shape = true(끝에 끔)
 * D1 끔 = dstdApply 지운 판과 패널 html·저장 바이트 같음 · 켬 = [data-std-doc] ≥ 1(양성대조)
 * D2 판정 a 칸 하나(Opacity 는 11 블럭 모두 a · 조사 g1~g8 appearance) 값 넣기 → 블럭 반영(원문 뜻: Opacity 50 = readBlockOpacity 50) → ⌘Z 로 옛 값
 * D3 흐림 칸 = disabled · title = 까닭 · 눌러도 블럭 무변
 * D4 rest = 판정 c 칸만 · 기대 c 목록 = 조사 json 판정 c 칸(키 → 앱 선택자 손으로 옮김) 중 끔 판 패널에 있는 것 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* c = 조사 판정 c 칸(블럭 → [[이름, 선택자…]]) · 근거 = rp-serve catalog/docs/dstd/g<n>.json */
const BLOCKS = [
  { no: '22', sel: '.shape-block[data-shape-type="rectangle"]', add: "window.addShapeBlock('rectangle')", p: 'shape', c: [['가림막', '#shape-fx-redact']] },
  { no: '25', sel: '.shape-block[data-shape-type="ellipse"]', add: "window.addShapeBlock('ellipse')", p: 'shape', c: [['원 간격', '#shape-ellipse-gap-num'], ['가림막', '#shape-fx-redact']] },
  { no: '26', sel: '.shape-block[data-shape-type="polygon"]', add: "window.addShapeBlock('polygon')", p: 'shape', c: [] },
  { no: '27', sel: '.shape-block[data-shape-type="star"]', add: "window.addShapeBlock('star')", p: 'shape', c: [['별 간격', '#shape-star-gap-num'], ['별점', '#shape-star-fill-on', '#shape-star-fill-off']] },
  { no: '23', sel: '.shape-block[data-shape-type="line"]', add: "window.addShapeBlock('line')", p: 'shape', c: [['Ends', '#shape-stroke-start', '#shape-stroke-end']] },
  { no: '24', sel: '.shape-block[data-shape-type="arrow"]', add: "window.addShapeBlock('arrow')", p: 'shape', c: [['끝점', '#shape-stroke-start', '#shape-stroke-end']] },
  { no: '33', sel: '.divider-block', add: 'window.addDividerBlock()', p: 'dvd', c: [] },
  { no: '34', sel: '.gap-block', add: 'window.addGapBlock()', p: 'gap', c: [['높이 프리셋', '.gap-preset-btn[data-h]']] },
  { no: '44', sel: '.laurel-block', add: 'window.addLaurelBlock()', p: 'lrl', c: [['All sizes', '#lrl-all-height-num'], ['그리드 피커', '#lrl-grid-picker'], ['All gaps', '#lrl-all-gap-num'], ['Cell gap', '#lrl-grid-col-gap-num', '#lrl-grid-row-gap-num'], ['All fills', '#lrl-all-fill']] },
  { no: '45', sel: '.bridge-block', add: 'window.addBridgeBlock()', p: 'brg', c: [['회전 슬라이드', '#brg-rot-slide']] },
  { no: '46', sel: '.radial-block', add: 'window.addRadialBlock()', p: 'rdl', c: [['점 크기·아이콘', '#rdl-dot', '#rdl-icon'], ['칸 크기', '#rdl-cell'], ['반지름', '#rdl-radius'], ['시작 각도', '#rdl-start'], ['끝 각도·중심·되돌리기', '#rdl-end', '#rdl-cx', '#rdl-angle-reset'], ['라벨 부위 글귀', '[data-sec="typography"] .prop-field-label'], ['점 색·칸 채움', '#rdl-dotcolor', '#rdl-cellfill'], ['가운데 배경·글자', '#rdl-center-bg', '#rdl-center-color'], ['라벨 색', '#rdl-labelcolor'], ['연결선 종류', '#rdl-line-select'], ['선 연장', '#rdl-lineext-number']] },
];

test.describe('dstd 묶음 shape', () => {
  for (const B of BLOCKS) {
    test(`${B.no} ${B.sel} — D1~D4`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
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
      const cHave = await page.evaluate(({ c, PANEL }) => { const p = document.querySelector(PANEL); return c.filter(([, ...q]) => q.some((s) => p.querySelector(s))).map(([n]) => n); }, { c: B.c, PANEL });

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
        await page.evaluate(() => document.activeElement?.blur?.());
        await page.keyboard.press('Meta+z');
        await settle(page);
        expect(await page.evaluate((id) => window.readBlockOpacity?.(document.getElementById(id)), id), 'D2 ⌘Z 옛 값').toBe(d2.was);

        /* D3 */
        await snap();
        const d3 = await page.evaluate(({ id, PANEL }) => {
          const b = document.getElementById(id), before = b.outerHTML, bad = [];
          const slots = [...document.querySelectorAll(`${PANEL} [data-std-dim]`)];
          for (const s of slots) {
            for (const c of s.querySelectorAll('input,select,button,textarea')) {
              if (!c.disabled || c.title !== s.dataset.stdDim) bad.push(`${c.id || c.tagName}:${c.disabled}:${c.title}`);
              c.click();
            }
          }
          return { n: slots.length, bad, same: b.outerHTML === before };
        }, { id, PANEL });
        expect(d3.bad, 'D3 흐림 = disabled + title 까닭').toEqual([]);
        expect(d3.same, 'D3 눌러도 블럭 무변').toBe(true);

        /* D4 */
        await snap();
        const d4 = await page.evaluate(({ c, PANEL }) => {
          const rests = [...document.querySelectorAll(`${PANEL} .prop-std-rest`)];
          const inRest = c.filter(([, ...q]) => q.some((s) => rests.some((r) => r.querySelector(s)))).map(([n]) => n);
          const leak = rests.flatMap((r) => [...r.children]).filter((k) => !c.some(([, ...q]) => q.some((s) => k.matches(s) || k.querySelector(s))))
            .map((k) => k.id || k.querySelector('[id]')?.id || k.className);
          return { inRest, leak };
        }, { c: B.c, PANEL });
        expect(d4.inRest, 'D4 판정 c 칸 = rest').toEqual(cHave);
        expect(d4.leak, 'D4 rest 에 c 아닌 것 0').toEqual([]);
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.shape = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
