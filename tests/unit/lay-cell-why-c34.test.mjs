/* lay-cell-why-c34 — C34 R6(지디 · 감사 C34-HOVER 실앱 잼): 흐린 Layout 칸(why)의 까닭이 손 닿는 곳마다
 *   W1 why 있음 = 감싸개 .ui-s2-cell · 라벨 span · 끌기 손잡이 모두 까닭 title · 손잡이에 «끌면 바뀐다» 없음 · title/aria 어디에도 칸 키 «layout-pad-» 없음
 *   W2 why 없음 = 바탕 1bc0f0c98 산출과 바이트 같음(패딩·크기·간격 슬롯 옛 꼴 조합)
 * 소스를 vm 에 올려 «진짜로» 부름(layout-size-row-inline-bytes 와 같은 꼴) · 끌기 막힘 = wireNumberScrub 의 input.disabled 거름(_helpers) */
import test from 'node:test';
import { p13back } from './_p13-back.mjs';   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32): 일부러 바꾼 낱말만 옛 글로 되돌려 견줌(그 밖 바이트 = 한 글자도 같아야)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (src) => vm.runInNewContext(`${src.replace(/^import .*$/m, 'const wireNumberScrub = () => {}, checkHTML = () => "";').replace(/^export (const|function) /gm, '$1 ')}\n({ layoutSizeRowHTML, layoutPadSlotHTML, layoutGapSlotHTML })`, {});
const NOW = load(fs.readFileSync(path.join(ROOT, 'js', 'props', '_layout-section.js'), 'utf8'));
let BASE = null;
try { BASE = load(execFileSync('git', ['show', '1bc0f0c98:js/props/_layout-section.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { /* 바탕 객체 없음(얕은 클론·archive) = W2 건너뜀 */ }

const WHY = '말풍선 꼬리가 몸통에서 떨어져 상하 패딩은 막혀 있어요';
const cellsOf = (h) => h.split('<div class="ui-s2-cell"').slice(1);
const dimmed = (h) => cellsOf(h).filter((c) => /<input[^>]* readonly aria-disabled="true" title="/.test(c));   // ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐린 칸 = readonly + aria-disabled(native disabled 0)
assert.ok(!/<input[^>]* disabled title="/.test(NOW.layoutPadSlotHTML({ xId: 'a', yId: 'b', x: 1, y: 2, max: 9, yWhy: 'w' })), '★흐린 칸에 native disabled 가 남았다(S1)');

// 실제 세 소비자 꼴(아이콘 원 · 라벨 묶음 · 말풍선) + 공용 na 꼴
const WHY_CASES = {
  iconCircle: { xId: 'icb-padx-number', x: 12, min: 0, max: 200, xWhy: WHY },
  labelGroup: { xId: 'lg-padx-number', yId: 'lg-pady-number', x: '', y: 4, max: 60, xWhy: WHY, indivNA: WHY },
  labelGroupMixed: { xId: 'lg-padx-number', yId: 'lg-pady-number', x: '', y: '', max: 60, xWhy: WHY, mixed: true, indivNA: WHY },
  bubble: { xId: 'txt-ph-number', yId: 'txt-pv-number', x: 8, y: 6, max: 120, yWhy: WHY,
    indiv: { btnId: 'txt-ph-chain', on: false, lId: 'txt-pl-number', rId: 'txt-pr-number', tId: 'txt-pt-number', bId: 'txt-pb-number', l: 8, r: 8, tbTitle: '위·아래는 같은 값', phAttr: ' data-ph=""' } },
  bubbleNoIndiv: { xId: 'txt-ph-number', yId: 'txt-pv-number', x: 8, y: 6, max: 120, yWhy: WHY },
  na: { xId: 'a', yId: 'b', x: 1, y: 2, max: 9, na: WHY },
  a11y: { xId: 'a', yId: 'b', x: 1, y: 2, max: 9, yWhy: WHY, a11yTip: true },
};

test('W1 흐린 칸 = 감싸개·라벨·손잡이 모두 까닭 · «끌면 바뀐다» 없음 · 칸 키 안 흘림', () => {
  for (const [name, o] of Object.entries(WHY_CASES)) {
    const h = NOW.layoutPadSlotHTML(o), cells = dimmed(h);
    assert.ok(cells.length > 0, `${name}: 흐린 칸 있음`);
    for (const c of cells) {
      assert.ok(c.startsWith(` title="${WHY}"`), `${name}: 감싸개 title = 까닭`);
      assert.match(c, new RegExp(`^[^>]*><span title="${WHY}">`), `${name}: 라벨 span title = 까닭`);
      const grip = c.match(/<span class="prop-xy-label[^"]*"[^>]*>/)[0];
      assert.ok(grip.includes(WHY), `${name}: 손잡이 title 에 까닭 — ${grip}`);
      assert.ok(!grip.includes('끌면 바뀐다'), `${name}: 손잡이에 «끌면 바뀐다» 없음`);
      for (const tag of `<div${c}`.match(/<[a-z][^>]*>/g)) assert.ok((tag.match(/ title="/g) || []).length <= 1, `${name}: title 두 벌 — ${tag}`);   // C34 — 말풍선 위 칸 tbTitle 과 겹침
      for (const m of c.matchAll(/(?:title|aria-label)="([^"]*)"/g)) assert.ok(!m[1].includes('layout-pad-'), `${name}: 칸 키 흘림 — ${m[0]}`);
    }
  }
});

test('W1b 말풍선 상하 칸(라벨 없음) — 손잡이 이름 = 까닭(옛 «layout-pad-y»)', () => {
  const c = dimmed(NOW.layoutPadSlotHTML(WHY_CASES.bubbleNoIndiv));
  assert.equal(c.length, 1);
  assert.match(c[0], new RegExp(`id="txt-pv-number-scrub" title="Vertical padding — ${WHY}"`));   // ★기대 바뀜(S1-add · 지디 실클릭 ②): 세로 칸 이름 = «Vertical padding»(옛 칸 키 «layout-pad-y» 샘 0) · 손잡이 = 이름 — 까닭
  assert.match(c[0], /aria-label="Vertical padding"/);
  assert.doesNotMatch(c[0], /aria-label="layout-pad-/, '★칸 키가 이름으로 샜다');
});

test('W1c 안 흐린 칸은 그대로(«끌면 바뀐다» · 감싸개 title 없음)', () => {
  const h = NOW.layoutPadSlotHTML(WHY_CASES.bubbleNoIndiv);
  const x = cellsOf(h).find((c) => c.includes('txt-ph-number'));
  assert.ok(x.startsWith('><span></span>'));   // ★기대 바뀜(S1 덧 · KNOWN:20 · 지디): Padding 칸 위 보이는 라벨 걷음 · 이름 = aria «Padding»
  assert.match(x, /title="Padding · drag to change"/);   // ★기대 바뀜(S1-add · 지디 실클릭 ①): 끌기 title 한 꼴 «Padding · drag to change»
});

// why 없는 옛 꼴(빈 문자열 why 포함 — 말풍선 아닌 글)
const PAD = [
  { xId: 'a', yId: 'b', x: 1, y: 2, max: 9 }, { xId: 'a', x: 1, max: 9 }, { yId: 'b', y: 2, max: 9 }, { allId: 'c', all: 3, max: 9, mixed: true },
  { lId: 'l', rId: 'r', l: 1, r: 2, max: 9, chainId: 'ch', chainOn: true, rCellId: 'rc', rowHidden: true }, { xId: 'a', chainId: 'ch', x: 1, max: 9, xHide: true },
  { xId: 'a', yId: 'b', x: 1, y: 2, max: 9, xWhy: '', yWhy: '', a11yTip: true, std: true, mixed: true }, { xId: 'a', yId: 'b', x: 1, y: 2, max: 9, indivNA: '다음 판' },
  { ...WHY_CASES.bubble, yWhy: '' }, { ...WHY_CASES.bubble, yWhy: '', indiv: { ...WHY_CASES.bubble.indiv, on: true, b: { value: 3, max: 9 } } },
];
const SIZE = [
  { prefix: 'a', w: { id: 'w', value: 3, max: 9 }, h: { id: 'h', value: 4, max: 9 } }, { prefix: 'b', w: { id: 'w', value: 3, max: 9 }, h: { id: 'h', auto: true }, dims: true, a11yTip: true },
  { prefix: 'c', one: { id: 'o', label: 'Size', value: 4, max: 9 } }, { prefix: 'd', w: { id: 'w', value: 3, max: 9, readonly: true }, whHead: true, std: true },
];
const GAP = [{ id: 'g', value: 1, max: 9, tip: '사이' }, { xId: 'gx', yId: 'gy', x: 1, y: 2, max: 9 }, { id: 'g', value: 1, max: 9, vertical: true, mixed: true }];

test('W2 why 없음 = 바탕 1bc0f0c98 와 바이트 같음', { skip: !BASE && '바탕 객체 없음' }, () => {
  /* ★기대 바뀜(S1 덧 · KNOWN:20 · 지디 «Padding 라벨 혼자 줄 걷음»): 패딩 칸 위 보이는 «Padding» 글만 빈 span · 풂 왼 칸 끌기 이름 = aria «Left padding»(칸 키·옛 라벨 대신)
     그 두 낱말만 바탕 꼴로 되돌리면 바탕 바이트와 같음 = 그 밖 바이트 무변 */
  const back = (h) => h.replace(/title="Left padding — 좌우로 끌면 바뀐다"/g, 'title="Padding — 좌우로 끌면 바뀐다"');
  const s1n = (h) => h.replace(/ (?:·|—) (?:drag to change|좌우로 끌면 바뀐다)"/g, ' §DRAG"').replace(/(title|aria-label)="(?:Padding|Horizontal padding|Vertical padding|Left padding|Right padding|Top padding|Bottom padding|[LRTB]|layout-pad-[a-z]+)( §DRAG)?"/g, '$1="§PAD$2"').replace(/title="(?:Horizontal padding|Vertical padding) — /g, 'title="');   // ★기대 바뀜(S1-add · 지디 실클릭 ①②): 끌기 title «X · drag to change» 한 꼴 · 패딩 칸 이름 Horizontal/Vertical padding(옛 칸 키 샘 걷음) — 그 값만 두 쪽 같은 자리표로 접고 그 밖 바이트 같음
  for (const o of PAD) assert.equal(s1n(back(p13back(NOW.layoutPadSlotHTML(o)))), s1n(BASE.layoutPadSlotHTML(o).replace(/<span>Padding<\/span>/g, '<span></span>')), JSON.stringify(o));
  const hugBack = (h) => h.replace(/ readonly aria-disabled="true" title="높이는 내용이 정해요\(Hug\) — 비율 사슬 막힘"/g, ' disabled title="높이는 내용이 정해요(Hug) — 비율 사슬 막힘"');   // ★기대 바뀜(S1 덧 · DISABLED-TEXT-INPUT-TO-ARIA-01): Hug 칸 = readonly + aria-disabled · 그 한 자리만 되돌리면 바탕 바이트
  const noMaxUndef = (h) => h.replace(/ max="undefined"/g, '');   // ★기대 바뀜(#294 · f4 빨 db8009bf9): max 없는 칸 = max 속성 없음(바탕의 «undefined» 글자만 걷어 견줌)
  for (const o of SIZE) assert.equal(s1n(hugBack(p13back(NOW.layoutSizeRowHTML(o)))), s1n(noMaxUndef(BASE.layoutSizeRowHTML(o))), o.prefix);
  for (const o of GAP) assert.equal(s1n(p13back(NOW.layoutGapSlotHTML(o))), s1n(BASE.layoutGapSlotHTML(o)), JSON.stringify(o));
});
