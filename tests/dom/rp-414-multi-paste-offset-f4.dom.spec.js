/* rp-414-multi-paste-offset-f4.dom.spec.js — #414(지디 · 0.9.15 · 바탕 train bff2bda6d · 고칠 손 f8 · 시험만)
 *   여럿 고름 복사 → 붙이기 자리 규칙:
 *   ① 묶음에 프레임 하나라도 있으면 → 묶음 통째 +20(서로 자리 그대로)
 *   ② 프레임 0(블럭만) → 원 자리 +0(Figma 꼴 · 원본 위에 겹침)
 *   장면 = multi-frame-copy-294 꼴: 자유 프레임 P 안 프레임 A(20,20)·B(300,20) + 에셋 K1(40,260)·K2(320,260)(절대)
 *   고름 = P 여백 클릭 → 첫 것 더블클릭(진입) → 둘째 Shift 클릭(진짜 마우스) · 복사/붙이기 = 앱 함수 copySelected·pasteClipboard(진짜 ⌘C/V 키 0)
 *   F1 [지킴] 프레임 둘 → +20 · M1 [?] 프레임 A + 에셋 K1 → 둘 다 +20 · B1 [빨 기대] 에셋 둘 → +0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const FR = '.frame-block:not([data-text-frame])';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 }); const errs = await bootApp(page);
  const ids = await page.evaluate(async (FR) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block');
    const add = (par, w, h, l, t) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par ? document.getElementById(par) : null; const b = new Set(sec.querySelectorAll(FR)); window.addFrameBlock(); const f = [...sec.querySelectorAll(FR)].find((x) => !b.has(x)); window.updateFrameBlock(f.id, { width: w, height: h }); if (par) { f.style.left = l + 'px'; f.style.top = t + 'px'; f.dataset.offsetX = l; f.dataset.offsetY = t; } window.deselectAll(); window._activeFrame = null; return f.id; };
    const P = add(null, 860, 600); const A = add(P, 240, 160, 20, 20); const B = add(P, 240, 160, 300, 20);
    const asset = async (l, t) => { window.deselectAll(); window.selectSection(sec); const p = document.getElementById(P); window._activeFrame = p; const b = new Set(p.querySelectorAll('.asset-block')); await window.addAssetBlock(); const k = [...p.querySelectorAll('.asset-block')].find((x) => !b.has(x)); if (!k.id) k.id = 'k_' + Math.random().toString(36).slice(2, 8);
      p.querySelectorAll(':scope > .gap-block').forEach((g) => g.remove());   /* 자유 프레임 안 넣기 문이 단 gap = 장면 밖 */
      k.style.position = 'absolute'; k.style.left = l + 'px'; k.style.top = t + 'px'; k.style.width = '200px'; k.style.height = '120px'; k.dataset.offsetX = l; k.dataset.offsetY = t; window.deselectAll(); window._activeFrame = null; return k.id; };
    const K1 = await asset(40, 260), K2 = await asset(320, 260);
    window.deselectAll(); window.clearHistory?.(); document.getElementById(P).scrollIntoView({ block: 'center' }); return { P, A, B, K1, K2 }; }, FR);
  await page.waitForFunction(() => { const t = document.getElementById('canvas-scaler')?.style.transform; const same = t === window.__zt; window.__zt = t; return same; }, null, { polling: 150 });
  await page.evaluate((P) => document.getElementById(P).scrollIntoView({ block: 'center' }), ids.P); await raf(page); return { errs, ...ids };
}
const box = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, id);
const clk = async (page, x, y, mod, dbl) => { if (mod) await page.keyboard.down(mod); if (dbl) await page.mouse.dblclick(x, y); else await page.mouse.click(x, y); if (mod) await page.keyboard.up(mod); await raf(page); };
async function pick2(page, P, X, Y) { const p = await box(page, P); await clk(page, (p.l + p.r) / 2, p.b - 12); const a = await box(page, X); await clk(page, (a.l + a.r) / 2, (a.t + a.b) / 2, null, true); const b = await box(page, Y); await clk(page, (b.l + b.r) / 2, (b.t + b.b) / 2, 'Shift');
  const sel = await page.evaluate(([X, Y]) => [X, Y].map((i) => document.getElementById(i).classList.contains('selected')), [X, Y]);
  if (!sel.every(Boolean)) console.log('[sel]', JSON.stringify(await page.evaluate(([X, Y]) => ({ rX: JSON.stringify(document.getElementById(X).getBoundingClientRect()), rY: JSON.stringify(document.getElementById(Y).getBoundingClientRect()), sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id + ':' + e.className.split(' ').slice(0, 2).join('.')), X: [X, document.getElementById(X).parentElement.id, document.getElementById(X).className], Y: [Y, document.getElementById(Y).parentElement.id] }), [X, Y]))); expect(sel, '[전제] 둘 고름').toEqual([true, true]); }
