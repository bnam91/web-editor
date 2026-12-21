/* sticker-ial-drag-history-319-f4 — #319 지킴: 떠 있는(IAL) sticker 를 끌어 놓으면 이력 한 칸 · ⌘Z 한 번 = 끌기 전 자리(f4 · 지디 배정 · 탑 261215 · 앱 0)
 *   옛 «두 칸 · ⌘Z 뒤 142,78» 실측(탐침 probe-f4-v3-hist · ffb3db993·34cb3e99d)과 이 파일 첫 판 K1·K2 빨은 시험 준비 탓이었다(아래 «준비» · d0e632caa) — 지금은 고침 없는 판에서도 초 = 지킴 시험.
 * 칸 — 블럭 하나를 섹션 직속 IAL(300,60 · 이력 한 칸)로 두고 «테두리 안쪽 4px»를 잡아(속 글 span 이 잡지 않게) 끌어 놓는다:
 *   K1 sticker → 섹션 안에 놓기 = 이력 +1 만 · ⌘Z 한 번 = 300,60         ← 지킴(초) · 시험 준비 탓 빨이었음(옛 준비: 2칸 · 512,256 · ⌘Z 뒤 142,78)
 *   K2 sticker → 섹션 밖 바닥에 놓기 = 이력 +1 만 · ⌘Z 한 번 = 300,60     ← 지킴(초) · 시험 준비 탓 빨이었음(옛 준비: 2칸 · -62,146 · ⌘Z 뒤 142,78)
 *   (K3 frame 섹션 안 → frame-ial-in-section-native-drag-319b-f4.dom.spec.js 로 옮김 · 지디 판 261215)
 *   K4 [대조] frame 같은 끌기(바닥) = +1 · ⌘Z = 300,60                     ← 지금 초(×3)
 *   K5b (#317 원문 꼴 · 미카사 QA-T5-09-711c61c4e ④b · f4 앞 탐침 그대로) IAL 에셋 «오른 끝 안쪽 10px · 가운데 높이» 잡아 섹션 왼끝 +12 · 20px 아래로 끌기(커서 섹션 안) = +1 · ⌘Z 한 번 = 300,60  ← 지킴(지금 판 초 · 274 까지만 움직임)
 *   K5 (#317) IAL 에셋을 섹션 안에서 끌어 섹션 왼 테두리에 걸치게 놓기(커서는 섹션 안 · 블럭 왼끝 < 섹션 왼끝 < 오른끝) = +1 · ⌘Z 한 번 = 300,60
 * 준비(s0pos 원인 · 탑 261215): sticker 는 넣은 뒤 rAF 로 글 편집에 들어간다 → 그 편집이 들어갔다(contenteditable) Esc 로 나온 뒤에 IAL 이력 칸을 찍는다.
 *   이 준비 전에는 꼭대기 칸이 편집 전 꼴이라 끌기 시작 표본이 칸 하나를 더 쌓아 K1·K2 «2칸» 빨이 시험 탓으로 났다(고침 뺀 75c904b83 에서도 이 준비면 K1·K2 초).
 *   양성대조: sticker-select.js onUp 에 둘째 pushHistory 를 넣은 변이 → K1·K2 빨(«이력 3 칸»).
 * 잼: 자리 = sticker 는 data-x/y(진실 · 지디 판 261215 — 놓을 때도 읽을 때도) · frame·에셋은 style.left/top. 이력 = window.getHistoryTip().pos. 놓은 뒤 «이력이 멎음»(연속 rAF 여섯 번 seq·len 그대로)까지 기다린 뒤 센다 — 늦게 오는 둘째 칸을 놓치지 않게.
 *   바닥 점 = 줌 가라앉음 뒤 «끌던 블럭·손잡이 뺀 첫 요소 = #canvas-wrap» 인 점(T5-09 와 같은 뜻) · 놓기 직전 다시 잰다(아니면 FLOOR-MOVED).
 *   섹션 안 점 = 그 첫 요소가 #sM 안. 끌기가 블럭을 안 옮겼으면 «NOT-MOVED» 로 멈춘다(잡기 실패를 빨로 세지 않는다).
 * 안 잰 것: 흐름(IAL 아님) sticker · ⇧⌘Z · 여럿 같이 끌기 · 실앱(일렉트론).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

const STEPS = 20;
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const START = { left: 300, top: 60 };

async function scene(page, kind) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(([kind, START, PX]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sM" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sM-in"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="gap-block" data-type="gap" id="gTall" style="height:500px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sM'));
    window.selectBlock?.(document.getElementById('gTall'));
    const before = new Set(document.querySelectorAll('#canvas *'));
    if (kind === 'sticker') window.addStickerBlock({ shape: 'text' }); else if (kind === 'asset') window.addAssetBlock(); else window.addFrameBlock();
    const blk = [...document.querySelectorAll('#canvas *')].find(e => !before.has(e) && e.id && !e.classList.contains('row'));
    if (kind === 'asset') { window.setAssetImageFromSrc(blk, PX); blk.style.width = '240px'; blk.style.height = '200px'; }   // 1px 그림 = 큰 틀(924×780)로 섹션 밖까지 → T5-09 와 같은 240×200
    blk.dataset.k319pre = '1';
  }, [kind, START, PX]);
  /* sticker 는 넣은 뒤 rAF 로 글 편집에 들어간다(sticker-block.js → _enterStickerEdit · contenteditable · style 재직렬화).
     IAL 이력 칸은 그 편집이 «들어갔다 나온» 뒤에 찍는다 — 아니면 꼭대기 칸이 옛 꼴이라 끌기 시작 표본이 새 칸을 하나 더 쌓는다(s0pos 261215 · history.js T-131 꼴). */
  if (kind === 'sticker') {
    await page.waitForFunction(() => !!document.querySelector('[data-k319pre="1"] .sticker-text')?.isContentEditable, null, { timeout: 3000 });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[data-k319pre="1"] .sticker-text')?.isContentEditable && !document.activeElement?.closest?.('[data-k319pre="1"]'), null, { timeout: 3000 });
    await page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  }
  await page.evaluate(([START]) => {
    const blk = document.querySelector('[data-k319pre="1"]');
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(blk));
    const p = window.OverlayFloat.posElOf(blk);
    if (p.classList.contains('sticker-block')) { p.dataset.x = String(START.left); p.dataset.y = String(START.top); window.renderStickerBlock(p); }   // sticker 자리의 진실 = data-x/y(sticker-select.js 끌기·sticker-block.js 그리기 · 지디 판 261215) — style 만 쓰지 않는다
    else { p.style.left = START.left + 'px'; p.style.top = START.top + 'px'; p.dataset.offsetX = String(START.left); p.dataset.offsetY = String(START.top); }
    p.dataset.k319 = '1';
    window.deselectAll?.(); window.pushHistory?.('Ignore Auto Layout 켬');
  }, [START]);
  await waitZoomSettled(page, 100);
  await expect.poll(() => look(page), { message: `[전제] ${kind} = 섹션 직속 떠 있는 블럭 300,60` }).toMatchObject({ parent: 'sM', left: START.left, top: START.top, float: 'true' });
  return errs;
}
/* 자리 = sticker 는 data-x/y(진실) · 그 밖은 style.left/top */
const look = (page) => page.evaluate(() => { const b = document.querySelector('[data-k319="1"]'); const t = window.getHistoryTip?.(); const stk = !!b?.classList.contains('sticker-block');
  return { parent: b?.parentElement?.id || null, w: b ? b.offsetWidth : null, left: b ? parseFloat(stk ? b.dataset.x : b.style.left) : null, top: b ? parseFloat(stk ? b.dataset.y : b.style.top) : null, float: b?.dataset.overlayBlock || null, pos: t?.pos ?? null }; });
