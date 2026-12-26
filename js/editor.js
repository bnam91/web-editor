import { canvasEl, propPanel, state, BLOCK_DELEGATE_SEL } from './globals.js';
import { pushHistory, undo, redo, clearHistory, restoreSnapshot } from './history.js';
import { isShapeFrame, shapeFrameOf, resolveInsertFrame, anchorUnitOf } from './shape-frame.js';
import { fitScale } from './fit-scale.js';
import { clampChildIntoFrame } from './frame-geometry.js';   /* F2 — 붙여넣기 자리를 프레임 안으로(드래그 클램프와 «같은 함수») */
import { setTextTypeClass, afterTextTypeChange } from './props/text-type-class.js';
import { ALIGN_SELF_OF, applyTextFlowAlign, textFlowBoxOf, flowBoxFull } from './props/prop-text-wireup-align.js';   /* t7-03 — 가로 정렬 → align-self 사상표 한 자리 */
import { warnPendingVideoLossIf } from './io/pending-video-warn.js';   /* T-032: 미확정 영상 알림 단일 진실원(「한 번만」 래치 포함) */

/* ═══════════════════════════════════
   SSOT: 캔버스에서 "선택된 블록" 셀렉터 목록
   - Delete 핸들러(allSelBlocks)와 getSelectedSection()이 공유.
   - 스티커/조커 등 플로팅 블록 포함 (closest('.row') 없으므로 block.remove()로 안전 삭제).
   - 에셋패널 keydown 가드(canvasSelected)도 window.CANVAS_SEL_BLOCKS로 동기화.
═══════════════════════════════════ */
const CANVAS_SEL_BLOCKS =
  '.text-block.selected, .asset-block.selected, .gap-block.selected, ' +
  '.icon-circle-block.selected, .table-block.selected, .label-group-block.selected, ' +
  '.graph-block.selected, .divider-block.selected, .bridge-block.selected, .grid-block.selected, .infocard-block.selected, .innercard-block.selected, .modal-block.selected, .icon-text-block.selected, ' +
  '.canvas-block.selected, .banner02-block.selected, .comparison-block.selected, ' +
  '.mockup-block.selected, .icon-block.selected, .vector-block.selected, ' +
  '.step-block.selected, .coupon-block.selected, .cert-block.selected, .slide-block.selected, .quote-block.selected, .radial-block.selected, .laurel-block.selected, .zoom-block.selected, .gradient-block.selected, ' +
  '.sticker-block.selected, .joker-block.selected, .chat-block.selected, ' +
  '.speech-bubble-block.selected, .qa-block.selected';  // 버블(sb_): 복수선택/복사/삭제/⌘X 대상 편입 (#7)
// shape-block은 ss/row 단위 별도 삭제 경로(allSelShapes)라 위 목록에 포함하지 않음.
// 단, "캔버스에 무언가 선택됨" 판정/섹션 매핑엔 shape도 포함해야 함.
const CANVAS_SEL_BLOCKS_AND_SHAPE = CANVAS_SEL_BLOCKS + ', .shape-block.selected';
if (typeof window !== 'undefined') {
  window.CANVAS_SEL_BLOCKS = CANVAS_SEL_BLOCKS;
  window.CANVAS_SEL_BLOCKS_AND_SHAPE = CANVAS_SEL_BLOCKS_AND_SHAPE;
}

/* ═══════════════════════════════════
   SSOT: 「섹션 안에서 고를 수 있는 블록」 타입 셀렉터 (★.selected 접미사 없음)
   ⇒ 형제 단위 명부(SIBLING_MULTI_SEL)와 ⌘A 전체선택(editor.js 의 `e.key === 'a'` 분기)이
     이 «한 자리»를 같이 본다. 새 블록 타입이 생기면 여기 한 줄만 고친다.

   ★왜 한 자리로 모았나 — 2026-09-20 «사용자 관점 훑기» T-085 실측
     ⌘A 쪽에만 목록이 손으로 한 벌 더 적혀 있었고, 그게 뒤처져 있었다:
     shape / speech-bubble / mockup / step / joker / icon / chat / gradient / sticker /
     laurel / zoom 이 빠진 채였다. 그래서 「⌘A 로 전체선택하고 Delete 했는데 도형이 안 지워진다」.
     실측(고치기 전, 포트 9527): 텍스트2+도형1 이 든 섹션에서 ⌘A 선택집합 =
     [gap, text, text, gap] — shape 0개. Delete 뒤에도 .shape-block 이 1개 남았다.

   ⚠️`.frame-block` 은 «일부러» 뺐다 — 프레임은 «그릇»이지 고를 잎이 아니다.
     형제 단위 명부(SIBLING_MULTI_SEL)에만 더한다(옛 ⇧ 범위선택이 쓰던 명부 — 현빈 7042 로 ⇧ = ⌘ 토글이 되어 범위선택은 없앴다).
     ⌘A 가 프레임까지 고르면 deleteSelectedFromCanvas 의 `selSS`(프레임 단독 삭제) 갈래가
     먼저 걸려 «그 프레임 줄 하나»만 지우고 return 한다 — 지금은 프레임이 안 골라지므로 안 걸린다.

   ⚠️삭제 목록(CANVAS_SEL_BLOCKS)은 모양이 다르다(shape 는 ss/row 단위 별도 경로라 거기서 빠져 있다).
     그래서 한쪽에서 다른 쪽을 파생시키지 않는다. 대신
     tests/unit/select-all-list-drift.test.mjs 가 「지울 수 있는 타입은 ⌘A 로 반드시 골라진다」를
     기계로 지킨다 — 손으로 적은 목록이 또 어긋나면 테스트가 빨개진다.

   ★`.icon-block` — 2026-06-09 「누락 블록 추가」가 «만들어지지도 않는» 클래스명(iconify- 접두)으로
     적혀 죽은 셀렉터였다(2026-06-11 리뷰 BR-06). 아이콘 블록의 진짜 클래스는
     `.icon-block` 이다 — js/blocks/iconify-block.js:16 이 className='icon-block' 으로 만든다.
═══════════════════════════════════ */
const SECTION_BLOCK_TYPE_SEL = [
  '.text-block', '.asset-block', '.gap-block',
  '.icon-circle-block', '.icon-text-block', '.icon-block',
  '.table-block', '.label-group-block', '.graph-block', '.divider-block',
  '.bridge-block', '.grid-block', '.infocard-block', '.innercard-block', '.modal-block',
  '.shape-block', '.speech-bubble-block', '.banner02-block', '.comparison-block',
  '.mockup-block', '.vector-block', '.step-block', '.joker-block', '.canvas-block',
  '.chat-block', '.coupon-block', '.quote-block', '.radial-block', '.gradient-block', '.sticker-block', '.laurel-block', '.zoom-block',
  '.qa-block',
  /* 새 종은 끝에 — 쓰는 곳은 전부 querySelector(All)/closest 라 순서는 동작과 무관(결과는 문서 순서) · 가운데 끼우면 t904 칸 표의 페어와이즈(종 번호)가
     뒤 종들까지 밀린다(2차 열차 07f8be554 · 지디 결정 261116). */
  '.cert-block',
  '.slide-block',   // 0.9.13 MOTION 슬라이드 블럭(261116) — 끝에(t904 페어와이즈가 앞 종들을 안 밀게)
].join(', ');
if (typeof window !== 'undefined') window.SECTION_BLOCK_TYPE_SEL = SECTION_BLOCK_TYPE_SEL;

/* 같은 목록의 «.selected» 판(파생 — 손으로 한 벌 더 적지 않는다).
   ⇒ deleteSelectedFromCanvas 가 「이 프레임 «안»에 골라진 자식이 있나」·「프레임 «밖»에
     골라진 것이 또 있나」를 잴 때 쓴다.
   ★왜 파생인가 (2026-09-21 이벨류에이터 지적 low④): 그 두 자리도 손으로 적힌 목록이었고,
     joker/chat/gradient/sticker/laurel/zoom 이 빠져 있었다 — 프레임 안 자식이 «그 여섯뿐»이면
     「자식 없음」으로 잘못 판정돼 프레임이 줄째 먼저 지워졌다. */
const SECTION_BLOCK_TYPE_SEL_SELECTED =
  SECTION_BLOCK_TYPE_SEL.split(', ').map(c => c + '.selected').join(', ');
if (typeof window !== 'undefined') window.SECTION_BLOCK_TYPE_SEL_SELECTED = SECTION_BLOCK_TYPE_SEL_SELECTED;

/* ═══════════════════════════════════
   포커스 시 전체 선택 (Figma 스타일)
   - 숫자/hex/opacity 프로퍼티 인풋 클릭 시 텍스트 전체 선택 → 바로 덮어쓰기
═══════════════════════════════════ */
/* ═══════════════════════════════════
   C3: 연속 크기/간격 조정 히스토리 병합 (coalesce)
   - +/- 키 연타가 키스트로크마다 별도 히스토리 엔트리를 쌓는 문제 해결.
   - 트레일링 디바운스(push-after): 마지막 DOM 상태를 단일 엔트리로 캡처.
   - 같은 블록+라벨 연타는 타이머 리셋, 다른 블록/라벨로 전환 시 직전 보류분 즉시 확정.
═══════════════════════════════════ */
let _sizeCoalesceTimer = null;
let _sizeCoalesceKey   = null;
function coalesceSizeHistory(targetEl, label) {
  // dataset.blockId 없는 블록은 비직렬화 _uid로 fallback (저장/복원 무영향)
  let uid = targetEl?.dataset?.blockId;
  if (!uid && targetEl) uid = (targetEl._uid ??= 'sz' + Math.random().toString(36).slice(2));
  const key = (uid || 'sz?') + '|' + label;
  if (_sizeCoalesceTimer && _sizeCoalesceKey === key) {
    clearTimeout(_sizeCoalesceTimer); // 같은 대상 연타 → 타이머 연장
  } else if (_sizeCoalesceTimer) {
    // 다른 블록/라벨로 전환 → 직전 보류분 즉시 확정
    clearTimeout(_sizeCoalesceTimer);
    window.pushHistory?.(_sizeCoalesceKey.split('|').slice(1).join('|'));
  }
  _sizeCoalesceKey = key;
  _sizeCoalesceTimer = setTimeout(() => {
    _sizeCoalesceTimer = null;
    _sizeCoalesceKey   = null;
    window.pushHistory?.(label);
  }, 450);
}

const _AUTO_SELECT_SEL = '.prop-number, .prop-color-hex, .prop-color-alpha-input, .goya-cp-hex, .goya-cp-alpha-input';
/* ★패널 칸 «값 전체 선택»(피그마와 같음 — TX1 지디 판정 D, 2026-10-03)
 *   ⑴ 포커스를 «얻는» 첫 클릭 = 값 전체 선택(기존).
 *   ⑵ ★이미 포커스가 든 «숫자칸»을 커밋 «뒤»(타이핑 중이 아닐 때) 다시 누름 = 값 전체 선택(새로).
 *      Enter 커밋 뒤 커밋 가드(prop-number-commit-guard.js)가 포커스를 칸에 되돌리므로, 연달아 두 번째 값을 넣으려고
 *      칸을 다시 누르면 옛 판은 캐럿만 꽂혀 「40」 뒤에 「52」가 이어붙었다(TX1 측정 x5: 다시 누르면 docSel="").
 *      ⚠️타이핑 중(_pnTyping)이면 손대지 않는다 — 캐럿을 옮겨 고치는 손짓이다. 스피너(오른쪽 18px)도 손대지 않는다.
 *   ⛔예외 = Mixed 칸(value="" · placeholder="Mix") — 피그마도 Mixed 칸은 전체 선택을 안 한다(지디 실측). */
const _isMixedField = (el) => el.value === '' && String(el.placeholder || '').trim() === 'Mix';
const _reclickSelectAll = (el, e) => el.type === 'number' && document.activeElement === el && !el._pnTyping
  && !_isMixedField(el) && (getComputedStyle(el).appearance === 'textfield' || (el.clientWidth - (e.offsetX ?? 0)) > 18);   // 스피너를 걷은 칸(우측 패널 · 재설계 1차 ⑦)은 오른쪽 끝도 칸이다
document.addEventListener('focusin', (e) => {
  const el = e.target;
  if (!el.matches?.(_AUTO_SELECT_SEL)) return;
  if (_isMixedField(el)) return;
  /* ★E66(2026-10-04) — select() 를 «바로» 부른다. 옛 판은 setTimeout(…,0) 으로 한 틱 미뤘다.
   *   ⛔무엇이 났나: Chromium 은 입력 이벤트를 타이머보다 먼저 돌린다 ⇒ 클릭 «직후» 친 첫 키가 그 0ms 타이머보다
   *     앞에 처리되고, 늦게 온 select() 가 첫 글자를 감싸 다음 글자가 덮었다(「12AB34」→「2AB34」 · 「64」→「4」 ·
   *     기계 타이핑 실측 dcc8361c 원본 5/15 빨강, 0틱 판 15/15 초록 — $S/reports/E66-MEASURE.md).
   *   ★한 틱 미룬 까닭(5f6be93e, 2026-04-22 「mousedown 이후에 select() 호출되도록 한 틱 지연」) = 포커스 클릭의
   *     기본 캐럿 배치가 select 를 지운다 — 그런데 «같은 커밋»이 아래 mouseup 캡처 preventDefault(_selJustFocused)로
   *     그 캐럿 배치를 이미 막는다. 실측: 바로 select = 첫 클릭 전체선택 30/30(세 칸×10), 대조 select 없음 = 0/30.
   *   ⛔그래서 아래 mouseup preventDefault · _selJustFocused · ⑵ 다시 누름 · Mixed/`<select>` 가드는 «그대로» 둬야 한다 —
   *     mouseup preventDefault 가 빠지면 이 0틱 select 를 캐럿 배치가 지운다(한 틱이 필요 없는 까닭이 바로 그것이다).
   *   다섯 클래스(_AUTO_SELECT_SEL) 전부 이 한 자리를 탄다. */
  // ⚠️`<select class="prop-number">` 처럼 select() 가 «없는» 요소도 이 셀렉터에 걸린다
  //   (prop-banner02 줄 kind · prop-iconify). 가드 없으면 클릭할 때마다 uncaught TypeError.
  if (document.activeElement === el && typeof el.select === 'function') el.select();
});
document.addEventListener('mouseup', (e) => {
  const el = e.target;
  if (!el.matches?.(_AUTO_SELECT_SEL)) return;
  // 포커스 얻는 첫 클릭(또는 ⑵ 커밋 뒤 다시 누름)에서만 기본 caret 배치 막기
  if (el.dataset._selJustFocused === '1') {
    e.preventDefault();
    delete el.dataset._selJustFocused;
    if (el._selReclick) { el._selReclick = false; if (typeof el.select === 'function') el.select(); }
  }
}, true);
document.addEventListener('mousedown', (e) => {
  const el = e.target;
  if (!el.matches?.(_AUTO_SELECT_SEL)) return;
  if (document.activeElement !== el) el.dataset._selJustFocused = '1';
  else if (_reclickSelectAll(el, e)) { el.dataset._selJustFocused = '1'; el._selReclick = true; }
}, true);

/* ═══════════════════════════════════
   PANEL TABS
═══════════════════════════════════ */
function toggleAllSections() {
  const sections = document.querySelectorAll('#layer-panel-body .layer-section');
  const anyOpen = [...sections].some(s => !s.classList.contains('collapsed'));
  sections.forEach(s => s.classList.toggle('collapsed', anyOpen));
}

// Gap 레이어 숨김 토글 — localStorage에 상태 저장 + 즉시 적용
function _applyHideGapLayers(hide) {
  document.body.classList.toggle('hide-gap-layers', hide);
  const btn = document.getElementById('layer-hide-gap');
  if (btn) btn.classList.toggle('active', hide);
}
function toggleHideGapLayers() {
  const cur = localStorage.getItem('goditor_hide_gap_layers') === '1';
  // (FIX-4) 이스터에그 게이팅 — off면 새로 켜는 것만 차단 (이미 켜진 상태는 끌 수 있게 허용)
  if (!cur && window.isEasterEggEnabled && !window.isEasterEggEnabled('hideGapLayers')) return;
  const next = !cur;
  localStorage.setItem('goditor_hide_gap_layers', next ? '1' : '0');
  _applyHideGapLayers(next);
}
window.toggleHideGapLayers = toggleHideGapLayers;
// 페이지 로드 시 저장된 상태 복원
document.addEventListener('DOMContentLoaded', () => {
  _applyHideGapLayers(localStorage.getItem('goditor_hide_gap_layers') === '1');
});

function switchToTab(tabName) {
  document.querySelectorAll('.panel-tab').forEach(t =>
    t.classList.toggle('active', t.dataset.tab === tabName));
  const filePanel = document.getElementById('file-panel-body');
  if (filePanel) filePanel.style.display = tabName === 'file' ? 'flex' : 'none';
  document.getElementById('inspector-panel-body').style.display  = tabName === 'inspector' ? 'flex' : 'none';
  document.getElementById('checklist-panel-body').style.display  = tabName === 'checklist' ? 'flex' : 'none';
  const assetsBody = document.getElementById('assets-panel-body');
  if (assetsBody) assetsBody.style.display = tabName === 'assets' ? 'flex' : 'none';
  const collapseBtn = document.getElementById('layer-collapse-all');
  if (collapseBtn) collapseBtn.style.display = tabName === 'file' ? '' : 'none';
  if (tabName === 'inspector') window.renderInspectorPanel();
  if (tabName === 'checklist') window.renderChecklistPanel?.();
  if (tabName === 'assets')    window.buildAssetsPanel?.();
  // (U7) assets 탭이 아닌 곳으로 전환 시 잔류 자산 선택 클리어 (Delete 오발동 안전망)
  if (tabName !== 'assets')    window._assetsClearSelection?.();
}

function initFileTabToggle() {
  ['page-section-header', 'layers-section-header', 'templates-section-header'].forEach(id => {
    const header = document.getElementById(id);
    if (!header) return;
    header.addEventListener('click', () => {
      header.closest('.file-panel-section').classList.toggle('collapsed');
    });
  });
}

/* ═══════════════════════════════════
   ZOOM
═══════════════════════════════════ */
const CANVAS_W = 860;
/* ★[M67] 휠 줌의 «단위»는 %p 가 아니라 «배율»이다.
   [실측 260906 맥 9386, tools/perf/comfort-bench.mjs · 윈도우는 지디 팀 보고(내가 잰 것 아님)]
     휠 한 노치(deltaY −100 도 −120 도 도 −53 도) → 100→130→160→190→220→250 «항상 +30%p».
     옛 식 `Math.max(-30, Math.min(30, Math.round(d*2)))` 은 d=100 이면 200 이라 «무슨 값이 와도»
     상한에 포화한다 ⇒ 노치의 세기가 입력과 무관해지고, 120 을 주는 맥과 100 을 주는 윈도우가
     구분되지 않는다(기기 성능 문제로 오해하기 딱 좋은 자리다).
   ⇒ 그런데 진짜 병은 포화가 아니라 «덧셈»이다. 같은 +30%p 가 배율마다 다른 뜻이 된다:
        40% 에서 +30%p = ×1.75(사납다)   ·   200% 에서 +30%p = ×1.15(굼뜨다)
        줌아웃은 100→70→40→10 — «세 노치»에 바닥을 치고 그 뒤로는 아무 반응도 없다.
        ★더 나쁜 건 초기 배율이다: 40% 에서 줌아웃 «한 노치»면 곧장 10%(실측 40→10→10→10).
   ⇒ %p 를 «더하는» 대신 «비율을 곱한다»(피그마·포토샵·브라우저 줌이 그렇다). 노치 하나 = ×1.2 면
     40→48 과 200→240 이 «같은 배율 변화»라 어디서 돌려도 같은 정도로 느껴진다.
     대가: 40%(초기 배율)에서 100% 까지 2노치 → 6노치로 «느려진다». 그 대신 바닥까지 1노치 → 8노치,
           400% 까지 10노치 → 12노치가 되어 «양 끝이 살아난다». 사나운 쪽을 깎아 굼뜬 쪽에 준 것이다.
   ⛔zoomStep 의 인자 뜻은 «그대로 %p» 다 — 비율은 zoomByRatio 가 그 자리에서 %p 로 바꿔 넣는다.
     ⇒ ⌘+/−(:1797,1801)·툴바 ± 버튼(index.html:555,559)의 체감은 «한 글자도» 안 바뀐다. */
const ZOOM_RATIO_PER_NOTCH = 1.2;
/* 마우스 휠 «한 노치»로 칠 최소 deltaY. 맥 120·윈도우 100·리눅스 53 이 전부 «노치 하나»다 ⇒
   크기가 아니라 «개수»로 세야 기기가 달라도 체감이 같다. 트랙패드 핀치는 한 자릿수로 들어온다. */
const WHEEL_NOTCH_MIN_DELTA = 40;
/* 트랙패드 핀치는 연속량이라 개수로 못 센다 — deltaY 10 을 노치 하나로 환산한다.
   ★이 10 은 «옛 체감을 100% 배율에서 그대로 재현»하도록 고른 값이다:
     옛 식 100% 에서  d=10 → 120%(×1.2) · d=3 → 106%(×1.06)
     새 식            d=10 → 1.2^1.0 = ×1.200 · d=3 → 1.2^0.3 = ×1.056  — 같은 자리에서 같은 세기. */
const PINCH_DELTA_PER_NOTCH = 10;
/* 한 스로틀 틱(16ms)에 몰린 입력의 상한. 옛 판의 ±30%p 클램프가 하던 «폭주 방지»를 잇는다
   (상한에 걸려도 ×1.728 — 옛 판이 40% 에서 한 노치에 내던 ×1.75 를 넘지 않는다). */
const ZOOM_MAX_NOTCHES_PER_TICK = 3;
/* [T-007] 스크래치패드 버튼 전용 역-스케일 상한.
   ★2026-09-16f 정정(작업목록매니저 내용게이트 지적) — 처음엔 이 상한을 «전역» --inv-zoom
   자체에 걸었는데, 그 토큰은 선택 아웃라인(--sel-outline-w, editor-base.css:9)·도형 리사이즈
   핸들(.shape-handle, editor-blocks.css:1633)·에셋 회전 핫존(asset-rotate.js:47) 등 «화면상
   진짜 고정 크기»가 필요한 곳도 같이 참조하는 공유 토큰이었다 — 거기에 상한을 걸면 10% 줌에서
   그 요소들이 «진짜 10배»가 아니라 2.5배로만 커져, 핸들이 손가락보다 작아지고 선택 아웃라인이
   가늘어지는 회귀가 났다(현빈이 아직 보고하기 전에 코드게이트가 잡음). ⇒ 전역 --inv-zoom 은
   그대로 두고(아래 원래 계산식 복원), 스크래치패드 전용 --scratch-inv-zoom 을 별도로 만들어
   그 값에만 상한을 건다.
   캔버스를 최소 배율(10%)까지 축소하면 역-스케일이 10배까지 커져 스크래치 버튼(닫기·자르기·
   연결·접기)이 이미지보다 훨씬 크게 보인다(현빈 QA FAIL, T-007).
   ★상한 2.5 근거(실측 2026-09-16, 격리 인스턴스 9511): 스크래치 버튼 기본 20px 기준
   ×2.5=50px는 40% 줌(이 앱 기본 배율)에서 보이는 크기와 같다 — 10%까지 더 축소해도
   버튼이 «40% 줌 때 크기»보다 커지지 않게 고정한다. 그 아래로는 화면상 이미지 자체가
   버튼보다 작아지는 지점이라 더 얹어도 가독성 이득이 없다(직전 줄 --ui-scale 이
   1.6 cap 을 쓰는 것과 같은 이유 — 여기는 버튼이 라벨보다 절대크기가 커서 배수를 더 준다). */
const SCRATCH_INV_ZOOM_CAP = 2.5;
let currentZoom = 40;
const scaler = document.getElementById('canvas-scaler');
const zoomDisplay = document.getElementById('zoom-display');

let panOffsetX = 0;
let panOffsetY = 0;

function applyZoom(z, opts) {
  /* ★[M62] `keepViewportCenter` — 배율만 바꾸고 scrollTop 을 그냥 두면 «캔버스가 화면 밖으로» 나간다.
     scrollTop 은 «화면 px» 인데 배율이 바뀌면 캔버스 총높이가 바뀐다(200%→100% = ½). 같은 4828 이
     아까는 문서 중간이었는데 이제는 «캔버스 아래 꼬리» 를 가리킨다 ⇒ 캔버스가 통째로 위로 사라진다.
     [실측 260906 맥, proj_1788627421215] 중간 섹션을 화면 정중앙에 두고:
       ⌘0 ←200% : 세로 교집합 905 → ★0   ⌘0 ←400% : 905 → ★0
       Fit←200% : 905 → ★0               Fit←400% : 905 → ★0
       ⌘0/Fit ←40%·10% : 702→905, 279→670 (정상 — 줌 «아웃» 방향에서만 난다)
     ⚠️노치는 «가로 전용»이라 세로로 나가면 돌아올 길이 없다 — 사용자가 스스로 못 고친다.
     ⇒ 배율 전 «뷰포트 세로중앙에 있던 캔버스 지점»을 배율 후에도 중앙에 되돌린다(피그마 방식).
     ⛔이 보정은 «옵션»이다 — 켜는 자리는 ⌘0 과 Fit «둘뿐». 나머지 호출처는 자기 스크롤을 갖고 있다:
       · zoomStep  — 이 함수를 지난 «뒤» 커서/선택블록 앵커로 scrollTop 을 다시 쓴다(:648). 켜면 헛계산.
       · 탭복원    — 이 함수 다음 줄에서 저장된 scrollTop 을 도로 세운다(tab-system.js:216).
       · 초기화    — 그때 scrollTop 은 이미 0 이다.
     M44 주석이 「남는 건 ⌘0·Fit」 이라 짚은 바로 그 두 자리다. */
  const _keepCenter = !!(opts && opts.keepViewportCenter);
  const _wrapEl   = _keepCenter ? document.getElementById('canvas-wrap') : null;
  const _canvasEl = _keepCenter ? document.getElementById('canvas') : null;
  let _anchorU = null, _anchorVpMid = 0, _prevTr = null;
  if (_wrapEl && _canvasEl) {
    /* ★scaler 의 `transition: transform .15s` 때문에 rect 는 «보간 중» 값을 준다 —
       zoomStep(:583) 이 같은 이유로 재기 «전에» 끄고 리플로를 한 번 돌린다. 같은 규약으로 맞춘다. */
    _prevTr = scaler.style.transition;
    scaler.style.transition = 'none';
    void scaler.offsetWidth;
    const wr = _wrapEl.getBoundingClientRect();
    const cr = _canvasEl.getBoundingClientRect();
    if (cr.height > 0) {
      _anchorVpMid = wr.top + _wrapEl.clientHeight / 2;
      /* 캔버스 «세로 정규화 좌표»(0=위끝, 1=아래끝). 배율에 안 흔들리는 유일한 단위다.
         ★[0,1] 로 자른다 — 지금 꼬리 여백을 보고 있었더라도 ⌘0 은 «캔버스로» 데려와야 한다.
           이 clamp 가 「배율 후 캔버스는 반드시 화면과 겹친다」 불변식을 세운다. */
      _anchorU = Math.max(0, Math.min(1, (_anchorVpMid - cr.top) / cr.height));
    }
  }
  /* ★[M67] 곱셈 스텝은 정수로 안 떨어진다(100 → 120 → 144 → 172.8 …). 소수 2자리로 «정착»시켜
     ⑴ 저장 데이터에 172.79999999999998 같은 부동소수 먼지가 안 들어가게 하고
     ⑵ zoomStep 의 `newZoom === currentZoom` 조기반환이 같은 눈금 위에서 비교되게 한다.
     정수 반올림은 안 쓴다 — 10%대에서 반올림 오차가 «노치 간격»(20%)의 1/4까지 먹어 균일성을 깬다. */
  currentZoom = Math.round(Math.min(400, Math.max(10, z)) * 100) / 100;
  /* ★[M44] 배율을 «세우는» 경로는 팬 잔여를 반드시 버린다 — 안 버리면 ×(s_new/s_old) 래칫이 된다.
     panOffsetX/Y 는 «그 배율에서» 스크롤이 못 삼킨 «화면 px» 잔여다. 배율이 바뀌면 같은 숫자가
     다른 뜻이 된다. zoomStep 은 그 사실을 알고 «재계산 전에» 0 으로 비우고 앵커를 다시 잡는데
     (:572), applyZoom(⌘0 · Fit · 탭복원 · 초기화)은 그냥 두고 있었다. 그 «비대칭»이 래칫이다:
       ⑴ zoomStep 은 앵커 보존의 «정의상» 잔여를 s_new/s_old 배로 키운다(그 자체는 맞는 계산이다 —
          커서 밑 점을 붙잡으려면 변위도 같은 배율로 커져야 한다).
       ⑵ applyZoom 은 배율만 되돌리고 «4배가 된 잔여»는 그대로 남긴다.
     ⇒ [핀치 → ⌘0/Fit/탭복원] 을 반복하면 −9 → −45 → −189 → … ×4 로 발산해 Chromium translate
       포화점(2²⁴)까지 가고, 캔버스가 화면 밖으로 나가 「줌은 바뀌는데 화면이 안 변한다」가 된다.
     ⇒ 고칠 곳은 «키우는 쪽»(zoomStep 의 앵커 계산)이 아니라 «안 지우는 쪽»이다.
     ⚠️호출처 넷을 다 봤다 — zoomStep 은 이 줄 직전에 이미 0 을 넣으므로 무해하고(:572),
       탭 복원은 이 함수 «다음 줄»에서 저장값을 setPanOffset 으로 도로 세우며(tab-system.js:212),
       초기화(:2464)는 그때 panOffset 이 이미 0 이다. 남는 건 ⌘0·Fit — 거기선 «되돌린다»가 맞는 뜻이다. */
  panOffsetX = 0;
  panOffsetY = 0;
  window.currentZoom = currentZoom;
  _applyScalerTransformAndSync();
  zoomDisplay.textContent = Math.round(currentZoom) + '%';   // [M67] 표시는 정수 — 내부 배율만 소수를 갖는다
  document.documentElement.style.setProperty('--inv-zoom', (100 / currentZoom).toFixed(4));
  document.documentElement.style.setProperty('--scratch-inv-zoom', Math.min(SCRATCH_INV_ZOOM_CAP, 100 / currentZoom).toFixed(4));
  window._scratchSyncHoveredBtns?.();
  // 섹션 라벨/툴바 카운터-스케일
  // - zoom ≥ 80%: 자연 스케일 (1.0) — 라벨이 섹션과 분리돼 보이지 않게
  // - zoom < 80%: 점진적으로 키워서 가독성 유지, 최대 1.6 cap (겹침 방지는 max-width+ellipsis가 담당)
  const uiScale = currentZoom >= 80 ? 1 : Math.min(1.6, 100 / currentZoom * 0.8);
  document.documentElement.style.setProperty('--ui-scale', uiScale.toFixed(4));
  /* ★[적대검수 중대②] 꼬리 여백은 selectSection 안에서만 «부여»되고 아무도 안 되돌렸다.
   *   배율만 바꿔도 465px 짜리 죽은 회색이 그대로 남았다(실측 4회 연속 425px 유지).
   *   여백은 «그 순간의 스크롤을 위한 것»이라 상태가 바뀌면 미련 없이 버린다.
   *   다시 필요하면 다음 selectSection 이 «모자란 만큼» 다시 준다. */
  window.resetCanvasTail?.();
  if (_anchorU !== null) {
    /* ★resetCanvasTail «뒤»여야 한다 — 꼬리를 버리면 scrollHeight 가 바뀌고, 그러면 아래 대입이
       브라우저 clamp 에 걸리는 자리가 달라진다. 스크롤 여지가 «최종»이 된 다음에 쓴다. */
    void scaler.offsetHeight; void _wrapEl.scrollHeight;
    const cr2 = _canvasEl.getBoundingClientRect();
    _wrapEl.scrollTop += (cr2.top + _anchorU * cr2.height) - _anchorVpMid;
    requestAnimationFrame(() => { scaler.style.transition = _prevTr; });
  } else if (_prevTr !== null) {
    scaler.style.transition = _prevTr;
  }
  /* [M35] 배율이 바뀌면 «쉼 위치»(getRestingScroll)가 바뀌므로 같은 스크롤이라도 dx 가 달라진다.
     ⌘0 · Fit(zoomFit) · 탭복원 · 초기화 · zoomStep 이 전부 여기를 지난다 — 한 자리로 족하다. */
  scheduleNotchUpdate();
}

/* ★[perf] transform 쓰기와 «높이 동기»를 나눈다.
 *   _syncScalerHeight 의 출력(naturalH × scale)은 «배율과 콘텐츠»의 함수다 — 팬은 둘 다 안 바꾼다.
 *   그런데 팬 스텝마다 부르면 스텝당 강제 레이아웃 2회 + style 쓰기 2회가 «정의상 낭비»로 든다.
 *   ⇒ 팬 경로는 _applyScalerTransform(), 배율·콘텐츠가 바뀌는 경로는 _applyScalerTransformAndSync().
 *   ★부수 효과: 팬 중 scaler 높이가 안 바뀌므로 scrollHeight 도 안 바뀐다 —
 *     브라우저가 팬 중 scrollTop 을 clamp 하는 일이 없어진다(스크롤 팬의 전제). */
function _applyScalerTransform() {
  scaler.style.transform = `translate(${panOffsetX}px, ${panOffsetY}px) scale(${currentZoom / 100})`;
}
function _applyScalerTransformAndSync() {
  _applyScalerTransform();
  _syncScalerHeight();
}

/* ═══════════════════════════════════════════════════════════════════
   팬 위치의 «단일 진실» (DESIGN-pan-native-scroll §3-C)

   「캔버스가 얼마나 밀렸나」는 두 곳에 나뉘어 산다:
     ⑴ `#canvas-wrap.scrollTop/Left` — 1차 저장소(tab-system.js:251)
     ⑵ `panOffsetX/Y`                — 스크롤이 흡수 못한 «잔여»만 (휠 경로)
   panOffset «만» 보는 코드는 ⑴을 놓친다. 그래서 판정은 반드시 이 함수를 거친다.
   ⛔진실을 두 벌로 두면 사고가 난다.
   ═══════════════════════════════════════════════════════════════════ */

/** 팬을 «하나도 안 한» 상태의 스크롤 위치(= 쉼 위치). resetPanOffset 의 기존 공식을 그대로 뽑아냈다. */
function getRestingScroll() {
  const wrap = document.getElementById('canvas-wrap');
  const scalerEl = document.getElementById('canvas-scaler');
  if (!wrap || !scalerEl) return { top: 0, left: 0 };
  /* [S2] 쉼 위치 = «스크롤 범위의 한가운데».
     팬 여지가 사방 «대칭»이므로 범위의 한가운데가 곧 콘텐츠의 한가운데다(대수적으로 동일).
     ⚠️예전 공식은 `scalerEl.offsetHeight * scale` 로 콘텐츠 높이를 다시 구했는데,
       offsetHeight 는 _syncScalerHeight 가 «이미 배율을 곱해» 넣어 둔 값이라
       배율이 «두 번» 곱해지고 있었다(zoom≠100 에서만 어긋난다). 실제 scrollHeight 를
       쓰면 그 문제가 원천적으로 없어진다. ⇒ zoom≠100 에서의 쉼 위치가 «달라진다»(의도된 수정). */
  const maxTop = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
  const maxLeft = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
  /* 가로 쉼 = «캔버스가 뷰포트 한가운데» 오는 스크롤 위치.
     ⛔범위의 절반(maxLeft/2)으로 잡으면 안 된다 — scaler 의 레이아웃 폭이 캔버스보다 넓을 수 있고
       (자손이 옆으로 삐져나오면 그렇게 된다: 실측 캔버스 860 vs scaler 1108), 그러면 대칭 여백이
       캔버스를 가운데로 안 놓는다(실측 127px 어긋남). 실제 캔버스 위치를 재서 맞춘다. */
  const canvasEl2 = document.getElementById('canvas');
  let left = Math.round(maxLeft / 2);
  if (canvasEl2 && wrap.clientWidth) {
    const cr = canvasEl2.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    /* ★[FIX-ⓑ] gBCR 은 transform(panOffsetX)이 «이미 반영된» 좌표다. 쉼 위치는 「팬을 하나도
       안 한 상태」의 스크롤이므로 그 몫을 빼야 한다. 안 빼면 getPanPosition().x 가 panOffsetX 를
       «두 번» 센다(실측 zoomStep 뒤 화면 변위 660 인데 pos.x 720 — 노치 pill 위치 오차).
       ⑶ 의 복원도 이 값을 목표로 쓰므로 여기가 정확해야 «가운데»가 진짜 가운데가 된다. */
    const delta = (cr.left + cr.width / 2) - (wr.left + wrap.clientWidth / 2) - panOffsetX;
    left = Math.round(Math.max(0, Math.min(maxLeft, wrap.scrollLeft + delta)));
  }
  /* ★[FIX-⑴] 꼬리 여백은 «아래쪽에만» 붙어 범위를 비대칭으로 만든다 — 그때 범위의 한가운데는
     콘텐츠의 한가운데가 아니다(실측 −428px = 856/2). 꼬리의 절반을 덜어 대칭 기준으로 되돌린다.
     꼬리가 0 이면 예전 식과 «완전히 같다» — 배율 변경 뒤엔 항상 0 이다. */
  return { top: Math.round((maxTop - _canvasTailY) / 2), left };
}

/** 실효 팬 «변위». 부호는 기존 panOffset 과 같다(+y = 콘텐츠가 아래로 내려간 것). */
function getPanPosition() {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap) return { x: panOffsetX, y: panOffsetY };
  const r = getRestingScroll();
  return {
    x: panOffsetX - (wrap.scrollLeft - r.left),
    y: panOffsetY - (wrap.scrollTop - r.top)
  };
}
window.getRestingScroll = getRestingScroll;
window.getPanPosition = getPanPosition;

/* ★[M35] 「노치는 언제 생기고 안 생기나」 — 갱신을 «변위를 바꾼 모든 경로»에 건다.
   [실측 GEN-batch-0905-A §B2] 앱 자신의 술어(`getPanPosition().x`, |dx|<5)로 9경로×3배율을
   재니 불일치 **25/33 · 전부 MISS_SHOW · MISS_HIDE 0 · LATE 0**(1초 뒤에도 안 고쳐진다).
   원인은 «판정»이 아니라 «배선»이다 — updateNotchPosition 을 부르는 자리가 넷뿐이었다
   (휠 «잔여가 있을 때만» · 스페이스팬 mousemove · 노치 클릭 · 기동 100ms).
   ⇒ 줌·리사이즈·정착·탭복원이 dx 를 −196,605 로 만들어도 아무도 노치에게 말해주지 않고,
     한참 뒤 «가로 성분 0 인 세로 휠»이 그때서야 켠다 = 현빈 원문 「또 갑자기 노치가 생겼네」.
   ⛔갱신을 `_applyScalerTransform`(팬 스텝마다 도는 자리)에 걸면 안 된다 — updateNotchPosition 은
     getRestingScroll → gBCR 을 읽어 «강제 레이아웃»을 부른다. 팬 중 레이아웃 0 이 이 브랜치의 전제다.
   ⇒ «한 태스크에 한 번»으로 합친다. ⚠️rAF 가 아니라 setTimeout 이다 —
     이 앱은 비포커스 창에서 rAF 가 멈춘다(같은 이유로 트랙패드 스로틀도 setTimeout 이다, :2930). */
let _notchUpdatePending = false;
function scheduleNotchUpdate() {
  if (_notchUpdatePending) return;
  _notchUpdatePending = true;
  setTimeout(() => { _notchUpdatePending = false; window.updateNotchPosition?.(); }, 0);
}
window.scheduleNotchUpdate = scheduleNotchUpdate;
/* ═══════════════════════════════════════════════════════════════════
   [S2] 팬 «여지»(pan room) — 캔버스 밖으로도 계속 밀리게

   왜 필요한가: 팬을 네이티브 스크롤로 하면 «스크롤 범위» 밖으로는 못 민다.
   현행 transform 팬은 무한히 밀렸으므로, 그 감각을 유지하려면 범위를 만들어야 한다.
   ⇒ scaler 사방에 «한 화면»씩 여백을 주고, 끝에 닿으면 «그때만» 한 화면 더 늘린다.

   ★왜 transform 으로 안 하나(실측, GEN-canvas-c2-status §13):
     스크롤 컨테이너 안에서 콘텐츠를 transform 으로 옮기면 그 프레임의 표시목록이
     통째로 다시 기록된다 — 전면 Paint 가 스텝마다 찍힌다(Paint 27ms → 165ms, 6배).
     축·거리와 무관하고 «썼는가»에만 걸린다. 그래서 팬 중 transform 쓰기는 «0회»여야 한다.

   ★왜 «줄이는» 정리를 조심하나: 브라우저는 스크롤 범위가 «현재 위치보다 작아질 때»
     scrollTop/Left 를 clamp 한다(실측). 여백을 함부로 되돌리면 놓는 순간 캔버스가 «툭» 튄다.
     ⇒ _shrinkPanRoom 은 «현재 위치가 요구하는 만큼»까지만 줄인다(정의상 clamp 불가).
   ═══════════════════════════════════════════════════════════════════ */

let _panRoomX = 0;   // scaler 좌우 여백(px, 한쪽) — 0 이면 아직 미적용
let _panRoomY = 0;   // scaler 상하 여백(px, 한쪽)
/* ★[FIX-⑴] 꼬리 여백을 «DOM 이 아니라 값»으로 갖는다.
   ⛔무엇이 문제였나: 꼬리 여백(마지막 섹션도 맨 위로 당겨지게)과 팬 여지가 «같은 CSS 속성»
     (#canvas-scaler.marginBottom) 한 칸을 나눠 썼다. 한 칸을 두 주인이 쓰면 나중에 쓴 쪽이
     앞 쪽을 «지운다» — applyZoom → resetCanvasTail 이 marginBottom='0px' 을 써서 팬 여지
     856px 이 배율을 바꿀 때마다 증발했다. 게다가 ensurePanRoom() 가드는 «변수만» 보므로
     「이미 충분」으로 no-op → 스스로 낫지 못했다(실측 room.y=856 인데 DOM=0px).
     ★가로가 멀쩡했던 이유도 여기 있다 — 가로엔 지우는 주인이 없어 growPanRoom('x') 이
       스스로 자랐다. 세로만 «지우는 쪽»이 있어 대칭이 깨져 있었다.
   ⇒ 구조로 끊는다: **scaler 의 네 margin 에 쓰는 코드는 _applyPanRoom() «하나»뿐**.
     꼬리는 자기 값(_canvasTailY)만 갖고, 합성은 소유자가 한다.
     ⇒ DOM 은 언제나 (_panRoomX, _panRoomY, _canvasTailY) 의 함수 = 「변수만 보는」 가드가 참이 된다.

   ⛔★★이 값이 «항상 0 으로 보여도 지우지 마라»(M22).
     실측(2026-09-05): 팬 여지가 아래에 늘 한 화면(856px)을 두므로 selectSection 의
     `short = target − max` 가 음수가 돼 꼬리는 «실제로 안 붙는다» — S2 sweep 9경로 전부 tail 0.
     그래서 「안 쓰이니 정리하자」가 반드시 나온다. 그런데 이 항을 걷어내면
     `marginBottom = _panRoomY + _canvasTailY` 라는 «식»이 `marginBottom = _panRoomY` 라는
     «관행»으로 내려앉는다. 즉 「mb ≥ _panRoomY」가 **식의 성질**이 아니라 **아무도 안 어기기로
     한 약속**이 되고, 다음에 꼬리 같은 «아래쪽 전용 여백»이 하나 더 필요해지는 순간
     그 사람은 다시 marginBottom 을 «직접» 쓴다 — ⑴ 결함이 그대로 돌아온다.
     ⇒ 지울 거면 «소유자 단일성 테스트»(pan-native-scroll.test.js §E)를 먼저 다시 세워라. */
let _canvasTailY = 0;

function _applyPanRoom() {
  if (!scaler) return;
  scaler.style.marginLeft = _panRoomX + 'px';
  scaler.style.marginRight = _panRoomX + 'px';
  scaler.style.marginTop = _panRoomY + 'px';
  scaler.style.marginBottom = (_panRoomY + _canvasTailY) + 'px';
}

/** 꼬리 여백을 «값»으로 정한다 — DOM 쓰기는 소유자(_applyPanRoom)에게 맡긴다.
 *  ⇒ 불변식: 어떤 경로 뒤에도 marginBottom = _panRoomY + _canvasTailY ≥ _panRoomY. */
function setCanvasTail(px) {
  const v = Math.max(0, Math.round(px) || 0);
  if (v === _canvasTailY) return;
  _canvasTailY = v;
  _applyPanRoom();
}

/* ★[M63] 세로 «기본 여지»를 몇 화면으로 둘 것인가 — 현빈 원문 「밑으로 내리는데 생각보다 한계가 있네」.
   ⛔이 값을 «한 곳»에만 쓰면 안 된다. 세 자리(ensurePanRoom 의 바닥 · shrinkPanRoom 의 회수 하한 ·
     setPanRoom 의 복원 하한)가 «같은 바닥»을 봐야 한다 — 하나만 올리면 shrinkPanRoom 이 바닥 밑으로
     깎고 다음 줌·리사이즈가 도로 밀어 올려 «진동»한다.
   ⛔2 를 넘기지 마라: 휠 상한이 WHEEL_OVER_SCREENS=3 (cap = 1+3 = 4화면)이므로
     기본이 4 이상이면 휠 잔여가 흡수될 여지가 0 이 돼 「휠이 아예 안 밀린다」가 된다. */
const PAN_ROOM_SCREENS_Y = 2;   // 아래위 각 2화면

/** 기본 여지 = 좌우 한 화면 · 상하 PAN_ROOM_SCREENS_Y 화면. 이미 그만큼 있으면 아무것도 안 한다. */
function ensurePanRoom() {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !scaler) return;
  const needX = wrap.clientWidth, needY = wrap.clientHeight * PAN_ROOM_SCREENS_Y;
  if (!needX || !needY) return;                     // 아직 레이아웃 전
  if (_panRoomX >= needX && _panRoomY >= needY) return;
  const first = (_panRoomX === 0);
  const before = { x: _panRoomX, y: _panRoomY, sl: wrap.scrollLeft, st: wrap.scrollTop };
  _panRoomX = Math.max(_panRoomX, needX);
  _panRoomY = Math.max(_panRoomY, needY);
  _applyPanRoom();
  if (first) {
    /* ★최초 확보: 여기서 «가로 중앙정렬»이 성립한다.
       justify-content 를 flex-start 로 바꿨으므로(§S2 CSS) 중앙정렬은 CSS 가 아니라
       «대칭 여백 + 쉼 스크롤 위치»가 만든다. 이 줄이 없으면 캔버스가 왼쪽에 붙는다. */
    void wrap.scrollWidth;
    wrap.scrollLeft = getRestingScroll().left;
    wrap.scrollTop = before.st + (_panRoomY - before.y);
  } else {
    // 앞쪽(왼/위) 여백이 늘어난 만큼 콘텐츠가 뒤로 밀린다 → 같은 프레임에 스크롤을 보정해
    // 화면에 보이는 그림이 안 움직이게 한다(같은 JS 태스크 = 페인트 전이라 원자적).
    wrap.scrollLeft = before.sl + (_panRoomX - before.x);
    wrap.scrollTop = before.st + (_panRoomY - before.y);
  }
}

/** 끝에 닿았을 때 «그 축만» 한 화면 더 늘리고 스크롤을 보정한다.
 *  @returns {number} 스크롤에 «더한» 보정량 — 호출자가 기준점(scrollStart)을 같이 옮겨야
 *  `scrollLeft = scrollStart.left - wantDX` 불변식이 유지된다.
 *  ⛔이 값을 안 쓰고 기준점을 «되맞추면» 그 프레임의 잔여를 잃는다(실측: 300px 끌면 290px 만 감).
 */
function growPanRoom(axis) {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !scaler) return 0;
  if (axis === 'x') {
    const before = _panRoomX, sl = wrap.scrollLeft;
    _panRoomX += wrap.clientWidth;
    _applyPanRoom();
    const d = _panRoomX - before;
    wrap.scrollLeft = sl + d;
    return d;
  }
  const before = _panRoomY, st = wrap.scrollTop;
  _panRoomY += wrap.clientHeight;
  _applyPanRoom();
  const d = _panRoomY - before;
  wrap.scrollTop = st + d;
  return d;
}

/* ★[FIX-⑵] 진행 중인 팬의 «기준점»을 여지 변경자들이 볼 수 있게 걸어 둔다.
   기전: 팬은 매 mousemove 마다 `scrollLeft = scrollStart.left − wantDX` 를 «절대»로 다시 쓴다.
     그런데 휠 정착 타이머(200ms)의 shrinkPanRoom() 은 margin 을 깎으면서 scrollLeft 도 같이
     내린다 — 화면은 안 튀지만 «좌표계가 바뀐다». 팬의 기준점은 옛 좌표계 그대로라 다음
     mousemove 가 옛 값을 다시 써서 깎인 만큼 «툭» 튄다(실측 60px 요청에 −1,450px · 점프 1,510px).
   ⇒ growPanRoom 이 반환값으로 이미 하고 있던 「여지를 옮겼으면 기준점도 옮겨라」를
     shrink 에도 적용한다. 팬 블록이 자기 scrollStart «객체 그대로»를 걸어 두므로 즉시 반영된다.
   ⛔「팬 중엔 타이머를 미룬다/타이머를 늘린다」는 처방은 안 골랐다 —
     ⓐ 그건 이 호출자 «하나»만 막는다(여지를 깎는 코드가 하나 더 생기면 같은 버그가 재발).
     ⓑ 정착 자체를 미루면 «여지 회수»가 늦어지거나 사라져, 여백이 상한까지 쌓여
        「그 다음 제스처가 아예 안 움직인다」는 원래 병(M17 계열)이 돌아온다.
     ⇒ 정착 타이머는 200ms 그대로 두고 «회수도 그대로 일어나되», 기준점을 같이 옮긴다. */
let _panScrollBaseline = null;   // 팬 중에만 non-null — 팬 블록의 scrollStart 객체 «그 자체»
function setPanScrollBaseline(ref) { _panScrollBaseline = ref; }

/**
 * 여백을 «안전한 만큼만» 줄인다 — 현재 스크롤 위치를 담는 데 필요한 양은 남긴다.
 * ⛔기본값으로 되돌리면 안 된다: 멀리 밀어낸 상태에서 놓으면 clamp 가 걸려 캔버스가 튄다.
 */
function shrinkPanRoom() {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !scaler) return;
  const baseX = wrap.clientWidth, baseY = wrap.clientHeight * PAN_ROOM_SCREENS_Y;   // [M63] ensurePanRoom 과 «같은 바닥»
  /* 한쪽에서 c 를 깎으면 «양쪽» 여백이 줄어 전체 범위가 2c 만큼 준다.
     ⇒ 안전 조건이 «둘»이다:
       ⑴ 앞쪽: 줄인 만큼 스크롤도 줄여야 하므로  c ≤ scrollLeft   (안 그러면 음수)
       ⑵ 뒤쪽: 새 최대(max−2c)가 새 위치(scrollLeft−c) 이상이어야 하므로  c ≤ max − scrollLeft
     ⛔⑵를 빠뜨렸다가 실측에서 걸렸다 — 끝까지 민 상태에서 되돌리니 브라우저가 clamp 해
       그 다음 제스처가 «아예 안 움직였다»(이동 0). 「줄이는 방향은 clamp 를 부른다」의 두 번째 얼굴이다. */
  const maxL = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
  const maxT = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
  const cutX = Math.max(0, Math.min(_panRoomX - baseX, wrap.scrollLeft, maxL - wrap.scrollLeft));
  const cutY = Math.max(0, Math.min(_panRoomY - baseY, wrap.scrollTop, maxT - wrap.scrollTop));
  /* [M35] «정착»은 제스처가 끝나고 앱이 상태를 추스르는 지점이다 — 여지를 실제로 깎았든 아니든
     그때 표시기를 상태에 맞춘다. 이른 return 뒤에 두면 「깎을 게 없던 정착」에서 노치가 어긋난 채 남는다. */
  scheduleNotchUpdate();
  if (!cutX && !cutY) return;
  const sl = wrap.scrollLeft, st = wrap.scrollTop;
  _panRoomX -= cutX; _panRoomY -= cutY;
  _applyPanRoom();
  wrap.scrollLeft = sl - cutX;
  wrap.scrollTop = st - cutY;
  /* ★[FIX-⑵] 진행 중인 팬이 있으면 그 기준점도 «같은 양» 옮긴다 —
     불변식 `scrollLeft = scrollStart.left − wantDX` 를 새 좌표계에서 그대로 유지. */
  if (_panScrollBaseline) { _panScrollBaseline.left -= cutX; _panScrollBaseline.top -= cutY; }
}
/* ═══ [P-W1] 휠/트랙패드 «잔여»를 transform 이 아니라 «여지»로 흡수한다 ═══
   왜: 잔여를 `panOffset`+transform 으로 처리하면 결함이 «둘» 생긴다 —
     ⓐ `±clientWidth/2` 상한에 걸려 「원하는 만큼 안 밀린다」(실측 10%에서 1500 요청 → 477px, 32%)
     ⓑ 그 경로엔 `.panning` 이 «없어» `transition: transform .15s` 가 «켜진 채» 돈다
        ⇒ 「마우스가 가면 이후에 따라오는 느낌」의 직접 원인(실측 잔여 중 transition-duration=0.15s)
   ⇒ 여지로 흡수하면 transform 을 «아예 안 쓰므로» ⓑ가 구조적으로 사라진다(타이머 불필요).

   ⛔상한은 «유지»한다. 원래 버그가 실재했다 — `0ab2f72`(2026-06-14):
     「휠로 콘텐츠 끝을 지나도 panOffset 이 무한 누적돼 빈 공간으로 끝없이 스크롤」.
     여지도 무한히 키우면 같은 병이 돌아온다. 그래서 «콘텐츠 끝을 지나 최대 OVER 화면»으로 묶는다.
   ★OVER 값의 근거: 실측이 아니라 «완료조건에서 역산»한 것이다 —
     10% 배율에서 1500px 요청의 95% 를 채우려면 화면폭(≈954) 기준 약 1.6화면이 필요하다.
     3 은 거기에 여유를 둔 값이고, 제품 판단이지 측정값이 아니다(현빈 게이트에서 「키우기」로 정해짐). */
const WHEEL_OVER_SCREENS = 3;

/* ★휠에는 mouseup 이 «없다» — 팬처럼 제스처 끝에 여지를 되돌릴 계기가 없다.
   안 되돌리면 여지가 상한까지 쌓인 채 남아 «그 다음 제스처가 아예 안 움직인다»
   (실측: 배율을 옮겨 가며 세 번 밀었더니 세 번째엔 이동 0). ⇒ 제스처가 멎으면 되돌린다.
   축소는 shrinkPanRoom 이 «현재 위치가 요구하는 만큼»까지만 하므로 clamp 튐이 없다. */
let _wheelSettleTimer = null;
function scheduleWheelSettle() {
  clearTimeout(_wheelSettleTimer);
  _wheelSettleTimer = setTimeout(() => { _wheelSettleTimer = null; shrinkPanRoom(); }, 200);
}

function absorbWheelResidual(axis, res) {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !scaler || !res) return 0;
  const isX = axis === 'x';
  const client = isX ? wrap.clientWidth : wrap.clientHeight;
  const cap = client + client * WHEEL_OVER_SCREENS;      // 기본 한 화면 + 여유 OVER 화면
  const cur = isX ? _panRoomX : _panRoomY;
  if (cur >= cap) return 0;                              // 상한 도달 — 여기서 멈춘다(원래 상한과 같은 뜻)
  const grow = Math.min(cap - cur, Math.abs(res));
  const before = cur;
  if (isX) { _panRoomX = cur + grow; } else { _panRoomY = cur + grow; }
  _applyPanRoom();
  const d = (isX ? _panRoomX : _panRoomY) - before;
  // 앞쪽 여백이 늘어난 만큼 스크롤을 보정한 뒤, 잔여 방향으로 실제로 민다.
  if (isX) { wrap.scrollLeft = wrap.scrollLeft + d + res; }
  else     { wrap.scrollTop  = wrap.scrollTop  + d + res; }
  return d;
}
window.ensurePanRoom = ensurePanRoom;
window.getPanRoom = () => ({ x: _panRoomX, y: _panRoomY });
/* ★[FIX-⑴/탭] 팬 여지를 저장된 «값»으로 되돌린다 — 스크롤 보정은 «안 한다»(호출자가 직후에
   저장된 scrollTop/Left 를 직접 세운다).
   왜 필요한가: `_panRoomX/Y` 는 모듈 전역이라 «모든 탭이 한 벌을 공유»한다. 그런데 탭 뷰상태는
   scrollTop 을 «절대값»으로 저장한다 — 저장 시점의 여백을 전제로 한 좌표다. 다른 탭에서 여지가
   줄면(shrinkPanRoom) 돌아왔을 때 같은 scrollTop 이 «다른 자리»를 가리킨다
   (실측: room.y 1556→1256 으로 300 줄자 복원이 정확히 300px 어긋났다).
   ⇒ 좌표를 세우기 «전»에 그 좌표가 전제한 여지를 먼저 세운다.
   ⛔기본(한 화면) 아래로는 안 내린다 — 그 아래는 가운데정렬이 성립하지 않는 영역이다. */
window.setPanRoom = (r) => {
  const wrap = document.getElementById('canvas-wrap');
  if (!r || !wrap || !scaler || !wrap.clientWidth) return;
  const x = Math.max(wrap.clientWidth, Math.round(r.x) || 0);
  const y = Math.max(wrap.clientHeight * PAN_ROOM_SCREENS_Y, Math.round(r.y) || 0);   // [M63] 같은 바닥
  if (x === _panRoomX && y === _panRoomY) return;
  _panRoomX = x; _panRoomY = y;
  _applyPanRoom();
};
window.shrinkPanRoom = shrinkPanRoom;   // 하네스 검증용(정상 위치 복귀 후 여지 회수 확인)

/* C20: transform:scale은 레이아웃 박스 높이를 안 바꿔 #canvas-wrap.scrollHeight가 미축소 원본 기준으로 잡힘
 *      → 줌아웃 시 마지막 섹션 아래로 빈 회색이 과도하게 스크롤됨. scaler 레이아웃 높이를
 *      (미축소 자연높이 × scale)로 명시해 스크롤 영역을 줌과 동기화(top 고정 유지). */
/* ★132 ⓨ(2026-10-27 · 지디 GO) — 자연(미축소) 높이를 «비우고 다시 재지» 않고 #canvas 의 offsetTop + offsetHeight 로 읽는다(zoomFit 꼴).
 *   까닭(실측 · 수지 저장본 · 그리드 행 끌기): 비우기+reflow 1회 174.6~225.5ms 를 RO 가 울릴 때마다 치렀다(그리고 되써서 또 한 번).
 *   ★두 값이 같으려면 전제 둘: ⑴ scaler 의 «흐름» 자식은 #canvas 하나(나머지는 absolute/fixed/숨김 — 연결선·스크래치·＋층·메모 덧층 전부 absolute)
 *     ⑵ scaler 위아래 padding·border 0 · #canvas margin-bottom 0(offsetHeight 밖에 붙는 몫). #canvas 는 flex 라 자식 margin 이 새지 않는다.
 *   ⛔전제를 «단언»만 하지 않는다 — 매번 보고, 하나라도 깨지면 옛 길(비우고 잰다)로 간다. 자: tests/dom/scaler-natural-height-132y.dom.spec.js. */
function _scalerFlowIsCanvasOnly(cv) {
  if (!cv || cv.parentElement !== scaler) return false;
  const s = getComputedStyle(scaler);
  if (parseFloat(s.paddingTop) || parseFloat(s.paddingBottom) || parseFloat(s.borderTopWidth) || parseFloat(s.borderBottomWidth)) return false;
  if (parseFloat(getComputedStyle(cv).marginBottom)) return false;
  for (const c of scaler.children) {
    if (c === cv) continue;
    const p = getComputedStyle(c);
    if (p.display !== 'none' && p.position !== 'absolute' && p.position !== 'fixed') return false;
  }
  return true;
}
function _scalerFlowHeight() {
  const cv = document.getElementById('canvas');
  if (_scalerFlowIsCanvasOnly(cv)) return cv.offsetTop + cv.offsetHeight;
  scaler.style.height = '';            // 옛 길 — 전제가 깨진 판(호출자가 곧 되쓴다)
  void scaler.offsetHeight;            // reflow → 자연(미축소) 높이 측정
  return scaler.offsetHeight;
}
function _syncScalerHeight() {
  if (!scaler) return;
  const scale = currentZoom / 100;
  const prev = scaler.style.height;
  let naturalH = _scalerFlowHeight();  // flow 콘텐츠(#canvas) 기준 (abs 자식 미포함)
  for (const c of scaler.children) {   // canvas 아래로 배치된 absolute 자식(scratch-item 등) 커버
    /* ★320 — #todo-pin-overlay 는 height:100% 라 제 높이가 곧 scaler 높이다. 입력에 넣으면 여기서 쓴 값이 다음 번 입력으로 돌아와
       배율 >1 에서 2^24 까지 자란다(재는 자: tests/dom/scaler-zoom-roundtrip-320). 핀은 제 자리로 스크롤 범위를 넓히므로 안 잘린다. */
    if (c.id !== 'todo-pin-overlay' && c.style && c.style.position === 'absolute') {
      const b = c.offsetTop + c.offsetHeight;
      if (b > naturalH) naturalH = b;
    }
  }
  const target = Math.round(naturalH * scale) + 'px';
  scaler.style.height = (target !== prev) ? target : prev;
  // [S2] 팬 여지 보장 — 로드·줌·리사이즈가 전부 이 경로를 탄다. 이미 충분하면 no-op.
  ensurePanRoom();
}

/* C20: 섹션/블록 추가·삭제·리사이즈로 #canvas 높이가 바뀌면 scaler 레이아웃 높이도 재동기화.
 *      scaler.style.height 변경은 #canvas.offsetHeight에 영향 없어 피드백 루프 없음.
 * ★[M63] 디바운스를 rAF → setTimeout 으로 바꿨다.
 * ★★이 파일은 이미 같은 경고를 «두 번» 적어 뒀다 — :345 「이 앱은 비포커스 창에서 rAF 가 멈춘다」와
 *   :3146 트랙패드 스로틀. 그런데 그 경고가 «같은 파일 안에서도 옆 줄까지 안 갔다»: 그 둘은
 *   setTimeout 으로 고쳐 놓고 바로 아래 이 자리는 rAF 로 남아 있었다. ⇒ 그게 이 버그의 진짜 교훈이다.
 *   ⛔범위: 「rAF 가 빗장을 푸는」 같은 모양이 레포에 19곳 더 있다(editor.js:255 포함). **별건 티켓**이다 —
 *     여기서 같이 고치지 마라. 무엇이 무엇을 고쳤는지 안 갈린다. 전수 검사도 그 티켓에서 세운다.
 * ⇒ 어휘는 `js/io/save-load.js`(adb8618)의 처방을 따르되 «그대로»는 아니다. 거기는 «빗장을 푸는»
 *   자리라 rAF 의 뜻(한 프레임 뒤 = 잔여 mutation 흡수)을 지켜야 해서 「rAF ＋ 타이머, 먼저 오는 쪽이
 *   한 번만」이 필요했다. 여기는 «높이를 다시 재는» 디바운스라 한 프레임을 기다릴 «뜻»이 없다
 *   ⇒ setTimeout 하나로 족하다. 새 관용구를 만들지 않는다.
 *   막는 경우: RO 가 «보이는 동안» 울려 rAF 를 예약해 놓고, 다음 프레임 «전»에 창이 가려지는 때.
 *   그러면 옛 코드는 예약만 남고 sync 가 영영 안 돌아 scaler.style.height 가 낡은 값에 굳는다.
 * ⛔이것이 「가려진 창의 0px」을 «전부» 고치지는 않는다 — 실측(9348, document.hidden=true):
 *   가려진 창에서는 rAF 뿐 아니라 **ResizeObserver 전달 자체가 안 온다**(초기 관측조차 0회).
 *   둘 다 「렌더링 갱신」 단계에 얹혀 있기 때문이다. 그래서 가려진 동안엔 sync 가 아예 안 돈다.
 *   ★단, 창이 보이는 순간 밀린 관측이 전달돼 스스로 낫는다(실측: 0px → 2407px, scrollHeight 4159 → 5911).
 *   ⇒ 「가려진 채로는 어차피 아무도 안 스크롤한다 + 보이면 즉시 낫는다」라서 visibilitychange
 *     재동기화는 «안» 걸었다. 걸고 싶어지면 먼저 「보여도 안 낫는 경로」를 실측으로 찾아라. */
(() => {
  const canvasEl = document.getElementById('canvas');
  if (!canvasEl || typeof ResizeObserver === 'undefined') return;
  let pending = 0;
  const ro = new ResizeObserver(() => {
    if (pending) return;
    pending = setTimeout(() => { pending = 0; _syncScalerHeight(); }, 0);
  });
  ro.observe(canvasEl);
})();

function resetPanOffset() {
  // C14: panOffsetY를 0으로 만들 때 잃는 세로 보정을 wrap.scrollTop으로 흡수해 콘텐츠 중앙정렬 유지.
  // [S1'] 쉼 위치 공식을 getRestingScroll() «한 곳»으로 모았다 — 여기와 getPanPosition() 이
  //       같은 쉼 위치를 봐야 「가운데인가」 판정이 갈리지 않는다.
  /* ★[FIX-⑶] S2 이후 «가로» 변위의 저장소는 transform(panOffsetX) 이 아니라 `scrollLeft` 다.
     예전 코드는 panOffsetX=0 만 해서, 「가로를 되돌린다」는 노치의 «유일한 일»을 못 했다
     (실측: 300px 민 뒤 노치 클릭 → 화면 변위 300px 그대로). 세로처럼 «두 저장소를 다» 비운다.
     dev 에선 가로 저장소가 transform «하나»였기에 panOffsetX=0 으로 충분했다 ⇒ 이건 회귀였다.
   ~~★[폐기] 「순서: transform 을 «먼저» 비우고 나서 쉼 위치를 잰다 — getRestingScroll 은 캔버스
     gBCR 로 재는데 gBCR 엔 transform 이 들어 있다. 순서를 바꾸면 옛 변위가 섞인 자리로 간다」~~
   ★[M46 · 2026-09-05] 순서를 «뒤집었다». 폐기한 문장은 «전이가 없을 때만» 맞다.
     ⑴ getRestingScroll 은 이미 gBCR 에서 panOffsetX 를 «명시적으로 뺀다»(위 FIX-ⓑ, :219)
        ⇒ 옛 변위가 «섞이지 않는다». 비우기 «전»에 재도 답은 같다.
     ⑵ 그런데 이 함수의 «유일한» 호출처인 노치 클릭(:3452)은 바로 앞에서
        `scaler.style.transition = 'transform 0.3s ease'` 를 켠다. 그러면 transform 을 비운
        «직후»의 gBCR 은 아직 «옛 자리»다 — 보간이 0.3초에 걸쳐 흐르기 때문이다.
        `void offsetHeight` 는 «레이아웃»을 강제할 뿐 «전이»를 끝내지 못한다.
     ⇒ 비운 뒤에 재면 panOffsetX 는 0 인데 gBCR 은 옛 P 를 품고 있어 쉼 위치가 P 만큼 어긋나고,
       전이가 끝나면 캔버스가 «가운데를 지나쳐» 반대쪽에 선다.
       [실측] 줌스텝 뒤 노치 클릭: 클릭 «직후» dx=0(도착 성공) → +200ms 169 → +400ms 171.
              −500.8 → +101(반대쪽), 그런데 노치는 사라진다.
     ★M44-b 와 «같은 병»이다 — 판정식이 «아직 안 끝난 자기 변화»를 입력으로 쓴다(GEN §31 계열).
       M44-b 는 전이를 «끄고» 풀었지만 여기서는 못 끈다(0.3s 애니메이션이 이 기능의 «의도»다)
       ⇒ 끄는 대신 «전이가 시작되기 전»에 재서 같은 결과를 얻는다. */
  const wrap = document.getElementById('canvas-wrap');
  const scalerEl = document.getElementById('canvas-scaler');
  /* ★재기부터. 이 시점의 transform 은 «정착»해 있고 panOffsetX 도 아직 옛 값이라 식이 정확하다. */
  const rest = (wrap && scalerEl) ? getRestingScroll() : null;
  panOffsetX = 0;
  panOffsetY = 0;
  _applyScalerTransformAndSync();
  if (wrap && scalerEl && rest) {
    void scalerEl.offsetHeight; void wrap.scrollHeight;
    wrap.scrollTop = rest.top;
    wrap.scrollLeft = rest.left;
  }
  scheduleNotchUpdate();   // [M35] 여기서 dx 가 0 이 된다 — 표시기도 그 사실을 알아야 한다
}
function zoomStep(delta) {
  const wrap = document.getElementById('canvas-wrap');
  const scaler = document.getElementById('canvas-scaler');
  if (!wrap || !scaler) { applyZoom(currentZoom + delta); return; }

  const s_old = currentZoom / 100;
  const newZoom = Math.round(Math.min(400, Math.max(10, currentZoom + delta)) * 100) / 100;  // [M67] applyZoom 과 같은 눈금
  if (newZoom === currentZoom) return;
  const s_new = newZoom / 100;

  /* ★[M44-b] 앵커를 «재기 전»에 진행 중인 transform 전이를 끝낸다 — 여기가 원래 자리다.
     이 함수는 아래(원래 :569)에서 `transition='none'` 을 하며 그 이유를 주석 ⑵에 적어 뒀다
     (「transition 때문에 동기 측정이 예전 scale 을 반영 못 함」). 그런데 «끄는 자리»가
     «재는 자리»보다 «뒤»였다 — 가드는 있는데 그 대상을 안 보고 있었다.
     ⇒ scalerRectBefore 가 직전 applyZoom/zoomStep 의 0.15s 보간 «도중» 값으로 잡히고,
       그 rect 로 계산한 앵커가 panOffsetX 에 잔여를 남긴다.
     [실측 GREEN] 회차 간격 400ms(전이 종료 후) → panOffsetX 가 12회 «전부 −9» 로 고정.
                  회차 간격 60~80ms(전이 중)   → −9 → −80 (또는 −1,177) 로 «계속 자란다».
     ⇒ 사람도 밟는다: 핀치 → ⌘0 → 다시 핀치 를 0.15s 안에 하면 그때마다 잔여가 붙는다.
     ⛔`transition:'none'` 만으로는 부족하다 — 취소된 전이의 최종값이 rect 에 오려면 리플로가
       한 번 필요하다(아래 applyZoom 뒤의 `void scaler.offsetHeight` 와 같은 이유). */
  const prevTransition = scaler.style.transition;
  scaler.style.transition = 'none';
  void scaler.offsetWidth;

  // 줌인 + 선택 블록 있음: 해당 섹션이 화면 밖일 때만 그쪽으로 점프
  // (이미 화면에 보이는 경우엔 vpCenter 보존 — 사용자가 보던 영역이 갑자기 점프하지 않도록)
  const selectedBlock = delta > 0 && document.querySelector(
    '.text-block.selected, .asset-block.selected, .gap-block.selected, ' +
    '.icon-circle-block.selected, .table-block.selected, .label-group-block.selected, ' +
    '.graph-block.selected, .divider-block.selected, .bridge-block.selected, .grid-block.selected, .infocard-block.selected, .innercard-block.selected, .modal-block.selected, .qa-block.selected, ' +
    '.icon-text-block.selected, .shape-block.selected, .speech-bubble-block.selected'
  );
  let targetEl = selectedBlock ? (selectedBlock.closest('.section-block') || selectedBlock) : null;
  if (targetEl) {
    // 이미 화면 vp 안에 보이면 점프 안 함 (vpCenter 보존 분기로)
    const wrapRect0 = wrap.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    const inView = tRect.bottom > wrapRect0.top && tRect.top < wrapRect0.bottom &&
                   tRect.right  > wrapRect0.left && tRect.left < wrapRect0.right;
    if (inView) targetEl = null;
  }

  // ───── 측정 기반 vpCenter(or selected block center) 보존 ─────
  // 핵심:
  //  1) wrap.scrollHeight는 untransformed offsetHeight 기준이라 scale 변경 시 즉시 안 바뀜.
  //  2) #canvas-scaler의 `transition: transform 0.15s`로 인해 applyZoom 직후 동기 측정이
  //     예전 scale을 반영하지 못함 → transition 일시 off + reflow.
  //  3) anchor의 untransformed canvas-y를 줌 전 getBoundingClientRect로 측정해서,
  //     줌 후 scrollTop을 직접 계산. scrollTop으로 흡수 불가 영역은 panOffsetY로 보완.

  const wrapRectBefore = wrap.getBoundingClientRect();
  const scalerRectBefore = scaler.getBoundingClientRect();
  const anchorScreenY = targetEl
    ? (() => { const r = targetEl.getBoundingClientRect(); return r.top + r.height / 2; })()
    : (wrapRectBefore.top + wrapRectBefore.height / 2);
  const anchorCanvasY = (anchorScreenY - scalerRectBefore.top) / s_old;
  // anchor x (selected block 점프 시 좌우 정렬용)
  const anchorScreenX = targetEl
    ? (() => { const r = targetEl.getBoundingClientRect(); return r.left + r.width / 2; })()
    : (wrapRectBefore.left + wrapRectBefore.width / 2);
  // x 변환: transform-origin x = scaler.offsetWidth/2 (top center)
  const scalerCenterX = scalerRectBefore.left + scalerRectBefore.width / 2;
  // canvas-x (origin 기준 offset) = (screenX - centerX) / s_old
  const anchorCanvasOffsetX = (anchorScreenX - scalerCenterX) / s_old;

  // 줌 후 anchor가 viewport 내 어디 위치할지: 선택 블록이면 정중앙, 아니면 측정 시점과 같은 비율
  const anchorVpY = targetEl ? (wrapRectBefore.height / 2) : (anchorScreenY - wrapRectBefore.top);
  const anchorVpX = targetEl ? (wrapRectBefore.width  / 2) : (anchorScreenX - wrapRectBefore.left);

  // transition 은 «앵커를 재기 전»에 이미 껐다(위 M44-b) — 여기서 다시 끄지 않는다.
  // pan 초기화 (panning 기능 없음 가정, scrollTop 우선)
  panOffsetX = 0;
  panOffsetY = 0;
  applyZoom(newZoom);
  // force layout flush — wrap.scrollHeight / scaler.offsetTop 최신화
  void scaler.offsetHeight; void wrap.scrollHeight;

  // y축: 가능한 한 scrollTop으로 흡수, 잔여는 panOffsetY로 보완
  const padTop = scaler.offsetTop;
  const idealScrollTop = padTop + anchorCanvasY * s_new - anchorVpY;
  const maxScroll = wrap.scrollHeight - wrap.clientHeight;
  const clampedScroll = Math.max(0, Math.min(maxScroll, idealScrollTop));
  wrap.scrollTop = clampedScroll;
  panOffsetY = clampedScroll - idealScrollTop;

  // x축: scrollLeft + transform-origin center. 보통 wrap.clientWidth >= scaler 가시폭이면 0.
  // anchorScreenX 위치 == wrapTop + anchorVpX 만족하도록 panOffsetX 계산
  //   screenX_after = scalerCenterX_after + anchorCanvasOffsetX * s_new + panOffsetX
  //   wrapLeft + anchorVpX = (wrapLeft + scaler.offsetLeft + scaler.offsetWidth/2 - wrap.scrollLeft) + anchorCanvasOffsetX*s_new + panOffsetX
  // → panOffsetX = anchorVpX - scaler.offsetLeft - scaler.offsetWidth/2 + wrap.scrollLeft - anchorCanvasOffsetX*s_new
  const wantedX = anchorVpX - scaler.offsetLeft - scaler.offsetWidth / 2 + wrap.scrollLeft - anchorCanvasOffsetX * s_new;
  panOffsetX = wantedX;
  _applyScalerTransformAndSync();

  // transition 복원 (다음 프레임)
  requestAnimationFrame(() => { scaler.style.transition = prevTransition; });
}
/** 휠 이벤트 하나를 «노치 저장통»에 담는다. 순수함수 — 검사가 여기를 잡는다. [M67]
 *  ★[M67] 마우스 «노치»와 트랙패드 «연속량»을 따로 센다 — 한 자로 재면 둘 중 하나가 망가진다
 *    (노치 하나가 deltaY 100~120 인데 핀치 한 틱은 3~10 이다: 30배 차이).
 *  ⛔오분류는 «느려지는» 쪽으로만 틀린다 — 큰 핀치가 노치로 세지면 ×1.2 로 «덜» 움직일 뿐이고,
 *    작은 노치가 핀치로 세져도 상한(×1.728)에 막힌다. 어느 쪽도 폭주하지 않는다. */
function wheelZoomAccumulate(acc, deltaY) {
  const d = -deltaY;                                    // 핀치 아웃(확대) → deltaY 음수
  if (Math.abs(deltaY) >= WHEEL_NOTCH_MIN_DELTA) acc.notches += Math.sign(d);
  else acc.pinch += d;
  return acc;
}

/** 한 스로틀 틱에 모인 저장통을 «노치 수»로 환산한다. 순수함수 — 검사가 여기를 잡는다. [M67] */
function wheelZoomNotches(acc) {
  const n = acc.notches + acc.pinch / PINCH_DELTA_PER_NOTCH;
  return Math.max(-ZOOM_MAX_NOTCHES_PER_TICK, Math.min(ZOOM_MAX_NOTCHES_PER_TICK, n));
}
/* 미리보기 핀치 줌(js/preview.js · r5)도 «같은 셈»을 쓴다 — 복사하지 않고 여기 것을 빌려 간다(노치/연속량 분리 · 틱 상한 · ×1.2). */
window.wheelZoomAccumulate = wheelZoomAccumulate;
window.wheelZoomNotches    = wheelZoomNotches;
window.ZOOM_RATIO_PER_NOTCH = ZOOM_RATIO_PER_NOTCH;

/** 배율을 «비율»로 바꾼다(×1.2 처럼). [M67]
 *  ⛔zoomStep 을 «고쳐서» 곱셈으로 만들지 않는다 — 그 함수의 인자 뜻이 바뀌면 ⌘+/− 와 툴바 ± 가
 *    같이 끌려간다. 대신 여기서 비율을 «그 배율에서의 %p» 로 환산해 넘긴다. 그러면 zoomStep 이
 *    쌓아 둔 보장(M44 팬 잔여 폐기 · M44-b 전이 종료 후 측정 · 앵커 보존)을 «한 줄도» 안 건드린다. */
function zoomByRatio(ratio) {
  if (!(ratio > 0) || ratio === 1) return;
  zoomStep(currentZoom * (ratio - 1));
}

/* ★[U-26/fitzoom · 2026-09-21] 「Fit」은 «폭 맞춤»이 아니라 «화면 맞춤»이다.
   옛 식은 `(wrap.clientWidth - 80) / CANVAS_W` — 분자·분모가 «둘 다 가로»라 세로를 아예 안 봤다.
   이 앱의 정상 모양은 섹션 여러 개짜리 «세로로 긴» 랜딩페이지라 콘텐츠 총높이가 항상 폭보다 크다
   ⇒ 폭만 맞춘 배율은 «정의상» 전체가 들어오는 배율보다 크다 ⇒ Fit 을 눌렀는데 확대된다.
     [실측 2026-09-20 훑기 / .userlens A32] 「Fit 눌렀더니 123% 로 확대되고 스크롤만 길어진다」.
     [실측 2026-09-21 tests/dom/fit-zoom-page] wrap 800×600·콘텐츠 2080px → 옛 식 83% =
       화면에 1726px 을 그리려 한다(가용 520px). 첫·마지막 섹션이 화면 밖으로 나가는 것도 같은 뿌리다.
   ⇒ 두 축의 min 으로 바꾼다. ★새 공식이 아니다 — 같은 레포의 template-browser.js·template-system.js
     가 미리보기에서 이미 쓰던 공식이고, 캔버스 줌만 그 패턴에서 빠져 있었다(js/fit-scale.js 로 합쳤다).
   ⛔`-80` 은 #canvas-wrap{padding:40px} «사방 동일»에서 나온 값이라 세로에도 같은 수를 쓴다
     (새 매직넘버가 아니다 — css/editor-canvas.css:71~78).
   ⛔높이는 #canvas 의 scrollHeight «자연(미축소)» 값을 쓴다: transform:scale 은 레이아웃 박스를
     안 바꾸므로 현재 배율에 안 흔들린다(_syncScalerHeight 의 reflow-reset 트릭이 필요 없다).
     scaler 가 아니라 #canvas 를 재는 이유는 스크래치(절대배치 자식)를 빼기 위해서다 — Fit 은
     «섹션 콘텐츠»에 맞춘다(_syncScalerHeight:604 가 세워 둔 「스크래치는 별도」 규약 그대로).
   ⚠️섹션이 0개면 naturalH 가 0 이다 — 그때는 옛 폭기준으로 «폴백»한다. 0섹션의 처우는 이 수정의
     범위가 아니다(건드리면 조용히 다른 것이 바뀐다). */
function zoomFit() {
  const wrap = document.getElementById('canvas-wrap');
  const canvasElForFit = document.getElementById('canvas');
  const availW = wrap.clientWidth - 80;
  const availH = wrap.clientHeight - 80;
  const naturalH = canvasElForFit ? canvasElForFit.scrollHeight : 0;
  const scale = naturalH > 0
    ? fitScale(CANVAS_W, naturalH, availW, availH)
    : availW / CANVAS_W;
  applyZoom(Math.floor(scale * 100), { keepViewportCenter: true });  // [M62]

  /* ★배율만 맞추고 «어디를 보고 있는지»를 안 고치면 아직 Fit 이 아니다.
     applyZoom 의 keepViewportCenter(:198~)는 「배율 전 화면 «중앙»에 있던 캔버스 지점을 배율 후에도
     중앙에 둔다」는 앵커 보존이다 — ⌘0·휠줌엔 맞는 뜻이지만, Fit 에서는 「전체가 들어오게」와 다르다.
     [실측 2026-09-21 앱 9526, 섹션 5개 natH 1814, wrap 954×856, 40% → Fit]
       배율은 42% 로 맞게 나왔는데(1814×0.42 = 762 ≤ 가용 776) 첫 섹션 top 이 −290
       (wrap top 44) 으로 «화면 위로 잘려» 있었고 아래엔 428px 빈 회색이 남았다.
       앵커 u 가 0.9 언저리였기 때문이다 — 콘텐츠가 뷰포트보다 «작아지면» 어떤 u 를 중앙에
       두든 위아래 한쪽이 반드시 밀려난다. 훑기의 「첫·마지막 섹션이 화면 밖」이 바로 이 자리다.
     ⇒ 전부 들어가는 배율이 됐으면 «가운데 놓는다». 안 들어가면(0섹션 폴백 등) 손대지 않는다.
     ⛔applyZoom 쪽을 고치지 않는다 — 거기는 ⌘0·탭복원·zoomStep 이 같이 지나는 자리다.
       「전체를 보이게」는 Fit «만»의 뜻이라 Fit 에서 한다.
     ★transition 주의: keepViewportCenter 경로는 scaler 의 transform 전이를 끄고 rAF 에서 되돌린다
       (:203·:311). 그래서 여기서 재는 rect 는 «보간 중» 값이 아니다 — 지금 재는 게 맞다. */
  const cr = canvasElForFit ? canvasElForFit.getBoundingClientRect() : null;
  if (cr && cr.height > 0) {
    const wr = wrap.getBoundingClientRect();
    if (cr.height <= wrap.clientHeight) {
      wrap.scrollTop += cr.top - (wr.top + (wrap.clientHeight - cr.height) / 2);
    }
    /* ★가로도 같이 가운데로 — 「어떤 때는 캔버스가 텅 빈다」의 «진짜» 자리다.
       [실측 2026-09-21 앱 9526] 가로 팬 여지가 상시 있다(scrollWidth 2860 vs clientWidth 954 —
       S2 팬 여지). 그래서 사용자가 옆으로 밀어 두면 캔버스가 «가로로» 화면 밖으로 완전히 나간다
       (세로 교집합 856 인데 가로 교집합 ★0 = 회색만 보인다). 그 상태에서 Fit 을 눌러도
       옛 코드는 scrollLeft 를 «한 번도» 안 건드렸다 ⇒ 배율만 바뀌고 화면은 여전히 텅 비었다
       (실측: Fit 후 가로 교집합 0 그대로). applyZoom 의 keepViewportCenter 도 «세로 전용»이라
       구해 주지 못한다(:216 앵커는 세로 정규화 좌표 하나뿐).
       ⇒ 후보 H1(섹션 0개라 앵커가 안 선다)·H2(scrollTop clamp)가 아니라 «가로축 미복원»이었다.
       ⛔노치(:3452)가 가로를 되돌리는 «유일한» 길이었는데, 캔버스가 안 보이면 노치를 찾을 생각을
         못 한다 — 사용자가 스스로 못 빠져나오는 상태였다(M62 주석이 세로에 대해 적어 둔 그 사정). */
    if (cr.width > 0 && cr.width <= wrap.clientWidth) {
      wrap.scrollLeft += cr.left - (wr.left + (wrap.clientWidth - cr.width) / 2);
    }
  }
}


/* ══ 브레드크럼 헬퍼 ══ */
function getBlockBreadcrumb(el) {
  const sec = el.closest('.section-block');
  if (!sec) return '';
  const sections = [...document.querySelectorAll('.section-block')];
  const sIdx = sections.indexOf(sec) + 1;
  const row = el.classList.contains('row') ? el : el.closest('.row');
  if (!row) return `Section ${sIdx}`;
  const inner = sec.querySelector('.section-inner');
  /* ★합쳐 넣은 몸 안의 행도 세야 한다 — :scope > 만 보면 indexOf 가 -1 이라 「Row 0」 이 뜬다.
     세는 순서는 «화면에 보이는 순서»여야 하므로 상자를 만나면 그 안으로 내려간다. */
  const flattenRows = (el) => [...el.children].flatMap(c =>
    c.classList.contains('section-merged-part') ? flattenRows(c)
      : (c.classList.contains('row') ? [c] : []));
  const rows = inner ? flattenRows(inner) : [];
  const rIdx = rows.indexOf(row) + 1;
  return `Section ${sIdx}  ·  Row ${rIdx}`;
}

/* ══════════════════════════════════════
   클립보드 유틸 — Electron 권한 우회
══════════════════════════════════════ */
function _copyToClipboard(text) {
  const _toast = () => { try { window.showToast && window.showToast('✅ ID 복사됨'); } catch (_) {} };
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(_toast).catch(() => { _clipboardFallback(text); _toast(); });
  } else {
    _clipboardFallback(text);
    _toast();
  }
}
function _clipboardFallback(text) {
  const el = document.createElement('textarea');
  el.value = text;
  el.style.cssText = 'position:fixed;opacity:0;top:0;left:0;';
  document.body.appendChild(el);
  el.focus(); el.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(el);
}
window._copyToClipboard = _copyToClipboard;

/* ══════════════════════════════════════
   복사 / 붙여넣기
══════════════════════════════════════ */
let clipboard = null;

/* ═══════════════════════════════════
   BLOCK MULTI-SELECT HELPERS
   - Cmd/Shift+click: toggle individual block (Figma-style — 현빈 7042 removed Shift range for blocks)
═══════════════════════════════════ */
/* 비석 — BLOCK_MULTI_SEL 죽은 상수(261027) · 두 자로 섰다: ⑴ 정적(지디) git grep -w 선언 걷고 읽는 자 0 ⑵ 행위(S7) 선언 지워도 새 빨강 0(41 파일 475 검사 · o1 98 · c1 95 · o2 99 · c2 95 번갈아) ⑶ 동적 참조(S7 ①⒜) 문자열 조립 · window[…] · eval 0건. ⛔살아있는 9칸(59 종-자리)은 그대로 · 그 표엔 ㉠영구/㉡조건부 구분 0건(별건 175 본체) */

let _lastClickedBlock = null;

function _getBlockLayerItem(block) {
  if (block.classList.contains('shape-block')) {
    const ss = block.closest('.frame-block');
    return ss?._layerItem || block._layerItem;
  }
  return block._layerItem;
}

/* freeLayout 내 블록인지 확인 */
function _isInFreeLayout(block) {
  const wrapper = block.closest('.frame-block[data-text-frame]') ||
    (block.style.position === 'absolute' ? block : null);
  return !!(wrapper && wrapper.closest('.frame-block[data-free-layout]'));
}

/* freeLayout 내 블록의 모든 상위 freeLayout frame에 .selected 복원
 * 중첩 프레임(B inside A) 구조에서 deselectAll() 후 A까지 복원하지 않으면
 * A의 CSS pointer-events:none이 하위 전체에 적용되어 더블클릭이 막힘 */
function _restoreFreeLayoutFrameSelected(block) {
  let el = block;
  let deepestFrame = null;
  while (el) {
    const textOrShape = el.closest('.frame-block[data-text-frame]');
    const searchFrom = textOrShape || el;
    const frame = searchFrom.closest('.frame-block[data-free-layout]');
    if (!frame) break;
    frame.classList.add('selected');
    if (!deepestFrame) {
      deepestFrame = frame;
      window._activeFrame = frame;
    }
    const sec = frame.closest('.section-block');
    if (sec) sec.classList.add('selected');
    // 이 frame의 바깥에서 다시 탐색 (상위 frame 복원)
    el = frame.parentElement;
  }
}

/* freeLayout 멀티셀렉 패널 업데이트 트리거
   ★@returns {boolean} 패널을 «띄웠으면» true. 안 띄웠으면 호출부가 뒤를 잇는다
     (2026-09-24 T-091 — 안 띄우고 조용히 돌아가면 직전 deselectAll 이 띄운 «Page» 가 남는다). */
function _updateFreeLayoutMultiSelPanel() {
  if (window.hasFreeLayoutMultiSel?.()) {
    window.showFreeLayoutMultiSelPanel?.();
    return true;
  }
  return false;
}

/* ★2026-09-24 T-091 — 「선택은 «한 블럭»인데 우측 패널이 Page 로 남는다」의 마감.
   (옛 ⇧ 범위선택 시절 기록 — 현빈 7042 로 없앰) ⇧클릭이 «범위»를 못 만들면(앵커와 같은 블럭 = 폭 1 / 앵커 없음 = 단일선택 폴백)
   rangeSelectBlocks 는 deselectAll() 로 패널을 비우고 한 개만 다시 고른다. 그 뒤 여기 오는데
   옛 판은 n<=1 에서 «아무 일도 안 했다» ⇒ 비워진 패널(Page)이 그대로 남았다.
   실측(2026-09-24 포트 9342, 판 7780267): 글자·이미지·도형 전부 같은 증상, ⌘클릭으로 둘 → 하나로
   줄여도 패널은 「2개 선택됨」으로 굳었다.

   ⛔여기서 «타입별 표»를 새로 짓지 않는다 — 표는 js/panel-dispatch.js 한 자리(정본)다.
     js/history.js 의 되돌리기 복원과 js/block-edit.js 의 selectBlock 이 «같은 표»를 쓴다.
     ⇒ 새 블럭 타입이 생겨도 적을 자리가 여기엔 «0개»다.
   ★표에 없는 타입이면 openPanelForBlock 이 false 를 주고 패널을 «안 건드린다»
     (panel-dispatch.js 머리말의 폴백 규약). 즉 명부가 낡아도 최악이 «오늘 그대로»지,
     엉뚱한 패널이 뜨는 쪽으로는 안 간다.
   ★「한 블럭인가」는 hasPanelForBlock 으로 센다 — «같은 표»를 부작용 없이 읽는 판정이라
     .section-block(항상 켜져 있다)·.frame-block(도형 래퍼·조상)은 저절로 빠진다.
   @returns {boolean} 패널을 열었으면 true. */
function _openSoleBlockPanel() {
  const root = canvasEl || document;
  const sole = [...root.querySelectorAll('.selected')].filter(el => window.hasPanelForBlock?.(el));
  if (sole.length !== 1) return false;
  return window.openPanelForBlock?.(sole[0]) === true;
}

/* 일반(플로우) 블록 멀티선택 카운트 패널 트리거 (A11)
 * — freeLayout 블록은 X/Y/W/H 좌표가 있어 전용 패널로 위임,
 *   세로로 쌓인 일반 블록은 좌표가 없어 '몇 개 선택됨' 카운트 패널만 제공 */
/* ★이 목록의 기준은 「플로팅이냐」가 «아니다» — 「자유배치 프레임 안이냐」다.
 *   판정기가 그렇게 말한다: prop-multisel.js `_isFlowBlock` / 아래 `_isInFreeLayout` —
 *   `position:absolute` 하나로는 안 빠지고 `.frame-block[data-free-layout]` «안»일 때만 빠진다.
 *   ⇒ 섹션 직속 플로팅(그라데이션·확대블럭)은 «흐름»으로 친다.
 * ★스티커는 한때 여기서 빠져 있었다(「js/sticker-select.js 라는 전용 선택 모듈이 자기 경로로 훑는다」).
 *   1013t2C1 에서 스티커에 ⌘/⇧ 복수 선택 분기(toggleBlockSelect · 7042 뒤로 ⇧ 도 토글)가 생겨
 *   검사 ⓑ-20b 의 규칙(복수선택이 되면 이 목록에 있다)대로 넣었다 — 확대블럭과 같은 자리.
 *   전용 모듈이 있다고 빼면 대체 경로 없이 기능이 사라진다(여럿 고르면 정렬 패널이 아예 안 뜬다).
 *   ⛔한때 확대블럭을 「플로팅이니까」로 뺐다가 되돌렸다 — 그때 형제를 «둘만» 보고
 *     (sticker=0 을 보고 gradient 도 0 이라 단정) 결론을 세웠다. gradient 는 1 이었다.
 *     ⇒ 형제 패턴으로 훑되 «전수로 세고» 판정은 한 건씩. (검사 ⓑ-20b 가 이걸 못박는다)
 * 1454행 allSelBlocks와 동일한 셀렉터 목록(.selected 접미) — SSOT */
/* ★2026-09-21 T-091 — «.frame-block.selected» 가 들어온 이유.
   (옛 ⇧ 범위선택 시절) ⇧클릭의 «단위»는 SIBLING_MULTI_SEL 이 정했는데 거긴 '.frame-block' 이 «있다».
   그래서 「글자 1 + 프레임(그룹) 1」은 실제로 둘 다 골라지는데, 세는 목록엔 프레임이 없어
   n=1 이 되어 멀티선택 패널이 안 뜨고 직전 deselectAll 이 띄운 «Page» 가 그대로 남았다.
   = 「둘 다 잡혀도 우측 패널이 Page 라 정렬을 못 쓴다」의 실체. 두 목록이 갈린 것이었다.
   ⚠️프레임은 «조상»으로도 .selected 가 켜진다(restoreFrameSelectionFor ·
     _restoreFreeLayoutFrameSelected · selectShapeBlock). 그래서 목록이 아니라 «성질»로 거른다
     — 아래 _isFlowMultiSelUnit. */
const FLOW_BLOCK_SEL_SELECTED = '.text-block.selected, .asset-block.selected, .gap-block.selected, .icon-circle-block.selected, .table-block.selected, .label-group-block.selected, .graph-block.selected, .divider-block.selected, .bridge-block.selected, .grid-block.selected, .infocard-block.selected, .innercard-block.selected, .modal-block.selected, .icon-text-block.selected, .canvas-block.selected, .banner02-block.selected, .comparison-block.selected, .mockup-block.selected, .icon-block.selected, .vector-block.selected, .step-block.selected, .laurel-block.selected, .gradient-block.selected, .zoom-block.selected, .sticker-block.selected, .chat-block.selected, .speech-bubble-block.selected, .qa-block.selected, .coupon-block.selected, .cert-block.selected, .slide-block.selected, .quote-block.selected, .radial-block.selected, .frame-block.selected';

/* ★사본 금지 — js/props/prop-multisel.js 가 «이 상수»를 읽는다(옛날엔 리터럴을 한 벌 더 갖고
 *   있었고, 둘 다 주석에 「SSOT」라 적혀 있었다. 확대블럭이 한쪽에만 들어가 «2개 선택하면
 *   패널이 조용히 비는» 결함이 실제로 났다 — 지디 실측 2026-09-08).
 *   ⛔목록을 늘릴 때 저쪽에도 적지 마라. 저쪽은 이제 «읽기»만 한다.
 *   ⚠️로드 순서: prop-multisel(index.html:988)이 editor.js(:1077)보다 «먼저» 로드된다.
 *     그래서 저쪽은 모듈 최상단이 아니라 «호출 시점»에 읽는다(패널은 사용자 조작 뒤에 뜬다). */
if (typeof window !== 'undefined') window.FLOW_BLOCK_SEL_SELECTED = FLOW_BLOCK_SEL_SELECTED;
if (typeof window !== 'undefined') window.alignSelectedToParent = (...a) => alignSelectedToParent(...a);   // 현빈 13547 — Position 흐름 정렬(overlay-float)이 같은 문으로(함수 선언은 끌어올려짐)
if (typeof window !== 'undefined') window.alignByMarginIfStuck = (...a) => _alignByMarginIfStuck(...a);   // 132 ⑪ⓐ·⑦ — 글 흐름 정렬(버블 몸·라이너 글 프레임)도 같은 길

/* ★「이 .selected 가 «여러 개 골랐을 때»의 한 «단위»인가」를 답하는 «한 자리».
   ⛔여기서 손목록을 늘리지 마라 — 프레임은 성질로 가른다:
     · 텍스트프레임은 «그릇»이다. 단위는 그 안의 text-block 이다(_selectSibling 규약과 같다).
     · 안에 «또 다른 단위»가 골라진 프레임은 «조상»으로 켜진 것이지 사람이 «고른 것»이 아니다.
   ★사본 금지 — js/props/prop-multisel.js 가 «이 함수»를 읽는다(옛 `_isFlowBlock` 미러는 없앴다).
     로드 순서상 저쪽이 먼저 올라오므로 저쪽은 «호출 시점»에 window 에서 꺼낸다.
   ★2026-09-22 T-091 ⑥ — 조상 판정을 «.selected 아무거나»가 아니라 «세는 목록»으로 묻는다.
     도형은 selectShapeBlock 이 «래퍼 + shape-block» 을 «한 몸으로» 켠다(js/block-drag.js:2652~2658).
     그런데 shape-block 은 세는 목록(FLOW_BLOCK_SEL_SELECTED)에 «없는» 알맹이다. 그걸 보고
     래퍼를 「조상」으로 쳐서 버리면 «도형이 단위 0개»가 된다 — 글자와 같이 골라도 도형만 빠진다.
     ⇒ 「안에 골라진 «단위»가 있나」로 묻는다. 목록은 여기 한 자리(SSOT)를 그대로 쓴다. */
function _isFlowMultiSelUnit(el) {
  if (!el || _isInFreeLayout(el)) return false;
  if (el.classList.contains('frame-block')) {
    if (el.dataset.textFrame === 'true') return false;
    if (el.querySelector(FLOW_BLOCK_SEL_SELECTED)) return false;
  }
  return true;
}
if (typeof window !== 'undefined') window.isFlowMultiSelUnit = _isFlowMultiSelUnit;

function _countFlowMultiSel() {
  return [...document.querySelectorAll(FLOW_BLOCK_SEL_SELECTED)].filter(_isFlowMultiSelUnit).length;
}

/* ★2026-09-22 T-091 ⑥ — «어느 패널을 띄울지»를 «방금 누른 한 블록»으로 정하면 안 된다.
   도형은 자기 전용 래퍼가 data-free-layout 이라 _isInFreeLayout(도형)=true 가 «항상» 참이다.
   그래서 「글자 + 도형」을 같이 골라도 자유배치 패널이 떴고, 그 패널의 정렬은 style.left/top 을
   쓴다 ⇒ 흐름에 있는 글자는 꿈쩍 않고(정적 배치라 left 가 안 먹는다), 도형은 «자기 래퍼 밖»으로
   날아갔다(실측 2026-09-22 포트 9634: shape L=308 → 924, 섹션 오른끝을 308px 넘어감).
   ⇒ 판정은 «선택 전체»로 한다. 흐름 단위가 둘 이상이면 그건 흐름 멀티선택이다.
     (순수 자유배치 선택은 _isFlowMultiSelUnit 이 전부 걸러내 n=0 이라 종전대로 자유배치 패널) */
function _updateMultiSelPanel(block) {
  /* ★A2(2026-10-01) — 고른 것이 «전부» 섹션에 떠 있는 블럭이면 «서로 맞춤» 패널. 흐름·자유배치 갈래보다 먼저 잡는다
     (안 그러면 오버레이 글자가 흐름 패널로 가서 정렬이 text-align 만 바꿨다). 판정·패널 = prop-multisel.js. */
  if (window.showOverlayMultiSelPanel?.(window.getSelectedOverlayUnits?.())) return;
  { const m = window.getSelectedMixedUnits?.(); if (m && window.showOverlayMultiSelPanel?.(m.units, m.anchors)) return; }   // ★현빈 261123 F(IAL S1-4ⓐ·S3-3) — 떠 있는 것 + 흐름 섞임 = 고른 것끼리 맞춤(흐름 패널의 text-align 아님)
  const _flowN = _countFlowMultiSel();
  if (_flowN <= 1 && _isInFreeLayout(block)) {
    if (_updateFreeLayoutMultiSelPanel()) return;
    _openSoleBlockPanel();   // ★T-091 — 자유배치도 「한 개 남았는데 Page」가 났다(도형 ⇧클릭)
    return;
  }
  const n = _flowN;
  /* 13249 ⑧ — 고른 것이 «같은 그리드 칸만» 둘 이상이면 정렬/분배 패널 대신 칸 패널(공통 절 다 + Mixed · 값 = 고른 칸 전부) · 판정·패널 = frame-grid.js frameGridPickCells */
  if (n > 1 && window.frameGridPickCells) { const ks = [...document.querySelectorAll('#canvas .frame-block.selected[data-grid-cell="true"]')].filter(window.isFlowMultiSelUnit); if (ks.length === n && window.frameGridPickCells(ks, block)) return; }
  if (n > 1 && propPanel) {
    // B15: 카운트-온리 → 정렬/분배 패널 (prop-multisel.js)
    if (window.showFlowMultiSelPanel) window.showFlowMultiSelPanel();
    else propPanel.innerHTML = `<div class="prop-section"><div class="prop-block-label" style="padding:2px 0 4px;"><div class="prop-block-info"><span class="prop-block-name">${n}개 선택됨</span><span class="prop-breadcrumb">블록 멀티선택</span></div></div></div>`;
    return;
  }
  /* ★T-091 — 여기가 «범위를 못 만든» 끝자리다. 선택이 한 블럭이면 그 블럭의 패널로 잇는다.
     ⛔호출부가 아니라 «여기»서 고치는 근거는 «수»가 아니라 저장소의 «선언»이다 —
       toggleBlockSelect 위 주석이 「패널 «선택»은 _updateMultiSelPanel «한 자리»에서」라고
       못박아 뒀다(이 파일, _restoreFreeLayoutFrameSelected 를 부르는 줄 바로 위).
       ⇒ 그 계약을 지키는 쪽이 정본 수리다. 수는 늙지만 선언은 안 늙는다.
     ＋참고로 이 함수를 부르는 자리는 «넷»이고(아래 setTimeout 네 줄이 전부다. 이 함수는
       window 에 안 붙어 있어 부를 수 있는 파일이 이 파일 하나뿐이다) 넷 다 여기로 내려온다.
       ⛔이 «넷»은 블럭 click 처리기의 보조키 호출부 수(다른 함수의 수다)와 «다른 수»다. */
  _openSoleBlockPanel();
}

/* Cmd+클릭: 단일 블록 토글 */
function toggleBlockSelect(block, sec) {
  /* ★0918r2 T-058 — ⌘클릭은 «블럭 단위» 선택이다. 그리드 줄 선택(활성줄)을 남겨 두면 다중선택
     상태에서 ⌫/⌘X 가 그 줄 하나로 샜다. ⇧클릭도 여기로 온다(현빈 7042 피그마식 — ⇧ = ⌘ 넣고 빼기). */
  window.grdDropLineSelection?.(canvasEl);
  /* 1013t1C4 고침 — 원형 그래프 «조각 선택» 표식도 같은 까닭으로 걷는다(⌘클릭은 clearSelectionMarks 를 안 지난다 ⇒ 다중 선택인데 조각 점선이 남았다). */
  /* 1013t1C4 고침 2 — 표식이 걷혔으면 패널의 Slice 절도 같이 걷는다. 아래 «해제 가지»(같은 블럭을 ⌘클릭해 선택이 0 이 되는 때)는 패널을 다시 안 그린다
     (_updateMultiSelPanel → _openSoleBlockPanel 이 선택 0 에서 아무것도 안 연다 — 블럭 종류와 무관한 기존 동작) ⇒ Slice 절이 남아 풀린 블럭에 썼다. 패널의 나머지는 안 건드린다. */
  const _pieMarks = canvasEl.querySelectorAll('.grb-pie-cell-selected');
  _pieMarks.forEach(el => el.classList.remove('grb-pie-cell-selected'));
  if (_pieMarks.length) window.grbPieDropSlicePanel?.();
  canvasEl.querySelectorAll('.cvb-cell-selected').forEach(el => { el.classList.remove('cvb-cell-selected'); if (!el.classList.length) el.removeAttribute('class'); });   // 79 리뷰1 ① — 카드 표식도 같은 까닭(clearSelectionMarks 와 같은 꼴)
  const layerItem = _getBlockLayerItem(block);
  if (block.classList.contains('selected')) {
    block.classList.remove('selected');
    /* ★295 미카사 31판 2·3(지디 261130) — 도형을 빼면 그 래퍼(frame-block)도 푼다. 넣을 때 _restoreFreeLayoutFrameSelected 가 래퍼(data-free-layout)에 .selected 를 붙여
       빼고 나도 래퍼가 남아 테두리·«N개 선택됨»이 그대로 · Delete 가 뺀 도형까지 지웠다(옛 ⌘ 빼기도 같음). 래퍼째 들어온 단위면 안의 도형도 같이. */
    const _sf = block.classList.contains('shape-block') ? block.parentElement : block;   // isShapeFrame 과 같은 잣대를 셀렉터로(이 몸을 떼어 돌리는 spec 이 있어 바깥 이름을 안 늘린다)
    if (_sf?.matches?.('.frame-block:not([data-text-frame]):not([data-group]):not([data-banner-preset])') && _sf.querySelector(':scope > .shape-block')) {
      _sf.classList.remove('selected'); _sf.querySelector(':scope > .shape-block').classList.remove('selected');
    }
    if (layerItem) { layerItem.classList.remove('active'); layerItem.style.background = ''; }
  } else {
    block.classList.add('selected');
    if (layerItem) layerItem.classList.add('active');
  }
  if (sec) window.syncSection?.(sec);
  _lastClickedBlock = block;
  // freeLayout 내 블록이면 부모 프레임 selected 복원 — 패널 «선택»은 _updateMultiSelPanel 한 자리에서
  // ★295 31판 — 넣을 때만(뺀 뒤 부르면 방금 푼 도형 래퍼에 .selected 를 도로 붙인다 · 도형 래퍼도 data-free-layout)
  if (block.classList.contains('selected') && _isInFreeLayout(block)) _restoreFreeLayoutFrameSelected(block);
  setTimeout(() => _updateMultiSelPanel(block), 0);
}

/* ★형제 단위 명부 — 텍스트프레임 위 «그릇»인 프레임까지 더한다. 쓰는 자: 쌓기 순서 이동 _stackUnitOf(⌘[ · ⌘]) 등.
   (옛 ⇧클릭 범위선택 rangeSelectBlocks 가 쓰던 명부 — 현빈 7042 「피그마식」으로 ⇧ = ⌘ 넣고 빼기가 되어 그 함수는 없앴다.) */
const SIBLING_MULTI_SEL = SECTION_BLOCK_TYPE_SEL + ', .frame-block';

/* 일반 클릭 시 앵커 업데이트 — 읽는 자 = 레이어 ⇧ 범위(layer-panel-items.js _rowPick · window._selAnchor) */
function setBlockAnchor(block) { _lastClickedBlock = block; window._selAnchor = block; }   // ★295 곁 8 — 캔버스·레이어 홑 고름 = 레이어 ⇧ 기준(Figma = 마지막으로 고른 것 · ⌘ 넣고 빼기는 기준 안 바꿈)
window.toggleBlockSelect  = toggleBlockSelect;
window.setBlockAnchor     = setBlockAnchor;
window._restoreFreeLayoutFrameSelected = _restoreFreeLayoutFrameSelected; // QA/디버그용

/* ═══════════════════════════════════
   MULTI-SELECT STATE
═══════════════════════════════════ */
const multiSel = {
  sections: new Set(),
  cols:     new Set(),
  lastSection: null,
  lastCol:     null,
};

function clearMultiSel() {
  multiSel.sections.forEach(s => s.classList.remove('multi-selected'));
  multiSel.cols.forEach(c => c.classList.remove('multi-selected'));
  multiSel.sections.clear();
  multiSel.cols.clear();
  multiSel.lastSection = null;
  multiSel.lastCol     = null;
}

function showMultiSelPanel() {
  if (!propPanel) return;
  // freeLayout 블록 멀티셀렉이면 전용 패널으로 위임
  if (window.hasFreeLayoutMultiSel?.()) {
    window.showFreeLayoutMultiSelPanel?.();
    return;
  }
  // 기존 section/col 멀티셀렉 패널 (기존 동작 유지)
  const n = multiSel.sections.size || multiSel.cols.size;
  propPanel.innerHTML = `<div style="padding:20px;color:#888;font-size:13px;">${n}개 선택됨</div>`;
}

function selectSectionWithModifier(sec, e) {
  /* #230(T2-15510-02) — 섹션 click 손잡이들은 stopPropagation 이라(block-factory·save-load·붙인 섹션·hitzone) document click 의 closeFpMenus 가 못 받는다
     → 섹션 고르는 공용 한 곳에서 떠 있는 패널 메뉴 닫기(캔버스 빈 곳 클릭과 같은 일 · 전파 막기는 그대로) */
  if (e?.type === 'click') closeFpMenus(e.target);
  /* ★MARK-MULTISELECT-PICKS-UNSELECTED-MIDDLE-01 캔버스 쪽(현빈 0.9.10 · 7119) — ⇧ = ⌘ = 피그마식 토글(하나씩 더하기·빼기). 옛 ⇧ «범위 선택»은 없앴다
       (블럭 7042 · 레이어 섹션 줄과 맞춤). 마키(끌어서 고르기)는 이 함수가 아니다 — 무접촉. */
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) {
    // Cmd: toggle
    if (multiSel.sections.has(sec)) {
      sec.classList.remove('selected', 'multi-selected');
      multiSel.sections.delete(sec);
    } else if (sec.classList.contains('selected') && multiSel.sections.size === 0) {
      // 이미 단일 선택된 항목을 Cmd+클릭 → 선택 해제 (토글)
      sec.classList.remove('selected', 'multi-selected');
    } else {
      // 기존 단일 선택도 multiSel에 합류
      const prev = document.querySelector('.section-block.selected:not(.multi-selected)');
      if (prev && !multiSel.sections.has(prev)) {
        prev.classList.add('multi-selected');
        multiSel.sections.add(prev);
        multiSel.lastSection = prev;
      }
      sec.classList.add('selected', 'multi-selected');
      multiSel.sections.add(sec);
    }
    multiSel.lastSection = sec;
    if (multiSel.sections.size > 1) { showMultiSelPanel(); return; }
    if (multiSel.sections.size === 1) { selectSection([...multiSel.sections][0]); clearMultiSel(); return; }
    deselectAll();
  } else {
    // 일반 클릭: 단일 선택
    clearMultiSel();
    selectSection(sec);
    multiSel.lastSection = sec;
  }
}

function selectColWithModifier(col, e) {
  if (!e || (!e.metaKey && !e.ctrlKey && !e.shiftKey)) return false;
  const row = col.closest('.row');
  if (!row) return false;
  const rowCols = [...row.querySelectorAll(':scope > .col')];

  if (e.metaKey || e.ctrlKey || e.shiftKey) {   // ★7119 — ⇧ = ⌘ 토글(옛 ⇧ 범위 갈래 지움 · 위 selectSectionWithModifier 머리말)
    if (multiSel.cols.has(col)) {
      col.classList.remove('selected', 'multi-selected');
      multiSel.cols.delete(col);
    } else {
      /* ★7119 — 칸 일반 클릭은 행만 활성으로 두고 칸에 .selected 를 안 단다 ⇒ 기준점이 없어 ⇧/⌘ 로 «A·C» 를 못 만들었다(옛 ⇧ 범위만 lastCol 을 읽었다).
           고른 칸이 없으면 같은 행의 마지막 일반 클릭 칸(lastCol)을 기준점으로 합류시킨다(피그마 «기준 + 더하기»). */
      const prevCol = row.querySelector('.col.selected:not(.multi-selected)')
        || (multiSel.cols.size === 0 && multiSel.lastCol && multiSel.lastCol !== col && multiSel.lastCol.closest('.row') === row ? multiSel.lastCol : null);
      if (prevCol && !multiSel.cols.has(prevCol)) {
        prevCol.classList.add('selected', 'multi-selected');   // 기준점(lastCol)은 아직 .selected 가 없다(7119)
        multiSel.cols.add(prevCol);
        multiSel.lastCol = prevCol;
      }
      col.classList.add('selected', 'multi-selected');
      multiSel.cols.add(col);
    }
    multiSel.lastCol = col;
    if (multiSel.cols.size > 1) { showMultiSelPanel(); return true; }
    if (multiSel.cols.size === 1) { clearMultiSel(); return false; }
    return true;
  }
  return false;
}

/* Cmd+D: 선택 블록 복제 (freeLayout = offset +20px, 섹션 = insertAfter) */
function duplicateSelected() {
  // freeLayout 프레임 내 블록 복제 (absolute 배치)
  const selBlock = document.querySelector(
    '.text-block.selected, .asset-block.selected, .gap-block.selected, ' +
    '.icon-circle-block.selected, .shape-block.selected, .divider-block.selected, .bridge-block.selected, .grid-block.selected, .infocard-block.selected, .innercard-block.selected, .modal-block.selected, .qa-block.selected, ' +
    '.graph-block.selected, .table-block.selected, ' +
    '.label-group-block.selected, .icon-text-block.selected, .icon-block.selected, ' +
    /* ★.zoom-block — 없으면 freeLayout 안의 줌 블록이 이 «정상 경로»를 못 타고
       아래 copySelected/pasteClipboard 폴백으로 떨어졌다. 결과는 우연히 같았지만
       (폴백도 같은 여섯 키를 싣는다) 절대배치 +20px 오프셋·id 재발급은 이 경로의 일이다.
       ⚠️이 목록은 MULTI_SEL(:1294)·_ALL_BLOCK_SEL(아래) 과 «세 번째 사본»이다.
         셋이 갈려 있고, 여기엔 아직 canvas·banner02·comparison·sticker·chat·step·
         laurel·joker·speech-bubble 이 빠져 있다(MULTI_SEL 에는 있다). 별건으로 남긴다. */
    '.zoom-block.selected, ' +
    /* 2026-11-16 Documents(cert) — 자유 프레임 안 절대배치 cert 의 ⌘D 가 이 정상 경로(+20px·id 재발급)를 타게(t904 결손 dup 0 · 지디 결정) */
    '.cert-block.selected, .slide-block.selected'
  );
  const selSS = window._leafSelFrames?.()[0] || document.querySelector('.frame-block.selected:not([data-text-frame])');
  const selSection = document.querySelector('.section-block.selected');
  /* SLIDE-CELL-AS-FRAME-01 적대 리뷰 [중간4] — 칸만 고른 ⌘D 가 아래 폴백(copySelected+paste)으로 슬라이드 «통째»를 그 칸 «안»에 중첩 복제했다 ⇒ 칸만 골랐으면 무시(알림) · 칸 «안» 블럭을 고른 ⌘D 는 위 블럭 갈래 그대로 */
  if (selSS && selSS.dataset.gridCell === 'true' && !selBlock) { window.showToast?.('칸은 복제할 수 없어요 — 칸 안 블럭을 고르세요'); return; }   // 그리드 칸(P2a H7 · 슬라이드 칸 아래 줄과 같은 결)
  if (selSS && selSS.dataset.sldCell === '1' && !selBlock) { window.showToast?.('칸은 복제할 수 없어요 — 패널 «프레임 추가하기»를 쓰세요'); return; }

  // freeLayout 내 절대 배치 블록: text-frame 또는 shape-frame 래퍼 복제
  if (selBlock) {
    // ★도형은 «래퍼째» 복제 단위다(0918 A안). shape-block 자체는 래퍼 안에서 absolute 라
    //   예전엔 absWrapper=shape-block, parentFrame=도형 래퍼 → 같은 래퍼 안에 도형 2개(«렉탱글 안 렉탱글»).
    //   ⚠️parentFrame 은 반드시 parentElement 부터 찾는다 — 래퍼 자신도 data-free-layout 이라 자기에 매칭된다.
    const unitOf = (selBlock) => {
      const _shpWrap = shapeFrameOf(selBlock);
      return _shpWrap ||
             selBlock.closest('.frame-block[data-text-frame]') ||
             (selBlock.style.position === 'absolute' ? selBlock : null);
    };
    const frameOf = (absWrapper) => resolveInsertFrame(absWrapper?.parentElement?.closest('.frame-block[data-free-layout]') || null);
    /* ★고른 것 전부 복제(지디 6524 ⌘A→⌘D — 첫 하나만 복제했다). 흐름 블록이 섞이면 아래 copySelected 길(전부 담는다).
       단위가 다른 단위 안이면 바깥만 — 안쪽까지 복제하면 사본이 겹친다. */
    const _units = [...new Set([selBlock, ...document.querySelectorAll(MULTI_SEL)].map(unitOf))];
    const units = _units.filter(u => !_units.some(o => o && o !== u && o.contains(u)));
    // 여럿일 땐 자유 프레임 «바로 밑»만 — 안쪽 스택 프레임의 글자를 바깥 자유 프레임으로 꺼내면 안 된다
    if (units.every(u => u && frameOf(u) && (units.length === 1 || u.parentElement === frameOf(u)))) {
      window.pushHistory('복제');
      const clones = units.map((absWrapper) => {
        const parentFrame = frameOf(absWrapper);
        const clone = absWrapper.cloneNode(true);
        /* ★191 — id 재발급·다시 묶기·다시 그리기는 아래 appendChild 뒤 _bindPastedEl(clone) 한 문이 한다(손 절반 걷음 · genId·actorId 는 그 문 안 — 215). */
        // 오프셋 +20px
        const origLeft = parseInt(absWrapper.style.left || '0');
        const origTop  = parseInt(absWrapper.style.top  || '0');
        clone.style.left = (origLeft + 20) + 'px';
        clone.style.top  = (origTop  + 20) + 'px';
        clone.dataset.offsetX = String(origLeft + 20);
        clone.dataset.offsetY = String(origTop  + 20);
        parentFrame.appendChild(clone);
        /* ★191(CLONE-RERENDER-01 · bind-list:DUP_ABS 걷음) — 공용 붙여넣기 문을 지난다: id 재발급(genId) · migrateGridIdentity · 프레임·블록 bindBlock ·
           rerenderTree(다시 그리기 · chat 포함) · bindStickerSelect · bindGradientSelect · syncAutoGridWidth.
           ⚰️옛 꼴은 그 절반(id + _ALL_BLOCK_SEL bindBlock 손 명부 + chat 특례 + 자기 bindBlock + 프레임)만 베껴 다시 그리기·스티커·그라데가 빠졌다. */
        _bindPastedEl(clone);
        clone._dragBound = false;
        return clone;
      });
      // 기존 선택 해제 후 복제본 선택
      deselectAll();
      clones.forEach(clone => {
        (clone.querySelector('.text-block, .shape-block, .asset-block') || clone).classList.add('selected');
        clone.closest('.section-block')?.classList.add('selected');
      });
      window.buildLayerPanel?.();
      _panelFollowsPasted(clones);   // ★t4-12 — 복제본 패널(deselectAll 이 띄운 페이지 패널 대신)
      window.pushHistory('복제 완료');
      return;
    }
  }

  // freeLayout 프레임 자체 복제 (frame-block.selected)
  if (selSS && !selSS.dataset.freeLayout) {
    _copyForDuplicate = true;
    copySelected();
    pasteClipboard();
    return;
  }

  // 섹션 복제
  if (selSection) {
    _copyForDuplicate = true;
    copySelected();
    pasteClipboard();
    return;
  }

  // 일반 flow 블록 복제
  _copyForDuplicate = true;
    copySelected();
  pasteClipboard();
}

/* ★t13D-03(0.9.13 · ⌥끌기 복제) — 고른 단위를 «그 자리 그대로» 복제하고 사본을 고른다. 끌기는 사본 몫(alt-click-layer-select.js 가 사본에 mousedown 을 넘긴다).
   ⌘D(duplicateSelected)와 다른 점: 자리 오프셋 0 · 클립보드 안 씀(⌘D 의 흐름·오버레이 갈래는 copy/paste 를 타 OS 클립보드를 덮는다 — 끌기 복제가 그러면 안 된다).
   단위 = 도형 래퍼 · 텍스트 프레임 · 행이 통째로 골라졌으면 그 행 · 그 밖 블럭 자신(absolute 포함). 단위 안 단위는 바깥만.
   사본은 원본 «바로 뒤»(같은 부모 · id 재발급 = 공용 붙여넣기 문 _bindPastedEl) — absolute 는 같은 left/top 이라 원본 위에 겹치고, 흐름은 바로 아래.
   select: 'copy' = 사본을 고름(끌 쪽이 사본) · 'from' = 고름 그대로(흐름 블럭 — 네이티브 끌기라 끌려가는 쪽이 원본, 사본은 제자리에 남는다).
   @returns {{ from: Element, to: Element }[]} 원본 단위 → 사본(없으면 []) */
function duplicateInPlace({ select = 'copy' } = {}) {
  const unitOf = (b) => {
    const tf = shapeFrameOf(b) || b.closest('.frame-block[data-text-frame]');
    if (tf) return tf;
    const row = b.closest('.row');
    return (row && _isRowFullySelected(row, ALL_TYPES_SEL)) ? row : b;
  };
  const all = [...new Set([...document.querySelectorAll('#canvas ' + MULTI_SEL.split(', ').join(', #canvas '))].map(unitOf))];
  const units = all.filter(u => !all.some(o => o !== u && o.contains(u)));
  if (!units.length) return [];
  window.pushHistory?.('복제');
  const pairs = units.map((u) => { const c = u.cloneNode(true); u.after(c); _bindPastedEl(c); c._dragBound = false; return { from: u, to: c }; });
  if (select === 'from') {   // 사본은 cloneNode 로 원본의 .selected 까지 받아 왔다 — 걷는다(고름은 원본에만)
    pairs.forEach(({ to }) => [to, ...to.querySelectorAll('.selected, .multi-selected')].forEach(n => n.classList.remove('selected', 'multi-selected')));
    window.buildLayerPanel?.(); window.pushHistory?.('복제 완료'); return pairs;
  }
  deselectAll();
  pairs.forEach(({ to }) => {
    const leaf = to.matches?.(ALL_TYPES_SEL) ? to : (to.querySelector(ALL_TYPES_SEL) || to);
    leaf.classList.add('selected');
    to.closest('.section-block')?.classList.add('selected');
  });
  window.buildLayerPanel?.();
  _panelFollowsPasted(pairs.map(x => x.to));
  window.pushHistory?.('복제 완료');
  return pairs;
}
window.duplicateInPlace = duplicateInPlace;
/* ★0.9.13 77 Offset Path — 한 단위를 «원본 바로 앞»(= 겹친 떠 있는 것끼리 한 층 아래)에 새 id 로 복제 · 고름·이력 0(부르는 쪽이 push-after) · 몸 = duplicateInPlace 와 같은 붙여넣기 문 */
function duplicateUnitBefore(u) {
  if (!u?.parentElement) return null;
  const c = u.cloneNode(true); u.before(c); _bindPastedEl(c); c._dragBound = false;
  [c, ...c.querySelectorAll('.selected, .multi-selected')].forEach(n => n.classList.remove('selected', 'multi-selected'));
  return c;
}
window.duplicateUnitBefore = duplicateUnitBefore;

/* 다중선택 «판정» 셀렉터 — copySelected 와 pasteClipboard 가 «같은 집합»을 봐야 한다.
 * 붙여넣기 기준점을 copy 와 다른 목록으로 고르면 순서가 어긋난다.
 *
 * ★2026-09-21 (이벨류에이터 지적 low③) — 여기도 «손으로 적은 목록»이고 SSOT 대비
 *   .mockup-block · .vector-block · .gradient-block 세 종이 빠져 있었다. ⌘A 가 그 셋을
 *   고르게 된 뒤로 「전체선택→⌘C→⌘V」에서 «조용히 빠지는» 타입이 되었다
 *   (실측: 텍스트2+도형1+그라데이션1 ⌘A→⌘C→⌘V ⇒ text 2→4 shape 1→2 gradient 1→1, 경고 없음).
 *   ⇒ 세 종을 더한다. 어긋남은 tests/unit/select-all-list-drift.test.mjs T9 가 이제 기계로 잰다.
 *   ⚠️.frame-block 은 여기 없다 — 복사 단위가 «프레임 안의 블록»이라 그대로 둔다. */
const MULTI_SEL = '.text-block.selected, .asset-block.selected, .gap-block.selected, ' +
  '.icon-circle-block.selected, .table-block.selected, .label-group-block.selected, ' +
  '.graph-block.selected, .divider-block.selected, .bridge-block.selected, .grid-block.selected, .infocard-block.selected, .innercard-block.selected, .modal-block.selected, .qa-block.selected, ' +
  '.icon-text-block.selected, .icon-block.selected, .shape-block.selected, .canvas-block.selected, .banner02-block.selected, .comparison-block.selected, ' +
  '.sticker-block.selected, .chat-block.selected, .step-block.selected, ' +
  '.coupon-block.selected, .cert-block.selected, .slide-block.selected, .quote-block.selected, .radial-block.selected, .laurel-block.selected, .zoom-block.selected, .joker-block.selected, .speech-bubble-block.selected, ' +
  '.mockup-block.selected, .vector-block.selected, .gradient-block.selected';

/* 같은 타입 목록이되 «.selected 여부 무관» — 한 행 안의 블록이 «전부» 선택됐는지 판정할 때 쓴다. */
const ALL_TYPES_SEL = MULTI_SEL.replace(/\.selected\b/g, '');

// 한 행(.row) 안의 «복사 대상이 될 수 있는 블록»이 전부 .selected 인지 판정.
// (copySelected 멀티셀렉트 전용 — 부분선택 시 미선택 형제까지 행째로 딸려오는 것을 막는 기준)
function _isRowFullySelected(row, allTypesSel) {
  const occupants = [...row.querySelectorAll(allTypesSel)];
  if (!occupants.length) return true; // 판정 불가(구조상 못 찾음) — 기존처럼 행 단위 취급
  return occupants.every(b => b.classList.contains('selected'));
}

/* ★OS 클립보드 = «가장 최근 복사»의 정답 (현빈 2026-10-01 「카톡·캡처·인터넷 이미지 복사 뒤 붙여넣기가 안 된다 — 피그마처럼」)
   예전엔 ⌘V 가 «고디터 안 복사 시각» vs «스크래치 이미지 복사 시각»만 견줬다. 바깥 앱 복사는 시각을 안 남겨서,
   그날 고디터에서 ⌘C 를 한 번이라도 했으면 바깥 이미지는 조용히 버려지고 «예전 블럭»이 붙었다(하네스 재현).
   ⇒ 피그마처럼 고디터 안 ⌘C 도 OS 클립보드에 «글자»를 쓰고 그 글자를 기억한다. ⌘V 때 OS 클립보드 글자가
     «내가 쓴 그대로»면 고디터 안 복사가 최신, 다르면(바깥에서 뭔가 복사했다) 바깥이 최신이다.
   ⚠️렌더러의 navigator.clipboard 는 main.js 권한 처리기가 거절한다 — 기존 다리(electronAPI.clipboardWriteText)를 쓴다.
     쓰기에 실패하면 _internalClipboardOnOS=false 로 두고 «옛 규칙(시각 비교)»으로 떨어진다(더 나빠지지 않는다). */
function _internalClipboardTextOf() {
  const all = [...document.querySelectorAll('#canvas .selected')];
  /* ★305 APP-COPY-SYSCLIP-WHOLE-SECTION-TEXT-01(미카사 30판 · 지디 261130) — 블럭을 고르면 그 섹션·부모 프레임도 .selected 가 붙는다(syncSection · restoreFrameSelectionFor)
     ⇒ 옛 «맨 바깥»만 읽어 블럭 하나 ⌘C 에 섹션 글 전부가 OS 평문으로 갔다. 고른 것의 글만 = 블럭이 있으면 섹션은 빼고 «가장 깊은» 것들(Figma 꼴) · 섹션만 골랐으면 옛 그대로 섹션. */
  const blocks = all.filter(el => !el.classList.contains('section-block'));
  const sel = blocks.length ? blocks : all;
  const tops = sel.filter(el => !sel.some(o => o !== el && el.contains(o)));
  /* ★E148(2026-10-06) — 편집 UI 글자가 OS 클립보드로 새던 것(실측 기록: 섹션이 골라진 채 ⌘C → 「✕ 드래그: 위치 · 모서리: 크기 · Esc: 완료」).
     사본에서 UI 를 걷고 읽는다 — 목록은 저장이 쓰는 그것(save-load.js NON_CONTENT_UI_SELECTOR) + 섹션 껍데기(라벨·툴바·히트존·A/B 배지).
     ★194 R1 = 195(2026-10-29 지디 18:3x) — 옛 글은 «export-css-collect.js:37 과 같은 셋»이라 적고 셋만 베꼈다. 그 판의 그 줄은 ★넷
       (A/B 배지 포함 · 0180c542 2026-09-21 부터)이었다 ⇒ ⌘C 글자에 «A» 한 줄이 섞였다(앱 실측 3/3).
       배지는 섹션에 «바로» 붙어(section-variation.js _addVariationBadge) 히트존째 걷기로 안 걷힌다 ⇒ 여기 한 칸.
       ⛔NON_CONTENT_UI_SELECTOR 에 넣지 마라 — 저장이 배지를 안 지운다(editor-ui-roster 계약 · 넣으면 데이터 손실).
       ⛔«다른 파일과 같은 셋» 이라 적지 마라 — 그 말이 이 사고를 냈다. 재는 자 = tests/dom/small-fixes-e148-e38-e28 E148-C3.
     사본은 #canvas «밖» 화면 밖 그릇에 잠깐 붙여 읽는다(innerText 의 줄바꿈은 배치가 있어야 산다 · ⛔visibility:hidden 이면 innerText 가 비므로 투명도로 숨김 ·
     #canvas 밖이라 자동저장 관찰자 무관). */
  const _strip = [window.NON_CONTENT_UI_SELECTOR, '.section-label', '.section-toolbar', '.section-hitzone', '.variation-badge'].filter(Boolean).join(', ');
  const _box = document.createElement('div');
  _box.style.cssText = 'position:fixed;left:-100000px;top:0;width:1200px;opacity:0;pointer-events:none;';
  document.body.appendChild(_box);
  let txt;
  try {
    txt = tops.map(el => { const c = el.cloneNode(true); c.querySelectorAll(_strip).forEach(n => n.remove()); _box.appendChild(c); const t = (c.innerText || '').trim(); c.remove(); return t; })
      .filter(Boolean).join('\n\n').slice(0, 5000);
  } finally { _box.remove(); }
  return txt || `고디터 블럭 ${Math.max(1, tops.length)}개`;
}
function _writeInternalClipboardToOS(textOverride) {
  const text = textOverride || _internalClipboardTextOf();
  window._internalClipboardText = text;
  window._internalClipboardOnOS = false;
  Promise.resolve(window.electronAPI?.clipboardWriteText?.(text))
    .then(res => { window._internalClipboardOnOS = !!res?.ok && window._internalClipboardText === text; })
    .catch(() => { window._internalClipboardOnOS = false; });
}
/** ⌘V 의 paste 이벤트에서 «고디터 안 복사»가 이겨야 하나. (scratch-pad 의 paste 처리기가 부른다) */
function clipboardPrefersInternal(e) {
  const internalT = window._internalClipboardTime || 0;
  if (!internalT) return false;
  if (window._internalClipboardOnOS) {
    const cur = e?.clipboardData?.getData?.('text/plain');
    return cur === window._internalClipboardText;      // 내가 쓴 그대로 = 그 뒤에 바깥 복사가 없었다
  }
  return internalT > (window._scratchClipboardTime || 0); // OS 에 못 썼으면 옛 규칙
}
window.clipboardPrefersInternal = clipboardPrefersInternal;

/** 블럭 «밖» 고디터 복사(그리드 줄 ⌘C 등)도 «내 복사가 최신»임을 선언한다 — G10(2026-10-03).
 *  ⌘C 가 이걸 안 하면 OS 클립보드엔 «그 전에 바깥에서 복사한 이미지»가 그대로 남아, ⌘V 한 번에
 *  줄(keydown)과 스크래치 이미지(paste 이벤트)가 «동시에» 붙는다. copySelected 와 «같은 두 줄»이다. */
function claimInternalClipboard(text) {
  window._internalClipboardTime = Date.now();
  _writeInternalClipboardToOS(text);
}
window.claimInternalClipboard = claimInternalClipboard;

/* 고른 프레임 중 고른 프레임을 품지 않은 것(문서 순서). 바깥을 집으면 안쪽을 골랐는데 바깥 나무가 지워지고 복사된다. */
function _leafSelFrames() {
  const frs = [...document.querySelectorAll('#canvas .frame-block.selected:not([data-text-frame])')];
  return frs.filter(f => !frs.some(o => o !== f && f.contains(o)));
}

/* ★294 t9-03(미카사 J294G) — 프레임 여럿을 고르면 복사·삭제 단위가 «첫 프레임 하나»였다(document.querySelector). 자유 프레임 안 자식을 ⇧로 더 고르면 부모도 .selected 라
   «부모»가 첫째가 되어, 고른 자식 대신 부모 통째가 자기 안에 복사되거나(앱 실측 3/3: 4→8) 부모째 지워졌다. 맨 위 프레임 둘은 첫째만 복사됐다.
   ⇒ 프레임이 둘 이상 골라졌으면(자손을 품은 조상은 맥락이라 뺀다) 그 묶음을 돌려준다 · 아니면 null(여태 길).
   ★부모가 달라도 묶음이다(현빈 0.9.10 FRAME-GROUP-PASTE-TARGET-RULE-01 「선택된 곳에 붙여넣기」 · 1109t1C1 들어간 프레임 → 그 안 끝 · 밖에서 고른 프레임 → 다음 자리 · 섹션만 고름 → 섹션 끝 — 자리 규칙은 _pasteTarget·_pastePickedFrames). ★2026-11-10 현빈 «진입 기반 일관»으로 FRAME-GROUP-PASTE-TARGET-RULE-01 의 이 칸 갱신(옛: 다른 자유 프레임 밖에서 클릭 = 안 → 새: 다음 자리 · «안»은 들어간 뒤 · 1109t1C1 ⑴ 제거). ⛔오버레이는 null. 시험: tests/dom/multi-frame-copy-294.dom.spec.js */
function _pickedFrames() {
  const picked = _leafSelFrames().filter(f => !window.isFrameGridCell?.(f));   // 레드팀 F9 — 칸 판정 = 술어(호스트 직속만) · 다른 칸에 박힌 «칸 표식 프레임»은 보통 프레임   // 그리드 칸은 자리다 — 묶음 ⌫·⌘X·⌘C 의 «프레임 묶음»에 안 든다(P2 ① U1 · 실측: 칸 둘 ⌫ 가 여기서 칸째 지웠다)
  if (picked.length < 2 || picked.some(f => f.dataset.overlayBlock === 'true')) return null;
  return picked;
}

/* 자유 프레임 안 프레임 «하나»도 묶음과 같은 자리 규칙을 탄다(안 골랐으면 원래 부모 안 원본 옆 +20 · FRAME-GROUP-PASTE-TARGET-RULE-01 · 1109t1C1 _pasteTarget).
   묶음(≥2)만 그 길이라 ⌘X 뒤 ⌘V 가 섹션 끝 흐름으로 갔다. 복사만의 일이다 — 삭제는 단건 길 그대로라 _pickedFrames 에 안 넣는다. */
function _pickedFreeChildFrame() {
  const picked = _leafSelFrames();
  if (picked.length !== 1) return null;
  const f = picked[0];
  return f.dataset.overlayBlock !== 'true' && f.style.position === 'absolute' && f.parentElement?.matches?.('.frame-block[data-free-layout]') ? picked : null;
}

/* ⌘A 범위 — 지금 «안»에 있는 프레임, 없으면 null. 고른 것 모두를 품는 가장 안쪽 진짜 프레임(글자·도형 래퍼·그룹·배너 외곽은 프레임이 아니다).
   프레임을 한 번 클릭만 한 것은 «안»이 아니다(안 들어감). 그 프레임 안의 프레임이 골라졌으면 바깥 프레임 «안»이다. */
function _selectAllFrame() {
  const leaves = [...canvasEl.querySelectorAll(SECTION_BLOCK_TYPE_SEL_SELECTED)];
  if (!leaves.length && window._enteredFrame?.isConnected) return window._enteredFrame;
  const picked = leaves.length ? leaves : _leafSelFrames();
  if (!picked.length) return null;
  let f = window._innermostEntryFrame(picked[0].parentElement);
  while (f && !picked.every(el => f.contains(el))) f = window._innermostEntryFrame(f.parentElement);
  return f;
}

/* 선택을 비우고 그 프레임 «안»에 선다. 자유 프레임은 .selected 가 빠지면 자식이 클릭을 못 받는다. */
function _focusFrame(frame) {
  const sec = frame.closest('.section-block');
  deselectAll();
  sec?.classList.add('selected');
  window.syncLayerActive?.(sec);
  _restoreFreeLayoutFrameSelected(frame);
  window._activeFrame = frame;
  window._enteredFrame = frame;
  frame.classList.add('frame-entered');   // deselectAll 이 위에서 옛 표식을 걷었다
}

/* ⌫·⌘X 묶음 삭제 — 지웠으면 true. 묶음을 지워 비는 그룹은 일반 갈래처럼 걷는다. */
function _deletePickedFrames() {
  if (canvasEl.querySelector(SECTION_BLOCK_TYPE_SEL_SELECTED)) return false;
  const picked = _pickedFrames();
  if (!picked) return false;
  if (picked.some(f => window.isSectionProtected?.(f.closest('.section-block')))) {   // A13 과 같은 막음
    window.showToast?.('🔒 보호된 섹션의 블록은 삭제할 수 없습니다 — 🔒 버튼으로 보호 해제 후 삭제하세요');
    deselectAll();
    return true;
  }
  window.ensureHistoryCheckpoint?.('삭제 전');
  const pars = new Set(picked.map(f => f.parentElement));
  picked.forEach(f => f.remove());
  pars.forEach(par => { if ((par.dataset?.group === 'true' || par.classList.contains('row')) && !par.children.length) par.remove(); });
  window._activeFrame = null;
  deselectAll();
  window.buildLayerPanel();
  pushHistory('서브섹션 삭제');
  return true;
}
window._leafSelFrames = _leafSelFrames;
window._deletePickedFrames = _deletePickedFrames;

/* 그리드 칸 선 층(frame-grid.js · P2 D4)은 파생이라 복사에 안 싣는다 — 붙인 뒤 모델(data-grid-lines)에서 다시 그린다 */
const _htmlSansGridLines = (f) => (window.frameGridHtmlSansLines ? window.frameGridHtmlSansLines(f) : f.outerHTML);
function _frameItem(f) {
  const r = f.getBoundingClientRect(), k = (r.width / (f.offsetWidth || 1)) || 1;   // 묶음 상대 배치는 부모가 달라도 재야 해서 화면 값 ÷ 배율
  return { html: _htmlSansGridLines(f), srcId: f.id, parentId: f.parentElement.id || null, secId: f.closest('.section-block')?.id || null,
    absAt: f.style.position === 'absolute' ? [parseInt(f.style.left) || 0, parseInt(f.style.top) || 0] : null, at: [r.left / k, r.top / k] };
}

let _copyForDuplicate = false;   // ⌘D 는 자유 프레임 하나의 자리 규칙 밖이다(t902-copy4 C3 · 시트 287) — 복사가 읽고, 뒤따르는 붙여넣기가 끈다(1109t1C1 — ⌘D 는 선택 자리 규칙도 밖)
function copySelected() {
  const duplicate = _copyForDuplicate;
  // 내부 클립보드(섹션/블록) 복사 timestamp — OS 클립보드에 못 썼을 때의 옛 규칙(시각 비교)용
  window._internalClipboardTime = Date.now();
  _writeInternalClipboardToOS();

  const allSel = [...document.querySelectorAll(MULTI_SEL)];

  /* ★C④(2026-10-09) — 섹션을 «여러 개» 골라 ⌘C 하면 옛 판은 아래 단건 갈래의
   *   `document.querySelector('.section-block.selected')` 로 «첫 하나»만 담아, 3·5·7 을
   *   골라도 언제나 +1 이 붙었다(실측 기준 sha 1fe77e38: 3→+1 · 5→+1 · 7→+1).
   *   위 MULTI_SEL 은 «블럭» 목록이라 섹션은 애초에 allSel 에 안 들어온다(그래서 길이 0 →
   *   단건 갈래로 떨어졌다) — 섹션은 복사 «단위»가 달라 그 목록에 넣는 게 답이 아니다.
   *   ⇒ 섹션 전용 갈래를 둔다. 「섹션만 골랐나」 판정은 ⌘M 과 ★같은 헬퍼(_sectionOnlySelection)
   *     를 쓴다 — 블럭을 고르면 부모 섹션도 .selected 라, 그걸로 가르면 블럭 복사를 가로챈다.
   *   ★담는 법은 단건 섹션 복사와 같은 serializeSectionClone (T-031 영상 원본 누수 방지와 같은 경로).
   *   ★중첩 방어 — 고른 섹션이 다른 고른 섹션 «안»이면 바깥만 담는다(사본 중복 방지). */
  if (_sectionOnlySelection()) {
    const secAll = [...document.querySelectorAll('#canvas .section-block.selected')];
    const secTops = secAll.filter(s => !secAll.some(o => o !== s && o.contains(s)));
    if (secTops.length > 1) {
      clipboard = { type: 'multi-section', items: secTops.map(s => ({ html: window.serializeSectionClone(s) })) };
      return;
    }
  }

  if (allSel.length === 0) {
    const _picked = _pickedFrames() || (duplicate ? null : _pickedFreeChildFrame());   // ⌘D 는 제 규칙 그대로(t902-copy4 C3 · 시트 287)
    if (_picked) {
      clipboard = { type: 'multi-block', frames: true, hasFrame: true, items: _picked.map(_frameItem) };   // #414 — 프레임 묶음 = +20
      return;
    }
  }

  /* ★1109t1C1 — 자유 프레임 안 글자 여럿은 «래퍼째·좌표째» 묶음(frames) 꼴로 담는다. 아래 멀티 갈래는 맨 글자만 담아 사본이 래퍼·absolute 를 잃고 흐름으로 떨어졌다. */
  /* #414(지디 261220) — 자유 프레임 안 프레임 + 블럭 섞어 고름도 한 묶음(좌표째) · 고른 프레임(블럭 고름엔 안 잡힘)을 같이 담는다.
     붙이기 자리 = 묶음에 프레임 하나라도 있으면 통째 +20(서로 자리 그대로) · 프레임 0 = 원 자리 +0(_pastePickedFrames hasFrame) */
  const _selFr = allSel.length ? _leafSelFrames().filter(f => !window.isFrameGridCell?.(f) && f.dataset.overlayBlock !== 'true' && !f.dataset.textFrame && !allSel.some(b => f.contains(b))) : [];   // 고른 블럭을 품은 프레임(들어간 프레임·글자 부모)은 맥락이지 묶음 아님
  const _units = [...new Set([..._selFr, ...allSel.map(b => b.closest('.frame-block[data-text-frame]') || b)])].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  if (_units.length > 1 && _units.every(u => u.style.position === 'absolute' && u.parentElement?.matches?.('.frame-block[data-free-layout]'))) {
    clipboard = { type: 'multi-block', frames: true, hasFrame: _selFr.length > 0, items: _units.map(_frameItem) };
    return;
  }

  if (allSel.length > 1) {
    // 멀티셀렉트: DOM 순서대로 고유 항목 수집.
    // ★한 행의 occupant(블록/shape-frame)가 «전부» 선택된 경우에만 행(.row) 전체를 한 덩어리로
    //   담는다(중복 페이스트 방지 + 레이아웃 비율 보존). «일부»만 선택됐으면 미선택 형제가
    //   덩달아 복사되는 것을 막기 위해 선택된 블록만 개별로 담는다(레이아웃 폭은 유실될 수 있음
    //   — 행 전체가 아니라 «일부만 골랐다»는 사용자 의도를 우선한다).
    const seen = new Set();
    const items = [];
    allSel.forEach(block => {
      let ref;
      if (block.classList.contains('shape-block')) {
        const ss = block.closest('.frame-block');
        const rowEl = ss?.closest('.row') || ss || block;
        ref = (rowEl !== ss && _isRowFullySelected(rowEl, ALL_TYPES_SEL))
          ? rowEl
          : (ss || block);
      } else if (block.classList.contains('gap-block')) {
        ref = block;
      } else {
        const rowEl = block.closest('.row');
        ref = (rowEl && _isRowFullySelected(rowEl, ALL_TYPES_SEL)) ? rowEl : block;
      }
      if (!seen.has(ref)) {
        seen.add(ref);
        const banner = ref.closest?.('.frame-block[data-banner-preset]');
        items.push({ html: _htmlSansGridLines(ref), sourceBannerId: banner?.id || null });
      }
    });
    clipboard = { type: 'multi-block', items };
    return;
  }

  // 단건 copy
  const selBlock   = allSel[0] || null;
  const selShape   = selBlock?.classList.contains('shape-block') ? selBlock : null;
  const selNormal  = selShape ? null : selBlock;
  const selSS      = _leafSelFrames()[0] || document.querySelector('.frame-block.selected');
  const selRow     = document.querySelector('.row.row-active');
  const selSection = document.querySelector('.section-block.selected');

  if (selShape) {
    const ss = selShape.closest('.frame-block');
    const rowEl = ss?.closest('.row') || ss || selShape;
    const banner = rowEl.closest?.('.frame-block[data-banner-preset]');
    clipboard = { type: 'block', html: _htmlSansGridLines(rowEl), sourceBannerId: banner?.id || null };
  } else if (selNormal) {
    // free-layout 프레임 내 블록: absolute 래퍼(text-frame) 또는 자신(absolute)을 복사해
    // 좌표·절대배치를 보존(안 그러면 붙여넣기 시 일반 플로우로 들어가 스택됨).
    const _flWrapper = selNormal.closest('.frame-block[data-text-frame]')
      || (selNormal.style.position === 'absolute' ? selNormal : null);
    const _flFrame = _flWrapper?.closest('.frame-block[data-free-layout]');
    if (_flWrapper && _flFrame) {
      clipboard = { type: 'block', html: _flWrapper.outerHTML, freeLayout: true, sourceFrameId: _flFrame.id };
      return;
    }
    const isGapSel = selNormal.classList.contains('gap-block');
    // 스티커/플로팅 블럭은 row 밖에 absolute로 있으므로 자체 outerHTML만 복사 (closest('.row')로 잘못 wrapping 안 함)
    const isFloating = selNormal.classList.contains('sticker-block')
      || selNormal.classList.contains('chat-block')
      || selNormal.classList.contains('laurel-block')
      || selNormal.classList.contains('joker-block');
    /* ★오버레이(플로팅) — 위치를 쥔 요소를 section-block에 직접 붙이는 방식이라 위
     * _flWrapper/_flFrame 판정(data-free-layout 필요)에 안 걸린다. 여기서 안 잡으면 아래
     * 일반 경로로 떨어져 절대배치·아웃라인이 통째로 소실된다(2026-09-15 적대적 QA
     * qa-adversarial-overlay 발견).
     * ★2026-09-20 — 「.frame-block[data-text-frame] 이면서 overlayBlock」이라는 «타입 한정»
     *   판정을 data-overlay-block 단독으로 넓혔다. 도형 래퍼·에셋도 같은 속성으로 뜬다 —
     *   안 넓히면 그 둘만 옛 버그(절대배치 소실)를 그대로 다시 겪는다(0920b-overlay-extend). */
    const _overlayWrapper = selNormal.closest('[data-overlay-block="true"]');
    const isOverlayFloating = !!_overlayWrapper;
    /* ★단일 선택도 «부분 선택»일 수 있다 — 한 행에 블록이 여럿인데 하나만 고른 경우다.
     * 이전엔 개수와 무관하게 행 전체를 담아, 고르지 않은 형제까지 복사됐다(실기 재현 2→4).
     * 「행이 통째로 선택됐을 때만 행을 담는다」는 판정은 멀티 분기와 «같은 헬퍼»를 쓴다 —
     * 두 분기가 다른 기준을 쓰면 개수에 따라 동작이 갈린다(그게 이 버그였다). */
    const _row1 = selNormal.closest('.row');
    /* ★E128(2026-10-05) — 흐름 «글자 프레임» 직속 글자 블럭은 «프레임째» 담는다(위 오버레이 갈래와 같은 꼴).
     *   글자 프레임은 .row 가 아니라 _row1 이 잡지 못해 «블럭만» 담겼다 → 사본이 맨 text-block 이 돼
     *   프레임이 쥐던 폭(dataset.width)·회전(dataset.rotation)·바깥 패딩(dataset.paddingX)을 잃었다(실측 400→716 · 15°→없음 · 24→없음).
     *   붙여넣기(_bindPastedEl)는 프레임 바인딩·안쪽 id 재발급을 이미 한다 — 여기선 «무엇을 담나»만 바꾼다.
     *   자유 프레임 안 글자는 위 _flWrapper 갈래가 이미 래퍼째 담는다(무접촉). ⌘D(흐름) = copySelected + pasteClipboard 라 같이 고쳐진다. */
    const _flowTf = (!isOverlayFloating && !isGapSel && !isFloating && selNormal.classList.contains('text-block')
      && selNormal.parentElement?.matches?.('.frame-block[data-text-frame="true"]')) ? selNormal.parentElement : null;
    const target = isOverlayFloating ? _overlayWrapper
      : (isGapSel || isFloating) ? selNormal
      : _flowTf ? _flowTf
      : ((_row1 && _isRowFullySelected(_row1, ALL_TYPES_SEL)) ? _row1 : selNormal);
    const banner = target.closest?.('.frame-block[data-banner-preset]');
    clipboard = { type: 'block', html: _htmlSansGridLines(target), sourceBannerId: banner?.id || null };
  } else if (selSS && (selSS.dataset.sldCell === '1' || selSS.dataset.gridCell === 'true')) {   // + 그리드 칸(P2a H7 — 칸을 담으면 .row 째 = 그리드 통째)
    /* SLIDE-CELL-AS-FRAME-01 적대 리뷰 [높음1] — 칸을 고른 ⌘C/⌘X/⌘D 가 아래 갈래로 «슬라이드 줄 통째»를 담았다 ⇒ 칸은 복사 단위가 아니다(트랙 밖에 칸을 붙일 자리가 없다) · 클립보드 무변 */
    window.showToast?.('칸은 복사할 수 없어요 — 칸 안 블럭을 고르세요');
    return;
  } else if (selSS) {
    // 서브섹션은 row > col > frame-block 구조이므로 row 단위로 복사
    const rowEl = selSS.closest('.row') || selSS;
    clipboard = { type: 'block', html: _htmlSansGridLines(rowEl), srcId: selSS.id };   // 1109t1C1 — 제 프레임을 고른 채 ⌘V 는 «안»이 아니라 다음 자리(_pasteTarget)
  } else if (selRow) {
    clipboard = { type: 'block', html: _htmlSansGridLines(selRow) };
  } else if (selSection) {
    /* ★T-031 — 원본 outerHTML 을 그대로 복사하면 video-pending(트림 확정 전 영상)의
     *   원본 data URL 이 세척 없이 클립보드 객체에 «한 벌 더» 남는다(T-012 는 저장·undo
     *   스냅샷 경로만 세척했지 이 경로는 걸러지지 않았다 — 반대방향 누수, 2026-09-15 지적).
     *   serializeSectionClone 은 라이브를 안 건드리고 클론만 세척해 문자열을 낸다(section-
     *   serialize.js 단일 진실원과 같은 경로) — 붙여넣기 결과는 "빈 업로드대기"가 되지만
     *   그건 이미 저장·새 탭 로드가 똑같이 보이는 T-031 의도된 모습이다.
     *   ⛔블록/행/멀티선택 복사(위 target.outerHTML 등)는 같은 계열이지만 이번 지시 범위 밖 —
     *     범위를 넓히려면 그쪽도 같은 clone-세척 패턴으로 바꿔야 한다. */
    clipboard = { type: 'section', html: window.serializeSectionClone(selSection) };
  }
}

/* 붙여넣기 후 블록 이벤트 재바인딩 공통 함수 */
/* P1.5 ❶(태양 실측 · 지디 261125 · 독립 리뷰로 공용 문에 모음) — 사본엔 런타임 표식 0: 복사·복제는 살아 있는 DOM 을 담아 지나감 표식(gd-hov-* · frame-see-through)·gd-has-sel 등이
   사본에 따라오고, 지나감 손(_hovSwap)·고름 자리 손(_hmApply)은 제가 단 요소만 벗겨 사본은 영영 품는다(→ 사본 위 hover outline 이 잘못 서고 · 사본 안 프레임 자식이 바로 눌림).
   이 문 하나가 붙여넣기 넷·배너·⌘D 절대배치·⌥끌기(duplicateInPlace)·섹션/그라데 넣기를 다 지난다. 앱 명부 그대로(section-serialize RUNTIME_MARKER_CLS).
   KEEP: 고름 둘 — 붙여넣기는 «고른 상태»를 사본에 실어 패널·뒤 손이 사본을 잡는다(t4-12 P1·P2 · 벗기면 패널이 사본을 못 잡음). 복제 갈래는 제가 고름을 다시 정한다(select:'from' 은 걷고 'copy' 는 deselectAll 뒤 다시 닮).
         gd-tg-host — 그림에 쓰는 파생 표식(그라데이션 글자 안 형광펜 · text-block-color.js 감시가 다시 맞춘다 · 남겨도 같은 값). */
const _PASTE_KEEP_CLS = new Set(['selected', 'multi-selected', 'gd-tg-host']);
function _bindPastedEl(el) {
  window.runtimeMarkers?.stripTree?.(el, _PASTE_KEEP_CLS);
  /* ❹(리뷰 261125 · 2회차 N1) — 편집 중 복사한 사본: 'editing' 은 위 명부가 벗기지만 contenteditable="true" 는 남았다 → 쉬는 상태 «false» 로 둔다(앱 관례 — clearSelectionMarks ·
     save-load 다시 열기 · line-host 가 다 false 로 쉰다 · 지우면 더블클릭 편집 editEls·텍스트 패널 [contenteditable] 조회가 사본에서 죽을 수 있다) */
  [el, ...el.querySelectorAll('[contenteditable]')].forEach((n) => { const v = n.getAttribute?.('contenteditable'); if (v != null && v !== 'false') n.setAttribute('contenteditable', 'false'); });
  /* ★t13G-01 ② — 그리드 그림 줄 복사분(data-paste-ratio)은 «붙은 뒤» 실제 폭으로 높이를 세운다(정방형 방지 · 한 번 쓰고 지움) */
  [el, ...(el.querySelectorAll?.('.asset-block[data-paste-ratio]') || [])].forEach((a) => {
    if (!a.classList?.contains('asset-block') || !a.dataset.pasteRatio) return;
    const ratio = parseFloat(a.dataset.pasteRatio), w = a.offsetWidth; delete a.dataset.pasteRatio;
    if (ratio > 0 && w > 0) { const h = Math.round(w * ratio); a.style.height = h + 'px'; a.dataset.baseHeight = String(h); }
  });
  /* ★NEW-현빈QA-ASSET-OVERLAY-COPY-PASTE-01 — 에셋 오버레이 글(.overlay-tb)은 «그 막 위»에서만 흰 글자·흰 점선이다(editor-layout.css).
     막 밖(섹션)에 붙으면 흰 바탕 위 흰 글자라 «붙여넣기가 안 된 듯» 보였다 ⇒ 막 밖에 놓인 것만 보통 글로. 사본 에셋 «안»의 막 글은 그대로. */
  [el, ...el.querySelectorAll('.overlay-tb')].forEach(n => { if (n.classList?.contains('overlay-tb') && !n.closest('.asset-overlay')) n.classList.remove('overlay-tb'); });
  /* 0.9.14 FRAME-TONE-PASTE-OLD-MARK-01 — 자동 대비 표식(data-tone-auto)을 들고 온 글만 «붙은 바탕»에서 다시 잰다(흰 바탕에 옛 밝은 색이 남던 것).
     표식 없는 글 = 안 건드림(294 «손 안 댄 글 무변» 그대로) · 같은 바탕에 붙으면 같은 값이라 무변. */
  if (el.isConnected) new Set([...el.querySelectorAll('[data-tone-auto]')].map((c) => c.closest('.text-block'))).forEach((tb) => { if (tb) window.__gdTextTone?.syncFrameTextTone?.(tb); });
  // ★rebindAll 을 «안 지나는» 문 — 승격을 여기서 직접 한다(el 자신이 블록일 수 있다).
  //   ⛔아래 id 재생성보다 «먼저» 부르지만, 승격은 id 를 건드리지 않으므로 순서 무관하다.
  window.migrateGridIdentity?.(el);
  const rand = () => Math.random().toString(36).slice(2, 9);
  const BLOCK_SEL = '.text-block, .asset-block, .gap-block, .icon-circle-block, .table-block, .label-group-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .modal-block, .icon-text-block, .icon-block, .shape-block, .joker-block, .canvas-block, .banner02-block, .comparison-block, .vector-block, .chat-block, .laurel-block, .zoom-block, .step-block, .mockup-block, .gradient-block, .speech-bubble-block, .qa-block, .coupon-block, .cert-block, .slide-block, .quote-block, .radial-block'; /* bind-list:PASTE */

  // 모든 ID 재생성 — 원본과 ID 충돌 방지
  // ★215(BINDPASTED-ISSUES-IDS-WITHOUT-ACTORID-01) — 붙여넣기·복제도 «새 블록»이다 ⇒ 전역 genId(prefix_<actorId>_<rand> · drag-utils.js)로
  //   actorId 조각을 붙인다. 옛 꼴 `${prefix}_${rand()}` 는 actorId 를 뺐다 — 아래 자유배치 갈래 주석(«전역 genId 를 써야 actorId 조각이 붙는다»)이
  //   이 문에서는 거짓이었다(소비자 10 자리 전부). gradient-block-genid 규약과 같다. genId 가 없을 때만 옛 꼴.
  const _newId = (p) => (typeof window.genId === 'function' ? window.genId(p) : `${p}_${rand()}`);
  const _zl = window.OverlayFloat?.holdLayerAnchors?.(el);   // 371 리뷰 r2 N2 — 닻 id 옛→새
  el.querySelectorAll('[id]').forEach(child => {
    const prefix = child.id.split('_')[0] || 'el';
    child.id = _newId(prefix);
  });
  _zl?.();
  if (el.id) {
    const prefix = el.id.split('_')[0] || 'el';
    el.id = _newId(prefix);
  }
  /* ★ASSET-BLOCK-CANNOT-DELETE(현빈 261116) — 그림 편집 중 ⌘D·⌘C 는 outerHTML 째 담아 사본이 img-editing 표만 품고 온다(짝 _imgEditing 은 JS 속성이라 안 온다).
     표만 있는 사본은 편집 끝내기가 못 푼다(플래그부터 본다) → ⌫ 가 영영 «그 사본 그림 비우기»로 가서 그림만 사라지고 블럭은 안 지워졌다. */
  [el, ...el.querySelectorAll('.img-editing')].forEach(n => n.classList?.remove('img-editing'));

  /* 스티커는 그림 안의 id 를 «제 블럭 id»에서 짓는다(코인 gradient·clipPath 'coin-<id>…' · 글로우 필터 'fxg-<id>' · 마커 필터).
     위에서 블럭 id 와 안쪽 id 를 따로따로 다시 지었으니 url(#…) 참조가 제 것을 못 가리킨다 — 원본의 것을 빌려 그리다가
     원본이 지워지거나 바뀌면 사본 그림이 깨진다. ⇒ 새 id 로 다시 그린다(로드·undo 의 rebindAll 과 같은 길). 묶기도 같이.
     회귀: tests/dom/coin-sticker.dom.spec.js 「복제」 칸. */
  /* ★CLONE-RERENDER-01 — 스티커 «그리기»도 아래 한 벌(window.rerenderTree)이 한다. 묶기(bindStickerSelect)는 그린 «뒤»에 아래에서. */

  // frame-block 재바인딩 — el 자체 포함
  const frames = [...el.querySelectorAll('.frame-block')];
  if (el.classList.contains('frame-block')) frames.unshift(el);
  frames.forEach(ss => {
    ss._subSecBound = false;
    window.bindFrameDropZone?.(ss);
  });

  // 일반 블록 재바인딩 — el 자체 포함 (_blockBound 리셋 후)
  const blocks = [...el.querySelectorAll(BLOCK_SEL)];
  if (el.matches?.(BLOCK_SEL)) blocks.unshift(el);
  blocks.forEach(b => {
    b._blockBound = false;
    // chat-block: 더블클릭 편집 위임 가드를 푼다 — 아래 다시 그리기가 새로 건다 (복사본 수정 불가 버그 수정 — bindBlock은 드래그만 처리)
    if (b.classList.contains('chat-block')) delete b._chatEditBound;
    window.bindBlock(b);
  });
  /* ★CLONE-RERENDER-01 — 다시 그리기는 한 벌(js/io/save-load.js RERENDER_KINDS · window.rerenderTree)로 한다.
     예전엔 여기 손 명부 11 종(canvas · banner02 · comparison · chat · bridge(+full-bleed) · grid · infocard · innercard · qa · sticker)만 그렸다
     → radial 칸 누르기 · zoom 끌기 · modal 아이콘 · step 편집이 붙여넣은 사본에서 죽었다(실측 핀 002d9725).
     qa 는 위에서 id 를 재발급했으니 풋터 ID칩도 이 다시 그리기로 새 id 가 된다. bridge 는 그린 뒤 대상 섹션 패딩 기준 full-bleed 를 다시 맞춘다.
     ⛔창구가 없으면 ?. 로 건너뛰지 않고 던진다 · ⛔render 줄을 여기 따로 적지 마라(두 번 그려진다). */
  if (typeof window.rerenderTree !== 'function') throw new Error('[CLONE-RERENDER-01] window.rerenderTree 가 없다 — js/io/save-load.js 가 안 실렸다');
  window.rerenderTree(el);
  [...(el.matches?.('.sticker-block') ? [el] : []), ...el.querySelectorAll('.sticker-block')].forEach(b => window.bindStickerSelect?.(b));
  /* ★1020t1b — 그라데이션도 «제 바인더»(클릭 선택·끌기)를 건다. rebindAll·A/B 사본·템플릿 넣기는 이미 부르는데 이 문만 빠져
     ⌘C⌘V·⌘D·섹션 복제 사본이 «끌어도 안 움직였다». _gradientBound 가드라 두 번 안 묶인다. 회귀: tests/dom/fix5-grad-paste.dom.spec.js P3. */
  [...(el.matches?.('.gradient-block') ? [el] : []), ...el.querySelectorAll('.gradient-block')].forEach(b => window.bindGradientSelect?.(b));
  window.syncAutoGridWidth?.(el);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth — 붙여넣기·복제가 이 문을 지난다(넣은 «뒤»에 불린다)
}

// 붙여넣은 최상위 요소가 freeLayout이 아닌 부모로 들어가면 absolute 좌표는
// 무의미해진다(원본 banner-preset 등에서 복사된 경우). normal flow로 떨어뜨린다.
function _normalizePastedAbsolute(el) {
  if (!el) return;
  const parent = el.parentElement;
  // free-layout 프레임 자식이면 absolute 좌표·offset(left/top/right/bottom, offsetX/offsetY)을
  // 그대로 보존한다. parent 직속 dataset 우선, 없으면 closest로 보강(중첩 free-layout 프레임 대응).
  const freeContainer = parent && (
    parent.dataset?.freeLayout === 'true' ||
    parent.closest?.('.frame-block[data-free-layout="true"]')
  );
  if (freeContainer) return;
  if (el.style.position === 'absolute') {
    el.style.position = '';
    el.style.left = '';
    el.style.top = '';
    el.style.right = '';
    el.style.bottom = '';
  }
}

// ── C3: 잘라내기(⌘X)/복사(⌘C) → 붙여넣기(⌘V) 「현재 보이는 화면」 ──────────────
// el(캔버스 절대좌표계 조상 — section-block/frame-block/banner 등)이 지금 #canvas-wrap
// 뷰포트 안에 실제로 보이는지. zoomStep()의 inView 판정(위 244행 부근)과 같은 규약을 재사용한다
// (새 판정 기준을 만들지 않는다 — INV-C3 조사에서 지적된 "6번째 좌표 스킴" 함정 회피).
function _isInViewport(el) {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !el) return false;
  const wrapRect = wrap.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return r.bottom > wrapRect.top && r.top < wrapRect.bottom &&
         r.right  > wrapRect.left && r.left < wrapRect.right;
}

// 잘라내기(⌘X) 직후엔 선택이 비어있는 게 보통이라 pasteClipboard()의 대상 섹션이
// DOM 마지막 섹션(document.querySelector('.section-block:last-child'))으로 새곤 했다 —
// 스크롤이 이동해 있으면 화면 밖으로 붙는다. 대신 「지금 화면에 실제로 보이는」 섹션 중
// 뷰포트 중앙에 가장 가까운 것을 고른다. 못 찾으면 null(호출부가 기존 last-child로 폴백).
function _pickVisibleSection() {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap) return null;
  const wrapRect = wrap.getBoundingClientRect();
  const wrapCy = wrapRect.top + wrapRect.height / 2;
  let best = null, bestDist = Infinity;
  document.querySelectorAll('.section-block').forEach(sec => {
    if (!_isInViewport(sec)) return;
    const r = sec.getBoundingClientRect();
    const dist = Math.abs((r.top + r.bottom) / 2 - wrapCy);
    if (dist < bestDist) { bestDist = dist; best = sec; }
  });
  return best;
}

// 뷰포트(#canvas-wrap) 중앙을 containerEl 기준 local px(스케일 보정)로 변환 —
// scratch-pad.js:1367-1372(OS 클립보드 이미지 ⌘V 시 스크래치패드 뷰포트 중앙 배치)와 같은 공식이다.
// 원점만 #canvas-scaler 대신 containerEl로 바꿔서 「내부 블록 클립보드」가 이미 쓰는
// frame-local/banner-local/section-local 좌표계 «안»으로 역변환해 넣는다(새 스킴을 만들지 않음).
// containerEl이 지금 화면 밖이면 null — 호출부가 기존 +20px 오프셋 로직으로 폴백한다.
function _viewportCenterInContainerLocal(containerEl) {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !containerEl || !_isInViewport(containerEl)) return null;
  const scale = currentZoom / 100;
  const wrapRect = wrap.getBoundingClientRect();
  const contRect = containerEl.getBoundingClientRect();
  return {
    x: (wrapRect.left + wrapRect.width  / 2 - contRect.left) / scale,
    y: (wrapRect.top  + wrapRect.height / 2 - contRect.top)  / scale,
  };
}

/* ★붙여넣은 «오버레이(플로팅)» 사본을 섹션 «안 보이는 자리»에 놓는다 (2026-09-20 QA 반영).
   ───────────────────────────────────────────────────────────────────────────
   옛 판은 _viewportCenterInContainerLocal(sec) 값을 그대로 썼다. 그건 «뷰포트 중앙»을
   섹션-로컬 좌표로 바꾼 값이라, 섹션이 짧고 화면 위쪽에 있으면 섹션 높이를 한참 넘는 y 가
   나온다 — 사본이 섹션 «밖 빈 공간»에 떨어져 화면에서 못 찾는다(실측: 섹션 clientHeight 383
   인데 offsetY 1140). 게다가 두 번 연속 ⌘V 가 «같은 좌표»라 사본 둘이 픽셀 단위로 겹쳐
   「한 장만 붙은 줄」 안다.
   ⇒ ⑴섹션 상자 안으로 클램프하고 ⑵이미 같은 자리에 오버레이가 있으면 계단식으로 비킨다.
   ⛔드래그의 «탄성 클램프»(overlay-float.js)와 섞지 마라 — 저건 손맛이고 이건 «사본을
     사용자가 찾을 수 있는 자리에 둔다»는 다른 규칙이다. 붙인 뒤에 얼마든지 밖으로 끌 수 있다. */
/* #300(지디 261217 · Figma 한 규칙) — 붙일 자리: 사본 상자가 그릇(섹션·자유 프레임) 안에 다 들고 그 가운데가 화면에 보이면 원본 x,y 그대로(같은 그릇 = 원본 위 겹침 · 계단 0)
   · 아니면 «그릇 ∩ 보이는 화면» 가운데(− 크기/2 · 그릇 안 · 같은 자리면 계단) · 그릇이 안 보이면 옛 +20. ⌘D(_dup) 는 이 규칙 밖(옛 길). */
const _boxScale = (box) => (box.offsetWidth ? box.getBoundingClientRect().width / box.offsetWidth : currentZoom / 100) || 1;
function _pasteKeepsXY(box, x, y, w, h) {
  /* 머지 문 ✘(f5 ×3 R1·R2·R5) 고침 f7 — «다 들어감»을 걷음: 기본 에셋(860×780)은 빈 섹션(높이 283)보다 커서 늘 못 들어가 가운데 → _placePastedOverlay 죔 = 0,0 이었다.
     잣대 = 원점(x,y)이 그릇 안 + 사본의 «그릇 안 몫» 가운데가 화면에 보임(R3 원점 그릇 밖 · R4 스크롤로 안 보임 = 그대로 가운데). */
  const bw = box.clientWidth, bh = box.clientHeight;
  if (!(x >= 0 && y >= 0 && x < bw && y < bh)) return false;
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap) return false;
  const s = _boxScale(box), wr = wrap.getBoundingClientRect(), br = box.getBoundingClientRect();
  const cx = br.left + (x + Math.min(x + w, bw)) / 2 * s, cy = br.top + (y + Math.min(y + h, bh)) / 2 * s;
  return cx > wr.left && cx < wr.right && cy > wr.top && cy < wr.bottom;
}
function _pastePos(box, el, x, y, posOf) {
  const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
  if (_pasteKeepsXY(box, x, y, w, h)) return { x, y };
  const wrap = document.getElementById('canvas-wrap');
  const wr = wrap?.getBoundingClientRect(), br = box.getBoundingClientRect(), s = _boxScale(box);
  const l = wr && Math.max(wr.left, br.left), t = wr && Math.max(wr.top, br.top), r = wr && Math.min(wr.right, br.right), b = wr && Math.min(wr.bottom, br.bottom);
  const seen = wr && r > l && b > t;
  return _placePastedOverlay(box, el, seen ? ((l + r) / 2 - br.left) / s - w / 2 : x + 20, seen ? ((t + b) / 2 - br.top) / s - h / 2 : y + 20, posOf);
}
/* #300 ⓑ(지디) — 자유 프레임 안에 떠 있던 블럭을 다른 섹션에 붙이면 «떠 있는 채»: 흐름에 넣은 뒤 띄우기 한 문(enterFloat) → 위 한 규칙 자리 */
function _floatPastedAt(el, x, y) {
  const pe = window.OverlayFloat?.posElOf?.(el) || el;
  if (!window.OverlayFloat?.enterFloat?.(pe)) return;
  const { x: nx, y: ny } = _pastePos(pe.parentElement, pe, x, y);
  pe.style.left = nx + 'px'; pe.style.top = ny + 'px';
  pe.dataset.offsetX = String(nx); pe.dataset.offsetY = String(ny);
}

function _placePastedOverlay(box, el, nx, ny, posOf) {
  const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
  const maxX = Math.max(0, (box.clientWidth  || 0) - w);
  const maxY = Math.max(0, (box.clientHeight || 0) - h);
  const x0 = Math.min(Math.max(0, Math.round(nx) || 0), maxX);
  const y0 = Math.min(Math.max(0, Math.round(ny) || 0), maxY);
  let x = x0, y = y0;
  const STEP = 20;
  /* ★2026-10-03 F2 — «컨테이너를 받는 꼴»로 일반화했다(섹션 오버레이 · 자유 프레임 직계 붙여넣기가 이 «한 벌»을 쓴다 — 사본 금지).
   *   posOf(c) = 그 자식이 «자리를 차지하는 것»이면 {x,y}, 아니면 null. 기본 = 오버레이(섹션 직속, data-overlay-block).
   *   프레임 쪽은 «절대배치 자식»의 left/top 을 읽는 판정을 넘긴다. */
  const at = posOf || ((c) => (c.dataset && c.dataset.overlayBlock === 'true')
    ? { x: parseInt(c.dataset.offsetX) || 0, y: parseInt(c.dataset.offsetY) || 0 } : null);
  const taken = (cx, cy) => [...box.children].some(c => {
    if (c === el || c.nodeType !== 1) return false;
    const p = at(c);
    return !!p && Math.abs(p.x - cx) < 2 && Math.abs(p.y - cy) < 2;
  });
  for (let i = 0; i < 20 && taken(x, y); i++) {
    if (x >= maxX && y >= maxY) break;   // 더 «내려갈» 곳이 없다
    x = Math.min(x + STEP, maxX);
    y = Math.min(y + STEP, maxY);
  }
  /* 끝까지 내려갔는데도 같은 자리면 «위쪽으로» 비킨다 — 아래 끝에 클램프된 사본(프레임이 화면 위쪽일 때)이 두 번째에 못 비키던 것 */
  if (taken(x, y)) {
    for (let i = 1; i <= 20; i++) {
      const cx = Math.max(0, x0 - i * STEP), cy = Math.max(0, y0 - i * STEP);
      if (!taken(cx, cy)) { x = cx; y = cy; break; }
      if (cx <= 0 && cy <= 0) break;     // 더 비킬 곳이 없다 — 겹쳐도 어쩔 수 없다
    }
  }
  return { x, y };
}

/* ★1020t1b — 붙여넣는 «그라데이션»을 섹션 직속 absolute 오버레이로 세운다 (현빈 「그라데이션 복사→붙여넣기가 제대로 안 된다」).
   옛 판은 그라데이션이 스티커·오버레이 갈래에 안 걸려 «흐름» 갈래로 떨어졌다 — insertAfterSelectedAsSibling 이 .section-inner 안에 넣고
   _normalizePastedAbsolute 가 position/left/top 을 벗겼다(실측: 섹션 283→583 · 레이어 줄 없음 · 끌어도 안 움직임).
   ⇒ 스티커 갈래(W2D-06)와 «같은 관례»: 섹션 직속 → (화면에 보이면 뷰포트 중앙 − 크기/2, 아니면 원본 +20) → _placePastedOverlay(섹션 안 · 같은 자리면 20 계단).
   ★기본 그라데이션(860 = 섹션 폭 · 높이 ≥ 섹션)은 그 클램프가 자리를 원본과 «같은» 0,0 으로 누른다 — 그래도 겹치면 y 만 20 씩 내린다
     (클램프 없이 · 섹션 밖은 --sec-clip 이 자른다 · x 는 안 민다 — 왼쪽 빈 띠가 생긴다, gradient-block.js addGradientBlock G1 주석).
   사본 .selected 는 남겨 둔다 — 꼬리의 _panelFollowsPasted 가 _selectGradient(사본)로 원본 선택·손잡이를 걷고
   사본에 딸려 온 «죽은» 손잡이 사본도 _addGradientCornerHandles 가 먼저 지우고 새로 단다(여기서 따로 지우지 않는다). */
function _pasteGradientIntoSection(el, sec) {
  const curX = parseInt(el.dataset.x) || 0;
  const curY = parseInt(el.dataset.y) || 0;
  const vp = _viewportCenterInContainerLocal(sec);
  sec.appendChild(el);
  _bindPastedEl(el);   // id 재발급 · 다시 그리기(rerenderTree → renderGradientBlock) · bindGradientSelect
  const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
  const gradPos = (c) => (c.classList && c.classList.contains('gradient-block'))
    ? { x: parseInt(c.dataset.x) || 0, y: parseInt(c.dataset.y) || 0 } : null;
  let { x, y } = _placePastedOverlay(sec, el, vp ? vp.x - w / 2 : curX + 20, vp ? vp.y - h / 2 : curY + 20, gradPos);
  const taken = (cx, cy) => [...sec.children].some(c => {
    if (c === el) return false;
    const p = gradPos(c);
    return !!p && Math.abs(p.x - cx) < 2 && Math.abs(p.y - cy) < 2;
  });
  for (let i = 0; i < 20 && taken(x, y); i++) y += 20;
  el.dataset.x = String(x);
  el.dataset.y = String(y);
  el.classList.add('selected');
  window.renderGradientBlock?.(el);
}

// banner-preset 안에서 복사한 자식이라면 같은 banner 안에 복제 —
// banner가 지금 화면에 보이면 뷰포트 중앙(banner-local)에, 안 보이면 기존처럼 원본 위치 +20px.
// banner가 더 이상 없으면 null 반환 → 호출부에서 일반 paste 경로로 fallback.
function _pasteIntoSourceBanner(el, sourceBannerId) {
  if (!sourceBannerId || !el) return null;
  const banner = document.getElementById(sourceBannerId);
  if (!banner || !banner.dataset?.bannerPreset) return null;
  if (banner.dataset?.freeLayout !== 'true') return null;
  const vp = _viewportCenterInContainerLocal(banner);
  const origLeft = parseInt(el.style.left || '0', 10);
  const origTop  = parseInt(el.style.top  || '0', 10);
  banner.appendChild(el);
  el.style.position = 'absolute';
  el.style.left = (vp ? Math.round(vp.x) : origLeft + 20) + 'px';
  el.style.top  = (vp ? Math.round(vp.y) : origTop  + 20) + 'px';
  el.style.marginLeft = '';
  el.style.marginTop  = '';
  return banner;
}

/* ★0919 QA — 붙여넣기·⌘D 뒤 선택은 «사본만»(피그마 기준). 사본은 선택된 원본을 직렬화한 것이라
   .selected 를 달고 들어오고, 원본의 .selected 는 그대로 남아 ⌫ 한 번에 원본까지 지워졌다.
   섹션(.section-block)의 selected 는 «어느 섹션에서 작업 중인가» 표시라 건드리지 않는다.
   사본 안에 선택 표시가 하나도 없으면 사본 루트(블럭이면)를 선택한다. */
function _keepOnlyPastedSelected(roots) {
  const list = (roots || []).filter(r => r && r.isConnected);
  if (!list.length) return;
  const inPasted = (el) => list.some(r => r === el || r.contains(el));
  canvasEl.querySelectorAll('.cvb-cell-selected').forEach(el => { el.classList.remove('cvb-cell-selected'); if (!el.classList.length) el.removeAttribute('class'); });   // 79 리뷰1 ② — 붙인 사본(raw HTML 로 실려 옴)·원본 둘 다 카드 표식 걷음 · 고름 = 블럭 단위
  canvasEl.querySelectorAll('.selected').forEach(el => {
    if (el.classList.contains('section-block')) return;
    if (!inPasted(el)) el.classList.remove('selected');
  });
  list.forEach(r => {
    if (r.classList.contains('selected') || r.querySelector('.selected')) return;
    if ([...r.classList].some(c => c.endsWith('-block'))) r.classList.add('selected');
  });
  list[0].closest('.section-block')?.classList.add('selected');
  window._activeFrame = null;
}

// ★t4-12 — 붙여넣기·⌘D 뒤 우측 패널은 «사본»을 따른다.
//   옛 판: 흐름·배너·다중 갈래는 .selected 만 사본으로 옮기고 패널은 안 다시 그렸다.
//   텍스트 패널은 그릴 때 잡은 contentEl 에 쓰므로(js/props/prop-text.js ctx) 붙인 직후 패널을 만지면
//   «패널을 마지막으로 연 블럭»(원본 A 또는 붙일 자리 B)이 바뀌었다(판 A 측정 · 핀 f7355b4e).
//   ★표는 새로 안 짓는다 — 클릭·⌘Z 복원과 같은 js/panel-dispatch.js openPanelForBlock 한 벌.
//     핸들은 js/history.js _restoreSelection 과 같은 순서(그라데이션·스티커는 자기 진입점이 핸들까지 한다).
//   ★고른 사본 블럭이 정확히 1개일 때만 그 패널. 0개거나 2개 이상이면 페이지 패널로 옛 블럭을 놓는다
//     (다중 붙여넣기 뒤 패널을 무엇으로 할지는 결정거리 — 기본은 페이지).
//   ⛔_keepOnlyPastedSelected «뒤»에 부른다 — 앞이면 원본의 .selected 가 아직 남아 있다.
let _pasteFollowRO = null;   // #383 — 붙인 블럭 따라 굴림 관찰자(한 번에 하나)
const PASTE_REFOLLOW_MAX = 4;   // #383 — 굴린 뒤 다시 잼 상한(늦게 내려앉는 배치 몇 번 · 끝없는 쫓기 막음)
function _panelFollowsPasted(roots) {
  const list = (roots || []).filter(r => r && r.isConnected);
  /* #383(f3 빨 · Figma 꼴) — 붙인 것이 화면 밖(긴 섹션 흐름 끝)이면 보이게 굴림 · 이미 보이면 스크롤 0(nearest) · 붙이기 갈래 모두 이 한 문을 지난다 */
  const _first = list[0];   // 붙인 뒤 다시 짜임(재바인딩·흐름 다시 그림)이 자리를 옮기므로 그 뒤 한 틀에서 잰다(곧바로 굴리면 +99 뒤 다시 화면 밖 = 탐침 실측)
  /* #383 다시(f3 ×20 2/20) — 붙인 뒤 배치가 늦게 «여러 번» 밀어(+545 실측) rAF 한 번 굴림은 다시 화면 밖이 됐다 ⇒ 섹션 크기가 바뀔 때마다(ResizeObserver) 다시 잼 ·
     화면 밖일 때만 가운데로 · 이미 보이면 손 0 · 사람이 손대면(누름·휠·키) 또는 다음 붙이기에서 끊음(기다림 고리 0) */
  _pasteFollowRO?.disconnect(); _pasteFollowRO = null;
  if (_first) {
    const w = document.getElementById('canvas-wrap');
    /* #383 셋째(f5 문 16/20 · f9 탐침) — 붙인 글 틀은 크기 무변인 채 «자리만» 굴림 직후 +840 밀린다(섹션·#canvas 높이 무변 = ResizeObserver 못 깸)
       ⇒ IntersectionObserver(root = #canvas-wrap): 처음 한 번 + 화면 밖으로 나갈 때마다 가운데로 · 이미 보이면 손 0 */
    let refollow = 0;
    const io = w && new IntersectionObserver((ents) => {
      const e = ents[ents.length - 1]; if (!e || e.isIntersecting || !_first.isConnected) return;
      // #canvas-wrap 만 가운데로(rect 차) — scrollIntoView 는 자름(overflow hidden) 프레임 조상까지 굴려 그 안 내용을 민다(샤샤 리뷰)
      const r = _first.getBoundingClientRect(), v = w.getBoundingClientRect();
      if (r.bottom <= v.top || r.top >= v.bottom) w.scrollTop += (r.top + r.bottom - v.top - v.bottom) / 2;
      if (r.right <= v.left || r.left >= v.right) w.scrollLeft += (r.left + r.right - v.left - v.right) / 2;
      // 굴린 틀에 자리가 또 밀리면 «밖→밖» 이라 IO 가 안 깬다(f9 탐침 셋: 섹션은 굴림만큼 올라갔는데 글은 +840 늦게 내려앉음) ⇒ 다시 observe = 다음 틀 새 판정 한 번 · 횟수 상한
      if (++refollow < PASTE_REFOLLOW_MAX) { io.unobserve(_first); io.observe(_first); }
    }, { root: w });
    if (io) {
    io.observe(_first);
    _pasteFollowRO = io;
    const stop = () => { io.disconnect(); if (_pasteFollowRO === io) _pasteFollowRO = null; ['pointerdown', 'wheel', 'keydown'].forEach(t => window.removeEventListener(t, stop, true)); };
    ['pointerdown', 'wheel', 'keydown'].forEach(t => window.addEventListener(t, stop, { capture: true, passive: true }));
    }
  }
  const picked = [];
  list.forEach(r => {
    [r, ...r.querySelectorAll('.selected')].forEach(el => {
      if (!el.classList.contains('selected')) return;
      /* #383 — 글 틀(투명 래퍼)은 고름 대상 아님(js-structure 규칙) · 그 안 글과 둘로 세면 «2개 = 페이지 패널»로 빠져 패널 머리가 비었다 → 안 글 하나로 */
      if (el.matches('.frame-block[data-text-frame="true"]')) { el.classList.remove('selected'); el = el.querySelector(':scope > .text-block') || el; if (!el.classList.contains('selected')) el.classList.add('selected'); }
      if (el.classList.contains('section-block')) return;
      if (!window.hasPanelForBlock?.(el)) return;
      if (!picked.includes(el)) picked.push(el);
    });
  });
  if (picked.length !== 1) { window.showPageProperties?.(); return; }
  const b = picked[0];
  if (window.openPanelForBlock?.(b) !== true) { window.showPageProperties?.(); return; }
  if (b.classList.contains('gradient-block') || b.classList.contains('sticker-block')) return;
  window.showHandlesFor?.(b);
}

/* ★섹션 사본 «하나»를 DOM 에 넣는 한 벌 — 단건(type:'section')과 여러 개(type:'multi-section')가
 *   ★같은 코드를 돈다. 두 갈래가 각자 id 재발급·바인딩 목록을 적으면 그게 둘째 명부가 되고,
 *   «단건은 되는데 여러 개는 반쪽만 살아있는» 꼴로 갈린다(C④ 를 고치며 구조로 합쳤다).
 *   refSection 뒤에 넣고, 없으면 캔버스 끝에 붙인다. 넣은 el 과 SPLink 결과를 돌려준다. */
/* OTHER-SINKS-01 — 내부 클립보드 글도 정리기를 지난다(라이브에서 떠 온 글이라 위험 낮음 = 값싼 덧) · 거부 = '' (그 조각 건너뜀) + 알림 */
function _clipSan(h) { try { return window.sanitizeCanvasHtml(h || ''); } catch (e) { console.warn('[paste] 정리 실패 — 건너뜀', e); window.showToast?.('⚠️ 안전하게 읽지 못한 조각은 붙이지 않았습니다'); return ''; } }
function _insertPastedSection(el, refSection) {
  const genIdFn = window.genId || ((p) => p + '_' + Math.random().toString(36).slice(2, 9));
  const _zl = window.OverlayFloat?.holdLayerAnchors?.(el);   // 371 리뷰 r2 N2 — 닻 id 옛→새
  el.id = genIdFn('sec');
  el.querySelectorAll('[id]').forEach(child => {
    const prefix = child.id.split('_')[0] || 'el';
    child.id = genIdFn(prefix);
  });
  _zl?.();
  /* [#16-DUP] 링크된 섹션의 사본에는 «스크래치 사본»을 딸려 보낸다(안 그러면 한 이미지를
     두 섹션이 쥐어 링크체인이 2개가 된다 — 현빈 2026-09-08 발주).
     ★★반드시 여기 — el 이 아직 temp 안(분리 상태)일 때 부른다. DOM 에 «넣은 뒤» 부르면
       SPLink.sectionIdOf 가 «사본 자신»을 찾아 복제를 건너뛰고, 그 실패가 refSection 이
       원본 앞/뒤 어디냐(=사용자의 선택 상태)에 따라 갈린다. ⛔아래로 내리지 마라. */
  /* ⛔이름을 바꾸지 마라 — tests/unit/scratch-paste-dup.test.js T-U1-1 이 이 «문장 그대로»를 센다. */
  const _spl = window.SPLink?.rewireClonedSection?.(el) || null;
  // 선택이 없으면(잘라내기 직후 흔함) DOM 끝이 아니라 지금 화면에 보이는 섹션 옆에 붙인다.
  if (refSection) {
    refSection.after(el);
  } else {
    canvasEl.appendChild(el);
  }
  bindSectionDelete(el);
  bindSectionOrder(el);
  bindSectionDrag(el);
  bindSectionDropZone(el);
  window._ensureMemoButton?.(el); window._ensureProtectionButton?.(el); window.bindVariationToolbarBtn?.(el);   // #324 회귀 — 툴바가 저장·클립보드 글에 안 실리므로 A/B 단추도 여기서 다시 세움(rebindAll·section-merge 와 같은 차례)   // OTHER-SINKS-01 — 정리기가 걷은 툴바 onclick 다시 걸기(rebindAll 처럼)
  _bindPastedEl(el);
  el.addEventListener('click', e2 => { e2.stopPropagation(); selectSectionWithModifier(el, e2); });
  return { el, spl: _spl };
}

/* 현빈 0.9.10 FRAME-SINGLE-DUP-OVERLAPS-ORIGINAL-01 — 자유 프레임에 앉은 프레임 사본은 원본 좌표를 들고 온다 ⇒ +20 으로 비켜 복사된 걸 알아보게 한다(계단·프레임 안은 _placePastedOverlay 한 벌).
   흐름 자리는 좌표가 없어 안 지난다. 시험: tests/dom/frame-single-dup-offset-295.dom.spec.js */
function _stepPastedFreeChild(el) {
  const box = el.parentElement;
  if (box?.dataset?.freeLayout !== 'true' || el.style.position !== 'absolute') return;
  const absPos = (c) => (c.style && c.style.position === 'absolute') ? { x: parseInt(c.style.left) || 0, y: parseInt(c.style.top) || 0 } : null;
  const { x, y } = _placePastedOverlay(box, el, (parseInt(el.style.left) || 0) + 20, (parseInt(el.style.top) || 0) + 20, absPos);
  el.style.left = x + 'px'; el.style.top = y + 'px';
  el.dataset.offsetX = String(x); el.dataset.offsetY = String(y);
}

/* ★현빈 0.9.10 FRAME-GROUP-PASTE-TARGET-RULE-01 「선택된 곳에 붙여넣기 되어야 한다」 — 프레임 묶음의 자리.
   ★2026-11-10 현빈 «진입 기반 일관»으로 FRAME-GROUP-PASTE-TARGET-RULE-01 의 이 칸 갱신(옛: 다른 자유 프레임 밖에서 클릭 = 안 → 새: 다음 자리 · «안»은 들어간 뒤 · 1109t1C1 ⑴ 제거).
   들어간 프레임이면 그 안 끝(t.into · 1109t1C1 ㉢) · 프레임을 밖에서 골랐거나 자식을 골랐으면 그 다음 자리(묶음 상대 배치 유지 · ⑴ 특례 제거 261110) ·
   안 골랐으면 각자 원래 부모 안 원본 옆(+20). 섹션만 골랐으면 그 섹션 끝(t.sec · 같은 섹션이어도) · 다른 섹션을 골랐으면 그 섹션. 끌기 처리기가 position 으로 갈리니 자리는 바인드 «앞»에 정한다.
   ★붙인 뒤 묶음의 원본 표를 사본으로 옮긴다 — ⌘V⌘V 가 사본 옆으로 계단을 이룬다. 시험: tests/dom/multi-frame-copy-294.dom.spec.js */
function _pastePickedFrames(t) {
  const items = clipboard.items;
  items.forEach(i => { while (i.back && !document.getElementById(i.srcId)) Object.assign(i, i.back); });   // ⌘Z 로 사본이 사라졌으면 옛 원본 표로(1109t1C1 — ⌘X⌘V⌘Z⌘V 도 원본 옆 +20)
  const into = t?.into || null;   // 1109t1C1 ㉡㉢ — 그 프레임 안 끝
  const own = new Set(items.map(i => i.srcId));
  const sel = [...document.querySelectorAll('#canvas .frame-block.selected:not([data-text-frame])')];
  const other = sel.filter(f => !own.has(f.id) && !f.querySelector('.selected')).pop() || null;   // 고른 것을 품은 프레임(글자 래퍼 포함)은 맥락이지 자리가 아니다
  const selSec = getSelectedSection();
  let targetSec = into ? null : t?.sec || (other ? other.closest('.section-block') : (selSec && !items.some(i => i.secId === selSec.id) ? selSec : null));
  const secOf = (i) => document.getElementById(i.secId);
  const homeOf = (i) => document.getElementById(i.srcId)?.parentElement || (i.parentId && document.getElementById(i.parentId)) || secOf(i)?.querySelector(':scope > .section-inner') || null;
  if (!into && !targetSec && !items.some(homeOf)) targetSec = selSec || _pickVisibleSection() || document.querySelector('.section-block:last-child');   // 돌아갈 부모가 다 사라졌다
  if (other) sel.forEach(f => { if (f !== other) f.classList.remove('selected'); });   // 고른 곳 하나만 남긴다 — 넣는 문이 «고른 프레임»을 읽는다
  const toAbs = (el, x, y) => { el.style.position = 'absolute'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.dataset.offsetX = String(x); el.dataset.offsetY = String(y); };
  const lastAt = new Map();   // 부모 → 마지막 사본(같은 부모의 묶음은 A B A' B' 순서)
  const roots = [];
  let first = null, firstItem = null;
  items.forEach(item => {
    const temp = document.createElement('div');
    temp.innerHTML = _clipSan(item.html);   // OTHER-SINKS-01
    const el = temp.firstElementChild;
    if (!el) return;
    const home = into || (targetSec ? null : homeOf(item));
    if (first && (targetSec || !home)) {
      lastAt.get(null).after(el);
    } else if (home) {
      if (lastAt.has(home)) lastAt.get(home).after(el);
      else {
        const lastSrc = into ? null : items.map(i => document.getElementById(i.srcId)).filter(f => f?.parentElement === home).pop();
        if (lastSrc) lastSrc.after(el); else home.appendChild(el);
      }
      if (into && !item.absAt) window.settleRowInFreeFrame?.(into, el, 'stack');   // 흐름에서 온 것이 자유 프레임에 들면 좌표 단위로(스택이면 거짓으로 빠진다)
    } else {
      const savedActive = window._activeFrame;
      window._activeFrame = null;
      insertAfterSelectedAsSibling(targetSec || selSec || _pickVisibleSection(), el);
      window._activeFrame = savedActive;
    }
    window.followHostFrameHAlign?.(el);
    const inFree = !!el.parentElement?.closest('.frame-block[data-free-layout]');
    if (inFree && (targetSec || into)) {
      if (first) toAbs(el, (parseInt(first.style.left) || 0) + item.at[0] - firstItem.at[0], (parseInt(first.style.top) || 0) + item.at[1] - firstItem.at[1]);
      else { toAbs(el, parseInt(el.style.left) || 0, parseInt(el.style.top) || 0); if (item.absAt && clipboard.hasFrame !== false) _stepPastedFreeChild(el); }   // #414 — 블럭만 묶음 = 계단 0(원 자리 · 단건 #300 과 같음)   // 첫째 자리는 넣는 문이 정했다(단건과 같다)
    } else if (inFree && item.absAt) {
      const d = clipboard.hasFrame === false ? 0 : 20;   // #414 — 블럭만 묶음 = 원 자리(+0) · 프레임 낀 묶음·옛 클립보드 = +20
      toAbs(el, item.absAt[0] + d, item.absAt[1] + d);
    } else if (item.absAt) {
      _normalizePastedAbsolute(el); delete el.dataset.offsetX; delete el.dataset.offsetY; el.removeAttribute('draggable');
    }
    _bindPastedEl(el);
    _normalizePastedAbsolute(el);
    lastAt.set(targetSec || !home ? null : home, el);
    if (!first) { first = el; firstItem = item; }
    roots.push(el);
    item.nextSrc = el;
  });
  items.forEach(i => { const el = i.nextSrc; delete i.nextSrc; if (!el?.isConnected) return; i.back = { srcId: i.srcId, parentId: i.parentId, secId: i.secId, absAt: i.absAt, back: i.back }; i.srcId = el.id; i.parentId = el.parentElement.id || null; i.secId = el.closest('.section-block')?.id || null; i.absAt = el.style.position === 'absolute' ? [parseInt(el.style.left) || 0, parseInt(el.style.top) || 0] : null; });
  _keepOnlyPastedSelected(roots);
  window.buildLayerPanel();
  _panelFollowsPasted(roots);
  pushHistory('붙여넣기');
}

/* ★1109t1C1 (현빈 「프레임 블럭 안에 잘라내기 및 복사 후 붙여넣기 할때 포커스가 어디에 되어있는 가에 따라 붙여넣기 되는 곳이 달라야함」 · 피그마식) — ⌘V 자리를 지금 선택으로 한 번 가른다.
   {into:f} = 들어간 프레임에 아무것도 안 고름(㉢) → 그 안 끝 / {sec} = 섹션만 고름(㉣) → 섹션 끝 /
   null = 옛 길(㉠ 블럭·프레임을 «밖에서» 골랐으면 그 다음 자리 · ㉤ 안 골랐으면 원본 옆 +20). g·⌘D 도 F1(다음 자리) 그대로. 시험: tests/dom/frame-paste-target-c1.dom.spec.js
   ★⑴ 특례 제거(현빈 261110 «다 넣어») — 옛 ㉡ 「밖에서 고른 맨 위 프레임 → 그 안 끝(⌘V 만)」을 걷었다: 안 끝은 «진입해야»(㉢) · 밖에서 고른 채면 ⌘V·g·⌘D 셋 다 다음 자리. */
function _pasteTarget(dup) {
  if (dup || clipboard.type === 'section' || clipboard.type === 'multi-section') return null;
  if (_sectionOnlySelection()) return { sec: document.querySelector('#canvas .section-block.selected') };
  if (document.querySelector(MULTI_SEL)) return null;
  const fr = _leafSelFrames();
  const f = fr.length === 1 ? fr[0] : null;
  if (!f || f.querySelector('.selected') || isShapeFrame(f) || f.dataset.bannerPreset || f.dataset.group === 'true') return null;
  if ((clipboard.items ? clipboard.items.map(i => i.srcId) : [clipboard.srcId]).includes(f.id)) return null;   // 제 프레임을 고른 채 ⌘C⌘V = 다음 자리(frame-insert-sibling S1a)
  return window._enteredFrame === f ? { into: window.frameGridInsertTarget?.(f) || f } : null;   // 그리드 호스트에 들어갔으면 칸으로(P2a H4)
}
/* into 면 그 프레임 끝(자유면 좌표 단위로 쌓기) · 아니면 키보드 입구 옛 문. */
function _putIn(t, sec, el) {
  if (!t?.into) { insertAfterSelectedAsSibling(sec, el); return; }
  t.into.appendChild(el);
  window.settleRowInFreeFrame?.(t.into, el, 'stack');
}

/* ★ASSET-CONTENT-COPY-PASTE-TO-SCRATCH(현빈 261116) — 그림 편집 모드(더블클릭) 안의 ⌘C 는 «그 그림» 복사다 → ⌘V 는 스크래치 항목으로.
   출처는 복사 때 표시하고(type 'img-edit') 붙일 때 가른다. ⌘D·⌘X 는 이 표시를 안 거쳐 옛 그대로(블럭).
   src 는 dataset 주소(goya-asset://) 그대로 — data URL 로 바꾸지 않는다. OS 클립보드 글자·시각은 바로 앞 copySelected 가 이미 썼다. */
function _markImgEditCopy() {
  const ab = document.querySelector('#canvas .asset-block.img-editing');
  const src = ab?._imgEditing && (ab.dataset.imgSrc || ab.querySelector('.asset-img')?.getAttribute('src'));
  if (src) clipboard = { type: 'img-edit', src, w: Math.min(400, Math.round(ab.offsetWidth) || 220) };   // 폭 상한 = 스크래치로 옮기기(_moveAssetToScratch)와 같다
}
function _pasteImgEditToScratch({ src, w }) {
  const scaler = document.getElementById('canvas-scaler'), wrap = document.getElementById('canvas-wrap'), cv = document.getElementById('canvas');
  if (!scaler || !wrap || !cv || typeof window._scratchAddAndSave !== 'function') { window.showToast?.('⚠️ 스크래치 패드를 찾지 못했어요'); return; }
  /* 자리 = 캔버스 «오른쪽 바깥»(가로) · 보이는 화면 가운데(세로). 배율 = 화면 폭 ÷ 레이아웃 폭.
     ⛔화면 가운데(가로)에 두지 않는다(현빈 261117 139행 ◑) — 방금 복사한 블럭이 대개 화면 가운데라 항목(z 100)이 그 블럭을 덮어,
       «같은 블럭 클릭 → ⌘C → ⌘V» 의 클릭이 스크래치 항목을 골랐다(캔버스 .selected 0 → ⌘C 가 아무것도 안 담아 편집 복사 표가 남음 → 또 스크래치).
     shortcut: 배율이 커서 오른쪽 여백이 화면 밖이면 항목이 안 보인다(토스트만) — 그런 보고가 오면 보이는 오른쪽 끝으로 당긴다. */
  const sr = scaler.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), k = sr.width / (scaler.offsetWidth || sr.width) || 1;
  const x = cv.offsetLeft + cv.offsetWidth + 40, y = Math.round((wr.top + wr.height / 2 - sr.top) / k - 60);
  window._scratchAddAndSave(src, x, y, w)
    .then(() => window.showToast?.('📋 그림을 스크래치 패드에 넣었어요'))
    .catch(err => window.showToast?.('❌ 스크래치에 넣지 못했어요: ' + (err?.message || err)));
}
/* ★t13A-01(현빈 261118) — 그리드 «그림 줄» 하나를 고른 채 ⌘C/⌘X = 그 그림을 «에셋 블럭»으로도 담는다(그리드 밖 ⌘V = 에셋 1개).
   옛: ⌘C 는 줄 클립뿐(그리드 밖 ⌘V 에 에셋 없음) · ⌘X 는 copySelected 가 «그리드째» 담고 줄만 지워 ⌘V 에 그리드가 통째 붙었다. 참 = 담았다. */
function _copyGridImgLineAsAsset() {
  const g = document.querySelector('#canvas .grid-block.selected');
  if (!g || !window.grdIsSoleSelected?.(g)) return false;
  const sel = window.grdGetLineSel?.(g) || [];
  if (sel.length !== 1 || sel[0].np || !Number.isInteger(sel[0].li)) return false;
  let line;
  try { line = window.getGridModel(g).cells[sel[0].r][sel[0].c].lines[sel[0].li]; } catch (_) { return false; }
  if (line?.type !== 'image' || !line.imgSrc || typeof window.makeAssetBlock !== 'function') return false;
  const { row, block } = window.makeAssetBlock();
  window.setAssetImageFromSrc?.(block, line.imgSrc);
  /* ★t13G-01 ②(현빈 261122) — 섹션에 붙인 에셋이 정방형으로 들어갔다(makeAssetBlock 기본 크기) ⇒ 그림 «원래 비율»을 실어 두고
     붙인 뒤(_bindPastedEl) 실제 폭에 맞춰 높이를 세운다. 비율 = 그리드에 이미 그려진 그 그림의 natural 크기(같은 src). */
  const _im = g.querySelector(`.grd-img-frame[data-r="${sel[0].r}"][data-c="${sel[0].c}"][data-line="${sel[0].li}"] img`) || [...g.querySelectorAll('img')].find((x) => x.getAttribute('src') === line.imgSrc);
  if (_im && _im.naturalWidth > 0 && _im.naturalHeight > 0) block.dataset.pasteRatio = (_im.naturalHeight / _im.naturalWidth).toFixed(5);
  clipboard = { type: 'block', html: row.outerHTML };
  /* 줄 클립도 «같이» 든다(티켓⑤ 그리드 줄 복사 무변) — ⌘V 가 자리로 가른다: 그리드 줄 선택 = grdPasteLines(그림 줄) · 그 밖 = 에셋. OS 선언·토스트도 그쪽. */
  if (!window.grdCopySelectedLines?.()) claimInternalClipboard('고디터 그림 1개');
  return true;
}
/* ★t13G-01 ③(미카사 재현 261123) — 메뉴 «편집›복사/붙여넣기»(Electron role copy/paste)는 keydown 없이 «네이티브 copy/paste 사건»만 쏜다
   ⇒ 옛 판은 그 사건을 아무도 안 받아 클립보드 빈 값 · 붙여넣기 무변이었다. 키 길(⌘C/⌘V keydown)과 «같은 함수 한 벌»을 두 길이 부른다.
   키 길도 네이티브 사건을 뒤따라 쏘므로(메뉴 accelerator) — 방금 keydown 이 했으면(_keyCopyAt/_keyPasteAt 500ms) 사건 쪽은 건너뛴다.
   글 고침·입력칸·글 선택(네이티브 글 복사)은 손 안 댐. */
let _keyCopyAt = 0, _keyPasteAt = 0, _keyCutAt = 0;
function _appCopy() {
  if (window.frameGridCopyRow?.()) return;   // #277 — 새 그리드 행 머리띠 고름 = 행 복사(frame-grid.js)
  if (window.frameGridCopyCells?.()) return;   // 프레임 그리드 칸 범위(frame-grid.js · P2 B4b) — 칸만 골라졌을 때만 참(9470 · C7c merge 로 옮겨 심음)
  if (window.cvbCopyCards?.()) return;   // 0.9.14 카드 C3 — 고른 카드가 있을 때만 참(canvas-block.js · TSV + 장 사본)
  if (window.grdCopyRange?.()) return;   // ★t3-04 U2b — 칸 범위가 있을 때만 참(prop-grid.js)
  if (window.tblCopyRange?.()) return;   // 0.9.14 표 S2 — 표 본문 칸 범위가 있을 때만 참(table-cell-select.js · TSV)
  if (window.cmpCopyRange?.()) return;   // 0.9.14 비교 M2 — 고른 비교 칸이 있을 때만 참(comparison-block.js · TSV)
  if (_copyGridImgLineAsAsset()) return;   // ★t13A-01 — 그림 줄 하나 = 에셋 클립 + 줄 클립
  if (window.grdCopySelectedLines?.()) return;
  copySelected();
  _markImgEditCopy();
  window.frameGridNoteCellCopy?.();   // #253 — 새 그리드 칸 고름이면 칸 사본도(섹션에 붙이면 칸 통째 프레임 · frame-grid.js)
}
/* ★157 t13D-06 마감 ◑(지디 261125 · 아이맥 GRADE-0913close-4 CUT · 판 dev 1cd189937) — 메뉴 «편집›오려두기»(Electron role cut = 네이티브 cut 사건만)가 캔버스 블럭에서 무반응
   (받는 곳 0 — 위 copy/paste 만 살렸다). ⌘X 키 길과 «같은 함수 한 벌»: 잘라내기 = 복사 + 지우기(deleteSelectedFromCanvas isCut · ⌘Z 한 칸 = 키 길과 같음).
   양보(스크래치 아이템 · 칸 범위)는 두 길이 각자 먼저 묻는다(키 길 = keydown 자리 · 메뉴 길 = cut 처리기). */
function _appCut() {
  if (window.frameGridCopyRow?.({ cut: true })) return;   // #277 — 행 머리띠 고름 = 행 잘라내기(복사 + 그 행 지움 · ⌘Z 한 칸)
  if (!_copyGridImgLineAsAsset()) copySelected();   // ★t13A-01 — 그림 줄이면 그림만 담고, 지우기는 아래 줄 지우기 그대로
  deleteSelectedFromCanvas({ isCut: true });   // [#16-DEL] ⌘X=이동 ⇒ ⛔스크래치를 안 건드린다
}
function _appPaste(e) {
  if (window.frameGridPasteCells?.()) return;   // 프레임 그리드 칸 범위 클립이 최신 + 칸 하나 골랐을 때만 참(frame-grid.js · P2 B4b · C7c merge 로 옮겨 심음)
  if (window.grdPasteRange?.(e)) return;   // ★t3-04 U2b — 범위 클립이 최신일 때만 참(prop-grid.js · e = 맥 Control+v 무장 0 판정)
  if (window.grdPasteLines?.()) return;
  /* ★누가 최신인지는 여기(keydown)서 못 정한다 — OS 클립보드 «내용»은 뒤따르는 paste 이벤트에만 실려 온다.
     그래서 언제나 paste 이벤트에 양보하고(scratch-pad 가 clipboardPrefersInternal 로 가른다),
     그쪽이 이미지를 안 받았을 때만 고디터 안 붙여넣기를 한다. (옛 판: 시각만 보고 여기서 바로 붙였다) */
  setTimeout(() => {
    if (window._scratchJustHandledPaste) { window._scratchJustHandledPaste = false; return; }
    pasteClipboard();
  }, 30);
}
const _nativeClipSkip = () => {
  const t = document.activeElement;
  if (document.querySelector('.text-block.editing')) return true;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return true;
  const ws = window.getSelection?.(); if (ws && !ws.isCollapsed && String(ws).trim()) return true;   // 글을 골라 둔 복사 = 네이티브 글 복사
  return false;
};
document.addEventListener('copy', (e) => {
  if (e.defaultPrevented || Date.now() - _keyCopyAt < 500 || _nativeClipSkip()) return;
  if (!document.querySelector('#canvas .selected')) return;
  e.preventDefault();
  _appCopy();
});
document.addEventListener('cut', (e) => {   // ★157 — 메뉴 «편집›오려두기» · ⌘X 키 길이 방금 했으면 건너뜀(그 keydown 이 preventDefault 라 대개 안 온다 · copy 와 같은 잣대)
  if (e.defaultPrevented || Date.now() - _keyCutAt < 500 || _nativeClipSkip()) return;
  if (window.scratchCutSelected?.()) { e.preventDefault(); return; }   // 스크래치 아이템이면 그쪽(키 길과 같은 양보)
  if (!document.querySelector('#canvas .selected')) return;
  if (window.grdRangeBlocksKey?.({ key: 'x', metaKey: true, shiftKey: false, preventDefault: () => e.preventDefault() })) return;   // 칸 범위가 살아 있으면 삼키고 알림 — 그리드 통째 지움 막기(키 길과 같음)
  e.preventDefault();
  _appCut();
});
/* 141 FIGMA-CLIPBOARD-PASTE-01 ③ — Figma ⌘C(text/html 의 (figma) 덩어리)를 새 섹션으로. 클립보드 «내용»은 paste 사건에만 오므로 여기서 가른다.
   겹침 잣대 = 스크래치 그림과 같음(clipboardPrefersInternal — OS 글이 내가 쓴 그대로면 고디터 안 복사가 이김) · (figma) 없으면 손 0.
   가로채면 keydown 쪽 _appPaste 의 pasteClipboard 를 _scratchJustHandledPaste 로 막는다(scratch-pad 와 같은 깃발). */
/* 141 — 사건을 잡는 건 «(figma)…(/figma) 꼴» + 고디터 안 복사가 최신 아님일 때(꼴만 동기로 본다 · indexOf).
   해독은 Worker(시간 제한 · 141 셋째 리뷰) — 실패·시간 넘음 = «못 읽었어요» 알림만(붙여넣기 0 · 지디 «preventDefault 뒤 실패 = 토스트만» 받아들임).
   섹션 수 상한(FRAME_MAX) 을 넘으면 앞에서부터만 넣고 알림 — 저장(triggerAutoSave)되기 «전»에 거른다. */
let _figClip = null;
let _figBusy = false;   // 넷째 리뷰 P2 — 붙여넣기 한 번에 Worker 하나(돌고 있으면 새 ⌘V 는 삼키고 무시 · 각 Worker 가 64MB 까지 잡을 수 있음)
import('./io/figma-clipboard.js').then((m) => { _figClip = m; }).catch((err) => console.warn('[figma-paste] 모듈', err));
document.addEventListener('paste', (e) => {
  if (e.defaultPrevented || _nativeClipSkip() || !_figClip) return;
  const html = e.clipboardData?.getData?.('text/html') || '';
  if (!_figClip.hasFigmaBlock(html) || clipboardPrefersInternal(e)) return;
  e.preventDefault();
  window._scratchJustHandledPaste = true;
  setTimeout(() => { window._scratchJustHandledPaste = false; }, 100);
  if (_figBusy) return;
  _figBusy = true;
  const after = getSelectedSection();
  Promise.all([_figClip.decodeFigmaInWorker(html), import('./io/import-figma-json.js')]).finally(() => { _figBusy = false; }).then(([out, ij]) => {
    window.ensureHistoryCheckpoint?.('붙여넣기 전');
    ij.importFigmaFrames(out.frames, null, { after, preserveHistory: true });
    const notes = [];
    if (out.framesDropped) notes.push(`프레임 ${out.frames.length + out.framesDropped}개 중 앞 ${out.frames.length}개만 넣었어요`);
    if (out.blocksDropped) notes.push(`블럭 ${out.blocksDropped}개는 너무 많아 뺐어요`);
    if (out.missingImages) notes.push(`그림 ${out.missingImages}개는 클립보드에 안 실렸어요 — Figma 에서 내보내 넣어 주세요`);
    if (out.approxPaints) notes.push(`칠 ${out.approxPaints}개는 고디터에 없는 그라데이션(원뿔·다이아몬드)이라 첫 색으로 바꿨어요`);   // 313
    if (out.approxShapes) notes.push(`다각형 ${out.approxShapes}개는 고디터 다각형(삼각형)으로 넣었어요`);   // 313 — 변 수 키 없음
    if (notes.length) window.showToast?.(notes.join(' · '));
  }).catch((err) => { console.warn('[figma-paste]', err); window.showToast?.('Figma 데이터를 못 읽었어요'); });
});
document.addEventListener('paste', (e) => {
  if (Date.now() - _keyPasteAt < 500 || _nativeClipSkip()) return;
  /* 다른 처리기(벡터 SVG 글 · 스크래치 이미지 등)가 이 사건을 «먹었으면» 고디터 붙여넣기를 덧붙이지 않는다 — 한 틱 뒤에 본다(듣는 순서 무관) */
  setTimeout(() => { if (e.defaultPrevented) return; _appPaste(e); }, 0);
});
function pasteClipboard() {
  const _dup = _copyForDuplicate; _copyForDuplicate = false;
  if (!clipboard) { window.showToast?.('복사한 것이 없어요'); return; }
  if (clipboard.type === 'img-edit') { _pasteImgEditToScratch(clipboard); return; }
  /* ★0918r2 T-058 — 붙여넣으면 선택이 «블럭 단위»로 바뀐다(사본이 selected 로 들어와 원본과 함께 잡힌다).
     그리드 줄 선택(활성줄+마커)을 남기면 [원본(줄)+사본] 상태의 ⌫ 가 원본의 줄로 샜다. */
  window.grdDropLineSelection?.(canvasEl);
  // 현재 DOM 상태가 마지막 히스토리와 다르면 체크포인트 저장
  // (block-factory.js가 push-before라서 최신 N개 블록 상태가 히스토리에 없는 경우 대비)
  window.ensureHistoryCheckpoint?.('붙여넣기 전');

  const _t = _pasteTarget(_dup);
  if (clipboard.frames) { _pastePickedFrames(_t); return; }

  if (clipboard.type === 'multi-block') {
    const sec = getSelectedSection() || _pickVisibleSection() || document.querySelector('.section-block:last-child');
    if (!sec) { window.showNoSelectionHint?.(); return; }
    /* ★기준점 = «마지막» 선택 블록 뒤.
     * insertAfterSelected 는 document.querySelector 로 «첫» 선택을 잡는다(drag-utils.js:174).
     * 그러면 A 뒤에 A' 가 들어가고 그 뒤에 B' 가 붙어 A A' B' B = «AABB» 가 된다.
     * 사용자가 기대하는 건 원본 묶음 «뒤»에 사본 묶음이 붙는 A B A' B' = «ABAB» 다. */
    let anchor = null;
    {
      const sels = [...document.querySelectorAll(MULTI_SEL)].filter(e => e.closest('.section-block') === sec);
      const last = sels[sels.length - 1];
      if (last) {
        /* ★행이 «통째로» 선택된 경우에만 행 뒤에 붙인다.
         * 선택·비선택이 섞인 행에서 행을 기준으로 삼으면 사본이 행 «밖»(.section-inner 직계)에
         * 떨어진다 — 실기에서 재현됐다. 섞인 행이면 «그 블록» 뒤가 맞다. */
        const _lastRow = last.closest('.row');
        anchor = last.classList.contains('gap-block')
          ? last
          : (last.closest('.frame-block[data-text-frame]')
             || ((_lastRow && _isRowFullySelected(_lastRow, ALL_TYPES_SEL)) ? _lastRow : last));
        // ★마지막 선택이 도형이면 앵커는 그 «래퍼(또는 row)» — shape-block.after() 는 래퍼 «안»이다(0918 A안)
        anchor = anchorUnitOf(anchor);
        if (!anchor.parentElement) anchor = null;   // 떨어져 나간 노드면 폴백
      }
    }
    let lastEl = null;
    const _pastedRoots = [];
    clipboard.items.forEach(item => {
      const temp = document.createElement('div');
      temp.innerHTML = _clipSan(item.html);   // OTHER-SINKS-01
      const el = temp.firstElementChild;
      if (!el) return;
      // banner 내부 출처면 같은 banner 안에 복제
      const banner = _pasteIntoSourceBanner(el, item.sourceBannerId);
      if (banner) {
        _bindPastedEl(el);
        lastEl = el;
        _pastedRoots.push(el);
        return;
      }
      _pastedRoots.push(el);
      /* ★1020t1b — 그라데이션은 섹션 직속 오버레이로(아래 단건 갈래와 같은 도우미). lastEl 사슬엔 안 끼운다 —
         끼우면 다음 «흐름» 항목이 lastEl.after 로 섹션 직속에 샌다. */
      if (el.classList.contains('gradient-block')) { _pasteGradientIntoSection(el, sec); return; }
      if (lastEl) {
        lastEl.after(el);
        if (_t?.into) window.settleRowInFreeFrame?.(_t.into, el, 'stack');   // 1109t1C1 — 자유 프레임 안 끝이면 둘째부터도 좌표 단위로(스택이면 거짓으로 빠진다)
      } else {
        const pasteHasSS = el.classList.contains('frame-block') || !!el.querySelector('.frame-block');
        const savedActiveSS = window._activeFrame;
        if (pasteHasSS) window._activeFrame = null;
        if (anchor) anchor.after(el); else _putIn(_t, sec, el);   // 키보드 입구: 밖에서 고른 맨 위 프레임 → 그 안 끝(⌘V 만 · g·⌘D 는 다음 자리 F1) · 섹션만 고름 → 섹션 끝(1109t1C1)
        if (pasteHasSS) window._activeFrame = savedActiveSS;
      }
      window.followHostFrameHAlign?.(el);   // ★E135 — 정렬을 준 스택 프레임 안에 붙었으면 그 정렬(frame-geometry.js ⑤)
      _bindPastedEl(el);
      _normalizePastedAbsolute(el);
      lastEl = el;
    });
    _keepOnlyPastedSelected(_pastedRoots);
    window.buildLayerPanel();
    _panelFollowsPasted(_pastedRoots);   // ★t4-12 — 패널도 사본으로(2개 이상이면 페이지)
    pushHistory('붙여넣기');
    return;
  }

  const temp = document.createElement('div');
  temp.innerHTML = _clipSan(clipboard.html);   // OTHER-SINKS-01 · ★multi-section 은 html 이 없다(items 로 온다)
  const el = temp.firstElementChild;
  if (!el && clipboard.type !== 'multi-section') return;   // 거부·빈 조각 = 손 0(리뷰 7회차 O7-4) · multi-section 만 html 없이 아래로 간다

  /* [#16-DUP] 섹션 붙여넣기가 만든 «스크래치 사본» 결과 — 꼬리의 pushHistory 에 sideEffects 로 싣는다.
     복제가 0건이면 null 이고 그 경우 이 경로는 오늘과 동작이 «같다». */
  let _spl = null;

  /* ★C④(2026-10-09) 섹션 «여러 개» — 단건과 ★같은 한 벌(_insertPastedSection)을 돈다.
   *   ★기준점 = «마지막» 고른 섹션 뒤. 그러면 A B C A' B' C' 가 된다 — 위 multi-block 갈래가
   *     같은 까닭으로 고른 규약(「AABB 가 아니라 ABAB」)과 맞춘다. 사본은 앞 사본 뒤에 이어 붙인다.
   *   ⛔여기서 «따로» 꼬리(buildLayerPanel·pushHistory·__spLinkRerender)를 만들지 마라 —
   *     1차 구현이 그랬고, 꼬리가 둘이 되는 순간 tests/unit/scratch-paste-dup.test.js 의
   *     T-U1-11(「재렌더는 꼬리 pushHistory «뒤»」)이 «첫 재렌더 vs 마지막 pushHistory»를 재므로
   *     빨개진다. 그 검사가 맞다 — 꼬리가 둘이면 어느 쪽이 규약을 지키는지 기계가 못 센다.
   *     ⇒ _spl 에 실어 «아래 하나뿐인 꼬리»로 흘려보낸다.
   *   ★sideEffects 는 묶어 하나로 — 섹션마다 스크래치 사본이 생길 수 있고 꼬리 pushHistory 는
   *     «하나»만 받는다. ⌘Z 한 번이 전부를 되돌려야 한다. */
  if (clipboard.type === 'multi-section') {
    const selSecs = [...document.querySelectorAll('#canvas .section-block.selected')];
    let anchor = selSecs[selSecs.length - 1] || _pickVisibleSection() || null;
    const _fx = [];
    clipboard.items.forEach(item => {
      const t = document.createElement('div');
      t.innerHTML = _clipSan(item.html);   // OTHER-SINKS-01
      const secEl = t.firstElementChild;
      if (!secEl) return;
      const r = _insertPastedSection(secEl, anchor);
      anchor = r.el;
      if (r.spl?.sideEffects) _fx.push(r.spl.sideEffects);
    });
    if (_fx.length) {
      _spl = { sideEffects: {
        onUndo: () => _fx.forEach(f => { try { f.onUndo?.(); } catch (e) { console.warn('[paste] onUndo err:', e); } }),
        onRedo: () => _fx.forEach(f => { try { f.onRedo?.(); } catch (e) { console.warn('[paste] onRedo err:', e); } }),
      } };
    }
  } else if (clipboard.type === 'section') {
    const r = _insertPastedSection(el, getSelectedSection() || _pickVisibleSection());
    _spl = r.spl;
  } else if (clipboard.freeLayout) {
    /* free-layout 프레임 내 블록 붙여넣기 — 묶음(_pastePickedFrames)과 같은 자리 규칙(현빈 FRAME-GROUP-PASTE-TARGET-RULE-01 「선택된 곳에 붙여넣기」).
       ★2026-11-10 현빈 «진입 기반 일관»으로 FRAME-GROUP-PASTE-TARGET-RULE-01 의 이 칸 갱신(옛: 다른 자유 프레임 밖에서 클릭 = 안 → 새: 다음 자리 · «안»은 들어간 뒤 · 1109t1C1 ⑴ 제거).
       들어간 프레임(아무것도 안 고름)이면 그 안 끝(1109t1C1 ㉢ · 자유면 좌표째 · 스택이면 흐름) · 프레임을 «밖에서» 오브젝트로 골랐으면 그 다음 자리(1109t1C1 ⑵ · ⑴ 특례 제거 261110 — 맨 위도) · 섹션만 고름·다른 섹션이면 그 섹션 끝 · 안 골랐으면 원래 부모 안 원본 옆 +20.
       duplicateSelected의 freeLayout 분기 미러. */
    // ★세 후보 모두 resolveInsertFrame 을 통과 — 도형 래퍼(역시 data-free-layout)는 대상이 아니다(0918 A안)
    const _flFrame = (f) => { const r = resolveInsertFrame(f || null); return r?.dataset?.freeLayout ? r : null; };
    const _srcFrame = clipboard.sourceFrameId ? document.getElementById(clipboard.sourceFrameId) : null;
    const _selFrames = [...document.querySelectorAll('#canvas .frame-block.selected:not([data-text-frame])')].filter(f => !isShapeFrame(f));
    const _picked = _selFrames.filter(f => !_selFrames.some(o => o !== f && f.contains(o))).pop() || null;
    const _selSec = getSelectedSection();
    const _otherSec = _t?.sec || (!_picked && _srcFrame && _selSec && _selSec !== _srcFrame.closest('.section-block'));   // 1109t1C1 ㉣ — 섹션만 골랐으면 같은 섹션이어도 그 끝
    const _nestObj = !_t && _picked && window.frameSelectedAsObject(null) === _picked;   // 1109t1C1 ⑵ — 프레임을 «밖에서» 오브젝트로 골랐으면 안이 아니라 그 다음 자리(묶음·흐름 갈래와 같게) · ⑴ 특례 제거(261110) — 맨 위 프레임도 같다(안 끝은 들어갔을 때만 = _t.into)
    const frame = (_otherSec || _nestObj) ? null : _t?.into ? _flFrame(_t.into) : (_picked ? _flFrame(_picked) : (_flFrame(_srcFrame) || _flFrame(window._activeFrame)));
    if (!frame) {
      // 대상 프레임 못 찾음 → 스택 프레임(㉡㉢)이면 그 안 끝 흐름 · 아니면 일반 경로 폴백(섹션 끝에 삽입)
      const sec = getSelectedSection() || _pickVisibleSection() || document.querySelector('.section-block:last-child');
      if (_t?.into) { _t.into.appendChild(el); window.followHostFrameHAlign?.(el); }
      else if (_nestObj) insertAfterSelectedAsSibling(sec, el);
      else if (sec) insertAfterSelected(sec, el);
      const _fx0 = parseInt(el.style.left) || 0, _fy0 = parseInt(el.style.top) || 0;   // #300 ⓑ — 출처 자유 프레임 안 x,y
      if (el.isConnected) { _bindPastedEl(el); _normalizePastedAbsolute(el); if (_nestObj) _stepPastedFreeChild(el); else if (_otherSec && !_t?.into && !_dup) _floatPastedAt(el, _fx0, _fy0); _keepOnlyPastedSelected([el]); }
    } else {
      /* ★216 — id 재발급(genId · actorId · 접두사 보존)·다시 묶기·다시 그리기는 아래 appendChild 뒤 _bindPastedEl(el) 한 문이 한다(손 절반 걷음). */
      const ox = parseInt(el.style.left || '0'), oy = parseInt(el.style.top || '0');
      // 원래 부모면 원본 옆 +20px. 고른 프레임이 지금 화면에 보이면 뷰포트 중앙(frame-local)에, 안 보이면 원본 위치 +20px.
      const vp = frame === _flFrame(_srcFrame) ? null : _viewportCenterInContainerLocal(frame);
      // ★자리는 «붙인 뒤» — 사본의 실제 크기를 재야 (중앙 − 크기/2)를 구하고 프레임 안으로 넣을 수 있다(F2). 여기는 임시 자리.
      el.style.left = (ox + 20) + 'px'; el.style.top = (oy + 20) + 'px';
      frame.appendChild(el);
      /* ★216(PASTE-FREE-FRAME-SKIPS-SHARED-BINDPASTED-01 · bind-list:PASTE_FREE_FRAME 걷음) — 공용 붙여넣기 문을 지난다:
         id 재발급(genId) · migrateGridIdentity · 프레임·블록 bindBlock · rerenderTree(다시 그리기) · bindStickerSelect · bindGradientSelect · syncAutoGridWidth.
         ⚰️옛 꼴은 그 절반(genId id + _ALL bindBlock 손 명부(joker 빠짐) + 프레임)만 베껴 다시 그리기·스티커·그라데가 빠졌다(191 ⌘D 갈래와 같은 병). */
      _bindPastedEl(el);
      el._dragBound = false;
      /* ★F2 (현빈 proj_1790917712926 · 그리드 ⌘C⌘V) — 옛 판은 «화면 가운데»를 사본의 왼쪽 위 모서리로 썼다(크기 절반을 안 빼고 · 클램프 없음)
       *   ⇒ 764 폭 그리드가 프레임 밖 +382 로 넘쳤다. 이제 (중앙 − 크기/2) → clampChildIntoFrame(드래그 클램프와 같은 함수) → 같은 자리면 20px 계단. */
      const _fw = el.offsetWidth || 0, _fh = el.offsetHeight || 0;
      const _c = clampChildIntoFrame(vp ? vp.x - _fw / 2 : ox + 20, vp ? vp.y - _fh / 2 : oy + 20, _fw, _fh, frame.clientWidth, frame.clientHeight);
      const _absPos = (c) => (c.style && c.style.position === 'absolute') ? { x: parseInt(c.style.left) || 0, y: parseInt(c.style.top) || 0 } : null;
      // #408 ① — 옛 .grid-block(F2 · 프레임 아닌 absolute 그리드)은 #300 «원 x,y» 밖 = 새 그리드 frame-block 과 같은 +20 계단(FRAME-SINGLE-DUP-OVERLAPS-ORIGINAL-01)
      const { x: nx, y: ny } = (!_dup && !el.classList.contains('grid-block')) ? _pastePos(frame, el, ox, oy, _absPos) : _placePastedOverlay(frame, el, _c.left, _c.top, _absPos);   // #300 한 규칙
      el.style.left = nx + 'px'; el.style.top = ny + 'px';
      el.dataset.offsetX = String(nx); el.dataset.offsetY = String(ny);
      deselectAll();
      const cb = el.querySelector('.text-block, .shape-block, .asset-block') || el;
      cb.classList.add('selected');
      frame.closest('.section-block')?.classList.add('selected');
    }
  } else {
    // banner 내부 출처면 같은 banner 안에 복제
    const banner = _pasteIntoSourceBanner(el, clipboard.sourceBannerId);
    if (banner) {
      _bindPastedEl(el);
    } else if (el.classList.contains('sticker-block')) {
      // 스티커: section 안에 absolute로 +20px 오프셋해 추가
      const sec = getSelectedSection() || _pickVisibleSection() || document.querySelector('.section-block:last-child');
      if (!sec) { window.showNoSelectionHint?.(); return; }
      // 스티커: section 안에 absolute로 배치 — section이 화면에 보이면 뷰포트 중앙(section-local),
      // 안 보이면 기존처럼 원본 위치 +20px 오프셋.
      const curX = parseInt(el.dataset.x) || parseInt(el.style.left) || 0;
      const curY = parseInt(el.dataset.y) || parseInt(el.style.top) || 0;
      const vp = _viewportCenterInContainerLocal(sec);
      sec.appendChild(el);
      // ID 재생성 (기존 _bindPastedEl이 처리)
      _bindPastedEl(el);
      /* ★W2D-06(현빈 「스티커를 붙여넣으면 섹션 높이 밖에 놓인다」) — 옛 판은 vp 를 그대로 dataset.x/y 에 썼다(클램프 0 · 크기 절반 안 뺌).
       *   섹션이 짧고 화면 위쪽에 있으면 «뷰포트 중앙»이 섹션 높이를 넘는다 — 오버레이 갈래가 2026-09-20 에 고친 바로 그 병(_placePastedOverlay 머리말).
       *   ⇒ 프레임 갈래(F2)와 같은 꼴: (중앙 − 크기/2) → _placePastedOverlay(섹션 clientWidth/Height 안 · 같은 자리면 20px 계단). 새 식 0.
       *   크기는 _bindPastedEl 이 이미 renderStickerBlock 을 부른 뒤라 잴 수 있다. 계단 판정은 «다른 스티커의 dataset.x/y»로 한다.
       *   ⚠️선 스티커(highlightB·arrow)는 dataset.x/y 가 아니라 x1/y1/x2/y2 로 그려서 이 자리를 안 따른다 — 옛 판과 같다(별건). */
      const _sw = el.offsetWidth || 0, _sh = el.offsetHeight || 0;
      const _stkPos = (c) => (c.classList && c.classList.contains('sticker-block'))
        ? { x: parseInt(c.dataset.x) || 0, y: parseInt(c.dataset.y) || 0 } : null;
      const { x: nx, y: ny } = _placePastedOverlay(sec, el, vp ? vp.x - _sw / 2 : curX + 20, vp ? vp.y - _sh / 2 : curY + 20, _stkPos);
      el.dataset.x = String(nx);
      el.dataset.y = String(ny);
      window.renderStickerBlock?.(el);
      window.bindStickerSelect?.(el);
    } else if (el.classList.contains('gradient-block')) {
      // ★1020t1b — 그라데이션: 섹션 직속 absolute 오버레이(⌘D 도 copySelected+pasteClipboard 로 여기를 지난다)
      const sec = getSelectedSection() || _pickVisibleSection() || document.querySelector('.section-block:last-child');
      if (!sec) { window.showNoSelectionHint?.(); return; }
      _pasteGradientIntoSection(el, sec);
    } else if (el.dataset.overlayBlock === 'true') {
      /* ★오버레이(플로팅) — 스티커와 같은 취급: section 밑에 absolute로 직접 붙인다.
       * 아래 일반 경로(_normalizePastedAbsolute)를 태우면 absolute가 통째로 벗겨진다
       * (2026-09-15 적대적 QA 발견 → 이 분기 신설).
       * ★2026-09-20 — textFrame 하드코딩을 뺐다(도형 래퍼·에셋도 같은 속성으로 뜬다). */
      const sec = getSelectedSection() || _pickVisibleSection() || document.querySelector('.section-block:last-child');
      if (!sec) { window.showNoSelectionHint?.(); return; }
      /* ★t13D-06 — «들어간» 프레임(_pasteTarget into)에 붙이면 = 그 프레임 안 오버레이(주인 = overlay-float.js floatHostOf) ·
         자리 = 그 프레임 기준 화면 가운데 → 프레임 상자 안(_placePastedOverlay 가 그릇 clientWidth/Height 로 죈다 · 섹션 갈래와 같은 산식) ·
         해제 자리 = 이 프레임 맨 앞. 들어간 프레임이 없으면 옛 그대로 섹션. */
      /* ★165 PASTE-WITH-CHILD-SELECTED-GOES-TO-SECTION-01(미카사 21판 · 지디 261130) — 안 들어갔어도 «고른 것의 부모 프레임» 안에 붙인다(1109t1C1 ㉠ «다음 자리 = 같은 프레임»과 같은 뜻 · Figma 꼴).
         옛: 떠 있는 것만 들어간 프레임(_t.into)이 없으면 섹션으로 갔다 — 흐름 블럭 갈래는 이미 고른 것의 프레임을 따른다(frame-paste-target-c1).
         부모 = 가장 깊은 고른 것에서 위로 첫 일반 프레임(글 프레임·도형 래퍼·그룹 틀은 주인 아님 · floatHostOf 와 같은 잣대) · 섹션만 골랐으면 _t.sec 라 옛 그대로 섹션. */
      const _selHost = (!_t && (() => {
        const sels = [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block') && !e.querySelector('.selected'));
        const leaf = sels.pop(); if (!leaf || !sec.contains(leaf)) return null;
        let f = leaf.parentElement?.closest('.frame-block');
        while (f && (f.dataset.textFrame === 'true' || isShapeFrame(f) || f.dataset.group === 'true')) f = f.parentElement?.closest('.frame-block');
        return f && sec.contains(f) ? f : null;
      })()) || null;
      const box = _t?.into || _selHost || sec;
      const curX = parseInt(el.style.left) || 0;
      const curY = parseInt(el.style.top) || 0;
      const vp = _viewportCenterInContainerLocal(box);
      const rawX = vp ? Math.round(vp.x) : curX + 20;
      const rawY = vp ? Math.round(vp.y) : curY + 20;
      box.appendChild(el);
      _bindPastedEl(el);
      // ★자리 계산은 «붙인 뒤» — 사본의 실제 크기와 섹션 상자를 재야 한다(_placePastedOverlay).
      const { x: nx, y: ny } = !_dup ? _pastePos(box, el, curX, curY) : _placePastedOverlay(box, el, rawX, rawY);   // #300 한 규칙 · ⌘D(_dup) 는 옛 길
      el.style.left = nx + 'px'; el.style.top = ny + 'px';
      el.dataset.offsetX = String(nx); el.dataset.offsetY = String(ny);
      // 복귀정보는 원본 것을 그대로 물려받으면 안 된다(원본 부모에 잘못 꽂힌다) —
      // 지워서 exitOverlay의 기존 폴백(섹션 맨 앞)을 타게 한다. (t13D-06 — 프레임에 붙였으면 그 프레임 맨 앞)
      delete el.dataset.overlayReturnParent;
      delete el.dataset.overlayReturnAfter;
      delete el.dataset.overlayReturnRow; delete el.dataset.overlayReturnSeq;   // 225행 — 원본의 행 껍데기도 물려받지 않는다
      if (box !== sec && box.id) { el.dataset.overlayReturnParent = box.id; el.dataset.overlayReturnAfter = ''; }
      deselectAll();
      // 선택 대상 = 안쪽 콘텐츠 블록(텍스트/도형) 또는 자기 자신(에셋). 이름 목록이 아니라
      // 「래퍼면 안쪽 블록」이라는 구조로 집는다.
      (el.querySelector('.text-block, .shape-block') || el).classList.add('selected');
      sec.classList.add('selected');
    } else {
      const sec = getSelectedSection() || _pickVisibleSection() || document.querySelector('.section-block:last-child');
      if (!sec) { window.showNoSelectionHint?.(); return; }
      const pasteHasSS = el.classList.contains('frame-block') || !!el.querySelector('.frame-block');
      const savedActiveSS = window._activeFrame;
      const wasAbs = el.style.position === 'absolute';   // 넣는 문이 세운 좌표(settleRowInFreeFrame)는 원본 자리가 아니다
      if (pasteHasSS) window._activeFrame = null;
      _putIn(_t, sec, el);   // 키보드 입구: 밖에서 고른 맨 위 프레임 → 그 안 끝(⌘V 만 · g·⌘D 는 다음 자리 F1) · 섹션만 고름 → 섹션 끝(1109t1C1)
      if (pasteHasSS) window._activeFrame = savedActiveSS;
      window.followHostFrameHAlign?.(el);   // ★E135
      _bindPastedEl(el);
      _normalizePastedAbsolute(el);
      if (wasAbs) _stepPastedFreeChild(el);
      if (clipboard.srcId) clipboard.srcId = el.querySelector?.('.frame-block.selected')?.id || (el.matches('.frame-block') ? el.id : clipboard.srcId);   // ⌘V⌘V 가 막 붙인 사본 «안»으로 안 든다
      _keepOnlyPastedSelected([el]);
    }
  }
  window.buildLayerPanel();
  // ★t4-12 — 블럭 갈래(흐름·배너·스티커·자유프레임·오버레이)는 패널도 사본으로. 섹션 갈래는 오늘 그대로.
  if (clipboard.type !== 'section' && clipboard.type !== 'multi-section') _panelFollowsPasted([el]);
  /* [#16-DUP] 스크래치 사본은 «캔버스 밖»(ScratchPadDB) 이라 캔버스 스냅샷이 못 되돌린다 —
     onUndo=사본 제거 / onRedo=id 그대로 복원. 복제 0건이면 null 이라 오늘과 같다. */
  pushHistory('붙여넣기', _spl?.sideEffects || null);
  /* [#16-DUP] _installFollow 의 MutationObserver 는 #canvas-scaler 를 childList «만»(subtree 아님)
     보므로 #canvas 안에 섹션이 들어와도 안 터진다 ⇒ 붙여넣기 뒤 한 번 직접 다시 그린다.
     (링크가 0건이면 _applyFollow/_drawEdges 가 곧바로 빠져나간다.) */
  window.__spLinkRerender?.();
}

// Option 키 독립 추적 (Korean IME가 altKey를 먹어버리는 문제 대응)
window._optionKeyHeld = false;
document.addEventListener('keydown', e => { if (e.code === 'AltLeft' || e.code === 'AltRight') window._optionKeyHeld = true; }, true);
/* 76행 t13B-03 리뷰3 ④ — 자르는 프레임은 스크롤되지 않는다(FigCraft: 편집 문서엔 스크롤 오프셋 없음 · crates/doc/src/node.rs:492-494 · 스크롤은 present 전용 crates/doc/src/proto.rs:828-834). CSS 는 overflow:clip(css/editor-blocks.css) · 옛 저장본·인라인 overflow:hidden 프레임은 여기서 되돌린다 */
document.addEventListener('scroll', (e) => { const t = e.target; if (t?.classList?.contains('frame-block') && (t.scrollLeft || t.scrollTop)) { t.scrollLeft = 0; t.scrollTop = 0; } }, true);
document.addEventListener('keyup',   e => { if (e.code === 'AltLeft' || e.code === 'AltRight') window._optionKeyHeld = false; }, true);
// ★ stuck 방지: Option을 누른 채 창 포커스/가시성을 잃으면(앱 전환·Spotlight·Alt-tab) keyup을 못 받아
//   _optionKeyHeld가 영구 true로 남고 → ⌘G가 ⌘⌥G(프레임 묶기)로 오라우팅돼 스크래치/블록 그룹이 안 된다.
//   포커스 이탈·창 숨김 시 해제해 재발 차단. (IME 대응 위해 flag 자체는 유지 — e.altKey는 한글IME서 신뢰불가)
window.addEventListener('blur', () => { window._optionKeyHeld = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) window._optionKeyHeld = false; });

// 갭 블록 높이 키 조정 후 keyup 시 undo 기록
document.addEventListener('keyup', e => {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;   // t13D-01 — ⇧↑↓ 는 고르기 이동(높이 안 바꿈) → 빈 이력 칸 안 쌓음
  if (document.querySelector('.gap-block.selected')) pushHistory();
});

/* #13 ⌥+a/s/d: 현재 선택 블록들을 «부모 섹션(section-inner) 기준»으로 좌/중/우 정렬(a=좌·s=중·d=우).
   (구 ⌥+숫자에서 이전 — 숫자 네임스페이스 갭/텍스트타입 충돌 회피, 현빈 지시.)
   ⌥의 기준은 항상 «블록이 속한 부모 섹션»이다(페이지/캔버스 아님).
   section-inner는 flex-direction:column이라 자식의 가로 위치는 align-self가 지배(#10 prop-text-wireup-align 참고):
   left→flex-start, center→center, right→flex-end.
   폭 100% 블록(text-block 기본 width:100%)은 align-self로 시각 변화가 없다 — 무해.
   asset/frame/shape 등 커스텀 폭(<100%) 블록에서만 실제 좌우 이동이 보인다.
   섹션 자신을 선택한 경우는 부모가 캔버스라 여기 대상 셀렉터에 안 잡힘 → no-op. 대상 0개도 no-op. */
/* 현빈 13547 · C8b 판1 실측(인텔 · A1 iconify·canvas·vector·mockup·coupon «r 눌러도 가운데 그대로») — flex 열에서 가로 auto 마진은 align-self 를 이긴다(css .icon-block 등 margin:0 auto · 쿠폰·목업 인라인).
   align-self 만으로 그 쪽에 «안 섰을 때만» 가로 마진을 그 쪽으로 쓴다(왼 = 0/auto · 가운데 = auto/auto · 오른 = auto/0) — 이미 서는 블럭 = 바이트 무변 · 부모 내용 폭보다 넓은(풀블리드 등) = 손 0.
   shortcut: 목업은 크기 바꿀 때 _centerMockup 이 margin auto 로 되돌림 — 그 블럭 정렬 유지 요청 나오면 거기서 dataset.align 을 읽게 */
function _alignByMarginIfStuck(b, dir) {
  if (dir !== 'left' && dir !== 'center' && dir !== 'right') return;   // 가로 셋만 — 아래 at() 가 그 밖(세로 t·m·b·undefined)을 가운데로 읽던 함정(지디 · S0 세로 = align-self 만)
  const p = b.parentElement; if (!p) return;
  const cs = getComputedStyle(p), pr = p.getBoundingClientRect(), z = p.offsetWidth ? pr.width / p.offsetWidth : 1;
  const L = pr.left + (p.clientLeft + parseFloat(cs.paddingLeft)) * z, R = L + (p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * z;
  const at = () => { const r = b.getBoundingClientRect(); return dir === 'left' ? Math.abs(r.left - L) <= 1 : dir === 'right' ? Math.abs(R - r.right) <= 1 : Math.abs((r.left - L) - (R - r.right)) <= 1; };
  if (at() || b.getBoundingClientRect().width >= R - L - 1) return;
  b.style.marginLeft = dir === 'left' ? '0px' : 'auto'; b.style.marginRight = dir === 'right' ? '0px' : 'auto';
}
function alignSelectedToParent(dir, only = null) {   // only = 이 블럭들만(Position 흐름 정렬 · 현빈 13547 · 패널 블럭 하나)
  /* S0-5 ⓑ(지디 판정 · 13547) — 가로 줄 부모의 세로 = align-self 만(글 길·가로 마진 길 안 탐) · 패널 흐름 정렬만 부름(only 필수) */
  const vSelf = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[dir];
  if (vSelf) { const bs = (only || []).filter((b) => b?.closest('.section-block')); if (!bs.length) return; bs.forEach((b) => { b.style.alignSelf = vSelf; }); window.pushHistory?.('부모 기준 정렬'); window.scheduleAutoSave?.(); return; }
  const val = ALIGN_SELF_OF[dir];   /* ★사상표 한 자리(js/props/prop-text-wireup-align.js) — ⛔여기 다시 적지 않는다 */
  if (!val) return;
  // 선택 집합 규약: FLOW_BLOCK_SEL_SELECTED(SSOT — 프레임 포함) + shape. 각 블록은 부모 섹션이 있어야 대상.
  // ★.frame-block.selected 는 2026-09-21(T-091)부터 SSOT 안에 있다 — 여기서 또 적으면 사본이다.
  const ALIGN_SEL = FLOW_BLOCK_SEL_SELECTED + ', .shape-block.selected';
  const blocks = (only || [...document.querySelectorAll(ALIGN_SEL)]).filter(b => b?.closest('.section-block'));
  if (!blocks.length) return; // 섹션만 선택/무선택 등 대상 없으면 no-op
  blocks.forEach(b => {   // 선택 상태(.selected)는 그대로 유지
    /* 326 덧 ①(지디 리뷰 1회차) — 글(글 블럭·글 프레임)은 흐름 정렬 문 하나로(키+자리+자유 변형 다시 그림) · 상자 없음·절대면 옛 길 */
    const tb = b.classList.contains('text-block') ? b : b.dataset.textFrame === 'true' ? b.querySelector('.text-block') : null;
    if (tb && (applyTextFlowAlign(tb, dir) || flowBoxFull(textFlowBoxOf(tb)))) return;   // 326-r4 ② 폭 꽉 참 = 아무것도 안 씀
    b.style.alignSelf = val;
    _alignByMarginIfStuck(b, dir);   // 현빈 13547 — margin auto(css·인라인)가 align-self 를 이기는 블럭(아이콘·카드·벡터·목업·쿠폰)
    window.reapplyFixedFullBleed?.(b);   // ★330 그리드 Fixed 폭(data-fb-w)은 자리를 정렬에서 읽는다 — 정렬이 바뀌면 다시(키 없으면 무동작)
  });
  document.querySelectorAll('#panel-right [data-float-align-row="flow-live"] [data-float-align]').forEach((x) => x.classList.toggle('active', x.dataset.floatAlign === dir[0]));   // 326-r4 ① Position 단추 클릭 길과 같은 갱신
  window.pushHistory?.('부모 기준 정렬');
  window.scheduleAutoSave?.();
}

/* ═══════════════════════════════════
   #8 갭 병합 (⌘M) — «연속(인접)»만 병합
   선택된 .gap-block 들을 같은 부모(section-inner/frame-block/row) 안에서
   DOM상 «바로 이웃한» 런(run)으로 묶어, 각 런의 높이를 합쳐 첫 갭에 몰고
   나머지 갭은 제거한다. 사이에 다른 블록(비선택·비갭)이 낀 갭은 다른 런.
   떨어진 선택은 각 연속 런만 병합하고 나머지는 그대로 둔다.
═══════════════════════════════════ */
/* ★「섹션을 골랐다」를 «섹션만» 골랐을 때로 좁힌다.
   블록을 클릭하면 syncSection 이 그 섹션에도 .selected 를 붙인다 — 그래서
   `.section-block.selected` 만 보면 «거의 항상 참»이고, 블록 하나 고른 사람이
   ⌘M 을 누르면 섹션이 통째로 합쳐진다(실측: 3→2).
   ⇒ 섹션 아닌 .selected 가 하나라도 있으면 「섹션을 고른 것」이 아니다. */
/* 13249 ⑤ — 끌어 고른 새 그리드 칸(.fg-cell-selected)의 호스트 · 없으면 null(frameGridPickedRange 는 null 호스트에서 던짐) */
const _fgPickHost = () => document.querySelector('#canvas .fg-cell-selected')?.parentElement || null;
/* #276 — 고른 새 그리드 칸 하나가 합친 칸(rs·cs > 1)이면 그 칸 · 아니면 null */
const _fgMergedPick = () => { const k = window._activeFrame; return k?.isConnected && k.classList.contains('selected') && window.isFrameGridCell?.(k) && ((+k.dataset.grs || 1) > 1 || (+k.dataset.gcs || 1) > 1) ? k : null; };
/* #276 덧(지디 판) — ⌘M 새 그리드 갈래가 다룰 호스트 · 고른 것 중 그 그리드 밖(호스트·칸 안도, 감싼 조상도 아닌) .selected 하나라도 있으면 = 섞어 고름 */
const _fgMixedOut = () => { const p = _fgPickHost(), h = p && window.frameGridPickedRange?.(p) ? p : _fgMergedPick()?.parentElement; return h ? [...document.querySelectorAll('#canvas .selected')].filter((el) => !h.contains(el) && !el.contains(h)) : []; };   // #276c — 섞인 «밖» 것들
const _fgMixedSel = () => _fgMixedOut().length > 0;
function _sectionOnlySelection() {
  const sec = document.querySelector('.section-block.selected');
  if (!sec) return false;
  // 섹션이 여러 개 골라져 있어도 «섹션만» 이면 합치기 대상이다(전부 합친다)
  const other = [...document.querySelectorAll('.selected')].find(el =>
    el !== document.body && !el.classList.contains('section-block') && !el.classList.contains('layer-item'));
  return !other;
}

function mergeSelectedGaps() {
  const gaps = [...document.querySelectorAll('.gap-block.selected')];
  if (gaps.length < 2) return; // 1개/무선택 → no-op

  // 부모(=section-inner/frame-block/row) 기준 그룹화. 다른 부모 = 다른 컨텍스트(타 섹션 등)
  const byParent = new Map();
  for (const g of gaps) {
    const p = g.parentElement;
    if (!p) continue;
    if (!byParent.has(p)) byParent.set(p, []);
    byParent.get(p).push(g);
  }

  let merged = false;
  let firstKept = null; // 병합 후 선택 유지할 대표 갭

  // #8 보정(현빈 실데이터) — 두 갭 «사이»에 «보이지 않는» 팬텀 블록(0높이 or display:none)이 끼면
  // 이전엔 DOM 인덱스차>1로 «비인접» 판정해 ⌘M 병합을 거부했다(예: 높이0·빈 frame-block).
  // 팬텀은 «사이»로 세지 말고 건너뛰어 인접으로 본다. 갭은 팬텀에서 제외(미선택 갭은 그대로 경계).
  const _isPhantom = (el) => !el.classList.contains('gap-block') && el.offsetHeight === 0;
  // 흡수 제거 대상 = 팬텀 중 «빈»것(텍스트·미디어·입력 없음). display:none이라도 내용 있으면 보존(데이터 손실 방지).
  const _isEmptyPhantom = (el) => _isPhantom(el)
    && !el.textContent.trim()
    && !el.querySelector('img,svg,canvas,video,input,textarea,select');

  for (const [parent, groupGaps] of byParent) {
    if (groupGaps.length < 2) continue;
    const kids = [...parent.children];
    // DOM 순서 정렬
    groupGaps.sort((a, b) => kids.indexOf(a) - kids.indexOf(b));
    // 연속(인접) 런으로 분해 — 두 갭 사이 형제가 «전부 팬텀»이면 같은 런(팬텀 건너뛰기)
    const runs = [];
    let run = [groupGaps[0]];
    for (let i = 1; i < groupGaps.length; i++) {
      const prevIdx = kids.indexOf(groupGaps[i - 1]);
      const curIdx  = kids.indexOf(groupGaps[i]);
      const between = kids.slice(prevIdx + 1, curIdx); // 두 갭 사이 형제들(빈 배열=직접 인접)
      if (between.every(_isPhantom)) {
        run.push(groupGaps[i]);
      } else {
        runs.push(run);
        run = [groupGaps[i]];
      }
    }
    runs.push(run);

    for (const r of runs) {
      if (r.length < 2) continue; // 길이 1은 병합 대상 아님(그대로 둠)
      const head = r[0], last = r[r.length - 1];
      const hi = kids.indexOf(head), li = kids.indexOf(last);
      const span = kids.slice(hi, li + 1); // head..last 포함(사이 팬텀도 포함)
      // 각 갭의 실제 렌더 높이 합산(offsetHeight = CSS/inline 반영된 실측). 팬텀은 0높이라 무영향.
      const total = r.reduce((sum, g) => sum + (g.offsetHeight || parseInt(g.style.height, 10) || 0), 0);
      head.style.height = total + 'px';
      // head 이후 span: 나머지 런 갭 제거 + 빈 0높이 팬텀 흡수 제거(지디 권장). 내용 있는 팬텀은 보존.
      for (const el of span) {
        if (el === head) continue;
        if (el.classList.contains('gap-block')) {
          el.classList.remove('selected');
          el.remove();
        } else if (_isEmptyPhantom(el)) {
          el.remove();
        }
      }
      merged = true;
      if (!firstKept) firstKept = head; // 첫 병합 런의 대표 갭
    }
  }

  if (!merged) return; // 연속 런(길이≥2)이 하나도 없으면 no-op

  window.pushHistory?.('갭 병합');
  window.scheduleAutoSave?.();
  window.buildLayerPanel?.();
  // 레이어 갱신으로 소실될 수 있는 선택 상태 복원(대표 갭 1개 유지)
  if (firstKept) firstKept.classList.add('selected');
}

/* ★T-102 — «고른 것» 찾기는 성질로. 조상(섹션·프레임)도 .selected 표식을 달기 때문에
   «가장 깊은 .selected» 이 실제로 고른 것이다. */
function _deepestCanvasSelection() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return null;
  let best = null, depth = -1;
  canvas.querySelectorAll('.selected').forEach(el => {
    let d = 0; for (let p = el; p; p = p.parentElement) d++;
    if (d > depth) { depth = d; best = el; }
  });
  return best;
}
/** el 자신부터 올라가며 «free-layout 프레임의 직속 자식 + absolute» 를 찾는다 = left/top 을 가진 사람. */
function _freePositionedAncestor(el) {
  const canvas = document.getElementById('canvas');
  for (let n = el; n && n !== canvas; n = n.parentElement) {
    if (n.parentElement?.matches?.('.frame-block[data-free-layout]') && !isShapeFrame(n.parentElement)   // 현빈 261123 F S3-4 — 도형 래퍼 안 도형은 «래퍼째 한 단위»(T-057) · 안 거르면 화살표가 래퍼 안 도형만 밀어 정본(래퍼 offsetX)·패널 X 가 안 바뀜(ial-0913b I6 실측)
        && getComputedStyle(n).position === 'absolute') return n;
    /* t13D-01(현빈 «오버레이 밀기 유지» 261120) — 섹션 직속 오버레이(overlay-float.js enterFloat · 자리 정본 dataset.offsetX/Y)도 좌표를 가진 사람 */
    if (n.dataset?.overlayBlock === 'true' && (n.parentElement?.classList?.contains('section-block') || n.parentElement?.classList?.contains('frame-block'))   // t13D-06 — 프레임 안 오버레이도(스택 프레임은 위 free-layout 갈래가 못 잡는다)
        && getComputedStyle(n).position === 'absolute') return n;
  }
  return null;
}
/** t13D-01 — 고른 것의 «흐름 단위»(섹션 .section-inner 의 직속 자식 · 오버레이·absolute 는 아님)에서 dir(±1) 만큼 옆 단위를 고른다(끝↔처음 순환).
 *  여러 개 고름이면 _deepestCanvasSelection 이 준 하나 기준(⑤) · 고르기 = 정본 한 자리 selectBlock(js/block-edit.js) + 클릭 경로처럼 손잡이(showHandlesFor — t13D-02 와 같은 이유) · 화면 밖이면 가까이 스크롤. */
function _selectFlowSibling(sel, dir) {
  /* 레드팀 H6(RF17) — 칸을 고른 채 ⇧↑/⇧↓ = 같은 그리드 안 앞·뒤 칸(읽는 순서 gr·gc · 끝에서 돌아감) · 흐름 형제(DOM 순서)로 가면 그리드 밖 Gap 이 골라졌다 */
  if (window.isFrameGridCell?.(sel)) {
    const cells = [...sel.parentElement.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc));
    const nx = cells[(cells.indexOf(sel) + dir + cells.length) % cells.length];
    if (!nx || nx === sel) return false;
    window.deselectAll?.(); const sec = nx.closest('.section-block'); if (sec) { sec.classList.add('selected'); window.syncLayerActive?.(sec); }
    nx.classList.add('selected'); window._activeFrame = nx; window.highlightBlock?.(nx, nx._layerItem); window.showFrameProperties?.(nx); window.showFrameHandles?.(nx);
    nx.scrollIntoView?.({ block: 'nearest' });
    return true;
  }
  const inner = sel.closest('.section-inner');
  if (!inner) return false;
  let unit = sel; while (unit && unit.parentElement !== inner) unit = unit.parentElement;
  const isFlow = (el) => el.nodeType === 1 && el.id && !el.classList.contains('drop-indicator') && el.dataset.overlayBlock !== 'true'
    && getComputedStyle(el).position !== 'absolute' && getComputedStyle(el).display !== 'none';
  const units = [...inner.children].filter(isFlow);
  if (!units.length) return false;
  const i = unit ? units.indexOf(unit) : -1;
  return _selectLayerUnit(units[((i < 0 ? (dir > 0 ? -1 : 0) : i) + dir + units.length) % units.length]);
}
/* 레이어 «한 단위»를 고른다(⇧↑↓ 형제 · Enter 자식 · ⇧Enter 부모가 같이 쓴다) — 고르면 true. */
function _selectLayerUnit(next) {
  /* ★HBQA 198(현빈 9510 QA 4-b · 0.9.13) — 이웃이 «프레임»이면 selectBlock 이 못 고른다(getBlockById 가 프레임을 블럭으로 안 봄 → 무동작).
     ⇒ 프레임은 레이어 패널 프레임 줄 누름(js/panels/layer-panel-items.js makeLayerFrameItem)과 같은 길로 고른다: 도형 래퍼 = 안 도형(selectShapeBlock) · 그 밖 = 프레임 고르기. */
  if (next.matches('.frame-block:not([data-text-frame])')) {
    const sb = isShapeFrame(next) ? next.querySelector(':scope > .shape-block') : null;
    if (sb) { if (!window.selectShapeBlock?.(sb)) return false; }
    else {
      window.deselectAll?.();
      const ps = next.closest('.section-block');
      if (ps) { ps.classList.add('selected'); window.syncLayerActive?.(ps); }
      next.classList.add('selected');
      window._activeFrame = next;
      window.highlightBlock?.(next, next._layerItem);
      window.showFrameProperties?.(next);
      window.showFrameHandles?.(next);
    }
    (sb || next).scrollIntoView?.({ block: 'nearest' });
    return true;
  }
  /* 단위 → 고를 블럭: 텍스트 프레임은 글자 블럭 · row 는 첫 블럭 · 갭·프레임·그 밖은 단위 자신 */
  const leaf = next.matches('.frame-block[data-text-frame]') ? (next.querySelector('.text-block') || next)
    : next.classList.contains('row') ? ([...next.querySelectorAll('[id]')].find((x) => !x.classList.contains('col') && x.closest('.row') === next) || next)
    : next;
  if (!leaf.id || !window.selectBlock?.(leaf.id)) return false;
  window.showHandlesFor?.(leaf);
  leaf.scrollIntoView?.({ block: 'nearest' });
  return true;
}
/* t13B-03 R2(현빈 261125 «Enter = 피그마식 한 겹씩 · 그룹·프레임 둘 다») — FigCraft keymap.rs:288-290(Esc = 해제 · Enter = 자식 · ⇧Enter·\ = 부모) ·
   cmd/edit/select.rs:66-97(자식 = 고른 것의 «직계» 전부 · 부모 = 고른 것들의 부모 · 페이지는 안 고른다 ⇒ 여기선 캔버스가 페이지, 섹션은 고른다).
   단위 = 레이어 패널 한 줄(글자 래퍼 = 글자 · 도형 래퍼 = 도형). 프레임 안 단위는 클릭 길처럼 조상 자유 프레임에 .selected(맥락)를 단다. */
function _unitOfSel(el) {
  return el.closest('.frame-block[data-text-frame]') || shapeFrameOf(el) || el;
}
function _pickLayerUnits(units) {
  const leafOf = (u) => u.matches('.frame-block[data-text-frame]') ? (u.querySelector(':scope > .text-block') || u)
    : isShapeFrame(u) ? (u.querySelector(':scope > .shape-block') || u) : u;
  units.forEach((u, i) => {
    const isFrame = u.matches('.frame-block:not([data-text-frame])') && !isShapeFrame(u);
    if (i === 0) { if (!_selectLayerUnit(u)) return; }
    else window.toggleBlockSelect?.(leafOf(u), u.closest('.section-block'));
    if (u.parentElement?.closest('.frame-block')) {
      const af = window._activeFrame;
      _restoreFreeLayoutFrameSelected(u.parentElement);
      if (isFrame && i === 0) window._activeFrame = af;
    }
  });
  return true;
}
function _selectChildLayers() {
  if (canvasEl.querySelector(SECTION_BLOCK_TYPE_SEL_SELECTED)) return false;   // 블럭(글자 등)을 골랐다 — 글자 Enter = 편집(옛 길)
  const picked = _leafSelFrames();
  if (!picked.length || picked.some((f) => window._innermostEntryFrame?.(f, true) !== f)) return false;   // 진짜 프레임·그룹만(도형·글자 래퍼·배너 외곽 아님)
  /* 여럿 골랐으면 직계 자식의 합(FigCraft select.rs:66-79 — 고른 것마다 children 을 잇는다 · 리뷰3 B 연타가 겹마다 내려가게) */
  const units = picked.flatMap((f) => [...f.children].filter((c) => c.id && c.matches('.frame-block, ' + SECTION_BLOCK_TYPE_SEL)));   // shortcut: 프레임 안 .row 는 안 센다 — 자유·스택 프레임 자식은 직속이다
  return units.length ? _pickLayerUnits(units) : false;
}
function _selectParentLayer() {
  const leaves = [...canvasEl.querySelectorAll(SECTION_BLOCK_TYPE_SEL_SELECTED)];
  const picked = leaves.length ? leaves : _leafSelFrames();
  if (!picked.length) return false;
  const pars = [...new Set(picked.map((el) => _unitOfSel(el).parentElement?.closest('.frame-block:not([data-text-frame]), .section-block')).filter(Boolean))];
  if (!pars.length) return false;
  if (pars[0].classList.contains('section-block')) { window.selectSection?.(pars[0]); return true; }   // 섹션 = 맨 위 프레임 꼴(페이지 아님)
  return _pickLayerUnits(pars.filter((p) => !p.classList.contains('section-block')));
}
/** 단일·다중선택 모두 커버. 중첩 프레임에서 «조상과 자식이 둘 다» 잡힐 때는 조상을 버린다(이중 이동 방지). */
function _freeNudgeTargets() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return [];
  const set = new Set();
  canvas.querySelectorAll('.selected, .multi-selected').forEach(el => {
    const m = _freePositionedAncestor(el);
    if (m) set.add(m);
  });
  const all = [...set];
  return all.filter(a => !all.some(b => b !== a && a.contains(b)));
}

/** 글칸 포커스면 ⌘Z 를 네이티브 되돌리기에 양보한다. 자유변형 글칸은 되돌릴 글이 남았을 때만 — 없으면 앱 이력으로 끌기까지 되돌린다(현빈 6634).
 *  shortcut: 다른 글칸(안 건 글상자·표·메모)은 옛 문 그대로라 글칸 포커스에선 앱 이력이 안 돈다, 현빈이 넓히라 하면 closest 조건을 뗀다. */
function _yieldsUndoToNative(cmd) {
  const ae = document.activeElement;
  if (!ae?.isContentEditable) return false;
  /* .annot-label — 세 클릭 치수선·펜이 라벨 편집을 바로 연다 ⇒ 손 안 댄 채 ⌘Z 가 네이티브(되돌릴 것 없음)로 가 «먹통 한 칸»이었다(ANNOT-PREVIEW-LEFT-AFTER-UNDO-01 ② · 261114) */
  if (!ae.closest('.text-block[data-tf-corners], .annot-label')) return true;
  if (!document.queryCommandEnabled(cmd)) return false;
  return cmd !== 'undo' || ae !== _nativeUndoEntry?.el || ae.innerHTML !== _nativeUndoEntry.html;
}
/* 네이티브 스택은 문서 하나라 앞 편집의 글을 들고 있다 — 그걸 먼저 되돌리면 다음 앱 걸음이 글을 되살린다. 그래서 이번 진입 뒤 친 글만 네이티브로 간다. */
let _nativeUndoEntry = null;
document.addEventListener('focusin', e => { if (e.target?.isContentEditable) _nativeUndoEntry = { el: e.target, html: e.target.innerHTML }; });
/* 커서 둔 채 손잡이를 잡으면 친 글은 끌기 시작 표본에 들어간다 — 여기서부터 친 글만 네이티브 몫이다. */
document.addEventListener('mousedown', e => { const ae = document.activeElement; if (ae?.isContentEditable && e.target.closest?.('.tfh-handle')) _nativeUndoEntry = { el: ae, html: ae.innerHTML }; }, true);

/* ⓑ 0914-dis-key(지디 · 실앱채점2 GRADE-COLHINT 판 사고) — 흐린 칸(disabled · aria-disabled · 그 안)을 누르면 초점이 body 로 떨어져
   이어 친 글자(«FF0000»)가 맨 글자 단축키(F 프레임 · D 그리드 · A 에셋 …)로 샜다 → 마지막 누름이 흐린 칸이면 아래 맨 글자 블록 안 탐(⌘ 단축키·글 칸 타자·산 단추 뒤 = 무변).
   pointer-events:none 흐림(Fill 색 칸 F6-3 · 옛 인라인 «opacity:0.4;pointer-events:none» 꼴 = 월계수 잎 색·배너02 −·쿠폰·줌·심플카드)은 target 이 부모라
   «누른 점이 패널 안 흐린 상자(칸을 품은 것만 — 산 단추 속 아이콘 svg 제외) 안»으로도 봄. 다음 누름에서 다시 잼. */
const _DIM_SEL = ':disabled, [aria-disabled="true"]';
const _DIM_BOX = ':disabled, [aria-disabled="true"], [style*="pointer-events:none"], [style*="pointer-events: none"]';
const _DIM_CTL = 'input, select, textarea, button';
let _dimPressed = false;
document.addEventListener('pointerdown', (e) => {
  const t = e.target, panel = t?.closest?.('#panel-right');
  _dimPressed = !!t?.closest?.(_DIM_SEL) || (!!panel && [...panel.querySelectorAll(_DIM_BOX)].some((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (el.matches(_DIM_CTL) || !!el.querySelector(_DIM_CTL)) && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }));
}, true);

document.addEventListener('keydown', e => {
  // contenteditable 편집 중: 에디터 전역 단축키 차단
  // (단, Escape는 element 레벨에서 stopPropagation으로 처리 / Cmd 단축키는 통과)
  if (document.activeElement?.isContentEditable && !e.metaKey && !e.ctrlKey) return;

  /* Tab = 고른 텍스트 블럭의 «글자 크기» 칸으로 (현빈 261114) — 편집 중·표 칸(위 줄 · block-drag 칸 Tab 은 stopPropagation)·입력칸·패널 위 Tab 은 안 건드린다 */
  if (e.key === 'Tab' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && _tabToFontSize()) { e.preventDefault(); return; }

  // ⌘, (Comma) — 환경설정 모달 열기 (시스템 표준)
  if ((e.metaKey || e.ctrlKey) && e.code === 'Comma' && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    if (typeof window.openSettingsModal === 'function') window.openSettingsModal();
    return;
  }

  /* ⌘T / Ctrl+T — 템플릿 브라우저 «열기» (현빈 2026-10-11 「커맨드t 누르면 템플릿 패널 열리게해줘」)
     ★여는 자는 이미 있다 — js/panels/template-browser.js openTemplateBrowser()
       (docs/TEMPLATE_SYSTEM.md 4절 「공개 API」가 그 셋을 「브라우저 패널 여닫기」로 적어 뒀다) ⇒ 새로 짜지 않는다.
     ★꼴은 위 ⌘, 갈래를 그대로 베꼈다: (meta||ctrl) ＋ e.code(IME 안전) ＋ shift·alt 배제.
     ★«토글»이 아니라 «열기»다 — 현빈 문장이 「열리게」이고, 닫는 길이 이미 셋이다:
       #tpl-browser-close 단추 · Escape(template-browser.js 의 capture keydown) · 캔버스 mousedown.
     ★입력칸(INPUT·TEXTAREA·SELECT·contenteditable)에서도 «연다» — 위 ⌘, 선례와 «같은» 꼴이다.
       ⛔초판(d1de2c43)은 입력칸에서 «안» 열었다. 그 조건의 까닭은 「타이핑을 가로챈다」였는데
         ⌘T 는 글자를 넣지 않으므로 그 까닭이 서지 않는다. 그리고 더 나쁜 것 —
         «글자를 쓰다가 ⌘T 를 눌렀는데 아무 일도 안 난다»가 되어 이 레포가 열두 자리에 걸쳐
         막아 둔 「눌리는데 아무 일도 안 난다」를 새로 만든다. ⇒ 그래서 떼고 선례로 돌아왔다.
       ⛔«타이핑은 preventDefault 가 지킨다»라 적었는데 ★★그 까닭이 거짓이었다(2026-10-11 실측):
         `e.preventDefault()` «만» 죽인 무력화 회차에서 ★5칸이 전부 초록이었다 ⇒ 그 줄이 한 일이 아니다.
         참 까닭 = ★수식키 조합은 브라우저가 애초에 글자를 안 넣는다. ⇒ 결과는 참이고 까닭이 거짓이었다.
       ★`preventDefault` 의 참 몫 = ★«기본 동작(브라우저·AppKit 가속기)이 돌지 않게» 하는 것이다.
         ⛔그 몫을 잠그는 칸은 이 레포에 ★0 이다 — 그 줄을 죽여도 검사 5벌이 초록이다(그 회차 로그).
         ⇒ ★AppKit 창 탭을 실제로 막나는 아래 «미확정» 칸과 ★같은 자리다. 앱에서만 선다.
       ★타이핑을 ★실제로 잠그는 자 = ★T4(맨 t 는 패널을 안 열고 글자 블럭이 늘어난다) ★하나다.
         ⛔검사 T3 의 둘째 단언(「t 가 안 들어간다」)을 근거로 대지 마라 — ★항상 참이라 아무것도 안 잠근다.
     ★충돌 실측(2026-10-11): 렌더러에서 KeyT 는 「글자 블럭 추가」지만 그 블록이 `!e.metaKey && !e.ctrlKey && !e.shiftKey`
       안이라 이 조합에 닿지 않는다. main.js 는 Menu 를 import 조차 하지 않아 우리가 가속기를 등록하는 자리는 0 이다.
       ★Electron 은 ⌘T 를 «등록하지 않는다» — Framework 바이너리의 가속기 문자열 전수에서 `+T`/`+t` 0건
         (지디 실측 2026-10-11 · CommandOrControl+Z/V/X/W/Q/M/C/A/Plus · CmdOrCtrl+R · Command+I/H/F 는 있다).
       ⛔그런데 macOS AppKit 이 «창 탭»으로 ⌘T 를 잡나는 아직 미확정이다 — 같은 바이너리에
         toggleTabBar·showAllTabs 역할이 살아 있고, 그 가로채기는 AppKit 이 하는 일이라
         바이너리 문자열로도 DOM 하네스로도 «영영» 안 드러난다. 앱에서만 선다. */
  if ((e.metaKey || e.ctrlKey) && e.code === 'KeyT' && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    window.openTemplateBrowser?.();
    return;
  }

  // 패널 접기/펼치기 — Figma 키 의미에 맞춘 배치.
  //   ⌘\   좌측 패널      ⌘⌥\  우측(속성) 패널
  //   ⌘⇧\  좌우 동시 = Figma의 "Minimize UI"(⌘⇧\)와 같은 의미. 우측 단독에 ⇧를 쓰면
  //        피그마에서 전체 최소화를 기대하고 누른 손이 어긋나므로 ⌥로 뺐다.
  if ((e.metaKey || e.ctrlKey) && e.code === 'Backslash') {
    e.preventDefault();
    if (e.shiftKey) {
      // 하나라도 펼쳐져 있으면 둘 다 접고, 둘 다 접혀 있으면 둘 다 펼친다.
      const next = !(window.isLeftPanelCollapsed?.() && window.isRightPanelCollapsed?.());
      window.toggleLeftPanel?.(next);
      window.toggleRightPanel?.(next);
    } else if (e.altKey) {
      window.toggleRightPanel?.();
    } else {
      window.toggleLeftPanel?.();
    }
    return;
  }

  // ⌘M — 병합. ★preventDefault 필수(Electron '창 최소화' 가속기와 충돌).
  //   컨텍스트 분기: 갭 선택 → #8 갭 병합 / 테이블 셀 선택 → #5-b 셀 병합
  //                 / 섹션만 선택 → 섹션 합치기 / 아무것도 아니면 no-op.
  //   ★섹션은 «맨 뒤»다. 섹션은 블록을 고르면 같이 selected 로 남는 일이 많아서,
  //     앞에 두면 셀·갭 병합을 가로챈다. 좁은 대상이 먼저다.
  if ((e.metaKey || e.ctrlKey) && e.code === 'KeyM' && !e.shiftKey && !e.altKey) {
    /* ★입력 중엔 «아무것도 하지 않는다».
       맥에서 ⌘M 은 「창 최소화」 손버릇이고 이 분기가 preventDefault 로 가로챈다.
       예전엔 그 대가가 no-op 이었지만 섹션 합치기가 붙은 뒤로는 «파괴 편집»이 된다.
       같은 핸들러의 다른 ⌘단축키 21곳엔 이 가드가 이미 있다 — ⌘M 에만 없었다. */
    if (document.querySelector('.text-block.editing, .label-group-block.editing')) return;
    if (document.body.classList.contains('preview-mode')) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
    e.preventDefault();
    if (document.querySelector('.gap-block.selected')) {
      mergeSelectedGaps();
    } else if (document.querySelector('.table-block.selected .tb-table > thead th.cell-selected')) {
      /* 0.9.14 표 6단계 — 헤더 칸 합치기/풀기(mergedHeaderCols · table-cell-select.js) */
      window.tblHeaderMergeToggle?.(document.querySelector('.table-block.selected'));
    } else if (document.querySelector('.table-block .tb-table td.cell-selected')) {
      /* #5-b 테이블 바디셀 병합 (table-cell-select.js) */
      window.mergeSelectedCells?.();
    } else if (document.querySelector('#canvas .grid-block.selected') && !document.querySelector('#canvas .section-block.multi-selected')) {
      /* ★t2-04 그리드 셀 병합/해제 — 범위 2칸+ = 병합 · 합친 칸 = 해제(메뉴와 같은 문). 섹션보다 앞(좁은 대상이 먼저).
         ★278행 — 그리드 맥락이면 할 게 없어도 여기서 끝낸다(섹션 합치기로 새지 않게 · 조용한 무동작 대신 이유). */
      const g = document.querySelector('#canvas .grid-block.selected');
      if (window.grdMergeAction?.(g)) window.grdMergeToggle?.(g);
      else window.showToast?.('합칠 칸 범위가 없어요 — 칸을 끌어 두 칸 이상 골라 주세요');
    } else if (_fgMixedSel()) {
      /* #276 덧 — 새 그리드 칸 + 그리드 밖 블럭 섞어 고름 = 합치기·풀기 둘 다 0 · 이력 0 */
      /* #276c(지디 판) — 밖에 «섹션»(⇧ 로 고른 = multi-selected)이 섞였으면 옛 섹션 갈래(아래 A1)와 같은 글로 까닭 알림 · 블럭만 섞이면 그대로 조용 */
      if (_fgMixedOut().some((el) => el.classList.contains('section-block') && el.classList.contains('multi-selected'))) window.showToast?.('섹션과 블럭이 같이 골라져 있어 합칠 수 없어요 — 섹션만 골라 주세요');   // 샤샤 REVIEW-4d499caae 가벼움 1 — 섹션 «고름» = 옛 A1 과 같은 multi-selected(자유배치 래퍼 ⌘클릭이 거는 맥락 .selected 는 셈 밖)
    } else if (_fgPickHost() && window.frameGridPickedRange?.(_fgPickHost())) {
      /* 13249 ⑤ — 새 그리드 칸 범위(2칸+) = 범위 통째 병합 · 패널 «칸 합치기»(prop-frame.js:936)와 같은 문 · 이력 한 칸 */
      const h = _fgPickHost(), R = window.frameGridPickedRange(h);
      window.ensureHistoryCheckpoint?.('칸 합치기 전'); window.frameGridMerge?.(h, R.r0, R.c0, R.r1, R.c1); window.frameGridClearPicks?.(); window.pushHistory?.('칸 합치기');
      const ov = document.getElementById('ss-handles-overlay'); if (ov) { window.frameGridHandlesRemove?.(ov); window.frameGridHandlesCreate?.(ov, h); window.frameGridHandlesPosition?.(ov, h); }
      window.showFrameProperties?.(h);
    } else if (_fgMergedPick()) {
      /* #276(지디 판 · Google Sheets 꼴) — 합친 새 그리드 칸 «하나» 고른 채 ⌘M = 풀기 · 패널 «풀기»(prop-frame.js ss-gcell-unmerge)와 같은 문 · 이력 한 칸 */
      const k = _fgMergedPick(), h = k.parentElement;
      window.ensureHistoryCheckpoint?.('칸 풀기 전'); window.frameGridUnmerge?.(k); window.pushHistory?.('칸 풀기');
      const ov = document.getElementById('ss-handles-overlay'); if (ov) { window.frameGridHandlesRemove?.(ov); window.frameGridHandlesCreate?.(ov, h); window.frameGridHandlesPosition?.(ov, h); }
      window.showFrameProperties?.(k);
    } else if (_sectionOnlySelection()) {
      /* 섹션 합치기 (section-merge.js) — 「바로 위 섹션과 하나로」 */
      window.mergeSelectedSectionUp?.();
    } else if (document.querySelector('#canvas .section-block.multi-selected')) {
      /* ★A1(2026-10-01) — 선택상자로 섹션과 블럭이 «같이» 잡히면 위 갈래가 «해당 없음»이라 아무 일도 안 났다(먹통처럼 보인다).
         갈래는 안 고치고 «왜 안 되는지»를 말한다. (섹션을 «여러 개» 고른 표식 multi-selected 로 가른다 — 블럭 하나만
         고른 평소 상태는 부모 섹션도 .selected 라, 그걸로 가르면 엉뚱한 때 토스트가 뜬다.) */
      window.showToast?.('섹션과 블럭이 같이 골라져 있어 합칠 수 없어요 — 섹션만 골라 주세요');
    }
    return;
  }
  /* ★⌘⇧M = 섹션 분리(D1, 2026-10-01) — 고른 블럭이 «합쳐 넣은 상자» 안이면 그 상자를 다시 섹션으로.
     가드는 ⌘M 과 같다(편집 중·미리보기·입력칸이면 안 먹는다). */
  if ((e.metaKey || e.ctrlKey) && e.code === 'KeyM' && e.shiftKey && !e.altKey) {
    if (document.querySelector('.text-block.editing, .label-group-block.editing')) return;
    if (document.body.classList.contains('preview-mode')) return;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
    e.preventDefault();
    const sel = [...document.querySelectorAll('#canvas .selected')].find(el => el.closest('.section-merged-part'));
    if (sel) window.splitMergedPart?.(sel.closest('.section-merged-part'));
    else window.showToast?.('합쳐진 섹션 안의 블럭을 골라 주세요');
    return;
  }

  if (e.metaKey || e.ctrlKey) {
    if (e.key === '=' || e.key === '+') {
      e.preventDefault();
      document.body.classList.contains('preview-mode') ? window.previewZoomStep?.(10) : zoomStep(10);
    }
    if (e.key === '-') {
      e.preventDefault();
      document.body.classList.contains('preview-mode') ? window.previewZoomStep?.(-10) : zoomStep(-10);
    }
    if (e.key === '0')                  { e.preventDefault(); applyZoom(100, { keepViewportCenter: true }); }  // [M62]
    if (e.key === 'z' && !e.shiftKey)   { if (_yieldsUndoToNative('undo')) return; e.preventDefault(); undo(); return; }
    // ★Shift+z 는 브라우저가 key:'Z'(대문자)로 준다 — 소문자만 검사하면 ⌘⇧Z redo 가 «전혀» 안 먹는다.
    //   바로 아래 취소선(⌘⇧X)이 (e.key==='x'||e.key==='X') 로 둘 다 받는 것과 같은 규약으로 맞춘다.
    if ((e.key === 'z' || e.key === 'Z') && e.shiftKey) { if (_yieldsUndoToNative('redo')) return; e.preventDefault(); redo(); return; }
    if (e.code === 'KeyF' && !e.shiftKey && !e.altKey) {
      // ⌘F — 섹션 검색이동 팔레트. 편집/입력 중엔 양보(기본 동작도 막지 않음).
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      // I3-F1: openSectionSearch 없으면 preventDefault 안 함 → 브라우저 기본 찾기 허용(no-op로 막지 않음).
      if (typeof window.openSectionSearch === 'function') {
        e.preventDefault();
        window.openSectionSearch();
      }
      return;
    }
    // ⌘S = 실제 저장(가드 포함 정식 경로) + 토스트. saveProject()는 commit-modal을 열지만
    // 커밋 기능은 MVP 숨김(tb-hidden-mvp)이라 봉인된 데드 모달이 소환되던 버그 — commit-system은 봉인 유지.
    if (e.key === 's' && !e.shiftKey)   {
      e.preventDefault();
      /* ★FLUSH-EMPTY-QUEUE-SKIPS-INFLIGHT-01(미카사 int-3 실앱 R21b) — ⌘S 는 «지금» 쓴다. 옛 줄은 triggerAutoSave(=디바운스 «예약» 최대 1.5초)였는데
         토스트는 곧바로 「저장됨」이었다 ⇒ 그 사이 섹션을 다 지우면 예약이 빈 본으로 바뀌어 «빈 canvas 건너뜀», 탭 전환·종료도 빈 본이라 건너뛰어
         ⌘S 한 편집이 파일·LS 어디에도 안 갔다. 즉시 저장 문 flushSave(save-load.js · 같은 줄에 서는 _saveInLine · 빈 본 가드 그대로)로 — 새 저장 길 0.
         토스트는 «결과 뒤»: 실패면 _doSaveProjectToFile 이 이미 실패를 말했다 — 「저장됨」을 덧씌우지 않는다. */
      const _sid = window.activeProjectId;   // 누른 순간의 프로젝트 — 끝날 때 읽으면 그새 바꾼 탭의 결과를 보고 «저장됨»을 덧씌웠다(리뷰 1 ⑤)
      Promise.resolve(window.flushSave?.()).catch(() => {}).then(() => {
        if (window.activeProjectId !== _sid || window.isReloadSealedFor?.(_sid) || window.projectLastSaveFailed?.(_sid) || window.hasUnsavedChanges?.()) return;   // 안 썼거나(빈 본·봉인·읽는 중 → 미저장 남음) 실패면 «저장됨» 아님
        /* ★T-032: ⌘S 는 «저장»이다 — 미확정 영상이 있으면 그 저장에서 원본이 빠진다.
           토스트는 #editor-toast 한 칸을 «덮어쓰는» 구조라(js/drag-utils.js showToast)
           '저장됨' 뒤에 경고를 얹으면 경고가 1프레임 만에 지워진다 ⇒ 둘 중 «더 중요한 쪽»만
           띄운다. 경고는 「저장됐다」를 이미 전제한 문장이라 정보가 줄지 않는다. */
        if (!warnPendingVideoLossIf(canvasEl)) window.showToast?.('💾 저장됨');
      });
      return;
    }
    if (e.key === 's' && e.shiftKey)    { e.preventDefault(); saveProjectAs(); return; }
    if (e.key === 'b' && !e.shiftKey) {
      if (document.activeElement?.isContentEditable || document.querySelector('.text-block.editing')) {
        e.preventDefault();
        document.execCommand('bold');
        window.pushHistory?.();
        return;
      }
    }
    if (e.key === 'i' && !e.shiftKey) {
      if (document.activeElement?.isContentEditable || document.querySelector('.text-block.editing')) {
        e.preventDefault();
        document.execCommand('italic');
        window.pushHistory?.();
        return;
      }
    }
    // 취소선 ⌘⇧X — 편집 중=부분 취소선, 블럭 선택=패널 S버튼과 동일한 블럭 토글.
    // ⚠️ 한글 IME에선 shift 조합도 e.key가 'x'(소문자)로 올 수 있어 shift 조합은 여기서
    // 반드시 소진(return)해야 아래 잘라내기(e.key==='x')로 새서 블럭이 삭제되지 않는다.
    if ((e.key === 'x' || e.key === 'X') && e.shiftKey) {
      if (document.activeElement?.isContentEditable || document.querySelector('.text-block.editing')) {
        e.preventDefault();
        document.execCommand('strikeThrough');
        window.pushHistory?.();
        return;
      }
      if (document.querySelector('.text-block.selected')) {
        e.preventDefault();
        document.getElementById('txt-strike-btn')?.click();
      }
      return;
    }
    /* ★1020t2d2 스타일 복사 ⌥⌘C / 스타일 붙여넣기 ⌥⌘V (현빈 「애플과 같은 단축키」) — 본체 = js/props/text-style-copy.js.
       ★아래 ⌘C/⌘V 갈래 «앞»이어야 한다: 맥 실키는 e.key 가 'ç'/'√' 라 그 갈래에 안 닿지만, 합성 키·다른 배열은 'c'/'v' 로
         와서 «블럭 복사/붙여넣기»로 샌다. 그래서 e.code 로 잡는다.
       ★⌥ 판정 = «이 이벤트»의 증거만: e.altKey 또는 맥 글자 'ç'/'√' (한글 입력기 'Process' 키도 ⌥ 를 누르면 altKey 로 온다).
         ⛔window._optionKeyHeld «단독»은 안 쓴다(d2 검수 F1) — ⌥ keyup 을 놓쳐 그 깃발이 굳으면 «보통 ⌘C/⌘V»가
           스타일 복사/붙여넣기로 바뀐다. ⌘C/⌘V 는 하루에 수백 번이라 ⌘G 보다 값이 크다(⌘G 갈래의 깃발 판정은 그대로 둔다).
       ⛔보통 ⌘C/⌘V(t4-12·t5-17 — 붙여넣기는 글만)는 이 갈래를 안 탄다 — ⌥ 가 없으면 지나간다.
       편집 중(글자 선택 영역에 붙이기)은 ⬜ — 지금은 손대지 않고 브라우저에 양보한다(plan-d2.md ⓑ). */
    if ((e.code === 'KeyC' || e.code === 'KeyV') && !e.shiftKey
        && (e.altKey || e.key === 'ç' || e.key === '√')) {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      e.preventDefault();
      if (e.code === 'KeyC') window.copyTextBlockStyle?.();
      else window.pasteTextBlockStyle?.();
      return;
    }
    if (e.key === 'c') {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      /* ★그리드 «줄» 복사 (티켓 ⑤) — 그리드 블럭 하나만 골라져 있고 그 안에 줄 선택이 있을
         때만 참을 돌려준다. 그 밖엔 거짓이라 아래 블록 복사가 종전대로 돈다(판정은 prop-grid.js). */
      _keyCopyAt = Date.now();   // ★t13G-01 ③ — 뒤따르는 네이티브 copy(메뉴 role)가 «한 번 더» 안 하게
      _appCopy();
      return;
    }
    if (e.key === 'v') {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      /* ★그리드 «줄» 붙여넣기 (티켓 ⑤) — 줄 클립보드가 비어 있거나 대상이 아니면 거짓이라
         아래 섹션/스크래치 붙여넣기가 종전대로 돈다. */
      _keyPasteAt = Date.now();   // ★t13G-01 ③ — 뒤따르는 네이티브 paste 는 아래 처리기가 «한 번 더» 안 붙인다
      _appPaste(e);
      return;
    }
    if (e.key === 'x' && !e.shiftKey) {
      // 잘라내기 = 복사 후 삭제 (copySelected + Delete와 동일한 삭제 로직 deleteSelectedFromCanvas 공유)
      // shift 조합 배제 — 한글 IME에서 ⌘⇧X(취소선)가 e.key 'x'로 들어와 오삭제되는 경로 차단
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      /* ★스크래치패드 아이템이 골라져 있으면 그쪽이 가져간다 (2026-10-06 현빈 「스크래치패드 잘라내기가
           안되는 문제」). 참이면 «여기서 끝» — 아래 preventDefault 까지 가면 안 된다.
         ★왜 여기서 묻나 — 이 갈래가 ⌘X 를 받아 preventDefault 해 버리므로, 스크래치가 keydown 을
           따로 들어도 네이티브 cut 이벤트가 안 온다(실측 cutEvt 0). «양보»만이 길이다.
         ★선례 = 바로 위 그리드 줄(`if (window.grdPasteLines?.()) return;`) — 같은 꼴로 맞췄다. */
      _keyCutAt = Date.now();   // ★157 — 뒤따르는 네이티브 cut(메뉴 role)이 «한 번 더» 안 하게
      if (window.scratchCutSelected?.()) { e.preventDefault(); return; }
      if (window.grdRangeBlocksKey?.(e)) return;   // ★t3-04 U2b D4 — 칸 범위가 살아 있으면 삼키고 알림(prop-grid.js)
      e.preventDefault();
      _appCut();   // 몸 = 메뉴 길(cut 처리기)과 한 벌
      return;
    }
    if (e.key === 'd') {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      e.preventDefault();
      duplicateSelected();
      return;
    }
    /* ★세 번째 갈래 — 스크래치 항목(#canvas-scaler 직계 · .scratch-selected)의 레이어 순서 (1020t2a2 · 현빈 「스크래치패드 간
         커맨드 '[',']' 이것만으로도 레이어 순서 변경」). moveSelectedBlocks 의 ㈎㈏ 는 «해당 없음» — 그 함수 주석대로 갈래를 «더한다».
       ★선례 = 위 ⌘X(`window.scratchCutSelected`) — 스크래치가 골라져 있으면 그쪽이 가져간다. ⇧ 는 캔버스처럼 무시(한 칸).
       ⛔이 줄들은 가드 «뒤» · preventDefault «앞» 에만 — 갈래 안에 주석을 두면 W1(400자 창)을 넘는다. */
    if (e.code === 'BracketLeft') {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      if (window.scratchLayerOrder?.('up', e.shiftKey)) { e.preventDefault(); return; }
      e.preventDefault();
      if (!_zKey('up', e)) moveSelectedBlocks('up', e.shiftKey);
      return;
    }
    if (e.code === 'BracketRight') {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      if (window.scratchLayerOrder?.('down', e.shiftKey)) { e.preventDefault(); return; }
      e.preventDefault();
      if (!_zKey('down', e)) moveSelectedBlocks('down', e.shiftKey);
      return;
    }
    // wrapInFrame (기본: ⌘⌥G, IME 처리로 e.key === '©' 도 매칭)
    const _isWrapFrame = window._matchShortcut
      ? window._matchShortcut(e, 'wrapInFrame')
      : (e.code === 'KeyG' && e.metaKey && !e.shiftKey && e.altKey);
    if (_isWrapFrame || (e.code === 'KeyG' && e.metaKey && !e.shiftKey && (e.altKey || window._optionKeyHeld || e.key === '©'))) {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      e.preventDefault();
      window.wrapSelectedBlocksInFrame?.();
      return;
    }
    // groupBlocks (기본: ⌘G)
    const _isGroup = window._matchShortcut
      ? window._matchShortcut(e, 'groupBlocks')
      : (e.code === 'KeyG' && e.metaKey && !e.shiftKey && !e.altKey);
    if (_isGroup && !window._optionKeyHeld && e.key !== '©') {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      e.preventDefault();
      // 스크래치 다중 선택 상태면 스크래치 정렬+그룹 (같은 단축키)
      if (typeof window._scratchHasSelection === 'function' && window._scratchHasSelection()) {
        window._scratchGroupAndAlign?.();
      } else {
        window.groupSelectedBlocks?.();
      }
      return;
    }
    // ungroup (기본: ⌘⇧G)
    const _isUngroup = window._matchShortcut
      ? window._matchShortcut(e, 'ungroup')
      : (e.code === 'KeyG' && e.metaKey && e.shiftKey);
    if (_isUngroup) {
      if (document.querySelector('.text-block.editing')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      e.preventDefault();
      // 스크래치 그룹 아이템 선택 상태면 스크래치 언그룹 우선 (Cmd+G 스크래치 분기와 동일 우선순위)
      if (typeof window._scratchHasGroupSelection === 'function' && window._scratchHasGroupSelection()) {
        window._scratchUngroup?.();
        return;
      }
      // 피그마식 그룹(data-group 프레임) 우선, 없으면 레거시 group-block
      /* 안쪽 그룹부터 — 그룹 안에서 방금 묶으면 바깥 그룹도 .selected 다. 첫 것을 집으면 방금 만든 그룹 대신 바깥을 풀어 자리가 바뀐다 */
      const _selGroups = [...document.querySelectorAll('.frame-block[data-group="true"].selected')];
      const selGroup = _selGroups.find(g => !g.querySelector('.frame-block[data-group="true"].selected'))
        || document.querySelector('.group-block.group-selected');
      if (selGroup) window.ungroupBlock?.(selGroup);
      return;
    }
    if (e.key === 'a') {
      { const _ed = document.querySelector('.text-block.editing'); if (_ed && _ed.contains(document.activeElement)) return; }   // #352 B — 표지만 남고 초점이 밖(body·바탕)이면 브라우저 전체 선택으로 새지 않게 앱 ⌘A
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
      e.preventDefault();
      // 현재 선택된 섹션 내 모든 블록 선택
      // 현빈 결정 6524 — 프레임 «안»이면 그 프레임 안만(밖의 선택은 푼다). 프레임 밖은 그대로 섹션 전체 «더하기».
      const scope = _selectAllFrame();
      const activeSec = scope || document.querySelector('.section-block.selected') || document.querySelector('.section-block');
      if (activeSec) {
        // ★손으로 한 벌 더 적지 않는다 — 파일 상단 SSOT(SECTION_BLOCK_TYPE_SEL)를 그대로 쓴다.
        //   (T-085: 여기 목록만 뒤처져 ⌘A 가 도형을 안 골랐고, 그래서 Delete 가 도형을 남겼다)
        const allBlocks = activeSec.querySelectorAll(SECTION_BLOCK_TYPE_SEL);
        if (scope && allBlocks.length) _focusFrame(scope);   // 빈 프레임은 고를 것이 없어 그대로 둔다
        allBlocks.forEach(b => b.classList.add('selected'));
      }
      return;
    }
  }
  // 스포이드 (i) — 편집 아님 + 블록 선택 상태에서 화면 픽셀 색을 대상에 추출 적용.
  // #9 대상 확장: 텍스트(글자색) > 쉐이프(fill) > 섹션(배경색), 우선순위 단일 대상.
  // ⌘I(이탤릭)는 위 metaKey 분기에서 이미 소진되므로 여기는 modifier 없는 순수 i만 처리.
  if (e.code === 'KeyI' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    /* ★0912 현빈 Q2 「i 는 지금 열려 있는 색 대상에」 — 색 패널(공용 피커)이 열려 있으면 i = 그 피커의 스포이드 단추(대상·확정은 단추가 한다).
       ⚠️아래 INPUT 거름보다 «앞»이다: 견본을 누르면 포커스가 견본 안 input[type=color] 에 남아 거름에 걸린다. 글자를 치는 칸만 거른다. */
    const _cpOpen = document.querySelector('.goya-cp-popover:not([hidden])');
    if (_cpOpen) {
      const ae = document.activeElement;
      const typing = ae && (ae.isContentEditable || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT'
        || (ae.tagName === 'INPUT' && !/^(color|checkbox|radio|range|button)$/i.test(ae.type)));
      if (!typing && !document.querySelector('.text-block.editing')) {
        const d = _cpOpen.querySelector('[data-el="dropper"]');
        if (d && !d.disabled) { e.preventDefault(); d.click(); }
        return;
      }
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
    if (document.querySelector('.text-block.editing')) return;
    const textTargets  = Array.from(document.querySelectorAll('.text-block.selected'));
    const shapeTargets = textTargets.length ? [] : Array.from(document.querySelectorAll('.shape-block.selected'));
    /* ★t7-07 — 프레임을 고른 채 i 를 누르면 «섹션» 배경이 바뀌었다(프레임 갈래가 없어 섹션 갈래로 떨어졌다).
       ⇒ 쉐이프 다음 · 섹션 앞에 프레임 갈래. 글자 프레임(data-text-frame)은 글자 갈래의 그릇이라 뺀다. */
    const frameTargets = (textTargets.length || shapeTargets.length) ? [] : Array.from(document.querySelectorAll('.frame-block.selected:not([data-text-frame="true"])'));
    /* ★0912 그리드 — 게이트(단독선택·중첩 np 제외)는 ⌫ 줄 삭제 갈래와 같다. 현빈 Q2:
       칸(li===null)을 고른 채 i ⇒ 그 칸 배경 · 글자 줄(li≠null)을 고른 채 i ⇒ 그 줄 글자색(패널 Fill 과 같은 문 patchLine).
       그림·갭 줄은 글자색이 없어 무동작(H.line 이 글자 줄만 돌려준다). 피커가 열려 있으면 위 갈래가 먼저 가져간다. */
    const _gBlk = (textTargets.length || shapeTargets.length || frameTargets.length) ? null : document.querySelector('.grid-block.selected');
    const _gAddr = _gBlk && window.grdIsSoleSelected?.(_gBlk) ? window.grdGetActiveLine?.(_gBlk) : null;
    const gridCell = (_gAddr && _gAddr.li == null && !_gAddr.np) ? { block: _gBlk, r: _gAddr.r, c: _gAddr.c } : null;
    const _gH = (_gAddr && _gAddr.li != null && !_gAddr.np) ? window.grdLineUi?.gridHost?.(_gBlk) : null;
    const gridLine = _gH?.line?.(_gAddr) ? { H: _gH, r: _gAddr.r, c: _gAddr.c, li: _gAddr.li } : null;
    const sectionTargets = (textTargets.length || shapeTargets.length || frameTargets.length || gridCell || gridLine) ? [] : Array.from(document.querySelectorAll('.section-block.selected'));
    if (textTargets.length || shapeTargets.length || frameTargets.length || gridCell || gridLine || sectionTargets.length) {
      e.preventDefault();
      if (!window.EyeDropper) { window.showToast?.('이 브라우저는 스포이드 미지원'); return; }
      (async () => {
        try {
          const res = await new window.EyeDropper().open();
          const hex = res?.sRGBHex;
          if (!hex) return;
          if (textTargets.length) {
            // applyTextBlockColor가 내부에서 pushHistory+autosave 수행 → 여기서 중복 호출 안 함
            textTargets.forEach(tb => window.applyTextBlockColor?.(tb, hex));
          } else if (shapeTargets.length) {
            // prop-shape.js applyColor 규약과 동일: dataset.shapeColor + 그라데이션 해제 + svg.style.color(currentColor fill)
            // ★changed로 조건화 — 동일색 재추출(전건 스킵)에 빈 undo 스텝이 쌓이던 것 방지(고디터QA LOW).
            let changed = 0;
            shapeTargets.forEach(sb => {
              if (sb.dataset.shapeColor === hex && !sb.dataset.shapeGradient && !sb.dataset.shapeFill) return;
              sb.dataset.shapeColor = hex;
              // 이미지(에셋)/바둑판 모드 해제(0918 picker) — 스포이드로 색을 찍으면 단색이다
              if (sb.dataset.shapeFill) window._clearShapeImage?.(sb);
              const svg = sb.querySelector('svg');
              if (svg) {
                if (sb.dataset.shapeGradient) window._clearShapeGradient?.(sb);
                svg.style.color = hex;
              }
              changed++;
            });
            if (changed) { window.pushHistory?.('쉐이프 색 추출'); window.scheduleAutoSave?.(); }
          } else if (frameTargets.length) {
            /* prop-frame.js 배경색(솔리드) 규약과 동일: 그라데이션·이미지 층 해제 + backgroundColor + dataset.bg + ::before 변수 동기 */
            let changed = 0;
            frameTargets.forEach(fr => {
              if (fr.dataset.bg === hex && !fr.style.backgroundImage) return;
              fr.style.backgroundImage = '';
              fr.style.backgroundColor = hex;
              fr.dataset.bg = hex;
              window.syncFrameBgVars?.(fr);
              window.__gdTextTone?.syncFrameTextTone?.(fr);   // FRAME-TEXT-AUTO-TONE ⓐ 스포이트
              changed++;
            });
            if (changed) { window.pushHistory?.('프레임 배경 추출'); window.scheduleAutoSave?.(); }
          } else if (gridCell) {
            /* 패널 「칸 꾸미기 · 배경색」 change 와 같은 문(updateGridBlock patchCell — 히스토리·패널 갱신을 스스로 한다) */
            window.updateGridBlock?.(gridCell.block.id, { patchCell: { r: gridCell.r, c: gridCell.c, bg: hex } });
          } else if (gridLine) {
            gridLine.H.patchLine(gridLine.r, gridLine.c, gridLine.li, { color: hex });
          } else {
            // prop-section.js 색 규약과 동일: dataset.bg + 인라인 배경(이미지 해제)
            // ★동일색 가드 + changed 조건화(고디터QA LOW — 섹션 분기는 가드 자체가 없어 빈 undo가 쌓였다).
            let changed = 0;
            sectionTargets.forEach(sec => {
              if (sec.dataset.bg === hex && sec.style.backgroundImage === 'none') return;
              sec.dataset.bg = hex;
              sec.style.backgroundImage = 'none';
              sec.style.backgroundColor = hex;
              changed++;
            });
            if (changed) { window.pushHistory?.('섹션 배경 추출'); window.scheduleAutoSave?.(); }
          }
        } catch (_) { /* 사용자 취소 — 조용히 무시 */ }
      })();
      return;
    }
  }

  // pinToggle (기본: `)
  const _isPinToggle = window._matchShortcut
    ? window._matchShortcut(e, 'pinToggle')
    : (e.code === 'Backquote' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey);
  if (_isPinToggle) {
    if (document.activeElement?.isContentEditable) return;
    e.preventDefault();
    window.togglePinMode?.();
    return;
  }

  // vectorPen 토글 (기본: P) — 입력/contenteditable 가드
  if (e.code === 'KeyP' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
      // 입력 중이면 펜 토글 안 함 (글자 입력 보존)
    } else {
      e.preventDefault();
      window.toggleVectorPenMode?.();
      return;
    }
  }

  // t13A-02 연필(N) · 붓(⇧B) 토글 — 입력/contenteditable 가드(P 와 같은 꼴). 키 충돌 grep: KeyN·Shift+KeyB 빈 키(⌘B 굵게와 다름)
  if (((e.code === 'KeyN' && !e.shiftKey) || (e.code === 'KeyB' && e.shiftKey)) && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const tag = document.activeElement?.tagName;
    // 막대(#fh-bar) 보정 손잡이·붓 고르기에 포커스가 남아도 키는 먹는다(글자 칸 아님 — 손잡이 뒤 ⇧B 가 거름에 막혀 «연필 N» 그대로였다)
    if (document.activeElement?.closest?.('#fh-bar') || !(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable)) {
      e.preventDefault();
      window.toggleFreehand?.(e.code === 'KeyN' ? 'pencil' : 'brush');
      return;
    }
  }

  // addSection (기본: S)
  const _isAddSection = window._matchShortcut
    ? window._matchShortcut(e, 'addSection')
    : (e.code === 'KeyS' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey);
  if (_isAddSection) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
    e.preventDefault();
    window.addSection?.();
    return;
  }

  // Shift+F1~F9: 섹션 단축키 등록 / F1~F9: 해당 섹션으로 이동 (스타크래프트식)
  // Mac 매직키보드: Fn+F1(이동), Shift+Fn+F1(등록) / Windows: F1(이동), Shift+F1(등록)
  {
    const fMatch = e.code.match(/^F([1-9])$/);
    if (fMatch && !e.metaKey && !e.ctrlKey) {
      // 이스터에그 토글 off 시 F키 점프/등록 건너뜀
      if (window.isEasterEggEnabled && !window.isEasterEggEnabled('fkeyHotkeys')) return;
      const slot = parseInt(fMatch[1]); // 1~9
      if (e.shiftKey) {
        // 등록: 현재 선택된(또는 첫 번째) 섹션을 slot에 저장
        if (document.activeElement?.isContentEditable) return;
        e.preventDefault();
        const sec = document.querySelector('.section-block.selected') || document.querySelector('.section-block');
        if (!sec) return;
        const map = JSON.parse(localStorage.getItem('section-fkey-map') || '{}');
        const _fkId = sec.id || sec.dataset.name || '';
        const _unset = map[slot] === _fkId;   // #264 ⓐ 같은 섹션 ⇧F 다시 = 풀기 · ⓑ 다른 섹션 = 그 키 옮김(맵이 키 → 섹션 한 칸이라 덮어쓰면 옛 섹션에서 빠짐)
        if (_unset) delete map[slot];
        else { Object.keys(map).forEach((k) => { if (map[k] === _fkId) delete map[k]; }); map[slot] = _fkId; }   // ⓐ 한 섹션 한 키(지디 판) — 새로 걸 때만 그 섹션 옛 키 걷음 · 옛 저장(한 섹션 여러 키)은 열 때 안 지움
        localStorage.setItem('section-fkey-map', JSON.stringify(map));
        window.syncSectionFkeyBadges?.();   // #264 ⓒ 레이어 줄 · 우측패널 머리 딱지
        // 등록 피드백: 섹션 레이블 잠깐 강조
        const label = _unset ? null : sec.querySelector('.section-label');
        if (label) {
          label.style.transition = 'background 0.15s';
          label.style.background = 'rgba(45,111,232,0.35)';
          setTimeout(() => { label.style.background = ''; }, 600);
        }
        return;
      } else {
        // 이동: slot에 등록된 섹션으로 스크롤
        e.preventDefault();
        const map = JSON.parse(localStorage.getItem('section-fkey-map') || '{}');
        const secId = map[slot];
        if (!secId) return;
        const target = document.getElementById(secId)
          || [...document.querySelectorAll('.section-block')].find(s => s.dataset.name === secId);
        if (target) {
          // 빠른 smooth 스크롤 (브라우저 기본 smooth보다 3배 빠름, 200ms)
          const wrap = document.getElementById('canvas-wrap');
          if (!wrap) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
          const targetTop = target.getBoundingClientRect().top - wrap.getBoundingClientRect().top + wrap.scrollTop - 40;
          const startTop = wrap.scrollTop;
          const dist = targetTop - startTop;
          const duration = 200;
          const startTime = performance.now();
          const ease = t => t < 0.5 ? 2*t*t : -1+(4-2*t)*t; // easeInOut
          const step = now => {
            const t = Math.min((now - startTime) / duration, 1);
            wrap.scrollTop = startTop + dist * ease(t);
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
        return;
      }
    }
  }

  if (e.key === 'Escape') {
    if ((e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') && !e.target.closest?.('[aria-disabled="true"]')) return;   // #176 K1 — 흐린 칸(aria-disabled · 고칠 것 0)은 Esc 를 안 쥔다 → 앱 몫
    /* ★T-102 — Esc 순서: «떠 있는 메뉴»가 제일 위다. 메뉴가 열려 있으면
       메뉴만 닫고 소진된다 — 선택 풀기·상위로 올라가기(T-058)는 그다음 Esc 몫이다.
       (메뉴가 안 열려 있으면 closeFpMenus() 가 0 을 돌려 기존 흐름이 그대로 간다.) */
    if (closeFpMenus() > 0) return;
    if (window.textScaleExit?.()) return;   // ★t13A-08 — 첫 Esc 는 K 스케일 모드만 끈다(선택은 남김)
    // vectorPen 그리기/편집 모드는 자체 capture 핸들러가 ESC를 먼저 소비함.
    // 안전망: 모드가 살아있으면 종료만 하고 선택 해제는 건너뜀.
    if (document.body.classList.contains('vpen-mode')) { window.exitVectorPenMode?.(); return; }
    if (document.body.classList.contains('vpen-edit-mode')) { window.exitPenEditMode?.(); return; }
    // group-editing 중이면 editing만 해제, 선택은 유지
    const editingGroup = document.querySelector('.group-block.group-editing');
    if (editingGroup) {
      editingGroup.classList.remove('group-editing');
      return;
    }
    if (window.grdClearRange?.()) return;   // ★t3-04 U2b — 첫 Esc 는 칸 범위만 푼다(다음 Esc 는 아래 규칙 그대로)
    /* 0.9.14 표 S4 — 첫 Esc 는 표 칸(본문·헤더) 고르기만 풀고 블럭 패널로(그리드 칸 범위와 같은 규칙) */
    const _tblEsc = document.querySelector('.table-block.selected .tb-table .cell-selected');
    if (_tblEsc) { const _tb = _tblEsc.closest('.table-block'); window.tblClearSelection?.(); window.showTableProperties?.(_tb); return; }
    /* ★0918 grid «상위 선택»(피그마식): 그리드의 줄/칸이 선택돼 있으면 첫 Esc 는 줄 선택만 풀고
       블럭 선택은 유지한다(이 상태의 Backspace = 블럭 삭제). 한 번 더 Esc 면 전체 해제. */
    const _gridSelEsc = document.querySelector('.grid-block.selected');
    if (_gridSelEsc && window.grdGetActiveLine?.(_gridSelEsc)) {
      if (window.grdSelectOuterLine?.(_gridSelEsc)) return;   // ★1109t1A1 — 중첩 안 줄이면 먼저 «바깥 줄»로 한 단계만 오른다
      window.showGridProperties?.(_gridSelEsc, null);
      return;
    }
    if (window.cvbClearCardSel?.()) return;   // 0.9.14 C1 — 첫 Esc 는 고른 카드만 푼다(블럭은 남음)
    if (window.lnEscLine?.()) return;   // ★BT2 D10 — 말풍선·챗도 «줄 선택만» 먼저 푼다(그리드와 같은 규칙)
    if (window.frameGridEscUp?.()) return;   // 대조표 ⑶(#9 · 지디 261207) — 새 그리드도 한 겹씩: 블럭 → 칸 → 그리드 → 풂(옛 :3487-3501 와 같은 결)
    deselectAll();
  }

  /* ⚰️옛 «Cmd/Ctrl + [ / ]» 핸들러(⇧ = 맨 앞/뒤 · 자유 프레임 자식만) — 앞 metaKey 블록이 먼저 잡아 도달 불가였다. IAL-02(0.9.13 187행)에서 걷고 ⇧ 뜻은 moveSelectedBlocks(direction, toEnd) 로 옮겼다. */

  /* ★T-102 — 화살표키는 «고른 블럭» 것이다. 예전엔 이 자리가 비어 있어서
     브라우저 기본동작이 #canvas-wrap 을 밀었다 — 방금 고른 것이 화면 밖으로 나갔다.
     ⛔블럭 «종류 명부»를 새로 적지 않는다 — 성질로 고른다:
       free-layout 프레임의 «직속 자식»이면서 absolute 로 떠 있는 것만 left/top 을 갖는다
       (block-drag.js 의 드래그가 쓰는 바로 그 성질 — dataset.offsetX/Y 와 짝).
     되돌리기: 한 «연타»가 ⌘Z 한 번이다(드래그 한 제스처와 같은 결).
     흐름(stack) 블럭은 밀 곳이 없으니 «아무 일도 안 한다» — 단, 스크롤도 안 한다. */
  {
    const _ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const _dir = (!e.metaKey && !e.ctrlKey && !e.altKey && !e.isComposing) ? _ARROW[e.key] : null;
    if (_dir) {
      const _t = e.target;
      if (_t && (_t.tagName === 'INPUT' || _t.tagName === 'TEXTAREA' || _t.tagName === 'SELECT' || _t.isContentEditable)) return;
      if (document.querySelector('.text-block.editing, .label-group-block.editing, .modal-block.editing')) return;
      const _sel = _deepestCanvasSelection();
      // 섹션«만» 고른 상태는 예전처럼 캔버스 스크롤로 둔다(좁은 대상이 먼저다).
      if (_sel && !_sel.classList.contains('section-block')) {
        e.preventDefault();
        const _movers = _freeNudgeTargets();
        /* t13D-01(현빈 결정 261120 · 지디 추천 ①~⑥) — 좌표 없는 «흐름» 블럭: ⇧↑↓ = 섹션 안 이전/다음 흐름 단위 고르기(끝↔처음 순환) ·
           ←→ 무동작 · ↑↓(⇧ 없이) 는 갭이면 아래 갭 높이 갈래로 넘긴다(예전엔 이 return 이 먼저라 갭 ↑↓ 높이가 «죽은 길»이었다 — 정적 읽기) · 글 편집·입력칸은 위에서 이미 거름 */
        const _gapFall = !_movers.length && !e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && _sel.classList.contains('gap-block');
        if (!_movers.length && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          if (!document.querySelector('.grd-line-selected')) _selectFlowSibling(_sel, e.key === 'ArrowUp' ? -1 : 1);   // ⑥ 그리드 줄 고름이면 무동작
          return;
        }
        if (_movers.length) {
          const _step = e.shiftKey ? 10 : 1;
          const _now = Date.now();
          if (_now - (window._nudgeBurstAt || 0) >= 700) pushHistory('블럭 이동');
          window._nudgeBurstAt = _now;
          _movers.forEach(m => {
            const nx = Math.round(parseFloat(m.style.left) || 0) + _dir[0] * _step;
            const ny = Math.round(parseFloat(m.style.top)  || 0) + _dir[1] * _step;
            m.style.left = nx + 'px';
            m.style.top  = ny + 'px';
            m.dataset.offsetX = String(nx);
            m.dataset.offsetY = String(ny);
            if (m.dataset.overlayBlock === 'true') window._overlaySecClip?.(m);   // 419행 — 떠 있는 것만 섹션 밖 크롭 다시(끌기 길과 같은 문 · 스티커는 제 --sec-clip 이라 거름)
          });
          const _m0 = _movers[0];
          /* 192 ⑤(미카사 9판) — 떠 있는 것은 패널 X/Y 를 공용 한 길로(도형·에셋·아이콘·벡터·프레임·표… · 옛 판은 txt-/lg- 칸만 고쳐 다시 골라야 바뀜) */
          if (window.OverlayFloat?.isFloat?.(_m0)) window.OverlayFloat.syncPanelXY(_m0);
          else {
            const _xNum = document.getElementById('txt-x-number') || document.getElementById('lg-x-number');
            const _yNum = document.getElementById('txt-y-number') || document.getElementById('lg-y-number');
            if (_xNum) _xNum.value = Math.round(parseFloat(_m0.style.left) || 0);
            if (_yNum) _yNum.value = Math.round(parseFloat(_m0.style.top)  || 0);
          }
          window.scheduleAutoSave?.();
        }
        if (!_gapFall) return;
      }
    }
  }

  /* t13B-03 R2 — Enter = 직계 자식 · ⇧Enter·\ = 부모(위 _selectChildLayers 머리말). 못 고르면(글자 하나 등) 아래 옛 Enter(글자 편집)로 흘린다. */
  if ((e.code === 'Enter' || e.code === 'NumpadEnter' || (e.code === 'Backslash' && !e.shiftKey)) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.isComposing) {
    const _t = e.target;
    const _typing = _t && (_t.tagName === 'INPUT' || _t.tagName === 'TEXTAREA' || _t.tagName === 'SELECT' || _t.isContentEditable);   // 글 편집 중 = 초점이 contentEditable(핸들러 첫 문장도 막는다)
    /* ★리뷰 261126(지디 76) ⑤ — 단추·레이어 줄(role=button) 초점의 Enter 는 그 단추 몫이다(레이어 줄 Enter = 그 줄 클릭 → 여기서 한 겹 더 내려가 두 겹이 됐다) · 이미 먹힌 키도 안 본다 */
    /* ★리뷰2(지디 76) ① — 레이어 줄(.layer-item·.layer-row-header · role=button)은 빼고 본다: 그 줄은 이미 골라진 블럭이면 Enter 를 안 먹고(layer-panel-items _rowKey) 여기로 넘긴다 */
    const _b = _t?.closest?.('button, a[href], [role="button"], [role="menuitem"], [role="option"]');
    const _btn = e.defaultPrevented || (!!_b && !_b.matches('.layer-item, .layer-row-header'));
    if (!_typing && !_btn && ((e.code === 'Backslash' || e.shiftKey) ? _selectParentLayer() : _selectChildLayers())) { e.preventDefault(); return; }
  }

  // 블록 추가 단축키: addGap/addText/addAsset (사용자 설정 가능, 기본 G/T/A — IME 안전: e.code 사용)
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (!e.altKey && _dimPressed) return;   // ⓑ dis-key — 흐린 칸 누른 뒤 친 맨 글자 = 단축키 아님(위 pointerdown)

    // #13 ⌥+a/s/d → 선택 블록을 부모 섹션(section-inner) 기준 좌/중/우 정렬(a=좌·s=중·d=우).
    //   숫자 네임스페이스(갭 프리셋 1~8·텍스트타입 1~5) 충돌 회피 위해 ⌥+숫자에서 ⌥+글자로 이전(현빈 지시).
    //   ★add-asset(plain A)·add-section(plain S)보다 «먼저» 선점 — alt 요구라 plain A/S/D는 이 분기를 스킵해 기존 동작 유지.
    //   ★preventDefault로 맥 Option+letter 특수문자(å/ß/∂) 삽입 억제. 편집 중은 상단(1183 contentEditable 가드)에서 이미 차단.
    /* 13249 ④ ⌥L = 고른 것 아래 전부 접기 · 고른 것 없으면 패널 전부(Figma «Collapse layers») · 키 겹침 0(settings-store·editor 전수) */
    if (e.altKey && e.code === 'KeyL' && !document.activeElement?.isContentEditable && window.frameGridCreateOk?.()) {   // 경6 — 0.9.14 = 관리자만(비관리자 ⌥L = 옛대로 무동작)
      // 편집 중 = 글자 입력(editing-guard-roster 명부 자리 늘리지 않는 꼴)
      e.preventDefault();
      const body = document.getElementById('layer-panel-body'); if (!body) return;
      const groups = [...body.querySelectorAll('.layer-row-group')];
      const sel = [...document.querySelectorAll('#canvas .selected:not(.section-block)')].map((b) => b._layerSectionEl || groups.find((g) => g._dragTarget === b)).filter(Boolean);
      (sel.length ? sel : [...body.querySelectorAll('.layer-section')]).forEach((g) => { g.classList.add('collapsed'); window._layerFoldDeep?.(g, false); });
      return;
    }
    if (e.altKey && ['KeyA', 'KeyS', 'KeyD'].includes(e.code) && !document.querySelector('.text-block.editing')) {
      e.preventDefault();
      alignSelectedToParent({ KeyA: 'left', KeyS: 'center', KeyD: 'right' }[e.code]);
      return;
    }

    /* ★1020t2a2 — 맨 [ / ] 로 스크래치 레이어 순서(현빈 「[ 와 ] 만으로 스크래치패드 간 레이어 순서 변경」).
       몸은 ⌘[ / ⌘] 와 같은 window.scratchLayerOrder(같은 가드 · 같은 이력) — 스크래치가 안 골라졌으면 false 라 아무 일도 안 한다
       (맨 [ ] 에는 원래 캔버스 동작이 없다 ⇒ 캔버스 쪽으로 흘려도 바뀌는 것 0). */
    if (!e.altKey && !e.isComposing && (e.code === 'BracketLeft' || e.code === 'BracketRight')) {
      if (window.scratchLayerOrder?.(e.code === 'BracketLeft' ? 'up' : 'down')) { e.preventDefault(); return; }
    }
    const _ms = window._matchShortcut;
    const _isAddGap   = _ms ? _ms(e, 'addGap')   : (e.code === 'KeyG');
    const _isAddText  = _ms ? _ms(e, 'addText')  : (e.code === 'KeyT');
    const _isAddAsset = _ms ? _ms(e, 'addAsset') : (e.code === 'KeyA');
    /* ★그리드 우선처리(T-A, 2026-09-16) — 그리드 셀/줄이 선택돼 있으면 T/G 가 «그 칸에
       줄을 추가»하고 소진된다(전역 텍스트/갭 블록 추가로 안 흘러간다). isComposing 가드는
       한글 조합 중 keydown 이 «두 번」 튀는 사고(korean-ime-enter-double-commit 계열)를 막는다. */
    if (_isAddGap && !e.isComposing) {
      e.preventDefault();
      if (window.grdAddLineToSelectedCell?.('gap')) return;
      if (window.lnAddLineToSelected?.('gap')) return;   // ★BT2 D10 — 말풍선·챗의 고른 줄 다음에 여백 줄
      window.addGapBlock?.(undefined, { asSibling: true }); return;   // F1 — 키보드 입구
    }
    if (_isAddText && !e.isComposing) {
      e.preventDefault();
      if (window.grdAddLineToSelectedCell?.('body')) return;
      if (window.lnAddLineToSelected?.('body')) return;  // ★BT2 D10 — 말풍선·챗의 고른 줄 다음에 본문 줄
      window.addTextBlock?.('body'); return;
    }
    /* ★t13A-03 — 맨 A = 펜 앵커 편집(Illustrator 직접 선택) «펜 문맥일 때만»: 펜 그리는 중 · 펜 편집 중 · 펜 패스 벡터 하나 고름.
       그 밖은 penEditFromContext 가 false → 아래 에셋 메뉴 그대로. 그리드 우선(T/G/K)과 같은 «문맥 먼저» 꼴 · 설정에서 addAsset 을 바꿔도 펜 A 는 A. */
    if (e.code === 'KeyA' && !e.altKey && !e.isComposing && window.penEditFromContext?.()) { e.preventDefault(); return; }
    if (_isAddAsset) { e.preventDefault(); window.toggleFpDropdown?.('fp-asset-dropdown'); return; }
    /* ★T307(현빈 261109) — 맨 D = 그리드(0916 부터 새 그리드) · 맨 F = 프레임. 하드코딩(K 선례 · 설정 레지스트리 밖). 가드는 T 와 같은 것(편집 중·입력칸·⌘^⇧ 위에서 빠짐).
       ⌥D(우정렬)는 위에서 먼저 return · 여기 !altKey 는 그 순서에 기대지 않으려는 것. _isAdd* «다음»이라 사용자가 T/G/A 를 D/F 로 바꿔 두면 그쪽이 이긴다. */
    if (!e.altKey && !e.isComposing && (e.code === 'KeyD' || e.code === 'KeyF')) {
      e.preventDefault();
      if (e.code === 'KeyD') window.addFrameGrid?.(); else window.addFrameBlock?.();   // 0916(현빈 · 지디 261222) — D = 새 그리드(툴바 «그리드(새)» 와 같은 함수 · 누구나)
      return;
    }
    // ★아이콘 새 줄(K) — 그리드 전용, 하드코딩(설정 리매핑 레지스트리는 이번 범위 밖).
    if (e.code === 'KeyK' && !e.isComposing) {
      if (window.grdAddIconToSelectedCell?.()) { e.preventDefault(); return; }
      if (window.lnAddIconToSelected?.()) { e.preventDefault(); return; }   // ★1013t1B2 C4 — laurel 칸/줄에도(그리드 다음 · T/G 와 같은 꼴)
      /* #361 — 새 그리드 칸(_activeFrame = 칸)도 옛 K 와 같게 아이콘 고르기 창 · 콜백 없이 열면 툴바 아이콘 길(addIconifyBlock → _insertToFlowFrame = 그 칸 안 새 블럭) */
      if (window.isFrameGridCell?.(window._activeFrame) && !window._activeFrame.querySelector('.selected') && window.openIconifyModal) { e.preventDefault(); window.openIconifyModal(); return; }   // f8 ✘ — «칸 자체» 고름일 때만(칸 안 블럭을 고른 채면 옛 길 = 텍스트 스케일 등)
      if (!e.altKey && window.textScaleToggle?.()) { e.preventDefault(); return; }   // ★t13A-08 — 아이콘 게이트가 안 먹었고 텍스트 하나면 스케일 모드 켜고/끄기(js/text-scale-tool.js)
    }
    // ★t13A-08 맨 V = 모든 도구 모드 끝(js/tool-modes.js 명부) — 끈 게 있을 때만 키를 먹는다
    if (e.code === 'KeyV' && !e.altKey && !e.isComposing && window.exitToolModes?.()) { e.preventDefault(); return; }

    // Enter → 선택된 텍스트 블록 편집 모드 진입
    if (e.code === 'Enter') {
      const tb = document.querySelector('.text-block.selected');
      if (tb && typeof tb._enterTextEditMode === 'function') {
        e.preventDefault();
        tb._enterTextEditMode();
        return;
      }
    }

    // 갭 블록 프리셋: 1=20, 2=40, 3=80, 4=120, 5=160, 6=200, 7=240, 8=280 (텍스트 편집 중이면 무시)
    // !e.altKey 가드(유지): 정렬이 ⌥+a/s/d로 이전됐어도 ⌥+숫자는 «inert»로 둔다(Option+digit 특수문자·오발동 방지). plain 숫자는 정상.
    if (!e.altKey && ['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8'].includes(e.code)) {
      if (!document.querySelector('.text-block.editing')) {
        const gb = document.querySelector('.gap-block.selected');
        if (gb) {
          e.preventDefault();
          const presets = { Digit1: 20, Digit2: 40, Digit3: 80, Digit4: 120, Digit5: 160, Digit6: 200, Digit7: 240, Digit8: 280 };
          const h = presets[e.code];
          gb.style.height = h + 'px';
          const sl = document.getElementById('gap-slider');
          const nb = document.getElementById('gap-number');
          if (sl) sl.value = h;
          if (nb) nb.value = h;
          // #15 프로퍼티 패널 갭 프리셋 버튼 active를 높이에 맞춰 동기화 (패널 미개방 시 0개 → 무해)
          const pp = document.getElementById('propPanel') || document;
          pp.querySelectorAll('.gap-preset-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.h) === h));
          window.scheduleAutoSave?.();
          pushHistory();
          return;
        }
      }
    }

    // 텍스트 타입 단축키: 1=H1, 2=H2, 3=H3, 4=Body, 5=Caption (텍스트 편집 중이면 무시)
    // !e.altKey 가드(유지): 정렬이 ⌥+a/s/d로 이전됐어도 ⌥+숫자는 inert로 둔다(오발동 방지). plain 숫자는 정상.
    if (!e.altKey && ['Digit1','Digit2','Digit3','Digit4','Digit5'].includes(e.code)) {
      if (document.querySelector('.text-block.editing')) return; // 편집 중 차단
      const tb = document.querySelector('.text-block.selected');
      if (!tb) return;
      // 0920r4 texttype: 라이너는 타입이 없다(패널도 Type 토글 숨김, prop-text.js M2) — 미러 .tb-liner 를 건드리지 않는다
      if (tb.classList.contains('liner-block')) return;
      /* ★BT2 — 줄 모드 말풍선: 본체 클래스를 바꾸면 줄마다 인라인 크기라 «값만 남고 화면은 그대로»(실측: tb-h1 저장·보이는 줄 무변). 거절하고 알린다. */
      if (tb.classList.contains('speech-bubble-block') && tb.dataset.lines !== undefined) {
        e.preventDefault();
        window.showToast?.('⚠️ 줄이 있는 말풍선은 숫자 키로 종류를 못 바꿉니다 — 줄을 골라 「줄 종류」에서 바꾸세요');
        return;
      }
      e.preventDefault();
      const typeMap = { 'Digit1': ['tb-h1','heading'], 'Digit2': ['tb-h2','heading'], 'Digit3': ['tb-h3','heading'], 'Digit4': ['tb-body','body'], 'Digit5': ['tb-caption','caption'] };
      const phMap = { 'tb-h1':'제목을 입력하세요', 'tb-h2':'소제목을 입력하세요', 'tb-h3':'소항목을 입력하세요', 'tb-body':'본문 내용을 입력하세요.', 'tb-caption':'캡션을 입력하세요' };
      const [cls, dtype] = typeMap[e.code];
      const contentEl = tb.querySelector('[contenteditable]') || tb.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet');
      if (!contentEl) return;
      window.pushHistory?.();
      setTextTypeClass(contentEl, cls);   // 0920r4 texttype: className 통째 대입 금지(.tgs·.tfx-* 유실 → 그림자가 글자 위로)
      tb.dataset.type = dtype;
      // 유형 변경 = 스타일 프리셋 적용. inline fontSize 제거 → CSS 유형 표준크기 적용
      // (tb-h1 104 / tb-h2 72 / tb-h3 52 / tb-body 36). 이후 +/-로 미세조정 가능.
      contentEl.style.fontSize = '';
      window.frameGridCellTextSize?.(tb, contentEl, cls);   // 13249 ⑨ 칸 안이면 표준 대신 칸 글 크기(36/32/28/24) · 칸 밖 = 위 그대로
      const _wasPh = contentEl.dataset.isPlaceholder === 'true';   // 0.9.16 카드 목록 — 아래 자가보정 앞 자리글 여부(카드 안 짧은 자리글 유지용)
      // TODO-QA: 타입 변환 시 data-placeholder 텍스트도 새 타입에 맞게 갱신
      // 잘못 켜진 placeholder 플래그 정정 — 실제 글자가 있으면 플래그 끔(block-drag.js:496 자가보정과 동일 기준)
      if (contentEl.dataset.isPlaceholder === 'true' && contentEl.textContent.trim() !== '') {
        delete contentEl.dataset.isPlaceholder;
      }
      // 의도적 빈 줄(data-blank)이면 placeholder 문구 덮어쓰기 skip — 빈 블록 유지
      // (EMPTY) 승격 판정은 blur(런타임 Enter 신호) 한 곳에서만 한다. 타입변경 경로엔
      // Enter 신호가 없어 has-breaks 헬퍼를 쓰면 "전부삭제 leftover <br>"을 빈줄로 오판해
      // 회귀가 저장본에 전파된다. → 여기선 이미 승격된 data-blank='true'만 존중(U5 방식).
      let isBlank = contentEl.dataset.blank === 'true' || tb.dataset.blank === 'true';
      if (!isBlank && contentEl.dataset.isPlaceholder === 'true' && phMap[cls]) {
        contentEl.dataset.placeholder = phMap[cls];
        contentEl.innerHTML = phMap[cls];
      } else if (phMap[cls]) {
        contentEl.dataset.placeholder = phMap[cls];
      }
      window.cardListTypeChanged?.(tb, contentEl, _wasPh);   // 0.9.16 카드 목록 보완 ④(지디 판) — 카드 안 = «제목»/«설명» 그대로 · 카드 밖 손 0
      // 레이어 패널 이름 동기화: 자동이름 모드(사용자 rename 없음)일 때만 유형 라벨 갱신
      if (!tb.dataset.layerName) {
        const nameSpan = tb._layerItem?.querySelector('.layer-item-name');
        if (nameSpan) nameSpan.textContent = (dtype === 'heading') ? 'Heading' : (dtype === 'caption') ? 'Caption' : 'Body';
      }
      afterTextTypeChange(contentEl);   // 0920r4 texttype: 새 타입 기준으로 그라데이션 글자 그림자 파생값 재계산
      window.showTextProperties?.(tb);
      return;
    }
  }

  // ── 크기 세부조정: +/- (수정키 없음). 텍스트=fontSize, 갭=height. 줌은 ⌘+/-라 충돌 없음 ──
  // '+'는 Shift+Equal이라 e.code로 매칭(shift 무관). 기본 step 작게(세부조정), Shift로 큰 step.
  if (!e.metaKey && !e.ctrlKey && !e.altKey) {
    if (!(e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
      const isPlus  = e.code === 'Equal' || e.code === 'NumpadAdd';
      const isMinus = e.code === 'Minus' || e.code === 'NumpadSubtract';
      if ((isPlus || isMinus) && !document.querySelector('.text-block.editing')) {
        const tb = document.querySelector('.text-block.selected');
        const gb = document.querySelector('.gap-block.selected');
        if (tb) {
          const contentEl = tb.querySelector('[class^="tb-"]');
          if (contentEl) {
            e.preventDefault();
            const cur = parseFloat(getComputedStyle(contentEl).fontSize) || 16;
            const step = e.shiftKey ? 4 : 1;
            const next = Math.min(400, Math.max(4, cur + (isPlus ? step : -step)));
            contentEl.style.fontSize = next + 'px';
            coalesceSizeHistory(tb, '글자 크기');
            window.scheduleAutoSave?.();
            window.showTextProperties?.(tb);
          }
          return;
        }
        if (gb) {
          e.preventDefault();
          const step = e.shiftKey ? 20 : 4;
          const cur = gb.offsetHeight;
          const next = Math.min(window.GAP_MAX ?? 2000, Math.max(window.GAP_MIN ?? 0, cur + (isPlus ? step : -step)));
          gb.style.height = next + 'px';
          const sl = document.getElementById('gap-slider');
          const nb = document.getElementById('gap-number');
          if (sl) sl.value = next;
          if (nb) nb.value = next;
          (document.getElementById('propPanel') || document).querySelectorAll('.gap-preset-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.h) === next));   // 프리셋 칸 불(숫자키 갈래와 같은 꼴 · t13D-01 실물 png 에서 찾음)
          coalesceSizeHistory(gb, '간격 조정');
          window.scheduleAutoSave?.();
          return;
        }
      }
    }
  }

  // ── 갭 블록 높이 조정: 방향키(수정키 없음) — t13D-01: ⇧↑↓ 는 «고르기 이동»이라 큰 단계(±20)는 걷음(패널 슬라이더·숫자가 대신) ──
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
    if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
    const selGap = document.querySelector('.gap-block.selected');
    if (selGap) {
      e.preventDefault();
      const step = 4;
      const delta = e.key === 'ArrowUp' ? -step : step;   // 현빈 261216 · 지디 ⓐ — ↑ = 줄어듦 · ↓ = 늘어남(⇧+/− 큰 칸은 + = 늘림 그대로)
      const cur = selGap.offsetHeight;
      const next = Math.min(window.GAP_MAX ?? 2000, Math.max(window.GAP_MIN ?? 0, cur + delta));
      selGap.style.height = next + 'px';
      // 패널 슬라이더/숫자 동기화
      const sl = document.getElementById('gap-slider');
      const nb = document.getElementById('gap-number');
      if (sl) sl.value = next;
      if (nb) nb.value = next;
      (document.getElementById('propPanel') || document).querySelectorAll('.gap-preset-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.h) === next));   // 프리셋 칸 불(숫자키 갈래와 같은 꼴 · t13D-01 실물 png 에서 찾음)
      window.scheduleAutoSave?.();
      return;
    }
  }

  /* ── 그리드 칸 «안의 줄»을 ⌘←/→ 로 «옆 칸»으로 옮긴다 (T-227, 0927) ──────────
     ★키를 왜 ⌘←/→ 로 골랐나 — ⌘↑/↓ 는 이미 «같은 칸 안 위/아래»다(T-220 ⓐ). 칸은 옆으로
       늘어서 있으니 ←/→ 가 그 뜻을 그대로 담는다. ★그리고 이 저장소에서 ⌘←/→ 는 «비어
       있었다» — 전수로 쟀다: `git grep -nIE "ArrowLeft|ArrowRight" -- js/ main/ index.html` ⇒
       js/editor.js 의 _ARROW 한 곳뿐이고, 그것은 `!e.metaKey` 일 때만 든다(오버레이 nudge).
     ⛔줄이 안 골라졌으면 «아무 일도 안 한다» — false 로 흘려보내 예전처럼 둔다(⌘↑/↓ 와 달리
       여기엔 이어받을 «블럭 이동»이 없다. 새 뜻을 지어내지 않는다).
     ★놓을 «자리»는 묻지 않는다 — 도착 칸의 «끝»에 붙인다. 자리를 고르는 것은 드래그(T-228)
       몫이다(그 카드에 「⌘방향키만으로는 부족할 수 있다」고 미리 적혀 있다). */
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (e.metaKey || e.ctrlKey)) {
    if (document.querySelector('.text-block.editing, .label-group-block.editing')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    if (moveGridLineAcrossCells({ dir: e.key === 'ArrowLeft' ? -1 : 1 })) { e.preventDefault(); return; }
    /* SLIDE-CELL-REORDER-01(141) — 펼친 슬라이드의 «칸 자신»을 골랐으면 칸 순서(그리드 줄이 안 골라졌을 때만 여기 온다 · 칸 안 블럭 고름이면 false) */
    if (window.moveSelectedSlideCell?.(e.key === 'ArrowLeft' ? -1 : 1)) { e.preventDefault(); return; }
  }

  // ── 키보드 Nudge: 블록 이동 Cmd+방향키 (편집 중이거나 입력 포커스 시 무시) ──
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && (e.metaKey || e.ctrlKey)) {
    if (document.querySelector('.text-block.editing, .label-group-block.editing')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    /* ★그리드 칸 «안의 줄»이 골라져 있으면 ⌘↑/↓ 는 «그 줄»을 칸 안에서 옮긴다 (0926).
       ⛔블럭 이동보다 «먼저» 묻는다 — 아래 selBlock 조회는 `.selected` 만 보는데, 줄을
         골라도 .grid-block 에는 여전히 .selected 가 붙어 있다(줄은 모델(WeakMap)에만
         선택된다 — grd-line-selected 는 «마커»일 뿐이다). 그래서 뒤에 두면 줄을 옮기려던
         키가 `closest('.row')` 를 집어 «그리드 블럭 통째»를 옮긴다 — 현빈 2026-09-26 실측.
       ★pushHistory 보다 앞이다: 막는 쪽(중첩)은 아무것도 안 쓰고 돌아가고, 옮기는 쪽은
         updateGridBlock 이 «쓰기 직전에» 스스로 1회 쌓는다. */
    if (moveGridLineFromCanvas({ dir: e.key === 'ArrowUp' ? -1 : 1 })) { e.preventDefault(); return; }
    // 섹션 외 모든 selected 요소를 블록으로 취급 (iconify/shape/sticker/laurel 등 누락 방지)
    /* ★수지④(2026-10-08) — 드릴인(프레임 클릭 → 자식 클릭) 상태엔 프레임과 자식이 «둘 다» .selected 다.
       DOM 첫째를 고르면 프레임이 뽑혀 «자식»이 아니라 «프레임»이 섹션에서 움직였다(실측 SM1). ⇒ 다른 후보를 «안에 품지 않은» 가장 안쪽을 고른다.
       (안 겹친 다중 선택은 예전과 같다 — 첫째가 곧 가장 안쪽.) */
    const _selCands = [...document.querySelectorAll('.selected')]
      .filter(el => el !== document.body
        && !el.classList.contains('section-block')
        && !el.classList.contains('layer-item')
        && el.id);
    const selBlock = _selCands.find(el => !_selCands.some(o => o !== el && el.contains(o)));
    const selSection = document.querySelector('.section-block.selected');
    /* 현빈 13111 89 — 새 그리드 칸 안 블럭 = 칸 직속 자식(블럭 또는 그 row)을 칸 안 형제끼리 옮김. 옛 길은 closest('.row'/'.frame-block') 가
       칸 자체를 집어 칸끼리 DOM 순서만 바꿈(칸 자리 = grid-row/column 이라 캔버스 무변 · 레이어만 바뀜) */
    /* 레드팀 NEWGRID-RT-F8 — 칸 «자체»를 고르고 ⌘↑↓ = 무동작 · 이력 0(칸 자리는 grid-row/column 이라 DOM 순서만 바뀌어 캔버스 무변·레이어 꼬임·먹통 한 칸) · ⌘[ ⌘](frame-grid.js:771)와 같게 */
    if (window.isFrameGridCell?.(selBlock)) {   /* F9 술어(탑 리뷰 nit) */ e.preventDefault(); return; }
    const _gcell = selBlock && !window.isFrameGridCell?.(selBlock) ? selBlock.parentElement?.closest('[data-grid-cell="true"]') : null;
    const _inCell = _gcell ? [..._gcell.children].find((ch) => ch.contains(selBlock)) : null;
    const moveTarget = _inCell || (selBlock
      ? (selBlock.classList.contains('gap-block') || selBlock.classList.contains('frame-block')
          ? selBlock
          // row 없으면 frame-block fallback — text-block이 frame-block 직접 자식 케이스 등
          : (selBlock.closest('.row') || selBlock.closest('.frame-block') || selBlock))
      : selSection);
    if (moveTarget) {
      e.preventDefault();
      const parent = moveTarget.parentElement;
      if (!parent) return;
      /* t13E-03(현빈 261122) — 떠 있는(섹션 직속 · data-overlay-block) 단위는 흐름 순서가 없다. 옛 판은 형제 = 섹션 껍데기(바닥 손잡이·툴바)와 자리를 바꿔
         ⌘↑ = 보이는 변화 0 · ⌘↓ = 무동작이었다(탐침 실측). ⇒ 겹침 순서(⌘[ / ⌘] 와 같은 moveSelectedBlocks ㈎ · 'up' = 뒤로)로 보낸다. */
      if (parent.classList.contains('section-block') && moveTarget.dataset?.overlayBlock === 'true') { moveSelectedBlocks(e.key === 'ArrowUp' ? 'up' : 'down'); return; }
      if (e.key === 'ArrowUp') {
        const prev = moveTarget.previousElementSibling;
        if (prev && !prev.classList.contains('drop-indicator')) parent.insertBefore(moveTarget, prev);
      } else {
        const next = moveTarget.nextElementSibling;
        if (next && !next.classList.contains('drop-indicator')) parent.insertBefore(next, moveTarget);
      }
      // 이동 전 선택 상태 수집
      const moveTargetId = moveTarget.id;
      const selBlockIds = selBlock ? [selBlock.id].filter(Boolean) : [];
      const selSectionId = selSection ? selSection.id : null;
      window.buildLayerPanel();
      pushHistory('블록 이동');
      // buildLayerPanel 후 선택 상태 복원
      if (selSectionId) {
        const sec = document.getElementById(selSectionId);
        if (sec) {
          sec.classList.add('selected');
          if (sec._layerItem) { sec._layerItem.classList.add('active'); sec._layerItem.style.background = 'var(--ui-bg-card)'; }
        }
      }
      selBlockIds.forEach(id => {
        const b = document.getElementById(id);
        if (!b) return;
        b.classList.add('selected');
        if (b._layerItem) { b._layerItem.classList.add('active'); b._layerItem.style.background = 'var(--ui-bg-card)'; }
      });
      return;
    }
  }

  const isDelete = e.key === 'Delete' || e.key === 'Backspace';
  if (isDelete) {
    // 텍스트 편집 중이거나 input에 포커스가 있으면 기본 동작 유지
    if (document.querySelector('.text-block.editing, .label-group-block.editing')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    if (window.grdRangeBlocksKey?.(e)) return;   // ★t3-04 U2b D4 — 칸 범위가 살아 있으면 삼키고 알림(prop-grid.js)
    // 캔버스 선택 삭제 — ⌘X(잘라내기)와 공유. consumed=true면 기본동작 차단.
    if (deleteSelectedFromCanvas()) e.preventDefault();
    return;
  }
});

/* Tab → 글자 크기 칸 (현빈 261114) — 텍스트 블럭 «하나만» 골랐을 때만 · 여러 개면 패널이 다른 칸(prop-multisel #msp-font-size)이라 안 간다 */
function _tabToFontSize() {
  const ae = document.activeElement;
  if (ae && ae !== document.body && (!ae.closest?.('#canvas') || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) return false;
  if (document.querySelector('.text-block.editing, .label-group-block.editing')) return false;
  if (document.body.classList.contains('preview-mode')) return false;
  const sel = [...document.querySelectorAll(CANVAS_SEL_BLOCKS_AND_SHAPE)].filter(b => b.closest('#canvas'));
  if (sel.length !== 1 || !sel[0].classList.contains('text-block')) return false;
  const fs = document.getElementById('txt-size-number');
  if (!fs || fs.disabled || !fs.getClientRects().length) return false;   // 패널이 닫혔거나 칸이 없다
  fs._tabFromCanvas = true;
  fs.focus();
  fs.select?.();
  return true;
}
/* Tab 으로 온 칸은 Enter·Esc 로 끝나면 캔버스로 돌아간다(블럭은 골라진 채).
   ★window 캡처 = 커밋 가드(prop-number-commit-guard.js · document 캡처)보다 «먼저» 표만 하고, blur 는 한 틱 뒤 —
     가드가 Enter 커밋 뒤 칸에 포커스를 되돌리는 것(블럭 지움 사고 방지)은 Tab 으로 온 경우에만 여기서 푼다. */
window.addEventListener('keydown', (e) => {
  const el = e.target;
  if (!el?._tabFromCanvas || (e.key !== 'Enter' && e.key !== 'Escape')) return;
  el._tabFromCanvas = false;
  setTimeout(() => { if (document.activeElement === el) el.blur(); }, 0);
}, true);
document.addEventListener('focusout', (e) => { if (e.target?._tabFromCanvas) e.target._tabFromCanvas = false; });

/* ══ 그리드 칸 «안의 줄»을 ⌘↑/↓ 로 옮긴다 — 0926 ═══════════════════════════
 * ★게이트는 deleteSelectedFromCanvas(⌫)의 그 꼴을 «그대로» 따른다 — 같은 주소(grdGetActiveLine)를
 *   같은 순서로 묻는다: ⑴단독 선택인가(grdIsSoleSelected) ⑵중첩(np)인가 ⑶바깥 줄(li)인가.
 *   ⛔판정을 여기서 새로 짜지 마라 — 두 벌이 갈리면 「⌫ 는 줄을 지우는데 ⌘↑ 는 블럭을 옮긴다」가 된다.
 * ★범위 ⓐ만 — «바깥 줄»을 «같은 칸 안»에서만 옮긴다. 칸 사이·행 사이 이동은 이 카드 밖이다.
 * @returns {boolean} 소비했으면 true(호출부가 preventDefault + return). false 면 «블럭 이동»으로 흐른다. */
/** ⌘방향키 손잡이들이 «같은 순서로» 묻는 게이트 한 벌 — 0927 T-227 에서 뽑았다.
 *
 * ★왜 뽑았나 — 손잡이가 «둘»이 됐다(⌘↑/↓ 같은 칸 안 · ⌘←/→ 다른 칸으로). 판정을 두 벌로 두면
 *   「⌘↑ 는 줄을 옮기는데 ⌘← 는 블럭을 옮긴다」가 된다. ⛔복붙하지 마라 — grdAddLine 머리말의
 *   그 규약(각자 splice 를 복붙하지 않는다)이 «게이트»에도 그대로다.
 * ★묻는 순서는 ⌫(deleteSelectedFromCanvas)의 그 꼴을 «그대로» 따른다:
 *   ⑴단독 선택인가(grdIsSoleSelected) ⑵중첩(np)인가 ⑶바깥 줄(li)인가.
 * @returns {{block:HTMLElement, addr:object, nested:boolean}|null}
 *   null = 쓸 줄이 없다(호출부는 false 로 흘려 «블럭 이동»이 되게 둔다).
 *   nested:true = 중첩 «안»의 줄이다 — 호출부는 «소비만» 하고 아무것도 옮기지 않는다. */
function _gridActiveOuterLine() {
  /* ★⑵-B②(2026-10-06) — ★버블·챗도 묻는다. 예전엔 이 첫 줄이 `.grid-block.selected` ★하나였고,
   *   그래서 ⌫·T·G·Esc 는 버블·챗에 먹는데(line-host.js) ★«옮기기»만 꺼져 있었다
   *   — 현빈 「이게 똑같지 않니 구조가?」의 그 자리다.
   * ★아래 게이트 셋(단독선택 → 중첩(np) 막기 → 바깥 줄)은 ★한 글자도 안 바꿨다 — 블럭을 «찾는» 자리만 넓혔다.
   * ⛔버블·챗에는 중첩(np)이 ★없다 — 그 가지는 그리드에서만 선다(값이 안 들어온다). */
  const gridSel = document.querySelector('.grid-block.selected')
    || document.querySelector('.speech-bubble-block.selected, .chat-block.selected, .comparison-block.selected, .laurel-block.selected');   // ★1012t1D2 비교 칸 줄도(line-host 세 번째 주인) · ★1013t1B2 laurel(네 번째)
  let gridAddr = gridSel ? window.grdGetActiveLine?.(gridSel) : null;
  /* ★단독 선택일 때만 — ⌘클릭 다중선택·붙여넣기 뒤 [원본(활성줄)+사본] 은 사용자가 «블럭들»을
     보고 있다. 거기서 첫 그리드의 활성줄만 보고 줄을 옮기면 블럭은 그대로인데 줄만 조용히 바뀐다
     (⌫ 쪽에서 실제로 났던 누수 — 0918r2 T-058). 그땐 줄 선택을 끝내고 블럭 이동으로 흘려보낸다. */
  if (gridAddr && typeof window.grdIsSoleSelected === 'function' && !window.grdIsSoleSelected(gridSel)) {
    window.grdDropLineSelection?.(document.getElementById('canvas'));
    gridAddr = null;
  }
  if (!gridSel || !gridAddr) return null;
  /* ★1012t1G1 — 말풍선 «가상 본문 줄»(line-host.js lnIsBubbleBodyLine)은 옮길 줄이 없다(본문 = 블럭) ⇒ null 로 흘려 «블럭 이동». */
  if (window.lnIsBubbleBodyLine?.(gridSel, gridAddr)) return null;
  if (gridAddr.np) return { block: gridSel, addr: gridAddr, nested: true };
  /* ⚠️addr.li === null 은 «빈 칸»(셀 모드, T-A)이다 — 옮길 줄이 없다. ⌫ 가 그때 블럭을 지우는
     것과 같이, null 로 흘려 «블럭 이동»이 되게 둔다(두 키의 뜻이 갈리지 않게). */
  if (gridAddr.li === null || gridAddr.li === undefined) return null;
  return { block: gridSel, addr: gridAddr, nested: false };
}

/* ★HBQA-TWOCELL-INNER — 활성 중첩 줄(깊이 1만 · np 에 '/' 없음) → {host: 그 열의 주인(prop-grid.js _grdNestColHost), i: 열 안 줄}. 아니면 null. */
function _gridNestHostOf(block, addr) {
  if (!addr || typeof addr.np !== 'string' || addr.np.includes('/')) return null;
  const [ci, i] = addr.np.split('.').map(Number);
  if (!Number.isInteger(ci) || !Number.isInteger(i) || !window.grdNestColHost) return null;
  return { host: window.grdNestColHost(block, addr.r, addr.c, Number(addr.li), ci), i };
}

function moveGridLineFromCanvas({ dir } = {}) {
  const got = _gridActiveOuterLine();
  if (!got) return false;
  /* ★중첩 안 줄이 잡혀 있으면 «아무것도 옮기지 않는다» — ⌫ 의 np 바일아웃과 같은 자리·같은 까닭.
     ⛔consumed = true 로 «먹고» 끝낸다. false 로 흘리면 아래 블럭 이동으로 새서, 중첩 줄 하나를
       옮기려던 ⌘↑ 가 «그리드 블럭 통째»를 섹션 안에서 옮긴다(그게 이 카드의 원래 증상이다).
     ⛔gridAddr.li 는 «품은 duo 줄»이다 — np 를 안 보고 옮기면 사용자가 고른 적 없는 중첩
       그리드가 통째로 자리를 옮긴다. 그래서 여기서 명시적으로 멈춘다.
     ★옮기는 길은 이번 범위 밖이다(patchCell{lines} 가 중첩 안으로 못 내려간다 — T-220 몫). */
  /* ★HBQA-TWOCELL-INNER — 깊이 1(np '열.줄')은 그 «열» 안에서 옮긴다: 바깥과 같은 문, 주인만 중첩 열(⌘Z 한 번). 깊이 2+ 는 아래 토스트. */
  if (got.nested) {
    const H = _gridNestHostOf(got.block, got.addr);
    if (H) { window.grdMoveLine?.(got.block, { r: got.addr.r, c: got.addr.c }, H.i, dir, H.host); return true; }
    window.showToast?.('⚠️ 중첩 칸 «안»의 줄은 아직 옮길 수 없습니다 — Esc로 바깥 줄을 고르세요');
    return true;
  }
  /* ★옮기는 «한 벌»은 prop-grid.js grdMoveLine — 줄을 넣는/지우는 길과 같은 집이다.
     EDGE(칸의 끝)·INVALID(그 사이 데이터가 바뀜)는 조용히 소비만 한다. 여기서 false 를
     돌려주면 「맨 위 줄에서 ⌘↑」가 갑자기 «블럭 이동»으로 바뀐다 — 바로 그 혼동을 막는다. */
  /* ★⑵-B② — 그리드는 종전대로 grdMoveLine(EDGE·INVALID 를 조용히 소비). 버블·챗은 ★주인의 moveLine 으로.
     ⛔두 벌이 아니다 — grdMoveLine 은 「끝인가」를 보고 grdMoveLineWithin 을 부르는 ★그리드 전용 문이고,
       버블·챗은 그 안쪽 셈(끝 판정 ＋ 재배치)을 주인이 든다. ★한쪽을 다른 쪽으로 밀면 그리드 34검사가 빨개진다. */
  if (got.block.classList.contains('grid-block')) {
    window.grdMoveLine?.(got.block, { r: got.addr.r, c: got.addr.c }, got.addr.li, dir);
    return true;
  }
  const H = window.lnHostFor?.(got.block);
  const c = H?.cAxis ? got.addr.c : 0;   // ★1012t1D2 — 비교만 칼럼을 싣는다(버블·챗 0 그대로 · ⛔0 고정이면 칼럼 1 칸이 칼럼 0 칸을 옮긴다)
  const lines = H?.getLines?.(got.addr.r, c) || [];
  const to = Number(got.addr.li) + (dir < 0 ? -1 : 1);
  /* ★칸(행)의 끝은 ★조용히 소진한다 — 그리드 EDGE 와 ★같은 뜻이다(여기서 false 를 주면
     「맨 위 줄에서 ⌘↑」가 갑자기 «블럭 이동»으로 바뀐다). */
  if (to < 0 || to >= lines.length) return true;
  H?.moveLine?.({ r: got.addr.r, c }, got.addr.li, { r: got.addr.r, c }, to);
  return true;
}

/* ══ 칸 «안»의 줄을 «옆 칸»으로 옮긴다 — ⌘←/→ (T-227, 0927) ═════════════════
 * ★게이트는 ⌘↑/↓ 와 «같은 한 벌»이다(_gridActiveOuterLine) — 두 키의 판정이 갈리지 않게.
 * ★쓰는 «한 벌»은 prop-grid.js grdMoveLineToCell — 넣기·지우기·옮기기와 같은 집이다.
 * ⛔여기서 «열 수»를 세지 마라 — 칸이 없으면 그 함수가 INVALID 를 돌려준다(셈이 두 벌이 되면
 *   조용히 갈라진다). 맨 왼쪽에서 ⌘← 는 그래서 «조용히 소비»된다 — grdMoveLine 의 EDGE 와
 *   같은 뜻이다(사용자에게는 「아무 일도 안 일어난다」로 보이는 것이 맞다).
 * ★행(r)은 안 바꾼다 — 「옆 칸」이다. 위·아래 «행»으로 넘기는 것은 이 카드 밖이다.
 * @returns {boolean} 소비했으면 true. false 면 ⌘←/→ 는 예전처럼 «아무 일도 안 한다». */
function moveGridLineAcrossCells({ dir } = {}) {
  const got = _gridActiveOuterLine();
  if (!got) return false;
  /* ★중첩 안 줄은 먹고 멈춘다 — ⌘↑/↓ 와 «같은 말»을 한다(문구까지 같다. 두 키가 다른 말을
     하면 사용자는 「어느 쪽이 되는 건가」를 새로 배워야 한다). */
  if (got.nested) {
    window.showToast?.('⚠️ 중첩 칸 «안»의 줄은 아직 옮길 수 없습니다 — Esc로 바깥 줄을 고르세요');
    return true;
  }
  /* ★⑵-B②(2026-10-06) — ⌘←/→ 는 ★「옆 칸으로」다. 버블·챗에서 그 뜻이 갈린다:
   *   ★버블 = ★해당 없다(행이 하나다) ⇒ ★조용히 소진한다. ⛔「실패」가 아니다 — ★SKIP 이다.
   *   ★챗 = 「옆 ★메시지로」가 뜻이 선다. ⛔그런데 ★아직 못 한다 —
   *     한 제스처가 ★두 문으로 나가야 하는데 `updateChatBlock` 에 ★`opts.noHistory` 가 ★없다(실측: 그 낱말 0건).
   *     그리드는 `updateGridBlock` 이 그것을 보므로 grdMoveLineToCell 이 둘째 문을 끈다.
   *     ⇒ 지금 두 문을 보내면 ★⌘Z 가 ★두 칸이 된다(한 제스처 = 이력 한 칸 규약 위반).
   *     ⇒ ★모델 입구에 noHistory 를 더하는 일이 ★선행이다(별건). ★그때까지 ★사람에게 말한다.
   *   ⛔「조용히 아무 일 없음」으로 두지 않는다 — 챗에서는 ★뜻이 서는 손짓이라 사람이 기다린다. */
  if (!got.block.classList.contains('grid-block')) {
    /* ★⑵-B③(2026-10-06) — ★챗은 「옆 ★메시지로」가 뜻이 선다 ⇒ ★주인의 moveLine 으로 보낸다.
     *   ⛔버블은 ★행이 하나라 ★해당 없다 — ★조용히 소진한다(SKIP · ⛔FAIL 이 아니다 · 지디 승인).
     *     그 길로 보내도 `o.rowOk(to.r)` 가 거짓이라 INVALID 로 떨어지지만, ★여기서 먼저 끊어
     *     «될 것 같은 손짓»을 애초에 안 만든다(토스트도 안 띄운다 — 뜻이 없는 손짓이다).
     * ★행의 끝(첫·마지막 메시지에서 밖으로)은 ★moveLine 이 INVALID 로 돌려주고 ★여기서 조용히 소진한다
     *   — ★그리드의 EDGE 와 ★같은 뜻이다(「맨 왼쪽에서 ⌘←」가 갑자기 «블럭 이동»이 되지 않게).
     * ★1012t1D2 비교 칸 줄도 이 갈래로 ★조용히 소진한다 — 「옆 칸으로」는 v1 제외(결정 ⑨ · 주인 moveLine 도 INVALID).
     *   ⛔false 로 흘리지 않는다 — 흘리면 ⌘←/→ 가 «블럭 이동»으로 샌다. */
    /* ★1013t1B2 laurel — 「옆 ★월계관(칸)으로」(결정 B2-6 · 챗과 같은 길 · 칸 순서는 선형 cells 순서). */
    if (!got.block.classList.contains('chat-block') && !got.block.classList.contains('laurel-block')) return true;
    const H = window.lnHostFor?.(got.block);
    const step = dir < 0 ? -1 : 1;
    H?.moveLine?.({ r: got.addr.r, c: 0 }, got.addr.li, { r: got.addr.r + step, c: 0 }, null);
    return true;
  }
  const step = dir < 0 ? -1 : 1;
  window.grdMoveLineToCell?.(got.block,
    { r: got.addr.r, c: got.addr.c }, got.addr.li,
    { r: got.addr.r, c: got.addr.c + step }, null);
  return true;
}

/* [#16-DEL] 섹션 삭제의 «링크 처분» — ⛔묻지 않는다(현빈 2026-09-09 정정: 「그냥 같이 삭제」).
 *   _splReleaseSections(secs) : ★①링크를 끊고 ②«고아»(아무 섹션도 안 쓰는) 이미지만 지운다.
 *     그다음 호출자가 ③remove(). 반환한 sideEffects 를 «변경 뒤» pushHistory 에 실어야
 *     ⌘Z 가 이미지를 되살린다 — 이제 이미지가 말없이 지워지므로 그게 데이터 손실 방지선이다.
 * ★★반드시 ensureHistoryCheckpoint «뒤»에 부른다 — 체크포인트가 «링크가 살아있는» 캔버스를
 *   찍어야 ⌘Z 로 링크가 돌아온다. 앞에 두면 되돌린 섹션에 refLinks 가 «빠진 채» 살아난다
 *   (2026-09-09 실측으로 확인한 실패 모드: 링크 1 → undo 후 0). */
function _splReleaseSections(secs) {
  try { return window.SPLink?.releaseSectionsForDelete?.(secs) || null; } catch (_) { return null; }
}

// 캔버스 선택(블록/도형/행/열/섹션/프레임) 삭제 — Delete/Backspace 핸들러와 ⌘X 잘라내기가 공유.
// 동작보존 추출: 원래 인라인 e.preventDefault()는 consumed 플래그로 대체(호출부가 preventDefault).
// 반환값: 무언가를 소비(삭제 시도/보호차단 등 기본동작 차단)했으면 true.
/* ★isCut — ⌘X 는 «이동»이지 삭제가 아니다. ⛔링크 처분을 «아예» 안 지난다.
   붙여넣기 쪽 규칙이 「그 scratchId 를 살아있는 섹션이 «아무도 안 쥐면» = 이동 → 토큰 그대로」라
   (scratchpad-link.js rewireClonedSection), 섹션만 사라지면 재연결이 «저절로» 맞는다.
   여기서 이미지를 지우면 ⌘X→⌘V 가 「잘라냈더니 참고이미지가 증발」이 된다 —
   그리고 되붙인 섹션의 refLinks 토큰은 死참조가 된다. */
function deleteSelectedFromCanvas({ isCut = false } = {}) {
  let consumed = false;
    // 이미지 편집 모드 중이면 이미지 삭제
    /* ⑲ⓑ Documents 그림 편집(안 2 · 프록시 .cert-img-edit-proxy.img-editing) 안 ⌫ = 그 칸 비우기 — 블럭 선택 ⌫(블럭 삭제)는 아래 그대로 */
    const certImgEdit = document.querySelector('.cert-img-edit-proxy.img-editing');
    if (certImgEdit && window.clearCertEditingSlot) {
      consumed = true;
      window.clearCertEditingSlot(certImgEdit);
      return consumed;
    }
    const imgEditBlock = document.querySelector('.asset-block.img-editing');
    if (imgEditBlock) {
      consumed = true;
      clearAssetImage(imgEditBlock);
      return consumed;
    }

    /* ★그리드 셀 안 «줄»이 선택돼 있으면(우측 패널이 그 줄의 줄바/Image/Typography 절을
       띄운 상태 — grdGetActiveLine) 백스페이스/⌘X 는 «그 줄 하나»만 지운다.
       T-009 버그B: 캔버스에서 줄을 클릭해도 DOM 선택은 여전히 .grid-block 전체다(줄은
       모델(WeakMap)에만 「선택」되고 클래스가 안 붙는다) — 아래 CANVAS_SEL_BLOCKS 가
       .grid-block.selected 를 그대로 주워가 «블록 전체»를 삭제하던 사고. 줄 삭제 로직은
       prop-grid.js 의 grd-line-del-btn(줄바)·우클릭 「이미지 삭제」(block-factory.js
       bcm-grid-img-del)와 같은 경로(patchCell{lines}) — 여러 벌로 갈라지지 않게 여기서도
       그 함수들을 그대로 부른다.
       ※2026-09-25 — 여기 같이 적혀 있던 `grd-img-remove-btn`(Image 절의 「이미지 제거」)은
         현빈 지시로 없앴다. 줄바의 「줄 삭제」가 «한 글자도 안 다른» 같은 코드였다. */
    /* ★BT2 D10 — 말풍선·챗의 «줄»이 골라져 있으면 ⌫/⌘X 는 그 줄 하나만 지운다(아래 그리드 갈래와 같은 뜻).
       게이트(단독 선택·주소 유효)는 js/blocks/line-host.js lnDeleteActiveLine 한 곳. */
    /* ★1012t1G1 — isCut 를 넘긴다: 말풍선 «가상 본문 줄»(줄 없는 말풍선을 둘째 클릭)에서 ⌘X 는 «블럭 잘라내기»다(⌫ 만 두 걸음). */
    if (window.lnDeleteActiveLine?.({ isCut })) { consumed = true; return consumed; }
    const gridSel = document.querySelector('.grid-block.selected');
    let gridAddr = gridSel ? window.grdGetActiveLine?.(gridSel) : null;
    /* ★0918r2 T-058 — 줄 삭제는 «그 그리드 하나만» 선택됐을 때만. ⌘클릭 다중선택·붙여넣기 뒤
       [원본(활성줄)+사본] 처럼 블럭이 여럿 골라진 상태는 사용자가 «블럭들»을 보고 있다 —
       여기서 첫 그리드의 활성줄만 보고 줄 하나를 지우면 블럭은 다 남고 줄만 조용히 사라졌다
       (DOM 순서에 따라 결과까지 갈렸다). 그땐 줄 선택을 끝내고 아래 블럭 삭제로 흘려보낸다. */
    if (gridAddr && typeof window.grdIsSoleSelected === 'function' && !window.grdIsSoleSelected(gridSel)) {
      window.grdDropLineSelection?.(document.getElementById('canvas'));
      gridAddr = null;
    }
    /* ★중첩 안 줄이 잡혀 있으면 «아무 줄도 안 지운다» (T-200 커밋 ②).
       ⛔consumed = true 로 «먹고» 끝낸다 — false 로 흘리면 아래 블럭 삭제로 새어
         중첩 줄 하나를 지우려던 ⌫ 가 «블럭 통째»를 지운다.
       ⛔gridAddr.li 는 «품은 duo 줄»이다. np 를 안 보고 지우면 사용자가 고른 적 없는
         중첩 그리드 통째가 사라진다 — 그래서 여기서 명시적으로 멈춘다.
       ★지우는 길은 커밋 ② 범위 밖이다(patchCell{lineIndex} 가 중첩으로 못 내려간다). */
    const nestH = gridSel && gridAddr && gridAddr.np ? _gridNestHostOf(gridSel, gridAddr) : null;
    if (gridSel && gridAddr && gridAddr.np && !nestH) {
      consumed = true;
      window.showToast?.('⚠️ 중첩 칸 «안»의 줄은 아직 지울 수 없습니다 — Esc로 바깥 줄을 고르세요');
      return consumed;
    }
    if (gridSel && gridAddr && gridAddr.li !== null && gridAddr.li !== undefined) {
      consumed = true;
      let lines;
      /* ★HBQA-TWOCELL-INNER — 중첩 열 줄이면 «그 열»이 주인이다(줄 읽기·커밋·활성줄 주소). 나머지는 바깥 줄과 한 벌. */
      try { lines = nestH ? nestH.host.getLines() : window.getGridModel?.(gridSel).cells?.[gridAddr.r]?.[gridAddr.c]?.lines; } catch (_) { lines = null; }
      const li = nestH ? nestH.i : Number(gridAddr.li);
      if (!Array.isArray(lines) || !Number.isInteger(li) || li < 0 || li >= lines.length) {
        return consumed;   // 주소가 이미 무효(그 사이 데이터가 바뀜) — 블록 삭제로 새지 않는다.
      }
      /* ★★★2026-09-26 «마지막 한 줄 보호를 «옮겼다»» — 현빈 지시 두 통.
         ⑴ 「여전히 빈칸으로 두고 싶은데 마지막 남은 줄은 삭제할 수 없다고 하네?」
         ⑵ 범위 확정 「②칸 하나만」 ⇒ ★«칸 하나»는 비워진다. ⛔«모든 칸이 빈 블럭»은 막힌다.
         ⇒ 이 자리에서 «판정을 없앤» 것이 아니라 «판정자를 모델 입구 한 곳으로 모았다».
           ⛔여기서 지역 판정을 다시 세우면 그 자와 둘이 따로 늙는다(오늘 문이 다섯이던 까닭).
         ~~[폐기 · 2026-09-26] `if (lines.length <= 1)` → 「⚠️ 칸에 남은 마지막 줄은 지울 수
           없습니다 — 블럭을 지우려면 Esc 후 삭제, 행/열은 우측 패널」 토스트~~
         ⛔그 보호는 «그날까지 참이었다» — 까닭과 무엇이 바뀌었는지는 모델 입구 한 자리에
           모아 적어 뒀다(js/blocks/grid-block.js `_gridRejectLinesLength` 머리말).
         ★이 파일에서 «따로» 확인해 둘 것: 아래 두 줄이 이미 0줄을 옳게 다룬다 —
           `newLines.length ? {…} : null` 이 활성줄을 «놓고», 그래서 다음 ⌫ 는 이 위의
           `gridAddr.li !== null` 을 안 지나 «블럭 삭제»로 흐른다. ⇒ 칸을 비운 뒤 한 번 더
           ⌫ 를 누르면 블럭이 지워진다. 그게 옛 토스트가 안내하던 「Esc 후 삭제」를 대신한다.
         ⛔블럭 삭제로 «새는» 것이 아니다 — 새려면 `consumed=false` 여야 하는데 여기선 이미
           true 로 소비했고, 흐르는 것은 «다음 키 입력»이다(같은 입력이 아니다). */
      const newLines = lines.filter((_, i) => i !== li);
      const newLi = Math.min(li, newLines.length - 1);
      /* ★커밋이 «거절될 수 있다» — 그러면 «활성줄을 원복»해야 한다:
         원복 없이 null 로 둔 채 막히면 다음 ⌫ 가 «블럭 삭제»로 흘러 「지울 수 없다고 했는데
         한 번 더 누르니 블럭이 사라졌다」가 된다. ★선례 = prop-grid.js grdAddLine(0920b).
         ~~0926 부터 「블럭의 마지막 내용 칸」을 비우면 EMPTY_CELL_LINES 로 막는다~~
         ⇒ [정정 2026-09-27] 그 가드는 없앴다(현빈 T-230 「마지막 한칸도 비울 수 있게 해줘」).
         ★그래도 이 원복은 «남긴다» — 상한·모양 거절이 남아 있고, 「거절인데 활성줄만 움직였다」는
           이 레포가 여러 번 당한 갈래다. 문이 하나 줄었다고 방어를 걷지 않는다. */
      const prevActive = window.grdGetActiveLine?.(gridSel) || null;
      window.grdSetActiveLine?.(gridSel, nestH
        ? (newLines.length ? nestH.host.addrOf(gridAddr.r, gridAddr.c, newLi) : { r: gridAddr.r, c: gridAddr.c, li: Number(gridAddr.li) })   // 열이 비면 품은 duo 줄로
        : (newLines.length ? { r: gridAddr.r, c: gridAddr.c, li: newLi } : null));
      const delRes = nestH ? nestH.host.commitLines(gridAddr.r, gridAddr.c, newLines)
        : window.updateGridBlock?.(gridSel.id, { patchCell: { r: gridAddr.r, c: gridAddr.c, lines: newLines } });
      if (delRes && delRes.ok === false) {
        window.grdSetActiveLine?.(gridSel, prevActive);
        /* ⛔여기서 문구를 «새로 적지 마라» — code→한국어는 prop-grid.js grdToastImgFail 한 벌이다.
           옛 판은 이 자리에 토스트 문장을 직접 박아 두어(「칸에 남은 마지막 줄은…」) 패널 쪽과
           둘이 따로 늙었다. 그게 오늘 문이 다섯이 된 까닭의 하나다. */
        window.grdToastImgFail?.(delRes);
      }
      return consumed;
    }

    // 다중 선택 삭제: col 다중
    if (multiSel.cols.size > 1) {
      consumed = true;
      /* ★E80 — 이 갈래는 «끝 표본만» 찍었다. 끝 표본 없이 끝난 편집(Esc · 캔버스 밖 클릭 · 안 끝냄) 뒤 지우면 ⌘Z 가 그 편집까지 되돌렸다(v0.9.5 부터 · 2026-10-04 실측).
           공용 블록 삭제(:3396)와 같은 꼴로 «삭제 전»을 먼저 찍는다 — 라이브가 꼭대기와 같으면 칸을 안 만든다(⌘Z 횟수 그대로). */
      window.ensureHistoryCheckpoint?.('삭제 전');
      multiSel.cols.forEach(col => {
        const row = col.closest('.row');
        col.remove();
        if (row && !row.querySelector('.col')) row.remove();
      });
      clearMultiSel();
      deselectAll();
      window.buildLayerPanel();
      pushHistory('열 삭제');
      return consumed;
    }
    // 다중 선택 삭제: section 다중
    if (multiSel.sections.size > 1) {
      consumed = true;
      const allSecs = canvasEl.querySelectorAll('.section-block');
      // 보호 섹션 필터링 (section-protection.js)
      const requested = [...multiSel.sections];
      const isProtected = window.isSectionProtected || (() => false);
      const toDelete = requested.filter(s => !isProtected(s));
      const skipped = requested.length - toDelete.length;
      if (skipped > 0 && typeof window.showToast === 'function') {
        window.showToast(`🔒 보호된 섹션 ${skipped}개 제외 (메모: "삭제하지말것" 자동 감지)`);
      }
      if (toDelete.length === 0) { clearMultiSel(); deselectAll(); return consumed; }
      ensureHistoryCheckpoint('섹션 다중 삭제 전');   // ★링크가 «살아있는» 상태를 찍는다(⌘Z 복원선)
      const _splRel = isCut ? null : _splReleaseSections(toDelete);   // ①링크 끊기 →②고아 삭제
      window.forgetSectionFkeys?.(toDelete);                                   // #264 지운 섹션 F 키 걷음
      toDelete.forEach(s => s.remove());                              // ③섹션 삭제
      clearMultiSel();
      deselectAll();
      if (!canvasEl.querySelector('.section-block')) window.addGhostSection?.();
      window.buildLayerPanel();
      pushHistory('섹션 삭제', _splRel?.sideEffects || null);
      return consumed;
    }
    const selText    = document.querySelector('.text-block.selected');
    const selAsset   = document.querySelector('.asset-block.selected');
    const selGap     = document.querySelector('.gap-block.selected');
    const selSection = document.querySelector('.section-block.selected');

    // group-block(프레임) selected → group-block 전체 삭제
    const selGroup = document.querySelector('.group-block.group-selected:not(.group-editing)');
    if (selGroup) {
      consumed = true;
      if (window.isSectionProtected?.(selGroup.closest('.section-block'))) { window.showToast?.('🔒 보호된 섹션의 블록은 삭제할 수 없습니다 — 🔒 버튼으로 보호 해제 후 삭제하세요'); return consumed; }
      window.ensureHistoryCheckpoint?.('삭제 전');
      selGroup.remove();
      deselectAll();
      window.buildLayerPanel();
      pushHistory('프레임 삭제');
      return consumed;
    }

    // 서브섹션 selected → row 단위로 삭제 (부모 섹션 삭제 방지)
    // 단, 자식 블록이 선택된 경우 자식 블록 삭제로 처리 (프레임은 유지)
    if (window._deletePickedFrames?.()) { consumed = true; return consumed; }   // ★294 — 자식 둘 ⌫ 가 부모째 지우던 것(_pickedFrames)
    const selSS = window._leafSelFrames?.()[0] || document.querySelector('.frame-block.selected');   // 바깥·안쪽이 같이 골렸으면 안쪽
    /* 보호 섹션 프레임은 이 단독 삭제 갈래를 안 탄다 — 먼저 지우고 return 하면 아래 A13 막음이 안 닿아 프레임·글자가 토스트 없이 지워졌다. */
    if (selSS && !window.isSectionProtected?.(selSS.closest('.section-block'))) {
      /* ★`.shape-block.selected` 가 빠져 있었다(2026-09-20 QA 실측) — 도형은 자기 래퍼
         프레임과 «같이» 선택되므로, 도형이 끼면 이 갈래가 먼저 걸려 «그 프레임 줄만» 지우고
         return 했다. 그래서 「텍스트+도형」 다중선택 ⌫ 가 도형만 지우고 텍스트를 남겼다
         (히스토리 라벨도 「서브섹션 삭제」). 아래 «도형+일반블록 혼합 일괄 삭제»로 흘려보낸다.
         ⚠️프레임 «자체»만 고른 경우(자식 미선택)는 그대로 프레임 줄째 삭제다 — 회귀 M3. */
      // ★손으로 적지 않는다 — SSOT 파생(SECTION_BLOCK_TYPE_SEL_SELECTED). 예전 손목록엔
      //   joker/chat/gradient/sticker/laurel/zoom 이 빠져 있었다(2026-09-21 이벨류에이터 low④).
      const ssHasSelectedChild = selSS.querySelector(SECTION_BLOCK_TYPE_SEL_SELECTED);
      /* ★«프레임 밖»에 골라진 것이 또 있으면 이 갈래를 타면 안 된다 — 이 갈래는 지우고 «return» 한다.
         ⌘A 는 기존 선택을 풀지 않고 «더하기»만 하므로(이 파일 `e.key === 'a'` 분기), 프레임을
         다른 경로로 골라 둔 상태(예: Free 프레임 삽입 직후 — 삽입이 그 프레임을 selected 로 둔다)에서
         ⌘A→Delete 를 누르면 «고른 여덟 중 프레임 한 줄»만 사라지고 나머지가 전부 남았다.
         [실측 2026-09-21, 포트 9527/40%, fix/ul-selectdelete@4cf864c]
           ⌘A 직후 sel=8 [section, gap, text, text, gap, gap, frame(Free), gap]
           Delete 직후 frame 3→2 · text 2→2(남음) · gap 4→4(남음)
         ⇒ 프레임이 «혼자» 골라졌을 때만(=M3 회귀 보존) 이 갈래를 타고, 섞였으면 아래
           일괄 삭제로 흘려보낸다(거기서 이 프레임도 «같이» 지워진다). */
      const _selOutsideSS = [...canvasEl.querySelectorAll(SECTION_BLOCK_TYPE_SEL_SELECTED + ', .frame-block.selected')]
        .some(el => el !== selSS && !selSS.contains(el) && !el.contains(selSS));
      /* SLIDE-CELL-AS-FRAME-01 적대 리뷰 [높음1] — 슬라이드 칸(data-sld-cell)만 골라 ⌫/Delete/⌘X 면 아래 «프레임 줄째 삭제»가 selSS.closest('.row') = 슬라이드 줄 «통째»를 지웠다.
         ⇒ 칸 둘 이상 = 그 칸만 빼기(패널 ✕ 와 같은 일) · 한 칸 = 무동작(알림) · ⌘X(잘라내기)는 칸이면 무동작(복사도 막았다 — 아래 copySelected) */
      /* 그리드 칸(frame-grid.js) — 칸 하나 ⌫ 가 아래 «프레임 줄째 삭제»로 호스트가 든 .row 통째를 지웠다(P2a H7). 칸은 자리다 ⇒ 무동작(알림) · 행·열 지우기는 그리드 쪽 일 */
      if (!ssHasSelectedChild && !_selOutsideSS && window.isFrameGridCell?.(selSS)) {   // 레드팀 F9 — 호스트 직속 칸만 자리
        consumed = true;
        window.showToast?.(isCut ? '칸은 잘라낼 수 없어요 — 칸 안 블럭을 고르세요' : '칸은 지울 수 없어요 — 칸 안 블럭을 고르세요');
        return consumed;
      }
      if (!ssHasSelectedChild && !_selOutsideSS && selSS.dataset.sldCell === '1') {
        consumed = true;
        const sl = selSS.closest('.slide-block');
        const n = sl ? sl.querySelectorAll(':scope > .sld-track > .sld-cell').length : 0;
        if (isCut || n <= 1) { window.showToast?.(isCut ? '칸은 잘라낼 수 없어요 — 칸 안 블럭을 고르세요' : '마지막 칸은 뺄 수 없어요'); return consumed; }
        const wasOpen = sl.classList.contains('sld-unfold');   // SLIDE-UNFOLD-STAY-ON-DELETE-01(현빈 피드백 3 ①) — 펼친 채 칸을 빼면 펼침 그대로
        window.ensureHistoryCheckpoint?.('삭제 전');
        selSS.remove();
        window.renderSlideBlock?.(sl);
        window._activeFrame = null;
        deselectAll();
        if (wasOpen) { window.selectBlock?.(sl.id); window.unfoldSlide?.(sl, true); }
        window.buildLayerPanel();
        pushHistory('칸 빼기');
        return consumed;
      }
      if (!ssHasSelectedChild && !_selOutsideSS) {
        consumed = true;
        /* ★E80 — 이 갈래는 «끝 표본만» 찍었다. 끝 표본 없이 끝난 편집(Esc · 캔버스 밖 클릭 · 안 끝냄) 뒤 지우면 ⌘Z 가 그 편집까지 되돌렸다(v0.9.5 부터 · 2026-10-04 실측).
             공용 블록 삭제(:3396)와 같은 꼴로 «삭제 전»을 먼저 찍는다 — 라이브가 꼭대기와 같으면 칸을 안 만든다(⌘Z 횟수 그대로). */
        window.ensureHistoryCheckpoint?.('삭제 전');
        const ssRow = selSS.closest('.row') || selSS;
        ssRow.remove();
        window._activeFrame = null;
        deselectAll();
        window.buildLayerPanel();
        pushHistory('서브섹션 삭제');
        return consumed;
      }
      // 자식 블록이 선택된 경우(또는 프레임 밖에 다른 선택이 있는 경우) → 아래 allSelBlocks 삭제 로직으로 fall-through
    }

    // shape 블록 selected (단건 or 복수) + 일반 블록 혼합 일괄 삭제
    const allSelShapes = [...document.querySelectorAll('.shape-block.selected')];
    const allSelBlocks = [...document.querySelectorAll(CANVAS_SEL_BLOCKS)];
    /* ★«다른 선택과 섞여» 골라진 프레임 — 위 selSS 갈래는 프레임이 «혼자»일 때만 타므로
       여기까지 온 프레임은 여기서 같이 지운다. 안 그러면 ⌘A→Delete 가 프레임만 남긴다.
       ⚠️«자식이 골라진» 프레임은 뺀다 — 그건 「프레임은 두고 안의 블록만 지운다」는 기존 규약이고
         도형 래퍼 프레임도 그 꼴이다(래퍼는 allSelShapes 경로가 이미 줄째 지운다). */
    const allSelFrames = [...document.querySelectorAll('.frame-block.selected')]
      .filter(f => !f.querySelector(SECTION_BLOCK_TYPE_SEL_SELECTED) && !f.querySelector('.frame-block.selected:not([data-text-frame])'))
      .filter(f => !window.isFrameGridCell?.(f));   // 레드팀 F9 술어 · 그리드 칸은 자리다 — 일괄 ⌫ 에서도 빼고 안 지운다(P2 ① U1 · 칸 안 «골라진 블럭»은 위 allSelBlocks 가 지운다)
    if (allSelShapes.length > 0 || allSelBlocks.length > 0 || allSelFrames.length > 0) {
      consumed = true;
      // A13: 보호섹션(메모 '삭제하지말것' 등) 내부 블록/도형 삭제 우회 차단.
      //       선택 중 하나라도 보호섹션에 속하면 전체 차단(부분삭제 모호성 회피).
      const _isProt = window.isSectionProtected || (() => false);
      const _protShape = allSelShapes.some(s => { const sec = s.closest('.section-block'); return sec && _isProt(sec); });
      const _protBlock = allSelBlocks.some(b => { const sec = b.closest('.section-block'); return sec && _isProt(sec); });
      const _protFrame = allSelFrames.some(f => { const sec = f.closest('.section-block'); return sec && _isProt(sec); });
      if (_protShape || _protBlock || _protFrame) {
        if (typeof window.showToast === 'function') window.showToast('🔒 보호된 섹션의 블록은 삭제할 수 없습니다 — 🔒 버튼으로 보호 해제 후 삭제하세요');
        deselectAll();
        return consumed;
      }
      window.ensureHistoryCheckpoint?.('삭제 전');
      /* ★이 삭제가 «비운» 프레임을 뒤에서 같이 걷는다 (T-099, 2026-09-22 실측 포트 9533)
         ⌘A 는 프레임을 «일부러» 안 고른다(파일 상단 SECTION_BLOCK_TYPE_SEL 머리말) — 그래서
         안의 블록만 지워지고 «그릇»이 남았다. 실측(dev b2a1f37, 섹션+글자3+Frame(안에 글자1)):
         ⌘A 선택 6개(gap 2 + text 4, 프레임 0) → Delete 뒤 빈 글자래퍼 4개(높이 0)와
         «눈에 보이는» 빈 Frame 1개(286×208)가 남았다.
         ⚠️「빈 프레임을 전부 지운다」가 아니다 — «이 삭제가 비운» 프레임만 후보에 넣는다.
           사용자가 일부러 비워 둔 프레임(내용을 넣기 전의 새 Frame 등)은 후보에 없어 그대로 산다.
         ★지금 잡아 둬야 한다 — 지운 «뒤»엔 부모를 거슬러 올라갈 수 없다. */
      const _emptiedFrameCands = new Set();
      // ★1017t1j3(현빈) — 마킹(data-count)이 섞여 지워지면 그 섹션의 빈 번호를 당긴다. ★같은 루프 안에서
      //   «지우기 전» 조상 섹션을 같이 담는다(새 루프 금지 — 지운 «뒤»엔 거슬러 올라갈 수 없다, 바로 위 머리말과 같은 까닭).
      const _markSecs = new Set();
      [...allSelShapes, ...allSelBlocks, ...allSelFrames].forEach(el => {
        if (el.dataset?.count) { const s = el.closest('.section-block'); if (s) _markSecs.add(s); }
        for (let p = el.parentElement; p; p = p.parentElement) {
          if (p.classList?.contains('frame-block')) _emptiedFrameCands.add(p);
        }
      });
      // shape: 부모 ss/row 단위로 삭제
      const ssRowsToRemove = new Set();
      allSelShapes.forEach(shape => {
        const ss = shape.closest('.frame-block');
        const ssRow = ss?.closest('.row') || ss;
        if (ssRow) ssRowsToRemove.add(ssRow); else shape.remove();
      });
      // 섞여서 골라진 프레임도 «줄째» — 도형 래퍼와 같은 단위다(ssRowsToRemove 가 중복을 흡수한다)
      allSelFrames.forEach(f => { const r = f.closest('.row') || f; ssRowsToRemove.add(r); });
      ssRowsToRemove.forEach(r => r.remove());
      // 일반 블록 삭제
      const rowsToRemove = new Set();
      const _kidBoxes = new Set();   // 0.9.14 294 미카사 32판 ◑7 — 자식을 지워 비워진 그릇은 아래에서 걷는다(그리드 외곽선 바닥 두 겹 · margin 남음)
      allSelBlocks.forEach(block => {
        // mockup 블록: 연결된 숨김 섹션 복원
        if (block.classList.contains('mockup-block')) {
          const secId = block.dataset.sourceSec;
          if (secId) {
            const sec = document.getElementById(secId);
            if (sec) { sec.style.display = ''; sec.dataset.mockupHidden = ''; }
          }
        }
        if (block.classList.contains('gap-block')) {
          block.remove();
        } else {
          /* ★줄(.row)은 «블록과 그 줄 사이에 프레임이 없을 때만» 단위로 쓴다. 자유배치 프레임의 절대배치 자식은
             자기 줄이 없어 closest('.row') 가 «프레임을 감싼 줄»까지 올라가 프레임째 지웠다
             (2026-10-03 G3 실측: row>UF>그룹>에셋 에서 에셋 하나 지우자 UF 가 사라졌다 — 핀 604602cd 에도 있던 길). */
          const row = block.closest('.row');
          const _frameBetween = row && block.parentElement?.closest('.frame-block:not([data-text-frame])');   // 글자 래퍼는 «블록의 일부»라 경계가 아니다
          /* ★E55(2026-10-04) — 「블럭 밑 자식 그릇」(G19 그리드 .grd-children · G14 서클 .icb-children)도 경계다.
             그릇의 글자 자식은 «자기 줄 없이» 맨몸 글자래퍼(.frame-block[data-text-frame])로 그릇 바로 밑에 산다 —
             closest('.row') 가 그릇을 넘어 «그리드(서클)를 품은 줄»까지 올라가 자식 하나 지우자 그리드째 사라졌다
             (실측 dev 5015a2ab: grd-children 글자 자식 클릭 → Delete = rG 통째 삭제). 위 _frameBetween 은
             «글자래퍼 아닌 프레임»만 보므로 그리드에서 안 선다.
             ⇒ 줄이 그릇 «밖»일 때만(=줄이 그릇을 품을 때만) 단위를 «그릇의 직계 자식»으로 바꾼다.
               그릇 안에 자기 줄이 있는 자식(에셋 = .row>.asset-block)은 closest('.row') 가 그 줄이라 이 갈래를 안 탄다(종전 그대로).
               그릇과 블럭 사이에 사용자 프레임이 끼면 종전 규칙대로 블럭만.
             ⛔그릇 밖 블럭은 _kidsBox 가 null 이라 한 바이트도 안 바뀐다. 그리드 «자체»를 고른 삭제는 그리드가 그릇 안에 없어 그대로 줄째. */
          /* 그릇 셀렉터는 «이 함수 안»에 둔다 — 시험 몇(grid-first-click-block 등)이 이 함수 «소스만» 떼어 돌린다(모듈 상수는 거기서 undefined).
             새 그릇이 생기면 여기 한 줄. (.icb-children = G14 설계 — 아직 없는 클래스면 아무것도 안 잡는다.) */
          const _kidsBox = row && block.parentElement?.closest('.grd-children, .icb-children, .grd-circle-kids');   // ★t5-12ⓑ 그리드 원 줄 위 그릇도 경계
          if (_kidsBox && row.contains(_kidsBox)) {
            const _fb = block.parentElement.closest('.frame-block:not([data-text-frame])');
            let _unit = block;
            if (!(_fb && _kidsBox.contains(_fb))) { while (_unit.parentElement && _unit.parentElement !== _kidsBox) _unit = _unit.parentElement; }
            rowsToRemove.add(_unit);   // 줄과 같은 «지울 단위» 묶음으로 — 새 삭제문을 안 늘린다(scratch-section-delete D14 래칫)
            _kidBoxes.add(_kidsBox);
          } else if (row && !(_frameBetween && row.contains(_frameBetween))) rowsToRemove.add(row); else block.remove();
        }
      });
      rowsToRemove.forEach(r => r.remove());
      _kidBoxes.forEach(b => window.pruneGridKidsBox?.(b));   // 비었을 때만 걷음(grid-children.js · 그리드 외곽선 키가 있으면 다시 그림) · pushHistory «앞»
      /* 비워진 그릇 걷기 — 위에서 잡아 둔 후보 중 «이제 알맹이가 하나도 없는» 것만.
         ★중첩도 한 번에 닫힌다: 바깥 자유배치 프레임도 후보에 있고, 그 안에 남은 것이
           빈 텍스트래퍼뿐이면 SECTION_BLOCK_TYPE_SEL 이 아무것도 못 찾아 줄째 사라진다.
         ⚠️`.row` 는 «그 줄에 남은 알맹이가 없을 때만» 단위로 쓴다 — 한 줄에 다른 블록이
           같이 있으면 그 줄을 지우는 것이 곧 «조용한 소실»이다. */
      /* ★2026-10-03 현빈 결정 「프레임 안 블럭을 다 지우면 빈 프레임이 되어야지 — 나중에 다른 걸 다시
           넣을 수도 있으니」 ⇒ 사용자 «프레임»은 비어도 남긴다. 걷는 것은 사용자가 «프레임으로 본 적 없는»
           껍데기뿐이다: 글자 래퍼(data-text-frame — deleteBlock 이 이미 같은 규칙으로 걷는다) · 그룹(data-group —
           알맹이 없는 그룹은 묶을 것이 없다). T-099 의 원래 까닭(⌘A→Delete 뒤 «보이는 빈 Frame»)은
           «지저분하다»였고 저장·내보내기·⌘Z 사고가 아니었다(eddff69c 본문). */
      /* ★«안쪽부터» 보고(깊은 것 먼저), «더 걷을 것이 없을 때까지» 되풀이한다(고정점 — 지디 권고 ㉡).
         후보는 «선택 → 조상» 순으로 들어가 바깥 그룹이 안쪽 그룹보다 먼저 검사될 수 있다. 그러면 바깥이
         「안 빈 그룹이 들어 있다」로 남고 그 뒤 안쪽만 걷혀 «보이지 않는 빈 그룹»이 남았다
         (적대QA 2026-10-03: GO[A, GI[B]] 에서 A·B 삭제 → GO 300px 잔존). 깊이순이면 한 바퀴에 닫히지만,
         순서 가정에 기대지 않게 «한 바퀴에 하나도 안 걷으면 멈춤»으로 잠근다.
         ★되풀이 상한 = 후보 수 + 1 — 한 바퀴에 최소 하나는 걷어야 다음 바퀴로 가므로 그 이상은 돌 수 없다(무한루프 방지). */
      const _depth = (el) => { let d = 0; for (let p = el; p; p = p.parentElement) d++; return d; };
      const _USER_FRAME_SEL = '.frame-block:not([data-text-frame]):not([data-group="true"])';
      const _sweepOrder = [..._emptiedFrameCands].sort((a, b) => _depth(b) - _depth(a));
      for (let _pass = 0, _swept = true; _swept && _pass <= _sweepOrder.length; _pass++) {
        _swept = false;
        _sweepOrder.forEach(f => {
          if (!f.isConnected) return;
          // ★프레임과 그룹은 «다르게» 동작한다(2026-10-03 결정): 프레임=비면 남긴다(그릇이라 다시 채울 수 있다)
          //   / 그룹=비면 같이 지운다(묶음이라 빌 수 없다). 둘을 같게 만들지 마라 — 일부러 가른 것이다.
          if (f.dataset.textFrame !== 'true' && f.dataset.group !== 'true') return;
          // 그룹 안에 «남긴» 사용자 프레임이 있으면 그 그룹은 비지 않았다(.frame-block 은 SECTION_BLOCK_TYPE_SEL 밖이다)
          //   ⚠️그룹(.frame-block[data-group="true"])은 «남길 프레임»이 아니다 — 세면 빈 그룹 사슬이 서로를 붙잡는다.
          if (f.querySelector(_USER_FRAME_SEL)) return;
          if (f.querySelector(SECTION_BLOCK_TYPE_SEL)) return;
          /* `.row` 단위는 «f 와 그 줄 사이에 남길 사용자 프레임이 없을 때만» — 사용자 프레임 UF 의 줄 안에 든
             빈 그룹을 걷다가 closest('.row') 가 UF 의 줄을 잡아 UF 째 지웠다(2026-10-03 G3 실측). */
          const row = f.closest('.row');
          const keeper = f.parentElement?.closest(_USER_FRAME_SEL);
          const rowOk = row && !row.querySelector(SECTION_BLOCK_TYPE_SEL) && !(keeper && row.contains(keeper));
          (rowOk ? row : f).remove();
          _swept = true;
        });
      }
      window._activeFrame = null;
      deselectAll();
      window.buildLayerPanel();
      window.CountSticker?.renumberSections?.(_markSecs);   // ★1017t1j3 — 히스토리 칸 수는 그대로(pushHistory 는 바로 아래)
      pushHistory('블록 삭제');
    } else {
      const selRow = document.querySelector('.row.row-active');
      if (selRow) {
        consumed = true;
        /* ★E80 — 이 갈래는 «끝 표본만» 찍었다. 끝 표본 없이 끝난 편집(Esc · 캔버스 밖 클릭 · 안 끝냄) 뒤 지우면 ⌘Z 가 그 편집까지 되돌렸다(v0.9.5 부터 · 2026-10-04 실측).
             공용 블록 삭제(:3396)와 같은 꼴로 «삭제 전»을 먼저 찍는다 — 라이브가 꼭대기와 같으면 칸을 안 만든다(⌘Z 횟수 그대로). */
        window.ensureHistoryCheckpoint?.('삭제 전');
        selRow.remove();
        deselectAll();
        window.buildLayerPanel();
        pushHistory('행 삭제');
      } else if (selSection) {
        consumed = true;
        const isProtected = window.isSectionProtected || (() => false);
        if (selSection.dataset.variationGroup) {
          const gid = selSection.dataset.variationGroup;
          const grouped = [...document.querySelectorAll(`.section-block[data-variation-group="${gid}"]`)];
          const toDelete = grouped.filter(s => !isProtected(s));
          const skipped = grouped.length - toDelete.length;
          if (skipped > 0 && typeof window.showToast === 'function') {
            window.showToast(`🔒 보호된 섹션 ${skipped}개 제외`);
          }
          if (toDelete.length === 0) { deselectAll(); return consumed; }
          ensureHistoryCheckpoint('섹션 삭제 전');
          const _splRel = isCut ? null : _splReleaseSections(toDelete);   // ①링크 끊기 →②고아 삭제
          window.forgetSectionFkeys?.(toDelete);                                   // #264 지운 섹션 F 키 걷음
          toDelete.forEach(s => s.remove());                              // ③섹션 삭제
          deselectAll();
          if (!canvasEl.querySelector('.section-block')) window.addGhostSection?.();
          window.buildLayerPanel();
          pushHistory('섹션 삭제', _splRel?.sideEffects || null);
        } else {
          if (isProtected(selSection)) {
            if (typeof window.showToast === 'function') {
              window.showToast(`🔒 보호된 섹션입니다 — 🔒 버튼으로 보호 해제 후 삭제하세요`);
            }
            return consumed;
          }
          /* ★체크포인트를 «여기서» 찍는다 — 원래 이 갈래엔 없었고, 그래서 ⌘Z 가 섹션을
             되살려도 refLinks 가 «빠진 채» 살아났다(2026-09-09 실측: 링크 1 → undo 후 0).
             pushHistory 가 «변경 뒤»에 오는 갈래라 직전 항목이 addLink 의 «연결 전» 스냅이었다.
             ensureHistoryCheckpoint 는 라이브가 꼭대기와 «다를 때만» 찍으므로 ⌘Z 횟수는 안 는다. */
          ensureHistoryCheckpoint('섹션 삭제 전');
          const _splRel = isCut ? null : _splReleaseSections([selSection]);   // ①링크 끊기 →②고아 삭제
          window.forgetSectionFkeys?.([selSection]);                                   // #264 지운 섹션 F 키 걷음
          selSection.remove();                                                // ③섹션 삭제
          deselectAll();
          if (!canvasEl.querySelector('.section-block')) window.addGhostSection?.();
          window.buildLayerPanel();
          pushHistory('섹션 삭제', _splRel?.sideEffects || null);
        }
      }
    }
  return consumed;
}

applyZoom(40);

/* ═══════════════════════════════════
   SELECTION
═══════════════════════════════════ */
function selectSection(sec, scrollIntoView = false) {
  deselectAll();
  sec.classList.add('selected');
  syncLayerActive(sec);
  window.showSectionProperties(sec);
  if (scrollIntoView) {
    /* ★초판은 `sec.offsetTop * scale - 40` 이었다 — 배율은 곱했지만
     *   #canvas-scaler 의 «translate» 를 안 셌다. 실측(2026-08-28, scale 0.38·translateY -335px):
     *   섹션 3개 전부 화면 위쪽에서 «-255px», 즉 «위로 잘려 올라가» 아랫부분만 보였다.
     *   의도는 「위에 40px 여유」였는데 반대로 260px 넘게 어긋나 있었다.
     * ⇒ offsetTop 산수를 버리고 «실제 화면 좌표»로 잰다. transform 이 어떻든(translate·scale·
     *   나중에 rotate 가 붙어도) 맞는다 — 좌표계를 직접 읽으니 변환을 몰라도 된다. */
    const canvasWrapEl = document.getElementById('canvas-wrap');
    const scalerEl = document.getElementById('canvas-scaler');
    const delta = sec.getBoundingClientRect().top - canvasWrapEl.getBoundingClientRect().top;
    const target = canvasWrapEl.scrollTop + delta - CANVAS_TAIL_GAP;
    /* ★마지막 섹션은 «더 당길 캔버스가 없어» 40px 까지 못 온다(현빈이 원인을 짚었다).
     *   부족한 만큼 #canvas-scaler 의 margin-bottom 을 늘린다 — margin 은 «레이아웃»이라
     *   transform: scale 의 영향을 안 받아 1:1 로 스크롤 여유가 된다(실측 500→+500, 1000→+1000).
     *   ⛔#canvas 안에 넣으면 «저장되는 캔버스 HTML»을 오염시킨다. scaler 밖(wrap)은
     *     flex-direction: row 라 옆에 붙어 세로엔 기여를 안 한다. 그래서 scaler 의 margin 이다.
     * ★공식으로 미리 계산하지 «않는다» — 매번 0 으로 되돌리고 «모자란 만큼»만 준다.
     *   그래야 배율이 낮아 레이아웃과 화면이 어긋날 때도 정확하고, 여백이 누적되지 않는다. */
    if (scalerEl) {
      /* ★[FIX-⑴] margin 을 직접 쓰지 «않는다» — 꼬리는 자기 값만 정하고, DOM 은 _applyPanRoom 이
         팬 여지와 «합쳐» 쓴다. 예전엔 이 두 줄이 팬 여지를 덮어써 없앴다.
         ★기능은 그대로다: 매번 0 으로 되돌리고 «모자란 만큼»만 준다(마지막 섹션도 top+40). */
      setCanvasTail(0);
      const max = canvasWrapEl.scrollHeight - canvasWrapEl.clientHeight;
      const short = target - max;
      if (short > 0) setCanvasTail(short);
    }
    canvasWrapEl.scrollTo({ top: target, behavior: 'smooth' });
  }
}

function rgbToHex(rgb) {
  const m = rgb.match(/\d+/g);
  if (!m || m.length < 3) return '#000000';
  return '#' + m.slice(0,3).map(n => parseInt(n).toString(16).padStart(2,'0')).join('');
}

/* ── Design Presets ── */
// Electron에서는 preload를 통해 JSON 파일 로드, 브라우저 fallback은 하드코딩
// FIX-PR-01: PRESET_FALLBACK을 presets 폴더의 .json 내용과 동기화 (폰트·dots 불일치 수정)
// Electron은 readPresets() 성공 시 덮어쓰므로 fallback은 브라우저/race condition 시만 사용됨
const PRESET_FALLBACK = [
  {
    id: 'default', name: 'Default',
    dots: ['#111111', '#555555', '#111111'],
    variables: {
      '--preset-h1-color': '#111111', '--preset-h1-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-h2-color': '#1a1a1a', '--preset-h2-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-h3-color': '#333333', '--preset-h3-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-body-color': '#555555', '--preset-body-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-caption-color': '#999999',
      '--preset-label-bg': '#111111', '--preset-label-color': '#ffffff', '--preset-label-radius': '8px',
    },
  },
  {
    id: 'dark', name: 'Dark',
    dots: ['#ffffff', '#aaaaaa', '#2d6fe8'], // FIX-PR-01: dots를 dark.json과 동기화
    variables: {
      '--preset-h1-color': '#ffffff', '--preset-h1-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-h2-color': '#eeeeee', '--preset-h2-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-h3-color': '#cccccc', '--preset-h3-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-body-color': '#aaaaaa', '--preset-body-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-caption-color': '#666666',
      '--preset-label-bg': '#2d6fe8', '--preset-label-color': '#ffffff', '--preset-label-radius': '8px',
    },
  },
  {
    id: 'brand', name: 'Brand',
    dots: ['#1a3a6b', '#444444', '#2d6fe8'],
    variables: {
      '--preset-h1-color': '#1a3a6b', '--preset-h1-family': "'Noto Serif KR', serif",
      '--preset-h2-color': '#2d4a7a', '--preset-h2-family': "'Noto Serif KR', serif",
      '--preset-h3-color': '#3d5a8a', '--preset-h3-family': "'Noto Serif KR', serif",
      '--preset-body-color': '#444444', '--preset-body-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-caption-color': '#888888',
      '--preset-label-bg': '#2d6fe8', '--preset-label-color': '#ffffff', '--preset-label-radius': '8px',
    },
  },
  {
    id: 'minimal', name: 'Minimal',
    dots: ['#000000', '#666666', '#000000'],
    variables: {
      '--preset-h1-color': '#000000', '--preset-h1-family': "'Space Grotesk', sans-serif",
      '--preset-h2-color': '#222222', '--preset-h2-family': "'Space Grotesk', sans-serif",
      '--preset-h3-color': '#444444', '--preset-h3-family': "'Space Grotesk', sans-serif",
      '--preset-body-color': '#666666', '--preset-body-family': "'Pretendard', 'Noto Sans KR', sans-serif",
      '--preset-caption-color': '#aaaaaa',
      '--preset-label-bg': '#000000', '--preset-label-color': '#ffffff', '--preset-label-radius': '0px',
    },
  },
];

let PRESETS = PRESET_FALLBACK;

// Electron 환경 감지 → body 클래스 추가 (신호등 영역 확보 등 CSS 처리)
if (window.electronAPI) {
  document.body.classList.add('electron-app');
  // ★맥에서만 신호등(빨강·노랑·초록) 자리를 비운다. 윈도우엔 신호등이 없어
  //   같은 여백을 주면 탑바가 «이유 없이 우측으로 밀린다»(2026-08-29 현빈 지적).
  if (/Mac|Macintosh/i.test(navigator.userAgent)) document.body.classList.add('is-mac');
  window.electronAPI.getFullscreen().then(isFullscreen => {
    document.body.classList.toggle('fullscreen', isFullscreen);
  });
  window.electronAPI.onFullscreenChange(isFullscreen => {
    document.body.classList.toggle('fullscreen', isFullscreen);
  });
}

/* 버전 배지 — 「BETA」 옆에 «실제 버전»을 같이 보인다(현빈 2026-08-28).
 * ★왜: 앱 안에서 「내가 지금 몇 버전을 쓰는지」 알 방법이 없었다.
 *   오늘 실제로 문제가 됐다 — 현빈은 0.8.3, 수지맥은 0.8.2 인데 둘 다 화면엔 「BETA」만 떴다.
 *   버그 신고를 받아도 «어느 버전에서» 난 건지 되물어야 한다.
 * ⚠️getVersion 은 IPC(비동기)라 실패할 수 있다 — 그때는 「BETA」로 남긴다.
 *   ⛔실패를 «빈 배지»로 두지 않는다. 로고 옆이 비면 «망가진 화면»으로 읽힌다. */
const _verBadge = document.getElementById('logo-version-badge');
if (_verBadge) {
  _verBadge.textContent = 'BETA';
  window.electronAPI?.getVersion?.()
    .then(v => { if (v) _verBadge.textContent = `BETA v${v}`; })
    .catch(() => {});
}

/* [A3] 같은 값을 «상단바»에도 (현빈 2026-09-04).
 * ⛔여기선 실패 시 「BETA」 같은 대체 문구를 안 쓴다 — 상단바 배지는 «없어도 되는» 자리라
 *   버전을 모를 때 뭔가 띄우면 그게 버전인 줄 읽힌다. 못 얻으면 숨긴다. */
const _tbVerBadge = document.getElementById('topbar-version-badge');
if (_tbVerBadge) {
  window.electronAPI?.getVersion?.()
    .then(v => {
      if (!v) return;
      _tbVerBadge.textContent = `v${v}`;
      _tbVerBadge.style.display = '';
    })
    .catch(() => {});
}

// Electron 환경이면 JSON 파일에서 프리셋 로드.
// _presetsReady: race condition 방지용 Promise — showSectionProperties 등에서 await 후 UI 렌더.
// Electron 비환경(브라우저)에서는 즉시 resolve하여 PRESET_FALLBACK 사용.
let _presetsReady;
if (window.electronAPI) {
  _presetsReady = window.electronAPI.readPresets().then(loaded => {
    if (loaded && loaded.length) {
      PRESETS = loaded.sort((a, b) => {
        const order = ['default', 'dark', 'brand', 'minimal'];
        return (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99);
      });
    }
  });
} else {
  _presetsReady = Promise.resolve();
}


/* ★[P-A1] 값이 «이미 그 값»이면 쓰지 않는다.
   왜 이게 성능 처방인가 — 실측(2026-09-05, 진짜 입력):
     `deselectAll` 자체는 8ms 로 싸다. 그래서 두 번 「범인 아님」으로 기각했다.
     그런데 이 함수는 «비용»이 아니라 «방아쇠»였다 — 텍스트블록 전체에 contenteditable 을
     249개 다시 쓰고(값이 같아도 DOM mutation 이다), `autoSaveObserver`(canvasEl,
     attributes:true, subtree:true — save-load.js:1663)가 그걸 «편집»으로 집계한다.
     그 옵저버의 필터는 `class` 만 제외하고 `contenteditable` 은 통과시킨다(save-load.js).
     ⇒ scheduleAutoSave() → 디바운스 1500ms → serializeProject()(90MB) →
       ★메인스레드 811ms 정지 + IPC 응답 대기 401ms.
     ⇒ 클릭하고 1.5초 안에 팬하면 그 정지가 «팬 도중»에 떨어진다. 그게 「탁」이다.
   실측 근거: 표시등 관측으로 예측 2018ms vs 관측 2027ms(오차 9ms).
     그리고 자동저장을 끄면 팬중 최대가 749~825ms → 16.7ms 로 사라진다(측정용 절제).
   ⛔이 처방은 «클릭 → 팬» 경로만 막는다. «진짜 편집 → 팬» 은 자동저장이 정당하게 걸리므로
     여전히 정지한다. 그건 별도 처방(제스처 중 유예)이 필요하다 — 이 커밋으로 끝난 게 아니다. */
function _setAttrIfChanged(el, name, value) {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

/* ═══ 선택 표시 «비우기» — 정본 한 자리 (2026-09-21 T-084) ═══════════════
 * 캔버스의 「무엇이 선택됐나」 표시는 «한 벌이 아니다» — 블록의 `.selected` 말고도
 * 배너 줄(.bn2-line-selected) · 그리드 줄/칸 · 스텝 · 라벨 항목(.item-selected) ·
 * 표 셀(.cell-selected) · .row-active · 좌측 레이어 패널의 .active 가 «같이» 움직여야 한다.
 * 예전엔 deselectAll 만 이 전부를 알고 있었고, 삽입·MCP·점검점프가 쓰는
 * js/block-edit.js 의 selectBlock 은 `.selected` «한 클래스»만 벗겼다.
 * ⇒ 배너 «줄»을 고른 채 도구막대로 블럭을 넣으면 새 블럭에도 파란 선이 붙고
 *   옛 배너 줄의 파란 선이 «그대로 남아» 파란 상자가 둘이 됐다(T-084, 9542 실측).
 * ⛔마커 목록을 다른 파일에 «또» 적지 마라 — 목록이 둘이 되는 순간 한쪽이 낡는다.
 *   새 마커가 생기면 이 함수 한 곳에만 보탠다.
 * ★맨 끝의 `.selected` 일괄 제거가 «성질로 판정하는 자리»다: 위의 타입 열거는
 *   «추가 정리»(contenteditable 되돌리기·핸들 제거 등)가 필요한 타입일 뿐이고,
 *   「선택됨」 자체는 클래스 하나다. 새 블록 타입이 생겨도 여기서 조용히 빠지지 않는다. */
function clearSelectionMarks(root) {
  const canvas = root || canvasEl;
  if (!canvas) return;
  const layerPanel = document.getElementById('layer-panel-body');

  // canvas 내 블록 선택 해제 (단일 querySelectorAll 순회)
  canvas.querySelectorAll('.col').forEach(c => c.classList.remove('multi-selected', 'selected'));
  canvas.querySelectorAll('.group-block').forEach(g => g.classList.remove('group-selected', 'group-editing'));
  canvas.querySelectorAll('.section-block').forEach(s => s.classList.remove('selected'));
  canvas.querySelectorAll('.text-block').forEach(t => {
    t.classList.remove('selected', 'editing');
    t.querySelectorAll('[contenteditable]').forEach(el => _setAttrIfChanged(el, 'contenteditable', 'false'));
    /* ★★U3 자유변형 손잡이·격자도 ★여기서 걷는다 — ★★«선택 표시»이기 때문이다.
       ★★★왜 여기인가(실측 261024 · ★현빈 신고 「tb_2dfpnqm 편집 끝났는데 ★보라색 아웃라인이 아직 보인다」):
         ★처음엔 `_wireFtCard`(프롭 카드 배선)에서만 전수 동기화했다 ⇒ ★★그 카드는
         ★★«자유변형이 걸린 블럭을 고를 때»만 그려진다 ⇒ ★★★놓거나 ★다른 블럭을 고르면
         ★★아무도 안 걷어 ★★손잡이 4 ＋ 격자 1 이 ★화면에 ★남았다(★실측: `.tfh-grid` 1 · `.tfh-handle` 4 ·
         ★그 블럭 자신의 outline 은 ★투명이었다 ⇒ ★보라색은 ★전부 ★우리 것이었다).
       ⇒ ★★`CLAUDE.md` 의 ★신규 블록 체크리스트가 ★★바로 이 증상을 적어 뒀다:
         「`deselectAll()` 에 ★안 넣으면 ⇒ ★★블록 선택 아웃라인이 ★해제되지 않음」. ★★그 줄을 ★못 읽었다.
       ★여기가 ★정본인 까닭 : ★위 :3986 주석 「선택 표시 비우기는 «정본 한 자리» — `selectBlock` 도 같은 함수」
         ⇒ ★고를 때도 ★걷히고, ★그 뒤 `_wireFtCard` 가 ★고른 블럭에만 ★다시 붙인다.
       ⛔import 하지 않는다(순환) — `window.X?.()` 관용구(이 파일이 `window.hideFrameHandles?.()` 를 쓰는 것과 같다). */
    window.ftHandlesClear?.(t);
  });
  /* ★★★그리고 ★«한 틱 뒤» ★전수 동기화 — ★★고른 블럭에는 ★★다시 ★붙어야 ★한다.
     ★★★왜 ★한 틱인가(실측 261024 · ★현빈 「★걷혔는데 ★선택하면 ★다시 ★보여야 되는 거 ★아냐?」):
       ★이 함수는 ★★«selected 를 ★떼는 중»이라 ★★이 시점엔 ★★전부 ★false 다
       ⇒ ★여기서 바로 `ftHandlesSyncAll` 을 부르면 ★★아무것도 ★안 붙는다.
     ★★★왜 ★여기 ★한 자리인가 :
       ★`classList.add('selected')` 는 ★★★여러 자리다(:1198 · :1229 · :1235 · :1295 …)
       ⇒ ★★붙이는 자리에 ★걸면 ★★명부가 ★여럿이 ★된다.
       ★★그런데 ★★★«고르기»는 ★★전부 ★이 함수를 ★먼저 ★지난다(위 :3986 주석 「정본 한 자리」)
       ⇒ ★★★여기서 ★한 틱 ★미루면 ★★선택이 ★끝난 ★뒤에 ★돈다 — ★★한 자리로 ★둘 다 ★된다.
     ★`_shouldShow`(선택됐나 ＋ tfCorners 있나)가 ★가른다 ⇒ ★고른 것엔 ★붙고 ★아닌 것엔 ★걷힌다.
     ⛔rAF 를 ★매 프레임 ★돌리지 ★않는다 — ★★한 번만. */
  Promise.resolve().then(() => window.ftHandlesSyncAll?.(canvas));
  canvas.querySelectorAll('.asset-block').forEach(a => {
    // ★T-012: video-pending(트림 확정 전) 상태로 이 블록의 패널을 벗어나면 저장 시
    // 원본 영상이 사라진다(section-serialize.js 참고) — 막지는 않되 알려는 준다.
    if (a.classList.contains('selected') && a.dataset.assetType === 'video-pending') {
      // ★T-032(2026-09-22): warnPendingVideoLoss() 를 직접 부르면 «선택했다 풀 때마다» 뜬다
      // (실측 5회 해제 = 5회 알림). 「한 번만」 래치를 탄 warnPendingVideoLossIf 로 부른다.
      warnPendingVideoLossIf(canvas);   // ★문구·판정·래치는 js/io/pending-video-warn.js 한 곳에서만
    }
    a.classList.remove('selected');
    window.exitImageEditMode?.(a);
  });
  canvas.querySelectorAll('.gap-block, .icon-circle-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .modal-block, .icon-text-block, .joker-block, .shape-block, .canvas-block, .banner02-block, .comparison-block, .mockup-block, .icon-block, .vector-block, .step-block, .chat-block, .laurel-block, .zoom-block, .annotation-block, .sticker-block, .qa-block, .coupon-block, .cert-block, .slide-block, .quote-block, .radial-block').forEach(b => {
    b.classList.remove('selected');
    // 어노테이션은 핸들도 함께 정리
    if (b.classList.contains('annotation-block')) b.querySelectorAll('.annot-handle').forEach(h => h.remove());
    // 스티커도 4모서리 핸들 / highlightB 끝점 핸들 함께 제거
    if (b.classList.contains('sticker-block')) {
      b.querySelectorAll(':scope > .sticker-corner-handle, :scope > .hlb-handle').forEach(h => h.remove());
    }
  });
  canvas.querySelectorAll('.label-group-block').forEach(b => {
    b.classList.remove('selected', 'editing');
    b.querySelectorAll('.label-item').forEach(i => i.classList.remove('item-selected'));
    b.querySelectorAll('.label-item-text').forEach(el => _setAttrIfChanged(el, 'contenteditable', 'false'));
  });
  canvas.querySelectorAll('.table-block').forEach(b => {
    b.classList.remove('selected');
    b.querySelectorAll('[contenteditable="true"]').forEach(el => _setAttrIfChanged(el, 'contenteditable', 'false'));
    // #5-b: 셀 선택 마킹도 함께 해제
    b.querySelectorAll('td.cell-selected, th.cell-selected').forEach(c => c.classList.remove('cell-selected'));
  });
  if (window._tblSel) window._tblSel = null;
  // ⑧ 배너02 줄 선택 아웃라인도 함께 해제 (label-item 처리와 같은 자리)
  canvas.querySelectorAll('.bn2-line-selected').forEach(el => el.classList.remove('bn2-line-selected'));
  // 그리드 «줄 선택» 마커도 같은 자리에서 해제 (prop-grid.js 의 _grdSyncLineMark 와 짝)
  canvas.querySelectorAll('.grd-line-selected').forEach(el => el.classList.remove('grd-line-selected'));
  // 그리드 «빈 셀 선택» 마커도 같은 자리에서 해제 (T-A, _grdSyncLineMark 의 셀 모드 짝)
  canvas.querySelectorAll('.grd-cell-selected').forEach(el => el.classList.remove('grd-cell-selected'));
  // 1013t1C4 — 원형 그래프 «조각 선택» 마커도 같은 자리에서 해제 (drag-utils.js grbPieSelect 와 짝 · 상태는 이 표식 하나뿐)
  canvas.querySelectorAll('.grb-pie-cell-selected').forEach(el => el.classList.remove('grb-pie-cell-selected'));
  // ★1017t1f5 — 꺾은선 «값 라벨 선택» 마커도 같은 자리에서 해제 (drag-utils.js grbVLabelPick 와 짝 · 같은 까닭)
  canvas.querySelectorAll('.grb-vlabel-cell-selected').forEach(el => el.classList.remove('grb-vlabel-cell-selected'));
  canvas.querySelectorAll('.cvb-cell-selected').forEach(el => { el.classList.remove('cvb-cell-selected'); if (!el.classList.length) el.removeAttribute('class'); });   // 0.9.14 C1 — 카드 «고른 카드» 표식(canvas-block.js cvbCardPick 과 짝 · 상태는 이 표식 하나뿐)
  // ★0918 grid: 마커만 지우고 «모델»(활성줄 WeakMap)을 두면, 블럭으로 다시 골랐을 때 옛 줄이 살아나
  //   Backspace 가 줄 삭제 분기로 새서 블럭이 안 지워졌다. 블럭을 떠나면 줄 선택도 해제한다.
  window.grdClearAllActiveLines?.(canvas);
  window.grdClearRange?.();   // ★t3-04 U2b D3 — 칸 범위도(selectBlock 길은 hideGridGutters 를 안 지난다 · 붙인 뒤 표시는 showGridProperties «뒤» grdSetRange 라 무관)
  window.lnClearAllActive?.(canvas);   // ★BT2 — 말풍선·챗 «줄 선택»도 같은 자리에서(마커 + 활성줄)
  window.cmpClearAllActiveCells?.(canvas);   // ★1012t1D3 — 비교 «이미지 칸 선택»도 같은 자리에서(.cmp-cell-selected + 활성 칸)
  // 스텝 «지금 보는 스텝» 마커도 같은 자리에서 (prop-step.js 의 _stbSyncMark 와 짝 · 옛 이름 포함)
  canvas.querySelectorAll('.stb-line-selected, .stb-step-selected').forEach(el => { el.classList.remove('stb-line-selected', 'stb-step-selected'); if (!el.classList.length) el.removeAttribute('class'); });   // ⑥ F6-1 — 빈 class="" 남기면 직렬화가 꼭대기와 달라 ⌘Z 가 «현재 상태» 칸만 쌓고 제자리(위 cvb 줄과 같은 꼴)
  canvas.querySelectorAll('.row.row-active').forEach(r => r.classList.remove('row-active'));

  // 레이어 패널 선택 해제
  if (layerPanel) {
    layerPanel.querySelectorAll('.layer-section-header').forEach(h => h.classList.remove('active'));
    layerPanel.querySelectorAll('.layer-item').forEach(i => { i.classList.remove('active'); i.style.background = ''; });
    layerPanel.querySelectorAll('.layer-row-header').forEach(h => h.classList.remove('active'));
  }
  /* ★성질 판정 — 위 열거에 «없는» 타입(.gradient-block · .frame-block · .section-block 등)까지
     한 번에 쓸어낸다. 열거는 추가 정리용이지 「선택됨」의 정본 목록이 아니다. */
  canvas.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
}
window.clearSelectionMarks = clearSelectionMarks;

/* #320(지디 261215 · 기준 Figma) — 편집 중 글 «안»에서 누르고 글 틀 «밖»에서 놓은 끌기(글자 고르기)의 click 은 고름 바꾸기로 안 쓴다.
   그 click 은 누름·놓음 공통 조상(.sld-cell · .section-inner …)에 떨어져 그쪽 click 처리기(block-drag.js 칸 click 등)가 deselectAll → 편집이 풀렸다(칸 안·밖 공통 꼴).
   document 캡처 = 요소에 건 앱 click 처리기보다 먼저(⛔window 로 걸지 마라 — tests/unit/pan-native-scroll P-R2 가 editor.js 첫 window click 캡처를 팬 삼키기로 읽는다) · 누름마다 새로 · 누른 글 «안» click(보통 클릭)은 그대로. 시험: tests/dom/slide-cell-text-gap-press-320-f3.dom.spec.js */
let _editPressFrom = null;
document.addEventListener('mousedown', (e) => {
  const ce = e.button === 0 ? e.target.closest?.('[contenteditable="true"]') : null;
  _editPressFrom = ce && ce.closest('.editing') ? ce : null;
}, true);
document.addEventListener('click', (e) => {
  const from = _editPressFrom; _editPressFrom = null;
  if (!from || !from.isConnected || !from.isContentEditable || from.contains(e.target)) return;
  e.stopPropagation();
}, true);

function deselectAll() {
  /* #352 A — 앱 고름을 풀 때 브라우저 글자 선택(파란 칠)도 접는다 · 글 편집·입력칸에 초점이면 손 0(그 안 선택은 그 칸 것) */
  { const ae = document.activeElement; if (!(ae && (ae.isContentEditable || ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA'))) window.getSelection?.()?.removeAllRanges(); }
  clearMultiSel();
  window.frameGridClearPicks?.();   // 13249 중1 — 고름을 새로 시작하는 길(레이어 맨클릭 등)이면 여러 칸 PICK 도 풂(남으면 다음 패널 입력이 옛 칸들로 퍼짐) · ⌘Z 되살림은 이 뒤 fgPicks 로 다시 붙임
  window._enteredFrame?.classList?.remove('frame-entered');
  window._enteredFrame = null;   // ★프레임 더블클릭 «들어간 프레임» 표시도 같이 푼다(R4 나가기 = 지금 동작 그대로 · drag-utils.js R1 머리말)
  canvasEl?.querySelectorAll('.frame-block.selected').forEach((f) => { f._ctxFor = null; });   // #365 샤샤 ⑤ — 맥락 표(block-drag.js restoreFrameSelectionFor)는 그 고름 동안만 · 남으면 뒤에 일부러 고른 프레임을 layer-panel.js _syncPanelCrumb 가 걷음
  _lastClickedBlock = null;
  // 텍스트 편집 중인 블록이 있으면 편집 종료 전 현재 상태 히스토리에 저장
  // (입력한 텍스트가 undo 복원 대상이 되도록)
  if (!window._historyPaused) {
    const editingBlock = canvasEl?.querySelector('.text-block.editing, .icon-text-block.editing, .label-group-block.editing, .modal-block.editing');
    if (editingBlock) pushHistory('텍스트 편집');
  }
  // ★선택 표시 비우기는 «정본 한 자리»(clearSelectionMarks) — selectBlock 도 같은 함수를 쓴다.
  clearSelectionMarks(canvasEl);

  if (window.setRpIdBadge) window.setRpIdBadge(null);
  window._activeFrame = null;
  window.hideFrameHandles?.();
  window.hideMockupHandles?.();
  window.hideIconHandles?.();
  window.hideAssetRadiusHandles?.();
  window.hideAssetResizeHandles?.();
  /* ★모달 핸들은 «자기» hide 를 갖는다 — .asset-* 클래스를 빌리지 않았기 때문이다.
     빌렸다면 hideAssetResizeHandles 의 일괄 remove 에 쓸려 나가고(아이콘 원형이 물렸던 병),
     모듈 안의 _modalResizeBlock 이 해제된 블록을 계속 가리켜 재클릭이 no-op 이 된다. */
  window.hideModalRadiusHandles?.();
  window.hideModalResizeHandles?.();
  /* ★쿠폰 폭 손잡이 — 빠지면 모듈 변수 _cpnResizeBlock 이 «해제된 블럭»을 계속 가리켜
     같은 블럭 재클릭이 동일블럭 빗장에 걸려 no-op 이 된다(위 아이콘원형이 실제로 밟은 사고). */
  window.hideCouponResizeHandles?.();
  window.hideCertResizeHandles?.();   // ⑯ 같은 까닭(모듈 변수 _crtResizeBlock 이 해제된 블럭을 붙잡지 않게)
  /* ★아이콘원형 핸들도 «여기서» 정리한다 — 빠져 있었다.
   * 빠져 있으면 모듈 내부의 `_icbResizeBlock` 이 «선택 해제된 블록»을 계속 가리킨 채 남고,
   * 같은 블록을 다시 클릭하면 `showIconCircleResizeHandle` 의 동일블록 가드에 걸려 no-op 이 된다.
   * (핸들 DOM 은 그 사이 다른 정리가 지워버려서 «영영 안 돌아온다» — 실측 재현: 재클릭 시 1→0개.
   *  에셋 블록은 hide 가 자기 상태변수를 null 로 되돌려서 같은 증상이 없다.) */
  window.hideIconCircleResizeHandle?.();
  window.hideCanvasRadiusHandles?.();
  window.hideCanvasResizeHandles?.();
  window.hideVectorResizeHandles?.();
  window.hideGridGutters?.(); // 그리드(듀오) 블록 열 경계 드래그 거터 (P2)
  /* ★1017t1c4 — 비교 블록 «행 경계 드래그» 거터. 빠지면 모듈 변수 _cmpGutterBlock 이 «해제된 블럭»을
     계속 가리켜 같은 블럭 재클릭이 동일블럭 빗장(수가 같으면 위치만 갱신)에 걸린다(위 아이콘원형이 밟은 그 사고). */
  window.hideCmpGutters?.();
  window.hideCvbGutters?.();   // ★t5-16 — 카드블럭 행 경계 거터(빠지면 _cvbGutterBlock 이 해제된 블럭을 계속 가리킨다 — 위 비교 거터와 같은 사고)
  window.hideGridImageResizeHandle?.(); // 그리드 이미지/아이콘 줄 코너 리사이즈 핸들 (T-C)
  window.hideGridLineGrip?.(); // 그리드 «줄» 끄는 손잡이 (T-228) — 줄 선택이 풀리면 같이 사라진다
  /* ★오버레이(플로팅) 텍스트의 모서리 핸들 (0920b). 빠지면 모듈 변수 _tfoResizeEl 이
     «해제된 블록»을 계속 가리킨 채 남아, 같은 블록을 다시 클릭하면 동일블록 가드에 걸려
     no-op 이 된다(아이콘원형이 실제로 밟은 사고 — 바로 위 주석 참고). */
  window.hideTextOverlayResizeHandles?.();
  window.hideTextBoxResizeHandles?.();   // t13D-10 텍스트·갭 상자 손잡이
  window.hideGridOverlayResizeHandles?.(); // ★G2-b 떠 있는 그리드 «폭» 손잡이 — 빠지면 같은 블럭 재클릭이 동일블럭 빗장에 걸린다(위와 같은 사고)
  window._deselectAllGradients?.(); // gradient 블록 선택 해제 + 4모서리 핸들 제거 (deselectAll 셀렉터에 없어 누락됐던 정리)
  window.hideMeshCorners?.(); // ★t4-03 섹션 메시 모서리 점
  window.hideGradientLine?.(); // banner02/comparison 배경 그라데이션 온캔버스 라인 숨김
  // (.frame-block 의 .selected 는 clearSelectionMarks 의 일괄 제거가 이미 벗긴다)
  window.sectionPin?.sweepSoon?.();   // ⑦ 섹션 핀 «전체 보기»는 선택이 풀리면 끈다(Delete·⌘Z 등 클릭 아닌 길도 — Codex r2 ④) · 한 틱 뒤라 곧 새 선택이 오면 남는다
  window.showPageProperties();
}


/* ═══════════════════════════════════
   블록 순서 이동 — Cmd+[ (위) / Cmd+] (아래)
   이동 단위: section-inner 또는 frame-block 직속 .row / .gap-block
═══════════════════════════════════ */
/* ★371 ZORDER-BRACKET-IN-SECTION-01(지디 판정 ㉮ 261203) — ⌘[ ] 앞에서 «흐름 블럭 그리는 층» 갈래를 먼저 묻는다. 참 = 여기서 끝.
   흐름 블럭이 섹션 직속 떠 있는 것과 «겹치면»(가로·세로 ≥1px) 흐름 자리 그대로 층만 한 칸 · ⌘⌥ = 섹션 안 맨 앞/맨 뒤. 겹친 게 없으면 거짓(moveSelectedBlocks 흐름 갈래 그대로 · ial-02 T2 · bracket-reorder).
   ★리뷰 r1 H2 — 고른 블럭의 «평소 옮김 단위»(moveSelectedBlocks getUnit · 고른 프레임)가 .section-inner 직속일 때만 탄다(스택 프레임 자식·중첩 프레임·합친 본문·자유배치 자식은 거짓).
   ★moveSelectedBlocks 는 371 전 그대로(scratch-layer-order U0) — ⇧(IAL-02 흐름 끝까지)·떠 있는 것 갈래는 이 갈래를 안 탄다. 층 정본 = js/overlay-float.js */
/* 104(지디 · Figma 꼴 = 칸 안 블럭은 칸 안 형제 사이에서만) — 그리드 칸 안 블럭의 단위가 없거나(u=null) 칸 «밖» row(다시 넣은 그리드를 감싼 row · 99 술어)면
   칸 직속 블럭만 그 자신을 단위로 · 더 깊은 블럭은 null(무동작) · 해당 없으면 undefined(옛 단위 그대로). _zKey unitOf · moveSelectedBlocks getUnit 같이 씀. */
function _cellSiblingUnit(b, u) {
  const cell = b.closest('[data-grid-cell="true"]');
  if (!cell || (u && !(u.classList.contains('row') && window.unitRowOf && !window.unitRowOf(b)))) return undefined;
  return b.parentElement === cell ? b : null;
}
function _zKey(direction, e) {
  const _OF = window.OverlayFloat, sectionEnd = !!e.altKey;
  if (!_OF?.planFlowLayer || (e.shiftKey && !sectionEnd)) return false;
  if (document.querySelector('.section-block > :not(.section-inner) .selected, .section-block > .selected:not(.section-inner)')) {   // 떠 있는 것이 골라졌다 = moveSelectedBlocks 떠 있는 갈래
    /* #297 ① — 떠 있는 것 하나를 ⌘]/⌘[ 하면 그 바로 위/아래 층에 올린 그라데이션(겹친 것)을 먼저 지난다(DOM 순서 손 0 · 층 한 칸 · 흐름 단위는 371 그대로) · 없으면 옛 갈래 */
    const ovs = [...new Set([...document.querySelectorAll('#canvas .selected')].filter(x => !x.querySelector('.selected')).map(x => x.closest('.section-block > [data-overlay-block="true"]')))];
    const lp = (!sectionEnd && ovs.length === 1 && ovs[0]) ? (_OF.liftedPastPlan?.(ovs[0], direction) || []) : [];
    if (!lp.length) return false;
    const ids = [...document.querySelectorAll('.selected')].map(b => b.id).filter(Boolean);
    window.ensureHistoryCheckpoint?.('이동 전');
    lp.forEach(([u, k]) => _OF.setFlowLayer(u, k));
    pushHistory(direction === 'up' ? '뒤로 보내기' : '앞으로 가져오기');
    window.buildLayerPanel?.();
    ids.forEach(id => { const b = document.getElementById(id); if (!b) return; b.classList.add('selected'); if (b._layerItem) { b._layerItem.classList.add('active'); b._layerItem.style.background = 'var(--ui-bg-card)'; } });
    window.scheduleAutoSave?.();
    return true;
  }
  const picked = [...document.querySelectorAll('.section-block > .section-inner .selected')].filter(x => !x.querySelector('.selected'));
  const unitOf = b => b.classList.contains('gap-block') ? (b.parentElement?.matches('.section-inner, .frame-block, .section-merged-part') ? b : b.closest('.row'))
    : (b.classList.contains('frame-block') && !b.dataset.textFrame) ? b : ((u) => { const c = _cellSiblingUnit(b, u); return c === undefined ? u : c; })(b.closest('.row, .frame-block[data-text-frame]'));   // 104 겹침 — 칸 안 글이 그리드 통째 층을 옮기지 않게
  const units = [...new Set(picked.map(unitOf))];
  if (!units.length || !units.every(u => u?.parentElement?.matches('.section-block > .section-inner'))) return false;
  const plans = units.map(u => [u, _OF.planFlowLayer(u, direction, sectionEnd)]);
  if (plans.some(([, p]) => p === null)) return false;
  const go = plans.filter(([, p]) => p !== 'end');
  if (!go.length) { window.showToast?.(direction === 'up' ? '이미 맨 뒤예요' : '이미 맨 앞이에요'); return true; }
  window.ensureHistoryCheckpoint?.('이동 전');
  go.forEach(([u, p]) => _OF.setFlowLayer(u, p));
  pushHistory(sectionEnd ? (direction === 'up' ? '맨 뒤로 보내기' : '맨 앞으로 가져오기') : (direction === 'up' ? '뒤로 보내기' : '앞으로 가져오기'));
  window.buildLayerPanel?.();
  picked.forEach(b => { if (!b.isConnected) return; b.classList.add('selected'); if (b._layerItem) { b._layerItem.classList.add('active'); b._layerItem.style.background = 'var(--ui-bg-card)'; } });
  window.scheduleAutoSave?.();
  return true;
}

function moveSelectedBlocks(direction, toEnd = false) {
  /* ★IAL-02(0.9.13 187행 · 현빈 승인 261122) — toEnd(⇧⌘[ / ⇧⌘]) = 한 칸이 아니라 «끝까지»(맨 뒤로 보내기 / 맨 앞으로 가져오기 · Figma 같은 키).
     옛 ⇧ 갈래(아래 «도달 불가» 핸들러)는 이 앞 갈래가 먼저 잡아 한 번도 안 돌았다 ⇒ 걷고 이 살아 있는 길 세 갈래(㈎㈏ · 프레임 · 흐름)에 같은 뜻으로. */
  /* ★«겹친 것들»의 레이어 순서 — 현빈 2026-09-30 「겹친 요소 간 레이어 순서 변경(⌘[ , ⌘])」.
   * ══ 왜 여기가 «맨 앞»인가 ════════════════════════════════════════════════
   *   겹치는 블록은 흐름에 없다. 둘 중 하나다 —
   *     ㈎ 오버레이(플로팅)  : 섹션 «직속»  (js/overlay-float.js enterFloat 의 sec.appendChild)
   *     ㈏ 자유배치 프레임 안 : ⌘G 그룹의 자식이 바로 이것이다
   *   아래 두 갈래는 둘 다 조용히 아무 일도 안 했다:
   *     · 프레임 갈래  — closest('.section-inner') 가 null 이라 첫 줄에서 return
   *     · 블록 갈래    — getUnit 이 closest('.row') 라 unitSet 이 비고 return
   *   ⛔「먹통」이 아니라 «해당 없음»이었다 — 그 둘을 고치는 게 아니라 갈래를 «더한다».
   * ══ 어느 방향이 위인가 ═══════════════════════════════════════════════════
   *   절대배치 형제는 z-index 없이 «DOM 순서»로 겹친다(뒤에 있는 것이 위에 그려진다 —
   *   enterFloat 주석 「DOM 뒤 = 맨 위」). 흐름 갈래의 방향 규약을 그대로 쓴다:
   *     'up'   = 형제 중 «앞»으로  ⇒ 뒤로 보내기(⌘[)
   *     'down' = 형제 중 «뒤»로    ⇒ 앞으로 가져오기(⌘])
   *   ⇒ 피그마의 ⌘[ / ⌘] 와 같은 손맛이고, 레이어 패널의 위아래와도 어긋나지 않는다.
   * ★«단위» 해석은 ⌘G 와 «같은 술어»다 — 텍스트는 text-frame 래퍼, 도형은 도형 래퍼
   *   (shapeFrameOf · SSOT), 그 밖은 자기 자신(js/block-factory.js wrapSelectedBlocksInFrame).
   *   ⛔형제 명부는 손으로 적지 않는다 — SIBLING_MULTI_SEL(⇧클릭이 쓰는 그 명부)을 그대로 쓴다.
   *     그래야 손잡이(.frame-resize-handle 등 절대배치 껍데기)가 «형제로 세어지지» 않는다. */
  /* ★T906-BRING-FORWARD-BACK-KEY-DEAD-01(0.9.10) — 먹통 14칸의 두 원인:
   *   ① 자유 프레임 안 grid·innercard·step 등은 .row 래퍼(절대배치)에 들어 있다 — 단위는 블럭이 아니라 그 row 다(옛: 블럭만 봐서 null).
   *   ② 깊이 2: 자식을 고르면 부모 프레임도 .selected 로 남는다(J4468B) — 그 부모가 «단위»로 잡혀 자식 대신 부모를 옮기거나(형제 없음) 아무 일도 안 했다.
   *      ⇒ 고른 것 «안에» 또 고른 것이 있으면 바깥 것은 건너뛴다(가장 깊은 선택이 주인 · 프레임 갈래의 _childPicked 와 같은 뜻). */
  const _stackUnitOf = (el) => {
    let w = el?.closest?.('.frame-block[data-text-frame]') || shapeFrameOf(el) || el;
    if (w?.parentElement?.classList?.contains('row') && w.parentElement.parentElement?.dataset?.freeLayout === 'true') w = w.parentElement;   // ①
    if (!w || w.nodeType !== 1 || !(w.matches?.(SIBLING_MULTI_SEL) || w.classList.contains('row'))) return null;
    const p = w.parentElement;
    if (!p || !p.classList) return null;
    if (p.classList.contains('section-block')) {
      return w.dataset?.overlayBlock === 'true' ? w : null;      // ㈎ 표식 없는 섹션 직속은 대상 아님
    }
    if (p.classList.contains('frame-block') && p.dataset?.freeLayout === 'true') {
      return getComputedStyle(w).position === 'absolute' ? w : null;   // ㈏ 흐름 자식은 대상 아님
    }
    return null;
  };
  /* ★IAL-03 ① — 흐름 사이에 낀 떠 있는 상자는 겹침 순서를 바꾸기 «전»에 섹션 직속으로(화면 자리 그대로 · overlay-float rehomeStrayFloat) */
  document.querySelectorAll('.selected').forEach(el => { const pe = window.OverlayFloat?.posElOf?.(el); if (pe) window.OverlayFloat.rehomeStrayFloat?.(pe); });
  const _stackUnits = [];
  document.querySelectorAll('.selected').forEach(el => {
    if (el.querySelector('.selected')) return;   // ② 안쪽에 더 깊은 선택이 있다 — 바깥(부모 프레임·섹션)은 단위가 아니다
    const u = _stackUnitOf(el);
    if (u && !_stackUnits.includes(u)) _stackUnits.push(u);
  });
  if (_stackUnits.length > 0) {
    const fContainer = _stackUnits[0].parentElement;
    // 섞여 있으면(다른 섹션 · 그룹 안팎) 아무것도 하지 않는다 — 흐름 갈래와 같은 규칙
    if (!fContainer || !_stackUnits.every(u => u.parentElement === fContainer)) return;
    const fSibs = [...fContainer.children].filter(c => !!_stackUnitOf(c));
    if (fSibs.length < 2) { window.showToast?.('겹친 상대가 없어 순서를 바꿀 수 없어요'); return; }   // 혼자면 겹칠 상대가 없다 · IAL-03 ③ 알림
    _stackUnits.sort((a, b) => fSibs.indexOf(a) - fSibs.indexOf(b));
    const fIds = _stackUnits.map(u => u.id).filter(Boolean);
    if (direction === 'up') {
      const firstIdx = fSibs.indexOf(_stackUnits[0]);
      if (firstIdx <= 0) { window.showToast?.('이미 맨 뒤예요'); return; }   // 이미 맨 뒤(가장 아래) · IAL-03 ③
      window.ensureHistoryCheckpoint?.('이동 전');
      (toEnd ? fSibs[0] : fSibs[firstIdx - 1]).before(..._stackUnits);
    } else {
      const lastIdx = fSibs.indexOf(_stackUnits[_stackUnits.length - 1]);
      if (lastIdx >= fSibs.length - 1) { window.showToast?.('이미 맨 앞이에요'); return; }   // 이미 맨 앞(가장 위) · IAL-03 ③
      window.ensureHistoryCheckpoint?.('이동 전');
      const marker = document.createComment('mv-stack');
      (toEnd ? fSibs[fSibs.length - 1] : fSibs[lastIdx + 1]).after(marker);
      _stackUnits.forEach(u => marker.before(u));
      marker.remove();
    }
    if (!toEnd) pushHistory(direction === 'up' ? '뒤로 보내기' : '앞으로 가져오기');   // 한 칸 이름 = 스크래치 갈래 이름(scratch-layer-order U5 가 이 꼴을 읽는다)
    else pushHistory(direction === 'up' ? '맨 뒤로 보내기' : '맨 앞으로 가져오기');   // IAL-02 ⇧
    window.buildLayerPanel?.();
    // buildLayerPanel 이 패널을 다시 그린다 — 선택을 되살린다(흐름 갈래와 같은 뒷정리)
    fIds.forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      b.classList.add('selected');
      if (b._layerItem) {
        b._layerItem.classList.add('active');
        b._layerItem.style.background = 'var(--ui-bg-card)';
      }
    });
    window.scheduleAutoSave?.();
    return;
  }

  // 프레임(frame-block)이 선택된 경우 별도 처리
  const selFrame = window._activeFrame;
  // ★J4468B — 프레임 안 자식을 고르면 프레임도 .selected 로 남는다 ⇒ 고른 자식이 옮겨져야 한다(이 갈래가 먼저 먹어 프레임이 옮겨졌다). 도형 래퍼는 도형이 곧 래퍼라 그대로
  const _childPicked = selFrame && !isShapeFrame(selFrame) && selFrame.querySelector(SECTION_BLOCK_TYPE_SEL_SELECTED);
  if (selFrame && selFrame.classList.contains('selected') && !_childPicked) {
    /* ★컨테이너는 «실제 부모»다. closest('.section-inner') 는 합쳐 넣은 몸
       (.section-merged-part) 안의 프레임에 대해 «바깥» inner 를 집어, indexOf 가 -1 이 되고
       아래로 이동이 containerItems[0].after() 로 떨어져 «프레임이 섹션 맨 위로 순간이동»했다
       (위로는 idx<=0 에 걸려 먹통). 상자를 지나 밖으로 꺼내지기까지 한다. */
    const sectionInner = (selFrame.parentElement?.classList.contains('section-merged-part') || selFrame.parentElement?.classList.contains('frame-block')   // 중첩 프레임도 실제 부모 안에서만
      ? selFrame.parentElement
      : selFrame.closest('.section-inner'));
    if (!sectionInner) return;
    const containerItems = [...sectionInner.children].filter(c =>
      c.classList.contains('row') || c.classList.contains('gap-block') || c.classList.contains('frame-block')
    );
    const idx = containerItems.indexOf(selFrame);
    if (direction === 'up') {
      if (idx <= 0) return;
      window.ensureHistoryCheckpoint?.('이동 전');
      (toEnd ? containerItems[0] : containerItems[idx - 1]).before(selFrame);
    } else {
      if (idx >= containerItems.length - 1) return;
      window.ensureHistoryCheckpoint?.('이동 전');
      (toEnd ? containerItems[containerItems.length - 1] : containerItems[idx + 1]).after(selFrame);
    }
    pushHistory(direction === 'up' ? '프레임 위로 이동' : '프레임 아래로 이동');
    window.buildLayerPanel?.();
    // 선택 상태 복원
    selFrame.classList.add('selected');
    window._activeFrame = selFrame;
    if (selFrame._layerItem) {
      selFrame._layerItem.classList.add('active');
      selFrame._layerItem.style.background = 'var(--ui-bg-card)';
    }
    return;
  }

  // ★J4468A — 손 명부 16종이 흐름 블럭 13종을 빠뜨려 ⌘[ ⌘] 가 조용히 먹통이었다(앱 ×3) ⇒ SSOT 파생
  const BLOCK_SEL = SECTION_BLOCK_TYPE_SEL_SELECTED;

  const selBlocks = [...document.querySelectorAll(BLOCK_SEL)];
  if (selBlocks.length === 0) return;

  // 각 블록의 이동 단위(row or gap-block)를 DOM 순서대로 수집
  // ★.section-merged-part 직속 갭도 «이동 단위»다. 안 넣으면 closest('.row')=null →
  //   unitSet 이 비어 ⌘[/⌘] 가 «조용히» 아무 일도 안 한다(먹통으로 보인다).
  const _isUnitParent = el => !!el && (el.classList.contains('section-inner')
    || el.classList.contains('frame-block') || el.classList.contains('section-merged-part'));
  // ★J4468B — 글자·말풍선은 .row 없이 글상자 프레임이 단위다. 안 넣으면 unitSet 이 비어 조용히 안 먹었다(앱 ×3)
  const getUnit = b => {
    if (b.classList.contains('gap-block')) return _isUnitParent(b.parentElement) ? b : b.closest('.row');
    const u = b.closest('.row, .frame-block[data-text-frame]');
    /* 104(지디 · Figma 꼴 = 칸 안 블럭은 칸 안 형제 사이에서만) — 칸 «밖» row(다시 넣은 그리드를 감싼 row)를 잡으면 ⇧⌘[ ⇧⌘] 가 그리드 통째를 섹션 끝으로 보냈다 ⇒ 칸 직속 자식을 단위로(99 와 같은 술어) */
    const c = _cellSiblingUnit(b, u); if (c !== undefined) return c;   // 104 — 칸 직속만 칸 안 형제 · 깊은 블럭 무동작(네갭·샤샤)
    return u;
  };   // ★t2-06 가까운 쪽 — 템플릿 프레임은 row > 프레임이라 글자가 «바깥 row»(프레임 통째)를 집었다

  const unitSet = new Set();
  selBlocks.forEach(b => { const u = getUnit(b); if (u) unitSet.add(u); });
  if (unitSet.size === 0) return;

  // 공통 컨테이너(section-inner / frame-block)가 동일한 unit들만 처리
  const units = [...unitSet];
  const container = units[0].parentElement;
  if (!units.every(u => u.parentElement === container)) return; // 다른 컨테이너 혼합 → 무시

  // 컨테이너의 직속 자식(row/gap-block/흐름 프레임)만 포함하는 목록
  // ★J4468B — frame-block 이 빠져 행이 위아래 프레임을 한 번에 건너뛰었다(앱 ×3). 떠 있는 프레임은 흐름 형제가 아니다
  const containerItems = [...container.children].filter(c =>
    c.classList.contains('row') || c.classList.contains('gap-block')
    || (c.classList.contains('frame-block') && c.style.position !== 'absolute')
    || (container.dataset.gridCell === 'true' && c.matches(SECTION_BLOCK_TYPE_SEL) && c.style.position !== 'absolute')   // 104 — 칸 안 맨 블럭도 칸 안 형제
  );

  // 흐름 형제가 아닌 단위(떠 있는 글상자)는 옮길 자리가 없다 — indexOf -1 이면 아래 갈래가 맨 앞 형제 뒤로 튄다
  if (!units.every(u => containerItems.includes(u))) return;

  // DOM 순서대로 정렬
  units.sort((a, b) => containerItems.indexOf(a) - containerItems.indexOf(b));

  if (direction === 'up') {
    const firstIdx = containerItems.indexOf(units[0]);
    if (firstIdx <= 0) return; // 이미 맨 위
    window.ensureHistoryCheckpoint?.('이동 전');
    const pivot = toEnd ? containerItems[0] : containerItems[firstIdx - 1]; // 선택 그룹 바로 위 아이템(⇧ = 맨 위)
    pivot.before(...units); // pivot 앞에 units 통째로 삽입 (순서 유지)
  } else {
    const lastIdx = containerItems.indexOf(units[units.length - 1]);
    if (lastIdx >= containerItems.length - 1) return; // 이미 맨 아래
    window.ensureHistoryCheckpoint?.('이동 전');
    const pivot = toEnd ? containerItems[containerItems.length - 1] : containerItems[lastIdx + 1]; // 선택 그룹 바로 아래 아이템(⇧ = 맨 아래)
    // pivot 뒤에 units 순서 유지하며 삽입: 마커로 삽입 위치 고정
    const marker = document.createComment('mv');
    pivot.after(marker);
    units.forEach(u => marker.before(u));
    marker.remove();
  }

  // 이동 전 선택된 블록 ID 저장
  const selIds = selBlocks.map(b => b.id).filter(Boolean);

  pushHistory(direction === 'up' ? '블록 위로 이동' : '블록 아래로 이동');
  window.buildLayerPanel?.();

  // buildLayerPanel 후 선택 상태 복원 (layer panel active 포함)
  selIds.forEach(id => {
    const b = document.getElementById(id);
    if (!b) return;
    b.classList.add('selected');
    if (b._layerItem) {
      b._layerItem.classList.add('active');
      b._layerItem.style.background = 'var(--ui-bg-card)';
    }
  });
}
window.moveSelectedBlocks = moveSelectedBlocks;

function bindSectionDelete(sec) {
  // 삭제 버튼 제거됨 — 레이어 패널 또는 컨텍스트 메뉴에서 처리
}

function bindSectionOrder(sec) {
  // 순서 버튼 제거됨 — 드래그 또는 레이어 패널에서 처리
}

function bindSectionHitzone(sec) {
  let hz = sec.querySelector('.section-hitzone');
  if (!hz) {
    hz = document.createElement('div');
    hz.className = 'section-hitzone';
    sec.insertBefore(hz, sec.firstChild);
  }
  // 레이블이 hitzone 밖에 있으면 안으로 이동
  const label = sec.querySelector('.section-label');
  if (label && !hz.contains(label)) {
    hz.appendChild(label);
  }
  // 기존 리스너 중복 방지: 새 노드로 교체 후 바인딩
  const fresh = hz.cloneNode(true);
  hz.replaceWith(fresh);
  fresh.classList.remove('hz-pass');   // #193③ 표식이 저장본에 실려 왔으면 걷음
  fresh.addEventListener('click', e => {
    e.stopPropagation();
    selectSectionWithModifier(sec, e);
  });
  fresh.addEventListener('dblclick', e => {
    e.stopPropagation();
    // 레이어 패널에서 해당 섹션 항목으로 스크롤
    const layerEl = sec._layerSectionEl
      || document.querySelector(`.layer-section[data-sec-id="${sec.id}"]`);
    if (layerEl) {
      layerEl.scrollIntoView({ behavior: 'instant', block: 'nearest' });
      layerEl.querySelector('.layer-section-header')?.classList.add('active');
    }
  });
}


/* #193③(지디 판) — 섹션 머리띠(.section-hitzone · z8 · 섹션 위로 화면 36)가 위 섹션 블럭에 겹친 자리는 «블럭이 이긴다».
   포인터 밑(띠 아래)에 다른 섹션의 블럭이 있으면 그 띠에 hz-pass(css pointer-events:none) → 누름·커서가 블럭으로.
   블럭 없는 띠 자리(inner·row·col·간격 블럭)는 그대로 손 커서 · 섹션 고름. 셈 = pointermove·pointerdown 한 벌(section-bottom-handle.js syncBand 꼴). */
let _hzYield = null;
function syncHitzoneOverBlock(ev) {
  let hit = null;
  for (const hz of document.querySelectorAll('#canvas .section-block > .section-hitzone')) {
    const r = hz.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) continue;
    const own = hz.parentElement;
    const under = document.elementsFromPoint(ev.clientX, ev.clientY).find((e) => !hz.contains(e) && e !== own);
    const inner = under?.closest?.('.section-inner');
    if (inner && !inner.closest('.section-block')?.isSameNode(own) && !under.matches('.section-inner, .row, .col, .gap-block')) hit = hz;
    break;
  }
  if (hit === _hzYield) return;
  _hzYield?.classList.remove('hz-pass');
  hit?.classList.add('hz-pass');
  _hzYield = hit;
}
document.addEventListener('pointermove', syncHitzoneOverBlock, true);
document.addEventListener('pointerdown', syncHitzoneOverBlock, true);

/* row 빈 여백(자식 콘텐츠 수평 범위 밖) 클릭 판정 — fix(section-select)
   row는 width:100%라 블록 정렬/폭과 무관하게 히트박스가 콘텐츠 전폭을 덮음.
   자식 envelope 밖 여백 클릭이면 row-active(래퍼 아웃라인)를 붙이지 않고 섹션 선택만 유지.
   getBoundingClientRect/clientX 모두 viewport 좌표라 캔버스 줌 스케일 무관. */
function isRowMarginClick(row, e) {
  if (e.target !== row) return false;            // 자식(col/gap 등) 직접 클릭은 기존 동작 유지
  const rects = [...row.children]
    .map(c => c.getBoundingClientRect())
    .filter(r => r.width > 0 && r.height > 0);
  if (!rects.length) return false;               // 빈 row는 기존 동작 유지 (placeholder 플로우 보호)
  const lo = Math.min(...rects.map(r => r.left));
  const hi = Math.max(...rects.map(r => r.right));
  return e.clientX < lo || e.clientX > hi;       // envelope 밖 = 여백 (블록 사이 gap 클릭은 envelope 안 → row 활성 유지)
}
window.isRowMarginClick = isRowMarginClick;

document.querySelectorAll('.section-block').forEach(sec => {
  sec.addEventListener('click', e => {
    e.stopPropagation();
    selectSectionWithModifier(sec, e);
    // deselectAll() 이후 row-active 복원 (빈 여백 클릭은 제외 — 섹션 선택만)
    const row = e.target.closest('.row');
    if (row && !isRowMarginClick(row, e) && !e.target.closest('.text-block, .asset-block, .gap-block, .col-placeholder, .icon-circle-block, .table-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .modal-block, .label-group-block, .icon-text-block, .canvas-block, .banner02-block, .comparison-block, .vector-block, .qa-block')) {
      document.querySelectorAll('.row.row-active').forEach(r => r.classList.remove('row-active'));
      row.classList.add('row-active');
      if (window.syncLayerRow) window.syncLayerRow(row);
    }
  });
  bindSectionDelete(sec);
  bindSectionOrder(sec);
  bindSectionDropZone(sec);
  bindSectionDrag(sec);
  bindSectionHitzone(sec);
});

/* GRID-PLUS-DRAG-DESELECT-01 — «빈 곳 클릭» = 누른 곳도 빈 곳일 때만.
   단추(그리드 ＋ · 캔버스 ＋ 등 #canvas-scaler 층)를 누른 채 끌어 다른 곳에서 놓으면 click 은 두 곳의 공통 조상(scaler)에 떨어져
   빈 곳 클릭으로 읽혔다(선택 해제). 누른 대상을 capture 로 적어 두고, 빈 곳이 아닌 데서 시작한 click 은 해제하지 않는다.
   누른 기록이 없으면(프로그램 click) 옛 동작 그대로.
   ★기록은 capture click 에서 읽고 지운다 — 블럭 click 이 전파를 막아도(bubble 못 옴) 다음 click 에 묵은 기록이 안 남게.
   shortcut: mousedown 뒤 click 이 아예 안 오면(창 밖에서 놓기) 기록이 다음 mousedown 까지 남는다 — 그 사이 프로그램 click 만 영향, 문제 되면 mouseup(window)에서 지운다. */
const _EMPTY_CLICK_IDS = ['canvas-wrap', 'canvas-scaler', 'canvas'];
let _canvasDownTarget = null, _clickStartedOffEmpty = false;
const _canvasWrapEl = document.getElementById('canvas-wrap');
let _canvasDownXY = null;
_canvasWrapEl.addEventListener('mousedown', e => { _canvasDownTarget = e.target; _canvasDownXY = [e.clientX, e.clientY]; }, true);
_canvasWrapEl.addEventListener('click', () => {
  _clickStartedOffEmpty = !!_canvasDownTarget && !_EMPTY_CLICK_IDS.includes(_canvasDownTarget.id);
  _canvasDownTarget = null;
}, true);
/* SEC-SELECT-HITSTRIP-01(0.9.13 208행 · 현빈 GO 261123) — 섹션 «바깥» 경계 띠(화면 px)를 누르면 그 섹션을 고른다(위·아래·왼·오른).
   좌우 패딩 0 섹션은 블럭이 가장자리까지라 안쪽엔 섹션을 집을 곳이 없다 ⇒ 캔버스 여백 쪽에서 집는다.
   ★«빈 곳 클릭»일 때만 본다 — 섹션 안 클릭은 이 길에 안 온다(블럭·섹션 바인더가 먼저 받는다) ⇒ 안쪽은 늘 블럭이 이긴다 · 블럭 클릭·끌기 무변.
   ⛔CSS 띠(의사요소)로 안 한 까닭: 섹션마다 z-index 2 쌓임 맥락이라 아래 섹션의 띠가 위 섹션 «안쪽» 아래 가장자리 블럭을 덮는다. */
const SEC_HITSTRIP_PX = 8;      // 경계 밖 과녁 폭(화면 px · 줌 무관)
const SEC_HITSTRIP_MOVE = 4;    // 누른 뒤 이만큼 넘게 움직였으면 클릭이 아니라 끌기
function sectionAtHitStrip(x, y) {
  let best = null, bestD = Infinity;
  for (const sec of document.querySelectorAll('#canvas > .section-block')) {
    const r = sec.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
    const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
    const d = Math.max(dx, dy);
    if (d > 0 && d <= SEC_HITSTRIP_PX && d < bestD) { best = sec; bestD = d; }
  }
  return best;
}
window.sectionAtHitStrip = sectionAtHitStrip;
_canvasWrapEl.addEventListener('click', e => {
  if (_clickStartedOffEmpty) return;
  if (!_EMPTY_CLICK_IDS.includes(e.target.id)) return;
  const moved = _canvasDownXY && Math.hypot(e.clientX - _canvasDownXY[0], e.clientY - _canvasDownXY[1]) > SEC_HITSTRIP_MOVE;
  _canvasDownXY = null;
  const sec = !moved && !document.body.classList.contains('preview-mode') ? sectionAtHitStrip(e.clientX, e.clientY) : null;
  if (sec) { selectSectionWithModifier(sec, e); return; }
  deselectAll();
});

/* ── 트랙패드 제스쳐: 핀치(ctrl+wheel)=줌, 두손가락 드래그(wheel)=팬 ── */
(function initTrackpadGestures() {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap) return;
  const zoomAcc = { notches: 0, pinch: 0 };   // [M67] 마우스 노치 «개수» / 트랙패드 «연속량» 따로
  let timer = null;
  function onWheel(e) {
    if (!e.cancelable) window.__wheelNonCancelable = (window.__wheelNonCancelable || 0) + 1;   // 191 진단(조용 · 관리자 콘솔에서 읽음): 막을 수 없는 휠(관성) 수
    if (document.body.classList.contains('preview-mode')) return;
    if (e.ctrlKey) {
      // 핀치/휠 = 줌
      e.preventDefault();
      wheelZoomAccumulate(zoomAcc, e.deltaY);   // [M67]
      if (timer) return;
      // setTimeout 스로틀(~60fps) — rAF는 비포커스 윈도우에서 멈춰서 setTimeout 사용
      timer = setTimeout(() => {
        const n = wheelZoomNotches(zoomAcc);
        zoomAcc.notches = 0; zoomAcc.pinch = 0; timer = null;
        if (n !== 0) zoomByRatio(Math.pow(ZOOM_RATIO_PER_NOTCH, n));   // [M67] «곱셈» 스텝
      }, 16);
    } else {
      // 두손가락 드래그 = 캔버스 팬. 스크롤로 흡수 가능한 만큼 스크롤하고,
      // 흡수 못한 잔여분(콘텐츠가 뷰포트에 맞거나 스크롤 끝)은 transform(panOffset)으로 자유 팬.
      e.preventDefault();
      const bt = wrap.scrollTop, bl = wrap.scrollLeft;
      wrap.scrollTop  += e.deltaY;
      wrap.scrollLeft += e.deltaX;
      const resY = e.deltaY - (wrap.scrollTop - bt);
      const resX = e.deltaX - (wrap.scrollLeft - bl);
      if (resX || resY) {
        // [P-W1] 잔여를 «여지»로 흡수한다 — transform 을 안 쓰므로 0.15s 보간이 안 걸린다.
        if (resX) absorbWheelResidual('x', resX);
        if (resY) absorbWheelResidual('y', resY);
        scheduleWheelSettle();
        // 상한은 absorbWheelResidual 안에 «여지 상한»으로 옮겼다(원래 목적 = 콘텐츠 끝 지나
        // 무한 누적 방지, 0ab2f72). transform 은 여기서 «안» 쓴다.
      }
      /* ★[M35] 갱신을 «잔여가 있을 때»에 묶어 두면 안 된다 — 잔여 없이 scrollLeft 만 움직인
         휠도 dx 를 바꾼다. 그 조건문이 MISS_SHOW 25건의 절반이었다(휠 가로·휠 세로 전 배율).
         ⛔여기서 «직접» 부르지 않는다: 휠은 프레임마다 오고 updateNotchPosition 은 gBCR 을 읽는다. */
      scheduleNotchUpdate();
    }
  }
  wrap.addEventListener('wheel', onWheel, { passive: false });
  /* 375 덤 — 손잡이 고정층(#ss-handles-overlay · canvas-wrap 밖)에 떨어진 휠도 같은 팬·줌(안 그러면 손잡이 위 스크롤 = 아무 일 0) · 층은 pointer-events:none 이라 손잡이 위만 온다 */
  document.getElementById('ss-handles-overlay')?.addEventListener('wheel', onWheel, { passive: false });
})();


/* ── Static 블록 초기 바인딩 ── */
document.querySelectorAll('.text-block, .asset-block, .gap-block, .icon-circle-block, .table-block, .label-group-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .modal-block, .icon-text-block, .canvas-block, .banner02-block, .comparison-block, .icon-block, .mockup-block, .vector-block, .step-block, .chat-block, .laurel-block, .zoom-block, .qa-block, .coupon-block, .cert-block, .slide-block, .quote-block, .radial-block').forEach(b => window.bindBlock(b)); /* bind-list:BOOT_STATIC */

/* ═══════════════════════════════════
   BLOCK / SECTION 추가
═══════════════════════════════════ */

function getSelectedSection() {
  const secSel = document.querySelector('.section-block.selected');
  if (secSel) return secSel;
  // sub-section 선택 시 부모 섹션 반환
  const selSS = document.querySelector('.frame-block.selected');
  if (selSS) return selSS.closest('.section-block') || null;
  const selBlock = document.querySelector(CANVAS_SEL_BLOCKS_AND_SHAPE);
  return selBlock?.closest('.section-block') || null;
}

/* ── 섹션 삭제 API ── */
/* ★#264(현빈 «시안대로 가자» · 지디 · 시안 8910 c21d554fe/91dad2e2a) — 섹션 F 핫키(위 keydown «Shift+F1~F9») 지운 섹션 키 걷기.
   저장 = 옛 localStorage 'section-fkey-map'({ 1~9: 섹션 id(없으면 이름) }) 그대로 · 새 저장 키 0 · 이력 0(옛과 같음) · 딱지 그리기 = js/panels/layer-panel.js(window.syncSectionFkeyBadges).
   ⛔지운 섹션의 키는 «지우는 자리»에서만 걷는다(이 함수) — 그리기 때 «캔버스에 없는 id» 로 걷으면 다른 페이지 섹션 키까지 사라진다. */
function forgetSectionFkeys(secs) {
  let m = {}; try { m = JSON.parse(localStorage.getItem('section-fkey-map') || '{}') || {}; } catch (_) { return; }
  const gone = new Set(); (secs || []).forEach((s) => { if (s?.id) gone.add(s.id); if (s?.dataset?.name) gone.add(s.dataset.name); });
  let n = 0; Object.keys(m).forEach((k) => { if (gone.has(m[k])) { delete m[k]; n++; } });
  if (n) localStorage.setItem('section-fkey-map', JSON.stringify(m));
}
window.forgetSectionFkeys = forgetSectionFkeys;

function deleteSection(secIdOrEl) {
  const sec = typeof secIdOrEl === 'string'
    ? document.getElementById(secIdOrEl)
    : secIdOrEl;
  if (!sec || !sec.classList.contains('section-block')) {
    console.warn('[deleteSection] 유효한 섹션을 찾을 수 없음:', secIdOrEl);
    return false;
  }
  if (window.isSectionProtected?.(sec)) return false;   // 부르는 쪽(MCP 다리)이 사유를 돌려준다
  // 마지막 섹션 삭제 방지
  const allSecs = canvasEl.querySelectorAll('.section-block');
  if (allSecs.length <= 1) {
    console.warn('[deleteSection] 마지막 섹션은 삭제할 수 없습니다.');
    return false;
  }
  // #16: 이 섹션에 연결된 참고이미지 링크를 캡처 → «링크만» 해제(이미지는 스크래치에 그대로 = 데이터손실0).
  //   섹션 삭제와 «같은 히스토리 1건»으로 묶어(단일 ⌘Z 복원), 링크 복원은 sideEffects 로 처리한다
  //   (imageLinks 는 canvas HTML 밖이라 캔버스 스냅샷에 안 잡힘). onUndo=링크 복원 / onRedo=재해제.
  // #16: 섹션에 참고이미지가 연결돼 있어도 특수 처리 불필요 — sec.dataset.refLinks 가 섹션과 함께
  //   제거되고, canvas 스냅샷 기반 undo 가 섹션+refLinks 를 동시 복원한다(이미지는 ScratchPadDB 무접촉).
  /* ★★위 문장은 참이고, «삭제»에 한해서만 참이다(2026-09-08 범위 명시).
   *   가르는 기준은 「그 조작이 ScratchPadDB 레코드를 늘리나」다:
   *     · 연결/해제·섹션 삭제 → 안 늘린다 → 캔버스 스냅샷만으로 undo 성립(위 문장).
   *     · ★복사·붙여넣기     → «늘린다»  → 캔버스 밖 상태라 스냅샷이 못 되돌린다
   *       ⇒ pasteClipboard 의 pushHistory('붙여넣기', sideEffects) 참조(#16-DUP).
   *   ⛔위 문장을 「복사도 무접촉이다」로 넓혀 읽지 마라 — 그러면 ⌘Z 가 사본 이미지를 고아로 남긴다. */
  pushHistory('섹션 삭제 전');
  /* [#16-DEL] ★여기만 «이미지를 안 지운다» — 링크만 끊는다. 이유는 취향이 아니라 «실측»이다:
   *   이 함수는 pushHistory 를 «변경 전»에 찍는다(바로 위 줄). 그런데 history.js 의 undo() 는
   *   ⑴꼭대기면 ensureHistoryCheckpoint 로 «현재 상태» 항목을 먼저 끼워 넣고
   *   ⑵ «떠나는 스냅»의 sideEffects.onUndo 를 부른다.
   *   ⇒ 끼워 넣어진 그 항목엔 sideEffects 가 «없어서»(ensureHistoryCheckpoint 는 아예 안 싣는다)
   *     여기에 sideEffects 를 달아도 ★영영 안 탄다 = 지운 이미지를 ⌘Z 로 못 되살린다.
   *     (자매 파일 tests/unit/scratch-paste-dup.test.js 의 BL-SPL-04 가 같은 자리를 기록해 뒀다.)
   *   ★그리고 이 문은 MCP(delete_section)·자동화가 쓴다(main.js) — 사람이 안 보는 곳에서
   *     되돌릴 수 없게 이미지를 지우는 것은 «데이터 손실»이다. 안 지우면 한 장 남을 뿐이다.
   *   ⇒ 사람이 누르는 경로(Delete/Backspace)는 위 deleteSelectedFromCanvas 가 «같이» 지운다.
   *   ⛔여기를 「같이 삭제」로 넓히려면 먼저 pushHistory 를 «변경 뒤»로 옮겨야 하는데,
   *     그건 MCP undo 의 seq 셈(main/claude-pm/mcp-server.js)을 건드린다 = 별건 게이트. */
  try { window.SPLink?.releaseSectionsForDelete?.([sec], { deleteOrphans: false }); } catch (_) {}
  window.forgetSectionFkeys?.([sec]);   // #264 지운 섹션 F 키 걷음
  sec.remove();
  deselectAll();
  window.buildLayerPanel?.();
  window.triggerAutoSave?.();
  return true;
}
window.deleteSection = deleteSection;

/* ── 블록 삭제 (text/asset/gap/frame 등 일반 블록) ── */
function deleteBlock(blockIdOrEl) {
  const block = typeof blockIdOrEl === 'string' ? document.getElementById(blockIdOrEl) : blockIdOrEl;
  if (!block) return false;
  // section은 deleteSection 별도
  if (block.classList.contains('section-block')) return false;
  if (window.isFrameGridCell?.(block)) return false;   // 레드팀 F9 술어 · 그리드 칸은 자리다(MCP delete_block·정리 길 · P2 ① U2) — 그리드째는 호스트 id 로
  pushHistory('블록 삭제 전');
  // 삭제 전 부모 text-frame 캡처 — 삭제 후 빈 wrapper(orphan) 정리용
  const parentTf = block.closest?.('.frame-block[data-text-frame="true"]');
  // ★1017t1j3(현빈) — MCP·js/section-cleanup.js 가 쓰는 이 길도 마킹이면 지우기 전에 섹션을 잡는다.
  const _markSec = block.dataset?.count ? block.closest?.('.section-block') : null;
  block.remove();
  // text-block을 지워 부모 text-frame이 비면(=.text-block 0개) 그 빈 프레임도 제거.
  // freeLayout 직속 flow(position relative, h0) 유령 wrapper 잔존 방지.
  // 단, 의도적 빈 줄(data-blank) 텍스트블럭을 품은 프레임은 정리 대상 아님
  // (애초에 .text-block이 남아있으므로 아래 조건에서 자연히 제외됨).
  if (parentTf && parentTf.isConnected && parentTf !== block
      && !parentTf.querySelector('.text-block')) {
    parentTf.remove();
  }
  if (_markSec) window.CountSticker?.renumberSections?.([_markSec]);
  window.buildLayerPanel?.();
  window.triggerAutoSave?.();
  return true;
}
window.deleteBlock = deleteBlock;

/* ── 섹션 이동 (DOM 순서 변경, beforeId 또는 afterId) ── */
function moveSection(sectionId, { beforeId, afterId } = {}) {
  const sec = document.getElementById(sectionId);
  if (!sec || !sec.classList.contains('section-block')) return false;
  const ref = document.getElementById(beforeId || afterId);
  if (!ref || !ref.classList.contains('section-block') || ref === sec) return false;
  // ★334 — mutate «전»에 push(moveBlock 과 같은 꼴). 옮긴 «뒤» push 는 다음 buildLayerPanel 의 data-section 번호와 어긋나 ⌘Z 첫 번이 빈 칸이었다.
  pushHistory('섹션 이동 전');
  if (beforeId) ref.before(sec); else ref.after(sec);
  window.buildLayerPanel?.();
  window.triggerAutoSave?.();
  return true;
}
window.moveSection = moveSection;

/* ── 블록 이동 (섹션 내부/섹션 간, beforeId 또는 afterId) ──
   MCP 결손 조사(INV-B3/B1)에서 1순위로 확정된 기능: move_section만 있고 그 아래
   단위인 블록 이동이 전무했다(레이어패널 드래그로만 가능).
   ★실제로 옮기는 DOM 단위는 blockId 그 자체가 아닐 수 있다 — 레이어패널 드래그가 쓰는
   «재배치 단위» 규칙(js/panels/layer-panel.js의 _dragTarget 배정)과 동일하게:
     · .row 안에 있는 블록(멀티카드 등 side-by-side 포함) → 그 row 전체가 단위
     · text-frame(.frame-block[data-text-frame="true"])에 감싸인 text-block → 그 frame이 단위
   그대로 blockId만 옮기면 row가 쪼개지거나 텍스트가 프레임 밖으로 빠져나가 배경/크기를 잃는다
   (INV-B3 ①에서 지적된 update_asset_block류 문제와 같은 종류의 "겉보기엔 되는데 구조가 깨지는" 함정).
   beforeId/afterId도 같은 규칙으로 승격해 기준을 잡는다. */
function _resolveBlockMoveUnit(el) {
  if (!el) return null;
  // ★도형(shp_)은 «래퍼째»가 단위 — shape-block 만 옮기면 래퍼에서 뜯겨 나가고,
  //   shp_ 를 기준(after)으로 주면 래퍼 «안»에 들어간다(0918 A안).
  if (shapeFrameOf(el)) return anchorUnitOf(el);
  const row = el.closest?.('.row');
  if (row) return row;
  if (el.classList?.contains('text-block')) {
    const parent = el.parentElement;
    if (parent && parent.classList?.contains('frame-block') && parent.dataset?.textFrame === 'true') return parent;
  }
  return el;
}
function moveBlock(blockId, { beforeId, afterId } = {}) {
  const raw = document.getElementById(blockId);
  if (!raw || raw.classList.contains('section-block')) return false; // section은 moveSection 사용
  if (!beforeId && !afterId) return false;
  const unit = _resolveBlockMoveUnit(raw);
  if (!unit || !unit.parentElement) return false;
  let refRaw = null, mode = null;
  if (beforeId) { refRaw = document.getElementById(beforeId); mode = 'before'; }
  else { refRaw = document.getElementById(afterId); mode = 'after'; }
  if (!refRaw || refRaw.classList.contains('section-block')) return false;
  const refUnit = _resolveBlockMoveUnit(refRaw);
  if (!refUnit || refUnit === unit) return false;
  // 순환 방지 — 기준이 이동 대상 내부(또는 그 반대)면 거부
  if (unit.contains(refUnit) || refUnit.contains(unit)) return false;
  /* 그리드(frame-grid.js) — 칸은 옮기지 않고, 칸 «옆»(= 호스트 직속)으로도 안 옮긴다(P2a H5) */
  if (unit.dataset?.gridCell === 'true' || window.isFrameGridHost?.(refUnit.parentElement)) return false;
  // ★moveSection의 실수(이동 «후»에 pushHistory → undo가 대기중 변경까지 뭉갬, INV-B3 ②)를
  //   복제하지 않는다 — 검증을 모두 끝낸 뒤, mutate «전»에 pushHistory.
  pushHistory('블록 이동 전');
  if (mode === 'before') refUnit.before(unit); else refUnit.after(unit);
  window.syncAutoGridWidth?.(unit);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth
  window.buildLayerPanel?.();
  window.triggerAutoSave?.();
  return { movedUnitId: unit.id || null, refUnitId: refUnit.id || null };
}
window.moveBlock = moveBlock;

/* ── 특정 블록 뒤에 갭 삽입 (기존 섹션 중간 갭) ── */
function insertGapAfterBlock(blockId, height) {
  /* U17②(2026-10-05) — 요소도 받는다: 우클릭 메뉴는 «id 없는 .row» 뒤에도 넣어야 한다. id 문자열 길(MCP)은 그대로. */
  const block = (blockId && blockId.nodeType === 1) ? blockId : document.getElementById(blockId);
  if (!block) return null;
  const gb = window.makeGapBlock?.() || (() => { const d = document.createElement('div'); d.className = 'gap-block'; d.dataset.type = 'gap'; d.id = 'gb_' + Math.random().toString(36).slice(2,8); return d; })();
  if (height) gb.style.height = height + 'px';
  if (block.dataset?.gridCell === 'true') block.appendChild(gb);   // 그리드 칸 «바로 아래» = 칸 안 끝(호스트 직속 = 없는 칸 · P2a H6)
  else anchorUnitOf(block).after(gb);   // shp_ 기준이면 래퍼 뒤(래퍼 안 ✗)
  if (typeof window.bindBlock === 'function') { try { window.bindBlock(gb); } catch (_) {} }
  pushHistory('갭 삽입 전');
  window.buildLayerPanel?.();
  window.triggerAutoSave?.();
  return gb.id;
}
window.insertGapAfterBlock = insertGapAfterBlock;

/* ── 플로팅 패널 드롭다운 ── */
function toggleFpPluginPanel() {
  const panel = document.getElementById('fp-plugin-panel');
  const btn   = document.getElementById('fp-plugin-btn');
  if (!panel) return;
  const isOpen = panel.style.display !== 'none';
  panel.style.display = isOpen ? 'none' : 'block';
  btn?.classList.toggle('active', !isOpen);
  if (!isOpen) _applyAdminEntryGate('plugin-free-image', true);   // t13F-01 — 무료 이미지(API 키) 입구는 관리자만
}
window.toggleFpPluginPanel = toggleFpPluginPanel;

// 외부 클릭 시 plugin panel 닫기는 아래 document.addEventListener('click') 에서 처리

function toggleFpDropdown(id) {
  const targetId = id || 'fp-text-dropdown';
  const target = document.getElementById(targetId);
  if (!target) return;
  const wasOpen = target.classList.contains('open');
  document.querySelectorAll('.fp-dropdown').forEach(d => d.classList.remove('open'));
  if (!wasOpen) target.classList.add('open');
  if (!wasOpen && targetId === 'fp-component-dropdown') _applyAdminEntryGate('fp-add-coupon', true);
}
/* 관리자만 보이는 입구 — t13C-05 쿠폰 «넣기» · t13F-01 무료 이미지 플러그인. 판정은 feature-flags.js animGifVisible 한 자리(서버 role ∨ 앱 관리자 · 모르면 «아님»).
   공개 범위일 뿐 접근통제 아님 — 저장본의 쿠폰은 누구나 열고 고친다(입구만 가린다) · 무료 이미지는 openFreeImageModal 첫 줄도 같은 판정으로 막는다. */
/* 13579 풂(현빈 · 지디 261219) — 툴바 «그리드(새)» = 누구나(입구 술어 frameGridEntryOk · 관리자 판정 0) · index.html 의 display:none 은 이 문이 엶 */
if (typeof window !== 'undefined') {
  const _ngGate = () => { const on = (window.frameGridEntryOk?.() ?? true); ['fp-newgrid-btn', 'fp-add-newgrid'].forEach((id) => { const it = document.getElementById(id); if (it) it.style.display = on ? '' : 'none'; }); };   // 0.9.16 B 77 — 넣기(Component) 메뉴 «Grid» 줄도 같은 문   // frame-grid.js 가 아직 안 올라왔으면 = 입구 술어 몸(늘 참)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _ngGate); else _ngGate();
}
/* 0916(현빈 · 지디 261222) — 옛 그리드 «새로 넣기» 툴바 단추 = 관리자만(쿠폰 입구와 같은 문) · 있는 옛 그리드 열기·고치기·저장은 누구나 그대로.
   다시 재는 때 = 로드 · 앱 관리자 IPC 도착(feature-flags 캐시가 그 뒤에 참) · admin:state(로그인·로그아웃) */
if (typeof window !== 'undefined') {
  const _oldGridGate = () => _applyAdminEntryGate('fp-grid-btn', true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _oldGridGate); else _oldGridGate();
  window.addEventListener('admin:state', () => _applyAdminEntryGate('fp-grid-btn', false));
  Promise.resolve(window.electronAPI?.isAdmin?.()).then(() => _applyAdminEntryGate('fp-grid-btn', false), () => {});
}
function _applyAdminEntryGate(id, pull) {
  const it = document.getElementById(id);
  if (!it) return;
  const st = window.__admin?.state?.() ?? null;
  it.style.display = window.animGifVisible?.(true, st) ? '' : 'none';
  if (pull && !st && typeof window.__admin?.refresh === 'function') {   // 캐시 ∅ 일 때만 한 번 당겨 다시 잰다
    Promise.resolve(window.__admin.refresh()).then(() => _applyAdminEntryGate(id, false), () => {});
  }
}

/* ★T-102 — 떠 있는 메뉴의 «명부는 한 벌»이다.
   예전엔 «바깥을 눌렀을 때 닫는 목록»만 있고 Esc 는 그 목록을 안 봤다
   — 그래서 삽입 메뉴를 열고 Esc 를 눌러도 메뉴가 안 닫혔다.
   여기 한 자리만 고치면 둘 다 따라온다(명부를 두 벌 두지 않는다).
   self = «그 메뉴 자기 영역» — 거기를 눌렀으면 안 닫는다(바깥클릭 규칙 보존). */
const FP_FLOATING_MENUS = [
  { open: '.fp-dropdown.open', self: '.fp-dropdown',
    close: el => el.classList.remove('open') },
  { open: '#fp-plugin-panel', self: '#fp-plugin-panel, #fp-plugin-btn',
    isOpen: _fpVisible,
    close: el => { el.style.display = 'none'; document.getElementById('fp-plugin-btn')?.classList.remove('active'); } },
  { open: '#branch-dropdown-wrap.open', self: '#branch-dropdown-wrap',
    close: el => el.classList.remove('open') },
  { open: '.col-add-menu', self: '.col-add-btn, .col-add-menu',
    isOpen: _fpVisible,
    close: el => { el.style.display = 'none'; } },
];
/** @param {EventTarget|null} [evTarget] 클릭 대상(주면 그 메뉴 자기 영역은 열어둔다). 반환 = 닫은 개수 */
/* «열려 있나»는 인라인 style 하나로 재지 않는다 — 인라인이 없고 CSS 로만 숨은 요소를
   «열림»으로 읽으면 Esc 가 늘 메뉴 닫기로 소진돼 선택 풀기가 죽는다.
   싼 인라인 검사로 걸러내고, 애매할 때만 계산된 값을 본다. */
function _fpVisible(el) {
  return el.style.display !== 'none' && getComputedStyle(el).display !== 'none';
}
function closeFpMenus(evTarget) {
  let closed = 0;
  for (const m of FP_FLOATING_MENUS) {
    if (evTarget && evTarget.closest?.(m.self)) continue;
    document.querySelectorAll(m.open).forEach(el => {
      if (m.isOpen && !m.isOpen(el)) return;
      m.close(el); closed++;
    });
  }
  return closed;
}
window.closeFpMenus = closeFpMenus;
document.addEventListener('click', e => { closeFpMenus(e.target); });


/* ═══════════════════════════════════
   CANVAS PAN (Space + Drag) — transform offset 방식
═══════════════════════════════════ */
{
  const canvasWrap = document.getElementById('canvas-wrap');
  let panMode = false;
  let panning = false;
  let panStart = null;
  let panOffsetStart = null;

  function isTyping() {
    const el = document.activeElement;
    return el && (el.isContentEditable || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');
  }

  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !e.metaKey && !e.ctrlKey && !isTyping()) {
      e.preventDefault();
      if (!panMode) {
        panMode = true;
        canvasWrap.classList.add('pan-mode');
        /* [P-A2] ★유예를 «스페이스» 시점에도 건다.
           mousedown 에만 걸면, 스페이스와 클릭을 «거의 동시에» 누른 회차에서
           mousedown 이 `panMode === false` 로 early return 해 유예가 «안 걸린다».
           실측: 유효 회차인데 defer 호출 0회 → 디바운스 그대로 1509ms 에 1983ms 정지.
           스페이스는 팬의 «시작 신호»이므로 여기서 걸면 순서와 무관하게 걸린다.
           (재개는 keyup·mouseup·blur·타임아웃 넷이 이미 덮는다) */
        window.deferAutoSave?.();
      }
    }
  });

  document.addEventListener('keyup', e => {
    if (e.code === 'Space') {
      panMode = false;
      panning = false;
      scrollStart = null;
      setPanScrollBaseline(null);   // [FIX-⑵] 스페이스를 «먼저» 떼는 순서에서도 기준점을 남기지 않는다
      canvasWrap.classList.remove('pan-mode', 'panning');
      // [P-A2] ⑵팬 모드 이탈 — 마우스를 창 «밖»에서 떼면 mouseup 이 안 올 수 있다.
      //   고착은 곧 「저장이 영영 안 됨」이라 재개 경로를 여러 곳에 둔다.
      window.resumeAutoSave?.();
    }
  });

  let scrollStart = null;
  let _swallowPanClick = false;       // [P-R2] 팬 직후 click 한 번을 삼킨다
  let _swallowPanClickTimer = null;

  // capture 단계: 하위 요소 stopPropagation 우회
  canvasWrap.addEventListener('mousedown', e => {
    if (!panMode || e.button !== 0) return;
    panning = true;
    panStart = { x: e.clientX, y: e.clientY };
    panOffsetStart = { x: panOffsetX, y: panOffsetY };
    // [P-A2] 미는 동안 자동저장을 «미룬다»(취소 아님 — 놓으면 바로 재예약).
    //   90MB 직렬화가 811ms + IPC 401ms 라 팬 도중에 터지면 그게 「탁」이다.
    window.deferAutoSave?.();
    // [S2] 팬을 «네이티브 스크롤»로 한다 — 시작 시점의 스크롤을 기준점으로 잡는다.
    ensurePanRoom();
    scrollStart = { left: canvasWrap.scrollLeft, top: canvasWrap.scrollTop };
    /* [FIX-⑵] 여지를 깎는 코드(휠 정착 타이머 등)가 이 기준점을 «같이» 옮기게 등록한다.
       객체 «참조»를 그대로 넘긴다 — 보정이 이 블록의 scrollStart 에 곧바로 반영돼야 한다. */
    setPanScrollBaseline(scrollStart);
    canvasWrap.classList.add('panning');
    e.preventDefault();
    e.stopPropagation();
  }, true);

  window.addEventListener('mousemove', e => {
    if (!panning || !scrollStart) return;
    /* [S2] ★팬 중에는 scaler.style.transform 을 «쓰지 않는다».
       스크롤 컨테이너 안에서 transform 으로 콘텐츠를 옮기면 그 프레임의 표시목록이
       통째로 다시 기록된다(실측 Paint 27ms → 165ms). 그래서 이동은 전부 스크롤로 한다.

       ★«절대 델타»로 매 프레임 다시 계산한다(증분 += 금지).
         증분이면 오차가 누적되고, 끝에 닿았다 되돌아올 때 손이 미끄러진 것처럼 느껴진다. */
    const wantDX = e.clientX - panStart.x;
    const wantDY = e.clientY - panStart.y;
    // 팬은 콘텐츠를 손끝이 «따라가게» 한다 → 스크롤은 반대 부호.
    canvasWrap.scrollLeft = scrollStart.left - wantDX;
    canvasWrap.scrollTop = scrollStart.top - wantDY;
    // 끝에 닿아 흡수 못한 만큼이 남으면 «그 축의 여지»를 한 화면 늘리고 다시 시도한다.
    // (여백을 늘리는 방향은 clamp 가 안 걸린다 — 실측)
    /* 흡수 못한 잔여가 있으면 «그 축의 여지»를 한 화면 늘리고 «다시» 목표를 적용한다.
       ★기준점을 «되맞추면» 안 된다 — 그러면 그 프레임의 잔여를 잃어 커서보다 덜 간다
         (실측: 300px 끌면 290px, 이득비 0.967). 여지 확장이 스크롤에 더한 만큼 기준점을
         «같이 옮겨» 불변식 `scrollLeft = scrollStart.left - wantDX` 를 지킨다. */
    if (Math.abs((scrollStart.left - canvasWrap.scrollLeft) - wantDX) > 0.5) {
      scrollStart.left += growPanRoom('x');
      canvasWrap.scrollLeft = scrollStart.left - wantDX;
    }
    if (Math.abs((scrollStart.top - canvasWrap.scrollTop) - wantDY) > 0.5) {
      scrollStart.top += growPanRoom('y');
      canvasWrap.scrollTop = scrollStart.top - wantDY;
    }
    if (window.updateNotchPosition) window.updateNotchPosition();
  });

  window.addEventListener('mouseup', () => {
    if (!panning) return;
    panning = false;
    scrollStart = null;
    setPanScrollBaseline(null);   // [FIX-⑵] 아래 shrinkPanRoom «전»에 푼다(팬은 이미 끝났다)
    /* [P-R2] 팬을 놓으면 뒤이어 `click` 이 «커서 아래 요소»에 정상 발화한다.
       mousedown 은 캡처에서 막지만 click 은 안 막혀서, 팬을 놓을 때마다 블록이 선택됐다.
       현빈 확인: 「의도 아님」. ⇒ 팬으로 끝난 제스처의 click «한 번»만 삼킨다. */
    _swallowPanClick = true;
    clearTimeout(_swallowPanClickTimer);
    _swallowPanClickTimer = setTimeout(() => { _swallowPanClick = false; }, 300);
    // 늘어난 여지를 «안전한 만큼만» 되돌린다(현재 위치가 요구하는 양은 남긴다).
    // ⛔기본값으로 되돌리면 clamp 가 걸려 놓는 순간 캔버스가 튄다.
    shrinkPanRoom();
    if (panMode) canvasWrap.classList.remove('panning');
    // [P-A2] ⑴정상 종료 — 미뤄 둔 자동저장을 «여기서» 다시 건다.
    //   ⛔즉시 저장이 아니라 «재예약»이다. 놓자마자 811ms 를 태우면 「놓을 때 탁」이 된다.
    //     원래 디바운스(1500ms)를 이 시점부터 다시 세는 셈이라, 사람이 손을 뗀 뒤 여유가 생긴다.
    window.resumeAutoSave?.();
  });

  /* [P-R2] 팬 직후의 click 삼키기 — window 캡처라 앱의 어떤 핸들러보다 먼저 본다.
     ⛔«한 번»만 삼킨다: 타이머로 풀어 두지 않으면 다음 정상 클릭까지 잡아먹는다. */
  window.addEventListener('click', e => {
    if (!_swallowPanClick) return;
    _swallowPanClick = false;
    clearTimeout(_swallowPanClickTimer);
    if (!canvasWrap.contains(e.target)) return;   // 캔버스 밖 클릭은 그대로 둔다
    e.preventDefault();
    e.stopPropagation();
  }, true);
}

/* ═══════════════════════════════════
   캔버스 «꼬리 여백» — 마지막 섹션도 맨 위로 당겨지게
   ★문제(현빈 실측): 레이어에서 마지막 섹션을 고르면 위 여유 40px 이 «안» 맞는다.
     끝까지 스크롤해도(scrollTop == 최대) 590px 이 모자랐다 —
     아래에 캔버스가 없어서 «더 당길 수가 없다». 버그가 아니라 물리적 한계였다.
   ⇒ 스크롤 컨테이너 아래에 «부족한 만큼만» 여백을 준다. 문서 편집기들이 쓰는 방식이다.
   ★고정값(=화면 한 폭)으로 주지 «않는다» — 마지막 섹션이 크면 여백이 필요 없는데도
     빈 공간이 생긴다. 필요한 만큼만 계산한다: 보이는높이 - 40 - 마지막섹션높이.
   ⚠️transform: scale 은 «레이아웃 크기를 안 바꾼다» → ResizeObserver 가 안 운다.
     그래서 배율 변경(applyZoom)에서도 직접 부른다. */
const CANVAS_TAIL_GAP = 40;   // 섹션 위에 남길 여유
/* 꼬리 여백은 «공식»으로 못 맞춘다 — 아래 selectSection 에서 «모자란 만큼»만 늘린다.
 * ★왜 공식이 안 되나: transform: scale 은 레이아웃 높이를 «안 줄인다».
 *   낮은 배율에선 레이아웃 높이(수천px)와 화면상 높이가 크게 어긋나서
 *   「보이는높이 - 40 - 마지막섹션높이」가 실제 필요량과 다르다(13% 에서 실측 어긋남).
 * ⇒ 계산하지 말고 «재라». 목표 스크롤이 최대치를 넘으면 그 차이가 곧 필요량이다. */
/* ═══════════════════════════════════
   FLOATING PANEL — 캔버스 중앙 추종
   ★문제: 좌우 패널을 접었다 펴면 «캔버스 영역»의 중심이 움직이는데,
     상단 노치는 따라가고 하단 플로팅 바는 «창 한가운데»에 고정돼 있었다.
       #canvas-notch-bar  position: absolute  → #canvas-area 안에서 가운데 (따라간다)
       #floating-panel    position: fixed     → 창 전체에서 가운데 (안 따라간다)
     실측(2026-08-28): 좌패널 237px 접으면 캔버스 중심 776 → 657 인데 플로팅은 777 그대로 = 120px 어긋남.

   ★왜 DOM 을 #canvas-area 안으로 «옮기지 않았나»:
     #canvas-area 는 overflow:hidden 이다. 플로팅 바 안의 드롭다운(스티커·플러그인 등)이
     영역 밖으로 펼쳐지면 «잘린다». 위치만 따라가게 하는 편이 부작용이 없다.

   ★ResizeObserver 를 쓴다 — 패널 토글·창 크기변경·애니메이션 «중»에도 매 프레임 따라온다.
     토글 이벤트에 갈고리를 걸면 새 토글 경로가 생길 때마다 빠뜨린다.
   ※좁을 때(바 400px > 캔버스 영역) 양옆이 패널 위로 삐져나오는 건 현빈 확인 후 «그대로 둔다».
     「실제로 문제가 보이면 그때 잡자」 — 지금 clamp 를 넣으면 그 자체로 중앙에서 벗어난다. */
/** 꼬리 여백을 버린다 — 배율변경·페이지전환·섹션삭제 등 «상태가 바뀌면» 남겨두지 않는다. */
function resetCanvasTail() {
  /* ★[FIX-⑴] 예전엔 여기서 `marginBottom='0px'` 로 DOM 을 «직접» 지웠다 — 그 한 줄이 팬 여지를
     같이 지웠다(applyZoom 끝에서 «항상» 불린다). 이제 꼬리 «값»만 0 으로 내리고 DOM 은
     소유자(_applyPanRoom)가 팬 여지와 합쳐 다시 쓴다. */
  setCanvasTail(0);
}
window.resetCanvasTail = resetCanvasTail;

/** 플로팅 바와 «같이» 움직여야 하는 fixed 팝업들. absolute 인 것은 바를 따라가므로 넣지 않는다. */
const FP_FIXED_POPUPS = ['#fp-plugin-panel'];
{
  const fp   = document.getElementById('floating-panel');
  const area = document.getElementById('canvas-area');
  if (fp && area) {
    const syncFloatingPanelCenter = () => {
      const r = area.getBoundingClientRect();
      if (r.width <= 0) return;                       // 숨겨진 순간엔 건드리지 않는다
      const cx = (r.left + r.width / 2) + 'px';
      fp.style.left = cx;                             // transform: translateX(-50%) 는 CSS 그대로
      /* ★[적대검수 중대①] 바만 옮기면 «그 바에서 뜨는 팝업»이 창 중앙에 남는다.
       *   #fp-plugin-panel 은 position: fixed; left: 50% 라 바와 «따로» 논다(실측 120px 어긋남).
       *   스티커 드롭다운(.fp-dropdown-menu)은 position: absolute 라 바를 따라가므로 대상 아님.
       *   ⇒ fixed 로 뜨는 형제를 «같이» 옮긴다. 새로 생기면 여기 추가해야 한다 —
       *     그래서 셀렉터를 «한 곳»에 모아 둔다. */
      for (const sel of FP_FIXED_POPUPS) {
        const el = document.querySelector(sel);
        if (el) el.style.left = cx;
      }
    };
    syncFloatingPanelCenter();
    /* ⚠️관찰자 «참조»를 붙잡아 둔다 — 변수 없이 new 하면 수거되어 콜백이 조용히 안 울린다.
       (실측: 참조 없이 두면 패널 토글에 반응 0. 함수 자체는 정상이라 진단이 어렵다.) */
    const _fpRO = new ResizeObserver(syncFloatingPanelCenter);
    _fpRO.observe(area);
    window._fpResizeObserver = _fpRO;
    window.addEventListener('resize', syncFloatingPanelCenter);
    window.syncFloatingPanelCenter = syncFloatingPanelCenter;   // 테스트/프로브용
  }
}

/* #328 ⓑ(지디 판) — 고른 블럭 손잡이가 하단 플로팅 바(#floating-panel) 밑에 깔리면 캔버스를 그만큼 올려 손잡이를 꺼낸다.
   손잡이 그리기·자리 계산(overlay-handles.js)은 손 0 — 그 rect 만 읽는다. 자리는 다음 rAF 에 손잡이 루프가 따라 옮긴다.
   shortcut: 캔버스가 더 못 내려가면(맨 끝) 그대로 깔림 — 그때 꼬리 여백(setCanvasTail)을 더할 것. */
function revealHandlesAboveFloatingPanel(sel) {
  const fp = document.getElementById('floating-panel'), w = document.getElementById('canvas-wrap');
  if (!fp || !w || !fp.getClientRects().length) return;
  const pr = fp.getBoundingClientRect();
  let need = 0;
  document.querySelectorAll(sel).forEach((h) => {
    const r = h.getBoundingClientRect();
    if (r.width && r.right > pr.left && r.left < pr.right && r.bottom > pr.top && r.top < pr.bottom) need = Math.max(need, r.bottom - pr.top + r.height);   // 손잡이 한 칸만큼 띄움
  });
  if (need) w.scrollTop += need;
}
window.revealHandlesAboveFloatingPanel = revealHandlesAboveFloatingPanel;

/* ═══════════════════════════════════
   CENTER NOTCH BAR
═══════════════════════════════════ */
{
  const canvasWrap = document.getElementById('canvas-wrap');
  const notchBar   = document.getElementById('canvas-notch-bar');
  const notch      = document.getElementById('canvas-notch');

  let _notchHideTimer = null;

  /* ★[N-1] 노치는 «가로 전용»이다.
     팬이 네이티브 스크롤로 옮겨간 뒤 «세로 팬»과 «세로 스크롤»은 구분이 불가능해졌다.
     세로까지 보면 휠로 문서를 내려보기만 해도 노치바가 상시로 뜬다 — 명백히 나쁘다.
     그리고 세로 위치는 «스크롤바»가 이미 알려 준다.
     ⇒ 가로 스크롤바를 숨기기로 한 결정(현빈) 때문에 «가로 이탈을 알리는 UI 가 노치 하나»가 됐고,
       노치를 가로 전용으로 두는 것이 그 결정과 정합적이다.
     ⛔panOffsetX 가 아니라 getPanPosition().x 를 본다 — 팬이 스크롤로 가서 panOffset 은
       대개 0 이다. panOffset 만 보면 «항상 가운데»라고 거짓말한다(진실의 절반). */
  const _notchOffX = () => getPanPosition().x;

  function updateNotchPosition() {
    const dx = _notchOffX();
    const isCentered = Math.abs(dx) < 5;
    notch.classList.toggle('centered', isCentered);
    // 노치 위치: pill 가로 중앙 기준으로 offset 반영
    const pill = 80;
    const clampedX = Math.max(4, Math.min(pill - 4, pill / 2 - dx / 10));
    notch.style.left = clampedX + 'px';

    if (!isCentered) {
      notchBar.classList.add('visible');
      clearTimeout(_notchHideTimer);
      _notchHideTimer = setTimeout(() => {
        if (Math.abs(_notchOffX()) < 5) notchBar.classList.remove('visible');
      }, 2500);
    }
  }
  window.updateNotchPosition = updateNotchPosition;

  notchBar.addEventListener('click', () => {
    // 팬 오프셋 리셋 (애니메이션)
    scaler.style.transition = 'transform 0.3s ease';
    resetPanOffset();
    setTimeout(() => { scaler.style.transition = ''; }, 320);
    /* ★[FIX-⑶] 숨기는 것은 «실제로 돌아왔을 때만». 예전엔 무조건 숨겨서, 복원에 실패해도
       노치만 사라지고 변위는 남았다(다음 팬에 다시 등장 = 조용한 무력화). 결과로 판정한다. */
    if (Math.abs(_notchOffX()) < 5) notchBar.classList.remove('visible');
    else updateNotchPosition();
  });

  setTimeout(updateNotchPosition, 100);
  /* ★[M35] 창 리사이즈는 clientWidth 를 바꿔 «쉼 위치»를 옮긴다 — 팬을 안 했는데 dx 가 변한다.
     여태 이 경로엔 노치 갱신이 «아예» 없었다(실측 MISS_SHOW 3/3 배율). */
  window.addEventListener('resize', scheduleNotchUpdate);
}

/* ── Col 클릭: capture-phase ── */
canvasEl.addEventListener('click', e => {
  const col = e.target.closest('.col');
  if (!col) return;
  // 블록 클릭은 블록 핸들러에게 위임
  if (e.target.closest(BLOCK_DELEGATE_SEL)) return;   // SSOT — globals.js
  // col-add 버튼/메뉴는 통과 (메뉴 열기 동작 유지)
  if (e.target.closest('.col-add-btn, .col-add-menu')) return;

  const row = col.closest('.row');
  if (!row) return;

  if (e.metaKey || e.ctrlKey || e.shiftKey) {
    e.stopPropagation();
    selectColWithModifier(col, e);
    return;
  }

  e.stopPropagation();
  const isRowActive = row.classList.contains('row-active');

  if (!isRowActive) {
    // 1번 클릭: Row 활성화
    const sec = row.closest('.section-block');
    if (sec) selectSection(sec);
    document.querySelectorAll('.row.row-active').forEach(r => r.classList.remove('row-active'));
    row.classList.add('row-active');
    if (window.syncLayerRow) window.syncLayerRow(row);
    if (window.showRowProperties) window.showRowProperties(row);
  }
  // 일반 클릭 후 lastCol 설정 (clearMultiSel 이후이므로 selectSection 호출 다음에 설정)
  multiSel.lastCol = col;
}, true);
// window 할당을 initApp() 보다 먼저 — save-load.js의 initApp 내부에서 참조하기 때문
// pushHistory/undo/redo/clearHistory: history.js에서 window 노출 처리
window.deselectAll = deselectAll;
window.getBlockBreadcrumb = getBlockBreadcrumb;
window.selectSection = selectSection;
window.zoomStep = zoomStep;
window.zoomByRatio = zoomByRatio;   // [M67] 계측 하네스·검사가 «비율 스텝»을 직접 부를 수 있게
window.zoomFit = zoomFit;
window.applyZoom = applyZoom;
window.getPanOffset = () => ({ x: panOffsetX, y: panOffsetY });
window.setPanOffset = (x, y) => { panOffsetX = x; panOffsetY = y; _applyScalerTransform(); scheduleNotchUpdate(); };
window.toggleAllSections = toggleAllSections;
{ const early = window.switchToTab?.pending;   // 240 — index.html 의 부트 전 자리표시가 기억한 누름
  window.switchToTab = switchToTab;
  // 모듈이 다 돈 뒤(inspector.js 가 뒤에 실릴 수 있다 — prop-section 이 editor.js 를 먼저 끌어온다)
  if (early) document.addEventListener('DOMContentLoaded', () => switchToTab(early), { once: true }); }
window.initFileTabToggle = initFileTabToggle;
window.rgbToHex = rgbToHex;
window.bindSectionDelete  = bindSectionDelete;
window.bindSectionHitzone = bindSectionHitzone;
window.bindSectionOrder = bindSectionOrder;
window.getSelectedSection = getSelectedSection;
window.toggleFpDropdown = toggleFpDropdown;
window.copySelected = copySelected;
window.pasteClipboard = pasteClipboard;

window.multiSel = multiSel;
window.clearMultiSel = clearMultiSel;
window.selectSectionWithModifier = selectSectionWithModifier;
window.selectColWithModifier = selectColWithModifier;
window.showMultiSelPanel = showMultiSelPanel;

/* ═══════════════════════════════════
   PANEL RESIZE / COLLAPSE (좌측 패널)
═══════════════════════════════════ */
(function initPanelResize() {
  const MIN_W = 180;
  const MAX_W = 480;
  const LS_KEY = 'panelLeftWidth';
  const LS_COLLAPSED = 'panelLeftCollapsed';

  const panel = document.getElementById('panel-left');
  const handle = document.getElementById('panel-left-resize-handle');
  if (!panel || !handle) return;

  // 폭은 CSS 변수 하나로 관리 — 접기(margin-left 음수)가 같은 값을 참조해야 하므로
  // 인라인 style.width 대신 --panel-left-w 를 쓴다.
  const setWidth = w => document.documentElement.style.setProperty('--panel-left-w', w + 'px');

  const saved = parseInt(localStorage.getItem(LS_KEY));
  setWidth(saved && saved >= MIN_W && saved <= MAX_W ? saved : 240);

  // 접힘 상태 복원 — 첫 페인트에 애니메이션이 돌지 않도록 panel-anim-on은 다음 프레임에 켠다.
  const collapsed = localStorage.getItem(LS_COLLAPSED) === '1';
  document.body.classList.toggle('left-panel-collapsed', collapsed);
  requestAnimationFrame(() => document.body.classList.add('panel-anim-on'));

  // topbar 토글은 접기/펼치기 겸용이라 툴팁이 현재 상태를 따라가야 한다.
  const syncTitle = () => {
    const btn = document.getElementById('tb-toggle-left-panel');
    if (btn) btn.title = (document.body.classList.contains('left-panel-collapsed') ? '좌측 패널 펼치기' : '좌측 패널 접기') + ' (⌘\\)';
  };
  syncTitle();

  function toggleLeftPanel(force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('left-panel-collapsed');
    document.body.classList.toggle('left-panel-collapsed', next);
    localStorage.setItem(LS_COLLAPSED, next ? '1' : '0');
    syncTitle();
    return next;
  }
  window.toggleLeftPanel = toggleLeftPanel;
  window.isLeftPanelCollapsed = () => document.body.classList.contains('left-panel-collapsed');

  handle.addEventListener('mousedown', e => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = panel.offsetWidth;
    document.body.classList.add('resizing-panel');

    const onMove = e => {
      const w = Math.min(MAX_W, Math.max(MIN_W, startW + (e.clientX - startX)));
      setWidth(w);
    };
    const onUp = e => {
      document.body.classList.remove('resizing-panel');
      localStorage.setItem(LS_KEY, panel.offsetWidth);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
})();

/* ═══════════════════════════════════
   PANEL COLLAPSE (우측 패널)
   좌측과 동일 — margin-right 음수 슬라이드. 우측은 폭 조절 UI가 없어 리사이즈 없음.
═══════════════════════════════════ */
(function initRightPanelCollapse() {
  const LS_COLLAPSED = 'panelRightCollapsed';
  if (!document.getElementById('panel-right')) return;

  // 접힘 상태 복원 — 첫 페인트에 애니메이션이 돌지 않도록 panel-anim-on은 다음 프레임에 켠다.
  document.body.classList.toggle('right-panel-collapsed', localStorage.getItem(LS_COLLAPSED) === '1');
  requestAnimationFrame(() => document.body.classList.add('panel-anim-on'));

  const syncTitle = () => {
    const btn = document.getElementById('tb-toggle-right-panel');
    if (btn) btn.title = (document.body.classList.contains('right-panel-collapsed') ? '속성 패널 펼치기' : '속성 패널 접기') + ' (⌘⌥\\)';
  };
  syncTitle();

  function toggleRightPanel(force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('right-panel-collapsed');
    document.body.classList.toggle('right-panel-collapsed', next);
    localStorage.setItem(LS_COLLAPSED, next ? '1' : '0');
    syncTitle();
    return next;
  }
  window.toggleRightPanel = toggleRightPanel;
  window.isRightPanelCollapsed = () => document.body.classList.contains('right-panel-collapsed');
})();


// 모든 모듈 로드 후 앱 초기화 — save-load.js가 editor.js보다 늦게 평가될 수 있어
// window.initApp 등록을 폴링으로 대기 (setTimeout 0만으로는 race가 남음)
(function waitInitApp() {
  if (window.initApp) {
    window.initApp();
    // 캔버스 바탕색 컨트롤(왼쪽 Design System 패널)은 «상주»하므로 부팅 때 한 번만 배선한다.
    // ★initApp «뒤»여야 한다 — state.pageSettings 가 채워진 뒤에 현재 색을 읽어야 하니까.
    try { window.wireCanvasBgControl?.(); } catch (_) {}
  }
  else setTimeout(waitInitApp, 10);
})();

/* ═══════════════════════════════════
   EXPORTS
═══════════════════════════════════ */
export {
  pushHistory,
  undo,
  redo,
  deselectAll,
  getBlockBreadcrumb,
  selectSection,
  zoomStep,
  zoomByRatio,
  zoomFit,
  applyZoom,
  toggleAllSections,
  switchToTab,
  initFileTabToggle,
  rgbToHex,
  PRESETS,
  _presetsReady,
  bindSectionDelete,
  bindSectionOrder,
  getSelectedSection,
  toggleFpDropdown,
  copySelected,
  pasteClipboard,
  selectSectionWithModifier,
  selectColWithModifier,
  clearMultiSel,
};
// 위 export의 pushHistory/undo/redo는 history.js에서 import된 것을 re-export함

// (window 할당은 initApp() 호출 전 블록에서 처리됨)
