/* drag-rule-census.spec.js — P1.5 ⒝ «:has 규칙별 기여» (지디 261124 · 큰 것부터 칸 제외/좁히기)
 * 같은 끌기(S8 새)를 «:has 규칙 하나만 지운 판»으로 규칙마다 잰다 → 기준판 대비 RecalcStyleDuration 줄어든 몫 = 그 규칙의 몫.
 * 재기 전용(시간 단언 0). 실행: FG_RULE_OUT=… npx playwright test --config=tests/measure/frame-grid-perf/playwright.config.js drag-rule-census.spec
 * FG_RULE_SCENE(기본 S8) · FG_RULE_REPS(기본 2 — 판마다 중앙값) · FG_RULE_RE(기본 :has\( — 대상 규칙 정규식) */
const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { SCENES, boot, build, dragProbe } = require('./_scene.js');

const OUT = process.env.FG_RULE_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-rule-census.json');
const SCENE = SCENES.find(s => s.key === (process.env.FG_RULE_SCENE || 'S8'));
const REPS = Number(process.env.FG_RULE_REPS || 2);
const RE = process.env.FG_RULE_RE || ':has\\(';

async function run(browser, ruleIdx) {   // ruleIdx = null → 기준판(안 지움)
  const page = await browser.newPage();
  try {
    await boot(page); await build(page, SCENE, 'new');
    const sel = ruleIdx == null ? null : await page.evaluate(({ re, k }) => {
      let n = 0; const r = new RegExp(re);
      for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (_) { continue; }
        for (let i = 0; i < rs.length; i++) if (rs[i].selectorText && r.test(rs[i].selectorText)) { if (n++ === k) { const t = rs[i].selectorText; sh.deleteRule(i); return t; } } }
      return null;
    }, { re: RE, k: ruleIdx });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const g = (ms, k) => (ms.find(x => x.name === k) || {}).value || 0;
    const m0 = (await cdp.send('Performance.getMetrics')).metrics;
    const d = await dragProbe(page, 'new');
    const m1 = (await cdp.send('Performance.getMetrics')).metrics;
    return { sel, style: Math.round((g(m1, 'RecalcStyleDuration') - g(m0, 'RecalcStyleDuration')) * 10000) / 10, p95: d.p95, frames: d.frames, moved: d.moved };
  } finally { await page.close(); }
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

test(':has 규칙별 끌기 스타일 재계산 몫', async ({ browser }) => {
  const count = await (async () => { const p = await browser.newPage(); await boot(p);
    const n = await p.evaluate((re) => { let n = 0; const r = new RegExp(re); for (const sh of document.styleSheets) { try { for (const x of sh.cssRules) if (x.selectorText && r.test(x.selectorText)) n++; } catch (_) {} } return n; }, RE);
    await p.close(); return n; })();
  const base = []; for (let i = 0; i < REPS; i++) base.push((await run(browser, null)).style);
  const b = med(base);
  const rows = [];
  for (let k = 0; k < count; k++) {
    const rs = []; let sel = null, last = null;
    for (let i = 0; i < REPS; i++) { last = await run(browser, k); sel = last.sel; rs.push(last.style); }
    rows.push({ k, sel, style: med(rs), saved: Math.round((b - med(rs)) * 10) / 10, moved: last.moved });
  }
  rows.sort((x, y) => y.saved - x.saved);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), scene: SCENE.key, reps: REPS, base, baseMed: b, count, rows }, null, 1));
  console.log(`base ${b} (${base.join(',')}) · rules ${count}`);
  for (const r of rows.slice(0, 15)) console.log(`${String(r.saved).padStart(7)}  ${r.style}  ${r.moved ? '' : '!moved '}${(r.sel || '').slice(0, 150)}`);
});
