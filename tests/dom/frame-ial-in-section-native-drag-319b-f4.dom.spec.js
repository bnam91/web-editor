/* frame-ial-in-section-native-drag-319b-f4 — #319b 떠 있는(IAL) frame 을 «섹션 안»에 끌어 놓으면 이력이 두 칸 쌓여 ⌘Z 한 번이 끌기 전 자리로 안 간다 · 빨 먼저(f4 · 지디 판 261215 · 앱 0)
 *   sticker-ial-drag-history-319-f4 의 K3 을 그대로 옮김(지디 판 — K3 떼기 · ⓑ 고침 때 train 에 같이 · 이 커밋 따로).
 *   K3 frame IAL(300,60 · 이력 한 칸 · 흐름 gap 위에 겹침) → «사람 손 꼴»(미카사 REPRO-319b 덧 · 진짜 마우스 ×6 재현 안 됨): 프레임 안쪽(왼위에서 24px 안 · 모서리 손잡이·테두리 4px 아님) 잡고
 *      오른 +30 · 아래 +20 화면px(여러 걸음 mousemove · 네이티브 dragstart 안 뜨는 길) 끌어 섹션 안 gap 위에 놓기
 *      = 겹친 gap(gTall)이 프레임에 안 들어감(섹션 흐름 그대로) · 이력 +1 만 · ⌘Z 한 번 = 300,60  ← 지킴(지디 판 261215 · 뜻 그대로 · 손 꼴만 고침)
 *      양성대조: 앱에 «놓을 때 gap 을 프레임에 넣기» 강제 변이(overlay-float.js · 되돌림) → K3 빨.
 *      옛 꼴(테두리 4px 잡기 · 섹션 0.6 폭·+260 으로 멀리) 은 75c904b83 ×3 빨(2칸 · 310,69 · ⌘Z 뒤 그대로) — 사람 손으론 안 나는 꼴(테두리 잡기가 다른 길을 탐 짐작)이라 뺌.
 * 잼: 자리 = style.left/top · 이력 = window.getHistoryTip().pos · 놓은 뒤 «이력이 멎음»(연속 rAF 여섯 번 seq·len 그대로)까지 기다린 뒤 센다.
 *   섹션 안 점 = «끌던 블럭·손잡이 뺀 첫 요소»가 #sM 안 · 놓기 직전 다시 잰다(아니면 IN-SECTION-MOVED) · 안 움직이면 NOT-MOVED 로 멈춘다.
 * 안 잰 것: 흐름(IAL 아님) frame · ⇧⌘Z · 실앱(일렉트론) · 사람 손 재현(미카사 몫).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const STEPS = 20;
const START = { left: 300, top: 60 };

async function scene(page, kind) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(([kind, START]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sM" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sM-in"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="gap-block" data-type="gap" id="gTall" style="height:500px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sM'));
    window.selectBlock?.(document.getElementById('gTall'));
    const before = new Set(document.querySelectorAll('#canvas *'));
    if (kind === 'sticker') window.addStickerBlock({ shape: 'text' }); else window.addFrameBlock();
    const blk = [...document.querySelectorAll('#canvas *')].find(e => !before.has(e) && e.id && !e.classList.contains('row'));
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(blk));
    const p = window.OverlayFloat.posElOf(blk);
    if (p.classList.contains('sticker-block')) { p.dataset.x = String(START.left); p.dataset.y = String(START.top); window.renderStickerBlock(p); }   // sticker 자리의 진실 = data-x/y(sticker-select.js 끌기·sticker-block.js 그리기 · 지디 판 261215) — style 만 쓰지 않는다
    else { p.style.left = START.left + 'px'; p.style.top = START.top + 'px'; p.dataset.offsetX = String(START.left); p.dataset.offsetY = String(START.top); }
    p.dataset.k319 = '1';
    window.deselectAll?.(); window.pushHistory?.('Ignore Auto Layout 켬');
  }, [kind, START]);
  await waitZoomSettled(page, 100);
  await expect.poll(() => look(page), { message: `[전제] ${kind} = 섹션 직속 떠 있는 블럭 300,60` }).toMatchObject({ parent: 'sM', left: START.left, top: START.top, float: 'true' });
  return errs;
}
/* 자리 = sticker 는 data-x/y(진실) · 그 밖은 style.left/top */
const look = (page) => page.evaluate(() => { const b = document.querySelector('[data-k319="1"]'); const t = window.getHistoryTip?.(); const stk = !!b?.classList.contains('sticker-block');
  return { parent: b?.parentElement?.id || null, left: b ? parseFloat(stk ? b.dataset.x : b.style.left) : null, top: b ? parseFloat(stk ? b.dataset.y : b.style.top) : null, float: b?.dataset.overlayBlock || null, pos: t?.pos ?? null }; });
/* 이력 멎음 — 연속 rAF 여섯 번 seq·len 이 그대로(늦게 오는 칸까지) */
const histQuiet = (page) => page.waitForFunction(() => { const t = window.getHistoryTip?.(); const k = t ? t.seq + '/' + t.len : 'n';
  if (window.__k319 !== k) { window.__k319 = k; window.__k319n = 0; return false; } return ++window.__k319n >= 6; }, null, { polling: 'raf', timeout: 5000 });
