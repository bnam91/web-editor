/* card-unify-golden-card-scope.test.mjs — 79 지디 결정 ②(261202): C0 card-unify-golden 의 «저장 HTML» 칸도 .canvas-block 아래만 견준다
 *   (R1 card-unify-reopen-bytes 와 같은 범위 · 섹션 껍데기 = 열차 몫 · 골든 다시 뜨기 0). 수지 D2: 5장 cardSame:true · 다름 = 섹션 도구 🔓→svg 뿐.
 *   이 자 = spec 소스(주석 뗀)에서 «저장 HTML» 빨강 줄이 cardPart(공용 tests/dom/_card-part.js)로 견주는지 · Figma JSON·픽셀 줄은 그대로인지. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { stripComments } = require('./_strip-comments.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const src = stripComments(fs.readFileSync(path.join(ROOT, 'tests/dom/card-unify-golden.dom.spec.js'), 'utf8'));
const lineOf = (needle) => src.split('\n').find((l) => l.includes(needle)) || '';

test('G1 «저장 HTML» 칸 = cardPart 로 견줌(.canvas-block 아래만)', () => {
  const l = lineOf('저장 HTML`');
  assert.ok(l, '[전제] 저장 HTML 빨강 줄이 있다');
  assert.match(l, /cardPart\(/, '저장 HTML 을 섹션 통째로 견준다 — 껍데기(열차 🔓→svg)가 카드 빨강으로 샌다');
  assert.match(src, /require\('\.\/_card-part\.js'\)/, '공용 _card-part.js 를 안 쓴다(자 두 벌)');
});
test('G2 Figma JSON·픽셀 칸은 손 0(통째 견줌 그대로)', () => {
  assert.match(lineOf('Figma JSON`'), /figma !== fs\.readFileSync\(fj, 'utf8'\)/);
  assert.match(lineOf('픽셀 ${'), /d\.n !== 0/);
});
test('G3 공용 cardPart — 골든 6장 다 잘라 냄 · div 짝 · 껍데기만 바꾸면 같음 · 카드 속성 하나 바꾸면 다름', () => {
  const p = path.join(ROOT, 'tests/dom/_card-part.js');
  assert.ok(fs.existsSync(p), '[전제] tests/dom/_card-part.js');
  const { cardPart } = require(p);
  const G = path.join(ROOT, 'tests/dom/fixtures/card-unify-golden');
  for (const n of ['default-1x1', 'img-text-3x2', 'label-both', 'overlay-grad', 'lines', 'layers']) {
    const h = fs.readFileSync(path.join(G, `${n}.html`), 'utf8'), c = cardPart(h);
    assert.ok(c && c.startsWith('<div class="canvas-block'), `${n}: 못 잘라 냄`);
    assert.equal((c.match(/<div\b/g) || []).length, (c.match(/<\/div>/g) || []).length, `${n}: div 짝`);
    assert.equal(cardPart(h.replace('🔓</button>', '<svg></svg></button>').replace('data-section="', 'data-section="9')), c, `${n}: 껍데기만 바꿨는데 다르다`);
    assert.notEqual(cardPart(h.replace('data-type="canvas"', 'data-type="canvas" data-x="1"')), c, `${n}: 카드 속성 바뀜을 못 본다`);
  }
});
