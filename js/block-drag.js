/* ═══════════════════════════════════
   BLOCK DRAG + FRAME DROP ZONE
   bindBlock (block selection, editing, drag events) +
   bindFrameDropZone + frame helpers
   Extracted from drag-drop.js (lines ~1258–2915)
═══════════════════════════════════ */

import { state, BLOCK_DELEGATE_SEL } from './globals.js';
import { isShapeFrame as _isShapeFrameEl, toFlowUnit, isEmptyShell, isBlockEl } from './shape-frame.js';
import { posElOf as _floatPosElOf, bindFloatMoveDrag as _bindFloatMoveDrag, _applyOverlayPos } from './overlay-float.js';
import {
  clearDropIndicators,
  makeLabelItem,
  applyDividerStyle,
  showToast,
  selectAllEditableContents,
  mdlReadText,
  placeCaretAtClickPoint,
  bindGraphEdits,
} from './drag-utils.js';
import { snapPosition, showGuides, hideGuides, cellMagnet, CELL_SNAP_SCREEN_PX, markEqualSpans } from './smart-guides.js';
/* 현빈 13125 칸 자석 — 끄는 동안 문서 dragover(캡처: 칸 드롭존이 막아도 받음)로 붙을 자리·선 · dragend 에 정렬 값 저장 */
const _cellMagnetOver = (ev) => cellMagnet.over(ev);
window.cellMagnetResize = (b, d, w, h, alt, apply) => cellMagnet.resizeSnap(b, d, w, h, alt, apply);   // overlay-handles 손잡이 길이 부름(모듈 순환 피함)
window.hideSmartGuides = hideGuides;
window.smartGuideMarkEqual = markEqualSpans; window.CELL_SNAP_SCREEN_PX = CELL_SNAP_SCREEN_PX;   // 13145 거터 균등(frame-grid.js)
/* ★1020t1d — 화면 Δ → «담은 상자의 로컬» Δ. ★조상 프레임의 flip·rotate 를 ★측정으로 되돌린다.
   ★frame-geometry.js 는 「다른 모듈을 import 하지 않는 순수 계산 + 얇은 DOM 어댑터」라 그래프가 안 무거워진다(그 파일 머리말). */
import { measureLocalBasis, localDeltaFromBasis, localStartFromStyle, anchoredLeftTop, blockRotationDeg } from './frame-geometry.js';
import { isBlurIntoPanel, parkEditing } from './props/_text-selection.js';
/* ★«부분 서식 HTML» 한 벌 = js/util/sanitize-rich-text.js — ★이 파일의 ★소비자가 ★둘이다:
 *   ★수지②(모달 슬롯) ＋ ★수지⑦(그리드 줄) — ★2026-10-08 에 ★둘이 ★같은 날 ★들어왔다.
 *   ⛔둘 다 ★`window._sanitizeStickerHtml` 전역을 ★부르지 않는다 — ★그 모듈 머리말이 ★금지한다
 *     (★이름이 ★거짓말을 하지 않게 ★직접 import 한다).
 *   ⚠️★모달은 ★`opts` 를 ★안 준다(★기본 허용목록) · ★그리드는 ★`GRID_RICH_TEXT_OPTS` 를 ★준다.
 *     ★그 가름이 ★★«남의 소비자 공격면을 안 넓힌다»의 자리다 — ⛔모달 호출에 ★그리드 목록을 ★넘기지 마라. */
import { sanitizeRichTextHtml, richTextHasFormatting } from './util/sanitize-rich-text.js';
/* ★수지② — ★슬롯 키 표는 ★modal-block.js 에서 ★파생한다.
   ⛔여기에 `{title:'titleText',…}` 를 ★되적지 마라 — 그게 ★둘째 명부였다(2026-10-08 합쳤다). */
import { MODAL_SLOT_KEYS, MODAL_RICH_TEXT_OPTS } from './blocks/modal-block.js';
import { QUOTE_RICH_TEXT_OPTS } from './blocks/quote-block.js';
/* ★수지⑦ — ★그리드 허용목록은 ★그리드가 들고 있다(★렌더와 ★커밋이 ★같은 한 벌을 써야 한다).
   ⛔여기 ★사본을 적지 마라 — ★갈리면 「★커밋은 됐는데 ★렌더에서 사라진다」가 된다. */
import { GRID_RICH_TEXT_OPTS } from './blocks/grid-block.js';
import { frameAlignOffset, frameVisibleSize, growFrameToFitChildren, clampChildIntoFrame, framePadding, innerFullWidth, frameClampsDrag, fitContentWidthPx, growGroupToFitChildren } from './frame-geometry.js';
import {
  dragState,
  _suppressDragSave,
  _resumeDragSave,
  getDragAfterElement,
} from './section-drag.js';
import {
  showFrameHandles,
  hideFrameHandles,
  showMockupHandles,
  hideMockupHandles,
  showIconHandles,
  hideIconHandles,
  showAssetRadiusHandles,
  hideAssetRadiusHandles,
  showAssetResizeHandles,
  hideAssetResizeHandles,
  showIconCircleResizeHandle,
  hideIconCircleResizeHandle,
  showCanvasRadiusHandles,
  hideCanvasRadiusHandles,
  showCanvasResizeHandles,
  hideCanvasResizeHandles,
  showVectorResizeHandles,
  hideVectorResizeHandles,
} from './overlay-handles.js';

function _getParentFrame(block) {
  return block.closest('.frame-block');
}
/* ★0918r2 grid(T-058) — «이 블럭 하나만» 선택돼 있었는가(피그마식 드릴다운 판정).
   판정 본체는 prop-grid.js grdIsSoleSelected «한 곳» — editor.js 줄 삭제 게이트도 같은 걸 부른다.
   (조상 프레임·섹션/자손 selected 는 무시, 그 밖에 하나라도 selected 면 다중선택 → false)
   부재 시 false = «블럭 선택» 쪽으로 안전하게 떨어진다(⌫ 가 줄로 새지 않는다). */
function _isSoleSelectedBlock(block) {
  return typeof window.grdIsSoleSelected === 'function' ? !!window.grdIsSoleSelected(block) : false;
}
/* ★0919 QA — «캔버스 클릭으로» 선택된 그리드만 드릴다운 대상이다. 삽입 직후(addGridBlock 이 selectBlock 으로
   골라 둠)의 «첫» 클릭은 사용자에겐 첫 클릭이라 블럭 선택이어야 한다 — 안 그러면 넣자마자 누르고 ⌫ 하면
   «마지막 줄은 지울 수 없습니다» 토스트만 떴다(현빈 원 증상의 가장 흔한 흐름). 요소 참조라 undo 로 DOM 이
   바뀌면 자동으로 무효.
   ★0922 T-058 — 걸쇠 자체는 prop-grid.js «한 곳»에 산다(grdMarkCanvasDrill/grdWasCanvasDrilled).
     여기 모듈 전역으로 들고 있던 동안에는 «캔버스 클릭이 아닌» 선택(Esc 상위 이동·레이어 패널)이
     걸쇠를 풀 길이 없어, 그 뒤 첫 캔버스 클릭이 곧장 줄로 내려가 ⌫ 가 줄 보호에 걸렸다(실측 재현).
     ⛔사본을 여기 다시 두지 마라 — 푸는 자리와 거는 자리가 갈리면 같은 결함이 그대로 돌아온다.
     «단독 선택인가»는 여전히 여기서 곱한다(_isSoleSelectedBlock) — 헬퍼가 없으면 false = 블럭 선택. */
function _gridWasCanvasSelected(block) {
  return !!window.grdWasCanvasDrilled?.(block) && _isSoleSelectedBlock(block);
}
function _isInsideUnselectedFrame(block) {
  const ss = _getParentFrame(block);
  if (!ss) return false;
  // text-frame은 선택 투명 — 클릭 시 바로 text-block 선택
  if (ss.dataset.textFrame === 'true') return false;
  // 12248 ⓐ 판정 ①(지디 261204) — 프레임 그리드 칸도 투명: 칸 직속 이미지·아이콘 첫 클릭 = 그 블럭(글의 text-frame 예외와 같은 꼴)
  if (ss.dataset.gridCell === 'true') return false;
  if (/^(grid|media|label(-top|-box)?)$/.test(ss.dataset.cardRole || '') && ss.closest('.cardlist-block')) return false;   // 0.9.16 카드 목록 C9 · r9 — 카드 안 묶음 층(안쪽 그리드·a1·a2)도 투명(호스트 → 카드 → 제목/설명)
  return !(ss.classList.contains('selected') && window._activeFrame === ss);
}

/* ★113 ITB-PHOTO-UPLOAD-DOOR-01 — 아이콘 텍스트 블럭 «사진 올리기» 한 문(회귀 복구 · 현빈 GO ㉡).
   본문은 옛 `.itb-icon` 클릭 업로드 블록을 «그대로» 뗀 것이다(3c676f79 가 `if (pop) return;` 으로 막아 폴백으로만 살았다).
   ⛔새 문을 만들지 마라 — 부르는 곳 둘: ⑴ 아이콘 팝오버의 「사진 올리기」(openIfgIconPopover 넷째 인자) ⑵ 팝오버를 못 띄운 폴백.
   ★이력 = «양쪽 끝»(시작·끝 표본 · js/CLAUDE.md 히스토리 규약). 113 B-3 실측: 삽입 직후처럼 꼭대기 == 라이브면
     시작 표본은 무변화 중복 차단에 버려져 «올리기 뒤 상태»가 스택에 0칸이었다(⌘Z 는 undo 첫머리 구제로만 섰다)
     ⇒ 끝 표본을 더해 올리기 한 번 = 이력 +1. · ⚠️파일창은 사용자 클릭 «안에서» 동기로 열어야 뜬다(input.click).
   ★113 B-1 — 그림만 받는다: accept="image/*" 는 «권고»일 뿐(창에서 「모든 파일」로 바꿀 수 있다) ⇒ 읽은 뒤 data:image/ 가 아니면
     ★버린다(토스트 · 이력 0 · imgSrc 무변). 전엔 text/plain 이 dataset.imgSrc 에 박혀 깨진 그림이 남았다.
   ⬜ ITB-PHOTO-SIZE-UNCAPPED-01(지디/현빈) — 크기 상한은 «안» 건다. MCP 길(updateIconTextBlock 200000자)과 같은 상한이면
     보통 사진이 막힌다. 그래서 6MB 도 그대로 들어간다 — 상한을 얼마로 둘지는 정해지지 않았다.
   ★B-2 — 박는 꼴(img draggable=false · .has-image · 테두리 끔 · dataset.imgSrc)은 block-factory.js `itbApplyImgSrc` 한 곳(아이콘 길과 같은 함수). */
function _itbPickPhoto(block) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      const src = typeof ev.target.result === 'string' ? ev.target.result : '';
      const iconEl = block.querySelector('.itb-icon');
      if (!/^data:image\//i.test(src)) { window.showToast?.('그림 파일만 올릴 수 있습니다'); return; }
      if (!iconEl || !window.itbApplyImgSrc) { window.showToast?.('사진을 넣지 못했습니다 — 잠시 뒤 다시 시도해 주세요'); return; }
      const out = await window.grdAssetSrcFor(block, src); if (!out) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
      window.pushHistory?.();                       // 시작 표본(옛 길 그대로)
      window.itbApplyImgSrc(block, iconEl, out);
      window.pushHistory?.();                       // ★끝 표본(B-3) — 양쪽 끝(js/CLAUDE.md 히스토리 규약)
      window.triggerAutoSave?.();
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

/* ★282 RPQA-NEW-ICONTEXT-ICON-PICK-01(지디 261205) — 아이콘 텍스트 «아이콘 바꾸기» 한 문. 부르는 곳 둘: ⑴ 캔버스 .itb-icon 더블클릭 ⑵ 패널 Content «아이콘 바꾸기» 단추(앵커만 다름).
   몸 = 옛 더블클릭 몸 그대로(팝오버 · ifgSvgToIconSrc · 이력 push-before · updateIconTextBlock · 사진 올리기 · 폴백) — ⛔새 문 만들지 마라. */
function itbOpenIconPick(block, anchorEl) {
  const iconEl = block.querySelector('.itb-icon');
  const pop = window.openIfgIconPopover && iconEl
    ? window.openIfgIconPopover(anchorEl || iconEl, (picked) => {
        const src = window.ifgSvgToIconSrc?.(picked && picked.svg, '');
        if (!src) { window.showToast?.('아이콘을 못 받았습니다 — 잠시 뒤 다시 시도해 주세요'); return; }
        window.pushHistory?.();
        window.updateIconTextBlock?.(block.id, { imgSrc: src });   /* 팝오버는 고른 순간 제가 닫는다(grid-ifg-icon-pick.js) */
      }, undefined, { onUpload: () => _itbPickPhoto(block) })
    : null;
  /* ★282 미카사 98 I1(지디 261206) — 패널 단추가 앵커면 고르개(fixed · z 9998)가 오른쪽 패널(z 9999) 자리로 밀려 밑에 깔린다 → 패널 «왼쪽 옆»에 띄운다
     (z 손 0 · 공용 고르개 grid-ifg-icon-pick.js 손 0 · 캔버스·그리드 길 = 옛 자리 그대로). 세로 = 단추 줄 · 화면 안으로. */
  const pr = pop && anchorEl?.closest?.('#panel-right')?.getBoundingClientRect();
  if (pr) {
    const a = anchorEl.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, vh = window.innerHeight || 800;
    pop.style.left = Math.round(Math.max(8, pr.left - w - 8)) + 'px';
    pop.style.top = Math.round(Math.min(Math.max(8, a.top), Math.max(8, vh - h - 8))) + 'px';
  }
  if (pop) return;
  _itbPickPhoto(block);   // 폴백 — 팝오버 모듈 미적재 때 옛 길 그대로
}
window.itbOpenIconPick = itbOpenIconPick;

/* D3 — 폭 100% 글자 프레임을 «내용 폭 px» 로 바꾸고 left 를 정렬만큼 옮긴다(보이는 글자 자리 불변). 옮긴 px 를 돌려준다.
   측정은 _clampTextFrameWidth(block-factory.js) 와 같은 길(fit-content 로 잠깐 풀어 offsetWidth) · 저장 꼴도 같다(dataset.width = 'NNN').
   못 재거나(≤1px) 줄일 게 없으면(내용이 이미 꽉 참) 아무것도 안 바꾸고 0. */
function _fitFullWidthTextFrame(tf) {
  const oldW = tf.offsetWidth;
  /* ★2026-10-10 — ★재는 자를 ★`fitContentWidthPx`(frame-geometry.js) ★하나로 모았다.
     ★예전엔 ★여기서 ★«offsetWidth 를 정수로 반올림한 값» 로 ★직접 쟀고, ★그 ★내림이 ★★현빈의 「1줄 → 2줄」이었다. */
  const fitW = fitContentWidthPx(tf);
  if (!(fitW > 1) || fitW >= oldW) return 0;
  const contentEl = tf.querySelector('[class^="tb-"]');
  const tb = tf.querySelector('.text-block');
  const align = (contentEl && (contentEl.style.textAlign || getComputedStyle(contentEl).textAlign))
    || (tb && tb.style.textAlign) || 'left';
  const shift = align === 'center' ? Math.round((oldW - fitW) / 2)
              : (align === 'right' || align === 'end') ? (oldW - fitW) : 0;
  const L = (parseInt(tf.style.left || '0') || 0) + shift;
  tf.style.width = fitW + 'px';
  tf.dataset.width = String(fitW);
  tf.style.left = L + 'px';
  tf.dataset.offsetX = String(L);
  return shift;
}

// 프레임(frame-block) 내 자식 블록 드래그 후 프레임 높이를 자동 확장
function _resizeFrameToFitChildren(_block) {
  // freeLayout 프레임은 자식 절대좌표 이동에 따라 부모 height를 자동 확장하지 않음.
  // 부모 사이즈는 사용자가 핸들로 명시적으로 조절해야 함.
  // stack 모드는 자연 flow로 자동 확장되므로 이 함수와 무관.
  // (호출부 호환을 위해 함수 본체만 no-op으로 유지)
}

/* ★놓은 «뒤» 따라오는 click 한 자리 (T2-01-DROP-KEEP-MULTISELECT-01 · 현빈 2026-11-10 «피그마처럼 놓은 뒤에도 끌던 것 전부 선택 유지»).
 *   여럿을 끌었으면(peers 있음) — 그 click 을 먹고 끌던 것 «전부»를 고른 채 둔다(click 이 하나로 좁히던 것).
 *   하나만 끌었으면 — 옛 동작 그대로: 놓은 점이 grab 밖일 때만 grab 으로 click 을 돌리고 원래 click 은 먹는다(S3 D-A).
 *   ⚠️0ms 삼키기 호출은 이 파일에 «한 줄»(tests/unit/click-swallow-roster S4) — 갈래를 늘려도 이 함수로 모은다.
 *   reselect = 누를 때 하나로 좁혀 둔 길(프레임 끌기)이 끌던 피어를 다시 고르는 손 — 블럭 끌기는 누를 때 안 좁혀 null.
 *   ⛔부르는 쪽은 «잡은 것이 누르기 전에 골라져 있었을 때만» peers 를 넘긴다 — 안 고른 것을 잡아 끌면(피어가 같이 끌리는 옛 동작은 그대로) 놓은 뒤는 옛처럼 잡은 하나로 좁힌다.
 *   ⚠️reselect 의 toggleBlockSelect 가 _activeFrame·레이어 줄을 피어 쪽으로 옮긴다 — 잡은 것으로 되돌린다(누를 때 그렇게 세웠다). */
function _afterDropClick(grab, upEv, peers, reselect) {
  const keep = !!(peers && peers.length);
  const outside = !!grab && !grab.contains(upEv.target);
  if (!keep && !outside) return;
  if (!keep) grab.click();
  window.swallowNextClick({ on: document });
  if (keep && reselect) {
    /* ★int-3 위(t2-01 Q5): 끄는 첫 틱에 피어 .selected 를 «표식만» 되살려 둔다 — 그대로 두면 레이어 줄·여럿 패널·부모 프레임 표식이 안 따라온다.
       ⇒ 표식을 걷고 ⇧클릭과 «같은 문»(toggleBlockSelect)으로 다시 고른다(그 문이 넣기 쪽으로 돈다 · 상태가 ⇧클릭 뒤와 같아진다). */
    peers.forEach(p => { p.el.classList.remove('selected'); reselect(p.el); });
    window._activeFrame = grab;
    grab._layerItem?.classList.add('active');
  }
}

// 프레임 내부 블록 선택 시 프레임 selected 복원 헬퍼
// deselectAll()이 frame-block.selected를 제거해 CSS pointer-events가 다시 차단되는 문제 방지
function _restoreParentFrameSelected(block) {
  const pf = _getParentFrame(block);
  if (!pf) return;
  // text-frame은 선택 투명 wrapper — _activeFrame으로 설정하지 않고 실제 layout 프레임을 찾음
  let realFrame = pf.dataset.textFrame === 'true'
    ? pf.closest('.frame-block:not([data-text-frame])') // 상위 real frame (없으면 null)
    : pf;
  while (realFrame && /^(grid|media|label(-top|-box)?)$/.test(realFrame.dataset.cardRole || '') && realFrame.closest('.cardlist-block')) realFrame = realFrame.parentElement;   // 0.9.16 카드 목록 C9 · r9 — 묶음 층 건너뜀 = 그 카드(r3 꼴)
  if (realFrame) {
    realFrame.classList.add('selected');
    window._activeFrame = realFrame;
    const parentSec = realFrame.closest('.section-block');
    if (parentSec) parentSec.classList.add('selected');
  }
  // realFrame이 null이면 (section 직속 text-frame): _activeFrame 설정 안 함 → 섹션에 추가됨
}

/* ══════════════════════════════════════════════════════════════════════════
   그리드 블록 — 캔버스 인라인 텍스트 편집 (P1.5, 현빈 2026-09-04 지시)
   「이건 왜 필요하니 우측패널에 굳이? 캔버스에서 바로 수정하면 되지 않겠어?」
   → 우측 패널의 「Column N」 입력 절은 삭제됐다(js/props/prop-grid.js). 글자는 여기서 고친다.
   ────────────────────────────────────────────────────────────────────────
   ★판정은 «이 함수 하나»다 — 「이 DOM 은 고칠 수 있는 줄인가 / 좌표는 / 글자를 담는 요소는」.
     더블클릭 진입·커밋이 전부 이걸 부른다. 같은 판정을 렌더/hover/클릭에 베껴 갈라진 전례가
     이 레포에 있다(EVAL-grid-final 「살아있는 칸」) — 술어 하나만 둔다.
   ★좌표는 «추측하지 않는다» — renderGridBlock 이 줄마다 data-r/data-c/data-line 을 심는다
     (js/blocks/grid-block.js). DOM 순서로 역산하면 gap/image 줄이 섞였을 때 어긋난다.
══════════════════════════════════════════════════════════════════════════ */
function _gridEditable(node) {
  const line = node && node.closest ? node.closest('[data-line]') : null;
  if (!line) return null;
  const block = line.closest('.grid-block');
  if (!block) return null;
  const r = Number(line.dataset.r), c = Number(line.dataset.c), li = Number(line.dataset.line);
  if (!Number.isInteger(r) || !Number.isInteger(c) || !Number.isInteger(li)) return null;
  /* 글자를 «담는» 요소: 보통 라인 <div>(.grd-line) 자신.
     뱃지(line.bg 지정)만 안쪽 <span class="grd-badge">가 담는다 — 바깥 div 는 정렬 래퍼다.
     gap/image/중첩 그리드/graph 라인은 글자가 없다 → null(편집 대상 아님).
     ⛔중첩(depth≥1) 라인엔 애초에 data-line 이 없다 — closest 가 바깥 .grd-nested 를 집고
       여기서 null 로 떨어진다(중첩·innercard 경로는 손대지 않는다). */
  const host = line.classList.contains('grd-line')
    ? line
    : line.querySelector(':scope > .grd-badge');
  if (!host) return null;
  return { block, line, host, r, c, li };
}

/* ★클릭 «선택» 주소 통합(T-A, 2026-09-16) — 줄(글자/이미지/갭 «전부»)과 «진짜 빈 셀»을
 *   하나의 술어로 뽑는다. ⛔_gridEditable 은 그대로 둔다(인라인 편집 판정 전용 — 넓히면
 *   이미지/갭 줄에 contenteditable 이 붙는 부작용이 생긴다).
 *   ★[data-line] 범용 셀렉터라 이미지·갭 줄도 잡는다(_gridEditable 은 글자 담는 줄만 인정).
 *   ★줄이 «있는» 셀의 여백을 클릭하면 undefined 를 돌려준다 — 호출부가 그걸 보고 «기존
 *     선택을 그대로 둔다»(showGridProperties 는 addrArg===undefined 면 grdGetActiveLine 을
 *     쓴다) — 선택이 안 튄다(D5 와 같은 보호). 「진짜 빈 셀」(lines.length===0)만 셀 모드로. */
function _gridAddrAt(node, block) {
  /* ★중첩 안 줄을 «먼저» 본다 (T-200 커밋 ②).
     까닭 — 중첩 안 줄은 `.grd-nested` «안»에 있고 그 `.grd-nested` 는 data-line 을 가진다.
     아래 [data-line] 셀렉터를 먼저 돌리면 closest 가 언제나 «바깥 중첩 셸»을 집어,
     중첩 안 줄은 영영 못 고른다(2026-09-25 이전의 동작이 정확히 그것이었다).
     ★돌려주는 주소에 `np` 가 실린다 = 「이건 중첩 안 줄이다」는 표식이고, 소비자 전수가
       그걸 보고 «아무것도 안 한다»로 빠진다 — editor.js ⌫ · overlay-handles 이미지 핸들 둘 ·
       prop-grid 의 리졸버 둘. ⛔li 는 «품은 duo 줄»이라 np 를 무시하면 엉뚱한 줄을 건드린다. */
  const nestEl = node && node.closest ? node.closest('[data-r][data-c][data-nroot][data-npath]') : null;
  if (nestEl && block.contains(nestEl)) {
    const r = Number(nestEl.dataset.r), c = Number(nestEl.dataset.c), li = Number(nestEl.dataset.nroot);
    const np = nestEl.dataset.npath;
    if (!Number.isInteger(r) || !Number.isInteger(c) || !Number.isInteger(li) || !np) return undefined;
    return { r, c, li, np };
  }
  const lineEl = node && node.closest ? node.closest('[data-r][data-c][data-line]') : null;
  if (lineEl && block.contains(lineEl)) {
    const r = Number(lineEl.dataset.r), c = Number(lineEl.dataset.c), li = Number(lineEl.dataset.line);
    if (!Number.isInteger(r) || !Number.isInteger(c) || !Number.isInteger(li)) return undefined;
    return { r, c, li };
  }
  const cellEl = node && node.closest ? node.closest('.grd-cell[data-r][data-c]') : null;
  if (cellEl && block.contains(cellEl)) {
    const r = Number(cellEl.dataset.r), c = Number(cellEl.dataset.c);
    if (!Number.isInteger(r) || !Number.isInteger(c)) return undefined;
    let lines;
    try { lines = window.getGridModel?.(block)?.cells?.[r]?.[c]?.lines; } catch (_) { lines = null; }
    if (Array.isArray(lines) && lines.length === 0) return { r, c, li: null };
    return undefined;   // 줄이 있는 셀의 여백 — 기존 선택 유지
  }
  return undefined;
}

/* 화면 글자 → 데이터 문자열. 렌더러가 white-space:pre-wrap 이라 줄바꿈이 그대로 살아난다
   → textContent(줄바꿈 소실) 가 아니라 innerText 를 쓴다. */
function _gridReadText(host) {
  return String(host.innerText == null ? '' : host.innerText).replace(/\r\n?/g, '\n');
}

/* 화면 글자 → ★«부분 서식 HTML»(수지⑦ 2026-10-08). ★평문을 읽는 위 함수와 ★나란히 산다 —
   ⛔평문 경로를 ★대체하지 않는다(그걸 지우면 ★옛 저장본이 ★갈린다).
   ★여기서 ★바로 sanitize 한다 — ★커밋 경로가 ★«걸러진 것»만 들고 다니게 해서
     「어디선가 한 번은 걸렀겠지」를 ★없앤다. ★렌더도 ★다시 거른다(저장본 변조 대비).
   ★판정(서식이 ★실제로 있나)은 ★부르는 쪽이 ★`richTextHasFormatting` 으로 한다. */
function _gridReadHtml(host) {
  const raw = host.innerHTML == null ? '' : String(host.innerHTML);
  return raw ? sanitizeRichTextHtml(raw, GRID_RICH_TEXT_OPTS) : '';
}

/* 편집 세션 종료 = «단일 커밋 choke point» (image-handling.js 편집 세션과 같은 형태).
   blur / Escape / 다른 곳 클릭이 전부 여기 하나로 모인다.
   ★pushHistory 는 여기서 «따로 부르지 않는다» — updateGridBlock 이 dataset 을 바꾸기 «직전»에
     스스로 1회 부른다. 더블클릭 때 또 부르면 스냅샷이 2개 쌓여 ⌘Z 를 두 번 눌러야 한다.
     (타이핑마다 쌓이지 않는다 = 세션당 정확히 1개.)
   ★빈 문자열 정책 = «빈 줄 유지»(플레이스홀더 복귀 아님). 옛 우측패널 입력(.duo-line-input)이
     input 을 비우면 text:'' 를 그대로 저장했다 — 그 동작을 그대로 잇는다. 되돌리기는 ⌘Z. */
function _gridEndEdit(block, host, addr, opts = {}) {
  if (host.getAttribute('contenteditable') !== 'true') return;
  host.setAttribute('contenteditable', 'false');
  host.removeAttribute('draggable');
  block.classList.remove('editing');
  const before = host._gridBefore;
  const text = _gridReadText(host);
  /* ★★부분 서식(수지⑦ 2026-10-08) — ★서식만 바뀐 경우도 ★«바뀐 것»이다.
     ★`textHtml` 은 ★서식이 ★실제로 있을 때만 싣는다. ★없으면 ★빈 문자열을 보내고,
       `_gridMergeLine` 이 ★그걸 ★«키 삭제»로 읽어 ★옛 평문 경로로 ★돌아간다(스티커 선례의 delete 와 같은 뜻).
     ⇒ ★굵게를 ★다시 눌러 ★끄면 ★묵은 HTML 이 ★안 남는다. */
  const html = _gridReadHtml(host);
  const beforeHtml = host._gridBeforeHtml;
  const textHtml = richTextHasFormatting(html, GRID_RICH_TEXT_OPTS) ? html : '';
  /* ★견주는 것은 ★«저장할 값»이다 — ⛔날 HTML 로 견주지 마라.
     까닭: 편집 중 브라우저가 ★제멋대로 끼운 마크업(div 래퍼 등)은 ★sanitize 가 ★언랩해도
       ★«문자열»로는 갈릴 수 있다. ★그걸 ★「바뀌었다」로 읽으면 ★글자도 서식도 ★그대로인데
       ★커밋이 나가 ★★히스토리에 ★빈 항목이 쌓인다 — ★옛 규약(「안 바뀌면 아무것도 안 한다」)이 깨진다.
     ⇒ ★양쪽 다 ★같은 식(`richTextHasFormatting`)을 ★통과시킨 ★뒤에 견준다. */
  const beforeTextHtml = richTextHasFormatting(beforeHtml || '', GRID_RICH_TEXT_OPTS) ? beforeHtml : '';
  // 안 바뀌었으면 «아무것도» 하지 않는다 — 재렌더가 없어야 바로 옆 줄을 이어서 더블클릭할 때
  // DOM 이 갈리지 않고, 히스토리에 빈 항목도 안 쌓인다.
  // (before 가 없다 = 편집 진입을 안 거친 상태 → 'undefined' 를 데이터에 쓰지 않고 그냥 나간다)
  // ★평문이 같아도 ★«저장할 서식»이 갈렸으면 ★커밋한다(= 굵게만 눌렀다 / 굵게를 껐다).
  if (before == null || (text === before && textHtml === beforeTextHtml)) return;
  /* ★DOM 을 편집 «전»으로 되돌린 뒤 커밋한다.
     updateGridBlock 안의 pushHistory 는 «직렬화된 캔버스»를 통째로 찍는다 — 타이핑된 글자가
     DOM 에 남은 채 찍히면 그 스냅샷이 「옛 dataset + 새 글자」로 어긋난다.
     되돌린 직후 updateGridBlock 이 renderGridBlock 으로 새 글자를 다시 그리므로 깜빡임은 없다. */
  /* ★편집 «전»에 ★서식이 있었으면 ★그 꼴로 되돌린다 — ★평문으로 되돌리면 그 스냅샷이
     ★「옛 dataset(textHtml 있음) + 평문 DOM」으로 ★어긋난다(되돌리기로 ★자정되긴 하지만
     ★스냅샷 자체가 ★거짓이 되는 것을 ★둘 까닭이 없다). ★없으면 ★옛 경로 그대로. */
  if (beforeTextHtml) host.innerHTML = beforeTextHtml;
  else host.textContent = before;
  /* ★중첩 «안» 줄이면 `np` 를 같이 보낸다 — T-220 ① 이 낸 쓰기 길(patchCell{lineIndex, np}).
     ⛔`np` 를 «항상» 싣지 마라: 바깥 줄 커밋의 뜻이 바뀌고, 모델 입구가 「np 는 lineIndex 와
       같이 와야 한다」를 다른 자리에서 다시 재게 된다. 있을 때만 싣는다. */
  /* ★opts.keepPanel — 패널 조작 «직전»의 flush(아래 _gridBeginEdit 의 parkEditing)에서만 켠다.
     그 순간 패널을 다시 그리면 지금 눌린 칸이 DOM 에서 떨어져 그 조작이 «먹힌다»(TX1 측정: 그리드 크기 칸 첫 클릭). */
  const res = window.updateGridBlock?.(block.id, {
    patchCell: addr.np
      ? { r: addr.r, c: addr.c, lineIndex: addr.li, np: addr.np, text, textHtml }
      : { r: addr.r, c: addr.c, lineIndex: addr.li, text, textHtml },
  }, opts.keepPanel ? { keepPanel: true } : undefined);
  // 실패(좌표가 범위 밖 등)면 화면은 이미 «편집 전»이라 화면·데이터가 갈라진 채 남지 않는다.
  if (res && res.ok === false) window.showToast?.(`줄 수정 실패: ${res.message || res.code}`);
}

/* modal 슬롯 «글자 읽기» — ★1017t1c2 로 js/drag-utils.js mdlReadText 로 옮겼다(사본 0 · import 로 쓴다).
   comparison-block.js 도 같은 함수를 쓴다(아래 import). */

/* modal 슬롯 편집 종료 — dataset 에 커밋하고 재렌더.
   ★placeholder 지뢰 방지: 안내문구 그대로 두고 나가면(더블클릭 후 무입력) «아무것도 쓰지 않는다».
     그러면 dataset 은 빈 채로 남고 render 가 다시 안내문구를 흐리게 그린다.
     여기서 문구를 데이터로 굳히면 그 블록은 영영 「본문이 안내문구인」 블록이 된다. */
function _modalEndEdit(block, host) {
  if (host.getAttribute('contenteditable') !== 'true') return;
  host.setAttribute('contenteditable', 'false');
  host.removeAttribute('draggable');
  block.classList.remove('editing');
  const before = host._mdlBefore;
  const slot = host.dataset.mdlSlot;
  const ph = host.dataset.placeholder || '';
  const text = mdlReadText(host);
  if (before == null || !slot) return;
  const isPh = text.trim() === '' || text.trim() === ph.trim();
  const next = isPh ? '' : text;
  /* ★★수지② 부분 서식 — ★«평문 옆에» Html 을 같이 커밋한다(스티커 «U6b» 와 ★같은 꼴).
     ★서식이 ★없으면 ★빈 문자열 ⇒ commitModalSlot 이 ★키를 ★지운다(★옛 평문 경로 유지 = ★무회귀).
     ★안내문구 상태(isPh)면 ★Html 도 ★없다 — 흐린 안내문구가 서식을 입으면 안 된다. */
  const sanitized = (!isPh && typeof sanitizeRichTextHtml === 'function')
    ? sanitizeRichTextHtml(host.innerHTML, MODAL_RICH_TEXT_OPTS) : '';   // rp119 — 형광펜 span.tb-hl · 고른 글자 크기 font-size 가 다시 편집해도 산다(렌더와 같은 opts)
  const nextHtml = (sanitized && richTextHasFormatting(sanitized, MODAL_RICH_TEXT_OPTS)) ? sanitized : '';
  const K = MODAL_SLOT_KEYS[slot];
  const curPlain = K ? (block.dataset[K.plain] || '') : '';
  const curHtml  = K ? (block.dataset[K.html]  || '') : '';
  /* 값이 그대로면 아무것도 하지 않는다 — 재렌더도 히스토리도 없다
     ★편집 «전» 읽은 값과 같아도 안 쓴다 — 저장된 \n 블록을 dblclick→blur 만 해도 데이터가 덮이던 것(옛 판)을 막는다
     ★★⛔그 비교에 ★Html 을 ★같이 넣어야 한다 — ★⌘B 는 ★글자를 ★안 바꾼다.
       ★빼면 ★서식만 바뀐 커밋이 ★영영 ★삼켜진다(실측: tests/dom/rich-text-consumer-modal ★M6 이 그 자리다). */
  if ((next === before || curPlain === next) && curHtml === nextHtml) {
    if (isPh) window.renderModalBlock?.(block);   // 안내문구 복원(흐린 상태)만 다시 그린다
    return;
  }
  host.innerText = before;                        // 커밋 전 DOM 을 편집 «전»으로
  window.pushHistory?.();
  window.commitModalSlot?.(block, slot, next, nextHtml);
  window.renderModalBlock?.(block);
  window.scheduleAutoSave?.();
}

/* ★quote 글 편집 종료 — ★모달과 ★한 벌의 규율이다(dataset 에 커밋하고 재렌더).
   ★현빈 2026-10-10 `1010t2c1-①` 「텍스트를 캔버스에서 수정 바로 할수 있게 해주고」.
   ★★`quote-block.js:71` 의 v1 머리말이 ★「v1 에 없는 것 … ★인라인 더블클릭 편집(글은 우측 패널로 넣는다)」
     이라 ★이름으로 적어 뒀다 ⇒ ★이 자는 ★그 결정을 ★뒤집는 것이고, ★근거는 ★현빈 원문이다.
   ★안내문구 지뢰 방지 — ★모달과 ★같은 까닭: 흐린 안내문구를 ★그대로 두고 나가면 ★아무것도 쓰지 않는다.
     ★그 문구를 데이터로 굳히면 ★그 블럭은 ★영영 「본문이 안내문구인」 블럭이 된다.
   ★글자 읽기는 ★`mdlReadText`(drag-utils.js) ★한 벌을 ★그대로 쓴다 — ⛔제 사본을 만들지 않는다
     (인용구 글덩이는 ★줄당 `<div class="tb-qt-line">` 이라 ★모달 슬롯과 ★같은 꼴 = 블록 경계가 `\n`).
   ★372(현빈 12173③ · 0914_t10) — 부분 서식(HTML)도 여기서 같이 커밋한다(모달과 같은 꼴 · 옛 «c1-② 범위» 문장 걷음). */
function _quoteEndEdit(block, host, ev = null) {
  if (host.getAttribute('contenteditable') !== 'true') return;
  const intoPanel = isBlurIntoPanel(ev);             // 372 D3 — ★render 전에 잰다(render 가 host=ev.target 를 떼면 false 로 뒤집힌다)
  host.setAttribute('contenteditable', 'false');
  host.removeAttribute('draggable');
  block.classList.remove('editing');
  const before = host._qtBefore;
  if (before == null) return;
  const text = mdlReadText(host);
  /* ★안내문구를 ★손 안 대고 나갔나 — ★그러면 dataset 은 ★빈 채로 둔다(render 가 다시 흐리게 그린다) */
  const isPh = !!host._qtWasPh && text.trim() === String(before).trim();
  const next = isPh ? '' : text;
  /* 372(현빈 12173③) — 부분 서식(형광펜 span.tb-hl · ⌘B 등)도 «평문 옆에» textHtml 로 커밋한다(모달 _modalEndEdit 와 같은 꼴).
     서식이 없으면 빈 값 ⇒ 키를 지운다(옛 평문 길 그대로). ⛔비교에 Html 을 같이 넣는다 — 서식만 바뀐 커밋이 삼켜지지 않게. */
  const sanitized = !isPh ? sanitizeRichTextHtml(host.innerHTML, QUOTE_RICH_TEXT_OPTS) : '';
  const nextHtml = (sanitized && richTextHasFormatting(sanitized, QUOTE_RICH_TEXT_OPTS)) ? sanitized : '';
  if ((text === before || (block.dataset.text || '') === next) && (block.dataset.textHtml || '') === nextHtml) {
    if (isPh) window.renderQuoteBlock?.(block);      // 안내문구 복원만 다시 그린다
    return;
  }
  host.innerText = before;                           // 커밋 «전» DOM 을 편집 전으로
  window.pushHistory?.();                            // ⇒ ⌘Z ★한 걸음(commitQuoteText 는 /^update.*Block$/ 가 아니다)
  if (window.commitQuoteText?.(block, next, nextHtml)) {
    window.renderQuoteBlock?.(block);
    /* 418 — «글만 있는 상태»도 한 칸 찍는다(push-after). 안 찍으면 다음 패널 서식(B 등)의 push-after 가 «글+서식»을 찍어
       ⌘Z 한 번이 위 push-before(편집 전)로 가 글까지 걷힌다(수지 probe e6aef2dec). 뒤따르는 것이 없으면 무변화 차단이 빈 칸을 막는다. */
    window.pushHistory?.();
    /* ★고른 블럭이면 ★우측 패널도 ★따라온다 — ★«줄 수 안내»(`#qt-lines-hint`)가 ★캔버스와 ★갈리지 않게.
       ★★2026-10-11 현빈 1011t1a-2 로 ★«내용» ★입력칸(옛 `#qt-text`)이 ★사라져 ★따라올 것이 ★★하나 줄었다
         ⇒ ★이 호출의 ★까닭은 ★그 ★한 칸으로 ★좁아졌다(⛔없어진 칸 이름을 ★여기 ★남겨 두지 않는다).
       ⛔안 고른 블럭에서 부르지 마라 — ★남의 패널을 ★덮는다. */
    /* 372 D3 — 패널 단추를 눌러 난 blur(mousedown)면 다시 그리지 않는다: 그리면 누른 단추가 떨어져 click 이 안 닿는다(첫 편집 B·H 무반응).
       그 단추의 적용이 제 커밋으로 블럭·패널을 따라 맞춘다 · 저장 선택은 RETAIN(.quote-block)이 오프셋으로 옮겨 단다. */
    if (block.classList.contains('selected') && !intoPanel) window.showQuoteProperties?.(block);
    window.scheduleAutoSave?.();
  }
}

/* ★확대블럭 글자 편집 종료 — ★모달·인용구와 ★한 벌의 규율이다(dataset 에 커밋하고 재렌더).
   ★현빈 2026-10-18 `1018t1-h8c` 「기존의 줌블럭은 이미지 에셋블럭에 줌이 들어가는건데,
     ★모달블럭 처럼 텍스트를 넣을 수 있게도 해줄 것」.
   ★안내문구 지뢰 방지 — ★모달·인용구와 ★같은 까닭: 흐린 안내문구를 ★그대로 두고 나가면
     ★아무것도 쓰지 않는다. 그 문구를 데이터로 굳히면 그 블럭은 영영 「본문이 안내문구인」 블럭이 된다.
   ★글자 읽기는 ★`mdlReadText`(js/drag-utils.js) ★한 벌을 그대로 쓴다 — ⛔제 사본을 만들지 않는다
     (글자 층도 `white-space:pre-wrap` 이라 ★모달 슬롯과 ★같은 꼴 = 블록 경계가 `\n`).
   ⛔부분 서식(HTML)은 ★여기서 ★안 다룬다 — ★인용구와 ★같은 범위다(모달만 `nextHtml` 을 같이 커밋한다).
     ★글자 층은 `_esc` 평문이라 ★층 전체가 ★한 단위다(js/blocks/zoom-geometry.js textMarkup 주석). */
function _zoomEndEdit(block, host) {
  if (host.getAttribute('contenteditable') !== 'true') return;
  host.setAttribute('contenteditable', 'false');
  host.removeAttribute('draggable');
  block.classList.remove('editing');
  const before = host._zmBefore;
  if (before == null) return;
  const text = mdlReadText(host);
  const ph = host.dataset.placeholder || '';
  /* ★안내문구를 ★손 안 대고 나갔나 — ★모달의 판정(`isPh`)을 ★그대로 쓴다:
     ★비었거나 ★안내문구 그대로면 ★dataset 은 ★빈 채로 둔다(render 가 다시 흐리게 그린다). */
  const isPh = text.trim() === '' || text.trim() === ph.trim();
  const next = isPh ? '' : text;
  if (text === before || (block.dataset.text || '') === next) {
    if (isPh) window.renderZoomBlock?.(block);      // 안내문구 복원(흐린 상태)만 다시 그린다
    return;
  }
  host.innerText = before;                          // 커밋 «전» DOM 을 편집 전으로
  window.pushHistory?.('확대블럭 글자');
  if (window.commitZoomText?.(block, next)) {
    window.renderZoomBlock?.(block);
    window.triggerAutoSave?.();
  }
}

/* ★t5-14 원형 이미지 줄 «안 글자» 캔버스 편집 — 진입·끝 한 쌍.
   ★저장 자리는 패널 «글자»(prop-grid.js #grd-img-ctext)와 같은 키 하나 — 그 줄의 `text`. 빈 글자 = 키 지움(그 칸과 같은 계약).
   ★확정 = blur · ⌘/Ctrl+Enter / 취소 = Esc(무변) — 선례 drag-utils.js _graphLabelBeginEdit 「Esc · 같은 글자 = 무변」.
   ★t5-12(현빈 「원형이미지에 글자는 … 현재는 우측패널에서만 한줄만 가능」) — Enter·⇧Enter = 줄바꿈(어노 라벨 annotation-select.js 와 같은 꼴).
     줄은 그 줄 `text` 안의 \n 으로 산다(렌더러는 이미 white-space:pre-wrap) · 패널 「글자」 칸도 여러 줄(textarea).
   ★커밋은 _gridEndEdit 와 같은 꼴 — DOM 을 편집 «전»으로 되돌린 뒤 updateGridBlock(그 안의 pushHistory 가 직렬화를 찍는다 ⇒ ⌘Z 한 걸음).
   ★편집 테는 따로 안 그린다 — `#canvas .grid-block [contenteditable="true"]`(css/editor-blocks.css) 가 그리드 글자 줄과 같은 테를 준다. */
function _gridCircleTextEndEdit(block, host, addr, commit, opts = {}) {
  if (host.getAttribute('contenteditable') !== 'true') return;
  host.setAttribute('contenteditable', 'false');
  host.removeAttribute('draggable');
  block.classList.remove('editing');
  const before = host._gctBefore;
  const text = mdlReadText(host).replace(/\r\n?/g, '\n').replace(/\n+$/, '');   /* ★t5-12 — 줄바꿈을 살린다(꼬리 줄바꿈만 턴다) */
  if (before == null || !commit || text === before) {
    host.textContent = before == null ? host.textContent : before;   // 취소·무변 — 편집 흔적 0
    return;
  }
  host.textContent = before;   // 커밋 «전» DOM 을 편집 전으로(_gridEndEdit 와 같은 까닭)
  const res = window.updateGridBlock?.(block.id, {
    patchCell: { r: addr.r, c: addr.c, lineIndex: addr.li, text: text === '' ? undefined : text },
  }, opts.keepPanel ? { keepPanel: true } : undefined);
  if (res && res.ok === false) window.showToast?.(`줄 수정 실패: ${res.message || res.code}`);
}

function _gridCircleTextBeginEdit(block, host, addr, e) {
  if (host.getAttribute('contenteditable') === 'true') return;
  window.showGridProperties?.(block, addr);   // 그 줄이 «고른 줄» — _gridBeginEdit 와 같은 순서(focus 전)
  block.classList.add('editing');
  host.setAttribute('contenteditable', 'true');
  host.setAttribute('draggable', 'false');
  host._gctBefore = host.textContent;
  if (!host._gctEditBound) {
    host._gctEditBound = true;
    host.addEventListener('blur', (ev) => {
      if (isBlurIntoPanel(ev)) {
        parkEditing(host, () => _gridCircleTextEndEdit(block, host, addr, true),
          { flush: () => _gridCircleTextEndEdit(block, host, addr, true, { keepPanel: true }) });
        return;
      }
      _gridCircleTextEndEdit(block, host, addr, true);
    });
    host.addEventListener('keydown', ev => {
      if (ev.isComposing || ev.keyCode === 229) return;   // 한글 조합 중 Enter 는 조합 확정이다
      if (ev.key === 'Enter') {
        ev.preventDefault(); ev.stopPropagation();
        if (ev.metaKey || ev.ctrlKey) { host.blur(); return; }       // ⌘Enter = 확정
        document.execCommand('insertText', false, '\n');               // ★t5-12 Enter·⇧Enter = 줄바꿈
      }
      else if (ev.key === 'Escape') {
        ev.preventDefault(); ev.stopPropagation();   // 전역 deselectAll 차단
        _gridCircleTextEndEdit(block, host, addr, false);
        host.blur();
      }
    });
  }
  host.focus();
  placeCaretAtClickPoint(host, e);
}

function _gridBeginEdit(hit, e) {
  const { block, host, r, c, li, np } = hit;   // ★np = 중첩 «안» 줄의 주소(없으면 undefined)
  if (host.getAttribute('contenteditable') === 'true') return;
  /* ★편집에 들어가는 줄은 «선택된 줄»이기도 하다 — 우측 패널이 그 줄의 Typography·Fill 을 봐야 한다.
     ⛔focus() «전»에 부른다: 패널은 propPanel(캔버스 밖) 을 다시 그릴 뿐 이 host 를 안 건드리지만,
       순서를 뒤집으면 나중에 누가 패널에서 캔버스를 만지게 고칠 때 캐럿이 날아간다. */
  /* ★np 가 있으면 «중첩 안 줄»의 패널을 띄운다 — T-220 ②가 그 길을 열어 뒀다. */
  window.showGridProperties?.(block, np ? { r, c, li, np } : { r, c, li });
  block.classList.add('editing');   // 공통 mousedown 드래그·dragstart·삭제키 가드가 이걸 본다
  host.setAttribute('contenteditable', 'true');
  // 부모 row 에 draggable="true" 가 걸려 있다 — 안 끄면 «글자 드래그 선택»이 블록 드래그가 된다
  // (텍스트 블록도 같은 이유로 contenteditable 요소에 draggable=false 를 박는다 — 이 파일의 dragTarget 배선).
  host.setAttribute('draggable', 'false');
  host._gridBefore = _gridReadText(host);
  /* ★★부분 서식(수지⑦) — ★HTML 도 ★같이 기억한다.
     ⛔평문만 기억하면 ★«글자는 그대로고 ★서식만 바뀐» 경우(굵게만 눌렀다)를 ★«안 바뀌었다»로 읽어
       ★아래 _gridEndEdit 가 ★그냥 나가고 ★★서식이 ★영영 커밋되지 않는다. */
  host._gridBeforeHtml = _gridReadHtml(host);
  const addr = np ? { r, c, li, np } : { r, c, li };
  // 라인 요소는 렌더마다 새로 만들어진다 → 이 요소에 처음 한 번만 붙이면 된다(누수 없음).
  if (!host._gridEditBound) {
    host._gridEditBound = true;
    /* ★「패널로 가는 blur」면 편집을 끝내지 «않고» 세운다(판정은 _text-selection.js isBlurIntoPanel 한 곳 —
       텍스트블럭 blur 와 같은 술어). 끝내면 updateGridBlock → showGridProperties 가 패널을 통째로 다시 그려
       방금 누른 패널 칸이 떨어져 나가 «첫 클릭이 먹혔다»(TX1 측정). 패널 값이 들어오기 직전에는 flush 로
       글자를 먼저 데이터로 보낸다(패널은 다시 안 그린다) — 그리드 적용은 블럭을 통째로 다시 그리기 때문이다. */
    host.addEventListener('blur', (ev) => {
      if (isBlurIntoPanel(ev)) {
        parkEditing(host, () => _gridEndEdit(block, host, addr), { flush: () => _gridEndEdit(block, host, addr, { keepPanel: true }) });
        return;
      }
      _gridEndEdit(block, host, addr);
    });
    host.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();   // 전역 deselectAll 차단(텍스트 블록과 동일 규약)
        host.blur();            // blur 핸들러가 커밋한다
      }
    });
  }
  host.focus();
  /* ★안내문구(기본문구) 그대로인 칸이면 «전체선택» — 캐럿만 꽂으면 바로 친 글자가 기본문구에
     이어붙는다(사용자 관점 훑기 0920 U-26: 「내용을 입력하세요.강아지 간식」).
     ⚠️GRID_CELL_DEFAULT_TEXT 를 './blocks/grid-block.js' 에서 정적 import 하면 «순환»이다
       (grid-block.js → drag-drop.js → `export * from './block-drag.js'`). 이 파일이 _gridEndEdit 에서
       window.updateGridBlock 을 쓰는 것과 같은 window 브리지 관례를 따른다.
     ⛔폴백 리터럴을 두지 «않는다» — 초판엔 `|| '내용을 입력하세요.'` 가 있었는데, 그건 정본이 바뀌면
       혼자 낡아 «조용히» 전체선택을 멈추는 그림자 복제였다(검사로도 안 잡히는 축).
       그리드 셀이 화면에 있다는 것은 grid-block.js 가 이미 돌았다는 뜻이라 브리지는 그때 서 있다
       (그 전제는 tests/dom/placeholder-selectall-banner-grid.dom.spec.js 가 직접 잰다).
       혹시 없으면 «아무 판정도 안 하고» 아래 기존 caret 분기로 떨어진다 — 옛 동작이라 새 손상은 없다.
     ⚠️개행·공백 차이 오탐 방지로 양쪽 trim. 안내문구가 아니면 «아래 기존 caretRangeFromPoint 분기 그대로». */
  const _gridPh = window.GRID_CELL_DEFAULT_TEXT;
  if (_gridPh != null && _gridReadText(host).trim() === String(_gridPh).trim()) { selectAllEditableContents(host); return; }
  // 클릭한 위치에 캐럿 — 텍스트 블록 더블클릭과 같은 방식(caretRangeFromPoint).
  const range = e && document.caretRangeFromPoint
    ? document.caretRangeFromPoint(e.clientX, e.clientY)
    : null;
  const sel = window.getSelection();
  if (sel) {
    sel.removeAllRanges();
    if (range) sel.addRange(range);
    else { const rr = document.createRange(); rr.selectNodeContents(host); rr.collapse(false); sel.addRange(rr); }
  }
}   /* ★_gridBeginEdit 닫음 — 이 아래 } 는 bindPlacementDrag 것이다(양쪽 함수가 각각 닫힌다) */

