/* u403-g4-59-burst — U403 G4 59 Burst 절: 톱니 4 칸(teeth·depth·round·ring) Component 탭 표준 절 section-component-59@main 안 · 값 반영 · 비톱니엔 절 없음 · ★ 추가 = kind 첫 칸(59·73)(시험 손 · 앱 코드 손 0)
 * 고침 = e14fca226 js/dstd/bridge/sticker.js 59 'special:Burst' 4 칸 · FAV(stk-fav-add = kind 첫 칸) · 73 kind FAV
 * 장면: S3 boot → openBlock('59')(깃발 다 켬) → Component 탭 → 앱 모양 단추 #stk-shape-group [data-shape="burst"] 누름(prop-sticker.js:727~787 · 패널 통째 다시 그림) → openPanelForBlock 다시
 * 기대 rid = 돌 때 앱 js/dstd/sections.js section-component-59@main 의 special:Burst 머리 다음 줄들 · 앱 노드 id = 돌 때 bridge/sticker.js 59 sec['special:Burst'] 값(하드코딩 0)
 * 양성: bootApp overlay 로 sticker.js 에서 59 'special:Burst' 한 줄만 걷음 → 같은 단언(check2)이 빨 — test.fail · 전제·pageerror 0 먼저 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const BR = '/js/dstd/bridge/sticker.js';
const DOC59 = 'section-component-59@main';
const BURST_RE = /\n[ \t]*'special:Burst': \{[^}]*\},[^\n]*/;   // 59 Burst 줄 하나(줄 끝 주석째)

test.use({ viewport: { width: 1600, height: 1400 } });

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300)))));
const errsOf = (errs) => errs.filter((e) => !/ResizeObserver/.test(e));

/* 톱니로 — 앱 모양 단추를 사람 누름 사건으로 · 돌림 = 누른 뒤 dataset.shape */
async function toBurst(page) {
  await tab(page, 'component');
  const shape = await page.evaluate(() => {
    const b = document.querySelector('#panel-right #stk-shape-group .prop-align-btn[data-shape="burst"]');
    if (!b) return '(단추 없음)';
    b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
    return window.__u3T.dataset.shape;
  });
  await page.evaluate(() => window.openPanelForBlock(window.__u3T));
  await settle(page);
  const tb = await tab(page, 'component');
  return { shape, tb };
}

/* 잼(단언 0) — 문서 rid · 다리 노드 · 그 절·줄 사실 */
async function measure(page) {
  return page.evaluate(async (DOC) => {
    const docs = (await import('/js/dstd/sections.js')).default, br = (await import('/js/dstd/bridge/sticker.js')).default;
    const rows = docs[DOC]?.rows || [], i = rows.findIndex((r) => r.kind === 'sec' && r.state === 'special:Burst');
    const rids = [];
    if (i >= 0) for (const r of rows.slice(i + 1)) { if (r.kind === 'sec') break; if (r.kind !== 'sub' && r.rid) rids.push(r.rid); }
    const map = br.byBlock.find((b) => b.block === '59')?.sec?.['special:Burst'] || {};
    const ids = rids.map((rid) => { const k = Object.keys(map).find((x) => x === rid || x.startsWith(rid + ':')); const v = k ? map[k] : null; return Array.isArray(v) ? v[0] : v; });
    const pr = document.getElementById('panel-right');
    const sec = [...pr.querySelectorAll('.prop-section[data-sec-state="special:Burst"]')].find((s) => s.getClientRects().length) || pr.querySelector('.prop-section[data-sec-state="special:Burst"]');
    const one = (rid, id) => {
      const row = sec && [...sec.querySelectorAll('[data-rid]')].find((e) => e.dataset.rid === rid);
      const n = id && pr.querySelector('#' + CSS.escape(id));
      return { rid, id, row: !!row, inRow: !!row && !!n && row.contains(n), vis: !!n && n.getClientRects().length > 0,
        dim: !!row && (row.matches('[data-std-dim],[data-std-empty]') || !!row.querySelector('[data-std-dim],[data-std-empty]')),
        rest: !!n && !!n.closest('.prop-std-rest, .prop-std-drop') };
    };
    return { rids, ids, doc: sec ? sec.dataset.stdDoc || '' : null, secTab: sec ? sec.dataset.secTab || '' : null, secVis: !!sec && sec.getClientRects().length > 0, cells: rids.map((r, k) => one(r, ids[k])),
      anyBurstNode: !!pr.querySelector('[id^="stk-burst-"]'), shape: window.__u3T?.dataset.shape || '' };
  }, DOC59);
}

/* 단언 2 — 본 시험·양성 같은 자 */
function check2(m, errs) {
  const J = JSON.stringify(m);
  expect.soft(m.rids.length, `문서 ${DOC59} special:Burst 줄 수 · 기대 4 · 실제 ${m.rids.length} · ${J}`).toBe(4);
  expect.soft(m.rids.map((r, k) => [/teeth/, /depth/, /round/, /ring/][k]?.test(r) || false), `rid 차례 teeth·depth·round·ring · 실제 ${JSON.stringify(m.rids)}`).toEqual([true, true, true, true]);
  expect.soft([m.doc, m.secTab !== 'design', m.secVis], `Burst 절 data-std-doc·Component 탭·보임 · 기대 [${DOC59}, true, true] · 실제 ${JSON.stringify([m.doc, m.secTab, m.secVis])}`).toEqual([DOC59, true, true]);
  for (const c of m.cells) expect.soft([c.row, c.inRow, c.vis, c.dim, c.rest], `줄 ${c.rid}(#${c.id}) [줄 있음, 노드 줄 안, 보임, 흐림, rest/drop] · 기대 [true,true,true,false,false] · 실제 ${JSON.stringify([c.row, c.inRow, c.vis, c.dim, c.rest])}`).toEqual([true, true, true, false, false]);
  expect.soft(errsOf(errs), `pageerror · 기대 0`).toEqual([]);
}

