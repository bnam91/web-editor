/* std0914-s0.test.mjs — 0.9.14 S0(공용 부품 옵션 · 통합 079809ec6)의 «안 넘기면 옛 바이트» + «넘기면 그 칸만» 을 잠근다. (ULTRAPLAN-0914-PARALLEL §2 S0-7)
 *   실행: node --test tests/unit/std0914-s0.test.mjs      (옛 = git 에 9cb66a7b9 가 있어야 함 — 없으면 빨강(건너뛰지 않음))
 *
 *   옛 함수 = `git archive 9cb66a7b9 js` 를 임시 폴더에 풀어 «진짜로» import(베끼지 않음) · 새 함수 = 이 작업 트리 HEAD 의 js/.
 *   O1 typo dimWhy      — 안 넘김 · {} · 빈 까닭 = 옛 바이트 · 넘기면 그 칸 태그만 ` disabled aria-disabled="true" title=까닭` (지우면 옛 바이트로 돌아옴)
 *   O2 layoutSizeRowHTML — whHead·a11yTip 안 넘김/false = 옛 바이트 · why = 그 축 칸 흐림 + 사슬 aria-disabled · whHead = W·H 글자 · a11yTip = 끌기 title 이 aria
 *   O3 layoutGapSlotHTML fit — 안 넘김 = 옛 바이트 · fit = 끝 spacer 한 개만 빠짐
 *   O4 layoutPadSlotHTML a11yTip — 안 넘김 = 옛 바이트 · 켬 = 끌기 title 만 바뀜
 *   O5 COMP_TAB_FAMILY — 다 끔 = 옛 compTabInScope 와 같은 판정(블럭 목록 전부) · 깃발 하나 켬 = 그 가족 선택자만 범위 안(나머지 그대로)
 *   O6 SECTION_ORDER_EXCEPT.grid — padding 이 layout 앞 · 다른 패널 순서 무변
 *   O7 362 모서리 네 칸 — 라벨 글(span) 0 · aria-label 4개 유지 · 아이콘 rotate 없음/90/270/180 · 켬일 때 한 값 칸 아이콘 = 네 모서리
 *   N1 ★양성대조 — 까닭을 넘긴 판은 옛과 «달라야» 한다(같다면 위 «지우면 같다» 판정이 아무것도 안 본 것)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { koSweepBack as kb } from './_ko-sweep-back.mjs';   // ★기대 바뀜(지디 261224 A 한글 · 0.9.16): A 판 낱말만 옛 한글로 되돌려 견줌(O2·O4 · 그 밖 바이트 = 한 글자도 같아야)
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OLD_REV = '9cb66a7b9';

/* panel-frame → globals.js 가 document 를 읽는다 — 최소 가짜(이 파일 안에서만) */
globalThis.window ??= {};
globalThis.document ??= { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {}, classList: { add() {}, remove() {} } }) };

const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');   // 공용 임시 루트(치움 = 우산이 종료 때 · 다음 실행이 회수) — 직접 mkdtemp/rm 금지(tmproot-sole-owner)
const TMP = mkTmpRoot('std0914-s0-');
function unpack(rev) {
  const d = path.join(TMP, rev); fs.mkdirSync(d);
  const tar = execFileSync('git', ['archive', rev, 'js'], { cwd: ROOT, maxBuffer: 1 << 28 });
  execFileSync('tar', ['-x', '-C', d], { input: tar });
  fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}');
  return d;
}
const OLD_DIR = unpack(OLD_REV), NEW_DIR = unpack('HEAD');
const imp = (dir, rel) => import(pathToFileURL(path.join(dir, 'js/props', rel)).href);

const [oTypo, nTypo] = [await imp(OLD_DIR, '_typo-section.js'), await imp(NEW_DIR, '_typo-section.js')];
const [oLay, nLay] = [await imp(OLD_DIR, '_layout-section.js'), await imp(NEW_DIR, '_layout-section.js')];
const [oPF, nPF] = [await imp(OLD_DIR, '_panel-frame.js'), await imp(NEW_DIR, '_panel-frame.js')];
const [oSpec, nSpec] = [await imp(OLD_DIR, '_section-spec.js'), await imp(NEW_DIR, '_section-spec.js')];
const nApp = await imp(NEW_DIR, '_appearance-section.js');

