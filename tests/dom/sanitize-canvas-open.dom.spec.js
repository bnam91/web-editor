/* sanitize-canvas-open — SEC-SANITIZE-CANVAS-SRCDOC-01 (지디 261203) · 열기 정리기(sanitizeCanvasHtml)
 *   K* 걸러낼 꼴 하나씩 — 정리 뒤 그 꼴이 «없다»(실행 여부는 tests/e2e/sec-canvas-open-electron.spec.js 가 실앱 격리 프로필로 잰다)
 *   ⚠️P1·P2 의 «바이트 같음»은 «걸러낼 표적이 없는» 캔버스(앱 입구로 지은 것 · 실기 픽스처)에서만 성립한다 — 표적이 든 파일은 K 가 잰다(거기선 달라야 맞다).
 *   P1 앱 마크업 지킴(양성대조) — 앱 입구(window.add*Block)로 모든 블럭 종류를 넣은 캔버스(표적 0) = 고침 정리기 결과가 옛 정리기(OLD · 고침 전 판 그대로 베낌)와 바이트 같음
 *      · 열기 → 저장 → 다시 열기 → 저장 = 바이트 같음(고정점). 기준이 «날 파싱»이 아니라 OLD 인 까닭: 섹션 툴바 단추의 onclick 을 옛 정리기도 이미 벗긴다(고침과 무관).
 *   P2 실기 픽스처(tests/fixtures 의 캔버스 HTML · 표적 0) = 고침 정리기 결과 = OLD 결과
 *   ⚠️현빈 실제 프로젝트 폴더는 안 연다 — 픽스처·앱 입구로 지은 캔버스만. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp } = require('./_root-harness.js');
const { rosterOf, addKind } = require('./_block-roster-294.js');

const FIX = path.join(__dirname, '..', 'fixtures');
/* [이름, 넣을 마크업, 정리 뒤 «남으면 안 되는 것»의 선택자] — 페이지 CSP 에 unsafe-eval 이 없어 함수 글자 대신 선택자로.
 * frame/frameset 은 template·div 파서가 애초에 안 만든다(넣어도 0) ⇒ 칸 없음 · 정리기 목록엔 둔다. */
const CASES = [
  ['iframe srcdoc', '<iframe srcdoc="&lt;b&gt;x&lt;/b&gt;"></iframe>', 'iframe,[srcdoc]'],
  ['srcdoc 속성만', '<div srcdoc="x">a</div>', '[srcdoc]'],
  ['object', '<object data="x.html"></object>', 'object'],
  ['embed', '<embed src="x.html">', 'embed'],
  ['meta', '<meta http-equiv="refresh" content="0;url=https://example.invalid">', 'meta'],
  ['base', '<base href="https://example.invalid/">', 'base'],
  ['link import', '<link rel="import" href="x.html">', 'link'],
  ['form · formaction', '<form action="https://example.invalid"><button formaction="https://example.invalid">b</button></form><button formaction="x">c</button>', 'form,[formaction]'],
  ['animate href', '<svg><a><animate attributeName="href" values="#a"/><text>x</text></a></svg>', 'animate'],
  ['set xlink:href', '<svg><a><set attributeName="xlink:href" to="#a"/><text>x</text></a></svg>', 'set'],
  ['animateMotion href', '<svg><a><animateMotion attributeName="href" values="#a"/><text>x</text></a></svg>', 'animateMotion'],
  ['use 바깥 data:', '<svg><use href="data:image/svg+xml,%3Csvg/%3E"/></svg>', 'use[*|href]'],
  ['use 바깥 xlink', '<svg><use xlink:href="https://example.invalid/a.svg#x"/></svg>', 'use[*|href]'],
  ['style url(js)', '<div style="background:url(javascript:void(0))">a</div>', '[style]'],
  ['js: 공백·대소문자', '<a href=" JaVa\tScRiPt:void(0)">a</a>', 'a[href]'],
  ['vbscript:', '<a href="vbscript:x">a</a>', 'a[href]'],
  ['data:text/html', '<a href="data:text/html,x">a</a>', 'a[href]'],
  ['주소 속성 src js:', '<img src="javascript:void(0)">', 'img[src]'],
  ['중첩 template', '<div>a<template><img src="x.png"></template></div>', 'template'],
  ['math 그릇', '<div>a<math><mi>x</mi></math></div>', 'math'],
];

/** 고침 정리기 vs 고침 전 정리기(OLD = save-load.js 836ca691d 그대로 베낌 · «고침이 더 벗기는 것 0» 의 자) — 다르면 첫 어긋난 자리 앞뒤.
 *  OLD 는 evaluate 안에 둔다(페이지 CSP 에 unsafe-eval 이 없어 글로 넘겨 eval 할 수 없다). */
const cmp = (page, html) => page.evaluate((html) => {
  const OLD = (h) => {
    const tpl = document.createElement('template'); tpl.innerHTML = h; const root = tpl.content;
    root.querySelectorAll('script').forEach((el) => el.remove());
    root.querySelectorAll('*').forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase(); const val = (attr.value || '').replace(/\s+/g, '').toLowerCase();
        if (name.startsWith('on')) { el.removeAttribute(attr.name); continue; }
        if ((name === 'href' || name === 'src' || name === 'xlink:href' || name === 'formaction' || name === 'action') && val.startsWith('javascript:')) el.removeAttribute(attr.name);
      }
    });
    return root.firstChild ? tpl.innerHTML : '';
  };
  const a = window.sanitizeCanvasHtml(html), b = OLD(html);
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const lo = Math.max(0, i - 80), hi = lo + 160;   // 어긋난 자리 앞뒤(진단 글만 · 단언 대상 아님)
  return { len: html.length, same: a === b, fix: a === b ? '' : a.slice(lo, hi), old: a === b ? '' : b.slice(lo, hi) };
}, html);

async function boot(page) { const errs = await bootApp(page); return errs; }
const clean = (page, html, probe) => page.evaluate(([html, probe]) => {
  const tpl = document.createElement('template'); tpl.innerHTML = window.sanitizeCanvasHtml(html);
  return { left: !!tpl.content.querySelector(probe), text: tpl.innerHTML };
}, [html, probe]);

for (const [name, html, probe] of CASES) {
  test(`K ${name} — 열기 정리 뒤 0`, async ({ page }) => {
    await boot(page);
    const before = await page.evaluate(([html, probe]) => { const t = document.createElement('template'); t.innerHTML = html; return !!t.content.querySelector(probe); }, [html, probe]);
    expect(before, '[양성대조] 넣은 꼴이 정리 전엔 있다').toBe(true);
    const r = await clean(page, html, probe);
    expect(r.left, `★정리 뒤 남음 ${r.text}`).toBe(false);
  });
}

/* SEC r1 F3 — 정리기가 «정상 글·서식»을 잃지 않는다(데이터 손실 꼴 · 빨강: 2597bcbbf)
 *   style 안 scroll-behavior·overscroll-behavior 가 있어도 style(폭·자리·여백) 통째 그대로 · 글 속성(alt·title·aria-label)이 «JavaScript:» 로 시작해도 그대로 */
