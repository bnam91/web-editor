/* U403 blk25 상세 판(지디·탑-b 261227 청 · 탑) — 재대조 새 41 가름용 실물 줄: ① 모듈 줄 상자 크기(넓이·높이 · display · 몸 접힘) — e4 = 상자 넓이·높이 > 0 · 앞 sc3 = getClientRects 있음(높이 0 도 «보임»)이라 두 자가 엇갈림 ② 32 부위 칸이 어느 줄·칸에(closest rid · slot data-k · stdEmpty) ③ 43 #ln-line-panel 앞뒤 형제·closest rid ④ 31 #cvb-ratio 자리 ⑤ 32 원 조각 하나/둘(누름 = evaluate · 칸 판정 = 그린 상자 + display) ⑥ 01 레이아웃 rest 덩이 · 1440×900 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const shotPath = (f) => (process.env.U403_PNG ? require('path').join(process.env.U403_PNG, f) : test.info().outputPath(f));
const settle = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const s = window.__u3Last === h; window.__u3Last = h; return s; }, null, { polling: 'raf', timeout: 30000 });
test.use({ viewport: { width: 1440, height: 900 } });
const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), disp: getComputedStyle(e).display, vis: getComputedStyle(e).visibility }; };

for (const n of ['01', '29', '37', '55']) {
  test(`① ${n} 모듈 줄 상자 크기`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
    const out = await page.evaluate((boxSrc) => { const box = eval(boxSrc); return [...document.querySelectorAll('#panel-right [data-mod]')].map((m) => { const s = m.closest('.prop-section'); const body = s && s.querySelector('.prop-sec-body'); return { mod: m.dataset.mod, rid: m.dataset.rid || m.closest('[data-rid]')?.dataset.rid || '', sec: s?.dataset.sec, row: box(m), body: box(body), secState: s?.dataset.secState || '', open: s ? !s.classList.contains('collapsed') : null, kids: [...m.children].slice(0, 3).map((c) => (c.id || c.className || c.tagName) + ':' + JSON.stringify(box(c))) }; }); }, box.toString());
    console.log(`[b25 mod ${n}] ${JSON.stringify(out)}`);
    /* 대조: 01 = 높이 68(초) · blk24~27 의 29·37·55 = 높이 0(빨) — Design Stroke 절의 stroke-sides 줄만(Component 탭 절은 Design 탭에서 숨는 게 맞음) */
    const ss = out.find((x) => x.sec === 'stroke' && x.rid === 'stroke-sides');
    /* blk29 c15a05382 뒤 의심(탑 261227): Stroke 줄에 Weight 만 · 위치·설정·선 꼴은 숨은 옛 .ui-stroke → 그리드(29·37·55)는 grd-stroke-align·grd-border-w-number·grd-stroke-more 가 stroke-sides 줄 안·보임 */
    if (['29', '37', '55'].includes(n)) { const c = await page.evaluate(() => { const r = document.querySelector('#panel-right .prop-section[data-sec="stroke"] [data-rid="stroke-sides"]'); return ['grd-stroke-align', 'grd-border-w-number', 'grd-stroke-more'].map((id) => { const e = document.getElementById(id); return { id, inRow: !!(r && e && r.contains(e)), vis: !!(e && e.getBoundingClientRect().width > 0) }; }).concat([{ id: 'stray-ui-stroke', n: [...document.querySelectorAll('#panel-right .prop-section[data-sec="stroke"] .ui-stroke, #panel-right .prop-std-rest .ui-stroke')].filter((u) => !u.closest('[data-rid]')).length }]); }); console.log(`[b30 strokeCtl ${n}] ${JSON.stringify(c)}`); expect.soft(c.slice(0, 3).every((x) => x.inRow) && c[3].n === 0, `★${n} Stroke 줄 조작 셋(위치·굵기·설정) 줄 안 · 줄 밖 .ui-stroke 0 ${JSON.stringify(c)}`).toBe(true); }   // 보임은 획 켬/끔(몸 접힘 = 상태)에 갈려 셈 밖 · 로그만
    if (ss) expect.soft(ss.row.h > 0 && ss.kids.every((k) => !/"h":0[,}]/.test(k)), `★${n} Stroke 절 stroke-sides 줄 높이 > 0 ${JSON.stringify(ss)}`).toBe(true);
    await page.locator('#panel-right').screenshot({ path: shotPath(`b25-mod-${n}.png`) });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('② 32 부위 칸 자리', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '32');
  const out = await page.evaluate((boxSrc) => { const box = eval(boxSrc); return ['grb-bar2-color', 'grb-fillarea-toggle', 'grb-area-color', 'grb-area-opacity', 'grb-bar-color'].map((id) => { const e = document.getElementById(id); const slot = e?.closest('.slot[data-k]'); const row = e?.closest('[data-rid]'); return { id, el: box(e), rid: row?.dataset.rid || null, k: slot?.dataset.k || null, slotEmpty: slot ? 'stdEmpty' in slot.dataset : null, inRest: !!e?.closest('.prop-std-rest'), sec: e?.closest('.prop-section')?.dataset.sec || null, emptySlots: row ? [...row.querySelectorAll('.slot[data-std-empty]')].map((s) => s.dataset.k) : [] }; }); }, box.toString());
  console.log(`[b25 32parts] ${JSON.stringify(out)}`);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('③ 43 line-host 자리 · ④ 31 #cvb-ratio 자리', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page);
  const where = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return { found: false }; const sib = (x) => (x ? x.id || x.dataset?.rid || String(x.className).slice(0, 40) : null); const p = []; for (let x = e.parentElement, i = 0; x && i < 3; x = x.parentElement, i++) p.push(x.id || x.dataset?.rid || x.dataset?.k || String(x.className).slice(0, 40)); const s2 = e.closest('.prop-section'); const ri = e.closest('[data-rid]'); const rows = s2 ? [...s2.querySelectorAll('[data-rid]')].map((r) => r.dataset.rid) : []; const secOrder = [...document.querySelectorAll('#panel-right .prop-section')].map((x) => (x.dataset.secState || x.dataset.sec || '?') + (x.dataset.stdDoc ? '@' + x.dataset.stdDoc.replace('section-', '').replace('@main', '') : '')); return { found: true, secOrder, rid: ri?.dataset.rid || null, k: e.closest('.slot[data-k]')?.dataset.k || null, sec: s2?.dataset.sec || null, secState: s2?.dataset.secState || null, prev: sib(e.previousElementSibling), next: sib(e.nextElementSibling), parents: p, rowOrder: rows.slice(0, 20) }; }, sel);
  await openBlock(page, '43'); const l43 = await where('#ln-line-panel'); const s43 = await where('#cmp-img-scale-num'); const h43 = await where('#panel-right [data-rid="line-host"]');
  const c43 = await page.evaluate(() => { const c = document.querySelector('#panel-right [data-sec="content"]'); return c ? { rows: [...c.querySelectorAll('[data-rid]')].map((r) => r.dataset.rid), ids: [...c.querySelectorAll('[id]')].map((e) => e.id).filter((x) => /img|scale|ln-|line/.test(x)).slice(0, 20), cls: window.__u3T?.className?.slice(0, 60) } : { found: false, secs: [...document.querySelectorAll('#panel-right .prop-section')].map((x) => x.dataset.sec) }; });
  console.log(`[b25 43] line ${JSON.stringify(l43)} · scale ${JSON.stringify(s43)} · host ${JSON.stringify(h43)} · content ${JSON.stringify(c43)}`);
  await openBlock(page, '31'); const r31 = await where('#cvb-ratio');
  console.log(`[b25 31] ${JSON.stringify(r31)}`);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('⑤ 32 원 조각 하나/둘(evaluate 누름)', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '32');
  const setVals = (vals) => page.evaluate((v) => { const b = window.__u3T; b.dataset.chartType = 'pie'; const it = JSON.parse(b.dataset.items || '[]'); while (it.length < v.length) it.push({ ...(it[0] || {}), label: 'S' + it.length }); it.forEach((x, i) => { x.value = i < v.length ? v[i] : 0; }); b.dataset.items = JSON.stringify(it); window.renderGraph(b); window.__u3Last = undefined; window.openPanelForBlock(b); }, vals);
  const pick0 = async () => { await settle(page); await page.evaluate(() => { const s = document.querySelector('#panel-right [data-slice-index="0"]'); if (s && !s.classList.contains('active')) s.click(); }); await settle(page); await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page); };   // 조각 절 = Component 탭
  const read = () => page.evaluate((boxSrc) => { const box = eval(boxSrc); return { sel: document.querySelector('#panel-right [data-slice-index="0"]')?.classList.contains('active') ?? null, slice: box(document.getElementById('grb-pie-slice-section')), f: ['grb-pie-grow-number', 'grb-pie-pull-number'].map((id) => { const e = document.getElementById(id); const row = e && (e.closest('[data-rid]') || e.closest('.prop-row')); return { id, el: box(e), row: box(row), rowHidden: row ? row.hidden : null, dis: e ? e.disabled : null, title: e ? e.getAttribute('title') : null }; }) }; }, box.toString());
  await setVals([10]); await pick0(); const one = await read();
  await page.locator('#panel-right').screenshot({ path: shotPath('b25-32-pie-one.png') });
  await setVals([10, 20]); await pick0(); const two = await read();
  await page.locator('#panel-right').screenshot({ path: shotPath('b25-32-pie-two.png') });
  console.log(`[b25 32solo] 하나 ${JSON.stringify(one)} · 둘 ${JSON.stringify(two)}`);
  const drawn = (x) => !!(x.el && x.el.w > 0 && x.el.h > 0 && x.row && x.row.disp !== 'none' && x.row.h > 0);
  expect.soft(one.sel && two.sel, `전제: 조각 0 고름 ${one.sel}/${two.sel}`).toBe(true);
  expect.soft(one.f.every((x) => !drawn(x) || !x.dis), `★조각 하나 = 막힌 칸 그림 0 ${JSON.stringify(one.f)}`).toBe(true);
  expect.soft(two.f.every((x) => drawn(x) && !x.dis), `★조각 둘 = 산 칸 ${JSON.stringify(two.f)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const n of ['01', '29', '31', '37', '55']) test(`⑥ ${n} 레이아웃 rest 덩이`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  /* 01 = 레이아웃 줄이 Size 절 안(data-sec="size" · 01 덤프 절 = position·size·typography…) · 나머지 = layout */
  const out = await page.evaluate(([boxSrc, sk]) => { const box = eval(boxSrc); const s = document.querySelector(`#panel-right .prop-section[data-sec="${sk}"]`); if (!s) return { found: false }; return { rows: [...s.querySelectorAll('[data-rid]')].map((r) => r.dataset.rid + (r.dataset.mod ? '(' + r.dataset.mod + ')' : '')), rest: [...s.querySelectorAll('.prop-std-rest')].flatMap((x) => [...x.children]).map((c) => ({ id: c.id, cls: String(c.className).slice(0, 60), box: box(c), ids: [...c.querySelectorAll('[id]')].map((e) => e.id).slice(0, 6), parentMod: c.closest('[data-mod]')?.dataset.mod || null })), laySlots: [...s.querySelectorAll('.ui-lay-slot')].map((e) => ({ inRid: e.closest('[data-rid]')?.dataset.rid || null, inRest: !!e.closest('.prop-std-rest'), box: box(e), ids: [...e.querySelectorAll('[id]')].map((x) => x.id).slice(0, 4) })) }; }, [box.toString(), n === '01' ? 'size' : 'layout']);
  console.log(`[b25 ${n}lay] ${JSON.stringify(out)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath(`b25-${n}-layout.png`) });
  /* 29·37·55 grid-picker 줄 열쇠(blk30) 받는 자: 레이아웃 절 rest 에 보이는 덩이 0(숨은 것 = 셈 밖 · 37 grd-valign-group display none 은 따로) */
  expect(out.found, `★${n} 레이아웃 절 있음`).not.toBe(false); expect.soft(out.rest.filter((c) => c.box && c.box.w > 0 && c.box.h > 0).length, `★${n} 레이아웃 rest 보이는 덩이 0 ${JSON.stringify(out.rest)}`).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑦ Component 탭 바깥 선 줄(grd-outline-stroke · mod-stroke-sides) 상자 — e4 «줄은 있으나 안 보임»이 Component 탭을 연 채로도 맞는지(Design 탭에선 숨는 게 맞음) · 29·37·55 */
for (const n of ['29', '37', '55']) {
  test(`⑦ ${n} Component 탭 바깥 선 줄 상자`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
    const tab = await page.evaluate(() => { const t = document.querySelector('#panel-right [data-rp-tab="component"]'); if (t) t.click(); return !!t; });
    await settle(page);
    const out = await page.evaluate((boxSrc) => { const box = eval(boxSrc); const r = document.querySelector('#panel-right [data-rid="grd-outline-stroke"]'); if (!r) return { found: false }; const s = r.closest('.prop-section'); return { found: true, row: box(r), sec: box(s), secState: s?.dataset.secState || '', kids: [...r.querySelectorAll('*')].slice(0, 6).map((c) => (c.id || String(c.className).slice(0, 30)) + ':' + JSON.stringify(box(c))), ctls: [...r.querySelectorAll('input,select,button')].map((c) => c.id).slice(0, 6), outlineOn: (() => { const o = document.getElementById('grd-outline-on'); return o ? { checked: o.checked, ariaPressed: o.getAttribute('aria-pressed'), tag: o.tagName, type: o.type || '' } : null; })(), uiStroke: [...document.querySelectorAll('#panel-right .ui-stroke')].map((u) => ({ box: box(u), inRid: u.closest('[data-rid]')?.dataset.rid || null, sec: u.closest('.prop-section')?.dataset.secState || null, ids: [...u.querySelectorAll('[id]')].map((x) => x.id).slice(0, 4) })) }; }, box.toString());
    console.log(`[b29 outline ${n}] tab=${tab} ${JSON.stringify(out)}`);
    /* 양성(대성 261227): 바깥 선 켬(#grd-outline-on 누름) → 다시 그린 뒤 grd-outline-stroke 줄 = .ui-stroke 듦 · 높이 > 0 · 조작 ≥ 1 */
    const on = await page.evaluate(() => { const o = document.getElementById('grd-outline-on'); if (!o) return null; o.click(); return true; });
    await settle(page);
    await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click());
    await settle(page);
    const out2 = await page.evaluate((boxSrc) => { const box = eval(boxSrc); const r = document.querySelector('#panel-right [data-rid="grd-outline-stroke"]'); const o = document.getElementById('grd-outline-on'); return { found: !!r, row: box(r), ctls: r ? [...r.querySelectorAll('input,select,button')].filter((c) => c.getBoundingClientRect().width > 0).map((c) => c.id).slice(0, 6) : [], hasUi: !!r?.querySelector('.ui-stroke'), on: o ? { checked: o.checked, ariaPressed: o.getAttribute('aria-pressed') } : null }; }, box.toString());
    console.log(`[b29 outline ${n} 켬] clicked=${on} ${JSON.stringify(out2)}`);
    expect.soft(on, '전제: #grd-outline-on 있음').toBe(true);
    expect.soft(out2.found && out2.hasUi && out2.row.h > 0 && out2.ctls.length >= 1, `★${n} 바깥 선 켬 = 줄에 .ui-stroke · 높이 > 0 · 조작 ≥ 1 ${JSON.stringify(out2)}`).toBe(true);
    await page.locator('#panel-right').screenshot({ path: shotPath(`b29-outline-${n}.png`) });
    expect.soft(tab, '전제: Component 탭 단추').toBe(true);
    /* 끔 = 빈 줄이 상태(prop-grid.js:3028 바깥 선 켤 때만 .ui-stroke · 까닭 stateWhy) → 단언은 켬 양성에서 */
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ⑤′ 깃발 chart 끔 = 출시판 그대로(13f129c94 탑-b · 끔 길 손 0): 조각 하나 = 크기·밀어내기 칸 그림 + disabled + title · 둘 = 산 칸 · Component 탭 */
test('⑤′ 32 원 조각 하나/둘 — chart 끔', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '32');
  await page.evaluate(() => { window.dstdApply.FAMILY.chart = false; });
  const setVals = (vals) => page.evaluate((v) => { const b = window.__u3T; b.dataset.chartType = 'pie'; const it = JSON.parse(b.dataset.items || '[]'); while (it.length < v.length) it.push({ ...(it[0] || {}), label: 'S' + it.length }); it.forEach((x, i) => { x.value = i < v.length ? v[i] : 0; }); b.dataset.items = JSON.stringify(it); window.renderGraph(b); window.__u3Last = undefined; window.openPanelForBlock(b); }, vals);
  const pick0 = async () => { await settle(page); await page.evaluate(() => { const s = document.querySelector('#panel-right [data-slice-index="0"]'); if (s && !s.classList.contains('active')) s.click(); }); await settle(page); await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page); };
  const read = () => page.evaluate((boxSrc) => { const box = eval(boxSrc); return { flag: window.dstdApply.FAMILY.chart, f: ['grb-pie-grow-number', 'grb-pie-pull-number'].map((id) => { const e = document.getElementById(id); return { id, el: box(e), dis: e ? e.disabled : null, title: e ? e.getAttribute('title') : null }; }) }; }, box.toString());
  await setVals([10]); await pick0(); const one = await read();
  await setVals([10, 20]); await pick0(); const two = await read();
  console.log(`[b29 32solo끔] 하나 ${JSON.stringify(one)} · 둘 ${JSON.stringify(two)}`);
  const drawn = (x) => !!(x.el && x.el.w > 0 && x.el.h > 0);
  expect.soft(one.flag, '전제: chart 끔').toBe(false);
  expect.soft(one.f.every((x) => drawn(x) && x.dis && !!x.title), `★끔 조각 하나 = 막힌 칸 + title 그대로 ${JSON.stringify(one.f)}`).toBe(true);
  expect.soft(two.f.every((x) => drawn(x) && !x.dis), `★끔 조각 둘 = 산 칸 ${JSON.stringify(two.f)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
