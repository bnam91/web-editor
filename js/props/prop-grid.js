/* ── Grid(다단) 블록 프로퍼티 패널 ──
   구조(컬럼/라인 추가·삭제)는 CDP/updateGridBlock 영역 — 패널은 간격·정렬·행 높이만 다룬다(P1.5: 글자는 캔버스 인라인 편집 — js/block-drag.js). */
import { propPanel } from '../globals.js';
import { parseRatio, parseRatioStrict, noticeRatioRejected, syncRatioReset, buildGridPicker, alignBtn, borderBtn, bindSlider, blockHeaderHTML, disclosureChevronHtml,
  discSecOpen as _grdSecOpen, discSecToggle as _grdSecToggle, disclosureSectionHtml as _grdDisclosureHtml, wireDisclosureSection as _grdWireDisclosure, animGifBtnHTML, wireAnimGifBtn, checkHTML } from './_helpers.js';
/* ★상·하한은 한 곳에서만 온다 — IMG_MIN_PCT 는 캔버스 코너 드래그(resizeGridImage)가 쓰는
   «그» 하한이다. 패널의 폭(%) 칸이 같은 수를 쓰게 import 한다(손으로 5 를 적지 않는다). */
import { ROW_H_MAX, IMG_MIN_PCT } from '../grid-cell-resize.js';
import { gridRows, getGridModel, gridPreviewLine, gridLineHasText, GRID_ROLES, GRID_COLOR_RE, GRID_FONT_RE,
         MIN_COLS, MAX_COLS, MIN_ROWS, MAX_ROWS, GRID_CELL_DEFAULT_TEXT, MAX_CELL_LINES,
         gridGaps, GRID_GAP_MAX, GRID_ROW_GAP_MIN, GRID_COL_GAP_MIN, GRID_IMG_CIRCLE_D, GRID_IMG_EMPTY_RADIUS, GRID_BADGE_RADIUS, GRID_IMG_MAX_BYTES, gridCellsToDataset,
         gridCellBorder, GRID_BORDER_W_MAX, GRID_BORDER_STYLES, gridBlockOutline, GRID_OUTLINE_SIDES,
         GRID_BORDER_EDGES, GRID_IFG_PRESET_KEYS,   /* ★1013t2F — 칸 테두리 «선 자리» · 인포그래픽 프리셋 표식 명부 */
         GRID_DIVIDER_H_MIN, GRID_DIVIDER_H_MAX, GRID_DIVIDER_DEFAULT_COLOR,
         gridRules, GRID_RULE_W_MAX, GRID_RULE_INSET_MAX, GRID_RULE_DEFAULT_COLOR, GRID_RULE_AXES,
         GRID_CELL_FIELDS, GRID_NESTED_LINE_TYPE, GRID_WIDTH_MIN, GRID_WIDTH_MAX, gridResizeTo,
         gridCollapseToColumns,   /* ★T12 — 2×2 → 독립 칼럼 */
         gridNumOr, GRID_NESTED_GAP, GRID_GAP_LINE_H,   /* ★t6-04b — 0 을 살려 읽는 문 · 기본값 정본 */
         gridRowFullH, gridRowStoredH,   /* ★⑦-A — 패널은 «보이는 높이»(저장 + 2·cellPadY)를 보이고 받는다 */
         gridBlockBg, GRID_BLOCK_BG_PAD_Y_MAX, GRID_BLOCK_BG_PAD_X_MAX, GRID_BLOCK_BG_RADIUS_MAX, GRID_BG_FIT_VALUES } from '../blocks/grid-block.js';
import { GAP_MIN, GAP_MAX } from '../blocks/gap-limits.js';
import { showGridGutters, hideGridGutters } from '../overlay-handles.js';
import { buildTypographySectionHtml, buildFillSectionHtml } from './_typo-section.js';
import { fillSectionHTML, fillHeadToolsHTML, fillHiddenOf, setFillHiddenKey, wireFillSection } from './_fill-section.js';   // 표준 Fill F5-2 — 블럭 배경 색 줄
/* ★right-panel-unify U1 — 패널 껍데기는 틀(renderPanel·sec)이 그린다 · 스코프칩(⑥)도 틀 부품. */
import { renderPanel, sec, expandSection, compTabInScope } from './_panel-frame.js';
import { positionHeadToolsHTML, positionSectionHTML } from './_position-section.js';   // 표준 Position 머리 엔드슬롯(그리드 «흐름 안에 있음» 줄 걷음 · 현빈 19:22)
import { wireFontPicker } from './_font-picker.js';
/* ★⑵ — 새 글자 줄의 글꼴을 «모달 ㉠ 과 같은 출처»에서 받는다(아래 grdNewLineFontFamily). */
import { fontChain } from './prop-text-utils.js';
import { wireColorVarChips, parseColorVarName } from './color-var-chips.js';
import { parseAlphaFromColor, swatchHex, wireHexText, parseHex6, formatHex6 } from './color-picker.js';
import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokePopover, wireStrokeSection, STROKE_STYLES_CSS, STROKE_POP_WHY, edgeSelectHTML, wireEdgeSelect } from './_stroke-section.js';   // 표준 Stroke 부품(color-picker 무 import — 이 파일 규율 지킴)
import { appearanceSectionHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A3)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { appearanceHeadToolsHTML } from './_appearance-section.js';   // 표준 Appearance A4(머리 눈)
import { layoutSizeRowHTML, layoutGapSlotHTML, layoutPadSlotHTML, layoutPadExcludeClipHTML, layoutAlignHTML, layoutSlotNumberHTML, wireLayoutSection, LAY_AUTO_WHY, LAY_SIZING } from './_layout-section.js';   // 표준 Layout L2~L4
import { wireNumberScrub, isFieldOff, setFieldOff, setCtlOff } from './_helpers.js';   // 너비 칸 라벨 끌기(«빈 값 = 자동» 칸이라 확정 길은 옛 그대로)
const _fc = (en, ko) => (window.dstdApply?.FAMILY?.chart ? en : ko);   // 차트 켬 영어(대성 WORDS-ctab-ANSWER 1e3be3c5 ㉯ · 지디 판) — 켬만 · 끔 = 옛 한글 그대로(바이트 0) · 깃발은 그릴 때 읽음(실릴 때 한 번 읽기 0)

/* ══ 줄(line) 선택 — 「지금 우측 패널이 보고 있는 줄」 ═══════════════════════
 * ★블록별로 «주소»(r,c,li)를 기억한다. prop-banner02.js 의 _bn2ActiveLine 선례(어휘까지 빌린다).
 * ⛔DOM 노드 참조로 들지 마라 — renderGridBlock 이 innerHTML 을 통째로 갈아끼워 매 조작마다 죽는다.
 *   그래서 «주소»를 들고, 렌더 뒤에 _grdSyncLineMark 로 «다시» 붙인다. */
/* 알약 둥글기 슬라이더 끝 — 실측: 기본 body(22px) 알약 높이 44 → 반 22 를 넘으면 모양이 같다; h2(40px) 알약 80 → 반 40 까지 덮는다. 숫자칸은 GRID_BADGE_RADIUS 까지 받는다. */
const GRID_BADGE_SLIDER_MAX = 40;
const _grdActiveLine = new WeakMap();
export function grdSetActiveLine(block, addr) { _grdActiveLine.set(block, addr || null); }
export function grdGetActiveLine(block) { return _grdActiveLine.get(block) || null; }
/* ★0918 grid — «블럭 전체 선택»과 «줄 선택»을 가른다.
 *   이 WeakMap 을 null 로 되돌리는 곳이 없어서, 줄을 한 번 누른 블럭은 블럭을 떠났다 «블럭으로»
 *   다시 골라도(레이어 패널·테두리·Esc 후 재클릭) 옛 {r,c,li} 가 살아났다 → Backspace 가
 *   editor.js 줄 삭제 분기로 새서, 한 줄짜리 칸이면 토스트만 뜨고 블럭이 영영 안 지워졌다.
 *   원칙: 블럭을 «떠나면»(deselectAll) 줄 선택도 해제. WeakMap 은 순회가 안 되니 DOM 을 돈다. */
/* ══ 줄 «복수선택» — 그리드 티켓 ⑤ (2026-09-28) ═══════════════════════════
 * ★기존 _grdActiveLine 은 «그대로 둔다». 그건 「패널이 지금 보고 있는 줄」이고 이 파일·
 *   editor.js·block-drag.js 가 곳곳에서 읽는다. 복수선택을 그 자리에 욱여넣으면 그 전부를
 *   같이 고쳐야 하고, 한 군데만 빠지면 «없는 줄»을 가리킨다(이 레포의 고질).
 * ⇒ 집합은 «옆에» 둔다. _grdActiveLine = 앵커(마지막으로 누른 줄) · _grdLineSel = 선택 집합.
 *   집합이 비었거나 한 개면 지금까지와 완전히 같게 움직인다(기존 동작 불변).
 * ⛔주소는 «값»으로 비교한다 — 렌더러가 innerHTML 을 통째로 갈아끼우므로 노드 참조는 못 쓴다.
 */
const _grdLineSel = new WeakMap();
const _grdAddrKey = (a) => a ? `${a.r}/${a.c}/${a.li}${a.np ? '/' + a.np : ''}` : '';

export function grdGetLineSel(block) { return _grdLineSel.get(block) || []; }
export function grdSetLineSel(block, arr) { _grdLineSel.set(block, Array.isArray(arr) ? arr : []); }
export function grdClearLineSel(block) { _grdLineSel.delete(block); }

/** 클릭 한 번이 선택 집합을 어떻게 바꾸는가 — ⇧=범위 · ⌘/Ctrl=토글 · 그냥=하나만. */
export function grdApplyLineSelClick(block, addr, mods = {}) {
  if (!block) return [];
  if (!addr || addr.li === null || addr.li === undefined) { grdClearLineSel(block); return []; }
  const cur = grdGetLineSel(block);
  const key = _grdAddrKey(addr);
  if (mods.meta) {                                  // ⌘/Ctrl — 토글
    const i = cur.findIndex(a => _grdAddrKey(a) === key);
    const next = i >= 0 ? cur.filter((_, n) => n !== i) : cur.concat([addr]);
    grdSetLineSel(block, next);
    return next;
  }
  if (mods.shift) {                                 /* ⇧ — 앵커에서 여기까지.
       ⛔«같은 칸» 안에서만 범위를 만든다: 줄 번호(li)는 칸마다 새로 시작해서, 칸이 다르면
         「3번에서 1번까지」가 무슨 뜻인지 정해지지 않는다. 칸이 다르면 토글처럼 «더하기»만 한다. */
    const anchor = grdGetActiveLine(block);
    if (anchor && anchor.r === addr.r && anchor.c === addr.c && !anchor.np && !addr.np) {
      const lo = Math.min(anchor.li, addr.li), hi = Math.max(anchor.li, addr.li);
      const range = [];
      for (let i = lo; i <= hi; i++) range.push({ r: addr.r, c: addr.c, li: i });
      grdSetLineSel(block, range);
      return range;
    }
    const seen = new Set(cur.map(_grdAddrKey));
    const next = seen.has(key) ? cur : cur.concat([addr]);
    grdSetLineSel(block, next);
    return next;
  }
  grdSetLineSel(block, [addr]);                     // 평소 — 하나만
  return [addr];
}
if (typeof window !== 'undefined') {
  window.grdGetLineSel = grdGetLineSel;
  window.grdSetLineSel = grdSetLineSel;
  window.grdClearLineSel = grdClearLineSel;
  window.grdApplyLineSelClick = grdApplyLineSelClick;
}

export function grdClearAllActiveLines(root) {
  const scope = root || (typeof document !== 'undefined' ? document : null);
  if (!scope || !scope.querySelectorAll) return;
  /* ★복수선택 집합도 «같이» 푼다 — 활성 줄만 풀고 집합을 남기면 블럭을 떠났다 돌아왔을 때
     옛 하이라이트가 되살아난다(이 함수가 생긴 까닭과 같은 병).
     ⛔`typeof` 가드를 쓴다 — tests/unit/grid-active-line-reset.test.mjs 는 이 함수를 «소스에서
       떼어» eval 로 돌린다. 그 스코프엔 모듈의 다른 함수가 없어서 맨 호출은 ReferenceError 로
       죽는다(실측 2026-09-28). typeof 는 정의되지 않은 이름에도 던지지 않으므로 검사는 그대로
       지나가고, 앱에서는 정의돼 있으니 실제로 불린다. ★검사를 고쳐 맞추지 않았다. */
  scope.querySelectorAll('.grid-block').forEach(b => {
    grdSetActiveLine(b, null);
    if (typeof grdClearLineSel === 'function') grdClearLineSel(b);
  });
}

/* ★0918r2 T-058 — «이 그리드 하나만» 선택돼 있나(피그마식 드릴다운 + 줄 삭제 게이트의 단일 판정).
 *   조상(부모 프레임·섹션)의 .selected 는 뺀다 — _restoreParentFrameSelected 가 그 둘에도 selected 를
 *   붙이므로, 빼지 않으면 프레임 안 그리드는 «늘 이미 선택됨»으로 보여 첫 클릭이 다시 줄이 된다.
 *   자기 자손(.selected 가 붙은 내부 요소)도 뺀다. 그 밖에 하나라도 selected 면 다중선택 → false.
 *   ★쓰는 곳 두 군데 — block-drag 클릭(«이미 선택됐나») · editor.js deleteSelectedFromCanvas(줄 삭제는
 *     «단독 선택»일 때만: ⌘클릭 다중선택·붙여넣기 뒤 [원본+사본] 선택에서 ⌫/⌘X 가 원본의 줄 하나를
 *     조용히 지우던 누수). ⛔사본을 따로 두지 마라 — 두 판정이 갈리면 «보이는 선택»과 «지우는 것»이 갈린다. */
export function grdIsSoleSelected(block) {
  if (!block || !block.classList.contains('selected')) return false;
  const scope = document.getElementById('canvas') || document;
  for (const el of scope.querySelectorAll('.selected')) {
    if (el === block || el.contains(block) || block.contains(el)) continue;
    return false;
  }
  return true;
}
/* ★0922 T-058 — «드릴다운 걸쇠»: 이 블럭의 지금 선택을 «캔버스 클릭»이 세웠나.
 *   피그마식 드릴다운(첫 클릭=블럭·다음 클릭=줄)의 «첫 클릭»을 가리는 유일한 근거다.
 *   ⛔걸쇠를 block-drag.js 모듈 안에만 두면 «캔버스 클릭이 아닌» 선택 경로(Esc 로 상위 이동·
 *     레이어 패널·정본 패널표·MCP selectBlock)가 걸쇠를 풀 길이 없어, 그 뒤 «사용자에겐 첫»
 *     캔버스 클릭이 곧바로 줄로 내려갔다 → 블럭을 지우려는 ⌫ 가 «마지막 줄» 보호에 걸렸다.
 *     그래서 걸쇠도 줄 선택(_grdActiveLine)과 «같은 집»에 둔다 — 푸는 자리가 한 곳이 되게.
 *   ★푸는 자리 = showGridProperties(block, null) «명시적 null»(아래). 거는 자리 = 캔버스 클릭
 *     (block-drag.js) «showGridProperties 를 부른 뒤». 순서가 그래서 클릭 쪽은 안 깨진다. */
let _grdDrillLatch = null;
export function grdMarkCanvasDrill(block) { _grdDrillLatch = block || null; }
export function grdWasCanvasDrilled(block) { return !!block && _grdDrillLatch === block; }
export function grdResetCanvasDrill() { _grdDrillLatch = null; }

/* ★0918r2 T-058 — 줄 선택을 «통째로» 끝낸다(모델 + 화면 마커). 다중선택으로 넘어가는 순간(⌘클릭 토글)·
 *   붙여넣기 뒤처럼 «선택이 블럭 단위로 바뀌는데 deselectAll 을 안 지나는» 문에서 부른다. */
export function grdDropLineSelection(root) {
  const scope = root || (typeof document !== 'undefined' ? document : null);
  if (!scope || !scope.querySelectorAll) return;
  grdClearAllActiveLines(scope);
  scope.querySelectorAll('.grd-line-selected').forEach(el => el.classList.remove('grd-line-selected'));
  scope.querySelectorAll('.grd-cell-selected').forEach(el => el.classList.remove('grd-cell-selected'));
}

/* 캔버스 클릭 한 번이 «어느 줄 주소»를 뜻하는지 — 순수 판정(유닛 테스트 대상).
 *   at        : _gridAddrAt 결과(줄/빈 칸이면 주소, 아니면 undefined)
 *   prevAddr  : 클릭 «직전»(deselectAll 전) 그 블럭의 활성줄
 *   insideCell: 클릭 지점이 그 블럭의 .grd-cell 안인가
 *   wasSelected: 클릭 «직전»에 이 블럭 «하나만» 선택돼 있었나(0918r2 T-058, 피그마식 드릴다운).
 *               false → 무조건 null(첫 클릭 = 블럭 선택 — ⌫ 가 블럭을 지운다).
 *               undefined → true 로 본다(옛 호출부 하위호환).
 *   → (wasSelected 일 때) 줄/빈 칸을 눌렀으면 at. 줄 있는 칸의 여백이면 prevAddr(D5: 선택이 안 튄다).
 *     칸 밖(테두리·패딩·gap)이면 null = 블럭 전체 선택. ★undefined 는 절대 돌려주지 않는다
 *     (undefined 는 showGridProperties 에서 «기억하던 줄 되살리기»라 이 버그의 입구였다). */
export function grdResolveClickAddr({ at, prevAddr, insideCell, wasSelected } = {}) {
  if (wasSelected === false) return null;
  if (at !== undefined) return at;
  if (insideCell) return prevAddr || null;
  return null;
}
/* ★1109t1A1 — 중첩 안 줄에서 «품은 바깥 줄»로 한 단계 오른다(Esc·패널 단추·중첩 거터 클릭). 캔버스 클릭과 같은 순서로 부른다.
 *   addr 를 주면 그 바깥 줄을, 안 주면 지금 활성 줄(np 있을 때만)의 바깥 줄을 고른다. 한 일이 있으면 true. */
export function grdSelectOuterLine(block, addr) {
  const a = addr || (block && grdGetActiveLine(block));
  if (!block || !a || (!addr && !a.np)) return false;
  const outer = { r: a.r, c: a.c, li: a.li };
  grdApplyLineSelClick(block, outer, {});
  showGridProperties(block, outer);
  grdMarkCanvasDrill(block);
  return true;
}
if (typeof window !== 'undefined') {
  window.grdSelectOuterLine = grdSelectOuterLine;
  window.grdSetActiveLine = grdSetActiveLine;
  window.grdGetActiveLine = grdGetActiveLine;
  window.grdClearAllActiveLines = grdClearAllActiveLines;
  window.grdResolveClickAddr = grdResolveClickAddr;
  window.grdIsSoleSelected = grdIsSoleSelected;
  window.grdMarkCanvasDrill = grdMarkCanvasDrill;
  window.grdWasCanvasDrilled = grdWasCanvasDrilled;
  window.grdResetCanvasDrill = grdResetCanvasDrill;
  window.grdDropLineSelection = grdDropLineSelection;
}

/* 캔버스에서 선택된 줄에 마커. ⛔`.selected` 재활용 금지 — editor.js 의
   querySelectorAll('.selected') 범용 조회가 그걸 보고 ⌘M 섹션 합치기가 조용히 죽는다. */
function _grdSyncLineMark(block, addr) {
  document.querySelectorAll('.grd-line-selected').forEach(el => el.classList.remove('grd-line-selected'));
  document.querySelectorAll('.grd-cell-selected').forEach(el => el.classList.remove('grd-cell-selected'));
  if (!addr || !block) return;
  /* ★복수선택(티켓 ⑤) — 집합이 둘 이상이면 «전부» 칠한다. 앵커도 그 안에 있으므로 아래
     단일 경로는 그대로 두고 여기서 «더» 칠하기만 한다(기존 동작에 손대지 않는다).
     ⛔마커 클래스는 같은 것을 쓴다 — 사용자에게는 똑같이 「고른 줄」이다(이 함수 머리말 규약). */
  const _sel = grdGetLineSel(block);
  if (_sel.length > 1) {
    for (const a of _sel) {
      if (!a || a.li === null || a.li === undefined) continue;
      const el = a.np
        ? block.querySelector(`[data-r="${a.r}"][data-c="${a.c}"][data-nroot="${a.li}"][data-npath="${a.np}"]`)
        : block.querySelector(`[data-r="${a.r}"][data-c="${a.c}"][data-line="${a.li}"]`);
      el?.classList.add('grd-line-selected');
    }
  }
  // ★addr.li===null — 「빈 칸」 셀 모드(T-A). 줄이 아니라 «칸 자체」에 마커를 붙인다.
  if (addr.li === null) {
    block.querySelector(`.grd-cell[data-r="${addr.r}"][data-c="${addr.c}"]`)?.classList.add('grd-cell-selected');
    return;
  }
  /* ★중첩 안 줄 (T-200 커밋 ②) — 렌더러가 찍은 «다른 이름»으로 집는다.
     ⛔data-line 으로 못 집는다 — 중첩 안 줄은 그 이름을 일부러 안 쓴다(grid-block.js 머리말).
     ★마커 클래스는 «같은 것»을 쓴다: 사용자에게는 똑같이 「지금 고른 줄」이고,
       「못 고친다」는 말은 우측 패널이 한다(_grdNestHintHtml). 여기서 색을 달리하면
       CSS 한 벌이 더 생기고, 그 뜻을 아무도 안 적어 두게 된다. */
  if (addr.np) {
    block.querySelector(`[data-r="${addr.r}"][data-c="${addr.c}"][data-nroot="${addr.li}"][data-npath="${addr.np}"]`)
      ?.classList.add('grd-line-selected');
    return;
  }
  block.querySelector(`[data-r="${addr.r}"][data-c="${addr.c}"][data-line="${addr.li}"]`)
    ?.classList.add('grd-line-selected');
}
if (typeof window !== 'undefined') window._grdSyncLineMark = _grdSyncLineMark;

/** 주소가 «지금도 유효한 글자 줄»인지 확인해 {r,c,li,line} 으로 돌려준다. 아니면 null.
 *  ⛔DOM 순서 역산 금지 — data-r/data-c/data-line 이 정본이다(grid-block.js 의 addr 규약). */
function _grdResolveAddr(block, addr) {
  if (!addr || !block) return null;
  // ★addr.li===null 은 「빈 셀」(셀 모드, T-A) 표식이다 — Number(null)===0 이라 그냥 두면
  //   li:0 처럼 통과해 버릴 수 있다(그 사이 다른 경로가 그 칸에 줄을 채워 넣은 드문 동시성
  //   케이스). 글자 줄 전용 판정이니 셀 모드는 여기서 명시적으로 걸러낸다.
  if (addr.li === null) return null;
  /* ~~[폐기 · 2026-09-27 T-220] 「중첩 안 줄(np 있음)은 «여기서 끝낸다» — Typography/Fill 절을
       안 내놓는다 (T-200 커밋 ②). 쓰는 길 자체가 없다: patchCell 은 lineIndex 정수 하나뿐이라
       중첩으로 못 내려간다」~~
     ⇒ ★**쓰는 길이 났다**(patchCell{lineIndex, np} ＋ gridPreviewLine 6번째 인자).
       그래서 이 문을 «연다». 그때 막던 까닭(「손잡이는 움직이는데 화면은 그대로인 거짓 성공」)은
       ★길이 없어서였지 중첩이라서가 아니었다 — 까닭이 사라졌으므로 문도 사라진다.
     ⛔단 «주소를 실어서» 돌려줘야 한다 — li 는 «품은 중첩 줄»의 자리라, np 를 안 보는 자가
       그대로 쓰면 엉뚱한 줄을 고친다. 아래 `np` 를 같이 싣는 까닭이 그것이다. */
  const r = Number(addr.r), c = Number(addr.c), li = Number(addr.li);
  if (![r, c, li].every(Number.isInteger)) return null;
  if (addr.np) {
    const hit = _grdResolveNestAddr(block, addr);
    if (!hit) return null;
    /* ★글자 줄만 손잡이를 연다 — 바깥 줄과 «같은 잣대»(gridLineHasText)를 쓴다(두 벌 금지). */
    if (!gridLineHasText(hit.line)) return null;
    return { r, c, li, np: addr.np, line: hit.line };
  }
  let cells;
  try { cells = getGridModel(block).cells; } catch (_) { return null; }
  const line = cells?.[r]?.[c]?.lines?.[li];
  if (!line || typeof line !== 'object') return null;
  // ⛔「글자를 담는 줄인가」를 여기서 «다시 판정하지» 않는다 — grid-block.js 가 렌더러로 답한다.
  if (!gridLineHasText(line)) return null;
  return { r, c, li, line };
}

/** 지금 그 줄의 «살아 있는» 데이터(재렌더 뒤에도 최신). */
function _grdLine(block, addr) {
  const hit = _grdResolveAddr(block, addr);
  return hit ? hit.line : null;
}

/** «어떤 줄이든» 유효한 주소인지 확인한다 — 글자 줄만 인정하는 _grdResolveAddr 과 다르다.
 *  이미지/갭 줄도, 아직 줄이 하나도 없는 «빈 셀»(li:null, 셀 모드)도 여기서 받는다.
 *  ⛔_grdResolveAddr 은 «한 글자도 바꾸지 않는다» — Typography/Fill 절 전용 판정이고
 *    tests/dom/grid-typo.dom.spec.js D1-b 가 그 판정식을 직접 단언한다.
 *  addr.li === null → 셀 모드(빈 셀 클릭 포함). 정수 li → 그 줄이 실제로 있어야 한다. */
function _grdResolveAnyAddr(block, addr) {
  if (!addr || !block) return null;
  /* ★중첩 안 줄(np 있음)은 «여기서 끝낸다» (T-200 커밋 ②).
     ★이 한 줄이 패널 «전체»의 바일아웃이다 — 줄바·칸 꾸미기·이미지 절·줄 꾸미기의 html 과
       wire 여섯 자리가 전부 이 함수 하나로 주소를 푼다(_grdWireLineBar·_grdWireCellSection·
       _grdWireImageSection·_grdWireLineSection). T/G/K 단축키
       (grdAddLineToSelectedCell·grdAddIconToSelectedCell)도 같은 문으로 들어온다.
     ⇒ 전부 「선택 없음」과 같은 상태가 된다 = 고치는 손잡이가 «안 나온다».
     ★★⛔이 문은 «둘 중 하나»다 — showGridProperties 의 `_nestHit ? null : …` 가 «또 하나»다.
       한쪽만 떼도 «증상이 안 바뀐다»(실측: 패널 문만 떼면 이 문이 혼자 막는다 —
       tests/dom/grid-nested-line-select.dom.spec.js A3-양성2a·2b 가 그 둘을 갈라 잰다).
       ⇒ 다음 사람이 한쪽만 고쳐 보고 「안 듣는다」고 닫지 마라. ★둘 다 봐야 한다.
       ⛔이 레포는 «문이 둘인 것»이 버릇이다 — 쓰기 쪽(updateGridBlock 의 intake 두 자리)도
         같은 꼴이다. 한쪽만 재면 양성대조가 «초록인데 아무것도 안 재는» 자가 된다
         (그 일이 실제로 이 카드에서 한 번 났다).
     ⛔대신 «그 줄이 무엇인지»는 말해야 한다 — showGridProperties 가 _grdResolveNestAddr 로
       따로 풀어 안내 한 줄(_grdNestHintHtml)을 세운다. */
  if (addr.np) return null;
  const r = Number(addr.r), c = Number(addr.c);
  if (!Number.isInteger(r) || !Number.isInteger(c)) return null;
  let model;
  try { model = getGridModel(block); } catch (_) { return null; }
  if (r < 0 || r >= model.rows.length || c < 0 || c >= model.cols.length) return null;
  if (addr.li === null) return { r, c, li: null, line: null };
  const li = Number(addr.li);
  if (!Number.isInteger(li)) return null;
  const lines = model.cells?.[r]?.[c]?.lines;
  const line = Array.isArray(lines) ? lines[li] : undefined;
  if (!line || typeof line !== 'object') return null;
  return { r, c, li, line };
}

/** ★중첩 안 줄 «전용» 리졸버 (T-200 커밋 ②) — `np`(data-npath) 가 있는 주소만 받는다.
 *  `_grdResolveAnyAddr` 이 np 를 거절하므로, 「그 줄이 무엇인지」는 이 문으로만 알 수 있다.
 *  ~~⛔읽기 전용이다 — 돌려주는 line 은 «보여 주기» 위한 것이지 고치기 위한 것이 아니다.~~
 *  ~~(쓰는 길이 없다: patchCell{lineIndex} 는 cells[r][c].lines 로 가는 정수 하나뿐이다.)~~
 *  ⛔★★[정정 2026-09-27 · 작업목록매니저 지적] ★위 두 줄은 «T-200 때» 참이었고 **T-220 ①**
 *    (`52232747`)이 그 말을 거짓으로 만들었는데 여기가 안 고쳐졌다.
 *  ★참값 — **쓰는 길이 «있다»**: `patchCell{lineIndex, np}`. grid-block.js 의 거절 문구도 그 꼴을
 *    안내한다(`patchCell:{r,c,lineIndex:1,np:'0.0',fontSize:20}`). 그 길로 «고치는» 것이
 *    js/block-drag.js 의 중첩 인라인 편집(`f29d1a9c`)이고, 패널의 글자 꾸미기도 T-220 ② 가 열었다.
 *  ⚠️★이 낡은 한 줄이 값비쌌던 까닭 — 「쓰는 길이 없다」는 ★**다음 사람의 탐색을 멈추게 한다.**
 *    중첩 줄을 고치려던 사람이 이 줄을 먼저 읽으면 «없는 길»을 찾아 헤맨다.
 *  ⇒ ★그러니 이 리졸버는 여전히 «주소를 푸는» 문이고, 쓰기는 위 길로 «따로» 간다.
 *  ★길은 렌더러가 찍은 그 꼴을 그대로 되짚는다 — `"<열>.<줄>"` 을 `/` 로 이은 것
 *    (grid-block.js `_gridNestAddr`). 마디 수 상한을 여기서 따로 안 적는다 — 모델을 실제로
 *    걸어 내려가다 없으면 null 이 된다(렌더러의 깊이 가드와 «같은 답»에 닿는다). */
function _grdResolveNestAddr(block, addr) {
  if (!addr || !block || typeof addr.np !== 'string' || !addr.np) return null;
  const r = Number(addr.r), c = Number(addr.c), li = Number(addr.li);
  if (![r, c, li].every(Number.isInteger)) return null;
  let model;
  try { model = getGridModel(block); } catch (_) { return null; }
  let cur = model.cells?.[r]?.[c]?.lines?.[li];
  for (const seg of addr.np.split('/')) {
    const m = /^(\d+)\.(\d+)$/.exec(seg);
    if (!m || !cur || cur.type !== GRID_NESTED_LINE_TYPE) return null;
    cur = cur.cols?.[Number(m[1])]?.lines?.[Number(m[2])];
  }
  if (!cur || typeof cur !== 'object') return null;
  return { r, c, li, np: addr.np, line: cur };
}

const _grdRoleOf = (line) => GRID_ROLES[line && line.type] || GRID_ROLES.body;

/* ⚠️자간 «단위 불일치» — 역할값은 em 문자열('0.04em'), 패널의 ${p}-ls-number 는 px 숫자다.
   읽을 땐 px = em × size 로 환산(실측 대조: label 16 × 0.04 = 0.64px · h1 64 × −0.02 = −1.28px),
   쓸 땐 px 를 그대로 저장한다. ⇒ 안 건드린 줄은 계속 em 이라 크기를 바꾸면 자간이 따라오고,
   «직접 정한» 줄만 px 로 고정된다 — 의도된 비대칭(U1-b 가 못박는다). */
function _grdRoleLsPx(role, size) {
  const m = String(role.ls ?? '0').trim().match(/^(-?[\d.]+)em$/);
  if (m) return +(Number(m[1]) * size).toFixed(2);
  const n = Number(role.ls);
  return Number.isFinite(n) ? n : 0;
}

/* 이 줄이 «직접 지정»할 수 있는 타이포 필드 전부 — 요약 한 줄과 [↺ 기본값으로] 가 같은 목록을 쓴다. */
const _GRD_TYPO_FIELDS = ['fontSize', 'weight', 'color', 'lineHeight', 'letterSpacing', 'fontFamily', 'italic', 'strike'];
const _grdHas = (line, k) => line[k] !== undefined && line[k] !== null && line[k] !== '';

/* ══ 줄의 «주인»(host) — BT2 C2(2026-10-04) ═══════════════════════════════════════════
 * ★왜 — 줄바·줄 꾸미기·Typography 를 버블·챗이 «그대로» 쓴다(BT2 설계 D8: 복제 금지 — 두 벌이면 따로 늙는다).
 *   그 함수들이 «그리드 모델»을 직접 불렀던 자리(getGridModel·updateGridBlock·gridPreviewLine·showGridProperties·
 *   _grdSyncLineMark·_grdLine — 55줄)를 «주인» 하나로 모았다. 그리드는 아래 기본 주인을 쓴다 = 옛 호출 «그대로».
 * ⛔이 커밋은 그리드 동작을 한 바이트도 안 바꾼다 — tests/dom/bt2-safety.dom.spec.js T6(패널 HTML 바이트 스냅샷)이 증인.
 * ★주인이 갖출 것(버블·챗은 js/blocks/line-host.js 가 만든다):
 *   kinds · maxLines · limitLabel · noHitHint · head(r,c,li|null) ·
 *   getLines(r,c) · commitLines(r,c,lines,opts) · patchLine(r,c,li,fields) · previewLine(r,c,li,fields,np) ·
 *   show(addr) · mark(addr) · refreshSummary(addr) · line(addr) · resolveAny(addr)
 * ⛔이 파일은 새 모듈을 import 하지 않는다 — tests/unit/grid-line-add.test.mjs 가 이 파일을 «실물 import 그래프»로 싣는다(머리말 ⚠️). */
function _grdGridHost(block) {
  return {
    kind: 'grid',
    kinds: _GRD_KINDS,
    maxLines: MAX_CELL_LINES,
    limitLabel: '셀당',
    noHitHint: '',   // ★0.9.12 t2-05 — 그리드는 안내 없음(현빈). 빈 값이면 절 통째로 안 그린다
    head: (r, c, li) => (li === null ? `Row ${r + 1} · Column ${c + 1} · Empty cell` : `Row ${r + 1} · Column ${c + 1} · Line ${li + 1}`),
    getLines: (r, c) => { try { return getGridModel(block).cells?.[r]?.[c]?.lines || []; } catch (_) { return []; } },
    commitLines: (r, c, lines, opts) => window.updateGridBlock?.(block.id, { patchCell: { r, c, lines } }, opts),
    patchLine: (r, c, li, fields) => window.updateGridBlock?.(block.id, { patchCell: { r, c, lineIndex: li, ...fields } }),
    previewLine: (r, c, li, fields, np) => gridPreviewLine(block, r, c, li, fields, np),
    show: (addr) => showGridProperties(block, addr),
    mark: (addr) => _grdSyncLineMark(block, addr),
    refreshSummary: (addr) => _grdRefreshSummary(block, addr),
    line: (addr) => _grdLine(block, addr),
    resolveAny: (addr) => _grdResolveAnyAddr(block, addr),
    /* ══ ★줄 «옮기기» 네 칸 (BT3, 2026-10-06 ⑵-B · 현빈 「그리드블럭에 줄추가하는 것 처럼 핸들이 있어서
     *    드래그로 옮길 수도 있고 그런데 이게 똑같지 않니 구조가?」) ══════════════════════════════
     * ★왜 계약으로 올리나 — 끄는 손잡이(js/overlay-handles.js `.grd-line-grip`)가 그리드 주소
     *   `[data-r][data-c][data-line]` 로 «직접» 줄을 찾고, `.grd-cell` 로 칸을 찾고, grdMoveLine* 를 직접 불렀다.
     *   ⇒ 버블·챗 줄은 그 주소를 ★고의로 안 찍는다(line-host.js 머리말 · 시험 T7) ⇒ 손잡이가 못 섰다.
     *   ⛔`showGridLineGrip` 을 ★복사해 `showLineGrip` 을 새로 만들지 마라 — 그게 이 레포가 갈라진 까닭이다.
     *   ⇒ 손잡이는 ★이 네 칸으로만 묻는다. 그리드 구현은 ★옛 grip 내부 그대로다(산출·동작 불변).
     * ★`rowAt` 의 «행»이 블럭마다 다른 것 = 이 계약의 전부다: 그리드 = 칸{r,c} · 버블 = 하나{r:0} · 챗 = 메시지{r:idx}. */
    /** 그 주소의 «바깥 줄» DOM. ⛔중첩(np)은 null — data-line 을 안 쓰므로 li 로 조회하면 «품은 duo 줄»을 집는다. */
    rowEl: (addr) => {
      if (!addr || addr.li === null || addr.li === undefined || addr.np) return null;
      return block.querySelector(`[data-r="${addr.r}"][data-c="${addr.c}"][data-line="${addr.li}"]`);
    },
    /** 그 행의 «줄 그릇» DOM(드롭 자리를 세는 상자). 그리드는 칸이다. */
    linesBox: (r, c) => block.querySelector(`.grd-cell[data-r="${r}"][data-c="${c}"]`),
    /** 그 그릇의 «바깥 줄» DOM 들 — 직속 자식만. ★중첩 «안»의 줄은 `.grd-nested` 안이라 안 걸린다. */
    rowsIn: (boxEl) => [...boxEl.querySelectorAll(':scope > [data-line]')],
    /** 포인터 아래 «행» 주소 — 없으면 null. ⛔elementFromPoint 로 받은 요소에서 올라간다(호출부가 준다). */
    rowAt: (el) => {
      const cellEl = el && el.closest ? el.closest('.grd-cell[data-r][data-c]') : null;
      if (!cellEl || !block.contains(cellEl)) return null;
      const r = Number(cellEl.dataset.r), c = Number(cellEl.dataset.c);
      return (Number.isInteger(r) && Number.isInteger(c)) ? { r, c, box: cellEl } : null;
    },
    /** 옮기기 — 같은 행이면 한 문, 다른 행이면 두 문 ＋ 이력 한 칸. ★쓰는 길은 이 파일의 그 한 벌이다. */
    moveLine: (from, fromLi, to, toLi) => {
      const same = to.r === from.r && to.c === from.c;
      return same ? grdMoveLineWithin(block, { r: from.r, c: from.c }, fromLi, toLi)
                  : grdMoveLineToCell(block, { r: from.r, c: from.c }, fromLi, { r: to.r, c: to.c }, toLi);
    },
  };
}

/** ★1109t1A2 — «나란히 두 칸» 안 한 열(lines[li].cols[ci])을 줄의 주인으로 — 커밋은 바깥 칸 lines 통째 한 문(⌘Z 한 번). 깊이 1만. */
function _grdNestColHost(block, r, c, li, ci) {
  const G = _grdGridHost(block);
  return {
    ...G,
    getLines: () => G.getLines(r, c)?.[li]?.cols?.[ci]?.lines || [],
    commitLines: (r2, c2, inner, opts) => {
      const outer = JSON.parse(JSON.stringify(G.getLines(r, c)));
      if (!outer[li]?.cols?.[ci]) return { ok: false, code: 'INVALID' };
      outer[li].cols[ci].lines = inner;
      return G.commitLines(r, c, outer, opts);
    },
    addrOf: (r2, c2, i) => ({ r, c, li, np: `${ci}.${i}` }),
    /* ★TWOCELL-ROW-DELETE-AND-ALIGN(261110) — 줄바(줄 복사·삭제·종류 바꾸기)가 이 주인으로 «그대로» 돈다: 열 안 번호 ↔ 중첩 주소만 바꾼다. */
    resolveAny: (a) => {
      const L = G.getLines(r, c)?.[li]?.cols?.[ci]?.lines || [];
      const i = a && typeof a.np === 'string' ? Number(a.np.split('.')[1]) : Number(a?.li);
      return Number.isInteger(i) && i >= 0 && i < L.length ? { r, c, li: i, line: L[i] } : null;
    },
    show: (a) => G.show(a && !a.np && Number.isInteger(a.li) ? { r, c, li, np: `${ci}.${a.li}` } : a),
    patchLine: (r2, c2, i, fields) => window.updateGridBlock?.(block.id, { patchCell: { r, c, lineIndex: li, np: `${ci}.${i}`, ...fields } }),
    outerAddr: { r, c, li },   // 열이 비면 품은 duo 줄로(editor.js ⌫ 와 같은 자리)
  };
}
if (typeof window !== 'undefined') window.grdNestColHost = _grdNestColHost;

/* ══ 셀에 «줄 추가» — 공용 함수 ══════════════════════════════════════════════
 * ★T-A(빈 셀 선택+단축키)·T-B(이미지 새 줄) 둘 다 이 함수 하나로 모인다 — 우클릭 이미지
 *   추가(block-factory.js)·패널 [+ 줄 추가]·빈 셀 3버튼·T/G/K 단축키가 전부 이걸 부른다.
 *   ⛔각자 splice 로직을 복붙하지 않는다(우클릭 이미지 추가 vs 패널 [+ 줄 추가]가 그렇게
 *   두 벌이었다 — 2026-09-16 통합).
 * @param {HTMLElement} block
 * @param {{r:number,c:number}} pos
 * @param {number|null} afterLi  null → 셀 끝에 append(빈 셀 채우기 포함) · 정수 → 그 줄 다음에 삽입
 * @param {object} lineSpec      새로 넣을 줄 데이터(예: {type:'body',text:''})
 * @returns {{ok:true, li:number}|{ok:false, code:'LIMIT'}} */
export function grdAddLine(block, pos, afterLi, lineSpec = { type: 'body', text: '' }, opts = {}, host = null) {
  const { r, c } = pos;
  const H = host || _grdGridHost(block);   // ★BT2 C2 — 줄의 «주인». 안 주면 그리드(옛 동작 그대로)
  let curLines;
  try { curLines = H.getLines(r, c) || []; } catch (_) { curLines = []; }
  // ★상한을 먼저 확인한다 — 실패가 확실한 호출 앞에서 grdSetActiveLine 을 먼저 부르면
  //   존재하지 않는 li 를 가리키게 된다(prop-grid.js 옛 주석의 순서 규약, 그대로 계승).
  if (curLines.length >= H.maxLines) {
    window.showToast?.(`⚠️ 줄 추가 실패: ${H.limitLabel} 최대 ${H.maxLines}줄`);
    return { ok: false, code: 'LIMIT' };
  }
  const insertAt = (afterLi === null || afterLi === undefined) ? curLines.length : afterLi + 1;
  const newLines = curLines.slice();
  newLines.splice(insertAt, 0, lineSpec);
  /* ★위의 「순서 규약」이 상한 «한 종류»만 지키고 있었다 — updateGridBlock 은 TOO_LARGE·
   *   INVALID 로도 거절한다. 그때 활성줄만 앞으로 가 «없는 li»를 가리켰다(2026-09-20 실측).
   *   ⇒ 되돌릴 수 있게 직전 값을 들고 간다. */
  const prevActive = grdGetActiveLine(block);
  grdSetActiveLine(block, H.addrOf ? H.addrOf(r, c, insertAt) : { r, c, li: insertAt });   // ★1109t1A2 중첩 열 주인은 np 주소
  // updateGridBlock 이 pushHistory + 재렌더 + 패널 재표시를 스스로 한다(줄 삭제·비율 입력과 같은 원칙).
  const res = H.commitLines(r, c, newLines, opts);
  /* ★반환을 «받는다». 예전엔 안 받고 무조건 {ok:true} 를 돌려줬다 — 호출부(우클릭 이미지 추가 등)는
   *   실패를 알 길이 없어 토스트도 못 띄웠다. 현빈이 본 「그리드 우클릭 이미지 삽입이 안 된다」가
   *   바로 이 거짓 성공이다(2026-09-20, 0920b-grid-image). */
  if (res && res.ok === false) {
    grdSetActiveLine(block, prevActive);
    return { ok: false, code: res.code, message: res.message };
  }
  return { ok: true, li: insertAt };
}

/* ══ 줄 «클립보드» — ⌘C/⌘V (그리드 티켓 ⑤ 2단계 · 2026-09-28) ═══════════════
 * ★왜 전용 클립보드인가 — 블록 클립보드(editor.js `clipboard`)는 «블록 HTML»을 담는다.
 *   줄은 블록이 아니라 칸 안의 데이터라 그 통에 넣으면 붙여넣을 자리가 없다.
 * ⛔가로채는 조건을 «좁게» 잡는다: 그리드 블럭 «하나만» 선택됐고 그 안에 «줄 선택»이 있을 때만.
 *   넓히면 블록 복사(copySelected)를 조용히 먹어 기존 ⌘C 가 죽는다 — 이 레포에서 가장 비싼
 *   종류의 회귀다(「눌리는데 아무 일도 안 난다」).
 * ★돌려주는 값이 «가로챘나»다. false 면 호출부가 원래 하던 일을 그대로 한다. */
let _grdLineClip = null;

export function grdCopySelectedLines() {
  const block = document.querySelector('.grid-block.selected');
  if (!block || !grdIsSoleSelected(block)) return false;
  const sel = grdGetLineSel(block).filter(a => a && !a.np && Number.isInteger(a.li));
  if (!sel.length) return false;
  /* ⛔여러 «칸»에 걸친 선택은 받지 않는다 — 줄 번호는 칸마다 새로 시작해서 붙일 자리가
     정해지지 않는다. 지금 모델은 ⇧범위를 같은 칸으로 제한하지만, ⌘토글로는 섞일 수 있다. */
  const { r, c } = sel[0];
  if (!sel.every(a => a.r === r && a.c === c)) return false;
  let lines;
  try { lines = getGridModel(block).cells?.[r]?.[c]?.lines; } catch (_) { return false; }
  if (!Array.isArray(lines)) return false;
  const picks = [...new Set(sel.map(a => a.li))].filter(i => i >= 0 && i < lines.length).sort((a, b) => a - b);
  if (!picks.length) return false;
  try { _grdLineClip = picks.map(i => JSON.parse(JSON.stringify(lines[i]))); } catch (_) { return false; }
  /* ★G10 — 내 복사가 «최신»이라고 OS 클립보드에도 알린다(editor.js claimInternalClipboard). 안 하면 바깥에서 복사해 둔
     이미지가 OS 에 남아 ⌘V 한 번에 줄과 스크래치 이미지가 «동시에» 붙는다. */
  try {
    const txt = picks.map(i => String(lines[i]?.text ?? '')).filter(Boolean).join('\n');
    window.claimInternalClipboard?.(txt || `고디터 그리드 줄 ${picks.length}개`);
  } catch (_) {}
  window.showToast?.(`줄 ${picks.length}개 복사됨 — 붙일 줄을 고르고 ⌘V`);
  return true;
}

export function grdPasteLines() {
  if (!Array.isArray(_grdLineClip) || !_grdLineClip.length) return false;
  const block = document.querySelector('.grid-block.selected');
  if (!block || !grdIsSoleSelected(block)) return false;
  const addr = grdGetActiveLine(block);
  if (!addr || addr.np) return false;
  const { r, c } = addr;
  let lines;
  try { lines = getGridModel(block).cells?.[r]?.[c]?.lines; } catch (_) { return false; }
  if (!Array.isArray(lines)) return false;
  /* ★여기서부터는 «가로챘다»(true)를 돌려준다 — 상한에 걸려 못 넣어도 마찬가지다.
     false 로 돌려주면 블록 붙여넣기가 이어서 돌아 «엉뚱한 블록»이 캔버스에 떨어진다. */
  if (lines.length + _grdLineClip.length > MAX_CELL_LINES) {
    window.showToast?.(`⚠️ 붙여넣기 실패: 셀당 최대 ${MAX_CELL_LINES}줄`);
    return true;
  }
  const at = Number.isInteger(addr.li) ? addr.li + 1 : lines.length;   // 고른 줄 «다음»에
  let copies;
  try { copies = _grdLineClip.map(l => JSON.parse(JSON.stringify(l))); } catch (_) { return true; }
  const newLines = [...lines.slice(0, at), ...copies, ...lines.slice(at)];
  const prevActive = grdGetActiveLine(block);
  grdSetActiveLine(block, { r, c, li: at });
  const res = window.updateGridBlock?.(block.id, { patchCell: { r, c, lines: newLines } });
  if (res && res.ok === false) { grdSetActiveLine(block, prevActive); _grdToastCellFail(res); return true; }
  grdSetLineSel(block, copies.map((_, n) => ({ r, c, li: at + n })));
  showGridProperties(block, { r, c, li: at });
  return true;
}
if (typeof window !== 'undefined') {
  window.grdCopySelectedLines = grdCopySelectedLines;
  window.grdPasteLines = grdPasteLines;
}

/* ══ ★t3-04 U2b 칸 «범위» 클립보드 — ⌘C/⌘V (S6 · 2026-10-23 · 현빈 GO msg5376 · 설계 reports/S6-GRID/plan-u2b.md §4) ══
 * ★위 줄 클립보드와 같은 «거짓 반환 계약»: false = 손 0(호출부 editor.js 가 원래 길 — 줄 복사·블럭 복사 — 를 그대로 간다).
 *   ⛔가로채는 조건을 넓히지 마라(음성대조②): ⌘C 는 «살아 있는 범위»가 있을 때만(overlay-handles.js grdGetRange) ·
 *     ⌘V 는 «범위 클립이 고디터 안 최신 복사»일 때만. 범위가 없으면 둘 다 첫 줄에서 false.
 * ★«최신» 판정의 자 = 하나 — window._internalClipboardTime(블럭 copySelected · 줄/범위 claimInternalClipboard 가 덮는다).
 *   범위 ⌘C 순간의 값을 _grdRangeClipAt 에 적어 두고, ⌘V 때 같을 때만 범위가 붙는다 ⇒ 뒤에 줄·블럭을 복사했으면 그쪽이 이긴다.
 *   ⛔서로의 클립을 null 로 지우는 둘째 장치를 만들지 마라(두 자가 갈리면 «무엇이 붙나»가 두 벌이 된다).
 * ★쓰기 = U1 pasteGridRange(window 다리 · U1 주석 관례) 하나 — 칸 통째 깊은 사본 · 변경 «전» 이력 1회 · dataset 직접(이미지 20만 자 입구 거절 없음).
 * ★확정② «모자라면 들어가는 만큼만 · 나머지 버림 · 버린 수 보고» — 해-23(S6): 붙일 자리에 1×1 넘는 범위가 골라져 있으면
 *   클립을 «그 범위 크기로» 잘라 넘기고(잘린 칸도 dropped), 아니면(1×1 · 활성 줄) 앵커에서 그리드 가장자리까지.
 *   ★자르기는 «여기서» 한다 — U1 pasteGridRange 는 «그리드 가장자리»만 알고 «대상 범위»를 모른다. grid-block.js 를 넓히면
 *     U1 단위시험·쓰기 문이 같이 흔들리므로(수정 최소) 순수 slice 로 클립만 줄여 넘긴다. dropped = 클립 칸 수 − 쓴 칸 수.
 * ★보고 = showToast 하나(해-26 · 새 힌트/title DOM 0). 칸 이름 = U1 gridColLabel + gridRowLabel(A1 · 확정 ⑤). */
/* ★범위 상태는 overlay-handles.js 의 것 — ⛔import 로 안 받는다(window 다리). tests/unit 여럿(grid-line-add 등)이 overlay-handles.js 를
 *   «showGridGutters·hideGridGutters 두 개만 내보내는 가짜»로 갈아 끼워 prop-grid.js 를 싣는다 ⇒ import 를 넓히면 그 단위시험이 통째로
 *   «export 없음»으로 죽는다(실측 u2b-unit-1: 30 실패). 설계 §1 의 «기존 import 간선에 추가»를 window 다리로 바꾼 «해석». */
const grdGetRange = (block) => window.grdGetRange?.(block) ?? null;
const grdSetRange = (block, rng) => window.grdSetRange?.(block, rng) ?? false;
let _grdRangeClip = null;   // gridCopyRange 결과 {h, w, cells}(깊은 사본 — 여러 번 붙여도 별칭 0)
let _grdRangeClipAt = 0;    // 복사 순간의 window._internalClipboardTime — «최신» 판정의 유일한 자

const _grdA1 = (r, c) => `${window.gridColLabel?.(c) ?? ''}${window.gridRowLabel?.(r) ?? ''}`;
/** OS 글자 = TSV(칸 안 글 줄을 공백으로 잇고 · 그림·빈칸 = 빈 글) — 모두 비면 이름표(해-27). */
function _grdRangeClipText(clip) {
  const cellText = (cell) => (Array.isArray(cell?.lines) ? cell.lines : [])
    .map(l => (l && typeof l.text === 'string' ? l.text : '')).filter(Boolean).join(' ').replace(/[\t\r\n]+/g, ' ');
  const tsv = clip.cells.map(row => row.map(cellText).join('\t')).join('\n');
  return tsv.replace(/[\t\n]/g, '') ? tsv : `고디터 그리드 칸 ${clip.w}×${clip.h}`;
}

export function grdCopyRange() {
  const block = document.querySelector('.grid-block.selected');
  if (!block || !grdIsSoleSelected(block)) return false;
  const rng = grdGetRange(block);
  if (!rng) return false;                       // ★범위 없으면 손 0(음성대조②)
  let clip;
  try { clip = window.gridCopyRange?.({ ...getGridModel(block), merges: window.gridMerges?.(block) || [] }, rng.r0, rng.c0, rng.r1, rng.c1); } catch (_) { return false; }
  if (!clip) return false;
  _grdRangeClip = clip;
  /* ★G10 — «내 복사가 최신»을 OS 에도 알린다(안 하면 바깥에서 복사해 둔 이미지가 ⌘V 에 같이 붙는다 · 줄 클립과 같은 까닭). */
  try { window.claimInternalClipboard?.(_grdRangeClipText(clip)); } catch (_) {}
  _grdRangeClipAt = window._internalClipboardTime || 0;
  const n0 = _grdA1(rng.r0, rng.c0), n1 = _grdA1(rng.r1, rng.c1);
  window.showToast?.(`칸 ${n0 === n1 ? n0 : `${n0}:${n1}`} (${clip.w}×${clip.h}) 복사됨 — 붙일 칸을 고르고 ⌘V`);
  return true;
}

/* ★U2b-fix D2(GRID-CLIP-OS-NEWER-01) — «OS 가 더 새로우면 물러난다». keydown 은 OS 클립보드 «내용»을 못 본다
 *   (렌더러 동기 읽기 다리 없음 — preload 는 clipboardWriteText/WriteImage 뿐 · navigator.clipboard 는 main.js 가 거절).
 *   ⇒ keydown(grdPasteRange)은 «범위 클립이 고디터 안 최신»일 때 true 로 가로채 무장만 하고, 실제 쓰기는 «뒤따르는 paste 이벤트»
 *     (_grdOnRangePaste) 에서 clipboardPrefersInternal(e) 이 참일 때만 한다 — scratch-pad 의 이미지 paste 와 «같은 자·같은 이벤트»로
 *     가르므로 둘이 동시에 붙을 수 없다(거짓 = 손 0 → 이미지면 스크래치가 받고 · 글자면 아무것도 안 붙는다).
 *   ⛔타이머 0 — paste 이벤트가 안 오면 쓰지 않는다(늦게 오는 paste 와 경주하는 «다음 틱 쓰기»를 두지 않는다 · 해석).
 *   ⛔keydown 에서 false 로 떨어지지 않는다 — 떨어지면 editor.js 의 setTimeout→pasteClipboard 가 «더 오래된» 블럭 클립을 붙인다(D1).
 * ★U2b 재평가 결함1 — 무장은 «이번 키 누름 한 번»에만 산다. 옛 판은 paste 가 올 때까지 남아, 나중의 keydown 없는 paste(메뉴
 *   «붙여넣기»)나 선택을 바꾼 뒤의 paste 에 범위가 붙었다(eval2 P1·P2·P8). 맞는 동작 = keydown 을 안 거친 paste 는 범위 손 0
 *   (블럭·줄 클립과 같다 — 둘 다 keydown 길에서만 붙는다).
 *   ⇒ 풂 = document capture keydown·mousedown(_grdDisarmRangePaste) — 다음 키·다음 누르기가 오면 무장이 죽는다. 이번 ⌘V keydown 은
 *     건너뛴다(무장을 건 그 이벤트 객체 _grdRangeArmEvt 와 같으면 · 리스너 등록 순서에 안 기댄다). ⛔타이머로 풀지 않는다(경주).
 *   ⇒ stamp 반쪽 = paste 때 «_grdRangeClipAt === 지금의 _internalClipboardTime» 재확인(_grdOnRangePaste). 무장 순간엔 둘이 같았으므로
 *     (grdPasteRange 둘째 줄) 이것이 곧 «무장 때 적은 stamp 와 같을 때만»이다 — 둘째 변수를 두지 않는다(두 자가 갈리면 두 벌).
 *     키 누름 «안»에서 고디터 복사가 끼면(다른 keydown 처리기·자동화가 copySelected) 여기서 막힌다(시험 G-F①).
 *   ⇒ 대상 블럭은 따로 안 적는다 — 사람이 선택을 바꾸는 길(누르기·키)은 위 풂이 먼저 막고, 쓰기 자리는 paste 순간의 선택을 본다.
 *   ⇒ 맥 Control+v = 무장 0 · 그래도 true(가로챔). 맥에선 Control+v 가 paste 를 안 낳는다(실측 eval2 P2: paste 0) ⇒ 무장하면
 *     «살아 남는 무장»이 다시 생긴다. false 로 떨어뜨리면 옛 블럭 클립이 붙는다(D1 최신 규칙 위반) ⇒ 삼키고 아무것도 안 붙인다. */
let _grdRangePasteArmed = false;
let _grdRangeArmEvt = null;   // 무장을 건 그 keydown — 풂 리스너가 «이번 누름»은 건너뛴다
const _grdIsMac = () => {   // settings-store.js _isMac 과 같은 자(그쪽은 밖으로 안 낸다 · 모르면 맥)
  try {
    const p = navigator.userAgentData && navigator.userAgentData.platform;
    return p ? /mac/i.test(p) : /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  } catch (_) { return true; }
};

export function grdPasteRange(e) {
  if (!_grdRangeClip) return false;
  if (_grdRangeClipAt !== (window._internalClipboardTime || 0)) return false;   // 뒤에 다른 고디터 복사(줄·블럭)가 이긴다
  if (e && e.ctrlKey && !e.metaKey && _grdIsMac()) return true;   // ★결함1 — 맥 Control+v: paste 가 안 온다 ⇒ 무장 0(위 주석)
  _grdRangePasteArmed = true;   // ★여기부터 «가로챘다» — 쓰기·보고는 paste 이벤트에서(D2)
  _grdRangeArmEvt = e || null;
  return true;
}

/** ★결함1 — 다음 keydown·mousedown(capture)이 오면 무장을 푼다. 무장을 건 그 keydown 은 제외. 막는 것 0(preventDefault·stop 0). */
function _grdDisarmRangePaste(ev) {
  if (!_grdRangePasteArmed || ev === _grdRangeArmEvt) return;
  _grdRangePasteArmed = false;
  _grdRangeArmEvt = null;
}

function _grdOnRangePaste(e) {
  if (!_grdRangePasteArmed) return;
  _grdRangePasteArmed = false;
  _grdRangeArmEvt = null;
  const act = document.activeElement;
  if (act && (act.isContentEditable || act.tagName === 'INPUT' || act.tagName === 'TEXTAREA')) return;   // 글 칸에 붙이는 paste = 손 0(G-F②)
  if (!_grdRangeClip || _grdRangeClipAt !== (window._internalClipboardTime || 0)) return;   // stamp 반쪽 — 키 누름 안에서 낀 고디터 복사가 이긴다(G-F①)
  const prefersInternal = window.clipboardPrefersInternal
    ? window.clipboardPrefersInternal(e)
    : (window._internalClipboardTime || 0) > (window._scratchClipboardTime || 0);   // scratch-pad 와 같은 폴백
  if (!prefersInternal) return;   // ★OS 가 더 새롭다 — 물러난다(이미지 = 스크래치 · 글자 = 손 0)
  _grdPasteRangeWrite();
}

function _grdPasteRangeWrite() {
  const block = document.querySelector('.grid-block.selected');
  /* ★D1 — 범위 클립이 최신인데 붙일 그리드가 없으면 «알리고 끝»(옛 블럭 클립이 떨어지면 안 된다). */
  if (!block || !grdIsSoleSelected(block)) { window.showToast?.('붙일 칸을 먼저 고르세요'); return; }
  const rng = grdGetRange(block), a = grdGetActiveLine(block);
  const anchor = rng ? { r: rng.r0, c: rng.c0 } : (a ? { r: Number(a.r), c: Number(a.c) } : null);   // 중첩 줄이면 바깥 칸 통째(해-24)
  if (!anchor || !Number.isInteger(anchor.r) || !Number.isInteger(anchor.c)) { window.showToast?.('붙일 칸을 먼저 고르세요'); return; }
  const full = _grdRangeClip;
  let clip = full;
  if (rng && (rng.r1 > rng.r0 || rng.c1 > rng.c0)) {   // ★해-23 — 1×1 넘는 대상 범위 = 그 크기로 자른다
    const h = Math.min(full.h, rng.r1 - rng.r0 + 1), w = Math.min(full.w, rng.c1 - rng.c0 + 1);
    if (h < full.h || w < full.w) clip = { h, w, cells: full.cells.slice(0, h).map(row => row.slice(0, w)) };   // 실제로 잘릴 때만(안 잘리면 병합 모양째 · ⑥)
  }
  const res = window.pasteGridRange?.(block, clip, anchor) || { written: 0, dropped: 0 };
  if (res.refused === 'merge') { window.showToast?.('⚠️ 병합된 칸의 일부에는 붙일 수 없어요 — 병합을 풀거나 병합 전체를 고르세요'); return; }   // 엑셀 「We can't do that to a merged cell」
  if (!res.written) { window.showToast?.('⚠️ 붙일 칸이 그리드 밖이에요'); return; }
  const dropped = full.h * full.w - res.written;
  const { rows, cols } = getGridModel(block);
  const hIn = Math.min(clip.h, rows.length - anchor.r), wIn = Math.min(clip.w, cols.length - anchor.c);
  grdSetActiveLine(block, null);
  grdClearLineSel(block);
  showGridProperties(block, null);
  grdSetRange(block, { r0: anchor.r, c0: anchor.c, r1: anchor.r + hIn - 1, c1: anchor.c + wIn - 1 });   // ★해-25 — 들어간 영역
  const at = _grdA1(anchor.r, anchor.c);
  window.showToast?.(dropped ? `⚠️ ${at} 에 칸 ${res.written}개 붙임 · ${dropped}개는 들어갈 자리가 없어 버림` : `${at} 에 칸 ${res.written}개 붙임`);
  window.pushHistory?.('칸 범위 붙여넣기');   // ★끝 표본 — 마지막 문장(PA-1 · 시작 표본은 pasteGridRange 가 «변경 전»에 찍었다)
}

/* ★U2b-fix D4(GRID-RANGE-DELETE-CUT-NOT-IMPL-01) — 범위 지우기·잘라내기는 아직 없다. 범위가 «살아 있는» 동안 ⌫/Delete/⌘X 가
 *   옛 길(활성 줄 지우기 · 블럭 복사+삭제)로 새지 않게 삼키고 알린다. 범위 없으면 첫 줄에서 false(손 0 · 음성대조).
 *   호출부 = editor.js 그 키 자리(가드 뒤) 한 줄씩. */
export function grdRangeBlocksKey(e) {
  if (!e) return false;
  const isDel = e.key === 'Backspace' || e.key === 'Delete';
  const isCut = (e.metaKey || e.ctrlKey) && !e.shiftKey && (e.key === 'x' || e.key === 'X');
  if (!isDel && !isCut) return false;
  const block = document.querySelector('.grid-block.selected');
  const rng = block && grdIsSoleSelected(block) ? grdGetRange(block) : null;
  if (!rng) return false;
  e.preventDefault();
  /* ★GRID-RIGHTCLICK-DELETE-ROW-COL-01 ⓑ — 머리띠로 고른 행/열(axis)이면 Delete·Backspace = 그 행/열 지우기.
       확인창 없음 · ⌘Z 한 번(removeGrid* 가 변경 전 1회) · 마지막 하나는 막고 말한다. ⌘X 는 종전대로 막는다. */
  if (isDel && rng.axis) {
    const row = rng.axis === 'row';
    grdDeleteBand(block, rng.axis, row ? rng.r0 : rng.c0);
    return true;
  }
  window.showToast?.('칸 범위 지우기·잘라내기는 아직 안 돼요');
  return true;
}

/** 행/열 하나 지우기 — 머리띠 Delete(ⓑ)와 우클릭 메뉴(ⓐ)가 «같은 문» 하나를 쓴다. 지웠으면 true. */
export function grdDeleteBand(block, axis, i) {
  const row = axis === 'row';
  const m = getGridModel(block);
  const n = row ? m.rows.length : m.cols.length;
  if (n <= (row ? MIN_ROWS : MIN_COLS)) { window.showToast?.(row ? '마지막 행은 지울 수 없어요' : '마지막 열은 지울 수 없어요'); return false; }
  const ok = row ? window.removeGridRow?.(block, i) : window.removeGridCol?.(block, i);
  if (!ok) return false;
  window.grdClearRange?.();
  window.grdSetActiveLine?.(block, null);   // 옛 주소 비우기(머리띠 옮기기와 같은 까닭)
  window.grdClearLineSel?.(block);
  window._grdAfterResize?.(block);
  window.pushHistory?.();                   // 끝 표본 — 머리띠 옮기기와 같은 규약(다음 동작이 push-after 여도 ⌘Z 한 번 = 이 지우기)
  return true;
}
/** ★t2-04 셀 병합 — 지금 «할 수 있는 것»: 'merge'(범위 2칸+ · 그 범위가 이미 한 병합 그대로가 아님) | 'unmerge'(가리킨 칸이 합친 칸) | null.
 *  가리킨 칸 = at(우클릭한 칸) → 없으면 범위의 왼쪽 위 → 없으면 활성 줄의 칸. 메뉴와 ⌘M 이 «같은 판정»을 쓴다. */
export function grdMergeAction(block, at) {
  if (!block || !block.classList?.contains('grid-block')) return null;
  const rng0 = window.grdGetRange?.(block);
  /* 머리띠(행/열 통째) 범위는 grdGetRange 가 안 넓힌다 — 판정은 «넓힌» 범위로 한다(병합 문 gridMergeRange 와 같은 셈) */
  const rng = rng0 && window.gridExpandRange ? { ...window.gridExpandRange(window.gridMerges?.(block) || [], rng0.r0, rng0.c0, rng0.r1, rng0.c1), axis: rng0.axis } : rng0;
  const multi = rng && (rng.r1 > rng.r0 || rng.c1 > rng.c0);
  const one = multi ? window.gridMergeAt?.(block, rng.r0, rng.c0) : null;
  const isExact = one && one.r === rng.r0 && one.c === rng.c0 && one.r + one.rs - 1 === rng.r1 && one.c + one.cs - 1 === rng.c1;
  /* ⛔머리띠가 합친 칸을 «걸쳐» 넓어졌으면 병합하지 않는다 — 보이는 상자(그 행/열) 밖 칸까지 비우게 된다. 칸을 끌어 고르면 된다. */
  const widened = rng0 && rng0.axis && (rng.r0 !== rng0.r0 || rng.c0 !== rng0.c0 || rng.r1 !== rng0.r1 || rng.c1 !== rng0.c1);
  if (multi && !isExact && widened) {
    if (at && Number.isInteger(at.r) && Number.isInteger(at.c) && window.gridMergeAt?.(block, at.r, at.c)) return { kind: 'unmerge', r: at.r, c: at.c };   // 우클릭한 칸이 합친 칸이면 해제는 된다
    return { kind: 'blocked' };
  }
  if (multi && !isExact) return { kind: 'merge', rng };
  const p = at || (rng ? { r: rng.r0, c: rng.c0 } : grdGetActiveLine(block));
  if (p && Number.isInteger(p.r) && Number.isInteger(p.c) && window.gridMergeAt?.(block, p.r, p.c)) return { kind: 'unmerge', r: p.r, c: p.c };
  return null;
}
/** 병합/해제를 한다(메뉴·⌘M 공용 문). 했으면 true. ⌘Z 한 번 = 이 한 수. */
export function grdMergeToggle(block, at, decided) {
  const act = decided || grdMergeAction(block, at);   // decided = 우클릭 때 판정한 것(메뉴 — 그 사이 범위가 풀려도 같은 일을 한다)
  if (!act) return false;
  if (act.kind === 'blocked') { window.showToast?.('합친 칸에 걸쳐 있어 행/열째로는 병합할 수 없어요 — 칸을 끌어 골라 주세요'); return false; }
  let m = null;
  if (act.kind === 'merge') { m = window.gridMergeRange?.(block, act.rng.r0, act.rng.c0, act.rng.r1, act.rng.c1); if (!m) return false; }
  else if (!window.gridUnmergeAt?.(block, act.r, act.c)) return false;
  /* 옛 줄 주소가 가려진 칸을 가리킬 수 있다 — 비운다(행/열 지우기와 같은 까닭) */
  const al = grdGetActiveLine(block);
  if (al && m && !(al.r === m.r && al.c === m.c)) window.grdSetActiveLine?.(block, null);
  window.grdClearLineSel?.(block);
  window._grdAfterResize?.(block);   // ⚠️거터를 다시 세우며 범위를 푼다 — 범위는 이 «뒤»에 세운다
  if (m) window.grdSetRange?.(block, { r0: m.r, c0: m.c, r1: m.r + m.rs - 1, c1: m.c + m.cs - 1 });   // 합친 칸을 그대로 골라 둔다(⌘M 다시 = 해제)
  window.pushHistory?.();   // 끝 표본 — grdDeleteBand 와 같은 규약
  return true;
}
if (typeof window !== 'undefined') {
  window.grdMergeAction = grdMergeAction;
  window.grdMergeToggle = grdMergeToggle;
  window.grdCopyRange = grdCopyRange;
  window.grdPasteRange = grdPasteRange;
  window.grdRangeBlocksKey = grdRangeBlocksKey;
  window.grdDeleteBand = grdDeleteBand;
  if (typeof document !== 'undefined') {
    document.addEventListener?.('paste', _grdOnRangePaste, true);   // ★D2 — 무장된 ⌘V 의 쓰기 자리(capture · 한 번 듣고 무장 해제)
    document.addEventListener?.('keydown', _grdDisarmRangePaste, true);     // ★결함1 — 무장 = 이번 키 누름 한 번
    document.addEventListener?.('mousedown', _grdDisarmRangePaste, true);
  }
}

/* ══ 줄 «복사» — 공용 함수 (그리드 티켓 ④ · 2026-09-28) ════════════════════
 * ★넣는 길을 새로 파지 않는다 — grdAddLine 에 «그 줄의 사본»을 넘긴다. 상한(MAX_CELL_LINES)
 *   확인·활성줄 이동·거절 시 원복이 전부 거기 한 벌로 있고, 복사도 «줄이 하나 느는» 일이라
 *   같은 규약을 그대로 받아야 한다(grdAddLine 머리말의 복붙 금지 규약).
 * ⛔사본은 «깊게» 뜬다 — 얕게 넘기면 원본과 같은 객체를 둘이 가리켜, 한쪽 글자를 고치면
 *   다른 쪽까지 같이 바뀐다(이미지 줄의 crop·layers 처럼 중첩된 값이 특히 그렇다).
 * @returns {{ok:true, li:number}|{ok:false, code:'INVALID'|'LIMIT'|string}} */
export function grdDuplicateLine(block, pos, li, host = null) {
  const { r, c } = pos || {};
  const H = host || _grdGridHost(block);
  let curLines;
  try { curLines = H.getLines(r, c); } catch (_) { curLines = null; }
  /* ⛔null 을 Number 로 받지 않는다 — grdMoveLineWithin 이 같은 함정을 같은 말로 막는다
     (빈 칸 표식 null 이 0 으로 통과하면 «첫 줄»이 조용히 복사된다). */
  const i = li === null || li === undefined ? NaN : Number(li);
  if (!Array.isArray(curLines) || !Number.isInteger(i) || i < 0 || i >= curLines.length) {
    return { ok: false, code: 'INVALID' };
  }
  let copy;
  try { copy = JSON.parse(JSON.stringify(curLines[i])); } catch (_) { return { ok: false, code: 'INVALID' }; }
  return grdAddLine(block, { r, c }, i, copy, {}, H);   // ★그 줄 «바로 다음»에 — 눈이 따라가기 쉽다
}
if (typeof window !== 'undefined') window.grdDuplicateLine = grdDuplicateLine;

/* ══ 칸 «안»에서 줄의 순서를 바꾼다 — 공용 함수 (0926 ⌘↑/↓) ═══════════════
 * ★왜 여기 있나 — 줄을 «넣는» 길(grdAddLine)·«지우는» 길과 같은 집에 둔다. 셋 다
 *   `patchCell{lines}` 한 문으로 나가고 활성줄(_grdActiveLine)을 같이 옮겨야 한다.
 *   ⛔호출부마다 splice 를 복붙하지 마라 — grdAddLine 머리말의 그 규약이 여기도 그대로다.
 * ★줄 «수»는 안 바뀐다 ⇒ MAX_CELL_LINES 확인이 필요 없다(넣는 길과 다른 점).
 * ⛔중첩(duo) «안»의 줄은 이 함수로 못 옮긴다 — patchCell{lines} 는 바깥 lines[] 만 본다.
 *   그 게이트는 부르는 쪽(editor.js moveGridLineFromCanvas)이 addr.np 로 «먼저» 막는다.
 * @param {HTMLElement} block
 * @param {{r:number,c:number}} pos
 * @param {number} li   옮길 «바깥» 줄의 index
 * @param {number} dir  -1 = 위로 · +1 = 아래로
 * @returns {{ok:true, li:number}|{ok:false, code:'INVALID'|'EDGE'|string}}
 *   EDGE = 칸의 끝이라 갈 자리가 없다(실패가 아니라 «할 일이 없다» — 토스트 안 띄운다). */
export function grdMoveLine(block, pos, li, dir, host = null) {
  const { r, c } = pos || {};
  const step = dir < 0 ? -1 : 1;
  let curLines;
  try { curLines = host ? host.getLines(r, c) : getGridModel(block).cells?.[r]?.[c]?.lines; } catch (_) { curLines = null; }
  /* ⛔`li === null` 은 «빈 칸»(셀 모드, T-A) 표식이다 — Number(null) === 0 이라 그냥 Number 로
     받으면 «li:0 처럼» 통과해 첫 줄이 조용히 움직인다. _grdResolveAddr 이 같은 함정을 같은
     말로 막고 있다(그 주석의 규약을 여기서도 지킨다). ★검사가 실제로 잡았다 —
     tests/unit/grid-line-move-wiring.test.mjs 「무효한 주소는 INVALID」.
     ⚠️문이 둘이다 — 부르는 쪽(editor.js moveGridLineFromCanvas)도 `li !== null` 을 본다.
       한쪽만 떼면 증상이 안 바뀐다. 양성대조는 둘을 갈라 재라. */
  const from = li === null ? NaN : Number(li);
  if (!Array.isArray(curLines) || !Number.isInteger(from) || from < 0 || from >= curLines.length) {
    return { ok: false, code: 'INVALID' };
  }
  const to = from + step;
  /* ★EDGE 는 «여기서만» 판정한다 — 「칸의 끝」을 아는 것은 dir(한 칸씩)을 받는 이쪽뿐이다.
     자리를 «직접» 받는 grdMoveLineWithin 에는 「끝」이라는 뜻이 없다(범위 밖이면 INVALID 다). */
  if (to < 0 || to >= curLines.length) return { ok: false, code: 'EDGE' };
  return grdMoveLineWithin(block, pos, from, to, host);
}

/* ══ 같은 칸 «안»에서 줄을 «지정한 자리»로 — T-228 이 쓸 문 (0927) ═════════
 * ★왜 뽑았나 — 끄는 손(T-228)은 「한 칸 위/아래」가 아니라 «놓은 자리»를 안다. 그 자리로 옮기는
 *   splice 를 손잡이 쪽에 쓰면 이 파일의 것과 «두 벌»이 되어 따로 늙는다(grdAddLine 머리말의
 *   그 규약). ⇒ grdMoveLine(dir)은 이제 「끝인가」만 보고 이 함수를 «부른다».
 * ★grdMoveLineToCell(다른 칸)과 무엇이 다른가 — 이쪽은 patchCell «한 문»이다. 그래서 이력도
 *   한 칸이고 되돌림이 필요 없다. 그 함수의 두 문·noHistory·되돌림은 «칸이 둘»이라 생긴 것이다.
 *   ⇒ 둘은 같은 일의 두 벌이 아니라 «다른 일»이다(한 문 / 두 문).
 * @param {{r:number,c:number}} pos
 * @param {number} fromLi 옮길 «바깥» 줄의 index · @param {number} toLi 놓을 자리(같은 칸)
 * @returns {{ok:true, li:number}|{ok:false, code:'INVALID'|'SAME_SPOT'|string}}
 *   SAME_SPOT = 제자리다(할 일이 없다 — 실패가 아니라서 토스트를 안 띄운다. 끌다가 같은 자리에
 *   놓는 것은 «흔한 일»이고, 그때 아무 일도 안 일어나야 맞다). */
export function grdMoveLineWithin(block, pos, fromLi, toLi, host = null) {   // ★host = 줄의 주인(중첩 열 = _grdNestColHost) · 없으면 그리드 칸
  const { r, c } = pos || {};
  let curLines;
  try { curLines = host ? host.getLines(r, c) : getGridModel(block).cells?.[r]?.[c]?.lines; } catch (_) { curLines = null; }
  /* ⛔null 을 Number 로 받지 않는다 — grdMoveLine·grdMoveLineToCell 이 같은 함정을 같은 말로
     막는다(빈 칸 표식 null 이 0 으로 통과하면 첫 줄이 조용히 움직인다). */
  const from = fromLi === null ? NaN : Number(fromLi);
  const to = toLi === null ? NaN : Number(toLi);
  if (!Array.isArray(curLines)
      || !Number.isInteger(from) || from < 0 || from >= curLines.length
      || !Number.isInteger(to) || to < 0 || to >= curLines.length) {
    return { ok: false, code: 'INVALID' };
  }
  if (to === from) return { ok: false, code: 'SAME_SPOT' };
  const newLines = curLines.slice();
  newLines.splice(to, 0, newLines.splice(from, 1)[0]);
  /* ★활성줄을 «먼저» 옮긴다 — updateGridBlock 이 스스로 재렌더 + showGridProperties 를 부르므로,
   *   뒤에 옮기면 패널과 캔버스 마커가 «옛 자리»를 한 번 그린다(grdAddLine 의 순서 규약).
   *   ⛔실패하면 되돌린다(같은 규약 — 없는 li 를 가리키면 패널이 빈 줄을 띄운다). */
  const prevActive = grdGetActiveLine(block);
  grdSetActiveLine(block, host ? host.addrOf(r, c, to) : { r, c, li: to });
  // updateGridBlock 이 pushHistory + 재렌더 + 패널 재표시를 스스로 한다(줄 추가·삭제와 같은 원칙).
  const res = host ? host.commitLines(r, c, newLines)
    : window.updateGridBlock?.(block.id, { patchCell: { r, c, lines: newLines } });
  if (res && res.ok === false) {
    grdSetActiveLine(block, prevActive);
    return { ok: false, code: res.code, message: res.message };
  }
  return { ok: true, li: to };
}
if (typeof window !== 'undefined') window.grdMoveLineWithin = grdMoveLineWithin;
if (typeof window !== 'undefined') window.grdMoveLine = grdMoveLine;

/* ══ 줄을 «다른 칸»으로 옮긴다 — T-227 (0927) ═══════════════════════════════
 * ★grdMoveLine(같은 칸 안)과 «같은 집»에 둔다 — 셋(넣기·지우기·옮기기)이 모두 patchCell 로
 *   나가고 활성줄을 같이 옮겨야 한다. ⛔호출부에서 splice 를 복붙하지 마라(grdAddLine 규약).
 *
 * ★★왜 «두 문»인가 — updateGridBlock 의 구조 입구는 `cols`·`patchCol`·`cells`·`patchCell` 넷이고
 *   「구조 필드는 한 번에 하나만」이라 patchCell 을 두 칸에 «같이» 보낼 수 없다. `cells`(통째 R×C)로
 *   한 문에 보내는 길도 있으나 그쪽은 행 0 이 cols 로 흡수되는 경계(_splitFullCells)를 함께 지나야
 *   해서, 줄 하나 옮기려고 열 정의까지 되쓰게 된다. ⇒ patchCell 두 문 + 히스토리 한 칸을 고른다.
 *
 * ★히스토리 — 첫 문만 쌓고 둘째 문은 `opts.noHistory` 로 끈다. pushHistory 가 «변경 전» 스냅샷을
 *   쌓으므로 그 한 칸이 «둘 다 바뀌기 전»을 담는다 ⇒ ⌘Z 한 번이 두 칸을 함께 되돌린다.
 *   (까닭 전문은 grid-block.js 의 그 pushHistory 자리 ⛔주석에 있다.)
 * ⚠️둘째 문이 커밋 중에 깨지면(RENDER_ERROR) 첫 문이 쌓은 «헛도는» 히스토리 칸 하나가 남는다 —
 *   grdAddLine·grdMoveLine 도 같은 성질이다(새로 생긴 병이 아니다). 그래서 «데이터»는 아래에서
 *   되돌리고, 히스토리 칸은 그대로 둔다.
 *
 * ★상한을 «먼저» 본다 — grdAddLine 머리말의 그 규약이 여기선 더 무겁다. 나중에 보면 출발 칸에서
 *   이미 줄을 뗀 뒤라, 거절되는 순간 ★줄이 사라진다(어느 칸에도 없다).
 * ⛔중첩(duo) «안»의 줄은 이 함수로 못 옮긴다 — patchCell{lines} 는 바깥 lines[] 만 본다.
 *   그 게이트는 부르는 쪽(editor.js moveGridLineAcrossCells)이 addr.np 로 «먼저» 막는다.
 *
 * @param {HTMLElement} block
 * @param {{r:number,c:number}} fromPos  떼올 칸
 * @param {number} fromLi                떼올 «바깥» 줄의 index
 * @param {{r:number,c:number}} toPos    놓을 칸
 * @param {number|null} [toLi]           놓을 자리. null/생략 → 도착 칸의 «끝»에 붙인다.
 *   ★⌘←/→ 는 null 로 부른다(자리를 안 묻는다). 자리를 고르는 것은 드래그(T-228) 몫이다.
 * @returns {{ok:true, li:number}|{ok:false, code:'INVALID'|'SAME_CELL'|'LIMIT'|string}}
 *   SAME_CELL = 출발과 도착이 같은 칸(할 일이 없다 — 같은 칸은 grdMoveLine 이 한다). */
export function grdMoveLineToCell(block, fromPos, fromLi, toPos, toLi = null) {
  const { r: fr, c: fc } = fromPos || {};
  const { r: tr, c: tc } = toPos || {};
  let cells;
  try { cells = getGridModel(block).cells; } catch (_) { cells = null; }
  const srcLines = cells?.[fr]?.[fc]?.lines;
  const dstLines = cells?.[tr]?.[tc]?.lines;
  /* ⛔`fromLi === null` 은 «빈 칸»(셀 모드, T-A) 표식이다 — Number(null) === 0 이라 그냥 Number 로
     받으면 첫 줄이 조용히 움직인다(grdMoveLine 이 같은 함정을 같은 말로 막는다). */
  const from = fromLi === null ? NaN : Number(fromLi);
  if (!Array.isArray(srcLines) || !Array.isArray(dstLines)
      || !Number.isInteger(from) || from < 0 || from >= srcLines.length) {
    return { ok: false, code: 'INVALID' };
  }
  if (fr === tr && fc === tc) return { ok: false, code: 'SAME_CELL' };
  /* ★여기가 「먼저 본다」의 자리다 — 아래 두 문이 시작되기 «전»이어야 한다. */
  if (dstLines.length >= MAX_CELL_LINES) {
    window.showToast?.(`⚠️ 줄 옮기기 실패: 셀당 최대 ${MAX_CELL_LINES}줄`);
    return { ok: false, code: 'LIMIT' };
  }
  const at = (toLi === null || toLi === undefined)
    ? dstLines.length
    : Math.max(0, Math.min(dstLines.length, Math.trunc(Number(toLi)) || 0));
  /* ★줄 «객체를 그대로» 옮긴다 — 꾸밈(fontSize·color·align…)은 그 객체에 살아 있으므로
     자동으로 따라온다. ⛔필드를 골라 베끼지 마라(그 순간 «안 베낀 새 필드»가 생긴다 —
     getGridModel 의 row0 스프레드 주석이 같은 말을 한다). */
  const moved = srcLines[from];
  const nextSrc = srcLines.slice(); nextSrc.splice(from, 1);
  const nextDst = dstLines.slice(); nextDst.splice(at, 0, moved);
  const prevActive = grdGetActiveLine(block);
  /* ★문1 «전»에 활성줄을 비운다 — updateGridBlock 은 커밋마다 스스로 showGridProperties 를
     부른다. prevActive 를 그대로 두면 그 한 번이 «방금 사라진 li»를 가리켜 패널이 빈 줄을
     띄운다(grdAddLine 의 「없는 li 를 가리키면」과 같은 병). null 은 «줄 선택 없음»이라
     정상적으로 그려지는 상태다. */
  grdSetActiveLine(block, null);
  /* ★★문1 은 ★`updateGridBlockRaw` 로 보낸다 — ★래퍼(js/model-update-history.js)를 ★안 타게 (2026-10-06 ㉣ · 지디)
   *   ⛔무엇이었나(실측 · 핀 116af0c4) — 문1 을 일반 입구로 보내면 그 래퍼가 ★«끝 표본»을 한 칸 더 쌓는다.
   *     그 표본은 ★「출발 칸에서만 뺀」 ★반쪽이라(도착 칸은 문2 가 쓴다) ⇒ ★⌘Z 한 번이 ★그 반쪽으로 간다.
   *     ★수로: 스택 ★＋2 · ⌘Z① = `[["B"],["X"]]` ⇒ ★옮긴 줄이 ★«어느 칸에도 없다»(A 가 사라진 것처럼 보인다).
   *     ⇒ 이 함수 머리말의 「★★이력은 «한 칸»이다」가 ★실앱에서 거짓이었다.
   *   ★왜 Raw 인가 — `noHistory` 는 ★입구 «안»의 push-before 만 끈다. ★래퍼의 끝 표본은 ★opts 를 안 본다.
   *     그리고 ★래퍼를 「noHistory 면 끝 표본도 끈다」로 고치면 ⛔이 제스처의 끝 표본이 ★아예 0 이 되어
   *     ★래퍼가 존재하는 까닭(T-012 「모든 동작이 끝 표본을 남긴다」)을 이 자리에서 끈다.
   *     ⇒ ★«마지막 문만» 끝 표본을 남겨야 하고, 그건 ★«앞 문을 래퍼 밖으로 빼는» 꼴이다 = ★이 한 줄.
   *   ★`noHistory` 는 ★주지 않는다 — 문1 의 push-before 가 ★이 제스처의 «변경 전» 칸이다(그게 ⌘Z 의 과녁이다).
   *   ★★Raw 의 선례·까닭은 js/blocks/grid-block.js `window.updateGridBlockRaw` 머리말에 적혀 있다
   *     (＋js/canvas-scratch-drop.js:486 이 이미 그 길을 쓴다 · 챗·버블도 같은 쌍을 가졌다:
   *      chat-block.js `updateChatBlockRaw` · block-factory.js `updateSpeechBubbleBlockRaw`).
   *   ⚠️아래 ★되돌림(실패 경로)은 ★안 고쳤다 — 같은 병으로 보이지만 ★안 쟀다(별건). */
  const res1 = window.updateGridBlockRaw?.(block.id, { patchCell: { r: fr, c: fc, lines: nextSrc } });
  if (res1 && res1.ok === false) {
    grdSetActiveLine(block, prevActive);
    return { ok: false, code: res1.code, message: res1.message };
  }
  /* ★문2 «전»에 도착 주소를 세운다 — 이 문이 끝나면 그 자리에 줄이 있으므로 주소가 유효하고,
     updateGridBlock 이 그리는 패널·마커가 «옮겨진 줄»을 곧바로 가리킨다. */
  grdSetActiveLine(block, { r: tr, c: tc, li: at });
  const res2 = window.updateGridBlock?.(block.id, { patchCell: { r: tr, c: tc, lines: nextDst } },
    { noHistory: true });
  if (res2 && res2.ok === false) {
    /* ★데이터를 되돌린다 — 여기서 안 되돌리면 줄이 ★어느 칸에도 없다. 되돌림도 noHistory 다
       (⌘Z 가 「되돌림을 되돌리는」 칸을 만나면 사용자가 두 번 눌러야 한다).
       ⛔반환을 «받는다» — 되돌림이 «또» 실패하면 줄이 정말 어느 칸에도 없고, 그때는 말을 해야
         한다. 조용히 삼키면 사용자는 줄이 사라진 것을 한참 뒤에 발견한다(0920b-grid-image 의
         「거짓 성공」이 바로 이 꼴이었다 — tests/unit/grid-callsite-ssot.test.mjs 가 문다). */
    const back = window.updateGridBlock?.(block.id, { patchCell: { r: fr, c: fc, lines: srcLines } },
      { noHistory: true });
    if (back && back.ok === false) {
      window.showToast?.('⚠️ 줄 옮기기가 실패하고 되돌리지도 못했습니다 — ⌘Z 를 눌러 주세요');
    }
    grdSetActiveLine(block, prevActive);
    return { ok: false, code: res2.code, message: res2.message };
  }
  return { ok: true, li: at };
}
if (typeof window !== 'undefined') window.grdMoveLineToCell = grdMoveLineToCell;

/* ══ 그리드 이미지 커밋 실패 토스트 — «한 벌»로 모은다 ═══════════════════════
 * ★같은 문구가 세 벌이었다(block-factory.js 우클릭 교체 · 이 파일 패널 [이미지 선택…] ·
 *   block-drag.js 빈 슬롯 더블클릭). 네 번째를 쓰지 말고 이걸 불러라.
 * ⛔성공(ok:true)엔 아무것도 안 띄운다 — 화면이 바뀌는 게 곧 피드백이다. */
export function grdToastImgFail(res) {
  if (!res || res.ok !== false) return false;
  const msg = res.code === 'TOO_LARGE'
    ? '⚠️ 이미지가 너무 큽니다 — 더 작은 파일로 다시 시도해 주세요'
    : res.code === 'LIMIT'
      ? `⚠️ 줄 추가 실패: 셀당 최대 ${MAX_CELL_LINES}줄`
      /* ~~[폐기 · 2026-09-27] `EMPTY_CELL_LINES` 분기 — 「내용이 남은 마지막 칸입니다」~~
           ⇒ **그 code 자체가 없어졌다.** 현빈 지시 「t230 > 마지막 한칸도 비울 수 있게 해줘」로
             grid-block.js 의 `_gridRejectAllCellsEmpty` 를 함수째 지웠다. 뜰 일이 없는 문구다.
         ★역사 두 줄을 남긴다 — 이 자리 문구는 하루 사이 두 번 바뀌었다:
           0925 「마지막 줄은 지울 수 없습니다」 → 0926 「내용이 남은 마지막 칸입니다」 → 0927 없음.
           ⛔셋 다 «막는 문»을 설명하던 말이다. 다시 막을 일이 생기면 문구부터 새로 쓰라는 뜻이다. */
      : res.code === 'LINES_NOT_ARRAY'
        ? '⚠️ 줄 목록의 모양이 잘못됐습니다 — 칸을 비우려면 마지막 줄을 삭제하세요'
        : '❌ 이미지 작업 실패: ' + (res.message || res.code || '알 수 없는 오류');
  window.showToast?.(msg);
  return true;
}
if (typeof window !== 'undefined') window.grdToastImgFail = grdToastImgFail;

/* ══ UI 파일 입구 게이트 — «파일 크기»로 먼저 거른다 ═════════════════════════
 * ★문자열 길이(GRID_IMG_MAX_CHARS)가 아니라 바이트로 잰다. 그쪽 캡은 MCP/IPC 통로 전용이고,
 *   사람이 고른 파일은 opts.trusted 로 그 캡을 건너뛰기 때문에 «여기»가 유일한 방벽이다.
 *   선례: prop-zoom.js _applyZoomImage(5MB) · image-handling.js ASSET_IMAGE_MAX_BYTES(20MB).
 * @returns {boolean} 통과하면 true, 막으면 (토스트 띄우고) false */
export function grdImageFileOk(file) {
  if (!file) return false;
  if (file.type && !String(file.type).startsWith('image/')) {
    window.showToast?.('⚠️ 이미지 파일만 넣을 수 있습니다');
    return false;
  }
  if (file.size > GRID_IMG_MAX_BYTES) {
    window.showToast?.(`⚠️ ${Math.round(GRID_IMG_MAX_BYTES / 1024 / 1024)}MB 이하 이미지만 지원`);
    return false;
  }
  return true;
}

/* ★E91(2026-10-06) — «파일창으로 고른 그림»을 칸·줄·블럭에 넣을 «값» 한 벌. G4 칸 배경의 몸통을 떼어 냈다(사본 0):
 *   자산 IPC(assetsSaveCanvasImage)가 있고 프로젝트가 열려 있으면 goya-asset URL · 아니면 data URL(웹·헤드리스 — 저장 때 외부화가 거둔다).
 *   까닭(실측 10-05): 패널 이미지 줄 · 오른클릭 교체 · 블럭 배경은 data URL 을 통째로 넣어 히스토리 표본마다 그림 두 벌(≈700KB PNG → 직렬화 +2,468,328자).
 *   ⛔바이트 문(크기)과 상한 면제 표시는 «부르는 자리»가 쥔다 — tests/unit/grid-callsite-ssot 가 입구마다 글자로 센다. 여기엔 둘 다 안 쓴다.
 * @returns {Promise<{src:string, asset:boolean}|null>} null = 읽기 실패(토스트 띄움) */
export async function grdPickedImageSrc(file) {
  let dataUrl;
  try {
    dataUrl = await new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(String(rd.result || '')); rd.onerror = () => rej(rd.error); rd.readAsDataURL(file); });
  } catch (_) { window.showToast?.('⚠️ 이미지 읽기 실패'); return null; }
  return grdAssetSrcOf(dataUrl);
}
/** 이미 읽은 data URL → 자산 URL(못 쓰면 data URL 그대로). 에셋 블럭 입구(image-handling.js loadImageToAsset)도 같은 몸통을 쓴다. */
export async function grdAssetSrcOf(dataUrl) {
  const projectId = window.activeProjectId || new URLSearchParams(window.location.search).get('project') || null;
  const api = window.electronAPI;
  if (api && typeof api.assetsSaveCanvasImage === 'function' && projectId) {
    const m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl);
    let saved = null;
    try { saved = m ? await api.assetsSaveCanvasImage({ projectId, b64: m[2], mime: m[1] }) : null; } catch (_) { saved = null; }
    if (saved && saved.ok && typeof saved.url === 'string') return { src: saved.url, asset: true };
  }
  return { src: dataUrl, asset: false };
}
/** 입구가 잡아 둔 대상에 넣을 값. 읽고 저장하는 사이 탭·페이지가 바뀌어 대상이 떨어졌으면 null — 떨어진 요소에 쓰면 그림이 말없이 사라지고 이력·자동저장이 새 탭에 걸린다. */
export async function grdAssetSrcFor(target, dataUrl) {
  const gone = () => { window.showToast?.('⚠️ 화면이 바뀌어 그림을 넣지 못했습니다 — 다시 넣어 주세요'); return null; };
  if (!target?.isConnected) return gone();
  const pid = window.activeProjectId;
  const { src } = await grdAssetSrcOf(dataUrl);
  return target.isConnected && window.activeProjectId === pid ? src : gone();
}
if (typeof window !== 'undefined') window.grdAssetSrcFor = grdAssetSrcFor;

/* ★HBQA ㉠(지디 2026-11-09) — 그리드 «파일창» 한 벌: 고르면 바이트 게이트 → 값(grdPickedImageSrc) → commit(src, 신뢰 표시) · 취소면 onCancel().
 *   우클릭 교체·우클릭 추가(사진/원 · 바깥/중첩)·중첩 패널 「+ 이미지/원형 이미지」가 이 문 하나를 쓴다. */
export function grdPickImageFile(commit, onCancel = null) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  let done = false;
  const cancel = () => { if (!done) { done = true; onCancel?.(); } };
  input.addEventListener('cancel', cancel);   // Chromium 113+ · Electron 정본
  /* shortcut: 'cancel' 없는 엔진 폴백 = 창 포커스가 돌아오고 0.5초 뒤에도 파일이 없으면 취소로 본다. 그보다 늦은 change 는 놓친다 — 그런 엔진을 지원하게 되면 바꿔라. */
  window.addEventListener('focus', () => setTimeout(() => { if (!input.files?.length) cancel(); }, 500), { once: true });
  input.onchange = () => {
    if (done) return;
    done = true;
    const file = input.files[0];
    if (!grdImageFileOk(file)) return;
    grdPickedImageSrc(file).then(got => { if (got) commit(got.src, { trusted: true }); });
  };
  input.click();
}
/** 사진/원 «새 줄» = ★빈 그림 줄만(파일창 안 염) — 에셋 블럭처럼 «추가 = 빈 자리 · 더블클릭해야 파일창»(빈 슬롯 더블클릭 길은 그대로).
 *  ★NEW-현빈QA-IMAGE-LINE-ADD-NO-AUTO-PICKER-01(현빈 261110 ⓑ · 0.9.11) — ~~HBQA ㉠(지디 2026-11-09) «파일창 먼저 · 고르면 그림 줄 · 취소면 빈 슬롯»~~ 를 되돌렸다.
 *  부르는 곳 셋이 다 이 한 문: 우클릭 「이미지 추가」·「원형 이미지 추가」(바깥·두 칸 안 · block-factory.js _gridPickAdd) · 패널 「+ 이미지/+ 원형 이미지」(아래 + 줄 추가).
 *  ⌘Z 한 번 = 그 줄. host = 줄의 주인(중첩 열). (이름은 부르는 곳을 안 흔들려고 그대로 둔다) */
export function grdAddImageLinePicked(block, pos, afterLi, kind, host = null) {
  grdToastImgFail(grdAddLine(block, pos, afterLi, grdNewLineSpec(kind), {}, host));
}
if (typeof window !== 'undefined') { window.grdPickImageFile = grdPickImageFile; window.grdAddImageLinePicked = grdAddImageLinePicked; }
if (typeof window !== 'undefined') window.grdPickedImageSrc = grdPickedImageSrc;
if (typeof window !== 'undefined') window.grdAssetSrcOf = grdAssetSrcOf;
if (typeof window !== 'undefined') window.grdImageFileOk = grdImageFileOk;
if (typeof window !== 'undefined') window.grdAddLine = grdAddLine;

/* ══ 캔버스 «텍스트 블럭»을 끌어 그리드 «칸»에 놓는다 — 칸의 한 줄이 된다 (G9, 현빈 2026-10-03) ═══════
 * ★증상(측정): 흐름 텍스트 블럭을 그리드 칸 위에 놓으면 «칸 안으로» 들어가지 않고 섹션 안 행 순서만 바뀐다
 *   (칸의 줄 수 그대로 · 블럭은 .section-inner 의 형제로 남음). 칸이 «받는» 길이 아예 없었다.
 * ★받는 «한 벌» — 섹션/프레임 드롭 처리기(section-drag.js · block-drag.js bindFrameDropZone)가 이걸 «먼저» 부른다.
 *   참을 돌려주면 «내가 먹었다»(처리기는 행 이동을 건너뛴다). 거짓이면 종전 그대로 — 다른 드롭은 영향 0.
 * ★받는 조건을 «좁게» 둔다: 놓은 자리가 ★바깥 그리드의 .grd-cell ★ 놓은 것이 «글자 블럭 하나뿐인» 행/블럭
 *   (표·불릿·여러 블럭 행은 그대로 행 이동). 놓는 블럭이 그리드 «안»이면 받지 않는다.
 * ★줄로 옮기는 값: type(tb-h1/h2/h3/body/caption/label) · 글자(innerText) · 블럭이 «직접 박은» 색·크기·굵기·정렬.
 *   ⚠️글자 안 부분 서식(굵게·색 span)은 줄이 못 담아 평문이 된다 — 그리드 줄 모델의 한계.
 * ★쓰는 길은 grdAddLine(상한·활성줄·거절 시 원복 한 벌). 넣기가 «성공했을 때만» 원본 블럭을 지운다 —
 *   실패하면 블럭이 제자리로 돌아온다(데이터가 어디에도 없는 상태 금지). 이력은 한 칸(아래 «한 동기 구간») — ⌘Z 한 번이 원위치.
 * @returns {boolean} 먹었으면 true */
/** 글자 프레임(T▾ 블럭의 겉 — frame-block[data-text-frame])인가 · E126 */
function _grdIsTextFrame(el) {
  return !!el?.classList?.contains('frame-block') && el.dataset?.textFrame === 'true';
}
/** 끌 단위의 «내용» 자식 — 표시선은 늘 빼고, 글자 프레임이면 선택 때 «프레임에» 붙는 회전 영역(.tb-rotate-zone ×4, UI · 직렬화가 걷는 것)도 뺀다.
 *  ★실앱 실측(2026-10-05, 9376): 「클릭으로 고른 뒤 끌기」면 프레임 자식이 [text-block, tb-rotate-zone×4] = 5 라 «하나뿐» 판정에 걸려 거절됐다
 *    (DOM 시험은 안 고르고 끌어 못 봤다 — A4 가 지킨다). 행(.row)은 종전 그대로(표시선만). */
function _grdUnitKids(el) {
  const tf = _grdIsTextFrame(el);
  return [...el.children].filter(k => !k.classList.contains('drop-indicator') && !(tf && k.classList.contains('tb-rotate-zone')));
}
/** G9 이 «받는» 글자 블럭인가 — 받으면 { tb, inner, m }, 아니면 null. 놓기(drop)와 끄는 중 표시(dragover — js/grid-children.js)가
 *  «같은 판정 한 벌»을 쓴다(두 벌이면 «표시는 칸인데 놓으면 행 이동»이 다시 생긴다 — C5 이전의 표시선 거짓말이 그 꼴이었다). */
export function grdTextDropSource(src) {
  if (!src) return null;
  let tb = null;
  if (src.classList?.contains('text-block')) tb = src;
  else if (src.classList?.contains('row') || _grdIsTextFrame(src)) {
    /* ★E126(2026-10-05) — 글자 프레임(frame-block[data-text-frame])도 «글자 블럭 하나뿐»이면 받는다.
       T▾ 로 만든 새 글자 블럭은 그 프레임째 끌린다(block-drag.js 끌기 단위 = 글자 프레임) — 예전엔 행/맨 블럭만 받아
       실앱에서 3/3 거절됐다($S/reports/E126). 아래 허용 목록(평문 종류만)은 그대로 — 프레임 안 말풍선 등은 여전히 거절. */
    const kids = _grdUnitKids(src);
    if (kids.length === 1 && kids[0].classList.contains('text-block')) tb = kids[0];
  }
  if (!tb) return false;
  /* ★받는 블럭을 «평문 글자 블럭 종류 허용 목록»으로 좁힌다(적대QA: 말풍선 유실). 조건 셋이 «전부» 서야 한다:
     ⑴ 말풍선 등 «다른 종류» 클래스가 text-block 에 없다 ⑵ 직계 자식이 정확히 하나이고 그게 tb-h1/h2/h3/body/caption/label 이다
     (숨은 .tb-sender-name·.tb-bubble 따위가 형제로 있으면 거절) ⑶ 아래 «글자 일치» — 줄로 옮긴 글자가 원본의 보이는 글자와 같다.
     ⛔`[class^="tb-"]` 로 «처음 집히는 것»을 쓰지 마라 — 숨은 .tb-sender-name 을 먼저 집어 본문이 사라졌다. */
  if ([...tb.classList].some(k => k !== 'text-block' && k !== 'selected' && k !== 'dragging')) return false;
  const kids = [...tb.children].filter(k => !k.classList.contains('tb-rotate-zone'));   // 선택 때 붙는 회전 영역은 UI
  const inner = kids.length === 1 ? kids[0] : null;
  const m = inner && /^tb-(h1|h2|h3|body|caption|label)$/.exec(inner.className.replace(/\s+/g, ' ').trim().split(' ')[0] || '');
  if (!inner || !m || inner.querySelector('ul,ol,img,svg,input,table')) return null;
  return { tb, inner, m };
}
if (typeof window !== 'undefined') window.grdTextDropSource = grdTextDropSource;

/** 포인터 아래 «칸» — 사각형으로 가른다(js/grid-children.js gridDropZoneAt 의 «격자 자리» + 칸 사각형 안).
 *  ⛔elementFromPoint 금지: 선택 안 된 프레임 안에서는 `.frame-block:not(.selected) *{pointer-events:none}` 때문에
 *    프레임 자신이 잡혀 G9 가 죽었다(측정 M3 E 3/3). 칸 «사이»(열 간격)는 칸이 아니다 — 종전과 같다(행 이동).
 *  @param container 드롭 처리기의 그릇(e.currentTarget — .section-inner 또는 프레임) */
export function grdCellAtPoint(container, x, y, src) {
  const hit = window.gridDropZoneAt?.(container, x, y, src);
  if (!hit || hit.zone !== 'inner') return null;
  const gi = hit.grid.querySelector(':scope > .grd-inner');
  if (!gi) return null;
  for (const c of gi.querySelectorAll(':scope > .grd-cell[data-r][data-c]')) {
    const r = c.getBoundingClientRect();
    if (r.width && r.height && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return c;
  }
  return null;
}
if (typeof window !== 'undefined') window.grdCellAtPoint = grdCellAtPoint;

export function grdDropTextBlockOnCell(e, src) {
  if (!src || !e) return false;
  const _acc = grdTextDropSource(src);
  if (!_acc) return false;
  const { tb, inner, m } = _acc;
  /* ★C5 — 칸 판정을 사각형으로(위 grdCellAtPoint). 그릇은 이 처리기가 걸린 요소(e.currentTarget). */
  const cellEl = grdCellAtPoint(e.currentTarget, e.clientX, e.clientY, src);
  const block = cellEl && cellEl.closest('.grid-block');
  /* ★G19 — «격자 안»(:scope > .grd-inner)에 든 글자만 막는다. 그리드 «밑» 자식(.grd-children) 글자는 같은 그리드 칸에 넣을 수 있다. */
  const _gInner = block && block.querySelector(':scope > .grd-inner');
  if (!block || (_gInner && _gInner.contains(tb)) || tb.contains(block)) return false;
  const r = Number(cellEl.dataset.r), c = Number(cellEl.dataset.c);
  if (!Number.isInteger(r) || !Number.isInteger(c)) return false;
  const norm = (t) => String(t == null ? '' : t).replace(/\r\n?/g, '\n').replace(/\u200b/g, '').replace(/\n+$/, '');
  const spec = { type: m[1], text: '' };
  const isPh = tb.dataset.isPlaceholder === 'true' || inner.dataset.isPlaceholder === 'true';
  if (!isPh) spec.text = norm(inner.innerText);
  /* ★글자 일치 — 원본 블럭이 «보이는 글자 전부»(innerText)가 줄의 글자와 같을 때만 원본을 지운다. 아니면 넣지도 지우지도 않는다(종전 동작). */
  if (!isPh && norm(tb.innerText).trim() !== spec.text.trim()) return false;
  const st = inner ? inner.style : null;
  if (st) {
    if (st.color && GRID_COLOR_RE.test(st.color)) spec.color = st.color;
    const fs = parseFloat(st.fontSize); if (fs > 0) spec.fontSize = Math.round(fs);
    const fw = parseInt(st.fontWeight, 10); if (fw > 0) spec.weight = fw;
    if (st.textAlign === 'left' || st.textAlign === 'center' || st.textAlign === 'right') spec.align = st.textAlign;
  }
  /* 놓은 높이 → 칸 안 «몇 번째 줄 앞»인가 — 줄 중간선보다 위에 있는 첫 줄 앞. 다 지나면 끝. */
  const cellLines = [...cellEl.children].filter(k => k.hasAttribute('data-line'));
  let insertAt = cellLines.length;
  for (let i = 0; i < cellLines.length; i++) {
    const b = cellLines[i].getBoundingClientRect();
    if (e.clientY < b.top + b.height / 2) { insertAt = i; break; }
  }
  /* ★한 «동기 구간»·이력 한 칸(push-before): ①지금(블럭이 있는 상태)을 찍고 ②원본을 떼고 ③noHistory 로 넣는다 —
     updateGridBlock 래퍼(model-update-history.js)가 «돌아온 직후» 끝 표본(블럭 없음 + 줄 있음)을 찍는다.
     예전엔 넣기 «뒤»에 지워서 그 차이를 rAF 두 번 뒤의 되쓰기가 메웠다 — 그 틈에 ⌘Z 를 누르면 줄 + 블럭이 «둘 다» 남았다. */
  /* ★E126 — 글자 프레임 안의 블럭이면 «프레임째» 뗀다(블럭만 떼면 빈 글자 프레임이 캔버스에 남는다). 행 판정보다 먼저 —
     tb.closest('.row') 가 프레임 «바깥» 행을 집으면 남의 것까지 뗀다. */
  const _tf = tb.parentElement;
  const _alone = (el) => _grdUnitKids(el).length === 1;
  const row = tb.closest('.row');
  let unit = (_grdIsTextFrame(_tf) && _alone(_tf)) ? _tf
    : (row && row.children.length === 1) ? row : tb;
  /* 가드 — 글자 프레임이 «혼자» 든 .row 면 그 행째 뗀다(빈 행 금지). 코드독해(2026-10-05): 지금 앱에 이 꼴을 짓는 자리는 못 찾았다
     (마이그레이션은 프레임을 행 «앞»에 세운다 · T▾ 는 프레임을 바로 넣는다). 시험 G3 가 지킨다. */
  if (unit === _tf && _tf.parentElement?.classList.contains('row') && _alone(_tf.parentElement)) unit = _tf.parentElement;
  const parent = unit.parentNode, next = unit.nextSibling;
  if (!parent) return true;
  window.pushHistory?.();
  unit.remove();
  const res = grdAddLine(block, { r, c }, insertAt - 1, spec, { noHistory: true });
  if (res && res.ok) window.buildLayerPanel?.();
  /* ★U29 ㉡ C(2026-10-05) — 넣은 줄이 스크래치 카드에 «정말» 가렸으면 알린다(조건·알림은 js/scratch-pad.js 한 곳).
     다음 프레임에 잰다 — 칸이 자란 «뒤»의 자리여야 한다(놓기 전엔 안 겹쳤다가 자라서 가리는 꼴이 있다). */
  if (res && res.ok) requestAnimationFrame(() => {
    try {
      const cell = block.querySelector(`.grd-cell[data-r="${r}"][data-c="${c}"]`);
      const ln = cell ? [...cell.children].filter(k => k.hasAttribute('data-line'))[res.li] : null;
      if (ln && (window.scratchCardsCovering?.(ln) || []).length) window.showScratchCoverNotice?.();
    } catch (_) {}
  });
  else parent.insertBefore(unit, next && next.parentNode === parent ? next : null);   // 실패 — 블럭을 제자리로(데이터가 어디에도 없는 상태 금지)
  return true;
}
if (typeof window !== 'undefined') window.grdDropTextBlockOnCell = grdDropTextBlockOnCell;

/* ★HBQA-ASSET-DND-INTO-GRID-CELL-01(0.9.13 203 · 현빈 GO «그대로 재사용되면 그대로») — 에셋(그림) 블럭을 그리드 «칸» 위에 놓으면 그 그림을 칸의 그림 줄(type image · imgSrc)로 넣고
   원본 에셋은 뗀다 · 실패하면 원본 제자리 · 이력 한 칸 — 위 G9 글자 갈래(grdDropTextBlockOnCell)와 «같은 길»(칸 판정 grdCellAtPoint · 줄 자리 · push-before + noHistory · 끄는 동안 칸 강조).
   받는 것 = 그림 든 에셋 «하나»(에셋 블럭 자신 또는 그것만 든 행) · 영상·빈 에셋·떠 있는 에셋은 거절(종전 동작).
   shortcut: imgSrc 를 그리드 문의 문자열 상한(GRID_IMG_MAX_CHARS)째 보낸다(trusted 아님 — 사람이 고른 파일 입구가 아니다) — 실앱은 저장 때 파일로 빼 둔 짧은 주소라 대개 통과 ·
     아주 큰 data URL 이면 넣기가 거절되고 원본이 제자리로 돌아온다(데이터 손실 0) · 큰 그림도 받아야 하면 그때 바이트 게이트와 trusted 를 같이 낸다(grid-callsite-ssot). */
export function grdAssetDropSource(src) {
  if (!src) return null;
  let ab = null;
  if (src.classList?.contains('asset-block')) ab = src;
  else if (src.classList?.contains('row')) { const kids = _grdUnitKids(src); if (kids.length === 1 && kids[0].classList.contains('asset-block')) ab = kids[0]; }
  if (!ab) return false;
  if (ab.dataset.overlayBlock === 'true' || ab.querySelector('video') || !ab.dataset.imgSrc) return null;
  return { ab, imgSrc: ab.dataset.imgSrc };
}
if (typeof window !== 'undefined') window.grdAssetDropSource = grdAssetDropSource;

export function grdDropAssetOnCell(e, src) {
  if (!src || !e) return false;
  const acc = grdAssetDropSource(src);
  if (!acc) return false;
  const { ab, imgSrc } = acc;
  const cellEl = grdCellAtPoint(e.currentTarget, e.clientX, e.clientY, src);
  const block = cellEl && cellEl.closest('.grid-block');
  if (!block || block.contains(ab)) return false;
  const r = Number(cellEl.dataset.r), c = Number(cellEl.dataset.c);
  if (!Number.isInteger(r) || !Number.isInteger(c)) return false;
  const cellLines = [...cellEl.children].filter(k => k.hasAttribute('data-line'));
  let insertAt = cellLines.length;
  for (let i = 0; i < cellLines.length; i++) { const b = cellLines[i].getBoundingClientRect(); if (e.clientY < b.top + b.height / 2) { insertAt = i; break; } }
  const row = ab.closest('.row');
  const unit = (row && _grdUnitKids(row).length === 1) ? row : ab;
  const parent = unit.parentNode, next = unit.nextSibling;
  if (!parent) return true;
  window.pushHistory?.();   // G9 와 같은 «한 동기 구간»(블럭 있음 → 떼기 → noHistory 로 넣기 → updateGridBlock 끝 표본)
  unit.remove();
  const res = grdAddLine(block, { r, c }, insertAt - 1, { type: 'image', imgSrc }, { noHistory: true });
  if (res && res.ok) window.buildLayerPanel?.();
  else { parent.insertBefore(unit, next && next.parentNode === parent ? next : null); _grdToastCellFail(res); }   // 실패 — 원본 제자리 + 까닭 알림
  return true;
}
if (typeof window !== 'undefined') window.grdDropAssetOnCell = grdDropAssetOnCell;

/* SVG 마크업 → data URI. 아이콘 새 줄은 기존 image 라인 타입을 그대로 쓴다(현빈 확정:
 * 재착색 불필요 → 새 icon 타입·새 새니타이저 불필요, GRID_LINE_FIELDS 변경 없음). */
function _grdSvgToDataUri(svg) {
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(String(svg || ''))));
}

/* ══ 전역 T/G/K 단축키 → 그리드 우선처리 ═══════════════════════════════════
 * editor.js 의 addText/addGap 분기, 그리고 하드코딩된 K 분기가 «먼저» 이걸 부른다.
 * 정확히 하나의 그리드 블록이 selected 이고 그 블록에 «기억된 주소»가 유효할 때만 처리해
 * true 를 돌려준다 — false 면 호출부가 기존 전역 동작(텍스트/갭 블록 추가)으로 흘려보낸다. */
export function grdAddLineToSelectedCell(type) {
  const blocks = document.querySelectorAll('.grid-block.selected');
  if (blocks.length !== 1) return false;
  const block = blocks[0];
  return grdAddLineAt(block, grdGetActiveLine(block), type);
}
if (typeof window !== 'undefined') window.grdAddLineToSelectedCell = grdAddLineToSelectedCell;

/* ★1012t1G1 — 주소를 «받는» 그리드 줄 추가: T(위)와 우클릭 「아래에 줄 추가 (T)」(line-host.js lnAddLineAt 의 그리드 갈래)가 같이 쓴다.
 *  addr = {r,c,li|null} — li 가 숫자면 그 줄 다음, null 이면 칸 끝. 두 칸 안(np 깊이 1)이면 그 열 안 고른 줄 다음(TWOCELL-COL-ADD-TEXT 261110) · 깊이 2+ 는 무동작. */
/* ★NEW-현빈QA-TWOCELL-COL-ADD-TEXT-LINE-01(261110) — «나란히 두 칸» 안 줄(깊이 1 · np '열.줄')이 주소면 그 «열» 이 주인: {host(_grdNestColHost), i}. 아니면 null. */
function _grdNestAddTarget(block, addr) {
  if (!addr || typeof addr.np !== 'string' || addr.np.includes('/')) return null;
  const hit = _grdResolveNestAddr(block, addr);
  if (!hit) return null;
  const [ci, i] = addr.np.split('.').map(Number);
  return { r: hit.r, c: hit.c, i, host: _grdNestColHost(block, hit.r, hit.c, hit.li, ci) };
}
export function grdAddLineAt(block, addr, type) {
  const lineSpec = grdNewLineSpec(type === 'gap' ? 'gap' : 'body');   // ★spec 은 «한 곳»에서 뜬다(grdNewLineSpec)
  /* ★TWOCELL-COL-ADD-TEXT — 두 칸 안 줄을 골랐으면 «그 열 안» 고른 줄 바로 아래(새 블럭 X). 주인만 그 열 · 넣는 문은 같은 grdAddLine(⌘Z 한 번 · 활성 줄 = 새 줄). */
  const nt = _grdNestAddTarget(block, addr);
  if (nt) { const r = grdAddLine(block, { r: nt.r, c: nt.c }, nt.i, lineSpec, {}, nt.host); grdToastImgFail(r); return !!(r && r.ok); }
  const hit = _grdResolveAnyAddr(block, addr);
  if (!hit) return false;
  const res = grdAddLine(block, { r: hit.r, c: hit.c }, hit.li, lineSpec);
  return !!(res && res.ok);
}
/* ★1012t1G1 — 우클릭한 점(누른 노드) → 그리드 줄 주소. 메뉴 「아래에 줄 추가 (T)」를 띄울지의 판정(카드 lnCtxAddAddr 의 그리드 짝).
 *  · 줄 위 = 그 줄(이미지·여백·구분선 줄도 — [data-line] 범용)
 *  · 칸 여백 = 그 칸의 고른 줄(같은 칸일 때) 아니면 칸 끝(li:null)
 *  · 칸 밖(왼쪽 손잡이 .grd-line-grip 위 등 — #ss-handles-overlay 소속이라 블럭 밖) = 이 그리드 하나만 골라졌을 때의 고른 줄
 *  · 거터(.grd-gutter — 역시 오버레이 소속) 위 = elementsFromPoint 가 그 «밑»의 칸/줄을 주므로 그 칸 기준이다(설계대로 · 검수 ⒟).
 *  ★두 칸 안(깊이 1)은 그 줄 주소(np)를 돌려준다 — T 가 그 열 안에 넣으므로 메뉴도 같은 판정으로 띄운다(TWOCELL-COL-ADD-TEXT 261110 · 옛: 숨김 검수 ⒞).
 *  ⛔깊이 2+ 는 그대로 null(항목 숨김 · T 무동작).
 *  ⛔안쪽 그리드(.grd-children 의 다른 그리드)의 줄·칸은 안 집는다(closest('.grid-block') === block). */
export function grdCtxAddAddr(block, node) {
  if (!block || !block.classList || !block.classList.contains('grid-block')) return null;
  const own = (el) => !!el && block.contains(el) && el.closest('.grid-block') === block;
  const nestEl = node && node.closest ? node.closest('[data-r][data-c][data-nroot][data-npath]') : null;
  /* ★TWOCELL-COL-ADD-TEXT — 두 칸 안(깊이 1) 줄 위면 그 줄 주소(np) — 메뉴 「아래에 줄 추가 (T)」가 뜨고 grdAddLineAt 이 그 열 안에 넣는다. 깊이 2+ 는 그대로 숨김. */
  if (own(nestEl)) {
    const na = { r: Number(nestEl.dataset.r), c: Number(nestEl.dataset.c), li: Number(nestEl.dataset.nroot), np: nestEl.dataset.npath };
    return _grdNestAddTarget(block, na) ? na : null;
  }
  const lineEl = node && node.closest ? node.closest('[data-r][data-c][data-line]') : null;
  const cellEl = node && node.closest ? node.closest('.grd-cell[data-r][data-c]') : null;
  const act = grdIsSoleSelected(block) ? grdGetActiveLine(block) : null;
  let addr;
  if (own(lineEl)) addr = { r: Number(lineEl.dataset.r), c: Number(lineEl.dataset.c), li: Number(lineEl.dataset.line) };
  else if (own(cellEl)) {
    const r = Number(cellEl.dataset.r), c = Number(cellEl.dataset.c);
    addr = (act && act.r === r && act.c === c) ? act : { r, c, li: null };
  } else addr = act;
  if (_grdNestAddTarget(block, addr)) return addr;   // 고른 줄이 두 칸 안(깊이 1)이면 그 줄 — T 와 같은 문
  const hit = _grdResolveAnyAddr(block, addr);   // ★np 가 실린 주소(깊이 2+)는 여기서 null — T 와 같은 문
  return hit ? { r: hit.r, c: hit.c, li: hit.li } : null;
}
if (typeof window !== 'undefined') { window.grdAddLineAt = grdAddLineAt; window.grdCtxAddAddr = grdCtxAddAddr; }

/* K 단축키(아이콘) — 위와 같은 게이트이지만 피커가 비동기다. 반환은 「게이트를 통과해
 * 피커를 열었나」다(삽입 성공 여부가 아니다) — 호출부는 이 값으로 전역 흐름 여부만 정한다. */
export function grdAddIconToSelectedCell() {
  const blocks = document.querySelectorAll('.grid-block.selected');
  if (blocks.length !== 1) return false;
  const block = blocks[0];
  const hit = _grdResolveAnyAddr(block, grdGetActiveLine(block));
  if (!hit) return false;
  window.openIconifyModal?.((picked) => {
    const imgSrc = _grdSvgToDataUri(picked.svg);
    grdToastImgFail(grdAddLine(block, { r: hit.r, c: hit.c }, hit.li, { type: 'image', imgSrc, height: picked.size || 64 }));
  });
  return true;
}
if (typeof window !== 'undefined') window.grdAddIconToSelectedCell = grdAddIconToSelectedCell;

/* ══ 줄 «종류» 명부 — ①줄 추가와 ②종류 바꾸기가 «같은 상수·같은 부품»을 쓴다 ═══════
 * ★역할 이름은 grid-block.js 의 GRID_ROLES «한 곳»에서 뜬다 — 여기 손으로 베끼면 역할이
 *   하나 늘 때 한쪽만 늙는다(이 레포의 고질: 열거 자리가 흩어지면 절반만 고쳐진다).
 * ★선례 = prop-banner02.js 의 `data-line-kind` select — «단추를 늘리는 대신 고르게 한다».
 *   ⛔역할마다 단추를 내지 않는다: 240px 패널에 여섯이 안 들어가고, 역할이 늘면 또 는다.
 * ⛔두 벌 만들지 마라 — 아래 두 select(추가·바꾸기)가 이 상수와 이 빌더를 같이 쓴다. */
const _GRD_KIND_KO = {
  label: 'Label', h1: 'H1', h2: 'H2', h3: 'H3', body: 'Body', caption: 'Caption',
  image: 'Icon', gap: 'Spacer', divider: 'Divider',
  /* ⛔여기에 «명부 밖 종류»(중첩·막대)의 이름표를 더하지 마라 — 2026-09-24 해 보고 되돌렸다.
     tests/unit/grid-rename-residue.test.mjs S1 이 빨강을 냈다: 그 옛 이름은 2026-09-05 개명에서
     «데이터 토큰»으로만 남기기로 한 것이고, ALLOW ⑷ 가 그 토큰을 grid-block.js 의 렌더 분기
     «한 줄»로 묶어 뒀다. 여기 키로 적으면 그게 두 곳이 된다 — 그 규칙이 막는 바로 그것이다.
     ⇒ 이름표 없이 간다. `_grdKindKo` 가 모르는 키엔 «그 종류 이름 그대로»를 돌려주고,
       줄바 요약이 이미 `(body)`·`(h2)` 처럼 그대로 보여 주고 있어 새 꼴도 아니다.
     ★사람이 읽을 이름을 줄지는 «현빈이 고르실 문제»다 — 주려면 ALLOW 를 넓히는 결정이 먼저다. */
};
const _grdKindKo = (k) => _GRD_KIND_KO[k] || k;
/** 글자 줄 «역할» — GRID_ROLES 에서 뜬다(손으로 안 적는다). */
const _GRD_ROLE_KINDS = Object.keys(GRID_ROLES);
/** ★줄 종류 명부 «하나» — ①추가와 ②바꾸기가 «이것 하나»를 읽는다(설계 M7).
 *  ⛔둘로 가르지 마라 — 「추가로는 되는데 바꾸기로는 안 되는 종류」가 생기고, 종류가 하나 늘 때
 *    한쪽만 늙는다(이 레포의 고질: 비율 상한이 한 곳만 4로 올라가 4열 입력이 조용히 무시됐다). */
const _GRD_KINDS = [..._GRD_ROLE_KINDS, 'image', 'gap', 'divider'];

/* ★«새로 추가하는» 글자 줄의 글꼴 — ★현빈 발주(2026-10-07, 원문):
     「… ★이외 그리드 블럭에 텍스트 줄을 추가해도 기본(시스템)으로 나온다.
       근데 그냥 섹션에 ★텍스트 블럭을 추가하면 ★프리텐다드로 되어있잖아? ★그렇게 되길 원해
       ★모달이나 ★그리드블럭의 텍스트 줄」
   ★★정본은 ★«텍스트 블럭»이다 — 현빈이 ★그것을 기준으로 지목했다. ★모달 ㉠ 과 ★같은 출처를 쓴다:
     `fontChain('Pretendard')` = `'Pretendard', sans-serif` (modal-block.js modalNewFontFamily 와 ★한 벌).
   ⛔리터럴로 적지 않는다 — `./_font-picker.js:56` 이 ★`value: fontChain('Pretendard')` 로 이미 쓰고 있다
     (= 피커가 「Pretendard」 항목에 넣는 ★그 값) ⇒ 체인 규약이 바뀌면 ★여기도 따라간다.
     ★그 자는 ⛔serif 계열엔 Pretendard 를 ★안 끼우는 규율까지 품는다(prop-text-utils.js:30).
   ★`GRID_FONT_RE` 는 ★렌더러가 쓰는 ★그 검문 자다 — 거절되는 값을 박으면 ★선언이 ★조용히 빠진다.
   ⚠️읽기 실패엔 ★`''` ⇒ 아래 spec 빌더가 ★아무것도 안 박고 ★지금 화면 그대로 간다.
     ⛔리터럴 폴백을 두지 않는다(지디 발주 규율).
   ★한 번만 읽고 기억한다. */
let _grdNewFontMemo;
function grdNewLineFontFamily() {
  if (_grdNewFontMemo !== undefined) return _grdNewFontMemo;
  let v;
  try { v = fontChain('Pretendard'); } catch (_) { v = undefined; }
  v = (typeof v === 'string') ? v.trim() : '';
  _grdNewFontMemo = (v && GRID_FONT_RE.test(v)) ? v : '';
  return _grdNewFontMemo;
}

/** ★«새로 넣을» 줄 ★하나의 spec — ⛔명부를 둘로 가르지 마라.
 *  ★전에는 ★두 자리가 ★같은 표를 ★따로 들고 있었다(① T/G 단축키 `grdAddLineToSelectedCell`
 *    ② 패널 「+ 줄 추가」 select). 「gap 은 height 16」이 ★두 곳에 적혀 있었고, divider 는
 *    ★②에만 있었다 — 한쪽만 늙는 ★그 꼴이다(이 파일 _GRD_KINDS 머리말의 M7 규약과 같은 이유).
 *  ⇒ ★여기 ★한 곳에서 ★뜬다. 새 종류가 생기면 ★이 함수만 는다.
 *
 *  ★★「옛 줄 불변」은 ★«행위»가 아니라 ★«구조»로 선다(모달 ㉠ 주석의 ㉠㉡ 꼴 그대로):
 *    ㉠ ★저장된 줄은 ★이 함수를 ★지나가지도 않는다 — 저장본은 `dataset.cols/cells` 로 되살아나
 *       `renderGridBlock` 이 그린다. 줄을 ★만드는 길만 여기로 온다.
 *    ㉡ ★이미 fontFamily 를 ★가진 줄도 안 건드린다 — ⛔`GRID_DEFAULTS`·렌더 폴백을 ★한 글자도
 *       안 바꿨다. 그 자리를 바꾸면 ★dataset 에 fontFamily 가 ★없는 «옛 줄»의 화면이 ★같이 움직인다.
 *    ㉢ ★복사(`grdDuplicateLine`)·★글자블럭 떨구기(`grdDropTextBlockOnCell`)는 ★자기 spec 을
 *       ★스스로 만든다 — ★여기로 안 온다. ⇒ 옛 줄의 ★사본은 ★옛 줄 그대로다.
 *
 *  ★★글자 줄 ★«에만» 박는다 — 종류 수는 ★정의 자리에서 센다:
 *    `_GRD_ROLE_KINDS = Object.keys(GRID_ROLES)` (grid-block.js `_GRID_ROLES` ★한 곳에서 뜬다)
 *    ⇒ 글자 역할 ★6 · 그 밖 ★3(image·gap·divider). ⛔사용 자리 grep 으로 세지 않았다.
 *    ⛔gap·divider·image 에 fontFamily 를 박으면 ★렌더러가 ★안 읽는 키가 저장본에 눌러앉고
 *      `_gridInspectLines` 가 「안 그려진다」고 ★되돌려 보낸다.
 *  ★★㉣ ★임자 가름을 ★«걷었다» — ★현빈 GO (2026-10-07, 지디가 물었고 답이 ★「응, 같이 바꿔라」):
 *    ★이 문은 ★그리드만 쓰는 문이 ★아니다 — `js/blocks/line-host.js` 의 ★버블(`kind:'bubble'`)·
 *    ★챗(`kind:'chat'`) 줄이 ★같은 select·★같은 `grdAddLine` 을 쓴다(BT2).
 *    ~~[폐기 · 2026-10-07] 「★현빈 발주는 「모달이나 ★그리드블럭의 텍스트 줄」이다 ⇒ ★버블·챗은
 *      ★안 건드린다」~~ ⛔지우지 말고 ★왜 바뀌었는지를 읽어라 — ★그 판단은 ★그 시각까지 옳았고,
 *      ★현빈이 ★범위를 ★넓혔다. ★갈림(그리드 줄 Pretendard / 버블 캡션 시스템)을 ★없애는 쪽이다.
 *    ★버블·챗 렌더러도 ★같은 `gridLineHtml` 을 쓴다(`line-host.js` `lnLinesHtml`) ⇒ ★죽은 키가 아니다.
 *    ★지키는 그물: tests/dom/grid-newline-font.dom.spec.js ★G-KIND(임자 셋) ＋ `bt2-lines` T3
 *  @param {string} kind  `_GRD_KINDS`(그리드) 또는 `LN_KINDS`(버블·챗)의 한 값.
 *                        image 는 호출부가 ★먼저 가로챈다(피커가 비동기다) — ⛔`LN_KINDS` 에는 image 가 없다. */
function grdNewLineSpec(kind) {
  if (kind === 'gap') return { type: 'gap', height: 16 };
  if (kind === 'divider') return { type: 'divider', height: 1 };
  /* ★1109t1A2 — 빈 사진/원 슬롯(우클릭 「이미지 추가」·「원형 이미지 추가」·중첩 패널이 같은 자에서 뜬다). */
  if (kind === 'photo') return { type: 'image', imgSrc: '' };
  if (kind === 'circle') return { type: 'image', imgSrc: '', imgShape: 'circle', height: GRID_IMG_CIRCLE_D };
  /* ★글자 없는 줄은 «자기 기본값»을 들고 간다 — {text:''} 를 주면 렌더러가 글자 가지로
     읽지는 않지만 저장본에 뜻 없는 빈 필드가 남는다(여백 줄이 이미 그 규약이다). */
  const spec = { type: kind, text: '' };
  /* ★★글자 역할 ★«에만» 박는다 — ⛔임자 가름은 걷었지만 ★종류 가름은 ★그대로다.
     ★`_GRD_ROLE_KINDS = Object.keys(GRID_ROLES)`(정의 자리) · `LN_KINDS` 도 ★같은 역할표에서 뜬다. */
  const ff = _GRD_ROLE_KINDS.includes(kind) ? grdNewLineFontFamily() : '';
  if (ff) spec.fontFamily = ff;
  return spec;
}
/* ★창에 올린다 — 이 파일의 관용구 그대로(window.grdAddLine·grdDuplicateLine …).
   ★까닭 ★둘:
     ⑴ ★검사 — `_GRD_ROLE_KINDS` 가름이 «진짜 무엇을 막나»는 ★명부 밖 종류(duo·graph)를
        ★직접 물어봐야만 잰다. 패널 select 는 그 둘을 ★만들지 못한다(_GRD_KINDS 머리말 참조).
        ⛔그 둘을 「만들 수 있게」 한 것이 아니다.
     ⑵ ★★`js/blocks/line-host.js` 의 ★버블·챗 ★T 단축키(`lnAddLineToSelected`)가 ★이 자를 쓴다 —
        ★전엔 ★거기가 ★spec 을 ★손으로 지어 ★셋째 명부였다(실측 2026-10-07: `{type:'body',text:''}`).
        ⛔import 가 아니라 ★`window` 로 간다 — 그 파일이 `window.grdAddLine` 에 쓰는 ★같은 관용구다
          (prop-grid ↔ line-host 순환 import 를 ★일부러 피한 자리다).
   지키는 그물: tests/dom/grid-newline-font.dom.spec.js G-KIND · tests/dom/bt2-lines.dom.spec.js T3·T9 */
if (typeof window !== 'undefined') window.grdNewLineSpec = grdNewLineSpec;
const _grdKindOptsHtml = (kinds, cur) => kinds
  .map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${_grdKindKo(k)}</option>`).join('');

/** ①줄 추가 — `[+ 줄 추가 ▾]` 한 자리. 고른 «그 순간» 그 종류로 줄이 생긴다.
 *  ⛔단추 줄에 select 를 «끼우지» 않는다 — 단추 셋(206px)＋select 면 240px 패널을 넘는다.
 *    그래서 [+ 줄 추가] 단추를 이 select 로 «갈음»했다(자리 수는 그대로).
 *
 * ⛔★「중첩 줄(칸 안을 열로 나누기)」을 이 select 에 «넣지 마라» — T-221 에서 넣어 봤고 되돌렸다.
 *   검사 «둘»이 막는다(tests/dom/grid-cell-panel-handles.dom.spec.js):
 *     E12 「추가」와 「종류 바꾸기」가 내놓는 명부가 «같아야» 한다 — 두 벌이면 한쪽만 늙는다.
 *         ⇒ 추가에만 넣으면 여기서 깨진다. 그렇다고 «바꾸기»에도 넣으면 글이 있는 줄을
 *           중첩으로 바꿀 때 그 글이 통째로 사라진다(다른 결함을 만든다).
 *     E13 «페이로드 없이 고르면 줄이 사라지는» 종류가 목록에 없어야 한다 — 중첩은 cols 가
 *         없으면 렌더러가 `return ''` 한다. E13 머리말이 「종류 목록이 늘어나는 그 패치에서
 *         문다」라고 «미리» 적어 두었고, 실제로 그 패치에서 물었다.
 *   ⇒ ★그래서 손잡이를 «우클릭 메뉴»로 냈다(index.html `#bcm-grid-nested` ＋ block-factory.js).
 *     지키는 그물: tests/dom/grid-nested-create.dom.spec.js */
/* ★1109t1A2/Q-1109t1A2 — 「+ 줄 추가」 덧 옵션 사진/원(우클릭과 같은 이름 · grdNewLineSpec 한 자). 일반 칸·중첩 칸이 «이 한 벌»을 쓴다.
 *   E12/E13 은 «줄 type» 으로 견준다 — 둘 다 type:'image'(이미 두 명부에 있다)라 명부가 안 늘어난다. */
const _GRD_ADD_IMG_OPTS = `
          <option value="photo">Image</option>
          <option value="circle">Circle image</option>`;
const _grdAddKindSelectHtml = (kinds = _GRD_KINDS, extra = '') => `
        <select class="prop-select" id="grd-line-add-kind" style="flex:1 1 96px;min-width:0;width:auto;"
                title="${_fc('Add a row of the chosen type (shortcuts: T = text · G = gap · K = icon)', '고른 종류로 새 줄을 만든다 (단축키 T=텍스트 · G=여백 · K=아이콘)')}">
          <option value="">Add row</option>
          ${_grdKindOptsHtml(kinds, null)}${extra}
        </select>`;

/** ②종류 바꾸기 — 이미 있는 줄의 종류를 바꾼다(지우고 다시 만들 필요 없이).
 *  ★명부는 ①추가와 «같은 _GRD_KINDS» 다 — 아이콘·여백으로도 바꿀 수 있어야 「추가로는 되는데
 *    바꾸기로는 안 되는 종류」가 안 생긴다(M7). */
/* ★★명부에 «없는» 종류를 고른 경우 — 거짓말을 하지 않는다 (2026-09-24)
 *   렌더러가 그리는 줄 종류가 이 명부보다 많다. 소스 실측:
 *     렌더러 `_gridLineHtml` 의 type 분기 = gap · image · duo · graph  ＋ GRID_ROLES 6개
 *     이 명부 `_GRD_KINDS`               = GRID_ROLES 6개 ＋ image ＋ gap   ⇒ duo · graph 가 빠졌다
 *   ~~[폐기 · 2026-09-24] 그 둘이 빠진 채로도 select 는 «아무 말 없이» 첫 옵션을 골라 보였다~~
 *   무엇이 있었나 (실측, 기준선 7780267) — duo 줄·graph 줄을 고르면 둘 다
 *     selectedIndex 0 → value "label" → 보이는 글자 「작은제목」.
 *     같은 절의 요약 줄은 «(duo)»·«(graph)» 라고 «바르게» 말하는데 드롭다운만 달랐다.
 *     ⇒ 한 패널 안에서 두 문장이 어긋났고, 어긋난 쪽이 «누를 수 있는 쪽»이었다.
 *   그리고 그 거짓을 믿고 「본문」으로 바꾸면 중첩이 통째로 날아간다(실측):
 *     before lines[1] = {type:'duo', cols:[…중첩속…]} · 캔버스 .grd-nested 1개
 *     after  lines[1] = {type:'body'}                · 캔버스 .grd-nested 0개, 글자 사라짐
 *     (줄 자체가 지워지지는 «않는다» — 줄 수는 3 그대로고 cols 만 사라진다. ⌘Z 로 돌아온다.)
 * ★고친 방식 — «만들 수 있는 것»은 한 개도 안 늘렸다
 *   명부 밖 종류일 때만 `disabled` 인 머리 옵션을 하나 앞에 세워 그것을 selected 로 둔다.
 *   ⇒ ⑴ 패널이 사실을 말한다 ⑵ 「+ 줄 추가」 목록은 그대로다(거긴 _GRD_KINDS 만 읽는다)
 *     ⑶ 일부러 다른 종류를 고르는 길은 «그대로» 열려 있다(되돌아갈 문을 안 닫는다).
 *   ⛔duo·graph 를 «만들 수 있게» 할지는 여기서 안 정한다 — 중첩·막대는 손잡이가 더 필요하고,
 *     그건 현빈이 고르실 문제다. 이 커밋이 닫은 것은 «거짓말» 하나뿐이다.
 *   ★선례 — 머리에 값 없는 옵션을 세우는 꼴은 이 파일이 이미 쓴다(_grdAddKindSelectHtml 의
 *     `<option value="">+ 줄 추가…</option>`). 새 꼴을 만들지 않았다.
 * 지키는 그물: tests/dom/grid-panel-icon-spec.dom.spec.js (A8) */
const _grdKindSelectHtml = (line, kinds = _GRD_KINDS) => {
  const cur = line.type || 'body';
  const known = kinds.includes(cur);
  const head = known ? '' :
    `<option value="" disabled selected>${_grdKindKo(cur)} — 패널에서 못 만듦</option>`;
  const title = known
    ? '이 줄의 종류를 바꾼다'
    : `이 줄은 «${_grdKindKo(cur)}»(${cur}) 다 — 이 패널에선 만들 수 없는 종류다. `
      + '다른 종류를 고르면 바뀌지만, 그때 이 줄의 내용은 사라진다(⌘Z 로 복원).';
  return `
        <select class="prop-select" id="grd-line-kind" title="${title}">
          ${head}${_grdKindOptsHtml(kinds, known ? cur : null)}
        </select>`;
};

/** 종류를 바꿀 때 «앞 종류의 짐»을 턴다(설계 M3).
 *  ★image → body 로 바꿨는데 imgSrc 가 남으면 dataURL 수백 KB 가 저장본에 눌러앉는다.
 *    height/widthPct 도 같다 — 글자 줄은 안 읽는데 다음에 다시 image 로 바꾸면 되살아난다.
 *  ⛔undefined 로 «키를 없앤다» — _gridMergeLine 이 Object.assign 이라 JSON 에서 사라진다.
 *  ⛔여기 적는 이름은 GRID_LINE_FIELDS 안에 있어야 한다(아니면 updateGridBlock 이 통째로 거절한다).
 *  ⛔★`text` 를 여기 넣지 마라 — 역할끼리 바꾸는 길(h2→body)이 «같은 함수»를 지나므로
 *    사용자가 쓴 글자가 통째로 지워진다. 실측으로 당했다(2026-09-23):
 *      before {type:'h2', text:'소중한 제목'} → after {type:'body', text:''}
 *    글자가 뜻이 없어지는 것은 «글자 아닌 줄»(gap/image)로 갈 때뿐이고, 그건 grid-block.js 의
 *    _gridMergeLine 이 «렌더러가 안 읽는 키»로 알아서 턴다 — 여기서 손으로 겹쳐 세지 않는다. */
const _GRD_KIND_SHED = { imgSrc: undefined, height: undefined, widthPct: undefined };

/** 두 select 의 배선 — 추가는 «고르면 바로», 바꾸기는 «지금 줄»에만.
 *  @param {number|null} afterLi  null → 칸 끝에 붙인다(빈 칸) · 정수 → 그 줄 다음 */
function _grdWireKindSelects(block, r, c, afterLi, host = null) {
  const H = host || _grdGridHost(block);
  const addSel = document.getElementById('grd-line-add-kind');
  addSel?.addEventListener('change', () => {
    const kind = addSel.value;
    addSel.value = '';                       // 「+ 줄 추가…」로 되돌린다(다음에 또 고를 수 있게)
    if (!kind) return;
    expandSection('content');                // ★U0d — 새 줄이 사는 Content 절이 접혀 있으면 편다(더한 것이 안 보이면 「안 됐다」로 읽힌다)
    if (kind === 'image') {
      // 아이콘은 피커가 비동기다 — 「+ 아이콘 (K)」 단추와 «같은 길»로 보낸다(두 벌 금지).
      window.openIconifyModal?.((picked) => {
        grdToastImgFail(grdAddLine(block, { r, c }, afterLi,
          { type: 'image', imgSrc: _grdSvgToDataUri(picked.svg), height: picked.size || 64 }, {}, H));
      });
      return;
    }
    if (kind === 'photo' || kind === 'circle') { grdAddImageLinePicked(block, { r, c }, afterLi, kind, H); return; }   // 우클릭과 같은 규칙(현빈 261110 ⓑ 빈 그림 줄만 · ~~HBQA ㉠ 창 먼저~~)
    const _spec = grdNewLineSpec(kind);   // ★①단축키·★버블/챗 단축키와 «같은 자»에서 뜬다 — 두 벌 금지
    grdToastImgFail(grdAddLine(block, { r, c }, afterLi, _spec, {}, H));
  });

  if (afterLi === null) return;              // 빈 칸엔 «바꿀 줄»이 아직 없다
  const kindSel = document.getElementById('grd-line-kind');
  kindSel?.addEventListener('change', () => {
    /* ⛔머리 옵션(명부 밖 종류 표시, value="")은 «값이 아니다» — 고른 것으로 치지 않는다.
       disabled 라 마우스로는 못 고르지만 키보드·스크립트 경로가 남아 있다. 위 ①추가 select 의
       `if (!kind) return;` 과 «같은 가드»다(두 벌로 갈라 두지 않는다). */
    if (!kindSel.value) return;
    let cur = '';
    try { cur = (H.getLines(r, c) || [])[afterLi]?.type || 'body'; } catch (_) {}
    if (kindSel.value === cur) return;       // 같은 값 = 화면이 안 변한다(updateGridBlock 이 거절한다)
    const change = (extra) => _grdToastCellFail(H.patchLine(r, c, afterLi,
      { type: kindSel.value, ..._GRD_KIND_SHED, ...extra }));
    if (kindSel.value === 'image') {
      // 아이콘은 피커가 «먼저» 온다 — 취소하면 아무것도 안 바꾼다(빈 이미지 자리를 안 남긴다).
      window.openIconifyModal?.((picked) => {
        change({ imgSrc: _grdSvgToDataUri(picked.svg), height: picked.size || 64 });
      });
      return;
    }
    /* ⛔역할끼리 바꿀 땐 아무것도 덮지 않는다 — 글자를 그대로 둬야 한다(위 ⛔ 참조). */
    change(kindSel.value === 'gap' ? { height: 16 } : {});
  });
}

/** 줄바 요약 한 줄 — ⛔두 벌 만들지 마라.
 *  «처음 그릴 때»(_grdLineBarHtml)와 «제자리 갱신»(_grdRefreshSummary)이 이 함수 «하나»를 쓴다.
 *  한 곳만 고치면 타이포를 한 번 만질 때마다 옛 문구가 돌아온다(2026-09-25 R4 가 본 자리).
 *
 *  ★2026-09-25 R4 — 이미지·갭 줄에서도 「직접 지정 0 · 역할 기본 8」이라 «타이포 수»를 셌다.
 *    그 줄엔 타이포 필드가 뜻이 없다 — 옆 [↺ 기본] 단추가 그래서 disabled 다. 판정은
 *    이미 있던 gridLineHasText 하나로 가른다(새 판정을 만들지 않는다). */
function _grdSummaryText(r, c, li, line, host = null) {
  const head = host ? host.head(r, c, li) : `Row ${r + 1} · Column ${c + 1} · Line ${li + 1}`;
  if (!gridLineHasText(line)) {
    const t = line.type || 'body', kind = t === 'image' ? 'Image' : t === 'gap' ? 'Gap' : t.charAt(0).toUpperCase() + t.slice(1);
    return `${head} — ${kind} line · no typography`;
  }
  const nSet = _GRD_TYPO_FIELDS.filter(k => _grdHas(line, k)).length;
  return `${head} (${line.type || 'body'}) — ${nSet} overridden · ${_GRD_TYPO_FIELDS.length - nSet} from role`;
}

/* ══ 줄바(line bar) — 요약 + [종류▾] / [+ 줄 추가▾]·[줄 삭제]·[↺ 기본값으로] ══
 * ★Typography 절에서 분리됐다(2026-09-16) — 이전엔 «글자 줄»에서만 떴다(_grdResolveAddr 이
 *   텍스트 줄만 인정해서, prop-grid.js 옛 _grdTypoSectionsHtml 안에 같이 있었다). 이미지·갭
 *   줄, «빈 셀»도 줄을 추가/삭제할 수 있어야 하므로 _grdResolveAnyAddr 로 판정한 anyHit 을 받는다.
 * ⛔[↺ 기본값으로]만 텍스트 줄 전용이다 — 이미지·갭엔 타이포 필드가 없다. */
/* ★2026-09-23 — 아래 `!anyHit` 안내는 «블럭은 골랐는데 칸/줄은 아직 안 고른» 상태에서만 뜬다.
 *   옛 문구는 「칸이나 줄을 «클릭»하면」이었는데, 사용자는 «이미 칸을 클릭했다» —
 *   그 클릭이 «블럭»을 골랐고(2단 선택: 블럭 → 칸), 칸은 «한 번 더» 눌러야 잡힌다.
 *   ⛔안내가 «이미 한 일»을 시키고 있었다. 실측(격리 인스턴스, 창 1440×900):
 *     클릭 1회 → grid-block 선택됨, 칸 손잡이 «안 뜸» / 클릭 2회 → 뜸.
 *   ⛔2단 선택 «자체»는 안 바꾼다 — 블럭 드래그·이동이 거기 매달려 있다. 말을 맞춘다.
 *   ⚠️여기는 JSX 가 «아니다» — 템플릿 문자열이다. 중괄호 주석(JSX 식)을 넣으면 화면에 그대로 찍힌다. */
/* ★2026-09-25 R5 — 「캔버스를 클릭하라」가 «세 조각»으로 흩어져 있었다:
 *   ⑴ 여기(`!anyHit`) ⑵ _grdTypoSectionsHtml 의 `!hit` ⑶ 패널 맨 끝의 「글자는 …더블클릭해 고친다」.
 *   셋이 서로를 모른 채 각각 한 줄씩 썼고, ⑶ 은 `.prop-label`(56px 고정·overflow:hidden)에
 *   갇혀 «193px 중 56px»만 읽혔다(=R1).
 * ⇒ «지시»는 여기 한 문장으로 모은다 — 두 단계(칸 고르기 → 글자 고치기)를 한 줄에 잇는다.
 *   ⑶ 은 «지워지지 않고 이 문장에 흡수됐다»(R1 은 R5 에 흡수). ⑵ 는 지시를 버리고
 *   «이 절의 상태»만 말하게 바꿨다(Typography 절은 그대로 뜬다 — 빈 절 숨기기는 별건 R10).
 * ⛔이 문장을 «줄이 골라진» 갈래(아래)로 옮기지 마라 — 그 절은
 *   tests/dom/grid-cell-panel-handles.dom.spec.js G2 ⑵ 의 «닻»이라, 한 줄만 더해도
 *   「줄바가 기준선보다 아래로 밀렸다」가 빨개진다(Δ ≤ 0). */
/** ★D2ⓐ — 두 칸 안 줄의 «열 세로» 절(안내 절 #grd-nest-hint 밖 · 그 절엔 .prop-label 을 안 싣는 규약 — grid-nested-line-select A3). */
function _grdNestColVAlignHtml(nestHit, block) {
  if (!nestHit) return '';
  /* ★D2ⓐ(현빈 261110 · TWOCELL-ROW-DELETE-AND-ALIGN) — 이 줄이 든 «열»의 세로 자리. 칸 «세로 정렬»과 같은 세 단추(alignBtn object-v) · 값은 그 duo 줄의 cols[ci].valign(없으면 duo 전체 값 · 그것도 없으면 위). 깊이 1만. */
  let colVa = '';
  if (block && !nestHit.np.includes('/')) {
    try { const nestLine = getGridModel(block).cells[nestHit.r][nestHit.c].lines[nestHit.li]; colVa = nestLine.cols[Number(nestHit.np.split('.')[0])].valign || nestLine.valign || 'top'; } catch (_) { colVa = ''; }
  }
  return colVa ? `
    <div class="prop-section" data-scope="cell">
      <div class="prop-row" style="margin-bottom:0;">
        <span class="prop-label" title="이 열 안 내용의 세로 자리 — 두 칸 높이가 다를 때 보인다">세로 정렬 · 이 열</span>
        <div class="prop-align-group" id="grd-nest-valign-group">
          ${alignBtn('object-v', 'top', { label: 'Align top', title: 'Align top', active: colVa === 'top', attrs: { 'data-nva': 'top' } })}
          ${alignBtn('object-v', 'middle', { label: 'Align middle', title: 'Align middle', active: colVa === 'middle', attrs: { 'data-nva': 'middle' } })}
          ${alignBtn('object-v', 'bottom', { label: 'Align bottom', title: 'Align bottom', active: colVa === 'bottom', attrs: { 'data-nva': 'bottom' } })}
        </div>
      </div>
    </div>` : '';
}
/** ★중첩 안 줄을 골랐을 때의 «한 절» (T-200 커밋 ②, 현빈 「보이게만」).
 *  ⛔고치는 손잡이를 한 개도 안 내놓는다 — 그게 이 갈래를 고른 까닭 «전부»다.
 *    (patchCell{lineIndex} 가 중첩으로 못 내려간다 ⇒ 손잡이를 내면 전부 헛돈다.)
 *  ★문구는 `.prop-hint` 로 싣는다 — ⛔`.prop-label` 은 56px 고정이라 잘린다
 *    (이 패널에 「29%만 읽히던」 전례가 있다). 같은 패널의 다른 안내문과 «같은 부품»이다.
 *  ★주소를 «보여 준다» — 다음 사람이 무엇을 가리켜야 하는지 화면에서 바로 읽게. */
function _grdNestHintHtml(nestHit) {
  if (!nestHit) return '';
  const kind = (nestHit.line && nestHit.line.type) || 'body';
  return `
    <div class="prop-section" id="grd-nest-hint" data-scope="line">
      <div class="prop-section-title">줄 (중첩 칸 안)</div>
      <div class="prop-hint">이 줄입니다 — 중첩 칸 «안»의 ${_grdEsc(kind)} 줄</div>${/* ★1109t1A 게이트(지디) — 「아직 고치는 건…다음 판」·「주소 r,c…」 두 줄은 사용자에게 개발자 말·약속이라 지웠다(불필요한 프롭힌트) */ ''}
      <div class="prop-row" style="align-items:center;gap:6px;flex-wrap:wrap;">${nestHit.np.includes('/') ? '' : /* ★1109t1A2 깊이 1만 · 중첩 종류는 _GRD_KINDS 에 없다(E12/E13) · 사진/원은 우클릭(이미지 추가/원형 이미지 추가)과 같은 이름 · 만드는 꼴은 grdNewLineSpec('photo'|'circle') 한 곳 */
          _grdAddKindSelectHtml(_GRD_KINDS, _GRD_ADD_IMG_OPTS) + _GRD_DUP_DEL_BTNS()}
        <button id="grd-nest-outer-btn" class="prop-btn-sm" title="${_fc('Select the outer row that holds this cell (same as Esc)', '이 칸을 품은 바깥 줄을 고릅니다 (Esc 와 같음)')}">Select parent row</button>
      </div>
    </div>`;
}
const _grdEsc = (v) => String(v).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* [줄 복사]·[줄 삭제] — 바깥 줄바와 «두 칸 안» 줄(_grdNestHintHtml)이 같은 단추·같은 배선(_grdWireLineBar)을 쓴다. ⛔두 벌로 적지 마라. */
// 함수 = 그릴 때마다 깃발 읽음(읽어 들일 때 한 번이면 켬 영어 안 섬) · 글 바이트 무변
const _GRD_DUP_DEL_BTNS = () => `        <button id="grd-line-dup-btn" class="prop-btn-sm"
                title="${_fc('Duplicate this row right below (⌘Z to undo)', '이 줄을 그대로 한 벌 더 만들어 «바로 아래»에 넣습니다 (⌘Z 로 복원)')}">Duplicate row</button>
        <button type="button" id="grd-line-del-btn" class="prop-icon-btn"
                title="Remove" aria-label="Remove row">−</button>
`;
function _grdLineBarHtml(anyHit, block, host = null) {
  const H = host || _grdGridHost(block);
  if (!anyHit) {
    return '';   // 공용 S7(탑 판정 · g1 typo#15) — 줄 안 고름 = 줄바 절 안 그림(t2-05 그리드 꼴) · noHitHint 문장 = 블럭 이름줄 title(line-host _mountLineUi)
  }
  const { r, c, li, line } = anyHit;
  if (li === null) {
    /* 빈 셀 — 아직 줄이 하나도 없다. 첫 줄을 [+ 줄 추가 ▾] 로 고른다.
       ★「+ 텍스트 (T)」·「+ 갭 (G)」 단추는 그 select 가 갈음한다(같은 것이 두 벌이 된다).
       ⛔「+ 아이콘 (K)」는 남긴다 — 아이콘은 «피커 모달»을 여는 유일한 손잡이라 단축키 K 의
         짝으로 눈에 보여야 하고, tests/dom/grid-cell-panel-handles.dom.spec.js E0-c 가
         이 자리를 «하네스 자가점검»의 기준점으로 쓴다(그 id 가 없으면 그 검사가 눈이 먼다). */
    return `
    <div class="prop-section" data-scope="line" style="padding-bottom:4px;">${H.head(r, c, null) ? `
      <div class="prop-row" style="align-items:center;gap:6px;">
        <span class="prop-hint" style="flex:1;min-width:0;">${H.head(r, c, null)}</span>
      </div>` : ''}
      <div class="prop-row" style="gap:6px;flex-wrap:wrap;">
${_grdAddKindSelectHtml(H.kinds, H.kind === 'grid' ? _GRD_ADD_IMG_OPTS : '')}${H.kinds.includes('image') ? `
        <button id="grd-cell-add-icon-btn" class="prop-btn-sm" title="Add icon">Add icon (K)</button>` : ''}
      </div>
    </div>`;
  }
  const summary = _grdSummaryText(r, c, li, line, H);
  /* ★★★2026-09-26 «[줄 삭제] 는 이제 «언제나» 활성이다» — 현빈 지시.
       「여전히 빈칸으로 두고 싶은데 마지막 남은 줄은 삭제할 수 없다고 하네?」
     ~~[폐기 · 2026-09-26] `cellLineCount`(칸의 줄 수)를 세어 `canDeleteLine = cellLineCount > 1`
       로 마지막 한 줄에서 버튼을 `disabled` 로 잠갔다. title 도 「칸에 남은 마지막 줄은 지울
       수 없습니다」였다.~~
     ⛔그 잠금은 «그날까지 참이었다» — 까닭은 모델 입구에 모아 적어 뒀다
       (js/blocks/grid-block.js `_gridRejectLinesLength` 머리말).
     ★그래서 «칸의 줄 수를 세는 일 자체»가 이 자리에서 사라졌다 — 세어서 쓸 데가 없다.
       ⛔되살리지 마라. 「마지막 줄이면 무언가 다르게」가 이 파일에 다시 들어오면 ⌫(editor.js)와
         모델 입구(grid-block.js)와 셋이 갈린다 — 그 셋이 갈려 있던 것이 바로 오늘 고친 것이다. */
  /* ★★[↺ 기본] 도 여기 «없다» — 아래 「줄 꾸미기」 절로 옮겼다(2026-09-30).
       ⛔까닭은 «취향»이 아니라 실측이다: 이 줄의 폭은 211px 이고 [+ 줄 추가…▾]=100 ·
         [줄 복사]=50 · [줄 삭제]=50 · [↺ 기본]=47 ＋ 간격 18 = 265px 다. 넷은 «들어가지 않는다».
         2026-09-29 에 [줄 복사](티켓 ④)를 넣으면서 넷이 됐고, 그래서 단추가 두 줄로 갈라져
         G2 가 세 축에서 빨개졌다 — ⑴순증 +65(합격선 60) ⑵줄바 밀림 +30(합격선 0) ⑸단추 2줄.
         ⛔셋은 «다른 결함 셋»이 아니라 한 뿌리다: 이 줄의 줄바꿈. 그래서 고칠 곳도 여기 하나다.
       ★왜 [↺ 기본] 이 나가고 [줄 복사] 가 남나 — 되돌리기는 «드물게 쓰는 탈출구»이고 복사는
         «자주 쓰는 편집»이다. 그리고 자리가 뜻과 맞는다: 「줄 꾸미기」 절이 바로
         「이 줄에 손으로 준 값」을 다루는 절이고, 되돌리기는 그 값을 «전부 지우는» 일이다
         ([종류 ▾]가 같은 까닭으로 먼저 그리로 갔다 — 바로 아래 주석).
       ⚠️★이것이 「손잡이를 접이식 절에 숨겨 G2 를 0원으로 지나가는」 것인가 — 아니라고 본다.
         그 금지는 «새로 들인 손잡이»를 두고 한 말이고(G2 머리말), 이번에 새로 들인
         [줄 복사]는 «펴 둔 채»로 값을 치렀다(순증 +35 를 정직하게 낸다). 옮긴 것은 원래
         있던 드문 손잡이다. ⛔그래도 판단이니 적어 둔다 — 다르게 보면 되돌려라.
     ★[종류 ▾] 는 여기 «없다» — 아래 「줄 꾸미기」 절로 옮겼다(2026-09-23 실측).
       ⛔단추 줄(206px)에 끼우면 240px 패널을 넘고, «요약 줄»에 붙이면 요약이 123px 로 잘리는 데다
         줄바 절의 컨트롤이 두 줄에 걸쳐 G2 ⑸(「줄바 단추가 한 줄을 유지한다」)가 빨개진다.
         ⇒ 「이 줄의 종류」는 「이 줄 꾸미기」에 산다 — 자리가 뜻과도 맞고, 접힌 절이라 0px 다.
       ⇒ 요약은 폭을 되찾는다(123 → 211). 긴 글자는 그대로 말줄임으로 흘린다. */
  void line;
  return `
    <div class="prop-section" data-scope="line" style="padding-bottom:4px;">
      <div class="prop-row" style="align-items:center;gap:6px;">
        <span class="prop-hint" id="grd-line-summary" title="${summary}"
              style="flex:1 1 0;min-width:0;padding:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${summary}</span>
      </div>
      <div class="prop-row" style="align-items:center;gap:6px;flex-wrap:wrap;">
${_grdAddKindSelectHtml(H.kinds, H.kind === 'grid' ? _GRD_ADD_IMG_OPTS : '')}
${_GRD_DUP_DEL_BTNS()}      </div>
    </div>`;
}

/* 줄바 배선 — [+ 줄 추가]/[줄 삭제]/[↺ 기본값으로] + 빈 셀 3버튼(T/G/K). */
function _grdWireLineBar(block, addr, host = null) {
  const H = host || _grdGridHost(block);
  const hit = H.resolveAny(addr);
  if (!hit) return;
  const { r, c, li, line } = hit;

  if (li === null) {
    _grdWireKindSelects(block, r, c, null, H);
    document.getElementById('grd-cell-add-icon-btn')?.addEventListener('click', () => {
      expandSection('content');              // ★U0d — 아이콘 줄이 들어갈 Content 절을 편다
      window.openIconifyModal?.((picked) => {
        const imgSrc = _grdSvgToDataUri(picked.svg);
        grdToastImgFail(grdAddLine(block, { r, c }, null, { type: 'image', imgSrc, height: picked.size || 64 }, {}, H));
      });
    });
    return;
  }

  _grdWireKindSelects(block, r, c, li, H);
  document.getElementById('grd-line-dup-btn')?.addEventListener('click', (e) => {
    if (e.currentTarget.disabled) return;
    /* ★복수선택(티켓 ⑤)이면 «고른 줄 전부»를 한 벌씩 더 만든다.
       ⛔줄마다 grdDuplicateLine 을 부르지 «않는다» — 한 번 넣을 때마다 뒤 줄의 li 가 밀려서
         두 번째부터 엉뚱한 줄을 복사하게 되고, 히스토리도 N 칸이 쌓여 ⌘Z 를 N 번 눌러야 한다.
         한 문(patchCell{lines})으로 통째로 넣는다 — 이 파일의 넣기·지우기·옮기기와 같은 규약. */
    const _sel = (window.grdGetLineSel?.(block) || [])
      .filter(a => a && a.r === r && a.c === c && !a.np && Number.isInteger(a.li));
    if (_sel.length <= 1) {
      const res = grdDuplicateLine(block, { r, c }, li, H);
      if (res && res.ok) H.show({ r, c, li: res.li });
      return;
    }
    let curLines;
    try { curLines = H.getLines(r, c); } catch (_) { curLines = null; }
    if (!Array.isArray(curLines)) return;
    const picks = [...new Set(_sel.map(a => a.li))].filter(i => i >= 0 && i < curLines.length).sort((a, b) => a - b);
    if (!picks.length) return;
    if (curLines.length + picks.length > H.maxLines) {
      window.showToast?.(`⚠️ 줄 복사 실패: ${H.limitLabel} 최대 ${H.maxLines}줄`);
      return;
    }
    let copies;
    try { copies = picks.map(i => JSON.parse(JSON.stringify(curLines[i]))); } catch (_) { return; }
    const insertAt = picks[picks.length - 1] + 1;        // 고른 것 중 «마지막» 다음에 묶어서 넣는다
    const newLines = [...curLines.slice(0, insertAt), ...copies, ...curLines.slice(insertAt)];
    const prevActive = grdGetActiveLine(block);
    grdSetActiveLine(block, { r, c, li: insertAt });
    const res = H.commitLines(r, c, newLines);
    if (res && res.ok === false) { grdSetActiveLine(block, prevActive); _grdToastCellFail(res); return; }
    // 새로 생긴 줄들을 «선택 상태»로 이어 준다 — 연달아 또 복사하기 쉽게
    window.grdSetLineSel?.(block, copies.map((_, n) => ({ r, c, li: insertAt + n })));
    H.show({ r, c, li: insertAt });
  });
  document.getElementById('grd-line-del-btn')?.addEventListener('click', (e) => {
    if (e.currentTarget.disabled) return;
    let curLines;
    try { curLines = H.getLines(r, c) || []; } catch (_) { curLines = []; }
    /* ~~[폐기 · 2026-09-26] `if (curLines.length <= 1) return;` — 마지막 한 줄은 지우지 않았다.~~
       ★이 «둘째» 가드가 버튼 disabled 와 «따로» 앉아 있었다 — 즉 이 기능의 문은 둘이었다.
         버튼만 열고 여기를 남기면 「눌리는데 아무 일도 안 난다」가 된다(이 레포의 고질). */
    if (!curLines.length) return;      // 이미 빈 칸 — 지울 줄이 없다(방어)
    const newLines = curLines.filter((_, i) => i !== li);
    const newLi = Math.min(li, newLines.length - 1);
    /* ★커밋 거절 시 활성줄 원복 — grdAddLine(0920b)과 «같은 관용구»다.
       ~~0926 부터 이 길도 거절될 수 있다(블럭의 마지막 내용 칸 → EMPTY_CELL_LINES)~~
       ⇒ [정정 2026-09-27] 그 거절은 없어졌다(T-230). ★그래도 원복은 «남긴다» —
         상한(TOO_MANY_LINES)·모양(LINES_NOT_ARRAY)으로 여전히 거절될 수 있고,
         「거절인데 활성줄만 움직였다」가 이 레포의 고질이라 방어를 걷지 않는다. */
    const prevActive = grdGetActiveLine(block);
    grdSetActiveLine(block, newLines.length ? (H.addrOf ? H.addrOf(r, c, newLi) : { r, c, li: newLi }) : (H.outerAddr || null));   // ★중첩 열 주인은 np 주소
    const res = H.commitLines(r, c, newLines);
    if (res && res.ok === false) grdSetActiveLine(block, prevActive);
    grdToastImgFail(res);
  });
  /* ★[↺ 기본]의 배선은 여기 «없다» — 단추가 「줄 꾸미기」 절로 갔으니 배선도 같이 갔다
     (_grdWireLineSection). 두 함수가 다 돌아서 여기 둬도 «돌기는» 하지만, 단추와 배선이
     다른 절에 갈라져 있으면 다음 사람이 한쪽만 고친다 — 이 파일이 여러 번 물린 자리다. */
}

/* ══ 이미지 절 — anyHit.line.type === 'image' 일 때만 뜬다 ══════════════════
 * ★다른 블록의 「이미지 선택…」과 같은 방식(FileReader→dataURL)을 재사용한다
 *   (prop-simple-card.js cvb-card-img-btn · prop-zoom.js 선례). goya-asset:// 외부화는
 *   여기서 하지 않는다(그 둘도 안 한다 — 외부화는 저장 시점의 별도 관심사). */
/* ★1013t1B2 C4 — 주인(host)을 받는다(laurel 이 첫 «남의 주인»). ⛔host 를 안 주면(그리드) 산출 바이트 그대로 —
 *   tests/dom/bt2-safety T6 골든(tests/dom/fixtures/bt2-grid-panel-golden.json)이 증인.
 *   남의 주인(foreign)에서 다른 것: 폭(%)·「이미지 표시/내용 자르기」 절 숨김(크기 = 높이 하나 · 결정 B2-4) · 높이 잠금 없음
 *   (laurel 렌더가 높이를 «읽는다» — grid 의 E157 무시 규칙이 아니다) · 원 줄(채움·글자) 없음(그 손잡이는 grid 렌더 전용). */
/* ══ ★t5-13ⓐ 원형 이미지 «효과» (2026-10-26 S3 · 현빈 「원형이미지의 그림자 효과는 어떻게 주는지? (원형이미지 뿐아니라, 에셋들에 효과를 주고 싶음)」) ══
 * ★에셋 Effects 절을 ★그대로 부른다 — js/effects-registry.js fxSectionHtml / wireFxSection(⛔같은 그리개를 두 벌로 만들지 않는다).
 * ★그런데 그리드 원은 «블럭»이 아니라 그리드 모델의 «줄»이다 ⇒ 다시 그릴 때마다 요소가 새로 난다.
 *   ⇒ 카드에는 ★패널이 쥐는 «대리»(줄마다 하나 · 블럭·주소로 재사용 — 카드 열림 상태가 산다)를 넘긴다.
 *   ★대리의 dataset = 그 줄의 그림자 키 여섯(에셋과 같은 이름) — 패널을 그릴 때마다 «줄 → 대리»로 맞추고,
 *     카드가 대리를 고치면 감시자가 «대리 → 줄»(gridPreviewLine · 원 화면도 다시 그림)로 옮긴다.
 *   ★그리기는 grid-block.js 원 갈래가 그 키를 읽어 effects-shadow 의 같은 식으로 단다. 이력은 카드 쪽 규약 그대로(setFxShadow 의 push-before). */
const _GRD_FX_KEYS = ['fxShadow', 'fxShadowX', 'fxShadowY', 'fxShadowBlur', 'fxShadowColor', 'fxShadowOp'];
const _grdFxProxies = new WeakMap();   // block → Map(주소 → 대리)
function _grdFxProxyOf(block, r, c, li, np, line) {
  let m = _grdFxProxies.get(block);
  if (!m) { m = new Map(); _grdFxProxies.set(block, m); }
  const key = [r, c, li, np || ''].join(':');
  let px = m.get(key);
  if (!px) { px = document.createElement('div'); px.className = 'grd-img-circle'; m.set(key, px); }
  /* ★카드의 「추가」는 대리를 고친 «바로 그 자리»에서 패널을 다시 그린다(wireFxSection 의 again) — 감시자의 기록이
     아직 안 돌았다. ⛔그대로 끊으면 기록이 버려져 방금 켠 효과가 줄에 안 옮겨지고 아래 맞추기가 지운다.
     ⇒ 밀린 기록이 있으면 먼저 옮겨 적고, 그때는 대리가 참값이라 옛 줄 값으로 덮지 않는다. */
  const pending = px._grdFxObs?.takeRecords?.() || [];
  px._grdFxObs?.disconnect();
  if (pending.length && typeof px._grdFxSync === 'function') { px._grdFxSync(); return px; }
  _GRD_FX_KEYS.forEach((k) => {
    const v = line ? line[k] : undefined;
    if (v === undefined || v === null || v === '') delete px.dataset[k]; else px.dataset[k] = String(v);
  });
  return px;
}

const _GRD_IMG_H_LOCK = '자르기 전에는 높이를 정할 수 없습니다 — 그림 비율로 그려집니다';
const _GRD_IMG_CLIP_LOCK = '자르기 전에는 그림이 틀에 꼭 맞아 잘릴 것이 없습니다';
/** coreOnly — 그리드 자신(U1 틀)은 Image 절 «몸»만 받고 원 효과(Effects)·내용 자르기(Appearance)는 제 절로 따로 낸다. 줄 주인 빌려주기(line-host)는 옛 꼴 그대로. */
const _grdIsImgHit = (h) => !!(h && h.li !== null && h.line && h.line.type === 'image');
function _grdImageSectionHtml(anyHit, block, host = null, coreOnly = false) {
  if (!_grdIsImgHit(anyHit)) return '';
  const foreign = !!host && host.kind !== 'grid';
  const { r, c, line } = anyHit;
  /* ★158(현빈 직접 GO 2026-10-27 · GRID-IMG-HEIGHT-ZERO-IS-AUTO-BY-CONTRACT-01) — 「0 = auto」는 «계약»이다.
   *   그리는 쪽 셋이 다 `h > 0 ? 지정 : 기본`이다: 사각(grid-block.js _gridLineHtml `cropped = h > 0 && …` · 빈 틀 `hCss`)
   *   · 원(`d = h > 0 ? h : GRID_IMG_CIRCLE_D`) · 남의 주인 laurel(laurel-block.js `Number(ln.height) > 0 ? … : LAUREL_IMG_DEFAULT_H`).
   *   ⇒ 저장값 0 은 «기본으로 그려진다» — 칸은 비우고 placeholder(= 그 기본: auto · 지름 · imgDefaultH)가 말한다.
   *   이웃 칸과 같은 관용구다: 구분선 높이(grd-divider-h `|| ''` · placeholder = 렌더러 하한) · 반경(grd-img-radius).
   *   ⛔t6-04b 의 `gridNumOr(line.height, '')`(0 을 «0» 으로)를 되돌린 것 — 여백 줄 높이(0 이 진짜 0px)와 달리 여기 0 은 0px 로 안 그려진다.
   *   ⛔값은 안 바꾼다 — 패널을 열고 닫아도 모델 0 그대로(빈 칸은 사람이 «바꿀 때만» change → numWire 가 undefined = 같은 뜻).
   *   ⛔칸에 «auto» 글자를 넣지 않는다 — type=number 라 value 가 '' 로 바뀌고 되읽는 자(numWire · 커밋 가드)는 '' 만 안다. */
  const h = Number(line.height) > 0 ? Number(line.height) : '';
  const rad = Number(line.radius) || '';
  /* ★panel-height-disable — «크롭 없음» = 렌더러(grid-block.js _gridLineHtml 의 `cropped`)와 같은 판정: 세 값 중 하나라도 수면 크롭. 원은 따로(지름). */
  const hLocked = !foreign && line.imgShape !== 'circle' && ![line.imgSizePct, line.imgPosX, line.imgPosY].some(v => v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v)));
  /* ★2026-09-25 R6 — `widthPct` 는 «모델·렌더러가 이미 읽는» 이름인데 패널엔 그 값을 주는
   *   손잡이가 «0개»였다. 명부(grid-block.js GRID_LINE_FIELDS)에 있고, `_gridLineHtml` 이
   *   `Number(line.widthPct)` 를 읽고, 바로 아래 줄 꾸미기 절의 `imgFull` 판정도 그 값을 읽는다.
   *   ⇒ «값은 사는데 손잡이가 없어» 캔버스 코너 드래그(js/grid-cell-resize.js)가 유일한 길이었다.
   *     그래서 「그림이 칸 안에서 안 움직인다」가 풀리지 않았다 — 폭이 100%면 렌더러의
   *     `wp < 100` 가드 때문에 정렬이 안 먹는데, 폭을 줄일 데가 패널에 없었다.
   * ⛔저장 포맷은 «한 글자도» 안 바뀐다 — 이미 명부에 있는 이름이다. 새 필드가 아니다.
   * ★빈 칸 = «폭 지정 없음» = 렌더러 기본 100%(grid-block.js `_gridLineHtml` 의 `: 100`).
   *   그래서 placeholder 가 "100" 이다(장식이 아니라 «역할 기본값» — 숫자칸 규약 ⑶). */
  const wpN = Number(line.widthPct);
  const wp = Number.isFinite(wpN) ? wpN : '';
  /* ★원형(현빈 2026-10-01) — imgShape:'circle' 이면 렌더러가 폭(%)·모서리 반경을 «안 읽는다»(지름 = 높이).
   *   안 읽는 칸을 그대로 두면 「눌리는데 아무 일도 안 난다」가 된다(이 파일 머리말의 고질) ⇒ 숨기고, 높이는 «지름»으로 부른다.
   * ⛔사각↔원 «바꾸기» 단추를 이 절에 두지 않는다 — 2026-09-25 현빈 「캔버스에서 다 직관적으로 조작이 가능한거잖아?」로
   *   이 절의 단추를 «이미지 선택/교체» 하나로 줄였다(grid-img-crop P1 이 잠금). 바꾸기는 캔버스 우클릭
   *   (#bcm-grid-img-circle — 이미지 줄 위에선 「원형으로/사각으로 바꾸기」)에 있다. 숨긴 칸도 «줄은 남는다»(P1 의 줄 수 4). */
  const circle = !foreign && line.imgShape === 'circle';
  const _ifgIcon = circle && !!block?.dataset?.ifgPreset && (!line.imgSrc || !!window.ifgIsIconSrc?.(line.imgSrc));   // 0.9.13 110행 — 인포그래픽 원 줄 = 아이콘(Iconify) · 사진이면 옛 길
  /* ══ ★★G20 원 «채움색» · 원 «안 글자» (현빈 2026-10-07 · 길은 지디 ⒜「작은 길」 ＋ ㉠-a) ════════════
   * ★★왜 ★패널이고 ★캔버스가 아닌가 (지디 2026-10-07 ㉠-a 판정 — ⛔되돌리기 전에 이 네 줄을 읽어라)
   *   원형 줄의 ★더블클릭은 ★이미 ★둘 다 차 있다(실측 js/block-drag.js 2306~2319 ＋ 그 위 가지):
   *     · ★빈 원   → ★파일 선택기(그림 넣기)
   *     · 그림 든 원 → ★크롭 편집(enterGridImageEditMode)
   *   그리고 `_gridEditable` 은 ★넓히면 안 된다고 못 박혀 있다(block-drag.js 134~136 —
   *   「넓히면 이미지/갭 줄에 contenteditable 이 붙는 부작용」). ⇒ ★글자가 들어갈 제스처가 ★없다.
   *   ⛔빈 원의 더블클릭을 글자로 돌리는 안(㉠-b)은 ★안 간다 — ★«그림 넣는 길»이 사라진다.
   *     ★새 기능이 ★옛 동작을 갉아먹는 꼴이라, ★지디가 그 까닭으로 ★기각했다.
   * ★현빈 2026-09-25 「캔버스에서 다 직관적으로 조작이 가능한거잖아?」와의 관계 — ★부딪치지 않는다.
   *   그 결정은 ★«크롭 손잡이»에 대한 것이고(그래서 이 절의 단추가 하나로 줄었다), ★«글자 입력»은
   *   ★그때 없던 요구다. ★이 해석을 지디가 2026-10-07 에 ★확인했다.
   * ★★줄은 ★원일 때만 는다 — tests/dom/grid-img-crop.dom.spec.js ★P1(「단추 1개 · 줄 4개」)은
   *   ★사각(크롭) 장면을 재므로 ★초록 그대로다. 「막을 때만 넣는다」는 바로 위 panel-height-disable 의 ★같은 규율.
   * ⛔`value=` 로 ★사람 글자를 ★안 싣는다 — 따옴표가 속성을 깬다. 배선에서 ★`.value` 로 넣는다(T-049 와 같은 결).
   * ★글자색·크기는 ★글자가 ★있을 때만 — 없으면 렌더러가 그 둘을 ★안 읽어(입구가 거절한다)
   *   「눌리는데 아무 일도 안 난다」가 된다. 그게 이 파일 머리말의 고질이다.
   * ⛔타이포 절(buildTypographySectionHtml)은 ★안 연다 — `gridLineHasText` 가 원형 줄엔 ★false 다(산출 최상위가
   *   `.grd-img-frame` 이라서). 열면 자간·기울임처럼 ★원이 안 읽는 손잡이가 같이 뜬다. */
  const cBgRaw  = typeof line.bg === 'string' ? line.bg : '';
  const cTxtRaw = typeof line.text === 'string' ? line.text : '';
  const cColRaw = typeof line.color === 'string' ? line.color : '';
  const cFs     = Number(line.fontSize) || '';
  const circleRows = !circle ? '' : `
      <div class="prop-color-row">
        <span class="prop-label" title="원을 솔리드 색으로 채웁니다 — 그림이 없으면 체커무늬 대신 이 색이 보입니다">Fill</span>
        ${window.colorFieldHTML({ idPrefix: 'grd-img-cbg', hex: swatchHex(cBgRaw, '#e8e8e8'), alpha: parseAlphaFromColor(cBgRaw), label: 'Circle fill' })}
      </div>
      <div class="prop-row">
        <span class="prop-label" title="원 «안» 가운데에 들어갑니다. 넘치면 원 모양으로 잘립니다 · 여러 줄 가능(t5-12)">Text</span>
        <textarea class="prop-input" id="grd-img-ctext" rows="2" placeholder="${_fc('Text inside the circle', '원 안에 넣을 글자')}" style="flex:1 1 0;min-width:0;font-size:11px;min-height:36px;resize:vertical;background:#1a1a1a;color:#e5e5e5;border:1px solid #333;border-radius:4px;padding:4px 8px;"></textarea>
      </div>
      <div class="prop-row" style="align-items:center;gap:6px;">
        <select class="prop-select" id="grd-circle-kid-add" style="flex:1 1 0;min-width:0;width:auto;" aria-label="Add to circle"
                title="Add to circle — place blocks on the circle (several, several rows) · edit text on the canvas">
          <option value="">＋ 블럭 넣기 (원 위)…</option>
          ${(window.ICB_CHILD_KIND_LABELS || []).map(([k, ko]) => `<option value="${k}">+ ${ko}</option>`).join('')}   <!-- ⛔import 안 함: 단위 하네스가 이 파일을 tmp 로 옮겨 import 를 글자로 바꾼다 -->
        </select>
      </div>${cTxtRaw === '' ? '' : `
      <div class="prop-color-row">
        <span class="prop-label" title="Circle text color">Text color</span>
        ${window.colorFieldHTML({ idPrefix: 'grd-img-ctcol', hex: swatchHex(cColRaw, GRID_ROLES.body.color), alpha: parseAlphaFromColor(cColRaw), label: 'Circle text color' })}
      </div>
      <div class="prop-row">
        <span class="prop-label" title="Circle text size">Text size</span>
        <input type="number" class="prop-number" id="grd-img-ctsize" aria-label="Circle text size" min="6" max="200" placeholder="${GRID_ROLES.body.size}" value="${cFs}">
      </div>`}`;
  /* ★2026-09-25 현빈 — 이 절에 있던 단추 «셋»을 없앴다(「캔버스에서 다 직관적으로 조작이
   *   가능한거잖아?」). ⛔되살리기 전에 «어디로 갔는지»부터 읽어라 — 기능이 죽은 게 아니라
   *   손잡이가 «한 벌»로 합쳐진 것이다. 두 벌이 되면 둘이 따로 늙는다.
   *     · 「프레임 안에서 맞추기…」 → 캔버스 «더블클릭»(js/block-drag.js:2107 →
   *       image-handling.js enterGridImageEditMode). 지운 단추의 title 이 스스로
   *       「캔버스에서 더블클릭해도 같습니다」라고 적고 있었다 — 같은 함수, 같은 편집기다.
   *     · 「이미지 제거」 → ⑴ 바로 위 줄바의 «줄 삭제»(grd-line-del-btn — 같은 파일
   *       _grdWireLineBar, 핸들러가 «한 글자도 안 다른» 같은 코드였다) ⑵ 우클릭 「이미지 삭제」
   *       (index.html bcm-grid-img-del → block-factory.js). 셋 다 같은 patchCell{lines} 경로다.
   *       ★T-009 버그A(imgSrc만 비우면 회색 placeholder 가 남는다)는 그 둘이 계속 막는다 —
   *       둘 다 «줄 자체»를 지우지 imgSrc 를 비우지 않는다.
   *     · ★「크롭 초기화」 → «대체가 없다». 현빈이 조건부로 없애라 하셨고(「에셋블록에도 같은
   *       기능이 있으면 편집모드 안으로 옮기고, 아니면 없어도 될듯해」), 에셋 패널엔 없다
   *       (prop-asset.js 의 asset-bg-clear 는 «배경색» 초기화지 크롭이 아니다). ⇒ 지웠다.
   *       ⚠️그래서 크롭을 «지우는» 길은 지금 ⌘Z 뿐이다(편집기는 크롭을 쓰기만 하고 못 지운다
   *         — image-handling.js beforeCommit 이 세 값을 «항상» 쓴다). 되살릴 일이 생기면
   *         현빈 조건대로 «편집모드 안»에 넣어라. 이 절로 되돌리지 마라. */
  return `
    <div class="prop-section" id="grd-img-section" data-scope="line">
      <div class="prop-section-title">Image</div>
      <div class="prop-row">
        <button id="grd-img-pick-btn" class="prop-btn-full">${_ifgIcon ? (line.imgSrc ? 'Replace icon' : 'Choose icon') : (line.imgSrc ? 'Replace image' : 'Choose image')}</button>
      </div>
      <div class="prop-row"${(circle || foreign) ? ' style="display:none"' : ''}>
        <span class="prop-label" title="칸 안에서 그림이 차지하는 가로 폭(%). 100 이면 정렬이 안 보인다 — 줄일 데가 없어서다. 비우면 100.">Width</span>
        <input type="number" class="prop-number" id="grd-img-width-pct" aria-label="Image width" min="${IMG_MIN_PCT}" max="100" placeholder="100" value="${wp}">
      </div>
      <div class="prop-row">
        <span class="prop-label">${circle ? 'Diameter' : 'Height'}</span>
        <input type="number" class="prop-number" id="grd-img-height" aria-label="${circle ? 'Image diameter' : 'Image height'}" min="0" placeholder="${circle ? GRID_IMG_CIRCLE_D : foreign ? (host.imgDefaultH || 'auto') : 'auto'}" value="${h}"${hLocked ? ` readonly aria-disabled="true" title="${_GRD_IMG_H_LOCK}" style="opacity:var(--ui-disabled-opacity);cursor:not-allowed"` : ''}>
      </div>${/* ★panel-height-disable(2026-10-06 · APPROVED_BY: 지디 panel-height-disable) — E157 뒤 크롭 없는 그림 줄은 height 를 «그릴 때 무시»한다.
            칸이 열려 있으면 넣은 값이 «저장만» 되고 화면은 안 바뀐다(실측 B1: 645→645 · height:300 저장). ⇒ 막고 까닭을 보인다(말풍선 상하 여백 칸 선례 —
            prop-text-template.js txt-pv-bubble-hint). ⛔크롭 길로 커밋하는 ⒥ 는 새 동작 — 다음 판. 원(지름)·크롭된 줄은 그대로 읽으니 안 막는다.
            ⛔까닭 줄은 «막을 때만» 넣는다 — 다른 상태의 패널 바이트는 한 글자도 안 바뀐다. */
         /* ★U1(right-panel-unify · prop-hint ≤2) — 까닭 줄(#grd-img-height-hint)은 «막힌 칸의 title» 로 옮겼다(문구 그대로 · _GRD_IMG_H_LOCK). */ ''}
      <div class="prop-row"${circle ? ' style="display:none"' : ''}>
        <span class="prop-label">Radius</span>${/* ★T4④-⒝ — placeholder 는 «렌더러가 실제로 쓰는 폴백»이다. ⛔「0」을 손으로 적지 마라:
             빈 슬롯은 radius 가 비면 GRID_IMG_EMPTY_RADIUS(8)로 그려지는데 패널만 0 이라 말해서
             현빈이 「설정 안 했는데 왜 모서리가 있지?」를 물었다. 수는 grid-block.js 한 자리에서 끌어온다.
             (바로 위 높이 칸이 GRID_IMG_CIRCLE_D 로 같은 꼴을 이미 쓴다 — 새 관용구 0.) */ ''}
        <input type="number" class="prop-number" id="grd-img-radius" aria-label="Image radius" min="0" placeholder="${line.imgSrc ? 0 : GRID_IMG_EMPTY_RADIUS}" value="${rad}">
      </div>${circleRows}
    </div>${coreOnly ? '' : _grdCircleFxHtml(anyHit, block, host) + (foreign ? '' : _grdImageClipSectionHtml(anyHit, block))}`;
}
/** 원 그림 줄의 효과(그림자 등 — effects-registry fxSectionHtml 'grdc'). 원이 아니거나 남의 주인이면 빈 문자열. */
function _grdCircleFxHtml(anyHit, block, host = null) {
  if (!_grdIsImgHit(anyHit) || (host && host.kind !== 'grid') || anyHit.line.imgShape !== 'circle') return '';
  return window.fxSectionHtml?.(_grdFxProxyOf(block, anyHit.r, anyHit.c, anyHit.li, anyHit.np, anyHit.line), 'grdc', { plus: true }) || '';   // ★332 — 머리 ＋ → 종류 메뉴(한 꼴)
}
/** 그림 줄의 「이미지 표시 · 내용 자르기」 — 그림 줄일 때만. */
function _grdImageClipOfHit(anyHit, block) {
  return _grdIsImgHit(anyHit) ? _grdImageClipSectionHtml(anyHit, block) : '';
}

/* ══ ★1012t1 B1 「내용 자르기」 (현빈 1010t1c2 ㈁ — 그리드 이미지줄) ═══════════════════════
 * ★마크업·이름은 에셋(prop-asset.js asset-clip-toggle)·프레임(prop-frame.js)과 ★같다 — prop-row › prop-label 「내용 자르기」 › prop-toggle.
 * ★자리 = Image 절 «아래» 따로 선 Layout 절(에셋도 이 토글을 Layout 절에 둔다).
 *   ⛔Image 절 «안»에 넣지 않는다 — 그 절의 줄 수 4(선택·폭·높이·반경)는 현빈 2026-09-25 결정으로 잠겨 있다
 *     (tests/dom/grid-img-crop P1 · grid-circle-text G20-4 가 수로 단언한다).
 * ★판정은 ★렌더러가 그린 프레임에 묻는다 — js/clip-content.js 의 clipFamily/clipsContent(★표 한 자리).
 *   ⛔모델의 크롭 값을 여기서 다시 세지 않는다(렌더러 `cropped` 판정이 두 벌이 된다).
 *   ★window 로 부른다(import 0) — 이 파일을 싣는 유닛 하네스가 import 를 «필요한 이름만» 대역으로 싣는다.
 * ★원은 ★절째 안 낸다 — 원은 «자름이 곧 모양»이라 끄면 원이 사각이 된다.
 * ★크롭 없는 줄(gridPlain)은 그림 = 틀 크기라 잘릴 것이 없다 ⇒ 막고 까닭을 보인다(바로 위 「높이(px)」 hLocked 와 같은 꼴). */
function _grdImageClipSectionHtml(anyHit, block) {
  if (!anyHit || !anyHit.line) return '';   /* Q11(현빈 261112) — 원도 절을 낸다: 끔 = 원 밖으로 그림이 보임(원 바탕은 남음). 옛 «원은 절째 안 낸다»를 바꿨다. */
  const { r, c, li } = anyHit;
  const frame = block?.querySelector?.(`.grd-img-frame[data-r="${r}"][data-c="${c}"][data-line="${li}"]`);
  const fam = frame ? window.clipFamily?.(frame) : null;
  const locked = fam !== 'gridCrop' && fam !== 'gridCircle';   /* 일반 줄(gridPlain)만 잠금 유지 */
  const on = !!(frame && window.clipsContent?.(frame));
  return `
    <div class="prop-section" data-scope="line">
      <div class="prop-section-title">이미지 표시</div>
      <div class="prop-row">
        ${checkHTML({ id: 'grd-img-clip-toggle', label: 'Clip content', checked: on, blockedWhy: locked ? _GRD_IMG_CLIP_LOCK : '', attrs: locked ? 'disabled' : '' })}   <!-- 현빈 261123 «온/오프 = 체크» — 막힘 = disabled 그대로 + 까닭 title(aria-disabled) -->
      </div>
    </div>`;   /* ★U1 — 까닭 줄(#grd-img-clip-hint)은 막힌 토글의 title 로(prop-hint ≤2) */
}

function _grdWireImageSection(block, addr, host = null) {
  const foreign = !!host && host.kind !== 'grid';   // ★1013t1B2 C4 — 위 _grdImageSectionHtml 머리말
  const hit = host ? host.resolveAny(addr) : _grdResolveAnyAddr(block, addr);   // 그리드 주인의 resolveAny = _grdResolveAnyAddr(같은 답) · 중첩 주인(NS)은 np 줄
  if (!hit || hit.li === null || !hit.line || hit.line.type !== 'image') return;
  const { r, c, li } = hit;

  document.getElementById('grd-img-pick-btn')?.addEventListener('click', () => {
    /* 0.9.13 110행 — 인포그래픽 원 줄 = Iconify(파일 창 아님 · 현빈 1017t1i2 «인포그라피 블럭에서는 이미지 넣을 일이 없어») · 넣기 = grid-ifg-icon-pick ifgInsertIntoSelectedLine 한 문 */
    if (!foreign && block.dataset.ifgPreset && window.ifgSelectedIconLine?.() && typeof window.openIconifyModal === 'function') {
      window.openIconifyModal((picked) => { window.ifgInsertIntoSelectedLine?.(picked); }, { hideSize: true, prefix: window.ifgIconLook?.(block)?.set });
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files[0];
      /* ★사람이 고른 파일이다 — «바이트»로 거르고(grdImageFileOk), 커밋은 trusted 로 보낸다.
         MCP/IPC 용 문자열 캡(GRID_IMG_MAX_CHARS)은 여기 적용하지 않는다(2026-09-20). */
      if (!grdImageFileOk(file)) return;
      /* ★E91 — 값은 grdPickedImageSrc 한 벌(자산 URL · 없으면 data URL). */
      grdPickedImageSrc(file).then(got => {
        if (!got) return;
        /* ★1013t1B2 — 남의 주인은 «그 주인의 문»(patchLine)으로 쓴다. ⛔trusted 는 그리드 문의 문자열 캡(GRID_IMG_MAX_CHARS) 면제다 —
           남의 문엔 그 캡이 없다(laurel cellLines 는 MCP 에 안 열렸다 · 결정 B2-9). 게이트(grdImageFileOk)는 위에서 한 벌로 같이 지난다. */
        grdToastImgFail(foreign ? host.patchLine(r, c, li, { imgSrc: got.src }) : window.updateGridBlock?.(block.id,
          { patchCell: { r, c, lineIndex: li, ...(addr.np ? { np: addr.np } : {}), imgSrc: got.src } }, { trusted: true }));
      });
    };
    input.click();
  });

  /* ★하한·상한은 «칸 자신의 min/max 속성»이 정본이다(js/props/prop-number-commit-guard.js 의
     규약 — 가드가 그 속성으로 클램프하고 칸에 되쓴다). 여기 lo/hi 는 그 뒤에 오는 «두 번째 그물»이다.
     ⛔두 수를 손으로 적지 마라 — 폭(%)의 5 는 js/grid-cell-resize.js 의 IMG_MIN_PCT 에서 온다
       (캔버스 코너 드래그가 쓰는 바로 그 하한. 두 길이 같은 범위를 쓰게). */
  const numWire = (id, field, lo = 0, hi = Infinity) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      const raw = String(e.target.value).trim();
      const v = raw === '' ? undefined : Math.max(lo, Math.min(hi, parseInt(raw, 10) || 0));
      if (foreign) { host.previewLine(r, c, li, { [field]: v }); host.mark(addr); }   // ★1013t1B2 — 남의 주인(코너 핸들은 그리드 전용)
      else {
        gridPreviewLine(block, r, c, li, { [field]: v }, addr.np);
        _grdSyncLineMark(block, addr);   // 재렌더가 마커를 지웠다 — 다시 붙인다
      }
      window.pushHistory?.();
      window.scheduleAutoSave?.();
      if (foreign) return;
      window.showGridImageResizeHandle?.(block);   // ★폭/높이가 바뀌면 코너 핸들 자리도 따라가야 한다
    });
  };
  /* ⚠️★알고 남기는 비대칭 — 「폭(%)」·「높이(px)」 입력은 프레임만 바꾸고 «크롭은 안 되환산한다».
   *   코너 핸들은 되환산한다(js/overlay-handles.js: 그림을 제자리에 두고 프레임만 바꾼다).
   *   ⇒ 크롭을 맞춰 둔 줄에서 이 두 입력으로 상자를 바꾸면 그림이 «같이» 늘었다 줄었다 한다.
   *   왜 안 맞췄나 — 이 입력들은 «연속 input» 경로(gridPreviewLine)라 드래그처럼 시작/끝이
   *     없다. 되환산하려면 「어느 시점의 기하를 못으로 박을 것인가」를 먼저 정해야 하는데,
   *     타자 한 글자마다 못을 박으면 값이 누적으로 떠내려간다(입력 «중»에 기준이 바뀐다).
   *   ⇒ 이건 «별건»이다. 여기서 몰래 하지 않는다. 지금 할 수 있는 정직한 처방은:
   *       ⑴ 사실을 적는다(이 주석) ⑵ 크롭 맞추기는 «캔버스»로 한다 — 코너 핸들, 또는 더블클릭
   *   ★2026-09-25 — ⑶ 이 «없어졌다». 예전엔 「어긋나면 「크롭 초기화」로 되돌릴 길을 둔다」였는데
   *     그 단추를 현빈 지시로 지웠다(위 _grdImageSectionHtml 의 주석에 까닭). ⇒ 지금 어긋난 크롭을
   *     «지우는» 길은 ⌘Z 뿐이다 — 편집기는 크롭을 쓰기만 하고 못 지운다. 비대칭이 남은 채로
   *     되돌릴 길이 하나 줄었으니 ⑵ 로 가는 안내가 그만큼 더 중요해졌다.
   *   ⛔이 문단을 지우려면 «먼저 고치고» 지워라. */
  numWire('grd-img-width-pct', 'widthPct', IMG_MIN_PCT, 100);
  numWire('grd-img-height', 'height');
  numWire('grd-img-radius', 'radius');

  /* ★1012t1 B1 「내용 자르기」 — 값은 줄 모델 `clipContent`(= data-clip-content 의 dataset 이름 그대로 · 새 이름 0).
   *   ★계열 기본값과 같아지면 ★키를 지운다(undefined = 키 삭제 · 에셋 prop-asset.js 와 같은 «옛 바이트 보존» 규약).
   *   ★기본값은 표(js/clip-content.js gridCrop)에서 묻는다 — ⛔여기 true/false 를 손으로 들지 않는다.
   *   ★push-after(적용 먼저, pushHistory 나중) — tests/unit/prop-push-after PA-1 규약 · 한 번 = 이력 한 걸음. */
  document.getElementById('grd-img-clip-toggle')?.addEventListener('change', (e) => {
    const want = !!e.target.checked;
    const fr = block.querySelector(`.grd-img-frame[data-r="${r}"][data-c="${c}"][data-line="${li}"]`);
    /* Q11 — 기본값은 «그 프레임의 계열»로 표에 묻는다(원 gridCircle · 크롭 gridCrop). ⛔계열을 손으로 들지 않는다(폴백 'gridCrop' 도 없앰 · clip-content-roster A6).
       계열을 못 가르면 null ⇒ want 와 안 같아 값을 그대로 적는다(지우지 않는 쪽 = 안전). */
    const fam = window.clipFamily?.(fr);
    const dflt = window.clipsContentFor?.(fam, undefined);
    gridPreviewLine(block, r, c, li, { clipContent: want === dflt ? undefined : want }, addr.np);
    _grdSyncLineMark(block, addr);   // 재렌더가 마커를 지웠다 — 다시 붙인다
    window.scheduleAutoSave?.();
    window.showGridImageResizeHandle?.(block);
    window.pushHistory?.('그리드 이미지 내용 자르기');
  });

  /* ══ ★★G20 원 «채움색» · 원 «안 글자» 배선 (현빈 2026-10-07) ═══════════════════════
   * ★이력은 ★제스처마다 ★«한 걸음»이다 — 이 레포의 두 관용구를 ★그대로 빌린다(새 꼴을 만들지 않는다):
   *   · 색(연속 input ＋ 끝에 커밋) = `wireColorField` 의 onApply/onCommit — ★_grdWireBlockBgSection(grd-bbg)과 같은 꼴.
   *     onApply 는 ★이력 없이 모델·화면만 고치고(gridPreviewLine), onCommit 이 ★push-after 한 칸.
   *   · 숫자·글자(discrete change) = 바로 위 `numWire` 와 같은 꼴 — ★push-before 한 칸 ＋ gridPreviewLine.
   * ★★수로 쟀다(실측 2026-10-07 · `getHistoryTip().len/pos`) — 「걸음」으로 적는다:
   *     `updateGridBlock` ★한 문 = 스택 ★칸 ＋2(안의 push-before ＋ 래퍼 끝표본) · ★⌘Z ★한 걸음.
   *     이 절의 네 손잡이도 ★각각 ★한 걸음이다 — tests/dom/grid-circle-text.dom.spec.js ★G20-5 가 ★수로 단언한다.
   * ⛔래퍼(js/model-update-history.js)는 ★안 건드린다. ⛔`updateGridBlockRaw` 도 ★안 쓴다 —
   *   그 길은 ★«한 제스처가 두 칸을 건드릴 때»의 처방이고(grdMoveLineToCell), 이건 ★한 칸 한 문이다.
   * ★`_grdSyncLineMark` 를 ★같이 부른다 — 재렌더가 줄 마커를 지운다(numWire 와 같은 뒷정리).
   * ⛔`window.colorFieldHTML`·`window.wireColorField` 를 ★window 로 부른다(import 로 늘리지 마라) —
   *   unit 하네스가 color-picker.js 를 «필요한 이름만» 대역으로 싣기 때문이다(이 파일 2157행의 그 실측). */
  const _cLive = (fields) => {
    gridPreviewLine(block, r, c, li, fields, addr.np);
    _grdSyncLineMark(block, addr);
    window.scheduleAutoSave?.();
  };
  if (hit.line.imgShape === 'circle') {
    window.wireColorField?.('grd-img-cbg', {
      initialAlpha: parseAlphaFromColor(typeof hit.line.bg === 'string' ? hit.line.bg : ''),
      onApply: (col) => _cLive({ bg: col }),
      onCommit: () => window.pushHistory?.(),
    });
    /* ★t5-12ⓑ 「＋ 블럭 넣기 ▾」 — 고르면 바로 넣고 머리로 되돌린다(G14 서클 패널과 같은 꼴 · 넣는 길은 addGridCircleChild 한 벌). */
    const _kidAdd = document.getElementById('grd-circle-kid-add');
    _kidAdd?.addEventListener('change', () => {
      const kind = _kidAdd.value;
      _kidAdd.value = '';
      if (!kind) return;
      window.addGridCircleChild?.(block, { r, c, li }, kind);
    });
    const tIn = document.getElementById('grd-img-ctext');
    if (tIn) {
      tIn.value = typeof hit.line.text === 'string' ? hit.line.text : '';   // ⛔value= 속성으로 안 싣는다(따옴표가 속성을 깬다)
      tIn.addEventListener('change', () => {
        const v = tIn.value;
        /* ★빈 글자는 «키를 지운다» — `''` 를 남기면 렌더러가 글자칸을 안 그리는데 저장본엔 키가 남고,
           패널의 「글자색·크기」 줄이 뜨는 조건(cTxtRaw !== '')과 어긋난다. undefined = 키 삭제(그 계약). */
        _cLive({ text: v === '' ? undefined : v });
        /* ★★★적용 먼저, pushHistory ★나중(= push-after) — ⛔순서를 되돌리지 마라 (2026-10-07 실측)
         *   ⒜ 소스 게이트 `tests/unit/prop-push-after.test.mjs` ★PA-1 이 ★push-before 꼴을 잡는다:
         *      「앞 편집이 push-after 면 이 변경은 ★자기 칸을 못 갖고 ⌘Z 한 번에 «두 편집»이 같이 사라진다」
         *      ★이 절에서 ★그 조건이 ★실제로 선다 — ★바로 위 「채움」 색이 ★push-after 다(wireColorField onCommit).
         *   ⒝ ★★그리고 ★수로 쟀다 — ★Δ(히스토리 칸 수), 같은 제스처 「색 → 글자」:
         *        push-before(옛)            : 색 ＋1 · ★글자 ★＋0   ← ★글자가 자기 칸을 ★못 만든다
         *        pushHistory 를 아예 뺀 판   : 색 ＋1 · ★글자 ★＋0   ← ★옛 꼴과 ★구분이 안 된다(= 죽은 코드였다)
         *        ★push-after(이 꼴)         : 색 ＋1 · ★글자 ★＋1   ← ★고쳐진다
         *   ⒞ ⚠️⌘Z 는 ★두 꼴 ★모두에서 «동작했다» — `ensureHistoryCheckpoint` 가 첫 되돌리기에서
         *      «현재 상태» 칸을 만들어 ★구해 주기 때문이다. ⇒ ★★행위(⌘Z)만 보는 검사로는 ★못 가른다.
         *      ★그래서 G20-5·G20-10 이 ★«칸 수»를 단언한다 — ⛔그 단언을 지우면 이 자리가 ★무방비가 된다.
         *   ⛔`numWire`(폭·높이·반경·글자크기)는 ★옛 꼴 그대로다 — ★PA-1 명부에 면제로 올라 있고
         *     ★이번에 안 쟀다(범위 밖). ★같은 병일 수 있다 ⇒ 고치려면 ★따로 재고 따로 커밋해라. */
        window.pushHistory?.();
        window.showGridProperties?.(block);   // ★글자가 생기면 「글자색·크기」 줄이 뜨고, 지우면 진다
      });
    }
    if ((typeof hit.line.text === 'string' ? hit.line.text : '') !== '') {
      window.wireColorField?.('grd-img-ctcol', {
        initialAlpha: parseAlphaFromColor(typeof hit.line.color === 'string' ? hit.line.color : ''),
        onApply: (col) => _cLive({ color: col }),
        onCommit: () => window.pushHistory?.(),
      });
      numWire('grd-img-ctsize', 'fontSize', 6, 200);
    }
    /* ★t5-13ⓐ — 원 «효과»(그림자). 카드 배선은 에셋과 같은 함수 · 대리 → 줄 옮겨 적기는 감시자 하나. */
    if (!foreign) {
      const px = _grdFxProxyOf(block, r, c, li, addr.np, hit.line);
      window.wireFxSection?.(px, 'grdc', () => window.showGridProperties?.(block));
      const attrs = _GRD_FX_KEYS.map((k) => 'data-' + k.replace(/[A-Z]/g, (ch) => '-' + ch.toLowerCase()));
      px._grdFxSync = () => {
        const fields = {};
        _GRD_FX_KEYS.forEach((k) => { fields[k] = px.dataset[k] !== undefined ? px.dataset[k] : undefined; });
        _cLive(fields);
      };
      px._grdFxObs = new MutationObserver(() => px._grdFxSync());
      px._grdFxObs.observe(px, { attributes: true, attributeFilter: attrs });
    }
  }
}

/* ══ 칸 꾸미기 절 — 칸 배경색·안쪽 여백·모서리·«칸 단위» 정렬 ═══════════════
 * ★렌더러는 이 다섯을 «이미» 읽는다(grid-block.js renderGridBlock 의 pick(...)) 하고,
 *   모델도 patchCell 로 «이미» 받는다. 없던 것은 «패널에 누를 데»뿐이라 여기서는 그
 *   손잡이만 낸다 — 데이터·렌더러는 한 글자도 안 건드린다.
 *
 * ~~[폐기 · T-178 2026-09-23]~~ 아래 세 문단은 «2026-09-23 이전»에 참이었다. 지우지 않는다.
 *   ~~★★행 0 은 «열 그 자체»다(row 0 = cols[].lines). 그래서 0행 칸에 준 값이 실제로 쓰이는
 *     자리는 cols[c] 이고, 렌더러 폴백 `pick = (k) => (cell[k] !== undefined ? cell[k] : col[k])`
 *     때문에 «자기 값이 없는 아래 행 칸»들이 그 값을 물려받는다 — 그 칸들의 저장값은 비어 있는데
 *     화면만 따라 칠해진다.~~
 *   ~~⇒ 이 레포가 이미 한 선택을 그대로 쓴다: «동작을 바꾸는 대신 사실을 적는다».
 *     바로 아래 그리드 피커의 「줄이면 잘린 칸 내용은 사라진다」가 «같은 꼴»이고, 그 주석이
 *     이유까지 적어 뒀다(적대검수 Q3). 상속을 끊는 것은 데이터 모델·저장·되돌리기에 파장이
 *     커서 «별건»이다 — 여기서 몰래 하지 않는다.~~
 *   ~~⇒ 0행 칸을 고르면 절 제목과 힌트가 «이 열 전체에 적용된다»고 말한다. 보인 대로 된다.~~
 *   까닭 — 그 «별건»이 T-178 로 발주되어 끝났다(2026-09-23). 「사실을 적는다」는
 *     «고칠 수 없을 때»의 차선이었고, 이제 고쳐졌으므로 그 문구를 그대로 두면 «거짓»이 된다.
 *   ★지금의 사실:
 *     · 행 0 칸의 꾸밈은 dataset.cells[0][c] 에 «그 칸의 값»으로 저장된다 — 아래 행에 안 번진다.
 *     · 열 전체 기본값은 «따로» 있다(cols[c] 의 꾸밈 = patchCol). 렌더러 폴백은 그대로다.
 *     · 행 0 의 «줄 내용»만 여전히 cols[c].lines 하나다(단일 진실원 — 이건 안 바뀌었다).
 *   ⇒ 그래서 절 제목·힌트가 이제 «모든 행에서 같은 말»을 한다(아래 _grdCellSectionHtml).
 *
 * ★접힘이 기본이다(패널이 이미 길다). 접힘 상태는 «블록별 WeakMap» — _grdActiveLine 과 같은 집.
 *   ⛔DOM 노드 참조·전역 Set 으로 들지 마라 — renderGridBlock 이 innerHTML 을 통째로 갈아끼워
 *     매 조작마다 죽는다(이 파일 머리글이 같은 말을 적어 뒀다).
 */
/* ★[1017t1d2 · 2026-10-17] `_grdOpenSections`/`_grdSecOpen`/`_grdSecToggle` 몸통은
 *   js/props/_helpers.js 로 옮겼다(카드 패널의 「Card Grid」 절이 ★같은 부품을 쓰면서 둘째
 *   소비자가 생겨 «공용 자리»가 됐다). 이름은 import 별칭으로 그대로 유지해 아래 호출부를
 *   한 글자도 안 고쳤다(머리 import 문 참조). ⛔여기 다시 적지 마라.
 *   (G3 현빈 「갭 줄 높이 조절이 안 된다」 — 갭 줄의 «높이» 칸이 접힌 「줄 꾸미기」 안에 숨어 있었다.) */

/** 접이식 절 머리글 — ⛔두 벌 만들지 마라. 칸 꾸미기·줄 꾸미기가 «이 부품 하나»를 쓴다.
 *
 * ★쉐브론은 «이 패널이 이미 쓰는 그림»이다 — 발명하지 않았다(2026-09-24).
 *   출처 둘이 이미 같은 그림을 쓰고 있었다:
 *     · js/props/_typo-section.js:80      — 인라인 쉐브론(같은 우측 패널, 바로 아래 절)
 *     · css/editor-props.css `.prop-select` — 이 패널의 드롭다운이 쓰는 화살표(data URI)
 *       ~~「이 패널의 «모든» 드롭다운이 쓴다」~~ ⛔[정정 2026-09-27] 세어 보지 않은 말이었다.
 *       실측하니 패널 안 드롭다운 넷 중 «셋»이 `.prop-select` 가 아니라 appearance:auto —
 *       맥이 그리는 기본 화살표였다(.var-select 둘 ＋ #var-type-select). 현빈이 그 틈을 짚었다.
 *       ⇒ editor-props.css `#panel-right select` 로 «자리»에 걸어 덮었다(T-196, 0927).
 *       ★교훈 — 「모두 X 를 쓴다」는 세고 나서만 적는다. 안 세면 다음 사람이 그 위에 쌓는다.
 *   둘 다 `M1 1l4 4 4-4` · stroke-width 1.5 · stroke-linecap round 다.
 *   ★[T-234 · 2026-09-27] ★이 절 머리가 쓰는 조각은 «한 벌»로 모였다 — js/props/_helpers.js
 *     `disclosureChevronHtml(open)`. ⛔여기에 다시 인라인으로 그리지 마라.
 *     ★그 조각은 `M1 3l4 4 4-4` (10×10 정사각)이고, 위 두 출처의 `M1 1l4 4 4-4` (10×6)와는
 *     ★«상자»가 다르다 — 까닭은 아래 「상자는 8x8 → 10x10 정사각이다」 문단에 있다.
 *     ⛔토큰(`--ui-select-caret`)으로 모을 수 없다: 그쪽은 CSS `background-image`, 이쪽은 인라인
 *       `<svg>` 요소다(매체가 다르다). 억지로 모으면 «보이는 것»이 바뀐다.
 *
 * ~~[폐기 · 2026-09-24] 옛 그림 `<polyline points="2,2 6,4 2,6">` · 8x8 · stroke-width 1.8 · 선끝 없음~~
 *   까닭 — 현빈 지적(「우측패널에 svg가 일관성도 없고 uiux상 직관적이지 않다」)의 실측 내용이 이것이다.
 *   「칸 꾸미기」 절 하나 안에서 «열기/닫기»를 뜻하는 쉐브론이 두 벌 떴고, 서로 달랐다:
 *     절 머리 쉐브론 — 2:1 완만한 V · 잉크 1.8px · 선끝 butt(각진 끝)
 *     가로/세로 정렬 드롭다운 — 45° V · 잉크 1.5px · 선끝 round
 *   둘 사이 거리는 세로로 약 16px 다. «같은 뜻인데 다른 그림»이 바로 붙어 있었다.
 *
 * ★바꾼 것과 «안» 바꾼 것
 *   바꿈 — 그림(d)·잉크(1.8→1.5)·선끝(butt→round). 색은 원래도 currentColor 라 그대로다.
 *   ⛔동작은 한 글자도 안 바꿨다 — 접힘=오른쪽, 펼침=아래. 옛 그림은 «오른쪽» 쉐브론을 열 때
 *     +90° 돌렸고, 새 그림은 «아래» 쉐브론이라 접을 때 −90° 돌린다. 보이는 방향은 같다.
 *   ★상자는 8x8 → 10x10 «정사각»이다. 두 까닭 —
 *     ⑴ 잉크를 1.5px 로 맞추려면 viewBox 10 에 화면 폭도 10 이어야 한다(1.5 × 10/10 = 1.5).
 *        폭을 8 로 두면 같은 `stroke-width="1.5"` 가 1.2px 로 «가늘게» 그려진다 — 선언값만 보는
 *        검사는 그걸 못 잡는다. 그래서 그물(A3)은 «잉크»를 잰다.
 *     ⑵ 정사각이라야 −90° 로 돌려도 «자리를 안 먹는다». 10x6 을 그대로 돌리면 6x10 이 되어
 *        접었다 폈다 할 때마다 옆의 제목이 좌우로 흔들린다.
 *   ⇒ 제목이 2px 오른쪽으로 간다. 그 값이 이 변경의 «전부»다.
 *
 * 지키는 그물: tests/dom/grid-panel-icon-spec.dom.spec.js (A2 선끝 · A3 잉크 · A3b 모양 · A4 색)
 * ★[1017t1d2] `_grdDisclosureHtml`/`_grdWireDisclosure` 몸통도 js/props/_helpers.js 로
 *   옮겼다(`disclosureSectionHtml`/`wireDisclosureSection` — import 별칭으로 이름은 그대로).
 *   ⛔산출 바이트·각도식·호출부는 한 글자도 안 바꿨다. */

/** 칸 값을 «지운다» — `null` = 그 키를 없앤다 = 열 기본값으로 되돌림.
 *  ~~[폐기 · T-178 2026-09-23] 이름 `_grdBlank(r, zero)` 와 그 주석
 *    「행 0 은 cols[c] 자체라 undefined 가 `_mergeCellIntoCol` 에서 «무시»된다(지워지지 않는다)
 *     ⇒ 행 0 은 ''/0 으로 «명시적으로 덮고», 그 아래 행은 undefined 로 키를 없앤다」~~
 *  까닭 둘 —
 *    ⑴ 행 0 칸이 이제 cells[0][c] 라는 «자기 자리»를 가져 행 0/행 1+ 특례가 없어졌다.
 *       ★같은 「비우기」 단추가 행마다 다르게 동작하던 «비대칭»이, 저장 자리가 하나가 되며 사라졌다.
 *    ⑵ 이름이 틀렸다 — 「blank(빈 값)」이 아니라 「unset(지움)」이다. 이 레포에서 `''` 는
 *       «빈 값»이 아니라 «강제로 없앰»이라 뜻이 다르다(grid-cell-empty-value 가 그 수치다).
 *  ★`undefined` 가 아니라 `null` 을 쓴다 — 둘 다 지우지만, JSON 을 타는 길(MCP·IPC·저장본)은
 *    `undefined` 를 «실을 수 없다». 하나로 통일해 두면 그 길에서도 같은 코드가 돈다.
 *  ⛔★걷은 것은 «행 분기» 하나다 — `''`/`0` «값의 뜻»은 안 버렸다.
 *    ~~예전 표 — 같은 단추가 «행에 따라 다른 값»을 실었다~~
 *      배경 비우기  : 행 0 `''`(강제 없음)       · 행 1+ `undefined`(열 기본값 복귀)
 *      여백·모서리  : 행 0 `0`(0 으로 강제)      · 행 1+ `undefined`
 *      정렬 「기본」 : 행 0 `''`(하드 기본 강제)  · 행 1+ `undefined`
 *  ★★정확히 무엇이 주는가 (팀리드 확정 문구 그대로):
 *    「패널 「비우기」는 이제 «행과 무관하게 열 기본값으로 되돌린다». 예전엔 «행 0 에서만»
 *     ''/0 을 실어 「강제 없음/0 강제」가 됐다 — 같은 단추가 맨 윗줄에서만 다르게 동작하던
 *     것이다. 그 «강제» 뜻 자체는 살아 있고(API·MCP 로 ''/0 을 주면 된다), 패널 단추로
 *     가는 길만 없앴다.」
 *  ⛔렌더러의 `''`/`0` 처리는 한 글자도 안 건드렸다 — grid-cell-clear-contract 의 C2·O2·O3 와
 *    grid-cell-unset-contract 의 D4 가 그 뜻을 잠근다(「열 기본값 12px 인 열에서 이 칸만 0」).
 *  ⚠️인자는 안 받는다 — 행에도, 숫자/문자에도 안 갈린다. 그게 이 변경의 요점이다. */
const _grdUnset = () => null;

/* GRID-ROW-PADDING-PER-SIDE-01 (현빈 B 261118) — 칸 안쪽 여백: 묶음(padding 한 값 = 네 변) ↔ 변별(padSides [위,오른,아래,왼]).
 *   묶음 여부의 정본 = 모델에 padSides 가 있나(패치마다 패널이 통째로 다시 그려져 패널 상태로는 못 든다).
 *   사슬 단추 = 글자 패딩 「좌우 연동」과 같은 부품(.prop-chain-btn · prop-text-template.js). 다시 묶으면 위 값으로.
 *   SVG 는 그리드 패널 아이콘 규격(선끝 round · 잉크 1.5px — grid-panel-icon-spec A2·A3)을 따른다: 이 패널 안이라 글 패딩 사슬(1.3)과 굵기가 다르다. */
const _GRD_PAD_KEYS = ['t', 'r', 'b', 'l'];
/* ★② U6(탑 S0-3 · 대성) — 옛 그리드 전용 줄 = data-lay-noslide(공용 «슬라이드 모드» 가 슬라이더 안 붙임 · closest) · 표지만 · S0 전 효과 0 */
/* ★P7 S1(rpqa-shared-s1 · ②시험 P7-②-SORT ⓑ) — 칸 숫자 = 표준 칸(.ui-s2-cell > .prop-icon-input) → 값 끝 한 자리 · id·키·배선 그대로 · 아이콘 0(칸 패널 svg = grid-panel-icon-spec 잉크 규격)
 *   한 값 줄 = grd-opacity 와 같은 꼴(.ui-appearance · 라벨 옆 · 줄 높이 옛 그대로 — G2 순증) · 끝 = 사슬(있으면) · 변별 두 칸 줄 = grd-cellpady-number(layoutPadSlotHTML)와 같은 두 칸 꼴 */
const _grdOneRow = (cell, end = '') => `
        <div class="ui-appearance" data-lay-noslide>
          <div class="ui-s2-main prop-row">${cell}${end}</div>
        </div>`;
const _grdStdCell = (label, input) => `<div class="ui-s2-cell"><span>${label}</span><div class="prop-icon-input" data-part="number">${input}</div></div>`;
const _grdStdRow = (cells, end) => `
        <div class="ui-layout" data-part="layout" data-lay-noslide>
          <div class="ui-s2-main prop-row">${cells}${end || '<span class="ui-lay-spacer" aria-hidden="true"></span>'}</div>
        </div>`;
function _grdPadRowsHtml(pre, label, pad, sides, placeholder) {
  const chain = `<button type="button" class="prop-chain-btn${sides ? '' : ' active'}" id="${pre}-pad-chain" title="${sides ? '네 변을 한 값으로 묶기' : '변마다 따로 정하기'}">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="0.75" y="3.75" width="3.75" height="4.5" rx="1.875"/><rect x="7.5" y="3.75" width="3.75" height="4.5" rx="1.875"/>${sides ? '<line x1="5.2" y1="4.8" x2="6.8" y2="7.2"/>' : '<line x1="4.5" y1="6" x2="7.5" y2="6"/>'}</svg>
          </button>`;
  if (!sides) return _grdOneRow(_grdStdCell(label, `<input type="number" class="prop-number" id="${pre}-padding" min="0" max="200" placeholder="${placeholder}" value="${pad}" aria-label="${label}">`), chain);
  const n = (i, ko) => _grdStdCell(ko, `<input type="number" class="prop-number" id="${pre}-pad-${_GRD_PAD_KEYS[i]}" min="0" max="200" aria-label="${ko} 여백" value="${sides[i]}">`);
  return _grdStdRow(n(0, '위') + n(2, '아래'), chain) + _grdStdRow(n(3, '왼쪽') + n(1, '오른쪽'));
}
/** apply(fields) = 그 절의 «한 길»(적용 + 히스토리 한 칸). unset = 그 길의 «키 지우기» 값. */
function _grdWirePadSides(pre, pad, sides, unset, apply) {
  const num = (raw) => Math.max(0, Math.min(200, parseInt(raw, 10) || 0));
  document.getElementById(`${pre}-pad-chain`)?.addEventListener('click', () => {
    const p = num(pad);
    apply(sides ? { padding: sides[0], padSides: unset } : { padSides: [p, p, p, p] });
  });
  document.getElementById(`${pre}-padding`)?.addEventListener('change', (e) => {
    const raw = String(e.target.value).trim();
    apply({ padding: raw === '' ? unset : num(raw), padSides: unset });
  });
  if (sides) _GRD_PAD_KEYS.forEach((k, i) => document.getElementById(`${pre}-pad-${k}`)?.addEventListener('change', (e) => {
    const next = sides.slice(); next[i] = num(e.target.value);
    apply({ padSides: next });
  }));
}
const _grdPadSidesOf = (v) => (Array.isArray(v) && v.length === 4 ? v.map(n => Math.max(0, Number(n) || 0)) : null);

const _GRD_CELL_ALIGNS  = [['', 'Default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']];
const _GRD_CELL_VALIGNS = [['', 'Default'], ['top', 'Top'], ['middle', 'Center'], ['bottom', 'Bottom']];
const _grdOptsHtml = (list, cur) => list
  .map(([v, ko]) => `<option value="${v}"${String(cur ?? '') === v ? ' selected' : ''}>${ko}</option>`).join('');

/** 커밋 실패를 «보이게» 한다.
 *  ★조용한 ok:false 는 「됐다는데 화면은 그대로」가 된다 — 이 레포가 2026-09-20 에 실제로 당한
 *    갈래이고 tests/unit/grid-callsite-ssot.test.mjs 가 그 자리를 소스로 못박는다.
 *  ⛔grdToastImgFail 을 돌려쓰지 마라 — 그건 «이미지» 어휘다(「이미지 작업 실패」). 칸/줄 patch 가
 *    그 문구를 띄우면 사용자가 엉뚱한 곳을 본다. */
function _grdToastCellFail(res) {
  if (!res || res.ok !== false) return false;
  window.showToast?.('⚠️ 적용되지 않았습니다 — ' + (res.message || res.code || '알 수 없는 오류'));
  return true;
}

/** 칸 patch «한 길» — 커밋·히스토리·재렌더·패널 재표시를 updateGridBlock 이 스스로 한다
 *  (줄 삭제·비율 입력과 같은 원칙).
 *  ⛔dataset 에 직접 쓰지 마라 — 두 벌이 되면 조용히 갈라진다. 결론은 그대로인데
 *    ~~[폐기 · T-178 2026-09-23] 까닭이 「행 0/그 아래의 저장 자리가 «다르다»」였다~~.
 *    지금은 행 0 도 cells 를 쓴다. 갈리는 것은 «행»이 아니라 «무엇이냐»다:
 *      줄 내용(lines) → dataset.cols[c].lines (행 0) · dataset.cells[r][c].lines (그 아래)
 *      꾸밈           → dataset.cells[r][c]   (모든 행에서 같다)
 *    한 호출에 둘을 섞어 주면 dataset «두 키»가 같이 나온다(_gridCellPatchDataset). */
function _grdPatchCell(block, r, c, fields) {
  return _grdToastCellFail(window.updateGridBlock?.(block.id, { patchCell: { r, c, ...fields } }));
}

/* ══ ⑦ «칸 꾸미기 · 전체» — 블럭만 고른 상태에서 모든 칸을 한 번에 ══════════════
 * 현빈 2026-09-28: 「그리드 블럭 한 번 클릭 = 일괄 조절 가능하게」
 *
 * ★왜 «블럭만 고른 상태»인가 — 칸/줄을 고르면 아래 «칸 꾸미기»(그 칸 하나)가 이미 나온다.
 *   둘을 같이 띄우면 「지금 누르면 어디에 먹히나」가 모호해진다. 그래서 «배타»다.
 * ⛔첫 클릭이 블럭 선택인 것은 «고치지 않는다» — 그 규칙에 이유가 있다(⌫ 로 블럭을 지우는 길).
 *   grdResolveClickAddr 머리말 참고. 여기서는 그 상태에 «할 일»을 준다.
 * ★테두리는 여기 안 넣는다 — 이미 «블럭 단위»(_borderSectionHtml)라 선택과 무관하게 나온다.
 *   넣으면 같은 손잡이가 둘이 된다.
 *
 * ⛔칸마다 patchCell 을 N번 부르지 않는다 — R×C 번 «패널 재렌더 + 히스토리»가 쌓인다.
 *   `cells`(행 0 포함 전체 R×C) 통째 경로가 이미 있고 MCP 도 그 길로 온다. 한 번에 쓴다.
 */
function _grdPatchAllCells(block, fields, pick = null) {   // ★② U4 pick(r,c) = 대상 행만(없으면 전부 = 옛)
  let model;
  try { model = getGridModel(block); } catch (_) { return null; }
  const rowN = (model.rows || []).length, colN = (model.cols || []).length;
  if (!rowN || !colN) return null;
  const src = model.cells || [];
  const cells = [];
  for (let r = 0; r < rowN; r++) {
    const row = [];
    for (let c = 0; c < colN; c++) {
      /* ★기존 칸을 «덮지» 않고 «얹는다» — lines(내용)를 잃으면 안 된다. */
      const cell0 = (src[r] || [])[c] || {};
      row.push(pick && !pick(r, c) ? cell0 : { ...cell0, ...(typeof fields === 'function' ? fields(cell0, (model.cols || [])[c] || {}) : fields) });   // ★② U5 — 함수 = 칸마다 값(위아래 패딩) · 둘째 = 그 열 기본값(2-6)
    }
    cells.push(row);
  }
  return _grdToastCellFail(window.updateGridBlock?.(block.id, { cells }));
}

/** 모든 칸이 «같은 값»이면 그 값을, 갈리면 null — 입력칸에 무엇을 보일지 정한다. */
function _grdAllCellsSame(block, key, pick = null, colDef = null) {   // ★② U4 pick = 대상 칸만 · colDef = 열 대상(칸에 없으면 열 기본값이 보임)
  let model;
  try { model = getGridModel(block); } catch (_) { return null; }
  const rowN = (model.rows || []).length, colN = (model.cols || []).length;
  const src = model.cells || [];
  let first, seen = false;
  for (let r = 0; r < rowN; r++) for (let c = 0; c < colN; c++) {
    if (pick && !pick(r, c)) continue;
    const v0 = ((src[r] || [])[c] || {})[key], v = v0 === undefined && colDef ? colDef[key] : v0;
    if (!seen) { first = v; seen = true; continue; }
    if (JSON.stringify(v) !== JSON.stringify(first)) return null;   // 갈린다 → 빈 칸으로 둔다(padSides 배열도 값으로 견준다)
  }
  return seen ? first : null;
}

/* ★② U4(DESIGN-② §2 · 대성 판정 Q3) — «대상» 행·열 읽기·쓰기 한 문
 *   all = 모든 칸(옛 길) · row = 그 행 칸들(같은 cells 통째 길 · ⌘Z 한 번 · 뒤에 생긴 칸은 안 따라옴) · col = 열 기본값 patchCol(새 키 0)
 *   col 읽기 = 칸 값 ?? 열 기본값 → 칸 값이 이기는 칸이 있으면 갈림 = «여러 값» */
const _GRD_TGT_CELLS = ['all', 'row', 'col'];   // (cell = _grdTgtPick/_grdTgtWrite 만 받음 · U5 위아래 패딩)
const _grdTgtOf = (t) => (_GRD_TGT_CELLS.includes(t) ? t : 'all');
const _grdTgtPick = (t, at) => (t === 'row' && at ? (r) => r === at.r : t === 'col' && at ? (r, c) => c === at.c : t === 'cell' && at ? (r, c) => r === at.r && c === at.c : null);
function _grdTgtSame(block, key, t, at) {
  let colDef = null;
  if (t === 'col' && at) { try { colDef = (getGridModel(block).cols || [])[at.c] || {}; } catch (_) { colDef = {}; } }
  return _grdAllCellsSame(block, key, _grdTgtPick(t, at), colDef);
}
function _grdTgtWrite(block, t, at, fields) {
  if (t === 'col' && at) return _grdToastCellFail(window.updateGridBlock?.(block.id, { patchCol: { index: at.c, ...fields } }));
  return _grdPatchAllCells(block, fields, _grdTgtPick(t, at));
}

/* ★2-3 덮임 표시(지디 최종 · 0.9.14 빚 · 13678 «칸 값이 이기는 칸 = 여러 값/덮임 표시로 드러냄» · DESIGN-② §2) — 대상 = 열일 때 Fill·패딩
 *   그 열 칸 중 칸 값(bg · padding/padSides)이 있는 칸 = 열 기본값(patchCol)이 «덮인» 칸 → 전부 덮임 = 흐림+까닭(11848) · 일부 = 산 칸 + «여러 값» + 까닭 · 0 = 그대로
 *   읽기만(새 키 0 · 쓰기 길 _grdTgtWrite/patchCol 무변) · 모서리(radius)는 대상 «all» 만이라 열이면 _grdApplyTarget 이 이미 흐림 */
const _GRD_COL_COVER_WHY = '이 열은 칸마다 값이 있어요 — 칸·행 대상으로 바꾸세요';
const _GRD_COL_COVER = [   // anchor = 그 줄 묶음(data-scope 상자)을 찾는 칸 — 묶음 안 컨트롤 전부에 같은 표시
  { keys: ['bg'], anchor: 'grd-cellall-bg' },
  { keys: ['padding', 'padSides'], anchor: 'grd-cellall-padding' },
];
function _grdColCover(block, keys, c) {   // → { n: 그 열 칸 수, hit: 칸 값이 있는(덮은) 칸 수 }
  let cells = [];
  try { cells = getGridModel(block).cells || []; } catch (_) {}
  let n = 0, hit = 0;
  for (const row of cells) {
    const cell = (row || [])[c];
    if (!cell) continue;
    n++;
    if (keys.some((k) => cell[k] !== undefined)) hit++;
  }
  return { n, hit };
}
function _grdApplyColCover(block, target, at) {
  if (_grdTgtOf(target) !== 'col' || !at || !propPanel || typeof propPanel.querySelectorAll !== 'function') return;
  _GRD_COL_COVER.forEach(({ keys, anchor }) => {
    const { n, hit } = _grdColCover(block, keys, at.c);
    if (!n || !hit) return;   // ⑶ 안 덮임 = 지금 그대로
    const a = propPanel.querySelector('#' + anchor), box = a?.closest('[data-scope]');
    if (!box) return;
    const all = hit === n;
    const why = all ? _GRD_COL_COVER_WHY : `이 열 ${n}칸 중 ${hit}칸은 칸마다 값이 있어요 — 열 기본값은 나머지 ${n - hit}칸에만 먹어요`;
    box.querySelectorAll('input, select, button, textarea').forEach((el) => {
      if (el.type === 'hidden' || isFieldOff(el)) return;   // 이미 막힌 칸(대상 흐림)은 그 까닭 그대로
      el.title = why;
      const wrap = el.closest('.prop-icon-input, .prop-color-field');
      if (wrap) wrap.title = why;
      if (all) { setFieldOff(el, true); el.dataset.grdDim = ''; return; }   // ⑴ 전부 덮임 = 흐림 + 까닭(11848)
      if (el.type === 'number' || (el.type === 'text' && el.id.endsWith('-hex'))) { el.value = ''; el.placeholder = '여러 값'; }   // ⑵ 일부 = 산 칸 + «여러 값»
    });
  });
}

/* ★② U4 D3(345 시안 v1.1 · 현빈 OK 13678 «Content = 칸 내용만 · 칸 꾸미기 걷고 표준 절로») — 옛 «칸 꾸미기 · 모든 칸» 접이 걷음 → 절마다 조각
 *   { fill: 배경색 · padding: 안쪽 여백 · appearance: 모서리 · layout: 열 가로 정렬(C) · 행 세로 정렬(R) } · id·마크업 줄 무변(새 = grd-cellall-align·-valign)
 *   표식 = data-scope(대상 목록) → 못 받는 대상이면 _grdApplyTarget 이 흐림+까닭 */
function _grdAllCellsParts(block, target, at) {
  const t = _grdTgtOf(target), same = (k) => _grdTgtSame(block, k, t, at);
  const bgRaw0 = same('bg');
  const bgRaw = (typeof bgRaw0 === 'string' && GRID_COLOR_RE.test(String(bgRaw0).trim())) ? String(bgRaw0).trim() : '';
  const bgHex = bgRaw ? swatchHex(bgRaw, '#ffffff') : '#ffffff';
  const pad = Number(same('padding')) || '';
  const rad = Number(same('radius')) || '';
  return {
    fill: `
      <div data-scope="all row col">
        <div class="prop-row" style="margin-bottom:0;">
          <span class="prop-label" title="Fill for all cells. Empty = None (back to the column default)">Cell fill</span>
          ${window.colorFieldHTML({ idPrefix: 'grd-cellall-bg', ids: { color: 'grd-cellall-bg' }, hex: bgHex, alpha: false, empty: !bgRaw, gradientCss: bgRaw || '', placeholder: bgRaw0 === null ? '여러 값' : 'None', label: 'All cells fill' })}
        </div>
      </div>`,
    pad: `
      <div data-scope="all row col">${_grdPadRowsHtml('grd-cellall', 'Cell padding (px)', pad, _grdPadSidesOf(same('padSides')), same('padding') === null ? '여러 값' : '0')}
      </div>`,
    appearance: `
      <div data-scope="all">${_grdOneRow(_grdStdCell('Corner radius (px)', `<input type="number" class="prop-number" id="grd-cellall-radius" min="0" placeholder="${same('radius') === null ? '여러 값' : '0'}" value="${rad}" aria-label="Corner radius (px)">`))}
      </div>`,
    layout: `
      <div data-scope="all col">
        <div class="prop-row">
          <span class="prop-label"${t === 'all' ? ' title="Horizontal align · all cells"' : ''}>${t === 'all' ? 'Horizontal' : '가로 정렬 · 이 열'}</span>
          <select class="prop-select" id="grd-cellall-align"${t === 'all' ? ' aria-label="Horizontal align · all cells"' : ''} title="${t === 'all' ? '모든 칸의 가로 정렬(칸 align 키 · 갈리면 «기본»)' : '이 열 칸들의 가로 정렬(열 기본값 · 칸 값이 이기면 «여러 값»)'}">${_grdOptsHtml(_GRD_CELL_ALIGNS, t === 'col' || t === 'all' ? (same('align') ?? '') : '')}</select>
        </div>
      </div>
      <div data-scope="all row">
        <div class="prop-row">
          <span class="prop-label"${t === 'all' ? ' title="Vertical align · all cells"' : ''}>${t === 'all' ? 'Vertical' : '세로 정렬 · 이 행'}</span>
          <select class="prop-select" id="grd-cellall-valign"${t === 'all' ? ' aria-label="Vertical align · all cells"' : ''} title="${t === 'all' ? '모든 칸의 세로 정렬(칸 valign 키)' : '이 행 칸들의 세로 정렬'}">${_grdOptsHtml(_GRD_CELL_VALIGNS, t === 'row' || t === 'all' ? (same('valign') ?? '') : '')}</select>
        </div>
      </div>`,
  };
}

function _grdWireAllCellsSection(block, target, at) {   // ★② U4 — 대상(all·row·col) 길 · 옛 «칸 고르면 배선 0» 걷음(U2 대상 = 모든 칸 배선 빠짐 고침) · 접이 걷음
  const t = _grdTgtOf(target);
  const bgPick = document.getElementById('grd-cellall-bg');
  const bgHexEl = document.getElementById('grd-cellall-bg-hex');
  const bgSwatch = bgPick?.closest('.prop-color-swatch');
  const paint = (hex) => {
    if (!bgSwatch) return;
    bgSwatch.classList.toggle('swatch-none', !hex);
    bgSwatch.style.background = hex || '';
  };
  bgPick?.addEventListener('input', () => paint(bgPick.value));
  bgPick?.addEventListener('change', () => {
    if (bgHexEl) bgHexEl.value = bgPick.value.replace('#', '').toUpperCase();
    /* ★적용 «먼저», pushHistory «나중» — js/props 는 push-after 규약이다
       (tests/unit/prop-push-after.test.mjs 가 잠근다). 뒤집으면 앞 편집과 같은 칸에 얹혀
       ⌘Z 한 번에 «두 편집»이 같이 사라진다. */
    _grdTgtWrite(block, t, at, { bg: bgPick.value });
    window.pushHistory?.();
  });
  wireHexText(bgHexEl, {
    parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
    format: (v) => (v ? formatHex6(v) : ''),
    getCurrent: () => {
      const v = _grdTgtSame(block, 'bg', t, at);
      return (typeof v === 'string' && GRID_COLOR_RE.test(String(v).trim())) ? swatchHex(String(v).trim(), '') : '';
    },
    /* ★U13 — 옛 «apply:» 는 wireHexText 가 안 읽는 키라 버려졌다(C8 부터 · Enter/Tab 무반응 · 미카사 2-1) → 계약대로 onApply(그림) + onCommit(적용 → 찍기) */
    onApply: (v) => { paint(v || ''); if (v && bgPick) bgPick.value = v; },
    onCommit: (v) => {
      _grdTgtWrite(block, t, at, { bg: v || undefined });   // ★적용 먼저 (push-after 규약)
      paint(v || '');
      window.pushHistory?.();
    },
  });
  const numAll = (id, field) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      const raw = String(e.target.value).trim();
      const v = raw === '' ? undefined : Math.max(0, parseInt(raw, 10) || 0);
      _grdTgtWrite(block, t, at, { [field]: v });           // ★적용 먼저 (push-after 규약)
      window.pushHistory?.();
    });
  };
  _grdWirePadSides('grd-cellall', _grdTgtSame(block, 'padding', t, at), _grdPadSidesOf(_grdTgtSame(block, 'padSides', t, at)), undefined,
    (f) => { _grdTgtWrite(block, t, at, f); window.pushHistory?.(); });   // ★적용 먼저 (push-after 규약)
  numAll('grd-cellall-radius', 'radius');
  [['grd-cellall-align', 'col', 'align'], ['grd-cellall-valign', 'row', 'valign']].forEach(([id, tt, k]) => document.getElementById(id)?.addEventListener('change', (e) => {
    const v = e.target.value || undefined, tw = t === 'all' ? 'all' : tt;
    /* #221 — 줄마다 박힌 align(인포그래픽 프리셋 등)이 칸 align 을 이긴다(grid-block _gridAlign(line.align, colAlign)) ⇒ 칸 가로 정렬을 쓸 때 그 칸 줄의 align 을 걷는다(한 번 쓰기 = ⌘Z 한 칸)
       shortcut: 맨 위 줄만(duo 안쪽 줄·열 대상 patchCol 은 그대로) — 그 자리도 안 따르면 거기까지 */
    const f = k === 'align' && tw !== 'col'
      ? (cell) => (Array.isArray(cell.lines) && cell.lines.some((l) => l && l.align !== undefined)
        ? { align: v, lines: cell.lines.map((l) => { if (!l || l.align === undefined) return l; const { align: _a, ...rest } = l; return rest; }) } : { align: v })
      : { [k]: v };
    _grdTgtWrite(block, tw, at, f);   // ★② U5 ① — 대상 = 모든 칸이면 모든 칸(칸 키 · 새 키 0)   // ★적용 먼저 (push-after 규약)
    window.pushHistory?.();
  }));
}

/* ★② U4 D3 — 옛 «칸 꾸미기 · 이 칸» 접이 걷음 → 절마다 조각 { fill · padding · appearance · layout } · id·마크업 줄 무변 · 표식 data-scope="cell" */
function _grdCellParts(anyHit, block) {
  if (!anyHit) return { fill: '', pad: '', appearance: '', layout: '' };   // pad = Padding 절 조각(키 이름 padding 은 std2-b12 소스 자가 _pad3 자리로 읽어 피함)
  const { r, c } = anyHit;
  let cell = {};
  try { cell = (getGridModel(block).cells?.[r] || [])[c] || {}; } catch (_) {}
  const open = _grdSecOpen(block, 'cell');
  const bgRaw = (typeof cell.bg === 'string' && GRID_COLOR_RE.test(cell.bg.trim())) ? cell.bg.trim() : '';
  const bgHex = bgRaw ? swatchHex(bgRaw, '#ffffff') : '#ffffff';
  const pad = Number(cell.padding) || '';
  const rad = Number(cell.radius) || '';
  /* ★G4 칸 배경 이미지 — 읽는 잣대는 렌더러와 같다(그리드 블럭이 받는 URL 꼴 · 맞춤 명부 · 9자리 위치). */
  const cImg = typeof cell.bgImg === 'string' && /^(data:image\/|goya-asset:\/\/)/.test(cell.bgImg) ? cell.bgImg : '';
  const cFit = GRID_BG_FIT_VALUES.includes(cell.bgFit) ? cell.bgFit : 'cover';
  const [cPx, cPy] = (typeof cell.bgPos === 'string' && /^(left|center|right) (top|center|bottom)$/.test(cell.bgPos) ? cell.bgPos : 'center center').split(' ');
  /* ~~[폐기 · T-178 2026-09-23] 「★0행 = «열 그 자체» — 제목이 먼저 말한다」 + `const wide = r === 0`~~
     까닭 — 행 0 칸도 이제 «그냥 칸»이다(cells[0][c] 에 따로 저장된다). 제목이 「1열 전체」라고
       말하면 «거짓»이 된다. 모든 행에서 같은 말을 한다.
     ★대신 「이 열에 기본값이 걸려 있나」를 «읽기 전용 한 줄»로 알려 준다 — 비웠는데 색이 남으면
       사용자는 「안 지워졌다」고 읽는다. 그게 왜 그런지 그 자리에서 말해 준다.
     ⛔「열 기본값 손잡이」는 이번에 안 만든다(별건 카드) — 여기선 사실만 적는다. */
  let title = `칸 꾸미기 · ${r + 1}행 ${c + 1}열`;
  /* 이 열에 기본값(꾸밈)이 하나라도 걸려 있나 — ⛔필드 이름을 손으로 세지 않는다.
     GRID_CELL_FIELDS(정본 명부)에서 내용(lines)과 열 전용(width)을 뺀 것이 곧 «칸 꾸밈»이다.
     ⇒ T-172(테두리) 같은 새 칸 필드가 명부에 생기면 이 줄이 «자동으로» 그것도 본다. */
  let colHasDefault = false;
  try {
    const col = (getGridModel(block).cols || [])[c] || {};
    colHasDefault = [...GRID_CELL_FIELDS].some(k => k !== 'lines' && col[k] !== undefined && col[k] !== '');
  } catch (_) { colHasDefault = false; }
  /* ★U1(prop-hint ≤2) — 「이 열에 기본값이 걸려 있다 — 비워 두면 그 값이 보인다」 힌트 줄 대신 접기 제목이 말한다. */
  if (colHasDefault) title += ' · 열 기본값 있음';
  return {
    fill: `
      <div data-scope="cell" title="${title}">
        <div class="prop-row">
          <span class="prop-label">Cell fill</span>
          ${window.colorFieldHTML({ idPrefix: 'grd-cell-bg', ids: { color: 'grd-cell-bg' }, hex: bgHex, alpha: false, empty: !bgRaw, gradientCss: bgRaw || '', placeholder: 'None', label: 'Cell fill' })}
        </div>
        <!-- ★G4 칸 배경 이미지(2026-10-04 지디 승인) — 새 클래스 0: 이미지 단추 = prop-action-btn(프레임·G12 꼴) ·
             Fit = 에셋 블럭 #asset-fit-group 과 같은 글자 단추 두 개(cover/contain) · 위치 = G12 위치 단추 여섯(객체정렬 정본 이름). -->
        <div class="prop-row">
          <span class="prop-label">Image</span>
          <div style="display:flex;gap:4px;flex:1;min-width:0;">
            <button class="prop-action-btn secondary" id="grd-cell-img-btn">${cImg ? 'Replace image' : 'Choose image'}</button>
            ${cImg ? '<button class="prop-action-btn danger" id="grd-cell-img-clear">Remove image</button>' : ''}
          </div>
          <input type="file" id="grd-cell-img-input" accept="image/*" style="display:none">
        </div>
        ${cImg ? `
        <div class="prop-row">
          <span class="prop-label">Fit</span>
          <div class="prop-align-group" id="grd-cell-fit-group">
            <button class="prop-align-btn${cFit === 'cover' ? ' active' : ''}" data-cell-fit="cover">꽉 채우기</button>
            <button class="prop-align-btn${cFit === 'contain' ? ' active' : ''}" data-cell-fit="contain">원본 비율</button>
          </div>
        </div>
        <div class="prop-row">
          <span class="prop-label">위치</span>
          <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:0;">
            <div class="prop-align-group" id="grd-cell-pos-x" role="group" aria-label="칸 배경 가로 위치">
              ${alignBtn('object-h', 'left', { label: 'Align left', title: 'Align left', active: cPx === 'left', attrs: { 'data-cpos-h': 'left' } })}
              ${alignBtn('object-h', 'center', { label: 'Align center', title: 'Align center', active: cPx === 'center', attrs: { 'data-cpos-h': 'center' } })}
              ${alignBtn('object-h', 'right', { label: 'Align right', title: 'Align right', active: cPx === 'right', attrs: { 'data-cpos-h': 'right' } })}
            </div>
            <div class="prop-align-group" id="grd-cell-pos-y" role="group" aria-label="칸 배경 세로 위치">
              ${alignBtn('object-v', 'top', { label: 'Align top', title: 'Align top', active: cPy === 'top', attrs: { 'data-cpos-v': 'top' } })}
              ${alignBtn('object-v', 'middle', { label: 'Align middle', title: 'Align middle', active: cPy === 'center', attrs: { 'data-cpos-v': 'center' } })}
              ${alignBtn('object-v', 'bottom', { label: 'Align bottom', title: 'Align bottom', active: cPy === 'bottom', attrs: { 'data-cpos-v': 'bottom' } })}
            </div>
          </div>
        </div>` : ''}
      </div>`,
    pad: `
      <div data-scope="cell">
${_grdPadRowsHtml('grd-cell', '안쪽 여백', pad, _grdPadSidesOf(cell.padSides), '0')}
      </div>`,
    appearance: `
      <div data-scope="cell">${_grdOneRow(_grdStdCell('<span title="이 «칸»의 모서리. 그림 줄의 「모서리 반경」과 다른 축이다">칸 모서리</span>', `<input type="number" class="prop-number" id="grd-cell-radius" min="0" max="200" placeholder="0" value="${rad}" aria-label="칸 모서리">`))}
      </div>`,
    layout: `
      <div data-scope="cell">
        <div class="prop-row">
          <span class="prop-label">가로 정렬 · 이 칸</span>
          <select class="prop-select" id="grd-cell-align" title="이 칸의 가로 정렬(기본 = 열을 따른다)">${_grdOptsHtml(_GRD_CELL_ALIGNS, cell.align)}</select>
        </div>
        <div class="prop-row">
          <span class="prop-label">세로 정렬 · 이 칸</span>
          <select class="prop-select" id="grd-cell-valign" title="이 칸의 세로 정렬(기본 = 블록을 따른다)">${_grdOptsHtml(_GRD_CELL_VALIGNS, cell.valign)}</select>
        </div>
      </div>`,
  };
}

function _grdWireCellSection(block, addr) {
  const hit = _grdResolveAnyAddr(block, addr);
  if (!hit) return;
  const { r, c } = hit;


  /* ── 배경색 — 커밋은 «change»(피커 닫힘·blur·Enter)에서만.
       ⛔input 마다 커밋하면 updateGridBlock 이 매 프레임 패널을 통째로 다시 그려
         포커스가 끊기고 히스토리가 폭주한다(이 파일 비율·색 피커 주석의 같은 함정). */
  const bgPick = document.getElementById('grd-cell-bg');
  const bgHexEl = document.getElementById('grd-cell-bg-hex');
  const bgSwatch = bgPick?.closest('.prop-color-swatch');
  const paint = (hex) => {
    if (!bgSwatch) return;
    bgSwatch.classList.toggle('swatch-none', !hex);
    bgSwatch.style.background = hex || '';
  };
  bgPick?.addEventListener('input', () => paint(bgPick.value));
  bgPick?.addEventListener('change', () => {
    if (bgHexEl) bgHexEl.value = bgPick.value.replace('#', '').toUpperCase();
    _grdPatchCell(block, r, c, { bg: bgPick.value });
  });
  /* 배선은 color-picker.js 의 wireHexText 한 자리 — 빈 칸 = «없음»(배경 지움). */
  wireHexText(bgHexEl, {
    parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
    format: (v) => (v ? formatHex6(v) : ''),
    getCurrent: () => {
      let cur = {};
      try { cur = (getGridModel(block).cells?.[r] || [])[c] || {}; } catch (_) {}
      return (typeof cur.bg === 'string' && GRID_COLOR_RE.test(cur.bg.trim())) ? swatchHex(cur.bg.trim(), '') : '';
    },
    onApply: (v) => { paint(v || ''); if (v && bgPick) bgPick.value = v; },
    onCommit: (v) => { _grdPatchCell(block, r, c, { bg: v || _grdUnset() }); },
  });

  /* ── 안쪽 여백 / 모서리 — change(blur·Enter)에서만. 비우면 «없음»으로 되돌린다. */
  const numWire = (id, field) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      const raw = String(e.target.value).trim();
      const v = raw === '' ? _grdUnset() : Math.max(0, Math.min(200, parseInt(raw, 10) || 0));
      _grdPatchCell(block, r, c, { [field]: v });
    });
  };
  numWire('grd-cell-radius', 'radius');
  {
    let cur = {};
    try { cur = (getGridModel(block).cells?.[r] || [])[c] || {}; } catch (_) {}
    _grdWirePadSides('grd-cell', cur.padding, _grdPadSidesOf(cur.padSides), _grdUnset(), (f) => _grdPatchCell(block, r, c, f));
  }

  /* ── ★G4 칸 배경 이미지 — 파일은 «자산 경로»가 정본(prop-iconify.js 래스터와 같은 길: assetsSaveCanvasImage → goya-asset:// URL 만 칸에).
       까닭: data URL 이면 저장 전 히스토리 표본마다 base64 가 칸 JSON·칸 style 두 벌로 실린다(897MB 사고와 같은 줄기).
       폴백(electronAPI·프로젝트 없음 = 웹·헤드리스): data URL + trusted — 저장 때 asset-externalize 가 거둔다.
       ⛔파일 입구 = 바이트 게이트 + trusted «같이»(grid-callsite-ssot 가 센다). */
  const imgBtn = document.getElementById('grd-cell-img-btn');
  const imgIn = document.getElementById('grd-cell-img-input');
  imgBtn?.addEventListener('click', () => imgIn?.click());
  imgIn?.addEventListener('change', async () => {
    const f = imgIn.files && imgIn.files[0];
    imgIn.value = '';
    if (!grdImageFileOk(f)) return;
    const got = await grdPickedImageSrc(f);   // ★E91 — 몸통을 한 벌로 뗐다(이 입구가 원본)
    if (!got) return;
    if (got.asset) { _grdPatchCell(block, r, c, { bgImg: got.src }); return; }
    _grdToastCellFail(window.updateGridBlock?.(block.id, { patchCell: { r, c, bgImg: got.src } }, { trusted: true }));
  });
  document.getElementById('grd-cell-img-clear')?.addEventListener('click', () => _grdPatchCell(block, r, c, { bgImg: _grdUnset() }));
  document.querySelectorAll('#grd-cell-fit-group [data-cell-fit]').forEach(b => b.addEventListener('click', () => _grdPatchCell(block, r, c, { bgFit: b.dataset.cellFit })));
  const curPos = () => { let cur = {}; try { cur = (getGridModel(block).cells?.[r] || [])[c] || {}; } catch (_) {} return (typeof cur.bgPos === 'string' && cur.bgPos.includes(' ') ? cur.bgPos : 'center center').split(' '); };
  document.querySelectorAll('#grd-cell-pos-x [data-cpos-h]').forEach(b => b.addEventListener('click', () => _grdPatchCell(block, r, c, { bgPos: `${b.dataset.cposH} ${curPos()[1]}` })));
  document.querySelectorAll('#grd-cell-pos-y [data-cpos-v]').forEach(b => b.addEventListener('click', () => _grdPatchCell(block, r, c, { bgPos: `${curPos()[0]} ${b.dataset.cposV}` })));

  /* ── 칸 단위 정렬 — «이 칸만». 블록/열 통째 단추(아래 Layout 절)와 축이 다르다. */
  for (const [id, field] of [['grd-cell-align', 'align'], ['grd-cell-valign', 'valign']]) {
    const sel = document.getElementById(id);
    sel?.addEventListener('change', () => {
      _grdPatchCell(block, r, c, { [field]: sel.value || _grdUnset() });
    });
  }
}

/* ══ 「통째로 건다」는 단추가 정말 통째로 걸리게 — 오버라이드를 걷는 두 부품 ═══════
 * ★렌더러는 «가린다»: 줄 > 칸 > 열 > 블록 (`line.align || colAlign` · `pick(k)=cell[k]??col[k]`).
 *   그래서 열/블록 단위 지시는 «아래 층의 값을 걷어야» 실제로 걸린다. 값을 박지 않고 «걷는» 쪽을
 *   쓰는 이유: 폴백이 알아서 상위 값을 읽고, 저장본도 안 부푼다.
 * ⛔두 벌 만들지 마라 — 가로(data-ha)·세로(data-va) 두 핸들러가 이 둘을 같이 쓴다. */
function _grdStripLineAlign(lines) {
  if (!Array.isArray(lines)) return;
  lines.forEach(l => { if (l && typeof l === 'object') delete l.align; });
}
/** dataset.cells 의 «칸 오버라이드» 한 필드를 전부 걷는다. 걷은 게 있으면 true.
 *  ~~[폐기 · T-178 2026-09-23] 「dataset.cells(행 1~) … 행 0 은 여기 없다」~~
 *  까닭 — dataset.cells 가 «행 0 포함 전체 R×C»가 됐다. 행 0 칸의 꾸밈도 여기 있으므로
 *    이 루프가 그것까지 «같이» 걷는다. 그게 맞다: 「열 통째로 건다」 단추는 행 0 칸에 걸린
 *    오버라이드도 걷어야 정말 통째로 걸린다.
 *  ⛔행 0 의 «줄 정렬»(line.align)은 여기 없다 — 행 0 의 줄은 cols[c].lines 다. 호출부가
 *    cols 쪽에서 _grdStripLineAlign 으로 따로 걷는다(그 자리는 안 바뀌었다).
 *  ★2026-09-25 R3 — `dryRun` 은 «묻기만» 한다(걷지 않고, dataset 에도 안 쓴다).
 *    패널이 「지울 게 있을 때만」 예고 한 줄을 띄우려면 «판정»이 필요한데, 그 판정을
 *    사본으로 만들면 걷는 쪽과 조용히 갈린다(예고는 뜨는데 실제론 안 지워지거나 그 반대).
 *    ⇒ 같은 루프에 스위치 하나. ⛔예고용으로 «부작용 있는» 호출을 하지 마라 — 그리면서
 *      데이터를 지우게 된다. */
function _grdStripCellOverride(block, field, dryRun) {
  let cells;
  try { cells = JSON.parse(block.dataset.cells || '[]'); } catch (_) { return false; }
  if (!Array.isArray(cells) || !cells.length) return false;
  let hit = false;
  cells.forEach(row => {
    if (!Array.isArray(row)) return;
    row.forEach(cell => {
      if (!cell || typeof cell !== 'object') return;
      if (cell[field] !== undefined) { if (!dryRun) delete cell[field]; hit = true; }
      if (field === 'align' && Array.isArray(cell.lines)) {
        if (cell.lines.some(l => l && typeof l === 'object' && l.align !== undefined)) hit = true;
        if (!dryRun) _grdStripLineAlign(cell.lines);
      }
    });
  });
  if (hit && !dryRun) block.dataset.cells = gridCellsToDataset(cells);
  return hit;
}

/* ── 컬럼 «비율» UI ────────────────────────────────────────────────────────
 * 렌더러(grid-block.js)는 이미 임의 비율을 지원한다 — 각 컬럼에 flex:(w/총합*100).
 * ★2026-09-04 P0: 슬라이더(2열 20~80 클램프 / 3열 칸별 슬라이더) → 테이블식 `1:1:1` 텍스트
 *   + 「균등」 버튼으로 교체(현빈 지시). 파서는 prop-table.js `_applyColRatio`에서 뽑아온
 *   parseRatio(_helpers.js)를 공용으로 쓴다(복붙 금지) — 부족 1 패딩·초과 자름 규칙 동일.
 * ⛔px width 를 직접 쓰지 말 것 — flex 가중치를 유지해야 폭 계산 함정에 새로 노출되지 않는다.
 * ⛔20~80 클램프도 제거됐다 — 텍스트 입력은 `9:1`도 허용한다(테이블도 그렇다). */
function _ratioRowHtml(cols, c29 = false) {
  if (cols.length < 2) return '';
  /* ★소수 비율(예: 0.5:1.5)을 «있는 그대로» 보여준다.
   * 이전엔 Math.max(1, …) 라 0.5 가 1 로 뭉개져, 패널을 다시 열면 1:1 로 «거짓 표시»됐다.
   * 값은 살아 있는데 화면만 틀리는 종류라 사용자가 「안 먹었다」고 읽는다.
   * 표시는 소수 2자리까지, 정수면 정수로(1.00 이 아니라 1). */
  const curRatioStr = cols.map(c => {
    const n = Number(c.width);
    const v = Number.isFinite(n) && n > 0 ? n : 1;
    return Number.isInteger(v) ? String(v) : String(+v.toFixed(2));
  }).join(':');
  return `
      <div class="prop-row" data-scope="col"${c29 ? ' style="flex-wrap:wrap;"' : ''}>
        <span class="prop-label">Ratio</span>
        <input type="text" class="prop-input" id="grd-col-ratio" placeholder="1:1:1" title="e.g. 1:1:2 → 25/25/50%" value="${curRatioStr}" style="flex:1 1 0;min-width:0;font-size:11px;height:24px;background:#1a1a1a;color:#e5e5e5;border:1px solid #333;border-radius:4px;padding:0 8px;">
        <button id="grd-col-ratio-reset" style="height:24px;flex:0 0 auto;padding:0 10px;font-size:11px;white-space:nowrap;background:#262626;color:#e5e5e5;border:1px solid #333;border-radius:4px;cursor:pointer;line-height:1;box-sizing:border-box;">Equal column widths</button>
      </div>`;
}

/* ── 행 «높이» UI ──────────────────────────────────────────────────────────
 * ★2026-09-04 P1: 열은 «비율»(가중치)이지만 행은 «px 최소높이»다(PLAN §3-A, 테이블
 *   U5a 와 같은 의미론) — 그래서 열처럼 `1:1:1` 합성 비율 입력을 쓰지 않고, 테이블의
 *   행별 높이 입력(prop-table.js `.tbl-rowh-item-row`)과 같은 마크업으로 «행마다 하나씩» 받는다.
 * rows 가 1개(옛 파일과 동일 상태)면 아예 렌더하지 않는다 — 「비율은 있는데 높이는 없다」는
 *   행 개념이 아직 없다는 뜻이라 보여줄 게 없다(PLAN §4 "행이 생기면 …rows>1일 때만 노출"). */
/* ★T12 «독립 칼럼으로 펴기» 단추 — 행이 ★둘 이상일 때만 낸다.
 *   ★`_rowHeightHtml`·`_ratioRowHtml` 과 «같은 술어»(rows.length < 2 면 빈 문자열) —
 *   행이 하나면 이미 «열 스택» 이라 보여 줄 게 없다(gridCollapseToColumns 가 NOOP 으로 거절하는 그 상태).
 *   ⛔끈으면 «빈 문자열» 이라 옆 판 HTML 은 바이트 그대로다. */
function _flattenRowHtml(rows, cols) {
  if (!rows || rows.length < 2) return '';
  return `
        <button class="prop-btn" id="grd-flatten-cols" style="width:100%;margin-top:6px;" title="${_fc(`Fold ${rows.length} rows into ${cols.length} column stacks, so each column can set its own heights (⌘Z to undo)`, `${rows.length}행을 열 ${cols.length}개의 «줄 묶음» 으로 접는다 — 그러면 칼럼마다 높이를 따로 준다 (⌘Z 복원)`)}">Flatten columns</button>`;
}

/* ★343(현빈 11612·11762 · 지디 판정 261205) — 접이식 머리 = 세 칸 한 줄 [이름 · 지금 값 · 엔드슬롯 접기 토글](옛 꺾쇠 머리 걷음)
 *  토글 꼴 = 시안 MKPART.fold(prop-chain-btn · data-part=end-slot · aria-expanded · 쉐브론 위/아래) · 열림 키 = 옛 WeakMap(_grdSecOpen · 기본 접힘) 그대로 · id = 옛 머리 id 그대로(다른 배선·spec 이 그 id 를 누름) */
const _GRD_FOLD_UP = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';
const _GRD_FOLD_DN = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';
function _grdFoldHeadHtml(id, name, value, open) {
  return `
      <div class="prop-row" style="margin-bottom:0;">
        <span class="prop-field-label" style="margin-bottom:0;">${name}</span>
        <span style="flex:1 1 auto;min-width:0;color:var(--ui-text-muted);font-size:var(--ui-fs-base);">${value}</span>
        <button type="button" class="prop-chain-btn" id="${id}" data-part="end-slot" aria-expanded="${open}" title="${open ? 'Collapse' : 'Expand'}">${open ? _GRD_FOLD_UP : _GRD_FOLD_DN}</button>
      </div>`;
}
/* ★② D7(대성 0914 · 현빈 13671 «그리드 피커의 부품» · PART-grid-picker-13671.md) — 칸 수 고르기 머리 = 8910 grid-v1 «Grid picker» 부품 꼴
 *  [Grid picker 열 □ | ​ 행 □ | 접기 end-slot] · 접기 단추 = 옛 #grd-size-toggle(같은 바이트 쉐브론 · _grdWireFold 그대로) · 몸 = 옛 #grd-size-body · 피커 = 옛 #grd-grid-picker
 *  열/행 두 칸(#grd-cols-number · #grd-rows-number 새) = 피커와 같은 _pick 콜백 · 옛 «열 N, 행 M» 값 글·hover «c × r» 걷음(두 칸이 지금 값) */
function _grdPickerHeadHtml(nCols, nRows, open) {   // data-own="layout"(접기 단추) — D7 로 피커 머리가 Layout 파트 맨 위(layout_v1.31 L4) · 게이트 규칙은 *-toggle 을 size 로 봄(panel-section-gate G1)
  const num = (id, lbl, v, min, max) => `<div class="prop-icon-input" data-part="number"><span class="prop-xy-label">${lbl}</span><input type="number" class="prop-number" id="${id}" min="${min}" max="${max}" step="1" value="${v}" aria-label="${lbl}"></div>`;
  return `
      <div class="ui-layout" data-part="layout" data-lay-noslide><div class="ui-s2-main prop-row">
        <div class="ui-s2-cell"><span>Grid picker</span>${num('grd-cols-number', 'Columns', nCols, MIN_COLS, MAX_COLS)}</div>
        <div class="ui-s2-cell"><span>&#8203;</span>${num('grd-rows-number', 'Rows', nRows, MIN_ROWS, MAX_ROWS)}</div>
        <button type="button" class="prop-chain-btn" id="grd-size-toggle" data-own="layout" data-part="end-slot" aria-expanded="${open}" title="${open ? 'Collapse' : 'Expand'}">${open ? _GRD_FOLD_UP : _GRD_FOLD_DN}</button>
      </div></div>`;
}
function _grdWireFold(block, key, btnId, bodyId, dflt = false) {   // ★② U11 dflt = 기억 없을 때 열림 여부(size = 열림 · 그 밖 옛 접힘)
  const btn = document.getElementById(btnId), body = document.getElementById(bodyId);
  btn?.addEventListener('click', () => {
    const open = _grdSecToggle(block, key, dflt);
    if (body) body.style.display = open ? 'block' : 'none';
    btn.setAttribute('aria-expanded', String(open)); btn.title = open ? 'Collapse' : 'Expand'; btn.innerHTML = open ? _GRD_FOLD_UP : _GRD_FOLD_DN;
  });
}

/* ★t2-06(현빈 0.9.11_t2 「기본 상태를 접힘」): 행마다 칸이 하나씩이라 행이 많으면 패널이 길다 → 옆 절들과 같은 접이식(블록별 WeakMap · 기본 접힘). */
function _rowHeightHtml(rows, block) {
  if (rows.length < 2) return '';
  const open = _grdSecOpen(block, 'rowh');
  /* ★⑦-A(현빈 2026-11-13) — 적은 값 = 화면 높이(칸 위아래 여백 포함). 저장은 옛 뜻 그대로 — 보이기/받기만 gridRowFullH/gridRowStoredH 로 환산.
     빈 칸은 「자동 · 지금 높이」를 회색으로 보인다(재서 — 빈값 어휘 「자동」). */
  const _nowH = (ri) => { const el = block?.querySelector?.(`:scope > .grd-inner > .grd-cell[data-r="${ri}"]`); const h = el ? Math.round(el.offsetHeight) : 0; return h > 0 ? `Hug · ${h}` : 'Hug'; };   // 행 auto = 내용이 정함(FigCraft Hug · 현빈 261125 17:36 · 지디 판정)
  const items = rows.map((r, ri) => `
      <div class="grd-rowh-item-row" style="display:flex;align-items:center;gap:6px;">
        <span class="prop-sublabel" style="width:40px;font-size:11px;color:#888;">Row ${ri + 1}</span>
        <input type="number" class="prop-number grd-row-h-item" data-lay-noslide data-ri="${ri}" min="0" max="${gridRowFullH(block, ROW_H_MAX)}"
               placeholder="${r.height === 'auto' ? _nowH(ri) : 'Hug'}" value="${r.height === 'auto' ? '' : gridRowFullH(block, r.height)}" style="width:70px;">
      </div>`).join('');
  return `
      <div data-scope="block row">
${_grdFoldHeadHtml('grd-rowh-toggle', 'Row height', _fc(`${rows.length} rows`, `${rows.length}행`), open)}
      <div id="grd-rowh-body" style="display:${open ? 'block' : 'none'};">
      <div class="prop-row" style="align-items:flex-start;">
        <span class="prop-label" style="padding-top:4px;">Row height</span>
        <div class="grd-rowh-list" style="display:flex;flex-direction:column;gap:4px;flex:1;">${items}</div>
      </div>
      </div>
      </div>`;
}

/* ── 열/행 「간격」 UI ───────────────────────────────────────────────────────
 * ★2026-09-16(T-D): 09-05 에 지운 「간격」(양축 동시) 슬라이더의 재도입이 아니다 — 그건
 *   재도입하지 않는다(현빈 지시). 이번엔 열 간격/행 간격을 따로 조작한다(월계수 블록의
 *   "셀 가로/세로 간격" 2슬라이더 선례와 같은 형태, 라벨/필드명은 그리드 고유 어휘로 확정).
 * ★1열/1행에서는 그 축 갭이 화면에 효과가 없어 죽은 컨트롤이 된다 — cols.length>=2 /
 *   rows.length>=2 일 때만 각각 노출한다(_ratioRowHtml/_rowHeightHtml 과 같은 술어). */
function _gapRowHtml(cols, rows, colGap, rowGap) {
  /* ★표준 Layout L3(현빈 261124 L-4 · 시안 #mkp-layoutstd 간격 슬롯) — 열 ↔ · 행 ↕ 두 칸 한 줄(슬라이더 걷음 · id·범위(음수 겹치기 포함)·키 무변) · 1열/1행이면 그 칸만 빠진다(옛 술어 그대로) */
  const xId = cols.length >= 2 ? 'grd-col-gap-number' : undefined, yId = rows.length >= 2 ? 'grd-row-gap-number' : undefined;
  if (!xId && !yId) return '';
  return `
      <div data-scope="block" title="Column gap (↔) · Row gap (↕) px">${layoutGapSlotHTML({ xId, yId, x: colGap, y: rowGap, xMin: GRID_COL_GAP_MIN, yMin: GRID_ROW_GAP_MIN, max: GRID_GAP_MAX })}</div>`;
}

/* ── G19 「블럭 간격」 — 그리드 «밑» 자식 블럭이 하나라도 있을 때만 (죽은 조절칸은 숨긴다 — 위 _gapRowHtml 과 같은 술어) ──
 * 값 하나가 «격자↔첫 자식»과 «자식↔자식»을 같이 정한다(.grd-inner 를 스택의 0번 항목으로 본다).
 * ★키 = data-child-gap · 기본·범위는 js/grid-children.js 한 곳(window 로 읽는다 — 이 파일은 그 모듈을 import 하지 않는다:
 *   Node 시험이 이 파일을 tmp 로 복사해 import 줄을 바꿔 끼우므로 새 import 한 줄이 그 시험들을 깨뜨린다).
 * ⛔rowGap 재사용 금지(1행 기본이라 숨어 있고 −50 까지라 자식이 칸과 겹친다 — 측정 M3 ④). */
function _childGapRowHtml(block) {
  const kids = window.gridKids?.(block) || [];
  if (!kids.length) return '';
  const v = window.gridChildGap?.(block) ?? 24;
  const lo = window.GRID_CHILD_GAP_MIN ?? 0, hi = window.GRID_CHILD_GAP_MAX ?? 80, st = window.GRID_CHILD_GAP_STEP ?? 2;
  return `
      <div data-scope="block" title="${_fc('Gap between the grid and the blocks below, and between those blocks (px)', '격자와 아래 블럭 사이·블럭끼리 간격(px)')}">${layoutSlotNumberHTML({ id: 'grd-child-gap-number', label: _fc('Block gap', '블럭 간격'), value: v, min: lo, max: hi, step: st })}</div>`;   // 표준 Layout L4 블럭 슬롯 숫자(슬라이더 걷음 · id·키·범위·step 무변)
}

/* ── G19 「＋ 블럭 넣기 ▾」 — 그리드 «밑»에 블럭을 쌓는다(블럭 선택 + T/G/K 는 지금처럼 «뒤 형제»: insert-anchor G3).
 * ★꼴은 같은 패널의 「＋ 줄 추가 ▾」(_grdAddKindSelectHtml)와 같다 — prop-select 하나, 머리 옵션은 값 없음.
 * ★«블럭 단위 선택»(칸/줄을 아직 안 고른 상태 — 첫 클릭 · _anyHit 없음)에서만 뜬다. 칸/줄을 고른 상태의 패널은 «그 칸» 손잡이 자리다.
 *   ⛔조건에 _nestHit 을 섞지 마라 — grid-nested-line-select A3-양성2 가 「줄 없음 vs 중첩 줄」 손잡이 차이를 재는데, 섞으면 이 select 하나가 그 차이(−1)로 샌다(실측).
 *   ⚠️이건 판단이다 — 측정 근거: 그 상태(4×4 줄 선택)의 패널 순증이 기준선에서 이미 +60(합격선 60, G2 ⑴)이라
 *     한 줄(+35px)이 들어갈 자리가 0 이다. 펴 둔 채로 넣으려면 G2 골든 «재촬영»(별도 커밋) 판단이 먼저다.
 *   ⇒ 숨긴 자리(줄 선택 상태)는 G2 가 재고, 뜨는 자리(블럭 선택 상태)는 tests/dom/grid-children.dom.spec.js K13 이
 *     «같은 패치에서» 따로 잰다(가로 넘침 0 · 한 줄).
 * ⛔줄바 «위»(Layout)에 두지 않는다 — tests/dom/grid-cell-panel-handles G2 ⑵(줄바가 더 밀리면 안 된다). */
const _GRD_KID_KINDS = [['body', 'Text'], ['h2', 'Heading'], ['image', 'Image'], ['gap', 'Spacer']];
function _grdKidsAddSectionHtml() {
  return `
    <div class="prop-section" id="grd-kids-section" data-scope="block" style="padding-top:var(--ui-pad-panel);">
      <div class="prop-row" style="align-items:center;gap:6px;">
        <select class="prop-select" id="grd-kid-add-kind" style="flex:1 1 0;min-width:0;width:auto;"
                title="Add block below grid">
          <option value="">Add block below grid</option>
          ${_GRD_KID_KINDS.map(([k, ko]) => `<option value="${k}">${ko}</option>`).join('')}
        </select>
      </div>
    </div>`;
}

/* ── 칸 «테두리» UI — T-172 ────────────────────────────────────────────────
 * ★★왜 「칸 꾸미기」 절이 아니라 여기(Layout)인가.
 *   「칸 꾸미기」 절은 자기 입으로 «이 칸에만 적용된다»고 말한다(그 절의 힌트 원문).
 *   이 손잡이는 «블록 통째»라, 거기에 넣으면 패널이 «거짓말»을 한다. 같은 축(블록 전체에
 *   걸리는 배치 손잡이 — 비율·행 높이·간격·정렬)이 모여 있는 Layout 이 제 집이다.
 * ★★굵기가 0 이면 «색·꼴 줄을 아예 안 낸다».
 *   ⑴ 선이 없는데 색·꼴은 «죽은 컨트롤»이다 — 바로 위 _gapRowHtml 이 1열/1행에서 같은
 *      판단을 이미 했다(「그 축 갭이 화면에 효과가 없어 죽은 컨트롤이 된다」). 같은 술어다.
 *   ⑵ 그리고 패널이 이미 길다. 세 줄을 늘 내면 순증이 164px 였다(실측 2026-09-24,
 *      tests/dom/grid-cell-panel-handles.dom.spec.js G2 합격선 +60). 접힘 절을 새로 만드는
 *      대신 «필요할 때만 나오게» 한다 — 손잡이 수는 그대로고 기본 화면만 짧아진다.
 *   ⚠️이 선택이 만든 사각지대 = 「켠 상태의 패널 폭」을 G2 가 «안 잰다»(늘 꺼진 픽스처를 쓴다).
 *     그 자리를 tests/dom/grid-cell-border.dom.spec.js S7 이 «같은 패치에서» 따로 잰다.
 * ★1칸(1×1)이어도 숨기지 않는다 — 간격과 술어가 다르다. 칸이 하나여도 테두리는 «보인다».
 * ⛔새 아이콘을 만들지 않는다(U-SVG 가 규격을 통일 중) — 전부 글자 라벨과 기존 부품이다. */
/** 「칸 테두리」 절 — ⛔Layout «안»이 아니라 줄바 «아래»에 산다.
 *  ★★왜 옮겼나 (2026-09-24 실측). 이 손잡이를 Layout 절에 넣었더니
 *    tests/dom/grid-cell-panel-handles.dom.spec.js G2 ⑵ 가 빨개졌다 —
 *    「줄바(#grd-line-summary)가 기준선보다 아래로 밀리면 안 된다(Δ ≤ 0)」.
 *    줄바는 이 패널에서 손이 제일 자주 가는 자리라 창 900px 에서 화면 밖으로 내려가면 안 된다
 *    (같은 까닭으로 f724dc1 이 「줄 꾸미기」를 Typography «위»로 올렸다).
 *  ⇒ 줄바 «위»에는 무엇도 새로 못 올린다. 그래서 바로 아래에 «자기 절»로 놓는다.
 *  ★덤 — 칸/줄을 안 고른 «블록만 선택» 상태에서는 줄바·칸 꾸미기·줄 꾸미기가 전부 빈 문자열이라,
 *    이 절이 Layout 바로 다음에 온다. 「표를 만들려고 블록을 고른」 사람이 보는 순서가 그거다. */
/* ★2026-09-25 R2 — 이 절의 «범위»가 화면에 없었다.
 *   슬라이더는 «블록의 모든 칸»에 걸리는데, 바로 25px 아래 「칸 꾸미기 · 1행 1열」 절은
 *   「이 칸에만 적용된다」고 적혀 있다. 둘 다 「칸…」으로 시작해 같은 축으로 읽혔다.
 * ⇒ 절 제목 한 줄로 범위를 «먼저» 말한다. 라벨을 「모든 칸 테두리」로 늘리는 길도 있었지만
 *   `.prop-label` 은 56px 고정(overflow:hidden)이라 그 자리에서 잘린다 — R1 이 고치고 있는
 *   바로 그 병이다. 제목은 다른 절(Grid·Layout·Image)과 «같은 부품»이라 새 관용구도 아니다.
 * ⛔자리는 안 옮긴다 — 줄바 «바로 아래»는 G2 ⑵(줄바가 더 밀리면 안 된다) 때문에 정해진 자리다. */
function _borderSectionHtml(bd) {
  return `
    <div class="prop-section" data-scope="block all">
      <div class="prop-section-title" title="Applies to all cells of this block — not the Cell section below (one cell)">All cells stroke</div>
${_borderRowHtml(bd)}
    </div>`;
}

/* ══ ★A6 Stroke 미리셋 한 줄 + 하위 머리 ＋/− (지디 판정 261129 · 현빈 위임 · ~/tp-briefs/rpqa-0914-a6a7a11-decision.md) ══
 * 미리셋 = 스프레드시트 테두리 고르개 꼴 [모두 · 안쪽 · 바깥 · 가로 · 세로 · 없음] — «있는 키만»(cellBorderWidth · cellBorderEdges · blockOutline) · 한 번 = updateGridBlock 한 문(⌘Z 한 걸음).
 *   모두 = 칸 네 변 · 안쪽 = 구분선 행 사이+칸 사이 · 가로 = 행 사이 · 세로 = 칸 사이 · 바깥 = 칸 끔(굵기 0) + 외곽선 네 변(외곽선은 굵기 0 이면 1 로 그린다) · 없음 = 칸 끔 + 외곽선 끔.
 *   «칸 사이 줄»(괘선)은 축이 달라 안 건드린다. 켜는 굵기 = 지금 굵기(0 이면 1).
 * 하위 머리 = 절 머리와 같은 ＋/− 부품 꼴(prop-sec-add) · 꺼지면 몸 없음(g3#5 «＋인데 몸에 컨트롤이 보임»). */
const _GRD_STROKE_PRESETS = [['all', 'All', 'All four sides of each cell'], ['inner', 'Inner', 'Inner lines only — between rows and cells'], ['outer', 'Outer', 'Outer four sides only'],
  ['h', 'H', 'Horizontal lines between rows only', 'Horizontal lines'], ['v', 'V', 'Vertical lines between cells only', 'Vertical lines'], ['none', 'None', 'Cell stroke and outline off']];
function _grdStrokePresetOf(bd, o) {
  const out = GRID_OUTLINE_SIDES.filter((sd) => o.on[sd]), e = bd.edges ? [...bd.edges].sort().join(',') : null;
  if (!(bd.width > 0)) return out.length === 0 ? 'none' : out.length === 4 ? 'outer' : '';
  if (out.length) return '';
  return e === null ? 'all' : e === 'top,vsep' ? 'inner' : e === 'top' ? 'h' : e === 'vsep' ? 'v' : '';
}
function _grdStrokePresetFields(k, bd) {
  const w = bd.width > 0 ? bd.width : 1;
  return { all: { cellBorderWidth: w, cellBorderEdges: null, blockOutline: '' }, inner: { cellBorderWidth: w, cellBorderEdges: 'top,vsep', blockOutline: '' },
    h: { cellBorderWidth: w, cellBorderEdges: 'top', blockOutline: '' }, v: { cellBorderWidth: w, cellBorderEdges: 'vsep', blockOutline: '' },
    outer: { cellBorderWidth: 0, blockOutline: 'all' }, none: { cellBorderWidth: 0, blockOutline: '' } }[k];
}
function _grdStrokePresetHtml(bd, block) {
  const cur = _grdStrokePresetOf(bd, gridBlockOutline(block)), noV = !(Number(bd.nCols) > 1);
  const btn = ([k, ko, tip, aria]) => `<button type="button" class="prop-type-btn${cur === k ? ' active' : ''}" data-stroke-preset="${k}"${aria ? ` aria-label="${aria}"` : ''} aria-pressed="${cur === k}"${k === 'v' && noV ? ' disabled' : ''} title="${k === 'v' && noV ? 'One column — no space between cells' : tip}">${ko}</button>`;
  return `
    <div class="prop-row" id="grd-stroke-preset" data-scope="block all">
      <div class="prop-type-group" role="group" aria-label="Stroke presets" style="flex:1;min-width:0;margin-bottom:0;">
        ${_GRD_STROKE_PRESETS.map(btn).join('')}
      </div>
    </div>`;
}
/** 하위 머리 — 제목 + ＋/−(strokeHeadToolsHTML 과 같은 prop-sec-add 꼴 · id 만 다름) */
function _grdSubHeadHtml(id, title, on, tip, aria = title, addT = `${title} 켜기`, rmT = `${title} 끄기`) {
  return `<div class="prop-section-title-row"><div class="prop-section-title" title="${tip}">${title}</div>
        <label class="prop-chain-btn prop-sec-add" title="${on ? rmT : addT}"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} aria-label="${aria}">
          <svg class="prop-sec-add-plus" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 2v8M2 6h8"/></svg>
          <svg class="prop-sec-add-minus" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 6h8"/></svg>
        </label></div>`;
}

/* ══ 블럭 외곽선 (G17 · 2026-10-03) — 네 변 각각 + 「사방」·「없음」 ══════════════════════
 * ★모델·읽는 문은 grid-block.js(gridBlockOutline · dataset.blockOutline) 하나다 — 여기선 목록을 만들어 «한 문»으로 보낸다.
 * ★이름 「블럭 외곽선」 — 바로 위 「모든 칸 테두리」(칸의 네 변)·「칸 사이 줄」(간격 가운데)과 «다른 축»임을 이름이 말한다.
 * ★단추 여섯을 «한 줄»에 둔다(지디 사전 결정: 빡빡하면 두 줄로 가르지 말고 줄여라). 라벨 칸 없이 절 제목이 이름을 맡아
 *   한 줄 폭(≈211px)을 단추가 다 쓴다 — 여섯 × 최소 28 + 간격 4×5 = 188 이라 기본 28px 그대로 들어간다(줄일 필요 없음, 실측은 시험이 잰다).
 * ★굵기·색·꼴은 위 「모든 칸 테두리」 값을 따른다(새 손잡이 0) — 그 사실을 title 로 말한다. */
function _grdOutlineSectionHtml(block) {
  const o = gridBlockOutline(block), anyOn = GRID_OUTLINE_SIDES.some((sd) => o.on[sd]);
  return `
    <div class="prop-section" data-scope="block">
      ${_grdSubHeadHtml('grd-outline-on', 'Outer stroke', anyOn, `Outer edges of the block — separate from cell borders and cell lines · ${o.own ? `Weight and color below (now ${o.width}px) · replaces the cell edge on that side (leave weight empty to follow All cell borders)` : `Weight, color and style follow All cell borders (now ${o.width}px ${o.style})`}`, 'Outer stroke', 'Add stroke', 'Remove stroke')}
      ${!anyOn ? '' : /* ★A6 — 꺼지면 몸 없음 */ /* 단계 4(표준 Stroke · 시안 strokestd2 9) — 옛 단추 여섯 = edge-select 슬롯(바깥 넷 · 모두/없음) · 옛 id grd-outline-group · 옛 속성 data-outline-side/-all 지킴(시험·외부가 찾는다) */
      edgeSelectHTML({ prefix: 'grd-outline', edges: GRID_OUTLINE_SIDES, on: GRID_OUTLINE_SIDES.filter(sd => o.on[sd]), groupId: 'grd-outline-group', label: '',
        btnAttrs: (k) => (GRID_OUTLINE_SIDES.includes(k) ? `data-outline-side="${k}"` : k === 'all' ? `data-outline-all="1"` : k === 'none' ? `data-outline-all="0"` : '') })}${/* 294 GRID-OUTLINE-WIDTH-KEY-01 · 같은 줄에 잇는다(꺼진 판 패널 HTML 바이트 무변 · bt2-safety T6) — 켠 변이 있을 때만 굵기·색(표준 Stroke 부품 · 새 CSS 0 · 위치 = 안쪽 고정: 블럭 border + border-box) */
      GRID_OUTLINE_SIDES.some(sd => o.on[sd]) ? '\n      ' + strokeSectionHTML({ prefix: 'grd-outline-stroke', width: o.width, maxWidth: GRID_BORDER_W_MAX, align: 'inside', canAlign: false,
        alignWhy: _fc('Position: the outline is drawn inside the block', '위치 — 외곽선은 블럭 안쪽에 긋습니다'), colorHtml: window.colorFieldHTML({ idPrefix: 'grd-outline-color', ids: { color: 'grd-outline-color' }, hex: swatchHex(o.color, '#d0d0d0'), alpha: false, gradientCss: o.color, label: '외곽선 색' }) }) : ''}
    </div>`;
}

/** 배선 — 목록을 만들어 updateGridBlock «한 문»으로 보낸다(⌘Z: 그 문이 앞 표본, 끝 표본 래퍼가 뒤 표본을 찍는다). */
function _grdWireOutlineSection(block, addr) {
  /* ★A6 하위 머리 ＋/− — ＋ = 네 변 · − = 끔(updateGridBlock 한 문) */
  document.getElementById('grd-outline-on')?.addEventListener('change', (e) => _grdToastCellFail(window.updateGridBlock?.(block.id, { blockOutline: e.target.checked ? 'all' : '' })));
  /* 단계 4 — edge-select 배선(부품) · 쓰기 = 옛 그대로 updateGridBlock «한 문»(⌘Z 앞 표본 · 끝 표본 래퍼) → commit 따로 없음 */
  wireEdgeSelect({ groupId: 'grd-outline-group', edges: GRID_OUTLINE_SIDES, read: () => new Set(GRID_OUTLINE_SIDES.filter(k => gridBlockOutline(block).on[k])),
    write: (set) => { const was = GRID_OUTLINE_SIDES.some(k => gridBlockOutline(block).on[k]); _grdToastCellFail(window.updateGridBlock?.(block.id, { blockOutline: GRID_OUTLINE_SIDES.filter(k => set.has(k)).join(',') }));
      if (GRID_OUTLINE_SIDES.some(k => gridBlockOutline(block).on[k]) !== was) showGridProperties(block, addr); } });   // 294 — 굵기·색 줄이 나고 들어간다
  /* 294 — 굵기·색: 칸 테두리 줄과 같은 결(입력 중 = 키 쓰고 다시 그림 · change = push-after 한 칸 · 자동저장) · 키 = blockOutlineWidth/Color(grid-block.js 잣대) */
  const live = (k, v) => { _grdToastCellFail(window.updateGridBlockRaw?.(block.id, { [k]: v }, { noHistory: true, keepPanel: true })); window._grdSyncLineMark?.(block, grdGetActiveLine(block)); };   // 리뷰 L2·L3 — 같은 잣대(0 = 키 지움 · 색 검사)로 · 기록은 commit 한 칸 · 칸 테두리 길처럼 줄 표식 맞춤 · 리뷰 2회차 H1 — keepPanel(입력 중 패널을 갈아 끼우면 초점·다음 글자를 잃는다)
  if (!document.getElementById('grd-outline-stroke-width')) return;
  /* 굵기 = 표준 부품 배선(noColor — 색은 아래 손 배선) · 미카사 32판 곁: 0(= 키 지움) 뒤 칸에 «0» 이 남아 실제 1px 와 달랐다 → commit 때 지금 그려지는 굵기로 */
  wireStrokeSection({ prefix: 'grd-outline-stroke', maxWidth: GRID_BORDER_W_MAX, headToggle: false, noColor: true,
    adapter: { width: (v) => live('blockOutlineWidth', v), commit: () => {
      const w = document.getElementById('grd-outline-stroke-width'); if (w && !block.dataset.blockOutlineWidth) w.value = String(gridBlockOutline(block).width);
      window.pushHistory?.(); window.scheduleAutoSave?.(); } } });
  /* 미카사 32판 ✘2 — 색 칸: wireColorField 는 «-color·-hex·-alpha» 셋이 다 있어야 묶는다(alpha:false 면 null = 배선 0).
     ⇒ 바로 위 「모든 칸 테두리」 색과 같은 손 배선(견본 = 그 안 input[type=color] · hex = wireHexText) · 쓰기 = updateGridBlock 한 문(⌘Z 한 칸) */
  const oPick = document.getElementById('grd-outline-color');
  const oHex  = document.getElementById('grd-outline-color-hex');
  const oSw   = oPick?.closest('.prop-color-swatch');
  const oPaint = (hex) => { if (oSw) { oSw.classList.toggle('swatch-none', !hex); oSw.style.background = hex || ''; } };
  oPick?.addEventListener('input', () => oPaint(oPick.value));
  oPick?.addEventListener('change', () => { if (oHex) oHex.value = oPick.value.replace('#', '').toUpperCase(); _grdToastCellFail(window.updateGridBlock?.(block.id, { blockOutlineColor: oPick.value })); });
  wireHexText(oHex, {
    parse: (raw) => parseHex6(raw), format: (v) => formatHex6(v),
    getCurrent: () => swatchHex(gridBlockOutline(block).color, '#d0d0d0'),
    onApply: (v) => { oPaint(v || ''); if (v && oPick) oPick.value = v; },
    onCommit: (v) => { if (v) _grdToastCellFail(window.updateGridBlock?.(block.id, { blockOutlineColor: v })); },
  });
}

/* ══ 블럭 배경 (G12 · 2026-10-04) — 토글 + 켜면 «동적으로 생기는» 줄들 ══════════════════════════════
 * ★모델·읽는 문은 grid-block.js(gridBlockBg · dataset.blockBg*) 하나다. 단추·토글·이미지는 updateGridBlock «한 문»(⌘Z 한 걸음),
 *   슬라이더·색은 끄는 동안 applyGridBlockBg(층 «한 노드»만 같은 HTML 로) — 이력은 bindSlider·wireColorField 규약 그대로.
 * ★자리 = 「블럭 외곽선」 바로 아래, «블럭만 고른 상태»에서만(_anyHit 거짓) — G19 「＋ 블럭 넣기」와 같은 규칙.
 *   까닭: grid-cell-panel-handles G2 합격선(+60)의 남은 여유가 1px 이고, 그 골든 장면은 «칸 줄 선택»이다.
 * ⛔colorFieldHTML·wireColorField 는 window 로 부른다 — unit 하네스(grid-line-add 등)가 color-picker.js 를 «필요한 이름만» 대역으로
 *   불러서, import 이름을 늘리면 모듈 로드가 통째로 실패한다(실측 2026-10-04: 그 대역에 colorFieldHTML 없음 → 20여 건 빨강).
 * ★새 클래스 0 — prop-toggle · colorFieldHTML · prop-action-btn · alignBtn(object-h/object-v = ALIGN_ICONS SSOT) · sliderRowHTML · prop-sublabel.
 * ⛔위치 단추에 data-align 을 붙이지 마라 — prop-text-wireup-align.js 가 .prop-align-btn[data-align] 을 전부 잡아 블럭을 정렬한다.
 * ★라벨 「배경 여백」(현빈 확정) — 패딩(안쪽)도 마진(밀어냄)도 아니다. */
/* 위치 단추 여섯 — 이름은 객체정렬 «정본 6개» 그대로(align-btn-ssot C3: 「이름이 정확히 그 6개」). 세로 가운데 그림 키는 'middle', CSS 값은 'center'. */
let _grdBbgCardOpen = true;   // ㉔ 카드 접힘 = 패널 안 기억만(저장 0 · 효과 카드 fxIsCardOpen 과 달리 블럭 키 없음)
function _grdBlockBgSectionHtml(block) {
  const bg = gridBlockBg(block);
  /* ★A5(지디 261128 · g3#4) — 켬/끔 = Fill 절 머리 ＋/−(fillHeadToolsHTML · 다른 블럭 Fill 과 같음) · 옛 «블럭 배경 □ 켜기» 체크 걷음 · 키 blockBgOn 그대로 */
  /* U403 블럭 판 ⑥(지디 261227) — 깃발 chart 켬 + 29·55 = Fill 머리 [접기](fillHeadToolsHTML dstd) · 블럭 바탕 ＋ = 몸 빈 칠 줄(#grd-bbg-fill-add · 배선 = 아래 wireFillSection adapter.add 그대로) · 끔 = 옛 바이트 */
  if (!bg.on) {
    return `
    <div class="prop-section" id="grd-bbg-section" data-scope="block" title="Fill behind the whole grid block — out past the block by Background padding">
      ${fillSectionHTML({ prefix: 'grd-bbg-fill', on: false, colorHtml: '', ...(window.dstdApply?.FAMILY?.chart ? { dstd: true } : {}) })}
    </div>`;
  }
  const [px, py] = bg.pos.split(' ');
  const posRow = bg.img ? `
      <div class="prop-row">
        <span class="prop-label">Position</span>
        <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:0;">
          <div class="prop-align-group" id="grd-bbg-pos-x" role="group" aria-label="배경 가로 위치">
            ${alignBtn('object-h', 'left', { label: 'Align left', title: 'Align left', active: px === 'left', attrs: { 'data-bbg-h': 'left' } })}
            ${alignBtn('object-h', 'center', { label: 'Align center', title: 'Align center', active: px === 'center', attrs: { 'data-bbg-h': 'center' } })}
            ${alignBtn('object-h', 'right', { label: 'Align right', title: 'Align right', active: px === 'right', attrs: { 'data-bbg-h': 'right' } })}
          </div>
          <div class="prop-align-group" id="grd-bbg-pos-y" role="group" aria-label="배경 세로 위치">
            ${alignBtn('object-v', 'top', { label: 'Align top', title: 'Align top', active: py === 'top', attrs: { 'data-bbg-v': 'top' } })}
            ${alignBtn('object-v', 'middle', { label: 'Align middle', title: 'Align middle', active: py === 'center', attrs: { 'data-bbg-v': 'center' } })}
            ${alignBtn('object-v', 'bottom', { label: 'Align bottom', title: 'Align bottom', active: py === 'bottom', attrs: { 'data-bbg-v': 'bottom' } })}
          </div>
        </div>
      </div>` : '';
  const sub = (lbl, id, max, step, value) => `
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="prop-sublabel" style="width:24px;font-size:11px;color:#888;flex-shrink:0;">${lbl}</span>
            <input type="range" class="prop-slider" id="${id}-slider" min="0" max="${max}" step="${step}" value="${value}">
            <input type="number" class="prop-number" id="${id}-num" min="0" max="${max}" value="${value}">
          </div>`;
  return `
    <div class="prop-section" id="grd-bbg-section" data-scope="block">
      ${fillSectionHTML({ prefix: 'grd-bbg-fill', hiddenWhy: '', hidden: fillHiddenOf(block), colorHtml: window.colorFieldHTML({ idPrefix: 'grd-bbg', hex: swatchHex(bg.color, '#f5f5f5'), alpha: parseAlphaFromColor(bg.color) }) })}   <!-- 표준 Fill F5-2 — 블럭 배경 색 = 표준 줄 · 켬/끔 정본 = 옛 토글(지디 (가) · Stroke 그리드와 같게 · 키 무변) -->
      <div class="prop-row">
        <span class="prop-label">Image</span>
        <div style="display:flex;gap:4px;flex:1;min-width:0;">
          <button class="prop-action-btn secondary" id="grd-bbg-img-btn">${bg.img ? 'Replace image' : 'Choose image'}</button>
          ${bg.img ? '<button class="prop-action-btn danger" id="grd-bbg-img-clear">Remove image</button>' : ''}
        </div>
        <input type="file" id="grd-bbg-img-input" accept="image/*" style="display:none">
      </div>${posRow}
      <div class="prop-row" style="align-items:flex-start;">
        <span class="prop-label" style="padding-top:4px;" title="배경을 블럭 «바깥»으로 얼마나 넓힐지 — 이웃을 밀지도, 칸을 줄이지도 않습니다">배경 여백</span>
        <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:0;">${sub('상하', 'grd-bbg-pady', GRID_BLOCK_BG_PAD_Y_MAX, 4, bg.padY)}${sub('좌우', 'grd-bbg-padx', GRID_BLOCK_BG_PAD_X_MAX, 2, bg.padX)}
        </div>
      </div>
      ${/* ★GRID-BG-RADIUS-SHADOW-01 — 「코너」 = 프레임 Style 절과 같은 말·같은 범위(prop-frame.js ss-radius 0~80) · 같은 그리개 sliderRowHTML */
        /* ★qa1642 ㉓㉔(현빈 261126) — 투명도·모서리 = 표준 Appearance 한 줄(Opacity | Corner radius · FigCraft Appearance) · 옛 투명도 슬라이더 걷음 · 그 줄 = 펼친 prop-cell-card(텍스트 Effects 카드 꼴 · 머리 누름 접기) · 저장 키 blockBgOpacity·blockBgRadius 무변 */
        `<div class="prop-cell-card${_grdBbgCardOpen ? ' expanded' : ''}" id="grd-bbg-card"><div class="prop-cell-card-header" id="grd-bbg-card-head"><span class="prop-cell-card-title" style="flex:1;" title="배경 상자 전체(색·이미지) — Opacity 는 위 Fill 색의 알파와 따로 곱해진다(dataset.blockBgOpacity · 층 opacity)">Background</span></div><div class="prop-cell-card-body" id="grd-bbg-card-body"${_grdBbgCardOpen ? '' : ' hidden'}>${
        appearanceSectionHTML({ prefix: 'grd-bbg', op: { value: bg.opacity }, radius: { numberId: 'grd-bbg-radius-num', value: bg.radius, max: GRID_BLOCK_BG_RADIUS_MAX, corners: bg.corners ?? null /* 모델 «끔 = undefined»(c21ec4145 B10 계약) ↔ 부품 «undefined = 모서리 없는 자리(단추 보류)» → 패널에서만 null(끔·살아 있음) */ } })}</div></div>`}   <!-- ★표준 Appearance A3(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·키·범위 무변 · 자리 = 블럭 배경 슬롯 안 그대로 -->
    </div>`;   /* ★U1 — 그림자(fxSectionHtml 'grdbb')는 Effects 절로 옮겼다(showGridProperties · _grdBlockBgFxHtml) */
}

/** Effects 절 조각(U0b effects-registry fxSectionParts → { headTools, body, id }) — 그리드 자신용.
 *  블럭만 고름 + 블럭 배경 켬 = 배경 상자 그림자('grdbb' · 스코프 block) · 원 그림 줄 = 원 효과('grdc' · 스코프 line). 둘은 배타. 해당 없으면 null. */
function _grdFxParts(anyHit, block) {
  if (!anyHit) return gridBlockBg(block).on ? { scope: 'block', ...window.fxSectionParts(block, 'grdbb') } : null;
  if (!_grdIsImgHit(anyHit) || anyHit.line.imgShape !== 'circle') return null;
  return { scope: 'line', ...window.fxSectionParts(_grdFxProxyOf(block, anyHit.r, anyHit.c, anyHit.li, anyHit.np, anyHit.line), 'grdc') };
}
/** 배선 — 단추·토글·이미지는 updateGridBlock «한 문», 슬라이더·색은 층 «한 노드»만(applyGridBlockBg). */
function _grdWireBlockBgSection(block) {
  if (!document.getElementById('grd-bbg-section')) return;
  const commit = (patch, opts) => _grdToastCellFail(window.updateGridBlock?.(block.id, { blockBg: patch }, opts));
  /* ＋/− = updateGridBlock «한 문»(제 이력 한 칸) · 눈만 pushHistory — hid 로 갈라 ＋/− 가 이력 두 칸이 되지 않게 */
  let hid = false;
  wireFillSection({ prefix: 'grd-bbg-fill', adapter: { add: () => { hid = false; commit({ on: true }); }, none: () => { hid = false; commit({ on: false }); },
    hide: (on) => { hid = true; setFillHiddenKey(block, on); window.scheduleAutoSave?.(); }, commit: () => { if (hid) window.pushHistory?.(); hid = false; } } });
  if (!gridBlockBg(block).on) return;   // 217 16판 ② — 눈 산다(섹션·프레임 꼴 · − = 제목 옆 토글 그대로) · 그리기 = css 규칙 한 줄(.grd-bg 색만 · 그림 그대로)
  window.wireColorField?.('grd-bbg', {
    initialAlpha: parseAlphaFromColor(gridBlockBg(block).color),
    onApply: (c) => { block.dataset.blockBgColor = c; window.applyGridBlockBg?.(block); window.scheduleAutoSave?.(); },
    onCommit: () => window.pushHistory?.(),
  });
  const imgBtn = document.getElementById('grd-bbg-img-btn');
  const imgIn = document.getElementById('grd-bbg-img-input');
  imgBtn?.addEventListener('click', () => imgIn?.click());
  imgIn?.addEventListener('change', () => {
    const f = imgIn.files && imgIn.files[0];
    imgIn.value = '';
    if (!grdImageFileOk(f)) return;   // ★파일 입구 = 바이트 게이트 + trusted «같이»(grid-callsite-ssot 가 센다)
    grdPickedImageSrc(f).then(got => { if (got) commit({ image: got.src }, { trusted: true }); });   // ★E91 — 자산 URL(없으면 data URL) · 캡 면제 규약 그대로
  });
  document.getElementById('grd-bbg-img-clear')?.addEventListener('click', () => commit({ image: null }));
  const cur = () => gridBlockBg(block).pos.split(' ');
  document.querySelectorAll('#grd-bbg-pos-x [data-bbg-h]').forEach(b => b.addEventListener('click', () => commit({ pos: `${b.dataset.bbgH} ${cur()[1]}` })));
  document.querySelectorAll('#grd-bbg-pos-y [data-bbg-v]').forEach(b => b.addEventListener('click', () => commit({ pos: `${cur()[0]} ${b.dataset.bbgV}` })));
  const live = (key) => (v) => { block.dataset[key] = String(v); window.applyGridBlockBg?.(block); };
  bindSlider(document.getElementById('grd-bbg-pady-slider'), document.getElementById('grd-bbg-pady-num'), live('blockBgPadY'), { min: 0, max: GRID_BLOCK_BG_PAD_Y_MAX });
  bindSlider(document.getElementById('grd-bbg-padx-slider'), document.getElementById('grd-bbg-padx-num'), live('blockBgPadX'), { min: 0, max: GRID_BLOCK_BG_PAD_X_MAX });
  wireAppearanceSection({ op: { numberId: 'grd-bbg-opacity', apply: live('blockBgOpacity') }, radius: { numberId: 'grd-bbg-radius-num', max: GRID_BLOCK_BG_RADIUS_MAX, apply: live('blockBgRadius'),   // ㉓ 투명도 = 옛 bindSlider 몫(input 그림 · change 이력+저장)
    corners: { read: () => readCorners(block.dataset, 'blockBgRadius', block.dataset.blockBgRadius), apply: (a) => { const w = readCorners(block.dataset, 'blockBgRadius'); writeCorners(block.dataset, 'blockBgRadius', a); if (cornersRedraw(w, a)) window.applyGridBlockBg?.(block); } } } });   // 모서리 따로(7-3)   // 표준 Appearance A3(옛 bindSlider · 슬라이더 걷음 · change = 이력 + 저장 같음)
  document.getElementById('grd-bbg-card-head')?.addEventListener('click', () => { const b = document.getElementById('grd-bbg-card-body'); if (!b) return; _grdBbgCardOpen = b.hidden; b.hidden = !_grdBbgCardOpen; document.getElementById('grd-bbg-card')?.classList.toggle('expanded', _grdBbgCardOpen); });   // ㉔ 효과 카드 머리와 같은 접기   // 표준 Appearance A3(옛 bindSlider · 슬라이더 걷음 · change = 이력 + 저장 같음)
  window.wireFxSection?.(block, 'grdbb', () => window.showGridProperties?.(block));   // GRID-BG-RADIUS-SHADOW-01 — 에셋과 같은 배선
}

/* ══ 칸 «사이» 괘선 — 현빈 2026-09-30 ══════════════════════════════════════
 * 원문: 「각 칼럼 중간에 줄」＋「로우 간격에도 가로줄」＋「일괄도, 특정 경계만 넣거나 빼기도」
 *   ＋「굵기 그대로 넘치게 둬」.
 *
 * ★모델의 정본은 «경계 목록»(colRuleOn="1,0,1") 하나다 — 「모두」는 그 목록을 한 번에 채우는
 *   단추일 뿐이다. ⛔전체 스위치를 따로 두지 않는다: 그러면 스위치와 예외가 어긋난 상태가
 *   생긴다(선언부 GRID_RULE_* 머리말에 그 까닭이 있다).
 * ★손잡이는 축마다 «네 칸 + 경계 칩»이다. 경계 칩은 경계 수만큼 나고, 1행·1열이면 «아예 안 난다»
 *   (누를 데가 없는 자리에 스위치를 두면 「눌리는데 아무 일도 안 난다」가 된다 — 이 레포의 고질).
 * ⚠️★패널이 커진다 — G2(순증 합격선 +60)에 걸린다. ⛔접이식에 숨겨 «공짜로» 지나가지 않는다:
 *   그 검사 머리말이 금지한 바로 그 길이다. 정직하게 내고 기준점을 다시 찍는다(합격선 무접촉).
 * ⛔`|| 기본값` 금지 — 들여쓰기 0 이 「칸 높이 전체」라는 «유효값»이다. */
const _GRD_RULE_AX_LABEL = { col: 'Columns', row: 'Rows' }, _GRD_RULE_AX_NAME = { col: 'Column lines', row: 'Row lines' };   // 짧은 라벨 · 온 이름(title)
/* ⛔`{값: 글자}` 꼴로 쓰지 마라 — 이 파일의 _grdOptsHtml 은 `[[값, 글자], …]` 를 받는다
   (객체를 주면 `list.map is not a function` 으로 패널이 통째로 죽는다 · 2026-09-30 실측). */
const _GRD_RULE_SPAN_OPTS = [['cell', 'Per cell'], ['through', 'Continuous']];

/** 한 축의 손잡이 묶음 — «네 줄». 경계가 없으면 빈 문자열(그 축은 아예 안 그린다).
 *  ⛔줄을 더 늘리지 마라 — 축이 둘이라 한 줄이 늘면 패널은 «두 줄» 늘어난다(G2 순증).
 *    처음에 다섯 줄로 냈다가 순증 +436px 을 받았다. 지금 꼴은 그 실측에서 온 것이다. */
function _grdRuleAxisHtml(ax, ru) {
  const n = ru.on.length;
  if (n === 0) return '';
  const id = (k) => `grd-${ax}rule-${k}`;
  const hasColor = ru.color !== GRID_RULE_DEFAULT_COLOR;
  const hex = swatchHex(ru.color, GRID_RULE_DEFAULT_COLOR);
  const allOn = ru.on.every(Boolean);
  /* 경계 칩 — 누르면 그 경계 하나만 토글.
     ⛔칩에 «열 번호»를 쓰지 않는다: 경계는 열이 아니라 «열 사이»다(2열이면 경계 1개). */
  const chips = ru.on.map((v, i) => `<button type="button" class="prop-btn-sm${v ? ' active' : ''}"
              data-rule-ax="${ax}" data-rule-i="${i}" style="min-width:24px;padding:1px 5px;"
              aria-pressed="${v ? 'true' : 'false'}"
              title="${_fc(ax === 'col' ? `Turn the line between columns ${i + 1} and ${i + 2} on or off` : `Turn the line between rows ${i + 1} and ${i + 2} on or off`, `${ax === 'col' ? `${i + 1}·${i + 2}번째 열 사이` : `${i + 1}·${i + 2}번째 행 사이`}의 줄을 켜고 끕니다`)}">${i + 1}</button>`).join('');
  return `
        <div class="prop-row" style="gap:4px;flex-wrap:wrap;">
          <span class="prop-label" style="flex:0 0 auto;" title="${_GRD_RULE_AX_NAME[ax]}">${_GRD_RULE_AX_LABEL[ax]}</span>
          <button type="button" class="prop-btn-sm" id="${id('all')}" data-rule-ax="${ax}" data-rule-all="${allOn ? '0' : '1'}"
                  style="padding:1px 6px;" aria-label="${allOn ? 'Hide' : 'Show'} ${ax === 'col' ? 'all columns' : 'all rows'}" title="${allOn ? 'Hide' : 'Show'} ${ax === 'col' ? 'all columns' : 'all rows'}">${allOn ? 'Hide all' : 'Show all'}</button>
          ${chips}
        </div>
        <div class="prop-row">
          <span class="prop-label" title="${_fc('Line weight (px). Overflows if thicker than the gap', '줄의 굵기(px). 간격보다 굵으면 그대로 넘칩니다')}">Line weight / Inset</span>
          <input type="number" class="prop-number" id="${id('w')}" min="1" max="${GRID_RULE_W_MAX}" placeholder="1" value="${ru.width}" title="${_fc('Weight (px)', '굵기(px)')}">
          <input type="number" class="prop-number" id="${id('inset')}" min="0" max="${GRID_RULE_INSET_MAX}" placeholder="0" value="${ru.inset || ''}" title="${_fc('Inset at both ends (px). 0 = full cell', '양끝 들여쓰기(px). 0 = 칸 전체')}">
        </div>
        <div class="prop-row">
          <span class="prop-label" title="${ru.inset > 0 ? _fc('Span only works when the inset is 0', '들여쓰기가 0 일 때만 «통짜»가 뜻을 가집니다(둘은 반대말입니다)') : _fc('Span: one continuous line across the gaps', '통짜 = 반대 축 간격까지 가로질러 한 줄로 이어집니다')}">Span</span>
          <select class="prop-select" id="${id('span')}"${ru.inset > 0 ? ' disabled' : ''}>${_grdOptsHtml(_GRD_RULE_SPAN_OPTS, ru.span)}</select>
        </div>
        <div class="prop-row" style="margin-bottom:0;">
          <span class="prop-label" title="${_fc(`Line color. Empty = default ${GRID_RULE_DEFAULT_COLOR}`, `줄 색. 비우면 기본 ${GRID_RULE_DEFAULT_COLOR}`)}">Line color</span>
          ${window.colorFieldHTML({ idPrefix: id('color'), ids: { color: id('color'), hex: id('hex') }, hex, alpha: false, empty: !hasColor, gradientCss: hasColor ? ru.color : '', placeholder: 'Default', label: `${_GRD_RULE_AX_NAME[ax]} · Line color` })}
        </div>`;
}

function _grdRuleSectionHtml(block) {   // 머리 켬(#grd-rule-on) data-own="special:Grid" — U12(지디 판정)로 Component Grid 절 · 게이트 규칙은 *rule 을 stroke 로 봄(panel-section-gate G1)
  const ru = gridRules(block);
  const parts = GRID_RULE_AXES.map(ax => _grdRuleAxisHtml(ax, ru[ax])).filter(Boolean);
  if (parts.length === 0) return '';        // 1×1 — 경계가 하나도 없다
  /* ★접이식이다 — 옆의 「칸 꾸미기」·「줄 꾸미기」와 «같은 부품·같은 집»(_grdDisclosureHtml).
   * ⚠️★이것이 「손잡이를 접이식에 숨겨 G2 를 0원으로 지나가는」 것인가 — 판단이니 적어 둔다.
   *   펴서 냈더니 순증 **+436px**(합격선 60) 이었다. 그 수는 「이 기능이 한 절에 담길 양이 아니다」는
   *   뜻으로 읽었다 — 그래서 ⑴줄을 다섯에서 넷으로 줄이고 ⑵이 패널이 «이미 쓰는» 접이식으로 냈다.
   *   근거: 옆의 두 「꾸미기」 절이 더 자주 쓰는 손잡이인데도 접혀 있다 ⇒ 위계가 어긋나지 않는다.
   *   ⛔그래도 숨긴 것은 사실이다. 다르게 보면 되돌리고 기준점을 다시 찍어라(그 절차는 G2 머리말). */
  /* ★A6(지디 261129) — 접이식 → 하위 머리 ＋/−: 켜짐(경계 하나라도) = 몸 · 꺼짐 = 몸 없음(접힘 기억 _grdSecOpen 'rule' 은 안 씀) */
  const on = GRID_RULE_AXES.some((ax) => ru[ax].on.some(Boolean));
  return `
    <div class="prop-section" data-scope="block">
      ${_grdSubHeadHtml('grd-rule-on', 'Cell lines', on, 'Center lines in the cell gaps — ＋ turns all on · − turns all off', 'Cell lines', 'Add cell lines', 'Remove cell lines').replace('<input ', '<input data-own="special:Grid" ')}${on ? `
      <div id="grd-rule-body">
${parts.join('\n        <div class="prop-row" style="margin:4px 0 6px;height:1px;background:var(--ui-border,#333);"></div>')}
      </div>` : ''}
    </div>`;
}

/** 배선 — 값을 바꾸면 «그 자리에서» 반영된다. 되쓰기는 updateGridBlock 한 길(구조 값이라 패널을 다시 그린다). */
function _grdWireRuleSection(block) {
  const ru = gridRules(block);
  if (ru.col.on.length === 0 && ru.row.on.length === 0) return;   // 절 자체가 안 그려졌다
  const commit = (partial, label) => {
    window.pushHistory?.(label || '칸 사이 줄');     // ★적용 «전»에 한 번(구조 값 = push-before)
    const res = window.updateGridBlock?.(block.id, partial);
    if (res && res.ok === false) { _grdToastCellFail(res); return false; }
    window.scheduleAutoSave?.();
    return true;
  };
  /* ★A6 하위 머리 ＋/− — ＋ = 두 축 경계 모두 켬 · − = 모두 끔(목록 한 문 · ⌘Z 한 걸음) */
  document.getElementById('grd-rule-on')?.addEventListener('change', (e) => {
    const all = (ax) => ru[ax].on.map(() => (e.target.checked ? '1' : '0')).join(',');
    commit(Object.fromEntries(GRID_RULE_AXES.filter((ax) => ru[ax].on.length).map((ax) => [ax + 'RuleOn', all(ax)])));
  });
  if (!document.getElementById('grd-rule-body')) return;   // 꺼짐 = 몸 없음
  /* 경계 칩 · 「모두」 — 목록을 만들어 한 문으로 보낸다(칩마다 따로 보내면 ⌘Z 가 N 번이 된다). */
  document.querySelectorAll('[data-rule-i]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ax = btn.dataset.ruleAx;
      const i = Number(btn.dataset.ruleI);
      const next = ru[ax].on.map((v, k) => (k === i ? !v : v));
      commit({ [ax + 'RuleOn']: next.map(v => (v ? '1' : '0')).join(',') });
    });
  });
  document.querySelectorAll('[data-rule-all]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ax = btn.dataset.ruleAx;
      const to = btn.dataset.ruleAll === '1';
      commit({ [ax + 'RuleOn']: ru[ax].on.map(() => (to ? '1' : '0')).join(',') });
    });
  });
  for (const ax of GRID_RULE_AXES) {
    if (ru[ax].on.length === 0) continue;
    const id = (k) => `grd-${ax}rule-${k}`;
    document.getElementById(id('w'))?.addEventListener('change', (e) => {
      const raw = String(e.target.value).trim();
      commit({ [ax + 'RuleWidth']: raw === '' ? 1 : Math.max(1, Math.min(GRID_RULE_W_MAX, parseInt(raw, 10) || 1)) });
    });
    document.getElementById(id('inset'))?.addEventListener('change', (e) => {
      const raw = String(e.target.value).trim();
      /* ⛔빈 칸은 0 이다 — 「칸 높이 전체」가 기본이고, 그것이 «없는 값»이 아니다. */
      commit({ [ax + 'RuleInset']: raw === '' ? 0 : Math.max(0, Math.min(GRID_RULE_INSET_MAX, parseInt(raw, 10) || 0)) });
    });
    document.getElementById(id('span'))?.addEventListener('change', (e) => {
      commit({ [ax + 'RuleSpan']: e.target.value });
    });
    const pick = document.getElementById(id('color'));
    const hexEl = document.getElementById(id('hex'));
    pick?.addEventListener('change', () => { commit({ [ax + 'RuleColor']: pick.value }); });
    wireHexText(hexEl, {
      parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
      format: (v) => (v ? formatHex6(v) : ''),
      getCurrent: () => {
        const cur = gridRules(block)[ax].color;
        return cur === GRID_RULE_DEFAULT_COLOR ? '' : swatchHex(cur, '');
      },
      // 빈 칸 = 기본색으로 되돌림
      onCommit: (v) => { commit({ [ax + 'RuleColor']: v || GRID_RULE_DEFAULT_COLOR }); },
    });
  }
}

/* ══ 좌우 패딩 «제외»(전폭) — 그리드 티켓 ⑥ (2026-09-28) ═══════════════════
 * ★뜻: 섹션의 좌우 패딩을 «넘어» 이 그리드만 전폭으로 펴진다. 에셋 블록의 「에셋블록 제외」와
 *   같은 동작이고, 표식도 적용도 «공용 한 벌»(dataset.fullBleed ＋ drag-utils)을 쓴다 — 규약을 둘로 만들지 않는다.
 *   거는 쪽은 js/props/prop-page.js applyPadXToSection 한 곳이다(여기서 margin 을 직접 안 박는다).
 * ⛔자리를 「Layout」 절에 넣지 «마라» — 그러면 줄바(#grd-line-summary)가 한 줄만큼 아래로 밀려
 *   G2 ⑵(「줄바가 기준선보다 아래로 밀리면 안 된다」)가 빨개진다. 그래서 줄바 «아래»에 둔다.
 * ⛔섹션 «직속» 그리드에만 보인다 — applyPadXToSection 이 `:scope > .grid-block` 으로 걸어서
 *   row·프레임 «안»의 그리드엔 안 먹는다. 안 먹는 자리에 스위치를 두면 「눌리는데 아무 일도
 *   안 난다」가 된다(이 레포의 고질). 못 거는 곳에서는 «아예 안 보여준다». */
function _grdPadExcludeSectionHtml(block) {
  /* ⛔「섹션 직속일 때만」으로 막지 «않는다» — 그리드는 기본적으로 row «안»에 생겨서
     (실측 2026-09-28) 그 조건을 걸면 스위치가 거의 늘 사라진다.
     ★뺄 값은 공용 부품(drag-utils.effectiveSectionPadX)이 정한다 — row 의 패딩 키가 두 가지인
       함정도 거기서 한 번에 다룬다. */
  if (!block.closest('.section-block')) return { size: '', padding: '', position: '', positionHead: '' };   // 섹션 밖(미리보기 등)에서는 뺄 패딩이 없다
  const on = block.dataset.fullBleed === 'true';
  /* ★오버레이(플로팅) — 현빈 2026-10-01 「그리드 블럭도 오버레이되는 기능이 필요하다」.
   *   텍스트·도형·에셋과 «같은 함수»(js/overlay-float.js — 그리드는 posElOf 가 «자기 자신»을 돌려준다).
   *   토글은 «이 줄 오른쪽 끝»에 둔다(펼친 채 — 숨기지 않는다). ⛔처음엔 에셋처럼 «절 제목줄»을 새로 냈는데 그 한 줄이
   *     grid-cell-panel-handles G2(패널 순증 합격선 +60)를 +102 로 넘겼다(실측) — 새 줄 대신 있는 줄에 붙여 순증을 0 으로.
   *     떠 있을 때만 X/Y 줄이 생긴다(에셋과 같은 공용 floatPositionRowHTML). 이 절은 줄바 «아래»라 줄바 밀림과도 무관.
   *   ⛔떠 있는 동안엔 「좌우 패딩 제외」 줄을 숨긴다 — 떠 있으면 렌더가 그것을 안 건다(grid-block.js renderGridBlock).
   *     못 거는 자리에 스위치를 두면 「눌리는데 아무 일도 안 난다」(이 파일 머리말 규약).
   *   ⛔오버레이 함수는 «정적 import 하지 않는다» — window 로 부른다. unit 하네스 여럿(grid-line-add 등)이 이 파일을
   *     임시 폴더에 «필요한 것만» 복사·대역으로 불러서, import 를 늘리면 모듈 로드가 통째로 실패한다(실측 2026-10-01: 29건).
   *     그리드는 posElOf 가 «자기 자신»이라 떠 있는지는 dataset 으로 바로 본다. */
  const floating = block.dataset.overlayBlock === 'true';
  /* ★t2-08 ⓐ(현빈 확정) — 펼 것이 없는 자리엔 스위치를 숨긴다(떠 있을 때와 «같은 꼴» — 이 파일 머리말 «못 거는 자리에 스위치를 두지 않는다»).
       펼 것이 있다 = 자유 프레임 직속 자식(프레임 끝까지) · 또는 뚫을 패딩 > 0(섹션·스택 프레임 패딩 — applyBlockFullBleed 와 같은 자 effectiveSectionPadX). */
  const hideBleed = floating || !(window.gridFreeFrameChild?.(block) || (window.effectiveSectionPadX?.(block) || 0) > 0);
  /* ★U1(right-panel-unify) — 한 절이던 것을 «속성의 집»대로 셋으로 가른다: 너비 = Size · 위아래 여백·좌우 패딩 제외 = Padding ·
     오버레이(떠 있음)·X/Y = Position. id·배선(_grdWirePadExclude)은 그대로 — getElementById 라 자리와 무관. */
  return {
    size: `<div data-scope="block">${_grdWidthRowHtml(block)}</div>`,
    padding: `<div data-scope="block">
      ${_grdCellPadYRowHtml(block)}
      ${hideBleed ? '' : layoutPadExcludeClipHTML({ exclude: { id: 'grd-use-padx', checked: on, attrs: 'title="Spans this grid full width past the section side padding (same as Exclude asset blocks)"' } })}   <!-- ★C8 A(13320) — 공용 체크 줄 · ★t2-08 ⓐ 펼 것이 없으면 줄째 없음(옛 display:none · 배선 = 칸 없으면 return) · id·키 무변 -->
    </div>`,
    /* ★«흐름 안에 있음»/«섹션 위에 떠 있음» 상태 줄 걷음(현빈 261124 19:22 «없어도 될 듯» · 6-2 disabled + 툴팁과 같은 말) — IAL 단추 = 표준 Position 머리 엔드슬롯(회전 없음 → 슬라이드 막힘) · id grd-float-toggle 무변 */
    positionHead: positionHeadToolsHTML({ prefix: 'grd', ialId: 'grd-float-toggle', ialOn: floating, rotCan: false }),
    position: `<div data-scope="block">
      ${/* ★② U8 ③ — U3 innerAlign 걷음: C8 overlay-float.js floatPositionRowHTML 이 흐름 안 그리드에 «안의 블럭 기준» 정렬 6 + 사슬을 이미 그림(13703 꼴 = 그 한 벌) · U3 가 둘째 벌(단추 12 · ②시험 d676fc21e) */ ''}${/* ★② U10(지디 S0-5 · 탑 S0 얼림 9776a7846 · grid-block 허용) — 흐름 안 «제 자리 정렬 6»(부모 축 따라 산 셋 · 다른 셋 흐림+까닭) = 줄 하나 + 끝 «나/자식» 토글·사슬(0.9.14.1) · 대상 표식 = 감싼 data-scope «block» */ ''}${positionSectionHTML({ prefix: 'grd', posEl: block, flowAlign6: true })}
    </div>`,
  };
}

/* ══ ★G2-b 너비 줄 — 「그리드 블럭 자체 너비」 우측패널 입력 (지디 2026-10-04 결정 A) ══
 *  ★모델 그대로: 안 떠 있음 = 키(data-grid-width) · 떠 있음 = 굳힌 폭(렌더가 키를 안 본다, grid-block.js renderGridBlock).
 *    칸에 보이는 값도 그 정본을 따른다 — 떠 있으면 «지금 그려진 px», 아니면 «키» (키가 없으면 빈 칸 + 「자동」).
 *  ★쓰는 문 — 숫자칸·「100%」 = updateGridBlock{width}(한 번에 끝나는 입력: 히스토리·재렌더·패널 재표시가 그 안에 있다).
 *            슬라이더 = applyGridOwnWidth(끄는 동안 매 틱) + 양쪽 끝 표본(drag-history 규약).
 *  ★「100% (자동)」 = 키와 자동 표시를 «지운다»(updateGridBlock width:null). 키가 없을 때 이 단추가 «켜져» 보인다(지금 상태 표시).
 *    ⛔떠 있는 동안엔 막는다 — 떠 있으면 렌더가 키를 안 보므로 눌러도 화면이 안 변한다(「눌리는데 아무 일도 안 난다」 = 이 파일 머리말 규약).
 *  ★빈 칸의 뜻(prop-number-commit-guard.js 셋째 축) — 안 떠 있으면 placeholder「자동」= 비우고 Enter 가 «자동»으로 커밋된다.
 *    떠 있으면 placeholder 를 «안» 단다 = 빈 칸은 「지우는 중」이라 가드가 되돌린다(떠 있을 땐 자동이 없다).
 *  ⛔새 클래스 0 — .prop-row/.prop-label/.prop-slider/.prop-number/.prop-btn-sm 재사용(굵기 줄 _borderRowHtml 과 같은 꼴).
 *  ⛔자리는 줄바(#grd-line-summary) «아래» 이 절 — 위(Layout)에 두면 줄바가 밀려 grid-cell-panel-handles G2 ⑵가 빨개진다. */
function _grdWidthNow(block) {
  if (block.dataset.overlayBlock === 'true') {
    const px = Math.round(parseFloat(block.style.width));
    return { val: Number.isFinite(px) && px > 0 ? px : Math.round(block.offsetWidth), floating: true, auto: false };
  }
  /* ★330 — 패딩 제외 켬(흐름) = 칸은 «그려진 폭»을 말한다: data-fb-w 또는 온 폭(Fill) · 키 폭(data-grid-width)은 켬 동안 안 본다(grid-block.js 두 키 규칙) */
  if (block.dataset.fullBleed === 'true' && !window.gridFreeFrameChild?.(block) && (window.effectiveSectionPadX?.(block) || 0) > 0) {
    const fb = Number(block.dataset.fbW) || 0;
    return { val: fb || window.fullBleedSpan?.(block) || null, floating: false, auto: !fb };
  }
  const key = window.getGridWidth?.(block) ?? null;
  return { val: key, floating: false, auto: key === null };
}
/* ★K1 ⒝(2026-10-05 지디 · lane-f-grid) — 패널 max = 담는 그릇의 «그려진» 내용 폭(H1 선례 — 칸 폭이 굵기 상한). 떠 있으면 종전 3000.
 *  그릇 = 가장 가까운 사용자 프레임(글자 프레임 아님) 또는 섹션 안쪽 — 바로 위 행은 자유 프레임에서 fit-content 라 자를 못 된다.
 *  ⛔키는 안 죈다 — 이미 3000 인 키는 숫자칸에 그대로 보이고, 그려진 폭은 렌더(grid-block.js renderGridBlock max-width)가 min 으로 정한다. */
function _grdWidthMax(block) {
  if (block.dataset.overlayBlock === 'true') return GRID_WIDTH_MAX;
  if (block.dataset.fullBleed === 'true' && !window.gridFreeFrameChild?.(block)) { const sp = window.fullBleedSpan?.(block) || 0; if (sp > 0) return Math.min(GRID_WIDTH_MAX, sp); }   // ★330 켬 = 상한 온 폭
  const box = block.parentElement?.closest('.frame-block:not([data-text-frame]), .section-inner');
  if (!box) return GRID_WIDTH_MAX;
  const cs = getComputedStyle(box);
  const w = Math.floor(box.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
  return w > 0 ? Math.max(GRID_WIDTH_MIN, Math.min(GRID_WIDTH_MAX, w)) : GRID_WIDTH_MAX;
}
/* ★표준 Layout L2·L4(현빈 261124 L-2 19:22 · 시안 #mkp-layoutstd ①-b «너비 모드(그리드)») — 옛 «너비» 슬라이더 + «100%» 단추 → W 칸 + 너비 모드 드롭다운(고정 / 100% = 이미 있는 두 모드만)
 *  · 높이 칸 없음(높이 = 칸·줄이 정한다) ⇒ 비율 사슬 막힘(LAY_AUTO_WHY) · 숫자 칸 id·범위·키(data-grid-width) 무변
 *  · 빈 칸 = 자동(placeholder «자동» — 부품 칸엔 placeholder 가 없어 배선에서 단다 · 떠 있으면 안 단다) · 떠 있으면 모드 막힘(옛 «100%» disabled 자리) */
function _grdWidthRowHtml(block) {
  const w = _grdWidthNow(block);
  return layoutSizeRowHTML({ prefix: 'grd', chain: { on: false, blocked: LAY_AUTO_WHY },
    w: { id: 'grd-width-number', value: w.val ?? '', min: GRID_WIDTH_MIN, max: _grdWidthMax(block) },
    mode: { inline: true, w: { id: 'grd-width-mode', value: w.auto ? 'fill' : 'fixed', options: [['fixed', ...LAY_SIZING.fixed], ['fill', ...LAY_SIZING.fill]] } } });
}
/* ★제4안 「위아래 여백」(2026-10-05 · lane-grid-height) — 그리드 «한 값»이 모든 칸 위·아래 여백에 더해진다(cellPadY).
 *  읽는 문 = grid-block.js getGridCellPadY · 쓰는 문 = updateGridBlock{cellPadY}(히스토리 한 칸) · 상한 = GRID_CELL_PAD_Y_MAX(한 자리).
 *  ⛔새 클래스 0 — 너비 줄과 같은 꼴(.prop-row/.prop-label/.prop-number). 0 = 키 지움(기존 바이트로). */
function _grdCellPadYRowHtml(block) {
  const v = window.getGridCellPadY?.(block) ?? 0;
  const max = window.GRID_CELL_PAD_Y_MAX ?? 70;
  /* 공용 S2(rpqa 0914 g3#3) — 손짠 줄 → 표준 패딩 슬롯 상하만 꼴(id·배선 그대로 · 긴 뜻 «위아래 여백» = 감싼 div title) */
  return `<div data-scope="all row col cell" title="Vertical padding — top and bottom padding of all cells (px, 0–${max}). Same value as the height handles; text and image size stay">${layoutPadSlotHTML({ yId: 'grd-cellpady-number', y: v, min: 0, max })}</div>`;   // ★② U5 ② — 시안 13678 = A R C K(B 흐림 · 11848)
}
/* ★② U5 ②(대성 판정 · 시안 13678 · 새 키 0) — 대상 A = 블럭 cellPadY(옛 길 그대로) · R C K = 고른 칸들의 칸 padSides 위·아래(좌·우 = 칸 제 값 지킴)
 *   읽기 = 칸마다 위==아래 ? 그 값 : 갈림 → 칸끼리 같으면 그 값 · 아니면 빈 칸 «여러 값» · C = 열 기본값(patchCol · 판정 Q3) */
let _grdTgtNow = { t: 'block', at: null };   // showGridProperties 가 그릴 때 정함(배선이 읽음)
const _grdVPadOf = (o) => { const sd = _grdPadSidesOf(o && o.padSides); if (sd) return sd[0] === sd[2] ? sd[0] : NaN; return Math.max(0, Number(o && o.padding) || 0); };
/* ★② 2-6 — 칸에 «지금 먹는» 여백 = 렌더(grid-block.js pick: 칸 값 !== undefined ? 칸 : 열 기본값)와 같은 잣대 · 블럭엔 좌우 기본 없음(cellPadY = 위아래만) */
const _grdPadEff = (cell, col) => ({ padSides: cell && cell.padSides !== undefined ? cell.padSides : col && col.padSides, padding: cell && cell.padding !== undefined ? cell.padding : col && col.padding });
const _grdWithVPad = (o, v) => { const sd = _grdPadSidesOf(o && o.padSides), p = Math.max(0, Number(o && o.padding) || 0); return { padSides: [v, sd ? sd[1] : p, v, sd ? sd[3] : p] }; };
function _grdTgtVPad(block, t, at) {
  let m; try { m = getGridModel(block); } catch (_) { return null; }
  const pick = _grdTgtPick(t, at); let first, seen = false;
  (m.cells || []).forEach((row, r) => (row || []).forEach((cell, c) => { if (!pick(r, c)) return; const v = _grdVPadOf(_grdPadEff(cell, (m.cols || [])[c])); if (!seen) { first = v; seen = true; } else if (!(v === first)) first = NaN; }));
  return seen && Number.isFinite(first) ? first : null;
}
function _grdWireCellPadY(block) {
  const number = document.getElementById('grd-cellpady-number');
  if (!number) return;
  const { t: tNow, at: aNow } = _grdTgtNow, cellT = ['row', 'col', 'cell'].includes(tNow) && aNow;
  if (cellT) { const v0 = _grdTgtVPad(block, tNow, aNow); number.value = v0 === null ? '' : v0; if (v0 === null) number.placeholder = '여러 값'; }
  wireNumberScrub(document.getElementById('grd-cellpady-number-scrub'), number, { min: 0, max: window.GRID_CELL_PAD_Y_MAX ?? 70 });   // ↕ 끌기 — 놓을 때 change 한 번(아래 길)
  number.addEventListener('change', () => {
    const max = window.GRID_CELL_PAD_Y_MAX ?? 70;
    const raw = String(number.value).trim();
    const n = raw === '' ? 0 : Number(raw);
    if (!Number.isFinite(n)) { number.value = window.getGridCellPadY?.(block) ?? 0; return; }
    const v = Math.min(max, Math.max(0, Math.round(n)));
    if (cellT) {   // ★② U5 ② — R C K = 칸 padSides 위·아래(C 도 그 열 칸마다 · 2-6) · 적용 먼저 → pushHistory(push-after 규약)
      _grdPatchAllCells(block, (cell, col) => _grdWithVPad(_grdPadEff(cell, col), v), _grdTgtPick(tNow, aNow));   // ★② 2-6 — C 도 그 열 칸마다 · 좌우 = 그 칸에 지금 먹는 값(칸 → 열 기본값 · 옛: 칸 제 값만 → 열 기본만 있으면 좌우 0 박힘)
      window.pushHistory?.(); return;
    }
    if (_grdToastCellFail(window.updateGridBlock?.(block.id, { cellPadY: v }))) number.value = window.getGridCellPadY?.(block) ?? 0;
    else number.value = v;
  });
}
function _grdWireWidth(block) {
  const number = document.getElementById('grd-width-number');
  const mode = document.getElementById('grd-width-mode');
  const floating = block.dataset.overlayBlock === 'true';
  const clamp = (v) => Math.min(_grdWidthMax(block), Math.max(GRID_WIDTH_MIN, Math.round(v)));   // ★K1 ⒝ — 패널 입력 상한 = 그릇 폭(위 _grdWidthMax 한 자리)
  if (number) {
    if (!floating) number.placeholder = 'Fill';   // ★빈 칸 = 자동(가드 셋째 축 · 비지 않은 placeholder) — 떠 있으면 안 단다(자동이 없다) · 모드 낱말 영어(현빈 261125 17:36 · Fill = 줄 폭)
    /* ★상한은 마크업이 이미 잰 값(number.max = _grdWidthMax)을 읽는다 — 배선 때 다시 재면(getComputedStyle·clientWidth) 막 그린 패널의 스타일·레이아웃을 강제로 굳혀
       바로 뒤 접이식 쉐브론 클릭이 0.12s 회전 전이를 탄다(grid-panel-icon-spec A3 · 탑 DOM ×3 실측 · 옛 판은 배선 때 안 쟀다) */
    const wMax = Number(number.max) || GRID_WIDTH_MAX;
    number.title = `${mode?.value === 'fill' ? 'Fill — follows the container width · type a number for Fixed. ' : ''}Grid block width (px, ${GRID_WIDTH_MIN}–${wMax}, up to the container). Empty = auto (100%)`;   // g3#7 — 회색 빈 칸의 까닭
    /* 라벨 끌기(옛 슬라이더 자리) — 놓을 때 change 한 번 = 아래 확정 길 한 번(이력 한 칸) · 자동(빈 칸)에서 잡으면 지금 그려진 폭에서 시작 */
    const scrub = document.getElementById('grd-width-number-scrub');
    scrub?.addEventListener('pointerdown', () => { if (isFieldOff(number)) return; if (String(number.value).trim() === '') number.value = String(clamp(block.offsetWidth || GRID_WIDTH_MIN)); });   // S1-add ✗22(지디·탑): 흐린 칸 = 값 안 씀(공용 isFieldOff · wireNumberScrub 거름과 같음)
    wireNumberScrub(scrub, number, { min: GRID_WIDTH_MIN, max: wMax });
    /* ⛔입력 «도중»(input)엔 안 쓴다 — 「500」을 치는 길에 「5」가 40 으로 죄여 그려진다. 확정(change = Enter·포커스 이탈) 때 한 번. */
    number.addEventListener('change', () => {
      const raw = String(number.value).trim();
      if (raw === '') {   // 비우면 = 자동(떠 있을 땐 자동이 없으니 지금 값으로 되살린다)
        if (block.dataset.overlayBlock === 'true') { number.value = _grdWidthNow(block).val ?? ''; return; }
        if (window.getGridWidth?.(block) == null && block.dataset.fbW === undefined) return;   // ★330 켬의 Fixed 도 «지움 = 온 폭»
        _grdToastCellFail(window.updateGridBlock?.(block.id, { width: null }));
        return;
      }
      const n = Number(raw);
      if (!Number.isFinite(n)) { number.value = _grdWidthNow(block).val ?? ''; return; }
      const v = clamp(n);
      if (_grdToastCellFail(window.updateGridBlock?.(block.id, { width: v }))) number.value = _grdWidthNow(block).val ?? '';
    });
  }
  if (mode) {
    /* 너비 모드 — 100% = 옛 «100%» 단추 길(키 지움 updateGridBlock width:null) · 고정 = 지금 그려진 폭을 키로(그 뒤 W 칸으로 고친다) */
    if (floating) { setCtlOff(mode, true); mode.title = 'Width sizing — 떠 있는 동안은 굳힌 폭이 정본이라 «Fill»로 못 돌린다 — Ignore Auto Layout 을 끄고 고르세요'; }   // 모드 낱말 영어(현빈 261125 17:36)
    mode.addEventListener('change', () => {
      if (isFieldOff(mode) || block.dataset.overlayBlock === 'true') return;
      if (mode.value === 'fill') {
        if (window.getGridWidth?.(block) == null && block.dataset.gridWidthAuto === undefined && block.dataset.fbW === undefined) return;   // 이미 자동(★330 켬 Fixed 아님)
        _grdToastCellFail(window.updateGridBlock?.(block.id, { width: null }));
      } else if (window.getGridWidth?.(block) == null && block.dataset.fbW === undefined) {
        _grdToastCellFail(window.updateGridBlock?.(block.id, { width: clamp(block.offsetWidth || GRID_WIDTH_MIN) }));
      }
    });
  }
}

/** 배선 — 체크하면 «그 자리에서» 반영된다(저장만 하고 화면이 안 변하면 안 눌린 것처럼 보인다). */
function _grdWirePadExclude(block) {
  /* 오버레이 토글·X/Y — 공용 배선(에셋 패널과 같은 함수). 토글 뒤엔 패널을 다시 그린다(패딩 제외 줄 숨김/보임). */
  /* ★토글 뒤 «손잡이»도 다시 가른다(G2-b) — 켜면 폭 손잡이가 바로 뜨고, 끄면 showHandlesFor 의 그리드 갈래가 걷는다.
     안 부르면 켠 직전엔 손잡이가 없다가 «한 번 더 눌러야» 뜬다(선택 클릭만 showHandlesFor 를 부른다). */
  window.wireFloatToggle?.({ block, buttonId: 'grd-float-toggle', rerender: () => { showGridProperties(block); window.showHandlesFor?.(block); } });
  window.wireFloatPosition?.({ block, xId: 'grd-x-number', yId: 'grd-y-number' });
  window.markChildAlign?.();   // 0.9.14.1 — Position «자식» 줄 눌림
  _grdWireWidth(block);   // ★G2-b 너비 줄 — 같은 절 안이다
  _grdWireCellPadY(block);   // ★제4안 위아래 여백 줄
  const cb = document.getElementById('grd-use-padx');
  if (!cb) return;
  cb.addEventListener('change', () => {
    /* ★표식도 적용도 «공용 한 벌»을 쓴다 — drag-utils 의 fullBleed 규약(에셋·카드·채팅·배너2·프레임).
       ⛔0928 초판은 dataset.usePadx ＋ 자체 계산이었다. 같은 일을 하는 것이 둘이면 계산 규칙이
         바뀔 때 한쪽만 고쳐진다 — 그래서 0929 에 이 한 벌로 합쳤다. */
    /* 330-r8 프레임 자식 끄기 = 그리기의 넘김(330-r5 ②) 한 문으로 먼저 — 놓인 px 폭·x 를 정본으로 · flowBack 고쳐 씀(안 하면 키 없는 100% 가 ⌘⇧G 뒤 섹션 전폭) */
    if (!cb.checked && block.dataset.fbW && block.dataset.fullBleed === 'true' && window.gridFreeFrameChild?.(block)) window.renderGridBlock?.(block);
    block.dataset.fullBleed = cb.checked ? 'true' : 'false';
    /* ★t2-08 A — 너비 키(gridWidth)가 있으면 렌더러가 그 폭을 이기고 전폭 흔적을 걷는다 ⇒ 켠 효과가 다음 다시 그리기(편집·⌘Z·다시 열기)에 사라졌다.
         폭을 정하면 전폭을 끄는 규칙(grid-block.js _gridDropFullBleedForManualWidth)의 «반대 방향» — 전폭을 켜면 정한 폭을 뗀다. */
    /* ★t2-08 ⓒ — 정한 폭은 «실제로 펴질 때만» 뗀다. 뚫을 패딩이 0 인 자리(자유 프레임 절대 자식·절대 row 안·패딩0 섹션)에서
         떼면 폭만 100% 로 풀려 left 가 남은 채 프레임에 잘리거나(747→831 밀림) fit-content row 에 줄었다(737→608) — 수지맥 실물 실측.
         판정은 applyBlockFullBleed 가 쓰는 같은 자(effectiveSectionPadX). */
    /* ★t2-08 ⓐ — 자유 프레임 자식은 키(너비·x)를 안 지우고 다시 그리기만 — 렌더러가 켜면 프레임 끝까지, 끄면 원래 x·너비(grid-block.js gridFreeFrameChild) */
    const _hadFb = block.dataset.fbW !== undefined;
    if (!cb.checked) { delete block.dataset.fbW; if (window.gridFreeFrameChild?.(block)) delete block.dataset.fbMaxW; }   // ★330 끄면 Fixed 키도 — 자유 프레임 갈래 포함(리뷰 330-r1 ④) · 그 갈래는 clearBlockFullBleed 를 안 거치니 fbMaxW 도(330-r8)
    const _free = !!window.gridFreeFrameChild?.(block);
    const _hadW = !_free && cb.checked && block.dataset.gridWidth !== undefined && (window.effectiveSectionPadX?.(block) || 0) > 0;
    if (_free) window.renderGridBlock?.(block);
    else if (_hadW) { delete block.dataset.gridWidth; delete block.dataset.gridWidthAuto; window.renderGridBlock?.(block); }
    else if (cb.checked) window.applyBlockFullBleed?.(block);
    else {
      /* ★330 — 끄면 Fixed 키(data-fb-w)도 지운다 · 남은 data-grid-width 가 있으면 그 폭으로 다시 그린다(끔 ⇒ 키 폭이 이긴다) */
      window.clearBlockFullBleed?.(block);
      if (_hadFb) window.renderGridBlock?.(block);
    }
    window.pushHistory?.();              // ★적용 먼저, 찍기 나중 (js/props 는 push-after 규약)
    window.scheduleAutoSave?.();
    showGridProperties(block);   // 너비 줄이 «지금 그려진 폭»을 말하게(★330 켬 = 온 폭 · 옛: _hadW 때만)
  });
}

function _borderRowHtml(bd) {
  /* ★표준 Stroke 부품(현빈 261123 · 8910 strokestd2 9 · 지디 판정) — «모든 칸 테두리» = 표준 칸 · 없음 = 굵기 0(옛 그대로 · 머리 ＋/−)
     색 = 옛 swatch+hex 줄 그대로(알파 없음 = 새 기능 안 만듦 · 지디 ①) · 위치 = 안쪽 막힘(칸 CSS border + 전역 border-box)
     옛 «선 꼴»·«선 자리» 줄 = 아래 슬롯(단계 3 팝오버 · 단계 4 면별) · 부품 import = color-picker 를 안 끌어옴(_stroke-section.js 머리 · 지디 ②) · 옛 id 지킴 */
  const on = bd.width > 0;
  const hex = swatchHex(bd.color, '#d0d0d0');
  const colorHtml = window.colorFieldHTML({ idPrefix: 'grd-border-color', ids: { color: 'grd-border-color' }, hex, alpha: false, gradientCss: bd.color, label: '칸 테두리 색' });
  const below = on ? `
      <div class="ui-stroke-slot" data-slot="below" data-slot-kind="grid-cell-edges">${_borderEdgesRowHtml(bd)}
      </div>` : '';   // 단계 3-1: «선 꼴» = ⫶ 팝오버 «스타일»(옛 id grd-border-style · 옛 change 배선 그대로 · 점 유지) · «선 자리»만 슬롯
  return strokeSectionHTML({ prefix: 'grd-stroke', colorHtml: on ? colorHtml : '', width: bd.width,   // 굵기 0 = 색 칸 «안 냄»(옛 설계 그대로 — 죽은 컨트롤 0 · grid-cell-border · ＋ 누르면 다시 그림)
    maxWidth: GRID_BORDER_W_MAX, align: 'inside', canAlign: false,
    alignWhy: '위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 안쪽', on, bodyId: 'grd-stroke-body', widthId: 'grd-border-w-number', slotsBelow: below,
    pop: { styles: STROKE_STYLES_CSS, style: bd.style, styleId: 'grd-border-style', why: STROKE_POP_WHY.css } });
}

/* ══ 칸 테두리 «선 자리» (1013t2F · 2026-10-14) — 현빈 지적: 「구분선 스타일의 … 윗변과 칼럼로우 중간 구분선들,
 *   우측패널에서 이걸로 조절이 안 되네」. 프로토는 그 선을 CSS 로 고정했다 — 제품은 «이 절의 데이터»다.
 * ★모델·읽는 문은 grid-block.js(gridCellBorder().edges · dataset.cellBorderEdges) 하나 — 여기선 목록을 만들어 updateGridBlock «한 문»으로.
 * ★굵기·색·꼴은 바로 위 세 줄을 그대로 따른다(새 손잡이 0 · 현빈 ⒝). 그래서 굵기 0 이면 이 줄도 안 낸다(위 색·꼴과 같은 술어 —
 *   G2 패널 순증 합격선 +60 · 켠 상태 폭은 grid-cell-border S7 이 잰다).
 * ★「블럭 외곽선」(바깥 네 변)과 다른 축임을 title 이 말한다(현빈 ⒞) · ⛔새 아이콘 0(이 파일 머리말) — 글자 단추와 기존 부품만.
 * ★「칸 사이」 단추는 1열이면 누를 데가 없다 → disabled(괘선 칩 «안 난다» 선례). */
function _borderEdgesRowHtml(bd) {
  const lines = !!bd.edges;
  const on = (e) => lines && bd.edges.includes(e);
  const mode = (m, ko, active, title) => `<button type="button" class="prop-type-btn${active ? ' active' : ''}" data-edges-mode="${m}" aria-pressed="${active ? 'true' : 'false'}" title="${title}">${ko}</button>`;
  /* 켜짐/꺼짐이 «보이게» — 바로 위 「네 변|구분선」과 같은 prop-type-btn(.active = 강조색). prop-btn-sm 엔 .active 꼴이 없었다(이벨 D-1). */
  const edge = (e, ko, title, disabled) => `<button type="button" class="prop-type-btn${on(e) ? ' active' : ''}" data-edge="${e}"
              aria-pressed="${on(e) ? 'true' : 'false'}"${disabled ? ' disabled' : ''} title="${title} — 굵기·색·꼴은 위 값을 따릅니다">${ko}</button>`;
  const noVsep = !(Number(bd.nCols) > 1);
  return `
      <div class="prop-row">
        <span class="prop-label" title="선을 어디에 긋나 — 블럭 «바깥» 네 변은 아래 「블럭 외곽선」이 따로 켭니다">선 자리</span>
        <div class="prop-type-group" id="grd-border-edges-mode" role="group" aria-label="칸 테두리 선 자리" style="flex:1;min-width:0;margin-bottom:0;">
          ${mode('box', '네 변', !lines, '네 변 — 칸마다 네 변(표·카드)')}
          ${mode('lines', '구분선', lines, '구분선 — 행 사이 가로 선 · 칸 사이 세로 선만(블럭 맨 위·바깥 좌우·아래는 안 긋습니다)')}
        </div>
      </div>${lines ? `
      <div class="prop-row" id="grd-border-edges">
        <span class="prop-label">구분선</span>
        <div class="prop-type-group" role="group" aria-label="구분선 켜기/끄기" style="flex:1;min-width:0;margin-bottom:0;">
          ${edge('top', '행 사이', '행 사이 가로 선 켜기/끄기 — 블럭 맨 위 선은 아래 「블럭 외곽선」 위 변입니다', false)}
          ${edge('vsep', '칸 사이', noVsep ? '1열이라 칸 사이가 없습니다' : '칸 사이 세로 선 켜기/끄기', noVsep)}
        </div>
      </div>` : ''}`;
}

/* ══ 인포그래픽 「레이아웃 프리셋」 절 (1013t2F) — 표식(data-ifg-preset) 있는 그리드에서만, 머리 절 바로 아래.
 * ★적용은 window.applyIfgPreset(js/blocks/grid-infographic.js) — updateGridBlock «한 문»(⌘Z 1회).
 *   ⛔이 파일이 grid-infographic.js 를 import 하지 않는다 — 단위 하네스 여럿이 이 파일의 import 그래프를 손으로 세운다.
 *   그래서 이름표도 그 모듈이 window 에 건 표(GRID_IFG_PRESETS)에서 «부를 때» 읽는다(없으면 키 그대로).
 * ★표식이 없으면 «빈 문자열» — 보통 그리드 패널은 한 바이트도 안 바뀐다(bt2-grid-panel-golden). */
function _grdIfgSectionHtml(block) {
  const cur = block && block.dataset ? block.dataset.ifgPreset : '';
  if (!GRID_IFG_PRESET_KEYS.includes(cur)) return '';
  const label = (k) => (window.GRID_IFG_PRESETS && window.GRID_IFG_PRESETS[k] && window.GRID_IFG_PRESETS[k].label) || k;
  const opt = (k) => `<option value="${k}"${cur === k ? ' selected' : ''}>${label(k)}</option>`;
  return `
    <div class="prop-section" data-scope="block">
      <div class="prop-section-title" title="인포그래픽 — 배치·글자·간격·칸 테두리를 한 번에 바꿉니다(글·아이콘은 그대로 · ⌘Z 한 번). 바꾼 뒤 선은 「모든 칸 테두리」에서 고칩니다">인포그래픽</div>
      <div class="prop-row">
        <span class="prop-label">Preset</span>
        <select class="prop-select" id="grd-ifg-preset" aria-label="Preset">${GRID_IFG_PRESET_KEYS.map(opt).join('')}</select>
      </div>
      <div class="prop-row">
        <span class="prop-label prop-label--auto" title="Icon size (%)">Icon size</span>
        <div class="prop-icon-input"><input type="number" class="prop-number" id="grd-ifg-icon-scale" min="20" max="100" step="5" value="${window.ifgIconScaleOf ? window.ifgIconScaleOf(block) : 100}" aria-label="Icon size"><span class="prop-unit">%</span></div>${/* g3#8 — 단위 % */ ''}
      </div>
    </div>`;
}

/* ══ Typography·Fill 절 — 마크업은 «부품»이 낸다 ═══════════════════════════
 * ⛔여기에 절 마크업을 «베끼지» 마라 — _typo-section.js 한 곳에서만 온다.
 *   tests/unit/typo-section-ssot.test.mjs T2·T2-b 가 이 파일도 같은 루프로 검사한다.
 *
 * ★value(명시) vs placeholder(역할 기본값)를 «구분»한다.
 *   이 레포가 이미 쓰는 말이다 — 위 _rowHeightHtml 의 행 높이가 `placeholder="auto" value=""`
 *   («비우면 자동»)이고, prop-banner02 의 Size 절도 같다. 새 관용구를 만들지 않는다.
 *   ⛔구분을 안 하면: 값을 채워 두면 사용자가 「이 줄은 16px 로 정해뒀다」고 착각하고,
 *     더 나쁘게는 «아무것도 안 만졌는데» change 가 한 번 튀기만 해도 역할 폴백이
 *     데이터에 «굳어버린다»(line.fontSize:16 이 박혀 이후 역할 변경에 영영 안 따라온다).
 *   ★스와치는 «진실»(지금 무슨 색인가)을, hex 칸은 «누가 정했나»를 말한다 — 층이 다르다.
 *
 * ★실패 판정식(계획서 §4-B): `칸.value || 칸.placeholder` 가 빈 문자열이면 실패.
 *   회색 22 는 「빈 채로 떴다」가 아니다. D1-b 가 이 식을 그대로 단언한다. */
function _grdTypoParts(hit, block) {
  /* ★GRID-PANEL-EMPTY-TYPOGRAPHY-TITLE-ONLY-01(U1) — 글자 줄이 없으면 절째 없다(빈 「Typography」 머리만 남던 것). 틀이 빈 절을 숨긴다. */
  if (!hit) return { typo: '', fill: '' };
  const { line } = hit;
  const role = _grdRoleOf(line);
  const size = Number(line.fontSize) || role.size;
  const weight = String(line.weight ?? role.weight);
  const roleLsPx = _grdRoleLsPx(role, size);

  const colorRaw = (_grdHas(line, 'color') && GRID_COLOR_RE.test(String(line.color).trim()))
    ? String(line.color).trim() : '';
  const swatch = colorRaw ? swatchHex(colorRaw, role.color) : role.color;

  return { typo: `${buildTypographySectionHtml({
      p: 'grd-typo',
      font: _grdHas(line, 'fontFamily') ? String(line.fontFamily) : '',
      weight,
      size: _grdHas(line, 'fontSize') ? size : '',
      sizePh: String(role.size),
      isBold: Number(weight) >= 700,
      isItalic: line.italic === '1',
      isStrike: line.strike === '1',
      lh: _grdHas(line, 'lineHeight') ? Number(line.lineHeight) : '',
      lhPh: String(role.lh),
      ls: _grdHas(line, 'letterSpacing') ? Number(line.letterSpacing) : '',
      lsPh: String(roleLsPx),
      /* ★그리드 h1 은 64px 다 — 모달의 10~60 을 그대로 쓰면 «기본값이 상한 밖»이 된다. */
      sizeMin: 8, sizeMax: 800,
      /* ⛔showHighlight:false — 「빠뜨린 것」이 아니다. 그리드 줄에서 «글자 배경»은 line.bg 이고,
         line.bg 가 있으면 렌더러가 «뱃지» 분기(grid-block.js 의 `if (bg)`)로 갈아탄다 —
         inline-block + padding + border-radius:999px, 즉 형광펜이 «알약»이 된다.
         형광펜을 원하면 line.bg 를 넓히는 별건 발주다. 다음 사람이 「빠졌네」 하고
         true 로 되돌리면 tests/unit/grid-line-typo.test.js U1-c 가 빨강을 낸다. */
      /* ★★2026-10-08 수지⑦ — ★부분/전체 형광펜은 ★`tb-hl` span 으로 ★따로 간다(★이 false 를 ★안 건드린다).
       *   ★왜 ★그렇게 갈랐나: ★위 까닭(line.bg → 뱃지 → ★알약)은 ★★여전히 ★참이다.
       *     ★`line.bg` 를 ★넓히면 ★알약 문제를 ★정면으로 만나고 ★U1-c 도 ★같이 갈아야 한다.
       *     ★`span.tb-hl` 은 ★`line.bg` 를 ★안 건드리니 ★뱃지 분기로 ★안 가고 ★알약이 ★안 된다.
       *   ⇒ ★★그래서 ★이 `false` 와 ★위 주석은 ★★그대로 둔다 — ★«글자 배경»의 명부가 ★둘이 되지 않게.
       *   ⚠️현빈 「다 하자」(2026-10-08)는 ★«범위»를 넓힌 것이고 ★★이 설계 판단을 ★무효로 한 것이 ★아니다. */
      showHighlight: false,
    })}`, fill: `${buildFillSectionHtml({
      p: 'grd-typo',
      colorHex: swatch,                                    // 스와치·피커 = «진실»
      alpha: colorRaw ? parseAlphaFromColor(colorRaw) : 100,
      colorHexVal: colorRaw ? swatch.replace('#', '').toUpperCase() : '',   // «누가 정했나»
      colorHexPh: String(role.color).replace('#', '').toUpperCase(),
    })}` };
}
/** 줄 주인 빌려주기(grdLineUi · line-host.js 버블·챗)용 — 옛 문자열 꼴 그대로(바이트 동일). 그리드 자신은 _grdTypoParts 를 절 둘로 나눠 쓴다. */
function _grdTypoSectionsHtml(hit, block) {
  const t = _grdTypoParts(hit, block);
  return t.typo ? `
    ${t.typo}
    ${t.fill}` : '';
}

/* ══ Typography·Fill 배선 ══════════════════════════════════════════════════
 * ★어휘는 prop-modal(setDs/commit), «기법»은 prop-grid.
 *   ⛔prop-modal 의 commit 은 슬라이더 change 에서 pushHistory 를 «나중»에 부른다.
 *     뒤에 부르면 스냅샷이 «이미 바뀐 상태»라 undo 가 두 단계를 한꺼번에 되돌린다 —
 *     이 레포엔 moveSection 에 그 버그가 실재한다. ⇒ 제스처의 «첫 적용 전»에 1회.
 * ★진실은 dataset 이다(모달 계보). ⛔DOM 인라인 스타일에 쓰지 마라 — renderGridBlock 이
 *   innerHTML 을 통째로 새로 만들어 «첫 측정을 통과하고 조용히 죽는다»(D1-c 가 2차 측정을 한다). */
function _grdWireTypo(block, addr, host = null) {
  const H = host || _grdGridHost(block);
  let _gesture = false;
  const begin = () => { if (_gesture) return; _gesture = true; window.pushHistory?.(); };   // ★적용 «전»
  const end   = () => { _gesture = false; window.scheduleAutoSave?.(); };

  /* 줄 하나에 필드를 얹는다 — 되쓰기는 grid-block.js 의 gridPreviewLine «한 곳»이고,
     그것은 updateGridBlock 과 «같은» _gridMergeLine/_gridCellPatchDataset 을 쓴다.
     ⛔updateGridBlock 을 직접 부르지 않는 이유: 그건 스스로 pushHistory 를 쌓고 패널을 통째로
       다시 그린다 — 색 피커를 드래그하는 동안 그러면 히스토리가 폭주하고 포커스가 끊긴다. */
  const setLine = (fields) => {
    H.previewLine(addr.r, addr.c, addr.li, fields, addr.np);
    H.mark(addr);       // 재렌더가 마커를 지웠다 — 다시 붙인다
    H.refreshSummary(addr);
  };
  const commit = (fields) => { begin(); setLine(fields); end(); };

  // ── 폰트 — 위젯은 «한 벌»(_font-picker.js). 우리는 «적용»만 준다(prop-modal :264 선례).
  wireFontPicker({
    root: propPanel, p: 'grd-typo',
    getCurrent: () => H.line(addr)?.fontFamily || '',
    onPick: (rawVal) => commit({ fontFamily: rawVal || undefined }),
  });

  // ── 굵기 select — 명시값이 없으면 «역할 기본값» option 이 선택돼 있다(select 엔 placeholder 가 없다).
  const wSel = document.getElementById('grd-typo-font-weight');
  if (wSel && !('grdDim' in wSel.dataset) && !_grdHas(H.line(addr) || {}, 'weight')) wSel.title = '역할 기본값';   // #322 — 대상 흐림(data-grd-dim)이면 공용 «Locked: target is …» 까닭을 안 덮음
  wSel?.addEventListener('change', () => commit({ weight: wSel.value }));

  /* ── 숫자 칸 — change(blur·Enter)에서만 커밋한다(비율·행높이 입력과 동일 원칙).
       ★비우면 undefined 를 써서 «역할 기본»으로 되돌린다 — 회색 placeholder 가 다시 뜬다. */
  const numWire = (id, field, min, max, parse) => {
    const el = document.getElementById(id);
    el?.addEventListener('change', () => {
      const raw = String(el.value).trim();
      if (raw === '') { commit({ [field]: undefined }); el.value = ''; return; }
      const x = Math.min(max, Math.max(min, parse(raw)));
      el.value = x;
      commit({ [field]: x });
    });
  };
  numWire('grd-typo-size-number', 'fontSize', 8, 800, v => parseInt(v, 10) || 0);
  numWire('grd-typo-lh-number', 'lineHeight', 1, 3, v => parseFloat(v) || 1);
  numWire('grd-typo-ls-number', 'letterSpacing', -10, 40, v => parseFloat(v) || 0);

  /* ── B / I / S — H 는 «없다»(showHighlight:false, 위 주석 참조).
       B 는 별개다: 그리드 줄엔 bold 플래그가 없고 weight 가 진실이다.
       ⚠️옛 전제(「700 ↔ 400 토글」)는 «역할 기본이 700 또는 400» 이던 때의 말이다 — 지금 역할표엔 600 이 있다
         (GRID_ROLES label·h2·h3 = 600). 그 위에서 700↔400 을 돌리면 600→700→400→700… 으로 «600 에 영영 못 돌아오고»,
         게다가 400 이 «데이터에 박혀» 나중에 역할을 바꿔도 굵기가 새 역할 기본을 안 따라간다(조용한 훼손 — G13).
     ★G13(지디 처방 2026-10-04): ⌘B ON = weight 700 · OFF = weight 키를 «지운다»(= 역할 기본을 따른다). ⛔400 을 쓰지 않는다.
     ★예외 — 역할 기본이 ≥700 인 줄(지금 표에선 h1): 키를 지워도 700 이라 OFF 가 «아무 일도 안 한다».
       그래서 그 줄만 옛 동작(OFF = 400)을 그대로 둔다(지디 조건 ③ 「h1·body·caption 무변화」). 판정은 역할표 값으로 — 역할 이름을 박지 않는다.
     ⚠️이미 문서에 박힌 굵기(옛 ⌘B 가 쓴 400 등)는 «옮기지 않는다» — 새로 누를 때부터만(현빈 「새로 만드는 것만」). */
  const boldBtn = document.getElementById('grd-typo-bold-btn');
  boldBtn?.addEventListener('click', () => {
    const line = H.line(addr) || {};
    const roleW = Number(_grdRoleOf(line).weight);
    const on = Number(line.weight ?? roleW) >= 700;
    let fields, eff;
    if (!on) { fields = { weight: 700 }; eff = 700; }                       // ON
    else if (roleW >= 700) { fields = { weight: 400 }; eff = 400; }         // OFF · 역할 기본 ≥700 예외(옛 동작)
    else { fields = { weight: undefined }; eff = roleW; }                   // OFF = 역할 기본으로(키 삭제)
    boldBtn.classList.toggle('active', eff >= 700);
    if (wSel) {
      wSel.value = String(eff);                                             // 실효 굵기
      if (fields.weight === undefined) wSel.title = '역할 기본값'; else wSel.removeAttribute('title');
    }
    commit(fields);
  });
  for (const [id, key] of [['grd-typo-italic-btn', 'italic'], ['grd-typo-strike-btn', 'strike']]) {
    const btn = document.getElementById(id);
    btn?.addEventListener('click', () => {
      const on = (H.line(addr) || {})[key] === '1';
      btn.classList.toggle('active', !on);
      commit({ [key]: on ? undefined : '1' });
    });
  }

  /* ── 글자색 (Fill 절) ──
     ⛔wireColorField 를 못 쓴다 — 그건 `<prefix>-hex` 를 보는데 이 절의 id 는 텍스트·모달과
       «같은» `<prefix>-color-hex` 다. 절을 공유한 대가로 배선은 여기서 짠다(prop-modal 과 같은 처지). */
  const cPick   = document.getElementById('grd-typo-color');
  const cHex    = document.getElementById('grd-typo-color-hex');
  const cAlpha  = document.getElementById('grd-typo-color-alpha');
  const cSwatch = cPick?.closest('.prop-color-swatch');
  const raw0 = String((H.line(addr) || {}).color || '');
  // 스와치 «배경»만은 raw 로 — var() 바인딩이면 변수의 실제 색이 보여야 한다.
  if (cSwatch && raw0) cSwatch.style.background = raw0;
  let _alpha = raw0 ? parseAlphaFromColor(raw0) : 100;
  let _grdLastHex = parseHex6(cHex?.value || '') || '';   // '' = 아무도 안 정했다(placeholder 갈래)
  const buildColor = () => {
    const h = (cPick?.value || '#000000').replace('#', '');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    const a = Math.max(0, Math.min(1, _alpha / 100));
    return a >= 1 ? (cPick?.value || '#000000') : `rgba(${r},${g},${b},${a})`;
  };
  /* ★1013t1B1② «부분 색» — 줄 글자 일부를 고른 채(편집 중 선택 · 패널로 가는 blur 는 세움) 색을 바꾸면 «고른 부분만».
       텍스트블럭과 같은 길(저장 선택 → window.applyColorToSelection span → 커밋 식으로 textHtml) — 몸통은 line-host.js 한 자리
       (⛔이 파일은 line-host 를 import 못 한다 — 순환 · unit 하네스). 선택이 없으면 false ⇒ 옛 갈래(줄 전체 color). */
  const partialColor = (cc) => {
    if (!window.lnApplyLinePartialColor?.(block, H, addr, cc, begin)) return false;
    H.mark(addr);
    H.refreshSummary(addr);
    return true;
  };
  const applyColor = () => {
    const cc = buildColor();
    if (cSwatch) cSwatch.style.background = cc;
    if (partialColor(cc)) return;
    begin();                       // ★연속 input 의 «첫» 한 번만 히스토리를 찍는다
    setLine({ color: cc });
  };
  cPick?.addEventListener('input', () => {
    // alpha 0 이면 색을 바꿔도 안 보인다 — 사용자가 alpha 를 안 건드렸으면 되살린다.
    if (_alpha === 0) { _alpha = 100; if (cAlpha) cAlpha.value = '100'; }
    if (cHex) cHex.value = cPick.value.replace('#', '').toUpperCase();
    _grdLastHex = cPick.value;              // 피커로 바꾼 색도 「마지막 유효값」이다(blur 복원 기준)
    applyColor();
  });
  cPick?.addEventListener('change', end);
  /* 글자색 hex — 배선은 color-picker.js 의 wireHexText 한 자리(2026-09-21 픽스 라운드).
     ★prop-modal.js 와 «같은 손사본»이었다 — blur 리스너가 0건이라 무효값이 칸에 영원히 남았다.
       두 자리가 같은 절(_typo-section buildFillSectionHtml)을 쓰면서 배선만 따로 짜다 벌어진 일.
     ★빈 값 = 「안 정했다」(placeholder 갈래) — grid-typo.dom.spec 이 지키는 축이다. */
  wireHexText(cHex, {
    parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
    format: (v) => (v ? formatHex6(v) : ''),
    getCurrent: () => _grdLastHex,
    onApply: (v) => {
      if (!v) return;                       // 빈 칸 = 미지정 — 옛 동작(no-op)과 같다
      _grdLastHex = v;
      if (cPick) cPick.value = v;
      if (_alpha === 0) { _alpha = 100; if (cAlpha) cAlpha.value = '100'; }
      applyColor();
    },
    onCommit: (v) => { if (v) end(); },
  });
  cAlpha?.addEventListener('change', () => {
    _alpha = Math.min(100, Math.max(0, parseInt(cAlpha.value, 10) || 0));
    cAlpha.value = String(_alpha);
    applyColor(); end();
  });

  /* 컬러 변수 칩 — 정적 hex 복사가 아니라 var(--color-<name>, #hex) «바인딩»이다.
     ★_GRID_COLOR_RE 를 var() 까지 넓혔다 — 안 그러면 칩이 「눌리는데 안 먹는」 상태가 된다
       (modal-block.js 가 2026-09-08 같은 것에 물렸다). tests/unit/grid-color-re.test.mjs 가 지킨다. */
  const chipBox = document.getElementById('grd-typo-color-chips');
  if (chipBox) {
    wireColorVarChips({
      container: chipBox,
      getActiveName: () => parseColorVarName((H.line(addr) || {}).color || ''),
      getFallbackHex: (name, hex) => hex,
      onPick: (cssRef) => {
        if (partialColor(cssRef)) end(); else commit({ color: cssRef });   // ★1013t1B1② 고른 글자가 있으면 그 부분만(대체 hex)
        const fb = (String(cssRef).match(/#[0-9a-fA-F]{6}/) || [])[0];
        if (fb && cPick) { cPick.value = fb; _grdLastHex = fb; if (cHex) cHex.value = fb.replace('#', '').toUpperCase(); }
        _alpha = 100; if (cAlpha) cAlpha.value = '100';
        if (cSwatch) cSwatch.style.background = cssRef;
      },
    });
  }

  /* ── [+ 줄 추가]/[줄 삭제]/[↺ 기본값으로] — «줄바»로 분리됐다(2026-09-16, _grdWireLineBar).
       이미지·갭 줄도 줄바가 뜨므로 여기(텍스트 줄 전용 배선)에 두면 두 벌이 된다. */
}

/* ══ 「줄 꾸미기」 절 — «그 줄 하나»에만 걸리는 것들 (줄 정렬 · 알약 배경) ═══════
 * ★줄 정렬 — 렌더러는 글자 줄도 그림 줄도 `line.align || colAlign || 'left'` 로 «줄 값이 열 값을
 *   가린다». 모델도 렌더도 되는데 패널엔 «열 단위» 정렬 하나뿐이라, 한 줄만 가운데로 놓을 길이 없었다.
 *   ⚠️★그림 줄에는 «폭이 꽉 차면 움직일 데가 없다» — 렌더러가 `widthPct < 100` 일 때만
 *     margin-inline 을 건다(꽉 찬 그림에 여백을 붙이면 기존 저장본의 산출이 바뀐다 — 그쪽 그물이
 *     폭 100% 여섯 칸을 「바이트 동일」로 잠가 뒀다). ⇒ 그 사실을 «손잡이 옆에 적는다».
 *     ⛔안 적으면 사용자가 「눌리는데 안 먹는다」로 겪는다 — 이 카드가 정확히 그 말로 시작했다.
 *
 * ★알약 — `line.bg` 가 있으면 _gridLineHtml 이 `if (bg)` 분기로 가 inline-block ＋ padding ＋
 *   border-radius:999px 로 그린다. 「글자 배경」이 아니라 «알약»이다.
 *   ⛔_typo-section 의 showHighlight 를 true 로 되돌리는 것은 «답이 아니다» —
 *     형광펜(글자 배경)과 알약(line.bg)은 렌더러에서 «다른 분기»이고,
 *     tests/unit/grid-line-typo.test.js U1-c 가 그 자리를 잠갔다. 알약은 자기 손잡이로 낸다.
 *   ★기본은 «꺼짐» — 값이 없으면 스와치가 체커보드(없음)이고 hex 칸은 빈 채다. 비우면 다시 꺼진다.
 * ⛔절 마크업을 _typo-section 에서 «베끼지» 않는다 — 여긴 그 절이 아니라 그리드 «전용» 손잡이다
 *   (그 절의 지문 id 꼬리 -color-chips/-style-group 등은 한 개도 쓰지 않는다).
 *
 * ★접힘 기본 — 칸 꾸미기와 «같은 부품·같은 집»(_grdDisclosureHtml · _grdOpenSections).
 *   ⛔절을 하나 더 «펼친 채로» 내면 순증 예산(Δ≤+60)을 그 자리에서 넘긴다(실측으로 확인). */
const _GRD_LINE_ALIGN_KINDS = new Set([..._GRD_ROLE_KINDS, 'image', 'divider']);   // ★divider — 줄인 구분선 가운데 두기(1109t1A3)

/* ★「줄 꾸미기」를 처음부터 펼치는 줄 종류 — «손으로 적은 명부»다(도출·시험 둘 다 불가, 아래 까닭).
 *   왜 이 둘인가: 갭 = 높이(px) · 구분선 = 굵기(px)·색 — 그 줄 «전용» 손잡이가 줄 꾸미기 절 «안»에만 있다.
 *   접어 두면 손댈 데가 없어 「조절이 안 된다」로 보인다(현빈 G3). 글자 줄·그림 줄은 타이포·Image 절이
 *   밖에 따로 있어 접어도 손잡이가 남는다.
 *   ★새 줄 종류를 만들면 여기를 보라 — 그 종류의 전용 손잡이가 줄 꾸미기 안에만 있으면 이 명부에 넣는다.
 *   ⛔도출 불가 까닭: 패널에 「줄 전용 영역」 경계가 없다(줄바·줄 꾸미기·Image·Typography 가 칸·블록 절과 같은
 *     깊이의 형제 .prop-section 이고 표식이 없다) ⇒ 「줄 꾸미기 밖 줄 전용 입력 0개」를 DOM 으로 못 센다.
 *     (실측: 줄 꾸미기 밖 입력이 갭 18 · 구분선 18 · 그림 21 · 글자 26 — 칸·블록 입력이 깔려 있어 0 이 없다.
 *      「최솟값인 종류」로 재면 Set 에 맞춰 버리는 우연한 시험이라 쓰지 않았다.)
 *   ★대신 명시 분류 시험 — tests/dom/grid-gap-line-height.dom.spec.js G3-6 이 렌더러가 아는 모든 줄 종류가
 *     이 Set(펼침) 또는 그 시험의 접힘 목록 «한쪽에만» 있는지 단언한다. 새 줄 종류를 만들면 거기서 빨개진다. */
const _GRD_LINE_OPEN_KINDS = new Set(['gap', 'divider']);
const _grdLineSecKey = (line) => 'line:' + ((line && line.type) || 'body');
function _grdLineSectionHtml(anyHit, block, host = null) {
  const H = host || _grdGridHost(block);
  if (!anyHit || anyHit.li === null || !anyHit.line) return '';
  const { r, c, li, line } = anyHit;
  const canAlign = _GRD_LINE_ALIGN_KINDS.has(line.type || 'body');
  void block;
  /* ★그림 줄은 «폭이 꽉 차면» 정렬이 안 보인다 — 렌더러의 wp<100 가드가 «의도»다.
     지금 그 줄이 실제로 꽉 차 있을 때만 말한다(늘 띄우면 잔소리가 되고 아무도 안 읽는다). */
  const imgFull = (line.type === 'image') && line.imgShape !== 'circle' && !(Number(line.widthPct) < 100);   // 원은 폭(%)을 안 읽고 지름 상자가 margin 으로 움직인다 ⇒ 「폭 100% 라 정렬 안 보임」은 원엔 거짓 안내(TWOCELL 261110 패널 대조)
  const isText = gridLineHasText(line);
  /* ⛔여기서 일찍 빠지지 마라 — 갭 줄에도 «종류 바꾸기»는 있어야 한다(되돌아갈 길). */
  /* ★갭·구분선 줄은 «손잡이가 높이/굵기뿐»이라 처음부터 펼친다(G3) — 접어 두면 그 한 칸을 찾아 펼쳐야 한다. */
  /* ★접힘 기억은 «줄 종류별»이다(키 `line:<종류>`) — 키 하나(`line`)면 글자 줄에서 열었다 닫은 것이 같은 그리드의
   *   갭 줄로 새어, 한 번도 안 접은 갭 줄의 높이 칸이 접혀 G3 증상이 되살아난다(적대QA). 그 종류에서 접은 것만 그 종류에 이긴다. */
  const open = _grdSecOpen(block, _grdLineSecKey(line), _GRD_LINE_OPEN_KINDS.has(line.type || 'body'));
  const raw = (typeof line.bg === 'string' && GRID_COLOR_RE.test(String(line.bg).trim()))
    ? String(line.bg).trim() : '';
  const hex = raw ? swatchHex(raw, '#eeeeee') : '#eeeeee';
  /* ★구분선 줄(현빈 2026-09-30) — 렌더러는 height·color 를 «이미» 읽는다(grid-block.js 의
     divider 가지). 없던 것은 갭 줄과 똑같이 «패널에 누를 데»뿐이라, 바로 위 갭 칸과 같은
     모양·같은 길(gridPreviewLine)로 낸다. ⛔새 필드를 만들지 않는다. */
  const isDivider = (line.type || 'body') === 'divider';
  const dvRaw = (typeof line.color === 'string' && GRID_COLOR_RE.test(String(line.color).trim()))
    ? String(line.color).trim() : '';
  const dvHex = dvRaw ? swatchHex(dvRaw, GRID_DIVIDER_DEFAULT_COLOR) : GRID_DIVIDER_DEFAULT_COLOR;
  void r; void c;
  return `
    <div class="prop-section" data-scope="line"${open ? '' : ' style="padding-bottom:0;"'}>
${_grdDisclosureHtml('grd-line-toggle', `Line style · Line ${(anyHit.np ? Number(anyHit.np.split('.')[1]) : li) + 1}`, open)}
      <div id="grd-line-body" style="display:${open ? 'block' : 'none'};">
        <div class="prop-row">
          <span class="prop-label" title="이 줄의 종류를 바꾼다(글자 역할 · 아이콘 · 여백)">Row type</span>
${_grdKindSelectHtml(line, H.kinds)}
        </div>
        ${(line.type || 'body') === 'gap' ? `<div class="prop-row">
          <span class="prop-label" title="이 여백 줄의 높이(px). 비우면 기본 ${GRID_GAP_LINE_H}">Spacer</span>
          <input type="number" class="prop-number" id="grd-line-gap-h" aria-label="Spacer height" min="${GAP_MIN}" max="${GAP_MAX}" placeholder="${GRID_GAP_LINE_H}" value="${gridNumOr(line.height, '')}">
        </div>` : ''}
        ${isDivider ? `<div class="prop-row">
          <span class="prop-label" title="${_fc(`Divider weight (px). Empty = default ${GRID_DIVIDER_H_MIN}`, `구분선의 굵기(px). 비우면 기본 ${GRID_DIVIDER_H_MIN}`)}">Weight</span>
          <input type="number" class="prop-number" id="grd-divider-h" aria-label="Divider weight" min="${GRID_DIVIDER_H_MIN}" max="${GRID_DIVIDER_H_MAX}" placeholder="${GRID_DIVIDER_H_MIN}" value="${Number(line.height) || ''}">
        </div>
        <div class="prop-row">
          <span class="prop-label" title="구분선의 너비(%). 비우면 기본 100">Length</span>
          <input type="range" class="prop-slider" id="grd-divider-w-slider" aria-label="Divider length" min="${IMG_MIN_PCT}" max="100" step="1" value="${gridNumOr(line.widthPct, 100)}">
          <input type="number" class="prop-number" id="grd-divider-w" aria-label="Divider length" min="${IMG_MIN_PCT}" max="100" placeholder="100" value="${gridNumOr(line.widthPct, '')}">
        </div>
        <div class="prop-row">
          <span class="prop-label" title="구분선의 색. 비우면 기본 ${GRID_DIVIDER_DEFAULT_COLOR}">Color</span>
          ${window.colorFieldHTML({ idPrefix: 'grd-divider', hex: dvHex, alpha: false, empty: !dvRaw, gradientCss: dvRaw || '', placeholder: 'Default', label: 'Divider color' })}
        </div>` : ''}
        ${canAlign ? `<div class="prop-row">
          <span class="prop-label" title="이 «줄»만 정렬한다(기본 = 열을 따른다). 열 정렬 단추는 그 열 전체다">Alignment</span>
          <select class="prop-select" id="grd-line-align" aria-label="Row alignment" title="${imgFull ? _fc('The image is 100% wide, so alignment has no visible effect. Reduce Width in Image, or drag a corner on the canvas', '그림 폭이 100%라 정렬이 안 보인다 — 줄일 데가 없어서다. Image 의 「폭(%)」를 줄이거나 캔버스에서 코너를 끌면 움직인다.') : _fc('Horizontal alignment of this row (default: follows the cell)', '이 줄의 가로 정렬(기본 = 칸을 따른다)')}">${_grdOptsHtml(_GRD_CELL_ALIGNS, line.align)}</select>
        </div>` : ''}
        ${isText ? `<div class="prop-row">
          <span class="prop-label" title="배경을 주면 이 줄이 «알약»(둥근 인라인 배지)이 된다. 비우면 꺼진다.">Pill fill</span>
          ${window.colorFieldHTML({ idPrefix: 'grd-badge', hex, alpha: false, empty: !raw, gradientCss: raw || '', placeholder: 'None', label: 'Pill fill' })}
        </div>${raw ? `<div class="prop-row" title="알약의 모서리 둥글기. 0 이면 모난 네모, 큰 값이면 완전 둥근 알약입니다">
          <span class="prop-label">Radius</span>
          <input type="range" class="prop-slider" id="grd-badge-radius-slider" min="0" max="${GRID_BADGE_SLIDER_MAX}" step="1" value="${Number.isFinite(Number(line.radius)) ? Math.min(GRID_BADGE_SLIDER_MAX, Number(line.radius)) : GRID_BADGE_SLIDER_MAX}">
          <input type="number" class="prop-number" id="grd-badge-radius" min="0" max="${GRID_BADGE_RADIUS}"
                 placeholder="${GRID_BADGE_RADIUS}" aria-label="Pill radius"
                 value="${Number.isFinite(Number(line.radius)) ? Number(line.radius) : ''}">
        </div>` : ''}${/* ★배경이 ★있을 때만 보인다 — :2427 의 span 자체가 `if (bg)` 안이라
             배경이 없으면 알약이 ★안 생기고, 그러면 이 칸은 ★«아무것도 안 하는 칸»이 된다.
             ⛔「조용히 아무 일 없음」을 만들지 마라. 선례 = prop-section.js 의 `_bgEmpty` 가지
             (체커 톤 라디오가 「켜져 있을 때만 보인다」로 같은 꼴). ★새 관용구 0.
           ★placeholder 는 ★GRID_BADGE_RADIUS 한 자리에서 끌어온다 — ⛔999 를 손으로 적지 마라. */ ''}` : ''}
        <div class="prop-row" style="margin-bottom:0;justify-content:flex-end;">
          <button id="grd-line-reset" class="prop-btn-sm" ${isText ? '' : 'disabled'}
                  aria-label="Reset" title="${isText ? 'Clear this row\'s manual values back to defaults (⌘Z to undo)' : 'Image and spacer rows have no type fields'}">↺ Reset</button>
        </div>
      </div>
    </div>`;
}

function _grdWireLineSection(block, addr, host = null) {
  const H = host || _grdGridHost(block);
  const hit = H.resolveAny(addr);
  if (!hit || hit.li === null || !hit.line) return;
  const { r, c, li } = hit;
  _grdWireDisclosure(block, _grdLineSecKey(hit.line), 'grd-line-toggle', 'grd-line-body', _GRD_LINE_OPEN_KINDS.has(hit.line.type || 'body'));

  /* ── 줄 정렬 — «이 줄»에만. ⛔updateGridBlock 을 쓰지 않는다: 이미지 줄에 align 을 주면
       렌더러 민감도 검사(_gridUnreadLineFields)가 「아무것도 안 읽힌다」로 «거절»한다.
       되쓰기는 _grdWireTypo·알약과 «같은» gridPreviewLine 한 길이다. */
  const alignSel = document.getElementById('grd-line-align');
  alignSel?.addEventListener('change', () => {
    window.pushHistory?.();                    // ★적용 «전»에 한 번(제스처 1회 = 히스토리 1회)
    H.previewLine(r, c, li, { align: alignSel.value || undefined }, addr.np);
    H.mark(addr);     // 재렌더가 마커를 지웠다 — 다시 붙인다
    window.scheduleAutoSave?.();
  });

  /* ── ① 갭 줄 «높이» — 현빈 2026-09-28 「갭 블럭 추가했는데 높이 조절이 안됨」.
   *   ★없던 것은 «패널에 누를 데»뿐이다: 렌더러는 line.height 를 이미 읽고 있고
   *     (js/blocks/grid-block.js 의 `if (line.type === 'gap')` 가지), 모델도 이미 받는다.
   *   ⛔updateGridBlock 을 쓰지 않는다 — 위 정렬·알약과 «같은 길»(gridPreviewLine)로 간다.
   *     그게 아니면 입력 한 글자마다 패널이 통째로 다시 그려져 포커스가 끊긴다.
   *   ★이 가드(`!gridLineHasText`)보다 «앞»에 둬야 한다 — 갭 줄은 글자 줄이 아니라
   *     아래로 내려가면 영영 배선되지 않는다. */
  const gapH = document.getElementById('grd-line-gap-h');
  gapH?.addEventListener('change', (e) => {
    const raw = String(e.target.value).trim();
    const v = raw === '' ? undefined
      : Math.max(GAP_MIN, Math.min(GAP_MAX, parseInt(raw, 10) || 0));
    H.previewLine(r, c, li, { height: v }, addr.np);
    H.mark(addr);   // 재렌더가 마커를 지웠다 — 다시 붙인다
    window.pushHistory?.();
    window.scheduleAutoSave?.();
  });

  /* ── ② 구분선 줄 «굵기·색» — 현빈 2026-09-30 「구분선 너비 수정을 할 수가 없다」.
   *   ★갭 높이(①)와 «같은 자리·같은 길»이다. 이 가드(`!gridLineHasText`)보다 «앞»에 둬야
   *     한다 — 구분선도 글자 줄이 아니라, 아래로 내려가면 영영 배선되지 않는다.
   *   ★빈 칸 = 「기본으로 되돌림」 — undefined 를 주면 _gridMergeLine(Object.assign)이 키를
   *     지우고 렌더러가 다시 1px·#e0e0e0 으로 그린다(갭 높이의 빈 칸과 같은 규약). */
  const dvH = document.getElementById('grd-divider-h');
  dvH?.addEventListener('change', (e) => {
    const rawV = String(e.target.value).trim();
    const v = rawV === '' ? undefined
      : Math.max(GRID_DIVIDER_H_MIN, Math.min(GRID_DIVIDER_H_MAX, parseInt(rawV, 10) || GRID_DIVIDER_H_MIN));
    H.previewLine(r, c, li, { height: v }, addr.np);
    H.mark(addr);   // 재렌더가 마커를 지웠다 — 다시 붙인다
    window.pushHistory?.();
    window.scheduleAutoSave?.();
  });
  /* ★구분선 너비(%) — 1109t1A3 현빈 「너비 조절」. 굵기와 같은 길 · 이미지 폭과 같은 5~100 클램프 · 빈 칸 = 꽉 참. */
  /*   ★1109 현빈QA — 「슬라이더 + 숫자」(굵기 #grd-border-w 와 같은 bindSlider · 이력도 그 규약: 끌기 한 번 = ⌘Z 한 번). */
  const dvWNum = document.getElementById('grd-divider-w');
  const dvWApply = (v) => { H.previewLine(r, c, li, { widthPct: v }, addr.np); H.mark(addr); };
  bindSlider(document.getElementById('grd-divider-w-slider'), dvWNum, dvWApply, { min: IMG_MIN_PCT, max: 100, allowEmpty: true });
  // 빈 칸 = 꽉 참(예전 그대로) — bindSlider 는 빈 값을 min 으로 세므로 확정 때 되돌린다(이력은 bindSlider 의 change 가 찍는다)
  dvWNum?.addEventListener('change', () => {
    if (String(dvWNum.value).trim() !== '') return;
    dvWApply(undefined);
    const _s = document.getElementById('grd-divider-w-slider'); if (_s) _s.value = 100;
  }, { capture: true });

  const dvPick = document.getElementById('grd-divider-color');
  const dvHexEl = document.getElementById('grd-divider-hex');
  if (dvPick || dvHexEl) {
    const dvSwatch = dvPick?.closest('.prop-color-swatch');
    const dvPaint = (h) => {
      if (!dvSwatch) return;
      dvSwatch.classList.toggle('swatch-none', !h);
      dvSwatch.style.background = h || '';
    };
    /* ⛔updateGridBlock 금지 — 알약 색과 같은 까닭(패널 재생성 → 포커스 끊김·히스토리 폭주). */
    let _dvGesture = false;
    const dvCommit = (color) => {
      if (!_dvGesture) { _dvGesture = true; window.pushHistory?.(); }   // ★적용 «전»에 한 번
      H.previewLine(r, c, li, { color }, addr.np);
      H.mark(addr);
    };
    const dvEnd = () => { _dvGesture = false; window.scheduleAutoSave?.(); };
    dvPick?.addEventListener('input', () => {
      dvPaint(dvPick.value);
      if (dvHexEl) dvHexEl.value = dvPick.value.replace('#', '').toUpperCase();
      dvCommit(dvPick.value);
    });
    dvPick?.addEventListener('change', dvEnd);
    wireHexText(dvHexEl, {
      parse: (rawV) => (String(rawV ?? '').trim() === '' ? '' : parseHex6(rawV)),
      format: (v) => (v ? formatHex6(v) : ''),
      getCurrent: () => {
        const cur = H.line({ r, c, li, ...(addr.np ? { np: addr.np } : {}) }) || {};
        return (typeof cur.color === 'string' && GRID_COLOR_RE.test(cur.color.trim()))
          ? swatchHex(cur.color.trim(), '') : '';
      },
      onApply: (v) => { dvPaint(v || ''); if (v && dvPick) dvPick.value = v; },
      onCommit: (v) => { dvCommit(v || undefined); dvEnd(); },
    });
  }

  if (!gridLineHasText(hit.line)) return;      // 알약·되돌리기는 «글자 줄»만

  /* ── ③ [↺ 기본] — 이 줄에 «손으로 준» 타이포 값을 전부 지운다.
   *   ★2026-09-30 에 줄바에서 이 절로 옮겨 왔다(까닭은 _grdLineBarHtml 머리말 — 줄바 211px 에
   *     단추 넷이 안 들어가 두 줄로 갈라졌고 G2 가 세 축에서 빨개졌다).
   *   ⛔동작은 «한 글자도» 안 바꿨다 — 옮긴 것은 자리뿐이다. */
  document.getElementById('grd-line-reset')?.addEventListener('click', () => {
    const cleared = {};
    _GRD_TYPO_FIELDS.forEach(k => { cleared[k] = undefined; });
    H.previewLine(r, c, li, cleared, addr.np);   // ★np — 중첩 안 줄도 같은 길로(T-220)
    window.pushHistory?.();
    window.scheduleAutoSave?.();
    H.show({ r, c, li, ...(addr.np ? { np: addr.np } : {}) });   // np — 두 칸 안 줄도 그 줄로 다시 연다
  });

  /* ★알약 둥글기(현빈 2026-10-07) — 색 입력과 ★같은 길(H.previewLine = gridPreviewLine)을 쓴다.
     ⛔updateGridBlock 을 쓰지 않는다: 패널을 통째로 다시 그려 포커스가 끊기고 히스토리가 폭주한다
       (바로 아래 색 배선의 주석이 같은 까닭을 적어 뒀다 — 새 길을 만들지 않는다).
     ★gridPreviewLine 은 `_gridMergeLine` 을 지난다 = updateGridBlock 과 ★같은 병합 함수
       ⇒ 「패널로 고친 것」과 「API 로 고친 것」이 갈리지 않는다(grid-block.js 머리말 규율).
     ★빈 칸 = «미설정»으로 되돌린다(undefined) ⇒ 렌더러가 다시 GRID_BADGE_RADIUS 를 쓴다. */
  /*   ★현빈QA GRID-PILL-RADIUS-SLIDER — 「슬라이더 + 숫자」(구분선 너비와 같은 bindSlider · 끌기 한 번 = ⌘Z 한 번).
       숫자칸 상한은 GRID_BADGE_RADIUS 그대로(옛 999 보존) — 슬라이더만 GRID_BADGE_SLIDER_MAX 에서 멈춘다. */
  const bdRNum = document.getElementById('grd-badge-radius');
  const bdRApply = (v) => { H.previewLine(r, c, li, { radius: v }, addr.np); H.mark(addr); };
  bindSlider(document.getElementById('grd-badge-radius-slider'), bdRNum, bdRApply, { min: 0, max: GRID_BADGE_RADIUS, allowEmpty: true });
  // 빈 칸 = 완전 둥근(미설정) — bindSlider 는 빈 값을 0 으로 세므로 확정 때 되돌린다(이력은 bindSlider 의 change 가 찍는다)
  bdRNum?.addEventListener('change', () => {
    if (String(bdRNum.value).trim() !== '') return;
    bdRApply(undefined);
    const _s = document.getElementById('grd-badge-radius-slider'); if (_s) _s.value = GRID_BADGE_SLIDER_MAX;
  }, { capture: true });

  const pick = document.getElementById('grd-badge-color');
  const hexEl = document.getElementById('grd-badge-hex');
  const swatch = pick?.closest('.prop-color-swatch');
  const paint = (hex) => {
    if (!swatch) return;
    swatch.classList.toggle('swatch-none', !hex);
    swatch.style.background = hex || '';
  };
  /* ⛔updateGridBlock 을 쓰지 않는다 — 그건 패널을 통째로 다시 그려 색을 고르는 동안
     포커스가 끊기고 히스토리가 폭주한다. 되쓰기는 _grdWireTypo 와 «같은» gridPreviewLine. */
  let _gesture = false;
  const commit = (bg) => {
    if (!_gesture) { _gesture = true; window.pushHistory?.(); }   // ★적용 «전»에 한 번
    H.previewLine(r, c, li, { bg }, addr.np);
    H.mark(addr);     // 재렌더가 마커를 지웠다 — 다시 붙인다
  };
  const end = () => {
    _gesture = false; window.scheduleAutoSave?.();
    /* ★PILL-RADIUS-ROW-NEEDS-RESELECT-AFTER-BG-01 — 「알약 둥글기」 줄은 배경이 «있을 때만» 그려진다(_grdLineSectionHtml).
         배경을 켜거나 끈 «끝»에서 그 줄의 유무가 어긋나면 패널을 그 줄로 다시 보인다(↺ 기본과 같은 H.show).
         ⛔input 도중엔 안 한다 — 열린 색상창·포커스가 끊긴다(위 ⛔updateGridBlock 주석의 그 까닭). */
    /* ★다음 틱 — 이 확정을 부른 배선(wireHexText 의 Enter/blur 뒷정리)이 끝난 «뒤»에 다시 그린다(인텔 1차: 확정 도중 노드를 갈면 그 뒷정리가 사라진 칸에 걸린다).
         그사이 패널이 이미 바뀌었으면(이 칸들이 떨어졌으면) 안 한다 — 사용자가 다른 것을 골랐다. */
    setTimeout(() => {
      if (!pick?.isConnected && !hexEl?.isConnected) return;
      const cur = H.line(addr) || {};
      const hasBg = typeof cur.bg === 'string' && GRID_COLOR_RE.test(cur.bg.trim());
      if (hasBg !== !!document.getElementById('grd-badge-radius')) H.show(addr);
    }, 0);
  };

  pick?.addEventListener('input', () => {
    paint(pick.value);
    if (hexEl) hexEl.value = pick.value.replace('#', '').toUpperCase();
    commit(pick.value);
  });
  pick?.addEventListener('change', end);
  wireHexText(hexEl, {
    parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
    format: (v) => (v ? formatHex6(v) : ''),
    getCurrent: () => {
      const cur = H.line({ r, c, li, ...(addr.np ? { np: addr.np } : {}) }) || {};
      return (typeof cur.bg === 'string' && GRID_COLOR_RE.test(cur.bg.trim())) ? swatchHex(cur.bg.trim(), '') : '';
    },
    onApply: (v) => { paint(v || ''); if (v && pick) pick.value = v; },
    // 빈 칸 = 「알약 끄기」 — undefined 로 키를 없앤다(_gridMergeLine 이 Object.assign 이라 사라진다).
    onCommit: (v) => { commit(v || undefined); end(); },
  });
}

/** 요약 한 줄의 «직접 지정 N» 만 제자리에서 고친다 — 패널을 다시 그리지 않는다(포커스 보존).
 *  ⛔문구를 여기 «다시 적지» 마라 — _grdSummaryText 한 곳에서만 온다(R4). */
function _grdRefreshSummary(block, addr, host = null) {
  const H = host || _grdGridHost(block);
  const el = document.getElementById('grd-line-summary');
  const line = H.line(addr);
  if (!el || !line) return;
  const s = _grdSummaryText(addr.r, addr.c, addr.li, line, H);
  el.textContent = s;
  el.title = s;
}

/* ══ ⑥ «대상» 고르개(② · DESIGN-② §2 · 345 grid v1.1 · 현빈 OK 13678 · 옛 스코프칩 U1 갈음) ══════════════════
 * ★대상 = block(그리드 블럭) · all(모든 칸) · row · col · cell(칸 하나) — row·col·cell 은 캔버스에서 칸/줄을 고른 뒤에만.
 * ★칸마다 data-scope(공백 목록) → 대상이 목록에 없으면 «흐림 + 까닭»(disabled · aria-disabled · title 한 줄 · 숨김 0 — 현빈 11848·358·12108 · 대성 판정 12-09)
 *   절 안 칸이 전부 못 받으면 절째 흐림(aria-disabled · Q4 판정). 표식 없는 칸 = 가장 가까운 표식 → 없으면 절 기본(content = cell · 그 밖 = block).
 *   옛 표식 이름은 그대로 읽음(줄 html 은 버블·챗이 빌려 써 바이트 무변): line → cell · col → block col · row → row.
 * ★대상은 블럭 id 별 Map(메모리 · 저장 0 · 1-9) — 다시 그려도 유지 · 명시 null 재선택·추론 바뀜(블럭↔칸)이면 풀림. */
const _grdScopeFilter = new Map();   // ★② 1-9 — 열쇠 = block.id(⌘Z 가 노드를 갈아 끼워도 대상 되찾음 · 옛 WeakMap(노드))
const _GRD_SCOPE_MAP = { line: ['cell'], col: ['block', 'col'], row: ['row'] };
const _GRD_TARGET_EN = { block: 'the grid block', all: 'all cells', row: 'a row', col: 'a column', cell: 'a cell' };   // bt2 T6 — 대상 흐림이 «나» 모드 흐림을 이길 때 글(LABEL-DISAMBIG TV35)
/** html 이 있을 때만 스코프 표식 래퍼로 싼다(빈 문자열은 빈 문자열 — 틀이 빈 절을 숨긴다). */
const _grdScopeWrap = (scope, html) => (String(html || '').trim() ? `<div data-scope="${scope}">${html}</div>` : '');
const _grdScopesOf = (v) => { const p = String(v || '').split(/\s+/).filter(Boolean); return p.length === 1 && _GRD_SCOPE_MAP[p[0]] ? _GRD_SCOPE_MAP[p[0]] : p; };   // ★② U8 ① — 옛 낱말(line·col·row) 맵 = 홀로 쓴 옛 표식만 · 새 목록(«all row col» 등)은 그대로(옛: col → block col 이 새 목록에도 먹어 블럭 대상에서 모든 칸 칸이 삶 · ②시험 d676fc21e)
const _GRD_DIM_TO = { 'grd-cellpady-number': ['block', 'All cells'] };
/** #322(지디 261217 ⓑ · 8910 에 이 글 없음) — 대상 흐림 글 «한 자리»: 칸·절째·사슬 셋이 이것만 쓴다(≤40자 · 다르면 grid-dc-0914 빨) */
const _GRD_DIM_WHY = (target) => `Locked: target is ${_GRD_TARGET_EN[target] || target}`;   // ★② U9(대성 판정 12-09) — 대상 이사(B → A · 시안 13678) 칸 = 흐림 title 에 «어디서 바꾸나» 짧게
const _GRD_ID_SCOPE = { 'grd-app-eye': 'block all cell', 'grd-stroke-on': 'block all', 'grd-target': 'block all row col cell' /* Target 고르개 = 늘 산 칸(승격 다리가 절 안으로 옮김 · 스스로 잠기면 못 돌아옴) */ };   // ★② U8 ② — Stroke 머리 켬/끔(공용 strokeHeadToolsHTML 단추) = B A(DESIGN-② §2 표 · ②시험 d676fc21e)   // ★② U5 ③ — 공용 머리 단추(appearanceHeadToolsHTML)라 마크업에 표식 못 닮 → id 로(시안 13678 B A K)
function _grdTargetHtml(target, opts) {
  return `
      <div class="prop-row" id="grd-target-row"><span class="prop-label">Target</span>
        <select class="prop-select" id="grd-target" aria-label="Target">${opts.map(([v, t]) => `<option value="${v}"${v === target ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
}
function _grdApplyTarget(target) {
  if (!propPanel || typeof propPanel.querySelectorAll !== 'function') return;
  const why = _GRD_DIM_WHY(target);
  propPanel.querySelectorAll('.prop-section[data-sec]').forEach((secEl) => {
    if (secEl.parentElement?.closest('.prop-section[data-sec]')) return;   // 겉 절만 돈다(묶음 몸 절은 겉이 같이 셈)
    const def = secEl.dataset.sec === 'content' ? ['cell'] : ['block'];
    let n = 0, off = 0;
    secEl.querySelectorAll('input, select, button, textarea').forEach((el) => {
      if (el.closest('.prop-panel-tabs') || el.hasAttribute('aria-expanded') || el.type === 'hidden') return;   // 탭·접기 = 늘 산 칸
      n++;
      const tag = el.closest('[data-scope]');
      const ok = (_GRD_ID_SCOPE[el.id] ? _grdScopesOf(_GRD_ID_SCOPE[el.id]) : tag && secEl.contains(tag) ? _grdScopesOf(tag.dataset.scope) : def).includes(target);
      if (ok) return;
      off++;
      const to = _GRD_DIM_TO[el.id], w = to && to[0] === target ? `${why} — set in ${to[1]}` : why;
      if (!isFieldOff(el)) { setFieldOff(el, true); el.title = w; el.dataset.grdDim = ''; }
      /* bt2 T6(지디 판 261215) — 정렬 줄 사슬은 «나» 모드면 aria-disabled 만(«Only in Children mode») → isFieldOff 가 «이미 막힘»으로 건너뛰어 대상 흐림을 못 받았음.
         대상(칸 등)이 못 받는 자리면 그 까닭이 이김 = hf 0.9.14.1 과 같은 꺼짐(disabled + grdDim) · 글 = 대상 까닭 · 다른 aria-disabled 칸(제 까닭 있는 칸)은 그대로(골든 무변 · 실측 49 줄 → 사슬 7 줄) */
      else if (el.hasAttribute('data-align-text-chain') && !el.disabled) { setFieldOff(el, true); el.title = why; el.dataset.grdDim = ''; }
    });
    if (n && off === n) { secEl.setAttribute('aria-disabled', 'true'); secEl.dataset.grdDim = ''; secEl.title = why; }
  });
}
function _grdWireTarget(block, inferred) {
  document.getElementById('grd-target')?.addEventListener('change', (e) => {
    _grdScopeFilter.set(block.id, { scope: e.target.value, at: inferred, node: block });
    showGridProperties(block);
  });
}

/**
 * @param {HTMLElement} block
 * @param {{r:number,c:number,li:number}|null} [addrArg] 선택된 «줄» 주소.
 *   ⛔반드시 «선택적»이어야 한다 — tools/duo-align-probe/run.cjs 가 4곳에서 1-인자로 부르고,
 *     updateGridBlock 도 1-인자로 되부른다. 안 주면 «기억하고 있던» 줄을 그대로 쓴다.
 *   null 을 «명시»하면 선택 해제다(undefined 와 다르다).
 */
export function showGridProperties(block, addrArg) {
  /* ★_grdResolveAnyAddr — 어떤 줄(글자/이미지/갭)이든, «빈 셀»(li:null)까지 받는다.
   *   _curAddr(=기억할 주소)·줄바는 이 «넓은» 판정을 쓴다.
   *   Typography/Fill 절(_hit)만 «좁은» _grdResolveAddr(글자 줄 전용)을 그대로 쓴다 —
   *   D1-b 가 그 판정식을 직접 단언하므로 한 글자도 안 바꾼다. */
  const _addrIn = addrArg === undefined ? grdGetActiveLine(block) : addrArg;
  /* ★0922 T-058 — «명시적 null» = 블럭 단위로 선택을 다시 세웠다는 신호다(Esc 상위 이동 ·
     레이어 패널 · 정본 패널표 panel-dispatch · MCP selectBlock — 네 곳 다 null 을 명시한다).
     그때 드릴다운 걸쇠를 푼다: 안 풀면 그 «다음» 캔버스 클릭(사용자에겐 첫 클릭)이 곧바로 줄로
     내려가 ⌫ 가 «칸에 남은 마지막 줄» 보호에 걸린다 — 블럭이 영영 안 지워지던 그 증상.
     ⛔1-인자(undefined) 재표시(updateGridBlock 되부름)에서는 절대 풀지 마라 — 그건 «선택을
       그대로 둔다»는 뜻이라 D5(줄 있는 칸 여백 클릭)와 줄 편집 중 재렌더가 조용히 깨진다. */
  if (addrArg === null) grdResetCanvasDrill();
  /* ★중첩 안 줄 (T-200 커밋 ②) — «따로» 푼다. _grdResolveAnyAddr 은 np 를 거절하므로
     (그 바일아웃이 패널 여섯 자리를 한 번에 닫는다) 여기서만 정체를 알 수 있다.
     ⛔_curAddr 에 np 를 «싣는다» — 그래야 캔버스 마커가 그 줄에 붙고, ⌫·코너핸들이
       「중첩이면 아무것도 안 한다」를 판정할 수 있다. 실으면서 li 도 같이 남기는데,
       li 는 «품은 duo 줄»이라 np 를 안 보는 자가 있으면 엉뚱한 줄을 건드린다 ⇒ 소비자
       전수(editor.js ⌫ · overlay-handles 둘 · 이 파일 리졸버 둘)에 바일아웃을 박았다. */
  const _nestHit = _grdResolveNestAddr(block, _addrIn);
  const _anyHit = _nestHit ? null : _grdResolveAnyAddr(block, _addrIn);
  /* ★TWOCELL-ROW-DELETE-AND-ALIGN(261110) — 깊이 1 «두 칸 안» 줄은 줄 꾸미기(줄 정렬·높이)·Image(지름·높이) 절을 바깥 줄과 «같은 절»로 띄운다(쓰기는 np 로 · 배선은 아래 NS 주인). 깊이 2+ 는 그대로 안내만. */
  const _nestD1 = _nestHit && !_nestHit.np.includes('/') ? _nestHit : null;
  const _curAddr = _nestHit
    ? { r: _nestHit.r, c: _nestHit.c, li: _nestHit.li, np: _nestHit.np }
    : (_anyHit ? { r: _anyHit.r, c: _anyHit.c, li: _anyHit.li } : null);
  const _hit = _grdResolveAddr(block, _curAddr);
  grdSetActiveLine(block, _curAddr);
  window.__historyStampSelection?.();   // GRID-CELL-LINEBAR-UNDO-01 덧(115 L1·L4) — 고름(블럭↔줄)이 바뀐 이 순간을 꼭대기 칸에(⌘Z = 편집 «직전» 고름)
  let cols = [];
  try { cols = JSON.parse(block.dataset.cols || '[]'); } catch (_) {}
  const rows = gridRows(block);   // 없으면(옛 파일) [{height:'auto'}] 1행 — grid-block.js 승격 로직과 공유
  /* ★2026-09-05 현빈 지시로 「간격」(양축 동시) 슬라이더를 패널에서 걷어냈다 — «그» 편의 슬라이더는
   * 재도입하지 않는다. 2026-09-16(T-D) 부터는 열 간격/행 간격을 «따로» 조작하는 슬라이더 2개가 있다
   * (아래 _gapRowHtml). ⛔데이터와 렌더러는 그대로다 — `block.dataset.gap` 은 레거시 기준값 겸
   * 단축값으로 계속 산다(옛 프로젝트 호환), rowGap/colGap 없는 블록은 이 값으로 폴백한다. */
  const { row: _rowGap, col: _colGap } = gridGaps(block);
  const _cellBorder = gridCellBorder(block);   // ★T-172 — 읽는 문은 grid-block.js 하나뿐이다
  _cellBorder.nCols = cols.length;              // ★1013t2F — 「칸 사이」 단추가 1열에서 죽는지(패널 표시용 · 모델 아님)
  const valign = block.dataset.valign || 'top';
  // 가로 정렬은 컬럼 모델(col.align)에 산다. 컬럼마다 다르면(혼합) 어느 버튼도 active 로 켜지 않는다.
  const _aligns = cols.map(c => c.align || 'left');
  const halign = (_aligns.length && _aligns.every(a => a === _aligns[0])) ? _aligns[0] : '';

  /* ★「Grid (N×M)」 절도 접이식이다 — 기본 접힘 (2026-09-25 · 현빈 발주 「위를 접는다」).
   *   왜 — 이 절은 패널 «맨 위»에서 4×4 피커 격자만으로 세로를 크게 먹는데, «칸 수»는
   *   블록을 만들 때 한 번 정하고 나면 거의 안 만지는 손잡이다. 그 아래 자주 쓰는 절들
   *   (줄바·테두리·칸 꾸미기·줄 꾸미기·Typography)이 그만큼 화면 밖으로 밀려나 있었다.
   *   ⇒ 접으면 그 절들이 «스크롤 없이» 보이는 자리로 올라온다.
   *   ★접어도 «지금 몇 칸인지»는 제목이 말한다 — 제목에 (N×M) 이 이미 있었고, 여기에
   *     「— 칸 수 바꾸기」를 붙여 «무엇을 여는 절인지»까지 접힌 채로 말하게 했다.
   *   ⛔부품도 집도 «칸 꾸미기»·«줄 꾸미기»와 같은 것을 쓴다(_grdDisclosureHtml · _grdOpenSections).
   *     열림 상태는 WeakMap(메모리)이라 ★저장본에 안 들어간다 — 저장 포맷 무변경.
   *   ⛔이 절이 «DOM 에서 사라지는» 것이 아니다 — 몸(#grd-size-body)만 display:none 이고
   *     피커 셀 16개와 힌트 두 줄은 그대로 있다. 그 사실을 기계로 재는 그물:
   *     tests/dom/grid-panel-fold.dom.spec.js (F2 — 접힘 vs 펼침에서 DOM 수가 «같다»). */
  const _sizeOpen = _grdSecOpen(block, 'size', true);   // ★② U11(지디 판정 (가) · 343 원문 «펼침 토글 = 엔드슬롯» · 13671 부품 · 새 그리드 M1 같음) — 처음 = 펼침 · 접은 기억 있으면 그대로

  /* ★U1(right-panel-unify · §4-1 ⑥) — 스코프칩 «블록·열·행·글줄». v1(현빈 Q3): 열 때 선택에서 스코프를 추론해 칩만 켠다(절은 전부 펼침).
   *   칩을 누르면 그 스코프 줄·절만 남기고 나머지를 숨긴다(그리드 패널 안 임시 · 저장 안 함 · 같은 칩 다시 누르면 풀림).
   *   ⛔칸 추가/삭제 손잡이는 패널에 없다(캔버스 전용 · 현빈 정정). 열/행 «개별» 고르기도 없다(모델에 없다).
   *   글줄 칩은 캔버스에서 칸/줄을 고른 뒤에만 — 아니면 disabled + 까닭은 title(R5: 「누르면」 지시는 prop-hint 로 안 낸다). */
  /* ★② 1-9 블럭 고름 길 — null = 블럭 다시 고름(사람 클릭 = 같은 노드)이면 대상 풀기 · ⌘Z 되살림(history.js:300 → panel-dispatch.js:54 도 null)은 캔버스를 갈아 «새 노드» → 기억 지키고 새 노드로 갈음 */
  /* shortcut: ⌘Z 아닌 다른 다시 그림으로 노드가 갈린 뒤 사람이 다시 고르면 대상이 안 지워짐, 그게 문제면 history 되살림 표식(공용 · selhook 은 frame-grid 자리라 말고)으로 바꿈 */
  const _fs0 = _grdScopeFilter.get(block.id);
  if (addrArg === null && (!_fs0 || _fs0.node === block)) _grdScopeFilter.delete(block.id);
  else if (_fs0) _fs0.node = block;
  const _lineOk = !!(_anyHit || _nestHit);
  const _tAt = _curAddr && Number.isInteger(_curAddr.r) && Number.isInteger(_curAddr.c) ? _curAddr : null;   // ② 대상 row·col·cell = 고른 칸 기준
  const _tOpts = [['block', 'Grid block'], ['all', 'All cells']].concat(_lineOk && _tAt ? [['row', `Row ${window.gridRowLabel?.(_tAt.r) ?? _tAt.r + 1}`], ['col', `Column ${window.gridColLabel?.(_tAt.c) ?? _tAt.c + 1}`], ['cell', `Cell ${_grdA1(_tAt.r, _tAt.c)}`]] : []);
  const _scopeOk = Object.fromEntries(_tOpts.map(([v]) => [v, true]));
  const _inferred = _lineOk && _tAt ? 'cell' : 'block';
  /* 필터는 «건 때의 추론 스코프»와 함께 기억한다 — 고른 것이 바뀌어 추론이 달라지면(블록 필터 중 글줄 클릭 등) 필터를 푼다. */
  const _fs = _grdScopeFilter.get(block.id) || null;
  let _filter = _fs && _fs.at === _inferred && _scopeOk[_fs.scope] ? _fs.scope : null;
  if (_fs && !_filter) _grdScopeFilter.delete(block.id);
  const _target = _filter || _inferred;   // ② 늘 한 대상(옛 «필터 없음» 0)
  _grdTgtNow = { t: _target, at: _tAt };   // ★② U5 — 배선(위아래 패딩)이 읽음
  const _blk = !_anyHit || _target === 'block';   // ② 칸 고른 채 대상 = 블럭 → 블럭 몫 절(블럭 배경·블럭 넣기·GIF)도 그림
  const _pad3 = _grdPadExcludeSectionHtml(block);
  const _c29 = !!window.dstdApply?.FAMILY?.chart && !block.dataset.ifgPreset;   /* 현빈 18961 · 18966 — 29 그리드·55 듀오(옛 저장본 포함) = 8910 Layout 차례 손 · 인포 37 만 = 6ecb8848a 바이트 */
  const _cA = _grdAllCellsParts(block, _target, _tAt), _cK = _grdCellParts(_anyHit, block);   // ★② U4 D3 — 칸 꾸미기 = Fill·Padding·Appearance·Layout 조각
  const _typo = _grdTypoParts(_hit, block);
  const _fx = _grdFxParts(_anyHit || _nestD1, block);
  const _fd = window.dstdApply?.FAMILY?.chart && compTabInScope(block) ? { fold: 'open' } : {};   // U403 F4 · G3 — 새 꼴은 깃발(chart) 켬만(prop-gap 꼴) · 끔 = 6ffa1c85c 바이트(Effects 절 그대로) — 표준 절(stroke·effects) 머리 접기만 · Component 절 머리 접기 = _panel-frame 한 곳(지디 판 · srv a237) · 범위 밖 = 옛 바이트
  /* U403 F4(지디 판 · 대성 CTGTB4 261227) — stroke·effects 머리: 37 인포 = CTGTB4 «stroke | grd-stroke-on» · «effects | grd-fx-add-btn» 일부러 → 옛 꼴 그대로 · 29·55 = 문서 접기.
     블럭 열쇠 갈래는 srv A1 3f2efd98e(block-key) 오면 그쪽으로 옮길 수 있음 — 지금은 여기서 ifgPreset 으로 가름 */
  const _fdSE = block.dataset.ifgPreset ? {} : _fd;
  const _fxOff = _fx || _fdSE.fold ? '' : (window.fxAddOffHTML?.('grd', '붙일 효과가 없다 — 블럭 배경을 켜면 배경 그림자 · 원 그림 줄을 고르면 원 효과') || '');   // 29·55 = 막힌 단추 안 그림(지디 «흐림·막힘 0»)

  renderPanel(block, {
    panel: 'grid',   // ★② U7 D8 — _section-spec SECTION_ORDER_EXCEPT.grid(Dimensions → Padding → 피커 → Gap · layout_v1.31 L4 · 탑 S0)
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="2" width="4.5" height="8" rx="1"/><rect x="6.5" y="2" width="4.5" height="8" rx="1"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: block.dataset.ifgPreset ? 'Infographic Block' : 'Grid Block',   // #261 — 인포그래픽(data-ifg-preset) 머리 = 넣는 단추 글
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
    }) + `
${_grdTargetHtml(_target, _tOpts)}`,
    sections: [
      sec('kind', _grdIfgSectionHtml(block)),
      sec('content', `${_grdNestHintHtml(_nestHit)}
    ${_grdLineBarHtml(_anyHit, block)}
    ${_grdLineSectionHtml(_anyHit || _nestD1, block)}
    ${_grdImageSectionHtml(_anyHit || _nestD1, block, null, true)}${/* CTGTB4 29#2 Content › Columns (8910 component_v2.6-target) — 깃발 켬이면 중첩 열 세로 정렬 = 가로 정렬 곁 */ _c29 ? _grdNestColVAlignHtml(_nestHit, block) : ''}
      <div class="prop-row">   <!-- ★C8 A(탑 (가) · 12829) — 열 범위 가로 정렬(모든 열) = 그리드 전용 칸 → Component Content 끝 · id·data-scope·data-ha·배선 무변 -->
        <span class="prop-label" data-scope="col">Alignment</span>   <!-- 이름도 열 범위 — 고르개 칩이 열 아니면 줄째 숨음(4056 줄 숨김 규칙) -->
        <div class="prop-align-group" id="grd-halign-group" data-scope="col" role="group" aria-label="Horizontal alignment · all columns" title="Horizontal alignment · all columns" style="flex:1 1 0;flex-wrap:nowrap;min-width:0">
          ${alignBtn('object-h', 'left', { label: 'Align left', title: 'Align left', active: halign === 'left', attrs: { 'data-ha': 'left' } })}
          ${alignBtn('object-h', 'center', { label: 'Align center', title: 'Align center', active: halign === 'center', attrs: { 'data-ha': 'center' } })}
          ${alignBtn('object-h', 'right', { label: 'Align right', title: 'Align right', active: halign === 'right', attrs: { 'data-ha': 'right' } })}
        </div>
      </div>`),
      sec('position', _pad3.position, { headTools: _pad3.positionHead }),
      /* ★344(현빈 11612 · 지디 261205) — Layout 맨 위 = 그리드 피커(size 파트 첫 줄 · 그 아래 Width 한 줄) · 343 머리 = [Grid picker · 열 N, 행 M · 접기 토글] · 몸에 열/행 다시 안 나옴(옛 #grd-grid-picker-label 걷음) */
      sec('size', _pad3.size),
      sec('layout', `
    <div class="prop-section" data-scope="block"${_sizeOpen ? '' : ' style="padding-bottom:0;"'}>
${/* ★② D7·D8 — 피커 = Layout 파트 맨 위(Dimensions → Padding → 피커 → 비율 → 행 높이 → Gap · layout_v1.31 L4) · 머리 = 부품 꼴 */ _grdPickerHeadHtml(cols.length, rows.length, _sizeOpen)}
      <div id="grd-size-body" style="display:${_sizeOpen ? 'block' : 'none'};">
        <div class="grid-picker" id="grd-grid-picker"></div>
${/* 342(현빈 12478 · 11612 · 12108 «패널 안 힌트 0») — 「줄이면 잘린 칸 내용은 사라진다 (⌘Z 복원)」·「행 높이는 «최소» — 내용이 크면 늘어난다」 걷음 */ ''}${_c29 ? '' : _flattenRowHtml(rows, cols)}
      </div>
    </div>
      ${_gapRowHtml(cols, rows, _colGap, _rowGap)}
      ${_childGapRowHtml(block)}
      ${/* 340(현빈 12478 · 지디 판정 261205) — 두 줄 → 한 줄 · Position Alignment 꼴(_helpers.js floatAlignRowHTML) · 라벨 «Cell alignment»(같은 패널 Position «Alignment» 와 갈림)
           · data-scope 는 묶음마다(열 칩 = 세로 묶음만 숨음 · 블록 칩 = 가로 묶음만) · 긴 이름 = 묶음 title */ ''}
      <div hidden>${/* 0.9.14.1 — 보이는 자리 = Position 정렬 줄 «자식» · 단추는 숨은 채 그대로 */ ''}<div data-scope="block" role="group" aria-label="Vertical align · block" title="Vertical align · block">${layoutAlignHTML({ six: { id: 'grd-valign-group', html: [   /* ★C8 A(13077 «2줄 → 1줄» · 탑 (가)) — Layout = 블록 범위 세로 3 만 · 공용 정렬 줄 · «Cell alignment» 라벨 0 · id·data-va·배선 무변 */
        alignBtn('object-v', 'top', { label: 'Align top', title: 'Align top', active: valign === 'top', attrs: { 'data-va': 'top' } }),
        alignBtn('object-v', 'middle', { label: 'Align middle', title: 'Align middle', active: valign === 'middle', attrs: { 'data-va': 'middle' } }),
        alignBtn('object-v', 'bottom', { label: 'Align bottom', title: 'Align bottom', active: valign === 'bottom', attrs: { 'data-va': 'bottom' } })
      ].join('') } })}</div></div>
    ${_c29 ? '' : _grdNestColVAlignHtml(_nestHit, block)}
    ${_cA.layout}${_cK.layout}`),
      sec('padding', `${_pad3.padding}${_cA.pad}${_cK.pad}`),
      sec('appearance', `<div data-scope="block">${appearanceSectionHTML({ prefix: 'grd', op: { value: window.readBlockOpacity?.(block) ?? 100 } })}</div>${_grdImageClipOfHit(_anyHit || _nestD1, block)}${_cA.appearance}${_cK.appearance}`, { headTools: appearanceHeadToolsHTML({ prefix: 'grd' }) }),   // 표준 Appearance A4 — 블럭 Opacity(맨 앞 · 블럭 스코프) + 옛 그림 자르기 그대로
      sec('typography', _grdScopeWrap('line', _typo.typo)),
      sec('fill', `${_grdScopeWrap('line', _typo.fill)}${_blk ? _grdBlockBgSectionHtml(block) : ''}${_cA.fill}${_cK.fill}`, !_blk ? {} : { headTools: fillHeadToolsHTML({ prefix: 'grd-bbg-fill', on: gridBlockBg(block).on, addTitle: 'Add block fill', ...(window.dstdApply?.FAMILY?.chart ? { dstd: true } : {}) }) }),   /* U403 ⓔ3(지디 261227) — 인포 37 도 29·55 와 같은 Fill 머리 접기·몸 ＋(깃발 chart 켬만 · 끔 = 옛 바이트 · _c29 의 37 바이트 지킴은 Layout 차례 몫만) */   // A5 — 블럭 배경 켬/끔 = 머리 ＋/−
      sec('stroke', `${_grdStrokePresetHtml(_cellBorder, block)}${_borderSectionHtml(_cellBorder)}
`, { ..._fdSE, headTools: strokeHeadToolsHTML({ prefix: 'grd-stroke', on: _cellBorder.width > 0 }) }),   // U403 F4 — ＋ 그대로(그리드 칸 테 몸에 굵기 칸 없음 = ＋/− 가 켬/끔 유일한 길) + 접기   // 머리 ＋/− = «모든 칸 테두리» 켬/끔(지디 261123)
      /* ★U0b — 추가 목록은 머리(headTools)로 · 걸린 카드는 몸으로 · 절 id = #<P>-fx-section(배선·spec 이 그 id 를 본다). 몸이 비어도 머리가 있으면 절이 선다. */
      _fx ? sec('effects', _grdScopeWrap(_fx.scope, _fx.body), { ..._fdSE, headTools: _fx.headTools, id: _fx.id }) : sec('effects', '', { ..._fdSE, headTools: _fxOff, id: 'grd-fx-section' }),   // U403 F4 — 29·55 붙일 효과 없음 = 절 안 섬(막힌 ＋ 0 · 몸·머리 빔 = 틀이 버림) · 37 = 옛 막힌 ＋ 그대로(CTGTB4 일부러)   // 224 — 빈 절도 머리(비활성 «효과 추가…»)로 선다
      /* ★U12(지디 판정 · 13590 블럭 전용 = Component · ⑦ Grid 절과 같게) — 그리드 전용 칸(열 비율 · 행 높이 · 블럭 외곽선 · 칸 사이 줄 · 자식 더하기) = Component «Grid» · 자리만 이사(id·data-scope·배선·마크업 무변) */
      sec('special', `${/* CTGTB4 29#20 · 29#35 (8910 component_v2.6-target) — 비율·블럭 넣기 = Component Grid · 깃발 켬 = 비율 flex-wrap 만 */ _ratioRowHtml(cols, _c29)}${/* CTGTB4 29#21 Grid — 깃발 켬이면 Flatten = 비율 뒤 */ _c29 ? _flattenRowHtml(rows, cols) : ''}
      ${_rowHeightHtml(rows, block)}
    ${_grdOutlineSectionHtml(block)}
    ${_grdRuleSectionHtml(block)}
    ${_blk ? _grdKidsAddSectionHtml() : ''}`, { title: 'Grid', id: 'grd-grid-section' }),
      /* 0.9.13 MOTION 3단계 ③ 신호등 — 블럭만 고른 상태(줄 주소 없음)에만 GIF 단추 · 틀의 Export 절(텍스트 패널 txt-anim-section 과 같은 자리) · 줄 편집 중엔 절째 없음 */
      sec('gif', _curAddr && _target !== 'block' ? '' : animGifBtnHTML(), { id: 'grd-anim-section', ...(_curAddr && _target !== 'block' ? {} : { fold: 'closed' }) }),   // 현빈 12765 Q2 — Export → 표준 GIF 절(첫 접힘 · 줄 편집 중 = 빈 절 그대로)
    ],
  });
  _grdWireTarget(block, _inferred);
  _grdApplyTarget(_target);
  _grdApplyColCover(block, _target, _tAt);   // ★2-3 — 대상 = 열: 칸 값이 덮은 셈 → 흐림/«여러 값»(대상 흐림 뒤 · 막힌 칸은 그 까닭 그대로)
  /* ★2026-09-25 R1＋R5 — 여기 있던 마지막 절
       「글자는 «캔버스에서 줄을 더블클릭»해 고친다」
     을 «지웠다». 두 가지가 한꺼번에 걸려 있었다:
       R1 그 말이 `.prop-label`(56px 고정 · overflow:hidden)에 갇혀 실측 193px 중 56px,
          즉 «약 29%»만 읽혔다. (`.prop-label--auto` 로 풀 수도 있었다 — css/editor-props.css 의
          그 클래스 주석이 정확히 이 사고를 적어 뒀다.)
       R5 그 말은 「캔버스를 클릭하라」를 말하는 «세 조각» 중 ⑶ 이었다.
     ⇒ 폭을 넓혀 «세 번째 조각을 또렷하게» 만드는 대신, 줄바 한 문장
       (「칸을 한 번 더 누르면 줄 편집 · 두 번 누르면 글자 편집」)에 흡수시켰다.
       ★그래서 R1 은 «따로 남지 않는다» — R5 에 흡수됐다.
     ⚠️거래 — 그 한 문장은 «칸/줄을 아직 안 고른» 상태에서만 뜬다. 줄을 고른 뒤에는
       「더블클릭하면 글자를 고친다」가 화면에 없다. 줄바 절에 넣으면 G2 ⑵(줄바가 더 밀리면
       안 된다)가 빨개져서 그 자리에는 못 둔다 — 자리가 필요하면 별건으로 발주해야 한다. */

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  /* ── 비율 배선 — «change» 시점에만 커밋(blur/Enter) ── */
  /* ⚠️updateGridBlock 을 매 입력마다 부르지 않는다 — 성공하면 showGridProperties 를 다시 불러
   *   패널을 통째로 새로 그린다. 입력 중(각 keystroke)에 재호출하면 포커스가 든 input DOM 이
   *   교체돼 타이핑이 끊긴다. (전에 있던 gap 슬라이더도 같은 이유로 dataset 직접 쓰기를 택했었다 —
   *   그 슬라이더는 2026-09-05 에 제거됐다.) 여기서도 «change»(blur/Enter) 시점에만 dataset 을
   *   커밋하고 패널은 다시 그리지 않는다.
   *   (검증은 여기서 한다 — 컬럼 2~4개, width 는 양수) */
  const _commitCols = (next) => {
    /* ★상한은 grid-block.js 의 클램프와 «같은 값»이어야 한다 — MIN_COLS/MAX_COLS 상수를 import 해서
     * «같은 값»을 강제한다(하드코딩 2건 반복 금지). P0 에서 grid-block.js 세 자리(렌더/생성/검증)를
     * 4로 올리면서 «여기 하나»를 놓쳐 4열 그리드 비율 입력이 조용히 무시됐던 사고(2026-09-04
     * fix(grid-p0) 1abfea2)가 있었다 — 이 레포의 고질(열거 자리가 흩어져 있어 한 곳만 고치면
     * «절반만» 고쳐진다)이라 P1에서 아예 상수 import 로 재발을 막는다. */
    if (!Array.isArray(next) || next.length < MIN_COLS || next.length > MAX_COLS) return false;
    next.forEach(c => { const n = Number(c.width); c.width = Number.isFinite(n) && n > 0 ? n : 1; });
    block.dataset.cols = JSON.stringify(next);
    window.renderGridBlock?.(block);
    return true;
  };
  /* ── 4×4 그리드 피커 — 가로×세로 칸 수 변경 (현빈 발주 ①) ─────────────────
   * ★2026-09-04 P1: maxRows 해제 — 이제 진짜 4×4(행 축이 생겼다).
   * 줄일 때 잘린 칸/행의 내용은 pushHistory 로 undo 복원(패널 힌트에도 적어뒀다).
   *
   * ⚠️2026-09-05 정정: 여기 「카드블럭과 «같은» UI 를 쓴다(공용 buildGridPicker)」라고 적혀
   *   있었는데 «거짓» 이었다(적대검수). `_helpers.js` 의 buildGridPicker 를 부르는 곳은
   *   이 파일 «하나» 뿐이고, 카드·월계수·캔버스(prop-simple-card.js · prop-laurel.js ·
   *   prop-canvas.js)는 피커를 통째로 복붙해 각자 갖고 있다.
   *   ⇒ 여기 고친 것이 그쪽에 «안 간다». 피커 동작을 바꿀 땐 그 세 곳을 따로 봐야 한다.
   *   (공용화는 별건 — 지금 묶으면 세 블록의 UX 를 동시에 바꾸는 셈이라 발주가 필요하다.) */
  const _pick = (nCols, nRows) => {
      /* ★G15(2026-10-04) — 몸통(데이터 바꾸기·렌더·자동저장·pushHistory)은 grid-block.js gridResizeTo 로 옮겼다.
         캔버스 ＋ 가 «같은 함수»를 지나게 하려고다(⛔두 벌이 되면 피커 결과 ≠ ＋ 결과로 따로 늙는다). */
      if (!gridResizeTo(block, nCols, nRows)) return false;   // ★② — 거절 = false(열/행 칸이 값 되돌림)
      /* ★거터를 «명시적으로» 걷고 다시 세운다.
       * showGridProperties 끝에도 showGridGutters 가 있지만 피커 경로에서는 그것만으로 안 따라온다 —
       * 실측: 2x1 → 3x3 으로 바꿔도 거터가 col 1개 그대로였다(2초 뒤에도).
       * 격자 «수»가 바뀌는 건 이 경로뿐이라 여기서 한 번 정리한다. */
      hideGridGutters();
      /* ★자기재귀 — 현재 «줄 주소»를 같이 넘긴다. 안 넘기면 조작마다 선택이 첫 줄로 튄다
         (손으로 눌러 보기 전엔 안 보이는 자리 — tests/dom/grid-typo.dom.spec.js D5 가 검사). */
      showGridProperties(block, _curAddr);
      showGridGutters(block);                   // 패널 재생성(칸/행 수가 바뀌면 섹션도 바뀐다)
      return true;
  };   // ★② D7 — 피커·열/행 두 칸이 같은 콜백
  buildGridPicker(
    document.getElementById('grd-grid-picker'),
    null,   /* ★② D7 — 머리 값 글 걷음(열/행 두 칸이 지금 값) · hover 미리보기 = 칸 칠하기로만(_helpers 손 0) */
    _pick,
    /* ★cur — 「지금 몇 칸인가」를 피커가 «펼치자마자» 그림으로 말하게 한다(2026-09-25).
       절이 기본 접힘이 되면서, 펼친 사람이 맨 먼저 묻는 것이 이것이 됐다.
       ⛔hover 하기 전엔 한 칸도 안 칠해지던 것이 옛 동작이다 — _helpers.js 가 까닭을 적어 뒀다. */
    { max: MAX_COLS, maxRows: MAX_ROWS, minCols: MIN_COLS, minRows: MIN_ROWS,
      cur: { cols: cols.length, rows: rows.length } }
  );
  /* ⛔접이식 배선은 innerHTML 이 선 «뒤»라야 한다(getElementById 가 그때 산다).
     칸 꾸미기·줄 꾸미기와 «같은 부품»이다 — 키만 'size' 로 다르다. */
  /* ★T12 «독립 칼럼으로 펴기» 배선 — 피커와 «같은 뒷정리»(거터 걷기 · 패널 재생성)를 쓴다.
   *   ⛔pushHistory 는 여기서 안 부른다 — 몸통(gridCollapseToColumns)이 «변경 전»에 부른다(gridResizeTo 와 같은 규약).
   *   ★거절되면(한도 초과 · 이미 1행) «아무 것도 안 바뀜» 다 — 그 글을 그대로 보여 준다(⛔「실패」만 알리지 마라). */
  document.getElementById('grd-flatten-cols')?.addEventListener('click', () => {
    const res = gridCollapseToColumns(block);
    if (!res.ok) { window.showToast?.(res.message) || console.warn('[grid] flatten rejected —', res.message); return; }
    console.info('[grid] flatten → columns:', res.notice.message);
    hideGridGutters();
    showGridProperties(block, _curAddr);
    showGridGutters(block);
  });
  _grdWireFold(block, 'size', 'grd-size-toggle', 'grd-size-body', true);   // ★② U11 처음 펼침
  /* ★② D7 — 열/행 두 칸: 범위 자름 → _pick(피커와 같은 길 · 이력 = gridResizeTo 안) · 거절·빈 값 = 지금 값으로 되돌림 */
  [['grd-cols-number', MIN_COLS, MAX_COLS, cols.length, (v) => _pick(v, rows.length)], ['grd-rows-number', MIN_ROWS, MAX_ROWS, rows.length, (v) => _pick(cols.length, v)]].forEach(([id, lo, hi, now, go]) => {
    const inp = document.getElementById(id); if (!inp) return;
    inp.addEventListener('change', () => { const n = Math.round(Number(inp.value)); if (inp.value === '' || !Number.isFinite(n)) { inp.value = now; return; }
      const v = Math.min(hi, Math.max(lo, n)); inp.value = v; if (v !== now && go(v) === false) inp.value = now; });
  });
  document.getElementById('grd-nest-outer-btn')?.addEventListener('click', () => grdSelectOuterLine(block));   // ★1109t1A1
  if (_nestHit && !_nestHit.np.includes('/')) {   // ★1109t1A2 — 중첩 열에 줄 추가: 같은 select 배선, 주인만 그 열
    const ci = Number(_nestHit.np.split('.')[0]);
    _grdWireLineBar(block, _curAddr, _grdNestColHost(block, _nestHit.r, _nestHit.c, _nestHit.li, ci));   // ★TWOCELL-ROW-DELETE — 줄 추가 select + [줄 복사]·[줄 삭제] 한 배선(안에서 _grdWireKindSelects 를 부른다)
    const NS = { ..._grdGridHost(block), resolveAny: (a) => _grdResolveNestAddr(block, a) };   // 줄 꾸미기·Image 절 = 바깥 줄과 같은 절 · gridPreviewLine 이 np 로 그 줄에 쓴다(T-220)
    _grdWireLineSection(block, _curAddr, NS);
    _grdWireImageSection(block, _curAddr, NS);
    /* ★D2ⓐ — 열 세로 정렬: 그 duo 줄의 cols[ci].valign 하나만 바꿔 바깥 줄 통째 한 문(⌘Z 한 번 · 줄 삭제·복사와 같은 길). */
    propPanel.querySelectorAll('#grd-nest-valign-group [data-nva]').forEach((btn) => btn.addEventListener('click', () => {
      const G = _grdGridHost(block), { r, c, li } = _nestHit;
      let outer; try { outer = JSON.parse(JSON.stringify(G.getLines(r, c))); } catch (_) { return; }
      const col = outer?.[li]?.cols?.[ci];
      if (!col || col.valign === btn.dataset.nva) return;
      col.valign = btn.dataset.nva;
      const res = G.commitLines(r, c, outer);
      if (res && res.ok === false) { _grdToastCellFail(res); return; }
      showGridProperties(block, _curAddr);   // 같은 줄 그대로
    }));
  }
  _grdWireFold(block, 'rowh', 'grd-rowh-toggle', 'grd-rowh-body');   // t2-06

  const ratioInput = document.getElementById('grd-col-ratio');
  const _applyRatioInput = (raw) => {
    const cur = JSON.parse(block.dataset.cols || '[]');
    if (!cur.length) return;
    const parts = parseRatio(raw, cur.length);   // prop-table.js 와 공유 — 부족 1 패딩·초과 자름
    parts.forEach((w, i) => { if (cur[i]) cur[i].width = w; });
    _commitCols(cur);
    if (ratioInput) ratioInput.value = parts.join(':');   // 정규화 결과로 되씀(테이블과 동일 패턴)
    syncRatioReset(ratioReset, parts);
  };
  const ratioReset = document.getElementById('grd-col-ratio-reset');
  syncRatioReset(ratioReset, JSON.parse(block.dataset.cols || '[]').map((c) => c.width));   // RR-1·5 그릴 때 · ⌘Z = 패널 다시 그림
  ratioInput?.addEventListener('change', e => {
    /* ★pushHistory 는 변경 «전»에. 뒤에 부르면 스냅샷이 «이미 바뀐 상태»라
     * 피커→비율 순서에서 undo 가 두 단계를 한꺼번에 되돌린다(적대검수 지적).
     * 이 레포엔 moveSection 에 같은 버그가 실재한다 — 새 코드에서 복제하지 않는다. */
    const raw = e.target.value;
    const cur = JSON.parse(block.dataset.cols || '[]');
    if (raw.trim() && !parseRatioStrict(raw, cur.length)) {   // 거절 — 값·이력 그대로(현빈 결정 11-03)
      noticeRatioRejected(raw, cur.length);
      e.target.value = cur.map(c => c.width).join(':');
      return;
    }
    window.pushHistory?.();
    _applyRatioInput(raw);
    window.pushHistory?.();   // GRID-RATIO-HISTORY-LAZY-01 — 뒤 끝도 찍음(우측 패널 push-after 규약 · js/CLAUDE.md 히스토리 규약) · 앞 찍음만이면 꼭대기와 같아 버려지고 넣은 값은 ⌘Z 때에야 쌓였다 · 앞은 그대로(앞 편집이 안 찍었을 때 두 단계 합침 막음)
    window.scheduleAutoSave?.();
  });
  ratioReset?.addEventListener('click', () => {
    if (ratioReset.getAttribute('aria-disabled') === 'true') return;   // 이미 기본 = 무반응 · 이력 0
    const cur = JSON.parse(block.dataset.cols || '[]');
    const equal = Array(cur.length).fill(1).join(':');
    window.pushHistory?.();                     // ★변경 «전»에(위와 같은 이유)
    _applyRatioInput(equal);
    window.pushHistory?.();   // GRID-RATIO-HISTORY-LAZY-01 — 위와 같은 까닭(뒤 끝)
    window.scheduleAutoSave?.();
  });

  /* ── 열 간격 / 행 간격 슬라이더 — 공용 bindSlider(_helpers.js) 재사용(prop-frame.js:512 선례).
   * ⛔showGridProperties 를 재호출하지 않는다 — 그러면 매 드래그 프레임마다 패널을 통째로
   *   다시 그려 포커스가 든 input 이 교체되고 타이핑/드래그가 끊긴다(색 피커·비율 입력과 같은 함정).
   * ★dataset.gap(레거시 균일값)은 여기서 손대지 않는다 — 패널 슬라이더 조작은 rowGap/colGap 만
   *   갱신한다(현빈 확정 정책: API 의 gap 호출만 양축 동시 갱신, 패널은 축별). */
  /* ★표준 Layout L3 — 옛 bindSlider 두 쌍 자리(슬라이더 걷음) · 같은 쓰기 · 부품 배선(input = 범위 안이면 바로 · change = 잘라 + 이력·저장 한 번 · 빈 칸 = 되돌림 · 라벨 끌기) · 축마다 제 하한(음수 겹치기) */
  const _gapAxis = (numberId, key, min) => document.getElementById(numberId) && { numberId, min, max: GRID_GAP_MAX, apply: (v) => {
    block.dataset[key] = String(v);
    window.renderGridBlock?.(block);
    window._grdSyncLineMark?.(block, grdGetActiveLine(block));
  } };
  wireLayoutSection({ w: _gapAxis('grd-col-gap-number', 'colGap', GRID_COL_GAP_MIN), h: _gapAxis('grd-row-gap-number', 'rowGap', GRID_ROW_GAP_MIN) });
  /* G19 「블럭 간격」 — 그릇 겉모습만 바꾼다(그리드 재렌더 불필요) · 표준 Layout L4 블럭 슬롯 숫자(옛 bindSlider 자리) */
  wireLayoutSection({ w: { numberId: 'grd-child-gap-number', min: window.GRID_CHILD_GAP_MIN ?? 0, max: window.GRID_CHILD_GAP_MAX ?? 80, step: window.GRID_CHILD_GAP_STEP ?? 2,
    apply: (v) => { block.dataset.childGap = String(v); window.applyGridChildGap?.(block); } } });
  wireAppearanceSection({ op: { numberId: 'grd-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // A4 Opacity — 계약(갈래 E) 없으면 그리기 0
  /* G19 「＋ 블럭 넣기 ▾」 — 고르면 바로 넣고 머리로 되돌린다(「＋ 줄 추가 ▾」와 같은 꼴). */
  const kidAdd = document.getElementById('grd-kid-add-kind');
  kidAdd?.addEventListener('change', () => {
    const kind = kidAdd.value;
    kidAdd.value = '';
    if (!kind) return;
    expandSection('layout');                 // ★U0d — 넣은 뒤 생기는 「블럭 간격」 줄은 Layout 절에 산다
    window.addGridChild?.(block, kind);
  });

  /* ── 칸 테두리 «셋» — T-172 ─────────────────────────────────────────────
   * ★굵기는 갭 슬라이더와 «같은 길»이다: dataset 직접 쓰기 + renderGridBlock.
   *   ⛔여기서 updateGridBlock 을 부르면 드래그 «매 프레임»마다 패널이 통째로 다시 그려져
   *     잡고 있던 슬라이더 DOM 이 교체된다(바로 위 갭 주석이 같은 말을 적어 뒀다).
   * ★색·꼴은 «한 번에 끝나는» 조작(change)이라 updateGridBlock 정본 길로 보낸다 —
   *   검증(색 꼴·선 꼴 명부)과 히스토리·자동저장이 그 안에 다 있다.
   * ⛔「굵기 0 이면 1px 로 켜 준다」는 «안» 넣는다 — 굵기 0 에서는 색·꼴 줄이 아예 없어서
   *   그 길이 닿지 않는다. 닿지 않는 보정을 남겨 두면 다음 사람이 「그 경우는 처리돼 있다」로
   *   읽는다(검사처럼 생긴 문장). 굵기 0 에서 켜는 손잡이는 «굵기» 하나다. */
  const _bdCommit = (fields) => _grdToastCellFail(window.updateGridBlock?.(block.id, fields));

  wireStrokePopover({ prefix: 'grd-stroke' });   // ⫶ 팝오버 열기/닫기(값 쓰기 = 아래 옛 grd-border-style change)
  const bdNumber = document.getElementById('grd-border-w-number');   // 표준 Stroke 부품 = 숫자 칸 하나(옛 슬라이더 걷음)
  if (bdNumber) {
    /* ★0 을 «넘나들 때만» 패널을 다시 그린다 — 색·꼴 줄이 나오고 들어가야 하기 때문이다.
       ⛔매 프레임 다시 그리지 않는다(드래그 중 슬라이더 DOM 이 교체돼 손이 끊긴다).
         그래서 판정은 «드래그가 끝난 뒤»(change)에 한 번만 한다. */
    const wasOn = gridCellBorder(block).width > 0;
    const _bdW = (v) => {
      block.dataset.cellBorderWidth = String(v);
      window.renderGridBlock?.(block);
      window._grdSyncLineMark?.(block, grdGetActiveLine(block));
    };
    const _clampW = (raw) => { const v = parseInt(raw, 10); return Number.isNaN(v) ? 0 : Math.min(GRID_BORDER_W_MAX, Math.max(0, v)); };
    const _reopenIfToggled = () => {
      if ((gridCellBorder(block).width > 0) !== wasOn) showGridProperties(block, _curAddr);
    };
    bdNumber.addEventListener('input', () => _bdW(_clampW(bdNumber.value)));
    bdNumber.addEventListener('change', () => {   // 옛 bindSlider 숫자 칸 change 그대로(끝 표본 · 자동저장) + 0 넘나들면 다시 그림
      bdNumber.value = _clampW(bdNumber.value); _bdW(+bdNumber.value);
      window.pushHistory?.(); window.scheduleAutoSave?.(); _reopenIfToggled();
    });
    /* 머리 ＋/− — 켬 = 지난 굵기(0 이면 1) · 끔 = 굵기 0(옛 «없음» 그대로) · 이력 한 칸 · 색·꼴 줄이 나고 들어가니 다시 그림 */
    document.getElementById('grd-stroke-on')?.addEventListener('change', (e) => {
      const last = _clampW(bdNumber.value);
      _bdW(e.target.checked ? (last > 0 ? last : 1) : 0);
      window.pushHistory?.(); window.scheduleAutoSave?.(); showGridProperties(block, _curAddr);
    });
  }

  const bdColorPick = document.getElementById('grd-border-color');
  const bdColorHex  = document.getElementById('grd-border-color-hex');
  const bdSwatch    = bdColorPick?.closest('.prop-color-swatch');
  const bdPaint = (hex) => {
    if (!bdSwatch) return;
    bdSwatch.classList.toggle('swatch-none', !hex);
    bdSwatch.style.background = hex || '';
  };
  bdColorPick?.addEventListener('input', () => bdPaint(bdColorPick.value));
  bdColorPick?.addEventListener('change', () => {
    if (bdColorHex) bdColorHex.value = bdColorPick.value.replace('#', '').toUpperCase();
    _bdCommit({ cellBorderColor: bdColorPick.value });
  });
  /* ⛔빈 칸을 «지움»으로 읽지 않는다 — 테두리를 끄는 손잡이는 «굵기 0» 하나다.
     두 자리에서 끌 수 있게 하면 「껐는데 안 꺼진다」가 생긴다(색만 비운 상태 = 기본색 선). */
  wireHexText(bdColorHex, {
    parse: (raw) => parseHex6(raw),
    format: (v) => formatHex6(v),
    getCurrent: () => swatchHex(gridCellBorder(block).color, '#d0d0d0'),
    onApply: (v) => { bdPaint(v || ''); if (v && bdColorPick) bdColorPick.value = v; },
    onCommit: (v) => { if (v) _bdCommit({ cellBorderColor: v }); },
  });

  const bdStyleSel = document.getElementById('grd-border-style');
  bdStyleSel?.addEventListener('change', () => {
    if (!GRID_BORDER_STYLES.includes(bdStyleSel.value)) return;   // ⛔모르는 꼴을 조용히 실선으로 떨구지 않는다
    _bdCommit({ cellBorderStyle: bdStyleSel.value });
  });

  /* ── ★A6 미리셋 한 줄 — 있는 키 셋을 «한 문»으로(⌘Z 한 걸음) · 이미 그 꼴이면 이력 안 쌓음 ── */
  propPanel.querySelectorAll('[data-stroke-preset]').forEach(btn => btn.addEventListener('click', () => {
    if (btn.disabled || btn.getAttribute('aria-pressed') === 'true') return;
    _bdCommit(_grdStrokePresetFields(btn.dataset.strokePreset, gridCellBorder(block)));
  }));
  /* ── ★1013t2F 선 자리 — 「네 변 | 구분선」 + 구분선의 [행 사이(데이터 키는 'top')][칸 사이]. 목록을 만들어 «한 문»으로(⌘Z 1회). ── */
  propPanel.querySelectorAll('[data-edges-mode]').forEach(btn => btn.addEventListener('click', () => {
    const toLines = btn.dataset.edgesMode === 'lines';
    if (!!gridCellBorder(block).edges === toLines) return;   // 이미 그 모드 — 히스토리를 안 쌓는다
    _bdCommit({ cellBorderEdges: toLines ? GRID_BORDER_EDGES.join(',') : null });
  }));
  propPanel.querySelectorAll('[data-edge]').forEach(btn => btn.addEventListener('click', () => {
    if (btn.disabled) return;
    const cur = gridCellBorder(block).edges || [];
    const e = btn.dataset.edge;
    const list = GRID_BORDER_EDGES.filter(k => (k === e ? !cur.includes(k) : cur.includes(k)));
    _bdCommit({ cellBorderEdges: list.length ? list.join(',') : 'none' });
  }));
  /* ── ★1013t2F 인포그래픽 레이아웃 프리셋 — window.applyIfgPreset(그 모듈이 updateGridBlock 한 문으로 보낸다). ── */
  propPanel.querySelector('#grd-ifg-preset')?.addEventListener('change', (ev) => {   // 115 — 프리셋 = 라벨 + 드롭다운(키 ifgPreset 무변)
    if (ev.target.value === block.dataset.ifgPreset) return;
    _grdToastCellFail(window.applyIfgPreset?.(block, ev.target.value));
    if (ev.target.isConnected && block.dataset.ifgPreset) ev.target.value = block.dataset.ifgPreset;   // 거절되면 지금 값으로 되돌림
  });
  /* t13C-07 「아이콘 크기」 — 원 안 그림 배율(%) · 원 지름은 그대로. 확정(change) 한 번 = ⌘Z 한 번(updateGridBlock 한 문). */
  propPanel.querySelector('#grd-ifg-icon-scale')?.addEventListener('change', (ev) => {
    _grdToastCellFail(window.applyIfgIconScale?.(block, ev.target.value));
  });

  /* 세로 정렬 — «블록 통째»(block.dataset.valign). 렌더러는 pick('valign') 가 있으면 그것을 먼저
     쓰므로(_GRID_VALIGN[pick('valign')] || blockValign), 칸/열 오버라이드가 남아 있으면 이 단추가
     그 칸에서만 «조용히 죽는다».
     ★짝 검사 — 이 커밋이 칸 단위 세로정렬 손잡이(위 칸 꾸미기 절)를 새로 냈다. 그 손잡이가 만드는
       오버라이드를 여기서 안 걷으면 «내가 방금 만든» 사각지대가 된다. 가로 정렬과 같은 대우. */
  propPanel.querySelectorAll('[data-va]').forEach(btn => btn.addEventListener('click', () => {
    block.dataset.valign = btn.dataset.va;
    try {
      const c = JSON.parse(block.dataset.cols || '[]');
      if (Array.isArray(c) && c.length) {
        c.forEach(col => { if (col && typeof col === 'object') delete col.valign; });
        block.dataset.cols = JSON.stringify(c);
      }
    } catch (_) {}
    _grdStripCellOverride(block, 'valign');
    window.renderGridBlock?.(block);
    window.pushHistory?.(); window.scheduleAutoSave?.();
    showGridProperties(block, _curAddr);        // ★줄 선택 유지 (D5)
  }));

  // 가로 정렬 — 컬럼 단위(col.align)로 일괄 적용.
  // ★라인의 line.align 은 렌더러에서 col.align 을 «가린다»(_gridLineHtml: line.align || colAlign).
  //   실제 저장본 실측(147줄 중 17줄)에서 그 라인들만 안 움직여 «절반만 먹는» 정렬이 된다 →
  //   컬럼 레벨 일괄 지시일 때는 라인 오버라이드를 걷어내 컬럼을 단일 진실원으로 만든다(undo 가능).
  // ★★2026-09-23 — 그 약속이 «행 축이 생기면서» 깨져 있었다. 이 핸들러는 dataset.cols(=행 0)만
  //   읽고 dataset.cells(행 1~)를 «한 번도» 안 읽었다. 실클릭 실측(3×3, 1행 칸에 align:'center'):
  //     after 00:right 01:right 02:right   ← 1행만
  //           10:center 11:center 12:center ← 2~4행은 그대로
  //   ⚠️피커로만 만든 그리드(칸에 align 키가 아예 없음)는 9칸이 다 먹어서 «안 보인다» —
  //     칸/줄에 값이 «있을 때»만 갈라진다 ⇒ AI·MCP 가 만든 그리드를 사람이 패널로 고치는 길에서만
  //     터진다. 이 제품이 실제로 도는 길이 그 길이다.
  //   ⇒ 아래 행 칸의 오버라이드도 «걷어낸다»(값을 박지 않는다 — 렌더러 폴백 pick(cell??col)이
  //     걷어내는 것만으로 컬럼을 단일 진실원으로 만든다. 저장본도 덜 부푼다).
  propPanel.querySelectorAll('[data-ha]').forEach(btn => btn.addEventListener('click', () => {
    try {
      const c = JSON.parse(block.dataset.cols || '[]');
      if (!Array.isArray(c) || !c.length) return;
      c.forEach(col => {
        col.align = btn.dataset.ha;
        _grdStripLineAlign(col.lines);
      });
      block.dataset.cols = JSON.stringify(c);
      if (_grdStripCellOverride(block, 'align')) { /* dataset.cells 갱신은 그 안에서 */ }
      window.renderGridBlock?.(block);
      window.pushHistory?.(); window.scheduleAutoSave?.();
      showGridProperties(block, _curAddr);      // ★줄 선택 유지 (D5)
    } catch (_) {}
  }));

  /* ── 행 높이 — change(blur/Enter)에서만 커밋(비율 입력과 동일 원칙) ──────── */
  propPanel.querySelectorAll('.grd-row-h-item').forEach(inp => {
    inp.addEventListener('change', () => {
      const ri = parseInt(inp.dataset.ri);
      const curRows = gridRows(block);
      if (!curRows[ri]) return;
      const raw = inp.value.trim();
      /* ★⑦-A — 받은 값 = 보이는 높이 · 저장 = 그 값 − 2·cellPadY(0 하한 · ROW_H_MAX 상한). */
      const v = raw === '' ? 'auto' : Math.min(ROW_H_MAX, gridRowStoredH(block, parseInt(raw) || 0));
      curRows[ri] = { height: v };
      block.dataset.rows = JSON.stringify(curRows);
      window.renderGridBlock?.(block);
      window.pushHistory?.();
      window.scheduleAutoSave?.();
      inp.value = v === 'auto' ? '' : gridRowFullH(block, v);   // 정규화 결과(보이는 높이)로 되씀(비율 입력과 동일 패턴)
    });
  });

  // ★2026-09-04 P2: 캔버스 셀 경계 드래그 거터(overlay-handles.js) — 패널이 뜨는 자리마다
  //   같이 띄운다(클릭 선택·레이어패널 선택·updateGridBlock 후 재선택 모두 이 함수를 거친다,
  //   PLAN-gridblock.md §5). 해제는 editor.js deselectAll()의 hideGridGutters 로 일괄.
  _grdWireLineBar(block, _curAddr);
  _grdWireAllCellsSection(block, _target, _tAt);   // ★⑦ 일괄 — 블럭만 고른 상태에서만 배선된다
  _grdWireRuleSection(block);
  _grdWireOutlineSection(block, _curAddr);
  _grdWireBlockBgSection(block);             // ★G12 — 블럭만 고른 상태에서만 절이 그려진다(없으면 아무것도 안 한다)
  _grdWirePadExclude(block);                 // ★⑥ 좌우 패딩 제외(전폭) — 섹션 직속일 때만 절이 그려진다
  _grdWireCellSection(block, _curAddr);
  _grdWireImageSection(block, _curAddr);
  if (_hit) _grdWireTypo(block, _curAddr);
  _grdWireLineSection(block, _curAddr);

  showGridGutters(block);
  // ★이미지 줄 코너 리사이즈 핸들(T-C) — 「지금 선택된 이미지 줄」에만 뜬다. 다른 줄이면
  //   내부에서 스스로 hideGridImageResizeHandle() 로 정리한다(showHandlesFor 맵에 없는 이유는
  //   블록 전체가 아니라 «줄 주소» 단위 상태라 그리드 전용 경로에서만 결정할 수 있어서다).
  window.showGridImageResizeHandle?.(block);
  /* ★끄는 손잡이(T-228) — 「지금 고른 줄」에만 뜬다. 이미지 코너 핸들과 «같은 성질»이라
     같은 자리에서 부른다(블록 전체가 아니라 «줄 주소» 단위 상태다). 해제는 editor.js
     deselectAll() 의 hideGridLineGrip 으로 일괄. */
  window.showGridLineGrip?.(block);
  /* ★마커는 «맨 끝»에 다시 붙인다 — 이 함수가 불리는 모든 경로(클릭·레이어패널·MCP·
     updateGridBlock 후 재표시)에서 재렌더가 innerHTML 을 갈아끼웠을 수 있다(bn2 :22~26 과 동형). */
  /* 0.9.13 MOTION 3단계 ③ 신호등 — GIF 단추(위 sec('export') · 블럭만 고른 상태) 판정·배선(슬라이드·텍스트와 같은 단추·판정 · _helpers.js 한 벌). */
  if (!_curAddr || _target === 'block') wireAnimGifBtn(document.getElementById('open-anim-btn'), block);   // ② 대상 = 블럭이면 칸 고른 채로도
  _grdSyncLineMark(block, _curAddr);
}

window.showGridProperties = showGridProperties;
/* ★G15 — 캔버스 ＋ 로 칸 수가 바뀐 «뒤» 패널·거터를 다시 세운다(피커 콜백 꼬리와 같은 순서).
   패널이 «이 블럭»을 보고 있을 때(선택됨)만 — 다른 블럭 패널을 덮어쓰지 않는다. */
window._grdAfterResize = (block) => {
  if (!block?.classList?.contains('selected')) return;
  hideGridGutters();
  showGridProperties(block, grdGetActiveLine(block));
  showGridGutters(block);
};
// ★deprecated 별칭 — 2026-09-05 개명 이전 이름(tools/duo-align-probe·외부 CDP 스크립트 호환).
//   제거는 P1. grid-block.js 의 window.*Duo* 별칭 4개와 동반한다.
window.showDuoProperties = showGridProperties;

/* ★BT2 C2 — 줄바·줄 꾸미기·Typography 를 «주인»과 함께 빌려 주는 문(버블·챗 = js/blocks/line-host.js).
 *   ⛔그리드 자신은 이 문을 안 쓴다(위에서 직접 부른다). 함수는 «같은 것»이다 — 복사본이 아니다. */
export const grdLineUi = {
  gridHost: _grdGridHost,
  lineBarHtml: _grdLineBarHtml, wireLineBar: _grdWireLineBar,
  lineSectionHtml: _grdLineSectionHtml, wireLineSection: _grdWireLineSection,
  typoSectionsHtml: _grdTypoSectionsHtml, wireTypo: _grdWireTypo,
  addKindSelectHtml: _grdAddKindSelectHtml, summaryText: _grdSummaryText,
  /* ★1013t1B2 C4 — 이미지 절(주인을 받는다) · 아이콘 SVG → data URI(K 단축키·피커 «한 벌»). */
  imageSectionHtml: _grdImageSectionHtml, wireImageSection: _grdWireImageSection, svgToDataUri: _grdSvgToDataUri,
};
if (typeof window !== 'undefined') window.grdLineUi = grdLineUi;

/* ═══ ★t6-04㉡ 「칸 사이 간격…」 입력 팝오버 — block-factory.js 우클릭 항목(#bcm-grid-nested-gap)이 부른다 ═══
 * 까닭·꼴·문은 그 항목 머리말. 여기 사는 까닭 = 그리드 숫자칸이 사는 파일(숫자칸 규약 센서스 N9 의 선언 파일). */
export function grdOpenNestGapPopover(block, nest) {
  if (!block || !nest) return;
  let model; try { model = getGridModel(block); } catch (_) { return; }
  const line = model.cells?.[nest.r]?.[nest.c]?.lines?.[nest.li];
  if (!line || line.type !== GRID_NESTED_LINE_TYPE) return;
  const cur = gridNumOr(line.gap, GRID_NESTED_GAP.missing);   // ← 그리는 쪽과 «같은 함수»(⛔`|| 24` 는 0 을 삼킨다 · t6-04b)
  const pop = document.createElement('div');
  pop.className = 'section-memo-popover';
  pop.innerHTML = `
    <div class="smp-head">
      <span class="smp-title">칸 사이 간격</span>
      <button class="smp-close" type="button" title="닫기 (Esc)">✕</button>
    </div>
    <div class="prop-row" style="margin:0;">
      <span class="prop-label">간격(px)</span>
      <input type="number" class="prop-number" id="grd-nest-gap-input" min="0" max="${GRID_GAP_MAX}" step="1" value="${cur}" data-empty="restore">
    </div>
    <div class="smp-foot"><span class="smp-status">Enter 로 적용 · 0 ~ ${GRID_GAP_MAX}</span></div>`;
  const backdrop = document.createElement('div');
  backdrop.className = 'section-memo-backdrop';
  backdrop.appendChild(pop);
  document.body.appendChild(backdrop);
  const input = pop.querySelector('#grd-nest-gap-input');
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    document.removeEventListener('keydown', onKey, true);
    /* ★범위·빈 칸은 «숫자칸 규약» 한 자리(prop-number-commit-guard.js)가 한다 — 칸의 min/max · data-empty="restore".
     *  ⛔여기서 Math.min/max 로 또 자르지 않는다(t6-04b ⑶ · 사본 금지). 바깥 클릭으로 닫을 때도 규약을 지나가게 blur 먼저.
     *  남는 범위 밖(규약을 안 지난 길)은 모델 문(_gridValueViolations)이 거절한다. */
    if (document.activeElement === input) input.blur();
    const raw = String(input.value).trim();
    const v = !raw ? cur : Math.round(Number(raw));
    if (Number.isFinite(v) && v !== cur) {
      const res = window.updateGridBlock?.(block.id, { patchCell: { r: nest.r, c: nest.c, lineIndex: nest.li, gap: v } });
      grdToastImgFail(res);
      window.scheduleAutoSave?.();
    }
    backdrop.classList.remove('open');
    setTimeout(() => backdrop.remove(), 220);   // ← 메모와 같은 꼴(CSS 200ms 전환 뒤 걷기)
  };
  const onKey = (ev) => {
    if (ev.key === 'Escape' || ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); close(); }
  };
  pop.querySelector('.smp-close').addEventListener('click', (ev) => { ev.stopPropagation(); close(); });
  pop.addEventListener('mousedown', (ev) => ev.stopPropagation());
  backdrop.addEventListener('mousedown', (ev) => { if (ev.target === backdrop) close(); });
  document.addEventListener('keydown', onKey, true);
  requestAnimationFrame(() => { backdrop.classList.add('open'); input.focus(); input.select(); });
}
