/* ng-373-scratch-drop-nonasset-parent-frame-red.dom.spec.js — #373 NEWGRID-SCRATCH-DROP-ON-NONASSET-TO-PARENT-FRAME-01 빨 먼저(곁 #351 · 지디 판 · intel-탑-b-ov · 탑-b 261217 · 앱 0)
 *   바탕 = ngopen tp/0915-143-351-fix-i 머리 5590f8ee8(번들 hub-in/laneB-0915-143-351-fix-ngopen-261217.bundle · 머지되면 ng 로 갈음) · nm = tb-ov2 복제
 *   잣대(지디): 칸 위에 겹친 «에셋 아닌» 블럭(글·도형 등)이 맨 위일 때 스크래치 놓기 = 그 블럭의 부모 틀(그 블럭을 담은 frame/칸) 안으로 · 지금 = 섹션 몸으로 감
 *   장면 = ng-351b R3 꼴: 자유배치 프레임 G(높이 700) 안 1×2 새 그리드(절대 자리) · 빈 칸 B 가운데 위에 겹친 블럭 O(G 직속 · 절대 · z 5 · DOM 호스트 뒤)
 *   놓기 = 진짜 끌기: 스크래치 그림 하나(섹션 오른쪽 빈 데 · 차림만 앱 함수) → page.mouse down → 점(O 가운데)까지 move → up
 *     [전제] 놓기 전 점 맨 위(elementFromPoint) = G 또는 그 안(스크래치·패널 아님) · 점 = O 안 · 칸 B 안
 *   R1 O = 글 블럭 → 새 에셋 하나 · 그 부모 틀 = G(O 의 부모) · 섹션 몸 직속 0 · 칸 B 0
 *   R2 O = 도형 블럭 → 같은 기대
 *   R3 (샤샤 리뷰 덧 · intel-탑-b-245 · 탑-b 261219) G = 자유 배치 틀 · O = 글/도형 → 새 에셋 G 안 + ★놓은 점 자리(absolute · 가운데 = 놓은 점 ±4 화면 · 흐름 끝 append 아님 · block-drag _placeInFreeFrame 꼴)
 *   R4 (같은 덧) O = 사용자 틀(addFrameBlock) · 그 틀 빈 곳 가운데 놓기 = 새 에셋 그 틀 O 안(밖 G 로 안 감)
 *   K2 (샤샤 다시 · intel-탑-b-245) 겹친 «부품 틀» 빈 곳 놓기 — ① 새 그리드 호스트 거터(2열 · 사이 40 · 가운데 점) = ★가장 가까운 칸 · 같은 거리 = 앞(왼) 칸 00(지디 #406 (ㄱ) 261219 · 기대 갈음 · 옛 = 부모 G) ② 블럭 배경 틀(data-grid-bbg) 왼 패딩 자리(왼 끝 +12 · 칸 B 위 [전제] · 탑-b 판 (가)) = ★그 그리드 가장 가까운 칸 00(틀 자식 아님 · G 아님 · 지디 바로잡음 261219)
 *   K3 (샤샤 꼴 · intel-탑-b-245 · 탑-b 261219) 그리드 둘 겹침 · O 호스트 = B 그리드 호스트보다 DOM 앞 · z 5 · 점 = O 칸 00 빈 곳(B 칸 위) = 새 에셋 O 칸 00 안(호스트 직속 row 아님)
 *   K3b [지킴 · 44e897a43 초] 같은 장면 O = DOM 뒤(scene 기본) = 같은 기대
 *   K1 [대조] O = 에셋 → 그 에셋 교체(에셋 수 그대로 · 칸 B 0 · #351b R3 그대로)
 *   고정 대기 0(놓기 뒤 = expect.poll)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-373-scratch-drop-nonasset-parent-frame-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const PNG2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const pre = await page.evaluate(async ({ kind, PNG2 }) => { /* PNG2 = 인자로 넘김(장면 고침 · 옛 = ReferenceError) */
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const S = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 1, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)); const B = cells[1];
    const bf = new Set(c.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(S); window._activeFrame = null; window.addFrameBlock({ fullWidth: true });
    const G = [...c.querySelectorAll('.frame-block')].find((e) => !bf.has(e) && !e.closest('#' + id)); G.id = G.id || 'g373';
    G.dataset.freeLayout = 'true'; G.style.position = 'relative'; G.style.height = '700px';
    /* 장면 고침 2(#369 뒤 칸 B 29px · ng-351b R3 와 같은 꼴): 섹션 안 G·호스트 밖 블럭 걷음(머리 글 tb-h2 가 놓는 점을 덮음) */
    [...S.querySelector('.section-inner').children].filter((e) => e !== G && e !== h && /-block|^row/.test(e.className + ' ' + e.id) && !e.contains(G)).forEach((e) => e.remove());
    G.appendChild(h); h.style.position = 'absolute'; h.style.left = '0px'; h.style.top = '0px'; h.style.width = '600px';
    const sel = { text: '.text-block', shape: '.shape-block', asset: '.asset-block', frame: '.frame-block:not([data-text-frame])', gridhost: '.frame-block[data-layout="grid"]', bbg: '.frame-block[data-grid-bbg]' }[kind];
    const before = new Set(S.querySelectorAll(sel)); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    if (kind === 'text') window.addTextBlock('body', { content: '겹친 글' }); else if (kind === 'shape') window.addShapeBlock('rectangle'); else if (kind === 'frame') window.addFrameBlock();
    else if (kind === 'gridhost' || kind === 'bbg') { const h2 = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, rowGap: 16, cellPad: 8 })); h2.dataset.gridRows = JSON.stringify([{ s: '120px' }]); window.applyFrameGrid(h2); if (kind === 'bbg') window.frameGridBlockBg(h2); }
    else window.addAssetBlock?.();
    let O = [...S.querySelectorAll(sel)].find((e) => !before.has(e)); if (!O) return { missing: kind };
    /* 장면 고침 3: 도형 = 앱이 감싼 꼴이면 섹션 몸 직속 겉을 통째 G 로(속만 빼면 rebind 가 다시 감싸 호스트 앞에 섬) */
    if (kind === 'shape') while (O.parentElement && O.parentElement !== G && !O.parentElement.classList.contains('section-inner') && !O.parentElement.classList.contains('section-block')) O = O.parentElement;
    O.id = O.id || 'o373';
    G.appendChild(O); O.style.position = 'absolute'; O.style.zIndex = '5'; O.style.width = '200px'; O.style.height = '120px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    G.scrollIntoView({ block: 'center', behavior: 'instant' });
    const rb = B.getBoundingClientRect(), gr = G.getBoundingClientRect();
    O.style.left = Math.round(rb.left - gr.left + rb.width / 2 - 100) + 'px'; O.style.top = Math.round(rb.top - gr.top + rb.height / 2 - 60) + 'px';
    /* 장면 고침: 놓은 left/top 과 실제 자리가 어긋날 수 있음(#369 뒤 · ng-351b R3 와 같은 꼴) → 잰 뒤 칸 B 가운데로 두 번 옮김 */
    for (let i = 0; i < 2; i++) { const o = O.getBoundingClientRect(), b2 = B.getBoundingClientRect();
      O.style.left = Math.round(parseFloat(O.style.left) + (b2.left + b2.width / 2) - (o.left + o.width / 2)) + 'px';
      O.style.top = Math.round(parseFloat(O.style.top) + (b2.top + b2.height / 2) - (o.top + o.height / 2)) + 'px'; }
    /* 스크래치 그림 — 섹션 오른쪽 화면 안 빈 데(차림 = 앱 함수 · 놓기는 진짜 끌기) */
    const sc = document.getElementById('canvas-scaler'), z = window._getScale?.() || (window.currentZoom || 100) / 100, Q = sc.getBoundingClientRect(), SR = S.getBoundingClientRect();
    const n0 = document.querySelectorAll('.scratch-item').length;
    /* 장면 고침 8: 섹션 오른쪽 +40 이 오른쪽 패널 밑일 때 있음(진단 = 점 위 prop-icon-input) → 보이는 캔버스(canvas-wrap) 오른 끝 안으로 */
    const W = document.getElementById('canvas-wrap').getBoundingClientRect(), ixL = Math.min(SR.right + 40, W.right - 150);
    await window._scratchAddAndSave(PNG2, (ixL - Q.left) / z, (gr.top - Q.top) / z, 120);
    const it = [...document.querySelectorAll('.scratch-item')]; const item = it.length === n0 + 1 ? it[it.length - 1] : null;
    window.clearHistory?.(); window.pushHistory?.();
    /* 장면 고침 4: 스크래치 차림 뒤 자리 다시 맞춤(두 번) */
    for (let i = 0; i < 2; i++) { const o = O.getBoundingClientRect(), b2 = B.getBoundingClientRect();
      O.style.left = Math.round(parseFloat(O.style.left) + (b2.left + b2.width / 2) - (o.left + o.width / 2)) + 'px';
      O.style.top = Math.round(parseFloat(O.style.top) + (b2.top + b2.height / 2) - (o.top + o.height / 2)) + 'px'; }
    const r = O.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rb2 = B.getBoundingClientRect();
    const ir = item?.getBoundingClientRect(), ix = ir ? ir.left + ir.width / 2 : 0, iy = ir ? ir.top + ir.height / 2 : 0, ihit = item ? document.elementFromPoint(ix, iy) : null;
    const top = document.elementFromPoint(x, y);
    return { x, y, ix, iy, item: !!item, itemHit: !!(ihit && item.contains(ihit)), oid: O.id, gid: G.id, bid: B.id, sid: S.id,
      onB: x > rb2.left && x < rb2.right && y > rb2.top && y < rb2.bottom, after: !!(h.compareDocumentPosition(O) & Node.DOCUMENT_POSITION_FOLLOWING),
      topInG: !!(top && G.contains(top) || top === G), top: top ? (top.id || String(top.className).split(' ')[0]) : null,
      oCls: String(O.className).split(' ')[0], oPar: O.parentElement?.id || String(O.parentElement?.className).split(' ')[0], oR: [r.left, r.top, r.width, r.height].map(Math.round), bR: [rb2.left, rb2.top, rb2.width, rb2.height].map(Math.round),
      n: document.querySelectorAll('#canvas .asset-block').length, src: O.querySelector('img')?.getAttribute('src') || null };
  }, { kind, PNG2 });
  expect(pre.missing, '[전제] 겹친 블럭 만들어짐').toBeUndefined();
  expect({ item: pre.item, onB: pre.onB, after: pre.after, topInG: pre.topInG },
    `[전제] 스크래치 그림 누를 수 있음 · 점 = 겹친 ${kind} 가운데 · 칸 B 위 · 호스트 뒤 · 점 맨 위 = G 안(${pre.top}) · O ${pre.oCls} 부모 ${pre.oPar} · O ${pre.oR} · B ${pre.bR}`).toEqual({ item: true, onB: true, after: true, topInG: true });
  await settle(page);
  /* 장면 고침 5(ng-351b R3 장면 고침 3 과 같은 까닭: settle 사이 그림이 움직여 놓는 점이 칸 B·O 밖) — settle 뒤 다시 칸 B 가운데로 맞추고 점을 그때 셈 · [전제] 다시 */
  const at = await page.evaluate(({ oid, bid, gid }) => { const O = document.getElementById(oid), B = document.getElementById(bid), G = document.getElementById(gid);
    for (let i = 0; i < 2; i++) { const o = O.getBoundingClientRect(), b2 = B.getBoundingClientRect();
      O.style.left = Math.round((parseFloat(O.style.left) || 0) + (b2.left + b2.width / 2) - (o.left + o.width / 2)) + 'px';
      O.style.top = Math.round((parseFloat(O.style.top) || 0) + (b2.top + b2.height / 2) - (o.top + o.height / 2)) + 'px'; }
    const r = O.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rb = B.getBoundingClientRect(), top = document.elementFromPoint(x, y);
    const it = [...document.querySelectorAll('.scratch-item')].pop(), ir = it?.getBoundingClientRect(), ix = ir ? ir.left + ir.width / 2 : 0, iy = ir ? ir.top + ir.height / 2 : 0, ih = it ? document.elementFromPoint(ix, iy) : null;
    return { x, y, ix, iy, ir: ir ? [ir.left, ir.top, ir.width, ir.height].map(Math.round) : null, ih: ih ? (String(ih.className).split(' ')[0] + '#' + ih.id) : null, vw: innerWidth, vh: innerHeight, itemHit: !!(ih && it.contains(ih)), onB: x > rb.left && x < rb.right && y > rb.top && y < rb.bottom, topInG: !!(top && G.contains(top)) }; }, pre);
  /* 장면 고침 7: 스크래치 그림 누름 [전제] = settle 뒤로 옮김(차림 바로 뒤엔 아직 안 그려진 때 있음 · K1 3번 중 1) */
  expect({ itemHit: at.itemHit, onB: at.onB, topInG: at.topInG }, `[전제] settle 뒤 스크래치 그림 누를 수 있음(그림 ${at.ir} · 점 위 ${at.ih} · 뷰 ${at.vw}×${at.vh}) · 놓는 점 = 칸 B 위 · 맨 위 = G 안`).toEqual({ itemHit: true, onB: true, topInG: true });
  return { errs, ...pre, x: at.x, y: at.y, ix: at.ix, iy: at.iy };
}
async function realDrop(page, s) {
  await page.mouse.move(s.ix, s.iy); await page.mouse.down();
  await page.mouse.move(s.ix - 10, s.iy + 6, { steps: 3 });
  await page.mouse.move(s.x, s.y, { steps: 20 }); await page.mouse.move(s.x, s.y + 1); await page.mouse.move(s.x, s.y);   /* 흔들기 = y 축만 · 놓는 점 = 정확히 그 점(옛 x+1 = 거터 가운데 1px 비낌 · ngopen 짚음 261219) */
  /* 장면 고침 6: 끌기 놓기는 «같은 타깃 위 머묾(아밍)» 뒤에만 커밋 — 빠른 끌기는 아밍 전 놓아 새 에셋 0(R1 3번 중 1 · 진단: 놓기 전 결정 = insert) → 가이드 뜰 때까지 기다린 뒤 놓음(고정 대기 0) */
  await expect.poll(() => page.evaluate(() => !!document.querySelector('.sp2c-insert-indicator, .sp2c-replace-target, .sp2c-section-target')), { message: '[전제] 놓기 전 가이드 뜸(아밍)', timeout: 5000 }).toBe(true);
  await page.mouse.up();
}
const newAssets = (page, s) => page.evaluate(({ gid, bid, sid, oid }) => {
  const all = [...document.querySelectorAll('#canvas .asset-block')].filter((e) => e.id !== oid);
  const fresh = all.filter((e) => !e.dataset.pre373);
  return fresh.map((e) => { const p = e.parentElement; const fr = e.parentElement?.closest('.frame-block');
    const r = e.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, abs: e.style.position === 'absolute', inB: !!e.closest('#' + bid), frame: fr ? (fr.id === gid ? 'G' : fr.dataset.gridCell === 'true' ? 'cell' : fr.id) : null, secBody: !!(p && p.classList.contains('section-inner')), sec: e.closest('.section-block')?.id === sid }; });
}, s);
const markPre = (page) => page.evaluate(() => document.querySelectorAll('#canvas .asset-block').forEach((e) => { e.dataset.pre373 = '1'; }));

