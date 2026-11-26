/* gf-convert-review3.dom.spec.js — 미카사 11판 A(d45da1c34 · 대성 261126) 8 REV ◑ 재현 + 프레임 안 그리드.
 * ❶ S1 자리표시 칸(줄 글 = GRID_CELL_DEFAULT_TEXT «내용을 입력하세요.» · 렌더러 data-is-placeholder) → 바꿈 → 되돌림 = 그 글·표식·섹션 높이 그대로
 *    음성 대조: 진짜 빈 글 줄(text '') 은 빈 채로(새 글 블럭이 rebind 로 안내 글을 채워도)
 * ❷ S8 자유 프레임·stack 프레임 안 그리드(넣을 때 쓰는 자리: position/left/top/폭 px · gridWidth · align-self) → 바꿈(겉 같음) · 호스트를 옮긴 뒤 되돌리면 옮긴 자리 · 모델 같음
 *    음성: 사용자가 폭을 그리드 폭 모델과 다르게 둠 → «프레임 안 자리(폭·위치)» 이유로 거절
 * ❸ S6 숨은 칸 배경 그림(패널로 못 만듦 · 옛 문서 전용) — 옛 문서 dataset 그대로 → 거절 · DOM 무변
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-review3.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
  });
  return errs;
}
const NORM = `(b) => { const m = window.getGridModel(b); return JSON.stringify({ cols: m.cols, rows: m.rows, cells: m.cells, merges: b.dataset.merges || '', gw: b.dataset.gridWidth || '' }); }`;

test('S1 ❶ 자리표시 칸 — 바꿈→되돌림 = 글 «내용을 입력하세요.»·표식·섹션 높이 같음 · 진짜 빈 줄은 빈 채로(음성 대조)', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate((NORM) => {
    const D = window.GRID_CELL_DEFAULT_TEXT, norm = (0, eval)(NORM);
    const { block } = window.addGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: D }] }, { width: 1, lines: [{ type: 'body', text: '' }] }], rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 16 });
    window.renderGridBlock(block);
    const sec = block.closest('.section-block'), h0 = sec.offsetHeight, m0 = norm(block);
    const ph0 = block.querySelectorAll('[data-is-placeholder="true"]').length;
    const f = window.gfConvertGridToFrame(block); if (!f.ok) return { why: f.why };
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    const m = window.getGridModel(back.block);
    return { why: [], sameModel: norm(back.block) === m0, texts: [m.cells[0][0].lines[0].text, m.cells[0][1].lines[0].text], ph: [ph0, back.block.querySelectorAll('[data-is-placeholder="true"]').length], h: [h0, sec.offsetHeight] };
  }, NORM);
  expect(r.why).toEqual([]);
  expect(r.texts).toEqual(['내용을 입력하세요.', '']);
  expect(r.ph[1]).toBe(r.ph[0]);
  expect(r.h[1]).toBe(r.h[0]);
  expect(r.sameModel).toBe(true);
  expect(errs).toEqual([]);
});

const OPTS = { cols: [{ width: 1, lines: [T('h2', '제목')] }, { width: 2, lines: [T('body', '본문 글')] }], rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 12 };
/* 장면 = 앱이 그리드를 프레임에 넣는 길 그대로(addGridBlock 은 늘 섹션 흐름 grid-block.js:3324 · 그리드는 끌어 넣기로만 프레임에 든다):
 *   자유 = block-drag.js:3219-3230 makeAbsolute(absolute·left·top) + window.fitGridWidthToFreeFrame(폭 px·gridWidth) · stack = block-drag.js:3197-3205 블럭 째 붙임 + 정렬 단추 align-self(frame-geometry.js:622) */
