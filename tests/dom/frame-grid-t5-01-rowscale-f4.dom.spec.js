/* frame-grid-t5-01-rowscale-f4.dom.spec.js — T5-01(#275 · 지디 판 · 탑 261215) 첫 로우 머지 그리드 아래 손잡이 끌면 «비율보다 확 늘어남» · 빨 먼저 · f4 · 앱 0 · 바탕 train 99cea8246
 *   근거 = srv goditor-0915-comp/REPRO-T5-01-미카사.md 덧 절(현빈 블럭 사본의 사본 · 3열×4행 · r0c1 1×2 · r1c0 1×3 · 행 간격 24 · +40 끌기 = 블럭 +59.2 · r1 21→72)
 *   원인 실측(pos · 탑 261215): js/frame-grid.js:403 frameGridScaleRows 가 행마다 Math.max(FRAME_GRID_CELL_MIN_H 72, …) 바닥 → 끌기 전 72 보다 낮던 행이 첫 끌기에 72 로 뜀(r2 저장<그려짐 은 원인 아님 · 꼴만 둠)
 *   합성 픽스처(현빈 글·그림 0 · 꼴만 같게): 새 그리드 3열×4행 · 행 간격 24 · data-grid-rows 222·21·86·222 · r0c1~r0c2 합침 · r1c0~r1c2 합침(안에 1px gap = 내용 든 낮은 행) · r2c0 안 높이 200 gap · 열기 복원 길
 *   손 = 줌 100 · 그리드 고름 = 호스트 직접(머지 그리드는 칸 클릭이 칸을 고름) · 아래 손잡이(.ss-resize-handle.s) 진짜 끌기
 *   T1 픽스처 +40 = 행마다 늘어난 몫 = 끌기 전 그려진 행 × 40/합(±1 · r1 = 21×f · 덤 0) · 블럭 늘어난 몫 = 끈 40(±행 수)
 *   T2 픽스처 −300(줄이기) = 72 밑 행(r1 21)은 끌기 시작 값 밑으로 안 감 · 72 이상 행은 72 바닥 그대로(72 밑으로 안 감)
 *   T3 [대조] 새 그리드 3열×4행(픽스처·머지 0 · 행 다 72 이상) +40 = T1 과 같은 비율 단언(오늘과 같은 값) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구(frame-grid-9470-host-height-98 와 같은 차림)
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, fix) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (fix) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 4, rowGap: 24 }); const h = document.getElementById(id);
    if (fix) {
      h.dataset.gridRows = JSON.stringify(['222px', '21px', '86px', '222px'].map((s) => ({ s }))); window.applyFrameGrid(h);
      window.frameGridMerge(h, 0, 1, 0, 2); window.frameGridMerge(h, 1, 0, 1, 2);   // 머지 꼴 = 현빈 블럭(r0c1 1×2 · r1c0 1×3)
      const k = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 2 && +x.dataset.gc === 0);
      k.querySelectorAll('.gap-block').forEach((g) => g.remove());
      const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '200px'; k.appendChild(g);   // r2 그려짐 > 저장 86(꼴만)
      const k1 = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 1 && +x.dataset.gc === 0);   // r1 = 내용 든 낮은 행(빈 칸 72 최소 = CSS :not(:has) 규칙이라 내용이 있어야 21 로 그려짐 · 현빈 블럭 r1 꼴)
      k1.querySelectorAll('.gap-block').forEach((x) => x.remove());
      const g1 = document.createElement('div'); g1.className = 'gap-block'; g1.dataset.type = 'gap'; g1.style.height = '1px'; k1.appendChild(g1);
    }
    window.deselectAll(); window._activeFrame = null;
    const d = JSON.parse(window.serializeProject()); c.innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, fix);
  await settle(page);
  return { errs, host };
}
const look = (page, host) => page.evaluate((host) => { const h = document.getElementById(host);
  return { saved: JSON.parse(h.dataset.gridRows).map((t) => t.s), drawn: getComputedStyle(h).gridTemplateRows.split(/\s+/).map(parseFloat), H: h.getBoundingClientRect().height,
    spans: [...h.children].filter((x) => window.isFrameGridCell(x) && (+x.dataset.gcs > 1 || +x.dataset.grs > 1)).map((x) => `r${x.dataset.gr}c${x.dataset.gc} ${x.dataset.grs || 1}×${x.dataset.gcs || 1}`) }; }, host);
async function dragBottom(page, host, dy) {
  await page.evaluate((host) => document.getElementById(host).scrollIntoView({ block: 'end', behavior: 'instant' }), host);   // 아래 손잡이가 창 안(첫 판 실측: 키 737 그리드 가운데 맞춤 = 손잡이 y 1368 > 창 1300)
  await waitStableRect(page, `#${host}`);
  /* 그리드 고름 = 호스트 직접(frame-grid-add-row-inherit plusRow 꼴) — 머지 그리드는 칸 진짜 클릭이 칸을 골라 그리드 손잡이가 안 섬(미카사 REPRO 2×2 «못 잼» 과 같은 꼴 · 이 시험 첫 판 실측) · 끌기는 진짜 마우스 */
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties?.(h); window.showFrameHandles(h); }, host);
  await frames2(page);
  const hd = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.s');
  await page.mouse.move(hd.cx, hd.cy); await page.mouse.down(); await page.mouse.move(hd.cx, hd.cy + dy / 2, { steps: 3 }); await page.mouse.move(hd.cx, hd.cy + dy, { steps: 3 }); await page.mouse.up(); await settle(page);
}
const ratio = (a, b, dH) => { const sum = a.drawn.reduce((x, y) => x + y, 0);
  const want = a.drawn.map((t) => Math.round(t * dH / sum)), got = b.drawn.map((t, i) => Math.round(t - a.drawn[i]));
  return { want, got, ok: got.map((d, i) => Math.abs(d - want[i]) <= 1), total: got.reduce((x, y) => x + y, 0),
    msg: `전 그려짐 ${JSON.stringify(a.drawn)} · 저장 ${JSON.stringify(a.saved)} · 뒤 그려짐 ${JSON.stringify(b.drawn)} · 저장 ${JSON.stringify(b.saved)} · H ${a.H.toFixed(1)}→${b.H.toFixed(1)}` }; };

