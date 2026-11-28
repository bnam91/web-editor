/* grad-bg-panels — 패널 다섯 칸의 피커에 그라데이션 탭(cpModes gradient) · 재오픈 시드 · 칩 (탑 grad 패널 쪽 · 261127 GO)
 * 까닭: wireColorField 는 onGradient 가 있어야 cpModes 에 gradient 를 넣고(color-picker.js «탭 능력 선언»),
 *   gradientValue 가 있어야 다시 열 때 그라데이션 탭·스탑으로 연다 · colorFieldHTML gradientCss 가 있어야 칩이 그라데이션을 보인다.
 *   그리는 쪽은 앞 커밋들(블럭 1~5)에서 이미 받는다 — 여기는 «고를 수 있게»만.
 * 칸 PN1 다섯 칸(annotation 라벨 · label-group 태그 · chat 왼/오 · modal 배경 · laurel 일괄/칸 잎) 배선에 onGradient·gradientValue
 *    PN2 같은 칸 colorFieldHTML 에 gradientCss
 *    PN3 [음성] 같은 패널의 글자·테두리 색 칸은 단색만(onGradient 없음 — 그리는 쪽이 그라데이션을 못 받는 칸)
 * 양성대조: prop-chat.js 'chb-bg-left' 의 onGradient 를 빼면 PN1 빨강
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sliceCall } from './_slice-block.js';   // 구간 = 공용 균형괄호(SB-16)

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FIELDS = [
  ['js/props/prop-annotation.js', "wireColorField('annot-label-bg'", /idPrefix: 'annot-label-bg'/],
  ['js/props/prop-label-group.js', "wireColorField('lg-item-bg'", /idPrefix: 'lg-item-bg'/],
  ['js/props/prop-chat.js', "wireColorField('chb-bg-left'", /idPrefix: 'chb-bg-left'/],
  ['js/props/prop-chat.js', "wireColorField('chb-bg-right'", /idPrefix: 'chb-bg-right'/],
  ['js/props/prop-modal.js', "wireColorField('mdl-bg'", /idPrefix: 'mdl-bg'/],
  ['js/props/prop-laurel.js', "wireColorField('lrl-all-leaf'", /idPrefix: 'lrl-all-leaf'/],
  ['js/props/prop-laurel.js', 'wireColorField(`lrl-cell-leaf-${ci}`', /idPrefix: `lrl-cell-leaf-\$\{cellIdx\}`/],
];

test('PN1 배경 칸 배선 — onGradient · gradientValue', () => {
  for (const [f, head] of FIELDS) {
    const src = readSrc(ROOT, f);
    assert.ok(src.includes(head), `[전제] ${f} 에 ${head}`);
    const call = sliceCall(src, head);
    assert.match(call, /onGradient\s*:/, `${f} ${head}: onGradient 없음 = 피커 단색만`);
    assert.match(call, /gradientValue\s*:/, `${f} ${head}: 재오픈 시드 없음`);
  }
});

test('PN2 칩 — colorFieldHTML gradientCss', () => {
  for (const [f, , re] of FIELDS) {
    const src = readSrc(ROOT, f);
    const at = src.search(re);
    assert.ok(at > 0, `[전제] ${f} ${re}`);
    const call = sliceCall(src.slice(src.lastIndexOf('colorFieldHTML(', at)), 'colorFieldHTML(');
    assert.match(call, /gradientCss\s*:/, `${f} ${re}: 칩이 그라데이션을 못 보인다`);
  }
});

test('PN3 [음성] 글자·테두리 칸은 단색 그대로', () => {
  for (const [f, head] of [['js/props/prop-annotation.js', "wireColorField('annot-label-border'"], ['js/props/prop-chat.js', "wireColorField('chb-color-left'"], ['js/props/prop-label-group.js', "wireColorField('lg-item-color'"]]) {
    assert.doesNotMatch(sliceCall(readSrc(ROOT, f), head), /onGradient/, `${f} ${head}`);
  }
});
