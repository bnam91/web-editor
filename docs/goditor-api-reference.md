# Goditor Window API Reference

CDP 에이전트 및 자동화 스크립트가 에디터를 제어하기 위해 사용하는 `window.*` 함수 레퍼런스.

> **규칙**: 모든 add 함수는 섹션이 선택된 상태에서 호출해야 한다.
> 선택된 섹션이 없으면 toast 알림만 뜨고 아무 일도 일어나지 않는다.

> **검증**: 2026-07-03 add API 18종(text·table·graph·divider·bridge·gap·icon-circle·label-group·step·chat·comparison·canvas·banner02·mockup·laurel·speech-bubble·icon-text·sticker) 격리 인스턴스 CDP 전수 스모크 + 저장/재로드 라운드트립 PASS.

---

## CDP 워커 퀵스타트 (격리 인스턴스 병렬 빌드)

메인 앱(9334)을 건드리지 않고 자기 인스턴스로 빌드하는 표준 절차. 같은 앱 다중 기동 가능(싱글 인스턴스 락 없음) — 격리는 `--user-data-dir` 하나로 충분하며 프로젝트 저장소(`userData/projects`)까지 자동 분리된다.

```bash
cd ~/web-editor
rm -rf /tmp/goditor_93XX && mkdir -p /tmp/goditor_93XX
nohup node_modules/.bin/electron . --enable-logging \
  --remote-debugging-port=93XX "--remote-allow-origins=*" \
  --user-data-dir=/tmp/goditor_93XX admin > /tmp/goditor_93XX/electron.log 2>&1 &
sleep 7 && curl -s http://127.0.0.1:93XX/json/version   # Chrome/... 뜨면 OK
```

- 포트: 9334(메인)·9335·9336(레이아웃 스킬 관례) 피해서 자유 포트 사용.
- zsh 함정: `--remote-allow-origins=*`의 `*`는 반드시 따옴표로 감쌀 것.
- 프로젝트 생성: `projects.html`에서 `Page.navigate`로 `index.html` 이동 후 `await window.createNewProjectTab()` → `window.activeProjectId` 획득.
- ⚠️ **탭 10개 한도**: 한도 도달 시 `createNewProjectTab()`이 토스트만 띄우고 **조용히 no-op**(이전 프로젝트가 활성 유지 → 그 위에 빌드하는 사고). 생성 후 반드시 `activeProjectId`가 바뀌었는지 assert하고, 필요 시 `localStorage.removeItem('web-editor-open-tabs')` 후 리로드로 탭 정리.
- **신규 프로젝트는 padX 72 기본**(2026-07-03부터, 끌리젠 규격). 텍스트는 72px 인셋, asset-block은 자동 풀블리드(음수마진). 구 프로젝트를 열면 저장된 값이 유지된다.
- 저장: `window.triggerAutoSave()` 후 2초 이상 대기(디바운스 1.5s). 빌드 완료본은 `/tmp/goditor_93XX/projects/<id>/`에서 메인 저장소(`~/Library/Application Support/Goya Design Editor/projects/`)로 복사해 이관.
- ⚠️ 하나의 인스턴스에서 여러 프로젝트를 오갈 때는 eval 진입 시 `window.activeProjectId`가 대상 프로젝트인지 가드하고, 빌드+직렬화+저장을 단일 동기 eval로 묶을 것(로드 중 전환 레이스 방지).
- ★⛔**`pages/projects.html` 에서는 에디터 API 가 전부 `undefined` 다**(`addGridBlock`·`updateGridBlock`·`getSelectedSection` …).
  ★「함수가 없다」를 「그 기능이 없다」로 읽지 마라 — **화면을 안 옮긴 것**이다. `index.html` 로 들어가야 생긴다
  (`Page.navigate`, 또는 `New Design` 단추를 진짜 클릭). **먼저 `typeof window.addGridBlock === 'function'` 으로 가드해라.**
- ★⛔**섹션 DOM 클래스는 `.section-block` 이다** — `.ss-section` 이 아니다.
  ★`addSection()` 은 멀쩡히 도는데 셀렉터가 0을 세면 **「안 만들어졌다」로 오독한다**(2026-09-23 실제로 밟음).
  ⇒ 섹션이 섰는지는 **DOM 을 세지 말고 `window.getSelectedSection()` 이 «무엇을 돌려주나»로** 판정해라.
  (모든 `add*` 는 선택된 섹션이 없으면 toast 만 띄우고 `null` 을 돌려준다 — 위 규칙과 같은 자리다.)

### 신규 블록 (2026-07-03, 행 축 2026-09-04 P1) — grid · infocard · innercard

```js
// grid — 「Grid Block」. ★2026-09-05 개명 완료: DOM 정체성도 .grid-block / dataset.type='grid' /
//   새 id 접두 grd_ 다(2026-09-04 P0 때는 라벨만 바뀌고 DOM 은 duo 였다 — 그 문장은 이제 낡았다).
//   옛 저장본의 .duo-block 은 «열 때» migrateGridIdentity() 가 승격한다. ⛔옛 id(duo_…)는 안 바꾼다 — 참조다.
//   window.addDuoBlock/updateDuoBlock/renderDuoBlock/makeDuoBlock/showDuoProperties 는 deprecated 별칭으로 «살아 있다»(제거는 P1).
// 2~4열 × 1~4행 그리드. 좌 수치/우 설명, 좌 이미지/우 텍스트 등 정형 다단은 옛 1행 형태 그대로.
window.addGridBlock({ gap: 32, valign: 'middle', cols: [
  { width: 3, align: 'center', lines: [{ type: 'h1', text: '01', color: '#2d6fe8' }, { type: 'caption', text: 'REASON' }] },
  { width: 7, lines: [{ type: 'h2', text: '헤드라인' }, { type: 'gap', height: 8 }, { type: 'body', text: '본문…' }] },
] })
// 라인 타입: label|h1|h2|h3|body|caption|image({imgSrc,height?,radius?,widthPct?,align?,imgShape?})|gap({height})
// ★image 의 imgShape:'circle'(2026-10-01) = 정원 — 지름=height(없으면 120), widthPct·radius·크롭은 원에선 안 읽는다(ignoredProps 로 돌아온다).
//
// ★★그림 줄(type:'image')의 함정 셋 — 2026-09-23 실기에서 내가 다 밟았다.
// ⑴ ⛔필드 이름은 «imgSrc» 다. `src` 로 주면 ★«ok:true 가 돌아오는데» 화면엔 회색 자리지킴
//    (.grd-img.grd-img-empty)이 뜬다 — «조용히» 틀린다. ⇒ ⛔`ok:true` 를 「들어갔다」로 읽지 마라.
//    판정은 «렌더된 요소의 태그»로 해라: IMG 면 들어간 것, DIV.grd-img-empty 면 src 가 안 먹은 것.
// ⑵ ★`align`('left'|'center'|'right')은 «줄 단위» 정렬이다. 우선순위는 «줄 > 칸 > 왼쪽».
//    ⛔단, `widthPct` 가 100(기본)이면 «반드시» 안 움직인다 — 꽉 찬 그림은 움직일 데가 없다(의도).
//    ⇒ 정렬을 시험하려면 «먼저 widthPct 를 100 미만»으로 줘라. 안 그러면 멀쩡한 것을 고장으로 읽는다.
//    실측(2026-09-23, 칸 폭 138.4px · widthPct 40): 없음 41.5/41.5 · left 0/83 · center 41.5/41.5 ·
//    right 83/0 · widthPct 100+right 0/0(제자리).
// ⑶ ⛔`imgSrc` 는 length ≤ GRID_IMG_MAX_CHARS 다. 큰 data: URI 는 3번째 인자 `{ trusted: true }` 가 필요하다.
// 수정(기존, 계속 동작): updateGridBlock(id, { patchCol: { index: 1, lines: [...] } } | { cols } | { gap } | { valign })

// ★2026-09-04 P1 — 행 축(R2 모델, PLAN-gridblock.md §3-A).
//   ~~[폐기 · T-178 2026-09-23] 「cols[c] = «행 0» 콘텐츠(단일 진실원)」 · 「저장은 dataset.cells에
//     «행0을 뺀» 나머지만」~~  ⇒ 아래가 지금의 사실이다.
//   · cols[c].lines            = «행 0 의 줄 내용»(단일 진실원 — 여기는 안 바뀌었다)
//   · cols[c] 의 꾸밈 5개       = 그 «열의 기본값»(자기 값 없는 칸이 모든 행에서 따른다)
//   · dataset.cells            = «행 0 포함 전체 rows×cols». cells[0][c] 는 「행 0 «그 칸»의 꾸밈」.
//     ⛔cells[0][*] 에는 `lines` 키가 «절대» 없다(행 0 의 줄은 cols[c].lines 하나뿐).
//   · rows(px 최소높이, 'auto' 허용). rows 를 안 주면 옛 1행 그리드와 byte-identical.
//   · ★rows[].height = «내용 높이»(칸 위아래 여백 cellPadY 뺀 몫). 화면 행 = height + 2×cellPadY — 우측 패널은 그 «화면 높이»를 보이고 받는다(⑦-A · 2026-11-13).
//   ⚠️저장 포맷이 바뀌었다 — T-178 «이전» 저장본의 dataset.cells(행 1~)는 한 행 위로 읽힌다.
//     마이그레이션은 범위 밖(현빈 승인).
window.addGridBlock({
  cols: [{ width: 1 }, { width: 1 }],
  rows: [{ height: 'auto' }, { height: 200 }],           // 없으면 1행(옛 duo 파일과 동일)
  cells: [                                                // 선택 — 행0 포함 전체
    [{ lines: [{ type: 'h2', text: 'R0C0' }] }, { lines: [{ type: 'h2', text: 'R0C1' }] }],
    [{ lines: [{ type: 'body', text: 'R1C0' }] }, { lines: [{ type: 'body', text: 'R1C1' }] }],
  ],
})
// 수정: updateGridBlock(id, partial) — 구조 필드(cols|patchCol|cells|patchCell)는 «한 번에 하나만», rows/gap/valign은 자유 결합.
//   ~~[폐기 · T-178 2026-09-23] 「patchCell({r,c,...}) — r===0 은 patchCol과 동치(행0=cols, 단일 진실원).
//     r≥1 은 dataset.cells(추가행)에 merge.」~~  그 «동치»가 T-178 의 병이었다(행 0 칸에 준 꾸밈이
//     열 기본값이 되어 아래 행까지 칠했다). 지금은 이렇게 갈린다:
//   patchCell({r,c,bg})   = 「그 «칸»만」          → dataset.cells[r][c]  (모든 행에서 같다)
//   patchCol({index,bg})  = 그 열의 «기본값»       → dataset.cols[index]
//   patchCell({r:0,c,lines}) = 행 0 의 «줄 내용»   → dataset.cols[c].lines (단일 진실원)
//   ★한 호출에 꾸밈과 lines 를 섞어 주면 dataset «두 키»가 같이 나온다 — 둘 다 정상 반영된다.
//   ★값이 null(또는 undefined)이면 그 «키를 지운다» = 열 기본값으로 되돌림.
//     ⛔0 과 '' 는 지움이 «아니다» — 값이다(0 = 0 으로 강제 · '' = 강제로 없앰).
//     JSON(MCP·IPC)은 undefined 를 못 실으므로 그 길에서는 null 을 써라.
updateGridBlock(id, { rows: [{ height: 'auto' }, { height: 120 }, { height: 'auto' }] })  // 1행→3행으로 확장
updateGridBlock(id, { patchCell: { r: 2, c: 0, lines: [{ type: 'body', text: '새 셀 내용' }] } })  // 셀 통째 교체
updateGridBlock(id, { patchCell: { r: 0, c: 0, lineIndex: 1, text: '한 줄만' } })                    // ★한 줄만 patch(캔버스 인라인 편집도 이 경로)
// ★UI(P1.5, 2026-09-05 반영): 그리드 글자는 «캔버스에서 줄을 더블클릭»해 고친다(blur/Escape/딴 곳 클릭에서 커밋).
//   우측 패널의 「Column N」 텍스트 입력 절은 «삭제»됐다 — 패널은 이제 간격·비율·정렬·행 높이만 다룬다.
//   인라인 편집의 커밋 경로도 아래 patchCell{r,c,lineIndex,text} 하나뿐이다(dataset 직접 수정 없음).
// ★캔버스 주소(현빈 2026-09-04 지시): 렌더된 .grd-line/.grd-gap/.grd-img
//   등 각 «최상위 라인» 요소에 data-r/data-c/data-line 이 심겨 있다(중첩 그리드/graph 내부는 아직 미주소화).
//   ⛔하위 클래스는 «스냅샷»이다 — 저장본에 옛 duo-line/duo-col 이 남아 있어도 열 때 renderGridBlock 이 다시 그린다.
//   이 좌표로 patchCell({r,c,lineIndex,...})를 호출하면 그 줄 하나만 바뀐다(셀의 다른 줄·다른 필드는 보존).
// ⛔열은 가중치(fr, width — px 아님) · 행만 px 최소높이(minmax(px,auto))다.
// ★열 하한은 «1» 이다 — `MIN_COLS = 1, MAX_COLS = 4`(grid-block.js). 2026-09-05 현빈 지시로 2→1 로 뒤집혔다.
//   ⛔이 줄은 그 전까지 「열 하한은 2 그대로(1열 그리드는 없음)」라고 적혀 있었다 — 2026-09-23 실측으로 정정.
// ⛔MCP 등록(add_grid_block/update_grid_block, BLOCK_TYPES) = 현빈 지시로 «보류»(2026-09-04). window.* 함수만
//   존재한다 — main/claude-pm/ 아래는 이번 P1에서 건드리지 않았다(홈페이지 개발자문서 격차 정리가 먼저).
//   ★등록이 풀리는 날 BLOCK_TYPES 에 «2행» 이 필요하다: {type:'grid',pfx:'grd_'} + {type:'grid',pfx:'duo_'}.
//   승격이 id 를 안 바꾸므로 옛 블록은 class=grid-block + id=duo_ 조합으로 «영구히» 남는다(정상이다).

// infocard — 스탯/가격/리뷰 카드. 별칭 3종이 variant 프리셋
window.addCountupBlock({ data: { stats: [        // ★정적 최종값 빅넘버(애니 없음), N개 가로 배치
  { value: '1위', label: '네이버 도마' }, { value: '12,000', unit: '+', label: '누적 판매' }, { value: '4.9', label: '평점' } ] } })
window.addCountupBlock({ data: { value: '1,260', unit: '개', label: '누적 판매', caption: '※ 2026-06 기준' } }) // 단일 스탯
window.addPriceCardBlock({ bg: '#f7f7f4', radius: 16, padding: 32,
  data: { label: '최종 혜택가', originalPrice: '39,900', price: '29,900', discountPct: '25%', extras: ['적립 2%', '무료배송'] } })
window.addReviewCardBlock({ bg: '#ffffff', radius: 12, padding: 28,
  data: { stars: 5, author: 'kim****', body: '리뷰 본문', date: '2026.06' } })
// 수정: updateInfoCardBlock(id, { data: { stars: 4 } } | { variant } | 스타일 키)

// innercard — 범용 인너카드(섹션 bg 무관 카드 컨테이너 + 텍스트 스택). 다크 위 흰카드·보증카드·후기 인용 전부 이걸로
window.addInnerCardBlock({ bg: '#ffffff', radius: 16, padding: 44, align: 'center', lines: [
  { type: 'h2', text: '무단 도용을 금지합니다', color: '#222222' },
  { type: 'body', text: '본문…', color: '#555555', marginTop: 12 } ] })
window.addInnerCardBlock({ bg: '#ededed', padding: 56, align: 'center', lines: [   // 보증카드
  { type: 'h1', text: '제품 고장 시 100% 환불', fontSize: 52, color: '#171717' }, { type: 'caption', text: '- 대표 올림 -', marginTop: 20 } ] })
window.addInnerCardBlock({ shadow: 'soft', accentBar: { width: 5, color: '#c8f550' }, lines: [ /* 후기 인용 */ ] })
// 옵션: bg/radius/padding/align/shadow(none|soft|strong)/width(0=100%)/border{width,color}/accentBar{width,color}
// 수정: updateInnerCardBlock(id, { patchLine: { index, text } } | { lines } | 스타일 키)
```

