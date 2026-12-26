/* ng-rowwrapped-cell-blockops-104-red-b — 0.9.16 104 NEWGRID-ROWWRAPPED-CELL-BLOCK-OPS-WHOLE-GRID-01 빨 먼저(지디 판 261226 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 45baf82b7 · f0f3db22a)
 *   원문(지디): 다시 넣은(row 로 감싸진) 새 그리드의 칸 글을 고르고 맨 앞으로/맨 뒤로(⇧⌘] / ⇧⌘[) = 그리드가 통째로 섹션 맨 앞/끝으로 감
 *     · Figma 기준 = 칸 안 블럭은 칸 안 형제 사이에서만 · 그리드 통째 안 움직임 · 덧(지디): 한 칸 앞/뒤(⌘[ ⌘]) 도 칸·섹션 무변(이번에 안 바꿈)
 *   갈림(탑-b 261226 · 245 재현): 새 그리드 칸에 처음부터 있는 «기본 글» 을 고르면 통째 · 글 넣기 단추로 «넣은 글» 은 안 움직임
 *   ★설계 안 받음 — 겉 행동만 · 저장·넣기 = saveAsTemplate → insertTemplate(#99 장면 길 · 저장소 = 메모리 가짜) · 키 = page.keyboard.press(합성 · 진짜 ⌘ 0) · 고정 대기 0
 *   장면: 섹션 · 갓 그리드 G1 = «그리드(새)» 단추 진짜 클릭(칸 A = 기본 글 그대로 + 넣은 글 «넣은 글» 하나) → 저장·다시 넣기 = G2(row 감쌈 [전제]) · 칸 밖 글 tFree · 맨 끝 글 tEnd
 *   R1~R4 ★G2 칸 A 기본 글 진짜 클릭 고름 → ⇧⌘[ · ⇧⌘] · ⌘[ · ⌘] = 그리드 섹션 자리 무변(바탕 빨 = 통째 옮김)
 *   G1a~d [대조] 갓 그리드 G1 같은 장면·같은 키 = 그리드 무변
 *   K1·K2 [지킴] 칸 밖 보통 글 ⇧⌘] = 섹션 맨 끝 · ⇧⌘[ = 섹션 맨 앞(전처럼 · 바탕 실측)
 *   Z1~Z4(덧 겹침 · 지디 판) 떠 있는 블럭과 겹친 G2 칸 기본 글 ⌘] ⌘[ = 그리드 층 값 무변 · G1 대조 · 떠 있는 블럭 자체 = 층 바뀜
 *   C1~C8(덧 · 지디 판 ②) 칸 A [넣은 글·기본 글·넣은 글] 가운데 기본 글 = 칸 안 형제 사이만 + 그리드 무변 · D1 칸 안 프레임 속 글 ⇧⌘] = 프레임 칸 안 자리 무변 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ADDED = '넣은 글';

async function scene(page, kind = 'two') {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  /* 갓 그리드 = 사람 길: 섹션 고른 채 왼 패널 «그리드(새)» 단추 진짜 클릭(칸마다 기본 글 · 바탕 실측) */
  const pre = await page.evaluate(async () => {
    const store = new Map(); const base = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => {
      if (k === 'saveTemplateCanvas') return async (id, html) => { store.set(id, html); return { ok: true }; };
      if (k === 'loadTemplateCanvas') return async (id) => store.get(id) ?? null;
      return base?.[k];
    } });
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    return document.querySelectorAll('.frame-block[data-layout="grid"]').length;
  });
  await page.locator('#fp-newgrid-btn').click(); await f2(page);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('.frame-block[data-layout="grid"]').length), '[전제] «그리드(새)» 단추로 그리드 하나 생김').toBe(pre + 1);
  const s = await page.evaluate(async ({ ADDED, kind }) => {
    const c = document.getElementById('canvas'); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null; };
    const newText = (content, into = null) => { reset(); if (into) window._activeFrame = into; const b = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); return [...document.querySelectorAll('.text-block')].find((e) => !b.has(e)); };
    const cellsOf = (g) => (g ? [...g.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)) : []);
    const g1 = document.querySelector('.frame-block[data-layout="grid"]');
    const def0 = [...cellsOf(g1)[0].querySelectorAll('.text-block')].length;   // 기본 글 = 그리드 만들 때 칸 안 글(그대로 둠)
    const cA = cellsOf(g1)[0], du = (cell, e) => [...cell.children].find((k) => k.contains(e));
    if (kind === 'three') {   // 칸 A = [넣은 글 1 · 기본 글 · 넣은 글 2](탑-b 권 꼴) — 넣은 글 1 을 기본 글 앞으로(칸 직속 단위째)
      const d = cA.querySelector('.text-block'); const a1 = newText('넣은 글 1', cA); newText('넣은 글 2', cA); cA.insertBefore(du(cA, a1), du(cA, d));
    } else newText(ADDED, cA);
    if (kind === 'frame') {   // 칸 A 안 프레임(addFrameBlock · 칸 활성) 속 글
      reset(); window._activeFrame = cA; const b = new Set(document.querySelectorAll('.frame-block')); window.addFrameBlock();
      const fr = [...cA.querySelectorAll('.frame-block')].find((e) => !b.has(e)); if (fr) { fr.dataset.t104 = 'F'; newText('프레임 속 글', fr); }
    }
    reset(); await window.saveAsTemplate(g1, 'ng104-grid', '기타', '', [], 'subsection');
    const tpl = window.loadTemplates().find((t) => t.name === 'ng104-grid');
    const hosts0 = new Set([...document.querySelectorAll('.frame-block[data-layout="grid"]')]);
    reset(); await window.insertTemplate(tpl);
    const g2 = [...document.querySelectorAll('.frame-block[data-layout="grid"]')].find((h) => !hosts0.has(h));
    const mark = (g, pre) => { const ts = [...(cellsOf(g)[0]?.querySelectorAll('.text-block') || [])];
      const d = ts.find((t) => (t.innerText || '').trim() !== ADDED), a = ts.find((t) => (t.innerText || '').trim() === ADDED);
      if (d) d.id = pre + 'def'; if (a) a.id = pre + 'add'; return { n: ts.length, def: !!d, add: !!a }; };
    const KEY = { '넣은 글 1': 'a1', '넣은 글 2': 'a2', '프레임 속 글': 'fin' };
    const seq = (g, pre) => { const cell = cellsOf(g)[0]; if (!cell) return null; const F = cell.querySelector('[data-t104="F"]'); if (F) F.id = pre + 'F';
      return [...cell.querySelectorAll('.text-block')].map((t) => { const k = KEY[(t.innerText || '').trim()] || ((t.innerText || '').trim() === ADDED ? 'add' : 'def'); t.id = pre + k; return k; }); };
    const m1 = kind === 'two' ? mark(g1, 'g1') : seq(g1, 'g1'), m2 = kind === 'two' ? mark(g2, 'g2') : seq(g2, 'g2');
    const tFree = newText('칸 밖 글'); tFree.id = 'tFree';
    const tEnd = newText('맨 끝 글'); tEnd.id = 'tEnd';
    { const P = sec.querySelector('.section-inner') || sec; const u = [...P.children].find((k) => k.contains(tEnd)); if (u) P.appendChild(u); }   // 맨 끝 글 = 섹션 맨 끝 단위(G2 가 끝이면 ⇧⌘] ⌘] 가 안 드러남)
    window.rebindAll?.({ preserveHistory: true }); reset(); window.deselectAll(); window._activeFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    window.clearHistory?.(); window.pushHistory?.();
    const wrapped = !!g2 && !!g2.parentElement.closest('.row') && !g2.parentElement.closest('.frame-block[data-layout="grid"]');
    const P = sec.querySelector('.section-inner') || sec, kids = [...P.children], at = (e) => kids.findIndex((k) => k.contains(e));
    const mid = !!g2 && at(g2) > 0 && at(g2) < kids.length - 1 && at(g1) > 0 && at(g1) < kids.length - 1;
    return { g1: g1.id, g2: g2?.id ?? null, def0, m1, m2, wrapped, mid };
  }, { ADDED, kind });
  await f2(page);
  const M = { two: { n: 2, def: true, add: true }, three: ['a1', 'def', 'a2'], frame: ['def', 'add', 'fin'] }[kind];
  expect({ def0: s.def0 >= 1, m1: s.m1, m2: s.m2, wrapped: s.wrapped, mid: s.mid }, '[전제] 갓 그리드 칸 A 기본 글 있음 · G1·G2 칸 A = 기본 글 + 넣은 글 · G2 row 감쌈(원문 꼴) · G1·G2 섹션 맨 앞·맨 끝 아님')
    .toEqual({ def0: true, m1: M, m2: M, wrapped: true, mid: true });
  return { errs, ...s };
}
/* 섹션 직속 단위(그 요소를 담은 section-inner 자식) 자리 */
const order = (page, ids) => page.evaluate((ids) => { const sec = document.querySelector('#canvas .section-block'); const P = sec.querySelector('.section-inner') || sec;
  const kids = [...P.children]; return ids.map((id) => { const e = document.getElementById(id); return e ? kids.findIndex((k) => k.contains(e)) : -9; }); }, ids);
