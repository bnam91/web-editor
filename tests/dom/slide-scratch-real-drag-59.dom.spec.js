/* slide-scratch-real-drag-59 — 0.9.13 59행 SLIDE-SCRATCH-DND-01(휴먼QA 06 되돌림 · 지디 261126) · 가지 ty/0914-slide-scratch.
 * S1·S2 = 스크래치 «진짜 끌기 길»(scratch-pad mousedown/mousemove/mouseup — 옛 F1 은 previewScratchDropAt·commitScratchDropAt 를 바로 불렀다)
 *   S1 프레임 칸 슬라이드(추가 메뉴 기본 · 칸 4) — 칸 1 위로 끌어 머묾 → 안내 «칸에 넣기» → 놓기 = 칸 1 안 에셋 · 칸 4 그대로 · 섹션 흐름 새 에셋 0 · 스크래치 0
 *   S2 사진 모드 슬라이드 — 블럭 위로 끌어 머묾 → «슬라이드에 추가» → 놓기 = 2장 · 섹션 흐름 새 에셋 0
 *   ⚠️이 둘은 옛 판(f93500071)에서도 초록이다 — 실앱 진짜 OS 마우스(Quartz · 격리 앱)도 같은 판에서 13 장면 모두 초록이었다(빨강 재현 0 · 커밋 본문).
 *     ⇒ 이 둘은 «끌기 길 덮음»(옛 F1 이 못 보던 mousedown→onUp 길)이지 빨강을 무는 시험이 아니다.
 * L1 놓기 없이 끝난 앞 끌기(미카사 순서) 뒤 진짜 끌기 = 칸에 들어감 · [양성] 옛 판 빨강(장 pointer-events none 남음)
 * U1 펼친 채 ⌘Z = 펼침 그대로(곁 · 지디 «슬라이드 펼친 채 ⌘Z = 접힘») · ⌘⇧Z 도 · [지킴] 접힌 슬라이드 ⌘Z = 접힌 채
 *   [양성] 고침(js/history.js _leavingUnfold) 되돌린 옛 판 → U1 빨강(⌘Z 뒤 접힘).
 * 고정 대기 0 — 머묾은 «안내가 보일 때까지» 상태 대기(아밍 250ms). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function scene(page, mode) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mode) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.selectSection(sec);
    const cv = document.createElement('canvas'); cv.width = 60; cv.height = 40; const x = cv.getContext('2d'); x.fillStyle = '#0000ff'; x.fillRect(0, 0, 60, 40);
    const B = cv.toDataURL('image/png');
    const made = mode === 'photo' ? window.addSlideBlock({ cellMode: 'photo', slides: [{ src: B }] }) : window.addSlideBlock();
    if (mode !== 'photo') window.addSlideCell(made.block);
    made.block.id = 'sldT';
    window.deselectAll?.(); window.applyZoom?.(50);
    window.__B = B;
  }, mode);
  return errs;
}
const st = (page) => page.evaluate(() => { const b = document.getElementById('sldT');
  return { cells: b.querySelectorAll(':scope > .sld-track > .sld-cell').length, perCell: [...b.querySelectorAll(':scope > .sld-track > .sld-cell')].map((c) => c.querySelectorAll('.asset-block').length),
    slides: JSON.parse(b.dataset.slides || '[]').length, flow: [...document.querySelectorAll('#canvas .asset-block')].filter((a) => !a.closest('.slide-block')).length,
    scratch: document.querySelectorAll('.scratch-item').length, unfold: b.classList.contains('sld-unfold') }; });

async function realDrag(page, target, badge) {
  // 스크래치 한 장 = 섹션 왼쪽 회색 · 화면이 멈춘 뒤(그림 로드·줌 전환) 잰다
  await page.evaluate(async () => {
    const sec = document.querySelector('#canvas .section-block'), sc = document.getElementById('canvas-scaler');
    const sr = sec.getBoundingClientRect(), R = sc.getBoundingClientRect(), z = R.width / sc.offsetWidth;
    await window._scratchAddAndSave(window.__B, Math.round((sr.left - R.left) / z) - 300, Math.round((sr.top - R.top) / z) + 40, 220);
  });
  await page.waitForFunction(() => { const im = document.querySelector('.scratch-item img'); return im && im.complete && im.naturalWidth > 0; });
  const settle = () => page.evaluate(() => { window.__s = null; }).then(() => page.waitForFunction(() => {
    const it = document.querySelector('.scratch-item'), q = it.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    const k = t && t.closest('.scratch-item') ? [q.left, q.top, document.getElementById('sldT').getBoundingClientRect().left].map(Math.round).join(',') : null;
    const p = window.__s; window.__s = k; return !!k && k === p;
  }, null, { polling: 100, timeout: 10000 }));
  await settle();
  const it = await waitStableRect(page, '.scratch-item', { center: true });   // #39 누름 자리 = waitStableRect(center) · 놓을 자리는 그 «뒤»에 잰다
  const p = await page.evaluate((target) => { const b = document.getElementById('sldT');
    const t = (target != null ? b.querySelectorAll(':scope > .sld-track > .sld-cell')[target] : b).getBoundingClientRect();
    return { b: [t.left + Math.min(t.width, 200) / 2, t.top + t.height / 2] }; }, target);
  p.a = [it.cx, it.cy];
  await page.mouse.move(...p.a); await page.mouse.down();
  await page.mouse.move(p.a[0] + 20, p.a[1] + 10, { steps: 4 });
  await page.mouse.move(...p.b, { steps: 25 });
  await page.mouse.move(p.b[0] + 1, p.b[1], { steps: 1 });
  await expect(page.locator('.sp2c-badge'), `머묾 — 안내 «${badge}»`).toHaveText(badge, { timeout: 5000 });
  await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector('.scratch-item'), null, { timeout: 5000 }).catch(() => {});
}

test('S1 프레임 칸 슬라이드(칸 4) — 스크래치 진짜 끌기 → «칸에 넣기» · 그 칸 안 · 섹션 흐름 새 에셋 0', async ({ page }) => {
  const errs = await scene(page, 'frame');
  expect((await st(page)).cells, '[전제] 칸 4').toBe(4);
  await realDrag(page, 0, '칸에 넣기');
  expect(await st(page)).toEqual({ cells: 4, perCell: [1, 0, 0, 0], slides: 0, flow: 0, scratch: 0, unfold: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 사진 모드 슬라이드 — 스크래치 진짜 끌기 → «슬라이드에 추가» · 2장 · 섹션 흐름 새 에셋 0', async ({ page }) => {
  const errs = await scene(page, 'photo');
  await realDrag(page, null, '슬라이드에 추가');
  const s = await st(page);
  expect({ slides: s.slides, flow: s.flow, scratch: s.scratch }).toEqual({ slides: 2, flow: 0, scratch: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U1 펼친 채 ⌘Z·⌘⇧Z = 펼침 그대로 · [지킴] 접힌 채 ⌘Z = 접힌 채', async ({ page }) => {
  const errs = await scene(page, 'frame');
  const key = async (k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); };
  await page.evaluate(() => { window.clearHistory?.(); const b = document.getElementById('sldT'); window.selectBlock?.(b.id); window.unfoldSlide(b, true); window.addSlideCell(b); window.pushHistory?.('칸 추가'); });
  expect(await st(page), '[전제] 펼침 · 칸 5').toMatchObject({ cells: 5, unfold: true });
  await key('Meta+z');
  await expect.poll(() => st(page), '★⌘Z = 칸 4 · 펼침 그대로').toMatchObject({ cells: 4, unfold: true });
  await key('Meta+Shift+z');
  await expect.poll(() => st(page), '★⌘⇧Z = 칸 5 · 펼침 그대로').toMatchObject({ cells: 5, unfold: true });
  await page.evaluate(() => { const b = document.getElementById('sldT'); window.unfoldSlide(b, false); window.addSlideCell(b); window.pushHistory?.('칸 추가'); });
  await key('Meta+z');
  await expect.poll(() => st(page), '[지킴] 접힌 채 ⌘Z = 칸 5 · 접힌 채').toMatchObject({ cells: 5, unfold: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* L1 미카사 순서(휴먼QA 06 · 261126) — 앞 끌기가 «놓기(mouseup) 없이» 끝남 → 다음 진짜 끌기가 칸에 들어가야 한다.
 *   옛 판: 남은 끌기 듣개 + 장 pointer-events:none ⇒ 새 누름이 장을 뚫고 캔버스로 · 남은 onUp 이 놓기를 망침 → 칸 0 (실앱 OS 마우스 old4 abort-os 와 같은 결과)
 *   두 번째 끌기는 CDP 날 사건(Input.dispatchMouseEvent · isTrusted · buttons 0 인 «버튼 안 누른 움직임» 포함)으로 — 진짜 마우스가 내는 꼴. */
