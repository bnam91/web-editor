/* c8b-132.dom.spec.js — 실앱 점검 132 되돌림(바탕 8070fcf7e 빨강 기대) · ⛔앱 손 0 · srv 안 돎(DOM 문 밖)
 *   T1 ⑧ⓑ 아이콘텍스트 · T2 ⑪ⓐ 말풍선(지디 판정: 몸 + 글자 정렬 사슬 같이) · T3 ⑦ 라이너 — 부모보다 좁은 흐름 블럭: Position 정렬 r·c·l = 블럭 상자가 부모 안쪽 오른·가운데·왼(±1px) · IAL 끔 · ⌘Z 한 번 = 앞 꼴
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
/* 부모(.section-inner) 안쪽 기준 블럭 상자 왼·오 틈(레이아웃 px) · IAL · 글 칸 text-align */
const box = (page) => page.evaluate(() => {
  const b = document.getElementById('c8b'), sec = b.closest('.section-block'), inner = b.closest('.section-inner') || sec, z = sec.getBoundingClientRect().width / sec.offsetWidth;
  const ir = inner.getBoundingClientRect(), cs = getComputedStyle(inner), cl = ir.left + (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) * z, cr = ir.right - (parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth)) * z;
  const r = b.getBoundingClientRect(), t = b.querySelector('[contenteditable], .tb-bubble, .itb-text, .tb-body');
  return { fl: Math.round((r.left - cl) / z * 10) / 10, fr: Math.round((cr - r.right) / z * 10) / 10, w: Math.round(r.width / z), ov: !!b.closest('[data-overlay-block="true"]') || b.dataset.overlayBlock === 'true', ta: t ? getComputedStyle(t).textAlign : null };
});
const atSide = (g, k) => (k === 'l' ? Math.abs(g.fl) <= 1 : k === 'r' ? Math.abs(g.fr) <= 1 : Math.abs(g.fl - g.fr) <= 2);
const TA = { l: ['left', 'start'], c: ['center'], r: ['right', 'end'] };
const flowBtn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();

async function alignCase(page, name, { width = 300, chain = false } = {}) {
  await enter(page, '#txt-width-number', width);
  await expect.poll(() => box(page).then((g) => Math.abs(g.w - width) <= 2), { message: `[전제] ${name} 폭 ${width}(부모보다 좁음)` }).toBe(true);
  expect((await box(page)).fl + (await box(page)).fr, `[전제] ${name} 옮길 틈 있음`).toBeGreaterThan(20);
  await page.evaluate(() => window.clearHistory?.());
  for (const k of ['r', 'c', 'l']) {
    const g0 = await box(page);
    await expect(flowBtn(page, k), `[전제] ${name} 흐름 정렬 ${k} 산 단추`).toBeEnabled();
    await flowBtn(page, k).click();
    await expect.poll(async () => { const g = await box(page); return { ov: g.ov, at: atSide(g, k), ...(chain ? { ta: TA[k].includes(g.ta) } : {}), fl: g.fl, fr: g.fr }; },
      { message: `★${name} ${k} = 블럭 상자 부모 안쪽 ${k}(±1px)${chain ? ' + 글자 정렬 같이' : ''} · IAL 끔` }).toEqual(expect.objectContaining({ ov: false, at: true, ...(chain ? { ta: true } : {}) }));
    const g1 = await box(page);
    if (g1.fl === g0.fl && g1.ta === g0.ta) continue;   // 이미 그 자리·그 정렬 = 이력 없음
    await cmdZ(page);
    await expect.poll(async () => { const g = await box(page); return { ov: g.ov, fl: g.fl, ta: g.ta }; }, { message: `★${name} ${k} ⌘Z 한 번 = 자리${chain ? '·글자 정렬' : ''} 둘 다 앞 꼴` }).toEqual({ ov: false, fl: g0.fl, ta: g0.ta });
  }
}

test('T1 132 ⑧ⓑ 아이콘텍스트 좁힘 — 정렬 r·c·l = 블럭 상자 옮김 · IAL 끔 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page, 'addIconTextBlock()', 'icon-text-block', '#txt-width-number');
  await alignCase(page, '아이콘텍스트');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 132 ⑪ⓐ 말풍선 몸 좁힘 — 정렬 r·c·l = 몸 옮김 + 글자 정렬 같이 · ⌘Z 한 번 = 둘 다 · IAL 끔', async ({ page }) => {
  const errs = await scene(page, "addSpeechBubbleBlock('left')", 'speech-bubble-block', '#txt-width-number');
  await alignCase(page, '말풍선', { chain: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3 132 ⑦ 라이너 좁힘 — 정렬 l·c·r = 라이너 몸 옮김 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page, "addLinerBlock('arc-up')", 'liner-block', '#txt-width-number');
  await alignCase(page, '라이너');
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
