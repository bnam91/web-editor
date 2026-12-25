/* frame-std-f1.dom.spec.js — ① 프레임 옮긴 칸 «값 바꾸면 캔버스 바뀜»(TEST-PLAN-① 표 · ① Generator 초안 · 대성 261209) · 시험 = 샤샤 · 고칠 손 = ①
 *   바탕 = f1/0914-frame 55cc1c4b9 · 칸 id·배선 = prop-frame.js 직접 읽음(표 id 대조: #ss-stroke-on = strokeHeadToolsHTML `${prefix}-on` · 나머지 표 그대로)
 *   단언 = 캔버스 DOM(style·dataset·computed)만 · 값 넣기 = 진짜 손(클릭·입력·Enter·filechooser) · dataset 직접 쓰기 0 · 스크린샷 0 · 클립보드 0
 *   차림(재는 축 아님 · 앱 함수): 28 = free(ss-to-free-btn 진짜 클릭)·stack·flow(stack 안 자식) · 39 = addBuzzBlock · 48 = addBannerBlock(겉) · 배너 안쪽 = 겉의 자식 프레임 · 슬라이드 칸 = addSlideBlock [data-sld-cell="1"]
 *   VAR 칩 차림 = DesignSystem.setColorVar('faX', '#336699')(color-history.dom.spec 꼴) — 칩이 서려면 변수 하나 있어야 함
 *   ★깃발: COMP_TAB_FAMILY.f1 은 모듈 읽을 때 굳음(_panel-frame.js:176) → 39·48 «F1 줄»은 서빙 파일에 f1: true 일 때만 · 아니면 skip(까닭 문구) · 28 줄 = 지금 판
 *   양성대조: FSTD_MUT=1 = 하네스 overlay 로 prop-frame.js 에서 VAR 줄(varChips: _std28) 하나 뺀 판 → T-01·T-01b·T-01c 빨강이어야 함(bootApp opts.overlay · 공유 하네스 손 0)
 *   ⚠ 하네스로 못 재는 축: 템플릿 파일 저장(electronAPI 가짜) → T-10 은 저장 문(saveBlockAsTemplate) 부름까지만
 * ⛔고정 대기 0 · 인텔 = 문법만(판 = 인텔 줄 C8b 뒤) */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT, openPos } = require('./_root-harness.js');
const { showComp, rpTab, rpTabFor } = require('./_comp-tab.js');
const { toChild, toSelf } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변

const famOn = /COMP_TAB_FAMILY = \{[^}]*\bf1: true/.test(fs.readFileSync(path.join(ROOT, 'js/props/_panel-frame.js'), 'utf8'));
const F1_WHY = 'F1 줄 — COMP_TAB_FAMILY.f1 끔 판(탑 가족 머지에서 f1:true 켠 판에서만 돎 · TEST-PLAN-① §0)';
const MUT = process.env.FSTD_MUT === '1';
function overlay() {
  if (!MUT) return undefined;
  const p = '/js/props/prop-frame.js', s = fs.readFileSync(path.join(ROOT, p), 'utf8'), cut = 'varChips: _std28 || undefined';
  if (!s.includes(cut)) throw new Error('[양성대조] 뺄 VAR 줄 글이 prop-frame.js 에 없음 — 자 다시 맞출 것');
  return new Map([[p, Buffer.from(s.replace(cut, 'varChips: undefined'))]]);
}
const PNG = { name: 'p.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64') };

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

