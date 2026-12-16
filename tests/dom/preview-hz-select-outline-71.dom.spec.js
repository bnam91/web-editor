/* preview-hz-select-outline-71.dom.spec.js — 0.9.13 71 PREVIEW-HZ-CLICK-SELECT-DBL-EDIT-01 곁(미카사 휴먼QA 16 · 현빈 261126 13:39 «피그마/피그크래프트 기준»)
 *   가로 미리보기에서 섹션 한 번 클릭 = 고름 «표시가 약함(테두리 없이 작은 × 만)».
 *   까닭(실측 전 코드): js/preview.js _hzSelectSection 이 인라인 outline 2px · offset −2 — ① 가로 보기는 줄 zoom(기본 50%)이라 화면 1px
 *     ② outline 은 콘텐츠 «아래»에 그려져 섹션 가장자리까지 닿는 블럭(풀블리드)이 덮는다(css/editor-canvas.css:352 편집 섹션이 ::after 덮개로 그리는 까닭).
 *   FigCraft 기준: 고른 것 = 선택 테두리(+ 손잡이 — 크기 못 바꾸는 잠긴 레이어는 손잡이 0) · crates/ui-egui/src/canvas/overlays.rs:404-420 transform_box(handles = locked ? 0 : 4)
 *     ⇒ 미리보기 섹션은 크기를 못 바꾸므로 «테두리만» · 화면 두께 = 편집 섹션 고름과 같은 꼴(배율과 무관하게 보임).
 * 잰다: 진짜 마우스 한 번 → 그 섹션 화면 상자 네 변 따라 accent 색 픽셀(안쪽 3 화면 px 띠) 덮음 비율 · 첫 섹션 맨 위 가장자리에 풀블리드 띠를 깔아 «덮임»도 잰다.
 * 빨강 기대: f93500071 = P1 빨강(얇음·덮임). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

test('P1 가로 미리보기 한 번 클릭 = 그 섹션 네 변 accent 테두리(화면 ≥1.5px · 풀블리드 위에서도) · 다른 섹션은 테두리 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    for (let i = 0; i < 3; i++) await window.addSection();
    const secs = [...document.querySelectorAll('#canvas .section-block')];
    /* 셋째 섹션 = 가장자리까지 닿는 진한 띠(풀블리드 흉내 · 섹션 직속 absolute) — 테두리가 콘텐츠 아래면 이 띠가 덮는다 */
    secs[2].insertAdjacentHTML('beforeend', '<div class="pv-test-bleed" style="position:absolute;left:0;right:0;top:0;height:60px;background:#202020;z-index:5"></div>');
    window.flushCurrentPage(); window.enterPreview(); window.togglePreviewHorizontal(true);
    return secs.map((s) => s.id);
  });
  await expect(page.locator('body.preview-mode')).toHaveCount(1);
  await page.evaluate(() => document.querySelectorAll('#preview-content .section-block')[2].scrollIntoView({ block: 'center', inline: 'center' })); /* 가로 가운데도(공용 center 는 세로만) */ const c = await waitStableRect(page, '#preview-content .section-block', { index: 2 }).then((q) => [q.left + q.width / 2, q.top + q.height / 2]);
  await page.mouse.click(c[0], c[1]);
  await page.mouse.move(5, 995);
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#preview-content .section-block[data-pv-selected]')].length)).toBe(1);
  const r = await page.evaluate(() => { const s = document.querySelector('#preview-content .section-block[data-pv-selected]'); const q = s.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
  const accent = await page.evaluate(() => { const p = document.createElement('div'); p.style.color = 'var(--sel-color, var(--ui-accent-primary))'; document.body.appendChild(p); const m = getComputedStyle(p).color.match(/\d+/g).map(Number); p.remove(); return m; });
  const shot = await page.screenshot({ clip: { x: Math.floor(r.x) - 2, y: Math.floor(r.y) - 2, width: Math.ceil(r.w) + 4, height: Math.ceil(r.h) + 4 } });
  const cov = await page.evaluate(async ({ b64, accent }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height).data; const W = cv.width, H = cv.height, dpr = W / (img.width);
    const isA = (px, py) => { const i = (py * W + px) * 4; return Math.abs(d[i] - accent[0]) < 40 && Math.abs(d[i + 1] - accent[1]) < 40 && Math.abs(d[i + 2] - accent[2]) < 40; };
    /* 변마다: 가장자리에서 안쪽 0~5 px 안에 accent 가 «몇 px 두께»로 있나 · 그 변 길이의 몇 % 가 덮였나 */
    const side = (n, at) => { let hit = 0, thick = 0; for (let i = 6; i < n - 6; i++) { let t = 0; for (let k = 0; k < 6; k++) if (at(i, k)) t++; if (t > 0) hit++; thick = Math.max(thick, t); } return { cover: +(hit / (n - 12)).toFixed(2), thick }; };
    return { top: side(W, (i, k) => isA(i, 2 + k)), bottom: side(W, (i, k) => isA(i, H - 3 - k)), left: side(H, (i, k) => isA(2 + k, i)), right: side(H, (i, k) => isA(W - 3 - k, i)) };
  }, { b64: shot.toString('base64'), accent });
  for (const k of ['top', 'bottom', 'left', 'right']) {
    expect(cov[k].cover, `★${k} 변 accent 덮음 ${JSON.stringify(cov)}`).toBeGreaterThanOrEqual(0.95);
    expect(cov[k].thick, `★${k} 변 화면 두께(px) ${JSON.stringify(cov)}`).toBeGreaterThanOrEqual(2);
  }
  const others = await page.evaluate(() => [...document.querySelectorAll('#preview-content .section-block:not([data-pv-selected])')].map((s) => getComputedStyle(s, '::after').outlineStyle + '/' + s.style.outline));
  expect(others.every((o) => o.startsWith('none/')), `다른 섹션 테두리 0 ${others}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