test('L1 style 에 scroll-behavior·overscroll-behavior 가 든 블럭 = style 통째 그대로', async ({ page }) => {
  await boot(page);
  const html = '<div class="text-block" style="width:300px;margin-left:24px;scroll-behavior:smooth;overscroll-behavior:contain">a</div>';
  const r = await page.evaluate((h) => { const t = document.createElement('template'); t.innerHTML = window.sanitizeCanvasHtml(h); return t.content.firstElementChild?.getAttribute('style') ?? null; }, html);
  expect(r, '★style 손실 0').toBe('width:300px;margin-left:24px;scroll-behavior:smooth;overscroll-behavior:contain');
});
test('L2 글 속성 alt·title·aria-label 이 «JavaScript:» 로 시작해도 그대로', async ({ page }) => {
  await boot(page);
  const html = '<img alt="JavaScript: 소개" title="javascript: 글" aria-label="JavaScript: 강의">';
  const r = await page.evaluate((h) => { const t = document.createElement('template'); t.innerHTML = window.sanitizeCanvasHtml(h); const e = t.content.firstElementChild; return [e.getAttribute('alt'), e.getAttribute('title'), e.getAttribute('aria-label')]; }, html);
  expect(r, '★글 속성 손실 0').toEqual(['JavaScript: 소개', 'javascript: 글', 'JavaScript: 강의']);
});

/* SEC r1 F1 — 열기는 «모든 페이지»를 정리한다 · 미리보기(모든 페이지를 돎)도 정리기를 지난다(빨강: 2597bcbbf)
 *   2쪽 파일 — 1쪽은 정상 · 2쪽에 걸러낼 꼴(무해 표식) → 열기 → state·저장 직렬화의 2쪽에 꼴 0 · 미리보기 DOM 에 꼴 0 */
test('M1 2쪽 파일 열기 → 2쪽 저장본·미리보기에 걸러낼 꼴 0', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(async () => {
    const d = JSON.parse(window.serializeProject());
    const p0 = d.pages[0];
    const bad = '<section class="section-block" id="sec_p2"><div class="section-inner"><div class="text-block" id="tb_p2"><div class="tb-body">둘째 쪽</div></div><iframe srcdoc="&lt;b&gt;x&lt;/b&gt;"></iframe><img src="x.png" onerror="window.__secPv=1"></div></section>';
    d.pages = [p0, { ...p0, id: 'page_sec2', name: 'Page 2', canvas: bad }];
    d.currentPageId = p0.id;
    await window.applyProjectData(d);
    const saved = JSON.parse(window.serializeProject()).pages.find((p) => p.id === 'page_sec2')?.canvas || '';
    window.enterPreview();
    const pv = document.getElementById('preview-content');
    const out = { kept: saved.includes('tb_p2'), savedBad: /<iframe|srcdoc|onerror/.test(saved), pvPages: pv?.querySelectorAll('.preview-page-block').length ?? 0, pvKept: !!pv?.querySelector('#tb_p2'), pvBad: !!pv?.querySelector('iframe,[srcdoc],[onerror]') };
    window.exitPreview();
    return out;
  });
  expect(r, `★2쪽 정리 ${JSON.stringify(r)}`).toEqual({ kept: true, savedBad: false, pvPages: 2, pvKept: true, pvBad: false });
});

test('K data-* 값 안 javascript: 글자는 그대로(그리는 블럭이 제 소독기로 다룬다)', async ({ page }) => {
  await boot(page);
  const r = await clean(page, '<div data-note="javascript: 글자">a</div>', '[data-note]');
  expect(r.left, `★data-* 지킴 ${r.text}`).toBe(true);
});

test('P1 표적 없는 앱 마크업(모든 블럭) = 고침 정리기 = 옛 정리기 · 열기·저장 고정점', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await boot(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.__sec = sec.id; window.__secEl = () => document.getElementById(window.__sec); });
  const roster = await rosterOf(page);
  const added = [];
  for (const k of roster) { if (!k.entry) continue; const a = await addKind(page, k, null); if (!a.err) added.push(k.cls); }
  expect(added.length, `[양성대조] 넣은 종류 ${added.join(',')}`).toBeGreaterThanOrEqual(10);
  const s1 = await page.evaluate(() => window.getSerializedCanvas());
  const c = await cmp(page, s1);
  expect(c.same, `★앱 마크업 지킴 = OLD 와 같음 (len ${c.len})\nfix ${c.fix}\nold ${c.old}`).toBe(true);
  const reopen = () => page.evaluate(async () => { await window.applyProjectData(JSON.parse(window.serializeProject())); return window.getSerializedCanvas(); });
  const s2 = await reopen(), s3 = await reopen();
  let k = 0; while (k < s2.length && s2[k] === s3[k]) k++;
  const lo = Math.max(0, k - 80), hi = lo + 160;
  expect(s3 === s2, `★열기·저장 고정점 @${k}\n2 ${s2.slice(lo, hi)}\n3 ${s3.slice(lo, hi)}`).toBe(true);
  expect(errs).toEqual([]);
});

test('P2 표적 없는 실기 픽스처 캔버스 = 고침 정리기 = 옛 정리기', async ({ page }) => {
  await boot(page);
  const files = ['mcp-canvas-fixture/canvas.html', 'text-props-golden.html', 'text-props-golden-mix.html', 'legacy-redact-asset.html'];   // sian-08 은 캔버스가 아니라 시안 문서(script·style·title) — 뺌
  for (const f of files) {
    const html = fs.readFileSync(path.join(FIX, f), 'utf8');
    const r = await cmp(page, html);
    expect([f, r.len > 500, r.same], `★픽스처 지킴 ${f}\nfix ${r.fix}\nold ${r.old}`).toEqual([f, true, true]);
  }
});

/* SEC r3 N1 — 정리한 «문자열»을 받는 쪽이 다시 파싱한다. 이름공간이 뒤바뀌는 꼴은 정리기가 본 DOM 엔 글(raw text)이었다가
 *   받는 쪽 파싱에서 요소·속성으로 살아난다(무해 표식 = 실행 안 되는 on 이름 속성 · 빨강: 351df623a).
 *   ★잣대 = 정리 결과를 «받는 쪽과 같은 div 맥락»으로 한 번 더 파싱했을 때 on 속성 0 · 정리 = 고정점(S(S(x)) === S(x)) */
const FLIP = '<div>a<math><mtext><table><mglyph><style><i onsecmark="1">m</i></style></mglyph></table></mtext></math></div>';
test('N1 이름공간 뒤바뀜 꼴 — 정리 한 번 뒤 받는 쪽 파싱에 on 속성 0 · 정리 = 고정점', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate((x) => {
    const doc = document.implementation.createHTMLDocument('');
    const ons = (h) => { const d = doc.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('*')].filter((e) => [...e.attributes].some((a) => a.name.startsWith('on'))).length; };
    const s1 = window.sanitizeCanvasHtml(x);
    return { raw: ons(x), sink: ons(s1), fixed: window.sanitizeCanvasHtml(s1) === s1, s1 };
  }, FLIP);
  expect(r.raw, '[양성대조] 첫 파싱엔 표식이 글이라 on 속성 0(정리기가 못 보는 꼴)').toBe(0);
  expect({ sink: r.sink, fixed: r.fixed }, `★받는 쪽 파싱 ${r.s1}`).toEqual({ sink: 0, fixed: true });
});

/* SEC r3 N4 — 한 쪽이라도 정리가 실패하면 열기를 거부한다('' 로 바꿔 조용히 넣지 않는다) · state·캔버스·부른 쪽 객체 손 0(빨강: 351df623a)
 *   실패를 만드는 손 = innerHTML 설정이 표식 글을 받으면 던지게(시험 안에서만 · 끝나면 되돌림) */
