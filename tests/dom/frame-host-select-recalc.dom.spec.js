/* frame-host-select-recalc — 큰 그리드 호스트를 캔버스 클릭으로 고를 때 «호스트 통째 스타일 재계산»은 한 번(지디 261125 GO · 태양 trace)
 * 관찰(인텔 · S8 = 8×8·칸당 글 10 · 호스트 자손 ≈2000): 누름→다음 프레임 173~181ms 중 요소 3000 넘는 강제 UpdateLayoutTree 세 번
 *   ① pointerdown(_pickFrameOnPress) 섹션·호스트 selected 쓰기 → highlightBlock(layer-panel.js 레이어 높이 맞춤) 읽기
 *   ② click 의 deselectAll 가 방금 고른 selected 를 벗기고 → 같은 deselectAll 끝 showPageProperties(_cssTokenHex getComputedStyle) 읽기
 *   ③ click 이 같은 selected 를 다시 쓰고 → highlightBlock 읽기 = ①과 같은 값 재쓰기
 * 자 = CDP trace 의 UpdateLayoutTree(elementCount > 1000) 수 · 한 번의 실제 마우스 클릭(누름~다음 두 프레임)
 *   문턱 여유(지디 리뷰 261125): 세는 것은 시간이 아니라 «요소 수»라 맥·부하에 덜 흔들린다 — 통째 재계산 = 3293~3388(S8 장면이 정함) ·
 *   작은 것 = 159·468(패널·레이어 줄) ⇒ 1000 은 두 무리 사이 넉넉한 틈. 흔들림이 나면(장면 크기·렌더러 판 바뀜) 먼저 [H] 줄의 요소 수 목록을 보라.
 *   H1 그 수 ≤ 1(지금 3 = 빨강)
 *   H2 [지킴] 고른 뒤 상태 = 호스트·그 섹션만 .selected · _activeFrame = 호스트 · 프레임 패널 · 레이어 줄 active — 옛 길과 같음 */
const { test, expect } = require('@playwright/test');
const SC = require('../measure/frame-grid-perf/_scene.js');
const { waitStableRect } = require('./_root-harness.js');
// 누름 자리 = 늦은 배치가 멈춘 뒤 · 다시 가운데로 · 다시 멈춘 사각형(rect 만 다시 잡으면 가운데가 화면 밖일 수 있다 — ce7e28fe3)
async function settledRect(page, id) { await waitStableRect(page, '#' + id); await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id); return waitStableRect(page, '#' + id); }
/* 12248 ⓐ 판정 ②(대성 261203): 칸 안 클릭 = 칸 고름이 된 뒤 «호스트 고르기» 자리 = 칸 사이 틈(첫 줄 칸 1·2 사이 colGap 16 가운데) — 시험 뜻(호스트 고름 재계산)은 그대로 · 기대를 칸으로 바꾸지 않음 */
/* 지디 판정 261204 «흔들림으로 덮지 않음» 따라 G1 ×20 = 8 실패(927e6f547 · 033561ce2 같음): 글 편집 중엔 settledRect 의 scrollIntoView 뒤 캔버스가 편집 글 쪽으로 되돌아감
   (실패 때 호스트 top −1601 · 편집 켜짐) — 옛 gapPt 는 두 프레임 «뒤»에 재서 되돌아간 자리를 잡았다 ⇒ 호스트가 화면 안 + 같은 점이 두 프레임 이어질 때까지 매 프레임 재고(밖이면 다시 가운데로) 그 점을 바로 누른다 · 고정 대기 0 */
async function gapPt(page, id) {
  await settledRect(page, id);
  const h = await page.waitForFunction((id) => {
    const host = document.getElementById(id), b = host.getBoundingClientRect();
    if (b.top < 0 || b.bottom > innerHeight) { host.scrollIntoView({ block: 'center' }); window.__gp = null; return false; }
    const a = host.children[0].getBoundingClientRect(), c = host.children[1].getBoundingClientRect();
    const p = { x: (a.right + c.left) / 2, y: a.top + a.height / 2, id }, k = JSON.stringify(p);
    const same = window.__gp === k; window.__gp = k; return same && p;
  }, id, { polling: 'raf' });
  return h.jsonValue();
}
const hitHost = async (page, p) => { const r = await page.evaluate(({ x, y, id }) => { const e = document.elementFromPoint(x, y), h = document.getElementById(id);
  if (e === h) return { ok: true };
  const R = (el) => { const b = el?.getBoundingClientRect(); return b ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null; };
  return { ok: false, at: e ? `${e.id || '-'}.${String(e.className).split(' ').slice(0, 3).join('.')}` : null, host: R(h), k0: R(h.children[0]), k1: R(h.children[1]),
    sc: document.getElementById('canvas-wrap')?.scrollTop, anim: document.getAnimations().map((a) => `${a.constructor.name}:${a.transitionProperty || a.animationName || ''}@${a.effect?.target?.id || a.effect?.target?.className || ''}`).slice(0, 5),
    edit: !!document.querySelector('#canvas .editing') }; }, p);
  if (!r.ok) console.log('DBG hitHost', JSON.stringify({ p, ...r }));
  return r.ok; };

