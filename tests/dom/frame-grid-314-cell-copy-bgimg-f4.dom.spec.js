/* frame-grid-314-cell-copy-bgimg-f4 — #314 갈래 D · 새 그리드 칸 ⌘C → 다른 칸 ⌘V = 그림 배경(dataset.bgImg · bgSize · bgPos · 보이는 그림)이 따라오나 · 빨 먼저(f4 · 지디 판 · 탑 261215 · 앱 0)
 *   자리 짐작 = js/frame-grid.js frameGridCopyCells/PasteCells 꾸러미 키(_DECO_DS · _DECO_DS_ADD)에 bgImg·bgSize·bgPos 없음.
 *   ⌘C/⌘V = 시험 안 키 누름(page.keyboard · editor.js keydown → _appCopy/_appPaste → frameGridCopyCells/PasteCells) · OS 클립보드·실앱 손 0.
 *   차림 = 2×1 새 그리드 · r0c0 에 그림 배경(dataset.bgImg=data URL · bgSize cover · bgPos 30% 70% → 앱 그리기 syncFrameBgVars + applyFrameBgImageInline = 패널 «이미지 선택» 쓰기와 같은 두 길)
 *     → r0c0 고름 ⌘C → r0c1 고름 ⌘V   (덧: 열기 복원 길로 차리면 칸 그림이 안 그려졌다(computed none) — 따로 볼 것 · 이 시험 밖)
 *   B1 붙인 칸 r0c1 = 복사한 칸과 dataset.bgImg · bgSize · bgPos · 보이는 그림(계산 background-image url 여부) 같음   ← 지금 빨
 *   BC [대조] 같은 길로 체크+다크 톤 칸 복사 → 붙인 칸 체크·톤 따라옴(T5-05b 고침)                                     ← 지금 초
 * 안 잰 것: 여러 칸 범위 · 합친 칸 · ⌘Z · 다른 그리드로 붙이기 · 실앱 클립보드.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, ds) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (ds) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1 });
    const k = [...document.getElementById(id).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === 0);
    if (ds.img) { const cv = document.createElement('canvas'); cv.width = 40; cv.height = 20; const g = cv.getContext('2d'); g.fillStyle = '#33aa66'; g.fillRect(0, 0, 40, 20); ds = { ...ds, bgImg: cv.toDataURL('image/png') }; delete ds.img; }
    Object.assign(k.dataset, ds); window.deselectAll(); window._activeFrame = null;
    if (ds.bgImg) { window.syncFrameBgVars(k); window.applyFrameBgImageInline(k); }   // 그림 = 패널 «이미지 선택» 과 같은 그리기 두 길
    else { const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); }   // 체크·톤 = 열기 복원 길(앱이 dataset 으로 그림)
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  }, ds);
  await raf(page);
  return { errs, host };
}
const look = (page, host, c) => page.evaluate(({ host, c }) => {
  const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === c);
  const img = getComputedStyle(k).backgroundImage, lay = k.querySelector(':scope > .bg-layer img, :scope > [class*="bg-layer"] img');
  const bf = getComputedStyle(k, '::before').backgroundImage, layBg = [...k.querySelectorAll(':scope > *')].some((e) => /url\(/.test(getComputedStyle(e).backgroundImage) || /url\(/.test(getComputedStyle(e.firstElementChild || e).backgroundImage));
  return { bgImg: k.dataset.bgImg ?? null, bgSize: k.dataset.bgSize ?? null, bgPos: k.dataset.bgPos ?? null, shown: /url\(/.test(img) || /url\(/.test(bf) || !!lay?.getAttribute('src') || layBg,
    cls: k.classList.contains('sec-bg-empty'), tone: k.dataset.checkerTone ?? null };
}, { host, c });
const pickCell = (page, host, c) => page.evaluate(({ host, c }) => { const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === c);
  window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); document.activeElement?.blur?.(); }, { host, c });
async function copyPaste(page, host) {
  await pickCell(page, host, 0); await raf(page);
  await page.keyboard.press('Meta+c');
  await page.waitForFunction(() => !!window.frameGridClipInfo?.()?.fresh, null, { timeout: 3000 });
  await pickCell(page, host, 1); await raf(page);
  await page.keyboard.press('Meta+v');
  await raf(page);
}

test('B1 #314 그림 배경 칸 ⌘C → 다른 칸 ⌘V = bgImg · bgSize · bgPos · 보이는 그림 같음', async ({ page }) => {
  const { errs, host } = await scene(page, { img: true, bgSize: 'cover', bgPos: '30% 70%' });
  const src = await look(page, host, 0);
  expect({ img: !!src.bgImg, bgSize: src.bgSize, bgPos: src.bgPos, shown: src.shown }, '[전제] r0c0 그림 배경 복원(bgImg · cover · 30% 70% · 보임)').toEqual({ img: true, bgSize: 'cover', bgPos: '30% 70%', shown: true });
  expect((await look(page, host, 1)).bgImg, '[전제] r0c1 = 그림 없음').toBeNull();
  await copyPaste(page, host);
  const dst = await look(page, host, 1);
  expect({ bgImg: dst.bgImg === src.bgImg, bgSize: dst.bgSize, bgPos: dst.bgPos, shown: dst.shown }, '#314 칸 ⌘C/⌘V — 붙인 칸에 그림 배경(dataset.bgImg · bgSize · bgPos · 보이는 그림) 안 따라옴').toEqual({ bgImg: true, bgSize: src.bgSize, bgPos: src.bgPos, shown: true });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('BC [대조] 체크+다크 톤 칸 ⌘C → 다른 칸 ⌘V = 체크·톤 따라옴', async ({ page }) => {
  const { errs, host } = await scene(page, { bgImgEmpty: '1', checkerTone: 'dark' });
  const src = await look(page, host, 0);
  expect({ cls: src.cls, tone: src.tone }, '[전제] r0c0 체크 + 다크 톤 복원').toEqual({ cls: true, tone: 'dark' });
  await copyPaste(page, host);
  const dst = await look(page, host, 1);
  expect({ cls: dst.cls, tone: dst.tone }, '[대조] 붙인 칸 체크·톤 같음').toEqual({ cls: true, tone: 'dark' });
  expect(errs, '화면 오류 0').toEqual([]);
});
