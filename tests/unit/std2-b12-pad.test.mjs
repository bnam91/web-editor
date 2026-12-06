/* 0.9.14 RP-STD2-MATRIX-B12(탑 W6) — Padding 절 잠금 · train-k17 에서 이미 표준(~/tp-briefs/out-tp-0914-std2-pad.md)
 *  다섯 칸 «패딩 제외» = prop-row + checkHTML · Padding 절에 슬라이더 0 · _toggleRow 0 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const P = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'props');
const src = (n) => fs.readFileSync(path.join(P, `prop-${n}.js`), 'utf8');
const padBody = (s, open, close) => { const i = s.indexOf(open); assert.ok(i >= 0, open); return s.slice(i, s.indexOf(close, i + open.length)); };
const CASES = [
  ['asset', "sec('content'", "sec('", 'asset-padx-toggle'],   // ★기대 바뀜(366 L · 12601 지디 덧 · f96e6b4d2): 에셋 «패딩 제외» = Component(Content 끝) · 꼴(checkHTML · 슬라이더 0) 단언 그대로
  ['banner02', "sec('padding'", "sec('", 'bn2-fullbleed-toggle'],
  ['cert', "sec('padding'", "sec('", 'crt-fullbleed'],
  ['laurel', "sec('padding'", "sec('", 'lrl-fullbleed-toggle'],
  ['grid', 'padding: `', 'positionHead:', 'grd-use-padx'],
];

for (const [n, open, close, id] of CASES) {
  test(`B12 ${n} Padding 절 = checkHTML · 슬라이더 0`, () => {
    const s = src(n), b = padBody(s, open, close);
    assert.match(b, n === 'cert' ? /_checkRow\('crt-fullbleed'/ : new RegExp(`checkHTML\\(\\{ id: '${id}'`));
    assert.doesNotMatch(b, /type="range"|sliderRowHTML|prop-slider/);
    assert.doesNotMatch(s, /_toggleRow/);
  });
}
test('B12 cert _checkRow = prop-row + checkHTML', () => {
  assert.match(src('cert'), /const _checkRow = \(id, label, on, title = ''\) => `<div class="prop-row">\s*\$\{checkHTML\(/);
});
