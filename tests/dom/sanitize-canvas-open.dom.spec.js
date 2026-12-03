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