test('T1 72 밑 행(r1 21px) 든 머지 그리드 아래 손잡이 +40 = 행마다 비율대로(덤 0) · 블럭 늘어난 몫 = 끈 40', async ({ page }) => {
  const { errs, host } = await scene(page, true);
  const a = await look(page, host);
  expect(a.spans.length, `[전제] 합친 칸 2 ${JSON.stringify(a.spans)}`).toBe(2);
  expect(Math.round(a.drawn[1]), `[전제] r1 그려짐 21(72 밑) ${JSON.stringify(a)}`).toBe(21);
  await dragBottom(page, host, 40);
  const b = await look(page, host), r = ratio(a, b, 40);
  expect.soft(r.ok, `★T5-01 행마다 늘어난 몫 = 비율(±1) · 기대 ${JSON.stringify(r.want)} · 실제 ${JSON.stringify(r.got)} · ${r.msg}`).toEqual(r.got.map(() => true));
  expect.soft(Math.abs(r.total - 40) <= r.got.length, `★T5-01 행 늘어난 합 = 끈 40(±${r.got.length}) · 실제 ${r.total} · ${r.msg}`).toBe(true);
  expect.soft(Math.abs((b.H - a.H) - 40) <= r.got.length, `★T5-01 블럭 늘어난 몫 = 끈 40(±${r.got.length}) · 실제 ${(b.H - a.H).toFixed(1)} · ${r.msg}`).toBe(true);
  expect(errs, '화면 오류 0').toEqual([]);
});

test('T2 같은 그리드 줄이기 −300 = 72 밑 행은 시작 값 밑으로 안 감 · 72 이상 행은 72 바닥', async ({ page }) => {
  const { errs, host } = await scene(page, true);
  const a = await look(page, host);
  expect(Math.round(a.drawn[1]), `[전제] r1 그려짐 21(72 밑) ${JSON.stringify(a)}`).toBe(21);
  await dragBottom(page, host, -300);
  const b = await look(page, host), m = `전 ${JSON.stringify(a.drawn)} · 뒤 ${JSON.stringify(b.drawn)} · 저장 뒤 ${JSON.stringify(b.saved)}`;
  expect(b.H < a.H, `[전제] 줄이기 끌기 = 블럭 줄어듦 ${a.H.toFixed(1)}→${b.H.toFixed(1)} · ${m}`).toBe(true);
  expect.soft(b.drawn.map((t, i) => (a.drawn[i] < 72 ? t >= Math.round(a.drawn[i]) - 1 : t >= 72 - 1)), `★T5-01 줄이기 바닥 = 72 밑 행은 시작 값 · 그 밖 72 · ${m}`).toEqual(b.drawn.map(() => true));
  expect(errs, '화면 오류 0').toEqual([]);
});

test('T3 [대조] 새 그리드(행 다 72 이상 · 머지 0) 아래 손잡이 +40 = 행마다 비율대로 · 블럭 늘어난 몫 = 끈 40(오늘과 같은 값)', async ({ page }) => {
  const { errs, host } = await scene(page, false);
  const a = await look(page, host);
  expect(a.drawn.every((t) => t >= 72), `[전제] 행 다 72 이상 ${JSON.stringify(a)}`).toBe(true);
  await dragBottom(page, host, 40);
  const b = await look(page, host), r = ratio(a, b, 40);
  expect(r.ok, `[대조] 행마다 비율(±1) · 기대 ${JSON.stringify(r.want)} · 실제 ${JSON.stringify(r.got)} · ${r.msg}`).toEqual(r.got.map(() => true));
  expect(Math.abs((b.H - a.H) - 40) <= r.got.length, `[대조] 블럭 늘어난 몫 = 끈 40 · 실제 ${(b.H - a.H).toFixed(1)} · ${r.msg}`).toBe(true);
  expect(errs, '화면 오류 0').toEqual([]);
});