test('N4 정리 실패 = 열기 거부 · state·캔버스·파일 객체 손 0', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(async () => {
    const d = JSON.parse(window.serializeProject());
    const p0 = d.pages[0];
    const bad = '<section class="section-block" id="sec_n4"><div class="section-inner">SECN4THROW</div></section>';
    d.pages = [p0, { ...p0, id: 'page_n4', name: 'Page 2', canvas: bad }];
    d.currentPageId = p0.id;
    const pagesRef = window.state.pages, canvasBefore = document.getElementById('canvas').innerHTML;
    const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: desc.get, set(v) { if (typeof v === 'string' && v.includes('SECN4THROW')) throw new RangeError('시험 — 정리 실패'); return desc.set.call(this, v); } });
    let threw = false;
    try { await window.applyProjectData(d); } catch (_) { threw = true; } finally { Object.defineProperty(Element.prototype, 'innerHTML', desc); }
    return { threw, samePages: window.state.pages === pagesRef, sameCanvas: document.getElementById('canvas').innerHTML === canvasBefore, fileKept: d.pages[1].canvas === bad };
  });
  expect(r, `★열기 거부 ${JSON.stringify(r)}`).toEqual({ threw: true, samePages: true, sameCanvas: true, fileKept: true });
});

/* SEC r3 N5 — 열기는 부른 쪽 객체(커밋 스냅샷·탭 캐시 등 복구용 사본)를 고쳐 쓰지 않는다 · 정리한 사본만 state 로(빨강: 351df623a) */
test('N5 열기 = 부른 쪽 pages 손 0 · state 는 정리한 사본', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(async () => {
    const d = JSON.parse(window.serializeProject());
    const raw = '<section class="section-block" id="sec_n5"><div class="section-inner"><i onsecmark="1">n5</i></div></section>';
    d.pages = [{ ...d.pages[0], canvas: raw }];
    await window.applyProjectData(d);
    return { callerKept: d.pages[0].canvas === raw, copy: window.state.pages[0] !== d.pages[0], cleaned: !window.state.pages[0].canvas.includes('onsecmark') };
  });
  expect(r, `★부른 쪽 손 0 ${JSON.stringify(r)}`).toEqual({ callerKept: true, copy: true, cleaned: true });
});

/* SEC r3 N4 — 길마다: 정리가 실패하면 그 길을 «안 탄다» · 화면 그대로 · 저장 바이트 무변 · 빈/반쪽 판 저장 0 · 알림 한 줄(빨강: 351df623a)
 *   실패를 만드는 손 = innerHTML 설정이 표식 글(SECN4THROW)을 받으면 던지게(시험 안에서만 · 끝나면 되돌림) · 알림 = window.showToast 받아 적기 */
const arm = (page) => page.evaluate(() => {
  window.__toasts = [];
  const t = window.showToast; window.showToast = (m, ...a) => { window.__toasts.push(String(m)); return t?.(m, ...a); };
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  window.__armThrow = () => Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: d.get, set(v) { if (typeof v === 'string' && v.includes('SECN4THROW')) throw new RangeError('시험 — 정리 실패'); return d.set.call(this, v); } });
  window.__disarm = () => Object.defineProperty(Element.prototype, 'innerHTML', d);
  window.__told = () => window.__toasts.some((m) => m.includes('안전하게 읽지 못'));
  /* 열기 뒤 미룬 일(rAF·타이머)이 캔버스를 만지는 걸 «전»과 «후» 둘 다 같은 자리에서 기다려 비교한다 · 다르면 첫 어긋난 자리를 알려 줌 */
  window.__settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))));
  /* 로그 발췌 폭(단언 창 아님 — 판정은 위 «전체 ===» · fixed-window-census 가 세는 소스 게이트 창과 다른 일) */
  const LOG_W = 40;
  window.__diffAt = (a, b) => { if (a === b) return null; let i = 0; while (i < a.length && a[i] === b[i]) i++; return { i, was: a.slice(Math.max(0, i - LOG_W), i + LOG_W), now: b.slice(Math.max(0, i - LOG_W), i + LOG_W) }; };
});
/* 2쪽 판(2쪽 글에 표식) 짓는 손 — 페이지 CSP 에 unsafe-eval 이 없어 함수를 넘기지 못한다 ⇒ arm 이 window 에 심는다 */
const armTwo = (page) => page.evaluate(() => {
  window.__twoPage = () => {
    const d = JSON.parse(window.serializeProject()); const p0 = d.pages[0];
    if (!p0.canvas.includes('section-block')) p0.canvas = '<section class="section-block" id="sec_n4a"><div class="section-inner"><div class="text-block" id="tb_n4a"><div class="tb-body">첫 쪽</div></div></div></section>';
    d.pages = [p0, { ...p0, id: 'page_n4b', name: 'Page 2', canvas: '<section class="section-block" id="sec_n4b"><div class="section-inner">SECN4THROW</div></section>' }];
    d.currentPageId = p0.id; return d;
  };
});
const snap = () => ({ pid: window.state.currentPageId, n: window.state.pages.length, canvas: document.getElementById('canvas').innerHTML, ser: window.serializeProject() });

test('N4a 페이지 전환 — 갈 쪽 정리 실패 = 안 옮김 · 화면·저장 바이트 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page); await armTwo(page);
  const r = await page.evaluate(async () => {
    window.applyProjectData(window.__twoPage());   // 열기 땐 표식 = 정상 글(던지기 전)
    await window.__settle();
    const c = document.getElementById('canvas');
    const b = { pid: window.state.currentPageId, canvas: c.innerHTML, ser: window.serializeProject() };
    window.__armThrow();
    try { await window.switchPage('page_n4b'); } catch (_) {} finally { window.__disarm(); }
    await window.__settle();
    return { res: { samePid: window.state.currentPageId === b.pid, sameCanvas: c.innerHTML === b.canvas, sameSave: window.serializeProject() === b.ser, told: window.__told() }, diff: window.__diffAt(b.canvas, c.innerHTML) };
  });
  expect(r.res, `★페이지 전환 ${JSON.stringify(r)}`).toEqual({ samePid: true, sameCanvas: true, sameSave: true, told: true });
});

test('N4b 보던 쪽 지우기 — 옮겨 갈 쪽 정리 실패 = 안 지움 · 화면·저장 바이트 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page); await armTwo(page);
  const r = await page.evaluate(async () => {
    window.applyProjectData(window.__twoPage());
    await window.__settle();
    const c = document.getElementById('canvas');
    const b = { pid: window.state.currentPageId, n: window.state.pages.length, canvas: c.innerHTML, ser: window.serializeProject() };
    const cf = window.confirm; window.confirm = () => true;
    window.__armThrow();
    try { await window.deletePage(b.pid); } catch (_) {} finally { window.__disarm(); window.confirm = cf; }
    await window.__settle();
    return { res: { samePid: window.state.currentPageId === b.pid, sameN: window.state.pages.length === b.n, sameCanvas: c.innerHTML === b.canvas, sameSave: window.serializeProject() === b.ser, told: window.__told() }, diff: window.__diffAt(b.canvas, c.innerHTML) };
  });
  expect(r.res, `★쪽 지우기 ${JSON.stringify(r)}`).toEqual({ samePid: true, sameN: true, sameCanvas: true, sameSave: true, told: true });
});

/* 탭 전환 — 하니스 = collab-tab-attach 꼴(가짜 electronAPI · 파일 = Map). 캔버스는 이미 비운 뒤라 «화면 그대로»가 아니라
 *   «그 탭 = 못 읽은 판으로 쥠»: 저장 거절(tab-not-loaded) · 두 파일 바이트 무변 · 알림 */
