/* s1-shared-parts — 0.9.15 S1 «공용 부품» (지디 261212 · 만든 손 = 네갭 · 시험 손 = 샤샤 · 고침 0)
 *   ① MINUS · SWAP_ICON · MORE_ICON = export(복사 0) — 이름은 안 묶음 · «그 svg 글 그대로를 내보내는 export 가 js/props/_*.js 에 있다»
 *   ② 새 아이콘 일곱(dice·redraw·reset·moveUp·moveDown·endBar·endSlash) = js/props/_helpers.js 한 곳 export · 블럭 파일 정의 0
 *      몸 = srv ~/Downloads/goditor-0915-comp/NEW-ICON-SVG-pos-0915.html ICONS(글자 그대로) · swap = SWAP_ICON 그대로(①)
 *      ★labelOutside·Below·Inside·None = 보류(현빈 14866 ⓑ 미정) — 몸이든 이름이든 js 에 있으면 빨강
 *   ③ Design 라벨 영어(시트 171 DESIGN-LABEL-WORDS-UNIFY-01) — STROKE_STYLES_CSS 보이는 글 = Solid·Dashed·Dotted(값 키 무변)
 *      · Effects 머리 FX_ADD_HEAD_LABEL · Fill 체커 끝 슬롯 aria = 한글 0(0914-KNOWN-ISSUES.md:20 목록 중 소스 상수로 잴 수 있는 것)
 *   ④ 흐림 = aria-disabled 규약(시트 176 DISABLED-TEXT-INPUT-TO-ARIA-01 · 자리 11 = 6db4f8248 grep 으로 맞춤)
 *      글·숫자 칸 <input> 에 네이티브 disabled 0 · prop-grid 흐림 두 곳 el.disabled = true 0 · Fill 색 칸 흐림 pointer-events:none 0(까닭 title 보임)
 *      · 0.9.14 editor.js 맨 글자 가드(_dimPressed)는 그대로 남음
 *   ⛔값을 손으로 적어 견주지 않는 곳: ①의 기준 글 = 바탕 6db4f8248 소스의 그 const 글(아래 REF) — «그대로 export» 를 잰다.
 *   바탕 6db4f8248 = 빨강(①②③④ · ⑤ 지킴 둘은 초록) · 네갭 nk/0915-comp-S1 위에서 초록이 목표. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.js') ? [path.join(dir, d.name)] : []);
const JS = walk('js');
const PROPS_SHARED = JS.filter((f) => /^js[\\/]props[\\/]_[^\\/]+\.js$/.test(f));

/* 모듈을 vm 에 올려 export 값을 «진짜로» 받는다(.js = CJS 로 읽혀 import() 못 함 · import 줄은 걷음 — 머리에서 부르는 것 0 인 공용 파일만)
 *   ★S(261212 · 네갭 301138ad3 위): js/props 안 상대 import({ A, B as C } from './x.js') = 그 파일 export 값을 넣어 줌(_fill-section → _helpers MINUS_ICON_SVG) · 돌림 = 걸린 파일 다시 안 읽음 */
