/* GRAD-BG-5-FOLLOWUPS-01 ②④ 겉모습 (지디 261204 GO · 시트 160 · 지디 grad-bg-5 02ab9085d 리뷰 남은 둘)
 *   실행: node --test tests/unit/grad-bg-5-look.test.mjs · 소스를 그대로 올려 돌린다(DOM 0)
 *   ② 꼬리·잎이 검정 — js/util/css-grad-svg.js cssFillToSvg 가 못 읽는 css 그라데이션 글자
 *     L1 turn · L2 rad·grad = 같은 deg 와 같은 정의   L3 «to 변/모서리» = css 규칙(모서리 = 0%·100% 줄이 맞은 모서리를 지남)
 *     L4 repeating-linear = 한 주기 선 + spreadMethod repeat   L4b repeating-radial = 반경 = 마지막 스탑 · repeat
 *     L5 var() 스탑 = style 의 stop-color(속성은 var 를 못 푼다)   L6 양성대조 — 꼴 밖 var 글자는 style 로 안 감
 *     L7 양성대조 — deg 선형·원형 정의는 옛 바이트 그대로(spreadMethod·style 0)
 *   ④ 숨은 섹션(비활성 변형 = display:none) 안 꼬리 — 잴 수 없으면 «자기 박스» 첫 칠에서 멈춰 몸과 어긋났다
 *     C4 chat syncChatTailGrads — 블럭이 크기 0 이면 크기가 생길 때 한 번 다시 맞춘다   C4c 양성대조 — 블럭은 보이는데 꼬리만 0(꼬리 크기 0) = 기다리지 않음
 *     M4 modal _decoHtml — 블럭 크기 0 + 그라데이션 = 크기 생기면 다시 그림 → 몸 박스 선(userSpaceOnUse)   M4c 양성대조 — 단색 = 기다리지 않음 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readSrc } from './_srcread.js';
const require = createRequire(import.meta.url);
const { sliceBlock } = require('./_slice-block.js');
const { loadModalModule, fakeBlock } = require('./_modal-harness.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const strip = (s) => s.replace(/^import .*$/mg, '').replace(/^export default .*$/mg, '').replace(/^export \{[\s\S]*?\};/mg, '').replace(/\bexport\s+/g, '');
const LIB = strip(readSrc(ROOT, 'js/props/gradient-model.js')) + '\n;' + strip(readSrc(ROOT, 'js/util/css-grad-svg.js'));
const M = new Function(LIB + '\n;return { cssFillToSvg, isCssGradient };')();
const attr = (def, k) => { const m = new RegExp(`\\s${k}="([^"]*)"`).exec(def); return m ? m[1] : null; };
const ST = '#ff0000 0%, #0000ff 100%';
const BOX = { x: 0, y: 0, w: 200, h: 100 };
const def = (css, box = BOX) => M.cssFillToSvg(css, 'g', box ? { box } : {}).def;

/* ── ② ── */
test('L1 ② turn = 같은 deg', () => {
  assert.equal(def(`linear-gradient(0.25turn, ${ST})`), def(`linear-gradient(90deg, ${ST})`));
});

test('L2 ② rad · grad = 같은 deg', () => {
  assert.equal(def(`linear-gradient(${Math.PI}rad, ${ST})`), def(`linear-gradient(180deg, ${ST})`));
  assert.equal(def(`linear-gradient(100grad, ${ST})`), def(`linear-gradient(90deg, ${ST})`));
});

