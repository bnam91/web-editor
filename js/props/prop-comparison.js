// prop-comparison.js — 비교 블록 우측 프로퍼티 패널 (N칼럼: 1:1, 1:1:1 …)
import { propPanel } from '../globals.js';
import { blockHeaderHTML, stdFold } from './_helpers.js';
import { renderPanel, sec, expandSection, compTabInScope } from './_panel-frame.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A2 · A4 Opacity)
import { layoutPadSlotHTML, layoutGapSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L3·L4 · C1)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { colorFieldHTML, wireColorField } from './color-picker.js';
import { fillSectionHTML } from './_fill-section.js';   // C7 13320 — 표준 Fill 공용
import { buildTypographySectionHtml } from './_typo-section.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position(std128 W5 · 회전 없음 = rotCan false · 그리드 선례)   // B2 — 칸 판 글 서식 = 표준 부품 끼움(손 0 · 탑 표준 절)
import { wireFontPicker } from './_font-picker.js';
import { _num, getComparisonCols, getComparisonFeaturedIdx, setComparisonCols, cmpEmptyRow, cmpEmptyRows, CMP_HD_HINT, cmpGetActiveCell, cmpPickRowImage, cmpRowHeights, cmpCapShown } from '../blocks/comparison-block.js';
/* ★1017t1c4 — 행 높이의 바닥·천장과 «쓰는 한 벌». 캔버스 행 경계 드래그(overlay-handles.js)와 ★같은 함수·같은 수를 쓴다.
   ⛔여기 16·400 을 다시 적지 마라(그 둘이 갈리면 「패널에서는 되는데 끌면 다른 값」이 된다). */
import { CMP_ROW_H_MIN, CMP_ROW_H_MAX, setCmpRowHeight } from '../grid-cell-resize.js';
import { panelRenderedColor } from './_panel-rendered.js';
import { redactSectionHTML, wireRedactSection, normalizeRedact } from '../effects/image-redact.js';   /* ★1012t1D4 셀 이미지 「블러 (Redact)」 — 에셋과 같은 공용 절(C1) */
/* 표준 Typography 크기칸 하나(그래프 prop-graph.js _typoSize 선례) — 부위 이름은 칸 위 field-label · 숫자칸 id = <p>-size-number */
const _typoSize = (p, label, size, sizeMin, sizeMax) => `
      <span class="prop-field-label">${label}</span>${buildTypographySectionHtml({
        p, bare: true, size, sizeMin, sizeMax,
        showFont: false, showWeight: false, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,
      })}`;

/* ★1017t1c4 — 사본을 지웠다. 읽는 자는 comparison-block.js cmpRowHeights ★한 벌(렌더러가 쓰는 바로 그 함수)이다. */
const _rowHeights = cmpRowHeights;