/* 글 고름 = 진짜 클릭 ≤3(그리드 → 칸 → 글 · #99 와 같은 손 · 점 매번 다시 잼) */
async function pickText(page, id, max = 3) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), id); await f2(page);
  const pt = () => page.evaluate((id) => { const t = document.getElementById(id), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(); return [Math.round(q.left + Math.min(30, q.width / 2)), Math.round(q.top + q.height / 2)]; }, id);
  const on = () => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id);
  for (let n = 0; n < max && !(await on()); n++) { const [x, y] = await pt(); await page.mouse.click(x, y); await f2(page); await f2(page); }
  expect(await on(), `[전제] 진짜 클릭으로 ${id} 고름`).toBe(true);
}
const KEYS = [['1', 'Meta+Shift+BracketLeft', '⇧⌘[ 맨 뒤로'], ['2', 'Meta+Shift+BracketRight', '⇧⌘] 맨 앞으로'], ['3', 'Meta+BracketLeft', '⌘[ 한 칸 뒤로'], ['4', 'Meta+BracketRight', '⌘] 한 칸 앞으로']];

for (const [n, key, nm] of KEYS) {
  test(`R${n} ★G2(다시 넣음 · row 감쌈) 칸 A 기본 글 고름 → ${nm} = 그리드 섹션 자리 무변`, async ({ page }) => {
    const s = await scene(page);
    const ids = [s.g2, 'tFree', 'tEnd'];
    const o0 = await order(page, ids);
    await pickText(page, 'g2def');
    await page.keyboard.press(key); await f2(page); await f2(page);
    const o1 = await order(page, ids);
    console.log(`#104 R${n}`, JSON.stringify({ o0, o1 }));
    expect(o1, `★${nm} 뒤 G2·칸 밖 글 섹션 자리 그대로 (전 ${o0} → 뒤 ${o1})`).toEqual(o0);
    expect(s.errs).toEqual([]);
  });
}

