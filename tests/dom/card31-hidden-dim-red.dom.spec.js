/* card31-hidden-dim-red — 막힌 칸 «화면 흐림» 빨(지디 G1 판 확정 결함 · 탑-b 261230 · imac-탑-b-빨 · 앱 0 · 고칠 손 = 대성)
 *   장면 셋: ⓐ 31 카드(addCanvasBlock) 라벨 «Hidden» 모드(#cvb-label-mode-group [data-mode] 진짜 누름 · grade-in/g4-card31-align-8896.md eea4592b 장면만)
 *            ⓑ 31 카드 «하나 고름»(캔버스 칸 [data-cvb-card-idx="0"] 진짜 누름 → 흐려지는 줄 = 크기 #cvbsel-size)
 *            ⓒ 68 줌(addZoomBlock) 글자 꺼짐(새 블럭 기본 = #zm-tx-on 끔) → 글 줄(정렬·크기·글 색 hex·alpha)
 *   잣대 = 흐려져야 할 줄의 «실제 칸»(입력·단추) 화면 흐림 = 그 요소부터 문서 끝까지 computed opacity 곱(display:contents 조상은 그려지지 않으니 곱에서 뺌 = 화면 그대로)
 *   기대: 깃발 켬 = 막힘 흐림 31 = 0.35 · 68 = 0.4 ± 0.01(지디 판 261229 t4931 · 표준 막힌 칸 한 꼴) · 깃발 끔(옛 패널) = 같은 런 바탕 b0bc1ebdd 끔 실효(조상 곱) ± 0.01(판마다 log)
 *     #cvbsel-size 옛 실효 0.175 = 덮개 0.35 × 칸 제 0.5(css/editor-props.css:225) 이중 흐림 · prop-simple-card.js:163-164 → 켬 기대는 0.35(표준 한 꼴) · [전제] 바탕 곱 사슬에 31 = 0.35 · 68 = 0.4 한 마디
 *   ★이름표(라벨) 흐림 단언 0(지디: 표준 막힌 칸 꼴 = 이름표 또렷) · 지킴 = 못 누름(pointer-events = 바탕과 같음)
 *   무변 = 31 Separate·Overlay · ⓐ 31 Hidden→Separate · ⓑ 68 글자 끔→켬(#zm-tx-on 진짜 누름) 깃발 켬 = 같은 칸 곱 1
 *   음성 = 8896091fe 깃발 켬 흐림 줄 빨(대성 고침 apply -R 짝은 탑-b 가 sha 줌) · 고정 대기 0 · skip/fixme 0 · 전제 = «[전제]» 꼴 */
const { test, expect } = require('@playwright/test');
const { bootApp, pinnedBoot } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const PIN = 'b0bc1ebdd';
const FLAGS = [[true, '깃발 켬'], [false, '깃발 끔']];
const C31 = [['Alignment left', '#cvb-align-group [data-align="left"]'], ['Alignment center', '#cvb-align-group [data-align="center"]'], ['Alignment right', '#cvb-align-group [data-align="right"]'],
  ['제목 글꼴', '#cvb-title-font-trigger, .cvb-title-font-trigger'], ['굵기', '#cvb-title-font-weight'], ['크기', '#cvb-title-number'], ['Vertical position', '#cvb-tvoffset-number']];
const C31SEL = [['고른 칸 크기', '#cvbsel-size']];
const C68 = [['정렬 left', '#zm-txa-group .prop-align-btn:nth-of-type(1)'], ['정렬 center', '#zm-txa-group .prop-align-btn:nth-of-type(2)'], ['정렬 right', '#zm-txa-group .prop-align-btn:nth-of-type(3)'],
  ['글 크기', '#zm-typo-size-number'], ['글 색 hex', '#zm-txc-hex'], ['글 색 alpha', '#zm-txc-alpha']];
const CARD = ['addCanvasBlock()', 'canvas-block'], ZOOM = ['addZoomBlock()', 'zoom-block'];

