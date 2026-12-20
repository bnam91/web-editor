/* free-child-paste-target-b2 — 자유 프레임 안 블럭 한 개의 ⌘V 자리(S3 J294L B-2 · 현빈 FRAME-GROUP-PASTE-TARGET-RULE-01 「선택된 곳에 붙여넣기」).
 * 고른 곳에 붙는다 · 안 골랐으면 원래 부모 안 원본 옆 +20. 프레임 묶음 규칙은 multi-frame-copy-294 가 잠근다.
 * ★2026-11-10 현빈 «진입 기반 일관»으로 FRAME-GROUP-PASTE-TARGET-RULE-01 의 이 칸 갱신(옛: 다른 자유 프레임 밖에서 클릭 = 안 → 새: 다음 자리 · «안»은 들어간 뒤 · 1109t1C1 ⑴ 제거).
 * ★1109t1C1 ⑴ 특례 제거 · 현빈 11-10 «진입 기반 일관»(⒜ 확정 · 지디·매니저):
 *   0.9.10 FRAME-GROUP-PASTE-TARGET-RULE-01 중 «다른 자유 프레임을 밖에서 클릭 → ⌘V 는 그 안» 칸만 뒤집혔다 → 그 프레임 «다음 자리»(⌘V·g·⌘D 같음).
 *   «그 안»은 그 프레임에 «들어간» 뒤(여백 더블클릭 = enterFrame)다 — 아래 KINDS 세 칸이 그 길을 그대로 잰다. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const KINDS = [['text-block', 'addTextBlock'], ['asset-block', 'addAssetBlock'], ['table-block', 'addTableBlock']];
async function scene(page, cls, entry) {
  return page.evaluate(async ({ cls, entry }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove()); await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); const FR = '.frame-block:not([data-text-frame])';
    const add = (h) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addFrameBlock(); const f = [...sec.querySelectorAll(FR)].pop(); window.updateFrameBlock(f.id, { width: 860, height: h }); return f; };
    const A = add(600), B = add(300), C = add(300); delete C.dataset.freeLayout; delete C.dataset.height; C.dataset.fullWidth = 'true'; C.style.height = ''; C.style.minHeight = '300px';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = B; await window.addTextBlock();
    window.deselectAll(); window.selectSection(sec); window._activeFrame = A; await window[entry](); const k = A.querySelector('.' + cls); if (!k.id) k.id = 'k_' + Math.random().toString(36).slice(2, 8);
    const w = k.closest('.frame-block[data-text-frame]') || k; w.style.position = 'absolute'; w.style.left = '40px'; w.style.top = '50px'; w.dataset.offsetX = 40; w.dataset.offsetY = 50;
    await window.addSection(); const S2 = [...c.querySelectorAll('.section-block')].pop();
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); A.scrollIntoView({ block: 'start' });
    return { k: k.id, A: A.id, B: B.id, C: C.id, S2: S2.id };
  }, { cls, entry });
}
const open = async (page) => { await page.setViewportSize({ width: 1500, height: 1400 }); await bootApp(page); await page.evaluate(() => window.applyZoom(40)); await waitZoomSettled(page, 40); };
const corner = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.right - 5, r.bottom - 5]; }, id);
const clickFrame = async (page, id) => { const p = await corner(page, id); await page.mouse.click(p[0], p[1]); await raf(page); };
/* ㉠(2026-11-09): 빈 프레임도 한 번 클릭(오브젝트)이면 붙여넣기는 «다음 형제» — «안»은 여백 더블클릭으로 들어간 뒤다(앱 진입 문). */
const enterFrame = async (page, id) => { const p = await corner(page, id); await page.mouse.dblclick(p[0], p[1]); await raf(page); };
async function pick(page, s) { await clickFrame(page, s.A); const m = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, s.k); await page.mouse.dblclick(m[0], m[1]); await raf(page); }   // B안(현빈 261107): 프레임 뒤 자식 = 더블클릭 진입(옛: 한 번 클릭 드릴인)
const count = (page, cls) => page.evaluate((c) => document.querySelectorAll('#canvas .' + c).length, cls);
async function paste(page, cls) { const n = await count(page, cls); await page.keyboard.press('Meta+v'); await page.waitForFunction(([c, n]) => document.querySelectorAll('#canvas .' + c).length > n, [cls, n]); await raf(page); }
const home = (page, s, cls) => page.evaluate(({ s, cls }) => { const cnt = (id) => document.getElementById(id).querySelectorAll('.' + cls).length; return { A: cnt(s.A), B: cnt(s.B), C: cnt(s.C), S2: cnt(s.S2) }; }, { s, cls });
const reopen = async (page) => { await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await raf(page); };
const b0 = (cls) => (cls === 'text-block' ? 1 : 0);   // B 에 미리 있는 글자 한 개
const s2Own = (cls) => (cls === 'text-block' ? 1 : 0);   // 새 섹션의 기본 글자

