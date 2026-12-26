/* 묶음 공통 덮개 = 비움(블럭마다 다름 → bridge/frame.js byBlock[].exc) · 남긴 것 = 조사 notes 기록만(apply 는 안 읽음) · 첫 생성 = tools/dstd-gen.mjs */
export default {
 "position": {
  "omit": [
   {
    "block": "28,39,48,ngc,42(칸),38,42",
    "cell": "alignment:end",
    "why": "정렬 끝 칸 할 일 없음 — 나/자식 토글·글 정렬 사슬은 앱 정렬 줄(alignment:0-0) 안에 같이 옴",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "38,42",
    "cell": "alignment:0-0 (떠 있지도 흐름 6도 아닐 때만)",
    "why": "정렬 줄이 안 그려지는 판 — 그 판엔 할 일 없음(그려지는 판은 다리 산 칸)",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   }
  ],
  "notes": [
   {
    "block": "42",
    "rule": "회전 없음(rotCan false) · IAL = sld-float-toggle · 자리 요소 posElOf(block)",
    "src": "js/props/prop-slide.js:149",
    "keep": "posEl 판정 지킴"
   },
   {
    "block": "28",
    "rule": "liveXY = 흐름 프레임에서도 X/Y 씀 (프레임만 예외 · 현빈 261121/261124)",
    "src": "js/props/_position-section.js:30; js/props/prop-frame.js:675",
    "keep": "값 = 떠 있으면 offset, 아니면 translate (다른 블럭 흐름 X/Y = left/top 밂 · overlay-float.js:1330)"
   },
   {
    "block": "28",
    "rule": "_flow6 = 떠 있지 않음·인라인 절대 아님·슬라이드 칸 아님일 때만 정렬 6",
    "src": "js/props/prop-frame.js:615",
    "keep": "정렬 6 옵트인 조건 그대로"
   },
   {
    "block": "28",
    "rule": "그리드 칸(_gridCellPanel) = X/Y readonly + 까닭 '칸 자리는 그리드 열·행이 정해요'",
    "src": "js/props/prop-frame.js:629,675",
    "keep": "숨기지 말고 흐림 + 까닭"
   },
   {
    "block": "28",
    "rule": "슬라이드 칸(_cellParts) = Position 절 통째 뺌 (_forCell)",
    "src": "js/props/prop-frame.js:645-646",
    "keep": "슬라이드 칸 갈래 유지"
   },
   {
    "block": "28",
    "rule": "IAL title 에 '그룹/프레임' 분기 글",
    "src": "js/props/prop-frame.js:678",
    "keep": "그룹(⌘G) 프레임 글 다름"
   },
   {
    "block": "39",
    "rule": "X/Y read from data-offset-x/y when floating, else data-translate-x/y",
    "src": "props/prop-frame.js:675",
    "keep": "two storage keys depending on float state"
   },
   {
    "block": "39",
    "rule": "_flow6 = not floating, not overlay, not inline-absolute, not slide cell; otherwise posEl null (no self-align 6)",
    "src": "props/prop-frame.js:614",
    "keep": "self-align only for frames in the flow"
   },
   {
    "block": "47",
    "rule": "xy:false · posEl:null · 머리 도구 없음",
    "src": "props/prop-banner02.js:239",
    "keep": "블럭 X/Y·회전 흐림"
   },
   {
    "block": "48",
    "rule": "프레임 X/Y = 흐름 안에서도 씀(translate) — liveXY 예외",
    "src": "js/props/_position-section.js:28",
    "keep": "표준 mol-xy 에 «흐름 = disabled» 규칙 쓸 때 프레임은 예외 유지"
   },
   {
    "block": "48",
    "rule": "배너 안쪽(isBannerInner) = IAL 없음 · X 는 special Banner",
    "src": "js/props/prop-frame.js:597,716-722",
    "keep": "배너 바깥(48) 은 IAL 있음"
   },
   {
    "block": "68",
    "rule": "줌 = 늘 떠 있음(섹션 직속 absolute) → IAL 없음",
    "src": "js/props/prop-zoom.js:142",
    "keep": "표준 꼴에서 IAL 흐림+까닭"
   },
   {
    "block": "68",
    "rule": "자리 칸 없음(xy:false) — 캔버스 끌기만",
    "src": "js/props/prop-zoom.js:142",
    "keep": "표준 mol-xy 흐림+까닭"
   },
   {
    "block": "68",
    "rule": "회전 숫자칸 동기 = overlay-handles _syncZoomRotUI(전용)",
    "src": "js/props/prop-zoom.js:137-141",
    "keep": "id zm-rot-num 지킴"
   }
  ]
 },
 "layout": {
  "omit": [
   {
    "block": "70,71,74",
    "cell": "gap:0-0 · gap:0-1",
    "why": "섹션은 칸 간격 없음",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "42",
    "cell": "dimensions:0-0",
    "why": "슬라이드 너비 = 섹션 폭 — 카드 폭(Card width)은 rest",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "47",
    "cell": "indiv-pad:0-0 · clip-content:0-0 · gap:0-0 · gap:0-1",
    "why": "배너02 패널에 패딩·자르기·간격 칸 없음",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "47",
    "cell": "exclude-padding:0-0 (_bn2CanFullBleed 거짓일 때만)",
    "why": "패딩 제외를 못 쓰는 판 — 칸 마크업 0 · 쓸 수 있는 판은 다리 산 칸",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   }
  ],
  "rest": [
   "sld-cardw-number",
   "sld-mode",
   "sld-gap-number",
   "sld-dots-kind",
   "sld-scroll-fix",
   "sec-pin-hidden-row",
   "sec-pin-peek-btn",
   "sec-pin-off-btn",
   "그리드 칸 수 피커·간격",
   "mdl-wm",
   "mdl-hm",
   "mdl-gap-number",
   "bn2-tw",
   "bn2-swap"
  ],
  "notes": [
   {
    "block": "42",
    "rule": "세로 효과(slideAxis y) = 점 표시·스크롤 고정 줄 없음 · 카드 폭 라벨 → Card height",
    "src": "js/props/prop-slide.js:135,141",
    "keep": "축 분기 지킴"
   },
   {
    "block": "42",
    "rule": "Padding 절 = 깃발 f6 뒤만(끄면 절 0)",
    "src": "js/props/prop-slide.js:146",
    "keep": "깃발 갈래"
   },
   {
    "block": "70",
    "rule": "panel 'section' = Layout 묶음 안 Alignment(layout)가 Size 위",
    "src": "js/props/_section-spec.js:22",
    "keep": "표준 차례로 바꿀 때 예외 걷을지"
   },
   {
    "block": "70",
    "rule": "Clip 극성: 켬 = data-overflow-visible 아님(끔 = 'true')",
    "src": "js/props/prop-section.js:761",
    "keep": "키 극성 지킴"
   },
   {
    "block": "70",
    "rule": "Height = window.measureSectionHeight 한 함수 · 치면 section-pin setHeight · MAX 5000",
    "src": "js/props/prop-section.js:726-738",
    "keep": "값 출처 한 곳 지킴"
   },
   {
    "block": "70",
    "rule": "패딩 좌우 = inner.style + dataset.paddingX(0 도 명시 저장)",
    "src": "js/props/prop-section.js:833-840",
    "keep": "키 지킴"
   },
   {
    "block": "71",
    "rule": "높이 = window.measureSectionHeight 한 자리 · 수 다시 계산 금지",
    "src": "js/props/prop-section.js:729"
   },
   {
    "block": "71",
    "rule": "Clip 극성 반대: 저장 키 data-overflow-visible",
    "src": "js/props/prop-section.js:761",
    "keep": "극성 지킴"
   },
   {
    "block": "71",
    "rule": "섹션 위 패딩 없음 · 아래 = 옛 Bottom",
    "src": "js/props/prop-section.js:758",
    "keep": "흐림 까닭 유지"
   },
   {
    "block": "71",
    "rule": "Individual 켬/끔 = 보기만(저장 0)",
    "src": "js/props/prop-section.js:757"
   },
   {
    "block": "28",
    "rule": "panel:'frame' = layout(Alignment) 이 size 앞",
    "src": "js/props/_section-spec.js:31; js/props/prop-frame.js:754",
    "keep": "차례 예외표 한 자리"
   },
   {
    "block": "28",
    "rule": "그리드 칸 W/H 흐림 + '칸 크기는 열 너비·행 높이로 정해요' · 값 = offsetWidth/Height",
    "src": "js/props/prop-frame.js:629,682",
    "keep": "흐림 + 까닭"
   },
   {
    "block": "28",
    "rule": "H min = 도형 래퍼면 min(h,20) 아니면 100 · max 1200 · W min/maxWidth 변수",
    "src": "js/props/prop-frame.js:682",
    "keep": "값 한계"
   },
   {
    "block": "28",
    "rule": "숨은 _align6 이 Padding 절 안에 있음 (Position '자식' 줄이 그것을 누름)",
    "src": "js/props/prop-frame.js:686",
    "keep": "id ss-align-* 와 배선 지킴"
   },
   {
    "block": "28",
    "rule": "gap 슬라이더 걷음 · 저장 gap 은 남음",
    "src": "js/props/prop-frame.js:683",
    "keep": "dataset.gap 지우지 말 것"
   },
   {
    "block": "74",
    "rule": "패널 순서 예외 section = Layout(정렬) 이 Size 위",
    "src": "js/props/_section-spec.js:26",
    "keep": "유지"
   },
   {
    "block": "74",
    "rule": "W 읽기 전용(페이지 폭)",
    "src": "js/props/prop-section.js:736",
    "keep": "흐림+까닭"
   },
   {
    "block": "74",
    "rule": "Clip 키 극성 반대(data-overflow-visible)",
    "src": "js/props/prop-section.js:767",
    "keep": "저장 키·극성 유지"
   },
   {
    "block": "74",
    "rule": "H max 5000 = section-pin MAX_H",
    "src": "js/props/prop-section.js:737",
    "keep": "값 한계 유지"
   },
   {
    "block": "38",
    "rule": "W/H 모드 = 옛 세그먼트의 있는 모드만(data-wm/data-hm)",
    "src": "js/props/prop-modal.js:228-233",
    "keep": "모드 select 는 표준 mol-wh 에 없음 → 흡수 판정 필요"
   },
   {
    "block": "38",
    "rule": "비 grid 모달 Layout 몸 = 빈 → 절 안 그림",
    "src": "js/props/prop-modal.js:234-235",
    "keep": "빈 머리 0"
   },
   {
    "block": "39",
    "rule": "Height min 100 (shape frame min(h,20)), max 1200",
    "src": "props/prop-frame.js:682",
    "keep": "value limits"
   },
   {
    "block": "39",
    "rule": "indivNA: frame cannot set the four sides separately",
    "src": "props/prop-frame.js:685",
    "keep": "keep the dimmed state + reason"
   },
   {
    "block": "47",
    "rule": "H 빈칸 = autoHeight(Hug) → 사슬 막힘",
    "src": "props/prop-banner02.js:19,243",
    "keep": "data-empty=auto"
   },
   {
    "block": "47",
    "rule": "Exclude padding 은 _bn2CanFullBleed 일 때만",
    "src": "props/prop-banner02.js:118,252",
    "keep": "아니면 흐림"
   },
   {
    "block": "48",
    "rule": "절 순서 예외 frame — layout 이 size 앞",
    "src": "js/props/_section-spec.js:33",
    "keep": "표준 Layout 한 절 차례 확인"
   }
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "28",
    "rule": "std366 = compTabInScope · fold open",
    "src": "js/props/prop-frame.js:692,694",
    "keep": "범위 옵트인"
   },
   {
    "block": "28",
    "rule": "슬라이드 칸 radius max 80",
    "src": "js/props/prop-frame.js:692",
    "keep": "값 한계"
   },
   {
    "block": "39",
    "rule": "radius max 80 for slide cells, otherwise unlimited",
    "src": "props/prop-frame.js:692",
    "keep": "value limit"
   },
   {
    "block": "47",
    "rule": "radius 상한 60",
    "src": "props/prop-banner02.js:254",
    "keep": "max 60"
   },
   {
    "block": "68",
    "rule": "appearanceSectionHTML std366 안 넘김 → 반지름 흐림 칸조차 없음",
    "src": "js/props/prop-zoom.js:145",
    "keep": "표준 꼴로 바꿀 때 흐림+까닭 칸 덧"
   }
  ]
 },
 "gif": {
  "notes": [
   {
    "block": "42",
    "rule": "GIF 단추 = 어드민 게이트(비어드민 = disabled + 까닭 title «어드민 계정에서만…»)",
    "src": "js/props/prop-text.js:_applyAnimGate · js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 로 바꿔도 게이트·같은 id #open-anim-btn(openAnimModal 배선) 지킬 것"
   },
   {
    "block": "42",
    "rule": "절 id sld-anim-section · 처음 접힘(fold closed)",
    "src": "js/props/prop-slide.js:148",
    "keep": "절 id 그대로(시험·배선이 찾음)"
   },
   {
    "block": "39",
    "rule": "GIF section only when _gm (grid host); buzz gets an empty section",
    "src": "props/prop-frame.js:724",
    "keep": "secs lists gif but the app does not draw it → dim (추정)"
   }
  ]
 },
 "template": {
  "omit": [
   {
    "block": "28,39,48,ng",
    "cell": "tags-comma:0-0",
    "why": "프레임 «컴포넌트로 저장» 폼에 태그 칸 없음(분류 ss-tpl-cat = 폴더 칸)",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "ngc",
    "cell": "template-name:0-0 · folder:0-0 · folder-new:0-0 · tags-comma:0-0 · save:0-0",
    "why": "칸 하나는 템플릿이 안 됨(prop-frame.js _CELL_TPL_WHY) — 다리 skip · 옛 몸 그대로",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   }
  ],
  "notes": [
   {
    "block": "28,39,48,38,42,47,68",
    "rule": "판정 5 (가) 반영 중 · 시험 전 — 다리 표(bridge/frame.js · 칸 열쇠 <줄>:0-0 · U403 A5: 줄 통째면 topOf 가 숨은 폼째 한 줄로 끌어감): 38·42·47·68 = TPL_SEC blk-tpl-* · 28·39·48·ng·ngc = FRAME_TPL ss-tpl-*(분류 ss-tpl-cat = 폴더 칸 · 태그 칸 흐림 · ngc 다섯 칸 흐림) · 70·71·74 = SECTION_SEC.template sec-tpl-*(역할 = 폴더 칸 · 추천 태그 = 태그 칸)",
    "src": "js/dstd/sections.js section-template@main",
    "keep": "바탕 05fb17bbb 로 풀림(apply = byBlock sec.template 있을 때만 표준 틀) · 섹션 70·71·74 = sec-tpl-* 제 폼(따로)"
   },
   {
    "block": "42",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "42",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "70",
    "rule": "섹션 Template = 블럭 공용 폼 아님(sec-tpl-* · 역할·추천 태그)",
    "src": "js/props/prop-section.js:798-822",
    "keep": "표준 «섹션 꼴» 갈래로 지킴 · 블럭 공용 blockTemplateSection 과 섞지 말 것"
   },
   {
    "block": "71",
    "rule": "섹션은 공용 blockTemplateSection 안 탐(제 폼 · sec-* id)",
    "src": "js/props/_panel-frame.js:228",
    "keep": "섹션 꼴 유지 · 배선 _wireSecFold"
   },
   {
    "block": "28",
    "rule": "프레임은 제 Template 절 (blockTemplateSection 안 씀 · 저장 길 = 컴포넌트)",
    "src": "js/props/prop-frame.js:729-752; js/props/_panel-frame.js:235",
    "keep": "저장 경로 다름"
   },
   {
    "block": "28",
    "rule": "그리드 칸 = 토글 막힘 '칸 하나는 템플릿이 되지 않아요'",
    "src": "js/props/prop-frame.js:524,752",
    "keep": "흐림 + 까닭"
   },
   {
    "block": "28",
    "rule": "슬라이드 칸 = 절 뺌",
    "src": "js/props/prop-frame.js:646"
   },
   {
    "block": "74",
    "rule": "섹션은 blockTemplateSection 아닌 제 섹션 템플릿 폼(sec-tpl-*)",
    "src": "js/props/prop-section.js:801",
    "keep": "id 줄기 sec-tpl 유지"
   },
   {
    "block": "38",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "39",
    "rule": "Frame has its own template section 'save as component' (subsection), not blockTemplateSection",
    "src": "props/prop-frame.js:729-752,1411",
    "keep": "keep the save path (subsection) or switch with wireBlockTemplate (_panel-frame.js:250)"
   },
   {
    "block": "48",
    "rule": "프레임은 제 Template 절(컴포넌트로 저장) — 틀 자동 절 안 붙음(frame 은 SECTION_BLOCK_TYPE_SEL 밖)",
    "src": "js/props/prop-frame.js:729-752",
    "keep": "저장 길 다름 — 표준 절로 합칠 때 컴포넌트/블럭 템플릿 둘 중 판정"
   },
   {
    "block": "68",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   }
  ],
  "rest": []
 },
 "fill": {
  "omit": [
   {
    "block": "28,39,48,ng,ngc,38,47,68,70,71,74",
    "cell": "color-text:0-0 · color-text:end · color-bg:0-0 · color-bg:end",
    "why": "판정 2 — 이 묶음 칠 = Color 줄 하나 · 글자색·바탕색 줄 할 일 없음",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "ng,ngc",
    "cell": "cvar:0-0",
    "why": "색 변수 칩(ss-fill-color-chips)은 28·39·48 판(_std28)만 그림 — 그리드·칸엔 할 일 없음",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   },
   {
    "block": "28,39,48,ng,ngc,68",
    "cell": "color:0-0 (칠 없을 때만)",
    "why": "칠이 없으면 색 칸 마크업 0 — Fill 머리 ＋ 가 칠을 더함 · 칠 있으면 다리 산 칸",
    "rule": "지디 261227 흐린 칸 금지 — 문서에서 뺌(대성 only)"
   }
  ],
  "rest": [
   "sec-bg-img-btn",
   "sec-bg-img-input",
   "sec-bg-size",
   "sec-bg-pos-btn",
   "sec-bg-to-scratch",
   "sec-bg-img-remove",
   "sec-fx-select",
   "sec-bg-mesh",
   "sec-bg-note",
   "sec-fxpart-toggle",
   "sec-fxpart-*",
   "ss-bg-img-btn",
   "ss-bg-img-input",
   "ss-bg-size",
   "ss-bg-pos-btn",
   "mdl-bg-img-btn-bg-size",
   "mdl-bg-img-mdl-bg-size",
   "mdl-bg-pos-btn-bg-img-clear",
   "mdl-bg-pos-mdl-bg-img-clear",
   "mdl-ic-*"
  ],
  "notes": [
   {
    "block": "70",
    "rule": "배경 그림 = 색 칠 위 층(칠 목록 위가 위)",
    "src": "js/props/prop-section.js:764",
    "keep": "표준 Fill 겹 차례 지킴"
   },
   {
    "block": "70",
    "rule": "파티클 = 배경색·배경이미지 키 안 씀(prop-section-particles.js)",
    "src": "js/props/prop-section.js:770-774",
    "keep": "분리 지킴"
   },
   {
    "block": "70",
    "rule": "체커 무늬 내보내기 0",
    "src": "js/props/prop-section.js:699-705",
    "keep": "지킴"
   },
   {
    "block": "71",
    "rule": "− 막힘: 섹션 배경 못 지움",
    "src": "js/props/prop-section.js:766"
   },
   {
    "block": "71",
    "rule": "파티클·무늬는 배경색 키를 안 씀",
    "src": "js/props/prop-section.js:774",
    "keep": "배경색 키와 섞지 말 것"
   },
   {
    "block": "71",
    "rule": "그림이 색 위 층",
    "src": "js/props/prop-section.js:764"
   },
   {
    "block": "28",
    "rule": "_std28 = compTabInScope && 슬라이드 칸 아님 → bgopa·이미지 줄은 special 'Background' 로",
    "src": "js/props/prop-frame.js:522,725-728",
    "keep": "c 칸은 Component 절에 · id·배선 그대로"
   },
   {
    "block": "28",
    "rule": "bgImg 있으면 체커 박스 안 그림",
    "src": "js/props/prop-frame.js:700",
    "keep": "분기 유지"
   },
   {
    "block": "28",
    "rule": "슬롯 data-slot-kind = std 면 checker, 아니면 bg-image",
    "src": "js/props/prop-frame.js:698",
    "keep": "css 훅"
   },
   {
    "block": "74",
    "rule": "섹션 배경 − 지우기 막힘",
    "src": "js/props/prop-section.js:774",
    "keep": "까닭 유지"
   },
   {
    "block": "74",
    "rule": "그림이 색 위 층(칠 목록 위 = 위 층)",
    "src": "js/props/prop-section.js:770",
    "keep": "그림 줄 순서 유지"
   },
   {
    "block": "74",
    "rule": "파티클·무늬는 배경색 손 0(sec.style.background* 안 씀)",
    "src": "js/props/prop-section.js:781",
    "keep": "배선 분리 유지"
   },
   {
    "block": "38",
    "rule": "없음 = bg transparent",
    "src": "js/props/prop-modal.js:251,274",
    "keep": "표준 Fill 없음 값 유지"
   },
   {
    "block": "39",
    "rule": "_std28 = compTabInScope && not a slide cell → opacity/image go to Component (Background)",
    "src": "props/prop-frame.js:522,725",
    "keep": "Background special key data-own=special:Background"
   },
   {
    "block": "47",
    "rule": "없음 저장 = bg:'transparent'",
    "src": "props/prop-banner02.js:256",
    "keep": "키 유지"
   },
   {
    "block": "48",
    "rule": "_std28 = compTabInScope && !sldCell 일 때만 표준 꼴",
    "src": "js/props/prop-frame.js:522",
    "keep": "슬라이드 칸 갈래 유지"
   },
   {
    "block": "68",
    "rule": "칠 없음 = 'checker'(옛 기본 · 캔버스 무늬)",
    "src": "js/props/prop-zoom.js:38,185",
    "keep": "표준 빈 상태 값 그대로"
   }
  ]
 },
 "selection": {
  "notes": [
   {
    "block": "70",
    "rule": "줄 0 이면 절째 없음(colorRows.length)",
    "src": "js/props/prop-section.js:779",
    "keep": "표준 절로 바꿀 때 빈 절 꼴 판정"
   },
   {
    "block": "70",
    "rule": "sec-txt 칸 = 소유표 예외(색 칸인데 selection)",
    "src": "js/props/_section-spec.js:OWNERSHIP_ID_STEM sec-txt",
    "keep": "게이트 예외 지킴"
   },
   {
    "block": "71",
    "rule": "쓰인 색 0 = 절 없음",
    "src": "js/props/prop-section.js:779",
    "keep": "빈 절 처리 정하기"
   },
   {
    "block": "74",
    "rule": "colorRows 비면 절째 없음",
    "src": "js/props/prop-section.js:779",
    "keep": "빈 절 = 흐림?(판정)"
   },
   {
    "block": "74",
    "rule": "sec-txt = OWNERSHIP_ID_STEM selection",
    "src": "js/props/_section-spec.js:123",
    "keep": "id 줄기 유지"
   }
  ],
  "rest": [
   "sec-txt-heading"
  ]
 },
 "export": {
  "rest": [],
  "notes": [
   {
    "block": "70",
    "rule": "1280 옵션 = data-thumb='youtube' 섹션만",
    "src": "js/props/prop-section.js:794",
    "keep": "분기 지킴"
   },
   {
    "block": "70",
    "rule": "sec-export 칸 = 소유표 첫 줄 export",
    "src": "js/props/_section-spec.js:OWNERSHIP export",
    "keep": "지킴"
   },
   {
    "block": "71",
    "rule": "1280 옵션·미리보기 = data-thumb youtube 만",
    "src": "js/props/prop-section.js:793",
    "keep": "조건 유지"
   },
   {
    "block": "74",
    "rule": "썸네일 섹션 = 1280px 옵션 덧 + 기본 1280·JPG",
    "src": "js/props/prop-section.js:1350",
    "keep": "기본값 분기 유지"
   },
   {
    "block": "74",
    "rule": "YouTube 미리보기 = animGifVisible 관리자 문지기",
    "src": "js/props/prop-section.js:795",
    "keep": "관리자 문 유지"
   },
   {
    "block": "74",
    "rule": "처음 접힘(현빈 12937)",
    "src": "js/props/prop-section.js:797",
    "keep": "—"
   }
  ]
 },
 "stroke": {
  "rest": [
   "ss-stroke",
   "ss-stroke-sides"
  ],
  "notes": [
   {
    "block": "28",
    "rule": "범위 안이면 fold:'open' + 머리 ＋ 숨김 · 켬/끔 = 굵기 0/>0",
    "src": "js/props/prop-frame.js:712; js/props/_stroke-section.js:59,185",
    "keep": "syncStrokeFold 꼴"
   },
   {
    "block": "28",
    "rule": "테두리 = CSS border(border-box) 라 늘 안쪽",
    "src": "js/props/prop-frame.js:706-707",
    "keep": "Position 흐림 까닭"
   },
   {
    "block": "28",
    "rule": "sides 저장 = CSS border-width 4값 (hasSides/readSides)",
    "src": "js/props/prop-frame.js:711",
    "keep": "저장 키 무변"
   },
   {
    "block": "38",
    "rule": "없음 = borderW 0 명시 · 키 없는 옛 저장본 = 변형 기본",
    "src": "js/props/prop-modal.js:275",
    "keep": "§4c 없음 열 유지"
   },
   {
    "block": "39",
    "rule": "border = CSS border box-sizing → inside only",
    "src": "props/prop-frame.js:707",
    "keep": "position dimmed + reason"
   },
   {
    "block": "39",
    "rule": "sides = CSS border-width 4 values (hasSides/readSides)",
    "src": "props/prop-frame.js:711",
    "keep": "data keys from stroke-look.js"
   },
   {
    "block": "48",
    "rule": "CSS border = 안쪽 · 스타일 옛 id ss-border-style",
    "src": "js/props/prop-frame.js:706-710",
    "keep": "id 그대로"
   },
   {
    "block": "68",
    "rule": "켬/끔 정본 = dataset.bd(옛 라디오) · 범위 밖 = 아래 체크 꼴",
    "src": "js/props/prop-zoom.js:195-209",
    "keep": "std 갈래만 머리 체크"
   },
   {
    "block": "68",
    "rule": "최대 굵기 80(다른 블럭 20)",
    "src": "js/props/prop-zoom.js:196",
    "keep": "표준 슬라이더 상한 블럭별"
   }
  ]
 },
 "effects": {
  "notes": [
   {
    "block": "28",
    "rule": "슬라이드 칸 = 칸 그림자 3단(_cellParts.effects)으로 갈음",
    "src": "js/props/prop-frame.js:646",
    "keep": "칸 갈래"
   },
   {
    "block": "28",
    "rule": "fold open 범위만",
    "src": "js/props/prop-frame.js:714"
   },
   {
    "block": "38",
    "rule": "모달 Effects = 고정 줄 둘(그림자·장식) · fx 명부 안 씀",
    "src": "js/props/prop-modal.js:282-315",
    "keep": "표준 mod-effects 로 바꾸면 그림자 3단 → shadow 카드 변환 판정 필요 · 장식은 Component"
   },
   {
    "block": "48",
    "rule": "Effects 몸·머리 = effects-registry fxSectionParts 한 벌(＋ → 종류 메뉴 → 카드)",
    "src": "js/effects-registry.js:89",
    "keep": "블럭별 고를 종류(only)·supports 판정은 명부 쪽에 둠 — 표준 mod-effects 로 바꿀 때 명부 그대로 부르기"
   },
   {
    "block": "68",
    "rule": "줌 효과는 공용 명부 밖 — 제 줄 둘(effectRowHTML)",
    "src": "js/props/prop-zoom.js:211",
    "keep": "표준 mod-effects 로 바꾸면 Component 로 빼거나 명부 등록"
   }
  ],
  "rest": [
   "mdl-deco-tail-group",
   "mdl-deco-tape-group",
   "zm-shadow-on",
   "zm-spread",
   "zm-shc",
   "zm-maxop",
   "zm-curve"
  ]
 },
 "typography": {
  "notes": [
   {
    "block": "38",
    "rule": "Typography 머리 끝 더미(lorem)·번호(style-code) 뺌 — 글 더미·번호 할 일 없음 (U403-D3-TYPOHEAD 261227)",
    "src": "js/props/prop-modal.js",
    "keep": "단추 0(흐린 단추도 안 둠) · 문서 머리에서 뺌 = 대성 only"
   },
   {
    "block": "47",
    "rule": "Typography 머리 끝 더미(lorem)·번호(style-code) 뺌 — 글 더미·번호 할 일 없음 (U403-D3-TYPOHEAD 261227)",
    "src": "js/props/prop-banner02.js",
    "keep": "단추 0(흐린 단추도 안 둠) · 문서 머리에서 뺌 = 대성 only"
   },
   {
    "block": "38",
    "rule": "글자색이 Typography 안(Fill = 배경·아이콘색)",
    "src": "js/props/prop-modal.js:243,249",
    "keep": "data-own=typography 지킴 · 표준에서 갈 자리 판정 필요(Fill 은 이미 배경)"
   },
   {
    "block": "38",
    "rule": "형광펜 켬 판정 = 슬롯 HTML span.tb-hl",
    "src": "js/props/prop-modal.js:162",
    "keep": "_mdlHlOn"
   },
   {
    "block": "47",
    "rule": "렌더러가 fontFamily/fontWeight/size/letterSpacing 넷만 읽음",
    "src": "props/prop-banner02.js:224-225",
    "keep": "나머지 흐림"
   },
   {
    "block": "47",
    "rule": "줄 chip scope(activeIdx) 로 한 줄만 그림",
    "src": "props/prop-banner02.js:226",
    "keep": "부위마다 한 벌 — 표준 한 벌과 다름"
   },
   {
    "block": "47",
    "rule": "stdview: 줄 다 옮기면 Typography 절째 숨김",
    "src": "rp-serve/data/mk-stdview-std.html(typography 47)",
    "keep": "추정 — 판정 확인"
   },
   {
    "block": "68",
    "rule": "글자 꺼짐 = 칸 흐림(offOpen/dim) — 숨김 아님",
    "src": "js/props/prop-zoom.js:167",
    "keep": "표준 꼴도 흐림+까닭"
   }
  ],
  "rest": [
   "줄 라벨(종류 #n)",
   "zm-tx-on"
  ]
 }
};
