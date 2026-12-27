/* std-parts-5-text.dom.spec.js — 409 ⑤ STD-SECTION-SHARED-PARTS-01 글 블럭 01~08 · 10 · 11 · 12 · 13 빨강 판(탑 · 지디 · 현빈 12502).
 *   칸 표 = 설계 md ⑨-1 ⑤ 39 + 12 인용구 5 = 44(근거 srv ~/.gd-work/reviews/404-gate-ab-261205/stdwait-split.md · 블럭 × 절 × 칸 · 상태마다 셈)
 *   그중 이 spec 이 따지는 것 = 표준 절이 Layout(size·layout·padding) · Fill · Typography 인 Design 칸 21(12777 R14 · 현빈 12829 — 13 라이너 Size = 표준 Typography 에 없는 칸 → Component 탭 Curve · 안 따짐으로):
 *     Hug(비율 사슬 #txt-ratio) 11 · 06 태그 배경 2 · 11 말풍선 배경 3 · 13 라이너 Size·Spacing 2 · 12 인용구 Typography 4
 *   안 따짐(이름만 · [전제] 셈에 듦): GIF 단추 11(special:GIF = 1차 범위 밖 · 설계 정해짐 (3)) · Component 11(06 9 · 10 아이콘 크기 1 · 12 부호 색 1 = 이 블럭만)
 *   ㉮ P-* 양성대조 = 22 칸이 지금 앱 #panel-right 어딘가에 있음(절 상관없음)
 *   ㉯ M-* 판정 = 22 칸 전부 .prop-section[data-sec=<시안 절>][data-std-form] 안 — layout = 몸 셋 size·layout·padding 어디든(③ 꼴 · 지디 정정 1c75c1e8b)
 *      실패 글 칸마다 «아예 없음» / «다른 절(지금 앱 절 = x)» / «절 맞고 표식 없음»
 *   장면 = check-census 와 같은 추가식(add*Block → 새 블럭에 누름 사건) · 앱 손 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/std-parts-5-text.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const HUG = ['Hug(비율 사슬)', '#txt-ratio', 'layout'];
const GIF = 'GIF 단추(1차 범위 밖)';
/* [상태, 이름, 넣기, 새 블럭 클래스, 따질 칸, 안 따짐 칸 이름] */
const STATES = [
  ['01', 'text-h1', "addTextBlock('h1')", 'text-block', [HUG], [GIF]],
  ['02', 'text-h2-heading', "addTextBlock('h2')", 'text-block', [HUG], [GIF]],
  ['03', 'text-h3', "addTextBlock('h3')", 'text-block', [HUG], [GIF]],
  ['04', 'text-body', "addTextBlock('body')", 'text-block', [HUG], [GIF]],
  ['05', 'text-caption', "addTextBlock('caption')", 'text-block', [HUG], [GIF]],
  ['06', 'text-label-tag', "addTextBlock('label')", 'text-block', [HUG],   /* ★기대 바뀜(지디 261209 판정 · 8910 표준 Tag/Bubble 절 · 현빈 13590 · STD-VS-APP-13684-JUDGED 19·20·74행 · 앱 7dc0e6379) — 태그 배경색 줄 = Component(Type 끝 · Fill 아님) → 따질 칸에서 빼고 «안 따짐(Component)» 으로 */
    [GIF, 'label:배경색(Component)', 'Color(태그 배경 · Component)', '태그 높이', '태그 좌우', 'bg-none', 'shape-pill', 'shape-box', 'shape-outline', 'shape-circle', 'shape-oval', 'shape-text']],
  ['07', 'text-bullet-list', "addTextBlock('bullet')", 'text-block', [HUG], [GIF]],
  ['08', 'text-blank', 'addBlankTextBlock()', 'text-block', [HUG], [GIF]],
  ['10', 'icon-text', 'addIconTextBlock()', 'icon-text-block', [HUG], [GIF, '아이콘 크기']],
  ['11', 'speech-bubble', "addSpeechBubbleBlock('left')", 'text-block', [HUG],   /* ★기대 바뀜(지디 261209 판정 · 8910 표준 Tag/Bubble 절 · 현빈 13590 · STD-VS-APP-13684-JUDGED 19·20·74행 · 앱 7dc0e6379) — 말풍선 배경색 줄 = Component Bubble 절(Fill 아님) → 따질 칸에서 빼고 «안 따짐(Component)» 으로 */
    [GIF, 'label:배경색(Component)', 'Color(말풍선 배경 · Component)', 'Opacity(말풍선 배경 · Component)']],
  ['12', 'quote', 'addQuoteBlock()', 'quote-block', [['typo-font-trigger', '#qt-typo-font-trigger', 'typography'], ['typo-font-weight', '#qt-typo-font-weight', 'typography'],
    ['typo-size-number', '#qt-typo-size-number', 'typography'], ['형광펜', '#qt-typo-highlight-btn', 'typography']], ['부호 색']],
  ['13', 'liner', "addLinerBlock('arc-up')", 'text-block', [HUG, ['Spacing', '#lnr-letterspacing', 'typography']], [GIF, '글자 크기(lnr-fontsize · 12777 R14 현빈 12829 = Component 탭 Curve)']],
];