const _EXP = new Map();
function importsOf(rel, src) {
  const inj = {};
  for (const m of src.matchAll(/^import\s*\{([^}]*)\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"]/gm)) {
    const dep = path.join(path.dirname(rel), m[2]);
    if (!fs.existsSync(path.join(ROOT, dep))) continue;
    if (_EXP.get(dep) === null) continue;   // 돌고 있는 중(돌림)
    const x = exportsOf(dep);
    for (const part of m[1].split(',').map((t) => t.trim()).filter(Boolean)) { const [a, b] = part.split(/\s+as\s+/); if (x && a in x) inj[b || a] = x[a]; }
  }
  return inj;
}
function exportsOf(rel) {
  if (_EXP.has(rel)) return _EXP.get(rel);
  _EXP.set(rel, null);
  const x = _exportsOf(rel); _EXP.set(rel, x); return x;
}
function _exportsOf(rel) {
  let src = read(rel);
  const inj = importsOf(rel, src);
  const names = [...src.matchAll(/^export\s+(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  const listed = [...src.matchAll(/^export\s*\{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+as\s+/)).filter((p) => p[0]));
  src = src.replace(/^import[\s\S]*?from\s*['"][^'"]+['"];?/gm, '').replace(/^export\s*\{[^}]*\};?/gm, '').replace(/^export\s+(default\s+)?/gm, '');
  const stub = new Proxy(function () {}, { get: (t, k) => (k === 'readyState' ? 'complete' : k === Symbol.toPrimitive ? () => '' : stub), apply: () => null });   // 머리에서 도는 boot() 류가 DOM 을 만져도 안 죽게(값은 안 씀)
  const ctx = { window: stub, document: stub, navigator: stub, requestAnimationFrame: () => 0, setTimeout: () => 0, console, ...inj };
  const pairs = names.map((n) => [n, n]).concat(listed.map(([a, b]) => [b || a, a])).map(([k, v]) => `${JSON.stringify(k)}: typeof ${v} === 'undefined' ? undefined : ${v}`);   // export { X } from … = 걷은 import 라 없음
  vm.runInNewContext(`${src}\n;globalThis.__x = { ${pairs.join(', ')} };`, ctx, { filename: rel });
  return ctx.__x;
}
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');   // ★S(탑 261212 S-6): 공용 제거기 수입(자기 것 0)

/* ── ① ─────────────────────────────────────────────────────────────── */
const REF = {   // 바탕 6db4f8248 의 그 const 글 그대로(_fill-section.js:14 · _stroke-section.js:330 · :66)
  MINUS: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 6h8"/></svg>',
  SWAP_ICON: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h8M8 2l2 2-2 2M10 8H2M4 6L2 8l2 2"/></svg>',
  MORE_ICON: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M3 1.5v9M9 1.5v9"/><circle cx="3" cy="4" r="1.3" fill="currentColor"/><circle cx="9" cy="8" r="1.3" fill="currentColor"/></svg>',   // ★S(261212): 바탕 _stroke-section.js:66 글 그대로(git show 6db4f8248) — 현재 파일에서 읽던 꼴은 옮긴 뒤 [전제] 빨강
};
const SHARED_EXPORTS = Object.fromEntries(PROPS_SHARED.map((f) => [f, exportsOf(f)]));
for (const [name, svg] of Object.entries(REF)) {
  test(`S1-① ${name} — 그 svg 글 그대로 내보내는 export 가 js/props/_*.js 에 있다`, () => {
    assert.ok(svg, `[전제] ${name} 기준 글을 못 읽음`);
    const hit = Object.entries(SHARED_EXPORTS).flatMap(([f, x]) => Object.entries(x).filter(([, v]) => v === svg).map(([k]) => `${f}:${k}`));
    assert.ok(hit.length >= 1, `${name} export 0 — 지금 const(수출 0)`);
  });
  test(`S1-① ${name} — 복사 0(그 svg 글 = js 안 한 곳)`, () => {
    const at = JS.filter((f) => stripComments(read(f)).includes(svg));
    assert.equal(at.length, 1, `${name} 글 자리 ${JSON.stringify(at)}`);
  });
}

/* ── ② ─────────────────────────────────────────────────────────────── */
const F = 'fill="currentColor" stroke="none"';
const NEW = {   // NEW-ICON-SVG-pos-0915.html ICONS 글자 그대로(${F} 만 풀어 씀)
  dice: `<rect x="2.5" y="2.5" width="11" height="11" rx="2.5"/><circle cx="5.6" cy="5.6" r="1.1" ${F}/><circle cx="8" cy="8" r="1.1" ${F}/><circle cx="10.4" cy="10.4" r="1.1" ${F}/>`,
  redraw: '<path d="M13 8a5 5 0 1 1-1.6-3.7"/><polyline points="11.8,1.8 11.6,4.5 8.9,4.4"/>',
  reset: '<path d="M3 8a5 5 0 1 0 1.6-3.7"/><polyline points="4.2,1.8 4.4,4.5 7.1,4.4"/>',
  endBar: '<path d="M2 8h9.5"/><path d="M12.5 3.5v9"/>',
  endSlash: '<path d="M2 8h9"/><path d="M10 12.5 14 3.5"/>',
};
const A = 'fill="currentColor" stroke="none" opacity=".35"';
const HELD = {   // 보류 넷 — 있으면 빨강
  labelOutside: `<circle cx="8" cy="10" r="3.5"/><rect x="4" y="1.8" width="8" height="2.2" rx="1.1" ${A}/>`,
  labelBelow: `<circle cx="8" cy="6" r="3.5"/><rect x="4" y="12" width="8" height="2.2" rx="1.1" ${A}/>`,
  labelInside: '<path d="M5.4 6.6h5.2M5.4 9.4h3.4"/>',
  labelNone: '<circle cx="8" cy="8" r="4.5"/><path d="M2.5 13.5 13.5 2.5"/>',
};
const HELPERS = SHARED_EXPORTS[path.join('js', 'props', '_helpers.js')];
for (const [key, body] of Object.entries(NEW)) {
  test(`S1-② ${key} — js/props/_helpers.js export 한 곳(svg 몸 그대로)`, () => {
    const hit = Object.entries(HELPERS).filter(([, v]) => typeof v === 'string' && v.includes(body)).map(([k]) => k);
    assert.equal(hit.length, 1, `_helpers.js 에서 ${key} 몸을 담은 export ${JSON.stringify(hit)}`);
    assert.match(HELPERS[hit[0]], /^<svg\b[^>]*viewBox="0 0 16 16"[^>]*>[\s\S]*<\/svg>$/, `${key} = 온 svg(viewBox 16)`);
  });
  test(`S1-② ${key} — 블럭 파일 안 정의 0(몸 글 = js 안 _helpers.js 한 곳)`, () => {
    const fp = body.split(F)[0];   // ★V(261212 · 지디 검토): 소스는 ${F} 를 변수로 쓰므로(DICE_ICON_SVG = _ico(`…${_F}…`)) 첫 덧칠 앞까지 글로 찾음 · F 없는 몸 = 몸 통째 그대로
    const at = JS.filter((f) => stripComments(read(f)).includes(fp));
    assert.deepEqual(at, [path.join('js', 'props', '_helpers.js')]);
  });
}
for (const [key, body] of Object.entries(HELD)) {
  test(`S1-② 보류 ${key} — 몸·이름 다 js 에 0 [지킴]`, () => {
    const at = JS.filter((f) => { const s = stripComments(read(f)); return s.includes(body) || new RegExp(`\\b${key}\\b|\\b${key.replace(/[A-Z]/g, (c) => '_' + c).toUpperCase()}`).test(s); });
    assert.deepEqual(at, [], `보류 아이콘 ${key} 이 들어감`);
  });
}

/* ── ② 덧(지디 261212 S1B 계약 ac6f3d57 OK 덧): ▲▼ = std TRI 채운 삼각 하나(한 뜻 한 아이콘) · MOVE_UP/DOWN 화살 걷음 · 슬라이드 sld-cell-up/down 도 TRI
 *   ★V: moveUp·moveDown 은 위 «있어야» 표에서 빠지고 여기 «없어야» 로 옮김(지디 판정 · 단언 빼기 아님 = 뜻 뒤집힘) */
const GONE = { MOVE_UP_ICON_SVG: '<path d="M8 13V3.5"/><polyline points="4.5,7 8,3.5 11.5,7"/>', MOVE_DOWN_ICON_SVG: '<path d="M8 3v9.5"/><polyline points="4.5,9 8,12.5 11.5,9"/>' };
for (const [name, body] of Object.entries(GONE)) {
  test(`S1-② ${name}(화살) — 이름·몸 다 js 에 0`, () => {
    assert.deepEqual(JS.filter((f) => { const t = stripComments(read(f)); return t.includes(body) || new RegExp(`\\b${name}\\b`).test(t); }), []);
  });
}
const TRI = { up: 'M2 6.5 5 3 8 6.5Z', down: 'M2 3.5 5 7 8 3.5Z' };   // 8910 std v1.3 component_std.js TRI(2c7be2a27 :186) 그대로
for (const [dir, d] of Object.entries(TRI)) {
  test(`S1-② TRI ${dir} — 정의 한 곳(js/props 공용 _*.js export)`, () => {
    const at = JS.filter((f) => stripComments(read(f)).includes(`d="${d}"`) || stripComments(read(f)).includes(d));
    assert.equal(at.length, 1, `TRI ${dir} 자리 ${JSON.stringify(at)}`);
    assert.ok(PROPS_SHARED.includes(at[0]), `공용 파일 아님 ${at[0]}`);
    assert.ok(Object.values(SHARED_EXPORTS[at[0]]).some((v) => typeof v === 'string' && v.includes(d)), 'export 값에 TRI 몸');
  });
}
test('S1-② 슬라이드 sld-cell-up/down = TRI(공용 export 불러 씀) · 글자 화살 ↑↓ 0', () => {
  const src = read('js/props/prop-slide.js');
  const tags = [...src.matchAll(/<button[^>]*sld-cell-(up|down)[^]*?<\/button>/g)].map((m) => [m[1], m[0]]);
  assert.equal(tags.length, 2, '[전제] 단추 둘');
  const imp = new Map();
  for (const m of src.matchAll(/^import\s*\{([^}]*)\}\s*from\s*['"](\.\/_[^'"]+)['"]/gm)) {
    const x = SHARED_EXPORTS[path.join('js', 'props', m[2].replace('./', ''))] || {};
    for (const part of m[1].split(',').map((t) => t.trim()).filter(Boolean)) { const [a, b] = part.split(/\s+as\s+/); imp.set(b || a, x[a]); }
  }
  for (const [dir, tag] of tags) {
    assert.doesNotMatch(tag, /[↑↓▲▼]/, `${dir} 글자 화살`);
    const used = [...tag.matchAll(/\$\{\s*([A-Za-z_$][\w$]*)/g)].map((m) => imp.get(m[1])).filter((v) => typeof v === 'string' || typeof v === 'function');
    const svg = used.map((v) => (typeof v === 'function' ? v(dir === 'up') : v)).join('');
    assert.ok(svg.includes(TRI[dir]), `${dir} 단추에 TRI ${dir} 없음`);
  }
});

/* ── ③ ─────────────────────────────────────────────────────────────── */
const HANGUL = /[ㄱ-ㆎ가-힣]/;
test('S1-③ STROKE_STYLES_CSS 보이는 글 = Solid · Dashed · Dotted(값 키 solid·dashed·dotted 무변)', () => {
  const x = JSON.parse(JSON.stringify(SHARED_EXPORTS[path.join('js', 'props', '_stroke-section.js')].STROKE_STYLES_CSS));   // vm 쪽 배열 = 다른 realm → deepEqual 전에 옮김
  assert.deepEqual(x.map(([v]) => v), ['solid', 'dashed', 'dotted'], '[전제] 값 키');
  assert.deepEqual(x.map(([, t]) => t), ['Solid', 'Dashed', 'Dotted']);
});
test('S1-③ Effects 머리 FX_ADD_HEAD_LABEL = 한글 0', () => {
  const m = /export const FX_ADD_HEAD_LABEL = '([^']*)'/.exec(read('js/effects-registry.js'));
  assert.ok(m, '[전제] FX_ADD_HEAD_LABEL 상수');
  assert.doesNotMatch(m[1], HANGUL, `지금 «${m[1]}»`);
});
test('S1-③ Fill 체커 끝 슬롯 aria-label = 한글 0', () => {
  const f = SHARED_EXPORTS[path.join('js', 'props', '_fill-section.js')].checkerToneEndSlotHTML;
  assert.equal(typeof f, 'function', '[전제] checkerToneEndSlotHTML export');
  for (const dark of [false, true]) {
    const aria = /aria-label="([^"]*)"/.exec(f({ id: 'x', dark }))?.[1] ?? '';
    assert.doesNotMatch(aria, HANGUL, `dark=${dark} aria «${aria}»`);
  }
});

