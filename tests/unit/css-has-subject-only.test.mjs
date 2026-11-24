/* css-has-subject-only.test.mjs — P1.5 ⓗ(261125 · 지디 GO): css/ 전부에서 «:has( 가 든 겹 뒤에 자손·자식·형제 조합자가 오는» 선택자 = 0.
 * 까닭(인텔 S8 실측): `X:has(…) Y` 꼴이 «하나라도» 있으면 크로미움이 :has 무효화를 닻 서브트리 통째로 쓴다 — 드롭마다 그리드 호스트 3274 요소.
 *   캔버스 10 만 지우거나 패널 4 만 지우면 무변 · 14 다 지우면 712(문서 하나로 같이 쓰는 꼴).
 * 고치는 꼴: :has 를 맨 오른쪽(주어) 겹으로 옮기거나 JS 표식 클래스(js/block-drag.js _hmApply · _hovApply).
 * WAIT = 탑 P 갈래 패널 4(editor-props.css) — 탑 줄 요청 중. 줄기만 한다: 목록에 없는 새 것 = 빨강 · 목록에 있는데 사라진 것도 빨강(목록에서 지워라). */
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const WAIT = new Set([
  'css/editor-props.css :: .prop-sec-body > :not([hidden]):not(:has(~ :not([hidden]))) > :not([hidden], [style*="display:none"], [style*="display: none"]):not(:has(~ :not([hidden], [style*="display:none"], [style*="display: none"])))',
  'css/editor-props.css :: .prop-sec-add:has(> input:checked) > .prop-sec-add-plus',
  'css/editor-props.css :: .prop-sec-add:not(:has(> input:checked)) > .prop-sec-add-minus',
  'css/editor-props.css :: .prop-type-group:has(.prop-preset-btn) .prop-preset-btn.prop-type-btn',
  'css/editor-props.css :: .prop-type-group:has(.prop-preset-btn) .prop-preset-btn.prop-type-btn.active',
]);

function splitTop(s, seps) {   // 괄호·따옴표 밖에서만 가른다
  const out = []; let cur = '', d = 0, q = null;
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(' || ch === '[') d++;
    if (ch === ')' || ch === ']') d--;
    if (d === 0 && seps.includes(ch)) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}
export function offenders(css) {
  const bad = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of src.matchAll(/([^{}]+)\{/g)) {
    const head = m[1].trim();
    if (!head || head.startsWith('@')) continue;
    for (let sel of splitTop(head, [','])) {
      sel = sel.trim().replace(/\s+/g, ' ');
      if (!sel.includes(':has(')) continue;
      const comps = splitTop(sel, [' ', '>', '~', '+']).filter((c) => c.trim());
      if (comps.slice(0, -1).some((c) => c.includes(':has('))) bad.push(sel);
    }
  }
  return bad;
}
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []); }
const found = walk(path.join(ROOT, 'css')).flatMap((f) => offenders(fs.readFileSync(f, 'utf8')).map((s) => `${path.relative(ROOT, f)} :: ${s}`));

test('C0 ★양성대조 — 심은 한 줄을 잡는다(자손·자식·형제 · :not(:has) 포함) · 주어 자리는 안 잡는다', () => {
  assert.deepStrictEqual(offenders('.a:has(.b) .c { x: 1 }'), ['.a:has(.b) .c']);
  assert.deepStrictEqual(offenders('.a:not(:has(.b)) > .c, .d:has(> .e) ~ .f { x: 1 }'), ['.a:not(:has(.b)) > .c', '.d:has(> .e) ~ .f']);
  assert.deepStrictEqual(offenders('.a .c:has(.b), .p > .q:has(~ .r:not(:empty)) { x: 1 } /* .a:has(.b) .c { } */'), []);
});
test('C1 css/ 전부 — :has 비주어 자리 0(탑 패널 대기 목록 밖)', () => {
  const extra = found.filter((s) => !WAIT.has(s));
  assert.deepStrictEqual(extra, [], `새 «X:has(…) Y» 꼴 ${extra.length}개 — :has 를 주어 겹으로 옮기거나 JS 표식으로`);
});
test('C2 대기 목록은 줄기만 — 사라진 것은 목록에서 지워라', () => {
  const gone = [...WAIT].filter((s) => !found.includes(s));
  assert.deepStrictEqual(gone, [], '이미 고쳐진 것이 목록에 남았다');
});
