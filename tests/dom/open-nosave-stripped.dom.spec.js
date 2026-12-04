/* open-nosave-stripped — 열기만 했는데 «직렬화가 벗기는 런타임 표시»가 자동저장을 건다(OPEN-NOSAVE · 지디 r198 GO)
 * 왜: 깨진 그림 판을 열면 로드 억제 창이 닫힌 «뒤» 그림 실패 표시(image-handling.js 캡처 · class asset-img-failed + alt)가 붙는다.
 *     직렬화는 그 표시를 벗기는데(section-serialize.js) 감시자는 alt 변이를 편집으로 읽어 → 사용자 손 0 인데 proj.json 이 다시 쓰였다
 *     (인텔 실앱 c43/c44 · updatedAt·키 4개만 바뀜 · 타이밍 따라 2/3).
 * 칸: N1 창 뒤 그림 실패 = 미저장 안 섬 · 저장본 안 바뀜 · 캔버스 세대 안 오름 | N2 [양성] 그 뒤 글 한 글자 = 저장 남
 *     N3 [음성] 창 뒤 «벗기지 않는» 속성 변이(data-align)는 그대로 편집
 *     N4 [음성] 한 요소에 중립(그림 실패 표시 걷기) + 진짜 변이(data-x) 섞인 묶음 = 편집 · N5 childList — 벗기는 덮개(하프톤) 붙임·뗌 = 편집 아님 · 글 블럭 지움 = 편집
 *     N6 [음성] 256K 넘는 속성을 가진 요소의 중립 변이 = 묻지 않고 편집(shortcut) — 리뷰 r1 ③(지디 261204)
 * 결정성: 그림 요청을 붙잡아 두었다가 억제가 풀린 «뒤»에 404 로 놓는다 — 실패가 늘 창 뒤에 떨어진다.
 * 변이: 감시자의 «직렬화가 벗기나» 가름을 빼면 N1 빨강 · 그 가름을 «속성이면 다 중립»으로 넓히면 N3 빨강.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, ORIGIN } = require('./_root-harness.js');

const PID = 'proj_1700000000919';
const LSK = `web-editor-autosave__${PID}`;
const released = (page) => page.waitForFunction(() => window.state._suppressAutoSave === false);
const frames = (page) => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 0)))));
const CANVAS = '<div class="section-block" id="sec_ons"><div class="section-inner" style="padding-left: 32px; padding-right: 32px;">'
  + '<div class="text-block" id="tb_ons"><div class="tb-body">글</div></div>'
  + '<div class="asset-block" id="ab_ons" data-align="left" style="width: 300px;"><img class="asset-img" src="/__ons/miss.png"></div>'
  + '</div></div>';

async function openBroken(page) {
  let held; const gotReq = new Promise((r) => { held = r; });
  const errs = await bootApp(page);
  await page.route('**/__ons/**', (route) => held(route));   // ★bootApp 뒤 — 나중 route 가 먼저 돈다
  await page.goto(`${ORIGIN}/index.html?project=${PID}`);
  await page.waitForFunction(() => typeof window.applyProjectData === 'function' && typeof window.addSection === 'function' && document.readyState === 'complete', null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.addSection(); });
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 15000 });
  // 열기 = 진짜 적용 길(applyProjectData) · 깨진 그림 하나 든 판
  await page.evaluate((c) => { const s = JSON.parse(window.serializeProject()); s.pages.forEach((p) => { p.canvas = c; }); window.applyProjectData(s); }, CANVAS);
  const route = await gotReq;
  await released(page); await frames(page);
  const pre = await page.evaluate((k) => ({ unsaved: window.hasUnsavedChanges(), ts: localStorage.getItem(k + '_ts'), gen: window.__canvasGen(), img: !!document.querySelector('#ab_ons img.asset-img:not(.asset-img-failed)') }), LSK);
  await route.fulfill({ status: 404, body: '' });   // ★창이 닫힌 «뒤» 실패
  await page.waitForFunction(() => !!document.querySelector('#ab_ons img.asset-img-failed[alt]'), null, { timeout: 10000 });
  await frames(page);
  return { errs, pre };
}

test('N1 창 뒤 그림 실패 표시 — 편집 아님(미저장 0 · 저장본 그대로 · 세대 그대로)', async ({ page }) => {
  const { pre } = await openBroken(page);
  expect(pre.img, '[전제] 그림이 아직 실패 전이다(창 뒤에 실패시킨다)').toBe(true);
  expect(pre.unsaved, '[전제] 열기만 한 상태는 미저장이 아니다').toBe(false);
  const r = await page.evaluate((k) => ({ unsaved: window.hasUnsavedChanges(), pending: window.__dragEditStateForTest().pending, gen: window.__canvasGen() }), LSK);
  expect(r.unsaved, '★그림 실패 표시(직렬화가 벗김)가 편집으로 잡혀 저장이 걸렸다').toBe(false);
  expect(r.pending, '★저장을 기다리고 있다').toBe(false);
  expect(r.gen, '★직렬화가 벗기는 변이가 캔버스 세대를 올렸다').toBe(pre.gen);
  // 미저장 0 = 예약 0(scheduleAutoSave 가 예약 «전»에 미저장을 세운다) ⇒ 디바운스를 기다리지 않는다(고정 대기 자 W3)
  expect(await page.evaluate((k) => localStorage.getItem(k + '_ts'), LSK), '★열기만 했는데 저장본이 다시 쓰였다').toBe(pre.ts);
});

test('N2 [양성] 그 뒤 글 한 글자 — 평소대로 저장된다', async ({ page }) => {
  await openBroken(page);
  await page.evaluate(() => { const el = document.querySelector('#tb_ons .tb-body'); el.textContent = '글N2'; el.dispatchEvent(new InputEvent('input', { bubbles: true })); });
  await expect.poll(() => page.evaluate((k) => (localStorage.getItem(k) || '').includes('글N2'), LSK), { message: '★고친 글이 저장되지 않았다', timeout: 15000 }).toBe(true);
});

test('N3 [음성] 창 뒤 «벗기지 않는» 속성 변이는 편집이다', async ({ page }) => {
  await openBroken(page);
  const gen0 = await page.evaluate(() => window.__canvasGen());
  await page.evaluate(() => document.getElementById('ab_ons').setAttribute('data-align', 'right'));
  await frames(page);
  expect(await page.evaluate(() => window.hasUnsavedChanges()), '★내용 속성 변이가 편집으로 안 잡혔다').toBe(true);
  expect(await page.evaluate(() => window.__canvasGen()), '★내용 속성 변이가 세대를 안 올렸다').toBeGreaterThan(gen0);
});

const unsavedAfter = async (page, fn) => { await page.evaluate(fn); await frames(page); return page.evaluate(() => window.hasUnsavedChanges()); };

test('N4 [음성] 한 요소 섞인 묶음(중립 + 진짜) = 편집', async ({ page }) => {
  await openBroken(page);
  expect(await unsavedAfter(page, () => { const i = document.querySelector('#ab_ons img'); i.removeAttribute('alt'); i.classList.remove('asset-img-failed', 'asset-img-failed-alt'); i.setAttribute('data-x', '1'); }), '★중립 변이에 섞인 진짜 변이가 편집으로 안 잡혔다').toBe(true);
});

test('N5 childList — 벗기는 덮개 붙임·뗌 = 편집 아님 · 글 블럭 지움 = 편집', async ({ page }) => {
  await openBroken(page);
  expect(await unsavedAfter(page, () => { const h = document.createElement('img'); h.className = 'asset-halftone'; h.id = 'ht_ons'; document.getElementById('ab_ons').appendChild(h); }), '★직렬화가 지우는 덮개를 붙인 게 편집으로 잡혔다').toBe(false);
  expect(await unsavedAfter(page, () => document.getElementById('ht_ons').remove()), '★직렬화가 지우는 덮개를 뗀 게 편집으로 잡혔다').toBe(false);
  expect(await unsavedAfter(page, () => document.getElementById('tb_ons').remove()), '★글 블럭 지움이 편집으로 안 잡혔다').toBe(true);
});

test('N6 [음성] 256K 넘는 속성 요소의 중립 변이 = 편집(묻지 않음)', async ({ page }) => {
  await openBroken(page);
  await page.evaluate(() => document.querySelector('#ab_ons img').setAttribute('data-big', 'x'.repeat(270000)));
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 15000 });   // 큰 속성 넣은 편집의 저장이 끝나기를
  expect(await unsavedAfter(page, () => { const i = document.querySelector('#ab_ons img'); i.removeAttribute('alt'); i.classList.remove('asset-img-failed', 'asset-img-failed-alt'); }), '★256K 넘는 요소인데 탐침이 돌았다(shortcut 이 안 걸림)').toBe(true);
});
