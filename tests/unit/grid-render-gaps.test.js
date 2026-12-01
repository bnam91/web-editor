/* grid-render-gaps.test.js — 그리드 렌더러가 «조용히 삼키는» 자리들. (E-gridrender, 2026-09-23)
 * 실행: node --test tests/unit/grid-render-gaps.test.js
 * 기준선: 86dce84 · 나무: scratchpad/wt-e-gridrender
 *
 * ★★이 파일은 «고치지 않는다». 「지금 무엇이 빨강인가」를 먼저 세워 두는 그물이다.
 *   그래서 초록인 줄도 «일부러» 같이 넣었다 — 그게 대조다. 전부 빨갛기만 한 그물은
 *   고친 뒤에 「어디까지 안 건드렸나」를 못 말한다.
 *
 * ★재는 «양» — 「API 가 ok 를 줬다」가 아니라 «그려진 것»이다.
 *   이 파일은 renderGridBlock 이 내놓은 문자열 HTML 을 «줄 주소(data-r/data-c/data-line)»로
 *   잘라서 읽는다. 선례 = grid-applied-matches-screen.test.js(하네스를 그대로 베꼈다).
 *   ⛔새 하네스를 만들지 않았다 — loadGrid/makeFakeDom 은 그 파일과 «같은 표면»이다.
 *
 * ★명부로 잠근다, 수로 잠그지 않는다 — 아래 모든 명부는 «저장소에서» 떠 온다.
 *   STRUCT_KEYS  ← grid-block.js 의 `const structKeys = [...]`  (쓰기 경로 넷)
 *   CELL_FIELDS  ← grid-block.js 의 `GRID_CELL_FIELDS`
 *   VALIGN       ← grid-block.js 의 `_GRID_VALIGN`
 *   ALIGN_KEYS   ← js/props/_helpers.js 의 `ALIGN_ICONS['object-h']` (패널이 실제로 주는 값)
 *   POSITIVE_CONTROLS ← tests/unit/grid-*.test.* 의 「양성대조」 시험 이름 전부
 *
 * ── 축 여섯 ──────────────────────────────────────────────────────────────
 *   S  계측기 자가점검 — 내 자가 «같은 줄·앞 줄·다음 줄»에 안 속는가
 *   B  ① «새 동작»: 이미지 줄의 줄 단위 정렬        ★지금 빨강 (합성 교차 12칸 + 혼합 + 중첩)
 *   D  무변화 골든 — line.align «없는» 줄은 한 바이트도 안 바뀐다  ★지금 초록
 *   I  ④ 계측기 사각지대 — 고치고 나면 생길 «거짓 거절»을 미리 문다  ★I1 지금 빨강
 *   N  중첩 그리드(type:'duo') — 오늘 되는 것의 초록 잠금(요구 아님)
 *   G  ★남의 양성대조를 보호한다 + 245/245 등호 래칫
 *   X  ⛔범위 밖(테두리·잘못된 값 거절) — «요구 않음»(todo). 잰 값은 지우지 않고 남긴다.
 *
 * ★★이 그물이 세운 두 규율(2026-09-23 팀장 실측에서 온 것)
 *   ⑴ B축은 «저장본»으로 못 잰다. 현빈 계정 24 프로젝트에 그리드 9개·image 줄 «통틀어 1개»,
 *      그중 align 붙은 것 0 · widthPct<100 인 것 0 ⇒ 실저장본으로는 이 자리를 «한 번도»
 *      밟을 수 없다. ⛔「저장본이 다 초록」을 통과로 읽으면 «한 축의 0건 = 결함 0» 착각이다.
 *      ⇒ 그래서 B·D 는 전부 «내가 만든 합성 교차 픽스처»다.
 *   ⑵ 「무변화 0건」을 주장하는 줄 «앞»에 「내 자가 그 자리를 찾기는 하나」를 세운다(D0-a·D0-b).
 *      팀장의 1차 「0」이 «없어서 0» 이 아니라 «안 재서 0» 이었던 자리다.
 */
'use strict';
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const { readSrc } = require('./_srcread.js');          // ⛔CRLF — win-portability ①-3
const { stripComments } = require('./_strip-comments.js');   // ⛔주석 거르개는 «공용 부품»만 쓴다

const ROOT = path.join(__dirname, '..', '..');
const UNIT_DIR = __dirname;
const SELF = path.basename(__filename);
const SRC_PATH = path.join(ROOT, 'js', 'blocks', 'grid-block.js');
const RAW = readSrc(SRC_PATH);
const HELPERS = readSrc(path.join(ROOT, 'js', 'props', '_helpers.js'));

const IMG_URL = 'https://example.com/gaps-probe.png';

/* ══ 미니 DOM — grid-applied-matches-screen.test.js 와 «같은 표면» ══════════ */
function makeFakeDom() {
  const registry = new Map();
  function createElement(tag) {
    let _id = '', _classes = new Set();
    const el = {
      tagName: tag, dataset: {}, style: {}, innerHTML: '', children: [],   // G19 — 렌더러가 직계 자식(.grd-children 유무)을 읽는다 · 이 가짜는 자식을 안 붙이므로 늘 빈 목록
      get id() { return _id; },
      set id(v) { if (_id) registry.delete(_id); _id = v; if (v) registry.set(v, el); },
      get className() { return [..._classes].join(' '); },
      set className(v) { _classes = new Set(String(v).split(/\s+/).filter(Boolean)); },
      classList: {
        contains: (c) => _classes.has(c), add: (...cs) => cs.forEach(c => _classes.add(c)),
        remove: (...cs) => cs.forEach(c => _classes.delete(c)),
        replace: (a, b) => { if (!_classes.has(a)) return false; _classes.delete(a); _classes.add(b); return true; },
      },
      appendChild(child) { return child; }, scrollIntoView() {},
    };
    return el;
  }
  return { createElement, getElementById: (id) => registry.get(id) || null };
}

let _seq = 0;
async function loadGrid(src = RAW) {
  const STUB = 'const insertAfterSelected = () => {};\n'
    + 'const genId = (p) => `${p}_` + Math.random().toString(36).slice(2, 9);\n'
    + 'const bindBlock = () => {};\n';
  const before1 = src;
  src = src.replace(
    "import { insertAfterSelected, genId } from '../drag-utils.js';\nimport { bindBlock } from '../drag-drop.js';\n",
    STUB);
  assert.notEqual(src, before1, '★소스에서 drag-utils/drag-drop import 2줄을 못 찾았다 — 리팩터링됐나?');

  const tag = `${process.pid}-${++_seq}`;
  const gcrAlias = path.join(os.tmpdir(), `gcr-gaps-${tag}.mjs`);
  /* ★공용 sanitizer(수지⑦ 2026-10-08) — ★그리드가 ★세 번째 소비자가 되며 ★새 import 가 생겼다.
     ★위 gcr 별칭과 ★같은 스코프에 둔다 — ⛔안쪽 함수에 선언하면 ★바깥 `unlinkSync` 에서
       ★`ReferenceError` 가 난다(★2026-10-08 에 ★내가 ★그렇게 ★5파일을 깼다). */
  const srtAlias = path.join(os.tmpdir(), `srt-gaps-${tag}.mjs`);
  const before2 = src;
  src = src.replace("from '../grid-cell-resize.js'", 'from ' + JSON.stringify(pathToFileURL(gcrAlias).href));
  assert.notEqual(src, before2, '★grid-cell-resize.js import 를 못 찾았다 — 행높이 상한 SSOT 가 끊겼나?');
  const beforeSrt = src;
  src = src.replace("from '../util/sanitize-rich-text.js'", 'from ' + JSON.stringify(pathToFileURL(srtAlias).href));
  assert.notEqual(src, beforeSrt, '★sanitize-rich-text.js import 를 못 찾았다 — 부분 서식 공용 모듈이 끊겼나?');
  fs.copyFileSync(path.join(ROOT, 'js', 'util', 'sanitize-rich-text.js'), srtAlias);

  fs.copyFileSync(path.join(ROOT, 'js', 'grid-cell-resize.js'), gcrAlias);
  const alias = path.join(os.tmpdir(), `grid-gaps-${tag}.mjs`);
  fs.writeFileSync(alias, src);
  globalThis.document = makeFakeDom();
  globalThis.window = {};
  const mod = await import(pathToFileURL(alias).href);
  fs.unlinkSync(alias); fs.unlinkSync(gcrAlias); fs.unlinkSync(srtAlias);
  return mod;
}

let G;
before(async () => { G = await loadGrid(); });

/** 2열 1행. 칸(0,0)에 «글자 줄» 하나(CELL0), 칸(0,1)은 빈 칸. */
function fixture(mod = G) {
  const { block: b } = mod.makeGridBlock({ cols: [{ width: 1, lines: [] }, { width: 1, lines: [] }] });
  assert.ok(b && b.id, '★블록이 안 만들어졌다 — 아래 단언은 전부 «다른 이유»로 초록이 된다');
  mod.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lines: [{ type: 'body', text: 'CELL0' }] } });
  return b;
}

/* ══ 명부 — 전부 «저장소에서» 떠 온다. ⛔수를 박지 마라 ══════════════════ */

/** grid-patchcell-reject.test.js 의 declaredSet 와 «같은 수법»(Set 리터럴을 파싱). */
function declaredSet(src, name) {
  const m = src.match(new RegExp(`const ${name} = new Set\\(\\[([\\s\\S]*?)\\]\\)`));
  assert.ok(m, `★${name} 상수를 못 찾았다 — 이름이 바뀌었거나 사라졌다. 아래 명부 검사는 전부 무의미하다`);
  return [...new Set([...m[1].matchAll(/'([\w]+)'/g)].map(x => x[1]))];
}
const CELL_FIELDS = declaredSet(RAW, 'GRID_CELL_FIELDS');

/** `const _GRID_VALIGN = { top: 'flex-start', … }` → {키: CSS값} */
function valignMap(src) {
  const m = src.match(/const _GRID_VALIGN = \{([^}]*)\}/);
  assert.ok(m, '★_GRID_VALIGN 를 못 찾았다 — 세로정렬 명부의 출처가 사라졌다');
  const out = {};
  for (const mm of m[1].matchAll(/(\w+)\s*:\s*'([\w-]+)'/g)) out[mm[1]] = mm[2];
  return out;
}
const VALIGN = valignMap(RAW);
const VALIGN_KEYS = Object.keys(VALIGN);

/** `const structKeys = ['cols', 'patchCol', 'cells', 'patchCell']` — «쓰기 경로»의 명부. */
function structKeys(src) {
  const m = src.match(/const structKeys = \[([^\]]*)\]/);
  assert.ok(m, '★structKeys 를 못 찾았다 — 쓰기 경로 명부의 출처가 사라졌다');
  return [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]);
}
const STRUCT_KEYS = structKeys(RAW);

/** `ALIGN_ICONS['object-h']` 의 키 — 패널이 «실제로 주는» 정렬 값(js/props/_helpers.js SSOT). */
function iconFamilyKeys(src, family) {
  const at = src.indexOf(`'${family}': {`);
  assert.ok(at >= 0, `★ALIGN_ICONS['${family}'] 를 못 찾았다 — 정렬 명부의 출처가 사라졌다`);
  const start = src.indexOf('{', at);
  let depth = 0, end = -1;
  for (let i = start; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  assert.ok(end > start, `★ALIGN_ICONS['${family}'] 의 괄호를 못 닫았다 — 파싱이 깨졌다`);
  return [...new Set([...src.slice(start + 1, end).matchAll(/(?:^|\n)\s*'?([a-z-]+)'?\s*:/g)].map(m => m[1]))];
}
const ALIGN_KEYS = iconFamilyKeys(HELPERS, 'object-h');   // left|center|right
const VALIGN_ICON_KEYS = iconFamilyKeys(HELPERS, 'object-v');

/* ══ 화면을 «자르는» 자 — 단언의 반대쪽은 늘 여기서 온다 ══════════════════ */

/** 한 «줄»의 여는 태그. 주소(data-r/data-c/data-line)로 집는다 — DOM 순서 추측 안 한다. */
function lineTagAt(b, r, c, li) {
  const needle = ` data-r="${r}" data-c="${c}" data-line="${li}"`;
  const at = b.innerHTML.indexOf(needle);
  if (at < 0) return null;
  assert.equal(b.innerHTML.indexOf(needle, at + 1), -1,
    `★줄 주소 (${r},${c},${li}) 가 화면에 두 번 나온다 — 이 자가 «어느 쪽»을 잰 건지 알 수 없다`);
  const open = b.innerHTML.lastIndexOf('<', at);
  const close = b.innerHTML.indexOf('>', at);
  assert.ok(open >= 0 && close > open, `★줄 (${r},${c},${li}) 의 태그 경계를 못 찾았다`);
  return b.innerHTML.slice(open, close + 1);
}

/** 한 «칸»의 여는 태그(여기 background/padding/border-radius 가 실린다). */
function cellTagAt(b, r, c) {
  const re = new RegExp(`<div class="grd-cell[^"]*" data-r="${r}" data-c="${c}"[^>]*>`);
  const m = b.innerHTML.match(re);
  assert.ok(m, `★칸 (${r},${c}) 의 여는 태그를 못 찾았다 — 렌더 골격이 바뀌었나?`);
  return m[0];
}

/** 한 «칸»의 속(그 칸의 여는 태그부터 다음 칸 직전까지). */
function cellHtmlAt(b, r, c) {
  const tag = cellTagAt(b, r, c);
  const start = b.innerHTML.indexOf(tag);
  const nextCell = b.innerHTML.indexOf('<div class="grd-cell', start + tag.length);
  return b.innerHTML.slice(start, nextCell < 0 ? undefined : nextCell);
}

const imgTagsIn = (html) => html.match(/<img[^>]*>/g) || [];
const cssOf = (tag, prop) => {
  const m = tag && tag.match(new RegExp(`(?:^|[;"])${prop}:([^;"]*)`));
  return m ? m[1] : null;
};
const isCentered = (tag) => /margin-left:auto;margin-right:auto/.test(tag || '');
const isRightPushed = (tag) => /margin-left:auto(?!;margin-right)/.test(tag || '');

/* 쓰기 경로 넷 — 셀/열 수준 필드를 칸(0,0)에 «싣는» 네 가지 길. 전부 CELL0 줄을 살려 둔다. */
const SEED_LINE = () => [{ type: 'body', text: 'CELL0' }];
const WRITE_PATHS = [
  { key: 'patchCell', send: (m, b, f) => m.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, ...f } }) },
  { key: 'patchCol', send: (m, b, f) => m.updateGridBlock(b.id, { patchCol: { index: 0, ...f } }) },
  { key: 'cols', send: (m, b, f) => m.updateGridBlock(b.id, { cols: [{ width: 1, lines: SEED_LINE(), ...f }, { width: 1, lines: [] }] }) },
  { key: 'cells', send: (m, b, f) => m.updateGridBlock(b.id, { cells: [[{ lines: SEED_LINE(), ...f }, { lines: [] }]] }) },
];

/** 「거절했거나, 최소한 «안 됐다»고 일러 줬는가」. 둘 다 아니면 «조용히 삼킨» 것이다. */
function rejectedOrReported(res, field) {
  if (res.ok === false) return true;
  return Array.isArray(res.ignoredProps) && res.ignoredProps.some(p => p.split('.').pop() === field);
}

/* ═══════════════════════════════════════════════════════════════════════
   S — ★계측기 자가점검. 내 자가 «같은 줄·앞 줄·다음 줄»에 안 속는가
   ⛔이게 빨가면 아래 R/B/V/N 의 초록·빨강은 전부 «다른 이유»일 수 있다.
   ═══════════════════════════════════════════════════════════════════════ */

test('S1 ★자가점검 — 똑같이 생긴 세 줄에서 «가운데 줄»만 집는다', () => {
  const b = fixture();
  const r = G.updateGridBlock(b.id, {
    patchCell: {
      r: 0, c: 0, lines: [
        { type: 'body', text: 'SAME' },
        { type: 'body', text: 'SAME', fontSize: 41 },   // ★가운데 줄에만 탐침
        { type: 'body', text: 'SAME' },
      ],
    },
  });
  assert.equal(r.ok, true, `★자가점검 판이 안 깔린다: ${r.message}`);

  const t0 = lineTagAt(b, 0, 0, 0), t1 = lineTagAt(b, 0, 0, 1), t2 = lineTagAt(b, 0, 0, 2);
  assert.ok(t0 && t1 && t2, '★세 줄 중 못 집은 것이 있다');
  assert.equal(cssOf(t1, 'font-size'), '41px', '★탐침을 얹은 «가운데 줄»을 못 집었다');
  assert.notEqual(cssOf(t0, 'font-size'), '41px', '★«앞 줄»을 가운데 줄로 읽었다 — 이 자는 못 믿는다');
  assert.notEqual(cssOf(t2, 'font-size'), '41px', '★«다음 줄»을 가운데 줄로 읽었다 — 이 자는 못 믿는다');
  assert.notEqual(t0, t2, '★글자가 같은 첫 줄과 끝 줄이 «같은 것»으로 나온다 — 주소를 안 보고 있다');
});

