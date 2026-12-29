/* grid-ratio-undo-red — 그리드 비율 칸 1:2 → ⌘Z 한 번 = 앞 값(기본) 빨 시험(지디 ⓘ · 탑-b 261230 · imac-탑-b-빨 · 앱 0 · 바탕 8896091fe)
 *   블럭 = 29·37·55 그리드(#grd-col-ratio) + 30 표(#tbl-col-ratio · 대조 = 두 판 초 기대) · 넣기·고르기 = _u403-S3 openBlock
 *   ★깃발 = 판 파일 그대로(openBlock 의 «다 켬» 을 FAMILY 얼려 막음 · 로그 = 깃발 값)
 *   넣기 = 칸 진짜 누름 → 글 전부 고름 → page.keyboard.type('1:2…') → Enter(하네스 타자 길 · 진짜 ⌘ 0)
 *   되돌리기 = ratio-reset-live-red RR-3 과 같은 합성 keydown ⌘Z(진짜 키 0) 한 번 · 칸 밖(blur) 뒤
 *   단언 = [전제] 넣은 뒤 값 = 1:2… / ★되돌린 뒤 비율 칸 값 = 앞 값(기본) / 이력 = 옛 꼴(넣은 뒤 그대로 · ⌘Z 뒤 +1 · 두 판 같음 · 회귀 아님 · 티켓 감)
 *   이번 밖: «칸 안 포커스 그대로 ⌘Z»(길이 blur 뒤 ⌘Z · 탑-b 판)
 *   판정(탑-b): b0bc1ebdd 도 빨 = 옛 것(티켓 · 묶음 밖) · b0bc 초 · 8896 빨 = 회귀 · 고정 대기 0 · skip/fixme 0 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const BLOCKS = [['29', 'grd'], ['37', 'grd'], ['55', 'grd'], ['30', 'tbl']];
const settle = (page) => page.waitForFunction(() => new Promise((res) => { const P = document.getElementById('panel-right'); let a = P ? P.innerHTML : '';
  /* 참일 때만 풀림(단위 waitfn-promise-predicate P2) — raf 두 번 사이 패널 글 같으면 res(true) · 다르면 새로 떠서 계속 */
  const tick = () => { const now = P ? P.innerHTML : ''; if (now === a) res(true); else { a = now; requestAnimationFrame(() => requestAnimationFrame(tick)); } };
  requestAnimationFrame(() => requestAnimationFrame(tick)); }), null, { polling: 'raf', timeout: 30000 });
const compTab = async (page) => { await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }); await settle(page); };
const look = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return { val: e ? e.value : null, ph: e ? (e.placeholder || '') : null, len: (window.historyStack || []).length, pos: window.historyPos }; }, id);
const undoKey = (page) => page.evaluate(() => { const ev = new KeyboardEvent('keydown', { key: 'z', code: 'KeyZ', metaKey: true, bubbles: true, cancelable: true });
  (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev); return ev.defaultPrevented; });   // 합성 ⌘Z(진짜 키 0)

for (const [n, k] of BLOCKS) {
  test(`블럭 ${n} 비율 칸 1:2 → ⌘Z 한 번 = 앞 값(기본) · 이력 +1${n === '30' ? ' · 대조(표)' : ''}`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await boot(page);
    const flags = await page.evaluate(() => { const F = window.dstdApply.FAMILY; const v = JSON.stringify(F); Object.freeze(F); return v; });   // 판 파일 깃발 그대로(openBlock 다 켬 막음)
    await openBlock(page, n);
    expect(await page.evaluate(() => JSON.stringify(window.dstdApply.FAMILY)), '[전제] 깃발 = 판 파일 그대로').toBe(flags);
    await page.evaluate(() => window.clearHistory?.());
    await compTab(page);
    const id = `${k}-col-ratio`, inp = page.locator(`#${id}`);
    await expect(inp, `[전제] 비율 칸 #${id} 보임`).toBeVisible();
    /* 열 수: 그리드 = 비율 칸 값 · 표 30 = 첫 줄 칸 수(값 «» · placeholder «1:1:1» 은 열 수와 안 맞음 — 1:2:1 은 두 판 다 칸이 비워지며 안 들어감 · 1:2 = 들어감 · 아이맥 잼 261230) */
    const s0 = await look(page, id);
    const nCol = k === 'tbl' ? await page.evaluate(() => window.__u3T?.querySelector('tr')?.querySelectorAll('th,td').length || 0) : String(s0.val).split(':').length;
    const want = ['1', '2', ...Array(Math.max(0, nCol - 2)).fill('1')].join(':');
    expect(s0.val !== null && nCol >= 2, `[전제] 비율 칸 있음 · 열 ≥2(${nCol})`).toBe(true);
    await inp.click(); await inp.evaluate((e) => e.select());
    await page.keyboard.type(want); await page.keyboard.press('Enter');
    await inp.evaluate((e) => e.blur()); await settle(page);
    const s1 = await look(page, id);
    console.log(`[ratio-undo ${n}] 깃발 ${flags} · 앞 ${JSON.stringify(s0)} · 넣은 뒤 ${JSON.stringify(s1)}`);
    expect(s1.val, `[전제] ${n} 넣은 뒤 값 = ${want}`).toBe(want);
    /* 이력 = 옛 꼴(바탕 b0bc1ebdd · 8896 같음 · 아이맥 잼 261230): 그리드 = 넣은 뒤 historyStack 그대로 · ⌘Z 뒤 +1(옛 꼴 · 회귀 아님 · 티켓 감 · 탑-b 판) · 표 30 = 넣은 뒤 +1 */
    if (k === 'grd') expect(s1.len, `${n} 넣은 뒤 이력 길이 = 앞 그대로(그리드 옛 꼴)`).toBe(s0.len);
    else expect(s1.len, `${n} 넣은 뒤 이력 길이 +1(표)`).toBe(s0.len + 1);
    await undoKey(page); await settle(page);
    const s2 = await look(page, id);
    console.log(`[ratio-undo ${n}] 되돌린 뒤 ${JSON.stringify(s2)}`);
    if (k === 'grd') expect(s2.len, `${n} ⌘Z 뒤 이력 길이 = 앞 +1(그리드 옛 꼴)`).toBe(s0.len + 1);   // 표 ⌘Z 뒤 길이는 로그만(잰 적 없음)
    expect(s2.val, `★${n} ⌘Z 한 번 뒤 비율 칸 = 앞 값 «${s0.val}»(placeholder «${s0.ph}»)`).toBe(s0.val);
    expect(errs).toEqual([]);
  });
}
