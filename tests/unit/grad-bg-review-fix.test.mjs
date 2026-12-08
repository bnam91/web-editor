/* grad-bg-review-fix — 지디 독립 리뷰(02ab9085d) 작은 고침 둘 (탑 grad 261127)
 * 칸
 *   RV1 슬라이드 칸 복제(duplicateSlideCell)가 사본을 다시 그린다(rerenderTree) — 안 그리면 사본의 채팅 꼬리·월계 잎이
 *       원본 그라데이션 url(#원본id) 을 가리켜 원본을 지우면 칠이 사라진다(그림 확인 = tests/dom/grad-bg-5 G6)
 *   RV2 Modal bg 그라데이션 검사 = 피커 문법 허용 목록(parseGradientStrict) — 따옴표 든 값(cssText 뒤 선언을 먹음) 거절 · 정상 선형·원형 통과 · conic 거절(옛 그대로)
 * 양성대조: RV1 = 칸 복제에서 rerenderTree 줄을 빼면 빨강 · RV2 = _mdlBgOk 를 옛 _MDL_GRAD_RE 로 되돌리면 따옴표 칸 빨강
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sliceBlock } from './_slice-block.js';

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const { loadModalModule } = require('./_modal-harness.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('RV1 슬라이드 칸 복제 = 사본 다시 그리기(새 id 로 정의)', () => {
  const fn = sliceBlock(readSrc(ROOT, 'js/blocks/slide-block.js'), 'export function duplicateSlideCell(');
  const at = fn.indexOf('from.after(c)'), rr = fn.search(/window\.rerenderTree\??\.?\(c\)/);
  assert.ok(at > 0, '[전제] from.after(c)');
  assert.ok(rr > at, '사본이 문서에 들어간 뒤 rerenderTree(c)');
});

test('RV2 Modal bg 그라데이션 = 피커 문법만', () => {
  const M = loadModalModule();
  const mk = (bg) => M.makeModalBlock({ bg }).block.dataset.bg;
  const dflt = M.makeModalBlock({}).block.dataset.bg;
  for (const ok of ['linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', 'radial-gradient(circle, rgba(255,0,0,0.5) 0%, #0000ff 100%)', 'linear-gradient(#ff0000, #0000ff)']) {
    assert.equal(mk(ok), ok, ok);
  }
  for (const bad of [
    'linear-gradient(90deg, #ff0000 0%, #0000ff 100%" onload="x)',
    "linear-gradient(90deg, #ff0000 0%, '#0000ff' 100%)",
    'linear-gradient(90deg, "a" 0%, #0000ff 100%)',
    'linear-gradient(to right, #ff0000 0%, #0000ff 100%)',
    'conic-gradient(from 0deg, #ff0000 0%, #0000ff 100%)',
  ]) assert.equal(mk(bad), dflt, bad);
});