for (const [tag, kind] of [['R1', 'text'], ['R2', 'shape']]) {
  test(`${tag} ★칸 B 위 겹친 ${kind === 'text' ? '글' : '도형'}(맨 위)에 스크래치 진짜 끌어 놓기 = 새 에셋 = 그 블럭 부모 틀(G) 안 · 섹션 몸 0`, async ({ page }) => {
    const s = await scene(page, kind);
    await markPre(page);
    await realDrop(page, s);
    await expect.poll(async () => (await newAssets(page, s)).length, { message: `[전제] 놓기 = 새 에셋 하나`, timeout: 5000 }).toBe(1);
    const got = (await newAssets(page, s))[0];
    expect({ frame: got.frame, secBody: got.secBody, inB: got.inB, sec: got.sec }, `${tag} 새 에셋 자리 ${JSON.stringify(got)}`).toEqual({ frame: 'G', secBody: false, inB: false, sec: true });
    expect(s.errs).toEqual([]);
  });
}
test('K1 [대조] 칸 B 위 겹친 에셋(맨 위)에 진짜 끌어 놓기 = 그 에셋 교체 · 에셋 수 그대로 · 칸 B 0', async ({ page }) => {
  const s = await scene(page, 'asset');
  await realDrop(page, s);
  await expect.poll(() => page.evaluate((oid) => document.getElementById(oid)?.querySelector('img')?.getAttribute('src') || null, s.oid), { message: 'K1 겹친 에셋 그림 바뀜', timeout: 5000 }).not.toBe(s.src);
  const post = await page.evaluate(({ bid }) => ({ n: document.querySelectorAll('#canvas .asset-block').length, inB: document.getElementById(bid).querySelectorAll('.asset-block').length }), s);
  expect(post, 'K1 에셋 수 그대로 · 칸 B 새 에셋 0').toEqual({ n: s.n, inB: 0 });
  expect(s.errs).toEqual([]);
});
/* 샤샤 리뷰 덧(intel-탑-b-245 · 탑-b 261219 · 바탕 ngopen 1e13a7131 · 둘 다 빨 기대) */
for (const kind of ['text', 'shape']) {
  test(`R3 ★자유 배치 틀 G 안 겹친 ${kind === 'text' ? '글' : '도형'} 위 놓기 = 새 에셋 G 안 + 놓은 점 자리(absolute · 가운데 = 놓은 점)`, async ({ page }) => {
    const s = await scene(page, kind);
    expect(await page.evaluate((gid) => document.getElementById(gid).dataset.freeLayout, s.gid), '[전제] G = 자유 배치').toBe('true');
    await markPre(page);
    await realDrop(page, s);
    await expect.poll(async () => (await newAssets(page, s)).length, { message: '[전제] 놓기 = 새 에셋 하나', timeout: 5000 }).toBe(1);
    const got = (await newAssets(page, s))[0];
    expect({ frame: got.frame, abs: got.abs, atPoint: Math.abs(got.cx - s.x) <= 4 && Math.abs(got.cy - s.y) <= 4 }, `R3 ${JSON.stringify({ got, x: s.x, y: s.y })}`).toEqual({ frame: 'G', abs: true, atPoint: true });
    expect(s.errs).toEqual([]);
  });
}
test('R4 ★겹친 사용자 틀 빈 곳 위 놓기 = 새 에셋 그 틀 안(밖 G 아님)', async ({ page }) => {
  const s = await scene(page, 'frame');
  await markPre(page);
  await realDrop(page, s);
  await expect.poll(async () => (await newAssets(page, s)).length, { message: '[전제] 놓기 = 새 에셋 하나', timeout: 5000 }).toBe(1);
  const got = (await newAssets(page, s))[0];
  expect({ frame: got.frame, inB: got.inB, secBody: got.secBody }, `R4 ${JSON.stringify(got)}`).toEqual({ frame: s.oid, inB: false, secBody: false });
  expect(s.errs).toEqual([]);
});
/* K2 [지킴] 겹친 부품 틀(새 그리드 호스트 거터 · 블럭 배경 틀 패딩) 빈 곳 놓기 = 그 틀 안 0 · 부모 G(샤샤 다시 · 24e0d0ff9 에서 빨 기대) */
for (const kind of ['gridhost', 'bbg']) {
  test(`K2 [지킴] 겹친 ${kind === 'gridhost' ? '새 그리드 호스트 거터' : '블럭 배경 틀 패딩'} 빈 곳 놓기 = 그 틀 안 0 · 부모 G`, async ({ page }) => {
    const s = await scene(page, kind);
    if (kind === 'bbg') {   // 놓는 점 = 감싼 틀 왼 패딩(호스트 밖) · 칸 B 위(#373 갈래 = 칸 위 겹친 블럭 · 탑-b 판 (가) 261219) · [전제] 다시
      const p = await page.evaluate(({ oid, gid, bid }) => { const O = document.getElementById(oid), G = document.getElementById(gid), B = document.getElementById(bid), h = O.querySelector(':scope > .frame-block[data-layout="grid"]');
        const r = O.getBoundingClientRect(), x = r.left + 12, y = r.top + r.height / 2, top = document.elementFromPoint(x, y), hr = h?.getBoundingClientRect(), rb = B.getBoundingClientRect();
        return { x, y, inPad: !!hr && x < hr.left, onB: x > rb.left && x < rb.right && y > rb.top && y < rb.bottom, topInG: !!top && (top === G || G.contains(top)) }; }, s);
      expect({ inPad: p.inPad, onB: p.onB, topInG: p.topInG }, `[전제] 점 = 블럭 배경 틀 왼 패딩(호스트 왼쪽) · 칸 B 안 · 맨 위 = G 안 (${JSON.stringify(p)})`).toEqual({ inPad: true, onB: true, topInG: true });
      s.x = p.x; s.y = p.y;
    } else {
      const g = await page.evaluate(({ oid, x, y }) => { const ks = [...document.getElementById(oid).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc), d = (k) => { const b = k.getBoundingClientRect(); return Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)); }; return { same: ks.length === 2 && Math.abs(d(ks[0]) - d(ks[1])) < 1, d0: d(ks[0]), d1: d(ks[1]), inCell: ks.some((k) => { const b = k.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }), n: ks.length }; }, s);
      expect({ inCell: g.inCell, n: g.n, same: g.same }, `[전제] 점 = 호스트 거터(칸 밖) · 왼·오른 칸 거리 같음 (${g.d0} / ${g.d1})`).toEqual({ inCell: false, n: 2, same: true });
    }
    await markPre(page);
    await realDrop(page, s);
    await expect.poll(async () => (await newAssets(page, s)).length, { message: '[전제] 놓기 = 새 에셋 하나', timeout: 5000 }).toBe(1);
    const got = (await newAssets(page, s))[0];
    const at = await page.evaluate((oid) => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre373), O = document.getElementById(oid), k = e?.parentElement?.closest('.frame-block');
      const H = O.matches('[data-layout="grid"]') ? O : O.querySelector(':scope > .frame-block[data-layout="grid"]');
      return { inO: !!e && O.contains(e), cell: k && k.dataset.gridCell === 'true' && k.parentElement === H ? `${k.dataset.gr}${k.dataset.gc}` : null }; }, s.oid);
    if (kind === 'gridhost') expect({ cell: at.cell, inB: got.inB }, `K2① 거터 = 가장 가까운 칸 · 같은 거리 = 앞(왼) 칸 00 (지디 #406 (ㄱ)) ${JSON.stringify({ got, at })}`).toEqual({ cell: '00', inB: false });
    else expect({ cell: at.cell, inB: got.inB }, `K2② 블럭 배경 틀 왼 패딩 = 그 그리드 가장 가까운 칸 00(틀 자식 아님 · G 아님 · 지디 바로잡음 261219) ${JSON.stringify({ got, at })}`).toEqual({ cell: '00', inB: false });
    expect(s.errs).toEqual([]);
  });
}
/* K3 그리드 둘 겹침 — 점 아래가 겹친 다른 그리드의 칸(빈 곳) = 그 칸 안 */
test('K3 ★겹친 다른 그리드 O(DOM 앞 · z 5) 칸 00 빈 곳 놓기 = 새 에셋 그 칸 안(샤샤 꼴)', async ({ page }) => {
  const s = await scene(page, 'gridhost');
  /* 샤샤 꼴(REVIEW-1e13a7131-샤샤): O 호스트를 B 그리드 호스트보다 DOM «앞»(insertBefore) · O z 5 · B 호스트 z auto → 칸 찾기(.pop = 문서 뒤)는 B 칸 · 맨 위(z)는 O */
  await page.evaluate(({ oid, bid }) => { const O = document.getElementById(oid), H = document.getElementById(bid).parentElement; H.parentElement.insertBefore(O, H); O.style.zIndex = '5'; H.style.zIndex = ''; }, s);
  await settle(page);
  const p = await page.evaluate(({ oid, gid, bid }) => { const O = document.getElementById(oid), G = document.getElementById(gid), B = document.getElementById(bid), k = [...O.children].filter((c) => window.isFrameGridCell(c)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0];
    const r = k.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y), rb = B.getBoundingClientRect();
    /* 맨 위(z) = frame-grid _pickAt 꼴로 잼(안 고른 틀 자식 = 누름 0 → frame-entered 잠깐 켜 자식 보이게) */
    G.classList.add('frame-entered'); O.classList.add('frame-entered'); const zt = document.elementFromPoint(x, y); G.classList.remove('frame-entered'); O.classList.remove('frame-entered');
    const ownO = !!zt && (zt === O || O.contains(zt)), before = !!(O.compareDocumentPosition(B.parentElement) & Node.DOCUMENT_POSITION_FOLLOWING);
    const zz = (e) => e ? `${e.id || String(e.className).split(' ')[0]}·z${getComputedStyle(e).zIndex}·${getComputedStyle(e).position}` : null;
    return { at: zz(top), zTop: zz(zt), atPar: zz(top?.parentElement), O: zz(O), H: zz(B.parentElement), x, y, ownO, before, empty: !k.querySelector('.text-block, .asset-block, .shape-block'), onB: x > rb.left && x < rb.right && y > rb.top && y < rb.bottom, topInG: !!top && (top === G || G.contains(top)) }; }, s);
  expect({ empty: p.empty, onB: p.onB, topInG: p.topInG, ownO: p.ownO, before: p.before }, `[전제] 점 = O 칸 00 빈 곳 · 칸 B 위 · 맨 위(z) = O · O = B 호스트보다 DOM 앞 (${JSON.stringify(p)})`).toEqual({ empty: true, onB: true, topInG: true, ownO: true, before: true });
  s.x = p.x; s.y = p.y;
  await markPre(page);
  await realDrop(page, s);
  await expect.poll(async () => (await newAssets(page, s)).length, { message: '[전제] 놓기 = 새 에셋 하나', timeout: 5000 }).toBe(1);
  const at = await page.evaluate((oid) => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre373), k = e?.parentElement?.closest('.frame-block');
    return { cell: k && k.dataset.gridCell === 'true' && k.parentElement?.id === oid ? `${k.dataset.gr}${k.dataset.gc}` : null, par: k?.id || null, hostRow: !!e && e.closest('.row')?.parentElement?.id === oid }; }, s.oid);
  expect({ cell: at.cell, hostRow: at.hostRow }, `K3 ${JSON.stringify(at)}`).toEqual({ cell: '00', hostRow: false });
  expect(s.errs).toEqual([]);
});
test('K3b [지킴] 겹친 다른 그리드(DOM 뒤) 칸 00 빈 곳 놓기 = 새 에셋 그 칸 안', async ({ page }) => {
  const s = await scene(page, 'gridhost');
  const p = await page.evaluate(({ oid, gid, bid }) => { const O = document.getElementById(oid), G = document.getElementById(gid), B = document.getElementById(bid), k = [...O.children].filter((c) => window.isFrameGridCell(c)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0];
    const r = k.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y), rb = B.getBoundingClientRect();
    return { x, y, empty: !k.querySelector('.text-block, .asset-block, .shape-block'), onB: x > rb.left && x < rb.right && y > rb.top && y < rb.bottom, topInG: !!top && (top === G || G.contains(top)) }; }, s);
  expect({ empty: p.empty, onB: p.onB, topInG: p.topInG }, `[전제] 점 = 겹친 그리드 O 칸 00 빈 곳 가운데 · 칸 B 위 · 맨 위 = G 안 (${JSON.stringify(p)})`).toEqual({ empty: true, onB: true, topInG: true });
  s.x = p.x; s.y = p.y;
  await markPre(page);
  await realDrop(page, s);
  await expect.poll(async () => (await newAssets(page, s)).length, { message: '[전제] 놓기 = 새 에셋 하나', timeout: 5000 }).toBe(1);
  const at = await page.evaluate((oid) => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre373), k = e?.parentElement?.closest('.frame-block');
    return { cell: k && k.dataset.gridCell === 'true' && k.parentElement?.id === oid ? `${k.dataset.gr}${k.dataset.gc}` : null, par: k?.id || null, hostRow: !!e && e.closest('.row')?.parentElement?.id === oid }; }, s.oid);
  expect({ cell: at.cell, hostRow: at.hostRow }, `K3b ${JSON.stringify(at)}`).toEqual({ cell: '00', hostRow: false });
  expect(s.errs).toEqual([]);
});
