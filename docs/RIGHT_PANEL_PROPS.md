# 우측 패널 — 프로퍼티 패널 (Properties Panel)

> 기능 명세 + 디자인 규칙 매뉴얼
> HTML: `index.html` `#panel-right` / 스타일: `css/editor-props.css`

---

## 1. 개요

선택된 요소에 따라 패널 내용이 동적으로 교체되는 **컨텍스트 민감형** 패널.
`propPanel.innerHTML`을 통해 각 `prop-*.js`가 콘텐츠를 주입한다.

### 표시 조건 → 담당 파일

| 선택 상태 | 표시 내용 | 담당 파일 |
|-----------|-----------|-----------|
| 아무것도 선택 안 됨 | 페이지 설정 | `prop-page.js` |
| `.section-block` | 섹션 프로퍼티 | `prop-section.js` |
| `.frame-block` | Frame 프로퍼티 | `prop-frame.js` (Auto/Free 모드 통합) |
| `.text-block` | 텍스트 프로퍼티 | `prop-text.js` |
| `.asset-block` | 에셋 프로퍼티 | `prop-asset.js` |
| `.gap-block` | Gap 프로퍼티 | `prop-gap.js` |
| `.icon-circle-block` | Asset-Circle 프로퍼티 | `prop-icon-circle.js` |
| `.shape-block` | Shape 프로퍼티 (Frame prop 패널에 통합) | `prop-frame.js` |
| `.table-block` | 테이블 프로퍼티 | `prop-table.js` |
| `.card-block` | 카드 프로퍼티 | `prop-card.js` |
| `.graph-block` | 그래프 프로퍼티 | `prop-graph.js` |
| `.divider-block` | 구분선 프로퍼티 | `prop-divider.js` |
| `.label-group-block` | 라벨그룹 프로퍼티 | `prop-label-group.js` |
| Row | 행 레이아웃 프로퍼티 | `prop-row.js` |
| `.canvas-block` | 캔버스 프로퍼티 | `prop-canvas.js` |

---

## 2. 공통 UI 구조

모든 프로퍼티 패널이 공유하는 구조:

```html
<!-- 블록 헤더 (블록 종류 + 이름 + ID 배지) -->
<div class="prop-block-label">
  <div class="prop-block-icon">  ← 16×16 SVG 아이콘 (#, H, 이미지 등)
  <div class="prop-block-info">
    <span class="prop-block-name">블록명</span>
  </div>
  <span class="prop-block-id">block_abc123</span>  ← 클릭 시 클립보드 복사
</div>

<!-- 섹션 단위로 컨트롤 묶음 -->
<div class="prop-section">
  <div class="prop-section-title">섹션제목</div>
  <!-- 컨트롤들 -->
</div>
```

### 2-0. ★절은 틀이 그린다 — `sec()` / `renderPanel()` (right-panel-unify, 2026-11-13~)

위 «손으로 짠 절»은 옛 꼴이다. 새 패널·이관한 패널은 `js/props/_panel-frame.js` 로 절을 등록한다:

