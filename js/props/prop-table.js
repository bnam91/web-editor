import { propPanel, state } from '../globals.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { textRemoveWhy, fillSectionHTML } from './_fill-section.js';   // C7 13320 — 표준 Fill 공용
import { strokeSectionHTML, wireStrokeSection, STROKE_POP_WHY, edgeSelectHTML, wireEdgeSelect } from './_stroke-section.js';
import { parseRatio, parseRatioStrict, noticeRatioRejected, syncRatioReset, blockHeaderHTML, disclosureSectionHtml, discSecOpen, discSecToggle, checkHTML, alignBtn } from './_helpers.js';
import { gridPickerHeadHTML, wireGridPicker } from './_grid-picker.js';   // #214 공용 Grid picker 부품
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { withTextSelection, spanExactlyCovering } from './_text-selection.js';
import { panelRenderedPx } from './_panel-rendered.js';
import { layoutPadSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2~L4 · C1)
import { wireFontPicker } from './_font-picker.js';   // #213 표 Typography 폰트 줄 = 공용 Font 피커
import { buildTypographySectionHtml } from './_typo-section.js';   // C7 13320 — 표준 Typography 공용(크기 칸만)
import { positionHeadToolsHTML, positionSectionHTML } from './_position-section.js';   // RPQA-G3 254 #32 — Position 머리 = 표준 [슬라이드][IAL](회전 없음 = 슬라이드 막힘+까닭)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A4 Opacity)
import { showTableCellProperties } from './prop-table-cell.js';   // 0.9.14 표 S4 — 고른 칸 패널

