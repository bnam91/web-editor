/* dstd-card — card 묶음 다리(js/dstd/bridge/card.js · exceptions/card.js) 블럭 열둘 · 꼴 = dstd-base.dom.spec.js
 * 블럭마다 시험 하나: D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1
 *   D2 판정 a 칸(절마다 하나) 값 넣기 → 블럭 키(원문 기대값) → ⌘Z 로 옛 값 · D3 dim 칸 = 까닭 · 칸 disabled · 눌러도 블럭 무변
 *   D4 rest = 조사 json(g1~g8) 판정 c 칸 수 — 보이는 c 칸은 모두 .prop-std-rest 안 · 수 다르면 빨강(soft)
 * 넣기 = 넣기 메뉴가 부르는 add 함수(쿠폰·QA 는 메뉴가 숨어 함수만) · FAMILY.card 는 시험 안에서만 켬 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const UNDO = process.platform === 'darwin' ? 'Meta+z' : 'Control+z';
const RED = /ff0000|255,\s*0,\s*0/i;
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* D2 꼴: pos = IAL 켜고 X 37 → posEl dataset.offsetX · op = 불투명도 40 · num/color = [절, 칸 id, 값, 블럭 dataset 키, 기대] · add = 칠이 없으면 먼저 누를 머리 ＋
 * c = 조사 json 판정 c 칸(칸마다 선택자 하나 · 둘 이상 id = 쉼표) — 근거 = docs/dstd g1~g8.json(판정 대기 ① 로 다리 놓은 Selection c 는 뺌) */
const POS = { pos: true }, OP = { op: true };
const B = [
  { blk: '41', cls: 'cert-block', p: 'crt', add: () => window.addCertBlock(), d2: [POS, OP],
    c: ['#crt-sheetw-number', '#crt-sheeth-number', '#crt-gapx-number,#crt-gapy-number', '#crt-overlap', '#crt-jitter-number,#crt-reshuffle', '#crt-fx-target', '#crt-fx-rot-number,#crt-fx-tilt-number'] },
  { blk: '49', cls: 'infocard-block', p: 'ifc', add: () => { const b = window.addInfoCardBlock(); delete b.dataset.variant; return b; },
    d2: [POS, OP, { num: ['typography', 'ifc-typo-size-number', '120', 'numSize', '120'] }, { color: ['fill', 'ifc-bg', 'bg'], add: 'ifc-fill-add' }, { color: ['selection', 'ifc-text', 'textColor'] }], c: [] },
  { blk: '50', cls: 'innercard-block', p: 'icd', add: () => window.addInnerCardBlock(), d2: [POS, OP, { color: ['fill', 'icd-bg', 'bg'], add: 'icd-fill-add' }], c: [] },
  { blk: '35', cls: 'step-block', p: 'stb', add: () => window.addStepBlock(),
    d2: [POS, OP, { num: ['typography', 'stb-title-size-number', '40', 'titleSize', '40'] }, { color: ['selection', 'stb-title-color', 'titleColor'] }],
    c: ['#stb-num-size-number', '#stb-gap-number', '#stb-badge-gap-number', '#stb-connector', '#stb-connector-style-select', '#stb-desc-size-number'] },
  { blk: '43', cls: 'comparison-block', p: 'cmp', add: () => window.addComparisonBlock(),
    d2: [POS, OP, { num: ['typography', 'cmp-tfont-size-number', '30', 'titleFont', '30'] }],
    c: ['#cmp-ovl-num', '#cmp-rowh-num', '#cmp-rowgap-num', '#cmp-imgbg-color,#cmp-imgbg-color-clear', '#cmp-cell-redact-slider'] },
  { blk: '51', cls: 'infocard-block', p: 'ifc', add: () => window.addInfoCardBlock({ variant: 'price' }),
    d2: [POS, OP, { color: ['fill', 'ifc-bg', 'bg'], add: 'ifc-fill-add' }, { color: ['selection', 'ifc-accent', 'accentColor'] }], c: [] },
  { blk: '36', cls: 'chat-block', p: 'chb', add: () => window.addChatBlock(),
    d2: [POS, OP, { num: ['typography', 'chb-typo-size-number', '22', 'fontSize', '22'] }, { color: ['fill', 'chb-bg-left', 'bgLeft'] }, { color: ['selection', 'chb-color-left', 'colorLeft'] }],
    c: ['#chb-bubble-maxw-val', '#chb-tail-val', '#chb-profile-size-num', '#chb-gap', '#chb-profile-gap-num', '#chb-profile-y-num'] },
  { blk: '52', cls: 'infocard-block', p: 'ifc', add: () => window.addInfoCardBlock({ variant: 'review' }),
    d2: [POS, OP, { color: ['fill', 'ifc-bg', 'bg'], add: 'ifc-fill-add' }, { color: ['selection', 'ifc-sub', 'subColor'] }], c: [] },
  { blk: '53', cls: 'infocard-block', p: 'ifc', add: () => window.addInfoCardBlock({ variant: 'countup' }),
    d2: [POS, OP, { num: ['typography', 'ifc-typo-size-number', '150', 'numSize', '150'] }, { color: ['selection', 'ifc-text', 'textColor'] }], c: ['#ifc-rot-slide'] },
  { blk: '54', cls: 'qa-block', p: 'qa', add: () => window.addQABlock(), d2: [POS], c: [] },
  { blk: '31', cls: 'canvas-block', p: 'cvb', add: () => window.addCanvasBlock(),
    d2: [POS, OP, { num: ['typography', 'cvb-title-number', '33', 'titleSize', '33'] }],
    c: ['#cvb-img-ratio', '#cvb-icon-size-number', '#cvb-grid', '#cvb-imgbg-toggle,#cvb-imgbg-color', '#cvb-label-mode-group', '#cvb-label-pos-group', '#cvb-overlay-h-number,#cvb-overlay-w-number', '#cvb-tvoffset-number', '#cvb-gap-number',
      '#cvb-desc-number', '.cvb-grad-preset', '#cvb-grad-op-number,#cvb-grad-op-slider', '#cvb-grad-stop-number,#cvb-grad-stop-slider', '[id^="cvb-icon-color"],[id^="cvb-icon-bg"]'] },
  { blk: '40', cls: 'coupon-block', p: 'cpn', add: () => window.addCouponBlock(), d2: [POS, OP, { color: ['fill', 'cpn-body', 'bodyCol'], add: 'cpn-fill-add' }], c: [] },
];

