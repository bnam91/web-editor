/* dstd-asset — asset 묶음 다리(js/dstd/bridge/asset.js · 계약 v2) 블럭당 시험 하나(D1~D4 묶음 · 인텔 줄 짧게)
 * D5 Appearance = .ui-appearance 통째가 표준 [data-rid=corners] 줄 안(옛 꼴 = 반지름 칸만 옮김 · 다른 블럭 corners skip → Opacity rest = 빨강)
 * 블럭 넣기 = 넣기 메뉴가 부르는 add 함수(index.html fp-asset-dropdown · tests/dom/_c7-scene.js STATES 와 같은 식)
 * D1 끔 = dstdApply 지운 판과 패널 html·serializeProject 같음 · 켬(FAMILY.asset) = [data-std-doc] ≥ 1 (양성대조) · 끝에 끔
 * D2 산 칸 = 숫자 칸에 값(입력 이벤트 input+change · position-std PS4 setNum 꼴) → 블럭 저장 키(prop-asset·mockup·icon-circle·iconify = dataset.rotation · prop-vector = dataset.rotateDeg · 67 Position 절 없음 = Size W grad-width-num → dataset.gradWidth)
 *    → blur 뒤 Meta+z = 처음 값(되돌리기는 블럭 DOM 을 새로 그림 → id 로 다시 집음 · 1차 빨강 «undo = 처음 값 30» 의 뿌리 = 옛 노드를 읽음)
 * D3 흐림 = 다리 표 dim 열쇠마다 [data-std-dim] 칸 · 칸 안 컨트롤 disabled(글·숫자 칸 = readOnly · 바탕 #176 꼴) + aria-disabled · title = 까닭 · 눌러도 블럭 outerHTML 같음
 * D4 자리(2차 · 지디 «통과조건은 원문·카탈로그 main 에서만») = 다리에 놓은 a 칸 id 가 .prop-std-rest 안에 0 · 모두 .prop-std 안 · c 칸은 rest 든 아니든 셈 안 함
 *    export 절 = 첫 판 옛 몸 → 기대 0 · template = 판정 5 (가) 반영 중 · 시험 전 — 표준 틀 안 기대 · effects/shadow-preset = 판정 4 (가) 반영 중 · 시험 전 — WAIT 뺌 · 앱에 그 절이 없거나 줄을 skip 한 열쇠·dim 열쇠의 빈 칸은 셈 밖 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>';
/* [블럭, 넣기, class, 숫자 칸 id, 저장 키, 넣는 값] */
const CASES = [
  ['14', "addAssetBlock('standard')", 'asset-block', 'asset-rot-number', 'rotation', '30'],
  ['15', "addAssetBlock('square')", 'asset-block', 'asset-rot-number', 'rotation', '30'],
  ['16', "addAssetBlock('tall')", 'asset-block', 'asset-rot-number', 'rotation', '30'],
  ['17', "addAssetBlock('wide')", 'asset-block', 'asset-rot-number', 'rotation', '30'],
  ['18', "addAssetBlock('small')", 'asset-block', 'asset-rot-number', 'rotation', '30'],
  ['19', "addAssetBlock('logo')", 'asset-block', 'asset-rot-number', 'rotation', '30'],
  ['20', 'addIconCircleBlock()', 'icon-circle-block', 'icb-rot-number', 'rotation', '30'],
  ['21', "addIconifyBlock('', '', 64)", 'icon-block', 'icn-rot-number', 'rotation', '30'],
  ['57', 'addMockupBlock()', 'mockup-block', 'mkp-rot-number', 'rotation', '30'],
  ['58', 'addMockupBlock()', 'mockup-block', 'mkp-rot-number', 'rotation', '30'],
  ['67', 'addGradientBlock()', 'gradient-block', 'grad-width-num', 'gradWidth', '333'],
  ['69', 'addVectorBlock()', 'vector-block', 'vb-rotate-deg', 'rotateDeg', '30'],
  ['69m', `addVectorBlock(${JSON.stringify(SVG2)})`, 'vector-block', 'vb-rotate-deg', 'rotateDeg', '30'],
];

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const snap = (page) => page.evaluate((PANEL) => {
  const b = window.__dsT; window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, PANEL);
const setFam = (page, on) => page.evaluate((on) => { window.dstdApply.FAMILY.asset = on; }, on);

for (const [nn, add, cls, numId, key, val] of CASES) {
  test(`dstd asset ${nn} — D1 끔 바이트 · D2 산 칸 · D3 흐림 · D4 rest`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await bootApp(page);
    await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
    await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
    await page.evaluate(async (cls) => { await window.addSection(); window.__dsBefore = new Set(document.querySelectorAll('.' + cls)); }, cls);
    await page.evaluate((a) => { (0, eval)(a); }, add);
    await page.waitForFunction((cls) => [...document.querySelectorAll('#canvas .' + cls)].some((e) => !window.__dsBefore.has(e)), cls, { timeout: 30000 });
    await page.evaluate((cls) => { window.__dsT = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !window.__dsBefore.has(e)); window.__dsId = window.__dsT.id; }, cls);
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
      const sel = `${PANEL} .prop-std #${numId}`;
      await expect(page.locator(sel), `${numId} = 표준 틀 안`).toHaveCount(1);
      const read = () => page.evaluate((k) => document.getElementById(window.__dsId)?.dataset[k] ?? '', key);
      const before = await read();
      await page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [numId, val]);
      await expect.poll(read, { message: `dataset.${key} = ${val}` }).toBe(val);
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.keyboard.press('Meta+z');
      await expect.poll(async () => { const v = await read(); return v === before || (before === '' && parseFloat(v) === 0); }, { message: `⌘Z = 처음 값 «${before}»` }).toBe(true);
      await page.evaluate(() => { window.__dsT = document.getElementById(window.__dsId); });

      /* D3 · D4 — 다리 표 그대로 다시 열고 잼 */
      const r = await page.evaluate(async (PANEL) => {
        const BR = (await import('/js/dstd/bridge/asset.js')).default;
        const b = window.__dsT, ent = BR.byBlock.find((e) => b.matches(e.sel));
        window.openPanelForBlock(b);
        const P = document.querySelector(PANEL);
        const dims = [];
        for (const [K, x] of Object.entries(ent?.exc || {})) for (const [key, why] of Object.entries(x.dim || {})) {
          const sec = P.querySelector(`.prop-section[data-sec="${K}"][data-std-doc]`) || (K === 'layout' ? P.querySelector('.prop-section[data-sec="size"][data-std-doc], .prop-section[data-sec="padding"][data-std-doc]') : null);
          if (!sec) continue;
          const [rid, k] = key.split(':');
          const slot = [...sec.querySelectorAll(`[data-rid="${rid}"] .slot[data-k]`)].find((s) => s.dataset.k.split(':').pop() === k);
          const ctrls = slot ? [...slot.querySelectorAll('input,select,button,textarea')] : [];
          dims.push({ key: `${K} ${key}`, has: !!slot, dim: slot?.dataset.stdDim === why, off: ctrls.every((c) => (c.disabled || c.readOnly) && c.getAttribute('aria-disabled') === 'true' && c.title === why) });
        }
        const DOC_OF = { size: 'layout', padding: 'layout' }, SKIP = new Set(['export']);
        const pre = ent?.p ?? BR.p ?? '', bad = [], miss = [];
        for (const src of [BR.sec || {}, ent?.sec || {}]) for (const [sk, m] of Object.entries(src)) {
          if (SKIP.has(sk) || !P.querySelector(`.prop-section[data-sec="${sk}"]`)) continue;
          const X = (ent?.exc || {})[DOC_OF[sk] || sk] || {};
          if ((X.skip || []).includes('*')) continue;
          for (const [rk, v] of Object.entries(m)) {
            if ((X.skip || []).includes(rk) || (X.skip || []).includes(rk.split(':')[0])) continue;
            /* 앱 apply.js find() 와 같은 규칙 — 다리 값의 {p} 전부 갈음(replaceAll · 한 값에 {p} 둘 = text 흐름 정렬 줄째 다리) */
            /* 다리 값 = 글 하나 또는 여럿(«둘 중 산 것» · asset.js fill color:0-0 [hex, add] · apply.js 291 .flat() 꼴) — 여럿이면 패널에 있는 첫 것(blk60 넓은 판 TypeError 8 = 자 탓 · 탑 261227) */
            const qs = [v].flat().filter((x) => typeof x === 'string').map((x) => x.replaceAll('{p}', pre));
            const pick = (x) => (/^[.\[]/.test(x) ? P.querySelector(x) : P.querySelector('#' + CSS.escape(x)));
            const q = qs.find((x) => pick(x)) || qs[0] || '';
            const n = q ? pick(q) : null;
            if (!n) { if (!(X.dim || {})[rk]) miss.push(`${sk} ${rk} → ${q}`); continue; }   /* 상태 따라 없는 칸(칠 꺼진 빈 원 · 다색 벡터) = 빨강 아님 · 기록만(대성 261223) */
            if (n.closest('.prop-std-rest')) bad.push(`${sk} ${rk} → ${q} rest 안`);
            else if (!n.closest('.prop-std')) bad.push(`${sk} ${rk} → ${q} 표준 틀 밖`);
          }
        }
        const ap = P.querySelector('.ui-appearance');
        const appear = !!ap?.closest('.prop-std [data-rid="corners"]') && !P.querySelector(`.prop-std-rest #${CSS.escape(pre + '-opacity')}`);
        return { sel: ent?.sel, dims, bad, miss, appear };
      }, PANEL);
      expect(r.sel, '다리 항목 고름').toBeTruthy();
      for (const d of r.dims) expect([d.key, d.dim, d.off], `${d.key} 흐림 + 까닭`).toEqual([d.key, true, true]);
      const before3 = await page.evaluate(() => window.__dsT.outerHTML);
      await page.evaluate(() => document.querySelectorAll('[data-std-dim]').forEach((s) => s.querySelectorAll('input,select,button,textarea').forEach((c) => c.click())));
      await settle(page);
      expect(await page.evaluate(() => window.__dsT.outerHTML), 'D3 흐림 눌러도 블럭 같음').toBe(before3);
      expect(r.bad, 'D4 다리 a 칸 = 모두 .prop-std 안 · rest 0').toEqual([]);
      if (cls === 'asset-block') expect(await page.evaluate((PANEL) => { const n = document.querySelector(PANEL + ' #asset-stroke-sides'); return !!n && n.hidden && n.hasAttribute('data-std-drop'); }, PANEL), 'D4 drop 면별 굵기 = hidden + data-std-drop(판정 8 (가) 반영 중 · 시험 전 · 표준 안·rest 0 셈 밖)').toBe(true);
      expect(r.appear, 'D5 Appearance 덩어리(.ui-appearance · Opacity째) = 표준 corners 줄 안 · rest 에 Opacity 0').toBe(true);
    } finally {
      await setFam(page, false);
    }
    expect(errs, 'pageerror 0').toEqual([]);
  });
}
