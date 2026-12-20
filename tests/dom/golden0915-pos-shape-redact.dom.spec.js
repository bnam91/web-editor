/* golden0915-pos-shape-redact — 0.9.15 목표 패널 정답지(pos · ctgt 22·25 «Effects» Design 줄 · v2.6 ⊇ 문 SUP-v26-missing 574cd4df · 탑 GO)
 *   ctgt/22.tsv(c5054053) · 25.tsv(27199522) 덧 줄 = 표준 절(Effects) · effectRowHTML · 칸 shape-fx-redact-open · shape-redact-toggle · shape-redact-blur-num
 *   v1.17 에 보이던 칸이 0.9.15 목표에도 «Design 탭 Effects 절»에 그대로 보여야 한다(칸 없앰 0 · 현빈 261124 7-4 A5 · 5d13ee96c 0.9.14 224 effects-std).
 *   ★이 줄은 «그대로» 줄이라 지금 앱(0.9.14)에서도 초록이 맞다(옮김·라벨 바뀜 0) · 라벨 = Design Effects 부품 글 그대로(체크 «블러로 가리기» · 부품 손 0)
 *   칸 읽개 = _golden0915.js facts(s0fill 02ad2dcf10 바이트 그대로 · 합칠 때 한 벌) · 보임 = getClientRects(facts 에 없는 한 가지만 덧) · 켬 = 실제 누름 */
'use strict';
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const { facts } = require('./_golden0915.js');

const IDS = ['shape-fx-redact-open', 'shape-redact-toggle', 'shape-redact-blur-num'];
const vis = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }, id);
const view = (page) => page.evaluate(() => document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view') || 'design');

for (const [nn, type] of [['22', 'rectangle'], ['25', 'ellipse']]) {
  test(`G${nn}e shape-${type} ctgt:22 Effects(Design) 가림막 줄 — 여는 단추 · 켬 체크 «블러로 가리기» 보임 → 켬 → 강도 칸 보임`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (type) => {
      const c = document.getElementById('canvas');
      c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
      window.addShapeBlock(type);
      const b = [...document.querySelectorAll('#canvas .shape-block')].pop();
      if (!b) throw new Error('새 도형 없음');
      window.deselectAll?.(); window.showShapeProperties(b);
    }, type);
    await rpTab(page, 'design');
    expect(await view(page), '[전제] Design 탭').toBe('design');
    const f0 = await facts(page, IDS);
    for (const id of IDS) expect.soft(f0[id]?.has, `★#${id} 있음(v1.17 칸 · 없앰 0)`).toBe(true);
    for (const id of ['shape-fx-redact-open', 'shape-redact-toggle']) {
      expect.soft(f0[id]?.sec, `★#${id} 절 = effects(Design 표준 절)`).toBe('effects');
      expect.soft(await vis(page, id), `★#${id} Design 탭에서 보임`).toBe(true);
    }
    expect.soft(f0['shape-redact-toggle']?.checkLabel, '★켬 체크 라벨 = Design 부품 글 그대로').toBe('Obscure');   // ★기대 바뀜(#403 뜻 바뀜 · f9 6ef890519 · 옛 = «블러로 가리기»)
    expect.soft(f0['shape-redact-toggle']?.nativeDisabled, '★켬 체크 native disabled 0').toBe(false);
    await page.locator('#shape-redact-toggle').click();
    await expect.poll(() => vis(page, 'shape-redact-blur-num'), { message: '★켬 → 강도 칸(shape-redact-blur-num) 보임' }).toBe(true);
    const f1 = await facts(page, ['shape-redact-blur-num']);
    expect.soft(f1['shape-redact-blur-num']?.sec, '★강도 칸 절 = effects').toBe('effects');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
