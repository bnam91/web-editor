/* SEC-SANITIZE-OTHER-SINKS-01 — 프로젝트 열기 «밖»에서 남이 만든 HTML 이 캔버스에 드는 길도 정리기(SEC-SANITIZE-CANVAS-SRCDOC-01 과 같은 꼴)를 지난다.
 *   표식 = 무해 속성 onsecmark(이름만 on… · 실행 0) · 재현 문자열 0.
 *   O1 canvas <style>(편집기 문서 전체에 먹는 CSS · 리뷰 2회차 N3) = 걷음 · style 속성은 그대로(양성)
 *   O2 템플릿 넣기(_loadCanvas 한 곳) · O3 컴포넌트 선반 · O4 붙여넣기(내부 클립보드) · O5 마켓 스크래치 그림 겹 · O6 온라인/MCP 아이콘 svg
 *   G1·G2(지킴) — 정리기가 툴바 단추 onclick 속성을 걷어도 템플릿 넣기·붙여넣기 뒤 📝·🔒 단추가 «눌린다»(rebindAll 안 지나는 두 문)
 *   리뷰 7회차: O7-1 떼어낸 템플릿 창 미리보기 · O7-2 아이콘 고르개 격자·미리보기 · O7-3 <link> · O7-4 단일 붙여넣기 거부 = 손 0
 *     O7-5 Figma 가져오기 거부 프레임 안 들어옴 · 템플릿 거부 알림 1 · 가리키기 API 거부 표시 */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT, ORIGIN } = require('./_root-harness.js');

const MARK = '<i onsecmark="1">m</i>';
const SEC = (id, inner) => `<div class="section-block" id="${id}"><div class="section-inner">${inner}</div></div>`;
const marks = (page) => page.evaluate(() => document.querySelectorAll('#canvas [onsecmark]').length);
const armToasts = (page) => page.evaluate(() => {
  window.__toasts = [];
  const t = window.showToast; window.showToast = (m, ...a) => { window.__toasts.push(String(m)); return t?.(m, ...a); };
});
/* 섹션의 📝·🔒 단추를 눌러 앱 함수가 불린 수 · 있는 단추 수(양성대조 = 📝 가 있다) */
const clickToolbar = (page, secId) => page.evaluate((secId) => {
  const sec = document.getElementById(secId);
  const calls = { memo: 0, protect: 0 };
  const keep = { m: window.toggleSectionMemoPopover, p: window.toggleSectionProtectionPopover };
  window.toggleSectionMemoPopover = () => { calls.memo++; };
  window.toggleSectionProtectionPopover = () => { calls.protect++; };
  const has = { memo: 0, protect: 0 };
  try {
    const tb = sec && sec.querySelector(':scope > .section-toolbar');
    for (const [k, sel] of [['memo', '.st-memo-btn'], ['protect', '.st-protected-btn']]) {
      const b = tb && tb.querySelector(sel); if (b) { has[k]++; b.click(); }
    }
  } finally { window.toggleSectionMemoPopover = keep.m; window.toggleSectionProtectionPopover = keep.p; }
  return { has, calls };
}, secId);

test('O1 canvas <style> = 열 때 걷음 · style 속성은 그대로(양성)', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate((html) => {
    const d = JSON.parse(window.serializeProject());
    d.pages = [{ ...d.pages[0], canvas: html }];
    window.applyProjectData(d);
    const c = document.getElementById('canvas');
    return { style: c.querySelectorAll('style').length, sec: !!document.getElementById('sec_o1'), attr: document.getElementById('o1_box')?.getAttribute('style') || '' };
  }, SEC('sec_o1', '<style>#canvas{outline:1px solid red}</style><div id="o1_box" style="color: rgb(1, 2, 3);">x</div>'));
  expect(r, `★canvas style ${JSON.stringify(r)}`).toEqual({ style: 0, sec: true, attr: 'color: rgb(1, 2, 3);' });
});