```js
renderPanel(block, { header: blockHeaderHTML({...}), sections: [sec('size', html), sec('fill', html)] });
```
```html
<div class="prop-section" data-sec="size" data-sec-state="size" id="psec-size">
  <div class="prop-section-title-row prop-sec-head">
    <div class="prop-section-title" id="psec-size-head" role="button" tabindex="0" aria-expanded="true" aria-controls="psec-size-body">… Size</div>
    <!-- headTools(플로팅 토글 등) -->
  </div>
  <div class="prop-sec-body" id="psec-size-body"> …절 안 마크업(id·핸들러 그대로)… </div>
</div>
```
- 순서·제목 정본 = `js/props/_section-spec.js` **v1.2**(지디 120+333 판정 ⓐ 261201): Type · Content · Position · Size · Layout · Padding · Fill · Stroke · Appearance · Typography · Selection Colors · Effects · (블록 고유 Special) · Templates · Export(**GIF = Export 절 안 전폭 단추** «애니메이션 GIF 만들기» · FigCraft export_panel.rs wide_button · 옛 Special «GIF» 절 걷음). 제목은 영어 1~2단어(Figma 명명 — 단어 = Title Case 또는 약어 2~4자 QA·FAQ·3D·SVG·CTA) · 한글·괄호·기호 금지 · 개수는 `Cards 3`. 글자 윤곽선은 Stroke 절 안 행.
- 순서 예외는 같은 파일 `SECTION_ORDER_EXCEPT` 한 자리(`renderPanel({ panel })`·게이트가 `sectionOrderFor` 로 읽음): **섹션 패널만 Fill 을 머리 바로 아래로**(현빈 261118 D5 ① — 작은 창에서 배경·파티클 켜기가 굴리지 않고 보이게).
- 접기 = 절 key 단위 전 블록 공통(`localStorage['gd-panel-collapsed']`), 기본 전부 펼침. 상세: `_context/DESIGN_SYSTEM.md §11-A`.
- 게이트: `tests/dom/panel-section-gate.dom.spec.js`(이관 안 된 블록은 그 파일 UNMIGRATED 명단). 이관 완료 = gap · bridge.

### 2-1. 헤더 명명 규칙 (2026-05-21 명문화)

블록 패널은 모두 `block.dataset.layerName || 'DefaultName'` 패턴으로 헤더 이름을 표시한다.
단, 다음 3개 패널은 일반 블록이 아니므로 **예외 규칙**을 따른다:

| 패널 | 헤더 이름 | ID 배지 | 비고 |
|------|----------|---------|------|
| `prop-page.js` | 고정 `Page` | 없음 | 페이지 자체는 블록이 아니므로 layerName 적용 안 함 |
| `prop-section.js` | `sec._name \|\| sec.dataset.name \|\| 'Section'` | 섹션 ID 배지 표시 | 섹션은 자체 name 필드 사용 (layerName과 별개) |
| `prop-multisel.js` | `'{N}개 선택됨'` 동적 | 없음 | N개 블록을 묶은 상태 — 단일 layerName 의미 없음 |

신규 패널을 작성할 때:
- 일반 블록 (캔버스에 추가되는 블록)이면 **반드시** `dataset.layerName \|\| 'DefaultName'` 패턴 사용
- 위 3개처럼 일반 블록이 아닌 패널이면 별도 헤더 명세를 이 표에 추가

---

## 3. 프로퍼티 패널별 상세 명세

### 3-1. 페이지 설정 (`prop-page.js`)

**표시 조건**: 빈 캔버스 클릭 or 아무것도 선택 안 됨

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 배경 | 배경색 picker + hex | `state.pageSettings.bg` |
| 일괄 정렬 | left / center / right 버튼 | 모든 텍스트 블록 일괄 정렬 |
| 레이아웃 | 섹션 간격 슬라이더+숫자 | `state.pageSettings.gap` (0~200) |
| 레이아웃 | 좌우 패딩 슬라이더+숫자 | `state.pageSettings.padX` (0~200) — override 없는 모든 섹션의 `section-inner` `paddingLeft/Right` 일괄 적용 (`window.applyPagePadX(v)`) |
| 레이아웃 | 에셋블록 패딩 제외합니다. 체크박스 | `state.pageSettings.padXExcludesAsset` — 체크 시 캔버스 내 **모든** `.asset-block`에 `usePadx='true'` 일괄 설정 + negative margin(`-padX`) + `width: calc(100% + padX*2)` 적용. 신규 섹션/블록 추가 시에도 자동 적용됨 |
| 레이아웃 | 상하 패딩 슬라이더+숫자 | `state.pageSettings.padY` (0~200, 기본 0) |
| 내보내기 | 포맷 선택 (PNG/JPG) | `page-export-format` |
| 내보내기 | 전체 섹션 내보내기 버튼 | `window.exportAllSections(fmt)` |

