/* stk-fav-late-red — 스티커 Favorites 줄 «늦은 채움» 빨(지디 확정 결함 2 · 탑-b 261230 · imac-탑-b-빨 · 앱 0 · 고칠 손 = 대성 · 바탕 8896091fe)
 *   장면 = grade-in/g4-stk-fav-late-8896.md(20ff6cc9) 장면만: 새 프로필(시험 쪽마다 새 저장소 · [전제] goditor.stickerFavorites 0) · 새 빈 섹션
 *   ① 59 스티커(addStickerBlock()) ☆(#stk-fav-add 진짜 누름) → 그 자리 Favorites 줄(#stk-fav-grid 의 [data-rid] 줄) 보임 · hidden 0 · 칸 ≥1
 *   ② ① 뒤 글 블럭 골랐다 59 다시 고름 → 보임
 *   ③ ① 뒤 62 코인 · 65 arrow · 66 glow(check-census 넣는 법) → Type 절(data-sec kind) · Favorites 줄 보임 · ⑤ sticker 깃발만 끔(옛 패널) ① 무변
 *   ④ ① 뒤 ×(.stk-fav-del) 로 다 빼 0 → 깃발 켬 = 줄 다시 숨음(A4 뜻 지킴) · 깃발 끔 = 바탕 b0bc1ebdd 끔 옛 꼴(0 개여도 줄 보임 · 옛 UI 런타임 잼) · × 가 안 보이면 같은 사건 직접(로그)
 *   깃발 = 켬 = 판 파일 그대로 · 끔 = FAV_FLAGS=off(런타임 아홉 false · apply.js 아홉 false 와 같은 값) · 로그 = 깃발 값
 *   기대: 8896 켬 ①~③ 빨 · ④⑤ 초 · 16d176b7d(대성 고침) ①~⑤ 초 · 음성 = 16d176b7d 에 고침 apply -R(일회) ①~③ 빨 · 끔 판 ①~⑤ 초 · 고정 대기 0 · skip/fixme 0 · 전제 = «[전제]» 꼴 */
const { test, expect } = require('@playwright/test');
const { bootApp, pinnedBoot } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const KEY = 'goditor.stickerFavorites';
const calm = (page) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0; }, { timeout: 30000, message: '패널이 안 멈춘다' }).toBe(true);
const favN = (page) => page.evaluate((k) => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.length : -1; } catch { return -2; } }, KEY);
/* Favorites 줄 = #stk-fav-grid 의 [data-rid] 줄 · Type 절 = data-sec kind */
const row = (page) => page.evaluate(() => { const V = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const g = document.querySelector('#panel-right #stk-fav-grid'), r = g && (g.closest('[data-rid]') || g.parentElement), t = document.querySelector('#panel-right .prop-section[data-sec="kind"]');
  return { grid: !!g, kids: g ? g.children.length : 0, hidden: r ? r.hidden : null, hid: r ? 'stdHid' in r.dataset : null, vis: V(r), type: !!t, typeVis: V(t) }; });
/* 칸이 보이는 탭으로(Component 먼저 · grade 판 = Component 에서 읽음) */
async function toTab(page, sel) {
  for (const k of ['component', 'design']) { if (await page.locator(`#panel-right ${sel}`).first().isVisible().catch(() => false)) return true; await rpTab(page, k); await calm(page); }
  return page.locator(`#panel-right ${sel}`).first().isVisible().catch(() => false);
}
async function pick(page, id) { await page.evaluate((i) => { window.deselectAll?.(); window.selectBlock(i); }, id); await calm(page); await rpTab(page, 'component'); await calm(page); }
async function add(page, expr, cls) {
  const id = await page.evaluate(async ([e, cls]) => { const before = new Set(document.querySelectorAll('#canvas .' + cls)); window.deselectAll?.(); window.selectSection(window.__fS); await (0, eval)('window.' + e);
    const b = [...document.querySelectorAll('#canvas .' + cls)].find((x) => !before.has(x)); if (!b) return null; b.id = b.id || ('fav_' + cls + '_' + Math.random().toString(36).slice(2, 7)); return b.id; }, [expr, cls]);
  expect(id, `[전제] ${expr} 블럭 생김`).toBeTruthy();
  await pick(page, id); return id;
}
async function start(page, { pin = false } = {}) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = pin ? await pinnedBoot('b0bc1ebdd')(page) : await bootApp(page);
  /* 깃발 끔 판 = FAV_FLAGS=off(런타임 아홉 false = 일회 일터 apply.js 아홉 false 와 같은 값 · GD1001_ROOT 사본은 .git 이 없어 바탕 핀(pinnedBoot) 못 띄움) · 바탕 핀 = 늘 끔 */
  if (pin || process.env.FAV_FLAGS === 'off') await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
  await page.waitForFunction(() => typeof window.dstdApply === 'function' && !!window.dstdApply.FAMILY, null, { timeout: 20000 });
  const flags = await page.evaluate(() => JSON.stringify(window.dstdApply.FAMILY));
  expect(await favN(page), `[전제] 새 프로필 즐겨찾기 0`).toBe(0);
  await page.evaluate(async () => { window.confirm = () => true; document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.__fS = await window.addSection(); });
  return { errs, flags };
}
/* ① 까지: 59 넣고 ☆ 진짜 누름 → 즐겨찾기 1 */
async function star59(page) {
  const id = await add(page, 'addStickerBlock()', 'sticker-block');
  expect(await toTab(page, '#stk-fav-add'), '[전제] ☆ 보임').toBe(true);
  await page.locator('#panel-right #stk-fav-add').first().click(); await calm(page);
  await expect.poll(() => favN(page), { message: '[전제] ☆ 뒤 즐겨찾기 1' }).toBe(1);
  return id;
}
const visible = (r, what) => { expect.soft(r.hidden, `★${what} Favorites 줄 hidden 0`).toBe(false); expect.soft(r.vis, `★${what} Favorites 줄 보임`).toBe(true); expect.soft(r.kids, `★${what} Favorites 칸 ≥1`).toBeGreaterThanOrEqual(1); };

