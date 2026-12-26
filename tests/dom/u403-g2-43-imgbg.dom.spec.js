/* u403-g2-43-imgbg — U403 G2 43 비교표 «그림 배경» 줄: 색 칸 + ✕(#cmp-imgbg-color-clear) 둘 다 Component 탭 표준 절 안(시험 손 · 앱 코드 손 0)
 * 고침 = 4b3a147d0 js/dstd/bridge/card.js special:Fill 'cmp-imgbg-color' 값 = [색 칸, ✕] 둘 차례로(옛 = 색 칸 한 줄 → ✕ 가 .prop-std-rest 에 남음)
 * 장면: S3 boot → openBlock('43')(깃발 다 켬 · 고름 · 패널) → dataset.imgBg 넣음(✕ 는 imgBg 있을 때만 · prop-comparison.js:190) → 칸 고름 0(블럭 고름) → openPanelForBlock → Component 탭
 * 양성: bootApp overlay 로 card.js 만 옛 한 줄로 갈아 냄 → 같은 단언이 빨(✕ 가 rest) — test.fail
 *   하네스 route 는 bootApp 안에서 걸림 · Playwright 는 나중 route 가 먼저 → boot 전에 건 page.route 는 하네스에 가려 안 돎 ⇒ bootApp(page, { overlay }) 가 깨끗한 길(_root-harness.js bootApp 머리말 opts.overlay) */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const CARD = '/js/dstd/bridge/card.js';
/* ★다리 꼴 바뀜(dcc90629c · U403 블럭 파 card): 열쇠 'cmp-imgbg-color:0-0' · 값 [hex, ✕] → 옛 한 줄 = hex 하나(✕ 빠짐 = rest 로 감) · 옛 꼴 문자열은 이제 없어 양성이 «전제 깨짐»으로 test.fail 빨(G5 spots) */
const NEW = `['cmp-imgbg-color-hex', 'cmp-imgbg-color-clear']`;
const OLD = `'cmp-imgbg-color-hex'`;
const OLD_ENTRY = `'cmp-imgbg-color:0-0': ${OLD} }`;

test.use({ viewport: { width: 1600, height: 1400 } });

/* 장면 + 잼(단언 0 · 사실만 돌림) */
async function scene(page, errs) {
  const t = await openBlock(page, '43');
  const sel = await page.evaluate(async () => {
    const b = window.__u3T;
    b.dataset.imgBg = '#ff0000';
    window.cmpSetSelCells(b, []);
    window.cmpSetActiveCell(b, null);
    window.openPanelForBlock(b);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((r) => setTimeout(r, 300));
    return window.cmpGetSelCells(b).length;
  });
  const tb = await tab(page, 'component');
  const m = await page.evaluate(() => {
    const pr = document.getElementById('panel-right');
    /* 색 칸 = 다리 첫 선택자 '[id^="cmp-imgbg-color"]' 첫 맞음(✕ 뺌) → 감싸개 .prop-color-field(apply WRAP) · colorFieldHTML 은 -color/-hex/-alpha 만 냄(#cmp-imgbg-color 꼭 맞는 id 없음 · color-picker.js:1373) */
    const pick = (id) => (id === 'cmp-imgbg-color' ? ((e) => (e && e.closest('.prop-color-field')) || e)(pr.querySelector('[id^="cmp-imgbg-color"]:not(#cmp-imgbg-color-clear)')) : pr.querySelector('#' + id));
    const one = (id) => {
      const e = pick(id), s = e && e.closest('[data-std-doc]');
      return { has: !!e, vis: !!e && e.getClientRects().length > 0, inRest: !!e && !!e.closest('.prop-std-rest'), doc: s ? s.dataset.stdDoc : null, secTab: s ? (s.dataset.secTab || '') : null, s };
    };
    const c = one('cmp-imgbg-color'), x = one('cmp-imgbg-color-clear');
    const same = !!c.s && c.s === x.s;
    delete c.s; delete x.s;
    return { c, x, same, restClear: pr.querySelectorAll('.prop-std-rest #cmp-imgbg-color-clear').length, imgBg: window.__u3T.dataset.imgBg || '' };
  });
  return { t, sel, tb, ...m, errs: errs.filter((e) => !/ResizeObserver/.test(e)) };
}

