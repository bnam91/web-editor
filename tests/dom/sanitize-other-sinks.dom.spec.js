/* SEC-SANITIZE-OTHER-SINKS-01 — 프로젝트 열기 «밖»에서 남이 만든 HTML 이 캔버스에 드는 길도 정리기(SEC-SANITIZE-CANVAS-SRCDOC-01 과 같은 꼴)를 지난다.
 *   표식 = 무해 속성 onsecmark(이름만 on… · 실행 0) · 재현 문자열 0.
 *   O1 canvas <style>(편집기 문서 전체에 먹는 CSS · 리뷰 2회차 N3) = 걷음 · style 속성은 그대로(양성)
 *   O2 템플릿 넣기(_loadCanvas 한 곳) · O3 컴포넌트 선반 · O4 붙여넣기(내부 클립보드) · O5 마켓 스크래치 그림 겹 · O6 온라인/MCP 아이콘 svg
 *   G1·G2(지킴) — 정리기가 툴바 단추 onclick 속성을 걷어도 템플릿 넣기·붙여넣기 뒤 📝·🔒 단추가 «눌린다»(rebindAll 안 지나는 두 문) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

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
