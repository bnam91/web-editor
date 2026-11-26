/* slide-fx-throttle-lag — 0.9.13 227행 GIF-BTN-FREEZE-SLIDEFX-LAG-01 9판 되돌림(미카사 아이맥 · f0e9b5a32): 효과 이름 0.12초 간격 6번 = 1.6~1.9초 멈춤 3번.
 *   srv(빠른 기계)에선 앞 고침(9266d6384 · 160ms 모음) 뒤 찍기 1번 · longtask 0 ⇒ 느린 기계 흉내 = CDP Emulation.setCPUThrottlingRate(×1 · ×4).
 *   장면 = 프레임 칸 셋(칸1 = 외부화 goya-asset://(IPC assetsReadAsDataUri 가짜 · 236 W3 꼴) · 칸2·3 = 800×800 data URL 사진).
 *   잣대: PerformanceObserver(longtask) · rAF 빈틈(100ms 넘는 프레임 끊김 [시작,길이] — 미카사 잰 법과 같음) · 무거운 손 호출 수·시간(html2canvas·slidePrepare·renderSlideBlock·pushHistory·scheduleAutoSave · IPC 읽기 수).
 *   S1 GIF 단추 · S2 효과 6번 0.12초 간격(스와이프→가운데 캐러셀 = 미카사 순서) · S3 미카사 실측 누름 간격(324,524,742 … ≈0.2초 = 모음 160ms 보다 김) · S4 효과 하나씩 1초 간격 10번(미카사 동작3).
 *   ★단언(지디 GO 261126): S3 찍기 ≤ 1 · S4 = 10개를 두 바퀴 — 첫 바퀴 찍기 = 처음 보는 꼴마다 1번(꼴 = 가로·세로·꽉 · 연 꼴 가로는 이미 있음 ⇒ 2) ·
 *     두 바퀴 합 ≤ 2(같은 꼴 다시 = 0) · 둘째 바퀴 100ms 넘는 끊김 중 >500ms 0.
 *   문턱 500ms 근거(아이맥 ×1 실측 9a2046fab): 찍기 한 번 = 빈틈 783~983ms(미카사 실앱 1.6~1.9초) · 찍기 없는 끊김 = 117~183ms ⇒ 500 = 둘 사이(찍기만 걸린다).
 *   G1 [지킴] 칸 내용이 바뀌면 그 블럭 찍은 그림 캐시를 비운다 — 옛 그림(빨강)이 안 보이고 새 그림(파랑).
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

    for (const [name, seq, at] of [['S2 0.12초 간격 6번', SIX, SIX.map((_, i) => i * 120)], ['S3 미카사 누름 간격 6번', SIX, MIKASA_AT]]) {
      test(`${name} ×${rate}`, async ({ page }) => {
        test.setTimeout(180000);
        const { errs } = await open(page);
        await page.evaluate(() => new Promise((r) => setTimeout(r, 500)));
        await reset(page);
        await clicks(page, seq, at);
        await settle(page, seq.at(-1));
        const clk = await page.evaluate(() => window.__clk), s = await stats(page);
        console.log(`[${name.split(' ')[0]} ×${rate} 실측]`, JSON.stringify({ clk, ...s }));
        expect(s.fn.html2canvas?.n || 0, `★빠른 클릭 6번 = 칸 찍기 ≤ 1 · ${JSON.stringify(s.fn)}`).toBeLessThanOrEqual(1);
        expect(errs, errs.join(' | ')).toEqual([]);
      });
    }

    test(`S4 하나씩 1초 간격 10번 두 바퀴 ×${rate}`, async ({ page }) => {
      test.setTimeout(240000);
      const { errs } = await open(page);
      await page.evaluate(() => new Promise((r) => setTimeout(r, 500)));
      const out = [];
      for (const lap of [1, 2]) {
        await reset(page);
        await clicks(page, TEN, TEN.map((_, i) => i * 1000));
        await settle(page, TEN.at(-1));
        const clk = await page.evaluate(() => window.__clk), s = await stats(page);
        console.log(`[S4-${lap} ×${rate} 실측]`, JSON.stringify({ clk, ...s }));
        out.push(s);
      }
      const n1 = out[0].fn.html2canvas?.n || 0, n2 = out[1].fn.html2canvas?.n || 0;   // 스로틀에선 멈춤 뒤 누름이 몰려 160ms 모음이 꼴 하나를 건너뛸 수 있다 ⇒ 두 바퀴 합으로 «꼴마다 한 번»
      expect(n1, `★첫 바퀴 = 처음 보는 꼴(세로·꽉)마다 1번 ≤ 2 · ${JSON.stringify(out[0].fn)}`).toBeLessThanOrEqual(2);
      expect(n1 + n2, `★두 바퀴 합 = 꼴마다 한 번 ≤ 2(같은 꼴 다시 = 0) · 둘째 ${n2} · ${JSON.stringify(out[1].fn)}`).toBeLessThanOrEqual(2);
      expect(out[1].gaps.filter((g) => g[1] > 500), `★둘째 바퀴 >500ms 끊김 0 · ${JSON.stringify(out[1].gaps)}`).toEqual([]);
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  });
}

test('G1 [지킴] 칸 내용이 바뀌면 찍은 그림 캐시를 비운다 — 옛 그림 안 보임', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await scene(page);
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진(빨강)', timeout: 30000 }).toBeGreaterThan(50);
  for (const fx of ['slide-vflow', 'slide-fade', 'slide-flow']) {   // 꼴 셋을 다 캐시에
    await page.click(`#anim-list .anim-item[data-id="${fx}"]`);
    await expect.poll(() => page.evaluate((fx) => document.querySelector('.slide-block')._sldImgs?.key?.split('|')[1] + '|' + fx, fx), '[전제] 그 꼴 그림').toMatch(fx === 'slide-vflow' ? /^y\|/ : fx === 'slide-fade' ? /^xF\|/ : /^x\|/);
  }
  await page.evaluate(async () => {   // 칸 사진 셋 → 파랑
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#0000ff'; x.fillRect(0, 0, 64, 64);
    const url = cv.toDataURL('image/png');
    const imgs = [...document.querySelectorAll('.slide-block .sld-cell img')];
    imgs.forEach((im) => { im.src = url; });
    await Promise.all(imgs.map((im) => im.decode().catch(() => {})));
  });
  await page.click('#anim-list .anim-item[data-id="slide-vflow"]');   // 캐시에 있던 꼴 — 옛 그림이면 빨강이 남는다
  const blue = () => page.evaluate(() => {
    const cv = document.getElementById('anim-preview-canvas'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let r = 0, b = 0;
    for (let i = 0; i < d.length; i += 16) { if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) r++; if (d[i + 2] > 200 && d[i] < 60 && d[i + 1] < 60) b++; }
    return { r, b, cache: document.querySelector('.slide-block')._sldCache?.size };
  });
  await expect.poll(async () => { const v = await blue(); return v.b > 50 && v.r === 0; }, { message: `★바뀐 칸 = 파랑 · 옛 빨강 0`, timeout: 30000 }).toBe(true);
  const v = await blue();
  console.log('[G1 실측]', JSON.stringify(v));
  expect(v.cache, '★옛 꼴 그림은 버려졌다(지금 그림 하나)').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 227 ⓑ(현빈 17:13 GO) — 미리보기 칸 찍기 = 반 배율(SLIDE_PV_SCALE 0.5) · 내보내기 배율 무변.
 *   P1 미리보기 칸 그림 깨짐 0: 칸 셋 모두 사진 화소(가운데 빨강) · 가로세로 비율 = 살아 있는 칸과 같음(±3%) · 폭 = 칸 px × 0.5(±0.05)
 *   E1 [지킴] 내보내기(slidePrepare 옵션 없음) 칸 그림 폭 = 칸 px × 1(±0.05) · 미리보기(P)·내보내기 캐시 키가 갈리고 해상도가 섞이지 않음 */
