/* card 묶음 공통 덮개(손으로 씀 · 꼴 = js/dstd/exceptions.js 머리말) — 열두 블럭 모두 같은 것만 · 블럭마다 다른 것 = bridge/card.js byBlock[].exc
 * notes = 기록만(apply 는 안 읽음) · «현빈 261223 확정(추천대로)» = 현빈 답 전 추천값으로 지음 */
export default {
  position: {
    skip: ['rotation', 'alignment:end'],
    notes: [
      { block: '*', rule: '⑩ 회전 없는 블럭 회전 줄 → skip(꺼진 칸 0 · 지디 261227) · 까닭 = 이 묶음은 회전이 없어요', src: 'positionHeadToolsHTML rotCan:false', keep: '현빈 261223 확정(추천대로)' },
      { block: '*', rule: '정렬 6 = 앱 정렬 줄 통째(사슬 포함)를 alignment:0-0 칸에 · 끝 칸 skip(글 정렬 사슬은 정렬 줄 안에 있어요)', src: 'js/props/_helpers.js floatAlignRowHTML', keep: '' },
    ],
  },
  effects: {
    notes: [{ block: '41,50', rule: '④ 그림자 3단 → Drop shadow 카드 shadow-preset 줄 다리(None·Soft·Strong = 앱 3단 · 41 crt-fx-shadow · 50 icd-fx-shadow) · 옛 dim 걷음 · 열쇠 = 모듈 안 줄 effects/shadow-preset(바탕 05fb17bbb) · 41 = Drop shadow 줄 통째 crt-fx-sh', src: 'prop-cert.js:90 · prop-innercard.js:54', keep: '판정 4 (가) 반영 중 · 시험 전' },
      { block: '41', rule: 'drop 회전·기울기 효과 카드 껍데기 — 이름·회전·기울기가 표준 줄로 나가면 ⚙ 는 빈 몸만 여닫음(일 안 함)', src: 'js/props/_effects-section.js:28', keep: 'U403 블럭 파' }],
  },
  selection: {
    notes: [{ block: '49,51,52,53,35,36', rule: '① Selection 색 → 표준 Selection 다리(인포카드 ifc-accent/text/sub-field · 스텝 stb-num/title/desc-color-field · 챗 text-color=chb-color-left-field · secondary=chb-color-right-field · accent dim) · 그 밖 블럭 skip * · 깃발 f6 켬 = 35·36 special 절 안 색 칸을 바탕이 selection 다리로 끌어옴(05fb17bbb)', src: 'prop-infocard.js:76 · prop-step.js:181 · prop-chat.js:212', keep: '판정 1 (가) 반영 중 · 시험 전' }],
  },
  layout: {
    notes: [
      { block: '35,43,36,31', rule: 'gap-1 줄(칸 하나 0-0 · only 31·35·36·43 · gap 줄은 그 넷 not · 지디 판 ⓑ) = 35 stb-gap-number · 43 cmp-rowgap-num · 36 chb-gap · 31 cvb-gap-number · 옛 gap:0-0 다리·gap:0-1 skip 걷음', src: 'layoutGapSlotHTML', keep: '지디 판 ⓑ' },
      { block: '41,35,43,36,31', rule: '③ Gap → 표준 Layout gap 줄(41 = gap:0-0 crt-gapx-number · gap:0-1 crt-gapy-number · 35·43·36·31 = 0-0 만 · 0-1 흐림 «이 블럭은 간격이 하나예요» · 35 stb-gap-number · 43 cmp-rowgap-num · 36 chb-gap · 31 cvb-gap-number) · 자식 없는 블럭 = layout skip * 라 해당 없음 · Component 후보 = 36 chb-profile-gap-num(프로필 간격 · 자리 그대로 rest)', src: 'layoutGapSlotHTML', keep: '판정 3 (가) 반영 중 · 시험 전' },
      { block: '31,35,36,43', rule: 'R1-009·148 Padding → 표준 indiv-pad 줄 통째(앱 .ui-lay-slot 덩이째 · 31 cvb-padx-number · 35 stb-padl-number(L·R·사슬) · 36 chb-padding-val · 43 cmp-padx-num) · 36 Bubble padding = 둘째 패딩 줄 자리 없음(R1-155 다-블) rest 그대로 · 41 exclude-padding = crt-fullbleed(섹션 좌우 패딩 있을 때만 · 없으면 빈 칸)', src: 'layoutPadSlotHTML', keep: 'U403 A5' },
      { block: '*', rule: '빈 칸 skip — 41 dimensions·indiv-pad·clip-content · 35·43 dimensions·exclude-padding·clip-content · 36 dimensions·clip-content · 31 dimensions:end·clip-content · 50 dimensions·gap·exclude-padding·clip-content(앱 칸 없음 · 꺼진 칸 0) · 36 selection accent skip(왼·오른 글자색만)', src: 'U403 A5', keep: '꺼진 칸 0(지디 261227)' },
      { block: '50', rule: 'Q7 옛 몸 padding → 표준 indiv-pad 줄(icd-pad-number · 네 면 한 값) · layout skip * 걷음', src: 'prop-innercard.js:49', keep: '지디 Q7' },
      { block: '31', rule: '📌 판 — dimensions:0-0/0-1 = cvb-w·cvb-h · 끝 칸 = 앱 cvb-ratio = 비율 사슬(높이 고정 아님) → 📌 다리 0 · Component 로 옮길 목록(대성) · 그 사이 rest · 카드 칸 수 피커 cvb-grid-picker = Design Layout(8910 CTGTB4)', src: 'prop-canvas.js:89·159', keep: '지디 판 ①' },
      { block: '*', rule: '⑦ Hug = 글 블럭만 · 이 묶음엔 해당 없음', src: '', keep: '판정 7 (가)' },
      { block: '*', rule: '⑧ 면별 굵기 · ⑨ 밑줄 — 이 묶음엔 해당 칸 없음(Stroke 절 없음 · 글 꾸밈 줄 dim)', src: '', keep: '판정 8·9 (가)' },
    ],
  },
  content: {
    notes: [
      { block: '31,36,43', rule: '항목 안 칸 줄(31 cvb-card-title/desc·slot-input · 36 chb-align-btn…lines-hint · 43 cmp-row-* · Column Colors cmp-c*) = 위 목록 덩이 안에서 고침 → 문서에서 그 줄 걷음(D4d 280a4ca·ada8f37 · 31 slot-color 포함) · 다리 skip 열쇠도 걷음', src: 'U403 A5', keep: '꺼진 칸 0(지디 261227)' },
      { block: '31,41,43', rule: '상태 칸(고름·모드에 따라 노드 없음) = 흐림 0 · 빈 칸 — 31 cvbsel-*·prop-hint(카드 고름 때) · cvb-card-items·img-shape·desc-number·title/desc-color(블럭 판) · cvb-layer-list(자유 배치) · 41 crt-grid-picker(격자 모드)·crt-preset(스택 모드)·crt-count-number(격자 아님)·지시선 글 칸(지시선 켬) · exclude-padding crt-fullbleed(섹션 좌우 패딩 있을 때) · 43 그림 칸·Featured(칸 고름 때)', src: 'U403 A5', keep: '꺼진 칸 0(지디 261227)' },
    ],
  },
  template: {
    notes: [{ block: '*', rule: '⑤ template 다리 = bridge TPL 블럭마다 sec.template — template-name = blk-tpl-name · folder = blk-tpl-folder · folder-new = blk-tpl-folder-new-wrap(새 폴더 감싸개) · tags-comma = blk-tpl-tags · save = blk-tpl-save', src: 'js/props/_panel-frame.js:241', keep: '판정 5 (가) 반영 중 · 시험 전' }],
  },
  fill: {
    notes: [
      { block: '31', rule: 'drop 어둠 그라데이션 앱 줄 = 칸이 표준 줄로 나가 라벨만 남을 때만(card-overlay) · 강도·시작 = 앱 줄이 보일 때만 다리(단색·Even = 빈 칸)', src: 'js/props/prop-simple-card.js:551', keep: 'U403 블럭 파' },
      { block: '*', rule: 'color-text·color-bg·cvar 줄 = 블럭마다 skip(bridge FILL_NONE · 블럭 글자색·배경색 칸 없음 · 색 변수 칩 안 받음) · 43 = 칸 고름 때 color-text cmpc-text · color-bg cmpc-bg 다리(지디 판 · d6 9909281) · 43 color 줄 skip(칸마다 색 = Component «Column Colors»)', src: 'U403 A5', keep: '꺼진 칸 0(지디 261227)' },
      { block: '*', rule: '② Fill = 글자색 블럭 → 표준 Fill 색 줄 다리 — 이 묶음엔 해당 없음(비교표 칸 글자색은 칸 고름 때만)', src: 'prop-comparison.js:223', keep: '현빈 261223 확정(추천대로)' }],
  },
  typography: {
    notes: [
      { block: '*', rule: '⑥ 절 몇 개만 그리는 블럭의 나머지 절 → skip *', src: 'groups.json secs', keep: '현빈 261223 확정(추천대로)' },
      { block: '43', rule: '43 칸 고름 때 글 줄 다리 — font cmpc-font-trigger · text-style cmpc-bold-btn(B·I 줄 통째) · line-height cmpc-lh/ls-number · text-alignment cmpc-halign(+ cmpc-valign 같은 칸) · weight-size:0-0 cmpc-font-weight(0-1 = 블럭 제목 크기) · 블럭 판은 노드 없음 = 빈 칸', src: 'prop-comparison.js:189·193·248~257', keep: '지디 판 · d6 9909281' },
      { block: '35,36,49,53', rule: '크기만 받는 블럭 = font·weight-size:0-0·text-style·line-height·text-alignment skip(그리개가 크기 하나만 읽음 · 35 titleSize · 36 fontSize · 49·53 numSize) · 31 = text-style·line-height skip(제목 글꼴·굵기·크기만 읽음) · 35·36 keepOld 걷음(크기 칸만 표준 줄)', src: 'bridge/card.js TYPO_SIZE_ONLY', keep: '꺼진 칸 0(지디 261227)' },
      { block: '31,35,36,43', rule: '머리 끝 lorem(더미)·style-code(번호) 뺌 — 일 안 함: wireLoremToggle·wireTextStyleCodeFields 는 prop-text(txt)·아이콘텍스트만 · 문서 only 뺌은 D3', src: 'U403-D3-TYPOHEAD-261227.md', keep: '지디 261227 판' },
    ],
  },
};
