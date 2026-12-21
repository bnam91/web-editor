/* golden-0915-text-f3.dom.spec.js — 0.9.15 «정답지» · 글 블럭 01~05·07·08 + 10 icon-text Component 목표 패널(지디 12-12 B · 손 = imac-탑-f3)
 *
 * ★지금 앱(통합 c249b77b9)에선 빨강이 맞다 — 시험 먼저. 0.9.15 앱 갈래가 이 단언을 초록으로 만든다(LANE-IMPL-f3-0915.md 차례).
 * 정답 = ctgt 줄 그대로(~/Downloads/goditor-0915-comp/ctgt · md5 01 e1d3948b · 02 f9abb32d · 03 7f92e2fc · 04 b5791303 · 05 2ea2bcab · 07 43d7534e · 08 933d76f8 · 10 dc2e2739):
 *   절 차례 · 영어 라벨(LABEL-DISAMBIG-0915-EN + LABEL-EN-X-RULING-0915) · 칸 id · 끝 슬롯 · 흐림+까닭(aria-disabled + title).
 *
 *   K  01~05·07·08 Type 띠(kind 절 · Component): 칩 7 → «Text style» 드롭다운 한 줄(select.prop-select#txt-kind · 감싸개 #txt-kind-group 그대로)
 *      option value = tb-h1·tb-h2·tb-h3·tb-body·tb-caption·tb-bullet·tb-label · 글 H1·H2·H3·Body·Cap·Bullet·Label · 골라진 = 그 블럭 꼴 · 칩(.prop-type-btn[data-cls]) 0
 *   B  07 글머리(content 절 #bullet-style-section): 단추 6 → «Bullet style» 드롭다운(select.prop-select#txt-bullet-style) · value = disc…upper-alpha · 글 = 글리프 · [data-lst] 단추 0
 *      절 차례(Component) = kind → content
 *   I  10 icon-text(content 절 · Type 띠 없음): 줄 차례 Direction → Icon → Icon color → Icon Y → Icon size(225행)
 *      Icon = imgPick 한 줄 · #itb-icon-pick-btn = 끝 슬롯(.prop-chain-btn[data-part=end-slot]) · title «Choose icon» · 꽉 찬 단추(.prop-btn-full) 0
 *      Icon color = #itb-icon-color-hex · 못 받을 때 aria-disabled="true" + title(까닭) · 받을 때(svg 아이콘) aria-disabled 아님
 *      Direction = #itb-dir-group 단추 둘(data-dir horizontal·vertical) = 아이콘만(글 0 · svg 있음) · title·aria-label «Horizontal»·«Vertical»
 *      Icon Y = #itb-dy-number(가로일 때) · Icon size = #itb-icon-size-number
 *   L  보이는 줄 라벨(.prop-label · 칸 이름 span)·골라진 option 글에 한글 0(P13 · 현빈 14866 ⓐ) — 그 블럭 Component 절만
 *   ⊇  v2.6 기능 누락 0 문(SUP-v26-missing 574cd4df): 01~05·07·08·10 #txt-label-padx-number = Design Padding · 흐림+까닭 · 10 itb-dy-slider = 머리 슬라이드 모드 · 가로/세로 = 아이콘 단추 둘(위 I 단언)
 *      07 «BUTTON:접기» = 칸 아님 · v1.17 그림의 절 머리 접기 단추(8910 X.grammar 가 그림) = 목표 그리개 몫(typo 답 12-12) → 표 줄·단언 0
 * 앱 손 0 · 판 0(커밋만 · node --check) — 돌릴 때 = 인텔/수지 lockrun.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p, n = 2) => p.evaluate((n) => new Promise((r) => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' style='color:#112233'><circle cx='12' cy='12' r='10' fill='currentColor'/></svg>");

const TEXTS = [   // [번호, ctgt 블럭, 넣는 식, 골라질 꼴]
  ['01', 'text-h1', "addTextBlock('h1')", 'tb-h1'], ['02', 'text-h2-heading', "addTextBlock('h2')", 'tb-h2'],
  ['03', 'text-h3', "addTextBlock('h3')", 'tb-h3'], ['04', 'text-body', "addTextBlock('body')", 'tb-body'],
  ['05', 'text-caption', "addTextBlock('caption')", 'tb-caption'], ['07', 'text-bullet-list', "addTextBlock('bullet')", 'tb-bullet'],
  ['08', 'text-blank', 'addBlankTextBlock()', 'tb-body'],
];
const KIND_V = ['tb-h1', 'tb-h2', 'tb-h3', 'tb-body', 'tb-caption', 'tb-bullet', 'tb-label'];
const KIND_T = ['H1', 'H2', 'H3', 'Body', 'Cap', 'Bullet', 'Label'];
const BUL_V = ['disc', 'circle', 'square', 'decimal', 'lower-alpha', 'upper-alpha'];
const BUL_T = ['•', '○', '▪', '1.', 'a.', 'A.'];

/** 섹션 하나 비우고 블럭 넣기 → 그 블럭(글 = .text-block · 아이콘 글 = .icon-text-block)을 «직접» 눌러 고름 → 패널 멈춤 → Component 탭 */
async function open(page, add, cls, prep) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, prep }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
    await (0, eval)('window.' + add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); if (!b) throw new Error('블럭 없음 ' + add);
    if (!b.id) b.id = 'g15_' + Math.random().toString(36).slice(2, 7);
    window.__g15 = b.id;
    if (prep) (0, eval)(prep);
    window.deselectAll?.();
    const el = b.querySelector('.itb-text') || b; el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + Math.min(8, r.width / 2), clientY: r.top + r.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o));
  }, { add, cls, prep: prep || '' });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), null, { timeout: 10000 });
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  if (!(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') await t.click();
  await raf(page);
  await expect(t, '[전제] Component 탭 눌림').toHaveAttribute('aria-selected', 'true');
  return errs;
}
/** 보이는 Component 절 차례·줄 라벨·한글 셈(L) */
const panel = (page) => page.evaluate(() => {
  const body = document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right');
  const vis = (e) => !!e && e.getClientRects().length > 0;
  const secs = [...body.querySelectorAll('.prop-section[data-sec]')].filter((s) => vis(s) && !s.parentElement.closest('.prop-section[data-sec]'));
  const labs = [];
  secs.forEach((s) => s.querySelectorAll('.prop-label, .prop-field-label, .ui-s2-cell > span').forEach((l) => { if (vis(l) && l.textContent.trim()) labs.push(l.textContent.trim()); }));
  const opts = secs.flatMap((s) => [...s.querySelectorAll('select')].filter(vis).map((x) => x.options[x.selectedIndex]?.textContent.trim() || ''));
  return { secs: secs.map((s) => s.dataset.sec), labs, ko: [...labs, ...opts].filter((x) => /[가-힣]/.test(x)) };
});
/** 칸 → 그 줄의 보이는 라벨 */
const labelOf = (page, sel) => page.evaluate((sel) => {
  const e = document.querySelector('#panel-right ' + sel); if (!e) return null;
  const cell = e.closest('.ui-s2-cell'); const c = cell && cell.querySelector(':scope > span'); if (c && c.textContent.trim()) return c.textContent.trim();
  const row = e.closest('.prop-row, .prop-color-row'); const l = row && row.querySelector(':scope > .prop-label, :scope > .prop-field-label');
  return l ? l.textContent.trim() : '';
}, sel);
/* ⊇(v2.6 SUP-v26-missing 574cd4df) — #txt-label-padx-number(«태그 좌우») = Design Padding 으로 옮김 · 태그 아닌 블럭 = 칸 남기고 흐림+까닭(ctgt 줄 덧 · 칸 없앰 0) */
async function padDim(page, nn) {
  const d = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if (await d.count() && !(await d.isDisabled())) await d.click();
  await raf(page);
  const x = await page.evaluate(() => { const e = document.getElementById('txt-label-padx-number'); if (!e) return null;
    const w = e.closest('[aria-disabled="true"]'); return { sec: e.closest('.prop-section[data-sec]')?.dataset.sec || null, vis: e.getClientRects().length > 0, dim: !!w || e.getAttribute('aria-disabled') === 'true', title: ((w && w.getAttribute('title')) || e.getAttribute('title') || '').length > 0 }; });
  expect(x, `★${nn} ⊇ #txt-label-padx-number(태그 좌우) = Design Padding · 보임 · 흐림+까닭(태그 아님)`).toEqual({ sec: 'padding', vis: true, dim: true, title: true });
  const c = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  await c.click(); await raf(page);
}
const selInfo = (page, id) => page.evaluate((id) => {
  const s = document.getElementById(id); if (!s) return null;
  return { tag: s.tagName, cls: s.className, aria: s.getAttribute('aria-label'), v: [...s.options].map((o) => o.value), t: [...s.options].map((o) => o.textContent.trim()), cur: s.value,
    sec: s.closest('.prop-section[data-sec]')?.dataset.sec || null, inGroup: s.id === 'txt-kind' ? !!s.closest('#txt-kind-group') : null };
}, id);

for (const [nn, name, add, cur] of TEXTS) {
  test(`K${nn} ${name} — Type 띠 = «Text style» 드롭다운 한 줄(#txt-kind · option 7 · 칩 0)`, async ({ page }) => {
    const errs = await open(page, add, 'text-block');
    const k = await selInfo(page, 'txt-kind');
    expect(k, `★${nn} #txt-kind 있음(칩 7 → select · ctgt kindRow)`).not.toBeNull();
    expect({ tag: k.tag, sel: /\bprop-select\b/.test(k.cls), sec: k.sec, inGroup: k.inGroup, aria: k.aria }, `★${nn} #txt-kind = select.prop-select · kind 절 · #txt-kind-group 안 · aria «Text style»`)
      .toEqual({ tag: 'SELECT', sel: true, sec: 'kind', inGroup: true, aria: 'Text style' });
    expect([k.v, k.t], `★${nn} option 7 = value 꼴 이름 · 글 영어 그대로`).toEqual([KIND_V, KIND_T]);
    expect(k.cur, `★${nn} 골라진 = 그 블럭 꼴`).toBe(cur);
    // 라벨 = Z1 «Text style»(지디 261212 04:2x · LABEL-DISAMBIG §5-3 · PREBAKE ctgt 01~08 갈음) — 앞 «Style»(f6 교차 R3 확인 거리) 판정 끝
    expect(await labelOf(page, '#txt-kind'), `★${nn} 줄 라벨 «Text style»(Z1)`).toBe('Text style');
    expect(await page.locator('#panel-right .prop-type-btn[data-cls]').count(), `★${nn} 옛 칩(.prop-type-btn[data-cls]) 0`).toBe(0);
    await padDim(page, nn);
    const p = await panel(page);
    expect(p.secs[0], `★${nn} Component 첫 절 = kind`).toBe('kind');
    if (nn === '07') expect(p.secs.slice(0, 2), '★07 절 차례 = kind → content').toEqual(['kind', 'content']);
    expect(p.ko, `★${nn} 보이는 줄 라벨·골라진 값 한글 0(P13) · 라벨 ${JSON.stringify(p.labs)}`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('B07 text-bullet-list — 글머리 = «Bullet style» 드롭다운(#txt-bullet-style · option 6 · [data-lst] 단추 0)', async ({ page }) => {
  const errs = await open(page, "addTextBlock('bullet')", 'text-block');
  const b = await selInfo(page, 'txt-bullet-style');
  expect(b, '★#txt-bullet-style 있음(단추 6 → select · ctgt dropdown)').not.toBeNull();
  expect({ tag: b.tag, sel: /\bprop-select\b/.test(b.cls), sec: b.sec }, '★select.prop-select · content 절').toEqual({ tag: 'SELECT', sel: true, sec: 'content' });
  expect(await page.evaluate(() => !!document.querySelector('#bullet-style-section #txt-bullet-style')), '★절 id #bullet-style-section 안').toBe(true);
  expect([b.v, b.t], '★option 6 = BULLET_LIST_STYLES value · 글 = 글리프').toEqual([BUL_V, BUL_T]);
  expect(b.cur, '★안 고른 새 글머리 = disc 보임').toBe('disc');
  expect(await page.evaluate(() => document.getElementById('txt-bullet-style').getAttribute('title')), '★툴팁 T1 «Size follows Typography»(옛 묶음 title 갈음 · §5-6)').toBe('Size follows Typography');
  expect(await labelOf(page, '#txt-bullet-style'), '★줄 라벨 «Bullet style»').toBe('Bullet style');
  expect(await page.locator('#panel-right [data-lst]').count(), '★옛 글머리 단추([data-lst]) 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const ITB_ORDER = ['Direction', 'Icon', 'Icon color', 'Icon Y', 'Icon size'];   // ★기대 바뀜(225행 · 현빈 15400 요청 꼴 · 지디 (가) 261220) — Direction = Content 맨 위
const ITB_IDS = ['#itb-dir-group', '#itb-icon-pick-btn', '#itb-icon-color-hex', '#itb-dy-number', '#itb-icon-size-number'];
for (const [tag, prep, why] of [['I10a', '', true], ['I10b', `window.updateIconTextBlock(window.__g15, { imgSrc: ${JSON.stringify(SVG)} })`, false]]) {
  test(`${tag} icon-text — Content 줄 차례 Direction → Icon → Icon color → Icon Y → Icon size · 끝 슬롯 · 아이콘만 방향 · ${why ? '아이콘 없음 = 색 흐림+까닭' : 'svg 아이콘 = 색 산 칸'}`, async ({ page }) => {
    const errs = await open(page, 'addIconTextBlock()', 'icon-text-block', prep);
    const p = await panel(page);
    expect(p.secs.includes('kind'), '★icon-text = Type 띠 없음').toBe(false);
    /* 줄 차례 = 칸 다섯이 content 절 안에서 문서 차례대로 · 라벨 다섯 */
    const at = await page.evaluate((ids) => ids.map((s) => { const e = document.querySelector('#panel-right ' + s); return e ? { sec: e.closest('.prop-section[data-sec]')?.dataset.sec || null } : null; }), ITB_IDS);
    expect(at.map((x) => x && x.sec), '★칸 다섯 = content 절').toEqual(ITB_IDS.map(() => 'content'));
    const order = await page.evaluate((ids) => { const els = ids.map((s) => document.querySelector('#panel-right ' + s)); return els.every(Boolean) && els.every((e, i) => i === 0 || (els[i - 1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)); }, ITB_IDS);
    expect(order, '★문서 차례 = Direction → Icon → Icon color → Icon Y → Icon size(225행 · ctgt 절 안 줄 차례 1~5)').toBe(true);
    expect(await page.evaluate(() => !!document.querySelector('#itb-dir-group [data-dir="horizontal"].active')), '[전제] 가로(기본 · Icon Y 줄은 가로일 때만 · f6 교차 R2)').toBe(true);
    const labs = []; for (const s of ITB_IDS) labs.push(await labelOf(page, s));
    expect(labs, '★줄 라벨 영어(EN 표 · X 판정)').toEqual(ITB_ORDER);
    /* 눈검사 v26-10(ded343b0f): 방향 단추 두 벌 · Icon Y 두 번 · 빈 Direction 칸 · 슬라이더 둘 → 한 줄씩(ctgt 10 18·19 줄에 ⊇ 합침 3673d620) */
    const one = await page.evaluate(() => { const P = document.getElementById('panel-right'), vis = (e) => e.getClientRects().length > 0;
      const lab = (t) => [...P.querySelectorAll('.prop-label, .prop-field-label, .ui-s2-cell > span')].filter((l) => vis(l) && l.textContent.trim() === t).length;
      return { h: P.querySelectorAll('[data-dir="horizontal"]').length, v: P.querySelectorAll('[data-dir="vertical"]').length, dirLab: lab('Direction'), dy: P.querySelectorAll('#itb-dy-number').length, yLab: lab('Icon Y'),
        slider: [...P.querySelectorAll('input[type="range"]')].filter((e) => vis(e) && e.id !== 'itb-icon-size-slider' && (e.id === 'itb-dy-slider' || e.closest('.prop-section[data-sec="content"]'))).length /* ★기대 바뀜(224행 · 현빈 15400 요청 꼴 · 지디 (가)): Icon size = [라벨|슬라이더|숫자] 늘 보이는 슬라이더 = 뜻한 꼴 → 셈에서 뺌 · Icon Y 슬라이더 0 그대로 */ }; });
    expect(one, '★한 줄씩 = 방향 단추 한 벌 · Direction 라벨 하나 · Icon Y 칸·라벨 하나 · 늘 보이는 슬라이더 0(슬라이드 모드 끔)').toEqual({ h: 1, v: 1, dirLab: 1, dy: 1, yLab: 1, slider: 0 });
    /* Icon = imgPick 한 줄 · 바꾸기 = 끝 슬롯 */
    const pick = await page.evaluate(() => { const b = document.getElementById('itb-icon-pick-btn'); return b && { chain: b.classList.contains('prop-chain-btn'), part: b.dataset.part || null, title: b.getAttribute('title'), full: !!document.querySelector('#panel-right .prop-btn-full#itb-icon-pick-btn, #panel-right .prop-section[data-sec="content"] .prop-btn-full'), text: b.textContent.trim() }; });
    expect(pick, '★#itb-icon-pick-btn = 끝 슬롯(.prop-chain-btn[data-part=end-slot]) · title «Choose icon» · 글 0 · 꽉 찬 단추 0')
      .toEqual({ chain: true, part: 'end-slot', title: 'Choose icon', full: false, text: '' });
    /* Icon color = 흐림+까닭(못 받을 때) */
    const col = await page.evaluate(() => { const h = document.getElementById('itb-icon-color-hex'); const w = h && (h.closest('[aria-disabled="true"]')); return h && { dim: !!w, title: (w && w.getAttribute('title')) || '' }; });
    if (why) expect([col.dim, col.title.length > 0], '★아이콘 없음 = Icon color 흐림(aria-disabled) + 까닭(title)').toEqual([true, true]);
    else expect(col.dim, '★svg 아이콘 = Icon color 산 칸(aria-disabled 아님)').toBe(false);
    /* Direction = 아이콘만 */
    const dir = await page.evaluate(() => [...document.querySelectorAll('#itb-dir-group [data-dir]')].map((b) => ({ d: b.dataset.dir, text: b.textContent.trim(), svg: !!b.querySelector('svg'), title: b.getAttribute('title'), aria: b.getAttribute('aria-label') })));
    expect(await page.evaluate(() => [document.getElementById('itb-dir-group')?.getAttribute('title') ?? null, document.getElementById('itb-icon-size-number')?.getAttribute('title') ?? null]),
      '★툴팁 갈음(§5-6 T12 · §2 Direction) = 묶음 title «Direction» · Icon size 칸 title «Icon size»').toEqual(['Direction', 'Icon size']);
    expect(dir, '★Direction 단추 둘 = 아이콘만(글 0) · title·aria «Horizontal»·«Vertical»(step stb-orient 선례)').toEqual([
      { d: 'horizontal', text: '', svg: true, title: 'Horizontal', aria: 'Horizontal' },
      { d: 'vertical', text: '', svg: true, title: 'Vertical', aria: 'Vertical' }]);
    /* ⊇(SUP-v26-missing 574cd4df) — Icon Y 슬라이더 = 머리 슬라이드 모드(#181 · 현빈 12572) 로 닿음: Icon Y 줄에 data-lay-slide · 절 머리에 슬라이드 모드 단추 */
    const sl = await page.evaluate(() => { const n = document.getElementById('itb-dy-number'), row = n && n.closest('.prop-row'), sec = n && n.closest('.prop-section[data-sec]');
      return { slide: !!row && row.hasAttribute('data-lay-slide'), head: !!sec && !!sec.querySelector(':scope > .prop-sec-head [data-lay-slide-toggle], :scope > .prop-sec-head [data-part="slide-mode"], :scope > .prop-sec-head button[aria-pressed]') }; });
    expect(sl, '★⊇ itb-dy-slider = Icon Y 줄 data-lay-slide + Content 머리 슬라이드 모드 단추(칸 없앰 0)').toEqual({ slide: true, head: true });
    expect(p.ko, `★보이는 줄 라벨·골라진 값 한글 0(P13) · 라벨 ${JSON.stringify(p.labs)}`).toEqual([]);
    await padDim(page, '10');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