/* kind: free·stack·flow·buzz·banner·bannerInner·slide → 그 프레임 패널 열고 { errs, id } */
async function scene(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page, { overlay: overlay() });
  const id = await page.evaluate(async (kind) => {
    window.confirm = () => true;
    window.applyZoom?.(100);
    window.DesignSystem?.setColorVar?.('faX', '#336699');
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = (into = null) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = into; };
    const fresh = async (fn, sel) => { const b = new Set(c.querySelectorAll(sel)); await fn(); return [...c.querySelectorAll(sel)].find((e) => !b.has(e)); };
    const newFrame = (into = null) => { reset(into); return fresh(() => window.addFrameBlock(), '.frame-block'); };
    let f;
    const toStack = (f) => { if (f.dataset.freeLayout !== 'true') return; window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); document.getElementById('ss-to-stack-btn')?.click(); };   /* 통합 줄: 새 프레임 기본 = Free(탐침 zz-f1probe3 · f1 켬/끔 같음) → «stack» 차림 = Stack 칩(빈 프레임도 바뀜 · ① f686ebba0 2-1 ⓑ) */
    if (kind === 'stack') { f = await newFrame(); toStack(f); }
    else if (kind === 'flow') { const o = await newFrame(); toStack(o); f = await newFrame(o); }
    else if (kind === 'free') { f = await newFrame(); if (f.dataset.freeLayout !== 'true') { window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); document.getElementById('ss-to-free-btn')?.click(); } }
    else if (kind === 'buzz') { reset(); f = await fresh(() => window.addBuzzBlock(), '.frame-block[data-buzz]'); }
    else if (kind === 'banner' || kind === 'bannerInner') { reset(); const o = await fresh(() => window.addBannerBlock(), '.frame-block[data-banner-preset]'); f = kind === 'banner' ? o : [...o.children].find((k) => k.classList.contains('frame-block') && k.style.position !== 'absolute'); }
    else if (kind === 'slide') { reset(); await window.addSlideBlock(); f = sec.querySelector('[data-sld-cell="1"]'); }
    if (!f) return null;
    f.id = f.id || 'fstd_' + kind;
    window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
    window.clearHistory?.(); window.pushHistory?.();
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return f.id;
  }, kind);
  expect(id, `[전제] ${kind} 프레임 차림`).toBeTruthy();
  await frames2(page);
  /* ① f1 켬(통합 줄 27fbc486b · 대성 261210): 새 버즈 = 칠 없음(배경 투명 · BZ-26) → 칠 칸(#ss-bg-color)·VAR 칩 없음 → 머리 ＋(#ss-fill-add) 진짜 클릭으로 칠 켬 뒤 이력 기준점 다시(차림) */
  if (kind === 'buzz' && !(await page.locator('#panel-right #ss-bg-color').count()) && await page.locator('#panel-right #ss-fill-add').count()) {
    await rpTabFor(page, '#ss-fill-add', 'design'); await clickSel(page, '#panel-right #ss-fill-add');
    expect(await page.locator('#panel-right #ss-bg-color').count(), '[전제] buzz ＋ 뒤 칠 칸').toBe(1);
    await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });
  }
  return { errs, id };
}
const ds = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return { ...e.dataset }; }, id);
const st = (page, id, k) => page.evaluate(({ id, k }) => document.getElementById(id).style[k], { id, k });
async function clickSel(page, sel) {   // 진짜 마우스(가운데 점) — 보이는 칸만 · 누를 점 임자 = 그 칸(접힌 절·덮인 칸이면 [전제] 빨강 · 지혜맥 453453eaa K-01 접힌 Position 에서 헛누름)
  const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox();
  expect(r, `[전제] ${sel} 보임`).toBeTruthy();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  expect(await page.evaluate(({ sel, x, y }) => { const e = document.querySelector(sel), h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h) || [...(e.labels || [])].some((l) => l === h || l.contains(h))); }, { sel, x, y }), `[전제] ${sel} 누를 점 임자 = 그 칸`).toBe(true);
  await page.mouse.click(x, y); await frames2(page);
}
async function typeNum(page, sel, v) {
  await clickSel(page, sel); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); }
async function openPicker(page) {
  await page.locator('#panel-right #ss-bg-color').locator('xpath=..').click(); await frames2(page);
  await expect(page.locator('.goya-cp-popover'), '[전제] 색 고르개 열림').toBeVisible();
}
const closePicker = (page) => page.evaluate(() => window.closeGoyaColorPicker?.());
async function putImage(page, id) {   // T-02 길 = 칩 고르개 이미지 탭 → 올림(진짜 filechooser)
  await openPicker(page);
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles(PNG);
  await page.waitForFunction((id) => !!document.getElementById(id)?.dataset.bgImg, id);
  await closePicker(page); await frames2(page);
}

