/* rp-secclip-float-move-paths-f4.dom.spec.js — Clip 켠 섹션 떠 있는 글 · 위치 바꾸는 모든 길 뒤 --sec-clip = 새 자리 값(0.9.15 ★막음 · 탑 261220 · 대성 번호 곧 · 고칠 손 s0fill)
 *   자(오라클) = 옮긴 뒤 인라인 --sec-clip 이 «그 자리에서 다시 잰 값»(window._overlaySecClip = overlay-float.js _secClip 한 벌)과 같음 · 지금 값 읽고 → 다시 재고 → 둘 견줌
 *   장면 = 섹션 하나(Clip 켬 = data-overflow-visible 없음) · 글 블럭 → 떠 있게(OverlayFloat.enterFloat) · 시작 = 섹션 밖으로 반쯤 넘침(--sec-clip 있음 = 글 잘림)
 *   R1~R3 [빨] R4·R5 [지킴 · 미카사3 실앱 = 지금도 맞음(탑 261220 #419)]
 *   R1 패널 Y 칸 → 20 Enter · R2 패널 X 칸 → 20 Enter(시작 = 오른쪽 넘침) · R3 방향키 넛지(⇧↑ 진짜 키 · 시작 = 아래로 6px 넘침) · R4 정렬 단추 Top(섹션) 진짜 클릭
 *   R5 ⌘Z(진짜 키) — 넘친 자리 → 진짜 끌기로 안쪽 → ⌘Z = 넘친 자리로 돌아옴 · 그 자리 값
 *   K  [대조] 진짜 마우스 끌기로 안쪽 = 맞음(지금도 초)
 * 바탕 train b60d399bc: R1·R2·R3 빨(옛 자리 크롭 남음 = 글 잘림) · R4·R5·K 초. ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const s = [...c.querySelectorAll('.section-block')].pop(); s.id = 'sC'; s.removeAttribute('data-overflow-visible');
    window.applyZoom?.(100); window.deselectAll(); window.selectSection(s); window._activeFrame = null;
    const before = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body');
    const tb = [...document.querySelectorAll('.text-block')].find((q) => !before.has(q));
    const p = window.OverlayFloat.posElOf(tb) || tb; window.OverlayFloat.enterFloat(p);
    const pe = window.OverlayFloat.posElOf(tb) || tb; pe.setAttribute('data-ft', ''); window.deselectAll(); window.clearHistory?.();
  });
  await raf(page);
  return errs;
}
/** 시작 자리 — 섹션 안 상대 x,y 박고 그 자리 크롭 한 번 잼(시작 = 넘침 · --sec-clip 있음) */
const place = (page, how) => page.evaluate((how) => {
  const p = document.querySelector('[data-ft]'), s = p.parentElement, SW = s.clientWidth, SH = s.clientHeight, w = p.offsetWidth, h = p.offsetHeight;
  const [x, y] = how === 'right' ? [SW - Math.round(w / 2), 40] : how === 'bottom6' ? [40, SH - h + 6] : [40, SH - Math.round(h / 2)];
  p.dataset.offsetX = String(x); p.dataset.offsetY = String(y); p.style.left = x + 'px'; p.style.top = y + 'px'; window._overlaySecClip(p);
  return { x, y, SW, SH, w, h, clip: p.style.getPropertyValue('--sec-clip') };
}, how);
/** 자: 지금 인라인 · 다시 잰 값 · 자리 */
const judge = (page) => page.evaluate(() => {
  const p = document.querySelector('[data-ft]'), now = p.style.getPropertyValue('--sec-clip'); window._overlaySecClip(p);
  const fresh = p.style.getPropertyValue('--sec-clip'); if (now) p.style.setProperty('--sec-clip', now); else p.style.removeProperty('--sec-clip');
  return { now, fresh, x: p.offsetLeft, y: p.offsetTop };
});
async function select(page) {
  await page.evaluate(() => document.querySelector('[data-ft]').scrollIntoView({ block: 'center' })); await raf(page);
  const b = await page.evaluate(() => { const r = document.querySelector('[data-ft]').getBoundingClientRect(); return { x: r.left + Math.min(20, r.width / 2), y: r.top + Math.min(8, r.height / 2) }; });
  await page.mouse.click(b.x, b.y); await raf(page);
  await expect(page.locator('#panel-right .prop-section[data-sec="position"] input[id$="-y-number"]').first(), '[전제] 떠 있는 글 Position Y 칸').toBeVisible();
}
async function realDragIn(page) {
  const b = await page.evaluate(() => { const r = document.querySelector('[data-ft]').getBoundingClientRect(); return { x: r.left + Math.min(20, r.width / 2), y: r.top + Math.min(8, r.height / 2) }; });
  await page.mouse.move(b.x, b.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(b.x, b.y - i * 25);
  await page.mouse.up(); await raf(page);
}
async function start(page, how) {
  const s = await place(page, how);
  expect(s.clip, `[전제] 시작 = 넘침 · --sec-clip 있음(${JSON.stringify(s)})`).not.toBe('');
  await select(page);
  const j0 = await judge(page);
  expect(j0.now, '[전제] 고른 뒤에도 시작 크롭 그대로').toBe(s.clip);
  return s;
}
const ok = (j, tag) => expect({ now: j.now, at: [j.x, j.y] }, `${tag} ★--sec-clip = 새 자리 값(다시 잰 «${j.fresh}»)`).toEqual({ now: j.fresh, at: [j.x, j.y] });

test('R1 패널 Y 칸 → 안쪽 = --sec-clip 새 자리 값', async ({ page }) => {
  const errs = await scene(page); await start(page, 'bottom');
  const i = page.locator('#panel-right .prop-section[data-sec="position"] input[id$="-y-number"]').first();
  await i.fill('20'); await i.press('Enter'); await raf(page);
  const j = await judge(page); expect(j.y, '[전제] Y = 20 으로 옮김').toBe(20); expect(j.fresh, '[전제] 새 자리 = 섹션 안(크롭 없음)').toBe('');
  ok(j, 'R1'); expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 패널 X 칸 → 안쪽 = --sec-clip 새 자리 값', async ({ page }) => {
  const errs = await scene(page); await start(page, 'right');
  const i = page.locator('#panel-right .prop-section[data-sec="position"] input[id$="-x-number"]').first();
  await i.fill('20'); await i.press('Enter'); await raf(page);
  const j = await judge(page); expect(j.x, '[전제] X = 20 으로 옮김').toBe(20); expect(j.fresh, '[전제] 새 자리 = 섹션 안').toBe('');
  ok(j, 'R2'); expect(errs, errs.join(' | ')).toEqual([]);
});
test('R3 방향키 넛지(⇧↑) → 안쪽 = --sec-clip 새 자리 값', async ({ page }) => {
  const errs = await scene(page); const s = await start(page, 'bottom6');
  await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Shift+ArrowUp'); await raf(page);
  const j = await judge(page); expect(j.y, `[전제] 넛지로 위로 옮김(${s.y} → ${j.y})`).toBeLessThan(s.y); expect(j.fresh, '[전제] 새 자리 = 섹션 안').toBe('');
  ok(j, 'R3'); expect(errs, errs.join(' | ')).toEqual([]);
});
test('R4 정렬 단추 Top(섹션) → --sec-clip 새 자리 값', async ({ page }) => {
  const errs = await scene(page); await start(page, 'bottom');
  const btn = page.locator('#panel-right [data-float-align-row="parent"] button[aria-label^="Top"]').first();
  await expect(btn, '[전제] 정렬 단추 Top').toBeVisible(); await btn.click(); await raf(page);
  const j = await judge(page); expect(j.fresh, `[전제] 새 자리 = 섹션 안(y ${j.y})`).toBe('');
  ok(j, 'R4'); expect(errs, errs.join(' | ')).toEqual([]);
});
test('R5 ⌘Z → 넘친 자리로 돌아옴 = --sec-clip 그 자리 값', async ({ page }) => {
  const errs = await scene(page); const s = await start(page, 'bottom');
  await realDragIn(page);
  const k = await judge(page); expect(k.fresh, '[전제] 끌어서 안쪽').toBe('');
  await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Meta+z'); await raf(page);
  const j = await judge(page); expect([j.y, j.fresh !== ''], `[전제] ⌘Z = 넘친 자리(${s.y})로 · 크롭 있어야 할 자리`).toEqual([s.y, true]);
  ok(j, 'R5'); expect(errs, errs.join(' | ')).toEqual([]);
});
test('K [대조] 진짜 끌기로 안쪽 = --sec-clip 새 자리 값(지금도 맞음)', async ({ page }) => {
  const errs = await scene(page); await start(page, 'bottom');
  await realDragIn(page);
  const j = await judge(page); expect(j.fresh, '[전제] 끌어서 안쪽').toBe('');
  ok(j, 'K'); expect(errs, errs.join(' | ')).toEqual([]);
});
