/* sanitize-block-rerender — SEC r3 N2 · 열 때(applyProjectData → rebindAll) 블럭이 data-* 로 다시 그려질 때 값이 마크업으로 새지 않는다
 *   무엇: 열기 정리기(sanitizeCanvasHtml)는 on* «속성»을 벗기지만 data-* «값»은 안 본다 — 값은 다시 그릴 때(innerHTML 틀 문자열) 처음 마크업이 된다.
 *     그래서 표식은 저장본에선 값 안의 글자로만 살아 있다가 다시 그리기에서 속성으로 돋는다. 고침 = 속성 자리 이스케이프 · src 는 safeImgSrc · 날 HTML 칸은 sanitizeRichTextHtml.
 *   자리 명부 = /Users/a1/.gd-work/ty-sec-n2-census-261203.md 「Unescaped (fix needed)」 · 「Element id」 줄마다 한 칸 이상 · 공용 줄 그리개(_gridLineHtml)는 주인 일곱마다.
 *   길(칸마다 같음): 앱 입구로 블럭 → serializeProject → 무른 문서(createHTMLDocument)에서 그 블럭 data-*(또는 그 안 JSON)에 표식 → applyProjectData → #canvas 를 본다.
 *   잣대: 블럭 안 어느 요소에도 이름이 onn2mark 인 속성 0. 양성대조 = ⑴ 열기 전 저장본의 그 값에 표식이 실려 있다 ⑵ 열기 전엔 표식 속성 0(값 안에만 있다)
 *     ⑶ 열고 나서 블럭이 있고 그 칸을 그린 자식(expect 선택자)이 있다 — src 칸은 고침이 img 를 안 그릴 수도 있어 ⑶ 의 자식 단언을 뺀다.
 *   빨강: 351df623a
 *   ⚠️표식은 무해하다 — onn2mark 는 on 으로 시작하지만 그런 이벤트가 없는 이름 · <i data-n2mark="1"> · 스크립트·알림·바깥 주소·electronAPI 0
 *     (src 표식 = 상대경로 x · 아이콘 https 갈래만 http 이어야 타서 127.0.0.1:9(discard) — 밖으로 안 나간다).
 *   ⚠️현빈 실제 프로젝트 폴더는 안 연다 — 앱 입구로 지은 캔버스만. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const ATTR = (v) => `${v}" onn2mark="1`;           // 속성 자리 — 따옴표로 값을 닫고 on 이름 속성을 연다
const COLOR = ATTR('#ff0000');
const RAW = '<i data-n2mark="1" onn2mark="1">n2</i>';   // 날 HTML 자리 — 거르면 <i> 는 남고 on* 만 빠진다 · 이스케이프하면 글이 된다(둘 다 통과)
const SRC = ATTR('x');
const ICON_URL = ATTR('http://127.0.0.1:9/x');
const VARC = 'var(--n2, red" onn2mark="1)';          // _GRID_COLOR_RE 의 var(--x, 대체값) 갈래 — 대체값에 " = 공백이 지나간다
const ID = ATTR('n2id');
const GRAD = 'linear-gradient(90deg, #ff0000, #0000ff)';   // cssFillToSvg 가 url(#블럭id-…) 를 내는 갈래

/* 칸 = { name, entry(window.add*Block) | make:'annotation', args, cls, attrs:[[이름, 값|null(지움)]], json:[[속성, 경로, 값]], id, expect }
 *   페이지 CSP 에 unsafe-eval 이 없어 함수를 못 넘긴다 ⇒ 칸은 데이터만 · 해석은 evaluate 하나가 한다. */
const STK = (name, args, attrs, exp) => ({ name: `sticker ${name}`, entry: 'addStickerBlock', args: [args], cls: 'sticker-block', attrs, expect: exp });
const CHAT_MSGS = [{ align: 'left', text: 'a' }, { align: 'right', text: 'b' }];
const CHAT = (name, attrs, msgs = CHAT_MSGS, exp = '.chb-bubble', extra = {}) =>
  ({ name: `chat ${name}`, entry: 'addChatBlock', cls: 'chat-block', attrs, json: [['data-messages', [], msgs]], expect: exp, ...extra });
