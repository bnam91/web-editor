/* copy-sysclip-picked-text.dom.spec.js — 0.9.14 305 APP-COPY-SYSCLIP-WHOLE-SECTION-TEXT-01(미카사 30판 곁 · 지디 261130)
 * ⌘C 가 OS 평문으로 보내는 글 = 고른 것의 글만(Figma 꼴). 옛: 블럭을 고르면 섹션·부모 프레임에도 .selected 가 붙어 «맨 바깥»(섹션)의 글 전부가 갔다(앱 안 붙여넣기는 정상).
 * ⛔하네스 electronAPI 는 가짜(OS 클립보드 안 닿음) — 보내려던 글 window._internalClipboardText 를 읽는다(E148 과 같은 자).
 * C1 [양성] 떠 있는 글 X 캔버스 클릭 → ⌘C = X 글만 · C2 [양성] 흐름 K 안 글 KT 레이어 줄 고름 → ⌘C = KT 글만 · C3 X 레이어 줄 → ⌘C
 * C4 메뉴 길(네이티브 copy 사건만) = X 글만 · C5 X + KT(레이어 줄 ⌘) = 둘의 글만 · C6 [지킴] 섹션만 고름 = 섹션 글 전부(옛 그대로) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); sec.id = 'sA'; window.applyZoom?.(60);
    const FR = '.frame-block:not([data-text-frame])';
    const frame = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll(FR)); window.addFrameBlock(); return [...sec.querySelectorAll(FR)].find((x) => !b.has(x)); };
    const put = (host, w, at) => { if (host === sec) return w; host.appendChild(w); if (host.dataset.freeLayout === 'true') { w.style.position = 'absolute'; w.style.left = at[0] + 'px'; w.style.top = at[1] + 'px'; w.dataset.offsetX = at[0]; w.dataset.offsetY = at[1]; } else { w.style.position = ''; w.style.left = ''; w.style.top = ''; } return w; };
    const text = (host, label, at = [40, 40]) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock(); const k = [...sec.querySelectorAll('.text-block')].find((q) => !b.has(q)); k.querySelector('[contenteditable]').textContent = label; return put(host, k.closest('.frame-block[data-text-frame]') || k, at); };
    const X = text(sec, '떠 있는 글'); X.id = 'XW'; window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(X) || X);
    const F = frame(); F.id = 'F'; F.style.width = '700px'; F.style.height = '400px';
    window.deselectAll(); window.selectSection(sec); const bS = new Set(document.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const fs = [...document.querySelectorAll('.shape-block')].find((q) => !bS.has(q)); fs.id = 'FS'; let fw = fs; while (fw.parentElement && !fw.parentElement.matches('.section-inner')) fw = fw.parentElement; put(F, fw, [300, 120]);
    const K = frame(); K.id = 'K'; delete K.dataset.freeLayout; delete K.dataset.height; K.style.height = ''; K.style.minHeight = '200px'; K.style.width = '700px';
    const KT = text(K, '흐름 안 글'); KT.id = 'KT';
    window._activeFrame = null; window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, 60);
  return errs;
}
const clip = (page) => page.evaluate(() => window._internalClipboardText ?? null);
const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
const at = (page, sel, dx = 10) => page.evaluate(([sel, dx]) => { const x = typeof sel === 'string' && sel.startsWith('#') ? document.querySelector(sel) : [...document.querySelectorAll('#canvas .text-block')].find((t) => t.textContent.includes(sel)); const t = x.matches('.text-block') ? x : x.querySelector('.text-block') || x; const r = t.getBoundingClientRect(); return [r.left + Math.min(dx, r.width / 2), r.top + r.height / 2]; }, [sel, dx]);
async function cmdC(page) { await page.keyboard.down('Meta'); await page.keyboard.press('c'); await page.keyboard.up('Meta'); await raf(page); }
async function rowClick(page, label, mod) {
  await page.evaluate((label) => { window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); document.querySelectorAll('[data-q]').forEach((e) => e.removeAttribute('data-q')); const x = [...document.querySelectorAll('#canvas .text-block')].find((t) => t.textContent.includes(label)); const w = x.closest('.frame-block[data-text-frame]'); const r = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-header')].find((q) => q._dragTarget === x || q._dragTarget === w); r.scrollIntoView({ block: 'center' }); r.setAttribute('data-q', '1'); }, label);
  const bb = await page.locator('[data-q="1"]').boundingBox();
  if (mod) await page.keyboard.down(mod); await page.mouse.click(bb.x + 30, bb.y + bb.height / 2); if (mod) await page.keyboard.up(mod); await raf(page);
}
const secPicked = (page) => page.evaluate(() => document.getElementById('sA').classList.contains('selected'));

test('C1 [양성] 떠 있는 글 X 캔버스 클릭 → ⌘C = X 글만', async ({ page }) => {
  const errs = await scene(page);
  const p = await at(page, '떠 있는 글'); await page.mouse.click(p[0], p[1]); await raf(page);
  expect(await secPicked(page), '[전제] 블럭 고르면 섹션도 .selected(옛 길의 방아쇠)').toBe(true);
  await cmdC(page);
  expect(lines(await clip(page)), '★OS 평문 = 고른 글만').toEqual(['떠 있는 글']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 [양성] 흐름 K 안 글 KT 레이어 줄 고름 → ⌘C = KT 글만(부모 K·섹션 글 안 섞임)', async ({ page }) => {
  const errs = await scene(page);
  await rowClick(page, '흐름 안 글');
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block.selected')].map((t) => t.textContent.trim())), '[전제] KT 골림').toEqual(['흐름 안 글']);
  await cmdC(page);
  expect(lines(await clip(page)), '★OS 평문 = KT 글만').toEqual(['흐름 안 글']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C3 X 레이어 줄 클릭 → ⌘C = X 글만', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.buildLayerPanel(); const x = [...document.querySelectorAll('#canvas .text-block')].find((t) => t.textContent.includes('떠 있는 글')); const w = x.closest('.frame-block[data-text-frame]'); const r = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-header')].find((q) => q._dragTarget === x || q._dragTarget === w); r.scrollIntoView({ block: 'center' }); r.setAttribute('data-q', '1'); });
  const bb = await page.locator('[data-q="1"]').boundingBox(); await page.mouse.click(bb.x + 30, bb.y + bb.height / 2); await raf(page);
  await cmdC(page);
  expect(lines(await clip(page))).toEqual(['떠 있는 글']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C4 메뉴 길(편집›복사 = 네이티브 copy 사건만) = X 글만', async ({ page }) => {
  const errs = await scene(page);
  const p = await at(page, '떠 있는 글'); await page.mouse.click(p[0], p[1]); await raf(page);
  await page.evaluate(() => document.dispatchEvent(new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() })));
  expect(lines(await clip(page))).toEqual(['떠 있는 글']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C5 X + KT(레이어 줄 ⌘) → ⌘C = 둘의 글만', async ({ page }) => {
  const errs = await scene(page);
  await rowClick(page, '떠 있는 글'); await rowClick(page, '흐름 안 글', 'Meta');
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block.selected')].length), '[전제] 둘 골림').toBe(2);
  await cmdC(page);
  expect(lines(await clip(page)).sort()).toEqual(['떠 있는 글', '흐름 안 글'].sort());
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C6 [지킴] 섹션만 고름 → ⌘C = 섹션 글 전부', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('sA')); }); await raf(page);
  await cmdC(page);
  const got = lines(await clip(page));
  for (const t of ['떠 있는 글', '흐름 안 글']) expect(got, `섹션 글에 «${t}»`).toContain(t);
  expect(errs, errs.join(' | ')).toEqual([]);
});
