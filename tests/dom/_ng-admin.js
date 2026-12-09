/* _ng-admin.js — 새 그리드 시험 차림 «관리자 켬» 한 자리(13579 ④ 관리자 문 · 대성 261209 · 공유 하네스 _root-harness.js 손 0)
 *   까닭: 새 그리드를 «처음부터 만드는» 입구(툴바 «그리드(새)» · addFrameGrid)가 관리자에게만 열림(ADMIN-GATE-13579.md 꼴 A + (나)) → 그 입구로 차리는 spec 은 관리자로 돌아야 9470 그대로
 *   쓰는 법: spec 맨 위 require('./_ng-admin.js') 한 줄 — 그 파일 test 마다 page 에 addInitScript: window.__admin 이 생기는 순간(settings-admin.js:600 `w.__admin = {…}`)
 *     _forceState({ ok: true, isAdmin: true })(C7c block-opacity.dom.spec.js:88 과 같은 값) · 판정 술어 animGifVisible(true, __admin.state()) 가 첫 줄부터 «관리자»
 *   ⛔비관리자 판(관리자 문 spec 의 비admin 길)은 이 모듈을 부르지 않는다 · 하네스 기본(비관리자)을 바꾸지 않는다 */
const { test } = require('@playwright/test');
/* ★차림이 안 먹던 까닭(지혜맥 13193fcd1 · addFrameGrid null · 대성 진단 요청): 워커 하나가 spec 여러 벌을 차례로 싣는데 require 는 캐시 → 이 모듈 몸(test.beforeEach 등록)이
   «처음 실은 spec 한 벌»에서만 돌고 나머지 spec 엔 훅이 0 → 관리자 켬이 안 섬. ⇒ 실릴 때마다 다시 돌게 캐시에서 제 자리를 지움(그 spec 의 suite 에 훅이 붙음) */
delete require.cache[__filename];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    let real;
    Object.defineProperty(window, '__admin', { configurable: true, enumerable: true,
      get() { return real; },
      set(v) { real = v; try { v?._forceState?.({ ok: true, isAdmin: true }); } catch (e) { /* 관리자 켬 실패 = 시험이 [전제]에서 보임 */ } } });
  });
});