test('L1 놓기 없이 끝난 앞 끌기 뒤 진짜 끌기 = 칸에 들어감', async ({ page }) => {
  const STEPS = 20;   // 끌기 걸음 수(화면 px 아님)
  const errs = await scene(page, 'frame');
  await page.evaluate(async () => {
    const sec = document.querySelector('#canvas .section-block'), sc = document.getElementById('canvas-scaler');
    const sr = sec.getBoundingClientRect(), R = sc.getBoundingClientRect(), z = R.width / sc.offsetWidth;
    await window._scratchAddAndSave(window.__B, Math.round((sr.left - R.left) / z) - 300, Math.round((sr.top - R.top) / z) + 40, 220);
  });
  await page.waitForFunction(() => { const im = document.querySelector('.scratch-item img'); return im && im.complete && im.naturalWidth > 0; });
  const at = () => page.evaluate(() => { const r = document.querySelector('.scratch-item').getBoundingClientRect(), c = document.querySelector('#sldT > .sld-track > .sld-cell').getBoundingClientRect();
    return { a: [r.left + r.width / 2, r.top + r.height / 2], b: [c.left + Math.min(c.width, 200) / 2, c.top + c.height / 2] }; });
  const cdp = await page.context().newCDPSession(page);
  const ev = (type, [x, y], buttons, extra = {}) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: buttons ? 'left' : 'none', buttons, ...extra });
  // ① 앞 끌기 — 누르고 반쯤 끌다 놓기 없이 끝
  let p = await at();
  await ev('mouseMoved', p.a, 0); await ev('mousePressed', p.a, 1, { clickCount: 1 });
  for (let i = 1; i <= 6; i++) await ev('mouseMoved', [p.a[0] + (p.b[0] - p.a[0]) * i / 12, p.a[1] + (p.b[1] - p.a[1]) * i / 12], 1);
  // ② 진짜 끌기 — 버튼 안 누른 채 장으로 가서 누름 → 칸 위 머묾(안내) → 놓기
  await ev('mouseMoved', p.b, 0);   // 버튼 안 누른 움직임(진짜 마우스가 다시 장으로 가는 길)
  p = await at();
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.scratch-item'), p.a), '★다시 누를 자리 맨 위 = 스크래치 장(남은 끌기가 pointer-events 를 안 쥠)').toBe(true);
  await ev('mouseMoved', p.a, 0); await ev('mousePressed', p.a, 1, { clickCount: 1 });
  for (let i = 1; i <= STEPS; i++) await ev('mouseMoved', [p.a[0] + (p.b[0] - p.a[0]) * i / STEPS, p.a[1] + (p.b[1] - p.a[1]) * i / STEPS], 1);
  await ev('mouseMoved', [p.b[0] + 1, p.b[1]], 1);
  await expect(page.locator('.sp2c-badge'), '머묾 — «칸에 넣기»').toHaveText('칸에 넣기', { timeout: 5000 });
  await ev('mouseReleased', p.b, 0, { button: 'left', clickCount: 1 });
  await expect.poll(() => st(page), '★칸 1 안 에셋 · 흐름 0 · 스크래치 0').toEqual({ cells: 4, perCell: [1, 0, 0, 0], slides: 0, flow: 0, scratch: 0, unfold: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