---

### 3-1-b. 패널 ★맨 위 — 전체 섹션 높이 합계 (`#rp-height-total`)

| 자리 | 컨트롤 | 설명 |
|------|--------|------|
| `#panel-right` 맨 위(`#rp-top-row` 아래 · `.panel-header` 위) | 전체 높이 합계 + 섹션 수 | `js/section-height.js`. ⛔`.panel-body`(propPanel) **밖**이다 — 거기는 선택마다 `innerHTML` 이 통째로 갈려서 패널 종류마다 합계를 다시 적는 «둘째 명부»가 생긴다. 합계는 섹션별 값의 ★파생(같은 `measureSectionHeight`) |

### 3-2. 섹션 프로퍼티 (`prop-section.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | 섹션 이름 + ID 배지 | 이름 인라인 편집 가능, ID 클릭 시 복사 |
| 헤더 | **높이** (읽기 전용) | `#sec-height-value` — `window.measureSectionHeight(sec)` = `sec.offsetHeight`. ★캔버스 배율 무관(내보내기가 쓰는 그 자 — `js/io/export-image.js:444`). 캔버스 섹션 머리의 `.section-height-badge` ·  우측 패널 맨 위 `#rp-height-total` 과 **같은 함수** 하나를 쓴다(값의 출처 1곳). 갱신은 `js/section-height.js` |
| 배경 | 배경색 picker + hex | `sec.dataset.bg`, `sec.style.backgroundColor` |
| 배경 | 배경 이미지 선택 버튼 | FileReader → base64 → `sec.style.backgroundImage`, `sec.dataset.bgImg` |
| 배경 | 위치 편집 버튼 | 배경 이미지 있을 때만 표시. `enterBgPosDragMode(sec)` — 드래그로 `background-position` 조정, `sec.dataset.bgPos` 저장 |
| 배경 | 이미지 제거 버튼 | 배경 이미지 있을 때만 표시 |
| 크기 | 높이 슬라이더+숫자 | `min-height` 조정, `sec.dataset.height` |
| 크기 | 상/하 여백 | `paddingTop/Bottom`, `sec.dataset.padY` |
| 레이아웃 | 정렬 버튼 (left/center/right) | 섹션 내 블록 정렬 |
| 패딩 | 좌우 패딩 슬라이더+숫자 | `section-inner` `paddingLeft/Right` + `inner.dataset.paddingX` 저장. 값 있으면 페이지 padX 일괄적용에서 제외(override). 0으로 내리면 dataset 초기화 → 페이지 설정 따름. 슬라이더 조절 시 섹션 내 각 asset-block의 `usePadx` 값도 반영 |
| 라벨 | 섹션 라벨 선택 | Hook / Main / Detail / CTA / Event |
| 내보내기 | PNG/JPG 내보내기 버튼 | 단일 섹션 내보내기 |
| 변형 | 섹션 Variation 관리 | A/B 변형 추가/전환 |
| 템플릿 | 현재 섹션을 템플릿으로 저장 | `saveAsTemplate(sec, name, folder, category, tags, 'section')` |

---

### 3-3. Frame 프로퍼티 (`prop-frame.js`)