### comparison 컬럼 상단 이미지 슬롯 (kitou 23.gif류)

rows 아이템은 문자열 또는 `{type:'image', imgSrc, imgFit}` — 각 컬럼 `rows[0]`을 이미지로 주면 제품컷 2장 + featured 비교표가 한 블록으로 조립된다(2026-07-03 렌더 검증).

```js
window.addComparisonBlock({ featured: 1, cols: [
  { title: '일반 도마', rows: [{ type: 'image', imgSrc: '…' }, '녹슮', '얇음'] },
  { title: '키토우',   rows: [{ type: 'image', imgSrc: '…' }, '무녹', '통판'] } ] })
```

### 그리드 레시피 — 아이콘그리드·사이즈/가격표·리스트카드 (2026-07-03)

전부 **canvas-block Simple Card Mode**로 조립한다(신규 블록 불필요). gridRows 상한 20(구 4), cards 상한 64.

```js
// (a) 아이콘 그리드 3열 — 원형 아이콘 + 제목 + 캡션 (BL-CDZ-05/BOL-02/014)
window.addCanvasBlock({ cardMode:'simple', gridCols:3, gridRows:2,
  imgShape:'circle', iconMode:true, iconScale:46, cardGap:16,
  labelPos:'bottom', textAlign:'center',
  cards:[ { icon:{svg:'<svg …>…</svg>'}, iconBg:'#eef2ff', title:'위생', desc:'열탕소독 가능' }, /* ×6 */ ] })

// (b) 사이즈/가격표 그리드 — 썸네일+치수+가격 34셀 (BL-CDZ-07)
window.addCanvasBlock({ cardMode:'simple', gridCols:2, gridRows:17,
  imgRatio:60, labelPos:'bottom',
  cards:[ { imgSrc:'…', title:'300×200×15', desc:'29,000원' }, /* ×34 */ ] })

// (c) 리스트카드 — 체크마크 + 텍스트 행 (BL-CDZ-08)
window.addCanvasBlock({ cardMode:'simple', gridCols:1, gridRows:5,
  cardOrient:'landscape', imgRatio:15, iconMode:true, iconColor:'#2ecc71',
  cards:[ { icon:{svg:'<svg…체크…>'}, title:'이런 분께 추천', desc:'' }, /* ×5 */ ] })
```

- 셀 채움/부분수정은 `updateCanvasBlock(blockId, { patchCards:[{index, …}] })`.
- 아이콘 SVG는 `add_iconify_block`이 쓰는 api.iconify.design에서 가져오거나 인라인 SVG 직접 주입.

### 모션/GIF 섹션 (2026-07-03 검증)

**애니메이션 GIF는 파이프라인 전 구간에서 이미 동작한다** — 대표프레임 정지컷으로 대체하지 말고 **원본 GIF를 그대로 삽입**하라.

```js
window.addAssetBlock('standard');
const ab = document.querySelector('.section-block:last-of-type .asset-block');
window.setAssetImageFromSrc(ab, 'data:image/gif;base64,...');   // 원본 GIF dataURI
```

- 에디터 `<img>`가 GIF를 네이티브 재생하고, 블록에 `data-motion="gif"` 마커 + 우상단 GIF 배지가 자동 표시된다.
- 저장 시 외부화도 `.gif` 바이트/확장자를 그대로 보존(`goya-asset://…/<hash>.gif`), 재인코딩 없음.
- **HTML export = 애니 유지**(base64 재인라인). **PNG/JPG 섹션 export = 정지 1프레임**(속성상 당연). 섹션 export 포맷에 **"GIF (애니메이션)"** 옵션이 이미 있어 애니 GIF로도 내보낼 수 있다.
- 워커 판별: `document.querySelectorAll('.asset-block[data-motion="gif"]')`.
- ⚠️ **카운터/숫자 GIF 예외(현빈 확정 2026-07-03)**: 숫자가 올라가는 카운트업류 GIF는 모션 직삽입 대상이 **아니다** — 대표프레임은 잉크밀도가 아니라 ★**마지막 프레임(최고값)**이며, 그 최종값을 `addCountupBlock`(정적 빅넘버 스탯)으로 조립하는 것이 정답.

---

## 세션 초기화

```js
// 1. 섹션 생성
window.addSection()
window.addSection({ skipDefaultBlock: true })  // 빈 섹션 (기본 h2+asset 없음)

// 2. (다열 레이아웃의 경우) Canvas 블록 생성  ※ addNewGridBlock은 삭제됨(2026-09-04, 이전엔 봉인/SEALED)
window.addCanvasBlock({ cardMode: 'simple', gridCols: 2, gridRows: 1 })

// 3. 블록 추가
window.addTextBlock('h1', { content: '제목', align: 'center' })

// 4. 저장
window.triggerAutoSave()
```

---

## 섹션

### `window.addSection(opts?)`

새 섹션을 캔버스에 추가한다. 현재 선택된 섹션 다음에 삽입된다.

```js
window.addSection()
window.addSection({ skipDefaultBlock: true })
window.addSection({ skipDefaultBlock: true, paddingX: 80 })
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `skipDefaultBlock` | boolean | `false` | `true`이면 기본 h2+asset 블록 없이 빈 섹션 생성 |
| `bg` | hex | `undefined` | 섹션 배경색. 생략 시 투명(캔버스 배경색 노출) |
| `paddingX` | number (px) | `undefined` | 섹션 콘텐츠 좌우 여백. `.section-inner`에 `padding-left/right` 적용. 생략 시 기본 CSS 값 유지 |
| `paddingY` | number (px) | `100` | 섹션 상단·하단 gap 높이. `skipDefaultBlock: true` 일 때 자동 생성되는 두 gap 블록의 높이로 사용. `0`이면 gap 없음 (풀블리드 sub-section에 사용) |

**paddingX 저장/로드**: `.section-inner` 요소의 `dataset.paddingX`에 기록 → 재로드 시 자동 복원.

---

### `window.setSectionBg(sectionEl, color)`

섹션 배경색을 설정한다. 생성 후 별도로 호출하거나, `addSection` 내 `bg` 옵션 대신 사용 가능.

```js
// 현재 선택된 섹션에 배경색 적용
const sec = window.getSelectedSection()
window.setSectionBg(sec, '#1565C0')

// id로 지정
window.setSectionBg('sec_abc123', '#f5f5f5')

// 배경색 제거 (투명으로)
window.setSectionBg(sec, '')
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `sectionEl` | HTMLElement \| string | `.section-block` 요소 또는 섹션 id |
| `color` | hex string | 색상. `''` 또는 `null`이면 배경색 제거 |

**저장/로드**: `dataset.bg`에 함께 기록되어 재로드 시 자동 복원됨.

---

### `window.deleteSection(secIdOrEl)`

섹션을 삭제한다. id 문자열 또는 요소를 받는다.

```js
// id로 삭제
window.deleteSection('sec_abc123')

// 요소로 삭제
const sec = window.getSelectedSection()
window.deleteSection(sec)

// 여러 섹션 일괄 삭제
['sec_abc', 'sec_def', 'sec_ghi'].forEach(id => window.deleteSection(id))
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `secIdOrEl` | HTMLElement \| string | `.section-block` 요소 또는 섹션 id |

**반환값**: 삭제 성공 시 `true`, 유효하지 않은 섹션이면 `false`.

---

## NewGrid 제어

### `window.addNewGridBlock(cols?, rows?, opts?)` — **삭제됨 (2026-09-04, 이전엔 DEPRECATED / SEALED 2026-06-08)**

> **삭제됨**: `addNewGridBlock`은 2026-06-08부터 호출이 차단된 봉인 스텁이었고(인자 무시, `console.warn` + 토스트 후 `null` 반환), 2026-09-04 P0 정리에서 호출처 0건을 확인 후 함수 정의 자체를 삭제했다. **지금은 `window.addNewGridBlock`이 `undefined`다** — 호출하면 `TypeError`. multi-col 이미지 비교/그리드는 `window.addCanvasBlock`(자유배치) 또는 `addCanvasBlock({ cardMode: 'simple', gridCols, gridRows })`(카드 그리드)로 대체한다. PM/MCP 도구 등록 금지.

```js
// 삭제됨 — 함수 자체가 없다(TypeError):
window.addNewGridBlock(2)     // → TypeError: window.addNewGridBlock is not a function

