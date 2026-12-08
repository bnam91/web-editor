/* 390 REBIND-MISSING-INNER-HALT-01(지디 261204 · 태양 몫에서 옮김) — 캔버스 직계 섹션 셋 중 가운데만 .section-inner 없음 → rebindAll
 *   고치기 전: bindSectionDropZone(js/section-drag.js) 이 inner.addEventListener 에서 던져 섹션 고리가 가운데에서 멈춤 → 세째 섹션은 끌기·툴바 안 붙음
 *   장면 = 시험 안 더미(섹션 셋) · 문서 열기 꼴(직렬화 왕복 = 붙은 것 다 떨어짐) 전에 툴바 onclick·라벨 draggable 걷음(sanitize 꼴)
 * R1 ㉮ 세째 섹션 툴바 메모 단추 onclick 다시 붙음
 * R2 ㉯ 세째 섹션 끌기(라벨 draggable · _sectionDragBound) 붙음
 * R3 ㉰ rebindAll 안 던짐 · 경고 한 줄(.section-inner) · 첫째 섹션(양성대조)은 고치기 전에도 붙음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const warns = []; page.on('console', (m) => { if (m.type() === 'warning') warns.push(m.text()); });
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (let i = 0; i < 3; i++) await window.addSection();
    const secs = [...c.querySelectorAll(':scope > .section-block')]; const ids = secs.map((s) => s.id);
    secs[1].querySelector('.section-inner').remove();
    c.querySelectorAll('.st-memo-btn').forEach((b) => b.removeAttribute('onclick'));
    c.querySelectorAll('.section-label').forEach((l) => l.removeAttribute('draggable'));
    window.deselectAll?.(); c.innerHTML = c.innerHTML;   // 문서 열기 꼴 — 붙은 리스너·속성 다 떨어짐
    let threw = null; try { window.rebindAll(); } catch (e) { threw = String(e); }
    const at = (id) => { const s = document.getElementById(id), l = s.querySelector('.section-label'), m = s.querySelector('.st-memo-btn');
      return { memo: m ? m.getAttribute('onclick') : 'no-btn', drag: l ? l.getAttribute('draggable') : 'no-label', bound: !!(l && l._sectionDragBound) }; };
    return { threw, ids, n: secs.length, first: at(ids[0]), third: at(ids[2]) };
  });
  return { errs, warns, ...r };
}

test('R1 ㉮ 가운데 섹션 inner 없음 → rebindAll 뒤 세째 섹션 툴바 붙음', async ({ page }) => {
  const s = await scene(page);
  expect(s.n, '[전제] 직계 섹션 셋').toBe(3);
  expect(s.first.memo, '[양성대조] 첫째 섹션 툴바 붙음').toBe('window.toggleSectionMemoPopover(this)');
  expect(s.third.memo, '★세째 섹션 메모 단추 onclick 안 붙음(고리 멈춤)').toBe('window.toggleSectionMemoPopover(this)');
});

test('R2 ㉯ 가운데 섹션 inner 없음 → rebindAll 뒤 세째 섹션 끌기 붙음', async ({ page }) => {
  const s = await scene(page);
  expect({ drag: s.first.drag, bound: s.first.bound }, '[양성대조] 첫째 섹션 끌기 붙음').toEqual({ drag: 'true', bound: true });
  expect({ drag: s.third.drag, bound: s.third.bound }, '★세째 섹션 라벨 끌기 안 붙음(고리 멈춤)').toEqual({ drag: 'true', bound: true });
});

test('R3 ㉰ rebindAll 안 던짐 · 경고 한 줄', async ({ page }) => {
  const s = await scene(page);
  expect(s.threw, '★rebindAll 이 던짐').toBeNull();
  expect(s.warns.filter((w) => w.includes('section-inner')).length, `★경고 한 줄(.section-inner) · 받은 경고 ${JSON.stringify(s.warns)}`).toBe(1);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
