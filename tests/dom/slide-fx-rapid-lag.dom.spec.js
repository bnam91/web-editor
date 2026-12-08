/* slide-fx-rapid-lag — 0.9.13 227행 GIF-BTN-FREEZE-SLIDEFX-LAG-01(지디 261125 · 미카사 마감 채점 3판 곁 · 휴먼QA 00·10)
 *   증상: GIF 단추 ≈1.6초 멈춤 + 빈 미리보기 · 슬라이드 효과 이름 0.12초 간격 6번 → 화면 멈춤 한 번 ≈1.6초 · 하나에 ≈1.8초씩 밀림.
 *   자: 페이지 안 PerformanceObserver(longtask) + 함수 시간(window.html2canvas·pushHistory·renderSlideBlock 감싸 잼) + 클릭 → 다음 그림틀(rAF) 지연.
 *   R1 GIF 단추 → 미리보기 첫 그림까지 · 긴 작업 최대 · 함수별 시간 (실측 찍기)
 *   R2 효과 이름 6개를 0.12초 간격(페이지 안 setTimeout 예약 — 테스트 고정 대기 아님)으로 누름 →
 *      ★칸 찍기(html2canvas) 는 «마지막 것만» ≤ 1번 · 클릭 → 다음 그림틀 지연 최대 ≤ 문턱(실측 뒤 정함 · 커밋 본문) · 끝 미리보기에 사진
 * ⛔고정 대기 0(조건 대기).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* 현빈 12765 Q2 — GIF 단추 = 표준 GIF 절 몸(첫 접힘) · 누르기 전 사람 길대로 절 머리 접기 단추(＋)를 누름(펼쳐 있으면 그대로) */
const openGif = async (page) => { await page.waitForSelector('#open-anim-btn', { state: 'attached' }); const t = page.locator('#panel-right .prop-section[data-sec="gif"] > .prop-sec-head [data-fold-for]'); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
    const made = window.addSlideBlock();
    const cv = document.createElement('canvas'); cv.width = cv.height = 800; const x = cv.getContext('2d'); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 800, 800);
    const url = cv.toDataURL('image/png');   // 미카사 장면 = 800×800 PNG 사진
    made.block.querySelectorAll('.sld-cell').forEach((cell) => { cell.insertAdjacentHTML('beforeend', `<img src="${url}" style="display:block;width:100%;height:100%;object-fit:cover;">`); });
    await Promise.all([...made.block.querySelectorAll('.sld-cell img')].map((im) => im.decode().catch(() => {})));
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    /* 계측 — 긴 작업 · 함수 시간 */
    window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ entryTypes: ['longtask'] });
    window.__fn = {};
    const wrap = (name) => { const f = window[name]; if (typeof f !== 'function') return; window[name] = function (...a) { const t0 = performance.now(); const r = f.apply(this, a); const rec = (t) => { const o = (window.__fn[name] ||= { n: 0, ms: 0 }); o.n++; o.ms += Math.round(t); }; if (r && typeof r.then === 'function') return r.finally(() => rec(performance.now() - t0)); rec(performance.now() - t0); return r; }; };
    ['html2canvas', 'pushHistory', 'renderSlideBlock', 'slidePrepare', 'scheduleAutoSave'].forEach(wrap);
    return made.block.id;
  });
  return { errs, id };
}
const red = (page) => page.evaluate(() => {
  const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
  return n;
});
const stats = (page) => page.evaluate(() => ({ lt: window.__lt.slice(), ltMax: Math.max(0, ...window.__lt), fn: JSON.parse(JSON.stringify(window.__fn)) }));

test('R1 GIF 단추 → 첫 미리보기 · 긴 작업 실측', async ({ page }) => {
  const { errs } = await scene(page);
  await openGif(page);   // ★기대 바뀜(12765 Q2) — GIF 단추 = 접힌 GIF 절 몸 · 머리 접기 단추로 펼침(t0 앞 = 잰 구간 밖)
  const t0 = Date.now();
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 10000 }).toBeGreaterThan(50);
  const s = await stats(page);
  console.log('[R1 실측]', JSON.stringify({ toFirstMs: Date.now() - t0, ...s }));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R2 효과 6번 0.12초 간격 → 칸 찍기 ≤ 1번 · 클릭 반응 지연', async ({ page }) => {
  const { errs } = await scene(page);
  await openGif(page);   // ★기대 바뀜(12765 Q2) — GIF 단추 = 접힌 GIF 절 몸 · 머리 접기 단추로 펼침
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 10000 }).toBeGreaterThan(50);
  await page.evaluate(() => { window.__lt.length = 0; window.__fn = {}; });
  const seq = ['slide-fade', 'slide-vflow', 'slide-swipe', 'slide-center', 'slide-wipe', 'slide-vstep'];
  await page.evaluate((seq) => new Promise((done) => {
    window.__lag = []; const T0 = performance.now();
    seq.forEach((fx, i) => setTimeout(() => {
      const t = performance.now(); window.__lag.push({ fx, late: Math.round(t - T0 - i * 120) });   // 예약보다 늦게 돈 몫 = 앞 작업이 메인 스레드를 쥔 몫
      document.querySelector(`#anim-list .anim-item[data-id="${fx}"]`).click();
      const c = performance.now(); requestAnimationFrame(() => { window.__lag[i].paint = Math.round(performance.now() - c); window.__lag[i].click = Math.round(c - t); if (i === seq.length - 1) done(); });
    }, i * 120));
  }), seq);
  await expect.poll(() => page.evaluate(() => document.querySelector('#anim-list .anim-item.active')?.dataset.id), '[전제] 마지막 효과').toBe(seq.at(-1));
  await expect.poll(() => red(page), { message: '★끝 미리보기에 사진', timeout: 10000 }).toBeGreaterThan(50);
  const s = await stats(page), lag = await page.evaluate(() => window.__lag);
  console.log('[R2 실측]', JSON.stringify({ lag, ...s }));
  const h2c = s.fn.html2canvas?.n || 0;
  expect(h2c, `★빠른 연속 클릭 = 칸 찍기 마지막 것만(≤1) · 받은 ${h2c} · ${JSON.stringify(s.fn)}`).toBeLessThanOrEqual(1);
  const worst = Math.max(...lag.map((l) => l.late + l.click + l.paint));
  expect(worst, `★클릭 → 다음 그림틀 최악 지연 ${worst}ms ≤ 400 · ${JSON.stringify(lag)}`).toBeLessThanOrEqual(400);
  expect(errs, errs.join(' | ')).toEqual([]);
});
