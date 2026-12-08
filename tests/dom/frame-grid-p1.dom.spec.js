/* frame-grid-p1.dom.spec.js — 프레임 레이아웃 «그리드» 1단계 코어 (GRID-FRAME-MODE-P1-01 · js/frame-grid.js)
 *
 * 무엇을 잠그나
 *   G1 모양 — 호스트 data-layout=grid · CSS grid track · 칸 = 흐름 프레임(앵커당 하나) · 합친 칸 = span · 잘못된 크기는 던진다
 *   G2 명시 입구 — window.addFrameGrid 가 고른 섹션에 넣고 ⌘Z 한 번에 빠진다 · 레이어 패널에 「그리드」·칸이 보인다
 *   G3 넣기 — 활성 프레임이 «호스트»여도 블럭은 칸으로 간다(호스트 직속 0 = 없는 칸이 안 생긴다)
 *   G4 끌기 — 글자 블럭을 칸 위에 놓으면 그 칸의 자식(글자 틀 째) · 칸 «사이»(간격)에 놓으면 아무 일 없음
 *   G5 저장 왕복 — getSerializedCanvas → 다시 싣기 → rebindAll 뒤 모양·스타일 그대로(로드 때 고침 0 = D1)
 *   G6 ★D6 외관 — 같은 장면(열 1:2:1 · 행 auto/120 · 간격 16/24 · 합친 칸 · 칸 배경·여백) 옛 grid-block 과 새 그리드의
 *      칸 사각형이 같고 픽셀이 같다. 양성대조: 간격 1px 다른 새 그리드는 픽셀이 «달라야» 한다(같으면 이 자가 눈멀었다).
 *   G7 옛 그리드 무변 — 새 모듈이 실려도 옛 grid-block 렌더 바이트가 같다(frame-grid.js 를 404 로 뺀 판과 비교)
 * ⛔앱을 «안» 띄운다(_root-harness bootApp — 헤드리스 크로미움 · 9510 무접촉).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function fresh(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page, opts);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window._activeFrame = null; window.clearHistory?.();
  });
  return errs;
}
const shape = (page, id) => page.evaluate((id) => {
  const h = document.getElementById(id);
  return {
    layout: h.dataset.layout, display: h.style.display, cols: h.style.gridTemplateColumns, rows: h.style.gridTemplateRows,
    gaps: [h.style.columnGap, h.style.rowGap],
    cells: [...h.children].map(k => ({ cell: k.dataset.gridCell, at: [+k.dataset.gr, +k.dataset.gc, +k.dataset.grs, +k.dataset.gcs], row: k.style.gridRow, col: k.style.gridColumn, flow: k.dataset.fullWidth === 'true' && k.dataset.freeLayout !== 'true' })),
  };
}, id);

test('G1 모양 — track · 칸 프레임 · span · 잘못된 크기는 던진다', async ({ page }) => {
  const errs = await fresh(page);
  const r = await page.evaluate(() => {
    const h = window.makeFrameGrid({ cols: [1, 2, '80px'], rows: ['auto', 120], colGap: 16, rowGap: 24, merges: [{ r: 0, c: 1, rs: 2, cs: 2 }, { r: 0, c: 0, rs: 1, cs: 1 }, { r: 1, c: 2, rs: 1, cs: 1 }] });
    h.id = 'fgA'; document.querySelector('.section-inner').appendChild(h);
    const bad = [];
    for (const o of [{ cols: 9 }, { cols: [] }, { cols: ['x'] }, { rows: ['1fr'] }, { rows: 0 }]) { try { window.makeFrameGrid(o); bad.push('통과'); } catch (_) { bad.push('던짐'); } }
    return bad;
  });
  expect(r, '잘못된 크기 다섯 = 다 던진다').toEqual(['던짐', '던짐', '던짐', '던짐', '던짐']);
  const s = await shape(page, 'fgA');
  expect(s.layout).toBe('grid');
  expect(s.display).toBe('grid');
  expect(s.cols).toBe('1fr 2fr 80px');
  expect(s.rows).toBe('auto minmax(120px, auto)');
  expect(s.gaps).toEqual(['16px', '24px']);
  // 2×3 = 6칸 중 합친 칸(0,1 2×2)이 셋을 가린다 → 앵커 3개 · 1×1 «합치기»는 버려진다
  expect(s.cells.map(k => k.at)).toEqual([[0, 0, 1, 1], [0, 1, 2, 2], [1, 0, 1, 1]]);
  expect(s.cells.map(k => [k.row, k.col])).toEqual([['1 / span 1', '1 / span 1'], ['1 / span 2', '2 / span 2'], ['2 / span 1', '1 / span 1']]);
  expect(s.cells.every(k => k.cell === 'true' && k.flow), '칸 = 흐름 프레임').toBe(true);
  expect(await page.evaluate(() => [window.frameLayoutOf(document.getElementById('fgA')), window.frameLayoutOf(document.querySelector('#fgA > .frame-block'))])).toEqual(['grid', 'stack']);
  expect(errs).toEqual([]);
});

test('G2 명시 입구 addFrameGrid — 섹션에 들어가고 ⌘Z 한 번에 빠진다 · 레이어 패널에 보인다', async ({ page }) => {
  const errs = await fresh(page);
  const id = await page.evaluate(() => window.addFrameGrid({ cols: 3, rows: 2 }));
  expect(id).toMatch(/^ss/);
  const st = await page.evaluate((id) => {
    const h = document.getElementById(id);
    return { inSec: !!h.closest('.section-inner'), kids: h.children.length,
      layer: [...document.querySelectorAll('#layer-panel-body *')].map(e => e.childElementCount === 0 ? e.textContent.trim() : '').filter(t => t === 'Grid' || /^칸 \d·\d$/.test(t)) };   // 기대 바뀜: 현빈 13111 90 — 새 그리드 레이어 이름 '그리드' → 'Grid'
  }, id);
  expect(st.inSec).toBe(true);
  expect(st.kids).toBe(6);
  expect(st.layer, '레이어 패널 — 「Grid」 한 줄(현빈 13111 90)').toContain('Grid');
  await page.evaluate(() => window.undo());
  expect(await page.evaluate((id) => !document.getElementById(id), id), '⌘Z 한 번 = 그리드째 빠진다').toBe(true);
  expect(await page.evaluate(() => { window.selectSection(document.querySelector('.section-block')); return window.addFrameGrid({ cols: 9 }); }).catch(e => String(e)), '잘못된 크기는 넣기 전에 던진다').toMatch(/cols must be/);
  expect(errs).toEqual([]);
});

test('G3 넣기 — 활성 프레임이 호스트여도 블럭은 칸으로 · 고른 것이 든 칸으로', async ({ page }) => {
  const errs = await fresh(page);
  const r = await page.evaluate(() => {
    const id = window.addFrameGrid({ cols: 2, rows: 1 }); const h = document.getElementById(id);
    const sec = h.closest('.section-block');
    const put = (af, txt) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = af; window.addTextBlock('body', { content: txt }); window._activeFrame = null; };
    put(h, '호스트로');
    const k1 = h.children[1];
    window.deselectAll();   // 방금 넣은 글자(칸 1)의 선택을 걷는다 — 아래 «칸 2 안의 것»만 골라진 상태로
    const t = document.createElement('div'); k1.appendChild(t); t.className = 'gap-block'; t.classList.add('selected');   // 칸 2 안의 것이 골라진 상태
    window._activeFrame = h; window.addTextBlock('body', { content: '고른 칸으로' }); window._activeFrame = null;
    const where = (txt) => { const tb = [...h.querySelectorAll('.text-block')].find(e => e.textContent.includes(txt)); return tb ? [...h.children].indexOf(tb.closest('[data-grid-cell]')) : -1; };
    return { a: where('호스트로'), b: where('고른 칸으로'), strays: [...h.children].filter(k => k.dataset.gridCell !== 'true').length };
  });
  expect(r).toEqual({ a: 0, b: 1, strays: 0 });
  expect(errs).toEqual([]);
});

/* 리뷰(Evaluator 261123) 블로커 ① — 칸을 «한 번 클릭»(오브젝트 선택)한 채 넣기·붙여넣기 문이 호스트 직속(다음 형제)으로 보냈다 · ③ 호스트를 고른 채면 넣기와 ⌘V 의 답이 갈렸다 */
const pick = (page, which) => page.evaluate((which) => {
  const sec = document.querySelector('.section-block');
  window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
  const id = window.addFrameGrid({ cols: 2, rows: 1 }); const h = document.getElementById(id);
  const target = which === 'cell' ? h.children[1] : h;
  window.deselectAll(); target.classList.add('selected'); window._activeFrame = target;
  const mk = (txt) => { const d = document.createElement('div'); d.className = 'gap-block'; d.dataset.mk = txt; d.style.height = '10px'; return d; };
  window.addTextBlock('body', { content: '툴바 넣기' });
  window.deselectAll(); target.classList.add('selected'); window._activeFrame = target;
  window.insertAfterSelectedAsSibling(sec, mk('붙여넣기'));
  window.deselectAll(); target.classList.add('selected'); window._activeFrame = target;
  window.insertAfterSelected(sec, mk('패널 넣기'));
  const where = (el) => { if (!el) return 'none'; const k = el.closest('[data-grid-cell]'); if (k && h.contains(k)) return 'cell' + [...h.children].indexOf(k); return el.parentElement === h ? 'HOST' : (h.contains(el) ? 'host-inside' : 'outside'); };
  const tb = [...document.querySelectorAll('.text-block')].find(e => e.textContent.includes('툴바 넣기'));
  return { toolbar: where(tb), paste: where(document.querySelector('[data-mk="붙여넣기"]')), panel: where(document.querySelector('[data-mk="패널 넣기"]')), strays: [...h.children].filter(k => k.dataset.gridCell !== 'true').length };
}, which);
test('G3b 칸을 오브젝트로 골랐을 때 — 툴바·붙여넣기·패널 넣기 셋 다 «그 칸 안» · 호스트 직속 0', async ({ page }) => {
  const errs = await fresh(page);
  expect(await pick(page, 'cell')).toEqual({ toolbar: 'cell1', paste: 'cell1', panel: 'cell1', strays: 0 });
  expect(errs).toEqual([]);
});
test('G3c 호스트를 오브젝트로 골랐을 때(H11) — 셋 다 «밖»(다음 형제) · 호스트 직속 0', async ({ page }) => {
  const errs = await fresh(page);
  expect(await pick(page, 'host')).toEqual({ toolbar: 'outside', paste: 'outside', panel: 'outside', strays: 0 });
  expect(errs).toEqual([]);
});

