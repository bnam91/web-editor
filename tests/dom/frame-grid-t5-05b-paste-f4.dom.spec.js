/* frame-grid-t5-05b-paste-f4.dom.spec.js — T5-05b(#303 · 지디 판 · 탑 261215) 그리드 칸 ⌘C → 다른 칸 ⌘V 때 체크 무늬·톤·불투명이 안 따라옴 · 빨 먼저 · f4 · 앱 0 · 바탕 train d8a6060ed
 *   자리 = js/frame-grid.js frameGridCopyCells / frameGridPasteCells(_DECO_DS = bg·radius·padY·padX·alignItems·justifyContent 만 · 딸린 클래스 0)
 *   ⌘C/⌘V = 앱 함수 window.frameGridCopyCells() / frameGridPasteCells() 직접(editor.js:2305·2323 이 키에서 부르는 것 · OS 클립보드·현빈 창 0)
 *   P1 r0c0(체크 켬 · 다크 톤 · 불투명 0.5 · 열기 복원 길로 차림) 복사 → r0c1 붙임 → r0c1 = sec-bg-empty·무늬 · checkerTone dark · has-bg-opacity·bgOpacity 0.5·::before 색 셋 다 같음
 *   P0 [대조 · 오늘 초 · 고친 뒤도 초] 맨 칸 r0c0 복사(세 키 = null 갈래) → 맨 칸 r0c1 붙임 = 오늘과 같은 결과(체크·톤·불투명 0)
 *      ★이름 바로잡음(지디 판 · 탑 261215) — 옛 이름 «세 키 없는 꾸러미»는 틀림: 고친 앱 꾸러미는 세 키를 null 로 담음 = 이 시험은 «맨 칸 복사 → null 갈래»를 잼(옛 판 꾸러미 주입 아님 · _fgClip 은 모듈 안)
 *   P2 맨 칸 r0c0 ⌘C → 체크·다크·불투명 칸 r0c1 ⌘V = 붙인 칸 셋 다 0(sec-bg-empty·checkerTone·has-bg-opacity 없음)
 *      근거 = 업무진행법 40행 구글 시트 기준: 붙여넣기는 서식까지 갈아씀(지디 판 · 탑 261215) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구(frame-grid-add-row-inherit 와 같은 차림)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, deco, at = 0) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ deco, at }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1 });
    const k = [...document.getElementById(id).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === at);
    if (deco) Object.assign(k.dataset, deco);
    window.deselectAll(); window._activeFrame = null;
    const o = window.serializeProject(); c.innerHTML = ''; await window.applyProjectData(JSON.parse(o));   // 열기 복원 길 = 클래스·변수를 dataset 에서 세움
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { deco, at });
  await raf(page);
  return { errs, host };
}
const look = (page, host, r, c) => page.evaluate(({ host, r, c }) => {
  const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === r && +x.dataset.gc === c);
  return k && { checker: k.classList.contains('sec-bg-empty'), img: getComputedStyle(k).backgroundImage, tone: k.dataset.checkerTone ?? null,
    hasOp: k.classList.contains('has-bg-opacity'), op: k.dataset.bgOpacity ?? null, before: getComputedStyle(k, '::before').backgroundColor };
}, { host, r, c });
const copyPaste = (page, host) => page.evaluate((host) => {
  const cell = (c) => [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === c);
  const pick = (k) => { window.deselectAll(); window._activeFrame = null; k.classList.add('selected'); };
  pick(cell(0)); const cp = window.frameGridCopyCells();
  pick(cell(1)); const ps = window.frameGridPasteCells();
  return { cp, ps };
}, host);

test('P1 T5-05b 체크·다크 톤·불투명 0.5 칸 ⌘C → 다른 칸 ⌘V = 붙인 칸 셋 다 같음', async ({ page }) => {
  const { errs, host } = await scene(page, { bg: '#ffeecc', bgOpacity: '0.5', bgImgEmpty: '1', checkerTone: 'dark' });
  const src = await look(page, host, 0, 0);
  expect(src, '[전제] r0c0 체크(sec-bg-empty · 무늬) · 다크 톤 · 불투명(has-bg-opacity · 0.5)').toEqual({ checker: true, img: expect.stringMatching(/gradient/), tone: 'dark', hasOp: true, op: '0.5', before: expect.stringMatching(/^rgba?\(255, 238, 204/) });
  expect(await copyPaste(page, host), '[전제] 칸 복사·붙이기 둘 다 돎(true)').toEqual({ cp: true, ps: true });
  await raf(page);
  const dst = await look(page, host, 0, 1);
  expect.soft({ checker: dst.checker, img: dst.img }, '★T5-05b ① 붙인 칸 체크 = sec-bg-empty · 계산 무늬 같음').toEqual({ checker: src.checker, img: src.img });
  expect.soft(dst.tone, '★T5-05b ② 붙인 칸 checkerTone dark').toBe(src.tone);
  expect.soft({ hasOp: dst.hasOp, op: dst.op, before: dst.before }, '★T5-05b ③ 붙인 칸 불투명 = has-bg-opacity · bgOpacity 0.5 · ::before 색 같음').toEqual({ hasOp: src.hasOp, op: src.op, before: src.before });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('P0 [대조] 맨 칸 복사(세 키 null 갈래) → 맨 칸 붙임 = 오늘과 같은 결과(체크·톤·불투명 0)', async ({ page }) => {
  const { errs, host } = await scene(page, null);
  const src = await look(page, host, 0, 0);
  expect({ checker: src.checker, tone: src.tone, hasOp: src.hasOp, op: src.op }, '[전제] r0c0 맨 칸(세 키 0)').toEqual({ checker: false, tone: null, hasOp: false, op: null });
  expect(await copyPaste(page, host), '[전제] 칸 복사·붙이기 둘 다 돎(true)').toEqual({ cp: true, ps: true });
  await raf(page);
  const dst = await look(page, host, 0, 1);
  expect({ checker: dst.checker, img: dst.img, tone: dst.tone, hasOp: dst.hasOp, op: dst.op }, '[대조] 붙인 칸 = 오늘과 같음(체크 0 · 무늬 none · 톤 0 · 불투명 0)').toEqual({ checker: false, img: 'none', tone: null, hasOp: false, op: null });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('P2 T5-05b 맨 칸 ⌘C → 체크·다크·불투명 칸 ⌘V = 붙인 칸 셋 다 0(서식까지 갈아씀 · 업무진행법 40행 구글 시트 기준)', async ({ page }) => {
  const { errs, host } = await scene(page, { bg: '#ffeecc', bgOpacity: '0.5', bgImgEmpty: '1', checkerTone: 'dark' }, 1);
  const src = await look(page, host, 0, 0), tgt = await look(page, host, 0, 1);
  expect({ checker: src.checker, tone: src.tone, hasOp: src.hasOp, op: src.op }, '[전제] r0c0 맨 칸(세 키 0)').toEqual({ checker: false, tone: null, hasOp: false, op: null });
  expect({ checker: tgt.checker, tone: tgt.tone, hasOp: tgt.hasOp, op: tgt.op }, '[전제] r0c1 체크 · 다크 · 불투명 0.5').toEqual({ checker: true, tone: 'dark', hasOp: true, op: '0.5' });
  expect(await copyPaste(page, host), '[전제] 칸 복사·붙이기 둘 다 돎(true)').toEqual({ cp: true, ps: true });
  await raf(page);
  const dst = await look(page, host, 0, 1);
  expect.soft({ checker: dst.checker, img: dst.img }, '★T5-05b P2 ① 붙인 칸 체크 0(sec-bg-empty 없음 · 무늬 none)').toEqual({ checker: false, img: 'none' });
  expect.soft(dst.tone, '★T5-05b P2 ② 붙인 칸 checkerTone 없음').toBe(null);
  expect.soft({ hasOp: dst.hasOp, op: dst.op }, '★T5-05b P2 ③ 붙인 칸 불투명 0(has-bg-opacity 없음 · bgOpacity 없음)').toEqual({ hasOp: false, op: null });
  expect(errs, '화면 오류 0').toEqual([]);
});