/* ───────── O1 typo dimWhy ───────── */
const TB = { p: 'txt', font: 'Pretendard', weight: '700', size: 24, lh: 1.4, ls: 0, showDots: true, showGlow: true, showUnderline: true, showHighlight: true };
const TKEYS = ['font', 'weight', 'size', 'lineHeight', 'letterSpacing', 'style'];
const oldTypo = oTypo.buildTypographySectionHtml(TB).replace('placeholder="폰트 검색..."', 'placeholder="Search fonts…"');   // ★기대 바뀜(#427 FNT3 · f9 34729c8cc): 찾기 칸 placeholder 낱말만 영어 — 옛 바이트의 그 한 자리만 갈아 견줌
test('O1 typo — dimWhy 안 넘김 · {} · 빈 까닭 = 옛 바이트', () => {
  assert.equal(nTypo.buildTypographySectionHtml(TB), oldTypo);
  assert.equal(nTypo.buildTypographySectionHtml({ ...TB, dimWhy: {} }), oldTypo);
  assert.equal(nTypo.buildTypographySectionHtml({ ...TB, dimWhy: undefined }), oldTypo);
  assert.equal(nTypo.buildTypographySectionHtml({ ...TB, dimWhy: Object.fromEntries(TKEYS.map((k) => [k, ''])) }), oldTypo);
});
for (const k of TKEYS) {
  test(`O1 typo — dimWhy.${k} = 그 칸만 disabled + aria-disabled + title(지우면 옛 바이트)`, () => {
    const why = `까닭-${k}`;
    const h = nTypo.buildTypographySectionHtml({ ...TB, dimWhy: { [k]: why } });
    const dis = ` disabled aria-disabled="true" title="${why}"`;
    assert.notEqual(h, oldTypo, '양성대조 N1 — 넘긴 판은 옛과 달라야');
    assert.ok(h.includes(dis));
    assert.equal(h.split(dis).join(''), oldTypo, '그 칸 밖은 한 글자도 안 바뀐다');
    const n = h.split(dis).length - 1;
    if (k === 'style') assert.ok(n >= 6, `style 버튼 ${n}`); else assert.equal(n, 1);
  });
}
test('O1 typo — 까닭은 이스케이프', () => {
  const h = nTypo.buildTypographySectionHtml({ ...TB, dimWhy: { size: 'a"<b' } });
  assert.ok(h.includes('title="a&quot;&lt;b"'));
});

