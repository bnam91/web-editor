/* parity5-free-frame-grid-width.dom.spec.js — PARITY 5(미카사 QA-PARITY-3240 줄 5 · 지디 판 261213 «목표 = 573») · f3 · 빨 먼저 · 앱 0
 *   무엇: 자유배치 프레임(data-free-layout) 안에 넣은 그리드 폭 = 프레임 안쪽 폭 × 0.8(GRID_FREE_FRAME_FILL · grid-block.js:929 fitGridWidthToFreeFrame)
 *     — 폭 = 프레임 폭이면 끌기 죔 범위 [0,0] = «수직만»(F3 · 현빈) · 옛 그리드는 0.9.14 부터 이 규칙(실측 ffb3db993 · 63e0cfe4c 둘 다 573) · 새 그리드(frame-grid 호스트)는 안 탐 = 716(같은 두 판 실측).
 *   넣는 길 = 프레임의 받기 몸 ss._acceptIntoFrame(레이어 «Frame» 줄 놓기 _bindLayerInto 가 부르는 것 · 미카사 실클릭 길)
 *   칸(옛 그리드 = 대조 · 새 그리드 = 빨): ① 넣기 = 안쪽×0.8 ② 다른 자유 프레임으로 = 그 프레임 안쪽×0.8 ③ 흐름 프레임으로 = 그 안쪽 100%
 *     ④ 손으로 정한 폭(패널 숫자 칸)은 다른 자유 프레임으로 옮겨도 그대로 ⑤ 양성대조 — 규칙 함수를 끈 판에서 옛 그리드 ① 이 빨(자가 본다)
 *   ⛔기대 값 = 옛 그리드 실측(f5 PARITY5-READ 37d12b25 · 고칠 손 f5) · 툴바로 자유 프레임 안에 바로 넣기 = 딴 줄(f5 권 · 지디 판 거리) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SEC = `<div class="section-block" id="sF" data-section="1" data-name="sF"><div class="section-hitzone"></div><div class="section-inner" id="innerF">
  <div class="gap-block" data-type="gap" style="height:30px"></div>
  <div class="frame-block" id="frA" data-free-layout="true" style="position:relative;width:716px;height:420px;margin:0 auto;background:#f4f4f8"></div>
  <div class="gap-block" data-type="gap" style="height:20px"></div>
  <div class="frame-block" id="frB" data-free-layout="true" style="position:relative;width:600px;height:420px;margin:0 auto;background:#f8f4f4"></div>
  <div class="gap-block" data-type="gap" style="height:20px"></div>
  <div class="frame-block" id="frC" style="width:716px;margin:0 auto;background:#f4f8f4"></div>
  <div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`;

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await bootApp(page);
  await page.evaluate((html) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });   // 새 그리드 만들기 = admin(frameGridCreateOk)
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  }, SEC);
  expect(await page.evaluate(() => window.currentZoom), '전제 — 배율 100%').toBe(100);
  return errs;
}
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* 흐름(섹션)에 하나 넣고 그 id */
const make = (page, kind) => page.evaluate((kind) => {
  const sec = document.getElementById('sF'); window.selectSection(sec); window._activeFrame = null;
  const fr = (id) => document.getElementById(id);
  if (kind === 'old') { window.addGridBlock({ cols: [{ lines: [{ type: 'body', text: 'A' }] }, { lines: [{ type: 'body', text: 'B' }] }] });
    return [...sec.querySelectorAll('.grid-block')].find((g) => !['frA', 'frB', 'frC'].some((f) => fr(f).contains(g))).id; }
  const h = window.addFrameGrid({ cols: 2, rows: 2 }); return typeof h === 'string' ? h : h?.id;
}, kind);
/* 받기 몸으로 넣기 — 옮기는 단위 = 그 프레임 직계(옛 그리드 = 감싼 row · 새 그리드 = 호스트) */
const into = async (page, frId, id) => {
  const ok = await page.evaluate(({ frId, id }) => {
    const el = document.getElementById(id); const fr = document.getElementById(frId);
    let u = el; const p = el.closest('.row'); if (p && !p.contains(fr)) u = p;
    return fr._acceptIntoFrame ? fr._acceptIntoFrame(u, null) : 'no-accept';
  }, { frId, id });
  await raf2(page);
  expect(ok, `전제: ${frId} 받기 몸이 받았다`).toBe(true);
};
const geo = (page, frId, id) => page.evaluate(({ frId, id }) => {
  const el = document.getElementById(id), fr = document.getElementById(frId);
  return { inFrame: fr.contains(el), w: el.offsetWidth, fcw: fr.clientWidth };
}, { frId, id });
const W80 = (fcw) => Math.round(fcw * 0.8);   // grid-block.js GRID_FREE_FRAME_FILL 과 같은 수(규칙 정본 = 그 파일 · 여기는 기대)