> Auto / Free 두 가지 모드를 통합 관리. `window.showSubSectionProperties`는 `prop-frame.js`가 override함.
> 헤더 이름: `el.dataset.layerName || 'Frame'`으로 표시. Shape Frame의 경우 도형명(star, rectangle 등) 자동 표시.
> 헤더 아이콘: 일반 Frame → Figma cross-frame 아이콘. Shape Frame → 도형별 아이콘 (star/rectangle/ellipse/line/arrow/polygon)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Frame 이름 + ID 배지 | `el.dataset.layerName || 'Frame'`으로 표시. 클릭 시 ID 클립보드 복사 |
| 헤더 | 캔버스 모드로 전환 버튼 | 단방향 전환 — 내부 블록을 절대좌표 canvas-item으로 변환 (되돌리기 불가, confirm 다이얼로그) |
| 배경 | 배경색 picker + hex | `ss.dataset.bg`, `ss.style.backgroundColor` |
| 배경 | 배경 이미지 선택 버튼 | FileReader → base64 → `ss.style.backgroundImage`, `ss.dataset.bgImg` |
| 배경 | 위치 편집 버튼 | 배경 이미지 있을 때만 표시. 클릭 시 `enterBgPosDragMode(ss)` — 드래그로 `background-position` 조정, `ss.dataset.bgPos` 저장 |
| 배경 | 이미지 제거 버튼 | 배경 이미지 있을 때만 표시. `bgImg`, `bgPos` dataset 모두 클리어 |
| 보더 | 두께 슬라이더+숫자 | 0~20px, `ss.style.border`, `ss.dataset.borderWidth` |
| 보더 | 스타일 선택 | solid / dashed / dotted, `ss.dataset.borderStyle` |
| 보더 | 색상 picker + hex | `ss.dataset.borderColor` |
| 보더 | 코너 슬라이더+숫자 | 0~80px, `ss.style.borderRadius`, `ss.dataset.radius` |
| 크기 | 너비 슬라이더+숫자 | 200~860px, `ss.style.width`, `ss.dataset.width` |
| 크기 | 높이 슬라이더+숫자 | 100~1200px, `ss.style.minHeight`, `ss.dataset.height` |
| 크기 | 상/하 여백 | 0~200px, `ss.style.paddingTop/Bottom`, `ss.dataset.padY` |
| 컴포넌트 | 폴더 선택 + 새 폴더 | 기존 템플릿 폴더 목록 + "새 폴더..." 옵션 |
| 컴포넌트 | 카테고리 선택 | Hero/Main/Feature/Detail/CTA/Event/기타 |
| 컴포넌트 | 이름 입력 + 저장 버튼 | `saveAsTemplate(ss, name, folder, category, [], 'subsection')` 호출. 템플릿 패널에 "컴포넌트" 배지로 표시 |
| 힌트 | 안내 텍스트 | "서브섹션 클릭 후 플로팅 패널에서 블록 추가" |

#### frame-block[data-text-frame] 특이사항

텍스트 블록은 내부적으로 투명한 frame으로 감싸질 수 있다 (`data-text-frame="true"`). 이 경우 프로퍼티 패널은 frame 자체의 속성이 아닌 **내부 텍스트 블록의 속성**을 표시한다. 즉, `.frame-block[data-text-frame="true"]`를 선택해도 `prop-text.js`가 활성화된다.

#### 서브섹션 저장/복원 규칙 (`save-load.js` `rebindAll`)
| dataset 키 | 복원 대상 |
|-----------|---------|
| `bgImg` | `backgroundImage` (없으면 `center`, `bgPos` 있으면 해당 값) |
| `bgPos` | `backgroundPosition` |
| `borderWidth` + `borderStyle` + `borderColor` | `border` 단축 속성 |
| `radius` | `borderRadius` |

#### 복사/붙여넣기
- **복사**: 서브섹션 선택 후 Cmd+C → 부모 `row` 단위로 클립보드 저장
- **붙여넣기**: Cmd+V → 현재 선택 섹션에 `insertAfterSelected`, `bindFrameDropZone` 재연결 + ID 재생성
- **레이어 패널 선택 후 복사**: 지원됨 (`.frame-block.selected` 감지)

---

### 3-4. 텍스트 프로퍼티 (`prop-text.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | 텍스트 타입명 + ID | h1/h2/h3/body/caption/label |
| 스타일 | 텍스트 타입 변경 | Heading/Body/Caption/Label 전환 |
| 서식 | Bold / Italic / Underline 토글 | 선택 영역 또는 전체 |
| 정렬 | left / center / right | `contentEl.style.textAlign` |
| 색상 | 글자색 picker + hex | `contentEl.style.color` |
| 크기 | 폰트 크기 | `font-size` |
| 패딩 | 좌우 패딩 | 개별 텍스트 블록 오버라이드 |