/* ★프레임 선택 복원의 «단일 통로» (적대검수 조건1).
 * 두 함수가 커버 범위가 다르다:
 *   _restoreFreeLayoutFrameSelected(editor.js) = data-free-layout 프레임 «만». 중첩까지 거슬러 올라간다.
 *   _restoreParentFrameSelected(이 파일)       = «모든» frame-block. text-frame→real frame 매핑도 한다.
 * 레이어패널은 앞엣것만 불러서, fullWidth/배너/모드전환 프레임 안의 블록은 복원이 «아예 안 됐다»
 * → 이후 캔버스에서 그 블록을 누르면 _isInsideUnselectedFrame(모든 frame-block 을 본다)이 참이 돼
 *   또 프레임으로 튀었다. 즉 #5 가 free-layout 에서만 고쳐져 있었다.
 * ⚠️block-drag.js:679 의 `(A || B)(block)` 은 «함수가 존재하면 A만» 부르는 폴백이라
 *   B 가 영원히 안 돌았다 — 커버 범위 폴백이 아니었다. 여기로 모은다. */
function restoreFrameSelectionFor(block) {
  const before = new Set(document.querySelectorAll('#canvas .frame-block.selected'));
  window._restoreFreeLayoutFrameSelected?.(block);
  // free-layout 복원이 이 블록을 품는 프레임을 잡았으면 끝. 아니면 «모든 프레임» 판을 돌린다.
  const af = window._activeFrame;
  if (!af || !af.contains(block)) _restoreParentFrameSelected(block);
  /* #365 R6 — 여기서 «맥락»으로 골라진 프레임에 그 블럭을 적어 둔다 · 블럭이 옮겨 가 그 프레임 밖이 되면 layer-panel.js _syncPanelCrumb 가 걷고 새 자리로 다시 부름(일부러 고른 프레임 = 표 0 = 손 0) */
  document.querySelectorAll('#canvas .frame-block.selected').forEach((f) => { if (!before.has(f)) f._ctxFor = block; });
}
window.restoreFrameSelectionFor = restoreFrameSelectionFor;

// fix(frame-p0#6): bindBlock 안에 있던 "배치모드(absolute↔flow)별 HTML5 드래그 바인딩"을
// 독립 함수로 뺐다 — SSOT. bindBlock의 최초 호출 경로는 그대로(단순 추출, 동작 동일)이고,
// «드래그아웃 후 flow로 전환된 유닛을 재바인딩»하는 새 경로(드래그아웃 핸들러)가 이걸 재사용한다.
// draggable 속성은 호출될 때마다 현재 position에 맞춰 다시 계산한다(재바인딩 시 최신 상태 반영) —
// 리스너(dragstart/dragend)만 unitEl._html5DragBound 가드로 1회만 부착한다.
/* 99(지디 · Figma 꼴 = 칸 안 레이어 끌기는 그 레이어만) — 블럭 끌기 단위로 쓸 row: 가장 가까운 그리드 칸 «밖»의 row(다시 넣은 그리드를 감싼 row)는 버린다.
   안 버리면 칸 안 맨 글이 그리드 통째 row 를 단위로 잡아 .row.dragging(pointer-events none)으로 그리드가 hit-test 에서 빠졌다(FACT-99). 칸 밖 블럭·칸 안 row 는 그대로. */
