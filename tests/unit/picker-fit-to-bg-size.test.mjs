/* picker-fit-to-bg-size — 고르개 이미지 맞춤 값 표 한 곳(지디 판 · #370·#374 · intel-탑-b-ngopen · 탑-b 261217)
 * js/frame-bg.js export pickerFitToBgSize(fit) 의 넷 값(+그 밖 값)을 «그 글 그대로» 떠서 잰다(.js ESM 이라 바로 import 못 함 · ai-fill-preview-escape-242 꼴). */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSrc } from './_srcread.js';
import { createRequire } from 'node:module';
const { sliceBlock } = createRequire(import.meta.url)('./_slice-block.js');
const ROOT = process.env.GD1001_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = readSrc(ROOT, 'js/frame-bg.js');
const fitMap = new Function(`${sliceBlock(SRC, 'export function pickerFitToBgSize(').replace('export ', '')}; return pickerFitToBgSize;`)();

test('F1 넷 값 표 — fill·crop = cover · fit = contain · tile = auto+repeat', () => {
  assert.deepEqual(fitMap('fill'), { size: 'cover', repeat: 'no-repeat' });
  assert.deepEqual(fitMap('crop'), { size: 'cover', repeat: 'no-repeat' });
  assert.deepEqual(fitMap('fit'), { size: 'contain', repeat: 'no-repeat' });
  assert.deepEqual(fitMap('tile'), { size: 'auto', repeat: 'repeat' });
});
test('F2 모르는 값(없음·딴 글) = cover', () => {
  assert.deepEqual(fitMap(undefined), { size: 'cover', repeat: 'no-repeat' });
  assert.deepEqual(fitMap('stretch'), { size: 'cover', repeat: 'no-repeat' });
});
