/* figma-json-placeholder-text — 0.9.13(미카사 14판 B 곁 · 275/287 과 같은 결): Figma JSON 에 «자리표시(안내) 글»이 실리지 않는다.
 *   P1 옛 그리드 기본 칸(«내용을 입력하세요.» · data-is-placeholder) = 그 그리드 texts 에 없음
 *   P2 [음성] 사용자가 칸 글을 같은 낱말 아닌 글로 고친 칸 = 실림
 *   P3 [실측] 새 글 블럭(안내 글 상태) — JSON 글 노드 text 에 안내 문구가 실리나(실리면 같은 줄로 고침 · 아니면 지킴) */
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

test('P3 [실측] 새 글 블럭 안내 글', async ({ page }) => {
  const r = await json(page, 'text');
  expect(r.ph.length, '[전제] 안내 글 블럭').toBeGreaterThan(0);
  const leaked = r.ph.filter((t) => r.J.includes(t));
  expect(leaked, `JSON 에 실린 안내 글 ${JSON.stringify(leaked)}`).toEqual([]);
});
