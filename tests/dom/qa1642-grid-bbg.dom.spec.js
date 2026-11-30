/* qa1642-grid-bbg — 현빈 직접 QA 16:42(판 9bfc8c903) ㉓㉔ 그리드 «블럭 배경» 켜기 뒤 조절 줄.
 *   ㉓ 켜면 투명도·모서리 반경이 «같은 줄» — 표준 Appearance 한 줄(Opacity | Corner radius · FigCraft Appearance 꼴) · 옛 투명도 슬라이더 줄 걷음
 *   ㉔ 그 조절은 prop-cell-card 펼친 카드 안(텍스트 Effects 카드 꼴 — 머리 누르면 접힘/펼침)
 * ★id 바뀜 · 저장 무변(탑 261126 OK): 투명도 칸 grd-bbg-op-num → grd-bbg-opacity(표준 Appearance ${prefix}-opacity) · 옛 grd-bbg-op-num/op-slider 를 잡는 자리 = git grep 0(아래 G23 «없음» 단언만)
 * ⛔저장 키 무변 — 투명도 = dataset.blockBgOpacity · 모서리 = dataset.blockBgRadius 그대로.
 * 양성대조: prop-grid.js _grdBlockBgSectionHtml 을 옛 꼴(sliderRowHTML 투명도 + 카드 없음)로 되돌리면 G23·G24 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addGridBlock(); const g = [...document.querySelectorAll('#canvas .grid-block')].pop();
    window.updateGridBlock(g.id, { blockBg: { on: true, color: '#ff0000' } }); window.showGridProperties(g);
    return g.id;
  });
  await expect(page.locator('#grd-bbg-fill-remove')).toBeAttached();   // ★기대 바뀜(rpqa A5 · 지디 261128 g3#4 — 켬/끔 = Fill 머리 ＋/− · 옛 «켜기» 체크 걷음 · 키 blockBgOn 그대로)
  return { errs, id };
}

test('G23 블럭 배경 켬 — 투명도·모서리 반경 = 한 줄(표준 Appearance) · 옛 투명도 슬라이더 0 · 칸 → 저장 키 그대로', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate(() => {
    const op = document.getElementById('grd-bbg-opacity'), rad = document.getElementById('grd-bbg-radius-num');
    const row = (e) => e?.closest('.prop-row');
    return { op: !!op, rad: !!rad, same: !!op && row(op) === row(rad), part: !!op?.closest('#grd-bbg-section [data-part="appearance"]'),
      oldSlider: !!document.getElementById('grd-bbg-op-slider') };
  });
  expect(r, '★투명도·모서리 반경 같은 줄 · 표준 Appearance 안 · 옛 슬라이더 걷음').toEqual({ op: true, rad: true, same: true, part: true, oldSlider: false });
  await page.fill('#grd-bbg-opacity', '40'); await page.press('#grd-bbg-opacity', 'Enter');
  await expect.poll(() => page.evaluate((i) => document.getElementById(i).dataset.blockBgOpacity, id), '★저장 키 blockBgOpacity 그대로').toBe('40');
  await page.fill('#grd-bbg-radius-num', '12'); await page.press('#grd-bbg-radius-num', 'Enter');
  await expect.poll(() => page.evaluate((i) => document.getElementById(i).dataset.blockBgRadius, id)).toBe('12');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G24 그 조절 = 블럭 배경 안 prop-cell-card 펼친 카드(Effects 카드 꼴) · 머리 누르면 접힘 → 다시 펼침', async ({ page }) => {
  const { errs } = await scene(page);
  const card = page.locator('#grd-bbg-section .prop-cell-card');
  await expect(card, '★카드 하나').toHaveCount(1);
  await expect(card, '★처음 = 펼친 카드').toHaveClass(/expanded/);
  expect(await page.evaluate(() => !!document.getElementById('grd-bbg-opacity')?.closest('#grd-bbg-section .prop-cell-card .prop-cell-card-body')), '★투명도·모서리 줄이 카드 몸 안').toBe(true);
  await page.click('#grd-bbg-section .prop-cell-card-header');
  await expect(page.locator('#grd-bbg-section .prop-cell-card-body'), '★머리 누름 = 접힘').toBeHidden();
  await page.click('#grd-bbg-section .prop-cell-card-header');
  await expect(page.locator('#grd-bbg-opacity'), '★다시 누름 = 펼침').toBeVisible();
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 263(미카사 15판 되돌림 · 탑 261126) — ⑲(Appearance 칸마다 제 줄) 뒤 카드 안이 두 줄(Opacity / Corner radius)로 갈렸다 ⇒ 한 줄에 둘(FigCraft Appearance «Opacity | Corner radius»)
 * [곁] Fill 색 줄 알파(blockBgColor 의 알파)와 카드 Opacity(blockBgOpacity)는 다른 키·다른 뜻 ⇒ 카드 머리 «Background» 로 가름(배경 상자 전체의 불투명도) · 저장 키 무변 */
test('G263 카드 안 Opacity·Corner radius = 같은 행(top 같음) · 카드 머리 = Background', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await page.evaluate(() => {
    /* 레이아웃 px(offset*) 로 잰다 — 화면 px 는 줌 배율을 탄다(dom-screen-px-census Z3) */
    const t = (id) => { let y = 0; for (let e = document.getElementById(id); e; e = e.offsetParent) y += e.offsetTop; return y; };
    const cut = (id) => document.getElementById(id).offsetWidth < 24;
    return { top: [t('grd-bbg-opacity'), t('grd-bbg-radius-num')], narrow: [cut('grd-bbg-opacity'), cut('grd-bbg-radius-num')],
      title: document.querySelector('#grd-bbg-card .prop-cell-card-title')?.textContent.trim() };
  });
  expect(r.top[0], `★두 칸 같은 행 ${JSON.stringify(r.top)}`).toBe(r.top[1]);
  expect(r.narrow, '★숫자 칸이 24px 아래로 좁아지지 않는다').toEqual([false, false]);
  expect(r.title, '★카드 머리 = Background(Fill 알파와 가름)').toBe('Background');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 263b(미카사 16판 · 탑 261127) — 카드 안 Appearance 줄 끝 «Individual corners» 단추가 카드 오른쪽 끝 밖으로 삐짐(실앱 19 넘침)
 * 까닭 = 끝 단추 줄 공용 규칙(.prop-section[data-sec] .prop-row:has(> .prop-chain-btn:last-child) → 끝 옵션 칼럼만큼 오른쪽으로 늘림)이 카드 안에도 먹음 · 카드는 그 칼럼 밖에 섬
 * 레이아웃 px(offset*)로 잰다 — 화면 px 는 줌 배율을 탄다(dom-screen-px-census Z3) */
test('G263b 카드 안 Individual corners 단추 오른쪽 끝 ≤ 카드 안쪽 오른쪽 끝', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await page.evaluate(() => {
    const x = (e) => { let v = 0; for (; e; e = e.offsetParent) v += e.offsetLeft; return v; };
    const btn = document.getElementById('grd-bbg-corners'), card = document.getElementById('grd-bbg-card');
    return { btnRight: x(btn) + btn.offsetWidth, cardInnerRight: x(card) + card.clientLeft + card.clientWidth };
  });
  expect(r.btnRight, `★단추가 카드 안 ${JSON.stringify(r)}`).toBeLessThanOrEqual(r.cardInnerRight);
  expect(errs, errs.join(' | ')).toEqual([]);
});
