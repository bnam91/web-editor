/* 397 UNDO-RESTORE-REBIND-PERF-01 — 혼자 판 ⌘Z/⌘⇧Z 가 «바뀐 섹션만» 간다(그림 든 섹션·안 바뀐 섹션은 라이브 요소 그대로).
 * ★빨강(고치기 전 = 캔버스 통째 innerHTML): «안 바뀐 섹션 요소·그림 요소가 ⌘Z 뒤에도 같은 요소» 단언(★표) — 통째 복원은 전부 새 요소라 빨강.
 * 지킴(고치기 전도 초록이어야): 문서 바이트(getSerializedCanvas) = 고치기 전/후 · 섹션 넣기·지우기·순서·여러 섹션·그리드·연결선(data-ref-links) 왕복.
 * ③ 안전길: 복원 도중 «안 간» 섹션이 바뀌면 통째 복원으로 다시(fallbacks 셈) · 섹션 자리가 없는 판(캔버스 직계 글 노드) = 옛 길.
 * 큰 사본: UNDO_BIG=<프로젝트 json 경로> 일 때만(사본은 커밋 안 함) — 시간·바이트·요소 그대로를 찍는다. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { bootApp } = require('./_root-harness.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  await page.evaluate((PNG) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    /* index.html 의 #canvas 빈칸 글 노드 — 실앱은 열기·탭 바꿈이 innerHTML 을 갈아 없지만 하네스엔 남아 섹션 자리가 안 생겼다(c99 탐침 snull) */
    [...c.childNodes].filter((n) => n.nodeType === 3).forEach((n) => n.remove());
    /* 섹션 번호 = 앱이 다시 매기는 값(1~4) — 같은 "1" 이면 ⌘Z 가 번호를 고쳐 안 간 섹션 바이트가 바뀌어 안전길로 떨어진다(c93 실측) */
    const sec = (id, inner, attrs = '') => `<div class="section-block" id="${id}" data-section="${id.slice(-1)}"${attrs}><div class="section-hitzone"></div><div class="section-inner" style="padding-left: 32px; padding-right: 32px;">${inner}</div></div>`;
    const text = (id, t) => `<div class="row" data-layout="stack"><div class="text-block" data-type="text" id="${id}"><div class="tb-body" contenteditable="false">${t}</div></div></div>`;
    const asset = `<div class="row" data-layout="stack"><div class="asset-block has-image" id="u397img" data-align="center"><div class="asset-img-clip"><img class="asset-img" src="${PNG}"></div></div></div>`;
    c.insertAdjacentHTML('beforeend', sec('u397s1', text('u397t1', '하나')) + sec('u397s2', asset)
      + sec('u397s3', '<div class="row" data-layout="stack" id="u397grow"></div>') + sec('u397s4', text('u397t4', '넷'), ' data-ref-links="sp_u397:1"'));
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: 'A' }] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }] });
    g.id = 'u397g';
    document.getElementById('u397grow').appendChild(g);
    window.rebindAll();
    window.deselectAll();
  }, PNG);
  await settle(page);
  await page.evaluate(() => window.clearHistory());
}
/* 다시 그리기가 한 프레임 뒤에 쓰는 몫까지 가라앉힌다 — 직렬화가 두 프레임 연속 같을 때까지(고정 대기 없음) */
async function settle(page) {
  await page.evaluate(async () => {
    let prev = null;
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => requestAnimationFrame(() => r()));
      const cur = window.getSerializedCanvas();
      if (cur === prev) return;
      prev = cur;
    }
  });
}
const ser = (page) => page.evaluate(() => window.getSerializedCanvas());
const stats = (page) => page.evaluate(() => window.getSectionRestoreStats());
const order = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas > .section-block')].map((s) => s.id));
/* 요소 «같음» 표 — ids 의 지금 요소를 window 에 쥐고, 나중에 같은 요소인지 본다 */
const grab = (page, ids) => page.evaluate((ids) => { window.__u397 = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)])); }, ids);
const same = (page) => page.evaluate(() => Object.fromEntries(Object.entries(window.__u397).map(([id, el]) => [id, document.getElementById(id) === el])));
const allTrue = (o) => Object.fromEntries(Object.keys(o).map((k) => [k, true]));
async function undo(page) { await page.evaluate(() => window.undo()); await settle(page); }
async function redo(page) { await page.evaluate(() => window.redo()); await settle(page); }

