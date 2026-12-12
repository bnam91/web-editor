/* fill-12935.dom.spec.js — 현빈 12935 ⑤ · 지디 · 탑 차례 4: Fill 머리 엔드슬롯 = fill_v1.11 켬/끔 토글 꼴(8910 index.html:16201 «머리 ＋ → 공용 접기 토글») · 12821 에셋 R6 꼴을 남은 범위 블럭에
 *  범위 30 안 «칠 없음 = ＋» 가 남은 블럭 = 28 프레임(_std28 만) · 26 다각형(isPolyStd) — 둘 다 ＋ = 칠 켬 하나(prop-frame.js adapter.add 지난 색 · prop-shape.js adapter.add 지난 색) = R6 과 같은 조건
 *  T1 칠 없음 머리 = 접힌 토글 하나(id <p>-add 남김 · aria-expanded=false · «Fill 펼치기» · ＋ 꼴 클래스 0) · 누름 = 칠 생김 · 토글 열림 · 끔 = data-fill-hidden="1" 값 기억 · 다시 켬 = 같은 값
 *  T2 [지킴] 39 buzz 프레임 칠 없음 머리 = 옛 ＋(prop-sec-add ui-fill-add) 그대로(탭 줄 범위 밖 · 손 0)
 *  T3 39 buzz 칠 있음 머리 켬/끔 토글 그림 = 셰브런(지디 ⓐ 261208 · 아래 주석)
 *  고정 대기 0 — 패널 멈춤 = rAF 두 번 HTML 같음(expect.poll) */
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
/* ① f1 켬(통합 줄 27fbc486b · 지디 261209 · 대성 261210): 39 buzz·48 banner = 탭 줄 범위 안(_panel-frame.js COMP_TAB_FAMILY_SEL.f1) → 표준 꼴(깃발 읽어 범위 정함 · 끄면 옛 기대) */
const F1ON = /COMP_TAB_FAMILY = \{[^}]*\bf1: true/.test(require('fs').readFileSync(require('path').join(ROOT, 'js/props/_panel-frame.js'), 'utf8'));

async function clickEl(page, expr) {   // fill-12777 그대로 — 그 요소에 직접 누름 사건(std 꼴 줄 끝 − 는 안 보여도 id·동작 남김)
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const newOf = (cls) => `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__ccBefore.has(e))`;
const settle = (page, nn) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0; }, { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);
async function open(page, nn, add, cls) {
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); });
  await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf(cls), { timeout: 60000 });
  await page.evaluate((e) => { window.__ccT = (0, eval)(e)[0]; window.deselectAll?.(); }, newOf(cls));
  await clickEl(page, 'window.__ccT');
  await settle(page, nn);
}
const head = (page, hexId) => page.evaluate((hexId) => { const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), h = fs && fs.querySelector(':scope > .prop-sec-head');
  const bs = h ? [...h.querySelectorAll('button')].map((b) => ({ id: b.id, cls: b.className, exp: b.getAttribute('aria-expanded'), lab: b.getAttribute('aria-label') })) : null;
  return { bs, hex: document.getElementById(hexId)?.value ?? null, hid: window.__ccT.getAttribute('data-fill-hidden') }; }, hexId);

for (const [nn, add, cls, p, hexId] of [['28', 'addFrameBlock()', 'frame-block', 'ss-fill', 'ss-bg-hex'], ['26', "addShapeBlock('polygon')", 'shape-block', 'shape-fill', 'shape-color-hex']]) {
  test(`T1 ${nn} — 칠 없음 머리 = 접힌 토글 꼴(${p}-add 남김) · 켬 = 칠 생김 · 끔 = 숨김 값 기억 · 다시 켬 = 같은 값`, async ({ page }) => {
    const errs = await bootApp(page);
    await open(page, nn, add, cls);
    await clickEl(page, `document.getElementById('${p}-remove')`); await settle(page, nn);   // 칠 없음 장면 = 줄 끝 −(옛 길)
    const s0 = await head(page, hexId); console.log(`DBG T1 ${nn} s0 ` + JSON.stringify(s0));
    expect(s0.bs, '★칠 없음 머리 = 접힌 토글 하나(＋ 꼴 클래스 0 · id 남김)').toEqual([{ id: `${p}-add`, cls: 'prop-chain-btn', exp: 'false', lab: 'Expand fill' }]);   /* ★기대 바뀜(S1 덧 · 지디 X7): 칠 접힌 토글 aria «Fill 펼치기» → «Expand fill» */
    await clickEl(page, `document.getElementById('${p}-add')`); await settle(page, nn);
    const s1 = await head(page, hexId); console.log(`DBG T1 ${nn} s1 ` + JSON.stringify(s1));
    expect([s1.hex !== null, s1.hid, s1.bs && s1.bs.map((b) => [b.id, b.exp])], '★켬 = 칠 생김 · 토글 열림').toEqual([true, null, [[`${p}-toggle`, 'true']]]);
    /* ★새 동작(현빈 13540 ① · 지디 리뷰 ④) — 머리 토글 = 접었다 폈다만: 접어도 칠 지움 0 · 숨김 키 0 · 값 같음(양성대조 = 옛 판 C8 9cb66a7b9 = 토글 끔 → 숨김 키 1 → 빨강) */
    await clickEl(page, `document.getElementById('${p}-toggle')`); await settle(page, nn);
    const sf = await head(page, hexId); console.log(`DBG T1 ${nn} sf ` + JSON.stringify(sf));
    expect([sf.bs && sf.bs.map((b) => [b.id, b.exp]), sf.hid, sf.hex], '★머리 토글 = 접기만(칠 지움 0 · 숨김 0 · 값 같음)').toEqual([[[`${p}-toggle`, 'false']], null, s1.hex]);
    await clickEl(page, `document.getElementById('${p}-toggle')`); await settle(page, nn);
    const su = await head(page, hexId);
    expect([su.bs && su.bs.map((b) => [b.id, b.exp]), su.hid], '★다시 펼침 = 토글 열림 · 숨김 0').toEqual([[[`${p}-toggle`, 'true']], null]);
    /* ★기대 바뀜(현빈 13540 ① «Fill 머리 토글 = 접었다 폈다만 · 잠시 빼기 = 눈 엔드슬롯» · _fill-section.js:118) — 끔/다시 켬 = ${p}-eye 길 · 단언 그대로 */
    await clickEl(page, `document.getElementById('${p}-eye')`); await settle(page, nn);
    const s2 = await head(page, hexId); console.log(`DBG T1 ${nn} s2 ` + JSON.stringify(s2));
    expect(s2.hid, '★끔 = 숨김 키').toBe('1');
    await clickEl(page, `document.getElementById('${p}-eye')`); await settle(page, nn);
    const s3 = await head(page, hexId); console.log(`DBG T1 ${nn} s3 ` + JSON.stringify(s3));
    expect([s3.hid, s3.hex], '★다시 켬 = 숨김 걷힘 · 같은 값').toEqual([null, s1.hex]);
    expect(errs).toEqual([]);
  });
}

