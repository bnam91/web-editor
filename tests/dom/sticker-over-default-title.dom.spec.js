/* sticker-over-default-title — 0.9.13 128행 STICKER-BORDER-UNDER-DEFAULT-TITLE-01
 *   ★판정 ⓪(현빈 261126 00:13): 형광펜은 글자 «밑» 그대로(z 손 0) · «⌥ 누른 채 클릭하면 밑에 깔린 형광펜이 골라지게».
 *   장면 = 새 섹션(기본 제목) 위에 스티커를 놓고 그 자리를 진짜 클릭.
 *   B1 Sticker(기본 · z55) → 맨클릭 = 스티커
 *   B2 highlightB · B3 옛 highlight → 맨클릭 = 제목 · ⌥클릭 = 그 형광펜 · 첫 맨클릭에 안내 토스트(⌥) 한 번
 * ⛔고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

async function scene(page, shape) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  const info = await page.evaluate(async (shape) => {
    try { sessionStorage.removeItem('goditor.altDrillHint'); } catch (_) {}
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    await window.addSection();
    const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
    sec.scrollIntoView({ block: 'center' });
    const tf = sec.querySelector('.section-inner .frame-block[data-text-frame]');
    if (!tf) return { noTitle: true };
    const tr = tf.getBoundingClientRect(), sr = sec.getBoundingClientRect(), z = sr.width / sec.offsetWidth;   // 실제 화면 배율(currentZoom 이 움직이는 중이어도 맞다)
    const mx = Math.round((tr.left + tr.width / 2 - sr.left) / z), my = Math.round((tr.top + tr.height / 2 - sr.top) / z);
    window.selectSection?.(sec);
    window.addStickerBlock(shape ? { shape, x: mx - 20, y: my - 6 } : { x: mx - 20, y: my - 20 });
    window.deselectAll?.();
    const st = [...sec.querySelectorAll('.sticker-block')].pop();
    // 누를 점 = 제목 가운데(스티커를 그 점에 걸치게 놓았다) — 선 형광펜 상자 가운데는 svg 넘침 탓에 캔버스 밖으로 잡혔다(요청 09 실측)
    const t2 = tf.getBoundingClientRect();
    return { shape: st.dataset.shape, cx: Math.round(t2.left + t2.width / 2), cy: Math.round(t2.top + t2.height / 2) };
  }, shape);
  expect(info.noTitle, '[전제] 새 섹션에 기본 제목').toBeFalsy();
  /* 스티커를 넣으면 패널이 열고 닫히며 배율·자리가 움직인다(요청 10·11: 미리 잰 점이 간격 블럭에 떨어짐) ⇒ 배율·제목 상자가 멎은 «뒤» 제목 가운데를 다시 잰다 */
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  const r = await waitStableRect(page, '#canvas .section-block .section-inner .frame-block[data-text-frame]');
  info.cx = Math.round(r.cx); info.cy = Math.round(r.cy);
  return { errs, info };
}
const sel = (page) => page.evaluate(() => ({ st: document.querySelectorAll('.sticker-block.selected').length, tb: document.querySelectorAll('.text-block.selected').length }));
const probe = (page, { cx, cy }) => page.evaluate(({ cx, cy }) => {
  const nm = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  return document.elementsFromPoint(cx, cy).slice(0, 6).map(nm).join(' > ');
}, { cx, cy });

test('B1 Sticker(기본) 를 기본 제목 위에 → 맨클릭 = 스티커', async ({ page }) => {
  const { errs, info } = await scene(page);
  await page.mouse.click(info.cx, info.cy);
  expect(await sel(page), `★맨클릭 = 스티커 · 쌓임 ${await probe(page, info)}`).toEqual({ st: 1, tb: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [id, shape] of [['B2', 'highlightB'], ['B3', 'highlight']]) {
  test(`${id} ${shape} 를 기본 제목 위에 → 맨클릭 = 제목(+⌥ 안내 한 번) · ⌥클릭 = 형광펜`, async ({ page }) => {
    const { errs, info } = await scene(page, shape);
    const stack = await probe(page, info);
    expect(stack.includes('sticker-block') && stack.includes('text-block'), `[전제] 그 점에 제목·형광펜 둘 다 · ${stack}`).toBe(true);
    await page.mouse.click(info.cx, info.cy);
    await expect.poll(() => sel(page), `★맨클릭 = 제목(형광펜은 글자 밑) · 쌓임 ${stack}`).toEqual({ st: 0, tb: 1 });
    await expect(page.locator('#editor-toast'), '★첫 맨클릭 = ⌥ 안내').toContainText('⌥');
    await page.evaluate(() => { window.deselectAll?.(); document.getElementById('editor-toast')?.classList.remove('show'); });
    await page.keyboard.down('Alt');
    await page.mouse.click(info.cx, info.cy);
    await page.keyboard.up('Alt');
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.sticker-block.selected')].map((b) => b.dataset.shape)), `★⌥클릭 = ${shape} · 쌓임 ${stack}`).toEqual([shape]);
    // 안내는 세션당 한 번 — 다시 맨클릭해도 안 뜬다
    await page.evaluate(() => { window.deselectAll?.(); const t = document.getElementById('editor-toast'); if (t) { t.classList.remove('show'); t.textContent = ''; } });
    await page.mouse.click(info.cx, info.cy);
    await expect.poll(() => sel(page), '[전제] 다시 맨클릭 = 제목').toEqual({ st: 0, tb: 1 });
    expect(await page.evaluate(() => document.getElementById('editor-toast')?.textContent || ''), '★안내는 한 번만').not.toContain('⌥');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