test('S2 ★자가점검 — 이웃 «칸»이 새지 않는다', () => {
  const b = fixture();
  G.updateGridBlock(b.id, { patchCell: { r: 0, c: 1, lines: [{ type: 'body', text: 'NEIGHBOUR' }] } });
  const c0 = cellHtmlAt(b, 0, 0), c1 = cellHtmlAt(b, 0, 1);
  assert.match(c0, /CELL0/, '★칸(0,0) 을 잘랐는데 제 내용이 없다');
  assert.doesNotMatch(c0, /NEIGHBOUR/, '★칸(0,0) 에 이웃 칸 내용이 섞여 들어온다');
  assert.match(c1, /NEIGHBOUR/, '★칸(0,1) 을 잘랐는데 제 내용이 없다');
  assert.doesNotMatch(c1, /CELL0/, '★칸(0,1) 에 앞 칸 내용이 섞여 들어온다');
});

test('S3 ★자가점검 — 없는 줄을 물으면 «없다»가 나온다(이웃으로 안 떨어진다)', () => {
  const b = fixture();
  assert.equal(lineTagAt(b, 0, 0, 9), null, '★없는 줄 번호에 «무언가»를 돌려준다 — 부재 단언이 전부 거짓이 된다');
  assert.equal(lineTagAt(b, 0, 1, 0), null, '★빈 칸에 줄이 있다고 한다');
  assert.ok(lineTagAt(b, 0, 0, 0), '★있는 줄을 «없다»고 한다 — 이 자는 반대로도 틀린다');
});

test('S4 ★자가점검 — 명부가 «저장소에서» 떠졌고, 두 출처가 같은 말을 한다', () => {
  assert.ok(CELL_FIELDS.length > 0, '★GRID_CELL_FIELDS 명부가 비었다');
  assert.ok(VALIGN_KEYS.length > 0, '★_GRID_VALIGN 명부가 비었다');
  assert.ok(ALIGN_KEYS.length > 0, "★ALIGN_ICONS['object-h'] 명부가 비었다");
  assert.deepEqual(STRUCT_KEYS.slice().sort(), WRITE_PATHS.map(p => p.key).sort(),
    '★구현이 받는 «구조 쓰기 경로»와 이 파일이 재는 경로가 어긋났다.\n'
    + `  구현: ${STRUCT_KEYS.join(', ')}\n  이 파일: ${WRITE_PATHS.map(p => p.key).join(', ')}\n`
    + '  ⇒ 경로가 하나 늘었으면 그 길로도 같은 질문을 물어야 한다(안 그러면 그 길은 «안 잰 축»이다)');
  assert.deepEqual(VALIGN_KEYS.slice().sort(), VALIGN_ICON_KEYS.slice().sort(),
    "★렌더러의 _GRID_VALIGN 과 패널의 ALIGN_ICONS['object-v'] 가 어긋났다 — 어느 쪽이 참인지 모른다");
  // 아래 B·V 가 쓰는 탐침 이름이 «진짜 필드»가 아님을 확인한다(탐침이 오염되면 그 검사는 헛것이다)
  assert.ok(!CELL_FIELDS.includes('gdtProbeCellField'), '★탐침 이름이 실제 필드가 됐다 — 탐침을 바꿔라');
  assert.ok(!CELL_FIELDS.includes('border'),
    `★'border' 가 이미 칸 필드 명부에 있다 — B 축의 전제(«명부에 없다»)가 깨졌다. 지금 명부: ${CELL_FIELDS.join(', ')}`);
});

/* ═══════════════════════════════════════════════════════════════════════
   B — ① «새 동작»: 이미지 줄의 줄 단위 정렬
   글자 줄: `const align = line.align || colAlign || 'left'`  ⇒ 줄마다 된다
   이미지 줄: `colAlign` 만 본다                               ⇒ 한 칸에서 못 섞는다

   ⛔★이 축은 «저장본»으로 못 잰다 — 팀장 실측(2026-09-23, 현빈 계정 24 프로젝트 읽기만):
        그리드 블럭 9개 · image 줄 «통틀어 1개» · 그중 align 붙은 것 0 · widthPct<100 인 것 0
      ⇒ 「글자 왼쪽 ＋ 이미지 가운데」를 실저장본으로는 «한 번도» 밟을 수 없다.
      ⇒ ⛔「저장본이 다 초록이다」를 이 축의 통과로 읽지 마라 — 그건 «한 축의 0건을 결함 0으로»
        착각하는 그 자리다. 그래서 아래는 전부 «내가 만든 합성 픽스처»다:
          칸 정렬 3종(ALIGN_KEYS) × widthPct {50,100} × {그림 있음, 빈 슬롯} = 12 칸
   ★기대값을 «손으로» 적지 않는다 — 「줄 정렬 L 을 준 결과」는 「칸 정렬이 L 이었을 때의 결과」와
     «바이트 동일»이어야 한다. 그 오른쪽은 D축 골든이 잠가 둔, 이미 믿을 수 있는 산출이다.
     ⇒ CSS 문자열이 이 파일에 한 글자도 안 박힌다(늙지 않는다).
   ═══════════════════════════════════════════════════════════════════════ */

const IMG_LINE = (wp, kind) => (kind === 'img'
  ? { type: 'image', imgSrc: IMG_URL, widthPct: wp }
  : { type: 'image', widthPct: wp, height: 120 });

/** 칸 정렬 `ca` 인 칸에 줄 하나를 얹고, 그 줄의 여는 태그를 돌려준다(«그려진 것»). */
function renderOneLine(mod, ca, line) {
  const b = fixture(mod);
  const r = mod.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, align: ca, lines: [line] } });
  assert.equal(r.ok, true, `★판을 못 깔았다(칸 정렬 ${ca}): ${r.message}`);
  const tag = lineTagAt(b, 0, 0, 0);
  assert.ok(tag, `★줄이 아예 안 그려졌다(칸 정렬 ${ca})`);
  return tag;
}

const B_CASES = [];
for (const ca of ALIGN_KEYS) for (const wp of [50, 100]) for (const kind of ['img', 'empty']) B_CASES.push({ ca, wp, kind });

for (const { ca, wp, kind } of B_CASES) {
  test(`B[칸:${ca}|wp:${wp}|${kind}] ★줄 정렬이 칸 정렬을 «갈음»하는가`, () => {
    for (const L of ALIGN_KEYS) {
      const want = renderOneLine(G, L, IMG_LINE(wp, kind));                    // 칸 정렬이 L 이었다면
      const got = renderOneLine(G, ca, { ...IMG_LINE(wp, kind), align: L });   // 칸은 ca, 줄만 L
      assert.equal(got, want,
        `★칸 정렬 '${ca}' 안에서 이미지 줄에 align:'${L}' 을 줬는데 «칸 정렬이 ${L} 이었을 때»와 다르다.\n`
        + `  나온 것 : ${got}\n  나와야 할 것: ${want}\n`
        + '  ⇒ 이미지 분기가 line.align 을 안 읽고 colAlign 만 본다(글자 줄은 같은 칸에서 된다 — B-혼합 참조)');
    }
  });
}

test('B-혼합 ★「글자 왼쪽 ＋ 이미지 가운데」가 한 칸에서 되는가(이 카드의 머리)', () => {
  const b = fixture();
  const r = G.updateGridBlock(b.id, {
    patchCell: {
      r: 0, c: 0, align: 'left', lines: [
        { type: 'body', text: 'LEFTTEXT', align: 'left' },
        { type: 'image', imgSrc: IMG_URL, widthPct: 50, align: 'center' },
      ],
    },
  });
  assert.equal(r.ok, true, `★판을 못 깔았다: ${r.message}`);
  // ⑴ 같은 칸·같은 호출에서 글자 줄은 «줄 단위»가 된다 — 이 초록이 아래 빨강의 대조다.
  assert.equal(cssOf(lineTagAt(b, 0, 0, 0), 'text-align'), 'left', '★글자 줄의 줄 단위 정렬부터 안 된다 — 진단이 다르다');
  /* ⛔견줄 것은 «같은 주소»에서 떠야 한다 — 기준을 줄 0 에서 뜨면 data-line 이 달라서
     «정렬과 무관한 이유»로 빨개진다(첫 판에서 이 파일이 실제로 그렇게 틀렸다). */
  const ref = fixture();
  G.updateGridBlock(ref.id, {
    patchCell: {
      r: 0, c: 0, align: 'center', lines: [
        { type: 'body', text: 'LEFTTEXT', align: 'left' },
        { type: 'image', imgSrc: IMG_URL, widthPct: 50 },   // ★칸 정렬이 가운데였다면
      ],
    },
  });
  const img = lineTagAt(b, 0, 0, 1);
  assert.equal(img, lineTagAt(ref, 0, 0, 1),
    `★이미지 줄에 align:'center' 를 줬는데 가운데로 안 간다.\n  실제 산출: ${img}\n`
    + '  ⇒ 「글자 왼쪽 ＋ 이미지 가운데」가 한 칸에서 «불가능»하다');
});

test('B-대조(계측기) ★글자 줄은 «줄 단위»로 칸 정렬을 되돌린다', () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: { r: 0, c: 0, align: 'center', lines: [{ type: 'body', text: 'RIGHTY', align: 'right' }] },
  });
  assert.equal(cssOf(lineTagAt(b, 0, 0, 0), 'text-align'), 'right',
    '★글자 줄마저 줄 단위 정렬이 안 된다 — 그러면 B 의 빨강은 «이미지만의 문제»가 아니다');
});

test('B-중첩 ★중첩(type:\'duo\') 안의 이미지도 같은 자리다', () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: {
      r: 0, c: 0, lines: [{
        type: 'duo',
        cols: [{ width: 1, align: 'left', lines: [{ type: 'image', imgSrc: IMG_URL, widthPct: 50, align: 'center' }] }],
      }],
    },
  });
  /* ★2026-09-25 — 증인이 «<img> 태그»에서 «프레임 태그»로 옮겨갔다. 까닭: alignCss(가운데로
     미는 margin-inline)가 이제 프레임에 실린다. 안쪽 <img> 는 프레임을 100% 로 채우기만 하므로
     거기서 margin 을 찾으면 «영영 없다» — 그러면 이 검사는 언제나 빨강이 되어, 재던 양
     (「중첩 칸 안에서도 줄 단위 정렬이 사는가」)을 못 재게 된다.
     ⛔그림이 «그려지기는 하는가»는 그대로 <img> 로 센다 — 두 물음은 다른 양이다. */
  const cellHtml = cellHtmlAt(b, 0, 0);
  const imgs = imgTagsIn(cellHtml);
  assert.equal(imgs.length, 1, '★중첩 안 이미지가 안 그려졌다 — 이 줄은 다른 것을 재고 있다');
  /* ★2026-09-25 T-200 커밋 ① — 정규식을 «주소가 있어도 집게» 넓혔다.
     까닭: 중첩 안 이미지 프레임의 여는 태그가 `<div class=…` 에서
     `<div data-r=… data-c=… data-nroot=… data-npath=… class=…` 로 바뀌었다.
     ⛔이 한 글자를 안 고치면 이 자는 «언제나» 0 을 세고, 재던 양(중첩 칸 안 줄 단위 정렬)을
       못 재게 된다 — 빨강이라 눈엔 띄지만 「무엇이 깨졌나」를 틀리게 가리킨다.
     ★잃는 것: 「`<div` 바로 뒤에 class 가 온다」는 «자리 고정»을 이 자는 더는 안 잰다.
       그 몫은 D_GOLDEN 12줄이 «바깥 줄»에 대해 여전히 바이트로 진다. */
  const frames = cellHtml.match(/<div [^>]*?class="grd-img-frame[^>]*>/g) || [];
  assert.equal(frames.length, 1, '★중첩 안 이미지의 «프레임»이 안 그려졌다 — 정렬을 실을 데가 없다');
  assert.ok(isCentered(frames[0]), `★중첩 칸 안에서도 이미지 줄 정렬이 무시된다.\n  실제 산출: ${frames[0]}`);
});

/* ═══════════════════════════════════════════════════════════════════════
   D — «무변화» 골든. line.align 이 «없는» 이미지 줄의 산출은 한 바이트도 안 바뀐다.
   기준선 86dce84 에서 뜬 12 칸(칸 정렬 3 × wp{50,100} × {그림, 빈 슬롯}).

   ⛔★「무변화 0건」을 주장하는 줄 «앞»에 「내 자가 그 자리를 찾기는 하나」를 세운다.
     팀장 실측에서 1차 「0」이 «없어서 0» 이 아니라 «안 재서 0» 이었다(저장본의 그리드가
     `proj.json → pages[] → HTML 문자열 «안»의 이스케이프된 data-cols` 라 파일 전체 정규식엔
     한 개도 안 걸렸다). 자가 선다는 것부터 증명한 뒤에야 0 을 보고해야 한다.
       D0-a  내 자가 12 칸을 «실제로» 이미지 줄로 집는가 (셈이 0 이면 D1 은 헛것이다)
       D0-b  내 비교기가 «변화를 잡기는» 하는가 (한 칸을 일부러 흔들면 빨개지는가)
   ═══════════════════════════════════════════════════════════════════════ */

/** ★기준선 «재촬영» — 2026-09-25 `ed74f65` 위, 프레임(컨테이너)+콘텐츠(이미지) 구조 전환.
 *  ⛔여기 문자열을 «손으로» 고치지 마라 — 고칠 일이 생겼다면 그건 「line.align 없는 이미지 줄의
 *    산출이 바뀌었다」는 뜻이고, 그게 이 골든이 막는 것이다.
 *
 *  ★~~[재촬영 · 2026-09-25]~~ 옛 12줄(기준선 86dce84)은 «img 자신이 상자»이던 시절의 산출이다.
 *    지우지 않고 무엇이 바뀌었는지만 적는다 — 그 문장들은 그날까지 참이었다:
 *      옛: `<img data-… class="grd-img" src=… style="display:block;width:N%;height:auto;…">`
 *      새: `<div data-… class="grd-img-frame" style="width:N%;…">`
 *          ＋ 그 안에 `<img class="grd-img" … style="display:block;width:100%;height:auto;">`
 *    (빈 슬롯은 클래스 이름만 `grd-img` → `grd-img-frame` 으로 갔다. 나머지 바이트 동일.)
 *
 *  ⚠️★재촬영은 «증명»이 아니다 — 골든을 다시 뜨면 「안 바뀌었다」를 재던 자가 「내가 뜬 것과
 *    같다」만 재게 된다. 그래서 «같은 커밋»에 화면으로 재는 자를 따로 세웠다:
 *      tests/dom/grid-img-frame-noop.dom.spec.js — 옛 마크업과 새 마크업을 «같은 칸에 나란히»
 *      놓고 브라우저가 계산한 사각형과 «찍은 픽셀»을 견준다. 이 표가 못 하는 일을 그 자가 한다.
 *
 *  ★무엇을 «잃었나» — 이 12줄이 잠그던 「2026-09-25 이전 산출과의 바이트 동일」은 영영 끝났다.
 *    이 커밋 이후의 회귀만 잡는다. 구조를 되돌리려면 옛 12줄을 위 주석에서 되살려야 한다.
 *
 *  ★★두 번째 이동 — 「빈 셀」 (2026-09-25, 현빈). 여섯 `empty` 줄에서 `background:#e8e8e8;` 이
 *    빠졌다. `img` 여섯 줄은 «한 글자도» 안 건드렸다.
 *    ⛔이것은 골든을 «느슨하게 푼» 것이 아니라 «의도한 산출 변경»이다 — 그 구분이 이 표의 전부다.
 *      이 자가 지키던 것은 「안 준 줄의 산출이 «덩달아» 바뀌지 않는다」이고, 그 뜻은 그대로다.
 *    까닭 — 현빈 「빈 슬롯이 들어갈 수 있어야지 … 처음에 체크패턴으로 둘 수 있을 것 같은데」.
 *      회색 «단색»을 배너02 관용구(16px 체커)로 바꾸면서, 무늬를 «인라인에서 CSS 클래스»로 옮겼다
 *      (인라인이면 저장본·단독 HTML 배송본에 편집용 무늬가 그대로 실린다 — .tbl-img-cell 선례).
 *      ⇒ 그래서 산출에서 빠지는 것은 «무늬 한 선언»뿐이고, 상자(높이·모서리·폭)는 그대로다.
 *    ★새 값이 «어디 있나»와 «배송본에 안 실리나»는 여기가 아니라 다음 둘이 잰다:
 *      tests/unit/card-empty-export.test.mjs (값·자리·되돌아오는 문)
 *      tests/dom/grid-cell-empty-slot.dom.spec.js (화면에 그려지나 · 네 내보내기 경로)
 *
 *  ★★★세 번째 이동 — 「빈 슬롯 모서리 0」 (2026-10-07, ★현빈). 여섯 `empty` 줄에서
 *    모서리가 `border-radius:8px;` → `border-radius:0px;` 로 갔다.
 *    `img` 여섯 줄은 ★한 글자도 안 건드렸다(★D0-c 가 ★그것을 기계로 판정한다).
 *    ⛔이것도 골든을 «느슨하게 푼» 것이 아니라 ★«의도한 산출 변경»이다 — ★위 둘째 이동과 같은 꼴.
 *    ★까닭 — 폴백 수가 `js/blocks/grid-block.js` 의 `GRID_IMG_EMPTY_RADIUS` 한 자리에 살고,
 *      그 수가 ★8 → 0 으로 내려갔다(커밋 `e39c0de6`). ★패널 입력칸 placeholder 는 「0」이라
 *      적고 있었는데 캔버스는 8 로 그려서, 현빈이 「설정 안 했는데 왜 모서리가 있지?」를 물었다.
 *    ★★«기존 프로젝트도 바뀌나»를 ★물었고 ★현빈이 ★「기존것도 해」로 ★정했다(2026-10-07).
 *      ⇒ ★이미 저장된 빈 슬롯도 ★모난 꼴로 그려진다. ★그것이 ★주문이다.
 *      ⚠️저장본(.gdt) 바이트는 ★안 바뀐다 — `GRID_DEFAULTS` 에 radius 키가 ★없고 저장도 안 된다.
 *        바뀌는 것은 ★«렌더 폴백»이라 ★같은 저장본이 ★다르게 그려진다(그래서 이 골든이 울었다).
 *    ★이 자가 ★여전히 지키는 것은 그대로다 — 「★안 준 줄의 산출이 ★«덩달아» 바뀌지 않는다」.
 *      ⇒ ★이번에 바뀐 여섯은 ★«겨냥한» 것이고, ★안 겨냥한 여섯은 ★초록으로 남았다. */
