/* c8b-132.dom.spec.js — 실앱 점검 132 되돌림(바탕 8070fcf7e 빨강 기대) · ⛔앱 손 0 · srv 안 돎(DOM 문 밖)
 *   T1 ⑧ⓑ 아이콘텍스트(안 내용 .itb-icon∪.itb-text · 블럭 안쪽 기준) · T2 ⑪ⓐ 말풍선(몸 .tb-bubble · 블럭 안쪽 기준 · 지디 판정: 몸 + 글자 정렬 사슬 같이) · T3 ⑦ 라이너(폭 300 · 글 프레임 · 부모 안쪽 기준) — Position 정렬 r·c·l = 그 쪽(±1px) · IAL 끔 · ⌘Z 한 번 = 앞 꼴
 *   T4 ⑨ⓑ Stroke 끔 = 굵기 칸 0 + Enter → 선 없음 · 칸 0 그대로(0.5 로 안 돌아감) · ⌘Z 한 번 = 2 (글 04 · 인용구 12)
 *   T5 ⑨ⓐ 글 메뉴 Tags 길(addLabelGroupBlock() · index.html fp-text-dropdown) 새 태그 묶음 = 첫 패널에서 Stroke 절 펼침
 * 기다림 = 값·요소 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, cls, ready) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'c8b';
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock('c8b');
  }, { make, cls });
  await page.locator(ready).first().waitFor({ state: 'attached' });
  return errs;
}
const cmdZ = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };
const enter = async (page, sel, v) => { const n = page.locator(sel).first(); await n.fill(String(v)); await n.press('Enter'); };
/* ★잴 요소 고침(pos 53cbbcdda 뒤 · 탑): 무엇이 움직이고 무엇에 견주나(mode)
 *   itb    = 블럭은 한 칸 줄에서 꽉 폭(stretch) → 움직이는 것 = 안 내용(.itb-icon ∪ .itb-text) · 기준 = 블럭 안쪽 상자
 *   bubble = 블럭 100% 폭 → 움직이는 것 = 몸 .tb-bubble · 기준 = 블럭 안쪽 상자
 *   liner  = 라이너는 글 프레임과 같이 움직임 → 글 프레임(없으면 블럭) · 기준 = 그 부모 안쪽 상자 */
const box = (page, mode) => page.evaluate((mode) => {
  const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth;
  const inBox = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { l: r.left + (parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth)) * z, r: r.right - (parseFloat(c.paddingRight) + parseFloat(c.borderRightWidth)) * z }; };
  let mv, ref;
  if (mode === 'itb') { const parts = [...b.querySelectorAll('.itb-icon, .itb-text')].map((e) => e.getBoundingClientRect()).filter((r) => r.width); mv = parts.length ? { left: Math.min(...parts.map((r) => r.left)), right: Math.max(...parts.map((r) => r.right)) } : null; ref = inBox(b); }
  else if (mode === 'bubble') { mv = b.querySelector('.tb-bubble')?.getBoundingClientRect() || null; ref = inBox(b); }
  else { const f = b.closest('.frame-block[data-text-frame="true"]') || b; mv = f.getBoundingClientRect(); ref = inBox(f.parentElement); }
  const t = b.querySelector('[contenteditable], .tb-bubble, .itb-text, .tb-body');
  return { fl: mv ? Math.round((mv.left - ref.l) / z * 10) / 10 : null, fr: mv ? Math.round((ref.r - mv.right) / z * 10) / 10 : null, w: mv ? Math.round((mv.right - mv.left) / z) : null,
    ov: !!b.closest('[data-overlay-block="true"]') || b.dataset.overlayBlock === 'true', ta: t ? getComputedStyle(t).textAlign : null };
}, mode);
const atSide = (g, k) => (k === 'l' ? Math.abs(g.fl) <= 1 : k === 'r' ? Math.abs(g.fr) <= 1 : Math.abs(g.fl - g.fr) <= 2);
const TA = { l: ['left', 'start'], c: ['center'], r: ['right', 'end'] };
const flowBtn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();