test('O2 템플릿 넣기 — 템플릿 글의 표식 0 · 섹션은 들어옴', async ({ page }) => {
  await bootApp(page); await armToasts(page);
  const r = await page.evaluate(async (html) => {
    const c = document.getElementById('canvas');
    window.electronAPI = Object.assign({}, window.electronAPI, { loadTemplateCanvas: async () => html });
    const n0 = c.querySelectorAll(':scope > .section-block').length;
    await window.insertTemplate({ id: 'tpl_o2', type: 'section', name: 'O2' });
    return { added: c.querySelectorAll(':scope > .section-block').length - n0, mark: document.querySelectorAll('#canvas [onsecmark]').length };
  }, SEC('sec_o2', MARK));
  expect(r, `★템플릿 ${JSON.stringify(r)}`).toEqual({ added: 1, mark: 0 });
});

test('O3 컴포넌트 선반 넣기 — 저장 컴포넌트 글의 표식 0 · 섹션은 들어옴', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate((html) => {
    const c = document.getElementById('canvas');
    localStorage.setItem('goya_component_shelf', JSON.stringify([{ id: 'cmp_o3', name: 'O3', html }]));
    const n0 = c.querySelectorAll(':scope > .section-block').length;
    window.CompShelf.insertComponent('cmp_o3');
    return { added: c.querySelectorAll(':scope > .section-block').length - n0, mark: document.querySelectorAll('#canvas [onsecmark]').length };
  }, SEC('sec_o3', MARK));
  expect(r, `★선반 ${JSON.stringify(r)}`).toEqual({ added: 1, mark: 0 });
});

test('O4 섹션 붙여넣기 — 복사한 섹션의 표식은 사본에 안 따라옴 · 사본은 들어옴', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(async (mark) => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    const sec = c.querySelector(':scope > .section-block');
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', mark);   // 정리기 밖 입구(시험에선 직접)
    window.selectSectionWithModifier(sec, { shiftKey: false, metaKey: false, ctrlKey: false });
    const n0 = c.querySelectorAll(':scope > .section-block').length;
    window.copySelected(); window.pasteClipboard();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { added: c.querySelectorAll(':scope > .section-block').length - n0, mark: document.querySelectorAll('#canvas [onsecmark]').length };
  }, MARK);
  expect(r, `★붙여넣기(표식 1 = 원본에 직접 심은 것) ${JSON.stringify(r)}`).toEqual({ added: 1, mark: 1 });
});

test('O5 마켓 스크래치 그림 겹(fx.overlay.html) — 표식 0 · 겹은 들어옴', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate((mark) => {
    const ab = document.createElement('div'); ab.className = 'asset-block';
    let err = null;
    try { window.setAssetImageWithFx(ab, 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', { v: 1, ds: {}, overlay: { style: '', html: `<div class="ov-o5">o</div>${mark}` } }); } catch (e) { err = String(e).slice(0, 120); }
    return { mark: ab.querySelectorAll('[onsecmark]').length, ov: !!ab.querySelector('.asset-overlay .ov-o5'), err };
  }, MARK);
  expect({ mark: r.mark, ov: r.ov }, `★그림 겹 ${JSON.stringify(r)}`).toEqual({ mark: 0, ov: true });
});

test('O6 아이콘 svg(온라인·MCP 길 = makeIconifyBlock·updateIconifyBlock 이 지나는 한 곳) — 표식 0 · 그림은 남음', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(() => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g onsecmark="1"><path d="M0 0h24v24H0z"/></g></svg>';
    const { block } = window.makeIconifyBlock('mdi:o6', svg, 48);
    return { mark: block.querySelectorAll('[onsecmark]').length, path: !!block.querySelector('svg path') };
  });
  expect(r, `★아이콘 ${JSON.stringify(r)}`).toEqual({ mark: 0, path: true });
});

test('G1(지킴) 템플릿 섹션 넣은 뒤 📝·🔒 단추가 눌린다', async ({ page }) => {
  await bootApp(page);
  await page.evaluate(async (html) => {
    window.electronAPI = Object.assign({}, window.electronAPI, { loadTemplateCanvas: async () => html });
    await window.insertTemplate({ id: 'tpl_g1', type: 'section', name: 'G1' });
  }, /* 저장된 사용자 템플릿 꼴 = 툴바 단추에 onclick 속성(정리기가 걷는 것) · 툴바 없으면 ensure 가 손 안 대서 양성대조가 빔(c28 1차) */
  '<div class="section-block" id="sec_g1"><div class="section-toolbar"><button class="st-btn st-memo-btn" onclick="window.toggleSectionMemoPopover(this)">m</button><button class="st-btn st-protected-btn" onclick="window.toggleSectionProtectionPopover(this)">p</button></div><div class="section-inner"><div class="text-block"><div class="tb-body">g</div></div></div></div>');
  const secId = await page.evaluate(() => [...document.getElementById('canvas').children].filter((x) => x.classList.contains('section-block')).pop().id);
  const r = await clickToolbar(page, secId);
  expect(r.has.memo, `[양성대조] 📝 단추가 있다 ${JSON.stringify(r)}`).toBeGreaterThan(0);
  expect(r.calls, `★템플릿 뒤 단추 ${JSON.stringify(r)}`).toEqual(r.has);
});

