/* slide-cell-first-text-drag-t6-08-f4 — T6-08(0.9.15 #311) 슬라이드 칸 진입 뒤 처음 넣은 글 블럭이 끌기에 안 움직인다 · 빨 먼저(f4 · 지디 판 · 탑 261215 · 앱 0 · 손 = s0pos)
 *   원문(현빈): 슬라이드 블럭 프레임 진입 후 최초 텍스트 블럭 추가 후 드래그하려니 안 됨. 미카사 사람 손 재현 = srv goditor-0915-comp/REPRO-T6-08-미카사.md
 * 길(사람 손 그대로): 새 슬라이드(addSlideBlock) → 슬라이드 가운데 더블클릭 한 번(= 슬라이드만 고름) → 한 번 더(= 칸 진입 · _activeFrame = 그 칸) → 본문 글 넣기(addTextBlock('body') = 툴바 Text › Body) → 글 가운데 잡고 0,+115 끌기
 *   E1 진입한 판 = 글이 움직임(화면 세로 MOVE_MIN 이상) · 이력 +1                ← 지금 빨
 *   E2 [대조] 진입 안 한 판(더블클릭 한 번) = 같은 끌기에 «움직임»만 단언(이력 칸 단언 0)   ← 지금 초
 *      (그 판 이력은 지금 0 칸 — 흐름 끌기 이력은 미카사 사람 손으로 가른다 · 지디 판 261215)
 *   E3 [대조] 슬라이드 통째 끌기(진입 안 함 · 슬라이드 가운데 잡고 아래 섹션으로) = 슬라이드가 그 섹션으로 옮겨짐(옛 그대로)   ← 지금 초
 *      (E3 = 고침이 «통째 끌기» 를 안 깨는지 지킴 · 지디 판 261215)
 *   (E4 «칸 진입 · 글 편집 중 가로 끌기 = 글자 선택» 은 뺌 — 75c904b83 ×3 · ffb3db993(v0.9.14) 둘 다 빨(선택 0) = 옛 그대로가 아님 · 판 기다림)
 * 잼: 글 자리 = 화면 rect(글은 칸 안 흐름 · style.left/top 없음) · 이력 = getHistoryTip().pos · 놓은 뒤 «이력 멎음»(연속 rAF 여섯 번 seq·len 그대로) 뒤 센다.
 *   탐침(75c904b83): 진입 판 +40,+25 끌기 = 안 움직이는데 이력 «작업» 한 칸 · 0,+115 = 안 움직임 · 이력 그대로 / 진입 안 한 판 0,+115 = 100px 움직임.
 * 안 잰 것: 툴바 단추 누르기(API 로 넣음) · 둘째 끌기(미카사: 조금만 움직임) · 칸 밖으로 꺼내기 · 실앱(일렉트론).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect, waitHitRect } = require('./_root-harness.js');

const STEPS = 15;
const DRAG = [0, 115];   // 미카사 끌기 2 와 같은 화면 px
const MOVE_MIN = 20;     // 움직였다 = 글 화면 세로 이동이 이만큼 이상
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 3000 }).catch(() => {}); };
const histQuiet = (page) => page.waitForFunction(() => { const t = window.getHistoryTip?.(); const k = t ? t.seq + '/' + t.len : 'n';
  if (window.__t608 !== k) { window.__t608 = k; window.__t608n = 0; return false; } return ++window.__t608n >= 6; }, null, { polling: 'raf', timeout: 5000 });

async function scene(page, enter) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window.applyZoom?.(100);
    const before = new Set(document.querySelectorAll('.slide-block'));
    window.addSlideBlock();
    [...document.querySelectorAll('.slide-block')].find((e) => !before.has(e)).dataset.t608 = 'slide';
  });
  await waitZoomSettled(page, 100);
  const sr = await waitStableRect(page, '[data-t608="slide"]', { center: true }), pt = [sr.cx, sr.cy];   // #39 누름 자리 = waitStableRect(center)
  await waitZoomSettled(page, 100);
  await page.mouse.dblclick(pt[0], pt[1]);
  await until(page, () => document.querySelector('[data-t608="slide"]')?.classList.contains('selected'));
  expect(await page.evaluate(() => window._activeFrame?.id || null), '[전제] 더블클릭 한 번 = 슬라이드만 고름(칸 진입 0)').toBeNull();
  if (enter) {
    await page.mouse.dblclick(pt[0], pt[1]);
    await until(page, () => !!window._activeFrame?.closest('[data-t608="slide"]'));
    expect(await page.evaluate(() => !!window._activeFrame?.classList.contains('sld-cell')), '[전제] 더블클릭 둘째 = 슬라이드 칸 진입(_activeFrame = sld-cell)').toBe(true);
  }
  const add = await page.evaluate(() => { const before = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body');
    const t = [...document.querySelectorAll('.text-block')].find((e) => !before.has(e)); t.dataset.t608 = 'text';
    return { inSlide: !!t.closest('[data-t608="slide"]') }; });
  expect(add.inSlide, enter ? '[전제] 진입 판 = 글이 슬라이드 칸 안에 들어감' : '[전제] 진입 안 한 판 = 글이 슬라이드 밖(섹션 흐름)').toBe(enter);
  await histQuiet(page);
  return errs;
}
const textAt = (page) => page.evaluate(() => { const r = document.querySelector('[data-t608="text"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, pos: window.getHistoryTip?.()?.pos ?? null }; });

for (const [id, enter, note] of [['E1', true, '지금 빨'], ['E2', false, '대조']]) {
  test(`${id} 슬라이드 ${enter ? '칸 진입 뒤' : '진입 없이'} 처음 넣은 글 끌기 0,+115 = 움직임${enter ? ' · 이력 +1' : '(이력 안 잼)'} (${note})`, async ({ page }) => {
    const errs = await scene(page, enter);
    await waitStableRect(page, '[data-t608="text"]', { center: true });   // 멈춘 뒤 · 가운데 — a 는 textAt 끝수 그대로(top 을 b 와 견준다)
    const a = await textAt(page);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= STEPS; i++) await page.mouse.move(a.x + DRAG[0] * i / STEPS, a.y + DRAG[1] * i / STEPS);
    await page.mouse.up();
    await histQuiet(page);
    const b = await textAt(page);
    if (enter) expect({ moved: b.top - a.top >= MOVE_MIN, hist: b.pos - a.pos }, `칸 진입 뒤 처음 글 끌기 — 화면 세로 ${Math.round(b.top - a.top)}px 움직임 · 이력 ${b.pos - a.pos} 칸(움직임 · +1 이어야)`).toEqual({ moved: true, hist: 1 });
    else expect(b.top - a.top >= MOVE_MIN, `진입 없이 처음 글 끌기 — 화면 세로 ${Math.round(b.top - a.top)}px 움직임(움직여야 · 이력은 안 잼)`).toBe(true);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('E3 [대조] 슬라이드 통째 끌기(진입 안 함) = 아래 섹션으로 옮겨짐(옛 그대로)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    const secs = [...c.querySelectorAll('.section-block')]; secs[0].dataset.t608 = 's1'; secs[1].dataset.t608 = 's2';
    window.deselectAll(); window.selectSection(secs[0]); window.applyZoom?.(100);
    const before = new Set(document.querySelectorAll('.slide-block')); window.addSlideBlock();
    [...document.querySelectorAll('.slide-block')].find((e) => !before.has(e)).dataset.t608 = 'slide';
    window.deselectAll();
  });
  await waitZoomSettled(page, 100);
  const sec0 = await page.evaluate(() => document.querySelector('[data-t608="slide"]').closest('.section-block').dataset.t608);
  expect(sec0, '[전제] 슬라이드 = 첫 섹션').toBe('s1');
  const p = await page.evaluate(() => { const sl = document.querySelector('[data-t608="slide"]'); sl.scrollIntoView({ block: 'start' });
    const r = sl.getBoundingClientRect(), t = document.querySelector('[data-t608="s2"]').getBoundingClientRect();
    return { a: [r.left + r.width / 2, r.top + r.height / 2], b: [t.left + t.width / 2, Math.min(t.top + t.height / 2, window.innerHeight - 10)] }; });
  await waitZoomSettled(page, 100);
  /* 흔들림 굳힘(TRIAGE2 E3) — 점은 배율·스크롤이 멎은 «뒤»에 잼 + 누를 점 임자 = 슬라이드 · 고름은 3s 삼킴 대신 [전제] 조건 */
  { const a = await waitHitRect(page, '[data-t608="slide"]'); await waitStableRect(page, '[data-t608="s2"]');
    const t = await page.evaluate(() => { const r = document.querySelector('[data-t608="s2"]').getBoundingClientRect(); return [r.left + r.width / 2, Math.min(r.top + r.height / 2, window.innerHeight - 10)]; });
    p.a = [a.cx, a.cy]; p.b = t; }
  await page.mouse.click(p.a[0], p.a[1]);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('[data-t608="slide"]')?.classList.contains('selected')), { message: '[전제] 슬라이드 골라짐' }).toBe(true);
  await page.mouse.move(p.a[0], p.a[1]); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) await page.mouse.move(p.a[0] + (p.b[0] - p.a[0]) * i / STEPS, p.a[1] + (p.b[1] - p.a[1]) * i / STEPS);
  await page.mouse.up();
  await expect.poll(() => page.evaluate(() => document.querySelector('[data-t608="slide"]')?.closest('.section-block')?.dataset.t608), { message: '슬라이드 통째 끌기 — 아래 섹션으로 안 옮겨짐' }).toBe('s2');
  expect(errs, errs.join('\n')).toEqual([]);
});

