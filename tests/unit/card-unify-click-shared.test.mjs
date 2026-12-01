/* card-unify-click-shared.test.mjs — 79 덧(대성 261202 · srv 재현 C1 3/3 · K2 1/3): 카드 DOM spec 셋(select·clip·panel)의 clickCard 가 세 벌이었다.
 *   panel 판만 «창 가운데로 → 멈춤 → 점 → 그 점이 그 카드인가 단언»이었고 select·clip 은 점만 재고 눌렀다 →
 *   srv(창 1200)에서 아래 줄 가운데 카드(4) 누름 점 y 1145 가 #floating-panel 띠(y 1128~1172)에 먹혀 빨강(수지는 카드 크기가 달라 비켜 감).
 *   ⇒ 한 곳(tests/dom/_card-click.js clickCard)으로 · 누름 점(가운데 x · 아래 1/8 y)·기대·앱 코드 무변. 이 자 = 소스(주석 뗀) 꼴. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
const ROOT = path.join(import.meta.dirname, '..', '..');
const read = (rel) => stripComments(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

test('C1 공용 tests/dom/_card-click.js — 창 가운데로 → waitStableRect → 점(가운데 x · 아래 1/8) → elementFromPoint 단언 → 누름(순서)', () => {
  const p = path.join(ROOT, 'tests/dom/_card-click.js');
  assert.ok(fs.existsSync(p), '공용 카드 누름이 없다 — 세 spec 이 저마다 누른다');
  const s = read('tests/dom/_card-click.js');
  const at = (re) => { const m = re.exec(s); assert.ok(m, `없음: ${re}`); return m.index; };
  const order = [at(/scrollIntoView\(\{ block: 'center'/), at(/waitStableRect\(/), at(/r\.bottom - r\.height \/ 8/), at(/elementFromPoint\(/), at(/page\.mouse\.click\(/)];
  assert.deepEqual([...order].sort((a, b) => a - b), order, '순서가 다르다(스크롤 → 멈춤 → 점 → 단언 → 누름)');
  assert.match(s, /r\.left \+ r\.width \/ 2/, '[지킴] 누름 점 x = 가운데');
});
for (const n of ['select', 'clip', 'panel']) {
  test(`C2 card-unify-${n} — 공용 clickCard 를 쓰고 제 clickCard·점 재기 없음`, () => {
    const s = read(`tests/dom/card-unify-${n}.dom.spec.js`);
    assert.match(s, /require\('\.\/_card-click\.js'\)/, `${n}: 공용 _card-click.js 를 안 쓴다`);
    assert.doesNotMatch(s, /async function clickCard\(/, `${n}: 제 clickCard 가 남았다(세 벌)`);
    assert.doesNotMatch(s, /r\.bottom - r\.height \/ 8/, `${n}: 누름 점을 제가 잰다`);
  });
}
