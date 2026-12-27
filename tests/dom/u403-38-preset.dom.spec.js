/* U403 38 그림자 프리셋 받는 자(탑-b f012c0d3d 청 · 지디 b36 ⓑ · 탑) — 깃발 켬(openBlock = FAMILY 다 켬)
 *   P1 #mdl-drop-group 단추 셋(None·Soft·Strong) = Effects 절 안 · 보임·산 · 그 줄 하나(shadow-preset 줄 rid 안)
 *   P2 껍데기 #mdl-fx-shadow(effectRow) = 보이는 것 0(다리 drop)
 *   P3 누름 = 그림자 바뀜: 지금 아닌 단추 눌러 block.dataset.dropShadow 바뀜 + 그린 그림자(블럭 안 box-shadow/filter 합) 달라짐 · active 옮김
 *   ★음성 = blk37(805280534 · 다리 38 프리셋 줄 열쇠 전) — P1(줄 안)·P2 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

test('P 38 그림자 프리셋 산 칸 · 껍데기 0', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '38');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const look = () => page.evaluate(() => { const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const g = document.getElementById('mdl-drop-group'); const row = g?.closest('[data-rid]'); const sec = g?.closest('.prop-section'); const shell = document.getElementById('mdl-fx-shadow');
    const t = window.__u3T || document.querySelector('#canvas .modal-block'); const shadow = t ? [t, ...t.querySelectorAll('*')].map((e) => { const cs = getComputedStyle(e); return (cs.boxShadow !== 'none' ? cs.boxShadow : '') + (cs.filter !== 'none' ? cs.filter : ''); }).filter(Boolean).join('|').slice(0, 200) : '?';
    return { g: !!g, sec: sec?.dataset.sec || '', rid: row?.dataset.rid || '', btns: g ? [...g.querySelectorAll('.prop-align-btn')].map((b) => ({ v: b.dataset.val, vis: vis(b), dis: !!b.disabled, on: b.classList.contains('active') })) : [],
      shellVis: vis(shell), shellIn: shell ? (shell.contains(g) ? '덩이 품음' : '따로') : '없음', ds: t?.dataset.dropShadow ?? '?', shadow }; });
  const a = await look(); console.log(`[p38 앞] ${JSON.stringify(a)}`);
  expect(a.g, '#mdl-drop-group 있음').toBe(true);
  expect.soft(a.sec === 'effects' && /shadow-preset/.test(a.rid), `★P1 프리셋 = Effects 절 shadow-preset 줄 안 ${JSON.stringify({ sec: a.sec, rid: a.rid })}`).toBe(true);
  expect.soft(a.btns.length === 3 && a.btns.every((b) => b.vis && !b.dis), `★P1 단추 셋 보임·산 ${JSON.stringify(a.btns)}`).toBe(true);
  expect.soft(a.shellVis, `★P2 껍데기 #mdl-fx-shadow 보이는 것 0 (${a.shellIn})`).toBe(false);
  const next = a.btns.find((b) => !b.on && b.v !== 'none')?.v || a.btns.find((b) => !b.on)?.v;
  await page.locator(`#mdl-drop-group .prop-align-btn[data-val="${next}"]`).click(); await settle(page);
  const b = await look(); console.log(`[p38 ${next} 뒤] ${JSON.stringify(b)}`);
  expect.soft(b.ds, `★P3 누름 = dataset.dropShadow ${next}`).toBe(next);
  expect.soft(b.shadow !== a.shadow, `★P3 그린 그림자 바뀜 (앞 ${a.shadow} · 뒤 ${b.shadow})`).toBe(true);
  expect.soft(b.btns.find((x) => x.v === next)?.on, `★P3 active = ${next}`).toBe(true);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('p38-effects.png') });
  expect(errs, errs.join(' | ')).toEqual([]);
});