const PUT = `(kind, OPTS) => {
  const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec);
  if (kind === 'free') window.addFrameBlock(); else window.addFrameBlock({ fullWidth: true });
  const fr = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop();
  window.deselectAll(); window.selectSection(sec);
  const { row, block } = window.addGridBlock(OPTS);
  if (kind === 'free') { fr.appendChild(block); row.remove(); block.style.position = 'absolute'; block.style.left = '20px'; block.style.top = '30px'; window.fitGridWidthToFreeFrame(block, fr); }
  else { fr.dataset.alignItems = 'center'; fr.appendChild(block); row.remove(); block.style.alignSelf = 'center'; }
  window.rebindAll({ preserveHistory: true });
  return fr;
}`;
for (const [name, kind] of [['자유 프레임', 'free'], ['stack 프레임(가운데 정렬)', 'stack']]) {
  test(`S8 ❷ ${name} 안 그리드 — 바꿈(겉 같음) · 호스트 옮긴 뒤 되돌리면 옮긴 자리 · 모델 같음`, async ({ page }) => {
    const errs = await boot(page);
    const r = await page.evaluate(({ kind, NORM, OPTS, PUT }) => {
      const norm = (0, eval)(NORM);
      const fr = (0, eval)(PUT)(kind, OPTS);
      const b = fr.querySelector(':scope > .grid-block'); if (!b) return { why: ['그리드가 프레임에 안 들어감'] };
      const style0 = b.style.cssText, R = (e) => { const x = e.getBoundingClientRect(); return [x.left, x.top, x.width, x.height].map(Math.round); };
      const box0 = R(b), m0 = norm(b);
      const f = window.gfConvertGridToFrame(b); if (!f.ok) return { why: f.why, style0 };
      const box1 = R(f.host), abs = getComputedStyle(f.host).position === 'absolute';
      if (abs) f.host.style.left = (parseFloat(f.host.style.left) + 30) + 'px';
      const moved = R(f.host);
      const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why, style0 };
      return { why: [], style0, box0, box1, moved, box2: R(back.block), sameModel: norm(back.block) === m0, inFrame: back.block.parentElement === fr, abs };
    }, { kind, NORM, OPTS, PUT });
    expect(r.why, r.style0).toEqual([]);
    r.box1.forEach((v, i) => expect(Math.abs(v - r.box0[i]), `바꿈 겉 ${r.box0} ≠ ${r.box1}`).toBeLessThanOrEqual(1));
    r.box2.forEach((v, i) => expect(Math.abs(v - r.moved[i]), `되돌림 자리 ${r.moved} ≠ ${r.box2}`).toBeLessThanOrEqual(1));
    expect([r.sameModel, r.inFrame]).toEqual([true, true]);
    expect(errs).toEqual([]);
  });
}

test('S8n ❷ 음성 — 자유 프레임 안 그리드 폭을 그리드 폭 모델과 다르게 둠 → «프레임 안 자리(폭·위치)» 거절 · DOM 무변', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(({ OPTS, PUT }) => {
    const fr = (0, eval)(PUT)('free', OPTS);
    const b = fr.querySelector(':scope > .grid-block'); b.style.width = (parseFloat(b.style.width) + 40) + 'px';   // 사용자가 폭만 따로 — 그리드 폭 모델(gridWidth)과 어긋남
    const html = b.outerHTML, x = window.gfConvertGridToFrame(b);
    return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html };
  }, { OPTS, PUT });
  expect(r.ok).toBe(false);
  expect(r.why).toContain('프레임 안 자리(폭·위치)');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});

test('S6 ❸ 옛 문서 픽스처 — 합친 칸 아래 숨은 칸에 배경 그림(패널로 못 만듦 · 저장본 그대로) → 거절 · DOM 무변', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(() => {
    const { block } = window.addGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: '왼' }] }, { width: 1, lines: [{ type: 'body', text: '오른' }] }], rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 0 });
    /* 옛 저장본 꼴 그대로 dataset 에 — (0,0)+(0,1) 합침 · 숨은 (0,1) 에 bgImg(base64 PNG · 렌더러 정규식 통과) */
    block.dataset.cells = JSON.stringify([[{}, { bgImg: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }]]);
    block.dataset.merges = JSON.stringify([{ r: 0, c: 0, rs: 1, cs: 2 }]);
    window.renderGridBlock(block);
    const html = block.outerHTML, x = window.gfConvertGridToFrame(block);
    return { ok: x.ok, why: (x.why || []).join(' '), same: block.isConnected && block.outerHTML === html };
  });
  expect(r.ok).toBe(false);
  expect(r.why).toContain('숨은 칸 배경 그림');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});

for (const [name, clear] of [['자리 꼴 그대로 남김(최악)', false], ['자리 꼴 지움', true]]) {
  test(`S8o ⑴ 호스트를 프레임 «밖»(섹션 흐름)으로 끌어낸 뒤 되돌림 — ${name} · 섹션 블럭에 position·left·top 안 붙음(대성 확인 ⑴)`, async ({ page }) => {
    const errs = await boot(page);
    const r = await page.evaluate(({ OPTS, PUT, clear }) => {
      const fr = (0, eval)(PUT)('free', OPTS);
      const f = window.gfConvertGridToFrame(fr.querySelector(':scope > .grid-block')); if (!f.ok) return { why: f.why };
      const inner = document.querySelector('#canvas .section-block .section-inner');
      inner.appendChild(f.host);   // 섹션 흐름으로 끌어냄
      if (clear) for (const q of ['position', 'left', 'top', 'transform']) f.host.style.removeProperty(q);
      const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
      const b = back.block, cs = getComputedStyle(b);
      return { why: [], pos: cs.position, inl: ['position', 'left', 'top', 'align-self'].map((q) => b.style.getPropertyValue(q)).filter(Boolean), inRow: b.parentElement.classList.contains('row') && b.parentElement.parentElement === inner };
    }, { OPTS, PUT, clear });
    expect(r.why).toEqual([]);
    expect([r.pos === 'absolute', r.inl, r.inRow]).toEqual([false, [], true]);   // 섹션 그리드 계산 position = CSS relative(수지 실측) — absolute 아님 + 인라인 자리 꼴 0
    expect(errs).toEqual([]);
  });
}

