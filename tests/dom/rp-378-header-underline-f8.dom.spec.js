/* rp-378-header-underline-f8 — #378 머리줄 밑 빨 덧(지디 · 탑 261219 · 초안 f3 draft 70ca1fcf · 빨 손 f8(f3 은 T #259 로) · 고칠 손 pos · 앱 0 · 바탕 = f3 tpall 빨 2536e3c74 위 = pos 가지 merge 꼴)
 *   머리줄 밑줄(thead 끝 줄 아래 · tbody 첫 줄 위) = 안가로 선 몫 — 프리셋 뜻대로 나와야
 *   U1 [빨] stripe·colored × Outer · Top&bottom(안가로 끔) = 머리줄 밑줄 0
 *   UC stripe·colored × Inner · All(안가로 켬) = 머리줄 밑줄 있음
 *   ★바탕 2536e3c74 ×1(f8 261219): ✘4 = stripe outer·outer-y(밑줄 남음) + colored inner·all(밑줄 아예 0 = 이쪽도 빨) · 초4 = stripe inner·all · colored outer·outer-y
 *    pos 66b46eb34 ×1 = 8/8 초 — [빨]/[지킴] 표지는 판마다 달라 제목에서 뺌
 *   선 보임 = 줄·칸 computed 굵기 > 0 · none 아님 · 고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // f8: 초안 waitForFunction = undefined(거짓)로 끝없이 돎 → evaluate
async function scene(page, style, open = false) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (style) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tP';
    window.updateTableBlock(t.id, { style }); ['showOuterX', 'showOuterY', 'showHLines', 'showVLines'].forEach((k) => delete t.dataset[k]);   // 선 키 없는 표(옛 문서·새 표 꼴)
    if (open) { const h = t.outerHTML, inn = t.parentElement; t.remove(); inn.insertAdjacentHTML('beforeend', h); window.rebindAll?.(); }   // 옛 문서 «열기» 꼴 = 저장 HTML 그대로 다시 세움
    window.deselectAll(); t.scrollIntoView({ block: 'center' }); }, style);
  await f2(page);
  if (open) return errs;   // 열기만(고름·패널 0)
  const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page);
  await rpTab(page, 'design'); await f2(page);
  return errs;
}
async function preset(page, name) {
  const b = page.locator(`#panel-right [data-edge-preset="${name}"]`).first();
  expect(await b.count(), `[전제] 프리셋 단추 ${name}`).toBeGreaterThan(0);
  const c = await b.evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(c[0], c[1]); await f2(page);
}
const underline = (page) => page.evaluate(() => { const T = document.querySelector('#tP table'), on = (e, s) => { if (!e) return false; const cs = getComputedStyle(e); return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none'; };
  const hr = T.querySelector('thead tr:last-child'), br = T.querySelector('tbody tr:first-child');
  return on(hr, 'Bottom') || [...(hr?.children || [])].some((c) => on(c, 'Bottom')) || on(br, 'Top') || [...(br?.children || [])].some((c) => on(c, 'Top')); });
/* ── 덧(지디 #378 판 둘 · 261219) — 옛 표(선 키 없음) 열기 = 보임 무변 · 누른 뒤만 바뀜 · default Outer/Top&bottom = 머리줄 밑줄 남음(알려진 다름)
 *   O1 [지킴] colored·default 옛 표 열기 = 선 computed 가 바탕 2536e3c74 와 같음(아래 OLD · f8 탐침 261219 · pos 66b46eb34 도 같음) + 머리줄 밑 픽셀 = computed 대로(선 있으면 선 색 · 없으면 칸 바탕)
 *   O2 열기만 = 선 키 0 · 누름(all) 뒤 = 선 키 생김(누르기 전 바뀜 0) — 바탕 2536e3c74 ✘(누름 뒤 키 0 · 빨) · pos 66b46eb34 초
 *   D1 [알려진 다름 · 지디 ②] default × Outer · Top&bottom = 머리줄 밑줄 남음(옛 문서 무변 앞세움) — 바탕 초 · pos 66b46eb34 ✘(default 도 지움 = colored·stripe 로 좁힐 몫) */
