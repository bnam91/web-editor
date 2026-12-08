/* frame-grid-9470-plus.dom.spec.js — 현빈 12793 · 0.9.15 시트 71·72 · 대성 261207 (9470 덧)
 *   ⓐ NEWGRID-PLUS-GLYPH-CENTER-01 — [+] 안 ＋ 가 원 바탕 가운데서 어긋남 · 실캡처 px 로 원 중심 대 ＋ 잉크 중심 x·y · 줌 100·200 → 0
 *      (단추 자리·크기 손 0 — 그것은 여기서 안 잼) · 뿌리 짐작 = ＋ 를 글자로 그려 글꼴 기준선
 *      P1 줌 100 · 열[+]·행[+]   P2 줌 200 · 열[+]·행[+]
 *   잼 = 단추 사각형 캡처(deviceScaleFactor 4) → 페이지 캔버스로 풀어 «안쪽 50%» 에서 바탕과 다른 점의 상자 중심 ↔ 캡처 중심. 허용 = ±0.5 CSS px(0px 목표 · 반 화소 = 캡처 반올림)
 *   ⓑ C1 [+] 색 = 옛 .grd-add-btn 검정 꼴(아래)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-plus.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const DPR = 4;
test.use({ deviceScaleFactor: DPR });

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, zoom) {
  await page.setViewportSize(zoom > 100 ? { width: 2600, height: 1800 } : { width: 1500, height: 1100 });   // 줌 200 = 그리드 1720px · 열 [+] 가 1500 화면 밖이라 캡처 못 함(지혜맥 261207 P2)
  const errs = await bootApp(page);
  const host = await page.evaluate(async (zoom) => {
    window.applyZoom?.(zoom);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1 }); window.deselectAll(); window.clearHistory?.();
    return id;
  }, zoom);
  await settle(page);
  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center', inline: 'center' });
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .fg-add').length === 2);
  await settle(page);
  return { errs, host };
}

/* 캡처한 단추 그림에서 ＋ 잉크 상자 중심 − 그림 중심(CSS px) */
async function glyphOffset(page, axis) {
  const sel = `#ss-handles-overlay .fg-add[data-axis="${axis}"]`;
  const box = await page.locator(sel).boundingBox();
  const png = await page.screenshot({ clip: box, animations: 'disabled', caret: 'hide' });
  return page.evaluate(async ({ b64, DPR }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const { data, width: W, height: H } = cx.getImageData(0, 0, cv.width, cv.height);
    const x0 = Math.round(W * 0.25), x1 = Math.round(W * 0.75), y0 = Math.round(H * 0.25), y1 = Math.round(H * 0.75);   // 안쪽 50% = 테두리·둥근 귀 밖
    const px = (x, y) => { const i = (y * W + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
    const bg = px(x0, y0);   // 안쪽 칸 귀퉁이 = 원 바탕(＋ 팔은 가운데 십자라 귀퉁이에 안 닿는다)
    let L = 1e9, R = -1, T = 1e9, B = -1;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const p = px(x, y); if (Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) < 90) continue;
      L = Math.min(L, x); R = Math.max(R, x); T = Math.min(T, y); B = Math.max(B, y);
    }
    if (R < 0) return { ink: false };
    return { ink: true, dx: ((L + R + 1) / 2 - W / 2) / DPR, dy: ((T + B + 1) / 2 - H / 2) / DPR, W, H, L, R, T, B };
  }, { b64: png.toString('base64'), DPR });
}

for (const [name, zoom] of [['P1', 100], ['P2', 200]]) {
  test(`${name} ⓐ 줌 ${zoom} — [+] 안 ＋ 잉크 중심 = 원 중심(열·행 · ±0.5px)`, async ({ page }) => {
    const s = await scene(page, zoom);
    for (const axis of ['col', 'row']) {
      const o = await glyphOffset(page, axis);
      expect(o.ink, `[전제] ${axis} [+] 안에 ＋ 잉크`).toBe(true);
      expect(Math.abs(o.dx), `★${axis} ＋ 가로 어긋남 ${JSON.stringify(o)}`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(o.dy), `★${axis} ＋ 세로 어긋남 ${JSON.stringify(o)}`).toBeLessThanOrEqual(0.5);
    }
    expect(s.errs).toEqual([]);
  });
}

/* ⓑ NEWGRID-HANDLE-COLOR-UNIFY-01(현빈 12671 · 지디 261207) — 섞인 것 = [+] 하나(파랑 바탕 · 흰 글) · 나머지(머리띠 .grd-headband · 거터 투명)는 옛 그리드 검정 꼴
 *   C1 [+] 꼴 = 옛 그리드 ＋ .grd-add-btn(#grd-plus-layer) 의 바탕·글·테두리(토큰 값) · 8 크기 손잡이·고름 경계·자리·크기 = 손 0(여기서 안 잼) */
test('C1 ⓑ [+] 색 = 옛 그리드 ＋(.grd-add-btn) 검정 꼴 — 바탕·글·테두리', async ({ page }) => {
  const s = await scene(page, 100);
  const r = await page.evaluate(() => {
    const pick = (e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, color: c.color, bStyle: c.borderTopStyle, bColor: c.borderTopColor, bW: c.borderTopWidth }; };
    let layer = document.getElementById('grd-plus-layer'), made = false;
    if (!layer) { layer = document.createElement('div'); layer.id = 'grd-plus-layer'; document.getElementById('canvas-scaler').appendChild(layer); made = true; }
    const probe = document.createElement('button'); probe.className = 'grd-add-btn'; layer.appendChild(probe);
    const old = pick(probe); probe.remove(); if (made) layer.remove();
    return { old, col: pick(document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]')), row: pick(document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]')) };
  });
  expect(r.old.bStyle, '[전제] 옛 ＋ 꼴을 읽었다(dashed)').toBe('dashed');
  expect(r.col, '★열 [+] = 옛 ＋ 꼴').toEqual(r.old);
  expect(r.row, '★행 [+] = 옛 ＋ 꼴').toEqual(r.old);
  expect(s.errs).toEqual([]);
});