async function start(page, { pin = false, on }) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = pin ? await pinnedBoot(PIN)(page) : await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function' && !!window.dstdApply.FAMILY, null, { timeout: 20000 });
  await page.evaluate((v) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = v; }); }, on);
  return errs;
}
/* 패널 멈춤 = raf 하나·둘 뒤 패널 글 같음(고정 대기 0) */
const calm = (page) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0; }, { timeout: 30000, message: '패널이 안 멈춘다' }).toBe(true);
const inP = (sel) => sel.split(', ').map((s) => '#panel-right ' + s).join(', ');
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, inP(sel));
/* 칸이 보이는 탭으로(Design 먼저 · 없으면 Component) — 탭 없는 옛 판 = 아무 일 0 */
async function showSel(page, sel) {
  for (const k of ['design', 'component']) { if (await vis(page, sel)) return true; await rpTab(page, k); await calm(page); }
  return vis(page, sel);
}
/* 새 섹션에 블럭 하나 → 고름 */
async function blockIn(page, [add, cls]) {
  await page.evaluate(async ([add, cls]) => { window.confirm = () => true; const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec); window.__dB = new Set(document.querySelectorAll('#canvas .' + cls)); await (0, eval)('window.' + add); }, [add, cls]);
  await page.waitForFunction((cls) => [...document.querySelectorAll('#canvas .' + cls)].some((e) => !window.__dB.has(e)), cls, { timeout: 30000 });
  await page.evaluate((cls) => { const b = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !window.__dB.has(e)); b.id = b.id || 'dimblk'; window.deselectAll?.(); window.selectBlock(b.id); }, cls);
  await calm(page);
}
const press = async (page, sel, what) => {
  expect(await showSel(page, sel), `[전제] ${what} 보임`).toBe(true);
  await page.locator(inP(sel)).first().click(); await calm(page);
};
/* 장면 — 31 라벨 모드 · 31 칸 하나 고름 · 68 글자 켬/끔 */
const SCENE = {
  '31 Hidden': async (p) => { await blockIn(p, CARD); await press(p, '#cvb-label-mode-group [data-mode="hide"]', '라벨 모드 Hidden'); await expect(p.locator(inP('#cvb-label-mode-group [data-mode="hide"]')), '[전제] Hidden 켜짐').toHaveClass(/\bactive\b/); },
  '31 Separate': async (p) => { await blockIn(p, CARD); await press(p, '#cvb-label-mode-group [data-mode="separate"]', '라벨 모드 Separate'); await expect(p.locator(inP('#cvb-label-mode-group [data-mode="separate"]')), '[전제] Separate 켜짐').toHaveClass(/\bactive\b/); },
  '31 Overlay': async (p) => { await blockIn(p, CARD); await press(p, '#cvb-label-mode-group [data-mode="overlay"]', '라벨 모드 Overlay'); await expect(p.locator(inP('#cvb-label-mode-group [data-mode="overlay"]')), '[전제] Overlay 켜짐').toHaveClass(/\bactive\b/); },
  '31 Hidden→Separate': async (p) => { await SCENE['31 Hidden'](p); await press(p, '#cvb-label-mode-group [data-mode="separate"]', '라벨 모드 Separate'); await expect(p.locator(inP('#cvb-label-mode-group [data-mode="separate"]')), '[전제] Hidden 뒤 Separate 켜짐').toHaveClass(/\bactive\b/); },
  '31 하나 고름': async (p) => { await blockIn(p, CARD); await p.locator('#canvas [data-cvb-card-idx="0"]').first().click(); await calm(p);
    await expect(p.locator('#canvas [data-cvb-card-idx="0"]').first(), '[전제] 칸 0 고름').toHaveClass(/\bcvb-cell-selected\b/); },
  '68 글자 꺼짐': async (p) => { await blockIn(p, ZOOM); expect(await showSel(p, '#zm-tx-on'), '[전제] 글자 칸 보임').toBe(true); await expect(p.locator(inP('#zm-tx-on')), '[전제] 새 줌 = 글자 꺼짐').not.toBeChecked(); },
  '68 글자 켬': async (p) => { await blockIn(p, ZOOM); expect(await showSel(p, '#zm-tx-on'), '[전제] 글자 칸 보임').toBe(true); await expect(p.locator(inP('#zm-tx-on')), '[전제] 끔에서 시작').not.toBeChecked(); await press(p, '#zm-tx-on', '글자 칸'); await expect(p.locator(inP('#zm-tx-on')), '[전제] 글자 켬').toBeChecked(); },
};
/* 칸마다 화면 흐림 곱 · 곱 사슬(1 아닌 마디) · pointer-events */
async function dims(page, cells) {
  const out = {};
  for (const [k, sel] of cells) {
    const shown = await showSel(page, sel);
    out[k] = await page.evaluate(([s, shown]) => { const e = document.querySelector(s); if (!e) return null;
      let p = 1; const chain = []; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'contents') continue; const o = parseFloat(cs.opacity); if (o < 1) chain.push(o); p *= o; }
      return { eff: Math.round(p * 1000) / 1000, chain, pe: getComputedStyle(e).pointerEvents, shown }; }, [inP(sel), shown]);
  }
  return out;
}