test('H1 큰 호스트 캔버스 클릭 고르기 = 요소 1000 넘는 강제 재계산 ≤1 · H2 [지킴] 고른 뒤 상태', async ({ page }) => {
  const errs = await SC.boot(page);
  await SC.build(page, SC.SCENES.find((x) => x.key === 'S8'), 'new');
  const box = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'); h.scrollIntoView({ block: 'center' }); window.deselectAll();
    window.addEventListener('pointerdown', () => performance.mark('hs-down'), true); const b = h.getBoundingClientRect(); return { id: h.id, x: b.left + 2, y: b.top + b.height / 2 }; });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { void document.body.offsetHeight; r(); }))));
  // 잡은 뒤 늦은 배치(첫 두 프레임 캔버스 폭 514→344·높이 14123→9450)로 호스트가 움직인다 — 지혜맥 앞 끌기 spec 뒤 x +72·가운데가 화면 밖(y −2402) → 과녁 #canvas-wrap
  //   ⇒ 멈출 때까지 기다린 뒤 다시 가운데로 · 다시 멈춘 자리에서 클릭 자리를 잡는다
  { const q = await settledRect(page, box.id); box.x = q.left + 2; box.y = q.cy; }
  const cdp = await page.context().newCDPSession(page); const ev = []; cdp.on('Tracing.dataCollected', (e) => ev.push(...e.value));
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing', transferMode: 'ReportEvents' });
  await page.mouse.click(box.x, box.y);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { performance.mark('hs-end'); r(); }))));
  await cdp.send('Tracing.end'); await done;
  const A = ev.find((e) => e.name === 'hs-down' && e.ph !== 'e')?.ts, B = ev.find((e) => e.name === 'hs-end' && e.ph !== 'e')?.ts;
  expect(A && B, '[전제] 누름·끝 표식이 trace 에 있다').toBeTruthy();
  const big = ev.filter((e) => e.name === 'UpdateLayoutTree' && e.ph === 'X' && e.ts >= A && e.ts <= B && (e.args?.elementCount || 0) > 1000).map((e) => e.args.elementCount);
  const st = await page.evaluate((id) => { const h = document.getElementById(id); const sec = h.closest('.section-block');
    return { sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).sort(), want: [h.id, sec.id].sort(), active: window._activeFrame === h, layerActive: !!h._layerItem?.classList.contains('active'),
      panel: !!document.querySelector('#panel-right [data-prop-for], #panel-right .prop-block-label') }; }, box.id);
  console.log('[H] big recalcs', JSON.stringify(big), JSON.stringify(st));
  expect(st.sel, '[지킴] H2 고른 뒤 .selected = 호스트·그 섹션 둘').toEqual(st.want);
  expect([st.active, st.layerActive], '[지킴] H2 _activeFrame = 호스트 · 레이어 줄 active').toEqual([true, true]);
  expect(big.length, `★H1 요소 1000 넘는 강제 재계산 ${big.length}번 ${JSON.stringify(big)}`).toBeLessThanOrEqual(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* G1 [데이터 · 지디 조건] 다른 글 블럭을 편집하는 중 큰 호스트 가장자리를 누르면 그 편집이 확정된다(.editing 풀림·contenteditable false·저장본에 새 글)
 *   확정은 pointerdown 의 _pickFrameOnPress → deselectAll 에서 일어난다 — click 의 두 번째 deselectAll 를 건너뛰어도 같아야 한다(고친 판도 초록) */
test('G1 [데이터] 다른 글 편집 중 호스트 가장자리 클릭 = 편집 확정·저장본에 새 글', async ({ page }) => {
  const errs = await SC.boot(page);
  await SC.build(page, SC.SCENES.find((x) => x.key === 'S3'), 'new');
  const ids = await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '편집할 글' }); const tb = [...sec.querySelectorAll('.text-block')].find((t) => /편집할 글/.test(t.textContent));
    const h = sec.querySelector('[data-layout="grid"]'); window.deselectAll(); tb.scrollIntoView({ block: 'center' }); return { tb: tb.id, host: h.id }; });
  const tbBox = await settledRect(page, ids.tb).then((q) => ({ x: q.cx, y: q.cy }));
  await page.mouse.dblclick(tbBox.x, tbBox.y);
  await page.waitForFunction((id) => document.getElementById(id).classList.contains('editing') || !!document.getElementById(id).querySelector('[contenteditable="true"]'), ids.tb);
  await page.keyboard.press('End'); await page.keyboard.type(' 추가됨');
  const typed = await page.evaluate((id) => document.getElementById(id).textContent, ids.tb);
  expect(typed, '[전제] 글자가 들어갔다').toContain('추가됨');
  const hb = await gapPt(page, ids.host);
  expect(await hitHost(page, hb), '[전제] 누를 자리 = 칸 사이 틈(호스트 제 자리)').toBe(true);
  const tip0 = await page.evaluate(() => window.getHistoryTip());
  await page.mouse.click(hb.x, hb.y);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const st = await page.evaluate(([tbId, hostId]) => { const tb = document.getElementById(tbId);
    return { hostSel: document.getElementById(hostId).classList.contains('selected'), editing: tb.classList.contains('editing'), ce: tb.querySelectorAll('[contenteditable="true"]').length, text: tb.textContent, saved: window.serializeProject().includes('추가됨') }; }, [ids.tb, ids.host]);
  const tip1 = await page.evaluate(() => window.getHistoryTip());
  console.log('[G1]', JSON.stringify(st), 'history', JSON.stringify({ tip0, tip1 }));
  /* 지디 리뷰 ①: 편집 확정 기록(pushHistory «텍스트 편집»)이 정확히 한 번 — 옛 판·새 판 같은 수(확정은 pointerdown 의 deselectAll 에서) */
  expect([tip1.pos - tip0.pos, tip1.action], '★클릭 한 번에 기록 하나 = «텍스트 편집»').toEqual([1, '텍스트 편집']);
  expect(st, '★편집 확정 + 호스트 고름 + 저장본에 새 글').toEqual({ hostSel: true, editing: false, ce: 0, text: st.text, saved: true });
  expect(st.text).toContain('추가됨');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* R1~R3 [지킴 · 지디 리뷰 ②] 거꾸로 가는 길 — 누름(_pickFrameOnPress) 뒤 click 전에 다른 상태가 생기면 click 은 옛 길(deselectAll) 그대로
 *   주입 자리 = mouseup(누름과 click 사이) · 자 = click 안 window.deselectAll 부른 수(그 누름 뒤부터 셈)
 *   R0 아무것도 안 생김 = 0(건너뜀 · H1 의 길) · R1 다른 블럭 .multi-selected = 1 · R2 .selected 셋(자유 프레임 안 꼴) = 1 · R3 다른 글 .editing = 1
 *   양성대조: _samePick 을 «표식만 보면 참»으로 느슨하게 하면 R1~R3 빨강 */
