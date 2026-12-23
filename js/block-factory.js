import './block-flip.js';     // side-effect import — window.applyFlip/toggleFlip 를 블럭 렌더러(스티커·아이콘·모달·목업·줌)보다 먼저(Q17 반전)
import { AI_FILL_ICON_SVG } from './ai-section-fill.js';   // #436 AI 단추 아이콘 한 벌
import './graph-limits.js';   // side-effect import — window.GRAPH_LIMITS 를 «이 모듈보다 먼저» 싣는다(하네스·앱 같은 길, 로드 순서 의존 없음)
import { syncFrameBgVars, frameBgSize, syncFrameBgRepeat } from './frame-bg.js';   /* ★프레임 배경 ★먹이는 한 자리(2026-10-10 ③) */
import { state, propPanel } from './globals.js';
import {
  genId,
  showNoSelectionHint,
  showToast,
  insertAfterSelected,
  insertAfterSelectedAsSibling,
  frameSelectedAsObject,
  getSectionAlign,
  makeLabelItem,
  renderGraph,
  GRAPH_DEFAULT_ITEMS,
  applyDividerStyle,
  ASSET_PRESETS,
} from './drag-utils.js';
import {
  bindBlock,
  bindEmptyRow,
  bindGroupDrag,
  bindSectionDrag,
  bindSectionDropZone,
} from './drag-drop.js';
import { frameAlignOffset, cascadeIfOccupied, applyFrameTransform,
         newTextAlignInFrame, frameVisibleSize, clampLeftIntoFrame, framePadding, innerFullWidth,
         growFrameToFitChildren, applyFrameHAlignToChild, fitContentWidthPx, applyFrameRotationMargin } from './frame-geometry.js';
import { getGridModel, gridPreviewLine, GRID_NESTED_LINE_TYPE, GRID_NESTED_GAP, GRID_IMG_CIRCLE_D } from './blocks/grid-block.js';
import { grdAddLine, grdToastImgFail, grdImageFileOk, grdOpenNestGapPopover } from './props/prop-grid.js';
import { GRID_CIRCLE_ICON_INNER, GRID_CIRCLE_ICON_STROKE_WIDTH } from './blocks/grid-circle-icon.js';
import { disableCollab } from './blocks/logo-collab.js';   // 0916 44행 assetToKind(small) — 패널 프리셋과 같게 콜라보 먼저 끔
import { isImageMemoHost, getImageMemo, setImageMemo, openImageMemoEditor } from './image-memo.js';
import { isShapeFrame, shapeFrameOf, resolveInsertFrame, topLevelBlocksOf, isEmptyShell } from './shape-frame.js';
import { ellipseInnerSVG, ellipseViewBox, ellipseFilterId } from './shape-ellipse.js';   /* 1013t2A1 원 N개·개별 색·이너 그림자 */

/* ═══════════════════════════════════
   BLOCK FACTORY — make* / add* / addSection
═══════════════════════════════════ */

/* ── 오버레이 삽입 헬퍼 ── */
function getSelectedOverlay() {
  const ab = document.querySelector('.asset-block.selected[data-overlay="true"]');
  if (ab) return ab.querySelector('.asset-overlay');
  // overlay-tb 클릭 시 asset-block 선택이 해제되므로 selected overlay-tb 부모도 확인
  const overlayTb = document.querySelector('.overlay-tb.selected');
  if (overlayTb) {
    const parentAb = overlayTb.closest('.asset-block[data-overlay="true"]');
    return parentAb ? parentAb.querySelector('.asset-overlay') : null;
  }
  return null;
}

function insertIntoOverlay(overlay, el) {
  const sel = overlay.querySelector('.row.row-active')
    || overlay.querySelector('.text-block.selected, .gap-block.selected, .overlay-tb.selected, .label-group-block.selected');
  if (sel) {
    const ref = sel.classList.contains('row') ? sel : (sel.closest('.row') || sel);
    ref.after(el);
  } else {
    overlay.appendChild(el);
  }
}

function getOverlayAlign(overlay) {
  const firstContent = overlay.querySelector('.overlay-tb [class^="tb-"]');
  if (firstContent?.style.textAlign) return firstContent.style.textAlign;
  const firstLabel = overlay.querySelector('.overlay-tb');
  if (firstLabel?.style.textAlign) return firstLabel.style.textAlign;
  return null;
}


function makeTextBlock(type, opts = {}) {
  type = type || 'body';
  const classMap  = { h1:'tb-h1', h2:'tb-h2', h3:'tb-h3', body:'tb-body', caption:'tb-caption', label:'tb-label', bullet:'tb-bullet' };
  const dataType  = (type==='h1'||type==='h2'||type==='h3') ? 'heading' : type;
  const placeholder = { h1:'제목을 입력하세요', h2:'소제목을 입력하세요', h3:'소항목을 입력하세요', body:'본문 내용을 입력하세요.', caption:'캡션을 입력하세요', label:'Label', bullet:'항목을 입력하세요' };

  const tb = document.createElement('div');
  tb.className = 'text-block'; tb.dataset.type = dataType;
  tb.id = genId('tb');
  const phText = placeholder[type];

  // blank 모드: placeholder 문구 없는 "의도적 빈 줄" 블록.
  // data-placeholder는 유지(실제 글자 입력 시 승격 후 다시 비우면 placeholder 복원 대비),
  // data-is-placeholder는 두지 않고 data-blank='true'로 표시한다.
  if (opts.blank) {
    if (type === 'bullet') {
      tb.innerHTML = `
    <ul class="${classMap[type]}" contenteditable="false" style="font-family:'Pretendard', sans-serif" data-placeholder="${phText}" data-blank="true"><li><br></li></ul>`;
    } else {
      tb.innerHTML = `
    <div class="${classMap[type]}" contenteditable="false" style="font-family:'Pretendard', sans-serif" data-placeholder="${phText}" data-blank="true"><br></div>`;
    }
    tb.dataset.blank = 'true';
    return { block: tb };
  }

  if (type === 'bullet') {
    // bullet 변형: <ul class="tb-bullet"><li>...</li></ul>
    // ul 자체에 contenteditable 부여 → 엔터 시 브라우저 기본 동작으로 새 <li> 자동 생성
    tb.innerHTML = `
    <ul class="${classMap[type]}" contenteditable="false" style="font-family:'Pretendard', sans-serif" data-placeholder="${phText}" data-is-placeholder="true"><li>${phText}</li></ul>`;
  } else {
    tb.innerHTML = `
    <div class="${classMap[type]}" contenteditable="false" style="font-family:'Pretendard', sans-serif" data-placeholder="${phText}" data-is-placeholder="true">${phText}</div>`;
  }

  return { block: tb };
}

/* 텍스트 블록 전용 frame wrapper — width:100%, 자동 높이, 선택 투명 */
function _makeTextFrame() {
  const ss = document.createElement('div');
  ss.className = 'frame-block';
  ss.id = genId('ss');
  ss.dataset.textFrame = 'true';
  ss.dataset.bg = 'transparent';
  ss.style.cssText = 'background:transparent;width:100%;box-sizing:border-box;';
  return ss;
}

/* ═══ ★M1 R6 — 「줄 글자 꼴」 (2026-10-04, 지디 조건: 프레임화 «뒤» 더한 줄이 모달 본문과 다르면 안 된다) ═══════
 *  프레임 `data-row-text-style` = JSON {ce:{contentEl style}, tb:{text-block style}} — 지금은 모달 프레임화(js/blocks/modal-frameify.js)만 심는다.
 *  ★CSS 상속으로는 안 된다: `.text-block .tb-body{font-size:36px;line-height:1.6;color:var(--preset-body-color)}` 클래스 규칙이
 *    부모에서 물려받은 값을 이기고, makeTextBlock 은 font-family 를 인라인으로 박는다 ⇒ 새 줄에 «직접» 칠해야 한다.
 *  ★본문 줄(프레임화가 만든 것)과 새 줄이 «같은 함수»로 칠해진다 ⇒ 둘의 꼴이 구성상 같다(두 벌 금지).
 *  ⚠️키는 «허용 목록»만 — 저장본(손으로 고친 JSON)이 아무 속성이나 밀어 넣지 못하게. 값은 style API 로만 쓴다.
 *  ⚠️본문(body) 줄에만 — 제목(h1~h3)·캡션·라벨을 넣으면 그건 «다른 줄»을 고른 것이라 본문 꼴을 덮지 않는다. */
const _ROW_TEXT_CE_KEYS = ['fontSize', 'lineHeight', 'color', 'fontFamily', 'fontWeight', 'letterSpacing', 'fontStyle',
  'textDecoration', 'textAlign', 'whiteSpace', 'wordBreak', 'overflowWrap'];
const _ROW_TEXT_TB_KEYS = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'backgroundColor'];
function applyRowTextStyle(block, style) {
  if (!block || !style || typeof style !== 'object') return false;
  const ce = block.querySelector('[class^="tb-"]');
  if (!ce) return false;
  for (const k of _ROW_TEXT_CE_KEYS) { const v = style.ce?.[k]; if (typeof v === 'string' && v.length <= 200) ce.style[k] = v; }
  if (typeof style.ce?.fontFamily === 'string' && style.ce.fontFamily) ce.dataset.rawFont = style.ce.fontFamily;   // 텍스트 패널이 «현재 글꼴»로 읽는 칸
  for (const k of _ROW_TEXT_TB_KEYS) { const v = style.tb?.[k]; if (typeof v === 'string' && v.length <= 64) block.style[k] = v; }
  return true;
}
/** 흐름 프레임에 새 «본문» 줄을 넣을 때 — 프레임에 심긴 줄 꼴이 있으면 칠한다. 칠했으면 true. */
function applyFrameRowTextStyle(frame, block, type) {
  if ((type || 'body') !== 'body' || !frame?.dataset?.rowTextStyle) return false;
  let s;
  try { s = JSON.parse(frame.dataset.rowTextStyle); } catch (_) { return false; }
  return applyRowTextStyle(block, s);
}

function makeAssetBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const ab = document.createElement('div');
  ab.className = 'asset-block';
  ab.id = genId('ab');
  ab.dataset.align = 'center';
  ab.dataset.overlay = 'false';
  ab.style.alignSelf = 'center';
  ab.innerHTML = `<div class="asset-overlay"></div>`;

  row.appendChild(ab);
  return { row, block: ab };
}

function makeGapBlock() {
  const gb = document.createElement('div');
  gb.className = 'gap-block'; gb.dataset.type = 'gap';
  gb.id = genId('gb');
  /* ⓓ 갭 «감수 패스»의 자동/수동 표식. 기계가 만든 갭은 «자동»이라 감수가 보정할 수 있다.
     사람이 높이를 정하는 순간 markGapManual() 이 이 도장을 뗀다(js/spacing-normalize.js). */
  gb.dataset.gapAuto = '1';
  return gb;
}

function makeIconCircleBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const icb = document.createElement('div');
  icb.className = 'icon-circle-block'; icb.dataset.type = 'icon-circle';
  icb.id = genId('icb');
  icb.dataset.size = '240';
  icb.dataset.bgColor = '#e8e8e8';
  icb.dataset.border = 'none';
  icb.innerHTML = `
    <div class="icb-circle" style="width:240px;height:240px;">
      <span class="icb-placeholder"></span>
    </div>`;

  row.appendChild(icb);
  return { row, block: icb };
}

function makeLabelGroupBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const block = document.createElement('div');
  block.className = 'label-group-block';
  block.id = genId('lg');

  block.appendChild(makeLabelItem('Tag', '#e8e8e8', '#333333', 40));
  block.appendChild(makeLabelItem('Tag', '#e8e8e8', '#333333', 40));
  block.appendChild(makeLabelItem('Tag', '#e8e8e8', '#333333', 40));

  const addBtn = document.createElement('button');
  addBtn.className = 'label-group-add-btn';
  addBtn.textContent = '+';
  addBtn.title = '라벨 추가';
  block.appendChild(addBtn);

  row.appendChild(block);
  return { row, block };
}

function makeIconTextBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const itb = document.createElement('div');
  itb.className = 'icon-text-block';
  itb.id = genId('itb');

  const iconSlot = document.createElement('div');
  iconSlot.className = 'itb-icon';
  iconSlot.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;

  const bodyEl = document.createElement('div');
  bodyEl.className = 'itb-text';
  bodyEl.setAttribute('contenteditable', 'false');
  bodyEl.textContent = '본문 내용을 입력하세요.';

  itb.appendChild(iconSlot);
  itb.appendChild(bodyEl);
  row.appendChild(itb);
  return { row, block: itb };
}

function addIconTextBlock() {
  if (_insertToFlowFrame(() => makeIconTextBlock())) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeIconTextBlock();
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  window.selectSection(sec);
}

// label-group opts 적용 (3개 삽입 경로 공용) — 색/정렬 옵션이 조용히 탈락하던 버그 픽스.
// opts: labels: (string | {text, bg?, color?})[], bg/color(그룹 기본 필 색), radius, shape, align: left|center|right
function _applyLabelGroupOpts(block, opts) {
  const groupBg    = (typeof opts.bg === 'string' && opts.bg) ? opts.bg : '#e8e8e8';
  const groupColor = (typeof opts.color === 'string' && opts.color) ? opts.color : '#333333';
  const radius     = Number.isFinite(Number(opts.radius)) ? Number(opts.radius) : 40;
  if (opts.labels && opts.labels.length > 0) {
    block.querySelectorAll('.label-item').forEach(l => l.remove());
    const addBtn = block.querySelector('.label-group-add-btn');
    opts.labels.forEach(lb => {
      const item = (lb && typeof lb === 'object')
        ? makeLabelItem(lb.text ?? '', lb.bg || groupBg, lb.color || groupColor, radius, opts.shape || 'pill')
        : makeLabelItem(lb, groupBg, groupColor, radius, opts.shape || 'pill');
      block.insertBefore(item, addBtn);
    });
  } else if (opts.bg || opts.color) {
    // labels 없이 색만 지정 → 기본 3개 Tag 필 색만 갱신
    block.querySelectorAll('.label-item').forEach(item => {
      item.dataset.bg = groupBg; item.dataset.color = groupColor;
      item.style.background = groupBg; item.style.color = groupColor;
    });
  }
  if (opts.shape) block.dataset.shape = opts.shape;
  if (opts.align === 'left' || opts.align === 'center' || opts.align === 'right') {
    block.dataset.align = opts.align;
    block.style.justifyContent = opts.align === 'left' ? 'flex-start'
      : (opts.align === 'center' ? 'center' : 'flex-end');
  }
}

/* B1(261114) — 새 라벨 블럭에 «기본 라벨 모양 변수»(좌측 Design System)를 건다. 부르는 쪽이 꼴(bg·color·shape·칸별 색)을 «직접» 준 경우는
   그 뜻이 이긴다(MCP·템플릿) — 꼴 옵션이 없을 때(툴바 추가)만. */
function _labelDefaultShape(block, opts) {
  const styled = opts && (opts.bg || opts.color || opts.shape || (Array.isArray(opts.labels) && opts.labels.some((l) => l && typeof l === 'object' && (l.bg || l.color))));
  if (!styled) window.DesignSystem?.applyDefaultLabelShape?.(block);
}
function addLabelGroupBlock(opts = {}) {
  const overlay = getSelectedOverlay();
  if (overlay) {
    window.pushHistory();
    const { row, block } = makeLabelGroupBlock();
    _applyLabelGroupOpts(block, opts);
    _labelDefaultShape(block, opts);
    insertIntoOverlay(overlay, row);
    bindBlock(block);
    window.buildLayerPanel();
    return;
  }
  if (_insertToFlowFrame(() => {
    const { row, block } = makeLabelGroupBlock();
    _applyLabelGroupOpts(block, opts);
    _labelDefaultShape(block, opts);
    return { row, block };
  })) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeLabelGroupBlock();
  _applyLabelGroupOpts(block, opts);
  _labelDefaultShape(block, opts);
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  window.selectSection(sec);
}

// 테이블 «본문» 기본 채움문구 셀 — «텍스트 블록과 같은 한 벌»을 쓴다(block-factory.js:89/92 미러).
//   ⛔헤더(th)엔 쓰지 마라 — 헤더 기본문구는 일반 텍스트로 둔다(2026-09-03 현빈 결정).
//   글자는 «들어 있고» data-is-placeholder='true' 로 표시 → CSS 가 흐리게 그리고(editor-blocks.css:900),
//   더블클릭 진입 시 전체선택되어 첫 타이핑으로 즉시 교체된다(block-drag.js 테이블 dblclick).
//   ⇒ 「지웠다가 다시 쓰는」 손맛이 사라진다. export 는 미입력 placeholder 를 숨긴다(export-image.js:241).
function _tblPhCell(tag, ph) {
  return `<${tag} style="text-align:center" data-placeholder="${ph}" data-is-placeholder="true">${ph}</${tag}>`;
}

function makeTableBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const tb = document.createElement('div');
  tb.className = 'table-block'; tb.dataset.type = 'table';
  tb.id = genId('tbl');
  tb.dataset.style = 'default';
  tb.dataset.showHeader = 'true';
  tb.dataset.cellAlign = 'center';
  // 신규 옵션 7개 기본값 (기존 테이블 사이트 호환을 위해 dataset 부재 시 default 동작은 CSS/prop 로직에서 보장)
  tb.dataset.showVLines = 'true';
  tb.dataset.showHLines = 'true';
  // ★외곽 좌우는 «신규 테이블만» 기본 OFF(2026-09-03 현빈). 저장본은 손대지 않는다:
  //   ⑴ 기존 프로젝트의 table-block 은 저장 HTML 에 data-show-outer-x="true" 가 «글자로» 박혀
  //      로드되므로 이 줄의 변경과 무관하게 켜진 채로 복원된다.
  //   ⑵ 속성이 아예 없는 초기버전 저장본도 CSS 는 [data-show-outer-x="false"] 일 때만 border 를
  //      지우므로(editor-blocks.css:772) 그대로 «켜짐»이다. 읽기 기본값(prop-table.js:252
  //      `!== 'false'`)도 건드리지 않았다 — 그래야 «부재 = 켜짐»이 유지된다.
  tb.dataset.showOuterX = 'false';
  tb.dataset.showOuterY = 'true';
  tb.dataset.outerWidth = '1';
  tb.dataset.rowH = '0';
  tb.dataset.tablePadX = '8';   // 377행 지디 (다) — 새 표 키 = 그려진 CSS .table-block 8px(칸·그림·키 한 값) · 옛 '0' 저장본 무변
  const _tblTok = (name, fallback) => {
    if (typeof getComputedStyle !== 'function') return fallback;
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  };
  tb.dataset.lineColor = _tblTok('--preset-table-line', '#cccccc');
  tb.dataset.headerBg  = _tblTok('--preset-table-header-bg', '#f0f0f0');
  tb.dataset.textColor = _tblTok('--preset-table-text', '#222222');
  tb.dataset.fontFamily = '';
  tb.style.setProperty('--tbl-outer-w', '1px');
  tb.style.setProperty('--tbl-hline-w', '1px'); // 수평선 두께 (showHLines=true 시 사용)
  tb.style.setProperty('--tbl-vline-w', '1px'); // 수직선 두께 (showVLines=true 시 사용)
  tb.style.setProperty('--tbl-line-color', tb.dataset.lineColor);
  tb.style.setProperty('--tbl-header-bg', tb.dataset.headerBg);
  tb.style.setProperty('--tbl-text-color', tb.dataset.textColor);
  // ★헤더(th)는 «일반 텍스트»로 둔다(2026-09-03 현빈 결정). 요구는 「행」이었고, 헤더에 진짜
  //   「항목」이라고 쓰려는 사용자가 있다. placeholder 로 만들면 그대로 둔 헤더가 export 에서
  //   사라진다(export-image.js:241 이 미입력 placeholder 를 visibility:hidden 처리).
  //   ⇒ placeholder 규율은 «본문(td) 첫 열»에만 적용한다.
  //   (주석을 HTML 템플릿 «안»에 두지 않는 이유: 그 주석이 그대로 저장 HTML 에 박힌다.)
  tb.innerHTML = `
    <table class="tb-table">
      <thead>
        <tr><th style="text-align:center">항목</th><th style="text-align:center">내용</th></tr>
      </thead>
      <tbody>
        ${[1,2,3,4,5,6,7].map(n => `<tr>${_tblPhCell('td','항목 ' + n)}<td style="text-align:center"></td></tr>`).join('')}
      </tbody>
    </table>`;

  row.appendChild(tb);
  return { row, block: tb };
}

// U8(BL-CDD-03/04): fontFamily·fontWeight·텍스트 스트로크 — applyTextOpts와 오버레이 분기 공용.
// fontFamily는 폰트픽커와 동일하게 dataset.rawFont 병기(CSS가 따옴표를 정규화해도 원본 보존).
// 아웃라인 전용 텍스트(고스트 넘버럴)는 color:'transparent' + strokeWidth/strokeColor 조합으로 만든다.
function _applyTextExtras(contentEl, opts) {
  if (!contentEl) return;
  if (opts.fontFamily && typeof opts.fontFamily === 'string' && opts.fontFamily.length <= 200) {
    contentEl.style.fontFamily = opts.fontFamily;
    contentEl.dataset.rawFont = opts.fontFamily;
  }
  if (opts.fontWeight !== undefined) {
    const w = String(opts.fontWeight);
    if (/^(100|200|300|400|500|600|700|800|900|bold|normal)$/.test(w)) contentEl.style.fontWeight = w;
  }
  if (opts.strokeWidth !== undefined || opts.strokeColor !== undefined) {
    const w = Number(opts.strokeWidth);
    const width = Number.isFinite(w) && w > 0 ? Math.min(20, w) : 1;
    const color = (typeof opts.strokeColor === 'string' && opts.strokeColor.length <= 64)
      ? opts.strokeColor : (contentEl.style.color || '#222222');
    contentEl.style.webkitTextStroke = `${width}px ${color}`;
    contentEl.style.paintOrder = 'stroke fill';
  }
  // bg — 특히 label(tb-label) 필 배경색 지정 경로 (토큰 기본값을 인라인으로 override).
  // 지정 색이 조용히 탈락해 흰 필로 렌더되던 케이스 방지 (2026-07-04 제니 발주)
  if (opts.bg !== undefined && typeof opts.bg === 'string' && opts.bg.length <= 64) {
    contentEl.style.backgroundColor = opts.bg;
  }
}

function applyTextOpts(block, frame, opts, type) {
  const contentEl = block.querySelector('[class^="tb-"]');
  if (opts.content && contentEl) {
    contentEl.style.whiteSpace = 'pre-wrap';
    // opts.html이면 글자별 스타일 span 포함 HTML로 주입
    if (opts.html) contentEl.innerHTML = opts.content;
    else contentEl.textContent = opts.content;
    // content가 실제 텍스트이므로 placeholder 상태 해제
    delete contentEl.dataset.isPlaceholder;
  }
  if (opts.align) {
    if (type === 'label') block.style.textAlign = opts.align;
    else if (contentEl) contentEl.style.textAlign = opts.align;
  }
  // textgrad-ok: 방금 만든 새 블럭 — 그라데이션이 있을 수 없다
  if (opts.color && contentEl) contentEl.style.color = opts.color;
  if (opts.fontSize && contentEl) contentEl.style.fontSize = opts.fontSize + 'px';
  _applyTextExtras(contentEl, opts);
  if (opts.paddingX !== undefined && frame) {
    frame.style.paddingLeft  = opts.paddingX + 'px';
    frame.style.paddingRight = opts.paddingX + 'px';
    frame.dataset.paddingX   = opts.paddingX;
  }
}

function addTextBlock(type, opts = {}) {
  // 오버레이가 활성화된 에셋 블록이 선택된 경우 → 오버레이에 추가
  // overlay 내부에서는 row wrapper를 로컬로 생성해 기존 구조 유지
  const overlay = getSelectedOverlay();
  if (overlay) {
    window.pushHistory();
    const { block } = makeTextBlock(type);
    block.classList.add('overlay-tb');
    const overlayAlign = opts.align || getOverlayAlign(overlay);
    if (overlayAlign) {
      const contentEl = block.querySelector('[class^="tb-"]');
      if (type === 'label') block.style.textAlign = overlayAlign;
      else if (contentEl) contentEl.style.textAlign = overlayAlign;
    }
    if (opts.content) {
      const contentEl = block.querySelector('[class^="tb-"]');
      if (contentEl) {
        contentEl.style.whiteSpace = 'pre-wrap';
        contentEl.textContent = opts.content;
        // content가 실제 텍스트이므로 placeholder 상태 해제
        delete contentEl.dataset.isPlaceholder;
      }
    }
    if (opts.color) {
      const contentEl = block.querySelector('[class^="tb-"]');
      // textgrad-ok: 방금 만든 새 블럭 — 그라데이션이 있을 수 없다
      if (contentEl) contentEl.style.color = opts.color;
    }
    if (opts.fontSize) {
      const contentEl = block.querySelector('[class^="tb-"]');
      if (contentEl) contentEl.style.fontSize = opts.fontSize + 'px';
    }
    _applyTextExtras(block.querySelector('[class^="tb-"]'), opts);
    // overlay 내 row wrapper (overlay 구조 유지용)
    const overlayRow = document.createElement('div');
    /* ★[F2 넷째 자리 · 2026-09-22] row 에 «만들 때» id 를 준다 — ⛔지우지 마라.
       안 주면 js/io/save-load.js rebindAll 의 「row ID 복원」이 `'row_' + Math.random()` 을 박는데,
       그 줄은 restoreSnapshot(⌘Z)·switchPage 가 «둘 다» 지난다 ⇒ 복원할 때마다 «다른 id» 다.
       그러면 「복원 직후 라이브 ≠ 방금 복원한 스냅샷」이 항상 참이 되고(F2),
       undo 첫머리의 ensureHistoryCheckpoint 가 «매번» 한 칸을 쌓았다가 곧바로 pos-- 하므로
       ★순증이 0 이다 — ⌘Z 를 눌러도 pos 가 제자리, 되돌리기가 «전면 무동작»이 된다.
       실측(2026-09-22, E-undo 제보 → 재현): 스텝 3동작 뒤 ⌘Z 6번 전부 pos 1→1.
       (id 를 주면 같은 걸음이 2번에 pos 0 에 닿는다.) 다른 row 팩토리 15자리는 원래 id 를 준다. */
    overlayRow.className = 'row'; overlayRow.id = genId('row'); overlayRow.dataset.layout = 'stack';
    if (opts.paddingX !== undefined) {
      overlayRow.style.paddingLeft  = opts.paddingX + 'px';
      overlayRow.style.paddingRight = opts.paddingX + 'px';
      overlayRow.dataset.paddingX   = opts.paddingX;
    }
    overlayRow.appendChild(block);
    insertIntoOverlay(overlay, overlayRow);
    bindBlock(block);
    window.buildLayerPanel();
    return;
  }

  // 활성 프레임(frame-block) 분기 — freeLayout / fullWidth 모두 처리
  // banner-preset 외곽은 컴포넌트 단위 — 직접 자식 받지 않음. drill-in한 inner만 활성 대상.
  // ★도형 래퍼는 그냥 도형 — 넣을 자리는 resolveInsertFrame 으로만 해석(0918 shape A안)
  const activeSS = resolveInsertFrame(window._activeFrame);
  if (activeSS && !activeSS.dataset.bannerPreset && _insFrameGate(activeSS)) {   // H11 — 오브젝트로 고른 프레임이면 섹션 레벨 길(다음 형제)
    /* ★아무것도 안 넣는 «지원하지 않는 프레임 타입»(자유배치도 fullWidth 도 아님)은 pushHistory «전»에 빠진다 —
       옛 판은 찍고 나서 return 해, 라이브 변경이 찍히지 않은 채였다면 화면이 안 바뀌는 ⌘Z 한 칸(먹통)이 남았다.
       아래 분기 조건과 «같은 식» — 두 벌로 갈리면 이 가드가 거짓이 된다. */
    if (activeSS.dataset.freeLayout !== 'true' && activeSS.dataset.fullWidth !== 'true') return;
    window.pushHistory();
    const { block } = makeTextBlock(type);
    const tf = _makeTextFrame();
    /* ★(a) «신규 추가» — 프레임 안에 새로 만드는 텍스트는 «글자 정렬도» 중앙(현빈 2026-09-05).
       판정은 술어 하나(newTextAlignInFrame): 호출자가 align 을 명시했으면 그게 이기고,
       자유배치 프레임이 아니면(섹션 직접·fullWidth 플로우) null 이라 «기존 그대로»다.
       ⚠️applyTextOpts «전»에 정해야 한다 — 뒤의 _clampTextFrameWidth 가 정렬을 읽어
         폭을 결정하기 때문(center → width:100%). 순서가 바뀌면 폭이 한 박자 늦는다. */
    // opts.x/y/width 명시 = 좌표를 «준» 호출(MCP·Figma 임포트) — 아래 freeLayout 분기의
    // hasAbsCoords 와 «같은 식»이다. 두 벌로 갈리지 않게 여기서 한 번 세서 술어에 넘긴다.
    const _hasAbsCoords = (opts.x !== undefined || opts.y !== undefined || opts.width !== undefined);
    const _newAlign = newTextAlignInFrame(activeSS, opts.align, _hasAbsCoords);
    const _opts = _newAlign ? { ...opts, align: _newAlign } : opts;
    window.frameGridCellTextSize?.(activeSS, block.querySelector('[class^="tb-"]'), 'tb-' + type);   // 13249 ⑨ 칸 안 넣기 = 칸 글 크기(h1 36·h2 32·h3 28·body 24) · 줄 꼴·명시 opts 가 뒤에서 이김
    applyFrameRowTextStyle(activeSS, block, type);   // ★M1 R6 — 프레임에 심긴 줄 꼴(있을 때만). «앞»에 둔다: 명시 opts(MCP 등)가 이긴다
    applyTextOpts(block, tf, _opts, type);
    tf.appendChild(block);

    if (activeSS.dataset.freeLayout === 'true') {
      // B 모드: 자유배치 프레임 — text-frame을 absolute로 추가
      // opts에 x/y/width가 있으면 절대좌표 고정, 없으면 자동 스택
      const hasAbsCoords = _hasAbsCoords;   // ★위에서 «한 번» 센 것 — 두 벌 금지
      const stackY = hasAbsCoords ? (opts.y ?? 0) : _calcFreeLayoutStackY(activeSS);
      const leftPx = hasAbsCoords ? (opts.x ?? 0) : framePadding(activeSS).l;   // F5: 안쪽 여백만큼 들여 시작
      tf.style.position = 'absolute';
      tf.style.left     = leftPx + 'px';
      tf.style.top      = stackY + 'px';
      if (hasAbsCoords) {
        tf.dataset.offsetX = leftPx;
        tf.dataset.offsetY = stackY;
      }
      activeSS.appendChild(tf);
      // width: opts.width 명시 시 우선, 아니면 콘텐츠 폭으로 클램프
      // (drop 경로 makeAbsolute / asset·icon과 동일 규칙 — 전폭 '100%' 비일관 제거)
      if (opts.width) {
        tf.style.width = opts.width + 'px';
        tf.dataset.width = String(opts.width);
      } else {
        /* ★①-나 — ★«글자 길이 폭»으로 ★넣는다(끌고 난 뒤와 ★같은 꼴).
           ★켜는 조건은 ★`!hasAbsCoords` ★하나 — ★★아래 `_placeAtFrameCenter` 가 ★자리를 ★다시 잡아 주는
           ★그 경우에만 ★폭을 ★좁힌다. ⛔좌표를 ★받은 길(MCP·Figma 임포트)은 ★자리를 ★안 고치므로
           ★폭만 좁히면 ★보이는 글자가 ★옆으로 ★튄다 ⇒ ★★한 술어로 ★묶어 ★둘이 ★갈릴 수 없게 둔다. */
        _clampTextFrameWidth(tf, activeSS, { fitWhenCentered: !hasAbsCoords });
      }
      // #2 «프레임 안 텍스트가 가운데 안 온다» — 좌표를 «안 준» 경우의 기본값을 프레임 중앙으로.
      // ★opts.x/y/width 를 명시한 경로(MCP·드롭)는 사용자가 지정한 좌표라 손대지 않는다.
      if (!hasAbsCoords) _placeAtFrameCenter(tf, activeSS);
    } else if (activeSS.dataset.fullWidth === 'true') {
      // A 모드: fullWidth 플로우 — 선택된 자손이 있으면 그것을 품은 직계 자식 다음 sibling으로 삽입
      let refChild = null;
      const selList = activeSS.querySelectorAll('.selected');
      if (selList.length) {
        let cur = selList[selList.length - 1];
        while (cur && cur.parentElement !== activeSS) cur = cur.parentElement;
        if (cur && cur.parentElement === activeSS && cur !== tf) refChild = cur;
      }
      if (refChild) activeSS.insertBefore(tf, refChild.nextSibling);
      else activeSS.appendChild(tf);
      _followFrameHAlign(activeSS, tf);   // ★E135 — T▾ fullWidth 갈래도 프레임 정렬(E122 한 벌)
    } else {
      return; // 지원하지 않는 프레임 타입
    }
    bindBlock(block);
    window.buildLayerPanel();
    return;
  }

  // 섹션에 직접 추가
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { block } = makeTextBlock(type);
  const tf = _makeTextFrame();

  // opts.align 없으면 섹션 정렬 상속
  const alignedOpts = { ...opts, align: opts.align || getSectionAlign(sec) };
  applyTextOpts(block, tf, alignedOpts, type);
  tf.appendChild(block);

  insertAfterSelected(sec, tf);
  bindBlock(block);
  window.buildLayerPanel();
  // 방금 추가한 블록을 자동 선택 + 화면 안으로 스크롤 (섹션을 다시 선택하면
  // selectSection→deselectAll로 새 블록 선택이 풀리고 스크롤도 안 일어남)
  try { window.selectBlock?.(block.id); } catch (_) {}
  tf.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 의도적 "빈 줄" 텍스트블럭을 선택 섹션/프레임에 삽입한다.
// placeholder 문구 없이 빈 상태를 유지하며(blur/load/타입변경에서 복원 skip),
// 실제 글자를 입력하면 data-blank가 해제되어 일반 텍스트블럭으로 승격된다.
// addTextBlock 패턴(overlay → activeFrame → section)을 그대로 재사용한다.
function addBlankTextBlock(type = 'body', opts = {}) {
  const o = { ...opts, blank: true };

  // 오버레이가 활성화된 에셋 블록이 선택된 경우 → 오버레이에 추가
  const overlay = getSelectedOverlay();
  if (overlay) {
    window.pushHistory();
    const { block } = makeTextBlock(type, { blank: true });
    block.classList.add('overlay-tb');
    const overlayAlign = o.align || getOverlayAlign(overlay);
    if (overlayAlign) {
      const contentEl = block.querySelector('[class^="tb-"]');
      if (type === 'label') block.style.textAlign = overlayAlign;
      else if (contentEl) contentEl.style.textAlign = overlayAlign;
    }
    const overlayRow = document.createElement('div');
    /* ★[F2 넷째 자리 · 2026-09-22] row 에 «만들 때» id 를 준다 — ⛔지우지 마라.
       안 주면 js/io/save-load.js rebindAll 의 「row ID 복원」이 `'row_' + Math.random()` 을 박는데,
       그 줄은 restoreSnapshot(⌘Z)·switchPage 가 «둘 다» 지난다 ⇒ 복원할 때마다 «다른 id» 다.
       그러면 「복원 직후 라이브 ≠ 방금 복원한 스냅샷」이 항상 참이 되고(F2),
       undo 첫머리의 ensureHistoryCheckpoint 가 «매번» 한 칸을 쌓았다가 곧바로 pos-- 하므로
       ★순증이 0 이다 — ⌘Z 를 눌러도 pos 가 제자리, 되돌리기가 «전면 무동작»이 된다.
       실측(2026-09-22, E-undo 제보 → 재현): 스텝 3동작 뒤 ⌘Z 6번 전부 pos 1→1.
       (id 를 주면 같은 걸음이 2번에 pos 0 에 닿는다.) 다른 row 팩토리 15자리는 원래 id 를 준다. */
    overlayRow.className = 'row'; overlayRow.id = genId('row'); overlayRow.dataset.layout = 'stack';
    overlayRow.appendChild(block);
    insertIntoOverlay(overlay, overlayRow);
    bindBlock(block);
    window.buildLayerPanel();
    try { window.selectBlock?.(block.id); } catch (_) {}
    return block.id;
  }

  // 활성 프레임(frame-block) 분기
  // ★도형 래퍼는 그냥 도형 — 넣을 자리는 resolveInsertFrame 으로만 해석(0918 shape A안)
  const activeSS = resolveInsertFrame(window._activeFrame);
  if (activeSS && !activeSS.dataset.bannerPreset && _insFrameGate(activeSS)) {   // H11 — 오브젝트로 고른 프레임이면 섹션 레벨 길(다음 형제)
    /* ★아무것도 안 넣는 «지원하지 않는 프레임 타입»(자유배치도 fullWidth 도 아님)은 pushHistory «전»에 빠진다 —
       옛 판은 찍고 나서 return 해, 라이브 변경이 찍히지 않은 채였다면 화면이 안 바뀌는 ⌘Z 한 칸(먹통)이 남았다.
       아래 분기 조건과 «같은 식» — 두 벌로 갈리면 이 가드가 거짓이 된다. */
    if (activeSS.dataset.freeLayout !== 'true' && activeSS.dataset.fullWidth !== 'true') return null;
    window.pushHistory();
    const { block } = makeTextBlock(type, { blank: true });
    const tf = _makeTextFrame();
    window.frameGridCellTextSize?.(activeSS, block.querySelector('[class^="tb-"]'), 'tb-' + type);   // 13249 ⑨ 칸 안 넣기 = 칸 글 크기(h1 36·h2 32·h3 28·body 24) · 줄 꼴·명시 opts 가 뒤에서 이김
    applyFrameRowTextStyle(activeSS, block, type);   // ★M1 R6 — addTextBlock 프레임 갈래와 같은 자리·같은 함수
    // ★(a) 신규 추가 — addTextBlock 과 «같은 술어»로 기본 정렬을 정한다(두 벌 금지).
    // addBlankTextBlock 은 좌표 옵션 자체가 없다(항상 스택) → hasExplicitCoords=false.
    const _blankAlign = o.align || newTextAlignInFrame(activeSS, o.align, false);
    if (_blankAlign) {
      const contentEl = block.querySelector('[class^="tb-"]');
      if (type === 'label') block.style.textAlign = _blankAlign;
      else if (contentEl) contentEl.style.textAlign = _blankAlign;
    }
    tf.appendChild(block);

    if (activeSS.dataset.freeLayout === 'true') {
      const stackY = _calcFreeLayoutStackY(activeSS);
      tf.style.position = 'absolute';
      tf.style.left     = framePadding(activeSS).l + 'px';   // F5
      tf.style.top      = stackY + 'px';
      activeSS.appendChild(tf);
      // 의도적 빈 줄(data-blank)은 콘텐츠 폭이 ~0이라 클램프 시 너무 좁아짐
      // → _clampTextFrameWidth가 측정 실패(<=1px)로 안전 원복하므로 100% 기본 명시
      tf.style.width = innerFullWidth(activeSS);
      tf.dataset.width = '100%';
      _clampTextFrameWidth(tf, activeSS);
      // #2 와 동일 — 빈 줄도 프레임 중앙에서 시작한다(폭 100% 라 좌우는 0, 세로가 실제로 움직인다).
      _placeAtFrameCenter(tf, activeSS);
    } else if (activeSS.dataset.fullWidth === 'true') {
      let refChild = null;
      const selList = activeSS.querySelectorAll('.selected');
      if (selList.length) {
        let cur = selList[selList.length - 1];
        while (cur && cur.parentElement !== activeSS) cur = cur.parentElement;
        if (cur && cur.parentElement === activeSS && cur !== tf) refChild = cur;
      }
      if (refChild) activeSS.insertBefore(tf, refChild.nextSibling);
      else activeSS.appendChild(tf);
      _followFrameHAlign(activeSS, tf);   // ★E135 — API 문(자동화): 앱 안 호출자 0 — 문서화된 window 문만 · 자동화로 넣어도 프레임 정렬
    } else {
      return null; // 지원하지 않는 프레임 타입
    }
    bindBlock(block);
    window.buildLayerPanel();
    try { window.selectBlock?.(block.id); } catch (_) {}
    return block.id;
  }

  // 섹션에 직접 추가
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return null; }
  window.pushHistory();
  const { block } = makeTextBlock(type, { blank: true });
  const tf = _makeTextFrame();
  const align = o.align || getSectionAlign(sec);
  if (align) {
    const contentEl = block.querySelector('[class^="tb-"]');
    if (type === 'label') block.style.textAlign = align;
    else if (contentEl) contentEl.style.textAlign = align;
  }
  tf.appendChild(block);

  insertAfterSelected(sec, tf);
  bindBlock(block);
  window.buildLayerPanel();
  try { window.selectBlock?.(block.id); } catch (_) {}
  tf.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  return block.id;
}

// ── 공용 빈판정 헬퍼 ───────────────────────────────────────────────
// "사용자가 contenteditable 안에서 Enter만 눌러 만든 의도적 빈 줄"인지 판별한다.
// 텍스트는 없지만(textContent.trim()==='') <br> 또는 빈 자식 블록(div/p/li)이
// 1개 이상 존재하면 true. 네이티브 contenteditable은 Enter를
// <br> / <br><br> / <div><br></div> / <p><br></p> 등으로 삽입하므로
// 그 산출물을 폭넓게 인식한다.
//
// 단 "한 번도 편집하지 않은 완전 신규 placeholder 블록"과 구분이 필요하다.
//  - placeholder 블록의 innerHTML은 안내 문구(순수 텍스트)라 br/빈요소가 없으므로
//    여기서 false가 나온다(= 보존 대상 아님 → 기존대로 placeholder 유지).
//  - 사용자가 편집 진입 후 Enter를 누르면 br/빈div가 생겨 true가 된다(= 보존).
function isVisuallyBlankButHasBreaks(el) {
  if (!el) return false;
  // 실제 글자가 있으면 빈 블록이 아니다.
  if (el.textContent.trim() !== '') return false;
  // <br>이 하나라도 있으면 의도적 빈 줄로 본다.
  if (el.querySelector('br')) return true;
  // <div>/<p>/<li> 같은 줄 컨테이너 자식이 있으면(텍스트 없는 빈 줄들) 빈 줄로 본다.
  if (el.querySelector('div, p, li')) return true;
  return false;
}

function promoteToFrame(block) {
  const col = block.closest('.col');
  if (!col) {
    if (window.showToast) window.showToast('열(col) 안의 블록만 컨테이너로 전환할 수 있어요.');
    return;
  }

  window.pushHistory();

  const ssH = Math.max(block.offsetHeight, 120);

  const ss = document.createElement('div');
  ss.className = 'frame-block';
  ss.id = genId('ss');
  ss.dataset.bg = 'transparent';
  ss.dataset.width = '100%';
  ss.style.cssText = `background:transparent;padding:0;width:100%;height:${ssH}px;min-height:${ssH}px;`;

  // 원래 자리에 ss 삽입, block을 ss로 이동
  block.before(ss);
  block.style.position = 'absolute';
  block.style.left = '0px';
  block.style.top = '0px';
  block.style.width = '100%';
  block.style.transform = '';
  block.classList.remove('selected');
  // HTML5 drag 비활성화 — absolute 블록은 커스텀 mousemove drag 사용
  block.setAttribute('draggable', 'false');
  const blockRow = block.closest('.row');
  if (blockRow) blockRow.setAttribute('draggable', 'false');
  ss.appendChild(block);

  window.bindFrameDropZone?.(ss);
  window.deselectAll?.();

  const sec = ss.closest('.section-block');
  if (sec) {
    sec.classList.add('selected');
    window.syncLayerActive?.(sec);
  }
  ss.classList.add('selected');
  window._activeFrame = ss;
  window.showFrameProperties?.(ss);
  window.showFrameHandles?.(ss);
  window.buildLayerPanel();
  window.scheduleAutoSave?.();
}

// Cmd+G: 선택 블록을 피그마식 그룹(freeLayout 프레임 + data-group)으로 묶음
function groupSelectedBlocks() {
  return wrapSelectedBlocksInFrame({ asGroup: true });
}

// ── Row 프리셋 생성 ──────────────────────────────────────────
function makePresetRow(type) {
  // 2026-06-08 NewGrid 봉인: img2/img3 multi-col preset → canvas-block(cvb_)로 변환.
  // 옛 경로(.row + .col x N)는 load 시 save-load.js가 NewGrid로 자동 변환하던 좀비 동작.
  // canvas-block은 허용된 grid 컴포넌트이므로 multi-image 비교 의도 보존하며 NewGrid 회피.
  if (type === 'img2' || type === 'img3') {
    const n = (type === 'img2') ? 2 : 3;
    const cards = Array.from({ length: n }, (_, i) => ({
      title: `카드 ${i + 1}`, desc: '', imgSrc: '', cellBg: ''
    }));
    const { row, block } = window.makeCanvasBlock({
      cardMode: 'simple',
      gridCols: n, gridRows: 1,
      width: 360, height: 480,
      titleSize: 40, descSize: 22,
      textAlign: 'center', textBg: '#a2abb8',
      imgRatio: 76, cardGap: 12, padX: 0,
      layerName: 'Card',
      cards,
    });
    return { row, firstBlock: block };
  }
  if (type === 'text-img') {
    // 텍스트+이미지 좌우는 stack(text 위 / image 아래)으로 fallback
    console.warn('[block-factory] preset text-img → img1 stack fallback (multi-col grid deprecated)');
    type = 'img1';
  }
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row');

  const makeAb = () => {
    const ab = document.createElement('div');
    ab.className = 'asset-block';
    ab.id = genId('ab');
    ab.dataset.align = 'center';
    ab.dataset.overlay = 'false';
    ab.style.alignSelf = 'center';
    ab.innerHTML = `<div class="asset-overlay"></div>`;
    return ab;
  };

  const makeCol = (flex) => {
    const col = document.createElement('div');
    col.className = 'col';
    col.style.flex = flex;
    col.dataset.flex = flex;
    return col;
  };

  if (type === 'img1') {
    row.dataset.layout = 'stack';
    const col = document.createElement('div');
    col.className = 'col'; col.dataset.width = '100';
    const ab = makeAb();
    col.appendChild(ab);
    row.appendChild(col);
    return { row, firstBlock: ab };
  }

  if (type === 'img2') {
    row.dataset.layout = 'flex'; row.dataset.ratioStr = '1*1';
    const blocks = [];
    [1, 1].forEach(flex => {
      const col = makeCol(flex);
      const ab = makeAb();
      ab.style.height = '390px'; // 2컬럼: 기본 높이 절반
      col.appendChild(ab);
      row.appendChild(col);
      blocks.push(ab);
    });
    return { row, firstBlock: blocks[0], allBlocks: blocks };
  }

  if (type === 'img3') {
    row.dataset.layout = 'flex'; row.dataset.ratioStr = '1*1*1';
    const blocks = [];
    [1, 1, 1].forEach(flex => {
      const col = makeCol(flex);
      const ab = makeAb();
      ab.style.height = '300px'; // 3컬럼: 더 낮게
      col.appendChild(ab);
      row.appendChild(col);
      blocks.push(ab);
    });
    return { row, firstBlock: blocks[0], allBlocks: blocks };
  }

  if (type === 'text-img') {
    row.dataset.layout = 'flex'; row.dataset.ratioStr = '1*1';
    // 텍스트 col
    const colText = makeCol(1);
    const tb = document.createElement('div');
    tb.className = 'text-block'; tb.dataset.type = 'body';
    tb.id = genId('tb');
    tb.innerHTML = `<div class="tb-body" contenteditable="false">본문을 입력하세요</div>`;
    colText.appendChild(tb);
    // 이미지 col
    const colImg = makeCol(1);
    const ab = makeAb();
    colImg.appendChild(ab);
    row.appendChild(colText);
    row.appendChild(colImg);
    return { row, firstBlock: ab, allBlocks: [tb, ab] };
  }

  return { row, firstBlock: null };
}

function addPresetRow(type) {
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, firstBlock, allBlocks } = makePresetRow(type);
  insertAfterSelected(sec, row);
  if (allBlocks) allBlocks.forEach(b => bindBlock(b));
  else if (firstBlock) bindBlock(firstBlock);
  else bindEmptyRow(row);
  window.buildLayerPanel();
  window.selectSection(sec);
  // 첫 번째 asset-block 자동 선택 (이미지 업로드 유도)
  if (firstBlock && firstBlock.classList.contains('asset-block')) {
    firstBlock.click();
  }
}

function addAssetBlock(preset, opts = {}) {
  const applyPreset = (block) => {
    if (preset && ASSET_PRESETS[preset]) {
      block.style.height = ASSET_PRESETS[preset].height + 'px';
      if (ASSET_PRESETS[preset].width) block.style.width = ASSET_PRESETS[preset].width + 'px';
      /* ★1013t2A2(decisions ② 덤) — 메뉴 「Logo」 로 «새로 만들 때만» 로고 표식을 붙인다(패널 Logo 단추와 같은 표식).
         옛 블록·저장본은 안 건드린다 — 표식 없는 옛 로고는 inspector 근사(200×64)가 그대로 센다. */
      if (preset === 'logo') block.dataset.preset = 'logo';
    }
    // preset 고정 width가 있으면(logo 등) opts.width로 덮어쓰지 않음
    if (opts.width && !ASSET_PRESETS[preset]?.width) block.style.width = opts.width + 'px';
    if (opts.height) block.style.height = opts.height + 'px';
  };
  // row 레벨 paddingX 적용 (섹션 paddingX와 독립적으로 동작)
  const applyRowPaddingX = (row) => {
    if (opts.paddingX === undefined) return;
    row.style.paddingLeft  = opts.paddingX + 'px';
    row.style.paddingRight = opts.paddingX + 'px';
    row.dataset.paddingX   = opts.paddingX;
  };
  // DOM 삽입 후 padXExcludesAsset 적용 (closest가 올바르게 동작하도록 삽입 후 호출)
  // (가) 설계: dataset.usePadx는 박지 않음 — 미설정 ab는 글로벌 디폴트 자동 추종.
  // 글로벌 ON일 때만 시각적 margin/width 즉시 적용 (다음 applyPadXToSection 호출에서 재확인됨).
  const applyExcludePadX = (block) => {
    if (!window.state?.pageSettings?.padXExcludesAsset) return;
    // freeLayout 프레임 내부 asset은 절대좌표 + 명시 width로 동작 — padX 확장 적용하지 않음
    if (block.closest('.frame-block[data-free-layout="true"]')) return;
    // preset 고정 width(small, logo 등)는 그 자체로 정해진 사이즈를 유지해야 함 — padX 확장 미적용
    if (ASSET_PRESETS[preset]?.width) return;
    const inner = block.closest('.section-inner');
    const hasOverride = inner?.dataset.paddingX !== '' && inner?.dataset.paddingX !== undefined;
    const px = inner ? (hasOverride ? parseInt(inner.dataset.paddingX) : window.state.pageSettings.padX) : window.state.pageSettings.padX;
    if (px > 0) {
      block.style.marginLeft  = -px + 'px';
      block.style.marginRight = -px + 'px';
      block.style.width = `calc(100% + ${px * 2}px)`;
    }
  };
  /* 12895 ④ · 현빈 13038 81 — 칸 안 = 칸 안 너비 × «에셋 프리셋 비율 그대로»(프리셋 없음 = Standard) · 프리셋 없이 그림만 받은 넣기(MCP·붙여넣기)는 그림 비율(읽힌 뒤) */
  const _fitAssetToGridCell = (block) => {
    const P = ASSET_PRESETS[preset], pr = P ? _assetPresetRatio(P) : null;
    if (!_fitToGridCell(block, pr ?? _assetPresetRatio(ASSET_PRESETS.standard))) return;
    if (pr) return;
    const img = block.querySelector('img');
    const fit = () => { if (img?.naturalWidth > 0) _fitToGridCell(block, img.naturalHeight / img.naturalWidth); };
    if (img?.src && !img.complete) img.addEventListener('load', fit, { once: true }); else fit();
  };
  // 이미지 자동 박기 (opts.imgSrc | opts.scratchId)
  const applyImageIfAny = (block) => {
    let src = opts.imgSrc;
    if (!src && opts.scratchId && typeof window._getScratchItemByIdForMCP === 'function') {
      const item = window._getScratchItemByIdForMCP(opts.scratchId, { includeSrc: true });
      if (item?.src) src = item.src;
    }
    if (src && typeof window.setAssetImageFromSrc === 'function') {
      try { window.setAssetImageFromSrc(block, src); } catch (e) { console.warn('[addAssetBlock] setAssetImageFromSrc 실패:', e); }
      /* 부르는 쪽(MCP put_image)이 그림을 바로 읽어 먼저 넣고, 뒤에서 자산 URL 로 바꾼다(BIG-IMAGE-INSERT-RENDERER-OOM-01).
         그 사이 쌓인 표본만 고친다 — 안 고치면 라이브 ≠ 꼭대기라 ⌘Z 가 먹통 한 칸이 된다. */
      if (src.startsWith?.('data:')) {
        const seq = window.getHistoryTip?.()?.seq;
        window.grdAssetSrcOf?.(src).then((got) => {
          if (!got?.asset || block.dataset.imgSrc !== src) return;
          block.dataset.imgSrc = got.src;
          if (block.dataset.gifSrc === src) block.dataset.gifSrc = got.src;
          const img = block.querySelector('img.asset-img');
          if (img) img.src = got.src;
          const tip = window.getHistoryTip?.();
          if (tip && tip.seq !== seq) window.restampHistoryTop?.(tip.seq);
        });
      }
    }
  };
  // fullWidth sub-section 분기
  let insertedBlock = null;
  if (_insertToFlowFrame(() => {
    const { row, block } = makeAssetBlock();
    applyPreset(block);
    applyRowPaddingX(row);
    insertedBlock = block;
    return { row, block };
  }, opts)) {
    if (insertedBlock) { applyExcludePadX(insertedBlock); applyImageIfAny(insertedBlock); _fitAssetToGridCell(insertedBlock); }
    return;
  }
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeAssetBlock();
  applyPreset(block);
  applyRowPaddingX(row);
  insertAfterSelected(sec, row);
  applyExcludePadX(block);   // DOM 삽입 후 실행
  applyImageIfAny(block);
  bindBlock(block);
  window.buildLayerPanel();
  window.selectSection(sec);
}

/* opts.asSibling — 키보드 입구(g)와 하단 툴바 Component ▸ Gap(2026-10-05 U17)이 켠다. 툴바도 «g 와 같은 동작»(툴팁이 「단축키 G」라 같아야 한다). 그리드 칸·말풍선 줄 우선 처리(g 키 쪽)는 툴바엔 없다.
 *   켜면: 프레임을 «오브젝트로» 골라 둔 상태(frameSelectedAsObject)일 때 프레임 안 분기를 건너뛰고 «다음 형제»로 간다(F1). */
function addGapBlock(height, opts = {}) {
  // 오버레이가 활성화된 에셋 블록이 선택된 경우 → 오버레이에 추가
  const overlay = getSelectedOverlay();
  if (overlay) {
    window.pushHistory();
    const gb = makeGapBlock();
    if (height) gb.style.height = height + 'px';
    insertIntoOverlay(overlay, gb);
    bindBlock(gb);
    window.buildLayerPanel();
    return;
  }
  const pickedFrame = opts.asSibling ? frameSelectedAsObject(null) : null;
  // fullWidth 플로우 프레임에만 추가 — 자유배치(freeLayout) 프레임은 스킵 후 섹션 레벨로
  if (!pickedFrame && resolveInsertFrame(window._activeFrame)?.dataset.freeLayout !== 'true' && _insertToFlowFrame(() => {
    const gb = makeGapBlock();
    if (height) gb.style.height = height + 'px';
    gb.dataset.h = height || 40;
    return gb;
  })) return;
  const sec = pickedFrame ? pickedFrame.closest('.section-block') : window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const gb = makeGapBlock();
  if (height) gb.style.height = height + 'px';
  (opts.asSibling ? insertAfterSelectedAsSibling : insertAfterSelected)(sec, gb);
  bindBlock(gb);
  window.buildLayerPanel();
  window.selectSection(sec);
  /* ★T-KEY-REPEAT-INSERTS-INTO-FRAME-01(현빈 261108) — selectSection 이 활성 프레임을 비운다. 갭이 프레임 «안»에 섰으면 그 프레임을 다시 활성으로 —
     안 그러면 다음 t 가 섹션 레벨로 튀어 갭 다음이 아닌 곳에 선다(프레임 안 프레임에서 g → t). */
  window._activeFrame = gb.parentElement?.closest?.('.frame-block:not([data-text-frame])') || null;
}

function addIconCircleBlock(opts = {}) {
  if (_insertToFlowFrame(() => {
    const { row, block } = makeIconCircleBlock();
    if (opts.size) { block.dataset.size = String(opts.size); const c = block.querySelector('.icb-circle'); if (c) { c.style.width = opts.size + 'px'; c.style.height = opts.size + 'px'; } }
    if (opts.bgColor) { block.dataset.bgColor = opts.bgColor; const c = block.querySelector('.icb-circle'); if (c) c.style.backgroundColor = opts.bgColor; }
    return { row, block };
  })) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeIconCircleBlock();
  if (opts.size) {
    block.dataset.size = String(opts.size);
    const circle = block.querySelector('.icb-circle');
    if (circle) { circle.style.width = opts.size + 'px'; circle.style.height = opts.size + 'px'; }
  }
  if (opts.bgColor) {
    block.dataset.bgColor = opts.bgColor;
    const circle = block.querySelector('.icb-circle');
    if (circle) circle.style.backgroundColor = opts.bgColor;
  }
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  window.selectSection(sec);
}

/* 0916 44행(현빈 (나) · 지디 261223) — 고른 에셋 하나를 숫자 키 꼴로(editor.js 1~8).
   standard·square·tall·wide·logo = 패널 프리셋 단추 길 그대로(같은 블럭 · 그 단추가 이력 한 칸) · small(Object) = 넣기 꼴 크기(같은 블럭)
   circle·icon = 블럭 종류가 달라 그 자리 새 블럭으로 갈음(같은 폭 · 이력 한 칸 · ⌘Z = 원래 에셋) · 사용자 그림 든 에셋은 갈음 0(그림 잃음 0) + 토스트. 먹으면 true. */
const _ASSET_PANEL_PRESET = { standard: 'Standard', square: 'Square', tall: 'Tall', wide: 'Wide', logo: 'Logo' };
function assetToKind(ab, kind) {
  if (!ab?.isConnected || !kind) return false;
  if (_ASSET_PANEL_PRESET[kind]) {
    window.showAssetProperties?.(ab);
    const btn = [...propPanel.querySelectorAll('.prop-preset-btn')].find((b) => b.textContent.trim() === _ASSET_PANEL_PRESET[kind]);
    if (!btn) return false;
    btn.click();
    return true;
  }
  if (kind === 'small') {
    const P = ASSET_PRESETS.small;
    if (ab.dataset.collab) disableCollab(ab);
    delete ab.dataset.preset;
    ab.dataset.size = '100';
    ab.dataset.baseHeight = String(P.height);
    ab.style.marginLeft = ''; ab.style.marginRight = '';
    ab.style.width = P.width + 'px'; ab.style.height = P.height + 'px';
    window.frameGridFitAsset?.(ab, P.height / P.width);
    window.pushHistory();
    window.showAssetProperties?.(ab);
    return true;
  }
  if (kind !== 'circle' && kind !== 'icon') return false;
  if (ab.classList.contains('has-image')) {
    window.showToast?.(`Remove the image first to turn it into ${kind === 'circle' ? 'a circle' : 'an icon'}`);
    return true;
  }
  const w = Math.round(ab.offsetWidth) || 0;
  const made = kind === 'circle' ? makeIconCircleBlock() : window.makeIconifyBlock?.('', '', w >= 16 && w <= window.ICON_SIZE_MAX ? w : undefined);
  if (!made) return false;
  const nb = made.block;
  if (kind === 'circle' && w > 0) {
    nb.dataset.size = String(w);
    const c = nb.querySelector('.icb-circle'); if (c) { c.style.width = w + 'px'; c.style.height = w + 'px'; }
  }
  window.pushHistory();
  const row = ab.parentElement;
  if (row?.classList.contains('row') && row.children.length === 1) row.replaceWith(made.row);
  else {
    for (const k of ['position', 'left', 'top']) nb.style[k] = ab.style[k];   // 자유 배치 칸 = 같은 자리
    ab.replaceWith(nb);
  }
  bindBlock(nb);
  window.pushHistory();
  window.buildLayerPanel?.();
  window.selectBlock?.(nb.id);
  return true;
}

// ── 테이블 U3 헬퍼 (BL-CDD-05·BL-CDZ-04) ──────────────────────────────
function _colorLuminance(str) {
  if (!str || typeof str !== 'string') return null;
  const s = str.trim();
  let r, g, b;
  let m = s.match(/^#([0-9a-fA-F]{3})$/);
  if (m) { r = parseInt(m[1][0] + m[1][0], 16); g = parseInt(m[1][1] + m[1][1], 16); b = parseInt(m[1][2] + m[1][2], 16); }
  if (r === undefined) {
    m = s.match(/^#([0-9a-fA-F]{6})/);
    if (m) { r = parseInt(m[1].slice(0, 2), 16); g = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
  }
  if (r === undefined) {
    m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (m) { r = +m[1]; g = +m[2]; b = +m[3]; }
  }
  if (r === undefined) return null;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// 테이블 기본 텍스트색은 #222 고정이라 다크 섹션에서 안 보임(BL-CDD-05).
// 삽입 시점 섹션 bg 휘도로 판정해, 사용자가 색을 명시하지 않았고 기본값 그대로일 때만 다크 팔레트로 전환.
function _applyTableThemeDefaults(block, opts = {}) {
  const sec = block.closest('.section-block');
  if (!sec) return;
  const bg = sec.style.backgroundColor || sec.style.background || sec.dataset.bg || '';
  const lum = _colorLuminance(bg);
  if (lum === null || lum >= 0.45) return; // 밝은 배경 → 기본 유지
  const _set = (key, cssVar, darkVal, lightDefault) => {
    if (opts[key] !== undefined) return;                          // 명시 옵션 우선
    const cur = (block.dataset[key] || '').toLowerCase();
    if (cur && cur !== lightDefault) return;                      // 이미 커스텀됨
    block.dataset[key] = darkVal;
    block.style.setProperty(cssVar, darkVal);
  };
  _set('textColor', '--tbl-text-color', '#e8e8e8', '#222222');
  _set('lineColor', '--tbl-line-color', '#555555', '#cccccc');
  _set('headerBg', '--tbl-header-bg', '#333333', '#f0f0f0');
}

// 특정 논리 열 하이라이트(BL-CDZ-04, 비교표 "우리 열" 강조). style 프리셋과 독립 —
// data-tbl-hl 마커로 이전 적용을 정확히 걷어낸 뒤 덧칠하므로 colored 위에도 동작.
function applyTableColHighlight(block) {
  const table = block.querySelector('.tb-table');
  if (!table) return;
  block.querySelectorAll('[data-tbl-hl]').forEach(c => {
    c.style.backgroundColor = ''; c.style.color = ''; c.style.fontWeight = '';
    c.removeAttribute('data-tbl-hl');
  });
  const idx = parseInt(block.dataset.highlightCol);
  if (!Number.isFinite(idx) || idx < 0) return;
  const bg = block.dataset.highlightBg || '#fff3d1';
  // fg 미지정 시 하이라이트 bg 휘도로 대비색 자동 산출 — 다크 테이블(밝은 글자) 위에
  // 밝은 하이라이트가 얹히면 글자가 증발하는 결함 방지
  const bgLum = _colorLuminance(bg);
  const fg = block.dataset.highlightFg || (bgLum !== null && bgLum < 0.45 ? '#ffffff' : '#222222');
  const paint = (cell) => {
    cell.style.backgroundColor = bg;
    cell.style.color = fg;
    cell.style.fontWeight = '700';
    cell.setAttribute('data-tbl-hl', '1');
  };
  table.querySelectorAll('tr').forEach(tr => {
    let logical = 0;
    for (const cell of tr.querySelectorAll('th, td')) {
      const span = parseInt(cell.getAttribute('colspan') || '1', 10) || 1;
      if (idx >= logical && idx < logical + span) { paint(cell); break; }
      logical += span;
    }
  });
}

/* ★표 칸 이스케이프 — 이 파일에 «두 벌»이 있었다(addTableBlock · updateTableBlock).
   두 벌은 조용히 갈라진다. 한 벌만 남긴다 (T-049). */
const _escHtml = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

function addTableBlock(opts = {}) {
  // 2026-06-08: opts.headers + opts.rows 데이터 직접 주입 지원 (MCP add_table_block)
  // 2026-07-03(U3): cols/rowCount 빈 그리드, textColor/lineColor/headerBg, highlightCol,
  //   다크 섹션 테마어웨어 기본색 추가.
  const applyData = (block) => {
    if (opts.showHeader === false) {
      block.dataset.showHeader = 'false';
      const thead = block.querySelector('thead'); if (thead) thead.style.display = 'none';
    }
    const _ac = opts.cellAlign || block.dataset.cellAlign;
    const align = ['left', 'center', 'right'].includes(_ac) ? _ac : 'center';   // r3 R3-4 — 명부 밖 값은 가운데
    if (opts.cellAlign) { block.dataset.cellAlign = align; }
    // 열/행 수 지정(데이터 없이 빈 그리드). headers/rows가 있으면 그쪽이 열 수를 결정.
    const nCols = Number.isFinite(+opts.cols) && +opts.cols >= 1 ? Math.min(32, Math.floor(+opts.cols)) : 0;
    const nRows = Number.isFinite(+opts.rowCount) && +opts.rowCount >= 1 ? Math.min(500, Math.floor(+opts.rowCount)) : 0;
    if (Array.isArray(opts.headers) && opts.headers.length > 0) {
      const thead = block.querySelector('thead');
      if (thead) thead.innerHTML = `<tr>${opts.headers.map(h => `<th style="text-align:${align}">${_escHtml(h)}</th>`).join('')}</tr>`;
    } else if (nCols > 0) {
      const thead = block.querySelector('thead');
      if (thead) thead.innerHTML = `<tr>${Array.from({ length: nCols }, () => `<th style="text-align:${align}"></th>`).join('')}</tr>`;
    }
    if (Array.isArray(opts.rows) && opts.rows.length > 0) {
      const tbody = block.querySelector('tbody');
      if (tbody) tbody.innerHTML = opts.rows.map(r =>
        `<tr>${(Array.isArray(r) ? r : [r]).map(cell => `<td style="text-align:${align}">${_escHtml(cell)}</td>`).join('')}</tr>`
      ).join('');
    } else if (nRows > 0) {
      const colCount = (Array.isArray(opts.headers) && opts.headers.length) || nCols
        || block.querySelectorAll('thead th').length || 2;
      const tbody = block.querySelector('tbody');
      if (tbody) tbody.innerHTML = Array.from({ length: nRows }, () =>
        `<tr>${Array.from({ length: colCount }, () => `<td style="text-align:${align}"></td>`).join('')}</tr>`
      ).join('');
    }
    // 정렬 일괄 (기존 셀에도)
    if (opts.cellAlign) block.querySelectorAll('td, th').forEach(c => { c.style.textAlign = opts.cellAlign; });
    // 색 옵션 (updateTableBlock과 동일 3종을 생성 시점에도)
    const _COLOR_RE = /^(#[0-9a-fA-F]{3,8}|transparent)$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/;
    const _setColor = (key, cssVar) => {
      const v = opts[key];
      if (typeof v === 'string' && v.length <= 64 && _COLOR_RE.test(v.trim())) {
        block.dataset[key] = v.trim();
        block.style.setProperty(cssVar, v.trim());
      }
    };
    _setColor('textColor', '--tbl-text-color');
    _setColor('lineColor', '--tbl-line-color');
    _setColor('headerBg', '--tbl-header-bg');
    // 열 하이라이트
    if (Number.isFinite(+opts.highlightCol) && +opts.highlightCol >= 0) {
      block.dataset.highlightCol = String(Math.floor(+opts.highlightCol));
      if (opts.highlightBg && _COLOR_RE.test(String(opts.highlightBg).trim())) block.dataset.highlightBg = String(opts.highlightBg).trim();
      if (opts.highlightFg && _COLOR_RE.test(String(opts.highlightFg).trim())) block.dataset.highlightFg = String(opts.highlightFg).trim();
      applyTableColHighlight(block);
    }
  };
  /* ★T-131: 테마 판정을 «다음 틱»이 아니라 _insertToFlowFrame 이 돌아온 «직후» 동기로 한다.
     지연의 원래 이유(「삽입 후 섹션 컨텍스트 확정」)는 여기서 이미 풀려 있다 — 돌아온 시점엔
     블럭이 프레임에 붙어 있어 _applyTableThemeDefaults 의 closest('.section-block') 이 성립한다.
     ⛔setTimeout 으로 되돌리지 마라: _applyTableThemeDefaults 는 dataset+인라인 CSS 변수를
       «쓴다» ⇒ 직렬화 문자열이 바뀐다. 삽입 «끝 표본»(js/insert-history.js 규약 ④) 뒤에
       그게 일어나면 ensureHistoryCheckpoint 가 top≠live 를 보고 한 칸을 더 만들어,
       「어두운 섹션 + 프레임 안 표 삽입 → ⌘Z」 가 한 번에서 두 번으로 늘어난다(먹통 한 칸).
     게이트: tests/unit/insert-seam-roster.test.mjs (B3 — 로스터 입구의 지연 DOM 쓰기 금지). */
  let _tblBlock = null;
  if (_insertToFlowFrame(() => {
    const { row, block } = makeTableBlock();
    applyData(block);
    _tblBlock = block;
    return { row, block };
  })) {
    if (_tblBlock) { try { _applyTableThemeDefaults(_tblBlock, opts); } catch (_) {} }
    return;
  }
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeTableBlock();
  applyData(block);
  insertAfterSelected(sec, row);
  _applyTableThemeDefaults(block, opts);
  bindBlock(block);
  window.buildLayerPanel();
  // 방금 추가한 블록을 자동 선택 + 화면 안으로 스크롤 (selectSection→deselectAll로
  // 새 블록 선택이 풀리고 스크롤도 안 일어남 — A1 패턴과 동일)
  try { window.selectBlock?.(block.id); } catch (_) {}
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}


function makeGraphBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const grb = document.createElement('div');
  grb.className = 'graph-block'; grb.dataset.type = 'graph';
  grb.id = genId('grb');
  grb.dataset.chartType = 'bar-v';
  grb.dataset.preset = 'default';
  grb.dataset.items = JSON.stringify(GRAPH_DEFAULT_ITEMS);

  renderGraph(grb);

  row.appendChild(grb);
  return { row, block: grb };
}

function addGraphBlock(opts = {}) {
  // U9(BL-BOL-03): 스타일/시리즈 옵션 → dataset 일괄 매핑 (smooth=곡선, bar-pair 2시리즈용 barColor2 등)
  const _applyGraphOpts = (block) => {
    if (opts.chartType) block.dataset.chartType = opts.chartType; // 'bar-v' | 'bar-h' | 'line' | 'bar-pair' | 'pie' | 'donut'(옛 별칭 = 'pie' + pieDonut)
    if (opts.pieDonut) block.dataset.pieDonut = '1';   // 1013t1C1 — 원형의 「도너츠」 토글
    // 1013t1C3 · C7 — 조각 안 순위·이름 라벨(켜면 '1') · 그림자(soft / strong 만). 시작 각도·조각 간격은 아래 정수 묶음. 조각별 키(pieGrow · piePull · pieTag)는 items 에 실어 준다.
    if (opts.pieRank) block.dataset.pieRank = '1';
    if (opts.pieName) block.dataset.pieName = '1';
    if (opts.dropShadow === 'soft' || opts.dropShadow === 'strong') block.dataset.dropShadow = opts.dropShadow;
    const map = { smooth: 'lineSmooth', fillArea: 'fillArea' };
    for (const [opt, key] of Object.entries(map)) {
      if (opts[opt] !== undefined) block.dataset[key] = opts[opt] ? '1' : '0';
    }
    for (const k of ['lineColor', 'fillColor', 'barColor', 'barColor2', 'seriesA', 'seriesB', 'labelColor', 'vlabelColor', 'xlabelColor']) {
      if (typeof opts[k] === 'string' && opts[k].length <= 64) block.dataset[k] = opts[k];
    }
    for (const k of ['chartHeight', 'labelSize', 'strokeWidth', 'pointRadius', 'pieHole', 'pieStart', 'pieGap']) {
      const n = Number(opts[k]);
      if (Number.isFinite(n) && n >= 0) block.dataset[k] = String(Math.floor(n));
    }
    if (typeof opts.fillAlpha === 'number') block.dataset.fillAlpha = String(Math.max(0, Math.min(1, opts.fillAlpha)));
    // 1012t1G2·G3 — 실루엣(내장 이름만 · 사용자 SVG 는 setGraphShape 가 소독해 싣는다) · 채움 분모
    if (typeof opts.barShape === 'string' && window.GRAPH_SHAPE?.shapeSvgOf(opts.barShape)) block.dataset.barShape = opts.barShape;
    if (Number.isFinite(Number(opts.fillMax)) && Number(opts.fillMax) > 0) block.dataset.fillMax = String(Number(opts.fillMax));
    if (opts.items && opts.items.length > 0) block.dataset.items = JSON.stringify(opts.items);
    renderGraph(block);
  };
  if (_insertToFlowFrame(() => {
    const { row, block } = makeGraphBlock();
    _applyGraphOpts(block);
    return { row, block };
  })) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeGraphBlock();
  _applyGraphOpts(block);
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  // 방금 추가한 블록을 자동 선택 + 화면 안으로 스크롤 (A1 패턴과 동일)
  try { window.selectBlock?.(block.id); } catch (_) {}
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function makeDividerBlock() {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const dvd = document.createElement('div');
  dvd.className = 'divider-block'; dvd.dataset.type = 'divider';
  dvd.id = genId('dvd');
  dvd.dataset.lineColor   = '#cccccc';
  dvd.dataset.lineStyle   = 'solid';
  dvd.dataset.lineWeight  = '1';
  dvd.dataset.padV        = '30';
  dvd.dataset.padH        = '0';
  dvd.dataset.lineDir     = 'horizontal';
  dvd.dataset.lineLength  = '80';
  dvd.innerHTML = `<hr class="dvd-line" style="border-top:1px solid #cccccc;">`;

  row.appendChild(dvd);
  return { row, block: dvd };
}

function addDividerBlock(opts = {}) {
  // U7(BL-CDD-06): tick 레일 옵션 — tickGap/tickHeight/markerPos(0~100)/markerColor/markerSize
  const _applyDividerOpts = (block) => {
    if (opts.color) block.dataset.lineColor = opts.color;
    if (opts.lineStyle) block.dataset.lineStyle = opts.lineStyle;
    if (opts.weight !== undefined) block.dataset.lineWeight = String(opts.weight);
    for (const k of ['tickGap', 'tickHeight', 'markerPos', 'markerSize']) {
      if (opts[k] !== undefined && Number.isFinite(Number(opts[k]))) block.dataset[k] = String(opts[k]);
    }
    if (typeof opts.markerColor === 'string' && opts.markerColor.length <= 64) block.dataset.markerColor = opts.markerColor;
    if (Object.keys(opts).length) applyDividerStyle(block);
  };
  if (_insertToFlowFrame(() => {
    const { row, block } = makeDividerBlock();
    _applyDividerOpts(block);
    return { row, block };
  })) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeDividerBlock();
  _applyDividerOpts(block);
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  // 방금 추가한 블록을 자동 선택 + 화면 안으로 스크롤 (A1 패턴과 동일)
  try { window.selectBlock?.(block.id); } catch (_) {}
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── 브릿지(V 커버) 블록 — 항상 full-bleed(섹션 너비 고정) + 파라미터화된 상단 중앙 V홈(꼬리). ──
const BRIDGE_DEFAULTS = { color: '#cccccc', width: 120, depth: 88, arc: 0, height: 90 };  // 기본색=구조/장식 블록 공통 중립회색(divider·shape와 일치), 곡률 0=직선 V (현빈)
// V홈 path 동적 생성. viewBox 860x90 고정, 중앙 cx=430.
//   width = 개구부 너비(상한 860=섹션 풀폭, b5①), depth = 홈 깊이(y).
//   arc(곡률, 부호값 -200~+100, 현빈 요청) = 직선 V ↔ 호. 사이드는 항상 직선.
//     0   = 직선 V (사이드 직선 + 뾰족 꼭지점)
//     +   = 밖으로 볼록: 사이드가 (1-a)까지 내려간 뒤 꼭지점(cx,d) 지나는 호로 아래로 볼록 → +100 한 줄 아치
//     −   = 안으로 오목: 꼭지점(cx,d)은 뾰족하게 그대로, 양 사이드만 중심축으로 휘어 오목(현빈: 가운데 솟는 형태 아님). -200까지 더 깊게.
//   (구 sharp = 측면 베지어 funnel은 폐지 → 직선 사이드로 대체. 구 data-bridge-sharp는 무시.)
function _buildBridgePath({ width = 120, depth = 88, arc = 0 } = {}) {
  const VB = 860, H = 90, cx = 430;
  const w = Math.max(30, Math.min(860, width));           // 860=섹션 풀폭(viewBox)
  const d = Math.max(8, Math.min(90, depth));
  const k = Math.max(-200, Math.min(100, arc)) / 100;     // 부호 곡률(안쪽 -200까지 더 깊게, 바깥 +100=아치 최대)
  const half = w / 2, L = +(cx - half).toFixed(1), R = +(cx + half).toFixed(1);
  const tail = ` L${VB} 0 L${VB} ${H} L0 ${H} Z`;
  if (k === 0) {
    return `M0 0 L${L} 0 L${cx} ${d} L${R} 0` + tail;     // 직선 V (뾰족 꼭지점)
  }
  if (k > 0) {
    // 밖으로 볼록 — 사이드 직선이 (1-a)까지 내려간 뒤 꼭지점(cx,d) 지나는 대칭 quadratic.
    // 대칭 quadratic 중점 B(0.5)=(Pl+2C+Pr)/4=(cx,d) 풀면 C=(cx, d*(1+a)).
    const a = k;
    const Plx = +(L + (cx - L) * (1 - a)).toFixed(1);
    const Ply = +(d * (1 - a)).toFixed(1);
    const Prx = +(R - (R - cx) * (1 - a)).toFixed(1);
    const cyc = +(d * (1 + a)).toFixed(1);                // 컨트롤 y>d → 아래(밖) 볼록, 호가 꼭지점 통과
    return `M0 0 L${L} 0 L${Plx} ${Ply} Q${cx} ${cyc} ${Prx} ${Ply} L${R} 0` + tail;
  }
  // 안으로 오목 — 개구부 모서리(L,0)/(R,0)는 그대로(풀폭 유지), 꼭지점(cx,d)도 뾰족 유지.
  // 각 사이드 cubic의 컨트롤을 레그(직선) 위 1/3·2/3 점에 두고 "중심축(cx)으로 수평으로만" 당긴다.
  // y는 레그값 그대로 → 0~depth 범위 내(위로 overshoot 없음 = 너비 안 줄어듦). 넓은 노치에서도 안전.
  const b = -k;                                            // 0~2 (-100→1, -200→2)
  // 중심축 당김 비율 s. s≥1이면 컨트롤이 cx를 넘어 대칭 cubic이 자기교차(코덱스 Q3) → s<1로 제한.
  // -100=s0.6 보존, 이후 완만히 증가해 -200=s0.9 (교차 없이 더 깊게).
  const s = b <= 1 ? b * 0.6 : 0.6 + (b - 1) * 0.3;       // b1→0.6, b2→0.9
  const ax = L + (cx - L) / 3;                            // 레그 1/3 점(x만 사용)
  const bx = L + (cx - L) * 2 / 3, by = d * 2 / 3;        // 레그 2/3 점
  // 어깨(L,0)/(R,0)에서 곡선이 수평 상단선과 '접선 연속'되도록 첫 컨트롤 y=0 →
  // 상단에서 비스듬히 꺾여 내려가던 각짐 제거(현빈: -200에서 꺾여보임). 꼭지점(cx,d)은 뾰족 유지.
  const c1x = +(ax + (cx - ax) * s).toFixed(1), c1y = 0;
  const c2x = +(bx + (cx - bx) * s).toFixed(1), c2y = +by.toFixed(1);
  const m1x = +(2 * cx - c2x).toFixed(1), m2x = +(2 * cx - c1x).toFixed(1); // 오른쪽=중심축 대칭
  return `M0 0 L${L} 0 C${c1x} ${c1y} ${c2x} ${c2y} ${cx} ${d} C${m1x} ${c2y} ${m2x} ${c1y} ${R} 0` + tail;
}

/* ── t13C-02(현빈 GO 261119 · 정정 «기존 브릿지 보면 안다») — 물결 «모양» 둘: 둥근(코사인) · 뾰족(삼각) ──
   V 와 «같은 윗변 · 같은 채움 꼴»(꼬리 L860 90 L0 90 Z 그대로 · 위 섹션 색이 물결 사이로 내려오는 꼴). 윗/아랫변 전환 없음.
   손잡이 = 높이(물결 깊이 · viewBox 4~80) · 반복 횟수(1~24) · 방향(위상: crest = 마루로 시작 · trough = 골로 시작).
   저장 = data-bridge-shape(v|round|sharp · 없으면 v = 옛 저장본 그대로) · -wave-amp · -wave-count · -wave-phase. 시안 TLdcLeYLcBuvhRkkN6KRXY 의 식(사인·삼각) 그대로. */
const BRIDGE_WAVE_DEFAULTS = { round: { amp: 30, count: 3 }, sharp: { amp: 24, count: 8 } };
function _buildBridgeWavePath({ shape = 'round', amp, count, phase = 'crest' } = {}) {
  const VB = 860, H = 90, D = BRIDGE_WAVE_DEFAULTS[shape === 'sharp' ? 'sharp' : 'round'];
  const A = Math.max(4, Math.min(80, Number.isFinite(+amp) ? +amp : D.amp));
  const n = Math.max(1, Math.min(24, Math.round(Number.isFinite(+count) ? +count : D.count)));
  const sharp = shape === 'sharp', sign = phase === 'trough' ? -1 : 1;
  const f = sharp ? (p) => 1 - 4 * Math.abs(p - Math.round(p)) : (p) => Math.cos(2 * Math.PI * p);   // 1 = 마루(색이 맨 위까지)
  const y = (t) => +(A * (1 - sign * f(t * n)) / 2).toFixed(1);
  const steps = sharp ? 2 * n : Math.max(80, n * 24);   // 뾰족 = 꼭짓점만(정확한 각) · 둥근 = 촘촘한 꺾은선
  let d = `M0 ${y(0)}`;
  for (let i = 1; i <= steps; i++) { const t = i / steps; d += ` L${+(t * VB).toFixed(1)} ${y(t)}`; }
  return d + ` L${VB} ${H} L0 ${H} Z`;
}

// data-bridge-* 를 읽어 SVG를 (재)렌더 — 생성/파라미터변경/로드 시 호출 (divider applyDividerStyle 대응).
function renderBridgeBlock(block) {
  if (!block) return;
  if ('bridgeSharp' in block.dataset) delete block.dataset.bridgeSharp;  // 폐지된 레거시 키 정리(재직렬화 방지, 코덱스 Q5)
  const color = block.dataset.bridgeColor || BRIDGE_DEFAULTS.color;   // F6-2b 숨김 = 아래 svg style fill-opacity:0(색 키·path fill 그대로 · 패널이 path fill 을 바로 써도 숨김 유지)
  const width = parseFloat(block.dataset.bridgeWidth) || BRIDGE_DEFAULTS.width;
  const depth = parseFloat(block.dataset.bridgeDepth) || BRIDGE_DEFAULTS.depth;
  const _ar = parseFloat(block.dataset.bridgeArc);
  const arc = Number.isFinite(_ar) ? _ar : BRIDGE_DEFAULTS.arc;        // 곡률 (NaN 가드)
  const _hg = parseFloat(block.dataset.bridgeHeight);
  let height = Number.isFinite(_hg) ? _hg : BRIDGE_DEFAULTS.height;    // b5③ 높이 (NaN 가드)
  height = Math.max(20, Math.min(300, height));                       // 손상/붙여넣기 0 등 붕괴 방지 (코덱스 b5)
  block.style.height = height + 'px';                                 // aspect-ratio 대신 가변 높이
  const shape = block.dataset.bridgeShape === 'round' || block.dataset.bridgeShape === 'sharp' ? block.dataset.bridgeShape : 'v';   // 모르는 값 = V(옛 꼴)
  const path = shape === 'v' ? _buildBridgePath({ width, depth, arc })
    : _buildBridgeWavePath({ shape, amp: parseFloat(block.dataset.bridgeWaveAmp), count: parseFloat(block.dataset.bridgeWaveCount), phase: block.dataset.bridgeWavePhase });
  block.innerHTML = `<svg viewBox="0 0 860 90" width="100%" height="100%" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:100%${block.dataset?.fillHidden === '1' ? ';fill-opacity:0' : ''}"><path d="${path}" fill="${_escHtml(color)}"/></svg>`;   // 저장본 data-bridge-color → fill 속성(이스케이프)
}

// 브릿지는 토글 없이 '항상' full-bleed: 섹션 좌우패딩만큼 음수마진 + calc 확장 (gradient-block 정책과 동일).
function applyBridgeFullBleed(block) {
  if (!block) return;
  // 프레임 안 브릿지는 섹션 패딩 맥락이 없어 full-bleed 무의미 — free 만 빼면 stack 프레임 안 브릿지가 재오픈 때 섹션 패딩만큼 넓어진다(600→744)
  if (block.closest('.frame-block')) return;
  const inner = block.closest('.section-inner');
  if (!inner) return;
  const hasOverride = inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined;
  const padX = hasOverride ? (parseInt(inner.dataset.paddingX) || 0) : (window.state?.pageSettings?.padX || 0);
  if (padX > 0) {
    block.style.marginLeft  = -padX + 'px';
    block.style.marginRight = -padX + 'px';
    block.style.width = `calc(100% + ${padX * 2}px)`;
  } else {
    block.style.marginLeft = ''; block.style.marginRight = ''; block.style.width = '100%';
  }
}

/* 옮긴 뒤 새 자리의 규칙에 맞춘다 — 재오픈 때 받을 값과 같게. 섹션이면 full-bleed, 프레임이면 섹션 패딩 넓힘(calc)을 걷는다. px 폭은 그대로. 프레임을 통째로 옮기면 안 내려간다(옛 꼴을 안 바꾼다). 열기 길은 안 부른다. */
function settleMovedBridge(root) {
  const b = root?.classList?.contains('bridge-block') ? root : root?.classList?.contains('row') ? root.querySelector(':scope > .bridge-block') : null;
  if (!b) return;
  if (!b.closest('.frame-block')) { applyBridgeFullBleed(b); return; }
  if (b.style.width.includes('calc')) { b.style.marginLeft = ''; b.style.marginRight = ''; b.style.width = '100%'; }
}

function makeBridgeBlock(opts = {}) {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';
  const brg = document.createElement('div');
  brg.className = 'bridge-block'; brg.dataset.type = 'bridge';
  brg.id = genId('brg');
  brg.dataset.bridgeColor = opts.color || BRIDGE_DEFAULTS.color;
  brg.dataset.bridgeWidth = String(opts.width ?? BRIDGE_DEFAULTS.width);
  brg.dataset.bridgeDepth = String(opts.depth ?? BRIDGE_DEFAULTS.depth);
  brg.dataset.bridgeArc = String(opts.arc ?? BRIDGE_DEFAULTS.arc);
  brg.dataset.bridgeHeight = String(opts.height ?? BRIDGE_DEFAULTS.height);
  brg.style.width = '100%'; brg.style.lineHeight = '0'; brg.style.fontSize = '0';  // 높이는 renderBridgeBlock가 style.height로 설정(가변, b5③)
  renderBridgeBlock(brg);
  row.appendChild(brg);
  return { row, block: brg };
}

function addBridgeBlock(opts = {}) {
  if (_insertToFlowFrame(() => makeBridgeBlock(opts))) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeBridgeBlock(opts);
  insertAfterSelected(sec, row);
  bindBlock(block);
  applyBridgeFullBleed(block);   // 항상 full-bleed
  window.buildLayerPanel();
  try { window.selectBlock?.(block.id); } catch (_) {}
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function addGhostSection() {
  const canvas = document.getElementById('canvas');
  // 이미 ghost가 있으면 중복 추가 방지
  if (canvas.querySelector('.section-block[data-ghost]')) return;
  const ghost = document.createElement('div');
  ghost.className = 'section-block';
  ghost.dataset.ghost = 'true';
  ghost.id = genId('sec');
  ghost.style.display = 'none';
  ghost.innerHTML = `<div class="section-inner"></div>`;
  canvas.appendChild(ghost);
}

function addSection(opts = {}) {
  const canvas  = document.getElementById('canvas');
  // ghost 섹션이 있으면 먼저 제거
  canvas.querySelector('.section-block[data-ghost]')?.remove();
  const secList = canvas.querySelectorAll('.section-block');
  const newIdx  = secList.length + 1;

  const sec = document.createElement('div');
  sec.className = 'section-block'; sec.dataset.section = newIdx;
  sec.id = genId('sec');
  sec.dataset.overflowVisible = 'true';   // ★현빈 261123 E — 새 섹션 Clip content 기본 «끔»(밖 보임) · 저장 키 극성 그대로(키 없음 = 자름) ⇒ 키 없는 옛 저장본은 저장된 그대로 잘림 · 새로 만든 섹션만 키를 얹는다
  const secLabel = `Section ${String(newIdx).padStart(2,'0')}`;
  sec._name = secLabel;
  sec.dataset.name = secLabel;

  // 섹션 배경색 적용 (bg 옵션 또는 나중에 setSectionBg로 변경 가능)
  if (opts.bg) {
    sec.style.backgroundColor = opts.bg;
    sec.dataset.bg = opts.bg;
  }

  // sourceScratchIds — PM이 add_section/build_basic_section 호출 시 자동 출처 기록.
  // dataset.memo 에 "출처: sp_xxx, sp_yyy" 한 줄로 기록 (이미 메모가 있으면 append).
  if (Array.isArray(opts.sourceScratchIds) && opts.sourceScratchIds.length) {
    const safeIds = opts.sourceScratchIds
      .filter(id => typeof id === 'string' && /^sp_[A-Za-z0-9_-]+$/.test(id));
    if (safeIds.length) {
      const line = `출처: ${safeIds.join(', ')}`;
      if (typeof window.appendSectionMemoLine === 'function') {
        window.appendSectionMemoLine(sec, line);
      } else {
        // section-memo.js 미로드 폴백 (구버전 호환)
        sec.dataset.memo = (sec.dataset.memo ? sec.dataset.memo + '\n' : '') + line;
      }
    }
  }

  if (opts.skipDefaultBlock) {
    // 기본 h2+asset 블록 없이 빈 섹션 생성 (API 자동화용)
    const gapH = opts.paddingY !== undefined ? opts.paddingY : 100;
    sec.innerHTML = `
      <div class="section-hitzone"><span class="section-label">${secLabel}</span></div>
      <div class="section-toolbar">
        <button class="st-btn st-ai-fill-btn" onclick="openAIFillUI(this)" title="AI로 섹션 텍스트 채우기">${AI_FILL_ICON_SVG}</button>
        <button class="st-btn st-memo-btn" onclick="window.toggleSectionMemoPopover(this)" title="섹션 메모"><svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M7.4 1.5 H3 A1 1 0 0 0 2 2.5 V9.5 A1 1 0 0 0 3 10.5 H9 A1 1 0 0 0 10 9.5 V4.1"/><path d="M8.2 1.3 L10.7 3.8 L7.2 7.3 L5.6 7.7 L6 6.1 Z"/></svg></button>
      </div>
      <div class="section-inner">
        <div class="gap-block" data-type="gap" data-gap-auto="1" style="height:${gapH}px" id="${genId('gb')}"></div>
        <div class="gap-block" data-type="gap" data-gap-auto="1" style="height:${gapH}px" id="${genId('gb')}"></div>
      </div>`;
  } else {
    const _tfId = genId('ss'), _tbId = genId('tb');
    sec.innerHTML = `
      <div class="section-hitzone"><span class="section-label">${secLabel}</span></div>
      <div class="section-toolbar">
        <button class="st-btn st-ai-fill-btn" onclick="openAIFillUI(this)" title="AI로 섹션 텍스트 채우기">${AI_FILL_ICON_SVG}</button>
        <button class="st-btn st-memo-btn" onclick="window.toggleSectionMemoPopover(this)" title="섹션 메모"><svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M7.4 1.5 H3 A1 1 0 0 0 2 2.5 V9.5 A1 1 0 0 0 3 10.5 H9 A1 1 0 0 0 10 9.5 V4.1"/><path d="M8.2 1.3 L10.7 3.8 L7.2 7.3 L5.6 7.7 L6 6.1 Z"/></svg></button>
      </div>
      <div class="section-inner">
        <div class="gap-block" data-type="gap" data-gap-auto="1" style="height:100px" id="${genId('gb')}"></div>
        <div class="frame-block" data-text-frame="true" id="${_tfId}">
          <div class="text-block" data-type="heading" id="${_tbId}">
            <div class="tb-h2" contenteditable="false" data-placeholder="제목을 입력하세요" data-is-placeholder="true" style="font-family:'Pretendard', sans-serif">제목을 입력하세요</div>
          </div>
        </div>
        <div class="gap-block" data-type="gap" data-gap-auto="1" style="height:100px" id="${genId('gb')}"></div>
      </div>`;
  }

  // paddingX 적용 (section-inner에 좌우 padding)
  const inner = sec.querySelector('.section-inner');
  if (inner) {
    if (opts.paddingX !== undefined) {
      // 명시적 override: dataset에 저장 (페이지 설정 일괄적용 제외)
      inner.style.paddingLeft  = opts.paddingX + 'px';
      inner.style.paddingRight = opts.paddingX + 'px';
      inner.dataset.paddingX   = opts.paddingX;
    } else {
      // 페이지 기본 padX 상속 (dataset 미설정 → 페이지 슬라이더로 일괄조절 가능)
      const pagePadX = window.state?.pageSettings?.padX;
      if (pagePadX) {
        inner.style.paddingLeft  = pagePadX + 'px';
        inner.style.paddingRight = pagePadX + 'px';
      }
    }
    // padXExcludesAsset 플래그가 켜져 있으면 신규 섹션의 asset-block에도 시각적으로 즉시 적용
    // (가) 설계: dataset.usePadx 박지 않음 — 글로벌 디폴트 추종.
    if (window.state?.pageSettings?.padXExcludesAsset) {
      const hasOverride = inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined;
      const px = hasOverride ? parseInt(inner.dataset.paddingX) : (window.state.pageSettings.padX || 0);
      if (px > 0) {
        inner.querySelectorAll('.asset-block').forEach(ab => {
          ab.style.marginLeft  = -px + 'px';
          ab.style.marginRight = -px + 'px';
          ab.style.width = `calc(100% + ${px * 2}px)`;
        });
      }
    }
  }

  // 히스토리 스냅샷은 새 섹션 삽입 '前' 캔버스를 캡처해야 한다 (push-before 관용구).
  // deleteSection이 sec.remove() 前에 pushHistory하는 것과 대칭 — 첫 ⌘Z 1회로 삭제 복원.
  // (ghost 섹션은 위에서 이미 제거됐고, 신규 sec은 아직 DOM에 안 붙어 스냅샷에서 빠짐)
  window.pushHistory();

  // 위치 지정: opts.beforeId / opts.afterId 우선, 없으면 selected → 끝
  let placed = false;
  if (opts.beforeId) {
    const ref = document.getElementById(opts.beforeId);
    if (ref && ref.classList.contains('section-block')) { ref.before(sec); placed = true; }
  }
  if (!placed && opts.afterId) {
    const ref = document.getElementById(opts.afterId);
    if (ref && ref.classList.contains('section-block')) { ref.after(sec); placed = true; }
  }
  if (!placed) {
    const selectedSec = document.querySelector('.section-block.selected');
    if (selectedSec) selectedSec.after(sec);
    else canvas.appendChild(sec);
  }

  // 이벤트 바인딩
  sec.addEventListener('click', e => {
    e.stopPropagation();
    window.selectSectionWithModifier(sec, e);
    const row = e.target.closest('.row');
    // row 빈 여백 클릭은 row-active 제외 — 섹션 선택만 (fix(section-select), 판정=editor.js isRowMarginClick)
    if (row && !window.isRowMarginClick?.(row, e) && !e.target.closest('.text-block, .asset-block, .gap-block, .col-placeholder, .icon-circle-block, .table-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .label-group-block, .icon-text-block, .qa-block')) {
      document.querySelectorAll('.row.row-active').forEach(r => r.classList.remove('row-active'));
      row.classList.add('row-active');
      if (window.syncLayerRow) window.syncLayerRow(row);
    }
  });
  window.bindSectionDelete(sec);
  window.bindSectionOrder(sec);
  bindSectionDropZone(sec);
  // bindSectionHitzone은 hz.cloneNode(true)로 label을 교체하므로
  // 반드시 bindSectionHitzone 이후에 bindSectionDrag를 호출해야 함 (FIX-SD-01)
  if (window.bindSectionHitzone) window.bindSectionHitzone(sec);
  bindSectionDrag(sec);
  sec.querySelectorAll('.text-block, .asset-block, .gap-block, .icon-circle-block, .table-block, .label-group-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .icon-text-block, .shape-block, .vector-block, .step-block, .chat-block, .laurel-block, .zoom-block, .qa-block, .coupon-block, .cert-block, .slide-block, .quote-block, .radial-block').forEach(b => bindBlock(b)); /* bind-list:NEW_SECTION */
  sec.querySelectorAll('.frame-block').forEach(ss => window.bindFrameDropZone?.(ss));
  if (window.bindVariationToolbarBtn) window.bindVariationToolbarBtn(sec);
  /* ★🔓 보호 단추를 «만들 때» 심는다 (T-094 ⒜⒝ · 2026-09-22 실앱 실측).
     왜 — 심는 곳이 _hydrateAllSectionsForProtection(로드 때 ＋ +1500ms) «둘뿐»이라,
     그 뒤에 만든 섹션은 단추가 «아예 없었다». ⌘Z(rebindAll)가 지나가도 안 생겼다.
     실측(포트 9626): 이 판에서 만든 섹션 4개 전부 st-protected-btn 0개 ·
       손으로 hydrate 를 부르니 그제야 생김 ⇒ 「없다」가 아니라 «부르는 데가 없다».
     ⛔그런데 앱은 「🔒 버튼으로 보호 해제 후 삭제하세요」(js/editor.js)라고
       «없는 단추»를 가리킨다 — 안내문이 가리키는 자리를 실제로 있게 만든다.
     ★자리는 _ensureProtectionButton 이 스스로 정한다(📝 다음). ab 는 「🔒 없으면 📝」
       다음에 붙으므로 이 줄이 «앞이든 뒤든» 정착 차례는 [📝,🔓,A/B,✨] 로 같다(T-140). */
  if (window._ensureProtectionButton) window._ensureProtectionButton(sec);

  // GAP-003: 전체 레이어패널 재구성(O(n)) 대신 신규 섹션 행만 증분 추가(O(1)). 미지원 시 폴백.
  if (window.appendLayerSection) window.appendLayerSection(sec);
  else window.buildLayerPanel();
  window.selectSection(sec);
  sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.maybeAddNewSectionToScope(sec.id);
  return sec;
}

/* ★t13C-03 유튜브 썸네일 프리셋(관리자만 · 현빈 Q1·Q2·Q8 권장안 · 261119) — 높이 484 로 핀 박은 섹션 + 표시 data-thumb="youtube".
   폭 1280 으로 내보내면 1280×720(js/io/export-image.js YT_THUMB_*). 새 블럭 종류 0 · 새 캔버스 0.
   ★기록 = 한 걸음 — 안의 addSection(지역 함수 · 감싸기 밖)이 push-before · 끝 표본은 insert-history EXTRA 감싸기가 핀 «뒤»에 찍는다(⌘Z 한 번에 섹션째). */
const YT_THUMB_SEC_H = 484;
function addYoutubeThumbSection() {
  const sec = addSection();
  if (!sec) return null;
  sec.style.minHeight = '';
  sec.style.height = YT_THUMB_SEC_H + 'px';
  sec.dataset.heightPin = 'true';
  sec.dataset.thumb = 'youtube';
  window.renderSectionHeights?.();
  window.showSectionProperties?.(sec);   // 패널을 핀 값·1280/JPG 기본으로 다시 그린다
  window.triggerAutoSave?.();
  return sec;
}
/* ★«ytb_» 이스터에그(현빈 261123 · 0.9.14 탭 47행 ytb_t1-01 원문 → 0.9.13 GO) — 컴포넌트 메뉴 «YouTube 썸네일» 입구는 걷고, 섹션(레이어) 이름이
   «ytb_» 로 시작하면 그 섹션이 썸네일 섹션이 된다(위 addYoutubeThumbSection 과 같은 표시 · 핀 484 · 패널 기본 1280/JPG · 전체 내보내기 제외 = 기존 data-thumb 동작 재사용).
   ★기존 섹션도 이름만 바꾸면 켜짐 · 접두어를 떼면 원상복구(data-thumb 걷고 높이 = «켜기 전» 값 · 그 값은 data-thumb-prev 로 저장본에 남아 다시 연 뒤 떼도 맞다).
   ★끄기는 «앞 이름이 ytb_ 였을 때만» — 옛 메뉴로 만든 썸네일(이름 무관)을 엉뚱한 이름 바꾸기로 꺼 버리지 않는다.
   게이트 = 다른 이스터에그와 같은 isEasterEggEnabled('youtubeThumb')(설정 › 이스터에그 · 기본 켬). 부르는 자 = layer-panel.js 섹션 이름 바꾸기(끝 표본 pushHistory «앞» = ⌘Z 한 칸). */
function applyYoutubeThumbName(sec, prevName = '') {
  /* ★일반 사용자도(현빈 261123 «관리자 조건 걷기») — 게이트 = 이스터에그 설정(youtubeThumb) 하나 · 관리자 판정(animGifVisible) 없음 */
  if (!sec || window.isEasterEggEnabled?.('youtubeThumb') === false) return false;
  const want = /^ytb_/i.test(sec.dataset.name || ''), is = sec.dataset.thumb === 'youtube';
  if (want && !is) {
    sec.dataset.thumbPrev = JSON.stringify({ h: sec.style.height || '', minH: sec.style.minHeight || '', pin: sec.dataset.heightPin ?? null });
    sec.style.minHeight = ''; sec.style.height = YT_THUMB_SEC_H + 'px';
    sec.dataset.heightPin = 'true'; sec.dataset.thumb = 'youtube';
  } else if (!want && is && /^ytb_/i.test(prevName)) {
    let pv = null; try { pv = JSON.parse(sec.dataset.thumbPrev || 'null'); } catch (_) { pv = null; }
    delete sec.dataset.thumb; delete sec.dataset.thumbPrev;
    sec.style.height = pv?.h || ''; sec.style.minHeight = pv?.minH || '';
    if (pv?.pin) sec.dataset.heightPin = pv.pin; else delete sec.dataset.heightPin;
  } else return false;
  window.renderSectionHeights?.();
  if (sec.classList.contains('selected')) window.showSectionProperties?.(sec);   // 패널 내보내기 기본(1280/JPG ↔ 860/PNG)을 다시 그린다
  return true;
}

/* ── Secret Block (Figma 패스스루 컴포넌트) ── */
function makeJokerBlock(opts = {}) {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const sb = document.createElement('div');
  sb.className = 'joker-block';
  sb.id = genId('sb');
  sb.dataset.type = 'joker';

  const svgContent = opts.svg || '';
  const label = opts.label || 'Figma Component';
  const origW = opts.width || 860;
  const origH = opts.height || 200;

  const origX = opts.x || 0;
  const origY = opts.y || 0;
  sb.dataset.origWidth  = String(origW);
  sb.dataset.origHeight = String(origH);
  sb.dataset.offsetX    = String(origX);
  sb.dataset.offsetY    = String(origY);
  sb.dataset.label      = label;
  if (origX || origY) sb.style.transform = `translate(${origX}px, ${origY}px)`;
  if (svgContent) sb.dataset.svg = svgContent;

  sb.innerHTML = `
    <div class="joker-block-inner" style="width:100%;">
      <div class="joker-block-svg" style="width:${origW}px;height:${origH}px;display:block;line-height:0;">
        ${svgContent || `<div style="width:${origW}px;height:${origH}px;background:#f0f0f0;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:13px;">SVG 없음</div>`}
      </div>
    </div>`;

  row.appendChild(sb);
  return { row, block: sb };
}

function addJokerBlock(opts = {}) {
  // 이스터에그 토글 off 시 조커 블록 생성 차단 (콘솔/Figma 호출 무관)
  if (window.isEasterEggEnabled && !window.isEasterEggEnabled('jokerBlock')) return;
  // 서브섹션 활성화 상태: absolute 위치로 직접 삽입 (Figma 좌표 재현)
  const _jokerSS = resolveInsertFrame(window._activeFrame);
  if (_jokerSS) {
    const ss = _jokerSS;
    const { block } = makeJokerBlock(opts);
    block.style.position = 'absolute';
    block.style.left = `${opts.x || 0}px`;
    block.style.top  = `${opts.y || 0}px`;
    block.style.transform = ''; // absolute 모드에서는 transform 사용 안 함
    ss.appendChild(block);
    bindBlock(block);
    window.buildLayerPanel();
    return;
  }
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeJokerBlock(opts);
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  window.selectSection(sec);
}

/* ── Frame Block ── */
// U7(BL-CDD-07·BL-019): 컨테이너 데코 — 테두리 카드(bordered-card)·좌측 강조바 인용(blockquote-accent)·
// 인너카드 패딩. 인라인 스타일이라 직렬화/복붙/export에 그대로 영속.
function _frameDecorCss(ss, opts) {
  let css = '';
  if (opts.border && typeof opts.border === 'object') {
    const bw = Number(opts.border.width) || 1;
    const bc = (typeof opts.border.color === 'string' && opts.border.color.length <= 64) ? opts.border.color : '#dddddd';
    ss.dataset.borderW = String(bw);
    ss.dataset.borderColor = bc;
    css += `border:${bw}px solid ${bc};`;
  }
  if (opts.accentBar && typeof opts.accentBar === 'object') {
    const aw = Number(opts.accentBar.width) || 4;
    const ac = (typeof opts.accentBar.color === 'string' && opts.accentBar.color.length <= 64) ? opts.accentBar.color : '#2d6fe8';
    ss.dataset.accentW = String(aw);
    ss.dataset.accentColor = ac;
    css += `border-left:${aw}px solid ${ac};`;
  }
  if (opts.padding !== undefined && Number.isFinite(Number(opts.padding))) {
    const p = Math.max(0, Number(opts.padding));
    ss.dataset.padding = String(p);
    css += `padding:${p}px;`;
  }
  return css;
}

function makeFrameBlock(opts = {}) {
  const ss = document.createElement('div');
  ss.className = 'frame-block';
  ss.id = genId('ss');

  if (opts.fullWidth) {
    // fullWidth 모드: 이중 배경 섹션용. 플로우 레이아웃, height: auto
    // 기본 흰색 — frame은 section과 시각 구분되어야 함 (Figma 등 기본 패턴)
    const bg = opts.bg || '#ffffff';
    ss.dataset.bg = bg;
    ss.dataset.fullWidth = 'true';
    let css = `background:${bg};width:100%;box-sizing:border-box;`;
    if (opts.radius !== undefined) {
      ss.dataset.radius = String(opts.radius);
      css += `border-radius:${opts.radius}px;overflow:hidden;`;
    }
    css += _frameDecorCss(ss, opts);
    ss.style.cssText = css;
  } else {
    // freeLayout 모드: 자유배치 프레임 (기본값) — absolute 자식
    const bg = opts.bg || '#ffffff';
    ss.dataset.bg = bg;
    ss.dataset.freeLayout = 'true';
    ss.dataset.width = '860';
    ss.dataset.height = '520';
    ss.dataset.padY = '0';
    let css = `background:${bg};padding:0;width:860px;max-width:100%;margin:0 auto;min-height:520px;height:520px;`;
    if (opts.radius !== undefined) {
      ss.dataset.radius = String(opts.radius);
      css += `border-radius:${opts.radius}px;overflow:hidden;`;
    }
    css += _frameDecorCss(ss, opts);
    ss.style.cssText = css;
  }
  return ss;
}

/* freeLayout 텍스트프레임 width를 콘텐츠 폭으로 클램프(asset/icon makeAbsolute와 통일).
   tf는 이미 DOM(부모 freeLayout 프레임)에 append된 상태여야 정확히 측정됨.
   - 중앙/우측/양끝 정렬 텍스트(헤드라인 등)는 전폭 의도 → '100%' 유지(예외)
   - 그 외 좌측정렬/기본은 콘텐츠 실측 폭을 min(content, 프레임폭)px로 클램프
   - inline style.width와 dataset.width를 함께 동기화(HTML outerHTML 영속 + 로드 반영)
   반환: 적용한 width 문자열('100%' 또는 'NNNpx') */
/* ★3번째 칸 `opts.fitWhenCentered` (①-나 · 현빈 2026-10-11):
     「자유배치 프레임에 ★처음 넣은 텍스트의 폭」과 「★끌고 난 뒤의 폭」이 달라서, ★★후자(글자 길이 폭)로 통일해 달라.
   ★실측(두 끝):  넣을 때 ★860(`width:100%`) · ★끌고 난 뒤 ★183px(`dataset.width='183'`) — 같은 글자인데 ★아웃라인만 677px 넓었다.
   ★★후자를 만드는 자는 `js/block-drag.js` `_fitFullWidthTextFrame` 이고, ★재는 자는 ★이미 ★하나다(`fitContentWidthPx`).
     ⇒ ★그래서 ★새 함수를 ★만들지 않는다. ★아래 center 갈래를 ★이 칸으로 ★건너뛰게만 해, ★폭을 ★한 자리에서 ★센다.
   ⛔기본은 ★거짓이다 — ★정렬이 center/right 면 ★100% 가 ★기존 뜻이고, ★그 뜻을 ★읽는 자가 ★있다
     (`block-drag.js:770` `_fullWidthTf` · `props/prop-text.js:89`). ★켜는 자는 ★★한 자리(자유배치 «추가» 길)뿐이다. */
function _clampTextFrameWidth(tf, frameEl, opts = {}) {
  if (!tf || tf.dataset.textFrame !== 'true') return tf && tf.style.width;
  // 정렬 확인 — text-block 또는 내부 콘텐츠 요소의 textAlign
  const tb = tf.querySelector('.text-block, [class^="tb-"]');
  const contentEl = tf.querySelector('[class^="tb-"]') || tb;
  const align = (contentEl && contentEl.style.textAlign)
    || (tb && tb.style.textAlign)
    || tf.style.textAlign
    || 'left';
  if ((align === 'center' || align === 'right' || align === 'justify') && !opts.fitWhenCentered) {
    tf.style.width = innerFullWidth(frameEl);   // F5: 여백이 있으면 안쪽 상자 폭(dataset 은 '100%' 의미 그대로)
    tf.dataset.width = '100%';
    return tf.style.width;
  }
  /* ★`fitWhenCentered` 면 ★여기로 ★떨어져 ★아래 ★내용폭 측정을 ★그대로 ★탄다 —
     ★글자 ★정렬값은 ★★안 건드린다(현빈 2026-09-05 의 center 는 ★그대로 살아 있고,
     ★자리는 ★부르는 쪽의 `_placeAtFrameCenter` 가 ★정한다). */
  // 프레임 가용 폭(클램프 상한)
  const _fp = framePadding(frameEl);   // F5: 안쪽 여백 안에서만 자란다
  const frameW = ((frameEl && frameEl.clientWidth) || 860) - _fp.l - _fp.r;
  // 콘텐츠 실측: 측정 동안 width를 fit-content로 잠시 풀어 자연 폭 산출
  const prevWidth = tf.style.width;
  /* ★2026-10-10 — ★재는 자를 ★`fitContentWidthPx`(frame-geometry.js) ★하나로 모았다(★block-drag 의 D3 와 ★같은 자).
     ★예전엔 ★«offsetWidth 를 정수로 반올림한 값» 였고, ★그 ★내림이 ★「1줄 → 2줄」을 ★만들었다.
     ★`tf` 로 못 재면(0) ★예전처럼 ★`tb` 로 떨어진다 — ★그 폴백은 ★그대로 둔다. */
  let contentW = fitContentWidthPx(tf);
  if (!contentW) contentW = (tb && tb.offsetWidth) || 0;
  // box-sizing:border-box이므로 패딩 포함 offsetWidth가 곧 프레임 폭
  if (!contentW || contentW <= 1) {
    // 측정 실패 시 안전하게 원복
    tf.style.width = prevWidth || innerFullWidth(frameEl);
    return tf.style.width;
  }
  const w = Math.min(contentW, frameW);
  tf.style.width = w + 'px';
  tf.dataset.width = String(w);
  return tf.style.width;
}

/* freeLayout 프레임 «중앙»에 자식 하나를 놓는다 (수평·수직 «둘 다»).
   ★«중앙»의 정의는 frameAlignOffset 하나 — props/prop-frame.js 의 정렬 버튼(_setAlign)이
     쓰는 것과 «같은 술어»다. 두 벌로 갈라지면 「가운데 정렬했는데 자리가 다르다」가 난다.
   ⚠️el 은 이미 frame 에 append 되어 있어야 한다(offsetWidth/Height 실측 필요).
     텍스트프레임은 _clampTextFrameWidth 로 폭이 확정된 «뒤»에 불러야 한다.
   같은 자리에 형제가 이미 있으면 +20px 대각선 캐스케이드(붙여넣기 관례와 동일). */
function _placeAtFrameCenter(el, frame) {
  if (!el || !frame) return null;
  // (c) 「중앙」의 기준 = 프레임의 «보여지는» 폭/높이 — 축 선택 근거는 frameVisibleSize 주석 참조.
  const fv = frameVisibleSize(frame);
  const _pad = framePadding(frame);   // F5: 자유 프레임 «안쪽 여백» 안의 중앙
  const off = frameAlignOffset(fv.w, fv.h,
                               el.offsetWidth, el.offsetHeight, 'center', 'center', _pad);
  // ★삽입 경로에서만 «음수 클램프» — 공유 술어(frameAlignOffset)는 클램프하지 않는다.
  //   실측(2026-09-05): 에셋 프리셋은 780px 인데 기본 프레임은 520px 이라 순수 중앙은
  //   top:-130px 이 되고, 프레임 overflow:hidden 이 «방금 넣은 이미지의 윗부분»을 잘랐다.
  //   정렬 «버튼»(prop-frame _setAlign)은 사용자가 의도적으로 누른 것이라 음수를 허용하지만,
  //   «삽입 기본값»이 블록을 프레임 밖으로 밀어내면 안 된다 → 여기서만 0으로 막는다.
  off.left = Math.max(off.left, _pad.l); off.top = Math.max(off.top, _pad.t);   // 안쪽 여백이 바닥(F5) — 여백 0 이면 옛 식 그대로
  const baseL = Math.max(0, off.left);
  const baseT = Math.max(0, off.top);
  const occupied = [...frame.children]
    .filter(c => c !== el && !c.classList.contains('frame-resize-handle') && c.style.position === 'absolute')
    .map(c => ({ left: parseInt(c.style.left) || 0, top: parseInt(c.style.top) || 0 }));
  const pos = cascadeIfOccupied(baseL, baseT, occupied);
  /* ★캐스케이드는 «비켜놓기»지 «밀어내기»가 아니다 — 프레임 밖으로 나가면 안쪽으로 되돌린다.
     실측(2026-09-05, 고치기 전): 폭 100% 인 텍스트프레임(빈 줄)을 두 번 넣으면 둘째가
     left:20px 이 되고 박스가 오른쪽으로 20px 삐져나가 «가운데»가 20px 어긋났다.
     글자 중앙정렬을 기본으로 켜면(폭 100%) 이 자리를 «모든» 텍스트가 지나간다.
     X 로 비킬 자리가 없으면(가득 찬 폭) X 는 0 으로 되돌리고 Y 캐스케이드만 남긴다
     — 두 형제의 top 이 20px 다르므로 «완전히 겹치는» 일은 그대로 막힌다. */
  const left = Math.max(_pad.l, clampLeftIntoFrame(pos.left, fv.w - _pad.r, el.offsetWidth));
  el.style.left = left + 'px';
  el.style.top  = pos.top  + 'px';
  return { left, top: pos.top };
}

/* freeLayout inner 안에서 absolute 블록들을 아래로 쌓을 Y 좌표 계산 */
function _calcFreeLayoutStackY(inner) {
  const absEls = [...inner.querySelectorAll(':scope > *')].filter(el => el.style.position === 'absolute');
  if (!absEls.length) return Math.max(20, framePadding(inner).t);   // F5: 위 여백 아래에서 시작
  const last = absEls[absEls.length - 1];
  return Math.round(parseInt(last.style.top || '0') + (last.offsetHeight || 60) + 16);
}

/* sub-section이 활성화된 경우 블록 삽입 — freeLayout(B모드) / fullWidth(플로우) 분기 */
function _insertToFlowFrame(makeBlockFn, opts = {}) {
  /* ★G19 — opts.into: 넣을 «그릇»을 부르는 쪽이 직접 준다(그리드 밑 .grd-children). 함수로 받는다 —
     그릇은 «넣기 직전»(pushHistory 뒤)에 만들어야 시작 표본에 빈 그릇이 안 찍힌다. 그릇은 흐름이라 A 모드만 탄다.
     ⛔새 길을 만들지 않는다 — 아래 A 모드(선택된 자식 뒤 / 끝에 붙이기 · bindBlock · 레이어) 그대로다. */
  const _into = typeof opts.into === 'function' ? opts.into : null;
  if (_into) {
    window.pushHistory();
    const result = makeBlockFn();
    if (!result) { window.buildLayerPanel(); return true; }
    return _appendFlowChild(_into(), result);
  }
  // ★도형 래퍼가 활성이어도 그 «안»에 넣지 않는다 — 한 단계 위 실제 프레임(없으면 섹션 레벨 폴백)
  const ss = _insFrameGate(resolveInsertFrame(window._activeFrame));
  if (!ss) return false;

  /* banner-preset 외곽은 컴포넌트 단위로 취급 — 직접 자식 추가 받지 않음.
     사용자가 inner를 drill-in하면 inner가 _activeFrame이 되어 그쪽으로 추가됨. */
  if (ss.dataset.bannerPreset) return false;

  /* ── B 모드: 자유배치 프레임 ── */
  if (ss.dataset.freeLayout === 'true') {
    window.pushHistory();
    const result = makeBlockFn();
    if (!result) return true;
    const isRowBlock = !!(result.row && result.block);
    const block = isRowBlock ? result.block : result;
    // opts에 x/y/width가 있으면 절대좌표 고정, 없으면 자동 스택
    const hasAbsCoords = (opts.x !== undefined || opts.y !== undefined || opts.width !== undefined);
    const stackY = hasAbsCoords ? (opts.y ?? 0) : _calcFreeLayoutStackY(ss);
    const leftPx = hasAbsCoords ? (opts.x ?? 0) : framePadding(ss).l;   // F5
    // opts.width 없으면 preset이 설정한 width 유지 (logo 등 고정 너비 preset 보호)
    const _fillsFrame = !opts.width && !(block.style.width && block.style.width !== '100%');
    const widthVal = opts.width ? opts.width + 'px' : (!_fillsFrame ? block.style.width : innerFullWidth(ss));   // F5: 100% 는 안쪽 상자 폭
    block.style.position = 'absolute';
    block.style.left     = leftPx + 'px';
    block.style.top      = stackY + 'px';
    block.style.width    = widthVal;
    block.style.transform = '';
    if (hasAbsCoords) {
      block.dataset.offsetX = leftPx;
      block.dataset.offsetY = stackY;
    }
    ss.appendChild(block);
    /* ★F3(2026-10-03) — 그리드는 위 '100%' 기본을 그대로 두면 폭 = 프레임 폭 → T-088 클램프 x 범위 [0,0](수직만 움직임).
       폭은 그리드 폭 모델로 준다(opts.width 가 있으면 그 값을 키로). 규칙은 grid-block.js fitGridWidthToFreeFrame 한 곳.
       append «뒤»라 프레임 폭을 잰다 · 아래 중앙 놓기가 줄어든 폭으로 가운데를 잡는다. */
    if (block.classList.contains('grid-block')) window.fitGridWidthToFreeFrame?.(block, ss, opts.width);
    /* ⓑ(지디 261125 · FigCraft crates/layout/src/lib.rs:186-192 «흐름 부모 없음 = Fill → Fixed») — 자유 프레임에 «새로» 넣은 블럭의 꽉 폭(100%·calc)을
       지금 안쪽 상자 폭 px 로 굳힌다(끌어 넣기·붙여넣기와 같은 꼴 · 28). append «뒤» 잰다 · clientWidth = 배율 무관 모델 px. ⛔옛 문서 다시 열기는 이 길을 안 지난다. */
    else if (_fillsFrame) { const _p = framePadding(ss); block.style.width = Math.max(1, Math.round(ss.clientWidth - _p.l - _p.r)) + 'px'; }
    // #3 «블록을 프레임 중앙에 놓기» — 좌표 미지정 삽입의 기본값을 프레임 중앙으로.
    // append «뒤»에 불러야 offsetWidth/Height 가 실측된다. hasAbsCoords(MCP·명시좌표)면 유지.
    if (!hasAbsCoords) _placeAtFrameCenter(block, ss);
    bindBlock(block);
    block.setAttribute('draggable', 'false');
    window.buildLayerPanel();
    return true;
  }

  /* ── A 모드: fullWidth 플로우 레이아웃 ── */
  if (ss.dataset.fullWidth !== 'true') return false;
  window.pushHistory();
  const result = makeBlockFn();
  if (!result) { window.buildLayerPanel(); return true; }
  return _appendFlowChild(ss, result);
}

/* 흐름 그릇(fullWidth 프레임 · G19 그리드 .grd-children)에 makeBlockFn 의 결과를 붙인다 — A 모드 «한 벌». */
/* ★E122(2026-10-05) — 사용자가 «정렬 단추로» 가로 정렬을 준 스택 프레임에 새로 넣는 것은 그 정렬을 따른다.
   실측: 「왼쪽」 뒤 새 에셋(small·logo)·아이콘서클·아이콘텍스트·도형이 가운데로 섰다(단추를 «다시» 누르면 왼쪽 — 그 자리가 기준).
   ★dataset.alignItems 가 «있을 때만» — 정렬 단추·MCP updateFrame·modal-frameify 만 쓴다(코드독해). 손 안 댄 프레임은 종전 그대로.
   규칙은 frame-geometry.js applyFrameHAlignToChild 한 벌(단추와 같은 것). 자유배치 프레임은 좌표 갈래라 여기 안 온다. */
/* ★H11(2026-10-05) — 툴바 add* 의 «프레임 갈래» 문지기. 판정은 drag-utils.js frameTakesInsert 한 자리(여기선 부르기만):
   프레임을 «오브젝트로» 골랐으면 null → 각 add* 는 섹션 레벨 길(insertAfterSelected)로 떨어지고, 그 길이 «다음 형제»에 둔다.
   ⚠️import 줄은 안 바꾼다(단위 시험 여럿이 이 파일 import 줄을 글자로 갈아 끼운다) — window 로 부른다. */
function _insFrameGate(f) {   // f = resolveInsertFrame 으로 «이미 해석한» 프레임(해석 한 줄 불변식은 각 자리에 그대로 — shape-frame-wiring ②)
  return (f && typeof window.frameTakesInsert === 'function' && !window.frameTakesInsert(f)) ? null : f;
}

function _followFrameHAlign(host, el) {
  if (!host || !el || host.dataset.freeLayout === 'true') return;
  const ai = host.dataset.alignItems;
  if (ai === 'flex-start' || ai === 'center' || ai === 'flex-end') applyFrameHAlignToChild(el, ai);
}

function _appendFlowChild(ss, result) {
  // makeBlockFn이 { row, block } 또는 block(gap) 반환
  const newEl = result.row || result;
  const innerBlock = result.block || result;

  // 활성 프레임 안에서 선택된 자손이 있으면 그것을 품은 직계 자식 다음 sibling으로 삽입.
  // 선택된 자손이 없거나 활성 프레임 자체만 선택된 경우 끝에 append.
  let refChild = null;
  const selList = ss.querySelectorAll('.selected');
  if (selList.length) {
    let cur = selList[selList.length - 1];
    while (cur && cur.parentElement !== ss) cur = cur.parentElement;
    if (cur && cur.parentElement === ss && cur !== newEl) refChild = cur;
  }
  if (refChild) ss.insertBefore(newEl, refChild.nextSibling);
  else ss.appendChild(newEl);
  _followFrameHAlign(ss, newEl);
  bindBlock(innerBlock);
  window.buildLayerPanel();
  return true;
}

/* ═══ G19 「＋ 블럭 넣기 ▾」 — 그리드 «밑»(.grd-children)에 블럭 하나를 넣는다 ═══════════════
 * ★넣는 길은 _insertToFlowFrame 그대로(opts.into 만 준다 — 새 길 금지). 그릇은 «넣기 직전»에 만든다.
 * ★삽입 래퍼 둘(js/insert-history.js 끝 표본 · js/insert-select.js 새 블럭 선택)이 감싼다 — 로스터 EXTRA 한 줄
 *   (이름이 …Block 이 아닌 까닭은 그 EXTRA 줄 주석). ⛔입구 안에서 끝 표본·선택을 따로 하지 않는다(js/CLAUDE.md).
 * ★블럭 선택 + T/G/K 는 여전히 «그리드 뒤 형제»다(insert-anchor G3 계약 무변경) — 자식은 이 입구로만 넣는다.
 * @param {string|Element} grid  그리드 블럭(또는 id)
 * @param {'body'|'h2'|'image'|'gap'} kind */
export const GRID_CHILD_KINDS = ['body', 'h2', 'image', 'gap'];
function addGridChild(grid, kind = 'body') {
  const g = typeof grid === 'string' ? document.getElementById(grid) : grid;
  if (!g || !g.classList?.contains('grid-block') || !GRID_CHILD_KINDS.includes(kind)) return null;
  let made = null;
  _insertToFlowFrame(() => {
    if (kind === 'gap') {
      const gb = makeGapBlock();
      gb.style.height = '40px'; gb.dataset.h = 40;
      made = gb;
      return gb;
    }
    if (kind === 'image') {
      const r = makeAssetBlock();
      made = r.block;
      return r;
    }
    const { block } = makeTextBlock(kind);
    const tf = _makeTextFrame();
    applyTextOpts(block, tf, {}, kind);
    tf.appendChild(block);
    made = block;
    return { row: tf, block };
  }, { into: () => window.ensureGridKidsBox(g) });
  return made ? { block: made } : null;
}
window.addGridChild = addGridChild;

/* ═══ G14 「＋ 블럭 넣기 ▾」 — 서클 에셋블럭의 «원 안»(.icb-circle > .icb-children)에 블럭 하나를 넣는다 ═══════════════
 * ★길은 addGridChild 와 같다 — _insertToFlowFrame(opts.into) · 그릇은 «넣기 직전»(pushHistory 뒤)에 만든다(js/icb-children.js).
 * ★삽입 래퍼 둘(insert-history 끝 표본 · insert-select 새 블럭 선택)이 감싼다 — 로스터 EXTRA 한 줄(이름이 …Block 이 아닌 까닭도 같다).
 * ★글자는 가운데 정렬로 넣는다(원 한가운데라서) — 글자 블럭 «자기» 속성이라 사람이 바꿀 수 있다.
 * ★아이콘은 row 없이 맨몸으로 넣는다 — 그릇이 가운데 정렬 flex 라 row(폭 100%) 안에 두면 왼쪽에 붙는다. 고르기는 아이콘 패널 「교체」.
 * @param {string|Element} circle  서클 블럭(또는 id)
 * @param {'body'|'h2'|'icon'} kind */
function addCircleChild(circle, kind = 'body') {
  const c = typeof circle === 'string' ? document.getElementById(circle) : circle;
  if (!c || !c.classList?.contains('icon-circle-block')) return null;
  return _addCircleKid(() => window.ensureIcbKidsBox(c), kind);
}

/* ★원 위에 블럭 하나를 «담는 몫» 한 벌 — G14 서클 에셋(addCircleChild)·t5-12ⓑ 그리드 원(addGridCircleChild) 공용.
 * ★종류 = ICB_CHILD_KINDS(body·h2·icon) · 글자는 가운데 정렬 · 아이콘은 row 없이 맨몸(그릇이 가운데 flex) — G14 그대로.
 * ★넣는 길 = _insertToFlowFrame(opts.into) 하나(⛔새 길 금지) · 그릇은 into 가 «넣기 직전»에 만든다. */
function _addCircleKid(ensureBox, kind = 'body') {
  if (!(window.ICB_CHILD_KINDS || []).includes(kind)) return null;
  let made = null;
  _insertToFlowFrame(() => {
    if (kind === 'icon') {
      const { block } = window.makeIconifyBlock('', '', 64);
      made = block;
      return block;
    }
    const { block } = makeTextBlock(kind);
    const tf = _makeTextFrame();
    applyTextOpts(block, tf, { align: 'center' }, kind);
    tf.appendChild(block);
    made = block;
    return { row: tf, block };
  }, { into: ensureBox });
  return made ? { block: made } : null;
}

/* ═══ ★t5-12ⓑ ㉮ 「＋ 블럭 넣기 ▾」 — 그리드 «원 줄» 위(.grd-img-circle > .grd-circle-kids)에 블럭 하나 ═══════════════
 * ★현빈 원문: 「원형이미지에 글자는 어떻게 추가 삽입하는지? 현재는 우측패널에서만 한줄만 가능한데 블럭추가가 필요함」.
 * ★원은 DOM 블럭이 아니라 «모델 줄»이고 renderGridBlock 이 칸을 다시 그린다 ⇒ 그릇은 줄의 «변하지 않는 이름» line.id 로 제 원을 찾는다.
 *   이름은 «처음 얹을 때» 매긴다(그 전 줄·옛 저장본은 키 0 ⇒ 바이트 동일). 이미 있고 하나뿐이면 그대로 · 겹치면(줄 복제) 새로.
 * ★담는 몫은 _addCircleKid 한 벌(G14 와 같은 것).
 * @param {string|Element} grid  그리드 블럭(또는 id) · @param {{r:number,c:number,li:number}} addr  원 줄 주소
 * @param {'body'|'h2'|'icon'} kind */
function addGridCircleChild(grid, addr, kind = 'body') {
  const g = typeof grid === 'string' ? document.getElementById(grid) : grid;
  if (!g || !g.classList?.contains('grid-block') || !addr) return null;
  const R = Number(addr.r), C = Number(addr.c), LI = Number(addr.li);
  const m = getGridModel(g);
  const line = m?.cells?.[R]?.[C]?.lines?.[LI];
  if (!line || line.type !== 'image' || line.imgShape !== 'circle') return null;
  let id = typeof line.id === 'string' ? line.id : '';
  const dup = id && g.querySelectorAll(`.grd-img-circle[data-line-id="${CSS.escape(id)}"]`).length > 1;
  if (!id || dup) {
    id = 'gl_' + Math.random().toString(36).slice(2, 10);
    if (!gridPreviewLine(g, R, C, LI, { id })) return null;
  }
  const hostOf = () => [...g.querySelectorAll('.grd-img-circle[data-line-id]')].find((e) => e.dataset.lineId === id) || null;
  if (!hostOf()) return null;
  return _addCircleKid(() => {
    const host = hostOf();
    let box = host.querySelector(':scope > .grd-circle-kids');
    if (!box) { box = document.createElement('div'); box.className = 'grd-circle-kids'; box.dataset.lineId = id; host.appendChild(box); }
    return box;
  }, kind);
}
window.addGridCircleChild = addGridCircleChild;
window.addCircleChild = addCircleChild;

/* ═══ ★`1011t1C` 「＋ 블럭 넣기 ▾」 — ★인용구 «밑»(.qt-children)에 ★블럭 하나를 넣는다 ═══════════════
 * ★현빈 원문: 「★안쪽에 ★텍스트 블럭처럼 ★되면되는거 ★아냐?」 ⇒ ★갈래 ★ㄷ(★지디·현빈 판정 2026-10-11)
 * ★★★길은 ★`addGridChild`·`addCircleChild` 와 ★★같다 — ★`_insertToFlowFrame(opts.into)` ★그대로. ⛔새 길 금지.
 *   ★그릇은 ★★«넣기 직전»(pushHistory 뒤)에 만든다 — ★`ensureQuoteKidsBox`(js/blocks/quote-block.js).
 * ★★삽입 래퍼 ★둘이 ★감싼다(★끝 표본 · ★새 블럭 선택) — ★그 로스터는 ★`js/insert-history.js` 의 ★`EXTRA` ★한 줄이고
 *   ★★이름이 ★`…Block` 이 ★아니라서 ★★거기 ★같이 적어야 ★한다(★그 두 선례와 ★같은 까닭).
 *   ⛔입구 ★안에서 ★끝 표본·선택을 ★따로 하지 ★않는다(js/CLAUDE.md 의 그 규약).
 * ★★★왜 ★이 기능이 ★필요한가 — ★`1011t1C` 의 ★뜻이 ★바로 ★이것이다:
 *   ★인용구 ★안에 ★★텍스트 블럭이 ★서면 ★★밑줄(U)·형광펜(H)·점이 ★★«다시 만들 것 없이» ★온다
 *   (★그 셋은 ★텍스트 패널이 ★이미 ★들고 있다 — `js/props/prop-text-template.js`).
 * @param {string|Element} quote  인용구 블럭(또는 id)
 * @param {'body'|'h2'|'image'|'gap'} kind */
export const QUOTE_CHILD_KINDS = ['body', 'h2', 'image', 'gap'];
function addQuoteChild(quote, kind = 'body') {
  const q = typeof quote === 'string' ? document.getElementById(quote) : quote;
  if (!q || !q.classList?.contains('quote-block') || !QUOTE_CHILD_KINDS.includes(kind)) return null;
  let made = null;
  _insertToFlowFrame(() => {
    if (kind === 'gap') {
      const gb = makeGapBlock();
      gb.style.height = '40px'; gb.dataset.h = 40;
      made = gb;
      return gb;
    }
    if (kind === 'image') {
      const r = makeAssetBlock();
      made = r.block;
      return r;
    }
    const { block } = makeTextBlock(kind);
    const tf = _makeTextFrame();
    applyTextOpts(block, tf, {}, kind);
    tf.appendChild(block);
    made = block;
    return { row: tf, block };
  }, { into: () => window.ensureQuoteKidsBox(q) });
  /* ★★그릇이 ★생겼으니 ★★다시 그린다 — ★렌더러가 ★«자식이 있다»를 보고 ★`qt-inner` 로 ★격자를 ★내린다.
     ⛔없으면 ★격자에 ★그릇이 ★네 번째 칸으로 ★끼어 ★★칸이 ★어긋난다(★그 파일 머리말의 ★그 까닭). */
  if (made) window.renderQuoteBlock?.(q);
  return made ? { block: made } : null;
}
window.addQuoteChild = addQuoteChild;
/* ★★종류 ★명부를 ★`window` 로 ★낸다 — ★★패널이 ★★이 ★한 자리에서 ★파생한다.
   ★선례 = ★`js/icb-children.js` 의 ★`ICB_CHILD_KINDS`(★거기도 ★window 로 낸다).
   ⚠️★그리드는 ★그러지 ★않아서 ★`js/props/prop-grid.js` 가 ★★제 벌(`_GRD_KID_KINDS`)을 ★들고 있다
     ⇒ ★★거기는 ★명부가 ★둘이다. ⛔인용구는 ★그 꼴을 ★★따르지 ★않는다(★이름으로 적어 둔다). */
window.QUOTE_CHILD_KINDS = QUOTE_CHILD_KINDS;

const FRAME_CHILD_MIN_INNER = 40;   // t3-05: 크기 «안 정한» 축 = 섹션 기본의 80%(688×416) · 폭은 부모 안쪽(이 값 이상일 때)을 넘지 않음
function addFrameBlock(opts = {}) {
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const ss = makeFrameBlock(opts);

  // 활성 프레임 안에 삽입 (중첩 프레임) — fullWidth 모드 및 shape frame 제외
  // ★도형 래퍼 판정·넣을 자리는 shape-frame.js SSOT — insertAfterSelected 도 같은 해석을 쓴다
  /* ★T307 Q1·Q2(261109) — 깊이 판정은 다른 add* 와 같은 문지기(_insFrameGate → frameTakesInsert) 한 자리:
     오브젝트로 고른 프레임(방금 만든 빈 프레임 포함) → 다음 형제 · 들어간 흐름 프레임 → 고른 자식 다음(없으면 끝) — 둘 다 insertAfterSelected 가 놓는다. */
  const activeFrame = !opts.fullWidth && _insFrameGate(resolveInsertFrame(window._activeFrame));
  /* ★t3-05(현빈) — 새 프레임 기본값: 섹션 바로 아래 #EFEFEF(현빈 261110 · 옛 #D9D9D9) · 프레임 안(깊이 무관) #FFFFFF ＋ 부모 안쪽 상자의 80%.
     ★들어갈 부모 = insertAfterSelected 가 «안»에 넣는 그 조건(text-frame·banner 외곽은 안이 아니다). 넣기 «전»에 정한다 —
       자유배치 갈래의 growFrameToFitChildren 이 860×520 으로 부모를 키우기 전에. opts.bg 를 준 호출(MCP·runner)은 그 색 그대로. */
  if (!opts.fullWidth) {
    const _okHost = (f) => f && f.closest('.section-block') === sec && !f.dataset.textFrame && !f.dataset.bannerPreset ? f : null;
    /* ★미카사 실앱(261109): 진입 → F(자식 골라진 채) → F 한 번 더 = 그 자식의 «다음 형제»가 부모 «안»에 생기는데 activeFrame 이 비어
       섹션 기본(회색 860×520)으로 들어갔다(자유 부모는 넘쳐 잘림·쌓기 부모는 936→1456). ⇒ 안/밖 = «들어갈 자리의 부모가 프레임이냐»:
       오브젝트로 고른 프레임 다음 형제로 가면 그 프레임의 부모 프레임이 host. */
    const _sib = activeFrame ? null : frameSelectedAsObject(sec);
    const host = _okHost(activeFrame) || (_sib ? _okHost(_sib.parentElement?.closest('.frame-block:not([data-text-frame])')) : null);
    if (opts.bg == null) { ss.dataset.bg = host ? '#FFFFFF' : '#EFEFEF'; ss.style.background = ss.dataset.bg; }
    if (host) {
      const p = framePadding(host);
      /* ★지디(261109) 크기 규칙(축마다):
         ⒜ 부모가 그 축에 «정한 크기»가 없다(내용 맞춤·auto) → 안쪽 < FRAME_CHILD_MIN_INNER(40) 이면 섹션 기본 860×520 의 80% = 688·416, 아니면 안쪽의 80%
         ⒝ 부모가 정한 크기(px)가 있다 → 안쪽의 80%, 최소 24px(찌그러짐 막기), ★부모 안쪽을 넘지 않게 — 자식 때문에 부모가 커지면 t3-06 과 같은 꼴을 우리가 만든다 */
      const _fixed = (v) => /^\d+(\.\d+)?px$/.test(String(v || '').trim());
      /* ★미카사 실앱(261109) 눈덩이: 내용 맞춤 부모에 «안쪽의 80%» 를 주면 자식이 생길 때마다 부모가 커져 다음 자식이 더 커졌다
         (부모 936 → 자식 749 → 부모 1685 → 자식 1348 …). ⇒ 정한 크기 없는 축은 «늘» 섹션 기본의 80%(688·416) — 부모 안쪽 폭은 넘지 않게. */
      const _cx = (inner, def, fixed) => fixed
        ? Math.max(1, Math.min(inner, Math.max(24, Math.round(inner * 0.8))))
        : (def === 860 && inner >= FRAME_CHILD_MIN_INNER ? Math.min(Math.round(def * 0.8), Math.round(inner)) : Math.round(def * 0.8));
      const w = _cx(host.clientWidth  - p.l - p.r, 860, _fixed(host.style.width));
      const h = _cx(host.clientHeight - p.t - p.b, 520, _fixed(host.style.height));
      ss.style.width = w + 'px'; ss.style.height = h + 'px'; ss.style.minHeight = h + 'px';
      ss.dataset.width = String(w); ss.dataset.height = String(h);
    }
  }
  if (!(activeFrame && activeFrame.dataset.freeLayout === 'true')) {
    insertAfterSelected(sec, ss);
  } else if (activeFrame && activeFrame.closest('.section-block') === sec) {
    activeFrame.appendChild(ss);
    /* ★자유배치 프레임의 자식은 «좌표»로 산다 — 안 주면 흐름 자식이 되어, 이미 들어와 있던
       absolute 형제와 «둘 다 y=0» 에 포개진다(absolute 형제는 흐름을 차지하지 않으므로
       흐름 자식이 그 아래로 밀려나지 않는다). 새 프레임 배경은 불투명이라 먼저 있던 블록을
       덮고, 그 블록은 「선택했을 때만 보이는」 것처럼 된다.
       ⇒ 실측 2026-09-28(현빈 보고): 자유배치 프레임 ss_ts0he_p1o0qt2 안에서 그리드
         grd_ts0he_t961d3f 가 뒤에 추가된 흰 프레임 ss_ts0he_z74j7lm 에 덮였다. 덮은 쪽은
         좌표가 없어 드래그로 치울 수도 없었다(style.position/left/top 이 통째로 없음).
       ★쌓는 규약·grow 는 자유배치 드롭 경로(js/block-drag.js)와 «같은 것»을 쓴다 — 16px 간격,
         growFrameToFitChildren. .frame-block 은 overflow:hidden 이라 안 키우면 새 프레임이
         밑변 너머에서 잘려 «값은 있는데 안 보이는» 쪽이 된다(T-088 과 같은 자리). */
    if (activeFrame.dataset.freeLayout === 'true' && ss.style.position !== 'absolute') {
      const _bottom = [...activeFrame.children].reduce((maxY, c) => {
        if (c === ss || !c.style || c.style.position !== 'absolute') return maxY;
        return Math.max(maxY, (parseInt(c.style.top) || 0) + (c.offsetHeight || 0));
      }, 0);
      /* ★t3-06(현빈 「자식 프레임 추가만으로 기존 프레임 높이가 바뀌지 않아야」 · 지디 Q1 ㉠): 부모가 «정한 높이(px)» 면 새 프레임을
         맨 아래+16 대신 부모 안에 들게 눌러 놓는다(형제와 겹쳐도 됨 — 자유 배치라 옮기면 된다). growFrameToFitChildren 은 무변(끌기·방사·감싸기 공유). */
      const _maxTop = /^\d+(\.\d+)?px$/.test(String(activeFrame.style.height || '').trim()) ? Math.max(0, activeFrame.clientHeight - ss.offsetHeight) : Infinity;
      const _top = Math.min(_bottom > 0 ? _bottom + 16 : 0, _maxTop);
      ss.style.position = 'absolute';
      ss.style.left = '0px';
      ss.style.top  = _top + 'px';
      ss.dataset.offsetX = '0';
      ss.dataset.offsetY = String(_top);
      growFrameToFitChildren(activeFrame);
    }
  } else {
    insertAfterSelected(sec, ss);
  }

  if (!opts.fullWidth) window.bindFrameDropZone?.(ss);
  window.buildLayerPanel();
  window.deselectAll?.();
  sec.classList.add('selected');
  window.syncLayerActive?.(sec);
  ss.classList.add('selected');
  window._activeFrame = ss;
  if (!opts.fullWidth) {
    window.showFrameProperties?.(ss);
    window.showFrameHandles?.(ss);
  }
}

function activateFrame(ss) {
  window._activeFrame = ss;
}
function deactivateFrame() {
  window._activeFrame = null;
}

/* ── Wrap selected blocks into a new free-placement Frame (옵션: 그룹) ── */
function _nextGroupName() {
  const n = document.querySelectorAll('.frame-block[data-group="true"]').length + 1;
  return `Group ${n}`;
}
function wrapSelectedBlocksInFrame(opts = {}) {
  const asGroup = opts.asGroup === true;
  // 그룹은 freeLayout 절대블록 전부 대상 (joker/shape/vector/frame-block 서브섹션·중첩그룹 포함)
  /* ★t5-07(S3 · 261023 지디 판정 ①) — 손 사본을 버리고 정본(editor.js SECTION_BLOCK_TYPE_SEL)에서 파생한다.
     손 사본엔 gradient·modal·speech-bubble·sticker 가 빠져 있어 ⌘G 가 그 넷을 «골라도 조용히 뺐다»
     (tests/dom/gradient-group-t507 B1–B3·M1–M3 바닥 빨강). 꼴 = editor.js SECTION_BLOCK_TYPE_SEL_SELECTED 선례 ＋ 프레임·중첩 그룹.
     ⛔정본이 안 실렸으면 조용히 «프레임만» 고르지 않고 멈춘다(window.* — 이 함수만 잘라 도는 DOM 하네스도 같은 전역을 준다). */
  if (typeof window.SECTION_BLOCK_TYPE_SEL !== 'string') {
    console.error('[⌘G] window.SECTION_BLOCK_TYPE_SEL 이 없다 — editor.js 정본이 안 실렸다');
    return;
  }
  const BLOCK_SEL = window.SECTION_BLOCK_TYPE_SEL + ', .frame-block';
  let selected = [...document.querySelectorAll(
    BLOCK_SEL.split(',').map(s => s.trim() + '.selected').join(', ')
  )];
  // text-frame 래퍼는 그룹 대상이 아님 (안의 text-block이 실제 선택 단위)
  selected = selected.filter(el => el.dataset?.textFrame !== 'true');
  selected = selected.filter(el => el.dataset?.gridCell !== 'true');   // 그리드 칸도 자리다(P2a H3 · 칸 «안» 블럭은 묶을 수 있다)
  selected = selected.filter(el => el.dataset?.sldCell !== '1');   // SLIDE-CELL-AS-FRAME-01 — 슬라이드 칸은 트랙 자리라 묶어 빼지 않는다(칸 «안» 블럭은 묶을 수 있다)
  // ★도형은 «래퍼째» 한 단위다(0918 A안, T-057) — shape-block 을 그 도형 래퍼로 바꿔 묶는다.
  //   안 바꾸면 ① freeLayout 분기에서 closest 가 도형 래퍼 자신을 잡아 새 그룹/프레임이 래퍼 «안»에 생기고
  //   ② flow 분기에서 row 단위가 shape-block 이 돼 새 프레임이 래퍼 안에 들어가고 도형이 삭제됐다.
  selected = [...new Set(selected.map(el => shapeFrameOf(el) || el))];
  // 다른 선택 항목을 포함하는 컨테이너(드릴인된 부모 프레임/그룹)는 제외 — 리프 선택만 그룹화
  selected = selected.filter(el => !selected.some(o => o !== el && el.contains(o)));
  if (selected.length < 1) {
    if (window.showToast) window.showToast(asGroup ? '그룹으로 묶을 블록을 먼저 선택하세요.' : '프레임으로 묶을 블록을 먼저 선택하세요.');
    return;
  }

  // 같은 섹션 안의 블록만 처리
  const sec = selected[0].closest('.section-block');
  if (!sec) return;
  if (!selected.every(b => b.closest('.section-block') === sec)) {
    if (window.showToast) window.showToast('같은 섹션 안의 블록만 묶을 수 있어요.');
    return;
  }

  window.pushHistory();

  /* ★t5-07 U2(S3 · 261023) — «제 방식 떠 있는» 블럭 = 위치 정본이 dataset.x/y 인 블럭(줌 · 그라데이션 · 스티커).
     각 렌더러가 cssText 를 dataset.x/y 로 «통째로 다시 쓴다»(gradient-block.js renderGradientBlock) ⇒ style.left/top 만
     바꾸면 다음 렌더에 옛 자리로 튄다 ⇒ 옮길 땐 정본을 같은 양만큼 민다.
     ★이름 명부로 고르지 않는다 — 성질(dataset.x·y 가 있고 오버레이 표식이 없다)로 고른다(ORDER ④ «손 사본 ⛔»).
     ⛔최상위 도우미 금지(이 함수만 잘라 도는 DOM 하네스) — 바깥 동작은 window.* 로. */
  const _xyCanon = b => !!b && b.dataset?.overlayBlock !== 'true' && b.dataset?.x != null && b.dataset?.y != null;
  const _ownFloat = b => _xyCanon(b) && b.parentElement === sec;
  const _shiftXY = (u, dx, dy) => {
    if (!dx && !dy) return;
    // 스티커는 옮기기 한 벌이 따로 있다(선 스티커는 네 끝점이 정본 — sticker-block.js _translateSticker)
    if (u.classList.contains('sticker-block') && window._translateSticker) { window._translateSticker(u, dx, dy); return; }
    u.dataset.x = String((parseInt(u.dataset.x, 10) || 0) + dx);
    u.dataset.y = String((parseInt(u.dataset.y, 10) || 0) + dy);
    u.style.left = ((parseInt(u.style.left, 10) || 0) + dx) + 'px';
    u.style.top  = ((parseInt(u.style.top, 10)  || 0) + dy) + 'px';
    if (u.classList.contains('zoom-block')) window.renderZoomBlock?.(u);
  };

  // ── freeLayout 내부 묶기: X/Y 좌표 유지 ──────────────────────────────────
  // 선택된 블록들이 동일한 freeLayout 프레임 안에 있으면 절대좌표 기반으로 처리
  // ★«부모» 자유배치 프레임 — parentElement 에서 찾는다(선택 항목 자신이 자유배치 프레임/도형 래퍼면
  //   b.closest 가 자기 자신을 잡아 새 프레임을 자기 안에 만든다).
  const _parentFree = b => b.parentElement?.closest('.frame-block[data-free-layout]') || null;
  const parentFreeFrame = _parentFree(selected[0]);
  const allInSameFreeFrame = parentFreeFrame &&
    selected.every(b => _parentFree(b) === parentFreeFrame);

  if (allInSameFreeFrame) {
    // 각 블록의 absolute wrapper(text-frame 또는 블록 자체) 수집
    const wrappers = [];
    selected.forEach(b => {
      const w = b.closest('.frame-block[data-text-frame]') ||
                shapeFrameOf(b) ||
                (b.style.position === 'absolute' ? b : null);
      if (w && !wrappers.includes(w)) wrappers.push(w);
    });

    if (wrappers.length === 0) return;

    // bounding box 계산 (캔버스 좌표)
    const lefts  = wrappers.map(w => parseInt(w.style.left)  || 0);
    const tops   = wrappers.map(w => parseInt(w.style.top)   || 0);
    const rights = wrappers.map((w, i) => lefts[i]  + (w.offsetWidth  || 0));
    const bots   = wrappers.map((w, i) => tops[i]   + (w.offsetHeight || 0));
    const pxW    = wrappers.map(w => w.offsetWidth || 0);   // GROUP-IN-FREE-FRAME-WIDEN-01 — 옮기기 «전» 폭(% 자식은 그룹으로 가면 기준이 바뀐다)
    const minX = Math.min(...lefts);
    const minY = Math.min(...tops);
    const maxX = Math.max(...rights);
    const maxY = Math.max(...bots);
    const frameW = Math.max(maxX - minX, 60);
    const frameH = Math.max(maxY - minY, 60);

    // 새 freeLayout 프레임 생성 — 부모 프레임 내 같은 위치에
    const ss = makeFrameBlock();
    ss.setAttribute('data-free-layout', 'true');
    ss.style.cssText =
      `position:absolute;left:${minX}px;top:${minY}px;` +
      `width:${frameW}px;height:${frameH}px;max-width:none;` +   // GROUP-IN-FREE-FRAME-CROP-01 — 그룹 = 자식 테두리 상자 · 부모 프레임 폭(max-width:100%)에 깎이면 자르는 그룹이 자식을 잘랐다(370 떠 있는 갈래와 같은 풂)
      `background:transparent;padding:0;`;
    ss.dataset.bg = 'transparent';
    ss.dataset.overlayFreeWidth = 'true';   // 나중에 띄워도 enterFloat 이 이 도장으로 max-width 를 다시 푼다(370 과 같게)
    // ★makeFrameBlock 기본값(860×520)이 dataset 에 남으면 undo/redo·재로드 때 dataset 기준으로 복원돼 부푼다
    ss.dataset.width = String(frameW);
    ss.dataset.height = String(frameH);
    ss.dataset.offsetX = String(minX);
    ss.dataset.offsetY = String(minY);
    if (asGroup) { ss.dataset.group = 'true'; ss.dataset.name = _nextGroupName(); }
    parentFreeFrame.appendChild(ss);

    // 각 wrapper를 새 프레임으로 이동 — 상대좌표로 보정
    wrappers.forEach((w, i) => {
      const relLeft = lefts[i] - minX;
      const relTop  = tops[i]  - minY;
      if (_xyCanon(w)) _shiftXY(w, relLeft - lefts[i], relTop - tops[i]);   // ★t5-07 — 정본(dataset.x/y)째 민다
      else { w.style.left = relLeft + 'px'; w.style.top = relTop + 'px'; }
      w.dataset.offsetX = String(relLeft);
      w.dataset.offsetY = String(relTop);
      /* GROUP-IN-FREE-FRAME-WIDEN-01(미카사 74판 B2) — 그룹 폭 = 자식 테두리 상자(max-width:none)라 % 폭 자식(폭 100% 글 프레임)의 기준이 부모 → 그룹으로 넓어져 글이 밀렸다 ⇒ 묶기 전 px 로 고정
         shortcut: 풀어도 px 그대로(100% 로 안 되돌림) — 풀고 부모 폭을 바꿔 따라오지 않는다는 말이 오면 flowBack 처럼 옛 폭을 적어 둔다 */
      if (w.style.width.includes('%')) w.style.width = pxW[i] + 'px';
      w.classList.remove('selected');
      ss.appendChild(w);
    });

    window.bindFrameDropZone?.(ss);

    // 프레임 선택 상태로 전환
    window.deselectAll?.();
    sec.classList.add('selected');
    window.syncLayerActive?.(sec);
    parentFreeFrame.classList.add('selected');
    ss.classList.add('selected');
    window._activeFrame = ss;
    window.showFrameProperties?.(ss);
    window.showFrameHandles?.(ss);
    window.buildLayerPanel();
    window.scheduleAutoSave?.();
    /* ★묶기가 «됐다»고 말해 준다 (T-080, 2026-09-22 실측 포트 9533)
       실패 경로엔 말이 있었는데(위 「…먼저 선택하세요.」·「같은 섹션 안의 블록만…」) 성공 경로엔
       한마디도 없었다 — 그룹 0→1 · 글자블럭 3→3 으로 «성공했는데» 떠 있는 안내 0개.
       블록이 프레임 안으로 빨려 들어가 캔버스 모양이 확 바뀌는 순간이라, 그게 «내가 한 일»인지
       «사고»인지 가를 단서가 없다.
       ⛔여기서 «최상위 도우미 함수»를 부르지 마라 — DOM 하네스(tests/dom/*.dom.spec.js)는 이
         함수 «하나»만 잘라 넣어서 돌린다. 실제로 그렇게 짰다가 27건이 `ReferenceError:
         _noticeGrouped is not defined` 로 빨개졌다(2026-09-22). window.* 는 하네스에도 있다. */
    if (window.showToast && wrappers.length > 0) {
      window.showToast(`${wrappers.length}개를 ${asGroup ? '그룹으로' : '프레임으로'} 묶었어요`);
    }
    return;
  }

  /* ── 오버레이(플로팅) 묶기: 겹침을 «그대로» 지킨다 ───────────────────────
   * ★현빈 2026-09-30 — 「원형 쉐이프블럭 오버레이 + 그 위에 텍스트 오버레이를 얹어서
   *   그룹으로 묶고 싶다」. 이 갈래가 없으면 «아래 flow 갈래»로 떨어지는데, 그쪽은
   *   `stackY += rowH` 로 블록을 «세로로 쌓는다» — 사용자가 일부러 만든 겹침이
   *   ⌘G 한 번에 위아래로 풀어진다(그 갈래의 설계 의도가 원래 그것이다).
   * ★자유배치(allInSameFreeFrame) 갈래와 «같은 산식»이다 — 다른 것은 부모가
   *   자유배치 프레임이 아니라 «섹션 자신»이라는 점 하나뿐이다(오버레이는
   *   js/overlay-float.js enterFloat 가 `sec.appendChild` 로 섹션 직속에 둔다).
   * ★그래서 만든 그룹 «자신»도 오버레이가 된다 — 안 그러면 섹션 직속의 absolute 인데
   *   표식이 없어, 드래그(overlayBlock 판정)도 내보내기(export-figma-json 의 같은 판정)도
   *   이 그룹을 «흐름 블록»으로 오인한다.
   * ⛔여기서 window.OverlayFloat 을 부르지 않는다 — DOM 하네스(tests/dom/ul-groupdup)는 이
   *   함수 «하나»만 잘라 넣어 돌리므로, 모듈 심볼을 끌어오면 그 자리에서 죽는다.
   *   대신 «표식을 다는 일»만 여기서 하고, 동작(드래그)은 window.* 로 물어본다. */
  const _floatWrapperOf = (b) => {
    const w = b.closest('.frame-block[data-text-frame]') || shapeFrameOf(b) || b;
    return (w?.dataset?.overlayBlock === 'true' || _ownFloat(w)) ? w : null;   // ★t5-07 — 제 방식 떠 있는 블럭도 «떠 있음»
  };
  /* ⛔현빈 261123 ⓑ — 떠 있는 것 + 흐름 ⌘G = 아래 t5-08 «흐름 블럭에 붙임»(흐름 그룹 · 떠 있는 것은 그 안 같은 화면 자리). 1차 S1-3 «그룹이 떠 있음» 앞처리(19a95212b)는 걷었다 · 9/30 자유배치 프레임 갈래도 그대로. */
  const floatEls = [];
  let allFloatInSec = true;
  selected.forEach(b => {
    const w = _floatWrapperOf(b);
    if (!w || w.parentElement !== sec) { allFloatInSec = false; return; }
    if (!floatEls.includes(w)) floatEls.push(w);
  });

  if (allFloatInSec && floatEls.length > 0) {
    /* ★자리는 dataset.offsetX/offsetY 가 정본이다(overlay-float.js _applyOverlayPos 규약).
       style 은 그걸 되읽어 쓴 것이라 «둘 다» 비어 있을 때만 0 으로 떨어진다.
       ⛔`parseInt(a) || parseInt(b)` 금지 — 0 이 유효값이라 왼쪽 끝 블록이 조용히 오른쪽 값을 먹는다. */
    const _coord = (el, dsKey, styleKey) => {
      const d = parseInt(el.dataset?.[dsKey], 10);
      if (Number.isFinite(d)) return d;
      const v = parseInt(el.style?.[styleKey], 10);
      return Number.isFinite(v) ? v : 0;
    };
    // ★t5-07 — 제 방식 떠 있는 블럭의 정본은 dataset.x/y(줌 선례 prop-multisel _overlayGeom 과 같은 순서)
    const lefts = floatEls.map(w => _coord(w, _ownFloat(w) ? 'x' : 'offsetX', 'left'));
    const tops  = floatEls.map(w => _coord(w, _ownFloat(w) ? 'y' : 'offsetY', 'top'));
    const minX = Math.min(...lefts);
    const minY = Math.min(...tops);
    const maxX = Math.max(...floatEls.map((w, i) => lefts[i] + (w.offsetWidth  || 0)));
    const maxY = Math.max(...floatEls.map((w, i) => tops[i]  + (w.offsetHeight || 0)));
    const frameW = Math.max(maxX - minX, 60);
    const frameH = Math.max(maxY - minY, 60);

    const ss = makeFrameBlock();
    ss.setAttribute('data-free-layout', 'true');
    ss.style.cssText =
      `position:absolute;left:${minX}px;top:${minY}px;` +
      `width:${frameW}px;height:${frameH}px;max-width:none;` +   // 370 — 그룹 = 자식 테두리 상자 · .frame-block max-width:100%(섹션 폭)에 깎이면 자르는 그룹이 자식을 잘랐다(frame-geometry.js growFrameToFitChildren 와 같은 풂)
      `background:transparent;padding:0;`;
    ss.dataset.overlayFreeWidth = 'true';   // 오버레이를 껐다 켜도 폭 유지(overlay-float.js enterFloat 이 이 도장으로 max-width 를 다시 푼다)
    ss.dataset.bg = 'transparent';
    // ★makeFrameBlock 기본값(860×520)이 dataset 에 남으면 재로드 때 그 값으로 부푼다(위 갈래와 같은 까닭)
    ss.dataset.width = String(frameW);
    ss.dataset.height = String(frameH);
    ss.dataset.offsetX = String(minX);
    ss.dataset.offsetY = String(minY);
    if (asGroup) { ss.dataset.group = 'true'; ss.dataset.name = _nextGroupName(); }
    /* ★그룹 자신을 오버레이로 표식한다 — enterFloat 이 다는 것과 «같은 네 칸».
       복귀 자리(overlayReturnParent)는 섹션 본문이다: 이 그룹은 흐름에서 «빠져나온» 적이
       없어 되돌아갈 원래 자리가 없으므로, 오버레이를 풀면 본문 맨 앞으로 간다
       (exitFloat 의 fallback 과 같은 자리 — 그 쪽 규약을 그대로 쓴다). */
    const _inner = sec.querySelector(':scope > .section-inner');
    if (_inner && !_inner.id) {
      _inner.id = (typeof window.genId === 'function')
        ? window.genId('anchor')
        : ('anchor_' + Math.random().toString(36).slice(2, 9));
    }
    ss.dataset.overlayBlock = 'true';
    ss.dataset.overlayReturnParent = _inner ? _inner.id : '';
    ss.dataset.overlayReturnAfter = '';
    ss.dataset.selVariant = 'sticker';
    sec.appendChild(ss);

    /* 자식은 «그룹 기준»의 상대좌표로 바꾸고, 오버레이 표식을 «내려놓는다».
       ⛔표식을 남기면 드래그가 섹션 좌표로 클램프해(overlay-float.js bindFloatMoveDrag)
         그룹 안에서 한 번만 끌어도 좌표가 튄다 — 표식과 실제 부모가 어긋나기 때문이다. */
    floatEls.forEach((w, i) => {
      const relLeft = lefts[i] - minX;
      const relTop  = tops[i]  - minY;
      if (_ownFloat(w)) {   // ★t5-07 — 정본(dataset.x/y)째 민다 · 오버레이 표식은 원래 없다
        _shiftXY(w, relLeft - lefts[i], relTop - tops[i]);
        w.classList.remove('selected');
        ss.appendChild(w);
        return;
      }
      w.style.left = relLeft + 'px';
      w.style.top  = relTop  + 'px';
      w.dataset.offsetX = String(relLeft);
      w.dataset.offsetY = String(relTop);
      delete w.dataset.overlayBlock;
      /* IAL-UNGROUP-RETURN-POS-01(지디) — 되돌아갈 자리 노트(overlayReturnParent/After/Row/Seq)는 «남긴다»: 풀면(section-drag.js ungroupBlock) 다시 떠 있는 블럭이 되고
         끌 때 켜기 전 자리(앞뒤 형제)로 돌아가야 한다(옛: 여기서 지워 풀기가 «본문 맨 앞»으로 새로 달아 끄면 y 0). 표식(overlayBlock)·폭 노트는 그대로 걷는다. */
      window.dropOverlayWidthNotes?.(w);   // IAL-WIDTH 리뷰 r1 ② — 폭 노트도(상한 max-width 되돌림 · 노트 둘 걷음) · ⛔window.OverlayFloat 아님(ul-groupdup 하네스 = 이 함수만 잘라 돌림 · 없으면 건너뜀)
      // 보라 아웃라인 표식 — exitFloat 의 _selHostsOf 와 «같은 두 자리»(래퍼 + 직계 도형)
      delete w.dataset.selVariant;
      const _innerShape = w.querySelector?.(':scope > .shape-block');
      if (_innerShape) delete _innerShape.dataset.selVariant;
      w.classList.remove('selected');
      ss.appendChild(w);
    });

    window.bindFrameDropZone?.(ss);
    window._bindOverlayMoveDrag?.(ss);   // 그룹째 끌 수 있게 — 섹션 직속 오버레이의 이동 경로

    window.deselectAll?.();
    sec.classList.add('selected');
    window.syncLayerActive?.(sec);
    ss.classList.add('selected');
    window._activeFrame = ss;
    window.showFrameProperties?.(ss);
    window.showFrameHandles?.(ss);
    window.buildLayerPanel();
    window.scheduleAutoSave?.();
    if (window.showToast) {
      window.showToast(`${floatEls.length}개를 ${asGroup ? '그룹으로' : '프레임으로'} 묶었어요`);
    }
    return;
  }

  // ── 섹션 레벨(flow) 블록 묶기: 기존 stack 방식 ───────────────────────────
  // ★단위 해석 — 「껍데기」와 「알맹이」를 «여기서» 가른다.
  //   예전엔 `… || b` 폴백으로 «블록 자신»이 단위가 될 수 있었는데, 아래에서 그 단위를 껍데기로 보고
  //   자손 명부로 퍼낸 뒤(빈 배열) `row.remove()` 로 «선택된 블록 자신»을 지웠다 — 조용한 데이터 손실.
  //   (재현: 섹션 텍스트 ⌘D 는 copySelected 가 텍스트프레임 래퍼를 잃어 «맨몸 text-block» 을 만든다
  //    → 그 복제본은 tf 도 row 도 없어 단위가 자기 자신이 됐다.)
  //   이제 껍데기(shell)가 «실제로 있을 때만» 껍데기로 다룬다. shell 이 없으면 단위 = 알맹이 자신.
  /* ── 흐름 «자유배치 프레임» + 섹션에 «떠 있는» 블럭: 떠 있는 것을 프레임 «안»으로 ──────────
   * ★현빈 2026-09-30 — 흐름 프레임(ss_…)과 섹션 직속 줌블럭(zmb_…)을 ⌘G 로 묶었더니 기대대로
   *   안 됐다. 원인: 위 오버레이 갈래는 «전부 오버레이»일 때만 타고, 섞이면 아래 flow 갈래로
   *   떨어져 `stackY` 로 «세로로 쌓였다» ⇒ 겹쳐 둔 자리가 풀린다.
   * ★확정 규칙(현빈 승인): 「둘 다 지금 자리 그대로 한 묶음으로, 같이 움직인다」
   *   ⇒ 떠 있는 블럭을 그 자유배치 프레임의 «자식»으로 옮기고, 화면 자리가 안 변하게
   *     좌표를 프레임 기준으로 바꾼다. 프레임을 끌면 같이 간다. 새 래퍼는 안 만든다.
   * ⛔조건이 안 맞는 «섞인» 선택은 쌓지 않고 까닭을 말하고 멈춘다(쌓으면 자리를 잃는다).
   *   · 흐름 쪽이 «자유배치 프레임 하나»가 아니면 → 어디에 넣을지 없다.
   *   · 떠 있는 쪽이 프레임 안에서 제대로 끌리는 종류가 아니면 → 넣으면 끌 때 튄다.
   *     지금 되는 종류 = 오버레이 블럭(표식 내려놓으면 일반 자유배치 자식) · 줌블럭(끌기가 부모 프레임 기준).
   * ⛔최상위 도우미 금지(이 함수만 잘라 도는 DOM 하네스) — 전부 이 안에서, 바깥은 window.* 로. */
  /* ★t5-08 — 흐름 쪽이 «자유배치 프레임 하나»가 아닐 때(예: row 안 에셋 + 떠 있는 그라데이션) 떠 있는 것을
     아래 흐름 갈래가 «새로 만든 그룹» 안으로 넣는다(그 명부). ∅ = 해당 없음. */
  let _floatIntoNew = null;
  {
    const _sticky = b => b.closest('.frame-block[data-text-frame]') || shapeFrameOf(b) || b;
    const units = [...new Set(selected.map(_sticky))];
    const floaters = units.filter(u => u.parentElement === sec);
    /* ★B1(현빈 2026-10-01, 재현 sec_2kril19) — ⇧클릭 범위선택은 프레임 «안의 자식»(예: 가운데 목업)까지 끌어온다
       (실측: 선택 = [프레임, 목업, 줌]). 그러면 위의 「다른 선택을 품은 컨테이너는 뺀다」가 프레임을 빼서
       host 가 목업이 되고 거절 토스트만 떴다. ⌘클릭은 됐다(실측) — 갈림은 «선택 방법»이었다.
       ⇒ host 후보가 흐름 자유배치 프레임의 자식이면 «그 프레임»으로 올려 잡는다. ⇧ 범위선택 자체는 안 건드린다. */
    // ★CMDG-MARKING — 도형 감싼 프레임(isShapeFrame)은 «넣을 프레임»이 아니라 블럭 하나(100×100 · overflow:hidden 이라 넣으면 잘려 사라진다)
    const _isHostFrame = f => !!f?.matches?.('.frame-block[data-free-layout]') && f.dataset.textFrame !== 'true' && !isShapeFrame(f);
    const _liftToFrame = u => {
      if (_isHostFrame(u)) return u;
      const f = u.parentElement?.closest?.('.frame-block[data-free-layout]');
      return (_isHostFrame(f) && f.closest('.section-block') === sec) ? f : u;
    };
    const hosts    = [...new Set(units.filter(u => u.parentElement !== sec).map(_liftToFrame))];
    if (floaters.length && hosts.length) {
      /* ★t13D-07 ⑤(현빈 결정 261120 · 매니저 경유) — 오버레이 «글자»(텍스트 프레임)가 섞인 ⌘G 는 «일반 그룹»: 그 자리 그대로 공통 그룹을 새로 만든다
         (프레임 «안으로 넣기»·reparent 금지 · 공통 상자 손잡이로 크기·스케일). 9/30 «떠 있는 것을 자유배치 프레임 안으로» 규칙(줌블럭 등)은 이 조합엔 안 탄다
         ⇒ host 를 비워 아래 t5-08 길(흐름 블럭 = 새 그룹 · 떠 있는 것 = 그 그룹 안 같은 화면 자리)로 보낸다. ⌘⌥G(프레임 묶기)는 종전대로. */
      const _overlayText = asGroup && floaters.some(u => u.dataset.textFrame === 'true');
      const host = (!_overlayText && hosts.length === 1 && _isHostFrame(hosts[0])) ? hosts[0] : null;
      // ★t5-07 — 이름(zoom-block) 대신 성질: 제 방식 떠 있는 블럭(줌 · 그라데이션 · 스티커) 또는 오버레이
      const _canNest = u => _ownFloat(u) || u.dataset.overlayBlock === 'true';
      const bad = floaters.filter(u => !_canNest(u));
      if (bad.length) {
        window.showToast?.('이 떠 있는 블럭은 아직 프레임 안에 넣을 수 없어요 (넣으면 끌 때 자리가 튑니다).');
        return;
      }
      /* ★t5-08 (현빈 「일반블럭과 오버레이된 블럭을 그룹설정하면 일반블럭처럼 움직여져야됨 , 그룹더블클릭해서
         그룹안으로 진입하면 그안에서 오버레이 블럭은 여전히 오버레이되어야함」) — 예전엔 여기서 거절 토스트로 멈췄다
         (흐름 쪽이 자유배치 프레임이 아니면 «넣을 곳이 없다»). ⇒ 넣을 곳을 «만든다»: 흐름 블럭들은 아래 흐름 갈래가
         평소처럼 새 그룹(흐름 안 자유배치 프레임 = 일반 블럭처럼 움직인다)으로 묶고, 떠 있는 것은 그 그룹 «안»에
         지금 자리 그대로 넣는다(아래 _nestFloat 과 «같은» 옮기기 — 그룹 안에선 좌표로 사는 자유 자리 = 오버레이처럼). */
      if (!host) {
        _floatIntoNew = floaters;
        selected = selected.filter(b => !floaters.includes(_sticky(b)));
      }
    }
    if (_floatIntoNew === null && floaters.length && hosts.length) {
      const host = hosts[0];
      _nestFloat(host, floaters);
      window.bindFrameDropZone?.(host);
      window.deselectAll?.();
      sec.classList.add('selected');
      window.syncLayerActive?.(sec);
      host.classList.add('selected');
      window._activeFrame = host;
      window.showFrameProperties?.(host);
      window.showFrameHandles?.(host);
      window.buildLayerPanel();
      window.scheduleAutoSave?.();
      window.showToast?.(`${floaters.length}개를 프레임 안으로 묶었어요 (자리 그대로)`);
      return;
    }
  }

  /* 떠 있는 블럭을 자유배치 프레임 host «안»으로 — 화면 자리 그대로(좌표를 host 기준으로 바꾼다).
     ⛔최상위 도우미 금지(이 함수만 잘라 도는 DOM 하네스) — 이 함수 안의 지역 함수다. */
  function _nestFloat(host, floaters) {
      const hr = host.getBoundingClientRect();
      const scale = host.offsetWidth ? (hr.width / host.offsetWidth) || 1 : 1;   // 캔버스 줌
      floaters.forEach(u => {
        const r = u.getBoundingClientRect();
        const x = Math.round((r.left - hr.left) / scale - (host.clientLeft || 0));
        const y = Math.round((r.top  - hr.top)  / scale - (host.clientTop  || 0));
        const own = _ownFloat(u);   // 옮기기 «전»에 잰다 — 옮긴 뒤엔 부모가 섹션이 아니다
        host.appendChild(u);
        if (u.classList.contains('zoom-block')) {
          // 줌블럭 위치는 dataset.x/y 가 정본(zoom-block.js _applyZoomPos) — 같은 두 칸에 쓴다.
          u.dataset.x = String(x); u.dataset.y = String(y);
          u.style.left = x + 'px'; u.style.top = y + 'px';
          window.renderZoomBlock?.(u);
        } else if (own) {
          // ★t5-07 — 그라데이션·스티커: 그려진 자리(style)에서 목표까지의 차만큼 정본째 민다(줌 갈래와 같은 뜻)
          _shiftXY(u, x - (parseInt(u.style.left, 10) || 0), y - (parseInt(u.style.top, 10) || 0));
        } else {
          // 오버레이 블럭 — 위 오버레이 갈래와 «같은» 표식 내려놓기(남기면 섹션 좌표로 클램프해 튄다).
          u.style.position = 'absolute';
          u.style.left = x + 'px'; u.style.top = y + 'px';
          delete u.dataset.overlayBlock;
          /* IAL-UNGROUP-RETURN-POS-01(지디 둘째 갈래) — 위 떠 있는 갈래와 같은 규칙: 되돌아갈 자리 노트 넷은 남김(풀고 끄면 켜기 전 자리) · 표식·폭 노트만 걷음 */
          window.dropOverlayWidthNotes?.(u);   // IAL-WIDTH 리뷰 r1 ② — 위 갈래와 같은 한 함수
          delete u.dataset.selVariant;
          const _innerShape = u.querySelector?.(':scope > .shape-block');
          if (_innerShape) delete _innerShape.dataset.selVariant;
        }
        u.classList.remove('selected');
      });
  }

  const rows = [];
  const shells = new Set();
  selected.forEach(b => {
    // gap-block 은 «빈 칸 자체»가 내용이라 껍데기가 없다. 도형 래퍼는 closest 가 아무것도 못 잡아
    // 자연히 shell=null 이 된다(래퍼째 한 단위 = 0918 A안 T-057) — 특례를 따로 적지 않아도 같은 답.
    const shell = b.classList.contains('gap-block')
      ? null
      : (b.closest('.frame-block[data-text-frame]') || b.closest('.row'));
    const unit = shell || b;
    /* ★142(SAVE-REOPEN-WRAPS-GROUP-TEXT-ONE-MORE-FRAME-01) — 텍스트 프레임은 «껍데기»가 아니라 «한 단위»다(js-structure.md:
       텍스트 = frame-block[data-text-frame] > text-block · 투명 래퍼 · 한몸 이동 · 분리 금지). 옛 꼴은 그것을 shells 에 넣어
       아래에서 «알맹이(text-block)만» 그룹으로 옮기고 빈 래퍼를 지웠다 ⇒ 그룹 안 맨 text-block → 다시 열면 로드 이주
       (save-load.js migrateColsFromDOM · 자유배치 직속 text-block → text-frame)가 래퍼를 «하나 더» 씌웠다.
       ⇒ ⌘G 에서 텍스트 프레임은 래퍼째 옮긴다(자유배치 갈래 :2202 와 같은 판정) · .row 껍데기는 그대로 껍데기. */
    if (shell && !(asGroup && shell.dataset.textFrame === 'true')) shells.add(shell);   // ★142 — ⌘G(그룹)만. ⌘⌥G(프레임 묶기)는 «텍스트가 새 프레임 직속»이 잠겨 있다(shape-frame-wrap-group N1 · ul-groupdup G6) — 판정 «청»
    /* 회전한 텍스트는 각도가 텍스트 프레임(dataset.rotation)에 있다 — ⌘⌥G 도 래퍼째여야 회전이 안 풀린다 */
    if (shell?.dataset.textFrame === 'true' && parseFloat(shell.dataset.rotation)) shells.delete(shell);
    if (unit && !rows.includes(unit)) rows.push(unit);
  });
  // 문서 순서 정렬 — section-inner 직속이 아닌 단위(merged-part 등)도 -1 로 맨 앞에 끼지 않게
  rows.sort((a, b) => (a === b ? 0 : (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)));
  // row 안에서 옮길 블록 — 도형 래퍼 «안»의 shape-block 은 래퍼째 옮기므로 따로 뽑지 않는다
  const _insideShapeFrame = (x, row) => {
    for (let p = x.parentElement; p && p !== row; p = p.parentElement) if (isShapeFrame(p)) return true;
    return false;
  };

  // 선택 블록들의 총 높이 계산 (프레임 높이 결정)
  const GAP = 0;
  let totalH = 0;
  /* 회전 프레임은 흐름에서 회전 상자만큼 위아래 마진(rotMarginY)을 받아 자리를 잡는다. 자유배치 자식은 그 마진이 0 이라(frame-geometry) 그만큼을 자리와 높이로 옮긴다 — 안 그러면 ⌘⇧Z·재오픈 때 위로 뛰고 뒤 블럭이 겹친다. */
  const _rotMargin = el => parseFloat(el.dataset?.rotMarginY) || 0;
  rows.forEach(row => { totalH += (row.offsetHeight || 60) + GAP + 2 * _rotMargin(row); });
  const frameH = Math.max(totalH, 120);

  // 자유배치(absolute) 프레임 생성
  const ss = makeFrameBlock();
  ss.style.cssText = `background:transparent;padding:0;width:100%;height:${frameH}px;min-height:${frameH}px;`;
  ss.dataset.bg = 'transparent';
  ss.dataset.width = '100%';
  // ★style 높이와 dataset 높이를 같게 — makeFrameBlock 기본값 '520' 이 남으면 redo·저장→재로드에서 520px 로 부푼다
  ss.dataset.height = String(frameH);
  ss.dataset.padY = '0';
  if (asGroup) { ss.dataset.group = 'true'; ss.dataset.name = _nextGroupName(); }

  // 첫 번째 row 자리에 프레임 삽입
  rows[0].before(ss);

  // 도형 래퍼의 보이는 가로 위치 — 래퍼째 옮길 때 left 로 보존.
  // ★기준 = 새 프레임 ss 의 «패딩 상자»(absolute 자식의 원점). ss 를 넣은 «뒤», 블록을 옮기기 «전»에 잰다.
  //   section-inner 테두리 상자 기준으로 재면 섹션 좌우여백(인라인 padding, 예: 72px)·합쳐진 파트 패딩만큼
  //   한 번 더 밀린다(T-057 2라운드). ss 삽입으로 스크롤바가 생겨 가로 위치가 바뀌는 경우도 이 순서로 흡수.
  /* ★t5-08(원 블럭 실측) — «패딩 제외»(full-bleed) 에셋은 margin −padX 로 섹션 가장자리까지 나가 있다. 아래가 그 블럭을
     width:100% 로 프레임에 넣으면 margin 은 남고 폭만 프레임(=내용 폭)이 돼 «그림이 줄었다»(ab_yb8d4_m57ju7d 860→716 ·
     에셋 하나만 ⌘G 해도 같았다 — GROUP-FLOW-ASSET-WIDTH-SHRINK-01). 프레임은 overflow:hidden 이라 margin 째 넣어도 잘린다.
     ⇒ 묶을 블럭이 내용 폭 밖으로 나가 있으면 ⑴ 새 프레임을 패딩 제외로(프레임의 정본 스위치 dataset.fullBleed —
       prop-frame.js · drag-utils applyBlockFullBleed 한 벌) ⑵ 그 블럭은 «보이는 상자»(left·width px · margin 0)로 넣는다
       (아래 도형 래퍼가 보이는 가로 위치를 지키는 것과 같은 뜻). ⇒ 묶기 전후 화면 자리·폭이 같다. */
  /* 블럭 단위로 본다 — row 는 내용 폭 그대로이고, 그 안의 에셋이 margin 으로 나간다 */
  const _bleedRects = new Map();
  rows.forEach(row => {
    const units = shells.has(row) ? topLevelBlocksOf(row).filter(x => !_insideShapeFrame(x, row)) : [row];
    units.forEach(b => {
      if (isShapeFrame(b)) return;
      const cs = getComputedStyle(b);
      if ((parseFloat(cs.marginLeft) || 0) < 0 || (parseFloat(cs.marginRight) || 0) < 0) _bleedRects.set(b, b.getBoundingClientRect());
    });
  });
  /* ★t13D-07 ⑤ 후속(실물 png 261121) — 떠 있던 것(_floatIntoNew)이 새 그룹의 «가로» 밖이면(예: 섹션 왼쪽 20px 의 오버레이 글자 · 내용 폭은 패딩 32 안)
     그룹(overflow:hidden)이 그만큼 잘랐다(세로는 아래 :2808 갈래가 늘린다 · 가로는 빠져 있었다).
     ⇒ 위 «패딩 제외» 길을 그대로 탄다: 새 그룹 = 패딩 제외(섹션 가장자리까지) · 흐름 블럭은 모두 보이는 상자 그대로(폭 100% 블럭이 넓어지지 않게).
     shortcut: 섹션 «밖»까지 나간 떠 있는 것은 여전히 잘린다(패딩 제외는 섹션 패딩만큼) — 그런 배치가 생기면 그룹 폭을 자식 합집합으로. */
  if (_floatIntoNew?.length) {
    const _sr = ss.getBoundingClientRect();
    const _out = _floatIntoNew.some(u => { const r = u.getBoundingClientRect(); return r.left < _sr.left - 0.5 || r.right > _sr.right + 0.5; });
    if (_out) rows.forEach(row => (shells.has(row) ? topLevelBlocksOf(row).filter(x => !_insideShapeFrame(x, row)) : [row])
      .forEach(b => { if (!isShapeFrame(b) && !_bleedRects.has(b)) _bleedRects.set(b, b.getBoundingClientRect()); }));
  }
  if (_bleedRects.size && window.applyBlockFullBleed) {
    ss.dataset.fullBleed = 'true';
    window.applyBlockFullBleed(ss);
  }
  const _ssRect = ss.getBoundingClientRect();
  const _scale = ss.offsetWidth ? (_ssRect.width / ss.offsetWidth) || 1 : 1;
  const _originX = _ssRect.left + ss.clientLeft * _scale;
  const _bleedBox = new Map();   // 내용 폭 밖으로 나간 블럭 → 프레임 기준 { left, width } (캔버스 px)
  _bleedRects.forEach((r, b) => {
    // 회전한 블럭은 rect 가 회전 상자다 — 상자 중심과 제 폭으로 잰다(아래 px 폭 블럭과 같은 뜻)
    if (b.style.transform) _bleedBox.set(b, { left: Math.round((r.left + r.width / 2 - _originX) / _scale - b.offsetWidth / 2), width: b.offsetWidth });
    else _bleedBox.set(b, { left: Math.round((r.left - _originX) / _scale), width: Math.round(r.width / _scale) });
  });
  /* px 폭이 프레임보다 좁은 블럭도 보이는 상자 그대로 — 도형·패딩 제외 블럭과 같은 뜻. 안 그러면 아래 width:100% 가 폭 300 프레임을 716 으로 늘리고 가운데에서 왼쪽으로 옮긴다.
     자리는 상자 중심으로 잰다 — 회전한 블럭은 rect 가 회전 상자라 왼쪽 끝을 못 믿는다. */
  rows.forEach(row => {
    const units = shells.has(row) ? topLevelBlocksOf(row).filter(x => !_insideShapeFrame(x, row)) : [row];
    units.forEach(b => {
      if (isShapeFrame(b) || _bleedBox.has(b) || !(/^[\d.]+px$/.test(b.style.width) || b.dataset.fbW) || b.offsetWidth >= ss.clientWidth) return;   // fbW = 330 Fixed(min(px, …)) 도 px 폭과 같다
      const r = b.getBoundingClientRect();
      _bleedBox.set(b, { left: Math.round((r.left + r.width / 2 - _originX) / _scale - b.offsetWidth / 2), width: b.offsetWidth });
    });
  });
  const _shapeLeft = new Map();
  rows.forEach(row => {
    const sfs = isShapeFrame(row) ? [row] : [...row.querySelectorAll('.frame-block')].filter(isShapeFrame);
    sfs.forEach(w => {
      const r = w.getBoundingClientRect();
      _shapeLeft.set(w, Math.round((w.style.transform ? r.left + r.width / 2 - w.offsetWidth * _scale / 2 - _originX : r.left - _originX) / _scale));
    });
  });

  // 각 블록을 absolute 배치로 ss에 직접 이동
  let stackY = 0;
  let leftBehind = false;
  /* 회전·반전은 그대로 둔다(묶기 전후 화면이 같아야 한다). 이동값(translate)만 left·top 으로 옮긴다 — 위 자리 계산이 rect 로 이미 담았거나 아래서 더하므로, 남기면 ⌘⇧Z·재오픈 때 두 번 민다. */
  const _keepTurnFoldMove = el => {
    if (el.style.transform) {
      const rest = el.style.transform.replace(/translate\([^)]*\)\s*/g, '').trim();
      el.style.transform = /^rotate\(0deg\) scale\(1,\s*1\)$/.test(rest) ? '' : rest;
    }
    delete el.dataset.translateX;
    delete el.dataset.translateY;
    window.applyFrameRotationMargin?.(el);
  };
  rows.forEach(row => {
    const rowH = (row.offsetHeight || 60) + 2 * _rotMargin(row);
    const isShell = shells.has(row);
    // ★알맹이 퍼내기 — 명부(BLOCK_SEL)가 아니라 «성질»로 집는다(shape-frame.js topLevelBlocksOf).
    //   ⑴ 명부에 없던 타입(modal·gradient·speech-bubble·sticker)이 껍데기와 같이 삭제되던 게 닫힌다.
    //   ⑵ 자손 전수(querySelectorAll)가 아니라 최상위 한 겹이라, row 안의 텍스트프레임과 그 안의
    //      text-block 을 둘 다 잡아 «빈 프레임»을 남기던 중복 수확도 같이 닫힌다.
    const blocks = isShell
      ? topLevelBlocksOf(row).filter(x => !_insideShapeFrame(x, row))
      : [row];
    blocks.forEach(block => {
      const _dx = parseInt(block.dataset.translateX) || 0;
      const _top = stackY + _rotMargin(block) + (parseInt(block.dataset.translateY) || 0);
      /* 묶기가 지우는 흐름 자리를 적어 둔다 — ⌘⇧G(section-drag.js ungroupBlock)가 그대로 되돌린다. 저장본에도 남아야 ⌘G→저장→열기→⌘⇧G 가 같다.
         안 적으면 margin:auto 로 가운데 있던 블럭이 왼쪽으로, 패딩 제외 블럭이 안쪽으로 간다. 시험: tests/dom/group-roundtrip-place.dom.spec.js */
      const _flowBack = { p: block.style.position, l: block.style.left, t: block.style.top, w: block.style.width, mw: block.style.maxWidth, fm: block.dataset.fbMaxW, ml: block.style.marginLeft, mr: block.style.marginRight, mt: block.style.marginTop, mb: block.style.marginBottom, ox: block.dataset.offsetX, oy: block.dataset.offsetY, tf: block.style.transform, tx: block.dataset.translateX, ty: block.dataset.translateY };
      block.style.position = 'absolute';
      block.style.top = _top + 'px';
      if (isShapeFrame(block)) {
        // 도형 래퍼 — 크기 유지, 보이는 가로 위치 유지(width:100% 로 늘리지 않는다)
        const l = _shapeLeft.get(block) || 0;
        block.style.left = l + 'px';
        block.style.margin = '0';
        block.dataset.offsetX = String(l);
        block.dataset.offsetY = String(_top);
        _keepTurnFoldMove(block);
        _flowBack.gw = block.style.width; _flowBack.gt = block.style.transform; block.dataset.flowBack = JSON.stringify(_flowBack);
        block.classList.remove('selected');
        ss.appendChild(block);
        return;
      }
      const _bb = _bleedBox.get(block);
      if (_bb) {
        // ★t5-08 — 패딩 제외 블럭·px 폭 블럭: 보이는 상자 그대로(위 머리말)
        block.style.marginLeft = '0px';
        block.style.marginRight = '0px';
        block.style.left = _bb.left + 'px';
        block.style.width = _bb.width + 'px';
      } else {
        block.style.left = _dx + 'px';
        block.style.width = '100%';
      }
      _keepTurnFoldMove(block);
      _flowBack.gw = block.style.width; _flowBack.gt = block.style.transform; block.dataset.flowBack = JSON.stringify(_flowBack);
      block.classList.remove('selected');
      block.setAttribute('draggable', 'false');
      ss.appendChild(block);
    });
    stackY += rowH + GAP;
    // ★「껍데기만 지운다」 — 알맹이가 남아 있으면 절대 지우지 않는다(조용한 소실 금지의 최종 안전망).
    //   여기까지 왔는데 남은 게 있다 = 우리가 모르는 무언가가 있다는 뜻이니, 제자리에 두고 «알린다».
    if (isShell) {
      if (isEmptyShell(row)) row.remove();
      else leftBehind = true;
    }
  });
  if (leftBehind && window.showToast) {
    window.showToast('그룹에 못 넣은 블록이 있어 원래 자리에 남겼어요.');
  } else if (window.showToast && rows.length > 0 && !_floatIntoNew) {   // ★t5-08 — 떠 있던 것까지 넣는 경우엔 아래 한 줄이 말한다(성공 한 줄)
    /* 성공했다고 말해 준다 — 근거는 위 자유배치 갈래의 머리말.
       ⚠️못 넣고 남긴 블록이 있는 갈래는 그쪽 말이 더 중요하다 ⇒ «덮지 않는다».
         #editor-toast 는 재사용 노드라 나중 말이 앞말을 지운다(js/drag-utils.js showToast). */
    window.showToast(`${rows.length}개를 ${asGroup ? '그룹으로' : '프레임으로'} 묶었어요`);
  }

  /* ★t5-08 — 떠 있던 블럭을 방금 만든 그룹 안으로(자리 그대로). 프레임은 overflow:hidden 이라(위 :2050 머리말)
     그룹 상자가 그 블럭까지 덮어야 «값은 있는데 안 보이는» 쪽이 안 된다:
       아래로 나가면 = growFrameToFitChildren(자유배치 드롭과 같은 것) · 위로 나가면 = 자식 전부를 그만큼 내리고
       프레임을 margin-top 음수로 같은 만큼 올린다 ⇒ 화면 자리도, 그룹 아래 흐름도 안 변한다. */
  if (_floatIntoNew && _floatIntoNew.length) {
    _nestFloat(ss, _floatIntoNew);
    const kids = [...ss.children].filter(c => c.style && getComputedStyle(c).position === 'absolute');   // 인라인이 없어도(CSS 가 주는 absolute) 센다
    const minTop = Math.min(0, ...kids.map(c => parseInt(c.style.top, 10) || 0));
    if (minTop < 0) {
      const dy = -minTop;
      kids.forEach(c => {
        if (_xyCanon(c)) { _shiftXY(c, 0, dy); return; }
        const t = (parseInt(c.style.top, 10) || 0) + dy;
        c.style.top = t + 'px';
        if (c.dataset.offsetY != null) c.dataset.offsetY = String(t);
      });
      ss.style.marginTop = (-dy) + 'px';
      const h = (parseInt(ss.dataset.height, 10) || frameH) + dy;
      ss.style.height = h + 'px'; ss.style.minHeight = h + 'px';
      ss.dataset.height = String(h);
    }
    growFrameToFitChildren(ss);
    /* growFrameToFitChildren 은 «인라인» absolute 자식만 센다(frame-geometry.js) — 같은 자식 명부(kids)로 밑변을 한 번 더 본다 */
    const maxBottom = Math.max(0, ...kids.map(c => (parseInt(c.style.top, 10) || 0) + (c.offsetHeight || 0)));
    if (maxBottom > ss.offsetHeight) {
      ss.style.height = maxBottom + 'px'; ss.style.minHeight = maxBottom + 'px';
      ss.dataset.height = String(maxBottom);
    }
    window.showToast?.(`${rows.length + _floatIntoNew.length}개를 ${asGroup ? '그룹으로' : '프레임으로'} 묶었어요 (떠 있던 ${_floatIntoNew.length}개는 그 안에 자리 그대로)`);
  }

  window.bindFrameDropZone?.(ss);

  // 프레임 선택 상태로 전환
  window.deselectAll?.();
  sec.classList.add('selected');
  window.syncLayerActive?.(sec);
  ss.classList.add('selected');
  window._activeFrame = ss;
  window.showFrameProperties?.(ss);
  window.showFrameHandles?.(ss);
  window.buildLayerPanel();
  window.scheduleAutoSave?.();
}

export {
  SHAPE_DEFS, _shapeInnerSVG,   // #234·#241 앞 머리표(js/blocks/lead-mark.js)가 쉐이프 그림을 다시 씀(전역 덧 0)
  makeTextBlock,
  makeAssetBlock,
  makeGapBlock,
  makeIconCircleBlock,
  makeLabelGroupBlock,
  addLabelGroupBlock,
  makeTableBlock,
  addTextBlock,
  addBlankTextBlock,
  isVisuallyBlankButHasBreaks,
  groupSelectedBlocks,
  promoteToFrame,
  makePresetRow,
  addPresetRow,
  addAssetBlock,
  addGapBlock,
  addIconCircleBlock,
  addTableBlock,
  makeGraphBlock,
  addGraphBlock,
  makeDividerBlock,
  addDividerBlock,
  makeBridgeBlock,
  addBridgeBlock,
  addSection,
  makeFrameBlock,
  addFrameBlock,
  wrapSelectedBlocksInFrame,
  activateFrame,
  deactivateFrame,
};

window.addFrameBlock = addFrameBlock;
window.applyFrameRotationMargin = applyFrameRotationMargin;

// ── Shape Block ──
// rectangle/ellipse inner geometry는 stroke 두께에 맞춰 동적 계산 (stroke=0이면 풀폭, stroke>0이면 절반만 inset)
// line/arrow/polygon/star는 stroke가 도형의 일부라 inset 의미가 다름 — 그대로 유지
const SHAPE_DEFS = {
  rectangle: { vb: '0 0 100 100', h: 160, fill: true,  dynamic: true },
  ellipse:   { vb: '0 0 100 100', h: 160, fill: true,  dynamic: true },
  line:      { vb: '0 0 200 40',  h: 60,  fill: false, inner: `<line x1="10" y1="20" x2="190" y2="20" stroke-linecap="round"/>` },
  arrow:     { vb: '0 0 200 40',  h: 60,  fill: false, inner: `<line x1="10" y1="20" x2="172" y2="20" stroke-linecap="round"/><polygon points="170,10 194,20 170,30" fill="currentColor" stroke="none"/>` },
  polygon:   { vb: '0 0 200 180', h: 200, fill: true,  inner: `<polygon points="100,8 194,172 6,172"/>` },
  star:      { vb: '0 0 200 190', h: 200, fill: true,  inner: `<polygon points="100,8 122,70 188,70 135,110 155,172 100,132 45,172 65,110 12,70 78,70"/>` },
};

// stroke 두께에 맞춘 rectangle/ellipse inner SVG 생성
// strokeWidth는 user-space(viewBox) 단위로 해석됨. 절반만 inset해서 stroke 잘림 방지.
/* ★1013t2A1 — ellipse 는 셋째 인자 opts({count,gap,colors,shadow,id})를 받아 원 N개를 그린다(js/shape-ellipse.js).
   opts 가 없으면 옛 글자 그대로다(makeShapeBlock · updateShapeBlock swap 이 이 길을 탄다).
   ⚠️서명 글자 `(type, strokeWidth)` 는 그대로 둔다 — tests/unit/shape-frame-wiring.test.mjs 가 이 머리로 잘라
     «혼자» 실행한다(그 자리엔 ellipseInnerSVG 가 없다) ⇒ opts 는 arguments[2] 로 받고 없는 길은 옛 리터럴. */
/** 둥근 사각형 path(뷰박스 0~100) — o = inset · s = 변 길이(뷰박스) · r = [왼위,오른위,오른아래,왼아래] px · pw·ph = 그려진 px 크기
 *  모서리마다 짧은 변 절반을 넘지 않게(Figma 와 같은 자름) · 반지름 0 = 각진 모서리(호 없음) */
function _roundRectPath(o, s, r, pw, ph) {
  const lim = Math.min(pw, ph) / 2, f = (v) => +v.toFixed(3);
  const [tl, tr, br, bl] = r.map((v) => Math.min(lim, Math.max(0, Number(v) || 0)));
  const ax = (v) => v * 100 / pw, ay = (v) => v * 100 / ph, x0 = o, y0 = o, x1 = o + s, y1 = o + s;
  const arc = (v, x, y) => (v > 0 ? ` A${f(ax(v))} ${f(ay(v))} 0 0 1 ${f(x)} ${f(y)}` : ` L${f(x)} ${f(y)}`);
  return `<path d="M${f(x0 + ax(tl))} ${f(y0)} H${f(x1 - ax(tr))}${arc(tr, x1, y0 + ay(tr))} V${f(y1 - ay(br))}${arc(br, x1 - ax(br), y1)} H${f(x0 + ax(bl))}${arc(bl, x0, y1 - ay(bl))} V${f(y0 + ay(tl))}${arc(tl, x0 + ax(tl), y0)} Z"/>`;
}
/** 둥근 사각형만 크기 바뀌면 다시 그린다 — 크기는 부모 프레임 style 이 바꾸고 SVG 는 CSS 로 따라만 간다(shape-conic.js 와 같은 까닭 · 같은 꼴) */
let _rrRO = null;
function _watchRoundRect(svg) {
  if (typeof ResizeObserver === 'undefined' || svg._rrWatched) return;
  _rrRO = _rrRO || new ResizeObserver((es) => es.forEach((e) => { const b = e.target.closest?.('.shape-block'); if (b?.isConnected) refreshShapeInnerSVG(b); }));
  svg._rrWatched = true; _rrRO.observe(svg);
}
function _shapeInnerSVG(type, strokeWidth) {
  const opts = arguments[2];
  const sw = Math.max(0, Number(strokeWidth) || 0);
  // stroke=0일 때 미세한 inset도 없음 (풀폭 100%)
  const half = sw / 2;
  if (type === 'rectangle') {
    /* ★327⑤(지디 261201 · 새 키 data-radius + data-radius-tl/tr/br/bl) — 둥근 사각형 = path 하나. 늘임 viewBox(0~100 · preserveAspectRatio none)라
       px 반지름을 축마다 환산(rx = r·100/폭 · ry = r·100/높이) ⇒ 화면에선 원형 모서리 · 크기 바뀌면 다시(ResizeObserver · _watchRoundRect).
       shortcut: 면별 굵기(sides)와 같이 오면 둥근 모서리가 이긴다(굵기 = 한 값) — 면별+둥긂이 같이 필요해지면 변마다 호 붙은 선으로 */
    if (opts && Array.isArray(opts.radii)) return _roundRectPath(half, Math.max(0, 100 - sw), opts.radii, opts.pw, opts.ph);
    /* ★표준 Stroke 4-2b 면별 굵기(opts.sides = [위, 오른쪽, 아래, 왼쪽] · 키 strokeWidthTop/Right/Bottom/Left 있을 때만) — 면(선 없음) + 변마다 선 하나(제 굵기 · 변 «안쪽»에 = 옛 사각형과 같은 안쪽 그림)
       키 없으면 아래 옛 rect 한 줄 그대로(옛 바이트 · refreshShapeInnerSVG 멱등) */
    if (opts && Array.isArray(opts.sides)) {
      const [t, r, b, l] = opts.sides.map((v) => Math.max(0, Number(v) || 0));
      const ln = (x1, y1, x2, y2, w) => (w > 0 ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}" fill="none"/>` : '');
      return `<rect x="0" y="0" width="100" height="100" rx="0" stroke="none"/>` + ln(0, t / 2, 100, t / 2, t) + ln(100 - r / 2, 0, 100 - r / 2, 100, r) + ln(0, 100 - b / 2, 100, 100 - b / 2, b) + ln(l / 2, 0, l / 2, 100, l);
    }
    const w = Math.max(0, 100 - sw);
    const h = Math.max(0, 100 - sw);
    return `<rect x="${half}" y="${half}" width="${w}" height="${h}" rx="0"/>`;
  }
  if (type === 'ellipse') {
    if (opts) return ellipseInnerSVG({ ...opts, sw });
    const r = Math.max(0, 50 - half);
    return `<ellipse cx="50" cy="50" rx="${r}" ry="${r}"/>`;   // = ellipseInnerSVG({sw}) (유닛 U1 이 같은 글자를 잠근다)
  }
  // 다른 타입은 SHAPE_DEFS의 정적 inner 사용
  return SHAPE_DEFS[type]?.inner || '';
}
window._shapeInnerSVG = _shapeInnerSVG;

// 블록의 inner SVG geometry를 현재 strokeWidth에 맞춰 다시 그림 (rectangle/ellipse만 동적)
/* ★도형 그라데이션 «짝» 다시 잇기(0919 QA, 치명① 저장→로드 변형).
   그라데이션 def id 와 fill URL 은 block.id 에서 만든다(grad-<id>). 그런데 붙여넣기는 사본 안의 [id] 를
   전부 새로 짓고(def → grad-shp_<새>), ⌘D·재로드는 block.id 만 바뀌는 경우가 있어 fill 이 원본 def 를 빌리거나
   (원본이 지워지면) 빈 도형이 됐다. 이 함수가 «도형 안의 그라데이션 def 1개 = grad-<지금 block.id>» 로 맞추고
   fill URL 을 전부 그 id 로 다시 건다. 멱등. 반환 = 바꾼 게 있으면 true. */
function relinkShapeGradient(block) {
  if (!block || !block.classList?.contains('shape-block')) return false;
  const svg = block.querySelector('svg');
  if (!svg) return false;
  /* ★1013t2A1 — 원 이너 그림자 필터도 같은 병(붙여넣기·⌘D 가 [id] 를 새로 짓는다)·같은 처방.
     필터 1개 = eish-<지금 block.id>, filter="url(#eish-…)" 를 전부 그 id 로. */
  let fxChanged = false;
  {
    const fWant = ellipseFilterId(block.id);
    const flts = [...svg.querySelectorAll('filter[id^="eish-"]')];
    if (flts.length) {
      if (flts[0].id !== fWant) { flts[0].id = fWant; fxChanged = true; }
      flts.slice(1).forEach(f => { f.remove(); fxChanged = true; });
      svg.querySelectorAll('[filter^="url(#eish-"]').forEach(el => {
        if (el.getAttribute('filter') !== `url(#${fWant})`) { el.setAttribute('filter', `url(#${fWant})`); fxChanged = true; }
      });
    }
  }
  /* t13B-05 리뷰 ①(지디 261127) — 배열 그림자 filter(fxsh-<id> · js/effects-shadow.js _fxshId)도 같은 병·같은 처방.
     사본 filter 는 붙여넣기 문이 엉뚱한 id 로 바꾸고 url(#…) 은 «원본» filter 를 가리켜, 원본을 고치면 사본 겉이 바뀌었다. */
  {
    const fWant = `fxsh-${block.id || 'shp_anon'}`;
    const flts = [...svg.querySelectorAll(':scope > filter[id^="fxsh-"]')];
    if (flts.length) {
      if (flts[0].id !== fWant) { flts[0].id = fWant; fxChanged = true; }
      flts.slice(1).forEach(f => { f.remove(); fxChanged = true; });
      svg.querySelectorAll('[filter^="url(#fxsh-"]').forEach(el => {
        if (el.getAttribute('filter') !== `url(#${fWant})`) { el.setAttribute('filter', `url(#${fWant})`); fxChanged = true; }
      });
    }
  }
  const defsGrads = [...svg.querySelectorAll('linearGradient, radialGradient')];
  const fills = [...svg.querySelectorAll('[fill^="url(#"]')];
  if (!defsGrads.length && !fills.length) return fxChanged;
  const want = `grad-${block.id || 'shp_anon'}`;
  let changed = fxChanged;
  if (defsGrads.length) {
    // 정본 def = 이미 want 인 것 > 지금 fill 이 가리키는 것 > 첫 번째
    const ref = (fills[0]?.getAttribute('fill') || '').match(/^url\(#([^)]+)\)/)?.[1];
    const keep = defsGrads.find(g => g.id === want) || defsGrads.find(g => g.id === ref) || defsGrads[0];
    if (keep.id !== want) { keep.id = want; changed = true; }
    defsGrads.forEach(g => { if (g !== keep && g.id === want) { g.remove(); changed = true; } });
    fills.forEach(el => {
      if (el.getAttribute('fill') !== `url(#${want})`) { el.setAttribute('fill', `url(#${want})`); changed = true; }
    });
  } else if (!block.dataset.shapeGradient) {
    // def 가 없는데 fill 만 URL — 그라데이션 메타도 없으면 끊긴 참조 → 단색으로 되돌린다(빈 도형 방지)
    fills.forEach(el => { el.setAttribute('fill', 'currentColor'); changed = true; });
  }
  return changed;
}
window.relinkShapeGradient = relinkShapeGradient;

/* ★[F2 · 2026-09-22] 도형 inner SVG 의 «DOM 직렬화꼴» — 아래 가드의 자.
   왜 필요한가: `<ellipse …/>` 를 innerHTML 로 «넣으면» 읽을 땐 `<ellipse …></ellipse>` 로 나온다
   (실측, 크로미움). 그래서 _shapeInnerSVG() 의 생문자열로 「지금 값과 같은가」를 재면
   ★영영 같지 않다 ⇒ 가드가 한 번도 안 걸린다. 같은 표현끼리 재려고 한 번 «넣었다 읽어»
   canon 을 만든다(type|strokeWidth 당 한 번, 캐시). */
const _shapeInnerCanonCache = new Map();
function _shapeInnerSVGCanon(type, strokeWidth, opts) {
  /* ★1013t2A1 — 캐시 키 = «생성 문자열» 자체. 옛 `type|sw` 키는 opts(갯수·색·그림자)를 몰라
     다른 원 줄의 canon 을 돌려준다. 같은 문자열 → 같은 canon 이라 F2 멱등은 그대로다. */
  const raw = _shapeInnerSVG(type, strokeWidth, opts);
  let v = _shapeInnerCanonCache.get(raw);
  if (v === undefined) {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    probe.innerHTML = raw;
    v = probe.innerHTML;
    if (_shapeInnerCanonCache.size > 300) _shapeInnerCanonCache.clear();   // 색 조합이 많아도 무한히 안 큰다
    _shapeInnerCanonCache.set(raw, v);
  }
  return v;
}

function refreshShapeInnerSVG(block) {
  if (!block) return;
  const type = block.dataset.shapeType || 'rectangle';
  const def = SHAPE_DEFS[type];
  /* ★표준 Stroke 단계 5 — 선·화살표 끝점(키 strokeStart/strokeEnd 있을 때만 · 없으면 SHAPE_DEFS 정적 inner 그대로 = 옛 바이트) */
  if ((type === 'line' || type === 'arrow') && def) {
    const d = block.dataset, has = d.strokeStart != null || d.strokeEnd != null;
    const svg0 = block.querySelector('svg.shape-svg');
    if (svg0 && (has || svg0.querySelector('[data-end-main]'))) {
      const raw = has ? shapeEndsSVG(type, d.strokeStart, d.strokeEnd) : def.inner;
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); probe.innerHTML = raw;
      if (svg0.innerHTML !== probe.innerHTML) svg0.innerHTML = probe.innerHTML;   // 멱등(F2 규율 — 같으면 안 씀)
      window.paintShapeLook?.(block);
    }
    return;
  }
  if (!def || !def.dynamic) return;
  const sw = Number(block.dataset.shapeStrokeWidth ?? 0) || 0;
  const svg = block.querySelector('svg.shape-svg');
  if (!svg) return;
  // gradient 보존: 기존 defs 캐시 + 적용된 fill url 확인
  const defs = svg.querySelector(':scope > defs');
  const defsHTML = defs ? defs.outerHTML : '';
  // shape에 gradient가 적용 중이면 inner에 fill="url(#..)" 다시 부여
  const gradMeta = block.dataset.shapeGradient;
  /* ★[F2 · 2026-09-22] «복원한 결과 = 복원의 입력» 을 지키는 자리.
     rebindAll(js/io/save-load.js) 은 restoreSnapshot(⌘Z) 과 switchPage 가 «둘 다» 지나는 길인데,
     여기서 무조건 다시 쓰면 태그 사이 공백 텍스트노드가 사라져 «복원 직후 라이브 ≠ 방금 복원한
     스냅샷» 이 된다(실측 diff = 공백 8바이트, 7949B→7941B). 그러면 다음 표본이 «다르다»고
     판정돼 칸이 하나 더 쌓이고, 그 칸의 ⌘Z 는 아무 일도 안 한다 = 먹통 칸(T-131 ⑧ · T-136).
     ⇒ 쓸 값이 지금 값과 같으면 «안» 쓴다. 이 함수를 멱등으로 만든다.
     ⚠️그라데이션이 걸린 도형은 아래에서 fill 을 url(#…) 로 다시 칠하므로 가드에 안 걸려
       계속 다시 쓰지만, 다시 쓴 «결과»가 매번 같으므로(공백이 원래 없다) 멱등은 유지된다. */
  /* ★1013t2A1 — 원 N개·개별 색·이너 그림자는 dataset 이 정본이고 «여기서» 그린다(유일한 그리개).
     ⛔패널에만 그리개를 두면 로드·⌘Z 가 이 함수를 지나며 원 1개로 주저앉는다. */
  let opts;
  let _keepInner = false;   // ★327⑤ 리뷰 ⑤ — 크기를 끝내 모르면 «둥근 그림만» 그대로 두고 그 밖(그라데이션·그림자 다시)은 아래 그대로
  if (type === 'rectangle') {   // ★327⑤ 둥근 모서리(키 data-shape-radius 있을 때만 · 없으면 아래 옛 길 그대로 = 옛 바이트 · ⛔옛 data-radius = Offset Path 것 · 리뷰 ①)
    const d = block.dataset, r0 = parseFloat(d.shapeRadius) || 0, rc = window.cornerRadii?.readCorners(d, 'shapeRadius', r0) || [r0, r0, r0, r0];
    if (rc.some((v) => v > 0)) {
      /* 크기 = 그려진 px · 숨은 자리(clientWidth 0)면 그릇 프레임 style px(프레임이 크기 주인 · 리뷰 ⑤) */
      /* 리뷰 2회차 ⑤ — 자기 상자 먼저(제 style px · 감싸개 없이 free 프레임에 절대 배치된 도형) → 바로 위 감싸개 → 가장 가까운 프레임 마지막 */
      const px = (v) => (/px$/.test(v || '') ? parseFloat(v) : 0), boxes = [block, block.parentElement?.classList?.contains('frame-block') ? block.parentElement : null, block.closest('.frame-block')];
      const size = (k) => boxes.reduce((n, el) => n || px(el?.style[k]), 0);
      const pw = svg.clientWidth || size('width'), ph = svg.clientHeight || size('height');
      if (pw > 0 && ph > 0) opts = { radii: rc, pw, ph }; else _keepInner = true;
      const lim = pw > 0 && ph > 0 ? Math.min(pw, ph) / 2 : Infinity;   // 리뷰 2회차 ④ — path 와 같은 깎은 값(모서리마다 짧은 변 절반 · _roundRectPath)
      block.style.setProperty('--shape-r', rc.map((v) => Math.min(lim, Math.max(0, v)) + 'px').join(' '));   // 리뷰 ④ — 이미지 자름·블러 둥긂(editor-blocks.css «--shape-r»)
      _watchRoundRect(svg);
    } else if (block.style.getPropertyValue('--shape-r')) { block.style.removeProperty('--shape-r'); if (block.getAttribute('style') === '') block.removeAttribute('style'); }   // 리뷰 2회차 ③ — 빈 style="" 안 남김(안 만진 사각형과 같은 바이트)
  }
  if (type === 'rectangle' && !opts) {   // ★표준 Stroke 4-2b — 면별 키(stroke-look.js 와 같은 이름 · import 0 — 이 파일을 단독으로 올리는 하네스) 있을 때만 변마다 선
    const d = block.dataset, K = ['strokeWidthTop', 'strokeWidthRight', 'strokeWidthBottom', 'strokeWidthLeft'];
    if (sw > 0 && K.some((k) => d[k] != null)) opts = { sides: K.map((k) => (d[k] != null ? Number(d[k]) || 0 : sw)) };
  }
  if (type === 'ellipse') {
    const d = block.dataset;
    opts = { count: d.ellipseCount, gap: d.ellipseGap, colors: d.ellipseColors, shadow: d.ellipseShadow, id: block.id };
    const vb = ellipseViewBox(d.ellipseCount, d.ellipseGap);
    if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb);
  }
  const _next = defsHTML + _shapeInnerSVGCanon(type, sw, opts);
  /* t13B-05 리뷰 V1 — 배열 그림자 filter 는 «그대로» 옮겨 둔다(지우고 다시 지으면 숨은 자리에선 폴백 크기 글이 돼 «열기만 = 문서 바뀜») */
  const _fxKeep = block.dataset.fxShadows !== undefined ? svg.querySelector(':scope > filter[id^="fxsh-"]') : null;
  const _gradUrl = gradMeta ? `url(#grad-${block.id || 'shp_anon'})` : null;
  const _paintGrad = (root) => root.querySelectorAll('rect,ellipse,circle,polygon,path').forEach(el => {
    if (el.getAttribute('fill') === 'none') return;
    if (el.hasAttribute('data-ell-own')) return;   // ★명시(원마다 색) > 파생(그라데이션)
    if (el.getAttribute('fill') !== _gradUrl) el.setAttribute('fill', _gradUrl);
  });
  const _placeKeep = (root, f) => { const d = root.querySelector(':scope > defs'); d ? d.after(f) : root.prepend(f); };
  /* 161 — 기대 = 다시 쓴 «뒤» 모습(그라데이션 칠 → 보존 filter · 그림자 url · 실제 길과 같은 순서). 같으면 안 쓴다(그림자·그라데이션 도형을 열기·⌘Z 마다 헛되이 다시 쓰던 것) */
  let _want = _next;
  if (_fxKeep || _gradUrl) {
    const p = svg.cloneNode(false); p.innerHTML = _next;
    if (_gradUrl) _paintGrad(p);
    if (_fxKeep) {
      _placeKeep(p, _fxKeep.cloneNode(true));
      const u = `url(#fxsh-${block.id || 'shp_anon'})`;   /* effects-shadow.js _fxshId · _FILL_SEL 과 같은 꼴 */
      p.querySelectorAll(':scope > rect, :scope > ellipse, :scope > circle, :scope > polygon, :scope > polyline, :scope > path, :scope > line').forEach(n => n.setAttribute('filter', u));
    }
    _want = p.innerHTML;
  }
  if (!_keepInner && svg.innerHTML !== _want) {
    svg.innerHTML = _next;
    if (_fxKeep) _placeKeep(svg, _fxKeep);
  }
  if (_gradUrl) _paintGrad(svg);
  relinkShapeGradient(block);   // def id 도 grad-<지금 id> 로(붙여넣기로 id 가 바뀐 사본·저장본 치유)
  if (block.dataset.fxShadows !== undefined) window.applyFxShadow?.(block);   // t13B-05 — 위 innerHTML 이 그림자 svg 필터를 지웠다 → 다시 짓는다
}
window.refreshShapeInnerSVG = refreshShapeInnerSVG;

/* ══ 표준 Stroke 단계 5 — 끝점(§4c ②b stroke-ends · 시안 strokestd2 24) ══
 * 값 = none · round · square · arrow-line · arrow-triangle · arrow-reversed · arrow-circle · arrow-diamond
 * 기본 = 지금 그림(실측): 선 = round/round(<line stroke-linecap="round">) · 화살표 = round/arrow-triangle(polygon 170,10 194,20 170,30 · 선 끝 172)
 * 그림 = 본선(끝 butt · data-end-main) + 끝마다 모양(data-end · 실선 고정 stroke-dasharray none · 둥글게/네모 = 길이 0 선의 끝 모양 = 옛 선 끝과 같은 그림) */
const SHAPE_END_KINDS = ['none', 'round', 'square', 'arrow-line', 'arrow-triangle', 'arrow-reversed', 'arrow-circle', 'arrow-diamond'];
function shapeEndsDefault(type) { return type === 'arrow' ? { start: 'round', end: 'arrow-triangle' } : { start: 'round', end: 'round' }; }
function _shapeEndPart(kind, t, d) {
  const Y = 20, L = 24;
  const sol = ' data-end="1" stroke-dasharray="none"';
  switch (kind) {
    case 'round': case 'square': return { part: `<line x1="${t + d * 4}" y1="${Y}" x2="${t + d * 4}" y2="${Y}" stroke-linecap="${kind}"${sol}/>`, cut: t + d * 4 };
    case 'arrow-triangle': return { part: `<polygon points="${t},${Y} ${t + d * L},10 ${t + d * L},30" fill="currentColor" stroke="none" data-end="1"/>`, cut: t + d * 22 };
    case 'arrow-line': return { part: `<polyline points="${t + d * 14},12 ${t},${Y} ${t + d * 14},28" fill="none" stroke-linejoin="miter" stroke-linecap="butt"${sol}/>`, cut: t };
    case 'arrow-reversed': return { part: `<polygon points="${t},10 ${t},30 ${t + d * L},${Y}" fill="currentColor" stroke="none" data-end="1"/>`, cut: t + d * 2 };
    case 'arrow-circle': return { part: `<circle cx="${t + d * 8}" cy="${Y}" r="8" fill="currentColor" stroke="none" data-end="1"/>`, cut: t + d * 8 };
    case 'arrow-diamond': return { part: `<polygon points="${t},${Y} ${t + d * 10},10 ${t + d * 20},${Y} ${t + d * 10},30" fill="currentColor" stroke="none" data-end="1"/>`, cut: t + d * 18 };
    default: return { part: '', cut: t + d * 4 };   // none = 끝 장식 없음(본선 butt)
  }
}
function shapeEndsSVG(type, start, end) {
  const df = shapeEndsDefault(type), ok = (k, f) => (SHAPE_END_KINDS.includes(k) ? k : f);
  const s = _shapeEndPart(ok(start, df.start), 6, 1), e = _shapeEndPart(ok(end, df.end), 194, -1);
  return `<line x1="${s.cut}" y1="20" x2="${e.cut}" y2="20" stroke-linecap="butt" data-end-main="1"/>` + s.part + e.part;
}
if (typeof window !== 'undefined') Object.assign(window, { shapeEndsSVG, shapeEndsDefault, SHAPE_END_KINDS });

function makeShapeBlock(type = 'rectangle') {
  const def = SHAPE_DEFS[type] || SHAPE_DEFS.rectangle;
  const block = document.createElement('div');
  block.className = 'shape-block';
  block.dataset.type = 'shape';
  block.dataset.shapeType = type;
  block.dataset.shapeColor = '#cccccc';
  // ★기본 테두리 0(현빈 0918) — 채움 도형만. line/arrow 는 선 자체가 stroke 라 0이면 «안 보이는 선» → 3 유지.
  //   기존 도형은 dataset 을 그대로 읽으므로 불변(신규만).
  const sw = def.fill ? 0 : 3;
  block.dataset.shapeStrokeWidth = String(sw);
  block.id = genId('shp');
  const innerSVG = def.dynamic ? _shapeInnerSVG(type, sw) : def.inner;
  /* ★[F2 · 2026-09-22] ⛔`${innerSVG}` 앞뒤에 줄바꿈·들여쓰기를 넣지 마라 — 그 공백이 DOM 에
     «텍스트노드»로 살아서 삽입 시점 스냅샷에 들어가는데, refreshShapeInnerSVG 가 나중에
     그걸 지운다 ⇒ 복원 직후 라이브 ≠ 스냅샷 ⇒ 먹통 칸(T-131 ⑧ · T-136).
     (여는 태그 «안»의 줄바꿈은 속성 사이라 텍스트노드를 안 만든다 — 그건 그대로 둬도 된다.) */
  block.innerHTML = `<svg class="shape-svg" viewBox="${def.vb}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"
    style="color:#cccccc;stroke-width:${sw};fill:${def.fill ? 'currentColor' : 'none'};stroke:currentColor;">${innerSVG}</svg>`;
  return { block };
}

// ── Annotation Block → js/blocks/annotation-block.js 로 분리 (2026-06-14, block-factory 책임 분해) ──

/* 12895 ④(현빈 · 대성 261207) — 새 그리드 칸에 넣은 에셋·사각형 = 칸 안 너비 기준 · 높이 = 비율
   옛 그리드 칸 그림 = 칸 안 너비 100%(grid-block.js:2448-2450) · 높이 = 그림 비율(:2584) · 빈 자리 최소 180(:245 GRID_IMG_EMPTY_MIN_H)
   칸이 아니면 false(아무것도 안 함). ratio = 높이/너비 · fixedH 를 주면 그 높이. */
/* 프리셋 비율 = 높이 / (고정 너비 || 바탕 860) — 패널 프리셋 단추와 같은 바탕(prop-asset.js:203-208 data-w 860 · Logo 200 · A4 410) */
const ASSET_BASE_W = 860;
const _assetPresetRatio = (P) => P.height / (P.width || ASSET_BASE_W);
function _fitToGridCell(el, ratio, fixedH) {
  const cell = el?.parentElement?.closest('.frame-block');
  if (!window.isFrameGridCell?.(cell)) return false;
  const cs = getComputedStyle(cell);
  const w = Math.round(cell.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
  if (!(w > 0)) return false;
  /* 지디 C26 판정(261207) — 칸 너비 맞춤은 «고정 px 폭» 블럭에만. 빈 폭(CSS 100%)·%·calc(«패딩 제외» calc(100% + 2·padX)·음수 마진) 은
     너비 저장값 손 0(칸 너비가 바뀌면 따라가야 · 칸 밖으로 옮기면 꽉 채움 복귀 · 칸 안 맞춤은 CSS 몫 — frame-grid-cell-size C26) → 높이만 그려진 너비 기준 */
  const keepW = !/^\d+(\.\d+)?px$/.test(el.style.width || '');
  let bw = keepW ? el.offsetWidth : w;
  if (keepW && !(bw > 0)) bw = w;   // 접힌 섹션·lazy 숨김(display:none)이면 offsetWidth 0 → 높이 0px 저장 막음 = 칸 안 너비로(지디 84ed0310e 덧 ①)
  const h = fixedH ?? Math.round(bw * ratio);
  if (!keepW) el.style.width = w + 'px';
  el.style.height = h + 'px';
  return { w: bw, h };
}
window.frameGridFitAsset = (el, ratio) => _fitToGridCell(el, ratio);   // 패널 프리셋 단추(prop-asset.js)가 칸 안 에셋에 부름 — 칸 아니면 false
function addShapeBlock(type = 'rectangle') {
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();

  const { block } = makeShapeBlock(type);
  // block/svg 크기는 CSS 100%로 frame에 위임 — 인라인 스타일 불필요

  // 별도 Frame(sub-section) 생성 — 100×100에 맞는 크기
  const ss = makeFrameBlock();
  ss.dataset.layerName = type;
  ss.setAttribute('data-layer-name', type);
  ss.dataset.width  = '100';
  ss.dataset.height = '100';
  ss.style.width    = '100px';
  ss.style.height   = '100px';
  ss.style.maxWidth = '100%';
  ss.style.margin   = '0 auto';
  ss.style.alignSelf = 'center';
  ss.style.minHeight = '100px';
  // 배경 제거
  ss.style.backgroundColor = 'transparent';
  ss.style.background = '';
  ss.style.padding = '0';
  ss.dataset.bg = '';
  // shape block을 ss 직속으로 배치
  block.style.position = 'absolute';
  block.style.left = '0';
  block.style.top  = '0';
  ss.appendChild(block);
  bindBlock(block);

  // 삽입 대상 결정: 활성 프레임 → 선택된 프레임 → 섹션 레벨
  // ★도형 래퍼 안에 도형을 넣지 않는다 — 활성이 도형 래퍼면 한 단계 위 실제 프레임(SSOT)
  const activeFrame = _insFrameGate(resolveInsertFrame(window._activeFrame));

  if (activeFrame && activeFrame.closest('.section-block') === sec) {
    // 활성 프레임 안에 삽입
    if (activeFrame.dataset.freeLayout === 'true') {
      const stackY = _calcFreeLayoutStackY(activeFrame);
      ss.style.position = 'absolute';
      ss.style.left = '20px';
      ss.style.top  = stackY + 'px';
    }
    activeFrame.appendChild(ss);
    _followFrameHAlign(activeFrame, ss);   // E122 — 도형 래퍼도 프레임 정렬을 따른다
  } else {
    const selSS = document.querySelector('.frame-block.selected');
    const isSelShapeFrame = isShapeFrame(selSS);
    if (selSS && !isSelShapeFrame && !selSS.dataset.textFrame && selSS.closest('.section-block') === sec && (typeof window.frameTakesInsert !== 'function' || window.frameTakesInsert(selSS))) {   // H11 — 오브젝트 선택이면 아래 섹션 레벨 → 다음 형제
      // 선택된 프레임 안에 삽입
      if (selSS.dataset.freeLayout === 'true') {
        const stackY = _calcFreeLayoutStackY(selSS);
        ss.style.position = 'absolute';
        ss.style.left = '20px';
        ss.style.top  = stackY + 'px';
      }
      (window.frameGridInsertTarget?.(selSS) || selSS).appendChild(ss);   // 그리드 호스트면 칸으로(frame-grid.js)
      _followFrameHAlign(selSS, ss);   // E122
    } else {
      // 섹션 레벨에 삽입 (shape frame은 다른 ss 중첩 금지)
      // insertAfterSelected 가 _activeFrame 을 resolveInsertFrame 으로 해석하므로 도형 래퍼 안엔 안 들어간다.
      // 단 «일반 프레임»이 활성이면서 섹션 레벨로 온 경우(다른 섹션 등)는 기존처럼 활성 해제 후 삽입.
      const prevActiveSS = window._activeFrame;
      window._activeFrame = null;
      insertAfterSelected(sec, ss);
      window._activeFrame = prevActiveSS;
      // 새로 만든 도형 프레임을 화면 안으로 스크롤 (섹션 레벨 추가 시 폴드 밖 방지)
      ss.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  { const f = _fitToGridCell(ss, 1);   // 12895 ④ 칸 = 칸 안 너비 · 1:1(100×100 비율)
    if (f) { ss.dataset.width = String(f.w); ss.dataset.height = String(f.h); ss.style.minHeight = f.h + 'px'; } }
  window.bindFrameDropZone?.(ss);
  window.buildLayerPanel();
  // ★0919 QA: 새 도형을 «선택»한다 — 예전엔 _activeFrame=래퍼 + 래퍼 프레임 속성만 열고 .selected 는 직전 블럭에
  //   남겨 둬서, 삽입 직후 ⌫ 가 새 도형 대신 직전 블럭(텍스트 등)을 지웠다.
  if (typeof window.selectShapeBlock === 'function') window.selectShapeBlock(block);
  else { window._activeFrame = ss; window.showFrameProperties?.(ss); }
}

/* ★207행 BLOCK-CONVERT-RECT-ASSET-FRAME-01 ⓐ(현빈 GO 261123 · 지디 Q1 = 가) — 에셋 → 사각형 «한 방향»(에셋 Fill 칠 종류 «단색»).
   같은 자리·크기·회전·불투명도·테두리(색·굵기)·모서리·레이어 이름 그대로 · 그림은 사각형 «이미지 칠»로 옮긴다(버리지 않음 ⇒ 확인창 없음) · ⌘Z 한 칸.
   사각형 «Fill 이미지»는 사각형 그대로(Figma 꼴) — 사각형 → 에셋 길은 없다. 프레임 → 사각형/에셋 입구도 없다(지디 Q2 = 할 일 없음).
   틀 = addShapeBlock 과 같은 래퍼(makeFrameBlock) + makeShapeBlock — 새 꼴을 안 만든다. */
function convertAssetToRect(ab) {
  if (!ab || !ab.classList?.contains('asset-block') || !ab.isConnected) return null;
  const img = ab.querySelector('img.asset-img');
  const src = img && img.getAttribute('src') ? img.getAttribute('src') : '';
  const w = ab.offsetWidth || parseInt(ab.style.width) || 100, h = ab.offsetHeight || parseInt(ab.style.height) || 100;
  window.pushHistory?.();
  const { block } = makeShapeBlock('rectangle');
  const ss = makeFrameBlock();
  const name = ab.dataset.layerName || 'rectangle';
  ss.dataset.layerName = name; ss.setAttribute('data-layer-name', name);
  ss.dataset.width = String(Math.round(w)); ss.dataset.height = String(Math.round(h));
  ss.style.width = Math.round(w) + 'px'; ss.style.height = Math.round(h) + 'px'; ss.style.minHeight = Math.round(h) + 'px'; ss.style.maxWidth = '100%';
  ss.style.backgroundColor = 'transparent'; ss.style.background = ''; ss.style.padding = '0'; ss.dataset.bg = '';
  /* 자리 — 떠 있으면 좌표 그대로 · 흐름이면 같은 자리(replaceWith) 같은 가로 맞춤 */
  for (const k of ['position', 'left', 'top', 'opacity', 'zIndex']) if (ab.style[k]) ss.style[k] = ab.style[k];
  /* 회전·반전 = 에셋 키(rotation·flipH/V) → 사각형 키(shapeRotation·flipH/V · 패널·회전 손잡이·Figma 가 읽는 자리) — 래퍼에 transform 을 베끼면 키가 0 으로 남아 패널 0°·Figma 0° 였다 */
  const tfRest = (ab.style.transform || '').replace(/\s*rotate\([^)]*\)/g, '').replace(/\s*scale\(\s*-?1\s*,\s*-?1\s*\)/g, '').trim();
  if (tfRest) ss.style.transform = tfRest;
  for (const k of ['flipH', 'flipV']) if (ab.dataset[k] === '1') block.dataset[k] = '1';
  if (ab.style.position !== 'absolute') { ss.style.margin = ab.style.margin || '0 auto'; ss.style.alignSelf = ab.style.alignSelf || 'center'; }
  for (const k of ['overlayBlock', 'x', 'y']) if (ab.dataset[k] !== undefined) ss.dataset[k] = ab.dataset[k];
  const _c4 = window.cornerRadii?.readStyleCorners(ab) ?? null;   // 에셋 → 프레임: 네 값이면 넷 다 옮김(7-3 · 리뷰 ❻ · 왼위만 옮기지 않음)
  const r = _c4 ? Math.max(..._c4) : parseInt(ab.style.borderRadius) || 0;
  /* ★327⑤ 리뷰 2회차 ⑥ — 둥글기 = 사각형 제 키(data-shape-radius · 모서리 따로 네 값)로 · 감싸개 옛 data-radius·border-radius 자름 안 씀(둥글기 둘·패널 0 표시 막음 · Figma 도 바꿀 때 cornerRadius 지킴) */
  if (r) block.dataset.shapeRadius = String(r);
  if (_c4) window.cornerRadii.writeCorners(block.dataset, 'shapeRadius', _c4);
  const sw = parseInt(ab.dataset.strokeWidth || '0'); if (sw > 0) { block.dataset.shapeStrokeWidth = String(sw); block.dataset.shapeStrokeColor = ab.dataset.strokeColor || '#000000'; }
  if (ab.dataset.bgColor) block.dataset.shapeColor = ab.dataset.bgColor;
  block.style.position = 'absolute'; block.style.left = '0'; block.style.top = '0';
  window.writeRotation?.(block, parseFloat(ab.dataset.rotation) || 0);   // 반전 scale 도 같이 붙는다(block-flip.js)
  ss.appendChild(block);
  ab.replaceWith(ss);
  bindBlock(block);
  window.refreshShapeInnerSVG?.(block);
  if (src) window._applyShapeImage?.(block, src, ab.dataset.fit === 'contain' ? 'fit' : 'fill');
  window.bindFrameDropZone?.(ss);
  window.buildLayerPanel?.();
  if (typeof window.selectShapeBlock === 'function') window.selectShapeBlock(block);
  window.triggerAutoSave?.();
  return block;
}
window.convertAssetToRect = convertAssetToRect;

// ── setSectionBg: 섹션 단위 배경색 설정 ──
// sectionEl: .section-block 요소 또는 섹션 id(string)
// color: hex 색상 문자열 (#ffffff 등). null/''이면 배경색 제거
window.setSectionBg = function(sectionEl, color) {
  const sec = typeof sectionEl === 'string' ? document.getElementById(sectionEl) : sectionEl;
  if (!sec || !sec.classList.contains('section-block')) return false;
  /* ★1013t2E1 — 그라데이션이 «끼면»(지금 값이든 새 값이든) 그리기를 prop-section.js _applySectionBg 한 자리에 맡긴다:
     backgroundColor 만 쓰면 ⑴ 새 그라데이션은 안 그려지고 ⑵ 옛 그라데이션은 backgroundImage 에 남아 새 색을 덮는다.
     ⛔단색→단색 길은 한 글자도 안 바꾼다(아래 그대로). */
  const _gradInvolved = window.isSectionGradient?.(sec.dataset.bg) || window.isSectionGradient?.(color);
  /* ★★prev-06 — ★메시가 켜져 있으면 ★색을 주는 순간 ★걷는다(패널 `_setSecBg` 와 ★같은 규약).
     ⛔안 걷으면 ★이 API 로 준 색이 ★메시에 ★덮여 ★아무 일도 ★안 한다 — ★위 그라데이션 설명과 ★같은 병이다.
     ★`_meshWas` 가 참이면 ★아래 `applySectionBg` 를 ★불러야 ★메시 그림이 ★치워진다. */
  const _meshWas = !!sec.dataset.bgMesh;
  if (_meshWas) delete sec.dataset.bgMesh;
  delete sec.dataset.bgMeshGeo;   // ★t4-03 — 메시를 걷으면 모서리 자리도 같이
  if (color) {
    sec.style.backgroundColor = color;
    sec.dataset.bg = color;
  } else {
    sec.style.backgroundColor = '';
    delete sec.dataset.bg;
  }
  if (_gradInvolved || _meshWas) window.applySectionBg?.(sec);
  window.triggerAutoSave?.();
  return true;
};

// ── setSectionBgImage: 섹션 단위 배경 이미지 설정 ──
// sectionEl: .section-block 요소 또는 섹션 id(string). src: 이미지 URL/dataURL. null/''이면 제거.
// canvas는 innerHTML로 직렬화되므로 inline style만으로 영속됨(별도 직렬화 불필요). dataset.bgImg는 참조용.
window.setSectionBgImage = function(sectionEl, src) {
  const sec = typeof sectionEl === 'string' ? document.getElementById(sectionEl) : sectionEl;
  if (!sec || !sec.classList.contains('section-block')) return false;
  if (src) {
    sec.style.backgroundImage    = `url("${String(src).replace(/"/g, '\\"')}")`;
    sec.style.backgroundSize     = 'cover';
    sec.style.backgroundPosition = 'center';
    sec.style.backgroundRepeat   = 'no-repeat';
    sec.dataset.bgImg = src;
  } else {
    sec.style.backgroundImage = '';
    sec.style.backgroundSize = '';
    sec.style.backgroundPosition = '';
    sec.style.backgroundRepeat = '';
    delete sec.dataset.bgImg;
  }
  window.triggerAutoSave?.();
  return true;
};

// ── Speech Bubble Block ───────────────────────────────────────────────────────
// iMessage 스타일 SVG 말꼬리
// left/right: 비대칭 (right는 CSS scaleX(-1) 반전), center: 대칭 하향
/* 240(지디 ⓐ) — 꼬리 새 키 셋(block 의 data-bubble-tail-shape 'curve'|'triangle' · -w px · -arc −100~100) · 셋 다 없으면 옛 SVG 글자 그대로(저장 바이트 0)
   곡률 = 곡선은 베지어 손잡이를 줄(chord)에서 (1+arc/100)배 · 삼각형은 빗변을 그 줄 법선으로 휨 */
const _tailR = (n) => Math.round(n * 100) / 100;
function _tailBend(p0, c1, c2, p1, a) {
  const at = (t) => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
  const f = (c, t) => { const q = at(t); return `${_tailR(q[0] + (c[0] - q[0]) * (1 + a))} ${_tailR(q[1] + (c[1] - q[1]) * (1 + a))}`; };
  return `C${f(c1, 1 / 3)} ${f(c2, 2 / 3)} ${p1[0]} ${p1[1]}`;
}
function _tailQ(p0, p1, a, k = 8) {   // 곧은 변을 법선 쪽으로 휨(a=0 이면 곧은 줄)
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
  return `Q${_tailR((p0[0] + p1[0]) / 2 - dy / L * a * k)} ${_tailR((p0[1] + p1[1]) / 2 + dx / L * a * k)} ${p1[0]} ${p1[1]}`;
}
function getBubbleTailSVG(tail, block) {
  const ds = block?.dataset || {};
  if (ds.bubbleTailShape != null || ds.bubbleTailW != null || ds.bubbleTailArc != null) {
    const tri = ds.bubbleTailShape === 'triangle', a = Math.max(-100, Math.min(100, parseInt(ds.bubbleTailArc, 10) || 0)) / 100;
    const w = parseInt(ds.bubbleTailW, 10) || 0, ctr = tail === 'center', vw = ctr ? 18 : 19;
    let d;
    if (ctr) d = tri ? `M0 0 ${_tailQ([0, 0], [9, 16], a)} ${_tailQ([9, 16], [18, 0], a)} Z`
      : `M0 0 ${_tailBend([0, 0], [5, 3], [8, 12], [9, 16], a)} ${_tailBend([9, 16], [10, 12], [13, 3], [18, 0], a)} Z`;
    else d = tri ? `M0 0 L19 0 L19 16 ${_tailQ([19, 16], [0, 0], a)} Z`   // 역직각삼각형 — 윗변 몸에 붙고 바깥 세로변 · 빗변(곡률)
      : `M18.3597 14.7395 ${_tailBend([18.3597, 14.7395], [9.25742, 16.3944], [2.32729, 11.6364], [0, 9.05055], a)} L0.258587 1.29294 ${_tailBend([0.258587, 1.29294], [2.75826, 1.81011], [8.17136, 2.27557], [9.82631, 0], a)} ${_tailBend([9.82631, 0], [9.56773, 9.30914], [16.5496, 13.9637], [18.3597, 14.7395], a)} Z`;
    return `<svg class="tb-bubble-tail" viewBox="0 0 ${vw} 16" xmlns="http://www.w3.org/2000/svg" width="${w || vw}" height="16"${w ? ` preserveAspectRatio="none" style="width:${w}px"` : ''}><path d="${d}"/></svg>`;
  }
  if (tail === 'center') {
    // 대칭형 — 팁이 정가운데 아래를 향함
    return `<svg class="tb-bubble-tail" viewBox="0 0 18 16" xmlns="http://www.w3.org/2000/svg" width="18" height="16"><path d="M0 0 C5 3 8 12 9 16 C10 12 13 3 18 0 Z"/></svg>`;
  }
  // left / right 공용 (right는 CSS scaleX(-1) 처리) — Figma bubble-tail 벡터
  return `<svg class="tb-bubble-tail" viewBox="0 0 19 16" xmlns="http://www.w3.org/2000/svg" width="19" height="16"><path d="M18.3597 14.7395C9.25742 16.3944 2.32729 11.6364 0 9.05055L0.258587 1.29294C2.75826 1.81011 8.17136 2.27557 9.82631 0C9.56773 9.30914 16.5496 13.9637 18.3597 14.7395Z"/></svg>`;
}
window.getBubbleTailSVG = getBubbleTailSVG;

/* ★BT3(2026-10-04) 말풍선 «스타일» = 배경·글자색 프리셋. 패널 드롭다운(prop-text-wireup-bubble.js)과
   MCP(updateSpeechBubbleBlock bubbleStyle)가 «이 한 곳»을 부른다.
   뿌리: 904c5027(「Apple은 추후 정의」) 이래 드롭다운은 .tb-bubble 에 data-bubble-style 만 붙였고 그 속성을 읽는 CSS 가
     레포 어디에도 없었다 ⇒ 세 옵션 모두 같은 모습(07d8178b 실측: 셋 다 rgb(229,229,234)).
   ★CSS 속성선택자가 아니라 «인라인 값»으로 쓰는 이유 — ⑴배경색 칸이 이미 인라인(--bubble-bg·backgroundColor)이라
     CSS 규칙으로는 한 번이라도 배경을 만진 블럭에서 다시 「적용 안 됨」이 된다 ⑵내보내기(export-html.js)는 자기 CSS 를
     따로 들고 있어 새 규칙을 못 본다 — 인라인은 그대로 실린다 ⑶옛 문서에 남은 bubbleStyle 값이 «열 때» 모습을 바꾸지 않는다.
   스타일은 «출발점»이다 — 고른 뒤 배경색 칸으로 바꾸면 그 색이 이긴다. 'default' = 인라인을 지워 CSS 기본으로.
   apple 의 모습은 원 커밋이 정의하지 않았다 — 레인이 고른 초록 #34c759 · 흰 글자를 2026-10-04 현빈이 「애플 메시지 녹색」으로 확정. */
const _sbToken = (name, fb) => {
  try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb; } catch (_) { return fb; }
};
const SPEECH_BUBBLE_STYLES = {
  default:  () => null,
  imessage: () => ({ bg: _sbToken('--preset-chat-bg-right', '#1888fe'), color: _sbToken('--preset-chat-text-right', '#ffffff') }),
  // 2026-10-04 현빈 확정 「애플 메시지 녹색」 — 904c5027 「Apple은 추후 정의」의 빈칸을 채움(RG1 닫힘)
  apple:    () => ({ bg: '#34c759', color: '#ffffff' }),
};
function applySpeechBubbleStyle(block, style) {
  const bubbleEl = block?.querySelector('.tb-bubble');
  if (!bubbleEl || !SPEECH_BUBBLE_STYLES[style]) return false;
  block.dataset.bubbleStyle = style;
  delete bubbleEl.dataset.bubbleStyle;   // 옛 판의 표식(읽는 CSS 없음) — 남기지 않는다
  const p = SPEECH_BUBBLE_STYLES[style]();
  if (!p) {
    block.style.removeProperty('--bubble-bg');
    bubbleEl.style.backgroundColor = '';
    bubbleEl.style.color = '';
  } else {
    block.style.setProperty('--bubble-bg', p.bg);
    bubbleEl.style.backgroundColor = p.bg;
    bubbleEl.style.color = p.color;
  }
  return true;
}
window.applySpeechBubbleStyle = applySpeechBubbleStyle;

function makeSpeechBubbleBlock(tail) {
  tail = tail || 'left';
  const block = document.createElement('div');
  block.className = 'text-block speech-bubble-block';
  block.dataset.type = 'speech-bubble';
  block.dataset.tail = tail;
  block.dataset.bubbleStyle = 'default';
  block.dataset.showSender = 'false';
  block.dataset.senderName = 'Your name';
  block.id = genId('sb');
  const phText = '말풍선 텍스트를 입력하세요';
  block.innerHTML = `<div class="tb-sender-name" style="display:none">Your name</div><div class="tb-bubble" contenteditable="false" style="font-family:'Pretendard',sans-serif" data-placeholder="${phText}" data-is-placeholder="true">${phText}</div>${getBubbleTailSVG(tail)}`;
  return { block };
}

function addSpeechBubbleBlock(tail) {
  tail = tail || 'left';

  const sec = window.getSelectedSection();
  if (!sec) { window.showNoSelectionHint?.(); return; }
  window.pushHistory();

  const { block } = makeSpeechBubbleBlock(tail);
  const tf = _makeTextFrame();
  tf.appendChild(block);

  // 텍스트프레임 빈 영역 클릭 시 내부 버블 블록 선택 위임
  tf.addEventListener('click', e => {
    if (e.target === tf) block.click();
  });

  insertAfterSelected(sec, tf);
  bindBlock(block);
  window.buildLayerPanel();
  window.selectSection(sec);
}

// ─── Liner (곡선 텍스트) — SVG textPath 기반 text-block 변형 ──────────────
// speech-bubble 동형. .text-block.liner-block, dataset.liner JSON, 숨김 미러 .tb-liner + .lnr-svg.
// 렌더/곡률/폰트 매핑은 liner-transform.js (applyLiner/ensureLiner)가 담당.
function makeLinerBlock(preset) {
  preset = preset || 'arc-up';
  const block = document.createElement('div');
  block.className = 'text-block liner-block';
  block.dataset.type = 'liner';
  block.id = genId('lnr');
  block.dataset.liner = JSON.stringify({ preset, curvature: 50 });
  const phText = '곡선 텍스트';
  // 미러 div(.tb-liner): 편집/폭측정용 contenteditable. 평소 숨김(CSS), 편집중만 노출.
  // SVG(.lnr-svg): 화면 표시용 textPath. applyLiner가 viewBox/path d/font 채움.
  block.innerHTML = `<div class="tb-liner" contenteditable="false" style="font-family:'Pretendard',sans-serif" data-placeholder="${phText}" data-is-placeholder="true">${phText}</div><svg class="lnr-svg" xmlns="http://www.w3.org/2000/svg"><defs><path fill="none"></path></defs><text text-anchor="middle"><textPath startOffset="50%"></textPath></text></svg>`;
  return { block };
}

function addLinerBlock(preset) {
  preset = preset || 'arc-up';

  const sec = window.getSelectedSection();
  if (!sec) { window.showNoSelectionHint?.(); return; }
  window.pushHistory();

  const { block } = makeLinerBlock(preset);
  const tf = _makeTextFrame();
  tf.appendChild(block);

  // 텍스트프레임 빈 영역 클릭 시 내부 라이너 블록 선택 위임
  tf.addEventListener('click', e => {
    if (e.target === tf) block.click();
  });

  insertAfterSelected(sec, tf);
  bindBlock(block);
  // SVG 초기 렌더 (viewBox/path d/font/text)
  window.applyLiner?.(block, { preset, curvature: 50 });
  window.buildLayerPanel();
  window.selectSection(sec);
}

// ─── update* functions for secondary blocks (MCP partial update entry points) ────────
// divider / asset / table / icon-circle / graph / gap / speech-bubble / label-group / shape / icon-text

// ─── updateDividerBlock — divider 블록 부분 수정 (id 기반) ──────────────────
// banner02 패턴 미러. before snapshot + pushHistory + applied 추적 + applyDividerStyle + autosave.
// 지원 필드 (data-* 매핑):
//   - lineColor  (color)        → dataset.lineColor
//   - lineStyle  (enum)         → dataset.lineStyle  (solid|dashed|dotted)
//   - lineWeight (int 1~40)     → dataset.lineWeight   (★10 DIVIDER — 칸 안 구분선 줄 상한과 같게 40)
//   - lineWidthPct (int 5~100)  → dataset.lineWidthPct (100 = 키 지움 = 옛 꽉참/px)
//   - lineAlign  (enum)         → dataset.lineAlign    (left|center|right · center = 키 지움)
//   - padV       (int 0~120)    → dataset.padV
//   - padH       (int 0~2000)    → dataset.padH
//   - lineDir    (enum)         → dataset.lineDir    (horizontal|vertical)
//   - lineLength (int 20~400)   → dataset.lineLength  (vertical일 때만 시각 영향)
function updateDividerBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('divider-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `divider-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  // before 스냅샷 (mutate 전, undo 푸시 전)
  const before = {
    lineColor:  block.dataset.lineColor,
    lineStyle:  block.dataset.lineStyle,
    lineWeight: block.dataset.lineWeight,
    padV:       block.dataset.padV,
    padH:       block.dataset.padH,
    lineDir:    block.dataset.lineDir,
    lineLength: block.dataset.lineLength,
    lineWidthPct: block.dataset.lineWidthPct,
    lineAlign:  block.dataset.lineAlign,
  };

  window.pushHistory?.();

  const applied = {};

  // ── helpers ──
  const _setInt = (datasetKey, value, min, max) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return false;
    if (min !== undefined && n < min) return false;
    if (max !== undefined && n > max) return false;
    block.dataset[datasetKey] = String(Math.trunc(n));
    return true;
  };
  const _COLOR_RE = /^#[0-9a-fA-F]{3,8}$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/;
  const _isValidColor = (v) => {
    if (typeof v !== 'string') return false;
    const s = v.trim();
    if (!s || s.length > 64) return false;
    return s === 'transparent' || _COLOR_RE.test(s);
  };

  // 1) lineColor
  if (partial.lineColor !== undefined && partial.lineColor !== null) {
    if (!_isValidColor(partial.lineColor)) {
      return { ok: false, code: 'INVALID', message: `invalid lineColor: ${partial.lineColor}` };
    }
    block.dataset.lineColor = String(partial.lineColor).trim();
    applied.lineColor = block.dataset.lineColor;
  }

  // 2) lineStyle
  if (partial.lineStyle !== undefined && partial.lineStyle !== null) {
    if (!['solid', 'dashed', 'dotted'].includes(partial.lineStyle)) {
      return { ok: false, code: 'INVALID', message: `invalid lineStyle: ${partial.lineStyle}` };
    }
    block.dataset.lineStyle = partial.lineStyle;
    applied.lineStyle = partial.lineStyle;
  }

  // 3) lineWeight (1~40 · ★10 DIVIDER — 칸 안 구분선 줄 GRID_DIVIDER_H_MAX 와 같게)
  if (partial.lineWeight !== undefined && partial.lineWeight !== null) {
    if (!_setInt('lineWeight', partial.lineWeight, 1, 40)) {
      return { ok: false, code: 'INVALID', message: `invalid lineWeight: ${partial.lineWeight} (1~40)` };
    }
    applied.lineWeight = Number(block.dataset.lineWeight);
  }

  // 4) padV (0~120)
  if (partial.padV !== undefined && partial.padV !== null) {
    if (!_setInt('padV', partial.padV, 0, 120)) {
      return { ok: false, code: 'INVALID', message: `invalid padV: ${partial.padV} (0~120)` };
    }
    applied.padV = Number(block.dataset.padV);
  }

  // 5) padH (0~2000)
  if (partial.padH !== undefined && partial.padH !== null) {
    if (!_setInt('padH', partial.padH, 0, 2000)) {
      return { ok: false, code: 'INVALID', message: `invalid padH: ${partial.padH} (0~2000)` };
    }
    applied.padH = Number(block.dataset.padH);
  }

  // 6) lineDir
  if (partial.lineDir !== undefined && partial.lineDir !== null) {
    if (!['horizontal', 'vertical'].includes(partial.lineDir)) {
      return { ok: false, code: 'INVALID', message: `invalid lineDir: ${partial.lineDir}` };
    }
    block.dataset.lineDir = partial.lineDir;
    applied.lineDir = partial.lineDir;
  }

  // 7) lineLength (20~400) — dataset에는 항상 저장, 시각 효과는 lineDir=vertical일 때만
  if (partial.lineLength !== undefined && partial.lineLength !== null) {
    if (!_setInt('lineLength', partial.lineLength, 20, 400)) {
      return { ok: false, code: 'INVALID', message: `invalid lineLength: ${partial.lineLength} (20~400)` };
    }
    applied.lineLength = Number(block.dataset.lineLength);
  }

  // 7b) lineWidthPct (5~100 · 100 = 키 지움) · lineAlign (left|center|right · center = 키 지움) — ★10 DIVIDER(PLAN §⑦-3)
  if (partial.lineWidthPct !== undefined && partial.lineWidthPct !== null) {
    const n = Number(partial.lineWidthPct);
    if (!Number.isFinite(n) || n < 5 || n > 100) {
      return { ok: false, code: 'INVALID', message: `invalid lineWidthPct: ${partial.lineWidthPct} (5~100)` };
    }
    if (n >= 100) delete block.dataset.lineWidthPct; else block.dataset.lineWidthPct = String(Math.trunc(n));
    applied.lineWidthPct = n >= 100 ? 100 : Math.trunc(n);
  }
  if (partial.lineAlign !== undefined && partial.lineAlign !== null) {
    if (!['left', 'center', 'right'].includes(partial.lineAlign)) {
      return { ok: false, code: 'INVALID', message: `invalid lineAlign: ${partial.lineAlign}` };
    }
    if (partial.lineAlign === 'center') delete block.dataset.lineAlign; else block.dataset.lineAlign = partial.lineAlign;
    applied.lineAlign = partial.lineAlign;
  }

  // 8) 실 스타일 반영 (필수)
  try {
    if (typeof window.applyDividerStyle === 'function') {
      window.applyDividerStyle(block);
    }
  } catch (e) {
    return { ok: false, code: 'RENDER_ERROR', message: e.message };
  }

  // 9) 우측 패널 갱신 (선택 상태일 때만)
  if (block.classList.contains('selected')) {
    try { window.showDividerProperties?.(block); } catch (_) {}
  }
  // 10) 레이어 패널 (이름 변경 가능성 대비)
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ── 수정 (update_asset_block MCP 진입점) ───────────────────────────────────
// PM의 update_asset_block(MCP) → main(_invokeRendererUpdateAssetBlock) → 여기.
// banner02/mockup/card/step 패턴 미러링: pushHistory + before snapshot + applied 추적 + autosave.
// asset-block은 renderer 함수가 따로 없고 inline style + dataset + 자식(.asset-img/.asset-overlay) 직접 조작 구조.
// 지원 필드:
//   - 크기/모양: width(px 또는 860+=full bleed), height(px), borderRadius(px)
//   - 정렬/패딩: align(left|center|right) + style.alignSelf 동기, usePadx(true|false) — 음수 margin + width calc
//   - 이미지: fit(cover|contain) — img.style.objectFit 동기, imgSrc(""=clear, setAssetImageFromSrc 사용)
//   - 배경: bgColor("" reset; hex/rgb/rgba/hsl/transparent 허용)
//   - 오버레이: overlay(true|false), overlayOpacity(0~100 → rgba 알파), overlayPosition(flex-start|center|flex-end)
//   - preset: 'logo' (200x64 강제 + usePadx 무시), 'none' (dataset.preset delete)
//   - layerName: 80자
function updateAssetBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('asset-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `asset-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  // ── 색상 정규식 (banner02/comparison 패턴 동일) ──
  const COLOR_RE = /^#[0-9a-fA-F]{3,8}$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/;
  const _isValidColor = (v) => {
    if (typeof v !== 'string') return false;
    const s = v.trim();
    if (s.length === 0 || s.length > 64) return false;
    return s === 'transparent' || COLOR_RE.test(s);
  };

  // ── before 스냅샷 (mutate/pushHistory 전) ──
  const before = {
    width: block.style.width || '',
    height: block.style.height || '',
    borderRadius: block.style.borderRadius || '',
    backgroundColor: block.style.backgroundColor || '',
    align: block.dataset.align || '',
    usePadx: block.dataset.usePadx || '',
    fit: block.dataset.fit || '',
    bgColor: block.dataset.bgColor || '',
    overlay: block.dataset.overlay || '',
    preset: block.dataset.preset || '',
    baseHeight: block.dataset.baseHeight || '',
    layerName: block.dataset.layerName || '',
    imgSrc: block.dataset.imgSrc || '',
  };

  window.pushHistory?.();

  const applied = {};

  // ── 헬퍼 ──
  const _enum = (key, allowed) => {
    if (!allowed.includes(partial[key])) {
      return { ok: false, code: 'INVALID', message: `invalid ${key}: ${partial[key]}. allowed: ${allowed.join('|')}` };
    }
    return null;
  };
  const _intRange = (key, min, max) => {
    const n = Number(partial[key]);
    if (!Number.isFinite(n)) return { ok: false, code: 'INVALID', message: `${key} must be number` };
    if (n < min || n > max) return { ok: false, code: 'INVALID', message: `${key} out of range [${min},${max}]` };
    return { value: Math.round(n) };
  };

  // section-inner padX 산출 (usePadx 적용 시 음수 margin 폭 계산용)
  const _resolvePadX = () => {
    const inner = block.closest('.section-inner');
    const hasOverride = inner && inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined;
    const globalPx = (window.state?.pageSettings?.padX) || 0;
    if (inner && hasOverride) {
      const n = parseInt(inner.dataset.paddingX);
      return Number.isFinite(n) ? n : globalPx;
    }
    return globalPx;
  };

  // ── 1) preset (다른 width/height에 영향 주므로 먼저 처리) ──
  // 'logo' → 200x64 강제 + width opt 무시 + usePadx 무시 (inline margin 제거)
  // 'none' → dataset.preset delete
  if (partial.preset !== undefined && partial.preset !== null) {
    const err = _enum('preset', ['logo', 'none']);
    if (err) return err;
    if (partial.preset === 'logo') {
      block.dataset.preset = 'logo';
      block.style.width = '200px';
      block.style.height = '64px';
      block.style.marginLeft = '';
      block.style.marginRight = '';
      block.dataset.baseHeight = '64';
      applied.preset = 'logo';
      applied.width = 200;
      applied.height = 64;
    } else {
      delete block.dataset.preset;
      applied.preset = 'none';
    }
  }

  // ── 2) width (logo preset이면 무시 — preset이 이미 width 강제 처리) ──
  if (partial.width !== undefined && partial.width !== null && block.dataset.preset !== 'logo') {
    const r = _intRange('width', 100, 860);
    if (r.ok === false) return r;
    if (r.value >= 860) {
      // full bleed — 패딩제외면 calc()+음수마진 세트 복원, 아니면 inline width 제거 (prop-asset.applyW와 동일 규약)
      if (window.applyAssetFullBleed) window.applyAssetFullBleed(block); else block.style.width = '';
    } else {
      block.style.width = r.value + 'px';
      // align에 맞춰 alignSelf 재정렬 (prop-asset의 applyW 패턴)
      const a = block.dataset.align || 'center';
      block.style.alignSelf = a === 'left' ? 'flex-start' : a === 'right' ? 'flex-end' : 'center';
    }
    applied.width = r.value;
  }

  // ── 3) height (logo preset이면 무시) ──
  if (partial.height !== undefined && partial.height !== null && block.dataset.preset !== 'logo') {
    const r = _intRange('height', 200, 1600);
    if (r.ok === false) return r;
    block.style.height = r.value + 'px';
    block.dataset.baseHeight = String(r.value); // padX 비례 계산 기준 동기
    applied.height = r.value;
    applied.baseHeight = r.value;
  }

  // ── 4) borderRadius ──
  if (partial.borderRadius !== undefined && partial.borderRadius !== null) {
    const r = _intRange('borderRadius', 0, 120);
    if (r.ok === false) return r;
    block.style.borderRadius = r.value + 'px';
    applied.borderRadius = r.value;
  }

  // ── 5) align (dataset + style.alignSelf 동기) ──
  if (partial.align !== undefined && partial.align !== null) {
    const err = _enum('align', ['left', 'center', 'right']);
    if (err) return err;
    block.dataset.align = partial.align;
    block.style.alignSelf = partial.align === 'left' ? 'flex-start'
      : partial.align === 'right' ? 'flex-end' : 'center';
    applied.align = partial.align;
  }

  // ── 6) usePadx (음수 margin + width calc 자동 적용; logo preset이면 무시) ──
  if (partial.usePadx !== undefined && partial.usePadx !== null && block.dataset.preset !== 'logo') {
    const err = _enum('usePadx', ['true', 'false']);
    if (err) return err;
    block.dataset.usePadx = partial.usePadx;
    const padX = _resolvePadX();
    if (partial.usePadx === 'true' && padX > 0) {
      block.style.marginLeft = -padX + 'px';
      block.style.marginRight = -padX + 'px';
      block.style.width = `calc(100% + ${padX * 2}px)`;
    } else {
      block.style.marginLeft = '';
      block.style.marginRight = '';
      // partial.width로 명시 지정된 경우엔 유지, 그 외엔 초기화.
      // ★단 calc()는 «패딩제외» 산물이라 usePadx='false'와 양립 불가 → 명시 width가 있어도 제거한다.
      //   (위 width 분기가 >=860일 때 assetFullBleedWidth로 calc을 넣으므로, 한 호출에 usePadx:'false'가
      //    섞이면 «음수마진 없는 calc»만 남는다 — 폭 860인데 콘텐츠폭은 716이라 align=left면 섹션
      //    우측으로 넘쳐 잘리고 align=right면 좌측이 잘린다. 08-27 실측)
      if (partial.width === undefined || partial.width === null
          || String(block.style.width).includes('calc(')) {
        block.style.width = '';
      }
    }
    applied.usePadx = partial.usePadx;
  }

  // ── 7) bgColor (placeholder 배경; "" = reset) ──
  /* ★T-011 곁가지(2026-09-22): 배경은 «그라데이션»일 수도 있다 — 그건 backgroundColor 가 아니라
     background-image 에 실린다(패널의 onGradient 가 ab.style.background 에 쓴다).
     backgroundColor 만 만지면 reset 도 솔리드 덮어쓰기도 화면을 한 픽셀도 못 바꾸면서
     ok:true 를 돌려준다 = 도구가 거짓말을 한다. ⇒ 두 가지에서 먼저 단축을 비워 그라데이션을 걷어낸다.
     패널 쪽 onApply 가 이미 같은 순서다(prop-asset.js · prop-frame.js ss-bg 와 같은 패턴).
     ⚠️style.background(단축)를 «읽어» 판정하지 마라 — backgroundColor 만 지운 상태에서는 단축이
       직렬화되지 못해 ''로 읽히는데 background-image 는 살아 있다(실측). 쓰기로만 쓴다. */
  if (partial.bgColor !== undefined && partial.bgColor !== null) {
    if (partial.bgColor === '') {
      delete block.dataset.bgColor;
      block.style.background = '';
      block.style.backgroundColor = '';
      applied.bgColor = '';
    } else {
      if (!_isValidColor(partial.bgColor)) {
        return { ok: false, code: 'INVALID', message: `invalid bgColor: ${partial.bgColor} (allowed: #hex | rgb(a)/hsl(a)() | transparent)` };
      }
      const c = String(partial.bgColor).trim();
      block.dataset.bgColor = c;
      block.style.background = '';
      block.style.backgroundColor = c;
      applied.bgColor = c;
    }
  }

  // ── 7.5) scratchId — 대용량 이미지 "교체" (INV-B3/B1 결손 #3·#4) ──
  //   ★imgSrc는 IPC 문자열이라 200000자 캡이 걸린다(≈150KB — 실사진은 대부분 넘는다).
  //     반면 add_asset_block(scratchId)는 renderer가 자기 IndexedDB를 직접 읽어 7MB(≈5MB)까지
  //     받는다 — "붙이기"와 "교체"가 35배 비대칭이던 원인이 여기(update 쪽에만 scratchId 경로가
  //     없었던 것)였다. 같은 window._getScratchItemByIdForMCP 경로를 태워 대칭을 맞춘다.
  if (partial.scratchId !== undefined && partial.scratchId !== null) {
    if (partial.imgSrc !== undefined && partial.imgSrc !== null) {
      return { ok: false, code: 'INVALID', message: 'imgSrc and scratchId are mutually exclusive' };
    }
    if (typeof partial.scratchId !== 'string' || !partial.scratchId.startsWith('sp_')) {
      return { ok: false, code: 'INVALID', message: 'scratchId must be a string starting with "sp_"' };
    }
    const scItem = typeof window._getScratchItemByIdForMCP === 'function'
      ? window._getScratchItemByIdForMCP(partial.scratchId, { includeSrc: true })
      : null;
    if (!scItem || !scItem.src) {
      return { ok: false, code: 'NOT_FOUND', message: 'scratch item not found or empty: ' + partial.scratchId };
    }
    if (typeof window.setAssetImageFromSrc === 'function') {
      try { window.setAssetImageFromSrc(block, scItem.src); } catch (e) {
        return { ok: false, code: 'RENDER_ERROR', message: 'setAssetImageFromSrc failed: ' + e.message };
      }
    } else {
      block.classList.add('has-image');
      block.dataset.imgSrc = scItem.src;
    }
    applied.scratchId = partial.scratchId;
  }

  // ── 8) imgSrc — setAssetImageFromSrc / clearAssetImage 사용 ──
  // "" 빈문자열 = 이미지 해제 (.has-image 클래스도 제거)
  // 외부 헬퍼 부재 시 dataset.imgSrc만 갱신 (graceful fallback)
  if (partial.imgSrc !== undefined && partial.imgSrc !== null) {
    if (typeof partial.imgSrc !== 'string') {
      return { ok: false, code: 'INVALID', message: 'imgSrc must be string' };
    }
    const src = partial.imgSrc;
    if (src.length > 200000) {
      return { ok: false, code: 'TOO_LARGE', message: 'imgSrc too long (>200000)' };
    }
    if (/["\r\n]/.test(src)) {
      return { ok: false, code: 'INVALID', message: 'imgSrc contains quote/newline (escape unsafe)' };
    }
    if (src === '') {
      if (typeof window.clearAssetImage === 'function') {
        try { window.clearAssetImage(block); } catch (e) {
          // fallback
          block.classList.remove('has-image');
          delete block.dataset.imgSrc;
        }
      } else {
        block.classList.remove('has-image');
        delete block.dataset.imgSrc;
      }
      applied.imgSrc = '';
    } else {
      if (typeof window.setAssetImageFromSrc === 'function') {
        try { window.setAssetImageFromSrc(block, src); } catch (e) {
          return { ok: false, code: 'RENDER_ERROR', message: 'setAssetImageFromSrc failed: ' + e.message };
        }
      } else {
        // fallback (full helper 부재시 최소 동작)
        block.classList.add('has-image');
        block.dataset.imgSrc = src;
      }
      applied.imgSrc = src;
    }
  }

  // ── 9) fit (img.style.objectFit + dataset.fit 동기) ──
  if (partial.fit !== undefined && partial.fit !== null) {
    const err = _enum('fit', ['cover', 'contain']);
    if (err) return err;
    block.dataset.fit = partial.fit;
    const img = block.querySelector('.asset-img');
    if (img) img.style.objectFit = partial.fit;
    applied.fit = partial.fit;
  }

  // ── 10) overlay 토글 (자식 .asset-overlay 보장 생성) ──
  if (partial.overlay !== undefined && partial.overlay !== null) {
    const err = _enum('overlay', ['true', 'false']);
    if (err) return err;
    block.dataset.overlay = partial.overlay;
    let overlayEl = block.querySelector('.asset-overlay');
    if (partial.overlay === 'true' && !overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.className = 'asset-overlay';
      block.appendChild(overlayEl);
    }
    applied.overlay = partial.overlay;
  }

  // ── 11) overlayOpacity (% → rgba) ──
  if (partial.overlayOpacity !== undefined && partial.overlayOpacity !== null) {
    const r = _intRange('overlayOpacity', 0, 100);
    if (r.ok === false) return r;
    let overlayEl = block.querySelector('.asset-overlay');
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.className = 'asset-overlay';
      block.appendChild(overlayEl);
    }
    const op = r.value / 100;
    overlayEl.style.background = `rgba(0,0,0,${op})`;
    overlayEl.dataset.ovOpacity = String(op);
    applied.overlayOpacity = r.value;
  }

  // ── 12) overlayPosition (justifyContent) ──
  if (partial.overlayPosition !== undefined && partial.overlayPosition !== null) {
    const err = _enum('overlayPosition', ['flex-start', 'center', 'flex-end']);
    if (err) return err;
    let overlayEl = block.querySelector('.asset-overlay');
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.className = 'asset-overlay';
      block.appendChild(overlayEl);
    }
    overlayEl.style.justifyContent = partial.overlayPosition;
    applied.overlayPosition = partial.overlayPosition;
  }

  // ── 13) layerName ──
  if (partial.layerName !== undefined && partial.layerName !== null) {
    if (typeof partial.layerName !== 'string') {
      return { ok: false, code: 'INVALID', message: 'layerName must be string' };
    }
    if ([...partial.layerName].length > 80) {
      return { ok: false, code: 'INVALID', message: 'layerName too long (>80)' };
    }
    block.dataset.layerName = partial.layerName;
    applied.layerName = partial.layerName;
  }

  // ── 14) 우측 패널 갱신 (선택 상태일 때만) ──
  if (block.classList.contains('selected')) {
    try { window.showAssetProperties?.(block); } catch (_) {}
  }
  // 15) 레이어 패널 (layerName 변경 가능성 대비)
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ─── table 헤더 병합(merge) 헬퍼 ──────────────────────────────────────────
// dataset.mergedHeaderCols = JSON string. shape: [[startColIdx, span], ...]
// (0-base logical column index, span>=2, 정렬·범위·겹침 검증 통과한 정규형)
//
// _parseMergedHeaderCols: dataset 문자열 → 배열. 깨졌으면 [] 리턴 (안전 fallback).
function _parseMergedHeaderCols(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) raw = JSON.stringify(raw);
  if (typeof raw !== 'string') return [];
  let arr;
  try { arr = JSON.parse(raw); } catch (_) { return []; }
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const it of arr) {
    if (!Array.isArray(it) || it.length < 2) continue;
    const s = Number(it[0]), n = Number(it[1]);
    if (!Number.isInteger(s) || !Number.isInteger(n)) continue;
    if (s < 0 || n < 2) continue;
    out.push([s, n]);
  }
  return out;
}

// _normalizeMergedHeaderCols(merges, colCount)
//   → { ok:true, normalized:[[s,n],...], serialized: string }
//   → { ok:false, message }
// 정렬(start 오름차순) + 범위 검사(s+n<=colCount) + 겹침 검사.
function _normalizeMergedHeaderCols(merges, colCount) {
  if (!Array.isArray(merges)) return { ok: false, message: 'mergedHeaderCols must be array' };
  if (merges.length === 0) return { ok: true, normalized: [], serialized: '[]' };
  if (!Number.isInteger(colCount) || colCount <= 0) {
    return { ok: false, message: 'cannot validate mergedHeaderCols without colCount' };
  }
  const norm = [];
  for (let i = 0; i < merges.length; i++) {
    const it = merges[i];
    if (!Array.isArray(it) || it.length < 2) {
      return { ok: false, message: `mergedHeaderCols[${i}] must be [start, span]` };
    }
    const s = Number(it[0]), n = Number(it[1]);
    if (!Number.isInteger(s) || !Number.isInteger(n)) {
      return { ok: false, message: `mergedHeaderCols[${i}] start/span must be integer` };
    }
    if (n < 2) continue; // span<2는 무시 (병합 아님)
    if (s < 0 || s + n > colCount) {
      return { ok: false, message: `mergedHeaderCols[${i}] out of range (start=${s}, span=${n}, colCount=${colCount})` };
    }
    norm.push([s, n]);
  }
  norm.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < norm.length; i++) {
    if (norm[i - 1][0] + norm[i - 1][1] > norm[i][0]) {
      return { ok: false, message: `mergedHeaderCols overlap at [${norm[i - 1][0]},${norm[i - 1][1]}] vs [${norm[i][0]},${norm[i][1]}]` };
    }
  }
  return { ok: true, normalized: norm, serialized: JSON.stringify(norm) };
}

// _shiftMergeSpan(s, n, at, k) — 합친 범위 하나 [s, s+n) 를 «at 자리에 k 개 끼움(k>0) / at 부터 -k 개 지움(k<0)» 에 맞춰 민다 → [새 s, 새 n](n<2 = 더는 합친 칸 아님 · 0 = 사라짐).
//   규칙 = 구글 스프레드시트(0.9.14 jj/0914-table-merge-push · 대성 ⑵ · 현빈 17:36):
//     끼움 — 범위 «안»(s < at < s+n) = 늘어남 · 왼끝 앞(at <= s) = 통째로 밀림 · 오른끝 뒤(at >= s+n) = 무변(바깥)
//     지움 — 걸친 칸만큼 줄어듦 · 다 지우면 사라짐 · 앞쪽 지움 = 왼쪽으로 당겨짐
//   근거: Sheets API InsertDimensionRequest — 끼운 열이 이어받는 것은 «dimension properties»(크기·서식)뿐이고 합치기는 mergeCells 따로 —
//     https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/request · 오른끝 뒤 끼움이 범위에 안 들어감 = 그 규칙의 바깥 자리.
function _shiftMergeSpan(s, n, at, k) {
  const e = s + n;
  if (k > 0) {
    if (at <= s) return [s + k, n];
    if (at < e) return [s, n + k];
    return [s, n];
  }
  const d = -k, de = at + d;
  const cut = Math.max(0, Math.min(e, de) - Math.max(s, at));
  const ns = s < at ? s : (s >= de ? s - d : at);
  return [ns, n - cut];
}
// shiftMergedHeaderCols(merges, at, k) — 정규형 [[s,n],...] 전부 밀고 n<2 는 뺀다(새 배열 · 원본 손 0).
function shiftMergedHeaderCols(merges, at, k) {
  return (merges || []).map(([s, n]) => _shiftMergeSpan(s, n, at, k)).filter(([, n]) => n >= 2);
}

// _renderHeaderRowHTML(headers, mergedHeaderCols, alignForCells)
//   → <tr> 내용 HTML 문자열 (예: "<th colspan=2>좌측</th><th>C</th>")
// 'headers'는 '시각 셀 단위' 텍스트 배열 (병합 후 실제로 그릴 th 갯수). length는 colCount - sum(span-1).
// 단순 갯수 일치 가정(헤더 갯수 == 시각 th 갯수). 부족하면 빈 문자열로 패딩, 넘치면 자름.
function _renderHeaderRowHTML(headers, mergedHeaderCols, alignForCells) {
  const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const align = alignForCells || 'center';
  // 시각 th 인덱스 → colspan map (start 기준)
  // 시각 th는 logical col 순으로 그려지되, merge에 들어간 logical col은 첫 시작 col에서만 1번 그림.
  const merges = Array.isArray(mergedHeaderCols) ? mergedHeaderCols : [];
  // logical col → merge span (없으면 1)
  const visualSequence = []; // [{logicalStart, span}]
  // logical col count는 시각 헤더 갯수 + sum(merge.span-1)로 역산. 그러나 안전을 위해 헤더 갯수 기반.
  // 시각 헤더 i번째가 어떤 logical col에서 시작하는지 계산:
  let logical = 0;
  let visualIdx = 0;
  // headers.length 만큼만 그림. merge는 정렬되어 있다고 가정.
  let mIdx = 0;
  while (visualIdx < headers.length) {
    if (mIdx < merges.length && merges[mIdx][0] === logical) {
      visualSequence.push({ logicalStart: logical, span: merges[mIdx][1] });
      logical += merges[mIdx][1];
      mIdx += 1;
    } else {
      visualSequence.push({ logicalStart: logical, span: 1 });
      logical += 1;
    }
    visualIdx += 1;
  }
  return visualSequence.map((seg, i) => {
    const text = esc(headers[i] ?? '');
    const colspanAttr = seg.span > 1 ? ` colspan="${seg.span}"` : '';
    return `<th${colspanAttr} style="text-align:${align}">${text}</th>`;
  }).join('');
}

// _migrateLegacyHeaderColspan(block)
//   thead에 colspan>1 인 th가 있고 dataset.mergedHeaderCols이 비어있으면 자동 추출하여 기록.
//   tbl_6y56fxq 류 ghost colspan 보존 목적. 부수효과: dataset.mergedHeaderCols 세팅.
function _migrateLegacyHeaderColspan(block) {
  if (!block) return;
  if (block.dataset.mergedHeaderCols && block.dataset.mergedHeaderCols !== '[]') return;
  const thead = block.querySelector('.tb-table > thead');
  if (!thead) return;
  const ths = thead.querySelectorAll('tr > th');
  if (!ths.length) return;
  const merges = [];
  let logical = 0;
  let hasAny = false;
  ths.forEach(th => {
    const cs = parseInt(th.getAttribute('colspan') || '1', 10) || 1;
    if (cs > 1) {
      merges.push([logical, cs]);
      hasAny = true;
    }
    logical += cs;
  });
  if (hasAny) {
    block.dataset.mergedHeaderCols = JSON.stringify(merges);
  }
}
// expose for save-load / hydrate 등 외부 호출 가능
try { if (typeof window !== 'undefined') {
  window.__migrateLegacyHeaderColspan = _migrateLegacyHeaderColspan;
  window.__parseMergedHeaderCols = _parseMergedHeaderCols;
  window.__normalizeMergedHeaderCols = _normalizeMergedHeaderCols;
  window.__renderHeaderRowHTML = _renderHeaderRowHTML;
  window.__shiftMergeSpan = _shiftMergeSpan;   // 0.9.14 표 열·행 ± 합친 칸 밀어주기(시트 규칙)
  window.__shiftMergedHeaderCols = shiftMergedHeaderCols;
} } catch (_) {}

// ─── updateTableBlock ─────────────────────────────────────────────────────
// PM의 update_table_block(MCP) → main(_invokeRendererUpdateTableBlock) → 여기.
// banner02-block 패턴 미러링: pushHistory + dataset partial write + 직접 DOM 적용 + scheduleAutoSave.
function updateTableBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('table-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `table-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial is empty — provide at least one field' };
  }

  const table = block.querySelector('.tb-table');
  if (!table) return { ok: false, code: 'INVALID', message: 'no .tb-table inside block' };
  const thead = table.querySelector('thead');
  const tbody = table.querySelector('tbody');

  // ── 레거시 colspan 마이그레이션 (tbl_6y56fxq 류 ghost 보존) ──
  // dataset.mergedHeaderCols가 비어 있는데 DOM에 colspan>1 th가 있으면 자동 추출.
  try { _migrateLegacyHeaderColspan(block); } catch (_) {}

  // ── 화이트리스트 / 정규식 가드 ──
  const _STYLE_ENUM = ['default', 'stripe', 'borderless', 'colored', 'first-col-bold'];
  const _ALIGN_ENUM = ['left', 'center', 'right'];
  const _FONT_FAMILY_ENUM = [
    '',
    "'Pretendard', sans-serif",
    "'Noto Sans KR', sans-serif",
    "'Spoqa Han Sans Neo', sans-serif",
    "'Inter', sans-serif",
    "'Roboto', sans-serif",
    "'Helvetica Neue', sans-serif",
    'Georgia, serif',
    "'Times New Roman', serif",
    'monospace',
  ];
  const _COLOR_RE = /^(#[0-9a-fA-F]{3,8}|transparent)$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/;
  const _isColor = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64 && _COLOR_RE.test(v.trim());
  // ── before 스냅샷 ──
  // logical col count 계산: 우선순위 (1) tbody 첫 row의 td 갯수 (가장 신뢰)
  // (2) thead 첫 row의 th 갯수 + colspan sum (병합 보정)
  // (3) table의 첫 tr.
  const _logicalColCountFromTr = (tr) => {
    if (!tr) return 0;
    let n = 0;
    tr.querySelectorAll('th,td').forEach(c => {
      const cs = parseInt(c.getAttribute('colspan') || '1', 10) || 1;
      n += cs;
    });
    return n;
  };
  const _currentColCount = () => {
    const bodyTr = tbody?.querySelector('tr');
    if (bodyTr) return bodyTr.querySelectorAll('th,td').length; // tbody는 colspan 없다고 가정 (v1)
    const headTr = thead?.querySelector('tr');
    if (headTr) return _logicalColCountFromTr(headTr);
    const tr = table.querySelector('tr');
    return _logicalColCountFromTr(tr);
  };
  const beforeColCount = _currentColCount();
  const before = {
    style: block.dataset.style,
    cellAlign: block.dataset.cellAlign,
    cellPad: block.dataset.cellPad,
    showHeader: block.dataset.showHeader,
    showVLines: block.dataset.showVLines,
    showHLines: block.dataset.showHLines,
    showOuterX: block.dataset.showOuterX,
    showOuterY: block.dataset.showOuterY,
    outerWidth: block.dataset.outerWidth,
    rowH: block.dataset.rowH,
    tablePadX: block.dataset.tablePadX,
    lineColor: block.dataset.lineColor,
    headerBg: block.dataset.headerBg,
    textColor: block.dataset.textColor,
    fontFamily: block.dataset.fontFamily,
    fontSize: table.style.fontSize || '',
    headerSize: parseInt(block.dataset.headerSize) || 0,
    colWidths: block.dataset.colWidths,
    colBgs: block.dataset.colBgs,
    colFgs: block.dataset.colFgs,
    mergedHeaderCols: block.dataset.mergedHeaderCols,
    colCount: beforeColCount,
  };

  window.pushHistory?.();

  const applied = {};

  // ── 1) 데이터: headers + rows + mergedHeaderCols ──
  let newColCount = beforeColCount;
  let headersTouched = false;
  let rowsTouched = false;
  let mergedHeaderColsTouched = false;
  let newHeaders = null;
  let newRows = null;
  // mergedHeaderCols (정규형 배열). null = 미지정. [] = explicit clear.
  let newMergedHeaderCols = null;

  // partial.mergedHeaderCols는 (a) 배열 [[s,n],...] (b) JSON 문자열 (c) null/"" (clear) 모두 수용.
  if (partial.mergedHeaderCols !== undefined) {
    let raw = partial.mergedHeaderCols;
    if (raw === null || raw === '') {
      newMergedHeaderCols = [];
    } else if (typeof raw === 'string') {
      try { raw = JSON.parse(raw); }
      catch (e) { return { ok: false, code: 'INVALID', message: `mergedHeaderCols JSON parse failed: ${e.message}` }; }
      if (!Array.isArray(raw)) return { ok: false, code: 'INVALID', message: 'mergedHeaderCols must parse to array' };
      newMergedHeaderCols = raw;
    } else if (Array.isArray(raw)) {
      newMergedHeaderCols = raw;
    } else {
      return { ok: false, code: 'INVALID', message: 'mergedHeaderCols must be array or JSON string or null' };
    }
    mergedHeaderColsTouched = true;
  }

  if (partial.headers !== undefined) {
    if (!Array.isArray(partial.headers)) {
      return { ok: false, code: 'INVALID', message: 'headers must be array of strings' };
    }
    if (partial.headers.length === 0) {
      return { ok: false, code: 'INVALID', message: 'headers must have at least 1 item' };
    }
    if (partial.headers.length > 32) {
      return { ok: false, code: 'INVALID', message: 'headers too many (>32)' };
    }
    for (let i = 0; i < partial.headers.length; i++) {
      if (typeof partial.headers[i] !== 'string') {
        return { ok: false, code: 'INVALID', message: `headers[${i}] must be string` };
      }
      if (partial.headers[i].length > 2000) {
        return { ok: false, code: 'INVALID', message: `headers[${i}] too long (>2000)` };
      }
    }
    newHeaders = partial.headers.slice();
    // headers의 length는 시각 th 갯수. logical colCount는 merges가 같이 제공된 경우 +span-1 합산.
    const effectiveMerges = mergedHeaderColsTouched
      ? newMergedHeaderCols
      : _parseMergedHeaderCols(block.dataset.mergedHeaderCols);
    const validMerges = (effectiveMerges || []).filter(m => Array.isArray(m) && Number(m[1]) >= 2);
    const spanExtra = validMerges.reduce((acc, m) => acc + (Number(m[1]) - 1), 0);
    newColCount = newHeaders.length + spanExtra;
    headersTouched = true;
  }

  if (partial.rows !== undefined) {
    if (!Array.isArray(partial.rows)) {
      return { ok: false, code: 'INVALID', message: 'rows must be array of arrays' };
    }
    if (partial.rows.length > 500) {
      return { ok: false, code: 'INVALID', message: 'rows too many (>500)' };
    }
    const expectedCols = headersTouched ? newColCount : beforeColCount;
    if (!expectedCols) {
      return { ok: false, code: 'INVALID', message: 'cannot determine column count for rows update' };
    }
    for (let i = 0; i < partial.rows.length; i++) {
      const r = partial.rows[i];
      if (!Array.isArray(r)) {
        return { ok: false, code: 'INVALID', message: `rows[${i}] must be array` };
      }
      if (r.length !== expectedCols) {
        return { ok: false, code: 'INVALID', message: `rows[${i}].length (${r.length}) != cols (${expectedCols})` };
      }
      for (let j = 0; j < r.length; j++) {
        if (typeof r[j] !== 'string') {
          return { ok: false, code: 'INVALID', message: `rows[${i}][${j}] must be string` };
        }
        if (r[j].length > 2000) {
          return { ok: false, code: 'INVALID', message: `rows[${i}][${j}] too long (>2000)` };
        }
      }
    }
    newRows = partial.rows.map(r => r.slice());
    rowsTouched = true;
  }

  // 표 리뷰 1차 ① — 헤더만 바꿔 열 수가 본문과 어긋나면 거절(헤더 3 · 본문 4 를 받아 두면 ＋·열 손잡이가 열을 자르거나 늘렸다) · 열 수를 바꾸려면 rows 도 같이
  if (headersTouched && !rowsTouched && tbody?.querySelector('tr') && newColCount !== beforeColCount) {
    return { ok: false, code: 'INVALID', message: `headers cols (${newColCount}) != body cols (${beforeColCount}) — send rows too to change column count` };
  }

  // ── 1-b) mergedHeaderCols 정규화/검증 ──
  // colCount 기준: headersTouched 면 newColCount, 아니면 beforeColCount.
  // headersTouched=false + mergedHeaderColsTouched=true 인 경우 = 헤더 그대로 두고 병합만 바꾸려는 의도.
  // 이 때 시각 th 갯수가 기존 thead의 시각 th 갯수(_visualThCount)와 맞는지 후속 render에서 안전 처리.
  let normalizedMergedHeaderCols = null;
  let normalizedMergedHeaderColsSerialized = null;
  if (mergedHeaderColsTouched) {
    const colCountForMerge = headersTouched ? newColCount : beforeColCount;
    const r = _normalizeMergedHeaderCols(newMergedHeaderCols, colCountForMerge);
    if (!r.ok) {
      return { ok: false, code: 'INVALID', message: r.message };
    }
    normalizedMergedHeaderCols = r.normalized;
    normalizedMergedHeaderColsSerialized = r.serialized;
  }

  // ── 2) dataset 스칼라 검증/세팅 ──
  if (partial.style !== undefined) {
    if (!_STYLE_ENUM.includes(partial.style)) {
      return { ok: false, code: 'INVALID', message: `invalid style: ${partial.style}. allowed: ${_STYLE_ENUM.join('|')}` };
    }
    block.dataset.style = partial.style;
    applied.style = partial.style;
  }

  if (partial.cellAlign !== undefined) {
    if (!_ALIGN_ENUM.includes(partial.cellAlign)) {
      return { ok: false, code: 'INVALID', message: `invalid cellAlign: ${partial.cellAlign}` };
    }
    block.dataset.cellAlign = partial.cellAlign;
    applied.cellAlign = partial.cellAlign;
  }

  if (partial.cellPad !== undefined) {
    const n = Number(partial.cellPad);
    if (!Number.isFinite(n) || n < 0 || n > 40) {
      return { ok: false, code: 'INVALID', message: `invalid cellPad: ${partial.cellPad} (0~40)` };
    }
    block.dataset.cellPad = String(n);
    applied.cellPad = n;
  }

  const _setBool = (datasetKey, value) => {
    let str;
    if (typeof value === 'boolean') str = value ? 'true' : 'false';
    else if (value === 'true' || value === 'false') str = value;
    else return { ok: false, code: 'INVALID', message: `${datasetKey} must be boolean or "true"/"false"` };
    block.dataset[datasetKey] = str;
    return { ok: true, str };
  };

  if (partial.showHeader !== undefined) {
    const r = _setBool('showHeader', partial.showHeader);
    if (!r.ok) return r;
    applied.showHeader = r.str;
  }
  if (partial.showVLines !== undefined) {
    const r = _setBool('showVLines', partial.showVLines);
    if (!r.ok) return r;
    applied.showVLines = r.str;
  }
  if (partial.showHLines !== undefined) {
    const r = _setBool('showHLines', partial.showHLines);
    if (!r.ok) return r;
    applied.showHLines = r.str;
  }
  if (partial.showOuterX !== undefined) {
    const r = _setBool('showOuterX', partial.showOuterX);
    if (!r.ok) return r;
    applied.showOuterX = r.str;
  }
  if (partial.showOuterY !== undefined) {
    const r = _setBool('showOuterY', partial.showOuterY);
    if (!r.ok) return r;
    applied.showOuterY = r.str;
  }

  if (partial.outerWidth !== undefined) {
    const n = Number(partial.outerWidth);
    if (!Number.isFinite(n) || n < 1 || n > 6) {
      return { ok: false, code: 'INVALID', message: `invalid outerWidth: ${partial.outerWidth} (1~6)` };
    }
    block.dataset.outerWidth = String(n);
    applied.outerWidth = n;
  }

  if (partial.rowH !== undefined) {
    const n = Number(partial.rowH);
    if (!Number.isFinite(n) || n < 0 || n > 160) {
      return { ok: false, code: 'INVALID', message: `invalid rowH: ${partial.rowH} (0~160)` };
    }
    block.dataset.rowH = String(n);
    applied.rowH = n;
  }

  if (partial.tablePadX !== undefined) {
    const n = Number(partial.tablePadX);
    if (!Number.isFinite(n) || n < 0 || n > 120) {
      return { ok: false, code: 'INVALID', message: `invalid tablePadX: ${partial.tablePadX} (0~120)` };
    }
    block.dataset.tablePadX = String(n);
    applied.tablePadX = n;
  }

  if (partial.lineColor !== undefined) {
    if (!_isColor(partial.lineColor)) {
      return { ok: false, code: 'INVALID', message: `invalid lineColor: ${partial.lineColor}` };
    }
    block.dataset.lineColor = partial.lineColor.trim();
    applied.lineColor = block.dataset.lineColor;
  }
  if (partial.headerBg !== undefined) {
    if (!_isColor(partial.headerBg)) {
      return { ok: false, code: 'INVALID', message: `invalid headerBg: ${partial.headerBg}` };
    }
    block.dataset.headerBg = partial.headerBg.trim();
    applied.headerBg = block.dataset.headerBg;
  }
  if (partial.textColor !== undefined) {
    if (!_isColor(partial.textColor)) {
      return { ok: false, code: 'INVALID', message: `invalid textColor: ${partial.textColor}` };
    }
    block.dataset.textColor = partial.textColor.trim();
    applied.textColor = block.dataset.textColor;
  }

  if (partial.fontFamily !== undefined) {
    if (typeof partial.fontFamily !== 'string' || !_FONT_FAMILY_ENUM.includes(partial.fontFamily)) {
      return { ok: false, code: 'INVALID', message: `invalid fontFamily: ${partial.fontFamily}` };
    }
    block.dataset.fontFamily = partial.fontFamily;
    applied.fontFamily = partial.fontFamily;
  }

  if (partial.fontSize !== undefined) {
    const n = Number(partial.fontSize);
    if (!Number.isFinite(n) || n < 12 || n > 60) {
      return { ok: false, code: 'INVALID', message: `invalid fontSize: ${partial.fontSize} (12~60)` };
    }
    applied.fontSize = n;
    block._tblNextFontSize = n;
  }

  if (partial.headerSize !== undefined) {
    const n = Number(partial.headerSize);
    if (!Number.isFinite(n) || n < 0 || n > 60) {
      return { ok: false, code: 'INVALID', message: `invalid headerSize: ${partial.headerSize} (0~60, 0=상속)` };
    }
    applied.headerSize = n;
    block._tblNextHeaderSize = n;
  }

  let colWidthsTouched = false;
  if (partial.colWidths !== undefined) {
    if (typeof partial.colWidths !== 'string') {
      return { ok: false, code: 'INVALID', message: 'colWidths must be string (e.g. "1:1:2")' };
    }
    if (partial.colWidths.length > 200) {
      return { ok: false, code: 'INVALID', message: 'colWidths too long (>200)' };
    }
    block.dataset.colWidths = partial.colWidths;
    applied.colWidths = partial.colWidths;
    colWidthsTouched = true;
  }

  const _normColorList = (v, label) => {
    let arr;
    if (Array.isArray(v)) arr = v.slice();
    else if (typeof v === 'string') arr = v.split(',').map(s => s.trim()).filter(Boolean);
    else return { err: { ok: false, code: 'INVALID', message: `${label} must be array or comma-joined string` } };
    if (arr.length > 32) return { err: { ok: false, code: 'INVALID', message: `${label} too many (>32)` } };
    for (let i = 0; i < arr.length; i++) {
      if (typeof arr[i] !== 'string' || !_isColor(arr[i])) {
        return { err: { ok: false, code: 'INVALID', message: `${label}[${i}] invalid color: ${arr[i]}` } };
      }
      arr[i] = arr[i].trim();
    }
    return { arr };
  };

  let colBgsTouched = false, colFgsTouched = false;
  let nextColBgs = null, nextColFgs = null;
  if (partial.colBgs !== undefined) {
    const r = _normColorList(partial.colBgs, 'colBgs');
    if (r.err) return r.err;
    nextColBgs = r.arr;
    colBgsTouched = true;
  }
  if (partial.colFgs !== undefined) {
    const r = _normColorList(partial.colFgs, 'colFgs');
    if (r.err) return r.err;
    nextColFgs = r.arr;
    colFgsTouched = true;
  }

  // ── 열 하이라이트 (U3, BL-CDZ-04) — null/-1 = 해제 ──
  let highlightTouched = false;
  if (partial.highlightCol !== undefined) {
    if (partial.highlightCol === null || partial.highlightCol === -1 || partial.highlightCol === '') {
      delete block.dataset.highlightCol;
      applied.highlightCol = null;
    } else {
      const n = Number(partial.highlightCol);
      if (!Number.isFinite(n) || n < 0 || n > 31) {
        return { ok: false, code: 'INVALID', message: `invalid highlightCol: ${partial.highlightCol} (0~31 또는 null=해제)` };
      }
      block.dataset.highlightCol = String(Math.floor(n));
      applied.highlightCol = Math.floor(n);
    }
    highlightTouched = true;
  }
  if (partial.highlightBg !== undefined) {
    if (partial.highlightBg && !_isColor(partial.highlightBg)) {
      return { ok: false, code: 'INVALID', message: `invalid highlightBg: ${partial.highlightBg}` };
    }
    if (partial.highlightBg) block.dataset.highlightBg = partial.highlightBg.trim();
    else delete block.dataset.highlightBg;
    applied.highlightBg = partial.highlightBg || null;
    highlightTouched = true;
  }
  if (partial.highlightFg !== undefined) {
    if (partial.highlightFg && !_isColor(partial.highlightFg)) {
      return { ok: false, code: 'INVALID', message: `invalid highlightFg: ${partial.highlightFg}` };
    }
    if (partial.highlightFg) block.dataset.highlightFg = partial.highlightFg.trim();
    else delete block.dataset.highlightFg;
    applied.highlightFg = partial.highlightFg || null;
    highlightTouched = true;
  }

  // ── 3) 데이터 모델 (thead/tbody) 통째 재생성 ──
  const _ac = applied.cellAlign || block.dataset.cellAlign;
  const alignForCells = ['left', 'center', 'right'].includes(_ac) ? _ac : 'center';   // r3 R3-4 — 저장본 값이 style 속성에 들어간다 ⇒ 명부 밖 값은 가운데

  // mergedHeaderCols dataset 먼저 commit (render에서 읽음)
  if (mergedHeaderColsTouched) {
    if (normalizedMergedHeaderCols && normalizedMergedHeaderCols.length > 0) {
      block.dataset.mergedHeaderCols = normalizedMergedHeaderColsSerialized;
    } else {
      // clear 의도 — dataset 자체를 제거 (저장 용량/정합성)
      delete block.dataset.mergedHeaderCols;
    }
    applied.mergedHeaderCols = normalizedMergedHeaderCols;
  }

  // 헤더 렌더링: headersTouched 면 newHeaders, 아니면 mergedHeaderColsTouched 만으로도 thead 재구성 필요.
  // 재구성 시 현재 thead의 시각 텍스트(또는 newHeaders)를 활용.
  const _activeMerges = mergedHeaderColsTouched
    ? (normalizedMergedHeaderCols || [])
    : _parseMergedHeaderCols(block.dataset.mergedHeaderCols);

  if ((headersTouched || mergedHeaderColsTouched) && thead) {
    let visualHeaders;
    if (headersTouched) {
      visualHeaders = newHeaders;
    } else {
      // 기존 시각 th의 textContent 추출 (legacy 보존)
      visualHeaders = Array.from(thead.querySelectorAll('tr > th')).map(th => th.textContent || '');
      // 만약 시각 th 갯수가 _activeMerges 적용 후 logical colCount 와 안 맞으면 패딩/자름
      const spanExtra = (_activeMerges || []).reduce((acc, m) => acc + (Number(m[1]) - 1), 0);
      const expectedVisual = Math.max(0, beforeColCount - spanExtra);
      while (visualHeaders.length < expectedVisual) visualHeaders.push('');
      if (visualHeaders.length > expectedVisual) visualHeaders.length = expectedVisual;
    }
    const innerHTML = _renderHeaderRowHTML(visualHeaders, _activeMerges, alignForCells);
    const _headAt = (tr) => { let c = 0; return [...(tr?.children || [])].map((th) => { const o = { c0: c, th }; c += th.colSpan || 1; return o; }); };
    const _oldHead = _headAt(thead.querySelector('tr'));
    thead.innerHTML = `<tr>${innerHTML}</tr>`;
    /* 표 리뷰 1차 ⑤ — 다시 깐 헤더 칸은 같은 논리 열에서 시작하던 옛 칸의 인라인 꾸밈·class 를 물려받고, 글이 같으면 속 HTML(<br>·인라인 꾸밈)도 그대로(⌘M 합치기·풀기가 패딩·꾸밈을 날리던 것) */
    _headAt(thead.querySelector('tr')).forEach(({ c0, th }) => {
      const o = _oldHead.find((x) => x.c0 === c0); if (!o) return;
      const ta = th.style.textAlign;
      if (o.th.style.cssText) { th.style.cssText = o.th.style.cssText; if (!th.style.textAlign && ta) th.style.textAlign = ta; }
      if (o.th.className) { th.className = o.th.className; th.classList.remove('cell-selected'); if (!th.classList.length) th.removeAttribute('class'); }
      if ((o.th.textContent || '').trim() === (th.textContent || '').trim()) th.innerHTML = o.th.innerHTML;
    });
    if (headersTouched) applied.headers = newHeaders;
  }
  if (rowsTouched && tbody) {
    const html = newRows.map(r =>
      `<tr>${r.map(cell => `<td style="text-align:${alignForCells}">${_escHtml(cell)}</td>`).join('')}</tr>`
    ).join('');
    tbody.innerHTML = html;
    applied.rows = newRows;
  }

  // ── 4) 시각 적용 ──
  try {
    if (partial.showHeader !== undefined && thead) {
      thead.style.display = block.dataset.showHeader === 'false' ? 'none' : '';
    }
    if (partial.cellAlign !== undefined) {
      block.querySelectorAll('th, td').forEach(c => { c.style.textAlign = block.dataset.cellAlign; });
    }
    if (partial.cellPad !== undefined) {
      const v = parseInt(block.dataset.cellPad) || 0;
      block.querySelectorAll('th, td').forEach(c => { c.style.padding = v + 'px 16px'; });
    }
    if (partial.rowH !== undefined) {
      const v = parseInt(block.dataset.rowH) || 0;
      const h = v > 0 ? (v + 'px') : '';
      block.querySelectorAll('thead tr, tbody tr').forEach(tr => { tr.style.height = h; });
    }
    if (partial.tablePadX !== undefined) {
      const v = parseInt(block.dataset.tablePadX) || 0;
      block.style.paddingLeft = v + 'px';
      block.style.paddingRight = v + 'px';
    }
    if (partial.outerWidth !== undefined) {
      block.style.setProperty('--tbl-outer-w', (parseInt(block.dataset.outerWidth) || 1) + 'px');
    }
    if (partial.lineColor !== undefined) {
      block.style.setProperty('--tbl-line-color', block.dataset.lineColor);
    }
    if (partial.headerBg !== undefined) {
      block.style.setProperty('--tbl-header-bg', block.dataset.headerBg);
    }
    if (partial.textColor !== undefined) {
      block.style.setProperty('--tbl-text-color', block.dataset.textColor);
    }
    if (partial.fontFamily !== undefined) {
      if (block.dataset.fontFamily) block.style.setProperty('--tbl-font-family', block.dataset.fontFamily);
      else block.style.removeProperty('--tbl-font-family');
    }
    if (partial.fontSize !== undefined) {
      table.style.fontSize = (block._tblNextFontSize) + 'px';
      delete block._tblNextFontSize;
    }
    if (partial.headerSize !== undefined) {
      const n = block._tblNextHeaderSize;
      if (n > 0) {
        block.dataset.headerSize = n;
        block.style.setProperty('--tbl-header-size', n + 'px');
      } else {
        delete block.dataset.headerSize;
        block.style.removeProperty('--tbl-header-size');
      }
      delete block._tblNextHeaderSize;
    }
    if (partial.style !== undefined) {
      if (typeof window.__applyTableColColors === 'function') {
        window.__applyTableColColors(block);
      }
    }
    if (colWidthsTouched && typeof window.__applyTableColRatio === 'function') {
      window.__applyTableColRatio(block, block.dataset.colWidths);
    }
    if (colBgsTouched || colFgsTouched) {
      if (typeof window.__applyTableColColors === 'function') {
        window.__applyTableColColors(
          block,
          colBgsTouched ? nextColBgs : undefined,
          colFgsTouched ? nextColFgs : undefined
        );
      }
      if (colBgsTouched) applied.colBgs = (block.dataset.colBgs || '');
      if (colFgsTouched) applied.colFgs = (block.dataset.colFgs || '');
    }
    if ((headersTouched || rowsTouched) && !colWidthsTouched && block.dataset.colWidths && typeof window.__applyTableColRatio === 'function') {
      window.__applyTableColRatio(block, block.dataset.colWidths);
    }
    if ((headersTouched || rowsTouched) && !(colBgsTouched || colFgsTouched) && block.dataset.style === 'colored' && typeof window.__applyTableColColors === 'function') {
      window.__applyTableColColors(block);
    }
    // 열 하이라이트 재적용 — thead/tbody 재생성이 마커 셀을 지우므로 데이터 변경 시에도 항상 마지막에 덧칠
    if (highlightTouched || ((headersTouched || rowsTouched) && block.dataset.highlightCol !== undefined)) {
      applyTableColHighlight(block);
    }
  } catch (e) {
    return { ok: false, code: 'RENDER_ERROR', message: e.message };
  }

  // ── 5) 우측 패널 / 레이어 패널 갱신 ──
  if (block.classList.contains('selected')) {
    try { window.showTableProperties?.(block); } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ── updateIconCircleBlock ──────────────────────────────────────────────
// PM의 update_icon_circle_block(MCP) → main(_invokeRendererUpdateIconCircleBlock) → 여기.
function updateIconCircleBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('icon-circle-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `icon-circle-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object' || Array.isArray(partial)) {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  const circle = block.querySelector('.icb-circle');
  if (!circle) {
    return { ok: false, code: 'INVALID', message: '.icb-circle child missing' };
  }

  const before = {
    size:      block.dataset.size,
    bgColor:   block.dataset.bgColor,
    border:    block.dataset.border,
    radius:    block.dataset.radius,
    padX:      block.dataset.padX,
    imgSrc:    block.dataset.imgSrc,
    layerName: block.dataset.layerName,
    hasImage:  block.classList.contains('has-image'),
  };

  window.pushHistory?.();

  const applied = {};

  const _isColor = (v) => {
    if (typeof v !== 'string') return false;
    const s = v.trim();
    if (!s || s.length > 64) return false;
    return /^#[0-9a-fA-F]{3,8}$/.test(s)
        || /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/.test(s)
        || s === 'transparent';
  };

  const _setNum = (datasetKey, value, min, max) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    if (min !== undefined && n < min) return null;
    if (max !== undefined && n > max) return null;
    block.dataset[datasetKey] = String(n);
    return n;
  };

  if (partial.size !== undefined && partial.size !== null) {
    const n = _setNum('size', partial.size, 40, 860);
    if (n === null) {
      return { ok: false, code: 'INVALID', message: `size invalid (must be number in [40,860]): ${partial.size}` };
    }
    circle.style.width  = n + 'px';
    circle.style.height = n + 'px';
    applied.size = n;
  }

  if (partial.bgColor !== undefined && partial.bgColor !== null) {
    if (!_isColor(partial.bgColor)) {
      return { ok: false, code: 'INVALID', message: `bgColor invalid (allowed: #hex | rgb(a)/hsl(a)() | transparent)` };
    }
    const v = String(partial.bgColor).trim();
    block.dataset.bgColor = v;
    circle.style.backgroundColor = v;
    applied.bgColor = v;
  }

  if (partial.border !== undefined && partial.border !== null) {
    if (!['none', 'solid', 'dashed'].includes(partial.border)) {
      return { ok: false, code: 'INVALID', message: `invalid border: ${partial.border}. allowed: none|solid|dashed` };
    }
    block.dataset.border  = partial.border;
    circle.dataset.border = partial.border;
    applied.border = partial.border;
  }

  if (partial.radius !== undefined && partial.radius !== null) {
    const n = _setNum('radius', partial.radius, 0, 500);
    if (n === null) {
      return { ok: false, code: 'INVALID', message: `radius invalid (must be number in [0,500]): ${partial.radius}` };
    }
    applied.radius = n;
  }

  if (partial.padX !== undefined && partial.padX !== null) {
    const n = _setNum('padX', partial.padX, 0, 200);
    if (n === null) {
      return { ok: false, code: 'INVALID', message: `padX invalid (must be number in [0,200]): ${partial.padX}` };
    }
    block.style.paddingLeft  = n + 'px';
    block.style.paddingRight = n + 'px';
    applied.padX = n;
  }

  if (partial.imgSrc !== undefined) {
    if (partial.imgSrc === null || partial.imgSrc === '') {
      delete block.dataset.imgSrc;
      block.classList.remove('has-image');
      circle.style.backgroundImage    = '';
      circle.style.backgroundSize     = '';
      circle.style.backgroundPosition = '';
      circle.style.backgroundRepeat   = '';
      applied.imgSrc = '';
    } else {
      if (typeof partial.imgSrc !== 'string') {
        return { ok: false, code: 'INVALID', message: 'imgSrc must be string' };
      }
      const src = partial.imgSrc;
      if (src.length > 200000) {
        return { ok: false, code: 'TOO_LARGE', message: 'imgSrc too long (>200000)' };
      }
      if (/["\r\n]/.test(src)) {
        return { ok: false, code: 'INVALID', message: 'imgSrc contains quote/newline (escape unsafe)' };
      }
      block.dataset.imgSrc = src;
      block.classList.add('has-image');
      circle.style.backgroundImage    = `url("${src}")`;
      circle.style.backgroundSize     = 'cover';
      circle.style.backgroundPosition = 'center';
      circle.style.backgroundRepeat   = 'no-repeat';
      applied.imgSrc = src;
    }
  }

  if (partial.layerName !== undefined && partial.layerName !== null) {
    if (typeof partial.layerName !== 'string') {
      return { ok: false, code: 'INVALID', message: 'layerName must be string' };
    }
    if ([...partial.layerName].length > 80) {
      return { ok: false, code: 'INVALID', message: 'layerName too long (>80 code points)' };
    }
    block.dataset.layerName = partial.layerName;
    applied.layerName = partial.layerName;
  }

  if (block.classList.contains('selected')) {
    try { window.showIconCircleProperties?.(block); } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

const { BAR_THICKNESS_MIN, BAR_THICKNESS_MAX } = window.GRAPH_LIMITS;   // js/graph-limits.js — 두께 한계의 한 자리
// ── updateGraphBlock (graph-block) ─────────────────────────────────────
function updateGraphBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('graph-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `graph-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  const before = {
    chartType:    block.dataset.chartType,
    preset:       block.dataset.preset,
    items:        block.dataset.items,
    chartHeight:  block.dataset.chartHeight,
    labelSize:    block.dataset.labelSize,
    barThickness: block.dataset.barThickness,
    padX:         block.dataset.padX,
    barColor:     block.dataset.barColor,
    itemGap:      block.dataset.itemGap,
    pctSize:      block.dataset.pctSize,
    strokeWidth:  block.dataset.strokeWidth,
    pointRadius:  block.dataset.pointRadius,
    fillArea:     block.dataset.fillArea,
    fillAlpha:    block.dataset.fillAlpha,
  };

  const _setInt = (datasetKey, value, min, max) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return false;
    if (min !== undefined && n < min) return false;
    if (max !== undefined && n > max) return false;
    block.dataset[datasetKey] = String(Math.round(n));
    return true;
  };
  const _colorOk = (v) => {
    if (typeof v !== 'string') return false;
    const s = v.trim();
    if (!s || s.length > 64) return false;
    return (
      /^#[0-9a-fA-F]{3,8}$/.test(s) ||
      /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/.test(s) ||
      s === 'transparent'
    );
  };

  const CHART_TYPES = ['bar-v', 'bar-h', 'line'];
  const PRESETS     = ['default', 'dark', 'minimal', 'colorful'];
  const FILLAREAS   = ['0', '1'];

  window.pushHistory?.();

  const applied = {};

  if (partial.chartType !== undefined) {
    if (!CHART_TYPES.includes(partial.chartType)) {
      return { ok: false, code: 'INVALID', message: `invalid chartType: ${partial.chartType}. allowed: ${CHART_TYPES.join('|')}` };
    }
    block.dataset.chartType = String(partial.chartType);
    applied.chartType = block.dataset.chartType;
  }

  if (partial.preset !== undefined) {
    if (!PRESETS.includes(partial.preset)) {
      return { ok: false, code: 'INVALID', message: `invalid preset: ${partial.preset}. allowed: ${PRESETS.join('|')}` };
    }
    block.dataset.preset = String(partial.preset);
    applied.preset = block.dataset.preset;
  }

  if (partial.items !== undefined) {
    if (!Array.isArray(partial.items)) {
      return { ok: false, code: 'INVALID', message: 'items must be array' };
    }
    if (partial.items.length === 0) {
      return { ok: false, code: 'INVALID', message: 'items must have at least 1 entry' };
    }
    if (partial.items.length > 50) {
      return { ok: false, code: 'INVALID', message: 'items too many (>50)' };
    }
    const norm = [];
    let _prevItems = []; try { _prevItems = JSON.parse(block.dataset.items || '[]'); } catch (_) {}
    const _prevFor = window.GRAPH_SHAPE.pairPrevItems(_prevItems, partial.items);   // 같은 라벨 우선 · 번호는 이름만 바뀐 자리만(GRAPH-MCP-ITEMS-REPLACE-KEEPS-SHAPE-BY-INDEX-01)
    for (let i = 0; i < partial.items.length; i++) {
      const it = partial.items[i];
      if (!it || typeof it !== 'object') {
        return { ok: false, code: 'INVALID', message: `items[${i}] must be object` };
      }
      const label = it.label;
      if (typeof label !== 'string') {
        return { ok: false, code: 'INVALID', message: `items[${i}].label must be string` };
      }
      if ([...label].length > 80) {
        return { ok: false, code: 'INVALID', message: `items[${i}].label too long (>80)` };
      }
      const v = Number(it.value);
      if (!Number.isFinite(v)) {
        return { ok: false, code: 'INVALID', message: `items[${i}].value must be finite number` };
      }
      if (v < 0 || v > 9999) {
        return { ok: false, code: 'INVALID', message: `items[${i}].value out of range [0,9999]` };
      }
      // 1012t1G4 — 마디·항목 모양 유실 방지(짝지은 옛 항목에서 옮긴다 · 짝 = js/graph-shape.js pairPrevItems · 옮기기 = carryItemExtras)
      const _o = { label, value: v };
      /* 짝지은 옛 항목의 모델 값 — 패널 syncItems(prop-graph.js)가 보존하는 것과 같은 몫. 그릴 때 각 렌더가 거른다.
         color = 개별 색(단색·그라데이션 · GRAPH-MCP-UPDATE-DROPS-ITEM-COLOR-01) · value2 = bar-pair 둘째 시리즈 · img = 방사형 마커 샘플 키 */
      const _pv = _prevFor[i] || {};
      if (typeof _pv.color === 'string' && _pv.color) _o.color = _pv.color;
      if (_pv.value2 !== undefined) _o.value2 = _pv.value2;
      if (typeof _pv.img === 'string' && _pv.img) _o.img = _pv.img;
      norm.push(window.GRAPH_SHAPE.carryItemExtras(_o, _prevFor[i], it));
    }
    block.dataset.items = JSON.stringify(norm);
    applied.items = norm;
  }

  const _intField = (key, datasetKey, min, max) => {
    if (partial[key] === undefined) return;
    if (!_setInt(datasetKey, partial[key], min, max)) {
      throw { code: 'INVALID', message: `${key} invalid (expected finite number in [${min},${max}])` };
    }
    applied[key] = Number(block.dataset[datasetKey]);
  };
  try {
    _intField('chartHeight',  'chartHeight',  80, 2000);
    _intField('labelSize',    'labelSize',    window.GRAPH_LIMITS.LABEL_SIZE_MIN,  28);
    _intField('barThickness', 'barThickness', BAR_THICKNESS_MIN, BAR_THICKNESS_MAX);
    _intField('padX',         'padX',         0,  80);
    _intField('itemGap',      'itemGap',      8,  80);
    _intField('pctSize',      'pctSize',      20, 120);
    _intField('strokeWidth',  'strokeWidth',  1,  12);
    _intField('pointRadius',  'pointRadius',  0,  16);
  } catch (e) {
    if (e && e.code) return { ok: false, code: e.code, message: e.message };
    throw e;
  }

  if (partial.barColor !== undefined && partial.barColor !== null) {
    if (!_colorOk(partial.barColor)) {
      return { ok: false, code: 'INVALID', message: 'barColor invalid (allowed: #hex | rgb(a)/hsl(a)() | transparent)' };
    }
    block.dataset.barColor = String(partial.barColor).trim();
    applied.barColor = block.dataset.barColor;
  }

  if (partial.fillArea !== undefined && partial.fillArea !== null) {
    let v = partial.fillArea;
    if (v === true || v === 1) v = '1';
    else if (v === false || v === 0) v = '0';
    v = String(v);
    if (!FILLAREAS.includes(v)) {
      return { ok: false, code: 'INVALID', message: `invalid fillArea: ${partial.fillArea}. allowed: 0|1` };
    }
    block.dataset.fillArea = v;
    applied.fillArea = v;
  }

  if (partial.fillAlpha !== undefined && partial.fillAlpha !== null) {
    const n = Number(partial.fillAlpha);
    if (!Number.isFinite(n)) {
      return { ok: false, code: 'INVALID', message: 'fillAlpha must be finite number' };
    }
    if (n < 0 || n > 1) {
      return { ok: false, code: 'INVALID', message: 'fillAlpha out of range [0,1]' };
    }
    const s = n.toFixed(2);
    block.dataset.fillAlpha = s;
    applied.fillAlpha = s;
  }

  try {
    if (typeof window.renderGraph === 'function') {
      window.renderGraph(block);
    }
  } catch (e) {
    return { ok: false, code: 'RENDER_ERROR', message: e.message };
  }

  if (block.classList.contains('selected')) {
    try { window.showGraphProperties?.(block); } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ── updateGapBlock ─────────────────────────────────────────────────────
function updateGapBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('gap-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `gap-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  const keys = Object.keys(partial);
  if (keys.length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  const before = {
    height: parseInt(block.style.height) || block.offsetHeight || 0,
    h: block.dataset.h !== undefined ? parseInt(block.dataset.h) : undefined,
  };

  window.pushHistory?.();

  const applied = {};

  if (partial.height !== undefined && partial.height !== null) {
    const n = Number(partial.height);
    if (!Number.isFinite(n)) {
      return { ok: false, code: 'INVALID', message: `height must be number, got ${partial.height}` };
    }
    if (n < (window.GAP_MIN ?? 0) || n > (window.GAP_MAX ?? 2000)) {
      return { ok: false, code: 'INVALID', message: `height out of range [${window.GAP_MIN ?? 0},${window.GAP_MAX ?? 2000}]: ${n}` };
    }
    const v = Math.round(n);
    block.style.height = v + 'px';
    block.dataset.h = String(v);
    /* ⓓ 「지어놓고 «고친» 값」은 사람 것이다 — 감수가 되돌리면 안 된다.
       (add_gap_block 은 반대로 «자동»이다. 지을 때 붙인 값은 감수 대상이다.) */
    window.markGapManual?.(block);
    applied.height = v;
  }

  if (block.classList.contains('selected')) {
    try { window.showGapProperties?.(block); } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ── updateSpeechBubbleBlock ────────────────────────────────────────────
function updateSpeechBubbleBlock(blockId, partial = {}, opts = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('speech-bubble-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `speech-bubble-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial must have at least one field' };
  }

  const bubbleEl = block.querySelector('.tb-bubble');
  const senderEl = block.querySelector('.tb-sender-name');
  if (!bubbleEl) {
    return { ok: false, code: 'RENDER_ERROR', message: '.tb-bubble missing — block malformed' };
  }

  /* ★BT2(2026-10-04) «줄» — 그리드 줄 데이터(dataset.lines). 검사·D4 는 pushHistory «앞»(빈 이력 칸 금지).
     lines:[] 또는 null = 줄을 끈다(본문 = 줄 글자 평문으로 돌아간다). */
  const _lnNow = window.lnBubbleLines?.(block) || null;
  if (partial.lines !== undefined && partial.lines !== null) {
    const lr = window.lnValidateLines?.(partial.lines, 'lines');
    if (lr) return lr;
  }
  const _lnAfter = partial.lines === undefined ? _lnNow : (window.lnHasLines?.(partial.lines) ? partial.lines : null);
  if (partial.text !== undefined && partial.text !== null && _lnAfter) {
    return { ok: false, code: 'INVALID',
      message: 'text: this bubble has lines — its body is drawn from those lines and text would not change the screen. '
        + 'Edit lines instead (lines:[{type,text,…}]), or pass lines:null first to turn the lines off.' };
  }

  const before = {
    tail:        block.dataset.tail,
    bubbleStyle: block.dataset.bubbleStyle,
    showSender:  block.dataset.showSender,
    senderName:  block.dataset.senderName,
    bubbleBg:    block.style.getPropertyValue('--bubble-bg').trim() || bubbleEl.style.backgroundColor || '',
    text:        (() => { const t = (bubbleEl.innerText || ''); const ph = bubbleEl.dataset.placeholder || ''; return (bubbleEl.dataset.isPlaceholder === 'true' && (t.trim() === '' || t.trim() === ph.trim())) ? '' : t; })(),
    lines:       _lnNow,
  };

  /* ★opts.noHistory — «한 제스처가 두 문으로 나갈 때» 두 번째부터 끄는 자리다.
     ★★꼴은 ★그리드와 «한 글자도 다르지 않다» — js/blocks/grid-block.js updateGridBlock 의 그 자리를 보고 맞췄다
       (이름·뜻·기본값까지). ⛔새 설계를 하지 않았다(지디 조건 ㉠).
     ⛔첫 문에는 절대 쓰지 마라 — pushHistory 는 dataset 쓰기 «앞»이라 «변경 전» 스냅샷을 쌓는다.
       첫 문만 쌓으면 그 한 칸이 «둘 다 바뀌기 전»을 담아 ⌘Z 한 번이 두 칸을 함께 되돌린다.
       두 문 다 쌓으면 ⌘Z 를 «두 번» 눌러야 하고, 한 번만 누른 사람은 «반쪽 상태»를 본다.
     ⛔이 플래그는 히스토리를 끄는 것뿐 — ★«되돌림»을 주지 않는다. 부르는 쪽이 「실패하면 되돌린다」를 같이 들어야 한다
       (선례: prop-grid.js grdMoveLineToCell 이 그 되돌림을 든다).
     ★★왜 지금 생겼나(2026-10-06 ⑵-B③ 선행) — line-host.js 의 두 commit 이 ★이미 `opts` 를 3인자로 넘기는데
       이 입구들이 ★그 인자를 «안 받아» ★조용히 버려지고 있었다(실측: 서명이 `(blockId, partial = {})` 였다).
       ⇒ 「값은 넘기는데 아무 일도 안 난다」 — 사슬이 연결돼 있고 ★끝에서 떨어져 있었다.
     ★기본값 불변: opts 를 안 주면 {} ⇒ `!== true` ⇒ 종전대로 쌓는다.
       ★소비자 전수(제품 코드 · 실측): updateChatBlock 2(line-host:253 · main.js:7708) ·
       updateSpeechBubbleBlock 3(line-host:231 · main.js:8518 · 8564). ★MCP 쪽은 2인자라 영향 0.
     ★낱말은 이 저장소에 이미 있는 것을 쓴다(grid-block.js · js/spacing-normalize.js `plan.noHistory`). */
  if (opts.noHistory !== true) window.pushHistory?.();

  const applied = {};

  if (partial.tail !== undefined) {
    if (!['left', 'center', 'right'].includes(partial.tail)) {
      return { ok: false, code: 'INVALID', message: `invalid tail: ${partial.tail}. allowed: left|center|right` };
    }
    const dir = partial.tail;
    block.dataset.tail = dir;
    block.style.marginLeft  = dir === 'right' || dir === 'center' ? 'auto' : '';
    block.style.marginRight = dir === 'center' ? 'auto' : '';
    /* ★1012t1M2(결함 3) — 패널 말꼬리 단추와 «같은» 처리: 정렬 단추가 남긴 이름표 정렬을 걷는다(한 벌 — prop-text-wireup-align.js) */
    window.clearBubbleSenderAlign?.(block);
    const oldTail = block.querySelector('.tb-bubble-tail');
    if (typeof window.getBubbleTailSVG === 'function') {
      const tmp = document.createElement('div');
      tmp.innerHTML = window.getBubbleTailSVG(dir, block);   // 240 — 꼬리 키 셋 따라감
      const newTail = tmp.firstElementChild;
      if (newTail) {
        if (oldTail) oldTail.replaceWith(newTail);
        else block.appendChild(newTail);
      }
    }
    applied.tail = dir;
  }

  if (partial.bubbleStyle !== undefined) {
    if (!['default', 'apple', 'imessage'].includes(partial.bubbleStyle)) {
      return { ok: false, code: 'INVALID', message: `invalid bubbleStyle: ${partial.bubbleStyle}. allowed: default|apple|imessage` };
    }
    const style = partial.bubbleStyle;
    applySpeechBubbleStyle(block, style);   // BT3 — 패널 드롭다운과 같은 한 곳
    applied.bubbleStyle = style;
  }

  if (partial.showSender !== undefined) {
    let show;
    if (typeof partial.showSender === 'boolean') show = partial.showSender;
    else if (partial.showSender === 'true')  show = true;
    else if (partial.showSender === 'false') show = false;
    else return { ok: false, code: 'INVALID', message: `invalid showSender: ${partial.showSender}. allowed: true|false` };
    block.dataset.showSender = show ? 'true' : 'false';
    if (senderEl) senderEl.style.display = show ? '' : 'none';
    applied.showSender = show ? 'true' : 'false';
  }

  if (partial.senderName !== undefined && partial.senderName !== null) {
    if (typeof partial.senderName !== 'string') {
      return { ok: false, code: 'INVALID', message: 'senderName must be string' };
    }
    if ([...partial.senderName].length > 100) {
      return { ok: false, code: 'INVALID', message: 'senderName too long (>100)' };
    }
    block.dataset.senderName = partial.senderName;
    if (senderEl) senderEl.textContent = partial.senderName || 'Your name';
    applied.senderName = partial.senderName;
  }

  if (partial.bubbleBg !== undefined && partial.bubbleBg !== null) {
    if (typeof partial.bubbleBg !== 'string') {
      return { ok: false, code: 'INVALID', message: 'bubbleBg must be string' };
    }
    const v = partial.bubbleBg.trim();
    if (v.length === 0) {
      return { ok: false, code: 'INVALID', message: 'bubbleBg empty' };
    }
    if (v.length > 64) {
      return { ok: false, code: 'INVALID', message: 'bubbleBg too long (>64)' };
    }
    const okColor =
      /^#[0-9a-fA-F]{3,8}$/.test(v) ||
      /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/.test(v) ||
      v === 'transparent';
    if (!okColor) {
      return { ok: false, code: 'INVALID', message: 'bubbleBg invalid color (allowed: #hex | rgb(a)/hsl(a)() | transparent)' };
    }
    bubbleEl.style.backgroundColor = v;
    block.style.setProperty('--bubble-bg', v);
    applied.bubbleBg = v;
  }

  if (partial.lines !== undefined) {
    if (window.lnHasLines?.(partial.lines)) {
      block.dataset.lines = JSON.stringify(partial.lines);
      window.lnRenderBubble?.(block);
      applied.lines = partial.lines;
    } else if (block.dataset.lines !== undefined) {
      /* 줄을 끈다 — 본문은 «줄 글자 평문»으로 돌아온다(내용을 잃지 않는다). 비면 placeholder. */
      const plain = window.lnPlainText?.(_lnNow) || '';
      delete block.dataset.lines;
      if (plain) { delete bubbleEl.dataset.isPlaceholder; bubbleEl.innerText = plain; }
      else { bubbleEl.dataset.isPlaceholder = 'true'; bubbleEl.innerText = bubbleEl.dataset.placeholder || '말풍선 텍스트를 입력하세요'; }
      applied.lines = null;
    }
  }

  if (partial.text !== undefined && partial.text !== null) {
    if (typeof partial.text !== 'string') {
      return { ok: false, code: 'INVALID', message: 'text must be string' };
    }
    if ([...partial.text].length > 2000) {
      return { ok: false, code: 'INVALID', message: 'text too long (>2000)' };
    }
    if (partial.text === '') {
      const ph = bubbleEl.dataset.placeholder || '말풍선 텍스트를 입력하세요';
      bubbleEl.dataset.isPlaceholder = 'true';
      bubbleEl.innerText = ph;
      applied.text = '';
    } else {
      delete bubbleEl.dataset.isPlaceholder;
      bubbleEl.innerText = partial.text;
      applied.text = partial.text;
    }
  }

  if (block.classList.contains('selected')) {
    /* ★2026-09-21 픽스 라운드 — 여기는 `window.showSpeechBubbleProperties?.(block)` 이었다.
       그 함수는 이 레포 «어디에도 정의가 없다»(전수 grep = 이 한 줄뿐) ⇒ 옵셔널 체이닝이라
       예외도 경고도 없이 영영 no-op 이었다. 즉 MCP 로 말풍선 글을 바꿔도 «열려 있던 우측
       패널은 옛 값 그대로» 남았다. 정본 표 한 자리로 보낸다 — 말풍선은 .text-block 을 겸하므로
       클릭 경로(js/block-drag.js 의 text-block 핸들러)와 «같은» 텍스트 패널이 뜬다.
       죽은 패널 호출이 다시 생기면 U-DISPATCH-4 가 잡는다. */
    try { window.openPanelForBlock?.(block); } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.triggerAutoSave?.();
  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ─── updateLabelGroupBlock ───────────────────────────────────────────────
function updateLabelGroupBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('label-group-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `label-group-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial is empty — provide at least one field' };
  }

  const LABEL_STYLE_PRESETS = {
    Default: { bg: '#111111', color: '#ffffff', border: 'none' },
    Filled:  { bg: '#333333', color: '#ffffff', border: 'none' },
    Outline: { bg: 'transparent', color: '#111111', border: '1.5px solid #111111' },
    Ghost:   { bg: 'rgba(0,0,0,0.06)', color: '#333333', border: 'none' },
  };

  const isAbsolute = block.style.position === 'absolute';

  const _readLabels = () => [...block.querySelectorAll('.label-item .label-item-text')]
    .map(s => s.textContent || '');
  const before = {
    labels: _readLabels(),
    shape:  block.dataset.shape || 'pill',
    align:  block.style.justifyContent || '',
    gap:    parseInt(block.style.gap) || 0,
    width:  isAbsolute ? (parseInt(block.style.width) || 0) : undefined,
    x:      isAbsolute ? (parseInt(block.style.left)  || 0) : undefined,
    y:      isAbsolute ? (parseInt(block.style.top)   || 0) : undefined,
  };

  window.pushHistory?.();

  const applied = {};
  const warnings = [];

  let shape = before.shape;
  if (partial.shape !== undefined) {
    if (!['pill', 'circle'].includes(partial.shape)) {
      return { ok: false, code: 'INVALID', message: `invalid shape: ${partial.shape}` };
    }
    shape = partial.shape;
    block.dataset.shape = shape;
    applied.shape = shape;
  }

  if (partial.labels !== undefined) {
    if (!Array.isArray(partial.labels)) {
      return { ok: false, code: 'INVALID', message: 'labels must be array' };
    }
    if (partial.labels.length > 50) {
      return { ok: false, code: 'INVALID', message: 'labels too many (>50)' };
    }
    for (let i = 0; i < partial.labels.length; i++) {
      if (typeof partial.labels[i] !== 'string') {
        return { ok: false, code: 'INVALID', message: `labels[${i}] must be string` };
      }
      if (partial.labels[i].length > 500) {
        return { ok: false, code: 'INVALID', message: `labels[${i}] too long (>500)` };
      }
    }
    if (typeof window.makeLabelItem !== 'function') {
      return { ok: false, code: 'API_MISSING', message: 'window.makeLabelItem not found' };
    }
    const firstItem = block.querySelector('.label-item');
    const baseBg     = firstItem?.dataset.bg     || '#e8e8e8';
    const baseColor  = firstItem?.dataset.color  || '#333333';
    const baseRadius = parseInt(firstItem?.dataset.radius) || 40;

    block.querySelectorAll('.label-item').forEach(l => l.remove());
    const addBtn = block.querySelector('.label-group-add-btn');
    partial.labels.forEach(text => {
      const item = window.makeLabelItem(text, baseBg, baseColor, baseRadius, shape);
      if (addBtn) block.insertBefore(item, addBtn);
      else block.appendChild(item);
    });
    applied.labels = partial.labels.slice();
  }

  if (partial.shape !== undefined) {
    const isCircle = shape === 'circle';
    block.querySelectorAll('.label-item').forEach(item => {
      item.dataset.shape = shape;
      item.classList.toggle('label-circle', isCircle);
      if (isCircle) {
        item.style.borderRadius = '50%';
        item.dataset.radius     = '50%';
        window.cornerRadii?.writeCorners(item.dataset, 'radius', null);   // 원형 = 모서리 따로 끔(7-3 · 리뷰 N2)
      } else {
        const r = parseInt(item.dataset.radius);
        const rPx = Number.isFinite(r) ? r : 40;
        item.style.borderRadius = rPx + 'px';
        window.cornerRadii?.writeCorners(item.dataset, 'radius', null);   // 한 값 쓰는 바깥 길 = 모서리 따로 끔(7-3 · 리뷰 ❻)
        item.dataset.radius     = String(rPx);
      }
    });
  }

  if (partial.align !== undefined) {
    if (!['left', 'center', 'right'].includes(partial.align)) {
      return { ok: false, code: 'INVALID', message: `invalid align: ${partial.align}` };
    }
    block.style.justifyContent =
      partial.align === 'center' ? 'center' :
      partial.align === 'right'  ? 'flex-end' : 'flex-start';
    applied.align = partial.align;
  }
  if (partial.gap !== undefined) {
    const n = Number(partial.gap);
    if (!Number.isFinite(n) || n < 0 || n > 60) {
      return { ok: false, code: 'INVALID', message: 'gap must be number in [0,60]' };
    }
    block.style.gap = Math.round(n) + 'px';
    applied.gap = Math.round(n);
  }

  if (partial.allItemHeight !== undefined) {
    const n = Number(partial.allItemHeight);
    if (!Number.isFinite(n) || n < 0 || n > 120) {
      return { ok: false, code: 'INVALID', message: 'allItemHeight must be number in [0,120]' };
    }
    const half = Math.round(n / 2);
    block.querySelectorAll('.label-item').forEach(item => {
      item.style.paddingTop    = half + 'px';
      item.style.paddingBottom = half + 'px';
    });
    applied.allItemHeight = Math.round(n);
  }

  if (partial.stylePreset !== undefined) {
    if (!LABEL_STYLE_PRESETS[partial.stylePreset]) {
      return { ok: false, code: 'INVALID', message: `invalid stylePreset: ${partial.stylePreset}` };
    }
    const p = LABEL_STYLE_PRESETS[partial.stylePreset];
    block.querySelectorAll('.label-item').forEach(item => {
      item.style.background      = p.bg;
      item.style.color           = p.color;
      item.style.border          = p.border;
      item.dataset.bg            = p.bg;
      item.dataset.color         = p.color;
    });
    applied.stylePreset = partial.stylePreset;
  }

  if (partial.itemBg !== undefined && partial.itemBg !== null) {
    const bg = String(partial.itemBg);
    block.querySelectorAll('.label-item').forEach(item => {
      item.style.background      = bg;   // grad 2/5 — 그라데이션도 받는다
      item.dataset.bg            = bg;
    });
    applied.itemBg = bg;
  }
  if (partial.itemColor !== undefined && partial.itemColor !== null) {
    const c = String(partial.itemColor);
    block.querySelectorAll('.label-item').forEach(item => {
      item.style.color   = c;
      item.dataset.color = c;
    });
    applied.itemColor = c;
  }

  if (partial.itemRadius !== undefined) {
    const n = Number(partial.itemRadius);
    if (!Number.isFinite(n) || n < 0 || n > 50) {
      return { ok: false, code: 'INVALID', message: 'itemRadius must be number in [0,50]' };
    }
    if (shape === 'circle') {
      warnings.push('itemRadius ignored: shape=circle keeps 50%');
    } else {
      const r = Math.round(n);
      block.querySelectorAll('.label-item').forEach(item => {
        item.style.borderRadius = r + 'px';
        window.cornerRadii?.writeCorners(item.dataset, 'radius', null);   // 한 값 쓰는 바깥 길 = 모서리 따로 끔(7-3 · 리뷰 ❻)
        item.dataset.radius     = String(r);
      });
      applied.itemRadius = r;
    }
  }

  const _absNum = (key, datasetCssKey, min, max) => {
    if (partial[key] === undefined) return;
    if (!isAbsolute) { warnings.push(`${key} ignored: block is not absolute`); return; }
    const n = Number(partial[key]);
    if (!Number.isFinite(n)) {
      return { ok: false, code: 'INVALID', message: `${key} must be number` };
    }
    if (min !== undefined && n < min) {
      return { ok: false, code: 'INVALID', message: `${key} < ${min}` };
    }
    if (max !== undefined && n > max) {
      return { ok: false, code: 'INVALID', message: `${key} > ${max}` };
    }
    block.style[datasetCssKey] = Math.round(n) + 'px';
    applied[key] = Math.round(n);
  };
  const widthErr = _absNum('width', 'width', 40, 860); if (widthErr && widthErr.ok === false) return widthErr;
  const xErr     = _absNum('x',     'left',  undefined, undefined); if (xErr && xErr.ok === false) return xErr;
  const yErr     = _absNum('y',     'top',   undefined, undefined); if (yErr && yErr.ok === false) return yErr;

  if (block.classList.contains('selected')) {
    try {
      const selectedItem = block.querySelector('.label-item.selected') || null;
      window.showLabelGroupProperties?.(block, selectedItem);
    } catch (_) {}
  }
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied, warnings };
}

// 모자이크 가림막 상태 무효화 — redact-mosaic.js invalidateMosaic 단일 창구(캐시·캡처표시·캔버스·
// 진행 중 캡처 세대). 모듈이 아직 안 올라왔으면 캔버스만 떼는 옛 동작으로 폴백.
function _invalidateRedactMosaic(block) {
  if (typeof window.invalidateMosaic === 'function') { try { window.invalidateMosaic(block); return; } catch (_) {} }
  delete block.dataset.mosaicCaptured;
  block.querySelector(':scope > canvas.redact-mosaic-canvas')?.remove();
}

// ── updateShapeBlock: shape 블록 부분 수정 ────────────────────────────────
function updateShapeBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('shape-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `shape-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object' || Array.isArray(partial)) {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  /* ★모자이크 임시 차단(2026-09-20 «0920b-mosaic-off» T-070, js/feature-flags.js REDACT_MOSAIC_ENABLED).
     스위치가 꺼져 있는데 'mosaic' 요청이 오면 «조용히 blur 로 바꿔 ok:true 를 돌려주지 않는다» —
     호출자(MCP update_shape_block 등)는 모자이크가 걸린 줄 알고 넘어간다(「오류 삼키는 코드 = 위 판정 거짓말」).
     ⛔shapeRedact 를 끄는(false) 요청은 막지 않는다 — 끄는 건 언제나 안전한 방향이다.
     ★자리는 «맨 앞»이다(2026-09-20 픽스 라운드, 이벨류에이터 지적 low) — 속성 적용 «중간»에 두면
       {shapeColor, shapeRotation, shapeRedactMode:'mosaic'} 같은 배치 요청에서 앞쪽 색·회전만 DOM 에
       남은 채 ok:false 가 돌아간다. 호출자는 「아무것도 안 됐다」로 읽는데 실제로는 절반이 적용된 상태다.
       같은 함수의 INVALID 들은 «입력이 틀렸다»라 호출자가 고치면 되지만, DISABLED 는 정상 입력인데
       기능이 꺼진 것이라 «일상적으로 밟는» 경로다 ⇒ 한 글자도 안 바뀐 상태에서 거절한다.
     되살리는 조건은 feature-flags.js 주석과 카드 T-071 «0920b-mosaic-cause» 참고. */
  if (window.REDACT_MOSAIC_ENABLED === false
      && partial.shapeRedactMode === 'mosaic'
      && !(partial.shapeRedact !== undefined && partial.shapeRedact !== null && !partial.shapeRedact)) {
    return { ok: false, code: 'DISABLED', message: '모자이크 모드는 일시 차단 상태입니다(블러만 사용) — 카드 T-071 «0920b-mosaic-cause»' };
  }

  const svg = block.querySelector('svg.shape-svg');
  if (!svg) return { ok: false, code: 'INVALID', message: 'shape svg missing (corrupted block)' };

  const frame = block.closest('.frame-block');

  const before = {
    shapeType:        block.dataset.shapeType,
    shapeColor:       block.dataset.shapeColor,
    shapeStrokeColor: block.dataset.shapeStrokeColor,
    shapeStrokeWidth: block.dataset.shapeStrokeWidth,
    shapeRotation:    block.dataset.shapeRotation,
    shapeRedact:      block.dataset.shapeRedact === 'true',
    shapeRedactBlur:  block.dataset.shapeRedactBlur,
    shapeRadius:      block.dataset.shapeRadius,   // ★327⑤
    width:  frame ? (frame.dataset.width  || (parseInt(frame.style.width)  || null)) : null,
    height: frame ? (frame.dataset.height || (parseInt(frame.style.height) || null)) : null,
  };

  window.pushHistory?.();

  const applied = {};

  const _isColor = (v) => {
    if (typeof v !== 'string') return false;
    const s = v.trim();
    if (s.length === 0 || s.length > 64) return false;
    return /^#[0-9a-fA-F]{3,8}$/.test(s)
        || /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/.test(s)
        || s === 'transparent';
  };

  const _setInt = (key, value, min, max) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    const c = Math.max(min, Math.min(max, Math.round(n)));
    return c;
  };

  const SHAPE_TYPES = ['rectangle', 'ellipse', 'line', 'arrow', 'polygon', 'star'];

  if (partial.shapeType !== undefined) {
    if (!SHAPE_TYPES.includes(partial.shapeType)) {
      return { ok: false, code: 'INVALID', message: `invalid shapeType: ${partial.shapeType}. allowed: ${SHAPE_TYPES.join('|')}` };
    }
    const SHAPE_DEFS_REF = (typeof window !== 'undefined' && window.SHAPE_DEFS) ? window.SHAPE_DEFS : null;
    if (SHAPE_DEFS_REF && SHAPE_DEFS_REF[partial.shapeType]) {
      const def = SHAPE_DEFS_REF[partial.shapeType];
      let sw  = Number(block.dataset.shapeStrokeWidth ?? 3) || 0;
      // ★채움 도형 기본 테두리가 0이 됐다(0918) — line/arrow(선 자체가 stroke)로 바꿀 때 0이면
      //   «안 보이는 선»이 된다 → 3으로 올린다(명시 strokeWidth 가 같이 오면 아래에서 덮어씀).
      if (!def.fill && sw <= 0) {
        sw = 3;
        block.dataset.shapeStrokeWidth = '3';
        svg.style.strokeWidth = '3';
      }
      if (block.dataset.shapeGradient && typeof window._clearShapeGradient === 'function') {
        try { window._clearShapeGradient(block); } catch (_) {}
      }
      const innerSVG = def.dynamic
        ? (typeof window._shapeInnerSVG === 'function' ? window._shapeInnerSVG(partial.shapeType, sw) : '')
        : (def.inner || '');
      svg.setAttribute('viewBox', def.vb);
      svg.innerHTML = innerSVG;
      svg.style.fill = def.fill ? 'currentColor' : 'none';
      if (!svg.style.stroke) svg.style.stroke = 'currentColor';
    } else if (typeof window.makeShapeBlock === 'function') {
      try {
        const fresh = window.makeShapeBlock(partial.shapeType);
        const freshSvg = fresh.block.querySelector('svg.shape-svg');
        if (freshSvg) {
          svg.setAttribute('viewBox', freshSvg.getAttribute('viewBox'));
          svg.innerHTML = freshSvg.innerHTML;
          svg.style.fill = freshSvg.style.fill || svg.style.fill;
        }
        if (block.dataset.shapeGradient && typeof window._clearShapeGradient === 'function') {
          try { window._clearShapeGradient(block); } catch (_) {}
        }
      } catch (e) {
        return { ok: false, code: 'RENDER_ERROR', message: `shapeType swap failed: ${e.message}` };
      }
    } else {
      return { ok: false, code: 'API_MISSING', message: 'SHAPE_DEFS/makeShapeBlock 미노출 — shapeType 변경 불가' };
    }
    block.dataset.shapeType = partial.shapeType;
    // ★위 swap 이 기하를 «기본(별=5각)»으로 새로 쓴다 ⇒ 별 꼭짓점 수(B2)도 기본으로 — 안 지우면 SVG 5각·dataset 7·이미지 clip 14 로 어긋난다.
    //   편집 경로에서만 지운다(복원·로드는 이 함수를 안 지나므로 재생성 없음).
    delete block.dataset.starPoints;
    /* ★별 «갯수»(2026-10-06)도 같은 까닭으로 기본으로 — 위 swap 은 polygon 을 ★한 벌만 쓰고
       viewBox 를 def.vb(= 별 1개분)로 되돌린다. 안 지우면 「SVG 별 1개 · dataset 3개」로 어긋나고,
       패널이 갯수 3 을 보여주면서 캔버스는 1개인 상태가 된다. */
    delete block.dataset.starCount;
    /* ★1013t2A1 — 원 갯수·간격·개별 색·이너 그림자도 같은 까닭(swap 은 원 한 벌 · viewBox 1개분)으로 지운다. */
    delete block.dataset.ellipseCount;
    delete block.dataset.ellipseGap;
    delete block.dataset.ellipseColors;
    delete block.dataset.ellipseShadow;
    /* ★327⑤ 리뷰 ② — 사각형 Corner radius 도 같은 까닭(swap 은 각진 기본 그림) · 모서리 따로 키·자름 변수까지 */
    delete block.dataset.shapeRadius; window.cornerRadii?.writeCorners(block.dataset, 'shapeRadius', null); block.style.removeProperty('--shape-r'); if (block.getAttribute('style') === '') block.removeAttribute('style');
    applied.shapeType = partial.shapeType;
    // 이미지(에셋) 채우기 모드(0918 picker) — 면 없는 타입(선·화살표)이면 해제, 면 있으면 모양 clip 을 새 타입으로
    if (block.dataset.shapeFill) {
      if (!['rectangle', 'ellipse', 'polygon', 'star'].includes(partial.shapeType)) {
        try { window._clearShapeImage?.(block); } catch (_) {}
      } else {
        if (block.dataset.shapeImage) svg.style.fill = 'transparent';
        try { window._syncShapeImageClip?.(block); } catch (_) {}
      }
    }
    // 가림막(redact)은 rectangle/ellipse 전용 — 다른 타입으로 바뀌면 걸어둔 상태로
    // 남아 "안 보이는 블러 도형"이 될 수 있으므로 함께 해제
    if (block.dataset.shapeRedact === 'true' && partial.shapeType !== 'rectangle' && partial.shapeType !== 'ellipse') {
      delete block.dataset.shapeRedact;
      delete block.dataset.shapeRedactMode;
      block.classList.remove('shape-redact');
      block.style.removeProperty('--redact-blur');
      window.applyFxShadow?.(block);   // t13B-02
      _invalidateRedactMosaic(block);
      applied.shapeRedact = false;
    }
  }

  if (partial.shapeColor !== undefined && partial.shapeColor !== null) {
    if (!_isColor(partial.shapeColor)) {
      return { ok: false, code: 'INVALID', message: `shapeColor invalid (allowed: #hex | rgb(a)/hsl(a)() | transparent)` };
    }
    const c = String(partial.shapeColor).trim();
    if (block.dataset.shapeGradient && typeof window._clearShapeGradient === 'function') {
      try { window._clearShapeGradient(block); } catch (_) {}
    }
    // 이미지(에셋)/바둑판 모드 해제 — 안 하면 «색을 바꿨는데 바둑판이 그대로»(0918 picker)
    if (block.dataset.shapeFill) {
      try { window._clearShapeImage?.(block); } catch (_) {}
      delete block.dataset.shapeFill;
      delete block.dataset.shapeImage;
    }
    block.dataset.shapeColor = c;
    svg.style.color = c;
    applied.shapeColor = c;
  }

  if (partial.shapeStrokeColor !== undefined && partial.shapeStrokeColor !== null) {
    if (partial.shapeStrokeColor === '') {
      delete block.dataset.shapeStrokeColor;
      svg.style.stroke = 'currentColor';
      applied.shapeStrokeColor = '';
    } else {
      if (!_isColor(partial.shapeStrokeColor)) {
        return { ok: false, code: 'INVALID', message: `shapeStrokeColor invalid` };
      }
      const c = String(partial.shapeStrokeColor).trim();
      block.dataset.shapeStrokeColor = c;
      svg.style.stroke = c;
      applied.shapeStrokeColor = c;
    }
  }

  if (partial.shapeStrokeWidth !== undefined && partial.shapeStrokeWidth !== null) {
    const sw = _setInt('shapeStrokeWidth', partial.shapeStrokeWidth, 0, 20);
    if (sw === null) return { ok: false, code: 'INVALID', message: 'shapeStrokeWidth must be finite number' };
    block.dataset.shapeStrokeWidth = String(sw);
    svg.style.strokeWidth = String(sw);
    if (typeof window.refreshShapeInnerSVG === 'function') {
      try { window.refreshShapeInnerSVG(block); } catch (_) {}
    }
    applied.shapeStrokeWidth = sw;
  }

  if (partial.shapeRotation !== undefined && partial.shapeRotation !== null) {
    const deg = _setInt('shapeRotation', partial.shapeRotation, -180, 180);
    if (deg === null) return { ok: false, code: 'INVALID', message: 'shapeRotation must be finite number' };
    window.writeRotation(block, deg, { key: 'shapeRotation' });   // 회전 쓰기 한 함수(js/block-flip.js writeRotation · rotate → scale 고정 · QA2 ③)
    applied.shapeRotation = deg;
  }

  if (partial.shapeRedact !== undefined && partial.shapeRedact !== null) {
    const curType = block.dataset.shapeType || 'rectangle';
    const on = !!partial.shapeRedact;
    if (on && curType !== 'rectangle' && curType !== 'ellipse') {
      return { ok: false, code: 'INVALID', message: `shapeRedact only supported for rectangle/ellipse (current: ${curType})` };
    }
    block.classList.toggle('shape-redact', on);
    window.applyFxShadow?.(block);   // t13B-02 — 그림자 갈래를 가림막 상태에 맞춘다
    if (on) {
      block.dataset.shapeRedact = 'true';
      const bp = Number.isFinite(Number(partial.shapeRedactBlur)) ? Number(partial.shapeRedactBlur) : (Number(block.dataset.shapeRedactBlur) || 8);
      // ★최소 2px — 0이면 사실상 안 가려지는데 토글만 켜진 채 남는다(적대적 QA 발견).
      const clamped = Math.max(2, Math.min(20, Math.round(bp)));
      block.dataset.shapeRedactBlur = String(clamped);
      const wasMosaic = block.dataset.shapeRedactMode === 'mosaic';
      const mode = partial.shapeRedactMode !== undefined
        ? (partial.shapeRedactMode === 'mosaic' ? 'mosaic' : 'blur')
        : (block.dataset.shapeRedactMode === 'mosaic' ? 'mosaic' : 'blur');
      block.dataset.shapeRedactMode = mode;
      if (mode === 'blur') {
        block.style.setProperty('--redact-blur', `${clamped}px`);
        if (wasMosaic) _invalidateRedactMosaic(block);
      } else {
        block.style.removeProperty('--redact-blur');
        try { window.captureMosaicSnapshot?.(block); } catch (_) {}
      }
      applied.shapeRedactBlur = clamped;
      applied.shapeRedactMode = mode;
    } else {
      delete block.dataset.shapeRedact;
      delete block.dataset.shapeRedactMode;
      block.style.removeProperty('--redact-blur');
      _invalidateRedactMosaic(block);
    }
    applied.shapeRedact = on;
  } else if (partial.shapeRedactMode !== undefined && partial.shapeRedactMode !== null && block.dataset.shapeRedact === 'true') {
    const mode = partial.shapeRedactMode === 'mosaic' ? 'mosaic' : 'blur';
    const wasMosaic = block.dataset.shapeRedactMode === 'mosaic';
    block.dataset.shapeRedactMode = mode;
    if (mode === 'blur') {
      const bp = Number(block.dataset.shapeRedactBlur) || 8;
      block.style.setProperty('--redact-blur', `${bp}px`);
      if (wasMosaic) _invalidateRedactMosaic(block);
    } else {
      block.style.removeProperty('--redact-blur');
      try { window.captureMosaicSnapshot?.(block); } catch (_) {}
    }
    applied.shapeRedactMode = mode;
  } else if (partial.shapeRedactBlur !== undefined && partial.shapeRedactBlur !== null) {
    // ★최소 2px — 0이면 사실상 안 가려지는데 토글만 켜진 채 남는다(적대적 QA 발견).
    const bp = _setInt('shapeRedactBlur', partial.shapeRedactBlur, 2, 20);
    if (bp === null) return { ok: false, code: 'INVALID', message: 'shapeRedactBlur must be finite number' };
    block.dataset.shapeRedactBlur = String(bp);
    if (block.dataset.shapeRedact === 'true') {
      if (block.dataset.shapeRedactMode === 'mosaic') {
        /* ★모자이크 차단 중(T-070)에는 «보이는 것»이 블러다 — 인라인 --redact-blur 도 같이
           올려야 한다. 안 그러면 옛 인라인(패널을 한 번 열기만 해도 박히고 저장 HTML 에
           구워진다, prop-shape.js:302)이 새 CSS 규칙(editor-blocks.css 의
           data-shape-redact-blur → --redact-blur)을 «이겨», API 는 ok:true·dataset 은 새 값인데
           화면·내보내기는 옛 강도 그대로인 «조용한 거짓 성공»이 된다(0920b 이벨류에이터 medium).
           ⛔`=== false` 비교 — 플래그를 안 얹는 하네스(undefined)는 «켜짐»이다(U5 와 같은 규약).
           ⚠️스위치를 되살리면(T-071) 이 갈래는 저절로 옛 동작(캡처만)으로 돌아간다. */
        if (window.REDACT_MOSAIC_ENABLED === false) {
          block.style.setProperty('--redact-blur', `${bp}px`);
        }
        try { window.captureMosaicSnapshot?.(block, { reuseFullRes: true }); } catch (_) {}
      } else {
        block.style.setProperty('--redact-blur', `${bp}px`);
      }
    }
    applied.shapeRedactBlur = bp;
  }

  /* ★327⑤ 사각형 Corner radius(px · 0 = 키 지움 = 옛 바이트) — 패널과 같은 키 data-shape-radius · 모서리 따로(data-radius-tl…)는 한 값으로 끄고 지움 */
  if (partial.shapeRadius !== undefined && partial.shapeRadius !== null) {
    if ((block.dataset.shapeType || 'rectangle') !== 'rectangle') return { ok: false, code: 'INVALID', message: 'shapeRadius is for rectangle only' };
    const r = _setInt('shapeRadius', partial.shapeRadius, 0, 430);
    if (r === null) return { ok: false, code: 'INVALID', message: 'shapeRadius must be finite number in [0,430]' };
    window.cornerRadii?.writeCorners(block.dataset, 'shapeRadius', null);
    if (r > 0) block.dataset.shapeRadius = String(r); else delete block.dataset.shapeRadius;
    refreshShapeInnerSVG(block);
    applied.shapeRadius = r;
  }
  if (partial.width !== undefined && partial.width !== null) {
    if (!frame) return { ok: false, code: 'NOT_FOUND', message: 'parent .frame-block not found — cannot resize' };
    const w = _setInt('width', partial.width, 10, 860);
    if (w === null) return { ok: false, code: 'INVALID', message: 'width must be finite number in [10,860]' };
    frame.style.width = w + 'px';
    frame.dataset.width = String(w);
    applied.width = w;
  }
  if (partial.height !== undefined && partial.height !== null) {
    if (!frame) return { ok: false, code: 'NOT_FOUND', message: 'parent .frame-block not found — cannot resize' };
    const h = _setInt('height', partial.height, 10, 860);
    if (h === null) return { ok: false, code: 'INVALID', message: 'height must be finite number in [10,860]' };
    frame.style.height = h + 'px';
    frame.style.minHeight = h + 'px';
    frame.dataset.height = String(h);
    applied.height = h;
  }

  try { window.buildLayerPanel?.(); } catch (_) {}
  try { window.triggerAutoSave?.() ?? window.scheduleAutoSave?.(); } catch (_) {}

  return { ok: true, blockId, before, applied };
}

/* ══ S3V(2026-10-04) Icon Text «방향» — 한 곳 ═══════════════════════════════════
 * ⛔Icon Text 는 렌더러가 없다 — 저장된 DOM 이 정본. 방향 = 블럭 속성 data-itb-dir="v" 하나(없으면 가로 = 옛 모양).
 * 패널 「방향」 단추(prop-text-wireup-align.js)와 MCP update_icon_text_block{direction} 이 «이것»을 부른다(두 벌 금지).
 * ★정렬을 «옮겨 적는다»(겉보기 유지): 가로 정렬 키 = justifyContent(+ .itb-text flex) · 세로 = alignItems(+ .itb-text textAlign).
 *   옛 키는 지운다 — 남기면 다시 돌아올 때 옛 값이 되살아난다(지디 시험 ⒦).
 *   정렬을 손댄 적 없으면(인라인 없음) 옮길 것도 없다: 세로 기본 = 가운데(지디 시안 ㉮ — 2026-10-04, CSS) · 가로 기본 = 왼쪽(CSS). */
const _ITB_FLEX = { left: 'flex-start', center: 'center', right: 'flex-end' };
const _ITB_ALIGN_OF = { 'flex-start': 'left', 'center': 'center', 'flex-end': 'right', 'start': 'left', 'end': 'right', 'left': 'left', 'right': 'right' };
/** 지금 «손으로 준» 정렬(left|center|right) — 인라인이 없으면 null(=방향별 CSS 기본). */
function iconTextAlignOf(block) {
  if (!block) return null;
  return _ITB_ALIGN_OF[block.dataset.itbDir === 'v' ? block.style.alignItems : block.style.justifyContent] || null;
}
/** 정렬 하나를 지금 방향의 키로 쓴다. ★가로 갈래는 옛 정렬 단추(prop-text-wireup-align.js)와 «같은 값»을 쓴다(바이트 동일 — S1). */
function applyIconTextAlign(block, align) {
  if (!block || !_ITB_FLEX[align]) return false;
  const t = block.querySelector(':scope > .itb-text');
  if (block.dataset.itbDir === 'v') {
    block.style.alignItems = _ITB_FLEX[align];
    if (t) t.style.textAlign = align;
    /* ★132 ⑧ⓑ(실앱채점2 합본 3 · itb_rdm5r_lsxxhrs) — 섹션 Layout 정렬(collectBulkAlignTargets → alignFlowBlock)은 세로 쌓기 안 아이콘·글에 align-self 를 «직접» 남긴다 → 그 값이 align-items 를 이겨 이 정렬이 눈에 안 움직였다(아이콘 699 그대로)
       → 인라인 align-self 가 «있는» 아이에게만 같은 쪽 값(없는 아이 = 바이트 무변 · 새 키 0) */
    for (const c of [block.querySelector(':scope > .itb-icon'), t]) if (c?.style.alignSelf) c.style.alignSelf = _ITB_FLEX[align];
  } else {
    block.style.justifyContent = _ITB_FLEX[align];
    if (t) t.style.flex = align === 'left' ? '1' : '0 1 auto';
  }
  return true;
}
/** @param {'horizontal'|'vertical'} dir  @returns {boolean} 바뀌었으면 true(같은 방향이면 false — 이력 칸을 안 만든다) */
function setIconTextDirection(block, dir) {
  if (!block || !block.classList.contains('icon-text-block')) return false;
  if (dir !== 'horizontal' && dir !== 'vertical') return false;
  const toV = dir === 'vertical';
  if (toV === (block.dataset.itbDir === 'v')) return false;
  const cur = iconTextAlignOf(block);
  const t = block.querySelector(':scope > .itb-text');
  if (toV) {
    block.style.removeProperty('justify-content');
    t?.style.removeProperty('flex');
    block.dataset.itbDir = 'v';
  } else {
    block.style.removeProperty('align-items');
    t?.style.removeProperty('text-align');
    delete block.dataset.itbDir;
  }
  if (cur) applyIconTextAlign(block, cur);
  if (block.getAttribute('style') === '') block.removeAttribute('style');
  if (t && t.getAttribute('style') === '') t.removeAttribute('style');
  return true;
}
/* ══ ICONTEXT-ICON-SIZE-POSITION-01(현빈 0.9.10) — 아이콘 «크기»·«세로 맞춤» 한 곳 ═══════════════════════════
 * 크기 = .itb-icon 인라인 width·height(정사각 · CSS 기본 40 · 기본값이면 인라인을 지워 옛 바이트) — 렌더러 없는 블럭이라 DOM 이 정본.
 * 세로 맞춤 = 블럭 속성 data-itb-valign="top|bottom"(없음 = 가운데 = 옛 모양) · 그림은 CSS(editor-extra.css) 의 align-self.
 *   ★가로 방향일 때만 뜻이 있다 — 세로(data-itb-dir="v")에선 CSS 가 안 건다(정렬 단추의 alignItems 와 안 부딪힌다). 값은 남는다. */
const ITB_ICON_SIZE = { min: 16, max: 200, def: 40 };
function iconTextIconSizeOf(block) {
  const ic = block?.querySelector(':scope > .itb-icon');
  const n = parseInt(ic?.style.width, 10);
  return Number.isFinite(n) ? n : ITB_ICON_SIZE.def;
}
/** @returns {boolean} 바뀌었으면 true */
function setIconTextIconSize(block, px) {
  const ic = block?.classList?.contains('icon-text-block') ? block.querySelector(':scope > .itb-icon') : null;
  const n = Math.round(Number(px));
  if (!ic || !Number.isFinite(n)) return false;
  const v = Math.max(ITB_ICON_SIZE.min, Math.min(ITB_ICON_SIZE.max, n));
  if (v === iconTextIconSizeOf(block)) return false;
  if (v === ITB_ICON_SIZE.def) { ic.style.removeProperty('width'); ic.style.removeProperty('height'); if (ic.getAttribute('style') === '') ic.removeAttribute('style'); }
  else { ic.style.width = v + 'px'; ic.style.height = v + 'px'; }
  return true;
}
function iconTextValignOf(block) { const v = block?.dataset?.itbValign; return v === 'top' || v === 'bottom' ? v : 'center'; }
/** @param {'top'|'center'|'bottom'} v  @returns {boolean} 바뀌었으면 true */
function setIconTextValign(block, v) {
  if (!block?.classList?.contains('icon-text-block') || !['top', 'center', 'bottom'].includes(v)) return false;
  if (iconTextValignOf(block) === v) return false;
  if (v === 'center') delete block.dataset.itbValign; else block.dataset.itbValign = v;
  return true;
}
/* ══ ICONTEXT-VALIGN-SLIDER-01(현빈 261110) — 아이콘 세로 = «가운데 기준 px 오프셋» 슬라이더(옛 위·가운데·아래 3단추 대체) ══════════
 * 값 = 블럭 data-itb-dy(px · 0.1 단위 · 0 = 가운데 = 속성 없음 = 옛 바이트) + 블럭 CSS 변수 --itb-dy · 그림 = editor-extra.css 규칙(가로 방향 translateY · !important 없음).
 *   %가 아닌 까닭 — 행 높이가 글에 따라 바뀌어 align-self·top% 로는 «같은 자리»를 못 지킨다(translate 는 행 높이를 안 바꾼다).
 * 옛 data-itb-valign top/bottom = 열면 그대로(editor-extra.css align-self) · 패널은 그 자리의 «등가 오프셋»을 보인다(iconTextDyOf) ·
 *   처음 바꾸는 순간 valign 을 지우고 dy 로 옮긴다 — 등가값을 그대로 넣으면 화면이 1:1(안 튐 · tests/dom/icontext-icon-size-valign V2).
 * 슬라이더 끝 = 행 안의 위·아래(빈 높이의 절반 · 최소 ±60) · 가운데 ±3px 자석. 가로 방향에서만(세로 방향은 CSS 가 transform 을 끈다 · 값은 남는다). */
const ITB_DY_HARD = 400;
/* 글 기준 빈 높이의 절반(레이아웃 px · 줌 무관) — 가운데(align center)에서 글 윗변·아랫변까지. 옛 위·아래 맞춤이 «글 윗변·아랫변»이었다(I3). */
function _itbFreeHalf(block) {
  const ic = block?.querySelector(':scope > .itb-icon'), tx = block?.querySelector(':scope > .itb-text');
  if (!ic || !tx) return 0;
  return Math.max(0, (tx.offsetHeight - ic.offsetHeight) / 2);
}
function iconTextDyRange(block) { const s = Math.max(60, Math.ceil(_itbFreeHalf(block))); return { min: -s, max: s }; }
/** 지금 화면과 같은 오프셋(px) — 옛 valign 은 그 자리의 등가값. */
function iconTextDyOf(block) {
  const v = block?.dataset?.itbValign;
  if (v === 'top' || v === 'bottom') { const h = Math.round(_itbFreeHalf(block) * 10) / 10; return v === 'top' ? -h : h; }
  const n = Number(block?.dataset?.itbDy);
  return Number.isFinite(n) ? n : 0;
}
/** @param {{snap?: boolean}} [opt] snap false = 친 값 그대로(#235 — 자석은 끌기·슬라이드 몫 · 손으로 친 «2» 가 0 으로 떨어졌다)  @returns {boolean} 바뀌었으면 true */
function setIconTextDy(block, px, { snap = true } = {}) {
  const ic = block?.classList?.contains('icon-text-block') ? block.querySelector(':scope > .itb-icon') : null;
  let v = Math.round(Number(px) * 10) / 10;
  if (!ic || !Number.isFinite(v)) return false;
  if (snap && Math.abs(v) <= 3) v = 0;   // 가운데 자석
  v = Math.max(-ITB_DY_HARD, Math.min(ITB_DY_HARD, v));
  const had = !!block.dataset.itbValign;
  if (!had && v === iconTextDyOf(block)) return false;
  delete block.dataset.itbValign;   // 옛 맞춤 → 오프셋(첫 손)
  /* ★값 = 블럭 data-itb-dy + CSS 변수 --itb-dy · 그림 = editor-extra.css 규칙(가로 방향에서만 translateY). 아이콘 인라인 transform 은 안 쓴다 —
     내보내기가 거는 인라인 transform:none 과 안 부딪히게(h2c-svg-transform H7) · 세로 방향은 규칙이 안 맞아 저절로 꺼진다(!important 없이). */
  ic.style.removeProperty('transform'); if (ic.getAttribute('style') === '') ic.removeAttribute('style');
  if (v === 0) { delete block.dataset.itbDy; block.style.removeProperty('--itb-dy'); }
  else { block.dataset.itbDy = String(v); block.style.setProperty('--itb-dy', `${v}px`); }
  return true;
}
window.iconTextDyOf = iconTextDyOf;
window.setIconTextDy = setIconTextDy;
window.iconTextDyRange = iconTextDyRange;
window.ITB_ICON_SIZE = ITB_ICON_SIZE;
window.iconTextIconSizeOf = iconTextIconSizeOf;
window.setIconTextIconSize = setIconTextIconSize;
window.iconTextValignOf = iconTextValignOf;
window.setIconTextValign = setIconTextValign;
window.iconTextAlignOf = iconTextAlignOf;
window.applyIconTextAlign = applyIconTextAlign;
window.setIconTextDirection = setIconTextDirection;

// ── 수정: icon-text 블록 partial update ──────────────────────────────────
/* ★아이콘 텍스트 블럭 «그림 박기» 한 곳 — img(draggable=false) · .has-image · 테두리 끔 · dataset.imgSrc.
   부르는 곳 둘: ⑴ updateIconTextBlock(아이콘 고르기·MCP) ⑵ block-drag.js `_itbPickPhoto`(사진 올리기 · window 다리).
   ⛔두 벌로 만들지 마라(113 B-2 — 사진 길이 has-image·draggable 을 빠뜨려 꼴이 갈렸다).
   ⚠️검사·이력·자동저장은 부르는 쪽 몫이다 — 여긴 DOM 만 쓴다. */
function _itbApplyImgSrc(block, iconEl, newSrc) {
  let img = iconEl.querySelector('img');
  if (!img) { img = document.createElement('img'); iconEl.appendChild(img); }
  img.src = newSrc;
  img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit;';
  img.setAttribute('draggable', 'false');
  iconEl.classList.add('has-image');
  iconEl.style.border = 'none';
  block.dataset.imgSrc = newSrc;
}

function updateIconTextBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('icon-text-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `icon-text-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object' || Array.isArray(partial)) {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  const _textEl0 = block.querySelector(':scope > .itb-text');
  const before = {
    text:   _textEl0 ? _textEl0.textContent : '',
    imgSrc: block.dataset.imgSrc || '',
    direction: block.dataset.itbDir === 'v' ? 'vertical' : 'horizontal',   // ★S3V
  };
  if (partial.direction !== undefined && partial.direction !== null
      && partial.direction !== 'horizontal' && partial.direction !== 'vertical') {
    return { ok: false, code: 'INVALID', message: `direction must be 'horizontal' | 'vertical' (got ${JSON.stringify(partial.direction)})` };
  }

  if (partial.text !== undefined && partial.text !== null) {
    if (typeof partial.text !== 'string') {
      return { ok: false, code: 'INVALID', message: 'text must be string' };
    }
    if ([...partial.text].length > 2000) {
      return { ok: false, code: 'TOO_LARGE', message: 'text too long (>2000)' };
    }
  }
  if (partial.imgSrc !== undefined && partial.imgSrc !== null) {
    if (typeof partial.imgSrc !== 'string') {
      return { ok: false, code: 'INVALID', message: 'imgSrc must be string' };
    }
    if (partial.imgSrc.length > 200000) {
      return { ok: false, code: 'TOO_LARGE', message: 'imgSrc too long (>200000)' };
    }
    if (partial.imgSrc.length > 0) {
      if (/["\r\n]/.test(partial.imgSrc)) {
        return { ok: false, code: 'INVALID', message: 'imgSrc contains quote/newline (escape unsafe)' };
      }
      const _src = partial.imgSrc.trim();
      const _okProto =
        /^data:image\//i.test(_src) ||
        /^https?:\/\//i.test(_src) ||
        /^blob:/i.test(_src) ||
        /^assets\//i.test(_src);
      if (!_okProto) {
        return { ok: false, code: 'INVALID', message: 'imgSrc protocol not allowed (use data:image/*, http(s)://, blob:, or assets/)' };
      }
    }
  }

  window.pushHistory?.();

  const applied = {};

  if (partial.text !== undefined && partial.text !== null) {
    const textEl = block.querySelector(':scope > .itb-text');
    if (textEl) {
      textEl.textContent = String(partial.text);
      if (!textEl.hasAttribute('contenteditable')) {
        textEl.setAttribute('contenteditable', 'false');
      }
    }
    applied.text = String(partial.text);
  }

  if (partial.imgSrc !== undefined && partial.imgSrc !== null) {
    const iconEl = block.querySelector(':scope > .itb-icon');
    const newSrc = String(partial.imgSrc);
    if (iconEl) {
      if (newSrc.length === 0) {
        iconEl.querySelectorAll('img').forEach(n => n.remove());
        iconEl.classList.remove('has-image');
        iconEl.style.border = '';
        delete block.dataset.imgSrc;
      } else {
        _itbApplyImgSrc(block, iconEl, newSrc);
      }
    }
    applied.imgSrc = newSrc;
  }

  /* ★S3V — 방향. 패널 「방향」 단추와 «같은 한 곳»(setIconTextDirection — 정렬을 옮겨 적고 옛 키를 지운다). */
  if (partial.direction !== undefined && partial.direction !== null) {
    setIconTextDirection(block, partial.direction);
    applied.direction = partial.direction;
  }

  try { window.buildLayerPanel?.(); } catch (_) {}

  try { window.triggerAutoSave?.(); } catch (_) {}
  try { window.scheduleAutoSave?.(); } catch (_) {}

  return { ok: true, blockId, before, applied };
}

// Backward compat
window.makeTextBlock        = makeTextBlock;
window.makeAssetBlock       = makeAssetBlock;
window.makeGapBlock         = makeGapBlock;
window.makeIconCircleBlock  = makeIconCircleBlock;
window.assetToKind          = assetToKind;
window.makeLabelGroupBlock  = makeLabelGroupBlock;
window.addLabelGroupBlock   = addLabelGroupBlock;
window.makeIconTextBlock    = makeIconTextBlock;
window.addIconTextBlock     = addIconTextBlock;
window.makeTableBlock       = makeTableBlock;
/* FRAME-TEXT-AUTO-TONE ⓑ — 사람이 새 글을 넣는 두 문(모든 호출자가 window 로 부른다) · 새로 생긴 글만 칠 있는 프레임 대비를 잰다
   ⛔몸에 넣지 마라 — tests/unit/modal-frameify-gates·frame-textcenter 가 «function addTextBlock(» 몸을 읽는다 */
const _toneNewText = (fn) => (...a) => {
  const seen = new Set(document.querySelectorAll('#canvas .text-block'));
  const r = fn(...a);
  document.querySelectorAll('#canvas .text-block').forEach((tb) => { if (!seen.has(tb)) window.__gdTextTone?.syncFrameTextTone?.(tb); });
  return r;
};
window.addTextBlock         = _toneNewText(addTextBlock);
window.addBlankTextBlock    = _toneNewText(addBlankTextBlock);
window._clampTextFrameWidth = _clampTextFrameWidth;
window.isVisuallyBlankButHasBreaks = isVisuallyBlankButHasBreaks;
/* ★현빈 261123 F S1-9 «⌘Z 한 번에 두 단계» — 묶기는 push-before(안의 pushHistory)라 «묶은 뒤» 표본이 없어 다음 push-after(정렬 등) 뒤 ⌘Z 가 묶기까지 걷었다.
   ⇒ 입구(window — 단축키 두 자리·save-load 가 다 여기로 온다)가 돌아온 직후 끝 표본 하나를 «더한다»(js/insert-history.js 같은 이음매 처방 · 선례 editor.js duplicateSelected «복제 완료»).
   안의 push-before 는 그대로 · 거절(무변화)은 history.js 무변화 차단이 칸을 안 만든다 · 안쪽 groupSelectedBlocks→wrapSelectedBlocksInFrame 은 지역 호출이라 두 번 안 찍는다. 시험 = tests/dom/ial-0913b I3 */
const _withEndSample = (fn) => (...a) => { try { return fn(...a); } finally { window.pushHistory?.('묶기 완료'); } };
window.groupSelectedBlocks  = _withEndSample(groupSelectedBlocks);
window.promoteToFrame  = promoteToFrame;
window.makePresetRow        = makePresetRow;
window.addPresetRow         = addPresetRow;
window.addAssetBlock        = addAssetBlock;
window.addGapBlock          = addGapBlock;
window.addIconCircleBlock   = addIconCircleBlock;
window.addTableBlock        = addTableBlock;
window.makeGraphBlock       = makeGraphBlock;
window.addGraphBlock        = addGraphBlock;
window.makeDividerBlock     = makeDividerBlock;
window.addDividerBlock      = addDividerBlock;
window.makeBridgeBlock      = makeBridgeBlock;
window.addBridgeBlock       = addBridgeBlock;
window.renderBridgeBlock    = renderBridgeBlock;
window.applyBridgeFullBleed = applyBridgeFullBleed;
window.settleMovedBridge = settleMovedBridge;
window._buildBridgePath     = _buildBridgePath;
window._buildBridgeWavePath = _buildBridgeWavePath;   // t13C-02 — 진단·검사(순수)
window.BRIDGE_WAVE_DEFAULTS = BRIDGE_WAVE_DEFAULTS;   // prop-bridge 손잡이 기본값(한 벌)
window.addSection           = addSection;
window.addYoutubeThumbSection = addYoutubeThumbSection;
window.applyYoutubeThumbName = applyYoutubeThumbName;
window.addGhostSection      = addGhostSection;
window.makeFrameBlock        = makeFrameBlock;
window.addFrameBlock         = addFrameBlock;
window.wrapSelectedBlocksInFrame  = _withEndSample(wrapSelectedBlocksInFrame);
window.activateFrame         = activateFrame;
window.deactivateFrame = deactivateFrame;
// ── 분리된 블록 모듈(canvas/iconify/mockup/step/banner/chat/laurel/sticker/vector)에서
//    free-layout frame 안 삽입 처리할 때 사용. block-factory 내부 헬퍼 노출.
window._insertToFlowFrame = _insertToFlowFrame;
window._makeTextFrame     = _makeTextFrame;
/* 레드팀 F7 · 지디 — 칸 → 흐름으로 나간 «맨 text-block» 을 글 래퍼(frame-block[data-text-frame])로 감쌈(js-structure 규칙 = 흐름의 글은 래퍼 안)
   칸 안 글은 맨 text-block 이 맞음(frame-grid.js 넣기) · 이미 래퍼 안 · 오버레이 · 자유 배치 프레임 안은 손 0 · 돌려줌 = 새 래퍼 | null */
window.ensureTextFrame = (el) => {
  if (!el?.classList?.contains('text-block') || !el.isConnected) return null;
  const p = el.parentElement;
  if (!p || p.matches('.frame-block[data-text-frame]') || p.dataset.gridCell === 'true' || p.closest('.asset-overlay') || p.matches('.frame-block[data-free-layout="true"]')) return null;
  if (!(p.matches('.section-inner, .section-merged-part') || p.matches('.frame-block:not([data-text-frame])'))) return null;
  const tf = _makeTextFrame(); p.insertBefore(tf, el); tf.appendChild(el);
  return tf;
};
window.applyTextOpts      = applyTextOpts;
window.applyRowTextStyle      = applyRowTextStyle;        // M1 R6 — 줄 글자 꼴(modal-frameify.js 가 본문 줄을 같은 함수로 칠한다)
window.applyFrameRowTextStyle = applyFrameRowTextStyle;
window.makeJokerBlock       = makeJokerBlock;
window.addJokerBlock        = addJokerBlock;
window.makeShapeBlock       = makeShapeBlock;
window.addShapeBlock        = addShapeBlock;
window.makeSpeechBubbleBlock = makeSpeechBubbleBlock;
window.addSpeechBubbleBlock  = addSpeechBubbleBlock;
window.makeLinerBlock        = makeLinerBlock;
window.addLinerBlock         = addLinerBlock;
// ─── update* exports for secondary blocks (MCP partial update bridges) ──
window.updateDividerBlock     = updateDividerBlock;
window.updateAssetBlock       = updateAssetBlock;
window.updateTableBlock       = updateTableBlock;
window.applyTableColHighlight = applyTableColHighlight;
window.updateIconCircleBlock  = updateIconCircleBlock;
window.updateGraphBlock       = updateGraphBlock;
window.updateGapBlock         = updateGapBlock;
window.updateSpeechBubbleBlock = updateSpeechBubbleBlock;
/* ★«끝 표본» 래퍼(js/model-update-history.js — window.update*Block 전부를 감싸 호출마다 pushHistory 를 한 칸 더 쌓는다)를
   «안 타는» 원본. ★이름이 `/^update[A-Z]\w*Block$/` 에 안 걸리게 ★Raw 로 끝낸다 — ★그 우회 설계는
   js/blocks/grid-block.js `window.updateGridBlockRaw` 가 ★먼저 쓴 꼴이고, ★그 주석에 까닭이 적혀 있다.
   ⛔일반 호출부는 window.updateSpeechBubbleBlock 를 쓴다. 이건 ★«한 제스처가 두 문으로 나가는» 호출자 전용이다.
   ★★왜 opts.noHistory ★하나로는 안 되나(실측 2026-10-06) — 그 플래그는 ★입구 «안»의 push-before 만 끈다.
     ★래퍼의 «끝 표본»은 ★그대로 쌓인다 ⇒ 문2 가 ★이력 한 칸을 남겨 ⌘Z 가 ★두 번이 된다.
     ⇒ ★두 문 꼴은 ★«Raw ＋ noHistory» ★둘을 같이 써야 «이력 0칸»이 된다.
   ⚠️그리드의 `grdMoveLineToCell`(prop-grid.js)은 ★아직 Raw 를 안 쓴다 ⇒ 실앱에서 ⌘Z 가 두 번이고
     ★중간이 «줄이 어느 칸에도 없는» 반쪽이다(실측). ★그건 ★별건으로 올렸다 — ⛔이 파일 몫이 아니다. */
window.updateSpeechBubbleBlockRaw = updateSpeechBubbleBlock;
window.updateLabelGroupBlock  = updateLabelGroupBlock;
window.updateShapeBlock       = updateShapeBlock;
window.updateIconTextBlock    = updateIconTextBlock;
window.itbApplyImgSrc         = _itbApplyImgSrc;   // ★113 B-2 — block-drag.js 사진 올리기 길이 «부를 때» 읽는다
window.SHAPE_DEFS             = SHAPE_DEFS; // updateShapeBlock 에서 shapeType swap 시 참조


/* ── 블록 컨텍스트 메뉴 ── */
(function initBlockContextMenu() {
  const menu = document.getElementById('block-context-menu');
  if (!menu) return;

  /* ★1020t2d2 「스타일 복사 / 스타일 붙여넣기」 — 텍스트 블럭에서만 보인다(보임 판정 = openMenu · 동작 = js/props/text-style-copy.js).
     ⛔index.html 정적 마크업이 아니라 여기서 만든다(그 파일은 같은 레인 다른 단위가 고치는 중) — 꼴은 이웃 .bcm-item 그대로.
     자리 = 「바로 아래에 여백 넣기」 다음(블럭 하나를 향한 일끼리). */
  (function _ensureStyleCopyItems() {
    if (document.getElementById('bcm-style-copy')) return;
    const mk = (id, svgInner, label) => {
      const it = document.createElement('div');
      it.className = 'bcm-item'; it.id = id; it.style.display = 'none';
      it.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">${svgInner}</svg>${label}`;
      return it;
    };
    const copyIt  = mk('bcm-style-copy',  '<path d="M3 2.5h6M6 2.5v7"/><path d="M8.5 9.5h2.5M8.5 7.5h2.5"/>', 'Copy style (⌥⌘C)');
    const pasteIt = mk('bcm-style-paste', '<path d="M3 2.5h6M6 2.5v7"/><path d="M8 8.5l1.5 1.5 2-2.5"/>', 'Paste style (⌥⌘V)');
    const anchor = document.getElementById('bcm-insert-gap');
    if (anchor && anchor.parentElement === menu) { anchor.after(copyIt); copyIt.after(pasteIt); }
    else { menu.prepend(pasteIt); menu.prepend(copyIt); }
    /* #251 T2-15510-23(지디 판) — 새 그리드 칸 우클릭 «체크 배경으로 두기» · 보이기·글 = openMenu · 누름 = 아래 배선 */
    /* #251b(지디 판) — 칸 범위 «칸 복사»(#278 머리띠 «복사» 와 가름 · 지디 261217) · 차례 = 메뉴 복사 줄 맨 앞(Sheets) */
    copyIt.before(mk('bcm-fg-cell-copy', '<rect x="4" y="4" width="7" height="7" rx="1"/><path d="M8 4V2.5a1 1 0 0 0-1-1H2.5a1 1 0 0 0-1 1V7a1 1 0 0 0 1 1H4"/>', 'Copy cell'));   // «스타일 복사» 보다 위(Sheets 복사 맨 앞)
    pasteIt.after(mk('bcm-fg-cell-checker', '<rect x="1.5" y="1.5" width="9" height="9" rx="1"/><path d="M1.5 6h9M6 1.5v9"/>', 'Set as checker background'));
  })();

  let _targetBlock = null;
  let _targetFgCells = null; // #251 새 그리드 칸 우클릭: 체크 배경 대상 칸들
  let _targetCell = null; // #5-b: 우클릭한 테이블 바디셀 (병합/해제 대상)
  let _targetHead = null; // 0.9.14 표 6단계: 고른 헤더 칸 위 우클릭이면 그 표 블럭
  let _targetGridAddr = null; // 그리드 블록: 우클릭한 셀 {r,c,li} — li는 «기존 이미지 줄»이 있을 때만 숫자
  let _targetCmpAddr = null;  // 비교 블록: 우클릭한 «행 셀» {colIdx,rowIdx} — 헤더·여백이면 null
  let _targetLnAddr = null;   // ★1020t2i1 line-host 주인(카드): 우클릭한 줄 {r,c,li|null} — 판정 = window.lnCtxAddAddr
  let _targetGridMerge = null; // ★t2-04 그리드: 우클릭 때 판정한 병합/해제 {kind,…}
  let _targetGridBand = null; // ★GRID-RIGHTCLICK-DELETE-ROW-COL-01 ⓐ 그리드: 우클릭한 행/열 머리띠 {axis, i}
  let _targetTblBand = null;  // 308 표: 우클릭한(또는 고른) 머리띠 {axis, i} — 넣기 두 항목
  let _targetGridNest = null; // ★t6-04㉡ 그리드: 우클릭한 자리를 품은 «나란히 두 칸» 줄 {r,c,li} — 칸의 바깥 줄만(중첩 안 중첩은 null)

  // 메뉴 닫기
  function closeMenu() {
    menu.style.display = 'none';
    _targetBlock = null;
    _targetCell = null;
    _targetHead = null;
    _targetGridAddr = null;
    _targetGridBand = null;
    _targetTblBand = null;
    _targetCmpAddr = null;
    _targetLnAddr = null;
    _targetGridNest = null;
  }

  /* 비교 블록 우클릭 → 「어느 ★행 셀인가」. 헤더(.cmp-hd)·카드 여백·캡션이면 null.
     ★_gridCellAddrAt 과 ★같은 꼴이다 — 베낀 것이고 발명이 아니다:
       ⑴ elementsFromPoint(★복수) 먼저. 선택된 블럭 위엔 «블록 바깥» 요소가 pointer-events:auto 로
          덮일 수 있다(#ss-handles-overlay 소속). 단수는 그걸 집어 와 block.contains 가 false 가 된다.
          ★실측(5f177748): 지금 cmp 엔 거터·손잡이가 없어 ★단수로도 닿는다. ⛔그래도 복수를 쓴다 —
          cmp 에 오버레이가 붙는 날 그리드가 2026-09-20 에 겪은 「항목이 조용히 사라진다」가 똑같이 난다.
       ⑵ ⛔DOM 순서 역산 금지 — renderComparison 이 심은 data-col-idx / data-row-idx 가 ★정본이다.
     ★헤더를 ★일부러 뺀다: 렌더러가 .cmp-hd 엔 data-row-idx 를 ★안 심고(comparison-block.js:202·192),
       모델에도 그 자리가 ★없다(col.title 은 문자열뿐) ⇒ 「이미지로」가 뜻이 없다. 검사 R5 가 이걸 잠근다. */
  /* ★1012t1D3 — 본체를 js/blocks/comparison-block.js `cmpCellAddrAt` 로 «올렸다»(클릭 2단 선택·더블클릭 편집도 같은 판정을 쓴다 · 사본 금지).
     위 머리말(복수 elementsFromPoint · data-* 정본 · 헤더 제외)과 아래 «기하 폴백 없음»의 까닭은 그 함수에 그대로 산다.
     ⚠️선례와 ★다른 한 칸 — 그리드엔 ★기하 폴백(gridPickCellByPoint)이 있고 ★여기엔 ★없다:
         · 칸 밖(카드 여백·그림자 여유) → null ⇒ 셋 다 숨음(검사 R7).
         · 선택 안 된 프레임 안 → 이벤트가 cmp 블럭에 ★닿지도 않아 openMenu 가 ★프레임을 block 으로 받는다 ⇒ 셋 다 숨음.
       ⇒ ★「프레임 안 cmp 는 드릴인해야 쓴다」가 ★지금의 한계다(지디에게 이름으로 올렸다). */
  function _cmpCellAddrAt(e, block) {
    return window.cmpCellAddrAt?.(e, block) ?? null;
  }
  /* 비교 주소 → 그 행(모델). 없으면 null.
     ⛔import 가 아니라 ★`window` 로 간다 — ★js/blocks/line-host.js:575 · grid-block.js:78 과 ★같은 관용구다
       (comparison-block.js 는 drag-drop.js 를 들여오므로 여기서 import 하면 순환이 된다). */
  function _cmpRowAt(block, addr) {
    try { return window.getComparisonCols?.(block.dataset)?.[addr.colIdx]?.rows?.[addr.rowIdx] || null; }
    catch (_) { return null; }
  }
  /* 비교 행 하나를 고쳐 쓴다 — ★패널과 ★같은 길(getComparisonCols → 고침 → setComparisonCols →
     renderComparison → pushHistory/scheduleAutoSave). prop-comparison.js 의 `commit()` 이 push-after 라
     ★여기도 push-after 다(⛔규약을 여기서 바꾸지 않는다 — 그건 «이음매를 옮기는 것»이다). */
  function _cmpPatchRow(block, addr, mutate) {
    const cols = window.getComparisonCols?.(block.dataset);
    const row = cols?.[addr.colIdx]?.rows?.[addr.rowIdx];
    if (!row) return false;
    mutate(row);
    window.setComparisonCols?.(block, cols);
    try { window.renderComparison?.(block); } catch (_) { return false; }
    window.pushHistory?.(); window.scheduleAutoSave?.();
    if (block.classList.contains('selected')) { try { window.showComparisonProperties?.(block); } catch (_) {} }
    return true;
  }

  /* 그리드 블록 우클릭 → 「어느 셀인가」(및 그 셀에 이미 이미지 줄이 있는가).
     ⛔DOM 순서 역산 금지 — renderGridBlock 이 심은 data-r/data-c/data-line 이 정본이다
       (grid-block.js _gridEditable/block-drag.js 와 같은 규약). */
  function _gridCellAddrAt(e, block) {
    if (!block.classList.contains('grid-block')) return null;
    /* ★elementFromPoint(단수) → elementsFromPoint(복수) — 선택된 그리드 위엔 «블록 바깥» 요소가
       pointer-events:auto 로 덮여 있다(거터 .grd-gutter z-index:97 · 이미지 코너핸들
       .grd-img-overlay-handle — 둘 다 #ss-handles-overlay 소속). 단수는 그걸 집어 오고
       block.contains 가 false 라 e.target 으로 폴백했는데, 거터 위 우클릭은 e.target 도
       블록이 아니다 ⇒ 칸을 못 찾고 「이미지 추가」 항목이 조용히 사라졌다(2026-09-20). */
    let node = null;
    if (typeof document.elementsFromPoint === 'function') {
      const stack = document.elementsFromPoint(e.clientX, e.clientY) || [];
      for (const el of stack) { if (block.contains(el)) { node = el; break; } }
    }
    if (!node) {
      const atPoint = document.elementFromPoint(e.clientX, e.clientY);
      node = (atPoint && block.contains(atPoint)) ? atPoint : e.target;
    }
    /* ★1109t1A2 — 중첩 열 안 줄(data-npath)이 먼저: closest('[data-line]') 는 품은 duo 줄을 집어 «바깥 칸»에 넣었다.
       afterLi = 그 duo 줄 — 다른 항목(나란히 두 칸 등)은 옛 값 그대로 받는다. 깊이 1만. */
    const nEl = node && node.closest ? node.closest('[data-npath]') : null;
    if (nEl && block.contains(nEl) && !nEl.dataset.npath.includes('/')) {
      const root = Number(nEl.dataset.nroot);
      const r = Number(nEl.dataset.r), c = Number(nEl.dataset.c);
      /* ★HBQA-TWOCELL-INNER — 누른 중첩 줄이 그림이면 img = true(바깥 «그림 줄 = li»와 같은 갈림 · 교체/삭제). */
      const [ci, ni] = nEl.dataset.npath.split('.').map(Number);
      let img = false;
      try { img = getGridModel(block).cells?.[r]?.[c]?.lines?.[root]?.cols?.[ci]?.lines?.[ni]?.type === 'image'; } catch (_) {}
      return { r, c, li: null, afterLi: root, nest: { root, np: nEl.dataset.npath, img } };
    }
    const lineEl = node && node.closest ? node.closest('[data-line]') : null;
    const cellEl = node && node.closest ? node.closest('.grd-cell') : null;
    let r, c;
    if (lineEl && block.contains(lineEl)) {
      r = Number(lineEl.dataset.r); c = Number(lineEl.dataset.c);
    } else if (cellEl && block.contains(cellEl)) {
      r = Number(cellEl.dataset.r); c = Number(cellEl.dataset.c);
    } else {
      /* ★기하 폴백 — 칸 «밖»(블록 padding·gap)이거나, 선택 안 된 프레임 안의 그리드처럼
         pointer-events:none 이라 elementsFromPoint 가 자식을 «반환조차 안 하는» 경우.
         ⛔선택 상태는 안 건드린다(T-058 첫클릭=블럭 규약). 근거는 grid-block.js pickCellByRects. */
      const geo = window.gridPickCellByPoint?.(block, e.clientX, e.clientY);
      if (!geo) return null;
      r = geo.r; c = geo.c;
    }
    if (!Number.isInteger(r) || !Number.isInteger(c)) return null;
    /* ★표적은 «누른 줄»이다 (T-168, 2026-09-24 화면 실측).
       무엇이 있었나 — 여기가 「누른 줄이 그림이면 그 줄, 아니면 «그 칸의 첫 그림 줄»」로 정했다.
       그 «아니면» 가지가 «안 누른 줄»을 집어 왔다: 칸에 [글자, 그림]이 있을 때 글자 줄을 누르면
       딱지가 「이미지 교체」로 뜨고, 고르면 아무 말 없이 «그 다른 그림»이 바뀌었다.
       ⛔거절 안내(grid-block.js 「patchCell: none of … is read by the renderer」)는 이 길에서
         «닿지 않는다» — li 가 늘 그림 줄을 가리키니 커밋이 통과한다. 붉은 안내는 안 뜬다.
       ⇒ 가르는 축은 «칸에 그림 줄이 있나»가 아니라 «누른 줄이 그림이냐»다.
         · 그림 줄을 눌렀다        → li = 그 줄        (「이미지 교체」 · 「이미지 삭제」)
         · 그림 아닌 줄을 눌렀다   → li = null,
                                    afterLi = 그 줄    (「이미지 추가」 · 그 줄 «다음»에 새 줄)
         · 줄을 안 눌렀다(칸 여백·거터·기하 폴백) → 예전 그대로: 첫 그림 줄, 없으면 append.
           ⛔이 마지막 가지는 «안 건드린다» — 아무 줄도 안 가리킨 클릭이라 「엉뚱한 줄」이 없다. */
    let li = null;
    let afterLi = null;
    try {
      const lines = getGridModel(block).cells?.[r]?.[c]?.lines;
      if (Array.isArray(lines)) {
        const clickedLi = lineEl ? Number(lineEl.dataset.line) : NaN;
        const onALine = Number.isInteger(clickedLi) && !!lines[clickedLi];
        if (onALine) {
          if (lines[clickedLi].type === 'image') li = clickedLi;
          else afterLi = clickedLi;
        } else {
          li = lines.findIndex(l => l && l.type === 'image');
          if (li < 0) li = null;
        }
      }
    } catch (_) {}
    return { r, c, li, afterLi };
  }

  // 메뉴 열기
  function openMenu(e, block) {
    e.preventDefault();
    e.stopPropagation();
    /* #356 — 끌어 고른 칸 범위 안 자리 우클릭(맞은 것 = 그리드 호스트·칸 속 글) = 그 칸 메뉴(범위 통째 · #251 갈래) */
    const _pk = window.frameGridPickAt?.(e.clientX, e.clientY);
    if (_pk && block !== _pk && (block === _pk.parentElement || _pk.contains(block))) block = _pk;
    _targetBlock = block;

    // 폴더 목록 채우기
    const folderSel = document.getElementById('bcm-folder-select');
    if (folderSel) {
      const templates = window.loadTemplatesPublic?.() || [];
      const folders = window.listTemplateFolders?.(templates, '블록') || [];
      if (!folders.includes('블록')) folders.unshift('블록');
      folderSel.innerHTML = folders.map(f => `<option value="${f}">${f}</option>`).join('') + '<option value="__new__">새 폴더...</option>';
    }

    /* ★U16①(2026-10-05 숨김 → 2026-10-06 풀림 · lane-drag) — 「블록 템플릿으로 저장」을 프레임에서도 보인다.
       숨겼던 까닭: 프레임 저장 → insertTemplate 왕복에서 넣은 프레임이 bindFrameDropZone 을 못 받아 클릭해도 안 골라지고 id 가 원본과 겹쳤다.
       고침 — 증거 커밋 3f832141: block 갈래가 넣는 블록과 안의 [id] 를 새로 주고 section 갈래와 같은 묶기 도우미(_bindInsertedTree)를 탄다.
       (실앱 왕복 = 프레임 저장 → 넣기 → 클릭·끌기: reports/lane-drag 실앱 표.) */
    /* #251 — 칸 체크 배경 줄: 칸일 때만 · 대상 = 우클릭한 칸이 고른 칸 범위(.fg-cell-selected) 안이면 그 칸들 · 밖이면 그 칸 하나(Sheets 꼴 · 고름도 그 칸 = block-drag 칸 contextmenu)
       글 = 대상 모두 켜졌으면 «체크 배경 끄기» · 켬/끔 몸 = frame-grid.js frameGridSetChecker(패널 #280 과 같음) */
    const fgCk = document.getElementById('bcm-fg-cell-checker');
    /* #251b(지디 판) — 칸 «속 블럭» 우클릭도: 그 칸이 보이는 범위 안이면 대상 = 범위(메뉴 칸 줄 전부) · 범위 밖 속 블럭 = 칸 줄 0(블럭 메뉴 그대로) */
    const _fgK = window.isFrameGridCell?.(block) ? block : block.closest?.('.fg-cell-selected');
    _targetFgCells = !_fgK ? null : _fgK.classList.contains('fg-cell-selected') ? [..._fgK.parentElement.querySelectorAll(':scope > .fg-cell-selected')] : [_fgK];
    { const fgCp = document.getElementById('bcm-fg-cell-copy'); if (fgCp) fgCp.style.display = _targetFgCells ? '' : 'none'; }
    if (fgCk) {
      fgCk.style.display = _targetFgCells ? '' : 'none';
      if (_targetFgCells) fgCk.lastChild.textContent = _targetFgCells.every((k) => k.dataset.bgImgEmpty === '1') ? 'Turn off checker background' : 'Set as checker background';
    }
    const saveTplItem = document.getElementById('bcm-save-template');
    /* #199(T1-15360-5-2) — 새 그리드·프레임은 «블록 템플릿으로 저장» 줄 뺌(패널 77d48eb8e 와 같은 판 · «컴포넌트로 저장» 남김) · 글 프레임(data-text-frame)은 글 블럭 몫이라 그대로 보임 */
    const _noTpl = block?.dataset?.gridCell === 'true' || (block?.classList?.contains('frame-block') && block.dataset.textFrame !== 'true' && !isShapeFrame(block));   // 도형 감싸개 = 도형 몸 우클릭과 같게(네갭 nit)
    if (saveTplItem) saveTplItem.style.display = _noTpl ? 'none' : '';   // 그리드 칸 하나는 템플릿 단위가 아니다(호스트 없는 낡은 칸 · P2a L14)

    /* ★U17② 「바로 아래에 여백 넣기 (G)」 — 블럭·프레임 모두. 자리 = _gapAnchorOf(누른 그것).
       ⛔자유배치 프레임 «안»에선 안 보인다 — 거기 흐름 갭은 좌표 자식들과 겹쳐 y=0 에 선다.
         G 키도 자유배치 프레임 안엔 갭을 안 넣는다(block-factory.js addGapBlock 의 freeLayout 스킵). */
    const gapItem = document.getElementById('bcm-insert-gap');
    if (gapItem) {
      const unit = _gapAnchorOf(block);
      gapItem.style.display = (unit && unit.parentElement?.dataset?.freeLayout !== 'true') ? 'flex' : 'none';
    }

    /* ★1020t2d2 스타일 복사/붙여넣기 — 텍스트 블럭(곡선 제외 · 판정 = isStyleCopyTextBlock 한 자리)에서만.
       붙여넣기는 담아 둔 스타일이 없으면 «흐리게» 보인다(맥 메뉴 관례 — 있는데 못 누름). */
    {
      const isTs = !!window.isStyleCopyTextBlock?.(block);
      const cp = document.getElementById('bcm-style-copy');
      const ps = document.getElementById('bcm-style-paste');
      if (cp) cp.style.display = isTs ? 'flex' : 'none';
      if (ps) {
        ps.style.display = isTs ? 'flex' : 'none';
        const has = !!window.hasTextStyleClipboard?.();
        ps.setAttribute('aria-disabled', has ? 'false' : 'true');
        ps.style.opacity = has ? '' : '0.4';
        ps.style.cursor = has ? '' : 'default';
      }
    }

    // 에셋 블록일 때만 "스크래치로 보내기" 노출
    const sendItem = document.getElementById('bcm-send-to-scratch');
    if (sendItem) {
      const isAsset = block.classList.contains('asset-block');
      const hasImg = !!(block.querySelector('.asset-img')?.src || block.dataset?.imgSrc);
      sendItem.style.display = (isAsset && hasImg) ? 'flex' : 'none';
    }

    // C2 — 이미지가 든 에셋(영상 대기 제외)이 섹션 안에 있을 때만 「이 섹션 배경으로」
    const toBgItem = document.getElementById('bcm-asset-to-secbg');
    if (toBgItem) {
      const isAsset = block.classList.contains('asset-block');
      const hasImg = !!(block.dataset?.imgSrc || block.querySelector('.asset-img')?.src);
      toBgItem.style.display = (isAsset && hasImg && block.dataset.assetType !== 'video-pending' && block.closest('.section-block')) ? 'flex' : 'none';
    }

    // STICKERUX(3): 아이콘 블록(.icon-block)일 때만 "스티커로 변환" 노출
    const iconStickerItem = document.getElementById('bcm-icon-to-sticker');
    if (iconStickerItem) {
      const isIcon = block.classList.contains('icon-block');
      iconStickerItem.style.display = isIcon ? 'flex' : 'none';
    }

    // 331행 모양 바꾸기(꼭짓점 편집) — 에셋·사각형 도형만(판정 = shape-quad.js shapeQuadTarget 한 자리)
    const shapeEditItem = document.getElementById('bcm-shape-edit');
    if (shapeEditItem) {
      shapeEditItem.style.display = window.shapeQuadTarget?.(block) ? 'flex' : 'none';   // #340(현빈) 돌린 몸도 산 줄
    }

    // #5-b: 테이블 바디셀 우클릭 → 셀 병합(사각 선택 2개+) / 병합 해제(병합셀 위)
    _targetCell = block.classList.contains('table-block')
      ? (e.target.closest && e.target.closest('.tb-table tbody td'))
      : null;
    /* ★t2-04 그리드 셀 병합 — 같은 두 항목을 그리드 갈래로도 쓴다(범위 2칸+ = 병합 · 합친 칸 위 = 해제). 판정은 ⌘M 과 같은 문(grdMergeAction). */
    _targetGridMerge = block.classList.contains('grid-block') ? (window.grdMergeAction?.(block, _gridCellAddrAt(e, block)) || null) : null;
    // 0.9.14 표 6단계 — 고른 헤더 칸 위 우클릭 = 헤더 합치기/풀기(같은 문 tblHeaderMergeToggle)
    const _th = block.classList.contains('table-block') ? e.target.closest?.('.tb-table > thead th.cell-selected') : null;
    _targetHead = _th ? block : null;
    const _hSel = _th ? block.querySelectorAll('.tb-table > thead th.cell-selected').length : 0;
    const cellMergeItem = document.getElementById('bcm-cell-merge');
    if (cellMergeItem) {
      const tb = _targetCell && _targetCell.closest('tbody');
      const selCount = tb ? tb.querySelectorAll('td.cell-selected').length : 0;
      cellMergeItem.style.display = ((_targetCell && selCount >= 2) || _targetGridMerge?.kind === 'merge' || _hSel >= 2) ? 'flex' : 'none';
    }
    // 0.9.14 표 5단계 — 고른 본문 칸 위 우클릭 = «칸 그림 넣기»(table-cell-img.js)
    const cellImgItem = document.getElementById('bcm-cell-img');
    if (cellImgItem) cellImgItem.style.display = (_targetCell && _targetCell.classList.contains('cell-selected') && _targetCell.closest('tr')?.dataset.rowImg !== 'true') ? 'flex' : 'none';
    const cellUnmergeItem = document.getElementById('bcm-cell-unmerge');
    if (cellUnmergeItem) {
      const merged = !!_targetCell && (
        (parseInt(_targetCell.getAttribute('rowspan') || '1', 10) || 1) > 1 ||
        (parseInt(_targetCell.getAttribute('colspan') || '1', 10) || 1) > 1
      );
      cellUnmergeItem.style.display = (merged || _targetGridMerge?.kind === 'unmerge' || (_hSel === 1 && _th.colSpan > 1)) ? 'flex' : 'none';
    }

    // 이미지 메모(2026-09-30) — 에셋 블럭에서만. 메모가 있으면 「고치기」 + 「지우기」.
    const memoItem = document.getElementById('bcm-img-memo');
    const memoDelItem = document.getElementById('bcm-img-memo-del');
    const isMemoHost = isImageMemoHost(block);
    const hasMemo = isMemoHost && !!getImageMemo(block);
    if (memoItem) {
      memoItem.style.display = isMemoHost ? 'flex' : 'none';
      const lbl = document.getElementById('bcm-img-memo-label');
      if (lbl) lbl.textContent = hasMemo ? 'Edit memo' : 'Add image memo';
    }
    if (memoDelItem) memoDelItem.style.display = hasMemo ? 'flex' : 'none';

    // 섹션 분리(D1) — 누른 블럭이 합쳐 넣은 상자 안일 때만
    const splitItem = document.getElementById('bcm-section-split');
    if (splitItem) splitItem.style.display = block.closest('.section-merged-part') ? 'flex' : 'none';

    /* ★GRID-RIGHTCLICK-DELETE-ROW-COL-01 ⓐ(현빈 0.9.10) — 행/열 머리띠(.grd-headband · overlay-handles.js) 우클릭 → 「행 N 삭제」·「열 X 삭제」.
         머리띠는 오버레이 자식이라 블럭 메뉴로 넘어올 때 e.target 이 그 머리띠다(_wireGutterContextMenu).
         마지막 한 행/열이면 흐리게(맥 메뉴 관례 — 위 스타일 붙여넣기와 같은 꼴) · 누르면 이유를 말한다(grdDeleteBand). */
    {
      const band = block.classList.contains('grid-block') ? e.target?.closest?.('.grd-headband') : null;
      _targetGridBand = band ? { axis: band.dataset.axis, i: Number(band.dataset.i) } : null;
      const it = document.getElementById('bcm-grid-band-del');
      if (it) {
        it.style.display = _targetGridBand ? 'flex' : 'none';
        if (_targetGridBand) {
          const row = _targetGridBand.axis === 'row';
          const m = window.getGridModel?.(block);
          const last = !m || (row ? m.rows.length : m.cols.length) <= 1;
          const lbl = document.getElementById('bcm-grid-band-del-label');
          if (lbl) lbl.textContent = row ? `Delete row ${window.gridRowLabel?.(_targetGridBand.i)}` : `Delete column ${window.gridColLabel?.(_targetGridBand.i)}`;
          it.setAttribute('aria-disabled', last ? 'true' : 'false');
          it.style.opacity = last ? '0.4' : '';
          it.style.cursor = last ? 'default' : '';
        }
      }
    }
    /* 308 TABLE-INSERT-COL-MIDDLE-01 — 표 머리띠 우클릭(table-handles 가 그 띠를 고르고 이 메뉴를 연다) 또는 띠 고른 채 블럭 우클릭 → 넣기 두 항목.
         자리·이력·상한 거절 = window.tblInsertAxis 한 문(table-handles.js). */
    {
      const tb = block.classList.contains('table-block') ? e.target?.closest?.('.grd-headband[data-tbl-for]') : null;
      _targetTblBand = tb ? { axis: tb.dataset.axis, i: Number(tb.dataset.i) } : (block.classList.contains('table-block') ? (window.tblPickedBand?.(block) || null) : null);
      const col = _targetTblBand?.axis === 'col';
      [['bcm-tbl-ins-before', col ? 'Insert column left' : 'Insert row above'], ['bcm-tbl-ins-after', col ? 'Insert column right' : 'Insert row below']].forEach(([id, t]) => {
        const it = document.getElementById(id);
        if (!it) return;
        it.style.display = _targetTblBand ? 'flex' : 'none';
        const lbl = document.getElementById(id + '-label');
        if (lbl && _targetTblBand) lbl.textContent = t;
      });
    }
    // 그리드 블록 셀 우클릭 → "이미지 추가/교체" (현빈 2026-09-15 요청: 그리드 셀 이미지 지원)
    const gridImgItem = document.getElementById('bcm-grid-img');
    const gridImgLabel = document.getElementById('bcm-grid-img-label');
    const gridImgDelItem = document.getElementById('bcm-grid-img-del');
    _targetGridAddr = block.classList.contains('grid-block') ? _gridCellAddrAt(e, block) : null;
    if (gridImgItem) {
      gridImgItem.style.display = _targetGridAddr ? 'flex' : 'none';
      if (_targetGridAddr && gridImgLabel) {
        gridImgLabel.textContent = _gridImgLineHit(_targetGridAddr) ? 'Replace image' : 'Add image';
      }
    }
    if (gridImgDelItem) {
      /* ★TWOCELL-ROW-DELETE-AND-ALIGN(261110) — 「이미지 삭제」= 그림만 비운다(자리 남김 · 비교 칸과 같은 규약). 이미 빈 자리면 할 일이 없다 ⇒ 안 띄운다
         (전엔 빈 사진에서 눌러도 아무 일 없었다 — 자리째 지우기는 ⌫·패널 [줄 삭제]). */
      gridImgDelItem.style.display = _gridImgLineHit(_targetGridAddr) && _gridImgLineHasSrc(block, _targetGridAddr) ? 'flex' : 'none';
    }
    /* ★「나란히 두 칸으로 나누기」(T-221) — 그리드 칸에서만 보인다.
       ★「이미지 추가」와 «같은 판정»을 쓴다(`_targetGridAddr` 하나) — 두 벌로 가르면 한쪽만 늙는다. */
    const gridNestedItem = document.getElementById('bcm-grid-nested');
    if (gridNestedItem) {
      gridNestedItem.style.display = _targetGridAddr ? 'flex' : 'none';
    }
    /* ★t6-04㉡ 「칸 사이 간격…」 — 우클릭한 점이 «나란히 두 칸» 줄(.grd-nested[data-line] · 그 칸의 바깥 줄) 안일 때만.
       ★DOM 이 주소를 들고 있다(렌더러가 data-r/c/line 을 찍는다 · overlay-handles.js _gridNestedLines 와 같은 판정). */
    _targetGridNest = null;
    if (_targetGridAddr) {
      const nest = e.target?.closest?.('.grd-nested[data-line]');
      const cell = nest?.closest('.grd-cell');
      if (nest && cell && block.contains(nest) && nest.dataset.r === cell.dataset.r && nest.dataset.c === cell.dataset.c) {
        _targetGridNest = { r: Number(nest.dataset.r), c: Number(nest.dataset.c), li: Number(nest.dataset.line) };
      }
    }
    const gridNestGapItem = document.getElementById('bcm-grid-nested-gap');
    if (gridNestGapItem) gridNestGapItem.style.display = _targetGridNest ? 'flex' : 'none';
    /* 원형 이미지 — 같은 판정. 누른 자리가 «이미지 줄»이면 그 줄의 모양을 바꾸는 손잡이가 된다(패널엔 두지 않는다 —
       prop-grid.js _grdImageSectionHtml 의 ⛔주석: 2026-09-25 현빈 결정으로 그 절의 단추는 하나뿐). */
    const gridImgCircleItem = document.getElementById('bcm-grid-img-circle');
    if (gridImgCircleItem) {
      gridImgCircleItem.style.display = _targetGridAddr ? 'flex' : 'none';
      const lbl = document.getElementById('bcm-grid-img-circle-label');
      const ln = _targetGridAddr ? _gridLineAt(block, _targetGridAddr) : null;
      if (lbl) lbl.textContent = ln?.type === 'image' ? (ln.imgShape === 'circle' ? 'Make square' : 'Make circle') : 'Add circle image';
    }

    /* ★비교 셀의 «칸 종류» (현빈 2026-10-08) — 그리드가 `_targetGridAddr` 하나로 네 항목을 가르는 ★그 꼴.
       ★판정은 `_targetCmpAddr` ★하나다. 갈래는 «누른 행이 그림이냐»로 가른다(그리드 T-168 과 같은 축):
         · 글자 행을 눌렀다 → 「칸 그림 넣기」만(옛 「이미지 칸으로」 · QA 261125 M⑵)        (빈 슬롯으로 바꾼다 · ⛔파일창 안 열린다)
         · 그림 행을 눌렀다 → 「칸 그림 빼기」(옛 「텍스트 칸으로」) ＋ 그림이 ★있으면 「이미지 삭제」
       ⛔헤더·카드 여백에선 `_cmpCellAddrAt` 이 null 이라 ★셋 다 숨는다(검사 R5·R7). */
    _targetCmpAddr = block.classList.contains('comparison-block') ? _cmpCellAddrAt(e, block) : null;
    /* 425행(지디 (가)) — 칸 위 우클릭 = 그 칸을 고른 뒤 칸 메뉴(그냥 클릭 «한 칸» 길과 같게: 블럭 고름 · cmpExtendSel 한 칸 · 패널 = 칸).
       이미 고른 칸 안이면 고름 무변(여럿 그대로) · 칸 밖(머리·여백)은 _targetCmpAddr null = 블럭 메뉴. */
    if (_targetCmpAddr && !(window.cmpGetSelCells?.(block) || []).some(c => c.colIdx === _targetCmpAddr.colIdx && c.rowIdx === _targetCmpAddr.rowIdx)) {
      const _sec = block.closest('.section-block');
      window.deselectAll?.(); block.classList.add('selected'); if (_sec) window.syncSection?.(_sec); window.highlightBlock?.(block, block._layerItem);
      window.cmpSetSelCells?.(block, []); window.cmpExtendSel?.(block, _targetCmpAddr, 'toggle');
      window.showComparisonProperties?.(block);
    } else if (!_targetCmpAddr && block.classList.contains('comparison-block') && (window.cmpGetSelCells?.(block) || []).length) {
      /* #444 — 칸 고른 채 칸 밖(모서리·머리띠) 우클릭 = 블럭 메뉴 → 블럭 고름으로(칸 고름·표식 걷음 = 그냥 클릭과 같은 deselectAll 길) */
      const _sec = block.closest('.section-block');
      window.deselectAll?.(); block.classList.add('selected'); if (_sec) window.syncSection?.(_sec); window.highlightBlock?.(block, block._layerItem);
      window.showComparisonProperties?.(block);
    }
    {
      const cmpRow = _targetCmpAddr ? _cmpRowAt(block, _targetCmpAddr) : null;
      const isImg = !!cmpRow && cmpRow.type === 'image';
      const hasSrc = isImg && !!String(cmpRow.imgSrc || '');
      const imgItem = document.getElementById('bcm-cmp-img');
      const textItem = document.getElementById('bcm-cmp-text');
      const delItem = document.getElementById('bcm-cmp-img-del');
      const replItem = document.getElementById('bcm-cmp-img-replace');   // ★1012t1D3 — 그림이 «든» 칸에서만(그리드 「이미지 교체」와 같은 자리)
      if (imgItem)  imgItem.style.display  = (cmpRow && !isImg) ? 'flex' : 'none';
      if (replItem) replItem.style.display = hasSrc ? 'flex' : 'none';
      if (textItem) textItem.style.display = isImg ? 'flex' : 'none';
      if (delItem)  delItem.style.display  = hasSrc ? 'flex' : 'none';
    }

    /* ★1020t2i1 카드 «아래에 줄 추가 (T)» — 판정은 line-host.js lnCtxAddAddr ★하나(2단 선택의 lnClickAddr 를 그대로 쓴다).
       ⛔기존 항목은 안 건드린다(표시 조건 하나를 더할 뿐). 그룹 프레임이 대상이면 lnCtxAddAddr 가 null 이라 숨는다.
       ★1012t1G1 — 말풍선·그리드도 같은 항목·같은 판정 문(lnCtxAddAddr 가 그리드는 prop-grid.js grdCtxAddAddr 로 넘긴다). */
    _targetLnAddr = window.lnCtxAddAddr?.(block, e) || null;
    { const lnAddItem = document.getElementById('bcm-ln-add'); if (lnAddItem) lnAddItem.style.display = _targetLnAddr ? 'flex' : 'none'; }

    /* #251b(지디 261217) — 범위 보이는 채 범위 안 칸·속 블럭 우클릭 = 한 메뉴 한 대상: 칸 줄(bcm-fg-cell-* · bcm-cell-*)만 · 블럭 줄 숨김 */
    if (_fgK?.classList.contains('fg-cell-selected')) menu.querySelectorAll(':scope > .bcm-item').forEach((it) => { if (!/^bcm-(fg-)?cell-/.test(it.id)) it.style.display = 'none'; });

    // 보일 항목이 하나도 없으면 빈 상자를 띄우지 않는다(자유배치 프레임 안 프레임 = 저장·갭 둘 다 숨김)
    if (![...menu.querySelectorAll(':scope > .bcm-item')].some(it => it.style.display !== 'none')) { closeMenu(); return; }

    const x = Math.min(e.clientX, window.innerWidth  - menu.offsetWidth  - 8);
    const y = Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 8);
    menu.style.left    = x + 'px';
    menu.style.top     = y + 'px';
    menu.style.display = 'block';
  }

  /* 갭이 설 «단위» — G 키의 자리 잡기(drag-utils.js insertAfterSelected 의 ref)와 같은 꼴:
       갭이면 그 자신 · 글자면 글자 프레임 · .row 안이면 그 row · 아니면 그 블럭.
     ⛔.row/글자 프레임은 «누른 것의 그릇(가장 가까운 프레임/섹션 안)» 안의 것만 — 프레임 안 블럭이
       프레임 바깥 row 를 집어 갭이 프레임 밖으로 튀지 않게. */
  function _gapAnchorOf(block) {
    if (!block || block.classList.contains('section-block')) return null;
    if (block.classList.contains('gap-block')) return block;
    const host = block.parentElement?.closest('.frame-block:not([data-text-frame]), .section-inner');
    if (!host) return null;
    const unit = block.closest('.frame-block[data-text-frame]') || block.closest('.row');
    return (unit && unit !== host && host.contains(unit)) ? unit : block;
  }

  /* ★207행 BLOCK-CONVERT ⓐ — 우클릭 «프레임으로 감싸기 ⌥⌘G»: 누른 블럭이 고른 묶음에 없으면 그것 하나만 고른 뒤 같은 함수(⌥⌘G) · 이력 = 그 함수의 push 한 번 */
  document.getElementById('bcm-wrap-frame')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (!block || !block.isConnected || block.classList.contains('section-block')) return;
    if (!block.classList.contains('selected')) {
      window.deselectAll?.();
      block.classList.add('selected');
      block.closest('.section-block')?.classList.add('selected');
    }
    window.wrapSelectedBlocksInFrame?.();
  });

  document.getElementById('bcm-fg-cell-copy')?.addEventListener('click', e => {   // #251b — 칸 범위 복사(⌘C 칸 범위 길 그대로 · 이력 0)
    e.stopPropagation();
    const ks = (_targetFgCells || []).filter((k) => k.isConnected);
    closeMenu();
    if (ks.length) window.frameGridCopyCells?.(ks);
  });
  document.getElementById('bcm-fg-cell-checker')?.addEventListener('click', e => {
    e.stopPropagation();
    const ks = (_targetFgCells || []).filter((k) => k.isConnected);
    closeMenu();
    if (!ks.length) return;
    window.ensureHistoryCheckpoint?.('칸 체크 배경 전');
    const on = window.frameGridSetChecker?.(ks);
    window.pushHistory?.(on ? '칸 체크 배경' : '칸 체크 배경 끄기');
    window.scheduleAutoSave?.();
    const sel = ks.find((k) => k.classList.contains('selected'));   // 패널이 그 칸이면 단추 글·톤 다시
    if (sel) window.showFrameProperties?.(sel);
  });
  document.getElementById('bcm-shape-edit')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (block?.isConnected) window.shapeQuadEnter?.(block);
  });

  document.getElementById('bcm-insert-gap')?.addEventListener('click', e => {
    e.stopPropagation();
    const unit = _gapAnchorOf(_targetBlock);
    closeMenu();
    if (!unit || !unit.isConnected) return;
    /* ★insertGapAfterBlock 은 push-after(넣고 나서 찍기)다. 꼭대기가 라이브와 다르면(push-before 동작 직후)
       ⌘Z 한 번이 «갭 + 그 앞 동작»을 같이 되돌린다 → 넣기 «전» 라이브를 먼저 찍는다(삭제 길 「삭제 전」과 같은 관용구). */
    window.ensureHistoryCheckpoint?.('여백 넣기 전');
    window.insertGapAfterBlock?.(unit);
  });

  /* ★1020t2d2 — 복사 = «누른 그 블럭»에서. 붙여넣기 = 누른 블럭이 골라진 다중선택의 하나면 «골라 둔 텍스트 블럭 전부»,
     아니면 누른 그 블럭 하나(⌥⌘V 와 같은 함수 · 이력도 그쪽이 한 번 찍는다). */
  document.getElementById('bcm-style-copy')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (block && block.isConnected) window.copyTextBlockStyle?.(block);
  });
  document.getElementById('bcm-style-paste')?.addEventListener('click', e => {
    e.stopPropagation();
    if (!window.hasTextStyleClipboard?.()) return;   // 흐린 항목 — 메뉴를 닫지도 않는다
    const block = _targetBlock;
    closeMenu();
    if (!block || !block.isConnected) return;
    window.pasteTextBlockStyle?.(block.classList.contains('selected') ? undefined : [block]);
  });

  // 저장 버튼 → 인라인 이름 입력 표시
  const nameRow     = document.getElementById('bcm-name-row');
  const nameInput   = document.getElementById('bcm-name-input');
  const nameConfirm = document.getElementById('bcm-name-confirm');
  const folderSel   = document.getElementById('bcm-folder-select');
  const bcmFolderNew = document.getElementById('bcm-folder-new');
  const bcmTagsInput = document.getElementById('bcm-tags-input');

  folderSel?.addEventListener('change', e => {
    e.stopPropagation();
    if (bcmFolderNew) bcmFolderNew.style.display = folderSel.value === '__new__' ? 'block' : 'none';
  });

  document.getElementById('bcm-save-template')?.addEventListener('click', e => {
    e.stopPropagation();
    if (!_targetBlock) return closeMenu();
    if (nameRow) { nameRow.style.display = 'flex'; nameInput?.focus(); }
  });

  document.getElementById('bcm-send-to-scratch')?.addEventListener('click', async e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (!block) return;
    const src = block.querySelector('.asset-img')?.src || block.dataset?.imgSrc;
    if (!src) { window.showToast?.('⚠️ 이미지 없음'); return; }
    try {
      await window._scratchAddAndSave?.(src, 40, 40, 400);
      window.showToast?.('📋 스크래치로 보냄');
    } catch (err) {
      window.showToast?.('❌ 실패: ' + (err?.message || err));
    }
  });

  /* C2 — 에셋 이미지를 «그 섹션의 배경»으로 «복사»한다(현빈 2026-10-01: 스크래치 → 에셋 → 배경 경유).
     ★정본은 dataset.bgImg/bgSize/bgPos 이고 칠하기는 applySectionBg(prop-section) 한 곳 — setSectionBgImage 는
       인라인만 쓰고 기록을 안 남겨 안 쓴다. ★배경은 «크기·위치»만 가진다 — 크롭·색보정·그레인 같은 이미지 효과는
       배경에 실리지 않는다(그건 소실이 아니라 배경이라는 그릇의 모양이다 — 토스트로 그 까닭을 말한다). push-after. */
  document.getElementById('bcm-asset-to-secbg')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    const sec = block?.closest('.section-block');
    const src = block?.dataset?.imgSrc || block?.querySelector('.asset-img')?.src;
    if (!sec || !src) { window.showToast?.('⚠️ 넣을 이미지가 없습니다'); return; }
    window.exitSectionBgEditMode?.(sec);
    sec.dataset.bgImg = src;
    delete sec.dataset.bgImgEmpty;
    delete sec.dataset.bgPos;                       // 새 그림 — 이전 그림 기준의 위치는 의미가 없다
    if (!sec.dataset.bgSize) sec.dataset.bgSize = 'cover';
    window.applySectionBg?.(sec);
    window.pushHistory?.('에셋 → 섹션 배경');
    window.scheduleAutoSave?.();
    /* ★섹션 «색»은 안 건드린다 — ★그래도 ★그림이 ★보인다.
       ★★2026-10-10 변경 — ★예전엔 ★applySectionBg 가 ★색 층을 ★그림 «위»에 깔아 ★불투명 색이면 ★그림이
         ★가려졌고, ★그래서 ★여기에 ★«왜 안 보이는지» 안내를 ★붙여 뒀다(2026-10-01).
       ★★이제 ★그 규약이 ★바뀌었다 — ★불투명 색은 ★그림 «아래»로 간다(prop-section.js `_applySectionBg`).
         ⇒ ★★그 안내는 ★거짓이 됐다. ★그래서 ★걷었다. ★`isOpaqueSectionColor` 는 ★이제 ★«판정»에만 쓰인다.
       ⛔되살리지 마라 — 되살리려면 ★그 분기부터 되돌려야 한다(둘은 한 쌍이다). */
    window.showToast?.('섹션 배경으로 넣었어요 — 블럭은 그대로 남습니다. 배경은 크기·위치만 가져서 크롭·색보정 같은 이미지 효과는 배경에 실리지 않아요.');
  });

  // STICKERUX(3): 아이콘 블록 → 스티커 변환(복제 — 원본 .icon-block 유지)
  document.getElementById('bcm-icon-to-sticker')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (!block) return;
    const svg = block.querySelector('svg')?.outerHTML;
    if (!svg || svg.length > 200000) { window.showToast?.('⚠️ 변환할 아이콘 SVG가 없습니다'); return; }
    const iconName  = block.dataset?.iconName || '';
    const size      = parseInt(block.dataset?.size, 10) || 64;
    const iconColor = block.dataset?.iconColor || '';
    // addStickerBlock은 섹션 미선택 시 게이트되므로(STICKERUX(1)),
    // 원본 아이콘블럭을 선택 상태로 만들어 그 섹션을 타겟으로 삼는다(복제 — 원본 유지).
    try { window.selectBlock?.(block.id); } catch (_) {}
    window.addStickerBlock?.({ shape: 'icon', iconName, svg, size, iconColor });
    /* 스티커는 기본 세척(sanitizeIconMarkup)으로 그린다 — 아이콘에 든 글자(라이브러리에서 적용한 것) 등은 빠진다 ⇒ 같은 낱말로 말한다(144 · 261126) */
    const dropped = []; window._sanitizeSvgString?.(svg, { dropped });
    window.showToast?.('스티커로 변환됨' + (window._svgDroppedNote?.(dropped) || ''));
  });

  // 이미지 메모 — 메뉴를 «먼저» 닫고 연다(메뉴 닫기 click 이 입력칸 blur 를 부르지 않게).
  document.getElementById('bcm-img-memo')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (block) openImageMemoEditor(block);
  });
  document.getElementById('bcm-img-memo-del')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    closeMenu();
    if (block) setImageMemo(block, '');
  });

  document.getElementById('bcm-section-split')?.addEventListener('click', e => {
    e.stopPropagation();
    const part = _targetBlock?.closest('.section-merged-part');
    closeMenu();
    if (part) window.splitMergedPart?.(part);
  });

  // #5-b: 셀 병합 / 병합 해제
  document.getElementById('bcm-cell-merge')?.addEventListener('click', e => {
    e.stopPropagation();
    const gm = _targetGridMerge, gb = _targetBlock, hb = _targetHead;
    closeMenu();
    if (gm && gb?.classList.contains('grid-block')) { window.grdMergeToggle?.(gb, null, gm); return; }   // ★t2-04 — 메뉴를 띄울 때 판정한 그대로
    if (hb) { window.tblHeaderMergeToggle?.(hb); return; }   // 0.9.14 표 6단계 — 헤더 칸
    window.mergeSelectedCells?.();
  });
  document.getElementById('bcm-cell-img')?.addEventListener('click', e => {
    e.stopPropagation();
    const b = _targetBlock;
    closeMenu();
    if (b) window.tblCellImgPick?.(b);
  });
  document.getElementById('bcm-cell-unmerge')?.addEventListener('click', e => {
    e.stopPropagation();
    const cell = _targetCell, gm = _targetGridMerge, gb = _targetBlock, hb = _targetHead;
    closeMenu();
    if (gm?.kind === 'unmerge' && gb?.classList.contains('grid-block')) { window.grdMergeToggle?.(gb, null, gm); return; }   // ★t2-04 — 메뉴를 띄울 때 판정한 그대로(해제)
    if (hb) { window.tblHeaderMergeToggle?.(hb); return; }   // 0.9.14 표 6단계 — 헤더 칸 풀기
    window.unmergeCell?.(cell);
  });

  /* 그리드 셀 이미지 추가/교체 — 딱지 «두 갈래»가 여기 한 문에서 갈린다.
   *   · addr.li == null  (딱지 「이미지 추가」) → «빈 이미지 줄»을 넣고 끝. 파일창을 안 연다.
   *   · addr.li != null  (딱지 「이미지 교체」) → 예전 그대로 파일창(FileReader→dataURL).
   * 교체 쪽은 다른 블록의 「이미지 선택...」과 같은 방식을 재사용한다
   * (prop-simple-card.js cvb-card-img-btn · prop-zoom.js · prop-icon-circle.js 선례).
   * ⛔goya-asset:// 외부화는 여기서 하지 않는다 — 그 셋도 안 한다(외부화는 저장 시점의 별도 관심사).
   *
   * ★★「이미지 추가」가 파일창을 안 여는 까닭 (2026-09-26, 현빈)
   *   현빈 「그리드 블럭 우클릭 후 「이미지 추가」를 하면 바로 이미지 추가 UI(파일 선택창)가
   *         뜨는 것이 아니라, 이미지 블럭(체크패턴 있는) 걸 넣어 주는 것이 어때?」
   *   ⇒ 메뉴를 «늘리지 않고» 이 한 문의 동작만 가른다(새 항목 0개).
   *   ★파일창이 «없어진» 게 아니라 «한 클릭 뒤»로 갔다 — 채우는 길은 이미 있다:
   *     빈 슬롯 더블클릭 → 파일 선택(block-drag.js `.grd-img-empty[data-line]` 가지).
   *     ⛔여기서 새 파일 입구를 또 만들지 않는다 — 파일 입구는 «셋»으로 굳었다(우클릭 교체 ·
   *       패널 [이미지 선택…] · 빈 슬롯 더블클릭). 세는 자는 tests/unit/grid-callsite-ssot.test.mjs
   *       「UI 파일 입구 3곳」이다.
   *   ★자리 «높이»를 여기 안 적는다 — 빈 슬롯이 차지하는 높이는 렌더러 한 자리가 이미 정해 뒀다
   *     (grid-block.js `_gridLineHtml` 의 `const ph = h > 0 ? h : 180`). 여기 숫자를 또 적으면
   *     같은 값이 두 곳에 살고, 한쪽만 늙는다. 그래서 lineSpec 에 height 를 «안» 넣는다.
   *   ⛔`opts.trusted` 를 안 넘긴다 — 그 면제가 건드리는 것은 imgSrc «문자열 길이» 캡 하나뿐인데
   *     (grid-block.js `_gridIntake` takeImg) 여기 imgSrc 는 빈 문자열이다. 넘기면 「무엇을
   *     면제받았나」가 거짓으로 적힌다. 줄 수 상한(MAX_CELL_LINES)은 trusted 와 무관하게
   *     grdAddLine 이 커밋 «전»에 재고 LIMIT 토스트까지 띄운다 — 이 길도 그대로 걸린다.
   *   ⛔`afterLi` 규약(T-168)은 안 건드린다 — 누른 줄 «다음»에 들어간다. 줄을 안 누른 클릭
   *     (칸 여백·거터·기하 폴백)이면 null 이라 칸 끝에 붙는다.
   */
  /* ★칸 «안»을 열로 나눈다 (T-221, 2026-09-27) — 현빈 물음 「그리드 블럭에서 중첩이 가능하니?
   *   ★내가 만들려면 어떻게?」의 답. 그리는 코드는 있었는데 «짓는 자리»가 제품에 0건이었다.
   * ★`grdAddLine` 을 쓴다 — 「이미지 추가」와 «같은 길»이다. 상한·거절·토스트·되돌리기가 거기 한 곳에 있다.
   *   ⛔`updateGridBlock` 을 직접 부르지 마라: 그러면 상한 확인과 활성줄 원복이 두 벌이 된다.
   * ⛔빈 `cols` 로 만들지 마라 — 렌더러가 `if (!cols.length) return ''` 라 «아무것도 안 그린다».
   *   두 열에 빈 글자 줄을 하나씩 넣어야 「본문을 입력하세요」가 떠서 만들어진 것이 눈에 보인다.
   * ⚠️깊이·열 상한은 여기서 «안» 센다 — `_gridInspectNested` 가 모델 입구에서 잰다(두 벌 금지). */
  document.getElementById('bcm-grid-nested')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    const addr = _targetGridAddr;
    closeMenu();
    if (!block || !addr) return;
    const res = window.grdAddLine?.(block, { r: addr.r, c: addr.c }, addr.li ?? null, {
      type: GRID_NESTED_LINE_TYPE,   // ★상수를 «들여와» 쓴다 — 소스에 그 토큰 글자가 안 나타난다(S1)
      /* ~~gap: 24~~ ⇒ ★8 (현빈 0927 「깨져 보인다」). 24 는 내가 T-221 에서 «바깥 기본값을 보고»
         박은 수인데, 중첩은 칸을 «반»으로 나누므로 같은 24 가 훨씬 크게 먹는다.
         ★실측: 칸 149px 에서 gap 24 ⇒ 각 열 67px · gap 8 ⇒ 각 열 70.5px.
         ⚠️정직하게 — 이 고침만으로는 «거의 안 낫는다»(3.5px). 진짜 고침은 css/editor-blocks.css 의
           «중첩 안 짧은 안내문»이다. 여기서는 공간을 돌려줄 뿐이다.
         ★t6-04b ⑴ — 수는 grid-block.js GRID_NESTED_GAP.create «한 자리»에서 온다(⛔여기 다시 적지 않는다). */
      gap: GRID_NESTED_GAP.create,
      cols: [{ width: 1, lines: [{ type: 'body', text: '' }] },
             { width: 1, lines: [{ type: 'body', text: '' }] }],
    });
    window.grdToastImgFail?.(res);
  });

  /* ★t6-04㉡ 「칸 사이 간격…」 — 현빈 원문 「📍그리드 블럭 나란히 두칸으로 나누기 줄을 추가할 수 있는데 해당 추가한 줄의 경우,
   *   캔버스에서 추가한 두칸(칼럼)의 간격 조절 가능하게 해줄래?」 · 지디 GO ㈐(우클릭 입력).
   * ★값 = 그 줄의 `line.gap`(모델·그리기 이미 있음 — grid-block.js `_gridNumOr(line.gap, GRID_NESTED_GAP.missing)` · 키 없음 = GRID_NESTED_GAP.missing · t6-04b) · 쓰는 문 = `patchCell{r,c,lineIndex,gap}`
   *   (updateGridBlock — 한 번 고침 = 이력 한 칸 · 패널 다시 그림 · 입구 검증을 건너뛰지 않는다).
   * ★입력 = ⛔prompt() 금지(Electron) ⇒ ★섹션 메모 팝오버 «꼴»을 빌린다(section-memo.js · css/editor-layout.css 의
   *   .section-memo-backdrop / .section-memo-popover / .smp-head·.smp-close·.smp-foot 그대로 · 숫자칸은 패널의 .prop-number).
   *   닫기 = ✕ · 바깥 누름 · Esc · Enter — 메모처럼 «닫을 때 바뀌었으면 저장». 범위 0~GRID_GAP_MAX(음수 없음).
   * ⛔잠긴 결정 둘 무접촉 — T-200 «문 둘»(중첩 주소면 패널이 빠짐) · 현빈 S11 비율 거터(overlay-handles.js). */
  document.getElementById('bcm-grid-nested-gap')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock, nest = _targetGridNest;
    closeMenu();
    grdOpenNestGapPopover(block, nest);   // 입력 팝오버는 prop-grid.js(그리드 숫자칸이 사는 자리 · 숫자칸 규약 센서스의 선언 파일)
  });

  /* ★1020t2i1 「아래에 줄 추가 (T)」 — T 단축키와 ★한 길(line-host.js lnAddLineAt → prop-grid.js grdAddLine(host)).
     ⛔여기서 줄을 짓지 않는다 — 짓는 자리가 둘이 되면 한쪽만 늙는다. window 로 부르는 까닭 = line-host ↔ prop-grid 순환 import 회피(lnAddLineToSelected 와 같은 관용구). */
  document.getElementById('bcm-ln-add')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    const addr = _targetLnAddr;
    closeMenu();
    if (!block || !addr) return;
    window.lnAddLineAt?.(block, addr, 'body');
  });

  /* ★「원형 이미지 추가」(현빈 2026-10-01) — 늘 «새 줄»: 누른 줄 뒤(줄 위에서 눌렀으면 그 뒤, 빈 칸이면 «이미지 추가»와 같은 자리).
     빈 원 슬롯으로 넣는다(「이미지 추가」의 새 줄 갈래와 같다 — 파일창은 패널 「이미지 선택…」/교체에서). */
  { const _ic = document.getElementById('bcm-grid-img-circle-icon'); if (_ic) { _ic.innerHTML = GRID_CIRCLE_ICON_INNER; _ic.setAttribute('stroke-width', GRID_CIRCLE_ICON_STROKE_WIDTH); } }   // 메뉴 그림도 같은 상수
  document.getElementById('bcm-grid-img-circle')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    const addr = _targetGridAddr;
    closeMenu();
    if (!block || !addr) return;
    const ln = _gridLineAt(block, addr);
    if (ln?.type === 'image' && addr.li != null) {
      /* 이미지 줄 위 = 모양 바꾸기.
         · 원으로 = updateGridBlock(검증 길). 높이가 없으면 기본 지름을 같이 준다(높이 auto 인 사각 줄은 지름이 없다).
         · 사각으로 = imgShape 키를 «지운다». ⛔updateGridBlock 에 null 을 주면 «화면이 안 바뀌는 패치»로 거절된다(실측) —
           키 삭제는 패널 숫자칸과 같은 길(gridPreviewLine 에 undefined → 저장 때 키가 빠져 옛 산출과 바이트 동일).
           기록은 updateGridBlock 과 같은 «바꾸기 전» 순서. */
      if (ln.imgShape !== 'circle') {
        const patch = { r: addr.r, c: addr.c, lineIndex: addr.li, imgShape: 'circle' };
        if (!(Number(ln.height) > 0)) patch.height = GRID_IMG_CIRCLE_D;
        grdToastImgFail(window.updateGridBlock?.(block.id, { patchCell: patch }));
      } else {
        window.pushHistory?.();
        gridPreviewLine(block, addr.r, addr.c, addr.li, { imgShape: undefined });
        window.scheduleAutoSave?.();
      }
      return;
    }
    _gridPickAdd(block, addr, 'circle');
  });
  /* 누른 줄 «다음»에 사진/원 = 빈 그림 줄만(파일창 안 염 · 현빈 261110 ⓑ · ~~HBQA ㉠ 파일창 먼저~~) — prop-grid.js grdAddImageLinePicked 한 벌.
     중첩(★1109t1A2) = 주인이 그 열(_grdNestColHost) · 바깥 = 칸(afterLi, 없으면 끝). */
  function _gridPickAdd(block, addr, kind) {
    if (!addr.nest) { window.grdAddImageLinePicked(block, { r: addr.r, c: addr.c }, addr.afterLi ?? null, kind); return; }
    const [ci, i] = addr.nest.np.split('.').map(Number);
    window.grdAddImageLinePicked(block, { r: addr.r, c: addr.c }, i, kind,
      window.grdNestColHost(block, addr.r, addr.c, addr.nest.root, ci));
  }
  /* ★HBQA-TWOCELL-INNER — 누른 곳이 그림 줄인가(바깥 = li · 중첩 = nest.img) / 그 줄을 고치는 patchCell 주소(중첩 = lineIndex 품은 duo + np). */
  function _gridImgLineHit(addr) { return !!addr && (addr.li != null || !!addr.nest?.img); }
  function _gridImgLineTarget(addr) {
    return addr.nest ? { r: addr.r, c: addr.c, lineIndex: addr.nest.root, np: addr.nest.np } : { r: addr.r, c: addr.c, lineIndex: addr.li };
  }
  function _gridImgLineHasSrc(block, addr) {
    const t = _gridImgLineTarget(addr);
    try {
      const L = getGridModel(block).cells?.[t.r]?.[t.c]?.lines?.[t.lineIndex];
      const [ci, ni] = t.np ? t.np.split('.').map(Number) : [];
      return !!(t.np ? L?.cols?.[ci]?.lines?.[ni] : L)?.imgSrc;
    } catch (_) { return false; }
  }
  /* 그리드 주소 → 그 줄(모델). 없으면 null. (중첩 np 는 이 메뉴가 다루지 않는다 — 바깥 줄만) */
  function _gridLineAt(block, addr) {
    try { return getGridModel(block).cells?.[addr.r]?.[addr.c]?.lines?.[addr.li] || null; } catch (_) { return null; }
  }

  document.getElementById('bcm-grid-img')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    const addr = _targetGridAddr;
    closeMenu();
    if (!block || !addr) return;
    if (!_gridImgLineHit(addr)) { _gridPickAdd(block, addr, 'photo'); return; }
    /* ★교체 = 그림 줄 위(바깥 li · 중첩 nest.img) — 파일창·게이트·값·신뢰 커밋은 prop-grid.js grdPickImageFile 한 벌(취소 = 아무것도 안 함). */
    window.grdPickImageFile((src, trust) => grdToastImgFail(window.updateGridBlock?.(block.id,
      { patchCell: { ..._gridImgLineTarget(addr), imgSrc: src } }, trust)));
  });

  /* 그리드 셀 이미지 삭제 — 그 줄의 «그림만» 비운다. 줄은 남아서 빈 슬롯(grd-img-empty)이 된다.
   *
   * ★★왜 «줄 제거»에서 «비우기»로 바뀌었나 (2026-09-25, 현빈이 «세 번» 물으신 것)
   *   현빈 「빈 슬롯이 들어갈 수 있어야지. … 칸의 마지막 줄은 그리고 왜 삭제가 안 되니?
   *         빈 셀로도 두고 싶을 수도 있잖아?」
   *   무엇이 막고 있었나 — 여기가 `lines.filter(i !== addr.li)` 로 «줄을 통째로» 뺐다.
   *   칸에 줄이 하나뿐이면 `lines:[]` 가 되고 입구(grid-block.js _gridRejectLinesLength)가
   *   EMPTY_CELL_LINES 로 거절한다 ⇒ 「마지막 줄은 이미지가 안 지워진다」.
   *   ~~[폐기 · 2026-09-26] 「⛔그 가드를 «푸는» 쪽으로 가지 않는다 — 가드의 까닭이 여전히
   *     옳다(줄이 0개가 되면 [data-line] 이 통째로 사라져 칸이 «주소»를 잃는다)」~~
   *   ★★그 «까닭»이 틀렸다(2026-09-26 실측). T-A(2026-09-16)가 줄 0개 칸에 주소를 이미 줬다 —
   *     `.grd-cell-empty` ＋ `_gridAddrAt` 의 `{r,c,li:null}`. 그리고 줄 0개 칸은 막던 동안에도
   *     이미 합법 상태였다(새 그리드·새 행/열). ⇒ 가드는 «상태»가 아니라 «전이 하나»만 막고
   *     있었고, 현빈이 걸린 자리가 그 비대칭이다. 2026-09-26 에 그 가드를 «옮겼다»
   *     (js/blocks/grid-block.js `_gridRejectLinesLength` ＋ `_gridRejectAllCellsEmpty` 머리말).
   *     ~~⛔「걷었다」가 아니다 — 현빈 범위 확정(「②칸 하나만」)으로 블럭의 «마지막 내용 칸»은
   *       여전히 못 비운다~~ ⇒ ★[정정 2026-09-27] **이제 걷었다.** 현빈 「t230 > 마지막 한칸도
   *       비울 수 있게 해줘」로 `_gridRejectAllCellsEmpty` 를 함수째 지웠다. 막는 문은 0개다.
   *       ⚠️물려 둔 사실 — 모든 칸이 비면 내보낸 결과물에서 높이가 0 이라 그 블럭이 안 보인다
   *         (2026-09-27 실측, grid-cell-emptied.dom.spec.js 의 I).
   *   ★그래도 «이 손잡이»(우클릭 「이미지 삭제」)는 한 글자도 안 바꿨다 — 아래 «손잡이 이름대로
   *     가른다»가 여전히 옳기 때문이다. 이제 두 길이 «둘 다» 되는데 결과가 다를 뿐이다:
   *       「이미지 삭제」 → 그림만 비운다(자리=빈 슬롯 남음) · 「줄 삭제」/⌫ → 줄이 사라진다(0줄까지)
   *   ⚠️옛 실측값도 남긴다 — lines:[] 는 «0925 그때» EMPTY_CELL_LINES 였고(지금은 그 code 가 없다),
   *     lineIndex+imgSrc:'' 는 ok:true 였다(마지막 줄 픽스처에서 둘 다 재 봤다).
   *
   * ★「비우기」와 「줄 삭제」를 무엇으로 가르나 — «손잡이 이름»대로 가른다.
   *     우클릭 「이미지 삭제」 → 그림을 지운다. 줄(자리)은 남는다.  ← 여기
   *     줄바 「줄 삭제」(prop-grid.js grd-line-del-btn) · Backspace(editor.js) → 줄을 뺀다.
   *   ⇒ 「줄을 아예 빼고 싶다」는 뜻은 여전히 갈 길이 있다. 그 둘은 «안 건드렸다»
   *     (마지막 한 줄 보호도 그대로 — tests/dom/grid-line-delete.dom.spec.js 가 지킨다).
   *
   * ⚠️이것은 계약을 «일부러» 바꾼 것이다. grid-line-delete.dom.spec.js 머리말의 T-009 버그A 는
   *   「이미지 줄을 지우는 길은 전부 같은 결과(줄 자체가 사라짐)여야 한다」였다. 그때 «버그»로
   *   본 빈 placeholder 가 지금은 현빈이 주문한 «기능»이다. 그 그물은 줄바 쪽만 재므로
   *   여전히 초록이고, 머리말도 이 갈림에 맞춰 같이 고쳐 뒀다(둘이 따로 늙지 않게).
   *
   * ★patchCell{lineIndex} 로 보내는 까닭 — 바로 위 「이미지 교체」가 «같은 모양»으로 보낸다
   *   (addr.li != null 가지). 넣는 길과 비우는 길이 한 모양이라 따로 늙지 않는다.
   *   ⛔crop(imgPosX/imgPosY/imgSizePct)은 «안» 턴다 — 「이미지 교체」도 안 턴다. 비우기만
   *     따로 털면 같은 줄을 두고 두 길이 다르게 행동하게 된다. */
  document.getElementById('bcm-grid-band-del')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    const band = _targetGridBand;
    closeMenu();
    if (!block || !band) return;
    window.grdDeleteBand?.(block, band.axis, band.i);   // 마지막 하나 막기·이유 문구·⌘Z 한 번 = 그 문 하나(prop-grid.js)
  });
  [['bcm-tbl-ins-before', 0], ['bcm-tbl-ins-after', 1]].forEach(([id, off]) => document.getElementById(id)?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock, band = _targetTblBand;
    closeMenu();
    if (block && band) window.tblInsertAxis?.(block, band.axis, band.i + off);   // 308 — 앞 = 그 자리 · 뒤 = 다음 자리
  }));
  document.getElementById('bcm-grid-img-del')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock;
    const addr = _targetGridAddr;
    closeMenu();
    if (!block || !_gridImgLineHit(addr)) return;
    grdToastImgFail(window.updateGridBlock?.(block.id,
      { patchCell: { ..._gridImgLineTarget(addr), imgSrc: '' } }));
  });

  /* ── 비교(comparison) 셀의 «칸 종류» (현빈 2026-10-08) ────────────────────────────────
   * ★이미 있던 것 — ⛔새로 안 만든다:
   *   · 모델 필드 `row.type('text'|'image')` · `imgSrc` · `imgFit` — comparison-block.js normalizeRow 가
   *     ★이미 정규화하고 renderComparison 이 ★이미 그린다(빈 imgSrc = .cmp-img-empty 체커보드).
   *   · 같은 전환이 ★패널에도 있다 — prop-comparison.js `.cmp-row-type` / `.cmp-row-img-clear`.
   *   ⇒ ★없던 것은 «우클릭이라는 손» 하나뿐이다. 이 아래가 그 손이고, 쓰는 길은 `_cmpPatchRow` ★한 벌이다.
   *
   * ★★⛔「이미지 교체」(파일 선택창)를 ★여기 두지 않았다 — ★선례 bcm-grid-img 는 두는데 왜 안 뒀나:
   *   ⑴ 이 레인 금지선에 ★「파일 선택창·저장창 열지 마라」가 있어 ★내가 그 갈래를 ★«재지 못한다».
   *      세워만 둔 방어가 장식이듯, ★못 재는 손잡이도 장식이다(한 번도 발동을 확인 못 한다).
   *   ⑵ ★파일 고르기는 ★패널에 ★이미 있다 — prop-comparison.js `.cmp-row-img`(「+ 이미지」/「교체」).
   *      여기 또 두면 ★같은 일을 하는 길이 두 벌이 되고 ★한쪽만 늙는다.
   *   ⇒ 메뉴는 «칸의 ★종류»만 고르고, 「그림 ★고르기」는 패널이 맡는다.
   *   ⚠️넣기로 결정하면 ★패널 핸들러를 ★공용 함수로 떼서 ★두 길이 그걸 부르게 해라(사본 금지).
   *
   * ★「이미지 삭제」의 규약은 ★그리드와 ★같다 — 그림만 비우고 ★자리(행)는 남긴다(빈 슬롯).
   *   ⇒ 「행을 아예 빼고 싶다」는 ★패널 「×」(.cmp-row-del)가 맡는다. 손잡이 ★이름대로 가른다. */
  document.getElementById('bcm-cmp-img')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock; const addr = _targetCmpAddr;
    closeMenu();
    if (!block || !addr) return;
    /* 빈 슬롯으로 바꾼다. imgSrc/imgFit 은 ★이미 있던 값을 보존한다 —
       패널 토글(prop-comparison.js:220)이 그렇게 한다(다시 이미지로 돌아올 때 복원되게). */
    _cmpPatchRow(block, addr, row => {
      row.type = 'image';
      row.imgSrc = row.imgSrc || '';
      row.imgFit = row.imgFit || 'cover';
    });
  });
  /* ★1012t1D3 「이미지 교체」 — 위 머리말 「⚠️넣기로 결정하면 ★패널 핸들러를 ★공용 함수로 떼서 ★두 길이 그걸 부르게」 그대로:
     파일 고르기 한 벌 = comparison-block.js `cmpPickRowImage`(패널 「교체」·Image 절·빈 칸 더블클릭과 같은 함수).
     ⛔여기서 FileReader 를 쓰지 않는다(이 파일 readAsDataURL 0 — tests/unit/grid-picked-image-entrances E91).
     못 재던 까닭(파일창)은 검사가 HTMLInputElement.prototype.click 을 가로채 «배선만» 재는 것으로 풀었다(cmp-img-edit E8). */
  document.getElementById('bcm-cmp-img-replace')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock; const addr = _targetCmpAddr;
    closeMenu();
    if (!block || !addr) return;
    window.cmpPickRowImage?.(block, addr.colIdx, addr.rowIdx);
  });
  document.getElementById('bcm-cmp-text')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock; const addr = _targetCmpAddr;
    closeMenu();
    if (!block || !addr) return;
    // imgSrc/imgFit 는 ⛔안 턴다 — 패널 토글과 ★같다(다시 이미지로 전환하면 그림이 돌아온다).
    _cmpPatchRow(block, addr, row => { row.type = 'text'; delete row.cap; });   // 3회차 ③ — 글 칸엔 아래 글 키 없음
  });
  document.getElementById('bcm-cmp-img-del')?.addEventListener('click', e => {
    e.stopPropagation();
    const block = _targetBlock; const addr = _targetCmpAddr;
    closeMenu();
    if (!block || !addr) return;
    // 그림만 비운다. type 은 'image' 로 ★남긴다 ⇒ 자리가 빈 슬롯으로 남는다(그리드와 같은 규약).
    _cmpPatchRow(block, addr, row => { row.imgSrc = ''; });
  });

  nameConfirm?.addEventListener('click', e => {
    e.stopPropagation();
    const name = nameInput?.value?.trim();
    const folder = folderSel?.value === '__new__'
      ? (bcmFolderNew?.value?.trim() || '블록')
      : (folderSel?.value || '블록');
    const tags = bcmTagsInput?.value?.trim() || '';
    if (name) window.saveBlockAsTemplate?.(_targetBlock, name, folder, tags);
    if (nameInput) nameInput.value = '';
    if (bcmFolderNew) { bcmFolderNew.value = ''; bcmFolderNew.style.display = 'none'; }
    if (bcmTagsInput) bcmTagsInput.value = '';
    if (nameRow) nameRow.style.display = 'none';
    closeMenu();
  });

  nameInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') nameConfirm?.click();
    if (e.key === 'Escape') closeMenu();
    e.stopPropagation();
  });

  nameInput?.addEventListener('click', e => e.stopPropagation());
  folderSel?.addEventListener('click', e => e.stopPropagation());
  bcmFolderNew?.addEventListener('click', e => e.stopPropagation());
  bcmTagsInput?.addEventListener('click', e => e.stopPropagation());

  /* ★1109t1B1 바깥 누름·휠·Esc·창 이탈이면 닫는다 — 버블 click 은 블럭들의 stopPropagation 에 막혀 안 닫혔다(현빈).
     window capture 라 남이 막아도 받는다 · 바깥 누름은 닫기만 하고 그 클릭은 제 할 일을 한다(inspector.js 메뉴와 같은 꼴).
     우클릭으로 다른 블럭을 누르면 pointerdown 이 닫고 contextmenu 가 새 대상으로 다시 연다. */
  const _outside = e => menu.style.display !== 'none' && !menu.contains(e.target);
  window.addEventListener('pointerdown', e => { if (_outside(e)) closeMenu(); }, true);
  window.addEventListener('wheel', e => { if (_outside(e)) closeMenu(); }, { capture: true, passive: true });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || menu.style.display === 'none') return;
    closeMenu(); e.stopPropagation(); e.preventDefault();   // 메뉴만 닫는다 — 선택 풀기까지 가지 않게
  }, true);
  // Electron 의 네이티브 <select> 는 창 blur 를 낼 수 있다 — 포커스가 메뉴 안이면 닫지 않는다.
  window.addEventListener('blur', () => { if (!menu.contains(document.activeElement)) closeMenu(); });

  // window에 등록 (bindBlock에서 사용)
  window._openBlockContextMenu = openMenu;
})();

// ── Frame Update API (D 워크플로우 결과 적용 2026-06-09) ──
// frame-block: blockId prefix 'ss'. ID 기반 partial update — banner02 updateBanner02Block 패턴 미러.
// frame은 자체 render 함수가 없고 dataset + inline style 직접 조작 모델 (block-factory.makeFrameBlock 참고).
// 지원 필드: bg, bgImage, width, height, paddingY, radius, borderWidth, borderStyle, borderColor,
//          alignItems, justifyContent, gap, translateX, translateY, rotateDeg, flipH, flipV, bannerPreset.
// 제외: layout 모드 전환(freeLayout↔fullWidth는 구조적 마이그레이션 필요), 자식 add/remove(add_* 도구 영역).
function updateFrameBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('frame-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `frame-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial must have at least 1 field' };
  }
  /* 그리드(frame-grid.js) — 칸 크기는 track 이 · 호스트 간격·정렬·높이는 그리드 모델이 정한다. 이 문으로 쓰면 인라인 grid 를 덮어
     data-grid-* 가 낡는다(P2a M9). 거절하고 이유를 준다(조용히 버리지 않는다). */
  {
    const _gk = block.dataset.gridCell === 'true' ? ['width', 'height'] : block.dataset.layout === 'grid' ? ['gap', 'alignItems', 'justifyContent', 'height'] : [];
    const _hit = _gk.filter((k) => partial[k] !== undefined);
    if (_hit.length) return { ok: false, code: 'INVALID', message: `${_hit.join(', ')}: ${block.dataset.gridCell === 'true' ? 'grid cell size comes from the grid tracks' : 'grid host layout comes from data-grid-* (frame-grid)'} — not settable via update_frame_block` };
  }

  // before 스냅샷 (mutate / pushHistory 이전)
  const before = {
    bg: block.dataset.bg || block.style.backgroundColor || null,
    bgImage: block.dataset.bgImg || (block.style.backgroundImage && block.style.backgroundImage !== 'none' ? block.style.backgroundImage : null),
    width: parseInt(block.dataset.width) || block.offsetWidth || null,
    height: parseInt(block.dataset.height) || null,
    paddingY: parseInt(block.dataset.padY) || 0,
    radius: parseInt(block.dataset.radius) || 0,
    borderWidth: parseInt(block.dataset.borderWidth) || 0,
    borderStyle: block.dataset.borderStyle || 'solid',
    borderColor: block.dataset.borderColor || null,
    alignItems: block.dataset.alignItems || block.style.alignItems || null,
    justifyContent: block.dataset.justifyContent || block.style.justifyContent || null,
    gap: parseInt(block.dataset.gap) || parseInt(block.style.gap) || 0,
    translateX: parseInt(block.dataset.translateX) || 0,
    translateY: parseInt(block.dataset.translateY) || 0,
    rotateDeg: parseFloat(block.dataset.rotateDeg) || 0,
    flipH: block.dataset.flipH === '1' ? 1 : 0,
    flipV: block.dataset.flipV === '1' ? 1 : 0,
    bgOpacity: block.dataset.bgOpacity !== undefined ? parseFloat(block.dataset.bgOpacity) : 1,
    bannerPreset: block.dataset.bannerPreset || null,
  };

  window.pushHistory?.();

  const applied = {};

  // ── pre-mutation validation (I2-F2) ──
  // bgOpacity 범위 검증을 bg/bgImage 등 mutation 이전으로 선행.
  // 과거: {bg, bgOpacity:2} 입력 시 bg는 적용된 뒤 bgOpacity에서 INVALID 반환 → 부분 mutation 잔존.
  if (partial.bgOpacity !== undefined) {
    const _o = Number(partial.bgOpacity);
    if (!Number.isFinite(_o) || _o < 0 || _o > 1) {
      return { ok: false, code: 'INVALID', message: 'bgOpacity out of range [0, 1] (float)' };
    }
  }

  // ── helpers (banner02 패턴 미러) ──
  const _setNum = (datasetKey, value, min, max) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return false;
    if (min !== undefined && n < min) return false;
    if (max !== undefined && n > max) return false;
    block.dataset[datasetKey] = String(n);
    return true;
  };

  // ── 배경 CSS변수 동기화 (I2, prop-frame _syncFrameBgVars 미러) ──
  //    has-bg-opacity 프레임만: 배경을 ::before가 그리므로 --frame-bg/--frame-bg-img로 전달하고 본체 배경 비움.
  /* ★★2026-10-10 (현빈 ③) — ★몸통을 ★공용 한 자리로 옮겼다(파일명은 수입 줄).
     ★이 자리 옛 주석이 ★스스로 「prop-frame `_syncFrameBgVars` ★미러」라 적고 있었다 —
     ★★그 «미러»가 ★곧 ★명부가 ★둘이라는 ★자백이었다. ★이제 ★하나다. */
  const _syncBgVars = () => { syncFrameBgVars(block); };

  // 1) bg — solid / gradient(css) 둘 다 허용. prop-frame.js wireColorField onApply/onGradient 패턴 미러.
  //    string으로 들어오는 색상값을 그대로 backgroundColor에 (gradient면 backgroundImage로 분리해야 정상 표시).
  if (partial.bg !== undefined && partial.bg !== null) {
    if (typeof partial.bg !== 'string') {
      return { ok: false, code: 'INVALID', message: 'bg must be string' };
    }
    const v = partial.bg.trim();
    if (v.length === 0)   return { ok: false, code: 'INVALID', message: 'bg empty' };
    if (v.length > 1024)  return { ok: false, code: 'INVALID', message: 'bg too long (>1024)' };
    if (/["\r\n;]/.test(v)) return { ok: false, code: 'INVALID', message: 'bg contains quote/newline/semicolon (CSS injection guard)' };
    const isGradient = /gradient\s*\(/i.test(v);
    if (isGradient) {
      block.style.backgroundColor = '';
      block.style.background = v;
    } else {
      // strict color guard (hex / rgb(a) / hsl(a) / transparent)
      const okColor = /^#[0-9a-fA-F]{3,8}$/.test(v) || /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/.test(v) || v === 'transparent';
      if (!okColor) return { ok: false, code: 'INVALID', message: `bg invalid color (allowed: #hex | rgb(a)/hsl(a)() | transparent | css gradient)` };
      // 기존 그라데이션 제거
      block.style.backgroundImage = block.dataset.bgImg ? `url("${block.dataset.bgImg}")` : '';
      block.style.background = '';
      block.style.backgroundColor = v;
    }
    block.dataset.bg = v;
    _syncBgVars();
    applied.bg = v;
  }

  // 2) bgImage — file path / URL only (data URL 폭주 방지). " 와 개행 차단.
  //    null/empty 명시면 이미지 제거.
  if (partial.bgImage !== undefined) {
    if (partial.bgImage === null || partial.bgImage === '') {
      block.style.backgroundImage = '';
      block.style.backgroundSize = '';
      block.style.backgroundPosition = '';
      delete block.dataset.bgImg;
      delete block.dataset.bgPos;
      _syncBgVars();
      applied.bgImage = null;
    } else {
      if (typeof partial.bgImage !== 'string') {
        return { ok: false, code: 'INVALID', message: 'bgImage must be string (url/path) or null' };
      }
      const src = String(partial.bgImage).trim();
      if (src.length === 0)   return { ok: false, code: 'INVALID', message: 'bgImage empty' };
      if (src.length > 4096)  return { ok: false, code: 'TOO_LARGE', message: 'bgImage too long (>4096)' };
      if (/["\r\n]/.test(src)) return { ok: false, code: 'INVALID', message: 'bgImage contains quote/newline (escape unsafe)' };
      if (/^data:/i.test(src)) return { ok: false, code: 'INVALID', message: 'bgImage data: URL not allowed — use file path or http(s) URL' };
      // http(s)/file/relative path만 허용 — javascript: 등 차단
      if (!/^(https?:\/\/|file:\/\/|\/|\.{1,2}\/|[a-zA-Z0-9_\-./])/.test(src)) {
        return { ok: false, code: 'INVALID', message: 'bgImage scheme not allowed (http/https/file/relative only)' };
      }
      block.style.backgroundImage = `url("${src}")`;
      block.style.backgroundSize = frameBgSize(block);
      block.style.backgroundPosition = 'center';
      syncFrameBgRepeat(block);
      block.dataset.bgImg = src;
      _syncBgVars();
      applied.bgImage = src;
    }
  }

  // 3) Size
  if (partial.width !== undefined) {
    if (_setNum('width', partial.width, 20, 4000)) {
      const w = Number(partial.width);
      block.style.width = w + 'px';
      /* 326-r2 ② — 흐름 정렬 키 있는 글 프레임 = 그 키 그대로(같은 문 · margin 손 0) · 그 밖 = 옛 길 */
      const _ftb = block.dataset.textFrame === 'true' && block.dataset.align ? block.querySelector('.text-block') : null;
      if (!(_ftb && window.applyTextFlowAlign?.(_ftb, block.dataset.align))) { block.style.margin = '0 auto'; block.style.alignSelf = 'center'; }
      applied.width = w;
    } else return { ok: false, code: 'INVALID', message: 'width out of range [20, 4000]' };
  }
  if (partial.height !== undefined) {
    if (_setNum('height', partial.height, 20, 4000)) {
      const h = Number(partial.height);
      block.style.height = h + 'px';
      block.style.minHeight = h + 'px';
      applied.height = h;
    } else return { ok: false, code: 'INVALID', message: 'height out of range [20, 4000]' };
  }

  // 4) Padding (상하)
  if (partial.paddingY !== undefined) {
    if (_setNum('padY', partial.paddingY, 0, 400)) {
      const p = Number(partial.paddingY);
      block.style.paddingTop = p + 'px';
      block.style.paddingBottom = p + 'px';
      applied.paddingY = p;
    } else return { ok: false, code: 'INVALID', message: 'paddingY out of range [0, 400]' };
  }

  // 5) Border radius
  if (partial.radius !== undefined) {
    if (_setNum('radius', partial.radius, 0, 400)) {
      const r = Number(partial.radius);
      block.style.borderRadius = r + 'px';
      window.cornerRadii?.writeCorners(block.dataset, 'radius', null);   // 한 값 쓰는 바깥 길 = 모서리 따로 끔(7-3 · 리뷰 ❻)
      applied.radius = r;
    } else return { ok: false, code: 'INVALID', message: 'radius out of range [0, 400]' };
  }

  // 6) Border (width/style/color) — 셋이 합쳐져 ss.style.border로 일괄 적용 (prop-frame applyBorder 미러)
  const _borderTouched = (partial.borderWidth !== undefined || partial.borderStyle !== undefined || partial.borderColor !== undefined);
  if (_borderTouched) {
    if (partial.borderWidth !== undefined) {
      if (!_setNum('borderWidth', partial.borderWidth, 0, 100)) {
        return { ok: false, code: 'INVALID', message: 'borderWidth out of range [0, 100]' };
      }
      applied.borderWidth = Number(partial.borderWidth);
    }
    if (partial.borderStyle !== undefined) {
      const allowedStyles = ['solid', 'dashed', 'dotted', 'double', 'none'];
      if (!allowedStyles.includes(partial.borderStyle)) {
        return { ok: false, code: 'INVALID', message: `invalid borderStyle: ${partial.borderStyle}. allowed: ${allowedStyles.join('|')}` };
      }
      block.dataset.borderStyle = partial.borderStyle;
      applied.borderStyle = partial.borderStyle;
    }
    if (partial.borderColor !== undefined && partial.borderColor !== null) {
      if (typeof partial.borderColor !== 'string') {
        return { ok: false, code: 'INVALID', message: 'borderColor must be string' };
      }
      const v = partial.borderColor.trim();
      if (v.length === 0)   return { ok: false, code: 'INVALID', message: 'borderColor empty' };
      if (v.length > 64)    return { ok: false, code: 'INVALID', message: 'borderColor too long' };
      const okColor = /^#[0-9a-fA-F]{3,8}$/.test(v) || /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/.test(v) || v === 'transparent';
      if (!okColor) return { ok: false, code: 'INVALID', message: `borderColor invalid (allowed: #hex | rgb(a)/hsl(a)() | transparent)` };
      block.dataset.borderColor = v;
      applied.borderColor = v;
    }
    const w = parseInt(block.dataset.borderWidth) || 0;
    const s = block.dataset.borderStyle || 'solid';
    const c = block.dataset.borderColor || '#888888';
    block.style.border = w > 0 ? `${w}px ${s} ${c}` : '';
    { const _sw = w > 0 ? window.__strokeSideWidthsCss?.(block.dataset, w) : ''; if (_sw) block.style.borderWidth = _sw; }   // 표준 Stroke 4-2 면별 굵기(키 있을 때만)
  }

  // 7) Child align (flex) — alignItems(horizontal) / justifyContent(vertical for column flex)
  //    NOTE: freeLayout 프레임에선 자식이 absolute이므로 flex align이 무효 → dataset만 갱신 + style은 무효.
  //    구조적 재배치(자식 left/top 갱신)는 prop-frame _setAlign이 담당 — MCP partial 범위에선 제외.
  const _alignAllowed = ['flex-start', 'center', 'flex-end', 'stretch', 'baseline'];
  const _justifyAllowed = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'];
  if (partial.alignItems !== undefined) {
    if (!_alignAllowed.includes(partial.alignItems)) {
      return { ok: false, code: 'INVALID', message: `invalid alignItems: ${partial.alignItems}. allowed: ${_alignAllowed.join('|')}` };
    }
    block.dataset.alignItems = partial.alignItems;
    if (block.dataset.freeLayout !== 'true') block.style.alignItems = partial.alignItems;
    applied.alignItems = partial.alignItems;
  }
  if (partial.justifyContent !== undefined) {
    if (!_justifyAllowed.includes(partial.justifyContent)) {
      return { ok: false, code: 'INVALID', message: `invalid justifyContent: ${partial.justifyContent}. allowed: ${_justifyAllowed.join('|')}` };
    }
    block.dataset.justifyContent = partial.justifyContent;
    if (block.dataset.freeLayout !== 'true') block.style.justifyContent = partial.justifyContent;
    applied.justifyContent = partial.justifyContent;
  }

  // 8) gap
  if (partial.gap !== undefined) {
    if (_setNum('gap', partial.gap, 0, 400)) {
      const g = Number(partial.gap);
      block.style.gap = g + 'px';
      applied.gap = g;
    } else return { ok: false, code: 'INVALID', message: 'gap out of range [0, 400]' };
  }

  // 9) Transform (translate / rotate / flip) — prop-frame _applyTransform 미러
  const _transformTouched = (
    partial.translateX !== undefined || partial.translateY !== undefined ||
    partial.rotateDeg !== undefined || partial.flipH !== undefined || partial.flipV !== undefined
  );
  if (partial.translateX !== undefined) {
    if (!_setNum('translateX', partial.translateX, -10000, 10000)) {
      return { ok: false, code: 'INVALID', message: 'translateX out of range [-10000, 10000]' };
    }
    applied.translateX = Number(partial.translateX);
  }
  if (partial.translateY !== undefined) {
    if (!_setNum('translateY', partial.translateY, -10000, 10000)) {
      return { ok: false, code: 'INVALID', message: 'translateY out of range [-10000, 10000]' };
    }
    applied.translateY = Number(partial.translateY);
  }
  if (partial.rotateDeg !== undefined) {
    const n = Number(partial.rotateDeg);
    if (!Number.isFinite(n)) return { ok: false, code: 'INVALID', message: 'rotateDeg must be number' };
    if (n < -360 || n > 360) return { ok: false, code: 'INVALID', message: 'rotateDeg out of range [-360, 360]' };
    block.dataset.rotateDeg = String(n);
    applied.rotateDeg = n;
  }
  if (partial.flipH !== undefined) {
    const v = (partial.flipH === true || partial.flipH === 1 || partial.flipH === '1') ? '1' : '0';
    block.dataset.flipH = v;
    applied.flipH = v === '1';
  }
  if (partial.flipV !== undefined) {
    const v = (partial.flipV === true || partial.flipV === 1 || partial.flipV === '1') ? '1' : '0';
    block.dataset.flipV = v;
    applied.flipV = v === '1';
  }
  if (_transformTouched) {
    // SSOT = js/frame-geometry.js. identity:'write' = prop-frame _applyTransform 과 동일 규약.
    applyFrameTransform(block, { identity: 'write' });
  }

  // 10) bannerPreset — destructive. 자식 모두 사라짐. PM 호출 시 명시적 confirmDestructive=true 필요.
  if (partial.bannerPreset !== undefined && partial.bannerPreset !== null) {
    if (typeof partial.bannerPreset !== 'string') {
      return { ok: false, code: 'INVALID', message: 'bannerPreset must be string' };
    }
    const presets = window.BANNER_PRESETS || {};
    if (!presets[partial.bannerPreset]) {
      return { ok: false, code: 'INVALID', message: `invalid bannerPreset: ${partial.bannerPreset}. available: ${Object.keys(presets).join('|') || '(none registered)'}` };
    }
    if (partial.confirmDestructive !== true) {
      return { ok: false, code: 'DESTRUCTIVE_REQUIRES_CONFIRM', message: 'bannerPreset 변경은 frame 내부 자식을 모두 제거합니다. confirmDestructive:true를 명시하세요.' };
    }
    try {
      if (typeof window._applyBannerPreset === 'function') {
        window._applyBannerPreset(block, partial.bannerPreset);
        applied.bannerPreset = partial.bannerPreset;
      } else {
        return { ok: false, code: 'API_MISSING', message: 'window._applyBannerPreset not available' };
      }
    } catch (e) {
      return { ok: false, code: 'PRESET_ERROR', message: e.message };
    }
  }

  // 11b) bgOpacity (I2) — 0~1 float. 배경만 반투명(::before 레이어), 콘텐츠 불투명 유지.
  //      prop-frame applyBgOpacity 미러: dataset.bgOpacity set, --frame-bg-opacity set, has-bg-opacity toggle, CSS변수 동기화.
  if (partial.bgOpacity !== undefined) {
    const o = Number(partial.bgOpacity);
    if (!Number.isFinite(o) || o < 0 || o > 1) {
      return { ok: false, code: 'INVALID', message: 'bgOpacity out of range [0, 1] (float)' };
    }
    block.dataset.bgOpacity = String(o);
    block.style.setProperty('--frame-bg-opacity', String(o));
    const active = o < 1;
    block.classList.toggle('has-bg-opacity', active);
    if (active) {
      _syncBgVars();
    } else {
      // 100%(불투명) 복귀: ::before 비활성 → 본체 배경 원복.
      // gradient / image / solid 상호배타 (I2-F1): gradient면 이미지로 덮지 않음.
      const bgVal = block.dataset.bg || '';
      const isGradientBg = /gradient\s*\(/i.test(bgVal);
      if (isGradientBg) {
        // background shorthand가 gradient를 backgroundImage 롱핸드에 넣고 다른 롱핸드도 초기화 →
        // 별도 backgroundImage='' 는 방금 넣은 gradient를 지우므로 제거(I2-F1 회귀 방지)
        block.style.background = bgVal;
      } else if (block.dataset.bgImg) {
        block.style.backgroundImage = `url("${block.dataset.bgImg}")`;
        block.style.backgroundSize = frameBgSize(block);
        block.style.backgroundPosition = block.dataset.bgPos || 'center';
        syncFrameBgRepeat(block);
      } else if (bgVal) {
        block.style.backgroundColor = bgVal;
      }
    }
    applied.bgOpacity = o;
  }

  // 11) 우측 패널 갱신 (선택 상태일 때만)
  if (block.classList.contains('selected')) {
    try { window.showFrameProperties?.(block); } catch (_) {}
    try { window.showFrameHandles?.(block); } catch (_) {}
  }
  // 12) 레이어 패널
  try { window.buildLayerPanel?.(); } catch (_) {}
  if ('bg' in applied || 'bgImage' in applied || 'bgOpacity' in applied) window.__gdTextTone?.syncFrameTextTone?.(block);   // FRAME-TEXT-AUTO-TONE ⓐ — 배경 키를 쓴 때만 그 프레임 안 글(테두리·크기 등 = 무변)

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

window.updateFrameBlock = updateFrameBlock;
export { updateFrameBlock };