test('G4 끌기 — 글자 블럭을 칸에 놓으면 그 칸 · 칸 사이(간격)는 아무 일 없음', async ({ page }) => {
  const errs = await fresh(page);
  const ids = await page.evaluate(() => {
    const sec = document.querySelector('.section-block');
    window.addTextBlock('body', { content: '끌 글' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = 'tDrag';
    window.deselectAll(); window.selectSection(sec);
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 120, cellPad: 20 });
    const h = document.getElementById(id); h.children[0].appendChild(Object.assign(document.createElement('div'), { className: 'gap-block', style: 'height:80px' }));
    h.children[1].appendChild(Object.assign(document.createElement('div'), { className: 'gap-block', style: 'height:80px' }));
    window.deselectAll(); window._activeFrame = null;
    return { host: id };
  });
  const box = async (q) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; }, q);
  const drag = async (to) => {
    const s = await box('#tDrag');
    await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x + 10, s.y + 10, { steps: 3 });
    const frames2 = () => page.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));   // dragover 는 rAF 로 솎는다 — 두 프레임 기다림(고정 대기 0 · dom-fixed-wait-census)
    await page.mouse.move(to.x, to.y, { steps: 12 }); await frames2(); await page.mouse.move(to.x + 1, to.y); await frames2();
    const started = await page.evaluate(() => !!document.querySelector('.dragging'));   // 리뷰: «안 끌렸어도 초록»을 막는 전제
    await page.mouse.up();
    await page.waitForFunction(() => !document.querySelector('.dragging'));   // 놓기 처리 끝 = 끌기 표식이 걷힘
    return started;
  };
  const owner = () => page.evaluate(() => { const k = document.getElementById('tDrag').closest('[data-grid-cell]'); return k ? [...k.parentElement.children].indexOf(k) : 'sec'; });
  // 칸 사이 — 두 칸 사이 간격(120px)의 가운데
  await waitStableRect(page, `#${ids.host}`);   // 배율 정착 뒤에 잰다 — 묶음에서만 2회 빨강(FLAKY.md G4 · 2026-11-24)
  await waitStableRect(page, '#tDrag');
  const k0 = await box(`#${ids.host} > :nth-child(1)`), k1 = await box(`#${ids.host} > :nth-child(2)`);
  expect(await drag({ x: (k0.r + k1.l) / 2, y: k0.y }), '전제 — 이 제스처에서 끌기가 실제로 시작됐다').toBe(true);
  expect(await owner(), '간격에 놓으면 칸에 안 든다').toBe('sec');
  expect(await page.evaluate((id) => [...document.getElementById(id).children].every(k => k.dataset.gridCell === 'true'), ids.host), '호스트 직속 = 칸뿐').toBe(true);
  expect(await drag({ x: k1.x, y: k1.y }), '전제 — 끌기 시작').toBe(true);
  expect(await owner(), '칸 2 위에 놓으면 칸 2').toBe(1);
  expect(await page.evaluate(() => document.getElementById('tDrag').closest('[data-text-frame]')?.parentElement?.dataset.gridCell), '글자 틀 째 칸의 자식(D5)').toBe('true');
  expect(errs).toEqual([]);
});

