/* frame-inner-valign-stack-6-1.dom.spec.js — ① 빨강 6-1(미카사 c6e841b92 · f1 켬 · 대성 261209) · 시험 = 샤샤 · 고칠 손 = ①
 *   ★정정(대성 261209 · 미카사): 겹침 빨강 거둠 — 전환 이력 0 탓에 앞 ⌘Z 가 Free(absolute)로 되돌린 판을 잰 것 · 남는 결함 = Free→Stack 전환 이력 0
 *   차림(미카사 꼴): 28S = 프레임 Free(#ss-to-free-btn 진짜 클릭) → 안에 Body 글 둘 → 폭 860(입력 뒤 읽은 값 · 상한 있음) · 높이 520 진짜 입력(#ss-width-num·#ss-height-num · 이력 두 칸) → Stack(#ss-to-stack-btn 진짜 클릭)
 *   V-hist 빨강 본 칸  ⌘Z 한 번 = Free 로(전환만 되돌림 · 높이 520 그대로 · 자식 둘 그대로) · ⌘Z 두 번째 = 그 앞 편집(높이 520 전 값)
 *   V-empty 빨강(① 2-1 가름 · 대성 261209)  빈 프레임 Free → «Stack» 칩(#ss-to-stack-btn · Design 에 안 보이면 Component 탭) 진짜 클릭 = 레이아웃 모드 Stack(dataset.freeLayout 없음 · 다시 그린 패널 Stack 칩 눌림) · ⌘Z 한 번 = Free
 *   V-t/V-m/V-b [지킴]  세로 위·가운데·아래 각각: 자식 둘 겹침 0(둘 다 보임) · 사이 = 누르기 전 사이(gap) 그대로 · 묶음이 프레임 안쪽 위/가운데/아래에 붙음 · ⌘Z 한 번 = 누르기 전 자리
 *   «안쪽» = 프레임 rect − 테두리 − 패딩(computed) · 묶음 = 첫 자식 top ~ 끝 자식 bottom · 허용 1px
 * ⛔고정 대기 0 · 공유 하네스 손 0 · 인텔 = 문법만(판 = 인텔 줄 · 넓은 판 뒤) */
const { test, expect } = require('@playwright/test');
const { bootApp, openPos } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function clickSel(page, sel) {   // 진짜 마우스 · 누를 점 임자 = 그 칸
  const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox();
  expect(r, `[전제] ${sel} 보임`).toBeTruthy();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  expect(await page.evaluate(({ sel, x, y }) => { const e = document.querySelector(sel), h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); }, { sel, x, y }), `[전제] ${sel} 누를 점 임자`).toBe(true);
  await page.mouse.click(x, y); await frames2(page);
}
async function typeNum(page, sel, v) { await clickSel(page, sel); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page); await page.evaluate(() => document.activeElement?.blur?.()); await frames2(page); }
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); }
const panelOf = (page, id) => page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); }, id);

/* 28S 차림 — Free 프레임 + 안 Body 둘(앱 함수) · 전환은 진짜 클릭(재는 축) */
async function scene(page, { toStack = true } = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock();
    const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'v61f';
    window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return f.id;
  });
  if (!(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout === 'true', id))) await clickSel(page, '#panel-right #ss-to-free-btn');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout, id), '[전제] Free').toBe('true');
  const kids = await page.evaluate((id) => {
    const f = document.getElementById(id); const out = [];
    for (const t of ['위 글', '아래 글']) {
      window.deselectAll(); window.selectSection(f.closest('.section-block')); window._activeFrame = f;
      const before = new Set(f.querySelectorAll('.text-block')); window.addTextBlock('body', { content: t });
      const tb = [...f.querySelectorAll('.text-block')].find((e) => !before.has(e)); let k = tb; while (k.parentElement !== f) k = k.parentElement;
      k.id = k.id || 'v61k' + out.length; out.push(k.id);
    }
    window.rebindAll?.({ preserveHistory: true });
    return out;
  }, id);
  expect(kids.length, '[전제] 안 Body 둘').toBe(2);
  await panelOf(page, id); await frames2(page);
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });
  const pre = await page.evaluate((id) => { const f = document.getElementById(id); return { w: f.dataset.width ?? null, h: f.dataset.height ?? null }; }, id);
  await typeNum(page, '#panel-right #ss-width-num', 860); await typeNum(page, '#panel-right #ss-height-num', 520);
  expect(await page.evaluate((id) => { const f = document.getElementById(id); return { h: f.dataset.height, free: f.dataset.freeLayout }; }, id), '[전제] 높이 520 · Free(폭 = 860 입력 뒤 앱이 준 값 · 섹션 폭 상한이면 796 등 · 대성 261209)').toEqual({ h: '520', free: 'true' });
  if (toStack) { await clickSel(page, '#panel-right #ss-to-stack-btn'); expect(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout ?? null, id), '[전제] Stack').not.toBe('true'); await panelOf(page, id); await frames2(page); }
  return { errs, id, kids, pre };
}
/* 프레임 안쪽 + 자식 rect(뷰포트 px · 줌 100) */
const geo = (page, id, kids) => page.evaluate(({ id, kids }) => {
  const f = document.getElementById(id), cs = getComputedStyle(f), r = f.getBoundingClientRect();
  const n = (k) => parseFloat(cs[k]) || 0;
  const inner = { top: r.top + n('borderTopWidth') + n('paddingTop'), bottom: r.bottom - n('borderBottomWidth') - n('paddingBottom') };
  const ks = kids.map((k) => { const e = document.getElementById(k).getBoundingClientRect(); return { top: e.top, bottom: e.bottom, left: e.left, h: e.height }; }).sort((a, b) => a.top - b.top);
  return { inner, ks, jc: f.style.justifyContent || '' };
}, { id, kids });
const r1 = (v) => Math.round(v);