for (const [n, key, nm] of KEYS) {
  test(`G1${'abcd'[n - 1]} [대조] 갓 그리드 G1 칸 A 기본 글 고름 → ${nm} = 그리드 섹션 자리 무변`, async ({ page }) => {
    const s = await scene(page);
    const ids = [s.g1, 'tFree', 'tEnd'];
    const o0 = await order(page, ids);
    await pickText(page, 'g1def');
    await page.keyboard.press(key); await f2(page); await f2(page);
    const o1 = await order(page, ids);
    console.log(`#104 G1${'abcd'[n - 1]}`, JSON.stringify({ o0, o1 }));
    expect(o1, `G1 ${nm} 뒤 섹션 자리 그대로`).toEqual(o0);
    expect(s.errs).toEqual([]);
  });
}

/* 가드: 칸 밖 보통 글 = 전처럼 섹션 안 자리 바뀜(바탕 실측 · ⇧⌘] = 섹션 맨 끝 단위 · ⇧⌘[ = 맨 앞 단위) */
for (const [n, key, nm, want] of [['1', 'Meta+Shift+BracketRight', '⇧⌘] 맨 앞으로', 'last'], ['2', 'Meta+Shift+BracketLeft', '⇧⌘[ 맨 뒤로', 'first']]) {
  test(`K${n} [지킴] 칸 밖 보통 글 고름 → ${nm} = 섹션 ${want === 'last' ? '맨 끝' : '맨 앞'}`, async ({ page }) => {
    const s = await scene(page);
    const [f0] = await order(page, ['tFree']);
    await pickText(page, 'tFree');
    await page.keyboard.press(key); await f2(page); await f2(page);
    const r = await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); const P = sec.querySelector('.section-inner') || sec; const kids = [...P.children];
      return { i: kids.findIndex((k) => k.contains(document.getElementById('tFree'))), n: kids.length }; });
    console.log(`#104 K${n}`, JSON.stringify({ f0, ...r }));
    expect(r.i, `${nm} 뒤 칸 밖 글 자리 (전 ${f0} → 뒤 ${r.i}/${r.n})`).toBe(want === 'last' ? r.n - 1 : 0);
    expect(s.errs).toEqual([]);
  });
}