test('G5 저장 왕복 — 다시 싣고 rebindAll 뒤 모양·스타일 그대로(로드 때 고침 0)', async ({ page }) => {
  const errs = await fresh(page);
  const id = await page.evaluate(() => window.addFrameGrid({ cols: [1, 2], rows: ['auto', '90px'], colGap: 10, rowGap: 6, merges: [{ r: 0, c: 0, rs: 2, cs: 1 }], cellPad: 8 }));
  const before = await shape(page, id);
  const htmlBefore = await page.evaluate((id) => document.getElementById(id).outerHTML, id);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.innerHTML = window.getSerializedCanvas(); window.rebindAll(); });
  expect(await shape(page, id)).toEqual(before);
  const htmlAfter = await page.evaluate((id) => document.getElementById(id).outerHTML.replace(/ class="([^"]*)"/g, (m, c) => ` class="${c.split(/\s+/).filter(x => x && x !== 'selected').sort().join(' ')}"`), id);
  const norm = htmlBefore.replace(/ class="([^"]*)"/g, (m, c) => ` class="${c.split(/\s+/).filter(x => x && x !== 'selected').sort().join(' ')}"`);
  expect(htmlAfter.replace(/ draggable="[^"]*"/g, ''), '호스트 HTML 이 다시 싣기 전과 같다').toBe(norm.replace(/ draggable="[^"]*"/g, ''));
  expect(errs).toEqual([]);
});