// 대체:
window.addCanvasBlock({ cardMode: 'simple', gridCols: 2, gridRows: 1, cards: [ /* ... */ ] })
```

> **stack-fallback 참고**: 봉인 이전 버전은 빈 그리드 프레임을 생성하고 `window._activeFrame`에 설정했으나, 현재는 어떤 프레임도 만들지 않는다. 따라서 호출자는 반환값(`null`)을 반드시 확인해야 하며, 레이아웃은 섹션 stack flow로 폴백된다. (`activateCol`도 함께 삭제됨)

---

## 블록 추가

### `window.addTextBlock(style, opts?)`

텍스트 블록을 추가한다.

> **참고**: 모든 텍스트 블록은 자동으로 `frame-block[data-text-frame='true']` 컨테이너 안에 래핑됩니다. 이 wrapper는 레이어 패널에서 투명하게 처리되며(text-block이 직접 표시됨), 클릭 시 text-block이 선택됩니다.

```js
window.addTextBlock('h1')
window.addTextBlock('h1', { content: '제품명', align: 'center' })
window.addTextBlock('body', { content: '상세 설명입니다.' })
window.addTextBlock('h1', { content: '제목', paddingX: 60 })
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `style` | string | `h1` `h2` `h3` `body` `caption` `label` |

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `content` | string | placeholder | 텍스트 초기값. 빈 문자열이면 placeholder 유지. `\n` 포함 시 줄바꿈 렌더링 (`white-space: pre-wrap` 자동 적용) |
| `align` | string | 섹션 정렬 상속 | `left` `center` `right` |
| `color` | hex | — | 텍스트 색상 (예: `'#ffffff'`) |
| `fontSize` | number (px) | — | 폰트 크기. 2열 col처럼 공간이 좁을 때 h1 기본값(104px)을 줄이는 용도 |
| `paddingX` | number (px) | — | 블록 좌우 여백. `.row` 요소(`.text-block`의 부모)에 `padding-left/right` 적용. `dataset.paddingX`에 저장 |
| `fontFamily` | string | Pretendard | CSS font-family 문자열(예: `'monospace'`, `"'Noto Serif KR', serif"`). 폰트픽커와 동일하게 `dataset.rawFont` 병기 |
| `fontWeight` | number\|string | — | `100`~`900` \| `bold` \| `normal` |
| `strokeWidth` / `strokeColor` | number(px) / color | — | `-webkit-text-stroke` 외곽선(+`paint-order:stroke fill`). **아웃라인 전용 텍스트(고스트 넘버럴)** = `color:'transparent'` + `strokeWidth:2, strokeColor:'#8a8f84'` |
| `x` | number (px) | — | **freeLayout Frame 전용** — text-frame의 `left` 절대좌표. 지정 시 자동 스택 대신 고정 위치 사용. `dataset.offsetX`에 저장 |
| `y` | number (px) | — | **freeLayout Frame 전용** — text-frame의 `top` 절대좌표. 지정 시 자동 스택 대신 고정 위치 사용. `dataset.offsetY`에 저장 |
| `width` | number (px) | — | **freeLayout Frame 전용** — text-frame의 너비. 미지정 시 `100%` |

**style 용도:**

| style | 설명 |
|-------|------|
| `h1` | 메인 헤드라인 (가장 큰 텍스트) |
| `h2` | 서브 헤드라인 |
| `h3` | 항목 제목 |
| `body` | 본문 설명 |
| `caption` | 이미지 하단 부연 설명, 주석 |
| `label` | 태그형 짧은 분류 텍스트 |

---

### `window.addAssetBlock(preset?, opts?)`

이미지 블록을 추가한다.

```js
window.addAssetBlock()
window.addAssetBlock('square')
window.addAssetBlock('tall')
window.addAssetBlock('wide', { paddingX: 215 })  // asset 실질 너비 = 860 - 2×215 = 430px
```

**preset 목록**

| preset | 크기 | 용도 |
|--------|------|------|
| `'standard'` (기본) | 780px 높이 | 일반 제품 이미지 |
| `'square'` | 860×860px | 정사각형 이미지 |
| `'tall'` | 1032px 높이 | 세로 긴 이미지 (2:3) |
| `'wide'` | 575px 높이 | 가로 배너 (16:9) |
| `'logo'` | 200×64px | 브랜드 로고, 인증 마크 |

**opts 옵션**

| 옵션 | 타입 | 기본 | 설명 |
|------|------|------|------|
| `paddingX` | number (px) | — | asset 블록 row의 좌우 padding. 섹션 paddingX와 독립적으로 동작. `dataset.paddingX`에 저장 → 재로드 시 자동 복원 |
| `width` | number (px) | — | asset-block 너비 직접 지정. **freeLayout Frame** 에서는 absolute 배치 너비로도 사용됨 |
| `height` | number (px) | — | asset-block 높이 직접 지정 |
| `x` | number (px) | — | **freeLayout Frame 전용** — asset-block의 `left` 절대좌표. 지정 시 자동 스택 대신 고정 위치 사용. `dataset.offsetX`에 저장 |
| `y` | number (px) | — | **freeLayout Frame 전용** — asset-block의 `top` 절대좌표. 지정 시 자동 스택 대신 고정 위치 사용. `dataset.offsetY`에 저장 |

---

### `window.addPresetRow(type)`

이미지 레이아웃 **프리셋 row**를 추가한다. `addAssetBlock`이 단일 에셋이라면, 이쪽은 *열 구성이 정해진* 다중 레이아웃이다.

> **MCP 연동**: PM의 MCP 도구 `add_asset_block` / `build_basic_section`이 내부적으로 이 함수를 호출한다 (프리셋 값도 `img1`/`img2`/`img3`/`text-img` 동일). 따라서 PM이 만드는 에셋 자리 = `addPresetRow` 결과물이다.

```js
window.addPresetRow('img1')      // 단일 풀폭 이미지
window.addPresetRow('img2')      // 2분할
window.addPresetRow('img3')      // 3분할
window.addPresetRow('text-img')  // 좌 텍스트 + 우 이미지
```

| type | 레이아웃 | 구성 |
|------|---------|------|
| `'img1'` (기본) | stack, 1열 100% | 단일 에셋 1개 |
| `'img2'` | flex 1:1 | 에셋 2개 (각 height 390px) |
| `'img3'` | flex 1:1:1 | 에셋 3개 (각 height 300px) |
| `'text-img'` | flex 1:1 | 좌: `body` 텍스트 블록 / 우: 에셋 1개 |

**동작**: 선택된 섹션의 선택 블록 뒤에 삽입(`insertAfterSelected`) → `pushHistory`(undo 1단위) → 첫 asset-block 자동 선택(이미지 업로드 유도). 활성 섹션 없으면 `showNoSelectionHint()` 후 no-op.

> `addAssetBlock`(`standard`/`square`/`tall`/`wide`/`logo`)과 프리셋 어휘가 **다르다** — 단일 에셋 크기 프리셋은 `addAssetBlock`, 다중/혼합 레이아웃은 `addPresetRow`.

---

### `window.addGapBlock(height?)`

빈 공간(여백) 블록을 추가한다.

```js
window.addGapBlock()       // 기본 높이
window.addGapBlock(40)     // 40px
window.addGapBlock(100)    // 100px
```

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| `height` | number (px) | `40` | 여백 높이 |

---

### `window.addDividerBlock(opts?)`

구분선 블록을 추가한다.

```js
window.addDividerBlock()
window.addDividerBlock({ color: '#e0e0e0', lineStyle: 'dashed', weight: 2 })
// 페이스라인(눈금 레일 + 강조 마커) — km 스플릿 레일 등 연결 데코
window.addDividerBlock({ lineStyle: 'tick', color: '#b9bdb4', weight: 2,
  tickGap: 28, tickHeight: 14, markerPos: 62, markerColor: '#c8f550' })
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `color` | hex | `'#cccccc'` | 선 색상 |
| `lineStyle` | string | `'solid'` | `solid` `dashed` `dotted` `tick`(눈금 레일) |
| `weight` | number (px) | `1` | 선 두께(tick에선 눈금 두께) |
| `tickGap` / `tickHeight` | number (px) | 24 / 12 | tick 전용 — 눈금 간격/높이 |
| `markerPos` | number (0~100) | — | tick 전용 — 레일 위 강조 마커 위치(%). 생략 시 마커 없음 |
| `markerColor` / `markerSize` | color / px | `#2d6fe8` / 10 | 마커 색/지름 |

---

### `window.addIconCircleBlock(opts?)`

원형 아이콘 블록을 추가한다.

```js
window.addIconCircleBlock()
window.addIconCircleBlock({ size: 180, bgColor: '#f0f0f0' })
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `size` | number (px, **지름**) | `240` | 원 크기 |
| `bgColor` | hex | `'#e8e8e8'` | 원 배경색 |

---

### `window.addLabelGroupBlock(opts?)`

라벨 그룹(태그 묶음) 블록을 추가한다.

```js
window.addLabelGroupBlock()
window.addLabelGroupBlock({ labels: ['방수', '충격흡수', 'UV차단'] })
window.addLabelGroupBlock({ labels: ['태그1', '태그2'], shape: 'circle' })
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `labels` | string[] | `['Tag', 'Tag', 'Tag']` | 라벨 텍스트 배열 |
| `shape` | `'pill'` \| `'circle'` | `'pill'` | `'pill'`: 직사각형(기본), `'circle'`: 원형 (100×100px, border-radius 50%) |

---

### `window.addTableBlock(opts?)`

표 블록을 추가한다.

```js
window.addTableBlock()
window.addTableBlock({ showHeader: false, cellAlign: 'left' })
// 데이터 주입 — headers가 열 수를, rows가 행을 결정한다 (기본 2열×7행 대체)
window.addTableBlock({
  showHeader: true, cellAlign: 'left',
  headers: ['항목', 'A사', '우리'],
  rows: [['가격', '9,900', '12,900'], ['보증', 'X', '1년']]
})
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `showHeader` | boolean | `true` | 헤더 행 표시 여부 |
| `cellAlign` | string | `'center'` | `left` `center` `right` |
| `headers` | string[] | — | 헤더 셀 텍스트. 배열 길이 = 열 수 |
| `rows` | string[][] | — | 본문 행 데이터(행×열). 지정 시 기본 7행을 대체 |
| `cols` | number | — | 빈 그리드 열 수(1~32). headers 있으면 무시 |
| `rowCount` | number | — | 빈 그리드 행 수(1~500). rows 있으면 무시 |
| `textColor` / `lineColor` / `headerBg` | color | 토큰 | 셀 텍스트/선/헤더 배경색 |
| `highlightCol` | number | — | 강조할 논리 열 index(0-base). 비교표 "우리 열" 강조 |
| `highlightBg` / `highlightFg` | color | `#fff3d1` / 자동 | 강조 열 배경/글자색. fg 미지정 시 bg 휘도로 대비색 자동 |

