/* strip-runtime-markers-empty-class.test.mjs — 0.9.14 카드 C1(260ee2e2f)이 section-serialize.js stripRuntimeMarkers 에 더한 한 줄의 «행위» 자
 * (지디 261125: «표식을 벗겨서 비게 된 class» 만 지운다 · 원래부터 class="" 인 요소는 손 0 · 벗기기 전 값으로 판단).
 * 저장 바이트가 바뀌는 자리는 하나뿐: 런타임 표식만 있던 요소(카드 칸 cvb-cell-selected · 표 td cell-selected …)의 class 속성이 «없음»이 된다.
 * 피검 함수는 파일에서 «그대로» 떼어 와 가짜 요소에 돌린다(⛔사본 금지 — 떼어 온 몸통을 실행). isRuntimeMarker 도 파일에서 그대로 떼어 온다(RUNTIME_MARKER_RE · RUNTIME_MARKER_CLS 함께). */
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SS = fs.readFileSync(path.join(ROOT, 'js/io/section-serialize.js'), 'utf8');

function fnSource(src, header) {
  const i = src.indexOf(header);
  assert.notStrictEqual(i, -1, `★헤더를 못 찾았다: ${header}`);
  let j = src.indexOf('{', i), depth = 0;
  for (; j < src.length; j++) { if (src[j] === '{') depth++; else if (src[j] === '}') { depth--; if (depth === 0) return src.slice(i, j + 1); } }
  assert.fail(`★몸통이 안 닫힌다: ${header}`);
}
const reSrc = SS.match(/const RUNTIME_MARKER_RE\s*=\s*(\/.*?\/[a-z]*);/);
assert.ok(reSrc, '★RUNTIME_MARKER_RE 를 못 찾았다');
const clsSrc = SS.match(/const RUNTIME_MARKER_CLS\s*=\s*(\[[\s\S]*?\]);/);
assert.ok(clsSrc, '★RUNTIME_MARKER_CLS 를 못 찾았다');
// eslint-disable-next-line no-new-func
const strip = new Function(`const RUNTIME_MARKER_RE = ${reSrc[1]}; const RUNTIME_MARKER_CLS = ${clsSrc[1]};
  ${fnSource(SS, 'function isRuntimeMarker(cls)')}
  ${fnSource(SS, 'function stripRuntimeMarkers(el)')}
  return stripRuntimeMarkers;`)();

function el(cls) {   // class 속성 하나만 흉내 내는 가짜 요소(getAttribute · removeAttribute · classList.remove)
  const a = {}; if (cls !== undefined) a.class = cls;
  return { a,
    getAttribute: (n) => (n in a ? a[n] : null), removeAttribute: (n) => { delete a[n]; },
    classList: { remove: (...cs) => { a.class = String(a.class || '').split(/\s+/).filter((c) => c && !cs.includes(c)).join(' '); } } };
}

test('E0 ★양성대조 — 떼어 온 함수가 표식을 실제로 벗긴다', () => {
  const e = el('foo cvb-cell-selected'); strip(e);
  assert.strictEqual(e.a.class, 'foo');
});
test('E1 표식만 있던 요소 → 벗기면 비므로 class 속성 «없음»(저장 바이트가 바뀌는 유일한 자리)', () => {
  for (const c of ['cvb-cell-selected', 'cell-selected', 'cell-selected  ln-cell-selected']) { const e = el(c); strip(e); assert.ok(!('class' in e.a), `«${c}» → class 속성이 남았다: ${JSON.stringify(e.a)}`); }
});
test('E2 원래부터 class="" 인 요소(표식 없음) → 손 0(class="" 그대로)', () => {
  const e = el(''); strip(e); assert.ok('class' in e.a, '빈 class 가 지워졌다 — 벗기지 않은 요소는 손대면 안 된다'); assert.strictEqual(e.a.class, '');
  const w = el('   '); strip(w); assert.strictEqual(w.a.class, '   ', '공백만 있던 class 도 손 0');
});
test('E3 class 속성이 없던 요소 → 없음 그대로 · 표식 없는 class → 그대로', () => {
  const n = el(undefined); strip(n); assert.ok(!('class' in n.a));
  const k = el('text-block body'); strip(k); assert.strictEqual(k.a.class, 'text-block body');
});
