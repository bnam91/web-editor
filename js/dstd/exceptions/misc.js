/* 처음 = tools/dstd-gen.mjs 초안 · 손 고침(Generator misc 261223) — 묶음 공통 dim 걷음(72 만의 까닭이라 bridge/misc.js byBlock 으로) · rest·notes = 기록만
 * 판정 대기(현빈 답 전 · 추천값으로 지음): ③ Gap = c(rest) · ⑥ 72 조사 밖 절(appearance·position·fill) = skip '*' · ⑦ 75 Dimensions = dim */
export default {
 "layout": {
  "rest": [
   "msp-gap",
   "[B] 가로/세로 균등",
   "[C] 세로 균등",
   "section-gap-number",
   "page-padx-asset"
  ],
  "pending": [
   { "block": "72", "q": "③ Gap", "note": "현빈 261223 확정(추천대로) = c(rest)" },
   { "block": "72", "q": "⑥ 조사 밖 절 appearance·position·fill", "note": "현빈 261223 확정(추천대로) = skip '*'" },
   { "block": "75", "q": "⑩/⑦ Dimensions 칸", "note": "현빈 261223 확정(추천대로) = dim(까닭)" }
  ],
  "notes": [
   {
    "block": "72",
    "rule": "갈래 A = 프레임 freeLayout 안 래퍼 2+ (showFreeLayoutMultiSelPanel)",
    "src": "js/props/prop-multisel.js:266-306",
    "keep": "Mixed = 빈 값 + data-empty=invalid"
   },
   {
    "block": "72",
    "rule": "갈래 B = 떠 있는 블럭 (+흐름 anchors 섞임) · Position X/Y 는 anchors 없을 때만",
    "src": "js/props/prop-multisel.js:449-476",
    "keep": "섞이면 Position 절 없음"
   },
   {
    "block": "72",
    "rule": "갈래 C = 흐름 블럭 · panel:'std' (표준 차례 + 꼬리)",
    "src": "js/props/prop-multisel.js:707-753",
    "keep": "이 패널만 std 꼬리"
   },
   {
    "block": "72",
    "rule": "renderPanel(null) = compTabInScope 거짓 → STD_FOLD_366·탭 줄 안 걸림",
    "src": "js/props/_panel-frame.js:138-140,179",
    "keep": "여럿 고름은 범위 밖 판정 그대로(접기·탭 따로 정해야)"
   },
   {
    "block": "72",
    "rule": "정렬·균등은 하나 고름 표준 절에 없는 여럿 고름 전용 동작",
    "src": "js/props/prop-multisel.js:151-182",
    "keep": "컴포넌트(또는 여럿 고름 전용 절)로"
   },
   {
    "block": "75",
    "rule": "renderPanel(null,{page:true}) — 블럭 없음 · 탭 줄 범위",
    "src": "js/props/prop-page.js:342",
    "keep": "page 분기 유지"
   },
   {
    "block": "75",
    "rule": "panel 'page' — Export 가 Layout Guide 아래",
    "src": "js/props/prop-page.js:417 · js/props/_section-spec.js:42",
    "keep": "예외표 유지"
   }
  ]
 },
 "typography": {
  "rest": [
   "msp-font-size",
   "msp-font-size-apply"
  ],
  "notes": [
   {
    "block": "72",
    "rule": "글 블럭 없으면 절 없음 (빈 절)",
    "src": "js/props/prop-multisel.js:742",
    "keep": "조건부 절"
   },
   {
    "block": "72",
    "rule": "fold:'open' (366 T 72 (가) · '표준과 다름' 그대로)",
    "src": "js/props/prop-multisel.js:750",
    "keep": "탑 판정 유지 · 바꾸기 전 판정 확인"
   },
   {
    "block": "72",
    "rule": "줄 있는 말풍선은 크기 일괄 적용 건너뜀 + 토스트",
    "src": "js/props/prop-multisel.js:703",
    "keep": "배선 그대로"
   },
   {
    "block": "72",
    "rule": "글 정렬 흐림 까닭 '여러 개를 고르면 글 정렬을 한 번에 바꿀 수 없어요'",
    "src": "js/props/prop-multisel.js:22",
    "keep": "흐림 + 까닭"
   }
  ]
 },
 "layoutguide": {
  "rest": [
   "page-grid-col-presets-grid-cols",
   "page-grid-col-page-grid-cols",
   "page-grid-gut",
   "spl-collapse-all-expand-all",
   "spl-collapse-spl-expand-all"
  ],
  "notes": [
   {
    "block": "75",
    "rule": "special «Layout Guide» tab:'design' — Component 아님",
    "src": "js/props/prop-page.js:398",
    "keep": "tab design 지킴(_isCompKey)"
   },
   {
    "block": "75",
    "rule": "data-own=special:Layout Guide(색 칸이 Fill 로 안 읽히게)",
    "src": "js/props/prop-page.js:359,382",
    "keep": "data-own 지킴"
   },
   {
    "block": "75",
    "rule": "여닫이 = 메모리(저장 0)",
    "src": "js/props/prop-page.js:363",
    "keep": "저장 키 만들지 말 것"
   }
  ]
 },
 "export": {
  "notes": [
   {
    "block": "75",
    "rule": "몸 처음 숨김(hidden) · 펼침 토글",
    "src": "js/props/prop-page.js:399,415",
    "keep": "_wireExportFold"
   },
   {
    "block": "75",
    "rule": "형식·폭 선택값 = _saveExportPref 로 복원(selected 안 줌)",
    "src": "js/props/prop-page.js:404",
    "keep": "복원 규약 유지"
   }
  ]
 }
};