async function alignCase(page, name, { mode, width = null, chain = false } = {}) {
  const bx = () => box(page, mode);
  if (width) { await enter(page, '#txt-width-number', width); await expect.poll(() => bx().then((g) => Math.abs(g.w - width) <= 2), { message: `[전제] ${name} 폭 ${width}(부모보다 좁음)` }).toBe(true); }
  const gs = await bx();
  expect(gs.fl, `[전제] ${name} 잴 요소 있음(${mode})`).not.toBe(null);
  /* ★자 고침(pos run 3): itb 글 칸 = 처음 flex:1 로 블럭을 채워 틈 0 → 첫 정렬 누름 뒤(flex 0 1 auto)에 틈을 잼 · 나머지는 처음에 */
  if (mode !== 'itb') expect(gs.fl + gs.fr, `[전제] ${name} 옮길 틈 있음(${mode})`).toBeGreaterThan(20);
  await page.evaluate(() => window.clearHistory?.());
  for (const k of ['r', 'c', 'l']) {
    const g0 = await bx();
    await expect(flowBtn(page, k), `[전제] ${name} 흐름 정렬 ${k} 산 단추`).toBeEnabled();
    await flowBtn(page, k).click();
    await expect.poll(async () => { const g = await bx(); return { ov: g.ov, at: atSide(g, k), ...(chain ? { ta: TA[k].includes(g.ta) } : {}), fl: g.fl, fr: g.fr }; },
      { message: `★${name} ${k} = 블럭 상자 부모 안쪽 ${k}(±1px)${chain ? ' + 글자 정렬 같이' : ''} · IAL 끔` }).toEqual(expect.objectContaining({ ov: false, at: true, ...(chain ? { ta: true } : {}) }));
    const g1 = await bx();
    if (k === 'r') expect(g1.fl + g1.fr, `[전제] ${name} 첫 누름 뒤 옮길 틈 있음(${mode} · 없으면 어느 쪽이든 «그 자리» 헛초록)`).toBeGreaterThan(20);
    if (g1.fl === g0.fl && g1.ta === g0.ta) continue;   // 이미 그 자리·그 정렬 = 이력 없음
    await cmdZ(page);
    await expect.poll(async () => { const g = await bx(); return { ov: g.ov, fl: g.fl, ta: g.ta }; }, { message: `★${name} ${k} ⌘Z 한 번 = 자리${chain ? '·글자 정렬' : ''} 둘 다 앞 꼴` }).toEqual({ ov: false, fl: g0.fl, ta: g0.ta });
  }
}

