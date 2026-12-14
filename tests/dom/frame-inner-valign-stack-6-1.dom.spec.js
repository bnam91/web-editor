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
const { toChild, childAlign, childLit } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
/* 차림 단계 이름 박기(대성 261209 · 수지 ss61-174755 넷 = «element is not visible» 30s) — 안 보이면 ① 그 절 머리 접기 열기 ② Component 탭 ③ Design 탭 · 그래도 안 보이면 가린 조상 이름을 단언 글에 */
const hider = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return '없음';
  for (let a = e; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (a.hidden || cs.display === 'none' || cs.visibility === 'hidden') return `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''}${a.className && typeof a.className === 'string' ? '.' + a.className.trim().split(/\s+/).join('.') : ''}${a.dataset.sec ? `[data-sec=${a.dataset.sec}]` : ''}${a.dataset.secState ? `[data-sec-state=${a.dataset.secState}]` : ''} ${a.hidden ? 'hidden' : cs.display === 'none' ? 'display:none' : 'visibility:hidden'}`; }
  const r = e.getBoundingClientRect(); return `가린 조상 없음 · ${Math.round(r.width)}×${Math.round(r.height)}`; }, sel);
async function reveal(page, sel, what) {
  const vis = () => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0; }, sel);
  expect(await page.locator(sel).count(), `[차림:${what}] ${sel} 있음`).toBeGreaterThan(0);
  const tried = [];
  if (!(await vis())) {
    const h = await page.evaluate((s) => { const sec = document.querySelector(s).closest('.prop-section'); const b = sec?.querySelector(':scope > .prop-sec-head [data-fold-for][aria-expanded="false"]'); if (b) b.setAttribute('data-v61-fold', '1'); return !!b; }, sel);
    if (h) { tried.push('절 접기 엶'); await page.locator('[data-v61-fold="1"]').first().click(); await frames2(page); await page.evaluate(() => document.querySelectorAll('[data-v61-fold]').forEach((x) => x.removeAttribute('data-v61-fold'))); }
  }
  for (const tab of ['component', 'design']) {
    if (await vis()) break;
    const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
    if (await t.count() && !(await t.isDisabled())) { tried.push(`${tab} 탭`); await t.click(); await frames2(page); }
  }
  const ok = await vis();
  expect(ok, `[차림:${what}] ${sel} 보임 — 해 본 것 [${tried.join(' · ') || '없음'}] · 가림 = ${ok ? '-' : await hider(page, sel)}`).toBe(true);
}
async function clickSel(page, sel, what = sel) {   // 진짜 마우스 · 누를 점 임자 = 그 칸
  await reveal(page, sel, what);
  const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded({ timeout: 5000 }); const r = await l.boundingBox();
  expect(r, `[차림:${what}] ${sel} 상자`).toBeTruthy();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  expect(await page.evaluate(({ sel, x, y }) => { const e = document.querySelector(sel), h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); }, { sel, x, y }), `[차림:${what}] ${sel} 누를 점 임자`).toBe(true);
  await page.mouse.click(x, y); await frames2(page);
}
async function typeNum(page, sel, v, what) { await clickSel(page, sel, what); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page); await page.evaluate(() => document.activeElement?.blur?.()); await frames2(page); }
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); }
const panelOf = (page, id) => page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); }, id);

