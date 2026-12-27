/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "position": {
  "notes": [
   {
    "block": "25",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "33",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "33",
    "rule": "흐름 정렬 l·c·r = 안 선(hr margin / justify)을 옮김(hrAlign)",
    "src": "js/props/prop-divider.js:31-45 · 119-121",
    "keep": "새 키 0 · 이력 한 칸"
   },
   {
    "block": "33",
    "rule": "까닭 글 LINE_FULL_WHY / LINE_KEY_WHY",
    "src": "js/props/prop-divider.js:34-35"
   },
   {
    "block": "26",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "26",
    "rule": "회전 키 dataset.shapeRotation · 반전 flipH/flipV",
    "src": "js/props/prop-shape.js:247",
    "keep": "키 지킴"
   },
   {
    "block": "34",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "34",
    "rule": "alignment:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 간격 블럭은 흐름 안 자리만(정렬·X/Y·회전 0)",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   },
   {
    "block": "27",
    "rule": "회전 키 = data-shape-rotation(다른 블럭 rotation 과 다름)",
    "src": "js/props/prop-shape.js:247",
    "keep": "저장 키 차이 유지"
   },
   {
    "block": "44",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "44",
    "rule": "head:end-2 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "44",
    "rule": "positionHeadToolsHTML 에 prefix 안 넘김(ialId 만)",
    "src": "js/props/prop-laurel.js:131",
    "keep": "영향 0(prefix 안 읽음)"
   },
   {
    "block": "45",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "45",
    "rule": "회전 없음(rotCan:false)",
    "src": "js/props/prop-bridge.js:68",
    "keep": "Rotation = 흐림+까닭"
   },
   {
    "block": "45",
    "rule": "flowAlign6 = compTabInScope 깃발",
    "src": "js/props/prop-bridge.js:68",
    "keep": "옵트인 유지"
   },
   {
    "block": "22",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "22",
    "rule": "회전 키 = dataset.shapeRotation(다른 블럭 rotation 과 이름 다름)",
    "src": "js/props/prop-shape.js:247",
    "keep": "저장 키 무변"
   },
   {
    "block": "46",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "46",
    "rule": "Position 절이 sections 배열 맨 끝 — 순서는 틀이 정렬",
    "src": "js/props/prop-radial.js:289",
    "keep": "SECTION_ORDER 로 자리 잡힘"
   },
   {
    "block": "23",
    "rule": "회전 저장 키 = data-shape-rotation(rotation 아님)",
    "src": "props/prop-shape.js:247",
    "keep": "키 그대로"
   },
   {
    "block": "24",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "24",
    "rule": "alignment:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   }
  ],
  "rest": [
   "brg-rot-slide"
  ]
 },
 "layout": {
  "rest": [
   "shape-ellipse-gap-num",
   "높이 프리셋 칩 8(20~280)",
   "shape-star-gap-num",
   "lrl-all-height-num",
   "lrl-grid-picker",
   "lrl-all-gap-num",
   "layout-gap-x",
   "lrl-grid-col-gap-num",
   "lrl-grid-row-gap-num",
   "rdl-dot",
   "rdl-icon",
   "rdl-cell",
   "rdl-radius",
   "rdl-start",
   "rdl-end-cx",
   "rdl-rdl-cx",
   "rdl-angle-reset"
  ],
  "notes": [
   {
    "block": "25",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "25",
    "rule": "간격 줄 = 개수 2 이상일 때만(빈 몸 = 절 0)",
    "src": "js/props/prop-shape.js:252-254"
   },
   {
    "block": "33",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "33",
    "rule": "너비 max = fullW 에 닿으면 «전폭»(키 지움)",
    "src": "js/props/prop-divider.js:21-23 · 102-105",
    "keep": "새 모드 0"
   },
   {
    "block": "33",
    "rule": "선 색·스타일·굵기·%너비·정렬 = Special «Line»(Component) — Fill/Stroke 절 없음",
    "src": "js/props/prop-divider.js:63-97",
    "keep": "groups secs 에 fill·stroke 없음과 맞음"
   },
   {
    "block": "26",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "26",
    "rule": "Layout(gap) 절 = 원·별 개수>1 만 · 다각형 = 빈 절",
    "src": "js/props/prop-shape.js:254-255",
    "keep": "다각형엔 없음"
   },
   {
    "block": "34",
    "rule": "높이 사람이 정함 = markGapManual(갭 감수 되돌리지 않음)",
    "src": "js/props/prop-gap.js:36-38,49",
    "keep": "프리셋·숫자 둘 다 표식 지킴"
   },
   {
    "block": "34",
    "rule": "범위 = STD366_EXTRA(.gap-block) · 탭 줄 범위 밖이었다가 f4 깃발로 들어옴",
    "src": "js/props/_panel-frame.js:181-182",
    "keep": "깃발 갈래"
   },
   {
    "block": "27",
    "rule": "별 Gap 은 개수 2 이상만 · 별점 켜면 배선에서 disabled",
    "src": "js/props/prop-shape.js:255",
    "keep": "조건부 표시 유지"
   },
   {
    "block": "44",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "44",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "44",
    "rule": "head:end-1 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "44",
    "rule": "panel 'padBeforeLayout' = padding(Exclude) 이 layout 앞(495 · 지디 261213)",
    "src": "js/props/_section-spec.js:35; js/props/prop-laurel.js:120",
    "keep": "차례 예외표"
   },
   {
    "block": "44",
    "rule": "Exclude padding 은 뚫을 수 없는 자리면 안 그림(숨김) — 표준이면 흐림 + 까닭",
    "src": "js/props/prop-laurel.js:112,148",
    "keep": "배너2 _bn2CanFullBleed 와 같은 판정"
   },
   {
    "block": "44",
    "rule": "일괄 이름표 'All …' + data-scope='all' + title 전문(56px 잘림 · RP-LAUREL-SCOPE-LABEL)",
    "src": "js/props/prop-laurel.js:113-117",
    "keep": "범위 낱말 지킴"
   },
   {
    "block": "22",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "22",
    "rule": "간격(Gap) 칸은 원·별 개수≥2 일 때만 — 사각형은 Layout 몸 빈 문자열",
    "src": "js/props/prop-shape.js:254",
    "keep": "빈 머리 0(rp-u4 H2)"
   },
   {
    "block": "46",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "46",
    "rule": "panel 'padBeforeLayout' — Layout 묶음 = Dimensions → Padding → 고유 줄",
    "src": "js/props/prop-radial.js:173 · js/props/_section-spec.js:38",
    "keep": "예외표 유지"
   },
   {
    "block": "46",
    "rule": "rdl-radius data-own=layout(모서리 radius 아님)",
    "src": "js/props/prop-radial.js:229",
    "keep": "data-own 지킴"
   },
   {
    "block": "23",
    "rule": "Padding 흐림은 compTabInScope 일 때만 · 밖 = 빈 절",
    "src": "props/prop-shape.js:253",
    "keep": "흐림+까닭"
   },
   {
    "block": "23",
    "rule": "Gap 은 원·별(개수>1)만 · 선 = layout 몸 빈칸",
    "src": "props/prop-shape.js:254",
    "keep": "선은 Gap 없음"
   },
   {
    "block": "24",
    "rule": "dimensions-w:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "24",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "24",
    "rule": "layout 절 몸 = 원·별 간격만 → 화살표는 빈 절",
    "src": "js/props/prop-shape.js:254-255",
    "keep": "표준 Layout 한 절로 합칠 때 빈 Gap 줄 안 그림"
   }
  ]
 },
 "fill": {
  "notes": [
   {
    "block": "25",
    "rule": "head:end-1 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "25",
    "rule": "칠 없음 = shapeColor 'transparent' · 머리 ＋",
    "src": "js/props/prop-shape.js:298",
    "keep": "키 그대로"
   },
   {
    "block": "25",
    "rule": "가림막(redact)·선이면 Fill 절 0",
    "src": "js/props/prop-shape.js:260",
    "keep": "분기"
   },
   {
    "block": "25",
    "rule": "새 추가 줄 생기면 Fill 펼침(__u4FillSig)",
    "src": "js/props/prop-shape.js:315-318"
   },
   {
    "block": "26",
    "rule": "cvar:0-0 안 그림 — «도형 칠은 색 변수 묶기가 아직 없어요»",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "26",
    "rule": "칠 없음 = shapeColor 'transparent'",
    "src": "js/props/prop-shape.js:298",
    "keep": "키 지킴"
   },
   {
    "block": "26",
    "rule": "isPolyStd = compTabInScope → data-std-form",
    "src": "js/props/prop-shape.js:142",
    "keep": "깃발 갈래"
   },
   {
    "block": "26",
    "rule": "가림막(redact)·선 = Fill 절 없음",
    "src": "js/props/prop-shape.js:260",
    "keep": "다각형 무관"
   },
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 칠 없음(투명 간격)",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   },
   {
    "block": "27",
    "rule": "칠 없음 = shapeColor 'transparent'",
    "src": "js/props/prop-shape.js:298"
   },
   {
    "block": "27",
    "rule": "가림막·선꼴이면 Fill 절 통째 안 그림",
    "src": "js/props/prop-shape.js:260",
    "keep": "별엔 해당 없음"
   },
   {
    "block": "27",
    "rule": "추가 줄 새로 생기면 Fill 자동 펼침(__u4FillSig)",
    "src": "js/props/prop-shape.js:318"
   },
   {
    "block": "44",
    "rule": "head:end-1 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "44",
    "rule": "블럭 칠 = 칸 0 잎 색 일괄(cells[0].leafColor) · 잎마다 색 = Content 칸 카드",
    "src": "js/props/prop-laurel.js:150",
    "keep": "저장 키 cells[] 무변"
   },
   {
    "block": "44",
    "rule": "색 칸 흐림이 인라인 opacity:0.4 + pointer-events:none(까닭 title 없음)",
    "src": "js/props/prop-laurel.js:153",
    "keep": "표준 바꿀 때 aria-disabled + 까닭으로"
   },
   {
    "block": "45",
    "rule": "칠 없음 = 저장 키 bridgeColor «transparent»(빈 문자 아님)",
    "src": "js/props/prop-bridge.js:42",
    "keep": "none 값 지킴"
   },
   {
    "block": "45",
    "rule": "f6 깃발 켜면 data-std-form",
    "src": "js/props/prop-bridge.js:41",
    "keep": "옵트인"
   },
   {
    "block": "45",
    "rule": "Height(brg-h-number · 20~300)는 size 절 — groups 목록에 layout 없음 · Tail(모양·너비·깊이·곡률·물결) = special Component",
    "src": "js/props/prop-bridge.js:44",
    "keep": "참고"
   },
   {
    "block": "22",
    "rule": "cvar:0-0 안 그림 — «도형 칠은 색 변수 묶기가 아직 없어요»",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "22",
    "rule": "head:end-1 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "22",
    "rule": "칠 없음 = shapeColor transparent → 머리 ＋만",
    "src": "js/props/prop-shape.js:298",
    "keep": "표준 접기 토글로 바꿀 때 «없음» 값 유지"
   },
   {
    "block": "22",
    "rule": "가림막(isRedact) 켜지면 Fill 절 통째 안 그림",
    "src": "js/props/prop-shape.js:260",
    "keep": "redact 켬 = Fill 숨김 유지"
   },
   {
    "block": "46",
    "rule": "head:end-1 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "46",
    "rule": "부위 색 넷 = Fill 안(미이전) — 다른 복합 블럭은 Component 로 옮김",
    "src": "js/props/prop-radial.js:252-258",
    "keep": "표준 바꿀 때 Component 로 뺄 칸(c)"
   }
  ],
  "rest": [
   "shape-star-fill-on",
   "shape-star-fill-off",
   "lrl-all-fill",
   "rdl-dotcolor",
   "rdl-cellfill",
   "rdl-center-bg",
   "rdl-center-color",
   "rdl-labelcolor"
  ]
 },
 "stroke": {
  "notes": [
   {
    "block": "25",
    "rule": "없음 = 굵기 0",
    "src": "js/props/prop-shape.js:302"
   },
   {
    "block": "26",
    "rule": "Stroke 꼴 키 readLook(dataset) · custom = dash/gap",
    "src": "js/props/prop-shape.js:1525-1526",
    "keep": "키 지킴"
   },
   {
    "block": "26",
    "rule": "면별(□) = 사각형만 · 끝점 = 선·화살표만",
    "src": "js/props/prop-shape.js:1532-1541",
    "keep": "다각형엔 없음(표준 Per side 뺌과 맞음)"
   },
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 테두리 없음",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   },
   {
    "block": "27",
    "rule": "Per-side = 사각형만(별 없음)",
    "src": "js/props/prop-shape.js:1533"
   },
   {
    "block": "27",
    "rule": "없음 = 굵기 0",
    "src": "js/props/prop-shape.js:302"
   },
   {
    "block": "22",
    "rule": "사각·원 = 안쪽(굵기 절반 inset) · 그 밖 가운데 — 위치 칸 막힘",
    "src": "js/props/prop-shape.js:297-301",
    "keep": "align 흐림 유지"
   },
   {
    "block": "46",
    "rule": "켬/끔 정본 = 연결선 select(none = 몸 숨김) · 머리 ＋/− 없음",
    "src": "js/props/prop-radial.js:259-273",
    "keep": "두 손잡이 금지 — 표준 Stroke 의 ＋ 와 합칠 때 판정"
   },
   {
    "block": "23",
    "rule": "선 색 바꾸면 dataset.shapeColor 도 씀(촉 currentColor)",
    "src": "props/prop-shape.js:531",
    "keep": "배선 두 키 같이"
   },
   {
    "block": "23",
    "rule": "endCol = 선·화살표 && std366InScope",
    "src": "props/prop-shape.js:301",
    "keep": "끝 칼럼 꼴"
   },
   {
    "block": "23",
    "rule": "절 늘 펼침(13540 ⑨)",
    "src": "props/prop-shape.js:302",
    "keep": "fold open"
   },
   {
    "block": "24",
    "rule": "선·화살표 = Fill 절 없음(면 없음)",
    "src": "js/props/prop-shape.js:143,260",
    "keep": "표준 Fill 을 화살표에 놓을지 — 지금 없음"
   },
   {
    "block": "24",
    "rule": "cap 기본 round(선·화살표) · paintShapeLook 키 없으면 속성 안 씀",
    "src": "js/props/prop-shape.js:1509-1523",
    "keep": "옛 저장본 바이트 무변"
   }
  ],
  "rest": [
   "rdl-line-select",
   "rdl-lineext-number",
   "Ends(시작·끝 촉)",
   "shape-stroke-start"
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "25",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "25",
    "rule": "모서리 = 사각형만(data-shape-radius · ⛔옛 data-radius = Offset Path)",
    "src": "js/props/prop-shape.js:256-258",
    "keep": "새 키 이름 지킴"
   },
   {
    "block": "33",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "26",
    "rule": "반지름 = 사각형만(data-shape-radius) · 다각형 = 흐림 칸",
    "src": "js/props/prop-shape.js:258",
    "keep": "⛔옛 data-radius = Offset Path 키 — 겹치지 말 것"
   },
   {
    "block": "27",
    "rule": "radius 새 키 data-shape-radius(⛔옛 data-radius = Offset Path)",
    "src": "js/props/prop-shape.js:256",
    "keep": "키 이름 겹침 금지"
   },
   {
    "block": "44",
    "rule": "std366·fold = _f6(compTabInScope · f6 깃발)",
    "src": "js/props/prop-laurel.js:118,138",
    "keep": "깃발 끄면 옛 바이트"
   },
   {
    "block": "45",
    "rule": "브리지 모서리 없음",
    "src": "js/props/prop-bridge.js:45",
    "keep": "Radius·네 모서리 = 흐림 + 까닭(숨김 아님)"
   },
   {
    "block": "22",
    "rule": "저장 키 data-shape-radius(옛 data-radius = Offset Path 것과 겹침 금지)",
    "src": "js/props/prop-shape.js:256",
    "keep": "키 이름 바꾸지 말 것"
   },
   {
    "block": "22",
    "rule": "radius 칸은 rectangle 만",
    "src": "js/props/prop-shape.js:258",
    "keep": "다른 도형 = 흐림"
   },
   {
    "block": "46",
    "rule": "radius = 칸 모서리(블럭 상자 아님) · 점 마커/네모 칸 = 흐림",
    "src": "js/props/prop-radial.js:242",
    "keep": "저장 키 cellRadius"
   },
   {
    "block": "23",
    "rule": "radius 는 rectangle 만 · 새 키 data-shape-radius(옛 data-radius = Offset Path)",
    "src": "props/prop-shape.js:256",
    "keep": "저장 키 겹침 금지"
   },
   {
    "block": "24",
    "rule": "반지름 = rectangle 만(data-shape-radius · ⛔data-radius 는 Offset Path 옛 키)",
    "src": "js/props/prop-shape.js:256-258",
    "keep": "새 키 이름 겹침 금지"
   }
  ]
 },
 "effects": {
  "rest": [
   "블러로 가리기(가림막)",
   "가림막(블러 가리기) 줄"
  ],
  "notes": [
   {
    "block": "25",
    "rule": "원 2개 이상이면 가림막 없음 · ＋ title 덧",
    "src": "js/props/prop-shape.js:148 · 305"
   },
   {
    "block": "26",
    "rule": "가림막(redact) 줄 = 사각형·원 1개만 · 다각형 = ＋ title 에 까닭 덧",
    "src": "js/props/prop-shape.js:148,305",
    "keep": "까닭 글 지킴"
   },
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 효과 없음",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   },
   {
    "block": "27",
    "rule": "가림막(Redact) = 사각·원 1개만 · 별 = 없음 + ＋ title 까닭",
    "src": "js/props/prop-shape.js:305",
    "keep": "까닭 글 유지"
   },
   {
    "block": "22",
    "rule": "블러로 가리기(SHAPE_REDACT_HTML) 줄 = 사각형·원(1개)만 · 다른 도형은 ＋ title 에 까닭",
    "src": "js/props/prop-shape.js:305",
    "keep": "c 칸: 가림막 줄은 Effects 머리 몸에 덧 — 표준 mod-effects 로 바꿀 때 효과 종류로 넣을지 판정 필요(추정)"
   },
   {
    "block": "23",
    "rule": "canRedact 아니면 ＋ title 에 «블러로 가리기는 사각형·원(1개)만»",
    "src": "props/prop-shape.js:305",
    "keep": "까닭 글"
   },
   {
    "block": "24",
    "rule": "Effects 몸·머리 = effects-registry fxSectionParts 한 벌(＋ → 종류 메뉴 → 카드)",
    "src": "js/effects-registry.js:89",
    "keep": "블럭별 고를 종류(only)·supports 판정은 명부 쪽에 둠 — 표준 mod-effects 로 바꿀 때 명부 그대로 부르기"
   },
   {
    "block": "24",
    "rule": "블러로 가리기(redact) = 사각형·원 1개만 · 그 밖은 ＋ title 에 까닭 덧",
    "src": "js/props/prop-shape.js:148,305",
    "keep": "화살표 = 가리기 없음 까닭 글 유지"
   }
  ]
 },
 "template": {
  "notes": [
   {
    "block": "25",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "25",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "25",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "33",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "33",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "33",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "26",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "26",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "34",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "34",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "27",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "45",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "22",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "46",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "24",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   }
  ]
 },
 "typography": {
  "notes": [
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 글 없음",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   },
   {
    "block": "46",
    "rule": "labelPos none 이면 절 통째 안 그림",
    "src": "js/props/prop-radial.js:244",
    "keep": "흐림 대신 숨김 — 표준 바꿀 때 판정"
   },
   {
    "block": "46",
    "rule": "weight 읽기 normal↔400·bold↔700 · 저장은 옛 글자",
    "src": "js/props/prop-radial.js:247",
    "keep": "저장 꼴 무변"
   }
  ],
  "rest": [
   "prop-field-label"
  ]
 },
 "selection": {
  "notes": [
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 섹션 전용 절",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   }
  ]
 },
 "layoutguide": {
  "notes": [
   {
    "block": "34",
    "rule": "grid-guide:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0 · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 페이지 전용 절(prop-page.js:397)",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   }
  ]
 },
 "gif": {
  "notes": [
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — GIF 없음",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   }
  ]
 },
 "export": {
  "notes": [
   {
    "block": "34",
    "rule": "앱 패널에 이 절 자체가 없음 — 섹션·페이지 전용",
    "src": "js/props/prop-gap.js:21-28",
    "keep": "표준 절로 바꿀 때 절 통째 흐림+까닭(dimAll 꼴) 또는 안 그림 판정"
   }
  ]
 }
};
