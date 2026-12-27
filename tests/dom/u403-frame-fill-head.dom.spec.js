/* U403 FRAME 켬 화면(지디 261227 · 탑-b 967d05c4c · 탑 = 시험 손) — 깃발 frame 켬:
 *  F1 70 section: Fill 머리 접기(#sec-fill-toggle) · 몸 checker 단추(#sec-bg-img-empty) 없음 · 양성 = frame 끔이면 몸 checker 단추 있음(같은 고르개가 잡음)
 *  F2 68 zoom: Fill 머리 접기(#zm-fillstd-toggle) · 머리에 checker 톤 없음 · 채움 없음이면 몸 ＋(#zm-fillstd-add) 눌러 채움 생김(#zm-fill-color)
 *  F3 28 frame: Fill 머리 접기(#ss-fill-toggle) · 채움 없음이면 몸 ＋(#ss-fill-add) 눌러 채움 생김(#ss-bg-color)
 *  F4 ngc: Templates 절·#ss-tpl-toggle 없음(칸은 템플릿 안 됨)
 *  frame 13·59·115 몸 checker 칸 = cpImageTone 뒤 덧(지디) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const has = (page, sel) => page.evaluate((s) => { const e = document.querySelector('#panel-right ' + s); return !!(e && e.getClientRects().length); }, sel);
/* 다시 열기 = ① 깃발 바꿈 + 고름 풂 → 페이지 패널 다 그려질 때까지(늦게 그려 블럭 패널을 덮던 것 · G5b fr F5 양성 빨 = 끔 패널 len 22241 fill 절 0) ② 그 뒤 블럭 패널 → 페이지 패널과 다른 HTML 될 때까지 */
const reopen = async (page, fam) => {
  await page.evaluate((f) => { const F = window.dstdApply.FAMILY; for (const k of Object.keys(f)) F[k] = f[k]; window.__u3Last = undefined; window.deselectAll?.(); }, fam);
  await stable(page);
  await page.evaluate(() => { window.__u3Page = document.getElementById('panel-right').innerHTML; window.__u3Last = undefined; const t = window.__u3T; if (t && t.classList.contains('section-block')) window.selectSection(t); else if (t && t.classList.contains('frame-block')) { const sec = t.closest('.section-block'); if (sec) sec.classList.add('selected'); t.classList.add('selected'); window._activeFrame = t; window.showFrameProperties(t); } else if (t) window.openPanelForBlock(t); });   /* 프레임 = openPanelForBlock 대상 아님 → 앱 누름 길(block-drag.js:1658~1664) 그대로 · b21 fr 30초 시간 넘김 */
  await page.waitForFunction(() => document.getElementById('panel-right').innerHTML !== window.__u3Page, null, { polling: 'raf', timeout: 30000 });
};
const stable = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const s = window.__u3Last === h; window.__u3Last = h; return s; }, null, { polling: 'raf', timeout: 30000 });

