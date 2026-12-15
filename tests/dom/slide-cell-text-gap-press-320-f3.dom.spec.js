/* slide-cell-text-gap-press-320-f3 — #320 슬라이드 칸 안 글 편집 중 줄 틈 누름 = 편집 풀림 · 빨 먼저(f3 시험 손 · 지디 판 · 탑 261215 · 앱 0 · 고칠 손 = s0pos)
 *   미카사 실앱 = srv goditor-0915-comp/QA-320-미카사.md(ⓑ1·ⓑ2 줄 틈 = 편집 풀림)
 *   원인(typo): 칸 안 글 편집 중 줄 틈 누름 → 네이티브 dragstart 가 바깥 .row(js/block-drag.js bindPlacementDrag draggable=true)로
 *     → dragstart 처리기 preventDefault → click 이 .sld-cell 에 떨어짐 → 칸 click 처리기 deselectAll → 편집 풀림
 * 차림(typo 57b86aa39 다시 세움): 1440×900 · 섹션 2 · 슬라이드 가운데 더블클릭 둘(칸 진입) → 본문 글 123자 · 글 틀(frame-block[data-text-frame]) 폭 136px(19줄 접힘) · 글 위끝으로 스크롤
 *   → 2줄 글자 위 더블클릭 = 편집(편집 든 것 기다림 · 고정 대기 0 · mouse.down clickCount 1 이라 세 번 누름 아님) → 1·2줄 글자 틈 누름 → 가로 12걸음 → 놓음
 *   ★가름 = 놓는 점: 글 틀 밖(칸 위)에서 놓으면 mouseup·click 이 누름·놓음 공통 조상 .sld-cell → deselectAll → 편집 풀림 · 글 틀 안에서 놓으면 tb-body = 편집 유지
 * ★기준(Figma · 지디 판 261215): 글 편집 중 끌어 고르다 글 틀 밖에서 놓아도 편집 유지 · 선택은 그쪽으로 늘어남 ⇒ 칸 안·칸 밖 «공통 꼴»(아이맥 ×3 · 둘 다 풀림)
 *   R1 [빨] 칸 안 글 · 틈 누름 → 글 틀 밖(칸 위 · 놓는 점 .sld-cell) 놓음 = 편집 유지(누른 글의 contenteditable 활성 · 그 글 블럭 selected)
 *   R2 [대조] 칸 안 글 · 틈 누름 → 글 틀 안 놓음 = 편집 유지(초)
 *   C1 [빨] 칸 밖(섹션 흐름) 같은 폭 글 · 틈 누름 → 글 틀 밖(놓는 점 .section-inner) 놓음 = 편집 유지
 *   C1b [빨] 칸 안 글 · 2줄 글자 위 누름 → 글 틀 밖(칸 위) 놓음 = 편집 유지
 *   C2 [대조] 슬라이드 통째 끌기(진입 안 함 · 가운데 잡고 아래 섹션으로) = 옮겨짐(옛 그대로 · 고침이 깨면 안 됨)
 * 잼: 줄 틈 = 글 텍스트 Range.getClientRects 첫 두 줄 사이 세로 가운데 · 가로 = 첫 줄 가운데
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const TXT = 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango';
const STEPS = 12;
const W = '136px';   // 글 틀 폭(typo · 19줄)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 3000 }).catch(() => {}); };

async function boot(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    const secs = [...c.querySelectorAll('.section-block')]; secs[0].dataset.t320 = 's1'; secs[1].dataset.t320 = 's2';
    window.deselectAll(); window.selectSection(secs[0]); window.applyZoom?.(100);
  });
  await waitZoomSettled(page, 100);
  return errs;
}
/* 슬라이드 하나 넣고 가운데 화면 자리 */
async function addSlide(page) {
  const pt = await page.evaluate(() => { const before = new Set(document.querySelectorAll('.slide-block')); window.addSlideBlock();
    const sl = [...document.querySelectorAll('.slide-block')].find((e) => !before.has(e)); sl.dataset.t320 = 'slide';
    sl.scrollIntoView({ block: 'center' }); const r = sl.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await waitZoomSettled(page, 100); await raf(page);
  return pt;
}
/* 본문 글 넣고 긴 글로 채움(여러 줄 접힘) */
async function addText(page) {
  return page.evaluate(([TXT, W]) => { const before = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body');
    const t = [...document.querySelectorAll('.text-block')].find((e) => !before.has(e)); t.dataset.t320 = 'text';
    const ce = t.querySelector('[contenteditable]'); ce.textContent = TXT; (t.closest('.frame-block[data-text-frame]') || t).style.width = W;   // 글 틀(텍스트 프레임) 폭 = typo 차림
    t.scrollIntoView({ block: 'start' });
    return { inSlide: !!t.closest('[data-t320="slide"]') }; }, [TXT, W]);
}
/* 글 더블클릭 = 편집 · 편집 상태 */
const editState = (page) => page.evaluate(() => { const t = document.querySelector('[data-t320="text"]'), a = document.activeElement;
  return { editing: !!a && t.contains(a) && a.isContentEditable, selected: t.classList.contains('selected') }; });
async function enterEdit(page) {
  const c = await page.evaluate(() => { const ce = document.querySelector('[data-t320="text"] [contenteditable]'), rg = document.createRange(); rg.selectNodeContents(ce);
    const ls = [...rg.getClientRects()].filter((r) => r.width >= 1).sort((a, b) => a.top - b.top), tops = [...new Set(ls.map((r) => Math.round(r.top)))];
    const l2 = ls.find((r) => Math.round(r.top) === tops[1]) || ls[0]; return [l2.left + Math.min(30, l2.width / 2), l2.top + l2.height / 2]; });
  await page.mouse.dblclick(c[0], c[1]);
  await until(page, () => { const t = document.querySelector('[data-t320="text"]'); return !!document.activeElement && t.contains(document.activeElement) && document.activeElement.isContentEditable; });
  expect(await editState(page), '[전제] 글 더블클릭 = 편집 듦').toEqual({ editing: true, selected: true });
}
/* 1·2줄 글자 틈(줄 밖 · 줄 사이) 화면 자리 */
const gapPoint = (page, glyph) => page.evaluate((glyph) => {
  const ce = document.querySelector('[data-t320="text"] [contenteditable]'), rg = document.createRange(); rg.selectNodeContents(ce);
  const rows = []; for (const r of rg.getClientRects()) { if (r.width < 1) continue; const k = rows.find((x) => Math.abs(x.top - r.top) < 2); if (k) { k.left = Math.min(k.left, r.left); k.right = Math.max(k.right, r.right); k.bottom = Math.max(k.bottom, r.bottom); } else rows.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right }); }
  rows.sort((a, b) => a.top - b.top);
  if (rows.length < 2) return { lines: rows.length };
  const y = glyph ? (rows[1].top + rows[1].bottom) / 2 : (rows[0].bottom + rows[1].top) / 2, x = (rows[0].left + rows[0].right) / 2, el = document.elementFromPoint(x, y), tx = document.querySelector('[data-t320="text"]'), fr = (tx.closest('.frame-block[data-text-frame]') || tx).getBoundingClientRect();
  return { lines: rows.length, gap: Math.round((rows[1].top - rows[0].bottom) * 10) / 10, x, y, top: el ? `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}` : null, frL: fr.left, frR: fr.right };
}, glyph);
const nameAt = (page, x, y) => page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}` : null; }, [x, y]);
/* out = 글 틀 오른끝 +16px(틀 밖) · in = 글 틀 오른끝 −4px(틀 안) 에서 놓음 */
async function pressGap(page, label, out, glyph = false) {
  const g = await gapPoint(page, glyph);
  console.log(`[${label} 틈]`, JSON.stringify(g));
  expect(g.lines >= 2, `[전제] 글이 여러 줄로 접힘(지금 ${g.lines}줄)`).toBe(true);
  if (!glyph) expect(g.gap > 0, `[전제] 1·2줄 글자 사이 틈 있음(지금 ${g.gap}px)`).toBe(true);
  const ex = out ? g.frR + 16 : g.frR - 4, endAt = await nameAt(page, ex, g.y);
  console.log(`[${label} 놓는 점]`, JSON.stringify({ ex, endAt }));
  expect(/tb-body/.test(endAt || ''), `[전제] 놓는 점 = 글 틀 ${out ? '밖' : '안'}(지금 ${endAt})`).toBe(!out);
  await page.mouse.move(g.x, g.y); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) await page.mouse.move(g.x + (ex - g.x) * i / STEPS, g.y);
  await page.mouse.up();
  await raf(page); await raf(page);
  return endAt;
}

for (const [id, out, glyph, note] of [['R1', true, false, '빨'], ['R2', false, false, '대조'], ['C1b', true, true, '빨']]) {
  test(`${id} [${note}] 슬라이드 칸 안 글 편집 중 ${glyph ? '2줄 글자 위' : '줄 틈'} 누름 → 글 틀 ${out ? '밖(칸 위)' : '안'} 놓음 = 편집 유지`, async ({ page }) => {
    const errs = await boot(page);
    const pt = await addSlide(page);
    await page.mouse.dblclick(pt[0], pt[1]);
    await until(page, () => document.querySelector('[data-t320="slide"]')?.classList.contains('selected'));
    await page.mouse.dblclick(pt[0], pt[1]);
    await until(page, () => !!window._activeFrame?.closest('[data-t320="slide"]'));
    expect(await page.evaluate(() => !!window._activeFrame?.classList.contains('sld-cell')), '[전제] 칸 진입(_activeFrame = sld-cell)').toBe(true);
    expect((await addText(page)).inSlide, '[전제] 글 = 슬라이드 칸 안').toBe(true);
    await raf(page);
    await enterEdit(page);
    const endAt = await pressGap(page, id, out, glyph);
    if (out) expect(/sld-cell/.test(endAt || ''), `[전제] 놓는 점 = 칸(.sld-cell · 지금 ${endAt})`).toBe(true);
    const s = await editState(page);
    console.log(`[${id} 실측]`, JSON.stringify(s));
    expect(s, `★칸 안 글 줄 틈 누름 → 틀 ${out ? '밖' : '안'} 놓음 뒤 편집 유지(contenteditable 활성 · 글 블럭 selected)`).toEqual({ editing: true, selected: true });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('C1 [빨] 칸 밖 접힌 글 편집 중 같은 줄 틈 누름 → 글 틀 밖 놓음 = 편집 유지', async ({ page }) => {
  const errs = await boot(page);
  expect((await addText(page)).inSlide, '[전제] 글 = 섹션 흐름(슬라이드 밖)').toBe(false);
  await raf(page);
  await enterEdit(page);
  await pressGap(page, 'C1', true);
  const s = await editState(page);
  console.log('[C1 실측]', JSON.stringify(s));
  expect(s, '칸 밖 글 줄 틈 누름 → 틀 밖 놓음 뒤 편집 유지').toEqual({ editing: true, selected: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C2 [대조] 슬라이드 통째 끌기(진입 안 함) = 아래 섹션으로 옮겨짐(옛 그대로)', async ({ page }) => {
  const errs = await boot(page);
  await addSlide(page);
  await page.evaluate(() => window.deselectAll());
  expect(await page.evaluate(() => document.querySelector('[data-t320="slide"]').closest('.section-block').dataset.t320), '[전제] 슬라이드 = 첫 섹션').toBe('s1');
  const p = await page.evaluate(() => { const sl = document.querySelector('[data-t320="slide"]'); sl.scrollIntoView({ block: 'start' });
    const r = sl.getBoundingClientRect(), t = document.querySelector('[data-t320="s2"]').getBoundingClientRect();
    return { a: [r.left + r.width / 2, r.top + r.height / 2], b: [t.left + t.width / 2, Math.min(t.top + t.height / 2, window.innerHeight - 10)] }; });
  await waitZoomSettled(page, 100);
  await page.mouse.click(p.a[0], p.a[1]);
  await until(page, () => document.querySelector('[data-t320="slide"]')?.classList.contains('selected'));
  await page.mouse.move(p.a[0], p.a[1]); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) await page.mouse.move(p.a[0] + (p.b[0] - p.a[0]) * i / STEPS, p.a[1] + (p.b[1] - p.a[1]) * i / STEPS);
  await page.mouse.up();
  await until(page, () => document.querySelector('[data-t320="slide"]')?.closest('.section-block')?.dataset.t320 === 's2');
  expect(await page.evaluate(() => document.querySelector('[data-t320="slide"]')?.closest('.section-block')?.dataset.t320), '슬라이드 통째 끌기 — 아래 섹션으로 안 옮겨짐').toBe('s2');
  expect(errs, errs.join('\n')).toEqual([]);
});
