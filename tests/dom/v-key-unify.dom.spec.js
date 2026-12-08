/* v-key-unify.dom.spec.js — V-KEY-HANDLERS-UNIFY-01(0.9.13 52행): 맨 V 를 따로 잡던 넷 → js/tool-modes.js 공용 «도구 모드 끝» 명부
 *   U1 주석 펜 두 점 + 맨 V → 블럭 1 확정 · 펜 꺼짐                         (annotation-tool 'annotationPen' 출구)
 *   U2 주석 펜 두 점 + Enter → 라벨 편집 중 맨 V → 라벨에 'v' 들어감 · 펜 그대로(0.9.13 52행 재채점 · 옛: 펜 꺼지고 v 안 들어감)
 *   U6 한글 ㅍ(key=ㅍ code=KeyV) → 주석 펜·숫자 스티커·하이라이트 선 셋 다 끔(판정 = e.code)
 *   U3 주석 고름 → 맨 V → 선택 풀림                                         (annotation-select 'annotationSelect' 출구)
 *   U4 숫자 스티커 모드 → 맨 V → 모드 끝                                    (count-sticker-tool 'countSticker' 출구)
 *   U5 하이라이트 선 모드 → 맨 V → 모드 끝                                  (highlight-line-tool 'highlightB' 출구)
 *   양성대조(_patches/VKEY-UNIFY-CTL.patch): editor.js 의 맨 V → exitToolModes 한 줄을 빼면 U1·U3·U4·U5 빨강 · U2 초록(직접 부름 길).
 *   장면 준비·모드 켜기만 evaluate — 그리기·고르기·V 는 진짜 마우스·키. ⛔고정 대기 0.
 *   안 잰 것: 실앱 실키 · 한글 자판(ㅍ) · Shift+V(옛 넷은 껐고 editor.js 공용 갈래는 !shiftKey 라 이제 안 끈다). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const B = '#canvas .annotation-block';
async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.exitToolModes === 'function' && typeof window.togglePenMode === 'function');   // [전제] 명부·모듈이 섰다
  await page.evaluate(() => {
    document.getElementById('canvas').innerHTML = '<div class="section-block" id="secA" style="position:relative;height:520px;background:#f4f4f6"><div class="section-inner"></div></div>';
    window.rebindAll?.(); window.clearHistory?.(); window.applyZoom?.(100); window.deselectAll?.();
    document.getElementById('secA').scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  return { errs, sr: await waitStableRect(page, '#secA') };
}
const penOn = (page) => page.evaluate(() => document.body.classList.contains('pen-mode'));
async function twoPoints(page, sr) {
  await page.click('#fp-pen-dropdown .fp-dropdown-trigger');
  await page.click('#fp-pen-menu .fp-menu-item[onclick*="togglePenMode"]');
  await expect.poll(() => penOn(page), '[전제] 펜 모드').toBe(true);
  const y = sr.top + sr.height * 0.6;
  for (const [k, x] of [sr.left + sr.width * 0.25, sr.left + sr.width * 0.75].entries()) {
    await page.mouse.click(x, y);
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('.annot-preview .annot-preview-dot').length), `[전제] 점 ${k + 1}`).toBeGreaterThanOrEqual(k + 1);
  }
}

test('U1 주석 펜 두 점 + 맨 V → 확정 · 펜 꺼짐', async ({ page }) => {
  const { errs, sr } = await setup(page);
  await twoPoints(page, sr);
  await page.keyboard.press('v');
  await expect.poll(() => penOn(page), 'U1 펜 꺼짐').toBe(false);
  expect(await page.evaluate((B) => document.querySelectorAll(B).length, B), 'U1 블럭 1 확정').toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('U2 라벨 편집 중 맨 V → 글에 v 가 들어감 · 펜 그대로(52행 재채점 — 글 칸은 글자 · FigCraft keymap.rs:81·180 tool.move V = Canvas 문맥만)', async ({ page }) => {
  const { errs, sr } = await setup(page);
  await twoPoints(page, sr);
  await page.keyboard.press('Enter');   // 두 점 + Enter = 확정 + 라벨 자동 편집(_finalizeAnnotation 기본)
  const editing = () => page.evaluate((B) => { const l = document.querySelector(B + ' .annot-label'); return !!l && l.getAttribute('contenteditable') === 'true' && document.activeElement === l; }, B);
  await expect.poll(editing, '[전제] 라벨 편집').toBe(true);
  const t0 = await page.evaluate((B) => document.querySelector(B + ' .annot-label').textContent, B);
  await page.keyboard.press('v');
  expect(t0.includes('v'), '[전제] 처음 글에 v 없음').toBe(false);
  await expect.poll(() => page.evaluate((B) => document.querySelector(B + ' .annot-label').textContent.includes('v'), B), 'U2 라벨에 v(자동 편집이 전체 선택이면 v 로 바뀜 · 끝 캐럿이면 덧붙음)').toBe(true);
  expect(await penOn(page), 'U2 펜 그대로(글자 친 것뿐)').toBe(true);
  expect(await editing(), 'U2 라벨 편집 그대로').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* U6 — 52행 재채점: 한글 자판 ㅍ(key=ㅍ · code=KeyV)도 맨 V 와 같다(판정 = e.code · IME 안전). 실키 IME 는 못 내므로 keydown 을 그 꼴로 보낸다. */