---

### 3-5. 에셋 프로퍼티 (`prop-asset.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Asset + ID | — |
| 이미지 | 이미지 업로드 버튼 | 파일 선택 → base64 저장 |
| 이미지 | 이미지 편집 | 위치/크기 조정 (CI 핸들) |
| 이미지 | 이미지 삭제 | `dataset.imgW/X/Y` 초기화 |
| 크기 | 비율 선택 | Standard / Square / Tall / Wide / Logo |
| 크기 | 높이 조정 | px 슬라이더 |
| 패딩 | 패딩 제외 토글 | `ab.dataset.usePadx` — ON 시 `section-inner` padX를 무시하고 full-width 표시. `margin-left/right: -padX`, `width: calc(100% + padX*2)` 적용. 소속 섹션의 override padX 우선, 없으면 `pageSettings.padX` 사용 |
| 배경 | 배경색 | 이미지 없을 때 배경 |
| 모서리 | border-radius | 0~40px |

---

### 3-6. Gap 프로퍼티 (`prop-gap.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Gap + ID | — |
| 크기 | 높이 슬라이더+숫자 | `0~1000px` |

---

### 3-7. Asset-Circle 프로퍼티 (`prop-icon-circle.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Asset-Circle + ID | — |
| 이미지 | 원형 이미지 업로드 | `triggerCircleUpload` |
| 크기 | 원 크기 슬라이더 | 지름 px |
| 배경 | 원 배경색 | — |
| 배치 | 정렬 (left/center/right) | — |

---

### 3-8. 테이블 프로퍼티 (`prop-table.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Table + ID | — |
| 구조 | 행/열 추가·삭제 | 동적 테이블 편집 |
| 스타일 | 헤더 행 배경색 | — |
| 스타일 | 스트라이프 색상 | 짝수 행 배경 |
| 크기 | 폰트 크기 | 테이블 전체 |

---

### 3-9. 카드 프로퍼티 (`prop-card.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Card + ID | — |
| 배경 | 카드 배경색 | — |
| 모서리 | border-radius | — |
| 크기 | 높이 | — |
| 이미지 | 이미지 영역 높이 | — |

---

