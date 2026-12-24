/* dstd-frame — frame 묶음 다리(js/dstd/bridge/frame.js byBlock) · 블럭 10(70·71 = 같은 섹션 패널 한 판)
 * 블럭당 시험 하나: D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1(양성대조)
 *   D2 살아 있음 = 다리로 옮긴 칸에 값 → 블럭 반영(기대값 = 패널 배선 원문의 저장 키) → window.undo() 되돌림(포커스 남은 ⌘Z = 입력칸 글 되돌림) · 섹션·슬라이드 = 다리 칸이 값 칸 아님 → 옮긴 노드가 같은 id 하나인지만
 *   D3 흐림 = [data-std-dim] 칸마다 컨트롤 disabled · title = 까닭 · 눌러도 저장 바이트 무변 · 열쇠 ⊆ 기대 목록
 *   D4 rest = 다리에 놓은 a 칸 id(a 목록 = bridge/frame.js 값) 가 .prop-std-rest 안에 0 · 패널에 있는 것은 모두 .prop-std 안 · c 칸 자리는 안 잼(통과조건 = 원문·카탈로그 main 만)
 *   template = 표준 틀(TPL · 섹션 제외 · 판정 5 (가) 반영 중 · 시험 전) · export 절 = 첫 판 옛 몸(다리·기대 0) · Selection = 판정 ① 대기(기대 0)
 * 블럭 = 넣기 메뉴가 부르는 add 함수 · 깃발 dstdApply.FAMILY.frame = 시험 안에서만 켜고 끝에 끔 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* a = 다리 값 id · dim = 조사 b·std_missing 칸(그 블럭 패널에 그 절이 있을 때만 그려짐) · d2 = [칸 id, 넣을 값, 저장 키, 기대값] */
const ROT = ['rotation:0-0', 'rotation:0-1', 'rotation:0-2', 'rotation:0-3'];
const A_FRAME = ['ss-pos-x', 'ss-pos-y', 'ss-rotate-deg', 'ss-rotate-90', 'ss-flip-h', 'ss-flip-v', 'ss-bg-color', 'ss-fill-color-chips', 'ss-stroke-body', 'ss-radius-num', 'ss-fx-list', 'ss-fullbleed-toggle', 'ss-clip-toggle'];
const CORNERS_FRAME = ['ss-radius-num', 'ss-corners', 'ss-radius-num-tl', 'ss-radius-num-br'];
const A_SEC = ['sec-bg-color', 'sec-bg-chips'];
const TPL = ['blk-tpl-name', 'blk-tpl-folder', 'blk-tpl-folder-new-wrap', 'blk-tpl-tags', 'blk-tpl-save'];
const CASES = [
  { b: '28', corners: CORNERS_FRAME, sel: '.frame-block', add: 'addFrameBlock()', open: 'showFrameProperties', a: [...A_FRAME, ...TPL], dim: ['gap:0-0', 'gap:0-1'], d2: ['ss-rotate-deg', '15', 'rotateDeg', '15'] },
  /* 판정 3: 일반(비스택) 프레임 Gap 두 칸 흐림 = 정당 → gap:0-0·gap:0-1 조사 기대에 더함 */
  { b: '39', corners: CORNERS_FRAME, sel: '.frame-block[data-buzz="1"]', add: 'addBuzzBlock()', open: 'showFrameProperties', a: [...A_FRAME, ...TPL], dim: ['gap:0-0', 'gap:0-1'], d2: ['ss-rotate-deg', '15', 'rotateDeg', '15'] },
  /* 판정 3: 일반(비스택) 프레임 Gap 두 칸 흐림 = 정당 → gap:0-0·gap:0-1 조사 기대에 더함 */
  { b: '48', corners: CORNERS_FRAME, sel: '.frame-block[data-banner-preset]', add: "addBannerBlock('frame_8')", open: 'showFrameProperties', a: [...A_FRAME, ...TPL], dim: ['gap:0-0', 'gap:0-1'], d2: ['ss-rotate-deg', '15', 'rotateDeg', '15'] },
  { b: '42', sel: '.slide-block', add: 'addSlideBlock()', a: ['sld-x-number', 'sld-y-number', 'sld-fullbleed', 'sld-gap-number', 'open-anim-btn', ...TPL], dim: [...ROT, 'dimensions:end', 'clip-content:0-0', 'indiv-pad:0-0', 'gap:0-1', 'corners:0-0'], live: 'open-anim-btn' },
  { b: '38', corners: ['mdl-radius-number', 'mdl-corners', 'mdl-radius-number-tl'], sel: '.modal-block', add: 'addModalBlock()', a: ['mdl-x-number', 'mdl-y-number', 'mdl-rot-number', 'mdl-rot-90', 'mdl-flip-h', 'mdl-flip-v', 'mdl-typo-font-picker', 'mdl-typo-font-weight', 'mdl-typo-size-number', 'mdl-typo-style-group', 'mdl-typo-lh-number', 'mdl-typo-ls-number', 'mdl-text-align-group', 'mdl-bg-color', 'mdl-stroke-body', 'mdl-radius-number', 'mdl-drop-group', ...TPL], dim: ['dimensions:end', 'indiv-pad:0-0', 'exclude-padding:0-0', 'clip-content:0-0', 'gap:0-0', 'gap:0-1', 'cvar:0-0'], d2: ['mdl-rot-number', '15', 'rotation', '15'] },
  { b: '47', corners: ['bn2-radius-num', 'bn2-corners', 'bn2-radius-num-tl'], sel: '.banner02-block', add: 'addBanner02Block()', a: ['bn2-tx', 'bn2-ty', 'bn2-line-0-typo-font-picker', 'bn2-line-0-typo-font-weight', 'bn2-line-0-typo-size-number', 'bn2-line-0-typo-ls-number', 'bn2-align-group', 'bn2-bg-color', 'bn2-radius-num', ...TPL], dim: ['alignment:0-0', 'alignment:end', ...ROT, 'text-style:0-0', 'line-height:0-0', 'cvar:0-0'], d2: ['bn2-tx', '40', 'textX', '40'] },
  { b: '68', sel: '.zoom-block', add: 'addZoomBlock()', a: ['zm-rot-num', 'zm-rot-90', 'zm-flip-h', 'zm-flip-v', 'zm-typo-size-number', 'zm-txa-group', 'zm-fill-color', 'zm-bd-fields', 'zm-drop-group', ...TPL], dim: ['alignment:0-0', 'alignment:end', 'position:0-0', 'position:0-1', 'font:0-0', 'weight-size:0-0', 'text-style:0-0', 'line-height:0-0', 'line-height:0-1', 'cvar:0-0', 'corners:0-0'], d2: ['zm-rot-num', '15', 'rot', '15'] },
  { b: '70', sel: '.section-block:not([data-thumb])', add: 'addSection()', a: A_SEC, dim: ['exclude-padding:0-0'], live: 'sec-bg-color', section: true },
  { b: '74', sel: '.section-block[data-thumb="youtube"]', add: 'addYoutubeThumbSection()', a: A_SEC, dim: ['exclude-padding:0-0'], live: 'sec-bg-color', section: true },
];

