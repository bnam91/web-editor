/* drag-trace.spec.js — P1.5 끌기 성능 «주범 가르기» (GRID-FRAME-MODE-P15-01 · 고치기 전 표 한 장)
 *
 * 같은 끌기(_scene.js dragProbe)를 CDP 로 둘러싼다:
 *   ⑴ Performance.getMetrics 전후 차 — 스타일 재계산(RecalcStyle) · 레이아웃 · 스크립트 · 작업 전체 시간(ms)과 횟수
 *   ⑵ Profiler 표본(200µs) — JS 자기 시간 상위 함수 · 파일별 합
 *   ⑶ dragover 횟수(캡처 단계에서 셈) — «한 번에 얼마»를 내기 위해
 * 결과: FG_TRACE_OUT(기본 test-results/frame-grid-drag-trace.json) + 콘솔 표. 시간 단언 없음.
 * 실행(단발·1워커): npx playwright test --config=tests/measure/frame-grid-perf/playwright.config.js drag-trace
 *   FG_TRACE_SCENES=S8,P10 (기본) · ⚠️헤드리스 — 절대값보다 옛/새 «비율»과 «몫»으로 읽는다.
 */
const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { SCENES, boot, build, dragProbe } = require('./_scene.js');

const OUT = process.env.FG_TRACE_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-drag-trace.json');
const WANT = (process.env.FG_TRACE_SCENES || 'S8,P10').split(',');
const ABLATE = process.env.FG_TRACE_ABLATE || '';
const MODELS = (process.env.FG_TRACE_MODELS || 'old,new').split(',');
const MET = ['TaskDuration', 'ScriptDuration', 'RecalcStyleDuration', 'LayoutDuration', 'RecalcStyleCount', 'LayoutCount'];

function topSelf(profile, n = 15) {
  const byId = new Map(profile.nodes.map(x => [x.id, x]));
  const self = new Map();
  const dt = profile.timeDeltas || [];
  (profile.samples || []).forEach((id, i) => self.set(id, (self.get(id) || 0) + (dt[i] || 0) / 1000));   // µs → ms
  const fn = new Map(), file = new Map();
  for (const [id, ms] of self) {
    const cf = byId.get(id).callFrame;
    const u = (cf.url || '').replace(/^.*\/(js|vendor)\//, '$1/');
    const k = `${cf.functionName || '(anon)'} ${u ? u + ':' + (cf.lineNumber + 1) : ''}`.trim();
    fn.set(k, (fn.get(k) || 0) + ms);
    const fk = u || cf.functionName;
    file.set(fk, (file.get(fk) || 0) + ms);
  }
  const r = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, Math.round(v * 10) / 10]);
  return { fn: r(fn), file: r(file, 10) };
}

test('끌기 주범 가르기 — 스타일·레이아웃·스크립트 몫 + JS 상위 함수', async ({ browser }) => {
  const rows = [];
  for (const s of SCENES.filter(x => WANT.includes(x.key))) for (const model of MODELS) {
    const page = await browser.newPage();
    try {
      await boot(page);
      await build(page, s, model);
      await page.evaluate(() => { window.__dov = 0; document.addEventListener('dragover', () => { window.__dov++; }, true); });
      /* 걷어 보기(ablation) — FG_TRACE_ABLATE = 정규식: selectorText 가 맞는 CSS 규칙을 지운 판으로 같은 끌기를 잰다(«그 규칙이 주범인가»를 숫자로). 재기 전용. */
      const ablated = ABLATE ? await page.evaluate((src) => {
        const re = new RegExp(src); let n = 0;
        for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (_) { continue; }
          for (let i = rs.length - 1; i >= 0; i--) if (rs[i].selectorText && re.test(rs[i].selectorText)) { sh.deleteRule(i); n++; } }
        return n;
      }, ABLATE) : 0;
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Performance.enable');
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
      const m0 = (await cdp.send('Performance.getMetrics')).metrics;
      await cdp.send('Profiler.start');
      const d = await dragProbe(page, model);
      const { profile } = await cdp.send('Profiler.stop');
      const m1 = (await cdp.send('Performance.getMetrics')).metrics;
      const g = (ms, k) => (ms.find(x => x.name === k) || {}).value || 0;
      const met = Object.fromEntries(MET.map(k => [k, /Count$/.test(k) ? g(m1, k) - g(m0, k) : Math.round((g(m1, k) - g(m0, k)) * 10000) / 10]));
      const dov = await page.evaluate(() => window.__dov);
      rows.push({ scene: s.key, model, ablate: ABLATE || null, ablated, drag: d, dragover: dov, met, top: topSelf(profile) });
    } catch (e) {
      rows.push({ scene: s.key, model, fail: String(e).slice(0, 300) });
    }
    await page.close();
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), host: require('os').hostname(), rows }, null, 1));
  console.log('scene model  task  script  style(n)  layout(n)  dragover  p95  moved');
  for (const r of rows) {
    if (r.fail) { console.log(`${r.scene} ${r.model} FAIL ${r.fail}`); continue; }
    const m = r.met;
    console.log(`${r.scene.padEnd(5)} ${r.model.padEnd(5)}${r.ablate ? ' [-' + r.ablated + ' rules]' : ''} ${m.TaskDuration} ${m.ScriptDuration} ${m.RecalcStyleDuration}(${m.RecalcStyleCount}) ${m.LayoutDuration}(${m.LayoutCount}) ${r.dragover} ${r.drag.p95} ${r.drag.moved}`);
    console.log('   top fn: ' + r.top.fn.slice(0, 8).map(([k, v]) => `${v}ms ${k}`).join(' | '));
    console.log('   by file: ' + r.top.file.slice(0, 6).map(([k, v]) => `${v} ${k}`).join(' | '));
  }
});
