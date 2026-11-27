/* history-settle-trycatch.dom.spec.js — 164 HISTORY-SETTLE-TRYCATCH-01(0.9.14 · 지디 리뷰 낮음 084c10fff)
 *   병: pushHistory·ensureHistoryCheckpoint 첫머리 settleFxReflect·settleFxShadows 가 던지면 칸 찍기가 통째 멈춘다(편집이 이력에서 사라짐).
 *   T1 settle 둘 × push·ensure — 던지는 가짜 settle 로도 바뀐 캔버스가 칸으로 쌓인다 · 예외가 밖으로 안 샌다 ·
 *      두 번 불러도 console.warn 은 한 번(같은 settle 이름 하나에 한 번)
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

for (const name of ['settleFxReflect', 'settleFxShadows']) for (const via of ['pushHistory', 'ensureHistoryCheckpoint']) {
  test(`T1 ${name} 던짐 — ${via} 가 칸을 쌓는다 · warn 한 번`, async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 1000 });
    const errs = await bootApp(page);
    const warns = [];
    page.on('console', (m) => { if (m.type() === 'warning' && /settle/i.test(m.text())) warns.push(m.text()); });
    const r = await page.evaluate(([name, via]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
      c.insertAdjacentHTML('beforeend', '<div class="section-block" id="tS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
      window.pushHistory('T 앞');
      const s0 = window.getHistoryTip().seq;
      window[name] = () => { throw new Error('가짜 settle 던짐'); };
      const out = [];
      for (const h of ['60px', '80px']) {
        document.querySelector('#tS .gap-block').style.height = h;
        let threw = null;
        try { window[via]('T 바꿈 ' + h); } catch (e) { threw = String(e && e.message); }
        out.push({ threw, seq: window.getHistoryTip().seq });
      }
      return { s0, out };
    }, [name, via]);
    console.log(`[T1 ${name} ${via}] ` + JSON.stringify(r) + ' warns=' + warns.length);
    for (const o of r.out) expect(o.threw, '예외가 밖으로 안 샌다').toBeNull();
    expect(r.out[0].seq, '첫 편집이 칸으로 쌓였다').toBeGreaterThan(r.s0);
    expect(r.out[1].seq, '둘째 편집도 쌓였다').toBeGreaterThan(r.out[0].seq);
    await expect.poll(() => warns.length, { message: 'warn 한 번 이상' }).toBeGreaterThan(0);
    expect(warns.length, 'warn 은 한 번(두 번 불러도)').toBe(1);
    expect(errs).toEqual([]);
  });
}
