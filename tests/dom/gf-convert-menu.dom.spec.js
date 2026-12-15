/* gf-convert-menu.dom.spec.js — 그리드=프레임모드 9 CONV-MENU «우클릭 입구»(관리자 깃발 뒤).
 * 자: 관리자 + 옛 grid-block 우클릭 → «프레임 그리드로»만 · 새 호스트(골라진 호스트 자체) 우클릭 → «옛 그리드로»만 ·
 *     다른 블럭 → 둘 다 없음 · 일반 계정 → 둘 다 없음 · 누르면 바뀌고 ⌘Z 한 번에 원래대로 · 왕복 후 옛 dataset 같음.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-menu.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const OPTS = { cols: [{ width: 1, lines: [{ type: 'h2', text: '제목' }] }, { width: 2, lines: [{ type: 'body', text: '본문' }] }], rows: [{ height: 'auto' }, { height: 80 }],
  cells: [[{}, {}], [{ lines: [{ type: 'caption', text: '아래' }] }, { bg: '#123456' }]], gap: 12 };
/* «다른 손» 정규화 — 열 기본값을 칸마다 펼침(D3) · 행 0 줄도 칸에 · 가려진 칸 포함 전부 · 축 값은 숫자. 변환기 코드를 안 쓴다. */
const NORM_SRC = `(b) => {
  const m = window.getGridModel(b), D = ['align', 'valign', 'bg', 'padding', 'radius'], ds = b.dataset;
  const cells = m.cells.map((row, r) => row.map((cell, c) => { const o = { lines: JSON.parse(JSON.stringify(cell.lines || [])) }; for (const k of D) { const v = cell[k] !== undefined ? cell[k] : m.cols[c][k]; if (v !== undefined) o[k] = v; } return o; }));
  const g = Number(ds.gap ?? 24);
  return { cols: m.cols.map((c) => Number(c.width) || 1), rows: m.rows.map((r) => (r.height === 'auto' || r.height == null ? 'auto' : Number(r.height))), cells,
    merges: JSON.parse(ds.merges || '[]'), valign: ds.valign || 'top', cellPadY: Number(ds.cellPadY || 0), rowGap: Number(ds.rowGap ?? g), colGap: Number(ds.colGap ?? g) };
}`;
async function scene(page, admin) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, admin }) => {
    window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: admin }) };
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec);
    const { block } = window.addGridBlock(o);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    block.scrollIntoView({ block: 'center' });
    return block.id;
  }, { o: OPTS, admin });
  return { errs, id };
}
const shown = (page) => page.evaluate(() => ['bcm-gf-to-frame', 'bcm-gf-to-grid'].map((i) => { const e = document.getElementById(i); return !!e && getComputedStyle(e).display !== 'none' && document.getElementById('block-context-menu').style.display !== 'none'; }));
/* ★움직임 멈춤 기다림(f5 X20-M1-WHY 87742df9 · 탑 판 261214) — 자리 잰 뒤 블럭이 움직여(왼위 591,594 → 508,632) 다른 블럭을 맞히던 것 · 두 프레임 rect 같을 때까지(한도 = expect.poll 기본) · 단언 손 0 */
const settleRect = (page, sel) => expect.poll(() => page.evaluate((s) => new Promise((ok) => { const e = document.querySelector(s); if (!e) return ok(false);
  const a = JSON.stringify(e.getBoundingClientRect()); requestAnimationFrame(() => requestAnimationFrame(() => ok(a === JSON.stringify(e.getBoundingClientRect())))); }), sel), { message: '[전제] 블럭 움직임 멈춤(두 프레임 rect 같음)' }).toBe(true);
async function rclick(page, sel) {
  await settleRect(page, sel);
  const r = await page.evaluate((s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { x: b.left + 6, y: b.top + 6 }; }, sel);
  await page.mouse.click(r.x, r.y, { button: 'right' });
}

/* ★M1 고침(지디 판 261214 · f3 까닭 «우클릭 자리 경합» · 앱 맞는 꼴 = 대상은 그 자리 블럭) — 고른 뒤 머리띠(.grd-headband · #ss-handles-overlay)가 그려질 때까지 rAF 두 번 기다리고 · 블럭 «위로 나온» 자리(elementFromPoint 가 그 블럭 안)를 누른다 · M1 만(M3 rclick 그대로) */
async function rclickFree(page, id) {   // 옛 그리드(M1)·새 호스트(M2) 둘 다 머리띠(.grd-headband · frame-grid.js:746 도 같은 꼴) 그려진 뒤
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .grd-headband').length), { message: '[전제] 머리띠 그려짐', timeout: 5000 }).toBeGreaterThan(0);
  await settleRect(page, `#${id}`);
  const p = await page.evaluate((id) => { const b = document.getElementById(id), r = b.getBoundingClientRect();
    for (const fy of [0.5, 0.35, 0.65, 0.2, 0.8]) for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) { const x = r.left + r.width * fx, y = r.top + r.height * fy, t = document.elementFromPoint(x, y); if (t && b.contains(t) && !t.closest('.text-block, [contenteditable]')) return { x, y }; }   // 그 블럭(안 칸 포함) 위로 나온 자리 · 칸 글 밖   // 칸 글 밖 자리
    return null; }, id);
  expect(p, '[전제] 블럭 위로 나온 자리 있음(머리띠·덮개 밖)').not.toBeNull();
  await page.mouse.click(p.x, p.y, { button: 'right' });
}
test('M1 관리자 — 옛 그리드 우클릭 = «프레임 그리드로»만 · 누르면 호스트 · ⌘Z 한 번', async ({ page }) => {
  const { errs, id } = await scene(page, true);
  await page.evaluate((id) => window.selectBlock(id), id);
  await rclickFree(page, id);
  await expect.poll(() => shown(page)).toEqual([true, false]);
  await page.click('#bcm-gf-to-frame');
  await expect.poll(() => page.evaluate(() => [!!document.querySelector('#canvas .grid-block'), !!document.querySelector('#canvas .frame-block[data-gf-from]')])).toEqual([false, true]);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));   // 끝 표본 재찍기(rAF 2 → 매크로태스크) 뒤 — 변환기가 먼저 건 같은 사슬이 먼저 돈다 · 고정 대기 0
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => page.evaluate(() => [!!document.querySelector('#canvas .grid-block'), !!document.querySelector('#canvas .frame-block[data-gf-from]')])).toEqual([true, false]);
  expect(errs).toEqual([]);
});

