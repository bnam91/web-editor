/* U403 32 원 Slice 절 숨음 가름(지디 261227 ⑥ 맨 앞 · 탑): 원 조각 둘 + 조각 0 고름 → #grb-pie-slice-section 상자·display·숨긴 조상·속성 · 깃발 다 켬 vs chart 만 끔 · 판마다 돌려 어느 커밋에서 생겼는지 짚음 · 1440×900 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const shotPath = (f) => (process.env.U403_PNG ? require('path').join(process.env.U403_PNG, f) : test.info().outputPath(f));
const settle = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const s = window.__u3Last === h; window.__u3Last = h; return s; }, null, { polling: 'raf', timeout: 30000 });
test.use({ viewport: { width: 1440, height: 900 } });

for (const mode of ['켬', 'chart끔']) {
  test(`32 원 Slice 절 — ${mode}`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page);
    await openBlock(page, '32');
    if (mode === 'chart끔') await page.evaluate(() => { window.dstdApply.FAMILY.chart = false; });   // openBlock 이 깃발 다 켬 → 그 뒤에 끔
    await page.evaluate(() => { const b = window.__u3T; b.dataset.chartType = 'pie'; const it = JSON.parse(b.dataset.items || '[]'); while (it.length < 2) it.push({ ...(it[0] || {}), label: 'S' + it.length }); it.forEach((x, i) => { x.value = i === 0 ? 10 : i === 1 ? 20 : 0; }); b.dataset.items = JSON.stringify(it); window.renderGraph(b); window.__u3Last = undefined; window.openPanelForBlock(b); });
    await settle(page);
    await page.evaluate(() => { const s = document.querySelector('#panel-right [data-slice-index="0"]'); if (s && !s.classList.contains('active')) s.click(); });
    await settle(page);
    const tab = await page.evaluate(() => { const t = document.querySelector('#panel-right [data-rp-tab="component"]'); if (t) t.click(); return !!t; });   // 조각 절 = Component 탭 절(Design 탭이면 display none)
    await settle(page);
    const r = await page.evaluate(() => {
      const box = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), disp: getComputedStyle(e).display }; };
      const s = document.getElementById('grb-pie-slice-section'); let hider = null;
      for (let x = s; x && x.id !== 'panel-right'; x = x.parentElement) if (getComputedStyle(x).display === 'none') { hider = { tag: x.tagName, id: x.id, cls: String(x.className).slice(0, 80), hidden: x.hidden, style: x.getAttribute('style'), data: Object.fromEntries(Object.entries(x.dataset).slice(0, 8)) }; break; }
      return { tab: document.querySelector('#panel-right [data-rp-tab="component"]')?.getAttribute('aria-selected') ?? document.querySelector('#panel-right [data-rp-tab].active')?.dataset.rpTab ?? null, flagChart: window.dstdApply.FAMILY.chart, sel: document.querySelector('#panel-right [data-slice-index="0"]')?.classList.contains('active') ?? null, found: !!s, sec: box(s), hider, inner: s ? s.innerHTML.length : 0, grow: box(document.getElementById('grb-pie-grow-number')), secs: [...document.querySelectorAll('#panel-right .prop-section')].map((x) => (x.dataset.sec || '?') + (x.id ? '#' + x.id : '') + ':' + (getComputedStyle(x).display === 'none' ? 'none' : 'ok')) };
    });
    console.log(`[slice ${mode}] tabBtn=${tab} ${JSON.stringify(r)}`);
    await page.locator('#panel-right').screenshot({ path: shotPath(`slice-${mode}.png`) });
    expect.soft(r.sel, '전제: 조각 0 고름').toBe(true);
    expect.soft(tab, '전제: Component 탭 단추 있음').toBe(true);
    if (mode === 'chart끔') expect.soft(r.flagChart, '전제: chart 깃발 끔').toBe(false);
    expect.soft(!!(r.sec && r.sec.w > 0 && r.sec.h > 0), `★Slice 절 보임 ${JSON.stringify(r.sec)} · 숨긴 것 ${JSON.stringify(r.hider)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