for (const [key, inject] of [['R0', 'none'], ['R1', 'multi'], ['R2', 'third'], ['R3', 'editing']]) {
  test(`${key} 누름 뒤 click 전 «${inject}» → click 의 deselectAll ${inject === 'none' ? '0' : '1'}번`, async ({ page }) => {
    const errs = await SC.boot(page);
    await SC.build(page, SC.SCENES.find((x) => x.key === 'S3'), 'new');
    const hb = await page.evaluate((inject) => { const sec = document.querySelector('#canvas .section-block'); const h = sec.querySelector('[data-layout="grid"]');
      const other = [...sec.querySelectorAll('.text-block')].find((t) => !h.contains(t)) || sec.querySelector('.text-block');
      window.deselectAll(); h.scrollIntoView({ block: 'center' });
      const orig = window.deselectAll; window.__dsCalls = 0; window.__armed = false;
      window.deselectAll = function (...a) { if (window.__armed) window.__dsCalls++; return orig.apply(this, a); };
      document.addEventListener('mouseup', () => { window.__armed = true;
        if (inject === 'multi') other.classList.add('multi-selected');
        if (inject === 'third') other.classList.add('selected');
        if (inject === 'editing') other.classList.add('editing'); }, { capture: true, once: true });
      return h.id; }, inject);
    /* 스크롤 뒤 두 프레임 + 강제 읽기로 자리를 굳힌 «뒤» 좌표를 잰다(첫 판은 굳기 전 좌표로 눌러 호스트를 못 맞힌 판이 섞였다) · 자리 = 칸 사이 틈(12248 ⓐ 판정 ②) */
    const pt = await gapPt(page, hb);
    expect(await hitHost(page, pt), '[전제] 누를 자리가 호스트(칸 사이 틈)').toBe(true);
    await page.mouse.click(pt.x, pt.y);
    const r = await page.evaluate((id) => ({ calls: window.__dsCalls, hostSel: document.getElementById(id).classList.contains('selected') }), pt.id);
    console.log(`[${key}]`, JSON.stringify(r));
    expect(r, `★${key} click 안 deselectAll 수 · 호스트 고름`).toEqual({ calls: inject === 'none' ? 0 : 1, hostSel: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