/* 단언 — 본 시험·양성 같은 자 */
function check(r) {
  const J = JSON.stringify(r);
  expect.soft(r.tb, `Component 탭 고름 · 기대 true · 실제 ${r.tb} · ${J}`).toBe(true);
  expect.soft([r.c.has, r.c.vis, r.x.has, r.x.vis], `#panel-right 색 칸·✕ · 기대 [있음,보임,있음,보임]=[true,true,true,true] · 실제 ${JSON.stringify([r.c.has, r.c.vis, r.x.has, r.x.vis])} · ${J}`).toEqual([true, true, true, true]);
  expect.soft([r.c.inRest, r.x.inRest], `.prop-std-rest 안 · 기대 [색 칸 false, ✕ false] · 실제 ${JSON.stringify([r.c.inRest, r.x.inRest])} · ${J}`).toEqual([false, false]);
  expect.soft([r.same, !!r.c.doc, r.c.secTab !== 'design'], `같은 [data-std-doc] 절 · 그 절 Component 탭 · 기대 [같음 true, 문서 있음 true, design 아님 true] · 실제 색 칸 절 ${r.c.doc}(tab ${r.c.secTab}) · ✕ 절 ${r.x.doc}(tab ${r.x.secTab}) · 같음 ${r.same}`).toEqual([true, true, true]);
  expect.soft(r.restClear, `.prop-std-rest #cmp-imgbg-color-clear 수 · 기대 0 · 실제 ${r.restClear}`).toBe(0);
  expect.soft(r.errs, `pageerror · 기대 0 · 실제 ${r.errs.length}`).toEqual([]);
}

test('G2 43 그림 배경 — 색 칸 + ✕ 둘 다 Component 탭 같은 표준 절 · rest 0', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  const r = await scene(page, errs);
  expect(r.sel, `[전제] 칸 고름 · 기대 0(블럭 고름) · 실제 ${r.sel}`).toBe(0);
  expect(r.imgBg, `[전제] dataset.imgBg · 기대 #ff0000 · 실제 ${r.imgBg}`).toBe('#ff0000');
  check(r);
});

test('[양성] 다리 옛 한 줄 → rest 에 ✕', async ({ page }) => {
  test.fail();
  test.setTimeout(90000);
  const src = fs.readFileSync(path.join(ROOT, CARD), 'utf8');
  const body = src.split(NEW).join(OLD);
  const errs = await bootApp(page, { overlay: new Map([[CARD, Buffer.from(body)]]) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  const served = await page.evaluate(async (p) => (await (await fetch(p)).text()), CARD);
  const r = await scene(page, errs);
  /* 전제가 안 서면 단언 없이 통과 → test.fail 이 «통과했다» 빨(양성이 헛빨로 초록 되는 길 막음) */
  const pre = { oldServed: served.includes(OLD_ENTRY), newGone: !served.includes(NEW), sel: r.sel, imgBg: r.imgBg, colorHas: r.c.has, clearHas: r.x.has, tb: r.tb, errs: r.errs.length };
  if (!pre.oldServed || !pre.newGone || pre.sel !== 0 || pre.imgBg !== '#ff0000' || !pre.colorHas || !pre.clearHas || pre.tb !== true || pre.errs) {
    console.log(`[양성 전제 깨짐 · 이 판은 무효 → test.fail 빨] ${JSON.stringify(pre)}`);
    return;
  }
  console.log(`[양성] 옛 한 줄 심음 · ${JSON.stringify({ restClear: r.restClear, inRest: r.x.inRest })}`);
  check(r);
});
