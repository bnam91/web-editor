/* rp-421r-rounded-group-clip-toggle-f4.dom.spec.js — #421 곁(지디 ⓐ+ · #421 다시 안 엶 · 바탕 train 12dc45e3b · 고칠 손 f7 · 앱 0)
 *   장면: 키 없는(data-clip-content 없음) ⌘G 그룹 + 모서리 반경 16(data-radius · 앱 모서리 규칙 키) · 자식이 그룹 왼쪽 밖으로 넘침(옛 문서 꼴 · h2c-png-shadow groupScene 과 같은 꼴)
 *   R1 패널 Clip content = 켬 표시(그려진 값 = 반경 탓 자름 · computed overflow clip|hidden 전제)
 *   R2 단추 진짜 클릭(라벨) 한 번 = 끔 → data-clip-content="false" 명시 + 반경이어도 안 자름(computed overflow 'visible')
 *      ★«눌렀는데 그림 그대로(overflow 그대로) = 죽은 단추» 를 따로 단언
 *   R3 ⌘Z(진짜 키) 한 칸 = 자름·켬 표시로(키 없음 · overflow clip|hidden)
 *   R4 끔 상태 저장 → 다시 열기(serializeProject → applyProjectData) = 안 자름 유지(키 'false' · overflow visible)
 *   K  [지킴] 키 없는 반경 0 그룹 = 앞 #421 그대로(패널 꺼짐 · overflow visible) · K0 [축 명부 끔 칸] 반경 그룹에 clipContent = 'false' → overflow visible */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, radius) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (radius) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'sR'; window.applyZoom?.(100);
    s.querySelector('.section-inner').insertAdjacentHTML('beforeend', `<div class="frame-block" id="GR" data-group="true" data-free-layout="true" data-radius="${radius}" style="position:relative;width:300px;height:140px;margin:40px auto;border-radius:${radius}px">
      <div class="frame-block" id="GK" style="position:absolute;left:-60px;top:30px;width:120px;height:80px;background:#000000"></div></div>`);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.();
  }, radius);
  await raf(page);
  return errs;
}
const st = (page) => page.evaluate(() => { const g = document.getElementById('GR'); return { key: g.hasAttribute('data-clip-content') ? g.dataset.clipContent : null, ov: getComputedStyle(g).overflow }; });
async function panel(page) {
  await page.evaluate(() => { const g = document.getElementById('GR'); window.deselectAll(); g.classList.add('selected'); window.showFrameProperties(g); });
  await raf(page);
  return page.evaluate(() => { const t = document.getElementById('ss-clip-toggle'); return t ? !!t.checked : null; });
}
const CLIPS = ['clip', 'hidden'];
test('R1~R4 반경 둔 키 없는 그룹 — 켬 표시 · 클릭 끔 = 안 자름 · ⌘Z · 저장 다시 열기', async ({ page }) => {
  const errs = await scene(page, 16);
  const s0 = await st(page);
  expect(s0.key, '[전제] 키 없음').toBe(null);
  expect(CLIPS, `[전제] 반경 그룹 = 지금 자름(computed overflow ${s0.ov})`).toContain(s0.ov);
  const on0 = await panel(page);
  console.log('[R1]', JSON.stringify({ s0, on0 }));
  expect(on0, 'R1 ★패널 Clip content = 켬 표시(그려진 값 = 자름)').toBe(true);
  /* R2 진짜 클릭(숨은 입력 → 토글 라벨) */
  const lab = page.locator('label:has(#ss-clip-toggle)'); await lab.scrollIntoViewIfNeeded(); await lab.click(); await raf(page);
  const s1 = await st(page); const on1 = await page.evaluate(() => !!document.getElementById('ss-clip-toggle')?.checked);
  console.log('[R2]', JSON.stringify({ s1, on1 }));
  expect(s1.ov !== s0.ov, `R2 ★눌렀는데 그림 그대로 = 죽은 단추(overflow ${s0.ov} → ${s1.ov} · 키 ${s1.key})`).toBe(true);
  expect({ key: s1.key, ov: s1.ov, on: on1 }, 'R2 ★클릭 = 끔(키 false 명시 · 반경이어도 안 자름 · 단추 꺼짐)').toEqual({ key: 'false', ov: 'visible', on: false });
  /* R3 ⌘Z 한 칸 */
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
  const s2 = await st(page); const on2 = await panel(page);
  console.log('[R3]', JSON.stringify({ s2, on2 }));
  expect({ key: s2.key, clips: CLIPS.includes(s2.ov), on: on2 }, 'R3 ★⌘Z 한 칸 = 자름·켬 표시(키 없음)').toEqual({ key: null, clips: true, on: true });
  /* R4 끔 → 저장 → 다시 열기 */
  await lab.click(); await raf(page);
  await page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await raf(page);
  const s3 = await st(page);
  console.log('[R4]', JSON.stringify(s3));
  expect(s3, 'R4 ★끔 저장 → 다시 열기 = 안 자름 유지').toEqual({ key: 'false', ov: 'visible' });
  expect(errs).toEqual([]);
});
test('K [지킴] 키 없는 반경 0 그룹 = 앞 #421 그대로(패널 꺼짐 · 안 자름)', async ({ page }) => {
  const errs = await scene(page, 0);
  const s = await st(page); const on = await panel(page);
  expect({ key: s.key, ov: s.ov, on }, 'K 반경 0 키 없음 = 꺼짐 · overflow visible').toEqual({ key: null, ov: 'visible', on: false });
  expect(errs).toEqual([]);
});
test('K0 [축 명부 끔 칸] 반경 그룹 키 false = 안 자름', async ({ page }) => {
  const errs = await scene(page, 16);
  await page.evaluate(() => { document.getElementById('GR').dataset.clipContent = 'false'; }); await raf(page);
  expect((await st(page)).ov, '[전제] 키 false = computed overflow').toBe('visible');
  expect(errs).toEqual([]);
});