test('G2(지킴) 섹션 붙여넣은 뒤 사본의 📝·🔒 단추가 눌린다', async ({ page }) => {
  await bootApp(page);
  const secId = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    const sec = c.querySelector(':scope > .section-block');
    window.selectSectionWithModifier(sec, { shiftKey: false, metaKey: false, ctrlKey: false });
    const before = new Set([...c.children].map((x) => x.id));
    window.copySelected(); window.pasteClipboard();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return [...c.children].find((x) => x.classList.contains('section-block') && !before.has(x.id))?.id || null;
  });
  expect(secId, '[전제] 사본 섹션이 생겼다').toBeTruthy();
  const r = await clickToolbar(page, secId);
  expect(r.has.memo, `[양성대조] 📝 단추가 있다 ${JSON.stringify(r)}`).toBeGreaterThan(0);
  expect(r.calls, `★붙여넣기 뒤 단추 ${JSON.stringify(r)}`).toEqual(r.has);
});

test('O7-1 떼어낸 템플릿 창 미리보기 — 템플릿 글의 표식 0 · 섹션은 보임', async ({ page }) => {
  await page.route(`${ORIGIN}/**`, (r) => {
    const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ext = path.extname(f);
    return r.fulfill({ contentType: ext === '.js' ? 'application/javascript' : ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : 'text/plain', body: fs.readFileSync(f) });
  });
  await page.addInitScript((html) => {
    const api = { loadTemplateIndex: async () => [{ id: 'tpl_o71', name: 'O71', type: 'section', folder: '', createdAt: 1 }], loadTemplateCanvas: async () => html };
    window.electronAPI = new Proxy(api, { get: (t, k) => (k in t ? t[k] : async () => null) });
  }, SEC('sec_o71', MARK));
  await page.goto(`${ORIGIN}/pages/template-browser.html`);
  await page.waitForFunction(() => window.loadTemplates?.().length > 0 && typeof _selectBrowserTemplate === 'function', null, { timeout: 10000 });
  await page.waitForLoadState('load');   // module(정리기) 실린 뒤
  const r = await page.evaluate(async () => {
    await _selectBrowserTemplate('tpl_o71');
    const pv = document.getElementById('tpl-browser-preview-canvas');
    return { sec: !!pv?.querySelector('#sec_o71'), mark: document.querySelectorAll('[onsecmark]').length };
  });
  expect(r, `★별창 미리보기 ${JSON.stringify(r)}`).toEqual({ sec: true, mark: 0 });
});

test('O7-2 아이콘 고르개(검색만) — 격자·고른 미리보기 표식 0 · 그림은 남음', async ({ page }) => {
  await page.route('https://api.iconify.design/**', (r) => {
    const u = new URL(r.request().url()), p = u.pathname;
    const json = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
    if (p === '/search') return json({ icons: ['mdi:o72'], total: 1 });
    if (p === '/mdi.json') return json({ prefix: 'mdi', width: 24, height: 24, icons: { o72: { body: '<g onsecmark="1"><path fill="currentColor" d="M0 0h24v24H0z"/></g>' } } });
    return r.fulfill({ status: 404, body: '' });
  });
  await bootApp(page);
  await page.evaluate(() => window.openIconifyModal());
  await page.fill('#iconify-search-input', 'o72');
  await page.waitForFunction(() => !!document.querySelector('#iconify-grid .iconify-icon-cell[data-icon-name="mdi:o72"] svg'), null, { polling: 100, timeout: 8000 });
  const grid = await page.evaluate(() => ({ mark: document.querySelectorAll('#iconify-grid [onsecmark]').length, path: !!document.querySelector('#iconify-grid svg path') }));
  await page.click('#iconify-grid .iconify-icon-cell[data-icon-name="mdi:o72"]');
  const pv = await page.evaluate(() => ({ mark: document.querySelectorAll('#iconify-selected-preview [onsecmark]').length, path: !!document.querySelector('#iconify-selected-preview svg path') }));
  expect({ grid, pv }, `★고르개 ${JSON.stringify({ grid, pv })}`).toEqual({ grid: { mark: 0, path: true }, pv: { mark: 0, path: true } });
});

