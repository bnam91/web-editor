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
/* ── 덧(탑 · f7 까닭 = 패널 낡은 값 · 바탕 train fe2276c40) ──
 *   R5 반경 0 키 없는 그룹을 고름(R1 과 같은 고르기 길 · 단추 꺼짐 전제) → 고른 채 패널 Radius 칸(#ss-radius-num)에 진짜 입력 20 + Enter(다시 고름 없이)
 *      → 그림 = 자름(전제) · 단추 = 켬 표시 기대(낡은 값이면 꺼짐 = 빨) → 이어 단추 클릭 = 끔(false·visible) → ⌘Z 한 칸 = 키 없음·자름·켬
 *   (R7 캔버스 반경 손잡이 끌기 = 헤드리스에서 손잡이를 맞혀도 data-radius 가 안 바뀜(끄는 동안 0 · 실측) → 빈 전제 = 빼고 미카사3 실앱 대본이 근거)
 *   R6 같은 장면 · 모서리 따로(#ss-corners 진짜 클릭 → #ss-radius-num-tl 20) → 한 반경과 같게 자름 + 단추 켬 · 끔 클릭 = false·안 자름(지디 뜻 바뀜 · 옛 지킴 «안 자름» 갈음)
 *      (모서리 손잡이 끌기는 그룹에서 반경을 안 바꿈 = 헤드리스 실측 · 손잡이 길은 빼고 corners 길로) */
async function pickByClick(page) {
  /* 고름 = R1 과 같은 길(.selected + showFrameProperties) — 헤드리스에서 그룹 진짜 클릭은 그룹/섹션이 번갈아 골라짐(같은 좌표 실측) · selectBlock 은 그룹을 못 찾음 = 이 빨의 뜻(고른 뒤 낡은 패널) 밖이라 고르기만 앱 함수 · 반경 넣기·손잡이 끌기·단추·⌘Z 는 진짜 입력 */
  await panel(page);
  return page.evaluate(() => ({ sel: document.getElementById('GR').classList.contains('selected'), on: (() => { const t = document.getElementById('ss-clip-toggle'); return t ? !!t.checked : null; })() }));
}
const onNow = (page) => page.evaluate(() => { const t = document.getElementById('ss-clip-toggle'); return t ? !!t.checked : null; });
test('R5 고른 채 패널 Radius 20 진짜 입력 → 단추 켬 표시 · 끔 클릭 · ⌘Z', async ({ page }) => {
  const errs = await scene(page, 0);
  const p0 = await pickByClick(page);
  expect(p0, '[전제] 그룹 고름 · 단추 꺼짐(반경 0 키 없음)').toEqual({ sel: true, on: false });
  const num = page.locator('#ss-radius-num'); await num.scrollIntoViewIfNeeded(); await num.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type('20'); await page.keyboard.press('Enter'); await raf(page);
  const s0 = await st(page); const r0 = await page.evaluate(() => document.getElementById('GR').dataset.radius ?? null); const on0 = await onNow(page);
  console.log('[R5a]', JSON.stringify({ r0, s0, on0 }));
  expect(r0, '[전제] Radius 입력 먹음(data-radius)').toBe('20');
  expect(CLIPS, `[전제] 반경 20 = 그림 자름(computed overflow ${s0.ov})`).toContain(s0.ov);
  expect(on0, 'R5 ★고른 채 반경 넣음 = 단추 켬 표시(그려진 값 · 낡은 꺼짐 = 빨)').toBe(true);
  const lab = page.locator('label:has(#ss-clip-toggle)'); await lab.scrollIntoViewIfNeeded(); await lab.click(); await raf(page);
  const s1 = await st(page); const on1 = await onNow(page);
  console.log('[R5b]', JSON.stringify({ s1, on1 }));
  expect(s1.ov !== s0.ov, `R5 ★눌렀는데 그림 그대로 = 죽은 단추(overflow ${s0.ov} → ${s1.ov} · 키 ${s1.key})`).toBe(true);
  expect({ key: s1.key, ov: s1.ov, on: on1 }, 'R5 ★클릭 = 끔(키 false · 안 자름 · 꺼짐)').toEqual({ key: 'false', ov: 'visible', on: false });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
  const s2 = await st(page); const on2 = await panel(page);
  console.log('[R5c]', JSON.stringify({ s2, on2 }));
  expect({ key: s2.key, clips: CLIPS.includes(s2.ov), on: on2 }, 'R5 ★⌘Z 한 칸 = 키 없음·자름·켬').toEqual({ key: null, clips: true, on: true });
  expect(errs).toEqual([]);
});
test('R6 고른 채 모서리 따로(corners) 왼위 20 진짜 입력 → 한 반경과 같게 자름·켬 · 끔 클릭 = false·안 자름', async ({ page }) => {
  const errs = await scene(page, 0);
  const p0 = await pickByClick(page);
  expect(p0, '[전제] 그룹 고름 · 꺼짐').toEqual({ sel: true, on: false });
  const cb = page.locator('#ss-corners'); await cb.scrollIntoViewIfNeeded(); await cb.click(); await raf(page);
  const tl = page.locator('#ss-radius-num-tl'); await tl.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type('20'); await page.keyboard.press('Enter'); await raf(page);
  const s0 = await st(page); const ds = await page.evaluate(() => { const g = document.getElementById('GR'); return { r: g.dataset.radius ?? null, tl: getComputedStyle(g).borderTopLeftRadius }; }); const on0 = await onNow(page);
  console.log('[R6a]', JSON.stringify({ ds, s0, on0 }));
  expect(ds.tl, '[전제] 모서리 따로 입력 먹음(왼위 20px)').toBe('20px');
  expect({ key: s0.key, clips: CLIPS.includes(s0.ov), on: on0 }, `R6 ★모서리 따로 둥근 키 없는 그룹 = 한 반경과 같게 자름 + 단추 켬(지디 · overflow ${s0.ov})`).toEqual({ key: null, clips: true, on: true });
  const lab = page.locator('label:has(#ss-clip-toggle)'); await lab.scrollIntoViewIfNeeded(); await lab.click(); await raf(page);
  const s1 = await st(page); const on1 = await onNow(page);
  console.log('[R6b]', JSON.stringify({ s1, on1 }));
  expect({ key: s1.key, ov: s1.ov, on: on1 }, 'R6 ★끔 클릭 = 키 false · 안 자름 · 꺼짐').toEqual({ key: 'false', ov: 'visible', on: false });
  expect(errs).toEqual([]);
});
