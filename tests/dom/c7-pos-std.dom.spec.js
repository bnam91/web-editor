/* c7-pos-std.dom.spec.js — C7 ③ Position 짝 빨강(고칠 손 = pos · 짠 손 = grad · 현빈 13086 짝 바꿈) · 탑 C7 줄 거리 확정 ①~⑥
 *   P1 ① 슬라이드 단추·슬라이더 줄 0 + ② Position 처음 펼침(범위 26) — 모달·글·에셋·프레임·그리드
 *   P2 ③ 흐름 안 정렬 가로 3 + X/Y disabled 0 · X/Y 값 = 흐름 자리(글 = 0)
 *   P3 ③ 흐름 X 확정 = IAL 켬 · ⌘Z 2칸(값 → 켬) · 떠 있는 칸 같은 값
 *   P4 ③ 흐름 정렬 누름(모달) = IAL 켬
 *   P5 ④ 글 정렬 줄 끝 사슬 [data-align-text-chain] — 켬 기본(active · aria-pressed true · «글자 정렬도 같이») · 켬 + 가로 r = 글자 정렬 right · 끄면 글자 정렬 그대로
 *   P6 ⑤ 프레임 28 — 정렬 6(row inner · «안의 블럭 기준») 누름 = ss-align-* 와 같은 결과 · 사슬 켬 = 안 글 블럭 글자 정렬도
 *   P7 ⑤ 그리드 29 — 정렬 6(row inner) 누름 = Cell alignment data-ha 와 같은 결과
 *   P8 ⑥ 에셋 — Position 끝 Rotation 줄(asset-rot-number · 90° · 끌기 손잡이) · 반전 2 = disabled + title «반전은 다음 판…»
 * 빨강 증명 바탕 = C6b c9d88cc35(srv srv-dom.lock). ⛔앱 손 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { toChild, childAlign, childLit } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변

/* 새 섹션에 make 로 블럭 하나 → 고르기(패널). inFrame = 프레임 안에 글 하나 더 */
async function scene(page, make, cls, { inFrameText = false, id = 'c7b', show = null } = {}) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls, inFrameText, id, show }) => {
    window.confirm = () => true;
    try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = id;   // 캔버스 = cvb_ 머리 그대로(updateCanvasBlock 머리 검사 · F7 과 같은 까닭)
    if (inFrameText) { window.deselectAll(); window.selectSection(sec); window._activeFrame = b; await window.addTextBlock('body'); window._activeFrame = null; const t = [...b.querySelectorAll('.text-block')].pop(); if (t) t.id = 'c7in'; }
    window.deselectAll(); window.selectBlock(id); if (cls === 'frame-block') window.showFrameProperties?.(document.getElementById(id)); if (show) window[show]?.(document.getElementById(id)); window.clearHistory?.();
  }, { make, cls, inFrameText, id, show });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  return errs;
}
const pos = (page) => page.locator('#panel-right .prop-section[data-sec="position"]').first();
const posInfo = (page, p) => page.evaluate((p) => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  const body = s?.querySelector(':scope > .prop-sec-body');
  const al = [...(s?.querySelectorAll('[data-float-align-row^="flow"] [data-float-align]') || [])];
  const x = document.getElementById(`${p}-x-number`), y = document.getElementById(`${p}-y-number`);
  return { has: !!s, open: !!body && !body.hidden && body.getClientRects().length > 0 && getComputedStyle(body).display !== 'none',
    slide: document.querySelectorAll('#panel-right .ui-pos-slide, #panel-right [id$="-rot-slide"], #panel-right .ui-rot-slide-row').length,
    align: al.length, alignDis: al.filter((b) => b.disabled).length, xy: [!!x, !!y], xyDis: [!!x?.disabled, !!y?.disabled], xyVal: [x?.value ?? null, y?.value ?? null] };
}, p);
const isFloat = (page) => page.evaluate(() => { const b = document.getElementById('c7b'); const p = b.closest('[data-overlay-block="true"]') || b; return p.dataset.overlayBlock === 'true' ? { on: true, x: String(parseInt(p.dataset.offsetX) || 0), y: String(parseInt(p.dataset.offsetY) || 0) } : { on: false }; });
const textAlignOf = (page, id) => page.evaluate((id) => { const t = document.getElementById(id); const c = t?.querySelector('[contenteditable], [class^="tb-"], [class*=" tb-"]') || t; return c ? getComputedStyle(c).textAlign : null; }, id);
const KINDS = [
  ['모달', 'addModalBlock({})', 'modal-block', 'mdl'],
  ['글 h1', "addTextBlock('h1')", 'text-block', 'txt'],
  ['에셋', "addAssetBlock('standard')", 'asset-block', 'asset'],
  ['프레임', 'addFrameBlock()', 'frame-block', 'ss'],
  ['그리드', 'addGridBlock()', 'grid-block', 'grd'],
];

