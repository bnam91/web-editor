/* position-std2 — 0.9.14 RP-STD2-MATRIX-B11 Position 손짠 남은 칸(시트 133행 · 다시 잰 표 ~/tp-briefs/out-tp-0914-std2-pos.md)
 *   text X/Y = 부품 positionSectionHTML 몸(같은 id · 값 currentX/Y) · coin = 부품 머리(회전 없음 = 슬라이드 disabled).
 *   annotation dx/dy · chat 프로필 Y = 이미 표준(position-std-rest · std128 W8b) · coin 몸 = 부품 칸 모자람(min/max·title) 옛 그대로.
 *   소스 문자열 단언 — 리팩터로 빨강이면 «표준 부품을 여전히 부르는가»를 보고 패턴을 고쳐라. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { stripComments } = require('./_strip-comments.js');
const src = (f) => stripComments(fs.readFileSync(new URL(`../../js/props/${f}.js`, import.meta.url), 'utf8'));

test('PS1 text Position 몸 = positionSectionHTML(posEl 있음 · X/Y 손짠 0)', () => {
  const s = src('prop-text-template');
  const pos = s.slice(s.indexOf("sec('position'"), s.indexOf("sec('size'"));
  assert.match(pos, /positionSectionHTML\(\{ prefix: 'txt', posEl: \{/, '텍스트 X/Y 가 부품 몸이 아니다');
  assert.doesNotMatch(pos, /id="txt-x-number"|id="txt-y-number"/, 'X/Y 칸을 손으로 짠다');
});

test('PS2 coin Position 머리 = positionHeadToolsHTML(stk-coin · 회전 없음)', () => {
  assert.match(src('prop-sticker'), /positionHeadToolsHTML\(\{ prefix: 'stk-coin', rotCan: false \}\)/, '코인 Position 머리가 부품이 아니다(B13)');
});
