/* grad-bg-laurel — Laurel 잎 색(leafColor) 그라데이션 = 잎 SVG 의 <linearGradient> 칠 (탑 grad 블럭 5/5 · 261127)
 * 까닭: 잎은 글자색(`color:` → currentColor)을 빌려 칠한다 · 글자색엔 그라데이션이 없다 → 안 바뀜.
 *   → 잎 칠 = 공용 css-grad-svg 한 길: «프리셋 select»(leafFill) 도 css 글자로 바꿔 같은 함수로 · 칸마다 고유 id(블럭 id·칸·좌우).
 * 칸
 *   LF1 leafColor 그라데이션(leafFill solid) → <linearGradient id=…> · path fill=url(#id)
 *   LF2 leafColor 단색 → 옛 currentColor · defs 0
 *   LF3 프리셋(gold 세로 · polishedGold 대각 · iridescent 가로) → 같은 그림(방향·스탑 색 순서)
 *   LF4 프리셋이 leafColor 그라데이션보다 이긴다(옛 우선순위)
 *   LF5 render 가 블럭 id·칸·좌우로 id 를 짓는다(무작위 0) · 칸 color: 에 그라데이션 글자 안 씀
 * 양성대조: _laurelLeafSvg 에서 leafColor 를 안 넘기면(프리셋만 보면) LF1 빨강
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sliceBlock } from './_slice-block.js';   // 구간 끝 = 공용 균형괄호(slice-block-shared SB-16)

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const strip = (s) => s.replace(/^import .*$/mg, '').replace(/^export default .*$/mg, '').replace(/^export \{[\s\S]*?\};/mg, '').replace(/\bexport\s+/g, '');
const SRC = readSrc(ROOT, 'js/blocks/laurel-block.js');
const head = SRC.match(/^const LAUREL_VIEWBOX = [^\n]*\n^const LAUREL_LEFT_PATH = [^\n]*\n/m)[0];
const a = SRC.indexOf('const LAUREL_FILL_PRESETS');
const fnAt = SRC.indexOf('function _laurelLeafSvg(');
const leafFn = sliceBlock(SRC, 'function _laurelLeafSvg(');
const L = new Function(strip(readSrc(ROOT, 'js/props/gradient-model.js')) + strip(readSrc(ROOT, 'js/util/css-grad-svg.js')) + head + SRC.slice(a, fnAt) + leafFn + '\n;return { _laurelLeafSvg };')();
const GRAD = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';
const attr = (s, k) => { const m = new RegExp(`<(?:linear|radial)Gradient [^>]*\\s${k}="([^"]*)"`).exec(s); return m ? m[1] : null; };
const stopColors = (s) => [...s.matchAll(/stop-color="([^"]+)"/g)].map((m) => m[1]);

test('LF1 leafColor 그라데이션 → 잎 SVG 정의', () => {
  const s = L._laurelLeafSvg(70, 140, false, 'solid', GRAD, 'lrl_1-lf0l');
  assert.match(s, /<linearGradient id="lrl_1-lf0l"/);
  assert.match(s, /<path [^>]*fill="url\(#lrl_1-lf0l\)"/);
  assert.deepEqual(stopColors(s), ['#ff0000', '#0000ff']);
});

test('LF2 단색 → 옛 currentColor', () => {
  const s = L._laurelLeafSvg(70, 140, false, 'solid', '#123456', 'x');
  assert.match(s, /fill="currentColor"/);
  assert.doesNotMatch(s, /<defs>/);
});

test('LF3 프리셋 = 같은 그림', () => {
  const g = L._laurelLeafSvg(70, 140, false, 'gold', '#000000', 'p1');
  assert.equal(attr(g, 'x1'), attr(g, 'x2'), 'gold = 세로');
  assert.deepEqual([attr(g, 'y1'), attr(g, 'y2')].map(Number), [0, 1]);
  assert.deepEqual(stopColors(g), ['#fff4c2', '#d4af37', '#9e7c1e']);
  const d = L._laurelLeafSvg(70, 140, false, 'polishedGold', '#000000', 'p2');
  assert.deepEqual(['x1', 'y1', 'x2', 'y2'].map((k) => Number(attr(d, k))), [0, 0, 1, 1], 'polishedGold = 대각(0,0→1,1)');
  const h = L._laurelLeafSvg(70, 140, false, 'iridescent', '#000000', 'p3');
  assert.equal(attr(h, 'y1'), attr(h, 'y2'), 'iridescent = 가로');
  assert.deepEqual([attr(h, 'x1'), attr(h, 'x2')].map(Number), [0, 1]);
});

test('LF4 프리셋이 leafColor 그라데이션보다 이긴다', () => {
  const s = L._laurelLeafSvg(70, 140, false, 'silver', GRAD, 'q');
  assert.deepEqual(stopColors(s), ['#f5f5f5', '#a8a8a8', '#6b6b6b']);
});

test('LF5 render — 고유 id(블럭·칸·좌우) · 무작위 0 · color: 에 그라데이션 안 씀', () => {
  const fn = SRC.slice(SRC.indexOf('function _renderLaurelCellHtml('), SRC.indexOf('function renderLaurelBlock('));
  assert.match(fn, /_laurelLeafSvg\(width, height, false, leafFill, leafColor, `\$\{blockId\}-lf\$\{idx\}l`\)/);
  assert.match(fn, /_laurelLeafSvg\(width, height, true, leafFill, leafColor, `\$\{blockId\}-lf\$\{idx\}r`\)/);
  assert.doesNotMatch(leafFn, /Math\.random/, '잎 무작위 id = 렌더마다 바이트가 바뀐다');
  assert.match(fn, /isCssGradient\(leafColor\)/, '칸 color: 는 단색일 때만');
});