/* ── ④ ─────────────────────────────────────────────────────────────── */
test('S1-④ 글·숫자 칸 <input type=text|number> 에 네이티브 disabled 0(js/props · 시트 176 자리 9)', () => {
  const bad = [];
  for (const f of JS.filter((p) => p.startsWith(path.join('js', 'props')))) {
    const s = read(f);
    for (const m of s.matchAll(/<input\b[^>]*>/g)) {
      const tag = m[0];
      if (!/type="(text|number)"/.test(tag)) continue;
      if (/(?<=[\s'"`])disabled\b(?!\s*\?)/.test(tag.replace(/aria-disabled="[^"]*"/g, ''))) bad.push(`${f}:${s.slice(0, m.index).split('\n').length}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('S1-④ prop-grid 흐림(grdDim) 두 곳 = el.disabled = true 0(aria-disabled 만)', () => {
  const lines = read('js/props/prop-grid.js').split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /\bel\.dataset\.grdDim\s*=/.test(l));   // ★V(261212): 흐림 줄 = el.dataset.grdDim 쓰는 줄(aria 를 setFieldOff 로 옮겨도 잡힘)
  assert.ok(lines.length >= 2, `[전제] 흐림 줄 ${lines.length}`);
  assert.deepEqual(lines.filter(([, l]) => /\bel\.disabled\s*=\s*true/.test(l)).map(([n]) => `prop-grid.js:${n}`), []);
  assert.deepEqual(lines.filter(([, l]) => !/setAttribute\('aria-disabled', 'true'\)|setFieldOff\(el, true\)/.test(l)).map(([n]) => `prop-grid.js:${n}`), [], '흐림 줄 = aria-disabled(직접 또는 setFieldOff)');
});
test('S1-④ setFieldOff(글 칸, true) = readOnly + aria-disabled · 네이티브 disabled 0 (덧 · 261212)', () => {
  const H = SHARED_EXPORTS[path.join('js', 'props', '_helpers.js')];
  if (typeof H.setFieldOff !== 'function') return;   // 이 함수를 안 쓰는 고침이면 위 줄 단언이 잰다
  for (const type of ['text', 'number']) {
    const at = {}; const el = { tagName: 'INPUT', type, disabled: false, readOnly: false, setAttribute(k, v) { at[k] = v; }, removeAttribute(k) { delete at[k]; }, getAttribute(k) { return at[k] ?? null; } };
    H.setFieldOff(el, true);
    assert.deepEqual([el.disabled, el.readOnly, at['aria-disabled']], [false, true, 'true'], type);
  }
});
test('S1-④ Fill 색 칸 흐림 = pointer-events:none 0(까닭 title 보임 · editor-props.css)', () => {
  const css = read('css/editor-props.css');
  const bad = [...css.matchAll(/([^{}]*\.prop-color-field\[aria-disabled="true"\][^{}]*)\{([^}]*)\}/g)].filter((m) => /pointer-events\s*:\s*none/.test(m[2]))
    .filter((m) => m[1].split(',').some((sel) => /\.prop-color-field\[aria-disabled="true"\]\s*$/.test(sel.trim()))).map((m) => m[1].trim().slice(-80));   // ★V(261212 · 지디 검토): 칸 «자체» 만(안쪽 input·button 막음은 칸 hover = title 보임 그대로)
  assert.deepEqual(bad, []);
});
test('S1-④ 0.9.14 editor.js 맨 글자 가드(_dimPressed) 그대로 [지킴]', () => {
  const s = read('js/editor.js');
  assert.match(s, /let _dimPressed = false;/);
  assert.match(s, /if \(!e\.altKey && _dimPressed\) return;/);
});

/* ── ③ 덧 K2(대성 261212 · 정한 것 둘로 풂): 칠 없음 힌트 줄 = 331 걷힘 그대로 · 머리 ＋ / − = Add fill · Remove fill(LABEL-EN-X-RULING «Add/Remove block fill» 꼴) ── */
const FILL = SHARED_EXPORTS[path.join('js', 'props', '_fill-section.js')];
test('S1-③ K2 Fill 머리 ＋(칠 없음) aria-label·title = «Add fill»', () => {
  const h = FILL.fillHeadToolsHTML({ prefix: 'k2', on: false });
  assert.match(h, /id="k2-add"/, '[전제] ＋ 단추');
  assert.equal(/aria-label="([^"]*)"/.exec(h)[1], 'Add fill');
  assert.equal(/title="([^"]*)"/.exec(h)[1], 'Add fill');
});
test('S1-③ K2 Fill 줄 − aria-label·기본 title = «Remove fill»', () => {
  const h = FILL.fillSectionHTML({ prefix: 'k2', colorHtml: '<div class="prop-color-field"></div>' });
  const tag = /<button[^>]*id="k2-remove"[^>]*>/.exec(h)?.[0];
  assert.ok(tag, '[전제] − 단추');
  assert.equal(/aria-label="([^"]*)"/.exec(tag)[1], 'Remove fill');
  assert.equal(/title="([^"]*)"/.exec(tag)[1], 'Remove fill');
});
test('S1-③ K2 칠 없음 힌트 줄(.ui-fill-none) 0 — 331 걷힘 그대로 [지킴]', () => {
  for (const on of [false, true]) assert.doesNotMatch(FILL.fillSectionHTML({ prefix: 'k2', on, colorHtml: '<div class="prop-color-field"></div>' }) + FILL.fillHeadToolsHTML({ prefix: 'k2', on }), /ui-fill-none|칠 없음/, `on=${on}`);
});