/* 덧 ②(지디 판 261226): 칸 기본 글(칸 직속) = 순서 단축키가 칸 안 형제 사이만 — ⇧⌘[ 칸 안 첫째 · ⇧⌘] 칸 안 끝 · ⌘[ 한 칸 앞 · ⌘] 한 칸 뒤 · G1·G2 같은 꼴(Figma)
   장면 칸 A = [넣은 글 1 · 기본 글 · 넣은 글 2] 가운데 기본 글 고름 · 그리드 섹션 자리 무변 같이 단언 */
const cellSeq = (page, pre) => page.evaluate((pre) => { const c = document.getElementById(pre + 'def')?.closest('[data-grid-cell="true"]'); return c ? [...c.querySelectorAll('.text-block')].map((t) => t.id.slice(pre.length)) : null; }, pre);
const CEXP = { 1: ['def', 'a1', 'a2'], 2: ['a1', 'a2', 'def'], 3: ['def', 'a1', 'a2'], 4: ['a1', 'a2', 'def'] };
const CNM = { 1: '⇧⌘[ = 칸 안 첫째', 2: '⇧⌘] = 칸 안 끝', 3: '⌘[ = 한 칸 앞', 4: '⌘] = 한 칸 뒤' };
for (const [G, pre, base] of [['G2', 'g2', 0], ['G1', 'g1', 4]]) for (const [n, key] of KEYS) {
  test(`C${base + Number(n)} ★${G} 칸 A [넣은 글·기본 글·넣은 글] 가운데 기본 글 고름 → ${CNM[n]} · 그리드 섹션 자리 무변`, async ({ page }) => {
    const s = await scene(page, 'three');
    const g = pre === 'g2' ? s.g2 : s.g1;
    const [i0] = await order(page, [g]); const c0 = await cellSeq(page, pre);
    await pickText(page, pre + 'def');
    await page.keyboard.press(key); await f2(page); await f2(page);
    const [i1] = await order(page, [g]); const c1 = await cellSeq(page, pre);
    console.log(`#104 C${base + Number(n)}`, JSON.stringify({ i0, i1, c0, c1 }));
    expect({ cell: c1, grid: i1 }, `★${G} ${CNM[n]} (칸 ${c0} → ${c1} · 그리드 ${i0} → ${i1})`).toEqual({ cell: CEXP[n], grid: i0 });
    expect(s.errs).toEqual([]);
  });
}

/* D1 [지킴] 칸 안 프레임 속 블럭 고름 ⇧⌘] = 그 프레임 칸 안 자리 무변(이번 범위 밖 = 전처럼 · 바탕 실측) */
test('D1 [지킴] G2 칸 A 안 프레임 속 글 고름 → ⇧⌘] = 그 프레임 칸 안 자리 무변', async ({ page }) => {
  const s = await scene(page, 'frame');
  const at = () => page.evaluate(() => { const F = document.getElementById('g2F'), c = F?.closest('[data-grid-cell="true"]'); return c ? [...c.children].findIndex((k) => k.contains(F)) : -9; });
  const f0 = await at();
  expect(f0 >= 0, '[전제] G2 칸 A 안 프레임').toBe(true);
  await pickText(page, 'g2fin', 5);
  await page.keyboard.press('Meta+Shift+BracketRight'); await f2(page); await f2(page);
  const f1 = await at();
  console.log('#104 D1', JSON.stringify({ f0, f1 }));
  expect(f1, `프레임 칸 안 자리 (전 ${f0} → 뒤 ${f1})`).toBe(f0);
  expect(s.errs).toEqual([]);
});

