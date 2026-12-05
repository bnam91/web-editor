/* grid-layer-scroll-instant-12524 — 12524 ② GRID-OUTLINE-HANDLE-LAG-ON-LAYER-SCROLL-01(현빈 · 지디 판정 261206 ⓐ)
 *   «49% 배율에서 레이어 패널로 그리드 레이어 고르면 캔버스가 스크롤되는데 그리드 아웃라인·핸들이 덜덜 늦게 따라옴»
 *   ⚠ 시트 원문 대조 필요 — 현빈 원글 낱말은 대성·ds 못 봄(지디 claude-tg 줄·뜻으로 씀).
 * 뿌리(ds 실측 · 인텔 LOCK · 사본 proj_1796105305117 · 573e76891): 레이어 행 클릭 → js/panels/layer-panel-items.js:277 canvas-wrap.scrollTo({behavior:'smooth'}).
 *   아웃라인(js/selection-overlay.js _frame)·핸들(js/overlay-handles.js showGridOverlayResizeHandles)은 화면 고정 층 · 메인 스레드 rAF 로 다시 놓는다.
 *   메인 스레드 기준 블럭과 늘 같은 자리(그리드 셋 모두 오프셋 한 값) · 스크롤 중 메인 스레드는 거의 쉼(CPU 프로필 idle 1.5~1.7s / 1.8~2.2s · getBoundingClientRect 합 62~82ms)
 *   ⇒ 덜덜 = 부드러운 이동 동안 화면(컴포지터)은 먼저 밀리고 고정 층은 프레임마다 뒤따라 붙는 꼴 · 싸게 줄일 JS 일 없음(ⓒ 아님) → ⓐ 레이어 고름 이동 = 즉시(Figma 도 부드러운 이동 없음).
 * 칸: L1 레이어 행 진짜 클릭 → 고른 뒤 «첫 프레임»(칠하기 직전 · ResizeObserver 콜백)에 스크롤이 이미 끝자리 · 아웃라인·핸들 = 끝자리 ±1px · 아웃라인 가운데 = 블럭 가운데 ±1px.
 * 고정 대기 0 — 프레임 기록은 rAF·RO · 끝은 «스크롤 10 프레임 멈춤» 상태 조건. 배율 전이 끝 = _root-harness.js waitZoomSettled(L8a 와 같은 뿌리).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = (id, inner) => `<div class="section-block" id="${id}" data-section="1"><div class="section-hitzone"></div><div class="section-inner">${inner}</div></div>`;
    c.insertAdjacentHTML('beforeend', sec('kS1', '<div class="gap-block" data-type="gap" style="height:2400px"></div>') + sec('kS2', '<div class="gap-block" data-type="gap" style="height:2400px"></div><div class="row" id="kR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:600px"></div>'));
    const L = (t) => [{ type: 'body', text: t }];
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: L('칸0') }, { width: 1, lines: L('칸1') }], rows: [{ height: 'auto' }] });
    g.id = 'kG'; document.getElementById('kR').appendChild(g);
    window.rebindAll?.(); window.renderGridBlock(g); window.applyZoom?.(49); window.buildLayerPanel?.();
    document.getElementById('canvas-wrap').scrollTop = 0;
  });
  return errs;
}

test('L1 그리드 레이어 고름 → 첫 프레임에 스크롤 끝자리 · 아웃라인·핸들 = 블럭 ±1px(부드러운 이동 0)', async ({ page }) => {
  const errs = await scene(page);
  const pre = await page.evaluate(() => {
    const b = document.getElementById('kG'), w = document.getElementById('canvas-wrap');
    const it = [...document.querySelectorAll('.layer-item')].find((x) => x._selUnit === b);
    if (it) { it.id = 'k-li'; it.scrollIntoView({ block: 'nearest' }); }
    const r = b.getBoundingClientRect(), wr = w.getBoundingClientRect();
    return { item: !!it, off: r.top > wr.bottom - 40 };
  });
  expect(pre, '[전제] 그리드 레이어 행 있음 · 그리드가 화면 밖(고르면 스크롤)').toEqual({ item: true, off: true });
  /* [전제] 배율 전이 끝 — 장면의 applyZoom(49) 는 #canvas-scaler transition .15s(css/editor-canvas.css:322)로 보간한다. 느린 기계(지혜맥)에선 누를 때 아직 돌아
     블럭이 첫 프레임에 자라는 중이었다(프로브 [FC] 폭 389→421 · 아웃라인은 프레임마다 블럭과 같음). 공용 도우미 + 누르기 직전 두 프레임 블럭 폭 같음. */
  await waitZoomSettled(page, 49);
  const w2 = await page.evaluate(() => new Promise((res) => { const b = document.getElementById('kG'); const a = b.getBoundingClientRect().width;
    requestAnimationFrame(() => requestAnimationFrame(() => res([a, b.getBoundingClientRect().width]))); }));
  expect(Math.abs(w2[0] - w2[1]), `[전제] 누르기 직전 두 프레임 블럭 폭 같음 ${JSON.stringify(w2)}`).toBeLessThan(0.01);
  await page.evaluate(() => {   // 칠하기 직전 기록기 — rAF 마다 탐침 크기 바꿈 → ResizeObserver 콜백(모든 rAF·레이아웃 뒤)
    const b = document.getElementById('kG'), w = document.getElementById('canvas-wrap');
    const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;height:1px;width:1px;pointer-events:none;opacity:0'; document.body.appendChild(probe);
    const rec = window.__L1 = { rows: [], done: false, still: 0, last: null };
    const box = (el) => { if (!el) return null; const q = el.getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; };
    const ro = new ResizeObserver(() => {
      rec.rows.push({ st: w.scrollTop, sel: b.classList.contains('selected'), blk: box(b),
        out: box(document.querySelector('#ss-handles-overlay .ss-sel-path')), hnw: box(document.querySelector('#ss-handles-overlay .grd-overlay-handle.nw')) });
      rec.still = rec.last !== null && Math.abs(w.scrollTop - rec.last) < 0.5 ? rec.still + 1 : 0; rec.last = w.scrollTop;
      if ((rec.still >= 10 && rec.rows.some((x) => x.sel)) || rec.rows.length > 400) { rec.done = true; ro.disconnect(); probe.remove(); }
    });
    ro.observe(probe);
    let k = 0; const tick = () => { if (rec.done) return; probe.style.width = ((k++ % 2) + 1) + 'px'; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
  await page.click('#k-li');
  await page.waitForFunction(() => window.__L1?.done === true, null, { timeout: 30000 });
  const rows = await page.evaluate(() => window.__L1.rows);
  const first = rows.find((r) => r.sel && r.out && r.hnw), last = rows.at(-1);
  console.log(`DBG L1 프레임 ${rows.length} · 첫 고른 프레임 ${JSON.stringify(first)} · 끝 ${JSON.stringify(last)}`);
  expect(first, '[전제] 고른 뒤 아웃라인·핸들이 섰다').toBeTruthy();
  expect(last.st, '[전제] 스크롤이 일어났다').toBeGreaterThan(100);
  const near = (a, b) => Math.abs(a - b) <= 1;
  const got = {
    scrollAtEnd: near(first.st, last.st),
    outAtEnd: near(first.out[1], last.out[1]) && near(first.out[0], last.out[0]),
    handleAtEnd: near(first.hnw[1], last.hnw[1]) && near(first.hnw[0], last.hnw[0]),
    outCenterOnBlock: near(first.out[0] + first.out[2] / 2, first.blk[0] + first.blk[2] / 2) && near(first.out[1] + first.out[3] / 2, first.blk[1] + first.blk[3] / 2),
  };
  expect(got, '★고른 첫 프레임에 스크롤·아웃라인·핸들이 끝자리가 아니다(부드러운 이동 = 덜덜 따라옴)').toEqual({ scrollAtEnd: true, outAtEnd: true, handleAtEnd: true, outCenterOnBlock: true });
  expect(errs).toEqual([]);
});