test('[전제] 칸 44 = ⑤ 39 + 12 인용구 5 · 따짐 16(12777 R14 라이너 Size → Component · ★기대 바뀜(지디 261209 판정 · 8910 표준 Tag/Bubble 절 · 현빈 13590 · STD-VS-APP-13684-JUDGED 19·20·74행 · 앱 7dc0e6379) 06 태그·11 말풍선 배경 5 → Component)', () => {
  expect(STATES.reduce((a, s) => a + s[4].length + s[5].length, 0)).toBe(44);
  expect(STATES.reduce((a, s) => a + s[4].length, 0)).toBe(16);   // ★기대 바뀜(지디 261209 판정 · 8910 표준 Tag/Bubble 절 · 현빈 13590 · STD-VS-APP-13684-JUDGED 19·20·74행 · 앱 7dc0e6379) — 21 → 16(배경색 5 가 안 따짐으로 · 합 44 그대로)
});

async function open(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); window.selectSection(c.querySelector('.section-block'));
    window.__before = new Set(document.querySelectorAll('.' + cls)); (0, eval)('window.' + add);
  }, { add, cls });
  await page.waitForFunction((cls) => [...document.querySelectorAll('.' + cls)].some((e) => !window.__before.has(e)), cls, { timeout: 30000 });
  /* 고르기 = 그 요소에 누름 사건 직접(check-census clickEl 꼴 · 화면 겹침에 안 흔들림) */
  await page.evaluate((cls) => {
    const el = [...document.querySelectorAll('.' + cls)].filter((e) => !window.__before.has(e)).pop(); window.deselectAll?.();
    el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o));
  }, cls);
  await page.waitForFunction(() => document.querySelectorAll('#panel-right .prop-section').length > 0, null, { timeout: 10000 });
  return errs;
}

/* ③ spec where() 그대로 — 글 칸은 표식 절 안 것 먼저 고름 */
const where = (page, items) => page.evaluate((items) => {
  const P = document.getElementById('panel-right');
  const SECS = { layout: ['[data-sec="size"]', '[data-sec="layout"]', '[data-sec="padding"]'] };
  return items.map(([name, f, tgt]) => {
    const ks = SECS[tgt] || [`[data-sec="${tgt}"]`];
    const cands = typeof f === 'string' ? [...P.querySelectorAll(f)] : [...P.querySelectorAll(f.css)].filter((e) => e.textContent.trim() === f.text);
    const inStd = (e) => ks.some((k) => !!e.closest(`.prop-section${k}[data-std-form]`));
    const e = cands.find(inStd) || cands[0];
    if (!e) return { name, tgt, has: false };
    const s = e.closest('.prop-section[data-sec]');
    const sec = s ? s.getAttribute('data-sec') + (s.getAttribute('data-sec-state') && s.getAttribute('data-sec-state') !== s.getAttribute('data-sec') ? '(' + s.getAttribute('data-sec-state') + ')' : '') : '(절 밖)';
    const inTgt = ks.some((k) => !!e.closest(`.prop-section${k}`));
    return { name, tgt, has: true, sec, inTgt, ok: inStd(e) };
  });
}, items);

for (const [nn, label, add, cls, items, skip] of STATES) {
  test(`P-${nn} ㉮ 양성대조 ${label} — 칸 ${items.length} 앱 패널에 있음(절 상관없음)`, async ({ page }) => {
    const errs = await open(page, add, cls);
    const r = await where(page, items);
    console.log(`[⑤ ${nn} ${label}] ` + r.map((x) => `${x.name}=${x.has ? x.sec : '없음'}`).join(' · ') + ` ¦ 안 따짐: ${skip.join(' · ')}`);
    for (const x of r) expect.soft(x.has, `${nn} ${x.name}: 앱에 아예 없음 → ⑤ 대상 아님(지디에게)`).toBe(true);
    expect(errs).toEqual([]);
  });

  test(`M-${nn} ㉯ 판정 ${label} — 칸 ${items.length} 전부 .prop-section[data-sec=시안 절(layout = size·layout·padding)][data-std-form] 안`, async ({ page }) => {
    const errs = await open(page, add, cls);
    const r = await where(page, items);
    for (const x of r) {
      const why = !x.has ? '아예 없음' : !x.inTgt ? `다른 절(지금 앱 절 = ${x.sec})` : '절 맞고 표식 없음(data-std-form)';
      expect.soft(x.ok, `${nn} ${x.name} → 시안 ${x.tgt}: ${why}`).toBe(true);
    }
    expect(errs).toEqual([]);
  });
}

