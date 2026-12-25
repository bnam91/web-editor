/* _p13-back.mjs — 공용 P13 낱말 되돌림(시험 도움 · 네갭 261213 · f4 COMMON-P13-WORDS cd139c32)
 *   바이트 시험이 옛 판(커밋·골든)과 견줄 때 «P13 이 일부러 바꾼 낱말»만 옛 한글로 되돌린다 → 그 밖 바이트는 한 글자도 같아야 함(단언 약화 0)
 *   되돌림 = 정확한 글 짝만(넓은 규칙 0) · 긴 것 먼저 */
const LAB = [['Left', '왼쪽'], ['Center', '가로 가운데'], ['Right', '오른쪽'], ['Top', '위'], ['Middle', '세로 가운데'], ['Bottom', '아래']];
const PAIRS = [
  ['Also align text — horizontal align also sets Text alignment on text blocks (vertical stays separate)', '글자 정렬도 같이 — 켜면 가로 정렬(왼 · 가운데 · 오른)을 누를 때 글 블럭의 Text alignment 도 같이 · 세로는 따로'],
  ['aria-label="Also align text"', 'aria-label="글자 정렬도 같이"'],
  ['Ignore Auto Layout — take it out of auto layout and keep it in place. Click again to put it back.', 'Ignore Auto Layout — 자동배치에서 빼서 그 자리에 둔다(옛 «오버레이»). 다시 누르면 원래 자리로 돌아간다.'],
  ['One selected = align to section · several = align to each other', '하나만 골랐을 때 = 섹션(부모) 기준 · 여럿 고르면 고른 것끼리'],
  ['Align children inside this block', '안의 블럭을 이 블럭 안에서 맞춤'],
  ...LAB.map(([e, k]) => [`Align ${e.toLowerCase()} to section (single selection)`, `${k} — 섹션(부모) 기준으로 맞춤 · 하나만 골랐을 때`]),
  ...LAB.map(([e, k]) => [`Align children ${e.toLowerCase()}`, `${k} — 안의 블럭 기준으로 맞춤`]),
  ...LAB.map(([e, k]) => [`"${e} — section"`, `"${k} — 섹션 기준"`]),
  ...LAB.map(([e, k]) => [`"${e} — children"`, `"${k} — 안의 블럭 기준"`]),
  ['Horizontal align (section)', '가로 정렬(섹션 기준)'], ['Vertical align (section)', '세로 정렬(섹션 기준)'],
  ['Horizontal align (children)', '가로 정렬(안의 블럭 기준)'], ['Vertical align (children)', '세로 정렬(안의 블럭 기준)'],
  ['"Align left"', '"왼쪽 정렬"'], ['"Align center"', '"가운데 정렬 (수평)"'], ['"Align right"', '"오른쪽 정렬"'],
  ['"Align top"', '"위쪽 정렬"'], ['"Align middle"', '"가운데 정렬 (수직)"'], ['"Align bottom"', '"아래쪽 정렬"'],
  ['title="Change type"', 'title="종류 바꾸기"'], ['title="Click to copy"', 'title="클릭하여 복사"'],
  [' — only modes this block has"', ' — 그 블럭에 이미 있는 모드만"'],
  ['Height follows content (Hug) — ratio lock unavailable', '높이는 내용이 정해요(Hug) — 비율 사슬 막힘'],
  ['This block has no Component settings', '이 블럭은 Component 칸이 없어요'],
  ['title="Slide mode — use sliders for size, padding and gap (click again for number fields)" aria-label="Slide mode"', 'title="슬라이드 모드 — 크기·패딩·간격을 슬라이더로(다시 누르면 숫자 칸)" aria-label="슬라이드 모드"'],
  ['Expand save as block template', '블록 템플릿으로 저장 — 펼치기'], ['>Save as block template<', '>블록 템플릿으로 저장<'],
  ['-opacity-scrub" title="Opacity · drag to change"', '-opacity-scrub" title="Opacity — 좌우로 끌면 바뀐다"'],   // Opacity 끌기 title = 정본 꼴 «X · drag to change»(지디 12:5x 정정 · C8)
  ['Block visibility — on hold · sections only for now', '블럭 보이기 — 보류(7-2 · 현빈 261124 10:59) · 지금은 섹션만'],
  ['Individual corners — on hold', 'Individual corners(모서리 따로) — 보류(7-3 · 현빈 261124 14:39)'],   // ★네갭 eb438591b APP_CORNERS_WHY 영어(P13 덧 · 지디 corners △ 판 261214)
];
import { koSweepBack } from './_ko-sweep-back.mjs';   // ★기대 바뀜(지디 261224 A 한글): 0.9.16 A 판 낱말도 같이 되돌림(짝 = _ko-sweep-back.mjs 한 곳)
export function p13back(h) { let s = String(h); for (const [n, o] of PAIRS) s = s.split(n).join(o); return koSweepBack(s); }
