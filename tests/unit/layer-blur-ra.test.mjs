/* layer-blur-ra — 172 (라)+ⓒ 배선 자리(소스) · DOM 짝 = tests/dom/layer-blur-ra.dom.spec.js
 * 카드에 «원본 숨김» 체크 0 · 옛 가림(data-redact)이면 한 줄 «옛 가림 — 내보낼 때 원본 빠짐» + [흐림으로 바꾸기]
 * ＋ 고르기 = 흐림(hide:false) · 옛 가림 명부 항목 0 · 내보내기 길(capture-safety · export-figma-json) 그대로 data-redact 를 읽는다
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSrc } from './_srcread.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const flb = readSrc(ROOT, 'js', 'effects-layer-blur.js');

test('RA1 카드 = 체크 0 · 옛 가림 줄 + 단추', () => {
  assert.doesNotMatch(flb, /fxlb-hide|checkHTML|type="checkbox"/, '«원본 숨김» 체크가 카드에 남았다');
  assert.match(flb, /id="\$\{P\}-fxlb-legacy"[^>]*>옛 가림 — 내보낼 때 원본 빠짐</, '옛 가림 한 줄이 없다');
  assert.match(flb, /id="\$\{P\}-fxlb-to-decor"[^>]*>흐림으로 바꾸기</, '[흐림으로 바꾸기] 단추가 없다');
  assert.match(flb, /fxlb-to-decor'\)\?\.addEventListener\('click',[^\n]*setFxLayerBlur\(el, \{ hide: false \}\)/, '단추가 가림 → 흐림 옮김(push-before 한 칸)을 안 부른다');
});

test('RA2 ＋ = 흐림 · 옛 가림 항목 0 · 내보내기 길 무변', () => {
  assert.match(flb, /add: \(el\) => setFxLayerBlur\(el, \{ state: 'on', hide: false,/, '＋ 고르기가 흐림이 아니다');
  assert.doesNotMatch(readSrc(ROOT, 'js', 'effects-blur.js'), /registerFxType\(/, '옛 가림 항목이 명부에 있다');
  assert.match(readSrc(ROOT, 'js', 'io', 'capture-safety.js'), /root\.querySelectorAll\(REDACT_HOST_SEL\)/, 'h2c 덮개가 옛 가림을 안 읽는다');
});
