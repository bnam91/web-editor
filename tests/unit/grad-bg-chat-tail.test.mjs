/* grad-bg-chat-tail — Chat 말풍선 배경(bgLeft/bgRight) 그라데이션이 꼬리 SVG 까지 (탑 grad 블럭 3/5 · 261127)
 * 까닭: 꼬리 = 따로 그린 SVG · `fill:<linear-gradient…>` 는 SVG 가 못 받아 빈칸/검정.
 *   → 공용 js/util/css-grad-svg.js 가 같은 그림의 <linearGradient>/<radialGradient> 를 만든다(Chat·Modal·Laurel 한 길).
 *   꼬리는 렌더 뒤 말풍선 박스를 재서 userSpaceOnUse(몸과 같은 선 · 이어 보임) · id = 블럭 id + 메시지 번호(여럿 겹침 막기).
 * 칸
 *   CS1 도우미 — 단색 = 글자 그대로(옛 동작) · 모르는 글자 그대로 · conic = 첫 스탑 색
 *   CS2 선형 + box — userSpaceOnUse · 90deg 선 = 박스 왼쪽→오른쪽 · 가운데 높이
 *   CS3 선형 box 없음 — objectBoundingBox(0~1) · 0~1 밖 스탑 = 선을 늘려 0~1 로
 *   CS4 원형 + box — 중심 = 박스 가운데 · 반경 = 가운데→모서리(farthest-corner) · gradientTransform 실림
 *   CS5 id·색 글자 속성 이스케이프(남이 준 문서의 값)
 *   CT1 chat-block 꼬리 — cssFillToSvg 로 칠 · id 에 block.id · 렌더 끝·인라인 편집 끝에 박스 맞춤(syncChatTailGrads)
 * 양성대조: css-grad-svg.js 의 `gradientUnits="userSpaceOnUse"` 를 빼면 CS2 빨강
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const strip = (s) => s.replace(/^import .*$/mg, '').replace(/^export default .*$/mg, '').replace(/^export \{[\s\S]*?\};/mg, '').replace(/\bexport\s+/g, '');
const M = new Function(strip(readSrc(ROOT, 'js/props/gradient-model.js')) + strip(readSrc(ROOT, 'js/util/css-grad-svg.js')) + '\n;return { cssFillToSvg, isCssGradient };')();
const attr = (def, k) => { const m = new RegExp(`\\s${k}="([^"]*)"`).exec(def); return m ? m[1] : null; };

test('CS1 단색·모르는 글자·conic', () => {
  assert.deepEqual(M.cssFillToSvg('#ff0000', 'x'), { fill: '#ff0000', def: '' });
  assert.deepEqual(M.cssFillToSvg('var(--a)', 'x'), { fill: 'var(--a)', def: '' });
  assert.equal(M.cssFillToSvg('conic-gradient(from 0deg, #ff0000 0%, #0000ff 100%)', 'x').fill, '#ff0000');
});

test('CS2 선형 + box = userSpaceOnUse 몸 박스 선', () => {
  const r = M.cssFillToSvg('linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', 'g1', { box: { x: -10, y: -20, w: 100, h: 40 } });
  assert.equal(r.fill, 'url(#g1)');
  assert.match(r.def, /^<linearGradient id="g1" gradientUnits="userSpaceOnUse"/);
  assert.deepEqual(['x1', 'y1', 'x2', 'y2'].map((k) => Number(attr(r.def, k))), [-10, 0, 90, 0]);
  assert.equal((r.def.match(/<stop /g) || []).length, 2);
});

test('CS3 선형 box 없음 = bbox · 범위 밖 스탑', () => {
  const r = M.cssFillToSvg('linear-gradient(180deg, rgba(255,0,0,0.5) 0%, #0000ff 100%)', 'g2');
  assert.equal(attr(r.def, 'gradientUnits'), null);
  assert.deepEqual(['x1', 'y1', 'x2', 'y2'].map((k) => Number(attr(r.def, k))), [0.5, 0, 0.5, 1]);
  const o = M.cssFillToSvg('linear-gradient(90deg, #ff0000 -20%, #0000ff 100%)', 'g3');
  assert.equal(Number(attr(o.def, 'x1')), -0.2, '선을 스탑 범위까지 늘린다');
  assert.match(o.def, /offset="0" stop-color="#ff0000"/);
});

test('CS4 원형 + box — 중심·반경·transform', () => {
  const r = M.cssFillToSvg('radial-gradient(circle, #ff0000 0%, #0000ff 100%)', 'g4', { box: { x: 0, y: 0, w: 60, h: 80 }, transform: 'scale(-1,1) translate(-19,0)' });
  assert.match(r.def, /^<radialGradient /);
  assert.deepEqual(['cx', 'cy', 'r'].map((k) => Number(attr(r.def, k))), [30, 40, 50]);
  assert.equal(attr(r.def, 'gradientTransform'), 'scale(-1,1) translate(-19,0)');
});

test('CS5 이스케이프', () => {
  const r = M.cssFillToSvg('linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', 'a"b');
  assert.match(r.def, /id="a&quot;b"/);
});

test('CT1 chat-block 꼬리 = 공용 도우미 · 고유 id · 박스 맞춤', () => {
  const src = readSrc(ROOT, 'js/blocks/chat-block.js');
  assert.match(src, /import \{[^}]*cssFillToSvg[^}]*\} from '\.\.\/util\/css-grad-svg\.js'/);
  assert.doesNotMatch(src, /style="fill:\$\{bg\}/, '꼬리 fill 에 css 그라데이션 그대로 = 빈칸');
  assert.match(src, /block\.id/, 'id 에 블럭 id');
  const render = src.slice(src.indexOf('function renderChatBlock'), src.indexOf('if (!block._chatEditBound)'));
  assert.match(render, /syncChatTailGrads\(block\)/, '렌더 끝 박스 맞춤');
  const fin = src.slice(src.indexOf('const finishEdit'), src.indexOf('const finishNameEdit'));
  assert.match(fin, /syncChatTailGrads\(block\)/, '인라인 편집 끝(말풍선 크기 바뀜) 박스 맞춤');
});