const D_GOLDEN = {
  'left|50|img':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame" style="width:50%;">',
  'left|50|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:50%;height:120px;border-radius:0px;">',
  'left|100|img':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame" style="width:100%;">',
  'left|100|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:100%;height:120px;border-radius:0px;">',
  'center|50|img':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame" style="width:50%;margin-left:auto;margin-right:auto;">',
  'center|50|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:50%;height:120px;border-radius:0px;margin-left:auto;margin-right:auto;">',
  'center|100|img':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame" style="width:100%;">',
  'center|100|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:100%;height:120px;border-radius:0px;">',
  'right|50|img':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame" style="width:50%;margin-left:auto;">',
  'right|50|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:50%;height:120px;border-radius:0px;margin-left:auto;">',
  'right|100|img':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame" style="width:100%;">',
  'right|100|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:100%;height:120px;border-radius:0px;">',
};

/** ★★[재촬영 기록 · 2026-10-07] 옛 여섯 `empty` 줄 — ⛔지우지 않는다.
 *  ★이 파일의 관용구다: 「지우지 않고 ★무엇이 바뀌었는지만 적는다 — 그 문장들은 ★그날까지 참이었다」.
 *  ★그리고 ★기록으로만 두지 ★않는다 — 아래 D0-c 가 ★이 표와 새 표를 ★견주어
 *    「★지워진 칸 0 · ★바뀐 것은 ★모서리 한 토큰뿐」을 ★기계로 판정한다(⛔눈 diff 금지). */
const D_GOLDEN_PREV_EMPTY = {
  'left|50|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:50%;height:120px;border-radius:8px;">',
  'left|100|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:100%;height:120px;border-radius:8px;">',
  'center|50|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:50%;height:120px;border-radius:8px;margin-left:auto;margin-right:auto;">',
  'center|100|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:100%;height:120px;border-radius:8px;">',
  'right|50|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:50%;height:120px;border-radius:8px;margin-left:auto;">',
  'right|100|empty':
    '<div data-r="0" data-c="0" data-line="0" class="grd-img-frame grd-img-empty" style="width:100%;height:120px;border-radius:8px;">',
};

/* ★D0-c — ★«갱신 판정». ⛔재촬영을 ★눈으로 닫지 않는다.
 *  ★내 별건 명부: 「골든 바이트 비교는 ★변경 감지기지 결함 감지기가 아니다 ⇒ ★갱신 판정 =
 *    «지워진 줄 0 · added 전부 이번 id» ★단언, ⛔눈 diff 금지」. ★그 자를 ★여기 세운다.
 *  ★이번 id = ★모서리 폴백 `GRID_IMG_EMPTY_RADIUS` 8 → 0 (`e39c0de6` · 현빈 2026-10-07 「기존것도 해」).
 *  ⇒ ★판정 셋: ⑴ 칸이 ★하나도 안 사라졌다 ⑵ `img` 여섯은 ★한 글자도 안 바뀌었다
 *     ⑶ `empty` 여섯은 ★«모서리 토큰 하나»만 바뀌었다(그 토큰을 되돌리면 ★옛 표와 ★바이트 동일). */
test('D0-c ★갱신 판정 — 재촬영이 «모서리 한 토큰»만 바꿨다(지워진 칸 0 · img 줄 무접촉)', () => {
  /* ⑴ 사라진 칸 0 — ★수가 아니라 ★이름으로 */
  const gone = Object.keys(D_GOLDEN_PREV_EMPTY).filter(k => !(k in D_GOLDEN));
  assert.deepEqual(gone, [], '★옛 `empty` 칸이 새 표에서 사라졌다 — 재촬영이 아니라 «지운 것»이다');
  assert.equal(Object.keys(D_GOLDEN).length, 12, '★골든 칸 수가 12 가 아니다 — 교차 명부가 바뀌었다');

  /* ⑵ `img` 여섯 — ★이 변경의 범위 ★밖이다. ★행위로 센다(열거하지 않는다). */
  const imgKeys = Object.keys(D_GOLDEN).filter(k => k.endsWith('|img'));
  assert.equal(imgKeys.length, 6, `★img 칸이 6 이 아니다(${imgKeys.length}) — 명부가 바뀌었다`);
  assert.deepEqual(imgKeys.filter(k => /border-radius/.test(D_GOLDEN[k])), [],
    '★img 줄에 모서리 선언이 생겼다 — 이 변경은 «빈 슬롯»만 건드려야 한다');

  /* ⑶ `empty` 여섯 — ★모서리 토큰 하나를 ★되돌리면 ★옛 표와 ★바이트 동일해야 한다.
     ⛔이게 ★이 검사의 알맹이다: 「바뀐 것이 ★그 토큰뿐」을 ★한 줄도 안 빼고 센다. */
  const drift = [];
  for (const [k, was] of Object.entries(D_GOLDEN_PREV_EMPTY)) {
    const now = D_GOLDEN[k];
    if (now.replace('border-radius:0px;', 'border-radius:8px;') !== was) drift.push(`${k}\n    was: ${was}\n    now: ${now}`);
  }
  assert.deepEqual(drift, [],
    '★`empty` 줄이 «모서리 토큰» 말고도 바뀌었다 — 재촬영에 ★다른 변경이 섞였다.\n  ' + drift.join('\n  '));

  /* ⑷ ★전제 — 새 표가 ★실제로 0px 를 들고 있나(⛔8px 가 남아 있으면 이 검사는 ★항등식이 된다). */
  const stillEight = Object.keys(D_GOLDEN).filter(k => /border-radius:8px;/.test(D_GOLDEN[k]));
  assert.deepEqual(stillEight, [], '★새 표에 옛 모서리(8px)가 남았다 — 재촬영이 반쪽이다');
  const zero = Object.keys(D_GOLDEN).filter(k => /border-radius:0px;/.test(D_GOLDEN[k]));
  assert.equal(zero.length, 6, `★0px 를 든 칸이 6 이 아니다(${zero.length})`);
});

const dKey = ({ ca, wp, kind }) => `${ca}|${wp}|${kind}`;

test('D0-a ★양성대조(먼저) — 내 자가 12 칸을 «실제로» 이미지 줄로 집는가', () => {
  assert.equal(B_CASES.length, Object.keys(D_GOLDEN).length,
    '★골든 표와 교차 칸 수가 어긋났다 — 정렬 명부가 늘었으면 골든도 같이 떠야 한다');
  let found = 0;
  for (const cs of B_CASES) {
    const tag = renderOneLine(G, cs.ca, IMG_LINE(cs.wp, cs.kind));
    assert.match(tag, /class="grd-img/, `★${dKey(cs)} 가 «이미지 줄»로 안 나왔다 — 이 자는 다른 것을 재고 있다`);
    assert.ok(Object.prototype.hasOwnProperty.call(D_GOLDEN, dKey(cs)), `★골든에 ${dKey(cs)} 칸이 없다`);
    found++;
  }
  assert.ok(found > 0, '★한 칸도 못 집었다 — 아래 D1 의 「무변화 0건」은 «안 재서 0» 이다');
});

test('D0-b ★양성대조(먼저) — 내 비교기가 «변화»를 잡기는 하는가', () => {
  const cs = B_CASES.find(c => c.wp === 50 && c.kind === 'img' && c.ca === 'center');
  assert.ok(cs, '★탐침으로 쓸 칸을 못 찾았다');
  const shaken = renderOneLine(G, cs.ca, { ...IMG_LINE(cs.wp, cs.kind), widthPct: 60 });
  assert.notEqual(shaken, D_GOLDEN[dKey(cs)],
    '★일부러 흔든 칸이 골든과 «같다»고 나온다 — 이 비교기는 아무 변화도 못 잡는다(D1 은 언제나 초록)');
});

for (const cs of B_CASES) {
  test(`D[${dKey(cs)}] ★무변화 — line.align 없는 이미지 줄은 한 바이트도 안 바뀐다`, () => {
    assert.equal(renderOneLine(G, cs.ca, IMG_LINE(cs.wp, cs.kind)), D_GOLDEN[dKey(cs)],
      '★기존 저장본이 «로드만으로» 흔들린다 — 줄 정렬을 얹으면서 «안 준 줄»의 산출까지 바꿨다');
  });
}

/* ═══════════════════════════════════════════════════════════════════════
   I — ④ 계측기 사각지대. `_gridLineFieldIsRead` 는 정렬을 잴 때 «한 문맥»(colAlign:'left')만
   넣고 시험한다. ⇒ ① 을 고치고 나면 「칸이 가운데인데 이미지 줄만 왼쪽」이 «화면은 바뀌는데»
   거짓 거절(ok:false)된다. 그 자리를 «여기서» 문다.
   ⛔전역 탐침(_GRID_FIELD_PROBES)은 건드리지 마라 — 모든 필드 판정에 걸린다.
     오늘 이 레포에서 넓은 처방이 남의 양성대조 넷을 먹은 자리다(I3 가 그것을 잠근다).
   ═══════════════════════════════════════════════════════════════════════ */

test("I1 ★「칸은 가운데, 이미지 줄만 왼쪽」이 ok:true 여야 한다(거짓 거절 금지)", () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: { r: 0, c: 0, align: 'center', lines: [{ type: 'image', imgSrc: IMG_URL, widthPct: 50 }] },
  });
  const r = G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lineIndex: 0, align: 'left' } });
  assert.equal(r.ok, true,
    `★화면이 «실제로 바뀌는» 요청을 거절했다: ${r.message}\n`
    + '  ⇒ 판정기가 colAlign:\'left\' 한 문맥만 넣고 재서, 칸이 가운데일 때의 차이를 못 본다.\n'
    + '  ⛔고칠 곳은 «정렬을 재는 문맥»이지 전역 탐침(_GRID_FIELD_PROBES)이 아니다(I3 참조)');
  assert.ok(!isCentered(lineTagAt(b, 0, 0, 0)),
    '★ok 를 줬는데 화면은 여전히 가운데다 — 통과가 곧 반영은 아니다');
});

test('I2 ★짝 — «진짜» 안 읽는 필드는 이미지 줄에서 여전히 거절돼야 한다', () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: { r: 0, c: 0, lines: [{ type: 'image', imgSrc: IMG_URL, widthPct: 50 }] },
  });
  const r = G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lineIndex: 0, fontSize: 40 } });
  assert.equal(r.ok, false,
    '★이미지 줄에 fontSize 를 줬는데 통과했다 — I1 을 열어 주면서 관문을 «통째로» 연 것이다');
  assert.match(r.message, /type:'image'/, '★«왜» 안 되는지(줄 종류)를 안 말한다');
});

/** ⛔전역 탐침은 «명부»로 잠근다 — 여기 손대면 모든 필드 판정이 같이 흔들린다. */
function fieldProbes(src) {
  const m = src.match(/const _GRID_FIELD_PROBES = \[([^\]]*)\]/);
  assert.ok(m, '★_GRID_FIELD_PROBES 를 못 찾았다 — 이 잠금은 아무것도 안 지킨다');
  return m[1].split(',').map(s => s.trim()).filter(Boolean);
}

test('I3 ★전역 탐침(_GRID_FIELD_PROBES)이 그대로인가 — 넓은 처방 금지', () => {
  /* ⚠️첫 탐침은 «보이는 대로»가 아니다 — 기준선 86dce84 의 소스에 U+0001 두 개가 박혀 있다
     (js/blocks/grid-block.js:280, 이 파일 전체에서 «유일한» 제어문자 둘). 탐침값은 「아무 값이나」면
     되는 자리라 동작엔 해가 없지만, 눈에 안 보이는 글자가 제품 소스에 있다는 사실은 적어 둔다.
     ⛔그래서 여기서 '\u0001' 을 «지우지» 마라 — 지우면 이 잠금이 아니라 제품 소스를 고치는 일이다. */
  assert.deepEqual(fieldProbes(RAW), ["'\u0001gdt\u0001'", "'gdt-probe'", '41.5', '3', 'true', 'false', 'null'],
    '★전역 탐침이 바뀌었다. 이것은 «모든» 필드 판정에 걸린다 — I1 하나를 열려고 여기를 건드리면\n'
    + '  남의 양성대조가 조용히 죽는다(오늘 이 레포에서 실제로 넷이 죽었다).\n'
    + '  ⇒ 고칠 곳은 «정렬을 재는 문맥»이다. 여기가 아니다.');
});

/* ══ ⛔범위 밖(2026-09-23 팀장 확정) — «요구하지 않는다», 다만 «잰 값»은 남긴다 ══════
   · 테두리  — 스펙만 확정(borderWidth 숫자 px ＋ borderColor). 판정은 그 카드가 한다.
   · 잘못된 «값» 거절 — 따로 설 카드.
   · 중첩 그리드 — 다른 워커가 «앱에서» 재는 중.
   ⇒ 아래 X* 줄 중 «지금 빨강»인 것은 todo 로 단다: 실패로 세지 않되 화면에서 안 사라진다
     (결함만 올리고 장부가 안 닫히는 것을 막는 이 레포 규약 — 조용히 빼지 않는다).
   ⇒ «지금 초록»인 X* 줄은 그대로 둔다 — 새 동작을 요구하는 게 아니라 오늘 되는 것을 잠그는 자물쇠다.
   ⇒ N* (중첩)도 같은 까닭으로 초록 잠금만 남긴다. */
const OUT_OF_SCOPE = { todo: '범위 밖 — 따로 설 카드가 판정한다(측정값은 남겨 둔다)' };

/* ★★2026-09-24 — «따로 설 카드»가 섰다. T-170·175·176·180 (단위 U-33, 브랜치 fix/0924-u-gate).
 *   ⇒ 아래 셋은 더 이상 todo 가 «아니다» — 요구다. 셋 다 고치기 «전»에 빨갰다는 기록:
 *       기준 7780267 · `npm test` · todo 14 중 «열» 개가 이 셋이었다
 *       (X테두리명부-patchCol·cols 2 · X값-넷 4 · X정렬값-넷 4).
 *   ~~[2026-09-24 갱신] 「남은 넷(X테두리-* ㈎)은 그대로 todo 다 — T-172 의 몫이다」~~
 *   ★그 T-172 가 2026-09-24 에 섰다(브랜치 fix/0924-u-border). ⇒ 남은 넷도 이제 todo 가 «아니다» —
 *     다만 «요구하는 방향이 뒤집혔다»: 칸 축 축약 `border` 는 «안 만들기로 정했고», 테두리는
 *     «블록 축»(dataset.cellBorderWidth/Color/Style)에 났다. 아래 B 절 머리에 까닭을 적었다.
 *   ⇒ 이 파일의 todo 는 «0» 이 된다. 「범위 밖」으로 남은 X* 는 하나도 없다.
 *   ★갈린 잣대: 이 판은 「모르는 것을 «막거나 말한다»」이고, T-172 는 「새 것을 «그린다»」다. */

