/* 묶음 sticker 공통 예외 — 블럭마다 다른 skip·dim 은 bridge/sticker.js byBlock[].exc 로 옮김(계약 v2 · 261223) · 여기 = 기록(notes)만 · apply 는 notes 안 읽음 */
export default {
 "fill": {
  "notes": [
   {
    "block": "63",
    "rule": "− 지우기 막힘 «형광펜이 안 보이게 되는 길»",
    "src": "js/props/prop-sticker.js:326"
   },
   {
    "block": "63",
    "rule": "굵기·스타일·진폭·주기 = Special «Highlight»(Component)",
    "src": "js/props/prop-sticker.js:301-325 · 426"
   },
   {
    "block": "63",
    "rule": "앱엔 std 덧 Position(X/Y 흐림 «두 끝점이 정해요»)·Size(W/H 흐림) 절도 섬 — groups secs 에 없음",
    "src": "js/props/prop-sticker.js:449-458",
    "keep": "표 밖 절 — 처리 판정 필요"
   },
   {
    "block": "64",
    "rule": "std 안 넘김 → data-std-form 0 · 머리 도구 0(OPTS.fill 은 글 스티커만)",
    "src": "js/props/prop-sticker.js:299,475",
    "keep": "표준 절로 바꿀 때 머리 접기·VAR 줄(흐림) 채울 것"
   },
   {
    "block": "59",
    "rule": "− 막힘: 모양 스티커는 바탕이 곧 모양",
    "src": "js/props/prop-sticker.js:342"
   },
   {
    "block": "65",
    "rule": "− 막힘: 화살표 색 못 지움(투명도 0 으로)",
    "src": "js/props/prop-sticker-arrow.js:77"
   },
   {
    "block": "65",
    "rule": "선 색 = Fill(Stroke 색 칸 없음)",
    "src": "js/props/prop-sticker-arrow.js:79"
   },
   {
    "block": "73",
    "rule": "countShape none = 이름 «Number color» + Text color 줄 숨김",
    "src": "js/props/prop-sticker.js:341",
    "keep": "U403 A5 · 지디 판 ② — 카운트 «없음» = Fill 색 줄 통째 #stk-colors-section(앱 이름표 «Number color» 보임 · labels.json 에 키 없음) · 모양 있음 = color:0-0(.ui-fill 만) + 이름표 «Shape fill» drop"
   },
   {
    "block": "60",
    "rule": "없음 = bgColor 'transparent'(알파 0 = transparent) · 기본 transparent",
    "src": "js/props/prop-sticker.js:162",
    "keep": "옛 값 그대로"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "labelBg 'transparent' = − 의 값 = 칠 줄 0 + 머리 ＋ (치수선 기본)",
    "src": "js/props/prop-annotation.js:468",
    "keep": "빈 값 뜻 지킴"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "std 표 안 넘김 (data-std-form 없음)",
    "src": "js/props/prop-annotation.js:463",
    "keep": "추정: 표준 꼴 css 안 걸림"
   },
   {
    "block": "61",
    "rule": "currentColor 아이콘만 색 먹음(까닭 title)",
    "src": "js/props/prop-sticker.js:273",
    "keep": "까닭 유지"
   },
   {
    "block": "61",
    "rule": "눈 = «곧 지원» 막힘",
    "src": "js/props/_fill-section.js:55",
    "keep": "흐림"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "현빈 261223 확정(추천대로) ② — 글자색(annot-label-color)은 Fill 색 줄 통째(annot-fill-box) 안에 같이 감",
    "src": "js/props/prop-annotation.js:463"
   },
   {
    "block": "63·64·61",
    "rule": "Fill color-text·color-bg 줄 없음 — 글자 없음 · 칠 = Color 줄 하나(형광펜·아이콘 색)",
    "src": "js/props/prop-sticker.js:273,299,326",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   },
   {
    "block": "65",
    "rule": "Fill color-text·color-bg 줄 없음 — 글자 없음 · 화살표 색 = Color 줄 하나",
    "src": "js/props/prop-sticker-arrow.js:78",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   },
   {
    "block": "59",
    "rule": "Fill color-bg 줄 없음 — 바탕 = 모양 칠 = Color 줄(Shape fill) 그 칸 · color-text:0-0 = 산 칸 stk-txt(Text color) · color-text:end 없음 — 글자색엔 눈(숨김) 없음",
    "src": "js/props/prop-sticker.js:334-342 · js/blocks/sticker-block.js:508",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   },
   {
    "block": "60",
    "rule": "Fill color-bg 줄 없음 — 배경 = Color 줄(stk-text-colors-section) 그 칸 · color-text:0-0 = 산 칸 stk-t-color · color-text:end 없음 — 글자색엔 눈 없음",
    "src": "js/props/prop-sticker.js:362-374",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   },
   {
    "block": "73",
    "rule": "모양 있음 = 59 와 같음(color-bg 줄 · color-text:end 걷음 · 글자색 = stk-txt) · 카운트 «없음» = color-text 줄도 걷음 — 숫자색이 곧 bgColor, textColor 안 그림",
    "src": "js/blocks/sticker-block.js:506-508 · js/props/prop-sticker.js:334",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "Fill color-text·color-bg 줄 없음 — 글자색·라벨 바탕 = Color 줄 통째(annot-fill-box) 안(현빈 261223 ②)",
    "src": "js/props/prop-annotation.js:463-468",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   },
   {
    "block": "59·60·61·63·64·65·73·x:showAnnotationProperties",
    "rule": "Fill cvar 줄 없음 — 이 묶음 패널엔 색 변수 칩 칸이 없음(흐림 → 걷음)",
    "src": "js/props/prop-sticker.js · prop-annotation.js (‑color-chips 0)",
    "keep": "U403 A5 · 지디 판(흐린 칸 0) — 다리에서 걷음(skip) · 대성: 문서에서 이 칸 지움"
   }
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "63",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "63",
    "rule": "sticker 는 appearanceSectionHTML 에 std366 안 넘김 → 표준 한 줄 꼴 아님",
    "src": "js/props/prop-sticker.js:444",
    "keep": "표준화 때 흐림 칸 덧"
   },
   {
    "block": "64",
    "rule": "std366 를 안 넘김 → 반지름 흐림 칸조차 안 그림(Opacity 한 칸뿐)",
    "src": "js/props/prop-sticker.js:444",
    "keep": "표준 절로 바꿀 때 Corner radius·모서리 단추를 흐림+까닭으로 채울 것"
   },
   {
    "block": "64",
    "rule": "스티커 Appearance = Opacity 만 · 반지름은 extra.appearanceRadius(마킹 사각)만",
    "src": "js/props/prop-sticker.js:444",
    "keep": "형광엔 반지름 없음 → 흐림 칸으로"
   },
   {
    "block": "59",
    "rule": "std366 안 넘김 → 반지름 칸 자체 없음(흐림 아님)",
    "src": "js/props/prop-sticker.js:444",
    "keep": "표준 바꿀 때 흐림 칸으로"
   },
   {
    "block": "73",
    "rule": "반지름 = 사각만 · 단위 = 한 변 %(px 아님)",
    "src": "js/props/prop-sticker-count.js:194",
    "keep": "단위 차이 유지"
   },
   {
    "block": "60",
    "rule": "std366 안 넘김(범위 블럭인데 옛 두 줄 꼴)",
    "src": "js/props/prop-sticker.js:412",
    "keep": "추정: 표준 한 줄로 바꿀 때 std366:true 필요"
   },
   {
    "block": "60",
    "rule": "저장 키 cornerRadius(다른 블럭 radius)",
    "src": "js/props/prop-sticker.js:412",
    "keep": "키 무변"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "radius = annotKind==='dim' 일 때만",
    "src": "js/props/prop-annotation.js:455",
    "keep": "그 밖은 흐림 + 까닭 (std366)"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "저장 키 labelRadius (radius 아님)",
    "src": "js/props/prop-annotation.js:455",
    "keep": "키 무변"
   },
   {
    "block": "61",
    "rule": "스티커 아이콘 모서리 없음",
    "src": "js/props/prop-sticker.js:485",
    "keep": "Radius·네 모서리 = 흐림 + 까닭(숨김 아님)"
   },
   {
    "block": "62",
    "rule": "std366 안 넘김 → 흐린 모서리 칸도 없음",
    "src": "js/props/prop-sticker.js:444",
    "keep": "표준 바꿀 때 Corner radius 흐림+까닭 새로"
   }
  ]
 },
 "template": {
  "notes": [
   {
    "block": "63",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "63",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "63",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "64",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "64",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "59",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "65",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "73",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "60",
    "rule": ".sticker-block 이 SECTION_BLOCK_TYPE_SEL 에 듦",
    "src": "js/editor.js:65"
   },
   {
    "block": "61",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "62",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "62",
    "rule": "추정: 앱은 std(f5) 범위라 Layout 절(stk-na 흐린 W/H · «크기는 캔버스에서»)도 그림 — groups.json secs 에 layout 없음",
    "src": "js/props/prop-sticker.js:455-458",
    "keep": "8910 대조 필요"
   },
   {
    "block": "*",
    "rule": "판정 ⑤ (가) 반영 중 · 시험 전 — 다리 표: template-name → blk-tpl-name · folder → blk-tpl-folder · folder-new → blk-tpl-folder-new(폴더 고르기 줄 통째 · 둘을 담는 노드 id 없음) · tags-comma → blk-tpl-tags · save → blk-tpl-save · 지금 apply.js SKIP_SECS 가 template 통째 옛 몸이라 다리 안 걸림",
    "src": "js/props/_panel-frame.js:243-244 · js/dstd/apply.js:67",
    "keep": "바탕 필요: SKIP_SECS 에서 template 뺌 + #blk-tpl-form 안 새 폴더 감싸개 id"
   }
  ]
 },
 "position": {
  "notes": [
   {
    "block": "59",
    "rule": "스티커 자리는 캔버스 끌기만 · 패널 쓰기 길 없음 → liveXY disabled",
    "src": "js/props/prop-sticker.js:449",
    "keep": "새 배선 전까지 흐림+까닭"
   },
   {
    "block": "73",
    "rule": "스티커 자리는 캔버스 끌기만 · 패널 쓰기 길 없음 → liveXY disabled",
    "src": "js/props/prop-sticker.js:449",
    "keep": "새 배선 전까지 흐림+까닭"
   },
   {
    "block": "60",
    "rule": "std(compTabInScope · f5 .sticker-block) 일 때만 X/Y 흐림 줄 덧 · 키 dataset.x/y 쓰기 길 없음",
    "src": "js/props/prop-sticker.js:450",
    "keep": "새 저장 키 0 · 흐림 까닭 유지"
   },
   {
    "block": "60",
    "rule": "머리 = positionHeadToolsHTML(ial 없음 → 빈 머리)",
    "src": "js/props/prop-sticker.js:466"
   },
   {
    "block": "60",
    "rule": "#stk-text-rot-section 감싸개 id",
    "src": "js/props/prop-sticker.js:414",
    "keep": "id 유지"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "flowAlign6 = compTabInScope 옵트인",
    "src": "js/props/prop-annotation.js:408",
    "keep": "범위 옵트인"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "라벨 dx/dy (labelDx/Dy) 는 뜻이 달라 special 'Label Offset' 으로",
    "src": "js/props/prop-annotation.js:406-407,497-501",
    "keep": "Position 에 섞지 말 것 · 키·id 무변"
   },
   {
    "block": "61",
    "rule": "스티커 아이콘 = xy:false · posEl:null → 정렬·X/Y 줄 없음 · IAL 없음(옛도 없음)",
    "src": "js/props/prop-sticker.js:270",
    "keep": "표준 정렬·X·Y = 흐림 + 까닭 필요(까닭 글 새로)"
   },
   {
    "block": "61",
    "rule": "머리 = 슬라이드만(positionHeadToolsHTML · ialId 없음)",
    "src": "js/props/prop-sticker.js:466",
    "keep": "—"
   },
   {
    "block": "61",
    "rule": "Size(stk-icon-size-num 16~600)는 size 절 — groups 목록에 layout 없음",
    "src": "js/props/prop-sticker.js:271",
    "keep": "참고"
   },
   {
    "block": "62",
    "rule": "코인 X/Y = 섹션 밖 10% 남김 범위",
    "src": "js/props/prop-sticker-coin.js:66-71",
    "keep": "lim(minX…) 속성 지킴"
   },
   {
    "block": "62",
    "rule": "std 범위면 스티커 X/Y 흐림 줄을 코인만 안 씀(!isCoin)",
    "src": "js/props/prop-sticker.js:453",
    "keep": "코인 = 산 X/Y 유지"
   },
   {
    "block": "66",
    "rule": "X/Y 흐림 까닭 «스티커 자리는 캔버스에서 끌어 옮겨요»",
    "src": "props/prop-sticker.js:451",
    "keep": "흐림+까닭"
   },
   {
    "block": "66",
    "rule": "std = compTabInScope(block) 일 때만 흐림 덧 · 밖 = 옛 바이트",
    "src": "props/prop-sticker.js:154",
    "keep": "옵트인 조건"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "현빈 261223 확정(추천대로) ⑩ dim — 주석 회전 줄 = 흐림(까닭: 두 끝점이 방향)",
    "src": "js/props/prop-annotation.js:401"
   }
  ]
 },
 "typography": {
  "notes": [
   {
    "block": "59",
    "rule": "줄간격 끔 — 스티커 렌더에 키 없음 · 폰트·자간 = 글 스티커만",
    "src": "js/props/prop-sticker.js:205",
    "keep": "흐림+까닭"
   },
   {
    "block": "73",
    "rule": "라벨 값 = labelLook(그리기와 한 자리) · 폴백 다시 적지 말 것",
    "src": "js/props/prop-sticker-count.js:121"
   },
   {
    "block": "60",
    "rule": "omitHidden:true — 안 쓰는 칸 마크업 0(흐림 아님)",
    "src": "js/props/prop-sticker.js:213",
    "keep": "표준 바꿀 때 흐림으로"
   },
   {
    "block": "60",
    "rule": "키 = dataset.fontFamily/fontWeight/fontSize/letterSpacing(sticker 자체 키)",
    "src": "js/props/prop-sticker.js:536",
    "keep": "저장 키 무변"
   },
   {
    "block": "60",
    "rule": "#stk-text-sticker-section 감싸개",
    "src": "js/props/prop-sticker.js:347",
    "keep": "id 유지"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "labelMode==='text' 일 때만 절 · showFont/Weight/Style/LS/LH/Highlight 다 false · omitHidden",
    "src": "js/props/prop-annotation.js:456-460",
    "keep": "못 받는 칸 = 흐림으로 (지금은 안 그림)"
   }
  ]
 },
 "stroke": {
  "notes": [
   {
    "block": "59",
    "rule": "인증마크 테두리 = 원·톱니만(isMark) · 사각 = Stroke 절 0 — U403 A5 · 지디 판(꺼진 단추 0): 옛 머리 ＋ stk-sq-stroke-add 걷음(배선 0 · 그리기 0 = 사각 테두리는 어느 판에서도 안 그려짐 · sticker-block.js _markLayers = 원·톱니만) · 대성: 문서에서 그 단추 지움",
    "src": "js/props/prop-sticker.js:441,464 · js/blocks/sticker-block.js:532",
    "keep": "갈래 유지"
   },
   {
    "block": "65",
    "rule": "headToggle false — 선이 곧 몸",
    "src": "js/props/prop-sticker-arrow.js:121"
   },
   {
    "block": "65",
    "rule": "두께 바뀌면 _syncLineStickerPos 머리 높이 보정",
    "src": "js/props/prop-sticker-arrow.js:122",
    "keep": "배선 유지"
   },
   {
    "block": "60",
    "rule": "없음 = strokeWidth 0(렌더 sticker-block.js:283 >0 일 때만) · 렌더 = 바깥 고정(text-stroke ×2)",
    "src": "js/props/prop-sticker.js:376",
    "keep": "canAlign false 유지 · 키 무변"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "minWidth 0.5 (0 아님) · 선은 못 끔",
    "src": "js/props/prop-annotation.js:472",
    "keep": "값 한계"
   },
   {
    "block": "x:showAnnotationProperties",
    "rule": "끝 모양은 special 'Endpoints'",
    "src": "js/props/prop-annotation.js:473,480-492",
    "keep": "Stroke 로 흡수 말 것"
   }
  ]
 },
 "effects": {
  "notes": [
   {
    "block": "60",
    "rule": "그림자 = effectRowHTML 껍데기 · fx 명부(fxSectionParts) 아님 · 키 stk-t-sh-*",
    "src": "js/props/prop-sticker.js:382",
    "keep": "저장 키·배선 무변 · std 분기"
   },
   {
    "block": "66",
    "rule": "seed 는 패널에서만 새로 뽑음 · 그리개는 읽기만",
    "src": "props/prop-sticker-glow.js:4",
    "keep": "다시 뿌리기 배선 그대로"
   },
   {
    "block": "66",
    "rule": "갈래 범위 star 2~8 · 그 밖 0~12 · dot 은 갈래 줄 숨김",
    "src": "props/prop-sticker-glow.js:44",
    "keep": "값 한계·숨김"
   },
   {
    "block": "66",
    "rule": "fxOpacity(효과 불투명도) ≠ 블럭 Opacity",
    "src": "props/prop-sticker-glow.js:43",
    "keep": "키 둘 따로"
   }
  ]
 }
};