function _unitRow(block) {
  const row = block.closest('.row'), cell = row && block.closest('[data-grid-cell="true"]');
  return cell && !cell.contains(row) ? null : row;
}
window.unitRowOf = _unitRow;   // 104 — editor.js moveSelectedBlocks 단위 고르기가 같은 술어를 씀
function bindPlacementDrag(unitEl, block) {
  if (!unitEl) return;
  // absolute 위치 요소는 HTML5 drag 완전 비활성화 — 커스텀 mousemove drag만 사용
  // (draggable 속성 자체를 제거 → dragstart 이벤트 미발생 → opacity 깜빡임 없음)
  // 적용 대상: absolute text-frame, absolute shape-block, absolute block 전반
  // 기존 저장된 HTML에 draggable="true"가 남아있을 수 있으므로 명시적 removeAttribute 처리
  const needsHtml5Drag = unitEl.style.position !== 'absolute' && block.style.position !== 'absolute';
  if (needsHtml5Drag) {
    unitEl.setAttribute('draggable', 'true');
  } else {
    unitEl.removeAttribute('draggable');
  }
  if (block.classList.contains('text-block')) block.querySelectorAll('[contenteditable]').forEach(el => el.setAttribute('draggable', 'false'));

  if (unitEl._html5DragBound) return;
  unitEl._html5DragBound = true;

  /* #320(지디 판 · 미카사 HID 계측 t320-instr) — 편집 중 글 끌기 = 늘 새 고름(Figma 꼴 · 글 끌어 옮기기 없음). 진짜 마우스로 «이미 고른 글 안»을 누르면 브라우저가 고른 글 끌기(dragstart)를 세우고
     아래 편집 중 막음이 그걸 막아 고름이 0자로 접혔다 ⇒ 누를 때 고름을 그 점 커서로 접어 두면 브라우저가 끌기 대신 새 고름을 시작한다(판정은 mousedown 기본 동작 = 이 듣개 뒤) · 쉬프트·두세 번 누름 손 0 */
  unitEl.addEventListener('mousedown', e => {
    if (e.button !== 0 || e.shiftKey || e.detail > 1) return;
    const ae = document.activeElement;
    if (!ae?.isContentEditable || !unitEl.contains(ae) || !ae.contains(e.target)) return;
    const S = window.getSelection();
    if (!S?.rangeCount || S.isCollapsed || ![...S.getRangeAt(0).getClientRects()].some((r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) return;
    const c = document.caretRangeFromPoint?.(e.clientX, e.clientY);
    if (c && ae.contains(c.startContainer)) S.collapse(c.startContainer, c.startOffset);
  }, true);
  unitEl.addEventListener('dragstart', e => {
    if (e.defaultPrevented) return;   // 422행 — 포인터 끌기 무장 뒤 막개(drag-history.js guardNativeDrag)가 취소한 끌기 = dragend 안 옴 ⇒ dragSrc·dragging 을 세우지 않는다(남아 gap 못 고름)
    // 복수선택 의도(Cmd/Shift/Ctrl + 클릭) 중에는 네이티브 HTML5 드래그를 억제 → 클릭 기반 다중선택이 이기게 한다.
    // (bare draggable 플로우 블록 — 예: 복사된 버블처럼 본체에 draggable=true가 붙은 경우 — 미세이동만으로
    //  dragstart가 발화해 modifier+클릭 선택을 가로채던 버그. 모든 블록/프레임 타입에 균일 적용.)
    /* ★G19 — 그리드 «밑» 자식 행(.grd-children 안 .row)은 그리드 행 «안»에 있다. dragstart 가 버블돼 바깥(그리드 행)
       처리기가 dragSrc 를 덮어쓰면 자식이 아니라 그리드 통째가 끌린다(실측: 자식 끌기 → dragSrc=그리드 행).
       ⇒ 끌기를 «시작한 단위»가 나보다 안쪽의 다른 단위면 그 단위의 것이다 — 손대지 않는다. */
    if (e.target !== unitEl && e.target?.closest) {
      const _own = e.target.closest('[draggable="true"]');
      if (_own && _own !== unitEl && unitEl.contains(_own) && _own._html5DragBound) return;
    }
    if (e.metaKey || e.shiftKey || e.ctrlKey) { e.preventDefault(); return; }
    if (block.style.position === 'absolute' || unitEl.style.position === 'absolute') { e.preventDefault(); return; } // absolute 블록은 커스텀 mousemove drag 사용 (flow→absolute 전환 후 예외 처리)
    if (document.activeElement?.contentEditable === 'true') { e.preventDefault(); return; }
    if (block.classList.contains('editing')) { e.preventDefault(); return; }
    _suppressDragSave();
    dragState.dragSrc = unitEl;
    e._gdDragUnit = unitEl;   // 99 — 이번 끌기를 잡은 단위 표식(바깥 row bindEmptyRow 가 이 이벤트만 봄 · 전역 dragSrc 남음과 무관)
    /* 현빈 13038 85 — 칸 안 에셋의 «지금 그려진» 크기(놓을 때 칸 밖이면 너비를 이 px 로 굳힘 · dragend) */
    unitEl._fgRatio0 = block.classList.contains('asset-block') && block.offsetHeight ? block.offsetWidth / block.offsetHeight : 0;   // #254 — 📌 칸 맞춤이 쓸 끌기 전 비율
    unitEl._fgCellBox = block.classList.contains('asset-block') && block.closest('[data-grid-cell="true"]') ? { w: block.offsetWidth, seq: window.getHistoryTip?.()?.seq } : null;
    unitEl._bbgW0 = { w: unitEl.style.width, fromWrap: !!unitEl.parentElement?.closest?.('[data-grid-bbg="1"]') };   // 105 ① — 블럭 배경 틀에 넣었다 끌 때 되돌릴 흐름 폭(frame-grid.js frameGridBlockBgOff)
    unitEl._f7Seq = block.classList.contains('text-block') && block.parentElement?.dataset?.gridCell === 'true' ? window.getHistoryTip?.()?.seq : undefined;   // 레드팀 F7 — 칸 안 맨 글 끌기 시작
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    /* C1(2026-10-01) — 에셋이면 «에셋 블럭이다» 표식 타입을 싣는다. 섹션 밖(스크래치 바닥)에 놓으면 스크래치패드가
       이 타입으로 알아보고 «이동»을 받는다(scratch-pad.js). dragover 에선 값은 못 읽고 «타입»만 보인다 — 그래서 타입으로 싣는다. */
    if (block.classList.contains('asset-block') && block.id) e.dataTransfer.setData('application/x-goditor-asset-block', block.id);
    // ghost 이미지 투명 처리 (zoom 왜곡 방지)
    const ghost = document.createElement('div');
    ghost.style.cssText = 'position:fixed;top:-9999px;width:1px;height:1px;';
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 0, 0);
    setTimeout(() => ghost.remove(), 0);
    { const _mc = block.parentElement?.closest('[data-grid-cell="true"]') || null;   // 13125 칸 안 글 → 13131 94 칸 안 모든 블럭
      if (_mc) { cellMagnet.start(block, _mc, e); document.addEventListener('dragover', _cellMagnetOver, true);
        document.addEventListener('drop', () => { document.removeEventListener('dragover', _cellMagnetOver, true); hideGuides(); }, { capture: true, once: true }); } }   // 경9b — 끌던 노드가 놓기 전 바뀌어 dragend 가 안 와도 놓는 순간 고스트·안내선 걷음(값 붙임은 dragend cellMagnet.end 그대로)
    requestAnimationFrame(() => unitEl.classList.add('dragging'));
  });
  unitEl.addEventListener('dragend', () => {
    document.removeEventListener('dragover', _cellMagnetOver, true);
    syncSelectedSectionTo(unitEl);   // #385
    /* 13125 — 붙은 정렬 값 저장 · 지디 94 덧(MZ): 끌기(놓기) 이력과 한 칸 = ⌘Z 한 번에 옮김 전 — 끌기 뒤 새 칸이 생겼으면 그 칸을 다시 찍고(85b 와 같은 restampHistoryTop) 없으면 한 칸 쌓음 */
    if (cellMagnet.end()) { const _t = window.getHistoryTip?.()?.seq; if (!(_t != null && _t !== cellMagnet.startSeq && window.restampHistoryTop?.(_t))) window.pushHistory?.('칸 자석'); }
    /* 현빈 13038 85(대성 261207 (가)) — 칸 → 칸 밖에 놓였으면 그 순간 그려진 너비를 px 로(높이는 이미 px) · 칸 안 동안 저장값 손 0(C26·T5)
       너비 저장값이 빈 폭·%·calc(«패딩 제외») 면 칸 밖에선 섹션 폭으로 펴진다 → 굳힘 · 패딩 제외 음수 마진도 걷음(고정 폭엔 뜻 없음) */
    const _cb = unitEl._fgCellBox; unitEl._fgCellBox = null;
    if (_cb && block.isConnected && !block.closest('[data-grid-cell="true"]') && !/^\d+(\.\d+)?px$/.test(block.style.width || '') && _cb.w > 0) {
      block.style.width = _cb.w + 'px'; block.style.marginLeft = ''; block.style.marginRight = '';
      /* 지디 c48b8183b ①: 놓기 이력은 drop 에서 이미 쌓임(dragend 보다 먼저) → 꼭대기 칸에 px 를 다시 찍음(안 찍으면 ⇧⌘Z 가 칸 밖 860 으로 펴짐) · 끌기 뒤 새 칸이 생겼을 때만 */
      const tip = window.getHistoryTip?.()?.seq; if (tip != null && tip !== _cb.seq) window.restampHistoryTop?.(tip);
      window.scheduleAutoSave?.();
    }
    /* #254 — 📌 칸(또는 📌 호스트)에 놓은 에셋 = 칸 높이에 비율 지켜 맞춤 · 놓기 이력 칸에 같이(위 85 와 같은 restampHistoryTop) */
    if (block.isConnected && window.frameGridFitPinned?.(block, unitEl._fgRatio0)) { const t = window.getHistoryTip?.()?.seq; if (t != null) window.restampHistoryTop?.(t); window.scheduleAutoSave?.(); }
    /* 레드팀 F7 — 칸 안 맨 글을 칸 밖(흐름)에 놓았으면 글 래퍼로 감쌈 · 놓기 이력이 먼저 쌓였으면 꼭대기 칸 다시 찍음(85b 와 같은 restampHistoryTop) */
    if (unitEl._f7Seq !== undefined) { const s0 = unitEl._f7Seq; unitEl._f7Seq = undefined;
      if (window.ensureTextFrame?.(block)) { const t = window.getHistoryTip?.()?.seq; if (!(t != null && t !== s0 && window.restampHistoryTop?.(t))) window.pushHistory?.('글 래퍼'); window.scheduleAutoSave?.(); } }
    _resumeDragSave();
    unitEl.classList.remove('dragging');
    clearDropIndicators();
    dragState.dragSrc = null;
    // fix(qa-s02): dragend 후 row-active 잔류 방지 — 드래그로 row가 이동하면
    // 이전 위치의 row-active 상태가 남아 레이아웃 선택 표시가 오염됨
    document.querySelectorAll('.row.row-active').forEach(r => r.classList.remove('row-active'));
  });
}

/* 도형 블록(.shape-block) 4코너 리사이즈 핸들 — 현빈 2026-09-20 ⌘Z 제보의 «그» 경로.
   ★히스토리는 «바꾸기 전»에 1회(js/CLAUDE.md 「히스토리 규약」). onUp 에서 찍으면
     「막 삽입된 상태」 스냅샷이 스택에 없어 첫 ⌘Z 가 리사이즈와 «삽입»을 한꺼번에 먹는다. */
function _onShapeHandleMouseDown(e, block, dir) {
  if (e.button !== 0) return;
  e.stopPropagation();
  e.preventDefault();
  const startX = e.clientX;
  const startY = e.clientY;
  const ss  = block.closest('.frame-block');
  const ssRect = ss?.getBoundingClientRect();
  const scaler0 = document.getElementById('canvas-scaler');
  const scale0 = scaler0 ? parseFloat(scaler0.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1) : 1;
  const startW = ssRect ? Math.round(ssRect.width / scale0) : (parseInt(ss?.style.width || ss?.dataset.width) || 100);
  const startH = ssRect ? Math.round(ssRect.height / scale0) : (parseInt(ss?.style.height || ss?.dataset.height) || 100);
  // t3-08 — 자유배치(absolute) 래퍼면 맞은편 꼭지 고정. 흐름 배치는 무변화.
  const _anchor0 = ss?.style.position === 'absolute' ? { L: parseFloat(ss.style.left) || 0, T: parseFloat(ss.style.top) || 0, deg: blockRotationDeg(ss) } : null;
  const _hist = window.beginDragHistory?.('도형 크기');
  let _moved = false;   // ★아래 onUp 의 «합성 click 삼키기» 판정용 — 진짜로 끌었을 때만 삼킨다

  function onMove(ev) {
    const scaler = document.getElementById('canvas-scaler');
    const scale = scaler ? parseFloat(scaler.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1) : 1;
    const dx = (ev.clientX - startX) / scale;
    const dy = (ev.clientY - startY) / scale;
    /* ★«시작 상태»를 여기서 1회 찍는다(끝 상태는 onUp 의 pushHistory). ⛔반환값으로 return 하지 마라
       — 임계 미만 틱에서 쓰기까지 삼켜 줌 150% 의 1px 조정이 무동작이 된다(js/drag-history.js 규약⑵). */
    _hist?.arm(dx, dy);
    if (dx || dy) _moved = true;

    // frame(ss)만 리사이즈 — block/svg는 CSS 100%로 자동 추종
    let newW = startW, newH = startH;
    if (dir.includes('e')) newW = Math.max(20, startW + dx);
    if (dir.includes('w')) newW = Math.max(20, startW - dx);
    if (dir.includes('s')) newH = Math.max(20, startH + dy);
    if (dir.includes('n')) newH = Math.max(20, startH - dy);
    newW = Math.round(newW); newH = Math.round(newH);

    // Shift: 비율 고정 (더 많이 변한 축이 기준)
    if (ev.shiftKey && startW > 0 && startH > 0) {
      const ratio = startW / startH;
      const dW = Math.abs(newW - startW);
      const dH = Math.abs(newH - startH);
      if (dW >= dH) newH = Math.max(20, Math.round(newW / ratio));
      else          newW = Math.max(20, Math.round(newH * ratio));
    }

    if (ss) {
      ss.style.width  = `${newW}px`; ss.dataset.width  = String(newW);
      /* ★minHeight 도 «세트로» — addShapeBlock(js/block-factory.js:2172)이 심어 둔
         min-height:100px 가 남아 있으면 H 를 100 아래로 내려도 화면은 100 에 바닥치고
         style/dataset/패널 H 만 작아진다(«패널 값 ≠ 실제 크기», 최대 40px 거짓).
         같은 일을 하는 다른 두 자리는 이미 세트로 처리한다 —
         js/props/prop-shape.js applySize · js/overlay-handles.js _onFrameHandleMouseDown.
         (2026-09-21 최종통합 QA medium: 「핸들로 높이를 줄일 수 없다」) */
      ss.style.height = `${newH}px`; ss.style.minHeight = `${newH}px`; ss.dataset.height = String(newH);
      if (_anchor0) {
        const p = anchoredLeftTop(_anchor0.L, _anchor0.T, startW, startH, newW, newH, dir, _anchor0.deg);
        _applyOverlayPos(ss, p.left, p.top);
      }
    }
    // 우측 패널 슬라이더 동기화
    const wNum = document.getElementById('shape-w-num');
    const wSl  = document.getElementById('shape-w-slider');
    const hNum = document.getElementById('shape-h-num');
    const hSl  = document.getElementById('shape-h-slider');
    if (wNum) { wNum.value = newW; if (wSl) wSl.value = newW; }
    if (hNum) { hNum.value = newH; if (hSl) hSl.value = newH; }
    window.scheduleAutoSave?.();
  }
  function onUp() {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    /* ★끝 상태를 찍는다(기존 호출 유지). 시작 상태는 onMove 의 arm() 이 찍는다 —
       드래그는 «양쪽 끝»을 다 남겨야 어느 이웃 규약을 만나도 표본이 안 빈다(js/drag-history.js). */
    window.pushHistory?.();
    /* ★끌고 난 «뒤»의 합성 click 을 삼킨다 (2026-09-21 최종통합 QA medium)
       .shape-handle 은 블럭의 «자식»이라(아래 _addShapeHandles) press 와 release 의
       공통 조상이 «섹션»이 된다 ⇒ 브라우저가 섹션에서 click 을 합성하고,
       js/editor.js 의 sec.addEventListener('click') → selectSectionWithModifier(sec) 가
       deselectAll 한다. 그래서 «손잡이로 크기를 바꾼 바로 그 순간» 선택이 풀리고 우측
       패널이 「Section 01」로 돌아가, 방금 바꾼 W/H 를 확인할 수도 이어서 조정할 수도 없었다
       (mousedown 의 stopPropagation 은 소용없다 — click 은 공통 조상에서 «새로» 난다).
       ⛔에셋/프레임 손잡이엔 이 증상이 없다 — 그쪽 손잡이는 overlay 레이어에 있어
         공통 조상이 섹션이 아니다. 여기만 구조가 다르다.
       꼴은 레포 선례 그대로 — js/blocks/mockup-block.js onUp 의 killClick(capture + 120ms).
       ⚠️«끈 적이 없으면»(제자리 클릭) 삼키지 않는다 — 손잡이를 그냥 누르는 건 선택 동작이다. */
    if (_moved) {
      const killClick = (ce) => { ce.stopPropagation(); ce.preventDefault(); };
      document.addEventListener('click', killClick, true);
      setTimeout(() => document.removeEventListener('click', killClick, true), 120);
    }
  }
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
}

/* 누름이 끝나면 한 번 — HTML5 끌기가 시작되면 pointerup 이 안 오고 dragend 만 온다. pointerup 만 들으면 그릇 draggable 이 false 로 남아 곧바로 하는 프레임 끌기가 막혔다(S6 새 발견 ⑦). 시험: tests/dom/frame-draggable-after-block-drag.dom.spec.js */
function _onPressEnd(fn) {
  const done = () => { document.removeEventListener('pointerup', done); document.removeEventListener('dragend', done); fn(); };
  document.addEventListener('pointerup', done);
  document.addEventListener('dragend', done);
}

/* 자유 프레임 안 흐름 글자 프레임을 지금 화면 자리 그대로 좌표 단위로 세운다 — 옛 흐름 row 의 settleRowInFreeFrame 과 같은 뜻(그쪽은 글자 래퍼를 안 받는다). */
function _settleFlowTextFrame(tf, block) {
  const frame = tf.parentElement;
  const fr = frame.getBoundingClientRect();
  const k = (frame.offsetWidth && fr.width / frame.offsetWidth) || 1;
  const tr = tf.getBoundingClientRect(), br = block.getBoundingClientRect();
  const left = Math.round((br.left - fr.left) / k - frame.clientLeft), top = Math.round((tr.top - fr.top) / k - frame.clientTop);
  tf.style.width = Math.round(br.width / k) + 'px';
  tf.style.position = 'absolute'; tf.style.left = left + 'px'; tf.style.top = top + 'px';
  tf.dataset.offsetX = String(left); tf.dataset.offsetY = String(top);
  return { left, top };
}

/* #385 — 고른 블럭을 다른 섹션에 놓은 뒤 «고른 섹션» 표시가 옛 섹션에 남아 ⌘D·붙여넣기(getSelectedSection = 첫 .section-block.selected)가 옛 섹션에 사본을 냈다.
   놓기 끝(흐름 dragend · 떠 있는 끌기 onUp)에 그 블럭 섹션을 고르고, 고른 것이 하나도 안 남은 섹션만 표시를 걷는다(여러 섹션에 걸친 고름은 그대로) */
export function syncSelectedSectionTo(el) {
  const sec = el?.isConnected && el.closest('.section-block');
  if (!sec || !(el.classList.contains('selected') || el.querySelector('.selected'))) return;
  // #418 ③(지디 (가)) — 섹션 바뀔 때만 class 손(옛 섹션에 남은 표시가 있을 때) · 같은 섹션 안 놓기 = 손 0(섹션 서브트리 스타일 패스 0 · p15 P2)
  const stale = [...document.querySelectorAll('#canvas .section-block.selected')].filter((s) => s !== sec && !s.querySelector('.selected'));
  if (!stale.length) return;
  stale.forEach((s) => { s.classList.remove('selected', 'multi-selected'); window.multiSel?.sections?.delete(s); });   // 네갭 짚음 — 섹션 섞임 고름(multiSel) 모델도 같이
  sec.classList.add('selected');
}
if (typeof window !== 'undefined') window.syncSelectedSectionTo = syncSelectedSectionTo;

function bindBlock(block) {
  if (block._blockBound) return;
  block._blockBound = true;
  /* ★안전망(2026-09-05 개명) — 모든 문이 결국 여기를 지난다. 옛 정체성인 채로 여기 닿았다면
     내가 «놓친 문»이 있다는 뜻이다. 조용히 안 잡히는 블록이 되느니 경고 + 정상 동작을 택한다.
     ⛔QA 완료조건에서 이 warn 은 0건이어야 한다 — 1건이면 그 문을 찾아 P0 로 되돌린다. */
  if (block.classList.contains('duo-block')) {
    window.migrateGridIdentity?.(block);
    console.warn('[grid-migrate] legacy identity reached bindBlock — missed entry path', block.id);
  }
  const isText       = block.classList.contains('text-block');
  const isGap        = block.classList.contains('gap-block');
  const isAsset      = block.classList.contains('asset-block');
  const isIconCb     = block.classList.contains('icon-circle-block');
  const isTableB     = block.classList.contains('table-block');
  const isLabelGroup = block.classList.contains('label-group-block');
  const isGraph       = block.classList.contains('graph-block');
  const isDivider     = block.classList.contains('divider-block');
  const isBridge      = block.classList.contains('bridge-block');
  const isGrid         = block.classList.contains('grid-block');
  const isQA           = block.classList.contains('qa-block');
  const isInfoCard    = block.classList.contains('infocard-block');
  const isInnerCard   = block.classList.contains('innercard-block');
  const isModal       = block.classList.contains('modal-block');
  const isCoupon      = block.classList.contains('coupon-block');   // ★쿠폰(2026-10-07 현빈 발주)
  const isCert        = block.classList.contains('cert-block');     // 인증서 블럭(261114)
  const isSlide       = block.classList.contains('slide-block');    // 슬라이드 블럭(0.9.13 MOTION)
  const isQuote       = block.classList.contains('quote-block');    // ★인용구(2026-10-07 · QT1)
  const isRadial      = block.classList.contains('radial-block');   // 프로토 Z6-A 방사형 블럭
  const isJoker      = block.classList.contains('joker-block');
  const isShape      = block.classList.contains('shape-block');
  const isCanvas     = block.classList.contains('canvas-block');
  const isBanner02   = block.classList.contains('banner02-block');
  const isComparison = block.classList.contains('comparison-block');
  const isIconify    = block.classList.contains('icon-block');
  const isMockup     = block.classList.contains('mockup-block');
  if (isMockup) window.initMockupCrop?.(block);  // ⌘드래그 오프셋+섹션 밖 크롭 초기화(로드/생성 보편)
  if (isQA) window.bindQABlockEvents?.(block);   // 체크박스/헤더접기/피드백/ID복사 — admin QA 전용 인터랙션
  const isVector     = block.classList.contains('vector-block');
  const isStep       = block.classList.contains('step-block');
  const isChat       = block.classList.contains('chat-block');
  const isLaurel     = block.classList.contains('laurel-block');
  const isZoom       = block.classList.contains('zoom-block');
  const isGradient   = block.classList.contains('gradient-block');

  // ── 공통: 절대좌표 드래그 (프레임 자유배치 — 모든 블록 타입) ──
  block.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    if (block.classList.contains('editing')) return;
    /* ★오버레이(플로팅) 블록은 이 일반 드래그를 «타입과 무관하게» 비켜간다 — 섹션 경계
       탄성클램프·크로스섹션 재부모가 필요해 전용 드래그(js/overlay-float.js
       bindFloatMoveDrag)가 맡는다. 일반 드래그는 「자기 free-layout 프레임 안에서만
       움직인다」를 전제해서(parentFrame 이 없으면 clamp 도 재부모도 «안 한다») 델타가
       그대로 style.left/top 에 꽂혀 다음 섹션 배경 밑에 깔린다 — 텍스트가 2026-09-15 에
       겪은 P0 그대로다. 도형·에셋으로 넓히면서 그 가드도 «대칭»으로 올린다(2026-09-20).
       ⛔stopPropagation «전»에 return 해야 posEl 에 걸린 전용 리스너까지 버블된다. */
    if (_floatPosElOf(block)?.dataset.overlayBlock === 'true') return;
    if (_getParentFrame(block) && !block.classList.contains('selected')) {
      // text-block 특례: text-frame 부모가 있고 실제 freeLayout frame이 selected면 드래그 허용
      if (isText) {
        const _tf = block.closest('.frame-block[data-text-frame="true"]');
        const _realFrame = _tf?.closest('.frame-block:not([data-text-frame])');
        if (!_realFrame?.classList.contains('selected')) return;
        // 중첩 절대배치 프레임(B) 안의 text-block: B의 mousedown drag handler에 위임
        // stopPropagation 없이 return → 이벤트가 B 요소까지 bubble됨
        if (_realFrame.style.position === 'absolute') return;
        // 드래그 허용 — 진행 (B가 절대배치가 아닌 일반 freeLayout인 경우)
      } else {
        return;
      }
    }
    if (isLabelGroup && e.target.closest('.label-group-add-btn, .label-item-delete-btn')) return;   // 칩 위 끌기는 블럭을 옮긴다(지디 판정) — 칩 클릭·더블클릭은 그 자리 click·dblclick 이 받는다. 시험: tests/dom/label-chip-drag.dom.spec.js

    // shape-block: 부모 frame-block을 이동 대상으로
    // text-block: text-frame(래퍼)이 absolute인 경우 text-frame을 이동 대상으로
    // shape/text가 아닌 블록: block 자체가 absolute여야 함
    let dragEl = block;
    let _lazyFlowTf = null;   // 끌기가 시작되면 세울 흐름 글자 프레임(아래 isText 갈래)
    let _preSampled = false;   // 417행 — B2 세우기 «전»에 시작 표본을 찍었나(아래 _hist 가 또 안 찍게)
    let _offNativeDrag = null;   // #311 — 이 누름 동안 네이티브 dragstart 막개 떼기(아래 등록 · onUp 에서 부름)
    // B2 — 프레임 안 흐름 row(옛 꼴)를 처음 끌 때 그 자리 그대로 세운다. 까닭: drag-utils.js settleRowInFreeFrame 머리말.
    const _settleOldFlowUnit = () => {
      const _row = block.closest('.row');
      const unit = (_row && _row.parentElement?.dataset?.freeLayout === 'true') ? _row
                 : (block.parentElement?.dataset?.freeLayout === 'true' ? block : null);
      if (unit && unit.style.position !== 'absolute') { window.pushHistoryStartSample?.('블록 이동'); _preSampled = true; window.settleRowInFreeFrame?.(unit.parentElement, unit, 'inplace'); }   // 417행 — 흐름→absolute 바꿈 «전» 바이트를 시작 표본으로(⌘Z = 흐름 복귀)
      return (unit && unit.style.position === 'absolute') ? unit : null;
    };
    if (isShape) {
      const ss = block.closest('.frame-block');
      if (!ss || ss.style.position !== 'absolute') return;
      dragEl = ss;
    } else if (isText) {
      const tf = block.closest('.frame-block[data-text-frame="true"]');
      /* ★오버레이(플로팅) 텍스트는 이 일반 드래그(자기 free-layout 프레임 안에서만 움직이는 것)를
         안 쓴다 — 섹션 경계 clamp·크로스섹션 재부모가 필요해서 전용 드래그
         (prop-text-wireup-overlay.js _bindOverlayMoveDrag, tf 에 바인딩)로 넘긴다.
         ⛔stopPropagation 전에 return 해야 그 전용 리스너까지 이벤트가 버블된다 —
           확대블럭이 :383 `if (isZoom) return`로 이 일반 드래그를 비켜가는 것과 같은 패턴
           (2026-09-15, 오버레이를 다른 섹션으로 끌면 배경 밑에 깔리던 버그의 근본 수정). */
      if (tf?.dataset.overlayBlock === 'true') return;
      if (tf && tf.style.position === 'absolute') {
        /* 고른 글자는 중첩 프레임 안에서도 제 글자 프레임을 끈다(S3 B-8 · 앱 비율 0). 옛 갈래는 바깥 프레임(B)에 넘겼는데, B 는 contenteditable 위 누름을 안 받아 아무도 안 끌었다. 고르지 않은 글자는 위 게이트에서 이미 돌아가 B 끌기로 간다. 시험: tests/dom/nested-text-drag.dom.spec.js */
        dragEl = tf;
      } else if (tf && tf.parentElement?.dataset.freeLayout === 'true') {
        /* 말풍선은 자유 프레임에도 흐름 글자 프레임째 들어온다(addSpeechBubbleBlock) ⇒ HTML5 로 끌려 중첩 프레임에서 맨 위로 빠졌다(S6 새 발견 ②). 끌기가 실제 시작될 때 그 자리 그대로 좌표 단위로 세운다(아래 onMove) — 눌렀다 놓기만 하면 저장본을 안 바꾼다. 시험: tests/dom/frame-bubble-drag.dom.spec.js */
        tf.removeAttribute('draggable');
        _lazyFlowTf = tf;
        dragEl = tf;
      } else if (block.style.position !== 'absolute') {
        return; // flow 배치 text-block은 HTML5 DnD에 위임
      }
    } else if (isMockup) {
      // 프레임 자유배치 시 .row wrapper가 absolute — row를 drag 대상으로
      const parentRow = block.closest('.row');
      if (parentRow && parentRow.style.position === 'absolute') {
        dragEl = parentRow;
      } else if (block.style.position !== 'absolute') {
        const _unit = _settleOldFlowUnit();   // B2 — 옛 꼴(흐름 row)이면 그 자리 그대로 세운다
        if (!_unit) return;
        dragEl = _unit;
      }
    } else {
      /* ★확대블럭은 «자기» 이동 드래그를 갖는다(js/blocks/zoom-block.js _bindZoomMoveDrag) —
         섹션을 넘나들며 «새 섹션 기준»으로 좌표를 다시 잡아 dataset.x/y 에 쓴다.
         여기 일반 드래그는 «프레임 자유배치»용이라
           ① 섹션이 바뀌는 걸 모른다(startTop + cdy/scale 만 더한다)
           ② dataset.offsetX/offsetY 라는 «다른 키»에 쓴다
         ⇒ 둘이 같이 돌면 마지막에 쓰는 쪽이 style 을 이겨 dataset 과 갈린다.
         ★그게 ⑲다(지디 실기): dataset.y=114 인데 style.top=960 · 차이 846.
           846 = 화면 델타 338 ÷ 배율 0.4 = 섹션 간 «레이아웃» 거리(= 그 섹션의 offsetTop).
           x 가 맞았던 건 그 드래그가 «세로»여서 x 가 안 움직였기 때문이다 — 우연이다.
         ⛔스티커는 bindBlock 을 아예 안 탄다(bindStickerSelect 전용)라 이 병이 없었다.
           확대블럭은 클릭·선택 때문에 bindBlock 을 타므로 «여기서» 비켜줘야 한다. */
      if (isZoom) return;
      const _settled = block.style.position !== 'absolute' ? _settleOldFlowUnit() : null;   // B2
      if (_settled) dragEl = _settled;
      else if (block.style.position !== 'absolute') return;
    }

    e.stopPropagation();
    const _grabWasSel = block.classList.contains('selected');   // T2-01-DROP — 고른 것을 잡았을 때만 놓은 뒤 여럿 유지
    const startX = e.clientX, startY = e.clientY;
    let   startLeft = parseInt(dragEl.style.left || '0');   // D3 — 폭 100% 글자를 가로로 끌기 시작할 때 한 번 옮긴다
    let   startTop  = parseInt(dragEl.style.top  || '0');
    /* ★D3(2026-10-05 현빈 «자유 이동이 되어야지?» · 지디 ⒜) — 자유 프레임 안 «폭 100%» 글자 프레임(가운데/오른쪽 정렬의 설계 꼴,
       block-factory.js _clampTextFrameWidth)은 아래 클램프가 가로 여유 0 을 줘서 좌우로 0px 움직였다(실앱 실측 · 세로만 됨).
       ⇒ «가로 성분이 처음 생기는 틱»에만 폭을 내용 폭 px 로 바꾸고, 보이는 글자 자리가 그대로이게 left 를 정렬만큼 옮긴다
         (가운데 = (옛폭−새폭)/2 · 오른쪽 = 옛폭−새폭 · 왼쪽 = 0). 세로만 끌면 아무것도 안 바꾼다(끈 글자만 · 한 번만). */
    let _fullWidthTf = (isText && dragEl.dataset?.textFrame === 'true' && dragEl.dataset.width === '100%') ? dragEl : null;

    // freeLayout 다중선택 피어 수집 — shift+클릭으로 선택된 형제 absolute 요소들
    const _parentFrameForMulti = dragEl.parentElement?.closest('.frame-block[data-free-layout]') || null;   // ★D5c(:652) — 부모부터(도형 래퍼는 자신이 free-layout 이라 closest 가 «자기»를 잡아 피어 0 이었다)
    const multiPeers = [];
    if (_parentFrameForMulti) {
      [..._parentFrameForMulti.children].forEach(ch => {
        if (ch === dragEl || ch.style.position !== 'absolute') return;
        const hasSelected = ch.querySelector(
          '.text-block.selected,.asset-block.selected,.shape-block.selected,' +
          '.icon-block.selected,' +
          '.gap-block.selected,.icon-circle-block.selected,.table-block.selected,' +
          '.label-group-block.selected,.graph-block.selected,.canvas-block.selected, .banner02-block.selected, .comparison-block.selected,' +
          '.divider-block.selected, .bridge-block.selected,.grid-block.selected,.infocard-block.selected,.innercard-block.selected,.mockup-block.selected,.vector-block.selected,.step-block.selected,.qa-block.selected'
        );
        if (hasSelected) {
          multiPeers.push({
            el: ch,
            startLeft: parseInt(ch.style.left || '0'),
            startTop:  parseInt(ch.style.top  || '0'),
          });
        }
      });
    }

    // 드래그아웃 감지용 — freeLayout 프레임 밖으로 이동 시 섹션 레벨로 추출
    /* ★D5(2026-10-05 lane-drag) — 기준 부모는 «부모부터» 찾는다(아래 클램프 :765 · T-088 과 같은 까닭).
       dragEl 이 도형 래퍼면 그 자신이 free-layout(makeFrameBlock 기본)이라 closest 가 «자기»를 잡고, 끌어내기 판정이
       래퍼 크기(100×100)+60 으로 서서 옛 꼴 도형을 조금만 끌어도 프레임 밖으로 빠졌다(실앱 실측: (100,75) 끌기 → section-inner). */
    const _dragOutParentFrame   = dragEl.parentElement?.closest('.frame-block[data-free-layout]') || null;
    const _dragOutParentSection = dragEl.closest('.section-block');
    const _inGroup = !!dragEl.parentElement?.closest('.frame-block[data-group="true"]');   // t13B-03(현빈 261119) — 그룹 안에선 끌어서 절대 안 빠진다(빼기는 레이어 패널만)

    let moved = false;
    let draggedOutside = false;    // 프레임 밖 드래그 상태 플래그
    let _dropInsertBefore = null;  // 삽입 기준 element (null=끝에 추가)
    let _out = null;               // 밖에서 커서 아래 있는 다른 프레임과 그 점 — 놓으면 여기로 든다
    let _shiftAxis = null;         // Shift 수직/수평 잠금 축
    /* ★★1020t1d — ★제스처당 ★한 번만 잰다(강제 레이아웃 2회). ⛔onMove 안에서 재면 틱마다 2회가 된다.
       ★여기(mousedown 안 · onMove 밖)가 그 자리다 — `_hist` 가 제스처당 하나인 것과 ★같은 층.
       ★null = 「못 구했다」(퇴화 변환 등) ⇒ 아래에서 ★옛 식(`/ scale`)으로 떨어진다. */
    const _localBasis = measureLocalBasis(dragEl);
    const _hist = window.beginDragHistory?.('블록 이동');
    if (_hist && _preSampled) _hist.sampled = true;   // 417행 — 시작 표본은 세우기 «전»에 이미 찍음
    function onMove(ev) {
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      moved = true;
      /* ★★끌는 ★동안만 ★프레임 자르기를 ★푼다 (현빈 2026-10-10 ㄴ 「자르되 ★끌 때는 ★보인다」).
         ★그리는 쪽은 ★CSS ★한 줄 — `css/editor-blocks.css` `.frame-block:has(> .frame-child-dragging)`.
         ★이름을 ★`dragging` 처럼 ★흔한 전역 낱말로 ★두지 ★않았다(★전역 이름 충돌 교훈 2026-10-06).
         ★★떼는 자리는 ★`onUp` ★첫 줄이다 — ⛔안 떼지면 ★영구히 ★visible 이 되고 ★그건 ★★«고치기 전과 같다»
           (= ★조용한 무효화). ★`dragend` 도 ★onUp 에 ★묶여 있어 ★그 길로도 ★떼진다.
         ★_dragOutParentFrame 가 ★없으면(=자유배치 프레임 안이 아니면) ★걸 ★필요가 없다. */
      if (_dragOutParentFrame) dragEl.classList.add('frame-child-dragging');
      const scaler = document.getElementById('canvas-scaler');
      const scale = scaler ? parseFloat(scaler.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1) : 1;
      /* ★★1020t1d — 화면 Δ → ★로컬 Δ. ★조상 프레임에 flip/rotate 가 걸렸으면 ★그 역을 거친다.
         ★기저는 ★제스처 시작에 ★한 번 쟀다(_localBasis). ★못 구했으면 ★옛 식 그대로(`/ scale`) — ★무회귀.
         ★변환이 없으면 기저가 `ex=[scale,0] ey=[0,scale]` 이라 ★결과가 `/ scale` 과 ★한 픽셀도 다르지 않다
           (실측: h=1·5·25·100 에서 기저 전부 0.4 · 줌 40% 에서 제안식 = [150,100] = 지금식). */
      const _toLocal = (sx, sy) => localDeltaFromBasis(_localBasis, sx, sy) || { dx: sx / scale, dy: sy / scale };
      /* ★«시작 상태»를 여기서 1회 찍는다 — 끝 상태는 onUp 의 pushHistory. 드래그는 «양쪽 끝»을
         다 남겨야 삽입(push-before) 뒤 첫 드래그에서 ⌘Z 가 삽입까지 먹지 않는다(js/drag-history.js). */
      { const _h = _toLocal(dx, dy); _hist?.arm(_h.dx, _h.dy); }
      if (_lazyFlowTf) { const _at = _settleFlowTextFrame(_lazyFlowTf, block); startLeft = _at.left; startTop = _at.top; _lazyFlowTf = null; }   // ⛔arm «뒤» — 시작 표본에 흐름 꼴이 담겨야 ⌘Z 가 처음 꼴로 돌아간다

      // Shift 수직/수평 이동 제한
      if (!ev.shiftKey) { _shiftAxis = null; }
      if (ev.shiftKey && !_shiftAxis && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        _shiftAxis = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
      }
      const cdx = (ev.shiftKey && _shiftAxis === 'v') ? 0 : dx;
      const cdy = (ev.shiftKey && _shiftAxis === 'h') ? 0 : dy;

      if (_fullWidthTf && cdx !== 0) { startLeft += _fitFullWidthTextFrame(_fullWidthTf); _fullWidthTf = null; }   // D3
      const _d = _toLocal(cdx, cdy);   // ★1020t1d — 위 머리말
      const rawLeft = Math.round(startLeft + _d.dx);
      const rawTop  = Math.round(startTop  + _d.dy);

      // 드래그아웃 감지 (단일 선택 + 다중선택 없을 때만)
      // 커서 화면 좌표 대신 요소 중심의 캔버스 좌표로 판단 — scale 오탐 방지
      if (_dragOutParentFrame && _dragOutParentSection && multiPeers.length === 0 && !_inGroup) {
        const DRAGOUT_MARGIN = 60; // 캔버스 px — 의도치 않은 drag-out 방지
        const elW  = dragEl.offsetWidth, elH = dragEl.offsetHeight;
        const elCX = rawLeft + elW / 2;
        const elCY = rawTop  + elH / 2;
        const fw   = _dragOutParentFrame.offsetWidth;
        const fh   = _dragOutParentFrame.offsetHeight;
        /* 프레임보다 큰 자식은 중심이 처음부터 프레임 끝에 있어(조커 860 ⊂ 프레임 450) 40px 만 끌어도 빠져 섹션 흐름에 놓였다 — 화면에선 손과 반대로 튄다(S3 B-9).
           넘친 만큼 여유를 더한다. 프레임보다 작은 자식은 전과 같다. */
        const mX = DRAGOUT_MARGIN + Math.max(0, elW - fw) / 2;
        const mY = DRAGOUT_MARGIN + Math.max(0, elH - fh) / 2;
        /* 큰 블럭은 윗부분을 잡으면 커서가 프레임 안인데도 중심이 먼저 넘어가 섹션으로 빠졌다(S6 새 발견 ③) ⇒ 커서도 프레임 밖이어야 뺀다. 화면 좌표끼리 견주므로 배율 오탐이 없다. 시험: tests/dom/big-block-dragout.dom.spec.js */
        const _cursorOut = () => { const r = _dragOutParentFrame.getBoundingClientRect(); return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom; };
        const outside = (elCX < -mX || elCX > fw + mX ||
                         elCY < -mY || elCY > fh + mY) && _cursorOut();
        /* ★176(미카사 · 지디 261129) — 부모 «안» 형제 프레임 위도 «그 프레임으로 놓기»다(FREE-FRAME-SIBLING-DROP-A-01 · 프레임 자식 끌기 _bindAbsCellDrag 와 같은 판정 _frameOutsideParentAt).
           옛: 이 일반 블록 길은 부모 밖일 때만 다른 프레임을 봐서 R 안 형제 B 위에 놓아도 R 그대로 · 들어감 표시 0. 그룹 안·여럿 끌기는 종전 그대로. */
        /* ★열차 예비 판 전수 ⑸⑹(대성 bisect · 지디 261130) — 296 이 연 «부모 밖 = 조상도 받는 자리»가 이 «문턱 안»(!outside) 갈래까지 들어와,
           끌어내기 문턱(DRAGOUT_MARGIN) 안 끌기를 조상(할아버지)이 받아 갔다(group-box-grow BN · nested-text-drag 중첩 에셋 음성) ⇒ 여기선 조상 뺌(296 전 그대로) ·
           문턱을 넘은 끌기(outside → _trackOutFrame)와 프레임 자식 끌기의 놓기(_bindAbsCellDrag)는 296 그대로 조상도 받는다. */
        const _sib = !outside && !_inGroup && !multiPeers.length && _frameOutsideParentAt(ev, dragEl, _dragOutParentFrame, false);
        if (outside || _sib) {
          draggedOutside = true;
          hideGuides();
          _out = _trackOutFrame(_out, ev, dragEl, _dragOutParentSection);
          // 삽입 기준 element를 closure 변수에 저장 (indicator 消失에 무관하게 유지)
          _dropInsertBefore = _drawOutCue(_out, ev, _dragOutParentSection);
          return;
        } else if (draggedOutside) {
          draggedOutside = false;
          _out = _trackOutFrame(_out);
          _dropInsertBefore = null;
          clearDropIndicators();
        }
      }

      // 스마트 가이드 스냅 (단일 선택일 때만 — 다중선택 시 스냅 생략)
      const parentFrame = dragEl.parentElement?.closest('.frame-block[data-free-layout]') || null;   // ★D5 — 스냅·가이드도 «실제 부모 프레임» 기준(위 끌어내기와 같은 까닭)
      let newLeft = rawLeft, newTop = rawTop;
      if (parentFrame && multiPeers.length === 0) {
        const snapped = snapPosition(rawLeft, rawTop, dragEl, parentFrame, scale);
        newLeft = snapped.left;
        newTop  = snapped.top;
      }

      /* ★T-088(2026-09-22) — 「프레임 안에서만 움직인다」를 «실제로» 지킨다.
         이 드래그의 전제는 바로 위 「오버레이(플로팅) 블록은 이 일반 드래그를 비켜간다」
         주석이 이미 적어 뒀다 — 「일반 드래그는 자기 free-layout 프레임 «안»에서만
         움직인다(parentFrame 이 없으면 clamp 도 재부모도 안 한다)」.
         그런데 «있을 때»의 clamp 가 코드에 없었다. .frame-block 은 overflow:hidden
         (css/editor-blocks.css:11) 이고, 프레임은 자식을 옮겨도 커지지 않는다
         (_resizeFrameToFitChildren = 의도된 no-op) ⇒ 자식을 밑변 너머로 끌면 그 블록은
         «화면에서 사라진다». 끌어내기(drag-out)는 중심이 프레임 밖 DRAGOUT_MARGIN(60px)을
         넘어야 발동하므로, 그 사이에 «사라지기만 하고 빠져나오지도 않는» 띠가 생긴다.
         실측(2026-09-22 · 포트 9635 · 줌 100% · 진짜 입력 주입):
           그룹(314px) 안 제목(166px)을 한 칸 끌어내림 → style.top 148→288 ·
           rect 472~638 (그룹 밑변 498 을 140px, 섹션 밑변 598 까지 넘음) ·
           가운데 elementFromPoint = gap-block(= 안 잡힌다) · innerText 는 그대로 남음
           = DOM 소실(⑴)도 좌표만의 탈출(⑶)도 아니고 «프레임이 잘라 먹은 것»(⑵).
         ⚠️clamp 는 반드시 «끌어내기 판정 뒤»다 — 먼저 죄면 중심이 프레임을 못 넘어
           drag-out 이 영영 안 난다(= 그룹에서 빼낼 길이 사라진다).
         ★기준 부모는 «부모부터» 찾는다 — dragEl 자신이 free-layout 프레임일 수 있어서다
           (도형 래퍼는 makeFrameBlock 기본값이라 data-free-layout 을 갖는다).
           위 parentFrame 은 closest 라 그 경우 «자기 자신»이 잡혀 maxL/maxT=0 → 도형이
           (0,0) 에 못 박힌다. 형제 경로(bindFrameDropZone 의 「absolute 셀 프레임 mousemove
           드래그」, `const parentFreeFrame = ss.parentElement?.closest(…)`)도 parentElement
           부터 찾고 거기서 clamp 한다 — 같은 식으로 맞춘다. */
      /* ══ ★★죔의 ★역사 — ★이 자리에서 ★세 번 ★바뀌었다. ★다음 사람이 ★네 번째로 ★되돌리기 전에 ★읽어라 ══
         ★T-088(2026-09-22) : ★죔을 ★★«무조건» 걸었다. 까닭 = ★프레임이 ★자르고(그때 overflow:hidden) ★안 커져서
            ★자식을 ★밑변 너머로 끌면 ★★화면에서 ★사라졌다(실측: 그룹 120 안 제목이 top:148 → ★안 보이고 값만 남음).
         ★2026-10-09       : ★죔을 ★«정말 자르는 프레임»일 때만 — 까닭 = ★기본이 ★visible 이 돼 ★전제가 죽었다.
            ★실측(앱 9430 · 진짜 마우스): ★오른쪽 170px 끌어도 ★`style.left` 가 ★★378px 에 ★물려 ★안 움직였다
            (프레임 716 − 자식 338) · ★음성대조로 ★왼쪽 150px 은 ★378→228 로 ★정확히 움직였다 ⇒ ★죔이었다.
         ★★2026-10-10(여기) : ★★«끌는 ★동안»에는 ★★아무도 ★죄지 ★않는다. ★죔은 ★★«놓는 ★순간»으로 ★옮겼다.
            ⇒ ★★10-09 의 ★물림이 ★안 나고(끌 때 자유) · ★T-088·09-28 의 ★사라짐도 ★안 난다(놓을 때 되돌림).
            ★옮긴 자리 = ★이 함수 아래 ★`onUp` 의 ★`if (moved)` 갈래 ★한 곳 · ★술어 ★`frameClampsDrag(el, 'drop')`.
         ★★⛔여기에 ★다시 ★죔을 ★넣지 ★마라 — ★넣으면 ★10-09 가 ★부활하고,
            ★`tests/unit/frame-clips-predicate.test.mjs` 의 ⒝ 칸이 ★그것을 ★잡는다. */

      dragEl.style.left = `${newLeft}px`;
      dragEl.style.top  = `${newTop}px`;

      if (parentFrame && multiPeers.length === 0) showGuides(dragEl, parentFrame, scale);
      dragEl.dataset.offsetX = String(newLeft);
      dragEl.dataset.offsetY = String(newTop);

      // 다중선택 피어 동시 이동
      /* ★★1020t1d-⒞ — 피어도 ★같은 로컬 Δ 를 쓴다. ⛔`cdx / scale` 을 ★다시 세지 ★마라.
         ★피어는 ★dragEl 과 ★같은 프레임의 ★형제다(위 :786 `[..._parentFrameForMulti.children]`)
           ⇒ ★조상까지의 변환이 ★같으니 ★기저도 ★같다. 그래서 ★위에서 이미 구한 `_d` 를 ★그대로 쓴다
           (★둘째 명부를 만들면 조용히 갈린다 — 2026-09-30 교훈).
         ★실측(c97ee65c · 줌 40% · 화면 (+60,+40) 끌기 · 피어 1): ★고치기 전 ★피어 화면Δ 가
           flipH [−60,+40] · flipV [+60,−40] · 둘다 [−60,−40] · rot90 [−40,+60] = ★반대 4칸이었다.
           ★끄는 놈은 ⒜⒝ 가 고쳐 [+60,+40] 로 맞는데 ★피어만 ★거꾸로 날아가 ★선택이 찢어졌다. */
      const scaledDx = Math.round(_d.dx);
      const scaledDy = Math.round(_d.dy);
      multiPeers.forEach(peer => {
        const pLeft = peer.startLeft + scaledDx;
        const pTop  = peer.startTop  + scaledDy;
        peer.el.style.left = `${pLeft}px`;
        peer.el.style.top  = `${pTop}px`;
        peer.el.dataset.offsetX = String(pLeft);
        peer.el.dataset.offsetY = String(pTop);
      });

      window.scheduleAutoSave?.();
      // prop 패널 X/Y 실시간 갱신 (패널이 열려있을 때)
      const xNum = document.getElementById('txt-x-number') || document.getElementById('lg-x-number');
      const yNum = document.getElementById('txt-y-number') || document.getElementById('lg-y-number');
      if (xNum) xNum.value = newLeft;
      if (yNum) yNum.value = newTop;
    }
    function onUp(upEv) {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('dragend', onUp);
      _offNativeDrag?.(); _offNativeDrag = null;   // #311 — 누름 동안 막은 네이티브 dragstart 풂
      /* ★★★맨 앞에서 ★떼낸다 — ★아래에 ★갈래가 여럿이라 ★뒤에 두면 ★어떤 길이 ★빠뜨린다.
         ★남으면 ★그 프레임은 ★영구 `overflow: visible` = ★현빈 10-10 이 ★조용히 ★되돌아간다.
         ★지키는 자: tests/dom/frame-clip-drag.dom.spec.js 「놓으면 표식이 떼진다」(돌연변이로 세웠다). */
      dragEl.classList.remove('frame-child-dragging');
      if (_lazyFlowTf) _lazyFlowTf.setAttribute('draggable', 'true');   // 끌지 않았다 — 누르기 전 그대로
      hideGuides();

      if (moved && draggedOutside && _out?.free) { _placeInFreeFrame(dragEl, _out); draggedOutside = false; }   // 끌어내기가 아니라 그 프레임 안에 놓기 ⇒ 아래 if (moved) 의 죔·히스토리를 탄다

      // 드래그아웃: freeLayout 프레임 밖에서 마우스업 → 섹션 레벨로 추출
      if (moved && draggedOutside && _dragOutParentFrame && _dragOutParentSection) {
        /* ⛔여기서 또 찍지 «않는다» — onMove 첫 틱이 이미 이 제스처의 «시작»을 찍었다.
           (예전엔 이 줄이 추출 «전»을 찍는 유일한 표본이라 필요했다. 지금 다시 찍으면
            한 제스처가 항목 둘이 되어 ⌘Z 를 두 번 눌러야 원위치가 된다.)
           끝 표본은 아래 재바인딩이 끝난 뒤 한 번 찍는다. */
        _trackOutFrame(_out);
        const inner = _out?.frame || _dragOutParentSection.querySelector('.section-inner');
        clearDropIndicators();

        // 절대 위치 스타일 초기화
        restoreFlowFillWidth(dragEl);   // 101 — 넣을 때 맞춘 폭 그대로면 원래 폭(100%)으로
        dragEl.style.position = '';
        dragEl.style.left = '';
        dragEl.style.top = '';
        delete dragEl.dataset.offsetX;
        delete dragEl.dataset.offsetY;

        // _dropInsertBefore: onMove에서 저장한 삽입 기준 element (null=끝에 추가)
        const ref = _dropInsertBefore && _dropInsertBefore.parentNode === inner
          ? _dropInsertBefore : null;
        if (ref) inner.insertBefore(dragEl, ref);
        else inner.appendChild(dragEl);

        // flow 요소로 재바인딩 — 배치모드 전환(absolute→flow)마다 draggable 재동기화가 필요하다.
        // 기존엔 .text-block 자식만 «bindBlock 전체 재호출»로 다시 묶어(리스너 중복 부착 위험,
        // pushHistory 2회 등) 텍스트만 됐고, 텍스트 외 타입(에셋·아이콘·표·mockup의 row·shape의
        // 프레임)은 재바인딩 자체가 없어 dragstart가 영원히 안 나 "드래그 불가"였다 —
        // bindPlacementDrag/_bindFrameOwnDrag(SSOT, 리스너 1회 가드)로 전 타입을 통일한다.
        if (dragEl.dataset.textFrame === 'true') {
          // 텍스트프레임: 래퍼 자신이 flow 단위(bindBlock의 dragTarget 규칙과 동일) — 대표 text-block으로 재바인딩
          const tb = dragEl.querySelector('.text-block');
          if (tb) bindPlacementDrag(dragEl, tb);
        } else if (dragEl.classList.contains('frame-block')) {
          // shape-frame 등: 프레임 자체 드래그는 bindFrameDropZone 쪽 별도 관례
          // (선택 상태일 때만 드래그) — 그 SSOT(_bindFrameOwnDrag)를 재사용한다.
          _bindFrameOwnDrag(dragEl);
        } else if (dragEl.classList.contains('row')) {
          // mockup 등 이미 .row인 경우: 대표 자식으로 재바인딩
          const rep = dragEl.firstElementChild;
          if (rep) bindPlacementDrag(dragEl, rep);
        } else {
          // 맨몸 절대배치 블록(에셋·아이콘·표 등): 정상 플로우 블록과 동일하게
          // .row[data-layout=stack]로 감싼다(makeAssetBlock 등 삽입 함수와 동일 구조,
          // block-factory.js:111 관례) — 그래야 ⌘[/⌘] 이동 단위(closest('.row'))도 맞는다.
          // ★DOM 변환은 shape-frame.js toFlowUnit(SSOT) — 로드 정규화(도형 래퍼 침입 블록 꺼내기)와 같은 규칙.
          const row = toFlowUnit(dragEl);
          bindPlacementDrag(row, dragEl);
        }
        window.syncAutoGridWidth?.(dragEl);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth — ⛔pushHistory «앞»(끝 표본에 담기게)
        window.__gdTextTone?.syncFrameTextTone?.(dragEl);   // FRAME-TEXT-AUTO-TONE ⓑ — 프레임 밖으로 끌어 꺼낸 글(마우스 끌기 · HTML5 끌기는 canvas-contrast.js dragend) · pushHistory «앞»

        window.buildLayerPanel?.();
        window.pushHistory?.();   // ★끝 상태(추출 완료) — 시작 상태는 onMove 첫 틱이 찍었다
        return;
      }

      if (moved) {
        /* ★★★놓을 때 ★안으로 ★되돌린다 (현빈 ㄴ ＋ 지디 2026-10-10 · T-088·09-28 의 ★지키는 자리).
           ★★여기가 ★«끌어내기»(위 갈래 · return 했다) ★다음이라 ★★«프레임 안에 ★머문» 제스처만 온다.
           ★★불변식: ★놓은 뒤 ★그 자식의 사각형이 ★★프레임 사각형에 ★★완전히 든다.
           ★★⛔멀쩡한 것을 ★움직이지 ★않는다 — `clampChildIntoFrame` 은 ★이미 안이면 ★같은 값을 돌려준다
             (★그 음성대조가 ★검사에 있다). ★다중선택 ★피어도 ★같이 ★되돌린다(안 하면 ★한 쪽만 들어간다). */
        const _dropParent = dragEl.parentElement?.closest('.frame-block[data-free-layout]') || null;
        if (_dropParent && frameClampsDrag(_dropParent, 'drop')) {
          const _pad = framePadding(_dropParent);
          const _snap = (el) => {
            if (!el || el.style.position !== 'absolute') return;
            const c = clampChildIntoFrame(
              parseFloat(el.style.left) || 0, parseFloat(el.style.top) || 0,
              el.offsetWidth, el.offsetHeight,
              _dropParent.offsetWidth, _dropParent.offsetHeight, _pad);
            el.style.left = `${c.left}px`;
            el.style.top  = `${c.top}px`;
            el.dataset.offsetX = String(c.left);
            el.dataset.offsetY = String(c.top);
          };
          _snap(dragEl);
          multiPeers.forEach(p => _snap(p.el));
        }
        _resizeFrameToFitChildren(dragEl);
        multiPeers.forEach(p => _resizeFrameToFitChildren(p.el));
        growGroupToFitChildren(dragEl);   // t13B-03 R1 — 그룹 상자는 자식을 따라 늘어난다(피어는 같은 부모라 한 번에 잰다) · ⛔pushHistory «앞»(한 제스처 한 칸)
        window.pushHistory?.();
        if (multiPeers.length && _grabWasSel && upEv?.type === 'mouseup') {
          _afterDropClick(dragEl, upEv, multiPeers, null);
          window.showFreeLayoutMultiSelPanel?.();   // 여럿 패널의 X·Y·간격을 옮긴 자리로(전엔 좁히는 click 이 패널을 다시 그렸다)
        }   // T2-01-DROP — 놓은 뒤 click 이 하나로 좁히지 않게(누를 때 안 좁혔으니 다시 고를 것 없음)
      }
    }
    /* #311 T6-15717-08(실앱 Electron 43.8.6/Chrome 150 · dpr 2 · 미카사 계측 t311-instr) — 이 누름은 «우리 끌기»(mousemove)가 맡았다.
       잔 걸음(1px)이면 브라우저 HTML5 끌기 문턱(기기 px)이 우리 문턱(3 화면 px) «앞»에서 넘어가 바깥 row(슬라이드 블럭 줄 · draggable)의 dragstart 가 안 막힌 채 서고
       → 브라우저 끌기가 mousemove·mouseup 을 삼켜 우리 끌기가 moved 0 으로 dragend 에 끝남(STUCK Δ0) · 큰 걸음은 우리가 먼저 서서 row dragstart 가 막혔다(MOVED)
       ⇒ 이 누름 동안 네이티브 dragstart 를 캡처에서 막음(onUp 에서 걷음) = 문턱 차례와 무관하게 큰 걸음 꼴 그대로 · HTML5 위임 갈래(위 return)는 여기 안 옴 */
    const _noNativeDrag = (ev) => ev.preventDefault();
    document.addEventListener('dragstart', _noNativeDrag, true);
    _offNativeDrag = () => document.removeEventListener('dragstart', _noNativeDrag, true);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.addEventListener('dragend', onUp);
  });

  if (isShape) {
    // 붙여넣기·⌘D·재로드로 id 가 바뀐 사본의 그라데이션 짝을 다시 잇는다(0919 QA)
    try { window.relinkShapeGradient?.(block); } catch (_) {}
    /* ★327⑤ 둥근 사각형 — 사본·다시 연 것의 svg 는 새 요소라 크기 감시가 없다 ⇒ 붙은 뒤(레이아웃 뒤) 한 번 다시 그려 감시를 붙인다 · 다른 도형은 손 0 */
    if (block.dataset.shapeRadius != null || block.dataset.shapeRadiusTl != null) requestAnimationFrame(() => { if (block.isConnected) window.refreshShapeInnerSVG?.(block); });
    /* ★207행 BLOCK-CONVERT ⓐ ③(현빈 GO 261123 · Figma 실측 07) — 이미지 파일을 도형 위에 놓으면 «도형 그대로 + 새 이미지(에셋) 블럭»(칠을 바꾸지 않는다).
       새 블럭 자리 = 도형을 고른 채 addAssetBlock(고른 것 바로 뒤 · 같은 부모) · 그림 = loadImageToAsset(에셋 위 놓기와 같은 길). shortcut: 놓은 «점» 좌표엔 안 둔다 — 필요하면 그때. */
    if (!block._shapeFileDropBound) {
      block._shapeFileDropBound = true;
      block.addEventListener('dragover', e => {
        if (!e.dataTransfer?.types?.includes('Files')) return;
        e.preventDefault(); e.stopPropagation();
      });
      block.addEventListener('drop', e => {
        if (!e.dataTransfer?.types?.includes('Files')) return;
        e.preventDefault(); e.stopPropagation();
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) { window.showToast?.('이미지 파일만 놓을 수 있습니다.'); return; }
        selectShapeBlock(block);
        const before = new Set(document.querySelectorAll('.asset-block'));
        window.addAssetBlock?.('standard');
        const ab = [...document.querySelectorAll('.asset-block')].find(x => !before.has(x));
        if (ab) window.loadImageToAsset?.(ab, file);
      });
    }
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      const ss = block.closest('.frame-block');
      const layerItem = ss?._layerItem || block._layerItem;
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      // shape-block은 프레임 선택 단계를 건너뛰고 직접 선택 (핸들 즉시 표시)
      selectShapeBlock(block);
    });

    /* 4코너 리사이즈 핸들 생성 (중복 방지)
       ★2026-09-21 — 「자식이 없다」만으로는 모자란다. 선택 중이면 손잡이가 고정층으로 «탈출»해
         있어(js/overlay-handles.js 손잡이 탈출층) 이 자리에서는 안 보인다 ⇒ 이 블럭을 다시
         bind 하면 두 번째 벌이 생기고, 선택이 풀릴 때 탈출분이 집으로 돌아와 8개가 된다.
         표식은 DOM 속성이 아니라 JS 속성이다 — 저장·복제·직렬화에 안 실린다(복제본은 정상 생성). */
    if (!block.querySelector('.shape-handle') && !block.__handlesEscaped) {
      ['nw', 'ne', 'sw', 'se'].forEach(dir => {
        const h = document.createElement('div');
        h.className = `shape-handle ${dir}`;
        h.dataset.dir = dir;
        block.appendChild(h);
      });
    }

    // 핸들 mousedown → 리사이즈
    /* ★익명 화살표로 두지 «않는다» — tests/unit/_slice-block.js 가 최상위 이름으로만 구간을
       떠낼 수 있어서, 인라인이면 행동 테스트가 아예 «안 붙는다». 형제들(_onHandleMouseDown 등)과
       같은 꼴로 올린다. 캡처하는 것은 block 하나뿐이라 기계적 이동이다. */
    block.querySelectorAll('.shape-handle').forEach(handle => {
      handle.addEventListener('mousedown', e => _onShapeHandleMouseDown(e, block, handle.dataset.dir));
    });

    // HTML5 drag fall-through → 일반 블록과 동일한 DnD 파이프라인 사용
  }

  if (isJoker) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(block.closest('.section-block'));
      window.highlightBlock(block, block._layerItem);
      window.showJokerProperties?.(block);
    });

    // 서브섹션 내 absolute 조커: 드래그로 left/top 조절
    block.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      if (block.style.position !== 'absolute') return;
      e.stopPropagation();
      // preventDefault 사용 금지 — click 이벤트가 억제됨
      const startX = e.clientX;
      const startY = e.clientY;
      const startLeft = parseInt(block.style.left || '0');
      const startTop  = parseInt(block.style.top  || '0');
      let moved = false;
      let _shiftAxis2 = null;
      /* ★★1020t1d-⒞ — ★제스처당 ★한 번만 잰다(강제 레이아웃 2회). ⛔onMove 안에서 재면 틱마다 2회다.
         ★여기(mousedown 안 · onMove 밖)가 그 자리다 — ★위 일반 블록 끌기(:826)와 ★같은 층·같은 꼴.
         ★조커는 ★프레임 ★직속 absolute 자식이다(block-factory.js:1636~1641 addJokerBlock)
           ⇒ ★그 프레임에 flip/rotate 가 걸리면 ★left/top 이 ★로컬 좌표라 ★화면만 반대로 간다.
         ★실측(c97ee65c · 줌 40% · 화면 (+60,+40) 끌기): ★모델Δ 가 ★다섯 꼴 ★전부 [150,100] 이고
           화면Δ 가 flipH [−60,+40] · flipV [+60,−40] · 둘다 [−60,−40] · rot90 [−40,+60] = ★반대 4칸.
         ★null = 「못 구했다」 ⇒ 아래에서 ★옛 식(`/ scale`)으로 떨어진다(★무회귀). */
      const _jokerBasis = measureLocalBasis(block);
      const _hist = window.beginDragHistory?.('블록 이동');

      function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
        moved = true;
        // 캔버스 스케일 보정
        const scaler = document.getElementById('canvas-scaler');
        const scale = scaler ? parseFloat(scaler.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1) : 1;
        /* ★«시작 상태»를 여기서 1회 찍는다 — 끝 상태는 onUp 의 pushHistory. 드래그는 «양쪽 끝»을
           다 남겨야 삽입(push-before) 뒤 첫 드래그에서 ⌘Z 가 삽입까지 먹지 않는다(js/drag-history.js). */
        /* ★★1020t1d-⒞ — 화면 Δ → ★로컬 Δ. ★기저는 ★제스처 시작에 ★한 번 쟀다(_jokerBasis).
           ★못 구했으면 ★옛 식 그대로(`/ scale`) — ★무회귀. ★변환이 없으면 기저가 `ex=[s,0] ey=[0,s]` 라
             ★결과가 `/ scale` 과 ★한 픽셀도 다르지 않다(그 불변식은 단위검사 ⑴ 이 잠근다). */
        const _toLocalJ = (sx, sy) => localDeltaFromBasis(_jokerBasis, sx, sy) || { dx: sx / scale, dy: sy / scale };
        { const _h = _toLocalJ(dx, dy); _hist?.arm(_h.dx, _h.dy); }
        // Shift 수직/수평 이동 제한
        if (!ev.shiftKey) { _shiftAxis2 = null; }
        if (ev.shiftKey && !_shiftAxis2 && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
          _shiftAxis2 = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
        }
        const cdx = (ev.shiftKey && _shiftAxis2 === 'v') ? 0 : dx;
        const cdy = (ev.shiftKey && _shiftAxis2 === 'h') ? 0 : dy;
        const _dj = _toLocalJ(cdx, cdy);
        const newLeft = Math.round(startLeft + _dj.dx);
        const newTop  = Math.round(startTop  + _dj.dy);
        block.style.left = `${newLeft}px`;
        block.style.top  = `${newTop}px`;
        block.dataset.offsetX = String(newLeft);
        block.dataset.offsetY = String(newTop);
        window.scheduleAutoSave?.();
        // 프로퍼티 패널 실시간 업데이트
        const xNum = document.getElementById('joker-x-number');
        const yNum = document.getElementById('joker-y-number');
        if (xNum) xNum.value = newLeft;
        if (yNum) yNum.value = newTop;
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        document.removeEventListener('dragend', onUp);
        if (moved) { _resizeFrameToFitChildren(block); growGroupToFitChildren(block); window.pushHistory?.(); }   // t13B-03 R1
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      document.addEventListener('dragend', onUp);
    });

    bindPlacementDrag(_unitRow(block) || block, block);   // 스택(흐름)이 된 조커는 위 좌표 끌기를 안 탄다 — 안 걸면 그릇 프레임이 대신 끌렸다
    return; // 편집 불가 — 이벤트 바인딩 여기서 종료
  }

  // ★W2D-08 — 글자 편집 «편집 전» 값(평문 + HTML + 자리표시·blank 플래그). 진입 때 기억하고 _endTextEdit 끝에서 맞댄다.
  //   HTML 도 보는 까닭: ⌘U 처럼 스스로 push 하지 않는 «서식만» 바뀐 편집도 끝 표본을 남겨야 한다.
  //   플래그도 보는 까닭: data-blank 승격(글자는 같아도 상태가 바뀜)도 편집이다.
  function _textEditSnap(el, block) {
    return {
      text: el.textContent,
      html: el.innerHTML,
      flags: (el.dataset.isPlaceholder || '') + '|' + (el.dataset.blank || '') + '|' + (block.dataset.blank || ''),
    };
  }
  // ── 텍스트 편집 이벤트 바인딩 헬퍼 (최초 1회) ──
  function _bindTextEditEl(el, block) {
    if (el._editBound) return;
    el._editBound = true;
    // input → 타이핑 즉시 placeholder 해제
    el.addEventListener('input', () => {
      if (el.dataset.isPlaceholder === 'true' && el.textContent.trim() !== '') {
        delete el.dataset.isPlaceholder;
      }
      // blank(의도적 빈 줄) 블록에 실제 글자를 입력하면 일반 블록으로 승격
      // → 이후 비우면 다시 placeholder 복원되는 정상 동작으로 돌아간다.
      if (el.textContent.trim() !== '') {
        if (el.dataset.blank === 'true') delete el.dataset.blank;
        if (block.dataset.blank === 'true') delete block.dataset.blank;
      }
    });
    // blur → 편집 종료 (외부 클릭, 포커스 이탈 시)
    /* ★「패널로 가는 blur」(숫자·색코드·select 처럼 포커스를 가져가는 패널 칸)면 편집을 끝내지 «않고» 세운다 —
       판정은 _text-selection.js isBlurIntoPanel 한 곳(그리드 줄 blur 와 같은 술어). 바깥을 누르면 그때 끝난다. */
    el.addEventListener('blur', (ev) => {
      if (isBlurIntoPanel(ev)) { parkEditing(el, _endTextEdit); return; }
      _endTextEdit();
    });
    function _endTextEdit() {
      block.classList.remove('editing');
      el.setAttribute('contenteditable', 'false');
      // 빈 텍스트면 placeholder 복원 — 단 의도적 빈 줄(data-blank)이면 복원 skip
      const ph = el.dataset.placeholder;
      let blank = el.dataset.blank === 'true' || block.dataset.blank === 'true';
      // (EMPTY) 사용자가 편집 진입 후 "실제로 Enter를 눌러" 만든 빈 줄(<br>/빈 div 등)만
      // placeholder로 덮지 말고 data-blank='true'로 승격(보존)한다.
      // _userPressedEnter 게이트: Chromium은 텍스트 전부삭제 시에도 leftover <br>을 남겨
      // isVisuallyBlankButHasBreaks가 true가 되는데, 그 경우(Enter 안 누름) 승격하면
      // "내용 다 지우고 blur"한 일반 블록이 data-blank로 고착돼 placeholder가 영영 복원 안 됨(회귀).
      // → has-breaks AND _userPressedEnter===true 일 때만 승격. 그 외엔 아래 placeholder 복원.
      if (!blank && el._userPressedEnter === true && (window.isVisuallyBlankButHasBreaks?.(el))) {
        el.dataset.blank = 'true';
        block.dataset.blank = 'true';
        delete el.dataset.isPlaceholder;
        blank = true;
        window.scheduleAutoSave?.();
      }
      if (ph && el.textContent.trim() === '' && !blank) {
        // tb-bullet: ul placeholder는 <li>로 감싸서 복원해야 list-style이 유지됨
        /* SEC-MALICIOUS-PROJECT-FILE-SANDBOX-01 ② — placeholder 는 «글자»다: innerHTML 로 넣으면 프로젝트 파일의 인코딩된 <img onerror> 가 열기만으로 실행된다(재현 tests/dom/sec-malicious-project-open X1·X2). 기본 placeholder 는 전부 평문이라 표시 무변. */
        if (el.classList.contains('tb-bullet')) {
          const _li = document.createElement('li');
          _li.textContent = ph;
          el.replaceChildren(_li);
        } else {
          el.textContent = ph;
        }
        el.dataset.isPlaceholder = 'true';
      } else if (el.textContent.trim() !== '' && el.textContent.trim() !== (el.dataset.placeholder || '').trim()) {
        // placeholder 문구와 동일하면(더블클릭 전체선택 후 무입력 blur 등) isPlaceholder 유지 — 안내문구가 본문으로 굳는 지뢰 방지
        delete el.dataset.isPlaceholder;
      }
      // ★W2D-08 «끝 표본» — 편집이 무언가를 바꿨으면 «끝 상태»를 여기서 한 번 찍는다.
      //   시작 표본은 진입(dblclick · _enterTextEditMode)의 pushHistory 가 이미 찍었다 ⇒ js/CLAUDE.md 양쪽 끝 규약의 «끝» 쪽.
      //   ⛔되돌린 뒤 push 하고 다시 적용하지 마라(그리드 _gridBeginEdit 꼴): 텍스트 블럭은 진실이 DOM 이고 시작 표본이
      //     이미 있어 그 push 는 무변화 차단에 먹히고 끝 표본은 여전히 0 이 된다(S3-W2D08-FIX 플래너).
      //   자리: 자리표시 복원 · data-blank 승격 «뒤»(최종 상태를 비교·찍는다) · .editing 제거 «뒤»(_captureSelection 이 null 이 되지 않게).
      //   읽자마자 지운다 — parkEditing 등으로 _endTextEdit 가 두 번 불려도 두 번째는 0 이다.
      const _before = el._textEditBefore;
      el._textEditBefore = null;
      if (_before) {
        const _after = _textEditSnap(el, block);
        if (_before.text !== _after.text || _before.html !== _after.html || _before.flags !== _after.flags) {
          window.pushHistory?.('글자 편집');
        }
      }
    }
    // (EMPTY) Enter(또는 시각적 빈 줄을 만드는 입력) 감지 → 의도적 빈 줄 신호.
    // 이 신호가 켜진 채 blur 시 br/빈요소만 남으면 data-blank로 승격(보존).
    // 신호 없이(=텍스트 다 지운 결과로 br만 남음) blur하면 placeholder 복원.
    el.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') el._userPressedEnter = true;
    });
    // Escape → 편집 종료, 블록 선택 상태 유지
    el.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation(); // 전역 window.deselectAll() 차단
        el.blur();            // blur 핸들러가 editing 정리
      }
    });
    // paste → 서식 제거, 순수 텍스트만 삽입 (목적지 블록 스타일 유지)
    el.addEventListener('paste', ev => {
      ev.preventDefault();
      const text = ev.clipboardData.getData('text/plain');
      if (!text) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      if (el.matches('ul.tb-bullet')) {
        /* #237 불릿 = 네이티브 insertText 한 번 — 줄바꿈마다 Enter 와 같은 문단 나눔(줄마다 li · 빈 줄·끝 줄 = Enter 꼴) · ⌘Z 한 칸(네이티브 되돌리기)
           ul 에 걸친 선택 끝(자리표시 전체 선택 · ⌘A)은 맞닿은 li 안으로 좁힌다 — 그대로 지우면 li 가 사라져 글이 ul 맨몸에 떨어진다 */
        const r = sel.getRangeAt(0);
        if (!r.collapsed) {
          const a = r.startContainer === el ? el.childNodes[r.startOffset] : null, z = r.endContainer === el ? el.childNodes[r.endOffset - 1] : null;
          if (a?.tagName === 'LI') r.setStart(a, 0);
          if (z?.tagName === 'LI') r.setEnd(z, z.childNodes.length);
          sel.removeAllRanges(); sel.addRange(r);
        }
        document.execCommand('insertText', false, text.replace(/\r\n?/g, '\n'));
      } else {
        sel.deleteFromDocument();
        sel.getRangeAt(0).insertNode(document.createTextNode(text));
        sel.collapseToEnd();
      }
      // (FIX-5) 붙여넣은 결과에 비공백 문자가 있으면 blank/placeholder 해제
      //          — input 핸들러의 클리어 로직과 동일하게.
      if (el.textContent.trim() !== '') {
        if (el.dataset.isPlaceholder === 'true') delete el.dataset.isPlaceholder;
        if (el.dataset.blank === 'true') delete el.dataset.blank;
        if (block.dataset.blank === 'true') delete block.dataset.blank;
      }
    });
  }

  /* ★오버레이(플로팅) 전용 크로스섹션 이동 드래그 — «타입으로 가르지 않는다».
     여기서(=bindBlock, 블록당 1회) 거는 이유: 패널 토글은 enterFloat 이 자기 마지막 줄에서
     직접 걸어주지만(js/overlay-float.js), «프로젝트를 다시 연» 경로에는 enterFloat 이 안 돈다.
     그 경로에 배선이 닿는 자리는 bindBlock 하나뿐이다.
     ★2026-09-21(마지막 라운드 최종반영 QA medium) — 옛 판은 `if (isShape || isAsset)` 과
       `if (isText)`(그것도 .frame-block[data-text-frame] 래퍼를 찾아서) 두 갈래뿐이었다.
       .icon-text-block 은 .text-block 이 «아니고» 그 래퍼도 없어(posElOf 가 블럭 자신을
       돌려준다) 어느 갈래에도 안 걸렸다 — 실앱 실측(9515, 줌 40%): 토글 직후엔 움직이는데
       저장→다시 열면 _overlayMoveBound=false 라 «0px 도 안 움직이고» 선택까지 통째로 풀렸다
       (끈 뒤의 합성 click 을 삼키는 가드도 이 onUp 안에 살기 때문이다).
       같은 함수 안의 «일반 드래그 비켜가기» 가드(:469)는 이미 타입과 무관하게
       `_floatPosElOf(block)?.dataset.overlayBlock === 'true'` 로 판정한다 — 비켜가기는 전 타입인데
       받아줄 전용 드래그만 세 타입이라 아이콘텍스트가 두 드래그 «사이»로 샜다.
     ⇒ 가드와 «같은 술어»로 대칭을 맞춘다: posElOf 가 자리를 주면 건다. 타입 해석은
       js/overlay-float.js posElOf 한 곳뿐이고(도형=자유배치 래퍼 · 텍스트=text-frame 래퍼 ·
       에셋/아이콘텍스트=자신), bindFloatMoveDrag 는 ⑴같은 posEl 에 두 번 안 걸리고
       (_overlayMoveBound) ⑵매 mousedown 마다 dataset.overlayBlock 을 live 로 재확인해
       오버레이가 아니면 조용히 빠진다 ⇒ 오버레이가 못 되는 타입에 걸어둬도 무해하다.
     회귀: tests/dom/overlay-load-path-move-drag.dom.spec.js(타입 전수 L1·L2) ·
           tests/unit/overlay-icon-text-handles.test.mjs 문④. */
  {
    const _posForFloat = _floatPosElOf(block);
    if (_posForFloat) _bindFloatMoveDrag(_posForFloat);
  }

  if (isText) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      // 편집 모드 중 클릭은 무시 (커서 이동/텍스트 선택 기본 동작 유지)
      if (block.classList.contains('editing')) return;
      /* ★BT2 — 말풍선 «줄» 2단 선택(그리드와 같은 규칙): 이미 «이것 하나»가 선택돼 있을 때 줄을 누르면 그 줄.
         ⛔deselectAll «전»에 잰다 — deselectAll 이 선택·활성줄을 지운다. */
      /* ★1012t1G1 — 줄 «없는» 말풍선은 그리드와 같은 «드릴다운 걸쇠»(prop-grid.js grdMarkCanvasDrill · T-058)도 본다:
         삽입·레이어 패널로 골라진 직후의 «사람에겐 첫» 캔버스 클릭 = 블럭(현빈 「첫클릭은 … 블럭이 선택」), 그 다음 = 본문 줄.
         ⛔줄 «있는» 말풍선은 옛 규칙 그대로(이미 하나만 골라져 있으면 줄) — 바꾸면 bt2·ln-* 의 2단 선택 계약이 갈린다. */
      const _isBubble = block.classList.contains('speech-bubble-block');
      const _lnSole = block.classList.contains('selected') && !!window.grdIsSoleSelected?.(block)
        && (!_isBubble || !!window.lnBubbleLines?.(block) || !!window.grdWasCanvasDrilled?.(block));
      const _lnAt = _isBubble ? window.lnClickAddr?.(block, e.target, _lnSole) : null;
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      // 중첩 프레임(A > B > TF > C) 구조에서 A와 B 모두 selected 복원
      restoreFrameSelectionFor(block);   // ★단일 통로 — 옛 `(A || B)` 는 A만 부르던 «존재» 폴백이었다
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      if (_lnAt) window.grdSetActiveLine?.(block, _lnAt);   // ★BT2 — 줄 선택(없으면 deselectAll 이 이미 풀었다)
      window.showTextProperties(block);
      /* ★1012t1G1 — 걸쇠는 «패널을 연 뒤» 건다(그리드 :2581 과 같은 순서). 푸는 자리 = deselectAll → line-host.js lnClearAllActive(말풍선을 가리킬 때만). */
      if (_isBubble) window.grdMarkCanvasDrill?.(block);
      /* ★모서리 리사이즈 핸들 — 이 경로엔 호출이 «아예 없었다»(zoom 은 1551행, modal 은
         1912행에 같은 입구가 있다). 그래서 오버레이를 켜도 테두리만 보이고 «모서리 점»이
         안 나왔다. showHandlesFor 가 오버레이 여부를 스스로 가른다 ⇒ 흐름 텍스트는 no-op. */
      window.showHandlesFor?.(block);
    });
    /* ★BT1(2026-10-04) 말풍선 «발신자 이름»은 캔버스에서 바로 고친다 — 패널 입력칸(#bubble-sender-name-input)은 없앴다.
       ⛔이름표(.tb-sender-name)에 contenteditable 을 «평소에» 붙이지 마라 — 이름표가 본문(.tb-bubble)보다 «앞» 형제라
         `tb.querySelector('[contenteditable]')` 를 쓰는 13곳(prop-text.js:20 · text-block-color.js · editor.js 등)이
         본문 대신 이름표를 집는다(overlay-handles.js _tfoFontSnapshot 머리말의 같은 함정). 그래서 편집하는 «동안만» 붙이고
         끝나면 속성째 뗀다(chat-block.js .chb-btext 와 같은 꼴). 아래 일반 dblclick(=[contenteditable] 전부 켜기)보다
         «먼저» 잡도록 capture 로 건다 — 블럭에 위임하므로 불러오기·되돌리기로 안쪽이 새로 그려져도 산다.
       빈 이름 = 기본 이름('Your name')으로 되돌린다 — 만들 때 기본값(block-factory.js makeSpeechBubbleBlock)과 같고,
         캔버스 글자와 dataset.senderName 이 «같은 값»이 된다(숨기려면 패널 토글을 끈다). */
    /* ★BT2 — 말풍선 «줄»의 글자 편집(더블클릭). 이름표 갈래와 같은 capture 꼴 — 아래 일반 dblclick 보다 먼저 잡는다.
       줄 모드가 아니면 아무것도 안 한다(옛 말풍선 = 지금 그대로). js/blocks/line-host.js lnBindLineEdit */
    if (block.classList.contains('speech-bubble-block')) window.lnBindLineEdit?.(block);
    if (block.classList.contains('speech-bubble-block')) {
      const SENDER_DEFAULT = 'Your name';
      block.addEventListener('dblclick', e => {
        const nameEl = e.target.closest?.('.tb-sender-name');
        if (!nameEl || !block.contains(nameEl)) return;
        e.stopPropagation();
        e.preventDefault();
        if (nameEl.getAttribute('contenteditable') === 'true') return;
        window.pushHistory?.();
        block.classList.add('editing');
        nameEl.setAttribute('contenteditable', 'true');
        nameEl.focus();
        const sel = window.getSelection();
        try { sel.selectAllChildren(nameEl); if (nameEl.textContent !== SENDER_DEFAULT) sel.collapseToEnd(); } catch (_) {}
        const onInput = () => { block.dataset.senderName = nameEl.textContent; window.scheduleAutoSave?.(); };
        const onKey = (ev) => {
          if (ev.key === 'Enter' || ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); nameEl.blur(); }
        };
        const onPaste = (ev) => {
          ev.preventDefault();
          const t = (ev.clipboardData?.getData('text/plain') || '').replace(/\s+/g, ' ');
          if (t) document.execCommand('insertText', false, t);
        };
        const finish = () => {
          nameEl.removeEventListener('input', onInput);
          nameEl.removeEventListener('keydown', onKey);
          nameEl.removeEventListener('paste', onPaste);
          nameEl.removeEventListener('blur', finish);
          nameEl.removeAttribute('contenteditable');
          block.classList.remove('editing');
          const name = (nameEl.textContent || '').replace(/\s+/g, ' ').trim() || SENDER_DEFAULT;
          nameEl.textContent = name;
          block.dataset.senderName = name;
          window.scheduleAutoSave?.();
        };
        nameEl.addEventListener('input', onInput);
        nameEl.addEventListener('keydown', onKey);
        nameEl.addEventListener('paste', onPaste);
        nameEl.addEventListener('blur', finish);
      }, true);
    }
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      // ★W2D-08 — 이미 편집 중에 낱말을 dblclick 한 것이면 «편집 전» 기억을 덮지 않는다(아래 clicked 자리).
      const _wasEditing = block.classList.contains('editing');
      window.pushHistory?.(); // 편집 시작 전 상태 저장 → Cmd+Z로 복원 가능
      block.classList.add('editing');
      const editEls = block.querySelectorAll('[contenteditable]');
      editEls.forEach(el => el.setAttribute('contenteditable', 'true'));

      // 클릭 위치에 해당하는 편집 요소 찾기 (보통 1개)
      const clicked = [...editEls].find(el => el.contains(document.elementFromPoint(e.clientX, e.clientY))) || editEls[0];
      if (clicked) {
        clicked._userPressedEnter = false; // (EMPTY) 편집 진입마다 Enter 신호 초기화
        // ★W2D-08 — «편집 전» 값을 기억한다(끝 표본 비교용 · _endTextEdit). js/CLAUDE.md 양쪽 끝.
        if (!_wasEditing || !clicked._textEditBefore) clicked._textEditBefore = _textEditSnap(clicked, block);
        clicked.focus();
        // placeholder 상태면 전체 선택 (즉시 타이핑으로 교체 가능)
        if (clicked.dataset.isPlaceholder === 'true') {
          const range = document.createRange();
          // tb-bullet: ul 전체가 아니라 첫 li 내용만 선택해 li 구조 유지
          const _bulletLi = clicked.classList.contains('tb-bullet') ? clicked.querySelector('li') : null;
          if (_bulletLi) range.selectNodeContents(_bulletLi);
          else range.selectNodeContents(clicked);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        } else {
          // 클릭 위치에 정확히 커서 지정
          const range = document.caretRangeFromPoint(e.clientX, e.clientY);
          if (range) {
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
        _bindTextEditEl(clicked, block);
      }
    });

    // ── Enter 키로 편집 모드 진입 (선택 상태에서) ──
    block._enterTextEditMode = function() {
      if (block.classList.contains('editing')) return;
      /* ★BT2 — 줄 모드 말풍선은 «통째 편집»에 들어가지 않는다(줄 경계가 깨진다). 고른 줄(없으면 첫 글자 줄)을 연다. */
      if (block.classList.contains('speech-bubble-block') && window.lnEnterEdit?.(block)) return;
      window.pushHistory?.();
      block.classList.add('editing');
      const editEls = block.querySelectorAll('[contenteditable]');
      editEls.forEach(el => el.setAttribute('contenteditable', 'true'));
      const target = editEls[0];
      if (!target) return;
      target._userPressedEnter = false; // (EMPTY) 편집 진입마다 Enter 신호 초기화
      // ★W2D-08 — Enter 진입도 «편집 전» 값을 기억한다(끝 표본 비교용 · _endTextEdit). js/CLAUDE.md 양쪽 끝.
      target._textEditBefore = _textEditSnap(target, block);
      _bindTextEditEl(target, block);
      target.focus();
      // 커서를 끝으로 이동
      const range = document.createRange();
      range.selectNodeContents(target);
      if (target.dataset.isPlaceholder === 'true') {
        // placeholder면 전체 선택 (다음 타이핑으로 즉시 교체)
      } else {
        range.collapse(false);
      }
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    };

    // ── Liner(곡선 텍스트) 전용 증분 ──
    // 미러 div(.tb-liner) input 시 SVG textPath 동기화 + 폰트/폭 재적용.
    // 편집 진입/복귀 캐럿 노출은 CSS(.liner-block.editing .tb-liner)로 처리 — JS 증분 최소.
    if (block.classList.contains('liner-block')) {
      const mirror = block.querySelector('.tb-liner');
      if (mirror && !mirror._linerInputBound) {
        mirror._linerInputBound = true;
        mirror.addEventListener('input', () => {
          window.applyLinerText?.(block);
          window.applyLiner?.(block);
        });
        // blur(편집 종료) 시 placeholder 복원 등 반영 후 한번 더 동기화
        mirror.addEventListener('blur', () => {
          window.applyLiner?.(block);
          window.applyLinerText?.(block);
        });
        // 폰트/색/크기 prop 변경은 미러 div style을 바꾼다 → SVG <text>로 재매핑
        // m5: 기존 observer가 있으면 disconnect 후 재바인딩 (detached 미러 누수 방지)
        if (mirror._linerObserver) mirror._linerObserver.disconnect();
        mirror._linerObserver = new MutationObserver(() => { window.applyLiner?.(block); });
        mirror._linerObserver.observe(mirror, { attributes: true, attributeFilter: ['style', 'class', 'data-is-placeholder'] });
      }
    }

  }

  if (isAsset) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      // 이미지 편집 모드 진행 중 클릭 무시 — 드래그/리사이즈 후 click 버블링으로 편집 모드가 종료되는 버그 방지
      if (block._imgEditing) return;
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showAssetProperties(block);
      showAssetRadiusHandles(block);
      showAssetResizeHandles(block);
      window.revealHandlesAboveFloatingPanel?.('.asset-overlay-handle');   // #328 ⓑ 패널 밑 손잡이 꺼냄
    });
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      // 영상 트림 미리보기 단계는 pan/zoom 편집 미지원(프로퍼티 패널 트림 UI로 조작) — enterImageEditMode 미스매치 방지
      if (block.dataset.assetType === 'video-pending') return;
      /* ★1013t2A2 로고 콜라보 — 로고 2·3 칸을 더블클릭하면 그 칸에 넣는다. 칸1 은 «교체»(위치 조절 틀이 블록 전체 폭을 재서 틀린다). */
      if (block.dataset.collab) {
        const slot = e.target.closest?.('.asset-collab-slot');
        if (slot && block.contains(slot)) { window.triggerCollabSlotUpload?.(block, parseInt(slot.dataset.slot)); return; }
        window.triggerAssetUpload(block);
        return;
      }
      if (block.classList.contains('has-image')) {
        window.enterImageEditMode(block);
      } else {
        window.triggerAssetUpload(block);
      }
    });

    // 파일 드래그 드롭
    block.addEventListener('dragover', e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      e.stopPropagation();
      block.classList.add('drag-over');
    });
    block.addEventListener('dragleave', e => {
      if (!block.contains(e.relatedTarget)) block.classList.remove('drag-over');
    });
    block.addEventListener('drop', e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      e.stopPropagation();
      block.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      // TODO-QA: 비이미지/영상 파일 드롭 시 사용자 피드백 없음(무시됨). 토스트 안내 추가 검토
      if (file && !file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        window.showToast?.('이미지 또는 영상 파일만 업로드할 수 있습니다.');
        return;
      }
      /* ★1013t2A2 — 콜라보 로고 2·3 칸 위에 떨어뜨리면 그 칸(이미지만 — 영상은 칸1 에만). */
      const _collabSlot = block.dataset.collab ? e.target.closest?.('.asset-collab-slot') : null;
      if (file && _collabSlot && block.contains(_collabSlot)) {
        window.loadImageToCollabSlot?.(block, parseInt(_collabSlot.dataset.slot), file);
        return;
      }
      if (file && file.type.startsWith('video/')) window.loadVideoToAsset(block, file);
      else if (file) window.loadImageToAsset(block, file);
    });
    // 로드/undo 후 has-image 상태 복원
    if (block.classList.contains('has-image')) {
      const overlayBtn = block.querySelector('.asset-overlay-clear');
      if (overlayBtn) overlayBtn.addEventListener('click', e => {
        e.stopPropagation();
        (window.clearAssetImageFromButton || window.clearAssetImage)(block);   // ★R2 — 누르면 그 블럭을 고른다(image-handling.js 주석)
      });
      if (block.dataset.assetType === 'video-pending') {
        window.attachAssetVideoTrimLoop?.(block);
      } else {
        // 수동 편집된 위치/크기 복원 (imgW가 있으면 절대 위치 모드)
        window.applyImageTransform(block);
        // 수동 편집 없으면 object-fit 적용
        if (!block.dataset.imgW) {
          const img = block.querySelector('.asset-img');
          if (img) img.style.objectFit = block.dataset.fit || 'cover';
        }
        // GIF 토글 버튼 재바인딩 + 항상 정지 상태로 복원(재생 중 상태는 저장 대상이 아님)
        const gifBtn = block.querySelector('.asset-gif-toggle');
        if (gifBtn && block.dataset.gifSrc) {
          block.dataset.gifPlaying = 'false';
          gifBtn.textContent = '▶ GIF 재생';
          gifBtn.classList.remove('active');
          const img = block.querySelector('.asset-img');
          if (img && block.dataset.imgSrc) img.src = block.dataset.imgSrc;
          gifBtn.addEventListener('click', e => {
            e.stopPropagation();
            window.toggleAssetGifPlayback(block);
          });
        }
      }
    }
  }

  if (isGap) {
    /* 고르지 않은 스택 프레임 직속 gap 을 끌면 gap 이 아니라 프레임이 끌린다(브라우저가 draggable 조상으로 올라간다). 클릭하면 여태처럼 gap 을 고르고, 고른 gap 은 제가 끌린다. 시험: tests/dom/stack-gap-surface-drag.dom.spec.js */
    block.addEventListener('mousedown', e => {
      const p = block.parentElement;
      if (e.button !== 0 || block.classList.contains('selected') || !p?.classList.contains('frame-block') || p.dataset.textFrame === 'true' || p.style.position === 'absolute' || p.dataset.freeLayout === 'true') return;
      block.setAttribute('draggable', 'false');
      _onPressEnd(() => block.setAttribute('draggable', 'true'));
    });
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showGapProperties(block);
    });
  }

  if (isIconCb) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showIconCircleProperties(block);
      showIconCircleResizeHandle(block);
    });
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      if (block.classList.contains('has-image')) {
        window.enterCircleImageEditMode(block);
      } else {
        window.triggerCircleUpload(block);
      }
    });
    block.addEventListener('dragover', e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault(); e.stopPropagation();
      block.classList.add('drag-over');
    });
    block.addEventListener('dragleave', e => {
      if (!block.contains(e.relatedTarget)) block.classList.remove('drag-over');
    });
    block.addEventListener('drop', e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault(); e.stopPropagation();
      block.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      // TODO-QA: 비이미지 파일 드롭 시 사용자 피드백 없음 (무시됨). 토스트 안내 추가 검토
      if (file && !file.type.startsWith('image/')) { window.showToast?.('이미지 파일만 업로드할 수 있습니다.'); return; }
      if (file) window.loadImageToCircle(block, file);
    });
    // 로드/undo 후 has-image 복원
    if (block.classList.contains('has-image')) {
      const clearBtn = block.querySelector('.icb-clear-btn');
      if (clearBtn) clearBtn.addEventListener('click', e => { e.stopPropagation(); window.clearCircleImage(block); });
    }
  }

  if (isTableB) {
    window.tblBindHandles?.(block);   // T2 H1~H5 — 캔버스 손잡이(js/table-handles.js · 골라진 동안만)
    // ── 셀 placeholder 한 벌 (텍스트 블록과 «같은 방식») ─────────────────────────
    // 텍스트 블록의 실측 규율(_bindTextEditEl / dblclick, 이 파일 495~640행):
    //   ⑴ 기본문구는 «값으로 들어있고» data-is-placeholder='true' 로 표시된다.
    //   ⑵ 편집 진입 시 placeholder 면 «전체선택» → 첫 타이핑이 통째로 교체(지울 필요 없음).
    //   ⑶ 타이핑되면 플래그 해제, 비운 채 blur 하면 기본문구 복원.
    // 테이블 셀도 같은 세 규칙만 그대로 옮긴다(새 방식 발명 없음).
    const _tblCellCaret = (cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      // placeholder 면 전체선택(collapse 안 함) — block-drag.js:622 텍스트블록 분기 미러
      if (cell.dataset.isPlaceholder !== 'true') range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    };
    // 타이핑 즉시 placeholder 해제 + 비운 채 blur 시 기본문구 복원 (최초 1회만 바인딩)
    const _tblBindCellPh = (cell) => {
      if (cell._phBound) return;
      cell._phBound = true;
      cell.addEventListener('input', () => {
        if (cell.dataset.isPlaceholder === 'true' && cell.textContent.trim() !== '') {
          delete cell.dataset.isPlaceholder;
        }
      });
      cell.addEventListener('blur', () => {
        const ph = cell.dataset.placeholder;
        if (!ph) return;
        if (cell.textContent.trim() === '') {
          cell.textContent = ph;
          cell.dataset.isPlaceholder = 'true';
        } else if (cell.textContent.trim() !== ph.trim()) {
          delete cell.dataset.isPlaceholder;
        }
        // 문구와 «같으면» 플래그 유지 — 안내문구가 본문으로 굳는 지뢰 방지(텍스트블록 동일)
      });
    };
    // hydrate: 기존 :img row(저장된 HTML에서 복원된)에 더블클릭/x 버튼 핸들러 재바인딩
    block.querySelectorAll('tr[data-row-img="true"]').forEach(tr => window.__bindTableRowImg?.(tr));
    /* ★140(2026-10-26 · 지디 GO ㉢) — 표의 «클릭 → 선택» 은 제 핸들러를 두지 않고 아래 공용 루프(grid·infocard·… 줄)에 얹었다.
       옛 제 핸들러에는 공용 루프의 「인라인 편집 중이면 선택/패널 재생성 안 함」 가드가 없어 — 칸 편집 중 칸 안 클릭이
       deselectAll·showTableProperties 를 다시 돌려 편집을 끝냈다(TH·TD 둘 다 · 앱 실측 ×3). 그 주석이 경고한 «조용히 갈라진» 실례.
       ⇒ 편집 표식은 공용 규약 그대로: 칸 편집 진입에 block.editing · blur 에 걷기(아래 dblclick). */
    // 셀 더블클릭 → contenteditable 활성화
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      const cell = e.target.closest('th, td');
      if (cell && block.classList.contains('selected')) {
        block.querySelectorAll('[contenteditable="true"]').forEach(el => {
          if (el !== cell) el.setAttribute('contenteditable','false');
        });
        // 편집 시작 전 원본 텍스트 스냅샷 (dirty 비교용)
        cell._editBefore = cell.textContent;
        cell.setAttribute('contenteditable','true');
        block.classList.add('editing');   // ★140 — 공용 클릭 루프의 「편집 중이면 재선택 안 함」 가드가 이걸 본다(그리드 :502 와 같은 규약)
        cell.focus();
        _tblBindCellPh(cell);
        // placeholder 면 전체선택, 실데이터면 커서를 끝으로 (focus 직후 «동기» 실행 필수)
        _tblCellCaret(cell);
        // blur 시 편집 종료 + 변경 내용 히스토리 저장 (최초 1회만 등록)
        if (!cell._editBound) {
          cell._editBound = true;
          cell.addEventListener('blur', () => {
            cell.setAttribute('contenteditable', 'false');
            if (!block.querySelector('[contenteditable="true"]')) block.classList.remove('editing');   // ★140 — 다른 칸으로 옮겨 가는 중(Tab)이면 남긴다
            const _dirty = cell.textContent !== (cell._editBefore ?? cell.textContent);
            if (_dirty) window.pushHistory('셀 텍스트 변경');
            // :img 이스터에그 — row 전체를 이미지 placeholder row로 변환
            if (cell.textContent.trim() === ':img') {
              const tr = cell.closest('tr');
              if (tr) {
                window.__convertTableRowToImg?.(tr);
                window.scheduleAutoSave?.();
              }
            }
          });
          cell.addEventListener('keydown', ev => {
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ev.stopPropagation();
              cell.blur();
            }
            if (ev.key === 'Tab') {
              ev.preventDefault();
              ev.stopPropagation();
              const allCells = [...block.querySelectorAll('th, td')];
              const idx = allCells.indexOf(cell);
              if (idx === -1) return;
              cell.setAttribute('contenteditable', 'false');
              let nextIdx;
              if (ev.shiftKey) {
                nextIdx = idx === 0 ? allCells.length - 1 : idx - 1;
              } else {
                nextIdx = idx === allCells.length - 1 ? 0 : idx + 1;
              }
              const nextCell = allCells[nextIdx];
              if (nextCell) {
                nextCell.setAttribute('contenteditable', 'true');
                nextCell.focus();
                _tblBindCellPh(nextCell);
                _tblCellCaret(nextCell);
                if (!nextCell._editBound) {
                  nextCell._editBound = true;
                  nextCell.addEventListener('blur', () => {
                    nextCell.setAttribute('contenteditable', 'false');
                    window.pushHistory('셀 텍스트 변경');
                  });
                }
              }
            }
          });
        }
      }
    });
  }

  if (isLabelGroup) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      if (_isInsideUnselectedFrame(block)) {
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      // + 버튼: 새 라벨 추가
      if (e.target.classList.contains('label-group-add-btn')) {
        window.pushHistory();
        const items  = block.querySelectorAll('.label-item');
        const first  = items[0];
        const lastBg     = first?.dataset.bg     || '#e8e8e8';
        const lastColor  = first?.dataset.color  || '#333333';
        const lastRadius = parseInt(first?.dataset.radius) || 40;
        const newItem = makeLabelItem('Tag', lastBg, lastColor, lastRadius);
        // B1 — 첫 칸이 라벨 모양 변수를 쓰면 새 칸도 같은 변수에 건다(지금 값 복사가 아니라 «참조»)
        const _ls = first?.dataset.labelShape, _spec = _ls && window.DesignSystem?.getLabelShapes?.().shapes[_ls];
        if (_spec) window.LabelShape?.bindLabelItem(newItem, _ls, _spec);
        block.querySelector('.label-group-add-btn').before(newItem);
        block.querySelectorAll('.label-item').forEach(i => i.classList.remove('item-selected'));
        newItem.classList.add('item-selected');
        window.showLabelGroupProperties(block, newItem);
        return;
      }
      // × 버튼: 라벨 삭제
      if (e.target.classList.contains('label-item-delete-btn')) {
        const items = block.querySelectorAll('.label-item');
        if (items.length <= 1) { showToast('⚠️ 마지막 라벨은 삭제할 수 없어요.'); return; }
        window.pushHistory();
        e.target.closest('.label-item').remove();
        window.showLabelGroupProperties(block, null);
        return;
      }
      // ★sec 는 «칩 분기보다 위»에서 잡는다 — 아래 배경 경로에서만 쓰던 것을 끌어올렸다.
      const sec = block.closest('.section-block');
      // 라벨 아이템 클릭: 아이템 선택
      const item = e.target.closest('.label-item');
      if (item) {
        // ★수식어 키는 «누른 자리»와 무관하다 — 칩(.label-item) 위에서 눌러도 배경과 같아야 한다.
        //   ⛔예전엔 이 분기가 ⌘/shift 를 안 봐서 라벨그룹은 «위아래 블록과 동시선택이 안 됐다».
        //   칩이 왼쪽에 몰려 있어(716x69.5 안에 121.8 짜리 3개) 라벨을 겨냥하면 반드시 이리로 온다.
        if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
        if (!block.classList.contains('selected')) {
          window.deselectAll();
          _restoreParentFrameSelected(block);
          block.classList.add('selected');
          window.syncSection(sec);
          window.highlightBlock(block, block._layerItem);
        }
        // ★앵커도 배경 경로와 같이 «이 블록»으로 옮긴다 — 안 그러면 칩 클릭 뒤 shift 범위선택이
        //   «묵은 앵커»에서 뻗어 엉뚱한 범위를 잡는다.
        window.setBlockAnchor?.(block);
        block.querySelectorAll('.label-item').forEach(i => i.classList.remove('item-selected'));
        item.classList.add('item-selected');
        window.showLabelGroupProperties(block, item);
        return;
      }
      // 블록 배경 클릭: 블록만 선택
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showLabelGroupProperties(block, null);
    });
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      const item = e.target.closest('.label-item');
      if (!item) return;
      const span = item.querySelector('.label-item-text');
      if (!span) return;
      window.pushHistory?.();
      span.contentEditable = 'true';
      span.focus();
      const range = document.createRange();
      range.selectNodeContents(span);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      block.classList.add('editing');
      span.addEventListener('blur', () => {
        span.contentEditable = 'false';
        block.classList.remove('editing');
        window.LabelTanghulu?.renderTanghulu(item);   // #233 — 탕후루 태그 = 고친 글로 알 다시 그림(아니면 무동작)
      }, { once: true });
      span.addEventListener('keydown', ev => {
        if (ev.key === 'Enter') { ev.preventDefault(); span.blur(); }
        if (ev.key === 'Escape') { span.blur(); }
      }, { once: true });
    });
  }


  if (isGraph) {
    /* ★t4-17 ⓐ — 캔버스 편집 위임(라벨·축 눈금 더블클릭 · 값 라벨 끌기)을 «다시 안 그린» 블럭에도 건다.
       불러오기·붙여넣기·템플릿·A/B 사본은 그래프를 안 그리고 여기만 지난다(그리기는 방사형만 — save-load.js RERENDER_KINDS). 한 자리 = drag-utils.js bindGraphEdits. */
    bindGraphEdits(block);
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      /* 1013t1C4 — 원형 조각 고르기(그리드 T-058 피그마식): 첫 클릭 = 블럭 선택, «이미 이 블럭만 선택된» 채 조각을 누르면 그 조각.
         조각 밖(범례·여백)을 누르면 조각 선택 해제. 두 판정 다 deselectAll «전»에 잡는다(뒤에서 재면 selected 가 방금 지워져 늘 false). */
      const _pieWas = _isSoleSelectedBlock(block);
      const _pieIdx = window.grbPieSliceIndexAt?.(e.target, block) ?? -1;
      /* ★1017t1f5(261018 고침) — 꺾은선 값 라벨 고르기도 «같은 자리」에서 같은 꼴로. 조각 고르기와 똑같이
         deselectAll() 이 모든 -cell-selected 표식(grb-vlabel-cell-selected 포함)을 쓸어내므로, 지우기
         «전»에 클릭 지점의 라벨 색인을 챙겨 지운 뒤 다시 건다. 처음엔 js/drag-utils.js _bindGraphVLabelDrag
         의 mouseup 에서 직접 골랐는데, 그 직후(같은 제스처의) 이 click 핸들러가 늘 돌며 방금 고른 표식을
         지워버렸다(태양 창 실측 V3 빨강, 2026-10-18) — «고르기 쓰기»는 여기 한 곳으로 모았다. */
      const _vlabelIdx = window.grbVLabelIndexAt?.(e.target, block) ?? -1;
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.grbPieSelect?.(block, (_pieWas && _pieIdx >= 0) ? _pieIdx : null);   // 패널을 열기 «전» — 패널이 표식을 읽어 Slice 절을 그린다
      window.grbVLabelPick?.(block, (_pieWas && _vlabelIdx >= 0) ? _vlabelIdx : null);   // ★1017t1f5 — 위와 같은 까닭
      window.showGraphProperties(block);
      /* #260(T2-15510-32) — 에셋과 같은 공용 크기 손잡이 넷(새 꼴 0) — 끌기 = 폭(style.width) + 차트 높이(dataset.chartHeight · overlay-handles.js 그래프 갈래)
         반경 손잡이는 안 단다(지디 ⓐ 261216 · 그래프 패널에 반경 칸 없음 · 손잡이만 있으면 읽을 자리 없는 값) */
      showAssetResizeHandles(block);
    });
  }

  if (isStep) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      // ⑨ 「눌린 스텝」을 우측 패널에 같이 넘긴다 — 그 스텝만 펼친다(bn2의 [data-line-idx] 선례와 동일 모양).
      const _stbItem = e.target.closest?.('[data-step-idx]');
      const _stbIdx = (_stbItem && block.contains(_stbItem)) ? parseInt(_stbItem.dataset.stepIdx, 10) : undefined;
      window.showStepProperties?.(block, Number.isFinite(_stbIdx) ? _stbIdx : undefined);
    });
  }

  if (isChat) {
    window.lnBindLineEdit?.(block);   // ★BT2 — 메시지 «줄»의 글자 편집(더블클릭, capture). 줄 없는 메시지는 기존 .chb-btext 편집 그대로
    block.addEventListener('click', e => {
      e.stopPropagation();
      /* ★BT2 — 이미 «이것 하나»가 선택돼 있으면 메시지/줄을 고른다(그리드 2단 선택과 같은 규칙). deselectAll «전»에 잰다. */
      const _lnAt = window.lnClickAddr?.(block, e.target, block.classList.contains('selected') && !!window.grdIsSoleSelected?.(block));
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      if (_lnAt) window.grdSetActiveLine?.(block, _lnAt);   // ★BT2
      window.showChatProperties?.(block);
    });
  }

  if (isLaurel) {
    window.lnBindLineEdit?.(block);   // ★1013t1B2 — 칸 «줄»의 글자 편집(더블클릭, capture). 옛 자체 편집(_bindLaurelInlineEdit)은 걷었다
    window.lrlBindPlus?.(block);      // ★1013t1B2 C5 — 캔버스 ＋(칸 열·행 · 그리드 ＋ 와 같은 층·꼴)
    block.addEventListener('click', e => {
      e.stopPropagation();
      /* ★1013t1B2 — 그리드 2단 선택과 같은 규칙(챗·비교 꼴): 이미 «이것 하나»가 선택돼 있었으면 칸/줄을 고른다. deselectAll «전»에 잰다. */
      const _lnAt = window.lnClickAddr?.(block, e.target, block.classList.contains('selected') && _isSoleSelectedBlock(block));
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      if (_lnAt) window.grdSetActiveLine?.(block, _lnAt);   // ★1013t1B2 — 패널이 이 활성 줄/칸을 읽어 줄바(+ 줄 추가)를 띄운다
      window.showLaurelProperties?.(block);
    });
  }

  if (isZoom) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showZoomProperties?.(block);
      // ★아웃라인 모서리 리사이즈 핸들 — 레이어패널 경로(showHandlesFor)와 «같은» 입구를 쓴다.
      window.showHandlesFor?.(block);
    });
  }

  // gradient-block은 sticker 패턴 — gradient-select.js의 bindGradientSelect가 담당
  // (block-drag.js의 bindBlock click 핸들러는 적용하지 않음)

  if (isCanvas) {
    window.lnBindLineEdit?.(block);   // ★1017t1d1 — 심플카드 「줄」의 글자 편집(더블클릭, capture) · line-host 다섯 번째 주인(laurel 과 같은 자리)
    block.addEventListener('click', e => {
      e.stopPropagation();
      /* ★1017t1d1 — 그리드 2단 선택과 같은 규칙(laurel·비교·챗 꼴): 이미 «이것 하나»가 선택돼 있었으면 카드/줄을 고른다.
         deselectAll «전»에 잰다(그 전에 .selected 가 걷히면 wasSole 판정이 어긋난다). */
      const _lnAt = window.lnClickAddr?.(block, e.target, block.classList.contains('selected') && _isSoleSelectedBlock(block));
      /* 0.9.14 C1 — 카드 고르기(두 번째 클릭 규약). 이미 «이것 하나»가 골라졌으면 누른 자리의 카드. deselectAll «전»에 잰다. */
      const _cvbIdx = (block.classList.contains('selected') && _isSoleSelectedBlock(block)) ? (window.cvbCardIndexAt?.(block, e.clientX, e.clientY) ?? -1) : -1;
      const sec = block.closest('.section-block');
      if ((e.metaKey || e.ctrlKey || e.shiftKey) && _cvbIdx >= 0) { window.cvbCardPick(block, _cvbIdx, e); window.showSimpleCardProperties?.(block); return; }   // ⇧ 사각 · ⌘ 한 장 — 블럭 다중선택으로 안 샘
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      if (_cvbIdx >= 0) window.cvbCardPick?.(block, _cvbIdx, e);   // 0.9.14 C1 — 패널을 열기 «전»(패널이 표식을 읽는다)
      if (_lnAt) window.grdSetActiveLine?.(block, _lnAt);   // ★1017t1d1 — 패널이 이 활성 줄/카드를 읽어 줄바(+ 줄 추가)를 띄운다
      // simple card mode면 전용 prop 패널, 아니면 일반 canvas prop 패널
      if (block.dataset.cardMode === 'simple' && typeof window.showSimpleCardProperties === 'function') {
        window.showSimpleCardProperties(block);
      } else {
        window.showCanvasProperties(block);
      }
      showCanvasRadiusHandles(block);
      showCanvasResizeHandles(block);
    });
  }

  if (isBanner02) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      // ⑧ 배너 «안의 줄»을 눌렀으면 그 줄만 우측 패널에 펼친다(label-group 의 .label-item 선례와 동일).
      const _bn2Line = e.target.closest?.('[data-line-idx]');
      const _bn2Idx = (_bn2Line && block.contains(_bn2Line)) ? parseInt(_bn2Line.dataset.lineIdx, 10) : undefined;
      window.showBanner02Properties?.(block, Number.isFinite(_bn2Idx) ? _bn2Idx : undefined);
    });
  }

  if (isComparison) {
    window.lnBindLineEdit?.(block);   // ★1012t1D2 — 칸 «줄»의 글자 편집(더블클릭, capture). 줄 없는 칸은 _editableRow 그대로
    window.cmpBindPlus?.(block);      // t13C-10 — 캔버스 ＋(행 위·아래 · 그리드 ＋ 층·꼴)
    block.addEventListener('click', e => {
      e.stopPropagation();
      /* ★1012t1D3 — 그리드 2단 선택과 같은 규칙: 이미 «이것 하나»가 선택돼 있었고 누른 곳이 «이미지 칸»이면 그 칸을 고른다.
         deselectAll «전»에 잰다(그게 표시·활성 칸을 지운다). 글자 칸·헤더·여백 = 칸 선택 없음(현행 그대로). */
      let _cmpCell = null;
      if (block.classList.contains('selected') && _isSoleSelectedBlock(block)) {
        const a = window.cmpCellAddrAt?.(e, block);
        const r = a ? window.getComparisonCols?.(block.dataset)?.[a.colIdx]?.rows?.[a.rowIdx] : null;
        if (r && r.type === 'image') _cmpCell = a;
      }
      /* ★1012t1D2 — 같은 2단 규칙으로 «글자 칸 / 그 칸의 줄»을 고른다(챗 메시지/줄과 같은 꼴 · line-host lnClickAddr). 이미지 칸은 위 D3 몫. */
      const _cmpSole = block.classList.contains('selected') && _isSoleSelectedBlock(block);
      const _lnAt = _cmpCell ? null
        : window.lnClickAddr?.(block, e.target, _cmpSole);
      const sec = block.closest('.section-block');
      /* M1(0914 cmp-unify) — 혼자 골라진 블럭의 칸 위 ⇧/⌘ = 칸 여럿 고르기(⇧ 사각 · ⌘ 한 칸). 칸 밖·여러 블럭이면 옛 블럭 토글 그대로. */
      const _cmpAddr = _cmpSole ? window.cmpCellAddrAt?.(e, block) : null;
      if ((e.metaKey || e.ctrlKey || e.shiftKey) && _cmpAddr && window.cmpExtendSel) {
        window.cmpExtendSel(block, _cmpAddr, e.shiftKey ? 'rect' : 'toggle');
        window.showComparisonProperties?.(block);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.cmpSetActiveCell?.(block, _cmpCell);   // ★D3 — 패널이 이 활성 칸을 읽어 「Image」 절을 띄운다
      window.cmpSetSelCells?.(block, _cmpAddr && (_cmpCell || _lnAt) ? [_cmpAddr] : []);   // M1 — 그냥 클릭 = 한 칸(⇧ 기준 칸)
      if (_lnAt) window.grdSetActiveLine?.(block, _lnAt);   // ★D2 — 패널이 이 활성 줄/칸을 읽어 줄바(+ 줄 추가)를 띄운다
      window.showComparisonProperties?.(block);
    });
    /* ★1012t1D3 — 이미지 칸 더블클릭(블럭 «위임» — renderComparison 이 칸을 통째로 갈아끼우므로 칸마다 걸면 재렌더에 죽는다).
       그림 든 칸 = 편집기(드래그 위치·휠 확대 — js/blocks/comparison-img-edit.js) · 빈 슬롯 = 파일 고르기(cmpPickRowImage 한 벌).
       글자 칸·헤더는 자기 dblclick(_editableRow/_editableTitle)이 stopPropagation 하므로 여기 안 온다. */
    block.addEventListener('dblclick', e => {
      const a = window.cmpCellAddrAt?.(e, block);
      const r = a ? window.getComparisonCols?.(block.dataset)?.[a.colIdx]?.rows?.[a.rowIdx] : null;
      if (!r || r.type !== 'image') return;
      e.stopPropagation(); e.preventDefault();
      if (r.imgSrc) window.enterCmpImageEditMode?.(block, a);
      else window.cmpPickRowImage?.(block, a.colIdx, a.rowIdx);
    });
  }

  if (isVector) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showVectorProperties(block);
      showVectorResizeHandles(block);
    });
    // ★t13A-03 — 펜 패스 벡터는 더블클릭 = 앵커 편집(A 와 같은 입구 · Figma·Illustrator 손버릇). 펜 데이터 없는 벡터는 그대로.
    block.addEventListener('dblclick', e => {
      if (!block.dataset.penNodes) return;
      e.stopPropagation();
      window.enterPenEditMode?.(block);
    });
  }

  if (isIconify) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showIconifyProperties?.(block);
      showIconHandles(block);
    });
    /* #258(T2-15510-30) — 더블클릭 = 아이코니파이 패널(인포그래픽 아이콘 고르기와 같은 모듈) · 고른 아이콘 = 이 블럭 갈아끼움(크기·색·회전 그대로 · 이력 = updateIconifyBlock) */
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      if (typeof window.openIconifyModal !== 'function') return;
      window.openIconifyModal((picked) => {
        if (picked?.svg && String(picked.name || '').includes(':')) window.updateIconifyBlock?.(block.id, { iconName: picked.name, svg: picked.svg });
      }, { hideSize: true, prefix: String(block.dataset.iconName || '').split(':')[0] || undefined });
    });
  }

  const isIconText = block.classList.contains('icon-text-block');
  if (isIconText) {
    block.querySelectorAll('.asset-overlay, .asset-overlay-clear').forEach(el => el.remove());
    block.addEventListener('click', e => {
      e.stopPropagation();
      if (block.classList.contains('editing')) return;
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showTextProperties(block);
      /* ★모서리 리사이즈 핸들 — 이 경로에도 호출이 «아예 없었다»(흐름 텍스트는 947행,
         zoom 은 1598행, modal 은 1959행에 같은 입구가 있다). 그래서 아이콘+텍스트는
         오버레이를 켜도 테두리만 보이고 모서리 점이 0개였다(2026-09-20 QA 실측).
         showHandlesFor 가 오버레이 여부를 스스로 가른다 ⇒ 흐름 아이콘텍스트는 no-op. */
      window.showHandlesFor?.(block);
    });
    block.addEventListener('dblclick', e => {
      e.stopPropagation();
      const bodyEl = block.querySelector('.itb-text');
      if (!bodyEl) return;
      window.pushHistory?.();
      block.classList.add('editing');
      bodyEl.setAttribute('contenteditable', 'true');
      bodyEl.focus();
      const range = document.createRange();
      range.selectNodeContents(bodyEl);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    });
    const onItbBlur = e => {
      const bodyEl = block.querySelector('.itb-text');
      if (bodyEl && !block.contains(e.relatedTarget)) {
        block.classList.remove('editing');
        bodyEl.setAttribute('contenteditable', 'false');
        window.triggerAutoSave?.();
      }
    };
    block.addEventListener('focusout', onItbBlur);
    block.querySelectorAll('[contenteditable], .itb-text, .itb-icon').forEach(el => el.setAttribute('draggable', 'false'));

    /* ★1017t1m2 — itb-icon 클릭 → 인포그래픽 칸과 «같은» 아이콘 팝오버(#grd-ifg-iconpop).
       현빈 「👉 해결안된듯? grd-ifg-iconpop 해당 패널이 뜨게 하란거였는데」 — 전엔 바로 파일 선택창이 떴다.
       ★여는 자·커밋 꼴은 인포그래픽 것을 그대로 쓴다(window 다리 · 이 파일의 기존 관례):
         openIfgIconPopover(앵커, 고른 것 받는 자) · ifgSvgToIconSrc(svg → data URI) · updateIconTextBlock({imgSrc}).
       ★팝오버를 못 띄우면(모듈 미적재) ★옛 길(파일 선택창)로 그대로 간다 — 「눌렀는데 아무 일도 없다」가 제일 나쁘다.
       ★이력 = push-before 한 칸(옛 업로드 길과 같은 자리에서).
       ★113 — 막혔던 사진 문을 팝오버 «안» 「사진 올리기」로 다시 연다: 넷째 인자 { onUpload } 는 «이 부르는 쪽만» 켠다
         (인포그래픽 칸 팝오버는 안 넘기므로 그 항목 0 — 현빈 「인포그라피 블럭에서는 이미지 넣을 일이 없어」).
         셋째 인자 look 은 인포그래픽 룩({set, variant})이라 여긴 undefined(기본 룩). */
    /* ★ICONTEXT-ICON-DBLCLICK-OPENS-PANEL-01(현빈 0.9.12) — 아이콘 «한 번» 클릭 = 블럭 선택만(위 블럭 click 으로 흘려 보낸다) · «더블클릭» = 이 팝오버.
       stopPropagation 은 블럭 dblclick(글자 편집 진입)으로 새지 않게. */
    block.querySelector('.itb-icon')?.addEventListener('dblclick', e => {
      e.stopPropagation();
      if (block.dataset.leadKind === 'shape') return;   // 234 ② 도형 머리표 = 아이콘 고르기 팝오버 안 엶
      itbOpenIconPick(block, block.querySelector('.itb-icon'));
    });
  }

  if (isDivider) {
    applyDividerStyle(block);
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showDividerProperties(block);
    });
  }

  if (isBridge) {
    // 브릿지: divider와 동일한 클릭-선택 (정적 블록이라 applyDividerStyle 같은 재렌더 없음)
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showBridgeProperties?.(block);
    });
  }

  /* grid/infocard: bridge와 동일한 클릭-선택 (dataset 모델 정적 블록)
     ★쿠폰도 ★여기에 얹는다(2026-10-07) — ⛔제 핸들러를 새로 만들지 않는다. 그러면 프레임 안 선택·
       ⌘/⇧ 다중선택·레이어 하이라이트·showHandlesFor 가 ★한 벌 더 생겨 조용히 갈라진다. */
  for (const [flag, showFn] of [[isGrid, 'showGridProperties'], [isInfoCard, 'showInfoCardProperties'], [isInnerCard, 'showInnerCardProperties'], [isModal, 'showModalProperties'], [isQA, 'showQAProperties'], [isCoupon, 'showCouponProperties'], [isCert, 'showCertProperties'], [isSlide, 'showSlideProperties'], [isQuote, 'showQuoteProperties'], [isRadial, 'showRadialProperties'], [isTableB, 'showTableProperties']]) {
    if (!flag) continue;
    block.addEventListener('click', e => {
      e.stopPropagation();
      /* ★G19 — 그리드 «밑» 자식 블럭(.grd-children 안)을 누른 클릭은 «그 블럭의 것»이다. 자식 처리기가 이미 골랐다 —
         여기서 그리드를 다시 고르면 방금 고른 자식이 풀린다. 그릇 자체(자식 사이 빈 곳)를 누른 것만 그리드 클릭이다. */
      if (showFn === 'showGridProperties') {
        const _kb = e.target && e.target.closest ? e.target.closest('.grd-children') : null;
        if (_kb && _kb.parentElement === block && e.target !== _kb) return;
        /* ★t5-12ⓑ — 원 줄 «위» 블럭(.grd-circle-kids 안)도 같다 — 그 블럭의 클릭이다(그릇은 셸 «안» 원에 산다). */
        const _ck = e.target && e.target.closest ? e.target.closest('.grd-circle-kids') : null;
        if (_ck && block.contains(_ck) && e.target !== _ck) return;
      }
      /* 인라인 편집 중이면 선택/패널 재생성을 하지 않는다 — 캐럿 이동·글자 선택이 우선
         (텍스트/아이콘텍스트 블록과 같은 규약. .editing 은 grid 만 붙으므로 infocard/innercard 무영향)
         ★단 «클래스만» 보고 믿지 않는다 — 포커스된 요소가 DOM 에서 제거되면 Chromium 은 blur 를
           «안» 준다(재렌더가 그 상황을 만든다). 그때 .editing 이 고착되면 블록이 영영 안 눌린다.
           실제 contenteditable 이 살아있는지로 확인하고, 아니면 여기서 스스로 걷어낸다. */
      if (block.classList.contains('editing')) {
        if (block.querySelector('[contenteditable="true"]')) return;
        block.classList.remove('editing');
      }
      const sec = block.closest('.section-block');
      /* ★278행 — 드릴한 그리드에서 ⇧클릭 = 칸 범위 넓히기(구글 시트) · 블럭 넣고빼기로 가면 그리드가 풀려 ⌘M 이 섹션 합치기가 됐다 */
      if (showFn === 'showGridProperties' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && window.grdExtendRangeClick?.(block, e.target)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      if (_isInsideUnselectedFrame(block)) {
        e.stopPropagation();
        const ss = _getParentFrame(block);
        window.deselectAll?.();
        const parentSec = ss.closest('.section-block');
        if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
        ss.classList.add('selected');
        window._activeFrame = ss;
        window.highlightBlock?.(ss, ss._layerItem);
        window.showFrameProperties?.(ss);
        return;
      }
      /* ★0918 grid: deselectAll 이 활성줄을 지운다(블럭 떠남 = 줄 선택 해제) — D5(줄 있는 칸의
         여백 클릭 시 선택 유지)를 위해 «지우기 전» 값을 잡아 둔다. ⛔순서 뒤집으면 조용히 깨진다. */
      const _grdPrevAddr = showFn === 'showGridProperties' ? (window.grdGetActiveLine?.(block) || null) : null;
      /* ★0918r2 grid(T-058, 피그마식) — 첫 클릭 = 블럭 선택, «이미 이 블럭만 선택된» 상태의 클릭 = 줄 선택.
         이 판정도 deselectAll «전»이어야 한다(뒤에서 재면 selected 가 방금 지워져 늘 false →
         줄 선택이 영영 불가능). ⛔순서 뒤집기 금지 — 유닛 소스 가드가 지킨다. */
      const _grdWasSelected = showFn === 'showGridProperties' ? _gridWasCanvasSelected(block) : false;
      window.deselectAll();
      _restoreParentFrameSelected(block);
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      /* ★그리드는 «누른 줄»의 주소를 같이 넘긴다 — 패널이 그 줄의 Typography·Fill 을 띄운다
         (bn2 의 [data-line-idx] 선례와 같은 모양, 이 파일 위쪽).
         ⛔DOM 순서로 역산하지 않는다 — 렌더러가 심어 둔 data-r/data-c/data-line 이 정본이고,
           그걸 읽는 판정은 _gridEditable «하나»다(글자를 안 담는 gap/image/중첩 줄은 null).
           여기서 자기 벌을 만들면 「어느 줄이 편집 대상인가」가 두 벌이 되어 조용히 갈라진다.
         ★2번째 인자는 «선택적»이다 — 다른 셋(infocard/innercard/modal)은 그냥 무시한다. */
      let _grdAddr;
      if (showFn === 'showGridProperties') {
        /* ★_gridAddrAt — 줄(글자/이미지/갭)과 «진짜 빈 셀」을 모두 잡는다(위 정의).
           undefined 면 «기존 선택 유지」다(줄이 있는 셀의 여백 클릭 — D5 와 같은 보호). */
        let _at = _gridAddrAt(e.target, block);
        /* ★NEW-현빈QA-GRID-TWOCELL-ROW-DELETE-AND-ALIGN-01 D1⒜(현빈 261110) — 두 칸 안 «빈 열» 자리(.grd-nested-col-empty)를 누르면
           (블럭이 이미 골라진 둘째 클릭 = 드릴다운 규약 그대로) 그 열에 글 줄 하나를 넣고 그 줄로 간다.
           넣는 길 = 패널 「+ 줄 추가」와 같은 grdAddLine ＋ 중첩 열 주인(⌘Z 한 번). 빈 열엔 «고를 줄»이 없어 주소를 새로 만들지 않고 줄을 만든다. */
        const _emptyCol = _grdWasSelected && e.target && e.target.closest ? e.target.closest('.grd-nested-col-empty[data-ncol]') : null;
        if (_emptyCol && block.contains(_emptyCol)) {
          const d = _emptyCol.dataset, r = Number(d.r), c = Number(d.c), H = window.grdNestColHost?.(block, r, c, Number(d.nroot), Number(d.ncol));
          const res = H && window.grdAddLine?.(block, { r, c }, null, window.grdNewLineSpec?.('body') || { type: 'body', text: '' }, {}, H);
          if (res && res.ok) _at = H.addrOf(r, c, res.li);
          else window.grdToastImgFail?.(res);
        }
        /* ★0918 grid: undefined 를 넘기지 않는다(= 옛 줄 되살리기). 칸 밖(테두리·패딩·gap)은
           null = 블럭 전체 선택, 줄 있는 칸의 여백은 직전 줄 유지(D5). 판정은 prop-grid.js 한 곳. */
        const _cellEl = e.target && e.target.closest ? e.target.closest('.grd-cell') : null;
        const _insideCell = !!(_cellEl && _cellEl.closest('.grid-block') === block);
        _grdAddr = window.grdResolveClickAddr
          ? window.grdResolveClickAddr({ at: _at, prevAddr: _grdPrevAddr, insideCell: _insideCell, wasSelected: _grdWasSelected })
          : (!_grdWasSelected ? null : (_at !== undefined ? _at : (_insideCell ? _grdPrevAddr : null)));
        /* ★줄 «복수선택» (티켓 ⑤) — ⇧=범위 · ⌘/Ctrl=토글. 판정·규칙은 prop-grid.js 한 곳에 있고
           여기서는 «어떤 키가 눌렸나»만 넘긴다(두 벌로 갈라 두지 않는다).
           ⛔이 줄이 _grdAddr 을 바꾸지는 «않는다» — 패널이 보는 줄은 종전대로 마지막에 누른 줄이다. */
        window.grdApplyLineSelClick?.(block, _grdAddr, { shift: e.shiftKey, meta: e.metaKey || e.ctrlKey });
      }
      /* ★쿠폰 — 누른 «글자 칸»의 이름을 2번째 인자로 넘긴다(현빈: 「우측 패널은 캔버스에서
         ★고른 칸만 열린다」). 선례 = 바로 위 bn2 의 [data-line-idx] · 그리드의 _grdAddr.
         ★렌더러가 심어 둔 data-cpn-slot 이 ★정본이다 — ⛔DOM 순서로 역산하지 마라.
         ★배경(글자 아닌 곳)을 누르면 undefined 를 넘긴다 ⇒ 패널은 «열려 있던 칸을 그대로» 둔다
           (showCouponProperties 가 slotKey===undefined 를 「바꾸지 말라」로 읽는다).
         ⛔아래 호출줄의 변수 이름(_grdAddr)을 ★고치지 마라 — tests/unit/grid-active-line-reset.mjs:229
           와 grid-line-typo.test.js:284 가 ★그 글자를 소스에서 찾는다. 이름이 그리드 꼴인 것은
           «두 검사를 살려 두기 위해» 일부러 둔 것이다. */
      if (showFn === 'showCouponProperties') {
        const _sl = e.target && e.target.closest ? e.target.closest('[data-cpn-slot]') : null;
        if (_sl && block.contains(_sl)) _grdAddr = _sl.dataset.cpnSlot;
      }
      window[showFn]?.(block, _grdAddr);
      /* ★0922 T-058 — 걸쇠는 showGridProperties «뒤»에 건다. 그 호출이 _grdAddr===null 일 때
         걸쇠를 푸는데(블럭 단위 선택 신호), 여기서 다시 걸어야 «칸 밖(gap/테두리)을 눌러
         블럭에 머문 뒤 줄을 누르면 내려간다»는 드릴다운이 살아 있다. ⛔앞으로 옮기지 마라. */
      if (showFn === 'showGridProperties') window.grdMarkCanvasDrill?.(block);
      /* ★핸들도 «여기서» 띄운다 — 이 루프엔 호출이 아예 없어서 모달을 클릭하면
         선택 테두리(오버레이)는 그려지는데 «모서리 점»만 안 나왔다(실측 handleCount 0).
         showHandlesFor 는 블록 종류를 스스로 가른다 ⇒ 분기가 없는 grid/infocard/innercard 는
         no-op 이고(실측 확인), modal 만 새로 잡힌다. */
      window.showHandlesFor?.(block);
    });
  }

  /* 그리드 캔버스 인라인 편집 — 줄 더블클릭으로 진입 (P1.5).
     블록에 «위임»으로 건다 — renderGridBlock 이 innerHTML 을 통째로 갈아끼우므로
     줄마다 바인딩하면 재렌더 한 번에 전부 죽는다. */
  if (isGrid) {
    block.addEventListener('dblclick', e => {
      /* ★e.target 이 아니라 elementFromPoint 를 «먼저» 본다.
         앞선 줄의 커밋이 innerHTML 을 갈아끼웠으면 첫 클릭의 타깃이 이미 detach 돼
         dblclick 타깃이 .grid-block 까지 올라온다(그러면 closest 가 null → 편집이 안 열린다).
         텍스트 블록의 dblclick 도 같은 이유로 elementFromPoint 로 대상을 고른다(이 파일 isText 분기). */
      const atPoint = document.elementFromPoint(e.clientX, e.clientY);
      const node = (atPoint && block.contains(atPoint)) ? atPoint : e.target;
      /* ★0.9.13 201행(현빈 ⓑ «에셋블럭 방식» · 지디 (가) 두 겹) — 인포그래픽(data-ifg-preset)은 편집 모드 «밖» 더블클릭 = 인포그래픽 편집(틀 고정 · 안 내용 배율 · js/blocks/grid-ifg-edit.js).
         편집 모드 «안» 더블클릭은 아래 옛 갈래(아이콘 고르개 · 글줄 글자 편집) 그대로 = 한 겹 더. 글자 바로 고치기는 Enter(그대로). */
      if (block.dataset.ifgPreset && !window.isIfgEditing?.(block) && window.enterIfgEditMode?.(block)) { e.stopPropagation(); return; }
      /* ★t5-12ⓑ — 원 줄 «위» 블럭(.grd-circle-kids 안) 더블클릭은 그 블럭의 것(제 처리기가 편집을 연다) — 그리드는 손 뗀다. */
      { const _ck = node && node.closest ? node.closest('.grd-circle-kids') : null;
        if (_ck && block.contains(_ck) && node !== _ck) return; }
      /* ★t5-14 — 원형 이미지 줄 «안 글자»(.grd-img-circle-text) 위 더블클릭 → 그 글자를 캔버스에서 고친다.
         현빈 원문: 「grd_yb8d4_0z2o2u9에서 텍스트 추가한 뒤에, 원형을 클릭하면 왜 gui가 뜨는지?, 그리고 캔버스에서 텍스트 바로 수정할 수 있게 해줘」
         ★맨 앞이어야 한다 — 글자칸은 .grd-img-frame[data-line] «안»에 산다 ⇒ 아래 세 가지(인포그래픽·빈 슬롯·크롭)가 먼저 집는다.
         ⛔2026-10-07 ㉠-a(prop-grid.js G20 머리 「원형 줄의 더블클릭은 이미 둘 다 차 있다」)는 그대로다 —
           이 가지는 «글자 위»만 집는다. 원(도형) 위 더블클릭은 아래로 흘러 파일창·크롭 그대로(지디 GO 범위 · tests/dom/t5-14 ⒜).
         ⛔`_gridEditable` 을 넓히지 «않는다» — 위 «중첩 duo 글자» 가지와 같은 꼴(먼저 집고 return 하는 형제 가지). */
      const cText = node && node.closest ? node.closest('.grd-img-circle-text') : null;
      const cFrame = cText ? cText.closest('.grd-img-frame[data-line]') : null;
      if (cText && cFrame && block.contains(cFrame)) {
        const r = Number(cFrame.dataset.r), c = Number(cFrame.dataset.c), li = Number(cFrame.dataset.line);
        if (Number.isInteger(r) && Number.isInteger(c) && Number.isInteger(li)) {
          e.stopPropagation();
          _gridCircleTextBeginEdit(block, cText, { r, c, li }, e);
          return;
        }
      }
      /* ★★인포그래픽 «아이콘» 더블클릭 → 내장 아이콘 고르개 팝오버 (1017t1i2 · 2026-10-20)
         현빈 원문: 「인포그래픽 블럭의 경우 특수하게 ★아이콘을 더블클릭하면 svg를 바로 교체할수
           패널이 나타났었지 않니?? … 이 방식이 좋은것 같아」 ＋ 「인포그라피 블럭에서는 이미지 넣을 일이 없어」.
         ★아래 두 가지(⑴빈 슬롯 파일창 ⑵프레임 크롭 편집)보다 ★먼저 묻는다 — ★가로채는 자리다.
         ★판정은 ★js/blocks/grid-ifg-icons.js `ifgIconDblclick` ★한 곳이 쥔다(⛔여기서 갈라 두 벌로 만들지 마라):
           ⒜ 블럭에 `data-ifg-preset` 표식이 있나  ⒝ 그 줄의 imgSrc 가 ★아이콘(빈 값 ∪ svg data URI)인가.
         ★⒝가 ★왜 있나 — 「인포그래픽엔 사진이 없다」는 ★전제이지 ★가드가 아니다. 사진이 들어오는 길
           (우클릭 교체 · 패널 · 스크래치 끌어놓기 · MCP)은 ★표식을 안 본다 ⇒ ⒝ 없이 가로채면
           ★2026-09-25 현빈의 «프레임 안 크롭 편집»이 그 사진에서 ★영영 안 열린다. 까닭은 그 파일 머리말.
         ★false = 「내 일이 아니다」 ⇒ ★아래 옛 두 가지로 ★그대로 흘러간다. ⛔return 을 위로 올리지 마라.
         ⛔이 파일은 grid-ifg-icons.js 를 import 하지 않는다 — window 다리는 기존 관례 그대로. */
      const ifgFrame = node && node.closest ? node.closest('.grd-img-frame[data-line]') : null;
      if (ifgFrame && block.contains(ifgFrame) && window.ifgIconDblclick?.(block, ifgFrame)) {
        e.stopPropagation();
        return;
      }
      /* ★빈 이미지 슬롯 더블클릭 → 파일 선택(T-B, prop-table.js `_bindTableRowImg` 의
         더블클릭 관용구 재사용). 우클릭 메뉴·프로퍼티 패널 [이미지 선택…]과 같은
         FileReader→dataURL→patchCell{lineIndex,imgSrc} 경로다. */
      /* ★1109t1A2 — 중첩 열 안 빈 슬롯(data-npath)도 같은 입구 — 주소 = lineIndex:nroot ＋ np(patchCell 의 중첩 쓰기 길). */
      const emptyImg = node && node.closest ? (node.closest('.grd-img-empty[data-line]') || node.closest('.grd-img-empty[data-npath]')) : null;
      if (emptyImg && block.contains(emptyImg)) {
        e.stopPropagation();
        const np = emptyImg.dataset.npath;
        const r = Number(emptyImg.dataset.r), c = Number(emptyImg.dataset.c), li = Number(np ? emptyImg.dataset.nroot : emptyImg.dataset.line);
        if (!Number.isInteger(r) || !Number.isInteger(c) || !Number.isInteger(li)) return;
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = () => {
          const file = input.files[0];
          /* ★사람이 고른 파일 — 바이트로 거르고 trusted 로 커밋한다(2026-09-20, 0920b-grid-image).
             ★파일 입구 «셋»(우클릭 「이미지 교체」·패널 [이미지 선택…]·이 더블클릭)이 «같은 게이트
               + 같은 토스트»를 쓴다. 세는 자 = tests/unit/grid-callsite-ssot.test.mjs 의
               「UI 파일 입구 3곳」.
             ⛔여기 적혀 있던 「네 입구(…·아이콘)」는 틀린 명부였다(2026-09-26 정정): 아이콘은
               파일창이 아니라 Iconify 피커라 이 게이트를 안 지난다. 그리고 그날 우클릭
               「이미지 추가」가 파일창을 아예 안 열게 되면서(빈 이미지 줄만 넣는다) 이 게이트를
               지나는 자리는 셋으로 굳었다.
             ⛔이 파일은 prop-grid.js 를 import 하지 않는다 — window 다리는 기존 관례 그대로. */
          if (!window.grdImageFileOk?.(file)) return;
          const reader = new FileReader();
          reader.onload = async ev => {
            const src = await window.grdAssetSrcFor(block, ev.target.result); if (!src) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
            window.grdToastImgFail?.(window.updateGridBlock?.(block.id,
              { patchCell: { r, c, lineIndex: li, ...(np ? { np } : {}), imgSrc: src } }, { trusted: true }));
          };
          reader.readAsDataURL(file);
        };
        input.click();
        return;
      }
      /* ★그림이 «들어 있는» 프레임 더블클릭 → 프레임 안 크롭 편집(2026-09-25).
         현빈: 「에셋블럭처럼 더블클릭하면 프레임 안에서 위치를 맞출 수 있어야 한다」.
         ⛔`_gridEditable` 을 넓히지 «않는다» — 이 파일 위쪽(134~136행)이 「넓히면 이미지/갭
           줄에 contenteditable 이 붙는 부작용이 생긴다」고 못 박아 뒀다. 바로 위 «빈 슬롯»
           가지와 같은 꼴로, 먼저 집고 return 하는 형제 가지를 세운다. */
      const imgFrame = node && node.closest
        ? node.closest('.grd-img-frame[data-line]:not(.grd-img-empty)') : null;
      if (imgFrame && block.contains(imgFrame)) {
        e.stopPropagation();
        const r = Number(imgFrame.dataset.r), c = Number(imgFrame.dataset.c), li = Number(imgFrame.dataset.line);
        if (!Number.isInteger(r) || !Number.isInteger(c) || !Number.isInteger(li)) return;
        window.enterGridImageEditMode?.(block, { r, c, li });
        return;
      }
      /* ★★중첩(duo) «안»의 글자 줄 더블클릭 → 그 줄을 인라인 편집한다 (현빈 0927 실기 지적:
           「나란히 두 칸으로 두기 줄은 추가가 되는데, 더블클릭 후 입력이 안 되네」).
         ⛔`_gridEditable` 을 넓히지 «않는다» — 이 파일 위쪽(134~136행)의 그 경고 그대로다.
           바로 위 «빈 슬롯»·«이미지 프레임» 가지와 «같은 꼴»로, 먼저 집고 return 하는 형제 가지다.
         ★왜 `_gridEditable` 이 못 집었나 — 중첩 안 줄은 `data-line` 을 «안» 가진다
           (속성은 data-r·data-c·data-nroot·data-npath 뿐이다. 실측: 판 a5478dd3).
           그 술어는 `closest('[data-line]')` 로 찾으므로 «품은 duo 줄»을 집거나 null 이 된다.
           ⛔중첩 안 줄에 `data-line` 을 찍어 푸는 길은 «안 간다» — grid-block.js 가 그 이름의
             뜻이 바뀐다고 못 박아 뒀다(그 주석이 세는 자까지 적어 뒀다).
         ★host 규약은 _gridEditable 과 «같다» — `.grd-line` 이면 자신, 아니면 안쪽 `.grd-badge`.
           실측으로 확인했다: 중첩 안 줄의 class 는 `grd-line grd-body` 다. */
      const nestEl = node && node.closest
        ? node.closest('[data-r][data-c][data-nroot][data-npath]') : null;
      if (nestEl && block.contains(nestEl)) {
        const nr = Number(nestEl.dataset.r), nc = Number(nestEl.dataset.c);
        const nli = Number(nestEl.dataset.nroot), np = nestEl.dataset.npath;
        const nhost = nestEl.classList.contains('grd-line')
          ? nestEl : nestEl.querySelector(':scope > .grd-badge');
        /* ⛔글자를 «담는» 줄만 — 중첩 안 gap/image 줄은 host 가 없어 여기서 떨어진다
           (그게 _gridEditable 이 바깥에서 하는 것과 같은 가름이다). */
        if (nhost && Number.isInteger(nr) && Number.isInteger(nc) && Number.isInteger(nli) && np) {
          e.stopPropagation();
          _gridBeginEdit({ block, line: nestEl, host: nhost, r: nr, c: nc, li: nli, np }, e);
          return;
        }
      }
      const hit = _gridEditable(atPoint) || _gridEditable(e.target);
      if (!hit || hit.block !== block) return;   // gap/image 줄 = 편집 대상 아님
      e.stopPropagation();
      _gridBeginEdit(hit, e);
    });
  }

  /* ── modal: 슬롯 인라인 편집 ──
     ★grid 와 «같은 규율»이다 — dataset 이 진실이므로 blur 에서 DOM 을 편집 «전»으로 되돌린 뒤
       dataset 에 커밋하고 재렌더한다(히스토리 스냅샷이 「옛 dataset + 새 글자」로 어긋나는 것 방지). */
  if (isModal) {
    block.addEventListener('dblclick', e => {
      /* ★두 후보를 «둘 다» 본다 — grid 의 dblclick 과 같은 규약.
         앞선 커밋이 innerHTML 을 갈아끼웠으면 첫 클릭 타깃이 detach 돼 elementFromPoint 가
         엉뚱한 요소를 준다. 그때 e.target 으로 폴백하지 않으면 편집이 «안 열린다». */
      const _slot = (n) => {
        const s = n && n.closest ? n.closest('[data-mdl-slot]') : null;
        return (s && block.contains(s)) ? s : null;
      };
      const host = _slot(document.elementFromPoint(e.clientX, e.clientY)) || _slot(e.target);
      if (!host) return;
      e.stopPropagation();
      if (host.getAttribute('contenteditable') === 'true') return;
      block.classList.add('editing');          // 드래그·삭제키 가드가 이걸 본다
      host.setAttribute('contenteditable', 'true');
      // 부모 row 가 draggable 이라 안 끄면 «글자 드래그 선택»이 블록 드래그가 된다
      host.setAttribute('draggable', 'false');
      host._mdlBefore = mdlReadText(host);
      host._mdlWasPh  = host.dataset.isPlaceholder === 'true';
      if (!host._mdlEditBound) {
        host._mdlEditBound = true;
        host.addEventListener('blur', () => _modalEndEdit(block, host));
        host.addEventListener('keydown', ev => {
          if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); host.blur(); }
        });
      }
      host.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        const r = document.createRange();
        if (host._mdlWasPh) r.selectNodeContents(host);   // 안내문구면 전체 선택 → 타이핑으로 즉시 교체
        else {
          const cr = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
          if (cr) { sel.addRange(cr); return; }
          r.selectNodeContents(host); r.collapse(false);
        }
        sel.addRange(r);
      }
    });
  }

  /* ── ★quote: 글 ★인라인 편집 (현빈 2026-10-10 `1010t2c1-①`) ──
     ★★편집 host 는 ★`.tb-qt-body` ★하나다 — ⛔줄(`.tb-qt-line`)마다 열지 마라:
       ★v1 모델은 ★글이 ★한 덩이(`dataset.text`)이고 ★줄은 ★렌더가 쪼갠다(quote-block.js 머리말 「v1 스택 = 엔터로 나눈다」)
       ⇒ ★줄마다 열면 ★★«엔터로 줄을 나누는 길»이 ★막힌다.
     ★두 후보를 ★둘 다 본다 — ★모달 dblclick 과 ★같은 규약(앞 커밋이 innerHTML 을 갈아끼웠으면
       첫 클릭 타깃이 detach 돼 `elementFromPoint` 가 엉뚱한 요소를 준다).
     ⛔`RETAIN_ON_PANEL_BLUR_SEL`·`KEEP_FOCUS_HOST_SEL`(`js/props/_text-selection.js:74,80`)에
       ★`.quote-block` 을 ★더하지 ★않았다 — ★패널 적용이 ★블럭을 ★통째로 다시 그리는 꼴이라
       ★포커스를 붙잡으면 ★아직 커밋 안 된 글자가 ★사라진다. ★그 파일이 ★그 가름을 ★이미 적어 뒀다. */
  if (isQuote) {
    block.addEventListener('dblclick', e => {
      const _body = (n) => {
        const b = n && n.closest ? n.closest('.tb-qt-body') : null;
        return (b && block.contains(b)) ? b : null;
      };
      const host = _body(document.elementFromPoint(e.clientX, e.clientY)) || _body(e.target);
      if (!host) return;
      e.stopPropagation();
      if (host.getAttribute('contenteditable') === 'true') return;
      block.classList.add('editing');          // 드래그·삭제키 가드가 이걸 본다
      host.setAttribute('contenteditable', 'true');
      host.setAttribute('draggable', 'false'); // 부모 row 가 draggable — 안 끄면 글자 드래그 선택이 블록 드래그가 된다
      host._qtBefore = mdlReadText(host);
      /* ★안내문구인가 — ★`_lineEl` 이 그때만 ★`data-is-placeholder` 를 박는다(quote-block.js:259) */
      host._qtWasPh = !!host.querySelector('[data-is-placeholder="true"]');
      if (!host._qtEditBound) {
        host._qtEditBound = true;
        host.addEventListener('blur', (ev) => _quoteEndEdit(block, host, ev));
        host.addEventListener('keydown', ev => {
          if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); host.blur(); }
        });
      }
      host.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        const r = document.createRange();
        if (host._qtWasPh) r.selectNodeContents(host);   // 안내문구면 전체 선택 → 타이핑으로 즉시 교체
        else {
          const cr = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
          if (cr) { sel.addRange(cr); return; }
          r.selectNodeContents(host); r.collapse(false);
        }
        sel.addRange(r);
      }
    });
  }

  /* ── ★확대블럭(zoom): 글자 층 인라인 편집 (현빈 2026-10-18 `1018t1-h8c`) ──
     ★모달 dblclick(위 `isModal`)의 ★꼴을 본뜬다 — 다만 ★과녁 찾기가 ★다르다. ★까닭을 적는다:
       ★모달 슬롯은 ★포인터를 ★받는다 ⇒ `document.elementFromPoint` 가 ★슬롯을 준다.
       ★확대블럭의 글자 층은 ★평소 `pointer-events:none` 이다(css/editor-blocks.css `.zoom-text`)
         — ★그래야 ★글자 위를 ★끌어서 ★블록을 ★옮길 수 있다(이 블럭은 ★플로팅이라 ★끌기가 본업이다).
       ⇒ ★`elementFromPoint`·`e.target` 은 ★둘 다 ★«블록»을 준다 ⇒ ★모달 꼴로는 ★한 번도 안 열린다.
       ⇒ ★층을 ★직접 집고(`querySelector`) ★누른 점이 ★그 상자 안인가를 ★사각형으로 잰다.
     ★층이 ★없으면(글자 끔 · `textMarkup` 이 빈 문자열) ★조용히 지나간다 — ★옛 블록의 더블클릭은 ★그대로다.
     ⛔`contenteditable="true"` 가 되는 ★그 순간 ★CSS 가 `pointer-events:auto` 로 바꾼다
       ⇒ ★캐럿·드래그 선택이 ★그때부터 ★먹는다. ★끝나면 ★속성이 떨어져 ★다시 ★none 이다. */
  if (isZoom) {
    block.addEventListener('dblclick', e => {
      const host = block.querySelector?.(':scope > .zoom-clip > .zoom-text');
      if (!host) return;
      const r = host.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      e.stopPropagation();
      if (host.getAttribute('contenteditable') === 'true') return;
      block.classList.add('editing');          // ★이동 드래그·삭제키 가드가 이걸 본다
      host.setAttribute('contenteditable', 'true');
      host.setAttribute('draggable', 'false'); // 모달·인용구와 같은 까닭(조상이 draggable 일 수 있다)
      host._zmBefore = mdlReadText(host);
      host._zmWasPh  = host.dataset.isPlaceholder === 'true';
      /* ⚠️리스너는 ★이 노드에 ★한 번만 건다 — ★renderZoomBlock 이 innerHTML 을 통째로 갈아끼우므로
         ★층은 ★매 렌더마다 ★새 노드다 ⇒ ★중복이 안 쌓인다(모달 슬롯과 ★같은 규약). */
      if (!host._zmEditBound) {
        host._zmEditBound = true;
        host.addEventListener('blur', () => _zoomEndEdit(block, host));
        host.addEventListener('keydown', ev => {
          if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); host.blur(); }
        });
      }
      host.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        const rg = document.createRange();
        if (host._zmWasPh) rg.selectNodeContents(host);   // 안내문구면 전체 선택 → 타이핑으로 즉시 교체
        else {
          const cr = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
          if (cr) { sel.addRange(cr); return; }
          rg.selectNodeContents(host); rg.collapse(false);
        }
        sel.addRange(rg);
      }
    });
  }

  if (isMockup) {
    block.addEventListener('click', e => {
      e.stopPropagation();
      const sec = block.closest('.section-block');
      if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(block, sec); return; }
      window.deselectAll();
      block.classList.add('selected');
      window.syncSection(sec);
      window.highlightBlock(block, block._layerItem);
      window.setBlockAnchor?.(block);
      window.showMockupProperties?.(block);
      showMockupHandles(block);
    });
  }

  // hover ↔ layer item (frame-aware)
  block.addEventListener('mouseenter', () => {
    const ss = _getParentFrame(block);
    if (ss && _isInsideUnselectedFrame(block)) {
      if (ss._layerItem) ss._layerItem.style.background = 'var(--ui-bg-card)';
      return;
    }
    if (block._layerItem) block._layerItem.style.background = 'var(--ui-bg-card)';
  });
  block.addEventListener('mouseleave', e => {
    const ss = _getParentFrame(block);
    if (ss && _isInsideUnselectedFrame(block)) {
      if (!ss.contains(e.relatedTarget)) {
        if (ss._layerItem && !ss._layerItem.classList.contains('active'))
          ss._layerItem.style.background = '';
      }
      return;
    }
    if (block._layerItem && !block._layerItem.classList.contains('active'))
      block._layerItem.style.background = '';
  });

  // 드래그 이벤트 (overlay-tb는 마우스 드래그 사용, HTML5 drag 제외)
  if (block.classList.contains('overlay-tb')) return;
  // TODO-QA(S-02): dragTarget이 .row로 설정되므로 flex/grid row 내 col 간 블록 개별 이동이 불가능.
  // section-inner.drop은 dragState.dragSrc(row 전체)를 이동시키며, .col에는 dragover/drop handler가 없음.
  // col 간 이동을 지원하려면 각 .col에 별도 drop zone 바인딩이 필요하며 (bindColDropZone),
  // dragSrc를 block 단위로 분리하고 drop 시 target col에 appendChild하는 로직이 요구됨.
  // 현재는 row 단위 이동만 가능 (사용자에게 col 간 이동 불가 안내 필요 or 기능 추가 필요).
  const dragTarget = isGap ? block : (block.closest('.frame-block[data-text-frame]') || _unitRow(block) || block);
  bindPlacementDrag(dragTarget, block);

  // 블록 우클릭 → 컨텍스트 메뉴
  block.addEventListener('contextmenu', e => {
    if (window._openBlockContextMenu) window._openBlockContextMenu(e, block);
  });
}

