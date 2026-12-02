/* card-unify-panel-click-inview.test.mjs — 79 D4(수지 261202 · 760c1a0ee): card-unify-panel P1·P2·P3 빨강 = «창 밖 누름».
 *   안정 기다림 뒤 2×2 카드 = 420×524 · 아래 줄 누름 점(카드 아래 1/8) y 1206~1412 > innerHeight 1200 → elementFromPoint "" · 이벤트가 html 에 떨어짐.
 *   고침 꼴(대성 OK): 누름 점(카드 안 상대 자리 · 아래 1/8)은 그대로 · 누르기 전 그 카드를 창 안으로(scrollIntoView) · 그 점의 elementFromPoint 가 그 카드 안인지 단언.
 *   이 자 = spec 의 clickCard 몸통(주석 뗀 · 여는 { 부터 짝 맞는 } — 고정 창 0)에 셋이 «재기 전» 순서로 있는지. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
function fnBody(src, head) {
  const i = src.indexOf(head);
  assert.notEqual(i, -1, `★${head} 를 못 찾았다`);
  let j = src.indexOf('{', src.indexOf(')', i)), d = 0;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(i, j + 1); }
  assert.fail('★몸통이 안 닫힌다');
}
const src = stripComments(fs.readFileSync(path.join(ROOT, 'tests/dom/_card-click.js'), 'utf8'));   // 79 덧 — panel 의 clickCard 가 공용 _card-click.js 로 옮김(셋이 같이 씀 · 단언 무변)
const body = fnBody(src, 'async function clickCard(');

test('V0 ★전제 — 누름 점 = 카드 가운데 x · 아래 1/8 y 그대로(점 옮기기 0)', () => {
  assert.match(body, /r\.left \+ r\.width \/ 2/);
  assert.match(body, /r\.bottom - r\.height \/ 8/);
});
test('V1 누르기 전 그 카드를 창 안으로(scrollIntoView) — 점을 재기 «전»', () => {
  const s = body.indexOf('scrollIntoView('), m = body.indexOf('r.bottom - r.height / 8');
  assert.notEqual(s, -1, 'clickCard 가 카드를 창 안으로 데려오지 않는다 — 아래 줄 누름 점이 innerHeight 밖(D4 y 1206~1412)');
  assert.ok(s < m, '스크롤이 점을 잰 «뒤» — 옛 좌표로 누른다');
});
test('V2 누를 점의 elementFromPoint 가 그 카드 안인지 단언 — 누르기 «전»', () => {
  const e = body.indexOf('elementFromPoint('), c = body.indexOf('page.mouse.click(');
  assert.notEqual(e, -1, '누를 점이 그 카드인지 안 본다 — 창 밖·가림이면 html 에 떨어져도 모른다');
  assert.ok(e < c, '단언이 누른 «뒤»');
});
