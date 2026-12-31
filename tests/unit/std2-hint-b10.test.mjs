/* std2-hint-b10 — 0.9.14 RP-STD2-MATRIX-B10(시트 132행 · MATRIX.md:217 의 prop-hint 줄 — 표 번호는 B9) · 탑 W4 261127
 * 소스만 잰다(코드 = 주석 걷은 본문) — 늘 보이는 prop-hint 안내 문장 → 그 칸 title(문자열 같음) · 남긴 것 = 경고·판독(표 ~/tp-briefs/out-tp-0914-std2-hint.md)
 * ⚠️되돌리면 빨개진다: 옮긴 문장을 prop-hint 로 다시 넣거나 title 에서 빼는 순간.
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
const hints = (s) => s.split('class="prop-hint').length - 1;
/* 켬 영어 꼴(지디 판 261230 · 대성 WORDS-ctab-ANSWER-ds b3ebd1a3 ㉯) = title="${<깃발> ? '<영어 글자째>' : '<옛 한글 바이트 그대로>'}" · 깃발 = window.dstdApply?.FAMILY?.<fam>(또는 그것만 담은 이름) */
const famTitle = (cond, en, ko) => `title="\${${cond} ? '${en}' : '${ko}'}"`;
const FAM = (fam) => `window.dstdApply?.FAMILY?.${fam}`;

test('T1 Text 글머리 — prop-hint 0 · «크기는 Typography…» = 글머리 단추 묶음 title', () => {
  const s = code('props/prop-text-template.js');
  assert.equal(hints(s), 0);
  assert.ok(s.includes(`const _EN = !!${FAM('text')};`), '켬 깃발 이름 _EN = FAMILY.text');
  assert.ok(s.includes(`class="prop-type-group prop-preset-group" ${famTitle('_EN', 'Size follows the font size in Typography', '크기는 Typography 의 글자 크기를 따릅니다')}`));
});

