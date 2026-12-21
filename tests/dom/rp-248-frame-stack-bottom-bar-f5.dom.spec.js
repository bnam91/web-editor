/* rp-248-frame-stack-bottom-bar-f5.dom.spec.js — #248 T2-15510-20 빨 먼저(지디 (가) · 탑 261216 · f5 시험 손 · train 71f027dfb 위 · 앱 0)
 *   원문 «[프레임 블럭] 스택모드일때도 섹션 하단 바 드래그로 높이 늘리듯 가능하게.»
 *   지디 (가) = 섹션 바와 같은 뜻: 바 끌기 = 바닥(style.minHeight + dataset.height · style.height 0) · 내용 더 크면 더 늘어남 · 줄이기 하한 = 내용 높이 · 새 키 0 · ⌘Z 한 칸
 *   짝 단언: 같은 끌기(아래 +80 화면px · 배율 100)를 섹션 바(.section-bottom-handle)에 하면 섹션 = minHeight 만 · 같은 꼴을 스택 프레임에 기대
 *   ★스택 프레임 고름 → 아래 가운데 바(프레임 아래 변 가운데 · 섹션 바와 같은 꼴 · 화면 띠) 진짜 끌기 +80 → minHeight = 내용+80 · dataset.height 같음 · style.height ''
 *   ★더 큰 내용 넣으면 그보다 늘어남 ★위로 크게 끌기 = 내용 높이까지만 ★⌘Z 한 칸
 *   [지킴] 바 뒤 Free → Stack 바꿈 = minHeight·height 지움(지금 목록 그대로) · [대조] Free 프레임 = 모서리 손잡이 넷 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const D = 80;
/* v2(첫 판 261216 22시 · 시험 탓 둘 고침 · 단언 걷음 0): ① 섹션 바 = 고른 섹션에만 보임(css) → selectSection 뒤 .section-bottom-handle 상자 가운데를 끎
   ② selectBlock 은 프레임을 못 고름 → 패널 꼴(selected + _activeFrame + showFrameProperties) + showHandlesFor ③ Free/Stack 칩 = 탭 열어 보이게(frame-inner-valign-stack-6-1 reveal 꼴) */
