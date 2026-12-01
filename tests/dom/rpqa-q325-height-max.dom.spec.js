/* rpqa-q325-height-max.dom.spec.js — 0.9.14_t1 325 HEIGHT-MAX-5000-01 (현빈 11577 · 탑 t1 ②)
 *   섹션 Height 입력 상한 20000 → 5000(section-pin MAX_H · prop-section 칸 max · 끌기 max) · 옛 문서 5000 넘는 높이는 읽을 때 안 깎음(바이트 무변).
 *   쓰는 곳 전수(그 밖 20000 = SVG·폴링 등 높이 아님 · import-figma-json 은 바깥 JSON 읽기라 손 0 · 섹션 아래 손잡이 = 덧 R3 로 같은 상한).
 *   ★빨강 기대(바탕 f4c02dff5): R1(99999 → 20000). R2 = 지킴(바탕도 초록). 셋업 = section-height-input-1114 와 같은 장면.
 *   덧(지디 판정 · 현빈 «5000까지» · 탑 261201): R3 섹션 아래 끌기 손잡이도 5000 에서 멈춤(section-pin MAX_H 하나) · page.mouse 진짜 끌기 — ★빨강 기대(바탕 efa904080 = ed123a3c3 받은 판): R3(5400). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SECS = `
<div class="section-block" id="hA" data-section="1" data-name="A" style="background:#ffffff">
  <div class="section-hitzone"><span class="section-label">A</span></div>
  <div class="section-inner">
    <div class="row" id="hR1"><div class="text-block" id="hT1" style="height:120px;overflow:hidden"><p style="margin:0">위</p></div></div>
    <div class="row" id="hR2"><div class="text-block" id="hT2" style="height:400px;background:#ff00aa"><p style="margin:0">아래</p></div></div>
  </div>
</div>
<div class="section-block" id="hB" data-section="2" data-name="B" style="background:#eeeeee">
  <div class="section-hitzone"><span class="section-label">B</span></div>
  <div class="section-inner"><div class="gap-block" data-type="gap" style="height:200px"></div></div>
</div>`;

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.();
    window.clearHistory?.();
    window.__push = 0; const op = window.pushHistory; window.pushHistory = function () { window.__push++; return op?.apply(this, arguments); };
    window.showSectionProperties(document.getElementById('hA'));
  }, SECS);
  await page.waitForFunction(() => document.getElementById('sec-height-value')?.dataset.secId === 'hA' && document.getElementById('sec-height-value').value !== '');
  return errs;
}

const st = (page) => page.evaluate(() => {
  const sec = document.getElementById('hA'), inp = document.getElementById('sec-height-value');
  return { tag: inp.tagName, value: inp.value, height: sec.style.height, pin: sec.dataset.heightPin ?? null,
    pressed: document.getElementById('sec-pin-btn')?.getAttribute('aria-pressed'),
    hiddenRow: getComputedStyle(document.getElementById('sec-pin-hidden-row')).display !== 'none', offH: sec.offsetHeight };
});

async function typeH(page, v, key = 'Enter') {
  await page.fill('#sec-height-value', String(v));
  await page.press('#sec-height-value', key);
}

test('R1 99999 → 5000 · 칸에도 깎인 수 · setHeight 도 같은 상한', async ({ page }) => {
  const errs = await setup(page);
  await typeH(page, 99999);
  await expect.poll(() => st(page), '99999 → 5000').toMatchObject({ height: '5000px', value: '5000', pin: 'true' });
  expect(await page.evaluate(() => [window.sectionPin.MAX_H, document.getElementById('sec-height-value').max]), '상한 = 한 수').toEqual([5000, '5000']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R2 [지킴] 옛 문서 8000px 핀 섹션 — 다시 읽기·패널 열기 = 안 깎음(바이트 무변)', async ({ page }) => {
  const errs = await setup(page);
  const html = await page.evaluate(() => {
    const s = document.getElementById('hA'); s.style.height = '8000px'; s.dataset.heightPin = 'true';
    const c = document.getElementById('canvas'); const before = s.outerHTML; c.innerHTML = c.innerHTML; window.rebindAll?.();
    window.showSectionProperties(document.getElementById('hA'));
    return before;
  });
  await page.waitForFunction(() => document.getElementById('sec-height-value')?.dataset.secId === 'hA');
  expect(await page.evaluate(() => [document.getElementById('hA').style.height, document.getElementById('sec-height-value').value])).toEqual(['8000px', '8000']);
  expect(await page.evaluate(() => document.getElementById('hA').getAttribute('style'))).toBe(/style="([^"]*)"/.exec(html)[1]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R3 손잡이 진짜 끌기(사람 길 = 섹션 바닥 hover → 잡기) — 4950 핀 섹션을 아래로 100 = 5000 에서 멈춤(입력과 같은 수)', async ({ page }) => {
  const errs = await setup(page);
  await typeH(page, 4950);
  await expect.poll(() => st(page)).toMatchObject({ height: '4950px', pin: 'true' });
  /* 배율 100 · 캔버스 스크롤만 옮겨 섹션 바닥(빈 자리 — 글 블럭은 위쪽)을 화면 가운데로. 그 자리 = 섹션 자신(아래 [전제] 가 잰다) — 인텔 탐침: 옛 꼴(배율 20·scrollIntoView)은 그 점이 #canvas-wrap(보이는 섹션 밖)이었다 */
  await page.evaluate(() => { window.deselectAll?.(); window.applyZoom?.(100); });
  const raf2 = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await raf2();
  /* 사람 길 = 캔버스 위 휠로 내린다(인텔 진단 2: scrollTop 직접 바꾸기는 hover 사이에 되돌아가 손잡이가 화면 밖 3080 에 섰다) */
  for (let k = 0; k < 12; k++) {
    const g = await page.evaluate(() => { const c = document.getElementById('canvas-area') || document.getElementById('canvas-wrap'); const cb = c.getBoundingClientRect(); return { bottom: document.getElementById('hA').getBoundingClientRect().bottom, cx: cb.left + cb.width / 2, cy: cb.top + cb.height / 2, mid: innerHeight / 2 }; });
    if (Math.abs(g.bottom - g.mid) < g.mid / 10) break;   /* 창 높이 비례(손 상수 0 — dom-screen-px-census) */
    await page.mouse.move(g.cx, g.cy); await page.mouse.wheel(0, g.bottom - g.mid); await raf2();
  }
  const s = await page.evaluate(() => { const b = document.getElementById('hA').getBoundingClientRect(); const x = b.left + b.width / 2, y = b.bottom - 4; return { x, bottom: b.bottom, hit: !!document.elementFromPoint(x, y)?.closest('#hA') }; });
  expect(s.hit, '[전제] 바닥 hover 자리 = 섹션 자신').toBe(true);
  await page.mouse.move(s.x, s.bottom - 60); await page.mouse.move(s.x, s.bottom - 4); await raf2();
  const h = await page.evaluate(() => { const e = document.querySelector('#hA > .section-bottom-handle'); const b = e?.getBoundingClientRect(); return b && b.height > 0 ? { cy: b.top + b.height / 2, box: `${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}`, cls: e.className, vp: `${innerWidth}x${innerHeight}`, sec: `${Math.round(document.getElementById('hA').getBoundingClientRect().bottom)}` } : null; });
  expect(h, '[전제] hover 로 손잡이가 떴다').not.toBeNull();
  await page.mouse.move(s.x, h.cy);
  const under = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}#${e.id}.${String(e.className).slice(0, 60)}` : null; }, [s.x, h.cy]);
  await page.mouse.down();
  const dragging = await page.evaluate(() => document.getElementById('hA').classList.contains('section-bottom-dragging'));
  await page.mouse.move(s.x, h.cy + 50, { steps: 4 }); await page.mouse.move(s.x, h.cy + 100, { steps: 4 }); await page.mouse.up();
  await expect.poll(() => page.evaluate(() => document.getElementById('hA').style.height), `끌기 = 5000 에서 멈춤 (누른 자리 = ${under} · 끄는 중 표식 = ${dragging} · 손잡이 ${JSON.stringify(h)} · hover 점 ${Math.round(s.x)},${Math.round(s.bottom - 4)})`).toBe('5000px');
  expect(errs, errs.join('\n')).toEqual([]);
});