test('① 59 ☆ 담음 → 그 자리 Favorites 줄 보임', async ({ page }) => {
  const { errs, flags } = await start(page);
  await star59(page); await rpTab(page, 'component'); await calm(page);
  const r = await row(page); console.log(`[fav ①] 깃발 ${flags} · ${JSON.stringify(r)}`);
  visible(r, '① 59 그 자리');
  expect(errs).toEqual([]);
});
test('② 59 ☆ → 다른 블럭 → 59 다시 고름 → Favorites 줄 보임', async ({ page }) => {
  const { errs, flags } = await start(page);
  const s = await star59(page);
  await add(page, "addTextBlock('body')", 'text-block'); await pick(page, s);
  const r = await row(page); console.log(`[fav ②] 깃발 ${flags} · ${JSON.stringify(r)}`);
  visible(r, '② 59 다시 고름');
  expect(errs).toEqual([]);
});
for (const [nn, shape] of [['62', 'coin'], ['65', 'arrow'], ['66', 'glow']]) {   // 65·66 = 대성 권 덧(탑-b 261230) · 넣는 법 = check-census 표 그대로
  test(`③ 59 ☆ → ${nn} ${shape} → Type 절 · Favorites 줄 보임`, async ({ page }) => {
    const { errs, flags } = await start(page);
    await star59(page);
    await add(page, `addStickerBlock({ shape: '${shape}' })`, 'sticker-block');
    const r = await row(page); console.log(`[fav ③ ${nn}] 깃발 ${flags} · ${JSON.stringify(r)}`);
    expect.soft(r.typeVis, `★③ ${nn} Type 절 보임`).toBe(true);
    visible(r, `③ ${nn}`);
    expect(errs).toEqual([]);
  });
}
/* ④ — ★깃발 켬(sticker 표준)에서만 «0 이면 숨음»(A4 뜻) 단언 · 깃발 끔 = 옛 UI 런타임 잼 꼴(바탕 b0bc1ebdd 끔 같은 장면 · 0 개여도 줄 보임 · 칸 0 · 아이맥 8896 끔 뿌리 잼 261230)과 같음(끔 무변 · 탑-b 판 ⓐ) */
const delAll = async (page, how) => {
  await rpTab(page, 'component'); await calm(page);
  for (let i = 0; i < 5 && (await favN(page)) > 0; i++) {
    const x = page.locator('#panel-right .stk-fav-del').first();
    expect(await x.count(), '[전제] × 있음(DOM)').toBeGreaterThan(0);
    if (await x.isVisible()) { await x.click(); how.push('진짜'); }
    else { await x.evaluate((e) => { const o = { bubbles: true, cancelable: true, view: window, button: 0 }; e.dispatchEvent(new MouseEvent('mousedown', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); e.dispatchEvent(new MouseEvent('click', o)); }); how.push('사건(× 안 보임)'); }
    await calm(page);
  }
  await expect.poll(() => favN(page), { message: '[전제] × 뒤 즐겨찾기 0' }).toBe(0);
};
test('④ 59 ☆ → × 로 다 빼 0 → 켬 = Favorites 줄 다시 숨음(A4 뜻 지킴) · 끔 = 바탕 끔 옛 꼴', async ({ browser }) => {
  test.setTimeout(120000);
  const page = await browser.newPage();
  const { errs, flags } = await start(page);
  const on = await page.evaluate(() => window.dstdApply.FAMILY.sticker === true);
  const how = []; await star59(page); await delAll(page, how);
  const r = await row(page); console.log(`[fav ④] 깃발 ${flags} · × ${how.join(',')} · ${JSON.stringify(r)}`);
  if (on) expect(r.vis, '지킴 ④ 깃발 켬 · 0 이면 Favorites 줄 숨음').toBe(false);
  else {
    const old = await browser.newPage(); const o = await start(old, { pin: true }); const howO = [];
    await star59(old); await delAll(old, howO);
    const rO = await row(old); console.log(`[fav ④ 바탕 b0bc1ebdd 끔] × ${howO.join(',')} · ${JSON.stringify(rO)}`);
    expect({ vis: r.vis, kids: r.kids }, '지킴 ④ 깃발 끔 = 바탕 b0bc 끔 옛 꼴').toEqual({ vis: rO.vis, kids: rO.kids });
    expect(o.errs).toEqual([]); await old.close();
  }
  expect(errs).toEqual([]);
  await page.close();
});
test('⑤ sticker 깃발만 끔(옛 패널) ① 59 ☆ → Favorites 줄 보임 무변', async ({ page }) => {
  const { errs } = await start(page);
  await page.evaluate(() => { window.dstdApply.FAMILY.sticker = false; });
  const flags = await page.evaluate(() => JSON.stringify(window.dstdApply.FAMILY));
  await star59(page); await rpTab(page, 'component'); await calm(page);
  const r = await row(page); console.log(`[fav ⑤] 깃발 ${flags} · ${JSON.stringify(r)}`);
  expect(r.vis, '지킴 ⑤ sticker 끔 = 옛 패널 Favorites 줄 보임').toBe(true);
  expect(errs).toEqual([]);
});
