/* U403 75 Layout Guide 칼럼·거터 받는 자(지디 261227 (가) · 대성 다리 · 탑 · 안 돎)
 *   깃발 켬 · 75 Design: L1 Layout Guide 절 보임(제목) · 칼럼·거터·프리셋(page-grid-cols·gut·col-presets)이 그 절 문서 줄(rid) 안 · rest 밖
 *   L2 끝 칸 여닫음(page-grid-opts-btn) = 닫힘↔열림 이 칸 셋 보임을 바꿈 · L3 칼럼 5 확정 → 다시 그린 뒤도 5(값 감)
 *   ★음성 = blk55(2f9a83fd9 · Layout Guide 절 없음 · 줄 rest) — L1 빨이어야 · 다른 블럭 무변 = e5 덤프 diff(drift.py) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const IDS = ['page-grid-cols', 'page-grid-gut', 'page-grid-col-presets'];
const look = (page) => page.evaluate((ids) => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
  const secs = [...document.querySelectorAll('#panel-right .prop-section')].filter(vis).map((s) => (s.querySelector('.prop-sec-title, .prop-section-title, summary, h4')?.textContent || '').trim().slice(0, 30));
  return { secs, open: document.getElementById('page-grid-opts-btn')?.getAttribute('aria-pressed') ?? null, btnVis: vis(document.getElementById('page-grid-opts-btn')),
    f: ids.map((id) => { const e = document.getElementById(id); const s = e?.closest('.prop-section');
      return { id, found: !!e, vis: vis(e), rid: e?.closest('[data-rid]')?.dataset.rid || '', rest: !!e?.closest('.prop-std-rest'), sec: (s?.querySelector('.prop-sec-title, .prop-section-title, summary, h4')?.textContent || '').trim().slice(0, 30) }; }) }; }, IDS);
test('L 켬 75 Layout Guide', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '75');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const a = await look(page); console.log(`[lg 처음] ${JSON.stringify(a)}`);
  expect.soft(a.secs.some((t) => /^Layout Guide/.test(t)), `★L1 Layout Guide 절 보임 ${JSON.stringify(a.secs)}`).toBe(true);
  /* L1 = 칼럼·거터 칸 · 프리셋은 단추가 칸으로 흩어짐(L4 가 단추를 잼) — 빈 무리 div(#page-grid-col-presets)가 rest 에 남으면 안 보여야(blk56 양성 첫 판 = 무리 div 를 잰 내 자 결함) */
  expect.soft(a.f.filter((x) => x.id !== 'page-grid-col-presets').every((x) => x.found && x.rid && !x.rest && /^Layout Guide/.test(x.sec)), `★L1 칼럼·거터 = Layout Guide 절 문서 줄 안·rest 밖 ${JSON.stringify(a.f)}`).toBe(true);
  expect.soft(a.btnVis, '★L2 끝 칸(여닫음) 보임').toBe(true);
  if (a.btnVis) { await page.locator('#page-grid-opts-btn').click(); await settle(page); }
  const b = await look(page); console.log(`[lg 여닫은 뒤] ${JSON.stringify(b)}`);
  const grp = b.f.find((x) => x.id === 'page-grid-col-presets'); expect.soft(!(grp?.rest && grp?.vis), `★L1 프리셋 빈 무리가 rest 에 보이면 안 됨 ${JSON.stringify(grp)}`).toBe(true);
  expect.soft(a.open !== b.open && a.f.map((x) => x.vis).join() !== b.f.map((x) => x.vis).join(), `★L2 여닫음 → aria-pressed·칸 보임 바뀜 ${JSON.stringify([a.open, b.open])}`).toBe(true);
  const c = b.f.find((x) => x.id === 'page-grid-cols')?.vis ? b : a;
  if (c === a && a.btnVis) { await page.locator('#page-grid-opts-btn').click(); await settle(page); }
  /* 그리드 가이드 꺼짐이면 칼럼·거터 disabled(prop-page.js syncGridDisabled) — 켜고 잼(blk55 음성 첫 판 fill 이 disabled 칸에서 시험 끝까지 기다림 = 내 자 결함) */
  await page.evaluate(() => { const g = document.getElementById('page-grid-on'); if (g && !g.checked) g.click(); }); await settle(page);
  const cols = page.locator('#page-grid-cols'); const can = await cols.isVisible().catch(() => false) && await cols.isEnabled().catch(() => false);
  if (can) { await cols.fill('5'); await cols.press('Enter'); await settle(page);
    await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties?.(); }); await settle(page);
    await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page); }
  const v = await page.evaluate(() => document.getElementById('page-grid-cols')?.value ?? null); console.log(`[lg 칼럼 5 뒤 다시 그림] ${v}`);
  expect.soft(can && v === '5', `★L3 칼럼 5 → 다시 그린 뒤 5 (보임 ${can} · 값 ${v})`).toBe(true);
  /* L4 프리셋(탑-b 4d95fa5ed · 켬 = 단추마다 리스너 data-page-grid-preset) — 보이는 프리셋 중 지금 칼럼과 다른 것 누름 → page-grid-cols = 그 data-cols */
  const pr = await page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
    const bs = [...document.querySelectorAll('#panel-right #page-grid-col-presets .prop-preset-btn, #panel-right [data-page-grid-preset]')].filter(vis); const cur = document.getElementById('page-grid-cols')?.value;
    const b = bs.find((x) => x.dataset.cols && x.dataset.cols !== cur && !x.disabled);   /* 그리드 켬 상태(L3 에서 켬) */ if (b) b.setAttribute('data-u403-pick', '1');
    return { n: bs.length, inSlot: bs.filter((x) => !x.closest('.prop-std-rest') && x.closest('.prop-std [data-rid]')).length, cols: b?.dataset.cols ?? null }; });
  if (pr.cols) { await page.locator('#panel-right [data-u403-pick="1"]').click(); await settle(page); }
  const pv = await page.evaluate(() => document.getElementById('page-grid-cols')?.value ?? null);
  console.log(`[lg 프리셋] 단추 ${pr.n} · 칸 안 ${pr.inSlot} · 누른 ${pr.cols} → 칼럼 ${pv}`);
  expect.soft(pr.cols !== null && pv === pr.cols, `★L4 프리셋 누름 → 칼럼 = 그 값 ${JSON.stringify(pr)} → ${pv}`).toBe(true);
  expect.soft(pr.n > 0 && pr.inSlot === pr.n, `★L4 프리셋 단추 = 문서 줄 안·rest 밖 ${JSON.stringify(pr)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* L5 깃발 끔 프리셋(탑-b 36f3a09a8 · 끔 = 옛 #page-grid-col-presets 위임 그대로) — 누름 → 칼럼 = 그 값 · 다시 그린 뒤 한 번 더 */
test('L 끔 75 프리셋', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '75');
  const redraw = async () => { await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.deselectAll?.(); window.showPageProperties?.(); }); await settle(page);
    await page.evaluate(() => { const b = document.getElementById('page-grid-opts-btn'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); const g = document.getElementById('page-grid-on'); if (g && !g.checked) g.click(); }); await settle(page); };
  for (const k of ['처음', '다시 그린 뒤']) { await redraw();
    const pr = await page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
      const bs = [...document.querySelectorAll('#page-grid-col-presets .prop-preset-btn')].filter(vis); const cur = document.getElementById('page-grid-cols')?.value;
      const b = bs.find((x) => x.dataset.cols !== cur && !x.disabled); document.querySelectorAll('[data-u403-pick]').forEach((x) => x.removeAttribute('data-u403-pick')); if (b) b.setAttribute('data-u403-pick', '1');
      return { n: bs.length, cols: b?.dataset.cols ?? null, cur }; });
    if (pr.cols) { await page.locator('[data-u403-pick="1"]').click(); await settle(page); }
    const pv = await page.evaluate(() => document.getElementById('page-grid-cols')?.value ?? null);
    console.log(`[lg 끔 프리셋 ${k}] 단추 ${pr.n} · ${pr.cur} → 누른 ${pr.cols} → 칼럼 ${pv}`);
    expect.soft(pr.cols !== null && pv === pr.cols, `★L5 끔 ${k} 프리셋 누름 → 칼럼 = 그 값 ${JSON.stringify(pr)} → ${pv}`).toBe(true);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