for (const [k, name] of [['t', '위'], ['m', '세로 가운데'], ['b', '아래']]) {
  test(`V-${k} [지킴] 28S(Free→Stack · 안 Body 둘) Position 안의 블럭 기준 세로 «${name}» = 겹침 0 · 사이 그대로 · 묶음 ${name} 붙음 · ⌘Z 한 번 = 전 자리`, async ({ page }) => {
    const s = await scene(page);
    await openPos(page); await frames2(page);
    const g0 = await geo(page, s.id, s.kids);
    const gap0 = g0.ks[1].top - g0.ks[0].bottom;
    expect({ apart: gap0 >= -0.5, room: g0.inner.bottom - g0.inner.top - (g0.ks[1].bottom - g0.ks[0].top) >= 40 }, '[전제] 누르기 전 = 겹침 0 · 여유 40+').toEqual({ apart: true, room: true });
    await clickSel(page, `#panel-right .prop-section[data-sec="position"] [data-float-align-row="inner"] [data-float-align="${k}"]`);
    const g = await geo(page, s.id, s.kids);
    const top = g.ks[0].top - g.inner.top, bot = g.inner.bottom - g.ks[1].bottom;
    const place = k === 't' ? r1(top) === 0 : k === 'b' ? r1(bot) === 0 : Math.abs(top - bot) <= 1;
    expect({ apart: g.ks[1].top - g.ks[0].bottom >= -0.5, gap: r1(g.ks[1].top - g.ks[0].bottom), place }, `V-${k} 겹침 0 · 사이 = ${r1(gap0)} · 묶음 ${name} 붙음(위 여백 ${r1(top)} · 아래 여백 ${r1(bot)})`).toEqual({ apart: true, gap: r1(gap0), place: true });
    await undo(page);
    const gu = await geo(page, s.id, s.kids);
    expect(gu.ks.map((x) => [r1(x.top), r1(x.bottom)]), `V-${k} ⌘Z 한 번 = 누르기 전 자리`).toEqual(g0.ks.map((x) => [r1(x.top), r1(x.bottom)]));
    expect(s.errs).toEqual([]);
  });
}

test('V-hist 28S(미카사 꼴) Free→Stack 진짜 전환 = 이력 한 칸 · ⌘Z 한 번 = Free(높이 520 · 자식 둘 그대로) · ⌘Z 두 번째 = 그 앞 편집(높이 전 값)', async ({ page }) => {
  const s = await scene(page);
  const look = () => page.evaluate(({ id, kids }) => { const f = document.getElementById(id); return { free: f?.dataset.freeLayout ?? null, h: f?.dataset.height ?? null, kids: kids.filter((k) => f?.contains(document.getElementById(k))).length }; }, { id: s.id, kids: s.kids });
  await undo(page);
  const u1 = await look();
  await undo(page);
  const u2 = await look();
  expect({ u1, u2 }, 'V-hist ⌘Z 한 번 = 전환만 · 두 번째 = 높이 520 전').toEqual({ u1: { free: 'true', h: '520', kids: 2 }, u2: { free: 'true', h: s.pre.h, kids: 2 } });
  expect(s.errs).toEqual([]);
});

test('V-empty 빈 프레임 Free → «Stack» 진짜 클릭 = Stack(dataset·칩) · ⌘Z 한 번 = Free', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock();
    const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'v61e';
    window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return f.id;
  });
  if (!(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout === 'true', id))) await clickSel(page, '#panel-right #ss-to-free-btn');
  await panelOf(page, id); await frames2(page);
  expect(await page.evaluate((id) => ({ free: document.getElementById(id).dataset.freeLayout ?? null, kids: document.getElementById(id).querySelectorAll('.text-block, .frame-block, .asset-block').length }), id), '[전제] 빈 Free 프레임').toEqual({ free: 'true', kids: 0 });
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });
  if (!(await page.evaluate(() => !!document.querySelector('#panel-right #ss-to-stack-btn')?.getClientRects().length))) {
    const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); if (await t.count()) { await t.click(); await frames2(page); }
  }
  await clickSel(page, '#panel-right #ss-to-stack-btn');
  await panelOf(page, id); await frames2(page);
  const mode = await page.evaluate((id) => ({ free: document.getElementById(id).dataset.freeLayout ?? null, stackChip: [...document.querySelectorAll('#panel-right #ss-layout-mode .prop-type-btn')].find((b) => /Stack/.test(b.textContent))?.getAttribute('aria-pressed') ?? null }), id);
  await undo(page);
  const u1 = await page.evaluate((id) => document.getElementById(id)?.dataset.freeLayout ?? null, id);
  expect({ mode, u1 }, 'V-empty Stack 클릭 = Stack(dataset 없음 · 칩 눌림) · ⌘Z 한 번 = Free').toEqual({ mode: { free: null, stackChip: 'true' }, u1: 'true' });
  expect(errs).toEqual([]);
});