const S28 = ['free', 'stack', 'flow'];
const F1S = ['buzz', 'banner'];

/* ── T-01 VAR 칩 ── */
for (const k of [...S28, ...F1S]) {
  test(`T-01 ${k} Fill VAR 칩 = var() 바인딩 · ⌘Z 한 번 = 앞 값`, async ({ page }) => {
    test.skip(F1S.includes(k) && !famOn, F1_WHY);
    const s = await scene(page, k);
    const bg0 = (await ds(page, s.id)).bg ?? null;
    await clickSel(page, '#panel-right #ss-fill-color-chips .cv-chip[data-cv-name="faX"]');
    const r = await page.evaluate((id) => { const e = document.getElementById(id); return { bg: e.dataset.bg, inline: e.style.backgroundColor, v: getComputedStyle(e).getPropertyValue('--frame-bg').trim(),
      active: !!document.querySelector('#panel-right #ss-fill-color-chips .cv-chip[data-cv-name="faX"].active, #panel-right #ss-fill-color-chips .cv-chip[data-cv-name="faX"].is-active') }; }, s.id);
    /* 기대 바꿈(지혜맥 453453eaa · 표 T-01 «--frame-bg 같은 var»): --frame-bg 는 has-bg-opacity 프레임만 씀(frame-bg.js:56 syncFrameBgVars 첫 줄 · 불투명 = 본체 인라인 배경) → 그 칸은 T-01c(투명도 길)에서만 */
    expect({ bg: /^var\(--color-faX\b/.test(r.bg || ''), inline: /var\(--color-faX/.test(r.inline), active: r.active },
      `T-01 ${k} dataset.bg·style = var(--color-faX) · 칩 눌림(${JSON.stringify(r)})`).toEqual({ bg: true, inline: true, active: true });
    await undo(page);
    expect((await ds(page, s.id)).bg ?? null, 'T-01 ⌘Z 한 번 = 앞 값').toBe(bg0);
    expect(s.errs).toEqual([]);
  });
}
test('T-01b stack VAR 바인딩 = 토큰 값 따라감(고정 hex 아님)', async ({ page }) => {
  const s = await scene(page, 'stack');
  await clickSel(page, '#panel-right #ss-fill-color-chips .cv-chip[data-cv-name="faX"]');
  await page.evaluate(() => document.documentElement.style.setProperty('--color-faX', '#123456')); await frames2(page);
  expect(await page.evaluate((id) => getComputedStyle(document.getElementById(id)).backgroundColor, s.id), 'T-01b 토큰 바꿈 = 캔버스 색 따라감').toBe('rgb(18, 52, 86)');
  expect(s.errs).toEqual([]);
});
test('T-01c stack 배경 투명도 50 + VAR = ::before 도 같은 토큰 색', async ({ page }) => {
  const s = await scene(page, 'stack');
  await showComp(page, '#ss-bgopa-num', { what: 'T-01c 배경 투명도 칸' });
  await typeNum(page, '#panel-right #ss-bgopa-num', 50);
  await rpTab(page, 'design');
  await clickSel(page, '#panel-right #ss-fill-color-chips .cv-chip[data-cv-name="faX"]');
  await page.evaluate(() => document.documentElement.style.setProperty('--color-faX', '#123456')); await frames2(page);
  const r = await page.evaluate((id) => { const e = document.getElementById(id); return { cls: e.classList.contains('has-bg-opacity'), v: /var\(--color-faX/.test(e.style.getPropertyValue('--frame-bg')), before: getComputedStyle(e, '::before').backgroundColor }; }, s.id);
  expect(r, 'T-01c has-bg-opacity · --frame-bg = var() · ::before = 토큰 색(투명도 길도 var 받음)').toEqual({ cls: true, v: true, before: 'rgb(18, 52, 86)' });
  expect(s.errs).toEqual([]);
});

/* ── T-02 칩 고르개 이미지 탭 ── */
for (const k of [...S28, ...F1S]) {
  test(`T-02 ${k} 고르개 이미지 탭 올림 = dataset.bgImg · backgroundImage · 크기·편집 칸 Component 에 섬 · ⌘Z = 없음`, async ({ page }) => {
    test.skip(F1S.includes(k) && !famOn, F1_WHY);
    const s = await scene(page, k);
    expect(await page.evaluate(() => document.getElementById('ss-bg-color')?.dataset.cpModes || ''), '[전제] 색 칸 = 이미지 모드 받음').toContain('image');
    await putImage(page, s.id);
    const d = await ds(page, s.id);
    expect({ img: !!d.bgImg, css: /url\(/.test(await st(page, s.id, 'backgroundImage')), empty: d.bgImgEmpty ?? null }, `T-02 ${k} 캔버스 그림`).toEqual({ img: true, css: true, empty: null });
    await showComp(page, '#ss-bg-size', { what: `T-02 ${k} 크기 칸` });
    expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-own="special:Background"] #ss-bg-size') && !!document.querySelector('#panel-right [data-own="special:Background"] #ss-bg-pos-btn')), 'T-02 크기·편집 칸 = special:Background').toBe(true);
    await undo(page);
    expect((await ds(page, s.id)).bgImg ?? null, 'T-02 ⌘Z = bgImg 없음').toBe(null);
    expect(s.errs).toEqual([]);
  });
}
for (const k of F1S) {
  test(`T-02n ${k} 옛 #ss-bg-img-btn = F1 판 없음 · 끔 판 있음`, async ({ page }) => {
    const s = await scene(page, k);
    expect(await page.locator('#panel-right #ss-bg-img-btn').count(), `T-02n ${k} ${famOn ? 'F1 = 없음' : '끔 판 = 옛 자리 있음'}`).toBe(famOn ? 0 : 1);
    expect(s.errs).toEqual([]);
  });
}
test('T-02x stack 이미지 탭만 누르고 안 올림 = bgImg 그대로 · 이력 칸 0', async ({ page }) => {
  const s = await scene(page, 'stack');
  const h0 = await page.evaluate(() => window.__historyLength?.() ?? window.historyStack?.length ?? null);
  await openPicker(page);
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  await closePicker(page); await frames2(page);
  expect((await ds(page, s.id)).bgImg ?? null, 'T-02x bgImg 그대로(없음)').toBe(null);
  const h1 = await page.evaluate(() => window.__historyLength?.() ?? window.historyStack?.length ?? null);
  if (h0 !== null) expect(h1, 'T-02x 이력 칸 늘지 않음').toBe(h0);
  else { await undo(page); expect((await ds(page, s.id)).bgImg ?? null, 'T-02x (이력 길이 못 읽음 → ⌘Z 뒤에도 무변)').toBe(null); }
  expect(s.errs).toEqual([]);
});

/* ── T-03 · T-04 · T-05 Background(Component) ── */
for (const k of [...S28, ...F1S]) {
  test(`T-03 ${k} #ss-bg-size cover→contain = dataset.bgSize · backgroundSize · ⌘Z`, async ({ page }) => {
    test.skip(F1S.includes(k) && !famOn, F1_WHY);
    const s = await scene(page, k);
    await putImage(page, s.id);
    const sel = await showComp(page, '#ss-bg-size', { what: `T-03 ${k} 크기 칸` });
    await sel.selectOption('contain'); await frames2(page);
    const r = await page.evaluate((id) => { const e = document.getElementById(id); return { size: e.dataset.bgSize, css: e.style.backgroundSize || getComputedStyle(e).getPropertyValue('--frame-bg-size').trim(), pos: e.dataset.bgPos ?? null }; }, s.id);
    expect(r, `T-03 ${k} contain`).toEqual({ size: 'contain', css: 'contain', pos: null });
    await undo(page);
    expect((await ds(page, s.id)).bgSize ?? 'cover', 'T-03 ⌘Z 한 칸 = 앞 값').not.toBe('contain');
    expect(s.errs).toEqual([]);
  });
  test(`T-04 ${k} #ss-bg-pos-btn = 배경이미지 편집 들어감 · 다시 = 나옴`, async ({ page }) => {
    test.skip(F1S.includes(k) && !famOn, F1_WHY);
    const s = await scene(page, k);
    await putImage(page, s.id);
    await showComp(page, '#ss-bg-pos-btn', { what: `T-04 ${k} 편집 단추` });
    await clickSel(page, '#panel-right #ss-bg-pos-btn');
    expect(await page.evaluate((id) => !!document.getElementById(id)._secBgEditing, s.id), 'T-04 편집 모드 들어감').toBe(true);
    if (await page.locator('#panel-right #ss-bg-pos-btn').count()) await clickSel(page, '#panel-right #ss-bg-pos-btn');
    else await page.evaluate((id) => window.exitFrameBgEditMode?.(document.getElementById(id)), s.id);
    expect(await page.evaluate((id) => !!document.getElementById(id)._secBgEditing, s.id), 'T-04 다시 = 나옴').toBe(false);
    expect(s.errs).toEqual([]);
  });
  test(`T-05 ${k} #ss-bgopa-num 40 = bgOpacity 0.4 · --frame-bg-opacity · has-bg-opacity · 100 = 클래스 떨어짐 · ⌘Z`, async ({ page }) => {
    test.skip(F1S.includes(k) && !famOn, F1_WHY);
    const s = await scene(page, k);
    await showComp(page, '#ss-bgopa-num', { what: `T-05 ${k} 투명도 칸` });
    await typeNum(page, '#panel-right #ss-bgopa-num', 40);
    const look = () => page.evaluate((id) => { const e = document.getElementById(id); return { o: e.dataset.bgOpacity ?? null, v: getComputedStyle(e).getPropertyValue('--frame-bg-opacity').trim(), cls: e.classList.contains('has-bg-opacity') }; }, s.id);
    expect(await look(), `T-05 ${k} 40`).toEqual({ o: '0.4', v: '0.4', cls: true });
    await typeNum(page, '#panel-right #ss-bgopa-num', 100);
    expect((await look()).cls, 'T-05 100 = 클래스 떨어짐').toBe(false);
    await undo(page);
    expect((await look()).o, 'T-05 ⌘Z 한 번 = 40').toBe('0.4');
    expect(s.errs).toEqual([]);
  });
}

/* ── T-06 Stroke(F1) ── */
for (const k of F1S) {
  test(`T-06 ${k} 굵기 0→2 = border 2px · 2→0 = 빔 · 머리 ＋ 숨김 · ⌘Z`, async ({ page }) => {
    test.skip(!famOn, F1_WHY);
    const s = await scene(page, k);
    await typeNum(page, '#panel-right #ss-border-w-num', 2);
    expect(await st(page, s.id, 'border'), `T-06 ${k} 2px`).toMatch(/^2px solid /);
    await typeNum(page, '#panel-right #ss-border-w-num', 0);
    expect(await st(page, s.id, 'border'), 'T-06 0 = 빔').toBe('');
    await undo(page);
    expect(await st(page, s.id, 'border'), 'T-06 ⌘Z = 2px').toMatch(/^2px solid /);
    expect(s.errs).toEqual([]);
  });
  test(`T-06n ${k} #ss-stroke-on = F1 판 숨김(id 있음) · 끔 판 보임`, async ({ page }) => {
    const s = await scene(page, k);
    const r = await page.evaluate(() => { const i = document.getElementById('ss-stroke-on'); return { has: !!i, vis: !!i && !!i.closest('label')?.getClientRects().length }; });
    expect(r, `T-06n ${k} ${famOn ? 'F1 = 숨김' : '끔 판 = 보임'}`).toEqual({ has: true, vis: !famOn });
    expect(s.errs).toEqual([]);
  });
}

/* ── T-07 배너 안쪽 X(Component special:Banner · 늘) ── */
test('T-07 배너 안쪽 X 0→20 = marginLeft 20px · 슬라이더 20 · 넘기면 최대로 묶임 · ⌘Z', async ({ page }) => {
  const s = await scene(page, 'bannerInner');
  await showComp(page, '#ss-banner-inner-x-num', { what: 'T-07 안쪽 X 칸' });
  const max = +(await page.locator('#ss-banner-inner-x-num').getAttribute('max'));
  expect(max, '[전제] 최대 = 겉 폭 − 안쪽 폭 > 20').toBeGreaterThan(20);
  await typeNum(page, '#panel-right #ss-banner-inner-x-num', 20);
  expect({ ml: await st(page, s.id, 'marginLeft'), sl: await page.locator('#ss-banner-inner-x-slider').inputValue() }, 'T-07 20').toEqual({ ml: '20px', sl: '20' });
  await typeNum(page, '#panel-right #ss-banner-inner-x-num', max + 50);
  expect(await st(page, s.id, 'marginLeft'), 'T-07 넘김 = 최대로 묶임').toBe(`${max}px`);
  await undo(page);
  expect(await st(page, s.id, 'marginLeft'), 'T-07 ⌘Z 한 칸 = 20').toBe('20px');
  expect(s.errs).toEqual([]);
});
test('T-07n 배너 안쪽 X = Position 절 밖 · special:Banner 안', async ({ page }) => {
  const s = await scene(page, 'bannerInner');
  expect(await page.evaluate(() => ({ pos: !!document.querySelector('#panel-right .prop-section[data-sec="position"] [id^="ss-banner-inner-x-"]'), own: document.querySelectorAll('#panel-right [data-own="special:Banner"] [id^="ss-banner-inner-x-"]').length })),
    'T-07n 자리 옮김').toEqual({ pos: false, own: 2 });
  expect(s.errs).toEqual([]);
});

/* ── T-08 버즈 Type 띠 흐림(F1) ── */
test('T-08 buzz Free/Stack 칩 = 흐림+까닭 · 눌러도 배치 무변', async ({ page }) => {
  test.skip(!famOn, F1_WHY);
  const s = await scene(page, 'buzz');
  await rpTab(page, 'component');
  const chips = page.locator('#panel-right #ss-layout-mode .prop-type-btn');
  expect(await chips.evaluateAll((bs) => bs.map((b) => [b.textContent.trim(), b.disabled, b.getAttribute('aria-disabled'), /Buzz runs in free layout — to stack, use Stack in the Buzz section/.test(b.title)])), 'T-08 둘 다 흐림+까닭')
    .toEqual([['Freeform', true, 'true', true], ['Stack', true, 'true', true]]);   // ★기대 바뀜(#309 T6-15717-06 typo ab1e693a1 · 버즈 흐린 칩도 같은 말 «Freeform»)
  const before = await ds(page, s.id);
  await clickSel(page, '#panel-right #ss-layout-mode .prop-type-btn:nth-child(2)');
  expect((await ds(page, s.id)).freeLayout, 'T-08 Stack 눌러도 freeLayout 무변').toBe(before.freeLayout);
  expect(s.errs).toEqual([]);
});

/* ── T-09 슬라이드 칸 대조군(둘 다) ── */
test('T-09 슬라이드 칸 = VAR 줄 없음 · 이미지 모드 없음', async ({ page }) => {
  const s = await scene(page, 'slide');
  expect(await page.evaluate(() => ({ chips: !!document.querySelector('#panel-right #ss-fill-color-chips'), modes: document.getElementById('ss-bg-color')?.dataset.cpModes || '' })), 'T-09 슬라이드 칸 무변')
    .toEqual({ chips: false, modes: expect.not.stringContaining('image') });
  expect(s.errs).toEqual([]);
});

/* ── T-10 Template 203 폼 ── */
for (const k of [...S28, ...F1S]) {
  /* ★기대 갈음(#199 · typo 8d24f70e7 · 탑 261216 · 뜻 바뀜): 몸 «블록 템플릿으로 저장»(#blk-tpl-*) 걷힘 → 저장 길 = 머리 «컴포넌트로 저장»(#ss-tpl-toggle → #ss-tpl-name → #ss-tpl-save-btn = saveAsTemplate) · 몸 단추 0 · 단언 수 그대로(넷) */
  test(`T-10 ${k} #ss-tpl-toggle → 폼 → 이름 넣고 저장 = 저장 문(saveAsTemplate) 그 블럭·이름 · 몸 #blk-tpl-toggle 없음`, async ({ page }) => {
    test.skip(F1S.includes(k) && !famOn, F1_WHY);
    const s = await scene(page, k);
    await page.evaluate(() => { const o = window.saveAsTemplate; window.__tplCalls = []; window.saveAsTemplate = (...a) => { window.__tplCalls.push([a[0]?.id, a[1]]); return o?.(...a); }; });   // 부름 엿봄(하네스 못 재는 파일 저장 앞 문)
    await clickSel(page, '#panel-right #ss-tpl-toggle');
    expect(await page.evaluate(() => document.getElementById('ss-tpl-form')?.hidden), 'T-10 폼 펼침').toBe(false);
    await clickSel(page, '#panel-right #ss-tpl-name'); await page.keyboard.type('fstd-tpl');
    await clickSel(page, '#panel-right #ss-tpl-save-btn');
    expect(await page.evaluate(() => window.__tplCalls), 'T-10 저장 문 = 그 블럭 · 그 이름').toEqual([[s.id, 'fstd-tpl']]);
    expect(await page.locator('#panel-right #blk-tpl-toggle').count(), 'T-10 몸 «블록 템플릿으로 저장» 걷힘(#199)').toBe(0);
    expect(s.errs).toEqual([]);
  });
}
test('T-10n 슬라이드 칸 = #blk-tpl-toggle 없음', async ({ page }) => {
  const s = await scene(page, 'slide');
  expect(await page.locator('#panel-right #blk-tpl-toggle').count(), 'T-10n').toBe(0);
  expect(s.errs).toEqual([]);
});

/* ── K 안 옮겼음 지킴 ── */
test('K-01 [지킴] stack Position 안의 블럭 정렬 6 + 사슬 그대로 · inner c = align-items center', async ({ page }) => {
  const s = await scene(page, 'stack');
  await openPos(page); await frames2(page);   // 366 P — Position 절 처음 접힘(_root-harness openPos)
  await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변
  expect(await page.evaluate(() => { const p = document.querySelector('#panel-right .prop-section[data-sec="position"]'); return { inner: p?.querySelectorAll('[data-float-align-row="child"] [data-float-align]').length, chain: p?.querySelectorAll('[data-float-align-row="child"] [data-align-text-chain]').length }; }), 'K-01 Position 안 inner 6 + 사슬 1').toEqual({ inner: 6, chain: 1 });
  await clickSel(page, '#panel-right .prop-section[data-sec="position"] [data-float-align-row="child"] [data-float-align="c"]');
  expect(await st(page, s.id, 'alignItems'), 'K-01 inner c').toBe('center');
  expect(s.errs).toEqual([]);
});
test('K-02 [지킴] stack Layout ss-align-* 여섯 그대로', async ({ page }) => {
  const s = await scene(page, 'stack');
  expect(await page.evaluate(() => ['left', 'hcenter', 'right', 'top', 'vcenter', 'bottom'].filter((k) => document.getElementById('ss-align-' + k)).length), 'K-02').toBe(6);
  expect(s.errs).toEqual([]);
});
test('K-03 [지킴] stack Fill 패딩 제외 = 켬 → data-full-bleed', async ({ page }) => {
  const s = await scene(page, 'stack');
  const fb = page.locator('#panel-right #ss-fullbleed-toggle'); await expect(fb, '[전제] 패딩 제외 칸').toHaveCount(1);
  if (!(await fb.isChecked())) { await fb.scrollIntoViewIfNeeded(); await fb.click(); await frames2(page); }
  expect((await ds(page, s.id)).fullBleed, 'K-03 켬').toBe('true');
  expect(s.errs).toEqual([]);
});