/* ★기대 바뀜(현빈 15366 5-3 · f3 ed14436d5 · «옛 그리드로» 메뉴 줄 뺌 · 변환 함수 gfConvertFrameToGrid 남김 · 지디 OK) — 우클릭 «옛 그리드로»만 → 둘 다 없음 · 누름 → 남은 변환 함수 바로(정규화 모델 같음 · ⌘Z 한 번 그대로 · 단언 수 같음) */
test('M2 관리자 — 골라진 새 호스트 우클릭 = 변환 줄 둘 다 없음 · 변환 함수 = 옛 블럭(정규화 모델 같음) · ⌘Z 한 번에 호스트', async ({ page }) => {
  const { errs, id } = await scene(page, true);
  const before = await page.evaluate(([id, src]) => (0, eval)(src)(document.getElementById(id)), [id, NORM_SRC]);
  // 12248 ⓐ 판정 ③(대성 261203): 전제 = 호스트를 «진짜» 고름(레이어 줄) — selectBlock 은 프레임에 무동작(panel-dispatch.js:126) · 옛 덮개가 우클릭을 호스트로 돌려 가려졌던 것
  const hid = await page.evaluate((id) => { const r = window.gfConvertGridToFrame(document.getElementById(id)); r.host._layerItem.click(); return r.host.id; }, id);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), hid), '[전제] 호스트 골라짐').toBe(true);
  /* ★M2 도 같은 고침(f5 beec50e41 ×20 = M2 19/20 · 빨 1 = [전제] 메뉴 열림 · 옛 왼위 +6px 자리 경합 · M1 과 같은 꼴 · 단언 지움 0) */
  await rclickFree(page, hid);
  await expect.poll(() => page.evaluate(() => document.getElementById('block-context-menu')?.style.display !== 'none'), { message: '[전제] 우클릭 메뉴 열림' }).toBe(true);
  expect(await shown(page), '★호스트 우클릭 = «옛 그리드로» 없음(5-3) · «프레임 그리드로» 없음').toEqual([false, false]);
  await page.keyboard.press('Escape');
  expect(await page.evaluate((h) => window.gfConvertFrameToGrid(document.getElementById(h)).ok, hid), '변환 함수 = 받음(메뉴 누름 자리)').toBe(true);
  await expect.poll(() => page.evaluate(() => [!!document.querySelector('#canvas .frame-block[data-gf-from]'), document.querySelectorAll('#canvas .grid-block').length])).toEqual([false, 1]);
  const after = await page.evaluate((src) => (0, eval)(src)(document.querySelector('#canvas .grid-block')), NORM_SRC);
  expect(after).toEqual(before);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));   // 끝 표본 재찍기(rAF 2 → 매크로태스크) 뒤 — 변환기가 먼저 건 같은 사슬이 먼저 돈다 · 고정 대기 0
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => page.evaluate(() => [document.querySelectorAll('#canvas .grid-block').length, !!document.querySelector('#canvas .frame-block[data-gf-from]')])).toEqual([0, true]);
  expect(errs).toEqual([]);
});

test('M3 일반 계정 — 옛 그리드 우클릭에 둘 다 없음 · 다른 블럭(관리자)에도 둘 다 없음', async ({ page }) => {
  const { errs, id } = await scene(page, false);
  await page.evaluate((id) => window.selectBlock(id), id);
  await rclick(page, `#${id}`);
  await expect.poll(() => page.evaluate(() => document.getElementById('block-context-menu').style.display)).not.toBe('none');
  expect(await shown(page)).toEqual([false, false]);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { window.__admin.state = () => ({ isAdmin: true }); window.deselectAll(); window.selectSection(document.querySelector('#canvas .section-block')); window.addTextBlock?.('body'); });
  const tid = await page.evaluate(() => document.querySelector('#canvas .text-block').id);
  await page.evaluate((t) => window.selectBlock(t), tid);
  await rclick(page, `#${tid}`);
  await expect.poll(() => page.evaluate(() => document.getElementById('block-context-menu').style.display)).not.toBe('none');
  expect(await shown(page)).toEqual([false, false]);
  expect(errs).toEqual([]);
});
