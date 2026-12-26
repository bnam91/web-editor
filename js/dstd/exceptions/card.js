/* card 묶음 공통 덮개(손으로 씀 · 꼴 = js/dstd/exceptions.js 머리말) — 열두 블럭 모두 같은 것만 · 블럭마다 다른 것 = bridge/card.js byBlock[].exc
 * notes = 기록만(apply 는 안 읽음) · «현빈 261223 확정(추천대로)» = 현빈 답 전 추천값으로 지음 */
const ROT = '이 블럭은 회전이 없어요';
const CHAIN = '글 정렬 사슬은 정렬 줄 안에 있어요';
export default {
  position: {
    dim: { 'rotation:0-0': ROT, 'rotation:0-1': ROT, 'rotation:0-2': ROT, 'rotation:0-3': ROT, 'alignment:end': CHAIN },
    notes: [
      { block: '*', rule: '⑩ 회전 없는 블럭 회전 줄 → dim(까닭)', src: 'positionHeadToolsHTML rotCan:false', keep: '현빈 261223 확정(추천대로)' },
      { block: '*', rule: '정렬 6 = 앱 정렬 줄 통째(사슬 포함)를 alignment:0-0 칸에 · 끝 칸은 흐림', src: 'js/props/_helpers.js floatAlignRowHTML', keep: '' },
    ],
  },
  effects: {
    notes: [{ block: '41,50', rule: '④ 그림자 3단 → Drop shadow 카드 shadow-preset 줄 다리(None·Soft·Strong = 앱 3단 · 41 crt-fx-shadow · 50 icd-fx-shadow) · 옛 dim 걷음 · 열쇠 = 모듈 안 줄 effects/shadow-preset(바탕 05fb17bbb) · 41 = Drop shadow 줄 통째 crt-fx-sh', src: 'prop-cert.js:90 · prop-innercard.js:54', keep: '판정 4 (가) 반영 중 · 시험 전' }],
  },
  selection: {
    notes: [{ block: '49,51,52,53,35,36', rule: '① Selection 색 → 표준 Selection 다리(인포카드 ifc-accent/text/sub-field · 스텝 stb-num/title/desc-color-field · 챗 text-color=chb-color-left-field · secondary=chb-color-right-field · accent dim) · 그 밖 블럭 skip * · 깃발 f6 켬 = 35·36 special 절 안 색 칸을 바탕이 selection 다리로 끌어옴(05fb17bbb)', src: 'prop-infocard.js:76 · prop-step.js:181 · prop-chat.js:212', keep: '판정 1 (가) 반영 중 · 시험 전' }],
  },
  layout: {
    notes: [
      { block: '41,35,43,36,31', rule: '③ Gap → 표준 Layout gap 줄(41 = gap:0-0 crt-gapx-number · gap:0-1 crt-gapy-number · 35·43·36·31 = 0-0 만 · 0-1 흐림 «이 블럭은 간격이 하나예요» · 35 stb-gap-number · 43 cmp-rowgap-num · 36 chb-gap · 31 cvb-gap-number) · 자식 없는 블럭 = layout skip * 라 해당 없음 · Component 후보 = 36 chb-profile-gap-num(프로필 간격 · 자리 그대로 rest)', src: 'layoutGapSlotHTML', keep: '판정 3 (가) 반영 중 · 시험 전' },
      { block: '31,35,36,43', rule: 'R1-009·148 Padding → 표준 indiv-pad 줄 통째(앱 .ui-lay-slot 덩이째 · 31 cvb-padx-number · 35 stb-padl-number(L·R·사슬) · 36 chb-padding-val · 43 cmp-padx-num) · 36 Bubble padding = 둘째 패딩 줄 자리 없음(R1-155 다-블) rest 그대로 · 41 exclude-padding = crt-fullbleed(섹션 좌우 패딩 있을 때만 · 없으면 흐림)', src: 'layoutPadSlotHTML', keep: 'U403 A5' },
      { block: '*', rule: '⑦ Hug = 글 블럭만 · 이 묶음엔 해당 없음', src: '', keep: '판정 7 (가)' },
      { block: '*', rule: '⑧ 면별 굵기 · ⑨ 밑줄 — 이 묶음엔 해당 칸 없음(Stroke 절 없음 · 글 꾸밈 줄 dim)', src: '', keep: '판정 8·9 (가)' },
    ],
  },
  template: {
    notes: [{ block: '*', rule: '⑤ template 다리 = bridge TPL 블럭마다 sec.template — template-name = blk-tpl-name · folder = blk-tpl-folder · folder-new = blk-tpl-folder-new-wrap(새 폴더 감싸개) · tags-comma = blk-tpl-tags · save = blk-tpl-save', src: 'js/props/_panel-frame.js:241', keep: '판정 5 (가) 반영 중 · 시험 전' }],
  },
  fill: {
    dimIfMissing: Object.fromEntries(['color-text', 'color-bg'].flatMap((r) => ['0-0', 'end'].map((k) => [`${r}:${k}`, '이 블럭은 이 칸을 받지 않아요']))),
    notes: [{ block: '*', rule: '② Fill = 글자색 블럭 → 표준 Fill 색 줄 다리 — 이 묶음엔 해당 없음(비교표 칸 글자색은 칸 고름 때만)', src: 'prop-comparison.js:223', keep: '현빈 261223 확정(추천대로)' }],
  },
  typography: {
    notes: [{ block: '*', rule: '⑥ 절 몇 개만 그리는 블럭의 나머지 절 → skip *', src: 'groups.json secs', keep: '현빈 261223 확정(추천대로)' }],
  },
};
