/* std128-w2-a.dom.spec.js — 표준 128 W2 묶음 a(Chat · LabelGroup) «표준 부품 씀» (탑 워커 261126)
 *   칸마다 한 시험: 그 절이 손짠 마크업 대신 공용 부품을 쓰는가 + 바꾼 컨트롤 가족마다 값 왕복(숫자 + Enter → 키 · ⌘Z 되돌림).
 *   ★빨강 기대(바탕 = 고치기 전): C1 · C2 · L1~L4 가 옛 슬라이더·prop-hint·손 줄·손 정렬 단추에서 진다.
 *   저장 키·값 꼴·숫자 id·이력 이름은 그대로 — 왕복 시험이 옛 키(profileOffsetY)를 잰다.
 *   지혜맥 DOM 0 — 쓰기만(탑이 돌림). 고정 대기 0(waitForSelector · expect.poll). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const P = '#panel-right';

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.id = 'sS';
    window.deselectAll?.(); window.selectSection(sec);
  });
  return errs;
}
async function chat(page, messages) {
  const errs = await boot(page);
  await page.evaluate(async (messages) => {
    await window.addChatBlock(messages ? { messages } : undefined);
    const b = document.querySelector('#sS .chat-block'); b.id = 'chB';
    window.selectBlock?.('chB'); window.showChatProperties(b);
    window.pushHistory?.('std128 바탕');
  }, messages);
  await page.waitForSelector(`${P} #chb-gap`, { state: 'attached' });
  return errs;
}
async function tags(page, pick) {
  const errs = await boot(page);
  await page.evaluate(async (pick) => {
    await window.addLabelGroupBlock();
    const b = document.querySelector('#sS .label-group-block'); b.id = 'lgB';
    window.selectBlock?.('lgB'); window.showLabelGroupProperties(b, pick ? b.querySelector('.label-item') : null);
  }, pick);
  await page.waitForSelector(`${P} #lg-style-select`, { state: 'attached' });
  return errs;
}
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); }
async function typeNum(page, sel, v) { await page.fill(sel, String(v)); await page.press(sel, 'Enter'); }
const ds = (page, id, k) => page.evaluate(([id, k]) => document.getElementById(id)?.dataset[k] ?? null, [id, k]);

/* ── Chat ───────────────────────────────────────────────────────────────── */
test('C1 chat Content — 줄 메시지 = prop-hint 0 · 읽기 전용 칸 + title', async ({ page }) => {
  const errs = await chat(page, [{ text: 'a', align: 'left', lines: [{ type: 'body', text: 'a' }, { type: 'body', text: 'b' }] }]);
  const o = await page.evaluate((P) => { const h = document.querySelector(`${P} .chb-lines-hint`);
    /* ★기대 바뀜(표준 128 · 탑 워커 261126) — 셈 범위 = Content 절만. 패널 전체로 세면 #ln-line-panel(line-host 줄 띠 · prop-grid _grdLineBarHtml noHitHint/머리)의 .prop-hint 가 걸린다 — 그건 이 칸(Content «줄 메시지» 줄)이 아니고 ln-default-addr P3 이 «안내 있음»으로 잠근 다른 칸이다(srv 261127: hints 1 · ro·tip·ta 맞음) */
    return { hints: document.querySelectorAll(`${P} .prop-section[data-sec="content"] .prop-hint:not(#ln-line-panel *)`).length, ro: !!h?.readOnly, tip: !!h?.title, ta: document.querySelectorAll(`${P} .chb-text-input`).length }; }, P);
  expect(o, '힌트 0 · 읽기 전용 · title · 글칸 0').toEqual({ hints: 0, ro: true, tip: true, ta: 0 });   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 챗 줄 패널(#ln-line-panel)이 첫 Component 절 = Content 몸으로 이사(pos 51f500206 · 지디 261210) → 그 안 .prop-hint 는 «줄 메시지» 줄이 아니라 제외(셈 범위 뜻 그대로)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 chat 프로필 Y — Position 밖 · Layout 숫자 슬롯 «프로필 위치» · 왕복 · ⌘Z', async ({ page }) => {
  const errs = await chat(page);
  const o = await page.evaluate((P) => ({ range: !!document.getElementById('chb-profile-y-range'),
    inPos: !!document.querySelector(`${P} .prop-section[data-sec="position"] #chb-profile-y-num`),
    inLay: !!document.querySelector(`${P} .prop-section[data-sec="layout"] [data-slot="number"] #chb-profile-y-num`),
    label: document.querySelector('#chb-profile-y-num')?.getAttribute('aria-label') || '' }), P);
  expect(o, '슬라이더 0 · Position 밖 · Layout 슬롯').toEqual({ range: false, inPos: false, inLay: true, label: 'Profile position' });   // ★기대 바뀜(#426 8e6fd9413 · 낱말만)
  const before = await ds(page, 'chB', 'profileOffsetY');
  await typeNum(page, '#chb-profile-y-num', 10);
  await expect.poll(() => ds(page, 'chB', 'profileOffsetY'), '숫자 + Enter → profileOffsetY').toBe('10');
  await undo(page);
  await expect.poll(() => ds(page, 'chB', 'profileOffsetY'), '⌘Z → 옛 값').toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── LabelGroup ─────────────────────────────────────────────────────────── */
test('L1 label-group Kind — prop-hint 0 · 라벨 «프리셋»', async ({ page }) => {
  const errs = await tags(page, false);
  const o = await page.evaluate((P) => ({ hints: document.querySelectorAll(`${P} .prop-hint`).length,
    label: document.querySelector(`${P} #lg-style-select`)?.parentElement?.querySelector('.prop-label')?.textContent.trim() }), P);
  expect(o).toEqual({ hints: 0, label: '프리셋' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L2 label-group Component(Kind 끝) — 정렬 = alignBtn(aria-label) 셋 · 누름 → justifyContent', async ({ page }) => {
  const errs = await tags(page, false);
  /* ★기대 바뀜(C8 A layout_v1.29 · 13077 · prop-label-group.js:~137) — 태그 줄 정렬 = Layout «Alignment» 걷고 Component Type(kind) 끝으로 이사 */
  await rpTab(page, 'component');
  const n = await page.evaluate((P) => document.querySelectorAll(`${P} .prop-section[data-sec="kind"] .prop-align-btn[data-align][aria-label]`).length, P);
  expect(n, '공용 정렬 단추 셋(aria-label)').toBe(3);
  await page.click(`${P} .prop-section[data-sec="kind"] .prop-align-btn[data-align="center"]`);
  await expect.poll(() => page.evaluate(() => document.getElementById('lgB').style.justifyContent)).toBe('center');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L3 label-group — 태그 글자 = Selection Colors 절(Fill 밖)', async ({ page }) => {   // ★기대 바뀜(309 LABELGROUP-TAG-TEXT-COLOR-IN-FILL-01 · 지디 판정 · S14 규칙 — 옛 «Fill 부품 slotsBelow 안» → Selection Colors 절)
  const errs = await tags(page, true);
  /* 판정 10 의 2(현빈 261223 고쳐 씀 · 라벨 색 줄) · 표준(카탈로그 sections/section-fill@main.json) 이 그렇게 정함 — 절 Fill · 행 rid color-text · 글 묶음 깃발 켬 = 태그 글자 = Fill 절 그 줄(Selection 밖) · 끔 = 옛 Selection Colors 절(Fill 밖) */
  const inPart = await page.evaluate((P) => window.dstdApply?.FAMILY?.text ? !!document.querySelector(`${P} .prop-section[data-sec="fill"] .prop-std [data-rid="color-text"] #lg-item-color-hex`) && !document.querySelector(`${P} .prop-section[data-sec="selection"] #lg-item-color-hex`) : !!document.querySelector(`${P} .prop-section[data-sec="selection"] [data-own="selection"] #lg-item-color-hex`) && !document.querySelector(`${P} .prop-section[data-sec="fill"] #lg-item-color-hex`), P);
  expect(inPart).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L4 label-group Appearance — 태그 안 골라도 머리 있음(블럭 Opacity)', async ({ page }) => {
  const errs = await tags(page, false);
  const o = await page.evaluate((P) => { const s = document.querySelector(`${P} .prop-section[data-sec="appearance"]`);
    return { op: !!s?.querySelector('#lg-opacity'), eye: !!s?.querySelector('#lg-app-eye') }; }, P);
  expect(o).toEqual({ op: true, eye: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
