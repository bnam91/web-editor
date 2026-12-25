/* frame-grid-9470-cellpanel-dim-7.dom.spec.js — ⑦ 새 그리드 칸 패널 «흐림 + 까닭 · 숨김 0»(goal ⑦ · DESIGN-⑦ Q2·Q3 판 · 대성 261209 · 빨강 먼저) · 시험 = 샤샤
 *   기대(칸 고름 = 97 꼴 진짜 클릭 둘):
 *   C1 Position X/Y(#ss-pos-x/-y) = 같은 id · 보임 · disabled · 까닭 «칸 자리는 그리드 열·행이 정해요»(제 title 또는 감싼 칸 title)
 *   C2 W/H(#ss-width-num/-height-num) = 보임 · disabled · 값 = 그려진 칸 크기(offsetWidth/Height 반올림) · 까닭 «칸 크기는 열 너비·행 높이로 정해요» · ★뜻 바뀜(#254 지디 판): Dimensions 끝 = 사슬(#ss-ratio) 아님 → 산 📌(#ss-pin-btn · data-height-pin) — 호스트도 같음
 *   C3 회전 줄(#ss-rotate-deg · 90° · 반전 둘) = 보임 · 다 막힘 · 까닭 «칸은 돌릴 수 없어요»
 *   C4 Template 펼침 단추(#ss-tpl-toggle) = 보임 · disabled · 까닭 «칸 하나는 템플릿이 되지 않아요»
 *   C5 값 바꿀 길 0(★막힌 칸 꼴 갈음 · 지디 판 · 근거 14955 301138ad3·d25f7ee08 = native disabled 0 → readonly + aria-disabled + title · 초점은 받아도 됨: 막힌 칸마다 넷 다 AND) — 위 칸들 진짜 클릭·입력(포커스 가면)·끌기(scrub)·90°·반전·사슬·펼침 눌러도 칸·호스트 dataset·style·크기 무변 · Template 몸 접힌 채
 *   H1 [지킴] 호스트 고름 = 같은 칸들 다 산(disabled·aria-disabled 0 · 칸 까닭 글 0)
 *   바탕 = nk f3ccc3925(_forCell 이 position·size·template 숨김 = 빨강 기대) · 초록 = ⑦-0(S0-2 rot why) 뒤 네갭 ⑦ 커밋
 * ⛔고정 대기 0 · 공유 하네스 손 0 · 인텔 = 문법만(판은 대성 줄) */
const { test, expect } = require('@playwright/test');
const { bootApp, openPos } = require('./_root-harness.js');

const WHY = { xy: 'Cell position is set by the grid columns and rows', size: 'Cell size is set by column width and row height', rot: "Cells can't be rotated", tpl: "A single cell can't be a template" };  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
const IDS = { xy: ['ss-pos-x', 'ss-pos-y'], size: ['ss-width-num', 'ss-height-num'], rot: ['ss-rotate-deg', 'ss-rotate-90', 'ss-flip-h', 'ss-flip-v'], tpl: ['ss-tpl-toggle'] };
const ALL = Object.values(IDS).flat();
/* #254 지디 판 — Dimensions 끝 칸 = 산 📌(호스트·칸 같음) · 옛 사슬 #ss-ratio 없음 */
const pinEnd = (page) => page.evaluate(() => { const e = document.querySelector('#panel-right #ss-pin-btn'), r = e?.getBoundingClientRect();
  return { pin: !!e && e.textContent.includes('📌') && e.matches('[data-part="end-slot"]'), shown: !!e && e.checkVisibility() && r.width > 0, live: !!e && !e.disabled && e.getAttribute('aria-disabled') !== 'true', chain: !!document.querySelector('#panel-right #ss-ratio') }; });
const PIN_LIVE = { pin: true, shown: true, live: true, chain: false };

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    h.dataset.gridRows = JSON.stringify([{ s: '140px' }]); window.applyFrameGrid(h);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc).map((k) => k.id);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells };
  });
  await settle(page);
  return { errs, ...s };
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
const hostPicked = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return h.classList.contains('selected') && window._activeFrame === h; }, host);
const cellPicked = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return e.classList.contains('fg-cell-selected') || (e.classList.contains('selected') && window._activeFrame === e); }, id);
async function pickHost(page, s) { const p = await ctr(page, s.cells[0]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await hostPicked(page, s.host), '[전제] 첫 클릭 = 호스트').toBe(true); await openPos(page); await frames2(page); }
async function pickCell(page, s) {
  const p = await ctr(page, s.cells[0]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await hostPicked(page, s.host), '[전제] 첫 클릭 = 호스트').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page); expect(await cellPicked(page, s.cells[0]), '[전제] 둘째 클릭 = 칸').toBe(true);
  await openPos(page); await frames2(page);
}

/* 칸마다: 있음 · 보임(checkVisibility 셋 + 크기) · 막힘(disabled 또는 aria-disabled) · 까닭 = 제 title + 조상 title(패널 안) 모음 · 값 */
const read = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => {
  const e = document.querySelector(`#panel-right #${id}`);
  if (!e) return [id, { here: false }];
  const r = e.getBoundingClientRect(); const ts = [];
  for (let a = e; a && a.id !== 'panel-right'; a = a.parentElement) if (a.title) ts.push(a.title);
  return [id, { here: true, shown: e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && r.width > 0 && r.height > 0,
    off: e.disabled === true || e.getAttribute('aria-disabled') === 'true', why: ts.join(' | '), value: e.value ?? null }];
})), ids);