test('F1 Frame 패딩 제외 — 까닭 줄(#ss-fullbleed-why) 0 · 까닭 = 막힌 체크 title(blockedWhy = 같은 _fbWhy)', () => {
  const s = code('props/prop-frame.js');
  assert.equal(hints(s), 0);
  assert.ok(!s.includes('ss-fullbleed-why'));
  assert.match(s, /id: 'ss-fullbleed-toggle'[^\n]*blockedWhy: canFullBleed \? '' : String\(_fbWhy/);
});

test('Z1 Buzz 겹침 — prop-hint 0 · SQUEEZE_TEXT 그대로 = 개수 줄 title(겹쳤을 때만)', () => {
  const s = code('props/prop-frame-buzz.js');
  assert.equal(hints(s), 0);
  /* 옛 꼴 = 상수 '글' · title 에 SQUEEZE_TEXT / 새 꼴 = 함수 () => _fr('<빈 글 아닌 영어>', '글') · title 에 SQUEEZE_TEXT() — 꼴과 부름이 짝(결과 본 뒤 재는 자리 고침 · 지디 판 · 한글 무변) */
  const KO = '말풍선이 프레임 높이보다 많아 겹쳐 놓았습니다. 높이를 키우거나 개수를 줄이세요.';
  const z1 = (t) => {
    const fn = /const SQUEEZE_TEXT = \(\) => _fr\('[^']+', '([^']*)'\);/.exec(t);
    const def = t.includes(`const SQUEEZE_TEXT = '${KO}';`) || !!(fn && fn[1] === KO);
    const call = fn ? /id="bzf-n-row"[^>]*title="\$\{squeezed \? SQUEEZE_TEXT\(\) : ''\}"/ : /id="bzf-n-row"[^>]*title="\$\{squeezed \? SQUEEZE_TEXT : ''\}"/;
    return [def, call.test(t)];
  };
  /* 반례 — 옛·새 꼴 잡힘 · 한글 다름 / 빈 영어 / 함수인데 부름 괄호 빠짐 / 상수인데 괄호 = 안 잡힘 */
  const row = (c) => `<div class="prop-row" id="bzf-n-row" title="\${squeezed ? ${c} : ''}">`;
  const FN = (en, ko) => `const SQUEEZE_TEXT = () => _fr('${en}', '${ko}');`;
  assert.deepEqual(z1(`const SQUEEZE_TEXT = '${KO}';\n` + row('SQUEEZE_TEXT')), [true, true], '★자가 죽었다 — 옛 꼴');
  assert.deepEqual(z1(FN('Too many', KO) + '\n' + row('SQUEEZE_TEXT()')), [true, true], '★자가 죽었다 — 새 꼴');
  assert.deepEqual(z1(FN('Too many', KO + ' ') + '\n' + row('SQUEEZE_TEXT()'))[0], false, '★자가 넓다 — 한글이 달라도 받는다');
  assert.deepEqual(z1(FN('', KO) + '\n' + row('SQUEEZE_TEXT()'))[0], false, '★자가 넓다 — 빈 영어를 받는다');
  assert.deepEqual(z1(FN('Too many', KO) + '\n' + row('SQUEEZE_TEXT'))[1], false, '★자가 넓다 — 함수인데 부름 괄호가 없다(title 에 함수 글)');
  assert.deepEqual(z1(`const SQUEEZE_TEXT = '${KO}';\n` + row('SQUEEZE_TEXT()'))[1], false, '★자가 넓다 — 상수인데 부른다');
  const [def, call] = z1(s);
  assert.ok(def);
  assert.ok(call);
});

test('IC1 Iconify 빈 카테고리 — prop-hint 0 · 안내 = 카테고리 select title', () => {
  const s = code('props/prop-iconify.js');
  assert.equal(hints(s), 0);
  assert.ok(s.includes("presetCatSelect.title = '카테고리가 없습니다. + 로 만든 뒤 「라이브러리에 저장」으로 SVG 를 넣으세요.'"));
});

test('G1 Grid 인포그래픽 편집 — prop-hint 0 · 배율 범위 = 배율 칸 title · 끝내는 길 = 이름 title', () => {
  const s = code('blocks/grid-ifg-edit.js');
  assert.equal(hints(s), 0);
  assert.ok(s.includes('id="ifg-edit-scale" title="${Math.round(st.lo * 100)}~${Math.round(st.hi * 100)}% · 틀(너비·높이)은 그대로 · 아이콘·글자·간격·여백이 같이 바뀐다"'));
  assert.ok(s.includes('<span class="prop-block-name" title="Esc 또는 블럭 밖 클릭으로 편집 종료">인포그래픽 편집</span>'));
});

test('S1 Shape — prop-hint = 레거시 모자이크 고지 하나(D11 «보이는» 고지 · 남김) · 넷 = 칸 title', () => {
  const s = code('props/prop-shape.js');
  assert.equal(hints(s), 1, `prop-hint ${hints(s)}`);
  assert.ok(s.includes('class="prop-hint" id="shape-redact-legacy-note"'));
  assert.ok(s.includes('id="shape-redact-mosaic-refresh" title="밑 콘텐츠를 찍어 픽셀 모자이크로 가립니다. 옮기거나 크기를 바꾸면 다시 찍습니다 — 안 맞으면 위 버튼. 채우기 색은 무시됩니다."'));
  assert.ok(s.includes('title="도형을 얼굴·주민번호 등 위에 올리면 밑에 깔린 콘텐츠가 실시간으로 흐려집니다. 채우기 색상은 무시됩니다."'));
  assert.ok(s.includes(famTitle(FAM('shape'), 'Only one circle can be used while the mask is on', '가림막이 켜져 있으면 원은 1개만 쓸 수 있습니다.')));
  /* 27 별 줄 title = 켬·끔 두 갈래 글이 다 소스에(지디 261231 en-kr4 · 끔 = 옛 한글 바이트 그대로 · 켬 = 대성 WORDS 31595655 :483 글자째 · N 자리 = 소스 끼움 ${starSel + 1}) · 줄 닻 id 지킴 */
  assert.ok(s.includes('id="shape-star-one-row" title="${'), '27 별 줄 닻 = id 뒤 title 끼움');
  assert.ok(s.includes('${starSel + 1}번 별만 색이 바뀝니다 — 지우면 블록 색을 따릅니다. (Esc 로 끝내기)'), '27 끔 갈래 = 옛 한글 바이트 그대로');
  assert.ok(s.includes('Only star ${starSel + 1} changes color — clear it to follow the block color (Esc to finish)'), '27 켬 갈래 = 대성 글자째');
  assert.ok(!s.includes('shape-ellipse-count-hint') && !s.includes('shape-star-one-hint'));
});

test('T1·S1 반례 — 켬 영어 꼴 자가 산다(옛 한글만 · 빈 영어 · 한글 한 자 바뀜 · 다른 묶음 깃발 = 못 지나감)', () => {
  const KO = '가림막이 켜져 있으면 원은 1개만 쓸 수 있습니다.', EN = 'Only one circle can be used while the mask is on';
  const want = famTitle(FAM('shape'), EN, KO);
  assert.ok(`<div title="\${window.dstdApply?.FAMILY?.shape ? '${EN}' : '${KO}'}">`.includes(want), '양성: 바른 꼴');
  for (const bad of [`title="${KO}"`, famTitle(FAM('shape'), '', KO), famTitle(FAM('shape'), EN, KO.replace('1개', '한개')), famTitle(FAM('text'), EN, KO)])
    assert.ok(!bad.includes(want), `반례가 지나감: ${bad}`);
});