test('F1 70 section — 머리 접기 · 몸 checker 없음 · 양성 = 끔이면 몸 checker 있음', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  await openBlock(page, '70');
  expect(await has(page, '#sec-fill-toggle'), '★F1 70 Fill 머리 접기').toBe(true);
  expect(await has(page, '#sec-bg-img-empty'), '★F1 70 켬인데 몸 checker 단추 남음').toBe(false);
  await reopen(page, { frame: false }); await stable(page);
  expect(await has(page, '#sec-bg-img-empty'), '[양성] F1 frame 끔이면 몸 checker 단추 있음(고르개가 잡음)').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [n, tog, add, made, tag] of [['68', '#zm-fillstd-toggle', '#zm-fillstd-add', '#zm-fill-color', 'F2'], ['28', '#ss-fill-toggle', '#ss-fill-add', '#ss-bg-color', 'F3']]) {
  test(`${tag} ${n} — 머리 접기 · 채움 없음이면 몸 ＋ 눌러 채움 생김`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await boot(page);
    await openBlock(page, n);
    expect(await has(page, tog), `★${tag} ${n} Fill 머리 접기 ${tog}`).toBe(true);
    if (n === '68') expect(await page.evaluate(() => !!document.querySelector('#panel-right [id^="zm"][id$="checker-tone-on"]')), '★F2 68 머리에 checker 톤(zoom 은 checker 없음)').toBe(false);
    const addOn = await has(page, add), madeOn = await has(page, made);
    console.log(`[fr ${n}] ＋ ${addOn} · 채움 칸 ${madeOn}`);
    expect(addOn || madeOn, `[전제] ${n} 채움 없음(＋) 또는 채움 있음(색 칸) 둘 중 하나`).toBe(true);
    if (addOn) {
      await page.locator('#panel-right ' + add).click();
      await stable(page);
      expect(await has(page, made), `★${tag} ${n} ＋ 누름 → 채움 칸 ${made} 생김`).toBe(true);
    } else test.info().annotations.push({ type: '못 잼', description: `${n} 기본 채움 있음 → ＋ 경로 안 잼` });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('F4 ngc — Templates 절·#ss-tpl-toggle 없음', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  await openBlock(page, 'ngc');
  const r = await page.evaluate(() => ({ tog: !!document.querySelector('#panel-right #ss-tpl-toggle'), tpl: [...document.querySelectorAll('#panel-right .prop-section-title')].some((e) => /^\s*Templates?\b/i.test(e.textContent) && e.getClientRects().length) }));
  expect(r, '★F4 ngc 켬인데 Templates 남음').toEqual({ tog: false, tpl: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F5(탑-b a2053859b · 지디 «한 기능 한 집»): 28 frame 켬 = 몸 Show/Hide checker 단추(#ss-bg-img-empty) 없음 · 켬끔 = 고르개 그림 탭 [라이트|다크] 칩
 *  칩 누름 = color-picker.js:590 이 받는 칸(#ss-bg-color)에 goya-cp:image{src:null,tone} 한 번 — 이 시험은 그 사건을 같은 꼴로 보냄(고르개 창 열기는 안 잼 · 칩 줄 보임 조건 = data-cp-image-tone 있음 은 잼)
 *  라이트 = 켬(data-bg-img-empty=1) · 라이트 다시 = 끔 · 다크 = 켬 + checkerTone dark · 양성 = frame 끔이면 몸 단추 있음 · 슬라이드 칸 몸 단추 남김 = 장면 없어 못 잼(따로) */
/* F5 같은 꼴 = 82·83(그리드 host·칸 · frame 다리) 덧(지디 261228 ③ · 탑-b «체커 켬끔 = 이미지 탭 칩» · 대성 L2c 켬 판 82·83 ss-bg-img-empty 없음) */
const f5 = async (page, n) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  await openBlock(page, n);
  expect(await has(page, '#ss-bg-img-empty'), `★F5 ${n} 켬인데 몸 checker 단추 남음`).toBe(false);
  expect(await page.evaluate(() => document.querySelector('#panel-right #ss-bg-color')?.dataset.cpImageTone != null), '★F5 #ss-bg-color 에 data-cp-image-tone(칩 줄 보임 조건)').toBe(true);
  const tone = (t) => page.evaluate((x) => { document.querySelector('#panel-right #ss-bg-color').dispatchEvent(new CustomEvent('goya-cp:image', { bubbles: true, detail: { src: null, placeholder: true, tone: x, commit: true } })); const b = window.__u3T; return { on: b.dataset.bgImgEmpty === '1', dark: b.dataset.checkerTone === 'dark', chip: document.querySelector('#panel-right #ss-bg-color').dataset.cpImageTone }; }, t);
  const before = await page.evaluate(() => window.__u3T.dataset.bgImgEmpty === '1');
  const a = await tone('light'), b = await tone('light'), c = await tone('dark');
  console.log(`[fr ${n} chip] 앞 ${before} · 라이트 ${JSON.stringify(a)} · 라이트 다시 ${JSON.stringify(b)} · 다크 ${JSON.stringify(c)}`);
  expect(a.on !== b.on, '★F5 라이트 두 번 = 켬끔 뒤집힘').toBe(true);
  expect(c, '★F5 다크 = 켬 + 다크 톤 + 칩 표식 dark').toEqual({ on: true, dark: true, chip: 'dark' });
  await reopen(page, { frame: false }); await stable(page);
  const dbg = await page.evaluate(() => ({ fam: window.dstdApply.FAMILY.frame, bgImg: window.__u3T.dataset.bgImg || '', box: !!document.querySelector('#panel-right #ss-bg-empty-box'), btn: !!document.querySelector('#panel-right #ss-bg-img-empty'), fillSec: !!document.querySelector('#panel-right [data-sec="fill"]'), len: document.getElementById('panel-right').innerHTML.length }));
  console.log(`[fr ${n} off] ${JSON.stringify(dbg)}`);
  expect(await has(page, '#ss-bg-img-empty'), '[양성] F5 frame 끔이면 몸 checker 단추 있음').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
};
test('F5 28 frame — 몸 checker 단추 없음 · 칩(사건) 켬끔 · 양성 = 끔이면 몸 단추', async ({ page }) => {
  await f5(page, '28');
});
for (const n of ['82', '83']) test(`F5 ${n} frame — 몸 checker 단추 없음 · 칩(사건) 켬끔 · 양성 = 끔이면 몸 단추`, async ({ page }) => { await f5(page, n); });
