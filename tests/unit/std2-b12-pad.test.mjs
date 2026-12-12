/* 0.9.14 RP-STD2-MATRIX-B12(탑 W6) — Padding 절 잠금 · train-k17 에서 이미 표준(~/tp-briefs/out-tp-0914-std2-pad.md)
 *  다섯 칸 «패딩 제외» = prop-row + checkHTML · Padding 절에 슬라이더 0 · _toggleRow 0 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSrc } from './_srcread.js';
import { sliceBlock } from './_slice-block.js';

const P = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'props');
const src = (n) => fs.readFileSync(path.join(P, `prop-${n}.js`), 'utf8');
const padBody = (s, open, close) => { const i = s.indexOf(open); assert.ok(i >= 0, open); return s.slice(i, s.indexOf(close, i + open.length)); };
const CASES = [
  ['asset', "sec('padding'", "sec('", 'asset-padx-toggle'],   // ★기대 바뀜 둘째(C7 ② · 현빈 13108 L5a · layout_v1.31 · comp3 28d6c54ad · 탑 261208): 에셋 «패딩 제외» = Content → Layout(Padding 절 · Clip content 위) · 꼴(checkHTML · 슬라이더 0) 단언 그대로 · 옛 = 366 L f96e6b4d2 Content 끝
  ['banner02', "sec('padding'", "sec('", 'bn2-fullbleed-toggle'],
  ['cert', "sec('padding'", "sec('", 'crt-fullbleed'],
  ['laurel', "sec('padding'", "sec('", 'lrl-fullbleed-toggle'],
  ['grid', 'padding: `', 'positionHead:', 'grd-use-padx'],
];

for (const [n, open, close, id] of CASES) {
  test(`B12 ${n} Padding 절 = checkHTML · 슬라이더 0`, () => {
    const s = src(n), b = padBody(s, open, close);
    assert.match(b, n === 'cert' ? /layoutPadExcludeClipHTML\(\{ exclude: \{ id: 'crt-fullbleed'/   // ★기대 바뀜(C8 A · 13320 · 13073 L1 · comp3): 인증 «패딩 제외» = 공용 부품(옛 _checkRow)
      : n === 'asset' ? /layoutPadExcludeClipHTML\(\{ exclude: \{ id: 'asset-padx-toggle'/
      : n === 'banner02' ? /layoutPadExcludeClipHTML\(\{ exclude: \{ id: 'bn2-fullbleed-toggle'/   // ★기대 바뀜(C8 A · 13320 · 13073 L1 · comp3 8b7f4cbbf): 배너02 «패딩 제외» = 공용 부품에 id 넘김
      : n === 'laurel' ? /layoutPadExcludeClipHTML\(\{ exclude: \{ id: 'lrl-fullbleed-toggle'/   // ★기대 바뀜(C8 A · 현빈 13320 · 13073 L1 · comp3 495c4c562): 월계수 «패딩 제외» = 공용 layoutPadExcludeClipHTML 에 id 넘김(부품 안 = checkHTML · 옛 «checkHTML({ id: 'lrl-…'» 직접 글자 걷힘)
      : n === 'grid' ? /layoutPadExcludeClipHTML\(\{ exclude: \{ id: 'grd-use-padx'/   // ★기대 바뀜(C8 A · 13320 · comp3 77e924775): 그리드 «패딩 제외» = 공용 부품에 id 넘김   // ★기대 바뀜 셋째(13320 · comp3 519d9a571): 에셋 = 공용 layoutPadExcludeClipHTML 에 id 넘김(부품 안 = checkHTML · 아래 단언)
      : new RegExp(`checkHTML\\(\\{ id: '${id}'`));
    assert.doesNotMatch(b, /type="range"|sliderRowHTML|prop-slider/);
    assert.doesNotMatch(s, /_toggleRow/);
  });
}
test('B12 cert _checkRow = prop-row + checkHTML', () => {
  assert.match(src('cert'), /const _checkRow = \(id, label, on, title = ''\) => `<div class="prop-row">\s*\$\{checkHTML\(/);
});
test('B12 asset «패딩 제외» = Padding 절 «Clip content» 위 · Content 절엔 0(C7 ② · 13108 L5a)', () => {
  const s = src('asset'), pad = padBody(s, "sec('padding'", "sec('"), con = s.includes("sec('content'") ? padBody(s, "sec('content'", "sec('") : '';
  assert.ok(pad.indexOf("id: 'asset-padx-toggle'") >= 0 && pad.indexOf("id: 'asset-padx-toggle'") < pad.indexOf("id: 'asset-clip-toggle'"), '★패딩 제외가 Padding 절 Clip content 위에 없음');
  assert.doesNotMatch(con, /asset-padx-toggle/, '★패딩 제외가 아직 Content 절에 있음');
});
test('B12 공용 layoutPadExcludeClipHTML = prop-row + checkHTML(패딩 제외 → Clip content 차례 · 13320)', () => {
  const L = readSrc(P, '_layout-section.js');   // CRLF 체크아웃에서도 같은 값(win-portability ①-3)
  assert.ok(L.includes('export function layoutPadExcludeClipHTML'), '★공용 layoutPadExcludeClipHTML 없음');
  const body = sliceBlock(L, 'export function layoutPadExcludeClipHTML');   // 끝 = 균형괄호 셈(slice-block-shared SB-16)
  assert.match(body, /<div class="prop-row">\$\{checkHTML\(\{ \.\.\.exclude, label: 'Exclude padding' \}\)\}[\s\S]*<div class="prop-row">\$\{checkHTML\(\{ \.\.\.clip, label: 'Clip content' \}\)\}/, '★공용 부품 = prop-row + checkHTML · Exclude padding → Clip content');   // ★기대 바뀜(S1 · 라벨 영어 «패딩 제외» → «Exclude padding»)
  assert.doesNotMatch(body, /type="range"|sliderRowHTML|prop-slider/);
});