test('L3 ② to 변/모서리 — 변 = 그 deg · 모서리 = 0% 줄이 맞은 모서리, 100% 줄이 그 모서리를 지남', () => {
  assert.equal(def(`linear-gradient(to right, ${ST})`), def(`linear-gradient(90deg, ${ST})`));
  assert.equal(def(`linear-gradient(to top, ${ST})`), def(`linear-gradient(0deg, ${ST})`));
  const d = def(`linear-gradient(to top left, ${ST})`);
  assert.match(d, /^<linearGradient /);
  assert.doesNotMatch(d, /stop-color="to /, '★방향 글자가 색 스탑이 됨(검정)');
  const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => Number(attr(d, k)));
  const t = ([cx, cy]) => ((cx - x1) * (x2 - x1) + (cy - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2);
  assert.ok(Math.abs(t([200, 100])) < 0.01 && Math.abs(t([0, 0]) - 1) < 0.01, `0% = 오른아래 · 100% = 왼위 (${t([200, 100])}, ${t([0, 0])})`);
  assert.equal(def(`linear-gradient(to bottom right, ${ST})`, null), def(`linear-gradient(135deg, ${ST})`, null), 'box 없음(잎 bbox) = 정사각 = 135deg');
});

test('L4 ② repeating-linear = 한 주기 선 + repeat', () => {
  const css = 'repeating-linear-gradient(90deg, #ff0000 0%, #0000ff 10%)';
  assert.equal(M.isCssGradient(css), true, '★그라데이션으로 안 봄');
  const r = M.cssFillToSvg(css, 'g', { box: { x: 0, y: 0, w: 100, h: 40 } });
  assert.equal(r.fill, 'url(#g)', `★css 글자 그대로 fill(검정): ${r.fill.slice(0, 40)}`);
  assert.equal(attr(r.def, 'spreadMethod'), 'repeat');
  assert.deepEqual(['x1', 'x2'].map((k) => Number(attr(r.def, k))), [0, 10]);
  assert.deepEqual([...r.def.matchAll(/offset="([^"]+)"/g)].map((m) => Number(m[1])), [0, 1]);
});

test('L4b ② repeating-radial = 반경 = 마지막 스탑 · repeat', () => {
  const r = M.cssFillToSvg('repeating-radial-gradient(circle, #ff0000 0%, #0000ff 20%)', 'g', { box: { x: 0, y: 0, w: 60, h: 80 } });
  assert.match(r.def, /^<radialGradient /);
  assert.equal(attr(r.def, 'spreadMethod'), 'repeat');
  assert.equal(Number(attr(r.def, 'r')), 10);
  assert.deepEqual([...r.def.matchAll(/offset="([^"]+)"/g)].map((m) => Number(m[1])), [0, 1]);
});

test('L5 ② var() 스탑 = style stop-color', () => {
  const d = def('linear-gradient(90deg, var(--brand-a) 0%, var(--b, #00ff00) 100%)');
  assert.doesNotMatch(d, /stop-color="var\(/, '★속성 stop-color 는 var() 를 못 푼다(검정)');
  assert.match(d, /style="stop-color:var\(--brand-a\)"/);
  assert.match(d, /style="stop-color:var\(--b, #00ff00\)"/);
});

test('L6 양성대조 — 꼴 밖 var 글자는 style 로 안 감', () => {
  for (const bad of ['var(--a);fill:red', 'var(--a, url(x))', 'var(a)']) {
    assert.doesNotMatch(def(`linear-gradient(90deg, ${bad} 0%, #0000ff 100%)`), /style=/, bad);
  }
});

test('L7 양성대조 — deg 선형·원형 = 옛 바이트', () => {
  assert.equal(def(`linear-gradient(90deg, ${ST})`), '<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="200" y2="50"><stop offset="0" stop-color="#ff0000"/><stop offset="1" stop-color="#0000ff"/></linearGradient>');
  assert.equal(def(`radial-gradient(circle, ${ST})`, { x: 0, y: 0, w: 60, h: 80 }), '<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="30" cy="40" r="50"><stop offset="0" stop-color="#ff0000"/><stop offset="1" stop-color="#0000ff"/></radialGradient>');
});

/* ── ④ ── */
function fakeRO() {
  const all = [];
  class RO { constructor(cb) { this.cb = cb; this.els = []; this.off = false; all.push(this); } observe(el) { this.els.push(el); } disconnect() { this.off = true; } }
  return { RO, all, fire() { all.filter((o) => !o.off).forEach((o) => o.cb([])); } };
}
const rect = (l, t, w, h) => ({ left: l, top: t, width: w, height: h });

const CHAT = readSrc(ROOT, 'js/blocks/chat-block.js');
function chatScene({ blockW, tailW }) {
  const ro = fakeRO();
  const defs = { innerHTML: 'FIRST' };
  const tail = { querySelector: () => defs, getBoundingClientRect: () => rect(300, 100, tailW, tailW ? 16 : 0) };
  const bub = { style: { background: `linear-gradient(90deg, ${ST})` }, getBoundingClientRect: () => rect(0, 0, blockW ? 300 : 0, blockW ? 100 : 0) };
  const msg = { classList: { contains: () => false }, querySelector: (s) => (s === '.chb-tail' ? tail : bub) };
  const block = { id: 'chb1', offsetWidth: blockW, querySelectorAll: () => [msg] };
  const sync = new Function('window', LIB + '\n;' + sliceBlock(CHAT, 'function syncChatTailGrads(') + '\nreturn syncChatTailGrads;')({ ResizeObserver: ro.RO });
  return { ro, defs, tail, bub, block, sync };
}

test('C4 ④ chat — 블럭 크기 0(숨은 변형 섹션) → 크기 생기면 몸 박스로 다시 맞춤', () => {
  const s = chatScene({ blockW: 0, tailW: 0 });
  s.sync(s.block);
  assert.equal(s.defs.innerHTML, 'FIRST', '[전제] 잴 수 없음 = 첫 칠 그대로');
  assert.equal(s.ro.all.length, 1, '★크기 생김을 안 기다림(보이게 돼도 꼬리 선이 자기 박스에 멈춤)');
  s.ro.fire();
  assert.equal(s.defs.innerHTML, 'FIRST', '아직 크기 0 이면 그대로 기다림');
  s.block.offsetWidth = 320; s.tail.getBoundingClientRect = () => rect(300, 100, 19, 16);
  s.bub.getBoundingClientRect = () => rect(0, 0, 300, 100);
  s.ro.fire();
  assert.match(s.defs.innerHTML, /gradientUnits="userSpaceOnUse"/, '크기 생김 → 몸 박스 선');
  assert.equal(s.ro.all.filter((o) => !o.off).length, 0, '한 번 맞추면 그만 본다');
});

test('C4c 양성대조 — 블럭은 보이고 꼬리만 0 = 안 기다림', () => {
  const s = chatScene({ blockW: 320, tailW: 0 });
  s.sync(s.block);
  assert.equal(s.ro.all.length, 0);
});

const WIN_TAIL = { getBubbleTailSVG: () => '<svg><path d="M0 0L19 0L0 16Z"/></svg>' };
function modalScene(bg) {
  const ro = fakeRO();
  const Mm = loadModalModule({ win: { ...WIN_TAIL, ResizeObserver: ro.RO } });
  const b = fakeBlock({ decoTail: 'right', bg });
  let deco = '';
  b.insertAdjacentHTML = (_p, h) => { deco += h; };
  b.querySelector = () => null; b.querySelectorAll = () => [];
  b.offsetWidth = 0; b.clientWidth = 0; b.clientHeight = 0;
  return { ro, Mm, b, render() { deco = ''; Mm.renderModalBlock(b); return decodeURIComponent((/src="data:image\/svg\+xml,([^"]+)"/.exec(deco) || [])[1] || ''); } };
}

test('M4 ④ modal — 블럭 크기 0 + 그라데이션 → 크기 생기면 다시 그려 몸 박스 선', () => {
  const s = modalScene(`linear-gradient(90deg, ${ST})`);
  const first = s.render();
  assert.match(first, /<linearGradient /, '[전제] 첫 칠');
  assert.doesNotMatch(first, /userSpaceOnUse/, '[전제] 잴 수 없음 = 자기 박스');
  assert.equal(s.ro.all.length, 1, '★크기 생김을 안 기다림');
  s.b.offsetWidth = 400; s.b.clientWidth = 400; s.b.clientHeight = 200;
  let again = '';
  s.b.insertAdjacentHTML = (_p, h) => { again += h; };
  s.ro.fire();
  assert.match(decodeURIComponent((/src="data:image\/svg\+xml,([^"]+)"/.exec(again) || [])[1] || ''), /gradientUnits="userSpaceOnUse"/, '다시 그림 = 몸 박스 선');
});

test('M4c 양성대조 — 단색 꼬리 = 안 기다림', () => {
  const s = modalScene('#ff0000');
  s.render();
  assert.equal(s.ro.all.length, 0);
});