test('G4 59 Burst — 4 칸 Component 탭 표준 절 · 흐림 0 · rest 0', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await boot(page);
  await openBlock(page, '59');
  const b = await toBurst(page);
  expect(b, `[전제] 톱니 모양·Component 탭 · 기대 {burst,true}`).toEqual({ shape: 'burst', tb: true });
  check2(await measure(page), errs);
});

test('G4 59 Burst — 칸마다 값 바꾸면 블럭 바뀜', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await boot(page);
  await openBlock(page, '59');
  expect((await toBurst(page)).shape, '[전제] 톱니').toBe('burst');
  const m = await measure(page);
  expect(m.ids.filter(Boolean).length, `[전제] 다리 노드 4 · ${JSON.stringify(m.ids)}`).toBe(4);
  for (const id of m.ids) {
    const r = await page.evaluate((id) => {
      const b = window.__u3T, before = b.outerHTML, ds0 = JSON.stringify(b.dataset);
      const el = document.querySelector('#panel-right #' + CSS.escape(id));
      if (!el) return { id, miss: true };
      if (el.type === 'checkbox') el.click();   // click = 켬·끔 + change
      else {
        const lo = Number(el.min), hi = Number(el.max), cur = Number(el.value);
        el.value = String(cur + 1 <= hi ? cur + 1 : Math.max(lo, cur - 1));
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return { id, miss: false, val: el.type === 'checkbox' ? el.checked : el.value, html: before !== b.outerHTML, ds: ds0 !== JSON.stringify(b.dataset) };
    }, id);
    await settle(page);
    expect.soft([r.miss, r.html, r.ds], `#${id} 바꿈(${r.val}) → [노드 없음, 블럭 outerHTML 바뀜, dataset 바뀜] · 기대 [false,true,true]`).toEqual([false, true, true]);
  }
  expect.soft(errsOf(errs), 'pageerror · 기대 0').toEqual([]);
});

test('G4 59 비톱니(기본 모양) — Burst 절 없음', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  await openBlock(page, '59');
  expect(await tab(page, 'component'), '[전제] Component 탭').toBe(true);
  const m = await measure(page);
  expect(m.shape, `[전제] 기본 모양 ≠ burst`).not.toBe('burst');
  expect.soft([m.doc, m.anyBurstNode], `Burst 절·#stk-burst-* · 기대 [null(절 없음), false] · 실제 ${JSON.stringify([m.doc, m.anyBurstNode])}`).toEqual([null, false]);
  expect.soft(errsOf(errs), 'pageerror · 기대 0').toEqual([]);
});

for (const n of ['59', '73']) {
  test(`G4 ${n} ★ 추가 #stk-fav-add = Component kind 첫 칸`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await boot(page);
    await openBlock(page, n);
    expect(await tab(page, 'component'), '[전제] Component 탭').toBe(true);
    const r = await page.evaluate((doc) => {
      const pr = document.getElementById('panel-right');
      const k = [...pr.querySelectorAll('.prop-section[data-sec-state="kind"]')].find((s) => s.dataset.stdDoc === doc);
      const row = k && k.querySelector('[data-rid]'), slot = row && (row.querySelector('.slot[data-k]') || row);
      const fav = pr.querySelector('#stk-fav-add');
      return { kind: !!k, firstRid: row ? row.dataset.rid : null, inFirst: !!slot && !!fav && slot.contains(fav), vis: !!fav && fav.getClientRects().length > 0, rest: !!fav && !!fav.closest('.prop-std-rest, .prop-std-drop') };
    }, `section-component-${n}@main`);
    expect.soft(r, `kind 절(${n}) 첫 줄·첫 칸 = #stk-fav-add`).toEqual({ kind: true, firstRid: 'stk-fav-add', inFirst: true, vis: true, rest: false });
    expect.soft(errsOf(errs), 'pageerror · 기대 0').toEqual([]);
  });
}

test('[양성] 다리 59 special:Burst 걷음 → 단언 2 빨', async ({ page }) => {
  test.fail();
  test.setTimeout(120000);
  const src = fs.readFileSync(path.join(ROOT, BR), 'utf8');
  const body = src.replace(BURST_RE, '');
  const errs = await bootApp(page, { overlay: new Map([[BR, Buffer.from(body)]]) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  const served = await page.evaluate(async (p) => (await (await fetch(p)).text()), BR);
  await openBlock(page, '59');
  const b = await toBurst(page);
  const m = await measure(page);
  /* 전제가 안 서면 단언 없이 return → test.fail 이 «통과했다» 빨(헛빨 막음) */
  const pre = { srcHad: BURST_RE.test(src), servedGone: !served.includes("'special:Burst'"), shape: b.shape, tb: b.tb, rids: m.rids.length, burstNode: m.anyBurstNode, errs: errsOf(errs).length };
  if (!pre.srcHad || !pre.servedGone || pre.shape !== 'burst' || pre.tb !== true || pre.rids !== 4 || !pre.burstNode || pre.errs) {
    console.log(`[양성 전제 깨짐 · 무효 → test.fail 빨] ${JSON.stringify(pre)}`);
    return;
  }
  console.log(`[양성] Burst 줄 걷음 · ${JSON.stringify({ doc: m.doc, cells: m.cells })}`);
  check2(m, errs);
});
