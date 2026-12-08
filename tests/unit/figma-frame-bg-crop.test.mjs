/* figma-frame-bg-crop — 0.9.13 288 FIGMA-FRAME-BG-IMAGE-POS-01 · 프레임 배경 그림 «배경이미지 편집» 위치·크기(bgPos/bgSize) → Figma CROP 변환
 * 식(표 칸 그림 6b76bf785 · 비교 그림 칸 cf6259959 과 같은 꼴): 확대 s · 자리 p(0~1) → apply_image_transform { CROP · scale 1/s · translate (1−1/s)·p }
 *   s = 그린 그림 폭 W / 프레임 폭 fw(cover 기준 = 1 · shortcut: 그림 실비율 모름 → 세로도 같은 s) · p = CSS 배경 위치 «넘친 몫 비율»
 *   px 위치 X → p = −X / (W − fw) · % 위치는 CSS 정의가 곧 p(p% 점끼리 맞춤 = 넘친 몫의 p).
 * U1 px 쌍 · U2 % 위치 · U3 음성(편집 안 함 = 명령 0) · U4 배선(렌더러 frame 갈래가 set_image_fill 뒤 부름 · 플러그인 명령 있음)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frameBgCrop, applyFrameBgCrop } from '../../figma-renderer/frame-bg-crop.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-6;

test('U1 px 크기·위치 — 800×400 그림을 400×200 프레임에 −200,−100 으로 = scale .5 · translate .25,.25', () => {
  const c = frameBgCrop('800px 400px', '-200px -100px', 400, 200);
  assert.ok(c && c.scaleMode === 'CROP' && near(c.scale, 0.5) && near(c.translateX, 0.25) && near(c.translateY, 0.25), JSON.stringify(c));
});

test('U2 % 위치 — 600px 그림 · 0% 100% = 왼쪽·아래 끝', () => {
  const c = frameBgCrop('600px 300px', '0% 100%', 400, 200);
  assert.ok(c && near(c.scale, 400 / 600) && near(c.translateX, 0) && near(c.translateY, 1 - 400 / 600), JSON.stringify(c));
});

test('U3 음성 — 편집 안 한 배경(cover·가운데 · contain · auto · 키 없음) = 명령 0', () => {
  for (const [size, pos] of [['cover', undefined], ['cover', 'center'], [undefined, undefined], ['contain', '-10px -10px'], ['auto', '0% 0%'], ['cover', '50% 50%']]) {
    assert.equal(frameBgCrop(size, pos, 400, 200), null, `${size} ${pos}`);
    const calls = []; applyFrameBgCrop('n1', { bgSize: size, bgPos: pos }, 400, 200, (c, p) => calls.push([c, p]));
    assert.deepEqual(calls, [], `${size} ${pos} 명령`);
  }
});

test('U4 배선 — 렌더러 frame 갈래가 set_image_fill 뒤 applyFrameBgCrop · 내보내기가 bgPos 를 싣는다 · 플러그인 명령 있음', () => {
  const R = readFileSync(new URL('../../figma-renderer/sangpe_to_figma.mjs', import.meta.url), 'utf8');
  assert.match(R, /set_image_fill', \{ nodeId: _imgNode,[^\n]*\n\s*applyFrameBgCrop\(_imgNode, block, fw, fh, run\)/);
  const E = readFileSync(new URL('../../js/io/export-figma-json.js', import.meta.url), 'utf8');
  assert.match(E, /if \(fb\.dataset\.bgPos\) out\.bgPos = fb\.dataset\.bgPos/);
  const P = readFileSync(new URL('../../figma-plugin/code.js', import.meta.url), 'utf8');
  assert.ok(P.includes('case "apply_image_transform"'));
});