/* ── G6 D6 외관 동등 ───────────────────────────────────────────────── */
const OLD_COLS = JSON.stringify([1, 2, 1].map(w => ({ width: w, bg: '#dfe8f5', padding: 12, lines: [{ type: 'gap', height: 40 }] })));
const OLD_CELLS = JSON.stringify([0, 1].map(() => [0, 1, 2].map(() => ({ lines: [{ type: 'gap', height: 40 }] }))));
async function sceneG6(page, newOpts) {
  return page.evaluate(({ OLD_COLS, OLD_CELLS, newOpts }) => {
    document.querySelectorAll('.g6wrap').forEach(e => e.remove());
    const mk = (top) => { const w = document.createElement('div'); w.className = 'g6wrap'; w.style.cssText = `position:fixed;left:20px;top:${top}px;width:700px;background:#fff;z-index:99999;`; document.body.appendChild(w); return w; };
    const wOld = mk(20), wNew = mk(420);
    const old = document.createElement('div');
    old.className = 'grid-block'; old.id = 'gOld'; old.dataset.type = 'grid';
    Object.assign(old.dataset, { cols: OLD_COLS, cells: OLD_CELLS, rows: JSON.stringify([{ height: 'auto' }, { height: 120 }]), rowGap: '24', colGap: '16', merges: JSON.stringify([{ r: 0, c: 1, rs: 2, cs: 1 }]) });
    wOld.appendChild(old); window.renderGridBlock(old);
    const h = window.makeFrameGrid({ cols: [1, 2, 1], rows: ['auto', 120], colGap: 16, rowGap: 24, merges: [{ r: 0, c: 1, rs: 2, cs: 1 }], cellBg: '#dfe8f5', cellPad: 12, ...newOpts });
    h.id = 'gNew'; wNew.appendChild(h);
    [...h.children].forEach(k => { const g = document.createElement('div'); g.className = 'gap-block'; g.style.height = '40px'; k.appendChild(g); });
    const rel = (box, el) => { const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left, b.top - a.top, b.width, b.height].map(v => Math.round(v * 100) / 100); };
    const inner = old.querySelector('.grd-inner');
    return { old: [...inner.children].map(k => rel(inner, k)), neu: [...h.children].map(k => rel(h, k)), hOld: inner.getBoundingClientRect().height, hNew: h.getBoundingClientRect().height };
  }, { OLD_COLS, OLD_CELLS, newOpts });
}
test('G6 ★D6 외관 — 같은 장면 옛/새 칸 사각형 같음 · 픽셀 같음 · 양성대조(간격 1px 다르면 픽셀 다름)', async ({ page }) => {
  const errs = await fresh(page);
  await page.mouse.move(1490, 1390);
  const g = await sceneG6(page, {});
  expect(g.old.length, '전제 — 옛 칸 5개(2×3 − 합친 칸이 가린 1)').toBe(5);
  expect(g.neu, '칸 사각형(호스트 기준 x·y·w·h)').toEqual(g.old);
  expect(g.hNew).toBe(g.hOld);
  const shotOld = await page.locator('#gOld .grd-inner').screenshot();
  const shotNew = await page.locator('#gNew').screenshot();
  expect(shotNew.equals(shotOld), '픽셀 동등(PNG 바이트)').toBe(true);
  await sceneG6(page, { colGap: 17 });
  const shotCtl = await page.locator('#gNew').screenshot();
  expect(shotCtl.equals(shotOld), '양성대조 — 간격 17 이면 달라야 한다(같으면 자가 눈멀었다)').toBe(false);
  expect(errs).toEqual([]);
});