const STEPS = [{ title: 't', desc: 'd' }];
const STEP = (name, attrs, steps = STEPS, exp = '[data-step-idx]') =>
  ({ name: `step ${name}`, entry: 'addStepBlock', cls: 'step-block', attrs, json: [['data-steps', [], steps]], expect: exp });
const ANN = (name, attrs, exp) => ({ name: `annotation ${name}`, make: 'annotation', cls: 'annotation-block', attrs, expect: exp });
const IFC = (name, attr) => ({ name: `infocard ${name}`, entry: 'addInfoCardBlock', cls: 'infocard-block', attrs: [['data-variant', 'review'], [attr, COLOR]], expect: '.ifc-body' });
const GRID = (name, json, attrs = [], exp = '.grd-line') => ({ name: `grid ${name}`, entry: 'addGridBlock', cls: 'grid-block', attrs, json, expect: exp });

const CASES = [
  /* sticker-block.js */
  STK('data-icon-svg(https · src)', { shape: 'icon' }, [['data-icon-svg', ICON_URL]], null),                                     // :337
  STK('data-img-src(이미지 모드 · src)', { shape: 'circle' }, [['data-mode', 'image'], ['data-img-src', SRC]], null),            // :496
  STK('data-text(circle · textHtml 없음 · 날 HTML)', { shape: 'circle' }, [['data-text-html', null], ['data-mode', 'text'], ['data-img-src', null], ['data-text', RAW]], '.sticker-text'),   // :532→535
  STK('data-text(square · textHtml 없음 · 날 HTML)', { shape: 'square' }, [['data-text-html', null], ['data-mode', 'text'], ['data-img-src', null], ['data-text', RAW]], '.sticker-text'),
  STK('data-text(burst · textHtml 없음 · 날 HTML)', { shape: 'burst' }, [['data-text-html', null], ['data-mode', 'text'], ['data-img-src', null], ['data-text', RAW]], '.sticker-text'),
  STK('data-stroke-color(text · 획 > 0)', { shape: 'text' }, [['data-stroke-v', '2'], ['data-stroke-width', '2'], ['data-stroke-color', COLOR]], '.sticker-text'),   // :288/315→319
  STK('data-hl-color(highlightB)', { shape: 'highlightB' }, [['data-hl-color', COLOR]], 'path.sticker-hlb-line'),                // :464→468
  /* chat-block.js */
  CHAT('profileImg(src)', [['data-show-profile', '1']], [{ align: 'left', text: 'a', profileImg: SRC }], null),                  // :140
  CHAT('message text(줄 없음 · 날 HTML)', [], [{ align: 'left', text: RAW }], '.chb-btext'),                                       // :167
  CHAT('data-bg-left', [['data-bg-left', COLOR]]),                                                                                  // :167/126/149
  CHAT('data-bg-right', [['data-bg-right', COLOR]]),
  CHAT('data-color-left', [['data-color-left', COLOR]]),
  CHAT('data-color-right', [['data-color-right', COLOR]]),
  /* step-block.js — 날 HTML 은 꼴마다(기본·카드 세 갈래·원·번호) · 색은 기본 꼴(카드 바탕만 카드 꼴) */
  STEP('title·desc(default · 날 HTML)', [], [{ title: RAW, desc: RAW }], '.stb-title'),
  STEP('title·desc(card · 날 HTML)', [['data-step-style', 'card'], ['data-step-align', 'left']], [{ title: RAW, desc: RAW }], '.stb-title'),
  STEP('title·desc(card center · 날 HTML)', [['data-step-style', 'card'], ['data-step-align', 'center']], [{ title: RAW, desc: RAW }], '.stb-title'),
  STEP('title·desc(card horizontal · 날 HTML)', [['data-step-style', 'card'], ['data-step-orient', 'horizontal']], [{ title: RAW, desc: RAW }], '.stb-title'),
  STEP('title·desc(circle · 날 HTML)', [['data-step-style', 'circle']], [{ title: RAW, desc: RAW }], '.stb-desc'),
  STEP('title·desc(number · 날 HTML)', [['data-step-style', 'number']], [{ title: RAW, desc: RAW }], '.stb-title'),
  STEP('data-num-bg', [['data-num-bg', COLOR]]),
  STEP('data-num-color', [['data-num-color', COLOR]]),
  STEP('data-title-color', [['data-title-color', COLOR]]),
  STEP('data-desc-color', [['data-desc-color', COLOR]]),
  STEP('data-step-card-bg(card)', [['data-step-style', 'card'], ['data-step-card-bg', COLOR]]),
  /* annotation-block.js — 따로 도는 복원 길(rebindAll 의 annotation 고리) */
  ANN('data-label-image-src(이미지 라벨 · src)', [['data-label-mode', 'image'], ['data-label-image-src', SRC]], null),            // :735
  ANN('data-stroke-color', [['data-stroke-color', COLOR]], 'polyline.annot-line'),                                                 // :616,240-296,313-315
  ANN('data-label-color', [['data-label-color', COLOR]], '.annot-label'),                                                          // :588-595→619
  ANN('data-label-bg', [['data-label-bg', COLOR]], '.annot-label'),
  ANN('data-label-border-color', [['data-label-border-color', COLOR]], '.annot-label'),
  ANN('data-label-border-style', [['data-label-border-style', ATTR('solid')]], '.annot-label'),
  /* laurel-block.js:279 · block-factory.js:1413 · infocard-block.js:81-120 */
  { name: 'laurel data-cells[].leafColor', entry: 'addLaurelBlock', cls: 'laurel-block', json: [['data-cells', [0, 'leafColor'], COLOR], ['data-cells', [0, 'leafFill'], 'solid']], expect: '.laurel-cell' },
  { name: 'bridge data-bridge-color', entry: 'addBridgeBlock', cls: 'bridge-block', attrs: [['data-bridge-color', COLOR]], expect: 'svg path' },
  IFC('data-accent-color', 'data-accent-color'),
  IFC('data-text-color', 'data-text-color'),
  IFC('data-sub-color', 'data-sub-color'),
  /* grid-block.js:1095 _GRID_COLOR_RE var(--x, 대체값) 틈 → 줄 색 :2692 · 뱃지 bg :2747 · 원 bg/글자색 :2417/:2424 · 칸 bg :3044 · 칸 테두리색 :419 */
  GRID('line color(var 대체값)', [['data-cols', [0, 'lines'], [{ type: 'body', text: 'n2', color: VARC }]]]),
  /* 뱃지는 bg 가 «맞는 색»일 때만 그린다 — 고친 뒤엔 틈 값이 색 검사에서 떨어져 뱃지 자체가 안 생김(src 칸과 같은 꼴) ⇒ ⑶ 자식 = 그 칸 */
  GRID('line bg 뱃지(var 대체값)', [['data-cols', [0, 'lines'], [{ type: 'body', text: 'n2', bg: VARC }]]], [], '.grd-cell'),
  GRID('원 bg·글자색(var 대체값)', [['data-cols', [0, 'lines'], [{ type: 'image', imgShape: 'circle', text: 'n2', bg: VARC, color: VARC }]]], [], '.grd-img-circle-text'),
  GRID('칸 bg(var 대체값)', [['data-cols', [0, 'bg'], VARC], ['data-cells', [0, 0, 'bg'], VARC], ['data-cols', [0, 'lines'], [{ type: 'body', text: 'n2' }]]], [], '.grd-cell'),
  GRID('칸 테두리색(var 대체값)', [['data-cols', [0, 'lines'], [{ type: 'body', text: 'n2' }]]], [['data-cell-border-width', '2'], ['data-cell-border-color', VARC]], '.grd-cell'),
  /* Element id — qa-block.js:146 날 글 · css-grad-svg cssFillToSvg url(#id) → laurel:281/283 · chat:124 */
  { name: 'qa block.id(id 칩 · 날 HTML)', entry: 'addQABlock', cls: 'qa-block', attrs: [['data-collapsed', 'false']], id: RAW, expect: '.qa-id-chip' },
  { name: 'laurel block.id(잎 그라데이션 url(#id))', entry: 'addLaurelBlock', cls: 'laurel-block', json: [['data-cells', [0, 'leafColor'], GRAD], ['data-cells', [0, 'leafFill'], 'solid']], id: ID, expect: 'svg.laurel-leaf' },
  CHAT('block.id(꼬리 그라데이션 url(#id))', [['data-bg-left', GRAD]], [{ align: 'left', text: 'a' }], '.chb-tail', { id: ID }),
];