/* ── 고침 관문 덧(지디 ⑤ 답 ②) — 앱 칸 바뀜 0 · 표가 남의 절에 번지지 않음 ──
 *   U-* 칸 명부: 상태마다 패널 칸 전부 [tag·type·id·aria-label·title·절·disabled·checked·value] + 표(data-std-form) 뺀 패널 HTML 그 자체·sha1(캔버스가 지은 id 전부 = 자리표 · 수지맥 1판 diff = sha1 만 다름 → html 을 같이 떨궈 바이트 diff)
 *        → STD5_OUT(기본 test-results/std5-census)/<nn>.json · 빨강 판과 고침 판 json 바이트 같음 = 바뀜 0(두 판 diff 는 탑)
 *   S-* 표 달린 절 = 기대(글 01~08·10·11·13 = size·typography·fill · 12 인용구 = typography) — 빨강 판 = 0 이라 빨강 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const OUT5 = process.env.STD5_OUT || path.join('test-results', 'std5-census');
/* ★기대 바뀜(인용구 Size 표 켬 · prop-quote.js:225 sec('size', …, { std: true }) · 41f9262b1 F6) — 12 인용구 = size + typography */
const STD_SECS = { '12': ['size', 'typography'] };
for (const [nn, label, add, cls] of STATES) {
  test(`U-${nn} 칸 명부 ${label} — json(두 판 바이트 같음 = 앱 칸 바뀜 0)`, async ({ page }) => {
    const errs = await open(page, add, cls);
    const r = await page.evaluate((cls) => {
      const P = document.getElementById('panel-right'), bid = [...document.querySelectorAll('.' + cls)].filter((e) => !window.__before.has(e)).pop()?.id || '';
      const ctl = [...P.querySelectorAll('input,select,textarea,button')].map((e) => [e.tagName.toLowerCase(), e.type || '', e.id, e.getAttribute('aria-label') || '', e.getAttribute('title') || '',
        e.closest('.prop-section[data-sec]')?.getAttribute('data-sec') || '', !!e.disabled, !!e.checked, e.tagName === 'BUTTON' ? '' : String(e.value)]);
      /* 캔버스가 지은 id(섹션·블럭·자식 — 판마다 새로 뽑힘)는 자리표로 — 긴 것부터 바꿈(한 id 가 다른 id 의 앞머리일 때) */
      const ids = [...new Set([bid, ...[...document.querySelectorAll('#canvas [id]')].map((e) => e.id)].filter(Boolean))].map((id, i) => [id, '@' + i]);   // 자리표 = 문서 차례(판마다 같음)
      const norm = (h) => ids.slice().sort((a, b) => b[0].length - a[0].length).reduce((t, [id, ph]) => t.split(id).join(ph), h.split(' data-std-form=""').join(''));
      const html = norm(P.innerHTML);
      return { ctl, html };
    }, cls);
    const out = { nn, label, n: r.ctl.length, sha1: crypto.createHash('sha1').update(r.html).digest('hex'), htmlLen: r.html.length, ctl: r.ctl.map((c) => c.join('|')), html: r.html };
    fs.mkdirSync(OUT5, { recursive: true }); fs.writeFileSync(path.join(OUT5, nn + '.json'), JSON.stringify(out, null, 1));
    console.log(`[U-${nn}] 칸 ${out.n} · sha1 ${out.sha1.slice(0, 12)}`);
    expect(out.n).toBeGreaterThan(0);
    expect(errs).toEqual([]);
  });

  test(`S-${nn} 표 달린 절 = 기대 ${label}`, async ({ page }) => {
    const errs = await open(page, add, cls);
    /* ★기대 바뀜(dstd 켬 85aabc7a7 · Layout 묶음 size·layout·padding = 한 절 · 대표 = layout · 다른 표준 절도 표 달림) — 합친 절은 layout 이름으로 · 기대 절이 다 표 달림 */
    const got = await page.evaluate(() => [...new Set([...document.querySelectorAll('#panel-right .prop-section[data-std-form]')].filter((s) => !s.hidden).map((s) => s.getAttribute('data-sec')).map((k) => (k === 'size' || k === 'padding' ? 'layout' : k)))].sort());
    expect(got).toEqual(expect.arrayContaining((STD_SECS[nn] || ['fill', 'size', 'typography']).map((k) => (k === 'size' ? 'layout' : k))));
    expect(errs).toEqual([]);
  });
}
