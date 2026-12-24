/* c7-typo-rpqa.dom.spec.js — C7 ① Typography 짝 빨강(고친 손 typo · 짠 손 fill · 짝 바꿈 13086 · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C6b c9d88cc35
 *   T1 12 인용구 · 13 라이너 Typography 절 칸 «꼬리» 다중집합 = 8910 8df11c7a #stdview typography_v1.13 그 블럭 열
 *      (꼬리 = 칸 id 에서 블럭 접두 qt- / lnr- 를 뗀 것 · 키 qt-typo-* / lnr-* 그대로 — 표준 칸 이름 짝)
 *   T2 31 card-cvb · 32 graph · 35 step · 43 comparison 둘째 글 크기 칸(바탕 Design Typography 둘째 *-size-number) =
 *      Component 쪽 절(data-sec-state content·kind·special:* — GIF·Layout Guide 빼고 = _panel-frame _isCompKey)에 1 · Design Typography 0 (13073 T1)
 *      ※ 31·32·35·43 은 Component 탭 줄 범위 밖(comp-tab-scope) — 탭 유무는 안 봄 · 절 종류로 판정
 *   T3 01~11 Typography 절 바이트 = 바탕 · T4 그 밖 블럭(12·13·T2 넷 빼고) Typography 절 바이트 = 바탕 · T5 칸 id 다중집합 ⊇ 바탕
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c7-typo-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { NN, STATES, scenes, base, lostIds, openBlock, fontPrint, setVal } = require('./_c7-scene.js');
const { lostBad, judgeSec } = require('./_c7-allow.js');   // 옛 빚 10 — LOST_ALLOW 판정 한 벌 · C7 바이트 = SEC_ALLOW(지디 판 261216)
const { showComp } = require('./_comp-tab.js');

/* 8910 8df11c7a #stdview typography_v1.13 그 블럭 열 Typography 절 칸 꼬리(srv 엿보기 261208 · 시안이 바뀌면 다시 재서 바꿀 것) */
/* 지혜맥 jihye-dom.lock 261208 11:45 엿보기 — 8df11c7a #stdview typography_v1.13 블럭 12 열 Typography 절 칸 id 73(그대로) · 13 라이너 = R14 그대로(C8 · 탑) → T1 밖 · T4 바이트 지킴 */
const STD = { '12': ["psec-typography-head", "txt-code-fold-toggle", "txt-lorem-toggle", "psec-typography-body", "qt-typo-font-picker", "qt-typo-font-trigger", "qt-typo-font-name", "qt-typo-font-dropdown", "qt-typo-font-search", "qt-typo-font-list", "qt-typo-font-noonnu", "qt-typo-font-weight", "qt-typo-size-number", "qt-typo-style-group", "qt-typo-bold-btn", "qt-typo-italic-btn", "qt-typo-underline-btn", "qt-typo-strike-btn", "qt-typo-highlight-btn", "qt-typo-dot-btn", "qt-typo-glow-btn", "txt-hl-color-row", "txt-hl-color-color", "txt-hl-color-hex", "txt-hl-color-alpha", "txt-hl-h-row", "txt-hl-h", "txt-hl-h-num", "txt-hl-y-row", "txt-hl-y", "txt-hl-y-num", "txt-code-fold-body", "txt-hl-code-row", "txt-hl-code", "txt-hl-code-copy", "txt-dot-code-row", "txt-dot-code", "txt-dot-code-copy", "txt-ul-code-row", "txt-ul-code", "txt-ul-code-copy", "txt-fx-recent-row", "txt-dot-color-row", "txt-dot-color-color", "txt-dot-color-hex", "txt-dot-color-alpha", "txt-dot-size-row", "txt-dot-size", "txt-dot-size-num", "txt-dot-gap-row", "txt-dot-gap", "txt-dot-gap-num", "txt-dot-xy-row", "txt-dot-x", "txt-dot-y", "txt-ul-color-row", "txt-ul-color-color", "txt-ul-color-hex", "txt-ul-color-alpha", "txt-ul-row", "txt-ul-thick", "txt-ul-offset", "txt-ul-recent-row", "txt-glow-color-row", "txt-glow-color-color", "txt-glow-color-hex", "txt-glow-color-alpha", "txt-glow-k-row", "txt-glow-k", "txt-glow-k-num", "qt-typo-lh-number", "qt-typo-ls-col", "qt-typo-ls-number"] };
const PFX = { '12': 'qt-' };
/* 둘째 글 크기 칸(탑 261208 2dea6bdaa 덧) — Component(Content/special) 쪽 · 바꾸면 그 글 크기 바뀜 */
const SECOND = { '31': 'cvb-desc-number', '43': 'cmp-rfont-size-number', '35': 'stb-desc-size-number', '32': 'grb-pct-size-number', '30': 'tbl-header-size-number' };
const SN = Object.keys(SECOND);
const R = {};
test.describe.serial('C7 장면 · 판정(장면 R 공유 = 한 일꾼 · 판정은 expect.soft = 빨강 하나가 뒤 판정을 안 가림)', () => {
scenes(test, R);

test('[판정] 바탕 대조 — 단계마다 expect.soft(빨강 하나가 뒤 단계를 안 가림)', async () => {
  /* ★0.9.16 A 한→영(지디 261225 미리 GO · f8) — 판정 앞 «지금 판 R» 의 그 블럭 그 절에 되돌림 짝(_ko-sweep-back.mjs KO_SWEEP_C7) · 바탕·스냅샷 손 0 · 그 밖 바이트 한 글자도 같아야 */
  const { KO_SWEEP_C7, koSweepBackC7 } = await import(require('url').pathToFileURL(require('path').join(__dirname, '..', 'unit', '_ko-sweep-back.mjs')).href);
  for (const [sec, by] of Object.entries(KO_SWEEP_C7)) for (const n of Object.keys(by)) if (R[n]) {
    if (R[n].sec?.[sec] != null) R[n].sec[sec] = koSweepBackC7(sec, n, R[n].sec[sec]);
    if (R[n].secLabels?.[sec]) R[n].secLabels[sec] = R[n].secLabels[sec].map((l) => koSweepBackC7(sec, n, '>' + l + '<').slice(1, -1));
  }
  await test.step('T1 12 인용구 Typography 칸 = 8910 typography_v1.13 꼬리 짝(qt-typo-X ↔ txt-X = 같은 칸 · 키·id 무변 · 탑 261208 판정)', async () => {
    const tail = (id) => id.replace(/^(qt-typo-|qt-|txt-)/, '');
    const app = (R['12'].secIds.typography || []).map(tail), std = STD['12'].map(tail);
    /* (a) 앱 칸마다 표준 이름 짝 있음 — align-group = S14 «Text alignment» Typography 맨 아래(지디 12601 덧 · 시안 v1.13 보다 뒤 판정) 만 뺌
       (b) 표준 본 칸(시안 qt-typo-* = 글꼴·굵기·크기·스타일 단추·줄간격·자간) 전부 앱에 있음 — 시안 txt-dot/glow/ul/code 줄은 그 스타일 켤 때만 그리는 팝오버 줄(앱 omitHidden)이라 (b) 밖 */
    const foreign = app.filter((t) => t !== 'align-group' && !std.includes(t));
    const missing = STD['12'].filter((id) => id.startsWith('qt-typo-')).map(tail).filter((t) => !app.includes(t));
    console.log('T1', JSON.stringify({ foreign, missing, n: app.length }));
    expect.soft(foreign, '★(a) 12 앱 Typography 칸 = 표준 이름 짝(꼬리)').toEqual([]);
    expect.soft(missing, '★(b) 표준 본 칸(qt-typo-*) 전부 앱에').toEqual([]);
  });
  await test.step('T2 31·32·35·43·30 둘째 글 크기 칸 = Component 쪽 1 · Design Typography 0', async () => {
  const B = base();
  const r = SN.map((n) => { const id = SECOND[n]; return { n, id, base: (B[n].ids || []).includes(id), design: (R[n].secIds.typography || []).filter((x) => x === id).length, comp: R[n].compIds.filter((x) => x === id).length }; });
  console.log('T2', JSON.stringify(r));
  expect.soft(r.filter((x) => !x.base).map((x) => x.n), '전제: 바탕에 둘째 크기 칸 id 있음').toEqual([]);
  expect.soft(r.filter((x) => x.design !== 0 || x.comp !== 1).map((x) => `${x.n}(${x.id} Design${x.design} Comp${x.comp})`), '★둘째 크기 칸 Component 1 · Design 0').toEqual([]);
  });
  await test.step('T3 01~11 · T4 그 밖 블럭 Typography 바이트 = 바탕', async () => {
  /* ★기대 바뀜(C7 근거표 C7-STROKE-TYPO-BASIS-f5.md · 지디 판 261216) — 바탕 핀 그대로 · 바뀜은 _c7-allow.js SEC_ALLOW.typography(블럭×갈래×sha) 안에서만 · 그 밖 바이트 = 바탕 */
  const B = base(), diff = (n) => judgeSec('typography', n, B[n].sec.typography, R[n].sec.typography);
  const t3 = NN.filter((n) => +n <= 11).flatMap(diff), t4 = NN.filter((n) => (+n > 13 || n === '13') && !SN.includes(n)).flatMap(diff);
  console.log('T3', t3.join(',') || '0', 'T4', t4.join(',') || '0');
  expect.soft(t3, '★01~11 Typography 바이트 = 바탕').toEqual([]);
  expect.soft(t4, '★그 밖 블럭(13 라이너 R14 포함) Typography 바이트 = 바탕').toEqual([]);
  });
  await test.step('T5 칸 id 다중집합 ⊇ 바탕(사라짐 0)', async () => {
  const lost = lostIds(R, base(), NN);
  /* ★기대 바뀜(옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216) — 사라진 칸 id = _c7-allow.js LOST_ALLOW(지디 12-12 승인 · c7-layout L7 과 같은 문) 밖 0 · 바이트 판정(위 단계)은 손 0 */
  expect.soft(lostBad(lost), '★칸 id 사라짐 = 허용 목록 밖 0').toEqual([]);
  });
});
});