test('T2 [지킴] 39 buzz 프레임 — 칠 없음 머리 = 옛 ＋ 그대로(탭 줄 범위 밖 · 손 0)', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '39', 'addBuzzBlock()', 'frame-block');
  /* 새 buzz = 배경 'transparent' = 처음부터 칠 없음(prop-frame.js:403 fillOn · 줄 끝 − 없음 · 지혜맥 f12935 판1·판2 [전제] 실측) → − 누를 일 없이 그 장면 그대로 */
  const pre = await page.evaluate(() => { const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); return [!!fs, !!(fs && fs.querySelector('.ui-fill-layer')), !!document.getElementById('ss-fill-remove')]; });
  expect(pre, '[전제] buzz 패널 Fill 절 있음 · 칠 없음(겹 0 · − 0)').toEqual([true, false, false]);
  const s0 = await head(page, 'ss-bg-hex'); console.log('DBG T2 s0 ' + JSON.stringify(s0));
  /* ① f1 켬 = 39 buzz 범위 안 → 칠 없음 머리 = T1 과 같은 접힌 토글 꼴(prop-chain-btn · ＋ 꼴 클래스 0) · 끈 판 = 옛 ＋ 그대로 */
  expect(s0.bs && s0.bs.map((b) => [b.id, b.cls]), F1ON ? '① f1 켬 buzz = 표준 접힌 토글(T1 꼴)' : '[지킴] buzz = 옛 ＋').toEqual([['ss-fill-add', F1ON ? 'prop-chain-btn' : 'prop-chain-btn prop-sec-add ui-fill-add']]);
  expect(errs).toEqual([]);
});

/* T3(지디 ⓐ 261208 · claude-tg 9392 C4 실측 «Fill 머리만 −») — 39 buzz 칠 있음 = prop-frame.js:619 std:true 늘 → 공용 표준 켬/끔 토글(ss-fill-toggle) · 그림 = 8910 fill_v1.15 MKPART.fold 셰브런
 *  켬 = 위 · 끔 = 아래 · 다시 켬 = 위 · 칸·id 손 0(Component 범위 밖) · 바탕 C4 f3d71b4a2 = 빨강(−/＋) 기대 */
const CHEV_UP = 'M3 7.5 6 4.5l3 3', CHEV_DN = 'M3 4.5 6 7.5l3-3';
test('T3 39 buzz 칠 있음 — Fill 머리 켬/끔 토글 그림 = 셰브런(켬 위 · 끔 아래)', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '39', 'addBuzzBlock()', 'frame-block');
  await clickEl(page, `document.getElementById('ss-fill-add')`); await settle(page, '39');   // 새 buzz = 칠 없음 → 옛 ＋(더하기) = 칠 켬
  const tog = () => page.evaluate(() => { const t = document.getElementById('ss-fill-toggle'); return t ? [t.getAttribute('aria-expanded'), t.querySelector('path')?.getAttribute('d') ?? null] : null; });
  const s1 = await tog(); console.log('DBG T3 s1 ' + JSON.stringify(s1));
  expect(s1, '★칠 켬 = 머리 토글 펼침 · 위 셰브런').toEqual(['true', CHEV_UP]);
  await clickEl(page, `document.getElementById('ss-fill-toggle')`); await settle(page, '39');
  const s2 = await tog(); console.log('DBG T3 s2 ' + JSON.stringify(s2));
  expect(s2, '★끔 = 접힘 · 아래 셰브런').toEqual(['false', CHEV_DN]);
  await clickEl(page, `document.getElementById('ss-fill-toggle')`); await settle(page, '39');
  const s3 = await tog(); console.log('DBG T3 s3 ' + JSON.stringify(s3));
  expect(s3, '★다시 켬 = 위 셰브런').toEqual(['true', CHEV_UP]);
  expect(errs).toEqual([]);
});