/* 공용 줄 그리개 _gridLineHtml(grid-block.js:2315) — 주인 일곱마다 줄 굵기(:2753/:2771) · graph 줄 네 색(:2669-2677→2680/2683/2684) */
const W_LINE = { type: 'body', text: 'n2', weight: ATTR('700') };
const G_LINE = { type: 'graph', items: [{ label: 'a', value: 50 }], valueColor: COLOR, labelColor: COLOR, trackColor: COLOR, barColor: COLOR };
const HOSTS = [
  ['grid', 'addGridBlock', 'grid-block', [], (L) => [['data-cols', [0, 'lines'], [L]]]],
  ['innercard', 'addInnerCardBlock', 'innercard-block', [], (L) => [['data-lines', [], [L]]]],
  ['laurel', 'addLaurelBlock', 'laurel-block', [], (L) => [['data-cells', [0, 'lines'], [L]]]],
  ['chat', 'addChatBlock', 'chat-block', [], (L) => [['data-messages', [], [{ align: 'left', text: 'n2', lines: [L] }]]]],
  ['speech-bubble', 'addSpeechBubbleBlock', 'speech-bubble-block', [], (L) => [['data-lines', [], [L]]]],
  ['comparison', 'addComparisonBlock', 'comparison-block', [], (L) => [['data-cols', [0, 'rows', 0], { type: 'text', text: 'n2', lines: [L] }]]],
  ['canvas', 'addCanvasBlock', 'canvas-block', [['data-card-mode', 'simple'], ['data-label-pos', 'bottom'], ['data-text-hide', null]], (L) => [['data-cards', [0, 'lines'], [L]]]],
];
for (const [kind, entry, cls, attrs, json] of HOSTS) {
  CASES.push({ name: `${kind} 줄 weight(_gridLineHtml)`, entry, cls, attrs, json: json(W_LINE), expect: '.grd-line' });
  CASES.push({ name: `${kind} graph 줄 색 넷(_gridLineHtml)`, entry, cls, attrs, json: json(G_LINE), expect: '.grd-graph' });
}