for (const [name, make, cls, p] of KINDS) {
  test(`P1 ${name} — ① 슬라이드 단추·슬라이더 줄 0 · ② Position 처음 펼침`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    const r = await posInfo(page, p);
    expect(r.has, '[전제] Position 절').toBe(true);
    expect(r.slide, '★① 슬라이드 단추·슬라이더 줄 0(전 블럭)').toBe(0);
    expect(r.open, '★② Position 처음 펼침(범위 26 · 옛 STD_FOLD_366 접힘)').toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

for (const [name, make, cls, p, wantXY, want6 = [3, 0]] of [['모달', 'addModalBlock({})', 'modal-block', 'mdl', null, [6, 3]], ['글 h1', "addTextBlock('h1')", 'text-block', 'txt', ['0', '0']], ['글 body', "addTextBlock('body')", 'text-block', 'txt', ['0', '0']]]) {
  test(`P2 ${name} 흐름 — ③ 정렬 가로 3 · disabled 0 · X/Y 씀 · 값 = 흐름 자리`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    expect((await isFloat(page)).on, '[전제] 흐름 안').toBe(false);
    const r = await posInfo(page, p);
    /* ★기대 바뀜(⑥ 222d20be5 · f6 켬 13590): 모달 = flowAlign6 → 흐름 정렬 6 칸(세로 쌓기 부모 = 가로 셋 산 · 세로 셋 흐림) [6, 3] · 글 = 13259 가로 3 그대로 [3, 0] */
    expect([r.align, r.alignDis], '★흐름 정렬(모달 6 중 가로 셋 산 · 글 가로 3 전부 씀)').toEqual(want6);
    expect([r.xy, r.xyDis], '★X/Y 있음 · disabled 0').toEqual([[true, true], [false, false]]);
    expect(r.xyVal.every((v) => v !== '' && v !== null && Number.isFinite(Number(v))), `★X/Y 값 = 흐름 자리(빈 칸 아님) · 받음 ${JSON.stringify(r.xyVal)}`).toBe(true);
    if (wantXY) expect(r.xyVal, '★글 흐름 자리 = 0').toEqual(wantXY);
    await expect(page.locator(`#${p}-x-number`), '★X 칸 Position 에서 보임').toBeVisible();
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('P3 모달 흐름 — X 확정 = IAL 켬 · 떠 있는 칸 같은 값 · ⌘Z 한 번 = IAL 꺼짐(미카사 125 ⓐ)', async ({ page }) => {
  const errs = await scene(page, 'addModalBlock({})', 'modal-block');
  await expect(page.locator('#mdl-x-number'), '[전제] X 칸 씀').toBeEnabled();
  await page.locator('#mdl-x-number').fill('40'); await page.locator('#mdl-x-number').press('Enter');
  /* ★기대 바뀜(f4 · 출발 판 1차 43f25e044 · ⓐ·V): 현빈 13550 «흐름 블럭 X·Y = 흐름 유지한 채 그만큼 이동 · 0.9.11 처럼» · 13547(IAL 안 켬) = 9f68bda8d(C8b) · overlay-float.js:1283
     옛 «X 확정 = IAL 켬»(db2e0a850 _flowToFloat = 회귀로 걷음) → IAL 꺼진 채 흐름 자리 offsetX 40 · 칸 같은 값 · ⌘Z 한 번 = 자리 되돌림 */
  const flowX = () => page.evaluate(() => { const b = document.getElementById('c7b'), p = window.OverlayFloat?.posElOf?.(b) || b; return p.dataset.offsetX || '0'; });
  await expect.poll(() => isFloat(page), { message: '★X 확정 = IAL 안 켬(13547·13550)' }).toEqual({ on: false });
  await expect.poll(flowX, { message: '★흐름 자리 offsetX 40' }).toBe('40');
  await expect.poll(() => page.locator('#mdl-x-number').inputValue(), { message: '★칸 = 같은 값' }).toBe('40');
  /* ★기대 바뀜(미카사 125 ⓐ · 지디 판정 · 탑 C7b): 옛 «⌘Z 2칸(값 → 켬)» 걷음 → ⌘Z 한 번 = IAL 꺼짐 + 값 복귀(자세한 짝 빨강 = c7b-ial-undo U1~U2) */
  await page.evaluate(() => window.undo());
  await expect.poll(flowX, { message: '★⌘Z 한 번 = 흐름 자리 되돌림(13550 · change = 이력 한 칸)' }).toBe('0');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P4 모달 흐름 — 정렬 누름 = IAL 켬', async ({ page }) => {
  const errs = await scene(page, 'addModalBlock({})', 'modal-block');
  const btn = pos(page).locator('[data-float-align-row^="flow"] [data-float-align="r"]');
  await expect(btn, '★흐름 정렬 r 씀').toBeEnabled();
  await btn.click();
  /* ★기대 바뀜(f4 · ⓐ·V): 현빈 13547 «Position 정렬 누르면 IAL 켜지는 건 내 의도 아님» = 9f68bda8d · 흐름 정렬 = alignSelectedToParent(align-self · editor.js:2705) · IAL 손 0 */
  await expect.poll(() => page.evaluate(() => { const b = document.getElementById('c7b'), p = window.OverlayFloat?.posElOf?.(b) || b; return { on: p.dataset.overlayBlock === 'true', self: p.style.alignSelf }; }), { message: '★정렬 누름 = IAL 안 켬 · 흐름 안 오른쪽(align-self)' }).toEqual({ on: false, self: 'flex-end' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P5 글 — ④ 정렬 줄 끝 사슬 «글자 정렬도 같이» · 켬 + 가로 r = 글자 정렬 right · 끄면 글자 정렬 그대로', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  const chain = pos(page).locator('[data-align-text-chain]');
  await expect(chain, '★사슬 하나').toHaveCount(1);
  await expect(chain, '★사슬 = Position 에서 보임').toBeVisible();
  expect(await chain.evaluate((b) => [b.classList.contains('prop-chain-btn'), b.classList.contains('active'), b.getAttribute('aria-pressed'), b.getAttribute('aria-label')]), '★켬 기본 · 꼴').toEqual([true, true, 'true', 'Also align text']);   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32 · 네갭 c36ed65dc): «글자 정렬도 같이» → «Also align text»
  const t0 = await textAlignOf(page, 'c7b');
  await pos(page).locator('[data-float-align-row^="flow"] [data-float-align="r"]').click();
  await expect.poll(() => textAlignOf(page, 'c7b'), { message: '★켬 + 가로 r = 글자 정렬 right' }).toBe('right');
  await pos(page).locator('[data-align-text-chain]').click();
  await expect(pos(page).locator('[data-align-text-chain]'), '★누르면 끔').toHaveAttribute('aria-pressed', 'false');
  await pos(page).locator('[data-float-align-row^="flow"] [data-float-align="l"]').click();
  expect(await textAlignOf(page, 'c7b'), '★끔 = 글자 정렬 그대로(right)').toBe('right');
  expect(t0, '[전제] 처음 글자 정렬 ≠ right').not.toBe('right');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 프레임·그리드 «같은 결과» = 블럭 dataset + 인라인 style(누름 뒤) */
const snap = (page) => page.evaluate(() => { const b = document.getElementById('c7b'); const d = { ...b.dataset }; return JSON.stringify({ d, s: b.style.cssText }); });
test('P6 프레임 28 — ⑤ 정렬 6(row inner · «안의 블럭 기준») 누름 = ss-align-right 와 같은 결과 · 사슬 켬 = 안 글 글자 정렬도', async ({ page }) => {
  let errs = await scene(page, 'addFrameBlock()', 'frame-block', { inFrameText: true });
  await page.evaluate(() => document.querySelector('#panel-right #ss-align-right').click());   // 견줄 값 = 옛 단추(지금 숨은 릴레이 · 합성 누름) · 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
  const want = await snap(page);
  errs = errs.concat(await scene(page, 'addFrameBlock()', 'frame-block', { inFrameText: true }));
  await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
  const row = pos(page).locator('[data-float-align-row="child"]');
  await expect(row, '★Position 정렬 줄 = inner').toHaveCount(1);
  expect(await row.evaluate((r) => `${r.getAttribute('title') || ''} ${r.getAttribute('aria-label') || ''} ${[...r.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' ')}`), '★«안의 블럭 기준» → «— children»').toMatch(/Horizontal align \(children\)/);   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32 · 네갭 c36ed65dc): «안의 블럭 기준» → «(children)»
  expect(await row.locator('[data-float-align]').count(), '★정렬 6').toBe(6);
  /* 통합 줄 ① merge(0abc24218 · S0 liveXY six) 뒤: 섹션 바로 아래 프레임 = Position 에 flow 줄도 제 사슬(탐침 zz-f1probe2 · f1 켬/끔 같음) → «inner 줄» 사슬 하나 · 켬 */
  await expect(pos(page).locator('[data-float-align-row="child"] [data-align-text-chain]'), '★inner 줄 사슬 하나 · 켬').toHaveAttribute('aria-pressed', 'true');
  await row.locator('[data-float-align="r"]').click();
  await expect.poll(() => snap(page), { message: '★inner r = ss-align-right 와 같은 결과' }).toBe(want);
  await expect.poll(() => textAlignOf(page, 'c7in'), { message: '★사슬 켬 = 안 글 블럭 글자 정렬 right' }).toBe('right');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P7 그리드 29 — ⑤ 정렬 6(row inner) 누름 = Cell alignment data-ha right 와 같은 결과', async ({ page }) => {
  let errs = await scene(page, 'addGridBlock()', 'grid-block');
  await page.evaluate(() => { const t = document.querySelector('[data-rp-tab="component"]'); if (t && t.getAttribute('aria-selected') !== 'true' && !t.disabled) t.click(); });
  await page.evaluate(() => document.querySelector('#panel-right [data-ha="right"]').click());   // 견줄 값 = 옛 Cell alignment(지금 숨은 릴레이 · 합성 누름) · 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
  const want = await snap(page);
  errs = errs.concat(await scene(page, 'addGridBlock()', 'grid-block'));
  await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
  const row = pos(page).locator('[data-float-align-row="child"]');
  await expect(row, '★Position 정렬 줄 = inner').toHaveCount(1);
  expect(await row.locator('[data-float-align]').count(), '★정렬 6').toBe(6);
  await row.locator('[data-float-align="r"]').click();
  await expect.poll(() => snap(page), { message: '★inner r = data-ha right 와 같은 결과' }).toBe(want);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P8 에셋 — ⑥ Position 끝 Rotation 줄(asset-rot-number · 90° · 끌기) · 반전 2 = disabled + «반전은 다음 판»', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
  const s = pos(page);
  await expect(s.locator('#asset-rot-number'), '★회전 칸 = Position 안').toHaveCount(1);
  await expect(s.locator('#asset-rot-number'), '★회전 칸 보이고 씀').toBeEnabled();
  await expect(s.locator('#asset-rot-number-scrub'), '★끌기 손잡이').toBeVisible();
  await expect(s.locator('#asset-rot-90'), '★90° 단추').toBeEnabled();
  /* ★기대 바뀜(dstd 켬 85aabc7a7 · section-position@main): 옛 .prop-rot-row 꼴 → 표준 rotation 줄(rid) = 표준 틀 끝 줄 */
  expect(await s.locator('#asset-rot-number').evaluate((n) => { const r = n.closest('.prop-std .lrow[data-rid]'); return !!r && r.dataset.rid === 'rotation' && !r.nextElementSibling; }), '★Rotation 줄 = Position 끝').toBe(true);
  for (const id of ['asset-flip-h', 'asset-flip-v']) {
    await expect(s.locator('#' + id), `★${id} 막힘`).toBeDisabled();
    expect(await s.locator('#' + id).getAttribute('title'), `★${id} 까닭`).toMatch(/반전은 다음 판/);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P9 ③ 덧(현빈 13262 ⓐ · 탑): 절 머리 엔드슬롯 단추 사이 틈 = 8910 표준(값 = pos 잼 · 지금 0) — 단추끼리 rect 겹침 0 · 붙음 0(틈 > 0) · 틈 한 값
   표본 = 인용구 Layout 머리 · 인용구 Position 머리 · 모달 Position 머리(IAL 단추와 이웃) */
const headGaps = (page, sec) => page.evaluate((sec) => {
  const h = document.querySelector(`#panel-right .prop-section[data-sec="${sec}"] > .prop-sec-head`);
  if (!h) return null;
  const bs = [...h.querySelectorAll('button, label.prop-chain-btn, [data-part="end-slot"]')].filter((b) => !b.closest('.prop-section-title') && b.getClientRects().length && !(b.tagName === 'BUTTON' && b.closest('label.prop-chain-btn')))
    .map((b) => { const r = b.getBoundingClientRect(); return { id: b.id || b.className, l: r.left, r: r.right, t: r.top, b: r.bottom }; }).sort((a, b) => a.l - b.l);
  const gaps = []; for (let i = 1; i < bs.length; i++) gaps.push(Math.round((bs[i].l - bs[i - 1].r) * 10) / 10);
  return { n: bs.length, ids: bs.map((x) => x.id), gaps, firstML: bs.length ? getComputedStyle([...h.querySelectorAll('button, label.prop-chain-btn, [data-part="end-slot"]')].find((b) => (b.id || b.className) === bs[0].id)).marginLeft : null };
}, sec);
for (const [name, make, cls, sec] of [['인용구 Position', 'addQuoteBlock({})', 'quote-block', 'position'], ['모달 Position', 'addModalBlock({})', 'modal-block', 'position'], ['글 Position', "addTextBlock('body')", 'text-block', 'position']]) {   // 인용구 Layout = 13264 로 Gap 만(머리 단추 0) → 표본 뺌
  test(`P9 ${name} 머리 — 엔드슬롯 이웃 단추 사이 = 4 · 첫 단추 margin-left 0 · 겹침·붙음 0(13262 ⓐ · 8910 slotGapCss)`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    const g = await headGaps(page, sec);
    console.log(`[P9 ${name}]`, JSON.stringify(g));
    expect(g, '[전제] 그 절 머리').not.toBeNull();
    expect(g.n, `[전제] 머리 단추 하나 이상 ${JSON.stringify(g)}`).toBeGreaterThan(0);   // 슬라이드 단추 0(①) 뒤 모달 = IAL 하나 · 이웃 틈은 둘 이상일 때만 잼
    expect(g.gaps.filter((x) => x < 0), `★겹침 0 ${JSON.stringify(g)}`).toEqual([]);
    expect(g.gaps.filter((x) => x <= 0), `★붙음 0(틈 > 0 · 지금 0) ${JSON.stringify(g)}`).toEqual([]);
    /* ★값(탑 · 8910 8df11c7a MKPART.slotGapCss «button:not([hidden]) ~ button:not([hidden]) { margin-left: var(--ui-space-1) }» · 현빈 12058): 이웃 단추 사이 = 4 · 첫 단추 margin-left 0 · 숨은 단추 건너뜀(rect 0 = 셈 밖) */
    expect(g.gaps.filter((x) => Math.abs(x - 4) > 0.5), `★이웃 단추 사이 = 4(--ui-space-1) ${JSON.stringify(g)}`).toEqual([]);
    expect(g.firstML, `★첫 단추 margin-left 0 ${JSON.stringify(g)}`).toBe('0px');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* P10~P12 ③ 덧(pos 13320 Position 사본 셋 · 탑): 렌더러가 읽는다(칸 → 그림) */
const posLoc = (page, s) => page.locator(`#panel-right .prop-section[data-sec="position"] ${s}`);
const setNum = (page, loc, v) => loc.evaluate((n, v) => { n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, v);
test('P10 캔버스 31 — Position Rotation 숫자 → dataset.rotation·transform · 90° 단추 · 반전 막힘+까닭', async ({ page }) => {
  /* ★시험 탓 고침(pos 가름 ab0f7bb28): addCanvasBlock() 기본 = Simple Card(회전 줄 원래 0) → 레이어 모드 캔버스(layers[] · showCanvasProperties) */
  const errs = await scene(page, "addCanvasBlock({ layers: [{ type: 'image', src: '', x: 0, y: 0, w: 300, h: 200 }] })", 'canvas-block', { id: 'cvb_c7b', show: 'showCanvasProperties' });
  const num = posLoc(page, '.prop-rot-row input[type="number"]');
  await expect(num, '★회전 칸 = Position 안').toHaveCount(1);
  await expect(num, '★회전 칸 보이고 씀').toBeEnabled();
  await setNum(page, num, 30);
  await expect.poll(() => page.evaluate(() => { const b = document.getElementById('cvb_c7b'); return [b.dataset.rotation ?? null, getComputedStyle(b).transform !== 'none']; }), { message: '★30 → dataset.rotation 30 · transform 걸림' }).toEqual(['30', true]);
  const r90 = posLoc(page, '.prop-rot-btns button[id$="-rot-90"]');
  await expect(r90, '★90° 단추 씀').toBeEnabled();
  await r90.click();
  await expect.poll(() => page.evaluate(() => document.getElementById('cvb_c7b').dataset.rotation ?? null), { message: '★90° = 120' }).toBe('120');
  for (const s of ['[id$="-flip-h"]', '[id$="-flip-v"]']) {
    await expect(posLoc(page, s), `★반전 ${s} 막힘`).toBeDisabled();
    expect(await posLoc(page, s).getAttribute('title'), `★반전 ${s} 까닭`).toMatch(/\S/);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P11 코인 스티커 — Position X/Y → 자리 · 범위 밖 막힘(섹션 밖으로 안 나감)', async ({ page }) => {
  const errs = await scene(page, "addStickerBlock({ shape: 'coin' })", 'sticker-block');
  const x = posLoc(page, 'input[aria-label="X position"]'), y = posLoc(page, 'input[aria-label="Y position"]');
  await expect(x, '★X 칸 = Position 안').toHaveCount(1);
  await expect(y, '★Y 칸 = Position 안').toHaveCount(1);
  await expect(x, '★X 씀').toBeEnabled();
  const rect = () => page.evaluate(() => { const b = document.getElementById('c7b').getBoundingClientRect(), s = document.getElementById('c7b').closest('.section-block').getBoundingClientRect(); return { l: b.left - s.left, t: b.top - s.top, r: b.right, sr: s.right, b: b.bottom, sb: s.bottom }; });
  await setNum(page, x, 60);   // 가둠(10% 남김)에 안 걸리는 가운데 쪽에서 잰다(첫 자리 = 끝 근처일 수 있음)
  const r0 = await rect();
  await setNum(page, x, 100);
  const zs = await page.evaluate(() => { const e = document.getElementById('c7b'); return e.getBoundingClientRect().width / (e.offsetWidth || 1); });   // 캔버스 줌(화면 px ↔ 블럭 px)
  await expect.poll(() => page.evaluate(() => document.getElementById('c7b').dataset.x ?? null), { message: '★X 100 → 키 x 100' }).toBe('100');
  await expect.poll(() => rect().then((r) => Math.abs((r.l - r0.l) / zs - 40) <= 3), { message: '★X +40 → 그림 +40(블럭 px · 줌 반올림 ±3)' }).toBe(true);
  await setNum(page, x, 99999);
  /* ★시험 탓 고침(pos 가름 · js/sticker-select.js _clampCoinKeep): 범위 밖 = «코인 면적 10% 는 섹션 안에 남김»(섹션 밖 0 아님) */
  const keep = () => page.evaluate(() => { const b = document.getElementById('c7b').getBoundingClientRect(), s = document.getElementById('c7b').closest('.section-block').getBoundingClientRect(); const w = Math.max(0, Math.min(b.right, s.right) - Math.max(b.left, s.left)), h = Math.max(0, Math.min(b.bottom, s.bottom) - Math.max(b.top, s.top)); return (w * h) / (b.width * b.height || 1); });
  await expect.poll(keep, { message: '★범위 밖 X = 코인 면적 10% 이상 섹션 안에 남음' }).toBeGreaterThanOrEqual(0.09);
  expect(await keep(), '[대조] 99999 = 일부는 밖(가둠이 «통째 안»으로 끌어오지 않음)').toBeLessThan(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P12 에셋 — 흐름 정렬 l/c/r → dataset.align·alignSelf · #asset-align-group 그대로', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
  await expect(page.locator('#asset-align-group'), '★#asset-align-group 그대로(id)').toHaveCount(1);
  const want = { l: ['left', 'flex-start'], c: ['center', 'center'], r: ['right', 'flex-end'] };
  for (const k of ['r', 'c', 'l']) {
    const b = page.locator(`#asset-align-group [data-float-align="${k}"], #panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();
    await expect(b, `★정렬 ${k} 씀`).toBeEnabled();
    await b.click();
    await expect.poll(() => page.evaluate(() => { const a = document.getElementById('c7b'); const box = a.closest('[data-align]') || a; return [box.dataset.align ?? null, box.style.alignSelf || getComputedStyle(box).alignSelf]; }), { message: `★${k} → dataset.align·alignSelf` }).toEqual(want[k]);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