/* 28S 차림 — Free 프레임 + 안 Body 둘(앱 함수) · 전환은 진짜 클릭(재는 축) */
async function scene(page, { toStack = true, h = 520 } = {}) {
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
  if (!(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout === 'true', id))) await clickSel(page, '#panel-right #ss-to-free-btn', 'Free 칩');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout, id), '[전제] Free').toBe('true');
  const kids = await page.evaluate((id) => {
    const f = document.getElementById(id); const out = [];
    for (const t of ['위 글', '아래 글']) {
      window.deselectAll(); window.selectSection(f.closest('.section-block')); window._activeFrame = f;
      const before = new Set(f.querySelectorAll('.text-block')); window.addTextBlock('body', { content: t });
      const tb = [...f.querySelectorAll('.text-block')].find((e) => !before.has(e)); let k = tb; while (k.parentElement !== f) k = k.parentElement;
      k.id = k.id || 'v61k' + out.length; out.push(k.id);
    }
    /* 위아래로 놓기(차림 · 미카사 = 레이어로 끌어 넣어 위아래) — 같은 자리 둘 = «나란히» 로 읽혀 Stack 거절 토스트(prop-frame.js:267 · 수지 ss61-180843 [전제] Stack 빨강) */
    { const [a, b] = out.map((x) => document.getElementById(x)); b.style.top = ((parseFloat(a.style.top) || 0) + a.offsetHeight + 24) + 'px'; }
    window.rebindAll?.({ preserveHistory: true });
    return out;
  }, id);
  expect(kids.length, '[전제] 안 Body 둘').toBe(2);
  await panelOf(page, id); await frames2(page);
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });
  const pre = await page.evaluate((id) => { const f = document.getElementById(id); return { w: f.dataset.width ?? null, h: f.dataset.height ?? null }; }, id);
  await typeNum(page, '#panel-right #ss-width-num', 860, '폭 860 입력'); await typeNum(page, '#panel-right #ss-height-num', h, `높이 ${h} 입력`);
  expect(await page.evaluate((id) => { const f = document.getElementById(id); return { h: f.dataset.height, free: f.dataset.freeLayout }; }, id), '[전제] 높이 520 · Free(폭 = 860 입력 뒤 앱이 준 값 · 섹션 폭 상한이면 796 등 · 대성 261209)').toEqual({ h: String(h), free: 'true' });
  if (toStack) { await clickSel(page, '#panel-right #ss-to-stack-btn', 'Stack 칩');
    /* [기록] Free→Stack 뒤 프레임 직계 차례 — 끝 틈(gap-block «스페이서»)이 생기나(생기는 게 맞는 꼴인지 = 지디 판정 몫 · 대성 261209) */
    console.log('[61] 전환 뒤 직계 = ' + await page.evaluate((id) => [...document.getElementById(id).children].filter((c) => !c.classList.contains('frame-resize-handle')).map((c) => c.classList.contains('gap-block') ? `gap(${Math.round(c.getBoundingClientRect().height)})` : (c.id || c.className.split(' ')[0])).join(' · '), id)); expect(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout ?? null, id), '[전제] Stack').not.toBe('true'); await panelOf(page, id); await frames2(page); }
  return { errs, id, kids, pre };
}
/* 프레임 안쪽 + 자식 rect(뷰포트 px · 줌 100) */
const geo = (page, id, kids) => page.evaluate(({ id, kids }) => {
  const f = document.getElementById(id), cs = getComputedStyle(f), r = f.getBoundingClientRect();
  const n = (k) => parseFloat(cs[k]) || 0;
  const inner = { top: r.top + n('borderTopWidth') + n('paddingTop'), bottom: r.bottom - n('borderBottomWidth') - n('paddingBottom') };
  const ks = kids.map((k) => { const e = document.getElementById(k).getBoundingClientRect(); return { top: e.top, bottom: e.bottom, left: e.left, h: e.height }; }).sort((a, b) => a.top - b.top);
  const flow = [...f.children].filter((c) => !c.classList.contains('frame-resize-handle') && getComputedStyle(c).position !== 'absolute' && c.getClientRects().length).map((c) => c.getBoundingClientRect());
  const grp = flow.length ? { top: Math.min(...flow.map((r) => r.top)), bottom: Math.max(...flow.map((r) => r.bottom)) } : { top: ks[0].top, bottom: ks[ks.length - 1].bottom };   // 묶음 = 흐름 자식 전부(전환 스페이서 gap 포함 · 지디 261209 «스페이서 그대로»)
  return { inner, ks, grp, jc: f.style.justifyContent || '' };
}, { id, kids });
const r1 = (v) => Math.round(v);

for (const [k, name] of [['t', '위'], ['m', '세로 가운데'], ['b', '아래']]) {
  test(`V-${k} [지킴] 28S(Free→Stack · 안 Body 둘) Position 안의 블럭 기준 세로 «${name}» = 겹침 0 · 사이 그대로 · 묶음 ${name} 붙음 · ⌘Z 한 번 = 전 자리`, async ({ page }) => {
    const s = await scene(page);   // 미카사 꼴 H 520 → Free→Stack(스페이서 앞 틈·끝 틈 = 그대로 · 지디 261209)
    await typeNum(page, '#panel-right #ss-height-num', 900, '전환 뒤 높이 900(여분 생김)');   // 차례 = 전환 → 높이 키움 → t/m/b(대성 261209)
    await openPos(page); await frames2(page);
    const g0 = await geo(page, s.id, s.kids);
    const gap0 = g0.ks[1].top - g0.ks[0].bottom;
    expect({ apart: gap0 >= -0.5, room: g0.inner.bottom - g0.inner.top - (g0.grp.bottom - g0.grp.top) >= 40 }, `[전제] 누르기 전 = 겹침 0 · 묶음(스페이서 포함) 밖 여유 40+(받음 ${Math.round(g0.inner.bottom - g0.inner.top - (g0.grp.bottom - g0.grp.top))})`).toEqual({ apart: true, room: true });
    await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
    await clickSel(page, `#panel-right .prop-section[data-sec="position"] [data-float-align-row="child"] [data-float-align="${k}"]`, `Position 안의 블럭 기준 세로 ${name}`);
    const g = await geo(page, s.id, s.kids);
    const top = g.grp.top - g.inner.top, bot = g.inner.bottom - g.grp.bottom;   // 묶음(스페이서 포함) 위/아래 여백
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
  if (!(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout === 'true', id))) await clickSel(page, '#panel-right #ss-to-free-btn', 'V-empty Free 칩');
  await panelOf(page, id); await frames2(page);
  expect(await page.evaluate((id) => ({ free: document.getElementById(id).dataset.freeLayout ?? null, kids: document.getElementById(id).querySelectorAll('.text-block, .frame-block, .asset-block').length }), id), '[전제] 빈 Free 프레임').toEqual({ free: 'true', kids: 0 });
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });
  await clickSel(page, '#panel-right #ss-to-stack-btn', 'V-empty Stack 칩');
  await panelOf(page, id); await frames2(page);
  const mode = await page.evaluate((id) => ({ free: document.getElementById(id).dataset.freeLayout ?? null, stackChip: [...document.querySelectorAll('#panel-right #ss-layout-mode .prop-type-btn')].find((b) => /Stack/.test(b.textContent))?.getAttribute('aria-pressed') ?? null }), id);
  await undo(page);
  const u1 = await page.evaluate((id) => document.getElementById(id)?.dataset.freeLayout ?? null, id);
  expect({ mode, u1 }, 'V-empty Stack 클릭 = Stack(dataset 없음 · 칩 눌림) · ⌘Z 한 번 = Free').toEqual({ mode: { free: null, stackChip: 'true' }, u1: 'true' });
  expect(errs).toEqual([]);
});
