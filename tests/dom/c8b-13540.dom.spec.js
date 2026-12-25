/* c8b-13540.dom.spec.js — C8b 현빈 13540 빨강(짠 손 = srv-탑-c8b-test · 고칠 손 = srv-탑-c8b-fix · 앱 손 0) · 바탕 9cb66a7b9
 *   ④ 페이지 Bulk alignment = 받은 시험 셋(063008893 의 3a49e418f · 6e780ad58 · 72d11613b · 9cb66a7b9 빨강 확인) — 여기 새 시험 0
 *   ① F1 글(04) · F2 섹션 — Fill 머리 토글 = 접기/펴기만(칠·블럭 바이트 무변 · data-fill-hidden 0) · F3 잠시 숨김 = 눈(-eye) 보임·눌림 · ⌘Z 한 번
 *   ⑨ S1 글(04) · S2 에셋 — Stroke 절 = 처음부터 펼침 · 선 없는 블럭 = 굵기 0 · 머리 토글 = 접기/펴기만 · 0 = 없음 · 새 블럭 stroke 키 0(새 저장 키·기본 선 0)
 *   ⑩ P1 섹션 Layout 정렬 = 보이는 활성 단추 3(흐린 세로 3 0)
 * 양성대조 = 각 시험 안 «바꾸면 그림이 바뀜»(눈 → 글자 칠 투명 · 굵기 2 → 선 그려짐) 줄. 기다림 = 값·요소 조건(고정 sleep 0). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');

async function scene(page, make, cls, ready) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    if (make) { await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'c8b'; b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock('c8b'); }
    window.clearHistory?.();
  }, { make, cls });
  await page.locator(ready || '#panel-right .prop-section[data-sec]').first().waitFor({ state: 'attached' });
  return errs;
}
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !e ? 'none' : e.getClientRects().length ? 'vis' : 'hid'; }, sel);
const html = (page, sel) => page.evaluate((s) => document.querySelector(s).outerHTML, sel);
const hitOk = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); }, sel);
const secBody = (secSel) => `${secSel} > .prop-sec-body`;
/* 새 블럭 stroke 저장 키 — 블럭과 속의 data-*stroke* 속성 · 인라인 text-stroke(⑨ 새 키·기본 선 0) */
const strokeKeys = (page) => page.evaluate(() => { const b = document.getElementById('c8b'); const out = [];
  for (const e of [b, ...b.querySelectorAll('*')]) { for (const a of e.attributes) if (/^data-.*stroke/i.test(a.name)) out.push(a.name); if (/text-stroke/i.test(e.getAttribute('style') || '')) out.push('style:text-stroke'); }
  return out; });
const unfocus = (page) => page.evaluate(() => document.activeElement?.blur?.());

/* ── ① Fill 머리 토글 = 접기/펴기만 ─────────────────────────────── */
const txtInk = (page) => page.evaluate(() => { const e = document.querySelector('#c8b .tb-body'); const cs = getComputedStyle(e); return { color: cs.color, fill: cs.webkitTextFillColor }; });

test('F1 ① 글(04) Fill 머리 토글 = 접기/펴기만 — 칠·블럭 바이트 무변 · data-fill-hidden 0 · 몸 숨김/보임', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-fill-toggle');
  const S = '#panel-right .prop-section[data-sec="fill"]';
  const b0 = await html(page, '#c8b'), ink0 = await txtInk(page);
  expect(await vis(page, secBody(S)), '[전제] Fill 몸 처음 보임').toBe('vis');
  await page.locator('#txt-fill-toggle').click();
  await expect(page.locator('#txt-fill-toggle'), '접힘 = aria-expanded false').toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => vis(page, secBody(S)), { message: '접힘 = 몸 숨음' }).toBe('hid');
  expect(await page.evaluate(() => document.getElementById('c8b').getAttribute('data-fill-hidden')), '★접기가 칠을 빼지 않음(data-fill-hidden 0 · 현빈 13540)').toBe(null);
  expect(await txtInk(page), '★접어도 글자 칠 그대로').toEqual(ink0);
  expect(await html(page, '#c8b'), '★접어도 블럭 바이트 무변').toBe(b0);
  await page.locator('#txt-fill-toggle').click();
  await expect(page.locator('#txt-fill-toggle')).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => vis(page, secBody(S)), { message: '펴면 몸 보임' }).toBe('vis');
  expect(await html(page, '#c8b'), '★펴도 블럭 바이트 무변').toBe(b0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 ① 섹션 Fill 머리 토글 = 접기/펴기만 — 섹션 배경·data-fill-hidden 무변', async ({ page }) => {
  const errs = await scene(page, null, null, '#sec-fill-toggle');
  const S = '#panel-right .prop-section[data-sec="fill"]';
  const bg = () => page.evaluate(() => { const s = document.getElementById('c8s'); const cs = getComputedStyle(s); return { hid: s.getAttribute('data-fill-hidden'), style: s.getAttribute('style'), bg: cs.backgroundColor, img: cs.backgroundImage }; });
  const s0 = await bg();
  await page.locator('#sec-fill-toggle').click();
  await expect(page.locator('#sec-fill-toggle')).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => vis(page, secBody(S)), { message: '접힘 = 몸 숨음' }).toBe('hid');
  expect(await bg(), '★접어도 섹션 배경·키 그대로(data-fill-hidden 0)').toEqual(s0);
  await page.locator('#sec-fill-toggle').click();
  await expect(page.locator('#sec-fill-toggle')).toHaveAttribute('aria-expanded', 'true');
  expect(await bg(), '★펴도 그대로').toEqual(s0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 ① 글(04) 잠시 숨김 = 눈(#txt-fill-eye) — Design 에서 보임·눌림 · 누르면 글자 칠 숨김 · ⌘Z 한 번에 돌아옴', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-fill-eye');
  await rpTab(page, 'design');
  const ink0 = await txtInk(page);
  expect(ink0.fill, '[전제] 처음 글자 칠 보임').not.toBe('rgba(0, 0, 0, 0)');
  expect(await vis(page, '#txt-fill-eye'), '★눈 = Design 에서 보임(지금 std-form css 로 숨음)').toBe('vis');
  expect(await hitOk(page, '#txt-fill-eye'), '★눈 = 눌림(가운데 점 = 눈)').toBe(true);
  await page.locator('#txt-fill-eye').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('c8b').getAttribute('data-fill-hidden')), { message: '눈 = 숨김 키' }).toBe('1');
  await expect.poll(() => txtInk(page).then((i) => i.fill), { message: '양성대조 — 눈 누르면 글자 칠 투명' }).toBe('rgba(0, 0, 0, 0)');
  await unfocus(page);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => document.getElementById('c8b')?.getAttribute('data-fill-hidden') ?? null), { message: '★⌘Z 한 번 = 숨김 풀림' }).toBe(null);
  await expect.poll(() => txtInk(page), { message: '★⌘Z 한 번 = 칠 돌아옴' }).toEqual(ink0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ⑨ Stroke = 늘 펼침 · 끔 = 굵기 0 · 토글 = 접기/펴기만 ─────────────────── */
async function strokeCase(page, { secSel, wSel, drawn, label }) {
  const fold = page.locator(`[data-fold-for="${secSel.slice(1)}"]`);
  expect(await strokeKeys(page), `★${label} 새 블럭 = stroke 저장 키 0(새 키·기본 선 0)`).toEqual([]);
  expect(await vis(page, wSel), `★${label} Stroke 절 처음 펼침 — 굵기 칸 보임(지금 접힘 = 끔)`).toBe('vis');
  if (await fold.count()) await expect(fold, `★${label} 머리 토글 처음 펼침`).toHaveAttribute('aria-expanded', 'true');
  expect(await page.locator(wSel).inputValue(), `★${label} 선 없는 블럭 = 굵기 0`).toBe('0');
  expect(await drawn(page), `[전제] ${label} 선 안 그려짐`).toBe(false);
  const b0 = await html(page, '#c8b');
  if (await fold.count()) {
    await fold.click();
    await expect(fold).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => vis(page, wSel), { message: `${label} 접힘 = 몸 숨음` }).toBe('hid');
    expect(await html(page, '#c8b'), `★${label} 접기 = 블럭 바이트 무변(켬/끔 아님)`).toBe(b0);
    await fold.click();
    await expect(fold).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(() => vis(page, wSel)).toBe('vis');
    expect(await html(page, '#c8b'), `★${label} 펴기 = 블럭 바이트 무변(기본 선 안 생김)`).toBe(b0);
  }
  await page.locator(wSel).fill('2'); await page.locator(wSel).dispatchEvent('change');
  await expect.poll(() => drawn(page), { message: `양성대조 — ${label} 굵기 2 = 선 그려짐` }).toBe(true);
  await page.locator(wSel).fill('0'); await page.locator(wSel).dispatchEvent('change');
  await expect.poll(() => drawn(page), { message: `★${label} 굵기 0 = 없음` }).toBe(false);
  expect(await page.locator(wSel).inputValue(), `★${label} 0 이 칸에 남음(하한에 안 잘림)`).toBe('0');
  expect(await vis(page, wSel), `★${label} 0 이어도 절 펼침 그대로`).toBe('vis');
}

