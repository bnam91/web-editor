/* layer-blur-strength — 0.9.14 LAYER-BLUR-REDACT-STRENGTH-01 (시트 0.9.14 162행) · DOM 짝 = tests/dom/layer-blur-strength.dom.spec.js
 * 실측: 옛 가림 세기 = data-redact(1..100) · 화면 = 그림 filter blur(redactPx = 세기 × 최대/100) · [흐림으로 바꾸기] = 화면 값(px) 그대로 data-decor-blur 로
 *   ⇒ 겉은 같다 · 사라지는 것 = 사용자가 넣은 «세기» 숫자(카드엔 화면 값만 보였다).
 * 판정(FigCraft «보이는 대로 = 칸 값» · 탑 브리프 기본안): 바꿀 때 겉 유지(지금 그대로) + 카드 옛 가림 줄에 옛 세기를 있는 그대로 «옛 가림 세기 N · 화면 흐림 M».
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSrc } from './_srcread.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const flb = readSrc(ROOT, 'js', 'effects-layer-blur.js');

test('RS1 옛 가림 카드 = 옛 세기 그대로 + 화면 흐림 값 한 줄', () => {
  assert.match(flb, /id="\$\{P\}-fxlb-legacy-v"[^>]*>옛 가림 세기 \$\{fxBlurOf\(el\)\.v\} · 화면 흐림 \$\{fx\.px\}</, '카드가 옛 세기(data-redact 값)를 안 보인다 — 바꾸면 세기 숫자가 말없이 사라진다');
});

test('RS2 바꾸기 = 화면 값 그대로(세기 → 값 늘림 0)', () => {
  assert.match(flb, /fxlb-to-decor'\)\?\.addEventListener\('click',[^\n]*setFxLayerBlur\(el, \{ hide: false \}\)/, '바꾸기가 화면 값(cur.px)을 그대로 옮기지 않는다');
  assert.doesNotMatch(flb, /pxToDecor\(\s*fxBlurOf/, '세기를 값으로 늘려 옮긴다(겉이 바뀐다)');
});
