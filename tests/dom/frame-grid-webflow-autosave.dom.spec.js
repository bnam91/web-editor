/* frame-grid-webflow-autosave.dom.spec.js — 12248 ⓐ ②A 의 frame-entered 붙였다 떼기가 «클릭만으로» 저장 예약을 돌리나(대성 물음 261204 · 코드 손 0 · 잼만)
 *   ②A = js/block-drag.js 프레임 click(~3583): 고른 그리드 클릭 때 호스트 class frame-entered 를 붙였다 떼고 elementFromPoint.
 *   자동저장 감시 = js/io/save-load.js autoSaveObserver(:2839 · #canvas attributes 전부) — 판정 :2816 «class 바뀜은 편집 아님».
 * A1 그리드 고른 뒤(레이어 호스트 줄) 칸 빈 곳 클릭 ×5:
 *   [전제] 매번 칸 고름 · frame-entered 떼기 기록 10 = 클릭마다 둘(②A click 엿봄 block-drag.js:3760 + 칸 범위 누름 엿봄 _onRangePress→_pickAt frame-grid.js:997 · 13168 106 ① 뒤 · 둘 다 붙였다 바로 뗌 · 시험 기대 낡음 고침 샤샤 261209)
 *   잼 ① scheduleAutoSave 호출 수 = #autosave-indicator className='saving' 쓰기 수(scheduleAutoSave 의 동기 줄 :2488 · 감시자 길도 셈)
 *        — 클릭 창(누름~두 프레임)과 앞 단계(레이어 줄 고르기) 창을 따로 센다
 *      ② 클릭마다 window.hasUnsavedChanges()(:3382 → :258 · 더러움·미룸 예약·디바운스 타이머·파일 저장 중) = false
 *         — 예약이 걸렸으면 타이머가 산다 ⇒ «몇 초 기다려 안 썼나» 대신 상태로 잰다(고정 대기 자 tests/unit/dom-fixed-wait-census W3)
 *      ③ 끝에 localStorage 저장 타임스탬프 · electronAPI save* 새 부름(updatedAt) 0
 *   기대: ① 클릭 창 0 · ② 매번 false · ③ 새 저장 0
 * ⚠️못 세는 것: scheduleAutoSave 가 억제·미룸(:2474·:2476)으로 «표시 전에» 돌아간 호출 — 이 장면엔 끌기 창이 없다. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, ORIGIN } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const PID = 'proj_1700000012248';
test.describe.configure({ timeout: 120000 });
const MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };

async function boot(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: 1500, height: 1400 });
  // 가짜 electronAPI — save* 부름과 그 updatedAt 을 적는다(파일 대신)
  await page.addInitScript(() => { window.__saves = []; window.electronAPI = new Proxy({}, { get: (_, k) => ((...a) => {
    if (/^save/i.test(String(k))) window.__saves.push({ k: String(k), at: Date.now(), updatedAt: a.find((x) => x && typeof x === 'object' && 'updatedAt' in x)?.updatedAt || null });
    return Promise.resolve(null); }) }); });
  await page.addInitScript(() => { window.prompt = () => { throw new Error('prompt() is not supported.'); }; });
  await page.route(`${ORIGIN}/**`, async (r) => {
    const u = new URL(r.request().url());
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto(`${ORIGIN}/index.html?project=${PID}`);
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.addFrameGrid === 'function', null, { timeout: 20000 });
  return errs;
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const tsNow = (page) => page.evaluate((pid) => localStorage.getItem('web-editor-autosave__' + pid + '_ts'), PID);

test('A1 그리드 고른 뒤 칸 클릭 ×5 — frame-entered 붙였다 떼기만으로 저장 예약이 도나', async ({ page }) => {
  const errs = await boot(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.querySelectorAll('[data-text-frame]').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    h.children[1].appendChild(Object.assign(document.createElement('div'), { className: 'gap-block', style: 'height:120px' }));
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel?.();
    // 세는 줄: scheduleAutoSave 동기 줄의 표시 쓰기 · 호스트 frame-entered 떼기 기록
    const ind = document.getElementById('autosave-indicator'); window.__cnt = { saving: 0 };
    if (ind) { const d = Object.getOwnPropertyDescriptor(Element.prototype, 'className');
      Object.defineProperty(ind, 'className', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v === 'saving') { window.__cnt.saving++; (window.__sv ||= []).push(Date.now()); } d.set.call(this, v); } }); }
    window.__fe = 0; new MutationObserver((ms) => ms.forEach((m) => { if (/\bframe-entered\b/.test(m.oldValue || '') && !m.target.classList.contains('frame-entered')) window.__fe++; }))
      .observe(h, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    return { host: id, c1: h.children[1].id, ind: !!ind };
  });
  expect(s.ind, '[전제] #autosave-indicator 있음').toBe(true);
  await page.evaluate((hid) => document.getElementById(hid).scrollIntoView({ block: 'center', behavior: 'instant' }), s.host);
  /* 장면 꾸밈 저장과 그 «쉰 뒤 썸네일»(saveProjectMeta)이 «찍힐 때까지» 기다린다 — 썸네일은 scheduleAutoSave 만 건다(save-load.js:2489 → :660)
     · 8초(:648) 뒤 바쁨이면 다시 8초 · rIC 3초 · 캡처 수 초(:664-:692)라 «몇 초 조용»으로는 못 가른다
     (×20 판: 2초 대기 20/20 빨강 · 9초 대기 1/20 빨강 = 둘 다 장면 몫 썸네일 · 클릭 창 scheduleAutoSave 는 100/100 0)
     (×2 시간줄 DBG: 부트 몫 meta 가 scheduleAutoSave «앞»에 하나 · 장면 scheduleAutoSave 1 → saveProject +1.5초 → meta +8.4초 · 타임스탬프 기다림은 쓰기 전 0 이라 부트 meta 로 통과했다)
     ⇒ «마지막 scheduleAutoSave 뒤»의 saveProjectMeta(그 호출이 건 썸네일)를 보고 · 그 뒤 타임스탬프·save* 수가 2초 그대로 */
  await expect.poll(() => page.evaluate(() => { const sv = window.__sv || []; if (!sv.length) return false; const t = Math.max(...sv);
    return window.__saves.some((x) => x.k === 'saveProjectMeta' && x.at > t); }), { timeout: 45000, intervals: [500], message: '[전제] 장면 몫 썸네일 찍힘' }).toBe(true);
  { const key = async () => `${await tsNow(page)}|${await page.evaluate(() => window.__saves.length)}`;
    let prev = null, still = 0;
    await expect.poll(async () => { const k = await key(); still = k === prev ? still + 1 : 0; prev = k; return still; },
      { timeout: 20000, intervals: [500], message: '[전제] 장면 저장 끝남(2초 조용)' }).toBeGreaterThanOrEqual(4); }
  expect(await page.evaluate(() => window.hasUnsavedChanges()), '[전제] 클릭 전 저장 예약 없음').toBe(false);

  const ts0 = await tsNow(page); const saves0 = await page.evaluate(() => window.__saves.length);
  const per = [];
  for (let i = 0; i < 5; i++) {
    const a = await page.evaluate(() => window.__cnt.saving);
    await page.evaluate((id) => document.getElementById(id)._layerItem.click(), s.host); await frames2(page);
    expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.host), `[전제] ${i + 1} 그리드 고름`).toBe(true);
    const b = await page.evaluate(() => window.__cnt.saving);
    const r = await page.evaluate((id) => { const e = document.getElementById(id).getBoundingClientRect(); return { x: e.left + 6, y: e.top + 6 }; }, s.c1);
    await page.mouse.click(r.x, r.y); await frames2(page);
    const c = await page.evaluate(() => window.__cnt.saving), dirty = await page.evaluate(() => window.hasUnsavedChanges());
    expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.c1), `[전제] ${i + 1} 칸 고름`).toBe(true);
    per.push({ pre: b - a, click: c - b, dirty });
  }
  const out = await page.evaluate(() => ({ fe: window.__fe, saves: window.__saves }));
  const ts1 = await tsNow(page);
  const newSaves = out.saves.slice(saves0);
  console.log('[AS]', JSON.stringify({ per, fe: out.fe, ts0, ts1, newSaves }));
  expect(out.fe, '[전제] ②A + 범위 누름 엿봄이 돌았다(frame-entered 떼기 클릭마다 둘 = 10)').toBe(10);
  expect(per.map((p) => p.click), '클릭 창 scheduleAutoSave 0').toEqual([0, 0, 0, 0, 0]);
  expect(per.map((p) => p.dirty), '클릭마다 저장 예약 없음(hasUnsavedChanges)').toEqual([false, false, false, false, false]);
  expect({ ts: ts1 === ts0, saves: newSaves.length }, `클릭 구간 새 저장 0(타임스탬프·updatedAt) ${JSON.stringify({ per, ts0, ts1, newSaves, T: await page.evaluate(() => ({ sv: window.__sv || [], saves: window.__saves.map((x) => `${x.k}@${x.at}`) })) })}`).toEqual({ ts: true, saves: 0 });
  // 자가 살아있다 — 같은 판에서 scheduleAutoSave 를 직접 부르면 두 자가 다 잡는다(⛔«false»가 «안 쟀다»가 아니게)
  expect(await page.evaluate(() => { const n = window.__cnt.saving; window.scheduleAutoSave(); return { saving: window.__cnt.saving - n, dirty: window.hasUnsavedChanges() }; }),
    '[양성] 직접 부르면 표시 1 · 예약 true').toEqual({ saving: 1, dirty: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* A2 — 384 미카사 78판 E3(GRADE-0914a-78.md E 절 · 대성 261205): 칸 «안 블럭»(사각형·글·이미지) 클릭마다 0.5초 안 proj.json 저장
 *   (바이트 같음 · diff = updatedAt 하나 · 그리드·칸·경로·그리드 밖 블럭 클릭 = 0) — A1 은 칸만 쟀고 칸 안 블럭은 안 쟀다.
 *   잼(고정 대기 0): 블럭마다 «고른 것 없음 → 블럭 클릭» — 클릭 창 scheduleAutoSave 수 · hasUnsavedChanges · 감시가 «편집»으로 센 변이(DBG)
 *   ⇒ [양성] 칸 안 글에 한 자 넣기 → 그 저장(saveProject)이 올 때까지 expect.poll ⇒ 클릭부터 그때까지 saveProject = 양성 몫 1 하나뿐
 *     (scheduleAutoSave 밖 길로 바로 쓰는 저장도 이 수로 잡힌다) */
test('A2 칸 안 블럭(사각형·글·이미지) 클릭 — 저장 0 · [양성] 글 한 자 = 저장 1', async ({ page }) => {
  const errs = await boot(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.querySelectorAll('[data-text-frame]').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    const KIND = '.shape-block, .text-block, .asset-block';
    const put = (k, fn, nid) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = h.children[k];
      const before = new Set(c.querySelectorAll(KIND)); fn(); const n = [...c.querySelectorAll(KIND)].find((e) => !before.has(e)); if (n) n.id = nid; return n; };
    put(0, () => window.addShapeBlock('rectangle'), 'bR');
    put(1, () => window.addTextBlock('body', { content: '칸 글' }), 'bT');
    put(2, () => { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; const g = cv.getContext('2d'); g.fillStyle = '#58a'; g.fillRect(0, 0, 120, 80);
      window.addAssetBlock(null, { imgSrc: cv.toDataURL('image/png') }); }, 'bI');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const ind = document.getElementById('autosave-indicator'); window.__cnt = { saving: 0 };
    if (ind) { const d = Object.getOwnPropertyDescriptor(Element.prototype, 'className');
      Object.defineProperty(ind, 'className', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v === 'saving') { window.__cnt.saving++; (window.__sv ||= []).push(Date.now()); } d.set.call(this, v); } }); }
    // DBG — 감시 판정(save-load.js:2816 meaningful)과 같은 거름의 «겉»: class 아님 · 섹션 툴바 아님 · #canvas 자체 아님
    window.__mut = []; new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === 'attributes' && m.attributeName === 'class') return;
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!el || el.closest('.section-toolbar') || (m.type === 'attributes' && el.id === 'canvas')) return;
      const nm = (n) => n.nodeType === 1 ? `${n.tagName.toLowerCase()}#${n.id || ''}.${String(n.className || '').split(' ').slice(0, 2).join('.')}` : n.nodeName;
      window.__mut.push(m.type === 'attributes' ? `attr ${m.attributeName} ${nm(el)} ${JSON.stringify(m.oldValue)}→${JSON.stringify(el.getAttribute(m.attributeName))}`.slice(0, 220)
        : m.type === 'childList' ? `child ${nm(el)} +[${[...m.addedNodes].map(nm).join(',')}] -[${[...m.removedNodes].map(nm).join(',')}]`.slice(0, 220) : `text ${nm(el)}`);
    })).observe(c, { subtree: true, attributes: true, attributeOldValue: true, childList: true, characterData: true });
    const at = (x) => document.getElementById(x)?.closest('[data-grid-cell]') ? [...h.children].indexOf(document.getElementById(x).closest('[data-grid-cell]')) : -1;
    return { host: id, where: [at('bR'), at('bT'), at('bI')], ind: !!ind };
  });
  expect(s.ind, '[전제] #autosave-indicator 있음').toBe(true);
  expect(s.where, '[전제] 사각형·글·이미지 = 칸 1·2·3').toEqual([0, 1, 2]);
  await page.evaluate((hid) => document.getElementById(hid).scrollIntoView({ block: 'center', behavior: 'instant' }), s.host);
  // 장면 꾸밈 저장 + 그 썸네일 끝(A1 과 같은 까닭 · 같은 기다림)
  await expect.poll(() => page.evaluate(() => { const sv = window.__sv || []; if (!sv.length) return false; const t = Math.max(...sv);
    return window.__saves.some((x) => x.k === 'saveProjectMeta' && x.at > t); }), { timeout: 45000, intervals: [500], message: '[전제] 장면 몫 썸네일 찍힘' }).toBe(true);
  { const key = async () => `${await tsNow(page)}|${await page.evaluate(() => window.__saves.length)}`;
    let prev = null, still = 0;
    await expect.poll(async () => { const k = await key(); still = k === prev ? still + 1 : 0; prev = k; return still; },
      { timeout: 20000, intervals: [500], message: '[전제] 장면 저장 끝남(2초 조용)' }).toBeGreaterThanOrEqual(4); }
  expect(await page.evaluate(() => window.hasUnsavedChanges()), '[전제] 클릭 전 저장 예약 없음').toBe(false);

  const saves0 = await page.evaluate(() => window.__saves.length);
  const per = {};
  for (const [k, id] of [['rect', 'bR'], ['text', 'bT'], ['image', 'bI']]) {
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await frames2(page);
    const r = await page.evaluate((id) => { const e = document.getElementById(id).getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; }, id);
    const a = await page.evaluate(() => { window.__mut.length = 0; return window.__cnt.saving; });
    await page.mouse.click(r.x, r.y); await frames2(page);   // 9470 ①(현빈 12784 · 12248 ⓐ 뒤집음) 첫 = 그리드
    expect(await page.evaluate((hid) => document.getElementById(hid).classList.contains('selected'), s.host), `[전제] ${k} 첫 클릭 = 그리드`).toBe(true);
    await page.mouse.click(r.x, r.y); await frames2(page);   // 둘째 = 그 블럭 · 저장 셈은 두 클릭 다 품음
    const got = await page.evaluate((id) => ({ sel: document.getElementById(id).classList.contains('selected'), saving: window.__cnt.saving, dirty: window.hasUnsavedChanges(), mut: window.__mut.slice(0, 12) }), id);
    expect(got.sel, `[전제] ${k} 둘째 클릭 = 그 블럭 고름`).toBe(true);
    per[k] = { click: got.saving - a, dirty: got.dirty, mut: got.mut };
  }
  // [양성] 칸 안 글 한 자(타이핑 대신 글 노드에 덧붙임 = 감시가 보는 같은 변이) → 그 저장이 올 때까지
  await page.evaluate(() => { window.deselectAll(); const t = document.getElementById('bT'); const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n = null; while (w.nextNode()) n = w.currentNode; n.data += '!'; });
  await expect.poll(() => page.evaluate((n) => window.__saves.slice(n).filter((x) => x.k === 'saveProject').length, saves0), { timeout: 15000, intervals: [250], message: '[양성] 글 한 자 → saveProject' }).toBeGreaterThanOrEqual(1);
  const newSaves = await page.evaluate((n) => window.__saves.slice(n).map((x) => `${x.k}@${x.at}`), saves0);
  const brief = Object.fromEntries(Object.entries(per).map(([k, v]) => [k, { click: v.click, dirty: v.dirty }]));
  const msg = `DBG ${JSON.stringify({ per, newSaves })}`;
  expect(brief, msg).toEqual({ rect: { click: 0, dirty: false }, text: { click: 0, dirty: false }, image: { click: 0, dirty: false } });
  expect(newSaves.filter((x) => x.startsWith('saveProject@')).length, `클릭 몫 저장 0 · 양성 몫 1 ${msg}`).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* A3 [지킴] 384 고침의 자 — 자동저장 meaningful(save-load.js:2816)이 세대 규칙 _attrDiffIsNonEdit(:2791)를 같이 본다:
 *   draggable «같은 값 다시 쓰기»(false→false · true→true) · true↔false 뒤집힘 = 저장 예약 0 · [양성] 칸에 data- 속성 하나 = 예약 1(거름이 통째가 아니다)
 *   변이는 window.__canvasGen()(:2843 · takeRecords → 같은 처리기)로 «그 자리에서» 흘린다 — 기다림 0. */
