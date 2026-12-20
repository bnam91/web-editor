/* drag-guard-311-substep-guard-f4 — ★지킴(재현 아님 · 지디 판 261216: 헤드리스 잔 걸음은 미카사 실손 «되돌아감»을 재현 못 함 · 실손 꼴은 #320 과 같은 CDP 판) · T6-08(#311) 공용 끌기 막기 «잔 걸음 먼저» 빨 초안(s0pos 짐작 · 탑 261215 · 앱 0 · 바탕 train c645370e4)
 *   짐작: 막기(drag-history.js arm)는 첫 실제 이동(문턱)에 걸린다 — 사람 손처럼 1px 잔 move 가 먼저 쌓이면 브라우저 끌기 문턱을 넘는 move 에서 dragstart 가 막기보다 먼저 나
 *   슬라이드 든 row 가 끌린다. 헤드리스 E1 은 첫 move 가 7.7px 이라 못 잡음.
 *   S1 [지킴] 칸 진입 → 첫 글 → 글 가운데 mousedown → move +1 · +1 · +1(한 걸음씩) → 큰 걸음 0,+115 → 놓기
 *      = [전제] 네이티브 dragstart 옴(≥1) · 온 dragstart 다 defaultPrevented · 글 움직임(MOVE_MIN 이상) · 슬라이드 자리·부모 그대로
 *   S0 [대조] 같은 장면 · 첫 move 가 큰 꼴(잔 걸음 0 · E1 그대로) = 같은 단언 초
 *   양성대조(56718f1eb · 돌림): drag-history.js «function stop(e) { e.preventDefault(); }» 끈 사본 → S1·S0 빨 «dragstart [false] · 글 0px» · 그대로 판 = S1·S0 3/3 초
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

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
  const pt = await page.evaluate(() => { const sl = document.querySelector('[data-t608="slide"]'); sl.scrollIntoView({ block: 'center' }); const r = sl.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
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

const SMALL = [[0, 1], [0, 2], [0, 3]];   // 잔 걸음(한 걸음 1px · 누적 좌표)
async function probe(page) {
  await page.evaluate(() => { window.__ssev = []; window.__ssprev = [];
    document.addEventListener('dragstart', (e) => window.__ssev.push(e.target.id || String(e.target.className).split(' ')[0]), true);
    window.addEventListener('dragstart', (e) => window.__ssprev.push(e.defaultPrevented), false); });
}
const slideAt = (page) => page.evaluate(() => { const sl = document.querySelector('[data-t608="slide"]'); const r = sl.getBoundingClientRect();
  return { sec: sl.closest('.section-block')?.id || null, idx: [...sl.closest('.section-inner, .section-block').querySelectorAll('.slide-block')].indexOf(sl), top: Math.round(r.top) }; });
for (const [id, small, note] of [['S1', true, '지킴 · 잔 걸음 먼저'], ['S0', false, '대조 · 첫 걸음 큼']]) {
  test(`${id} 칸 진입 뒤 첫 글 끌기(${note}) = 글 움직임 · 슬라이드 그대로 · 온 dragstart 다 막힘`, async ({ page }) => {
    const errs = await scene(page, true);
    await probe(page);
    const a = await textAt(page), s0 = await slideAt(page);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    if (small) for (const [dx, dy] of SMALL) await page.mouse.move(a.x + dx, a.y + dy);   // ★한 번에 한 걸음(steps 1)
    for (let i = 1; i <= STEPS; i++) await page.mouse.move(a.x + DRAG[0] * i / STEPS, a.y + DRAG[1] * i / STEPS);
    await page.mouse.up();
    await histQuiet(page);
    const b = await textAt(page), s1 = await slideAt(page), ev = await page.evaluate(() => window.__ssev), prev = await page.evaluate(() => window.__ssprev);
    expect({ came: ev.length >= 1, seen: prev.length >= 1 }, `[전제] 끌기 중 네이티브 dragstart 옴(대상 ${ev.join(' ') || '0'}) — 안 오면 막기를 못 잰다`).toEqual({ came: true, seen: true });
    expect({ allBlocked: prev.every(Boolean), textMoved: b.top - a.top >= MOVE_MIN, slide: s1 }, `T6-08 ${note} — dragstart ${JSON.stringify(prev)} · 글 ${Math.round(b.top - a.top)}px · 슬라이드 ${JSON.stringify(s0)} → ${JSON.stringify(s1)}`).toEqual({ allBlocked: true, textMoved: true, slide: s0 });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
