/* icb-imgedit-panel-adj-257-f3 — #257 T2-15510-29 지디 판 ④ + ②(③ 뺌 · 탑 261219 · 빨 손 f3 · 고칠 손 f6 · 앱 0 · 바탕 train b27c2d05d)
 *   원문(시트 G): 에셋서클 더블클릭 편집 진입 때 에셋처럼 … 편집 모드 우측 패널 동작이 서로 다름 · 편집 패널 뜸 = 이미 고쳐짐(지킴 3c69151e6)
 *   기대 꼴 근거: 에셋 편집기가 정본(image-handling.js enterCircleImageEditMode 주석 «에셋 편집기 그대로 · 차이 = 프레임이 원») → 서클 = 에셋 꼴
 *   E4 [④ 지킴 · ×1 초 = 이미 같음] 진짜 클릭·더블클릭 편집 중 우측 패널 = 에셋과 같은 꼴(머리 이름 · 절 제목 · 칸 id · 색보정 패널·슬라이더)
 *   E2 [②] 편집 중 색보정(패널 #ca-exposure) → Esc 뒤 = 에셋처럼 그림에 data-adj-exposure 남고 저장복원·내보내기 공용 술어 window.ADJ_DIRTY_SEL 에 듦
 *          (지금 서클 = 편집 중에만 .asset-img 를 빌려 써서 키는 .icb-img 에 박히나 나온 뒤 술어 밖 → 다시 열기 복원·내보내기 bake 0)
 *   고정 대기 0(rAF · 조건)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const g = cv.getContext('2d'); g.fillStyle = 'rgb(30,120,220)'; g.fillRect(0, 0, 400, 300); const src = cv.toDataURL('image/png');
    const a0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(); const ab = [...c.querySelectorAll('.asset-block')].find((e) => !a0.has(e)); ab.id = 'aE'; window.setAssetImageFromSrc(ab, src);
    window.deselectAll(); window.selectSection(sec); const i0 = new Set(c.querySelectorAll('.icon-circle-block')); window.addIconCircleBlock({ size: 160 }); const icb = [...c.querySelectorAll('.icon-circle-block')].find((e) => !i0.has(e)); icb.id = 'iE';
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png')); window.loadImageToCircle(icb, new File([blob], 'c257.png', { type: 'image/png' })); window.deselectAll(); });
  await page.waitForFunction(() => { const l = document.querySelectorAll('#aE img, #iE .icb-img'); return l.length === 2 && [...l].every((i) => i.complete && i.naturalWidth > 0); });
  return errs;
}
const IMG = { aE: '#aE img', iE: '#iE .icb-img' };
async function enter(page, id) {
  const c = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
  await f2(page); await page.mouse.click(c[0], c[1]); await f2(page); await page.mouse.dblclick(c[0], c[1]); await f2(page); await f2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('img-editing'), id), `[전제] ${id} 이미지 편집 진입`).toBe(true);
}
const sig = (page) => page.evaluate(() => { const P = document.getElementById('panel-right'), vis = (e) => !!e && !!e.getClientRects().length, cap = document.getElementById('color-adjust-panel');
  return { name: (P.querySelector('.prop-block-name')?.textContent || '').trim(), titles: [...P.querySelectorAll('.prop-section-title')].filter(vis).map((e) => e.textContent.trim()),
    ids: [...P.querySelectorAll('[id]')].filter(vis).map((e) => e.id).filter((x) => /^img-/.test(x)).sort(), color: vis(cap), sliders: cap ? [...cap.querySelectorAll('input[type="range"][id^="ca-"]')].map((e) => e.id).sort() : [] }; });
async function out(page) { await page.keyboard.press('Escape'); await f2(page); await page.evaluate(() => window.deselectAll()); await f2(page); }
test('E4 [④ 지킴] #257 에셋서클 편집 중 우측 패널 = 에셋과 같은 꼴(머리 · 절 · 칸 · 색보정)', async ({ page }) => {
  const errs = await scene(page);
  await enter(page, 'aE'); const a = await sig(page); await out(page);
  expect(a.ids.length > 0 && a.color, `[전제] 에셋 편집 패널·색보정(${JSON.stringify(a)})`).toBe(true);
  await enter(page, 'iE'); const i = await sig(page); await out(page);
  expect(i, `#257 E4 서클 편집 패널(에셋 ${JSON.stringify(a)})`).toEqual(a);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('E2 [② 빨] #257 편집 중 색보정 → Esc 뒤 = 에셋처럼 그림에 키 · 저장복원·내보내기 술어 안', async ({ page }) => {
  const errs = await scene(page);
  const adj = async (id) => { await enter(page, id);
    const ok = await page.evaluate(() => { const s = document.querySelector('#color-adjust-panel #ca-exposure'); if (!s) return false; s.value = '60'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); return true; });
    expect(ok, `[전제] ${id} 색보정 #ca-exposure`).toBe(true); await f2(page); await out(page);
    return page.evaluate((sel) => { const im = document.querySelector(sel); return { key: im?.dataset.adjExposure != null, pred: !!im && im.matches(window.ADJ_DIRTY_SEL) }; }, IMG[id]); };
  const a = await adj('aE');
  expect(a, '[전제] 에셋 = 그림에 키 · 술어 안').toEqual({ key: true, pred: true });
  const i = await adj('iE');
  expect(i, `#257 E2 서클 색보정 저장 자리(에셋 ${JSON.stringify(a)})`).toEqual(a);
  expect(errs, errs.join(' | ')).toEqual([]);
});
