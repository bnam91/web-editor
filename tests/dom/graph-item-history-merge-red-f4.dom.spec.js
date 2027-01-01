/* GRAPH-ITEM-HISTORY-MERGE-01(0.9.17 10행 · 시험 손 f4 · 고친 손 ≠ f4 · 판 f8)
 *   시트: 32 그래프 항목 더함 → 지움 → ⌘Z 한 번에 «더하기 전»까지 한꺼번에 돌아감(두 편집이 이력 한 칸).
 *   옛 앱: js/props/prop-graph.js 항목 ✕(grb-data-del-btn[data-index]) · ＋(#grb-add-item) 손이 pushHistory 부름 0.
 *   잼(사람 길 · 진짜 클릭):
 *     H1 ＋ 누름 = 이력 꼭대기 한 칸 늘어남(getHistoryTip pos +1 이상 · seq 바뀜)
 *     H2 − 누름 = 이력 꼭대기 한 칸 늘어남
 *     H3 ★⌘Z 한 번 = «더한 뒤» 항목(지운 것 되살림 · 더한 것은 남음) — 옛 앱 = 더하기 전 항목으로 감(빨)
 *     H4 ⌘Z 한 번 더 = 더하기 전 항목
 *   빨 = 고침(3543a81bb) 되돌린 나무 · 초 = dev 96ad566be(고침 듦). */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');

for (const chartType of ['bar-v', 'pie']) {
  test(`G32 ${chartType} — 항목 더함·지움 = 이력 한 칸씩 · ⌘Z 한 번 = 더한 뒤`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (chartType) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      await window.addSection(); window.deselectAll?.(); window.selectSection(c.querySelector('.section-block'));
      const before = new Set(document.querySelectorAll('.graph-block'));
      window.addGraphBlock({ chartType });
      const b = [...document.querySelectorAll('.graph-block')].find((x) => !before.has(x)); if (!b) throw new Error('새 graph-block 없음');
      window.__bid = b.id; window.deselectAll?.(); b.classList.add('selected'); window.showGraphProperties(b);
      window.pushHistory();   // 바탕 칸 = 그래프 든 판(⌘Z 두 번 째가 블럭 넣기 전으로 가지 않게 · 잼 밖 준비)
    }, chartType);
    /* ⌘Z 가 캔버스를 갈아 끼움 → id 로 다시 찾음 */
    const labels = () => page.evaluate(() => JSON.parse(document.getElementById(window.__bid).dataset.items || '[]').map((i) => i.label));
    const tip = () => page.evaluate(() => window.getHistoryTip());
    const reopen = () => page.evaluate(() => { const b = document.getElementById(window.__bid); window.deselectAll?.(); b.classList.add('selected'); window.showGraphProperties(b); });
    /* 고정 대기 0(dom-fixed-wait W3): ⌘Z 뒤 = 항목 글이 누르기 전과 달라질 때까지 poll(옛 앱도 ⌘Z 는 항목을 바꿈 → 빨 까닭은 아래 H3 단언에 남음) */
    const undo = async (msg) => { const prev = JSON.stringify(await labels()); await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
      await expect.poll(async () => JSON.stringify(await labels()), { message: `${msg} — ⌘Z 뒤 항목 바뀜`, timeout: 5000 }).not.toBe(prev); };

    const l0 = await labels();
    expect(l0.length, `[전제] ${chartType} 항목 둘 이상`).toBeGreaterThanOrEqual(2);

    await rpTabFor(page, '#panel-right #grb-add-item', 'component');
    const t0 = await tip();
    await page.locator('#panel-right #grb-add-item').click();
    await expect.poll(async () => (await labels()).length, { message: `[전제] ${chartType} ＋ 뒤 항목 수`, timeout: 5000 }).toBe(l0.length + 1);   // pushHistory 는 같은 클릭 손 안 = 항목 바뀐 때 이미 찍힘
    const l1 = await labels(), t1 = await tip();
    expect(l1.length, `[전제] ${chartType} ＋ = 항목 하나 늘어남`).toBe(l0.length + 1);
    expect([t1.pos - t0.pos >= 1, t1.seq !== t0.seq], `H1 ${chartType} ＋ = 이력 새 칸(pos ${t0.pos}→${t1.pos} · seq ${t0.seq}→${t1.seq})`).toEqual([true, true]);

    const del = '#panel-right .grb-data-del-btn[data-index="0"]';
    await rpTabFor(page, del, 'component');
    await page.locator(del).click();
    await expect.poll(async () => (await labels()).length, { message: `[전제] ${chartType} − 뒤 항목 수`, timeout: 5000 }).toBe(l1.length - 1);
    const l2 = await labels(), t2 = await tip();
    expect(l2, `[전제] ${chartType} − = 첫 항목 지움`).toEqual(l1.slice(1));
    expect([t2.pos - t1.pos >= 1, t2.seq !== t1.seq], `H2 ${chartType} − = 이력 새 칸(pos ${t1.pos}→${t2.pos} · seq ${t1.seq}→${t2.seq})`).toEqual([true, true]);

    await undo(`H3 ${chartType}`);
    expect(await labels(), `H3 ${chartType} ⌘Z 한 번 = 더한 뒤 항목(지움만 되돌림 · 더하기 전 ${JSON.stringify(l0)} 이면 두 편집이 한 칸)`).toEqual(l1);
    await reopen();
    await undo(`H4 ${chartType}`);
    expect(await labels(), `H4 ${chartType} ⌘Z 한 번 더 = 더하기 전 항목`).toEqual(l0);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
