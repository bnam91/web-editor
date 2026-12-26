/* ng-rowwrapped-cell-blockops-104-red-b — 0.9.16 104 NEWGRID-ROWWRAPPED-CELL-BLOCK-OPS-WHOLE-GRID-01 빨 먼저(지디 판 261226 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 45baf82b7 · f0f3db22a)
 *   원문(지디): 다시 넣은(row 로 감싸진) 새 그리드의 칸 글을 고르고 맨 앞으로/맨 뒤로(⇧⌘] / ⇧⌘[) = 그리드가 통째로 섹션 맨 앞/끝으로 감
 *     · Figma 기준 = 칸 안 블럭은 칸 안 형제 사이에서만 · 그리드 통째 안 움직임 · 덧(지디): 한 칸 앞/뒤(⌘[ ⌘]) 도 칸·섹션 무변(이번에 안 바꿈)
 *   갈림(탑-b 261226 · 245 재현): 새 그리드 칸에 처음부터 있는 «기본 글» 을 고르면 통째 · 글 넣기 단추로 «넣은 글» 은 안 움직임
 *   ★설계 안 받음 — 겉 행동만 · 저장·넣기 = saveAsTemplate → insertTemplate(#99 장면 길 · 저장소 = 메모리 가짜) · 키 = page.keyboard.press(합성 · 진짜 ⌘ 0) · 고정 대기 0
 *   장면: 섹션 · 갓 그리드 G1 = «그리드(새)» 단추 진짜 클릭(칸 A = 기본 글 그대로 + 넣은 글 «넣은 글» 하나) → 저장·다시 넣기 = G2(row 감쌈 [전제]) · 칸 밖 글 tFree · 맨 끝 글 tEnd
 *   R1~R4 ★G2 칸 A 기본 글 진짜 클릭 고름 → ⇧⌘[ · ⇧⌘] · ⌘[ · ⌘] = 그리드 섹션 자리 무변(바탕 빨 = 통째 옮김)
 *   G1a~d [대조] 갓 그리드 G1 같은 장면·같은 키 = 그리드 무변
 *   K1·K2 [지킴] 칸 밖 보통 글 ⇧⌘] = 섹션 맨 끝 · ⇧⌘[ = 섹션 맨 앞(전처럼 · 바탕 실측)
 *   칸 안 순서 기대값 = 지디 판 뒤 덧(지금 단언 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ADDED = '넣은 글';

async function scene(page) {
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
  const s = await page.evaluate(async (ADDED) => {
    const c = document.getElementById('canvas'); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null; };
    const newText = (content, into = null) => { reset(); if (into) window._activeFrame = into; const b = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); return [...document.querySelectorAll('.text-block')].find((e) => !b.has(e)); };
    const cellsOf = (g) => (g ? [...g.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)) : []);
    const g1 = document.querySelector('.frame-block[data-layout="grid"]');
    const def0 = [...cellsOf(g1)[0].querySelectorAll('.text-block')].length;   // 기본 글 = 그리드 만들 때 칸 안 글(그대로 둠)
    newText(ADDED, cellsOf(g1)[0]);
    reset(); await window.saveAsTemplate(g1, 'ng104-grid', '기타', '', [], 'subsection');
    const tpl = window.loadTemplates().find((t) => t.name === 'ng104-grid');
    const hosts0 = new Set([...document.querySelectorAll('.frame-block[data-layout="grid"]')]);
    reset(); await window.insertTemplate(tpl);
    const g2 = [...document.querySelectorAll('.frame-block[data-layout="grid"]')].find((h) => !hosts0.has(h));
    const mark = (g, pre) => { const ts = [...(cellsOf(g)[0]?.querySelectorAll('.text-block') || [])];
      const d = ts.find((t) => (t.innerText || '').trim() !== ADDED), a = ts.find((t) => (t.innerText || '').trim() === ADDED);
      if (d) d.id = pre + 'def'; if (a) a.id = pre + 'add'; return { n: ts.length, def: !!d, add: !!a }; };
    const m1 = mark(g1, 'g1'), m2 = mark(g2, 'g2');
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
  }, ADDED);
  await f2(page);
  expect({ def0: s.def0 >= 1, m1: s.m1, m2: s.m2, wrapped: s.wrapped, mid: s.mid }, '[전제] 갓 그리드 칸 A 기본 글 있음 · G1·G2 칸 A = 기본 글 + 넣은 글 · G2 row 감쌈(원문 꼴) · G1·G2 섹션 맨 앞·맨 끝 아님')
    .toEqual({ def0: true, m1: { n: 2, def: true, add: true }, m2: { n: 2, def: true, add: true }, wrapped: true, mid: true });
  return { errs, ...s };
}
/* 섹션 직속 단위(그 요소를 담은 section-inner 자식) 자리 */
const order = (page, ids) => page.evaluate((ids) => { const sec = document.querySelector('#canvas .section-block'); const P = sec.querySelector('.section-inner') || sec;
  const kids = [...P.children]; return ids.map((id) => { const e = document.getElementById(id); return e ? kids.findIndex((k) => k.contains(e)) : -9; }); }, ids);
/* 글 고름 = 진짜 클릭 ≤3(그리드 → 칸 → 글 · #99 와 같은 손 · 점 매번 다시 잼) */
async function pickText(page, id) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), id); await f2(page);
  const pt = () => page.evaluate((id) => { const t = document.getElementById(id), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(); return [Math.round(q.left + Math.min(30, q.width / 2)), Math.round(q.top + q.height / 2)]; }, id);
  const on = () => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id);
  for (let n = 0; n < 3 && !(await on()); n++) { const [x, y] = await pt(); await page.mouse.click(x, y); await f2(page); await f2(page); }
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