const cellShots = (page, pv) => page.evaluate(async (pv) => {
  const b = document.querySelector('.slide-block');
  const imgs = pv ? b._sldImgs.imgs : await window.slidePrepare(b);
  const cells = [...b.querySelectorAll(':scope > .sld-track > .sld-cell')];
  return { key: b._sldImgs.key.split('|')[0], keys: [...(b._sldCache?.keys() || [])].map((k) => k.split('|').slice(0, 2).join('|')), shots: imgs.map((cv, i) => {
    const d = cv.getContext('2d').getImageData(Math.floor(cv.width / 2), Math.floor(cv.height / 2), 1, 1).data, c = cells[i];
    return { w: cv.width, h: cv.height, cw: c.offsetWidth, ch: c.offsetHeight, red: d[0] > 200 && d[1] < 60 && d[2] < 60 };
  }) };
}, pv);
test('P1 미리보기 칸 그림 = 반 배율 · 깨짐 0(사진 화소 · 비율)', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await scene(page);
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 30000 }).toBeGreaterThan(50);
  const v = await cellShots(page, true);
  console.log('[P1 실측]', JSON.stringify(v));
  expect(v.key, '[전제] 미리보기 그림').toBe('PF');
  expect(v.shots.length, '★칸 셋').toBe(3);
  for (const s of v.shots) {
    expect(s.red, `★칸 그림에 사진 화소 · ${JSON.stringify(s)}`).toBe(true);
    expect(Math.abs(s.w / s.h - s.cw / s.ch) / (s.cw / s.ch), `★비율 = 살아 있는 칸 ±3% · ${JSON.stringify(s)}`).toBeLessThan(0.03);
    expect(Math.abs(s.w / s.cw - 0.5), `★미리보기 = 반 배율 · ${JSON.stringify(s)}`).toBeLessThan(0.05);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('E1 [지킴] 내보내기 칸 그림 배율 무변(1) · 미리보기 캐시와 안 섞임', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await scene(page);
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 30000 }).toBeGreaterThan(50);
  const e = await cellShots(page, false);
  console.log('[E1 실측]', JSON.stringify(e));
  expect(e.key, '[전제] 내보내기 그림(머리 P 없음)').toBe('F');
  expect(e.keys.sort(), '★미리보기·내보내기 캐시 따로').toEqual(['F|x', 'PF|x']);
  for (const s of e.shots) {
    expect(s.red, `★내보내기 칸 그림 사진 · ${JSON.stringify(s)}`).toBe(true);
    expect(Math.abs(s.w / s.cw - 1), `★내보내기 = 배율 1(옛 판과 같음) · ${JSON.stringify(s)}`).toBeLessThan(0.05);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
