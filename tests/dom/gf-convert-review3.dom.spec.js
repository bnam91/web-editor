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
for (const [name, mk] of [
  ['자유 프레임', '() => window.addFrameBlock()'],
  ['stack 프레임(가운데 정렬)', '() => { window.addFrameBlock({ fullWidth: true }); const f = [...document.querySelectorAll("#canvas .frame-block:not([data-text-frame])")].pop(); f.dataset.alignItems = "center"; return f; }'],
]) {
  test(`S8 ❷ ${name} 안 그리드 — 바꿈(겉 같음) · 호스트 옮긴 뒤 되돌리면 옮긴 자리 · 모델 같음`, async ({ page }) => {
    const errs = await boot(page);
    const r = await page.evaluate(({ mk, NORM, OPTS }) => {
      const norm = (0, eval)(NORM);
      const made = (0, eval)(mk)(); const fr = made && made.classList ? made : [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop();
      window.deselectAll(); window._activeFrame = fr; window.addGridBlock(OPTS); window._activeFrame = null;
      const b = fr.querySelector('.grid-block'); if (!b) return { why: ['그리드가 프레임에 안 들어감'] };
      const style0 = b.style.cssText, R = (e) => { const x = e.getBoundingClientRect(); return [x.left, x.top, x.width, x.height].map(Math.round); };
      const box0 = R(b), m0 = norm(b);
      const f = window.gfConvertGridToFrame(b); if (!f.ok) return { why: f.why, style0 };
      const box1 = R(f.host), abs = getComputedStyle(f.host).position === 'absolute';
      if (abs) f.host.style.left = (parseFloat(f.host.style.left) + 30) + 'px';
      const moved = R(f.host);
      const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why, style0 };
      return { why: [], style0, box0, box1, moved, box2: R(back.block), sameModel: norm(back.block) === m0, inFrame: back.block.parentElement === fr, abs };
    }, { mk, NORM, OPTS });
    expect(r.why, r.style0).toEqual([]);
    r.box1.forEach((v, i) => expect(Math.abs(v - r.box0[i]), `바꿈 겉 ${r.box0} ≠ ${r.box1}`).toBeLessThanOrEqual(1));
    r.box2.forEach((v, i) => expect(Math.abs(v - r.moved[i]), `되돌림 자리 ${r.moved} ≠ ${r.box2}`).toBeLessThanOrEqual(1));
    expect([r.sameModel, r.inFrame]).toEqual([true, true]);
    expect(errs).toEqual([]);
  });
}

test('S8n ❷ 음성 — 자유 프레임 안 그리드 폭을 그리드 폭 모델과 다르게 둠 → «프레임 안 자리(폭·위치)» 거절 · DOM 무변', async ({ page }) => {
  const errs = await boot(page);
  const r = await page.evaluate((OPTS) => {
    const fr = window.addFrameBlock() || [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop();
    window.deselectAll(); window._activeFrame = fr; window.addGridBlock(OPTS); window._activeFrame = null;
    const b = fr.querySelector('.grid-block'); b.style.width = (parseFloat(b.style.width) + 40) + 'px';
    const html = b.outerHTML, x = window.gfConvertGridToFrame(b);
    return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html };
  }, OPTS);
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