// fix(frame-p0#6): "프레임 자체 드래그"(flow 모드 frame-block, 선택 상태에서만 드래그) 부분을
// bindFrameDropZone에서 뺐다 — 드래그아웃으로 shape-frame 등이 absolute→flow로 전환될 때
// bindFrameDropZone 전체를 재호출하면(_subSecBound 리셋) click 등 다른 리스너까지 중복 부착되므로
// 이 부분만 독립적으로 재호출 가능하게 한다. ss._frameDragBound 가드로 리스너는 1회만 부착.
function _bindFrameOwnDrag(ss) {
  ss.setAttribute('draggable', (ss.dataset.sldCell === '1' || ss.dataset.gridCell === 'true') ? 'false' : 'true');   // + 그리드 칸(frame-grid.js) — 칸은 자리다(P2a H1)   // SLIDE-CELL-AS-FRAME-01 — 슬라이드 칸은 트랙이 자리를 정한다(끌어 빼기 0 · 순서는 패널 ↑↓)
  if (ss._frameDragBound) return;
  ss._frameDragBound = true;
  ss.addEventListener('dragstart', e => {
    // 자식 블록이 시작한 드래그가 버블링된 경우 — 이 핸들러는 프레임 자체 드래그만 처리
    // (preventDefault나 dragSrc 덮어쓰기로 자식 드래그를 깨뜨리면 안 됨)
    if (e.target !== ss) return;
    if (ss.dataset.sldCell === '1' || ss.dataset.gridCell === 'true') { e.preventDefault(); return; }   // + 그리드 칸(P2a H1)   // 슬라이드 칸 — 칸 자체 끌기 0(press-end 가 draggable 을 되켜도 여기서 막는다)
    // 선택된 프레임이 아니면 드래그 취소
    if (!ss.classList.contains('selected') && ss._gapSurfacePress) _pickFrameOnPress(ss);   // 면으로 친 gap 에서 시작한 끌기 — 누를 때 안 골랐으니 여기서 고른다
    if (!ss.classList.contains('selected')) { e.preventDefault(); return; }
    e.stopPropagation();
    _suppressDragSave();
    /* #255 곁(지디 OK) — 블럭 배경 틀(data-grid-bbg)은 그리드 부품: 틀 안 블럭이 이 그리드 하나뿐이면 틀째 끈다(빈 틀 띠 남음 0) · 거름 = frameGridBlockBgOff 와 같은 술어 */
    const _bbg = ss.parentElement?.dataset?.gridBbg === '1' ? ss.parentElement : null;
    ss._dragUnit = _bbg && ![..._bbg.children].some((c) => c !== ss && !c.classList.contains('frame-resize-handle') && !c.classList.contains('sec-bg-clip') && (isBlockEl(c) || !isEmptyShell(c))) ? _bbg : ss;
    dragState.dragSrc = ss._dragUnit;
    e._gdDragUnit = ss._dragUnit;   // 99 — 이번 이벤트 표식(위 블럭 dragstart 와 같은 꼴)
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    const ghost = document.createElement('div');
    ghost.style.cssText = 'position:fixed;top:-9999px;width:1px;height:1px;';
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 0, 0);
    setTimeout(() => ghost.remove(), 0);
    { const u = ss._dragUnit; requestAnimationFrame(() => { if (u && dragState.dragSrc === u) u.classList.add('dragging'); }); }   // dragend 가 먼저 오면 둘 다 null — 잡아 둔 u 로(샤샤 리뷰)
  });
  ss.addEventListener('dragend', (e) => {
    // P1.5 ⑴ — dragstart 와 같은 자: 프레임 «자체» 끌기만. 자식 블럭 끌기의 dragend 가 조상 프레임마다 올라와
    //   buildLayerPanel 을 그 수만큼 돌렸다(그리드 칸 → 호스트 = 2번 · 인텔 trace 90+83ms). 자식 정리는 블럭 dragend·document 캡처가 한다.
    if (e.target !== ss) return;
    _resumeDragSave();
    ss.classList.remove('dragging'); ss._dragUnit?.classList.remove('dragging');
    clearDropIndicators();
    if (dragState.dragSrc === ss || dragState.dragSrc === ss._dragUnit) dragState.dragSrc = null;
    ss._dragUnit = null;
    window.buildLayerPanel();
    window.triggerAutoSave?.();
  });
}

