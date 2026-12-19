/* imgedit-size-enter-stays-388-f3 — #388(이미지 편집 크기 칸 Enter = 편집 끝 · Figma = 값만 · 뒤 새로 찾음 · 안 막음 · 탑 261219 · 빨 손 f3 · 고칠 손 = 판 뒤 · 앱 0 · 바탕 train 16b96fc66)
 *   지금: 이미지 편집(진입) 중 패널 크기 칸 #img-w 에 값 넣고 Enter = 값 들고 편집 모드가 끝남 · Figma = Enter 는 값만 확정 · 편집 그대로
 *   장면 = asset-imgedit-scale-outline-271-f3 꼴(폭 400 에셋 · 그림 · 진짜 더블클릭 = 진입) · ★실앱 길 그대로(intel-미카사3 · 탑 261219): 줌 40 · #img-w 가운데 진짜 클릭
 *     → CDP Input.dispatchKeyEvent ⌘A(rawKeyDown meta+a) → 4·0·0(keyDown text) → Enter(rawKeyDown key Enter keyCode 13 · text 없음) · 넣는 값 400
 *   E1 [빨] #img-w 600 + Enter = 그림 폭 600(모델 px ±1) · 편집 그대로(.img-editing)
 *   EC [지킴] 그 뒤 Esc = 편집 끝 · 그림 폭 600 남음
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const AW = 400, AW_IMG = 400, ZOOM = 40;   // 모델 px(배율 나눈 값) — 에셋 폭 · 넣을 그림 폭
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function enter(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (AW) => { window.applyZoom?.(40); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(); const ab = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); ab.id = 'aE';
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 500; const g = cv.getContext('2d'); g.fillStyle = 'rgb(30,120,220)'; g.fillRect(0, 0, 800, 500);
    window.setAssetImageFromSrc(ab, cv.toDataURL('image/png')); ab.style.width = AW + 'px'; window.deselectAll(); ab.scrollIntoView({ block: 'center' }); }, AW);
  await page.waitForFunction(() => { const i = document.querySelector('#aE .asset-img'); return !!i && i.complete && i.naturalWidth > 0; });
  await f2(page);
  const c = await page.evaluate(() => { const r = document.getElementById('aE').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(c[0], c[1]); await f2(page);
  await page.mouse.dblclick(c[0], c[1]); await f2(page);
  expect(await page.evaluate(() => document.getElementById('aE').classList.contains('img-editing')), '[전제] 이미지 진입').toBe(true);
  return errs;
}
const st = (page) => page.evaluate(() => { const ab = document.getElementById('aE'), i = ab.querySelector('.asset-img'), sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;
  return { editing: ab.classList.contains('img-editing'), imgW: Math.round(i.getBoundingClientRect().width / z) }; });
async function setW(page) {
  const at = await page.evaluate(() => { const e = document.querySelector('#panel-right #img-w'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  expect(at, '[전제] #img-w').not.toBeNull();
  await page.mouse.click(at[0], at[1]); await f2(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 4, commands: ['selectAll'] });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 4 });
  for (const ch of String(AW_IMG)) { await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, code: 'Digit' + ch, text: ch, windowsVirtualKeyCode: 48 + +ch }); await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code: 'Digit' + ch, windowsVirtualKeyCode: 48 + +ch }); }
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  /* 실앱 = 0.9s 뒤 편집 끝 — 끝나는지 조건으로 지켜봄(상한 2.5s · 끝나면 바로) */
  await page.waitForFunction(() => !document.getElementById('aE').classList.contains('img-editing'), null, { timeout: 2500 }).catch(() => null);
  await f2(page);
}
test('E1 [빨] #388 이미지 편집 중 크기 칸 Enter = 값만 · 편집 그대로', async ({ page }) => {
  const errs = await enter(page);
  await setW(page);
  const s = await st(page);
  expect({ editing: s.editing, w: Math.abs(s.imgW - AW_IMG) <= 1 }, `#388 E1 Enter 뒤(${JSON.stringify(s)})`).toEqual({ editing: true, w: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('EC [지킴] 그 뒤 Esc = 편집 끝 · 값 남음', async ({ page }) => {
  const errs = await enter(page);
  await setW(page);
  if ((await st(page)).editing) { await page.keyboard.press('Escape'); await f2(page); }
  const s = await st(page);
  expect({ editing: s.editing, w: Math.abs(s.imgW - AW_IMG) <= 1 }, `EC(${JSON.stringify(s)})`).toEqual({ editing: false, w: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
