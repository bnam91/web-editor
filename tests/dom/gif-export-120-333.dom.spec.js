/* gif-export-120-333.dom.spec.js — 120 RP-EXPORT-GIF-FULLWIDTH-01 + 333 GIF-SECTION-CONSISTENT-01(지디 판정 ⓐ 261201 · 탑)
 *   GIF = Export 절 안 전폭 단추(FigCraft export_panel.rs wide_button · 에셋·그리드·슬라이드 «애니메이션 GIF 만들기» 꼴) · 글 계열 Special «GIF» 절(머리 ＋)도 이 꼴로
 *   절 순서 정본 v1.2 = … Effects → [Special] → Templates → Export(GIF 단추 포함)
 *   X1 글 계열 — #txt-anim-section = Export 절 · 안에 button.prop-anim-btn#open-anim-btn(전폭 · 글 «애니메이션 GIF 만들기») · 제목 «GIF» 절 0 · Export = 맨 끝 절
 *   X2 흐름 — 어드민이면 누름 = 같은 창(#anim-gif-modal · 에셋 단추와 같은 창) · 블럭 키 무변(저장 키 0 바뀜)
 *   (Export 형식 목록 = js/io/export-formats.js · prop-section/prop-page 고르개 — 이 일 diff 손 0 · 옛 표 «프레임 3» 정정: 프레임 패널엔 Export 절 없음)
 * 빨강 기대: 바닥 afe14db23 = X1 빨강(Special «GIF» 머리 ＋) · X2 빨강(단추 꼴). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* 현빈 12765 Q2 — GIF 단추 = 표준 GIF 절 몸(첫 접힘) · 누르기 전 사람 길대로 절 머리 접기 단추(＋)를 누름(펼쳐 있으면 그대로) */
const openGif = async (page) => { await page.waitForSelector('#open-anim-btn', { state: 'attached' }); const t = page.locator('#panel-right .prop-section[data-sec="gif"] > .prop-sec-head [data-fold-for]'); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'gx';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, cls });
  await page.locator('#panel-right .prop-section[data-sec]:visible').first().waitFor();   // ★기대 바뀜(차례 5 · pos ad894f04b·f41843736) — DOM 첫 절 = Design 에서 숨은 kind 띠/content 절 → «보이는 절 하나 이상»을 기다림(하나도 없으면 시간 넘김 = 결함)
  return errs;
}
const look = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
  const s = document.getElementById('txt-anim-section'), b = document.getElementById('open-anim-btn');
  return { sec: s?.dataset.sec ?? null, btnTag: b?.tagName ?? null, btnCls: b?.className ?? '', btnText: (b?.textContent || '').trim(), inSec: !!(s && b && s.contains(b)),
    gifTitled: secs.filter((x) => (x.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent || '').trim() === 'GIF').length,
    last: secs[secs.length - 1]?.dataset.sec ?? null,
    /* 120 FULLWIDTH 지킴(탑 261202 · 지디 실측 꼴): 안 칸 폭 = 절 폭 − 왼 패딩 − 오른 패딩(= space-2 + --ui-opt-col-w 엔드슬롯 칸) · 같은 판에서 잰 값끼리 */
    btnW: b ? b.getBoundingClientRect().width : null,
    bsec: b?.closest('.prop-section[data-sec]')?.dataset.sec ?? null,
    /* 표준(카탈로그 sections/section-gif@main.json) 이 그렇게 정함 — 절 GIF · 행 rid create-gif(mol-sbtn · 라벨 없음 = 여섯 칸 전폭 · 일곱째 = 끝 칸 자리) · 깃발 켬 판(.prop-std .look) 안 칸 = 줄 폭 − 끝 칸 − 칸 틈 · 끔 판은 옛 자 그대로 */
    colW: ((lk) => (lk ? (() => { const c = getComputedStyle(lk), t = c.gridTemplateColumns.split(' ').map(parseFloat); return lk.getBoundingClientRect().width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - t[t.length - 1] - parseFloat(c.columnGap); })() : null))(b?.closest('.prop-std .look')) ?? ((x) => (x ? (() => { const c = getComputedStyle(x); return x.getBoundingClientRect().width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth); })() : null))(b?.closest('.prop-section[data-sec]')) };
});