/* ── ③ 덧 X(지디 261212 XREVIEW-QA-S1 · 엇갈림 정리 최종): 보이는 글·aria 한글 다섯 = S1 몫 · 까닭 title 문장 = 한국어 허용(셈 밖) ── */
const noKo = (rel, words) => { const t = stripComments(read(rel)); return words.filter((w) => t.includes(w)); };
test('S1-③ X1 Fill 눈 단추 aria = Hide / Show(«숨기기·보이기» 0)', () => {
  const FL = SHARED_EXPORTS[path.join('js', 'props', '_fill-section.js')];
  const eye = (hidden) => /<button[^>]*id="x1-eye"[^>]*>/.exec(FL.fillSectionHTML({ prefix: 'x1', hidden, hiddenWhy: '', colorHtml: '<div class="prop-color-field"></div>' }))?.[0];   // ★S(261212): hiddenWhy 기본값이 있으면 숨김 상태가 안 섬 → '' 로 산 눈
  assert.ok(eye(false), '[전제] 눈 단추');
  assert.deepEqual([/aria-label="([^"]*)"/.exec(eye(false))[1], /aria-label="([^"]*)"/.exec(eye(true))[1]], ['Hide', 'Show']);
  const t = stripComments(read('js/props/_fill-section.js')).replace("hiddenWhy = '숨기기 — 곧 지원'", '');   // ★S(261212): 막힌 눈 까닭 title 기본 문장 = 한국어 허용(지디) → 셈 밖
  assert.deepEqual(['보이기', '숨기기'].filter((w) => t.includes(w)), [], '마크업·배선이 다는 aria 다(빈 칠 줄 눈 포함)');
});
test('S1-③ X2 Stroke 더보기·팝오버 = «Stroke settings»(«Stroke 설정» 0)', () => {
  assert.deepEqual(noKo('js/props/_stroke-section.js', ['Stroke 설정']), []);
  assert.ok(stripComments(read('js/props/_stroke-section.js')).includes('Stroke settings'));
});
test('S1-③ X3 Stroke 끝점 고르개 = «Start point» · «End point»(«시작점·끝점» 0)', () => {
  assert.deepEqual(noKo('js/props/_stroke-section.js', ['시작점', '끝점']), []);
  const t = stripComments(read('js/props/_stroke-section.js'));
  assert.ok(t.includes('Start point') && t.includes('End point'));
});
test('S1-③ X4 카드·문서 글자 크기 라벨 = «Title size» · «Description size»(«제목 크기·설명 크기» 0)', () => {
  assert.deepEqual(['js/props/prop-simple-card.js', 'js/props/prop-cert.js'].flatMap((f) => noKo(f, ['제목 크기', '설명 크기']).map((w) => `${f}:${w}`)), []);
  const t = stripComments(read('js/props/prop-simple-card.js'));
  assert.ok(t.includes('Title size') && t.includes('Description size'));
});
test('S1-③ X5 Effects 머리 «＋ 효과» 고르개 title = 한글 0(«고른 효과가 추가된다» 0)', () => {
  assert.deepEqual(['js/effects-registry.js', 'js/props/prop-shape.js'].flatMap((f) => noKo(f, ['고른 효과가 추가된다']).map((w) => `${f}:${w}`)), []);
  const tl = [...stripComments(read('js/effects-registry.js')).matchAll(/id="\$\{P\}-fx-add"[^>]*title="([^"]*)"|title="([^"]*)"[^>]*aria-label="Add effect"/g)].map((m) => m[1] ?? m[2]);
  assert.ok(tl.length >= 1, '[전제] fx-add title');
  assert.deepEqual(tl.filter((t) => HANGUL.test(t)), []);
});
test('S1-③ X6 Stroke 팝오버 × aria = «Close»(«닫기» 0 · 지디 261212 merge 전 덧)', () => {
  const t = stripComments(read('js/props/_stroke-section.js'));
  const x = /<button[^>]*class="[^"]*ui-stroke-pop-close[^"]*"[^>]*>/.exec(t)?.[0];
  assert.ok(x, '[전제] × 단추');
  assert.equal(/aria-label="([^"]*)"/.exec(x)?.[1], 'Close');
  assert.doesNotMatch(t, /aria-label="닫기"|title="닫기"/);
});

