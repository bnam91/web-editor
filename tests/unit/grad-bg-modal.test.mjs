/* grad-bg-modal — Modal 배경(dataset.bg) 그라데이션: 만들 때 검사 · 꼬리 data:svg (탑 grad 블럭 4/5 · 261127)
 * 까닭: ⑴ makeModalBlock 의 색 검사(_MDL_COLOR_RE = hex·rgb·hsl·var)가 그라데이션을 버려 기본색으로 돌아갔다
 *       ⑵ 꼬리 = img(data:svg) 의 path fill= · css 그라데이션은 SVG fill 이 못 받아 빈칸/검정.
 *   → bg 만 그라데이션 허용(테두리·글자·아이콘 색은 그대로 단색 검사) · 꼬리 = 공용 css-grad-svg(몸 박스 선 · data: 그림 안이라 id 겹침 없음).
 * 칸
 *   MB1 makeModalBlock({bg: 선형/원형}) → dataset.bg 글자 그대로
 *   MB2 cssText 를 깨는 글자(; { } url()) 는 여전히 거절 → 기본색
 *   MB3 테두리 색에 그라데이션 → 거절(bg 만 넓힘)
 *   MB4 꼬리 + 그라데이션 배경 → data:svg 안 <linearGradient> · path fill=url(#…) · css 글자 fill 0
 *   MB5 꼬리 + 단색 → 옛 바이트(fill="<색>" · defs 0)
 * 양성대조: modal-block.js 의 bg 검사를 _MDL_COLOR_RE 하나로 되돌리면 MB1 빨강
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { loadModalModule, fakeBlock } = createRequire(import.meta.url)('./_modal-harness.js');

const LIN = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';
const RAD = 'radial-gradient(circle, rgba(255,0,0,0.5) 0%, #0000ff 100%)';
const mk = (M, opts) => M.makeModalBlock(opts).block;
const WIN = { getBubbleTailSVG: () => '<svg><path d="M0 0L19 0L0 16Z"/></svg>' };   // 꼬리 모양 원천(window) 가짜
const tailSvg = (M, ds) => {
  const b = fakeBlock({ decoTail: 'left', ...ds });
  let deco = '';
  b.insertAdjacentHTML = (_p, h) => { deco += h; };
  b.querySelector = () => null; b.querySelectorAll = () => [];
  M.renderModalBlock(b);
  const m = /src="data:image\/svg\+xml,([^"]+)"/.exec(deco);
  assert.ok(m, '[전제] 꼬리 img 가 그려졌다');
  return decodeURIComponent(m[1]);
};

test('MB1 만들 때 그라데이션 bg 글자 그대로', () => {
  const M = loadModalModule();
  assert.equal(mk(M, { bg: LIN }).dataset.bg, LIN);
  assert.equal(mk(M, { bg: RAD }).dataset.bg, RAD);
});

test('MB2 cssText 깨는 글자는 거절', () => {
  const M = loadModalModule();
  const dflt = mk(M, {}).dataset.bg;
  for (const bad of ['linear-gradient(90deg, red 0%, blue 100%);color:red', 'linear-gradient(90deg, #fff 0%, #000 100%)}', 'linear-gradient(url(x), #000)']) {
    assert.equal(mk(M, { bg: bad }).dataset.bg, dflt, bad);
  }
});

test('MB3 테두리 색은 그대로 단색만', () => {
  const M = loadModalModule();
  assert.notEqual(mk(M, { borderColor: LIN }).dataset.borderColor, LIN);
});

test('MB4 꼬리 + 그라데이션 = SVG 정의', () => {
  const M = loadModalModule({ win: WIN });
  const svg = tailSvg(M, { bg: LIN });
  assert.match(svg, /<linearGradient /);
  assert.match(svg, /<path [^>]*fill="url\(#[\w-]+\)"/);
  assert.doesNotMatch(svg, /fill="linear-gradient/);
});

test('MB5 꼬리 + 단색 = 옛 바이트', () => {
  const M = loadModalModule({ win: WIN });
  const svg = tailSvg(M, { bg: '#ff0000' });
  assert.match(svg, /<path [^>]*fill="#ff0000"/);
  assert.doesNotMatch(svg, /<defs>|Gradient/);
});