for (const [name, make] of [['h1', "addTextBlock('h1')"], ['body', "addTextBlock('body')"], ['label', "addTextBlock('label')"], ['bullet', "addTextBlock('bullet')"], ['blank', 'addBlankTextBlock()'], ['bubble', "addSpeechBubbleBlock('left')"], ['liner', "addLinerBlock('arc-up')"]]) {
  test(`120·333 X1 ${name} — GIF = GIF 절 전폭 단추(12765 Q2 · 옛 Export) · 제목 GIF 절 하나`, async ({ page }) => {
    const errs = await scene(page, make, 'text-block');
    await openGif(page);   // ★기대 바뀜(12765 Q2) — 전폭은 펼친 몸에서 잰다
    const r = await look(page);
    expect(r.btnTag, '[전제] GIF 단추 있음').toBe('BUTTON');
    expect(r, '★Export 절 · 전폭 단추(prop-anim-btn) · 글 · 제목 GIF 절 0 · 맨 끝 = export').toEqual(expect.objectContaining({ sec: 'gif', inSec: true, gifTitled: 1, btnText: '애니메이션 GIF 만들기' }));   // ★기대 바뀜(현빈 12765 Q2 · 시안 gif_v1.3) — Export 절 → 표준 GIF 절(제목 GIF 하나) · «맨 끝» 단언 걷음(GIF 뒤 = Templates · 차례는 gif-sec-12765 G1)
    expect(r.btnCls).toMatch(/\bprop-anim-btn\b/);
    console.log('GIFW', name, r.btnW, r.colW);
    expect(Math.abs(r.btnW - r.colW), `★전폭(120 지킴): 단추 ${r.btnW} = 절 안 칸 ${r.colW} (±1)`).toBeLessThanOrEqual(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* X1b 에셋·그리드·슬라이드 — 같은 단추 · 같은 «전폭» 지킴(120 줄 FULLWIDTH · 탑 261202) */
for (const [name, make, cls] of [['asset', "addAssetBlock('standard')", 'asset-block'], ['grid', 'addGridBlock()', 'grid-block'], ['slide', 'addSlideBlock()', 'slide-block']]) {
  test(`120 X1b ${name} — GIF 단추 = GIF 절 안 칸 전폭(12765 Q2 · 옛 Export)`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    await openGif(page);   // ★기대 바뀜(12765 Q2) — 전폭은 펼친 몸에서 잰다
    const r = await look(page);
    expect(r.bsec, '[전제] 단추가 GIF 절 안(★기대 바뀜 12765 Q2 · 옛 Export)').toBe('gif');
    console.log('GIFW', name, r.btnW, r.colW);
    expect(Math.abs(r.btnW - r.colW), `★전폭(120 지킴): 단추 ${r.btnW} = 절 안 칸 ${r.colW} (±1)`).toBeLessThanOrEqual(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('120·333 X2 흐름 — 어드민 누름 = 같은 창(#anim-gif-modal) · 블럭 키 무변 · 에셋 단추와 같은 창', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('h1')", 'text-block');
  await page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.ANIM_GIF_ENABLED = true; window.selectBlock('gx'); });
  await openGif(page);   // ★기대 바뀜(12765 Q2) — 접힌 GIF 절을 머리 접기 단추로 펼친 뒤(옛: 보일 때까지 기다림)
  const before = await page.evaluate(() => JSON.stringify({ ...document.getElementById('gx').dataset }));
  expect(await page.evaluate(() => document.getElementById('open-anim-btn').className), '★전폭 단추 꼴').toMatch(/\bprop-anim-btn\b/);
  await page.locator('#open-anim-btn').click();
  await expect(page.locator('#anim-gif-modal'), '★GIF 창').toBeVisible();
  await page.evaluate(() => { document.getElementById('anim-gif-modal').style.display = 'none'; });
  expect(await page.evaluate(() => JSON.stringify({ ...document.getElementById('gx').dataset })), '★키 무변').toBe(before);
  /* 에셋 단추 = 같은 창 */
  await page.evaluate(async () => { window.addAssetBlock('standard'); const a = [...document.querySelectorAll('#canvas .asset-block')].pop(); a.id = 'gxA'; window.selectBlock('gxA'); });
  await openGif(page);   // ★기대 바뀜(12765 Q2) — 접힌 GIF 절을 머리 접기 단추로 펼친 뒤(옛: 보일 때까지 기다림)
  await page.locator('#open-anim-btn').click();
  await expect(page.locator('#anim-gif-modal'), '[대조] 에셋 단추 = 같은 창').toBeVisible();
  expect(errs, errs.join(' | ')).toEqual([]);
});
