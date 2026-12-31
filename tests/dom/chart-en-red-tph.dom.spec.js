/* chart-en-red-tph.dom.spec.js — 빨 시험 · ㉯ 차트(29·32·55) 깃발 켬 영어 (짓는 손 imac-미카사 · 기대 손 jihye-탑-h · 지디 배정 · srv-탑 청)
 * 기대 근거 = 대성 WORDS-ctab-ANSWER-ds.md 1e3be3c5 ㉯ chart 줄 · 바탕 A = eacb01124 · 기대 md = chart-en-expect-tph.md(지혜맥 laneH-jihye)
 * 깃발 = window.dstdApply.FAMILY.chart(그릴 때 읽음 · 미카사) · 켬 = 글자째 영어(곧은 ') + 그 한글 0 · 끔 = A 한글 바이트 그대로
 * 장면 셋(블럭 놓고 누름 · Component 탭): R = 32 그래프 → 종류 Radial(+ 마커 «그림» 뒤 항목 줄) · G = 29 그리드 → Cell lines 켬 · Outer stroke 켬 · D = 55 듀오
 * 세 판: 켬(앱 그대로) · 끔 양성(overlay apply.js FAMILY 아홉 false · 앱 파일 손 0) · 심음 양성(켬 + 패널 글을 한글→영어로 바꿔 쓰는 init 스크립트 · 앱 파일 손 0 = 잼 자리·낱말이 맞는지)
 * 뺀 것(기대 md «밖»): prop-grid :1491 · :1677(f3 몫) · 상태 장면 못 세운 다섯(중첩 칸 · 그림 100% · 들여쓰기>0 · 항목 이름 빔 · 원 안 글자) */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);

/* 고정 글 짝 [한글(A), 영어(대성)] */
const P = {
  circle: ['원', 'Circle'], poly: ['다각형', 'Polygon'],
  none: ['없음', 'None'], orbit: ['궤도(원)', 'Orbit (circle)'], outline: ['외곽선(다각형)', 'Outline (polygon)'], spoke: ['중심선', 'Spokes'],
  dot: ['점', 'Dot'], image: ['그림', 'Image'],
  leaf: ['잎', 'Leaf'], drop: ['물방울', 'Water drop'], molecule: ['분자', 'Molecule'], pill: ['알약', 'Pill'], shield: ['방패', 'Shield'], moon: ['달', 'Moon'], bottle: ['병', 'Bottle'], sun: ['해', 'Sun'],
  shapeWhy: ['바탕 면의 꼴 — 항목 수만큼 꼭짓점이 선다', 'Shape of the base. A polygon has one corner per item'],
  radiusWhy: ['스테이지 한 변 대비 %(높이를 바꾸면 같이 커진다)', '% of the stage side (scales with the height)'],
  startWhy: ['첫 항목의 자리 — −90 = 12시 · 0 = 3시 · 시계 방향', "Position of the first item: −90 = 12 o'clock · 0 = 3 o'clock · clockwise"],
  centerWhy: ['가운데에 놓는 샘플 그림', 'Sample image for the center'],
  imgWhy: ['이 항목의 마커 그림(샘플)', 'Marker image for this item (sample)'],
  del: ['삭제', 'Remove'],
  outlineWhy: ['위치 — 외곽선은 블럭 안쪽에 긋습니다', 'Position: the outline is drawn inside the block'],
  wWhy: ['줄의 굵기(px). 간격보다 굵으면 그대로 넘칩니다', 'Line weight (px). Overflows if thicker than the gap'],
  wNum: ['굵기(px)', 'Weight (px)'],
  insetWhy: ['양끝 들여쓰기(px). 0 = 칸 전체', 'Inset at both ends (px). 0 = full cell'],
  spanWhy0: ['통짜 = 반대 축 간격까지 가로질러 한 줄로 이어집니다', 'Span: one continuous line across the gaps'],
  alignWhy: ['이 줄의 가로 정렬(기본 = 칸을 따른다)', 'Horizontal alignment of this row (default: follows the cell)'],
  gapWhy: ['격자와 아래 블럭 사이·블럭끼리 간격(px)', 'Gap between the grid and the blocks below, and between those blocks (px)'],
};
/* 수가 드는 글 — 한글 꼴 → 영어 꼴(심음도 이 표를 씀) */
const RX = [
  [/^(\d+)행$/, '$1 rows'],
  [/^(\d+)·(\d+)번째 열 사이의 줄을 켜고 끕니다$/, 'Turn the line between columns $1 and $2 on or off'],
  [/^(\d+)·(\d+)번째 행 사이의 줄을 켜고 끕니다$/, 'Turn the line between rows $1 and $2 on or off'],
  [/^(\d+)행을 열 (\d+)개의 «줄 묶음» 으로 접는다 — 그러면 칼럼마다 높이를 따로 준다 \(⌘Z 복원\)$/, 'Fold $1 rows into $2 column stacks, so each column can set its own heights (⌘Z to undo)'],
  [/^줄 색\. 비우면 기본 (.+)$/, 'Line color. Empty = default $1'],
  [/^구분선의 굵기\(px\)\. 비우면 기본 (.+)$/, 'Divider weight (px). Empty = default $1'],
];