/* 한 칸: 새 섹션에 블럭 → 저장본에서 표식 심기 → 열기 → 잰다 */
const runCase = (page, k) => page.evaluate(async (k) => {
  const c = document.getElementById('canvas');
  const secs0 = new Set(c.querySelectorAll('.section-block'));
  await window.addSection();
  const sec = [...c.querySelectorAll('.section-block')].find((x) => !secs0.has(x));
  if (!sec) return { err: '새 섹션 없음' };
  window.deselectAll?.(); window.selectSection(sec);
  let blk;
  if (k.make === 'annotation') { blk = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'M' }); sec.appendChild(blk); }
  else {
    const before = new Set(c.querySelectorAll('.' + k.cls));
    try { await window[k.entry](...(k.args || [])); } catch (e) { return { err: `입구 ${k.entry} 던짐 ${String(e && e.message)}` }; }
    blk = [...c.querySelectorAll('.' + k.cls)].find((x) => !before.has(x));
  }
  window.deselectAll?.();
  if (!blk) return { err: `넣어도 새 .${k.cls} 없음` };
  if (!blk.id) blk.id = 'n2_' + Math.random().toString(36).slice(2, 9);
  const id0 = blk.id;

  const s = JSON.parse(window.serializeProject());
  const pg = s.pages.find((p) => p.id === s.currentPageId) || s.pages[0];
  const doc = document.implementation.createHTMLDocument('');
  const box = doc.createElement('div'); box.innerHTML = pg.canvas;
  const el = box.querySelector('#' + CSS.escape(id0));
  if (!el) return { err: `저장본에 블럭 ${id0} 없음` };
  el.setAttribute('data-n2case', '1');
  for (const [n, v] of k.attrs || []) { if (v === null) el.removeAttribute(n); else el.setAttribute(n, v); }
  const setPath = (root, path, val) => {
    if (!path.length) return val;
    const top = (root && typeof root === 'object') ? root : (typeof path[0] === 'number' ? [] : {});
    let o = top;
    for (let i = 0; i < path.length - 1; i++) {
      if (!o[path[i]] || typeof o[path[i]] !== 'object') o[path[i]] = typeof path[i + 1] === 'number' ? [] : {};
      o = o[path[i]];
    }
    o[path[path.length - 1]] = val;
    return top;
  };
  for (const [attr, path, val] of k.json || []) {
    let cur = null; try { cur = JSON.parse(el.getAttribute(attr) || 'null'); } catch (_) { cur = null; }
    el.setAttribute(attr, JSON.stringify(setPath(cur, path, val)));
  }
  if (k.id) el.id = k.id;
  pg.canvas = box.innerHTML;

  const chk = doc.createElement('div'); chk.innerHTML = pg.canvas;
  const saved = chk.querySelector('[data-n2case]');
  const carried = !!saved && [...saved.attributes].some((a) => a.name !== 'data-n2case' && a.value.includes('onn2mark'));
  const pre = chk.querySelectorAll('[onn2mark]').length;

  await window.applyProjectData(s);
  const b = document.querySelector('#canvas [data-n2case]');
  const holders = b ? [b, ...b.querySelectorAll('*')].filter((e) => e.hasAttribute('onn2mark')) : [];
  return {
    found: !!b, carried, pre,
    rendered: !!b && (!k.expect || !!b.querySelector(k.expect)),
    holders: holders.length,
    html: holders.length ? holders[0].outerHTML.slice(0, 200) : (b ? b.innerHTML.slice(0, 200) : ''),
    inner: b ? b.innerHTML : '',
  };
}, k);

