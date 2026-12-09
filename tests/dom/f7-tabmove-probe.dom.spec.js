/* f7-tabmove-probe — ⑦ 새 그리드(호스트·칸·범위·머리띠) Component 탭 칸이 «정말 붙고 보인다»는 DOM 근거(⑦ merge 문 ⑶ · 탑 · 대성 261210 · f1/f5-tabmove-probe 꼴) · 시험 = 샤샤
 *   칸 목록 = ⑦ census(자 856f68fc8 · 뒤 894bc0cd7 · f7 켬 json fpc-856-c7-894bc0cd7-f7on.json)에서 «Component 탭 · 보임» 칸 id 자동 추출(호스트 26 · 칸 6 · 범위 6 · 머리띠 4 = 42 쌍)
 *   (상태, 칸) 한 쌍 = 시험 하나: 새 그리드(관리자 켬) → 진짜 클릭 고름(97 꼴 · 범위 ⇧ · 머리띠 누름) → rpTab component → 칸 attached + visible
 *   ★칸이 아예 안 그려지면 빨강(탭만 고쳐 초록 되는 길 막음) · 앱 손 0 · f7 끔 판 = skip(까닭) */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const F7ON = /COMP_TAB_FAMILY = \{[^}]*\bf7: true/.test(fs.readFileSync(path.join(ROOT, 'js/props/_panel-frame.js'), 'utf8'));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const PAIRS = {
  host: ["ss-bg-pos-btn", "ss-bg-size", "ss-bgopa-num", "ss-gl-box-color", "ss-gl-box-style", "ss-gl-box-w", "ss-gl-col-color", "ss-gl-col-inset", "ss-gl-col-span", "ss-gl-col-w", "ss-gl-outer-color", "ss-gl-outer-s0", "ss-gl-outer-s1", "ss-gl-outer-s2", "ss-gl-outer-s3", "ss-gl-outer-style", "ss-gl-outer-w", "ss-gl-row-color", "ss-gl-row-inset", "ss-gl-row-span", "ss-gl-row-w", "ss-grid-bbg-toggle", "ss-grid-ratio", "ss-grid-ratio-reset", "ss-grid-rowh-0", "ss-grid-rowh-1"],
  cell: ["ss-bg-pos-btn", "ss-bg-size", "ss-bgopa-num", "ss-gcell-merge-down", "ss-gcell-merge-right", "ss-gcell-unmerge"],
  range: ["ss-bg-pos-btn", "ss-bg-size", "ss-bgopa-num", "ss-gcell-merge-down", "ss-gcell-merge-right", "ss-gcell-unmerge"],
  band: ["ss-bg-pos-btn", "ss-bg-size", "ss-bgopa-num", "ss-grid-band-colw"],
};
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 2, colGap: 24, rowGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc)).map((k) => k.id);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells };
  });
  await frames2(page);
  return { errs, ...s };
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
async function pick(page, s, st) {
  for (let i = 0; i < 2 && !(await page.evaluate((h) => window._activeFrame?.id === h, s.host)); i++) {   // 마른 판 41/42 — 한 번 첫 클릭이 안 먹음(삽입 뒤 자리 흔들림 짐작) → 두 번까지
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    const p = await ctr(page, s.cells[3]); await page.mouse.click(p.x, p.y); await frames2(page);
  }
  expect(await page.evaluate((h) => window._activeFrame?.id === h, s.host), '[전제] 첫 클릭 = 호스트').toBe(true);
  if (st === 'cell' || st === 'range') {
    const a = await ctr(page, s.cells[0]); await page.mouse.click(a.x, a.y); await frames2(page);
    expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[0]), '[전제] 둘째 클릭 = 칸').toBe(true);
    if (st === 'range') { const b = await ctr(page, s.cells[1]); await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
      expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[전제] 범위 둘').toBe(2); }
  }
  if (st === 'band') {
    const sel = '#ss-handles-overlay .fg-band[data-axis="col"][data-i="0"]';
    const r = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel);
    expect(r, '[전제] 1열 머리띠 있음').toBeTruthy(); await page.mouse.click(r.x, r.y); await frames2(page);
    expect(await page.evaluate((h) => window.frameGridBandSel?.()?.host?.id === h, s.host), '[전제] 머리띠 고름').toBe(true);
  }
}
for (const [st, ids] of Object.entries(PAIRS)) {
  for (const id of ids) {
    test(`P ${st} — #${id} 이 Component 탭에 붙고 보인다`, async ({ page }) => {
      test.skip(!F7ON, 'f7 끔 판 = 새 그리드 Component 탭 옮김 판정 밖(깃발 켠 판에서만)');
      const s = await scene(page);
      await pick(page, s, st);
      await rpTab(page, 'component');
      const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
      await expect(tab, `[전제] ${st} — Component 탭이 살아 있다`).toBeEnabled();
      await expect(tab, `[전제] ${st} — Component 탭이 눌려 있다`).toHaveAttribute('aria-selected', 'true');
      const f = page.locator(`#panel-right #${id}`).first();
      await expect(f, `★${st} #${id} — 패널에 그려졌다(attached)`).toBeAttached();
      await expect(f, `★${st} #${id} — Component 탭에서 보인다(visible)`).toBeVisible();
      expect(s.errs, s.errs.join(' | ')).toEqual([]);
    });
  }
}