/* 심음 = 패널(#panel-right) 안 글·title·aria·placeholder 를 위 짝대로 바꿔 씀(글 통째가 같을 때만) */
const plantInit = ({ pairs, rx }) => {
  const R = rx.map(([s, f, r]) => [new RegExp(s, f), r]);
  const map = new Map(pairs);
  const to = (t) => { if (map.has(t)) return map.get(t); for (const [re, r] of R) if (re.test(t)) return t.replace(re, r); return null; };
  const fix = () => { const P = document.getElementById('panel-right'); if (!P) return;
    for (const el of P.querySelectorAll('*')) {
      for (const a of ['title', 'aria-label', 'placeholder']) { const v = el.getAttribute(a); if (v == null) continue; const n = to(v); if (n != null && n !== v) el.setAttribute(a, n); }
      for (const nd of el.childNodes) if (nd.nodeType === 3) { const v = nd.textContent.trim(); if (!v) continue; const n = to(v); if (n != null && n !== v) nd.textContent = nd.textContent.replace(v, n); }
    } };
  new MutationObserver(fix).observe(document, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['title', 'aria-label', 'placeholder'] });
};
const plantArg = () => ({ pairs: Object.values(P).map(([k, e]) => [k, e]), rx: RX.map(([re, r]) => [re.source, re.flags, r]) });

const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function panelSettled(page, msg) {
  const h = (n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
  await expect.poll(async () => { const a = await h(1); const b = await h(2); return a === b && a.length > 0; }, { timeout: 30000, message: msg }).toBe(true);
}
async function open(page, add, cls, mode) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  if (mode === 'plant') await page.addInitScript(plantInit, plantArg());
  const errs = await bootApp(page, mode === 'off' ? { overlay: offOverlay() } : undefined);
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__cB = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__cB.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__cT = el; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  await panelSettled(page, add + ' 패널이 안 멈춘다');
  await rpTab(page, 'component'); await panelSettled(page, add + ' Component 패널이 안 멈춘다');
  const flag = await page.evaluate(() => window.dstdApply?.FAMILY?.chart);
  expect(flag, `[전제] 깃발 chart ${mode === 'off' ? '끔' : '켬'}`).toBe(mode !== 'off');
  return errs;
}
const clickId = async (page, id) => { const ok = await page.evaluate((i) => { const e = document.getElementById(i); if (!e) return false; e.click(); return true; }, id); expect(ok, `[전제] #${id} 있음`).toBe(true); await panelSettled(page, `#${id} 뒤 패널이 안 멈춘다`); };