test('N4c 탭 전환 — 열 탭 정리 실패 = 못 읽은 판으로 쥠 · 두 파일 바이트 무변 · 저장 거절 · 알림', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(async () => {
    const [A, B] = ['proj_n4a', 'proj_n4b'];
    const project = (id, body) => ({ ...window.buildEmptyProject(id, id), id, name: id, version: 2, currentPageId: 'page_1',
      pages: [{ id: 'page_1', name: 'P', pageSettings: {}, canvas: `<div class="section-block" id="sec_${id}"><div class="section-inner"><div class="tb">${body}</div></div></div>` }] });
    const files = new Map([[A, project(A, 'a')], [B, project(B, 'SECN4THROW')]]);
    const orig = { A: JSON.stringify(files.get(A)), B: JSON.stringify(files.get(B)) };
    const saves = [];
    const fake = {
      loadProject: async (id) => JSON.parse(JSON.stringify(files.get(id) || null)),
      saveProject: async (p) => { saves.push(p.id); files.set(p.id, JSON.parse(JSON.stringify(p))); return { ok: true }; },
      saveProjectSync: () => ({ ok: true }),
    };
    window.electronAPI = new Proxy(fake, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) });
    window.loadProjectForOpen = async (id) => JSON.parse(JSON.stringify(files.get(id)));
    window.openTabs = [{ id: A, name: A, _cache: JSON.stringify(files.get(A)) }, { id: B, name: B }];
    window.activeProjectId = A; history.replaceState(null, '', '?project=' + A);
    window.applyProjectData(JSON.parse(orig.A));
    window.__armThrow();
    let threw = false;
    try { await window.switchTab(B); } catch (_) { threw = true; } finally { window.__disarm(); }
    const sv = await window.saveProjectToFile(window.serializeProject(), { projectId: B });
    return { held: !!window.isTabFirstLoading?.(B), refused: sv?.reason === 'tab-not-loaded', fileA: JSON.stringify(files.get(A)) === orig.A, fileB: JSON.stringify(files.get(B)) === orig.B, savesB: saves.filter((x) => x === B).length, told: window.__told(), tabTold: window.__toasts.some((m) => m.includes('이 탭을 열지 않았')), threw };
  });
  expect({ ...r, threw: undefined }, `★탭 전환 ${JSON.stringify(r)}`).toEqual({ held: true, refused: true, fileA: true, fileB: true, savesB: 0, told: true, tabTold: true, threw: undefined });   // tabTold = r3 R3-6 — 탭 길은 화면이 «그대로» 아님 ⇒ 사실대로
});

test('N4d 협업 받은 섹션 — 정리 실패 = 안 붙임 · 화면·저장 바이트 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    const sec = c.querySelector('.section-block');
    const b = { canvas: c.innerHTML, ser: window.serializeProject() };
    window.__armThrow();
    let res;
    try { res = window.collabSync._internals.applyPatch({ pageId: window.state.currentPageId, sectionId: sec.id, hash: 'h_n4d', seq: 1, html: `<section class="section-block" id="${sec.id}"><div class="section-inner">SECN4THROW</div></section>` }); }
    catch (e) { res = 'threw'; } finally { window.__disarm(); }
    return { res, sameCanvas: c.innerHTML === b.canvas, sameSave: window.serializeProject() === b.ser, told: window.__toasts.some((m) => m.includes('안전하게 읽지 못')) };
  });
  expect(r, `★협업 받은 섹션 ${JSON.stringify(r)}`).toEqual({ res: false, sameCanvas: true, sameSave: true, told: true });
});

/* (r155 «undo 는 정리기 길에 안 넣는다»는 리뷰 3회차에서 전제가 깨져 거둠 — 지금은 U2·U3 가 «되살림도 정리기를 지난다»를 잰다)
 *   전제: 라이브 DOM 으로 들어오는 길이 «전부» 고정점일 때만 안전.
 *   U1 = 그 전제의 지킴: 열기 고정점으로 지은 라이브 → 편집 몇 번 → 스냅샷 문자열(getSerializedCanvas = pushHistory 가 쓰는 것)
 *   ① 다시 파싱해도 바이트 같음 ② 정리기 = 앱이 붙이는 섹션 툴바 단추 on 속성(로드 때 다시 붙임)만 빼고 바이트 같음 ③ 무해 표식 0 */
test('U1 열기 고정점 → 편집 몇 번 → 스냅샷 문자열 = 다시 파싱·다시 정리해도 같음(툴바 단추 on 속성 빼고)', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(async () => {
    const d = JSON.parse(window.serializeProject());
    d.pages = [{ ...d.pages[0], canvas: '<section class="section-block" id="sec_u1"><div class="section-inner"><div class="text-block" id="tb_u1"><div class="tb-body">u1</div></div><i onsecmark="1">m</i></div></section>' }];
    window.applyProjectData(d);
    await window.addSection(); await window.addSection();
    window.pushHistory?.('U1 편집');
    const s = window.getSerializedCanvas();
    const doc = document.implementation.createHTMLDocument('');
    const dv = doc.createElement('div'); dv.innerHTML = s;
    const reparse = dv.innerHTML === s;
    const holders = [...dv.querySelectorAll('*')].filter((e) => [...e.attributes].some((a) => a.name.startsWith('on')));
    const nonToolbar = holders.filter((e) => !e.closest('.section-toolbar') && !e.classList.contains('st-btn')).map((e) => e.outerHTML.slice(0, 80));
    holders.forEach((e) => [...e.attributes].forEach((a) => { if (a.name.startsWith('on')) e.removeAttribute(a.name); }));
    return { reparse, sanSame: window.sanitizeCanvasHtml(s) === dv.innerHTML, nonToolbar, marker: s.includes('onsecmark'), sections: dv.querySelectorAll('.section-block').length };
  });
  expect(r.sections, '[양성대조] 편집이 섹션을 늘렸다').toBeGreaterThanOrEqual(3);
  expect({ reparse: r.reparse, sanSame: r.sanSame, nonToolbar: r.nonToolbar, marker: r.marker }, `★스냅샷 고정점 ${JSON.stringify(r)}`).toEqual({ reparse: true, sanSame: true, nonToolbar: [], marker: false });
});

/* ═══ SEC r4 — 리뷰 3회차 R3-1·R3-2·R3-4·R3-5·R3-6 · undo 정리(빨강: 544f1676e) · 무해 표식만(onsecmark · SECN4THROW) ═══ */

/* R3-1 — 정리기 작업 문서(스크립트 꺼짐)와 편집 창(켜짐)이 «같게» 읽어야 고정점이 참이다 ⇒ 잣대 = 정리 결과를 «편집 창의» div 에 넣어도 on 속성 0 */
const LIVE_CASES = [
  ['noscript 속 주석 꼴', '<div>a<noscript><!-- </noscript><i onsecmark="1">m</i> --></noscript></div>'],
  ['noscript 그릇', '<div>a<noscript><i onsecmark="1">m</i></noscript></div>'],
  ['noembed·noframes·xmp 그릇', '<div>a<noembed>x</noembed><noframes>y</noframes><xmp>z</xmp></div>'],
];
for (const [name, html] of LIVE_CASES) {
  test(`R3-1 ${name} — 정리 결과를 편집 창 div 에 넣어도 on 속성 0 · 그릇 0`, async ({ page }) => {
    await boot(page);
    const r = await page.evaluate((html) => {
      const out = window.sanitizeCanvasHtml(html);
      const live = document.createElement('div'); live.innerHTML = out;   // 편집 창 = 스크립트 켜짐 파싱
      const on = [...live.querySelectorAll('*')].filter((e) => [...e.attributes].some((a) => a.name.startsWith('on'))).length;
      return { on, box: live.querySelectorAll('noscript,noembed,noframes,xmp').length, out };
    }, html);
    expect({ on: r.on, box: r.box }, `★편집 창 파싱 ${r.out}`).toEqual({ on: 0, box: 0 });
  });
}