/* 이력 멎음 — 연속 rAF 여섯 번 seq·len 이 그대로(늦게 오는 칸까지) */
const histQuiet = (page) => page.waitForFunction(() => { const t = window.getHistoryTip?.(); const k = t ? t.seq + '/' + t.len : 'n';
  if (window.__k319 !== k) { window.__k319 = k; window.__k319n = 0; return false; } return ++window.__k319n >= 6; }, null, { polling: 'raf', timeout: 5000 });
const firstUnder = (page, pt) => page.evaluate(([x, y]) => { const e = document.elementsFromPoint(x, y).find((el) => !el.closest('[data-k319="1"]') && !el.closest('#ss-handles-overlay'));
  return e ? { id: e.id ? '#' + e.id : e.tagName + '.' + String(e.className).slice(0, 30), inSec: !!e.closest('#sM') } : null; }, pt);

async function points(page, where) {
  await waitZoomSettled(page, 100);
  const B = await waitStableRect(page, '[data-k319="1"]', { center: true });   // #39 누름 자리 = waitStableRect(center)
  return page.evaluate(([where, B]) => {
    const b = { ...B, right: B.left + B.width }, w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById('sM').getBoundingClientRect();
    const under = (x, y) => document.elementsFromPoint(x, y).find((el) => !el.closest('[data-k319="1"]') && !el.closest('#ss-handles-overlay'));
    let from = [b.left + 4, b.top + 4];   // 테두리 안쪽 4px — 속 글(span)이 잡지 않게
    let to = null;
    if (where === 'edgeb') {   // K5b — 앞 탐침 꼴 그대로(잡은 자리·방향·거리): 오른 끝 안쪽 10px · 가운데 높이 → 섹션 왼끝 +12 · 20px 아래
      from = [b.right - 10, b.top + b.height / 2];
      const t = [Math.round(s.left + 12), Math.round(b.top + b.height / 2 + 20)];
      to = under(t[0], t[1])?.closest('#sM') ? t : null;
    } else if (where === 'edge') {   // K5 — 가운데를 잡아 블럭 왼끝이 섹션 왼 테두리 밖 30px 이 되게 놓는다(커서는 섹션 안)
      from = [b.left + b.width / 2, b.top + b.height / 2];   // 에셋 가운데(T5-09 와 같은 잡기 · 오른 끝 6px 잡기는 27px 만 움직였다)
      const t = [Math.round(from[0] + (s.left - 30) - b.left), Math.round(from[1] + 20)];   // 블럭 왼끝이 섹션 왼끝 30px 밖 · 커서는 섹션 안
      to = under(t[0], t[1])?.closest('#sM') ? t : null;
    } else
    if (where === 'floor') {
      const cx = (w.left + s.left) / 2, cy = s.top + 150, cand = [];
      for (let x = w.left + 4; x < s.left - 4; x += 8) for (let y = s.top; y < Math.min(s.bottom, w.bottom); y += 10) cand.push([Math.round(x), Math.round(y)]);
      cand.sort((a, c) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(c[0] - cx, c[1] - cy));
      to = cand.find(([x, y]) => under(x, y)?.id === 'canvas-wrap') || null;
    } else {
      const t = [Math.round(s.left + s.width * 0.6), Math.round(s.top + 260)];
      to = under(t[0], t[1])?.closest('#sM') ? t : null;
    }
    return { from, to, grab: document.elementFromPoint(from[0], from[1])?.closest('[data-k319="1"]') ? 'block' : 'out' };
  }, [where, B]);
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

for (const [id, kind, where, note] of [['K1', 'sticker', 'in', '지킴 · 시험 준비 탓 빨이었음'], ['K2', 'sticker', 'floor', '지킴 · 시험 준비 탓 빨이었음'], ['K4', 'frame', 'floor', '대조'], ['K5', 'asset', 'edge', '#317 지킴(가운데 잡기)'], ['K5b', 'asset', 'edgeb', '#317 지킴(원문 꼴 · 오른 끝 잡기)']]) {
  test(`${id} ${kind} IAL 끌어 ${where === 'floor' ? '섹션 밖 바닥' : where === 'edge' ? '섹션 테두리에 걸치게' : where === 'edgeb' ? '오른 끝 잡아 섹션 왼끝으로' : '섹션 안'}에 놓기 = 이력 +1 만 · ⌘Z 한 번 = 300,60 (${note})`, async ({ page }) => {
    const errs = await scene(page, kind);
    const h0 = (await look(page)).pos;
    await dragDrop(page, kind, where);
    const d = await look(page);
    if (where === 'edge') {   // 걸침 = 화면 rect 로 잰다(style.left 는 섹션 안쪽 기준이라 걸침을 못 말한다 · 앞 판 273)
      const st = await page.evaluate(() => { const b = document.querySelector('[data-k319="1"]').getBoundingClientRect(), s = document.getElementById('sM').getBoundingClientRect(); return { out: Math.round(s.left - b.left), inn: Math.round(b.right - s.left) }; });
      expect(st.out > 0 && st.inn > 0, `[전제] 놓은 블럭이 섹션 왼 테두리에 걸침(밖 ${st.out}px · 안 ${st.inn}px)`).toBe(true);
    }
    expect(d.pos - h0, `${kind} 끌어 놓기 한 번에 이력 ${d.pos - h0} 칸 쌓임(놓은 자리 ${d.left},${d.top}) — 한 칸이어야`).toBe(1);
    await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
    await page.keyboard.press('Meta+z');
    await expect.poll(() => look(page), { message: `${kind} ⌘Z 한 번 — 끌기 전 자리 300,60 · 같은 섹션` }).toMatchObject({ parent: 'sM', left: START.left, top: START.top });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
