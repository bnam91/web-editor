/* 156 QUOTE-PADDING-KEYS-01(지디 261204 GO · 판정 다섯) — 인용구 패딩 키·렌더·패널
 *   실행: node --test tests/unit/quote-padding-156.test.mjs · 소스를 그대로 떠서 돌린다(DOM 0 · 읽기 readSrc · 자르기 sliceBlock)
 *   판정: ① 키 padX/padY(data-pad-x/y) ② 범위 좌우·상하 각 0~200(gap 결) ③ 자식 있는 인용구 = 블럭(그릇 포함)에 붙임
 *         ④ 글↔인용구 바꿀 때 안 옮김(옛 꼴) ⑤ Figma 43행 등록만
 *   P0 양성대조 — gap 범위 0~200 그대로(지금도 초록)
 *   P1 QUOTE_LIMITS 에 padX · padY = 0~200
 *   P2 _qtPadCss(block): 키 없음 = ''(옛 바이트) · 있으면 padding:<y>px <x>px; · 한쪽만 있으면 다른 쪽 0 · 범위 밖·쓰레기 = 0~200 로
 *   P3 renderQuoteBlock — 자식 있음 = block cssText 에 · 자식 없음(host = block) = stack·inline host cssText 에 · qt-inner 엔 안 붙임
 *   P4 prop-quote.js — sec('padding', layoutPadSlotHTML({ xId:'qt-padx-number', yId:'qt-pady-number' … })) · 두 칸 wireLayoutSection → dataset.padX/padY + rerender
 *   P5 양성대조 — QUOTE_DEFAULTS · makeQuoteBlock 에 padX/padY 없음(새 블럭·옛 파일 = 키 없음 = 겉 그대로) */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readSrc } from './_srcread.js';
const { sliceBlock } = createRequire(import.meta.url)('./_slice-block.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const QB = readSrc(ROOT, 'js/blocks/quote-block.js');
const PQ = readSrc(ROOT, 'js/props/prop-quote.js');
const line = (src, re, what) => { const m = re.exec(src); assert.ok(m, `${what} 못 찾음`); return m[0]; };
const LIMITS = () => new Function(sliceBlock(QB, 'const QUOTE_LIMITS = Object.freeze({') + ');\nreturn QUOTE_LIMITS;')();

test('P0 양성대조 — gap 범위 0~200 그대로', () => {
  assert.deepEqual({ ...LIMITS().gap }, { min: 0, max: 200 });
});

test('P1 QUOTE_LIMITS padX · padY = 0~200(판정 ②)', () => {
  const L = LIMITS();
  assert.deepEqual([L.padX && { ...L.padX }, L.padY && { ...L.padY }], [{ min: 0, max: 200 }, { min: 0, max: 200 }]);
});

test('P2 _qtPadCss — 키 없음 = 옛 바이트 · 있으면 padding · 범위', () => {
  assert.ok(QB.includes('function _qtPadCss('), '★_qtPadCss 없음');
  const f = new Function(sliceBlock(QB, 'const QUOTE_LIMITS = Object.freeze({') + ');\n'
    + line(QB, /^const clampQuote = [^\n]*;/m, 'clampQuote') + '\n' + sliceBlock(QB, 'function _num(') + '\n' + sliceBlock(QB, 'function _qtPadCss(') + '\nreturn _qtPadCss;')();
  const b = (ds) => ({ dataset: ds });
  assert.equal(f(b({})), '', '키 없음 = 패딩 글자 0(옛 cssText 바이트)');
  assert.equal(f(b({ padX: '', padY: '' })), '', '빈 키 = 없음');
  assert.equal(f(b({ padX: '12', padY: '8' })), 'padding:8px 12px;');
  assert.equal(f(b({ padX: '12' })), 'padding:0px 12px;', '한쪽만 = 다른 쪽 0');
  assert.equal(f(b({ padY: '30' })), 'padding:30px 0px;');
  assert.equal(f(b({ padX: '999', padY: '-5' })), 'padding:0px 200px;', '범위 0~200');
  assert.equal(f(b({ padX: 'abc' })), 'padding:0px 0px;', '쓰레기 = 0');
});

test('P3 renderQuoteBlock — 자식 있음 = 블럭(그릇 포함) · 자식 없음 = host(=블럭) · qt-inner 엔 안 붙임(판정 ③)', () => {
  const R = sliceBlock(QB, 'function renderQuoteBlock(');
  assert.match(R, /block\.style\.cssText = 'box-sizing:border-box;position:relative;display:block;'\s*\+\s*_qtPadCss\(block\)/, '★자식 있음 = 블럭 cssText 에 패딩');
  const hostWrites = R.match(/host\.style\.cssText = 'box-sizing:border-box;position:relative;display:grid;'[\s\S]*?;\n/g) || [];   // 쓰기 한 덩이 = 그 줄부터 다음 «;줄끝»까지
  assert.equal(hostWrites.length, 2, '[전제] host cssText 쓰기 둘(stack · inline)');
  hostWrites.forEach((w, i) => assert.match(w, /host === block \? _qtPadCss\(block\) : ''/, `★host 쓰기 ${i + 1} — 자식 없을 때만(host = 블럭) 패딩`));
});

test('P4 패널 — 표준 패딩 슬롯 두 칸 + 배선(dataset.padX/padY · rerender)', () => {
  assert.match(PQ, /import \{[^}]*\blayoutPadSlotHTML\b[^}]*\} from '\.\/_layout-section\.js'/, '★layoutPadSlotHTML import');
  assert.match(PQ, /sec\('padding', layoutPadSlotHTML\(\{ xId: 'qt-padx-number', yId: 'qt-pady-number'/, '★sec padding 표준 슬롯');
  for (const [id, key] of [['qt-padx-number', 'padX'], ['qt-pady-number', 'padY']]) {
    assert.match(PQ, new RegExp(`wireLayoutSection\\(\\{ commit, w: \\{ numberId: '${id}', min: L\\.${key}\\.min, max: L\\.${key}\\.max, apply: \\(v\\) => \\{ block\\.dataset\\.${key} = String\\(v\\); rerender\\(\\); \\} \\} \\}\\)`), `★${id} 배선`);
  }
});

test('P5 양성대조 — 새 블럭·옛 파일 = 키 없음(QUOTE_DEFAULTS · makeQuoteBlock 에 padX/padY 0)', () => {
  const D = sliceBlock(QB, 'const QUOTE_DEFAULTS = Object.freeze({');
  assert.doesNotMatch(D, /\bpad[XY]\b/);
  assert.doesNotMatch(sliceBlock(QB, 'function makeQuoteBlock('), /\bpad[XY]\b/);
});
