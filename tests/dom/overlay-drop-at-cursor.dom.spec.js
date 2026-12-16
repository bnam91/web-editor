/* overlay-drop-at-cursor.dom.spec.js — 0.9.14 180행 AUDIT1128-OVERLAY-DROP-LAG-01 (현빈 11375 ② · 지디 판정 261202)
 * 증상: 오버레이를 섹션 밖으로 끌다 가장자리 자석·저항 구간에서 놓으면 커서보다 18~28px 뒤에 놓임.
 * 판정(Figma): 끄는 «동안» 손맛(자석·저항)·가장자리 붙이기는 그대로 · «놓는 순간»만 커서 자리.
 * 지디 판정 ⓑ(261202): «붙임»(자석 구간 · 스마트 가이드)은 놓을 때도 붙은 자리 · «저항»(손맛으로 뒤처짐)만 놓는 순간 커서 자리.
 * 자: style.left(로컬 px · 줌 100) · 놓기 전 = 탄성 곡선(손맛 무변 단언) · 놓은 뒤 = 커서 날 자리(raw) ±2px.
 * ⛔앱 안 띄움 — js/overlay-float.js 를 ES 모듈로 그대로 · 진짜 page.mouse (overlay-drag-elastic-resist 와 같은 판).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js overlay-drop-at-cursor --workers=2 */
const { test, expect } = require('@playwright/test'); const { waitStableRect } = require('./_root-harness.js');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const SRC = { '/overlay-float.js': 'js/overlay-float.js', '/frame-geometry.js': 'js/frame-geometry.js', '/shape-frame.js': 'js/shape-frame.js' };
/* 탄성 곡선 — 원본(_elasticAxis)과 같은 수학을 여기서 다시 적는다(줌 100 · 저항 40 · 자석 10 · 0.35) */
const elastic = (raw, max, zone = 40) => { const m = zone / 4, k = 0.35;
  if (raw < 0) { const o = -raw; return o <= m ? 0 : o <= zone ? -((o - m) * k) : -((zone - m) * k + (o - zone)); }
  if (raw > max) { const o = raw - max; return o <= m ? max : o <= zone ? max + (o - m) * k : max + (zone - m) * k + (o - zone); }
  return raw; };

async function boot(page) {
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/__h.html') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta charset="utf-8"><style>
      * { box-sizing: border-box; } body { margin: 0; padding: 100px; }
      .section-block { position: relative; width: 800px; height: 600px; background: #fff; }
      .frame-block[data-text-frame="true"] { position: absolute; width: 300px; height: 40px; transform-origin: center center; background: rgba(0,0,255,.15); }
    </style><script type="module">import { bindFloatMoveDrag } from '/overlay-float.js'; window._bind = bindFloatMoveDrag;</script></head><body>
      <div class="section-block" id="sec1"><div class="frame-block" data-text-frame="true" data-overlay-block="true" id="tf1" style="left:200px; top:100px;">
        <div class="tb-h2" contenteditable="false" style="width:100%;height:100%;">텍스트</div></div></div>
      <script>window.currentZoom = 100; window.pushHistory = () => {}; window.scheduleAutoSave = () => {}; window.triggerAutoSave = () => {}; window._findSectionAt = () => null;</script>
      </body></html>` });
    const f = SRC[url.pathname];
    if (f) return route.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(REPO, f), 'utf8') });
    return route.fulfill({ status: 404, body: '' });
  });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${ORIGIN}/__h.html`);
  await page.waitForFunction(() => !!window._bind);
  await page.evaluate(() => window._bind(document.getElementById('tf1')));
  return errs;
}
const left = (page) => page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
/* 블럭 가운데를 쥐고 dx 만큼(화면 px) 몇 걸음에 끌고 — 놓기 전 자리 · 놓은 뒤 자리 */
async function dragTo(page, dx) {
  const c = await waitStableRect(page, '#tf1').then((r) => [r.left + r.width / 2, r.top + r.height / 2]);
  await page.mouse.move(c[0], c[1]); await page.mouse.down();
  await page.mouse.move(c[0] + dx, c[1], { steps: 6 });
  const mid = await left(page);
  await page.mouse.up();
  return { mid, end: await left(page) };
}
const L0 = 200, MAX = 800 - 300;   // 시작 left · 오른쪽 경계(boundMax)

for (const [name, dx, glued] of [['왼쪽 저항 구간(경계 밖 25)', -225], ['왼쪽 저항 끝(경계 밖 38)', -238], ['오른쪽 저항 구간(경계 밖 30)', MAX - L0 + 30], ['왼쪽 자석 구간(경계 밖 8)', -208, true]]) {
  test(`D ${name} — 끄는 중 = 탄성 곡선 그대로 · 놓으면 ${glued ? '가장자리 붙은 자리(지디 ⓑ)' : '커서 자리(±2)'}`, async ({ page }) => {
    const errs = await boot(page);
    const raw = L0 + dx;
    const r = await dragTo(page, dx);
    console.log(`[D ${name}] raw ${raw} · 끄는 중 ${r.mid}(곡선 ${elastic(raw, MAX).toFixed(1)}) · 놓은 뒤 ${r.end} · 뒤처짐 ${(raw - r.end).toFixed(1)}`);
    expect(Math.abs(r.mid - elastic(raw, MAX)), '끄는 중 손맛(자석·저항) 그대로').toBeLessThanOrEqual(1);
    if (glued) expect(r.end, `자석 구간 = 놓아도 가장자리 붙은 자리(지디 ⓑ · 커서 ${raw})`).toBe(elastic(raw, MAX));
    else expect(Math.abs(r.end - raw), `놓은 자리 − 커서 자리 ≤ 2px (지금 ${r.end} vs ${raw})`).toBeLessThanOrEqual(2);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('N [음성] 섹션 안 멀리서 놓기 — 끄는 중·놓은 뒤 모두 커서 자리', async ({ page }) => {
  const errs = await boot(page);
  const r = await dragTo(page, 120);
  expect([r.mid, r.end]).toEqual([L0 + 120, L0 + 120]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
