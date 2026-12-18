/* sec-band-screen-px-13.dom.spec.js — 0.9.13 현빈QA 16:42 ⑬ + 현빈 18:21 «히트 스트립은 4px이라서 너무 작았던건 아닐까?»
 *   섹션 아래 띠(js/section-bottom-handle.js · css/section-bottom-handle.css) = height 10px «디자인 px» → 화면 = 10 × 배율(40% 에서 4px · 수지 실측 0~4px 만 섹션)
 *   FigCraft: 손잡이·잡는 자리는 화면 좌표·화면 px(crates/ui-egui/src/canvas/overlays.rs to_screen · 반지름 고정) · 우리 선례 js/frame-grid.js HIT=8 «화면 px · 배율 무관» · 위 라벨 띠 .section-hitzone = 26px × --inv-zoom
 *   ⇒ 아래 띠 = «화면 8px 고정»(8px × --inv-zoom) — 배율 40·100·200 어디서나 아래 안 2·5·7 화면px 진짜 마우스 누름 = 섹션 골라짐 · 8px 밖(11px) = 아래 블럭(갭) 골라짐(띠가 블럭을 너무 먹지 않음)
 * 빨강 기대: b3d2c38d9 = 40% 의 5·7px 빨강(갭이 골라짐) · 200% 의 11px 빨강(옛 띠 20px 가 먹음). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

for (const zoom of [40, 100, 200]) {
  test(`B1 배율 ${zoom}% — 아래 안 2·5·7 화면px = 섹션 · 11px = 아래 갭`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      for (let i = 0; i < 2; i++) { const s = await window.addSection(); s.id = 'bS' + i; } window.deselectAll(); });
    await page.evaluate((z) => window.applyZoom(z), zoom);
    await waitZoomSettled(page, zoom);
    const pick = async (dIn) => {
      await page.evaluate(() => { window.deselectAll(); document.getElementById('bS0').scrollIntoView({ block: 'center' }); });
      await page.mouse.move(5, 1090);
      await waitStableRect(page, '#bS0', { center: true });   // #39 누름 자리 = waitStableRect(center) 로 멈춘 뒤 · 끝수 그대로(밴드 판정이 0.5px 를 본다)
      const r = await page.evaluate(() => { const b = document.getElementById('bS0').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.bottom - b.height * 0 }; });
      const y = r.y - dIn - 0.5;
      await page.mouse.move(r.x, y); await page.mouse.click(r.x, y);
      return page.evaluate(() => ({ sec: window.getSelectedSection?.()?.id || null, block: [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block')).map((e) => String(e.className).split(' ')[0])[0] || null }));
    };
    for (const d of [2]) {   // 기대 바뀜(⑬ 걸침 bee37ee6f · 띠 = 섹션 경계 ±4 화면px · 지디 261127 (가)) — 결함 가림 아님 · 설계로 바뀐 띠 기하를 따름: 옛 2·5·7 → 띠 안쪽 반(화면 4) 안인 2 만 · 5 이상은 블럭(아래 B3 가 띠 기하를 직접 잰다)
      const s = await pick(d);
      expect(s, `★${zoom}% 아래 안 ${d}px = 섹션만(블럭 안 골라짐)`).toEqual({ sec: 'bS0', block: null });
    }
    const s11 = await pick(11);
    expect(s11.block, `${zoom}% 아래 안 11px = 아래 블럭(띠 밖)`).not.toBe(null);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* B2 미카사 14판 D — «보이는 막대»는 옛 굵기(디자인 44×4) 그대로 · 화면 고정은 누르는 띠만 */
for (const zoom of [40, 200]) {
  test(`B2 배율 ${zoom}% — 보이는 막대 = 디자인 44×4(배율만큼) · 누르는 띠 = 화면 8`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const s = await window.addSection(); s.id = 'bS0'; window.deselectAll(); window.selectSection(s); });
    await page.evaluate((z) => window.applyZoom(z), zoom);
    await waitZoomSettled(page, zoom);
    const g = await page.evaluate(() => { const h = document.querySelector('#bS0 > .section-bottom-handle'); const b = h.getBoundingClientRect(); const a = getComputedStyle(h, '::after'); const sec = document.getElementById('bS0'); const k = sec.getBoundingClientRect().width / sec.offsetWidth;
      return { band: +b.height.toFixed(1), barW: parseFloat(a.width) * k, barH: parseFloat(a.height) * k, k }; });
    expect(Math.abs(g.band - 8), `누르는 띠 화면 8 ${JSON.stringify(g)}`).toBeLessThanOrEqual(0.6);
    expect(Math.abs(g.barH - 4 * g.k), `★보이는 막대 높이 = 디자인 4 × 배율 ${JSON.stringify(g)}`).toBeLessThanOrEqual(0.3);
    expect(Math.abs(g.barW - 44 * g.k), `보이는 막대 폭 = 디자인 44 × 배율`).toBeLessThanOrEqual(0.5);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* B3 ★양성 — 띠 기하 자체(지디 261127 조건 ②): 경계 안 3 · 밖 3 = 띠 · 안 5 = 띠 아님. 띠가 또 커지거나 줄면 여기서 빨강. (기대 바뀜(⑬ 걸침 bee37ee6f · 띠 = 섹션 경계 ±4 화면px · 지디 261127 (가)) — 결함 가림 아님 · 설계로 바뀐 띠 기하를 따름) */
for (const zoom of [40, 100, 200]) {
  test(`B3 배율 ${zoom}% — 띠 = 섹션 경계 ±4 화면px(안 3·밖 3 = 띠 · 안 5 = 아님)`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const s = await window.addSection(); s.id = 'bS0'; window.deselectAll(); window.selectSection(s); });
    await page.evaluate((z) => window.applyZoom(z), zoom);
    await waitZoomSettled(page, zoom);
    await page.evaluate(() => document.getElementById('bS0').scrollIntoView({ block: 'center' }));
    const g = await page.evaluate(() => {
      const sec = document.getElementById('bS0'), h = sec.querySelector(':scope > .section-bottom-handle');
      const r = sec.getBoundingClientRect(), b = h.getBoundingClientRect(), x = r.left + r.width / 2;
      const isBand = (y) => !!document.elementFromPoint(x, y)?.closest('#bS0 > .section-bottom-handle');
      return { top: +(r.bottom - b.top).toFixed(1), below: +(b.bottom - r.bottom).toFixed(1), in3: isBand(r.bottom - 3), out3: isBand(r.bottom + 3), in5: isBand(r.bottom - 5) };
    });
    expect(Math.abs(g.top - 4), `띠 위 끝 = 경계 안 4 ${JSON.stringify(g)}`).toBeLessThanOrEqual(0.6);
    expect(Math.abs(g.below - 4), `띠 아래 끝 = 경계 밖 4 ${JSON.stringify(g)}`).toBeLessThanOrEqual(0.6);
    expect([g.in3, g.out3, g.in5], `안 3·밖 3 = 띠 · 안 5 = 띠 아님 ${JSON.stringify(g)}`).toEqual([true, true, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
