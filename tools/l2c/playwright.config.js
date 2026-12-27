/* L2c 기능 대장 뜨기 전용 설정 — tests/dom 설정 그대로 · testDir 만 이 폴더(전수 DOM 에 안 섞임) */
const base = require('../../tests/dom/playwright.dom.config.js');
module.exports = { ...base, testDir: __dirname, retries: 0, workers: 1 }   /* afterAll 이 한 파일에 덧써서 1 */;
