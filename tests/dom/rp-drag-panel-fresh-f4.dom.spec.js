/* rp-drag-panel-fresh-f4.dom.spec.js — #438 HANDLE-DRAG-PANEL-HEIGHT-STALE-01 · 끌기 손잡이로 크기를 바꾼 직후(다시 고름 없이) 패널 크기 칸 = 새 값(지디 · 0.9.15 작음 · 바탕 train 41f2bde97 · 고칠 손 f7 · 시험만)
 *   잣대 = 같은 블럭을 다시 골라 새로 그린 패널 값(fresh) · 끈 직후 칸 값이 fresh 와 다르면 = 낡음 = 빨(낡은 것만 빨 · 같으면 지킴)
 *   S1 고른 Stack 프레임 스택 바(.ss-stack-bar) 진짜 끌기 +80 → #ss-height-num
 *   S2 고른 섹션 하단 바(경계 밖 2px · section-bottom-handle) 진짜 끌기 +80 → #sec-height-value
 *   S3(뺌 · 아래 주석) 프레임 모서리 se 손잡이 → #ss-width-num · #ss-height-num = 헤드리스 장면 못 섬
 *   [전제] 끌기가 실제로 크기를 바꿈(fresh ≠ 끌기 앞 값) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); sec.id = 'sS'; window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !b.has(e) && !e.dataset.textFrame); fr.id = 'mF';
    window.applyZoom?.(100); });
  await f2(page);
  return errs;
}
const frameSel = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); }, id);   /* v5: showHandlesFor = 블럭 손잡이 길(프레임 크기 손잡이 0) → 프레임 손잡이 = showFrameHandles(같은 프레임이면 그냥 돌아가니 먼저 hide) */   // rp-248 frameSel 꼴
const selFrame = async (page) => { await frameSel(page, 'mF'); await f2(page); };
const dragBar = async (page, dy) => { await page.evaluate(() => document.getElementById('mF').scrollIntoView({ block: 'center' })); await f2(page);   // 고정 바 = 스크롤 뒤 다음 그림에 자리 맞춤
  const p = await page.evaluate(() => { const b = [...document.querySelectorAll('#ss-handles-overlay .ss-stack-bar.ss-sel')].find((x) => x.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });   /* ★기대 바뀜(#441 · f4 261220): 바가 프레임 아래 변 바깥 → 누를 점 = 고른 스택 바 rect 가운데(rp-248 14adc02b7 꼴) */
  expect(p, '[전제] 고른 스택 프레임 아래 바 보임').not.toBeNull();
  await page.mouse.move(p.x, p.y - 1); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x, p.y + dy, { steps: 10 }); await page.mouse.up(); await f2(page); };   // rp-248 dragBar 꼴(프레임 아래 변 −2px)