test('C1~C4 칸 고름 = Position X/Y · W/H · 사슬 · 회전 줄 · Template 단추 = 보임 + 막힘 + 까닭 · W/H 값 = 그려진 칸 크기', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s);
  const got = await read(page, ALL);
  const box = await page.evaluate((id) => { const e = document.getElementById(id); return { w: Math.round(e.offsetWidth), h: Math.round(e.offsetHeight) }; }, s.cells[0]);
  const want = {}; const have = {};
  for (const [k, ids] of Object.entries(IDS)) for (const id of ids) {
    const why = WHY[k];
    have[id] = { here: got[id].here, shown: !!got[id].shown, off: !!got[id].off, why: (got[id].why || '').includes(why) };
    want[id] = { here: true, shown: true, off: true, why: true };
  }
  expect(have, 'C1~C4 칸마다 { 있음 · 보임 · 막힘 · 까닭 }').toEqual(want);
  expect({ w: +got['ss-width-num'].value, h: +got['ss-height-num'].value }, 'C2 W/H 값 = 그려진 칸 크기').toEqual(box);
  expect(await pinEnd(page), 'C3 칸 Dimensions 끝 = 산 📌(#254 지디 판 · 뜻 바뀜 · 옛 흐린 사슬 0)').toEqual(PIN_LIVE);
  expect(s.errs).toEqual([]);
});

test('C5 칸 고름 = 막힌 칸 눌러도·쳐도·끌어도 칸·호스트 무변 · Template 몸 접힌 채', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s);
  const snap = () => page.evaluate(({ host, cell }) => Object.fromEntries([host, cell].map((id) => { const e = document.getElementById(id); return [id, { ds: { ...e.dataset }, css: e.style.cssText, w: e.offsetWidth, h: e.offsetHeight }]; })), { host: s.host, cell: s.cells[0] });
  const before = await snap();
  const tried = [];
  const here = async (sel) => { const l = page.locator(`#panel-right ${sel}`).first(); if (!(await l.count())) return null; await l.scrollIntoViewIfNeeded().catch(() => null); return l.boundingBox(); };
  for (const id of [...IDS.xy, ...IDS.size, 'ss-rotate-deg']) {   // 진짜 클릭 · 포커스 갔을 때만 침(안 간 채 치면 캔버스 단축키로 샘 = 시험 탓 빨강)
    const r = await here(`#${id}`); if (!r) { tried.push(`${id} 없음`); continue; }
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page);
    const meta = await page.evaluate((id) => { const e = document.getElementById(id); return { ro: e.readOnly, aria: e.getAttribute('aria-disabled'), title: (e.title || '').trim(), v: e.value }; }, id);
    if (await page.evaluate((id) => document.activeElement?.id === id, id)) { await page.keyboard.press('Meta+a'); await page.keyboard.type('77'); await page.keyboard.press('Enter'); await frames2(page); }
    const v1 = await page.evaluate((id) => document.getElementById(id).value, id);
    /* 막힌 칸 = readonly AND aria-disabled AND title AND 쳐도 값 무변 (넷 다 · OR 0) — 근거 14955 DISABLED-TEXT-INPUT-TO-ARIA-01(301138ad3 · d25f7ee08): native disabled 0 → readonly + aria-disabled + title · 누르면 초점(받아도 됨) */
    const bad = [!meta.ro && 'readonly 아님', meta.aria !== 'true' && `aria-disabled ${meta.aria}`, !meta.title && 'title 없음', v1 !== meta.v && `쳐서 값 바뀜 ${meta.v}→${v1}`].filter(Boolean);
    if (bad.length) tried.push(`${id} ${bad.join('·')}`);
  }
  for (const id of ['ss-width-num-scrub', 'ss-height-num-scrub', 'ss-rotate-deg-scrub']) {   // 라벨 끌기 +40px
    const r = await here(`#${id}`); if (!r) continue;
    const x = r.x + r.width / 2, y = r.y + r.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 20, y); await page.mouse.move(x + 40, y); await page.mouse.up(); await frames2(page);
  }
  for (const id of ['ss-rotate-90', 'ss-flip-h', 'ss-flip-v', 'ss-tpl-toggle']) {   // ss-ratio 뺌 = #254 뜻 바뀜(칸 끝 = 산 📌 · 누르면 높이 고정 켬 = 막힘 아님)
    const r = await here(`#${id}`); if (!r) { tried.push(`${id} 없음`); continue; }
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page);
  }
  await page.evaluate(() => document.activeElement?.blur?.()); await settle(page);
  const after = await snap();
  const tpl = await page.evaluate(() => { const f = document.querySelector('#panel-right #ss-tpl-form'), t = document.querySelector('#panel-right #ss-tpl-toggle'); return { form: f ? f.hidden : null, exp: t ? t.getAttribute('aria-expanded') : null }; });
  expect({ same: after, tpl, tried }, 'C5 값 바꿀 길 0 · 막힌 칸 = readonly·aria-disabled·title·쳐도 값 무변(넷 다) · 없음 0').toEqual({ same: before, tpl: { form: true, exp: 'false' }, tried: [] });
  expect(s.errs).toEqual([]);
});

test('H1 [지킴] 호스트 고름 = 같은 칸들 다 산 · 칸 까닭 글 0', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s);
  const got = await read(page, ALL);
  const have = Object.fromEntries(ALL.map((id) => [id, { here: got[id].here, off: !!got[id].off, cellWhy: Object.values(WHY).some((w) => (got[id].why || '').includes(w)) }]));
  expect(have, 'H1 호스트 = 다 있음 · 막힘 0 · 칸 까닭 0').toEqual(Object.fromEntries(ALL.map((id) => [id, { here: true, off: false, cellWhy: false }])));
  expect(await pinEnd(page), 'H1 호스트 Dimensions 끝 = 산 📌(#254 지디 판)').toEqual(PIN_LIVE);
  expect(s.errs).toEqual([]);
});
