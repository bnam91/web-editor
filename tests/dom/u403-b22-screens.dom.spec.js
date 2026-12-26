/* U403 blk22 켬 화면(지디·대성 261227 청) — ⓔ10 72 여럿 고름 Appearance(표준 corners 모듈): opacity·corners 바꾸면 고른 블럭 «다» 바뀜 · ⓔ6 29 크기 줄 0-0 Width · 0-1 Fixed/Fill(#grd-width-mode) · ⓔ9 70 export 절 표준 · 1440×900 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const shotPath = (f) => (process.env.U403_PNG ? require('path').join(process.env.U403_PNG, f) : test.info().outputPath(f));
const settle = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const s = window.__u3Last === h; window.__u3Last = h; return s; }, null, { polling: 'raf', timeout: 30000 });
test.use({ viewport: { width: 1440, height: 900 } });
const wmode = (page) => page.evaluate(() => { const e = document.querySelectorAll('#panel-right #grd-width-mode'); const row = e[0]?.closest('[data-rid]'); const s01 = row && row.querySelector('.slot[data-k$=":0-1"]'); return { n: e.length, rid: row?.dataset.rid || null, k: e[0]?.closest('.slot[data-k]')?.dataset.k || null, vis: !!(e[0] && e[0].getBoundingClientRect().width > 0), s01: s01 ? { empty: 'stdEmpty' in s01.dataset, w: Math.round(s01.getBoundingClientRect().width) } : null }; });

test('ⓔ10 72 여럿 고름 — opacity·corners 고른 블럭 다 바뀜', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page);
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = true; }); document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.addTextBlock('h2'); window.addTextBlock('body'); const t = [...document.querySelectorAll('#canvas .text-block')]; window.__a = t[t.length - 2]; window.__b = t[t.length - 1]; window.deselectAll?.(); });
  const ctr = (k) => page.evaluate((x) => { const r = window[x].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, k);
  const [ax, ay] = await ctr('__a'); await page.mouse.click(ax, ay);
  const [bx, by] = await ctr('__b'); await page.keyboard.down('Shift'); await page.mouse.click(bx, by); await page.keyboard.up('Shift');
  await settle(page);
  const read = () => page.evaluate(() => [window.__a, window.__b].map((b) => ({ op: window.readBlockOpacity?.(b) ?? null, rad: getComputedStyle(b).borderTopLeftRadius, sel: b.classList.contains('selected') })));
  const before = await read();
  const info = await page.evaluate(() => { const ap = document.querySelector('#panel-right [data-sec="appearance"]'); return { ap: !!ap, std: !!(ap && (ap.closest('[data-std-doc]') || ap.querySelector('.prop-std'))), ids: ap ? [...ap.querySelectorAll('input[id]')].map((e) => e.id) : [], multi: !!document.querySelector('#panel-right .prop-multisel, #panel-right [data-multi]') }; });
  console.log(`[b22 72] 앞 ${JSON.stringify(before)} · ${JSON.stringify(info)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath('b22-72-panel.png') });
  const setNum = (re, v) => page.evaluate(([r, val]) => { const ap = document.querySelector('#panel-right [data-sec="appearance"]'); const e = ap && [...ap.querySelectorAll('input[id]')].find((x) => new RegExp(r).test(x.id) && x.type !== 'range' && x.getClientRects().length); if (!e) return null; e.focus(); e.value = String(val); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); return e.id; }, [re, v]);
  const opId = await setNum('opacity|-op', 40);
  const radId = await setNum('radius', 12);
  const after = await read();
  console.log(`[b22 72] 칸 op=${opId} rad=${radId} · 뒤 ${JSON.stringify(after)}`);
  expect.soft(before.every((x) => x.sel), '전제: 둘 다 고름').toBe(true);
  expect.soft(opId, 'Appearance 불투명도 칸 있음').not.toBeNull();
  expect.soft(after.every((x) => x.op === 40), `★opacity 40 = 고른 블럭 다(${JSON.stringify(after.map((x) => x.op))})`).toBe(true);
  /* 대성·지디 261227 판: 앱 여럿 고름 = Opacity 만(prop-multisel.js:289 radius 안 넘김) → 카탈로그 corners not 72 · 칸 없음이 맞음(꺼진 칸 0) · 있으면 둘 다 바뀌어야 */
  if (radId) expect.soft(after.every((x) => x.rad === '12px'), `★corners 칸이 있으면 12 = 고른 블럭 다(${JSON.stringify(after.map((x) => x.rad))})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('ⓔ6 29 크기 줄 — 0-0 Width · 0-1 Fixed/Fill', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '29');
  const r = await page.evaluate(() => { const row = document.querySelector('#panel-right .prop-std [data-rid="dimensions"]'); if (!row) return { row: false }; const sl = [...row.querySelectorAll('.slot')].map((s) => ({ k: s.dataset.k, ids: [...s.querySelectorAll('[id]')].map((e) => e.id).slice(0, 4), txt: s.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), icon: !!s.querySelector('svg, .prop-icon, .ui-icon') })); row.setAttribute('data-u3-pick', 'dim'); return { row: true, sl, mode01: !!row.querySelector('.slot[data-k$="0-1"] #grd-width-mode') }; });
  console.log(`[b22 29] ${JSON.stringify(r)}`);
  if (r.row) await page.locator('#panel-right [data-u3-pick="dim"]').screenshot({ path: shotPath('b22-29-dim.png') });
  /* 지디 261227 (나): 344(현빈 11612) inline sizing = Width 칸 끝 → #grd-width-mode ∈ 0-0 · 같은 id 한 벌 · 0-1 빈 표준 칸 0(문서에서 뺌) */
  const m = await wmode(page);
  console.log(`[b26 29] ${JSON.stringify(m)}`);
  expect.soft(m.n === 1 && m.vis && /^dimensions(-w)?$/.test(m.rid || '') && /:0-0$/.test(m.k || ''), `★29 #grd-width-mode ∈ dimensions(-w) 0-0 · 한 벌 · 보임 ${JSON.stringify(m)}`).toBe(true);
  expect.soft(!(m.s01 && m.s01.empty && m.s01.w > 0), `★29 0-1 빈 표준 칸 안 남김 ${JSON.stringify(m.s01)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('ⓔ9 70 export 절 표준', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '70');
  const r = await page.evaluate(() => { const s = [...document.querySelectorAll('#panel-right .prop-section')].find((x) => /export/i.test(x.dataset.sec + ' ' + (x.dataset.stdDoc || '') + ' ' + (x.querySelector('.prop-section-title')?.textContent || ''))); if (!s) return { sec: false }; s.setAttribute('data-u3-pick', 'exp'); return { sec: true, dsec: s.dataset.sec, doc: s.dataset.stdDoc || s.closest('[data-std-doc]')?.dataset.stdDoc || null, std: !!s.querySelector('.prop-std'), rows: s.querySelectorAll('.prop-std [data-rid]').length }; });
  console.log(`[b22 70] ${JSON.stringify(r)}`);
  if (r.sec) await page.locator('#panel-right [data-u3-pick="exp"]').screenshot({ path: shotPath('b22-70-export.png') });
  expect.soft(r.sec && r.std && !!r.doc, '★70 export 절 표준(data-std-doc + .prop-std)').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* blk23 덧(대성 261227): ⓔ2 20 몸 ＋(#icb-fill-add) 누르면 칠 생김 · 머리 접기(#icb-fill-toggle) aria-expanded 뒤집힘 · ⓒ13 늦은 Stroke 절 머리 접기 · ⓓ43 Component line-host = sec-content 끝(#cmp-img-scale-num 뒤) */
test('ⓔ2 20 몸 ＋ · 머리 접기', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '20');
  const st0 = await page.evaluate(() => ({ add: !!document.querySelector('#panel-right #icb-fill-add')?.getClientRects().length, tog: document.querySelector('#panel-right #icb-fill-toggle')?.getAttribute('aria-expanded') ?? null, col: !!document.querySelector('#panel-right [data-sec="fill"] .prop-color-field')?.getClientRects().length }));
  if (st0.add) { await page.locator('#panel-right #icb-fill-add').click(); await settle(page); }
  const st1 = await page.evaluate(() => ({ add: !!document.querySelector('#panel-right #icb-fill-add')?.getClientRects().length, col: !!document.querySelector('#panel-right [data-sec="fill"] .prop-color-field')?.getClientRects().length }));
  let t2 = null; if (st0.tog != null) { await page.locator('#panel-right #icb-fill-toggle').click(); t2 = await page.evaluate(() => document.querySelector('#panel-right #icb-fill-toggle')?.getAttribute('aria-expanded')); }
  console.log(`[b22 20] 앞 ${JSON.stringify(st0)} · ＋ 뒤 ${JSON.stringify(st1)} · 접기 뒤 ${t2}`);
  await page.locator('#panel-right').screenshot({ path: shotPath('b23-20-panel.png') });
  expect.soft(st0.add && !st0.col, '★20 칠 없음 = 몸 ＋ 보임 · 색 칸 없음').toBe(true);
  expect.soft(st1.col && !st1.add, '★20 ＋ 누름 = 색 칸 생김 · ＋ 사라짐').toBe(true);
  expect.soft(st0.tog != null && t2 !== st0.tog, `★20 머리 접기 aria-expanded 뒤집힘(${st0.tog}→${t2})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('ⓒ13 Stroke 머리 접기 · ⓓ43 line-host 차례', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '13');
  const s13 = await page.evaluate(() => { const s = document.querySelector('#panel-right #lnr-stroke-section'); return { sec: !!s, fold: !!(s && s.querySelector('.prop-sec-head .ui-fold, .prop-section-title-row .ui-fold')) }; });
  await openBlock(page, '43');
  await page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click());
  await page.waitForFunction(() => !!document.querySelector('#panel-right [data-sec="content"]'), null, { timeout: 5000 }).catch(() => {});
  const s43 = await page.evaluate(() => { const c = document.querySelector('#panel-right [data-sec="content"]'); const lh = document.querySelector('#panel-right [data-rid="line-host"], #panel-right #line-host, #panel-right .line-host'); const sc = document.querySelector('#panel-right [data-rid="cmp-img-scale-num"], #panel-right #cmp-img-scale-num'); return { content: !!c, lh: !!lh, inContent: !!(c && lh && c.contains(lh)), afterScale: !!(lh && sc && (sc.compareDocumentPosition(lh) & Node.DOCUMENT_POSITION_FOLLOWING)), lineHead: [...document.querySelectorAll('#panel-right .prop-section')].filter((x) => x.getClientRects().length).map((x) => x.dataset.sec) }; });
  console.log(`[b22 13] ${JSON.stringify(s13)} · [b22 43] ${JSON.stringify(s43)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath('b23-43-comp.png') });
  expect.soft(s13.sec && s13.fold, '★13 늦은 Stroke 절 머리 접기').toBe(true);
  expect.soft(s43.inContent && s43.afterScale, '★43 line-host = content 절 안 · #cmp-img-scale-num 뒤').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* blk24 덧(대성 261227 ⓔ7·8·5): 모듈 줄(data-mod) 노드째 — 01·09·22·66 Stroke/Appearance 모듈 줄이 표준 줄 안 · 보임 · 한 벌 + 스샷 / 32·46 part-color = 부위 줄 */
for (const n of ['01', '09', '22', '66', '29', '55', '37']) test(`ⓔ7·8 ${n} 모듈 줄 노드째`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const r = await page.evaluate(() => { const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec="stroke"], #panel-right .prop-section[data-sec="appearance"]')].filter((s) => s.getClientRects().length);
    return secs.map((s) => { s.setAttribute('data-u3-mod', s.dataset.sec); const mods = [...s.querySelectorAll('[data-mod]')]; return { sec: s.dataset.sec, std: !!s.querySelector('.prop-std'), mods: mods.map((m) => ({ mod: m.dataset.mod, vis: !!m.getClientRects().length, inStd: !!m.closest('.prop-std'), rid: m.closest('[data-rid]')?.dataset.rid || null })), dupIds: (() => { const ids = [...s.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 4); })() }; }); });
  console.log(`[b24 ${n}] ${JSON.stringify(r)}`);
  for (const s of ['stroke', 'appearance']) { const l = page.locator(`#panel-right [data-u3-mod="${s}"]`); if (await l.count()) await l.first().screenshot({ path: shotPath(`b24-${n}-${s}.png`) }); }
  expect.soft(r.every((s) => s.dupIds.length === 0), `★${n} 같은 id 두 벌 0 ${JSON.stringify(r.map((s) => s.dupIds))}`).toBe(true);
  expect.soft(r.every((s) => s.mods.every((m) => !m.vis || m.inStd)), `★${n} 보이는 모듈 줄 = 표준 줄 안`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const n of ['32', '46']) test(`ⓔ5 ${n} part-color 부위 줄`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const r = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std [data-rid]')].filter((e) => e.getClientRects().length).map((e) => e.dataset.rid).filter((x) => /bar|fill|area|grid|cell|dot|center|part|color/i.test(x)));
  console.log(`[b24 ${n} parts] ${JSON.stringify(r)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath(`b24-${n}-panel.png`) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 32 Effects 막힌 ＋(지디 261227 판 = 꺼진 칸 0): 깃발 켬 · 원 아닌 32 = Effects 머리 ＋ 안 그림(막힌 ＋ 0) · 원으로 바꿈(chartType pie → renderGraph → 다시 그림) = ＋ 산 단추 또는 효과 줄 */
test('32 Effects 막힌 ＋ — 원 아님 = 없음 · 원 = 삶', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '32');
  const fx = () => page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="effects"]'); const b = s && s.querySelector('.prop-fx-add-btn'); return { sec: !!(s && s.getClientRects().length), type: window.__u3T.dataset.chartType || '(기본)', add: !!(b && b.getClientRects().length), dis: b ? (b.disabled || b.getAttribute('aria-disabled') === 'true') : null, rows: s ? s.querySelectorAll('[data-fx], .prop-fx-row, [id^="grb-fx-"]').length : 0 }; });
  const a = await fx();
  await page.evaluate(() => { const b = window.__u3T; b.dataset.chartType = 'pie'; window.renderGraph(b); window.__u3Last = undefined; window.openPanelForBlock(b); });
  await settle(page);
  const b = await fx();
  console.log(`[b24 32fx] 원 아님 ${JSON.stringify(a)} · 원 ${JSON.stringify(b)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath('b24-32-fx-pie.png') });
  expect.soft(!(a.add && a.dis), `★32 원 아님 = 막힌 ＋ 안 그림(꺼진 칸 0) ${JSON.stringify(a)}`).toBe(true);
  expect.soft((b.add && !b.dis) || b.rows > 0, `★32 원 = ＋ 산 단추 또는 효과 줄 ${JSON.stringify(b)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 32 원 조각 하나/둘(지디 261227 같은 판): 깃발 켬 · 값 > 0 조각 하나 = 크기·밀어내기 칸(#grb-pie-grow-number·#grb-pie-pull-number) 안 그림(막힌 칸 0) · 둘 이상 = 산 칸 */
test('32 원 조각 하나 = 크기·밀어내기 칸 없음 · 둘 = 삶', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '32');
  const setVals = (vals) => page.evaluate((v) => { const b = window.__u3T; b.dataset.chartType = 'pie'; const it = JSON.parse(b.dataset.items || '[]'); while (it.length < v.length) it.push({ ...(it[0] || {}), label: 'S' + it.length }); v.forEach((x, i) => { it[i].value = x; }); b.dataset.items = JSON.stringify(it.slice(0, Math.max(v.length, it.length))); window.renderGraph(b); window.__u3Last = undefined; window.openPanelForBlock(b); }, vals);
  const pick0 = async () => { const s = page.locator('#panel-right [data-slice-index="0"]'); if (await s.count()) { if (!(await s.first().evaluate((e) => e.classList.contains('active')))) await s.first().click(); } await settle(page); };
  const read = () => page.evaluate(() => ['grb-pie-grow-number', 'grb-pie-pull-number'].map((id) => { const e = document.getElementById(id); return { id, has: !!(e && e.getClientRects().length), dis: e ? e.disabled : null, title: e ? e.getAttribute('title') : null }; }));
  const n = await page.evaluate(() => JSON.parse(window.__u3T.dataset.items || '[]').length);
  await setVals([10, ...Array(Math.max(0, n - 1)).fill(0)]); await settle(page); await pick0(); const one = await read();
  await setVals([10, 20, ...Array(Math.max(0, n - 2)).fill(0)]); await settle(page); await pick0(); const two = await read();
  console.log(`[b24 32solo] 조각 하나 ${JSON.stringify(one)} · 둘 ${JSON.stringify(two)}`);
  await page.locator('#panel-right').screenshot({ path: shotPath('b24-32-pie-two.png') });
  expect.soft(one.every((x) => !x.has || !x.dis), `★32 조각 하나 = 막힌 칸 안 그림(꺼진 칸 0) ${JSON.stringify(one)}`).toBe(true);
  expect.soft(two.every((x) => x.has && !x.dis), `★32 조각 둘 = 산 칸 ${JSON.stringify(two)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* blk28 (나)(대성 261227): 37·55 도 inline 크기 = dimensions-w 줄 0-0 W 칸 + 칸 끝 #grd-width-mode · 한 벌 · 0-1 칸 0 */
for (const n of ['37', '55']) {
  test(`${n} width-mode = dimensions-w 0-0`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
    const m = await wmode(page);
    console.log(`[b28 ${n}] ${JSON.stringify(m)}`);
    expect.soft(m.n === 1 && m.vis && /^dimensions(-w)?$/.test(m.rid || '') && /:0-0$/.test(m.k || ''), `★${n} #grd-width-mode ∈ dimensions(-w) 0-0 · 한 벌 · 보임 ${JSON.stringify(m)}`).toBe(true);
    expect.soft(!(m.s01 && m.s01.empty && m.s01.w > 0), `★${n} 0-1 빈 표준 칸 안 남김 ${JSON.stringify(m.s01)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
