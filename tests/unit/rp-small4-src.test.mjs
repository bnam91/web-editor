// R5(현빈 261123) — 이미지 편집 모드 «높이» 칸(늘 disabled)을 안 그린다. 편집 모드 진입이 무거워 소스로 잰다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../js/image-handling.js', import.meta.url), 'utf8');
test('R5 이미지 편집 «높이» 칸 없음(두 편집 모드)', () => {
  assert.equal(/id="img-h"/.test(src), false, 'img-h 칸이 다시 생겼다');
  assert.equal(/id="icb-img-h"/.test(src), false, 'icb-img-h 칸이 다시 생겼다');
  assert.match(src, /id="img-w"/, '전제: 너비 칸은 있다');
  /* 기대 갈음(#257 · f3 7a2210738 · 뜻 바뀜): 원 편집 = 에셋 편집기 숙주 → 원도 에셋 편집기 칸(img-w)을 쓴다 · 옛 원 전용 칸(icb-img-w)은 걷힘 */
  const circleBody = src.slice(src.indexOf('function enterCircleImageEditMode('), src.indexOf('function exitCircleImageEditMode('));
  assert.match(circleBody, /enterImageEditMode\(circle,/, '전제: 원 편집 = 에셋 편집기(enterImageEditMode) 숙주 — 너비 칸 = img-w');
});
