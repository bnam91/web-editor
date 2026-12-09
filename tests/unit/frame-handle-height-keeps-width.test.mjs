/* frame-handle-height-keeps-width — 프레임 손잡이(_onHandleMouseDown) 의 s/n(높이만) 끌기는 폭을 안 쓴다(S0 · C8 9cb66a7b9 부터 결함).
 * 옛 꼴: onMove 가 방향 무관하게 ss.style.width/dataset.width = newW(=startW px) → Fill(width:100%) 이 Fixed px 로 굳었다.
 * 잠금: onMove 본문의 ss 폭 쓰기·패널 W 칸 맞춤은 전부 _wDir(/[ew]/.test(_dirL)) 아래. 반례 = 옛 줄은 «나쁨».
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function onMoveBody(src) {
  const s = src.indexOf('function _onHandleMouseDown(');
  const a = src.indexOf('function onMove(', s), b = src.indexOf('function onUp(', a);
  assert.ok(s >= 0 && a > s && b > a, 'onMove 본문을 못 찾음');
  return stripComments(src.slice(a, b));
}
function badWidthWrites(body) {
  return body.split('\n').filter((l) =>
    (/\bss\.(style|dataset)\.width\s*=(?!=)/.test(l) || /_wN\.value\s*=/.test(l)) && !/_wDir/.test(l));
}

test('H1 s/n 손잡이 = 폭 쓰기 전부 _wDir 아래 · _wDir = /[ew]/.test(_dirL)', () => {
  const body = onMoveBody(fs.readFileSync(path.join(REPO, 'js/overlay-handles.js'), 'utf8'));
  assert.match(body, /const _wDir = \/\[ew\]\/\.test\(_dirL\)/);
  assert.deepEqual(badWidthWrites(body), []);
});

test('H2 반례 — 옛 무조건 쓰기 줄은 «나쁨»', () => {
  assert.equal(badWidthWrites('    ss.style.width  = `${newW}px`; ss.dataset.width  = String(newW);').length, 1);
  assert.equal(badWidthWrites('      if (_wN) _wN.value = String(Math.round(newW));').length, 1);
});
