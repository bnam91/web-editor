/* sanitize-svg-allowtext — opts.allowText(0.9.13 144행 VISUAL-9-SVG-ICON-ID-TEXT-01 · 현빈 261126 «svg 정리 범위를 넓혀» · 지디 GO 범위)
 *
 * ★무엇을 잠그나
 *   T0 기본(안 켬) = 옛 바이트 그대로 — text·tspan 버림 + dropped 에 text(«빠진 요소: text» 토스트) · allowText:false 와 같은 글자
 *   T1 켬 = <text>·<tspan> 과 그 안 글자가 남고 «다시 읽어도 같은 글자»
 *   T2 짓궂은 입력(켬) — on* · href/xlink:href · textPath · 글자 안 script · 실체참조로 감싼 태그 · ]]> · CDATA · 주석 ·
 *      따옴표 깨기 · style · font-family 의 url(/역슬래시 · <style>@font-face · 허용 밖 속성(id·class·data-*)
 *   T3 멱등 · T4 긴/깊은 입력도 선형 · 상한 그대로
 * ⚠️문자열만 본다. 브라우저에서 아무것도 안 도는지는 tests/dom/marking-icon-label.dom.spec.js M3 · M4 가 잰다.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../');
const src = readSrc(REPO, 'js/util/sanitize-svg.js');
const names = [...src.matchAll(/export\s+(?:const|function)\s+([A-Za-z0-9_$]+)/g)].map((m) => m[1]);
const { sanitizeSvgString: clean, SVG_ALLOWED_TAGS, SVG_MAX_LEN } = new Function(src.replace(/\bexport\s+/g, '') + `\n;return { ${names.join(', ')} };`)();

const W = (b) => `<svg viewBox="0 0 10 10">${b}</svg>`;
const T = (b, d) => clean(W(b), { allowText: true, ...(d ? { dropped: d } : {}) });
const OK_TAGS = new Set([...SVG_ALLOWED_TAGS, 'text', 'tspan']);

/** 출력의 모든 태그가 «이 파일이 적는 꼴»(<이름 a="…" …> · 값 안에 < > " 없음)이고 허용 태그이며 on*·href 가 없다. */
function tagsSafe(out, label) {
  for (const m of out.matchAll(/<[^>]*>/g)) {
    const t = m[0];
    assert.match(t, /^<\/?[A-Za-z]+(?: [A-Za-z][A-Za-z0-9_.-]*="[^"<>]*")*\/?>$/, `${label}: 태그 꼴 ${t}`);
    const nm = /^<\/?([A-Za-z]+)/.exec(t)[1];
    assert.ok(OK_TAGS.has(nm), `${label}: 허용 밖 태그 ${nm}`);
    const attrs = [...t.matchAll(/ ([A-Za-z][A-Za-z0-9_.-]*)="/g)].map((a) => a[1].toLowerCase());
    assert.ok(!attrs.some((a) => a.startsWith('on') || a === 'href' || a === 'src' || a === 'style' && /url\(|\\/.test(t)), `${label}: 위험 속성 ${t}`);
  }
  assert.equal(clean(out, { allowText: true }), out, `${label}: 멱등`);
}
/** 바깥 태그를 걷고 실체참조를 푼 «보이는 글자» — 다시 읽은 글자(브라우저 textContent 와 같은 뜻). */
const textOf = (out) => out.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('T0 기본(안 켬) = 옛 바이트 — 글자 버림 + dropped', () => {
  const fx = [
    ['<rect width="1"/><text x="1" y="2">HELLO</text>', '<svg viewBox="0 0 10 10"><rect width="1"/></svg>', ['text']],
    ['<title>t</title><text>A<tspan>B</tspan></text>', '<svg viewBox="0 0 10 10"><title>t</title></svg>', ['text']],
    ['<tspan>B</tspan><path d="M0 0"/>', '<svg viewBox="0 0 10 10"><path d="M0 0"/></svg>', ['tspan']],
  ];
  for (const [b, want, wd] of fx) {
    const d = [], d2 = [];
    assert.equal(clean(W(b), { dropped: d }), want, b);
    assert.deepEqual(d, wd);
    assert.equal(clean(W(b), { dropped: d2, allowText: false }), want, 'allowText:false = 기본');
    assert.equal(clean(W(b), { allowText: 'yes' }), want, '참(true) 아닌 값 = 기본');
  }
});

test('T1 켬 = text·tspan·글자가 남고 다시 읽어도 같은 글자', () => {
  const d = [];
  const a = T('<text x="1" y="2">HELLO</text>', d);
  assert.equal(a, W('<text x="1" y="2">HELLO</text>'));
  assert.deepEqual(d, []);
  const b = T('<text x="1" y="2" text-anchor="middle" font-family="\'Noto Sans\', sans-serif" font-size="4" fill="#123">A<tspan dx="1" font-weight="700" letter-spacing="0.1">B</tspan>C</text>');
  assert.equal(b, W('<text x="1" y="2" text-anchor="middle" font-family="\'Noto Sans\', sans-serif" font-size="4" fill="#123">A<tspan dx="1" font-weight="700" letter-spacing="0.1">B</tspan>C</text>'));
  assert.equal(textOf(b), 'ABC');
  assert.equal(textOf(T('<text>5 &lt; 6 &amp; "q"</text>')), '5 < 6 & "q"', '실체참조 한 번 풀고 다시 이스케이프');
  tagsSafe(a, 'T1a'); tagsSafe(b, 'T1b');
});

test('T2 짓궂은 입력(켬) — 태그·속성으로 살아나는 것 0', () => {
  const cases = [
    ['<text onload="alert(1)" onclick="x()" x="1">T</text>', W('<text x="1">T</text>')],
    ['<text href="javascript:alert(1)" xlink:href="#a"><tspan href="x" xlink:href="y">T</tspan></text>', W('<text><tspan>T</tspan></text>')],
    ['<text><textPath href="#p">TP</textPath>after</text>', W('<text>after</text>'), ['textpath']],
    ['<text>a<script>window.__x=1</script>b</text>', W('<text>ab</text>'), ['script']],
    ['<text>&lt;img src=x onerror=alert(1)&gt;</text>', W('<text>&lt;img src=x onerror=alert(1)&gt;</text>')],
    ['<text>&#60;img src=x onerror=alert(1)&#62;</text>', W('<text>&lt;img src=x onerror=alert(1)&gt;</text>')],
    ['<text>&amp;lt;b&amp;gt;</text>', W('<text>&amp;lt;b&amp;gt;</text>')],
    ['<text>]]&gt; ]]></text>', W('<text>]]&gt; ]]&gt;</text>')],
    ['<text><![CDATA[<img src=x onerror=alert(1)>]]></text>', W('<text>]]&gt;</text>')],
    ['<text>a<!-- <img src=x onerror=alert(1)> -->b</text>', W('<text>ab</text>')],
    [`<text x='1" onload=alert(1)'>Q</text>`, W('<text>Q</text>')],
    [`<text x='1" onload=x'>Q</text>`, W('<text x="1&quot; onload=x">Q</text>')],
    ['<text x="1&quot; onload=alert(1)">Q</text>', W('<text>Q</text>')],
    ['<text x="1&quot; onload=x">Q</text>', W('<text x="1&quot; onload=x">Q</text>')],
    ['<text style="fill:red;font-family:url(https://e/x.woff);background:url(x)">S</text>', W('<text style="fill:red">S</text>')],
    ['<text style="fill:red;font-family:Arial">S</text>', W('<text style="fill:red">S</text>')],
    ['<text font-family="url(https://evil/f.woff)">F</text>', W('<text>F</text>')],
    ['<text font-family="a\\62 c">F</text>', W('<text>F</text>')],
    ['<text font-family="x" font-size="expression(alert(1))">F</text>', W('<text font-family="x">F</text>')],
    ['<style>@font-face{font-family:x;src:url(https://evil/f.woff)}</style><text>S</text>', W('<text>S</text>'), ['style']],
    ['<text id="stk-count-label" class="x" data-a="1" mask="url(#m)" textLength="9">I</text>', W('<text>I</text>')],
    ['<a href="javascript:1"><text>link</text></a><foreignObject><text>fo</text></foreignObject>', W(''), ['a', 'foreignobject']],
    ['<text>x</text></svg><script>alert(1)</script>', W('<text>x</text>')],
  ];
  for (const [b, want, wd] of cases) {
    const d = [];
    const out = T(b, d);
    assert.equal(out, want, b);
    assert.deepEqual(d, wd || [], `dropped: ${b}`);
    tagsSafe(out, b);
    /* 옛 세척기(기본 길)보다 위험해지지 않는다 — 기본 길 출력의 태그·속성에 text·tspan 과 그 이름 허용 속성만 더해진다 */
    const old = clean(W(b));
    assert.equal(out.replace(/<\/?(?:text|tspan)\b[^>]*>/g, '').replace(/>[^<]+</g, '><'), old.replace(/>[^<]+</g, '><'), `옛 길 + text·tspan 뿐: ${b}`);
  }
});

test('T3 멱등 — 켠 출력을 다시 걸러도 같은 글자(idPrefix 길 포함)', () => {
  const s = W('<defs><linearGradient id="g"><stop offset="0"/></linearGradient></defs><text fill="url(#g)">A&amp;B &#38; &lt;</text>');
  const o = clean(s, { allowText: true });
  assert.equal(clean(o, { allowText: true }), o);
  const p = clean(s, { allowText: true, idPrefix: 'icnp0-' });
  assert.match(p, /<text fill="url\(#icnp0-g\)">A&amp;B &amp; &lt;<\/text>/, '글자 안 fill 도 접두사 · 제 id 를 가리킨다');
});

test('T4 긴·깊은 입력 — 선형 · 상한 그대로', () => {
  const deep = W('<text>'.repeat(2800) + 'x');
  assert.ok(deep.length <= SVG_MAX_LEN);
  let t0 = Date.now();
  const o = clean(deep, { allowText: true });
  assert.ok(Date.now() - t0 < 500, `깊은 중첩 ${Date.now() - t0}ms`);
  assert.equal((o.match(/<\/text>/g) || []).length, 2800, '안 닫힌 것은 끝에서 닫는다');
  const unclosed = W('<text x="1'.repeat(1800));
  t0 = Date.now(); clean(unclosed, { allowText: true });
  assert.ok(Date.now() - t0 < 500, '안 닫힌 따옴표 줄');
  const flat = W('<tspan>ab</tspan>'.repeat(1100));
  assert.ok(flat.length <= SVG_MAX_LEN);
  t0 = Date.now(); assert.equal(clean(flat, { allowText: true }), flat); assert.ok(Date.now() - t0 < 500);
  assert.equal(clean(W('<text>' + 'a'.repeat(SVG_MAX_LEN) + '</text>'), { allowText: true }), '', '상한 넘으면 \'\'(옛 그대로)');
});

/* T5 지디 144 리뷰(261126) — allowText 는 아이콘 라이브러리 길만 · 다른 부르는 곳(①②③⑤ · 벡터 · Figma 가져오기 …)은 기본 꺼짐.
   js/ 아래 «allowText» 낱말이 든 파일 = 세척기 + 두 자리뿐(새 자리는 여기 명부에 올리고 머리말 소비자 목록도 고쳐라). */
test('T5 allowText 를 넘기는 파일 = prop-iconify · library-panel 뿐(나머지 소비자 = 기본)', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.m?js$/.test(e.name) ? [path.join(d, e.name)] : []));
  const users = walk(path.join(REPO, 'js')).filter((f) => /allowText/.test(readSrc(f))).map((f) => path.relative(REPO, f).split(path.sep).join('/')).sort();
  assert.deepEqual(users, ['js/panels/library-panel.js', 'js/props/prop-iconify.js', 'js/util/sanitize-svg.js']);
  for (const f of ['js/blocks/sticker-block.js', 'js/count-sticker-tool.js', 'js/blocks/modal-block.js', 'js/blocks/canvas-block.js', 'js/props/prop-sticker.js', 'js/panels/iconify-panel.js', 'js/blocks/vector-block.js']) {
    assert.match(readSrc(REPO, f), /sanitize(?:SvgString|IconMarkup)\(/, `[전제] ${f} 는 세척기를 부른다`);
  }
  assert.equal(clean('<svg><text>A</text></svg>', { dropped: [] }).includes('<text'), false, '기본 = 글자 없음');
});
