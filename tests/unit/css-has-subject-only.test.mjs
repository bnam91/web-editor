/* css-has-subject-only.test.mjs — P1.5 ⓗ(261125 · 지디 GO): css/ 전부에서 «:has( 가 든 겹 뒤에 자손·자식·형제 조합자가 오는» 선택자 = 0.
 * 까닭(인텔 S8 실측): `X:has(…) Y` 꼴이 «하나라도» 있으면 크로미움이 :has 무효화를 닻 서브트리 통째로 쓴다 — 드롭마다 그리드 호스트 3274 요소.
 *   캔버스 10 만 지우거나 패널 4 만 지우면 무변 · 14 다 지우면 712(문서 하나로 같이 쓰는 꼴).
 * 고치는 꼴: :has 를 맨 오른쪽(주어) 겹으로 옮기거나 JS 표식 클래스(js/block-drag.js _hmApply · _hovApply).
 * WAIT = C7c 합친 머리 11 줄(아래 명부 머리 주석 · 옛 탑 패널 대기 5 줄은 C7c 로 사라져 걷음). 줄기만 한다: 목록에 없는 새 것 = 빨강 · 목록에 있는데 사라진 것도 빨강(목록에서 지워라). */
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
/* ★C7c 합친 머리 명부 바꿈(대성 승인 · 네갭 가름 /tmp/nk-c7c-unit5.md C1·C2 · 바탕 bcc8e150a)
   — 옛 WAIT 5 줄(editor-props .prop-sec-body · .prop-sec-add ×2 · .prop-type-group ×2)은 C7c 표준 패널 CSS 로 사라짐 → 걷음(C2)
   — 새 11 줄 = 전부 C7c 쪽(merge 부모 ce86d12d8 에 있고 9470 부모 7825f16f6 에 없음 · 실측) → 대기(C1) · 줄 번호 = 합친 머리 bcc8e150a
   ⚠ 성능 줄 따로(지디): 캔버스 쪽 editor-blocks.css:359 .frame-block[data-group] :not(:has(.selected)) :is(…) 는 그리드 호스트 드롭 :has 무효화를 다시 키울 수 있음 */