test('O7-3 canvas <link> = 열 때 걷음(rel 무엇이든)', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate((html) => {
    const d = JSON.parse(window.serializeProject());
    d.pages = [{ ...d.pages[0], canvas: html }];
    window.applyProjectData(d);
    return { link: document.querySelectorAll('#canvas link').length, sec: !!document.getElementById('sec_o73') };
  }, SEC('sec_o73', '<link rel="stylesheet" href="o73.css"><link rel="preload" href="o73b.css" as="style"><div>x</div>'));
  expect(r, `★link ${JSON.stringify(r)}`).toEqual({ link: 0, sec: true });
});

test('O7-4 섹션 하나 붙여넣기 — 조각 정리 거부 = 손 0(안 던짐 · 섹션 수·글 그대로)', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    const sec = c.querySelector(':scope > .section-block');
    window.selectSectionWithModifier(sec, { shiftKey: false, metaKey: false, ctrlKey: false });
    window.copySelected();
    const n0 = c.querySelectorAll(':scope > .section-block').length, t0 = c.textContent;
    const keep = window.sanitizeCanvasHtml;
    window.sanitizeCanvasHtml = () => { throw new Error('O74 거부'); };
    let threw = null;
    try { window.pasteClipboard(); } catch (e) { threw = String(e).slice(0, 120); } finally { window.sanitizeCanvasHtml = keep; }
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { threw, added: c.querySelectorAll(':scope > .section-block').length - n0, sameText: c.textContent === t0 };
  });
  expect(r, `★붙여넣기 거부 ${JSON.stringify(r)}`).toEqual({ threw: null, added: 0, sameText: true });
});

test('O7-5a Figma 가져오기 — 정리 거부한 프레임은 안 들어옴 · 나머지는 들어옴', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(async () => {
    const ij = await import('/js/io/import-figma-json.js');
    const c = document.getElementById('canvas');
    const keep = window.sanitizeCanvasHtml;
    window.sanitizeCanvasHtml = (h) => { if (String(h).includes('O75REFUSE')) throw new Error('O75 거부'); return keep(h); };
    let threw = null;
    try { ij.importFigmaFrames([{ name: 'O75OK', width: 860, height: 100, children: [] }, { name: 'O75REFUSE', width: 860, height: 100, children: [] }], null, { preserveHistory: true }); }
    catch (e) { threw = String(e).slice(0, 120); } finally { window.sanitizeCanvasHtml = keep; }
    const names = [...c.querySelectorAll(':scope > .section-block')].map((s) => s.dataset.name);
    return { threw, ok: names.includes('O75OK'), refused: names.includes('O75REFUSE') };
  });
  expect(r, `★Figma 거부 ${JSON.stringify(r)}`).toEqual({ threw: null, ok: true, refused: false });
});

test('O7-5b 템플릿 거부 — 알림 1 · 가리키기 API = 빈 목록과 다른 거부 표시', async ({ page }) => {
  await bootApp(page); await armToasts(page);
  const r = await page.evaluate(async (html) => {
    window.electronAPI = Object.assign({}, window.electronAPI, { loadTemplateCanvas: async () => html });
    const keep = window.sanitizeCanvasHtml;
    window.sanitizeCanvasHtml = (h) => { if (String(h).includes('sec_o75b')) throw new Error('O75b 거부'); return keep(h); };
    try {
      await window.insertTemplate({ id: 'tpl_o75b', type: 'section', name: 'O75b' });
      const toasts = window.__toasts.length;
      const nodes = await window.listTemplateNodes('tpl_o75b');
      return { toasts, isArr: Array.isArray(nodes), len: nodes.length, refused: nodes.refused === true };
    } finally { window.sanitizeCanvasHtml = keep; }
  }, SEC('sec_o75b', '<div>x</div>'));
  expect(r, `★템플릿 거부 ${JSON.stringify(r)}`).toEqual({ toasts: 1, isArr: true, len: 0, refused: true });
});
