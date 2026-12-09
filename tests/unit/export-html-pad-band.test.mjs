/* export-html-pad-band — HTML 내보내기 = 패딩 띠 흔적(--gdt-pad-* 인라인 변수 · body.gdt-pad-on 규칙) 0 (pad-band-tb-13249 B3)
 *   저장 길은 section-serialize.js 접두사 쓸기 · PNG 는 withGuideOff 가 막는다. HTML 클론은 둘 다 안 거쳐 샜다.
 *   ⛔사본 금지 — 쓸기(prop-page.js sweepPadHintVars)·호출 줄(export-html.js)·거르개(EDITOR_ONLY_SEL)를 제품 소스에서 떼어 돌린다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sliceBlock } from './_slice-block.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const EXPORT = rd('js/io/export-html.js');
const FN = sliceBlock(EXPORT, 'async function exportHTMLFile() {', 'export-html.js');

/* 작은 가짜 DOM — style(순서 있는 이름 목록 + removeProperty) · classList · '[style*="x"]' / '.cls' 고르기만 */
function el(styles = {}, classes = [], kids = []) {
  const map = new Map(Object.entries(styles));
  const style = new Proxy({ removeProperty: (n) => map.delete(n) }, {
    get: (t, k) => (k === 'length' ? map.size : /^\d+$/.test(String(k)) ? [...map.keys()][+k] : t[k]),
  });
  const cls = new Set(classes);
  const node = {
    style, kids,
    classList: { remove: (...c) => c.forEach((x) => cls.delete(x)), contains: (c) => cls.has(c) },
    attr: () => [...map].map(([k, v]) => `${k}:${v}`).join(';'),
    querySelectorAll(sel) {
      const all = []; const walk = (n) => n.kids.forEach((c) => { all.push(c); walk(c); }); walk(node);
      const m = /^\[style\*="(.+)"\]$/.exec(sel);
      if (m) return all.filter((n) => n.attr().includes(m[1]));
      if (sel.startsWith('.')) return all.filter((n) => n.classList.contains(sel.slice(1)));
      throw new Error('가짜 DOM 이 모르는 고르개: ' + sel);
    },
    dump() { return `<${[...cls].join(' ')} style="${node.attr()}">${node.kids.map((k) => k.dump()).join('')}</>`; },
  };
  return node;
}

/* 제품 줄을 떼어 그대로 돌린다 — sweepPadHintVars 본체(prop-page) + exportHTMLFile 안의 호출 줄 */
function runExportBandStrip(clone) {
  const page = rd('js/props/prop-page.js');
  const prefix = page.match(/export const PAD_HINT_VAR_PREFIX = '[^']+';/);
  assert.ok(prefix, '⛔prop-page.js 에서 PAD_HINT_VAR_PREFIX 를 못 떼었다');
  const sweepSrc = prefix[0].replace(/^export /, '') + '\n' +
    sliceBlock(page, 'export function sweepPadHintVars(root = document) {', 'prop-page.js').replace(/^export /, '');
  const lines = FN.split('\n').filter((l) => /sweepPadHintVars\(clone\)/.test(l));
  assert.equal(lines.length, 1, `★exportHTMLFile 에 sweepPadHintVars(clone) 줄이 ${lines.length} 개 — 하나여야 한다`);
  new Function('clone', 'document', `${sweepSrc}\n${lines.join('\n')}`)(clone, null);
}

const tree = (on) => {
  const pad = on ? { '--gdt-pad-l': '20px', '--gdt-pad-r': '20px', '--gdt-pad-t': '30px' } : {};
  const ss = el({ padding: '0 20px', ...pad, '--gdt-padhint-color': '#0df' }, ['section-inner']);
  const fb = el({ ...(on ? { '--gdt-pad-b': '8px' } : {}), width: '100px' }, ['frame-block']);
  return el({}, [], [el({ ...(on ? { '--gdt-pad-l': '4px' } : {}), color: 'red' }, ['section-block'], [ss, fb])]);
};

test('P1 ★띠 켠 채 — 클론의 --gdt-pad-* 인라인 변수 0 · 다른 선언(색 고르개 --gdt-padhint-color 포함)은 남음', () => {
  const clone = tree(true);
  assert.match(clone.dump(), /--gdt-pad-/, '[양성대조] 입력엔 띠 변수가 있다');
  runExportBandStrip(clone);
  const out = clone.dump();
  assert.doesNotMatch(out, /--gdt-pad-/, '★인라인 --gdt-pad-* 가 내보내기에 남았다');
  for (const keep of ['padding:0 20px', '--gdt-padhint-color:#0df', 'width:100px', 'color:red']) assert.ok(out.includes(keep), `★띠 아닌 선언 ${keep} 이 지워졌다`);
});

test('P2 띠 끈 채 — 걷기 줄은 아무것도 안 바꾼다(바이트 무변)', () => {
  const clone = tree(false);
  const before = clone.dump();
  runExportBandStrip(clone);
  assert.equal(clone.dump(), before);
});

test('P3 쓸기는 «문서 접합 전» 클론에 — stripEditorOnlyForCapture 뒤 · clone.innerHTML 앞 · prop-page 한 벌을 import · <body> 는 맨 글(gdt-pad-on 을 실을 길 없음)', () => {
  assert.match(EXPORT, /import \{ sweepPadHintVars \} from '\.\.\/props\/prop-page\.js';/, '★쓸기 한 벌(prop-page)을 안 가져온다 — 사본을 만들지 마라');
  const a = FN.indexOf('stripEditorOnlyForCapture(clone);'), b = FN.indexOf('sweepPadHintVars(clone);'), c = FN.indexOf('${clone.innerHTML}');
  assert.ok(a >= 0 && b > a && c > b, `★순서 어긋남 strip=${a} sweep=${b} innerHTML=${c}`);
  assert.match(FN, /\n<body>\n/, '★배송본 <body> 가 맨 글이 아니다 — 라이브 body 클래스(gdt-pad-on)가 실릴 길이 생겼다');
});

test('P4 앱 CSS 수확 거르개 — body.gdt-pad-on 규칙(띠 그리기)은 배송본 <style> 에 안 실림 · 띠 없는 .section-inner 는 실림', () => {
  const src = rd('js/io/export-css-collect.js');
  const m = src.match(/const EDITOR_ONLY_SEL = new RegExp\(\[([\s\S]*?)\]\.join\('\|'\),\s*'i'\)/);
  assert.ok(m, '⛔제품에서 EDITOR_ONLY_SEL 을 못 떼었다');
  const frags = [...m[1].replace(/\/\*[\s\S]*?\*\//g, ' ').matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1].replace(/\\(.)/g, '$1'));
  const re = new RegExp(frags.join('|'), 'i');
  for (const sel of ['body.gdt-pad-on .section-inner::before', 'body.gdt-pad-on .frame-block:not(.has-bg-opacity)[style*="--gdt-pad-l"]::before', 'body.gdt-pad-on .section-inner'])
    assert.ok(re.test(sel), `★${sel} 이 배송본 <style> 에 실린다`);
  assert.ok(!re.test('.section-inner'), '[음성대조] 띠 아닌 .section-inner 규칙까지 걸렀다');
});
