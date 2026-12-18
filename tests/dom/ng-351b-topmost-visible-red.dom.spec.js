/* ng-351b-topmost-visible-red.dom.spec.js — #143·#351 고침 덧 빨(샤샤 가벼움 둘 · 지디 판 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 tp/0915-143-351-fix-i ba636096e · 시험만)
 *   잣대(#351 TOPMOST-HIT): 놓는 점에서 «맨 위에 보이는 것»이 정함 — ba636096e 의 «점 품은 가장 안쪽 칸»이 그 잣대를 어기는 두 자리
 *   R3 자유배치 프레임 안 그리드 빈 칸 B 위에 겹친 에셋(z 위 · DOM 뒤)에 놓기 = 그 에셋 교체(칸 B 새 에셋 0)
 *   R4 자르는 안쪽 틀(높이 60 · overflow 잘림) 밖으로 나간 칸 B 자리(안 보임)에 놓기 = 칸 B 못 잡음(칸 B 에셋 0)
 *   부르는 길 = ng-351 꼴(previewScratchDropAt → commitScratchDropAt) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const PNG2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const dropXY = (page, x, y, png) => page.evaluate(({ x, y, png }) => { const top = document.elementFromPoint(x, y);
  const kind = window.previewScratchDropAt(x, y); const ok = window.commitScratchDropAt(x, y, png); if (ok) window.pushHistory?.('스크래치→섹션 변환');
  return { kind, ok, top: top ? (top.id || String(top.className).split(' ')[0]) : null }; }, { x, y, png });
async function base(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 1, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    const fr = () => { const b = new Set(c.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addFrameBlock({ fullWidth: true });
      return [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e) && !e.closest('#' + id)); };
    window.__mk = { sec: sec.id, host: id, a: cells[0].id, b: cells[1].id }; window.__fr = fr;
    return window.__mk;
  });
  return { errs, ...ids };
}
const cellB = (page, s) => page.evaluate((b) => document.getElementById(b).querySelectorAll('.asset-block').length, s.b);

test('R3 ★자유배치 프레임 안 그리드 빈 칸 B 위에 겹친 에셋(맨 위)에 놓기 = 그 에셋 교체 · 칸 B 새 에셋 0', async ({ page }) => {
  const s = await base(page);
  const pre = await page.evaluate(async ({ sec, host, b }) => {
    const S = document.getElementById(sec), h = document.getElementById(host), G = window.__fr(); G.id = G.id || 'g351b';
    G.dataset.freeLayout = 'true'; G.style.position = 'relative'; G.style.height = '700px';
    /* 장면 고침 2(탑-b 261219 · #369 뒤 칸 B 29px → 섹션 머리 글 tb-h2 가 놓는 점을 덮어 «insert» = 앱 맞음): 섹션 안 G 밖 블럭 걷음(놓는 점 위엔 G 안 것만) */
    [...S.querySelector('.section-inner').children].filter((e) => e !== G && e !== h && /-block|^row/.test(e.className + ' ' + e.id) && !e.contains(G)).forEach((e) => e.remove());
    G.appendChild(h); h.style.position = 'absolute'; h.style.left = '0px'; h.style.top = '0px'; h.style.width = '600px';
    const before = new Set(S.querySelectorAll('.asset-block')); window.deselectAll(); window.selectSection(S); window._activeFrame = null; window.addAssetBlock?.();
    const ov = [...S.querySelectorAll('.asset-block')].find((e) => !before.has(e)); ov.id = ov.id || 'ov351b';
    G.appendChild(ov); ov.style.position = 'absolute'; ov.style.zIndex = '5'; ov.style.width = '200px'; ov.style.height = '120px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    G.scrollIntoView({ block: 'center', behavior: 'instant' });
    const rb = document.getElementById(b).getBoundingClientRect(), gr = G.getBoundingClientRect();
    ov.style.left = Math.round(rb.left - gr.left + rb.width / 2 - 100) + 'px'; ov.style.top = Math.round(rb.top - gr.top + rb.height / 2 - 60) + 'px';
    /* 장면 고침(탑-b 261219 · #369 뒤 ×3 onB false 3/3): 놓인 뒤 그려진 자리로 다시 맞춤(칸 B 가운데 − 에셋 가운데 만큼 · 두 번) — 고정 좌표·한 번 셈 0 */
    for (let i = 0; i < 2; i++) { const q = ov.getBoundingClientRect(), bb = document.getElementById(b).getBoundingClientRect();
      ov.style.left = Math.round((parseFloat(ov.style.left) || 0) + (bb.left + bb.width / 2) - (q.left + q.width / 2)) + 'px';
      ov.style.top = Math.round((parseFloat(ov.style.top) || 0) + (bb.top + bb.height / 2) - (q.top + q.height / 2)) + 'px'; }
    const r = ov.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rb2 = document.getElementById(b).getBoundingClientRect();
    window.clearHistory?.(); window.pushHistory?.();
    return { rbB: [Math.round(rb2.left), Math.round(rb2.top), Math.round(rb2.width), Math.round(rb2.height)], rOv: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], x, y, ov: ov.id, onB: x > rb2.left && x < rb2.right && y > rb2.top && y < rb2.bottom, inG: !!document.elementFromPoint(x, y)?.closest('#' + G.id), free: G.dataset.freeLayout, after: !!(h.compareDocumentPosition(ov) & Node.DOCUMENT_POSITION_FOLLOWING),
      n: document.querySelectorAll('#canvas .asset-block').length, src: ov.querySelector('img')?.getAttribute('src') || null };
  }, s);
  expect({ onB: pre.onB, inG: pre.inG, free: pre.free, after: pre.after }, `[전제] 겹친 에셋 = 자유 프레임 안 · 칸 B 위 · 호스트 뒤(DOM) · B ${pre.rbB} · 에셋 ${pre.rOv}`).toEqual({ onB: true, inG: true, free: 'true', after: true });
  await settle(page);
  /* 장면 고침 3(탑-b 261219 · 진단: settle 사이 그림이 움직여 놓는 때 점 = 칸 A · 에셋 밖 → 칸 A 새 에셋 = 앱 맞음): settle 뒤 다시 칸 B 가운데로 맞추고 점을 그때 셈 · [전제] 다시 */
  const at = await page.evaluate(({ ov, b }) => { const o = document.getElementById(ov), B = document.getElementById(b);
    for (let i = 0; i < 2; i++) { const q = o.getBoundingClientRect(), bb = B.getBoundingClientRect();
      o.style.left = Math.round((parseFloat(o.style.left) || 0) + (bb.left + bb.width / 2) - (q.left + q.width / 2)) + 'px'; o.style.top = Math.round((parseFloat(o.style.top) || 0) + (bb.top + bb.height / 2) - (q.top + q.height / 2)) + 'px'; }
    const r = o.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rb = B.getBoundingClientRect(), e = document.elementFromPoint(x, y);
    return { x, y, onB: x > rb.left && x < rb.right && y > rb.top && y < rb.bottom, inG: !!e?.closest('.frame-block[data-free-layout="true"]') }; }, { ov: pre.ov, b: s.b });
  expect({ onB: at.onB, inG: at.inG }, '[전제] settle 뒤 놓는 점 = 칸 B 위 · 자유 프레임 안').toEqual({ onB: true, inG: true });
  const d = await dropXY(page, at.x, at.y, PNG2); await settle(page);
  const post = await page.evaluate((ov) => ({ n: document.querySelectorAll('#canvas .asset-block').length, src: document.getElementById(ov)?.querySelector('img')?.getAttribute('src') || null }), pre.ov);
  const inB = await cellB(page, s);
  console.log('#351b R3', JSON.stringify({ d, pre: { ...pre, src: pre.src?.slice(-20) }, post: { ...post, src: post.src?.slice(-20) }, inB }));
  expect(d.ok, `[전제] 놓기 됨(kind ${JSON.stringify(d.kind)})`).toBe(true);
  expect({ inB, n: post.n, replaced: post.src === PNG2 }, 'R3 맨 위 = 겹친 에셋 → 교체(칸 B 새 에셋 0 · 에셋 수 그대로)').toEqual({ inB: 0, n: pre.n, replaced: true });
  expect(s.errs).toEqual([]);
});

