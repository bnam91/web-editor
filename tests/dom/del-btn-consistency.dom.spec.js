/* del-btn-consistency.dom.spec.js — PANEL-DELETE-BUTTON-CONSISTENCY-01(현빈 12524 · 지디 · 탑-fill) 빨강 먼저 · 꼴은 현빈 답 오면 맞춤
 *   W  배선 — 누르는 spec 이 없던 둘: 스텝(.stb-del-btn) · 배너02 줄([data-line-remove]) — 누름 = 그 항목 하나 지움 · ⌘Z 한 번 = 되살림
 *      (바탕 573e76891 에서 «초록» 이어야 장면이 맞음 · 고침 뒤에도 초록)
 *   C  계산 색 «빨강 아님» — 공용 API 로 패널을 여는 자리(아래 SITES) · 빨강 = 글·테가 --ui-danger 토큰 색 · danger class · 빨간 빛(R 이 G·B 보다 60 넘게 큼 · 인라인 손색 포함) · 바탕에선 danger·인라인 빨강 자리가 빨강
 *   ★닿지 않은 자리(이 spec 밖 · 유닛 del-btn-consistency D3·D5 + 그 자리 기존 spec 이웃 몫): 고르개 그라데이션 스톱(.goya-cp-grad-stop-del · 고르개 팝오버) ·
 *     파티클 색 칩 · 섹션 메시 스톱 · 그리드 줄 삭제(줄 고름 = 그 spec 들의 전용 하네스)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/del-btn-consistency.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, add, cls, show) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, show }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.' + cls)); (0, eval)('window.' + add);
    const b = [...document.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window.__show = show; window.deselectAll?.(); b.classList.add('selected'); window[show](b);
  }, { add, cls, show });
  return errs;
}
const reopen = (page) => page.evaluate(() => window[window.__show](window.__b));
const count = (page, sel) => page.evaluate((sel) => document.querySelectorAll('#panel-right ' + sel).length, sel);
async function undo(page) { await page.evaluate(() => { document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); }

for (const [name, add, cls, show, sel, grow] of [
  ['스텝', 'addStepBlock()', 'step-block', 'showStepProperties', '.stb-del-btn', '#stb-add-step'],
  ['배너02 줄', 'addBanner02Block()', 'banner02-block', 'showBanner02Properties', '[data-line-remove]', '#bn2-line-add'],
]) {
  test(`W ${name} — 누름 = 하나 지움 · ⌘Z 한 번 = 되살림`, async ({ page }) => {
    const errs = await scene(page, add, cls, show);
    if (await count(page, sel) < 2) { await page.click('#panel-right ' + grow); await reopen(page); }
    const n0 = await count(page, sel);
    expect(n0, `[전제] ${name} 항목 둘 이상`).toBeGreaterThanOrEqual(2);
    await page.locator('#panel-right ' + sel).first().click();
    await expect.poll(async () => { await reopen(page); return count(page, sel); }, { message: `${name} 누름 = 하나 지움`, timeout: 5000 }).toBe(n0 - 1);
    await undo(page);
    await expect.poll(async () => { await reopen(page); return count(page, sel); }, { message: `${name} ⌘Z 한 번 = 되살림`, timeout: 5000 }).toBe(n0);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

/* [이름, 넣기, 블럭 class, 패널 함수, 단추 고르개] — 공용 API 로 닿는 자리 */
const SITES = [
  ['채팅 메시지', "addChatBlock({ messages: [{ text: 'a', align: 'left' }, { text: 'b', align: 'right' }] })", 'chat-block', 'showChatProperties', '.chb-del-btn'],
  ['비교 행', 'addComparisonBlock()', 'comparison-block', 'showComparisonProperties', '.cmp-row-del'],
  ['비교 칼럼', 'addComparisonBlock()', 'comparison-block', 'showComparisonProperties', '.cmp-col-del'],
  ['그라데이션 블럭 스톱', 'addGradientBlock()', 'gradient-block', 'showGradientProperties', '.grad-stop-del'],
  ['그래프 마디(막대)', "addGraphBlock({ chartType: 'bar-v' })", 'graph-block', 'showGraphProperties', '.grb-data-del-btn'],
  ['그래프 항목(파이)', "addGraphBlock({ chartType: 'pie' })", 'graph-block', 'showGraphProperties', '.grb-data-del-btn[data-index]'],
  ['슬라이드 칸', 'addSlideBlock()', 'slide-block', 'showSlideProperties', '.sld-cell-del'],
  ['슬라이드 사진', "addSlideBlock({ cellMode: 'photo' })", 'slide-block', 'showSlideProperties', '.sld-del'],
  ['스텝', 'addStepBlock()', 'step-block', 'showStepProperties', '.stb-del-btn'],
  ['배너02 줄', 'addBanner02Block()', 'banner02-block', 'showBanner02Properties', '[data-line-remove]'],
];
for (const [name, add, cls, show, sel] of SITES) {
  test(`C ${name} — 삭제 단추 계산 색 빨강 아님`, async ({ page }) => {
    const errs = await scene(page, add, cls, show);
    const r = await page.evaluate((sel) => {
      const b = document.querySelector('#panel-right ' + sel); if (!b) return null;
      const probe = document.createElement('span'); probe.style.color = 'var(--ui-danger)'; document.body.appendChild(probe);
      const danger = getComputedStyle(probe).color; probe.remove();
      const cs = getComputedStyle(b);
      const reddish = (c) => { const m = (c.match(/[\d.]+/g) || []).map(Number); return m.length >= 3 && (m.length < 4 || m[3] > 0.1) && m[0] - Math.max(m[1], m[2]) > 60; };   // 손짠 빨강(예: 인라인 색)도 잡음
      return { danger, color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, cls: b.className, red: ['color', 'backgroundColor', 'borderTopColor'].filter((k) => reddish(cs[k])) };
    }, sel);
    console.log('C', name, JSON.stringify(r));
    expect(r, `${name}: 단추에 안 닿음(장면)`).not.toBeNull();
    expect([r.color, r.border].filter((x) => x === r.danger), `${name}: 글·테 = --ui-danger(${r.cls})`).toEqual([]);
    expect(/danger/.test(r.cls), `${name}: danger class`).toBe(false);
    expect(r.red, `${name}: 빨간 빛(${r.red.join(',')})`).toEqual([]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