/* 프레임(28·39·48) = panel-dispatch 표에 없음(openPanelForBlock → false · 패널 안 열림) → 캔버스 길 showFrameProperties 로 엶
 * 탐침 calls = 이 snap 안에서만 dstdApply 를 감싸 «이 블럭으로 불린 수» 셈(끝에 원래 함수로 되돌림) */
const snap = (page, id, C) => page.evaluate(async ({ id, PANEL, section, open }) => {
  const b = document.getElementById(id);
  const warn = console.warn, warns = [];
  const F = window.dstdApply;
  let calls = 0;
  if (F) { window.dstdApply = Object.assign((panel, blk, ...r) => { if (blk === b) calls++; return F(panel, blk, ...r); }, { FAMILY: F.FAMILY }); }
  console.warn = (...a) => { warns.push(a.map((x) => (x && x.stack) || String(x)).join(' ')); warn.apply(console, a); };
  let opened;
  try { if (section) opened = await window.showSectionProperties(b); else if (open) opened = window[open](b); else opened = window.openPanelForBlock(b); } finally { console.warn = warn; if (F) window.dstdApply = F; }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()), warns, calls, opened: opened === false ? false : true };
}, { id, PANEL, section: C.section, open: C.open });

test.describe('dstd frame 묶음 다리', () => {
  for (const C of CASES) {
    test(`frame ${C.b} — D1 옛 바이트 · D2 산 칸 · D3 흐림 · D4 rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      try {
        const id = await page.evaluate(async ({ sel, add, section }) => {
          if (!section) { await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); }
          const ids0 = [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id);
          await new Function(`return window.${add}`)();
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          return [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id).find((x) => x && !ids0.includes(x));
        }, C);
        expect(id, `새 블럭 ${C.b}`).toBeTruthy();

        /* D1 */
        const on = await snap(page, id, C);
        expect(on.std, 'D1 끔 = [data-std-doc] 0').toBe(0);
        await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
        const off = await snap(page, id, C);
        await page.evaluate(() => { window.dstdApply = window.__dstdF; });
        expect(on.html, 'D1 끔 = dstdApply 지운 판과 html 같음').toBe(off.html);
        expect(on.proj, 'D1 저장 바이트 같음').toBe(off.proj);
        await page.evaluate(() => { window.dstdApply.FAMILY.frame = true; });
        const ctl = await snap(page, id, C);
        expect(ctl.opened, 'D1 패널 입구가 열림(false = 그 블럭 입구 아님)').toBe(true);
        expect(ctl.calls, 'D1 탐침 = dstdApply 가 이 블럭으로 불림').toBeGreaterThanOrEqual(1);
        expect(ctl.std, `D1 양성대조 켬 = [data-std-doc] ≥ 1 · warn: ${ctl.warns.join(' | ')}`).toBeGreaterThanOrEqual(1);
        expect(ctl.proj, 'D1 켬도 저장 바이트 같음').toBe(on.proj);

        /* D4 */
        const d4 = await page.evaluate(({ PANEL, a }) => {
          const p = document.querySelector(PANEL), inRest = [], outStd = [];
          for (const id of a) { const n = p.querySelector('#' + CSS.escape(id)); if (!n) continue;
            if (n.closest('.prop-std-rest')) inRest.push(id); else if (!n.closest('.prop-std')) outStd.push(id); }
          return { inRest, outStd };
        }, { PANEL, a: C.a });
        expect(d4.inRest, 'D4 rest 안에 다리 a 칸 0').toEqual([]);
        expect(d4.outStd, 'D4 다리 a 칸 = 모두 .prop-std 안').toEqual([]);
        if (/^(ss|mdl)-/.test(C.a[0])) expect(await page.evaluate(({ PANEL, q }) => { const n = document.querySelector(PANEL + ' #' + q); return !!n && n.hidden && n.hasAttribute('data-std-drop'); }, { PANEL, q: C.a[0].split('-')[0] + '-stroke-sides' }), 'D4 drop 면별 굵기 = hidden + data-std-drop(판정 8 (가) 반영 중 · 시험 전 · 표준 안·rest 0 셈 밖)').toBe(true);

        /* D5 Appearance 모서리 줄 통째 = 반지름·모서리 단추·네 칸이 한 [data-rid=corners] 줄 안(고치기 전 = 단추·네 칸 rest) */
        if (C.corners) {
          const d5 = await page.evaluate(({ PANEL, ids }) => ids.filter((x) => !document.querySelector(`${PANEL} .prop-std [data-rid="corners"] #${CSS.escape(x)}`)), { PANEL, ids: C.corners });
          expect(d5, 'D5 corners 줄 통째 = 모서리 칸 모두 그 줄 안').toEqual([]);
        }

        /* D3 */
        const d3 = await page.evaluate(async (PANEL) => {
          const p = document.querySelector(PANEL), before = JSON.stringify(window.serializeProject()), bad = [], keys = [];
          for (const s of p.querySelectorAll('.slot[data-std-dim]')) {
            const rid = s.closest('[data-rid]')?.dataset.rid;
            keys.push(`${rid}:${s.dataset.k.split(':').pop()}`);
            if (!s.dataset.stdDim) bad.push(`${rid} 까닭 없음`);
            for (const c of s.querySelectorAll('input,select,button,textarea')) {
              if (!c.disabled || c.title !== s.dataset.stdDim) bad.push(`${c.id || c.tagName} 안 막힘`);
              c.click();
            }
          }
          await new Promise((r) => setTimeout(r, 50));
          return { bad, keys, same: before === JSON.stringify(window.serializeProject()) };
        }, PANEL);
        expect(d3.bad, 'D3 흐림 칸 = disabled + title 까닭').toEqual([]);
        expect(d3.same, 'D3 눌러도 블럭 무변').toBe(true);
        if (C.dim.length) expect(d3.keys.length, 'D3 흐림 칸 ≥ 1').toBeGreaterThanOrEqual(1);
        expect(d3.keys.filter((k) => !C.dim.includes(k)), 'D3 흐림 열쇠 ⊆ 조사 b·std_missing').toEqual([]);

        /* D2 */
        if (C.d2) {
          const [nid, val, key, want] = C.d2;
          const r = await page.evaluate(({ PANEL, nid, val, key, id }) => {
            const n = document.getElementById(nid);
            if (!n || !n.closest(`${PANEL} [data-std-doc] .prop-std`)) return { moved: false };
            const was = document.getElementById(id).dataset[key];
            n.focus(); n.value = val;
            n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true }));
            n.blur();
            return { moved: true, was, now: document.getElementById(id).dataset[key] };
          }, { PANEL, nid, val, key, id });
          expect(r.moved, `D2 ${nid} = 표준 틀 안`).toBe(true);
          expect(r.now, `D2 ${nid} → dataset.${key}`).toBe(want);
          await page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); });
          await settle(page);
          const back = await page.evaluate(({ id, key }) => document.getElementById(id)?.dataset[key], { id, key });
          expect(back, 'D2 되돌림(window.undo · 입력칸 포커스 뺀 뒤)').toBe(r.was);
        } else {
          const n = await page.evaluate(({ PANEL, live }) => ({ one: document.querySelectorAll(`#${live}`).length, inStd: !!document.querySelector(`${PANEL} [data-std-doc] .prop-std #${live}`) }), { PANEL, live: C.live });
          expect(n, `D2 ${C.live} = 같은 id 하나가 표준 틀 안`).toEqual({ one: 1, inStd: true });
        }
        expect(errs, 'pageerror 0').toEqual([]);
      } finally {
        await page.evaluate(() => { if (window.dstdApply) window.dstdApply.FAMILY.frame = false; });
      }
    });
  }
});