test('T1 132 ⑧ⓑ 아이콘텍스트 — 정렬 r·c·l = 안 내용(아이콘+글) 옮김(블럭 안쪽 기준) · IAL 끔 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page, 'addIconTextBlock()', 'icon-text-block', '#txt-width-number');
  await alignCase(page, '아이콘텍스트', { mode: 'itb' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 132 ⑪ⓐ 말풍선 — 정렬 r·c·l = 몸 .tb-bubble 옮김(블럭 안쪽 기준) + 글자 정렬 같이 · ⌘Z 한 번 = 둘 다 · IAL 끔', async ({ page }) => {
  const errs = await scene(page, "addSpeechBubbleBlock('left')", 'speech-bubble-block', '#txt-width-number');
  await alignCase(page, '말풍선', { mode: 'bubble', chain: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3 132 ⑦ 라이너 좁힘 — 정렬 l·c·r = 라이너 몸 옮김 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page, "addLinerBlock('arc-up')", 'liner-block', '#txt-width-number');
  await alignCase(page, '라이너', { mode: 'liner', width: 300 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── T4 ⑨ⓑ 굵기 0 = 끔 ── */
const stroked = (page) => page.evaluate(() => [document.getElementById('c8b'), ...document.querySelectorAll('#c8b *')].some((e) => { const c = getComputedStyle(e); return (parseFloat(c.webkitTextStrokeWidth) || 0) > 0 || /url\(/.test(c.filter || ''); }));
const openFold = async (page, sec) => { const t = page.locator(`#panel-right .prop-section[data-sec="${sec}"] > .prop-sec-head [data-fold-for]`).first(); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };
for (const [name, make, cls, p] of [['글 04', "addTextBlock('body')", 'text-block', 'txt'], ['인용구 12', 'addQuoteBlock()', 'quote-block', 'qt']]) {
  test(`T4 132 ⑨ⓑ ${name} Stroke 2 → 0 + Enter = 선 없음 · 칸 0 그대로 · ⌘Z 한 번 = 2`, async ({ page }) => {
    const errs = await scene(page, make, cls, `#${p}-stroke-w-number`);
    await openFold(page, 'stroke');
    const W = `#${p}-stroke-w-number`;
    await expect(page.locator(W), '[전제] 굵기 칸 보임').toBeVisible();
    await enter(page, W, 2);
    await expect.poll(() => stroked(page), { message: '[전제] 굵기 2 = 선 그려짐' }).toBe(true);
    await enter(page, W, 0);
    await expect.poll(() => stroked(page), { message: '★0 + Enter = 선 없음(끔)' }).toBe(false);
    await expect(page.locator(W), '★칸 0 그대로(0.5 로 안 돌아감 · 하한 0)').toHaveValue('0');
    await cmdZ(page);
    await expect.poll(() => stroked(page), { message: '★⌘Z 한 번 = 선 2 다시' }).toBe(true);
    await expect.poll(() => page.locator(W).inputValue(), { message: '★⌘Z 한 번 = 칸 2' }).toBe('2');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── T5 ⑨ⓐ 글 메뉴 Tags 새 태그 묶음 = Stroke 절 첫 패널 펼침 ── */
test('T5 132 ⑨ⓐ 글 메뉴 Tags(addLabelGroupBlock()) 새 태그 묶음 — 첫 패널에서 Stroke 절 펼침', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    window.addLabelGroupBlock();   // index.html:672 글 메뉴 «Tags» onclick 과 같은 부름
  });
  await page.locator('#c8s .label-group-block').first().waitFor({ state: 'attached' });
  /* 메뉴 길이 그 블럭을 고르고 패널을 그렸으면 그대로 · 아니면 첫 고름(새 블럭 첫 패널) */
  await page.evaluate(() => { const b = document.querySelector('#c8s .label-group-block'); b.id = b.id || 'c8b'; if (!document.getElementById('lg-gap-number')) { window.deselectAll(); window.selectBlock(b.id); } });
  await page.locator('#lg-gap-number').waitFor({ state: 'attached' });
  const st = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="stroke"]'); if (!s) return null; const f = s.querySelector(':scope > .prop-sec-head [data-fold-for]'), body = s.querySelector(':scope > .prop-sec-body');
    return { fold: f ? f.getAttribute('aria-expanded') : 'none', body: !!body && !body.hidden && body.getClientRects().length > 0 }; });
  expect(st, '★Stroke 절 있음').not.toBe(null);
  expect(st, '★새 태그 묶음 첫 패널 = Stroke 절 펼침(접기 단추 있으면 열림 · 몸 보임)').toEqual({ fold: expect.stringMatching(/^(true|none)$/), body: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── T1v ⑧ⓑ 현빈 itb = 세로 쌓기(data-itb-dir="v" · flex column) + .itb-icon 인라인 align-self:center(섹션 Layout 정렬이 남긴 꼴) — pos 93f24ce37 applyIconTextAlign ──
 *   Position r·c·l → 아이콘·글 상자 둘 다 블럭 안쪽 오른·가운데·왼(±1px) · 글자 정렬 따라감 · IAL 끔 · ⌘Z 한 번 = 앞 꼴(아이콘 align-self center 도)
 *   [지킴] 인라인 align-self 없던 자식(.itb-text)은 끝까지 없음(새 바이트 0) */
test('T1v 132 ⑧ⓑ 아이콘텍스트 세로 쌓기 + 아이콘 align-self:center — 정렬 r·c·l = 아이콘·글 같이 · 글자 정렬 · ⌘Z 한 번(align-self 도)', async ({ page }) => {
  const errs = await scene(page, 'addIconTextBlock()', 'icon-text-block', '#txt-width-number');
  await page.evaluate(() => { const b = document.getElementById('c8b');
    window.setIconTextDirection(b, 'vertical');   // 패널 «방향» 단추와 같은 한 곳(block-factory.js)
    b.querySelector(':scope > .itb-icon').style.alignSelf = 'center';   // 현빈 블럭 꼴
    window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.(); });
  await page.locator('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]').first().waitFor({ state: 'attached' });
  const g = () => page.evaluate(() => {
    const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth;
    const r = b.getBoundingClientRect(), c = getComputedStyle(b), L = r.left + (parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth)) * z, R = r.right - (parseFloat(c.paddingRight) + parseFloat(c.borderRightWidth)) * z;
    const side = (e) => { const q = e.getBoundingClientRect(); return { fl: Math.round((q.left - L) / z * 10) / 10, fr: Math.round((R - q.right) / z * 10) / 10 }; };
    const ic = b.querySelector(':scope > .itb-icon'), tx = b.querySelector(':scope > .itb-text');
    return { dir: b.dataset.itbDir ?? null, icon: side(ic), text: side(tx), ta: getComputedStyle(tx).textAlign, iconAS: ic.style.alignSelf, textAS: tx.style.alignSelf,
      ov: !!b.closest('[data-overlay-block="true"]') || b.dataset.overlayBlock === 'true' };
  });
  /* ★자 고침(pos Intel: 첫 그림이 덜 멈춘 채 «앞»을 읽어 글 상자 x 99→95 · ⌘Z 10px 헛빨강) — 두 틀 연달아 같은 값이 될 때까지 기다린 뒤 읽음(c7b-ial-undo settled 꼴 · 고정 sleep 0) */
  const settled = async () => { let prev = null; await expect.poll(async () => { const s = JSON.stringify(await g()); const same = prev === s; prev = s; return same; }, { intervals: [50, 50, 100, 100, 200] }).toBe(true); return JSON.parse(prev); };
  /* 흔들림 굳힘(지디 · 탑 261220 · f3 TRIAGE e7104 T1v · ⌘Z 뒤 글 x 4px) — 앞 꼴을 재기 전 웹 글꼴 다 실림(document.fonts) 기다림: 짐 아래 글꼴이 늦게 실리면 «앞» 값이 대체 글꼴 폭 */
  await expect.poll(() => page.evaluate(async () => { await document.fonts.ready; return document.fonts.status; }), { message: '[전제] 글꼴 다 실림' }).toBe('loaded');
  const g0 = await settled();
  expect([g0.dir, g0.iconAS, g0.textAS], '[전제] 세로 쌓기 · 아이콘 인라인 align-self center · 글 인라인 align-self 없음').toEqual(['v', 'center', '']);
  const on = (s, k) => (k === 'l' ? Math.abs(s.fl) <= 1 : k === 'r' ? Math.abs(s.fr) <= 1 : Math.abs(s.fl - s.fr) <= 2);
  let first = true;
  for (const k of ['r', 'c', 'l']) {
    const a = await settled();   // ★자 고침: 누르기 «앞» = 멈춘 값
    await expect(flowBtn(page, k), `[전제] 정렬 ${k} 산 단추`).toBeEnabled();
    await flowBtn(page, k).click();
    await expect.poll(async () => { const s = await g(); return { ov: s.ov, icon: on(s.icon, k), text: on(s.text, k), ta: TA[k].includes(s.ta), textAS: s.textAS, icon_: s.icon, text_: s.text }; },
      { message: `★${k} = 아이콘·글 상자 블럭 안쪽 ${k}(±1) · 글자 정렬 ${k} · IAL 끔 · 글 align-self 새 바이트 0` }).toEqual(expect.objectContaining({ ov: false, icon: true, text: true, ta: true, textAS: '' }));
    const b1 = await g();
    if (first) { expect(Math.min(b1.icon.fl + b1.icon.fr, b1.text.fl + b1.text.fr), '[전제] 첫 누름 뒤 아이콘·글 옮길 틈 > 20(없으면 헛초록)').toBeGreaterThan(20); first = false; }
    if (JSON.stringify(b1) === JSON.stringify(a)) continue;   // 이미 그 꼴 = 이력 없음
    await cmdZ(page);
    await expect.poll(async () => { const s = await g(); return { icon: s.icon.fl, text: s.text.fl, ta: s.ta, iconAS: s.iconAS, textAS: s.textAS, ov: s.ov }; },
      { message: `★${k} ⌘Z 한 번 = 앞 꼴(아이콘 align-self ${a.iconAS} 포함)` }).toEqual({ icon: a.icon.fl, text: a.text.fl, ta: a.ta, iconAS: a.iconAS, textAS: a.textAS, ov: false });
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── pos 5b8469271 ① 라이너 Typography 정렬 ⌘Z(applyLiner 가 이력 앞) · ③ 산 Fill 눈 title = aria-label ── */
const lnrX = (page) => page.evaluate(() => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, t = b.querySelector('svg.lnr-svg text'), br = b.getBoundingClientRect(), tr = t.getBoundingClientRect();
  return Math.round(((tr.left + tr.right) / 2 - br.left) / z * 10) / 10; });
for (const dir of ['right', 'left']) {
  test(`L1 라이너 Typography 정렬 ${dir} → ⌘Z 한 번 = 곡선 글 제자리(±1) · 이력 칸 되돌림(pos 5b8469271 ①)`, async ({ page }) => {
    const errs = await scene(page, "addLinerBlock('arc-up')", 'liner-block', '#txt-align-group');
    await page.evaluate(() => window.clearHistory?.());
    const btn = page.locator(`#txt-align-group [data-align="${dir}"]`).first();
    await expect(btn, `[전제] Typography 정렬 ${dir} 단추`).toBeVisible();
    const x0 = await lnrX(page), p0 = await page.evaluate(() => window.getHistoryTip().pos);
    await btn.click();
    await expect.poll(async () => Math.abs((await lnrX(page)) - x0), { message: `[전제] ${dir} = 곡선 글 옮김(> 5px)` }).toBeGreaterThan(5);
    await cmdZ(page);
    await expect.poll(async () => Math.abs((await lnrX(page)) - x0), { message: `★⌘Z 한 번 = 곡선 글 제자리(±1 · 앞 ${x0})` }).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => window.getHistoryTip().pos), '★이력 칸 되돌림(누르기 전 자리)').toBe(p0);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ★갈음(지디 261209 · 눈 title 규약 · 접근성): 산 눈 = title 없음(title = 막힌 까닭만 · fill-std D1 꼴) · aria-label = 상태 «숨기기»(보일 때) / «보이기»(숨겼을 때) · 누르면 뒤집힘 — 옛 E1 «title = aria-label» 걷음 */
for (const [name, make, cls, eyeId, ready] of [['글 body', "addTextBlock('body')", 'text-block', 'txt-fill-eye', '#txt-fill-eye'], ['인용구', 'addQuoteBlock()', 'quote-block', 'qt-fill-eye', '#qt-fill-eye'], ['도형 사각형', "addShapeBlock('rectangle')", 'shape-block', 'shape-fill-eye', '#shape-fill-eye']]) {
  test(`E1 ${name} 산 Fill 눈 — title 없음 · aria-label 숨기기 ↔ 보이기(지디 261209 · 눈 title 규약 · 접근성)`, async ({ page }) => {
    const errs = await scene(page, make, cls, ready);
    const eye = () => page.evaluate((id) => { const e = document.getElementById(id); const b = document.getElementById('c8b');
      return { title: e.getAttribute('title') ?? '', aria: e.getAttribute('aria-label'), dis: e.getAttribute('aria-disabled'), hidden: b.getAttribute('data-fill-hidden') }; }, eyeId);
    const e0 = await eye();
    expect(e0.dis, `[전제] ${name} 눈 = 산 단추(막힘 아님)`).not.toBe('true');
    expect([e0.hidden, e0.aria, e0.title], `★처음(보임) = aria-label «숨기기» · title 없음(지디 261209)`).toEqual([null, 'Hide', '']);   /* ★기대 바뀜(S1 덧 · 지디 XREVIEW-QA-S1): 눈 aria 영어 Hide/Show */
    await page.locator(`#${eyeId}`).click();
    await expect.poll(eye, { message: `★누름(숨김) = aria-label «보이기» · title 없음` }).toEqual(expect.objectContaining({ hidden: '1', aria: 'Show', title: '' }));
    await page.locator(`#${eyeId}`).click();
    await expect.poll(eye, { message: `★다시(보임) = aria-label «숨기기» · title 없음` }).toEqual(expect.objectContaining({ hidden: null, aria: 'Hide', title: '' }));
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
