/* frame-handle-height-keeps-width — 프레임 손잡이(_onHandleMouseDown) 의 세로만 끌기는 폭을 안 쓴다(S0 · C8 9cb66a7b9 부터 결함).
 * 옛 꼴: onMove 가 방향 무관하게 ss.style.width/dataset.width = newW(=startW px) → Fill(width:100%) 이 Fixed px 로 굳었다.
 * 프레임 손잡이는 모서리 넷뿐 → «높이만» = se 를 dx 0 으로 끌기. 방향(_dirL)으로 막으면 'se' 에 e 가 있어 못 막는다(76b0aca24 판).
 * H1 onMove 의 newW 계산 ~ _wDir 를 떼어 실제로 돌린다: se/ne/sw/nw · dx 0 → _wDir false · dx 30 → true(e/w 는 폭이 바뀜)
 * H4 묶음 자식(groupSnap) 폭 쓰기 줄을 떼어 돌린다: _wDir false = 쥔 때 '100%' 그대로 · true = W px
 * H2 onMove 의 ss 폭 쓰기·패널 W 칸 맞춤은 전부 _wDir 줄 · H3 반례 = 옛 무조건 줄 · 방향만 보는 _wDir 는 dx 0 에서 true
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
/* newW 계산부터 _wDir 정의까지를 떼어 돌린다 */
function wDirFn(body) {
  const a = body.indexOf('let newW = startW');
  const m = body.slice(a).match(/const _wDir = [^;]+;/);
  assert.ok(a >= 0 && m, 'newW·_wDir 줄을 못 찾음');
  const seg = body.slice(a, a + m.index + m[0].length);
  return new Function('_dirL', 'dx', 'dy', 'startW', 'startH', 'maxW', 'isFullWidth', 'isGroup', 'ev', '_keepChildScale', 'ss', seg + '\nreturn _wDir;');
}
const run = (fn, dir, dx, dy = 25) => fn(dir, dx, dy, 400, 300, 860, false, false, { shiftKey: false }, false, { dataset: {} });
function badWidthWrites(body) {
  return body.split('\n').filter((l) =>
    (/\bss\.(style|dataset)\.width\s*=(?!=)/.test(l) || /_wN\.value\s*=\s*String\(Math\.round\(newW/.test(l)) && !/_wDir|_w0\./.test(l));
}
const BODY = onMoveBody(fs.readFileSync(path.join(REPO, 'js/overlay-handles.js'), 'utf8'));

test('H1 모서리 손잡이 dx 0(세로만) = 폭 안 씀 · dx≠0 = 씀', () => {
  const fn = wDirFn(BODY);
  for (const d of ['se', 'ne', 'sw', 'nw']) {
    assert.equal(run(fn, d, 0), false, `${d} dx 0`);
    assert.equal(run(fn, d, 30), true, `${d} dx 30`);
  }
});

test('H2 onMove 의 ss 폭 쓰기·패널 W 칸 = 전부 _wDir 줄', () => {
  assert.deepEqual(badWidthWrites(BODY), []);
});

test('H3 반례 — 옛 무조건 줄 «나쁨» · 방향만 보는 _wDir 는 se dx 0 에서 씀', () => {
  assert.equal(badWidthWrites('    ss.style.width  = `${newW}px`; ss.dataset.width  = String(newW);').length, 1);
  assert.equal(badWidthWrites('      if (_wN) _wN.value = String(Math.round(newW));').length, 1);
  const old = wDirFn(BODY.replace(/const _wDir = [^;]+;/, 'const _wDir = /[ew]/.test(_dirL);'));
  assert.equal(run(old, 'se', 0), true);
});

test('H4 묶음 자식 — 묶음 폭 그대로(_wDir false) = Fill 자식 width 100% 유지 · 바뀌면 W px', () => {
  const a = BODY.indexOf('const W = Math.round(s.w * sx);'), b = BODY.indexOf('if (s.isTextFrame)', a);
  assert.ok(a >= 0 && b > a, '묶음 자식 폭 줄을 못 찾음');
  const fn = new Function('s', 'sx', '_wDir', BODY.slice(a, b));
  const mk = () => ({ w: 716, sw: '100%', dw: '100%', el: { style: { width: '100%' }, dataset: { width: '100%' } } });
  let c = mk(); fn(c, 1, false);
  assert.equal(c.el.style.width, '100%'); assert.equal(c.el.dataset.width, '100%');
  c = mk(); c.el.style.width = '720px'; fn(c, 1, false);   // 가로로 끌었다 되돌아온 틱 = 쥔 때 값으로
  assert.equal(c.el.style.width, '100%');
  c = mk(); fn(c, 0.5, true);
  assert.equal(c.el.style.width, '358px'); assert.equal(c.el.dataset.width, '100%');   // 옛 «'100%' 아니면» 뜻 그대로
  c = { w: 200, sw: '200px', dw: '200', el: { style: { width: '200px' }, dataset: { width: '200' } } }; fn(c, 0.5, true);
  assert.equal(c.el.dataset.width, '100');
});