/* ── P 렌더러 읽음(탑 261208 2dea6bdaa 덧) — 표준 Typography 자리 + 바꾸면 블럭 글 computed 바뀜 · 둘째 크기 = Component + showComp ── */
const ADD = Object.fromEntries(STATES.map((s) => [s[0], [s[1], s[2]]]));
const TYPO = (ids) => { const S = document.querySelector('#panel-right .prop-section[data-sec="typography"]');
  return ids.map((id) => { const e = document.getElementById(id); return { id, inTypo: !!S && !!e && S.contains(e), std: !!e && e.matches('.prop-number-select, select, button'), pos: e && S ? [...S.querySelectorAll('input, select, button')].indexOf(e) : -1 }; }).concat([{ range: S ? S.querySelectorAll('input[type=range]').length : -1 }]); };
for (const [n, size, font] of [['31', 'cvb-title-number', null], ['30', 'tbl-size-number', 'tbl-font-trigger']]) {
  test(`P1 ${n} 크기${font ? '·글꼴' : ''} = 표준 Typography 자리(숫자 칸 = prop-number-select · 슬라이더 0) · 바꾸면 블럭 글 computed 바뀜`, async ({ page }) => {
    const errs = await openBlock(page, ...ADD[n]);
    const ids = [size, font].filter(Boolean);
    const r = await page.evaluate(TYPO, ids);
    console.log('P1', n, JSON.stringify(r));
    expect.soft(r.slice(0, -1).map((x) => [x.id, x.inTypo]), '★표준 Typography 절 안').toEqual(ids.map((i) => [i, true]));
    expect.soft(await page.locator('#' + size).evaluate((e) => e.classList.contains('prop-number-select')), '★크기 칸 = 표준 Typography 크기 꼴(prop-number-select)').toBe(true);
    if (font) expect.soft(r[1].pos >= 0 && r[1].pos < r[0].pos, '★글꼴 = 표준 자리(크기 칸 앞 · 첫 줄)').toBe(true);
    expect.soft(r[r.length - 1].range, '★Typography 슬라이더 0').toBe(0);
    for (const [id, v] of [[size, 33], ...(font ? [[font, null]] : [])]) {
      const a = await fontPrint(page);
      if (/-font-trigger$/.test(id)) {   /* ★기대 바뀜(#213 f3 공용 Font 피커 · 옛 표 전용 select #tbl-font-family 걷음) — 글꼴 칸 = 피커 트리거(button) · 바꾸기 = 피커 열어 지금과 다른 글꼴 줄 진짜 누름 */
        const p = id.replace(/-trigger$/, ''); await page.locator('#' + id).click();
        await page.locator(`#${p}-list .font-item`).filter({ has: page.locator('.font-item-name') }).filter({ hasNotText: await page.locator('#' + id).innerText() }).first().click();
      } else {
        const val = v ?? (await page.locator('#' + id).evaluate((e) => [...e.options].map((o) => o.value).find((x) => x && x !== e.value)));
        await setVal(page, id, val);
      }
      await expect.poll(() => fontPrint(page), { message: `[지킴] ${id} 바꾸면 블럭 글 computed 바뀜(렌더러 읽음)` }).not.toBe(a);
    }
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
const FILL = {
  '31': () => { const b = window.__ccT; const n = JSON.parse(b.dataset.cards || '[]').length || 1; return window.updateCanvasBlock(b.id, { patchCards: Array.from({ length: n }, (_, index) => ({ index, desc: '설명 글 ' + (index + 1) })) }); },   // canvas-block.js patchCards(desc)
  '43': () => window.updateComparisonBlock(window.__ccT.id, { columnPatch: [{ index: 0, rows: ['행 글 A', '행 글 B'] }, { index: 1, rows: ['행 글 C', '행 글 D'] }] }),   // comparison-block.js columnPatch rows
};
for (const n of SN) {
  test(`P2 ${n} 둘째 글 크기(${SECOND[n]}) = Component 쪽 · showComp · 슬라이더 0 · 바꾸면 그 글 크기 바뀜`, async ({ page }) => {
    const errs = await openBlock(page, ...ADD[n]);
    /* 그 글이 기본 장면에 없는 블럭(typo 탐침 261208 — 31 기본 카드 desc «» · 43 기본 행 글 0) → 그 글 든 장면으로(앱 문 그대로 · 앱 손 0) */
    if (FILL[n]) { const r = await page.evaluate(FILL[n]); expect.soft(r && r.ok !== false, `전제: ${n} 글 넣기 ${JSON.stringify(r)}`).toBe(true);
      await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)))); }
    const tabbed = await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').count();
    const loc = tabbed ? await showComp(page, '#' + SECOND[n], { what: `${n} 둘째 크기 칸` })   // 탭 있는 블럭 = 지디 ⑴ 단언 넷
      : page.locator('#' + SECOND[n]);   // 탭 줄 범위 밖(comp-tab-scope · 머리 b6ecb1583 실측) = 탭 없음 → Component 쪽 절 + 보임 + 눌림으로
    if (!tabbed) { await expect.soft(loc, `★${SECOND[n]} 보임(탭 없는 블럭)`).toBeVisible(); }
    const sec = await page.locator('#' + SECOND[n]).evaluate((e) => { const s = e.closest('.prop-section[data-sec]'); return { k: s && s.getAttribute('data-sec-state'), range: s ? s.querySelectorAll('input[type=range]').length : -1 }; });
    console.log('P2', n, JSON.stringify(sec));
    expect.soft(/^(content|kind|special:)/.test(sec.k || ''), `★${SECOND[n]} = Component 쪽 절(지금 ${sec.k})`).toBe(true);
    expect.soft(sec.range, '★그 절 슬라이더 0').toBe(0);
    const a = await fontPrint(page);
    await loc.fill('31'); await loc.press('Enter');
    await expect.poll(() => fontPrint(page), { message: `[지킴] ${SECOND[n]} 바꾸면 그 글 크기 바뀜(렌더러 읽음)` }).not.toBe(a);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