const hangulV = (page) => page.evaluate(() => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'ㅍ', code: 'KeyV', keyCode: 86, bubbles: true, cancelable: true })));
test('U6 한글 ㅍ(code KeyV) → 주석 펜 · 숫자 스티커 · 하이라이트 선 셋 다 끔', async ({ page }) => {
  const { errs, sr } = await setup(page);
  await twoPoints(page, sr);
  await hangulV(page);
  await expect.poll(() => penOn(page), 'U6 주석 펜 꺼짐').toBe(false);
  for (const [f, on] of [['enterCountStickerMode', () => document.body.classList.contains('count-stk-mode')], ['enterHighlightBMode', () => window._hlbState().mode]]) {
    await page.evaluate((f) => { document.activeElement?.blur?.(); window[f](); }, f);
    await expect.poll(() => page.evaluate(on), `[전제] ${f} 켜짐`).toBe(true);
    await hangulV(page);
    await expect.poll(() => page.evaluate(on), `U6 ${f} 꺼짐`).toBe(false);
  }
  expect(errs, errs.join('\n')).toEqual([]);
});

test('U3 주석 고름 → 맨 V → 선택 풀림', async ({ page }) => {
  const { errs, sr } = await setup(page);
  await twoPoints(page, sr);
  await page.keyboard.press('Escape');
  await expect.poll(() => penOn(page), '[전제] 펜 꺼짐(Esc)').toBe(false);
  await page.evaluate(() => document.activeElement?.blur?.());
  const r = await waitStableRect(page, B + ' .annot-label');
  await page.mouse.click(r.cx, r.cy);
  const sel = () => page.evaluate(() => document.querySelectorAll('.annotation-block.selected').length);
  await expect.poll(sel, '[전제] 주석 골라짐').toBe(1);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('v');
  await expect.poll(sel, 'U3 선택 풀림').toBe(0);
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const [name, enter, on] of [
  ['U4 숫자 스티커 모드 → 맨 V → 끝', 'enterCountStickerMode', () => document.body.classList.contains('count-stk-mode')],
  ['U5 하이라이트 선 모드 → 맨 V → 끝', 'enterHighlightBMode', () => window._hlbState().mode],
]) {
  test(name, async ({ page }) => {
    const { errs } = await setup(page);
    await page.evaluate((f) => window[f](), enter);
    await expect.poll(() => page.evaluate(on), '[전제] 모드 켜짐').toBe(true);
    await page.keyboard.press('v');
    await expect.poll(() => page.evaluate(on), `${name.slice(0, 2)} 모드 꺼짐`).toBe(false);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
