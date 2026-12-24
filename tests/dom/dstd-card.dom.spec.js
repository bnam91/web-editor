/* dstd-card — card 묶음 다리(js/dstd/bridge/card.js · exceptions/card.js) 블럭 열둘 · 꼴 = dstd-base.dom.spec.js
 * 블럭마다 시험 하나: D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1
 *   D2 판정 a 칸(절마다 하나) 값 넣기 → 블럭 키(원문 기대값) → blur + window.undo() 로 옛 값 · D3 dim 칸 = 까닭 · 칸 disabled · 눌러도 블럭 무변
 *   D4 = 이 블럭 다리에 놓은 a 칸 id 가 .prop-std-rest 안에 0 · 보이는 a 칸은 모두 .prop-std 안 (c 칸 자리는 안 봄 · 첫 판 = 지금 자리)
 *   export 절(첫 판 옛 몸) = 기대 없음 · template = TPL 다리(판정 5 (가) 반영 중 · 시험 전)
 * 넣기 = 넣기 메뉴가 부르는 add 함수(쿠폰·QA 는 메뉴가 숨어 함수만) · FAMILY.card 는 시험 안에서만 켬
 * 지디 261223 판 ⓑ(현빈 답 대기 t2738) — 35 스텝 · 36 챗(53 카운트업 = 지디 261223 (가) 뺌 · 옛 몸에도 부위 라벨 없음 → 크기 줄 표준 · 사람 눈 «크기 칸 보임·값 반영» = D2 num ifc-typo-size-number 로 갈음) 크기 칸 = 옛 부위 라벨과 함께 보임 · 표준 틀 밖 rest 아님 = 옛 몸 자리(bridge exc.typography.skip 'weight-size') */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const fs = require('fs');
const path = require('path');
/* 다리 파일 = 앱 ESM · export default → return(머리 const TPL 도 같이 읽음) */
const BR = new Function(fs.readFileSync(path.join(__dirname, '../../js/dstd/bridge/card.js'), 'utf8').replace('export default', 'return'))();

const PANEL = '#panel-right .panel-body';
const RED = /ff0000|255,\s*0,\s*0/i;
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* D2 꼴: pos = IAL 켜고 X 37 → posEl dataset.offsetX · op = 불투명도 40 · num/color = [절, 칸 id, 값, 블럭 dataset 키, 기대] · add = 칠이 없으면 먼저 누를 머리 ＋
 */
const POS = { pos: true }, OP = { op: true };
const B = [
  { blk: '41', cls: 'cert-block', p: 'crt', add: () => window.addCertBlock(), d2: [POS, OP] },
  { blk: '49', cls: 'infocard-block', p: 'ifc', add: () => { const b = window.addInfoCardBlock().block; delete b.dataset.variant; return b; },
    d2: [POS, OP, { num: ['typography', 'ifc-typo-size-number', '120', 'numSize', '120'] }, { color: ['fill', 'ifc-bg', 'bg'], add: 'ifc-fill-add' }] },
  { blk: '50', cls: 'innercard-block', p: 'icd', add: () => window.addInnerCardBlock(), d2: [POS, OP, { color: ['fill', 'icd-bg', 'bg'], add: 'icd-fill-add' }] },
  { blk: '35', cls: 'step-block', p: 'stb', add: () => window.addStepBlock(),
    d2: [POS, OP, { num: ['typography', 'stb-title-size-number', '40', 'titleSize', '40'] }] },
  { blk: '43', cls: 'comparison-block', p: 'cmp', add: () => window.addComparisonBlock(),
    d2: [POS, OP, { num: ['typography', 'cmp-tfont-size-number', '30', 'titleFont', '30'] }] },
  { blk: '51', cls: 'infocard-block', p: 'ifc', add: () => window.addInfoCardBlock({ variant: 'price' }),
    d2: [POS, OP, { color: ['fill', 'ifc-bg', 'bg'], add: 'ifc-fill-add' }] },
  { blk: '36', cls: 'chat-block', p: 'chb', add: () => window.addChatBlock(),
    d2: [POS, OP, { num: ['typography', 'chb-typo-size-number', '22', 'fontSize', '22'] }, { color: ['fill', 'chb-bg-left', 'bgLeft'] }], live: ['#chb-fullbleed-toggle'] },
  { blk: '52', cls: 'infocard-block', p: 'ifc', add: () => window.addInfoCardBlock({ variant: 'review' }),
    d2: [POS, OP, { color: ['fill', 'ifc-bg', 'bg'], add: 'ifc-fill-add' }] },
  { blk: '53', cls: 'infocard-block', p: 'ifc', add: () => window.addInfoCardBlock({ variant: 'countup' }),
    d2: [POS, OP, { num: ['typography', 'ifc-typo-size-number', '150', 'numSize', '150'] }] },
  { blk: '54', cls: 'qa-block', p: 'qa', add: () => window.addQABlock(), d2: [POS] },
  { blk: '31', cls: 'canvas-block', p: 'cvb', add: () => window.addCanvasBlock(),
    d2: [POS, OP, { num: ['typography', 'cvb-title-number', '33', 'titleSize', '33'] }], live: ['#cvb-fullbleed-toggle'] },
  { blk: '40', cls: 'coupon-block', p: 'cpn', add: () => window.addCouponBlock(), d2: [POS, OP, { color: ['fill', 'cpn-body', 'bodyCol'], add: 'cpn-fill-add' }] },
];

