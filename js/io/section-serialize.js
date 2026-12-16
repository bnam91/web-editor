/* ══════════════════════════════════════════════════════════════════════════
   section-serialize.js — «캔버스 직렬화 세척»의 단일 진실원(single source of truth).
   ───────────────────────────────────────────────────────────────────────────
   getSerializedCanvas(save-load.js) 가 «캔버스 전체 클론»에 하던 세척 파이프라인을
   여기 한 곳에 모은다. 이유:
     ⑴ getSerializedCanvas 는 이 함수를 클론에 적용해 그대로 innerHTML 을 반환한다
        (바이트 동일 — 연산·순서 그대로 옮김).
     ⑵ 협업 undo 의 «라이브 가드»는 «라이브 섹션 1개»가 스냅샷 안에서 어떻게 직렬화되는지를
        재현해야 오경보가 안 난다(R1: «최소»가 아니라 «전체 파이프라인의 섹션판»). 그래서
        serializeSectionClone 이 «같은» serializeCleanRoot 를 섹션 1개짜리 래퍼에 적용한다.
   ⇒ 두 경로가 코드를 «공유»하므로 세척 목록이 갈릴 수 없다(drift 불가). 이게 R1 의 구조적 보장.

   ★플레인 스크립트(모듈 아님)로 두어 save-load(모듈)보다 «먼저» 실행되게 한다 —
     모듈은 defer 라 모든 플레인 스크립트 뒤에 돈다. getSerializedCanvas 는 런타임(사용자
     동작·자동저장)에 불리므로 window.serializeCleanRoot 는 항상 준비돼 있다(market-merge.js
     와 같은 로드 계약). 순수 DOM API 만 쓰고 import 가 없어 테스트에서 단독 로드 가능.
═══════════════════════════════════════════════════════════════════════════ */
(function () {
  /* ══ 런타임 전용 마커 — «단일 진실원» ═══════════════════════════════════════
     ★성질 우선. 「-line-selected 로 끝나면 줄 선택 마커다」는 이 레포의 «규칙»이지
       bn2/grd 라는 «명단»이 아니다. 그래서 앞으로 생길 xxx-line-selected 는
       아무 파일도 안 고쳐도 자동으로 벗겨진다.
       ⛔이게 없으면: 새 컴포넌트가 자기 줄 마커를 만드는 날, 「6자리 다 지웠나」로 세는
         명부는 조용히 통과하고 마커는 템플릿·저장본·PNG 로 샌다(2026-09-09 «7번째 문»).
     ★성질로 못 묶이는 것만 아래 «현재 목록»에 둔다. 이름에 규칙이 없어서지 원리가 달라서가 아니다.
       ⇒ 늘어날 수 있다. 늘릴 땐 «여기 한 곳만» 고친다 — market-merge·version-diff 도 이걸 읽는다.
     ⚠️'tiny'(스티커)·'lazy-unloaded'(가상화)는 여기 안 넣는다 — 조건부(특정 블록에서만)라
       전역 sweep 대상이 아니다. 아래 serializeCleanRoot 안에서 따로 걷는다.
     ★C③(2026-10-09) 'multi-selected' — «여러 개 골랐다» 표식이 'selected' 와 짝인데 목록에
       없어서 저장물·undo 스냅샷에 샜다(실측 기준 sha 1fe77e38: 섹션 셋을 ⌘클릭하고 저장하면
       저장물에 3건). 'selected' 는 벗겨지고 'multi-selected' 만 남아 CSS 가 없어 «안 보이는»
       유령이 되고, 다시 열면 상자선택의 섹션 길(js/scratch-pad.js — 「이미 multi-selected 면
       건너뛴다」)이 그 섹션을 ★전부 건너뛴다(실측: 두 섹션에서 고른 수 0). js/history.js 의
       협업 undo 범위 가드(`.multi-selected` 가 있으면 scoped undo 포기)도 영구히 꺼진다.
     ⚠️여기 RE 를 `/(?:^|-)selected$/` 로 넓히면 이것까지 «성질»로 묶이지만, 그 RE 는
       item-selected · scratch-selected · grd-cell-selected · is-selected ·
       *--selected(패널 UI 4종) 까지 새로 잡는다.
     ⚠️★★2026-10-09 ★정정 — ★윗줄의 「★24종」은 ★★미확인 수였다.
       ★그 수는 ★«사용 자리» grep 이 ★조각(`-line-selected`·`_selected`)까지 ★잡은 ★날것이다
         (★다시 재니 ★날것은 ★정확히 ★24 — ★그래서 ★맞아 보였다).
       ★★다시 센 법: ★★«정의 자리» ★둘의 ★합집합 —
         ⒜ `grep -rhoE '\.[A-Za-z0-9_-]*selected\b' css/*.css`            ⇒ ★15종
         ⒝ `grep -rhoE "classList\.(add|remove|toggle|contains)\('…'" js/` ⇒ ★15종
         ⇒ ★★합집합 ★★16종  (⛔`git grep -o` 는 ★이 자리에서 ★0건을 내 ★자가 ★죽은 줄 알았다 —
            ★양성대조로 ★잡았다. ★`grep -rhoE` 로 ★바꿔 쟀다.)
       ⚰️★★2026-10-10 ★정정 — ★위 ★「16」도 ★틀린 수였다. ★참값은 ★★17 이다(`stb-step-selected` ★누락).
         ★그래서 ★이제 ★이 수를 ★주석이 ★들지 ★않는다 — ★`tests/unit/selected-marker-census.test.mjs` 가
         ★«정의 자리»에서 ★떠서 ★★«이름 명부»로 ★양방향 단언한다(⛔수를 ★박지 ★않는다).
         ★★「수를 적으면 ★그 수가 ★틀린다」가 ★이 머리말에서 ★★두 번 ★났다.
       ★★2026-10-10 기준 — ★덮임 ★11 · ★구멍 ★6 (★그 6은 ★전부 ★저장 루트 ★밖이다 · 명부는 ★그 검사 파일에):
         ★★구멍: scratch-selected · todo-pin--selected · is-selected ·
                assets-grid-card--selected · assets-row--selected · ck-item--selected
       ★★⛔금지의 ★«범위»를 ★갈라 적는다 (★2026-10-10 · ★다음 사람이 ★넓게 ★읽지 ★않게):
         ★★⛔금지 = ★RE 를 ★`/(?:^|-)selected$/` 로 ★넓혀 ★★«여덟 종을 ★한꺼번에» 묶는 것.
            ★까닭 — ★그 여덟은 ★«저장돼야 하나»가 ★종마다 ★다르고, ★여섯은 ★저장 루트 ★밖이라
            ★묶으면 ★«무해한 것»까지 ★벗겨 ★무엇을 ★막는지 ★모르는 ★죽은 규칙이 된다.
         ★★✅금지가 ★아닌 것 = ★★«한 갈래»를 ★성질로 ★묶는 것. ★2026-10-10 에 ★`cell` 갈래를 ★더했다
            (`/(?:^|-)(?:line|cell)-selected$/`). ★근거 — ★그 갈래에 드는 것은 ★census 17종 중
            ★`cell-selected`(표 셀 · ★이미 명부에 있었다)와 ★`grd-cell-selected` ★둘뿐이고,
            ★둘 다 ★저장 루트 ★안이며 ★둘 다 ★벗겨야 한다. ★음성대조는 ★그 검사 파일 ★A4-C3 가 든다
            (★여섯 구멍이 ★이 RE 에 ★안 걸리는지를 ★종마다 ★단언한다).
     ★★그중 ★셋은 ★★2026-10-09 에 ★★«해당 없음»으로 ★닫혔다 — ⛔다시 쫓지 마라:
       ★★`scratch-selected` · `todo-pin--selected` ⇒ ★★저장 클론에 ★★애초에 ★안 든다.
         ★계층(★실앱에서 ★재서 ★확인): `#canvas-wrap > #canvas-scaler > [ #todo-pin-overlay , #canvas ]`
         ★`.scratch-item` 의 ★부모 = ★`#canvas-scaler`(js/scratch-pad.js:1139 `scaler.appendChild(el)`)
         ★저장 루트  = ★`canvasEl.cloneNode(true)` = ★`#canvas`(js/io/save-load.js:606)
         ⇒ ★★둘은 ★`#canvas` 의 ★★«형제»다. ★★양방향 실측:
             ★제품 자리 그대로 ⇒ 저장 글자에 ★0건 /  ★★일부러 `#canvas` 안에 두면 ⇒ ★★1건
           (★그 양성대조가 ★★「0건」이 ★자의 고장이 ★아님을 ★받친다)
         ⚠️★`js/scratch-pad.js:1077` 의 「`#canvas-scaler` 의 자식」을 ★★«캔버스 안»으로 읽으면 ★틀린다 —
           ★`#canvas-scaler` 와 ★`#canvas` 는 ★★다른 요소다.
         ★★문이 ★둘이라 ★둘 다 봤다 — ★스크래치는 ★DOM 말고 ★«데이터»로도 저장된다
           (`proj.pages[].scratchpad` 매니페스트). ★그 꼴의 ★칸 명부는 ★정의 자리 하나다:
             `js/scratch-pad.js` ★`SCRATCH_ITEM_KEYS = ['src','x','y','w','id','g','linkDy','fx','ocr']`
             ⇒ ★선택 칸이 ★★없다. ★선택은 ★`_selectedItems`(런타임 Set) ＋ ★DOM 클래스에만 산다.
           ⚠️★★이쪽은 ★★«읽음»이다 — ★★행위로 ★안 쟀다(★스크래치 항목 없이 ★매니페스트를 ★못 띄웠다).
             ⇒ ★★닫혔다고 ★읽되 ★★«DOM 문»만 ★실측이다.
       ★★`item-selected` ⇒ ★★가드 ★0건(★전부 `remove`→`add`) = ★«꾸밈만».
         ★★단 ★★«세척 명부가 ★넷»의 ★★증인이다 — ★capture-safety 와 ★export-html 은 ★이것을 ★벗기는데
         ★★여기(저장 명부)에는 ★★없다. ⇒ ★그 넷은 ★`js/io/capture-safety.js` ★머리말에 적어 뒀다.
     ⚰️★★★`grd-cell-selected` — ★2026-10-10 에 ★고쳤다. ★그리고 ★★2026-10-09 의 ★«무게 0» 판정이
       ★★틀렸다. ★★«자가 ★맞게 돌았는데도 ★틀린» 판이라 ★그 까닭을 ★남긴다.
       ★어제 적은 것: 「자 = «읽어서 결정하는» 자리 전수(add/clear 제외) ⇒ ★0건 ⇒ 새도 ★죽는 기능
         0개 · ★꾸밈만 샌다(유령 셀 하이라이트 · 다음 그리드 조작의 clear 가 지운다)」
       ★★그 자는 ★★맞게 돌았다 — ★2026-10-10 에 ★다시 세어도 ★읽는 자리는 ★0건이다
         (★add 1 = prop-grid.js:194 · ★clear 3 = editor.js:3938 · prop-grid.js:142·177).
       ★★★그런데 ★자가 ★좁았다. ★이 누수는 ★«클래스를 ★읽어서»가 ★아니라 ★★두 길로 ★기능을 깬다:
         ⒤ ★★«문자열을 ★해시해서» — ★비교 키. ★실측: 섹션 해시 `b8315380`(선택 전) →
            `805b8dc8`(빈 칸을 ★고르기만 했을 때). ★협업 라이브 가드(js/history-diff.js
            planScopedUndo)가 ★「체크포인트 후 ★원격 변경」으로 ★읽는 자리다.
            ★고친 뒤 ★같은 장면에서 ★해시가 ★★`b8315380` 으로 ★돌아왔다(= 선택 전 값).
         ⅱ) ★★«CSS 규칙이 ★같이 ★수확되어» — ★배송본. `css/editor-blocks.css:1799` 의
            `#canvas .grid-block .grd-cell-selected` 가 ★`js/io/export-css-collect.js` 의
            ★배제 정규식을 ★★통과했고, ★내보낸 HTML 에는 ★`<div id="canvas">` 래퍼가 ★있다.
            ⇒ ★★배송본을 ★★렌더해 재니 ★★computed `rgb(45,111,232) 0 0 0 2px inset` —
              ★★«고르지도 않은 칸»에 ★테두리가 ★★그려졌다. ★★«꾸밈»이 ★아니다.
       ★★⇒ ★교훈: ★★«한 축의 ★0건 ≠ ★결함 0». ★자를 적을 때 ★★«그 자가 ★못 보는 길»을 ★같이 적어라.
         ★이 자가 ★못 본 길이 ★바로 ★★«해시»와 ★«CSS 수확»이었다.
       ★★⇒ ★그리고 ★★«다시 열면 ★테두리가 ★남는다»는 ★★거짓이었다(2026-10-10 · 행위로 쪼갰다):
         ★저장본 1건 → innerHTML 주입 후 1건 → ★★이 명부의 세척 통과 후 ★★여전히 1건 →
         ★`rebindAll` 후 ★0건. ⇒ ★가려 준 것은 ★세척이 ★아니라 ★★«그리드 재렌더»다 = ★★«우연한 방어».
         ★그래서 ★`tests/dom/grid-cell-selected-leak.dom.spec.js` ★L2 는 ★★«열기 세척» ★그 연산만
         ★따로 잰다 — ⛔재렌더에 ★가려지지 ★않게.
       ★★잠그는 자: ★`tests/dom/grid-cell-selected-leak.dom.spec.js`(L1~L6 · ★핀 `be4ebbc10c77`
         에서 ★여섯 ★전부 빨강 ×3) ＋ ★`tests/unit/selected-marker-census.test.mjs`.
       ⚠️대조 — 'multi-selected' 는 ★≥4기능이 죽었다(상자선택 · scoped undo ·
       ★자산패널 ⌫ 양보(js/panels/assets-panel.js:100·114) · ★화살표 미세이동
       (js/editor.js _freeNudgeTargets)). ★그래서 그건 고쳤고 이건 티켓이다. */
  /* ══ T-031 video-pending 스냅샷 스코프 사이드카 ═══════════════════════════════
     문제: 아래 serializeCleanRoot 의 T-012 안전장치(video-pending → "업로드대기" 빈
     상태로 세척)는 pushHistory 가 쓰는 getSerializedCanvas 스냅샷도 «그대로» 거친다.
     그래서 트림 핸들을 드래그할 때마다(js/props/asset-video-trim.js pushHistory) 찍히는
     undo 스냅샷도 전부 "빈 에셋"으로 찍혀, ⌘Z 한 번에 트림이 아니라 «영상 자체»가
     사라지는 데이터손실 회귀가 난다(2026-09-15, T-012 직후 예측·실측 재현).
     ⇒ 원본(dataURL/파일)은 직렬화되는 문자열 «밖»에 따로 보관하고, undo/redo·페이지전환
       으로 스냅샷을 되돌릴 때 (js/history.js restoreSnapshot/restoreSnapshotScoped,
       js/io/save-load.js switchPage/deletePage, rebindAll 직후) 원본을 찾아 다시
       연결한다.
     ★2026-09-15 2차 수정(a1-a3 코드리뷰 지적): 최초 구현은 block.id → 마지막 값 «하나»만
       덮어쓰는 전역 Map 이었다 — 그러면 (1) 지운 영상 → 무관한 편집 → ⌘Z 한 번 만으로도
       "무관한 편집"이 아니라 «지운 영상»이 되살아나고(그 스냅샷은 삭제 후 상태인데도
       전역 캐시엔 삭제 전 값이 여전히 남아있어서), (2) 트림을 여러 번 고친 뒤 되돌려도
       구간이 «그 시점 값»이 아니라 «최신 값»으로 붙었다(전역 슬롯이 하나뿐이라 되돌릴
       스냅샷마다 다른 값을 못 가짐), (3) 세션 내내 모든 video-pending 블록의 원본
       dataURL(블록당 최대 ~66MB)이 한 번 캐시되면 안 비워졌다.
       ⇒ 캐시를 전역 Map 이 아니라 «각 스냅샷/페이지 객체가 직접 들고 다니는 사이드카
       객체»로 바꾼다 — getLastVideoPendingSidecar() 가 «바로 직전» serializeCleanRoot
       호출(=이 스냅샷을 만든 그 호출) 하나가 발견한 것만 돌려주므로, 호출자(history.js
       pushHistory/init, save-load.js flushCurrentPage)가 그 스냅샷/페이지 객체에
       videoPendingSidecar 로 붙여 «그 시점 전용»으로 들고 다닌다. reattachVideoPendingBlocks
       는 복원하는 «그 스냅샷의» 사이드카만 받아쓰므로, 무관한 스냅샷을 복원할 땐 그
       스냅샷의 사이드카가 비어 있어(또는 다른 값이라) 잘못 되살아나지 않는다. 메모리도
       history MAX_HISTORY(50)·페이지 수만큼만 살아있는 만큼만 쥔다(전역 누적 없음).
       js/effects/redact-mosaic.js 의 _fullResCache(WeakMap, DOM 노드 자신이 키)와 원리는
       같다(무거운 데이터를 직렬화 밖에 둔다) — 다만 여긴 undo/redo 가 캔버스 innerHTML 을
       통째로 교체해 DOM 인스턴스 자체가 갈리므로(같은 id, 다른 노드) 노드가 아니라
       block.id 문자열을 키로 쓰는 «그때그때의» 일반 객체다.
     ⛔진짜 파일 리로드(앱 재시작 후 프로젝트 다시 열기)에는 안 쓰인다 — 로드된 데이터에
       videoPendingSidecar 필드 자체가 없어(저장 파일엔 안 실린다) 자연히 T-031 의도된
       "빈 업로드대기" 로 떨어진다. */
  let _lastSweepSidecar = null;

  /** 지우기 «직전»에 원본을 «이번 sweep 전용» 사이드카에 남긴다(serializeCleanRoot 가
   *  호출 때마다 새로 연다 — 전역이 아니다). ab 는 (라이브가 아니라) 클론일 수 있지만
   *  cloneNode(true) 가 dataset 을 그대로 복사하므로 값은 동일하다. */
  function captureVideoPendingState(ab, into = _lastSweepSidecar) {
    if (!into || !ab || !ab.id) return;
    const imgSrc = ab.dataset.imgSrc;
    if (!imgSrc) return; // 아직 업로드 전(진짜 빈 상태) — 캐시할 게 없다
    into[ab.id] = {
      imgSrc,
      fit: ab.dataset.fit || 'cover',
      trimIn: ab.dataset.trimIn,
      trimOut: ab.dataset.trimOut,
      playbackRate: ab.dataset.playbackRate,
    };
  }

  /** «바로 직전» serializeCleanRoot 호출(=getSerializedCanvas 로 방금 만든 그 스냅샷)이
   *  발견한 video-pending 원본들. 호출자는 getSerializedCanvas() 직후 «같은 동기 구간»
   *  에서 이걸 읽어 자기 스냅샷/페이지 객체에 videoPendingSidecar 로 붙여야 한다 — 다음
   *  serializeCleanRoot 호출(다른 스냅샷·템플릿저장·섹션복사 등 무엇이든)이 오면 갱신돼
   *  버린다. */
  function getLastVideoPendingSidecar() {
    return _lastSweepSidecar || {};
  }

  /** undo/redo·페이지전환으로 캔버스가 통째로(또는 부분) 갈린 뒤 호출 — «빈 업로드대기»로
   *  찍힌 video-pending 블록 중 «지금 복원하는 이 스냅샷/페이지 자신의» sidecar 에 원본이
   *  있으면 다시 붙인다. root 는 보통 #canvas. sidecar 는 복원 대상 스냅샷/페이지 객체가
   *  들고 있던 videoPendingSidecar(js/history.js·js/io/save-load.js 가 rebindAll(opts)로
   *  넘긴다) — 없으면(진짜 파일 리로드 등) 아무것도 되살리지 않는다. */
  function reattachVideoPendingBlocks(root, sidecar) {
    if (!root || !root.querySelectorAll || !sidecar) return;
    /* ⛔[data-asset-type="video-pending"] 로는 못 고른다 — 지우기 자체가 assetType 도
       delete 목록에 넣는다(위 T-012 목록: 'assetType' 포함), 그래서 스냅샷 문자열엔 이
       마커가 «이미 없다». id 가 sidecar 에 있는지만으로 판정한다 — sidecar 는 애초에
       «이 스냅샷을 만들 때» video-pending 이었던 블록만 담는다. */
    root.querySelectorAll('.asset-block').forEach(ab => {
      if (ab.dataset.imgSrc) return; // 이미 원본이 있다 — 손대지 않는다
      const cached = ab.id ? sidecar[ab.id] : null;
      if (!cached) return; // 이 스냅샷의 sidecar 엔 없음 — 의도된 "빈 업로드대기" 그대로 둔다(T-031)
      ab.classList.add('has-image');
      ab.dataset.assetType = 'video-pending';
      ab.dataset.imgSrc = cached.imgSrc;
      ab.dataset.fit = cached.fit;
      if (cached.trimIn  != null) ab.dataset.trimIn  = cached.trimIn;
      if (cached.trimOut != null) ab.dataset.trimOut = cached.trimOut;
      if (cached.playbackRate != null) ab.dataset.playbackRate = cached.playbackRate;
      const overlayEl = ab.querySelector('.asset-overlay');
      const overlayHTML  = overlayEl ? overlayEl.innerHTML : '';
      const overlayStyle = overlayEl ? overlayEl.getAttribute('style') || '' : '';
      const grainEl = ab.querySelector('.asset-grain');
      const grainStyle = grainEl ? grainEl.getAttribute('style') || '' : '';
      const grainIntensity = grainEl ? grainEl.dataset.grainIntensity || '' : '';
      const collabEl = ab.querySelector(':scope > .asset-collab');   /* ★1013t2A2 — ⌘Z·페이지전환으로 되살릴 때도 ×·로고2·3 을 살린다(LC10b) */
      ab.innerHTML = `
        <div class="asset-img-clip"><video class="asset-img asset-video" src="${cached.imgSrc}" style="object-fit:${ab.dataset.fit}" muted loop playsinline></video></div>
        <button class="asset-overlay-clear" title="영상 제거">✕</button>
        <div class="asset-overlay" ${overlayStyle ? `style="${overlayStyle}"` : ''}>${overlayHTML}</div>`;
      if (collabEl) ab.insertBefore(collabEl, ab.querySelector(':scope > .asset-overlay'));
      if (grainEl) {
        const doc = ab.ownerDocument || document;
        const newGrain = doc.createElement('div');
        newGrain.className = 'asset-grain';
        if (grainStyle) newGrain.setAttribute('style', grainStyle);
        if (grainIntensity) newGrain.dataset.grainIntensity = grainIntensity;
        ab.appendChild(newGrain);
      }
      const clearBtn = ab.querySelector('.asset-overlay-clear');
      if (clearBtn) clearBtn.addEventListener('click', e => {
        e.stopPropagation();
        window.clearAssetImage?.(ab);
      });
      ab.querySelectorAll('.overlay-tb').forEach(b => { b._blockBound = false; window.bindBlock?.(b); });
      /* ★최초 업로드 경로(image-handling.js setAssetVideoFromSrc)와 같은 재생 동작 — 되살린
       * <video> 도 loadedmetadata 뒤 재생을 건다(a1-a3 지적, 2026-09-15: 안 걸면 undo/redo·
       * 페이지전환 뒤 되살아난 미리보기가 첫 프레임에 멈춰 있다). ⛔trimIn/trimOut 은 거기와
       * 달리 «리셋하지 않는다» — 여긴 새 업로드가 아니라 복원이라 캐시된 트림값을 그대로 쓴다. */
      const _video = ab.querySelector('.asset-video');
      if (_video) {
        _video.addEventListener('loadedmetadata', () => { _video.play().catch(() => {}); }, { once: true });
      }
    });
  }

  /* ★★★2026-10-12 — ★`dragging` 가족을 ★★규칙으로 ★덮는다(★지디 · ★R3 처방).
     ★★왜: ★명부(`RUNTIME_MARKER_CLS`)는 ★`indexOf` ★★완전일치라 ★★`frame-child-dragging` 이 ★샜다
       ⇒ ★그 토큰이 ★직렬화 스냅샷에 ★실려 ★드래그 ★시작 표본이 ★«표식이 든 캔버스»를 ★찍었다
       ⇒ ★★R3(`tests/dom/free-frame-grid-width-roundtrip`)의 ★⌘Z 걸음이 ★한 칸 ★어긋났다.
     ★★행위로 ★닫았다(2026-10-12): ★그 토큰 ★하나를 ★명부에 ★더하니 ★R3 ★green 3/3 —
       ★제품의 ★`classList.add` 도 ★CSS 규칙도 ★그대로 ★둔 채였다. ⇒ ★★«보이는 자르기»는 ★무죄다.
     ★★실측 — ★`*dragging` 클래스 ★★★14종 중 ★덮이던 것 ★★1종(`'dragging'`) ⇒ ★★구멍 ★★13종.
       ⚠️★처음 ★★13종이라 ★적었다 — ★`git grep -E` 가 ★★`\b` 를 ★몰라 ★CSS 쪽 자가 ★★0건이었다(★죽은 자).
       ★참값은 ★★14종이고 ★★`tests/unit/runtime-marker-dragging-roster.test.mjs` 가 ★그 수를 ★★매번 ★다시 ★센다.
     ★★그리고 ★★둘째 명부가 ★있었다 — ★`js/io/save-load.js` 의 ★`[data-pos-dragging], .pos-dragging` ★별도 청소
       ⇒ ★누군가 ★같은 병을 ★`pos-dragging` 에서 ★맞고 ★«두 번째 자리»에 ★고쳤다. ★★그래서 ★규칙으로 ★합친다.
     ★★지키는 자: ★`tests/unit/runtime-marker-dragging-roster.test.mjs`
       ⇒ ★이 줄을 ★좁히면 ★그 벌의 ★★주 단언이 ★빨개진다(★★고치기 전 판에서 ★13종 ★빨강을 ★확인했다).
     ⛔`'dragging'` 토큰은 ★명부에 ★그대로 ★둔다 — ★그 명부 주석이 「사람이 읽으라고 남긴다」라 ★적었다. */
  const RUNTIME_MARKER_RE  = /(?:^|-)(?:(?:line|cell)-selected|dragging)$/;
  const RUNTIME_MARKER_CLS = [
    'selected', 'multi-selected', 'frame-entered', 'ci-selected', 'ci-active', 'row-active',
    'cell-selected',                             // ★RE 가 이미 잡는다(`-cell-selected`). 「지금 무엇이 있나」를 사람이 읽으라고 남긴다
    'item-selected',                             // ★라벨 항목(2026-10-10 A4) — 저장본 1건 · 섹션 해시 `a1ad09e8`→`b4189398` 실측
    'bn2-line-selected', 'grd-line-selected',   // ★RE 가 이미 잡는다. 「현재 무엇이 있나」를 사람이 읽으라고 남긴다
    'bn2-line-empty',                            // 빈 줄 플레이스홀더 (편집 전용)
    'stb-step-selected',                         // 스텝 마커의 «옛 이름» — 규칙 밖 이름이라 저장본에 샜다(2026-09-15). 새 이름 stb-line-selected 는 RE 가 잡는다
    'editing', 'img-editing', 'sec-bg-editing', 'group-selected', 'group-editing',
    'cmp-img-editing',                           // ★1012t1D3 비교 이미지 칸 «편집 중»(js/blocks/comparison-img-edit.js) — 규칙 밖 이름이라 손으로 든다.
                                                 //   안 들면 히스토리 스냅숏이 «클래스만 다른» 두 표본이 되어 무변화 중복 차단이 못 걸러 ⌘Z 첫 번이 무효(이벨류에이터 실측).
                                                 //   편집 칩은 .img-edit-hint 라 아래 임시 DOM 철거 목록이 이미 걷는다.
    'star-mode',                                 // ★별 한 개 고르기 모드(1010t1b2) — ★규칙 밖 이름이라 ★손으로 든다.
                                                 //   ★짝 `star-cell-selected` 는 ★RE 가 잡는다(`-cell-selected`) ⇒ ★여기 안 적는다.
                                                 //   ★선례이자 경고: `stb-step-selected` 가 규칙 밖 이름이라 ★저장본에 샜다(2026-09-15).
    'dragging', 'ss-drag-over', 'drag-over', 'hovered',
    'gd-tg-host',
    'gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov-sec', 'gd-hov',
    'gd-has-sel', 'gd-tfc-sel', 'gd-scr-sel', 'gd-scr-multi', 'gd-scr-slice', 'gd-scr-hovsel',   // P1.5 ⓗ :has 비주어 자리 표식(js/block-drag.js _hmApply)   // P1.5 ㉮ 지나감 대상 표식(js/block-drag.js _hovApply) — 규칙 밖 이름                                // P1.5 ⓔ 글자 그라데이션 표식(js/props/text-block-color.js — 인라인 style 에서 파생) — 규칙 밖 이름
    'frame-see-through',                         // t2-07(261112) 지나감 아웃라인 표식(js/block-drag.js mouseenter) — 규칙 밖 이름이라 손으로 든다. 안 들면 저장본·⌘Z 표본에 샜다(nested-frame-width-cap W1)
    'pin-peek',                                  // ⑦ 섹션 핀 «전체 보기»(js/section-pin.js) — 저장·히스토리에 안 남긴다
    'sld-unfold',                                // SLIDE-CLICK-SELECT-DBL-UNFOLD-01 슬라이드 «펼침»(두 번 누름) — 편집 상태 · 저장·히스토리에 안 남긴다
    'sld-hs', 'sld-dot-hs-on',                   // SLIDE-DOTS-FIXED-ON-SCROLL-01 임시 가로 밀기 중 점 고정·활성 표식 — 저장·히스토리에 안 남긴다
    'pen-editing',                               // 펜 점 편집 대상 강조(js/pen-tool.js F15) — 규칙 밖 이름이라 손으로 든다. 안 들면 편집 중 표본에 실리고 Esc 가 걷는 순간 «미기록 변경»이 돼
                                                 //   ⌘Z 가 체크포인트를 먼저 쌓고 그 칸만 되돌렸다(인텔 261120 A1 DIAG: ⌘Z 뒤 len 5→6 · pos 4 · 점 그대로) — cmp-img-editing 과 같은 병
  ];
  /** 클래스 토큰 하나가 «런타임 전용»인가. */
  function isRuntimeMarker(cls) {
    return RUNTIME_MARKER_RE.test(cls) || RUNTIME_MARKER_CLS.indexOf(cls) !== -1;
  }
  /** el «자신»의 런타임 마커를 벗긴다(자손은 안 본다).
   *  ⛔classList 를 «순회»하지 않는다 — SVG 요소와 테스트 미니 DOM 에서 classList 가
   *    iterable 이 아닐 수 있다. class «속성»을 읽으면 셋 다에서 같게 돈다. */
  function stripRuntimeMarkers(el) {
    if (!el || !el.getAttribute || !el.classList) return el;
    const hits = String(el.getAttribute('class') || '').split(/\s+/).filter(isRuntimeMarker);
    if (hits.length) { el.classList.remove(...hits); if (!String(el.getAttribute('class') || '').trim()) el.removeAttribute('class'); }   // 마커만 있던 요소 = class 속성째(빈 class="" 를 남기면 옛 문서 바이트가 바뀐다 · 표 리뷰 1차 ②)
    return el;
  }
  /** 사본·클론 «하위 트리 통째»의 런타임 표식을 벗긴다(root 자신 포함) — keep 에 든 이름만 남긴다.
   *  쓰는 곳(P1.5 ❶ · 261125 리뷰): 붙여넣기·⌘D·⌥끌기 공용 문(editor.js _bindPastedEl · keep = 고름 둘 + gd-tg-host) ·
   *  PNG 클론(export-image.js · keep = gd-tg-host — 그림에 쓰는 표식) · 칸 범위 붙여넣기(frame-grid.js · keep 없음) · 섹션 변형 · 컴포넌트 선반. */
  function stripRuntimeMarkersTree(root, keep) {
    if (!root) return root;
    const nodes = root.querySelectorAll ? [root, ...root.querySelectorAll('[class]')] : [root];
    if (!keep || !keep.size) { nodes.forEach(stripRuntimeMarkers); return root; }
    nodes.forEach((el) => {
      if (!el.getAttribute || !el.classList) return;
      const hits = String(el.getAttribute('class') || '').split(/\s+/).filter((c) => c && isRuntimeMarker(c) && !keep.has(c));
      if (!hits.length) return;
      el.classList.remove(...hits);
      if (!String(el.getAttribute('class') || '').trim()) el.removeAttribute('class');
    });
    return root;
  }

  /** ★★파티클 ★움직임을 ★«쉬는 자리»로 되돌린다 (v1.5 ⑴ · 2026-10-09).
   *
   *  ★★왜 여기인가 — ★움직이개(js/fx/particles-animate.js)는 ★매 프레임 ★알맹이의 `transform` 을
   *    ★`translate(0,dy) rotate(…)` 로 ★덮는다. ★그 `dy` 는 ★★«시각»이다.
   *    ⇒ ★세척 없이 저장하면 ★★«움직이던 한 프레임»이 ★저장본에 ★박힌다.
   *  ★★실측(2026-10-09 · DOM 하네스): ★`serializeSectionClone` 결과에
   *    ★`translate(0,-N) rotate(…)` 가 ★그대로 들어 있었다.
   *  ★★왜 그것이 ★나쁜가 — ★셋이 ★한꺼번에 깨진다:
   *    ⒜ ★「같은 시드 = 같은 그림」 — ★저장본이 ★언제 저장했냐에 따라 ★달라진다
   *    ⒝ ★히스토리 스냅샷(js/history.js)이 ★이 자를 쓴다 ⇒ ★프레임마다 ★다른 글자
   *    ⒞ ★비교 채널(market-merge·version-diff)이 ★이 자를 ★«비교 키»로 쓴다
   *       ⇒ ★★「★손도 안 댔는데 ★변경됨」 ★오탐 — ★위 RUNTIME_MARKER_CLS 머리말이 ★경고한 ★바로 그 병이다.
   *  ★★되돌릴 값은 ★★«꼬리표 안»에 있다 — `data-fxp="x,y,vj,dir,rot0"` 의 ★x·y·rot0.
   *    ⇒ ⛔시드를 ★다시 돌리지 않는다(★명부가 둘이 된다). ★그리개가 ★적어 둔 값을 ★그대로 쓴다.
   *    ★그리개의 꼴 그대로: ★`rot0` 이 ★0 이면 ★속성 ★자체가 ★없다(particles-render shapeSVG 의 `tr`).
   *  ⚠️★`data-fxp` 꼬리표 ★자체는 ★여기서 ★안 벗긴다 — ★움직이개가 ★다시 그린 뒤 ★그것을 읽는다.
   *    ★그 꼬리표는 ★시드에서 ★난 ★결정적 값이라 ★비교 키를 ★흔들지 않는다(⛔시각이 안 들어간다).
   *    ★★다만 ★저장 용량은 ★는다 — ★그 수와 ★판정은 ★지디에게 올렸다(2026-10-09). */
  function restParticleMotion(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-fxp]').forEach((el) => {
      const a = String(el.getAttribute('data-fxp') || '').split(',');
      if (a.length !== 5) return;                     /* ★꼴이 틀리면 ★손대지 않는다 */
      const x = Number(a[0]), y = Number(a[1]), rot0 = Number(a[4]);
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(rot0)) return;
      if (rot0) el.setAttribute('transform', 'rotate(' + rot0 + ' ' + x + ' ' + y + ')');
      else el.removeAttribute('transform');
    });
  }

  /* 캔버스(또는 섹션 래퍼) 클론 root 를 «제자리»에서 세척한다. getSerializedCanvas 의
   * clone 생성 이후 return 직전까지의 연산을 «그대로»(순서 포함) 옮긴 것. root 를 반환한다. */
  function serializeCleanRoot(root) {
    if (!root) return root;
    // ★이 호출 전용 sidecar 를 새로 연다(전역 아님) — captureVideoPendingState 가 여기 채운다.
    _lastSweepSidecar = {};
    // LAZY: 뷰포트 가상화로 언로드된 섹션은 라이브 style.backgroundImage 가 'none' 이고
    // 원본은 data-lazy-bg 에 보관돼 있다 — 클론에서 원복해 저장 HTML 에 배경이 정확히 들어가게.
    root.querySelectorAll('[data-lazy-bg]').forEach(el => {
      el.style.backgroundImage = el.getAttribute('data-lazy-bg');
      el.removeAttribute('data-lazy-bg');
    });
    root.querySelectorAll('.section-block.lazy-unloaded').forEach(el => el.classList.remove('lazy-unloaded'));
    /* 356 r3(지디 GO) — 낡은 더미 표식(글이 표식 해시와 다름 = 사용자 글)은 표식·켜기 전 원문 키를 함께 벗긴다. 글을 바꾼 길(치기·붙여넣기·AI·MCP)을 묻지 않는다.
       ⛔라이브는 손 0(치고 지우면 해시가 다시 맞는다) · 짝 없는 원문 키도 벗긴다. 판정 = prop-text-wireup-lorem.js loremStale 한 곳. */
    const _stale = window.loremStale;
    root.querySelectorAll('[data-lorem], [data-lorem-before]').forEach(el => {
      if (el.hasAttribute('data-lorem') && typeof _stale === 'function' && !_stale(el)) return;
      if (!el.hasAttribute('data-lorem') || typeof _stale === 'function') { el.removeAttribute('data-lorem'); el.removeAttribute('data-lorem-before'); }
    });
    /* ★245 — 섹션 배경 그림은 «속성(data-bg-img) 하나»로 싣는다. 인라인 style 의 같은 url() 은 뺀다.
       왜: 저장본이 같은 그림을 두 번 들었다(속성 + style · 무거운 섹션 7 = 각 18.37M 문자 · 172·245 정적 셈) ·
         ⌘Z 복원이 그 style 7 개를 한꺼번에 세워 본체 재계산이 ~550ms(속성은 몫 0 · style 을 단색으로 바꾼 사본 52~57ms — 172 ㉠㉡).
       속성만 있어도 앱이 열 때 style 을 다시 칠한다(S5 앱 ×3: style 뺀 사본 7/7 보임 · 둘 다 뺀 음성 0/7) ⇒ 저장본엔 style 이 없어도 된다.
       ⚠️«누가 칠하나»(열림 뒤 ~5.4s · 섹션마다 순차)는 아직 이름 없음 — ⌘Z 뒤에도 보이나는 이 고침의 검사가 잰다.
       ⛔style 이 속성과 «같은 그림 한 겹» 일 때만 뺀다 — 물들임(색 + url 두 겹 · prop-section _applySectionBg)·메시·레이어(none)는 그대로. */
    root.querySelectorAll('.section-block[data-bg-img]').forEach(el => {
      const m = /^url\(\s*(["']?)(.*)\1\s*\)$/.exec(el.style.backgroundImage || '');
      if (m && m[2] === el.dataset.bgImg) el.style.backgroundImage = '';
    });
    /* 그림 실패 표시는 내용이 아니다 — 표본에 실리면 복원 때마다 다시 실패해 «라이브 ≠ 꼭대기»가 되어 ⌘Z 가 그 자리에 묶인다(앱 3/3). 표시는 image-handling.js 캡처 리스너가 다시 단다. */
    root.querySelectorAll('img.asset-img-failed').forEach(i => { if (i.classList.contains('asset-img-failed-alt')) i.removeAttribute('alt'); i.classList.remove('asset-img-failed', 'asset-img-failed-alt'); });
    restParticleMotion(root);
    /* IMG-FX-HALFTONE-01 — 하프톤 덮개(img.asset-halftone)는 data-halftone 에서 «구운» 파생 그림이다 · 저장·이력 표본엔 싣지 않는다(열기·undo 때 watchAll 이 다시 굽는다 · 큰 data URL 이 표본마다 쌓이지 않게). */
    root.querySelectorAll('img.asset-halftone').forEach((el) => el.remove());
    /* FX-GRADIENT-GAZE-01 — 도형 원뿔형 덮개(.shape-conic-ov)는 dataset.shapeGradient 에서 그리는 파생 · 표본엔 안 싣는다(열기·undo 때 watchAll 이 다시) */
    root.querySelectorAll('.shape-conic-ov').forEach((el) => el.remove());
    /* T-012 안전장치: video-pending(트림 확정 «전» 임시 상태, js/image-handling.js
       setAssetVideoFromSrc 참고)은 저장 대상이 아니다 — "GIF로 적용"을 안 누른 채 저장하면
       원본 영상 data URL(최대 ~50MB×1.33 팽창)이 proj.json «과» 모든 undo 스냅샷(트림 핸들
       드래그마다 최대 50개)에 통째로 영구 저장된다(2026-09-15 적대적 QA 실측). T-012 의 원칙
       "확정된 PNG/GIF 만 저장된다"를 이 임시 상태가 깨고 있었다 — clearAssetImage 와 같은
       delete 목록으로 되돌려 «업로드 대기» 빈 상태로 저장한다(트림 진행은 잃지만 원본 영구
       저장 방지가 우선; 스크래치패드가 이미 같은 이유로 스냅샷 밖에 있다). */
    root.querySelectorAll('.asset-block[data-asset-type="video-pending"]').forEach(ab => {
      // ★지우기 전에 원본을 이번 sweep 전용 sidecar 에 남긴다(undo/redo·페이지전환 복원용 —
      //   위 _lastSweepSidecar 정의부 참고). 저장되는 문자열엔 영향 없다.
      captureVideoPendingState(ab);
      ab.classList.remove('has-image');
      ['imgSrc', 'fit', 'imgW', 'imgX', 'imgY', 'imgPosition', 'assetType', 'trimIn', 'trimOut', 'playbackRate', 'motion', 'gifSrc', 'gifPlaying']
        .forEach(k => delete ab.dataset[k]);
      const overlayEl = ab.querySelector('.asset-overlay');
      const overlayHTML  = overlayEl ? overlayEl.innerHTML : '';
      const overlayStyle = overlayEl ? overlayEl.getAttribute('style') || '' : '';
      // ★그레인 보존 — image-handling.js setAssetVideoFromSrc/setAssetImageFromSrc 와 같은
      //   패턴(적대적 QA 지적, 2026-09-15): innerHTML 을 통째로 갈아엎으면 형제 .asset-grain
      //   이 같이 사라진다 — video-pending 세척만 이 규칙에서 예외일 이유가 없다(섹션
      //   복사/템플릿 저장 경로에서 그레인이 조용히 빠지는 부수피해였다).
      const grainEl = ab.querySelector('.asset-grain');
      const grainStyle = grainEl ? grainEl.getAttribute('style') || '' : '';
      const grainIntensity = grainEl ? grainEl.dataset.grainIntensity || '' : '';
      /* ★1013t2A2 로고 콜라보(× + 로고2·3) 보존 — 그레인과 같은 이유. 칸1(영상)만 비우고 칸2·3 은 저장본에 남는다.
         ⛔빠지면 영상 칸1 인 채 저장하면 data-collab 만 남고 ×·로고2·3 이 사라진다(LC10). 짝: js/blocks/logo-collab.js captureAssetCollab */
      const collabEl = ab.querySelector(':scope > .asset-collab');
      ab.innerHTML = `<div class="asset-overlay" ${overlayStyle ? `style="${overlayStyle}"` : ''}>${overlayHTML}</div>`;
      if (collabEl) ab.insertBefore(collabEl, ab.querySelector(':scope > .asset-overlay'));
      if (grainEl) {
        const doc = ab.ownerDocument || document;
        const newGrain = doc.createElement('div');
        newGrain.className = 'asset-grain';
        if (grainStyle) newGrain.setAttribute('style', grainStyle);
        if (grainIntensity) newGrain.dataset.grainIntensity = grainIntensity;
        ab.appendChild(newGrain);
      }
    });
    // ghost 섹션은 저장에서 제외
    root.querySelectorAll('.section-block[data-ghost]').forEach(el => el.remove());
    /* .annot-preview(주석·치수선 «그리는 중» 미리보기) — 만들기 «전» 표본에 실려 ⌘Z 가 캔버스에 되살렸다(ANNOT-PREVIEW-LEFT-AFTER-UNDO-01 · 261114) */
    root.querySelectorAll('.block-resize-handle, .img-corner-handle, .img-edge-handle, .img-edit-hint, .img-boundary, .img-rotate-zone, .ci-handle, .shape-handle, .sticker-corner-handle, .gradient-corner-handle, .hlb-handle, .grad-line-overlay, .mesh-corner-overlay, .vpen-preview, .annot-preview, .vpen-edit-overlay, .ab-rotate-zone, .shape-rotate-zone, .sticker-rotate-zone, .tb-rotate-zone, .icn-rotate-zone, .mkp-rotate-zone, .cvb-rotate-zone, .icb-rotate-zone, .vb-rotate-zone, .mdl-rotate-zone, .mdl-profile-x, .sec-bg-proxy, .grd-add-btn, .section-height-badge, .annot-handle, .annot-selbox, .tfh-handle, .tfh-grid, .tfh-fx, .tfh-edge, .tfh-layer, .annot-point-angle, .section-bottom-handle').forEach(el => el.remove());
    root.querySelectorAll('.fg-lines').forEach(el => { if (window.isGridLinesLayer?.(el)) el.remove(); });
    window.frameGridStripNegGap?.(root);   // 13160 음수 간격 칸 겹침 보정(파생) — 저장 0(지디 103 ③)   // 그리드 칸 선 층(frame-grid.js · P2 D4) — 파생 · 로드·⌘Z 때 다시 그린다
    /* ★.annot-handle · .annot-selbox (1013t1A3) — 어노테이션을 «고른 동안»만 사는 점 손잡이·선택 상자(js/annotation-select.js).
       빠져 있어 선택 중 찍은 히스토리 표본에 손잡이가 실렸고, ⌘Z 복원(rebindAll 이 팩토리로 다시 그림 = 손잡이 없음)과
       «내용이 다른» 표본이 되어 라벨 끌기 한 번의 ⌘Z 가 조작 전과 갈렸다(tests/dom/annotation-1013 AN7 실측: svg 자식 4 vs 2).
       짝: js/io/save-load.js NON_CONTENT_UI_SELECTOR. */
    /* ★.section-height-badge (2026-10-07 (다)) — 섹션 머리의 «지금 몇 px» 칩. 파생 표시라 저장·히스토리·
       템플릿·협업 비교 ★어디에도 실리면 안 된다. save-load.js NON_CONTENT_UI_SELECTOR 의 ★계약 짝이다
       (거기 주석: 「여기에 추가할 때는 serializeProject 가 실제로 그걸 지우는지 먼저 확인하라」). */
    /* ★UI 상태 클래스 전면 제거 — «성질»로 센다. 손 열거가 아니다.
       selected 잔존이 독립렌더/export 에 파란 아웃라인을 유출하고, 줄 선택 마커
       (bn2/grd/앞으로 생길 것)는 템플릿에 박혀 «유령 선택바»가 된다.
       ⛔한 클래스씩 querySelectorAll 하던 15줄이 여기 있었다. 그 모양이면 새 마커가
         생길 때마다 사람이 «기억해서» 한 줄을 더해야 하고, 안 더한 날 조용히 샌다. */
    root.querySelectorAll('[class]').forEach(stripRuntimeMarkers);
    root.querySelectorAll('.sticker-block.tiny').forEach(s => s.classList.remove('tiny'));  // 조건부 — 스티커에서만 UI 상태
    root.querySelectorAll('.slide-block').forEach(b => b.style?.removeProperty('--sld-hs-x'));  // 138·139 슬라이드 임시 가로 밀기 거리(표식 sld-hs 의 짝) — 저장에 편집 찌꺼기 0
    /* 섹션 «배경이미지 편집» 임시 상태(★2026-10-10 이름 변경) — .sec-bg-proxy 는 위 remove 목록에서 이미 사라졌고,
       마킹 클래스(sec-bg-editing)는 위 성질 sweep 이 걷었다. ci-selected · ci-active ·
       editing · dragging · ss-drag-over · group-selected/editing 도 마찬가지다.
       (고스트 .sec-bg-ghost 는 #canvas 밖 오버레이라 애초에 클론에 없다) */
    // 편집 상태 속성 제거 — contenteditable 상태가 저장되지 않도록
    root.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
    /* SEC-UNDO-SANITIZE-PERF-01 — 섹션 툴바 단추(📝·🔒·✨)의 onclick 속성은 앱이 다시 건다(rebindAll·_ensure*·ai-section-fill 감시) ·
       열기·⌘Z 정리기가 어차피 걷는다 ⇒ 직렬화(스냅샷·저장)에 안 싣는다. 실으면 정리기가 «걷을 것 1+» 를 보고 큰 판을 두 번 파싱한다(59MB 첫 ⌘Z +3.5s · r169) */
    /* #163 SAVE-SECTION-TOOLBAR-LEAK-01 — 섹션 툴바(📝·🔒·✨·AB)는 통째로 편집 UI 다 · 저장본·이력 표본·섹션 복사·템플릿에 안 싣는다.
       되살림 = editor.js bindSectionHitzone(열기·⌘Z·붙여넣기·템플릿·협업이 다 지남) → 단추 onclick·🔒·AB 는 _ensure* 들이 그대로 다시 건다. */
    root.querySelectorAll('.section-block > .section-toolbar').forEach(el => el.remove());
    /* ★T-131: 편집 «진입»이 인라인으로 켜는 보조 스타일도 같은 이유로 걷는다.
       js/sticker-select.js _enterStickerEdit 가 .sticker-text 에 user-select·cursor 를 쓰는데
       finish() 는 contenteditable 만 지운다 ⇒ 그 둘이 영영 남는다. 두 가지가 걸린다:
         ⑴ 저장본·템플릿·export 에 편집 흔적이 굳는다(원래 있던 조용한 누수).
         ⑵ addStickerBlock 은 삽입 뒤 rAF 로 편집에 들어간다. 삽입 «끝 표본»
            (js/insert-history.js 규약 ④) 은 동기로 찍히므로, 그 rAF 가 직렬화 문자열을
            바꾸면 ⌘Z 가 «현재 상태» 한 칸을 더 만들어 먹통 한 칸이 된다.
       ⇒ 직렬화에서 세척하면 rAF 가 «직렬화 문자열 불변»이 되어 ④ 가 성립한다.
       ⚠️무손실이다 — renderStickerBlock 이 span 에 쓰는 style 에는 이 둘이 없다
         (user-select:none·cursor:move 는 «블럭» 쪽 style 이고 여기서 안 건드린다).
       ⛔라이브 DOM 이 아니라 «클론»에만 쓴다 — 이 함수의 계약이 그렇다. */
    root.querySelectorAll('.sticker-text').forEach(el => {
      el.style.removeProperty('user-select');
      el.style.removeProperty('cursor');
    });
    root.querySelectorAll('.drop-indicator').forEach(el => el.remove());
    /* ★패딩 힌트(편집 보조)의 인라인 변수 — 「만지는 동안」만 사는 것이라 저장에 실리면 안 된다.
       ⚠️prop-section.js 가 400ms 뒤 «거두지만», 슬라이더를 «놓지 않고 계속 끄는 동안»엔
         클래스도 변수도 살아 있다. 그 창에 autoSave(1500ms 디바운스)가 겹치면 실린다.
         실측(2026-09-08): 힌트가 켜진 채로 이 함수를 돌리면 --gdt-pad 가 «2건» 남았다.
       ⇒ 거두기는 «보통»을 막고, 여기가 «그 창»을 막는다. 두 겹이어야 새지 않는다.
       ⛔라이브 DOM 이 아니라 «클론»에만 쓴다 — 이 함수의 계약이 그렇다.
       (tests/dom/pad-hint.dom.spec.js D6 이 이 줄을 지킨다) */
    root.querySelectorAll('.section-inner').forEach(inner => {
      inner.style.removeProperty('--gdt-pad-l');
      inner.style.removeProperty('--gdt-pad-r');
    });
    root.querySelectorAll('.frame-block').forEach(fb => {   // 프레임 좌우 패딩(F5)도 같은 띠 — 위 줄(정규식 검사가 지킨다)은 그대로 둔다
      fb.style.removeProperty('--gdt-pad-l');
      fb.style.removeProperty('--gdt-pad-r');
    });
    /* ★안전망 — 위 두 덩이는 «이름·요소 명부»다. 띠 변수가 늘 때(2026-10-07 `--gdt-pad-b`)
         한쪽만 고쳐지면 ★저장본에 영구히 실린다 — 이 함수가 그 ★유일한 영구 경로다.
       ⇒ 이름을 세지 않고 ★접두사로 한 번 더 쓸어 «빠뜨림»을 구조로 막는다.
         (바로 아래 파생변수 세척이 쓰는 그 꼴 — 「블럭 종류도 묻지 않는다」.)
       ★접두사 문자열이 prop-page.js PAD_HINT_VAR_PREFIX 와 ★갈리면 빨강이다 —
         이 파일은 플레인 스크립트라 import 를 못 해서, 「두 글자가 같은가」를
         tests/unit/pad-hint.test.js 가 ★두 소스에서 뽑아 견준다.
       ⚠️사용자가 고른 색(--gdt-padhint-color)은 ★이 접두사에 안 걸린다(한 글자 차이) —
         걸리면 보기 설정이 조용히 지워진다. 그 경계도 같은 검사가 잰다.
       ★★이 쓸기는 ★«저장»만 덮는다 — ★라이브 DOM 세척 두 자리는 ★여전히 필요하다:
           js/props/prop-section.js `_schedulePadHintClear`(400ms 뒤 거두기)
           js/props/prop-page.js    패딩 비주얼 «끔» 라디오(즉시 거두기)
         ⇒ ⛔이쪽이 초록이라고 ★그 둘을 지우지 마라 — ★에디터 화면에 ★띠가 그대로 남는다.
         ★여긴 「경고를 달 자리 = 구조를 합칠 자리」의 ★반례다: 합칠 수 없는 ★두 층이다
           (★저장 = 클론 · ★화면 = 라이브). ★그래서 쓸기가 두 벌이고, 그 ★두 벌이 갈리지 않게
           접두사 문자열을 tests/unit/pad-hint.test.js T12 가 ★두 소스에서 뽑아 견준다.
       ⛔라이브 DOM 이 아니라 «클론(root)» 에만 쓴다 — 이 함수의 계약이다. */
    const PAD_HINT_VAR_PREFIX = '--gdt-pad-';
    root.querySelectorAll('[style*="' + PAD_HINT_VAR_PREFIX + '"]').forEach(el => {
      const st = el.style;
      for (let i = st.length - 1; i >= 0; i--) {          // ★뒤에서 앞으로 — 지우면 인덱스가 당겨진다
        const name = st[i];
        if (name.startsWith(PAD_HINT_VAR_PREFIX)) st.removeProperty(name);
      }
    });
    /* ★파생 변수(관찰자가 «바탕»에서 다시 계산하는 자동 색) — 저장에 굳히지 않는다(열면 관찰자가 다시 쓴다).
       E144(표 G6 --tbl-header-fg · 지금까지 저장에 실렸다 — 실측 2026-10-05) + H6(그래프 --grb-auto-*). 한 목록 · 한 고리.
       ⛔라이브 DOM 이 아니라 «클론»에만 쓴다 — 이 함수의 계약이 그렇다. */
    /* 목록은 «쓰는 자»(canvas-contrast.js DERIVED_AUTO_VARS)가 낸 것을 그대로 쓴다 — 여기 따로 적지 않는다(두 번째 목록이면 새 변수를 빠뜨린다).
       블럭 종류도 묻지 않는다 — 인라인에 그 이름이 있으면 어느 요소든 걷는다. */
    const _derived = window.__gdTextTone?.DERIVED_AUTO_VARS || [];
    if (_derived.length) root.querySelectorAll('[style*="--"]').forEach(el => _derived.forEach(v => el.style.removeProperty(v)));
    // 섹션 임시 스타일 제거 — 미리보기/썸네일용 scale transform 이 저장에 포함되지 않도록
    root.querySelectorAll('.section-block').forEach(sec => {
      sec.style.transform       = '';
      sec.style.transformOrigin = '';
      sec.style.position        = '';
      sec.style.left            = '';
      sec.style.pointerEvents   = '';
      sec.style.userSelect      = '';
    });
    return root;
  }

  /* ★root «자신»까지 씻는다. serializeCleanRoot 는 querySelectorAll 만 쓰므로 구조적으로
     root 자신을 «못 본다» — 캔버스를 씻을 땐 캔버스가 마커를 달 일이 없어 안 드러났다.
     ⛔그런데 템플릿 저장은 «섹션 1개»·«블록 1개»를 root 로 넘긴다. 그 블록은 .editing 을
       달고 있을 수 있고(js/block-drag.js:182), 이미지 블록은 .img-editing 을 단다
       (js/image-handling.js:62). 그대로 굳으면 템플릿 HTML 의 «맨 바깥»에 마커가 박힌다.
     ⇒ 래퍼에 넣어 돌리면 root 가 «자손»이 되어 같은 규칙을 받는다(serializeSectionClone 과 같은 수법).
     ★el 을 제자리에서 고치고 그대로 돌려준다 — 래퍼는 흔적을 안 남긴다(부모가 없던 el 은 부모가 없는 채로). */
  function serializeCleanSelf(el) {
    if (!el) return el;
    const doc = el.ownerDocument || document;
    const parent = el.parentNode, next = el.nextSibling;
    const wrap = doc.createElement('div');
    wrap.appendChild(el);
    serializeCleanRoot(wrap);
    wrap.removeChild(el);
    if (parent) parent.insertBefore(el, next);
    return el;
  }

  /* 라이브 섹션 1개 → 스냅샷 안에서와 «동일하게» 세척된 outerHTML 문자열.
   *   ⚠️라이브 DOM 을 건드리지 않는다(클론에만 세척). getSerializedCanvas 가 저장 직전에
   *   sec._name → dataset.name 을 동기화하므로(MUT-01), 여기서도 «클론에» 같은 동기화를 한 뒤
   *   세척한다 — 안 하면 data-name 차이로 라이브 가드가 오발한다.
   *   섹션 래퍼(div) 안에 넣어 세척하는 이유: serializeCleanRoot 의 selector 들이 root «자신»이
   *   아니라 descendant 를 훑기 때문(캔버스가 섹션의 부모인 것과 동일한 관계를 재현). */
  function serializeSectionClone(liveSecEl) {
    if (!liveSecEl) return '';
    const wrap = (liveSecEl.ownerDocument || document).createElement('div');
    const clone = liveSecEl.cloneNode(true);
    if (liveSecEl._name && clone.dataset.name !== liveSecEl._name) clone.dataset.name = liveSecEl._name;
    wrap.appendChild(clone);
    serializeCleanRoot(wrap);
    return wrap.firstElementChild ? wrap.firstElementChild.outerHTML : '';
  }

  /* ★OPEN-NOSAVE(지디 r198) — «직렬화가 벗기는 런타임 표시는 편집 아님»을 감시자(save-load.js _isGenNeutral · 자동저장 판정)가
     이 세척기 «그대로»에 묻는다 ⇒ 벗기는 목록은 serializeCleanRoot 한 벌(따로 적은 이름 목록 0).
     변이 하나를 얕은 사본 둘(지금 값 · 옛 값)로 씻어 견준다 — 같으면 저장본에 안 닿는다. 붙고/떨어진 노드는 씻고 사라지면 안 닿는다.
     사본은 빈 문서에 만든다(그림 src 를 다시 받지 않게). 조상·자손이 있어야 걸리는 규칙(.section-toolbar [onclick] 등)은 못 봐 «편집»으로 남는다(안전 쪽).
     속성 합이 PROBE_MAX 넘는 요소(큰 data URL)는 값 견주기를 안 하고 «통째로 벗겨지나»만 묻는다 — 큰 값(4096자 넘음)은 앞 64자만 남긴 사본으로(벗김 규칙은
     class·키 있음으로만 가린다 · 값 길이·꼬리를 보는 규칙 0 · 413 지디 261205). 통째로 안 벗겨지면 그대로 편집(N6).
     ★413 실측: 하프톤 덮개(img.asset-halftone · 2.4~8MB PNG)가 열 때 창 뒤에 붙어 열기만으로 저장됐다(인텔 c56 8/8). */
  const PROBE_MAX = 262144;
  const PROBE_KEEP = 64, PROBE_CUT = 4096;   // 4096 넘는 값만 앞 64자로(class·style 같은 짧은 값은 그대로 — 벗김 규칙이 읽는다)
  let _probeDoc = null;
  /* 묶음 하나에 한 번: 요소 → (속성 → 묶음 안 «첫» oldValue = 묶음 앞 값) · 이름공간 속성(xlink:href 등)이 낀 요소 = null(묻지 않고 편집 · 안전 쪽) — 묶음 B 개를 탐침마다 다시 훑으면 2·B²(리뷰 r1 ②) */
  const _ctxs = new WeakMap();
  function _batchCtx(batch) {
    let c = _ctxs.get(batch);
    if (c) return c;
    c = { olds: new Map(), verdict: new Map() };
    for (const r of batch) {
      if (r.type !== 'attributes') continue;
      if (r.attributeNamespace) { c.olds.set(r.target, null); continue; }
      let o = c.olds.get(r.target);
      if (o === null) continue;
      if (!o) c.olds.set(r.target, o = new Map());
      if (!o.has(r.attributeName)) o.set(r.attributeName, r.oldValue);
    }
    _ctxs.set(batch, c);
    return c;
  }
  function serializeStripsMutation(m, batch) {
    const t = m && m.target;
    if (!t || t.nodeType !== 1 || (m.type !== 'attributes' && m.type !== 'childList')) return false;
    const doc = _probeDoc || (_probeDoc = document.implementation.createHTMLDocument(''));
    const keep = _lastSweepSidecar;   // ⛔getLastVideoPendingSidecar 가 «직전 저장 세척»을 읽는다 — 묻기는 그 값을 바꾸지 않는다
    const cleaned = (el) => { const w = doc.createElement('div'); w.appendChild(el); serializeCleanRoot(w); return w.innerHTML; };
    try {
      const big = (el, extra) => { let n = extra; for (const a of el.attributes) n += a.value.length; return n > PROBE_MAX; };
      const cut = (v) => (v != null && v.length > PROBE_CUT ? v.slice(0, PROBE_KEEP) : v);
      const lite = (el) => { const c = doc.createElementNS(el.namespaceURI, el.localName); for (const a of el.attributes) c.setAttributeNS(a.namespaceURI, a.name, cut(a.value)); return c; };
      if (m.type === 'attributes') {
        const ctx = _batchCtx(batch || [m]);
        if (ctx.verdict.has(t)) return ctx.verdict.get(t);   // 요소별 판정 — 두 감시자(세대·자동저장)가 한 묶음에서 나눠 쓴다
        const olds = ctx.olds.get(t);
        let v = false;
        if (olds && !big(t, [...olds.values()].reduce((n, ov) => n + String(ov || '').length, 0))) {
          /* 같은 묶음의 같은 요소 속성 변이는 «함께» 되돌린다 — 그림 실패는 class·alt 가 한 묶음이고 둘이 같이여야 벗겨진다(class 만 되돌리면 alt 가 남는다) */
          const was = doc.importNode(t, false);
          for (const [name, ov] of olds) { if (ov === null) was.removeAttribute(name); else was.setAttribute(name, ov); }
          v = cleaned(doc.importNode(t, false)) === cleaned(was);
        } else if (olds) {   // 큰 요소 — 지금도 묶음 앞도 «통째로» 벗겨질 때만 중립(class 를 떼 벗김에서 빠지는 변이는 편집으로 남는다)
          const was = lite(t);
          for (const [name, ov] of olds) { if (ov === null) was.removeAttribute(name); else was.setAttribute(name, cut(ov)); }
          v = cleaned(lite(t)) === '' && cleaned(was) === '';
        }
        ctx.verdict.set(t, v);
        return v;
      }
      const nodes = [...m.addedNodes, ...m.removedNodes];
      return nodes.length > 0 && nodes.every((n) => n.nodeType === 1 && cleaned(big(n, 0) ? lite(n) : doc.importNode(n, false)) === '');
    } catch (_) {
      return false;   // 모르면 편집
    } finally {
      _lastSweepSidecar = keep;
    }
  }

  window.serializeStripsMutation = serializeStripsMutation;
  window.serializeCleanRoot = serializeCleanRoot;
  window.serializeCleanSelf = serializeCleanSelf;
  window.serializeSectionClone = serializeSectionClone;
  window.reattachVideoPendingBlocks = reattachVideoPendingBlocks;
  window.getLastVideoPendingSidecar = getLastVideoPendingSidecar;
  /* ★130 싼 게이트(js/history.js pushHistory 머리) — 직렬화 «없이» 라이브 캔버스의 미확정 영상 사이드카를 만든다.
     ★같은 함수(captureVideoPendingState)로 채운다 — 필드 목록 두 벌 금지. 세척(serializeCleanRoot)과 같은 고르개. */
  window.liveVideoPendingSidecar = function liveVideoPendingSidecar() {
    const out = {};
    document.querySelectorAll('#canvas .asset-block[data-asset-type="video-pending"]').forEach(ab => captureVideoPendingState(ab, out));
    return out;
  };
  /* ★비교 채널(js/market-merge.js · js/version-diff.js)이 «같은 자»를 쓰게 내준다.
     그쪽은 결과물이 아니라 «비교 키»를 만들지만, 마커가 남으면 「줄을 골랐을 뿐인데 변경됨」
     오탐이 난다. 목록이 두 벌이면 한쪽만 고쳐지는 날이 온다 — 그래서 여기가 유일한 원본이다. */
  window.runtimeMarkers = { isRuntimeMarker, stripRuntimeMarkers, stripTree: stripRuntimeMarkersTree, LIST: RUNTIME_MARKER_CLS, RE: RUNTIME_MARKER_RE };
  /* ★★움직이개(js/fx/particles-animate.js)가 ★«쉬는 꼴로 되돌리기»를 ★같이 쓴다 —
     ★모션 감소에서 ★멈출 때 ★제자리로 ★돌려놓아야 한다. ⛔거기에 ★사본을 지으면 ★명부가 ★둘이다
     (★꼬리표 꼴 `x,y,vj,dir,rot0` 을 ★두 곳이 ★읽게 된다). ⇒ ★임자는 ★여기 하나다. */
  window.restParticleMotion = restParticleMotion;
})();