for (const kind of ['old', 'new']) {
  const tag = kind === 'old' ? '[옛 그리드 · 대조]' : '[새 그리드]';
  test(`P5-1 ${tag} 자유 프레임에 넣으면 폭 = 안쪽 × 0.8`, async ({ page }) => {
    const errs = await scene(page); const id = await make(page, kind);
    await into(page, 'frA', id); const g = await geo(page, 'frA', id);
    expect(g.inFrame, '전제: 프레임 안').toBe(true);
    expect(g.fcw, '전제: 안쪽 716').toBe(716);
    expect(g.w, `${tag} 폭 = round(716 × 0.8) = 573 (옛 판 실측 ffb3db993 · 63e0cfe4c)`).toBe(W80(g.fcw));
    expect(errs).toEqual([]);
  });
  test(`P5-2 ${tag} 다른 자유 프레임으로 옮기면 그 프레임 안쪽 × 0.8`, async ({ page }) => {
    const errs = await scene(page); const id = await make(page, kind);
    await into(page, 'frA', id); await into(page, 'frB', id); const g = await geo(page, 'frB', id);
    expect(g.inFrame, '전제: B 안').toBe(true);
    expect(g.w, `${tag} 폭 = round(${g.fcw} × 0.8)`).toBe(W80(g.fcw));
    expect(errs).toEqual([]);
  });
  test(`P5-3 ${tag} 흐름 프레임으로 빼면 폭 = 그 안쪽 100%`, async ({ page }) => {
    const errs = await scene(page); const id = await make(page, kind);
    await into(page, 'frA', id); await into(page, 'frC', id); const g = await geo(page, 'frC', id);
    expect(g.inFrame, '전제: C 안').toBe(true);
    expect(g.w, `${tag} 폭 = 흐름 프레임 안쪽 ${g.fcw}`).toBe(g.fcw);
    expect(errs).toEqual([]);
  });
  test(`P5-4 ${tag} 손으로 정한 폭(400)은 다른 자유 프레임으로 옮겨도 그대로`, async ({ page }) => {
    const errs = await scene(page); const id = await make(page, kind);
    await into(page, 'frA', id);
    const sel = kind === 'old' ? '#grd-width-number' : '#ss-width-num';
    await page.evaluate((id) => { const el = document.getElementById(id); if (el.classList.contains('grid-block')) window.showGridProperties?.(el); else window.showFrameProperties?.(el); }, id);
    await page.locator(sel).fill('400'); await page.locator(sel).press('Enter'); await raf2(page);
    expect((await geo(page, 'frA', id)).w, `전제: 패널 ${sel} 로 400`).toBe(400);
    await into(page, 'frB', id); const g = await geo(page, 'frB', id);
    expect(g.w, `${tag} 손 폭 400 그대로`).toBe(400);
    expect(errs).toEqual([]);
  });
}

test('P5-5 [양성대조] 규칙 함수(fitGridWidthToFreeFrame)를 끈 판 = 옛 그리드 P5-1 이 빨(자가 «없는 규칙»을 본다)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { window.fitGridWidthToFreeFrame = () => false; });
  const id = await make(page, 'old'); await into(page, 'frA', id); const g = await geo(page, 'frA', id);
  expect(g.w, '끈 판에서도 573 이면 이 자는 아무것도 안 잰다').not.toBe(W80(g.fcw));
});