const snap = (page, id) => page.evaluate(({ id, PANEL }) => {
  const b = document.getElementById(id); window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL });
const reopen = (page, id) => page.evaluate((id) => { window.openPanelForBlock(document.getElementById(id)); }, id);
/* 꼴 = c8-layout-std.dom.spec.js — 포커스가 칸에 남으면 ⌘Z 가 입력칸 글 되돌리기로 감 */
const undo = async (page) => { await page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); }); await settle(page); };
/* 칸이 표준 틀 안(다리)인지 · 옛 자리(rest)가 아닌지 */
const inStd = (page, sel) => page.evaluate((sel) => { const n = document.querySelector(sel); return !!(n && n.closest('[data-std-doc] .prop-std') && !n.closest('.prop-std-rest')); }, sel);
const setVal = (page, sel, v) => page.evaluate(({ sel, v }) => { const n = document.querySelector(sel); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, { sel, v });

test.describe('dstd card 묶음', () => {
  for (const T of B) {
    test(`card ${T.blk} ${T.cls} — D1 옛 바이트 · D2 다리 · D3 흐림 · D4 rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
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
      /* 지디 261223 판 ⓑ · 다른 손 검토 반영 — 끔 판 옛 부위 라벨 = 칸 품은 .prop-sec-body 맨 윗단 덩어리 앞 형제 거슬러 첫 .prop-field-label */
      const offLbl = ({ 35: 1, 36: 1 }[T.blk]) ? await page.evaluate(({ x, PANEL }) => { const el = document.querySelector(PANEL)?.querySelector('#' + CSS.escape(x)); let top = el; while (top?.parentElement && !top.parentElement.matches('.prop-sec-body')) top = top.parentElement; if (!top?.parentElement) return ''; for (let s = top.previousElementSibling; s; s = s.previousElementSibling) { const l = s.matches('.prop-field-label') ? s : [...s.querySelectorAll('.prop-field-label')].pop(); if (l) return l.textContent.trim(); } return ''; }, { x: `${T.p}-${T.blk === '35' ? 'title' : 'typo'}-size-number`, PANEL }) : '';
      if ({ 35: 1, 36: 1 }[T.blk]) expect(offLbl, '지디 261223 판 ⓑ 끔 판 옛 부위 라벨 있음(빈 글 = 빨강)').not.toBe('');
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

        /* D5 — 다리 빠짐 결함(c78 D4 · 패딩 제외 체크가 rest 에 있던 꼴) = 표준 줄 안 · 산 칸 */
        await reopen(page, id);
        for (const sel of T.live || []) {
          expect(await inStd(page, sel), `${sel} = 표준 줄(rest 아님)`).toBe(true);
          expect(await page.evaluate((sel) => !document.querySelector(sel).disabled && !document.querySelector(sel).closest('[data-std-dim]'), sel), `${sel} 살아 있음`).toBe(true);
        }

        /* D3 */
        await reopen(page, id);
        const dims = await page.evaluate((PANEL) => [...document.querySelectorAll(`${PANEL} [data-std-dim]`)].map((s, i) => { s.dataset.d3 = String(i); return { i, why: s.dataset.stdDim, k: s.dataset.k, ctl: [...s.querySelectorAll('input,select,button,textarea')].map((c) => (c.disabled || (c.getAttribute('aria-disabled') === 'true' && c.readOnly)) && c.title === s.dataset.stdDim) }; }), PANEL);
        expect(dims.length, '흐림 칸 ≥ 1').toBeGreaterThanOrEqual(T.blk === '54' ? 4 : 5);
        for (const d of dims) {
          expect(d.why, `${d.k} 까닭`).toBeTruthy();
          expect(d.ctl.every(Boolean), `${d.k} 칸 disabled 또는 aria-disabled+readOnly(#176) + title=까닭`).toBe(true);
          const b0 = await page.evaluate((id) => document.getElementById(id).outerHTML, id);
          await page.click(`[data-d3="${d.i}"]`, { force: true });
          expect(await page.evaluate((id) => document.getElementById(id).outerHTML, id), `${d.k} 눌러도 블럭 무변`).toBe(b0);
        }

        /* D4 — 다리에 놓은 a 칸 id(이 블럭 byBlock + 묶음 공통 · skip * 절·export 뺌) · 판정 1·4·5 (가) 반영 중 · 시험 전: selection 절이 없으면 35·36(special 끌어옴) 말고는 뺌 · effects/shadow-preset 넣음 */
        await reopen(page, id);
        const r = await page.evaluate(({ PANEL, BR, id }) => {
          const b = document.getElementById(id), P = document.querySelector(PANEL);
          const ent = BR.byBlock.find((e) => b.matches(e.sel)) || {}, p = ent.p ?? BR.p;
          const ids = [];
          for (const src of [BR.sec || {}, ent.sec || {}]) for (const [K, m] of Object.entries(src)) {
            if (K === 'export' || ent.exc?.[K]?.skip?.includes('*')) continue;
            if (K === 'selection' && !P.querySelector('[data-sec="selection"]') && !['35', '36'].includes(ent.blk)) continue;
            /* 앱 apply.js find() 와 같은 규칙 — 다리 값의 {p} 전부 갈음(replaceAll · 한 값에 {p} 둘 = text 흐름 정렬 줄째 다리) */
            for (const v of Object.values(m)) for (const x of [].concat(v)) ids.push(x.replaceAll('{p}', p));
          }
          return ids.map((q) => { const n = /^[.\[]/.test(q) ? P.querySelector(q) : P.querySelector('#' + CSS.escape(q)); return [q, !n ? 'none' : n.closest('.prop-std-rest') ? 'rest' : n.closest('.prop-std') ? 'std' : 'out']; });
        }, { PANEL, BR, id });
        for (const [q, w] of r) if (w !== 'none') expect(w, `a 칸 ${q} = .prop-std 안(rest 아님)`).toBe('std');
        expect(r.some(([, w]) => w === 'std'), 'a 칸 ≥ 1 이 .prop-std 안').toBe(true);
        if ({ 35: 1, 36: 1 }[T.blk]) expect(await page.evaluate(({ x, PANEL, offLbl }) => { const el = document.querySelector(PANEL)?.querySelector('#' + CSS.escape(x)); const l = [...(el?.closest('[data-std-keep-old]')?.querySelectorAll('.prop-field-label') || [])].find((n) => n.textContent.trim() === offLbl); return { vis: !!el?.offsetParent, lbl: l ? offLbl : null, lblVis: !!l?.offsetParent, rest: !!el?.closest('.prop-std-rest') }; }, { x: `${T.p}-${T.blk === '35' ? 'title' : 'typo'}-size-number`, PANEL, offLbl }), '지디 261223 판 ⓑ 크기 칸 = 끔 판 옛 부위 라벨(같은 글·보임)과 함께 보임(rest 아님 · 옛 몸 자리)').toEqual({ vis: true, lbl: offLbl, lblVis: true, rest: false });
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.card = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
