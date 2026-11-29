/* rpqa-w8-buzz.dom.spec.js — 0.9.14 우측패널 검수 g2 «0.9.13 감» 줄 · 버즈(탑 out-g2.md · 갈래 w8)
 *   F30 g2#30 Buzz 절 늘 보이는 슬라이더 0(카드 크기·흩어짐·각도·범위 · 스택 엇갈림) — 숫자 칸 하나(표준 슬롯 · 간격·너비 꼴) · 카드 크기 칸이 값을 쓴다
 *   (Fill «배경 투명도» 슬라이더 = 프레임 공용 줄 → 여쭘 · 이 spec 밖)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-w8-buzz.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('F30 Buzz 절 슬라이더 0 · 카드 크기 칸 배선', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    window.addBuzzBlock();
    const f = document.querySelector('#canvas .frame-block[data-buzz="1"]'); if (!f) throw new Error('버즈 없음');
    window.showFrameProperties(f);
    const s = document.getElementById('bzf-section');
    const ids = ['bzf-scale-number', 'bzf-spread-number', 'bzf-angle-number', 'bzf-range-number'];
    const n = document.getElementById('bzf-scale-number'); const before = f.dataset.buzzScale || '';
    n.value = String((parseInt(n.value, 10) || 100) - 10); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true }));
    const { getBuzz } = await import('/js/blocks/buzz-frame.js');
    return { range: s.querySelectorAll('input[type="range"]').length, nums: ids.filter((id) => !document.getElementById(id)), scale: getBuzz(f, 'scale'), want: parseInt(n.value, 10), before };
  });
  console.log('F30', JSON.stringify(r));
  expect(r.range, 'Buzz 절 슬라이더').toBe(0);
  expect(r.nums, '없는 숫자 칸').toEqual([]);
  expect(r.scale, '카드 크기 칸 = 모델').toBe(r.want);
  expect(errs, errs.join('\n')).toEqual([]);
});
