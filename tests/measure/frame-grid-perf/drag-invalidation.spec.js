/* drag-invalidation.spec.js — P1.5: 끌기 동안 «스타일 재계산을 일으킨 바뀜»을 크롬 추적(invalidationTracking)으로 센다 (재기 전용)
 * 장면마다 새 페이지 · 같은 끌기(_scene.js dragProbe) 를 browser.startTracing 으로 둘러싼다.
 *   UpdateLayoutTree(=스타일 재계산 한 번) 시간·건드린 요소 수 합 · 그 앞의 ScheduleStyleInvalidationTracking 이유(바뀐 class·속성·노드 추가) 상위
 * 결과: FG_INV_OUT 폴더(장면별 원본 trace json + 요약 json) · 콘솔 표. 원본 trace 는 크롬 DevTools «성능» 탭에 그대로 끌어 넣어 볼 수 있다.
 * 실행(단발·1워커): npx playwright test --config=tests/measure/frame-grid-perf/playwright.config.js drag-invalidation */
const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { SCENES, boot, build, dragProbe } = require('./_scene.js');
const OUTDIR = process.env.FG_INV_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-inv');
const WANT = (process.env.FG_INV_SCENES || 'S8').split(',');
const CATS = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking'];

function summarize(trace) {
  const ev = trace.traceEvents || [];
  const ult = ev.filter(e => e.name === 'UpdateLayoutTree' && e.ph === 'X');
  const recalc = { n: ult.length, ms: Math.round(ult.reduce((a, e) => a + (e.dur || 0), 0) / 100) / 10, elements: ult.reduce((a, e) => a + ((e.args && e.args.elementCount) || 0), 0) };
  const why = new Map();
  for (const e of ev) {
    if (e.name !== 'ScheduleStyleInvalidationTracking' && e.name !== 'StyleRecalcInvalidationTracking' && e.name !== 'StyleInvalidatorInvalidationTracking') continue;
    const d = (e.args && e.args.data) || {};
    const k = [e.name.replace('InvalidationTracking', ''), d.changedClass ? 'class:' + d.changedClass : '', d.changedAttribute ? 'attr:' + d.changedAttribute : '', d.changedPseudo ? 'pseudo:' + d.changedPseudo : '', d.reason || '', (d.nodeName || '').split(' ')[0]].filter(Boolean).join(' ');
    why.set(k, (why.get(k) || 0) + 1);
  }
  return { recalc, why: [...why].sort((a, b) => b[1] - a[1]).slice(0, 25) };
}

test('끌기 스타일 무효화 이유 추적', async ({ browser }) => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const all = [];
  for (const s of SCENES.filter(x => WANT.includes(x.key))) for (const model of ['old', 'new']) {
    const page = await browser.newPage();
    await boot(page);
    await build(page, s, model);
    const file = path.join(OUTDIR, `trace-${s.key}-${model}.json`);
    await browser.startTracing(page, { path: file, categories: CATS });
    const d = await dragProbe(page, model);
    await browser.stopTracing();
    const sum = summarize(JSON.parse(fs.readFileSync(file, 'utf8')));
    all.push({ scene: s.key, model, drag: d, ...sum });
    console.log(`${s.key} ${model}: recalc ${sum.recalc.n}회 ${sum.recalc.ms}ms 요소합 ${sum.recalc.elements} · p95 ${d.p95} moved ${d.moved}`);
    for (const [k, n] of sum.why.slice(0, 12)) console.log(`   ${String(n).padStart(6)}  ${k}`);
    await page.close();
  }
  fs.writeFileSync(path.join(OUTDIR, 'summary.json'), JSON.stringify(all, null, 1));
});