/* R3-2 — 문자열 아닌 canvas(배열)는 받는 쪽 innerHTML 이 날 글로 바꾼다 ⇒ 정리기·열기·협업 모두 거부(N4 와 같은 «열지 않음 + 알림») */
test('R3-2 열기 — 배열 canvas = 열기 거부 · state·화면 손 0 · 표식 0 · 알림', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(() => {
    const c = document.getElementById('canvas');
    const d = JSON.parse(window.serializeProject());
    const b = { pages: window.state.pages, canvas: c.innerHTML };
    d.pages = [{ ...d.pages[0], canvas: ['<section class="section-block" id="sec_r32"><div class="section-inner"><i onsecmark="1">m</i></div></section>'] }];
    let threw = false; try { window.applyProjectData(d); } catch (_) { threw = true; }
    let direct = 'ret'; try { window.sanitizeCanvasHtml(['<i onsecmark="1">m</i>']); } catch (_) { direct = 'threw'; }
    return { threw, direct, samePages: window.state.pages === b.pages, sameCanvas: c.innerHTML === b.canvas, mark: !!c.querySelector('[onsecmark]'), told: window.__told() };
  });
  expect(r, `★배열 canvas ${JSON.stringify(r)}`).toEqual({ threw: true, direct: 'threw', samePages: true, sameCanvas: true, mark: false, told: true });
});

test('R3-2 협업 — 받은 섹션 html 이 배열 = 안 붙임 · 표식 0 · 알림', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    const sec = c.querySelector('.section-block');
    const b = { canvas: c.innerHTML };
    let res;
    try { res = window.collabSync._internals.applyPatch({ pageId: window.state.currentPageId, sectionId: sec.id, hash: 'h_r32', seq: 1, html: [`<section class="section-block" id="${sec.id}"><div class="section-inner"><i onsecmark="1">m</i></div></section>`] }); }
    catch (e) { res = 'threw'; }
    return { res, sameCanvas: c.innerHTML === b.canvas, mark: !!c.querySelector('[onsecmark]'), told: window.__toasts.some((m) => m.includes('안전하게 읽지 못')) };
  });
  expect(r, `★협업 배열 ${JSON.stringify(r)}`).toEqual({ res: false, sameCanvas: true, mark: false, told: true });
});

/* R3-4 — 표 data-cell-align 은 편집 때 다시 그리는 thead/tbody 의 style 속성에 들어간다 ⇒ left/center/right 만 */
test('R3-4 표 data-cell-align 에 표식 — 열고 머리·줄 고쳐 다시 그려도 표식 속성 0 · 가운데', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    window.selectSection?.(c.querySelector('.section-block'));
    const before = new Set(c.querySelectorAll('.table-block'));
    await window.addTableBlock?.({ headers: ['a', 'b'], rows: [['1', '2']] });
    const t0 = [...c.querySelectorAll('.table-block')].find((x) => !before.has(x));
    if (!t0) return { err: '표 없음' };
    const id = t0.id;
    const d = JSON.parse(window.serializeProject()); const pg = d.pages.find((p) => p.id === d.currentPageId);
    const doc = document.implementation.createHTMLDocument(''); const box = doc.createElement('div'); box.innerHTML = pg.canvas;
    box.querySelector('#' + CSS.escape(id)).setAttribute('data-cell-align', 'center" onsecmark="1');
    pg.canvas = box.innerHTML;
    window.applyProjectData(d);
    const res = window.updateTableBlock(id, { headers: ['h1', 'h2'], rows: [['x', 'y']] });
    const t = document.getElementById(id);
    return { ok: !!res?.ok, mark: t ? t.querySelectorAll('[onsecmark]').length : -1, align: t?.querySelector('tbody td')?.style.textAlign || '' };
  });
  expect(r.err, '[양성대조] 표를 지었다').toBeUndefined();
  expect(r, `★표 정렬 ${JSON.stringify(r)}`).toEqual({ ok: true, mark: 0, align: 'center' });
});

/* R3-5 — await(스크래치 층 바꾸기) 사이에 갈 장 글이 바뀌어 정리가 실패하면: 안 옮김 · 화면·저장 바이트 그대로 · 알림
 *   손 = 스크래치 층 바꾸기를 가짜로(기다리는 동안 갈 장 글에 SECN4THROW 를 넣는다 · 첫 부름만) */
const armRace = (page) => page.evaluate(() => {
  window.__twoClean = () => {
    const d = JSON.parse(window.serializeProject()); const p0 = d.pages[0];
    if (!p0.canvas.includes('section-block')) p0.canvas = '<section class="section-block" id="sec_r35a"><div class="section-inner"><div class="text-block" id="tb_r35a"><div class="tb-body">첫 쪽</div></div></div></section>';
    d.pages = [p0, { ...p0, id: 'page_r35b', name: 'Page 2', canvas: '<section class="section-block" id="sec_r35b"><div class="section-inner">둘째 쪽</div></section>' }];
    d.currentPageId = p0.id; return d;
  };
  window.__raceScratch = () => {
    const orig = window.switchScratchPage; let n = 0;
    window.switchScratchPage = async (...a) => {
      if (n++ === 0) { const pg = window.state.pages.find((p) => p.id === 'page_r35b'); pg.canvas = '<section class="section-block" id="sec_r35b"><div class="section-inner">SECN4THROW</div></section>'; }
      return orig?.(...a);
    };
    return () => { window.switchScratchPage = orig; };
  };
});

test('R3-5 페이지 전환 — 기다리는 사이 갈 장이 바뀌어 정리 실패 = 안 옮김 · 화면·저장 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page); await armRace(page);
  const r = await page.evaluate(async () => {
    window.applyProjectData(window.__twoClean());
    await window.__settle();
    const c = document.getElementById('canvas');
    const b = { pid: window.state.currentPageId, canvas: c.innerHTML };
    const undoRace = window.__raceScratch();
    window.__armThrow();
    try { await window.switchPage('page_r35b'); } catch (_) {} finally { window.__disarm(); undoRace(); }
    await window.__settle();
    return { res: { samePid: window.state.currentPageId === b.pid, sameCanvas: c.innerHTML === b.canvas, told: window.__told() }, diff: window.__diffAt(b.canvas, c.innerHTML) };
  });
  expect(r.res, `★경합 페이지 전환 ${JSON.stringify(r)}`).toEqual({ samePid: true, sameCanvas: true, told: true });
});

test('R3-5 보던 쪽 지우기 — 기다리는 사이 옮겨 갈 장이 바뀌어 정리 실패 = 안 지움 · 화면 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page); await armRace(page);
  const r = await page.evaluate(async () => {
    window.applyProjectData(window.__twoClean());
    await window.__settle();
    const c = document.getElementById('canvas');
    const b = { pid: window.state.currentPageId, n: window.state.pages.length, canvas: c.innerHTML };
    const cf = window.confirm; window.confirm = () => true;
    const undoRace = window.__raceScratch();
    window.__armThrow();
    try { await window.deletePage(b.pid); } catch (_) {} finally { window.__disarm(); undoRace(); window.confirm = cf; }
    await window.__settle();
    return { res: { samePid: window.state.currentPageId === b.pid, sameN: window.state.pages.length === b.n, sameCanvas: c.innerHTML === b.canvas, told: window.__told() }, diff: window.__diffAt(b.canvas, c.innerHTML) };
  });
  expect(r.res, `★경합 쪽 지우기 ${JSON.stringify(r)}`).toEqual({ samePid: true, sameN: true, sameCanvas: true, told: true });
});