/* 잼 — id 로 집는 칸의 글 · 패널 전체 글 모둠 */
const read = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'), $ = (s) => P.querySelector(s);
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const opt = (id, v) => { const s = $('#' + id); const o = s && [...s.options].find((x) => x.value === v); return o ? o.textContent.trim() : null; };
  const slotTitle = (id) => { const i = $('#' + id); if (!i) return null; const w = [...P.querySelectorAll('[data-slot="number"][title]')].find((x) => x === i || x.contains(i)); return w ? w.getAttribute('title') : null; };
  const rowTitle = (id) => { const i = $('#' + id); const r = i && i.closest('.prop-row'); return r ? r.getAttribute('title') : null; };
  const all = { title: [], aria: [], text: [] };
  for (const e of P.querySelectorAll('*')) { const t = e.getAttribute('title'); if (t) all.title.push(t); const a = e.getAttribute('aria-label'); if (a) all.aria.push(a); const o = own(e); if (o) all.text.push(o); }
  const chips = [...P.querySelectorAll('[data-rule-ax][data-rule-i]')].map((b) => ({ ax: b.dataset.ruleAx, i: +b.dataset.ruleI, title: b.getAttribute('title') }));
  const lab = (id) => { const i = $('#' + id); const r = i && i.closest('.prop-row'); const l = r && r.querySelector('.prop-label'); return l ? l.getAttribute('title') : null; };
  const del = $('.grb-data-del-btn');
  return {
    has: (() => { const o = {}; for (const id of ['grb-radial-shape', 'grb-radial-line', 'grb-radial-center', 'grb-radial-marker-dot', 'grb-radial-marker-asset', 'grb-radial-radius-number', 'grb-radial-start-number', 'grb-radial-img-0', 'grd-colrule-w', 'grd-rowrule-w', 'grd-outline-group', 'grd-rowh-toggle', 'grd-flatten-cols', 'grd-line-align', 'grd-child-gap-number']) o[id] = !!$('#' + id); o.del = !!del; return o; })(),
    shape: { circle: opt('grb-radial-shape', 'circle'), poly: opt('grb-radial-shape', 'poly') },
    line: { none: opt('grb-radial-line', 'none'), orbit: opt('grb-radial-line', 'orbit'), outline: opt('grb-radial-line', 'outline'), spoke: opt('grb-radial-line', 'spoke') },
    marker: { dot: $('#grb-radial-marker-dot') ? own($('#grb-radial-marker-dot')) : null, image: $('#grb-radial-marker-asset') ? own($('#grb-radial-marker-asset')) : null },
    center: Object.fromEntries(['', 'leaf', 'drop', 'molecule', 'pill', 'shield', 'moon', 'bottle', 'sun'].map((v) => [v || 'none', opt('grb-radial-center', v)])),
    img0: { title: $('#grb-radial-img-0')?.getAttribute('title') ?? null, none: opt('grb-radial-img-0', '') },
    shapeWhy: rowTitle('grb-radial-shape'), centerWhy: rowTitle('grb-radial-center'), radiusWhy: slotTitle('grb-radial-radius-number'), startWhy: slotTitle('grb-radial-start-number'),
    del: del ? { title: del.getAttribute('title'), aria: del.getAttribute('aria-label') } : null,
    chips, wWhy: lab('grd-colrule-w'), insetWhy: $('#grd-colrule-inset')?.getAttribute('title') ?? null, wNum: $('#grd-colrule-w')?.getAttribute('title') ?? null, divWhy: lab('grd-divider-h'), hasDiv: !!$('#grd-divider-h'), hasKind: !!$('#grd-line-kind'), spanWhy: lab('grd-colrule-span'), colorWhy: lab('grd-colrule-color') ?? lab('grd-colrule-hex'),
    inset: +($('#grd-colrule-inset')?.value || 0),
    rows: P.querySelectorAll('.grd-row-h-item').length, cols: P.querySelectorAll('[data-rule-ax="col"][data-rule-i]').length + 1,
    flatten: $('#grd-flatten-cols')?.getAttribute('title') ?? null, align: $('#grd-line-align')?.getAttribute('title') ?? null,
    gapWhy: (() => { const i = $('#grd-child-gap-number'); const w = i && i.closest('[data-scope="block"][title]'); return w ? w.getAttribute('title') : null; })(),
    all,
  };
});
const pick = (on, k) => P[k][on ? 1 : 0];
const fill = (s, on) => { for (const [re, r] of RX) if (re.test(s)) return on ? s.replace(re, r) : s; return s; };   // 한글 꼴 → 그 판 기대

/* 켬·심음 = 영어 글자째 + 그 한글이 패널 어디에도 0 · 끔 = 한글 글자째 */
function judge(r, on, keys, msg) {
  for (const [what, got, k] of keys) expect.soft(got, `${msg} · ${what} · 잰 ${JSON.stringify(got)}`).toBe(pick(on, k));
  if (on) for (const [what, , k] of keys) { const ko = P[k][0]; if (['점', '그림', '원', '달', '잎', '해', '병', '없음', '삭제'].includes(ko)) continue;   // 짧고 흔한 낱말(남의 절 칸에도 나옴)은 «0» 을 id 자리로만
    expect.soft([...r.all.title, ...r.all.aria, ...r.all.text].filter((t) => t === ko), `${msg} · ${what} 한글 «${ko}» 패널에 0`).toEqual([]); }
}

