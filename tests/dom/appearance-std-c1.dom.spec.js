/* appearance-std-c1.dom.spec.js — 표준 Appearance A4 Opacity 갈래 C1(graph · chat · divider · bridge · quote · gap — table·comparison 은 대성 갈래로 이관 261125)
 *   (정본 시안 8910 #mkp-appstd · PLAN-appearance-layout-std-261124 §3 A4 · 탑 발주 tp0914-c1)
 *   Appearance 절이 없던 블럭 = 새 절(Opacity 만 · 모서리 칸·단추 없음) · 있던 블럭(chat) = Opacity 가 R 앞 칸
 *   계약(갈래 E 몫 · 여기선 가짜): window.setBlockOpacity(block, v 0~100) · window.readBlockOpacity(block) → 0~100 · 100 = 키 지움
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/appearance-std-c1.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, add, cls, show) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, cls, show]) => {
    window.__op = [];
    window.setBlockOpacity = (b, v) => { window.__op.push(v); if (v >= 100) { delete b.dataset.opacity; b.style.opacity = ''; } else { b.dataset.opacity = String(v); b.style.opacity = String(v / 100); } };
    window.readBlockOpacity = (b) => (b.dataset.opacity != null ? Number(b.dataset.opacity) : 100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    (0, eval)(add);
    window[show]([...document.querySelectorAll('#canvas .' + cls)].pop());
  }, [add, cls, show]);
  return errs;
}
const setNum = (page, id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);

/* [이름, 만들기, class, 패널 함수, 접두, 모서리 칸 있나, 흐린 모서리 단추(★기대 바뀜 12777 R3 · 10626399e 빨강 → 범위 30 안 반지름 못 받는 블럭 = Corner radius 칸·모서리 단추 흐림 · 시안 appearance_v1 현빈 11848)] */
for (const [name, add, cls, show, pfx, radius, dim = false] of [
  ['gap', 'window.addGapBlock()', 'gap-block', 'showGapProperties', 'gap', false, true],
  ['bridge', 'window.addBridgeBlock()', 'bridge-block', 'showBridgeProperties', 'brg', false, true],   // ★기대 바뀜(FIX-QUEUE ⓐ·V · ⑥ F6 5b693c6dc std366) — 판정표 STD-VS-APP-13684-JUDGED:14·109 «261210 정정 32 graph·45 bridge = A → D 흐림»(11848 «못 받는 칸 숨기지 말고 흐림») · 코드 block-factory.js:1410·1438~1440(브리지 = 가로 늘림 그리기 · 반지름 그리기 없음)
  ['divider', 'window.addDividerBlock()', 'divider-block', 'showDividerProperties', 'dvd', false, true],   // ★기대 바뀜(옛것43 f4 가름 ⓐ·V · 지디 261211 «못 받으면 D») — 구분선 = 모서리 못 받음(그리기 <hr class=dvd-line> border-top 뿐 block-factory.js:1309 · 저장 키 radius 0 · 내보내기 divider radius 칸 0 export-figma-json.js:864~884) ⇒ ④ F4-c ed665e2a6 «Corner radius 흐림» = 11848 못 받는 칸 흐림 · 판정표 33 D 정정 몫(지디)
  ['graph', 'window.addGraphBlock()', 'graph-block', 'showGraphProperties', 'grb', false, true],   // ★기대 바뀜(FIX-QUEUE ⓐ·V · ⑥ F6 f1a8fa4be std366) — 판정표 261210 정정 32·45 D · 코드 editor-graph.css:19(border-radius 0) · prop-graph.js:573(appearanceSectionHTML std366 · radius 없음 = 흐린 모서리)
  ['quote', 'window.addQuoteBlock()', 'quote-block', 'showQuoteProperties', 'qt', false, true],
  ['chat', 'window.addChatBlock()', 'chat-block', 'showChatProperties', 'chb', true],
]) {
  test(`AC1 ${name} Appearance Opacity 칸 — 부품 안 · 100 · 모서리 ${radius ? '있음(R 앞)' : '없음'} · 40 = 계약 + 키 · 이력 1 · 다시 그리면 40`, async ({ page }) => {
    const errs = await scene(page, add, cls, show);
    const o = await page.evaluate((pfx) => {
      const n = document.getElementById(pfx + '-opacity');
      /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7 · 카탈로그 section-appearance@main 줄 corners = mod-corners «Opacity 줄 먼저») — 옛 부품(data-part) 꼴 대신 Appearance 절 안 Opacity 칸 · 줄 = 표준 corners 줄(없으면 옛 줄) */
      const sec = n?.closest('.prop-section[data-sec="appearance"]');
      const row = n?.closest('[data-rid="corners"]') || n?.closest('.ui-s2-main');
      return {
        inPart: !!(sec && n?.closest('[data-field="appearance-opacity"]')),
        sec: n?.closest('.prop-section[data-sec]')?.dataset.sec ?? null,
        v: n?.value ?? null,
        first: sec?.querySelector('.prop-sec-body input[type=number]') === n,
        corners: !!document.getElementById(pfx + '-corners'),
        cornersDim: document.getElementById(pfx + '-corners')?.getAttribute('aria-disabled') === 'true',
        radius: !!row?.querySelector('[data-field="appearance-radius"]'),
      };
    }, pfx);
    expect(o).toEqual({ inPart: true, sec: 'appearance', v: '100', first: true, corners: radius || dim, cornersDim: dim, radius });
    await page.evaluate(() => { window.__ph = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__ph++; return o?.(...a); }; });
    await setNum(page, pfx + '-opacity', 40);
    const op = () => page.evaluate((cls) => [...document.querySelectorAll('#canvas .' + cls)].pop()?.dataset.opacity ?? null, cls);
    await expect.poll(op).toBe('40');
    expect(await page.evaluate(() => window.__ph)).toBe(1);
    await page.evaluate(([cls, show]) => window[show]([...document.querySelectorAll('#canvas .' + cls)].pop()), [cls, show]);
    expect(await page.inputValue('#' + pfx + '-opacity')).toBe('40');
    await setNum(page, pfx + '-opacity', 150);
    await expect.poll(op, '★150 → 100 = 키 지움(계약)').toBe(null);
    expect(errs).toEqual([]);
  });
}