test('S1 ⑨ 글(04) Stroke — 늘 펼침 · 굵기 0 · 머리 토글 = 접기/펴기만 · 0 = 없음 · 새 키 0', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-stroke-section');
  await rpTab(page, 'design');
  await strokeCase(page, { secSel: '#txt-stroke-section', wSel: '#txt-stroke-w-number', label: '글',
    drawn: (p) => p.evaluate(() => { const e = document.querySelector('#c8b .tb-body'); const cs = getComputedStyle(e); return (parseFloat(cs.webkitTextStrokeWidth) || 0) > 0 || /url\(/.test(cs.filter || ''); }) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 ⑨ 에셋 Stroke — 늘 펼침 · 굵기 0 · 머리 토글 = 접기/펴기만 · 0 = 없음 · 새 키 0', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block', '#asset-stroke-section');
  await rpTab(page, 'design');
  await strokeCase(page, { secSel: '#asset-stroke-section', wSel: '#asset-stroke-num', label: '에셋',
    drawn: (p) => p.evaluate(() => (parseFloat(getComputedStyle(document.getElementById('c8b')).borderTopWidth) || 0) > 0) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ⑩ 섹션 Layout 정렬 = 활성 3 ───────────────────────────────── */
test('P1 ⑩ 섹션 Layout 정렬 = 보이는 활성 단추 3 · 흐린 단추 0', async ({ page }) => {
  const errs = await scene(page, null, null, '#sec-align-left');
  const r = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="layout"]');
    const bs = [...s.querySelectorAll('.prop-align-group button')].filter((b) => b.getClientRects().length);
    return { on: bs.filter((b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true').map((b) => b.id || b.getAttribute('aria-label')), off: bs.filter((b) => b.disabled || b.getAttribute('aria-disabled') === 'true').length }; });
  expect(r.on, '[전제] 가로 정렬 셋 살아 있음').toEqual(expect.arrayContaining(['sec-align-left', 'sec-align-center', 'sec-align-right']));
  expect(r, '★보이는 정렬 단추 = 활성 3 · 흐린 것 0(현빈 13540 ⑩)').toEqual({ on: ['sec-align-left', 'sec-align-center', 'sec-align-right'], off: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});


/* ══ 현빈 13547 — Position 정렬 = 자리만 · IAL(떠 있음) 상태는 절대 안 바꿈(전 블럭) · C7 ③ «흐름 정렬 = _flowToFloat → IAL 켬» 뒤집음 ══
 *   A1 흐름 블럭(Position 정렬 줄 있는 29 종 · 탐색 실측 9cb66a7b9) — 가로 l·c·r 누름마다: IAL 그대로 끔(data-overlay-block 0 · IAL 단추 안 눌림) · 자리 = 부모(.section-inner 내용 상자) 기준 그 쪽 · ⌘Z 한 번 = 누르기 전 자리
 *   A2 떠 있는 블럭(같은 종 중 10) — 여섯 l·c·r·t·m·b 누름마다 IAL 그대로 켬 · 자리 = 섹션 패딩 상자 기준 그 쪽 · ⌘Z 한 번
 *   (icon-text = 흐름 정렬 막힘(탐색 on 0) · frame·grid·banner02·joker·zoom·icon-circle = 흐름 정렬 줄 없음 → 범위 밖)
 * ══ 현빈 13550 — 흐름 블럭 Position X/Y 칸 = 흐름 그대로 그만큼 밀기(0.9.11 aded4a28a prop-text-wireup-position.js:36~52 · style.left/top + dataset.offsetX/Y · IAL 손 0)
 *   X1 글·스텝·에셋 — X 40 · Y 20 확정 → IAL 끔 · 같은 부모·차례 · 그려진 자리 = 흐름 자리 + (40,20) · offsetX/Y 40/20 · ⌘Z 한 번 = 되돌림
 *   X2 저장→열기(serializeProject → applyProjectData) = 밀림·흐름 그대로 · X3 0.9.11 꼴 저장본(흐름 + offsetX/Y 든 글 프레임) = 그 밀림으로 열림 · IAL 끔
 *   새 저장 키 0(offsetX/Y = 옛 키) */
const FLOW_ALIGN_TYPES = [["text-body","addTextBlock('body')",'text-block'],["text-h1","addTextBlock('h1')",'text-block'],["label-group","addLabelGroupBlock()",'label-group-block'],["bubble","addSpeechBubbleBlock('left')",'text-block'],["quote","addQuoteBlock()",'quote-block'],["liner","addLinerBlock('arc-up')",'text-block'],["asset","addAssetBlock('standard')",'asset-block'],["iconify","addIconifyBlock('', '', 64)",'icon-block'],["shape-rect","addShapeBlock('rectangle')",'shape-block'],["shape-poly","addShapeBlock('polygon')",'shape-block'],["table","addTableBlock()",'table-block'],["card","addCanvasBlock()",'canvas-block'],["graph","addGraphBlock()",'graph-block'],["divider","addDividerBlock()",'divider-block'],["step","addStepBlock()",'step-block'],["chat","addChatBlock()",'chat-block'],["modal","addModalBlock()",'modal-block'],["coupon","addCouponBlock()",'coupon-block'],["cert","addCertBlock()",'cert-block'],["slides","addSlideBlock()",'slide-block'],["comparison","addComparisonBlock()",'comparison-block'],["laurel","addLaurelBlock()",'laurel-block'],["bridge","addBridgeBlock()",'bridge-block'],["radial","addRadialBlock()",'radial-block'],["infocard","addInfoCardBlock()",'infocard-block'],["innercard","addInnerCardBlock()",'innercard-block'],["qa","addQABlock()",'qa-block'],["mockup","addMockupBlock()",'mockup-block'],["vector","addVectorBlock()",'vector-block']];
const FLOAT_TYPES = ['text-body', 'quote', 'asset', 'iconify', 'shape-rect', 'table', 'card', 'step', 'modal', 'vector'];
/* 자리 재기(레이아웃 px = 화면 px ÷ 배율) — ov = 떠 있음 · ialOn = 패널 IAL 단추 눌림 · fl/fr = 흐름 부모(.section-inner 내용 상자) 기준 왼·오 틈 · pl/pr/pt/pb = 떠 있는 자리 요소의 섹션 패딩 상자 기준 틈
 *   x/y = 섹션 기준 블럭 왼·위 · ox/oy = 블럭~섹션 사이 offsetX/Y 가진 첫 요소 값 · chain = 블럭→섹션 부모·차례 길(흐름 그대로 재기) */
const geo = (page) => page.evaluate(() => {
  const b = document.getElementById('c8b'); if (!b) return null;
  const sec = b.closest('.section-block'), inner = b.closest('.section-inner') || sec, z = sec.getBoundingClientRect().width / sec.offsetWidth;
  const p = b.closest('[data-overlay-block="true"]') || b;
  const ial = document.querySelector('#panel-right .prop-chain-btn--overlay');
  const ir = inner.getBoundingClientRect(), ics = getComputedStyle(inner);
  const cl = ir.left + (parseFloat(ics.paddingLeft) + parseFloat(ics.borderLeftWidth)) * z, cr = ir.right - (parseFloat(ics.paddingRight) + parseFloat(ics.borderRightWidth)) * z;
  const s = sec.getBoundingClientRect(), sl = s.left + sec.clientLeft * z, st = s.top + sec.clientTop * z, sr = sl + sec.clientWidth * z, sb = st + sec.clientHeight * z;
  const r = b.getBoundingClientRect(), q = p.getBoundingClientRect();
  const anc = []; for (let e = b; e && e !== sec; e = e.parentElement) anc.push(e);
  const car = anc.find((e) => e.dataset.offsetX !== undefined || e.dataset.offsetY !== undefined);
  const R = (v) => Math.round(v * 10) / 10;
  return { ov: p !== b || b.dataset.overlayBlock === 'true', ialOn: ial?.getAttribute('aria-pressed') === 'true',
    fl: R((r.left - cl) / z), fr: R((cr - r.right) / z), pl: R((q.left - sl) / z), pr: R((sr - q.right) / z), pt: R((q.top - st) / z), pb: R((sb - q.bottom) / z),
    x: R((r.left - s.left) / z), y: R((r.top - s.top) / z), ox: car?.dataset.offsetX ?? null, oy: car?.dataset.offsetY ?? null,
    chain: anc.map((e) => `${e.tagName}.${(e.className || '').toString().split(' ')[0]}:${[...e.parentElement.children].indexOf(e)}`).join('<') };
});
const near = (a, b, t = 2) => Math.abs(a - b) <= t;
const flowOk = (g, k) => g.fl + g.fr <= 2 || (k === 'l' ? near(g.fl, 0) : k === 'r' ? near(g.fr, 0) : near(g.fl, g.fr));   // 부모보다 넓거나 꽉 찬 블럭(에셋 풀폭 fl=fr=-32 실측) = 옮길 틈 없음 → 어느 쪽이든 그 자리
const floatOk = (g, k) => ({ l: near(g.pl, 0), r: near(g.pr, 0), c: near(g.pl, g.pr), t: near(g.pt, 0), b: near(g.pb, 0), m: near(g.pt, g.pb) })[k];
const alignBtnOf = (page, row, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row${row}] [data-float-align="${k}"]`).first();
/* 정렬 누름이 바꿀 수 있는 것 전부(한 줄 글) — 자리(섹션 기준 레이아웃 px) · 블럭~섹션 길의 text-align·align-self·justify-content·margin 좌우 · data-align · 글 칸 text-align */
const look = (page) => page.evaluate(() => {
  const b = document.getElementById('c8b'); if (!b) return '';
  const sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, r = b.getBoundingClientRect(), s = sec.getBoundingClientRect();
  const chain = []; for (let e = b; e && e !== sec; e = e.parentElement) { const c = getComputedStyle(e); chain.push([c.textAlign, c.alignSelf, c.justifyContent, e.style.marginLeft, e.style.marginRight, e.dataset.align ?? ''].join(',')); }
  const t = b.querySelector('[contenteditable], .tb-h1, .tb-h2, .tb-h3, .tb-body, .tb-caption, .tb-label, .tb-bullet, .tb-liner, .tb-bubble, .tb-qt-line');
  return JSON.stringify({ x: Math.round((r.left - s.left) / z), ta: t ? getComputedStyle(t).textAlign : null, chain });
});
const cmdZ = async (page) => { await unfocus(page); await page.keyboard.press('Meta+z'); };

for (const [name, make, cls] of FLOW_ALIGN_TYPES) {
  test(`A1 13547 ${name} 흐름 — Position 정렬 l·c·r = 부모 기준 자리만 · IAL 그대로 끔 · ⌘Z 한 번`, async ({ page }) => {
    const errs = await scene(page, make, cls, '#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]');
    if (name === 'divider') {
      /* ★기대 바뀜(④ 5f5b090be · 지디 261209 · 통합 줄 2f8f3f3cc): 꽉 폭 구분선 = 흐름 정렬 여섯 칸 모두 흐림 + 까닭 «선이 꽉 차서 정렬할 자리가 없어요 — 선 폭을 줄이세요» → 그 꼴 한 번 잰 뒤 폭 300 으로 좁혀 l·c·r 를 잼 */
      const full = await page.evaluate(() => { const bs = [...document.querySelectorAll('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align]')];
        return { n: bs.length, live: bs.filter((b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true').length, why: bs.every((b) => /The line is full width, so there is no room to align — make the line narrower/.test(b.title || b.closest('[title]')?.title || '')) }; });
      expect(full, '★꽉 폭 구분선 = 정렬 칸 모두 흐림 + 까닭(④ 5f5b090be · 지디 261209)').toEqual(expect.objectContaining({ live: 0, why: true }));   // ★④ 5f5b090be
      await page.locator('#dvd-width-number').fill('300'); await page.locator('#dvd-width-number').press('Enter');   // ★④ — 좁혀 정렬할 자리를 만듦(사람 길 · 패널 폭 칸)
      await page.evaluate(() => { window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.(); });   // 패널 다시 그림(흐림 판정 = 그릴 때) · 이력 비움(아래 ⌘Z 셈)
      await expect(alignBtnOf(page, '^="flow"', 'r'), '[전제] 폭 300 = 정렬 산 단추(④)').toBeEnabled();
    }
    for (const k of ['r', 'c', 'l']) {
      const g0 = await geo(page), l0 = await look(page);
      expect([g0.ov, g0.ialOn], `[전제] ${k} 앞 흐름(IAL 끔)`).toEqual([false, false]);
      await expect(alignBtnOf(page, '^="flow"', k), `[전제] 흐름 정렬 ${k} 산 단추`).toBeEnabled();
      await alignBtnOf(page, '^="flow"', k).click();
      await expect.poll(async () => { const g = await geo(page); return { ov: g.ov, ialOn: g.ialOn, at: flowOk(g, k), fl: g.fl, fr: g.fr }; }, { message: `★${name} ${k} 누름 = IAL 그대로 끔 + 부모 기준 ${k} 자리(13547)` }).toEqual(expect.objectContaining({ ov: false, ialOn: false, at: true }));
      /* ★미카사 9cb66a7b9 실앱(탑 덧): 흐름 글은 자리 무변 · 글자 정렬(사슬)만 바뀌고 이력 0 → 옛 «자리 같으면 건너뜀»은 헛초록. 바뀐 것 = 자리·글자 정렬·align-self·정렬 키 무엇이든 → ⌘Z 한 번 = 그 앞 꼴 그대로 */
      await expect.poll(() => look(page), { message: `[전제] ${k} 누름 반영(틀 넘김)` }).not.toBe('');
      const l1 = await look(page);
      if (l1 === l0) continue;   // 정말 아무것도 안 바뀐 누름(이미 그 자리·그 정렬) = 이력 칸 없음 → ⌘Z 안 누름
      await cmdZ(page);
      await expect.poll(() => look(page), { message: `★${name} ${k} ⌘Z 한 번 = 바뀐 것(자리·글자 정렬·align-self·키)을 누르기 전으로 — 지금 바뀐 것: ${l1}` }).toBe(l0);
      await expect.poll(() => geo(page).then((g) => g.ov), { message: `★${name} ${k} ⌘Z 뒤 흐름 그대로` }).toBe(false);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

for (const [name, make, cls] of FLOW_ALIGN_TYPES.filter(([n]) => FLOAT_TYPES.includes(n))) {
  test(`A2 13547 ${name} 떠 있음 — Position 정렬 여섯 = 자리만 · IAL 그대로 켬 · ⌘Z 한 번`, async ({ page }) => {
    const errs = await scene(page, make, cls, '#panel-right .prop-chain-btn--overlay');
    await page.locator('#panel-right .prop-chain-btn--overlay').first().click();
    await expect.poll(() => geo(page).then((g) => g.ov), { message: '[전제] IAL 켬 = 떠 있음' }).toBe(true);
    await page.locator('#panel-right [data-float-align-row="parent"]').first().waitFor({ state: 'visible' });
    for (const k of ['r', 'b', 'c', 'm', 'l', 't']) {
      const g0 = await geo(page);
      await alignBtnOf(page, '="parent"', k).click();
      await expect.poll(async () => { const g = await geo(page); return { ov: g.ov, at: floatOk(g, k), pl: g.pl, pr: g.pr, pt: g.pt, pb: g.pb }; }, { message: `★${name} ${k} 누름 = IAL 그대로 켬 + 섹션 기준 ${k} 자리` }).toEqual(expect.objectContaining({ ov: true, at: true }));
      { const g = await geo(page); if (near(g.x, g0.x, 1) && near(g.y, g0.y, 1)) continue; }   // 바뀐 것 없음 = 이력 칸 없음 → ⌘Z 는 IAL 켬 칸을 되돌린다(시험 탓 · 1판 실측) · 바뀐 누름만
      await cmdZ(page);
      await expect.poll(async () => { const g = await geo(page); return { ov: g.ov, x: near(g.x, g0.x, 1), y: near(g.y, g0.y, 1) }; }, { message: `★${name} ${k} ⌘Z 한 번 = 누르기 전 자리 · 떠 있음 그대로` }).toEqual({ ov: true, x: true, y: true });
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── 13550 X/Y 칸 = 흐름 그대로 밀기 ── */
const XY_TYPES = [['글 body', "addTextBlock('body')", 'text-block', 'txt'], ['스텝', 'addStepBlock()', 'step-block', 'stb'], ['에셋', "addAssetBlock('standard')", 'asset-block', 'asset']];
const setXY = async (page, p, x, y) => { for (const [ax, v] of [['x', x], ['y', y]]) { const n = page.locator(`#${p}-${ax}-number`); await n.fill(String(v)); await n.press('Enter'); } };
for (const [name, make, cls, p] of XY_TYPES) {
  test(`X1 13550 ${name} 흐름 — X 40 · Y 20 = 흐름 그대로 (40,20) 밀림 · offsetX/Y · IAL 끔 · ⌘Z 한 번`, async ({ page }) => {
    const errs = await scene(page, make, cls, `#${p}-x-number`);
    const g0 = await geo(page);
    expect([g0.ov, g0.ialOn], '[전제] 흐름(IAL 끔)').toEqual([false, false]);
    await expect(page.locator(`#${p}-x-number`), '[전제] X 칸 씀').toBeEnabled();
    const n0 = await page.evaluate(() => document.querySelectorAll('#c8s [data-overlay-block="true"]').length);
    /* pos 덧(탑): 이미 relative/absolute 인 요소엔 새 인라인 position 을 안 씀(static 인 것만 relative) — 블럭→섹션 길의 인라인 position 표 */
    const posTbl = () => page.evaluate(() => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'); const o = []; for (let e = b; e && e !== sec; e = e.parentElement) o.push([e.style.position, getComputedStyle(e).position]); return o; });
    const pt0 = await posTbl();
    await setXY(page, p, 40, 20);
    await expect.poll(async () => { const g = await geo(page); return { ov: g.ov, ialOn: g.ialOn, ox: g.ox, oy: g.oy, dx: Math.round(g.x - g0.x), dy: Math.round(g.y - g0.y), chain: g.chain === g0.chain }; },
      { message: `★${name} X/Y = IAL 끔 · 같은 부모·차례 · 흐름 자리 + (40,20) · offsetX/Y 40/20(13550)` }).toEqual({ ov: false, ialOn: false, ox: '40', oy: '20', dx: 40, dy: 20, chain: true });
    expect(await page.evaluate(() => document.querySelectorAll('#c8s [data-overlay-block="true"]').length), '★떠 있는 블럭 수 무변').toBe(n0);
    const pt1 = await posTbl();
    expect(pt0.map((v, i) => (v[1] !== 'static' ? pt1[i]?.[0] : v[0])), '★이미 static 아닌 요소 = 인라인 position 무변(새로 안 씀)').toEqual(pt0.map((v) => v[0]));
    /* 탑 판정(이력 규약 · history.js push-after · 묶음 0) — X 확정 · Y 확정 = 두 동작 = ⌘Z 칸마다 한 칸 */
    const back = async () => { const g = await geo(page); return { ov: g.ov, ialOn: g.ialOn, dx: Math.round(g.x - g0.x), dy: Math.round(g.y - g0.y), chain: g.chain === g0.chain }; };
    await cmdZ(page);
    await expect.poll(back, { message: `★${name} ⌘Z 1 = Y 만 되돌림(X 그대로 · 흐름 · IAL 끔)` }).toEqual({ ov: false, ialOn: false, dx: 40, dy: 0, chain: true });
    await cmdZ(page);
    await expect.poll(back, { message: `★${name} ⌘Z 2 = X 도 되돌림 = 흐름 자리` }).toEqual({ ov: false, ialOn: false, dx: 0, dy: 0, chain: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* 저장 → 새로 띄움 → 열기 · 다시 잰 자리를 흐름 자리(g0)와 맞댐 */
async function reopen(page) {
  const snap = await page.evaluate(() => window.serializeProject());
  const errs = await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(JSON.parse(d)), snap);
  await page.locator('#c8b').waitFor({ state: 'attached' });
  return { errs, snap };
}
test('X2 13550 글 body — X/Y 밀림 저장→열기 = 밀림·흐름 그대로', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-x-number');
  const g0 = await geo(page);
  await setXY(page, 'txt', 40, 20);
  await expect.poll(() => geo(page).then((g) => [g.ov, g.ox, g.oy]), { message: '★X/Y 확정 = 흐름 그대로 밀림 40/20(13550 · 지금 = IAL 켬)' }).toEqual([false, '40', '20']);
  const { errs: e2 } = await reopen(page);
  await expect.poll(async () => { const g = await geo(page); return { ov: g.ov, ox: g.ox, oy: g.oy, dx: Math.round(g.x - g0.x), dy: Math.round(g.y - g0.y), chain: g.chain === g0.chain }; },
    { message: '★다시 열어도 흐름 + (40,20) 밀림' }).toEqual({ ov: false, ox: '40', oy: '20', dx: 40, dy: 20, chain: true });
  expect([...errs, ...e2], errs.join(' | ')).toEqual([]);
});

test('X3 13550 0.9.11 꼴 저장본(흐름 글 프레임 + style left/top + offsetX/Y) = 그 밀림으로 열림 · IAL 끔', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-x-number');
  const g0 = await geo(page);
  /* 0.9.11 aded4a28a prop-text-wireup-position.js:36~52 이 쓰던 그대로(글 프레임 있으면 그것 · 없으면 글 블럭) */
  await page.evaluate(() => { const tb = document.getElementById('c8b'); const el = tb.closest('.frame-block[data-text-frame="true"]') || tb;
    el.style.left = '40px'; el.dataset.offsetX = '40'; el.style.top = '20px'; el.dataset.offsetY = '20'; });
  const { errs: e2 } = await reopen(page);
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('c8b'); });
  await page.locator('#panel-right .prop-chain-btn--overlay').first().waitFor({ state: 'attached' });
  await expect.poll(async () => { const g = await geo(page); return { ov: g.ov, ialOn: g.ialOn, ox: g.ox, oy: g.oy, dx: Math.round(g.x - g0.x), dy: Math.round(g.y - g0.y) }; },
    { message: '★옛 저장본 = 흐름(IAL 끔) + (40,20) 밀림 그대로' }).toEqual({ ov: false, ialOn: false, ox: '40', oy: '20', dx: 40, dy: 20 });
  await expect(page.locator('#txt-x-number'), '★패널 X = 40').toHaveValue('40');
  await expect(page.locator('#txt-y-number'), '★패널 Y = 20').toHaveValue('20');
  expect([...errs, ...e2], errs.join(' | ')).toEqual([]);
});

/* ══ 현빈 13540 ②③⑤ — 라이너(13 · addLinerBlock('arc-up') — addTextBlock('liner') 길은 없음 · 탐색) · 인용구(12 · addQuoteBlock()) ══
 *   R2 ② 라이너 Design 에 Stroke 절(굵기 바꾸면 곡선 글자 외곽선 그려짐) · Component(Curve) 엔 외곽선 칸 0
 *   R3 ③ 라이너 Curve Radius = input[type=range](공용 슬라이더 .prop-slider) · Design 숨음 / Component 보임·눌림 · 바꾸면 곡선 path 바뀜
 *   R5 ⑤ 인용구 부호 색 = Component(Marks) · Fill 엔 없음 · Design 숨음 / Component 보임·눌림 · 바꾸면 부호 색 바뀜 */
const lnrStroke = (page) => page.evaluate(() => { const t = document.querySelector('#c8b svg.lnr-svg text'); return t ? (parseFloat(t.getAttribute('stroke-width')) || 0) : -1; });
const lnrPath = (page) => page.evaluate(() => document.querySelector('#c8b svg.lnr-svg path')?.getAttribute('d') || '');

test('R2 ② 라이너 — Design 에 Stroke 절(굵기 → 외곽선) · Component Curve 엔 외곽선 칸 0', async ({ page }) => {
  const errs = await scene(page, "addLinerBlock('arc-up')", 'liner-block', '#liner-controls-section');
  await rpTab(page, 'design');
  const S = '#panel-right .prop-section[data-sec="stroke"]';
  expect(await vis(page, S), '★Design 에 Stroke 절 보임(지금 isLiner = 빈 절)').toBe('vis');
  const w = page.locator(`${S} input[type="number"]`).first();
  await expect(w, '★Stroke 절 굵기 칸 보임').toBeVisible();
  expect(await lnrStroke(page), '[전제] 처음 외곽선 0').toBe(0);
  await w.fill('3'); await w.press('Enter');
  await expect.poll(() => lnrStroke(page), { message: '양성대조 — Stroke 굵기 3 = 곡선 글자 외곽선 3' }).toBe(3);
  expect(await page.evaluate(() => [...document.querySelectorAll('#liner-controls-section [id^="lnr-outline"], #liner-controls-section [title*="외곽선"]')].map((e) => e.id || e.title)), '★Component(Curve) 에 외곽선 칸 0').toEqual([]);
  expect(await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"] .prop-label')].map((l) => l.textContent.trim()).filter((t) => /outline|stroke/i.test(t))), '★Component 에 Outline/Stroke 이름 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 ③ 라이너 Curve Radius = 공용 슬라이더(input[type=range]) · Component 보임·눌림 · 바꾸면 곡선 바뀜', async ({ page }) => {
  const errs = await scene(page, "addLinerBlock('arc-up')", 'liner-block', '#liner-controls-section');
  await rpTab(page, 'design');
  const R = '#liner-controls-section input[type="range"][id*="radius"]';
  expect(await page.locator(R).count(), '★Radius 슬라이더 = input[type=range](지금 #lnr-radius = number)').toBe(1);
  expect(await page.locator(R).evaluate((e) => e.classList.contains('prop-slider')), '★공용 슬라이더 꼴(.prop-slider)').toBe(true);
  await showComp(page, R, { what: 'Curve Radius 슬라이더' });
  const d0 = await lnrPath(page);
  expect(d0, '[전제] 곡선 path').not.toBe('');
  await page.locator(R).evaluate((e) => { e.value = String(Math.min(+e.max || 400, 200)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => lnrPath(page), { message: '★Radius 바꾸면 곡선 path 바뀜' }).not.toBe(d0);
  await expect.poll(() => page.evaluate(() => JSON.parse(document.getElementById('c8b').dataset.liner || '{}').radius ?? null), { message: '★저장 키 = 옛 liner.radius(새 키 0)' }).toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R5 ⑤ 인용구 부호 색 = Component(Marks) · Fill 엔 없음 · 바꾸면 부호 색 바뀜', async ({ page }) => {
  const errs = await scene(page, 'addQuoteBlock()', 'quote-block', '#qt-markcol-hex');
  await rpTab(page, 'design');
  const where = await page.evaluate(() => { const n = document.getElementById('qt-markcol-hex'); const s = n.closest('.prop-section[data-sec]'); return { sec: s?.dataset.sec ?? null, inFill: !!n.closest('.prop-section[data-sec="fill"]'), marks: !!n.closest('#qt-marks-section') }; });
  expect(where, '★부호 색 = Component Marks 절(지금 Fill 슬롯)').toEqual({ sec: 'special', inFill: false, marks: true });
  await showComp(page, '#qt-markcol-hex', { what: '부호 색(Marks)' });
  const mark = () => page.evaluate(() => getComputedStyle(document.querySelector('#c8b .tb-qt-mark')).color);
  expect(await mark(), '[전제] 처음 부호 색 ≠ 바꿀 색').not.toBe('rgb(204, 34, 68)');
  await page.evaluate(() => { const n = document.getElementById('qt-markcol-hex'); n.value = '#cc2244'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); n.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  await expect.poll(mark, { message: '★부호 색 → 부호 computed' }).toBe('rgb(204, 34, 68)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ══ C8b ⑦(현빈 13540 «라이너 너비 핸들 줄이면 글자가 작아짐» · 694→430) · 지디 판정 ⓐ ══
 *   사람이 폭 «손잡이»를 좁히면(반지름 모드) = 반지름을 맞춰 줄이고 글자 크기는 그대로
 *   R7  손잡이 끌기 694→430: 글자 크기 값 그대로 · 그려진 글자 크기(svg font-size) 그대로 · 반지름 < 300 · 이력 한 칸 · ⌘Z 한 번 = 폭·반지름 둘 다
 *   R7b 패널 폭 칸 = 같은 길(pos 회신 · 사람 손) · 떠 있는(IAL) 라이너 = 범위 밖(손잡이 배선 아직)
 *   R7c 다시 넓혀도 반지름 저절로 안 커짐 · R7d 열기·그리기·저장·패널 열기 = 쓰기 0(옛 프로젝트 꼴 = 다시 저장 바이트 같음) · R7e 곡률 모드 = 손 0 */
const lnr = () => ({
  m: (page) => page.evaluate(() => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth;
    const t = b.querySelector('svg.lnr-svg text'), box = b.closest('.frame-block[data-text-frame="true"]') || b, cfg = JSON.parse(b.dataset.liner || '{}');
    return { h: Math.round(t.getBoundingClientRect().height / z * 10) / 10, fs: getComputedStyle(b.querySelector('.tb-liner')).fontSize, w: Math.round(box.getBoundingClientRect().width / z), r: cfg.radius ?? 0, cv: cfg.curvature ?? null, preset: cfg.preset }; }),
});
const L = lnr();
/* 반지름 모드 장면 — 폭 694 · 반지름 300(현빈 블럭 꼴) · 이력 비움 · 다시 골라 손잡이 */
/* ★자 고침(pos linerFitOnResize · 지디 ⓐ ①③ «글이 줄어들 때만 반지름 내림»): 기본 글(«곡선 텍스트»)은 430 에서도 안 줄어 고침이 아무 일 안 함 = 헛빨강
 *   → 현빈 13540 블럭 글 «곡선텍스트 반갑습니다.» · 28px(미러 .tb-liner = 글·크기 정본) · 아래 [전제] mustShrink 가 «옛 동작이면 430 에서 줄어듦»을 잼 */
/* ★나눔(Intel · 탑 261209): 현빈 블럭 글 하나(11자 · 28px · 반지름 300) = 곡선 가로 폭 ≈270 < 430 에 들어갈 폭 382 → 430 에서도 안 줄어 «아무것도 안 바뀜» 이 맞음 = R7h
 *   맞춤(반지름 내림)을 재는 R7·R7b·R7c = 같은 글 두 번(≈23자 · 호 길이 ≈560 → 반지름 300 호 가로 2R·sin(θ/2) ≈ 480 > 382 · 694 에선 646 안이라 제 크기) — mustShrink 전제 그대로 */
const HB_TEXT = '곡선텍스트 반갑습니다.', LNR_TEXT = `${HB_TEXT} ${HB_TEXT}`, LNR_FS = 28;
async function radiusScene(page, { radius = 300, width = 694, text = LNR_TEXT, fs = LNR_FS, cfgExtra = {} } = {}) {
  const errs = await scene(page, "addLinerBlock('arc-up')", 'liner-block', '#liner-controls-section');
  await page.evaluate(({ radius, width, text, fs, cfgExtra }) => { const b = document.getElementById('c8b'), box = b.closest('.frame-block[data-text-frame="true"]') || b;
    const mr = b.querySelector('.tb-liner'); if (mr && text) { mr.textContent = text; mr.removeAttribute('data-is-placeholder'); mr.style.fontSize = fs + 'px'; }
    box.style.width = width + 'px'; box.dataset.width = String(width);
    const cfg = { ...JSON.parse(b.dataset.liner || '{}'), ...cfgExtra }; if (radius) cfg.radius = radius; window.applyLiner(b, cfg);
    /* ★자 고침(pos run 3): 흐름 글 파란 상자 손잡이 = 관리자만(overlay-handles.js boxOk = animGifVisible · t13E-10 현빈) → c8b-13550-check B2 와 같이 관리자 켬 뒤 다시 고름 */
    window.__admin?._forceState?.({ ok: true, isAdmin: true });   // boxOk = animGifVisible(true, __admin.state()) → isAdmin === true
    window.deselectAll(); window.selectBlock('c8b');
    window.showHandlesFor?.(b);   // ★자 고침(pos run 4): 손잡이는 showHandlesFor(overlay-handles.js:5320) 가 세운다 — selectBlock 길엔 안 불림(history _restoreSelection 도 따로 부름)
    window.clearHistory?.(); }, { radius, width, text, fs, cfgExtra });
  await page.locator(LNR_W_HANDLE).first().waitFor({ state: 'visible' });
  return errs;
}
/* [전제 · 양성대조] 이 장면이 고침을 잴 수 있나 — 지금 폭에서 글자 = 제 크기(28 · 안 줄어 있음) 그리고 곡선 글 가로 폭이 toW 에 안 들어감(옛 동작 = applyLiner 반지름 모드 맞춤 effFont × (W − 2a)/(maxX − minX) 로 줄임 · liner-transform.js «radiusMode || isCircle» 줄 · a = 글자 0.85 + 외곽선/2)
 *   못 재는 장면(글이 이미 들어감)이면 여기서 빨강 — 조용한 초록 0 */
async function mustShrink(page, toW) {
  const v = await page.evaluate(({ toW, fs }) => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, t = b.querySelector('svg.lnr-svg text');
    const ext = t.getBoundingClientRect().width / z, cfg = JSON.parse(b.dataset.liner || '{}'), a = fs * 0.85 + (cfg.strokeWidth || 0) / 2;
    return { eff: parseFloat(t.getAttribute('font-size')), ext: Math.round(ext), fit: Math.round(toW - 2 * a) }; }, { toW, fs: LNR_FS });
  expect(v.eff, `[전제] 지금 폭에선 글자 제 크기 ${LNR_FS}(이미 줄어 있으면 못 잼)`).toBeGreaterThanOrEqual(LNR_FS - 0.5);
  expect(v.ext, `[전제·양성대조] 곡선 글 가로 폭 ${v.ext} > ${toW} 에 들어갈 폭 ${v.fit} = 옛 동작이면 글이 줄어듦`).toBeGreaterThan(v.fit);
}
/* ★자 고침(pos Intel: se 모서리 손잡이 없음 · 30초 멈춤) — 흐름 글 상자 손잡이 = overlay-handles.js showTextBoxResizeHandles(.tfo-overlay-handle.tbx · data-tbx-dir) · 폭 = 오른 변 «e» */
const LNR_W_HANDLE = '[data-tbx-dir="e"]';
/* 진짜 손잡이 끌기 — 오른 변(e) 손잡이를 가로로만 (목표 폭 − 지금 폭) × 배율 */
async function dragWidth(page, toW) {
  const { x, y, d } = await page.evaluate((toW) => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, box = b.closest('.frame-block[data-text-frame="true"]') || b;
    const h = document.querySelector('[data-tbx-dir="e"]').getBoundingClientRect(); return { x: h.left + h.width / 2, y: h.top + h.height / 2, d: (toW - box.getBoundingClientRect().width / z) * z }; }, toW);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + d, y, { steps: 8 }); await page.mouse.up();
}
const tipPos = (page) => page.evaluate(() => window.getHistoryTip().pos);

test('R7 ⑦ 라이너(반지름 모드) 폭 손잡이 694→430 = 글자 크기·그려진 글자 크기 그대로 · 반지름 줄어듦 · 이력 한 칸 · ⌘Z 한 번 = 폭·반지름', async ({ page }) => {
  const errs = await radiusScene(page);
  await mustShrink(page, 430);   // ★자 고침: 이 장면이 «줄어듦»을 재는지(현빈 글 두 번 · 28px)
  const m0 = await L.m(page), p0 = await tipPos(page), f0 = await svgFs(page);   // f0 = 그려진 글자 크기(svg text font-size = effFont)
  expect([m0.w, m0.r], '[전제] 폭 694 · 반지름 300').toEqual([694, 300]);
  await dragWidth(page, 430);
  await expect.poll(() => L.m(page).then((v) => Math.abs(v.w - 430) <= 3), { message: '[전제] 손잡이로 폭 ≈430' }).toBe(true);
  const m1 = await L.m(page);
  expect(m1.fs, '★글자 크기 값 그대로').toBe(m0.fs);
  expect([f0, await svgFs(page)], `★그려진 글자 크기 그대로(svg text font-size = effFont · ${LNR_FS})`).toEqual([LNR_FS, LNR_FS]);   // ★자 고침(pos dac275f25 뒤 · 탑): 옛 «보이는 높이 ±1px» = 반지름이 줄면 호가 더 휘어 상자 높이가 커짐(138→178 · 글자는 그대로) → 줄임 여부를 그려진 크기로 바로 잼
  expect(m1.r, '★반지름 맞춰 줄어듦(지디 ⓐ)').toBeLessThan(300);
  expect((await tipPos(page)) - p0, '★끌기 한 번 = 이력 한 칸(폭·반지름 같이)').toBe(1);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
  await expect.poll(() => L.m(page).then((v) => ({ w: Math.abs(v.w - 694) <= 2, r: v.r })), { message: '★⌘Z 한 번 = 폭 694 · 반지름 300 둘 다' }).toEqual({ w: true, r: 300 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R7c ⑦ 좁힌 뒤 다시 넓혀도 반지름 저절로 안 커짐', async ({ page }) => {
  const errs = await radiusScene(page);
  await mustShrink(page, 430);   // ★자 고침: 이 장면이 «줄어듦»을 재는지(현빈 글 두 번 · 28px)
  await dragWidth(page, 430);
  await expect.poll(() => L.m(page).then((v) => Math.abs(v.w - 430) <= 3)).toBe(true);
  const r1 = (await L.m(page)).r;
  expect(r1, '[전제] 좁히면 반지름 줄어듦').toBeLessThan(300);
  await dragWidth(page, 694);
  await expect.poll(() => L.m(page).then((v) => Math.abs(v.w - 694) <= 3), { message: '[전제] 다시 694' }).toBe(true);
  expect((await L.m(page)).r, '★넓혀도 반지름 그대로(저절로 안 커짐)').toBe(r1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R7d ⑦ 옛 프로젝트 꼴(반지름 300 · 폭 694) 열기·그리기·패널 열기·저장 = 쓰기 0(다시 저장 바이트 같음 · 반지름 그대로)', async ({ page }) => {
  await radiusScene(page);
  const canv = () => page.evaluate(() => { window.deselectAll?.(); window.flushCurrentPage?.(); return JSON.parse(window.serializeProject()).pages.map((p) => p.canvas).join('\n'); });
  const s0 = await canv(), full = await page.evaluate(() => window.serializeProject());
  const errs = await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(JSON.parse(d)), full);
  await page.locator('#c8b').waitFor({ state: 'attached' });
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('c8b'); });   // 패널 열기
  await page.locator('#liner-controls-section').waitFor({ state: 'attached' });
  expect((await L.m(page)).r, '★열어도 반지름 그대로 300').toBe(300);
  expect(await canv(), '★열기·그리기·패널 열기 뒤 다시 저장 = 바이트 같음(쓰기 0)').toBe(s0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R7e ⑦ 곡률 모드(반지름 0) 폭 손잡이 좁힘 = 라이너 값 손 0(반지름 안 생김 · 곡률 그대로)', async ({ page }) => {
  const errs = await radiusScene(page, { radius: 0 });
  const m0 = await L.m(page), cfg0 = await page.evaluate(() => document.getElementById('c8b').dataset.liner);
  expect(m0.r, '[전제] 곡률 모드(반지름 0)').toBe(0);
  await dragWidth(page, 430);
  await expect.poll(() => L.m(page).then((v) => Math.abs(v.w - 430) <= 3), { message: '[전제] 폭 ≈430' }).toBe(true);
  expect(await page.evaluate(() => document.getElementById('c8b').dataset.liner), '★곡률 모드 = data-liner 손 0').toBe(cfg0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* R7b 패널 폭 칸 = 사람 손 · 손잡이와 같은 길(pos 회신 · 탑): 반지름 맞춤 · 글자 그대로 · 이력 한 칸 · ⌘Z 한 번 = 폭·반지름 · 떠 있는(IAL) 라이너 = 범위 밖(pos 손잡이 배선 아직) */
test('R7b ⑦ 라이너(반지름 모드) 패널 폭 칸 694→430 = 손잡이와 같음(글자·그려진 글자 크기 그대로 · 반지름 줄어듦 · 이력 한 칸 · ⌘Z 한 번 = 폭·반지름)', async ({ page }) => {
  const errs = await radiusScene(page);
  await mustShrink(page, 430);   // ★자 고침: 이 장면이 «줄어듦»을 재는지(현빈 글 두 번 · 28px)
  await rpTab(page, 'design');
  const W = page.locator('#txt-width-number');
  await expect(W, '[전제] 폭 칸').toBeVisible();
  const m0 = await L.m(page), p0 = await tipPos(page), f0 = await svgFs(page);   // f0 = 그려진 글자 크기(svg text font-size = effFont)
  expect([m0.w, m0.r], '[전제] 폭 694 · 반지름 300').toEqual([694, 300]);
  await W.fill('430'); await W.press('Enter');
  await expect.poll(() => L.m(page).then((v) => Math.abs(v.w - 430) <= 3), { message: '[전제] 패널로 폭 ≈430' }).toBe(true);
  const m1 = await L.m(page);
  expect(m1.fs, '★글자 크기 값 그대로').toBe(m0.fs);
  expect([f0, await svgFs(page)], `★그려진 글자 크기 그대로(svg text font-size = effFont · ${LNR_FS})`).toEqual([LNR_FS, LNR_FS]);   // ★자 고침(pos dac275f25 뒤 · 탑): 옛 «보이는 높이 ±1px» = 반지름 줄면 호가 더 휘어 상자 높이 커짐 → 그려진 크기로 잼
  expect(m1.r, '★반지름 맞춰 줄어듦(지디 ⓐ · 패널 = 사람 손)').toBeLessThan(300);
  expect((await tipPos(page)) - p0, '★폭 확정 한 번 = 이력 한 칸(폭·반지름 같이)').toBe(1);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
  await expect.poll(() => L.m(page).then((v) => ({ w: Math.abs(v.w - 694) <= 2, r: v.r })), { message: '★⌘Z 한 번 = 폭 694 · 반지름 300 둘 다' }).toEqual({ w: true, r: 300 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ══ R7h ⑦ 현빈 블럭 그대로(사본의 사본 실측 · 탑): arc-up · 곡률 100 · 반지름 300 · 자간 0 · 28px · «곡선텍스트 반갑습니다.» · 폭 694
 *   430 에서도 글이 들어감 → 맞는 동작 = 아무것도 안 바뀜(글자 28 · 보이는 높이 ±1 · 반지름 300 그대로) · 폭 바꿈 = 이력 한 칸 · ⌘Z 한 번 = 폭 · 손잡이 · 패널 칸 둘 다 */
const hbScene = (page) => radiusScene(page, { text: HB_TEXT, cfgExtra: { preset: 'arc-up', curvature: 100, letterSpacing: 0 } });
async function mustFit(page, toW) {   // [전제] 현빈 블럭은 toW 에 들어감(못 들어가면 이 시험은 R7 쪽)
  const v = await page.evaluate(({ toW, fs }) => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, t = b.querySelector('svg.lnr-svg text');
    const cfg = JSON.parse(b.dataset.liner || '{}'), a = fs * 0.85 + (cfg.strokeWidth || 0) / 2;
    return { eff: parseFloat(t.getAttribute('font-size')), ext: Math.round(t.getBoundingClientRect().width / z), fit: Math.round(toW - 2 * a), cfg: { p: cfg.preset, cv: cfg.curvature, r: cfg.radius, ls: cfg.letterSpacing ?? 0 } }; }, { toW, fs: LNR_FS });
  expect(v.cfg, '[전제] 현빈 블럭 값').toEqual({ p: 'arc-up', cv: 100, r: 300, ls: 0 });
  expect(v.eff, '[전제] 글자 28').toBeGreaterThanOrEqual(LNR_FS - 0.5);
  expect(v.ext, `[전제] 곡선 글 가로 폭 ${v.ext} ≤ ${toW} 에 들어갈 폭 ${v.fit}(현빈 블럭 = 안 줄어듦)`).toBeLessThanOrEqual(v.fit);
}
const svgFs = (page) => page.evaluate(() => parseFloat(document.querySelector('#c8b svg.lnr-svg text').getAttribute('font-size')));
for (const [how, resize] of [['손잡이', (page) => dragWidth(page, 430)], ['패널 폭 칸', async (page) => { await rpTab(page, 'design'); const W = page.locator('#txt-width-number'); await W.fill('430'); await W.press('Enter'); }]]) {
  test(`R7h ⑦ 현빈 블럭 그대로 — ${how} 694→430 = 글자 28·보이는 높이·반지름 300 그대로 · 이력 한 칸 · ⌘Z 한 번 = 폭`, async ({ page }) => {
    const errs = await hbScene(page);
    await mustFit(page, 430);
    const m0 = await L.m(page), f0 = await svgFs(page), p0 = await tipPos(page);
    expect([m0.w, m0.r], '[전제] 폭 694 · 반지름 300').toEqual([694, 300]);
    await resize(page);
    await expect.poll(() => L.m(page).then((v) => Math.abs(v.w - 430) <= 3), { message: `[전제] ${how}로 폭 ≈430` }).toBe(true);
    const m1 = await L.m(page);
    expect(m1.fs, '★글자 크기 값 그대로(28)').toBe(m0.fs);
    expect(await svgFs(page), '★그려진 글자 크기 그대로(줄임 0)').toBe(f0);
    expect(Math.abs(m1.h - m0.h), `★보이는 글 높이 ±1px(${m0.h} → ${m1.h})`).toBeLessThanOrEqual(1);
    expect(m1.r, '★반지름 그대로 300(들어가니 맞춤 0)').toBe(300);
    expect((await tipPos(page)) - p0, '★폭 바꿈 = 이력 한 칸').toBe(1);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
    await expect.poll(() => L.m(page).then((v) => ({ w: Math.abs(v.w - 694) <= 2, r: v.r })), { message: '★⌘Z 한 번 = 폭 694 · 반지름 300' }).toEqual({ w: true, r: 300 });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