test('R4 ★자르는 안쪽 틀 밖으로 나가 안 보이는 칸 B 자리에 놓기 = 칸 B 못 잡음(칸 B 에셋 0)', async ({ page }) => {
  const s = await base(page);
  const pre = await page.evaluate(async ({ host, b }) => {
    const h = document.getElementById(host), G = window.__fr(); G.id = G.id || 'g351c'; G.style.minHeight = '700px';
    const F = window.__fr(); F.id = F.id || 'f351c'; G.appendChild(F); F.appendChild(h); F.style.height = '60px'; F.style.minHeight = '0px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    G.scrollIntoView({ block: 'center', behavior: 'instant' }); window.clearHistory?.(); window.pushHistory?.();
    const rb = document.getElementById(b).getBoundingClientRect(), rf = F.getBoundingClientRect(), rg = G.getBoundingClientRect(), x = rb.left + rb.width / 2, y = rb.top + rb.height / 2;
    return { x, y, outF: y > rf.bottom, inG: y < rg.bottom && x > rg.left && x < rg.right, ov: getComputedStyle(F).overflow, fH: Math.round(rf.height) };
  }, s);
  expect({ outF: pre.outF, inG: pre.inG, clip: ['hidden', 'clip'].includes(pre.ov) }, `[전제] 칸 B 가운데 = 자르는 F(높이 ${pre.fH} · ${pre.ov}) 밖 · 바깥 G 안`).toEqual({ outF: true, inG: true, clip: true });
  await settle(page);
  const d = await dropXY(page, pre.x, pre.y, PNG1); await settle(page);
  const inB = await cellB(page, s);
  console.log('#351b R4', JSON.stringify({ d, pre, inB }));
  expect(inB, `R4 안 보이는 칸 B = 못 잡음(kind ${JSON.stringify(d.kind)})`).toBe(0);
  expect(s.errs).toEqual([]);
});
