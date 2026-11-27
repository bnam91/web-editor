/* appearance-op-row-19.dom.spec.js — 0.9.13 현빈QA 16:42 ⑲ «Appearance 절 Opacity = 라벨과 값 입력란 한 줄로»
 *   FigCraft: 불투명도 = 숫자칸 안 앞글(Lead::Text «Opacity») 한 줄 — crates/ui-egui/src/panels/right/effects.rs:280 number_field(… Lead::Text(tr("Opacity")) … "%")
 *   옛: css/editor-props.css:1403 .ui-appearance .ui-s2-cell = flex-direction column(라벨 위 · 칸 아래 두 줄)
 *   잰다(에셋 · 텍스트 패널): Opacity 라벨과 칸의 세로 가운데 차 ≤ 4px(한 줄) · 칸이 안 잘림(폭 ≥ 40) · Corner radius 칸도 같은 줄 · 줄이 패널 밖으로 안 넘침
 * 빨강 기대: 9bfc8c903 = R1 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

for (const mk of ['addAssetBlock', 'addTextBlock']) {
  test(`R1 ${mk} Appearance — Opacity 라벨·칸 한 줄 · Corner radius 도 · 넘침 0`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (mk) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window[mk](); }, mk);
    await page.waitForSelector('#panel-right .ui-appearance', { state: 'visible' });
    const g = await page.evaluate(() => {
      const cells = [...document.querySelectorAll('#panel-right .ui-appearance .ui-s2-cell')];
      const panel = document.getElementById('panel-right').getBoundingClientRect();
      return cells.map((c) => { const l = c.querySelector(':scope > span').getBoundingClientRect(), f = c.querySelector('.prop-icon-input').getBoundingClientRect();
        return { label: c.querySelector(':scope > span').textContent.trim(), dy: Math.abs((l.top + l.height / 2) - (f.top + f.height / 2)), fw: f.width, over: f.right > panel.right + 0.5 }; });
    });
    expect(g.length, '[전제] Appearance 칸 있음').toBeGreaterThan(0);
    for (const c of g) {
      expect(c.dy, `★${c.label} 라벨·칸 한 줄(세로 가운데 차) ${JSON.stringify(g)}`).toBeLessThanOrEqual(4);
      expect(c.fw, `${c.label} 칸 폭 안 잘림`).toBeGreaterThanOrEqual(40);
      expect(c.over, `${c.label} 패널 밖 넘침 0`).toBe(false);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