/* ═══════════════════════════════════════════════════════════════════════
   B — ② 칸 `border`
   ㈎ 테두리를 주면 실제로 «그려지나»
   ㈏ 모르는 «칸» 필드를 «거절하나» — 줄 필드는 이미 제대로 거절한다(B4 가 그 대조)
   ★쓰기 경로 넷을 «전부» 묻는다. 한 길만 재면 나머지 셋에서 속는다.
   ═══════════════════════════════════════════════════════════════════════ */

/* ★★2026-09-24 — T-172 가 이 넷에 «답했다». 더 이상 todo 가 아니다.
 *   ⛔「아직 안 정했다」와 「안 잡기로 정했다」는 빈칸의 뜻이 다르다. 여기 있던 todo 는 앞엣것이었고
 *     T-172 가 뒤엣것으로 바꿨다. ⇒ 지우지 «않고» 방향을 뒤집어 «요구»로 세운다.
 *     (조용히 빼면 다음 사람이 「아무도 안 물었다」로 읽는다 — 이 파일 머리의 같은 규약.)
 *
 *   ★T-172 가 정한 것 둘 —
 *     ⑴ 칸 필드 `border`(축약 문자열)는 «만들지 않는다». 까닭 둘:
 *        ⓐ 칸 축에 두면 이 레포의 세 검사가 «동시에 참일 수 없다» — grid-cell-panel-handles E4
 *          (명부의 «모든» 칸 필드에 패널 손잡이가 있어야 한다) · grid-patchcell-reject P7
 *          (명부 == 렌더러가 pick 하는 것) · grid-row0-lines-invariant I5(명부 선언 리터럴 닻).
 *          그게 T-172 카드가 「삼각 모순」이라 적고 멈춰 섰던 자리다.
 *        ⓑ 축약 문자열은 «구분 부호 탈출»과 「파선·점선을 조용히 실선으로 떨구는 새 거짓 성공」
 *          둘을 떠안는다(카드가 그 둘의 값을 못박았다).
 *     ⑵ 테두리는 «블록 축»에 있다 — dataset.cellBorderWidth / cellBorderColor / cellBorderStyle.
 *        그리고 «실제로 그려진다»(아래 X테두리-블록축이 그것을 여기서 잰다).
 *   ⇒ ⑴만 두면 이 파일이 「테두리가 없다」고 읽힌다. ⑵를 «같은 자리»에 둬서 장부를 닫는다.
 *   ⚠️「칸마다 다른 테두리」는 «못 하는 것»이 아니라 «안 잡기로 정한 것»이다. 되살리려면
 *     위 ⓐ 의 세 검사를 같이 열어야 한다 — 그건 이 줄이 아니라 새 카드가 할 일이다. */
for (const p of WRITE_PATHS) {
  test(`X테두리-${p.key} ★㈎ 칸 «축약» 테두리는 안 만들기로 정했다 — 조용히 삼키지 않는다`, () => {
    const b = fixture();
    const res = p.send(G, b, { border: '2px solid #ff0000' });
    assert.ok(rejectedOrReported(res, 'border'),
      `★'${p.key}' 가 칸 축약 테두리를 «조용히» 받았다 — ok:${res.ok}, ignoredProps:${JSON.stringify(res.ignoredProps)}.\n`
      + '  ⇒ 부르는 쪽은 됐다고 믿는데 화면은 그대로다. 안 만들기로 «정한» 것이면 그렇게 «말해야» 한다.');
    const tag = cellTagAt(b, 0, 0);
    assert.doesNotMatch(tag, /border:/,
      `★'${p.key}': 칸에 «축약» border 선언이 실렸다 — 구분 부호 탈출이 열린다.\n  칸 태그: ${tag}`);
    assert.doesNotMatch(b.innerHTML, /#ff0000/,
      `★'${p.key}': 거절해 놓고 그 값이 화면 어딘가에 남았다 — 진단이 반대다`);
  });
}

test('X테두리-블록축 ★㈎-2 그럼 테두리는 «어디에» 있나 — 블록 축 세 키를 주면 네 칸에 그려진다', () => {
  const b = fixture();
  /* ★간격을 양축 다 벌린 판에서 잰다 — 간격 0 이면 «겹침 규칙»이 안쪽 변을 일부러 죽인다
     (그건 T-172 의 설계이지 결함이 아니다. 그 축은 grid-cell-border.test.js B5 가 따로 잰다). */
  assert.equal(G.updateGridBlock(b.id, { rowGap: 10, colGap: 10 }).ok, true, '★판을 못 깔았다');
  const res = G.updateGridBlock(b.id, {
    cellBorderWidth: 2, cellBorderColor: '#ff0000', cellBorderStyle: 'dashed',
  });
  assert.equal(res.ok, true, `★블록 축 세 키를 거절했다 — ${res.code}: ${res.message}`);
  const tag = cellTagAt(b, 0, 0);
  for (const side of ['border-top', 'border-right', 'border-bottom', 'border-left']) {
    assert.ok(tag.includes(`${side}:2px dashed #ff0000`),
      `★칸 (0,0) 의 ${side} 에 선이 없다 — 「테두리가 없다」가 아직 참이라는 뜻이다.\n  칸 태그: ${tag}`);
  }
  /* ⛔축약 한 칸으로는 «절대» 안 찍힌다 — 위 ㈎ 가 막은 그 모양이 뒷문으로 돌아오지 않았나. */
  assert.doesNotMatch(tag, /border:/, `★블록 축이 결국 «축약» 선언을 찍는다 — ㈎ 의 뜻이 사라진다.\n  칸 태그: ${tag}`);
});

for (const p of WRITE_PATHS) {
  test(`X테두리명부-${p.key} ★㈏ 모르는 «칸» 필드를 거절하거나, 최소한 «안 됐다»고 하는가`,
    () => {
    const b = fixture();
    const res = p.send(G, b, { gdtProbeCellField: 'gdt-probe-value' });
    assert.ok(rejectedOrReported(res, 'gdtProbeCellField'),
      `★'${p.key}' 는 모르는 칸 필드를 «조용히» 받았다 — ok:${res.ok}, ignoredProps:${JSON.stringify(res.ignoredProps)}.\n`
      + '  ⇒ 부르는 쪽은 됐다고 믿고 넘어가는데 화면은 그대로다(2026-09-09 에 막은 거짓 성공과 같은 모양)');
    assert.doesNotMatch(JSON.stringify(res.applied || {}), /gdt-probe-value/,
      `★'${p.key}' 가 «안 그려진 값»을 applied 에 담아 돌려줬다 — 답 안에서 자기모순이다`);
    assert.doesNotMatch(b.innerHTML, /gdt-probe-value/, '★모르는 필드가 화면에 나왔다 — 진단이 반대다');
  });
}

test('X테두리-대조 ★ — 명부에 «있는» 칸 필드는 넷 다 통과하고 실제로 그려진다', () => {
  for (const p of WRITE_PATHS) {
    const b = fixture();
    const res = p.send(G, b, { bg: '#123456', padding: 12, radius: 8 });
    assert.equal(res.ok, true, `★'${p.key}' 가 멀쩡한 칸 필드를 막았다: ${res.message}`);
    const tag = cellTagAt(b, 0, 0);
    assert.match(tag, /background:#123456/, `★'${p.key}': bg 가 안 그려진다 — 이 경로는 원래 안 닿는 길인가?`);
    assert.match(tag, /padding:12px/, `★'${p.key}': padding 이 안 그려진다`);
    assert.match(tag, /border-radius:8px/, `★'${p.key}': radius 가 안 그려진다`);
  }
});

test('X줄축-대조 ★ — «줄» 축은 이미 제대로 거절한다(칸 축에 세울 꼴이 이것이다)', () => {
  const b = fixture();
  const a = G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lineIndex: 0, padding: 8 } });
  assert.equal(a.ok, false, '★칸 필드를 «줄»에 줬는데 통과했다 — 이 대조 자체가 성립 안 한다');
  assert.match(a.message, /CELL field, not a line field/, '★«어느 축의 필드인지»를 안 말한다');
  assert.match(a.message, /drop lineIndex/, '★«무엇을 하라»까지 안 말한다');

  const c = G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, fontSize: 30 } });
  assert.equal(c.ok, false, '★줄 필드를 «칸»에 줬는데 통과했다');
  assert.match(c.message, /lineIndex/, '★반대 방향에서 «어디로 보내라»를 안 말한다');
});

/* ═══════════════════════════════════════════════════════════════════════
   V — ③ 잘못된 «값»도 조용히 삼킨다
   이름은 명부에 있다. 값이 명부 밖이다. 블록 축(valign)은 값을 검사하는데,
   칸 축은 안 한다 — 같은 이름, 다른 규칙.
   ═══════════════════════════════════════════════════════════════════════ */

for (const p of WRITE_PATHS) {
  test(`X값-${p.key} ★칸 세로정렬에 명부 밖 값('center')을 주면 «조용히» 위로 떨어진다`, () => {
    assert.ok(!VALIGN_KEYS.includes('center'),
      `★'center' 가 세로정렬 명부에 들어왔다 — 이 검사의 전제가 바뀌었다(지금 명부: ${VALIGN_KEYS.join('|')})`);
    const b = fixture();
    const res = p.send(G, b, { valign: 'center' });
    const now = cssOf(cellTagAt(b, 0, 0), 'justify-content');

    assert.ok(rejectedOrReported(res, 'valign'),
      `★'${p.key}' 가 명부 밖 값을 «조용히» 받았다 — ok:${res.ok}, ignoredProps:${JSON.stringify(res.ignoredProps)}.\n`
      + `  화면은 justify-content:${now}(= '${VALIGN_KEYS.find(k => VALIGN[k] === now)}') 로 떨어졌다.\n`
      + `  ⇒ 세로정렬 명부는 ${VALIGN_KEYS.join('|')} 다. 블록 축은 이 값을 «거절한다»(V3) — 칸 축만 안 한다`);
    assert.doesNotMatch(JSON.stringify(res.applied || {}), /"valign":"center"/,
      `★'${p.key}' 가 «안 먹은 값»을 applied 에 그대로 담아 돌려줬다`);
  });
}

test('X값-음성대조 ★ — 명부 «안»의 세로정렬 값은 넷 다 통과하고 실제로 그려진다', () => {
  for (const key of VALIGN_KEYS) {
    for (const p of WRITE_PATHS) {
      const b = fixture();
      const res = p.send(G, b, { valign: key });
      assert.equal(res.ok, true, `★'${p.key}' 가 멀쩡한 valign:'${key}' 를 막았다: ${res.message}`);
      assert.equal(cssOf(cellTagAt(b, 0, 0), 'justify-content'), VALIGN[key],
        `★'${p.key}' 로 valign:'${key}' 를 줬는데 화면이 '${VALIGN[key]}' 가 아니다 — 통과가 곧 반영은 아니다`);
    }
  }
});

test('X값-블록축대조 ★ — «블록» 축의 같은 이름은 값을 제대로 거절한다', () => {
  const b = fixture();
  const bad = G.updateGridBlock(b.id, { valign: 'center' });
  assert.equal(bad.ok, false, '★블록 축마저 값을 안 본다 — 그러면 V1 의 빨강은 «칸만의 문제»가 아니다');
  assert.match(bad.message, new RegExp(VALIGN_KEYS.join('\\|')), '★거절하면서 «무엇이 되는지»를 안 말한다');
  for (const key of VALIGN_KEYS) {
    const ok = G.updateGridBlock(b.id, { valign: key });
    assert.equal(ok.ok, true, `★블록 축이 멀쩡한 '${key}' 도 막는다: ${ok.message}`);
  }
});

for (const p of WRITE_PATHS) {
  test(`X정렬값-${p.key} ★칸 가로정렬에 명부 밖 값('centre')을 주면 그대로 CSS 로 새 나간다`, () => {
    assert.ok(!ALIGN_KEYS.includes('centre'),
      `★'centre' 가 가로정렬 명부에 들어왔다 — 전제가 바뀌었다(지금 명부: ${ALIGN_KEYS.join('|')})`);
    const b = fixture();
    const res = p.send(G, b, { align: 'centre' });
    const drawn = cssOf(lineTagAt(b, 0, 0, 0), 'text-align');

    assert.ok(rejectedOrReported(res, 'align'),
      `★'${p.key}' 가 명부 밖 정렬값을 «조용히» 받았다 — ok:${res.ok}, ignoredProps:${JSON.stringify(res.ignoredProps)}`);
    assert.ok(ALIGN_KEYS.includes(drawn),
      `★명부 밖 값이 화면 CSS 로 그대로 나갔다: text-align:${drawn}\n`
      + `  ⇒ 브라우저가 «무시»해서 아무 일도 안 일어난다 — 오타 하나가 ok:true 로 돌아오고 화면은 그대로다.\n`
      + `  명부: ${ALIGN_KEYS.join('|')}`);
  });
}

test('X정렬값-음성대조 ★ — 명부 «안»의 가로정렬 값은 넷 다 통과하고 실제로 그려진다', () => {
  for (const key of ALIGN_KEYS) {
    for (const p of WRITE_PATHS) {
      const b = fixture();
      const res = p.send(G, b, { align: key });
      assert.equal(res.ok, true, `★'${p.key}' 가 멀쩡한 align:'${key}' 를 막았다: ${res.message}`);
      assert.equal(cssOf(lineTagAt(b, 0, 0, 0), 'text-align'), key,
        `★'${p.key}' 로 align:'${key}' 를 줬는데 화면이 그 값이 아니다`);
    }
  }
});

/* ═══════════════════════════════════════════════════════════════════════
   N — ④ 중첩 그리드(type:'duo'). 렌더 분기는 있는데 «진짜 그려지는지» 미확인이었다.
   ★결과가 초록이면 초록이라고 적는다 — 그것도 값진 값이다.
   ═══════════════════════════════════════════════════════════════════════ */

/** 중첩 상한/깊이 가드도 «소스에서» 떠 온다. ⛔3·2 를 손으로 박지 마라. */
function nestedCaps(src) {
  /* ★2026-09-24 — 두 한계가 리터럴에서 «이름 있는 상수»로 옮겨졌다(입구가 「잘린다」를 말하려면
     렌더러와 같은 값을 봐야 한다). ⇒ 리터럴이면 그대로 읽고, 이름이면 그 선언을 찾아 읽는다.
     ⛔「이름이 있으니 안 잰다」로 물러서지 않는다 — 값이 바뀌면 여전히 이 도출이 따라와야 한다. */
  const resolve = (tok, what) => {
    if (/^\d+$/.test(tok)) return Number(tok);
    const m = src.match(new RegExp(`const ${tok} = (\\d+);`));
    assert.ok(m, `★${what} 가 '${tok}' 라는 이름을 쓰는데 그 선언을 못 찾았다 — 도출이 끊겼다`);
    return Number(m[1]);
  };
  const cap = src.match(/line\.cols\.slice\(0,\s*([A-Za-z_$][\w$]*|\d+)\)/);
  const depth = src.match(/if \(depth >= ([A-Za-z_$][\w$]*|\d+)\) return '';/);
  assert.ok(cap, '★중첩 열 상한(line.cols.slice)을 못 찾았다');
  assert.ok(depth, '★중첩 깊이 가드(depth >= N)를 못 찾았다');
  return { colCap: resolve(cap[1], '중첩 열 상한'), depthCap: resolve(depth[1], '중첩 깊이 가드') };
}
const NEST = nestedCaps(RAW);

test('N1 ★중첩이 «실제로» 그려진다 — 블록 경로로 끝까지', () => {
  const b = fixture();
  const res = G.updateGridBlock(b.id, {
    patchCell: {
      r: 0, c: 0, lines: [{
        type: 'duo', gap: 12,
        cols: [{ width: 1, lines: [{ type: 'body', text: 'NEST-A' }] },
               { width: 3, lines: [{ type: 'body', text: 'NEST-B' }] }],
      }],
    },
  });
  assert.equal(res.ok, true, `★중첩을 거절했다: ${res.message}`);
  assert.equal(res.ignoredProps, undefined, `★멀쩡한 중첩을 「안 됐다」고 돌려줬다: ${res.hint}`);

  const cell = cellHtmlAt(b, 0, 0);
  assert.match(cell, /class="grd-nested"/, '★중첩 셸이 안 그려졌다');
  assert.match(cell, /NEST-A/, '★중첩 1열의 글자가 화면에 없다');
  assert.match(cell, /NEST-B/, '★중첩 2열의 글자가 화면에 없다');
  assert.match(cell, /gap:12px/, '★중첩 gap 이 안 먹었다');
  assert.deepEqual((cell.match(/flex:(\d+)/g) || []), ['flex:1', 'flex:3'], '★중첩 열 가중치가 안 실렸다');
  assert.equal((cell.match(/class="grd-nested-col"/g) || []).length, 2, '★중첩 열 개수가 안 맞는다');
});

