/* stroke-head-fold-bytes — 366 A stroke_v1.10: strokeHeadToolsHTML 옵트인 fold
 *   SB1 fold 안 넘김 = d257f764e 산출과 바이트 같음(범위 밖 패널 무변)
 *   SB2 fold:true = label 에 style="display: none;" 만 더함(체크박스 id 그대로 · 표준 덤프 꼴)
 * 함수 원문만 vm 에 올려 «진짜로» 부름(layout-slot-slide-bytes 와 같은 꼴) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (src) => { const m = src.match(/export function strokeHeadToolsHTML\([\s\S]*?\n\}\n/); assert.ok(m, 'strokeHeadToolsHTML 원문 없음'); return vm.runInNewContext(`${m[0].replace('export ', '')}\nstrokeHeadToolsHTML`, {}); };
const NOW = load(fs.readFileSync(path.join(ROOT, 'js', 'props', '_stroke-section.js'), 'utf8'));
const BASE = load(execFileSync('git', ['show', 'd257f764e:js/props/_stroke-section.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
/* ★기대 바뀜(S1-cmp · 지디 «나머지 한글도»): ＋ title «Stroke 추가» → «Add stroke» — 그 낱말만 되돌리면 옛 바이트 */
const back = (h) => h.split('title="Add stroke"').join('title="Stroke 추가"');
test('SB1 fold 안 넘김 = d257f764e 바이트 같음', () => {
  for (const on of [true, false]) for (const prefix of ['txt-stroke', 'shape-stroke', 'ss-stroke']) assert.equal(back(NOW({ prefix, on })), BASE({ prefix, on }));
});
test('SB2 fold:true = label 에 style display none 만 더함', () => {
  for (const on of [true, false]) assert.equal(back(NOW({ prefix: 'p', on, fold: true })), BASE({ prefix: 'p', on }).replace('title="Stroke 추가">', 'title="Stroke 추가" style="display: none;">'));
});