test('G7 옛 그리드 무변 — frame-grid.js 를 뺀 판과 옛 grid-block 렌더 바이트 같음', async ({ page, browser }) => {
  const render = async (pg) => pg.evaluate(({ OLD_COLS, OLD_CELLS }) => {
    const old = document.createElement('div');
    old.className = 'grid-block'; old.id = 'gOld7'; old.dataset.type = 'grid';
    Object.assign(old.dataset, { cols: OLD_COLS, cells: OLD_CELLS, rows: JSON.stringify([{ height: 'auto' }, { height: 120 }]), rowGap: '24', colGap: '16', merges: JSON.stringify([{ r: 0, c: 1, rs: 2, cs: 1 }]) });
    document.querySelector('.section-inner').appendChild(old); window.renderGridBlock(old);
    return old.outerHTML;
  }, { OLD_COLS, OLD_CELLS });
  const errs = await fresh(page);
  const withMod = await render(page);
  const pg2 = await browser.newPage();
  const errs2 = await fresh(pg2, { overlay: new Map([['/js/frame-grid.js', null]]) });
  expect(await pg2.evaluate(() => typeof window.addFrameGrid), '전제 — 뺀 판엔 새 모듈이 없다').toBe('undefined');
  const without = await render(pg2);
  expect(withMod).toBe(without);
  await pg2.close();
  expect(errs).toEqual([]);
  expect(errs2.filter(e => !/frame-grid/.test(e))).toEqual([]);
});

/* G8 클릭 깊이 = 두 겹(옛 그리드 «블럭 → 줄»과 같은 겹 수) — 칸은 덮개를 자기 몫으로 안 갖는다(css 덮개 규칙의 칸 예외 · P1.5 ①).
 *   프레임 규칙(현빈 B안 261107: 한 번 = 프레임 · 더블클릭 = 진입+자식)을 따른다 ⇒ 누름 = 호스트 · 더블클릭 = 칸 안 글자(칸 겹을 건너뛴다).
 *   양성대조(srv 실측 261124): 칸 예외를 뗀 판(e9a65d6f9 의 css)이면 더블클릭이 «칸»에서 멈춘다(글자까지 세 겹). */
