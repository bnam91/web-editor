/* ko-sweep-83-settings-chrome-f9.dom.spec.js — 시트 0.9.16 83행 SETTINGS-MODAL-CHROME-KOREAN-01 빨 먼저(intel-f9 · 탑 261224 · 현빈 GO 18940 · 바탕 dev 5f22b66d7 · 시험 손)
 *   원문: 설정 창 테두리 글이 아직 한글 — 머리 «환경설정» · 왼쪽 탭(API 토큰·단축키·이스터에그·성능·버전 기록·협업·공지·개발자·디버깅) · 아래 단추(기본값 복원·취소·저장) → 영어(키·저장 값 바꿈 0)
 *   잼 = 진짜 앱(관리자 켬 = 공지 탭 보임)에서 openSettingsModal() → 머리 제목 · 보이는 탭 전부 · 아래 단추 셋 의 보이는 글 «한글 0»
 *   무변 = 탭 열쇠(data-tab) 차례 · 단추 id 셋 · 탭 눌러 열리는 칸(data-pane) 짝 = 이 바탕(5f22b66d7) 값 그대로
 *   ★낱말은 정하지 않음(영어 문구 = 짓는 손 몫) · 탭 안 몸(칸 글)은 이 줄 밖
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ko-sweep-83-settings-chrome-f9.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { bootApp } = require('./_root-harness.js');

const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
async function openModal(page) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errs = await bootApp(page);
  /* 하네스 가짜 electronAPI(_root-harness.js:77)는 한 겹(electronAPI.x() 만) — 탭 칸들이 부르는 두 겹(higgsfield.status · collab invites · notice noticeList…)이 없어 칸이 그 자리에서 던짐(테두리와 무관)
     → 깊은 가짜로 감쌈: 어느 겹이든 부르면 null(higgsfield.status 만 «빈 키» 답) · 하네스 파일 손 0 */
  await page.evaluate(() => {
    const deep = () => new Proxy(function () { return Promise.resolve(null); }, { get: (t, k) => (k === 'then' ? undefined : deep()) });
    const hf = new Proxy({ status: async () => ({ hasKey: false }) }, { get: (t, k) => t[k] || deep() });
    window.electronAPI = new Proxy({}, { get: (_, k) => (k === 'higgsfield' ? hf : k === 'then' ? undefined : deep()) });
    window.openSettingsModal();
  });
  await page.waitForFunction(() => { const m = document.querySelector('.settings-modal-shell'); return m && m.getClientRects().length > 0; }, null, { timeout: 8000 });
  await page.waitForFunction(() => !!document.querySelector('.settings-tab[data-tab="notice"]'), null, { timeout: 5000 }).catch(() => {});
  return errs;
}
const chrome = (page) => page.evaluate(() => {
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const m = document.querySelector('.settings-modal-shell');
  const txt = (e) => (e?.textContent || '').replace(/\s+/g, ' ').trim();
  return {
    title: txt(m.querySelector('.settings-modal-title')),
    tabs: [...m.querySelectorAll('.settings-tab')].filter(vis).map((b) => ({ key: b.dataset.tab, text: txt(b) })),
    foot: ['settings-reset-btn', 'settings-cancel-btn', 'settings-save-btn'].map((id) => ({ id, text: txt(document.getElementById(id)), shown: vis(document.getElementById(id)) })),
  };
});

test('S1 머리 제목 «환경설정» 자리 = 한글 0', async ({ page }) => {
  const errs = await openModal(page); const c = await chrome(page);
  expect(c.title, '[전제] 머리 제목 글 있음').not.toBe('');
  expect(HANGUL.test(c.title) ? c.title : null, '★머리 제목에 한글').toBe(null);
  expect(errs).toEqual([]);
});
test('S2 왼쪽 탭 = 보이는 탭 전부 한글 0 · 탭 열쇠 차례 무변', async ({ page }) => {
  const errs = await openModal(page); const c = await chrome(page);
  const keys = c.tabs.map((t) => t.key);
  expect(keys.length, '[전제] 탭 8 이상(원문 9 · 협업·마켓은 깃발 따라)').toBeGreaterThanOrEqual(8);
  expect(keys.includes('notice'), '[전제] 관리자 = 공지 탭 보임').toBe(true);
  /* 무변 — 이 바탕 차례(협업·마켓 깃발 꺼짐이면 빠짐) */
  expect(keys.filter((k) => !['collab', 'market'].includes(k)), '탭 열쇠 차례 무변').toEqual(['api', 'shortcuts', 'easter', 'perf', 'version', 'notice', 'dev', 'debug']);
  expect(c.tabs.filter((t) => HANGUL.test(t.text)).map((t) => `${t.key}=${t.text}`), '★탭 글에 한글').toEqual([]);
  expect(errs).toEqual([]);
});
test('S3 아래 단추 셋(기본값 복원·취소·저장) = 한글 0 · id 무변', async ({ page }) => {
  const errs = await openModal(page); const c = await chrome(page);
  expect(c.foot.map((f) => f.shown), '[전제] 단추 셋 보임(id 무변)').toEqual([true, true, true]);
  expect(c.foot.filter((f) => HANGUL.test(f.text)).map((f) => `${f.id}=${f.text}`), '★아래 단추 글에 한글').toEqual([]);
  expect(errs).toEqual([]);
});
test('S4 [무변] 탭 누르면 같은 열쇠 칸이 열림 — 탭↔칸 짝 그대로', async ({ page }) => {
  const errs = await openModal(page);
  const keys = (await chrome(page)).tabs.map((t) => t.key).filter((k) => k !== 'dev');   // dev = «보이되 안 눌림»(MVP 제외)
  for (const k of keys) {
    await page.evaluate((k) => document.querySelector(`.settings-tab[data-tab="${k}"]`).click(), k);
    const open = await page.evaluate(() => { const vis = (e) => !!e && e.getClientRects().length > 0; return [...document.querySelectorAll('.settings-pane')].filter(vis).map((p) => p.dataset.pane); });
    expect(open, `탭 ${k} → 칸 ${k}`).toEqual([k]);
  }
  expect(errs).toEqual([]);
});
