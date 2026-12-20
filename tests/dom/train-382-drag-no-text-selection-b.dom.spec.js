/* train-382-drag-no-text-selection-b.dom.spec.js — #382(#301 T5-15628-15 헤드리스 지킴 · 현빈 «대기» 줄 · 탑-b 261219) · imac-탑-b-빨 · 앱 0 · 바탕 ng 1eba84561(train a505f352c · #301 고침 2decbfce8 듦)
 *   원문(#301): 글 블럭 끌어 아래 섹션으로 = 지나간 블럭들이 «선택됨»(해제도 잘 안 됨) — 실앱 계측(미카사 허브 mikasa/QA-v301-미카사.md · t301-t311-fix2/s186c.py):
 *     블럭 .selected 가 아니라 브라우저 글 선택(getSelection)이 끄는 동안 8→18→6→39자 · 글 블럭 4 걸침 · 놓은 뒤 남음
 *   고침(2decbfce8 · overlay-float.js 떠 있는 이동 끌기 onMove): 문턱 넘은 틱마다 removeAllRanges · 편집 중 글 손 0
 *   장면 = 섹션 A: 자유배치 프레임 안 글 tF(떠 있는 이동 끌기 길) · 그 아래 글 둘·에셋 · 섹션 B: 글 하나
 *   몸짓 = 실앱 꼴: 누름(글 가운데) → 4px → 4 토막 × 6 걸음(토막마다 글 선택 잼) → 놓기(섹션 B 위쪽)
 *   K1 안 고른 채 끌기 = 끄는 동안(4번)·놓은 뒤 글 선택 0자 · 지나간 블럭 .selected 0
 *   ★지킴 값 낮음(탑-b 판 ⓐ 261219): 헤드리스는 #301 고침 줄(overlay-float.js onMove removeAllRanges)을 안 지남 — 실앱 대본 t301(미카사)이 본 지킴
 *     K1 안 고른 채 = 프레임째 네이티브 끌기(.dragging 1) · 고른 채 끌기(K2 · 걷음) = 떠 있는 이동 길인데 끄는 동안 글 자리 안 따라옴 · 놓은 뒤에만 옮김 ·
 *     끝 토막(아래 섹션 Gap 위) 글 선택 6자·글 블럭 3 = 고침 앞 8591a3c21·고침 뒤 a505f352c 둘 다 같음 → 헤드리스 꼴 짐작(미카사 실앱 #301 ✅) · 빨로 두면 영원 빨이라 커밋 0
 *   K3 [대조 · 잣대 살아 있음] 편집 중(더블클릭) 글 안 가로 끌기 = 글 선택 생김(편집 중 손 0 지킴)
 *   [전제] 누름 점 = tF 글 상자 가운데(창 안 · 자리 가라앉은 뒤) · 임자 = tF 또는 frA · 끌기 = 실제로 옮김(tF 자리 바뀜) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    const sel = (s) => { window.deselectAll(); window.selectSection(s); window._activeFrame = null; window._enteredFrame = null; };
    await window.addSection(); const A = [...c.querySelectorAll('.section-block')].pop(); A.id = 'secA'; sel(A);
    const fr = document.getElementById(window.addFrameBlock() || '') || [...A.querySelectorAll('.frame-block')].pop(); fr.id = 'frA';
    fr.style.height = '160px'; fr.style.minHeight = '160px'; fr.dataset.height = '160';
    const t0 = new Set(A.querySelectorAll('.text-block'));
    window.deselectAll(); window.selectSection(A); window._activeFrame = fr; window._enteredFrame = fr; window.addTextBlock('body', { content: '끌 글 개쉽다 상페 노가다 탈출' });
    const tF = [...A.querySelectorAll('.text-block')].find((e) => !t0.has(e)); tF.id = 'tF';
    if (!fr.contains(tF)) { let u = tF; while (u.parentElement && u.parentElement !== fr.parentElement) u = u.parentElement; fr.appendChild(u); }
    const put = (s, id, text) => { sel(s); const b0 = new Set(s.querySelectorAll('.text-block')); window.addTextBlock('body', { content: text }); [...s.querySelectorAll('.text-block')].find((e) => !b0.has(e)).id = id; };
    put(A, 'tA1', '지나가는 글 하나 비교표 3분컷 안녕하세요'); sel(A); window.addAssetBlock?.('small'); put(A, 'tA2', '지나가는 글 둘 상세페이지 마법사');
    await window.addSection(); const B = [...c.querySelectorAll('.section-block')].pop(); B.id = 'secB'; put(B, 'tB1', '아래 섹션 글');
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected')); getSelection().removeAllRanges();
    window.clearHistory?.(); window.pushHistory?.();
  });
  await f2(page);
  const pre = await page.evaluate(() => ({ inFrame: !!document.getElementById('frA')?.contains(document.getElementById('tF')), free: document.getElementById('frA')?.dataset.freeLayout === 'true', secB: !!document.getElementById('tB1') }));
  expect(pre, '[전제] 자유배치 프레임 안 글 tF · 아래 섹션 글').toEqual({ inFrame: true, free: true, secB: true });
  return errs;
}
/* 글 선택 — 길이 · 걸친 글 블럭 수 · 블럭 고름(tF·섹션 밖) */
const selState = (page) => page.evaluate(() => { const g = getSelection(), t = String(g || ''); const tF = document.getElementById('tF');
  return { len: t.replace(/\s+/g, '').length, blocks: t ? [...document.querySelectorAll('#canvas .text-block')].filter((b) => g.containsNode(b, true)).length : 0,
    passSel: [...document.querySelectorAll('#canvas .selected')].filter((e) => e !== tF && !e.contains(tF) && e.id !== 'frA' && !e.classList.contains('section-block'))   /* 지나간 블럭 = tF·그 원래 프레임 frA·섹션 밖 */.map((e) => e.id || e.className.split(' ')[0]) }; });