const DIM = [['31 Hidden', C31, CARD, 0.35], ['31 하나 고름', C31SEL, CARD, 0.35], ['68 글자 꺼짐', C68, ZOOM, 0.4]];
for (const [on, F] of FLAGS) {
  for (const [sc, cells, , carrier] of DIM) {
    test(`${sc} 막힌 칸 화면 흐림 = ${on ? '막힘 ' + carrier : '옛 패널 ' + PIN + ' 끔 실효'} ± 0.01 · 못 누름 지킴 · ${F}`, async ({ browser }) => {
      test.setTimeout(180000);
      const page = await browser.newPage(), old = await browser.newPage();
      const errs = await start(page, { on }), errsO = await start(old, { pin: true, on: false });
      for (const p of [page, old]) await SCENE[sc](p);
      const d = await dims(page, cells), dO = await dims(old, cells);
      console.log(`[${sc} ${F}] 지금 ${JSON.stringify(d)} · 바탕 끔 ${JSON.stringify(dO)}`);
      for (const [k] of cells) {
        expect(dO[k], `[전제] 바탕 끔 ${k} 칸 있음`).toBeTruthy();
        expect(dO[k].chain.some((o) => Math.abs(o - carrier) <= 0.001), `[전제] 바탕 끔 ${k} 곱 사슬에 막힘 흐림 ${carrier} 있음 ${JSON.stringify(dO[k].chain)}`).toBe(true);
        expect(d[k], `[전제] ${k} 칸 있음`).toBeTruthy();
        const want = on ? carrier : dO[k].eff;   // 켬 = 표준 막힌 칸 한 꼴(지디 t4931) · 끔 = 옛 패널 실효
        expect.soft(Math.abs(d[k].eff - want), `★${sc} ${k} 화면 흐림 ${d[k].eff} = ${on ? '막힘 ' + carrier : '옛 패널 실효 ' + dO[k].eff} ± 0.01(옛 실효 ${dO[k].eff})`).toBeLessThanOrEqual(0.01);
        expect.soft(d[k].pe, `지킴 ${sc} ${k} pointer-events = 바탕(${dO[k].pe})`).toBe(dO[k].pe);
      }
      expect([errs, errsO]).toEqual([[], []]);
      await page.close(); await old.close();
    });
  }
}
for (const [sc, cells] of [['31 Separate', C31], ['31 Overlay', C31], ['31 Hidden→Separate', C31], ['68 글자 켬', C68]]) {   // 덧 ⓐ Hidden→Separate · ⓑ 68 끔→켬(대성 바로잡음 · 지디 261230)
  test(`${sc} 깃발 켬 같은 칸 화면 흐림 = 1(무변)`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await start(page, { on: true });
    await SCENE[sc](page);
    const d = await dims(page, cells);
    console.log(`[${sc} 깃발 켬] ${JSON.stringify(d)}`);
    for (const [k] of cells) { expect(d[k], `[전제] ${k} 칸 있음`).toBeTruthy(); expect.soft(d[k].eff, `지킴 ${sc} ${k} 화면 흐림 1`).toBe(1); }
    expect(errs).toEqual([]);
  });
}
