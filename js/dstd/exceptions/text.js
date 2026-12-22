/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "position": {
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "alignment:end": "이 블럭은 이 칸을 받지 않아요",
   "head:end-2": "이 블럭은 이 칸을 받지 않아요"
  },
  "notes": [
   {
    "block": "01",
    "rule": "흐름 정렬 = 가로 3 + 세로 3 흐림(TYPO_V_WHY 동류 · flowAlign6 안 넘김)",
    "src": "js/props/prop-text-template.js:326 · js/props/_position-section.js:29",
    "keep": "글 블럭은 flowAlign6 넘기지 말 것(주석) — 표준 6칸 쓸 때 세로 셋 흐림+까닭 지킴"
   },
   {
    "block": "01",
    "rule": "덧칠 글(isOverlayTb) = IAL·회전 배선 없음 → 머리 IAL 0",
    "src": "js/props/prop-text-template.js:326",
    "keep": "overlay-tb 분기 유지"
   },
   {
    "block": "01",
    "rule": "배선 = prop-text-wireup-position.js · X/Y 값 = style.left 우선",
    "src": "js/props/prop-text-template.js:325",
    "keep": "id 그대로"
   },
   {
    "block": "09",
    "rule": "absolute(서브섹션 안·IAL 아님)일 때만 X/Y = style.left/top liveXY",
    "src": "js/props/prop-label-group.js:150",
    "keep": "분기 유지"
   },
   {
    "block": "09",
    "rule": "회전 줄 통째 흐림 _lgDimNA('.prop-rot-row')",
    "src": "js/props/prop-label-group.js:189",
    "keep": "키 없음 → 흐림+까닭"
   },
   {
    "block": "10",
    "rule": "여러 칸 줄 안 글 = 정렬 셋 막힘(flowAlignWhy «줄이 자리를 정해요»)",
    "src": "js/props/prop-text-template.js:326",
    "keep": "까닭 글 지킴"
   },
   {
    "block": "02",
    "rule": "IAL 단추 id = txt-overlay-toggle(옛 «오버레이»)",
    "src": "js/props/prop-text-template.js:325",
    "keep": "id 지킴"
   },
   {
    "block": "02",
    "rule": "회전·반전 걸리는 요소 = 글 프레임 호스트(_rotHost)",
    "src": "js/props/prop-text-template.js:292",
    "keep": "표준 Rotation 어댑터에 호스트 판정 지킴"
   },
   {
    "block": "11",
    "rule": "글 블럭은 흐름 정렬 = 가로 3(6 꼴 금지 · 13259)",
    "src": "js/props/_position-section.js:31",
    "keep": "표준 6 칸으로 바꿀 때 글 블럭은 세로 3 흐림(b) 유지"
   },
   {
    "block": "11",
    "rule": "오버레이 글(isOverlayTb) = IAL·회전 배선 없음 → 머리 IAL 0",
    "src": "js/props/prop-text-template.js:326",
    "keep": "오버레이 글은 같은 절 흐림 처리"
   },
   {
    "block": "03",
    "rule": "글 블럭은 흐름 정렬 = 가로 3(6 꼴 금지 · 13259)",
    "src": "js/props/_position-section.js:31",
    "keep": "표준 6 칸으로 바꿀 때 글 블럭은 세로 3 흐림(b) 유지"
   },
   {
    "block": "03",
    "rule": "오버레이 글(isOverlayTb) = IAL·회전 배선 없음 → 머리 IAL 0",
    "src": "js/props/prop-text-template.js:326",
    "keep": "오버레이 글은 같은 절 흐림 처리"
   },
   {
    "block": "12",
    "rule": "rotCan:false 넘기지만 positionHeadToolsHTML 는 ialId·ialOn 만 읽음(슬라이드 단추 걷힘 C7 v1.6)",
    "src": "js/props/_position-section.js:18",
    "keep": "회전 없음 = 회전 줄 흐림 + 까닭 글 새로 필요(지금 까닭 글 0)"
   },
   {
    "block": "12",
    "rule": "흐름 정렬 = 옛 가로 3(flowAlign6 안 넘김 · 글 계열 13259)",
    "src": "js/props/prop-quote.js:222",
    "keep": "표준 6 꼴로 바꿀 때 글 블럭 가로 3 예외 판정(04 와 같음)"
   },
   {
    "block": "04",
    "rule": "isOverlayTb(덧칠 글)면 IAL·회전 배선 없음 → 머리 rotCan:false · flowAlign 안 넘김",
    "src": "js/props/prop-text-template.js:326",
    "keep": "overlay-tb 갈래 유지"
   },
   {
    "block": "04",
    "rule": "X/Y 값 = posEl 가짜 객체(dataset.offsetX/Y = currentX/Y, style.left 우선)",
    "src": "js/props/prop-text-template.js:326",
    "keep": "배선 prop-text-wireup-position.js 그대로 · id txt-x/y-number 무변"
   },
   {
    "block": "04",
    "rule": "흐름 정렬 = 가로 3(flowAlign6 넘기지 말 것 · 13259)",
    "src": "js/props/_position-section.js:24",
    "keep": "표준 6 꼴로 바꿀 때 글 블럭은 가로 3 예외 여부 판정 필요"
   },
   {
    "block": "13",
    "rule": "글 블럭은 흐름 정렬 가로 셋만(flowAlign6 안 넘김 · 13259)",
    "src": "js/props/_position-section.js:29",
    "keep": "표준 6칸 중 세로 셋 = 흐림 + 까닭"
   },
   {
    "block": "13",
    "rule": "흐름 안이면 X·Y·정렬 disabled + «흐름 안 블럭은 자리가 흐름으로…» title(6-2 · 숨김 아님)",
    "src": "js/props/_position-section.js:33",
    "keep": "흐림+까닭 그대로 · id txt-x/y-number 무변"
   },
   {
    "block": "13",
    "rule": "폭이 꽉 차면 정렬 셋 막힘 «폭이 꽉 차 자리를 옮길 수 없어요»",
    "src": "js/props/prop-text-template.js:326",
    "keep": "flowAlignWhy 까닭 글 지킴"
   },
   {
    "block": "13",
    "rule": "오버레이 글(overlay-tb)은 Position 절 다른 길(IAL·정렬 없음)",
    "src": "js/props/prop-text-template.js:326",
    "keep": "overlay-tb 분기 지킴"
   },
   {
    "block": "05",
    "rule": "글 블럭은 흐름 정렬 가로 셋만(flowAlign6 안 넘김 · 13259)",
    "src": "js/props/_position-section.js:29",
    "keep": "표준 6칸 중 세로 셋 = 흐림 + 까닭"
   },
   {
    "block": "05",
    "rule": "흐름 안이면 X·Y·정렬 disabled + «흐름 안 블럭은 자리가 흐름으로…» title(6-2 · 숨김 아님)",
    "src": "js/props/_position-section.js:33",
    "keep": "흐림+까닭 그대로 · id txt-x/y-number 무변"
   },
   {
    "block": "05",
    "rule": "폭이 꽉 차면 정렬 셋 막힘 «폭이 꽉 차 자리를 옮길 수 없어요»",
    "src": "js/props/prop-text-template.js:326",
    "keep": "flowAlignWhy 까닭 글 지킴"
   },
   {
    "block": "05",
    "rule": "오버레이 글(overlay-tb)은 Position 절 다른 길(IAL·정렬 없음)",
    "src": "js/props/prop-text-template.js:326",
    "keep": "overlay-tb 분기 지킴"
   },
   {
    "block": "06",
    "rule": "흐름 정렬은 flowAlignWhy 있으면 흐림+까닭 · overlay-tb 는 IAL·회전 없음",
    "src": "js/props/prop-text-template.js:325",
    "keep": "글 블럭은 flowAlign6 넘기지 말 것(가로 3 유지)"
   },
   {
    "block": "07",
    "rule": "overlay-tb 는 IAL·회전 배선 없음(rotCan:false)",
    "src": "props/prop-text-template.js:326",
    "keep": "overlay 글은 회전·IAL 흐림"
   },
   {
    "block": "07",
    "rule": "흐름 정렬 막힘 까닭 flowAlignWhy",
    "src": "props/prop-text-template.js:326",
    "keep": "까닭 title 유지"
   },
   {
    "block": "08",
    "rule": "글 블럭은 정렬 6 대신 가로 3(flowAlign6 넘기지 말 것)",
    "src": "js/props/_position-section.js:31",
    "keep": "표준 mol-lalign 6칸으로 바꿀 때 글 블럭은 세로 셋 흐림+까닭(축 규칙) 지킴"
   },
   {
    "block": "08",
    "rule": "덧칠 글(isOverlayTb)은 IAL·회전 배선 없음 → 머리 rotCan:false",
    "src": "js/props/prop-text-template.js:326",
    "keep": "덧칠 글 갈래 따로 유지"
   }
  ],
  "rest": [
   "txt-rot-slide"
  ]
 },
 "layout": {
  "rest": [
   "txt-ratio",
   "lg-all-height-number",
   "lg-gap-number",
   "itb-gap-number",
   "layout-gap"
  ],
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "head:end-1": "이 블럭은 이 칸을 받지 않아요"
  },
  "notes": [
   {
    "block": "01",
    "rule": "절 차례 예외 text(+std) = Layout(layout)이 Size 위 · typography 가 fill 앞",
    "src": "js/props/_section-spec.js:31 · 50-53 · js/props/prop-text-template.js:342",
    "keep": "panel 'text+std' 차례 유지"
   },
   {
    "block": "01",
    "rule": "위·아래 패딩 따로 못 함(tbTitle)",
    "src": "js/props/prop-text-template.js:216",
    "keep": "txt-pv 한 값 묶음 유지"
   },
   {
    "block": "01",
    "rule": "말풍선이면 상하 패딩 막힘(yWhy) — H1 해당 없음",
    "src": "js/props/prop-text-template.js:214",
    "keep": "분기 유지"
   },
   {
    "block": "01",
    "rule": "덧칠 글 = Size·Padding 절 0",
    "src": "js/props/prop-text-template.js:193 · 210",
    "keep": "분기 유지"
   },
   {
    "block": "09",
    "rule": "panel 'itext' 차례 = Dimensions → Padding → Gap",
    "src": "js/props/prop-label-group.js:183 · js/props/_section-spec.js:35",
    "keep": "차례 예외 지킴"
   },
   {
    "block": "09",
    "rule": "흐름이면 W 흐림 «줄 폭을 채워요»",
    "src": "js/props/prop-label-group.js:33 · 152",
    "keep": "까닭 글 유지"
   },
   {
    "block": "10",
    "rule": "panel 'itext+std' = Layout 묶음 Dimensions → Padding → 고유 줄(Gap) 차례",
    "src": "js/props/_section-spec.js:30",
    "keep": "표준 절 차례(Gap 자리) 지킴"
   },
   {
    "block": "10",
    "rule": "끝 슬롯 = Hug 토글(키 data-hug)",
    "src": "js/props/prop-text-template.js:196",
    "keep": "사슬 뜻 갈음 예외"
   },
   {
    "block": "10",
    "rule": "방향·Icon Y·Icon size 는 Content(Component)로 이미 뺌",
    "src": "js/props/prop-text-template.js:171-201,323",
    "keep": "Design 에 되돌리지 말 것"
   },
   {
    "block": "02",
    "rule": "Layout 묶음 = 앱은 size·layout·padding 세 절(key) · 표준은 Layout 한 절",
    "src": "js/props/_section-spec.js:15-17",
    "keep": "표준 절로 합칠 때 data-sec 세 개를 찾는 시험·배선(#txt-… id) 지킬 것"
   },
   {
    "block": "02",
    "rule": "끝 슬롯 = 비율 사슬 대신 Hug 토글(키 data-hug)",
    "src": "js/props/prop-text-template.js:196",
    "keep": "표준 사슬 자리 뜻을 블럭별로 갈음하는 예외 — 장부에 남김"
   },
   {
    "block": "02",
    "rule": "위·아래 패딩 = 상하 한 값(txt-pv)에 묶임 · title «위·아래는 같은 값»",
    "src": "js/props/prop-text-template.js:214-216",
    "keep": "Individual padding 네 칸 중 위·아래 따로 못 씀"
   },
   {
    "block": "02",
    "rule": "isOverlayTb(덧칠 글) = Size·Padding 절 통째 없음",
    "src": "js/props/prop-text-template.js:193,209",
    "keep": "표준 절로 바꿀 때 흐림으로 둘지 판정"
   },
   {
    "block": "11",
    "rule": "위·아래 패딩은 상하 한 값(txt-pv)에 묶임 · 따로 고치기 = 다음 판",
    "src": "js/props/prop-text-template.js:220",
    "keep": "표준 네 칸으로 바꿔도 저장 키(상하 한 값) 무변 — 위/아래 칸은 같은 값"
   },
   {
    "block": "11",
    "rule": "말풍선 상하 패딩 막힘(꼬리 absolute)",
    "src": "js/props/prop-text-template.js:218",
    "keep": "yWhy 흐림+까닭 유지"
   },
   {
    "block": "03",
    "rule": "위·아래 패딩은 상하 한 값(txt-pv)에 묶임 · 따로 고치기 = 다음 판",
    "src": "js/props/prop-text-template.js:220",
    "keep": "표준 네 칸으로 바꿔도 저장 키(상하 한 값) 무변 — 위/아래 칸은 같은 값"
   },
   {
    "block": "12",
    "rule": "부호↔글 간격 Gap(qt-gap-number) = Layout 에서 Marks(special)로 옮김(C8 A 13417) · 꼴(한 줄/스택)·세로 정렬도 Marks",
    "src": "js/props/prop-quote.js:262-283",
    "keep": "Layout 으로 되돌리지 말 것 · id·키 gap/layout 무변"
   },
   {
    "block": "12",
    "rule": "size 절 std:true(data-std-form) · padding 절 std 안 넘김",
    "src": "js/props/prop-quote.js:225-226",
    "keep": "표준 꼴 css 갈래가 절마다 다름"
   },
   {
    "block": "12",
    "rule": "범위 = QUOTE_LIMITS 한 표(리터럴 금지)",
    "src": "js/props/prop-quote.js:226",
    "keep": "min/max 를 표에서 읽기"
   },
   {
    "block": "04",
    "rule": "Layout 절 몸 = 아이콘텍스트일 때만(_itbLayout) · 04 는 빈 절 · Text align 은 Typography 로 옮김(C8 A)",
    "src": "js/props/prop-text-template.js:328",
    "keep": "Text align 을 Layout 에 되돌리지 말 것"
   },
   {
    "block": "04",
    "rule": "panel 'text'/'text+std' 순서 예외 = layout 이 size 앞",
    "src": "js/props/_section-spec.js:31",
    "keep": "SECTION_ORDER_EXCEPT.text 유지"
   },
   {
    "block": "04",
    "rule": "H 막힘 까닭 LAY_AUTO_WHY(Hug)",
    "src": "js/props/_layout-section.js:29",
    "keep": "흐림 글 유지"
   },
   {
    "block": "04",
    "rule": "T·B 따로 못 고침 — 위·아래 = txt-pv 한 값",
    "src": "js/props/prop-text-template.js:217",
    "keep": "저장 키 무변 · 표준 4칸 중 T/B 는 묶임 표시"
   },
   {
    "block": "04",
    "rule": "태그 좌우(txt-label-padx)·태그 높이 = Kind(data-own) 로 뺌 — 04 엔 안 보임",
    "src": "js/props/prop-text-template.js:197",
    "keep": "Layout 으로 되돌리지 말 것"
   },
   {
    "block": "04",
    "rule": "isOverlayTb = size·padding 통째 없음",
    "src": "js/props/prop-text-template.js:173",
    "keep": "덧칠 글 갈래 유지"
   },
   {
    "block": "05",
    "rule": "글 높이 = Hug → H·사슬 막힘 + 까닭",
    "src": "js/props/prop-text-template.js:195",
    "keep": "흐림 + 같은 까닭 글"
   },
   {
    "block": "05",
    "rule": "태그 좌우(txt-label-padx)는 태그(Label)만 보임 · 캡션은 display:none",
    "src": "js/props/prop-text-template.js:206",
    "keep": "캡션 패널엔 칸 없음 — 표준 전환 때 Kind(Component) 자리 지킴(data-own=kind)"
   },
   {
    "block": "06",
    "rule": "panel text(+std): Layout(정렬)이 Size 위 · std 꼬리 = typography 가 fill 앞",
    "src": "js/props/prop-text-template.js:342 · js/props/_section-spec.js:30",
    "keep": "sectionOrderFor 예외표 한 자리"
   },
   {
    "block": "06",
    "rule": "태그 높이·태그 좌우(label-pill-height-number · txt-label-padx-number) = data-own=kind 로 Component(Kind)",
    "src": "js/props/prop-text-template.js:199,206",
    "keep": "Design Layout 로 되돌리지 말 것(현빈 12601·12768)"
   },
   {
    "block": "06",
    "rule": "위·아래 패딩 따로 못 정함(tbTitle)",
    "src": "js/props/prop-text-template.js:215",
    "keep": "표준 mod-indiv-pad 의 위·아래 칸은 묶인 값 — 흐림/툴팁 유지"
   },
   {
    "block": "07",
    "rule": "W/H 줄 std+dims 옵트인 · Hug 끝 = data-hug",
    "src": "props/prop-text-template.js:186-188",
    "keep": "저장 키 data-hug 유지"
   },
   {
    "block": "07",
    "rule": "위·아래 패딩 한 값(txt-pv)에 묶임",
    "src": "props/prop-text-template.js:211",
    "keep": "pt/pb 따로는 다음 판"
   },
   {
    "block": "07",
    "rule": "overlay-tb 는 size·padding 절 없음",
    "src": "props/prop-text-template.js:185,205",
    "keep": "overlay 글은 Layout 흐림"
   },
   {
    "block": "08",
    "rule": "절 순서 예외 text — layout 이 size 앞",
    "src": "js/props/_section-spec.js:31(SECTION_ORDER_EXCEPT.text)",
    "keep": "표준 Layout 한 절로 합칠 때 Dimensions/Padding 차례 다시 확인"
   },
   {
    "block": "08",
    "rule": "Hug 키 data-hug(끝 칸 id txt-ratio 그대로)",
    "src": "js/props/prop-text-template.js:197",
    "keep": "표준 📌 자리와 겹침 — Hug 를 Component 로 뺄지 판정 필요"
   },
   {
    "block": "08",
    "rule": "패딩 위·아래 따로 못 함(한 값)",
    "src": "js/props/prop-text-template.js:217",
    "keep": "Individual 4칸 중 위·아래 묶임 까닭 title 유지"
   },
   {
    "block": "08",
    "rule": "덧칠 글은 size·padding 절 없음",
    "src": "js/props/prop-text-template.js:194,210",
    "keep": "덧칠 글 갈래 유지"
   }
  ]
 },
 "typography": {
  "rest": [
   "txt-fx-recent-row",
   "txt-ul-recent-row",
   "txt-ul-color-*",
   "txt-ul-thick",
   "txt-ul-offset",
   "txt-ul-color",
   "txt-hl-y",
   "txt-hl-code-dot-code",
   "txt-hl-txt-dot-code",
   "txt-ul-code",
   "txt-hl-*-ul-",
   "txt-hl-txt-ul-",
   "txt-dot-*-glow-",
   "txt-dot-txt-glow-",
   "txt-hl-code-row",
   "txt-ul-color-row",
   "txt-ul-code-row",
   "txt-dot-code-row"
  ],
  "notes": [
   {
    "block": "01",
    "rule": "머리 lorem 단추 = 배선 때 꽂음(#txt-lorem-toggle)",
    "src": "js/props/prop-text-wireup-lorem.js:117-120",
    "keep": "표준 end-slot-lorem 자리 · id 그대로"
   },
   {
    "block": "01",
    "rule": "std366 = 처음 열림 fold:'open'",
    "src": "js/props/prop-text-template.js:333",
    "keep": "표준 접기 꼴"
   },
   {
    "block": "01",
    "rule": "줄 모드(line-host _hideBlockTypo)가 #txt-font-picker·#txt-color 든 절 통째 숨김 → 말풍선 칸 넣지 말 것",
    "src": "js/props/prop-text-template.js:107-109",
    "keep": "Typography/Fill 에 Bubble 칸 금지 유지"
   },
   {
    "block": "01",
    "rule": "라이너면 크기·자간 숨김 · 꾸밈 흐림(liner-transform)",
    "src": "js/props/prop-text-template.js:116",
    "keep": "H1 해당 없음 · 분기 유지"
   },
   {
    "block": "09",
    "rule": "값 = 첫 태그 computed 보이기만",
    "src": "js/props/prop-label-group.js:73 · 168",
    "keep": "새 키 0"
   },
   {
    "block": "09",
    "rule": "크기·굵기 = 태그 style.fontSize/fontWeight(#124)",
    "src": "js/props/prop-label-group.js:27",
    "keep": "산 칸 id 지킴"
   },
   {
    "block": "10",
    "rule": "panel 'text+std' / 'itext+std' — 표준 순서 typography 가 fill 앞(옵트인)",
    "src": "js/props/_section-spec.js:37-45 · js/props/prop-text-template.js:342",
    "keep": "표준 절 순서표로 옮길 때 이 꼬리 옵트인 걷을지 판정"
   },
   {
    "block": "10",
    "rule": "std366 = compTabInScope(tb) 일 때만 Text alignment 를 Typography 끝 한 줄(가로3+세로 흐림)로 · 아니면 옛 «Text align» 단추",
    "src": "js/props/prop-text.js:271 · js/props/prop-text-template.js:163,333",
    "keep": "표준 = 늘 Typography 끝"
   },
   {
    "block": "10",
    "rule": "밑줄·점·형광·글로우 칸 = 텍스트 패널만(배선 wireTextEditSection) · 라이너(isLiner)는 옵션 칸 안 줌",
    "src": "js/props/prop-text-template.js:115-126",
    "keep": "표준 mod-text-style 로 바꿀 때 배선 한 벌(텍스트) 지킴"
   },
   {
    "block": "10",
    "rule": "아이콘글 더미 = 흐림(itbOff · 명부 TEXT_SLOT_KINDS 밖)",
    "src": "js/props/prop-text-wireup-lorem.js:111-114",
    "keep": "명부에 넣으면 AI 채움까지 바뀜 — 흐림 유지"
   },
   {
    "block": "02",
    "rule": "panel 'text+std' / 'itext+std' — 표준 순서 typography 가 fill 앞(옵트인)",
    "src": "js/props/_section-spec.js:37-45 · js/props/prop-text-template.js:342",
    "keep": "표준 절 순서표로 옮길 때 이 꼬리 옵트인 걷을지 판정"
   },
   {
    "block": "02",
    "rule": "std366 = compTabInScope(tb) 일 때만 Text alignment 를 Typography 끝 한 줄(가로3+세로 흐림)로 · 아니면 옛 «Text align» 단추",
    "src": "js/props/prop-text.js:271 · js/props/prop-text-template.js:163,333",
    "keep": "표준 = 늘 Typography 끝"
   },
   {
    "block": "02",
    "rule": "밑줄·점·형광·글로우 칸 = 텍스트 패널만(배선 wireTextEditSection) · 라이너(isLiner)는 옵션 칸 안 줌",
    "src": "js/props/prop-text-template.js:115-126",
    "keep": "표준 mod-text-style 로 바꿀 때 배선 한 벌(텍스트) 지킴"
   },
   {
    "block": "11",
    "rule": "Text align = Typography 맨 끝(std366 범위 · Layout 에서 걷음)",
    "src": "js/props/prop-text-template.js:333",
    "keep": "id txt-align-group·data-align·배선 무변"
   },
   {
    "block": "11",
    "rule": "말풍선 특수 칸은 Typography/Fill 에 넣지 말 것 — 줄 모드(line-host _hideBlockTypo)가 #txt-font-picker 든 절 통째 숨김",
    "src": "js/props/prop-text-template.js:107",
    "keep": "표준 절로 옮겨도 Bubble 칸은 Component(special) 에"
   },
   {
    "block": "03",
    "rule": "Text align = Typography 맨 끝(std366 범위 · Layout 에서 걷음)",
    "src": "js/props/prop-text-template.js:333",
    "keep": "id txt-align-group·data-align·배선 무변"
   },
   {
    "block": "03",
    "rule": "말풍선 특수 칸은 Typography/Fill 에 넣지 말 것 — 줄 모드(line-host _hideBlockTypo)가 #txt-font-picker 든 절 통째 숨김",
    "src": "js/props/prop-text-template.js:107",
    "keep": "표준 절로 옮겨도 Bubble 칸은 Component(special) 에"
   },
   {
    "block": "12",
    "rule": "점·글로우·밑줄 옵션 칸 안 켬 — 배선이 텍스트 글자칸(부분 span) 전제라 인용구 dataset 모델에 없음",
    "src": "js/props/prop-quote.js:232-243",
    "keep": "표준 mod-text-style 카드 넣을 때 점·글로우 카드 = 흐림(눌리는데 안 먹는 칸 금지)"
   },
   {
    "block": "12",
    "rule": "std:true + fold:'open'(typography_v1.10)",
    "src": "js/props/prop-quote.js:251",
    "keep": "범위 옵트인"
   },
   {
    "block": "12",
    "rule": "패널 순서 = 'std'(typography 가 fill 앞) — renderPanel 이 범위+typography 면 꼬리 +std",
    "src": "js/props/_panel-frame.js:142"
   },
   {
    "block": "04",
    "rule": "std366 = compTabInScope(tb)(.text-block 늘 범위) → Text alignment 맨 아래 + fold open · 밖 = 'Text align' 옛 줄",
    "src": "js/props/prop-text.js:271",
    "keep": "범위 판정 한 자리(_panel-frame.js:179)"
   },
   {
    "block": "04",
    "rule": "panel 'text+std' = typography 가 fill 앞",
    "src": "js/props/_section-spec.js:42",
    "keep": "STD_ORDER_BEFORE 유지"
   },
   {
    "block": "04",
    "rule": "형광펜·밑줄·점·글로우 하위 칸 배선 = 텍스트 패널만(wireTextEditSection) · 모달·그리드 바이트 동일",
    "src": "js/props/prop-text-template.js:118",
    "keep": "공용 모듈로 바꿀 때 다른 패널 false 기본 유지"
   },
   {
    "block": "04",
    "rule": "Mix(부분 선택) — weight/size/color 'Mix' 자리표시",
    "src": "js/props/prop-text.js:256",
    "keep": "_mix 넘김 유지"
   },
   {
    "block": "04",
    "rule": "line-host 줄 모드가 #txt-font-picker 든 절 통째 숨김 → Bubble 은 special 에",
    "src": "js/props/prop-text-template.js:107",
    "keep": "Typography 절에 남의 칸 넣지 말 것"
   },
   {
    "block": "13",
    "rule": "라이너 = std366 일 때만 꾸밈 줄 보임(showStyleGroup:!isLiner||std366) · 못 받는 칸 흐림 + LWHY",
    "src": "js/props/prop-text-template.js:116",
    "keep": "흐림+까닭 «곡선 글은 …textPath…» 그대로"
   },
   {
    "block": "13",
    "rule": "Size·자간 = 라이너 칸(lnr-fontsize·lnr-letterspacing)을 표준 칸 자리에 DOM 으로 꽂음 · 표준 txt-size/txt-ls 는 꺼짐",
    "src": "js/liner-transform.js:658",
    "keep": "저장 키 = 라이너 cfg(letterSpacing) · 거울 글 fontSize — txt-* 칸에 잇지 말 것"
   },
   {
    "block": "13",
    "rule": "형광펜·밑줄·점·글로우 옵션 칸 안 그림(show*Opts:!isLiner)",
    "src": "js/props/prop-text-template.js:119",
    "keep": "표준 카드 = 흐림"
   },
   {
    "block": "13",
    "rule": "Curve·Liner 절(preset·redraw·Bend·Start·Radius·Flip) = special(Component) — Design 절 아님",
    "src": "js/liner-transform.js:633",
    "keep": "표준 전환 범위 밖 · 손 0"
   },
   {
    "block": "05",
    "rule": "형광펜·밑줄·점·글로우 옵션 칸은 텍스트 패널만 배선(wireTextEditSection)",
    "src": "js/props/prop-text-template.js:117",
    "keep": "다른 블럭에 같은 부품 깔면 배선 없음 → 흐림"
   },
   {
    "block": "05",
    "rule": "캡션(tb-caption) 고유 분기 없음 — 보통 글과 같은 패널(KIND_TEXT_STYLES Cap)",
    "src": "js/props/_helpers.js:831",
    "keep": "—"
   },
   {
    "block": "06",
    "rule": "std366 이면 처음 펼침 · 정렬 = _alignStd(Text alignment + 세로 흐림)",
    "src": "js/props/prop-text-template.js:333",
    "keep": "fold open 유지"
   },
   {
    "block": "07",
    "rule": "std366(compTabInScope) 갈래: 정렬 한 줄 + 접기 open, 끔 = 옛 바이트",
    "src": "props/prop-text-template.js:44,333",
    "keep": "깃발 끔 판 바이트 유지"
   },
   {
    "block": "07",
    "rule": "형광펜·밑줄·점·글로우 배선은 텍스트 패널만(wireTextEditSection)",
    "src": "props/prop-text-template.js:116-125",
    "keep": "Component 로 옮겨도 id 유지"
   },
   {
    "block": "08",
    "rule": "std366 옵트인 = compTabInScope(tb) 일 때만 표준 꼴(Text align 이 Typography 로 · 접기)",
    "src": "js/props/prop-text.js:271 · js/props/prop-text-template.js:333",
    "keep": "옵트인 플래그 걷을 때 범위 밖 블럭 바이트 손 0 확인"
   },
   {
    "block": "08",
    "rule": "형광·밑줄·점·글로우 옵션 칸은 텍스트 패널만(모달·그리드 기본 false = 바이트 동일)",
    "src": "js/props/prop-text-template.js:117-127",
    "keep": "공용 빌더 기본값 그대로 — 표준 mod-text-style 을 공용에 얹을 때 다른 블럭에 칸 생기지 않게"
   },
   {
    "block": "08",
    "rule": "줄 모드(line-host _hideBlockTypo)가 #txt-font-picker 든 절 통째 숨김",
    "src": "js/props/prop-text-template.js:109",
    "keep": "Typography 절 id/구조 바꿀 때 line-host 숨김 셀렉터 같이"
   }
  ]
 },
 "fill": {
  "rest": [
   "txt-grad-recent-row"
  ],
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요"
  },
  "notes": [
   {
    "block": "01",
    "rule": "눈 = 글자 칠 숨김(css .text-block[data-fill-hidden])",
    "src": "js/props/prop-text-template.js:131",
    "keep": "키 data-fill-hidden 그대로"
   },
   {
    "block": "01",
    "rule": "hex 칸 = «누가 정했나» · 스와치 = 진실(색 규약)",
    "src": "js/props/prop-text.js:199-221",
    "keep": "배선 규약 유지"
   },
   {
    "block": "09",
    "rule": "− 지우기 막힘 removeWhy «투명도 0 으로»",
    "src": "js/props/prop-label-group.js:170",
    "keep": "까닭 유지"
   },
   {
    "block": "09",
    "rule": "저장 = 안 태그 dataset.bg(옛 키)",
    "src": "js/props/prop-label-group.js:170",
    "keep": "키 그대로"
   },
   {
    "block": "09",
    "rule": "앱엔 Selection Colors «태그 글자» 절이 고른 태그일 때 섬(groups.json secs 에 selection 없음)",
    "src": "js/props/prop-label-group.js:176-178",
    "keep": "표 밖 절 — 처리 판정 필요"
   },
   {
    "block": "10",
    "rule": "Icon color 슬롯 = std366 이면 Content 로(아니면 Fill 아래)",
    "src": "js/props/prop-text-template.js:97-99,323,334",
    "keep": "Design Fill 에 되돌리지 말 것"
   },
   {
    "block": "10",
    "rule": "Fill = 글자색 · 지움 막힘",
    "src": "js/props/_typo-section.js:392",
    "keep": "예외 유지"
   },
   {
    "block": "02",
    "rule": "Fill = 글자색(배경 아님) · 지움 막힘",
    "src": "js/props/_typo-section.js:392",
    "keep": "표준 Color 줄 뜻이 «글자색»인 예외 — 라벨/aria «글자색» 지킴"
   },
   {
    "block": "02",
    "rule": "눈 = data-fill-hidden(글자 칠 숨김)",
    "src": "js/props/_fill-section.js:27-28 · js/props/prop-text-template.js:130",
    "keep": "저장 키 data-fill-hidden 지킴"
   },
   {
    "block": "11",
    "rule": "− 막힘: 글자색 없음 = 글자가 안 보임",
    "src": "js/props/_typo-section.js:392",
    "keep": "removeWhy 흐림 유지"
   },
   {
    "block": "11",
    "rule": "눈 = 글자 칠 숨김 키 data-fill-hidden(css .text-block[data-fill-hidden])",
    "src": "js/props/prop-text-template.js:131",
    "keep": "저장 키 그대로"
   },
   {
    "block": "11",
    "rule": "말풍선 배경색(bubble-bg-*) = Component «Bubble»(Fill 아님)",
    "src": "js/props/prop-text-template.js:339",
    "keep": "Fill 표준 색 줄 = 글자색만 · 배경색은 Component 유지"
   },
   {
    "block": "03",
    "rule": "− 막힘: 글자색 없음 = 글자가 안 보임",
    "src": "js/props/_typo-section.js:392",
    "keep": "removeWhy 흐림 유지"
   },
   {
    "block": "03",
    "rule": "눈 = 글자 칠 숨김 키 data-fill-hidden(css .text-block[data-fill-hidden])",
    "src": "js/props/prop-text-template.js:131",
    "keep": "저장 키 그대로"
   },
   {
    "block": "12",
    "rule": "부호 색(qt-markcol · markColor) = Fill 에서 Marks 로(현빈 13540 ⑤)",
    "src": "js/props/prop-quote.js:280",
    "keep": "Fill 로 되돌리지 말 것"
   },
   {
    "block": "12",
    "rule": "fillSectionHTML std:true · sec fold:'open'",
    "src": "js/props/prop-quote.js:253,257"
   },
   {
    "block": "04",
    "rule": "Fill = 글자색(블럭 배경 아님) · − 막힘",
    "src": "js/props/_typo-section.js:388",
    "keep": "removeWhy 유지"
   },
   {
    "block": "04",
    "rule": "std366 → data-std-form(줄 끝 눈·− 숨김) + 머리 토글",
    "src": "js/props/prop-text-template.js:131",
    "keep": "범위 옵트인"
   },
   {
    "block": "04",
    "rule": "그라데이션 최근 줄 배선 = 텍스트 패널만",
    "src": "js/props/prop-text-template.js:130",
    "keep": "Component 로 뺄 때 wireTextEditSection 연결 유지"
   },
   {
    "block": "13",
    "rule": "Fill = 글자색(바탕 아님) · − 막힘 + 까닭",
    "src": "js/props/_typo-section.js:381",
    "keep": "removeWhy 글 지킴"
   },
   {
    "block": "13",
    "rule": "std366 범위에서만 머리 접기 토글(fillHeadToolsHTML)",
    "src": "js/props/prop-text-template.js:334",
    "keep": "옵트인 플래그 compTabInScope 유지"
   },
   {
    "block": "13",
    "rule": "최근 그라데이션 줄(txt-grad-recent-row)은 텍스트 패널만",
    "src": "js/props/_typo-section.js:381:404",
    "keep": "숨은 줄 — 표준 전환 때 Fill 몸 아래 슬롯으로"
   },
   {
    "block": "05",
    "rule": "Fill = 글자색(바탕 아님) · − 막힘 + 까닭",
    "src": "js/props/_typo-section.js:381",
    "keep": "removeWhy 글 지킴"
   },
   {
    "block": "05",
    "rule": "std366 범위에서만 머리 접기 토글(fillHeadToolsHTML)",
    "src": "js/props/prop-text-template.js:334",
    "keep": "옵트인 플래그 compTabInScope 유지"
   },
   {
    "block": "05",
    "rule": "최근 그라데이션 줄(txt-grad-recent-row)은 텍스트 패널만",
    "src": "js/props/_typo-section.js:381:404",
    "keep": "숨은 줄 — 표준 전환 때 Fill 몸 아래 슬롯으로"
   },
   {
    "block": "06",
    "rule": "태그 배경색(label-bg-*·label-bg-none) = Fill 아님 → Kind(Component)",
    "src": "js/props/prop-text-template.js:319",
    "keep": "Design Fill 에 태그 배경 넣지 말 것 · Fill = 글자색"
   },
   {
    "block": "06",
    "rule": "Fill 의 뜻 = 글자 칠(블럭 상자 색 아님)",
    "src": "js/props/prop-text-template.js:131",
    "keep": "표준 Fill 로 바꿀 때 어댑터가 txt-color 로 쓰게"
   },
   {
    "block": "07",
    "rule": "Fill = 글자색(배경 아님) · 줄 모드 _hideBlockTypo 가 색 칸 숨김",
    "src": "props/prop-text-template.js:106-108",
    "keep": "Fill 에 말풍선 손잡이 넣지 말 것"
   },
   {
    "block": "08",
    "rule": "Fill − 막힘(removeWhy)",
    "src": "js/props/_typo-section.js:393",
    "keep": "표준 꼴에서도 글자색 지우기 막음 유지"
   },
   {
    "block": "08",
    "rule": "눈 = data-fill-hidden(217)",
    "src": "js/props/prop-text.js:339",
    "keep": "숨김 키 이름 그대로"
   }
  ]
 },
 "stroke": {
  "notes": [
   {
    "block": "01",
    "rule": "배선 = prop-text-wireup-stroke.js(data-stroke-on/w/color/align · 레거시 «외부 W/2» 해석)",
    "src": "js/props/prop-text-template.js:388 · js/props/prop-text.js:262",
    "keep": "저장 키 그대로"
   },
   {
    "block": "01",
    "rule": "라이너는 Stroke 절 0(Curve·Stroke 덧절이 따로)",
    "src": "js/props/prop-text-template.js:337",
    "keep": "분기 유지"
   },
   {
    "block": "09",
    "rule": "안 태그 style.border 에 퍼뜨림 · 굵기 다르면 Mixed",
    "src": "js/props/prop-label-group.js:179",
    "keep": "저장 그대로"
   },
   {
    "block": "09",
    "rule": "절 늘 펼침 · 머리 fold 꼴(＋ 숨김)",
    "src": "js/props/prop-label-group.js:179",
    "keep": "13540 ⑨"
   },
   {
    "block": "02",
    "rule": "글자 윤곽선 키 한 벌(data-stroke-on/-w/-color/-align) · 배선 prop-text-wireup-stroke.js",
    "src": "js/props/prop-text-template.js:388-392",
    "keep": "표준 절로 바꿔도 키·id(txt-stroke-*) 지킴"
   },
   {
    "block": "02",
    "rule": "라이너 = Stroke 절 없음 · 말풍선 = Inside 막힘(STROKE_NO_INSIDE_WHY)",
    "src": "js/props/prop-text-template.js:337,384-395",
    "keep": "블럭 종류 분기 장부(02 에는 안 걸림)"
   },
   {
    "block": "03",
    "rule": "저장 키 data-stroke-on/-w/-color/-align · 없음 = on 지움(값 남김)",
    "src": "js/props/prop-text-template.js:389",
    "keep": "키 무변"
   },
   {
    "block": "03",
    "rule": "라이너는 Stroke 없음",
    "src": "js/props/prop-text-template.js:337"
   },
   {
    "block": "12",
    "rule": "텍스트 패널 strokeSection 한 벌(p:'qt') · 키 data-stroke-on/w/color/align",
    "src": "js/props/prop-quote.js:258-261",
    "keep": "배선 prop-text-wireup-stroke.js 어댑터 그대로"
   },
   {
    "block": "12",
    "rule": "fold = compTabInScope → 'open' + ＋ 숨김",
    "src": "js/props/prop-quote.js:259",
    "keep": "범위 옵트인"
   },
   {
    "block": "04",
    "rule": "isLiner 이거나 stroke 없음 → 빈 절",
    "src": "js/props/prop-text-template.js:337",
    "keep": "라이너 갈래"
   },
   {
    "block": "04",
    "rule": "fold = compTabInScope(tb) → 'open' · ＋ 숨김(syncStrokeFold)",
    "src": "js/props/prop-text-template.js:396",
    "keep": "범위 옵트인"
   },
   {
    "block": "04",
    "rule": "키 data-stroke-on/w/color/align · 없음 = on 지움(값 남김)",
    "src": "js/props/prop-text-template.js:388",
    "keep": "저장 키 무변"
   },
   {
    "block": "13",
    "rule": "텍스트 Stroke 절은 라이너면 빈 절(!stroke||isLiner) → liner-transform 이 lnr-stroke-section 을 꽂음",
    "src": "js/props/prop-text-template.js:337",
    "keep": "저장 키 strokeColor·strokeWidth(라이너 cfg) — txt-stroke 키와 다름"
   },
   {
    "block": "13",
    "rule": "외곽선 = Component Curve 에서 Design Stroke 로 옮김(현빈 13540 ②) · 색 alpha 없음",
    "src": "js/liner-transform.js:642",
    "keep": "Opacity 칸 = 흐림"
   },
   {
    "block": "05",
    "rule": "팝오버 칸 전부 «곧 지원» 막힘(STROKE_POP_WHY.soon)",
    "src": "js/props/prop-text-template.js:391",
    "keep": "흐림+까닭 유지"
   },
   {
    "block": "05",
    "rule": "Stroke 절 대상 밖 = 말풍선·아이콘텍스트·라이너 · 말풍선 noInside",
    "src": "js/props/prop-text-template.js:337",
    "keep": "블럭 종류 분기 유지"
   },
   {
    "block": "05",
    "rule": "글자 윤곽선 = Stroke 절 안 행(따로 절 없음 §8) · 굵기 0.5~20 step 0.5",
    "src": "js/props/prop-text-template.js:391",
    "keep": "값 한계 유지"
   },
   {
    "block": "06",
    "rule": "Stroke = 글자 윤곽선(상자 테두리 아님) · 키 data-stroke-on/-w/-color/-align",
    "src": "js/props/prop-text-template.js:387-389",
    "keep": "어댑터 prop-text-wireup-stroke.js 그대로 · 없음 = data-stroke-on 지움(값 남김)"
   },
   {
    "block": "07",
    "rule": "liner 는 Stroke 빈 절",
    "src": "props/prop-text-template.js:337",
    "keep": "—"
   },
   {
    "block": "08",
    "rule": "Stroke 절은 stroke 상태가 있을 때만(라이너 = 빈 절)",
    "src": "js/props/prop-text-template.js:337",
    "keep": "라이너 판정 유지"
   },
   {
    "block": "08",
    "rule": "글자 윤곽선 키 data-stroke-on/-w/-color/-align · 굵기 걸음 0.5",
    "src": "js/props/prop-text-template.js:385-389",
    "keep": "표준 mol-slider 로 바꿔도 0.5 걸음·하한 0.5 지킴"
   }
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "01",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "01",
    "rule": "태그·말풍선만 모서리 산 칸(label-radius / bubble-radius) — H1 은 흐림",
    "src": "js/props/prop-text-template.js:330-332",
    "keep": "종류 분기 유지"
   },
   {
    "block": "09",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "09",
    "rule": "고른 태그 없음·변수 묶임 = 모서리 흐림",
    "src": "js/props/prop-label-group.js:159-160",
    "keep": "분기 유지"
   },
   {
    "block": "11",
    "rule": "말풍선 모서리 새 키 = 인라인 --bubble-r(없으면 22)",
    "src": "js/props/prop-text-template.js:249",
    "keep": "키 이름 유지 · 모서리 따로는 새 키 필요"
   },
   {
    "block": "03",
    "rule": "std366 = 반지름 없는 블럭은 Corner radius 칸·모서리 단추 흐림(새 키 0)",
    "src": "js/props/_appearance-section.js:45",
    "keep": "흐림+까닭 그대로"
   },
   {
    "block": "12",
    "rule": "std366 = compTabInScope · fold open",
    "src": "js/props/prop-quote.js:227",
    "keep": "반지름 키 0 = 흐림 그대로"
   },
   {
    "block": "04",
    "rule": "반지름 = 말풍선(bubble-radius-number)·태그(label-radius-number)만 · Body 는 Opacity 만",
    "src": "js/props/prop-text-template.js:330",
    "keep": "std366 흐림 유지"
   },
   {
    "block": "04",
    "rule": "fold = compTabInScope → open",
    "src": "js/props/prop-text-template.js:332",
    "keep": "범위 옵트인"
   },
   {
    "block": "13",
    "rule": "라이너 모서리 반경 없음",
    "src": "js/props/prop-text-template.js:332",
    "keep": "Radius·네 모서리 = 흐림 + 까닭(숨김 아님)"
   },
   {
    "block": "05",
    "rule": "보통 글은 모서리 반경 없음(radius 는 말풍선·태그만)",
    "src": "js/props/prop-text-template.js:332",
    "keep": "Radius·네 모서리 = 흐림 + 까닭(숨김 아님)"
   },
   {
    "block": "06",
    "rule": "06 태그만 Opacity|Corner radius 한 줄(prefix label + op.id txt-opacity)",
    "src": "js/props/prop-text-template.js:330-331",
    "keep": "id txt-opacity·label-radius-number·label-corners 지킴"
   },
   {
    "block": "07",
    "rule": "Bullet 은 radius 없음(말풍선·태그만)",
    "src": "props/prop-text-template.js:332",
    "keep": "흐림 + 까닭"
   },
   {
    "block": "08",
    "rule": "std366 = compTabInScope(tb) 일 때 반지름 칸 흐림",
    "src": "js/props/prop-text-template.js:332",
    "keep": "글 블럭 반지름 받지 않음 — 표준 mod-corners 흐림 상태로"
   }
  ],
  "rest": [
   "lg-shape-unlink",
   "lg-shape-switch",
   "lg-shape-link"
  ]
 },
 "effects": {
  "notes": [
   {
    "block": "01",
    "rule": "종류 제한: _plainText 아니면 only:['shadow']",
    "src": "js/props/prop-text-template.js:135",
    "keep": "블럭 종류별 메뉴 제한 지킴"
   },
   {
    "block": "01",
    "rule": "std 범위 = 처음 열림",
    "src": "js/props/prop-text-template.js:136"
   },
   {
    "block": "09",
    "rule": "효과 없음 = 막힌 ＋ + 까닭",
    "src": "js/props/prop-label-group.js:180"
   },
   {
    "block": "10",
    "rule": "아이콘글 = fxSectionParts only:['shadow']",
    "src": "js/props/prop-text-template.js:62,135",
    "keep": "표준 mod-effects 메뉴에서 그 밖 종류 흐림/숨김 판정"
   },
   {
    "block": "02",
    "rule": "보통 글(_plainText) = 전 종류 · 태그·말풍선·아이콘글 = only:['shadow']",
    "src": "js/props/prop-text-template.js:62,135",
    "keep": "표준 mod-effects 로 바꿔도 블럭별 고를 종류 거름 지킴"
   },
   {
    "block": "11",
    "rule": "종류 = 말풍선·태그·아이콘글은 shadow 하나(only)",
    "src": "js/props/prop-text-template.js:135",
    "keep": "저장 data-shadow-* 그대로"
   },
   {
    "block": "03",
    "rule": "종류 = fxTypesFor(el) supports 로 갈림(글 = 전부 추정)",
    "src": "js/props/prop-text-template.js:135",
    "keep": "저장 data-shadow-* 그대로"
   },
   {
    "block": "12",
    "rule": "앱 base 에 Effects 절 없음 · groups.json 은 있음으로 셈 — 추정: 8910 표준 보기 덧",
    "src": "js/props/prop-quote.js:221-291",
    "keep": "표준 절 넣으면 흐림(그리는 길 quote-block.js 에 fx 없음 · 추정) 또는 새 배선 발주"
   },
   {
    "block": "04",
    "rule": "_plainText 아니면(말풍선·태그·아이콘텍스트) 종류 = shadow 하나만",
    "src": "js/props/prop-text-template.js:135",
    "keep": "only:['shadow'] 유지 · Body 는 전 종류"
   },
   {
    "block": "04",
    "rule": "fold = compTabInScope → open",
    "src": "js/props/prop-text-template.js:136"
   },
   {
    "block": "13",
    "rule": "라이너는 _plainText 판정상 모든 효과 목록이지만 그림 = 추정(캡처엔 단추 2)",
    "src": "js/props/prop-text-template.js:135",
    "keep": "추정 — 효과 종류 실측 필요"
   },
   {
    "block": "05",
    "rule": "보통 글 = 모든 효과 · 말풍선/태그/아이콘텍스트 = 그림자만(only:[shadow])",
    "src": "js/props/prop-text-template.js:135",
    "keep": "블럭 종류 분기 유지"
   },
   {
    "block": "06",
    "rule": "태그·말풍선·아이콘텍스트 = 효과 종류 shadow 하나만(only:[shadow])",
    "src": "js/props/prop-text-template.js:135",
    "keep": "표준 mod-effects 로 바꿔도 종류 목록 제한 유지 · 저장 data-shadow-*"
   },
   {
    "block": "08",
    "rule": "Effects 몸·머리 = effects-registry fxSectionParts 한 벌(＋ → 종류 메뉴 → 카드)",
    "src": "js/effects-registry.js:89",
    "keep": "블럭별 고를 종류(only)·supports 판정은 명부 쪽에 둠 — 표준 mod-effects 로 바꿀 때 명부 그대로 부르기"
   },
   {
    "block": "08",
    "rule": "글 블럭 fx 종류: 보통 글 = 전부 · 말풍선·태그·아이콘글 = 그림자만(only)",
    "src": "js/props/prop-text-template.js:135",
    "keep": "빈 글(보통 글) = 전부"
   }
  ]
 },
 "gif": {
  "notes": [
   {
    "block": "01",
    "rule": "단추 마크업 = 공용 animGifBtnHTML(낱말 «애니메이션 GIF 만들기» · 표준 값 @lbl-create-gif)",
    "src": "js/props/_helpers.js:948-956",
    "keep": "id open-anim-btn 그대로"
   },
   {
    "block": "01",
    "rule": "첫 접힘(fold:'closed')",
    "src": "js/props/prop-text-template.js:298 · 340",
    "keep": "표준 fold 꼴로 · 처음 접힘 유지"
   },
   {
    "block": "01",
    "rule": "눌림 = 킬스위치 ∧ 어드민(_animVisible) · 안 되면 보이되 안 눌림+까닭",
    "src": "js/props/prop-text.js:265-269",
    "keep": "게이트 함수 그대로"
   },
   {
    "block": "01",
    "rule": "덧칠 글이면 단추 0(빈 절)",
    "src": "js/props/prop-text-template.js:298",
    "keep": "분기 유지"
   },
   {
    "block": "09",
    "rule": "단추 마크업 = 공용 animGifBtnHTML(낱말 «애니메이션 GIF 만들기» · 표준 값 @lbl-create-gif)",
    "src": "js/props/_helpers.js:948-956",
    "keep": "id open-anim-btn 그대로"
   },
   {
    "block": "09",
    "rule": "첫 접힘(fold:'closed')",
    "src": "js/props/prop-label-group.js:181",
    "keep": "표준 fold 꼴로 · 처음 접힘 유지"
   },
   {
    "block": "09",
    "rule": "통째 흐림 LG_NA.gif",
    "src": "js/props/prop-label-group.js:29 · 188",
    "keep": "흐림+까닭 유지"
   },
   {
    "block": "10",
    "rule": "GIF 단추 = 어드민 게이트(비어드민 = disabled + 까닭 title «어드민 계정에서만…»)",
    "src": "js/props/prop-text.js:_applyAnimGate · js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 로 바꿔도 게이트·같은 id #open-anim-btn(openAnimModal 배선) 지킬 것"
   },
   {
    "block": "10",
    "rule": "절 id txt-anim-section · 처음 접힘(fold closed)",
    "src": "js/props/prop-text-template.js:340",
    "keep": "절 id 그대로(시험·배선이 찾음)"
   },
   {
    "block": "02",
    "rule": "GIF 단추 = 어드민 게이트(비어드민 = disabled + 까닭 title «어드민 계정에서만…»)",
    "src": "js/props/prop-text.js:_applyAnimGate · js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 로 바꿔도 게이트·같은 id #open-anim-btn(openAnimModal 배선) 지킬 것"
   },
   {
    "block": "02",
    "rule": "절 id txt-anim-section · 처음 접힘(fold closed)",
    "src": "js/props/prop-text-template.js:340",
    "keep": "절 id 그대로(시험·배선이 찾음)"
   },
   {
    "block": "11",
    "rule": "GIF 단추 노출 = animGifVisible(관리자) · 보이되 안 눌림(U6)",
    "src": "js/props/_helpers.js:948",
    "keep": "단추 id #open-anim-btn 한 벌(여러 패널 공유) 유지 · 첫 접힘(fold closed)"
   },
   {
    "block": "03",
    "rule": "GIF 단추 노출 = animGifVisible(관리자) · 보이되 안 눌림(U6)",
    "src": "js/props/_helpers.js:948",
    "keep": "단추 id #open-anim-btn 한 벌(여러 패널 공유) 유지 · 첫 접힘(fold closed)"
   },
   {
    "block": "12",
    "rule": "앱 base 에 GIF 절 없음 · groups.json 은 있음으로 셈 — 추정",
    "src": "js/props/prop-quote.js:221-291",
    "keep": "animGifBtnHTML(_helpers.js:948) 붙이려면 wireAnimGifBtn 배선 같이"
   },
   {
    "block": "04",
    "rule": "단추 눌림 = animGifVisible(킬스위치∧어드민) · 아니면 보이되 막힘 + 까닭",
    "src": "js/props/prop-text.js:262",
    "keep": "feature-flags 안 실리면 막힘"
   },
   {
    "block": "04",
    "rule": "isOverlayTb 또는 !showAnimGif = 빈 절",
    "src": "js/props/prop-text-template.js:298"
   },
   {
    "block": "13",
    "rule": "GIF 단추 = 관리자 문지기(animGifVisible) · 아니면 보이되 막힘",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 에도 막힘+까닭 유지"
   },
   {
    "block": "13",
    "rule": "GIF 절 처음 접힘(fold:closed)",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 end-slot-fold 기본 = 접힘"
   },
   {
    "block": "05",
    "rule": "GIF 단추 = 관리자 문지기(animGifVisible) · 아니면 보이되 막힘",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 에도 막힘+까닭 유지"
   },
   {
    "block": "05",
    "rule": "GIF 절 처음 접힘(fold:closed)",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 end-slot-fold 기본 = 접힘"
   },
   {
    "block": "05",
    "rule": "오버레이 글은 GIF 절 비움(showAnimGif:!isOverlayTb)",
    "src": "js/props/prop-text.js:320",
    "keep": "—"
   },
   {
    "block": "06",
    "rule": "GIF 절 id = txt-anim-section · 처음 접힘",
    "src": "js/props/prop-text-template.js:340",
    "keep": "id 지킴(배선·spec 이 id 로 찾음)"
   },
   {
    "block": "07",
    "rule": "어드민 게이트 showAnimGif · overlay-tb 없음",
    "src": "props/prop-text-template.js:262",
    "keep": "_applyAnimGate 유지"
   },
   {
    "block": "08",
    "rule": "GIF 단추 = 관리자만(animGifVisible) · 아니면 disabled+까닭",
    "src": "js/props/_helpers.js:958-975",
    "keep": "표준 mol-sbtn 에도 게이트·까닭 글 그대로"
   },
   {
    "block": "08",
    "rule": "덧칠 글은 GIF 절 비움",
    "src": "js/props/prop-text-template.js:298",
    "keep": "유지"
   }
  ]
 },
 "template": {
  "notes": [
   {
    "block": "01",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "01",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "01",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "09",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "09",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "09",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "10",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "10",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "02",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "02",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "11",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "03",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "12",
    "rule": "renderPanel 이 blockTemplateSection 자동 덧(.quote-block ∈ SECTION_BLOCK_TYPE_SEL)",
    "src": "js/props/_panel-frame.js:141; js/editor.js:65"
   },
   {
    "block": "04",
    "rule": "SECTION_BLOCK_TYPE_SEL 에 든 블럭만 · 패널이 template 절 내면 안 붙임",
    "src": "js/props/_panel-frame.js:237",
    "keep": "editor.js:59 목록"
   },
   {
    "block": "13",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "05",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "06",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "08",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   }
  ]
 }
};
