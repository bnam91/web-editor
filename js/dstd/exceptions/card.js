/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "position": {
  "notes": [
   {
    "block": "49",
    "rule": "앱엔 Padding 절(ifc-pad-number · 네 면 한 값)이 있음 — groups secs 에 layout 없음",
    "src": "js/props/prop-infocard.js:66",
    "keep": "표 밖 절 — 처리 판정 필요"
   },
   {
    "block": "50",
    "rule": "IAL = icd-float-toggle · ialOn = dataset.overlayBlock",
    "src": "js/props/prop-innercard.js:42",
    "keep": "키 지킴"
   },
   {
    "block": "36",
    "rule": "프로필 Y(chb-profile-y-num)는 블럭 위치 아님 → Layout 에 data-own='layout' 으로",
    "src": "js/props/prop-chat.js:180",
    "keep": "Position 으로 끌려가지 않게 data-own 지킴"
   },
   {
    "block": "52",
    "rule": "자리 요소 = posElOf(block)(블럭 자신 아닐 수 있음)",
    "src": "js/props/prop-infocard.js:80",
    "keep": "표준 절도 posElOf 로"
   },
   {
    "block": "53",
    "rule": "회전 없음(rotCan:false)",
    "src": "js/props/prop-infocard.js:80",
    "keep": "흐림+까닭"
   },
   {
    "block": "54",
    "rule": "QA = admin 전용 · 내보내기 자동 제외",
    "src": "js/props/prop-qa.js:48",
    "keep": "Design 탭 절 Position 하나뿐"
   },
   {
    "block": "31",
    "rule": "회전 없음 = 슬라이드 막힘 + 까닭",
    "src": "props/prop-simple-card.js:22,423",
    "keep": "흐림"
   }
  ],
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "head:end-2": "이 블럭은 이 칸을 받지 않아요",
   "alignment:end": "이 블럭은 이 칸을 받지 않아요"
  },
  "rest": [
   "ifc-rot-slide"
  ]
 },
 "layout": {
  "rest": [
   "crt-sheetw-number",
   "crt-sheeth-number",
   "crt-gapx-number",
   "crt-gapy-number",
   "crt-overlap",
   "crt-jitter-number",
   "crt-reshuffle",
   "stb-num-size-number",
   "stb-gap-number",
   "stb-badge-gap-number",
   "stb-connector",
   "stb-connector-style-select",
   "cmp-ovl-num",
   "cmp-rowh-num",
   "cmp-rowgap-num",
   "chb-bubble-maxw-val",
   "chb-tail-val",
   "chb-profile-size-num",
   "layout-gap",
   "chb-gap",
   "chb-profile-gap-num",
   "chb-profile-y-num",
   "cvb-img-ratio",
   "cvb-icon-size-number",
   "cvb-grid",
   "cvb-imgbg-toggle",
   "cvb-label-mode-group",
   "cvb-label-pos-group",
   "cvb-overlay-h-number",
   "cvb-overlay-w-number",
   "cvb-tvoffset-number",
   "cvb-gap-number"
  ],
  "dim": {
   "dimensions:end": "이 블럭은 이 칸을 받지 않아요",
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "head:end-1": "이 블럭은 이 칸을 받지 않아요"
  },
  "notes": [
   {
    "block": "41",
    "rule": "panel 'padBeforeLayout' 차례",
    "src": "js/props/prop-cert.js:55 · js/props/_section-spec.js:37"
   },
   {
    "block": "35",
    "rule": "좌우 사슬 = 좌==우 일 때 켬",
    "src": "js/props/prop-step.js:163"
   },
   {
    "block": "43",
    "rule": "패딩 상한 축마다 다름(좌우 160 · 상하 80)",
    "src": "js/props/prop-comparison.js:219",
    "keep": "xMax/yMax 지킴"
   },
   {
    "block": "36",
    "rule": "범위 = CHAT_NUM_BOUNDS(B) 한 표",
    "src": "js/props/prop-chat.js:179-181",
    "keep": "min/max 를 표에서"
   },
   {
    "block": "36",
    "rule": "Padding = allId 한 값(dataset.padding) → 표준 두 칸으로 가면 같은 값 둘 또는 흐림",
    "src": "js/props/prop-chat.js:181",
    "keep": "새 저장 키 0"
   },
   {
    "block": "31",
    "rule": "imgBg 막힘: 가로 카드/Hidden 모드",
    "src": "props/prop-simple-card.js:453",
    "keep": "blockedWhy 까닭"
   },
   {
    "block": "31",
    "rule": "숨김 모드 = _taDim(opacity .35 · pointer-events none)",
    "src": "props/prop-simple-card.js:389",
    "keep": "흐림 까닭"
   },
   {
    "block": "31",
    "rule": "H 범위 CVB_H_MIN/MAX",
    "src": "props/prop-simple-card.js:443",
    "keep": "한계 유지"
   }
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "41",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "49",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "50",
    "rule": "반지름 max 60 · 키 dataset.radius · 모서리 readCorners(dataset,'radius')",
    "src": "js/props/prop-innercard.js:51",
    "keep": "범위·키 지킴"
   },
   {
    "block": "43",
    "rule": "모서리 키 = dataset.radius(옛 이름 · Offset Path 와 겹침 주의)",
    "src": "js/props/prop-comparison.js:221"
   },
   {
    "block": "36",
    "rule": "반지름 = 말풍선 곡률(블럭 상자 아님)",
    "src": "js/props/prop-chat.js:184",
    "keep": "뜻 다름 표기 · 키 무변"
   },
   {
    "block": "53",
    "rule": "인포카드 모서리 없음(A4 Opacity 만)",
    "src": "js/props/prop-infocard.js:80",
    "keep": "Radius·네 모서리 = 흐림 + 까닭(숨김 아님)"
   },
   {
    "block": "31",
    "rule": "radius 상한 60",
    "src": "props/prop-simple-card.js:527",
    "keep": "max 60"
   },
   {
    "block": "40",
    "rule": "반경 키 = dataset.radius(readCorners 'radius')",
    "src": "js/props/prop-coupon.js:201",
    "keep": "키 이름 그대로"
   }
  ],
  "rest": [
   "cmp-cell-redact-slider"
  ]
 },
 "effects": {
  "rest": [
   "crt-fx-target",
   "crt-fx-rot-number",
   "crt-fx-tilt-number"
  ],
  "notes": [
   {
    "block": "41",
    "rule": "효과 = 용지마다 fx 객체(certs[i].fx) · 늘 다 있음",
    "src": "js/props/prop-cert.js:34-37 · 120+",
    "keep": "표준 카드로 바꾸면 저장 꼴 다름 — 지킬 것"
   },
   {
    "block": "50",
    "rule": "그림자 = 늘 있는 한 줄 · 저장 data-sh 단계",
    "src": "js/props/prop-innercard.js:54-59",
    "keep": "표준 mod-effects 로 바꿀 때 3단 → Drop shadow 카드 값 매핑 판정"
   }
  ]
 },
 "template": {
  "notes": [
   {
    "block": "41",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "41",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "41",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "49",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "49",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "49",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "50",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "50",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "35",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "43",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "51",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "53",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "54",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "54",
    "rule": "옛 티켓(template 키 오용) 걷음 → 표준 블록 템플릿 절",
    "src": "js/props/prop-qa.js:62",
    "keep": "QA 블럭 Template = blk-tpl 그대로"
   },
   {
    "block": "40",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   }
  ]
 },
 "typography": {
  "notes": [
   {
    "block": "49",
    "rule": "countup 아니면 절 0 · omitHidden(끈 칸 아예 안 그림 — 흐림 아님)",
    "src": "js/props/prop-infocard.js:68-74",
    "keep": "표준으로 바꾸면 끈 칸 = 흐림+까닭 새로 필요"
   },
   {
    "block": "35",
    "rule": "부위마다 크기칸만(omitHidden) — 렌더가 크기 키만 읽음",
    "src": "js/props/prop-step.js:166",
    "keep": "못 받는 칸 흐림"
   },
   {
    "block": "43",
    "rule": "절 내용이 «칸 고름» 여부로 통째 갈림(B안 B2)",
    "src": "js/props/prop-comparison.js:223",
    "keep": "블럭 판/칸 판 두 꼴 유지 · Mix 표시"
   },
   {
    "block": "36",
    "rule": "렌더러가 dataset.fontSize 하나만 읽음 → Font·굵기·B/I/S/H·줄간격·자간 끔 + omitHidden(마크업 0)",
    "src": "js/props/prop-chat.js:186-204",
    "keep": "표준 칸 넣으면 흐림(눌리는데 안 먹는 칸 금지) · 켜려면 렌더러 새 키 발주"
   },
   {
    "block": "36",
    "rule": "_f6 갈래 = 공용 출력만 _bodyOnly 로 벗김(Typography 두 번 그려짐 고침)",
    "src": "js/props/prop-chat.js:197",
    "keep": "껍데기 벗김 위치 지킴"
   },
   {
    "block": "53",
    "rule": "countup 변형일 때만 Typography 몸(다른 변형 = 빈 절)",
    "src": "js/props/prop-infocard.js:63",
    "keep": "변형 분기 유지"
   },
   {
    "block": "53",
    "rule": "글꼴·굵기·꾸밈·간격 전부 안 그림(show*:false · omitHidden)",
    "src": "js/props/prop-infocard.js:65",
    "keep": "표준 나머지 칸 = 흐림 + 까닭(«숫자 크기만»)"
   },
   {
    "block": "53",
    "rule": "값 한계 40~200 · 기본 96",
    "src": "js/props/prop-infocard.js:103",
    "keep": "유지"
   },
   {
    "block": "31",
    "rule": "렌더러가 titleSize·font·weight 만 읽음",
    "src": "props/prop-simple-card.js:529",
    "keep": "나머지 흐림"
   },
   {
    "block": "31",
    "rule": "카드 고른 판(cvbsel) Typography = 흐림 + '글꼴·크기는 블럭을 따라요'",
    "src": "props/prop-simple-card.js:163",
    "keep": "까닭 글"
   }
  ],
  "rest": [
   "stb-desc-size-number",
   "cvb-desc-number"
  ],
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "head:end-1": "이 블럭은 이 칸을 받지 않아요"
  }
 },
 "fill": {
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요"
  },
  "notes": [
   {
    "block": "49",
    "rule": "빈 = 칠 없음(옛 모습) · 머리 접기 토글",
    "src": "js/props/prop-infocard.js:76"
   },
   {
    "block": "50",
    "rule": "칠 없음 = bg 'transparent'",
    "src": "js/props/prop-innercard.js:53",
    "keep": "키 지킴"
   },
   {
    "block": "50",
    "rule": "std = _f6(깃발 f6)",
    "src": "js/props/prop-innercard.js:52",
    "keep": "깃발 갈래"
   },
   {
    "block": "35",
    "rule": "카드 배경·머리 ＋ = stepStyle card 일 때만 · 없음 = 'transparent'",
    "src": "js/props/prop-step.js:173",
    "keep": "다른 스타일 = 흐림+까닭 필요"
   },
   {
    "block": "43",
    "rule": "블럭 칠 키 없음 → f6 = 통째 흐림+까닭(dimAllWhy · id 0)",
    "src": "js/props/_fill-section.js:53",
    "keep": "새 키 만들지 말 것"
   },
   {
    "block": "51",
    "rule": "빈 bg = 칠 없음(옛 모습)",
    "src": "js/props/prop-infocard.js:34"
   },
   {
    "block": "36",
    "rule": "라벨 'Left fill'·'Right fill' = 부위 이름(색 줄 위 라벨)",
    "src": "js/props/prop-chat.js:207-210",
    "keep": "Right fill 은 Component 로 · Left 는 블럭 칠"
   },
   {
    "block": "52",
    "rule": "_f6 일 때만 hiddenWhy:'' + data-fill-hidden 눈 · 끔 = 눈 '곧 지원' 막힘",
    "src": "js/props/prop-infocard.js:74",
    "keep": "깃발 갈래"
   },
   {
    "block": "53",
    "rule": "칠 없음 = dataset.bg 빈 값 · 되살림 fillLast",
    "src": "js/props/prop-infocard.js:120",
    "keep": "none 값 지킴"
   },
   {
    "block": "31",
    "rule": "Fill = 글 영역 배경(블럭 배경 아님) · 라벨 배경은 special:Label",
    "src": "props/prop-simple-card.js:567",
    "keep": "cvb-text-bg-* 는 Component"
   },
   {
    "block": "31",
    "rule": "Top fill 은 라벨 위·아래일 때만(TOP_BG_WHY)",
    "src": "props/prop-simple-card.js:210",
    "keep": "흐림 까닭"
   },
   {
    "block": "31",
    "rule": "카드 고른 판: remove 막힘 '글자가 안 보이게…'",
    "src": "props/prop-simple-card.js:166",
    "keep": "removeWhy"
   },
   {
    "block": "40",
    "rule": "칠 없음 = bodyCol 'transparent'",
    "src": "js/props/prop-coupon.js:203",
    "keep": "블럭 색 검사가 받음 — 표준 빈 상태 값 그대로"
   },
   {
    "block": "40",
    "rule": "OWNERSHIP_ID_STEM cpn-stub = special:Coupon",
    "src": "js/props/_section-spec.js:122",
    "keep": "줄기 표 갱신"
   }
  ],
  "rest": [
   "cmp-imgbg-color",
   "cmp-imgbg-color-clear",
   "cvb-grad-preset",
   "cvb-grad-op",
   "cvb-grad-stop",
   "Icon 색·배경"
  ]
 },
 "selection": {
  "notes": [
   {
    "block": "49",
    "rule": "sec(_f6 ? 'special' : 'selection') · 소유표 OWNERSHIP_ID_STEM ifc-* = special:Card",
    "src": "js/props/prop-infocard.js:77 · js/props/_section-spec.js:89-92",
    "keep": "13590 판정 — 표준 Selection 으로 되돌릴지 현빈 판정 필요"
   },
   {
    "block": "35",
    "rule": "_f6 켬이면 절 key = special «Step»(Component) · 끄면 selection",
    "src": "js/props/prop-step.js:180",
    "keep": "표준 selection 으로 되돌리려면 own 'selection' · 라벨 셋 맞춤"
   },
   {
    "block": "51",
    "rule": "_f6 켬 = special «Card»(Component)",
    "src": "js/props/prop-infocard.js:75",
    "keep": "표준 selection 3줄(Accent/Text/Secondary)과 뜻이 1:1 — 옮기기 쉬움(추정)"
   },
   {
    "block": "51",
    "rule": "강조 색 = price/review 만 · 밖이면 흐림+ACCENT_WHY · onApply 가드",
    "src": "js/props/prop-infocard.js:28",
    "keep": "조건부 흐림 유지"
   },
   {
    "block": "36",
    "rule": "sec(_f6 ? 'special' : 'selection') · own 'special:Chat'",
    "src": "js/props/prop-chat.js:212-215",
    "keep": "깃발 f6 끄면 Selection 절로 돌아감 — 표준 절 바꿀 때 두 갈래 다 확인"
   },
   {
    "block": "52",
    "rule": "sec(_f6 ? 'special' : 'selection') · 제목 'Card'",
    "src": "js/props/prop-infocard.js:75-78",
    "keep": "표준 Selection(Accent·Text color·Secondary)과 칸 셋 뜻이 같음 — 표준 절로 되돌릴지 Component 유지할지 판정 필요(추정)"
   },
   {
    "block": "52",
    "rule": "라벨 한글(강조·글자·보조) · title 영어",
    "src": "js/props/prop-infocard.js:76-78",
    "keep": "표준 라벨 @lbl-accent/@lbl-text-color/@lbl-secondary 와 맞댐"
   },
   {
    "block": "52",
    "rule": "강조 흐림 칸은 onApply 가드로 값 안 받음",
    "src": "js/props/prop-infocard.js:122",
    "keep": "가드 지킴"
   },
   {
    "block": "53",
    "rule": "f6 깃발(compTabInScope) 켜면 이 세 칸 = special «Card»(Component) · 끄면 selection",
    "src": "js/props/prop-infocard.js:75",
    "keep": "깃발 분기 = _section-spec OWNERSHIP_ID_STEM ifc-* special:Card 와 맞춰야"
   },
   {
    "block": "53",
    "rule": "강조 = price·review 변형만 값 받음(onApply 가드) · 그 밖 aria-disabled + ACCENT_WHY",
    "src": "js/props/prop-infocard.js:122",
    "keep": "흐림+까닭 · 가드 유지"
   },
   {
    "block": "31",
    "rule": "깃발 _f6 켬 = 절이 special:Card(Component)로 감",
    "src": "props/prop-simple-card.js:590,594",
    "keep": "표준 바꿀 때 Selection 유지 여부 판정 필요"
   },
   {
    "block": "31",
    "rule": "Body color 는 설명 있는 카드만",
    "src": "props/prop-simple-card.js:592",
    "keep": "흐림 까닭"
   }
  ],
  "rest": [
   "stb-num-color",
   "stb-title-color",
   "stb-desc-color",
   "chb-color-left",
   "chb-color-right"
  ]
 }
};
