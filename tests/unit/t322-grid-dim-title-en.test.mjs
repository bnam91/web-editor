/* t322-grid-dim-title-en — LABEL-GRID-DIM-TITLE-MIXED-01 (시트 0.9.15 #322 · 빨 imac-탑-f7 · 고칠 손 imac-탑-f8)
 * 원문: 같은 절 다른 흐림 title 이 한글 그대로(사슬만 영어) — 한 패널 두 말.
 *   자리(지디 261215): js/props/prop-grid.js _grdApplyTarget why «대상이 «…»이면 못 바꿔요» · _GRD_TARGET_NAME 행·열·칸 ·
 *   _GRD_DIM_TO «모든 칸» · 사슬만 영어(_GRD_TARGET_EN · TV35).
 * _grdApplyTarget «원문»을 잘라 가짜 패널에 돌린다(모양이 아니라 행동 — 흐린 칸·흐린 절의 title 을 잰다).
 * D1 칸 흐림 title · D2 절째 흐림 title · D3 «어디서 바꾸나» 꼬리 칸 title = 한글 0
 * D0(대조 · 고치기 전에도 초) 사슬 칸 title = 영어 — 자르기·가짜 패널이 진짜로 도는지.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const { sliceBlock } = require('./_slice-block.js');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = readSrc(ROOT, 'js/props/prop-grid.js');

const a = SRC.indexOf('const _GRD_SCOPE_MAP'), b = SRC.indexOf('function _grdTargetHtml(');
assert.ok(a > 0 && b > a, '⑥ 대상 고르개 상수 구간을 못 찾음');
const CONSTS = SRC.slice(a, b);
const FN = sliceBlock(SRC, 'function _grdApplyTarget(');

const HANGUL = /[ㄱ-ㆎ가-힣]/;

function field({ id = '', scope = null, chain = false, ariaOff = false } = {}) {
  const attrs = new Map();
  if (chain) attrs.set('data-align-text-chain', '');
  if (ariaOff) attrs.set('aria-disabled', 'true');
  const tag = scope ? { dataset: { scope } } : null;
  return {
    id, type: 'number', disabled: false, readOnly: false, title: '', dataset: {},
    closest: (sel) => (sel === '[data-scope]' ? tag : null),
    hasAttribute: (n) => attrs.has(n),
    getAttribute: (n) => (attrs.has(n) ? attrs.get(n) : null),
    setAttribute: (n, v) => attrs.set(n, v),
  };
}
function section(sec, fields) {
  return {
    dataset: { sec }, title: '', attrs: {}, parentElement: { closest: () => null },
    querySelectorAll: () => fields, contains: () => true,
    setAttribute(n, v) { this.attrs[n] = v; },
  };
}
function run(target, secs) {
  const propPanel = { querySelectorAll: () => secs };
  const isFieldOff = (el) => !!el && (el.disabled || el.readOnly || el.getAttribute?.('aria-disabled') === 'true');
  const setFieldOff = (el, on) => { el.disabled = !!on; };
  new Function('propPanel', 'isFieldOff', 'setFieldOff', `${CONSTS}\n${FN}\n_grdApplyTarget(${JSON.stringify(target)});`)(propPanel, isFieldOff, setFieldOff);
}

test('D0 대조 — 사슬 칸 title = 영어(고치기 전에도 초)', () => {
  const ch = field({ chain: true, ariaOff: true });
  run('row', [section('layout', [ch])]);
  assert.ok(ch.title, '사슬 칸이 흐림을 받아야 한다');
  assert.doesNotMatch(ch.title, HANGUL);
});

for (const target of ['row', 'col', 'cell', 'block']) {
  test(`D1·D2 대상 ${target} — 칸·절째 흐림 title 한글 0`, () => {
    const secName = target === 'block' ? 'content' : 'layout';   // content 절 기본 = cell · 그 밖 = block → 대상이 못 받는 절을 고른다
    const f1 = field(), f2 = field();
    const sec = section(secName, [f1, f2]);
    run(target, [sec]);
    assert.ok(f1.disabled && f2.disabled, '칸이 흐려져야 한다(가짜 패널 확인)');
    assert.doesNotMatch(f1.title, HANGUL, `칸 title: ${f1.title}`);
    assert.equal(sec.attrs['aria-disabled'], 'true', '절째 흐림');
    assert.doesNotMatch(sec.title, HANGUL, `절 title: ${sec.title}`);
  });
}

test('D3 «어디서 바꾸나» 꼬리(grd-cellpady-number · 대상 block) title 한글 0', () => {
  const f = field({ id: 'grd-cellpady-number', scope: 'all' });
  run('block', [section('layout', [f])]);
  assert.ok(f.disabled, '흐려져야 한다');
  assert.doesNotMatch(f.title, HANGUL, `칸 title: ${f.title}`);
});