/* 덧 겹침(지디 판 261226 · 탑-b 블라인드): 그리드가 떠 있는 블럭과 겹친 채 다시 넣은 그리드 칸 기본 글 ⌘] / ⌘[ = 그리드 통째 층 올라감/내려감(빨) · 칸 글 조작은 그리드 통째 무변
   떠 있는 블럭 = 사각형 addShapeBlock → overlay-float enterFloat · _applyOverlayPos(zorder-flow-over-float-371 장면 손) · 그리드 오른쪽 위 겹침(칸 A 기본 글 점은 안 가림 [전제])
   층 값 = 그리드 담은 섹션 직속 단위의 data-z-layer · 계산 z-index · 섹션 안 자리(바탕 런타임 측정만) */
async function floatOver(page, gid, pre, id = 'zF', fx = 0.62) {
  return page.evaluate(async ({ gid, pre, id, fx }) => {
    const sec = document.querySelector('#canvas .section-block'), P = sec.querySelector('.section-inner') || sec, g = document.getElementById(gid);
    const m = await import(new URL('js/overlay-float.js', document.baseURI).href);
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    const b = new Set(P.children); window.addShapeBlock('rectangle'); const u = [...P.children].find((x) => !b.has(x)); u.id = id; m.enterFloat(u);
    const S = sec.getBoundingClientRect(), G = g.getBoundingClientRect(), k = S.width / sec.offsetWidth;
    u.style.width = '120px'; u.style.height = '60px'; u.dataset.width = '120'; u.dataset.height = '60';
    m._applyOverlayPos(u, Math.round((G.left - S.left) / k + (G.width / k) * fx), Math.round((G.top - S.top) / k + 4));
    window.deselectAll(); window._activeFrame = null; document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected')); window.clearHistory?.(); window.pushHistory?.();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const gu = [...P.children].find((x) => x.contains(g)), F = u.getBoundingClientRect(), U = gu.getBoundingClientRect();
    const ov = Math.min(F.right, U.right) - Math.max(F.left, U.left) >= 1 && Math.min(F.bottom, U.bottom) - Math.max(F.top, U.top) >= 1;
    const d = document.getElementById(pre + 'def');
    const t = (d.querySelector('[class^="tb-"]') || d).getBoundingClientRect(), hx = t.left + Math.min(30, t.width / 2), hy = t.top + t.height / 2;
    return { float: u.dataset.overlayBlock === 'true', ov, clearText: !u.contains(document.elementFromPoint(hx, hy)) };
  }, { gid, pre, id, fx });
}
const layer = (page, id) => page.evaluate((id) => { const sec = document.querySelector('#canvas .section-block'), P = sec.querySelector('.section-inner') || sec, e = document.getElementById(id);
  const kids = [...P.children], u = kids.find((x) => x.contains(e)) || e;   // 떠 있는 것은 섹션 직속 흐름 밖일 수 있음 → 그 요소 자체 · 부모 안 자리
  return u ? { zl: u.dataset.zLayer ?? null, zi: getComputedStyle(u).zIndex, at: [...u.parentElement.children].indexOf(u) } : null; }, id);