const snap = (page, id) => page.evaluate(({ id, PANEL }) => {
  const b = document.getElementById(id); window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL });
const reopen = (page, id) => page.evaluate((id) => { window.openPanelForBlock(document.getElementById(id)); }, id);
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(UNDO); await settle(page); };
/* 칸이 표준 틀 안(다리)인지 · 옛 자리(rest)가 아닌지 */
const inStd = (page, sel) => page.evaluate((sel) => { const n = document.querySelector(sel); return !!(n && n.closest('[data-std-doc] .prop-std') && !n.closest('.prop-std-rest')); }, sel);
const setVal = (page, sel, v) => page.evaluate(({ sel, v }) => { const n = document.querySelector(sel); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, { sel, v });

test.describe('dstd card 묶음', () => {
  for (const T of B) {
    test(`card ${T.blk} ${T.cls} — D1 옛 바이트 · D2 다리 · D3 흐림 · D4 rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      const id = await page.evaluate(async (src) => {
        await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s);
        const before = new Set([...document.querySelectorAll('#canvas [id]')].map((e) => e.id));
        const r = (0, eval)(`(${src})`)();
        const b = r?.classList ? r : null;
        return (b || [...document.querySelectorAll('#canvas [id]')].find((e) => !before.has(e.id) && /-block$/.test([...e.classList].find((c) => c.endsWith('-block')) || '')))?.id;
      }, T.add.toString());
      expect(id, '새 블럭').toBeTruthy();
      expect(await page.evaluate((id) => document.getElementById(id).className, id)).toContain(T.cls);
      await settle(page);

      /* D1 */
      const off = await snap(page, id);
      expect(off.std, '끔 = [data-std-doc] 0').toBe(0);
      await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
      const none = await snap(page, id);
      await page.evaluate(() => { window.dstdApply = window.__dstdF; });
      expect(off.html, '끔 = dstdApply 지운 판과 html 같음').toBe(none.html);
      expect(off.proj, '끔 = 저장 바이트 같음').toBe(none.proj);
      await page.evaluate(() => { window.dstdApply.FAMILY.card = true; });
      try {
        const on = await snap(page, id);
        expect(on.std, '켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);
        expect(on.proj, '켬도 저장 바이트 같음(패널만 바뀜)').toBe(off.proj);

        /* D2 */
        for (const c of T.d2) {
          await reopen(page, id);
          if (c.pos) {
            await page.click(`#${T.p}-float-toggle`); await settle(page); await reopen(page, id);
            const sel = `#${T.p}-x-number`;
            expect(await inStd(page, sel), `${sel} = Position 다리`).toBe(true);
            const was = await page.evaluate((id) => { const b = document.getElementById(id); return (b.closest('[data-offset-x]') || b).dataset.offsetX ?? ''; }, id);
            await setVal(page, sel, '37'); await settle(page);
            expect(await page.evaluate((id) => { const b = document.getElementById(id); return (b.closest('[data-offset-x]') || b).dataset.offsetX; }, id), 'X 37 → offsetX').toBe('37');
            await undo(page);
            expect(await page.evaluate((id) => { const b = document.getElementById(id); return (b?.closest('[data-offset-x]') || b)?.dataset.offsetX ?? ''; }, id), '⌘Z → 옛 offsetX').toBe(was);
            continue;
          }
          if (c.op) {
            const sel = `#${T.p}-opacity`;
            expect(await inStd(page, sel), `${sel} = Appearance 다리`).toBe(true);
            const was = await page.evaluate((id) => window.readBlockOpacity(document.getElementById(id)), id);
            await setVal(page, sel, '40'); await settle(page);
            expect(await page.evaluate((id) => window.readBlockOpacity(document.getElementById(id)), id), '불투명도 40').toBe(40);
            await undo(page);
            expect(await page.evaluate((id) => window.readBlockOpacity(document.getElementById(id)), id), '⌘Z → 옛 불투명도').toBe(was);
            continue;
          }
          if (c.add && !(await page.$(`#${c.color[1]}-color`))) { await page.click(`#${c.add}`); await settle(page); await reopen(page, id); }
          const [, cid, v, key, want] = c.num || [c.color[0], c.color[1], '#ff0000', c.color[2], RED];
          const sel = c.num ? `#${cid}` : `#${cid}-color`;
          expect(await inStd(page, sel), `${sel} = ${(c.num || c.color)[0]} 다리`).toBe(true);
          const was = await page.evaluate(({ id, key }) => document.getElementById(id).dataset[key] ?? '', { id, key });
          await setVal(page, sel, v); await settle(page);
          const got = await page.evaluate(({ id, key }) => document.getElementById(id).dataset[key] ?? '', { id, key });
          if (want instanceof RegExp) expect(got, `${key} ← ${v}`).toMatch(want); else expect(got, `${key} ← ${v}`).toBe(want);
          await undo(page);
          expect(await page.evaluate(({ id, key }) => document.getElementById(id)?.dataset[key] ?? '', { id, key }), `⌘Z → 옛 ${key}`).toBe(was);
        }

        /* D3 */
        await reopen(page, id);
        const dims = await page.evaluate((PANEL) => [...document.querySelectorAll(`${PANEL} [data-std-dim]`)].map((s, i) => { s.dataset.d3 = String(i); return { i, why: s.dataset.stdDim, k: s.dataset.k, ctl: [...s.querySelectorAll('input,select,button,textarea')].map((c) => c.disabled && c.title === s.dataset.stdDim) }; }), PANEL);
        expect(dims.length, '흐림 칸 ≥ 1').toBeGreaterThanOrEqual(T.blk === '54' ? 4 : 5);
        for (const d of dims) {
          expect(d.why, `${d.k} 까닭`).toBeTruthy();
          expect(d.ctl.every(Boolean), `${d.k} 칸 disabled + title=까닭`).toBe(true);
          const b0 = await page.evaluate((id) => document.getElementById(id).outerHTML, id);
          await page.click(`[data-d3="${d.i}"]`, { force: true });
          expect(await page.evaluate((id) => document.getElementById(id).outerHTML, id), `${d.k} 눌러도 블럭 무변`).toBe(b0);
        }

        /* D4 */
        await reopen(page, id);
        const r = await page.evaluate(({ PANEL, c }) => c.map((sel) => { const n = document.querySelector(PANEL).querySelector(sel); return n ? (n.closest('.prop-std-rest') ? 'rest' : 'out') : 'none'; }), { PANEL, c: T.c });
        T.c.forEach((sel, i) => { if (r[i] !== 'none') expect(r[i], `c 칸 ${sel} = rest`).toBe('rest'); });
        expect.soft(r.filter((x) => x === 'rest').length, `rest 안 c 칸 수 = 조사 json c ${T.c.length}`).toBe(T.c.length);
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.card = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