const raf = f2;
async function dragSecBar(page, secId, dy) {
  await page.evaluate((i) => { const s = document.getElementById(i); s.scrollIntoView({ block: 'center' }); }, secId)   /* f4: 고른 섹션 그대로(패널 = 그 섹션) — rp-248 원본은 deselectAll */; await raf(page);
  /* v7(261219 · f9 전수 가름: train 4dc0e4f46 ×5 = .sbh-show 안 뜸 3/5): 섹션 rect 가 아직 움직이는 중(스크롤·배치 끝나기 전)에 잰 점으로 다가감 → 점이 띠(경계 밖 0–4px)를 비낌 짐작 · 굳힘 = 섹션 rect 두 번 같을 때 잼 · 손잡이 rect 도 두 번 같을 때 · 점은 그대로(옮겨 맞추지 않음) */
  const stable = async (fn, arg, msg) => { let prev = null, cur = null; await expect.poll(async () => { await raf(page); prev = cur; cur = await page.evaluate(fn, arg); return !!cur && !!prev && JSON.stringify(cur) === JSON.stringify(prev); }, { message: msg }).toBe(true); return cur; };
  const rectOf = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 ? { l: r.left, t: r.top, w: r.width, h: r.height } : null; };
  const sr = await stable(rectOf, `#${secId}`, '[짝·전제] 섹션 rect 두 번 같음(스크롤·배치 멈춤)');
  const p0 = { x: sr.l + sr.w / 2, y: sr.t + sr.h + 2 };
  await page.mouse.move(p0.x, p0.y - 80); await raf(page); await page.mouse.move(p0.x, p0.y, { steps: 8 }); await raf(page);
  const sel = `#${secId} > .section-bottom-handle.sbh-show`;
  await expect.poll(() => page.evaluate((s) => { const h = document.querySelector(s); return !!h && h.getBoundingClientRect().width > 0; }, sel), { message: '[짝·전제] 섹션 띠에 다가가면 아래 손잡이(.sbh-show) 뜸' }).toBe(true);
  const hr = await stable(rectOf, sel, '[짝·전제] 손잡이 rect 두 번 같음');
  const p = { x: hr.l + hr.w / 2, y: hr.t + hr.h / 2 };
  await page.mouse.move(p.x, p.y); await raf(page);
  const who = await page.evaluate(([s, x, y]) => { const h = document.querySelector(s), e = document.elementFromPoint(x, y); return { ok: !!h && !!e && (e === h || h.contains(e)), at: e ? `${e.tagName}#${e.id}.${String(e.className).slice(0, 40)}` : null }; }, [sel, p.x, p.y]);
  expect(who.ok, `[짝·전제] 누를 점 임자 = 섹션 아래 손잡이(지금 ${who.at})`).toBe(true);
  await page.mouse.down(); await page.mouse.move(p.x, p.y + dy, { steps: 10 }); await page.mouse.up(); await raf(page);
}   // rp-248 dragSecBar 그대로
const val = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((i) => [i, document.getElementById(i)?.value ?? null])), ids);
const fresh = async (page, ids, sec) => { if (sec) await page.evaluate(async () => { await window.showSectionProperties?.(document.getElementById('sS')); }); else await selFrame(page); await f2(page); return val(page, ids); };
const drag = async (page, x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(x + (dx * i) / 8, y + (dy * i) / 8); await page.mouse.up(); await f2(page); };
const zoom = (page) => page.evaluate(() => { const f = document.getElementById('mF'); return f.getBoundingClientRect().width / f.offsetWidth; });
test('S1 스택 바 +80 직후 Height 칸 = 새 값', async ({ page }) => {
  await scene(page); await selFrame(page);
  if (await page.evaluate(() => document.getElementById('mF').dataset.freeLayout === 'true')) { await page.evaluate(() => { const f = document.getElementById('mF'); window._activeFrame = f; window.addTextBlock?.(); window._activeFrame = null; }); await selFrame(page); await page.locator('#ss-to-stack-btn').evaluate((b) => b.click()); await f2(page); await selFrame(page); }   // 새 프레임 = Freeform → 글 하나 넣고 Stack(빈 변환 붕괴 = #437 따로)
  expect(await page.evaluate(() => document.getElementById('mF').dataset.freeLayout !== 'true'), '[전제] Stack 프레임').toBe(true);
  const ids = ['ss-height-num']; const v0 = await val(page, ids);
  const z = await zoom(page);
  await dragBar(page, 80 * z);
  const after = await val(page, ids); const fr = await fresh(page, ids);
  console.log('[S1]', JSON.stringify({ v0, after, fr }));
  expect(fr, '[전제] 끌기가 높이를 바꿈').not.toEqual(v0);
  expect(after, 'S1 ★끈 직후 Height 칸 낡음').toEqual(fr);
});
test('S2 섹션 하단 바 +80 직후 섹션 높이 칸 = 새 값', async ({ page }) => {
  await scene(page);
  await page.evaluate(async () => { window.deselectAll(); const s = document.getElementById('sS'); window.selectSection(s); await window.showSectionProperties?.(s); }); await f2(page);
  const ids = ['sec-height-value']; const v0 = await val(page, ids);
  expect(v0['sec-height-value'], '[전제] 섹션 높이 칸').not.toBeNull();
  await dragSecBar(page, 'sS', 80);
  expect(await page.evaluate(() => !!document.getElementById('sec-height-value')), '[전제] 끈 뒤에도 섹션 패널').toBe(true);
  const after = await val(page, ids); const fr = await fresh(page, ids, true);
  console.log('[S2]', JSON.stringify({ v0, after, fr }));
  expect(fr, '[전제] 끌기가 섹션 높이를 바꿈').not.toEqual(v0);
  expect(after, 'S2 ★끈 직후 섹션 높이 칸 낡음').toEqual(fr);
});
/* S3(프레임 se 손잡이 끌기 뒤 W/H 칸) = 뺌: 헤드리스에서 손잡이 가운데 점의 맨 위가 frame-block 이라(손잡이 오버레이 밑) 끌기가 크기를 못 바꿈 · 장면 [전제]가 못 섬 → 실앱 대본 또는 f7 탐침 뒤 다시 */
