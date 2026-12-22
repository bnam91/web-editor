/* dstd-asset — asset 묶음 다리(js/dstd/bridge/asset.js · 계약 v2) 블럭당 시험 하나(D1~D4 묶음 · 인텔 줄 짧게)
 * 블럭 넣기 = 넣기 메뉴가 부르는 add 함수(index.html fp-asset-dropdown · tests/dom/_c7-scene.js STATES 와 같은 식)
 * D1 끔 = dstdApply 지운 판과 패널 html·serializeProject 같음 · 켬(FAMILY.asset) = [data-std-doc] ≥ 1 (양성대조) · 끝에 끔
 * D2 산 칸 = 회전 칸에 30 → 블럭 저장 키(원문: prop-asset.js·prop-mockup.js·prop-icon-circle.js·prop-iconify.js = dataset.rotation · prop-vector.js = dataset.rotateDeg) = '30' → undo = 처음 값
 *    67(Position 절 없음) = Fill 색 hex 칸 FF0000 → 블럭 outerHTML 바뀜 → undo = 처음 outerHTML
 * D3 흐림 = 다리 표 dim 열쇠마다 [data-std-dim] 칸 · 칸 안 컨트롤 disabled · title = 까닭 · 눌러도 블럭 outerHTML 같음
 * D4 rest = .prop-std-rest 자식 수 합 = 조사 g1~g8.json verdict c 개수(블럭별 · 아래 C 표) — 다르면 빨강(14~18 은 한 패널이라 조사 수가 갈리면 일부 빨강이 정상 신호) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>';
/* [블럭, 넣기, class, 회전 칸 id | null, 회전 저장 키, 조사 c 수] */
const CASES = [
  ['14', "addAssetBlock('standard')", 'asset-block', 'asset-rot-number', 'rotation', 2],
  ['15', "addAssetBlock('square')", 'asset-block', 'asset-rot-number', 'rotation', 3],
  ['16', "addAssetBlock('tall')", 'asset-block', 'asset-rot-number', 'rotation', 4],
  ['17', "addAssetBlock('wide')", 'asset-block', 'asset-rot-number', 'rotation', 2],
  ['18', "addAssetBlock('small')", 'asset-block', 'asset-rot-number', 'rotation', 4],
  ['19', "addAssetBlock('logo')", 'asset-block', 'asset-rot-number', 'rotation', 3],
  ['20', 'addIconCircleBlock()', 'icon-circle-block', 'icb-rot-number', 'rotation', 0],
  ['21', "addIconifyBlock('', '', 64)", 'icon-block', 'icn-rot-number', 'rotation', 2],
  ['57', 'addMockupBlock()', 'mockup-block', 'mkp-rot-number', 'rotation', 0],
  ['58', 'addMockupBlock()', 'mockup-block', 'mkp-rot-number', 'rotation', 0],
  ['67', 'addGradientBlock()', 'gradient-block', null, '', 1],
  ['69', 'addVectorBlock()', 'vector-block', 'vb-rotate-deg', 'rotateDeg', 2],
  ['69m', `addVectorBlock(${JSON.stringify(SVG2)})`, 'vector-block', 'vb-rotate-deg', 'rotateDeg', 1],
];

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const snap = (page) => page.evaluate((PANEL) => {
  const b = window.__dsT; window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, PANEL);
const setFam = (page, on) => page.evaluate((on) => { window.dstdApply.FAMILY.asset = on; }, on);

for (const [nn, add, cls, rotId, rotKey, wantC] of CASES) {
  test(`dstd asset ${nn} — D1 끔 바이트 · D2 산 칸 · D3 흐림 · D4 rest`, async ({ page }) => {
    const errs = await bootApp(page);
    await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
    await page.evaluate(async (cls) => { await window.addSection(); window.__dsBefore = new Set(document.querySelectorAll('.' + cls)); }, cls);
    await page.evaluate((a) => { (0, eval)(a); }, add);
    await page.waitForFunction((cls) => [...document.querySelectorAll('#canvas .' + cls)].some((e) => !window.__dsBefore.has(e)), cls, { timeout: 30000 });
    await page.evaluate((cls) => { window.__dsT = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !window.__dsBefore.has(e)); }, cls);
    await settle(page);

    /* D1 */
    const on = await snap(page);
    expect(on.std, '끔 = [data-std-doc] 0').toBe(0);
    await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
    const off = await snap(page);
    await page.evaluate(() => { window.dstdApply = window.__dstdF; });
    expect(on.html, '끔 = dstdApply 지운 판과 html 같음').toBe(off.html);
    expect(on.proj, '끔 = 저장 바이트 같음').toBe(off.proj);
    await setFam(page, true);
    try {
      const ctl = await snap(page);
      expect(ctl.std, '양성대조 켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);

      /* D2 */
      if (rotId) {
        const sel = `${PANEL} .prop-std #${rotId}`;
        await expect(page.locator(sel), `${rotId} = 표준 틀 안`).toHaveCount(1);
        const before = await page.evaluate((k) => window.__dsT.dataset[k] ?? '', rotKey);
        await page.locator(sel).fill('30');
        await page.locator(sel).press('Enter');
        await expect.poll(() => page.evaluate((k) => window.__dsT.dataset[k], rotKey), { message: `dataset.${rotKey} = 30` }).toBe('30');
        await page.evaluate(() => window.undo());
        await expect.poll(() => page.evaluate((k) => window.__dsT.dataset[k] ?? '', rotKey), { message: 'undo = 처음 값' }).toBe(before);
      } else {
        await page.evaluate(() => window.openPanelForBlock(window.__dsT));
        const sel = `${PANEL} .prop-std #grad-fill-hex`;
        await expect(page.locator(sel), 'grad-fill-hex = 표준 틀 안').toHaveCount(1);
        const before = await page.evaluate(() => window.__dsT.outerHTML);
        await page.locator(sel).fill('FF0000');
        await page.locator(sel).press('Enter');
        await expect.poll(() => page.evaluate((b) => window.__dsT.outerHTML !== b, before), { message: 'hex → 블럭 바뀜' }).toBe(true);
        await page.evaluate(() => window.undo());
        await expect.poll(() => page.evaluate(() => window.__dsT.outerHTML), { message: 'undo = 처음 outerHTML' }).toBe(before);
      }

      /* D3 · D4 — 다리 표 그대로 다시 열고 잼 */
      const r = await page.evaluate(async (PANEL) => {
        const BR = (await import('/js/dstd/bridge/asset.js')).default;
        const b = window.__dsT, ent = BR.byBlock.find((e) => b.matches(e.sel));
        window.openPanelForBlock(b);
        const P = document.querySelector(PANEL);
        const dims = [];
        for (const [K, x] of Object.entries(ent?.exc || {})) for (const [key, why] of Object.entries(x.dim || {})) {
          const sec = P.querySelector(`.prop-section[data-sec="${K}"][data-std-doc]`);
          if (!sec) continue;
          const [rid, k] = key.split(':');
          const slot = [...sec.querySelectorAll(`[data-rid="${rid}"] .slot[data-k]`)].find((s) => s.dataset.k.split(':').pop() === k);
          const ctrls = slot ? [...slot.querySelectorAll('input,select,button,textarea')] : [];
          dims.push({ key: `${K} ${key}`, has: !!slot, dim: slot?.dataset.stdDim === why, off: ctrls.every((c) => c.disabled && c.title === why) });
        }
        const rest = [...P.querySelectorAll('.prop-std-rest')].reduce((n, e) => n + e.children.length, 0);
        return { sel: ent?.sel, dims, rest };
      }, PANEL);
      expect(r.sel, '다리 항목 고름').toBeTruthy();
      for (const d of r.dims) expect([d.key, d.dim, d.off], `${d.key} 흐림 + 까닭`).toEqual([d.key, true, true]);
      const before3 = await page.evaluate(() => window.__dsT.outerHTML);
      await page.evaluate(() => document.querySelectorAll('[data-std-dim]').forEach((s) => s.querySelectorAll('input,select,button,textarea').forEach((c) => c.click())));
      await settle(page);
      expect(await page.evaluate(() => window.__dsT.outerHTML), 'D3 흐림 눌러도 블럭 같음').toBe(before3);
      expect(r.rest, `D4 rest = 조사 c ${wantC}`).toBe(wantC);
    } finally {
      await setFam(page, false);
    }
    expect(errs, 'pageerror 0').toEqual([]);
  });
}