const where = (page) => page.evaluate(() => { const t = document.getElementById('tF'), r = t.getBoundingClientRect(); return { sec: t.closest('.section-block')?.id, top: Math.round(r.top), left: Math.round(r.left) }; });

async function dragDown(page) {
  /* 누름 점 = 글 블럭 tF 글 상자(tb-) 가운데(안 고른 채 = 임자 frA · 프레임째 끌기 · ×20 앎) · 창 가운데로 scrollIntoView 뒤 두 프레임 사이 상자 그대로(자리 가라앉음) · 창 안 — 흔들(f8 ×5 3~4/5 · 누름 y 창 밖 −220) 갚음 */
  await expect.poll(async () => { const a = await page.evaluate(() => { const t = document.getElementById('tF'); let r = t.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) { t.scrollIntoView({ block: 'center', behavior: 'instant' }); r = t.getBoundingClientRect(); }
      return [Math.round(r.top), Math.round(r.left), r.top >= 0 && r.bottom <= innerHeight]; });
    await f2(page); const b = await page.evaluate(() => { const r = document.getElementById('tF').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.left)]; });
    return a[2] && a[0] === b[0] && a[1] === b[1]; }, { timeout: 5000, message: '[전제] tF 창 안 · 자리 가라앉음' }).toBe(true);
  const p = await page.evaluate(() => { const t = document.getElementById('tF'), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(), B = document.getElementById('secB').getBoundingClientRect();
    const x = Math.round(q.left + q.width / 2), y = Math.round(q.top + q.height / 2), e = document.elementFromPoint(x, y);
    /* 놓는 점 = 캔버스 위(창 아래 떠 있는 도구 단추 위 = 캔버스 밖 · ×1 인텔: 그 위에서만 글 선택 자람) · 아래에서 20씩 올려 캔버스 안 첫 점 */
    let ty = Math.round(Math.min(B.top + Math.min(80, B.height / 3), innerHeight - 60));
    const onCv = (yy) => { const e = document.elementFromPoint(x, yy); return !!e && !!e.closest('#canvas') && !e.closest('.fp-btn, #floating-panel, [class^="fp-"]'); };
    while (ty > y + 60 && !onCv(ty)) ty -= 20;
    return { x, y, ty, onCanvas: onCv(ty), own: !!(e?.closest('#tF') || e?.closest('#frA')), at: e ? String(e.id || e.className).slice(0, 40) : null,
      passed: [...document.querySelectorAll('#canvas .text-block, #canvas .asset-block')].filter((b) => { const r = b.getBoundingClientRect(); return r.top > q.bottom && r.top < B.top + 80 && r.height > 0; }).length }; });
  expect({ own: p.own, ty: p.ty > p.y + 40, onCanvas: p.onCanvas, passed: p.passed >= 2 }, `[전제] 누름 점(tF 글 상자 가운데 ${p.x},${p.y}) 임자 = tF 또는 그 프레임(안 고름 = 프레임이 받음)(${p.at}) · 놓는 점 아래·캔버스 위(${p.y}→${p.ty}) · 지나는 블럭 ${p.passed}`).toEqual({ own: true, ty: true, onCanvas: true, passed: true });
  const w0 = await where(page), mid = [];
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(p.x, p.y + 4, { steps: 2 });
  for (let k = 1; k <= 4; k++) { const yy = Math.round(p.y + ((p.ty - p.y) * k) / 4); await page.mouse.move(p.x, yy, { steps: 6 }); await f2(page);
    mid.push({ ...(await selState(page)), y: yy, under: await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? String(e.id || e.className).slice(0, 30) : null; }, [p.x, yy]), t: await where(page), dragging: await page.evaluate(() => document.querySelectorAll('.dragging').length) }); }
  await page.mouse.up(); await f2(page); await f2(page);
  const after = await selState(page), w1 = await where(page);
  return { w0, w1, mid, after };
}