test('S1-④ 덧 글·숫자 칸에 문자열로 끼워 넣는 네이티브 disabled 0(_layout ph «Hug» · .replace 로 칸 id 뒤 덧)', () => {
  /* 지수 DOM 261212: _layout-section.js:45 ph(` placeholder="Hug" … disabled title=…`) · prop-asset.js:190 .replace('id="…-num"', `… disabled title=…`) —
     <input> 태그 밖 문자열로 붙어 위 ④(태그 글 읽기)가 못 봄 → 꼴 둘만 좁게 셈(색 칸 type=color disabled = 허용 · JS 이름 ${disabled ?} 셈 밖) */
  const bad = [];
  for (const f of JS.filter((p) => p.startsWith(path.join('js', 'props')))) {
    stripComments(read(f)).split('\n').forEach((l, i) => {
      const A = /placeholder="(?:Hug|Mixed|auto)"[^`'\n]*?(?<![-\w$])disabled\b(?!\s*[?=])/.test(l);
      const B = /\.replace\(\s*'id="[^"]*-(?:num|number|hex)"'/.test(l) && /(?<![-\w$])disabled\b(?!\s*[?=])/.test(l.replace(/aria-disabled="[^"]*"/g, ''));
      if (A || B) bad.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, []);
});

/* ── S1 덧(지디 261212 · train 90b1fd0d4 뒤 범위 빠짐 한글 둘): 칠 접기 단추 aria «Collapse fill» · 그래프 그림자 줄 라벨 «Shadow» ── */
test('S1-③ X7 Fill 접기·펼치기 단추 aria «Collapse fill / Expand fill» · title «Collapse / Expand»(«Fill 접기·펼치기» 0)', () => {
  const FL = SHARED_EXPORTS[path.join('js', 'props', '_fill-section.js')];
  const on = FL.fillHeadToolsHTML({ prefix: 'x7', on: true, std: true });
  assert.match(on, /id="x7-toggle"/, '[전제] 접기 단추');
  /* ★V(지디 261212 X7 최종 · 공통 법): title = 짧게(Collapse / Expand) · aria = 동사 + 대상(Collapse fill / Expand fill) — 옛 단언 title «Collapse fill» 갈음 */
  assert.deepEqual([/aria-label="([^"]*)"/.exec(on)?.[1], /title="([^"]*)"/.exec(on)?.[1]], ['Collapse fill', 'Collapse']);
  const off = FL.fillHeadToolsHTML({ prefix: 'x7', on: false, std: true, offToggle: true });
  assert.match(off, /aria-expanded="false"/, '[전제] 접힌 토글(펼치기) 단추');
  assert.deepEqual([/aria-label="([^"]*)"/.exec(off)?.[1], /title="([^"]*)"/.exec(off)?.[1]], ['Expand fill', 'Expand']);
  assert.deepEqual(['Fill 접기', 'Fill 펼치기'].filter((w) => stripComments(read('js/props/_fill-section.js')).includes(w)), [], '마크업·배선(펼침 바뀔 때 다는 aria) 다');
});
test('S1-③ X8 그래프 원형 그림자 줄 라벨 = «Shadow»(«그림자» 0)', () => {
  const t = stripComments(read('js/props/prop-graph.js'));
  assert.doesNotMatch(t, /<span class="prop-label">그림자<\/span>/);
  assert.match(t, /<span class="prop-label">Shadow<\/span>/);
});
test('S1-③ X9 에셋 «어두운 막» 엔드슬롯(asset-overlay-toggle) aria «Dark overlay» · title «Overlay»(지디 261212 · 한글 0)', () => {
  const t = stripComments(read('js/props/prop-asset.js'));
  const m = /<button[^>]*id="asset-overlay-toggle"[^>]*>([\s\S]*?)<\/button>/.exec(t);
  assert.ok(m, '[전제] asset-overlay-toggle 단추');
  const tag = m[0].slice(0, m[0].indexOf('>') + 1);
  assert.deepEqual([/aria-label="([^"]*)"/.exec(tag)?.[1], /title="([^"]*)"/.exec(tag)?.[1]], ['Dark overlay', 'Overlay']);
  assert.doesNotMatch(m[0].replace(/<svg[\s\S]*<\/svg>/, ''), /[ㄱ-ㆎ가-힣]/, '단추 마크업 한글 0');
});

/* ── S1-add 덧(지디 261212 S1 실클릭 판정 · revert 0): ① Padding 끌기 title ② 패딩 칸 aria ③ Stroke 면별 셋째 Custom · 일반 = aria 가 id 꼴이면 빨 ── */
const LAY = SHARED_EXPORTS[path.join('js', 'props', '_layout-section.js')];
const padHTML = () => LAY.layoutPadSlotHTML({ xId: 'ppx', yId: 'ppy', x: 4, y: 6, max: 120 });
test('S1-③ X10 Padding 끌기 아이콘 title «Padding · drag to change»(«— 좌우로 끌면 바뀐다» 0 · 하나 꼴)', () => {
  const h = padHTML();
  const tl = (id) => new RegExp(`id="${id}-scrub"[^>]*title="([^"]*)"|title="([^"]*)"[^>]*id="${id}-scrub"`).exec(h)?.slice(1).find(Boolean);
  assert.equal(tl('ppx'), 'Padding · drag to change');
  const ty = tl('ppy');
  assert.ok(ty && / · drag to change$/.test(ty) && !HANGUL.test(ty), `둘째 칸 끌기 title «${ty}»(같은 꼴 · 한글 0)`);
  assert.doesNotMatch(h, /좌우로 끌면 바뀐다/);
});
test('S1-③ X11 패딩 두 칸 aria = «Horizontal padding» · «Vertical padding»(칸 키 «layout-pad-y» 샘 0)', () => {
  const ar = [...padHTML().matchAll(/<input[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(ar, ['Horizontal padding', 'Vertical padding']);
});
test('S1-③ X12 Stroke 면별 프리셋 셋째(custom) 낱말 = «Custom»(«사용자» 0)', () => {
  const t = stripComments(read('js/props/_stroke-section.js'));
  assert.equal(/\['custom',\s*'([^']*)'/.exec(t)?.[1], 'Custom');
});
test('S1-③ X13 일반 — 공용 Layout 부품이 낸 aria-label 에 id 꼴(소문자-하이픈) 0', () => {
  const outs = [
    padHTML(),
    LAY.layoutPadSlotHTML({ xId: 'q1', x: 0, chainId: 'qc', chainOn: false }),
    LAY.layoutPadSlotHTML({ allId: 'q2', all: 3 }),
    LAY.layoutPadSlotHTML({ yId: 'q3', y: 2 }),
    LAY.layoutPadSlotHTML({ na: '없음' }),
  ];
  const bad = outs.flatMap((h) => [...h.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).filter((a) => /^[a-z0-9]+(-[a-z0-9]+)+$/.test(a)));
  assert.deepEqual(bad, []);
});

/* ── S1-add 덧 넷 더(지디 미카사 16~30 판정 261212): ② Effects 고르개 값 · ③ 절 접기 aria · ④ 체커 줄·VAR 이름 ── */
test('S1-③ X14 Effects 고르개 값(registerFxType label) = 한글 0 · «반사» → Reflection · «그림자» → Drop shadow', () => {
  const labs = JS.filter((f) => /^js[\\/]effects-[^\\/]+\.js$/.test(f)).flatMap((f) => [...stripComments(read(f)).matchAll(/^\s*label:\s*'([^']*)'/gm)].map((m) => [path.basename(f), m[1]]));
  assert.ok(labs.length >= 8, `[전제] 효과 식구 label ${labs.length}`);
  assert.deepEqual(labs.filter(([, l]) => HANGUL.test(l)), [], '한글 label');
  const by = Object.fromEntries(labs);
  assert.deepEqual([by['effects-reflect.js'], by['effects-shadow.js']], ['Reflection', 'Drop shadow']);
});
test('S1-③ X15 절 접기 단추(foldToggleHTML) — 펼침 aria «Collapse fill»·«Collapse position» title «Collapse» / 접힘 «Expand …»·«Expand»', () => {
  const H = SHARED_EXPORTS[path.join('js', 'props', '_helpers.js')];
  const at = (h) => [/aria-label="([^"]*)"/.exec(h)?.[1], /(?<![-\w])title="([^"]*)"/.exec(h)?.[1]];   // ★S: data-fold-title= 안 «title=» 를 안 잡게(앞이 - 면 거름)
  assert.deepEqual(at(H.foldToggleHTML({ forId: 'f', title: 'Fill', open: true })), ['Collapse fill', 'Collapse']);
  assert.deepEqual(at(H.foldToggleHTML({ forId: 'f', title: 'Position', open: true })), ['Collapse position', 'Collapse']);
  assert.deepEqual(at(H.foldToggleHTML({ forId: 'f', title: 'Fill', open: false })), ['Expand fill', 'Expand']);
  assert.doesNotMatch(stripComments(read('js/props/_helpers.js')), /'접기'|'펼치기'| 접기'| 펼치기'/, '배선이 다시 다는 접기·펼치기 한글 0');
});
test('S1-③ X16 체커 줄 라벨 «Checker» · 버튼 «Hide checker»(«체커»·«체크 배경 끄기» 0)', () => {
  const files = ['js/props/prop-asset.js', 'js/props/prop-frame.js', 'js/props/prop-section.js'];
  const bad = files.flatMap((f) => { const t = stripComments(read(f)).replace(/pushHistory\?\.\([^)]*\)/g, ''); return ['>체커<', '체크 배경 끄기'].filter((w) => t.includes(w)).map((w) => `${f}:${w}`); });
  assert.deepEqual(bad, []);
  assert.match(stripComments(read('js/props/prop-frame.js')), /Hide checker/);
  assert.ok(files.every((f) => />Checker</.test(stripComments(read(f)))), '세 패널 줄 라벨 Checker');
});
test('S1-③ X17 색 변수 칩 이름 = Primary · Secondary · Accent(«메인·보조·강조» 0)', () => {
  const m = /const VAR_LABELS = \{([^}]*)\}/.exec(stripComments(read('js/props/color-var-chips.js')));
  assert.ok(m, '[전제] VAR_LABELS');
  const kv = Object.fromEntries([...m[1].matchAll(/(\w+):\s*'([^']*)'/g)].map((x) => [x[1], x[2]]));
  assert.deepEqual([kv.primary, kv.secondary, kv.accent], ['Primary', 'Secondary', 'Accent']);
});
test('S1-③ X18 Stroke 끝점 맞바꿈(ends-swap) title «Swap» · aria «Swap start and end»(지디 ends-swap 공통 법 · title 짧게)', () => {
  const t = stripComments(read('js/props/_stroke-section.js'));
  const tag = /<button[^>]*class="[^"]*ui-ends-swap[^"]*"[^>]*>/.exec(t)?.[0];
  assert.ok(tag, '[전제] ends-swap 단추');
  assert.deepEqual([/aria-label="([^"]*)"/.exec(tag)?.[1], /(?<![-\w])title="([^"]*)"/.exec(tag)?.[1]], ['Swap start and end', 'Swap']);
});

/* ── S1-add 덧 셋(지디 261212 · QUEUE ★): 아이콘 단추 title 짧게 · aria 동사+대상 ── */
const btnAt = (rel, idRe) => { const t = stripComments(read(rel)); const tag = new RegExp(`<button[^>]*id="${idRe}"[^>]*>`).exec(t)?.[0]; return tag ? [/aria-label="([^"]*)"/.exec(tag)?.[1], /(?<![-\w])title="([^"]*)"/.exec(tag)?.[1]] : null; };
test('S1-③ X19 그림자 줄 지우기(row-del) title «Remove» · aria «Remove shadow»', () => {
  const r = btnAt('js/effects-shadow.js', "\\$\\{_rowId\\(P, i, 'row-del'\\)\\}");
  assert.ok(r, '[전제] row-del 단추');
  assert.deepEqual(r, ['Remove shadow', 'Remove']);
});
test('S1-③ X20 표 칸 배경 지우기(tblc-bg-clear) title «Clear» · aria «Clear cell fill»', () => {
  const r = btnAt('js/props/prop-table-cell.js', 'tblc-bg-clear');
  assert.ok(r, '[전제] tblc-bg-clear 단추');
  assert.deepEqual(r, ['Clear cell fill', 'Clear']);
});
test('S1-③ X21 페이지 칼럼 단추(page-grid-opts-btn) title «Columns» · aria «Columns and gutter»', () => {
  const r = btnAt('js/props/prop-page.js', 'page-grid-opts-btn');
  assert.ok(r, '[전제] page-grid-opts-btn 단추');
  assert.deepEqual(r, ['Columns and gutter', 'Columns']);
});

/* ── 미카사 CMP ❌ Stroke(지디 23:4x · 대성 ③ CAP·ENDS 덧): Stroke 라벨·값 영어 — 낱말 준 것만 같음 단언 · CAP·ENDS = 한글 0(낱말 = 8910 Stroke 시안 · 네갭) ── */
const STK = () => stripComments(read('js/props/_stroke-section.js'));
test('S1-③ X22 Stroke 위치·굵기 칸 = «Position»·«Weight»(라벨·aria·title) · 위치 값 Inside/Center/Outside', () => {
  const t = STK();
  assert.match(t, /<span>Position<\/span><select[^>]*aria-label="Position"/, '위치 칸 라벨·aria');
  assert.match(t, /<span>Weight<\/span><div class="prop-icon-input"[^>]*><span class="prop-xy-label" title="Weight">/, '굵기 칸 라벨·끌기 title');
  const al = /export const STROKE_ALIGNS = Object\.freeze\(\[([^\n]*)\]\);/.exec(t)?.[1] ?? '';
  assert.deepEqual([...al.matchAll(/\['(\w+)', '([^']*)'\]/g)].map((m) => m[2]), ['Inside', 'Center', 'Outside']);
});
test('S1-③ X23 Stroke 팝오버 — 꺾임 Miter/Bevel/Round · «Miter angle» · 면별 단추 «Per-side weight»', () => {
  const t = STK();
  const jn = /const JOIN_OPTS = \[([^\n]*)\];/.exec(t)?.[1] ?? '';
  assert.deepEqual([...jn.matchAll(/\['(\w+)', '([^']*)'/g)].map((m) => m[2]), ['Miter', 'Bevel', 'Round']);
  assert.match(t, /num\('stroke-miter', 'Miter angle'/);
  const sb = /<button[^>]*ui-stroke-sides-btn[^>]*>/.exec(t)?.[0] ?? '';
  assert.ok(sb, '[전제] 면별 단추');
  assert.match(sb, /aria-label="Per-side weight"/);
  assert.doesNotMatch(sb, /[ㄱ-ㆎ가-힣]/, '면별 단추 한글 0');
});
test('S1-③ X24 Stroke 끝 모양(CAP)·끝점(ENDS) 값 = 한글 0(낱말 = 8910 Stroke 시안 · 네갭)', () => {
  const t = STK();
  const cap = [.../const CAP_OPTS = \[([^\n]*)\];/.exec(t)?.[1]?.matchAll(/\['(\w+)', '([^']*)'/g) ?? []].map((m) => m[2]);
  const ends = [.../export const STROKE_ENDS = Object\.freeze\(\[([^\n]*)\]\);/.exec(t)?.[1]?.matchAll(/\['([\w-]+)', '([^']*)'\]/g) ?? []].map((m) => m[2]);
  assert.ok(cap.length === 3 && ends.length >= 5, `[전제] CAP ${cap.length} · ENDS ${ends.length}`);
  assert.deepEqual([...cap, ...ends].filter((x) => HANGUL.test(x)), []);
});
