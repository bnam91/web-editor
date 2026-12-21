/* laneF-65-row-panel-reach.dom.spec.js — #65 ROW-PANEL-UNREACHABLE-SUSPECT-01 재현(intel-탑-b-245 · 탑-b 261217 · 바탕 train ab71ba258 · 앱 0)
 *   원문: 지디 261203 — 행(Row) 패널(showRowProperties · editor.js .col 첫 누름 = selectSection → showRowProperties)을 캡처하려 했는데 섹션 패널이 뜸 · 앱 결함인지 확인
 *   P0 새 섹션 글 = .row 직속 블럭(.col 없음 · «col 제거 후» layer-panel.js:282) → 행 패널 길 자체가 없음(설계) — 전제로만 잼
 *   P1 여러 칸 Row(.col 둘 · 옛 저장본·Figma 'cols' 꼴) 캔버스 .col 빈 곳 진짜 클릭 = 행 패널
 *   P2 같은 Row 레이어 패널 Row 머리 줄 진짜 클릭 = 행 패널(0.9.14 ROW-SELECT-UI-01)
 *   행 패널 = 속성 패널에 [id^="row-"] 칸 · 섹션 패널 = [id^="sec-"]
 *   결과(train ab71ba258 ×1 초) = 재현 0 → 닫음 제안 · 이 파일 = 지킴(캡처 손이 새 섹션(.col 없음)을 누른 것 = 섹션 패널이 맞음)
 *   ★진짜 클릭 = page.mouse · 장면 차림만 evaluate · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const panel = (page) => page.evaluate(() => { const p = document.getElementById('prop-panel') || document.querySelector('.prop-panel, #properties-panel');
  return { row: !!document.querySelector('[id^="row-col"], [id^="row-gap"], [id^="row-layout"], [id^="row-h"]'), sec: !!document.querySelector('[id^="sec-"]') }; });

test('#65 행 패널 닿는 길 — 새 섹션엔 .col 없음(설계) · 여러 칸 Row 는 캔버스 .col · 레이어 Row 머리 둘 다 행 패널', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window.addTextBlock('body', { content: '새 글' });
    const p0 = { rows: sec.querySelectorAll('.row').length, cols: sec.querySelectorAll('.col').length };
    /* 여러 칸 Row(옛 꼴) — .row[data-layout=flex] > .col ×2 > 글 · 칸 높이 160 으로 빈 곳 둠 */
    const inner = sec.querySelector('.section-inner');
    const row = document.createElement('div'); row.className = 'row'; row.id = 'row_p65'; row.dataset.layout = 'flex'; row.style.display = 'flex'; row.style.gap = '16px';
    for (let i = 0; i < 2; i++) { const col = document.createElement('div'); col.className = 'col'; col.id = 'col_p65_' + i; col.style.flex = '1'; col.style.minHeight = '160px';
      row.appendChild(col); }
    inner.appendChild(row);
    for (let i = 0; i < 2; i++) { window.deselectAll(); window.selectSection(sec); window.addTextBlock('body', { content: '칸 글 ' + i });
      const t = [...sec.querySelectorAll('.text-block')].pop(); const tr = t.closest('.row'); document.getElementById('col_p65_' + i).appendChild(t); if (tr && tr !== row && !tr.children.length) tr.remove(); }
    window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    row.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { p0, cols: document.querySelectorAll('#row_p65 > .col').length, colTexts: [...document.querySelectorAll('#row_p65 > .col')].map((k) => k.querySelectorAll('.text-block').length), header: !!document.querySelector('.layer-row-group > .layer-row-header') };
  });
  await frames2(page);
  /* P1 캔버스 .col 빈 곳(글 아래) */
  expect(s.cols, `[전제] 여러 칸 Row .col 둘 남음(${JSON.stringify(s)})`).toBe(2);
  const pt = await page.evaluate(() => { const col = document.getElementById('col_p65_0'), t = col.querySelector('.text-block'); const r = col.getBoundingClientRect(), tb = t ? t.getBoundingClientRect().bottom : r.top;
    return { x: r.left + r.width / 2, y: (tb + r.bottom) / 2, empty: r.bottom - tb }; });
  await page.mouse.click(pt.x, pt.y); await frames2(page);
  const p1 = { ...(await panel(page)), active: await page.evaluate(() => document.getElementById('row_p65').classList.contains('row-active')) };
  /* P2 레이어 Row 머리 줄 */
  await page.evaluate(() => { window.deselectAll(); window.buildLayerPanel(); });
  const h = await page.evaluate(() => { const hd = document.querySelector('.layer-row-group > .layer-row-header'); if (!hd) return null; hd.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = hd.getBoundingClientRect(); return { x: r.left + Math.min(80, r.width / 2), y: r.top + r.height / 2 }; });
  let p2 = null;
  if (h) { await page.mouse.click(h.x, h.y); await frames2(page); p2 = await panel(page); }
  expect({ p0cols: s.p0.cols, p1row: p1.row, p1active: p1.active, p2row: p2 && p2.row },
    `#65 P0 ${JSON.stringify(s.p0)} · P1 ${JSON.stringify(p1)} (빈 곳 ${Math.round(pt.empty)}px) · P2 ${JSON.stringify(p2)}`).toEqual({ p0cols: 0, p1row: true, p1active: true, p2row: true });
  expect(errs).toEqual([]);
});
