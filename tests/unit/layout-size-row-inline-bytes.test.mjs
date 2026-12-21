/* layout-size-row-inline-bytes — 344(현빈 11612 · 지디 261205·261206) mode.inline 은 «그리드만» 켜는 opt-in:
 *   B1 inline 을 안 켠 꼴 전부(w·h·one·chain·mode·end·readonly·mixed·auto 조합) = 9670432fc(344 회송 전) 산출과 바이트 같음 — 다른 패널 무변
 *   B2 inline 켠 꼴 = W 칸 하나가 줄 폭(빈 H 칸 없음) · W 칸 안 select(id·aria 그대로) · 둘째 layout-mode 줄 없음
 * 소스를 vm 에 올려 «진짜로» 부름(layout-section-shapes 와 같은 꼴) · 바탕 = git 객체 9670432fc 의 같은 파일 */
import test from 'node:test';
import { p13back } from './_p13-back.mjs';   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32): 일부러 바꾼 낱말만 옛 글로 되돌려 견줌(그 밖 바이트 = 한 글자도 같아야)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (src) => vm.runInNewContext(`${src.replace(/^import .*$/m, 'const wireNumberScrub = () => {};').replace(/^export (const|function) /gm, '$1 ')}\n({ layoutSizeRowHTML, LAY_SIZING })`, {});
const NOW = load(fs.readFileSync(path.join(ROOT, 'js', 'props', '_layout-section.js'), 'utf8'));
let BASE = null;
try { BASE = load(execFileSync('git', ['show', '9670432fc:js/props/_layout-section.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { /* 바탕 객체 없음(얕은 클론) = B1 건너뜀 */ }

const W = { id: 't-w', value: 300, max: 800 }, H = { id: 't-h', value: 200, max: 800 };
const MW = { id: 't-wm', value: 'fixed', options: [['fixed', 'Fixed', 'Fixed'], ['fill', 'Fill', 'Fill container']] }, MH = { id: 't-hm', value: 'auto', options: [['auto', 'Hug', 'Hug contents'], ['fixed', 'Min H', 'x']] };
const CASES = [
  { prefix: 'a', w: W, h: H }, { prefix: 'b', w: W }, { prefix: 'c', h: H }, { prefix: 'd', w: W, h: { ...H, auto: true } },
  { prefix: 'e', w: { ...W, mixed: true }, h: H, chain: { on: true } }, { prefix: 'f', w: W, h: H, chain: { on: true, blocked: '막힘' } },
  { prefix: 'g', w: W, mode: { w: MW } }, { prefix: 'h', w: W, h: H, mode: { w: MW, h: MH } }, { prefix: 'i', h: H, mode: { h: MH } },
  { prefix: 'j', w: W, h: H, end: { id: 'j-own', on: true, title: '사슬' } }, { prefix: 'k', one: { id: 'k-one', label: 'Size', value: 40, max: 100 } },
  { prefix: 'l', w: { ...W, readonly: true }, h: H }, { prefix: 'm', w: W, mode: { inline: false, w: MW } }, { prefix: 'n', h: H, mode: { inline: true, h: MH } },
];

test('B1 inline 안 켠 꼴 = 9670432fc 와 바이트 같음(다른 패널 무변)', { skip: !BASE && '바탕 객체 없음' }, () => {
  const hugBack = (h) => h.replace(/ readonly aria-disabled="true" title="높이는 내용이 정해요\(Hug\) — 비율 사슬 막힘"/g, ' disabled title="높이는 내용이 정해요(Hug) — 비율 사슬 막힘"');   // ★기대 바뀜(S1 덧 · DISABLED-TEXT-INPUT-TO-ARIA-01): Hug 칸 = readonly + aria-disabled · 그 한 자리만 되돌리면 바탕 바이트
  const s1n = (h) => h.replace(/ (?:·|—) (?:drag to change|좌우로 끌면 바뀐다)"/g, ' §DRAG"').replace(/(title|aria-label)="(?:Padding|Horizontal padding|Vertical padding|Left padding|layout-pad-[a-z]+)( §DRAG)?"/g, '$1="§PAD$2"').replace(/title="(?:Horizontal padding|Vertical padding) — /g, 'title="');   // ★기대 바뀜(S1-add · 지디 실클릭 ①②): 끌기 title «X · drag to change» 한 꼴 · 패딩 칸 이름 Horizontal/Vertical padding(옛 칸 키 샘 걷음) — 그 값만 두 쪽 같은 자리표로 접고 그 밖 바이트 같음
  for (const c of CASES) assert.equal(s1n(hugBack(p13back(NOW.layoutSizeRowHTML(c)))), s1n(BASE.layoutSizeRowHTML(c)), `꼴 ${c.prefix}`);
});

test('B2 inline 켠 꼴 — W 칸 하나 = 줄 폭 · select 가 W 칸 안 · layout-mode 줄 없음', () => {
  const h = NOW.layoutSizeRowHTML({ prefix: 'grd', chain: { on: false, blocked: 'x' }, w: W, mode: { inline: true, w: MW } });
  const main = h.split('<div class="ui-s2-main prop-row"');
  assert.equal(main.length, 2, 'ui-s2-main 줄 하나');
  assert.equal((h.match(/class="ui-s2-cell"/g) || []).length, 1, '칸 하나(빈 H 칸 없음)');
  assert.match(h, /data-field="layout-w"[\s\S]*<span data-field="layout-mode-w"[^>]*><select class="prop-select" id="t-wm" aria-label="Width sizing"/);
  assert.ok(!h.includes('data-part="layout-mode"'));
});
