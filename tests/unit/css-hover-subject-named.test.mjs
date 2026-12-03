/* css-hover-subject-named.test.mjs — P1.5 hover 진입(261125 · 지디 GO): css/ 전부에서 «:hover 또는 .selected 가 든 조상 겹 + 맨 오른쪽(주어) 겹에 이름 없음» 선택자 = 0.
 * 까닭(인텔 ×3 · 태양 hoverowner): `.section-block:hover .section-inner > :first-child::before` 하나가 섹션에 들어올 때마다 섹션 서브트리 통째 재계산
 *   (P10 섹션 자손 1635 · 첫 진입 강제 읽기 23ms → 그 규칙만 끄면 1.3ms · S8 29 → 2.3).
 *   주어 겹에 클래스·id·속성·태그가 없으면(:first-child::before 꼴) 크로미움이 조상 상태 변화를 «그 아래 전부»로 퍼뜨린다.
 * 이름 = 주어 겹에서 의사 클래스·의사 요소를 걷고(:is/:where 안은 남김) . # [ 또는 태그 글자가 남는 것 · `*` 는 이름 아님. */
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
/* WAIT = 이 GO 밖(지디 판단 대기) — 줄기만 한다: 목록 밖 새 것 = 빨강 · 목록에 있는데 사라진 것도 빨강(목록에서 지워라).
   .frame-block.selected * = 고른 프레임 자식 pointer-events 복원(기능 규칙) · 큰 그리드 호스트를 고르면 그 서브트리 통째 재계산이 될 자리. */
const WAIT = new Set([
  'css/editor-blocks.css :: .frame-block.selected *',
  // 12248 ⓐ 판정 ①(대성 261203 ㉮) — 덮개 규칙에 «:not(.selected) 그리드 호스트» 가 들어가 .selected 조상 아래 이름 없는 * 로 잡힘(기능 규칙 · editor-blocks.css 덮개)
  'css/editor-blocks.css :: .frame-block:not(.frame-entered):not([data-text-frame]):not([data-grid-cell]):not(.gd-has-sel):not(.slide-block.sld-unfold .sld-cell):not([data-layout="grid"]:not(.selected)) *:not(.shape-block):not(.shape-handle)',
]);

function splitTop(s, seps) {   // 괄호·따옴표 밖에서만 가른다(css-has-subject-only 와 같은 손)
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
/** 겹에서 의사 클래스·요소를 걷는다 — :is()/:where() 는 속을 남기고 나머지 괄호 꼴(:not·:nth-child·:has …)은 통째로 */
function stripPseudo(comp) {
  let out = '', i = 0;
  while (i < comp.length) {
    if (comp[i] !== ':') { out += comp[i++]; continue; }
    let j = i; while (comp[j] === ':') j++;
    let k = j; while (k < comp.length && /[\w-]/.test(comp[k])) k++;
    const name = comp.slice(j, k);
    if (comp[k] === '(') { let d = 0, e = k; for (; e < comp.length; e++) { if (comp[e] === '(') d++; else if (comp[e] === ')' && --d === 0) break; }
      if (name === 'is' || name === 'where') out += ' ' + comp.slice(k + 1, e) + ' ';
      i = e + 1; } else i = k;
  }
  return out;
}
const named = (comp) => /[.#[]|[a-zA-Z]/.test(stripPseudo(comp));
const trigger = (comp) => /:hover\b/.test(comp) || /\.selected(?![\w-])/.test(comp);
export function offenders(css) {
  const bad = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of src.matchAll(/([^{}]+)\{/g)) {
    const head = m[1].trim();
    if (!head || head.startsWith('@')) continue;
    for (let sel of splitTop(head, [','])) {
      sel = sel.trim().replace(/\s+/g, ' ');
      const comps = splitTop(sel, [' ', '>', '~', '+']).filter((c) => c.trim());
      if (comps.length < 2) continue;
      if (comps.slice(0, -1).some(trigger) && !named(comps[comps.length - 1])) bad.push(sel);
    }
  }
  return bad;
}
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []); }
const found = walk(path.join(ROOT, 'css')).flatMap((f) => offenders(fs.readFileSync(f, 'utf8')).map((s) => `${path.relative(ROOT, f)} :: ${s}`));

test('H0 ★양성대조 — 심은 꼴을 잡는다 · 이름 있는 주어는 안 잡는다', () => {
  assert.deepStrictEqual(offenders('.s:hover .i > :first-child::before, .s.selected .i > :first-child::before { x: 1 }'),
    ['.s:hover .i > :first-child::before', '.s.selected .i > :first-child::before']);
  assert.deepStrictEqual(offenders('.a:hover * { x: 1 } .a.selected > :not(.b) { x: 1 } .a:hover ~ ::after { x: 1 }'), ['.a:hover *', '.a.selected > :not(.b)', '.a:hover ~ ::after']);
  assert.deepStrictEqual(offenders('.a:hover .b::before, .a.selected > :is(.b, .c):first-child, .a:hover > div, .a .b:hover, .selected-x :first-child { x: 1 } /* .a:hover * { } */'), []);
});
test('H1 css/ 전부 — :hover·.selected 조상 아래 이름 없는 주어 0(대기 목록 밖)', () => {
  const extra = found.filter((s) => !WAIT.has(s));
  assert.deepStrictEqual(extra, [], `이름 없는 주어 ${extra.length}개 — 주어 겹에 클래스를 붙여라(조상 상태 변화가 서브트리 통째 재계산이 된다)`);
});
test('H2 대기 목록은 줄기만 — 사라진 것은 목록에서 지워라', () => {
  assert.deepStrictEqual([...WAIT].filter((s) => !found.includes(s)), [], '이미 고쳐진 것이 목록에 남았다');
});
