/* rpqa-g4-misc.dom.spec.js — 0.9.14 우측패널 검수 g4 갈래 misc(태양 · 260 FILL-01 · 267 SIZE-01 · 270 MISC-03)
 *   #4  banner Fill — 절 몸에 «라벨 없는 맨 단추 줄» 0(체크 배경 단추 = 이미지 줄과 같은 «라벨 + 단추» 줄) · 늘 보이는 슬라이더 0 · 점선 0
 *   #34 banner02 텍스트 X·Y·Text W 흐린 값(빈 칸 + placeholder) → title 첫머리가 흐린 까닭(g3#7 «Fill — » 꼴)
 *   #40 price·review 카드 — Padding 절(표준 패딩 칸 · 기존 키 dataset.padding) · Selection Colors 이름 한글(강조·글자·보조 · id·키 무변)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-g4-misc.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* 새 섹션에 블럭 하나 넣고 그 패널을 연다(rpqa-g3-0913 꼴) */
async function open(page, add, cls, openFn) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, openFn }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); await (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window[openFn](b); window.clearHistory?.();   // 이력 바닥 = 지금(infocard-a11 scene 꼴)
  }, { add, cls, openFn });
  return errs;
}

test('#4 banner Fill 맨 단추 줄 0 · 슬라이더 0 · 점선 0', async ({ page }) => {
  const errs = await open(page, 'window.addBannerBlock()', 'frame-block', 'showFrameProperties');
  const r = await page.evaluate(() => {
    const s = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
    const vis = (e) => !!e.offsetParent;
    const bare = [...s.querySelectorAll('button')].filter((b) => vis(b) && !b.closest('.prop-sec-head, .ui-fill, .prop-color-field, #ss-fill-color-chips'))   /* ① f1 켬(27fbc486b · 대성 261210): 48 banner = 탭 줄 범위 안 → 표준 S0-4 VAR 칩 줄(#ss-fill-color-chips · 28 프레임과 같은 부품) = 맨 단추 줄 아님 */
      .filter((b) => !b.closest('.prop-row')?.querySelector(':scope > .prop-label')).map((b) => b.id || b.textContent.trim());
    const sliders = [...s.querySelectorAll('input[type="range"]')].filter(vis).map((e) => e.id);
    const dashed = [...s.querySelectorAll('*')].filter((e) => vis(e) && ['Top', 'Bottom'].some((k) => getComputedStyle(e)['border' + k + 'Style'] === 'dashed')).map((e) => e.className);
    return { checker: !!document.getElementById('ss-bg-img-empty')?.offsetParent, bare, sliders, dashed };
  });
  console.log('#4', JSON.stringify(r));
  expect(r.checker, '[전제] 체크 배경 단추 보임').toBe(true);
  expect(r.bare, '라벨 없는 맨 단추 줄').toEqual([]);
  expect(r.sliders, '늘 보이는 슬라이더').toEqual([]);
  expect(r.dashed, '점선 가름').toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('#34 banner02 흐린 값 칸 title = 까닭', async ({ page }) => {
  const errs = await open(page, 'window.addBanner02Block()', 'banner02-block', 'showBanner02Properties');
  const r = await page.evaluate(() => ['bn2-tx', 'bn2-ty', 'bn2-tw'].map((id) => { const n = document.getElementById(id); return { id, v: n?.value, ph: n?.placeholder, title: n?.title || '', dis: !!n?.disabled }; }));
  console.log('#34', JSON.stringify(r));
  for (const c of r) {
    expect(c.v === '' && c.ph !== '', `[전제] ${c.id} 빈 칸 + 흐린 placeholder`).toBe(true);
    expect(c.dis, `${c.id} disabled 아님`).toBe(false);
    expect(c.title, `${c.id} title 첫머리 = 흐린 까닭`).toMatch(/^프리셋 기본값 — /);
  }
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const [name, add] of [['price', 'window.addPriceCardBlock()'], ['review', 'window.addReviewCardBlock()']]) {
  test(`#40 ${name} Padding 절 · Selection 이름 한글`, async ({ page }) => {
    const errs = await open(page, add, 'infocard-block', 'showInfoCardProperties');
    const r = await page.evaluate(() => {
      const n = document.getElementById('ifc-pad-number');
      return { sec: n?.closest('.prop-section[data-sec]')?.dataset.sec || null, part: !!n?.closest('[data-part="layout"]'), v: n?.value ?? null, key: window.__b.dataset.padding,
        labels: ['ifc-accent', 'ifc-text', 'ifc-sub'].map((p) => { const c = document.getElementById(p + '-color'); return [c?.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null, c?.closest('.prop-section[data-sec]')?.dataset.sec || null]; }) };
    });
    console.log('#40', name, JSON.stringify(r));
    expect(r.sec, 'Padding 절').toBe('padding');
    expect(r.part, '표준 Layout 부품').toBe(true);
    expect(r.v, '칸 값 = 저장 키').toBe(String(parseInt(r.key) || 0));
    expect(r.labels, 'Selection Colors 이름 한글 · 절 그대로').toEqual([['강조', 'special'], ['글자', 'special'], ['보조', 'special']]);   // ★기대 바뀜(⑥ dd036621f · f6 켬 13590): 인포카드 부위 색 셋 = Component «Card»(data-sec 'selection' → 'special') · 한글 이름·id 그대로
    await page.evaluate(() => { const n = document.getElementById('ifc-pad-number'); n.value = '24'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
    const w = await page.evaluate(() => ({ key: window.__b.dataset.padding, css: window.__b.style.padding }));
    expect(w, '칸 → 키 · 그림').toEqual({ key: '24', css: '24px' });
    await page.evaluate(() => window.undo?.());
    expect(await page.evaluate(() => document.querySelector('#canvas .infocard-block')?.dataset.padding), '⌘Z 한 걸음 = 옛 값').toBe(r.key);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
