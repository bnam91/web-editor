/* ng-373-scratch-drop-nonasset-parent-frame-red.dom.spec.js — #373 NEWGRID-SCRATCH-DROP-ON-NONASSET-TO-PARENT-FRAME-01 빨 먼저(곁 #351 · 지디 판 · intel-탑-b-ov · 탑-b 261217 · 앱 0)
 *   바탕 = ngopen tp/0915-143-351-fix-i 머리 5590f8ee8(번들 hub-in/laneB-0915-143-351-fix-ngopen-261217.bundle · 머지되면 ng 로 갈음) · nm = tb-ov2 복제
 *   잣대(지디): 칸 위에 겹친 «에셋 아닌» 블럭(글·도형 등)이 맨 위일 때 스크래치 놓기 = 그 블럭의 부모 틀(그 블럭을 담은 frame/칸) 안으로 · 지금 = 섹션 몸으로 감
 *   장면 = ng-351b R3 꼴: 자유배치 프레임 G(높이 700) 안 1×2 새 그리드(절대 자리) · 빈 칸 B 가운데 위에 겹친 블럭 O(G 직속 · 절대 · z 5 · DOM 호스트 뒤)
 *   놓기 = 진짜 끌기: 스크래치 그림 하나(섹션 오른쪽 빈 데 · 차림만 앱 함수) → page.mouse down → 점(O 가운데)까지 move → up
 *     [전제] 놓기 전 점 맨 위(elementFromPoint) = G 또는 그 안(스크래치·패널 아님) · 점 = O 안 · 칸 B 안
 *   R1 O = 글 블럭 → 새 에셋 하나 · 그 부모 틀 = G(O 의 부모) · 섹션 몸 직속 0 · 칸 B 0
 *   R2 O = 도형 블럭 → 같은 기대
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
  const pre = await page.evaluate(async (kind) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const S = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 1, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)); const B = cells[1];
    const bf = new Set(c.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(S); window._activeFrame = null; window.addFrameBlock({ fullWidth: true });
    const G = [...c.querySelectorAll('.frame-block')].find((e) => !bf.has(e) && !e.closest('#' + id)); G.id = G.id || 'g373';
    G.dataset.freeLayout = 'true'; G.style.position = 'relative'; G.style.height = '700px';
    G.appendChild(h); h.style.position = 'absolute'; h.style.left = '0px'; h.style.top = '0px'; h.style.width = '600px';
    const sel = { text: '.text-block', shape: '.shape-block', asset: '.asset-block' }[kind];
    const before = new Set(S.querySelectorAll(sel)); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    if (kind === 'text') window.addTextBlock('body', { content: '겹친 글' }); else if (kind === 'shape') window.addShapeBlock('rectangle'); else window.addAssetBlock?.();
    const O = [...S.querySelectorAll(sel)].find((e) => !before.has(e)); if (!O) return { missing: kind };
    O.id = O.id || 'o373';
    G.appendChild(O); O.style.position = 'absolute'; O.style.zIndex = '5'; O.style.width = '200px'; O.style.height = '120px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    G.scrollIntoView({ block: 'center', behavior: 'instant' });
    const rb = B.getBoundingClientRect(), gr = G.getBoundingClientRect();
    O.style.left = Math.round(rb.left - gr.left + rb.width / 2 - 100) + 'px'; O.style.top = Math.round(rb.top - gr.top + rb.height / 2 - 60) + 'px';
    /* 스크래치 그림 — 섹션 오른쪽 화면 안 빈 데(차림 = 앱 함수 · 놓기는 진짜 끌기) */
    const sc = document.getElementById('canvas-scaler'), z = window._getScale?.() || (window.currentZoom || 100) / 100, Q = sc.getBoundingClientRect(), SR = S.getBoundingClientRect();
    const n0 = document.querySelectorAll('.scratch-item').length;
    await window._scratchAddAndSave(PNG2, (SR.right + 40 - Q.left) / z, (gr.top - Q.top) / z, 120);
    const it = [...document.querySelectorAll('.scratch-item')]; const item = it.length === n0 + 1 ? it[it.length - 1] : null;
    window.clearHistory?.(); window.pushHistory?.();
    const r = O.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rb2 = B.getBoundingClientRect();
    const ir = item?.getBoundingClientRect(), ix = ir ? ir.left + ir.width / 2 : 0, iy = ir ? ir.top + ir.height / 2 : 0, ihit = item ? document.elementFromPoint(ix, iy) : null;
    const top = document.elementFromPoint(x, y);
    return { x, y, ix, iy, item: !!item, itemHit: !!(ihit && item.contains(ihit)), oid: O.id, gid: G.id, bid: B.id, sid: S.id,
      onB: x > rb2.left && x < rb2.right && y > rb2.top && y < rb2.bottom, after: !!(h.compareDocumentPosition(O) & Node.DOCUMENT_POSITION_FOLLOWING),
      topInG: !!(top && G.contains(top) || top === G), top: top ? (top.id || String(top.className).split(' ')[0]) : null,
      n: document.querySelectorAll('#canvas .asset-block').length, src: O.querySelector('img')?.getAttribute('src') || null };
  }, kind);
  expect(pre.missing, '[전제] 겹친 블럭 만들어짐').toBeUndefined();
  expect({ item: pre.item, itemHit: pre.itemHit, onB: pre.onB, after: pre.after, topInG: pre.topInG },
    `[전제] 스크래치 그림 누를 수 있음 · 점 = 겹친 ${kind} 가운데 · 칸 B 위 · 호스트 뒤 · 점 맨 위 = G 안(${pre.top})`).toEqual({ item: true, itemHit: true, onB: true, after: true, topInG: true });
  await settle(page);
  return { errs, ...pre };
}
async function realDrop(page, s) {
  await page.mouse.move(s.ix, s.iy); await page.mouse.down();
  await page.mouse.move(s.ix - 10, s.iy + 6, { steps: 3 });
  await page.mouse.move(s.x, s.y, { steps: 20 }); await page.mouse.move(s.x + 1, s.y);
  await page.mouse.up();
}
const newAssets = (page, s) => page.evaluate(({ gid, bid, sid, oid }) => {
  const all = [...document.querySelectorAll('#canvas .asset-block')].filter((e) => e.id !== oid);
  const fresh = all.filter((e) => !e.dataset.pre373);
  return fresh.map((e) => { const p = e.parentElement; const fr = e.parentElement?.closest('.frame-block');
    return { inB: !!e.closest('#' + bid), frame: fr ? (fr.id === gid ? 'G' : fr.dataset.gridCell === 'true' ? 'cell' : fr.id) : null, secBody: !!(p && p.classList.contains('section-inner')), sec: e.closest('.section-block')?.id === sid }; });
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
