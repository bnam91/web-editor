/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "position": {
  "notes": [
   {
    "block": "82",
    "rule": "Same as frame 39 (offset vs translate keys)",
    "src": "props/prop-frame.js:675",
    "keep": "same"
   },
   {
    "block": "56",
    "rule": "조커 X/Y 키 offsetX/Y · 흐름 = translate · 떠 있음 = left/top",
    "src": "js/props/prop-joker.js:8-14,37-57",
    "keep": "표준 mol-xy 예외(프레임과 같은 liveXY)"
   },
   {
    "block": "56",
    "rule": "Layout 접기 없는 유일 블럭",
    "src": "js/props/_panel-frame.js:133",
    "keep": "LAYOUT_FOLD_SKIP 유지"
   },
   {
    "block": "83",
    "rule": "프레임 X/Y = 흐름 안에서도 씀(translate) — liveXY 예외",
    "src": "js/props/_position-section.js:28",
    "keep": "표준 mol-xy 에 «흐름 = disabled» 규칙 쓸 때 프레임은 예외 유지"
   },
   {
    "block": "83",
    "rule": "칸 = 못 받는 Position 칸 숨김 대신 흐림+까닭(_CELL_WHY)",
    "src": "js/props/prop-frame.js:642",
    "keep": "같은 id · 값 손 0"
   },
   {
    "block": "82,56,83",
    "rule": "alignment:end 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0(지디 261227) · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "83",
    "rule": "rotation:0-1 안 그림 — rot.why «칸은 돌릴 수 없어요»",
    "keep": "흐림 0(지디 261227) · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "83",
    "rule": "rotation:0-2 안 그림 — rot.why «칸은 돌릴 수 없어요»",
    "keep": "흐림 0(지디 261227) · 이 블럭에서 일하면 다리로"
   }
  ]
 },
 "layout": {
  "rest": [
   "ss-grid-cols",
   "ss-grid-rows",
   "ss-grid-picker",
   "ss-grid-colgap",
   "ss-grid-rowgap",
   "Column ratio",
   "row-gap-number",
   "row-child-h-number"
  ],
  "notes": [
   {
    "block": "82",
    "rule": "Grid host has no Free/Stack choice (kind empty)",
    "src": "props/prop-frame.js:663",
    "keep": "breaks cells → keep it absent"
   },
   {
    "block": "82",
    "rule": "Picker/gap placed under Padding (13108 G1 L4) — conflicts with the std Layout rows",
    "src": "props/prop-frame.js:446,689",
    "keep": "keep the earlier ruling (Layout) vs Component — ruling needed"
   },
   {
    "block": "82",
    "rule": "_band (row/column band selected) → band panel instead of the picker",
    "src": "props/prop-frame.js:432-453",
    "keep": "band state branch"
   },
   {
    "block": "x:showRowProperties",
    "rule": "grid 꼴 = 열 수를 gridTemplateColumns 로 셈(col 요소 수 아님)",
    "src": "props/prop-row.js:200",
    "keep": "저장 꼴 둘(flex/grid)"
   },
   {
    "block": "x:showRowProperties",
    "rule": "Height 최소 = minRowHeight",
    "src": "props/prop-row.js:103",
    "keep": "값 한계"
   },
   {
    "block": "83",
    "rule": "절 순서 예외 frame — layout 이 size 앞",
    "src": "js/props/_section-spec.js:33",
    "keep": "표준 Layout 한 절 차례 확인"
   },
   {
    "block": "83",
    "rule": "칸 Clip = 키 있을 때만 켬(기본 안 자름)",
    "src": "js/props/prop-frame.js:688",
    "keep": "#110 판정 유지"
   },
   {
    "block": "x:showTableCellProperties",
    "rule": "칸 크기·자리 = 표가 정함 — 표준 Layout 칸 전부 흐림 대상",
    "src": "js/props/prop-table-cell.js:64",
    "keep": "흐림 까닭 글 새로 필요"
   },
   {
    "block": "83",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0(지디 261227) · 이 블럭에서 일하면 다리로"
   }
  ]
 },
 "fill": {
  "notes": [
   {
    "block": "83",
    "rule": "_std28 = compTabInScope && !sldCell 일 때만 표준 꼴",
    "src": "js/props/prop-frame.js:522",
    "keep": "슬라이드 칸 갈래 유지"
   },
   {
    "block": "x:showTableCellProperties",
    "rule": "Fill 몸 = 글자색 + 칸 배경 두 뜻",
    "src": "js/props/prop-table-cell.js:69-72",
    "keep": "표준 Fill = 칸 배경? 글자색? 판정 필요"
   }
  ]
 },
 "stroke": {
  "rest": [
   "ss-stroke-sides"
  ],
  "notes": [
   {
    "block": "83",
    "rule": "CSS border = 안쪽 · 스타일 옛 id ss-border-style",
    "src": "js/props/prop-frame.js:706-710",
    "keep": "id 그대로"
   },
   {
    "block": "x:showTableCellProperties",
    "rule": "칸 선 = 굵기만(색·위치 없음)",
    "src": "js/props/prop-table-cell.js:73-74",
    "keep": "나머지 표준 칸 흐림+까닭"
   }
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "x:showRowProperties",
    "rule": "자식 있을 때만 머리 눈(row-child)",
    "src": "props/prop-row.js:106",
    "keep": "조건부 headTools"
   }
  ]
 },
 "effects": {
  "notes": [
   {
    "block": "83",
    "rule": "Effects 몸·머리 = effects-registry fxSectionParts 한 벌(＋ → 종류 메뉴 → 카드)",
    "src": "js/effects-registry.js:89",
    "keep": "블럭별 고를 종류(only)·supports 판정은 명부 쪽에 둠 — 표준 mod-effects 로 바꿀 때 명부 그대로 부르기"
   }
  ]
 },
 "gif": {
  "notes": [
   {
    "block": "82",
    "rule": "GIF only for the grid host (_gm)",
    "src": "props/prop-frame.js:724",
    "keep": "branch condition"
   }
  ]
 },
 "template": {
  "notes": [
   {
    "block": "82",
    "rule": "Grid cell: expand button disabled + _CELL_TPL_WHY (host is enabled)",
    "src": "props/prop-frame.js:752",
    "keep": "cell dim rule"
   },
   {
    "block": "56",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   },
   {
    "block": "83",
    "rule": "프레임은 제 Template 절(컴포넌트로 저장) — 틀 자동 절 안 붙음(frame 은 SECTION_BLOCK_TYPE_SEL 밖)",
    "src": "js/props/prop-frame.js:729-752",
    "keep": "저장 길 다름 — 표준 절로 합칠 때 컴포넌트/블럭 템플릿 둘 중 판정"
   },
   {
    "block": "83",
    "rule": "칸 = 절 보이되 펼침 막힘",
    "src": "js/props/prop-frame.js:752",
    "keep": "_CELL_TPL_WHY"
   }
  ],
  "rest": [
   "ss-tpl-cat"
  ]
 },
 "typography": {
  "notes": [
   {
    "block": "x:showTableCellProperties",
    "rule": "여러 칸 고름 = Mixed(빈 값 · weight 'Mixed' option 덧)",
    "src": "js/props/prop-table-cell.js:51,85",
    "keep": "표준 칸 Mixed 꼴 지킴"
   },
   {
    "block": "x:showTableCellProperties",
    "rule": "head:end-0 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0(지디 261227) · 이 블럭에서 일하면 다리로"
   },
   {
    "block": "x:showTableCellProperties",
    "rule": "head:end-1 안 그림 — 이 블럭은 이 칸을 받지 않아요",
    "keep": "흐림 0(지디 261227) · 이 블럭에서 일하면 다리로"
   }
  ]
 }
};
