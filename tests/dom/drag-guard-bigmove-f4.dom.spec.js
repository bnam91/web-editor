/* drag-guard-bigmove-f4 — #317 공용 끌기 막기 지킴(지디 덧 · 탑 261215 · 앱 0 · 바탕 train 1dbe105b3 = s0pos 3dbfa4032 들인 판)
 *   «큰 한 번 움직임»: 섹션 직속 IAL 에셋(밑 흐름 gTall 위 · 300,60) 오른끝 94% 를 누른 뒤 mousemove «한 번»에 왼쪽 150px → 놓기.
 *   막기는 첫 실제 이동(arm)에서 capture dragstart 를 막는다 — 첫 이동이 크면 네이티브 dragstart 가 arm 보다 먼저 뜰 수 있는가를 잰다.
 * G1 한 번 150px 끌기 = ① 밑 gTall 네이티브로 안 옮겨짐(흐름 gA,gTall 그대로 · dragstart 가 왔다면 막힘 defaultPrevented)
 *                      ② 포인터 끌기 끝까지(에셋 left 300 → 150 ±2 · pointercancel 0) ③ 고른 채 ⌘Z 한 번 = 300,60 · 흐름 그대로
 * 잼: 사건 = document capture 탐침(dragstart 대상 · pointercancel) + window 버블 탐침(dragstart defaultPrevented) · 이력 멎음 뒤 셈 · 고정 대기 0.
 *   ★[전제](대성 리뷰 · 헛초 틈 막음): 끌기 중 «밑 gTall 에 네이티브 dragstart 가 ≥1 왔고 버블 탐침도 ≥1 보았다» — 안 오면 막기 유무를 못 재므로 [전제] 빨로 따로 드러낸다.
 *   양성대조: js/drag-history.js 무장 때 capture dragstart preventDefault(stop) 를 끈 사본 → G1 빨.
 * 안 잰 것: 줌 100 밖 · 위아래로 큰 한 번 · 실앱(일렉트론) 진짜 OS 끌기.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const BIG = 150;   // 한 번에 움직일 화면 px(줌 100 = 레이아웃 px)
const histQuiet = (page) => page.waitForFunction(() => { const t = window.getHistoryTip?.(); const k = t ? t.seq + '/' + t.len : 'n';
  if (window.__bm !== k) { window.__bm = k; window.__bmn = 0; return false; } return ++window.__bmn >= 6; }, null, { polling: 'raf', timeout: 5000 });

test('G1 IAL 에셋 걸침 장면 · mousemove 한 번에 150px = 밑 gTall 안 옮겨짐 · 에셋 끝까지 · ⌘Z 한 번 = 전 자리', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((PX) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sM" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sM-in"><div class="gap-block" data-type="gap" id="gA" style="height:40px"></div><div class="gap-block" data-type="gap" id="gTall" style="height:500px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sM')); window.selectBlock?.(document.getElementById('gTall'));
    const before = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !before.has(e)); window.setAssetImageFromSrc(ab, PX); ab.style.width = '240px'; ab.style.height = '200px';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(ab)); const p = window.OverlayFloat.posElOf(ab);
    p.style.left = '300px'; p.style.top = '60px'; p.dataset.offsetX = '300'; p.dataset.offsetY = '60'; p.dataset.dg = 'asset';
    window.deselectAll?.(); window.pushHistory?.('Ignore Auto Layout 켬');
  }, PX);
  await waitZoomSettled(page, 100);
  await histQuiet(page);
  const flow = () => page.evaluate(() => [...document.getElementById('sM-in').children].filter((e) => !e.dataset.dg).map((e) => e.id || e.className.split(' ')[0]).join(','));
  const at = () => page.evaluate(() => { const b = document.querySelector('[data-dg="asset"]'); return { parent: b.parentElement.id, left: parseFloat(b.style.left), top: parseFloat(b.style.top) }; });
  const f0 = await flow(), a0 = await at();
  expect(a0, '[전제] 에셋 = 섹션 직속 300,60').toEqual({ parent: 'sM', left: 300, top: 60 });
  await page.evaluate(() => { window.__bmev = []; window.__bmprev = [];
    for (const t of ['dragstart', 'pointercancel']) document.addEventListener(t, (e) => window.__bmev.push(t + ':' + (e.target.id || String(e.target.className).split(' ')[0])), true);
    window.addEventListener('dragstart', (e) => window.__bmprev.push(e.defaultPrevented), false); });
  const p = await page.evaluate(() => { const b = document.querySelector('[data-dg="asset"]'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width * 0.94, r.top + r.height / 2]; });
  await waitZoomSettled(page, 100);
  expect(await page.evaluate(([x, y]) => { const e = document.elementsFromPoint(x, y); return { top: !!e[0]?.closest('[data-dg="asset"]'), overGap: e.some((x) => x.id === 'gTall') }; }, p), '[전제] 누를 점 = 에셋 · 그 밑 gTall').toEqual({ top: true, overGap: true });
  await page.mouse.click(p[0], p[1]);
  await page.waitForFunction(() => document.querySelector('[data-dg="asset"]')?.classList.contains('selected'));
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  await page.mouse.move(p[0] - BIG, p[1]);   // ★한 번에 150px
  await page.mouse.up();
  await histQuiet(page);
  const f1 = await flow(), a1 = await at(), ev = await page.evaluate(() => window.__bmev), prev = await page.evaluate(() => window.__bmprev);
  expect({ gapDragstart: ev.includes('dragstart:gTall'), seen: prev.length >= 1 }, `[전제] 끌기 중 밑 gTall 에 네이티브 dragstart 가 옴 · 버블 탐침이 봄(사건 ${ev.join(' ') || '0'} · 막힘 ${JSON.stringify(prev)}) — 안 오면 이 판은 막기를 못 잰다`).toEqual({ gapDragstart: true, seen: true });
  expect({ flow: f1, gapDragBlocked: prev.every(Boolean), cancel: ev.filter((e) => e.startsWith('pointercancel')).length }, `큰 한 번 움직임 — 밑 gTall 네이티브 끌기 안 막힘(흐름 ${f0} → ${f1} · 사건 ${ev.join(' ')} · 막힘 ${JSON.stringify(prev)})`).toEqual({ flow: f0, gapDragBlocked: true, cancel: 0 });
  expect(Math.abs(a1.left - (a0.left - BIG)) <= 2 && a1.top === a0.top, `큰 한 번 움직임 — 에셋이 끝까지 안 감(left ${a0.left} → ${a1.left} · 기대 ${a0.left - BIG})`).toBe(true);
  await page.keyboard.press('Meta+z');   // 고른 채(사람처럼)
  await histQuiet(page);
  expect({ asset: await at(), flow: await flow() }, '큰 한 번 움직임 뒤 ⌘Z 한 번 — 전 자리·전 흐름 아님').toEqual({ asset: a0, flow: f0 });
  expect(errs, errs.join('\n')).toEqual([]);
});