for (const k of CASES) {
  test(`N2 ${k.name} — 열 때 다시 그려도 표식 속성 0`, async ({ page }) => {
    await bootApp(page);
    const r = await runCase(page, k);
    expect(r.err, '[양성대조] 블럭을 짓고 저장본에서 찾았다').toBeUndefined();
    expect({ found: r.found, carried: r.carried, pre: r.pre, rendered: r.rendered },
      `[양성대조] 저장본 값에 표식 · 열기 전 속성 0 · 열고 나서 블럭·그 칸 자식(${k.expect || '자식 단언 없음'}) ${r.html}`)
      .toEqual({ found: true, carried: true, pre: 0, rendered: true });
    expect(r.holders, `★다시 그린 블럭 안 onn2mark 속성 ${r.html}`).toBe(0);
  });
}

/* 양성(지킴 · 고치기 전·후 둘 다 초록이어야) — 색 검사를 좁힌 고침이 «정상 색»은 그대로 그리는지.
 *   값 = 실 프로젝트 사본 7 중 grid 줄 색(A·E: #222222 · #888888 — 뱃지 bg 쓰는 곳은 0) + hex 짧은 꼴 · rgb · var(--x) · var(--x, 대체값)
 *   잣대: 뱃지(.grd-badge)가 그려지고 그 style 에 background:값 · 줄 마크업에 color:값 (따옴표·꺾쇠 없는 값만 — 있는 값은 위 VARC 칸이 «거절»을 잰다) */
const OK_COLORS = ['#222222', '#888888', '#fff', 'rgb(10, 20, 30)', 'var(--brand)', 'var(--brand, #fff)'];
for (const v of OK_COLORS) {
  test(`N2+ grid 줄 정상 색 ${v} — 고친 뒤에도 뱃지 bg·글자색 그대로 그림`, async ({ page }) => {
    await bootApp(page);
    const r = await runCase(page, GRID(`정상 색 ${v}`, [['data-cols', [0, 'lines'], [{ type: 'body', text: 'n2', bg: v, color: v }]]], [], '.grd-badge'));
    expect(r.err, '블럭을 짓고 저장본에서 찾았다').toBeUndefined();
    expect({ found: r.found, rendered: r.rendered, bg: r.inner.includes(`background:${v}`), color: r.inner.includes(`color:${v}`) },
      `★정상 색이 그려져야 ${r.inner.slice(0, 400)}`).toEqual({ found: true, rendered: true, bg: true, color: true });
  });
}