for (const [cls, entry] of KINDS) {
  test(`${cls} ⌘X → 다른 자유 프레임에 «들어가» → ⌘V 는 그 프레임 안 · 저장 왕복 · ⌘Z 한 번에 빠진다`, async ({ page }) => {
    await open(page); const s = await scene(page, cls, entry); await raf(page);
    const s2 = s2Own(cls) && await page.evaluate(([S2, c]) => document.getElementById(S2).querySelectorAll('.' + c).length, [s.S2, cls]);
    await pick(page, s); await page.keyboard.press('Meta+x'); await raf(page);
    await enterFrame(page, s.B); await paste(page, cls);   // ⑴ 제거 뒤 «안»은 진입해야(㉢)
    expect(await home(page, s, cls)).toEqual({ A: 0, B: b0(cls) + 1, C: 0, S2: s2 });
    await page.keyboard.press('Meta+z'); await raf(page);
    expect((await home(page, s, cls)).B, '⌘Z').toBe(b0(cls));
    await page.keyboard.press('Meta+Shift+z'); await raf(page);
    await reopen(page);
    expect(await home(page, s, cls), '저장 왕복').toEqual({ A: 0, B: b0(cls) + 1, C: 0, S2: s2 });
  });
}
/* ★뒤집힌 칸(⒜) — 다른 자유 프레임을 «밖에서» 한 번 클릭(오브젝트)한 채 ⌘V = 그 프레임 «다음 자리»(안이 아니다).
   ★2026-11-10 현빈 «진입 기반 일관»으로 FRAME-GROUP-PASTE-TARGET-RULE-01 의 이 칸 갱신(옛: 다른 자유 프레임 밖에서 클릭 = 안 → 새: 다음 자리 · «안»은 들어간 뒤 · 1109t1C1 ⑴ 제거). */