/* R3-6 — 가지 전환이 거부되면 가게 이름도 옛 가지(안 되돌리면 옛 가지 편집이 새 이름 칸에 들어간다) */
test('R3-6 가지 전환 거부 = 지금 가지 이름 그대로 · 화면 그대로', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(() => {
    const c = document.getElementById('canvas');
    const key = window.activeProjectId ? `web-editor-branches-${window.activeProjectId}` : 'web-editor-branches';   // branch-system.js getBranchKey 와 같은 꼴(모듈이라 전역 아님)
    const d = JSON.parse(window.serializeProject());
    const bad = { ...d, pages: [{ ...d.pages[0], canvas: '<section class="section-block" id="sec_r36"><div class="section-inner">SECN4THROW</div></section>' }] };
    localStorage.setItem(key, JSON.stringify({ current: 'main', branches: { main: { snapshot: JSON.stringify(d), updatedAt: 1 }, dev: { snapshot: JSON.stringify(bad), updatedAt: 1 } } }));
    const b = { canvas: c.innerHTML };
    window.__armThrow();
    try { window.switchBranch('dev'); } catch (_) {} finally { window.__disarm(); }
    const cur = JSON.parse(localStorage.getItem(key) || '{}').current;
    localStorage.removeItem(key);
    return { cur, sameCanvas: c.innerHTML === b.canvas, told: window.__told() };
  });
  expect(r, `★가지 전환 거부 ${JSON.stringify(r)}`).toEqual({ cur: 'main', sameCanvas: true, told: true });
});

test('R3-6 도형 SVG 정리 거부 = 던지지 않고 {ok:false}', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(() => {
    window.__armThrow();
    let out; try { out = window.GRAPH_SHAPE.sanitizeShapeSvg('<svg viewBox="0 0 10 10"><text>SECN4THROW</text></svg>'); } catch (_) { out = 'threw'; } finally { window.__disarm(); }
    return out === 'threw' ? 'threw' : { ok: out.ok };
  });
  expect(r, `★도형 SVG ${JSON.stringify(r)}`).toEqual({ ok: false });
});

/* undo — 리뷰 3회차가 «들어오는 길 전부 고정점» 전제를 깸 ⇒ 되살리는 칸도 정리기를 지난다
 *   U2: 정리기 밖 입구(시험에선 직접 넣기)로 라이브에 든 표식 → 칸에 찍힘 → 지움 → ⌘Z = 블럭은 돌아오고 표식 속성 0
 *   U3: 되살릴 칸 정리 실패 = 안 되살림 · 칸 자리(pos)·화면 그대로 · 알림 */
const armUndo = (page, inner) => page.evaluate(async (inner) => {
  const c = document.getElementById('canvas');
  if (!c.querySelector('.section-block')) await window.addSection();
  const si = c.querySelector('.section-block .section-inner');
  window.pushHistory?.('U 전');
  si.insertAdjacentHTML('beforeend', `<div class="text-block" id="tb_undo">${inner}</div>`);
  window.pushHistory?.('U 넣음');
  document.getElementById('tb_undo').remove();
  window.pushHistory?.('U 지움');
}, inner);

test('U2 ⌘Z 되살림 = 정리기를 지남 — 정리기 밖 입구로 든 표식이 되살려도 속성 0 · 블럭은 돌아옴', async ({ page }) => {
  await boot(page);
  await armUndo(page, '<div class="tb-body"><i onsecmark="1">m</i></div>');
  const r = await page.evaluate(() => {
    window.undo();
    const t = document.getElementById('tb_undo');
    return { back: !!t, mark: document.querySelectorAll('#canvas [onsecmark]').length };
  });
  expect(r, `★⌘Z 되살림 ${JSON.stringify(r)}`).toEqual({ back: true, mark: 0 });
});

test('U3 ⌘Z 되살릴 칸 정리 실패 = 안 되살림 · 칸 자리·화면 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page);
  await armUndo(page, '<div class="tb-body">SECN4THROW</div>');
  const r = await page.evaluate(() => {
    const c = document.getElementById('canvas');
    const b = { pos: window.getHistoryTip().pos, canvas: c.innerHTML };
    window.__armThrow();
    let threw = false; try { window.undo(); } catch (_) { threw = true; } finally { window.__disarm(); }
    return { threw, samePos: window.getHistoryTip().pos === b.pos, sameCanvas: c.innerHTML === b.canvas, back: !!document.getElementById('tb_undo'), told: window.__toasts.some((m) => m.includes('안전하게 읽지 못')) };
  });
  expect(r, `★⌘Z 거부 ${JSON.stringify(r)}`).toEqual({ threw: false, samePos: true, sameCanvas: true, back: false, told: true });
});


/* U4(지킴 · 지디 r167 덧) — ⌘Z 되살림이 정리기를 지나며 툴바 단추 onclick 을 걷어도, 열 때처럼 다시 붙어 «눌린다»
 *   잣대: 되살린 뒤 모든 섹션의 📝·🔒·✨ 단추를 눌러(btn.click) 앱 함수가 불린 수 = 있는 단추 수 · 양성대조 = 📝·✨ 단추가 있다 */
test('U4 ⌘Z 뒤 섹션 툴바 단추(📝·🔒·✨)가 눌린다 — 정리기가 걷은 onclick 을 다시 붙임', async ({ page }) => {
  await boot(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    window.pushHistory?.('U4 전');
    await window.addSection();
    window.pushHistory?.('U4 더함');
    window.undo();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300))));
    const calls = { memo: 0, protect: 0, ai: 0 };
    const keep = { m: window.toggleSectionMemoPopover, p: window.toggleSectionProtectionPopover, a: window.openAIFillUI };
    window.toggleSectionMemoPopover = () => { calls.memo++; };
    window.toggleSectionProtectionPopover = () => { calls.protect++; };
    window.openAIFillUI = () => { calls.ai++; };
    const has = { memo: 0, protect: 0, ai: 0 };
    try {
      for (const sec of c.querySelectorAll('.section-block')) {
        const tb = sec.querySelector(':scope > .section-toolbar'); if (!tb) continue;
        for (const [k, sel] of [['memo', '.st-memo-btn'], ['protect', '.st-protected-btn'], ['ai', '.st-ai-fill-btn']]) {
          const b = tb.querySelector(sel); if (b) { has[k]++; b.click(); }
        }
      }
    } finally { window.toggleSectionMemoPopover = keep.m; window.toggleSectionProtectionPopover = keep.p; window.openAIFillUI = keep.a; }
    return { has, calls, rawOn: c.querySelectorAll('.st-btn[onclick]').length };
  });
  expect(r.has.memo > 0 && r.has.ai > 0, `[양성대조] 📝·✨ 단추가 있다 ${JSON.stringify(r)}`).toBe(true);
  expect(r.calls, `★⌘Z 뒤 단추 눌림 ${JSON.stringify(r)}`).toEqual(r.has);
});

/* r5 R4-1 — 정리기는 div 맥락에서 본다 · id 로 찾은 요소 «자리에서» 다시 읽는 넣기(협업 패치·범위 undo)는 그 요소가 svg 안이면 해석이 달라진다
 *   ⇒ 섹션은 #canvas 직계에서만 찾고(㉠) · 넣을 노드는 div 맥락에서 파싱해 넣는다(㉡). 표식 = 무해 속성 onsecmark */