const OLD = {
  colored: { thBottom: '0px/none/rgb(34, 34, 34)', td1Top: '0px/none/rgb(34, 34, 34)', tdV: '0px/none/rgb(34, 34, 34)', thLeft: '0px/none/rgb(34, 34, 34)', thRight: '0px/none/rgb(34, 34, 34)', lastBottom: '0px/none/rgb(34, 34, 34)' },
  default: { thBottom: '1px/solid/rgb(204, 204, 204)', td1Top: '1px/solid/rgb(204, 204, 204)', tdV: '1px/solid/rgb(204, 204, 204)', thLeft: '1px/solid/rgb(204, 204, 204)', thRight: '1px/solid/rgb(204, 204, 204)', lastBottom: '1px/solid/rgb(204, 204, 204)' },
};
const sig = (page) => page.evaluate(() => { const T = document.querySelector('#tP table'), b = (e, s) => { const c = getComputedStyle(e); return `${c['border' + s + 'Width']}/${c['border' + s + 'Style']}/${c['border' + s + 'Color']}`; };
  const th = T.querySelectorAll('thead th'), r1 = T.querySelectorAll('tbody tr:first-child td'), rl = T.querySelectorAll('tbody tr:last-child td');
  return { thBottom: b(th[1], 'Bottom'), td1Top: b(r1[1], 'Top'), tdV: b(r1[0], 'Right'), thLeft: b(th[0], 'Left'), thRight: b(th[th.length - 1], 'Right'), lastBottom: b(rl[1], 'Bottom') }; });
