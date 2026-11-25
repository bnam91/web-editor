/* section-first-child-before — 섹션 hover·선택이 «첫 자식»의 ::before 를 숨기던 규칙(editor-blocks.css «.section-block:hover .section-inner > :first-child::before») 걷기
 * 까닭 둘(지디 261125): ⑴ 성능 — 그 규칙 하나가 섹션에 들어올 때마다 섹션 서브트리 통째 재계산(인텔 P10 첫 진입 23ms → 1.3ms · 태양 hoverowner ×3)
 *   ⑵ 곁 버그 SECTION-HOVER-HIDES-FIRST-FRAME-BG-01 — 첫 자식이 반투명 배경 프레임(has-bg-opacity · ::before = 배경 그림 층)이면 섹션 hover·선택 때 그 층이 display none = 배경 그림이 사라짐
 * 숨길 라벨은 이미 없다(add*Block 45 종 첫 자식 ::before content none · .gap-block::before 는 늘 none · .text-block-label 은 CSS·JS 0).
 *   F1 첫 자식 반투명 배경 프레임(맞춤·채움) — 섹션 선택 · 실제 마우스 hover 때 ::before display block 그대로
 *   F2 [지킴] 첫 자식 gap-block ::before 는 섹션 선택·hover 에도 none(1070 이 늘 숨김 = 옛 gap 라벨 안 돌아옴) · 섹션 라벨 보임 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const RED = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';

async function scene(page, first, size) {
  return page.evaluate(async ([first, size, RED]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sFC'; const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((k) => k.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    if (first === 'frame') { await window.addFrameBlock(); const f = inner.firstElementChild; f.id = 'fFC'; f.style.width = '400px'; f.style.height = '100px';
      f.style.backgroundImage = `url('${RED}')`; f.dataset.bgImg = RED; if (size) f.dataset.bgSize = size; f.style.backgroundSize = window.frameBgSize(f);
      f.dataset.bgOpacity = '0.5'; f.style.setProperty('--frame-bg-opacity', '0.5'); f.classList.add('has-bg-opacity'); window.syncFrameBgVars(f); }
    else { await window.addGapBlock(); inner.firstElementChild.id = 'fFC'; window.addTextBlock('body', { content: '둘째' }); }
    window.deselectAll();
    return inner.firstElementChild.className;
  }, [first, size, RED]);
}
const before = (page) => page.evaluate(() => getComputedStyle(document.getElementById('fFC'), '::before').display);

for (const size of ['contain', 'cover']) {
  test(`F1 첫 자식 반투명 배경 프레임(${size}) — 섹션 선택·hover 에도 배경 층(::before) 보임`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const cls = await scene(page, 'frame', size);
    expect(cls).toContain('has-bg-opacity');
    await waitStableRect(page, '#sFC');
    const idle = await before(page);
    await page.evaluate(() => window.selectSection(document.getElementById('sFC')));
    const selected = await before(page);
    await page.evaluate(() => window.deselectAll());
    const r = await page.evaluate(() => { const b = document.getElementById('fFC').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    await page.mouse.move(r.x, r.y);
    const hovered = await before(page);
    const hov = await page.evaluate(() => document.getElementById('sFC').matches(':hover'));
    expect([idle, selected, hovered, hov], '★[평소, 섹션 선택, 섹션 hover] 배경 층 display · hover 됨').toEqual(['block', 'block', 'block', true]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('F2 [지킴] 첫 자식 gap-block — 섹션 선택·hover 에도 ::before none(옛 gap 라벨 안 돌아옴) · 섹션 라벨 보임', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await scene(page, 'gap');
  await waitStableRect(page, '#sFC');
  await page.evaluate(() => window.selectSection(document.getElementById('sFC')));
  const sel = await page.evaluate(() => ({ gap: getComputedStyle(document.getElementById('fFC'), '::before').display, label: getComputedStyle(document.querySelector('#sFC .section-label')).display }));
  const r = await page.evaluate(() => { const b = document.getElementById('fFC').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.evaluate(() => window.deselectAll()); await page.mouse.move(r.x, r.y);
  const hov = await page.evaluate(() => getComputedStyle(document.getElementById('fFC'), '::before').display);
  expect([sel.gap, hov, sel.label !== 'none']).toEqual(['none', 'none', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
