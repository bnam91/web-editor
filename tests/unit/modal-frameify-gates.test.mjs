/* modal-frameify-gates — M1 「프레임화 하기」 소스 자물쇠 (2026-10-04, M1 레인)
 * 행동은 tests/dom/modal-frameify*.dom.spec.js 가 잰다(playwright — node --test 스위트 밖). 여기는 «node --test 안»에서
 * 빨개질 수 있는 것만: 두 자리가 같은 수를 보는가 · 금지 문구 · 처리기 순서 · 삽입 갈래 두 곳에 R6 가 걸렸나 · 스크립트 줄.
 * ⚠️이 파일만 보고 「보호된다」고 믿지 마라 — 행동은 DOM 시험 몫이다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { sliceBlock, sliceCall } from './_slice-block.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = (rel) => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const FZ = src('js/blocks/modal-frameify.js');
const MB = src('js/blocks/modal-block.js');
const PM = src('js/props/prop-modal.js');
const BF = src('js/block-factory.js');
const IX = src('index.html');

/* ★기대 바뀜(rp119 RP-MODAL-HIGHLIGHT-SELECTION-01 · 현빈 승인 261119 · AUDIT R1) — 모달 형광펜이 슬롯 «상자 칠»(_highlightCss #fff2a8)에서
 *   글자 길이 span.tb-hl(슬롯 HTML)로 바뀌었다 ⇒ «두 자리가 같은 색»이 아니라 «두 자리가 같은 거르개(MODAL_RICH_TEXT_OPTS)로 tb-hl 을 살리고 상자 칠이 0» 을 잰다. */
test('G1 형광펜 — 모달 렌더·프레임화가 같은 거르개(MODAL_RICH_TEXT_OPTS · tb-hl)를 쓰고, 상자 칠(#fff2a8 · HIGHLIGHT_BG)이 어디에도 없다', () => {
  assert.match(MB, /export const MODAL_RICH_TEXT_OPTS = Object\.freeze\(\{ classes: Object\.freeze\(\['tb-hl'\]\)/);
  assert.match(MB, /sanitizeRichTextHtml\(htmlValue, MODAL_RICH_TEXT_OPTS\)/);
  assert.match(FZ, /sanitizeRichTextHtml\(html, MODAL_RICH_TEXT_OPTS\)/);
  for (const [n, t] of [['modal-block.js', MB], ['modal-frameify.js', FZ]]) {
    assert.ok(!/background-color:#fff2a8|HIGHLIGHT_BG =|function _highlightCss/.test(t), `${n} 에 옛 상자 형광펜이 남았다`);
  }
});

test('G2 icon-stack 간격 9px — 모달 렌더 상수와 프레임화가 같은 값', () => {
  const a = MB.match(/justify-content:\$\{jv\};gap:(\d+)px;text-align:center;/)?.[1];
  const b = FZ.match(/st\.gap = '(\d+)px'/)?.[1];
  assert.ok(a && b);
  assert.equal(b, a);
});

test('G3 금지 문구 — 「되돌릴 수 없」이 프레임화·패널 어디에도 없다(지디 조건: 말로 막지 말고 되게)', () => {
  for (const [n, s] of [['modal-frameify.js', FZ], ['prop-modal.js', PM]]) {
    const code = s.split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    assert.ok(!code.includes('되돌릴 수 없'), `${n} 에 금지 문구`);
  }
});

test('G4 가로 형태 까닭 — 「아직 안 됩니다」 단독이 아니라 «왜»를 말한다', () => {
  const r = FZ.match(/FRAMEIFY_HORIZONTAL_REASON = '([^']+)'/)?.[1] || '';
  assert.ok(r.includes('세로로만'), r);
  assert.ok(r.includes('가로'), r);
});

/* ★기대 바뀜(117 RP-KIND-CONVERT-MENU-01 · 시안 22 — 종류 바꾸기 = 머리 이름 메뉴 · 띠 disabled 넷·Quote 걷음): 「프레임화」 = 형태 드롭다운 «구조» 칸 → 머리 이름 메뉴 «Frame» — 변형 처리기엔 갈래가 아예 없다(가짜 «변형 바꿈» 칸 원천 없음) · 메뉴 배선이 frameifyModal 을 부른다 */
test('G5 처리기 — 변형 처리기에 「프레임화」 갈래 없음 · 머리 메뉴 «Frame» = frameifyModal', () => {
  const at = PM.indexOf("sel?.addEventListener('change'");
  assert.ok(at > 0);
  /* ★163 — 고정 창 대신 등록 호출을 짝 괄호까지(sliceCall) · 콜백이 이름이면 그 function 본문(febeb65c 꼴 · ⛔창 넓히기). */
  const CH = "sel?.addEventListener('change'";
  const chCall = sliceCall(PM, CH);
  const chNamed = /^\s*,\s*([A-Za-z_$][\w$]*)\s*[,)]/.exec(chCall.slice(CH.length));
  const body = chNamed ? sliceBlock(PM, `function ${chNamed[1]}(`) : chCall;
  assert.equal(body.indexOf('__frameify'), -1, '변형 처리기에 프레임화 갈래가 남았다');
  assert.ok(body.indexOf('applyModalVariant(') > 0, '[전제] 변형 처리기');
  assert.equal(PM.indexOf('__frameify'), -1, '형태 드롭다운에 «프레임화» 칸이 남았다');
  assert.match(PM, /wireKindMenu\(propPanel, \(k\) => \{ if \(k === 'frame'\) window\.frameifyModal\?\.\(block\); \}\)/, '머리 메뉴 «Frame» → frameifyModal');
});

test('G6 R6 — 프레임 흐름 갈래 두 곳(addTextBlock · addBlankTextBlock)이 applyFrameRowTextStyle 을 부른다 · applyTextOpts «앞»', () => {
  for (const fn of ['function addTextBlock(', 'function addBlankTextBlock(']) {
    const s = BF.indexOf(fn); const e = BF.indexOf('\nfunction ', s + 10);
    const body = BF.slice(s, e);
    const hook = body.indexOf('applyFrameRowTextStyle(activeSS');
    assert.ok(hook > 0, `${fn} 에 R6 걸이가 없다`);
  }
  const s = BF.indexOf('function addTextBlock('); const body = BF.slice(s, BF.indexOf('\nfunction ', s + 10));
  assert.ok(body.indexOf('applyFrameRowTextStyle(activeSS') < body.indexOf('applyTextOpts(block, tf, _opts'), '명시 opts 가 템플릿을 이겨야 한다 — 템플릿이 먼저');
});

test('G7 스크립트 줄 — modal-frameify.js 가 modal-block.js «뒤»에 실린다 · modal-block.js 는 프레임화 코드를 모른다', () => {
  const a = IX.indexOf('js/blocks/modal-block.js'), b = IX.indexOf('js/blocks/modal-frameify.js');
  assert.ok(a > 0 && b > a);
  assert.ok(!/frameify/i.test(MB), 'modal-block.js 를 건드렸다 — 프레임화는 별 파일이다(렌더 바이트 무변경)');
});