const firstUnder = (page, pt) => page.evaluate(([x, y]) => { const e = document.elementsFromPoint(x, y).find((el) => !el.closest('[data-k319="1"]') && !el.closest('#ss-handles-overlay'));
  return e ? { id: e.id ? '#' + e.id : e.tagName + '.' + String(e.className).slice(0, 30), inSec: !!e.closest('#sM') } : null; }, pt);

async function points(page, where) {
  await page.evaluate(() => document.querySelector('[data-k319="1"]').scrollIntoView({ block: 'center' }));
  await waitZoomSettled(page, 100);
  return page.evaluate((where) => {
    const b = document.querySelector('[data-k319="1"]').getBoundingClientRect(), w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById('sM').getBoundingClientRect();
    const under = (x, y) => document.elementsFromPoint(x, y).find((el) => !el.closest('[data-k319="1"]') && !el.closest('#ss-handles-overlay'));
    const from = where === 'in' ? [b.left + 24, b.top + 24] : [b.left + 4, b.top + 4];   // K3 = 사람 손 꼴(프레임 안쪽 24px · 모서리 손잡이·테두리 피함) · 그 밖 = 테두리 안쪽 4px
    let to = null;
    if (where === 'floor') {
      const cx = (w.left + s.left) / 2, cy = s.top + 150, cand = [];
      for (let x = w.left + 4; x < s.left - 4; x += 8) for (let y = s.top; y < Math.min(s.bottom, w.bottom); y += 10) cand.push([Math.round(x), Math.round(y)]);
      cand.sort((a, c) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(c[0] - cx, c[1] - cy));
      to = cand.find(([x, y]) => under(x, y)?.id === 'canvas-wrap') || null;
    } else {
      const t = [Math.round(from[0] + 30), Math.round(from[1] + 20)];   // 미카사 사람 손: 오른 +30 · 아래 +20 화면px(섹션 안)
      to = under(t[0], t[1])?.closest('#sM') ? t : null;
    }
    return { from, to, grab: document.elementFromPoint(from[0], from[1])?.closest('[data-k319="1"]') ? 'block' : 'out' };
  }, where);
}

async function dragDrop(page, kind, where) {
  const p = await points(page, where);
  if (!p.to) throw new Error(where === 'floor' ? 'FLOOR-NOT-FOUND — 섹션 왼쪽 띠에 #canvas-wrap 첫 요소 0' : 'IN-SECTION-NOT-FOUND — 놓을 점이 섹션 안 아님');
  expect(p.grab, `[전제] 테두리 4px 점이 ${kind} 블럭`).toBe('block');
  await page.mouse.click(p.from[0], p.from[1]);
  await page.waitForFunction(() => !!document.querySelector('[data-k319="1"].selected'));
  await page.mouse.move(p.from[0], p.from[1]); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) await page.mouse.move(p.from[0] + (p.to[0] - p.from[0]) * i / STEPS, p.from[1] + (p.to[1] - p.from[1]) * i / STEPS);
  const u = await firstUnder(page, p.to); const moved = (await look(page)).left !== START.left;
  if (where === 'floor' && u?.id !== '#canvas-wrap') { await page.mouse.up(); throw new Error(`FLOOR-MOVED — 놓기 직전 커서 밑 = ${u?.id}`); }
  if (where !== 'floor' && !u?.inSec) { await page.mouse.up(); throw new Error(`IN-SECTION-MOVED — 놓기 직전 커서 밑 = ${u?.id}`); }
  if (!moved) { await page.mouse.up(); throw new Error(`NOT-MOVED — ${kind} 가 끌기에 안 움직였다(잡기 실패 · 빨로 세지 않음)`); }
  await page.mouse.up();
  await histQuiet(page);
}

for (const [id, kind, where, note] of [['K3', 'frame', 'in', '지킴 · 사람 손 꼴']]) {
  test(`${id} ${kind} IAL 끌어 ${where === 'floor' ? '섹션 밖 바닥' : '섹션 안'}에 놓기 = 이력 +1 만 · ⌘Z 한 번 = 300,60 (${note})`, async ({ page }) => {
    const errs = await scene(page, kind);
    const h0 = (await look(page)).pos;
    await dragDrop(page, kind, where);
    const d = await look(page);
    if (kind === 'frame') expect(await page.evaluate(() => { const g = document.getElementById('gTall'); return { gapInFrame: !!g?.closest('[data-k319="1"]'), gapParent: g?.parentElement?.id || null }; }), '겹친 gap 이 프레임에 들어갔다(섹션 흐름에 남아야)').toEqual({ gapInFrame: false, gapParent: 'sM-in' });
    expect(d.pos - h0, `${kind} 끌어 놓기 한 번에 이력 ${d.pos - h0} 칸 쌓임(놓은 자리 ${d.left},${d.top}) — 한 칸이어야`).toBe(1);
    await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
    await page.keyboard.press('Meta+z');
    await expect.poll(() => look(page), { message: `${kind} ⌘Z 한 번 — 끌기 전 자리 300,60 · 같은 섹션` }).toMatchObject({ parent: 'sM', left: START.left, top: START.top });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
