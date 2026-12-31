/* asset 묶음 공통 덮개(대성 261223 Generator · 옛 생성 초안 갈음) — 블럭마다 다른 skip·drop 은 bridge/asset.js byBlock[].exc
 * 옛 초안의 공통 칸(head:end-* · alignment:end)은 블럭마다 다르고 머리 줄은 다리 밖이라 걷음 · 조사 notes 는 g1~g8.json 이 원본.
 * notes = 기록만(apply 는 안 읽음) · 꺼진 칸 0(지디 261227) */
export default {
  position: {
    notes: [
      { block: '*', rule: 'alignment:end skip — 글 없는 블럭이라 글 정렬 사슬을 안 받음', src: 'js/props/_helpers.js _alignTextChainHTML', keep: 'U403 A5' },
      { block: '14~19', rule: '반전 rotation:0-2·0-3 skip + 보관함 — 앱이 늘 막아 그림(반전은 다음 판 · 새 저장 키 검토 뒤)', src: 'js/props/prop-asset.js flipWhy', keep: 'U403 A5' },
    ],
  },
  layout: {
    notes: [
      { block: '*', rule: 'dimensions:end skip — 높이 고정(📌)을 받지 않음 · 67·69 = 비율 사슬(grad·vb -ratio)이 받음(layout@dev29) · 14~19 asset-ratio = Component kind', src: 'layoutSizeRowHTML', keep: 'U403 A5' },
      { block: '*', rule: 'gap 줄 skip — 안에 든 것이 없어 간격이 없음', src: '', keep: 'U403 A5' },
      { block: '20,21', rule: 'dimensions:0-1 skip — 크기는 Size 한 칸(정비율)', src: 'layoutSizeRowHTML one', keep: 'U403 A5' },
      { block: '57,58', rule: 'dimensions:0-1 skip — 높이는 기기 비율이 정함', src: 'prop-mockup.js', keep: 'U403 A5' },
      { block: '20', rule: 'exclude-padding skip(받지 않음) · clip-content skip(Content 절 icb-clip-toggle)', src: 'prop-icon-circle.js', keep: 'U403 A5' },
      { block: '14~19,21', rule: '패딩 칸 없음 — 앱의 늘 막힌 Padding 덩이 = 보관함 · 21 은 exclude-padding·clip-content skip', src: 'layoutPadSlotHTML na', keep: 'U403 A5' },
    ],
  },
  fill: {
    notes: [{ block: '*', rule: 'cvar 줄 skip — 색 변수 칩을 받지 않음 · 14~19 앱의 늘 막힌 VAR 줄 = 보관함', src: 'js/props/_fill-section.js fillVarChipsHTML', keep: 'U403 A5' }],
  },
  content: {
    notes: [{ block: '19,20,57,58', rule: '상태 칸 = 빈 칸 — 19 콜라보 꺼짐(asset-collab-xcolor·xsize·gap) · 20 그림 없음(icb-pos-btn) · 채움 꺼짐(color) · 57·58 가져온 섹션 없음(mkp-toggle-sec-btn)', src: '', keep: 'U403 A5' }],
  },
};