const WAIT = new Set([
  'css/editor-blocks.css :: .frame-block[data-group="true"]:not(.frame-entered):not(:has(.selected)) :is(.shape-block, .shape-handle)',   // C7c · css/editor-blocks.css:359
  'css/editor-blocks.css :: .table-block .tb-table:not(:has(> thead)) > tbody > tr:first-child > td',   // C7c · css/editor-blocks.css:1571
  'css/editor-blocks.css :: .table-block[data-show-outer-y="false"] .tb-table:not(:has(> thead)) > tbody > tr:first-child > td',   // C7c · css/editor-blocks.css:1612
  'css/editor-blocks.css :: .table-block[data-show-outer-y="false"] .tb-table:not(:has(> thead)) > tbody > tr:first-child',   // C7c · css/editor-blocks.css:1627
  'css/editor-props.css :: .panel-body[data-rp-view="component"]:has(.prop-panel-tabs) > :not(.prop-panel-tabs):not(:has(.prop-panel-tabs)):not(.prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]):not([data-sec-tab="design"]))',   // C7c · css/editor-props.css:136   // ★기대 바뀜(s0pos N3 de12cb4b6 · 고르개 끝 글만 data-sec-tab · 지디 판 261213)
  'css/editor-props.css :: .panel-body:not([data-rp-view="component"]):has(.prop-panel-tabs) > .prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]):not([data-sec-tab="design"])',   // C7c · css/editor-props.css:137   // ★기대 바뀜(s0pos N3 de12cb4b6 · 고르개 끝 글만 data-sec-tab · 지디 판 261213)
  'css/editor-props.css :: .panel-body:not([data-rp-view="component"]):has(.prop-panel-tabs) > .prop-section > .prop-kind-band',   // C7c · css/editor-props.css:138
  'css/editor-props.css :: .fxsh-row .prop-row:has(> .prop-label ~ .prop-label) > .prop-number',   // C7c · css/editor-props.css:166
  'css/editor-props.css :: .prop-row > .prop-label + .prop-align-group:not(:has(> :nth-child(6))):not(:has(> [style*="flex"])) > .prop-align-btn',   // C7c · css/editor-props.css:523
  'css/editor-props.css :: .ui-appearance .ui-s2-main:has(> .prop-chain-btn:last-child) > .ui-s2-cell',   // C7c · css/editor-props.css:1474
  'css/section-bottom-handle.css :: .section-block:has(> .section-bottom-handle.sbh-hz-yield) + .section-block > .section-hitzone',   // C7c · css/section-bottom-handle.css:27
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
/* ★0.9.17 15행 CSS-HAS-INNER-LINT-01(f3 · 지디 270101 B 안) — :has( ) «인자 안» 넓은 꼴: * 로 시작하는 겹(맨 * · *:not(…) 등)이 인자 안 아무 자리에 = 빨.
   까닭: 0.9.16 ⑪ editor-props.css «[style*=display:none] *» 가 위 offenders 로는 안 걸리고 G6 p15(드롭 뒤 스타일 다시 셈 3296 vs 711)에서야 걸림.
   뺌 = :has(> *) 하나만(«빈 칸 아님» 꼴 · 자식 한 겹) · 속성 *= 는 겹 머리가 * 아님 = 안 걸림. 지금 css/ = 0 줄 → 대기 명부 없이 0 지킴. */
function hasArgs(sel) {   // sel 안 :has( … ) 인자들(괄호 짝 맞춤)
  const out = []; let i = 0;
  while ((i = sel.indexOf(':has(', i)) >= 0) { let d = 0, j = i + 4; for (; j < sel.length; j++) { if (sel[j] === '(') d++; else if (sel[j] === ')') { d--; if (!d) break; } } out.push(sel.slice(i + 5, j)); i = j; }
  return out;
}
function relSteps(rel) {   // 상대 선택자 하나 → [조합자, 겹] 열(맨 앞 조합자 없으면 ' ')
  rel = rel.trim().replace(/\s*([>~+])\s*/g, ' $1 ').replace(/\s+/g, ' ');
  const out = []; let comb = ' ';
  for (const x of splitTop(rel, [' ']).filter(Boolean)) { if ('>~+'.includes(x)) { comb = x; continue; } out.push([comb, x]); comb = ' '; }
  return out;
}
export function innerOffenders(css) {
  const bad = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of src.matchAll(/([^{}]+)\{/g)) {
    const head = m[1].trim();
    if (!head || head.startsWith('@')) continue;
    for (let sel of splitTop(head, [','])) {
      sel = sel.trim().replace(/\s+/g, ' ');
      if (!sel.includes(':has(')) continue;
      const wide = hasArgs(sel).flatMap((a) => splitTop(a, [','])).map(relSteps)
        .some((st) => st.some(([c, x], i) => /^\*(?!=)/.test(x) && !(i === 0 && c === '>' && st.length === 1 && x === '*')));
      if (wide) bad.push(sel);
    }
  }
  return bad;
}
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []); }
const found = walk(path.join(ROOT, 'css')).flatMap((f) => offenders(fs.readFileSync(f, 'utf8')).map((s) => `${path.relative(ROOT, f)} :: ${s}`));
const foundInner = walk(path.join(ROOT, 'css')).flatMap((f) => innerOffenders(fs.readFileSync(f, 'utf8')).map((s) => `${path.relative(ROOT, f)} :: ${s}`));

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
test('C3 ★양성·음성대조 — :has 인자 안 넓은 * 를 잡는다 · 좁은 꼴·:has(> *)·인자 밖 * 는 안 잡는다', () => {
  assert.deepStrictEqual(innerOffenders('.a:has([style*="display:none"] *) { x: 1 } .b:has(> .c *:not(.d)) { x: 1 } .e:has(*) { x: 1 }'),
    ['.a:has([style*="display:none"] *)', '.b:has(> .c *:not(.d))', '.e:has(*)']);
  assert.deepStrictEqual(innerOffenders('.a:has(> *) { x: 1 } .b:has([style*="display:none"] .ui-fill) { x: 1 } .c:has(> [x*="y"]) { x: 1 } .d *:has(.e) { x: 1 } /* .f:has(*) { } */'), []);
});
test('C4 css/ 전부 — :has 인자 안 넓은 * = 0', () => {
  assert.deepStrictEqual(foundInner, [], `:has( ) 인자 안 «* 로 시작하는 겹» ${foundInner.length}개 — 좁은 겹(클래스·속성)으로 바꾸거나 JS 표식으로`);
});
