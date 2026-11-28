/* figma-json-placeholder-text — 0.9.13(미카사 14판 B 곁 · 275/287 과 같은 결): Figma JSON 에 «자리표시(안내) 글»이 실리지 않는다.
 *   P1 옛 그리드 기본 칸(«내용을 입력하세요.» · data-is-placeholder) = 그 그리드 texts 에 없음
 *   P2 [음성] 사용자가 칸 글을 같은 낱말 아닌 글로 고친 칸 = 실림
 *   (새 글 블럭 안내 글도 JSON 에 실림 — 수지 실측 261127 · 고치면 figma-export-coverage FX-1/5/6/7 이 안내 글 블럭을 «진짜 글»로 쓰는 자와 부딪혀 결정 거리로 뺌: 0.9.14 FIGMA-TEXTBLOCK-PLACEHOLDER-IN-JSON-01) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function json(page, build) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async (build) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('[id]'));
    if (build === 'grid') window.addGridBlock();
    if (build === 'grid-edited') { window.addGridBlock(); const ln = sec.querySelector('.grid-block .grd-line[data-is-placeholder="true"]'); ln.textContent = '진짜 글'; ln.removeAttribute('data-is-placeholder'); ln.dispatchEvent(new Event('input', { bubbles: true })); }
    if (build === 'text') window.addTextBlock('h2');
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const made = [...sec.querySelectorAll('[id]')].filter((x) => !before.has(x)).map((x) => x.id);
    const ph = [...sec.querySelectorAll('[data-is-placeholder="true"]')].map((x) => (x.innerText || '').trim()).filter(Boolean);
    const o = window.buildFigmaExportJSON(null), J = typeof o === 'string' ? o : JSON.stringify(o);
    return { made, ph, J };
  }, build);
  return { errs, ...r };
}

test('P1 옛 그리드 기본 칸 안내 글 = Figma JSON 에 없음', async ({ page }) => {
  const r = await json(page, 'grid');
  expect(r.ph.length, '[전제] 안내 글 칸이 있다').toBeGreaterThan(0);
  expect(r.J.includes('내용을 입력하세요'), 'JSON 에 안내 글').toBe(false);
  expect(r.errs).toEqual([]);
});

test('P2 [음성] 고친 칸 글은 실림', async ({ page }) => {
  const r = await json(page, 'grid-edited');
  expect(r.J.includes('진짜 글')).toBe(true);
});
