/* 묶음 chart 덮개 — 첫 판 = tools/dstd-gen.mjs · 공통 dim 뺌(블럭마다 다름 → bridge/chart.js byBlock.exc) · rest·notes = 기록만 */
export default {
 "position": {
  "rest": [
   "grd-rot-slide"
  ],
  "notes": [
   {
    "block": "29",
    "rule": "회전 없음(rotCan:false · rot 안 넘김)",
    "src": "js/props/prop-grid.js:3354",
    "keep": "Rotation 줄 = 흐림 + «이 블럭은 회전이 없어요»"
   },
   {
    "block": "29",
    "rule": "섹션 밖(미리보기)이면 Position·Size·Padding 통째 빈칸",
    "src": "js/props/prop-grid.js:3329",
    "keep": "—"
   },
   {
    "block": "29",
    "rule": "칸/줄 고름 중(대상 ≠ block)이면 data-scope=block 묶음 숨김(스코프 칩)",
    "src": "js/props/prop-grid.js:4293",
    "keep": "data-scope 표식 유지"
   },
   {
    "block": "37",
    "rule": "회전 없음(rotCan:false · rot 안 넘김)",
    "src": "js/props/prop-grid.js:3354",
    "keep": "Rotation 줄 = 흐림 + «이 블럭은 회전이 없어요»"
   },
   {
    "block": "37",
    "rule": "섹션 밖(미리보기)이면 Position·Size·Padding 통째 빈칸",
    "src": "js/props/prop-grid.js:3329",
    "keep": "—"
   },
   {
    "block": "37",
    "rule": "칸/줄 고름 중(대상 ≠ block)이면 data-scope=block 묶음 숨김(스코프 칩)",
    "src": "js/props/prop-grid.js:4293",
    "keep": "data-scope 표식 유지"
   },
   {
    "block": "55",
    "rule": "Outside a section → position/size/padding all empty",
    "src": "props/prop-grid.js:3330",
    "keep": "preview context"
   },
   {
    "block": "55",
    "rule": "No rotation — grid cannot rotate (rotCan:false)",
    "src": "props/prop-grid.js:3376",
    "keep": "rot dimmed + reason"
   },
   {
    "block": "32",
    "rule": "회전 없는 블럭 = 줄 0(흐림 아님)",
    "src": "js/props/_position-section.js:41",
    "keep": "표준 꼴은 흐림+까닭으로(조커 56 꼴)"
   }
  ]
 },
 "layout": {
  "rest": [
   "grd-width-mode",
   "grd-size-toggle",
   "grd-grid-picker",
   "grd-flatten-cols",
   "tbl-img-h-num-<i>",
   "Flatten row",
   "Nested column v-align",
   "grb-bar-thickness-number",
   "grb-seg-wave-toggle"
  ],
  "notes": [
   {
    "block": "29",
    "rule": "panel:\"grid\" 순서 예외 = Dimensions → Padding → 피커 → Gap(PAD_BEFORE_LAYOUT)",
    "src": "js/props/_section-spec.js:31",
    "keep": "표준 절 줄 차례와 다름 — 지킬지 판정"
   },
   {
    "block": "29",
    "rule": "Cell alignment 세로 3 = hidden(0.9.14.1 Position 자식 줄로)",
    "src": "js/props/prop-grid.js:4340",
    "keep": "숨은 단추 배선 지킴(grd-valign-group)"
   },
   {
    "block": "29",
    "rule": "떠 있으면 Exclude padding 숨김(렌더가 안 검)",
    "src": "js/props/prop-grid.js:3344",
    "keep": "못 거는 자리 = 흐림"
   },
   {
    "block": "37",
    "rule": "panel:\"grid\" 순서 예외 = Dimensions → Padding → 피커 → Gap(PAD_BEFORE_LAYOUT)",
    "src": "js/props/_section-spec.js:31",
    "keep": "표준 절 줄 차례와 다름 — 지킬지 판정"
   },
   {
    "block": "37",
    "rule": "Cell alignment 세로 3 = hidden(0.9.14.1 Position 자식 줄로)",
    "src": "js/props/prop-grid.js:4340",
    "keep": "숨은 단추 배선 지킴(grd-valign-group)"
   },
   {
    "block": "37",
    "rule": "떠 있으면 Exclude padding 숨김(렌더가 안 검)",
    "src": "js/props/prop-grid.js:3344",
    "keep": "못 거는 자리 = 흐림"
   },
   {
    "block": "37",
    "rule": "인포그래픽 = Kind 절 «인포그래픽»(프리셋·아이콘 크기 grd-ifg-*) · 3행이면 열 묶음 접기",
    "src": "js/props/prop-grid.js:4312",
    "keep": "Kind/Component 범위 · Design 아님"
   },
   {
    "block": "30",
    "rule": "표 Layout 절 없음 — 비율·병합·정렬·간격·행 높이 = Component Content 끝",
    "src": "js/props/prop-table.js:511",
    "keep": "Design Layout 로 되돌리지 말 것(C8 A 13108)"
   },
   {
    "block": "55",
    "rule": "Width key: not floating = data-grid-width; floating = style.width; fullBleed = data-fb-w",
    "src": "props/prop-grid.js:3384-3397",
    "keep": "three-way width source"
   },
   {
    "block": "55",
    "rule": "Width max = drawn content width of the container (GRID_WIDTH_MAX)",
    "src": "props/prop-grid.js:3399",
    "keep": "value limit"
   },
   {
    "block": "55",
    "rule": "data-scope block/all/row/col/cell + target A/R/C/K (_cA/_cK) rows in the same section",
    "src": "props/prop-grid.js:4346-4347",
    "keep": "scope wiring _grdApplyTarget"
   },
   {
    "block": "32",
    "rule": "유형별 갈래: bar = _bar.size/layout/padding · line = padx 만",
    "src": "js/props/prop-graph.js:528-534",
    "keep": "표준 줄 수 유형마다 다름 — 못 받는 칸 흐림"
   }
  ]
 },
 "fill": {
  "notes": [
   {
    "block": "29",
    "rule": "대상(block/all/row/col/cell)에 따라 Fill 몸이 갈림 · 블럭 배경은 _blk 일 때만",
    "src": "js/props/prop-grid.js:4293",
    "keep": "스코프 칩 동작 유지 — 표준 Fill 한 줄로 못 덮음"
   },
   {
    "block": "37",
    "rule": "대상(block/all/row/col/cell)에 따라 Fill 몸이 갈림 · 블럭 배경은 _blk 일 때만",
    "src": "js/props/prop-grid.js:4293",
    "keep": "스코프 칩 동작 유지 — 표준 Fill 한 줄로 못 덮음"
   },
   {
    "block": "30",
    "rule": "Fill 뜻 = 글자색(배경 아님)",
    "src": "js/props/prop-table.js:521-524",
    "keep": "표준 Fill 어댑터가 tbl-text 로",
    "note": "라벨 색 줄(판정 2 고쳐 씀)"
   },
   {
    "block": "30",
    "rule": "칼럼 색(colored 표만) = special «Column Colors»",
    "src": "js/props/prop-table.js:533-549",
    "keep": "Component 유지"
   },
   {
    "block": "55",
    "rule": "Block background = outer padding fill (gridBlockBg) with its own keys",
    "src": "props/prop-grid.js:3077",
    "keep": "blockBgOn keys"
   },
   {
    "block": "32",
    "rule": "라벨 색 지우기 = labelColor 없으면 막힘 «Already default»",
    "src": "js/props/prop-graph.js:545",
    "keep": "유지"
   },
   {
    "block": "32",
    "rule": "Fill 몸 = 글 라벨 색(블럭 면 색 아님)",
    "src": "js/props/prop-graph.js:540-545",
    "keep": "표준 Fill(블럭 칠) 뜻과 다름 — 판정 필요"
   },
   {
    "block": "32",
    "rule": "graph: 글 색 = Fill Text(현빈 판정 2 라벨 줄 · 판정 1 보다 앞섬 · 지디 261223)",
    "keep": "grb-label-hex = Fill color-text:0-0 · Selection secondary 흐림 «Text color is in Fill»"
   }
  ],
  "rest": [
   "grb-bar",
   "격자 색",
   "모양 칠",
   "grb-bar2",
   "grb-fillarea-toggle",
   "grb-fill",
   "grb-fillalpha-number"
  ]
 },
 "stroke": {
  "rest": [
   "변 프리셋(칸마다·안쪽·바깥·행·열·끔)",
   "tbl-stroke",
   "Preset row All/Inner/Outer/H/V/None",
   "grid-cell-edges"
  ],
  "notes": [
   {
    "block": "29",
    "rule": "블럭 외곽선·칸 사이 줄 = special «Grid»(Component) 로 이미 옮김(U12)",
    "src": "js/props/prop-grid.js:4356",
    "keep": "Design Stroke 에 다시 넣지 말 것"
   },
   {
    "block": "29",
    "rule": "팝오버 Dash·Gap·Cap·Join·Miter = 막힘 + 까닭",
    "src": "js/props/_stroke-section.js:84",
    "keep": "흐림 유지"
   },
   {
    "block": "37",
    "rule": "블럭 외곽선·칸 사이 줄 = special «Grid»(Component) 로 이미 옮김(U12)",
    "src": "js/props/prop-grid.js:4356",
    "keep": "Design Stroke 에 다시 넣지 말 것"
   },
   {
    "block": "37",
    "rule": "팝오버 Dash·Gap·Cap·Join·Miter = 막힘 + 까닭",
    "src": "js/props/_stroke-section.js:84",
    "keep": "흐림 유지"
   },
   {
    "block": "30",
    "rule": "머리 ＋/− 없음 — 켬/끔 정본 = edge-select",
    "src": "js/props/prop-table.js:548-553",
    "keep": "두 손잡이 금지 · 머리 = 접기만"
   },
   {
    "block": "30",
    "rule": "굵기 하한 1",
    "src": "js/props/prop-table.js:551",
    "keep": "minWidth 1 유지"
   },
   {
    "block": "30",
    "rule": "OWNERSHIP edge+preset = stroke",
    "src": "js/props/_section-spec.js:84",
    "keep": "낱말 y 오판 막음"
   },
   {
    "block": "55",
    "rule": "Head +/− = all cells border on/off; width 0 = no color field",
    "src": "props/prop-grid.js:4352,3546",
    "keep": "on/off semantics"
   }
  ]
 },
 "appearance": {
  "rest": [
   "그림 자르기(고른 칸)",
   "Image clip of hit line"
  ],
  "notes": [
   {
    "block": "29",
    "rule": "대상 «그리드 블럭»이면 칸 반경 못 바꿈(흐림 + 까닭 · stdview col2-prep ⓓ)",
    "src": "js/props/prop-grid.js:4348",
    "keep": "흐림 + 까닭"
   },
   {
    "block": "37",
    "rule": "대상 «그리드 블럭»이면 칸 반경 못 바꿈(흐림 + 까닭 · stdview col2-prep ⓓ)",
    "src": "js/props/prop-grid.js:4348",
    "keep": "흐림 + 까닭"
   },
   {
    "block": "30",
    "rule": "std366=_f6 일 때만 흐린 모서리 칸",
    "src": "js/props/prop-table.js:514",
    "keep": "새 키 0"
   },
   {
    "block": "55",
    "rule": "Appearance passes op only (radius omitted)",
    "src": "props/prop-grid.js:4348",
    "keep": "corners dimmed (APP_RADIUS_DIM_WHY)"
   }
  ]
 },
 "effects": {
  "notes": [
   {
    "block": "29",
    "rule": "효과 대상 = 블럭 배경(켬일 때) 또는 원 그림 줄 — 대상 없으면 막힌 ＋",
    "src": "js/props/prop-grid.js:4354",
    "keep": "막힘+까닭 유지"
   },
   {
    "block": "37",
    "rule": "효과 대상 = 블럭 배경(켬일 때) 또는 원 그림 줄 — 대상 없으면 막힌 ＋",
    "src": "js/props/prop-grid.js:4354",
    "keep": "막힘+까닭 유지"
   },
   {
    "block": "55",
    "rule": "Effects only when the block background is on or an image line is picked",
    "src": "props/prop-grid.js:4354",
    "keep": "fxAddOffHTML reason"
   },
   {
    "block": "32",
    "rule": "빈 절도 머리(막힌 ＋)로 섬(224)",
    "src": "js/props/prop-graph.js:574",
    "keep": "표준 mod-effects 막힘 상태 + 까닭"
   }
  ]
 },
 "gif": {
  "notes": [
   {
    "block": "29",
    "rule": "GIF 단추 = 관리자 문지기(animGifVisible) · 아니면 보이되 막힘",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 에도 막힘+까닭 유지"
   },
   {
    "block": "29",
    "rule": "GIF 절 처음 접힘(fold:closed)",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 end-slot-fold 기본 = 접힘"
   },
   {
    "block": "29",
    "rule": "줄 편집 중(대상 ≠ block)이면 GIF 절 빈칸",
    "src": "js/props/prop-grid.js:4362",
    "keep": "—"
   },
   {
    "block": "37",
    "rule": "GIF 단추 = 관리자 문지기(animGifVisible) · 아니면 보이되 막힘",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 에도 막힘+까닭 유지"
   },
   {
    "block": "37",
    "rule": "GIF 절 처음 접힘(fold:closed)",
    "src": "js/props/_helpers.js:948",
    "keep": "표준 end-slot-fold 기본 = 접힘"
   },
   {
    "block": "37",
    "rule": "줄 편집 중(대상 ≠ block)이면 GIF 절 빈칸",
    "src": "js/props/prop-grid.js:4362",
    "keep": "—"
   },
   {
    "block": "55",
    "rule": "_curAddr && target≠block → empty section",
    "src": "props/prop-grid.js:4362",
    "keep": "condition"
   }
  ]
 },
 "template": {
  "bridge": { "template-name": "blk-tpl-name", "folder": "blk-tpl-folder", "folder-new": "blk-tpl-folder-new", "tags-comma": "blk-tpl-tags", "save": "blk-tpl-save" },
  "bridgeNote": "판정 5 (가) · U403 A5 261227 = bridge/chart.js 공용 TPL(칸 열쇠 · card 꼴) 다섯 블럭에 걸림 · apply.js 는 template 다리 있을 때만 표준 줄 · 머리 끝 접기·folder-new 칸(숨은 입력) = 다른 묶음과 같은 공용 자리",
  "notes": [
   {
    "block": "29",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "37",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "30",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "32",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   }
  ]
 },
 "typography": {
  "notes": [
   {
    "block": "30",
    "rule": "showWeight/StyleGroup/LS/LH/Highlight 다 false · omitHidden",
    "src": "js/props/prop-table.js:517-520",
    "keep": "표준 절로 바꾸면 못 받는 칸 = 흐림+까닭"
   },
   {
    "block": "30",
    "rule": "OWNERSHIP_ID_STEM tbl-size = typography",
    "src": "js/props/_section-spec.js:111",
    "keep": "id 줄기 지킴"
   },
   {
    "block": "30",
    "rule": "헤더 글자 크기·색·글꼴·배경 = special «Header»(Component)",
    "src": "js/props/prop-table.js:527-532",
    "keep": "Design 으로 안 옮김"
   },
   {
    "block": "32",
    "rule": "_typoSize = 크기칸만(showFont/Weight/Style… false)",
    "src": "js/props/prop-graph.js:20-27",
    "keep": "표준 Typography 로 바꾸면 나머지 칸 흐림+까닭"
   },
   {
    "block": "32",
    "rule": "8910 typo-32 = 고유 줄 Component 로",
    "src": "rp-serve/data/mk-stdview-std.html(typo-32)",
    "keep": "라벨 크기 하나만 Design 에 남음"
   }
  ],
  "rest": [
   "grb-pct-size-number"
  ]
 },
 "selection": {
  "notes": [
   {
    "block": "32",
    "rule": "_f6 ? 'special'(title Graph) : 'selection'",
    "src": "js/props/prop-graph.js:538-542",
    "keep": "Design 탭 Selection 절은 지금 비어 있음 — 표준 셋 흐림으로 둘지 판정"
   }
  ]
 }
};