function _pickFrameOnPress(ss) {
  window.deselectAll?.();
  const parentSec = ss.closest('.section-block');
  if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
  ss.classList.add('selected');
  window._activeFrame = ss;
  window.highlightBlock?.(ss, ss._layerItem);
  window.showFrameProperties?.(ss);
  ss._pressPicked = true;   // 같은 누름의 click 이 «이미 고른 그대로»인지 본다(아래 click 의 _samePick)
}
/** 이 누름이 _pickFrameOnPress 로 고른 «그대로»인가 — 캔버스 .selected 가 이 프레임·그 섹션 둘뿐이고 편집 중인 것이 없다.
 *  (deselectAll 의 곁일 — 글 편집 확정·pushHistory·다중 고름·들어간 프레임·손잡이·패널 — 은 그 누름에서 이미 돌았다) */
function _samePick(ss, parentSec) {
  if (!ss._pressPicked || !ss.classList.contains('selected')) return false;
  const canvas = document.getElementById('canvas');
  if (!canvas || canvas.querySelector('.editing, .multi-selected')) return false;
  const sel = canvas.querySelectorAll('.selected');
  const want = parentSec ? 2 : 1;
  return sel.length === want && [...sel].every((el) => el === ss || el === parentSec);
}

/* 흐름 프레임의 «드롭 자리»(dragover·dragleave·drop). */
function _bindFrameFlowDrop(ss) {
  if (ss.dataset.textFrame === 'true' || ss._flowDropBound) return;
  ss._flowDropBound = true;
  const isShapeFrame = () => _isShapeFrameEl(ss);
  const inner = ss;
  let _rafId = null;

  const _placeIndicator = (clientX, clientY) => {
    /* ★P1.5 끌기 성능(GRID-FRAME-MODE-P15-01) — 표시선이 «이미 그 자리»면 DOM 을 안 만진다.
       옛 판은 rAF 마다 표시선을 떼고 다시 꽂았다(+ ss-drag-over 떼고 붙이기). 바뀜 하나하나가 조상들의 :has() 규칙을 다시 재게 해
       칸이 많은 프레임(그리드 8×8·칸당 10)에서 재계산 한 번에 요소 ≈6,000 · 끌기 p95 2~4배(추적 tests/measure/frame-grid-perf/drag-invalidation).
       ⛔G19(그리드 밑 자리)가 있을 수 있는 프레임(안에 .grid-block)은 종전 길 — 그 판정은 매번 다시 해야 한다. */
    if (ss.dataset.freeLayout !== 'true' && !inner.querySelector('.grid-block')) {
      const inds = document.querySelectorAll('.drop-indicator');
      if (inds.length === 1 && inds[0].parentElement === inner) {
        const after = getDragAfterElement(inner, clientY) || null;
        let nx = inds[0].nextElementSibling;
        while (nx && (nx === dragState.dragSrc || nx.classList.contains('sp2c-insert-indicator'))) nx = nx.nextElementSibling;
        if (nx === after) {
          document.querySelectorAll('.ss-drag-over').forEach(el => { if (el !== ss) el.classList.remove('ss-drag-over'); });
          return;
        }
      }
    }
    clearDropIndicators();
    /* G19 — 그리드 «밑» 자리(사각형 판정)면 표시선을 그 그릇 안에 그렸다(js/grid-children.js). */
    if (window.gridChildDragOver?.(inner, clientX, clientY, dragState.dragSrc)) return;
    if (ss.dataset.freeLayout === 'true') return;   // 자유 프레임은 놓는 자리가 좌표다 — 흐름 선은 틀린 자리를 가리켰다(t2-09)
    const after = getDragAfterElement(inner, clientY);
    const indicator = document.createElement('div');
    indicator.className = 'drop-indicator';
    if (after) inner.insertBefore(indicator, after);
    else inner.appendChild(indicator);
  };

  /* t2-09b — 진입 안 한 이 프레임의 자손 프레임은 pointer-events:none(css «덮개»)이라 그 위 dragover·drop 도 «여기»로 온다.
     포인터 아래 가장 깊은 프레임(_frameUnderPointer)이 이 프레임 안에 있으면 그 프레임의 처리기에 넘긴다(넘긴 이벤트는 버블하지 않는다). */
  const _handOffDeeper = (e) => {
    const sec = ss.closest('.section-block');
    const deeper = sec && _frameUnderPointer(e.clientX, e.clientY, dragState.dragSrc, sec);
    if (!deeper || deeper === ss || !ss.contains(deeper)) return false;
    e.preventDefault(); e.stopPropagation();
    if (_rafId) { cancelAnimationFrame(_rafId); _rafId = null; }
    ss.classList.remove('ss-drag-over');
    deeper.dispatchEvent(new DragEvent(e.type, { clientX: e.clientX, clientY: e.clientY, dataTransfer: e.dataTransfer, cancelable: true }));
    return true;
  };

  // 드래그오버 — 내부 블록 재배치 (shape frame은 drop 불가)
  inner.addEventListener('dragover', e => {
    if (!dragState.dragSrc) return;
    if (_handOffDeeper(e)) return;
    if (isShapeFrame()) return; // shape frame은 외부 블록 수신 차단
    /* ★그리드 호스트(frame-grid.js) — 칸 «사이»(간격)는 받는 자리가 아니다(호스트에 넣으면 없는 칸이 생긴다). 칸 위는 위 _handOffDeeper 가 칸에 넘긴다. */
    if (ss.dataset.layout === 'grid') { e.stopPropagation(); clearDropIndicators(); return; }
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (_rafId) return;
    const clientY = e.clientY, clientX = e.clientX;
    _rafId = requestAnimationFrame(() => {
      _rafId = null;
      if (!dragState.dragSrc) return;
      _placeIndicator(clientX, clientY);   // ★P1.5 — 앞의 clearDropIndicators 를 뗐다: _placeIndicator 가 «자리가 바뀔 때만» 스스로 지운다
      ss.classList.add('ss-drag-over');   // 표시선 «뒤»에 붙인다 — _placeIndicator 의 clearDropIndicators 가 테두리까지 지웠다(t2-09) · 이미 있으면 바뀜 0
    });
  });

  inner.addEventListener('dragleave', e => {
    if (!inner.contains(e.relatedTarget)) {
      if (_rafId) { cancelAnimationFrame(_rafId); _rafId = null; }
      ss.classList.remove('ss-drag-over');
      clearDropIndicators();
    }
  });

  /* 66행 — 캔버스 끌어 넣기의 «받기» 몸(아래 drop 리스너에서 글자 그대로 꺼냄 · dragState.dragSrc → src 만 바꿈).
     표시선(.drop-indicator)은 부르는 쪽이 먼저 세운다. 레이어 패널 넣기도 이 몸을 탄다(두 길 결과가 같게). */
  const _acceptDrop = (src, pt) => {   // pt = 놓은 점(캔버스 drop) — 자유 칸만 쓴다(#245 ⑤)
    window.pushHistory();
    const _fromKids = src.parentElement;   // G19 — 그리드 밑 그릇에서 끌어냈으면 비었을 때 걷는다(아래 끝에서)
    /* ★수지③(2026-10-08 · 지디 GO) — 「들어온 것」을 «정체»로 가린다: 넣기 «전» 프레임 자식의 참조 집합(클래스·표시 아님).
       아래 자유배치 끝 루프(「DOM 순서 변경 후 …」)가 이 집합 «밖»의 absolute 자식만 가운데·기존 바닥+16 아래로 옮기고, 이미 있던 자식은 손대지 않는다.
       수지 원문: 「기존에 프레임블럭 안에 있던 블럭들의 위치가 바뀌게 된다. 자유배치 모드인데 왜, 오브젝트 블럭이 들어옮에 따라 위치가 영향을 받는가」
       ⚠️전원 재적층은 09-05 결정이 «아니다» — 그 재적층(left:'0px' 하드코딩 포함)은 2026-04-11 분리(d62d9875) 때 이미 있었고,
         09-05(ee4a59e1)는 left 를 0 → 가운데로 바꾸기만 했다. (b) 인용의 주어는 「외부에서 들고 넣을 때」의 그것이다.
       ⛔이 설명을 아래 루프 주석으로 옮기지 마라 — tests/unit/frame-textcenter ④-e 가 그 주석부터 «1400자 창»을 읽는다(넘치면 빨강 · 2026-10-08 실측). */
    const _kidsBeforeDrop = new Set(inner.children);
    /* #245 ⑤ — 자유 칸 놓은 점은 «옮기기 전» 칸 상자로 잰다: 위 섹션 row 를 빼내면 칸이 그 높이만큼 올라가 세로 +64(미카사3 006b Logo) */
    const _atPt = pt && ss.dataset.gridCell === 'true' ? inner.getBoundingClientRect() : null, _psc = _atPt && inner.offsetWidth ? (_atPt.width / inner.offsetWidth) || 1 : 1;

    // 자유배치(absolute 자식) 프레임만 absolute 경로 — 그 외(fullWidth, 변환된 stack, 플래그 없는 stack 등)는 flow 경로
    const isFreeLayout = ss.dataset.freeLayout === 'true';
    /* ★365 — 정본에서 받는다. 손 사본이 33종 중 23종만 알아, 빠진 row 째 끌리는 6종(chat·coupon·quote·radial·laurel·qa)이 아래 row 경로에서 옮겨지지 못한 채 row 와 함께 지워졌다. */
    const BLOCK_SEL = window.SECTION_BLOCK_TYPE_SEL;
    const SS_W = 860; // 캔버스 기준 너비

    if (!isFreeLayout) {
      // ── flow 프레임(fullWidth/stack/일반): row/블록을 flow 레이아웃 그대로 유지 (absolute 변환 금지) ──
      const indicator = inner.querySelector('.drop-indicator');
      if (src.classList.contains('row')) {
        // row 통째로 재배치
        if (indicator) inner.insertBefore(src, indicator);
        else inner.appendChild(src);
      } else if (src.matches?.(BLOCK_SEL)) {
        // 단일 블록: row로 감싸서 삽입
        const existingRow = src.closest('.row');
        if (existingRow && existingRow.parentElement === inner) {
          // 이미 inner 안의 row → row째로 재배치
          if (indicator) inner.insertBefore(existingRow, indicator);
          else inner.appendChild(existingRow);
        } else {
          if (indicator) inner.insertBefore(src, indicator);
          else inner.appendChild(src);
        }
      } else if (src.classList.contains('frame-block')) {
        // 프레임 블록(text-frame, 카드 등): flow 위치만 이동, 배치 변환 없음
        if (!src.contains(inner)) {
          if (indicator) inner.insertBefore(src, indicator);
          else inner.appendChild(src);
        }
      }
    } else {
      // ── 고정 크기 프레임(shape frame 아닌 것): 기존 absolute 방식 ──
      // 블록을 absolute로 전환하는 헬퍼
      const makeAbsolute = (block, left, top) => {
        const _mp = framePadding(inner);   // F5: 안쪽 여백
        /* ★F3(2026-10-03) — 그리드는 폭을 «모델»로 받는다. 아래 style.width px 는 다음 renderGridBlock 이 100% 로 되돌려
           프레임 폭(764)이 되거나, 섹션 폭(860)이 그대로 들어와 프레임보다 넓었다 → T-088 클램프 x 범위 [0,0].
           규칙은 grid-block.js fitGridWidthToFreeFrame 한 곳. 모델이 폭을 주면 style.width 가 px 라 아래 줄은 안 탄다. */
        window.fitGridWidthToFreeFrame?.(block, inner);
        if (block.dataset?.fbW) { block.style.width = block.dataset.fbW + 'px'; block.style.marginLeft = ''; block.style.marginRight = ''; }   // ★330 — _placeInFreeFrame 과 같은 한 줄(Fixed 폭 px 그대로 · 온 폭 마진 걷기 · FD1)
        const w = block.offsetWidth || Math.round(SS_W * 0.5);
        block.style.position = 'absolute';
        block.style.left = (left + _mp.l) + 'px';
        block.style.top  = top  + 'px';
        if (!block.style.width || block.style.width === '100%') {
          block.style.width = Math.min(w, SS_W - _mp.l - _mp.r) + 'px';
        }
        block.setAttribute('draggable', 'false');
      };

      // row 또는 text-frame이 드롭된 경우
      if (src.classList.contains('row') || (src.classList.contains('frame-block') && src.dataset.textFrame === 'true')) {
        if (src.dataset.textFrame === 'true') {
          // text-frame: wrapper를 유지하고 text-frame 자체를 absolute로 전환
          // (text-block을 꺼내면 orphan이 되므로 금지)
          const existingAbsEls = [...inner.children].filter(b => b.style.position === 'absolute');
          const nextY = existingAbsEls.reduce((maxY, b) => {
            const by = parseInt(b.style.top || 0) + (b.offsetHeight || 0);
            return Math.max(maxY, by);
          }, 0);
          src.style.position = 'absolute';
          src.style.left     = framePadding(inner).l + 'px';   // F5
          src.style.top      = (nextY > 0 ? nextY + 16 : 0) + 'px';
          // absolute 전환 후 HTML5 drag 비활성화 — 이후 커스텀 mousemove drag 사용
          // (섹션에서 드롭 시 draggable="true"가 잔류하면 다음 드래그에서 회색이 됨)
          src.removeAttribute('draggable');
          src._dragBound = false; // 재바인딩 허용 플래그
          inner.appendChild(src);
          // width: asset/icon makeAbsolute와 동일하게 콘텐츠 폭으로 클램프(전폭 '100%' 비일관 제거).
          // append 후 측정해야 정확. 명시 px가 이미 있으면 보존(클램프 헬퍼 내부에서 정렬·측정 처리).
          if (window._clampTextFrameWidth) {
            if (!src.style.width || src.style.width === '' || src.style.width === '100%') {
              const _s0 = src.style.width, _d0 = src.dataset.width;   // 101 — 넣기 전 폭(흐름으로 나올 때 되돌릴 값)
              window._clampTextFrameWidth(src, inner);
              _markFlowFill(src, _s0, _d0);
            }
          } else if (!src.style.width || src.style.width === '') {
            src.style.width = innerFullWidth(inner);
          }
          // text-block rebind — bindBlock이 absolute 상태를 다시 평가하도록
          const _tb = src.querySelector('.text-block');
          if (_tb) { _tb._blockBound = false; bindBlock(_tb); }
        } else {
        // row: 블록 추출 후 absolute 전환, wrapper 제거
        const blocks = [...src.querySelectorAll(BLOCK_SEL)];
        const existingBlocks = [...inner.querySelectorAll(BLOCK_SEL)];
        let nextY = existingBlocks.reduce((maxY, b) => {
          const by = parseInt(b.style.top || 0) + (b.offsetHeight || 0);
          return Math.max(maxY, by);
        }, 0);
        if (nextY > 0) nextY += 16;
        blocks.forEach(block => {
          inner.appendChild(block);   // ★28 — 붙인 «뒤» 잰다(makeAbsolute 가 offsetWidth 를 px 로 굳힘). 앞에서 재면 옛 칸 row 안 폭이 박혔다(실앱: 칸 358 → F 안 표 358px) · 단일 블럭 갈래와 같은 차례
          makeAbsolute(block, 0, nextY);
          nextY += (block.offsetHeight || 60) + 16;
        });
        // ★365 — 옮긴 것이 없거나 명부 밖 알맹이가 남았으면 row 를 지우지 않는다(제자리). 지우면 저장본에서도 사라진다.
        if (blocks.length && isEmptyShell(src)) src.remove();
        }
      } else {
        // dragSrc가 inner의 조상인 경우 삽입 금지 (HierarchyRequestError 방지)
        if (src.contains(inner)) { clearDropIndicators(); return; }
        const indicator = inner.querySelector('.drop-indicator');
        if (indicator) inner.insertBefore(src, indicator);
        else inner.appendChild(src);
        /* ★프레임을 자유배치 프레임에 떨구면 «좌표를 못 받던» 자리 (현빈 2026-09-28 보고).
           BLOCK_SEL 에는 .frame-block 이 «없다». 그래서 프레임만 makeAbsolute 를 안 타고
           흐름 자식으로 남았고, 두 가지가 같이 깨졌다 —
             ⓐ style.position/left/top 이 통째로 없어 드래그로 옮길 자리가 없다.
             ⓑ 아래 «술어 밖 루프»는 absolute 인 자식만 top 을 다시 매기는데, 흐름 자식은
                앞선 absolute 형제가 흐름을 차지하지 않아 «자기도 y=0» 에서 그려진다.
                ⇒ 먼저 놓인 블록과 정확히 포개지고, 프레임 배경이 불투명이면 그 블록을 덮는다.
                (실측 2026-09-28: grd_ts0he_t961d3f 가 흰 프레임 ss_ts0he_z74j7lm 에 덮여
                 「편집할 때만 보이고 포커스를 풀면 사라지는」 것으로 보였다.)
           ⛔BLOCK_SEL 상수에 넣지 «않는다» — 그 상수는 querySelectorAll 로도 쓰여서
             row 추출 경로가 «중첩된 프레임까지» 통째로 긁어낸다. 판정에만 더한다. */
        const _isFrameDrop = src.classList.contains('frame-block');
        _fitFrameGridToFreeFrame(src, inner);   // PARITY 5 — makeAbsolute 가 폭을 px 로 굳히기 «전»
        if ((src.matches?.(BLOCK_SEL) || _isFrameDrop) && src.style.position !== 'absolute') {
          const existingBlocks = [...inner.querySelectorAll(BLOCK_SEL)].filter(b => b !== src);
          const nextY = existingBlocks.reduce((maxY, b) => {
            const by = parseInt(b.style.top || 0) + (b.offsetHeight || 0);
            return Math.max(maxY, by);
          }, 0);
          makeAbsolute(src, 0, nextY > 0 ? nextY + 16 : 0);
          /* ★makeAbsolute 가 draggable="false" 를 남긴다 — 그대로 두면 다음 드래그에서
             .dragging 이 고착해 연회색이 된다(js/CLAUDE.md 「draggable 잔류 버그」, text-frame
             경로가 이미 같은 처방을 쓴다). 프레임도 «대칭»으로 걷고 재바인딩을 연다. */
          if (_isFrameDrop) {
            src._bindAbsCellDrag?.();   // 흐름으로 묶인 프레임은 좌표 끌기가 없다 — 안 걸면 옮긴 뒤 안 끌렸다(S6 K)
            src.removeAttribute('draggable');
            src._dragBound = false;
          }
        }
      }

      // ★수지③ — 들어온 것/이미 있던 것 가르기(_kidsBeforeDrop 선언 주석). 넣기가 다 끝난 «뒤»라 여기서 센다.
      const _incoming = [...inner.children].filter(b => !_kidsBeforeDrop.has(b) && !b.classList.contains('drop-indicator') && b.style.position === 'absolute');
      const _stayBottom = [...inner.children].filter(b => _kidsBeforeDrop.has(b) && b.style.position === 'absolute')
        .reduce((m, b) => Math.max(m, (parseInt(b.style.top, 10) || 0) + (b.offsetHeight || 0)), 0);
      /* DOM 순서 변경 후 absolute 블록의 top 재계산 + ★가로 중앙 배치.
         ★(b) 「외부에서 들고 넣을 때는 좌표만 중앙값에 위치시켜주면 된다.
              중앙값이란 프레임블럭의 «보여지는 가로너비»를 기준」 (현빈 2026-09-05).
           - «가로만» 중앙이다. 세로는 이 루프의 기존 스택을 그대로 둔다 — 지시가 「중앙값」을
             «가로너비»로 정의했고, 세로까지 중앙으로 끌면 드롭한 블록이 스택과 겹친다.
           - 글자정렬(text-align)은 «안» 건드린다. (b) 는 좌표만이다.
         ★이 루프가 SSOT 밖의 「술어 밖 루프」다 — 위 분기들이 left 를 어떻게 정하든
           마지막에 여기서 다시 쓴다. 그래서 중앙 계산도 «여기»에 걸어야 실제로 먹는다.
           실측(2026-09-05 고치기 전): 섹션→프레임 드롭 시 중심오차 −350px, 그리고 프레임 안에
           «이미 중앙에 있던» 형제(left:303)까지 left:0 으로 되돌려 P1 의 중앙배치를 지웠다.
         ⚠️dataset.offsetX 는 여기서 갱신하지 않는다 — 이 루프는 원래부터 안 했고(figma export가
           읽는 값이라 이미 낡아 있다), 이번 변경의 축을 «left 값 하나»로 묶어두기 위해서다. */
      /* ★수지③ — «들어온 것»(_kidsBeforeDrop 밖)만 옮긴다 · 기존 자식 무변. 까닭·근거는 _kidsBeforeDrop 선언 주석. */
      const _fv = frameVisibleSize(inner);
      const _fpad = framePadding(inner);   // F5
      let _stackY = _stayBottom > 0 ? _stayBottom + 16 : _fpad.t;
      _incoming.forEach(b => {
        window.settleMovedBridge?.(b);
        b.style.top  = _stackY + 'px';
        const _off = frameAlignOffset(_fv.w, 0, b.offsetWidth, 0, 'center', null, _fpad);
        b.style.left = Math.max(_fpad.l, _off.left) + 'px';
        _stackY += (b.offsetHeight || 60) + 16;
        if (_atPt) { const l = Math.max(0, Math.round((pt.x - _atPt.left) / _psc - b.offsetWidth / 2)), t = Math.max(0, Math.round((pt.y - _atPt.top) / _psc - b.offsetHeight / 2));
          b.style.left = l + 'px'; b.style.top = t + 'px'; b.dataset.offsetX = String(l); b.dataset.offsetY = String(t) }
      });

      /* ★T-088(2026-09-21) — 쌓고 나면 «프레임이 그만큼 커져야» 한다.
         .frame-block 은 overflow:hidden 이라, 위 루프가 마지막 블록을 프레임 밑변 너머에
         놓으면 그 블록은 «화면에서 사라진다»(값은 남는다 — 실측: 저장·재로드해도 그대로
         붙어 있었다). 현빈 보고 원문 「제목을 한 칸 아래로 끌어내렸더니 사라지고 선택
         테두리만 섹션 밖에 둥둥」이 바로 이 자리다.
         ⚠️프레임 «안에서» 자식을 옮기는 경우(_resizeFrameToFitChildren)는 종전대로 no-op —
           그건 사용자가 핸들로 정한 크기를 지켜야 하는 다른 축이다. 여기는 «밖에서 들고
           들어온» 경로이고, 넓히기만 한다(줄이지 않는다). */
      growFrameToFitChildren(inner);
    }

    window.settleMovedBridge?.(src);   // inner 는 프레임이라 안 내려간다 — 끌어 넣은 브릿지는 직접
    window.syncAutoGridWidth?.(inner);   // F3 후속 — 자동 폭 그리드를 새 자리에 맞춘다(떠나면 100%). 규약: grid-block.js syncAutoGridWidth — 흐름 프레임으로 들어오면 100%, 자유 프레임이면 이 프레임 기준
    window.pruneGridKidsBox?.(_fromKids);   // G19 — 비었을 때만 걷는다
    // dragging 클래스 고착 방지
    src?.classList.remove('dragging', 'section-dragging', 'layer-dragging');
    clearDropIndicators();
    /* P1.5 ㉯ — 옛 부모·새 부모 프레임 줄만 갈아 끼움(섹션 밖에서 왔으면 통째 · layer-panel.js refreshLayerFrames). */
    const _fromFrame = _fromKids?.isConnected ? _fromKids.closest('.frame-block') : null;
    if (_fromFrame && window.refreshLayerFrames) window.refreshLayerFrames([_fromFrame, ss]); else window.buildLayerPanel();
    dragState.dragSrc = null;
    if (src?.classList.contains('frame-block') && src.classList.contains('selected') && document.getElementById('ss-width-num')) window.showFrameProperties?.(src);   // PARITY 5 덧 — 놓으며 바뀐 폭·자리를 패널에(overlay-handles 리사이즈 끝과 같은 줄)
  };
  /* 66행 — 레이어 패널 넣기 입구: 캔버스와 같은 받기 몸. before = 그 앞에 넣을 직계 자식(없으면 끝) · 거절이면 false(DOM·기록 손 0) */
  ss._acceptIntoFrame = (src, before) => {
    if (!src || src === ss || src.contains(ss) || isShapeFrame()) return false;
    if (ss.dataset.layout === 'grid' || window.isFrameGridCell?.(src)) return false;   // C7c merge · 9470 — 그리드 호스트는 칸만 받고(캔버스 drop 과 같은 막음) · 칸은 제 그리드 밖으로 안 나감(13249 ⑦ 과 같은 규약)
    clearDropIndicators();
    if (ss.dataset.freeLayout !== 'true') {
      const ind = document.createElement('div');
      ind.className = 'drop-indicator';
      ss.insertBefore(ind, before?.parentElement === ss ? before : null);
    }
    _acceptDrop(src);
    if (ss.dataset.freeLayout === 'true' && before?.parentElement === ss && src.parentElement === ss && before !== src) { ss.insertBefore(src, before); window.buildLayerPanel?.(); }   // 300 — 레이어 줄 사이로 왔으면 그 차례(자리 셈은 66 그대로 · 기록 «앞» · ★미카사 35판 F4: 받기 몸이 이미 패널을 그린 «뒤»라 차례 바꾼 뒤 다시 그림)
    /* 리뷰 ❶ — 자유 프레임에서 온 absolute 가 흐름 프레임에 들면 좌표가 남아 형제 위에 겹쳤다 ⇒ 캔버스 _moveFrameIntoFlow 와 같은 넷을 걷고 다시 태어나게 한다(push-before «뒤»라 ⌘Z 는 옛 좌표로) */
    if (ss.dataset.freeLayout !== 'true' && src.parentElement === ss && src.style.position === 'absolute') {
      restoreFlowFillWidth(src);   // 101
      for (const k of ['position', 'left', 'top']) src.style[k] = '';
      delete src.dataset.offsetX; delete src.dataset.offsetY;
      window.rebirthFlowUnit?.(src);
      window.buildLayerPanel?.();
    }
    window.__gdTextTone?.syncFrameTextTone?.(src.isConnected ? src : document.getElementById(src.id)); window.pushHistory?.('프레임에 넣기');   // 0.9.14 278 ③ — 레이어 «프레임» 줄로 넣은 글 = 문 ⓑ(rebirth 뒤 산 쪽 · push «앞») · 리뷰 ❸ — 넣은 «뒤»도 찍는다(캔버스 drop 리스너와 같게 · 같은 상태면 게이트가 버림)
    return true;
  };
  inner.addEventListener('drop', e => {
    if (dragState.dragSrc && _handOffDeeper(e)) return;
    if (ss.dataset.layout === 'grid') { e.stopPropagation(); return; }   // ★그리드 호스트 — 위 dragover 와 같은 까닭(9470 · C7c merge 로 옮겨 심음)
    e.preventDefault();
    e.stopPropagation();
    if (_rafId) { cancelAnimationFrame(_rafId); _rafId = null; }
    ss.classList.remove('ss-drag-over');
    if (!dragState.dragSrc) return;
    if (isShapeFrame()) return; // shape frame drop 차단
    /* 177 과 같은 꼴 — 표시선은 rAF 로 늦게 따라온다. 낡은 자리에 넣지 않게 «놓은 좌표»로 다시 잡는다. */
    _placeIndicator(e.clientX, e.clientY);
    /* G19 — 그리드 «밑» 자리면 그 그리드의 자식으로 넣는다. 아니면 임시 띠만 걷고 종전 그대로(js/grid-children.js). */
    if (window.gridChildDrop?.(e, inner, dragState.dragSrc)) { dragState.dragSrc = null; return; }
    /* G9 — 글자 블럭을 «그리드 칸» 위에 놓았으면 칸의 한 줄로 받는다(prop-grid.js grdDropTextBlockOnCell — 거짓이면 종전 그대로). */
    if (window.grdDropTextBlockOnCell?.(e, dragState.dragSrc) || window.grdDropAssetOnCell?.(e, dragState.dragSrc)) { clearDropIndicators(); dragState.dragSrc = null; return; }   // 203 — 에셋도 칸의 그림 줄로
    const _dropped = dragState.dragSrc;   // _acceptDrop 이 dragState.dragSrc 를 비운다
    _acceptDrop(_dropped, { x: e.clientX, y: e.clientY });
    window.__gdTextTone?.syncFrameTextTone?.(_dropped?.isConnected ? _dropped : document.getElementById(_dropped?.id));   // 0.9.14 303 곁 — 자동색을 기록 «앞»에(옛: dragend 훅이 기록 뒤에 붙여 ⌘Z 두 칸) · 278 레이어 길과 같은 자리
    window.pushHistory?.('프레임에 넣기');   // 리뷰 ❸ — 받기 몸은 push-before 라 «넣은 뒤»가 없어 다음 push-after 동작과 ⌘Z 한 번에 둘이 되돌려졌다(L3c)
  });
}

