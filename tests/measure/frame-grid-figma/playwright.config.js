/* frame-grid Figma 재현 장면 — 기대 PNG·JSON 만들기 전용(DOM 전수 밖 · 단언 = 장면이 섰는가만). FG_FIGMA_OUT 폴더로 낸다. */
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({ testDir: __dirname, timeout: 60000, retries: 0, workers: 1, reporter: [['list']], use: { browserName: 'chromium', headless: true } });
