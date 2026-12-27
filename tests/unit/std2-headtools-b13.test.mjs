/* std2-headtools-b13 — 0.9.14 RP-STD2-MATRIX-B13 «머리 손잡이 빠짐»(시트 135행 · MATRIX.md:221) · 탑 W4 261127
 * 소스만 잰다(코드 = 주석 걷은 본문) — 절 머리 오른쪽 손잡이 = 표준 부품(기능 없음 = 보류·막힘 표식 · 가짜 단추 0) · 표 ~/tp-briefs/out-tp-0914-std2-headtools.md
 * ⚠️되돌리면 빨개진다: 그 절에서 headTools 를 빼는 순간.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { stripCommentsTA } = require('./_strip-comments.js');
const JS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../js');
const code = (f) => stripCommentsTA(fs.readFileSync(path.join(JS, f), 'utf8'));
const secLine = (s, key, from = 0) => { const i = s.indexOf(`sec('${key}'`, from); assert.ok(i >= 0, `sec('${key}') 없음`); return s.slice(i, s.indexOf('\n', i)); };

test('H1 Slide Appearance — 머리 눈 = appearanceHeadToolsHTML(보류 표식)', () => {
  assert.match(secLine(code('props/prop-slide.js'), 'appearance'), /headTools: appearanceHeadToolsHTML\(\{ prefix: 'sld' \}\)/);
});

test('H2 Cert Effects — 머리 = fxAddOffHTML(붙일 효과 없음 · 비활성 + 까닭)', () => {
  const s = code('props/prop-cert.js');
  assert.match(s, /\{ id: 'crt-fx-section', headTools: fxAddOffHTML\('crt', '[^']+'\) \}/);
});

/* ★기대 바뀜(지디 261227 H3 판 (a) · U403 68 Effects 접기 · 깃발 켬만): headTools 뒤 «, ...(FAMILY.frame ? { fold: 'open' } : {})» spread 하나만 덧 허용 · 그 밖 엄격 */
const H3 = /\{ headTools: fxAddOffHTML\('zm', '[^']+'\)(?:, \.\.\.\((?:!!)?(?:window\.)?(?:dstdApply\?\.)?FAMILY\??\.frame \? \{ fold: 'open' \} : \{\}\))? \}\),\s*\n\s*sec\('special'/;
test('H3 Zoom Effects — 머리 = fxAddOffHTML(붙일 효과 없음 · 비활성 + 까닭)', () => {
  assert.match(code('props/prop-zoom.js'), H3);
});
test('H3 자 이빨 — 옛 꼴·spread 꼴 초 · headTools 걷음·다른 spread 빨', () => {
  const tail = "),\n      sec('special'";
  const base = "{ headTools: fxAddOffHTML('zm', '까닭') }";
  assert.match(base + tail, H3, '옛 꼴(spread 없음) 초');
  for (const sp of ["...(FAMILY.frame ? { fold: 'open' } : {})", "...(window.dstdApply?.FAMILY?.frame ? { fold: 'open' } : {})"]) assert.match(`{ headTools: fxAddOffHTML('zm', '까닭'), ${sp} }` + tail, H3, 'spread 꼴 초: ' + sp);
  assert.doesNotMatch("{ fold: 'open' }" + tail, H3, '[양성] headTools 걷음 빨');
  assert.doesNotMatch("{ headTools: fxAddOffHTML('zm', '까닭'), ...(FAMILY.frame ? { fold: 'closed' } : {}) }" + tail, H3, '[양성] 다른 spread 빨');
  assert.doesNotMatch("{ headTools: fxAddOffHTML('zm', '까닭'), extra: 1 }" + tail, H3, '[양성] 다른 덧 빨');
});

test('H4 Coin Position — 머리 = positionHeadToolsHTML(회전 없음 = 막힘 표식)', () => {
  const s = code('props/prop-sticker.js');
  /* ★기대 바뀜(rpqa asks S13 g2#12 · 탑 261128 — 이펙트·코인도 Rotation 칸(stk-rot-num)이 생겨 머리 = 스티커 공용 'stk' 부품(슬라이드 산다)) */
  assert.match(s, /position: \(isText \|\| isIcon \|\| basic \|\| isGlow \|\| isCoin\) \? \{ headTools: positionHeadToolsHTML\(\{ prefix: isText \? 'stk-t' : isIcon \? 'stk-icon' : 'stk' \}\) \}/);
});