const pos = (page, P) => page.evaluate((P) => [...document.getElementById(P).children].filter((e) => e.matches('.frame-block:not([data-text-frame]), .asset-block')).map((e) => ({ id: e.id, k: e.classList.contains('asset-block') ? 'a' : 'f', at: [parseFloat(e.style.left), parseFloat(e.style.top)] })), P);
async function run(page, ids, X, Y) {
  const s0 = await pos(page, ids.P);
  await pick2(page, ids.P, X, Y);
  const n0 = s0.length;
  await page.evaluate(() => { window.copySelected(); window.pasteClipboard(); });
  await page.waitForFunction(([P, n0]) => [...document.getElementById(P).children].filter((e) => e.matches('.frame-block:not([data-text-frame]), .asset-block')).length > n0, [ids.P, n0], { timeout: 5000 }).catch(() => {}); await raf(page);   // 사본이 설 때까지(고정 대기 0) · 안 서면 아래 [전제] 가 잡음
  const s1 = await pos(page, ids.P); const was = new Set(s0.map((x) => x.id));
  const fresh = s1.filter((x) => !was.has(x.id));
  const src = [X, Y].map((i) => s0.find((x) => x.id === i).at);
  const where = await page.evaluate(([was]) => [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame]), #canvas .asset-block')].filter((e) => e.classList.contains('selected') && !was.includes(e.id)).map((e) => ({ id: e.id, par: e.parentElement?.id || e.parentElement?.className.split(' ')[0] })), [s0.map((x) => x.id)]);
  console.log('[where]', JSON.stringify(where));
  return { src, fresh: fresh.map((x) => x.at), kinds: fresh.map((x) => x.k) };
}
const shift = (src, d) => src.map(([l, t]) => [l + d, t + d]);
test('F1 [지킴] 프레임 둘 복사·붙이기 = 묶음 +20 · 서로 자리 그대로', async ({ page }) => {
  const ids = await scene(page); const r = await run(page, ids, ids.A, ids.B);
  console.log('[F1]', JSON.stringify(r));
  expect(r.fresh.length, '[전제] 사본 둘(같은 부모 직계)').toBe(2);
  expect(r.fresh, 'F1 ★프레임 묶음 = +20').toEqual(shift(r.src, 20));
});
test('M1 프레임 하나 + 에셋 하나 = 묶음 통째 +20', async ({ page }) => {
  const ids = await scene(page); const r = await run(page, ids, ids.A, ids.K1);
  console.log('[M1]', JSON.stringify(r));
  expect(r.fresh.length, 'M1 ★사본 둘이 원본과 같은 부모(자유 프레임 P) 안에 섬').toBe(2);
  expect(r.fresh, 'M1 ★프레임 낀 묶음 = 통째 +20').toEqual(shift(r.src, 20));
});
test('B1 에셋 둘(프레임 0) = 원 자리 +0', async ({ page }) => {
  const ids = await scene(page); const r = await run(page, ids, ids.K1, ids.K2);
  console.log('[B1]', JSON.stringify(r));
  expect(r.fresh.length, '[전제] 사본 둘(같은 부모 직계)').toBe(2);
  expect(r.fresh, 'B1 ★블럭만 묶음 = 원 자리 +0').toEqual(shift(r.src, 0));
});