/* 좌표 끌기로 프레임 밖에 놓는 자리의 다른 프레임 — 없으면 null(섹션으로 빠진다). 안 고른 프레임의 자식은 pointer-events:none 이라 사각형으로 잰다. 뒤에 그려진(안쪽) 것부터. */
function _frameUnderPointer(x, y, dragEl, section, keepAncestors = false) {
  /* keepAncestors — 부모 «밖»에서 놓을 자리를 찾을 때만: 지금 부모 프레임은 빼되 그 위 조상(할아버지 R 등)은 받는 자리로 둔다.
     ★296(미카사 26판 · 지디) — 옛: 조상을 통째로 빼서 R › B › 원 의 원을 R 빈 자리에 놓으면 받는 자리 0 → 섹션 흐름 맨 위로 빠지고 R 이 밀렸다. */
  const own = keepAncestors ? dragEl.parentElement?.closest('.frame-block') : null;
  const f = [...section.querySelectorAll('.frame-block:not([data-text-frame])')].reverse().find((f) => {
    if ((f.contains(dragEl) && (!keepAncestors || f === own)) || dragEl.contains(f) || f.dataset.overlayBlock === 'true' || f.closest('[data-group="true"]') || _isShapeFrameEl(f)) return false;
    const r = f.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }) || null;
  /* ★그리드 호스트(frame-grid.js) — 가장 깊은 것이 호스트 = 칸 «사이» 간격이다. 놓을 자리가 아니다(칸 위면 칸이 더 깊어 먼저 잡힌다). */
  return f && f.dataset.layout === 'grid' ? null : f;
}

