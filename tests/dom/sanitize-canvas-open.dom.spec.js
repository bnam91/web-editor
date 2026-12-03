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
    return { held: !!window.isTabFirstLoading?.(B), refused: sv?.reason === 'tab-not-loaded', fileA: JSON.stringify(files.get(A)) === orig.A, fileB: JSON.stringify(files.get(B)) === orig.B, savesB: saves.filter((x) => x === B).length, told: window.__told(), threw };
  });
  expect({ ...r, threw: undefined }, `★탭 전환 ${JSON.stringify(r)}`).toEqual({ held: true, refused: true, fileA: true, fileB: true, savesB: 0, told: true, threw: undefined });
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

/* undo 는 정리기 길에 안 넣는다(지디 r155) — 전제: 라이브 DOM 으로 들어오는 길이 «전부» 고정점일 때만 안전.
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