function _tblTok(name, fallback) {
  if (typeof getComputedStyle !== 'function') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function _rgbToHex(rgb) {
  if (!rgb || rgb === 'transparent') return '#cccccc';
  if (/^#/.test(rgb)) return rgb;
  const m = rgb.match(/\d+/g);
  if (!m || m.length < 3) return '#cccccc';
  return '#' + m.slice(0, 3).map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
}

/* #5-b: 논리 그리드(thead+tbody 전체, rowspan/colspan 반영) — 열 정합 계산 공용.
   grid[r][c] = { cell, ac(앵커 논리열), isAnchor }. 병합 없으면 물리열=논리열이라 기존과 동일. */
function _tblGrid(table) {
  return window.cellSpanGrid.build([...table.querySelectorAll('tr')]);   // S1 — 칸 셈 한 벌(js/cell-span-grid.js)
}
function _tblLogicalColCount(table) {
  return window.cellSpanGrid.colCount(_tblGrid(table));
}
// tbody 바디셀에 rowspan/colspan(>1) 병합이 있는지 — 열 추가/삭제 가드용
function _tblBodyHasMerge(table) {
  const tb = table.querySelector('tbody'); if (!tb) return false;
  return [...tb.querySelectorAll('td,th')].some(c =>
    (parseInt(c.getAttribute('rowspan') || '1', 10) || 1) > 1 ||
    (parseInt(c.getAttribute('colspan') || '1', 10) || 1) > 1);
}
window.__tableBodyHasMerge = _tblBodyHasMerge;

/* 비율 문자열("1:1:2") → 정규화 % colgroup 적용 + dataset.colWidths 저장.
   부족하면 있는 열 평균으로 패딩(15366 7-3), 넘치면 자른다. table-layout: fixed로 고정해 비율이 정확히 반영되도록.
   ※ colCount는 logical(병합 포함 합산) 기준. 우선순위: tbody 첫 tr(td 갯수) > thead 첫 tr(colspan 합산). */
function _applyColRatio(block, rawRatio) {
  const table = block?.querySelector('.tb-table');
  if (!table) return;
  // #5-b: 논리 colCount(rowspan/colspan 반영). 병합 없으면 기존 결과와 동일.
  const colCount = _tblLogicalColCount(table);
  if (!colCount) return;
  const parts = parseRatio(rawRatio, colCount, true);
  const sum = parts.reduce((a, b) => a + b, 0) || 1;
  const percents = parts.map(p => (p / sum) * 100);
  const old = table.querySelector('colgroup');
  if (old) old.remove();
  const cg = document.createElement('colgroup');
  percents.forEach(p => {
    const col = document.createElement('col');
    col.style.width = p.toFixed(2) + '%';
    cg.appendChild(col);
  });
  table.insertBefore(cg, table.firstChild);
  table.style.tableLayout = 'fixed';
  block.dataset.colWidths = parts.join(':');
}
window.__applyTableColRatio = _applyColRatio;

/* 컬럼별 색 적용/해제. style==='colored'일 때만 적용. 부족하면 기본색 패딩, 넘치면 잘림.
   bgList/fgList 파라미터로 직접 갱신할 수 있고, 생략 시 dataset에서 읽는다.
   ※ logical colCount는 tbody td 갯수 또는 thead colspan 합산. 셀별 색칠은 각 셀이 차지하는
      logical col 범위 중 '첫 col'의 색을 사용 (병합 셀이 여러 col에 걸쳐 있어도 시각상 단일 색). */
function _applyColColors(block, bgList, fgList) {
  const table = block?.querySelector('.tb-table');
  if (!table) return;
  // #5-b: 논리 colCount(rowspan/colspan 반영). 병합 없으면 기존 결과와 동일.
  const colCount = _tblLogicalColCount(table);
  if (!colCount) return;
  const isColored = block.dataset.style === 'colored';
  // 컬럼별 색 cleanup (모든 td/th에서 inline bg/color 제거)
  table.querySelectorAll('th, td').forEach(c => {
    c.style.removeProperty('background-color');
    c.style.removeProperty('color');
  });
  if (!isColored) {
    delete block.dataset.colBgs;
    delete block.dataset.colFgs;
    return;
  }
  let bgs = (bgList ?? (block.dataset.colBgs || '').split(',')).map(s => (s || '').trim());
  let fgs = (fgList ?? (block.dataset.colFgs || '').split(',')).map(s => (s || '').trim());
  while (bgs.length < colCount) bgs.push(_tblTok('--preset-table-col-bg', '#f5f5f5'));
  while (fgs.length < colCount) fgs.push(_tblTok('--preset-table-text', '#222222'));
  bgs = bgs.slice(0, colCount);
  fgs = fgs.slice(0, colCount);
  // #5-b: 그리드 기반 — 각 셀의 «논리 시작열»(ac) 색을 사용(rowspan carry-over 정합).
  const _g = _tblGrid(table);
  const _done = new Set();
  _g.forEach(row => {
    if (!row) return;
    row.forEach(slot => {
      if (!slot || !slot.isAnchor || _done.has(slot.cell)) return;
      _done.add(slot.cell);
      const i = slot.ac;
      if (bgs[i]) slot.cell.style.backgroundColor = bgs[i];
      if (fgs[i]) slot.cell.style.color = fgs[i];
    });
  });
  block.dataset.colBgs = bgs.join(',');
  block.dataset.colFgs = fgs.join(',');
}
window.__applyTableColColors = _applyColColors;

/* placeholder div 생성 — 명시 imgH가 있으면 height 적용, 없으면 정사각형(aspect-ratio: 1/1) */
function _makeImgCellPlaceholder(tr) {
  const h = parseInt(tr?.dataset?.imgH) || 0;
  const ph = document.createElement('div');
  ph.className = 'tbl-img-cell';
  const sizeRule = h > 0 ? `height:${h}px` : 'aspect-ratio:1/1';
  /* ★체커는 «CSS 클래스»에 둔다(.table-block .tbl-img-cell — css/editor-blocks.css).
     인라인이면 직렬화돼 저장본(.gdt)·단독 HTML 배송본에 그대로 실린다 — 편집용 무늬는 배송물이
     아니다. 정본은 .asset-block / .cvb-img-empty / .bn2-img-empty 이고 여기만 안 따르고 있었다
     (EVAL low, 2026-09-21). 크기 규칙은 row 마다 달라 인라인으로 남는다. */
  ph.style.cssText = `${sizeRule};width:100%;cursor:pointer;position:relative;`;
  return ph;
}

/* :img row 변환 — 모든 셀을 placeholder로, 첫 셀에 x 버튼 */
function _convertTableRowToImg(tr) {
  if (!tr || tr.dataset.rowImg === 'true') return;
  tr.dataset.rowImg = 'true';
  tr.style.height = '';
  Array.from(tr.children).forEach(cell => {
    cell.innerHTML = '';
    cell.style.padding = '0';
    cell.style.position = 'relative';
    cell.setAttribute('contenteditable', 'false');
    cell.appendChild(_makeImgCellPlaceholder(tr));
  });
  const xBtn = document.createElement('button');
  xBtn.className = 'tbl-row-img-x';
  xBtn.textContent = '×';
  xBtn.title = 'Remove image row';
  xBtn.style.cssText = 'position:absolute;top:4px;right:4px;width:20px;height:20px;border:none;background:rgba(0,0,0,0.6);color:#fff;border-radius:50%;cursor:pointer;font-size:14px;line-height:1;z-index:2;padding:0;';
  tr.firstElementChild.appendChild(xBtn);
  _bindTableRowImg(tr);
}

/* :img row의 모든 placeholder height 갱신. h=0/falsy → aspect-ratio 1/1 (정사각형 자동) */
function _applyRowImgHeight(tr, h) {
  if (!tr || tr.dataset.rowImg !== 'true') return;
  const phs = tr.querySelectorAll('.tbl-img-cell');
  if (h && h > 0) {
    tr.dataset.imgH = String(h);
    phs.forEach(ph => { ph.style.aspectRatio = ''; ph.style.height = h + 'px'; });
  } else {
    delete tr.dataset.imgH;
    phs.forEach(ph => { ph.style.height = ''; ph.style.aspectRatio = '1 / 1'; });
  }
}
window.__applyTableRowImgHeight = _applyRowImgHeight;
window.__makeImgCellPlaceholder = _makeImgCellPlaceholder;
window.__convertTableRowToImg = _convertTableRowToImg;

/* 이미지 row의 placeholder 더블클릭(파일 피커) + x 버튼(롤백) 바인딩.
   페이지 reload 후 hydrate 시에도 안전하게 호출 가능. */
function _bindTableRowImg(tr) {
  if (!tr || tr.dataset.rowImg !== 'true') return;
  tr.querySelectorAll('.tbl-img-cell').forEach(ph => {
    if (ph._imgBound) return;
    ph._imgBound = true;
    ph.addEventListener('dblclick', e => {
      e.stopPropagation();
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = ev => {
        const file = ev.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          const src = await window.grdAssetSrcFor(ph, reader.result);
          if (!src) return;
          ph.style.backgroundImage = `url(${src})`;
          ph.style.backgroundSize = 'cover';
          ph.style.backgroundPosition = 'center';
          window.scheduleAutoSave?.();
        };
        reader.readAsDataURL(file);
      };
      input.click();
    });
  });
  const xBtn = tr.querySelector('.tbl-row-img-x');
  if (xBtn && !xBtn._imgBound) {
    xBtn._imgBound = true;
    xBtn.addEventListener('click', e => {
      e.stopPropagation();
      _revertTableRowToImg(tr);
      window.scheduleAutoSave?.();
    });
  }
}
window.__bindTableRowImg = _bindTableRowImg;

function _revertTableRowToImg(tr) {
  if (!tr) return;
  delete tr.dataset.rowImg;
  Array.from(tr.children).forEach(cell => {
    cell.innerHTML = '';
    cell.style.removeProperty('padding');
    cell.style.removeProperty('position');
  });
}
window.__revertTableRowToImg = _revertTableRowToImg;

// ③ 「행별 높이」 절 접힘 상태 — 기본 «접힘». 공용 discSec*(js/props/_helpers.js · 키 'tbl-rowh' · 블록 id 별 ⇒ ⌘Z 교체에도 유지).
//    ⚠️dataset 에 두지 않는 이유: UI 상태가 사용자 문서(저장 HTML)에 새어 들어가면 안 된다.

/* 새 칸 하나(열 끝 더함 · 308 가운데 끼우기 한 벌 = window.__tblNewCell) — ref 칸의 class·인라인 꼴을 물려받고 span 은 뺌 · 헤더 = «항목» ·
   place(cell) 로 제자리에 꽂은 «뒤» 그림 행이면 그림 칸(꽂힌 뒤라야 _bindTableRowImg 가 그 칸을 본다). */
function _tblNewCell(ref, isHead, tr, place) {
  const cell = document.createElement(isHead ? 'th' : 'td');
  cell.setAttribute('contenteditable', 'false');
  if (ref) { if (ref.className) cell.className = ref.className; cell.classList.remove('cell-selected'); if (ref.style.cssText) cell.style.cssText = ref.style.cssText; cell.removeAttribute('rowspan'); cell.removeAttribute('colspan'); }
  if (isHead) cell.textContent = '항목';   // ★헤더는 일반 텍스트(2026-09-03 현빈)
  place(cell);
  if (!isHead && tr.dataset.rowImg === 'true') {
    cell.style.padding = '0'; cell.style.position = 'relative';
    cell.appendChild(_makeImgCellPlaceholder(tr)); _bindTableRowImg(tr);
  }
  return cell;
}
window.__tblNewCell = _tblNewCell;

/* 0.9.14 표 7단계 — 칸 수 바꾸기 한 문(블럭 패널 그리드 피커 · 캔버스 손잡이도 이것을 부른다 = window.tblResizeTo).
   옛 ± 단추 넷의 몸통을 한 자리로: 행 = 끝에 더함/뺌(새 행 높이 = rowH 또는 마지막 행 실측) · 열 = 마지막 칸 꼴을 물려받아 더함/뺌(그림 행이면 그림 칸).
   ⌘Z 한 번 = 한 번 고른 것(push-after · 패널 규약). 줄인 칸의 글은 ⌘Z 로 돌아온다.
   ★합친 칸 밀어주기(jj/0914-table-merge-push · 대성 ⑵ · 현빈 17:36) — 옛: 열이 바뀌면 헤더 병합 통째 지움 · 본문 병합이 있으면 거절.
     이제 구글 스프레드시트 규칙(block-factory.js _shiftMergeSpan 한 벌): 이 문은 «끝»에만 더함/뺌이라
     · 끝에 더함 = 합친 칸 오른끝 뒤(바깥) = 무변 · 끝에서 뺌 = 걸친 칸만큼 줄어듦(다 지우면 사라짐)
     · 헤더(mergedHeaderCols · 한 줄) = 열 축 · 본문(td rowspan/colspan) = 열 축·행 축 둘 다 같은 규칙. */
function _tblResizeTo(block, cols, rows) {
  const table = block?.querySelector('.tb-table');
  const tbody = table?.querySelector('tbody');
  if (!tbody) return false;
  const C0 = _tblLogicalColCount(table) || 1;
  const trs = () => [...tbody.querySelectorAll(':scope > tr')];
  const R0 = trs().length;
  cols = Math.max(1, Math.min(32, cols | 0)); rows = Math.max(1, Math.min(500, rows | 0));
  if (cols === C0 && rows === R0) return false;
  const shift = window.__shiftMergeSpan;
  const setSpan = (cell, k, n) => { if (n > 1) cell.setAttribute(k, String(n)); else cell.removeAttribute(k); };
  /* 본문 합친 칸 한 축 밀기 — 앵커마다 [시작, 길이] 를 밀어 길이 0 = 칸 지움 · 그 밖 = span 고침(끝 뺌만 부른다) */
  const shiftBody = (axis, at, k) => {
    const seen = new Set();
    for (const row of window.cellSpanGrid.build(trs())) for (const g of row || []) {
      if (!g || seen.has(g.cell)) continue; seen.add(g.cell);
      const [, n] = axis === 'col' ? shift(g.ac, g.cs, at, k) : shift(g.ar, g.rs, at, k);
      if (n <= 0) g.cell.remove(); else setSpan(g.cell, axis === 'col' ? 'colspan' : 'rowspan', n);
    }
  };
  if (rows < R0) { shiftBody('row', rows, rows - R0); while (trs().length > rows) trs().pop().remove(); }
  while (trs().length < rows) {
    const tr = document.createElement('tr');
    for (let i = 0; i < C0; i++) { const td = document.createElement('td'); td.setAttribute('contenteditable', 'false'); tr.appendChild(td); }
    const rh = parseInt(block.dataset.rowH) || 0;
    const prevH = rh > 0 ? rh : (tbody.lastElementChild ? tbody.lastElementChild.offsetHeight : 0);
    if (prevH > 0) tr.style.height = prevH + 'px';
    tbody.appendChild(tr);
  }
  if (cols !== C0) {
    /* 헤더 — 합친 th 를 논리 칸으로 펴고(채움 칸 = 빈 th) → 열 더함/뺌 → 민 범위로 다시 합침(글 = 첫 칸 그대로) */
    const htr = table.querySelector('thead > tr');
    const hm0 = [];   // 지금 그려진 합친 th(DOM 이 정본 — 데이터 키가 비어 있던 옛 colspan 도 잃지 않는다)
    if (htr) { let c = 0; for (const th of htr.children) { const n = parseInt(th.getAttribute('colspan') || '1', 10) || 1; if (n > 1) hm0.push([c, n]); c += n; } }
    const hm1 = window.__shiftMergedHeaderCols(hm0, cols > C0 ? C0 : cols, cols - C0);
    if (htr) [...htr.children].forEach(th => {
      const n = parseInt(th.getAttribute('colspan') || '1', 10) || 1;
      th.removeAttribute('colspan');
      for (let i = 1; i < n; i++) { const f = th.cloneNode(false); f.textContent = ''; th.after(f); }
    });
    if (cols < C0) { if (htr) while (htr.children.length > cols) htr.lastElementChild.remove(); shiftBody('col', cols, cols - C0); }
    table.querySelectorAll('tr').forEach(tr => {
      const isHead = !!tr.closest('thead');
      const k = isHead ? cols - tr.children.length : cols - C0;   // 본문 = 행마다 논리 칸 C0 → 끝에 cols−C0 개(rowspan 으로 덮인 행도 끝 자리는 비어 있다)
      for (let i = 0; i < k; i++) _tblNewCell(tr.lastElementChild, isHead, tr, (cell) => tr.appendChild(cell));
    });
    if (htr) [...hm1].sort((a, b) => b[0] - a[0]).forEach(([s0, n]) => {
      const th = htr.children[s0]; if (!th) return;
      th.setAttribute('colspan', String(n));
      for (let i = 1; i < n; i++) th.nextElementSibling?.remove();
    });
    if (hm1.length) block.dataset.mergedHeaderCols = JSON.stringify(hm1); else delete block.dataset.mergedHeaderCols;
    if (JSON.stringify(hm0) !== JSON.stringify(hm1)) window.showToast?.(hm1.length ? '헤더 병합을 열 수에 맞춰 줄였어요 · ⌘Z 로 되돌릴 수 있어요' : '지운 열에 걸친 헤더 병합이 사라졌어요 · ⌘Z 로 되돌릴 수 있어요');
    if (block.dataset.colWidths) _applyColRatio(block, block.dataset.colWidths);
    if (block.dataset.style === 'colored') _applyColColors(block);
  }
  window.tblClearSelection?.();
  window.pushHistory?.('표 칸 수');
  window.scheduleAutoSave?.();
  return true;
}
window.tblResizeTo = _tblResizeTo;

/* 0.9.14 표 7단계 — 세로 정렬(dataset.cellVAlign · 없으면 옛 CSS 가운데) · 열/행 간격(dataset.colGap/rowGap · 0 = border-collapse 그대로 = 옛 바이트) */
function _tblApplyGap(block) {
  const table = block.querySelector('.tb-table'); if (!table) return;
  const x = parseInt(block.dataset.colGap) || 0, y = parseInt(block.dataset.rowGap) || 0;
  if (!x) delete block.dataset.colGap;
  if (!y) delete block.dataset.rowGap;
  if (x || y) { table.style.borderCollapse = 'separate'; table.style.borderSpacing = `${x}px ${y}px`; }
  else { table.style.removeProperty('border-collapse'); table.style.removeProperty('border-spacing'); }
}

export function showTableProperties(block) {
  /* 0.9.14 표 S4 — 본문 칸을 고르면 «칸 패널»(prop-table-cell.js · 칸 = 텍스트 블럭 꼴) · 안 고르면 아래 옛 패널 그대로 */
  const _cells = [...block.querySelectorAll('.tb-table > tbody > tr > td.cell-selected')];
  if (_cells.length) return showTableCellProperties(block, _cells);
  const table    = block.querySelector('.tb-table');
  const thead    = table.querySelector('thead');
  const tbody    = table.querySelector('tbody');
  // #5-b: logical col count = 논리 그리드 폭(rowspan/colspan 반영). 병합 없으면 기존과 동일.
  const _logicalColCount = () => _tblLogicalColCount(table) || 2;
  const colCount = _logicalColCount();
  const rowCount = tbody?.querySelectorAll('tr').length || 0;

  // ── mergedHeaderCols dataset 파싱 → 사용자 친화 문자열 "start:span,start:span" ──
  let _curMergesArr = [];
  try {
    const raw = block.dataset.mergedHeaderCols;
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) _curMergesArr = p.filter(it => Array.isArray(it) && it.length >= 2);
    }
  } catch (_) {}
  const curMergesStr = _curMergesArr.map(([s, n]) => `${s}:${n}`).join(',');
  const curStyle      = block.dataset.style || 'default';
  const curAlign      = block.dataset.cellAlign || 'left';
  const curPad        = parseInt(block.dataset.cellPad) || 10;
  const curSize       = parseInt(table.style.fontSize) || 28;
  const curShowHeader = block.dataset.showHeader !== 'false';
  const curHeaderSize = parseInt(block.dataset.headerSize) || 0; // 0 = 본문 크기 상속

  // 신규 옵션 7개 기본값
  const curShowVLines  = block.dataset.showVLines  !== 'false';   // 세로선 (default: true)
  const curShowHLines  = block.dataset.showHLines  !== 'false';   // 수평선 (default: true)
  const curShowOuterX  = block.dataset.showOuterX  !== 'false';   // 외곽 좌우 (default: true)
  const curShowOuterY  = block.dataset.showOuterY  !== 'false';   // 외곽 상하 (default: true)
  const curOuterW      = parseInt(block.dataset.outerWidth) || 1; // 외곽선 두께 (1~6)
  const curRowH        = parseInt(block.dataset.rowH) || 0;       // 행 높이 (0 = auto)
  const curTablePadX   = Math.round(panelRenderedPx(block, 'paddingLeft'));  // 테이블 좌우 패딩 (0~120) · 묶음 B E117 — 그려진 값(새 표는 dataset '0' + 인라인 없음 → CSS .table-block 8px · 옛 표시 0)
  // 색상 옵션
  /* #24 — 키 없는 옛 표는 CSS 폴백이 꼴마다 다르다(editor-blocks.css 스트라이프 #ddd · 보더리스 #eee · 그 밖 #ccc) → 패널도 «그려진 색»을 보인다(옛: 늘 #cccccc) */
  const curLineColor   = block.dataset.lineColor   || ({ stripe: '#dddddd', borderless: '#eeeeee' })[block.dataset.style] || _tblTok('--preset-table-line', '#cccccc');
  const curLineAlpha   = parseAlphaFromColor(curLineColor);
  const curHeaderBg    = block.dataset.headerBg    || _tblTok('--preset-table-header-bg', '#f0f0f0');
  const curHeaderAlpha = parseAlphaFromColor(curHeaderBg);
  const curHeaderColor = block.dataset.headerColor || block.dataset.textColor || _tblTok('--preset-table-text', '#222222');
  const curTextColor   = block.dataset.textColor   || _tblTok('--preset-table-text', '#222222');
  const curTextAlpha   = parseAlphaFromColor(curTextColor);
  const curFontFamily  = block.dataset.fontFamily  || '';
  const curColRatio    = block.dataset.colWidths   || '';
  const eqColRatio     = Array(colCount).fill(1).join(':');   // TABLE-COL-RATIO-EMPTY-01(지디 261228 RR-6) — 비율 안 준 표 = 실제 열 비율(같음) · 37 #grd-col-ratio 처럼 칸에 값
  const curColBgs      = (block.dataset.colBgs || '').split(',').map(s => s.trim()).filter(Boolean);
  const curColFgs      = (block.dataset.colFgs || '').split(',').map(s => s.trim()).filter(Boolean);

  // ── 행별 높이(U5a) ──────────────────────────────────────────────
  // 진실원 = 각 tbody tr 의 인라인 style.height (0/빈값=auto). dataset 배열을 두지 않는 이유:
  //   테이블 블록은 dataset→재렌더가 아니라 «라이브 DOM 을 innerHTML 로 직렬화»하므로 인라인
  //   height 가 저장/로드에 그대로 왕복하고(serializeCleanRoot 가 tr height 를 벗기지 않음),
  //   행 추가/삭제 시 배열 인덱스 정합을 맞출 필요가 없다(높이가 tr 과 함께 이동/소멸).
  //   기존 일괄 rowH 저장본도 이미 모든 tr 이 동일 인라인 height 라 그대로 하위호환된다.
  const _perRowHeightHTML = () => {
    const rows = [...(tbody?.querySelectorAll('tr') || [])];
    if (!rows.length) return '';
    const items = rows.map((tr, ri) => {
      const h = parseInt(tr.style.height) || 0;
      return `<div class="tbl-rowh-item-row" style="display:flex;align-items:center;gap:6px;">
        <span class="prop-sublabel" style="width:40px;font-size:11px;color:#888;">Row ${ri + 1}</span>
        <input type="number" class="prop-number tbl-row-h-item" data-ri="${ri}" min="0" max="400"
               placeholder="${curRowH || 'auto'}" value="${h > 0 ? h : ''}" title="Row height (px, empty = auto)" aria-label="Row ${ri + 1} height" style="width:60px;">
      </div>`;
    }).join('');
    // ③ 행이 많으면 이 목록만으로 패널이 길어진다 → 기본 «접힘», 필요할 때 펼친다(2026-09-03 현빈).
    //    ⚠️hidden 속성 대신 style.display 를 쓴다 — hidden 은 display 클래스에 진다(MEMORY).
    //    ★머리 = 공용 접이 머리 disclosureSectionHtml(3인자 · 쉐브론 한 벌 · right-panel-unify U5 — 옛 자작 머리를 걷었다).
    const _open = discSecOpen(block, 'tbl-rowh');
    return `${disclosureSectionHtml('tbl-rowh-toggle', `Row heights · ${rows.length}`, _open)}
      <div id="tbl-rowh-body" style="display:${_open ? 'block' : 'none'};">
        <div class="prop-row" style="align-items:flex-start;">
          <div class="tbl-rowh-list" style="display:flex;flex-direction:column;gap:4px;flex:1;">${items}</div>
        </div>
      </div>`;
  };

  const rebuildTable = () => {
    const cols = table.querySelector('tr')?.querySelectorAll('th,td').length || 2;
    const rows = [...(tbody?.querySelectorAll('tr') || [])];
    rows.forEach(tr => {
      const cur = tr.querySelectorAll('td').length;
      if (cur < cols) {
        for (let i = cur; i < cols; i++) {
          const td = document.createElement('td');
          td.setAttribute('contenteditable','false');
          tr.appendChild(td);
        }
      } else {
        for (let i = cur; i > cols; i--) tr.lastElementChild?.remove();
      }
    });
    if (thead) {
      const ths = thead.querySelectorAll('th');
      if (ths.length < cols) {
        const tr = thead.querySelector('tr');
        for (let i = ths.length; i < cols; i++) {
          const th = document.createElement('th');
          th.setAttribute('contenteditable','false');
          th.textContent = '항목';   // ★헤더는 일반 텍스트(2026-09-03 현빈) — placeholder 금지
          tr.appendChild(th);
        }
      } else {
        const tr = thead.querySelector('tr');
        for (let i = ths.length; i > cols; i--) tr.lastElementChild?.remove();
      }
    }
    window.pushHistory();
  };

  /* right-panel-unify U5 — 옛 절(Rows / Cols · Column Ratio · Header Merge · Column Colors · Image Row Heights · Header · Style · Borders)을 정본 절로.
     테마 → Type · 헤더 켜기 → Content · 이미지 행 높이 → Size · 행/열·비율·병합·정렬·행 높이 → Layout · 셀 패딩·좌우 여백 → Padding ·
     폰트·글자 크기(본문·헤더) → Typography · 글자색·헤더 배경·칼럼 색 → Fill · 선 → Stroke. 헤더 하위 칸 둘은 «헤더 켜짐» 때만(.tbl-header-ctl).
     prop-hint 는 패널당 ≤2(게이트) — 나머지 안내는 그 칸의 title 로 옮겼다. */
  const _f6 = compTabInScope(block);   // ⑥ F6-a — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(접기·흐림) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="1" width="10" height="10" rx="1"/>
            <line x1="1" y1="4" x2="11" y2="4"/>
            <line x1="5" y1="4" x2="5" y2="11"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Table',
      crumb: window.getBlockBreadcrumb(block),
      id: block.id,
    }),
    sections: [
      /* 0.9.13 234(현빈 00:57 «IAL 은 모든 블럭») — Position 절 머리 = 공용 IAL 단추(툴팁 = 공용 IAL_TITLE · 제 글 0) · 떠 있으면 공용 X/Y(floatPositionRowHTML) · 공용 부품은 부르기만 */
      sec('position', positionSectionHTML({ prefix: 'tbl', flowAlign6: compTabInScope(block), posEl: block }), { headTools: positionHeadToolsHTML({ prefix: 'tbl', ialId: 'tbl-float-toggle', ialOn: block.dataset.overlayBlock === 'true', rotCan: false }) }),
      sec('kind', `
      <div class="prop-row">
        <span class="prop-label">Theme</span>
        <select class="prop-select" id="tbl-style-select">
          <option value="first-col-bold" ${curStyle==='first-col-bold'?'selected':''}>First column bold</option>
          <option value="default"    ${curStyle==='default'   ?'selected':''}>Default</option>
          <option value="stripe"     ${curStyle==='stripe'    ?'selected':''}>Striped rows</option>
          <option value="borderless" ${curStyle==='borderless'?'selected':''}>No stroke</option>
          <option value="colored"    ${curStyle==='colored'   ?'selected':''}>Fill by column</option>
        </select>
      </div>
`),
      sec('content', `
      <div class="prop-row">
        ${checkHTML({ id: 'tbl-show-header', label: 'Header', checked: curShowHeader })}
      </div>
      ${gridPickerHeadHTML({ id: 'tbl-grid', cols: colCount, rows: rowCount, open: discSecOpen(block, 'gridpicker', true) })}   <!-- #214 — 공용 Grid picker 부품(PART-grid-picker-13671 · 옛 «Table (c×r)» 제목·손 라벨 걷음) · id tbl-grid-picker 무변 -->
      <div class="prop-row">
        <span class="prop-label" title="Column ratio">Ratio</span>
        <input type="text" class="prop-input" id="tbl-col-ratio" title="e.g. 1:1:2 → 25/25/50%" aria-label="Column ratio" placeholder="${eqColRatio}" value="${curColRatio || eqColRatio}" style="flex:1 1 0;min-width:0;font-size:11px;height:24px;background:#1a1a1a;color:#e5e5e5;border:1px solid #333;border-radius:4px;padding:0 8px;">
        <button id="tbl-col-ratio-reset" style="height:24px;flex:0 0 auto;padding:0 10px;font-size:11px;white-space:nowrap;background:#262626;color:#e5e5e5;border:1px solid #333;border-radius:4px;cursor:pointer;line-height:1;box-sizing:border-box;">Equal</button>
      </div>
      <div class="prop-row">
        <span class="prop-label" title="Merge header">Merge</span>
        <input type="text" class="prop-input" id="tbl-merge-headers" aria-label="Merge header" placeholder="0:2,3:2" value="${curMergesStr}" title="Merge header (start:span, 0-based, comma-separated)" style="flex:1 1 0;min-width:0;font-size:11px;height:24px;background:#1a1a1a;color:#e5e5e5;border:1px solid #333;border-radius:4px;padding:0 8px;">
      </div>
      <div class="prop-row">
        <span class="prop-label" title="Text align">Align</span>
        <div class="prop-align-group" id="tbl-align-group">
          ${[['left', 'Align left'], ['center', 'Align center'], ['right', 'Align right']].map(([k, lab]) => alignBtn('text', k, { label: lab, active: curAlign === k, attrs: { 'data-align': k } })).join('')}
        </div>
      </div>
      <div class="prop-row">
        <span class="prop-label" title="Text vertical align">Vertical</span>
        <div class="prop-align-group" id="tbl-valign-group">
          ${['top', 'middle', 'bottom'].map((k, i) => alignBtn('object-v', k, { label: ['Align top', 'Align middle', 'Align bottom'][i], title: ['Align top', 'Align middle', 'Align bottom'][i], active: (block.dataset.cellVAlign || 'middle') === k, attrs: { type: 'button', 'data-va': k } })).join('')}
        </div>
      </div>
      ${layoutSlotNumberHTML({ id: 'tbl-col-gap', label: 'Column gap', min: 0, max: 40, value: parseInt(block.dataset.colGap) || 0 })}
      ${layoutSlotNumberHTML({ id: 'tbl-row-gap', label: 'Row gap', min: 0, max: 40, value: parseInt(block.dataset.rowGap) || 0 })}
      ${layoutSlotNumberHTML({ id: 'tbl-rowh-number', label: 'Row height', min: 0, max: 160, value: curRowH })}
      ${_perRowHeightHTML()}`),
      /* ★표준 Layout L2~L4(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 옛 tbl-img-h/rowh/pad/padx 슬라이더 걷음 · 숫자 칸 id·키·범위 무변
         이미지 행·행 높이·셀 패딩(상하) = 블럭 슬롯 숫자(layoutSlotNumberHTML) · 좌우패딩 = 패딩 슬롯 x 만 */
      sec('size', `    ${(() => {
      const imgRows = Array.from(table.querySelectorAll('tr[data-row-img="true"]'));
      if (!imgRows.length) return '';
      return `
      <div id="tbl-img-rows-section">
        ${imgRows.map((tr, i) => {
          const curH = parseInt(tr.dataset.imgH) || 0;
          return `
          ${layoutSlotNumberHTML({ id: `tbl-img-h-num-${i}`, label: `Image row ${i + 1}`, min: 0, max: 600, value: curH })}`;   /* 0 = 정사각형 자동 */
        }).join('')}
      </div>`;
    })()}
`),
      /* ★C8 A(현빈 13108 L4 · 13077 · 12829) — 옛 Layout 몸(비율·병합·글 정렬·세로 정렬·열/행 간격·행 높이) = 표 전용 칸 → Component Content 끝(id·키·배선 무변 · 자리만) · 표 Layout 절 없음 */

      sec('padding', `${layoutSlotNumberHTML({ id: 'tbl-pad-number', label: 'Cell pad', min: 0, max: 40, value: curPad })}${layoutPadSlotHTML({ xId: 'tbl-padx-number', x: curTablePadX, max: 120 })}`),
      sec('appearance', appearanceSectionHTML({ prefix: 'tbl', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: _f6 }), { fold: _f6 ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'tbl' }) }),   // A4 Opacity 만 · F6-a 깃발 = 모서리 칸 흐림+까닭(표는 반지름 키 없음 · 새 키 0)
      sec('typography', `
      ${buildTypographySectionHtml({
        p: 'tbl', bare: true, size: curSize, sizeMin: 12, sizeMax: 60,
        font: curFontFamily, showWeight: false, showStyleGroup: false,   // #213 폰트 줄 = 공용 Font 피커(옛 표 전용 select 걷음 · 키 fontFamily·--tbl-font-family 그대로)
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,
      })}`, _f6 ? { std: true, fold: 'open' } : {}),   // F6-a 256·419 — 머리 공용 접기(typography_v1.10) · 글꼴 select(tbl-font-family)는 표 전용 목록이라 그대로(키 fontFamily 꼴 무변)   /* ★C7 13320(현빈 · 지디) — 크기 = 공용 buildTypographySectionHtml «크기 칸만»(id tbl-size-number = 공용 <p>-size-number 그대로 · 키 fontSize 무변) · 글꼴 select(tbl-font-family · 표 전용 목록) = 위 줄 그대로 · 슬라이더 둘·배선 걷음(std128 «슬라이더 0») · 둘째 크기(헤더 tbl-header-size-number) = Component(special 맨 위 · 13073 T1) */
      /* C7 13320(현빈 · 지디 · 탑) — Fill 사본 → 공용 fillSectionHTML: 글자색 = 표준 칠 줄(칸 id tbl-text·배선 무변 · 눈 = 곧 지원 · − 막힘 = 글자가 안 보임) · 헤더 배경 = 아래 슬롯(.tbl-header-ctl·id tbl-header-bg 무변)
         칼럼 색(colored 표 전용 · 사본에만 있던 칸) = Component(special 「Column Colors」 · id tbl-col-bg/fg-N·배선 무변 · 자리만) */
      sec('fill', fillSectionHTML({ prefix: 'tbl-fill', std: true, removeWhy: textRemoveWhy(block), colorHtml: colorFieldHTML({ idPrefix: 'tbl-text', hex: _rgbToHex(curTextColor), alpha: curTextAlpha }),
        }), { std: true, fold: _f6 ? 'open' : undefined }),   // F6-a 128 — 머리 공용 접기(fill_v1.11)
      /* #217+#218 T1-15360-7-9·7-10(COMP-T1-TRIAGE · 브릿지 Tail 꼴) — 헤더 칸을 한 절 «Header» 로: 크기 · Header fill(Fill 절 밑 슬롯에서 옮김 · id·키 무변) · 글자색 · 글꼴(밑줄 칸 걷음 · 지디) · 헤더 끄면 절 안 칸 숨김 그대로 */
      sec('special', `<div class="tbl-header-ctl" style="display:${curShowHeader ? '' : 'none'}">
    <div class="tbl-header-ctl" style="display:${curShowHeader ? '' : 'none'}" title="0 = inherit body size">${layoutSlotNumberHTML({ id: 'tbl-header-size-number', label: 'Header text size', min: 0, max: 60, value: curHeaderSize }).replace('<span class="prop-label">Header text size</span>', '<span class="prop-label" title="Header text size">Header size</span>')}</div>
    <div class="prop-color-row"><span class="prop-label">Header fill</span>${colorFieldHTML({ idPrefix: 'tbl-header-bg', hex: _rgbToHex(curHeaderBg), alpha: curHeaderAlpha })}</div>
    <div class="prop-color-row"><span class="prop-label">Text color</span>${colorFieldHTML({ idPrefix: 'tbl-header-text', hex: _rgbToHex(curHeaderColor), alpha: parseAlphaFromColor(curHeaderColor) })}</div>
    <div class="prop-row"><span class="prop-label">Font</span><select class="prop-select" id="tbl-header-font">${TBL_FONTS.map(([v, n]) => `<option value="${v}"${(block.dataset.headerFont || '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  </div>`, { title: 'Header' }),
      ...(curStyle === 'colored' ? [sec('special', `
      <div id="tbl-col-colors-section">
      ${Array.from({ length: colCount }, (_, i) => `
        <div class="prop-row" style="gap:4px;">
          <span class="prop-label" style="width:48px;">Column ${i + 1}</span>
          <input type="color" class="prop-color-input" id="tbl-col-bg-${i}"
                 value="${curColBgs[i] || _tblTok('--preset-table-col-bg', '#f5f5f5')}"
                 title="Column ${i + 1} fill" aria-label="Column ${i + 1} fill"
                 style="width:32px;height:24px;padding:0;border:1px solid #333;background:transparent;cursor:pointer;">
          <input type="color" class="prop-color-input" id="tbl-col-fg-${i}"
                 value="${curColFgs[i] || _tblTok('--preset-table-text', '#222222')}"
                 title="Column ${i + 1} text color" aria-label="Column ${i + 1} text color"
                 style="width:32px;height:24px;padding:0;border:1px solid #333;background:transparent;cursor:pointer;">
        </div>
      `).join('')}
      </div>`, { title: 'Column Colors' })] : []),   // 칼럼 색 = colored 표만(빈 절 0 · null 을 넣으면 절 목록 읽는 곳이 .key 에서 넘어짐)
      /* ★표준 Stroke 부품(현빈 261123 · 8910 strokestd2 12 · 지디 판정) — 머리 ＋/− 안 그림 · ★켬/끔 정본 = 옛 선 토글 넷(edge-select 슬롯 · 단계 4 에서 10단추로)
         표준 칸 = 선 색 + 굵기(외곽두께 1~6 · 하한 1 그대로) · 위치 = 가운데 막힘(.tb-table border-collapse:collapse = 선이 경계 가운데 · editor-blocks.css 실측) · 옛 id 지킴 */
      sec('stroke', strokeSectionHTML({ prefix: 'tbl-stroke', pop: { why: STROKE_POP_WHY.css, styleWhy: STROKE_POP_WHY.soon }, color: _rgbToHex(curLineColor), alpha: curLineAlpha, width: curOuterW, maxWidth: 6, minWidth: 1, align: 'center', canAlign: false,
        alignWhy: '위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 가운데', bodyId: 'tbl-stroke-body', widthId: 'tbl-outerw-number', colorId: 'tbl-line',
        slotsBelow: edgeSelectHTML({ prefix: 'tbl-stroke', edges: TBL_EDGES, on: _tblEdgesOn(block), extraPresets: ['outer-y'] }) }), { fold: _f6 ? 'open' : undefined }),   // F6-a 196 — 머리 = 접기만(현빈 13540 ⑨ · ＋/− 없음 = 켬/끔은 edge-select 그대로)   // 단계 4: 옛 선 토글 넷 → edge-select(시안 12 · 변 6 · 좌우/상하 = 키 하나라 같이 움직임)
    ],
  });
  window.wireFloatToggle?.({ block, buttonId: 'tbl-float-toggle', rerender: () => { showTableProperties(block); window.showHandlesFor?.(block); } });   // 0.9.13 234 IAL
  window.wireFloatPosition?.({ block, xId: 'tbl-x-number', yId: 'tbl-y-number' });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  /* 헤더 표시/숨기기 */
  document.getElementById('tbl-show-header').addEventListener('change', e => {
    const show = e.target.checked;
    block.dataset.showHeader = show ? 'true' : 'false';
    if (thead) thead.style.display = show ? '' : 'none';
    // 헤더 OFF면 하위 컨트롤(글자크기/배경색) 숨김 — 섹션 펼쳐볼 필요 없이 토글식
    propPanel.querySelectorAll('.tbl-header-ctl').forEach(hc => { hc.style.display = show ? '' : 'none'; });
    window.pushHistory();
  });

  /* 헤더 병합 (mergedHeaderCols) — 입력 형식 "start:span,start:span"
     - 빈 값 / 지우기 버튼 → dataset 제거 + thead 단순 재구성
     - 정상 입력 → window.updateTableBlock(id, { mergedHeaderCols: arr }) 호출 (검증/렌더 통합) */
  /* ★264(261029 지디 12:2x 처방) — «꼴 틀린 토큰»과 «빈 입력»을 가른다.
     전에는 꼴 틀린 토큰(abc)을 말없이 버려 [] 를 만들었고, 그 [] 가 updateTableBlock 의 «explicit clear» 로 가서
     있던 머리 병합이 지워졌다(abc 가 «지우기»로 둔갑 · 앱 ×3).
     ⇒ 토큰 하나라도 꼴이 틀리면 null(= 적용 안 함). ★«0:2,abc» 같은 부분 실패도 전부 거절한다 — 맞는 것만 살리면
       «말없이 바꾼다» 꼴이 남는다(⑷ 판정). 빈 값 / 지우기 단추는 그대로 [] = explicit clear(설계 · ⛔죽이지 마라).
     재는 자 = tests/unit/table-merge-parse-264.test.mjs */
  const _parseMergesStr = (str) => {
    const out = [];
    for (const tok of String(str || '').split(',').map(s => s.trim()).filter(Boolean)) {
      const m = tok.match(/^(\d+)\s*:\s*(\d+)$/);
      if (!m) return null;
      out.push([parseInt(m[1], 10), parseInt(m[2], 10)]);
    }
    return out;
  };
  const _applyMergeInput = (raw) => {
    const arr = _parseMergesStr(raw);
    if (arr === null) {
      /* 꼴 틀린 입력 — 적용하지 않는다. 알림·원복은 아래 «범위 밖» 실패 길과 같은 꼴(토스트 + 패널 재렌더 · 238·276). */
      console.warn('[table-merge] 꼴 틀린 입력 — 적용 안 함(기존 병합 그대로):', JSON.stringify(String(raw ?? '')).slice(0, 80));
      window.showToast?.(`⚠️ 「${String(raw).trim().slice(0, 20)}」: 쓸 수 없는 값이에요 — 「시작:칸수」 형식으로 적어 주세요(예: 0:2) · 이전 값으로 되돌렸어요`);
      try { showTableProperties(block); } catch (_) {}
      return;
    }
    if (typeof window.updateTableBlock !== 'function') return;
    /* 한 칸(0:1)은 병합이 아니라 정규화가 버린다 — 있던 병합이 말없이 풀리니 먼저 말한다(현빈 결정 11-03 ②). 지우는 동작은 그대로. 지우기 단추·빈 칸은 뜻이 분명해 말 없음. */
    if (arr.some(([, n]) => n < 2) && JSON.parse(block.dataset.mergedHeaderCols || '[]').length) {
      window.showToast?.(`⚠️ 「${String(raw).trim().slice(0, 20)}」: 한 칸은 병합이 아니에요 — 병합을 풀었어요 · ⌘Z 로 되돌릴 수 있어요`);
    }
    const res = window.updateTableBlock(block.id, { mergedHeaderCols: arr });
    if (res && res.ok === false) {
      // 사용자에게 알림(토스트 · 238·276) + 패널 재렌더로 입력값 원복
      console.warn('[table-merge] update failed:', res.code, res.message);
      window.showToast?.(`⚠️ 「${String(raw).trim().slice(0, 20)}」: 이 표는 ${_tblLogicalColCount(table)}열이라 적용할 수 없어요 · 이전 값으로 되돌렸어요`);
    }
    // 패널 재렌더 (입력값 정규형 반영)
    try { showTableProperties(block); } catch (_) {}
  };
  const mergeInput = document.getElementById('tbl-merge-headers');
  mergeInput?.addEventListener('change', e => _applyMergeInput(e.target.value));
  /* #216 — 옛 [지우기] 단추 걷음(빈 칸 change = 말없이 풂 · 본문 칸 풀기 = ⌘M) */

  /* 컬럼 비율 */
  const ratioInput = document.getElementById('tbl-col-ratio');
  ratioInput?.addEventListener('change', e => {
    const raw = e.target.value;
    const cols = _tblLogicalColCount(table);
    if (raw.trim() && !parseRatioStrict(raw, cols)) {   // 거절 — 값·이력 그대로(현빈 결정 11-03)
      noticeRatioRejected(raw, cols);
      e.target.value = block.dataset.colWidths || curColRatio || Array(cols).fill(1).join(':');
      return;
    }
    _applyColRatio(block, raw);
    e.target.value = block.dataset.colWidths || Array(cols).fill(1).join(':');   // 빈 칸 = 비율 풂 → 같음 표시(RR-6)
    syncRatioReset(ratioReset, (block.dataset.colWidths || '').split(':').filter(Boolean));
    window.pushHistory();
    window.scheduleAutoSave?.();
  });
  const ratioReset = document.getElementById('tbl-col-ratio-reset');
  syncRatioReset(ratioReset, (block.dataset.colWidths || '').split(':').filter(Boolean));   // RR-1·5 그릴 때 · ⌘Z = 패널 다시 그림
  ratioReset?.addEventListener('click', () => {
    if (ratioReset.getAttribute('aria-disabled') === 'true') return;   // 이미 기본 = 무반응 · 이력 0
    const cols = table.querySelector('tr')?.querySelectorAll('th,td').length || 1;
    const equal = Array(cols).fill(1).join(':');
    if (ratioInput) ratioInput.value = equal;
    _applyColRatio(block, equal);
    syncRatioReset(ratioReset, (block.dataset.colWidths || '').split(':').filter(Boolean));
    window.pushHistory();
    window.scheduleAutoSave?.();
  });

  /* 스타일 */
  document.getElementById('tbl-style-select').addEventListener('change', e => {
    block.dataset.style = e.target.value;
    _applyColColors(block);    // colored면 색 적용, 아니면 cleanup
    showTableProperties(block); // Column Colors 섹션 토글 위해 패널 재렌더
    window.pushHistory();
  });

  /* 컬럼별 색 picker */
  if (curStyle === 'colored') {
    const refreshFromInputs = () => {
      const cols = table.querySelector('tr')?.querySelectorAll('th,td').length || 0;
      const bgs = [], fgs = [];
      for (let i = 0; i < cols; i++) {
        bgs.push(document.getElementById(`tbl-col-bg-${i}`)?.value || _tblTok('--preset-table-col-bg', '#f5f5f5'));
        fgs.push(document.getElementById(`tbl-col-fg-${i}`)?.value || _tblTok('--preset-table-text', '#222222'));
      }
      _applyColColors(block, bgs, fgs);
      window.scheduleAutoSave?.();
    };
    const cols = table.querySelector('tr')?.querySelectorAll('th,td').length || 0;
    for (let i = 0; i < cols; i++) {
      document.getElementById(`tbl-col-bg-${i}`)?.addEventListener('input', refreshFromInputs);
      document.getElementById(`tbl-col-fg-${i}`)?.addEventListener('input', refreshFromInputs);
    }
    // 첫 진입 시 dataset이 비어 있으면 기본색으로 채우고 적용
    if (!block.dataset.colBgs) _applyColColors(block);
  }

  /* Image Row Heights — :img row마다 한 칸(표준 Layout 배선: input = 범위 안이면 바로 · change = 잘라 + undo 1액션 · 빈 칸 = 옛 값 · 라벨 끌기) */
  Array.from(table.querySelectorAll('tr[data-row-img="true"]')).forEach((tr, i) => {
    wireLayoutSection({ w: { numberId: `tbl-img-h-num-${i}`, min: 0, max: 600, apply: (n) => { _applyRowImgHeight(tr, n); window.scheduleAutoSave?.(); } } });
  });

  /* 0.9.14 표 7단계 — 칸 수 피커(#214 = 새 그리드와 같은 공용 Grid picker 부품 · 최대 8) */
  wireGridPicker({ id: 'tbl-grid', onPick: (nCols, nRows) => { if (_tblResizeTo(block, nCols, nRows)) showTableProperties(block); }, onToggle: () => discSecToggle(block, 'gridpicker', true) });   // #214 공용 부품(최대 8)
  const _tgp = document.getElementById('tbl-grid-picker'); if (_tgp) _tgp.title = 'Over 8×8: add rows with ＋ on canvas · shrinking drops cut cell text (⌘Z restores)';   // 옛 고르개 까닭 툴팁 그대로(글 = train c0264d9e7 영어)
  propPanel.querySelector('[data-grid-picker="tbl-grid"] .ui-s2-cell > span')?.setAttribute('title', 'Double-click a cell to edit its text.');   // #215 힌트 줄 뺌 → 뜻 = 그 자리 라벨 title(옛 «Table (c×r)» 라벨 title 자리 · train #215 와 merge)
  /* 세로 정렬 — 새 키 cellVAlign(가운데 = 키 없음 = 옛 CSS 그대로) */
  propPanel.querySelectorAll('#tbl-valign-group [data-va]').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.va === 'middle') delete block.dataset.cellVAlign; else block.dataset.cellVAlign = btn.dataset.va;
    propPanel.querySelectorAll('#tbl-valign-group [data-va]').forEach(b => b.classList.toggle('active', b === btn));
    window.pushHistory?.('표 세로 정렬');
  }));
  /* 열·행 간격 — 0 = border-collapse 그대로(옛 바이트) */
  for (const [id, key] of [['tbl-col-gap', 'colGap'], ['tbl-row-gap', 'rowGap']]) {
    wireLayoutSection({ w: { numberId: id, min: 0, max: 40, apply: (v) => { block.dataset[key] = String(v); _tblApplyGap(block); } } });
  }

  /* 정렬 */
  document.querySelectorAll('#tbl-align-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const align = btn.dataset.align;
      block.dataset.cellAlign = align;
      table.querySelectorAll('th, td').forEach(cell => cell.style.textAlign = align);
      document.querySelectorAll('#tbl-align-group .prop-align-btn').forEach(b => b.classList.toggle('active', b === btn));
      window.pushHistory();
    });
  });

  /* 폰트 크기 */
  const applySize = v => {
    table.style.fontSize = v + 'px';
    block.dataset.fontSize = v;
    document.getElementById('tbl-size-number').value = v;
  };
  document.getElementById('tbl-size-number').addEventListener('change', e => { applySize(parseInt(e.target.value)); window.pushHistory(); });   // C7 13320 — 슬라이더 걷음(키 fontSize 무변)

  /* 헤더 글자 크기 (0 = 본문 크기 상속) */
  const applyHeaderSize = v => {
    if (v > 0) {
      block.dataset.headerSize = v;
      block.style.setProperty('--tbl-header-size', v + 'px');
    } else {
      delete block.dataset.headerSize;
      block.style.removeProperty('--tbl-header-size');
    }
    document.getElementById('tbl-header-size-number').value = v;
  };
  document.getElementById('tbl-header-size-number').addEventListener('change', e => { applyHeaderSize(parseInt(e.target.value)); window.pushHistory(); });   // C7 13320 — 둘째 크기 = Component · 슬라이더 걷음(키 headerSize 무변)

  /* 셀 여백 (상하) */
  const applyPad = v => {
    block.dataset.cellPad = v;
    table.querySelectorAll('th, td').forEach(cell => { cell.style.padding = v + 'px 16px'; });
  };
  wireLayoutSection({ w: { numberId: 'tbl-pad-number', min: 0, max: 40, apply: applyPad } });

  /* 행 높이 */
  const applyRowH = v => {
    block.dataset.rowH = v;
    // tbody tr만 적용 (thead는 헤더 표시 옵션과 분리하여 자동 높이 유지)
    table.querySelectorAll('tbody tr').forEach(tr => {
      tr.style.height = v > 0 ? v + 'px' : '';
    });
    // thead도 높이 일관성을 위해 동일 적용
    table.querySelectorAll('thead tr').forEach(tr => {
      tr.style.height = v > 0 ? v + 'px' : '';
    });
    // 일괄 설정은 전 행의 인라인 height 를 v 로 덮어씀 → 행별 입력도 동기화(개별값 무효화)
    propPanel.querySelectorAll('.tbl-row-h-item').forEach(inp => { inp.value = v > 0 ? v : ''; });
  };
  wireLayoutSection({ w: { numberId: 'tbl-rowh-number', min: 0, max: 160, apply: applyRowH } });

  /* 행별 높이 — 각 tbody tr 의 인라인 height 개별 조정 (진실원=인라인 style.height) */
  propPanel.querySelectorAll('.tbl-row-h-item').forEach(inp => {
    inp.addEventListener('change', e => {
      const ri = parseInt(e.target.dataset.ri);
      const rows = tbody.querySelectorAll('tr');
      const tr = rows[ri];
      if (!tr) return;
      let v = parseInt(e.target.value);
      if (!Number.isFinite(v) || v <= 0) { tr.style.height = ''; e.target.value = ''; }
      else { v = Math.min(400, v); tr.style.height = v + 'px'; e.target.value = v; }
      window.pushHistory();
    });
  });

  /* ③ 「행별 높이」 절 펼침/접힘 — 재렌더 없이 그 자리에서 토글(입력값·포커스 보존) */
  const _rowhToggle = document.getElementById('tbl-rowh-toggle');
  if (_rowhToggle) {
    _rowhToggle.setAttribute('aria-expanded', String(discSecOpen(block, 'tbl-rowh')));   // 공용 3인자 머리엔 aria 가 없다 — 이 절은 원래 달았다(접근성 유지)
    const _flip = () => {
      const body = document.getElementById('tbl-rowh-body');
      if (!body) return;
      const next = discSecToggle(block, 'tbl-rowh');   // 행 추가/삭제·⌘Z 로 패널이 재생성돼도 유지
      body.style.display = next ? 'block' : 'none';
      _rowhToggle.setAttribute('aria-expanded', String(next));
      _rowhToggle.title = next ? 'Collapse' : 'Expand';
      const sv = _rowhToggle.querySelector('svg');
      /* ⛔각도 식은 disclosureChevronHtml(_helpers.js)과 «같은 값»이어야 한다 — 갈리면 첫 클릭에 그림이 튄다.
         쉐브론이 «아래» 그림이라 접힘 = -90°(오른쪽) · 펼침 = 0°(아래). */
      if (sv) sv.style.transform = `rotate(${next ? 0 : -90}deg)`;
    };
    _rowhToggle.addEventListener('click', _flip);
    _rowhToggle.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); _flip(); }
    });
  }

  /* 세로선 / 수평선 / 외곽 좌우 / 외곽 상하 토글 */
  /* 단계 4 — 선 켬/끔 = edge-select(옛 bindLineToggle 넷과 같은 쓰기: 'true'/'false' · push-after) */
  wireEdgeSelect({ prefix: 'tbl-stroke', edges: TBL_EDGES, links: TBL_EDGE_LINKS, read: () => new Set(_tblEdgesOn(block)),
    write: (set) => { for (const [k, e] of TBL_EDGE_KEYS) block.dataset[k] = set.has(e) ? 'true' : 'false'; block.dataset.tblEdgesV = '2'; },   // 378 표지(지디 판 ◑) — 프리셋 누를 때만 붙음(열기·저장만으론 0) · 표지 있는 표만 css 새 그림(안 세로선만 · colored·stripe 머리줄 밑)   // TABLE-BORDER-PRESET-ALL-OUTER-MISSING-01(지디 ⓑ 넓힘) — 누르면 네 키 다 명시('true'·'false') · 옛 «바뀐 키만»은 키 없는 표(JS = 켬 · css colored = 명시 'true' 만 그림)에서 켬 프리셋이 아무것도 안 써 바깥 선 0 · 안 누른 옛 문서 = 무변
    commit: () => window.pushHistory() });

  /* 외곽선 두께 */
  const applyOuterW = v => {
    block.dataset.outerWidth = v;
    block.style.setProperty('--tbl-outer-w', v + 'px');
    document.getElementById('tbl-outerw-number').value = v;
  };
  /* 표준 Stroke 부품 배선 — 어댑터 = 옛 applyOuterW·wireColorField('tbl-line') 쓰기 그대로(push-after) · 머리 없음(켬/끔 = 선 토글 넷) */
  wireStrokeSection({ prefix: 'tbl-stroke', alpha: curLineAlpha, maxWidth: 6, minWidth: 1, widthId: 'tbl-outerw-number', colorId: 'tbl-line',
    adapter: { color: (c) => { block.dataset.lineColor = c; block.style.setProperty('--tbl-line-color', c); }, width: applyOuterW, commit: () => window.pushHistory?.() } });

  /* 테이블 좌우 패딩 (block 자체 padding 으로 적용 — tb-table width:100%이라 자동으로 좁아짐) */
  const applyTablePadX = v => {
    block.dataset.tablePadX = v;
    block.style.paddingLeft  = v + 'px';
    block.style.paddingRight = v + 'px';
    window._showPadXHint?.(block, v);   // 15366 7-4 — 프레임·섹션과 같은 띠(css editor-canvas.css 표 선택자)
  };
  wireLayoutSection({ w: { numberId: 'tbl-padx-number', min: 0, max: 120, apply: applyTablePadX } });
  /* #212(지디 판 · Figma 꼴) — 좌우 패딩 칸에 포커스·호버 있는 «동안» 띠 켬 · 둘 다 나가면 거둠 · 포커스가 나가면(Esc·Tab·딴 데 클릭) 마우스가 칸 위에 남아도 끔 */
  { const fx = document.getElementById('tbl-padx-number'); let hov = false, foc = false;
    const sync = () => { window.holdPadHint?.(fx, hov || foc); if (hov || foc) window._showPadXHint?.(block, parseFloat(block.style.paddingLeft) || 0); };
    fx?.addEventListener('mouseenter', () => { hov = true; sync(); });
    fx?.addEventListener('mouseleave', () => { hov = false; sync(); });
    fx?.addEventListener('focus', () => { foc = true; sync(); });
    fx?.addEventListener('blur', () => { foc = hov = false; sync(); }); }
  wireAppearanceSection({ op: { numberId: 'tbl-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // A4 — 계약(갈래 E) 없으면 그리기 0

  /* 선 색 — CSS var --tbl-line-color */

  /* 헤더 배경색 — CSS var --tbl-header-bg */
  wireColorField('tbl-header-bg', {
    initialAlpha: curHeaderAlpha,
    onApply: (c) => {
      block.dataset.headerBg = c;
      block.style.setProperty('--tbl-header-bg', c);
    },
    onCommit: () => window.pushHistory?.(),
  });

  /* 글자색 — 셀 편집 중 부분 선택이 있으면 그 선택만 <span style="color">,
     아니면 테이블 전체 기본 글자색(--tbl-text-color). (Figma "b" 정책 = 부분/전체 분기)
     ★셀 부분 색은 전역 window.applyColorToSelection 헬퍼 재사용(text-block과 동일 primitive). */
  /* ★선택 저장은 js/props/_text-selection.js 한 벌(TX1 · 2026-10-03). 옛 _cellSel 은 onCommit 에서 null 로
     «버려서» 두 번째 색 조작이 표 기본색으로 빠졌다(TX1 측정 표 칸 2회). 적용한 span 으로 저장 범위를 «바꾼다». */
  wireColorField('tbl-text', {
    initialAlpha: curTextAlpha,
    onApply: (c) => {
      // 셀 부분 선택 활성 → 그 선택만 색(범위가 이미 span 하나 전체면 그 span 을 다시 쓴다 — 겹 span 금지)
      const span = withTextSelection((range, host) => {
        if (!range || !host.matches('td, th')) return null;
        return window.applyColorToSelection?.(c, host, range, spanExactlyCovering(range))?.span || null;
      }, { within: block });
      if (span) return;
      // 무선택 → 테이블 전체 기본 글자색
      block.dataset.textColor = c;
      block.style.setProperty('--tbl-text-color', c);
    },
    onCommit: () => {
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    },
  });

  /* #217+#218 — 헤더 글자색 · 글꼴 = 헤더(thead)만(키 headerColor·headerFont · 밑줄 칸은 걷음 = 머리줄 밑 선은 #209·#378 안 가로선 프리셋 몫 · 지디 · 변수 --tbl-header-color·--tbl-header-font · 기본 = 없음 = 옛 바이트) */
  wireColorField('tbl-header-text', {
    initialAlpha: parseAlphaFromColor(curHeaderColor),
    onApply: (c) => { block.dataset.headerColor = c; block.style.setProperty('--tbl-header-color', c); },
    onCommit: () => window.pushHistory?.(),
  });
  document.getElementById('tbl-header-font').addEventListener('change', e => {
    const v = e.target.value || '';
    if (v) { block.dataset.headerFont = v; block.style.setProperty('--tbl-header-font', v); }
    else { delete block.dataset.headerFont; block.style.removeProperty('--tbl-header-font'); }
    window.pushHistory?.();
  });
  /* 폰트 — CSS var --tbl-font-family */
  wireFontPicker({ root: propPanel, p: 'tbl', getCurrent: () => block.dataset.fontFamily || '', onPick: (raw) => {   // #213 위젯 = 공용(_font-picker.js) · 적용만 표 몫(옛 select change 와 같은 쓰기)
    const v = raw || '';
    block.dataset.fontFamily = v;
    if (v) block.style.setProperty('--tbl-font-family', v);
    else   block.style.removeProperty('--tbl-font-family');
    window.pushHistory?.();
  } });
}


window.showTableProperties = showTableProperties;

/* ══ 단계 4 — 표 edge-select 어댑터(§4c 실측 11a67a399) ══ 변 ↔ 옛 키(넷 다 기본 켬 · 'false' 만 끔): inner-v = showVLines · inner-h = showHLines · left+right = showOuterX · top+bottom = showOuterY */
const TBL_FONTS = [['', 'Default'], ["'Pretendard', sans-serif", 'Pretendard'], ["'Noto Sans KR', sans-serif", 'Noto Sans KR'], ["'Spoqa Han Sans Neo', sans-serif", 'Spoqa Han Sans'], ["'Inter', sans-serif", 'Inter'], ["'Roboto', sans-serif", 'Roboto'], ["'Helvetica Neue', sans-serif", 'Helvetica'], ['Georgia, serif', 'Georgia'], ["'Times New Roman', serif", 'Times'], ['monospace', 'Monospace']];   // 헤더 글꼴(tbl-header-font · 키 headerFont) — 본문 tbl-font-family 목록과 같은 값 · shortcut: 본문 줄은 #213(f3) 이 공용 Font 피커로 바꾸는 중이라 안 묶음, #213 들어온 뒤 헤더도 같은 피커로
const TBL_EDGES = ['top', 'right', 'bottom', 'left', 'inner-h', 'inner-v'];
const TBL_EDGE_LINKS = [['left', 'right'], ['top', 'bottom']];
const TBL_EDGE_KEYS = [['showVLines', 'inner-v'], ['showHLines', 'inner-h'], ['showOuterX', 'left'], ['showOuterY', 'top']];
/* 378 ⓒ(지디 판) — colored 표는 «키 없음 = 바깥 좌우 끔»(css 가 명시 true 만 그림 · 옛 문서 보임 무변) · 다른 스타일은 옛 뜻(키 없음 = 켬) · Figma export-figma-json.js 표 outer.x 도 같은 뜻 */
const _tblEdgeOn = (d, k) => (d[k] == null ? d.style !== 'colored' : d[k] !== 'false');   // k = showOuterX(좌우 · ⓒ) · showOuterY(위·아래) · showHLines·showVLines(안 선 · 378 ⓐ 지디 판) — css colored 는 넷 다 명시 true 만 그림(칸 border 0 · 머리줄 밑도 h-lines true 의 tr 선뿐)
function _tblEdgesOn(block) {
  const d = block.dataset, on = [];
  if (_tblEdgeOn(d, 'showOuterY')) on.push('top', 'bottom');
  if (_tblEdgeOn(d, 'showOuterX') || (d.style === 'colored' && d.tblEdgesV !== '2' && d.showVLines === 'true')) on.push('left', 'right');   // 378 표지(지디 · 미카사3 곁) — 표지 없는 옛 colored + 세로선 켬 = 칸 border 로 바깥 좌우 보임 → 패널도 켬(보이는 대로 · Figma (나) 같은 잣대 · 읽기만 · 키 쓰기 0)
  if (_tblEdgeOn(d, 'showHLines')) on.push('inner-h');
  if (_tblEdgeOn(d, 'showVLines')) on.push('inner-v');
  return on;
}