/* 커서 아래 «놓을» 다른 프레임 — 부모 밖이면 어느 프레임이든, 부모 «안»이면 그 부모 안의 프레임(형제·형제의 자손)만. 없으면 null = 제자리.
   ★FREE-FRAME-SIBLING-DROP-A-01(현빈 ⓐ 피그마식) — 옛: 부모 안이면 늘 null 이라 같은 부모의 형제 프레임 위에 놓아도 겹쳐 놓일 뿐 안 들어갔다.
   자기 자신·자기 자손·조상은 _frameUnderPointer 가 이미 뺀다(순환 없음). */
function _frameOutsideParentAt(ev, el, parent, ancestorsOk = true) {
  const section = el.closest('.section-block');
  if (!parent || !section || el.dataset.overlayBlock === 'true') return null;
  if (parent.closest('[data-group="true"]')) return null;   // t13B-03 — 그룹 안 자식 프레임은 끌어서 그룹을 안 떠난다(_frameUnderPointer 가 그룹 안 프레임을 빼니 표적은 늘 그룹 밖이다)
  const r = parent.getBoundingClientRect();
  if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
    const f = _frameUnderPointer(ev.clientX, ev.clientY, el, section);
    return f && parent.contains(f) && parent.dataset.group !== 'true' ? f : null;   // 묶음(⌘G) 안 끌기는 종전 그대로
  }
  return _frameUnderPointer(ev.clientX, ev.clientY, el, section, ancestorsOk);   // 부모 밖 = 조상(할아버지)도 받는 자리(296) · ancestorsOk=false = 296 전 그대로(조상 뺌)
}

/* 좌표로 끌던 자식 프레임을 스택에 넣는다 — 처리기는 묶을 때의 position 으로 갈리니 흐름 단위로 다시 태어나게 한다(section-drag.js rebirthFlowUnit). */
/* ★101 FREE-FRAME-TAKEOUT-TEXT-WIDTH-STUCK-01(지디 261128 승인) — 흐름 글 프레임(폭 100%)을 자유 프레임에 넣으면 내용 폭 px 로 맞춘다(_clampTextFrameWidth · 현빈 2026-10-11 통일).
   옛: 흐름으로 다시 빼도 그 px(103) 그대로 → 섹션 가운데에서 −208 어긋남. ⇒ 넣을 때 «원래 폭·맞춘 폭»을 표식 하나(data-flow-fill = JSON {s,d,f})로 남기고,
   흐름으로 나오는 길(캔버스 끌어내기 · 프레임→흐름 옮김 · 받기 몸 자유→흐름 · 레이어 빼기)에서 폭이 «맞춘 그대로»면 원래 폭으로 · 손으로 바꿨으면 그 폭 · 표식은 늘 지움.
   ⛔표식은 «넣을 때만» 생긴다 — 옛 문서·이미 자유 프레임에 있던 글 프레임엔 키를 안 쓴다(열기만으론 바이트 0). 저장·⌘Z 는 DOM 그대로라 표식도 같이 간다. */
function _markFlowFill(el, s0, d0) {
  if (!el?.dataset || el.style.width === s0) return;   // 폭이 안 바뀌었으면 표식 0
  el.dataset.flowFill = JSON.stringify({ s: s0 || '', d: d0 ?? null, f: el.style.width });
}
function restoreFlowFillWidth(el) {
  if (!el?.dataset?.flowFill) return false;
  let m = null; try { m = JSON.parse(el.dataset.flowFill); } catch (_) { m = null; }
  delete el.dataset.flowFill;
  if (!m || el.style.width !== m.f) return false;   // 손으로 폭을 바꿨으면 그대로(표식만 지움)
  el.style.width = m.s;
  if (m.d == null) delete el.dataset.width; else el.dataset.width = m.d;
  return true;
}
/* PARITY 5(지디 261213) — 프레임 그리드도 옛 그리드처럼 자유 프레임 폭의 80% 로 든다(꽉 차면 T-088 클램프로 좌우 끌기가 죽는다). 셈 = grid-block.js freeFrameAutoWidth 한 곳.
   앞 자유 프레임에서 맞춘 폭이면 원래 폭으로 되돌린 뒤 새 프레임 기준으로 다시 맞춘다 · 사람이 정한 폭(px)은 그대로. */
function _fitFrameGridToFreeFrame(host, frame) {
  if (!window.isFrameGridHost?.(host)) return;
  restoreFlowFillWidth(host);
  const s0 = host.style.width, d0 = host.dataset.width;
  if (s0 && s0 !== '100%') return;
  const w = window.freeFrameAutoWidth?.(frame);
  if (!w) return;
  host.style.width = w + 'px'; host.dataset.width = String(w);
  _markFlowFill(host, s0, d0);
}
window.restoreFlowFillWidth = restoreFlowFillWidth;   // 레이어 패널 빼기 길(layer-panel.js _dropFreeCoords)

function _moveFrameIntoFlow(el, frame, ev) {
  restoreFlowFillWidth(el);   // 101
  for (const k of ['position', 'left', 'top']) el.style[k] = '';
  delete el.dataset.offsetX; delete el.dataset.offsetY;
  frame.insertBefore(el, getDragAfterElement(frame, ev.clientY) || null);
  window.rebirthFlowUnit?.(el);
  window.__gdTextTone?.syncFrameTextTone?.(el.isConnected ? el : document.getElementById(el.id));   // 0.9.14 278 ① — rebirth 가 el 을 사본으로 갈아 끼운다 → 산 쪽에 맞춤(떼인 el 에 하면 0)
  window.buildLayerPanel?.();
}

/* 끄는 동안 커서 아래 프레임을 표시하고 { frame, free, x, y } 를 돌려준다. ev 없이 부르면 표시만 걷는다. */
function _trackOutFrame(prev, ev, dragEl, section) {
  prev?.frame.classList.remove('ss-drag-over');
  if (ev) clearDropIndicators();   // 지우기 «먼저» — 붙인 뒤 지우면 테두리까지 사라져 자유 프레임 위 가이드가 없었다(t2-09)
  const frame = ev ? _frameUnderPointer(ev.clientX, ev.clientY, dragEl, section, true) : null;   // 부모 밖 끌기 길 — 조상(할아버지)도 받는 자리(296)
  if (!frame) return null;
  frame.classList.add('ss-drag-over');
  return { frame, free: frame.dataset.freeLayout === 'true', x: ev.clientX, y: ev.clientY };
}

/* 부모 프레임 밖으로 끄는 동안의 파란 가이드 — 자유 프레임은 점선 테두리만(놓는 자리가 좌표), 스택·섹션은 표시선. 표시선의 다음 형제를 돌려준다(t2-09). */
function _drawOutCue(out, ev, section) {
  if (out?.free) return null;
  const inner = out?.frame || section.querySelector('.section-inner');
  const before = getDragAfterElement(inner, ev.clientY) || null;
  const indicator = document.createElement('div');
  indicator.className = 'drop-indicator';
  inner.insertBefore(indicator, before);
  return before;
}

/* 자유 프레임 위에 놓으면 커서를 가운데로 놓은 자리에 든다(말풍선·글자를 옆 프레임으로 — S6 남은 칸). 프레임 왼쪽·위로는 안 삐져나온다(큰 에셋이 위 형제를 덮었다).
   shortcut: 회전한 프레임 안으로 놓기는 화면 좌표라 안 맞춘다, 회전 놓기 요구가 오면 measureLocalBasis 로 푼다. */
function _placeInFreeFrame(el, { frame, x, y }, keep) {
  const sc = parseFloat(document.getElementById('canvas-scaler')?.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1);
  const r = frame.getBoundingClientRect();
  frame.classList.remove('ss-drag-over');
  clearDropIndicators();
  /* keep — 화면 자리 그대로(형제 프레임으로 넣기 · FREE-FRAME-SIBLING-DROP-A-01): 옛 부모 안쪽 원점 → 새 부모 안쪽 원점 차를 더한다.
     shortcut: 조상 회전·뒤집기는 안 맞춘다(위 shortcut 과 같다). */
  const op = keep ? el.offsetParent : null, opr = op?.getBoundingClientRect();   // ⛔`keep && …` 로 쓰지 마라 — false 는 ?. 를 통과해 TypeError(인텔 d418aec74 빨강 12 의 뿌리)
  const kl = op ? (parseFloat(el.style.left) || 0) + (opr.left - r.left) / sc + op.clientLeft - frame.clientLeft : 0;
  const kt = op ? (parseFloat(el.style.top) || 0) + (opr.top - r.top) / sc + op.clientTop - frame.clientTop : 0;
  frame.appendChild(el);
  /* ★330 — 패딩 제외 Fixed 폭(data-fb-w)을 단 블럭은 자유 프레임(뚫을 패딩 0) 안에선 그 px 폭 그대로 · 온 폭용 마진(calc 반반·-padX)은 걷는다.
     키는 남긴다(섹션으로 다시 나오면 Fixed 로). 안 걷으면 absolute 안에서 마진 280 이 남아 가운데가 어긋난다(free-frame-drop FD1 · Intel ty-fd1p). */
  if (el.dataset?.fbW) { el.style.width = el.dataset.fbW + 'px'; el.style.marginLeft = ''; el.style.marginRight = ''; }
  const left = op ? Math.round(kl) : Math.max(0, Math.round((x - r.left) / sc - el.offsetWidth / 2)), top = op ? Math.round(kt) : Math.max(0, Math.round((y - r.top) / sc - el.offsetHeight / 2));
  el.style.position = 'absolute';
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  el.dataset.offsetX = String(left);
  el.dataset.offsetY = String(top);
  window.buildLayerPanel?.();
}

/* t2-07(현빈 261112 Q9 · Figma식) — 배경이 «안 보이는» 프레임 = 칠한 색이 투명(α0) 또는 순백(#FFFFFF·α1)이고 그림·그라데이션·체커 없음.
   ★흰색 = «정확히 #FFFFFF»: 프레임 안 새 프레임 기본값이 #FFFFFF(block-factory addFrameBlock t3-05)라 흰 섹션·흰 부모 위에서 경계가 사라지는 바로 그 꼴.
   has-bg-opacity 는 ::before 가 칠하므로 그쪽 색×opacity 로 잰다. 클릭 규칙은 안 바꾼다(보이기만). */
function _frameIsSeeThrough(ss) {
  if (ss.dataset.textFrame || ss.querySelector(':scope > .sec-bg-clip')) return false;
  const paint = (cs) => { const m = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number);
    return { rgb: m.slice(0, 3).join(','), a: m.length > 3 ? m[3] : (m.length ? 1 : 0), img: cs.backgroundImage !== 'none' }; };
  let p = paint(getComputedStyle(ss));
  if (ss.classList.contains('has-bg-opacity')) { const b = getComputedStyle(ss, '::before'); p = paint(b); p.a *= parseFloat(b.opacity); }
  if (p.img) return false;
  return p.a === 0 || (p.a === 1 && p.rgb === '255,255,255');
}
if (typeof window !== 'undefined') window._frameIsSeeThrough = _frameIsSeeThrough;
/* P1.5 ⑶ — 포인터가 칸으로 들어오면 호스트·칸 «조상마다» mouseenter 가 온다. 사건마다 읽기(getComputedStyle)→쓰기(class·레이어 배경)를 하면
   다음 읽기가 스타일을 다시 잰다(인텔 S8 강제 3회 · 요소 12k). ⇒ 한 프레임에 모아 «읽기 전부 → 쓰기 전부». 판정은 여전히 live(그 프레임의 값). */
const _hoverQ = new Set(); let _hoverRaf = 0;
function _queueFrameHover(ss) {
  _hoverQ.add(ss);
  if (_hoverRaf) return;
  _hoverRaf = requestAnimationFrame(() => {
    _hoverRaf = 0;
    const list = [..._hoverQ].filter((f) => f.isConnected); _hoverQ.clear();
    const see = list.map(_frameIsSeeThrough);
    list.forEach((f, i) => {
      f.classList.toggle('frame-see-through', see[i]);   // t2-07 — 지나갈 때 아웃라인(css .frame-see-through:hover)
      if (f._layerItem && !f._layerItem.classList.contains('active')) f._layerItem.style.background = 'var(--ui-bg-card)';
    });
  });
}

/* P1.5 ㉮(261125) — «지나감 대상» 런타임 표식. CSS 의 :has(…:hover) 넷(editor-blocks.css 프레임 아웃라인·글자 감싸개 · editor-canvas.css 스크래치 손잡이·섹션 칠)은
   hover 가 옮길 때마다 :has 무효화로 그리드 호스트 서브트리를 통째 다시 쟀다(인텔 S8 드롭 뒤 3274 요소 ×2 → 넷 걷으면 712 ×1).
   ⇒ 포인터 아래 요소(= :hover 사슬의 맨 끝)를 한 프레임에 한 번 보고, 대상에만 좁은 클래스를 단다. 고름·투명 판정은 CSS 가 그대로 본다.
     gd-hov-frame  맨 안쪽 비글자 프레임(옛 :hover:not(:has(.frame-block…:hover)))  · gd-hov-tbwrap 지나가는 글자 블럭을 품은 .row·글자 프레임
     gd-hov-sec    hitzone 을 지나가는 섹션 · gd-hov  지나가는 #canvas-scaler 직계 스크래치 장
   저장·히스토리에선 section-serialize RUNTIME_MARKER_CLS 가 벗긴다. */
const HOV_CLS = ['gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov-sec', 'gd-hov'];
let _hovTarget = null, _hovRaf2 = 0;
const _hovOn = new Map(HOV_CLS.map((c) => [c, []]));
function _hovSwap(cls, next) {
  const prev = _hovOn.get(cls);
  prev.forEach((el) => { if (!next.includes(el)) el.classList.remove(cls); });
  next.forEach((el) => { if (!el.classList.contains(cls)) el.classList.add(cls); });
  _hovOn.set(cls, next);
}
function _hovApply() {
  _hovRaf2 = 0;
  const t = _hovTarget && _hovTarget.isConnected ? (_hovTarget.nodeType === 1 ? _hovTarget : _hovTarget.parentElement) : null;
  const fr = t?.closest('.frame-block:not([data-text-frame])');
  _hovSwap('gd-hov-frame', fr ? [fr] : []);
  _frameStripSync(t, fr);   // #249 프레임 위 띠
  const wraps = [];
  for (let p = t?.closest('.text-block')?.parentElement; p; p = p.parentElement) if (p.matches('.row, .frame-block[data-text-frame="true"]')) wraps.push(p);
  _hovSwap('gd-hov-tbwrap', wraps);
  const sec = t?.closest('.section-hitzone')?.closest('.section-block');
  _hovSwap('gd-hov-sec', sec ? [sec] : []);
  const si = t?.closest('.scratch-item');
  _hovSwap('gd-hov', si && si.parentElement?.id === 'canvas-scaler' ? [si] : []);
}
function _hovQueue(t) { _hovTarget = t; if (!_hovRaf2) _hovRaf2 = requestAnimationFrame(_hovApply); }

/* P1.5 ⓗ(261125) — «:has 비주어 자리» 표식. CSS 에 `X:has(…) Y` 꼴(:has 겹 뒤에 조합자)이 하나라도 있으면 크로미움이 :has 무효화를
   «닻 서브트리 통째»로 쓴다 — 드롭의 DOM 옮김마다 그리드 호스트 서브트리 3274 요소(인텔 S8 · 14 다 걷으면 712). 다시 쓰기:
     gd-has-sel   .selected 를 품은 .frame-block 조상 전부(옛 .frame-block:not(:has(.selected)) * 덮개 — 현빈 B안 «자손 선택 = 진입»)
     gd-tfc-sel   #canvas-area — 고른 글상자에 자유변형 모서리(data-tf-corners)가 있음(옛 #canvas-area:has(.text-block.selected[data-tf-corners]) …)
     gd-scr-sel · gd-scr-multi · gd-scr-slice · gd-scr-hovsel  #canvas-scaler — 직계 스크래치 장 고름 ≥1 · ≥2 · 잘라내기 모드 · 고른 장 지나감
   MutationObserver 한 문(#canvas-area · class·data-tf-corners·childList) — 뜻 있는 낱말이 바뀐 기록에만 다시 셈(지나감·끌기 표식은 거름). */
const _HM_TOK = new Set(['selected', 'scratch-selected', 'scratch-slice-mode', 'gd-hov']);
const _hmOn = [];
function _hmRelevant(recs) {
  for (const r of recs) {
    if (r.type === 'childList') { if ([...r.addedNodes, ...r.removedNodes].some((n) => n.nodeType === 1)) return true; continue; }
    if (r.attributeName === 'data-tf-corners') return true;
    const was = new Set((r.oldValue || '').split(/\s+/)), now = r.target.classList;
    for (const t of _HM_TOK) if (was.has(t) !== now.contains(t)) return true;
  }
  return false;
}
function _hmApply() {
  const area = document.getElementById('canvas-area'), scaler = document.getElementById('canvas-scaler');
  if (!area) return;
  const next = new Set();
  /* 현빈 13133 97 — 고른 일반 프레임 «자신»도 표식(덮개 풂 = 둘째 단일 클릭이 안 블럭 · 중첩은 안쪽 프레임 덮개가 한 겹씩) · 그리드 호스트·글 감싸개는 손 0 */
  area.querySelectorAll('.frame-block.selected:not([data-layout="grid"]):not([data-text-frame]):not([data-group="true"])').forEach((f) => next.add(f));   /* G2(미카사 실클릭 ① · 지디 GO) — 그룹 자신은 표식 0: 고르기만 한 그룹은 덮개 유지(t13B-03 피그마식 · css :359 는 도형만 막아 감싸개가 눌려 도형만 빠졌다) */
  area.querySelectorAll('.selected').forEach((s) => { for (let p = s.parentElement?.closest('.frame-block'); p; p = p.parentElement?.closest('.frame-block')) { if (next.has(p)) break; next.add(p); } });
  _hmOn.forEach((el) => { if (!next.has(el)) el.classList.remove('gd-has-sel'); });
  next.forEach((el) => { if (!el.classList.contains('gd-has-sel')) el.classList.add('gd-has-sel'); });
  _hmOn.length = 0; _hmOn.push(...next);
  const tog = (el, c, on) => { if (el && el.classList.contains(c) !== on) el.classList.toggle(c, on); };
  tog(area, 'gd-tfc-sel', !!area.querySelector('.text-block.selected[data-tf-corners]'));
  if (scaler) {
    const sel = scaler.querySelectorAll(':scope > .scratch-item.scratch-selected');
    tog(scaler, 'gd-scr-sel', sel.length >= 1);
    tog(scaler, 'gd-scr-multi', sel.length >= 2);
    tog(scaler, 'gd-scr-slice', !!scaler.querySelector(':scope > .scratch-item.scratch-slice-mode'));
    tog(scaler, 'gd-scr-hovsel', [...sel].some((s) => s.classList.contains('gd-hov')));
  }
}
function _installHasMarks() {
  const area = document.getElementById('canvas-area');
  if (!area || area._hmMo) return;
  _hmApply();
  area._hmMo = new MutationObserver((recs) => { if (_hmRelevant(recs)) _hmApply(); });
  area._hmMo.observe(area, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-tf-corners'], attributeOldValue: true });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _installHasMarks); else _installHasMarks();
}
if (typeof document !== 'undefined') {
  document.addEventListener('mouseover', (e) => _hovQueue(e.target), true);
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) _hovQueue(null); }, true);   // 창 밖으로
}

/* SLIDE-CELL-AS-FRAME-01 — 슬라이드 칸(data-sld-cell)을 고르면 프레임 패널(px 폭·높이·오버레이·⌘G 단추) 대신 «슬라이드 패널 + 그 칸» · 프레임 px 손잡이 0.
   칸 크기는 트랙(패널 %)이 정한다 — 프레임 손잡이·패널이 px 를 박으면 트랙 배치를 깬다. 칸이면 true. */
function _pickSlideCell(ss) {
  if (ss.dataset.sldCell !== '1') return false;
  const sl = ss.closest('.slide-block');
  if (sl) window.showSlideProperties?.(sl, { cell: ss });
  showFrameHandles(ss);   // 칸 = 코너 반경 손잡이만(overlay-handles cellOnly · 136)
  return true;
}