const R4_SEC = (id, inner) => `<div class="section-block" id="${id}"><div class="section-inner">${inner}</div></div>`;
const R4_NEST = (id) => `<svg width="1" height="1"><g id="${id}" class="section-block"></g></svg>`;
const R4_NEST_BARE = (id) => `<svg width="1" height="1"><g id="${id}"></g></svg>`;
/* .section-inner 는 style «뒤»(div 는 svg 밖으로 빠져나오는 꼴이라 앞에 두면 style 이 HTML 쪽에서 읽힘) · 없으면 앱 다시 묶기(bindSectionDropZone)가 던진다 */
/* OTHER-SINKS-01 뒤: 정리기가 style 을 걷어 이 꼴의 «나르는 그릇»이 없어짐(날 글로 직렬화되는 그릇 전부 걷힘) ⇒ R4-1 칸은 «찾기·넣기 결과» 지킴으로 남는다 · 들어온 짐 = data-r4box */
/* 리뷰 7회차 INFO — 표식(mark 0) 쪽은 style 걷기로 «구조로» 닫혀 이제 늘 0(빈 단언) · R4-1 구멍(찾기·맥락)을 재는 것은 자리 단언(top·nestG)이다 */
const R4_BOX = (id) => `<section class="section-block" id="${id}"><style><i onsecmark="1">m</i></style><div class="section-inner" data-r4box="1"></div></section>`;
const r4Scoped = (page) => page.evaluate(() => { const real = window.collabSync; window.collabSync = Object.assign({}, real, { isActive: () => true }); });

test('R4-1 협업 패치 — 받은 섹션 id 가 svg 안 요소와 겹쳐도 그 자리에 안 넣음 · 표식 0', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(({ host, box }) => {
    const c = document.getElementById('canvas');
    c.insertAdjacentHTML('beforeend', host);
    let res, err = null;   // 앱이 svg 안 .section-block 을 섹션으로 보고 던질 수 있다 — 던짐은 적고(근거) 넣기 결과로 판정
    try { res = window.collabSync._internals.applyPatch({ pageId: window.state.currentPageId, sectionId: 'sec_r41z', hash: 'h_r41', seq: 1, html: box }); } catch (e) { err = String(e && e.stack).slice(0, 300); }
    return { res, err, mark: document.querySelectorAll('[onsecmark]').length, top: [...c.children].some((x) => x.id === 'sec_r41z') };
  }, { host: R4_SEC('sec_r41h', R4_NEST('sec_r41z')), box: R4_BOX('sec_r41z') });
  expect({ err: r.err, mark: r.mark, top: r.top }, `★협업 svg 안 id ${JSON.stringify(r)}`).toEqual({ err: null, mark: 0, top: true });
});

test('R4-1 범위 ⌘Z 넣기 — 앞 섹션 id 가 svg 안 요소와 겹쳐도 그 자리 뒤에 안 넣음 · 표식 0 · 섹션 돌아옴', async ({ page }) => {
  await boot(page); await arm(page); await r4Scoped(page);
  const r = await page.evaluate(({ html }) => {
    const c = document.getElementById('canvas');
    let step = 'set', err = null, b = { ...window._collabScopedUndoStats };
    try {
      c.innerHTML = html; step = 'clear'; window.clearHistory();
      step = 'push1'; window.pushHistory('R41 전');
      step = 'push2'; document.getElementById('sec_r41x').remove(); window.pushHistory('R41 지움');
      b = { ...window._collabScopedUndoStats };
      step = 'undo'; window.undo(); step = 'done';
    } catch (e) { err = step + ' ' + String(e && e.stack).slice(0, 300); }
    return { step, err, scoped: window._collabScopedUndoStats.scopedCalls - b.scopedCalls, mark: document.querySelectorAll('[onsecmark]').length, back: [...c.children].some((x) => x.id === 'sec_r41x') };
  }, { html: R4_SEC('sec_r41a', R4_NEST('sec_r41p')) + R4_SEC('sec_r41p', 'p') + R4_BOX('sec_r41x') });
  expect({ err: r.err, scoped: r.scoped, mark: r.mark, back: r.back }, `★범위 넣기 ${JSON.stringify(r)}`).toEqual({ err: null, scoped: 1, mark: 0, back: true });
});

/* 지디 r173 ㉡ — 앱이 «svg 안 .section-block» 을 섹션으로 묶다 던지는 장면을 피한 같은 재기(id 만 같음 · class 없음) */
test('R4-1 범위 ⌘Z 넣기(class 없는 svg 요소 · 앱 다시 묶기 안 던짐) — 앞 섹션 id 가 svg 안 요소와 겹쳐도 그 자리 뒤에 안 넣음 · 표식 0 · 섹션 돌아옴', async ({ page }) => {
  await boot(page); await arm(page); await r4Scoped(page);
  const r = await page.evaluate(({ html }) => {
    const c = document.getElementById('canvas');
    let step = 'set', err = null, b = { ...window._collabScopedUndoStats };
    try {
      c.innerHTML = html; step = 'clear'; window.clearHistory();
      step = 'push1'; window.pushHistory('R41 전');
      step = 'push2'; document.getElementById('sec_r41x').remove(); window.pushHistory('R41 지움');
      b = { ...window._collabScopedUndoStats };
      step = 'undo'; window.undo(); step = 'done';
    } catch (e) { err = step + ' ' + String(e && e.stack).slice(0, 300); }
    return { step, err, scoped: window._collabScopedUndoStats.scopedCalls - b.scopedCalls, mark: document.querySelectorAll('[onsecmark]').length, back: [...c.children].some((x) => x.id === 'sec_r41x') };
  }, { html: R4_SEC('sec_r41a', R4_NEST_BARE('sec_r41p')) + R4_SEC('sec_r41p', 'p') + R4_BOX('sec_r41x') });
  expect({ err: r.err, scoped: r.scoped, mark: r.mark, back: r.back }, `★범위 넣기 ${JSON.stringify(r)}`).toEqual({ err: null, scoped: 1, mark: 0, back: true });
});

test('R4-1 범위 ⌘Z 바꾸기 — 중복 id(svg 안)로 해시 검사가 안 속음 · 직계 섹션만 바뀜 · 표식 0', async ({ page }) => {
  await boot(page); await arm(page); await r4Scoped(page);
  const r = await page.evaluate(({ head, box, plain }) => {
    const c = document.getElementById('canvas');
    let step = 'set', err = null, b = { ...window._collabScopedUndoStats };
    try {
      c.innerHTML = head + box; step = 'clear'; window.clearHistory();
      step = 'push1'; window.pushHistory('R41 전');
      step = 'push2'; const top = [...c.children].find((x) => x.id === 'sec_r41b'); top.outerHTML = plain; window.pushHistory('R41 바꿈');
      b = { ...window._collabScopedUndoStats };
      step = 'undo'; window.undo(); step = 'done';
    } catch (e) { err = step + ' ' + String(e && e.stack).slice(0, 300); }
    const t = [...c.children].find((x) => x.id === 'sec_r41b');
    return { step, err, scoped: window._collabScopedUndoStats.scopedCalls - b.scopedCalls, mark: document.querySelectorAll('[onsecmark]').length, topBack: !!(t && t.querySelector('[data-r4box]')), nestG: !!c.querySelector('svg g#sec_r41b') };
  }, { head: R4_SEC('sec_r41a', R4_NEST('sec_r41b')), box: R4_BOX('sec_r41b'), plain: R4_SEC('sec_r41b', 'b') });
  expect({ err: r.err, scoped: r.scoped, mark: r.mark, topBack: r.topBack, nestG: r.nestG }, `★범위 바꾸기 ${JSON.stringify(r)}`).toEqual({ err: null, scoped: 1, mark: 0, topBack: true, nestG: true });
});