const frameSel = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); }, id);   /* v5: showHandlesFor = 블럭 손잡이 길(프레임 크기 손잡이 0) → 프레임 손잡이 = showFrameHandles(같은 프레임이면 그냥 돌아가니 먼저 hide) */
async function clickChip(page, sel, what) {
  const vis = () => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0; }, sel);
  expect(await page.locator(sel).count(), `[차림:${what}] ${sel} 있음`).toBeGreaterThan(0);
  for (const tab of ['component', 'design']) { if (await vis()) break; const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`); if (await t.count() && !(await t.isDisabled())) { await t.click(); await raf(page); } }
  expect(await vis(), `[차림:${what}] ${sel} 보임`).toBe(true);
  const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded({ timeout: 5000 }); await l.click(); await raf(page);
}
/* v4(261219 · train 3f73f59f1 바탕 ×1 [짝·전제] 빨 = 시험 탓): 섹션 바 = 경계 ±4 화면px 띠(253 ⑬) → sec-band-yield2b-253 G1 꼴 그대로(안 고른 채 · 위에서 여러 걸음 다가가 «경계 밖 2px» 에서 끎) */
/* v6(261219 · s0fill 탐침 PROBE-248: «경계 밖 2px · 왼쪽 ¼» 점 = 판마다 섹션 띠 or 아래 섹션 갭 블럭 = 장면 흔들림): 띠에 다가가 .section-bottom-handle.sbh-show 뜸을 기다리고 · 누를 점 = 그 손잡이 rect 가운데 · [전제] 그 점 임자 = 그 손잡이(점 옮겨 맞추지 않음) */
async function dragSecBar(page, secId, dy) {
  await page.evaluate((i) => { const s = document.getElementById(i); s.scrollIntoView({ block: 'center' }); window.deselectAll(); }, secId); await raf(page);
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
}

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'f5s'; window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame);
    window._activeFrame = f; window.addTextBlock('body', { content: 'stack child' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); const unit = tb.closest('.frame-block[data-text-frame="true"]') || tb; if (!f.contains(unit)) f.appendChild(unit.closest('.row') || unit);   /* 빈 프레임에 안 들어가는 넣기 문 · 시험 차림 */
    if (f.dataset.freeLayout === 'true') window.__convertFreeLayoutToStack?.(f); f.style.minHeight = ''; delete f.dataset.height;   /* ★기대 바뀜(#437 · f4 261220): 변환이 이제 Free 높이(520)를 바닥으로 이어받음 → 이 장면 뜻(내용에 맞춘 스택 프레임) 그대로 두려 그 바닥만 걷음 */   /* v3: 새 프레임 기본 = Freeform(#309 뒤) → 이 시험 장면 = 스택 프레임 */
    const s2 = await window.addSection(); s2.id = 'f5s2';
    window.deselectAll(); window.applyZoom?.(100); window.clearHistory?.();
    return { sec: sec.id, f: f.id };
  });
  return { errs, ...ids };
}
const st = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return { mh: e.style.minHeight, h: e.style.height, dh: e.dataset.height ?? null, off: e.offsetHeight, free: e.dataset.freeLayout === 'true' }; }, id);
const nat = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); const a = e.style.minHeight, b = e.style.height; e.style.minHeight = ''; e.style.height = ''; const n = e.offsetHeight; e.style.minHeight = a; e.style.height = b; return n; }, id);
async function dragBar(page, el, dy) {
  await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'center' }), el); await raf(page);
  /* ★누를 점 갈음(#441 · 지디 261220): 잡는 띠 = 프레임 변 밖 막대 쪽만(변 안 2px 안 걸침) → 옛 r.bottom − 2 대신 고른 스택 바 rect 가운데 */
  const p = await page.evaluate(() => { const b = [...document.querySelectorAll('#ss-handles-overlay .ss-stack-bar.ss-sel')].find((x) => x.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(p, '[전제] 고른 스택 바 보임').not.toBe(null);
  await page.mouse.move(p.x, p.y - 1); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x, p.y + dy, { steps: 10 }); await page.mouse.up(); await raf(page);
}

test('#248 ★스택 프레임 아래 바 끌기 = 섹션 바와 같은 꼴(바닥 minHeight) · 더 큰 내용 = 더 늘어남 · 줄이기 하한 = 내용 · ⌘Z 한 칸', async ({ page }) => {
  const { errs, sec, f } = await scene(page);
  /* 짝: 섹션 바 */
  const s0 = await st(page, sec), sn = await nat(page, sec);
  await dragSecBar(page, sec, D);
  const s1 = await st(page, sec);
  expect([Math.abs(parseFloat(s1.mh) - (sn + D)) <= 2, s1.h], `[짝·전제] 섹션 바 +${D} = minHeight 내용+${D} · height 0 (${JSON.stringify({ s0, s1, sn })})`).toEqual([true, '']);
  await page.keyboard.press('Meta+z'); await raf(page);
  await page.evaluate(() => window.clearHistory?.());
  /* 프레임 */
  const f0 = await st(page, f), fn = await nat(page, f);
  expect(f0.free, '[전제] 스택 프레임').toBe(false);
  await frameSel(page, f); await raf(page);
  await dragBar(page, f, D);
  const f1 = await st(page, f);
  expect.soft({ floor: Math.abs(parseFloat(f1.mh) - (fn + D)) <= 2, dh: f1.dh !== null && Math.abs(+f1.dh - (fn + D)) <= 2, h: f1.h },
    `★스택 프레임 바 +${D} = minHeight·dataset.height 내용+${D} · style.height 0(섹션과 같은 꼴) ${JSON.stringify({ f0, f1, fn })}`).toEqual({ floor: true, dh: true, h: '' });
  /* 더 큰 내용 = 더 늘어남 */
  await page.evaluate((i) => { const e = document.getElementById(i); const big = document.createElement('div'); big.id = 'f5big'; big.style.height = (e.offsetHeight + 200) + 'px'; e.appendChild(big); }, f); await raf(page);
  expect.soft((await st(page, f)).off > parseFloat(f1.mh || '0') + 150, '★내용이 바닥보다 크면 프레임이 더 늘어남(스택 맞춤 삶)').toBe(true);
  await page.evaluate(() => document.getElementById('f5big')?.remove()); await raf(page);
  /* 줄이기 하한 */
  await dragBar(page, f, -600);
  const f2 = await st(page, f);
  expect.soft(f2.off >= fn - 1 && f2.off <= fn + 2, `★위로 크게 끌기 = 내용 높이(${fn})까지만 · 지금 ${f2.off}`).toBe(true);
  /* ⌘Z 한 칸 */
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await raf(page);
  expect.soft(Math.abs((await st(page, f)).off - f1.off) <= 2, '★⌘Z 한 칸 = 줄이기 전(바 +80) 높이').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#248 [지킴] Free→Stack 바꿈 = minHeight·height 지움 · [대조] Free 프레임 = 모서리 손잡이 넷', async ({ page }) => {
  const { errs, f } = await scene(page);
  await frameSel(page, f); await raf(page);
  expect((await st(page, f)).free, '[전제] 스택 프레임에서 시작').toBe(false);
  await clickChip(page, '#panel-right #ss-to-free-btn', 'Free 칩');
  expect((await st(page, f)).free, '[전제] Free 로 바뀜').toBe(true);
  await frameSel(page, f); await raf(page);   /* 다시 고름 = 손잡이 새로 그림 */
  const hs = await page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay .ss-resize-handle, .ss-resize-handle')].filter((h) => h.getClientRects().length).map((h) => ['nw', 'ne', 'sw', 'se'].find((d) => h.classList.contains(d))).sort());   /* v4: 방향 = class(overlay-handles.js:181 · dataset.dir 없음) */
  expect(hs, '[대조] Free 프레임 = 모서리 손잡이 넷 그대로').toEqual(['ne', 'nw', 'se', 'sw']);
  await page.evaluate((i) => { document.getElementById(i).style.minHeight = '400px'; }, f);
  await frameSel(page, f); await raf(page);
  await clickChip(page, '#panel-right #ss-to-stack-btn', 'Stack 칩');
  const s = await st(page, f);
  expect([s.free, s.mh, s.h, s.dh], '[지킴] Free→Stack = minHeight·height·dataset.height 지움(지금 꼴)').toEqual([false, '', '', null]);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
