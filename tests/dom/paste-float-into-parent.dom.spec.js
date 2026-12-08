/* paste-float-into-parent.dom.spec.js — 0.9.14 165 PASTE-WITH-CHILD-SELECTED-GOES-TO-SECTION-01(미카사 21판 · 지디 261130)
 * 떠 있는(IAL) 것을 오려/복사한 뒤 프레임 «안 자식»을 고른 채 붙여넣으면 = 그 자식의 부모 프레임 안(떠 있는 채). 옛: 들어간 프레임이 없으면 섹션으로.
 * (흐름 블럭 붙여넣기는 이미 고른 것의 프레임을 따른다 — frame-paste-target-c1 ㉠ · 1109t1C1)
 * P1 [양성] 자유 F 안 도형(더블클릭 고름) · 메뉴 오려두기→붙여넣기 = F 자식 · 떠 있음 · P2 [양성] 같은 것 ⌘X·⌘V
 * P3 [양성] 흐름 K 안 글(더블클릭) · 메뉴 붙여넣기 = K 자식 · 떠 있음 · P4 ⌘Z 한 번 = 붙인 것 사라짐
 * P5 [지킴] F 에 들어가(빈 곳 더블클릭) 아무것도 안 고름 → 붙여넣기 = F 자식(157 원문 길) · P6 [음성] 섹션만 고름 = 섹션 */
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
const floatX = (page) => page.evaluate(() => { const x = [...document.querySelectorAll('#canvas .text-block')].find((t) => t.textContent.includes('떠 있는 글')); if (!x) return null; const p = window.OverlayFloat.posElOf(x) || x; return { host: p.parentElement?.id || p.parentElement?.className.split(' ')[0], ov: p.dataset.overlayBlock ?? null }; });
async function grabX(page, cut, keys) {
  const b = await page.evaluate(() => { const x = [...document.querySelectorAll('#canvas .text-block')].find((t) => t.textContent.includes('떠 있는 글')); const r = x.getBoundingClientRect(); return [r.left + 10, r.top + r.height / 2]; });
  await page.mouse.click(b[0], b[1]); await raf(page);
  if (keys) { await page.keyboard.down('Meta'); await page.keyboard.press(cut ? 'x' : 'c'); await page.keyboard.up('Meta'); }
  else await page.evaluate((cut) => { document.activeElement?.blur?.(); window.getSelection()?.removeAllRanges(); document.dispatchEvent(new ClipboardEvent(cut ? 'cut' : 'copy', { bubbles: true, cancelable: true })); }, cut);
  if (cut) await page.waitForFunction(() => ![...document.querySelectorAll('#canvas .text-block')].some((t) => t.textContent.includes('떠 있는 글')), null, { timeout: 3000 }).catch(() => {});
  await raf(page);
}
async function dblChild(page, id) {
  await page.evaluate(() => window.deselectAll()); await raf(page);
  const b = await page.evaluate((id) => { const el = document.getElementById(id); const t = el.querySelector('.text-block, .shape-block') || el; const r = t.getBoundingClientRect(); return [r.left + Math.min(15, r.width / 2), r.top + r.height / 2]; }, id);
  await page.mouse.dblclick(b[0], b[1]); await raf(page);
}
async function paste(page, keys) {
  const n0 = await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].filter((t) => t.textContent.includes('떠 있는 글')).length);
  if (keys) { await page.keyboard.down('Meta'); await page.keyboard.press('v'); await page.keyboard.up('Meta'); }
  else await page.evaluate(() => { document.activeElement?.blur?.(); window.getSelection()?.removeAllRanges(); document.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true })); });
  await page.waitForFunction((n0) => [...document.querySelectorAll('#canvas .text-block')].filter((t) => t.textContent.includes('떠 있는 글')).length > n0, n0, { timeout: 3000 }).catch(() => {});
  await raf(page);
}

test('P1 [양성] 자유 F 안 도형 고른 채 · 메뉴 오려두기→붙여넣기 = F 자식 · 떠 있음', async ({ page }) => {
  const errs = await scene(page);
  await grabX(page, true, false);
  expect(await floatX(page), '[전제] 오려짐').toBe(null);
  await dblChild(page, 'FS');
  expect(await page.evaluate(() => document.getElementById('FS').classList.contains('selected')), '[전제] F 안 도형 골림').toBe(true);
  await paste(page, false);
  expect(await floatX(page), '★F 자식 · 떠 있음').toEqual({ host: 'F', ov: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P2 [양성] 같은 것 ⌘X · ⌘V', async ({ page }) => {
  const errs = await scene(page);
  await grabX(page, true, true);
  expect(await floatX(page), '[전제] 오려짐').toBe(null);
  await dblChild(page, 'FS');
  await paste(page, true);
  expect(await floatX(page), '★F 자식 · 떠 있음').toEqual({ host: 'F', ov: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P3 [양성] 흐름 K 안 글 고른 채 · 메뉴 복사→붙여넣기 = K 자식 · 떠 있음', async ({ page }) => {
  const errs = await scene(page);
  await grabX(page, false, false);
  await dblChild(page, 'KT');
  await paste(page, false);
  const all = await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].filter((t) => t.textContent.includes('떠 있는 글')).map((x) => { const p = window.OverlayFloat.posElOf(x) || x; return [p.parentElement?.id, p.dataset.overlayBlock ?? null]; }));
  expect(all.some(([h, o]) => h === 'K' && o === 'true'), `★K 자식 사본 · 떠 있음 ${JSON.stringify(all)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P4 ⌘Z 한 번 = 붙인 것 사라짐', async ({ page }) => {
  const errs = await scene(page);
  await grabX(page, true, false);
  await dblChild(page, 'FS');
  await paste(page, false);
  expect(await floatX(page), '[전제] F 자식').toEqual({ host: 'F', ov: 'true' });
  await page.evaluate(() => window.undo()); await raf(page);
  expect(await floatX(page), '★⌘Z 한 번 = 붙인 것 없음(오려낸 뒤 꼴)').toBe(null);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P5 [지킴] F 에 들어가(빈 곳 더블클릭) 아무것도 안 고름 → 붙여넣기 = F 자식', async ({ page }) => {
  const errs = await scene(page);
  await grabX(page, true, false);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  const b = await page.evaluate(() => { const r = document.getElementById('F').getBoundingClientRect(); return [r.left + r.width * 0.15, r.top + r.height * 0.85]; });
  await page.mouse.dblclick(b[0], b[1]); await raf(page);
  await paste(page, false);
  expect(await floatX(page), '★F 자식 · 떠 있음').toEqual({ host: 'F', ov: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P6 [음성] 섹션만 고름 → 붙여넣기 = 섹션', async ({ page }) => {
  const errs = await scene(page);
  await grabX(page, true, false);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('sA')); }); await raf(page);
  await paste(page, false);
  expect(await floatX(page), '★섹션 자식(옛 그대로)').toEqual({ host: 'sA', ov: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
