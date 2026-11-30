/* sec-band-yield2b-253 — 0.9.13 253 ⑬ 띠 ◑(미카사 18판 C): 띠 = 섹션 경계 ±4 화면px 걸침(css/section-bottom-handle.css · js/section-bottom-handle.js).
 *   실앱 ❌ 둘 · 진짜 마우스 꼴(page.mouse 여러 걸음으로 다가가 down/move/up) · 배율 40·100·200:
 *   G1 아무것도 안 고른 채 «경계 밖 2px» 에서 끌기 → 섹션 바닥이 끈 만큼 는다(블럭 고른 채면 되던 것)
 *   G1b 같은 것 — 아래(다음 섹션)에서 올라와 다가감(위 섹션 :hover 를 안 거침 · 미카사 실앱 꼴)
 *   G2 그리드 블럭이 섹션 바닥에 닿을 때 맨 아래 칸 하단 1·3px 클릭 → 그리드가 골라진다(섹션만 골라지던 것 · 칸 0)
 *   G3 [지킴] 그리드 밑 «경계 밖 2px» 끌기 = 여전히 섹션 높이(띠가 그리드 위에서만 비킴) · x = 폭 1/4(가운데엔 그리드 ＋ 단추 .grd-add-btn 가 있다 — 띠와 무관 · 고침 전에도 그 자리 임자)
 * 재현(고침 전 1e6e24999 실측 · 아이맥 헤드리스): G1 초록(위에서 오면 섹션 :hover 로 띠가 뜸) · G1b 빨강(임자 canvas — 띠 display:none) · G2 빨강(임자 .section-bottom-handle)
 *   걸침 기하 = sec-band-screen-px-13 B3(안 3·밖 3 = 띠 · 안 5 = 아님) 그대로 지킴.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* 사람 꼴 — 위 멀리서 여러 걸음으로 다가간다 */
async function approach(page, x, y) { await page.mouse.move(x, y - 80); await raf2(page); await page.mouse.move(x, y, { steps: 8 }); await raf2(page); }
/* 아래(다음 섹션)에서 다가간다 — 위 섹션을 한 번도 :hover 안 거침 */
async function approachUp(page, x, y) { await page.mouse.move(x, y + 120); await raf2(page); await page.mouse.move(x, y, { steps: 8 }); await raf2(page); }
async function dragFrom(page, x, y, dy, go = approach) { await go(page, x, y); await page.mouse.down(); await page.mouse.move(x, y + dy, { steps: 10 }); await page.mouse.up(); await raf2(page); }

async function scene(page, zoom, withGrid) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (withGrid) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (let i = 0; i < 2; i++) { const s = await window.addSection(); s.id = 'bS' + i; }
    if (withGrid) {
      const sec = document.getElementById('bS0'); window.deselectAll(); window.selectSection(sec);
      window.addGridBlock();
      const g = sec.querySelector('.grid-block'); g.id = 'gB';
      /* 그리드를 섹션 맨 아래로 — 뒤 블럭·Gap 을 걷고 아래 안쪽 여백 0 */
      let row = g.closest('.row') || g; while (row.nextElementSibling) row.nextElementSibling.remove();
      sec.querySelector('.section-inner').style.paddingBottom = '0px';
      window.renderGridBlock?.(g);
    }
    window.sectionBottomHandleSweep?.(); window.deselectAll(); window.clearHistory?.();
  }, withGrid);
  await page.evaluate((z) => window.applyZoom(z), zoom);
  await waitZoomSettled(page, zoom);
  await page.evaluate(() => document.getElementById('bS0').scrollIntoView({ block: 'center' }));
  await waitStableRect(page, '#bS0');
  await page.mouse.move(5, 1090); await raf2(page);
  return errs;
}
const secBox = async (page) => { await waitStableRect(page, '#bS0'); return page.evaluate(() => { const s = document.getElementById('bS0'), r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, bottom: r.bottom, h: s.offsetHeight, k: r.width / s.offsetWidth, mh: s.style.minHeight }; }); };   // 잴 때마다 rect 가 선 뒤(40% 첫 판 flaky — 스크롤 덜 선 좌표로 topbar 를 찍었다)
const who = (page, x, y) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || '') + '.' + String(e.className).split(' ').slice(0, 2).join('.') : null; }, [x, y]);

