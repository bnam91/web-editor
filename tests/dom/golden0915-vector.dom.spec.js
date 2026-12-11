/* golden0915-vector — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 69 vector
 *   ★정답 = ctgt/69.tsv(e154bf24) Component 줄 1 그대로 · ★지금 앱엔 빨강이 맞다(시험 먼저 · 앱 손 0)
 *   ★지디 판정 ③(07:0x): 꽉 찬 단추 = 끝 슬롯(아이콘 있으면) · 없으면 절 머리 «…» 더보기 메뉴 항목(headMenu · Flatten columns 법) · 넓은 단추 0 → 단언 박음.
 *     패스 편집 아이콘 = NEW-ICON-ASK 덧 거리(LANE-IMPL-s0fill §6) → 둘 중 어느 꼴이든 받고 «넓은 단추 0 · 이름 Edit path» 는 늘 잰다. */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul } = require('./_golden0915-s0fill.js');

const S = expect.soft;
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 10 20 20" width="40" height="40"><path d="M10 10H30V30H10Z" fill="#ff0000"/></svg>';

test('G69-a 펜 벡터 — Content «Edit path» = 끝 슬롯 또는 절 머리 «…» 메뉴 항목 · 넓은 단추 0', async ({ page }) => {
  await openPanel(page, { make: `window.addVectorFromSvgText(${JSON.stringify(SVG)}, 'T')`, pick: '.vector-block', show: 'showVectorProperties' });
  S(await compOrder(page), '★ctgt 69 · Component 탭 절 = Content 하나').toEqual(['content']);
  S(await hangul(page), '★보이는 줄 라벨·단추 한글 0').toEqual([]);
  S(await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="content"] .prop-btn-full, #panel-right .prop-section[data-sec="content"] .prop-action-btn')].map((b) => b.id || b.className)),
    '★69:2 Content 넓은 단추 0(P2 · 지디 ③)').toEqual([]);
  const e = (await facts(page, ['vb-pen-edit']))['vb-pen-edit'];
  if (e.has && e.endSlot) {   // (가) 아이콘 있음 = 끝 슬롯
    S([e.sec, e.label, e.name, e.text], '★69:2 (가) 끝 슬롯 · Path 줄 · 이름 «Edit path» · 글 0').toEqual(['content', 'Path', 'Edit path', '']);
    S(e.svg, '★69:2 (가) 끝 슬롯 그림').toBe(true);
  } else {                     // (나) 아이콘 없음 = Content 머리 «…» 더보기 메뉴 항목
    const more = page.locator('#panel-right .prop-section[data-sec="content"] > .prop-sec-head [aria-haspopup]');
    S(await more.count(), '★69:2 (나) Content 머리 «…» 더보기 단추(headMenu)').toBe(1);
    if (await more.count() === 1) {
      await more.click();
      S(await page.evaluate(() => [...document.querySelectorAll('[role="menu"] [role="menuitem"], [role="menuitem"]')].map((m) => (m.getAttribute('aria-label') || m.textContent).trim())),
        '★69:2 (나) 메뉴 항목 «Edit path»').toContain('Edit path');
    }
  }
});
