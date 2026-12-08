/* rpqa-shared-s12.dom.spec.js — 0.9.14 우측패널 검수 공용 S12(탑 asks.md · 공용 갈래)
 *   S12-A g1 typo#11 Effects 세 꼴 → 한 꼴: 태그·아이콘글·말풍선도 글과 같은 표준 «효과 추가»(머리 ＋ → 종류 메뉴 → 카드 · fx 명부)
 *         그 셋이 고를 수 있는 종류 = 그림자 하나(옛 Shadow 절과 같은 뜻 · 저장 키 data-shadow-* 그대로 · 새 효과를 늘리지 않음)
 *   [지킴] 옛 그림자(data-shadow-enabled) 있는 말풍선 = 그림자 카드가 바로 섬(옛 문서 그대로 읽힘)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s12.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const KINDS = {
  label: "window.addTextBlock('label'); b = [...sec.querySelectorAll('.text-block')].filter((t) => t.querySelector('.tb-label')).pop();",
  icontext: "window.addIconTextBlock(); b = [...sec.querySelectorAll('.icon-text-block')].pop();",
  bubble: "window.addSpeechBubbleBlock('left'); b = [...sec.querySelectorAll('.speech-bubble-block')].pop();",
};
async function open(page, kind, pre = '') {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, pre }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    const b = (new Function('sec', `let b; ${add} return b;`))(sec);
    if (!b) throw new Error('블럭 없음');
    if (pre) (new Function('b', pre))(b);
    window.deselectAll?.(); b.classList.add('selected'); window.showTextProperties(b); window.__b = b;
  }, { add: KINDS[kind], pre });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec="effects"]'), null, { timeout: 5000 });
  return errs;
}

for (const kind of Object.keys(KINDS)) {
  test(`S12-A ${kind} Effects = 표준 효과 추가(＋ → 그림자)`, async ({ page }) => {
    const errs = await open(page, kind);
    const r = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="effects"]');
      return { id: s.id || s.querySelector('[id$="-fx-section"]')?.id || '', add: !!document.getElementById('txt-fx-add'), old: !!document.getElementById('txt-shadow-on'),
        menu: [...(document.getElementById('txt-fx-add')?.options || [])].map((o) => o.value).filter(Boolean) }; });   /* ★기대 바뀜(C7 ④ · 현빈 13108 E1 · 8910 effects_v1.5 · comp2 63889aeca): 머리 [+]·메뉴 걷음 → 펼친 몸 맨 위 고르개 #P-fx-add(같은 붙이기 배선) */
    console.log('S12-A', kind, JSON.stringify(r));
    expect(r.add, '효과 추가 고르개(몸)').toBe(true);
    expect(r.old, '옛 Shadow 토글').toBe(false);
    expect(r.menu, '고를 수 있는 종류').toEqual(['shadow']);
    await require('./_fx-add.js').addFx(page, 'txt', 'shadow');
    await page.waitForFunction(() => !!document.getElementById('txt-fxsh-card'), null, { timeout: 3000 });
    const on = await page.evaluate(() => { const b = window.__b; const ce = b.querySelector('[contenteditable]') || b.querySelector('.tb-label,.itb-text');
      return ce?.dataset.shadowEnabled; });
    expect(on, '그림자 켜짐(data-shadow-enabled)').toBe('true');
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('S12-A [지킴] 옛 그림자 있는 말풍선 = 카드 바로', async ({ page }) => {
  const errs = await open(page, 'bubble', "const ce = b.querySelector('[contenteditable]'); Object.assign(ce.dataset, { shadowEnabled: 'true', shadowX: '3', shadowY: '3', shadowBlur: '5', shadowColor: '#000000', shadowAlpha: '50' });");
  expect(await page.evaluate(() => !!document.getElementById('txt-fxsh-card') || !!document.getElementById('txt-shadow-on')?.checked)).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