test('U1 ★글 한 섹션 고침 → ⌘Z = 그 섹션만 갈림(그림·다른 섹션 요소 그대로) · 바이트 = 고치기 전 · ⌘⇧Z = 고친 뒤', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await grab(page, ['u397s2', 'u397s3', 'u397s4', 'u397img', 'u397g']);
  await page.evaluate(() => { document.querySelector('#u397t1 .tb-body').textContent = '하나 고침'; window.pushHistory('397 글'); });
  const b1 = await ser(page);
  expect(b1, '[전제] 고침이 바이트를 바꿈').not.toBe(b0);
  await undo(page);
  expect(await page.evaluate(() => document.querySelector('#u397t1 .tb-body').textContent)).toBe('하나');
  const s = await same(page);
  expect(s, '★안 바뀐 섹션·그림·그리드 요소 = ⌘Z 전과 같은 요소').toEqual(allTrue(s));
  expect(await ser(page), '문서 바이트 = 고치기 전').toBe(b0);
  expect(await stats(page)).toEqual({ restores: 1, fallbacks: 0 });
  await redo(page);
  expect(await same(page), '★⌘⇧Z 도 같은 요소').toEqual(allTrue(s));
  expect(await ser(page), '⌘⇧Z 바이트 = 고친 뒤').toBe(b1);
  expect(await stats(page)).toEqual({ restores: 2, fallbacks: 0 });
});

test('U2 섹션 넣기(addSection) ⌘Z/⌘⇧Z 바이트 왕복 · ★옛 섹션 요소 그대로', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await grab(page, ['u397s1', 'u397s2', 'u397s3', 'u397s4']);
  await page.evaluate(() => { window.addSection(); });
  await settle(page);
  const b1 = await ser(page);
  expect((await order(page)).length, '[전제] 섹션 하나 늘어남').toBe(5);
  await undo(page);
  expect(await order(page)).toEqual(['u397s1', 'u397s2', 'u397s3', 'u397s4']);
  expect(await ser(page)).toBe(b0);
  const s = await same(page);
  expect(s, '★옛 섹션 요소 그대로').toEqual(allTrue(s));
  await redo(page);
  expect((await order(page)).length).toBe(5);
  expect(await ser(page)).toBe(b1);
  expect((await stats(page)).fallbacks).toBe(0);
});

test('U3 그리드 섹션 지우기 ⌘Z = 그 섹션 새로 · 그리드 다시 묶임 · 바이트 왕복', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await grab(page, ['u397s1', 'u397s2', 'u397s4']);
  /* 앱 길 그대로(editor.js deleteSection = 앞 push · 지움 · buildLayerPanel 번호 다시) — 손으로 지우고 뒤 push 하면 번호가 낡은 칸이 쌓여(앱엔 없는 꼴) 안전길로 빠졌다(c104t U3 fallbacks 1) */
  await page.evaluate(() => { if (window.deleteSection('u397s3') === false) throw new Error('[전제] deleteSection'); });
  const b1 = await ser(page);
  await undo(page);
  expect(await order(page)).toEqual(['u397s1', 'u397s2', 'u397s3', 'u397s4']);
  expect(await page.evaluate(() => document.getElementById('u397g')?._blockBound === true), '돌아온 그리드 = bindBlock 지남').toBe(true);
  expect(await ser(page)).toBe(b0);
  const s = await same(page);
  expect(s, '★다른 섹션 요소 그대로').toEqual(allTrue(s));
  await redo(page);
  expect(await order(page)).toEqual(['u397s1', 'u397s2', 'u397s4']);
  expect(await ser(page)).toBe(b1);
  expect((await stats(page)).fallbacks).toBe(0);
});