/* r5 R4-2 — 범위 ⌘Z 는 섹션 조각을 하나씩 정리하며 넣었다 ⇒ 중간 조각 정리가 던지면 반쯤 바뀐 채 저장 · «그대로» 알림은 거짓
 *   시험 던짐 = 조각 글(SECN4THROW 있고 R42WHOLE 없음)에서만 · 캔버스 전체 정리는 지남 */
test('R4-2 범위 ⌘Z 조각 정리 실패 = 손 0 — 다른 섹션도 안 바뀜 · 칸 자리 그대로 · 알림', async ({ page }) => {
  await boot(page); await arm(page); await r4Scoped(page);
  const r = await page.evaluate(({ w, p0, p1, n }) => {
    const c = document.getElementById('canvas');
    c.innerHTML = w + p0; window.clearHistory();
    window.pushHistory('R42 전');
    [...c.children].find((x) => x.id === 'sec_r42p').outerHTML = p1; c.insertAdjacentHTML('afterbegin', n); window.pushHistory('R42 후');
    const b = { pos: window.getHistoryTip().pos, canvas: c.innerHTML };
    const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: d.get, set(v) { if (typeof v === 'string' && v.includes('SECN4THROW') && !v.includes('R42WHOLE')) throw new RangeError('시험 — 조각 정리 실패'); return d.set.call(this, v); } });
    let threw = false; try { window.undo(); } catch (_) { threw = true; } finally { Object.defineProperty(Element.prototype, 'innerHTML', d); }
    return { threw, samePos: window.getHistoryTip().pos === b.pos, sameCanvas: c.innerHTML === b.canvas, told: window.__told() };
  }, { w: R4_SEC('sec_r42w', 'R42WHOLE'), p0: R4_SEC('sec_r42p', 'SECN4THROW'), p1: R4_SEC('sec_r42p', 'q'), n: R4_SEC('sec_r42n', 'n') });
  expect(r, `★범위 조각 거부 ${JSON.stringify(r)}`).toEqual({ threw: false, samePos: true, sameCanvas: true, told: true });
});

/* 덤 nit — 탭 «이 탭을 열지 않았습니다» 알림은 정리기 거부일 때만(다른 오류에 붙으면 거짓) · 양성대조 = N4c(정리 실패 → 알림) */
test('R4 nit 탭 — 정리기 아닌 오류로 열기 실패 = «이 탭을 열지 않았» 알림 없음', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(async () => {
    const [A, B] = ['proj_r4na', 'proj_r4nb'];
    const project = (id) => ({ ...window.buildEmptyProject(id, id), id, name: id, version: 2, currentPageId: 'page_1',
      pages: [{ id: 'page_1', name: 'P', pageSettings: {}, canvas: `<div class="section-block" id="sec_${id}"><div class="section-inner"><div class="tb">${id}</div></div></div>` }] });
    const files = new Map([[A, project(A)], [B, project(B)]]);
    const fake = { loadProject: async (id) => JSON.parse(JSON.stringify(files.get(id) || null)), saveProject: async () => ({ ok: true }), saveProjectSync: () => ({ ok: true }) };
    window.electronAPI = new Proxy(fake, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) });
    window.loadProjectForOpen = async (id) => JSON.parse(JSON.stringify(files.get(id)));
    window.openTabs = [{ id: A, name: A, _cache: JSON.stringify(files.get(A)) }, { id: B, name: B }];
    window.activeProjectId = A; history.replaceState(null, '', '?project=' + A);
    window.applyProjectData(JSON.parse(JSON.stringify(files.get(A))));
    const keep = window.applyProjectData;
    window.applyProjectData = (d) => { if (d && d.id === B) throw new Error('시험 — 정리기 아닌 오류'); return keep(d); };
    let threw = false;
    try { await window.switchTab(B); } catch (_) { threw = true; } finally { window.applyProjectData = keep; }
    return { held: !!window.isTabFirstLoading?.(B), tabTold: window.__toasts.some((m) => m.includes('이 탭을 열지 않았')), genTold: window.__toasts.some((m) => m.includes('이 탭을 열지 못했습니다')), threw };
  });
  /* r6 R5-3 — 정리 거부가 아닌 실패도 «열지 못했습니다 — 파일은 그대로» 한 줄(조용히 쥐지 않음) */
  expect({ held: r.held, tabTold: r.tabTold, genTold: r.genTold }, `★탭 다른 오류(held = 열기 실패가 실제로 났다) ${JSON.stringify(r)}`).toEqual({ held: true, tabTold: false, genTold: true });
});

/* r6 R5-1 ㉡ — 안 보고 있는 다른 페이지로 온 협업 패치도 메인 길과 같은 자: 직계 섹션만 찾고 div 맥락 노드로 넣기
 *   잣대 = 저장될 그 페이지 글(state.pages[].canvas)을 div 로 다시 읽어도 표식 속성 0 · 직계로 들어감 · svg 안 요소 그대로 */
test('R5-1 다른 페이지 협업 패치 — 받은 섹션 id 가 svg 안 요소와 겹쳐도 그 자리에 안 넣음 · 페이지 글 표식 0', async ({ page }) => {
  await boot(page); await arm(page);
  const r = await page.evaluate(({ host, box }) => {
    window.state.pages.push({ id: 'page_r51', name: 'R51', label: '', pageSettings: {}, canvas: host });
    let res, err = null;
    try { res = window.collabSync._internals.applyPatch({ pageId: 'page_r51', sectionId: 'sec_r51z', hash: 'h_r51', seq: 1, html: box }); } catch (e) { err = String(e && e.stack).slice(0, 300); }
    const pg = window.state.pages.find((x) => x.id === 'page_r51');
    const d = new DOMParser().parseFromString(`<div id="c">${pg.canvas}</div>`, 'text/html');
    const root = d.getElementById('c');
    return { res, err, mark: d.querySelectorAll('[onsecmark]').length, top: [...root.children].some((x) => x.id === 'sec_r51z'), nestG: !!root.querySelector('svg g#sec_r51z') };
  }, { host: R4_SEC('sec_r51h', R4_NEST('sec_r51z')), box: R4_BOX('sec_r51z') });
  expect(r, `★다른 페이지 패치 ${JSON.stringify(r)}`).toEqual({ res: true, err: null, mark: 0, top: true, nestG: true });
});

/* r6 R5-2 — 직계 섹션 id 가 겹치면 diff 는 «마지막», 찾기는 «첫 것»이었다 ⇒ 둘 다 첫 것. 첫 섹션 편집을 ⌘Z 하면 첫 섹션이 돌아온다 */
test('R5-2 범위 ⌘Z — 직계 id 중복이면 diff·찾기 둘 다 첫 것 · 첫 섹션만 되돌아옴', async ({ page }) => {
  await boot(page); await arm(page); await r4Scoped(page);
  const r = await page.evaluate(({ html }) => {
    const c = document.getElementById('canvas');
    c.innerHTML = html; window.clearHistory();
    window.pushHistory('R52 전');
    c.children[0].querySelector('.section-inner').textContent = 'ONE'; window.pushHistory('R52 고침');
    const b = { ...window._collabScopedUndoStats };
    let err = null; try { window.undo(); } catch (e) { err = String(e && e.stack).slice(0, 300); }
    const t = (i) => c.children[i]?.querySelector('.section-inner')?.textContent;
    return { err, scoped: window._collabScopedUndoStats.scopedCalls - b.scopedCalls, a: t(0), b: t(1) };
  }, { html: R4_SEC('sec_r52d', 'one') + R4_SEC('sec_r52d', 'two') });
  expect(r, `★중복 id ⌘Z ${JSON.stringify(r)}`).toEqual({ err: null, scoped: 1, a: 'one', b: 'two' });
});