test('G8 클릭 깊이(9470 ①(현빈 12784 · 지디 261207 · 12248 ⓐ 뒤집음)) — 누름 = 호스트 · 더블클릭 = 글자 고름(편집 아님) · 12248 ⓐ 의 «누름 = 칸 안 글자 · 더블클릭 = 바로 편집» 을 옛 기대로 되돌림', async ({ page }) => {
  const errs = await fresh(page);
  const id = await page.evaluate(() => {
    const id = window.addFrameGrid({ cols: 2, rows: 1, cellPad: 16 }); const h = document.getElementById(id);
    window.deselectAll(); window._activeFrame = h.children[1]; window.addTextBlock('body', { content: '칸 글자' });
    window.deselectAll(); window._activeFrame = null;
    [...document.querySelectorAll('.text-block')].find(e => e.textContent.includes('칸 글자')).id = 'tCell';
    return id;
  });
  // 장면 꾸밈의 부드러운 스크롤(addSection block-factory.js:1643 · addTextBlock :587)이 늦게 내려앉아 잰 뒤·누르기 전 40px 뛰던 것(×60 중 3 · DBG scrollTop 2712→2752) — 즉시 스크롤로 끊는다
  await page.evaluate((hid) => document.getElementById(hid).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
  /* 누르는 자리는 «누르기 직전»에 멈춘 사각형으로 다시 잰다 — 첫 누름이 패널을 열어 캔버스가 움직인다(옛 좌표로 누르면 섹션 여백을 누른다 · 실측) */
  const at = async () => { const r = await waitStableRect(page, '#tCell'); return { x: r.left + 8, y: r.cy }; };
  let pt = await at();
  const picked = () => page.evaluate((hid) => { const s = [...document.querySelectorAll('#canvas .selected')].filter(e => !e.classList.contains('section-block')); /* 섹션 표식은 «고른 블럭»이 아니다 */ return s.map(e => e.id === hid ? 'host' : e.dataset.gridCell === 'true' ? 'cell' : e.classList.contains('text-block') ? 'text' : (e.className || '').split(' ')[0]); }, id);
  // ×20 규칙(지디 261204) — 실패 때만 DBG: 누르기 직전 elementFromPoint · 이벤트마다 e.target · tCell 사각형 앞뒤 · #canvas-wrap scrollTop
  const pre = await page.evaluate(({ x, y }) => { const d = (e) => (e ? `${e.id || '-'}.${String(e.className).split(' ').slice(0, 2).join('.')}` : 'null');
    const R = () => { const b = document.getElementById('tCell').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.bottom), document.getElementById('canvas-wrap')?.scrollTop, window.currentZoom]; };
    window.__g8 = []; for (const t of ['pointerdown', 'click']) window.addEventListener(t, (e) => window.__g8.push(`${t}:${d(e.target)}`), true);
    window.__g8R = R; return { at: d(document.elementFromPoint(x, y)), r: R() }; }, pt);
  await page.mouse.click(pt.x, pt.y);
  await page.waitForFunction(() => !!document.querySelector('#canvas .selected:not(.section-block)'));
  const first = await picked();
  if (JSON.stringify(first) !== '["host"]') console.log('DBG G8', JSON.stringify({ pt, pre, post: await page.evaluate(() => window.__g8R()), ev: await page.evaluate(() => window.__g8), first }));
  expect(first, '첫 누름 = 호스트(9470 ① · 12248 ⓐ 기대 = 칸 안 글자)').toEqual(['host']);
  pt = await at();
  await page.mouse.dblclick(pt.x, pt.y);
  await page.waitForFunction(() => !!document.querySelector('#tCell.selected'));   // (가) = 편집 안 옴 → 안 올 «편집»을 기다리면 30초(지혜맥 9ddcbbdb5 G8) · 오는 것(글자 고름)을 기다림
  await page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
  expect(await picked(), '더블클릭 뒤에도 글자').toContain('text');
  expect(await page.evaluate(() => !!document.querySelector('#canvas .editing') || !!document.activeElement?.isContentEditable), '더블클릭 = 고름만(9470 ⓑ (가) · 12248 ⓐ 기대 = 바로 편집)').toBe(false);
  expect(errs).toEqual([]);
});