> **다크 섹션 테마어웨어(2026-07-03)**: 어두운 배경(휘도<0.45) 섹션에 색 옵션 없이 삽입하면 textColor `#e8e8e8`·lineColor `#555`·headerBg `#333`이 자동 적용된다(구버전은 #222 고정이라 다크에서 안 보였음). `updateTableBlock`도 `highlightCol`(null=해제)/`highlightBg`/`highlightFg`를 지원하며 headers/rows 재주입 시 하이라이트가 자동 재적용된다.
>
> **표 폭 노트(BL-BOL-06)**: 표는 섹션 padX 인셋 안의 일반 플로우 블록이다(풀블리드 아님). 텍스트보다 넓어 보이면 `tablePadX`(0~120)로 표 내부 좌우 패딩을 추가하라.

---

### `window.addCardBlock(count?, opts?)` — **DEPRECATED → `addCanvasBlock({ cardMode: 'simple' })`**

> **폐기됨**: 구 `cdb` 카드 블록(`window.addCardBlock`)은 코드에서 제거되었다. 카드는 canvas-block의 Simple Card Mode로 통합되었으므로 `window.addCanvasBlock({ cardMode: 'simple', ... })`를 사용한다. (아래 `window.addCanvasBlock` 참조)

```js
// 구 (사용 금지):
// window.addCardBlock(2, { bgColor: '#ffffff', radius: 8 })

// 신규:
window.addCanvasBlock({
  cardMode: 'simple',
  gridCols: 2, gridRows: 1,
  cards: [ { title: '카드1', desc: '', imgSrc: '', cellBg: '#ffffff' },
           { title: '카드2', desc: '', imgSrc: '', cellBg: '#ffffff' } ],
  radius: 8,
})
```

---

### `window.addGraphBlock(opts?)`

그래프 블록을 추가한다.

```js
window.addGraphBlock()
window.addGraphBlock({
  chartType: 'bar-v',
  items: [
    { label: '기능A', value: 90 },
    { label: '기능B', value: 75 },
    { label: '기능C', value: 60 }
  ]
})
```

```js
// 온도 곡선(temp-curve): 곡선 보간 + 면 채우기
window.addGraphBlock({ chartType: 'line', smooth: true, fillArea: true,
  lineColor: '#e74c3c', fillColor: '#e74c3c', fillAlpha: 0.15,
  items: [{ label: '0분', value: 100 }, { label: '10분', value: 55 }, { label: '30분', value: 30 }] })
// 비교 막대(자사 vs 경쟁): 2시리즈 + 범례
window.addGraphBlock({ chartType: 'bar-pair', seriesA: '우리', seriesB: 'A사',
  barColor: '#2d6fe8', barColor2: '#c9c9c9',
  items: [{ label: '보온력', value: 95, value2: 60 }, { label: '세척', value: 85, value2: 70 }] })
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `chartType` | string | `'bar-v'` | `bar-v` `bar-h` `line` `bar-pair`(2시리즈 비교) `pie`(원형). `donut` 은 옛 별칭(= `pie` + `pieDonut`) — 계속 받는다 |
| `pieDonut` | boolean | `false` | pie 전용 — 가운데를 뚫어 도너츠로(1013t1C1) |
| `pieHole` | number | 55 | 도너츠 전용 — 가운데 구멍 크기(바깥 반지름 대비 %, 20~80) |
| `pieStart` / `pieGap` | number | 0 / 10 | pie 전용 — 시작 각도(도 · 12시 = 0 · 시계 방향 · 0~359) / 조각 사이 틈(viewBox 1000 단위 · 0~40) |
| `pieRank` / `pieName` | boolean | `false` | pie 전용 — 조각 안에 순위 배지(「1위」…) / 항목 이름을 넣는다 |
| `dropShadow` | string | — | pie 전용 — `soft` / `strong`(그 밖은 무시) |
| `items` | `{ label, value, value2? }[]` | 5개 샘플 | `value2`는 bar-pair 전용(시리즈 B). 빈 배열이면 기본값 사용 |
| `smooth` | boolean | `false` | line 전용 — Catmull-Rom 곡선 보간(온도 곡선) |
| `fillArea` / `fillAlpha` / `fillColor` | bool / 0~1 / color | — | line 면 채우기 |
| `lineColor` / `barColor` / `barColor2` | color | 프리셋 | 선/시리즈A/시리즈B 색 |
| `seriesA` / `seriesB` | string | — | bar-pair 범례 이름(지정 시 범례 표시) |
| `chartHeight` / `labelSize` / `strokeWidth` / `pointRadius` | number | 240/20/3/5 | 크기 계열 |
| `barShape` / `fillMax` | string / number | — / 100 | bar-v 전용 — 막대를 내장 실루엣(`person` `bottle` `drop`)으로 · 채움 분모. 사용자 SVG 는 아래 `setGraphShape` |

#### 원형 · 도너츠 (1013t1C — `js/graph-pie-geom.js` · `js/drag-utils.js` `_renderPie`)

유형은 `pie` 하나다. 아래 키가 «하나도 없으면» 그림은 1012 판과 바이트가 같다(옛 저장본 무변). 한도는 전부 `GRAPH_LIMITS`(`js/graph-limits.js`).

| dataset 키 | 값 | 뜻 |
|------------|----|----|
| `chartType` | `pie` (`donut` = 옛 별칭) | 옛 `donut` 은 읽을 때 `pie` + `pieDonut` 로 본다. 패널의 유형 버튼·도너츠 토글을 만질 때만 `pie` + `pieDonut` 로 옮겨 쓴다(열기만 해서는 안 바뀐다) |
| `pieDonut` | `'1'` / 없음 | 도너츠(가운데를 실제로 뚫는다). 끄면 키 삭제 — `pieHole` 은 남는다 |
| `pieHole` | 20~80 (없음 = 55) | 구멍 크기(바깥 반지름 대비 %). 도너츠일 때만 읽는다 |
| `pieGap` | 0~40 (없음 = 10) | 조각 사이 틈(viewBox 1000 단위). 0 = 맞닿는다 |
| `pieStart` | 0~359 (없음 = 0) | 첫 조각의 시작 각도(도 · 12시 = 0 · 시계 방향). 범례 순서·% 는 안 바뀐다 |
| `pieRank` / `pieName` | `'1'` / 없음 | 조각 안 라벨 — 순위 배지(「n위」 · 값 내림차순 · 동률은 같은 순위) / 항목 이름. 둘 다 없으면 덧층(`.grb-pie-tags`) 자체가 없다 |
| `dropShadow` | `soft` / `strong` / 없음 | 그림자(`.grb-pie-svg` 의 CSS `filter: drop-shadow` — 확대블럭과 같은 값). 다른 유형에선 죽은 키 |
| `items[i].pieGrow` | 1~30 (없음 = 0) | 그 조각만 바깥 반지름을 % 만큼 키운다(구멍은 그대로). viewBox 가 대칭으로 넓어져 나머지가 화면에서 조금 작아진다 |
| `items[i].piePull` | 1~30 (없음 = 0) | 그 조각을 이등분각 방향으로 바깥 반지름의 % 만큼 밀어낸다(path 의 `transform` · `d` 는 그대로). viewBox 는 크기와 같은 길로 넓어진다 |
| `items[i].pieTag` | `'on'` / `'off'` / 없음 | 그 조각의 라벨 — 항상 / 숨김 / 자동. 자동은 조각이 좁으면(현 < `PIE_TAG_MIN_CHORD` 또는 고리 두께 < `PIE_TAG_MIN_RADIAL`) 숨기고, 그려진 글자를 재서 제 조각 안에 안 들면 줄바꿈(이름 `PIE_TAG_NAME_LINES` 2줄까지) → 글자 줄이기(`pieTagFontSizes(라벨 크기)` · `LABEL_SIZE_MIN` 8 위 · 키우지 않는다) → 이름 숨김 → 라벨 숨김 순으로 밟는다. `'on'` 은 안 숨기고 가장 작은 글자에서 이름을 2줄 말줄임으로 자른다(잰 결과는 인라인 변수 `--grb-pie-tag-*`(`-fs` = 줄인 글자 크기 포함) · `--grb-pie-name-*` — 저장에 안 실린다). 좁아서 숨겨진 이름 수 = `window.grbPieHiddenNames(block)` · 다시 잴 때마다 블럭에서 `grb-pie-fit` 이벤트 |

- 조각별 키 셋은 항목을 다시 써도 남는다(패널 `syncItems` · `GRAPH_SHAPE.carryItemExtras` — `updateGraphBlock({ items })` 포함).
- 조각 고르기: 선택된 블럭의 조각을 누르면 그 조각에 표식 `grb-pie-cell-selected`(저장·내보내기에서 걷힌다)가 붙고 패널에 Slice 절이 선다. `window.grbPieSelect(block, i | null)` · `window.grbPieSelected(block)` · `window.grbPieSliceIndexAt(target, block)`.
- 조각 안 라벨의 글자 톤은 조각 색에 맞춰 자동이다(인라인 변수 `--grb-seg-fg` · `--grb-pie-rank-ink` — 저장에 안 실린다). 직접 지정하는 키는 없다.
- 순수 함수: `GRAPH_PIE_GEOM.piePaths(values, holePct, gap, { start, grow, pull })` → `{ paths, shares, angles, mids, outer, offsets, extent, … }` · `pieRanks(values)` · `pieTagRoom(geo)` → `[{ boxes: [{ w, h }], best, fits(w, h) }]`(그 자리에서 라벨이 쓸 수 있는 사각형 · viewBox 단위) · `pieTagPlan(geo, { tags })` → `[{ x, y, show }]` · `pieTagFontSizes(labelSize)` → `[20, 17, 14, 11, 8]`(라벨이 써 보는 글자 크기 · 큰 것부터) · `piePercents(values)`.
- ⚠️`updateGraphBlock` 의 `chartType` 과 MCP 스키마는 아직 `bar-v` `bar-h` `line` 만 받는다(원형으로 «바꾸는» 길은 패널·`addGraphBlock` 뿐). 피그마 JSON 은 위 키를 싣지만 렌더러는 아직 안 읽는다(원형이 막대로 나간다).

```js
// 도너츠 · 1위 조각만 키움 · 조각 안 순위 + 이름 · 가는 틈 · 그림자
window.addGraphBlock({ chartType: 'pie', pieDonut: true, pieHole: 45, pieGap: 6, pieStart: 300, pieRank: true, pieName: true, dropShadow: 'soft',
  items: [{ label: '탈취 기능', value: 48, pieGrow: 20 }, { label: '저소음', value: 22 }, { label: '처리 용량', value: 12, piePull: 10 }, { label: '기타', value: 6, pieTag: 'off' }] })
```

#### 그래프 모양 · 채움 · 마디 (1012t1G2 · G3 · G4 — `js/graph-shape.js`)

세로 막대(`bar-v`)의 덧키. 전부 «없으면 옛 세로 막대 그대로»다(chartType 은 안 바뀐다).

| dataset 키 | 값 | 뜻 |
|------------|----|----|
| `barShape` | 없음 / `person` `bottle` `drop` / `custom` | 막대를 실루엣으로. 끄면 키를 지운다(`barShape` · `shapeSvg` 만 — `fillMax` · `trackColor` 는 남고 사각 막대는 안 읽는다). 모르는 이름 · `shapeSvg` 없는 `custom` 은 «꺼진 것»(사각 막대)이다 |
| `shapeSvg` | 소독·정규화된 SVG 글자 | `custom` 일 때의 실루엣(`GRAPH_LIMITS.SHAPE_SVG_MAX` 자 이하) |
| `fillMax` | 양수 | 채움 분모. 없음 = 모양이면 100, 사각이면 `max(items)` |
| `fillDir` | (예약) | 없음 = `'up'`. 지금은 up 만 그린다 |
| `trackColor` | color | 안 찬 부분의 색. 없음 = 채움과 같은 색 × 25% |
| `segGap` | px | 마디 사이 틈. 없음 = 2 |
| `items[i].shape` / `shapeSvg` | 위와 같음 | 그 항목만 다른 실루엣(블럭 모양이 켜져 있을 때만) |
| `items[i].segments` | `{ label, value, color? }[]` | 비율별 마디(0번이 맨 아래). 세로 막대에선 `items[i].value` = 합. 다른 유형에선 «보존만» 한다(아래 규칙) |

```js
window.setGraphShape(blockOrId, { shape: 'person' })            // 내장 실루엣
window.setGraphShape(blockOrId, { svg: '<svg viewBox=…>…</svg>' }) // 사용자 SVG(소독 후 custom)
window.setGraphShape(blockOrId, { index: 1, shape: 'bottle' })  // 1번 항목만
window.setGraphShape(blockOrId, { shape: null })                // 사각 막대로(키 삭제)
// → { ok: true, shape } | { ok: false, code }   code: NOT_FOUND · NOT_SVG · TOO_LARGE · NO_SIZE · EMPTY · TOO_COMPLEX · UNKNOWN_SHAPE · NO_SVG · BAD_INDEX · NO_ITEM
//   BAD_INDEX   index 가 0 이상 · 항목 수 미만의 «정수»가 아니다('1' · 1.5 · -1 · '__proto__' 전부 거절)
//   TOO_COMPLEX <use> 가 64개를 넘거나, use 가 «use 를 품은 것(또는 use 자신)»을 가리킨다(겹쳐 부르기)
//   소독: <style> 요소는 안 받는다 · 값에 백슬래시(CSS 이스케이프)가 든 속성은 뺀다 ⇒ class 로 fill:none 을 주던 SVG 는 그 면이 찬다
// 히스토리는 부른 쪽이 «바꾼 뒤» 찍는다(pushHistory).

window.graphFillModel(blockOrId)
// → { shape, shapeSvg, dir, max, items: [{ label, value, ratio, segments: [{ label, ratio, color }] }] }
//   max   = 렌더가 나누는 바로 그 분모(GRAPH_SHAPE.fillPlan 한 자리): 모양이면 fillMax(기본 100) · 사각이면 max(items),
//           축·격자가 켜진 사각이면 그 «깔끔한 눈금 상한»(예: 최대 90 → 100). value = 마디가 있으면 마디 합
//   ratio = value / max 를 0~1 로 자른 값(소수 3자리) = 채움 요소(.grb-shape-fill)의 data-fill
//   segments[].ratio = 그 항목 채움 «안에서의» 몫(합 1)
//   차오르는 애니메이션은 .grb-shape-fill 의 height 를 0 → ratio × 100% 로만 움직이면 된다.
```

- 마디 쓰기: `updateGraphBlock(id, { items: [{ label, value, segments: [...] }] })`. `segments` 를 안 주면 옛 마디를 물려받고 새 `value` 에 같은 비율로 맞춘다 — 맞춘 합은 «정확히» 새 `value`(최대 잔여법: `[10,10,10]` → 100 은 `[34,33,33]`), 옛 마디 합이 0 이면 균등하게 나눈다, 새 `value` 가 0 이면 마디를 그대로 두고 `value` 를 합으로 되돌린다.
- 마디 라벨이 놓이는 자리: 모양(실루엣)이면 그 마디 «위» 가운데(글자색은 마디 바탕에 맞춘 자동 톤). 모양 없는 사각 쌓기면 막대 «오른쪽 바깥»에 마디 높이 가운데로 놓인다 — 막대가 두께만큼만 넓어 그 위엔 글자가 못 선다. 이때 글자색은 카테고리 라벨과 같은 색(`xlabelColor` → `labelColor` → 블럭 글자색 순)이고, 폭은 이웃 막대 앞까지다. 마지막 막대는 오른쪽에 이웃이 없어 제 칸 끝까지만 쓴다(블럭 가장자리를 안 넘는다 — 폭이 다른 막대의 절반쯤). 더 긴 라벨은 말줄임(…)으로 끊긴다 — 막대가 많거나 라벨이 길면 글자가 한두 자만 남을 수 있다.
- 다른 유형(가로·꺾은선·비교·원형·도넛)에서의 마디: 그리지 않고 «보존만» 한다. 패널 값 칸은 자유롭게 고쳐지고(읽기 전용 아님 · 합으로 되쓰지 않음), 값을 확정하면 마디를 그 값에 같은 비율로 맞춘다(값이 이긴다). 값 0 은 마디를 그대로 둔다. 패널에서 세로 막대로 돌아올 때 `GRAPH_SHAPE.reconcileItems` 로 한 번 더 맞춘다 ⇒ 세로 막대에선 `value === 마디 합`. 날 데이터가 어긋나 있어도 그림 · `graphFillModel` 은 늘 마디 합을 본다.
- ⚠️피그마 렌더러 · 디자인 JSON · MCP 스키마는 아직 이 키들을 안 읽는다(피그마에선 보통 세로 막대). 피그마 업로드 JSON 은 켜진 그래프에만 `barShape` · `fillMax` 를 싣는다.

---

## 신규 블록 add/update API

> 2026-06 추가된 컴포넌트 블록 함수들. 각 블록은 `window.add*Block`(생성)과 `window.update*Block(blockId, partial)`(수정) 쌍을 가진다. update 함수는 banner02 패턴을 미러링한다: `pushHistory` → dataset partial write → 재렌더 → `scheduleAutoSave`/`triggerAutoSave`. 검증 실패 시 `{ ok:false, code:'NOT_FOUND'|'INVALID'|'USER_BUSY'|... }`를 반환한다. PM은 MCP `update_*_block` 도구 → main 브리지 → 아래 renderer 함수 순으로 도달한다.

### `window.addCanvasBlock(opts?)` / `window.updateCanvasBlock(blockId, partial)`

자유 배치(layers) 또는 Simple Card Mode 캔버스 블록. DOM `.canvas-block`, id prefix `cvb_`.

```js
// 기본(옵션 없음) → 심플 카드 템플릿 (width 360 / height 480 / cardMode 'simple')
window.addCanvasBlock()
// 카드 그리드
window.addCanvasBlock({ cardMode: 'simple', gridCols: 2, gridRows: 1,
  cards: [ { title: '카드1', desc: '', imgSrc: '', cellBg: '' } ] })
// 자유배치 레이어 모드
window.addCanvasBlock({ layers: [ /* ... */ ] })

window.updateCanvasBlock('cvb_...', { cards: [ /* ... */ ] })
```

| dual-mode | 활성 필드 |
|-----------|-----------|
| 레이어 모드 (cardMode 미지정) | `layers[]` / update의 `patchLayers[{index,...}]` |
| Simple Card Mode (`cardMode: 'simple'`) | `cards[]` / update의 `patchCards[{index,...}]`, `gridCols`/`gridRows` (변경 시 cards 자동 sync) |

> `updateCanvasBlock` 보안: 색상은 hex/rgb(a)/hsl(a)/transparent만, `imgSrc`/layer.src는 length ≤200000 + `["\r\n]` 차단, icon.svg는 length ≤20000 + `<script`/`on*=`/`javascript:` 차단.

### `window.addLinerBlock()`

라이너(텍스트 강조선) 블록 생성. (block-factory.js)

```js
window.addLinerBlock()
```

### `window.addVectorBlock(svgString?, opts?)` / `window.updateVectorBlock(blockId, partial)`

SVG 벡터(펜툴/패스) 1급 블록. DOM `.vector-block`. **생성된 block을 반환**한다(호출측 메타 부착용).

```js
const block = window.addVectorBlock('<svg ...>...</svg>', { w: 200, h: 200 })
window.updateVectorBlock(block.id, { color: '#ff0000', w: 240 })
```

| update 지원 필드 | 설명 |
|------------------|------|
| `svg` | ≤200000 |
| `color` | hex/rgb(a)/hsl(a)/transparent |
| `w`, `h` | int 10~4000 |
| `layerName` | string ≤200 |

> 추가 내부 필드: `penNodes` / `penClosed` / `strokeWidth` / `penFill` (펜툴 편집용).

### `window.addStickerBlock(opts?)` / `window.updateStickerBlock(blockId, partial)`

스티커(절대 위치, 섹션 직속) 블록. DOM `.sticker-block`. polymorphic — `shape`에 따라 활성 필드가 달라진다.

```js
window.addStickerBlock({ shape: 'circle', text: 'NEW', x: 40, y: 40 })
window.updateStickerBlock('...', { text: 'SALE', bgColor: '#ff0000' })
```

| shape | 활성 dataset 필드 |
|-------|-------------------|
| `circle`/`square` | size/sizeW/sizeH/text/bgColor/textColor/fontSize/fontWeight/mode/imgSrc/rotation |
| `text` | text/fontFamily/fontSize/fontWeight/textColor/strokeWidth/strokeColor/letterSpacing/textAlign/shadow*/bgColor/padX/padY/rotation |
| `highlight` | hlW/hlH/hlColor |
| `highlightB` | x1/y1/x2/y2/thickness/hlColor/lineStyle/amplitude/period |

> `x`/`y` 미지정 시 cascade offset으로 겹침 방지. shape 변경 시 server-side 기본값 주입으로 1콜 전환 가능.

### `window.addComparisonBlock(opts?)` / `window.updateComparisonBlock(blockId, partial)`

제품 비교표 블록. DOM `.comparison-block`. add는 `{ row, block }` 반환.

```js
window.addComparisonBlock({ cols: [ { title: 'A사', rows: ['항목1'] }, { title: '우리', rows: [] } ], featured: 1 })
```

| update 지원 필드 | 설명 |
|------------------|------|
| 외곽 | compW, featScale, overlap, radius, padX, padY, headerH, rowH, rowGap |
| 텍스트 | titleFont, rowFont |
| 강조 | featured (int index) |
| 칼럼 | `cols` (전체 교체, 길이 2~8, rows ≤20) / `columnPatch [{index, title?, bg?, text?, rows?}]` |
| 행 높이 | `rowHeights` (행 index→px, 16~400, ≤20개) |
| 메타 | layerName |

> rows 항목: 문자열 또는 `{ type:'text'|'image', text?, imgSrc?, imgFit:'cover'|'contain' }`.
> 글 칸 서식 키(B안 · 칸 서식 > 칼럼 서식 · 없으면 키 없음 = 지금 그대로): `fontFamily`(글꼴 스택) · `fontSize`(8~96) · `fontWeight`(100~900) · `fontStyle:'italic'` · `textDecoration:'underline'|'line-through'|'underline line-through'` · `lineHeight`(배 0.8~3) · `letterSpacing`(px −10~50) · `textAlign:'left'|'right'`(가운데 = 키 없음) · `cellVAlign:'top'|'bottom'`(가운데 = 키 없음) · `textColor`·`cellBg`(#hex). 무효 값은 `INVALID` 로 거절. 그림 칸엔 안 씀. 예: `rows:[{ type:'text', text:'가격', fontSize:24, fontWeight:700, textColor:'#ff4400', cellBg:'#fff5ee' }]`.
> 그림 칸 키: `imgSrc`·`imgFit` + `imgX`·`imgY`(0~100 %) · `imgScale`(100~400) · `redact`(0~100) · `cap:1`(아래 글 보임) · `adj`(색보정 7키 −1~1) · 글 칸 `lines`(줄 배열) · 칼럼 `titleBg`·`titleColor` — MCP 도 그대로 넘긴다(판정은 렌더러 한 벌).
> ⚠️읽기(`get_canvas_state`·`read_section`)의 비교 블럭 `summary.cols` = cols 원본(숨은 아래 글·키 그대로) · 단 `imgSrc` 는 안 주고 `image`(파일명 · `'(inline data)'`) 이름표만. 그래서 **지금 그림이 있는 칸에 `imgSrc` 없는 그림 칸을 쓰면 `INVALID` 로 거절**(그림이 안 사라진다) — 그림은 그대로 두고 다른 칸만 고칠 땐 `columnPatch`(rows 없이) 또는 그 칸의 `imgSrc` 를 같이.
> Figma 내보내기 한계: 밑줄+취소선 둘 다 = 밑줄만 · 기울임 글꼴 없으면 바로 섬 · 좌/우 정렬 인셋 12.

### `window.addMockupBlock(opts?)` / `window.updateMockupBlock(blockId, opts)`

디바이스 목업 블록. DOM `.mockup-block`. `{ ok, blockId, deviceKey, width, shadow, hasImage }` 반환.

```js
window.addMockupBlock({ deviceKey: 'iphone', width: 360, imgSrc: '', shadow: 'soft' })
window.updateMockupBlock('...', { imgSrc: '' })  // imgSrc '' = 이미지 제거
```

| 옵션 | 기본값 | 설명 |
|------|--------|------|
| `deviceKey` | `'iphone'` | `window.MOCKUP_DEVICES` 키 (미존재 시 `INVALID_DEVICE`) |
| `width` | 디바이스 기본값 | 100~860 clamp |
| `imgSrc` | — | 스크린 이미지 |
| `shadow` | `'soft'` | 그림자 |
| `sectionId` | 현재 선택 | 대상 섹션 직접 지정 |

> 관련: `window.addDeviceMockupBlock(deviceKey, width)` (내부 팩토리).

### `window.addLaurelBlock(opts?)` / `window.updateLaurelBlock(blockId, partial)`

월계관(수상/인증) 블록. DOM `.laurel-block`, id prefix `lrb_`. 데이터 모델: `dataset.cells = [{ lines:[{text,fontSize,fontWeight,color,letterSpacing}], leafColor, leafFill, gap, height }]`.

```js
window.addLaurelBlock({ cells: [ { lines: [ { text: '1위', fontSize: 40 } ], leafFill: 'gold' } ] })
```

| update 지원 partial | 설명 |
|---------------------|------|
| layerName, gridCols, gridRows, gridColGap, gridRowGap | dataset 직접 set |
| `cells` | 배열 전체 교체 |
| `editCell { index, lines?, leafColor?, leafFill?, gap?, height? }` | 단일 cell 부분 머지 |
| `addLine`/`removeLine`/`editLine` | line 단위 조작 (마지막 1개 보호) |
| `allGap`/`allHeight`/`allLeafColor`/`allLeafFill` | 모든 cells 일괄 적용 |

### `window.addStepBlock(opts?)` / `window.updateStepBlock(blockId, partial)`

단계 안내 블록. DOM `.step-block`. add는 `{ row, block }` 반환.

```js
window.addStepBlock({ steps: [ { title: '1단계', desc: '설명' }, { title: '2단계' } ] })
```

| update 지원 필드 | 설명 |
|------------------|------|
| `steps` | 배열 전체 replace (1~10개, `{ title, desc? }`) |
| 색상 | numBg, numColor, titleColor, descColor, stepCardBg |
| 크기 | numSize, titleSize, descSize, gap, badgeGap, stepPadX, stepPadL, stepPadR |
| boolean | connector |
| enum | stepStyle, stepOrient, stepAlign, badgeFormat, connectorStyle |

### `window.addBannerBlock(presetKey?)`

프리셋 기반 배너 블록. DOM은 `.frame-block` + `dataset.bannerPreset`.

```js
window.addBannerBlock('frame_8')  // 기본 'frame_8', window.BANNER_PRESETS 키
```

### `window.addBanner02Block(opts?)` / `window.updateBanner02Block(blockId, partial)`

텍스트+이미지 변형 배너 블록. DOM `.banner02-block`. add는 `{ row, block }` 반환.

```js
window.addBanner02Block({ variant: 'default', title: '제목', sub: '부제' })
window.updateBanner02Block('...', { layout: 'right', imgSrc: '...' })
```

| update 지원 필드 | 설명 |
|------------------|------|
| 변형 | `variant` (`window.BANNER02_VARIANTS` 키) |
| 외곽 | width(bannerW), height(bannerH), radius, bg, align |
| 텍스트 박스 | textX/textY/textW |
| 텍스트 | label/labelSize/labelColor, title/titleSize/titleColor, sub/subSize/subColor, gap1, gap2 |
| 이미지 | imgSrc, imgX/imgY/imgW/imgH, imgFit |
| 편의 | `layout: 'left'\|'right'` (text/img 좌우 swap) |

### `window.addGradientBlock(opts?)` / `window.updateGradientBlock(blockId, partial)`

그라데이션 배경 블록 (섹션 직속 absolute). DOM `.gradient-block`. **생성된 block 반환**.

```js
const b = window.addGradientBlock({ style: 'linear', direction: 'to bottom',
  startColor: '#ffffff', endColor: '#000000', width: 600, height: 300 })
```

| update 지원 필드 (data-* 매핑) | 설명 |
|--------------------------------|------|
| `style` → gradStyle | `linear`\|`radial` |
| `direction` → gradDirection | 8방향 (linear 전용) |
| `startColor`/`endColor` → gradStart/gradEnd | `#RRGGBB`만 |
| `startAlpha`/`endAlpha` | 0~1 float |
| `width`/`height` | 200~1200 / 50~1500 px |
| `x`/`y` | 섹션 기준 좌표 (-4000~4000) |
| `layerName` | ≤100 |

### `window.addChatBlock(opts?)` / `window.updateChatBlock(blockId, partial)`

말풍선 대화형 블록. DOM `.chat-block`.

```js
window.addChatBlock({ messages: [ { text: '안녕하세요', align: 'left' }, { text: '네!', align: 'right' } ] })
```

| update 지원 필드 | 설명 |
|------------------|------|
| 메시지 | `messages`(전체 교체) / `addMessage` / `removeMessage` / `editMessage` (`{ text, align:'left'\|'right' }`) |
| 스타일 | gap, fontSize, bgLeft, bgRight, colorLeft, colorRight, radius, padding |
| 프로필 | showProfile, showName, profileSize, profileOffsetY, profileGap |
| 기타 | layerName |

> 인라인 편집(`.chb-bubble[contenteditable]`) 중이면 `USER_BUSY` 반환.

### `window.addSpeechBubbleBlock(tail?)`

말풍선 단일 블록 생성. (block-factory.js)

```js
window.addSpeechBubbleBlock()        // 기본 꼬리
window.addSpeechBubbleBlock('left')  // 꼬리 방향: 'left' | 'right'
```

> 좌우 교차 대화(고객 니즈 말풍선 연출)는 단일 말풍선 반복보다 `addChatBlock({ messages: [{text, align:'left'|'right'}] })`이 적합하다.

### `window.addIconTextBlock()`

아이콘+텍스트 한 줄 블록 생성. 인자 없음 — 텍스트는 생성 후 블록의 `.itb-text` 요소에 직접 설정한다. (block-factory.js)

```js
window.addIconTextBlock()
// 텍스트 설정: 방금 넣은 블록의 .itb-text에 주입
const itb = document.querySelector('.section-block:last-of-type .icon-text-block:last-of-type');
itb.querySelector('.itb-text').textContent = '무료배송';
```

### `window.addIconifyBlock(iconName, svgContent, size?)` / `window.updateIconifyBlock(blockId, partial)`

Iconify 아이콘 블록. DOM `.icon-block`. add는 `{ row, block }` 반환.

```js
window.addIconifyBlock('mdi:home', '<svg ...>...</svg>', 64)
window.updateIconifyBlock('...', { iconColor: '#ff0000', rotation: '90' })
```

| update 지원 필드 (화이트리스트) | 설명 |
|---------------------------------|------|
| `layerName` | ≤100자 |
| `size` | 16~512 px |
| `rotation` | `'0'`\|`'90'`\|`'180'`\|`'270'` |
| `iconColor` | hex/rgb(a)/hsl(a)/transparent (currentColor) |
| `iconName` | `'prefix:icon-name'` — 변경 시 main이 fetch한 `svg` 동봉 |

> 알 수 없는 키는 `INVALID` 반환. `svg`는 main 전용 내부 필드.

---

## paddingX 설계 노트

### 적용 범위 결정

paddingX는 **페이지 레벨 · 섹션 레벨 · 블록 레벨** 세 단계로 동작한다.

| 레벨 | 적용 대상 요소 | 우선순위 | 목적 |
|------|--------------|----------|------|
| 페이지 | 모든 섹션의 `.section-inner` (override 없는 것만) | 낮음 | 페이지 전체 좌우 여백 일괄 설정 |
| 섹션 | `.section-inner` | 높음 | 섹션별 개별 여백 override |
| 텍스트 블록 | `.row` (text-block 직계 부모) | — | 특정 텍스트 블록만 추가 여백 |

섹션 레벨 paddingX가 있으면 페이지 레벨 설정을 무시한다. 두 레벨이 없을 때만 페이지 레벨이 적용된다.

### CSS 구현 방식

```
// 섹션 레벨 — .section-inner에 직접 적용
sectionInner.style.paddingLeft  = paddingX + 'px'
sectionInner.style.paddingRight = paddingX + 'px'
sectionInner.dataset.paddingX   = paddingX   // 저장 키 (override 플래그 역할)

// 블록 레벨 — .row (text-block의 부모) 에 적용
rowEl.style.paddingLeft  = paddingX + 'px'
rowEl.style.paddingRight = paddingX + 'px'
rowEl.dataset.paddingX   = paddingX          // 저장 키
```

**margin 대신 padding을 쓰는 이유**: 섹션 내부 배경색(`bg`)이 있을 때 margin을 쓰면 배경이 잘려 보인다. padding은 배경색 안쪽에서 여백을 만들므로 시각적으로 올바른 결과를 낸다.

### dataset 저장 키

| 위치 | 키 | 타입 |
|------|----|------|
| `.section-inner` | `dataset.paddingX` | number (px, 정수) |
| `.section-inner` | `dataset.padXIncludesAsset` | `'true'` \| `'false'` \| `''` |
| `.row` | `dataset.paddingX` | number (px, 정수) |

### padXIncludesAsset

에셋(이미지) 블록 너비를 paddingX에 연동할지 결정하는 플래그.

| 레벨 | 저장 위치 | 값 타입 |
|------|-----------|---------|
| 페이지 | `state.pageSettings.padXIncludesAsset` | boolean |
| 섹션 | `inner.dataset.padXIncludesAsset` | `'true'` \| `'false'` \| `''` |

섹션 레벨 값이 `'true'` 또는 `'false'`이면 페이지 레벨보다 우선 적용된다. `''`(빈 문자열)이면 페이지 레벨을 따른다.

- `padXIncludesAsset = true` → `asset.style.width = (860 - padX * 2) + 'px'`
- `padXIncludesAsset = false` → `asset.style.width = ''` (기본값 복원)

### 사용 예시

```js
// 페이지 전체 패딩 일괄 적용 (섹션 레벨 override 없는 섹션에만 적용)
window.applyPagePadX(60)

// 섹션 좌우 80px 여백 (페이지 설정 override)
window.addSection({ skipDefaultBlock: true, paddingX: 80 })

// 텍스트 블록 좌우 60px 여백
window.addTextBlock('h1', { content: '섹션 제목', align: 'center', paddingX: 60 })

// 섹션 paddingX + 블록 paddingX 혼합 (겹침 — 의도적으로 다른 들여쓰기 구현 가능)
window.addSection({ skipDefaultBlock: true, paddingX: 40 })
window.addTextBlock('h1', { content: '더 들여쓴 제목', paddingX: 40 })  // 실질적 80px 여백
window.addTextBlock('body', { content: '본문은 섹션 기준 40px 여백만 적용됨' })
```

---

## 페이지 설정 API

### `window.applyPagePadX(padX)`

페이지 전체 좌우 패딩을 일괄 적용한다. 섹션 레벨 override(`dataset.paddingX`)가 없는 모든 섹션의 `section-inner`에 `padding-left/right`를 설정한다.

```js
window.applyPagePadX(32)   // 기본값
window.applyPagePadX(60)   // 넓은 여백
window.applyPagePadX(0)    // 여백 없음 (풀블리드)
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `padX` | number (px) | 적용할 좌우 패딩 값 |

**동작 규칙**:
- `dataset.paddingX`가 설정된 섹션(섹션 레벨 override)은 건너뜀
- `state.pageSettings.padXIncludesAsset`이 `true`이면 에셋 블록 너비도 `860 - padX * 2`로 함께 조절
- 섹션 레벨 `dataset.padXIncludesAsset`이 `'true'`/`'false'`이면 섹션별로 개별 적용

---

## 저장

### `window.triggerAutoSave()`

자동저장을 즉시 트리거한다. 모든 작업 완료 후 반드시 호출.

```js
window.triggerAutoSave()
```

---

## CDP 에이전트 사용 패턴

### 단열(stack) 섹션 조립

```js
// 1. 빈 섹션 생성
window.addSection({ skipDefaultBlock: true })

// 2. 블록 순서대로 추가 (섹션 자동 선택 상태)
window.addTextBlock('h1', { content: '제품 메인 타이틀', align: 'center' })
window.addTextBlock('body', { content: '제품 설명 문장입니다.', align: 'center' })
window.addGapBlock(24)
window.addAssetBlock('standard')
window.addGapBlock(24)
window.addLabelGroupBlock({ labels: ['특징1', '특징2', '특징3'] })

// 3. 저장
window.triggerAutoSave()
```

### 2열(NewGrid) 섹션 조립 — **DEPRECATED 예시 (함수 삭제됨 2026-09-04)**

> **주의**: 아래 예시의 `window.addNewGridBlock(2)`는 2026-06-08부터 봉인돼 `null`을 반환하다가, 2026-09-04 P0 정리에서 함수 정의 자체가 삭제됐다(호출하면 `TypeError`). 새 코드에서는 다열 카드 그리드는 `window.addCanvasBlock({ cardMode: 'simple', gridCols, gridRows, cards })`로, 자유배치는 `window.addCanvasBlock({ layers })`로 작성한다. `activateCol` / 셀 직접 활성화 패턴은 더 이상 동작하지 않는다. 이 예시는 과거 frame-cell 흐름의 역사적 참고용이다.

```js
// 1. 빈 섹션 생성
window.addSection({ skipDefaultBlock: true })

// 2. 2열 NewGrid 생성 → 함수 삭제됨(TypeError), 아래 흐름은 더 이상 동작 안 함
window.addNewGridBlock(2)

// 3. 첫 번째 셀 frame-block을 직접 활성화 → 블록 추가
const gridFrame = window._activeFrame
const cell0 = gridFrame.querySelector('.frame-block:nth-child(1)')
window.activateFrame(cell0)
window.addAssetBlock('square')

// 4. 두 번째 셀 활성화 → 블록 추가
const cell1 = gridFrame.querySelector('.frame-block:nth-child(2)')
window.activateFrame(cell1)
window.addTextBlock('label', { content: '브랜드명' })
window.addTextBlock('h1', { content: '제품명' })
window.addTextBlock('body', { content: '제품 설명입니다.' })

// 5. Frame 컨텍스트 해제 후 저장
window.deactivateFrame()
window.triggerAutoSave()
```

---

## Frame 블록

Figma의 오토레이아웃 없는 FRAME과 동일한 역할. 내부에 조커 블록을 자유 위치(absolute)로 배치하는 컨테이너.

### `window.addFrameBlock(opts?)`

새 Frame을 현재 선택된 섹션에 추가한다. 추가 직후 `window._activeFrame`에 등록된다.

**모드 1: 고정 크기 (기본)** — Figma 임포트, absolute 자식 배치용

```js
window.addFrameBlock()
// 생성 후 크기·배경 적용
const ss = window._activeFrame
ss.style.width    = '453px'
ss.style.height   = '241px'
ss.style.background = '#1e1e1e'
ss.dataset.bg     = '#1e1e1e'
```

**모드 2: fullWidth** — 이중 배경 섹션용. height: auto, text/image/gap 블록 삽입 가능

```js
window.addFrameBlock({ fullWidth: true, bg: '#222222' })
// 컨테이너 데코(2026-07-03): 테두리 카드 / 좌측 강조바 인용 / 인너카드
window.addFrameBlock({ fullWidth: true, bg: '#ffffff', radius: 12,
  accentBar: { width: 5, color: '#c8f550' }, padding: 28 })   // 후기 인용 카드
window.addFrameBlock({ fullWidth: true, bg: '#f4f8ee', radius: 16,
  border: { width: 2, color: '#c8d8b0' }, padding: 32 })       // 보증 bordered 카드
// 다크 섹션 위 "흰 인너카드"(BL-019) = fullWidth + bg '#ffffff' + radius + padding
// 이후 addTextBlock / addAssetBlock / addGapBlock 호출 시 frame 내부에 삽입됨
window.addTextBlock('h1', { content: '제목', color: '#ffffff' })
window.addAssetBlock('standard')
window.deactivateFrame()   // 컨텍스트 해제 후 섹션 레벨로 복귀
```

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `fullWidth` | boolean | `false` | `true`: width 100%, height auto, 플로우 레이아웃 |
| `bg` | hex | `'transparent'` | 배경색 |
| `radius` | number | — | 코너 라운드(px). `border-radius` + `overflow:hidden` 적용. `dataset.radius`에 저장 |

**radius 사용 예시:**

```js
// fullWidth 모드에서 라운드 카드 효과
window.addFrameBlock({ fullWidth: true, bg: '#ffffff', radius: 16 })

// 생성 후 직접 설정
const ss = window._activeFrame
ss.style.borderRadius = '16px'
ss.style.overflow = 'hidden'
ss.dataset.radius = '16'
```

**Spec v2 사용 예시 (layout: 'frame'):**

```json
{
  "layout": "frame",
  "bg": "#222222",
  "cols": [{ "blocks": [
    { "type": "image", "preset": "standard" },
    { "type": "text", "style": "h1", "content": "제목" }
  ]}]
}
```

### `window.activateFrame(ss)` / `window.deactivateFrame()`

```js
window.activateFrame(frameElement)  // _activeFrame 설정
window.deactivateFrame()            // _activeFrame = null
```

### `window._activeFrame`

현재 활성화된 Frame 참조.
- 고정 크기 모드: `addJokerBlock()` absolute 삽입
- fullWidth 모드: `addTextBlock/addAssetBlock/addGapBlock` 플로우 삽입

**Frame 내부 구조:**
```
.frame-block  (고정 모드: overflow hidden; fullWidth: width 100%)
  [freeLayout] .joker-block  (position: absolute)
  [freeLayout] .frame-block  (shape Frame, position: absolute)
  [fullWidth]  .frame-block[data-text-frame] > .text-block  (플로우)
  [fullWidth]  .asset-block / .gap-block  (플로우)
```
> `.frame-inner` 별도 래퍼 없음 — 자식 블록이 `.frame-block`에 직접 들어간다.

---

## 쉐이프(Shape) 블록

에디터 내 기본 도형(별, 다각형, 직사각형, 타원, 선, 화살표)을 삽입하는 블록. 항상 Frame(frame-block) 내부에 `position: absolute`로 삽입된다.

### `window.addShapeBlock(type)`

```js
window.addShapeBlock('star')       // 별
window.addShapeBlock('polygon')    // 삼각형
window.addShapeBlock('rectangle')  // 직사각형
window.addShapeBlock('ellipse')    // 타원
window.addShapeBlock('line')       // 선
window.addShapeBlock('arrow')      // 화살표
```

- 항상 현재 선택된 섹션에 100×100px Frame + shape-block 세트로 삽입
- `window._activeFrame`이 freeLayout Frame이면 그 안에 absolute로 삽입
- shape-block은 Frame(frame-block) 내부 `left:0, top:0`에 고정

**삽입 우선순위:**
1. `_activeFrame`이 freeLayout Frame(shape Frame 아님) → 해당 Frame 내부에 absolute 삽입
2. 선택된 frame-block이 shape Frame 아님 → 해당 Frame 내부에 삽입
3. 그 외 → 섹션 레벨(흐름 레이아웃)에 삽입

**dataset 저장 필드 (shape-block):**
- `dataset.shapeType` — 도형 타입 (`star` / `polygon` / `rectangle` / `ellipse` / `line` / `arrow`)
- `dataset.shapeColor` — 색상 hex (`#cccccc` 기본)
- `dataset.shapeStrokeWidth` — 선 두께 (`3` 기본)

**DOM 구조:**
```
section-inner
  └─ frame-block  (Frame, position: relative, 흐름 레이아웃)
       └─ shape-block  (position: absolute, left:0, top:0)
            └─ svg.shape-svg
```

**freeLayout Frame 안에 삽입된 경우 DOM 구조:**
```
section-inner
  └─ frame-block  (외부 Frame, freeLayout=true)
       └─ frame-block  (shape Frame, position: absolute)
            └─ shape-block  (position: absolute, left:0, top:0)
                 └─ svg.shape-svg
```
> `.frame-inner` 별도 래퍼 없음 — 자식 요소가 `.frame-block`에 직접 들어간다.

**리사이즈 핸들 (UI):**
- 선택 시 4코너에 핸들 자동 표시 (`.shape-handle.nw/ne/sw/se`)
- 드래그로 Frame + shape-block 동시 리사이즈 (좌·상·우·하 모두 가능)
- `left:0, top:0` 고정 — shape-block 내부 위치는 절대 변경되지 않음
- 핸들 크기: `calc(7px * var(--inv-zoom))` — 캔버스 배율 무관하게 시각적 7px 고정
- 저장 시 핸들 DOM 자동 제거 (`getSerializedCanvas` 내 `.shape-handle` 제거)

**프로퍼티 패널 (`window.showShapeProperties(block)`):**
- 색상 picker + hex 입력
- 선 두께 슬라이더
- W/H 크기 슬라이더 (Frame과 동기 리사이즈)

**DnD (섹션 내 재배치):**
- shape-block 클릭/드래그 시 Frame(frame-block) 전체가 HTML5 DnD로 이동
- shape-block 자체의 mousemove 드래그 없음 — joker 블록과 달리 내부 위치 고정

---

## Frame 블록 크기 및 위치 지정

### Frame 크기 설정

`addFrameBlock()` 또는 `addShapeBlock()` 호출 후 직접 스타일·dataset을 설정한다.

```js
const ss = window._activeFrame  // 방금 생성된 Frame

// 크기
ss.style.width     = '422px'   // 또는 '100%'
ss.style.height    = '276px'
ss.style.minHeight = '276px'
ss.style.maxWidth  = '100%'
ss.dataset.width   = '422'     // 숫자 문자열 (저장·복원용)
ss.dataset.height  = '276'

// 배경 (Frame 배경색)
ss.style.background    = '#1e1e1e'
ss.dataset.bg          = '#1e1e1e'
```

### freeLayout — Frame 내부 자유 배치 모드

`dataset.freeLayout = 'true'`로 설정하면 자식 블록을 `position: absolute`로 자유 배치할 수 있다.

```js
ss.dataset.freeLayout = 'true'
// frame-block 자체가 컨테이너 (별도 inner 없음)
ss.style.position = 'relative'
ss.style.width    = '100%'
ss.style.height   = '100%'
ss.style.overflow = 'hidden'
```

> **활용 패턴**: 캔버스 860px 기준 2×1 그리드를 그리드 블록 없이 구현할 때 — 외부 Frame(freeLayout) 하나를 만들고 내부에 shape Frame 2개를 x/y로 배치.

### 자식 블록 x/y 위치 지정 (freeLayout Frame 내부)

freeLayout Frame 안에 삽입된 블록(shape Frame, text-block 등)의 위치를 절대좌표로 지정한다.

```js
// addShapeBlock() 후 frame에서 방금 생성된 shape Frame 꺼내기
// (frame-block이 직접 컨테이너, frameInner 없음)
const shapeFrame = [...frame.children]
  .find(el => el.classList.contains('frame-block'))

// 위치 설정
shapeFrame.style.position  = 'absolute'
shapeFrame.style.left      = '0px'       // x 좌표
shapeFrame.style.top       = '0px'       // y 좌표
shapeFrame.dataset.offsetX = '0'         // 저장·복원용
shapeFrame.dataset.offsetY = '0'

// 크기 설정
shapeFrame.style.width     = '422px'
shapeFrame.style.height    = '276px'
shapeFrame.style.minHeight = '276px'
shapeFrame.style.margin    = '0'
shapeFrame.dataset.width   = '422'
shapeFrame.dataset.height  = '276'
```

### 2×1 레이아웃 예시 (Canvas 860px, gap 16px)

```js
// 치수 계산
const CANVAS_W = 860
const GAP      = 16
const shapeW   = Math.floor((CANVAS_W - GAP) / 2)   // 422
const shapeH   = Math.round(shapeW * 0.65 / 4) * 4  // 276

// 1. 외부 Frame 생성 (freeLayout)
window._activeFrame = null
window.addFrameBlock({})
const frame = window._activeFrame
frame.style.width     = CANVAS_W + 'px'
frame.style.height    = shapeH + 'px'
frame.style.minHeight = shapeH + 'px'
frame.style.margin    = '0 auto'
frame.dataset.freeLayout = 'true'
// frame-block 자체가 컨테이너 (별도 inner 없음)
frame.style.cssText += ';position:relative;overflow:hidden;'

// 2. Shape 1 (left)
window._activeFrame = frame
window.addShapeBlock('rectangle')
const ss0 = [...frame.children].find(el => el.classList.contains('frame-block'))
ss0.style.cssText = `position:absolute;left:0;top:0;width:${shapeW}px;height:${shapeH}px;min-height:${shapeH}px;margin:0;`
ss0.dataset.offsetX = '0'; ss0.dataset.offsetY = '0'
ss0.dataset.width = String(shapeW); ss0.dataset.height = String(shapeH)

// 3. Shape 2 (right)
window._activeFrame = frame
window.addShapeBlock('rectangle')
const ss1 = [...frame.children].find(el => el.classList.contains('frame-block') && el !== ss0)
const x1 = shapeW + GAP  // 438
ss1.style.cssText = `position:absolute;left:${x1}px;top:0;width:${shapeW}px;height:${shapeH}px;min-height:${shapeH}px;margin:0;`
ss1.dataset.offsetX = String(x1); ss1.dataset.offsetY = '0'
ss1.dataset.width = String(shapeW); ss1.dataset.height = String(shapeH)

window.buildLayerPanel?.()
window.triggerAutoSave?.()
```

**레이어 패널 표시:**
```
Frame  [Frame]          ← 외부 frame (addFrameBlock)
  rectangle  [Shape]   ← shape 1 (addShapeBlock)
  rectangle  [Shape]   ← shape 2 (addShapeBlock)
```

---

## 조커(Joker) 블록

Figma에서 에디터 블록으로 직접 표현이 불가능한 요소(VECTOR, STAR, POLYGON, CONNECTOR 등)를 SVG로 그대로 보존하는 패스스루 컨테이너. 서브섹션 내부에서 자유 위치로 배치된다.

### `window.addJokerBlock(opts)`

```js
window.addJokerBlock({
  label:  'Star 1',           // 레이어 패널 표시 이름
  svg:    '<svg>...</svg>',   // SVG 문자열 (없으면 회색 placeholder)
  width:  174,                // 렌더 너비 (px)
  height: 174,                // 렌더 높이 (px)
  x:      53,                 // X 오프셋 (px)
  y:      33,                 // Y 오프셋 (px)
})
```

- `window._activeFrame`이 설정된 상태에서 호출하면 해당 frame-block에 `position: absolute`로 직접 삽입
- 그 외에는 현재 선택된 섹션에 일반 블록으로 삽입 (`row > col > joker` 구조)

| 필드 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `label` | string | `'Figma Component'` | 레이어 패널 이름 |
| `svg` | string | `''` | SVG 마크업 전체 |
| `width` | number (px) | `860` | 렌더 너비 |
| `height` | number (px) | `200` | 렌더 높이 |
| `x` | number (px) | `0` | X 오프셋 |
| `y` | number (px) | `0` | Y 오프셋 (frame 내 absolute 모드에서 `top` 값) |

**dataset 저장 필드:**
- `dataset.offsetX` — X 오프셋 (저장/복원용)
- `dataset.offsetY` — Y 오프셋 (저장/복원용)
- `dataset.origWidth` — 원본 너비
- `dataset.origHeight` — 원본 높이
- `dataset.label` — 이름
- `dataset.svg` — SVG 문자열

---

## 스크래치패드 API

캔버스 여백에 참고 이미지를 배치하는 임시 작업 공간. IndexedDB에 저장되므로 새로고침/재시작 후에도 유지.

> 상세 명세 → `docs/SCRATCH_PAD.md`

### CDP에서 이미지 삽입

```js
// 이미지 1장 삽입 + IndexedDB 저장
window._scratchAddAndSave(src, x, y, w)
// src: base64 DataURL (data:image/png;base64,...)
// x/y: canvas-scaler 로컬 좌표 px (캔버스 오른쪽 여백 권장: x=960)
// w:   표시 너비 px (기본 860)
// 반환: Promise — awaitPromise: true 필수
// ⚠️ 반드시 한 장씩 순차 호출 (동시 전달 시 timeout 발생)
```

### 전체 초기화

```js
await window.clearScratchPad()   // 현재 프로젝트+페이지 스크래치 전체 삭제 · 거절하면 던진다(페이지 전환 중·기다리는 사이 프로젝트/페이지 바뀜·프로젝트 없음·로드 안 끝남): 아무것도 안 지움, 잠시 뒤 다시 부르기
```

### 프로젝트/페이지 전환 시

```js
window.initScratchPad(projectId, pageId)   // 프로젝트 열기 시 1회 호출 (자동 복원)
window.switchScratch(projectId, pageId)    // 다른 프로젝트로 전환
window.switchScratchPage(newPageId)        // 같은 프로젝트 내 페이지 전환
```

### 저장 구조

```
IndexedDB: ScratchPadDB / store: scratch
key:   scratch-pad-{projectId}-{pageId}
value: [{ src, x, y, w }, ...]
```

---

## 주의 사항

1. `addSection()` 호출 직후 섹션이 자동 선택됨 — 별도의 `selectSection()` 불필요
2. ~~`addNewGridBlock()` 호출 직후 `window._activeFrame`에 생성된 frame이 자동 설정됨~~ — **삭제됨(2026-09-04, 이전엔 봉인 2026-06-08)**, 함수 자체가 없어 호출 시 `TypeError`. 다열은 `addCanvasBlock`을 사용할 것
3. Frame 내 셀 작업 후 섹션 레벨로 복귀하려면 `deactivateFrame()` 호출
4. `addTextBlock`에 `content: ''` 전달 시 placeholder 텍스트 유지 (빈 문자열은 무시됨)
5. 모든 작업 완료 후 `triggerAutoSave()` 필수 호출

---

## 편집/조회 API (Phase 4)

기존 블록을 **수정**하거나 캔버스 상태를 **조회**하는 mutation/read API. (이전 섹션의 add 함수는 전부 추가 전용.)
PM(Claude) 워크플로우 관점의 설명은 `main/claude-pm/design-knowledge/EDITING.md` 참조.

### `window.editTextBlock(blockId, opts)`

기존 **텍스트 블록**의 내용·스타일을 수정한다. opts 중 전달된 필드만 변경하고 나머지는 유지한다. 한 호출이 undo 1단위(`pushHistory`).

```js
window.editTextBlock('tb_a1b2', { color: '#FF3B30' })
window.editTextBlock('tb_a1b2', { fontSize: 100 })
window.editTextBlock('tb_a1b2', { content: '단 하나의 선택', fontWeight: 600, align: 'center' })
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `blockId` | string | 대상 텍스트 블록 id (`tb_xxx`) |

| 옵션 | 타입 | 범위/값 | 설명 |
|------|------|---------|------|
| `content` | string | — | 텍스트 내용 교체. 생략 시 기존 유지 |
| `color` | hex | `#RRGGBB` | 글자 색 |
| `fontSize` | number (px) | 8–400 (정수) | 폰트 크기 |
| `fontWeight` | number\|string | 100–900 또는 `normal`\|`bold` | 굵기 |
| `align` | string | `left` `center` `right` | 정렬 |

**반환**: 성공 시 `{ ok: true, blockId, type, before, applied }`. 대상이 없으면 `{ ok: false, code: 'NOT_FOUND' }`, 사용자가 편집 중이면 `{ ok: false, code: 'USER_BUSY' }`.

> 텍스트 블록 전용. 에셋·구분선 등 비텍스트 블록은 수정 대상이 아니다.

---

### `window.getBlockById(id)`

id로 블록 요소를 찾아 반환한다. 없으면 `null`.

```js
const el = window.getBlockById('tb_a1b2')
if (el) { /* ... */ }
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `id` | string | 블록 id (`tb_xxx` 등) |

**반환**: 해당 블록 HTMLElement 또는 `null`.

---

### `window.selectBlock(id)`

id로 블록을 선택 상태로 만든다(속성 패널 활성화·핸들 표시). UI 선택만 수행한다.

```js
window.selectBlock('tb_a1b2')
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `id` | string | 선택할 블록 id |

**반환**: 선택 성공 시 `true`, 블록이 없으면 `false`.

---

### `window.getCanvasState(sectionId?)`

캔버스의 섹션/블록 트리를 읽기 전용으로 반환한다. 특정 문구의 `blockId`를 찾는 용도. `sectionId`를 주면 해당 섹션만 반환한다.

```js
const state = window.getCanvasState()              // 전체
const one   = window.getCanvasState('sec_wd3nixu') // 특정 섹션만
// state.sections[].blocks[] 에서 text 매칭으로 blockId 탐색
```

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `sectionId` | string | (선택) 특정 섹션 id. 생략 시 전체 섹션 |

**반환**:
```jsonc
{
  ok: true,
  sections: [
    {
      sectionId: 'sec_xxx',
      name: '섹션 이름',
      blocks: [
        { blockId: 'tb_xxx', type: 'h1', text: '메인카피', color: '#333333', fontSize: 104, align: 'center' }
      ]
    }
  ]
}
```

---

### `window.addAssetBlock` — `sectionId` 추가

기존 `addAssetBlock(preset?, opts?)`의 `opts`에 **`sectionId`** 가 추가되었다. 지정하면 선택된 섹션이 아니라 **해당 섹션**에 이미지 자리를 추가한다. 생략 시 기존대로 현재 선택된 섹션에 추가된다.

```js
window.addAssetBlock('standard', { sectionId: 'sec_wd3nixu' })
```

| 옵션 | 타입 | 설명 |
|------|------|------|
| `sectionId` | string | (선택) 대상 섹션 id. 생략 시 현재 선택된 섹션 |

---

## 변경 이력

| 날짜 | 버전 | 변경 |
|------|------|------|
| 2026-04-03 | v1 | 초안 — 기본 add 함수 파라미터 추가, activateCol 신규 |
| 2026-04-03 | v1.1 | paddingX 옵션 추가 — `addSection`, `addTextBlock` 양쪽 지원 |
| 2026-04-03 | v1.2 | 패딩 아키텍처 변경 반영 — `applyPagePadX` 신규 API, 페이지/섹션/블록 3단계 우선순위, `padXIncludesAsset` 플래그 추가 |
| 2026-04-03 | v1.3 | Sub-Section 블록 API, 조커 블록 API 추가 (Figma 임포트 파이프라인 대응) |
| 2026-04-04 | v1.4 | `addSection paddingY` 옵션 추가. `addTextBlock content` `\n` 줄바꿈 지원(pre-wrap). `addLabelGroupBlock shape: 'circle'` 추가. Sub-Section `fullWidth` 모드 신규 (이중 배경 섹션용). `activateSubSection` / `deactivateSubSection` 공개 API 추가. 다크모드 텍스트 커서 색상 수정 (`caret-color: var(--ui-text-dim)`) |
| 2026-04-04 | v1.5 | **버그 수정**: (1) Frame(sub-section) 내부에 블록 DnD 삽입 가능 — `bindSubSectionDropZone` 정상화. (2) 플로팅 패널에서 Frame 선택 상태에서도 내부 삽입 동작 — `insertAfterSelected` `selected` 조건 제거. (3) Shape 블록(`position:absolute`) HTML5 drag 허용 — `sub-section-inner` 내부는 dragstart 차단 해제. (4) 텍스트 블록 PPT 스타일 플레이스홀더 — `data-is-placeholder="true"` 속성, 더블클릭 시 전체선택, blur 시 복원. (5) 전 블록 아웃라인 통일 — `1px solid, outline-offset: -1px`, 이중 outline(box-shadow) 제거 |
| 2026-04-07 | v1.7 | 스크래치패드 API 섹션 추가 — `_scratchAddAndSave`, `clearScratchPad`, `initScratchPad`, `switchScratch`, `switchScratchPage` |
| 2026-04-07 | v1.8 | **API 리네임**: `addSubSectionBlock` → `addFrameBlock`, `activateSubSection` → `activateFrame`, `deactivateSubSection` → `deactivateFrame`, `_activeSubSection` → `_activeFrame`, `.sub-section-block` → `.frame-block`, `.sub-section-inner` 제거됨 (frame-block이 직접 컨테이너 역할). **신규**: `addNewGridBlock(cols, rows, opts)` — 기존 `addRowBlock` 대체. `addTextBlock` wrapper 자동 래핑 명세 추가. **삭제**: `addRowBlock`, `activateCol`, `col-active` |
| 2026-04-08 | v2.0 | **`addFrameBlock` radius 옵션 추가**: `radius: number` 파라미터 추가 — `border-radius` + `overflow:hidden` 적용, `dataset.radius` 저장. fullWidth/freeLayout 양쪽 지원. `goditor_runner.js` frame/sub-section layout에서 `row.radius` 필드 자동 적용 |
| 2026-04-08 | v1.9 | **freeLayout 절대좌표 지원**: `addTextBlock` / `addAssetBlock`에 `x`, `y`, `width` 옵션 추가. freeLayout Frame 내부에서 해당 값이 있으면 absolute 고정 위치로 배치, 없으면 기존 자동 스택 동작 유지. `dataset.offsetX` / `dataset.offsetY` 저장으로 재로드 시 복원 보장. `_insertToFlowFrame(makeBlockFn, opts)` 시그니처 확장 |
| 2026-04-05 | v1.6 | **Shape 블록 완성**: (1) `deselectAll()`에 `.shape-block` 누락 추가 — 선택/해제 정상화. (2) `prop-shape.js` 신규 — `showShapeProperties(block)` 구현 (색상/두께/W·H). (3) 4코너 리사이즈 핸들 추가 — `calc(7px * var(--inv-zoom))` 배율 독립 크기, 저장 시 자동 제거. (4) 핸들 리사이즈 시 `block.left/top` 고정(0,0) — Frame(ss)만 리사이즈하도록 수정. (5) shape DnD: mousedown 드래그 제거, `isInnerBlock`에서 제외 → Frame 전체 HTML5 DnD로 이동. (6) 호버 `::after { background: var(--sel-color-fill) }` 추가 — 다른 블록과 일관성. |
| 2026-05-24 | v2.1 | **Phase 4 편집/조회 API**: `editTextBlock(blockId, opts)`(텍스트 블록 수정 — content/color/fontSize/fontWeight/align), `getBlockById(id)`, `selectBlock(id)`, `getCanvasState(sectionId?)` 추가. |
| 2026-06-15 | v2.3 | **신규 블록 add/update API 섹션 추가**: addCanvasBlock/addLinerBlock/addVectorBlock/addStickerBlock/addComparisonBlock/addMockupBlock/addLaurelBlock/addStepBlock/addBanner02Block/addGradientBlock/addChatBlock/addSpeechBubbleBlock/addIconifyBlock + 각 `update*Block`. **정정**: `addCardBlock` → DEPRECATED(`addCanvasBlock({cardMode:'simple'})`로 대체). `addNewGridBlock` → SEALED(2026-06-08, `null` 반환) 경고 추가. `activateCol` 잔존 참조 정리. |
| 2026-05-25 | v2.2 | **`addPresetRow(type)` 문서화** — img1/img2/img3/text-img 다중 이미지 레이아웃 (MCP `add_asset_block`/`build_basic_section`이 호출하는 실제 함수). **정정**: v2.1의 "`addAssetBlock` opts에 sectionId 추가"는 부정확 — sectionId는 **MCP `add_asset_block` 도구 레이어**에 추가된 것으로, main.js 브리지가 대상 섹션을 `selectSection`한 뒤 `addPresetRow`를 호출하는 방식. `window.addAssetBlock` 시그니처 자체는 불변. |

---

## 모달 「프레임화 하기」 (M1 · 2026-10-04)

| 함수 | 하는 일 |
|------|---------|
| `window.canFrameifyModal(el)` | `{ ok, reason }` — 1차는 세로 형태 넷(plain·titled·dashed·icon-stack)만 `ok`. 가로 형태(icon·grid-2)의 `reason` = 「가로로 늘어선 모달은 프레임이 세로로만 쌓여서 아직 그대로 옮길 수 없습니다」 |
| `window.frameifyModal(elOrId)` | 모달 → 스택(fullWidth) 프레임 + 텍스트블럭(제목·본문)(+아이콘블럭). 화면은 같게(골든 `tests/dom/modal-frameify-pixel`). 히스토리 «양쪽 끝» — ⌘Z 한 번이면 모달로 돌아온다. 새 프레임을 돌려주고 고른다. 거절이면 `null` + 토스트 |

- 바뀐 프레임에는 `data-row-text-style`(본문 글자 꼴 JSON)이 심긴다. 그 프레임을 고른 채 `addTextBlock('body')` / `addBlankTextBlock('body')` 를 부르면 새 줄도 같은 꼴로 들어간다(명시 opts 가 이긴다).
- 사용자 손짓 = 모달 우측 패널 「형태」 드롭다운 › 「구조」 › 「프레임화 하기」.