test('A3 [지킴] draggable 같은 값·뒤집힘 = 저장 예약 0 · [양성] data- 속성 = 예약', async ({ page }) => {
  const errs = await boot(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.querySelectorAll('[data-text-frame]').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    const ind = document.getElementById('autosave-indicator'); window.__cnt = { saving: 0 };
    if (ind) { const d = Object.getOwnPropertyDescriptor(Element.prototype, 'className');
      Object.defineProperty(ind, 'className', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v === 'saving') window.__cnt.saving++; d.set.call(this, v); } }); }
    return { host: id, c0: h.children[0].id, ind: !!ind, live: window.__canvasGen?.() != null, dr: [h.children[0].getAttribute('draggable'), h.getAttribute('draggable')] };
  });
  expect(s.ind, '[전제] #autosave-indicator 있음').toBe(true);
  expect(s.live, '[전제] 감시 산다(__canvasGen 이 기록을 그 자리에서 흘린다)').toBe(true);
  expect(s.dr, '[전제] 칸 draggable=false(block-drag.js:3028) · 호스트 = true').toEqual(['false', 'true']);
  // 장면 저장 예약이 다 빠질 때까지(디바운스 1500ms 뒤 쓰기 · 상태로)
  await expect.poll(() => page.evaluate(() => window.hasUnsavedChanges()), { timeout: 15000, intervals: [250], message: '[전제] 장면 저장 끝' }).toBe(false);
  const step = (fn) => page.evaluate(({ fn, s }) => { window.__canvasGen(); const n = window.__cnt.saving;
    (0, eval)(`(s) => { ${fn} }`)(s); window.__canvasGen(); return { saving: window.__cnt.saving - n, dirty: window.hasUnsavedChanges() }; }, { fn, s });
  const got = {
    cellSame: await step(`document.getElementById(s.c0).setAttribute('draggable', 'false');`),
    hostSame: await step(`document.getElementById(s.host).setAttribute('draggable', 'true');`),
    hostFlip: await step(`const h = document.getElementById(s.host); h.setAttribute('draggable', 'false'); h.setAttribute('draggable', 'true');`),
    cellDrop: await step(`const k = document.getElementById(s.c0); k.removeAttribute('draggable'); k.setAttribute('draggable', 'false');`),
  };
  expect(got, JSON.stringify(got)).toEqual({ cellSame: { saving: 0, dirty: false }, hostSame: { saving: 0, dirty: false }, hostFlip: { saving: 0, dirty: false }, cellDrop: { saving: 0, dirty: false } });
  expect(await step(`document.getElementById(s.c0).setAttribute('data-a3', '1');`), '[양성] data- 속성 = 편집(예약 1)').toEqual({ saving: 1, dirty: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