### 3-10. 그래프 프로퍼티 (`prop-graph.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Graph + ID | — |
| 데이터 | 데이터 편집 | 값, 라벨 입력 |
| 스타일 | 바 색상 | — |
| 스타일 | 배경 색상 | — |
| 타입 | 그래프 형태 | 세로 막대 / 가로 막대 / 꺾은선 / 비교 / 원형 — 버튼 다섯(`grb-type-*`). 도넛은 유형이 아니라 원형의 토글이다(옛 `chartType: 'donut'` 블럭은 「원형」이 켜진 채 열린다) |
| Pie Settings (원형 전용 · 1013t1C) | 도너츠 토글 `grb-pie-donut-toggle` | `dataset.pieDonut` '1' (끄면 키 삭제). 옛 `donut` 은 여기서 `pie` + `pieDonut` 로 옮겨 쓴다 |
| Pie Settings | 구멍 크기 `grb-pie-hole-slider/number` | 도너츠일 때만 — `dataset.pieHole` 20~80 |
| Pie Settings | 조각 간격 `grb-pie-gap-slider/number` | `dataset.pieGap` 0~40 (없음 = 10) |
| Pie Settings | 시작 각도 `grb-pie-start-slider/number` | `dataset.pieStart` 0~359 |
| Pie Settings | 순위 표시 `grb-pie-rank-toggle` · 이름 표시 `grb-pie-name-toggle` | 조각 안 라벨 — `dataset.pieRank` / `pieName` '1' (끄면 키 삭제 · 기본 꺼짐). 라벨이 제 조각에 안 들면 «숨기기 전에» 줄바꿈(이름 2줄까지) → 글자 줄이기(`PIE_TAG_FONT_STEPS` · 라벨 크기 칸의 최소 `LABEL_SIZE_MIN` 8 위) → 이름 숨김 → 라벨 숨김 순으로 밟는다 |
| Pie Settings | 안내 줄 `grb-pie-name-hint` (`prop-hint`) | 이름 표시 줄 바로 아래 「좁아서 이름 n개 숨김」 — n = 이름 표시가 켜졌는데 좁아서 이름이 안 보이는 조각 수(`window.grbPieHiddenNames(block)` · 「숨김」 조각·값 0 조각 제외). 0 이면 줄이 없다. 블럭 크기·글자가 바뀌어 다시 재면(`grb-pie-fit` 이벤트) 패널이 열린 채 숫자가 바뀐다 |
| Slice (원형 · 조각을 골랐을 때만) | 조각 「n번 · 라벨」 `grb-pie-slice-name` | 고른 조각 = 캔버스 표식 `grb-pie-cell-selected` 하나(선택된 블럭의 조각 클릭 · 또는 데이터 줄의 조각 버튼 `[data-slice-index]`) |
| Slice | 크기 `grb-pie-grow-slider/number` | `items[i].pieGrow` 0~30 % (0 = 키 삭제) |
| Slice | 밀어내기 `grb-pie-pull-slider/number` | `items[i].piePull` 0~30 % (0 = 키 삭제) |
| Slice | 라벨 `grb-pie-tag-select` | 자동 / 항상 / 숨김 — `items[i].pieTag` 없음 / `'on'` / `'off'` |
| Slice | (규칙) | 그려지는 조각이 하나(온 원)면 크기·밀어내기 칸은 `disabled` + 안내 줄 `grb-pie-slice-hint`(「조각이 하나라 적용되지 않음」 · 값은 안 지운다). Slice 칸은 쓰기 전에 `grbPieSelected(block) === 색인` 을 본다 — 아니면 절을 걷고 안 쓴다(`window.grbPieDropSlicePanel()` · 같은 블럭을 ⌘클릭해 풀 때도 부른다) |
| Shadow (원형 전용 · 1013t1C7) | 없음 / 부드럽게 / 강하게 `grb-drop-group` | `dataset.dropShadow` 없음 / `soft` / `strong` — 모달·확대블럭과 같은 키·같은 값. 값이 같으면 히스토리를 안 찍는다 |
| Shape (세로 막대 전용 · 1012t1G2·G3) | 모양 select | 기본 막대 / 사람 / 약통 / 물방울 / 사용자 SVG — `dataset.barShape` (끄면 키 삭제) |
| Shape | SVG 불러오기 | `.svg` 파일을 소독·정규화해 실루엣으로 (`dataset.shapeSvg`, 상한 `GRAPH_LIMITS.SHAPE_SVG_MAX`). `<style>` 요소는 안 받는다 · `<use>` 겹쳐 부르기는 거절(TOO_COMPLEX). 읽는 사이 선택이 다른 블럭으로 옮겨 갔으면 패널을 다시 그리지 않는다 |
| Shape | 최대값 | 채움 분모 `dataset.fillMax` (모양이 켜졌을 때만 · 빈 칸 = 기본 100 · 값이 안 바뀌면 히스토리를 안 찍는다) |
| Shape | 트랙 색 | 안 찬 부분의 색 `dataset.trackColor` (비우면 채움과 같은 색 × 25%) |
| Bar Settings | 두께 | 모양이 켜지면 숨는다(폭은 실루엣의 비가 정한다) |
| 데이터 | 항목별 SVG 버튼 | 모양이 켜졌을 때만 — 그 항목만 다른 실루엣(`items[i].shape` / `shapeSvg`), 다시 누르면 지움 |
| 데이터 (세로 막대 전용 · 1012t1G4) | 마디 줄 · + 마디 추가 | 항목을 비율별 마디로 — `items[i].segments = [{label, value, color?}]` (0번이 맨 아래). 마디가 있으면 항목 값 칸은 읽기 전용(합) |
| 데이터 (다른 유형) | 값 칸 | 마디 있는 항목도 값 칸이 풀려 있다 — 마디는 «보존만». 값을 확정(change)하면 마디를 그 값에 같은 비율로 맞추고(값 0 은 그대로 둔다), 세로 막대로 돌아오면 값 = 마디 합 |