test('N2 ★중첩은 저장을 건너서도 살아남는다(dataset 왕복)', () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: { r: 0, c: 0, lines: [{ type: 'duo', cols: [{ width: 1, lines: [{ type: 'body', text: 'ROUNDTRIP' }] }] }] },
  });
  const drawn = b.innerHTML;
  const model = G.getGridModel(b);
  assert.equal(model.cells[0][0].lines[0].type, 'duo', '★모델에서 중첩이 사라졌다');
  G.renderGridBlock(b);   // dataset 에서 «다시» 그린다 — 저장본 로드와 같은 길
  assert.equal(b.innerHTML, drawn, '★다시 그렸더니 화면이 달라졌다 — 중첩이 왕복을 못 견딘다');
  assert.match(b.innerHTML, /ROUNDTRIP/, '★다시 그렸더니 중첩 내용이 사라졌다');
});

test(`N3 ★깊이 가드 — ${NEST.depthCap}단까지 그리고 그 아래는 안 그린다(양쪽 다)`, () => {
  const deep = (n, leaf) => (n === 0 ? { type: 'body', text: leaf }
    : { type: 'duo', cols: [{ width: 1, lines: [deep(n - 1, leaf)] }] });

  const b1 = fixture();
  G.updateGridBlock(b1.id, { patchCell: { r: 0, c: 0, lines: [deep(NEST.depthCap, 'INSIDE')] } });
  assert.match(cellHtmlAt(b1, 0, 0), /INSIDE/,
    `★${NEST.depthCap}단 중첩이 «안» 그려진다 — 가드가 한 단 일찍 자른다`);

  const b2 = fixture();
  G.updateGridBlock(b2.id, { patchCell: { r: 0, c: 0, lines: [deep(NEST.depthCap + 1, 'TOODEEP')] } });
  assert.doesNotMatch(cellHtmlAt(b2, 0, 0), /TOODEEP/,
    `★${NEST.depthCap + 1}단이 그려진다 — 무한 중첩 가드가 안 문다`);
});

test(`N4 ★중첩 열 상한 ${NEST.colCap} — 넘는 열은 버린다(그 안쪽은 전부 살린다)`, () => {
  const b = fixture();
  const cols = Array.from({ length: NEST.colCap + 1 }, (_, i) => ({ width: 1, lines: [{ type: 'body', text: `NC${i}` }] }));
  G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lines: [{ type: 'duo', cols }] } });
  const cell = cellHtmlAt(b, 0, 0);
  for (let i = 0; i < NEST.colCap; i++) assert.match(cell, new RegExp(`NC${i}`), `★상한 안쪽 열 NC${i} 이 안 그려졌다`);
  assert.doesNotMatch(cell, new RegExp(`NC${NEST.colCap}`), `★상한(${NEST.colCap})을 넘는 열이 그려졌다`);
});

test('N5 ★중첩 열마다 정렬·세로정렬이 따로 먹는다', () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: {
      r: 0, c: 0, align: 'left', lines: [{
        type: 'duo', valign: 'bottom',
        cols: [{ width: 1, align: 'right', lines: [{ type: 'body', text: 'NR' }] },
               { width: 1, lines: [{ type: 'body', text: 'NL' }] }],
      }],
    },
  });
  const cell = cellHtmlAt(b, 0, 0);
  const aligns = (cell.match(/text-align:[a-z]+/g) || []);
  assert.deepEqual(aligns, ['text-align:right', 'text-align:left'],
    '★중첩 열별 정렬이 안 갈린다(1열은 제 값, 2열은 바깥 칸 값이어야 한다)');
  assert.ok(cell.includes(`justify-content:${VALIGN.bottom}`), '★중첩 세로정렬(bottom)이 안 먹었다');
});

test('N6 ★빈 중첩은 «아무것도» 안 그린다(빈 껍데기를 남기지 않는다)', () => {
  const b = fixture();
  G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lines: [{ type: 'duo', cols: [] }] } });
  assert.doesNotMatch(cellHtmlAt(b, 0, 0), /grd-nested/, '★열이 0개인 중첩이 빈 껍데기를 남겼다');
});

/* ★~~[제목 갱신 · 2026-09-25, T-200 커밋 ①]~~ 옛 제목은 「주소는 최상위 줄에만 찍힌다 —
 *   중첩 속은 안 찍는다(기존 규약)」이었다. 그 문장은 그날까지 참이었고 지우지 않는다.
 *   ⛔그런데 «단언은 하나도 안 바뀌었다» — 이 자가 세던 것은 처음부터 「`data-line` 이 몇 개냐」였고,
 *     중첩 안 줄은 `data-line` 을 «안» 쓴다(data-nroot/data-npath 를 쓴다). 그래서 여전히 초록이다.
 *   ★그러면 제목만 거짓이 된다 — 「제목이 조건을 말하면 제목째 거짓이 될 수 있다」.
 *     ⇒ 제목을 «이 자가 실제로 재는 것»으로 바꾼다. 무엇을 잃었나: «잃은 것 없다».
 *        이 자가 지키던 뜻(바깥 `data-line` 의 소비자 ★아홉 — 명부는 grid-block.js `_gridNestAddr`
 *        위 주석 — 이 중첩 속을 안 집는다)은 그대로고,
 *        오히려 그게 커밋 ① 의 핵심 안전장치다. */
