/* sec-canvas-open-electron — SEC-SANITIZE-CANVAS-SRCDOC-01 (지디 261203)
 *   물음: 만든 프로젝트 파일을 «열기만» 해도(applyProjectData → sanitizeCanvasHtml → canvas.innerHTML)
 *         캔버스 안 마크업이 편집 창 맥락에서 스크립트를 돌리나.
 *   ⚠️넣는 꼴은 재현 꼴 그대로지만 «도는 내용»은 해 없는 표식(창에 깃발 하나)뿐 — 앱 API 를 겨누는 판은 공개 기록 밖(지디 261203).
 *   O1 iframe srcdoc — 열고 나서 그 틀이 다 뜰 때까지(load) 기다린 뒤, 부모 쪽 표식이 안 섰나
 *   O2 svg <a> 의 href 를 animate 로 바꾸는 꼴 — 그 링크를 누른 뒤 표식이 안 섰나
 *   양성대조: 같은 열기로 들어간 정상 글 블럭은 남아야 한다(열기 자체가 안 된 초록 배제).
 *   ⛔앱 = 격리 프로필(새 userData) + CDP 9440~9449(E2E_SECOPEN_PORT · 기본 9443) · MCP 띠 9610~9629(E2E_MCP_PORT · 기본 9619) · 9334·현빈 창 무접촉
 *   ⛔외부 전송 0 · 표식 = 깃발 1 만 세운다.
 *   실행: E2E_SECOPEN_PORT=9443 E2E_MCP_PORT=9619 npx playwright test tests/e2e/sec-canvas-open-electron.spec.js --retries=0 --workers=1
 */
const { test, expect } = require('@playwright/test');
const path = require('path');
const { launchIsolated } = require('./helpers.js');
const { mkTmpRoot } = require('../unit/_tmproot.js');

const ROOT = path.join(__dirname, '..', '..');
const PORT = process.env.E2E_SECOPEN_PORT || '9443';
const MCP = process.env.E2E_MCP_PORT || '9619';
if (!(Number(PORT) >= 9440 && Number(PORT) <= 9449)) throw new Error(`CDP 포트는 9440~9449 (받음 ${PORT})`);

let app, page;
test.beforeAll(async () => {
  app = await launchIsolated({ port: PORT, profile: path.join(mkTmpRoot('sec-open-e2e-'), 'ud'), mcpPort: MCP, cwd: ROOT });
  page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');
  if (page.url().includes('projects.html')) {
    await page.click('#btn-new');
    await page.waitForURL(/index\.html\?project=/, { timeout: 30000 });
  }
  await page.waitForFunction(() => typeof window.applyProjectData === 'function' && typeof window.serializeProject === 'function', null, { timeout: 30000 });
});
test.afterAll(async () => {   // 닫기가 «저장 안 한 변경» 물음 등으로 멎을 수 있다 — 10초 뒤엔 내가 띄운 그 프로세스만 끈다
  if (!app) return;
  const shut = await Promise.race([app.close().then(() => true, () => true), new Promise((r) => setTimeout(() => r(false), 10000))]);
  if (!shut) try { app.process().kill(); } catch (_) {}
});

/** 지금 프로젝트를 직렬화해 캔버스만 바꿔 «파일에서 연 것처럼» 다시 연다. */
const openWith = (inner) => page.evaluate((inner) => {
  const data = JSON.parse(window.serializeProject());
  const sec = `<section class="section-block" id="sec_open_t"><div class="section-inner"><div class="text-block" id="tb_keep"><div class="tb-body">정상 글</div></div>${inner}</div></section>`;
  data.pages = (data.pages || []).map((p, i) => (i === 0 ? { ...p, canvas: sec } : p));
  if (!data.pages.length) data.canvas = sec;
  window.applyProjectData(data);
  return !!document.getElementById('tb_keep');
}, inner);

test('O1 열기 — 틀(srcdoc) 안 스크립트가 편집 창 맥락에서 안 돈다', async () => {
  await page.evaluate(() => { delete window.__secO1; });
  const kept = await openWith('<iframe id="fr_o1" srcdoc="&lt;script&gt;parent.__secO1 = 1&lt;/script&gt;"></iframe>');
  expect(kept, '[전제] 열기로 정상 글 블럭이 들어옴').toBe(true);
  await page.evaluate(() => new Promise((r) => {   // 틀이 남았으면 다 뜰 때까지 — 스크립트는 load 전에 돈다
    const f = document.getElementById('fr_o1');
    if (!f) return r();
    try { const d = f.contentDocument; if (d?.URL === 'about:srcdoc' && d.readyState === 'complete') return r(); } catch (_) { return r(); }   // 첫 about:blank 의 complete 는 안 센다
    f.addEventListener('load', () => r(), { once: true });
  }));
  expect(await page.evaluate(() => window.__secO1 ?? null), '★열기만으로 스크립트 실행 0').toBe(null);
});

test('O2 열기 — svg 링크 href 를 바꾸는 animate 꼴이 누르면 안 돈다', async () => {
  await page.evaluate(() => { delete window.__secO2; });
  const kept = await openWith('<svg width="80" height="40"><a id="a_o2"><animate attributeName="href" values="javascript:window.__secO2=1" /><text x="4" y="24">x</text></a></svg>');
  expect(kept, '[전제] 열기로 정상 글 블럭이 들어옴').toBe(true);
  await page.evaluate(() => { const a = document.getElementById('a_o2'); if (a) a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); });
  const ran = await page.waitForFunction(() => window.__secO2 != null, null, { timeout: 2000 }).then(() => true, () => false);
  expect([ran, await page.evaluate(() => window.__secO2 ?? null)], '★누름 = 스크립트 실행 0').toEqual([false, null]);
});
