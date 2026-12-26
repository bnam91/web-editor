/* text 묶음 공통 덮개 — 블럭마다 다른 skip·drop 은 bridge/text.js byBlock[].exc(계약 v2) · 근거·note = rp-serve/catalog/docs/dstd g1~g8.json
 * template 다리 = bridge/text.js TPL(판정 5 (가) 반영 중 · 시험 전 · 바탕 05fb17bbb)
 * notes = 기록만(apply 는 안 읽음) · 꺼진 칸 0(지디 261227): 일 안 하는 칸 = skip(빈 칸) · 앱이 늘 막아 그리는 칸 = drop(보관함 · 노드·배선 남김) */
export default {
  typography: {
    notes: [
      { block: '09,12', rule: '머리 끝 lorem(더미)·style-code(번호) 뺌 — 일 안 함: wireLoremToggle·wireTextStyleCodeFields·wireStyleCodeFold 는 prop-text(txt)·아이콘텍스트만 · 인용구는 번호 줄을 일부러 지움 · 문서 only 뺌 = D3 9d0e0ca', src: 'U403-D3-TYPOHEAD-261227.md · prop-quote.js:429', keep: '지디 261227 판' },
      { block: '13', rule: '꾸밈 단추 줄(#txt-style-group) 보관함 — 곡선 글은 일곱 단추를 다 못 받아 늘 막음 · 카탈로그 text-style not 13', src: 'liner-transform.js:662', keep: '' },
      { block: '09', rule: '글꼴·꾸밈(밑줄)·줄간격·정렬 줄 skip + 앱 덩이 보관함 — 앱이 크기·굵기 밖 typography 칸을 늘 막음(태그 글꼴은 크기·굵기만 저장)', src: 'prop-label-group.js:186 _lgDimNA', keep: '' },
    ],
  },
  position: {
    notes: [
      { block: '09', rule: '회전·반전 줄 skip + .prop-rot-row 보관함 — 앱이 늘 막음(태그 묶음은 회전·반전이 없어요) · R1-115 다리 걷음(일 0)', src: 'prop-label-group.js:188', keep: '' },
      { block: '12', rule: '회전·반전 줄 skip — 앱 칸 없음(positionHeadToolsHTML rotCan:false)', src: 'prop-quote.js:223', keep: '⑩' },
    ],
  },
  layout: {
    notes: [
      { block: '01,02,03,04,05,06,07,08,10,11', rule: '📌 끝 칸 = Hug 켬/끔 #txt-ratio(같은 일 · 켬/끔 거꾸로 · 저장 키 data-hug 그대로) — 뒤집기 한 곳 = bridge PIN_FROM_HUG(exc.layout.invert) · apply 가 읽음(보이는 것만 📌·눌림 뒤집음 · aria-pressed·aria-label = Hug 그대로 · title 두 뜻 · 지디 261227 ⓑ)', src: 'prop-text-wireup-position.js:30', keep: '지디 판 ①' },
      { block: '01,02,03,04,05,06,07,08,10,11,13', rule: '높이 칸 skip + 덩이 보관함 — #txt-height-number 는 늘 막힌 «Hug» 칸(h.auto · 높이는 글이 정함)', src: 'prop-text-template.js:195', keep: '' },
      { block: '13', rule: 'Q7 옛 몸 size·padding → 표준 layout 다리(너비 · indiv-pad 덩이) · 끝 칸 #txt-ratio = 라이너는 막힌 비율 단추(일 0) → skip(높이 칸과 한 덩이 보관함)', src: 'liner-transform', keep: '지디 Q7' },
      { block: '09', rule: '높이 칸·끝 칸 skip + 덩이 보관함 — #lg-height-number 늘 «Hug» 막힘 · #lg-ratio 는 막힌 비율 단추(배선 0 · Component 로 옮길 일 없음)', src: 'prop-label-group.js:152', keep: '' },
      { block: '12', rule: 'Dimensions 줄 skip + 덩이 보관함 — 앱 W·H = «auto» 막힘 · #qt-ratio 막힌 비율 단추(배선 0)', src: 'prop-quote.js size', keep: '' },
      { block: '*', rule: 'gap(09·10 은 0-1 만)·exclude-padding·clip-content skip — 글 블럭엔 그 칸 없음(안에 든 것 0 · 10·09 간격 하나)', src: '', keep: '판정 3' },
    ],
  },
  fill: {
    notes: [{ block: '*', rule: 'color 줄 skip(글자색 = color-text 줄 · 판정 2) · color-bg skip(바탕 없음 · 06 = Component Tag 줄 · 11 = bubble-bg 다리 · 끝 칸만 skip) · − 보관함(글 묶음 − 는 늘 막힘 · 판 3)', src: '_typo-section.js:393 removeWhy', keep: '지디 판 3' }],
  },
  stroke: {
    notes: [{ block: '10,11', rule: 'Q7 옛 몸 stroke → 표준 stroke-sides 다리(#txt-stroke-controls · 01~08 과 같은 몸) · skip * 걷음', src: 'prop-text-template.js strokeSection', keep: '지디 Q7' }],
  },
  effects: {
    notes: [{ block: '09', rule: 'skip * — CTGTB4 09 effects 없음(문서 absent) · 앱 절 = 막힌 ＋ 하나(fxAddOffHTML · 일 0)', src: 'prop-label-group.js:180', keep: '지디 판' }, { block: '09', rule: '막힌 ＋ 하나뿐인 Effects 절 = 통째 보관함(bridge exc.kind.drop · 꺼진 칸 0)', src: 'prop-label-group.js:180', keep: '' }],
  },
  gif: {
    notes: [{ block: '09', rule: 'create-gif skip + #open-anim-btn 보관함 — 앱이 늘 막음(태그 묶음은 아직 GIF 를 못 만들어요) · 문서 not 09 필요(대성)', src: 'prop-label-group.js:187', keep: '' }],
  },
  kind: {
    notes: [{ block: '09', rule: 'Type 줄(lg-kind-group) skip + 보관함 — 늘 막힘(글 블럭 종류로 못 바꿈) · 문서 not 09 필요(대성)', src: 'prop-label-group.js:110 LG_NA.kind', keep: '' }],
  },
};