for (const [n, G, pre, key, nm] of [['1', 'G2', 'g2', 'Meta+BracketRight', '⌘] 한 칸 앞'], ['2', 'G2', 'g2', 'Meta+BracketLeft', '⌘[ 한 칸 뒤'], ['3', 'G1', 'g1', 'Meta+BracketRight', '⌘] 한 칸 앞(대조)']]) {
  test(`Z${n} ${n === '3' ? '[대조]' : '★'}${G} 떠 있는 블럭과 겹침 · 칸 기본 글 고름 → ${nm} = 그리드 층 값 무변`, async ({ page }) => {
    const s = await scene(page);
    const gid = pre === 'g2' ? s.g2 : s.g1;
    const f = await floatOver(page, gid, pre);
    expect(f, `[전제] 떠 있는 블럭 · ${G} 단위와 겹침 ≥1px · 칸 A 기본 글 점 안 가림`).toEqual({ float: true, ov: true, clearText: true });
    if (n === '2') {   // ⌘[ 가 드러나려면 그리드가 떠 있는 블럭 위여야 — 저장 키 data-z-layer(바탕 Z1 실측 값 = 위에 그려지는 떠 있는 것 id)를 그리드 단위에 두고 저장·다시 열기 = «그리드가 위인 문서» [전제]
      await page.evaluate(async (gid) => { const sec = document.querySelector('#canvas .section-block'), P = sec.querySelector('.section-inner') || sec; const u = [...P.children].find((x) => x.contains(document.getElementById(gid))); u.dataset.zLayer = 'zF';
        const o = window.serializeProject(); window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }, gid);
      await f2(page);
      const zu = await layer(page, gid), zf = await layer(page, 'zF');
      expect(Number(zu?.zi) > Number(zf?.zi), `[전제] 다시 연 문서 그리드가 떠 있는 블럭 위 (${JSON.stringify(zu)} · ${JSON.stringify(zf)})`).toBe(true);
    }
    const z0 = await layer(page, gid);
    await pickText(page, pre + 'def');
    await page.keyboard.press(key); await f2(page); await f2(page);
    const z1 = await layer(page, gid);
    console.log(`#104 Z${n}`, JSON.stringify({ z0, z1, fz: await layer(page, 'zF') }));
    expect(z1, `★${G} ${nm} 뒤 그리드 층 값 (전 ${JSON.stringify(z0)} → 뒤 ${JSON.stringify(z1)})`).toEqual(z0);
    expect(s.errs).toEqual([]);
  });
}
/* Z4 [지킴] 떠 있는 블럭 둘 중 아래 것 자체 고름(진짜 클릭) ⌘] → ⌘[ = 전처럼 층 바뀜(각 키마다 떠 있는 블럭 또는 그리드 층 값이 바뀜 · 바탕 실측) */
test('Z4 [지킴] 떠 있는 블럭(둘 중 아래 것) 자체 고름 → ⌘] · ⌘[ = 층 바뀜(전처럼)', async ({ page }) => {
  const s = await scene(page);
  const f = await floatOver(page, s.g2, 'g2'), f2b = await floatOver(page, s.g2, 'g2', 'zF2', 0.7);   // 떠 있는 것 둘(zF2 가 zF 와 겹침 · 뒤에 생김)
  expect({ float: f.float, ov: f.ov, float2: f2b.float }, '[전제] 떠 있는 블럭 둘 · G2 겹침').toEqual({ float: true, ov: true, float2: true });
  const pt = await page.evaluate(() => { const r = document.getElementById('zF').getBoundingClientRect(); return [Math.round(r.left + r.width * 0.15), Math.round(r.top + r.height / 2)]; /* 왼쪽 = zF2 안 겹친 자리 */ });
  const on = () => page.evaluate(() => document.getElementById('zF').classList.contains('selected'));
  for (let n = 0; n < 3 && !(await on()); n++) { await page.mouse.click(pt[0], pt[1]); await f2(page); await f2(page); }
  expect(await on(), '[전제] 진짜 클릭으로 떠 있는 블럭 고름').toBe(true);
  const snap = async () => ({ f: await layer(page, 'zF'), f2: await layer(page, 'zF2'), g: await layer(page, s.g2) });
  const a = await snap(); await page.keyboard.press('Meta+BracketRight'); await f2(page); await f2(page);
  const b = await snap(); await page.keyboard.press('Meta+BracketLeft'); await f2(page); await f2(page);
  const c = await snap();
  console.log('#104 Z4', JSON.stringify({ a, b, c }));
  expect({ fwd: JSON.stringify(b) !== JSON.stringify(a), back: JSON.stringify(c) !== JSON.stringify(b) }, `떠 있는 블럭 ⌘] · ⌘[ 각각 층 바뀜 ${JSON.stringify({ a, b, c })}`).toEqual({ fwd: true, back: true });
  expect(s.errs).toEqual([]);
});