test('U4 섹션 순서 바꿈 ⌘Z/⌘⇧Z = 순서 왕복 · ★네 섹션 다 같은 요소(옮기기만)', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await grab(page, ['u397s1', 'u397s2', 'u397s3', 'u397s4', 'u397img']);
  /* 앱 길 그대로(editor.js moveSection = 앞 push · 옮김 · buildLayerPanel) — U3 와 같은 까닭(c104t U4 fallbacks 1) */
  await page.evaluate(() => { window.moveSection('u397s4', { beforeId: 'u397s1' }); });
  const b1 = await ser(page);
  await undo(page);
  expect(await order(page)).toEqual(['u397s1', 'u397s2', 'u397s3', 'u397s4']);
  expect(await ser(page)).toBe(b0);
  const s = await same(page);
  expect(s, '★순서만 바뀐 ⌘Z = 새 요소 0').toEqual(allTrue(s));
  await redo(page);
  expect(await order(page)).toEqual(['u397s4', 'u397s1', 'u397s2', 'u397s3']);
  expect(await ser(page)).toBe(b1);
  expect(await stats(page)).toEqual({ restores: 2, fallbacks: 0 });
});

test('U5 여러 섹션 한 번에 고침(1·4 · 4 는 연결선 섹션) ⌘Z/⌘⇧Z 바이트 왕복 · data-ref-links 그대로 · ★2·3 요소 그대로', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await grab(page, ['u397s2', 'u397s3', 'u397img']);
  await page.evaluate(() => {
    document.querySelector('#u397t1 .tb-body').textContent = '하나 둘';
    document.querySelector('#u397t4 .tb-body').textContent = '넷 둘';
    window.pushHistory('397 여럿');
  });
  const b1 = await ser(page);
  await undo(page);
  expect(await ser(page)).toBe(b0);
  expect(await page.evaluate(() => document.getElementById('u397s4').dataset.refLinks)).toBe('sp_u397:1');
  const s = await same(page);
  expect(s).toEqual(allTrue(s));
  await redo(page);
  expect(await ser(page)).toBe(b1);
  expect(await page.evaluate(() => document.getElementById('u397s4').dataset.refLinks)).toBe('sp_u397:1');
  expect((await stats(page)).fallbacks).toBe(0);
});

test('U6 그리드 고침(updateGridBlock) ⌘Z/⌘⇧Z 바이트 왕복 · 돌아온 그리드 다시 묶임 · ★다른 섹션 그대로', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await grab(page, ['u397s1', 'u397s2', 'u397s4']);
  await page.evaluate(() => window.updateGridBlock('u397g', { gap: 24 }));
  await settle(page);
  const b1 = await ser(page);
  expect(b1, '[전제] 그리드 고침이 바이트를 바꿈').not.toBe(b0);
  await undo(page);
  expect(await ser(page)).toBe(b0);
  expect(await page.evaluate(() => document.getElementById('u397g')?._blockBound === true)).toBe(true);
  const s = await same(page);
  expect(s).toEqual(allTrue(s));
  await redo(page);
  expect(await ser(page)).toBe(b1);
  expect((await stats(page)).fallbacks).toBe(0);
});

test('U7 ③안전길 — 복원 도중 «안 간» 섹션이 바뀌면 통째 복원으로 다시 · 바이트 = 고치기 전', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await page.evaluate(() => { document.querySelector('#u397t1 .tb-body').textContent = '하나 고침'; window.pushHistory('397 글'); });
  await page.evaluate(() => {
    const orig = window.deselectAll;
    let once = true;
    window.deselectAll = function () { if (once) { once = false; document.getElementById('u397s2').setAttribute('data-u397-drift', '1'); } return orig.apply(this, arguments); };
    try { window.undo(); } finally { window.deselectAll = orig; }
  });
  await settle(page);
  expect(await stats(page)).toEqual({ restores: 0, fallbacks: 1 });
  expect(await page.evaluate(() => document.getElementById('u397s2').hasAttribute('data-u397-drift')), '통째 복원이 끼어든 바뀜을 걷음').toBe(false);
  expect(await ser(page)).toBe(b0);
});

test('U8 섹션 자리 없는 판(캔버스 직계 글 노드) = 옛 길(통째) · 바이트 = 고치기 전', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => { document.getElementById('canvas').appendChild(document.createTextNode(' ')); });
  await settle(page);
  await page.evaluate(() => window.clearHistory());
  const b0 = await ser(page);
  await page.evaluate(() => { document.querySelector('#u397t1 .tb-body').textContent = '하나 고침'; window.pushHistory('397 글'); });
  await undo(page);
  expect(await ser(page)).toBe(b0);
  expect(await stats(page)).toEqual({ restores: 0, fallbacks: 0 });
});

