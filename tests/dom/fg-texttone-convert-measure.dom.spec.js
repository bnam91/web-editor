/* fg-texttone-convert-measure.dom.spec.js — 39 TEXTTONE 곁 실측(대성 261126 ①⚠ «변환 뒤 줄 색이 인라인으로 남는지 · 결과만 보고 · 손 0»)
 *   어두운 섹션 위 옛 그리드(블럭째 렌더 → 섹션 어두움에도 글 밝아짐) → 변환기(gfConvertGridToFrame · ds/0914-gf-convert) → 새 칸 글의
 *   인라인 color · data-tone-auto · 계산색 → 섹션을 다시 밝게 → 계산색(붙어 남나)
 *   ⛔기대를 적지 않는다(실측 기록) — [M] 줄로 남김 · 변환기 없는 바닥에선 건너뜀. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('M1 [실측] 어두운 섹션 옛 그리드 → 변환 → 칸 글 색 · 섹션 다시 밝게', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const has = await page.evaluate(() => typeof window.gfConvertGridToFrame === 'function');
  test.skip(!has, '변환기 없는 바닥(gfConvertGridToFrame 없음)');
  const r = await page.evaluate(async () => {
    const wait = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300))));
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addGridBlock(); const g = [...document.querySelectorAll('#canvas .grid-block')].pop();
    sec.style.backgroundColor = '#111111'; await wait(); window.renderGridBlock?.(g); await wait();
    const first = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim()) return n.parentElement; return null; };
    const oe = first(g); const old = { tone: g.dataset.textTone ?? null, inline: oe?.style.color || null, computed: oe ? getComputedStyle(oe).color : null };
    const res = window.gfConvertGridToFrame(g); await wait();
    const host = res && res.host; const te = host ? host.querySelector('.text-block [class^="tb-"]') : null;
    const conv = te ? { ok: !!res.ok, inline: te.style.color || null, mark: te.dataset.toneAuto ?? null, computed: getComputedStyle(te).color } : { ok: !!(res && res.ok), why: res && res.why };
    sec.style.backgroundColor = '#ffffff'; await wait();
    const back = te ? { inline: te.style.color || null, computed: getComputedStyle(te).color } : null;
    return { old, conv, back };
  });
  console.log(`[M1] old=${JSON.stringify(r.old)} conv=${JSON.stringify(r.conv)} back=${JSON.stringify(r.back)}`);
  test.info().annotations.push({ type: 'measure', description: JSON.stringify(r) });
  expect(r.old.tone, '[전제] 어두운 섹션에서 옛 그리드가 밝아졌다').toBe('light');
  expect(errs, errs.join('\n')).toEqual([]);
});