const lineKeys = (page) => page.evaluate(() => Object.keys(document.getElementById('tP').dataset).filter((k) => /^show(Outer|HLines|VLines)/.test(k)));
for (const style of ['colored', 'default']) {
  test(`O1 [지킴] 옛 ${style} 표(선 키 없음) 열기 = 선 바탕과 같음 · 머리줄 밑 픽셀 = computed 대로`, async ({ page }) => {
    const errs = await scene(page, style, true);
    const got = await sig(page);
    expect(got, `옛 ${style} 표 열기 = 바탕 2536e3c74 선 그대로`).toEqual(OLD[style]);
    /* 픽셀 = 머리줄 경계 띠(th 바닥 −3 ~ +3 · 가운데 열 · 세로 7 점): 선 있음 = 띠 안 어느 점이 th·td 바탕 둘 다 아님(±5 · 1px 선은 섞인 색 · default 실측 231) · 없음 = 띠 점 전부 th·td 바탕 둘 중 하나 ±16 */
    const band = await page.evaluate(() => { const th = document.querySelectorAll('#tP thead th')[1], td = document.querySelector('#tP tbody tr:first-child td:nth-child(2)'), r = th.getBoundingClientRect();
      const rgb = (c) => (c.match(/\d+/g) || []).slice(0, 3).map(Number); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.bottom) - 3, thBg: rgb(getComputedStyle(th).backgroundColor), tdBg: rgb(getComputedStyle(td).backgroundColor) }; });
    const png = await page.screenshot({ clip: { x: band.x, y: band.y, width: 1, height: 7 } });
    const col = await page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = 1; c.height = 7; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, 1, 7).data; return [...Array(7)].map((_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); }, png.toString('base64'));
    const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 16);
    if (OLD[style].thBottom.startsWith('0px')) expect(col.every((c) => near(c, band.thBg) || near(c, band.tdBg)), `옛 ${style} 머리줄 띠 = 선 0(바탕만 · th ${band.thBg} td ${band.tdBg}) ${JSON.stringify(col)}`).toBe(true);
    else expect(col.some((c) => !c.every((v, i) => Math.abs(v - band.thBg[i]) <= 5) && !c.every((v, i) => Math.abs(v - band.tdBg[i]) <= 5)), `옛 ${style} 머리줄 띠 = 바탕 둘 아닌 선 점 있음(1px 선은 섞여 231 꼴) · th ${band.thBg} td ${band.tdBg} ${JSON.stringify(col)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`O2 옛 ${style} 표 = 열기만은 선 키 0 · 프리셋 누른 뒤만 선 키 생김`, async ({ page }) => {
    const errs = await scene(page, style, true);
    expect(await lineKeys(page), `열기만 = 선 키 0`).toEqual([]);
    expect(await sig(page), `열기만 = 선 그대로`).toEqual(OLD[style]);
    await page.evaluate(() => window.deselectAll());
    const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.click(td[0], td[1]); await f2(page); await rpTab(page, 'design'); await f2(page);
    expect(await lineKeys(page), `고르기·패널 열기만 = 선 키 0(누르기 전 바뀜 0)`).toEqual([]);
    await preset(page, 'all');
    expect((await lineKeys(page)).length, `프리셋 누른 뒤 = 선 키 생김`).toBeGreaterThan(0);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
for (const p of ['outer', 'outer-y']) test(`D1 [알려진 다름] default 프리셋 ${p} = 머리줄 밑줄 남음(옛 문서 무변 앞세움 · 지디 ②)`, async ({ page }) => {
  const errs = await scene(page, 'default');
  await preset(page, p);
  expect(await underline(page), `default ${p} 머리줄 밑줄 = 남음(알려진 다름)`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const style of ['stripe', 'colored']) {
  for (const [p, want] of [['outer', false], ['outer-y', false], ['inner', true], ['all', true]]) {
    test(`${want ? 'UC' : 'U1'} ${style} 프리셋 ${p} = 머리줄 밑줄 ${want ? '있음' : '0'}`, async ({ page }) => {
      const errs = await scene(page, style);
      await preset(page, p);
      expect(await underline(page), `${style} ${p} 머리줄 밑줄`).toBe(want);
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  }
}

/* ── O3(지디 #378 ① 갈음 ⓒ · 261219 · 탑 → f8 · 바탕 train 89397a554 = 빨) — colored 표 «키 없음 = 바깥 좌우 끔» 한 뜻: CSS · 패널 · Figma 셋 다
 *   옛 colored(선 키 없음) 열기 = 표 바깥 좌우 computed 0 · Figma JSON outer.x 끔(outer 없음 또는 x false) · 고른 뒤 패널 left/right aria-pressed false · 선 키 0 그대로
 *   프리셋 All 누른 뒤만 = 좌우 선(>0) · 패널 left/right 켬 · Figma outer.x true
 *   옛 = 66b46eb34 전 CSS 는 명시 "true" 만 그림(키 없는 옛 colored 표 = 좌우 없음) · 2af58607a «없음 = 켬» = 옛 문서 보임 바뀜 */
const outerX = (page) => page.evaluate(() => { const T = document.querySelector('#tP .tb-table') || document.querySelector('#tP table'), c = getComputedStyle(T);
  const w = (s) => (c['border' + s + 'Style'] === 'none' ? 0 : parseFloat(c['border' + s + 'Width']) || 0);
  let fig = 'no-node'; const walk = (n) => { if (!n || typeof n !== 'object') return; if (n.type === 'table' && n.id === 'tP') { fig = n.outer ? !!n.outer.x : false; return; } Object.values(n).forEach(walk); };
  walk(window.buildFigmaExportJSON(null));
  return { left: w('Left'), right: w('Right'), fig }; });
const panelLR = (page) => page.evaluate(() => ['left', 'right'].map((e) => document.querySelector(`#panel-right [data-stroke-edge="${e}"]`)?.getAttribute('aria-pressed') ?? 'none'));
test('O3 ★#378 ⓒ 옛 colored(키 없음) 열기 = 바깥 좌우 끔(보임·패널·Figma) · All 누른 뒤만 켬', async ({ page }) => {
  const errs = await scene(page, 'colored', true);
  expect(await lineKeys(page), '[전제] 선 키 없는 옛 colored 표').toEqual([]);
  expect(await outerX(page), '★O3 열기 = 바깥 좌우 0 · Figma outer.x 끔').toEqual({ left: 0, right: 0, fig: false });
  const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page); await rpTab(page, 'design'); await f2(page);
  expect(await panelLR(page), '★O3 패널 바깥 좌우 «끔» 표시').toEqual(['false', 'false']);
  expect({ keys: await lineKeys(page), o: await outerX(page) }, '★O3 고름·패널 열기만 = 키 0 · 보임 무변').toEqual({ keys: [], o: { left: 0, right: 0, fig: false } });
  await preset(page, 'all');
  const o = await outerX(page);
  expect({ left: o.left > 0, right: o.right > 0, fig: o.fig, panel: await panelLR(page) }, 'O3 All 누른 뒤 = 좌우 켬 · Figma 켬 · 패널 켬').toEqual({ left: true, right: true, fig: true, panel: ['true', 'true'] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── O4(지디 ⓐ · 261219 · 탑 → f8 · 바탕 train 34e92c8ac = 빨) — O3 의 위·아래 짝: colored «키 없음 = 바깥 위·아래 끔» CSS · 패널 · Figma 한 뜻
 *   옛 colored(선 키 없음) 열기 = 표 위·아래 바깥 선 0(표 border-top/bottom · 첫 머리 칸 위 · 끝 줄 칸 아래) · Figma outer.y 끔 · 고른 뒤 패널 top/bottom aria-pressed false · 키 0
 *   프리셋 All 누른 뒤만 = 위·아래 선(>0) · 패널 켬 · Figma outer.y true */
const outerY = (page) => page.evaluate(() => { const T = document.querySelector('#tP .tb-table') || document.querySelector('#tP table');
  const w = (e, s) => { if (!e) return 0; const c = getComputedStyle(e); return c['border' + s + 'Style'] === 'none' ? 0 : parseFloat(c['border' + s + 'Width']) || 0; };
  const first = T.querySelector('thead tr:first-child > th') || T.querySelector('tbody tr:first-child > td'), last = T.querySelector('tbody tr:last-child > td');
  let fig = 'no-node'; const walk = (n) => { if (!n || typeof n !== 'object') return; if (n.type === 'table' && n.id === 'tP') { fig = n.outer ? !!n.outer.y : false; return; } Object.values(n).forEach(walk); };
  walk(window.buildFigmaExportJSON(null));
  return { top: Math.max(w(T, 'Top'), w(first, 'Top')), bottom: Math.max(w(T, 'Bottom'), w(last, 'Bottom')), fig }; });
const panelTB = (page) => page.evaluate(() => ['top', 'bottom'].map((e) => document.querySelector(`#panel-right [data-stroke-edge="${e}"]`)?.getAttribute('aria-pressed') ?? 'none'));
test('O4 ★#378 ⓐ 옛 colored(키 없음) 열기 = 바깥 위·아래 끔(보임·패널·Figma) · All 누른 뒤만 켬', async ({ page }) => {
  const errs = await scene(page, 'colored', true);
  expect(await lineKeys(page), '[전제] 선 키 없는 옛 colored 표').toEqual([]);
  expect(await outerY(page), '★O4 열기 = 바깥 위·아래 0 · Figma outer.y 끔').toEqual({ top: 0, bottom: 0, fig: false });
  const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page); await rpTab(page, 'design'); await f2(page);
  expect(await panelTB(page), '★O4 패널 바깥 위·아래 «끔» 표시').toEqual(['false', 'false']);
  expect({ keys: await lineKeys(page), o: await outerY(page) }, '★O4 고름·패널 열기만 = 키 0 · 보임 무변').toEqual({ keys: [], o: { top: 0, bottom: 0, fig: false } });
  await preset(page, 'all');
  const o = await outerY(page);
  expect({ top: o.top > 0, bottom: o.bottom > 0, fig: o.fig, panel: await panelTB(page) }, 'O4 All 누른 뒤 = 위·아래 켬 · Figma 켬 · 패널 켬').toEqual({ top: true, bottom: true, fig: true, panel: ['true', 'true'] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── O5(지디 #378 안 선 ⓐ · 261219 · 탑 → f8 · 바탕 train 34e92c8ac = 빨) — 안 선(inner-h · inner-v)도 colored «키 없음 = 끔» CSS · 패널 · Figma 한 뜻
 *   옛 colored(선 키 없음) 열기 → 고름 = 패널 top · bottom · inner-h · inner-v 넷 다 aria-pressed false = 그려진 안 선 0(OLD colored 꼴 · O1 이 잼)과 같음
 *   Figma showHLines · showVLines 끔 · 키 0 · 프리셋 All 누른 뒤만 = 넷 다 켬 · 안 선 그려짐(>0) · Figma 켬 */
const inner = (page) => page.evaluate(() => { const T = document.querySelector('#tP .tb-table') || document.querySelector('#tP table');
  const w = (e, s) => { if (!e) return 0; const c = getComputedStyle(e); return c['border' + s + 'Style'] === 'none' ? 0 : parseFloat(c['border' + s + 'Width']) || 0; };
  const r1 = T.querySelectorAll('tbody tr:first-child > td'), r2 = T.querySelectorAll('tbody tr:nth-child(2) > td');
  let fig = 'no-node'; const walk = (n) => { if (!n || typeof n !== 'object') return; if (n.type === 'table' && n.id === 'tP') { fig = { h: n.showHLines, v: n.showVLines }; return; } Object.values(n).forEach(walk); };
  walk(window.buildFigmaExportJSON(null));
  /* pos 짚음(261219): colored 안 가로선 = tr border-bottom(editor-blocks.css [data-show-h-lines=true] .tb-table tr · border-collapse) · td = 0 고정 → 첫 tbody tr 도 잼 · 세로선 v = td 그대로 */
  return { h: Math.max(w(T.querySelector('tbody tr:first-child'), 'Bottom'), w(r1[1], 'Bottom'), w(r2[1], 'Top')), v: Math.max(w(r1[0], 'Right'), w(r1[1], 'Left')), fig }; });
const panel4 = (page) => page.evaluate(() => ['top', 'bottom', 'inner-h', 'inner-v'].map((e) => document.querySelector(`#panel-right [data-stroke-edge="${e}"]`)?.getAttribute('aria-pressed') ?? 'none'));
test('O5 ★#378 ⓐ 옛 colored(키 없음) = 패널 위·아래·안 가로·안 세로 넷 다 끔 = 그려진 선 0 · Figma 같은 뜻 · All 누른 뒤만 켬', async ({ page }) => {
  const errs = await scene(page, 'colored', true);
  expect(await lineKeys(page), '[전제] 선 키 없는 옛 colored 표').toEqual([]);
  expect(await inner(page), '★O5 열기 = 안 선 0 · Figma showHLines·showVLines 끔').toEqual({ h: 0, v: 0, fig: { h: false, v: false } });
  const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page); await rpTab(page, 'design'); await f2(page);
  expect(await panel4(page), '★O5 패널 top·bottom·inner-h·inner-v 다 «끔»(= 그려진 선 0)').toEqual(['false', 'false', 'false', 'false']);
  expect({ keys: await lineKeys(page), i: await inner(page) }, '★O5 고름·패널 열기만 = 키 0 · 보임 무변').toEqual({ keys: [], i: { h: 0, v: 0, fig: { h: false, v: false } } });
  await preset(page, 'all');
  const i = await inner(page);
  expect({ h: i.h > 0, v: i.v > 0, fig: i.fig, panel: await panel4(page) }, 'O5 All 누른 뒤 = 안 선 켬 · Figma 켬 · 패널 넷 켬').toEqual({ h: true, v: true, fig: { h: true, v: true }, panel: ['true', 'true', 'true', 'true'] });
  expect(errs, errs.join(' | ')).toEqual([]);
});
