/* U-CAPTUREBLUR — 0.9.13 230 DECORBLUR-H2C-SHARP «변이 책임»(픽셀은 tests/dom/h2c-decor-blur.dom.spec.js 가 잰다 · DOM 은 기본 스위트 밖).
 *   B-1 html2canvas 3경로가 전부 object-fit 중화 «뒤»에 흐림 굽기를 부른다
 *   B-2 ⛔네이티브(CDP) 경로에는 없다(브라우저가 filter 를 제대로 그린다 — 미리 구우면 두 번 흐림)
 *   B-3 굽기는 안전 실패(한 장 실패 = 그 장 그대로) · 원본 DOM 무변(클론만 받음) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripComments } from './_strip-comments.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => stripComments(fs.readFileSync(path.join(ROOT, f), 'utf8'));

/** 함수 몸통(중괄호 짝) — 고정 창 금지(fixed-window-census) */
function bodyOf(src, label) {
  const i = src.indexOf(label);
  assert.ok(i >= 0, `★"${label}" 가 없다`);
  const start = src.indexOf('{', src.indexOf(')', i));
  for (let k = start, d = 0; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}' && --d === 0) return src.slice(start, k + 1);
  }
  assert.fail(`★"${label}" 몸통 끝을 못 찾았다`);
}

const SITES = ['js/io/save-load.js', 'js/io/capture-safety.js', 'js/io/export-image.js'];

test('B-1 h2c 3경로가 object-fit 중화 뒤에 bakeFilterBlurForH2C(clone) 를 부른다', () => {
  for (const f of SITES) {
    const s = read(f);
    const iFit = s.search(/await\s+neutralizeObjectFitForH2C\s*\(\s*clone\s*\)/);
    const iBake = s.search(/await\s+bakeFilterBlurForH2C\s*\(\s*clone\s*\)/);
    assert.ok(iFit > 0, `[전제] ${f} 에 object-fit 중화가 없다`);
    assert.ok(iBake > iFit, `★${f} 가 흐림 굽기를 안 부르거나 object-fit 중화보다 앞에서 부른다 — 그 경로만 선명 원본`);
  }
});

test('B-2 ⛔네이티브(CDP) 분기보다 앞에 굽기가 없다(export-image)', () => {
  const ei = read('js/io/export-image.js');
  const iNative = ei.indexOf('captureSectionCdp 미지원');
  assert.ok(iNative > 0, '[전제] 네이티브 분기 표식을 못 찾았다');
  assert.ok(ei.indexOf('bakeFilterBlurForH2C(') > iNative, '★굽기가 네이티브 분기보다 앞 — CDP 캡처에서 두 번 흐려진다');
});

test('B-3 굽기 = export · 장마다 try(안전 실패)', () => {
  const s = read('js/io/capture-safety.js');
  assert.match(bodyOf(s, 'export async function bakeFilterBlurForH2C'), /for \(const el of imgs\) \{\s*try\s*\{/, '★장마다 try 가 없다 — 한 장 실패가 캡처 전체를 죽인다');
});

test('B-4 썸네일 길: 굽기가 goya-asset 인라인(applyAndSettle) «뒤»(0.9.13 230b · 미카사 16판)', () => {
  const s = read('js/io/save-load.js');
  const iGoya = s.search(/await\s+_goya\.applyAndSettle\s*\(\s*clone\s*\)/);
  const iBake = s.search(/await\s+bakeFilterBlurForH2C\s*\(\s*clone\s*\)/);
  assert.ok(iGoya > 0, '[전제] captureThumbnail 에 goya 인라인이 없다');
  assert.ok(iBake > iGoya, '★굽기가 goya 인라인보다 앞 — goya-asset:// 그림을 canvas 에 그려 오염(SecurityError) → 카드 썸네일 선명 원본');
});
