/* slide-fx-throttle-lag — 0.9.13 227행 GIF-BTN-FREEZE-SLIDEFX-LAG-01 9판 되돌림(미카사 아이맥 · f0e9b5a32): 효과 이름 0.12초 간격 6번 = 1.6~1.9초 멈춤 3번.
 *   srv(빠른 기계)에선 앞 고침(9266d6384 · 160ms 모음) 뒤 찍기 1번 · longtask 0 ⇒ 느린 기계 흉내 = CDP Emulation.setCPUThrottlingRate(×1 · ×4).
 *   장면 = 프레임 칸 셋(칸1 = 외부화 goya-asset://(IPC assetsReadAsDataUri 가짜 · 236 W3 꼴) · 칸2·3 = 800×800 data URL 사진).
 *   잣대: PerformanceObserver(longtask) · rAF 빈틈(100ms 넘는 프레임 끊김 [시작,길이] — 미카사 잰 법과 같음) · 무거운 손 호출 수·시간(html2canvas·slidePrepare·renderSlideBlock·pushHistory·scheduleAutoSave · IPC 읽기 수).
 *   S1 GIF 단추 · S2 효과 6번 0.12초 간격(스와이프→가운데 캐러셀 = 미카사 순서) · S3 미카사 실측 누름 간격(324,524,742 … ≈0.2초 = 모음 160ms 보다 김) · S4 효과 하나씩 1초 간격 10번(미카사 동작3).
 *   ★지금은 «재기만» — 빨강 단언 0(지디 261126: 미카사 재측 뒤 문턱을 정한다) · 전제(사진이 그려짐)만 단언.
 * ⛔고정 대기 0(누름 예약 = 페이지 안 setTimeout · 끝 = 조건 대기).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const cv = document.createElement('canvas'); cv.width = cv.height = 800; const x = cv.getContext('2d'); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 800, 800);
    const url = cv.toDataURL('image/png');
    window.activeProjectId = 'p1';
    window.__ipc = 0;
    const read = async () => { window.__ipc++; return { ok: true, dataUri: url }; };
    window.electronAPI = new Proxy(window.electronAPI, { get: (t, k) => (k === 'assetsReadAsDataUri' ? read : t[k]) });   // ⛔{...} 로 펼치지 마라 — 하네스 가짜는 Proxy
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
    const made = window.addSlideBlock();
    [...made.block.querySelectorAll('.sld-cell')].forEach((cell, i) => cell.insertAdjacentHTML('beforeend', `<img src="${i === 0 ? 'goya-asset://p1/ast_red.png' : url}" style="display:block;width:100%;height:100%;object-fit:cover;">`));
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ entryTypes: ['longtask'] });
    window.__gaps = []; window.__T0 = performance.now();
    let last = performance.now();
    const loop = (t) => { if (t - last > 100) window.__gaps.push([Math.round(last - window.__T0), Math.round(t - last)]); last = t; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    window.__fn = {};
    const wrap = (name) => { const f = window[name]; if (typeof f !== 'function') return; window[name] = function (...a) { const t0 = performance.now(); const r = f.apply(this, a); const rec = (t) => { const o = (window.__fn[name] ||= { n: 0, ms: 0 }); o.n++; o.ms += Math.round(t); }; if (r && typeof r.then === 'function') return r.finally(() => rec(performance.now() - t0)); rec(performance.now() - t0); return r; }; };
    ['html2canvas', 'pushHistory', 'renderSlideBlock', 'slidePrepare', 'scheduleAutoSave'].forEach(wrap);
  });
  return errs;
}
const red = (page) => page.evaluate(() => {
  const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
  return n;
});
const reset = (page) => page.evaluate(() => { window.__lt.length = 0; window.__gaps.length = 0; window.__fn = {}; window.__ipc = 0; window.__T0 = performance.now(); });
const stats = (page) => page.evaluate(() => ({ gaps: window.__gaps.slice(), gapMax: Math.max(0, ...window.__gaps.map((g) => g[1])), ltN: window.__lt.length, ltMax: Math.max(0, ...window.__lt), ipc: window.__ipc, fn: JSON.parse(JSON.stringify(window.__fn)) }));
/** 효과 누름 예약(페이지 안) — at[i] ms 에 seq[i] 클릭 · 실제로 돈 시각도 남김 */
const clicks = (page, seq, at) => page.evaluate(({ seq, at }) => new Promise((done) => {
  window.__clk = []; const T0 = performance.now();
  seq.forEach((fx, i) => setTimeout(() => {
    window.__clk.push(Math.round(performance.now() - T0));
    document.querySelector(`#anim-list .anim-item[data-id="${fx}"]`).click();
    if (i === seq.length - 1) done();
  }, at[i]));
}), { seq, at });
/* 미카사 순서 = 목록에서 스와이프 → 가운데 캐러셀(6개) · 동작3 = 하나씩 10개 */
const SIX = ['slide-swipe', 'slide-vflow', 'slide-vstep', 'slide-fade', 'slide-cut', 'slide-center'];
const TEN = ['slide-flow', 'slide-swipe', 'slide-vflow', 'slide-vstep', 'slide-fade', 'slide-cut', 'slide-center', 'slide-wipe', 'slide-trail', 'slide-gridzoom'];
const MIKASA_AT = [0, 200, 418, 618, 818, 1018];   // 미카사 run1 첫 세 누름 간격(324→524→742 = 200·218ms) — 그 뒤는 멈춤에 밀린 것이라 200ms 로 이음

for (const rate of [1, 4]) {
  test.describe(`스로틀 ×${rate}`, () => {
    async function open(page) {
      const errs = await scene(page);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      await reset(page);
      const t0 = Date.now();
      await page.click('#open-anim-btn');
      await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 30000 }).toBeGreaterThan(50);
      return { errs, openMs: Date.now() - t0 };
    }
    const settle = async (page, last) => {
      await expect.poll(() => page.evaluate(() => document.querySelector('#anim-list .anim-item.active')?.dataset.id), '[전제] 마지막 효과').toBe(last);
      await expect.poll(() => red(page), { message: '[전제] 끝 미리보기에 사진', timeout: 30000 }).toBeGreaterThan(50);
      await page.evaluate(() => new Promise((r) => setTimeout(r, 1500)));   // 마지막 모음(160ms)·찍기 뒤 1.5초까지 끊김을 잰다(조건 대기 뒤 잼 창 — 미카사 «4초 동안» 꼴)
    };

    test(`S1 ×${rate} GIF 단추 → 첫 미리보기`, async ({ page }) => {
      test.setTimeout(120000);
      const { errs, openMs } = await open(page);
      console.log(`[S1 ×${rate} 실측]`, JSON.stringify({ openMs, ...(await stats(page)) }));
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    for (const [name, seq, at] of [['S2 0.12초 간격 6번', SIX, SIX.map((_, i) => i * 120)], ['S3 미카사 누름 간격 6번', SIX, MIKASA_AT], ['S4 하나씩 1초 간격 10번', TEN, TEN.map((_, i) => i * 1000)]]) {
      test(`${name} ×${rate}`, async ({ page }) => {
        test.setTimeout(180000);
        const { errs } = await open(page);
        await page.evaluate(() => new Promise((r) => setTimeout(r, 500)));
        await reset(page);
        await clicks(page, seq, at);
        await settle(page, seq.at(-1));
        const clk = await page.evaluate(() => window.__clk);
        console.log(`[${name.split(' ')[0]} ×${rate} 실측]`, JSON.stringify({ clk, ...(await stats(page)) }));
        expect(errs, errs.join(' | ')).toEqual([]);
      });
    }
  });
}