const nextOf = (page, s, cls) => page.evaluate(({ s, cls }) => { const n = document.getElementById(s.B).nextElementSibling; return !!n && (n.matches('.' + cls) || !!n.querySelector('.' + cls)); }, { s, cls });
test('⌘C → 다른 자유 프레임을 밖에서 클릭 → ⌘V 는 그 프레임 «다음 자리» · 원본 그대로(⒜ 진입 기반)', async ({ page }) => {
  await open(page); const [cls, entry] = KINDS[1]; const s = await scene(page, cls, entry); await raf(page);
  await pick(page, s); await page.keyboard.press('Meta+c'); await raf(page);
  await clickFrame(page, s.B); await paste(page, cls);
  expect(await home(page, s, cls), '안으로 안 든다 · 원본 그대로').toEqual({ A: 1, B: 0, C: 0, S2: 0 });
  expect(await nextOf(page, s, cls), 'B 바로 다음 자리').toBe(true);
});
test('⌘X(글자) → 다른 자유 프레임을 밖에서 클릭 → ⌘V 는 그 프레임 «다음 자리» · ⌘Z 한 번에 빠진다(⒜ 진입 기반)', async ({ page }) => {
  await open(page); const [cls, entry] = KINDS[0]; const s = await scene(page, cls, entry); await raf(page);
  await pick(page, s); await page.keyboard.press('Meta+x'); await raf(page);
  await clickFrame(page, s.B); await paste(page, cls);
  expect(await home(page, s, cls), '안으로 안 든다').toEqual({ A: 0, B: b0(cls), C: 0, S2: await page.evaluate(([S2, c]) => document.getElementById(S2).querySelectorAll('.' + c).length, [s.S2, cls]) });
  expect(await nextOf(page, s, cls), 'B 바로 다음 자리').toBe(true);
  await page.keyboard.press('Meta+z'); await raf(page);
  expect(await nextOf(page, s, cls), '⌘Z 한 번에 빠진다').toBe(false);
});
test('⌘X → 아무것도 안 고름 → ⌘V 는 원래 부모 안 원 x,y(#300 · 17500f829) · 다시 ⌘V 도 원 자리(겹침)', async ({ page }) => {
  await open(page); const [cls, entry] = KINDS[0]; const s = await scene(page, cls, entry); await raf(page);
  await pick(page, s); await page.keyboard.press('Meta+x'); await raf(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; document.querySelectorAll('#canvas .section-block.selected').forEach((x) => x.classList.remove('selected')); }); await raf(page);
  await paste(page, cls);
  const at = () => page.evaluate((A) => [...document.getElementById(A).querySelectorAll('.frame-block[data-text-frame]')].map((w) => [w.style.left, w.style.top]), s.A);
  expect(await at()).toEqual([['40px', '50px']]);   // #408 — #300 Figma 한 규칙: 보이면 원 x,y · 옛 원본+20 낡음(지디 ② 거둠 · 이 칸 갈음 OK)
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; document.querySelectorAll('#canvas .section-block.selected').forEach((x) => x.classList.remove('selected')); }); await raf(page);
  await paste(page, cls);
  expect(await at(), '둘째도 원 자리(#300 · 같은 부모 = 겹침)').toEqual([['40px', '50px'], ['40px', '50px']]);
});
test('⌘X → 빈 스택 프레임에 «들어가» ⌘V 는 그 안 흐름으로(㉠ — 옛: 클릭만 해도 안 = ⒜)', async ({ page }) => {
  await open(page); const [cls, entry] = KINDS[1]; const s = await scene(page, cls, entry); await raf(page);
  await pick(page, s); await page.keyboard.press('Meta+x'); await raf(page);
  await enterFrame(page, s.C);
  expect(await page.evaluate((C) => window._enteredFrame?.id === C, s.C), '전제: 더블클릭으로 C 에 들어갔다').toBe(true);
  await paste(page, cls);
  expect(await home(page, s, cls)).toEqual({ A: 0, B: 0, C: 1, S2: 0 });
  expect(await page.evaluate((C) => document.getElementById(C).querySelector('.asset-block').style.position, s.C), '흐름').not.toBe('absolute');
});
test('⌘X → 다른 섹션 → ⌘V 는 그 섹션', async ({ page }) => {
  await open(page); const [cls, entry] = KINDS[1]; const s = await scene(page, cls, entry); await raf(page);
  await pick(page, s); await page.keyboard.press('Meta+x'); await raf(page);
  await page.evaluate((S2) => { window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById(S2)); }, s.S2); await raf(page);
  await paste(page, cls);
  expect(await home(page, s, cls)).toEqual({ A: 0, B: 0, C: 0, S2: 1 });
});
test('음성 — 고른 채 ⌘C ⌘V ⌘V 는 같은 부모 안 원 자리 세 겹(#300 · 17500f829) · ⌘D 도 그 안', async ({ page }) => {
  await open(page); const [cls, entry] = KINDS[0]; const s = await scene(page, cls, entry); await raf(page);
  await pick(page, s); await page.keyboard.press('Meta+c'); await raf(page);
  await paste(page, cls); await paste(page, cls);
  const pos = await page.evaluate((A) => [...document.getElementById(A).querySelectorAll('.frame-block[data-text-frame]')].map((w) => w.style.left + ',' + w.style.top), s.A);
  expect(pos, pos.join(' | ')).toEqual(['40px,50px', '40px,50px', '40px,50px']);   // #408 — #300 Figma 한 규칙: 보이면 원 x,y(같은 부모 = 겹침 · 미카사3 실앱 ③ ✓) · 옛 «서로 다른 자리» 낡음
  await pick(page, s); await page.keyboard.press('Meta+d'); await page.waitForFunction(([A]) => document.getElementById(A).querySelectorAll('.frame-block[data-text-frame]').length === 4, [s.A]);
  expect(await page.evaluate((A) => document.getElementById(A).querySelectorAll('.frame-block[data-text-frame]').length, s.A)).toBe(4);
});