/* 미카사 12판 — stack(흐름) 프레임 안 그리드: 쓰는 손 = prop-frame.js:266-273 _convertFreeLayoutToStack(자식마다 position/left/top 비움 · flex-shrink 0 · 좁으면 align-self center + dataset.stackW · 폭 px = _applyStackChildWidths :242)
   ⛔flex 계열 통째 열기 금지 — 그 손이 쓰는 값(flex-shrink 0)만 자리 꼴 · 꼴 밖 값(flex-shrink 1)은 거절 그대로(S8x) */
test('S8s stack 프레임(자유 → stack 단추 = window.__convertFreeLayoutToStack) 안 그리드 — 바꿈(겉 같음) · 되돌림 왕복(flex-shrink·align-self·stackW·모델)', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(({ OPTS, PUT, NORM }) => {
    const norm = (0, eval)(NORM);
    const fr = (0, eval)(PUT)('free', OPTS);
    window.__convertFreeLayoutToStack(fr);
    const b = fr.querySelector(':scope > .grid-block'); if (!b) return { why: ['stack 뒤 그리드 없음'] };
    const pick = (e) => ({ fs: e.style.flexShrink, as: e.style.alignSelf, w: e.style.width, sw: e.dataset.stackW ?? null });
    const R = (e) => { const x = e.getBoundingClientRect(); return [x.left, x.top, x.width, x.height].map(Math.round); };
    const s0 = pick(b), box0 = R(b), m0 = norm(b);
    const f = window.gfConvertGridToFrame(b); if (!f.ok) return { why: f.why, s0 };
    const box1 = R(f.host), sh = pick(f.host);
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why, s0 };
    return { why: [], s0, sh, s2: pick(back.block), box0, box1, box2: R(back.block), same: norm(back.block) === m0, inFrame: back.block.parentElement === fr };
  }, { OPTS, PUT, NORM });
  expect(r.why, JSON.stringify(r.s0)).toEqual([]);
  expect(r.s0.fs, '장면 = stack 단추가 flex-shrink 0 을 씀').toBe('0');
  r.box1.forEach((v, i) => expect(Math.abs(v - r.box0[i]), `바꿈 겉 ${r.box0} ≠ ${r.box1}`).toBeLessThanOrEqual(1));
  r.box2.forEach((v, i) => expect(Math.abs(v - r.box0[i]), `되돌림 겉 ${r.box0} ≠ ${r.box2}`).toBeLessThanOrEqual(1));
  expect([r.sh.fs, r.sh.sw]).toEqual([r.s0.fs, r.s0.sw]);
  expect(r.s2).toEqual(r.s0);
  expect([r.same, r.inFrame]).toEqual([true, true]);
  expect(errs).toEqual([]);
});

test('S8x stack 프레임 안 그리드 flex-shrink 1(쓰는 손 밖 값) — «프레임 안 자리» 거절 · DOM 무변', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(({ OPTS, PUT }) => {
    const fr = (0, eval)(PUT)('free', OPTS); window.__convertFreeLayoutToStack(fr);
    const b = fr.querySelector(':scope > .grid-block'); b.style.flexShrink = '1';
    const html = b.outerHTML, x = window.gfConvertGridToFrame(b);
    return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html };
  }, { OPTS, PUT });
  expect(r.ok).toBe(false);
  expect(r.why).toContain('프레임 안 자리(폭·위치)');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});

test('S8f 픽스처 — 흐름 프레임 안 row > 그리드(끌어 넣기 row 째 block-drag.js:3194-3196 · 패널로 못 만듦) → 바꿈 · 되돌림 모델 같음 · 그 프레임 안', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate(({ OPTS, NORM }) => {
    const norm = (0, eval)(NORM), sec = document.querySelector('#canvas .section-block');
    window.addFrameBlock({ fullWidth: true }); const fr = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop();
    window.deselectAll(); window.selectSection(sec);
    const { row, block } = window.addGridBlock(OPTS); fr.appendChild(row); window.rebindAll({ preserveHistory: true });
    const m0 = norm(block);
    const f = window.gfConvertGridToFrame(block); if (!f.ok) return { why: f.why };
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    return { why: [], same: norm(back.block) === m0, inFrame: fr.contains(back.block), rowInRow: !!back.block.closest('.row .row') };
  }, { OPTS, NORM });
  expect(r.why).toEqual([]);
  expect([r.same, r.inFrame, r.rowInRow]).toEqual([true, true, false]);
  expect(errs).toEqual([]);
});
