/* layout-slot-slide-bytes — #181(B8 Q1 · 현빈 12572 · 지디 ⓑ+ⓒ) layoutSlotNumberHTML 의 slide opt-in:
 *   S1 slide 안 준 꼴(mixed·unit·step·음수 범위 조합) = d257f764e(#181 전) 산출과 바이트 같음 — 다른 패널 슬롯 숫자 줄 무변
 *   S2 slide:true = 줄에 data-lay-slide 하나만 더함(나머지 바이트 같음)
 * 소스를 vm 에 올려 «진짜로» 부름(layout-section-shapes 와 같은 꼴) · 바탕 = git 객체 d257f764e */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (src) => vm.runInNewContext(`${src.replace(/^import .*$/m, 'const wireNumberScrub = () => {};').replace(/^export (const|function) /gm, '$1 ')}\n({ layoutSlotNumberHTML })`, {});
const NOW = load(fs.readFileSync(path.join(ROOT, 'js', 'props', '_layout-section.js'), 'utf8'));
let BASE = null;
try { BASE = load(execFileSync('git', ['show', 'd257f764e:js/props/_layout-section.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { /* 바탕 객체 없음 = S1 건너뜀 */ }
const CASES = [
  { id: 'a', label: 'Gap', value: 8, max: 80 }, { id: 'b', label: 'X', value: -3, min: -20, max: 20 }, { id: 'c', label: 'Y', value: 0.5, min: -60, max: 60, step: 0.1 },
  { id: 'd', label: '각도', value: 45, min: 0, max: 360, unit: '°' }, { id: 'e', label: 'M', value: 3, max: 9, mixed: true },
];
test('S1 slide 안 준 꼴 = d257f764e 와 바이트 같음', { skip: !BASE && '바탕 객체 없음' }, () => {
  const s1n = (h) => h.replace(/ (?:·|—) (?:drag to change|좌우로 끌면 바뀐다)"/g, ' §DRAG"').replace(/(title|aria-label)="(?:Padding|Horizontal padding|Vertical padding|Left padding|layout-pad-[a-z]+)( §DRAG)?"/g, '$1="§PAD$2"').replace(/title="(?:Horizontal padding|Vertical padding) — /g, 'title="');   // ★기대 바뀜(S1-add · 지디 실클릭 ①②): 끌기 title «X · drag to change» 한 꼴 · 패딩 칸 이름 Horizontal/Vertical padding(옛 칸 키 샘 걷음) — 그 값만 두 쪽 같은 자리표로 접고 그 밖 바이트 같음
  for (const c of CASES) assert.equal(s1n(NOW.layoutSlotNumberHTML(c)), s1n(BASE.layoutSlotNumberHTML(c)), `꼴 ${c.id}`);
});
test('S2 slide:true = data-lay-slide 하나만 더함', () => {
  for (const c of CASES) {
    const a = NOW.layoutSlotNumberHTML(c), b = NOW.layoutSlotNumberHTML({ ...c, slide: true });
    assert.equal(b.replace(' data-lay-slide', ''), a, `꼴 ${c.id}`);
    assert.equal((b.match(/data-lay-slide/g) || []).length, 1);
  }
});
