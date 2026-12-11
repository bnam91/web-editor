/* dis-key-dim-press.test.mjs — ⓑ 0914-dis-key(지디 · GRADE-COLHINT 판 사고): 흐린 칸 누른 뒤 친 맨 글자가 캔버스 단축키(F 프레임 …)로 샘
 *   D1 editor.js pointerdown 잼: 흐린 칸(disabled·aria-disabled·그 안) = true · 패널 안 pointer-events:none 흐린 상자(칸 품은 것 · 옛 인라인 꼴 월계수 잎 색 포함) 안 점 = true · 칸 없는 pe:none(산 단추 속 svg)·산 칸·캔버스 = false
 *   D2 맨 글자 블록(⌘·^·⇧ 없음) 첫머리 거름 다음 줄 = «!e.altKey && _dimPressed» 면 return — T/G/A/D/F/K 분기보다 앞
 * 양성대조: 거름 줄을 지우면 D2 빨강 · pointerdown 잼을 «false 고정»으로 바꾸면 D1 빨강 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const { sliceCall } = require('./_slice-block.js');   // 구간 끝 = 공용 균형괄호(slice-block-shared SB-16)

const ROOT = path.join(import.meta.dirname, '..', '..');
const SRC = readSrc(ROOT, 'js', 'editor.js');

test('D1 pointerdown — 마지막 누름이 흐린 칸이면 _dimPressed', () => {
  const call = sliceCall(SRC, "document.addEventListener('pointerdown'", 'pointerdown 잼');   // 부름 통째 → 가짜 document 가 곧바로 부름
  const sel = SRC.match(/const _DIM_SEL = '([^']+)';/)[1], boxSel = SRC.match(/const _DIM_BOX = '([^']+)';/)[1], ctl = SRC.match(/const _DIM_CTL = '([^']+)';/)[1];
  assert.match(boxSel, /pointer-events:none/, '★옛 인라인 pe:none 꼴도 상자 후보(월계수 잎 색 · f3 LF)');
  const run = (t, xy = [5, 5]) => new Function('e', '_DIM_SEL', '_DIM_BOX', '_DIM_CTL', `let _dimPressed; const document = { addEventListener: (_t, f) => f(e) }; ${call}; return _dimPressed;`)({ target: t, clientX: xy[0], clientY: xy[1] }, sel, boxSel, ctl);
  const box = (r, hasCtl = true) => ({ getBoundingClientRect: () => r, matches: () => false, querySelector: () => (hasCtl ? {} : null) });
  const el = ({ dim = false, panel = null } = {}) => ({ closest: (s) => (s === sel ? (dim ? {} : null) : s === '#panel-right' ? panel : null) });
  const panelWith = (...kids) => ({ querySelectorAll: () => kids });
  assert.equal(run(el({ dim: true })), true, '★흐린 칸(또는 그 안) 누름 = true');
  assert.equal(run(el({ panel: panelWith(box({ left: 0, right: 10, top: 0, bottom: 10, width: 10 })) })), true, '★pointer-events:none 흐린 칸 상자 안 점 = true');
  assert.equal(run(el({ panel: panelWith(box({ left: 20, right: 30, top: 0, bottom: 10, width: 10 })) })), false, '패널 안 산 칸(흐린 칸 상자 밖) = false');
  assert.equal(run(el({ panel: panelWith(box({ left: 0, right: 0, top: 0, bottom: 0, width: 0 })) }), [0, 0]), false, '숨은 흐린 칸(폭 0) = false');
  assert.equal(run(el({ panel: panelWith(box({ left: 0, right: 10, top: 0, bottom: 10, width: 10 }, false)) })), false, '★칸 없는 pe:none(산 단추 속 아이콘 svg) 상자 안 = false');
  assert.equal(run(el()), false, '캔버스(패널 밖 · 흐림 아님) = false');
});

test('D2 맨 글자 블록 — 흐린 칸 누른 뒤면 단축키 안 탐 · T/G/A/D/F 앞', () => {
  const head = "  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {\n    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;\n";
  const i = SRC.indexOf(head); assert.ok(i > 0, '맨 글자 블록 머리');
  const next = SRC.slice(i + head.length, SRC.indexOf('\n', i + head.length));
  assert.match(next, /^\s*if \(!e\.altKey && _dimPressed\) return;/, '★블록 첫 거름 바로 다음 = 흐린 누름 거름');
  const g = i + head.length, f = SRC.indexOf("(e.code === 'KeyD' || e.code === 'KeyF')", i);
  assert.ok(f > g && SRC.indexOf("_ms(e, 'addText')", i) > g, 'D/F·T 분기보다 앞');
});