> 쓰는 길은 `window.setGraphShape` 하나(패널 select · 파일 · 항목 버튼 공통). 상세: `docs/goditor-api-reference.md` 「그래프 모양 · 채움 · 마디」.

---

### 3-11. 구분선 프로퍼티 (`prop-divider.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Divider + ID | — |
| 색상 | 선 색상 picker | — |
| 두께 | stroke-width | — |
| 스타일 | solid / dashed / dotted | — |
| 여백 | 상하 여백 | — |

---

### 3-12. 라벨그룹 프로퍼티 (`prop-label-group.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Label Group + ID | — |
| 정렬 | left / center / right | `justifyContent` |
| 태그 | 태그 추가·삭제 | 태그 문자열 편집 |
| 스타일 | 배경색, 글자색 | 개별 태그 색상 |
| 모서리 | border-radius | — |

---

### 3-13. Row 레이아웃 (`prop-row.js`)

> **Col 개념 제거됨**: Row > Col > Block 계층 구조에서 Col이 삭제되어 Section → Block 직접 구조로 변경. `prop-layout.js`의 Col 컨트롤은 삭제됨.

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| Row | 행 간격 | `gap` |
| Row | 정렬 | 수직 align-items |

---

### 3-14. 캔버스 프로퍼티 (`prop-canvas.js`)

| 섹션 | 컨트롤 | 설명 |
|------|--------|------|
| 헤더 | Canvas + ID | — |
| 크기 | 너비/높이 | `canvas-block` 크기 |
| 배경 | 배경색 | — |

---

## 4. 패딩 아키텍처

### 4-0. 구조 개요

```
페이지 padX (state.pageSettings.padX)
  └─ section-inner paddingLeft/Right  ← 모든 섹션 기본값
       └─ 섹션 override (inner.dataset.paddingX)  ← 섹션 슬라이더로 개별 지정 시 분리
```

- **CSS 변수 방식 폐기**: 구버전 `--page-padx` CSS 변수 방식 → `section-inner` physical padding으로 교체
- **2단계 상속**: 페이지 기본값 → 섹션 개별 override
- **override 조건**: `inner.dataset.paddingX`가 설정된 섹션은 `applyPagePadX()` 대상에서 제외

### 4-0-1. applyPagePadX 동작

```javascript
window.applyPagePadX(padX)
// dataset.paddingX 없는 섹션만 section-inner padding 적용
// 각 asset-block의 usePadx 값 읽어 negative margin 결정
```

### 4-0-2. 에셋블록 패딩 제외 (usePadx)

| 상태 | dataset | 적용 스타일 |
|------|---------|------------|
| 일반 (패딩 받음) | `usePadx` 없음 or `'false'` | margin/width 없음 |
| 패딩 제외 | `usePadx='true'` | `margin-left/right: -padX; width: calc(100% + padX*2)` |

- **개별 설정**: 에셋 프로퍼티 "패딩 제외" 토글
- **일괄 설정**: 페이지 프로퍼티 "에셋블록 패딩 제외합니다." 체크박스
- **신규 블록 자동 적용**: `padXExcludesAsset=true` 상태에서 `addSection()` / `addAssetBlock()` 호출 시 즉시 적용

---

## 5. 디자인 규칙 체크리스트

### 4-1. 공통 구조