/* 리뷰 ① — 둘째 걸음부터 통째로 빠지면(복원 결과 바이트 = 칸 → 다시 찍기 건너뜀 → 칸 세대 낡음) 섹션 길 수 < 걸음 수 */
test('U10 ⌘Z×3 · ⌘⇧Z×3 사슬 = 걸음마다 섹션 길(restores = 6 · fallbacks 0) · 걸음마다 바이트', async ({ page }) => {
  await setup(page);
  const b = [await ser(page)];
  for (const t of ['하나 1', '하나 2', '하나 3']) {
    await page.evaluate((t) => { document.querySelector('#u397t1 .tb-body').textContent = t; window.pushHistory('397 사슬'); }, t);
    b.push(await ser(page));
  }
  await grab(page, ['u397s2', 'u397s3', 'u397s4', 'u397img', 'u397g']);
  for (let i = 2; i >= 0; i--) { await undo(page); expect(await ser(page), `⌘Z → b${i}`).toBe(b[i]); }
  for (let i = 1; i <= 3; i++) { await redo(page); expect(await ser(page), `⌘⇧Z → b${i}`).toBe(b[i]); }
  const s = await same(page);
  expect(s, '★안 바뀐 섹션 요소 그대로').toEqual(allTrue(s));
  expect(await stats(page), '★걸음 수 = 섹션 길 수').toEqual({ restores: 6, fallbacks: 0 });
});

/* 리뷰 ③ — #canvas 직계 UI 장식(.drop-indicator)은 통째 복원처럼 섹션 길에서도 걷혀야 한다 */
test('U11 #canvas 직계 UI 장식 = 섹션 길 ⌘Z 뒤 없음 · 순서·바이트 그대로', async ({ page }) => {
  await setup(page);
  const b0 = await ser(page);
  await page.evaluate(() => { document.querySelector('#u397t1 .tb-body').textContent = '하나 고침'; window.pushHistory('397 글'); });
  await page.evaluate(() => { const d = document.createElement('div'); d.className = 'drop-indicator'; document.getElementById('canvas').prepend(d); });
  await undo(page);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas > .drop-indicator').length), '★장식 걷힘').toBe(0);
  expect(await order(page)).toEqual(['u397s1', 'u397s2', 'u397s3', 'u397s4']);
  expect(await ser(page)).toBe(b0);
  expect(await stats(page), '[전제] 섹션 길을 탔다').toEqual({ restores: 1, fallbacks: 0 });
});

test('U9 큰 사본(UNDO_BIG) — 글 섹션 고침 ⌘Z 시간 · 바이트 = 고치기 전 · ★그림 요소 그대로', async ({ page }) => {
  test.skip(!process.env.UNDO_BIG, 'UNDO_BIG 없음(사본은 커밋 안 함)');
  test.setTimeout(600000);
  await bootApp(page);
  const txt = fs.readFileSync(process.env.UNDO_BIG, 'utf8');
  await page.evaluate(async (txt) => { window.applyProjectData(JSON.parse(txt)); }, txt);
  await settle(page);
  const r = await page.evaluate(async () => {
    const out = [];
    for (let k = 0; k < 2; k++) {
      const tb = [...document.querySelectorAll('#canvas > .section-block .text-block')][k];
      const inner = tb.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label') || tb;
      const imgs = [...document.querySelectorAll('#canvas img')];
      window.pushHistory('397 큰 전');
      const b0 = window.getSerializedCanvas();
      inner.textContent += ' 397';
      window.pushHistory('397 큰 글');
      const t0 = performance.now();
      window.undo();
      const ms = Math.round(performance.now() - t0);
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
      const frame = Math.round(performance.now() - t0);
      out.push({ ms, frame, bytesSame: window.getSerializedCanvas() === b0, imgsSame: imgs.every((im) => im.isConnected), imgs: imgs.length });
    }
    return { out, stats: window.getSectionRestoreStats() };
  });
  console.log('U397BIG', JSON.stringify(r));
  for (const o of r.out) { expect(o.bytesSame, '바이트 = 고치기 전').toBe(true); expect(o.imgsSame, '★그림 요소 그대로').toBe(true); }
  expect(r.stats.fallbacks).toBe(0);
});
