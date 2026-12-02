/* gif-export-120-333.dom.spec.js — 120 RP-EXPORT-GIF-FULLWIDTH-01 + 333 GIF-SECTION-CONSISTENT-01(지디 판정 ⓐ 261201 · 탑)
 *   GIF = Export 절 안 전폭 단추(FigCraft export_panel.rs wide_button · 에셋·그리드·슬라이드 «애니메이션 GIF 만들기» 꼴) · 글 계열 Special «GIF» 절(머리 ＋)도 이 꼴로
 *   절 순서 정본 v1.2 = … Effects → [Special] → Templates → Export(GIF 단추 포함)
 *   X1 글 계열 — #txt-anim-section = Export 절 · 안에 button.prop-anim-btn#open-anim-btn(전폭 · 글 «애니메이션 GIF 만들기») · 제목 «GIF» 절 0 · Export = 맨 끝 절
 *   X2 흐름 — 어드민이면 누름 = 같은 창(#anim-gif-modal · 에셋 단추와 같은 창) · 블럭 키 무변(저장 키 0 바뀜)
 *   (Export 형식 목록 = js/io/export-formats.js · prop-section/prop-page 고르개 — 이 일 diff 손 0 · 옛 표 «프레임 3» 정정: 프레임 패널엔 Export 절 없음)
 * 빨강 기대: 바닥 afe14db23 = X1 빨강(Special «GIF» 머리 ＋) · X2 빨강(단추 꼴). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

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
  await page.waitForSelector('#panel-right .prop-section[data-sec]');
  return errs;
}
const look = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
  const s = document.getElementById('txt-anim-section'), b = document.getElementById('open-anim-btn');
  return { sec: s?.dataset.sec ?? null, btnTag: b?.tagName ?? null, btnCls: b?.className ?? '', btnText: (b?.textContent || '').trim(), inSec: !!(s && b && s.contains(b)),
    gifTitled: secs.filter((x) => (x.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent || '').trim() === 'GIF').length,
    last: secs[secs.length - 1]?.dataset.sec ?? null };
});

for (const [name, make] of [['h1', "addTextBlock('h1')"], ['body', "addTextBlock('body')"], ['label', "addTextBlock('label')"], ['bullet', "addTextBlock('bullet')"], ['blank', 'addBlankTextBlock()'], ['bubble', "addSpeechBubbleBlock('left')"], ['liner', "addLinerBlock('arc-up')"]]) {
  test(`120·333 X1 ${name} — GIF = Export 절 전폭 단추 · 제목 GIF 절 0 · Export 맨 끝`, async ({ page }) => {
    const errs = await scene(page, make, 'text-block');
    const r = await look(page);
    expect(r.btnTag, '[전제] GIF 단추 있음').toBe('BUTTON');
    expect(r, '★Export 절 · 전폭 단추(prop-anim-btn) · 글 · 제목 GIF 절 0 · 맨 끝 = export').toEqual(expect.objectContaining({ sec: 'export', inSec: true, gifTitled: 0, last: 'export', btnText: '애니메이션 GIF 만들기' }));
    expect(r.btnCls).toMatch(/\bprop-anim-btn\b/);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('120·333 X2 흐름 — 어드민 누름 = 같은 창(#anim-gif-modal) · 블럭 키 무변 · 에셋 단추와 같은 창', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('h1')", 'text-block');
  await page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.ANIM_GIF_ENABLED = true; window.selectBlock('gx'); });
  await page.waitForSelector('#open-anim-btn');
  const before = await page.evaluate(() => JSON.stringify({ ...document.getElementById('gx').dataset }));
  expect(await page.evaluate(() => document.getElementById('open-anim-btn').className), '★전폭 단추 꼴').toMatch(/\bprop-anim-btn\b/);
  await page.locator('#open-anim-btn').click();
  await expect(page.locator('#anim-gif-modal'), '★GIF 창').toBeVisible();
  await page.evaluate(() => { document.getElementById('anim-gif-modal').style.display = 'none'; });
  expect(await page.evaluate(() => JSON.stringify({ ...document.getElementById('gx').dataset })), '★키 무변').toBe(before);
  /* 에셋 단추 = 같은 창 */
  await page.evaluate(async () => { window.addAssetBlock('standard'); const a = [...document.querySelectorAll('#canvas .asset-block')].pop(); a.id = 'gxA'; window.selectBlock('gxA'); });
  await page.waitForSelector('#open-anim-btn');
  await page.locator('#open-anim-btn').click();
  await expect(page.locator('#anim-gif-modal'), '[대조] 에셋 단추 = 같은 창').toBeVisible();
  expect(errs, errs.join(' | ')).toEqual([]);
});
