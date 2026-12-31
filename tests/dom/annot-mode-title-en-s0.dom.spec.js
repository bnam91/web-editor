/* annot-mode-title-en-s0 — 카드 merge 문 · 주석 라벨 모드 단추 title 켬 영어 글자째 두 줄(f8 판 ① · 대성 판 «그대로» · 탑 261231 · s0pos · 앱 0)
 * 낱말 근거 = srv ds-msg/ctab-ty/WORDS-ctab-sticker.md 96ba6658 끝 «덧» 두 줄(annot-label-mode-text title · annot-label-mode-image title)
 * 켬 = 머리 기본 FAMILY · 끔 = apply.js FAMILY 다 false(overlay · 앱 파일 손 0) → 옛 한글 글자째
 * 장면 = makeAnnotationBlock(카드 빨 시험 ctab-yb-cs-red-s0 an 꼴) + showAnnotationProperties · 단추 = 같은 묶음 안 data-mode="text"·"image" */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');

const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const WANT = {
  on: { text: 'Text: double-click the label on the canvas to edit. Enter = new line · ⌘Enter or Esc = done', image: 'Image' },
  off: { text: '텍스트 — 캔버스에서 라벨을 더블클릭해 글을 고칩니다 · Enter 줄바꿈 · ⌘Enter/Esc 마침', image: '이미지' },
};
const titles = (page) => page.evaluate(() => {
  const tabs = [...document.querySelectorAll('#panel-right .prop-panel-tabs [data-rp-tab]')];
  for (const t of [null, ...tabs]) {
    if (t && !t.disabled && t.getAttribute('aria-selected') !== 'true') t.click();
    const im = document.querySelector('#panel-right button[data-mode="image"]');
    const tx = im && im.parentElement.querySelector('button[data-mode="text"]');
    if (im && tx) return { text: tx.getAttribute('title'), image: im.getAttribute('title') };
  }
  return null;
});

for (const mode of ['on', 'off']) {
  test(`주석 라벨 모드 단추 title — ${mode === 'on' ? '켬 = 대성 낱말 영어' : '끔 = 옛 한글'} 글자째`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page, mode === 'off' ? { overlay: offOverlay() } : undefined);
    const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
    expect(fam.length > 0 && fam.every((v) => v === (mode === 'on')), `[전제] FAMILY 다 ${mode === 'on'}`).toBe(true);
    await page.evaluate(async () => {
      document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
      await window.addSection(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
      const b = window.makeAnnotationBlock({ points: [[200, 160], [500, 260]], text: '텍스트' });
      sec.appendChild(b); window.bindAnnotationSelect?.(b); window.showAnnotationProperties(b);
    });
    await expect.poll(() => titles(page), { message: '[전제] 라벨 모드 단추 둘(같은 묶음)' }).not.toBeNull();
    expect(await titles(page), `★${mode} 단추 title`).toEqual(WANT[mode]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