for (const zoom of [40, 100, 200]) {
  test(`G1 배율 ${zoom}% — 안 고른 채 경계 밖 2px 끌기 = 섹션 바닥이 는다`, async ({ page }) => {
    const errs = await scene(page, zoom, false);
    const b = await secBox(page), y = b.bottom + 2;
    await approach(page, b.x, y);
    const owner = await who(page, b.x, y);
    await dragFrom(page, b.x, y, 40);
    const a = await secBox(page);
    expect(a.h - b.h, `★끈 만큼(화면 40 = 모델 ${(40 / b.k).toFixed(0)}) 는다 · 그 자리 임자 ${owner}`).toBeGreaterThan(40 / b.k - 3);
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`G1b 배율 ${zoom}% — 안 고른 채 아래에서 올라와 경계 밖 2px 끌기 = 섹션 바닥이 는다`, async ({ page }) => {
    const errs = await scene(page, zoom, false);
    const b = await secBox(page), y = b.bottom + 2;
    await approachUp(page, b.x, y);
    const owner = await who(page, b.x, y);
    await dragFrom(page, b.x, y, 40, approachUp);
    const a = await secBox(page);
    expect(a.h - b.h, `★아래에서 다가가도 끈 만큼 는다 · 그 자리 임자 ${owner}`).toBeGreaterThan(40 / b.k - 3);
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`G2 배율 ${zoom}% — 그리드 맨 아래 칸 하단 1·3px 클릭 = 그리드(섹션만 아님)`, async ({ page }) => {
    const errs = await scene(page, zoom, true);
    for (const d of [1, 3]) {
      await page.evaluate(() => window.deselectAll()); await page.mouse.move(5, 1090); await raf2(page);
      const c = await page.evaluate(() => { const cs = [...document.querySelectorAll('#gB .grd-cell')]; const last = cs.reduce((m, e) => (e.getBoundingClientRect().bottom > m.getBoundingClientRect().bottom ? e : m), cs[0]); const r = last.getBoundingClientRect(), s = document.getElementById('bS0').getBoundingClientRect(); return { x: r.left + r.width / 2, bottom: r.bottom, secBottom: s.bottom }; });
      const y = c.bottom - d - 0.5;
      await approach(page, c.x, y);
      const owner = await who(page, c.x, y);
      await page.mouse.down(); await page.mouse.up(); await raf2(page);
      const s = await page.evaluate(() => ({ grid: document.getElementById('gB').classList.contains('selected'), sec: window.getSelectedSection?.()?.id || null }));
      expect(s.grid, `★${zoom}% 칸 하단 ${d}px = 그리드 골라짐 · 임자 ${owner} · 칸 바닥 ${c.bottom.toFixed(1)} 섹션 바닥 ${c.secBottom.toFixed(1)}`).toBe(true);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`G3 배율 ${zoom}% — [지킴] 그리드 밑 경계 밖 2px 끌기 = 섹션 바닥이 는다`, async ({ page }) => {
    const errs = await scene(page, zoom, true);
    const b0 = await secBox(page), b = { ...b0, x: await page.evaluate(() => { const r = document.getElementById('bS0').getBoundingClientRect(); return r.left + r.width / 4; }) }, y = b.bottom + 2;
    await approach(page, b.x, y);
    const owner = await who(page, b.x, y);
    await dragFrom(page, b.x, y, 40);
    const a = await secBox(page);
    expect(a.h - b.h, `그리드 밑 밖 2 = 띠 · 임자 ${owner}`).toBeGreaterThan(40 / b.k - 3);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* 253 다시 열림(미카사 21판 · mk21f) — 페이지 «섹션 간격» 50 · 줌 40: 간격 = 화면 20 < 아래 섹션 hitzone 화면 26(css/editor-extra.css .section-hitzone
 *   height 26×--inv-zoom · z 8 > 띠 z 5) → hitzone 이 위 섹션 경계 위 6 까지 덮어 띠 ±4 를 통째로 먹음 → 아래 섹션이 골라짐. 간격 100(화면 40)·줌 100(화면 50)은 안 겹침.
 *   G4 띠 ±4 안(안 2 · 밖 2)은 위 섹션 띠 · G5 [지킴] 띠 밖 간격 한가운데(경계 밖 12)는 여전히 아래 섹션 hitzone(골라짐). */
async function sceneGap(page, zoom, gap) {
  const errs = await scene(page, zoom, false);
  await page.evaluate((g) => { document.getElementById('canvas').style.gap = g + 'px'; }, gap);
  await page.evaluate(() => document.getElementById('bS0').scrollIntoView({ block: 'center' }));
  await waitStableRect(page, '#bS0');
  await page.mouse.move(5, 1090); await raf2(page);
  return errs;
}
for (const zoom of [40, 100, 200]) for (const d of [-2, 2]) for (const [dir, go] of [['위', approach], ['아래', approachUp]]) {
  test(`G4 섹션 간격 50 · 배율 ${zoom}% — 경계 ${d < 0 ? '안' : '밖'} 2px · ${dir}에서 와 끌기 = 섹션 바닥이 는다`, async ({ page }) => {
    const errs = await sceneGap(page, zoom, 50);
    const b = await secBox(page), y = b.bottom + d;
    await go(page, b.x, y);
    const owner = await who(page, b.x, y);
    await dragFrom(page, b.x, y, 40, go);
    const a = await secBox(page);
    expect(a.h - b.h, `★간격 50 · 배율 ${zoom} · 경계 ${d} = 띠 · 임자 ${owner}`).toBeGreaterThan(40 / b.k - 3);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('G5 [지킴] 섹션 간격 50 · 배율 40% — 띠 밖 간격 한가운데(경계 밖 12) 누름 = 아래 섹션 골라짐(hitzone 그대로)', async ({ page }) => {
  const errs = await sceneGap(page, 40, 50);
  const b = await secBox(page), y = b.bottom + 12;
  await approachUp(page, b.x, y);
  const owner = await who(page, b.x, y);
  await page.mouse.down(); await page.mouse.up(); await raf2(page);
  const sel = await page.evaluate(() => document.getElementById('bS1').classList.contains('selected'));
  expect(sel, `간격 가운데 = 아래 섹션 · 임자 ${owner}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