/* ───────── O2 layoutSizeRowHTML ───────── */
const SZ = (o = {}) => ({ prefix: 'zz', w: { id: 'zz-w', value: 100, max: 2000 }, h: { id: 'zz-h', value: 50, max: 2000 }, chain: { on: false }, ...o });
const SZ_VARIANTS = [SZ(), SZ({ dims: true }), SZ({ std: true, dims: true }), SZ({ chain: { on: true } })];
const tagOf = (h, id) => { const i = h.indexOf(`id="${id}"`); assert.ok(i > 0, `${id} 없음`); return h.slice(h.lastIndexOf('<', i), h.indexOf('>', i) + 1); };
test('O2 size — whHead·a11yTip 안 넘김/false = 옛 바이트', () => {
  for (const a of SZ_VARIANTS) {
    const dr = (h) => h.replace(/ · drag to change"/g, ' — 좌우로 끌면 바뀐다"');   // ★기대 바뀜(S1-add · 지디 실클릭 ①): 끌기 title 꼬리 «— 좌우로 끌면 바뀐다» → «· drag to change» 만 되돌리면 옛 바이트
    const o = oLay.layoutSizeRowHTML(a);
    assert.equal(dr(kb(nLay.layoutSizeRowHTML(a))), o);
    assert.equal(dr(kb(nLay.layoutSizeRowHTML({ ...a, whHead: false, a11yTip: false }))), o);
  }
});
test('O2 size — w.why = W 칸만 흐림 · 사슬 aria-disabled + title 까닭 · H 칸 그대로', () => {
  const a = SZ({ w: { id: 'zz-w', value: 100, max: 2000, why: '너비 까닭' } });
  const h = nLay.layoutSizeRowHTML(a);
  assert.match(tagOf(h, 'zz-w'), /readonly aria-disabled="true" title="너비 까닭"/);   // ★기대 바뀜(S1 ④ · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐린 글·숫자 칸 = readonly + aria-disabled + title(native disabled 0)
  assert.doesNotMatch(tagOf(h, 'zz-w'), / disabled[\s>=]/, '★native disabled 가 남았다(S1 ④)');
  assert.doesNotMatch(tagOf(h, 'zz-h'), /disabled/);
  assert.match(tagOf(h, 'zz-ratio'), /aria-disabled="true"[^>]*title="너비 까닭"/);
  assert.doesNotMatch(tagOf(oLay.layoutSizeRowHTML(a), 'zz-ratio'), /aria-disabled/, '양성대조 — 옛 사슬은 안 막혔다');
});
test('O2 size — h.why = H 칸만 흐림 · 사슬 막힘', () => {
  const h = nLay.layoutSizeRowHTML(SZ({ h: { id: 'zz-h', value: 50, max: 2000, why: '높이 까닭' } }));
  assert.match(tagOf(h, 'zz-h'), /readonly aria-disabled="true" title="높이 까닭"/);   // ★기대 바뀜(S1 ④ · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐린 글·숫자 칸 = readonly + aria-disabled + title(native disabled 0)
  assert.doesNotMatch(tagOf(h, 'zz-h'), / disabled[\s>=]/, '★native disabled 가 남았다(S1 ④)');
  assert.doesNotMatch(tagOf(h, 'zz-w'), /disabled/);
  assert.match(tagOf(h, 'zz-ratio'), /aria-disabled="true"[^>]*title="높이 까닭"/);
});
test('O2 size — whHead = 끌기 손잡이 글자 W·H(아이콘 svg 대신)', () => {
  const o = oLay.layoutSizeRowHTML(SZ());
  const h = nLay.layoutSizeRowHTML(SZ({ whHead: true }));
  assert.notEqual(h, o);
  assert.match(h, /id="zz-w-scrub"[^>]*>W<\/span>/);
  assert.match(h, /id="zz-h-scrub"[^>]*>H<\/span>/);
  assert.doesNotMatch(o, /id="zz-w-scrub"[^>]*>W<\/span>/);
});
test('O2 size — a11yTip = 끌기 title 이 칸 aria(Dimensions 줄: Width/Height) · 옛은 칸 id 가 샘', () => {
  const o = oLay.layoutSizeRowHTML(SZ({ dims: true }));
  const h = nLay.layoutSizeRowHTML(SZ({ dims: true, a11yTip: true }));
  assert.match(o, /id="zz-h-scrub" title="layout-h — /);
  assert.match(h, /id="zz-w-scrub" title="Width · drag to change"/);   // ★기대 바뀜(S1-add ①): 끌기 title 한 꼴
  assert.match(h, /id="zz-h-scrub" title="Height · drag to change"/);
  assert.doesNotMatch(h, /title="layout-h/);
});

/* ───────── O3 gap fit ───────── */
const SPACER = '<span class="ui-lay-spacer" aria-hidden="true"></span>';
const GAPS = [{ id: 'gg', value: 8, max: 100 }, { xId: 'gx', yId: 'gy', x: 4, y: 6, max: 100 }, { id: 'gg', value: 8, max: 100, std: true, vertical: true }];
test('O3 gap — fit 안 넘김/false = 옛 바이트 · fit = spacer 한 개만 빠짐', () => {
  for (const a of GAPS) {
    const s1n = (h) => h.replace(/ (?:·|—) (?:drag to change|좌우로 끌면 바뀐다)"/g, ' §DRAG"').replace(/(title|aria-label)="(?:Padding|Horizontal padding|Vertical padding|Left padding|Right padding|Top padding|Bottom padding|[LRTB]|layout-pad-[a-z]+)( §DRAG)?"/g, '$1="§PAD$2"').replace(/title="(?:Horizontal padding|Vertical padding) — /g, 'title="');   // ★기대 바뀜(S1-add 지디 실클릭 ①②): 끌기 title 한 꼴 · 패딩 칸 이름 — 그 값만 두 쪽 같은 자리표로 접음
    const o = s1n(oLay.layoutGapSlotHTML(a));
    assert.equal(s1n(nLay.layoutGapSlotHTML(a)), o);
    assert.equal(s1n(nLay.layoutGapSlotHTML({ ...a, fit: false })), o);
    const f = s1n(nLay.layoutGapSlotHTML({ ...a, fit: true }));
    assert.ok(o.includes(SPACER), '양성대조 — 옛엔 spacer 가 있다');
    assert.notEqual(f, o);
    assert.equal(f, o.replace(SPACER, ''));
  }
});

/* ───────── O4 pad a11yTip ───────── */
const PADS = [
  { xId: 'px', yId: 'py', x: 10, y: 20, max: 200 },
  { lId: 'pl', rId: 'pr', l: 1, r: 2, max: 200, chainId: 'pc' },
  { xId: 'px', yId: 'py', x: 10, y: 20, max: 200, std: true, indiv: { btnId: 'pb', on: true, lId: 'pl', rId: 'pr', tId: 'pt', bId: 'pbm', l: 1, r: 2, t: 3, b: 4 } },
];
test('O4 pad — a11yTip 안 넘김/false = 옛 바이트 · 켬 = 끌기 title 만 바뀜', () => {
  const strip = (s) => s.replace(/(class="prop-xy-label ui-app-scrub" id="[^"]*" title=")[^"]*(")/g, '$1$2');
  for (const a of PADS) {
    /* ★기대 바뀜(S1 덧 · KNOWN:20 · 지디): 패딩 칸 위 «Padding» 글 걷음 · 풂 왼 칸 끌기 이름 «Left padding» — 그 둘만 되돌리면 옛 바이트 */
    const o = oLay.layoutPadSlotHTML(a).replace(/<span>Padding<\/span>/g, '<span></span>')
      .replace(/ max="undefined"/g, '');   // ★기대 바뀜(#294 뜻 바뀜 · 36f9160b1 · s0pos): 옛 _layCell 이 max 안 받은 칸(개별 패딩 pbm 등)에 찍던 max="undefined" — 그 속성만 빠짐(title·툴팁·aria·라벨 무변)
    const pb = (h) => h.replace(/title="Left padding — 좌우로 끌면 바뀐다"/g, 'title="Padding — 좌우로 끌면 바뀐다"');
    const s1n = (h) => h.replace(/ (?:·|—) (?:drag to change|좌우로 끌면 바뀐다)"/g, ' §DRAG"').replace(/(title|aria-label)="(?:Padding|Horizontal padding|Vertical padding|Left padding|Right padding|Top padding|Bottom padding|[LRTB]|layout-pad-[a-z]+)( §DRAG)?"/g, '$1="§PAD$2"').replace(/title="(?:Horizontal padding|Vertical padding) — /g, 'title="');   // ★기대 바뀜(S1-add 지디 실클릭 ①②): 끌기 title 한 꼴 · 패딩 칸 이름 — 그 값만 두 쪽 같은 자리표로 접음
    assert.equal(s1n(pb(kb(nLay.layoutPadSlotHTML(a)))), s1n(o));
    assert.equal(s1n(pb(kb(nLay.layoutPadSlotHTML({ ...a, a11yTip: false })))), s1n(o));
    assert.equal(s1n(strip(kb(nLay.layoutPadSlotHTML({ ...a, a11yTip: true })))), s1n(strip(o)), '끌기 title 밖은 한 글자도 안 바뀐다');
  }
  const t = nLay.layoutPadSlotHTML({ ...PADS[2], a11yTip: true });
  assert.notEqual(t, oLay.layoutPadSlotHTML(PADS[2]), '양성대조 — 개별 패딩 줄은 title 이 바뀐다');
  assert.match(t, /title="Padding · drag to change"/);   // ★기대 바뀜(S1-add · 지디 실클릭 ① «하나 꼴»): 패딩 칸 끌기 title = «Padding · drag to change» 하나
  assert.match(t, /aria-label="(Left|Right|Top|Bottom) padding"/, '칸 이름(aria)은 변마다 그대로');
});

/* ───────── O5 COMP_TAB_FAMILY ───────── */
/** 가짜 블럭 — 셀렉터를 .cls · [attr] · [attr="v"] · :not(위 둘) 복합 + 쉼표로 풀어 맞춤(이 시험이 쓰는 꼴만 · 모르는 꼴이면 throw) */
function blk(cls, attrs = {}) {
  const atom = '(?:\\.[\\w-]+|\\[[\\w-]+(?:="[^"]*")?\\])';
  const one = (sel) => {
    let rest = sel.trim();
    const parts = [];
    while (rest) {
      const m = new RegExp(`^(${atom}|:not\\(${atom}\\))`).exec(rest);
      if (!m) throw new Error(`못 푸는 선택자: ${sel}`);
      parts.push(m[1]); rest = rest.slice(m[1].length);
    }
    const t1 = (p) => {
      if (p[0] === '.') return p.slice(1) === cls;
      const [, a, v] = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(p);
      return v === undefined ? a in attrs : attrs[a] === v;
    };
    return parts.every((p) => (p.startsWith(':not(') ? !t1(p.slice(5, -1)) : t1(p)));
  };
  return { matches: (q) => q.split(',').some(one) };
}
const BLOCKS = [
  ['text-block', {}], ['icon-text-block', {}], ['quote-block', {}], ['asset-block', {}], ['shape-block', { 'data-shape-type': 'polygon' }],
  ['shape-block', { 'data-shape-type': 'line' }], ['shape-block', { 'data-shape-type': 'arrow' }], ['shape-block', {}], ['frame-block', {}], ['frame-block', { 'data-buzz': '' }],
  ['frame-block', { 'data-banner-preset': 'x' }], ['frame-block', { 'data-layout': 'grid' }], ['frame-block', { 'data-grid-cell': 'true' }], ['label-group-block', {}],
  ['joker-block', {}], ['vector-block', {}], ['section-block', {}], ['grid-block', {}], ['icon-circle-block', {}], ['icon-block', {}], ['mockup-block', {}],
  ['gradient-block', {}], ['divider-block', {}], ['gap-block', {}], ['sticker-block', {}], ['annotation-block', {}], ['zoom-block', {}], ['table-block', {}],
  ['comparison-block', {}], ['canvas-block', {}], ['infocard-block', {}], ['innercard-block', {}], ['coupon-block', {}], ['graph-block', {}], ['radial-block', {}],
  ['step-block', {}], ['laurel-block', {}], ['chat-block', {}], ['banner02-block', {}], ['modal-block', {}], ['cert-block', {}], ['slide-block', {}], ['bridge-block', {}], ['qa-block', {}],
  ['no-such-block', {}],
].map(([c, a]) => ({ name: `${c}${JSON.stringify(a)}`, b: blk(c, a) }));

/* ★기대 바뀜(0.9.14 묶음 머지 ⑤③④⑥ · 탑 261209 MERGE-PLAN-3456 §4 · 통합 줄 첫 머지 = ⑤) — 출고 = 머지한 묶음 깃발만 켬(머지마다 한 이름 보탬) · 판정(선택자·범위)은 그대로 */
const SHIP_ON = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];   // 통합 줄 ⑤ → ③ → ④ → ① → ⑥ → ⑦ → ② = 묶음 깃발 다 켬 (★기대 바뀜 · 탑 261210)
test('O5 COMP_TAB_FAMILY — 구조(f1~f7 · 출고 = 머지한 묶음만 켬 · 선택자 표)', () => {
  assert.deepEqual(Object.keys(nPF.COMP_TAB_FAMILY), ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']);
  assert.deepEqual(Object.entries(nPF.COMP_TAB_FAMILY).filter(([, v]) => v).map(([k]) => k), SHIP_ON, '출고 = 머지한 묶음 깃발만 켬');
  assert.deepEqual(Object.keys(nPF.COMP_TAB_FAMILY_SEL), Object.keys(nPF.COMP_TAB_FAMILY));
  assert.equal(oPF.COMP_TAB_FAMILY, undefined, '옛엔 없다');
});
/* ★C8b(현빈 13544)가 옛(9cb66a7b9)과 S0 통합 사이에 «09 태그 묶음» 한 줄을 범위 목록에 더했다 — S0 깃발과 무관한 의도된 차이 · 그 한 줄만 예외 */
const C8B_ADDED = ['.label-group-block'];
const oldIn = (b) => oPF.compTabInScope(b) || C8B_ADDED.some((q) => b.matches(q));
/* 깃발 켠 사본 — 새 _panel-frame.js 의 COMP_TAB_FAMILY 한 줄만 바꿔 같은 폴더에 둔다(상대 import 그대로 쓰려고) */
const PFSRC = fs.readFileSync(path.join(NEW_DIR, 'js/props/_panel-frame.js'), 'utf8');
const FLAGLINE = /export const COMP_TAB_FAMILY = \{[^}]*\};/.exec(PFSRC)?.[0];
assert.ok(FLAGLINE, 'COMP_TAB_FAMILY 선언을 못 찾음');
const FAMS = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];
const ON = {};
for (const f of [...FAMS, 'all', 'none']) {   // none = 다 끈 사본(§4 ② · 출고가 깃발을 켜도 «다 끔» 판정을 잰다)
  const flags = FAMS.map((k) => `${k}: ${f === 'all' || f === k}`).join(', ');
  const file = `_panel-frame-on-${f}.js`;
  fs.writeFileSync(path.join(NEW_DIR, 'js/props', file), PFSRC.replace(FLAGLINE, `export const COMP_TAB_FAMILY = { ${flags} };`));
  ON[f] = await imp(NEW_DIR, file);
}
/* ★«다 끔» 시험 = 아래 ON 사본(none)을 쓰므로 사본 만든 «뒤»로 옮김(자리만 · 3456 머지) */
test('O5 compTabInScope — 다 끔 = 옛 판정(+C8b 태그 묶음 한 줄)과 블럭마다 같다 · page 인자도', () => {
  assert.deepEqual(nPF.COMP_TAB_SCOPE.map((r) => r[0]).filter((q) => !oPF.COMP_TAB_SCOPE.some((r) => r[0] === q)), C8B_ADDED, '옛 목록에 없던 줄 = 태그 묶음 한 줄뿐');
  assert.equal(oPF.COMP_TAB_SCOPE.filter((r) => !nPF.COMP_TAB_SCOPE.some((n) => n[0] === r[0])).length, 0, '옛 줄은 하나도 안 빠졌다');
  for (const { name, b } of BLOCKS) assert.equal(ON.none.compTabInScope(b), oldIn(b), name);   // ★기대 바뀜(§4 ②) — «다 끔» = 다 끈 사본(출고는 깃발 켬)
  for (const pg of [true, false]) assert.equal(ON.none.compTabInScope(null, pg), oPF.compTabInScope(null, pg));
});
for (const f of FAMS) {
  test(`O5 compTabInScope — ${f} 켬 = 그 가족 선택자만 새로 범위 안 · 나머지는 옛 그대로`, () => {
    const famSel = nPF.COMP_TAB_FAMILY_SEL[f];
    let gained = 0;
    for (const { name, b } of BLOCKS) {
      const inFam = famSel.some((q) => b.matches(q));
      const was = oldIn(b);
      assert.equal(ON[f].compTabInScope(b), was || inFam, `${f} ${name}`);
      if (inFam && !was) gained++;
    }
    if (f === 'f7') assert.equal(gained, 0, 'f7 = 표지만(새 그리드 호스트·칸은 이미 28 프레임 줄에 걸림)');
    else assert.ok(gained > 0, `양성대조 — ${f} 를 켜면 새로 들어오는 블럭이 있어야`);
  });
}
test('O5 compTabInScope — 다 켬 = 옛 ∪ 가족 · 선(line)은 f4 켜야 탭 줄', () => {
  const sels = Object.values(nPF.COMP_TAB_FAMILY_SEL).flat();
  for (const { name, b } of BLOCKS) assert.equal(ON.all.compTabInScope(b), oldIn(b) || sels.some((q) => b.matches(q)), name);
  const line = blk('shape-block', { 'data-shape-type': 'line' });
  assert.equal(ON.all.compTabInScope(line), true);
  assert.equal(ON.none.compTabInScope(line), false, '다 끔 선 = 탭 줄 0');   // ★기대 바뀜(§4 ③) — 출고 사본 대신 다 끈 사본
});

/* ───────── O6 section order grid ───────── */
test('O6 SECTION_ORDER_EXCEPT.grid — padding 이 layout 앞 · 새 키 = grid(+liner) · liner+std = text+std(11972/11977) · 다른 패널 순서 무변', () => {
  const added = Object.keys(nSpec.SECTION_ORDER_EXCEPT).filter((k) => !(k in oSpec.SECTION_ORDER_EXCEPT));
  assert.ok(added.includes('grid') && added.every((k) => ['grid', 'liner', 'padBeforeLayout'].includes(k)), `새 키 = grid(S0) (+ liner · padBeforeLayout 만) ${added}`);   // ★기대 바뀜(s0pos 0706da557 · 지디 (가) 261213 · 31·41·44·46 padding 을 layout 앞 = grid 와 같은 규칙 · 이름 붙인 키)
  if (added.includes('padBeforeLayout')) {   // 그 키 = grid 와 같은 차례(옛 그리드 무변 · 같은 규칙 가리킴)
    assert.deepEqual([...nSpec.sectionOrderFor('padBeforeLayout')], [...nSpec.sectionOrderFor('grid')], 'padBeforeLayout = grid 차례');
    assert.deepEqual([...nSpec.sectionOrderFor('padBeforeLayout+std')], [...nSpec.sectionOrderFor('grid+std')], 'padBeforeLayout+std = grid+std 차례');
  }   // ★기대 바뀜(현빈 11972/11977 · 8910 live 13 · 지디 정정 261209 · pos 5b8469271): stdKeep 걷음 — liner 항목이 걷혔든 남았든 «liner+std = text+std» 로 잼(옛 ['grid','liner'] 정확)
  /* ★현빈 11972/11977 · 8910 live 13 · 지디 정정 261209 — 라이너 표준 차례 = 글 표준 차례(… position › layout › size › padding › typography › fill › stroke › appearance …) · 옛 132 ② «stdKeep · layout 이 size 앞» 갈음 */
  const lnStd = [...nSpec.sectionOrderFor('liner+std')], txStd = [...nSpec.sectionOrderFor('text+std')];
  assert.deepEqual(lnStd, txStd, 'liner+std = text+std(현빈 11972/11977 · 지디 정정 261209)');   // ★현빈 11972/11977 · 8910 live 13
  assert.ok(lnStd.indexOf('typography') < lnStd.indexOf('fill'), `liner+std 에서 typography 가 fill 앞 ${lnStd}`);   // ★현빈 11972/11977 · 8910 live 13
  const g = nSpec.sectionOrderFor('grid');
  assert.equal(g.indexOf('padding'), g.indexOf('layout') - 1, `grid 순서 ${g}`);
  assert.deepEqual([...g].sort(), [...nSpec.SECTION_ORDER].sort(), '절 집합은 같다(순서만)');
  assert.notDeepEqual([...g], [...nSpec.SECTION_ORDER]);
  for (const p of [undefined, 'text', 'frame', 'section', 'itext', 'page', 'std', 'textstd', 'unknown']) assert.deepEqual([...nSpec.sectionOrderFor(p)], [...oSpec.sectionOrderFor(p)], String(p));
});

/* ───────── O7 362 모서리 아이콘 ───────── */
const AP = (corners) => nApp.appearanceSectionHTML({ prefix: 'zz', op: { value: 100 }, radius: { numberId: 'zz-r', value: 8, max: 100, corners }, std366: true });
test('O7 362 — 모서리 네 칸 = 라벨 글 0 · aria-label·title 유지 · 아이콘 돌림 없음/90/270/180', () => {
  const h = AP([1, 2, 3, 4]);
  const grp = h.slice(h.indexOf('class="ui-app-corners"'));
  for (const l of ['Top left', 'Top right', 'Bottom left', 'Bottom right']) {
    assert.ok(!grp.includes(`<span>${l}</span>`), `라벨 글 ${l} 가 남았다`);
    assert.ok(grp.includes(`aria-label="${l}"`), `aria-label ${l}`);
    assert.ok(grp.includes(`title="${l} · drag to change"`), `title ${l}`);   // ★기대 바뀜(승인 낱말 S1-add «X · drag to change» · P13 앱 c36ed65dc _appearance-section.js:27 · 지디 판 261213)
  }
  const rot = (t) => { const i = grp.indexOf(`id="zz-r-${t}-scrub"`); const s = grp.slice(i, grp.indexOf('</span>', i)); return /rotate\((\d+) 6 6\)/.exec(s)?.[1] ?? 'none'; };
  assert.deepEqual(['tl', 'tr', 'bl', 'br'].map(rot), ['none', '90', '270', '180']);
  assert.equal(grp.split('<svg').length - 1, 4, '네 칸 = 아이콘 4');
});
test('O7 362 — 한 값 칸 아이콘: 켬 = 네 모서리 아이콘 · 끔 = 모서리 하나', () => {
  const icon = (h) => { const i = h.indexOf('id="zz-r-scrub"'); return h.slice(i, h.indexOf('</span>', i)); };
  assert.notEqual(icon(AP([1, 2, 3, 4])), icon(AP(null)));
  assert.ok(icon(AP([1, 2, 3, 4])).includes('M7.5 1.5h2'), '켬 = 네 모서리 path');
  assert.ok(!icon(AP(null)).includes('M7.5 1.5h2'));
});
