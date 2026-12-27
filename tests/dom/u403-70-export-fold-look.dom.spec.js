/* U403 ⓒ 70 export 머리 접기 «보기에 같음» 대조(지디 261227 · 탑) — 깃발 켬(openBlock = FAMILY 다 켬)
 *   #sec-export-toggle(앱 export 머리) ↔ 이웃 절 머리 표준 접기(data-part=end-slot · aria-expanded · 첫 하나)
 *   잼: 아이콘(svg path d / 글) · 단추 크기 · 머리 오른끝에서 떨어진 거리 · 세로 가운데 차이 · class · 머리 두 장 잘라 찍음
 *   판정은 사람(지디) — 여기 단언은 «둘 다 있음·보임» 만(수는 로그 · 같음 표 = SAME 줄) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

test('ⓒ 70 export 머리 접기 ↔ 이웃 절 접기', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '70');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const out = await page.evaluate(() => {
    const P = document.getElementById('panel-right');
    const one = (b) => { if (!b) return null; const s = b.closest('.prop-section'); const h = b.closest('.prop-section-header, .prop-sec-head') || b.parentElement; const r = b.getBoundingClientRect(), hr = h.getBoundingClientRect(); const svg = b.querySelector('svg');
      return { id: b.id, sec: s?.dataset.sec || '', cls: String(b.className), part: b.dataset.part || '', exp: b.getAttribute('aria-expanded'), label: b.getAttribute('aria-label') || '', title: b.title || '',
        icon: svg ? [...svg.querySelectorAll('path,polyline,line')].map((p) => p.getAttribute('d') || p.getAttribute('points') || '').join('|').slice(0, 120) : (b.textContent || '').trim().slice(0, 8),
        svgWH: svg ? [svg.getAttribute('width'), svg.getAttribute('height'), svg.getAttribute('viewBox')].join(' ') : '', w: Math.round(r.width), h: Math.round(r.height), rightGap: Math.round(hr.right - r.right), midDy: Math.round((r.top + r.height / 2) - (hr.top + hr.height / 2)),
        vis: r.width > 0 && r.height > 0, color: getComputedStyle(b).color, bg: getComputedStyle(b).backgroundColor }; };
    const ex = P.querySelector('#sec-export-toggle');
    const nb = [...P.querySelectorAll('.prop-section [data-part="end-slot"][aria-expanded]')].find((b) => b !== ex && b.id !== 'sec-export-toggle' && b.getBoundingClientRect().width > 0);
    const a = one(ex), b = one(nb); const same = a && b ? Object.fromEntries(['icon', 'svgWH', 'w', 'h', 'rightGap', 'midDy', 'color', 'bg', 'part'].map((k) => [k, a[k] === b[k]])) : null;
    if (ex) ex.closest('.prop-section')?.setAttribute('data-u403-shot', 'ex'); if (nb) nb.closest('.prop-section')?.setAttribute('data-u403-shot', 'nb');
    return { ex: a, nb: b, same };
  });
  console.log(`[ⓒ70] EX ${JSON.stringify(out.ex)}`); console.log(`[ⓒ70] NB ${JSON.stringify(out.nb)}`); console.log(`[ⓒ70] SAME ${JSON.stringify(out.same)}`);
  for (const k of ['ex', 'nb']) { const L = page.locator(`#panel-right [data-u403-shot="${k}"]`); if (await L.count()) { const bb = await L.first().boundingBox(); if (bb) await page.screenshot({ path: test.info().outputPath(`c70-${k}-head.png`), clip: { x: bb.x, y: bb.y, width: bb.width, height: Math.min(40, bb.height) } }); } }
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('c70-panel.png') });
  expect(out.ex && out.ex.vis, `#sec-export-toggle 있음·보임 ${JSON.stringify(out.ex)}`).toBe(true);
  expect(out.nb && out.nb.vis, `이웃 표준 접기 있음·보임 ${JSON.stringify(out.nb)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
