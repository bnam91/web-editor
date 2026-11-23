/* 프레임 그리드 성능 게이트(GRID-FRAME-MODE-P1-01) 전용 설정 — ⛔DOM 전수에 안 낀다(tests/dom 밖 · 시간 단언 없음 = 흔들림 0).
 * 실행: npx playwright test --config=tests/measure/frame-grid-perf/playwright.config.js
 * 결과: FG_PERF_OUT(기본 test-results/frame-grid-perf.json) — 판정은 사람이 PLAN 예산과 대조한다. */
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: __dirname,
  timeout: 600000,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: { browserName: 'chromium', headless: true },
});
