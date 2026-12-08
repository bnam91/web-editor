/* fx-add-plus-332.dom.spec.js — 332 EFFECTS-ADD-CONSISTENT-01(탑 판정 261201 · 바뀐 판정)
 *   Effects 더하기 = 한 꼴: 머리 ＋ 단추(prop-fx-add-btn) → 종류 메뉴(명부 FX_REGISTRY) → 고른 순간 그것만 붙음
 *   (현빈 2026-10-06 «＋ 누르면 바로 적용되는 게 아니라» = effects-registry.js:4 지킴 · 글 계열 B 꼴로 A 18 을 맞춤)
 *   F1 에셋·도형(A) — 머리 ＋ 단추 · 옛 select «효과 추가…» 없음 · ＋ 만 누르면 아무것도 안 붙음(메뉴만 열림)
 *   F2 메뉴 «그림자» = 명부 shadow.add 를 그대로 부른 것과 같은 키·같은 꼴(저장 키 무변) · ⌘Z 한 번 = 붙이기 전
 *   F3 붙일 효과 없는 머리(줌·그래프·cert · fxAddOffHTML) = 막힌 ＋ 단추(까닭 title) · select 없음
 *   F4 글(B) 그대로 — 이웃 지킴
 * 빨강 기대: 바닥 c0f50032e = F1·F2·F3 빨강(select 꼴) · F4 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, sel) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, sel }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)(make);
    const b = [...sec.querySelectorAll(sel)].pop(); b.id = 'fx332B';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, sel });
  return errs;
}
const look = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); const d = { ...b.dataset }; delete d.id; return { d, style: b.getAttribute('style') || '' }; }, id);
const fxSec = (page) => page.locator('#panel-right .prop-section[data-sec="effects"]');
const openFx = async (page) => { const t = fxSec(page).locator(':scope > .prop-sec-head [data-fold-for]'); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };

for (const [name, make, sel] of [['asset', "window.addAssetBlock('standard')", '.asset-block'], ['shape-rectangle', "window.addShapeBlock('rectangle')", '.shape-block']]) {
  test(`332 F1 ${name} — 머리 ＋ 단추 · select 없음 · ＋ 만으론 안 붙음`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    /* ★기대 바뀜(C7 ④ · 현빈 13108 E1 · 8910 effects_v1.5 · comp2 63889aeca): 머리 [+]·메뉴 걷음 → 펼친 몸 맨 위 고르개 #P-fx-add(같은 붙이기 배선) · «펼치기만으론 안 붙음» 뜻(현빈 10-06) 그대로 */
    await expect(fxSec(page).locator('.prop-sec-head select, .prop-sec-head button.prop-fx-add-btn'), '★머리 고르개·＋ 0').toHaveCount(0);
    const before = await look(page, 'fx332B');
    await openFx(page);
    const first = await fxSec(page).evaluate((s) => s.querySelector(':scope > .prop-sec-body select[id$="-fx-add"]')?.id || null);   // 도형 = 이미 걸린 카드(가림 등)가 몸에 있을 수 있음 → «첫 칸» 대신 «몸 안 고르개»
    expect(first, '★펼친 몸 안 고르개').toMatch(/-fx-add$/);
    await expect(fxSec(page).locator(`#${first}`), '★고르개 보임').toBeVisible();
    expect(await look(page, 'fx332B'), '★펼치기만으론 아무것도 안 붙음(현빈 10-06)').toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`332 F2 ${name} — 메뉴 «그림자» = 명부 shadow.add 와 같은 키 · ⌘Z 한 번`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    const before = await look(page, 'fx332B');
    /* 같은 꼴 쌍둥이 블럭에 명부 문을 그대로 — 옛 select 가 부르던 길(addKey → t.add) */
    const twin = await page.evaluate(async ({ make, sel }) => {
      const sec = document.querySelector('#canvas .section-block'); await (0, eval)(make);
      const t = [...sec.querySelectorAll(sel)].pop(); t.id = 'fx332T';
      window.fxTypesFor(t).find((x) => x.key === 'shadow').add(t);
      const d = { ...t.dataset }; delete d.id; const out = { d, style: t.getAttribute('style') || '' }; t.remove(); return out;
    }, { make, sel });
    await page.evaluate(() => { window.deselectAll(); window.selectBlock('fx332B'); });
    await openFx(page);   // ★기대 바뀜(C7 ④ · 현빈 13108 E1 · 8910 effects_v1.5 · comp2 63889aeca): 머리 [+]·메뉴 걷음 → 펼친 몸 맨 위 고르개 #P-fx-add(같은 붙이기 배선)
    await fxSec(page).locator('select[id$="-fx-add"]').selectOption('shadow');
    expect(await look(page, 'fx332B'), '★저장 키·꼴 = 명부 add 그대로').toEqual(twin);
    await page.evaluate(() => window.undo());
    expect(await look(page, 'fx332B'), '★⌘Z 한 번 = 붙이기 전').toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

for (const [name, make, sel] of [['zoom', 'window.addZoomBlock()', '.zoom-block'], ['graph', 'window.addGraphBlock()', '.graph-block'], ['cert', 'window.addCertBlock()', '.cert-block']]) {
  test(`332 F3 ${name} — 붙일 효과 없음 = 막힌 ＋ 단추 · select 없음`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    await expect(fxSec(page).locator('.prop-sec-head select'), '★옛 «효과 추가…» select 없음').toHaveCount(0);
    const plus = fxSec(page).locator('.prop-sec-head button.prop-fx-add-btn');
    await expect(plus, '★막힌 ＋').toHaveCount(1);
    await expect(plus).toBeDisabled();
    expect(await plus.getAttribute('title'), '★까닭 title').toBeTruthy();
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('332 F4 글 — 머리 ＋ → 메뉴(B 꼴 그대로)', async ({ page }) => {
  const errs = await scene(page, "window.addTextBlock('body')", '.text-block');
  await expect(fxSec(page).locator('.prop-sec-head button.prop-fx-add-btn, .prop-sec-head select'), '★머리 ＋·고르개 0').toHaveCount(0);   // ★기대 바뀜(C7 ④ · 현빈 13108 E1 · 8910 effects_v1.5 · comp2 63889aeca): 머리 [+]·메뉴 걷음 → 펼친 몸 맨 위 고르개 #P-fx-add(같은 붙이기 배선)
  await expect(fxSec(page).locator('#txt-fx-add'), '★몸 고르개 #txt-fx-add').toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