- [ ] 블록 헤더 `.prop-block-label` → 아이콘(16px) + 이름 + ID 배지
- [ ] 헤더 아이콘 → `width/height: 16px`, Figma `#` 경로 (섹션/서브섹션/페이지) 또는 블록 타입 아이콘
- [ ] ID 배지 `.prop-block-id` → 클릭 시 클립보드 복사 (`navigator.clipboard.writeText`)
- [ ] 섹션 제목 → 틀(`sec()`)이 그린다(영어 Title Case 라벨): `--ui-sec-title-fs`(11px) · `--ui-sec-title-color`(#aaa) · hover `--ui-sec-title-color-hover` (미이관 패널은 옛 `.prop-section-title` 10px·muted)
- [ ] 섹션 구분 `.prop-section + .prop-section` 위 1px 선 — 틀 절은 `--ui-sec-divider`(#444)
- [ ] `prop-block-name` 텍스트는 반드시 `block.dataset.layerName || 'DefaultName'`으로 읽어야 함 (하드코딩 금지)

### 4-2. 입력 컴포넌트

- [ ] 색상 행 `.prop-color-row` → 라벨 + 스와치 + hex 입력 3단 구성
- [ ] 스와치 `.prop-color-swatch` → color picker `input[type=color]` 포함
- [ ] 슬라이더+숫자 행 `.prop-row` → `prop-label` + `prop-slider` + `prop-number` 3단
- [ ] 슬라이더 `.prop-slider` → range input
- [ ] 숫자 `.prop-number` → number input, 직접 입력 가능
- [ ] 슬라이더↔숫자 양방향 동기화 필수

### 4-3. 버튼

- [ ] 정렬 버튼 `.prop-align-btn` → left/center/right, active 상태 `.active` 클래스
- [ ] 내보내기 버튼 `.prop-export-btn` → 전체 너비
- [ ] 선택 `.prop-select` → 전체 너비 드롭다운

### 4-4. 변경 이력

- [ ] 슬라이더 `mousedown` → `pushHistory()`
- [ ] 숫자 `change` → `pushHistory()`
- [ ] 값 변경 시 `scheduleAutoSave()` 호출
- [ ] 색상 `input` → 즉시 반영 / `change` → `pushHistory()`

### 4-5. 힌트 텍스트

- [ ] `.prop-hint` → `font-size: var(--ui-fs-10)`, `color: var(--ui-hint-color)`(= `--ui-text-dim`, AA ≥4.5:1 · 옛 `#5a5a5a` 2.4:1 폐기), 안내 문구용 · 패널당 ≤2

---

## 6. 관련 파일

| 파일 | 역할 |
|------|------|
| `js/prop-page.js` | 페이지 설정 패널 |
| `js/prop-section.js` | 섹션 프로퍼티 |
| `js/prop-frame.js` | Frame 프로퍼티 (Auto/Free 통합, window.showSubSectionProperties 담당) |
| `js/prop-subsection.js` | 서브섹션 프로퍼티 — **레거시 파일, prop-frame.js에 완전히 대체됨. 신규 개발 시 사용 금지** |
| `js/prop-text.js` | 텍스트 프로퍼티 |
| `js/prop-asset.js` | 에셋 프로퍼티 |
| `js/prop-gap.js` | Gap 프로퍼티 |
| `js/prop-icon-circle.js` | 아이콘서클 프로퍼티 |
| `js/prop-table.js` | 테이블 프로퍼티 |
| `js/prop-card.js` | 카드 프로퍼티 |
| `js/prop-graph.js` | 그래프 프로퍼티 |
| `js/prop-divider.js` | 구분선 프로퍼티 |
| `js/prop-label-group.js` | 라벨그룹 프로퍼티 |
| `js/prop-row.js` | Row 프로퍼티 |
| `js/prop-layout.js` | Col/레이아웃 프로퍼티 — **Col 컨트롤 삭제됨 (Col 개념 제거)** |
| `js/prop-canvas.js` | 캔버스 프로퍼티 |
| `js/globals.js` | `propPanel` DOM 참조 |
| `css/editor-props.css` | 프로퍼티 패널 스타일 전체 |
