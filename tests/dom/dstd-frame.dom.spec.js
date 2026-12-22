/* dstd-frame — frame 묶음 다리(js/dstd/bridge/frame.js byBlock) · 블럭 10(70·71 = 같은 섹션 패널 한 판)
 * 블럭당 시험 하나: D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1(양성대조)
 *   D2 살아 있음 = 다리로 옮긴 칸에 값 → 블럭 반영(기대값 = 패널 배선 원문의 저장 키) → ⌘Z 되돌림 · 섹션·슬라이드 = 다리 칸이 값 칸 아님 → 옮긴 노드가 같은 id 하나인지만
 *   D3 흐림 = [data-std-dim] 칸마다 컨트롤 disabled · title = 까닭 · 눌러도 저장 바이트 무변 · 열쇠 ⊆ 기대 목록
 *   D4 rest = .prop-std-rest 바로 밑 노드 수 = 조사 json 판정 c 개수(g2~g8 · 다르면 빨강)
 * 블럭 = 넣기 메뉴가 부르는 add 함수 · 깃발 dstdApply.FAMILY.frame = 시험 안에서만 켜고 끝에 끔 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* c = 조사 g*.json 판정 c 개수 · dim = 조사 b·std_missing 칸(그 블럭 패널에 그 절이 있을 때만 그려짐) · d2 = [칸 id, 넣을 값, 저장 키, 기대값] */
const ROT = ['rotation:0-0', 'rotation:0-1', 'rotation:0-2', 'rotation:0-3'];
const CASES = [
  { b: '28', sel: '.frame-block', add: 'addFrameBlock()', c: 5, dim: ['tags-comma:0-0'], d2: ['ss-rotate-deg', '15', 'rotateDeg', '15'] },
  { b: '39', sel: '.frame-block[data-buzz="1"]', add: 'addBuzzBlock()', c: 1, dim: ['tags-comma:0-0'], d2: ['ss-rotate-deg', '15', 'rotateDeg', '15'] },
  { b: '48', sel: '.frame-block[data-banner-preset]', add: "addBannerBlock('frame_8')", c: 2, dim: ['tags-comma:0-0'], d2: ['ss-rotate-deg', '15', 'rotateDeg', '15'] },
  { b: '42', sel: '.slide-block', add: 'addSlideBlock()', c: 5, dim: [...ROT, 'dimensions:end', 'clip-content:0-0', 'indiv-pad:0-0', 'corners:0-0'], live: 'open-anim-btn' },
  { b: '38', sel: '.modal-block', add: 'addModalBlock()', c: 7, dim: ['dimensions:end', 'indiv-pad:0-0', 'exclude-padding:0-0', 'clip-content:0-0', 'cvar:0-0', 'effects:0-0'], d2: ['mdl-rot-number', '15', 'rotation', '15'] },
  { b: '47', sel: '.banner02-block', add: 'addBanner02Block()', c: 3, dim: ['alignment:0-0', 'alignment:end', ...ROT, 'text-style:0-0', 'line-height:0-0', 'cvar:0-0'], d2: ['bn2-tx', '40', 'textX', '40'] },
  { b: '68', sel: '.zoom-block', add: 'addZoomBlock()', c: 2, dim: ['alignment:0-0', 'alignment:end', 'position:0-0', 'position:0-1', 'font:0-0', 'weight-size:0-0', 'text-style:0-0', 'line-height:0-0', 'line-height:0-1', 'cvar:0-0', 'corners:0-0', 'effects:0-0'], d2: ['zm-rot-num', '15', 'rot', '15'] },
  { b: '70', sel: '.section-block:not([data-thumb])', add: 'addSection()', c: 6, dim: ['exclude-padding:0-0'], live: 'sec-export-format', section: true },
  { b: '74', sel: '.section-block[data-thumb="youtube"]', add: 'addYoutubeThumbSection()', c: 5, dim: ['exclude-padding:0-0'], live: 'sec-export-format', section: true },
];

const snap = (page, id, section) => page.evaluate(async ({ id, PANEL, section }) => {
  const b = document.getElementById(id);
  if (section) await window.showSectionProperties(b); else window.openPanelForBlock(b);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL, section });

test.describe('dstd frame 묶음 다리', () => {
  for (const C of CASES) {
    test(`frame ${C.b} — D1 옛 바이트 · D2 산 칸 · D3 흐림 · D4 rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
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
        const on = await snap(page, id, C.section);
        expect(on.std, 'D1 끔 = [data-std-doc] 0').toBe(0);
        await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
        const off = await snap(page, id, C.section);
        await page.evaluate(() => { window.dstdApply = window.__dstdF; });
        expect(on.html, 'D1 끔 = dstdApply 지운 판과 html 같음').toBe(off.html);
        expect(on.proj, 'D1 저장 바이트 같음').toBe(off.proj);
        await page.evaluate(() => { window.dstdApply.FAMILY.frame = true; });
        const ctl = await snap(page, id, C.section);
        expect(ctl.std, 'D1 양성대조 켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);
        expect(ctl.proj, 'D1 켬도 저장 바이트 같음').toBe(on.proj);

        /* D4 */
        const rest = await page.evaluate((PANEL) => document.querySelectorAll(`${PANEL} .prop-std-rest > *`).length, PANEL);
        expect(rest, `D4 rest = 조사 판정 c ${C.c}`).toBe(C.c);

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
        expect(d3.keys.length, 'D3 흐림 칸 ≥ 1').toBeGreaterThanOrEqual(1);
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
          await page.evaluate(() => document.activeElement?.blur?.());
          await page.keyboard.press('Meta+z');
          await settle(page);
          const back = await page.evaluate(({ id, key }) => document.getElementById(id)?.dataset[key], { id, key });
          expect(back, 'D2 ⌘Z 되돌림').toBe(r.was);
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