for (const mode of ['K1 안 고른 채']) {   // K2(고른 채) 걷음 — 머리말
  test(`${mode} 자유배치 프레임 안 글 끌어 아래로 = 끄는 동안·놓은 뒤 글 선택 0 · 지나간 블럭 고름 0`, async ({ page }) => {
    const errs = await scene(page);
    const r = await dragDown(page); console.log(`#382 ${mode}`, JSON.stringify(r));
    expect(r.w1.top !== r.w0.top || r.w1.sec !== r.w0.sec, `[전제] 끌기 = 실제로 옮김(${JSON.stringify(r.w0)} → ${JSON.stringify(r.w1)})`).toBe(true);
    expect({ mid: r.mid.map((m) => m.len), after: r.after.len, pass: [...new Set([...r.mid, r.after].flatMap((m) => m.passSel))] }, `${mode} 글 선택(끄는 동안 4번 · 놓은 뒤) · 지나간 블럭 고름`)
      .toEqual({ mid: [0, 0, 0, 0], after: 0, pass: [] });
    expect(errs).toEqual([]);
  });
}
test('K3 [대조] 편집 중(더블클릭) 글 안 가로 끌기 = 글 선택 생김(편집 중 손 0)', async ({ page }) => {
  const errs = await scene(page);
  const q = await page.evaluate(() => { const t = document.getElementById('tF'); t.scrollIntoView({ block: 'center', behavior: 'instant' }); const k = t.querySelector('[class^="tb-"]') || t, b = k.getBoundingClientRect(); return [Math.round(b.left + 8), Math.round(b.top + b.height / 2), Math.round(b.right - 8), Math.round(b.left + b.width / 2)]; });
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('tF').classList.contains('selected'))); i++) {   // 고름 = 글 가운데 · 누를 때마다 다시 잼(첫 클릭 뒤 패널·캔버스 자리 바뀜)
    const c = await page.evaluate(() => { const t = document.getElementById('tF'); t.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), e = document.elementFromPoint(x, y); return { x, y, own: !!(e?.closest('#tF') || e?.closest('#frA')) }; });
    expect(c.own, '[전제] 고르는 점 임자 = tF 또는 그 프레임').toBe(true);
    await page.mouse.click(c.x, c.y); await f2(page); }
  q.splice(0, 4, ...(await page.evaluate(() => { const k = document.getElementById('tF'), b = (k.querySelector('[class^="tb-"]') || k).getBoundingClientRect(); return [Math.round(b.left + 8), Math.round(b.top + b.height / 2), Math.round(b.right - 8), Math.round(b.left + b.width / 2)]; })));
  expect(await page.evaluate(() => document.getElementById('tF').classList.contains('selected')), '[전제] 글 고름(프레임 → 글)').toBe(true);
  await page.mouse.dblclick(q[3], q[1]); await f2(page);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#tF [contenteditable="true"]')), { timeout: 3000, message: '[전제] 편집 들어감' }).toBe(true);
  await page.mouse.move(q[0], q[1]); await page.mouse.down(); await page.mouse.move(q[2], q[1], { steps: 12 }); await page.mouse.up(); await f2(page);
  const n = await page.evaluate(() => String(getSelection() || '').length); console.log('#382 K3', n);
  expect(n, 'K3 편집 중 끌기 = 글 선택 생김').toBeGreaterThan(0);
  expect(errs).toEqual([]);
});