export function showComparisonProperties(block) {
  const d = block.dataset;
  const cols = getComparisonCols(block.dataset);
  const N = cols.length;
  const featuredIdx = getComparisonFeaturedIdx(d, N);
  const floating = d.overlayBlock === 'true';   // ★1017t1c5 — prop-iconify.js·prop-grid.js 와 같은 자리·같은 이름

  const rowHeights = _rowHeights(d);
  const colSection = (col, idx) => {
    const rowInputs = (col.rows || []).map((row, i) => {
      const isImg = row && row.type === 'image';
      const rhVal = (rowHeights[i] != null && rowHeights[i] !== 0) ? rowHeights[i] : '';
      // 행별 type 토글 + 높이 (행 높이는 행 인덱스 단위 → 전 칼럼 공통, 첫 칼럼에서만 노출)
      const typeToggle = `
        <button class="prop-align-btn cmp-row-type${!isImg ? ' active' : ''}" data-col="${idx}" data-idx="${i}" data-type="text" style="flex:0 0 auto;font-size:10px;padding:2px 6px;">Text</button>
        <button class="prop-align-btn cmp-row-type${isImg ? ' active' : ''}" data-col="${idx}" data-idx="${i}" data-type="image" style="flex:0 0 auto;font-size:10px;padding:2px 6px;">Image</button>`;
      const heightInput = idx === 0
        ? `<input type="number" class="prop-number cmp-row-h" data-idx="${i}" min="${CMP_ROW_H_MIN}" max="${CMP_ROW_H_MAX}" placeholder="${parseInt(d.rowH) || 64}" value="${rhVal}" title="${window.dstdApply?.FAMILY?.card ? 'Row height (empty = default)' : '행 높이(비우면 기본)'}" style="width:52px;">`
        : '';
      /* ★1017t1c1 — 글자 칸의 입력칸(.cmp-row-input)을 ★뺐다(현빈 원문 「칼럼별 플레이스홀더·인풋박스들이
         모두 있을 필요가 있을까」). ★대체 수단 = 캔버스 더블클릭(_editableRow, comparison-block.js) ·
         줄 있는 칸은 캔버스에서 칸/줄을 고르면 뜨는 줄 절(line-host.js).
         ★t4-06 — 「고른 글자 칸」 절(#cmp-text-section · Text 제목 + textarea)도 뺐다(캔버스 직접 편집과 중복).
         ⛔이미지 칸은 그대로(교체·꽉채우기/원본비율 — 캔버스에 대체 수단이 없다). */
      let body = '';
      if (isImg) {
        const fit = row.imgFit === 'contain' ? 'contain' : 'cover';
        body = `
          <div class="prop-row" style="gap:4px;">
            <button class="prop-btn cmp-row-img" data-col="${idx}" data-idx="${i}" style="flex:1;">${row.imgSrc ? 'Replace' : 'Add image'}</button>
            ${row.imgSrc ? `<button class="prop-btn prop-btn-danger cmp-row-img-clear" data-col="${idx}" data-idx="${i}" style="width:24px;">×</button>` : ''}
          </div>
          <div class="prop-row" style="gap:4px;">
            <button class="prop-align-btn cmp-row-fit${fit === 'cover' ? ' active' : ''}" data-col="${idx}" data-idx="${i}" data-fit="cover" style="flex:1;font-size:10px;">Fill</button>
            <button class="prop-align-btn cmp-row-fit${fit === 'contain' ? ' active' : ''}" data-col="${idx}" data-idx="${i}" data-fit="contain" style="flex:1;font-size:10px;">Fit</button>
          </div>`;
      }
      // t13C-12 — body 는 제 .prop-row 두 줄이다. ⛔바깥 .prop-row(flex·overflow:hidden)로 또 싸지 마라 — 두 줄이 한 줄로 눌려 깨진다.
      return `
        <div class="cmp-row-edit" style="margin-bottom:6px;border-bottom:1px solid var(--border-subtle,#2a2a2a);padding-bottom:6px;">
          <div class="prop-row" style="gap:4px;align-items:center;">
            ${typeToggle}${heightInput}
            <button type="button" class="prop-icon-btn cmp-row-del" data-col="${idx}" data-idx="${i}" title="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}" aria-label="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}" style="margin-left:auto;">−</button>
          </div>
          ${body}
        </div>`;
    }).join('');
    /* 묶음 B #18 — 칸 색이 비면 «그려진» 색(렌더: 강조 칸 #fff/#1a1a1a · 나머지 #e9ebef/#9aa0a8). 옛 표시는 늘 #fff/#1a1a1a. */
    const _colEl = block.querySelector(`.cmp-col[data-col-idx="${idx}"]`);
    const bgVal = col.bg || panelRenderedColor(_colEl, 'backgroundColor') || '#ffffff';
    const textVal = col.text || panelRenderedColor(block.querySelector(`.cmp-row[data-col-idx="${idx}"]`), 'color') || '#1a1a1a';
    const bgIsGrad = /gradient/i.test(bgVal);
    /* ★1012t1D1 — 헤더만 색 따로(칼럼별 titleBg/titleColor · 렌더러는 이미 읽는다 comparison-block.js buildCol).
       표시값: 비어 있으면 «보이는» 색 — 헤더 bg 는 투명이라 칼럼 bg 가 비친다(계산값 rgba(0,0,0,0) 을 그대로 쓰면 검정으로 보인다).
       헤더 글자는 .cmp-hd 의 계산값(그려진 값 규약). 단색만 — 그라데이션은 «안 연다»(onGradient 미배선). */
    const _hdEl = block.querySelector(`.cmp-hd[data-col-idx="${idx}"]`);
    const hdBgVal = (typeof col.titleBg === 'string' && col.titleBg) || (bgIsGrad ? '#ffffff' : bgVal);
    const hdTextVal = (typeof col.titleColor === 'string' && col.titleColor) || panelRenderedColor(_hdEl, 'color') || textVal;
    const canDelete = N > 2;
    const colName = `Column ${idx + 1}${idx === featuredIdx ? ' ★' : ''}`;
    /* U5 — 칼럼 하나가 두 절로 갈린다: 행 편집(Content) · 색 넷(Fill). 칼럼 이름 줄이 두 절에서 무리를 나눈다. */
    return { content: `
      <div data-sec-item>
        <div class="prop-row">
          <span class="prop-label">${colName}</span>
          ${canDelete ? `<button type="button" class="prop-icon-btn cmp-col-del" data-col="${idx}" title="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}" aria-label="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}" style="margin-left:auto;">−</button>` : ''}
        </div>
        <div>${rowInputs}</div>
        <button class="prop-btn cmp-row-add" data-col="${idx}" style="width:100%;margin-top:6px;">+ Add row</button>
      </div>`,
      fill: `
        <div class="prop-row"><span class="prop-label">${colName}</span></div>
        <div class="prop-color-row"><span class="prop-label">Header fill</span>${colorFieldHTML({ idPrefix: 'cmp-c' + idx + 'HdBg', hex: hdBgVal })}</div>
        <div class="prop-color-row"><span class="prop-label" title="Header text color">Head text</span>${colorFieldHTML({ idPrefix: 'cmp-c' + idx + 'HdText', hex: hdTextVal })}</div>
        <div class="prop-color-row--aux">
          <button class="prop-align-btn prop-align-btn--aux cmp-hd-color-clear" data-col="${idx}" title="${window.dstdApply?.FAMILY?.card ? 'Reset header color — follows the column color' : '헤더 색 초기화 — 칼럼 색을 따른다'}">Reset</button>
        </div>
        <div class="prop-color-row"><span class="prop-label">Fill</span>${colorFieldHTML({ idPrefix: 'cmp-c' + idx + 'Bg', hex: bgIsGrad ? '#ffffff' : bgVal, gradientCss: bgIsGrad ? bgVal : '' })}</div>
        <div class="prop-color-row"><span class="prop-label">Text color</span>${colorFieldHTML({ idPrefix: 'cmp-c' + idx + 'Text', hex: textVal })}</div>` };
  };

  /* ★1012t1D3 — 캔버스에서 «이미지 칸»을 골랐으면(2번째 클릭 · block-drag.js) 블럭 헤더 «바로 아래»에 「Image」 절.
     이름·첫 줄은 그리드 Image 절 그대로(「Image」 · prop-btn-full 「이미지 교체…/이미지 선택…」).
     ⛔크기 손잡이·폭/높이 칸은 없다(결정 ⑦ — 행 높이는 행 인덱스 단위 «전 칼럼 공통», 칼럼 절의 행 높이 칸이 맡는다).
     ★D4(블러 등)는 이 절 «아래»에 자기 절을 붙인다(prop-asset Image → 그레인 순서). */
  const _act = cmpGetActiveCell(block);
  const _actRow = _act ? cols[_act.colIdx]?.rows?.[_act.rowIdx] : null;
  const imgSection = (_actRow && _actRow.type === 'image') ? (() => {
    const fit = _actRow.imgFit === 'contain' ? 'contain' : 'cover';
    const sc = Math.min(400, Math.max(100, Number(_actRow.imgScale) || 100));
    return `
    <div id="cmp-img-section">
      <div class="prop-row">
        <button id="cmp-img-pick-btn" class="prop-btn-full">${_actRow.imgSrc ? 'Replace image…' : 'Choose image…'}</button>
      </div>
      <div class="prop-align-group" id="cmp-img-fit-group">
        <button class="prop-align-btn${fit === 'cover' ? ' active' : ''}" data-fit="cover">Fill</button>
        <button class="prop-align-btn${fit === 'contain' ? ' active' : ''}" data-fit="contain">Fit</button>
      </div>
      ${/* std128 W5 — 표준 슬롯 숫자(옛 슬라이더 cmp-img-scale 걷음 · 숫자 칸 id·범위 무변) */ layoutSlotNumberHTML({ id: 'cmp-img-scale-num', label: 'Image scale', min: 100, max: 400, step: 5, value: sc })}
      <div class="prop-row">
        <button id="cmp-img-pos-reset" class="prop-btn-full" title="${window.dstdApply?.FAMILY?.card ? 'Reset position and zoom (center · 100%)' : '위치·확대를 처음(가운데 · 100%)으로'}">Reset position</button>
      </div>
    </div>`;
  })() : '';
  /* ★1012t1D4 — 「Image」 절 바로 아래 「블러 (Redact)」(에셋 패널의 그림 → 블러 순서 · 같은 함수 한 벌). 그림이 든 칸에만(에셋 hasImage 와 같은 조건).
     색보정은 에셋·카드처럼 «편집기(더블클릭)에 들어가면» 뜨는 플로팅 패널이다(js/blocks/comparison-img-edit.js) — 우측 패널 자리 0. */
  /* U5 — 가림막은 Appearance 절(§2-1). 공용 HTML 의 옛 절 껍데기(prop-section·제목)만 벗기고 id 는 안쪽 div 로 남긴다 · 라벨 「강도」→「블러」(제목이 하던 말).
     shortcut: 문자열 벗기기 — redactSectionHTML 에 body 전용 출력이 생기면 그걸로 바꾼다. */
  const redactSection = (imgSection && _actRow.imgSrc)
    ? redactSectionHTML({ idPrefix: 'cmp-cell', value: normalizeRedact(_actRow.redact) })
        .replace(/<div class="prop-section" (id="[^"]*")>\s*<div class="prop-section-title">[^<]*<\/div>/, '<div $1>')
        .replace(/<span class="prop-label">[^<]*<\/span>(\s*<input type="range" class="prop-slider" id="cmp-cell-redact-slider")/, '<span class="prop-label">Blur</span>$1') : '';   // FIND-BY-TEXT B: 라벨 글 대신 뒤 슬라이더 id 로 찾음

  // ★flex:1 은 basis 0 이라 «축소»가 아니라 «균등분배»를 한다 — 칼럼이 «6개 이상»이면 각자 몫이
  //   글자보다 좁아져 「칼럼 N」이 잘린다(comparison-block.js:480 이 상한을 8 로 허용한다).
  //   (240px 패널 기준. 200px 이면 N=5 부터다.)
  //   basis 를 auto(내용 폭)로 두면 넘칠 때 축소 대신 «줄바꿈»이 일어난다(.prop-align-group 이 flex-wrap:wrap).
  //   공용 클래스의 `flex: 1 0 28px` 에서 basis 만 내용에 맞춘 형태 — grow/no-shrink 의도는 그대로다.
  //   실측(240px 패널, .prop-section padding 0 8px 포함): N=2~5 는 전 형태가 동일,
  //   ★N=6·7·8 은 이 형태만 잘림 0. (초판 주석은 «N=7 부터»라 적었는데, 프로브 픽스처가
  //    .prop-section 을 빠뜨려 16px 넓게 재는 바람에 임계값이 한 칸 늦었다 — 독립 QA 가 잡았다.)
  //   N=6 에서는 1줄→2줄이 되어 섹션 높이가 146→174px 로 늘어난다: «잘림 대신 줄바꿈»이라는
  //   의도된 맞바꿈이다(가로 넘침 0).
  /* M5(0914 cmp-unify) — 고른 칸이 있으면 Special 절 머리에 «Cell»(그림 넣기/빼기 · 아래 글 쓰기). 절 순서는 전역 SECTION_ORDER 그대로(M6 접음). */
  const _cells = window.cmpGetSelCells?.(block) || [];
  const _cellRows = _cells.map(a => cols[a.colIdx]?.rows?.[a.rowIdx]).filter(Boolean);
  const _allImg = _cellRows.length && _cellRows.every(r => r.type === 'image'), _anyImg = _cellRows.some(r => r.type === 'image');
  const _capOk = _cellRows.length === 1 && _allImg && !cmpCapShown(_cellRows[0]);   // 리뷰 ① — 숨은 옛 글 칸에도 단추(보이는 아래 글이 없을 때)
  const cellSection = _cellRows.length ? `
      <div id="cmp-cell-section">
        <div class="prop-row"><span class="prop-label">${_cellRows.length === 1 ? 'Cell' : 'Cells'} · ${_cellRows.length}</span></div>
        <div class="prop-row"><button id="cmp-cell-img-add" class="prop-btn-full">${_allImg && _cellRows.length === 1 ? 'Replace image…' : _cellRows.length === 1 ? 'Add image…' : 'Make image cells'}</button></div>
        <div class="prop-row"><button id="cmp-cell-img-del" class="prop-btn-full"${_anyImg ? '' : ' disabled'}>${_cellRows.length === 1 ? 'Make text cell' : 'Make text cells'}</button></div>
        ${_capOk ? '<div class="prop-row"><button id="cmp-cell-cap" class="prop-btn-full">Add caption</button></div>' : ''}
      </div>` : '';
  /* ══ B안 B2 — 칸 판(고른 칸 1개 이상): Typography·Fill 절 «내용»을 칸 판으로(절 순서·이름 무변 · 블럭만 고름 = 지금 패널 그대로).
     값 섞임 = 표준 부품의 «Mix»(FigCraft «Mixed» a11y.rs:907) · 글 서식은 글 칸만 · 섞이면(글+그림) 공통 = Fill(칸 바탕) + 종류 한 줄. */
  const _fmt = _cells.length ? window.cmpCellFmtSummary?.(block) : null;
  const _fk = _fmt?.keys || {};
  const _fv = (k) => (_fk[k] && !_fk[k].mixed ? _fk[k].value : '');
  const _allHas = (k, tok) => !!_fmt?.rows.length && _fmt.rows.every(r => String(r[k] || '').split(' ').includes(tok));
  const _cellOnlyText = _fmt && _fmt.nText > 0 && _fmt.nImg === 0;
  const cellTypo = _cellOnlyText ? `${buildTypographySectionHtml({
      p: 'cmpc', bare: true, omitHidden: true,
      font: _fv('fontFamily'), weight: String(_fv('fontWeight') || ''), size: _fv('fontSize'),
      isBold: !_fk.fontWeight?.mixed && Number(_fv('fontWeight')) >= 700, isItalic: _allHas('fontStyle', 'italic'),
      isUnderline: _allHas('textDecoration', 'underline'), isStrike: _allHas('textDecoration', 'line-through'),
      lh: _fv('lineHeight'), ls: _fv('letterSpacing'),
      sizeMin: 8, sizeMax: 96, showHighlight: false, showUnderline: true, showDots: false,
      sizePh: _fk.fontSize?.eff || String(parseInt(d.rowFont) || 18),   /* 같으면 보이는 크기(강조 칼럼 22 등)를 흐리게 · 섞이면 위 mix 가 «Mix» */ lhPh: _fk.lineHeight?.mixed ? 'Mix' : '', lsPh: _fk.letterSpacing?.mixed ? 'Mix' : '',
      mix: { fontSize: { mixed: !!_fk.fontSize?.mixed }, fontWeight: { mixed: !!_fk.fontWeight?.mixed }, color: { mixed: !!_fk.textColor?.mixed } },
    })}
      <div class="prop-row"><span class="prop-label">Horizontal align</span><div class="prop-align-group" id="cmpc-halign">${[['left', 'Left'], ['center', 'Center'], ['right', 'Right']].map(([v, t]) => `<button class="prop-align-btn${!_fk.textAlign?.mixed && (_fv('textAlign') || 'center') === v ? ' active' : ''}" data-ha="${v}">${t}</button>`).join('')}</div></div>
      <div class="prop-row"><span class="prop-label">Vertical align</span><div class="prop-align-group" id="cmpc-valign">${[['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']].map(([v, t]) => `<button class="prop-align-btn${!_fk.cellVAlign?.mixed && (_fv('cellVAlign') || 'middle') === v ? ' active' : ''}" data-va="${v}">${t}</button>`).join('')}</div></div>
      <div class="prop-color-row"><span class="prop-label">Text color</span>${colorFieldHTML({ idPrefix: 'cmpc-text', hex: _fv('textColor') || panelRenderedColor(block.querySelector(`.cmp-row[data-col-idx="${_cells[0].colIdx}"][data-row-idx="${_cells[0].rowIdx}"]`), 'color') || '#1a1a1a' })}</div>` : '';
  const _imgBgRow = `<div class="prop-color-row"><span class="prop-label" title="Image background color — fills the space around a fitted image (none = transparent)">Image background</span>${colorFieldHTML({ idPrefix: 'cmp-imgbg-color', hex: block.dataset.imgBg || '#ffffff', empty: !block.dataset.imgBg, label: 'Image background color' })}</div>${block.dataset.imgBg ? `<div class="prop-color-row--aux"><button class="prop-align-btn prop-align-btn--aux" id="cmp-imgbg-color-clear" title="No color (transparent)" aria-label="Clear image background color">✕</button></div>` : ''}`;   // 243행 덧 — ✕ = 제 줄(.prop-color-row--aux · 같은 줄이면 알파 든 칸이 안 줄어 1440 창 밖)   // #243 그림 칸 뒷배경 색(블럭 하나 · 키 imgBg · 기본 없음)
  const cellFill = _fmt && _fmt.nText > 0 ? `
      ${_fmt.nImg ? `<div class="prop-row"><span class="prop-label" id="cmpc-kinds">Text cells ${_fmt.nText} · Image cells ${_fmt.nImg} — fill applies to text cells only</span></div>` : ''}
      ${/* C7 13320(현빈 · 지디 · 탑) — 손짠 «칸 바탕» 줄 → 공용 칠 줄(fillSectionHTML · 칸 id cmpc-bg·배선 무변 · 눈 = 곧 지원 · − 막힘) */ ''}${fillSectionHTML({ prefix: 'cmpc-fill', std: true, noEnds: !!window.dstdApply?.FAMILY?.card, removeWhy: '칸 바탕은 지울 수 없어요 — 색을 바꾸세요', colorHtml: colorFieldHTML({ idPrefix: 'cmpc-bg', hex: _fv('cellBg') || panelRenderedColor(block.querySelector(`.cmp-row[data-col-idx="${_cells[0].colIdx}"][data-row-idx="${_cells[0].rowIdx}"]`), 'backgroundColor') || '#ffffff' }) })}` : '';
  const featBtns = cols.map((c, i) =>
    `<button class="prop-align-btn${i === featuredIdx ? ' active' : ''}" data-feat="${i}" style="flex:1 0 auto;">Column ${i + 1}</button>`).join('');

  const colParts = cols.map((c, i) => colSection(c, i));
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {}, _ud = stdFold(block);   // ⑥ F6-a — 묶음 깃발 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      name: d.layerName,
      defaultName: 'Comparison',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    /* 옛 「강조 칼럼 (떠보이는 쪽)」 한 절 → 소유 절로 나눔(§2-1 플로팅 토글 ∈ 위치) */
    sections: [
      sec('content', `${imgSection}
      <button class="prop-btn" id="cmp-col-add" style="width:100%;margin-bottom:6px;">+ Add column</button>
      ${colParts.map(x => x.content).join('')}${cellTypo ? '' : _typoSize('cmp-rfont', 'Content text size', parseInt(d.rowFont) || 18, 10, 40)}`, _ud),   // ★C7 13320·13073 T1 — 둘째 글 크기(내용) = Component Content 끝 · 공용 크기 칸 그대로(id cmp-rfont-size-number · 키 rowFont 무변) · 칸 고른 때(cellTypo)는 옛 그대로
      // 띄우기 토글 = Position 절 머리 손잡이(안 띄웠으면 머리만 남는다) · 공용 X/Y 줄 라벨은 U0b 가 「X / Y」로 고쳤다(걷기 불필요)
      // std128 W5 — 표준 Position(몸 = positionSectionHTML · 머리 = [슬라이드 막힘][IAL] positionHeadToolsHTML · IAL id cmp-float-toggle 그대로 · 회전 없음)
      sec('position', positionSectionHTML({ prefix: 'cmp', flowAlign6: compTabInScope(block), posEl: block }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="cmp-align-row" data-float-align-row='), {
        headTools: positionHeadToolsHTML({ prefix: 'cmp', ialId: 'cmp-float-toggle', ialOn: floating, rotCan: false }),
      }),
      /* ★표준 Layout L3·L4(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 옛 cmp-ovl/rowh/rowgap/padx/pady 슬라이더 걷음 · 숫자 칸 id·키·범위 무변
         겹침·행 높이 = 블럭 슬롯 숫자(layoutSlotNumberHTML) · 행 간격 = Gap 슬롯 · 패딩 = 축마다 제 상한(좌우 160 · 상하 80) */
      sec('layout', `${layoutSlotNumberHTML({ id: 'cmp-ovl-num', label: 'Overlap', min: 0, max: 80, value: _num(d.overlap, 32) })}${layoutSlotNumberHTML({ id: 'cmp-rowh-num', label: 'Row height', min: 24, max: 140, value: parseInt(d.rowH) || 64 })}${layoutGapSlotHTML({ id: 'cmp-rowgap-num', value: _num(d.rowGap, 8), min: 0, max: 40 })}`),
      sec('padding', layoutPadSlotHTML({ xId: 'cmp-padx-num', yId: 'cmp-pady-num', x: parseInt(d.padX) || 0, y: parseInt(d.padY) || 0, xMax: 160, yMax: 80 })),
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'cmp', op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: { numberId: 'cmp-rad-num', corners: readCorners(block.dataset, 'radius', block.dataset.radius), value: _num(d.radius, 20), max: 40 }, std366: _f6 }).replace('<div class="ui-appearance"', '<div class="ui-appearance" id="cmp-app-box"')}${redactSection}`, { ..._fd, headTools: window.dstdApply?.FAMILY?.card ? '' : appearanceHeadToolsHTML({ prefix: 'cmp' }) }),   /* U403 A5 — card 깃발 켜면 머리 눈(보류 = 막힌 칸) 안 그림(지디 261227 · 카탈로그 endNot app-eye 43) */   /* ★표준 Appearance A2(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·dataset.radius·범위 무변 */
      /* std128 W5 — 표준 Typography 크기칸 둘(그래프 _typoSize 선례 · 부위 이름 = 칸 위 field-label · 옛 슬라이더 쌍 걷음 · 숫자 칸 id = <p>-size-number 부품 계약 · 키 titleFont/rowFont 그대로) */
      cellTypo ? sec('typography', cellTypo, _fd) : sec('typography', `${_typoSize('cmp-tfont', 'Title size', parseInt(d.titleFont) || 26, 12, 56)}`, _fd),
      sec('fill', (cellFill || '') + _imgBgRow + (cellFill ? '' : (_f6 && !window.dstdApply?.FAMILY?.card ? fillSectionHTML({ prefix: 'cmp-fill', std: true, dimAllWhy: '비교표는 칸마다 색을 Component «Column Colors» 에서 정해요' }) : '')), _fd),   // 블럭 Fill(칸 안 고름) = 블럭 칠 키 없음(칼럼마다 색 = Component «Column Colors») → f6 = 통째 흐림+까닭(공용 dimAllWhy · id 0·키 0) · 머리 = _fd 공용 접기(⑥ 다른 절과 같음) · 끔 = 옛 바이트(절 안 그림)
      /* C7 13320 — 칼럼마다 색 넷(헤더 배경·헤더 글자·배경·텍스트) = 비교표 칼럼에만 있는 손짠 칸 → Component(special 「Column Colors」 · 마크업·id cmp-cN*·배선 무변 · 자리만 · 칸 고름 땐 옛처럼 안 보임) */
      sec('special', cellFill ? '' : colParts.map(x => x.fill).join(''), { ..._ud, title: 'Column Colors' }),
      // 옛 「강조 칼럼 (떠보이는 쪽)」 — 어느 칼럼을 띄울지 ＋ 얼마나
      sec('special', `${cellSection}
      <div class="prop-align-group" id="cmp-feat-group" style="display:flex;gap:4px;flex-wrap:wrap;">${featBtns}</div>
      ${/* std128 W5 — 표준 슬롯 숫자(옛 슬라이더 cmp-scale 걷음 · 소수 눈금 0.05 · 숫자 칸 id·범위 무변) */ layoutSlotNumberHTML({ id: 'cmp-scale-num', label: 'Highlight scale', min: 1, max: 1.5, step: 0.05, value: parseFloat(d.featScale) || 1.2, unit: '×' })}`, { ..._ud, title: 'Featured' }),
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  const rerender = () => window.renderComparison?.(block);
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  const getCols = () => getComparisonCols(block.dataset);
  const saveCols = c => setComparisonCols(block, c);

  // M5 — Special «Cell»
  propPanel.querySelector('#cmp-cell-img-add')?.addEventListener('click', () => window.cmpCellsSetImage?.(block, true));
  propPanel.querySelector('#cmp-cell-img-del')?.addEventListener('click', () => window.cmpCellsSetImage?.(block, false));
  propPanel.querySelector('#cmp-cell-cap')?.addEventListener('click', () => { const a = _cells[0]; window.cmpOpenImgCaption?.(block, a.colIdx, a.rowIdx); });
  /* B2 — 칸 판 배선: 고치면 고른 글 칸 전부(cmpApplyCellFmt) · 한 번 = pushHistory 한 번 뒤 · 끝나면 패널 다시(섞임·켜짐 다시 셈) */
  if (_fmt) {
    const apply = (patch, opt) => { window.cmpApplyCellFmt?.(block, patch, opt); if (!opt || opt.commit !== false) showComparisonProperties(block); };
    const num = (id, key) => { const el = propPanel.querySelector('#' + id); el?.addEventListener('change', () => { if (el.value === '') return; apply({ [key]: Number(el.value) }); }); };
    num('cmpc-size-number', 'fontSize'); num('cmpc-lh-number', 'lineHeight'); num('cmpc-ls-number', 'letterSpacing');
    propPanel.querySelector('#cmpc-font-weight')?.addEventListener('change', (e) => { if (e.target.value) apply({ fontWeight: Number(e.target.value) === 400 ? '' : Number(e.target.value) }); });
    if (propPanel.querySelector('#cmpc-font-trigger')) wireFontPicker({ root: propPanel, p: 'cmpc', getCurrent: () => _fv('fontFamily'), onPick: (v) => apply({ fontFamily: v || '' }) });
    const allBold = !_fk.fontWeight?.mixed && Number(_fv('fontWeight')) >= 700;
    propPanel.querySelector('#cmpc-bold-btn')?.addEventListener('click', () => apply({ fontWeight: allBold ? '' : 700 }));
    propPanel.querySelector('#cmpc-italic-btn')?.addEventListener('click', () => apply({ fontStyle: _allHas('fontStyle', 'italic') ? '' : 'italic' }));
    const deco = (tok) => { const on = _allHas('textDecoration', tok); apply((row) => { const t = new Set(String(row.textDecoration || '').split(' ').filter(Boolean)); if (on) t.delete(tok); else t.add(tok); return { textDecoration: [...t].join(' ') }; }); };
    propPanel.querySelector('#cmpc-underline-btn')?.addEventListener('click', () => deco('underline'));
    propPanel.querySelector('#cmpc-strike-btn')?.addEventListener('click', () => deco('line-through'));
    propPanel.querySelectorAll('#cmpc-halign [data-ha]').forEach(b => b.addEventListener('click', () => apply({ textAlign: b.dataset.ha === 'center' ? '' : b.dataset.ha })));
    propPanel.querySelectorAll('#cmpc-valign [data-va]').forEach(b => b.addEventListener('click', () => apply({ cellVAlign: b.dataset.va === 'middle' ? '' : b.dataset.va })));
    const cellCommit = () => { window.pushHistory?.('비교 칸 서식'); window.scheduleAutoSave?.(); showComparisonProperties(block); };
    if (propPanel.querySelector('#cmpc-text-hex')) wireColorField('cmpc-text', { onApply: v => window.cmpApplyCellFmt?.(block, { textColor: v }, { commit: false }), onCommit: cellCommit });
    if (propPanel.querySelector('#cmpc-bg-hex')) wireColorField('cmpc-bg', { onApply: v => window.cmpApplyCellFmt?.(block, { cellBg: v }, { commit: false }), onCommit: cellCommit });
  }
  // 강조 칼럼 선택
  propPanel.querySelectorAll('#cmp-feat-group [data-feat]').forEach(b =>
    b.addEventListener('click', () => { block.dataset.featured = b.dataset.feat; rerender(); commit(); showComparisonProperties(block); }));

  // 칼럼 추가 (왼쪽에 삽입)
  propPanel.querySelector('#cmp-col-add')?.addEventListener('click', () => {
    expandSection('content');   // 새 항목은 Content 절에 생긴다 — 접혀 있으면 펼쳐 보인다(U5 · 틀 expandSection)
    const c = getCols();
    const prevFeat = getComparisonFeaturedIdx(block.dataset, c.length);
    const rowCount = Math.max(1, ...c.map(x => (x.rows || []).length));
    /* ★⒜ 새 칼럼은 ★빈 칸으로 난다(2026-10-08 · 현빈 「캔버스 직접 입력 가능하니 불필요」).
       행 «수»는 그대로 rowCount 를 따른다 — 칼럼 간 행 정렬이 틀어지면 안 된다. */
    c.unshift({ title: '', bg: '#f5f5f7', text: '#666666', rows: cmpEmptyRows(rowCount) });
    block.dataset.featured = String(prevFeat + 1); // 왼쪽 삽입 → 기존 강조 칼럼이 한 칸 밀림
    saveCols(c); rerender(); commit(); showComparisonProperties(block);
  });
  // 칼럼 삭제
  propPanel.querySelectorAll('.cmp-col-del').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); if (c.length <= 2) return;
      const idx = +btn.dataset.col; c.splice(idx, 1); saveCols(c);
      let fi = getComparisonFeaturedIdx(block.dataset, c.length);
      if (fi >= c.length) fi = c.length - 1;
      block.dataset.featured = String(fi);
      rerender(); commit(); showComparisonProperties(block);
    }));

  // featScale은 소수(1.0~1.5) — 표준 슬롯 숫자(std128 W5 · wireLayoutSection 이 step 0.05 를 소수로 읽는다)
  wireLayoutSection({ commit, w: { numberId: 'cmp-scale-num', min: 1, max: 1.5, step: 0.05, apply: (v) => { block.dataset.featScale = v; rerender(); } } });

  /* 표준 Layout 배선(부품) — input = 범위 안이면 바로 · change = 잘라 + commit 한 번 · 빈 칸 = 옛 값 되돌림 · 라벨 끌기 */
  const lay = (id, dk, min, max) => wireLayoutSection({ commit, w: { numberId: id, min, max, apply: (v) => { block.dataset[dk] = v; rerender(); } } });
  lay('cmp-ovl-num', 'overlap', 0, 80);
  wireAppearanceSection({ radius: { numberId: 'cmp-rad-num', corners: { read: () => readCorners(block.dataset, 'radius', block.dataset.radius), apply: (a) => { const w = readCorners(block.dataset, 'radius'); writeCorners(block.dataset, 'radius', a); if (cornersRedraw(w, a)) rerender(); } }, max: 40, apply: (v) => { block.dataset.radius = v; rerender(); }, commit },   // 표준 Appearance A2 — 옛 pair('cmp-rad') 자리
    op: { numberId: 'cmp-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });   // A4 — 계약(갈래 E) 없으면 그리기 0
  lay('cmp-padx-num', 'padX', 0, 160);
  lay('cmp-pady-num', 'padY', 0, 80);
  lay('cmp-tfont-size-number', 'titleFont', 12, 56);   // std128 W5 — 표준 Typography 크기칸(옛 pair 슬라이더 쌍 자리 · 키 그대로)
  lay('cmp-rfont-size-number', 'rowFont', 10, 40);
  lay('cmp-rowh-num', 'rowH', 24, 140);
  lay('cmp-rowgap-num', 'rowGap', 0, 40);

  // 칼럼별: 배경 / 텍스트 (★1017t1c1 — 제목 입력칸은 뺐다. 캔버스 헤더 더블클릭 _editableTitle 이 대체 수단)
  /* #243 — 그림 칸 뒷배경 색(키 imgBg · 없음 = 키 없음) */
  const _imgBgSet = (v) => { if (v) block.dataset.imgBg = v; else delete block.dataset.imgBg; rerender(); };
  wireColorField('cmp-imgbg-color', { onApply: _imgBgSet, onCommit: commit });
  document.getElementById('cmp-imgbg-color-clear')?.addEventListener('click', () => { _imgBgSet(''); commit(); showComparisonProperties(block); });
  cols.forEach((col, idx) => {
    wireColorField('cmp-c' + idx + 'Bg', {
      gradientValue: col.bg,   // T-059 2라운드: featured 아닌 칼럼도 재오픈 시드(전엔 featured 한 칸만 부수효과로 받았다)
      onApply: v => { const c = getCols(); if (c[idx]) { c[idx].bg = v; saveCols(c); rerender(); } },
      onGradient: (css, isCommit) => {
        const c = getCols(); if (c[idx]) { c[idx].bg = css; saveCols(c); rerender(); if (isCommit) commit(); }
        if (!_applyingExternal) window.showGradientLine?.(block); // 모달 편집 → 캔버스 핸들 각도 재배치
      },
      onCommit: commit
    });
    wireColorField('cmp-c' + idx + 'Text', {
      onApply: v => { const c = getCols(); if (c[idx]) { c[idx].text = v; saveCols(c); rerender(); } },
      onCommit: commit
    });
    // ★1012t1D1 헤더만 — 칼럼 bg/text 는 건드리지 않는다(titleBg/titleColor 만). 단색만(onGradient 없음).
    wireColorField('cmp-c' + idx + 'HdBg', {
      onApply: v => { const c = getCols(); if (c[idx]) { c[idx].titleBg = v; saveCols(c); rerender(); } },
      onCommit: commit
    });
    wireColorField('cmp-c' + idx + 'HdText', {
      onApply: v => { const c = getCols(); if (c[idx]) { c[idx].titleColor = v; saveCols(c); rerender(); } },
      onCommit: commit
    });
  });

  // 헤더 색 초기화 — titleBg/titleColor 둘 다 지움 → 칼럼 bg/text 를 따른다(옛 저장본과 같은 꼴: 키 없음).
  propPanel.querySelectorAll('.cmp-hd-color-clear').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); const col = c[+btn.dataset.col]; if (!col) return;
      delete col.titleBg; delete col.titleColor;
      saveCols(c); rerender(); commit(); showComparisonProperties(block);
    }));

  // 행 type 토글 (text ↔ image)
  propPanel.querySelectorAll('.cmp-row-type').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); const ci = +btn.dataset.col; const ri = +btn.dataset.idx;
      const row = c[ci]?.rows?.[ri]; if (!row) return;
      const newType = btn.dataset.type;
      if (row.type === newType) return;
      if (newType === 'image') { row.type = 'image'; row.imgSrc = row.imgSrc || ''; row.imgFit = row.imgFit || 'cover'; }
      else { row.type = 'text'; delete row.cap; } // imgSrc/imgFit는 보존(다시 이미지로 전환 시 복원) · 아래 글 키는 걷음(3회차 ③)
      saveCols(c); rerender(); commit(); showComparisonProperties(block);
    }));
  // 행 이미지 업로드/교체 — ★1012t1D3: 파일 고르기 한 벌(comparison-block.js cmpPickRowImage)을 부른다(우클릭·더블클릭·Image 절과 같은 함수 · 사본 금지)
  propPanel.querySelectorAll('.cmp-row-img').forEach(btn =>
    btn.addEventListener('click', () => { cmpPickRowImage(block, +btn.dataset.col, +btn.dataset.idx); }));

  /* ★1012t1D3 「Image」 절 배선 — 활성 칸 하나에만 쓴다. push-after(commit) 규약 그대로. */
  if (imgSection) {
    const { colIdx: aci, rowIdx: ari } = _act;
    const withRow = (fn) => { const c = getCols(); const row = c[aci]?.rows?.[ari]; if (!row) return false; fn(row); saveCols(c); rerender(); return true; };
    propPanel.querySelector('#cmp-img-pick-btn')?.addEventListener('click', () => { cmpPickRowImage(block, aci, ari); });
    propPanel.querySelectorAll('#cmp-img-fit-group [data-fit]').forEach(b =>
      b.addEventListener('click', () => {
        if (withRow(row => { row.imgFit = b.dataset.fit === 'contain' ? 'contain' : 'cover'; })) { commit(); showComparisonProperties(block); }
      }));
    // std128 W5 — 표준 슬롯 숫자(옛 슬라이더 쌍 자리 · 100 = 키 지움 그대로)
    wireLayoutSection({ commit, w: { numberId: 'cmp-img-scale-num', min: 100, max: 400, step: 5, apply: (v) => { withRow(row => { if (v === 100) delete row.imgScale; else row.imgScale = v; }); } } });
    propPanel.querySelector('#cmp-img-pos-reset')?.addEventListener('click', () => {
      if (withRow(row => { delete row.imgX; delete row.imgY; delete row.imgScale; })) { commit(); showComparisonProperties(block); }
    });
    /* ★1012t1D4 블러 — input = 그 칸 div 에 라이브로만(applyRedact) · change = 모델(row.redact)에 되쓰고 다시 그림.
       pushHistory 는 공용 배선이 onCommit «뒤»에 부른다(push-after). 칸 div 는 재렌더로 바뀌므로 getHost 가 그때그때 찾는다. */
    if (redactSection) wireRedactSection({
      idPrefix: 'cmp-cell',
      getHost: () => block.querySelector(`.cmp-row.cmp-img[data-col-idx="${aci}"][data-row-idx="${ari}"]`),
      onCommit: (v) => { if (withRow(row => { if (v > 0) row.redact = v; else delete row.redact; })) window.scheduleAutoSave?.(); },
    });
  }
  propPanel.querySelectorAll('.cmp-row-img-clear').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); const row = c[+btn.dataset.col]?.rows?.[+btn.dataset.idx]; if (!row) return;
      row.imgSrc = ''; delete row.redact;   // ★D4 그림을 비우면 블러도 끈다(에셋 clearAssetImage · 편집기 ⌫ 와 같다)
      saveCols(c); rerender(); commit(); showComparisonProperties(block);
    }));
  propPanel.querySelectorAll('.cmp-row-fit').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); const row = c[+btn.dataset.col]?.rows?.[+btn.dataset.idx]; if (!row) return;
      row.imgFit = btn.dataset.fit === 'contain' ? 'contain' : 'cover';
      saveCols(c); rerender(); commit(); showComparisonProperties(block);
    }));
  // 행 높이 (행 인덱스 단위 → block.dataset.rowHeights, 전 칼럼 동시)
  propPanel.querySelectorAll('.cmp-row-h').forEach(inp => {
    const apply = () => {
      const ri = +inp.dataset.idx;
      const raw = inp.value.trim();
      /* ★1017t1c4 — 클램프·꼬리정리·「다른 행 불변」은 ★한 함수(setCmpRowHeight)가 한다.
         캔버스 행 경계 드래그도 ★같은 함수를 쓴다 ⇒ 패널과 드래그가 갈릴 수 없다.
         ⚠️빈 칸 = null(기본 높이) · 숫자 아닌 글자 = `parseInt(raw) || 0` → 바닥으로(옛 동작 그대로). */
      const arr = setCmpRowHeight(_rowHeights(block.dataset), ri, raw === '' ? null : (parseInt(raw) || 0));
      block.dataset.rowHeights = JSON.stringify(arr);
      rerender();
    };
    inp.addEventListener('input', apply);
    inp.addEventListener('change', commit);
  });
  // 행 삭제 (해당 칼럼 행 제거 + 첫 칼럼이면 rowHeights에서도 해당 인덱스 제거)
  propPanel.querySelectorAll('.cmp-row-del').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); const ci = +btn.dataset.col; const ri = +btn.dataset.idx;
      if (!c[ci]) return;
      c[ci].rows.splice(ri, 1); saveCols(c);
      if (ci === 0) {
        const arr = _rowHeights(block.dataset);
        if (ri < arr.length) { arr.splice(ri, 1); while (arr.length && arr[arr.length - 1] == null) arr.pop(); block.dataset.rowHeights = JSON.stringify(arr); }
      }
      rerender(); commit(); showComparisonProperties(block);
    }));
  // 행 추가 (기본 text) — ★⒜ 빈 칸으로 난다(2026-10-08). 꼴은 cmpEmptyRow 한 벌.
  propPanel.querySelectorAll('.cmp-row-add').forEach(btn =>
    btn.addEventListener('click', () => {
      const c = getCols(); const ci = +btn.dataset.col;
      if (c[ci]) { c[ci].rows.push(cmpEmptyRow()); saveCols(c); rerender(); commit(); showComparisonProperties(block); }
    }));

  /* ★1017t1c5 — 오버레이 토글·X/Y. prop-grid.js:2778-2779 · prop-iconify.js 와 같은 꼴 — window 경유(정적 import 금지 ·
     prop-grid.js:2626 주석의 그 까닭 — unit 하네스가 import 를 늘리면 통째 죽는다). */
  window.wireFloatToggle?.({ block, buttonId: 'cmp-float-toggle', rerender: () => { showComparisonProperties(block); window.showHandlesFor?.(block); } });
  window.wireFloatPosition?.({ block, xId: 'cmp-x-number', yId: 'cmp-y-number' });

  /* ★1012t1D2 — 캔버스에서 «글자 칸»이나 «줄»을 골랐으면 블럭 헤더 바로 아래에 줄 절(줄바 「+ 줄 추가」·줄 꾸미기·Typography).
     ★그리드·버블·챗과 «같은 함수»(js/blocks/line-host.js → prop-grid.js grdLineUi) — 이름·순서 그대로 · 사본 0. 블럭만 고른 상태 = 0. */
  window.lnAugmentCmpPanel?.(block);
  window.cmpPaintSel?.(block);   // M1 — 고른 칸 여럿 표식(위 줄이 활성 줄 하나로 걷는다)

  // 선택 시 활성 칼럼 배경이 그라데이션이면 캔버스 위 그라데이션 라인 표시 (아니면 overlay가 no-op)
  window.showGradientLine?.(block);
  // 0918 canvasgrad: 캔버스 바 ↔ 피커 스탑 양방향 배선 + 재오픈 시드(활성 칼럼 = 오버레이가 그리는 칼럼)
  {
    const _n = (window.getComparisonCols?.(block.dataset) || []).length || 1;
    const _fi = window.getComparisonFeaturedIdx?.(block.dataset, _n) ?? (_n - 1);
    window.bindGradientLinePicker?.(block, document.getElementById('cmp-c' + _fi + 'Bg-color'));
  }
  /* ★1017t1c4 — 캔버스 «행 경계 드래그» 거터(js/overlay-handles.js). 패널이 뜨는 자리마다 같이 띄운다
     (클릭 선택·레이어패널 선택·updateComparisonBlock 뒤 재선택이 전부 이 함수를 거친다 — 그리드
      showGridProperties 꼬리의 showGridGutters 와 ★같은 자리·같은 까닭).
     해제는 editor.js deselectAll() 의 hideCmpGutters 로 일괄. window 경유 = 이 파일의 관례(renderComparison 과 같다). */
  window.showCmpGutters?.(block);
}

// 캔버스에서 그라데이션 라인을 드래그하면(source==='canvas') 활성 칼럼 스와치만 동기화.
// bg 쓰기/재렌더는 overlay→gradient-model.set()이 이미 처리하므로 중복 적용하지 않는다(루프 방지).
let _applyingExternal = false;
document.addEventListener('gradient-line:change', (e) => {
  if (e.detail?.source !== 'canvas') return;
  const block = e.target?.closest?.('.comparison-block');
  if (!block || !e.detail?.css) return;
  _applyingExternal = true;
  const n = (window.getComparisonCols?.(block.dataset) || []).length || 1;
  const fi = window.getComparisonFeaturedIdx?.(block.dataset, n) ?? (n - 1);
  const sw = document.getElementById('cmp-c' + fi + 'Bg-color')?.closest('.prop-color-swatch');
  if (sw) sw.style.background = e.detail.css; // 모달이 열려 있으면 활성 칼럼 스와치 갱신
  _applyingExternal = false;
});

window.showComparisonProperties = showComparisonProperties;