function bindFrameDropZone(ss) {
  // fix(frame-p0#4): 붙여넣기/복제가 프레임이 아닌 맨몸 블록(class=asset-block 등)에
  // 이 함수를 걸면 프레임 정체성이 이식돼 선택이 영원히 불가능해진다 — class로 게이트.
  if (!ss.classList || !ss.classList.contains('frame-block')) return;
  if (ss._subSecBound) return;
  ss._subSecBound = true;

  // text-frame은 bindFrameDropZone 불필요 — 단순 wrapper이므로 click/drop 핸들러 불필요
  if (ss.dataset.textFrame === 'true') return;

  // shape frame은 drop 수신 불가 — shape-block 전용 컨테이너
  // ★판정은 «이벤트 시점»·«직속» (shape-frame.js SSOT). 예전엔 바인딩 시점 1회 + 자손 검색이라
  //   «도형을 품은 일반 프레임»까지 도형 프레임으로 오판(드롭 차단·핸들 숨김)했다(0918).
  const isShapeFrame = () => _isShapeFrameEl(ss);


  // ── 공통 click 핸들러 (modifier 다중선택 지원) ──
  // absolute 셀로 바인딩됐다가 flow로 변환된 frame도 click이 동작하도록 항상 바인딩
  ss.addEventListener('click', e => {
    /* 12248 ⓐ 판정 ②A(지디 261204 · Figma) — 고른 그리드 호스트의 덮개 위 «클릭»(끌기 아님)은 그 자리 칸·칸 안 블럭으로 내려간다.
       덮개(css/editor-blocks.css 그리드 «골랐을 때만» 덮개)는 그대로 ⇒ 누르고 끌면 여전히 그리드째(webflow-select W10) · 틈은 호스트 그대로.
       내려가기 = 덮개를 잠깐 걷고 그 점 맨 위 요소를 재서 그 요소의 클릭 길(칸 = 이 함수 · 블럭 = bindBlock)에 같은 클릭을 넘긴다. */
    /* «누르기 전에» 이미 고른 그리드만 — 이 누름이 고른 것(_pressPicked · 안 고른 호스트 첫 클릭)은 옛 길 그대로(덮개 걷기 = 호스트 통째 재계산 둘 · frame-host-select-recalc H1) */
    /* 현빈 13133 97(B안 261107 뒤집음 · 샤샤 809ea3424) — 새 그리드 첫 클릭 규칙과 같게: 일반 프레임도 «누르기 전에 고른» 프레임 덮개 위 클릭 = 그 점 맨 위 자식으로 내려감(둘째 단일 클릭 = 안 블럭 · 중첩은 한 겹씩)
       도형 프레임은 손 0(도형 = 그 자체) · 덮개 CSS(css/editor-blocks.css 322 «진입해야 풀림»)는 그대로 = 누르고 끌면 프레임째 */
    const _gridHost = ss.dataset.layout === 'grid';
    if (e.target === ss && (_gridHost || !isShapeFrame()) && ss.classList.contains('selected') && !ss._pressPicked && ss._selAtPress !== false && !(e.metaKey || e.ctrlKey || e.shiftKey)) {   // 9470 ① — _selAtPress = 누르기 전 고름(frame-grid.js _onCellPickPress · 합성 click 은 undefined = 옛대로)
      ss.classList.add('frame-entered'); const t = document.elementFromPoint(e.clientX, e.clientY); ss.classList.remove('frame-entered');
      if (t && t !== ss && ss.contains(t) && (!_gridHost || t.closest('[data-grid-cell]'))) {
        e.stopImmediatePropagation();   // 같은 호스트에 걸린 뒤 click 리스너(프레임 고르기)가 다시 호스트를 고르지 않게
        e.preventDefault();
        t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, button: 0, detail: e.detail }));
        return;
      }
    }
    // 내부 자식 블록 click은 자식 핸들러가 처리
    // FIX(T5): .mockup-block 누락 — 프레임 안 mockup 클릭 시 자식 핸들러로 위임 안 되고
    // 프레임이 선택돼버려 mockup 선택/드래그 흐름이 깨지는 문제 수정
    if (e.target.closest(BLOCK_DELEGATE_SEL)) return;   // SSOT — globals.js
    // 내부 nested frame 자체 click 핸들러가 있어서 이미 처리됨 → 여기로 버블된 경우 무시
    const innerFrame = e.target.closest('.frame-block:not([data-text-frame])');
    if (innerFrame && innerFrame !== ss) { e.stopPropagation(); return; }
    if (!e.target.closest('.frame-block')) return;
    e.stopPropagation();
    const parentSec = ss.closest('.section-block');
    if (e.metaKey || e.ctrlKey || e.shiftKey) { window.toggleBlockSelect?.(ss, parentSec); return; }
    // 일반 click — 단일 선택
    /* P1.5 호스트 고르기(지디 261125 · 태양 trace): 같은 누름의 pointerdown 이 _pickFrameOnPress 로 «이미 이 상태»를 만들었으면
       deselectAll(고른 selected 를 벗김 → 그 끝 showPageProperties 가 «안 고른 상태»를 강제 계산) → 같은 selected 다시 쓰기 → highlightBlock 읽기를 건너뛴다
       = 큰 그리드 호스트(S8 3300 요소) 통째 재계산 셋 → 하나. 상태·패널·손잡이·앵커는 옛 길과 같다(아래 줄은 그대로 돈다). */
    const _same = _samePick(ss, parentSec);
    ss._pressPicked = false;
    if (!_same) {
      window.deselectAll?.();
      if (parentSec) {
        parentSec.classList.add('selected');
        window.syncLayerActive?.(parentSec);
      }
      ss.classList.add('selected');
    }
    window._activeFrame = ss;   // ★슬라이드 칸도 같다 — 고른 칸 = 들어간 칸(추가 메뉴·라이브러리·스크래치가 _insertToFlowFrame 로 이 칸 안에 넣는다)
    if (!_same) window.highlightBlock?.(ss, ss._layerItem);
    window.setBlockAnchor?.(ss);
    if (_pickSlideCell(ss)) return;
    window.showFrameProperties?.(ss);
    if (!isShapeFrame()) showFrameHandles(ss);
  });

  /* ── 우클릭 → 블록 컨텍스트 메뉴 (U16①, 2026-10-05 지디) ──
     ★«같은 규칙의 두 얼굴» — 선택 안 된 프레임 위에선 클릭도 우클릭도 «프레임»을 집는다(골라지고, 메뉴도 프레임 것).
       자식이 클릭을 못 받는 까닭(css/editor-blocks.css:145 pointer-events:none)이 그대로 우클릭에도 걸려
       e.target 이 프레임 자신이 된다. 고른 프레임 안 자식 위 우클릭은 자식의 bindBlock 리스너가 먼저 받아
       openMenu 가 stopPropagation 하므로 여기까지 안 온다(중첩 프레임도 안쪽이 먼저 받는다).
     ⛔글자 프레임(data-text-frame)은 위에서 이미 return — 글자 블럭 쪽 메뉴가 그 자리다.
     시험: tests/dom/frame-drill-in.dom.spec.js ⑤⑥. */
  ss.addEventListener('contextmenu', e => {
    if (e.target.closest?.('.frame-block:not([data-text-frame])') !== ss) return;
    // «집는다» = 클릭과 같은 단일 선택(위 click 의 일반 갈래와 같은 줄들) — 메뉴가 무엇을 향하는지 화면에 보이게
    if (!ss.classList.contains('selected') && !ss.classList.contains('fg-cell-selected')) {   // #251 — 고른 칸 범위 안 칸 우클릭 = 범위 그대로(Sheets 꼴 · 메뉴가 범위 통째)
      window.deselectAll?.();
      const parentSec = ss.closest('.section-block');
      if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
      ss.classList.add('selected');
      window._activeFrame = ss;
      window.highlightBlock?.(ss, ss._layerItem);
      window.setBlockAnchor?.(ss);
      if (!_pickSlideCell(ss)) {
        window.showFrameProperties?.(ss);
        if (!isShapeFrame()) showFrameHandles(ss);
      }
    }
    if (window._openBlockContextMenu) window._openBlockContextMenu(e, ss);
  });

  // ── absolute 셀 프레임 mousemove 드래그 (position:absolute인 경우) ──
  /* 묶을 때 흐름이던 프레임이 뒤에 absolute 가 되면(stack→free) 이 끌기만 따로 건다 — 통째로 다시 묶으면 클릭 고르기가 죽는다(S6). 부르는 자: prop-frame.js _convertStackToFree */
  const _bindAbsCellDrag = () => {
  if (ss._absCellBound) return;
  if (ss.style.position === 'absolute') {
    ss._absCellBound = true;
    ss.setAttribute('draggable', 'false');
    ss._absCellDrag = true;   // 아래 mousedown 좌표 끌기가 걸렸다는 표식 — 부모 pointerdown 이 본다
    /* ★D2(2026-10-05 현빈 · lane-drag) — 오버레이 «프레임»(스티커 그룹 · 도형 래퍼)의 전용 이동 드래그는 이 자리에서도 «건다».
       프레임은 bindBlock 을 안 탄다 ⇒ 표식을 «쓰는» 세 자리(enterFloat · 오버레이 묶기 · 그룹 풀기)는 그 자리에서 걸지만,
       HTML 에서 «다시 태어난» 오버레이 프레임(로드 · ⌘Z/⌘⇧Z · 붙여넣기 · 템플릿 …)은 여기만 지나서 받아줄 드래그가 없었다
       (실앱 실측: 다시 연 뒤 _overlayMoveBound false · 끌기 Δ0).
       ⛔«걸기만» 한다 — 둘 다 돌지 않는 근거는 둘 다 «매 누름 live» 판정이다: 전용 쪽은 오버레이가 아니면 return,
         아래 absolute 셀 드래그는 오버레이면 return. 같은 posEl 에 두 번 안 걸린다(_overlayMoveBound). */
    _bindFloatMoveDrag(ss);

    // 자식 블록 셀렉터 — 이 영역 클릭은 bindBlock에게 위임
    // text-frame 제거: B가 selected 상태에서 TF에 pointer-events:auto가 생겨도
    // B의 mousedown이 drag를 시작할 수 있도록 (text-frame은 투명 래퍼라 드래그 시작점으로 써도 됨)
    const CHILD_BLOCK_SEL = '.text-block, .asset-block, .gap-block, .icon-circle-block, ' +
      '.icon-block, ' +
      '.table-block, .label-group-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .modal-block, ' +
      '.icon-text-block, .shape-block, .mockup-block, ' +
      '.cert-block, .slide-block';   // 2026-11-14 인증서 블럭 · 0.9.13 슬라이드 블럭 — 프레임 안에서 누르면 블럭이 받는다(새 블럭은 이 명부에 든다 · block-selector-roster)

    ss.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      /* ★떠 있는(오버레이) 프레임은 이 «절대배치 프레임 전용» 드래그를 비켜간다 — 위 bindBlock
         의 가드(:444)와 «대칭»이고 같은 이유다. 2026-09-20 통합(int/0920b) 에서 붙였다.
         왜 필요한가: 도형 오버레이의 posEl 은 바로 이 .frame-block 이고(overlay-float.js
         posElOf), 저장본에는 position:absolute 가 그대로 담긴다 ⇒ 재로드하면 이 갈래가 참이
         되어 «같은 요소»에 드래그 핸들러가 둘 붙는다. 이쪽은 부모(=섹션)로 «하드» 클램프한
         뒤 style.left/top + dataset.offsetX/offsetY 를 쓰는데, 그건 bindFloatMoveDrag 가 쓰는
         바로 그 키다 — 결과는 ⑴현빈 2026-09-20 결정 「오버레이는 섹션 폭 밖까지 나가도 된다」
         가 재로드 뒤 도형에서 깨지고 ⑵이미 밖에 있던 도형이 첫 드래그에 경계로 끌려오고
         ⑶드래그 중 두 값이 번갈아 쓰여 떨린다.
         ★텍스트는 위 :2151 에서 data-text-frame 을 조기 return 으로 빼 두어 이 충돌이 없었다.
         ⛔stopPropagation «전»에 return 해야 같은 요소에 걸린 전용 리스너가 제 일을 한다
           (같은 요소의 리스너는 stopPropagation 으로 못 막는다 — 그래서 «둘 다» 돌았다).
         ⚠️판정은 «바인딩 시점»이 아니라 매 mousedown 의 live 값으로 한다 — 토글로 켜고 끄는
           값이라 바인딩 시점에 재면 토글 뒤부터 다시 틀린다. */
      if (ss.dataset.overlayBlock === 'true') return;
      if (e.target.closest('.resize-handle, [contenteditable]')) return;
      // shift/cmd 모디파이어는 drag 시작 안 함 — click 핸들러가 다중선택 처리
      if (e.shiftKey || e.metaKey || e.ctrlKey) return;
      // 자식 블록 클릭: selected 자식만 bindBlock에 위임, 미선택 자식은 B drag로 처리
      // (B selected 상태에서 TF/C 영역 mousedown → e.target이 C가 될 수 있음)
      if (e.target !== ss) {
        /* 고른 자식 프레임을 누른 것이다 — 끌기는 그 프레임 몫이다. 안 비키면 스택 안 K 를 끌 때 그릇이 통째로 끌렸다(S6 K). */
        const _pressedFrameK = e.target.closest('.frame-block:not([data-text-frame])');
        if (_pressedFrameK !== ss && _pressedFrameK?.classList.contains('selected')) return;
        const childBlock = e.target.closest(CHILD_BLOCK_SEL);
        /* ★B안(261107) — 명부 밖 종류(챗·쿠폰·조커…)도 «고른 자식»이면 그 블럭 몫이다. 옛날엔 여기서 프레임을 골라도 덮개가 «선택»으로 풀려 있어
           HTML5 끌기가 살았지만, 이제 덮개는 :has(.selected) 로만 풀려 자식 선택을 지우는 순간 끌 자리가 사라졌다(free-nested-frame-drop 챗·쿠폰·조커). */
        const _selKid = !childBlock && e.target.closest('.selected');
        if (_selKid && _selKid !== ss && ss.contains(_selKid)) return;
        if (childBlock?.classList.contains('selected')) {
          // text-block이 절대배치 text-frame 안에 있으면 B drag로 처리
          // (bindBlock의 TF drag가 아닌 B frame 자체 이동이 의도)
          const _inAbsTF = childBlock.classList.contains('text-block') &&
            childBlock.closest('.frame-block[data-text-frame]')?.style.position === 'absolute';
          if (!_inAbsTF) return; // 다른 선택된 자식 → bindBlock 처리
          // _inAbsTF → fall through to B drag
        }
        // 미선택 자식 → B drag 진행 (fall through)
      }

      // e.preventDefault() 제거 — 호출 시 이후 자식 click 이벤트가 억제되어 선택 불가
      e.stopPropagation();
      /* 더블클릭으로 들어가면 글자 선택이 남는다. 그 위를 눌러 잠깐(약 150ms) 있다 끌면 브라우저가 글자 드래그로 가져가 프레임이 안 움직였다(S3 C).
         편집 중 글자 선택은 건드리지 않는다. 시험: tests/dom/frame-hold-drag-selection.dom.spec.js */
      if (!document.activeElement?.isContentEditable) window.getSelection()?.removeAllRanges();

      // ss 자신이 freeLayout frame일 수 있으므로 parentElement부터 탐색
      const parentFreeFrame = ss.parentElement?.closest('.frame-block[data-free-layout]');

      // multiPeers 수집 — deselectAll 전에 현재 selected 형제 절대배치 프레임 수집
      const multiPeers = [];
      if (parentFreeFrame) {
        [...parentFreeFrame.children].forEach(ch => {
          if (ch === ss || ch.style.position !== 'absolute') return;
          if (ch.classList.contains('selected')) {
            multiPeers.push({
              el: ch,
              startLeft: parseInt(ch.style.left) || 0,
              startTop:  parseInt(ch.style.top)  || 0,
            });
          }
        });
      }

      const _ssWasSel = ss.classList.contains('selected');   // T2-01-DROP — 고른 것을 잡았을 때만 놓은 뒤 여럿 유지
      // 프레임 선택
      window.deselectAll?.();
      const parentSec = ss.closest('.section-block');
      if (parentSec) parentSec.classList.add('selected');
      if (parentFreeFrame) {
        parentFreeFrame.classList.add('selected');
      }
      ss.classList.add('selected');
      window._activeFrame = ss;
      window.showFrameProperties?.(ss);
      window.showFrameHandles?.(ss);

      const startX = e.clientX;
      const startY = e.clientY;
      const scaler = document.getElementById('canvas-scaler');
      const scale = scaler
        ? parseFloat(scaler.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1') : 1;

      if (ss.style.position !== 'absolute') return;   // stack 으로 바뀐 자식 — 고르기까지만 하고 좌표는 안 쓴다(끌기는 HTML5). 위로 올리면 클릭 고르기가 죽는다
      // OSS 패턴 (tldraw/Suika): style.left 대신 getBoundingClientRect으로 실제 위치 캡처
      // style.left가 비어있거나 0px인 경우의 "마우스에 붙어서 이동" 버그 방지
      const _parentEl = ss.parentElement;
      const _parentRect = _parentEl ? _parentEl.getBoundingClientRect() : { left: 0, top: 0 };
      const _ssRect = ss.getBoundingClientRect();
      /* ★★1020t1d-⒞ — ★자리(시작점)도 ★틀렸다. 위 OSS 패턴은 ★화면 rect 차를 ★캔버스 줌으로만 나눈다.
         ★조상 프레임에 flip/rotate 가 걸리면 ★그 차는 ★로컬 좌표가 ★아니다 — ★AABB 꼭지점이
           ★변환 원점과 ★다른 자리로 간다. ★실측(c97ee65c · 줌 40% · style.left='0px' 인 속프레임):
             플립없음 origLeft ★0 ✅ / flipH ★496 / flipV origTop ★100 / 둘다 ★496·100 / rot90 ★100
           ⇒ 첫 틱에 ★496px 이 ★더해져 속프레임이 ★프레임 밖으로 ★튀었다(모델 0 → 521).
         ★고침 — ★style.left/top 이 ★있으면 ★그것이 ★곧 로컬 좌표다(★변환과 무관). ★없을 때만
           ★옛 rect 길로 떨어진다. ⛔rect 길을 ★지우지 않는다: 그 길이 막아 둔 것은
           ★「style.left 가 ★아예 없는(흐름 자식) 요소가 ★마우스에 붙어 이동」 이었다(위 주석).
         ★★무회귀 — ★변환이 없을 때 ★한 픽셀도 안 바뀌는지는 ★실측으로 확인했다(아래 보고 ㉣). */
      /* ★판정은 ★frame-geometry.js `localStartFromStyle` ★한 자리다(단위 거르개·까닭·실측값 전부 그 머리말에).
         ⛔여기서 ★제 벌로 다시 세지 마라 — 그게 ★둘째 명부가 된다. */
      const origLeft = localStartFromStyle(ss.style.left, (_ssRect.left - _parentRect.left) / scale);
      const origTop  = localStartFromStyle(ss.style.top,  (_ssRect.top  - _parentRect.top)  / scale);
      /* ★★기저 — ★제스처당 ★한 번(강제 레이아웃 2회). ⛔onMove 안에서 재지 마라. */
      const _ssBasis = measureLocalBasis(ss);
      let moved = false;
      let _shiftAxisF = null;
      let _outF;   // 부모 밖 가이드 상태(t2-09) — undefined = 안 그림
      const _cueOK = parentFreeFrame && !multiPeers.length && parentFreeFrame.dataset.group !== 'true' && !parentFreeFrame.closest('[data-group="true"]') && parentSec;   // t13B-03 — 그룹 손자도 밖 가이드 없음
      const _hist = window.beginDragHistory?.('블록 이동');

      const onMove = ev => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
        /* ★t2-01 Q5 — 여럿을 끄는 동안 «함께 고른 것»으로 보인다(각자 테두리 + 전체 상자 · js/selection-overlay.js). 누름은 위 deselectAll 로
           하나로 좁혀 두고(그냥 클릭 = 하나만 고르기 — 오늘 그대로), «실제로 끌기 시작한 틱»에만 피어를 되살린다. 놓으면 뒤따르는 click 이 오늘처럼 하나로 좁힌다(놓은 뒤 유지는 이번 범위 밖). */
        if (!moved) multiPeers.forEach(p => p.el.classList.add('selected'));
        moved = true;
        /* ★«시작 상태»를 여기서 1회 찍는다 — 끝 상태는 onUp 의 pushHistory. 드래그는 «양쪽 끝»을
           다 남겨야 삽입(push-before) 뒤 첫 드래그에서 ⌘Z 가 삽입까지 먹지 않는다(js/drag-history.js). */
        /* ★★1020t1d-⒞ — 화면 Δ → ★로컬 Δ(기저는 mousedown 에서 ★1회). ★못 구했으면 ★옛 식 — ★무회귀. */
        const _toLocalF = (sx, sy) => localDeltaFromBasis(_ssBasis, sx, sy) || { dx: sx / scale, dy: sy / scale };
        { const _h = _toLocalF(dx, dy); _hist?.arm(_h.dx, _h.dy); }
        // Shift 수직/수평 이동 제한
        if (!ev.shiftKey) { _shiftAxisF = null; }
        if (ev.shiftKey && !_shiftAxisF && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
          _shiftAxisF = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
        }
        const cdx = (ev.shiftKey && _shiftAxisF === 'v') ? 0 : dx;
        const cdy = (ev.shiftKey && _shiftAxisF === 'h') ? 0 : dy;
        const _df = _toLocalF(cdx, cdy);
        let newLeft = Math.round(origLeft + _df.dx);
        let newTop  = Math.round(origTop  + _df.dy);
        /* ★★2026-10-10 — ★★«끌는 ★동안»의 ★죔을 ★걷었다(★위 일반 블록 끌기와 ★같은 까닭 · 현빈 10-09).
           ★★⛔그리고 ★이 자리는 ★★«제 벌 명부»였다 — ★`clampChildIntoFrame` 을 ★★안 쓰고
             ★`Math.max(0, Math.min(_max, …))` 를 ★손으로 ★다시 셌다(★★프레임 ★안쪽 여백도 ★안 봤다).
             ⇒ ★일반 경로와 ★조용히 ★갈려 있었다: ★저쪽은 ★술어로 ★조건부였고 ★★이쪽은 ★★무조건이었다.
           ★★⇒ ★죔은 ★아래 ★`onUp` ★한 곳으로 ★모았고, ★★공용 `clampChildIntoFrame` ＋ `framePadding` 을 ★쓴다.
           ⛔여기에 ★다시 ★넣지 ★마라. */
        ss.style.left = newLeft + 'px';
        ss.style.top  = newTop  + 'px';
        ss.dataset.offsetX = String(newLeft);
        ss.dataset.offsetY = String(newTop);
        if (parentFreeFrame) ss.classList.add('frame-child-dragging');   // 끄는 동안 부모 자르기를 푼다 — 일반 블록 끌기(:950)와 같은 CSS 한 줄

        // multiPeers 동시 이동
        /* ★★1020t1d-⒞ — 피어는 ★ss 와 ★같은 부모(parentFreeFrame)의 ★형제다(위 :2975
             `[...parentFreeFrame.children]`) ⇒ ★조상 변환이 같으니 ★`_df` 를 ★그대로 쓴다.
           ⛔`cdx / scale` 을 ★다시 세지 ★마라(둘째 명부). */
        multiPeers.forEach(peer => {
          peer.el.style.left = Math.round(peer.startLeft + _df.dx) + 'px';
          peer.el.style.top  = Math.round(peer.startTop  + _df.dy) + 'px';
        });

        // 스마트 가이드 (단일 선택일 때만)
        if (parentFreeFrame && multiPeers.length === 0) {
          showGuides(ss, parentFreeFrame, scale);
        }
        /* 부모 자유 프레임 밖이면 onUp 이 놓을 자리를 미리 보인다 — 글자 끌어내기와 같은 가이드(t2-09). 판정은 onUp 과 같은 «커서가 부모 밖». */
        if (_cueOK) {
          const pr = parentFreeFrame.getBoundingClientRect();
          if (ev.clientX < pr.left || ev.clientX > pr.right || ev.clientY < pr.top || ev.clientY > pr.bottom || _frameOutsideParentAt(ev, ss, parentFreeFrame)) {   // 부모 밖 · 또는 부모 안 형제 프레임 위(ⓐ)
            hideGuides();
            _outF = _trackOutFrame(_outF, ev, ss, parentSec);
            _drawOutCue(_outF, ev, parentSec);
          } else if (_outF !== undefined) { _trackOutFrame(_outF); clearDropIndicators(); _outF = undefined; }
        }
      };

      const onUp = (upEv) => {
        if (moved) ss._selAtPress = false;   // G2(a · 지디 GO) — 끈 누름의 뒤따르는 click 은 97 내려가기(:3760) 안 함 = 끈 것 = 고른 것 · 끌기 없는 클릭 무변(_selAtPress 는 누름마다 frame-grid.js:983 이 새로 씀)
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        hideGuides();
        if (_outF !== undefined) { _trackOutFrame(_outF); clearDropIndicators(); }   // 가이드는 맨 앞에서 걷는다 — 아래 return 길이 여럿이다(t2-09)
        ss.classList.remove('frame-child-dragging');
        /* 누를 때 올린 바깥 표시를 내린다 — 손잡이가 mouseup 을 받으면 click 이 안 와서 바깥이 골린 채 남았다(모서리 누름). */
        parentFreeFrame?.classList.remove('selected');
        if (moved) {
          const _into = multiPeers.length ? null : _frameOutsideParentAt(upEv, ss, parentFreeFrame);
          if (_into && _into.dataset.freeLayout !== 'true') { _moveFrameIntoFlow(ss, _into, upEv); window.pushHistory?.(); window.triggerAutoSave?.(); return; }
          /* ★현빈 261107 — 자유 프레임 «밖»의 빈 섹션에 놓으면 섹션 흐름으로 꺼낸다(글자 끌어내기 :1106 과 같은 동작).
             옛: 다른 프레임 위가 아니면 아무 일 없이 부모 안으로 죄어 돌아왔다(8te2eiu 가 wz11mwt 밖으로 안 빠짐). 좌표는 _moveFrameIntoFlow 가 걷는다. */
          if (!_into && !multiPeers.length && parentFreeFrame && ss.dataset.overlayBlock !== 'true' && parentFreeFrame.dataset.group !== 'true' && !parentFreeFrame.closest('[data-group="true"]')) {   // t13B-03 — 그룹 손자도 섹션으로 안 빠진다
            const pr = parentFreeFrame.getBoundingClientRect();
            const out = upEv.clientX < pr.left || upEv.clientX > pr.right || upEv.clientY < pr.top || upEv.clientY > pr.bottom;
            const inner = out && ss.closest('.section-block')?.querySelector(':scope > .section-inner');
            if (inner) { _moveFrameIntoFlow(ss, inner, upEv); window.pushHistory?.(); window.triggerAutoSave?.(); return; }
          }
          if (_into) _placeInFreeFrame(ss, { frame: _into, x: upEv.clientX, y: upEv.clientY }, parentFreeFrame?.contains(_into));   // 부모 안 형제로 넣기 = 화면 자리 그대로(ⓐ) · 밖 = 종전(커서 가운데)
          /* ★★놓을 때 ★안으로 ★되돌린다 — ★위 일반 블록 끌기 갈래와 ★★«같은 술어·같은 함수»다.
             ⛔여기서 ★제 벌로 ★다시 세지 ★않는다(★이 자리의 ★옛 흠이 ★그것이었다). */
          const _dropParent = _into || parentFreeFrame || ss.parentElement;
          if (_dropParent && _dropParent.classList?.contains('frame-block') && frameClampsDrag(_dropParent, 'drop')) {
            const c = clampChildIntoFrame(
              parseFloat(ss.style.left) || 0, parseFloat(ss.style.top) || 0,
              ss.offsetWidth, ss.offsetHeight,
              _dropParent.offsetWidth, _dropParent.offsetHeight, framePadding(_dropParent));
            ss.style.left = `${c.left}px`;
            ss.style.top  = `${c.top}px`;
            ss.dataset.offsetX = String(c.left);
            ss.dataset.offsetY = String(c.top);
          }
          if (_into) window.__gdTextTone?.syncFrameTextTone?.(ss);   // 0.9.14 278 ① — 프레임 안팎을 넘나든 글 = 문 ⓑ(위 두 꺼냄 갈래와 같이 · 드래그아웃 :1178 과 같은 꼴) · pushHistory «앞»
          growGroupToFitChildren(ss);   // t13B-03 R1 — 그룹 안 자식 프레임을 놓은 뒤 상자를 맞춘다 · ⛔pushHistory «앞»
          window.pushHistory?.(); window.triggerAutoSave?.();
          /* 놓은 점이 ss 밖(부모가 잘라 낸 자리 등)이면 합성 click 이 공통 조상에서 나 그 조상이 선택된다(S3 D-A: 90도 돈 부모 안 G → 맨 위 R).
             click 은 지금 ss 를 고르는 일도 하므로(눌렀을 때 부모도 selected) 삼키지 않고 ss 로 돌린다. ss 안에서 난 click 은 그대로 둔다. */
          _afterDropClick(ss, upEv, _ssWasSel ? multiPeers : null, (el) => window.toggleBlockSelect?.(el, el.closest('.section-block')));   // 여럿이면 끌던 것 전부 고른 채 · 하나면 옛 동작(S3 D-A)
        }
      };

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

  }
  };
  ss._bindAbsCellDrag = _bindAbsCellDrag;
  _bindAbsCellDrag();
  if (ss.style.position === 'absolute') {
    /* 자유 프레임 안 자식 프레임은 놓는 자리다 — 없으면 그 안에 놓은 블럭이 부모로 올라가 맨 아래에 absolute 로 빠진다(S6 챗). 묶음·오버레이는 칸이 아니니 그대로 둔다. */
    const _par = ss.parentElement;
    if (_par?.classList.contains('frame-block') && _par.dataset.group !== 'true' && ss.dataset.group !== 'true' && ss.dataset.overlayBlock !== 'true') _bindFrameFlowDrop(ss);
    return;
  }

  // 프레임 자체 드래그 — 프레임이 selected 상태에서 드래그 시 section-inner 내 순서 변경
  _bindFrameOwnDrag(ss);

  // (click 핸들러는 함수 상단 공통 핸들러로 이동)

  _bindFrameFlowDrop(ss);

  // 내부 블록 pointerdown 시 서브섹션 drag 일시 비활성 — 블록 선택/이동과 충돌 방지
  // FIX(T5): .mockup-block 누락 시 mockup pointerdown → deselectAll 후 frame 재선택되어
  // 직후 mousedown drag 핸들러의 selected 체크에 걸려 드래그 시작이 막힘 (asset 등 다른 블록은 정상)
  ss.addEventListener('pointerdown', e => {
    ss._pressPicked = false;   // 누름마다 새로 — 아래 _pickFrameOnPress 가 골랐을 때만 참
    /* 손으로 적은 목록이 chat·coupon·quote·radial·laurel·qa 를 빠뜨려, 프레임 안 그 블럭을 끌면 그릇 프레임의 HTML5 끌기가 시작됐다
       (FREE-FRAME-BLOCK-DRAG-GRABS-CONTAINER-01 · 앞서 I4-F1 의 .icon-block · FIX(T5) 의 .mockup-block 도 같은 병). ⛔다시 손으로 적지 마라 — 정본에서 읽는다. 시험: tests/dom/frame-block-drag-container.dom.spec.js */
    const isInnerBlock = e.target.closest(window.SECTION_BLOCK_TYPE_SEL);
    /* ★D1(2026-10-05 현빈 · lane-drag) — «흐름에 놓인 도형 래퍼»(섹션에 바로 넣은 도형 = addShapeBlock 섹션 레벨 꼴)는
       래퍼 «자신»이 흐름 단위다. 여기서 draggable 을 끄면 그 «자식 드래그»(bindBlock isShape 갈래)가 래퍼가 absolute 가
       아니라 return 하므로 두 길이 서로 미루고 아무도 안 끈다(실앱 실측: 두 순서 다 Δ0 · dragstart 0).
       ⇒ 래퍼 직속 도형을 누르면 «빈 영역»처럼 래퍼를 고르고 draggable 을 둔다 = 다른 흐름 단위처럼 «순서 바꾸기».
       ⛔absolute 래퍼(자유 프레임 안 옛 꼴)는 무변 — 그쪽은 bindBlock 이 래퍼를 좌표로 끈다.
       판정은 매 누름 live(래퍼가 끌어내기·붙여넣기로 흐름↔absolute 를 오갈 수 있다). */
    const _flowShapeWrapper = isInnerBlock?.classList.contains('shape-block') && isInnerBlock.parentElement === ss
      && isShapeFrame() && ss.style.position !== 'absolute';
    /* ★294 t9-03(미카사 J294G) — 자유 프레임 안 «자기 좌표 끌기가 걸린» 자식 프레임을 누른 동안은 부모 HTML5 끌기를 끈다.
       자식은 draggable=false 지만 브라우저는 draggable 조상을 찾아 올라간다 ⇒ mousemove 가 끊기고(자식은 첫 틱만) 놓는 자리로 «부모가» 옮겨 갔다
       (앱 실측 3/3: 부모가 다른 프레임 안으로 들어감). ⛔표식(_absCellDrag) 없는 자식(같은 세션에 ⌘G·드롭으로 absolute 가 된 것)은 좌표 끌기가 없어 여태처럼 부모·그룹이 끌린다. 시험: tests/dom/child-frame-drag-294.dom.spec.js */
    const _pressedFrame = e.target.closest('.frame-block');
    if (!isInnerBlock && _pressedFrame && _pressedFrame !== ss && _pressedFrame._absCellDrag && _pressedFrame.style.position === 'absolute' && _pressedFrame.dataset.overlayBlock !== 'true' && ss.dataset.group !== 'true') {   // 그룹은 빼다 — 그룹 자식 위 끌기는 그룹을 옮긴다
      ss.setAttribute('draggable', 'false');
      _onPressEnd(() => ss.setAttribute('draggable', ss.style.position === 'absolute' || ss.dataset.gridCell === 'true' || ss.dataset.sldCell === '1' ? 'false' : 'true'));   // absolute 부모는 HTML5 끌기를 안 쓴다(js/CLAUDE.md) · #122 새 그리드 칸 = 자리라 늘 false(_bindFrameOwnDrag 설계 · 되켜면 저장본에 샘)   · #320 슬라이드 칸도(편집 중 글 끌어 고르기가 칸 끌기로 먹힘)
      return;
    }
    /* 스택 변환이 패딩을 gap 블럭으로 바꿔 프레임 면을 덮는다 ⇒ 고르지 않은 직속 gap 은 프레임 면으로 친다(S6 새 발견 ⑤). gap 자신의 draggable 은 bindBlock 의 gap 갈래 mousedown 이 끈다. */
    const _gapAsSurface = isInnerBlock?.classList.contains('gap-block') && !isInnerBlock.classList.contains('selected')
      && isInnerBlock.parentElement === ss && ss.style.position !== 'absolute' && ss.dataset.freeLayout !== 'true';
    ss._gapSurfacePress = !!_gapAsSurface;
    if (isInnerBlock && !_flowShapeWrapper && !_gapAsSurface) {
      // 자식 블록 드래그 중엔 프레임 drag 비활성
      ss.setAttribute('draggable', 'false');
      _onPressEnd(() => ss.setAttribute('draggable', ss.style.position === 'absolute' || ss.dataset.gridCell === 'true' || ss.dataset.sldCell === '1' ? 'false' : 'true'));   // 위 갈래와 같다
      return;
    }
    /* ★보조키(⇧/⌘/^)는 «다중선택» 제스처다 — pointerdown 이 손대면 안 된다 (2026-09-21 T-091).
       아래 갈래가 보조키를 «안 보고» deselectAll() 을 불렀다. deselectAll 은 앵커를 지운다
       (js/editor.js `_lastClickedBlock = null`) ⇒ 곧이어 뜨는 click 의 옛 ⇧ 범위선택(7042 로 없앰 — 지금은 토글)
       이 앵커를 잃고 «단일 선택» 폴백으로 떨어졌다.
       = 글자를 고른 뒤 프레임(그룹)을 ⇧클릭하면 «먼저 고른 것이 풀리고» 패널이 Page 가 됐다.
       ⚠️같은 요소의 mousedown 갈래(:2278)는 이미 같은 가드를 갖고 있다 — 대칭을 맞춘다.
       ⚠️자리는 «자식 블록» 갈래 «뒤»다 — 자식 위 ⇧드래그에서 프레임 draggable 을 끄는 일은
         종전대로 해야 한다(그건 선택과 무관한 드래그 억제다). */
    if (e.shiftKey || e.metaKey || e.ctrlKey) return;
    /* 안쪽 흐름 프레임을 누른 것이면 바깥 프레임이 고르지 않는다. 안 그러면 안→밖으로 차례로 골라 맨 위가 선택을 가져가, 다시 연 스택에서 깊은 프레임·블럭을 클릭으로 못 고르고 끌어도 아무것도 안 움직였다(S6 새 발견 ①). ⛔absolute 자식·그룹 자식은 여태처럼 바깥이 받는다(child-frame-drag-294 음성). 시험: tests/dom/stack-reopen-click-pick.dom.spec.js */
    const _pressedInner = e.target.closest('.frame-block:not([data-text-frame])');
    if (_pressedInner && _pressedInner !== ss && _pressedInner.style.position !== 'absolute' && ss.dataset.group !== 'true') return;
    /* ★U16①(2026-10-05) — 오른쪽 단추는 여기서 고르지 않는다. 여기서 고르면 :149(.frame-block.selected *{pointer-events:auto})가
       «같은 누름»의 contextmenu 보다 먼저 서서, 그 contextmenu 가 «안의 글자»를 맞혔다(실측: 글자 메뉴가 뜸 + 프레임만 selected).
       고르기는 아래 contextmenu 리스너가 한다(클릭과 같은 단일 선택). */
    if (e.button !== 0) return;
    // 빈 영역 pointerdown → dragstart 전에 selected 상태 즉시 적용
    /* gap 을 면으로 칠 때는 여기서 고르지 않는다 — 고르면 같은 클릭의 click 이 «고른 프레임의 자식»으로 읽어 한 번에 gap 까지 내려간다(뒤집기 칸이 있는 프레임 패널을 못 봤다). 프레임은 click 이 고른다. */
    /* 76행 뒤(X4·X5 회귀 261127): 그룹 안 도형이 안 눌려(css t13B-03) 누름이 고른 그룹 상자에 닿는다 — 안에 «이미 고른» 프레임을 누른 것이면 바깥이 고름을 뺏지 않는다(FigCraft drag.rs:105-129 대상이 고름 안 = 고름 유지 · 끌기는 overlay-float 캡처 갈래) */
    const _selInside = e.target.closest('.frame-block.selected');
    if (_selInside && ss.contains(_selInside)) return;
    if (!ss.classList.contains('selected') && !_gapAsSurface) {
      _pickFrameOnPress(ss);
      /* #367·#397(지디 · 9470 ① 맨 바깥 고른 단위) — 고르자마자 안 자식이 눌리게 되어 네이티브 끌기가 «누른 점의 가장 가까운 draggable»(안 그리드 호스트 등 안 고른 프레임)에서 시작 → 그쪽이 취소해 아무것도 안 끌렸다.
         이 누름 동안만 누른 점 밑 ss 안 draggable 을 끈다 ⇒ 끌기 = 방금 고른 ss 통째 · 누름 끝에 되켬 */
      const _off = [...ss.querySelectorAll('[draggable="true"]')].filter((el) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });   // 누름 «안»엔 자식이 아직 안 눌려 elementFromPoint = ss — 자리로 고른다
      if (_off.length) { _off.forEach((el) => el.setAttribute('draggable', 'false')); _onPressEnd(() => _off.forEach((el) => el.setAttribute('draggable', 'true'))); }
    }
  });

  // 프레임 자체 hover → 레이어 패널 하이라이트
  ss.addEventListener('mouseenter', () => _queueFrameHover(ss));   // t2-07 지나감 판정 + 레이어 하이라이트 — 한 프레임에 묶어서(아래)
  ss.addEventListener('mouseleave', e => {
    if (ss.contains(e.relatedTarget)) return; // ss 내부로 이동 시 유지
    _hoverQ.delete(ss);   // 아직 안 칠한 지나감은 버린다(P1.5 ⑶ 한 프레임 묶음)
    if (ss._layerItem && !ss._layerItem.classList.contains('active'))
      ss._layerItem.style.background = '';
  });

}

/* 끄는 중 창이 포커스를 잃거나(blur·탭 숨김) Esc 를 누르면 파란 가이드만 걷는다 — 끌기는 이어지고 놓는 자리는 다음 mouseup·drop 이 정한다(옛 동작 그대로 · 다음 움직임이 다시 그린다).
   옛: 가이드가 다음 놓기까지 남았다(t2-09d). 한 번 붙여 두고 끌지 않을 땐 걷을 것이 없다. 시험: tests/dom/drag-guide-cleanup-t209d.dom.spec.js */
const _clearDragCues = () => { hideGuides(); clearDropIndicators(); };
window.addEventListener('blur', _clearDragCues);
document.addEventListener('visibilitychange', () => { if (document.hidden) _clearDragCues(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') _clearDragCues(); });

// Backward compat
window.bindBlock          = bindBlock;
window.bindFrameDropZone  = bindFrameDropZone;

/* ★도형 «선택» SSOT(0919 QA) — 캔버스 클릭·삽입 직후·레이어 패널 줄 클릭이 모두 여기로 온다.
   도형은 «그냥 도형»(A안): 래퍼(frame-block) 속성 패널(Layout·Border·Child Align…)이 아니라
   shape-block 자체를 선택하고 도형 속성을 연다. 예전엔 삽입 직후·레이어 패널 경로가 래퍼 프레임
   속성만 열고 .selected 는 직전 블럭에 남겨 둬서 ⌫ 가 엉뚱한 블럭을 지웠다. */
export function selectShapeBlock(block) {
  if (!block || !block.classList?.contains('shape-block')) return false;
  const sec = block.closest('.section-block');
  const ss = block.closest('.frame-block');
  const layerItem = ss?._layerItem || block._layerItem;
  window.deselectAll?.();
  if (ss) {
    const parentSec = ss.closest('.section-block');
    if (parentSec) { parentSec.classList.add('selected'); window.syncLayerActive?.(parentSec); }
    ss.classList.add('selected');
    window._activeFrame = ss;
  }
  block.classList.add('selected');
  window.syncSection?.(sec);
  window.highlightBlock?.(block, layerItem);
  window.setBlockAnchor?.(block);
  window.showShapeProperties?.(block);
  window.frameGridHandlesForInner?.(document.getElementById('ss-handles-overlay'), ss || block);   // 12895 ② 칸 안 도형도 그 그리드 손잡이 유지(이 길은 showHandlesFor 를 안 탄다 · 지혜맥 전 인텔 S2)
  return true;
}
if (typeof window !== 'undefined') window.selectShapeBlock = selectShapeBlock;


/* #249(T2-15510-21 · 지디 ⓑ) — 프레임 위 띠 = 섹션 히트스트립과 같은 뜻 · 같은 값(36 화면px · var(--sel-color-fill) · pointer 커서) · 새 키 0 · 저장 손 0.
   띠 = 손잡이 고정층(#ss-handles-overlay · 캔버스 밖) 오버레이 하나. ★보일 때만 누름을 받는다 = 맨 윗단 프레임(안 고른 것)을 지나갈 때 서고,
   그 띠 위로 올라가면 그대로 · 다른 데로 가면 걷힘 ⇒ 위 블럭 아래 36px 를 말없이 빼앗지 않는다(위에서 바로 내려와 누르면 위 블럭 고름).
   누름 = 그 프레임 click 길(bindFrameDropZone)로 다시 쏨(위 고른 그리드 «내려가기»와 같은 꼴) · 끌기·더블클릭 없음 · 휠 = 걷음(자리 어긋남 막기). */
const FRAME_STRIP_PX = 36;
let _fsEl = null, _fsFrame = null;
function _frameStripHide() { if (_fsEl) _fsEl.style.display = 'none'; _fsFrame = null; }
function _frameStripSync(t, fr) {
  if (t && _fsEl && t === _fsEl) return;   // 띠 위 = 그대로
  let top = fr && fr.closest('#canvas') ? fr : null;
  for (let p = top?.parentElement?.closest('.frame-block:not([data-text-frame])'); p; p = p.parentElement?.closest('.frame-block:not([data-text-frame])')) top = p;
  if (!top || top.classList.contains('selected')) { _frameStripHide(); return; }
  const ov = document.getElementById('ss-handles-overlay'); if (!ov) return;
  if (!_fsEl || !_fsEl.isConnected) {
    _fsEl = document.createElement('div');
    _fsEl.className = 'frame-hitstrip';   // z 0 = 같은 층 손잡이(.ss-resize-handle z 1 · 바 98) «아래» — 고른 블럭 손잡이 자리를 띠가 가로채지 않게(네갭)
    _fsEl.style.cssText = `position:fixed;height:${FRAME_STRIP_PX}px;z-index:0;pointer-events:auto;cursor:pointer;background:transparent;`;
    _fsEl.addEventListener('mouseenter', () => { _fsEl.style.background = 'var(--sel-color-fill)'; });
    _fsEl.addEventListener('mouseleave', () => { _fsEl.style.background = 'transparent'; });
    _fsEl.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); });
    _fsEl.addEventListener('dblclick', e => e.stopPropagation());
    _fsEl.addEventListener('click', e => {
      e.stopPropagation();
      const fr0 = _fsFrame; _frameStripHide();
      fr0?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, button: 0, detail: e.detail }));
    });
    ov.appendChild(_fsEl);
  }
  const r = top.getBoundingClientRect(), y0 = r.top - FRAME_STRIP_PX;
  /* 손잡이 자리면 띠 안 세움(네갭) — 캔버스 안 블럭 손잡이(.block-resize-handle 등)는 이 층 «아래»라 z 만으로는 못 지킨다 */
  for (const h of document.querySelectorAll('#canvas [class*="handle"], #ss-handles-overlay [class*="handle"]')) {
    const hr = h.getBoundingClientRect();
    if (hr.width && hr.height && hr.right > r.left && hr.left < r.right && hr.bottom > y0 && hr.top < r.top) { _frameStripHide(); return; }
  }
  Object.assign(_fsEl.style, { display: '', left: r.left + 'px', top: y0 + 'px', width: r.width + 'px', background: 'transparent' });
  _fsFrame = top;
}
if (typeof document !== 'undefined') document.addEventListener('wheel', _frameStripHide, { capture: true, passive: true });

export {
  bindBlock,
  bindFrameDropZone,
};
