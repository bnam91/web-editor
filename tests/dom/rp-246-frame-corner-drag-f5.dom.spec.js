/* rp-246-frame-corner-drag-f5.dom.spec.js — #246 남은 몫 빨(지디 · 탑 261216 · f5 시험 손 · train f3792e0ff 위 · 앱 0) · 261217 범위 T ◑(intel-미카사3 실앱 t246f·g·h: se 손잡이 = 넷 다 · 모서리 칸 그대로/빈 값) → train db305b57f 로 옮김 · se 손잡이 + 패널 모서리 칸 따라감 덧
 *   원문 «코너라디우스 엔드슬롯 켜두면 캔버스 조절때도 각각 움직여야» = 프레임 Appearance «모서리 따로»(#ss-corners) 켠 채 캔버스 반경 손잡이(.ss-radius-handle) 끌면 그 모서리 하나만
 *   지금 = overlay-handles.js _onRadiusHandleMouseDown «모서리 따로 켬 = 손잡이는 넷 다»(writeCorners [newR×4])
 *   곁 꼴(에셋) = _onAssetRadiusHandleMouseDown 은 ⌥ 누른 끌기만 «그 모서리 하나»(t13C-01) — 엔드슬롯 켬 꼴은 없음 → 이 줄은 원문대로(켬 = 그 모서리만)
 *   ★켬: nw 손잡이 끌기 = radiusTl·왼위 CSS 만 바뀜 · Tr·Br·Bl 그대로 ★⌘Z 한 칸 = 처음 · [대조] 끔 = 넷 같이(지금 꼴 · dataset.radius) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame);
    window.updateFrameBlock?.(f.id, { width: 400, height: 300 });
    window.deselectAll(); window.applyZoom?.(100); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.showFrameHandles?.(f); window.clearHistory?.();
    return f.id;
  });
  return { errs, id };
}
const corners = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); const cs = getComputedStyle(f);
  return { ds: ['radiusTl', 'radiusTr', 'radiusBr', 'radiusBl'].map((k) => f.dataset[k] ?? null), one: f.dataset.radius ?? null,
    css: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius] }; }, id);
/* 흔들림 고침(261219 · train 88e9ab515 [대조] ×20 6·13/20 빨): 손잡이 점 임자 = 그 손잡이(elementFromPoint) · 두 프레임 자리 같음 기다린 뒤 끌기 */
async function handlePoint(page, cls) {
  const probe = () => page.evaluate((c) => new Promise((res) => {
    const get = () => { const e = [...document.querySelectorAll(`#ss-handles-overlay .ss-radius-handle.${c}, .ss-radius-handle.${c}`)].find((x) => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { e, x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const a = get(); requestAnimationFrame(() => requestAnimationFrame(() => { const b = get(); if (!a || !b) return res(null);
      const top = document.elementFromPoint(b.x, b.y); res({ x: b.x, y: b.y, still: a.x === b.x && a.y === b.y, own: !!top && (top === b.e || b.e.contains(top)) }); })); }), cls);
  /* 가름 판(인텔 ×20 · 261219): 실패 16/16 = 손잡이 위 마우스 올린 뒤 누름 과녁이 frame-block/글 → 올린 «뒤»에도 점 임자 = 손잡이 기다림 */
  let h = null;
  await expect.poll(async () => { h = await probe(); if (!h || !h.still || !h.own) return false; await page.mouse.move(h.x, h.y); const g = await probe(); return !!g && g.still && g.own && g.x === h.x && g.y === h.y; },
    { message: `[전제] ${cls} 반경 손잡이 보임 · 자리 멈춤 · 마우스 올린 뒤도 점 임자 = 손잡이` }).toBe(true);
  return h;
}
async function dragNW(page, d = 30) {
  const h = await handlePoint(page, 'nw');
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + d, h.y + d, { steps: 6 }); await page.mouse.up(); await raf(page);
}

test('#246 ★모서리 따로 켬 = 캔버스 nw 손잡이 끌기 → 왼위 하나만 · ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await scene(page);
  const btn = page.locator('#panel-right #ss-corners'); await btn.scrollIntoViewIfNeeded(); await btn.click(); await raf(page);
  const c0 = await corners(page, id);
  expect(c0.ds.every((v) => v !== null), `[전제] 모서리 따로 켬 = 네 키(${JSON.stringify(c0)})`).toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  await page.evaluate((i) => { const f = document.getElementById(i); window.showFrameHandles?.(f); }, id); await raf(page);
  await dragNW(page);
  const c1 = await corners(page, id);
  expect.soft(c1.ds[0] !== c0.ds[0], `★왼위 바뀜(${c0.ds[0]} → ${c1.ds[0]})`).toBe(true);
  expect.soft(c1.ds.slice(1), `★나머지 셋 그대로(${JSON.stringify(c1.ds)})`).toEqual(c0.ds.slice(1));
  expect.soft(c1.css.slice(1), '★그림도 나머지 셋 그대로').toEqual(c0.css.slice(1));
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await raf(page);
  expect.soft((await corners(page, id)).ds, '★⌘Z 한 칸 = 처음').toEqual(c0.ds);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#246 [대조] 모서리 따로 끔 = nw 손잡이 끌기 → 넷 같이(지금 꼴)', async ({ page }) => {
  const { errs, id } = await scene(page);
  const c0 = await corners(page, id);
  expect(c0.ds.every((v) => v === null), '[전제] 모서리 따로 끔').toBe(true);
  await page.evaluate((i) => { const f = document.getElementById(i); window.showFrameHandles?.(f); }, id); await raf(page);   /* 켬 꼴과 같게: 손잡이 다시 그림 */
  await dragNW(page);
  const c1 = await corners(page, id);
  expect(c1.one !== c0.one && new Set(c1.css).size === 1, `[대조] 끔 = dataset.radius 바뀜 · 넷 같음(${JSON.stringify(c1)})`).toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* 덧(범위 T ◑ · 실앱 원문 꼴 = se 손잡이) — 켬 · se 끌기 = 오른아래(radiusBr) 하나만 · 패널 #ss-corners 칸 br 값 = 그 값(빈 값 0) */
async function dragSE(page, d = 30) {
  const h = await handlePoint(page, 'se');
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x - d, h.y - d, { steps: 6 }); await page.mouse.up(); await raf(page);
}
test('#246 ★모서리 따로 켬 = se 손잡이 끌기 → 오른아래 하나만 · 패널 모서리 칸 따라감(실앱 원문 꼴)', async ({ page }) => {
  const { errs, id } = await scene(page);
  const btn = page.locator('#panel-right #ss-corners'); await btn.scrollIntoViewIfNeeded(); await btn.click(); await raf(page);
  const c0 = await corners(page, id);
  expect(c0.ds.every((v) => v !== null), `[전제] 모서리 따로 켬 = 네 키(${JSON.stringify(c0)})`).toBe(true);
  await page.evaluate((i) => { const f = document.getElementById(i); window.showFrameHandles?.(f); }, id); await raf(page);
  await dragSE(page);
  const c1 = await corners(page, id);
  expect.soft(c1.ds[2] !== c0.ds[2], `★오른아래 바뀜(${c0.ds[2]} → ${c1.ds[2]})`).toBe(true);
  expect.soft([c1.ds[0], c1.ds[1], c1.ds[3]], `★나머지 셋 그대로(${JSON.stringify(c1.ds)})`).toEqual([c0.ds[0], c0.ds[1], c0.ds[3]]);
  const fields = await page.evaluate(() => ['tl', 'tr', 'br', 'bl'].map((t) => document.querySelector(`#panel-right [id$="-${t}"][id^="ss-radius"], #panel-right #ss-radius-num-${t}`)?.value ?? null));
  expect.soft(fields[2], `★패널 모서리 칸 br = 새 값(빈 값 0 · ${JSON.stringify(fields)})`).toBe(String(parseInt(c1.ds[2])));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
