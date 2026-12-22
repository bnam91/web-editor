/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "position": {
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "head:end-2": "이 블럭은 이 칸을 받지 않아요",
   "alignment:end": "이 블럭은 이 칸을 받지 않아요"
  },
  "notes": [
   {
    "block": "17",
    "rule": "반전 막힘(새 저장 키 검토 전)",
    "src": "js/props/prop-asset.js:235",
    "keep": "flipWhy 유지"
   },
   {
    "block": "69",
    "rule": "회전 키 rotateDeg(writeRotation keepKey)",
    "src": "js/props/prop-vector.js:122-125",
    "keep": "키 지킴"
   },
   {
    "block": "18",
    "rule": "IAL id = asset-float-toggle(asset-overlay-toggle 은 Fill 머리 «어두운 막»)",
    "src": "js/props/prop-asset.js:102,236",
    "keep": "두 단추 id 헷갈림 주의"
   },
   {
    "block": "18",
    "rule": "흐름 정렬 = 에셋 제 키 dataset.align(flowAlign {key,id:'asset-align-group'})",
    "src": "js/props/prop-asset.js:235",
    "keep": "저장 키 dataset.align 지킴"
   },
   {
    "block": "18",
    "rule": "반전 막힘 flipWhy «반전은 다음 판(새 저장 키 검토 뒤)» · 회전만 dataset.rotation",
    "src": "js/props/prop-asset.js:235",
    "keep": "새 키 0 — 반전 흐림 유지"
   },
   {
    "block": "58",
    "rule": "회전 키 dataset.rotation · flipH/flipV",
    "src": "js/props/prop-mockup.js:46",
    "keep": "키 지킴"
   },
   {
    "block": "69m",
    "rule": "회전 범위 -360~360 · 단추 id vb-rotate-90 · vb-flip-h/-v(ids 갈음)",
    "src": "js/props/prop-vector.js:107",
    "keep": "id·범위 지킴"
   },
   {
    "block": "19",
    "rule": "반전 = 새 저장 키 검토 전 막힘",
    "src": "js/props/prop-asset.js:235",
    "keep": "흐림+까닭 유지"
   },
   {
    "block": "20",
    "rule": "std = compTabInScope(f3 .icon-circle-block) ? {posEl, flowAlign6} : {posEl:null, xy:false}",
    "src": "js/props/prop-icon-circle.js:47,63",
    "keep": "범위 밖 갈래 남기면 Alignment·X/Y 없음"
   },
   {
    "block": "21",
    "rule": "f3 깃발(compTabInScope) 켬 + 정렬 가능할 때만 정렬 = Position(_alignPos) · 끔 = 옛 Layout Alignment 절",
    "src": "js/props/prop-iconify.js:52",
    "keep": "깃발 분기 유지 · 저장 키 dataset.align"
   },
   {
    "block": "21",
    "rule": "모달 아이콘 슬롯(noAlign) = 정렬 안 그림",
    "src": "js/props/prop-iconify.js:34",
    "keep": "모달 경로 지킴"
   },
   {
    "block": "14",
    "rule": "반전 막힘(새 저장 키 검토 전)",
    "src": "js/props/prop-asset.js:235",
    "keep": "flip 칸 흐림+까닭 유지 · 새 키 0"
   },
   {
    "block": "15",
    "rule": "반전(flip) 막힘 «반전은 다음 판(새 저장 키 검토 뒤)»",
    "src": "props/prop-asset.js:235",
    "keep": "회전만 산 칸 · 반전 버튼 흐림+까닭 유지"
   },
   {
    "block": "15",
    "rule": "rotCan:false 넘김(옛 인자 · 13259 뒤 무시)",
    "src": "props/prop-asset.js:235",
    "keep": "추정 — 효과 없음"
   },
   {
    "block": "16",
    "rule": "에셋 반전 막힘(새 저장 키 검토 전)",
    "src": "js/props/prop-asset.js:235",
    "keep": "표준 rot 줄에서 뒤집기 둘 흐림+까닭 유지"
   }
  ],
  "rest": [
   "icn-rot-slide"
  ]
 },
 "layout": {
  "notes": [
   {
    "block": "17",
    "rule": "비율 사슬 기본 켬(ASSET_RATIO_DEFAULT · 키 dataset.ratioLock 다를 때만)",
    "src": "js/props/prop-asset.js:237",
    "keep": "기본값 지킴"
   },
   {
    "block": "17",
    "rule": "Clip 키 = 프레임과 같은 data-clip-content · 판정 = js/clip-content.js 술어 하나",
    "src": "js/props/prop-asset.js:244-250",
    "keep": "새 키 금지"
   },
   {
    "block": "57",
    "rule": "높이 = 기기 비율(dataset.device) — 너비 한 칸",
    "src": "js/props/prop-mockup.js:45-46",
    "keep": "H 흐림+까닭 새로 필요"
   },
   {
    "block": "67",
    "rule": "IAL·Position 절 없음 = 늘 떠 있음(일부러)",
    "src": "js/props/prop-gradient.js:92-93",
    "keep": "Position 절 안 만듦(groups secs 와 맞음)"
   },
   {
    "block": "69",
    "rule": "크기 바꿔 외곽선 상한 바뀌면 패널 다시 그림",
    "src": "js/props/prop-vector.js:130"
   },
   {
    "block": "69",
    "rule": "앱엔 Content «패스 편집» 절(Component)",
    "src": "js/props/prop-vector.js:89-91"
   },
   {
    "block": "18",
    "rule": "사슬 기본 켬(에셋만) · 꽉참(W≥860) 막힘",
    "src": "js/props/prop-asset.js:237",
    "keep": "기본값·막힘 까닭 지킴"
   },
   {
    "block": "18",
    "rule": "Clip 키 = data-clip-content(프레임과 같은 이름 · 판정 js/clip-content.js 술어 하나)",
    "src": "js/props/prop-asset.js:244-248",
    "keep": "새 키 금지"
   },
   {
    "block": "58",
    "rule": "높이 = 기기 비율(dataset.device)",
    "src": "js/props/prop-mockup.js:43-45",
    "keep": "H 칸은 흐림+까닭으로"
   },
   {
    "block": "19",
    "rule": "Logo 프리셋 = 200×64 고정 · W 칸 막힘(콜라보도)",
    "src": "js/props/prop-asset.js:385",
    "keep": "표준 W 칸 흐림+까닭"
   },
   {
    "block": "19",
    "rule": "W ≥ 860 = 비율 사슬 막힘(LAY_FULLW_WHY)",
    "src": "js/props/prop-asset.js:237",
    "keep": "까닭 유지"
   },
   {
    "block": "19",
    "rule": "usePadx = dataset 우선 · 없으면 글로벌 기본(getEffectiveUsePadx)",
    "src": "js/props/prop-asset.js:89",
    "keep": "유효값 읽기 그대로"
   },
   {
    "block": "20",
    "rule": "좌우 패딩 = 부모 행 data-layout='cols' 일 때만 삶 · 아니면 막힘 + 까닭 '이 행이 «가로 배치(cols)»일 때만…'",
    "src": "js/props/prop-icon-circle.js:37-44",
    "keep": "값 지우지 말고 흐림 + 까닭"
   },
   {
    "block": "20",
    "rule": "Clip content 가 Content 절 체크 '내용 자르기'(icb-clip-toggle · clipsContent)",
    "src": "js/props/prop-icon-circle.js:72,77",
    "keep": "표준 Layout Clip content 로 옮길 때 id·배선 지킴(중복 금지)"
   },
   {
    "block": "21",
    "rule": "Size 한 칸(one) = 정사각 · 16~512",
    "src": "js/props/prop-iconify.js:83",
    "keep": "W·H 칸 = 흐림 또는 한 칸 예외 유지(값 한계)"
   },
   {
    "block": "21",
    "rule": "깃발 끔이면 Layout 절 = 정렬 3(icn-align-group) · 켬 = 정렬은 Position 으로",
    "src": "js/props/prop-iconify.js:88",
    "keep": "배선 id 무변"
   },
   {
    "block": "21",
    "rule": "Effects = 막힌 ＋ «아이콘은 붙일 효과가 없어요»(groups 목록엔 effects 없음)",
    "src": "js/props/prop-iconify.js:85",
    "keep": "참고만"
   },
   {
    "block": "14",
    "rule": "에셋 비율 사슬 기본 켬(ASSET_RATIO_DEFAULT) · 줄 폭 꽉참이면 사슬 막힘",
    "src": "js/props/prop-asset.js:237",
    "keep": "저장 키 dataset.ratioLock 다를 때만"
   },
   {
    "block": "14",
    "rule": "패딩 칸 흐림 까닭 «에셋은 패딩 칸이 없어요»",
    "src": "js/props/prop-asset.js:40",
    "keep": "흐림+까닭 유지"
   },
   {
    "block": "15",
    "rule": "W ≥ 860(꽉참) = 비율 사슬 막힘 LAY_FULLW_WHY",
    "src": "props/prop-asset.js:237",
    "keep": "사슬 흐림+까닭 조건 유지"
   },
   {
    "block": "15",
    "rule": "패딩 na 까닭 «에셋은 패딩 칸이 없어요»",
    "src": "props/prop-asset.js:40",
    "keep": "흐림 글 유지"
   },
   {
    "block": "15",
    "rule": "Clip = js/clip-content.js 술어 하나로 판정(다시 세지 말 것)",
    "src": "props/prop-asset.js:244",
    "keep": "키 data-clip-content 그대로"
   },
   {
    "block": "16",
    "rule": "에셋 패딩 못 받음 → 흐림+까닭",
    "src": "js/props/prop-asset.js:40",
    "keep": "표준 mod-indiv-pad 흐림 상태"
   },
   {
    "block": "16",
    "rule": "비율 사슬 기본 켬(ASSET_RATIO_DEFAULT) · 꽉참 = 사슬 막힘",
    "src": "js/props/prop-asset.js:237",
    "keep": "키 dataset.ratioLock 다를 때만"
   }
  ],
  "dim": {
   "head:end-0": "이 블럭은 이 칸을 받지 않아요",
   "head:end-1": "이 블럭은 이 칸을 받지 않아요"
  }
 },
 "fill": {
  "rest": [
   "asset-fill-kind",
   "asset-overlay-toggle",
   "grad-stops-bar",
   "grad-stops-list",
   "grad-add-stop",
   "색 무리별 줄(SVG 색 둘 이상)",
   "vb-pen-fill",
   "asset-img-swatch",
   "asset-img-fill-remove",
   "asset-img-alpha",
   "vb-g1-color",
   "Image 줄(빈 에셋)",
   "icn-ms-fill-group",
   "asset-img-fill",
   "Overlay 버튼(_ovBtn) 머리"
  ],
  "notes": [
   {
    "block": "17",
    "rule": "머리 = 접힌 토글 꼴(offToggle · 누름 = adapter.add)",
    "src": "js/props/prop-asset.js:252",
    "keep": "12777 R6"
   },
   {
    "block": "17",
    "rule": "이미지 있을 때 체커 줄 숨김",
    "src": "js/props/prop-asset.js:148",
    "keep": "분기 유지"
   },
   {
    "block": "67",
    "rule": "− 막힘 «블럭째 지우세요»",
    "src": "js/props/prop-gradient.js:85"
   },
   {
    "block": "67",
    "rule": "탭 각도 → 가장 가까운 8방향(gradSnapDir)",
    "src": "js/props/prop-gradient.js:33-34",
    "keep": "키 gradDirection 8값 지킴"
   },
   {
    "block": "67",
    "rule": "Linear/Radial·방향 = Kind",
    "src": "js/props/prop-gradient.js:71-83"
   },
   {
    "block": "69",
    "rule": "− 막힘 _VB_RM_WHY",
    "src": "js/props/prop-vector.js:8"
   },
   {
    "block": "69",
    "rule": "펜 벡터 = 색 줄이 Stroke 로(같은 id vb)",
    "src": "js/props/prop-vector.js:97-100",
    "keep": "한 값 한 손잡이"
   },
   {
    "block": "18",
    "rule": "Fill 칠 없음 = 키 없음(체커) · 207 Solid 고르면 사각형으로 바꿈(⌘Z 한 칸)",
    "src": "js/props/prop-asset.js:134-140",
    "keep": "블럭 바꾸기 길 지킴"
   },
   {
    "block": "18",
    "rule": "체커 톤 = 그림 있으면 줄째 숨김 · 빈 에셋 «두기» 막힘",
    "src": "js/props/prop-asset.js:147-156",
    "keep": "표준 머리 checker 로 옮길 때 숨김 조건 지킴"
   },
   {
    "block": "18",
    "rule": "범위 깃발 갈래: compTabInScope(블럭)=참(COMP_TAB_SCOPE·COMP_TAB_FAMILY f1~f7 다 켬)일 때만 표준 꼴(흐림 칸·접기·data-std-form) · 거짓이면 옛 바이트",
    "src": "js/props/_panel-frame.js:166-182",
    "keep": "표준 절로 바꿀 때 깃발 갈래(옛 바이트 길)를 걷을지 지디 판정 — 걷으면 범위 밖 블럭 바이트가 바뀜"
   },
   {
    "block": "69m",
    "rule": "multi = vectorPaintGroups ≥2 · 한 색 = 옛 단색 줄(vb)",
    "src": "js/props/prop-vector.js:11-13,91",
    "keep": "색 그룹 판정 지킴"
   },
   {
    "block": "69m",
    "rule": "펜 «채움» 체크 = 펜+닫힌 패스만",
    "src": "js/props/prop-vector.js:92-94",
    "keep": "2color 엔 안 걸림"
   },
   {
    "block": "19",
    "rule": "칠 없음 = bgColor 'transparent' · 키 없음 = 캔버스 체커(칠 없음 표시)",
    "src": "js/props/prop-asset.js:110",
    "keep": "«키 없음 ≠ 켬» 지킴(74행)"
   },
   {
    "block": "19",
    "rule": "빈 에셋 Checker «두기» 늘 막힘",
    "src": "js/props/prop-asset.js:153",
    "keep": "까닭 유지"
   },
   {
    "block": "20",
    "rule": "없음 = 'transparent'(옛 끔 값) · 다시 켤 색 = fillLast 또는 _lastFill(#e8e8e8 · 패널 지역 값)",
    "src": "js/props/prop-icon-circle.js:27-28,161",
    "keep": "저장 키 새로 0"
   },
   {
    "block": "21",
    "rule": "PNG/JPG(raster) = 색 줄 없이 «이미지는 색을 바꿀 수 없어요» 글",
    "src": "js/props/prop-iconify.js:105",
    "keep": "raster 분기 = 흐림+까닭"
   },
   {
    "block": "21",
    "rule": "범위(std) 일 때만 머리 접기",
    "src": "js/props/prop-iconify.js:116",
    "keep": "옵트인 유지"
   },
   {
    "block": "14",
    "rule": "칠 없음 = 키 없음 = 체커 · ＋ 대신 접힌 토글(offToggle)",
    "src": "js/props/prop-asset.js:252",
    "keep": "adapter.add 그대로"
   },
   {
    "block": "14",
    "rule": "그림 = 칠(이미지가 있으면 Fill 맨 위 Image 줄)",
    "src": "js/props/prop-asset.js:119-125",
    "keep": "새 저장 키 0"
   },
   {
    "block": "15",
    "rule": "빈 에셋 = 늘 체커 · 이미지 있으면 체커 줄 숨김",
    "src": "props/prop-asset.js:146",
    "keep": "hasImage 분기 유지"
   },
   {
    "block": "15",
    "rule": "체커 톤 키 dataset.checkerTone('dark'|없음) · 쓰는 문 하나",
    "src": "props/prop-asset.js:651",
    "keep": "키·켬값 그대로"
   },
   {
    "block": "15",
    "rule": "칠 없음 = 키 없음(체커) · 머리 = 접힌 토글 꼴 offToggle",
    "src": "props/prop-asset.js:252",
    "keep": "＋ 대신 토글"
   },
   {
    "block": "16",
    "rule": "칠 없음 = 키 없음(체커)",
    "src": "js/props/prop-asset.js:252",
    "keep": "표준 Fill 빈 상태 = 체커"
   },
   {
    "block": "16",
    "rule": "단색 고르면 사각형으로 바꿈(207 BLOCK-CONVERT)",
    "src": "js/props/prop-asset.js:136-145",
    "keep": "표준 Fill 에 없는 갈래 → Component 또는 Kind"
   },
   {
    "block": "16",
    "rule": "체커 톤 키 checkerTone(켬 dark · 끔 키 지움)",
    "src": "js/props/prop-asset.js:104-106",
    "keep": "키 이름 그대로"
   }
  ],
  "dim": {
   "cvar:0-0": "«에셋 칠은 색 변수 묶기가 아직 없어요»"
  }
 },
 "stroke": {
  "notes": [
   {
    "block": "17",
    "rule": "켬 = strokeWidth>0 · 옛 id asset-stroke-controls/-on/-num 지킴",
    "src": "js/props/prop-asset.js:256-259"
   },
   {
    "block": "69",
    "rule": "선 있음/외곽선/없음 세 갈래 · 대상 밖 = ＋ 흐림(vectorOutlineWhy)",
    "src": "js/props/prop-vector.js:57-62 · 105-108",
    "keep": "분기 유지"
   },
   {
    "block": "18",
    "rule": "에셋 테두리 = CSS border(box-sizing) = 안쪽 고정",
    "src": "js/props/prop-asset.js:255-259",
    "keep": "Position 흐림 유지"
   },
   {
    "block": "18",
    "rule": "면별 키 readSides/writeSides(dataset)",
    "src": "js/props/prop-asset.js:593",
    "keep": "Per side 걷을 때 옛 문서 키 읽기 지킴"
   },
   {
    "block": "69m",
    "rule": "가져온 칠만 SVG = 외곽선 꼴(outlineMode) · 키 data-vb-outline/-w · 대상 밖 olWhy = ＋ 흐림",
    "src": "js/props/prop-vector.js:20-23,99-104",
    "keep": "외곽선 키·막힘 까닭 지킴"
   },
   {
    "block": "69m",
    "rule": "선 있는 펜/SVG = 다른 꼴(색 id vb · 끝모양·선 꼴 팝오버)",
    "src": "js/props/prop-vector.js:98",
    "keep": "2color 엔 안 걸림"
   },
   {
    "block": "19",
    "rule": "켬 = strokeWidth>0(새 키 0)",
    "src": "js/props/prop-asset.js:255"
   },
   {
    "block": "20",
    "rule": "없음 = data-border 'none' · 새 키 borderW·borderColor 는 기본과 다를 때만",
    "src": "js/props/prop-icon-circle.js:30-34,90-92",
    "keep": "옛 저장본 바이트 무변"
   },
   {
    "block": "20",
    "rule": "fold = std → 'open' + ＋ 숨김",
    "src": "js/props/prop-icon-circle.js:96",
    "keep": "범위 옵트인"
   },
   {
    "block": "21",
    "rule": "선 아이콘(isStrokeIcon)만 절에 몸 · 아니면 빈 절",
    "src": "js/props/prop-iconify.js:104",
    "keep": "몸 없음 = 흐림 + 까닭 필요"
   },
   {
    "block": "21",
    "rule": "색·위치 없음 · ＋/− 없음(선 아이콘은 늘 선)",
    "src": "js/props/prop-iconify.js:103",
    "keep": "흐림"
   },
   {
    "block": "14",
    "rule": "위치 막힘 = CSS border 안쪽",
    "src": "js/props/prop-asset.js:256-259",
    "keep": "align 흐림+까닭 · 켬 = strokeWidth>0"
   },
   {
    "block": "15",
    "rule": "CSS border = 안쪽만 · 스타일 팝 막힘",
    "src": "props/prop-asset.js:258",
    "keep": "흐림+까닭"
   },
   {
    "block": "15",
    "rule": "옛 id asset-stroke-controls·-num 지킴 · 절 id asset-stroke-section",
    "src": "props/prop-asset.js:260",
    "keep": "id 무변"
   },
   {
    "block": "16",
    "rule": "켬 = strokeWidth>0(새 키 0)",
    "src": "js/props/prop-asset.js:259",
    "keep": "표준 토글도 굵기 0/>0 로"
   },
   {
    "block": "16",
    "rule": "CSS border = 안쪽만",
    "src": "js/props/prop-asset.js:256-257",
    "keep": "Position 흐림 유지"
   }
  ],
  "rest": [
   "asset-stroke-sides-btn",
   "asset-stroke-sides-edges",
   "asset-stroke-w-top",
   "asset-stroke-sides"
  ]
 },
 "appearance": {
  "notes": [
   {
    "block": "17",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "17",
    "rule": "std366 = compTabInScope",
    "src": "js/props/prop-asset.js:244"
   },
   {
    "block": "57",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "67",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "69",
    "rule": "머리 = appearanceHeadToolsHTML «블럭 보이기 — 보류» 눈(원자 없음)",
    "src": "js/props/_appearance-section.js:30",
    "keep": "표준 끝=fold 만 · 눈 보류 표식 지킬지 판정"
   },
   {
    "block": "18",
    "rule": "반지름 상한 = 짧은 변 절반(바닥 120 · assetRadiusMax)",
    "src": "js/props/prop-asset.js:46",
    "keep": "값 한계 지킴"
   },
   {
    "block": "18",
    "rule": "모서리 따로 = style 블럭 readStyleCorners",
    "src": "js/props/prop-asset.js:244",
    "keep": "저장 꼴 지킴"
   },
   {
    "block": "58",
    "rule": "std366 = std(compTabInScope)",
    "src": "js/props/prop-mockup.js:64",
    "keep": "깃발 갈래"
   },
   {
    "block": "20",
    "rule": "dataset.radius 를 읽지만(:35) 패널에 안 넘김 → 흐림",
    "src": "js/props/prop-icon-circle.js:35,62",
    "keep": "추정: 옛 radius 키 남은 저장본 있음 · 지우지 말 것"
   },
   {
    "block": "21",
    "rule": "아이콘 모서리 없음(Opacity 만 A4)",
    "src": "js/props/prop-iconify.js:86",
    "keep": "Radius·네 모서리 = 흐림 + 까닭(숨김 아님)"
   },
   {
    "block": "15",
    "rule": "옛 그레인 → Effects Noise 카드",
    "src": "props/prop-asset.js:250",
    "keep": "Appearance 에 다시 넣지 않음"
   },
   {
    "block": "16",
    "rule": "반경 상한 = 칠 때 다시 재는 함수(짧은 변 절반)",
    "src": "js/props/_appearance-section.js:89",
    "keep": "표준 mol-slider 상한도 동적"
   }
  ]
 },
 "effects": {
  "notes": [
   {
    "block": "17",
    "rule": "옛 그레인 → Effects Noise 카드",
    "src": "js/props/prop-asset.js:251"
   },
   {
    "block": "57",
    "rule": "그림자 = 단계 키 shadow(none/soft/strong)",
    "src": "js/props/prop-mockup.js:15 · 68",
    "keep": "저장 키 지킴"
   },
   {
    "block": "58",
    "rule": "그림자 = 늘 있는 한 줄 · 3단",
    "src": "js/props/prop-mockup.js:66-72",
    "keep": "표준 카드 매핑 판정"
   },
   {
    "block": "69m",
    "rule": "벡터 고를 종류 = 명부 supports(반사·그림자)",
    "src": "js/props/prop-vector.js:64",
    "keep": "표준 메뉴 거름 지킴"
   },
   {
    "block": "16",
    "rule": "Effects 몸·머리 = effects-registry fxSectionParts 한 벌(＋ → 종류 메뉴 → 카드)",
    "src": "js/effects-registry.js:89",
    "keep": "블럭별 고를 종류(only)·supports 판정은 명부 쪽에 둠 — 표준 mod-effects 로 바꿀 때 명부 그대로 부르기"
   }
  ]
 },
 "gif": {
  "notes": [
   {
    "block": "17",
    "rule": "단추 마크업 = 공용 animGifBtnHTML(낱말 «애니메이션 GIF 만들기» · 표준 값 @lbl-create-gif)",
    "src": "js/props/_helpers.js:948-956",
    "keep": "id open-anim-btn 그대로"
   },
   {
    "block": "17",
    "rule": "첫 접힘(fold:'closed')",
    "src": "js/props/prop-asset.js:268",
    "keep": "표준 fold 꼴로 · 처음 접힘 유지"
   },
   {
    "block": "17",
    "rule": "그림 없으면 GIF 패널이 저장 막음",
    "src": "js/props/prop-asset.js:267"
   },
   {
    "block": "18",
    "rule": "GIF 단추 = 어드민 게이트(비어드민 = disabled + 까닭 title «어드민 계정에서만…»)",
    "src": "js/props/prop-text.js:_applyAnimGate · js/props/_helpers.js:948",
    "keep": "표준 mol-sbtn 로 바꿔도 게이트·같은 id #open-anim-btn(openAnimModal 배선) 지킬 것"
   },
   {
    "block": "18",
    "rule": "절 id asset-anim-section · 처음 접힘(fold closed)",
    "src": "js/props/prop-asset.js:268",
    "keep": "절 id 그대로(시험·배선이 찾음)"
   },
   {
    "block": "18",
    "rule": "그림 없으면 GIF 패널이 저장을 막음",
    "src": "js/props/prop-asset.js:267",
    "keep": "게이트 지킴"
   },
   {
    "block": "19",
    "rule": "GIF 단추 노출 = animGifVisible(관리자) · 보이되 안 눌림(U6)",
    "src": "js/props/_helpers.js:948",
    "keep": "단추 id #open-anim-btn 한 벌(여러 패널 공유) 유지 · 첫 접힘(fold closed)"
   },
   {
    "block": "14",
    "rule": "GIF 절 id = asset-anim-section · 처음 접힘",
    "src": "js/props/prop-asset.js:268",
    "keep": "id 지킴(배선·spec 이 id 로 찾음)"
   },
   {
    "block": "15",
    "rule": "그림 없으면 GIF 패널이 저장 막음",
    "src": "props/prop-asset.js:267",
    "keep": "막힘 유지"
   },
   {
    "block": "16",
    "rule": "관리자 게이트",
    "src": "js/props/_helpers.js:958",
    "keep": "유지"
   }
  ]
 },
 "template": {
  "notes": [
   {
    "block": "17",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "17",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "17",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "57",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "57",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "57",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "67",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "67",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "67",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "69",
    "rule": "머리 = 펼침 셰브론 단추(blk-tpl-toggle) + 폼 hidden(표준 = end-slot-fold 접기)",
    "src": "js/props/_panel-frame.js:244-248",
    "keep": "id blk-tpl-toggle·폼 id 다섯 그대로 · 접기 꼴만 표준 fold 로"
   },
   {
    "block": "69",
    "rule": "절이 서는 조건 = SECTION_BLOCK_TYPE_SEL 일치 ∧ 패널이 자기 template 절 없음",
    "src": "js/props/_panel-frame.js:237 · js/editor.js:59",
    "keep": "블럭 목록 그대로 · 저장 길 = window.saveBlockAsTemplate(우클릭과 같은 함수)"
   },
   {
    "block": "69",
    "rule": "저장 중 연타 막음 · 실패 토스트 · 새 폴더 즉시 목록 반영",
    "src": "js/props/_panel-frame.js:270-283",
    "keep": "배선 그대로"
   },
   {
    "block": "18",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "18",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "58",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "58",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "69m",
    "rule": "절 자체가 공용 blockTemplateSection 이 덧붙임 — 블럭 패널이 sec('template') 안 부름 · 조건 = window.SECTION_BLOCK_TYPE_SEL 에 블럭 class 있음",
    "src": "js/props/_panel-frame.js:235-237 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «블럭 목록 셀렉터로 붙는» 길 하나 지킬 것(블럭마다 손 0)"
   },
   {
    "block": "69m",
    "rule": "폼 처음 접힘(hidden) · 펼침 상태 저장 0",
    "src": "js/props/_panel-frame.js:239,255-257",
    "keep": "표준 end-slot-fold 와 같은 뜻 — 저장 0 유지"
   },
   {
    "block": "19",
    "rule": "한 패널에 Template 절 하나 — 패널이 template 절을 내면 공용 폼 안 붙임 · SECTION_BLOCK_TYPE_SEL 고르개에 걸린 블럭만",
    "src": "js/props/_panel-frame.js:236",
    "keep": "표준 절로 바꿔도 저장 길 = window.saveBlockAsTemplate 하나(우클릭 저장과 같은 길) · 새 저장 경로 0"
   },
   {
    "block": "21",
    "rule": "Templates 절은 블럭 패널이 안 그리고 틀(blockTemplateSection)이 붙임 · 처음 접힘(현빈 12937)",
    "src": "js/props/_panel-frame.js:235",
    "keep": "표준 절로 바꿔도 id blk-tpl-* 와 접힘 기본 그대로"
   },
   {
    "block": "14",
    "rule": "Template 절은 블럭 패널이 안 내고 renderPanel 이 SECTION_BLOCK_TYPE_SEL 에 맞을 때 덧붙임(패널이 template 절 내면 안 붙임)",
    "src": "js/props/_panel-frame.js:236-248",
    "keep": "표준 절로 바꿀 때 «패널당 Template 하나» 규칙·SECTION_BLOCK_TYPE_SEL(js/editor.js:59) 그대로"
   },
   {
    "block": "15",
    "rule": "공용 blockTemplateSection — SECTION_BLOCK_TYPE_SEL 맞는 블럭만 자동",
    "src": "props/_panel-frame.js:234",
    "keep": "추정 — 에셋이 셀렉터 안(editor.js:59)"
   },
   {
    "block": "16",
    "rule": "Template 절은 틀이 자동으로 붙임 — 블럭이 window.SECTION_BLOCK_TYPE_SEL 에 들고 패널이 template 절을 안 낼 때만",
    "src": "js/props/_panel-frame.js:236-248 · js/editor.js:59-73",
    "keep": "표준 절로 바꿔도 «한 패널 template 절 하나» 규칙·저장 길 window.saveBlockAsTemplate 그대로"
   }
  ]
 }
};