test('N7 ★`data-line` 은 «최상위 줄»에만 찍힌다 — 중첩 속은 그 이름을 «안» 쓴다', () => {
  const b = fixture();
  G.updateGridBlock(b.id, {
    patchCell: { r: 0, c: 0, lines: [{ type: 'duo', cols: [{ width: 1, lines: [{ type: 'body', text: 'INNER' }] }] }] },
  });
  const top = lineTagAt(b, 0, 0, 0);
  assert.match(top, /class="grd-nested"/, '★중첩 셸에 줄 주소가 안 찍혔다 — 인라인 편집이 이 줄을 못 찾는다');
  assert.equal((cellHtmlAt(b, 0, 0).match(/data-line="/g) || []).length, 1,
    '★중첩 «속»에도 `data-line` 이 찍혔다 — block-drag `closest(\'[data-line]\')` 이 바깥 대신 안쪽을 집게 된다');
});

/* ═══ ★T-200 커밋 ① — 「칸 안 줄에 주소를 준다」 (2026-09-25, 현빈 「A 방식」) ═══
 *   ★재는 양 = «중첩 안 줄 가운데 주소를 가진 것의 수 / 중첩 안 줄 전체». 기준선 65c4456 에서 0/3.
 *   ⛔「주소가 붙었다」를 이름(`data-npath`)으로만 세지 않는다 — 분모(중첩 안 줄이 몇 개인가)를
 *     «모델에서» 떠서 같이 적는다. 이름으로만 세면 0 이 나와도 「없어서 0」인지 「이름이 틀려서 0」인지
 *     못 가른다(이 파일 머리말 규율 ⑵ 와 같은 결). */

/** 칸(0,0) = 글자 줄 하나 ＋ 중첩 duo 하나(2열, 안쪽 줄 2+1=3). 중첩 안 줄 «분모 3». */
function nestFixture(mod = G) {
  const b = fixture(mod);
  const res = mod.updateGridBlock(b.id, {
    patchCell: {
      r: 0, c: 0,
      lines: [
        { type: 'body', text: 'TOPLINE' },
        { type: 'duo', cols: [
          { width: 1, lines: [{ type: 'body', text: 'IN-A' }, { type: 'body', text: 'IN-B' }] },
          { width: 1, lines: [{ type: 'body', text: 'IN-C' }] },
        ] },
      ],
    },
  });
  assert.equal(res.ok, true, `★픽스처를 거절했다: ${res.message}`);
  return b;
}
/** 모델에서 «중첩 안 줄»을 센다 — 분모의 출처. ⛔DOM 에서 세면 분자와 같은 데서 온다. */
function nestedLineCount(mod, b) {
  const lines = mod.getGridModel(b).cells[0][0].lines;
  let n = 0;
  for (const l of lines) if (l && l.type === 'duo') for (const c of (l.cols || [])) n += (c.lines || []).length;
  return n;
}

test('N8-a ★양성대조(먼저) — 분모가 «실제로» 3 이고 그 글자들이 화면에 있다', () => {
  const b = nestFixture();
  assert.equal(nestedLineCount(G, b), 3, '★중첩 안 줄이 3개가 아니다 — 아래 「3/3」은 다른 것을 재게 된다');
  const cell = cellHtmlAt(b, 0, 0);
  for (const t of ['IN-A', 'IN-B', 'IN-C']) assert.match(cell, new RegExp(t), `★중첩 안 줄 ${t} 가 안 그려졌다`);
});

test('N8 ★중첩 안 줄 «전부»에 주소가 찍힌다 — 3/3 (기준선 65c4456 에서는 0/3)', () => {
  const b = nestFixture();
  const cell = cellHtmlAt(b, 0, 0);
  const got = (cell.match(/ data-npath="/g) || []).length;
  assert.equal(got, nestedLineCount(G, b),
    `★중첩 안 줄 ${nestedLineCount(G, b)} 개 가운데 ${got} 개만 주소를 가졌다 — 「가리킬 이름이 없는 줄」이 남았다`);
  // 주소가 «맞는 자리»를 가리키나 — 열·줄 index 가 그대로 실린다.
  assert.match(cell, / data-r="0" data-c="0" data-nroot="1" data-npath="0\.0"[^>]*>IN-A</, '★IN-A 의 주소가 틀리다');
  assert.match(cell, / data-r="0" data-c="0" data-nroot="1" data-npath="0\.1"[^>]*>IN-B</, '★IN-B 의 주소가 틀리다');
  assert.match(cell, / data-r="0" data-c="0" data-nroot="1" data-npath="1\.0"[^>]*>IN-C</, '★IN-C 의 주소가 틀리다');
});

test(`N9 ★길은 «단계마다» 이어진다 — 깊이 ${NEST.depthCap} 까지(상수를 따라간다)`, () => {
  const deep = (n, leaf) => (n === 0 ? { type: 'body', text: leaf }
    : { type: 'duo', cols: [{ width: 1, lines: [deep(n - 1, leaf)] }] });
  const b = fixture();
  G.updateGridBlock(b.id, { patchCell: { r: 0, c: 0, lines: [deep(NEST.depthCap, 'DEEPEST')] } });
  const cell = cellHtmlAt(b, 0, 0);
  assert.match(cell, /DEEPEST/, `★깊이 ${NEST.depthCap} 이 안 그려졌다 — N3 와 어긋난다`);
  const want = Array.from({ length: NEST.depthCap }, () => '0.0').join('/');
  assert.ok(cell.includes(` data-npath="${want}"`),
    `★가장 깊은 줄의 길이 "${want}" 가 아니다 — 두 칸짜리 꼴로는 못 적는 그 자리다`);
  // 길의 마디 수는 «상수»를 넘지 않는다 — 손으로 2 를 안 적는다.
  for (const m of cell.matchAll(/ data-npath="([^"]+)"/g)) {
    assert.ok(m[1].split('/').length <= NEST.depthCap,
      `★길 "${m[1]}" 의 마디가 깊이 가드(${NEST.depthCap})를 넘었다`);
  }
});

test('N10 ★양성대조 — 주소를 도로 떼면 이 자가 «빨개진다»', async () => {
  const before = RAW;
  /* ⛔닻은 «호출부»여야 한다 — `_gridNestAddr(addr, naddr, ci, ni)` 만 쓰면 String.replace 가
     «함수 선언»을 먼저 집어 `function null {` 이 되고, 모듈이 SyntaxError 로 죽는다.
     그러면 이 자는 「주소가 사라져서」가 아니라 「소스가 안 읽혀서」 빨개진다 — 다른 양이다. */
  const src = RAW.replace("_gridNestAddr(addr, naddr, ci, ni))).join('')", "null)).join('')");
  assert.notEqual(src, before, '★변이 닻(중첩 재귀의 _gridNestAddr «호출부»)을 못 찾았다 — 이 양성대조는 «안 재고» 있다');
  const M = await loadGrid(src);
  const b = nestFixture(M);
  const got = (cellHtmlAt(b, 0, 0).match(/ data-npath="/g) || []).length;
  assert.equal(got, 0, '★주소를 뗐는데도 data-npath 가 남았다 — 다른 데서 새로 찍고 있다');
  assert.equal(nestedLineCount(M, b), 3, '★변이판에서 분모가 달라졌다 — 변이가 엉뚱한 데를 건드렸다');
});

const GRID_LINE_FIELDS_DECL = declaredSet(RAW, 'GRID_LINE_FIELDS');

test('N11 ★저장 포맷은 «안» 바뀐다 — 주소는 렌더 산출의 속성이지 모델 필드가 아니다', () => {
  const b = nestFixture();
  const inner = G.getGridModel(b).cells[0][0].lines[1].cols[0].lines[0];
  for (const k of ['nroot', 'npath', 'r', 'c']) {
    assert.equal(Object.prototype.hasOwnProperty.call(inner, k), false,
      `★중첩 안 줄의 모델에 '${k}' 가 실렸다 — 주소가 저장본으로 샜다`);
  }
  assert.equal(GRID_LINE_FIELDS_DECL.includes('npath') || GRID_LINE_FIELDS_DECL.includes('nroot'), false,
    '★GRID_LINE_FIELDS 에 주소 이름이 들어갔다 — patchCell 이 그걸 받아 dataset 에 싣게 된다');
});

test('N12 ★중첩 «안»의 주소는 바깥 줄의 소비자를 안 건드린다(이름 겹침 0건)', () => {
  const b = nestFixture();
  const cell = cellHtmlAt(b, 0, 0);
  // 바깥 줄 2개 = data-line 2개. 중첩 안 3줄이 늘어도 이 수는 그대로여야 한다.
  assert.equal((cell.match(/ data-line="/g) || []).length, 2,
    '★data-line 의 수가 바깥 줄 수와 다르다 — 중첩이 그 이름을 쓰기 시작했다');
  // `.grd-img-frame[data-line]`(overlay-handles:1945 · image-handling:1299) 꼴이 중첩을 안 집는다.
  assert.equal(/data-npath="[^"]*"[^>]*data-line="/.test(cell), false, '★한 태그에 두 이름이 같이 찍혔다');
});

/* ═══════════════════════════════════════════════════════════════════════
   G — ⑤ ★★남의 양성대조를 보호한다
   오늘 이 레포에서 났다: 한 워커가 «조건 없이 넓게» 고쳤더니 다른 검사의
   양성대조 넷이 죽었다. ⛔전부 초록이라 «안 보였다».
   ⇒ 이 축은 「이 파일을 고친 뒤에도 기존 grid 검사들이 여전히 무는가」를 잰다.
   ═══════════════════════════════════════════════════════════════════════ */

const GRID_TESTS = fs.readdirSync(UNIT_DIR)
  .filter(f => /^grid-.*\.test\.(js|mjs)$/.test(f) && f !== SELF).sort();

/** 기준선 86dce84 에서 이 파일을 «뺀» grid 검사 전부의 셈. 실측 245/245 초록.
 *  ★2026-09-23 T-178: 245 → 251. «늘었다» — 이 게이트가 시키는 대로 손으로 올린다.
 *    더한 것 = tests/unit/grid-row0-lines-invariant.test.js 의 6개
 *      (I1 불변식 · I2 반대방향 · I3 음성대조 N1 · I4 · I4-b 음성대조 N2 · I5 명부 무지 증명).
 *    ⛔지운 것은 «하나도» 없다. grid-p1.test.js 는 5개를 «다시 썼지만» 수는 그대로(56)다 —
 *      옛 저장 포맷을 정답으로 잠그고 있던 단언들을 새 포맷으로 옮긴 것이다.
 *    ⛔피커 축(새는 길 ④)은 패널 DOM 이라 여기 안 센다 —
 *      tests/dom/grid-picker-row0-lines.dom.spec.js 가 따로 잰다(이 래칫의 사각지대다).
 *  ★2026-09-23 T-178 C2: 251 → 256. 더한 것 = tests/unit/grid-cell-unset-contract.test.js 의 5개
 *    (D1 null=지움 · D2 행0/행1+ 대칭 · D3 undefined 도 지움 · D4 ''·0 은 값 · D5 음성대조).
 *    ⛔여기서도 지운 것은 «하나도» 없다.
 *  ★2026-09-23 T-178 C3: 256 → 257. 더한 것 = grid-cell-unset-contract 의 D6
 *    (비우기 → 저장 → 다시 그리기 = 열 기본값만 걸린 모양과 바이트 동일). */
/*  ★2026-09-24 T-170/175/176/180 (U-gate): 257 → 272. 더한 것 = tests/unit/grid-intake-contract.test.js
 *    의 18개(U0 자가점검 · U1~U1-d 이미지 상한 네 문 ＋ 새것/있던것 가르기 · U2~U2-d 파괴적 교체
 *    안내와 «동작 불변» 바이트대조 · U3-align/valign/c/d 「받는 값 = 뜻이 있는 값」 · U4 applied
 *    자기모순 · U5 「문 하나」를 행위로 · U6·U6-b 만드는 문의 자원 가드 · U7 줄 개수 상한 네 문).
 *    ⛔여기서도 지운 것은 «하나도» 없다. 이 파일 안의 X* 열 개는 todo 에서 «요구»로 올라갔는데,
 *      이 래칫은 이 파일(SELF)을 «안 세므로» 그 열 개는 이 수에 안 들어온다. */
/*  ★2026-09-24 T-175 둘째 판: 275 → 282. 더한 것 = grid-intake-contract.test.js 의 7개
 *    (U8~U8-d 「아는 이름 + 모르는 값」 — 렌더러가 안 받는 색·글꼴을 도구가 받아 «있던 값까지
 *     죽이던» 자리 · U9~U9-c 「한계를 넘긴 중첩」 — 자르되 잘랐다고 «말하게» ＋ 동작 불변 바이트대조).
 *    ⛔여기서도 지운 것은 «하나도» 없다. */
/*  ★2026-09-24 T-172(칸 테두리): 282 → 293. 더한 것 = tests/unit/grid-cell-border.test.js 의 11개
 *    (B0 계측기 · B1 값 · B2 화면 · B3 거절+효과판정 · B4 선 꼴 보존 · B5 겹침 · B6 읽는 문 검증 ·
 *     B7 롤백 · ★B8·B9·B10 양성대조 셋).
 *    ⛔여기서도 지운 것은 «하나도» 없다. ⚠️저장복원·내보내기 축은 DOM 이라 여기 «안» 센다 —
 *      tests/dom/grid-cell-border.dom.spec.js 가 잰다(이 래칫의 사각지대다, 위 피커 축과 같은 꼴). */
/*  ★2026-09-24 셋째 판(지디 실기 관측 회신): 293 → 296. 더한 것 = grid-intake-contract.test.js 의 3개
 *    (U10~U10-c 「만드는 문」이 눌러 맞춘 것을 말한다 ＋ 동작 불변 바이트대조).
 *    ⛔여기서도 지운 것은 «하나도» 없다. */
/*  ★2026-09-24 넷째 판: 296 → 299. 더한 것 = grid-intake-contract.test.js 의 3개
 *    (U11 「이 쪽지는 «언제» 나는가」 — 줄면 «언제나» 난다, 잃은 것 유무는 droppedCells 가 가른다
 *     · U11-b·U11-c 는 «오늘 되는 것»을 잠그는 자물쇠다(6738aad 에서 이미 초록 — 새 요구가 아니다)).
 *    ⛔여기서도 지운 것은 «하나도» 없다. */
/*  ★2026-09-24 다섯째 판: 299 → 310. 더한 것 = tests/unit/grid-gap-clamp.test.js 의 11개
 *    (「만드는 문」의 gap 도 «자르되 말한다» — G2·G2-b 가 ⛔「렌더러 무접촉」을 «바이트»로 잠그는
 *     자물쇠고, G5 가 「GO 범위 밖(rowGap/colGap)은 안 건드렸다」를 잠근다).
 *    ⛔여기서도 지운 것은 «하나도» 없다. */
/*  ★2026-09-25 그리드 이미지 프레임 ②: 310 → 322. 더한 것 = tests/unit/grid-img-crop.test.js 의 12개
 *    («프레임 안 크롭» 세 필드 imgSizePct/imgPosX/imgPosY — K0 명부 전제 · K1 받는가 ·
 *     K2 ★효과(절대배치로 갈아탔나) · K3 ★무변화(크롭 없으면 커밋 ① 산출과 바이트 동일) ·
 *     K4 ★프레임 없으면 거절(거짓 성공 봉쇄) · K5·K5-b 클램프 ·
 *     K6[행0]·K6[행1] ★왕복(저장→다시 읽기→다시 그리기) · K7 지우기 ·
 *     K8 ★양성대조(크롭 가지를 떼면 빨개진다) · K9 단위=％ 계약).
 *    ⛔여기서도 지운 것은 «하나도» 없다. */
/*  ★2026-09-26 「칸 안의 줄을 ⌘↑/↓ 로 옮긴다」: 322 → 330.
 *    ⑴수 = 8. 더한 것 = tests/unit/grid-line-move-wiring.test.mjs 의 8개
 *      (배선·순서 2 — ⌘↑/↓ 분기가 줄 이동을 «블럭 찾기·pushHistory 보다 앞»에서 묻는가 ·
 *        moveGridLineFromCanvas 의 게이트 셋 순서 ＋ ⛔여기서 pushHistory 를 부르지 않는가 ·
 *       grdMoveLine 의 셈 6 — 아래로 · 위로 · 칸의 끝(EDGE, 안 쓴다) · 무효 주소(INVALID) ·
 *        거절 시 활성줄 되돌리기 · 줄 «수» 불변).
 *    ⑵세는 자 = `grep -c '^test(' tests/unit/grid-line-move-wiring.test.mjs` → 8.
 *      ⚠️이 패턴은 «줄머리»의 test( 만 센다 — 중첩 test·`  test(` 는 못 센다. 이 파일엔 둘 다 없다.
 *    ⑶★옛 수 322 로 저장소를 훑은 결과(`grep -rn '\b322\b' js/ tests/ docs/`) — 5건이 나왔고
 *      «이 셈과 무관한» 거짓양성 넷을 뺐다: prop-multisel.js:412(다른 파일 줄번호 주석) ·
 *      capture-safety.js:226 과 export-image-empty-checker.dom.spec.js:5(픽셀 수 322,080) ·
 *      grid-gutter-hitarea.test.mjs:174-175(y 좌표 322). ⇒ «이 수가 사는 자리»는 이 파일의
 *      상수 하나뿐이고, 단언 메시지는 그 상수를 끼워 넣으므로 같이 따라온다.
 *    ⛔여기서도 지운 것은 «하나도» 없다.
 *    ⛔DOM 축(tests/dom/grid-line-move-cmdarrow.dom.spec.js 11개)은 여기 «안» 센다 —
 *      이 래칫은 tests/unit/grid-*.test.{js,mjs} 만 본다(T-178 주석의 그 사각지대와 같다). */
/* ★래칫 — 기존 grid 유닛 검사의 «수». ⛔하한이 아니라 등호다(G5 주석 참조).
   · 330 (기준선 86dce84)
   · 331 (2026-09-26 ①, 「칸을 완전히 비운다」) — grid-line-add.test.mjs 에 «+1».
     0줄 계약이 뒤집히며 옛 양성/음성대조 둘을 «갈았고»(수 변화 0), 그 위에 「배열 계약은
     남았다」(patchCell{lines:null} → LINES_NOT_ARRAY) 하나를 «더했다» ⇒ +1.
     까닭: 「비우기 허용」이 「모양 계약까지 풀림」으로 조용히 번지는 것을 막는 자리다.
   · ★333 (2026-09-26 ②, 현빈 범위 확정 「②칸 하나만」) — grid-line-add.test.mjs 에 «+2».
     가드를 «걷는» 것에서 «옮기는» 것으로 바뀌었다(「칸 하나라도 비면 거절」 → 「블럭의 모든
     칸이 비면 거절」, `_gridRejectAllCellsEmpty`). 그래서 더한 둘:
       ~~「★범위 — 내용이 남은 «마지막 칸»을 비우면 EMPTY_CELL_LINES 로 막힌다」~~
       ~~「★범위 — 그 판정은 «옆 칸 내용»에 반응한다(옆을 채우면 같은 호출이 통과한다)」~~
   · ★★2026-09-27 (현빈 T-230 「마지막 한칸도 비울 수 있게 해줘») — 그 둘이 «뒤집혔다».
     막던 자를 함수째 지웠고, 같은 자리에 같은 수(3)를 다시 세웠다 — 그래서 래칫은 «그대로»다:
       「★범위 — 내용이 남은 «마지막 칸»도 비워진다 (블럭이 통째로 빈다)」
       「★범위 — «옆 칸에 내용이 있든 없든» 같게 통과한다 (판정이 옆 칸을 더는 안 본다)」
       「★음성대조 — 막던 code 이름이 소스에서 «사라졌는가» (되살아나면 빨개진다)」
     ★★래칫이 «수»만 보기 때문에 여기서 아무 일도 안 일어났다. ⛔그것이 이 자의 한계다 —
       계약이 통째로 뒤집혀도 수가 같으면 침묵한다. 그래서 «뒤집힘»은 이 주석에 남긴다.
   · ★335 (2026-09-27 ②, 현빈 T-184 「찌꺼기는 남으면 안되지」) — grid-cell-unset-contract.test.js 에 «+2».
     D1~D6 은 `patchCell` 한 입구만 쟀는데, 같은 일을 하는 «다른 입구»(cells 통째, MCP 가 오는 길)가
     `null` 을 «값으로» 저장하고 있었다. 그래서 더한 둘:
       「D7 ★★두 입구가 «같은 답»을 준다 — patchCell 과 cells 통째」(40쌍을 나란히 놓고 센다)
       「D8 ★음성대조 — `cells` 쪽 「지움」을 걷어내면 D7 이 빨개진다」
     ★D8 은 «patchCell 쪽은 멀쩡한지»도 같이 단언한다 — 변이가 둘을 같이 망가뜨렸다면
       그 빨강이 「cells 자리를 재고 있다」를 증명하지 못하기 때문이다.
   ★★이 래칫이 오늘 «값»을 했다 — 고치다가 `_gridCellsToDataset` 안에 같은 뜻의 for 문을 «새로»
     썼더니 지움 길이 둘이 됐고, D5(「그 두 줄이 유일한 지움 길이다」)가 바로 빨개져 잡았다.
     ⇒ ★같은 뜻의 코드를 두 번 쓰면 «따로 늙는다». 부르는 쪽을 늘리고 규칙은 한 곳에 둔다.
   · ★342 (2026-09-27 ③, T-220) — grid-line-add.test.mjs 에 «+7».
     중첩 «안» 줄로 가는 «쓰기» 길(patchCell{lineIndex, np})을 냈다. 일곱을 «갈라» 잰다:
       W1 중첩 안 줄이 고쳐지고 «옆 열·바깥 줄은 안 바뀐다»
       W2 둘째 열도 따로 고쳐진다(열을 실제로 가른다)
       W3 없는 주소는 «거절»한다(지어내지 않는다) ＋ 데이터 무변
       W4 `np` 는 `lineIndex` 없이는 거절(조용한 무시 금지)
       W5 꼴이 틀린 주소 여섯 꼴 ＋ «깊이 초과»도 거절(상한 값을 검사에 안 베낀다)
       W6 옛 길(np 없는 patchCell)은 한 글자도 안 바뀐다
       W7 ★음성대조 — 적용부의 중첩 분기를 떼면 W1 이 빨개진다
     ⛔되는 것만 두면 「언제나 통과한다」와 구별이 안 된다 — 그래서 안 되는 것 셋을 같이 세웠다.
   · ★353 (2026-09-27 ④, T-227 「칸 안의 줄을 «다른 칸»으로») — grid-line-move-wiring.test.mjs 에 «+11».
     ⑴세는 자 = `grep -c '^test(' tests/unit/grid-line-move-wiring.test.mjs` → 8 에서 19.
     ⑵더한 것 — 배선 2 ＋ 셈 9:
       배선 「⌘←/→ 분기가 «옆 칸으로» 를 묻고 소진한다 ＋ 편집 중엔 손을 뗀다」
       배선 「손잡이도 «게이트 한 벌»을 쓴다 — 행은 안 바꾸고 열만 한 칸 ＋ ⛔열 수를 여기서 안 센다」
       셈  두 문이 나간다(출발에서 빠지고 도착의 «끝») · ★★이력은 «한 칸»(둘째 문 noHistory) ·
            활성줄이 따라가고 첫 문 «전»엔 비운다 · ★꾸밈은 줄 «객체째» 따라온다 ·
            ★★상한을 «먼저» 본다(늦게 보면 줄이 사라진다) · 둘째 문 거절 시 «되돌린다» ·
            같은 칸은 SAME_CELL(그 일은 grdMoveLine 몫) · 없는 칸·무효 주소는 INVALID ·
            toLi 를 주면 그 자리에 끼운다(드래그 T-228 가 쓸 문)
     ⑶★옛 수 342 로 저장소를 훑었다(`grep -rn '\b342\b' js/ tests/ docs/`) — 이 파일의 상수
       하나뿐이고, 단언 메시지는 그 상수를 끼워 넣으므로 같이 따라온다.
     ⛔여기서도 지운 것은 «하나도» 없다 — ⑴의 8 중 하나(게이트 순서)는 «자리»에서 «흐름»으로
       고쳐졌고(게이트가 손잡이 밖으로 빠졌다), 수는 그대로다.
     ⛔DOM 축(tests/dom/grid-line-move-across-cells.dom.spec.js 10개)은 여기 «안» 센다.
   · ★363 (2026-09-27 ⑤, T-228 「드래그로」＋T-235 「알 길이 0건」) — grid-line-move-wiring.test.mjs 에 «+10».
     ⑴세는 자 = `grep -c '^test(' tests/unit/grid-line-move-wiring.test.mjs` → 19 에서 29.
     ⑵더한 것 — 배선 5 ＋ 셈 4 ＋ 문구 1:
       배선 ★손잡이는 «오버레이»에 붙는다(그래서 내보내기 산출이 안 바뀐다 — 골든의 그 자리) ·
            손잡이는 «고른 바깥 줄»에만 뜬다(np·빈 칸 제외) · 쓰는 길을 부른다(같은 칸 한 문 /
            다른 칸 두 문) · ★표시선을 «새로 만들지 않는다» · 패널에서 뜨고 deselectAll 에서 진다
       셈  ★★「떼고 넣는다」 보정 16조합을 ★splice 를 실제로 돌려 결과로 확인 · 다른 칸은 보정 0 ·
            삽입 자리는 «줄의 절반»으로 갈린다 · 빈 칸은 0
       문구 ★★T-235 — 손잡이 title 이 «세 길»(끌기·⌘↑/↓·⌘←/→)을 다 말한다
     ⑶★이 절을 넣다가 «내 주석이 내 단언을 깨뜨렸다» — 「⛔여기서 pushHistory 를 부르지 않는다」
       라고 주석에 적자 「pushHistory 를 안 부른다」 단언이 그 낱말에 걸려 빨개졌다.
       ⇒ «안 부른다» 쪽은 전부 공용 부품(tests/unit/_strip-comments.js)으로 주석을 걷어낸 뒤 잰다.
       ⛔이 파일에 stripComments 를 새로 만들지 마라(그 부품 머리말이 「11벌 중 9벌이 부서져
         있었다」를 적어 뒀다).
     ⛔여기서도 지운 것은 «하나도» 없다.
     ⛔DOM 축(tests/dom/grid-line-drag.dom.spec.js 9 → 12개)은 여기 «안» 센다. */
/*   · ★368 (2026-09-27 ⑥, 현빈 실기 「더블클릭 후 입력이 안 되네」) —
 *     tests/unit/grid-nested-inline-edit.test.mjs 신설 «+5».
 *     ⑴세는 자 = `grep -c '^test(' tests/unit/grid-nested-inline-edit.test.mjs` → 5.
 *     ⑵더한 것 — C1 중첩 가지가 `_gridEditable` «앞» · C2 `_gridBeginEdit` 이 np 를 패널·주소에 싣는다 ·
 *       ★C3 «실물 `_gridEndEdit` 을 돌려» np 가 «있을 때만» patchCell 에 실리는지(바깥 줄은 옛 꼴 그대로) ·
 *       C4 ⛔`_gridEditable` 을 «안 넓혔다»(＋그 경고 «문장»까지 지킨다) · N1 음성대조.
 *     ⑶★N1 이 「그 셀렉터가 «두 곳»이다」를 드러냈다 — 클릭 «선택» 판정과 더블클릭 «편집» 가지가
 *       우연히 같은 주소를 본다. 첫 판은 `replace`(첫 하나)라 «떼었는데도 남아» 빨개졌다.
 *     ⑷★U8(grid-line-typo)이 «꼴»로 잠가 뒀던 자리가 같이 빨개졌다 — 계약은 그대로이고 꼴만
 *       갈라졌다(np 갈래). «두 갈래를 다 넘기는가»로 고쳤다(수 변화 0).
 *     ⛔DOM 축(grid-nested-create N6·N7)은 여기 «안» 센다. */
/*   · ★375 (2026-09-30, 현빈 「구분선 줄이 선택이 안 돼서 너비 수정을 할 수가 없다」) —
 *     tests/unit/grid-divider-handle.test.mjs 신설 «+7».
 *     ⑴세는 자 = `grep -c '^test(' tests/unit/grid-divider-handle.test.mjs` → 7.
 *     ⑵더한 것 — D1 ★DOM 픽스처를 «렌더러 산출»에 묶는다(그쪽이 낡아도 초록이 되는 것을 막는다) ·
 *       D2 굵기·색 한계가 상수 한 벌에서 온다 · D3 그 한계가 실제로 자른다 ·
 *       D4 패널 칸이 구분선 줄에만 난다 · D5 배선이 «글자 줄 가드» 앞이다 ·
 *       D6 ⛔새 필드 0(height·color 는 이미 GRID_LINE_FIELDS 에 있다) ·
 *       D7 «잡을 데»가 #canvas 안에만 있다(내보내기 산출물 불변).
 *     ⑶고친 것은 «규칙»이 아니라 «면적»이다 — 구분선은 1px 이라 손이 안 닿았다.
 *       그 효과는 여기서 못 잰다 ⇒ tests/dom/grid-divider-hitarea.dom.spec.js(H1~H3, 양성대조 딸림).
 *     ⛔DOM 축(H1·H2·H3)은 여기 «안» 센다. */
/*   · ★389 (2026-09-30, 현빈 「각 칼럼 중간에 줄 ＋ 로우 간격에도 가로줄 ＋ 특정 경계만」) —
 *     tests/unit/grid-cell-rules.test.mjs 신설 «+14».
 *     ⑴세는 자 = `grep -c '^test(' tests/unit/grid-cell-rules.test.mjs` → 14.
 *     ⑵더한 것 — ★R0 «끄면 산출이 바이트 동일»(이 기능의 최대 위험 = 남의 그림을 바꾸는 것) ·
 *       R1 켠 경계에만 · R2 줄 가운데가 간격 가운데에 · R3 굵기가 간격보다 커도 안 깎는다(현빈 확정) ·
 *       R4 들여쓰기 0 을 «없는 값»으로 안 읽는다 · R5 통짜가 블럭 밖으로 안 삐친다 ·
 *       R6 들여쓰기>0 이면 통짜는 뜻 없음 · R7·R7-b 경계 수가 줄면 켬/끔도 잘린다(주인 없는 값 금지) ·
 *       R8·R8-b 잘못된 값 거절/빈 목록 허용 · ★R9 칸·줄 명부 무접촉 · R10 가로줄 · R11 두 축 동시.
 *     ⑶★모델의 정본은 «경계 목록» 하나다 — 전체 스위치 + 예외 꼴을 안 만들었다(어긋날 상태가 없다).
 *     ⛔DOM 축(tests/dom/grid-cell-rules.dom.spec.js)은 여기 «안» 센다. */
/*   · ★391 (2026-09-30, ★코덱스 적대 리뷰가 잡은 HIGH 1건) — grid-cell-rules.test.mjs «+2».
 *     결함 = `updateGridBlock` 의 RENDER_ERROR 롤백이 괘선 10키를 «안 되돌렸다». `before` 엔 넣고
 *     `restore` 의 «손으로 적은 명부»엔 안 넣었다 — 바로 위 ⛔주석이 경고하던 그 자리다.
 *     ⑵더한 것 — R12 restore 가 스냅샷에서 키를 뽑는다(명부가 «하나») · R13 `next` 에 쓰는 모든
 *       키가 `before` 에도 있다(다음에 키를 늘리는 사람을 잡는다).
 *     ⑶★고친 것은 «빠진 10개»가 아니라 «명부가 둘인 것»이다 — 음성대조 둘로 확인했다:
 *       손으로 적은 명부를 되살리면 R12 빨강 · `before` 에서 키 하나를 빼면 R13 빨강.
 *     ⚠️RENDER_ERROR 는 «데이터로 못 일으킨다»(입구가 다 검증한다) ⇒ 행위로 못 재는 자리를
 *       구조로 잠갔다. 그 사실도 그 파일에 적었다. */
/* 391 → 394 (2026-10-06 · lane-esweep E91): grid-picked-image-entrances.test.mjs 3 개가 grid-* 명부에 들어왔다(더한 것 — 지운 것 0). */
/* 394 → 402 (2026-10-06 · fix25 E14 · APPROVED_BY: 지디 E14-E157): grid-kind-shed.test.js K0~K7 8 개가 grid-* 명부에 들어왔다(더한 것 — 지운 것 0). */
/* ★402 → 405 (2026-10-07 · G20 원 «안 글자»·«채움색» · 현빈 발주 / APPROVED_BY: 지디 ㉠-a·㉡·㉢)
 *   더한 것 = tests/unit/grid-circle-text-inset.test.mjs ★3 개. ⛔지운 것은 ★하나도 없다.
 *   ⑴세는 자 = `grep -c '^test(' tests/unit/grid-circle-text-inset.test.mjs` → ★3.
 *   ⑵더한 것 — I1 ★전제(두 자리를 둘 다 찾았다 ＋ 1/√2 를 실제로 만족한다) ·
 *     I2 주 단언(JS 상수 == CSS `.icb-children` 폭) · I3 ★양성대조(CSS 쪽을 한 글자 바꾸면 I2 빨강).
 *   ⑶★왜 «재는 자»인가 — 같은 기하가 JS(인라인 style)와 CSS 두 자리에 사는데 ★합칠 길이 없다
 *     (CSS 를 JS 로 들여올 수 없다). ⛔그럴 때 이 레포의 답은 «경고 주석»이 아니라 ★«재는 자»다.
 *   ⛔DOM 축(tests/dom/grid-circle-text.dom.spec.js 9개)은 여기 ★안 센다 — 이 래칫의 사각지대다.
 *     그 아홉의 양성대조는 ★판 7개 × 3회(21런) 실측으로 그 파일 머리말에 표로 적혀 있다. */
/* ★405 → 409 (2026-10-07 · 머지 빨강 처방 ⑵⑶ · 레인 `gd/merge-red-fix`)
 *   더한 것 = ★4. ⛔지운 것은 ★하나도 없다 — ★G1 명부도 「사라짐(0)」으로 ★같이 센다.
 *   ⑴★세는 자 = ★이 자(G5)가 ★하위 프로세스에서 읽는 `ℹ tests` 다. ⛔`grep -c '^test('` 가 ★아니다 —
 *     그 자로 세면 ★437 → 440 이 나오는데, 이 래칫의 분모는 ★`GRID_TESTS`(= grid-*.test.{js,mjs}
 *     중 ★자기 자신을 뺀 것 · 위 `f !== SELF`)라 ★수가 다르다. ★델타만 ★둘이 같다(＋4 / ＋4).
 *   ⑵더한 것 —
 *     · grid-rename-residue.test.mjs ★＋3 : S0 전제(거르개가 훑는 전수에서 보간이 닫힌다) ·
 *       S0 양성대조(열어 둔 보간을 거짓으로 읽는다) · S0 양성대조(옛 지역 제거기를 빨갛게
 *       만들던 두 꼴이 공용 부품에서는 걷힌다).
 *     · grid-kind-shed.test.js ★＋1 : K6-pre 양성대조 ×3(선언 닻이 깨지면 «전제»가 크게 운다).
 *   ⑶★왜 — 그 두 파일의 빨강(S1·K6)은 ★제품이 아니라 ★«재는 자»의 흠이었다:
 *     S1 의 지역 주석 거르개가 ★base 에서 ★이미 100줄 눈멀어 있었고(첫 줄 grid-block.js:3407),
 *     K6 의 닻은 ★«식»을 베낀 문자열이라 ★그 식을 고친 커밋에 ★깨졌다.
 *     ⇒ ★고치면서 ★«눈을 떴음»과 ★«닻이 깨지면 운다»를 ★대조로 잠갔다 — 그게 더한 ★4 다.
 *   ⛔이 파일에 더한 D0-c(갱신 판정) ★1 개는 ★여기 ★안 센다 — ★자기 자신은 분모 밖이다(위 SELF).
 *     ⇒ `grep` 델타(＋5)와 이 수의 델타(＋4)가 ★갈리는 까닭이 ★그것이다. */
/* ★2026-10-14 1013t2F(인포블럭 · 칸 테두리 «선 자리»): 409 → 427. ⛔지운 것 0 — 더한 것 = 새 두 파일 ＋18
 *   · grid-cell-border-edges.test.js ＋12 (E0 바이트 무변 · E1 · E2 · E3 · E4 · E5 ×2 · E5b · E7 · E8a·b·c 음성대조)
 *   · grid-ifg-preset.test.js ＋6 (E6a~e · E6f 음성대조) */
/* ★2026-10-17 1017t1i1·i3(새 로우/칼럼이 인포그래픽 포맷 상속 · 구분선 상단 라인 제거): 427 → 439. ⛔지운 것 0.
 *   · grid-ifg-resize.test.js ＋9(새 파일 — R0~R5 양성 · N-R1~N-R3 음성대조)
 *   · grid-cell-border-edges.test.js ＋3(E9 양성 · N9·N10 음성대조) − ⛔삭제 아님 — E8c 는 ★폐기(tombstone)해
 *     `test(..., {skip:true})` 로 바꿨다(topShared 겹침 가드가 구조적으로 사라져 그 대조가 무의미해졌다 · 자리는 N9).
 *   ⇒ total(439) ≠ pass(438) 가 «처음으로» 생겼다 — skip 1건(E8c). 등호 래칫을 total/pass 둘로 가른 까닭. */
/* ★2026-10-20 1017t1i2(인포그래픽 아이콘 더블클릭 → 팝오버 ＋ ★iconify 연결): 439 → 477. ⛔지운 것 0.
 *   · grid-ifg-icon-pick.test.mjs ★＋38(새 파일 하나 — 아래가 전부다)
 *       A1~A6  판정 자·색 계약 ＋ ★A5b 깨진 입력을 실제로 먹인다(Cloudflare 꼴 ≈7KB ＋ 소스에서 뽑은 폴백)(7)
 *       B0~B6  전제·배선·적재·「iconify 를 다시 안 지었나」·「더 찾기가 조용히 안 죽나」(7)
 *       C1·C1b·C1c·C2~C11  판정·커밋·429폴백·무회귀·외부화·색계약·★룩 기억·★오프라인·★알려진 틈(13)
 *       D1~D11 ★음성대조(11)
 *   ★★이 파일 ★«밖»의 변이 스윕도 돌렸다(복사본에서 ★39벌 → ★39벌 전부 빨강) — 그 명부는 보고에 있다.
 *   ⚠️이 수는 ★두 번 움직였다 — ★까닭을 적어 둔다(⛔「흔들렸다」로 읽지 마라):
 *     ⒜ ＋34(473): 첫 판은 ★내장 아이콘 35종 ★명부를 ★참값으로 두고 그 검색·명부를 쟀다.
 *     ⒝ ＋30(469): 현빈 정정(「35종은 ★샘플 · 원래는 ★iconify 플러그인 연결」)으로 ★명부를 걷었다.
 *     ⒞ ＋38(477): 현빈 승인(「응 너의 제안대로 가자」)으로 ★둘 다 세웠다 — 35종은 ★«빠른 손잡이»(오프라인),
 *        참값은 ★iconify. 그래서 ★돌아온 칸(내장 검색·오프라인)과 ★새 칸(룩 기억·더 찾기 가드)이 같이 들어왔다.
 *   ⛔다른 grid 검사 파일은 ★한 칸도 안 건드렸다 ⇒ 델타는 ★전부 ★새 파일 하나다(38 = 477 − 439).
 * ★2026-10-22 t3-04 U1(S6 · 행·열 순서 바꾸기 ＋ 셀 범위 복붙) — ★477 ＋ 16 = 493 (pass 476 ＋ 16 = 492)
 *   · grid-reorder.test.mjs ★＋16(새 파일 하나): 전제 · 양성①②③ · 직접 쓰기 · 행 0 왕복 · 열 왕복 · 1행 판 · 양성④ · 라벨⑤ ·
 *     ★이미지 바이트(20만 자 넘는 imgSrc 길이·sha256) · window 다리 · ★변이 넷(M-cells · M-height · M-img · M-1row — 주입 단언 있음).
 *   ★더한 14 는 독립으로 셌다: `grep -cE '^\s*test\(' tests/unit/grid-reorder.test.mjs` = 16 (skip·todo 0) = 래칫 증가분.
 *   ⛔등호 그대로(>= 금지 — 줄어드는 쪽이 조용히 통과한다). 양성대조: 그 파일 test 하나 지운 사본에서 이 래칫이 빨개졌다(S6-GRID.md ㉣).
 *   ⛔다른 grid 검사 파일은 ★한 칸도 안 건드렸다.
 * ★2026-10-26 0922 (m0) 자기 양성대조(지디 · 94a89336) — ★493 ＋ 1 = 494 (pass 492 ＋ 1 = 493)
 *   ★왜 더했나 : 0922 (m) 걸쇠 순서 가드가 `indexOf` 로 «파일 첫 출현»을 집어, 1012t1G1 이 말풍선 갈래에
 *     «두 번째» grdMarkCanvasDrill 호출을 더하자 ★«말풍선의 mark» 와 ★«그리드의 show» 를 섞어 견줘 ★거짓 빨강을 냈다.
 *     ⇒ 짝을 갈래로 못박고(showFn === 'showGridProperties'), 전제(nShow/nMark 각 1곳)를 단언하고,
 *       ★자기 양성대조 `0922 (m0)` 를 더했다 — ★합성 표본이다(⛔제품 파일을 건드려 대조하지 않는다).
 *   ★더한 1 은 독립으로 셌다: `grep -cE '^\\s*test\\(' tests/unit/grid-active-line-reset.test.mjs`
 *     = 되돌린 판 28ef3d0e 에서 ★22 → 지금 ★23 (skip·todo 0) ⇒ 래칫 증가분 ★＋1. 델타는 ★전부 그 파일 하나다.
 *   ⛔다른 grid 검사 파일은 ★한 칸도 안 건드렸다. ⛔등호 그대로.
 * ★2026-11-09 1109t1A3 구분선 너비(widthPct) — ★494 ＋ 3 = 497 (pass 493 ＋ 3 = 496) · grid-divider-handle.test.mjs D8·D9·D10 뿐.
 */
const GRID_BASELINE_TOTAL = 510;   // ★261130 0.9.14 294 ＋9 = grid-outline-width-key.test.js W1~W8(W2b) · 적대 리뷰 1회차 ＋3 = R1·R2·R4 · ★261123 t13F-04 ＋1 = grid-ifg-icon-pick.test.mjs A7(ifgPadViewBox)
const GRID_BASELINE_PASS = 509;   // ★510 − skip 1(E8c 폐기, DOM 쪽 쌍 N4 도 같은 까닭으로 skip)

/** `RAW.replace('…')` / `src = src.replace('…')` — «소스를 변이시키는» 자리의 닻(문자열). */
function readLiteral(s, i) {
  while (i < s.length && /\s/.test(s[i])) i++;
  const q = s[i];
  if (q !== "'" && q !== '"' && q !== '`') return null;
  let out = '', j = i + 1;
  while (j < s.length) {
    const ch = s[j];
    if (ch === '\\') { const n = s[j + 1]; out += n === 'n' ? '\n' : n === 't' ? '\t' : n === '\\' ? '\\' : n; j += 2; continue; }
    if (ch === q) return { text: out, end: j + 1 };
    out += ch; j++;
  }
  return null;
}
/** 「주입됐나」를 재는 «지킴이»의 꼴 — 이 레포가 실제로 쓰는 세 가지 전부.
 *  ⛔`assert.notEqual` 하나만 찾으면 `notStrictEqual` 을 쓰는 자리를 «안 지킨다»고 오진한다
 *    (실측: grid-guide.test.js 의 G6·M2-변이가 그 꼴이다 — 첫 판에서 이 그물이 그렇게 틀렸다). */
const GUARD_RE = /assert\.(?:notEqual|notStrictEqual)\(|assert\.ok\([^;]*?!==/;

/** 파일 안 «소스 변이» 자리들. {line, anchor, guarded}
 *  ⛔주석을 «먼저» 걷는다 — 주석 속 예시 코드(`src.replace(...)`)를 변이 자리로 세면
 *    「안 지켜진 자리가 있다」는 거짓 빨강이 난다(실측: grid-guide.test.js 머리 주석). */
function mutationSites(testSrcRaw) {
  const testSrc = stripComments(testSrcRaw);   // ★줄 수는 보존된다 — 줄 번호를 그대로 쓴다
  const out = [];
  const re = /\b(?:RAW|src|SRC|source)\s*\.replace\(/g;
  let m;
  while ((m = re.exec(testSrc)) !== null) {
    const after = m.index + m[0].length;
    const lit = readLiteral(testSrc, after);
    const guarded = GUARD_RE.test(testSrc.slice(after, after + 700));
    out.push({
      line: testSrc.slice(0, m.index).split('\n').length,
      anchor: lit && lit.text.length >= 12 ? lit.text : null,
      guarded,
    });
  }
  return out;
}

/** ★명부 — grid-*.test.* 안의 「양성대조」 시험 전부. ⛔수가 아니라 «이름»으로 잠근다.
 *  하나가 사라지면 이 목록과 어긋나서 빨개진다(수로 잠그면 지워도 조용하다). */
const POSITIVE_CONTROLS = [
  'grid-applied-matches-screen.test.js :: A8 ★양성대조 — 줄 종류 관문을 «뺀» 사본은 ok:true + applied 에 imgSrc, 화면은 그림 0개',
  'grid-applied-matches-screen.test.js :: A9 ★양성대조 — applied.cells 를 «입력 메아리»로 되돌린 사본은 A3·A4 의 교차검사가 잡는다',
  'grid-color-re.test.mjs :: U5-0 ★양성대조 — 잣대가 살아 있다 (평범한 hex 는 통과한다)',
  'grid-color-re.test.mjs :: U10-0 ★양성대조 — 잣대가 살아 있다 (피커가 주는 체인은 통과한다)',
  'grid-guide.test.js :: G0 ★양성대조 — 저장이 «DOM 을 직렬화»하는 게 맞나 (이 검사의 전제)',
  'grid-gutter-hitarea.test.mjs :: U-M64-2 [양성대조] «옛 규칙(±4 고정)»이면 같은 기하에서 실제로 막힌다',
  'grid-line-add.test.mjs :: grdAddLine — 양성대조: 상한 미만이면 통과한다',
  /* ~~[교체 · 2026-09-26] 'grid-line-add.test.mjs :: 0줄 가드 — 양성대조: 이미 줄이 있는 셀을
     patchCell{lines:[]} 로 비우면 거절된다'~~ — 그 계약이 뒤집혔다(현빈 지시로 «비우기» 허용).
     ⛔양성대조가 «사라진» 것이 아니라 «묻는 것이 반대로 돌아섰다» — 그래서 지우지 않고 갈았다. */
  'grid-line-add.test.mjs :: ★0줄 — 양성대조: 이미 줄이 있는 셀을 patchCell{lines:[]} 로 «비울 수 있다»(옆 칸에 내용이 남을 때)',
  'grid-line-add.test.mjs :: grdAddLine — 양성대조: 작은 이미지(1KB)는 들어가고 줄 수가 +1 된다',
  'grid-line-add.test.mjs :: pickCellByRects — 칸 «안»은 그 칸을 준다(양성대조)',
  'grid-line-typo.test.js :: U1-c-전제 ★양성대조 — 이 소스 훑기가 «실제로» 파일을 읽고 있다',
  'grid-line-typo.test.js :: U2-a-전제 ★양성대조 — «같은 비교기»가 lineIndex:0 의 변화를 실제로 잡는다',
  'grid-line-typo.test.js :: U4-전제 ★양성대조 — 이 비교가 «다른 필드»는 실제로 갈라 낸다',
  'grid-cell-border.test.js :: B10 ★양성대조 — 겹침 규칙을 걷으면 B5 가 빨개진다',
  'grid-cell-border.test.js :: B8 ★양성대조 — 렌더러에서 테두리 CSS 를 빼면 B2 가 빨개진다',
  'grid-cell-border.test.js :: B9 ★양성대조 — 선 꼴을 solid 로 강등시키면 B4 만 빨개진다(B2 는 초록인 채로)',
  'grid-patchcell-reject.test.js :: P4 ★양성대조 — 검증기를 «뺀» 사본은 ok:true 를 주고 화면은 그대로다',
  'grid-patchcell-reject.test.js :: P8 ★양성대조 — 렌더러가 «새 필드»를 읽기 시작하면 도출이 잡는가',
  /* ★2026-09-24 U-gate — 입구 계약(T-170/175/176/180)의 양성대조 넷. */
  'grid-intake-contract.test.js :: U1-c ★양성대조 — 상한 검사를 «뺀» 사본은 cols 로 20만 자를 그대로 삼킨다',
  'grid-intake-contract.test.js :: U2-c ★양성대조 — 쪽지를 «뗀» 사본은 같은 호출에서 아무 말 없이 지나간다',
  'grid-intake-contract.test.js :: U3-c ★양성대조 — 정렬 명부를 «표 없이» 되돌린 사본에선 오타가 화면으로 새 나간다',
  'grid-intake-contract.test.js :: U5 ★★양성대조 — 계약 함수 «하나»를 무력화하면 네 문이 «같이» 뚫린다',
  'grid-intake-contract.test.js :: U8-d ★양성대조 — 값 잣대를 «뺀» 사본은 gradient 를 받고 옛 배경을 죽인다',
  /* ★2026-09-24 지디 실기 관측 회신 — 「만드는 문」 쪽 양성대조(동작 불변 대조를 겸한다). */
  'grid-intake-contract.test.js :: U10-c ★★동작 불변 ＋ 양성대조 — 말을 «뗀» 사본과 dataset 이 바이트 동일이다',
  /* ★2026-09-25 그리드 이미지 «프레임 안 크롭» — 크롭 가지가 실재했다는 대조. */
  'grid-img-crop.test.js :: K8 ★양성대조 — 렌더러에서 크롭 가지를 떼면 K2 가 빨개진다(그 가지가 실재했다)',
  /* ★2026-09-24 gap 자르기(ⓑ 판정) — 렌더러 무접촉 자물쇠의 양성대조 ＋ 구멍이 실재했다는 대조. */
  'grid-gap-clamp.test.js :: G2-b ★양성대조 — 렌더러를 «좁힌» 사본은 같은 저장본을 «다르게» 그린다',
  'grid-gap-clamp.test.js :: G3 ★양성대조 — 기준판은 gap:999 를 «그대로 저장»한다(구멍이 실재했다)',
  /* ★2026-10-07 G20 원 «안 글자»(현빈) — 내접 정사각형 %가 ★JS 상수와 CSS `.icb-children` ★두 자리에 산다.
     합칠 길이 없어 ★«재는 자»를 세웠고(경고 주석 대신), 그 자가 ★실제로 어긋남을 잡는지의 대조다.
     ⛔지운 것 0 — ★더한 것뿐이다. */
  'grid-circle-text-inset.test.mjs :: I3 ★양성대조 — CSS 쪽 수를 한 글자 바꾸면 I2 가 빨개진다(이 자가 «수»를 실제로 잠근다)',
  /* ★2026-10-07 — S1 의 ★주석 거르개를 ★공용 부품(`_strip-comments.js`)으로 갈면서 세운 대조 ★둘.
     ★까닭: 그 지역 거르개가 ★base 에서 ★이미 ★100줄 눈멀어 있었고(실측 · 첫 줄 grid-block.js:3407),
       S1 의 초록은 ★「괜찮다」가 아니라 ★「안 봤다」였다. ⇒ ★갈면서 ★«눈을 떴음»을 ★대조로 잠근다.
     ⛔지운 것 ★0 — ★더한 것뿐이다(G1 이 그 둘을 ★같이 센다). */
  'grid-rename-residue.test.mjs :: S0 ★양성대조 — 일부러 열어 둔 보간을 templateBalanced 가 거짓으로 읽는다',
  'grid-rename-residue.test.mjs :: S0 ★양성대조 — 옛 지역 제거기를 빨갛게 만들던 두 꼴이 공용 부품에서는 걷힌다',
  /* ★2026-10-07 — K6 의 ★닻을 «식»에서 «이름»으로 갈면서 세운 대조.
     ★까닭: 옛 닻은 ★식을 베낀 문자열이라 ★그 식을 고친 커밋(`7dc54091` T4②)에 ★깨졌고,
       K6 은 ★[전제]에서 멈췄다. ⇒ ★이름 닻으로 갈되 ★「닻이 깨지면 크게 운다」를 ★대조로 잠근다.
     ⛔지운 것 ★0 — ★더한 것뿐이다. */
  'grid-kind-shed.test.js :: K6-pre ★양성대조 ×3 — 선언 닻이 깨지면 «전제»가 크게 운다(조용한 초록 금지)',
  /* ★2026-10-20 1017t1i2 — iconify 아이콘 ★이름에서 ★스타일(접미사)을 떼는 자의 대조.
     ★까닭: ⛔「마지막 하이픈 뒤」로 떼면 `arrow-up-down` 이 ★variant `down` 이 된다(D10 이 그 꼴을 보여 둔다).
       ⇒ ★그 세트의 `suffixes` 명부(API · 세트당 1회 캐시)에 ★있는 접미사만 떼는 것이 참값이고,
         ★이 대조가 ⑴긴 접미사 우선 ⑵명부 밖 꼬리 무시 ⑶못 받으면 variant 를 ★안 적음 셋을 잠근다.
     ⛔지운 것 ★0 — ★더한 것뿐이다. */
  'grid-ifg-icon-pick.test.mjs :: D11 ★양성대조 — ★성한 판은 ★명부에 있는 접미사만 떼낸다',
];

function livePositiveControls() {
  const out = [];
  for (const f of GRID_TESTS) {
    const s = readSrc(path.join(UNIT_DIR, f));
    for (const m of s.matchAll(/\btest\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g)) {
      if (m[2].includes('양성대조')) out.push(`${f} :: ${m[2]}`);
    }
  }
  return out.sort();
}

test('G1 ★명부 — 「양성대조」가 «하나도 사라지지 않았는가»', () => {
  const live = livePositiveControls();
  assert.ok(live.length > 0, '★양성대조를 한 개도 못 찾았다 — 이 축은 아무것도 안 쟀다(파싱이 깨졌다)');
  const gone = POSITIVE_CONTROLS.filter(x => !live.includes(x));
  const added = live.filter(x => !POSITIVE_CONTROLS.includes(x));
  assert.deepEqual([gone, added], [[], []],
    '★grid 검사들의 «양성대조» 명부가 바뀌었다.\n'
    + `  사라짐(${gone.length}): ${gone.join('\n              ') || '-'}\n`
    + `  늘어남(${added.length}): ${added.join('\n              ') || '-'}\n`
    + '  ⇒ 사라졌다면: 넓게 고치다 남의 양성대조를 죽인 것이다. 되살려라.\n'
    + '  ⇒ 늘어났다면: 잘한 것이다 — 이 목록에 «손으로» 더해라(그 손이 한 번은 세게 만든다).');
});

test('G2 ★닻 — 남의 변이 양성대조가 꽂을 «자리»가 아직 소스에 있는가', () => {
  const rows = [];
  for (const f of GRID_TESTS) {
    for (const s of mutationSites(readSrc(path.join(UNIT_DIR, f)))) {
      if (!s.anchor) continue;
      rows.push({ f, anchor: s.anchor, inSrc: RAW.includes(s.anchor) });
    }
  }
  assert.ok(rows.length > 0, '★변이 닻을 한 개도 못 찾았다 — 이 줄은 아무것도 안 쟀다');
  const lost = rows.filter(r => !r.inSrc);
  assert.deepEqual(lost.map(r => `${r.f} :: ${r.anchor.slice(0, 60).replace(/\n/g, '\\n')}`), [],
    '★남의 양성대조가 «꽂을 자리»가 grid-block.js 에서 사라졌다.\n'
    + '  ⇒ 그 검사는 assert.notEqual 로 빨개지긴 하지만, 그 빨강의 뜻은 「구멍이 돌아왔다」가 아니라\n'
    + '     「이 검사가 더는 아무것도 못 잰다」다. 닻을 새 자리로 옮겨 줘라.');
});

test('G3 ★모든 변이 자리가 «주입 실패»를 큰 소리로 말하는가', () => {
  const unguarded = [];
  for (const f of GRID_TESTS) {
    for (const s of mutationSites(readSrc(path.join(UNIT_DIR, f)))) {
      if (!s.guarded) unguarded.push(`${f}:${s.line}`);
    }
  }
  assert.deepEqual(unguarded, [],
    '★변이를 주입하고 «주입됐는지»를 안 보는 자리가 있다 — 닻이 빗나가면 그 양성대조는 «조용히» 초록이 된다:\n  '
    + unguarded.join('\n  '));
});

/** 하위 프로세스로 node --test 를 돌린다. 반환: {code, out}
 *  ⛔★`NODE_TEST_CONTEXT` 를 «반드시» 지운다 — 이 파일 자신이 `node --test` 아래서 도니까
 *    자식이 그 값(child-v8)을 물려받고, 그러면 자식은 «깨진 검사를 돌리고도 exit 0» 을 준다.
 *    실측(2026-09-23): 이 줄이 없을 때 G4 가 빨개졌다 — 즉 G5 는 «언제나 초록»이 될 뻔했다.
 *    이것이 계측기 자가점검을 넣는 이유 그 자체다. */
function runNodeTest(files, cwd = ROOT) {
  const env = { ...process.env, NODE_OPTIONS: '' };
  delete env.NODE_TEST_CONTEXT;
  /* ⛔리포터를 «고정»한다 — node --test 는 TTY 면 spec(`ℹ tests N`), 아니면 TAP(`# tests N`)을
     낸다. 아래 셈 정규식이 한 꼴만 보면 ★CI 에서 「셈을 못 읽었다」로 빨개진다
     (0.9.4 실측: 내 맥은 초록, 맥 CI 는 빨강 — 같은 판이다). */
  const res = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], {
    cwd, encoding: 'utf8', timeout: 180000, env,
  });
  return { code: res.status, out: `${res.stdout || ''}${res.stderr || ''}` };
}

test('G4 ★자가점검 — 이 축의 계측기(하위 프로세스)가 «빨강을 볼 줄 아는가»', () => {
  const f = path.join(os.tmpdir(), `gaps-selfcheck-${process.pid}.test.js`);
  fs.writeFileSync(f, "require('node:test').test('x', () => { require('node:assert').equal(1, 2); });\n");
  try {
    const r = runNodeTest([f], os.tmpdir());
    assert.notEqual(r.code, 0, '★일부러 깨뜨린 검사를 «통과»로 읽는다 — G5 의 초록은 아무 뜻이 없다');
  } finally { fs.unlinkSync(f); }
});

test('G5 ★기존 grid 검사들이 «여전히 전부 통과하는가»(양성대조 포함)', () => {
  assert.ok(GRID_TESTS.length > 0, '★돌릴 grid 검사를 한 개도 못 찾았다');
  const r = runNodeTest(GRID_TESTS.map(f => path.join('tests', 'unit', f)));
  assert.equal(r.code, 0,
    '★grid-block.js 를 고친 뒤 기존 grid 검사 중 빨개진 것이 있다 — «남의 그물»을 같이 끊었다:\n'
    + r.out.split('\n').filter(l => /^not ok|✖|Error|AssertionError|✘/.test(l)).slice(0, 40).join('\n'));

  /* ★래칫 — 기준선 86dce84 실측이자 플래너가 넘긴 수: 245/245.
     ⛔하한(≥)이 아니라 «등호»다(align-btn-ssot.test.mjs 선례). 하한은 까먹어도 초록이라,
       「남의 양성대조를 지우고 초록」이 그대로 지나간다.
     ★이 수와 안 맞으면 «고쳐진 것»이 아니라 «재는 양이 바뀐 것»이다 — 그때 고칠 것은
       이 수가 아니라, 왜 줄었는지(지웠나)·왜 늘었는지(더했나)를 먼저 적는 일이다. */
  /* ★두 꼴을 다 받는다 — 리포터를 위에서 고정했지만, 고정을 누가 떼도 여기서 살아남게. */
  const total = Number((r.out.match(/^(?:ℹ|#) tests (\d+)$/m) || [])[1]);
  const pass = Number((r.out.match(/^(?:ℹ|#) pass (\d+)$/m) || [])[1]);
  assert.ok(Number.isFinite(total) && Number.isFinite(pass), '★하위 프로세스의 셈을 못 읽었다 — 래칫이 헛돈다');
  assert.deepEqual([total, pass], [GRID_BASELINE_TOTAL, GRID_BASELINE_PASS],
    `★기존 grid 검사 수가 기준선(86dce84 → 1017t1i3)의 ${GRID_BASELINE_TOTAL}/${GRID_BASELINE_PASS} 과 다르다 — 지금 ${total}/${pass}.\n`
    + '  줄었다면: 남의 그물을 지웠거나 한 파일이 통째로 안 돌고 있다(그건 초록이 아니라 «안 봤다»다).\n'
    + '  늘었다면: 잘한 것이다 — 이 수를 같이 올려라(그 손이 한 번은 세게 만든다).');
});