const MODES = ['on', 'off', 'plant'];
const NAME = { on: '켬', off: '끔 양성', plant: '심음 양성' };

for (const mode of MODES) test(`CR-32 Radial ${NAME[mode]}`, async ({ page }) => {
  test.setTimeout(90000);
  const on = mode !== 'off';
  const errs = await open(page, 'addGraphBlock()', 'graph-block', mode);
  const s = page.locator('#grb-type');
  if (await s.count() && await s.evaluate((e) => e.tagName === 'SELECT')) await s.selectOption('radial'); else await clickId(page, 'grb-type-radial');
  await panelSettled(page, 'Radial 뒤 패널이 안 멈춘다'); await rpTab(page, 'component'); await panelSettled(page, 'Radial Component');
  let r = await read(page);
  for (const id of ['grb-radial-shape', 'grb-radial-line', 'grb-radial-center', 'grb-radial-marker-dot', 'grb-radial-marker-asset', 'grb-radial-radius-number', 'grb-radial-start-number']) expect(r.has[id], `[전제] #${id}`).toBe(true);
  judge(r, on, [
    ['모양 circle', r.shape.circle, 'circle'], ['모양 poly', r.shape.poly, 'poly'],
    ['연결선 none', r.line.none, 'none'], ['연결선 orbit', r.line.orbit, 'orbit'], ['연결선 outline', r.line.outline, 'outline'], ['연결선 spoke', r.line.spoke, 'spoke'],
    ['마커 점', r.marker.dot, 'dot'], ['마커 그림', r.marker.image, 'image'],
    ['가운데 빈 옵션', r.center.none, 'none'], ['샘플 leaf', r.center.leaf, 'leaf'], ['샘플 drop', r.center.drop, 'drop'], ['샘플 molecule', r.center.molecule, 'molecule'],
    ['샘플 pill', r.center.pill, 'pill'], ['샘플 shield', r.center.shield, 'shield'], ['샘플 moon', r.center.moon, 'moon'], ['샘플 bottle', r.center.bottle, 'bottle'], ['샘플 sun', r.center.sun, 'sun'],
    ['모양 줄 title', r.shapeWhy, 'shapeWhy'], ['반지름 title', r.radiusWhy, 'radiusWhy'], ['시작 각도 title', r.startWhy, 'startWhy'], ['가운데 줄 title', r.centerWhy, 'centerWhy'],
  ], 'CR-32');
  if (r.has.del) judge(r, on, [['항목 − title', r.del.title, 'del'], ['항목 − aria', r.del.aria, 'del']], 'CR-32');
  else expect.soft(r.has.del, '[전제] 항목 − 단추(.grb-data-del-btn)').toBe(true);
  await clickId(page, 'grb-radial-marker-asset'); await rpTab(page, 'component'); await panelSettled(page, '마커 그림 뒤');
  r = await read(page);
  expect(r.has['grb-radial-img-0'], '[전제] 마커 그림 → 항목 줄 #grb-radial-img-0').toBe(true);
  judge(r, on, [['항목 마커 title', r.img0.title, 'imgWhy'], ['항목 마커 빈 옵션', r.img0.none, 'none']], 'CR-32 항목');
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const mode of MODES) test(`CR-29 Grid ${NAME[mode]}`, async ({ page }) => {
  test.setTimeout(90000);
  const on = mode !== 'off';
  const errs = await open(page, "addGridBlock({ cols: [{ lines: [{ type: 'body', text: 'A' }, { type: 'divider' }] }, { lines: [] }] })", 'grid-block', mode);
  /* 장면 고침(지수 A·B 결과 본 뒤 · 털어놓음 · 기대 글 무변): 새 그리드 = 행 하나 → 행 높이 머리·Flatten 은 행 둘 이상만(prop-grid _rowHeightHtml · _flattenRowHtml) → 앱 ＋ 길 gridAddAtEnd(블럭,'row') 로 행 하나 더 */
  expect(await page.evaluate(() => typeof window.gridAddAtEnd), '[전제] gridAddAtEnd').toBe('function');
  expect(await page.evaluate(() => window.gridAddAtEnd(window.__cT, 'row')), '[전제] 행 하나 더(＋ 길)').toBeTruthy();
  await panelSettled(page, '행 더한 뒤 패널'); await rpTab(page, 'component'); await panelSettled(page, '행 더한 뒤 Component');
  if (!(await page.evaluate(() => !!document.getElementById('grd-colrule-w')))) await clickId(page, 'grd-rule-on');
  if (!(await page.evaluate(() => !!document.getElementById('grd-outline-group')))) await clickId(page, 'grd-outline-on');
  await rpTab(page, 'component'); await panelSettled(page, 'Grid Component');
  const r = await read(page);
  expect(r.rows, '[전제] 행 둘 이상(행 높이 칸 수)').toBeGreaterThanOrEqual(2);
  for (const id of ['grd-colrule-w', 'grd-outline-group', 'grd-rowh-toggle']) expect(r.has[id], `[전제] #${id}`).toBe(true);
  expect(r.chips.length, '[전제] 사이 칩').toBeGreaterThan(0);
  expect(r.inset, '[전제] 열 들여쓰기 0(통짜 까닭 = 0 갈래)').toBe(0);
  judge(r, on, [['들여쓰기 칸 title', r.insetWhy, 'insetWhy'], ['굵기 칸 title', r.wNum, 'wNum']], 'CR-29');
  /* 둘째 고침(지수 2판 본 뒤 · 털어놓음): 깃발 켬이면 이름 칸 꼴이 달라 «이름 span title» 자리로 못 집음(끔은 집힘) → 패널 title·aria 어디든 글자째 */
  const anyT = (t) => r.all.title.includes(t) || r.all.aria.includes(t);
  for (const [what, k] of [['굵기·들여쓰기 이름 title', 'wWhy'], ['Span title(들여쓰기 0)', 'spanWhy0']]) {
    expect.soft(anyT(pick(on, k)), `CR-29 · ${what} = ${pick(on, k)}`).toBe(true);
    if (on) expect.soft(anyT(P[k][0]), `CR-29 · ${what} 한글 0`).toBe(false); }
  for (const c of r.chips) { const ko = `${c.i + 1}·${c.i + 2}번째 ${c.ax === 'col' ? '열' : '행'} 사이의 줄을 켜고 끕니다`; expect.soft(c.title, `CR-29 칩 ${c.ax}${c.i}`).toBe(fill(ko, on)); }
  const colT = r.all.title.filter((t) => /^(줄 색\. 비우면 기본 |Line color\. Empty = default )/.test(t));
  expect.soft(colT.length, `[전제] 줄 색 title(패널 어디든) · 잰 ${JSON.stringify(colT)}`).toBeGreaterThan(0);
  for (const t of colT) { const m = /^(줄 색\. 비우면 기본 |Line color\. Empty = default )(.+)$/.exec(t); expect.soft(t, 'CR-29 줄 색 title').toBe(fill(`줄 색. 비우면 기본 ${m[2]}`, on)); }
  const okW = r.all.title.includes(pick(on, 'outlineWhy')) || r.all.aria.includes(pick(on, 'outlineWhy'));
  expect.soft(okW, `CR-29 Outer stroke 위치 까닭 = ${pick(on, 'outlineWhy')}`).toBe(true);
  if (on) expect.soft([...r.all.title, ...r.all.aria].filter((t) => t === P.outlineWhy[0]), 'CR-29 위치 까닭 한글 0').toEqual([]);
  const rowsTxt = fill(`${r.rows}행`, on);
  expect.soft(r.rows, '[전제] 행 높이 줄 수').toBeGreaterThan(0);
  const allS = [...r.all.text, ...r.all.title, ...r.all.aria];
  expect.soft(allS.some((t) => t.includes(rowsTxt)), `CR-29 행 높이 머리 «${rowsTxt}»(글·title·aria 안 어디든)`).toBe(true);
  if (on) expect.soft(allS.filter((t) => new RegExp(`(^|[^0-9])${r.rows}행(?!을)`).test(t)), 'CR-29 «N행» 0').toEqual([]);
  if (r.has['grd-flatten-cols']) expect.soft(r.flatten, 'CR-29 Flatten title').toBe(fill(`${r.rows}행을 열 ${r.cols}개의 «줄 묶음» 으로 접는다 — 그러면 칼럼마다 높이를 따로 준다 (⌘Z 복원)`, on));
  else expect.soft(r.has['grd-flatten-cols'], '[전제] #grd-flatten-cols(행 둘 이상)').toBe(true);
  /* 줄 고름 = 앱 showGridProperties(블럭, {r,c,li}) (bt2-safety T6 길) · 0 = 글 줄 · 1 = 구분선 */
  const pickLine = async (li) => { expect(await page.evaluate((li) => { if (typeof window.showGridProperties !== 'function') return false; window.showGridProperties(window.__cT, { r: 0, c: 0, li }); return true; }, li), '[전제] showGridProperties').toBe(true);
    await panelSettled(page, `줄 ${li} 고른 뒤`); await rpTab(page, 'component'); await panelSettled(page, `줄 ${li} Component`); };
  await pickLine(0);
  const l0 = await read(page);
  expect.soft(l0.has['grd-line-align'], '[전제] 글 줄 고름 → #grd-line-align').toBe(true);
  const l0T = [...l0.all.title, ...l0.all.aria];
  expect.soft(l0T.includes(pick(on, 'alignWhy')), `CR-29 줄 정렬 title = ${pick(on, 'alignWhy')} · #grd-line-align 잰 ${JSON.stringify(l0.align)}`).toBe(true);
  if (on) expect.soft(l0T.includes(P.alignWhy[0]), 'CR-29 줄 정렬 title 한글 0').toBe(false);
  /* 구분선 줄 = Weight 이름 title(:3926) */
  await pickLine(1);
  const d = await read(page);
  expect(d.hasDiv, '[전제] 구분선 줄 #grd-divider-h').toBe(true);
  const divT = d.all.title.find((t) => /^(구분선의 굵기\(px\)\. 비우면 기본 |Divider weight \(px\)\. Empty = default )/.test(t)) || d.divWhy;
  const dm = divT && /^(구분선의 굵기\(px\)\. 비우면 기본 |Divider weight \(px\)\. Empty = default )(.+)$/.exec(divT);
  expect.soft(!!dm, `[전제] 구분선 굵기 title(패널 어디든) · 잰 ${JSON.stringify(divT)}`).toBe(true);
  if (dm) expect.soft(divT, 'CR-29 구분선 굵기 title').toBe(fill(`구분선의 굵기(px). 비우면 기본 ${dm[2]}`, on));
  /* 덧(f8 diff 읽음 ⑹ · 지디 배정 · 털어놓음 · 더 엄함): 위 줄은 «첫» 맞는 title 하나만 견줌 → 켬·심음이면 한글 구분선 굵기 title 이 패널 어디에도 0 */
  if (on) expect.soft(d.all.title.filter((t) => t.startsWith('구분선의 굵기(px). 비우면 기본')), 'CR-29 구분선 굵기 한글 title 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const mode of MODES) test(`CR-55 Duo 블럭 간격 title ${NAME[mode]}`, async ({ page }) => {
  test.setTimeout(90000);
  const on = mode !== 'off';
  const errs = await open(page, 'addDuoBlock()', 'grid-block', mode);
  /* 듀오 = addGridBlock 별칭 · 새 블럭엔 아래 블럭 0 → 앱 길(#grd-kid-add-kind 가 부르는 addGridChild)로 글 하나 넣고 그리드 다시 고름(위 끝 칸 누름) */
  expect(await page.evaluate(() => typeof window.addGridChild), '[전제] addGridChild').toBe('function');
  await page.evaluate(() => { window.addGridChild(window.__cT, 'body'); });
  await raf(page);
  await page.evaluate(() => { const el = window.__cT; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + 12 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); });
  await panelSettled(page, '아래 블럭 뒤 패널'); await rpTab(page, 'component'); await panelSettled(page, '아래 블럭 뒤 Component');
  const r = await read(page);
  expect(r.has['grd-child-gap-number'], '[전제] #grd-child-gap-number(아래 블럭 있음)').toBe(true);
  expect(r.gapWhy, `CR-55 블럭 간격 title · 잰 ${JSON.stringify(r.gapWhy)}`).toBe(pick(on, 'gapWhy'));
  expect(errs, errs.join(' | ')).toEqual([]);
});
