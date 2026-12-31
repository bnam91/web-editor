import { propPanel } from '../globals.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // C8 13073 P1 — 표준 Position 공용(몸·머리)
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
import { alignBtn, blockHeaderHTML, checkHTML, stdFold } from './_helpers.js';
import { wireFloatToggle, wireFloatPosition, isFloat } from '../overlay-float.js';   // 234 IAL — 공용 꼴(prop-cert 와 같은 길)
import { renderPanel, sec, expandSection, selectionColorsSectionHTML, compTabInScope } from './_panel-frame.js';
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography 절(시트 221) — 크기칸 둘(제목·설명)

import { layoutSizeRowHTML, layoutPadSlotHTML, layoutGapSlotHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(C2)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance A4(C2)

function _stepToken(name, fallback) {
  if (typeof getComputedStyle !== 'function') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

// ⑨ 캔버스에서 선택된 스텝 — 우측 패널이 그 스텝만 펼친다(prop-banner02.js의 activeLine 선례와 동일 메커니즘).
//   activeIdx = null 이면 «전체 보기»(옛 동작: 모든 스텝을 한꺼번에 펼침) — 무손실 원칙상 그대로 남긴다.
const _stbActiveStep = new WeakMap();
export function stbSetActiveStep(block, idx) { _stbActiveStep.set(block, idx); }
export function stbGetActiveStep(block) { return _stbActiveStep.has(block) ? _stbActiveStep.get(block) : 0; }
if (typeof window !== 'undefined') {
  window.stbSetActiveStep = stbSetActiveStep;
  window.stbGetActiveStep = stbGetActiveStep;
}

// 캔버스에서 «지금 패널이 보고 있는 스텝»에 아웃라인 — 기존 선택 토큰만 쓴다(bn2SyncLineMark 미러).
function _stbSyncMark(block, activeIdx) {
  /* ★이름은 «-line-selected» 로 끝나야 한다(2026-09-15 현빈 제보: 선택 해제해도 테두리가 안 사라짐).
   *   옛 이름 stb-step-selected 는 이 레포의 규칙(section-serialize.js RUNTIME_MARKER_RE)에 안 걸려
   *   선택 해제 sweep·저장·PNG 어디서도 안 걷혔다. 옛 이름도 같이 걷는다(이미 저장된 프로젝트). */
  block.querySelectorAll('.stb-line-selected, .stb-step-selected').forEach(el => { el.classList.remove('stb-line-selected', 'stb-step-selected'); if (!el.classList.length) el.removeAttribute('class'); });   // ⑥ F6-1 — 빈 class="" 안 남김(editor.js 해제 줄과 짝)
  if (activeIdx == null) return;
  block.querySelector(`[data-step-idx="${activeIdx}"]`)?.classList.add('stb-line-selected');
}
if (typeof window !== 'undefined') window._stbSyncMark = _stbSyncMark;

export function showStepProperties(block, activeIdxArg) {
  const steps = JSON.parse(block.dataset.steps || '[]');

  // ⑨ 어느 스텝을 펼칠지 — 인자 > 기억값 > 0번. 스텝이 삭제돼 범위를 벗어나면 보정한다.
  let activeIdx = (activeIdxArg !== undefined) ? activeIdxArg : stbGetActiveStep(block);
  if (activeIdx != null) {
    if (!steps.length) activeIdx = null;
    else if (activeIdx < 0 || activeIdx >= steps.length) activeIdx = steps.length - 1;
  }
  stbSetActiveStep(block, activeIdx);
  _stbSyncMark(block, activeIdx);

  // 스텝 선택 칩 — 기존 정렬 세그먼트(.prop-align-group/.prop-align-btn)를 그대로 쓴다(신규 룩 없음).
  const chipStrip = steps.length ? `
    <div class="prop-align-group" id="stb-step-chips" style="flex-wrap:wrap;margin-bottom:6px;">
      ${steps.map((s, i) => `<button class="prop-align-btn${activeIdx === i ? ' active' : ''}" data-step-chip="${i}" style="flex:0 1 auto;min-width:0;font-size:11px;padding:2px 8px;white-space:nowrap;" title="${(s.title || '').replace(/"/g, '&quot;').slice(0, 40) || (window.dstdApply?.FAMILY?.card ? '(empty step)' : '(빈 스텝)')}">${window.dstdApply?.FAMILY?.card ? 'Step' : '스텝'} ${i + 1}</button>`).join('')}
      <button class="prop-align-btn${activeIdx === null ? ' active' : ''}" data-step-chip="all" style="flex:0 1 auto;min-width:0;font-size:11px;padding:2px 8px;white-space:nowrap;" title="${window.dstdApply?.FAMILY?.card ? 'Expand all steps' : '모든 스텝을 한꺼번에 펼칩니다'}">${window.dstdApply?.FAMILY?.card ? 'All' : '전체'}</button>
    </div>` : '';

  function stepsHtml() {
    const L = (ko, en) => (window.dstdApply?.FAMILY?.card ? en : ko);   /* ko22 ㉰(지디·대성 261230 · 표 d373d886) — 깃발 켬만 영어 이름표 · 끔 = 옛 한글 바이트 · 다시 그림(:352 rebind)도 이 길 */
    return steps.map((s, i) => (activeIdx === null || activeIdx === i) ? `
      <div class="stb-prop-item" data-sec-item data-idx="${i}">
        <div class="prop-row" style="align-items:center">
          <span class="prop-label" style="font-weight:600">${L('스텝', 'Step')} ${i + 1}</span>
          <button type="button" class="prop-icon-btn stb-del-btn" data-idx="${i}" style="margin-left:auto" title="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}" aria-label="${window.dstdApply?.FAMILY?.card ? 'Remove' : '삭제'}">−</button>
        </div>
        <div class="prop-row">
          <span class="prop-label">${L('제목', 'Title')}</span>
          <input type="text" class="prop-input stb-title-input" data-idx="${i}" value="${(s.title || '').replace(/"/g, '&quot;')}" style="flex:1;min-width:0">
        </div>
        <div class="prop-row">
          <span class="prop-label">${L('설명', 'Description')}</span>
          <input type="text" class="prop-input stb-desc-input" data-idx="${i}" value="${(s.desc || '').replace(/"/g, '&quot;')}" style="flex:1;min-width:0">
        </div>
      </div>` : '').join('');
  }

  const numBg      = block.dataset.numBg      || _stepToken('--preset-step-num-bg', '#222222');
  const numColor   = block.dataset.numColor   || _stepToken('--preset-step-num-color', '#ffffff');
  const numSize    = parseInt(block.dataset.numSize)   || 36;
  const titleSize  = parseInt(block.dataset.titleSize) || 36;
  const descSize   = parseInt(block.dataset.descSize)  || 24;
  const gap        = parseInt(block.dataset.gap)       || 24;
  const connector      = block.dataset.connector      !== 'false';
  const connectorStyle = block.dataset.connectorStyle || 'line';
  const badgeGap       = parseInt(block.dataset.badgeGap) || 16;
  const titleColor = block.dataset.titleColor || _stepToken('--preset-step-title', '#222222');
  const descColor  = block.dataset.descColor  || _stepToken('--preset-step-desc', '#555555');
  const stepOrient  = block.dataset.stepOrient  || 'vertical';
  const stepStyle   = block.dataset.stepStyle   || 'default';
  const stepCardBg  = block.dataset.stepCardBg  || _stepToken('--preset-step-card-bg', '#f5f5f5');
  const stepAlign   = block.dataset.stepAlign   || 'left';
  const stepPadL    = parseInt(block.dataset.stepPadL ?? block.dataset.stepPadX) || 0;
  const stepPadR    = parseInt(block.dataset.stepPadR ?? block.dataset.stepPadX) || 0;
  const badgeFormat = block.dataset.badgeFormat || 'number';

  const _dC = !!window.dstdApply?.FAMILY?.card;   // U403 card#13(지디 261227 owner 예외) — card 묶음 깃발 켬만 Fill 머리 접기(카드 꼴 아니어도) · 끔 = 옛 바이트
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {}, _ud = stdFold(block);   // ⑥ F6-c — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 부위 색 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <circle cx="2.5" cy="2.5" r="1.5"/>
            <line x1="4.5" y1="2.5" x2="11" y2="2.5"/>
            <circle cx="2.5" cy="6" r="1.5"/>
            <line x1="4.5" y1="6" x2="11" y2="6"/>
            <circle cx="2.5" cy="9.5" r="1.5"/>
            <line x1="4.5" y1="9.5" x2="11" y2="9.5"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Step Block',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    /* 옛 절 → 틀 절: Direction·Style → Type · Steps → Content · Badge 크기 → Size · Align·간격·연결선 → Layout ·
       L/R Padding → Padding · 글자 크기 → Typography · 색 전부(카드 배경·배지·제목·설명) → Fill · 배지 시작·형식 → Badge */
    sections: [
      sec('position', positionSectionHTML({ prefix: 'stb', flowAlign6: compTabInScope(block), posEl: block }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="stb-align-row" data-float-align-row='), { headTools: positionHeadToolsHTML({ ialId: 'stb-float-toggle', ialOn: isFloat(block) }) }),   // 234 IAL — 흐름 = X/Y disabled · 떠 있음 = 정렬·X/Y
      sec('kind', `
      <div class="prop-row">
        <span class="prop-label">방향</span>
        <select class="prop-select" id="stb-orient">${(window.dstdApply?.FAMILY?.card ? [['vertical', 'Vertical'], ['horizontal', 'Horizontal']] : [['vertical', '세로'], ['horizontal', '가로']]).map(([v, t]) => `<option value="${v}"${stepOrient === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>
      <div class="prop-row">
        <span class="prop-label">스타일</span>
        <select class="prop-select" id="stb-style">${(window.dstdApply?.FAMILY?.card ? [['default', 'Default'], ['card', 'Card'], ['circle', 'Circle'], ['number', 'Number']] : [['default', '기본'], ['card', '카드'], ['circle', '원형'], ['number', '번호']]).map(([v, t]) => `<option value="${v}"${stepStyle === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>
      <div class="prop-row">   <!-- ★C8 A(layout_v1.29 · 현빈 13077 · 12829) — 스텝 배치(왼·가운데·오른·세로 쌓기) = 블럭 전용 칸 → Component Type 끝 · Layout «Alignment» 걷음 · id·data-align·배선 무변 -->
        <span class="prop-label">정렬</span>
        <div class="prop-align-group" id="stb-align-group" style="flex:1 1 0;min-width:0">
        ${alignBtn('arrow-h', 'left',   { label: (window.dstdApply?.FAMILY?.card ? 'Align left' : '왼쪽 정렬'),   active: stepAlign === 'left',   attrs: { 'data-align': 'left'   }, style: 'flex:1' })}
        ${alignBtn('arrow-h', 'center', { label: (window.dstdApply?.FAMILY?.card ? 'Align center' : '가운데 정렬'), active: stepAlign === 'center', attrs: { 'data-align': 'center' }, style: 'flex:1' })}
        ${alignBtn('arrow-h', 'right',  { label: (window.dstdApply?.FAMILY?.card ? 'Align right' : '오른쪽 정렬'), active: stepAlign === 'right',  attrs: { 'data-align': 'right'  }, style: 'flex:1' })}
        ${alignBtn('arrow-h', 'stack',  { label: (window.dstdApply?.FAMILY?.card ? 'Stack vertically' : '세로로 쌓기'), active: stepAlign === 'stack',  attrs: { 'data-align': 'stack'  }, style: 'flex:1' })}
        </div>
      </div>`, _ud),
      sec('content', `
      ${chipStrip}
      <div id="stb-steps-list">${stepsHtml()}</div>
      <span class="prop-field-label">설명</span>${buildTypographySectionHtml({
        p: 'stb-desc', bare: true, size: descSize, sizeMin: 10, sizeMax: 64,
        showFont: false, showWeight: false, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,
      })}`, {   /* ★C7 13320·13073 T1 — 둘째 글 크기 = Component Content 끝(Typography 와 같은 공용 크기 칸 · id stb-desc-size-number 무변) */
        ..._ud,
        headTools: `<button class="prop-btn" id="stb-add-step" style="padding:3px 6px;line-height:0" title="${window.dstdApply?.FAMILY?.card ? 'Add step' : '스텝 추가'}"><svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="5.5" y1="1" x2="5.5" y2="10"/><line x1="1" y1="5.5" x2="10" y2="5.5"/></svg></button>`,
      }),
      /* ★표준 Layout(C2) — 옛 슬라이더 stb-num-size/gap/badge-gap/padl/padr 걷음 · 숫자 칸 id·범위·저장 키 무변 */
      sec('size', layoutSizeRowHTML({ prefix: 'stb', one: { id: 'stb-num-size-number', label: 'Badge', icon: 'px', min: 20, max: 80, value: numSize } })),
      sec('appearance', appearanceSectionHTML({ prefix: 'stb', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: _f6 }).replace('<div class="ui-appearance"', '<div class="ui-appearance" id="stb-app-box"'), { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'stb' }) }),   // ★표준 Appearance A4(C2) — Opacity 만
      sec('layout', `
      ${layoutGapSlotHTML({ id: 'stb-gap-number', value: gap, min: 8, max: 200 })}
      ${layoutGapSlotHTML({ id: 'stb-badge-gap-number', label: 'Badge gap', value: badgeGap, min: 4, max: 200 })}
      <div class="prop-row">
        ${checkHTML({ id: 'stb-connector', label: (window.dstdApply?.FAMILY?.card ? 'Connector' : '연결선'), checked: connector })}
      </div>
      <div class="prop-row" id="stb-connector-style-row" style="display:${connector ? 'flex' : 'none'}">
        <span class="prop-label">스타일</span>
        <select id="stb-connector-style-select" class="prop-select" style="flex:1">
          <option value="line"    ${connectorStyle === 'line'    ? 'selected' : ''}>${window.dstdApply?.FAMILY?.card ? 'Line' : '선'}</option>
          <option value="arrow"   ${connectorStyle === 'arrow'   ? 'selected' : ''}>${window.dstdApply?.FAMILY?.card ? 'Arrow' : '화살표'}</option>
          <option value="divider" ${connectorStyle === 'divider' ? 'selected' : ''}>${window.dstdApply?.FAMILY?.card ? 'Divider' : '가로 구분선'}</option>
        </select>
      </div>`),
      sec('padding', layoutPadSlotHTML({ lId: 'stb-padl-number', rId: 'stb-padr-number', l: stepPadL, r: stepPadR, max: 300,
        chainId: 'stb-ph-chain', chainOn: stepPadL === stepPadR, chainWhy: (window.dstdApply?.FAMILY?.card ? 'Link left and right' : '좌우 잠금/풂') })),   // 옛 머리 사슬 stb-ph-chain 은 슬롯 끝 칸으로(id 무변)
      /* 표준 Typography — 부위마다 정본 한 벌(크기칸만 · 챗 선례). 접두 stb-title/stb-desc ⇒ 숫자칸 id(stb-*-size-number) 옛 그대로 · 저장 키 titleSize/descSize 그대로 · 옛 슬라이더 걷음 */
      // ★C7 13320·13073 T1 — 둘째 글 크기(설명 stb-desc-size-number) = Component Content 끝(위 sec content · 공용 크기 칸 그대로 · 키 descSize 무변) (주석 = 템플릿 밖 · 안에 두면 패널 글로 그려짐)
      sec('typography', [['stb-title', (window.dstdApply?.FAMILY?.card ? 'Title' : '제목'), titleSize, 12, 80]].map(([p, label, size, sizeMin, sizeMax]) => `
      <span class="prop-field-label">${label}</span>${buildTypographySectionHtml({
        p, bare: true, size, sizeMin, sizeMax,
        showFont: false, showWeight: false, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,
      })}`).join(''), _fd),
      sec('fill', `
      <div id="stb-card-bg-row" style="display:${stepStyle === 'card' ? 'block' : 'none'}">${fillSectionHTML({ prefix: 'stb-fill', std: _f6, hiddenWhy: '', hidden: fillHiddenOf(block), on: stepCardBg !== 'transparent', colorHtml: colorFieldHTML({ idPrefix: 'stb-card-bg', hex: stepCardBg, alpha: parseAlphaFromColor(stepCardBg) }), ...(_dC ? { dstd: true } : {}) })}</div>
      <div class="prop-row">
        <span class="prop-label">배지 배경</span>
        ${colorFieldHTML({ idPrefix: 'stb-num-bg', hex: numBg, alpha: parseAlphaFromColor(numBg) })}
      </div>
      `, { headTools: _dC ? fillHeadToolsHTML({ prefix: 'stb-fill', std: _f6, dstd: true }) : stepStyle === 'card' ? fillHeadToolsHTML({ prefix: 'stb-fill', std: _f6, on: stepCardBg !== 'transparent' }) : '' }),   // U403 card#13 — 깃발 켬 = 머리 [접기](A4 dstd) 늘 · ＋ = 카드 꼴 몸 빈 줄(stb-fill-add 그대로)   // 표준 Fill F5-1 — 카드 배경 = 표준 줄(카드 꼴일 때만 · 없음 = 'transparent') · 배지 배경 = 부위 색 줄 그대로
      /* 309(지디 판정 · S14 규칙) — 글 부위 색 여럿(배지 글자·제목·설명) = Fill 밖 Selection Colors · 칸·id·배선 그대로 */
      sec(_f6 ? 'special' : 'selection', selectionColorsSectionHTML([
        { label: '배지 글자', html: colorFieldHTML({ idPrefix: 'stb-num-color', hex: numColor, alpha: parseAlphaFromColor(numColor) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="stb-num-color-field"') },
        { label: '제목 색', html: colorFieldHTML({ idPrefix: 'stb-title-color', hex: titleColor, alpha: parseAlphaFromColor(titleColor) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="stb-title-color-field"') },
        { label: '설명 색', html: colorFieldHTML({ idPrefix: 'stb-desc-color', hex: descColor, alpha: parseAlphaFromColor(descColor) }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="stb-desc-color-field"') },
      ], { own: _f6 ? 'special:Step' : 'selection' }), _f6 ? { ..._ud, title: 'Step' } : {}),   // F6-c — 글 부위 색 셋 → 깃발 켬 = Component «Step»(13590 · id·배선 무변)
      sec('special', `
      <div class="prop-row" title="${window.dstdApply?.FAMILY?.card ? 'Start: first number of this step block (numbers continue across step blocks) · Format: how the badge is written' : '시작: 이 step-block의 첫 번호 (다른 step-block과 01/02/03 순차 표시) · 형식: 배지 표기 방식'}">
        <span class="prop-label" style="width:auto;flex:0 0 auto">${window.dstdApply?.FAMILY?.card ? 'Start' : '시작'}</span>
        <input type="number" class="prop-number" id="stb-start-number" min="1" max="99" value="${parseInt(block.dataset.startNumber) || 1}" style="width:44px;flex:0 0 auto">
        <select id="stb-badge-fmt-select" class="prop-select" style="flex:1;min-width:0;margin-left:4px">
          <option value="number"  ${badgeFormat === 'number'  ? 'selected' : ''}>1, 2, 3</option>
          <option value="padded"  ${badgeFormat === 'padded'  ? 'selected' : ''}>01, 02, 03</option>
          <option value="alpha"   ${badgeFormat === 'alpha'   ? 'selected' : ''}>A, B, C</option>
          <option value="step"    ${badgeFormat === 'step'    ? 'selected' : ''}>STEP 01</option>
          <option value="point"   ${badgeFormat === 'point'   ? 'selected' : ''}>POINT 01</option>
        </select>
      </div>`, { ..._ud, title: 'Badge' }),
    ],
  });

  // ⚠️renderStepBlock은 innerHTML을 통째로 갈아끼운다 → 선택 스텝 아웃라인 마커도 같이 날아간다.
  //   모든 재렌더 경로가 이 헬퍼를 통과하므로 여기서 한 번만 복구한다(bn2 rerender와 동일 규약).
  function rerender() {
    window.renderStepBlock?.(block);
    _stbSyncMark(block, activeIdx);
    window.scheduleAutoSave?.();
  }

  // ── 방향 토글 ──
  propPanel.querySelector('#stb-orient').addEventListener('change', e => {   // 115 — 변형 = 라벨 + 드롭다운(키 stepOrient 무변)
    block.dataset.stepOrient = e.target.value;
    rerender();
    window.pushHistory?.();
  });

  // ── 스타일 ──
  propPanel.querySelector('#stb-style').addEventListener('change', e => {
    block.dataset.stepStyle = e.target.value;
    const cardBgRow = propPanel.querySelector('#stb-card-bg-row');
    if (cardBgRow) cardBgRow.style.display = e.target.value === 'card' ? 'block' : 'none';   // 표준 Fill F5-1 — 그릇 = 표준 줄 감싼 div(flex 면 줄이 옆으로 눌림)
    rerender();
    window.pushHistory?.();
  });

  // ── 정렬 토글 ──
  propPanel.querySelector('#stb-align-group').addEventListener('click', e => {
    const btn = e.target.closest('[data-align]');
    if (!btn) return;
    block.dataset.stepAlign = btn.dataset.align;
    rerender();
    propPanel.querySelectorAll('#stb-align-group [data-align]').forEach(b => b.classList.toggle('active', b === btn));
    window.pushHistory?.();
  });

  // ── 색상 피커 ──
  function bindColor(idPrefix, datasetKey, initialVal) {
    wireColorField(idPrefix, {
      initialAlpha: parseAlphaFromColor(initialVal),
      onApply: (c) => { block.dataset[datasetKey] = c; rerender(); },
      onCommit: () => window.pushHistory?.(),
    });
  }

  bindColor('stb-card-bg',    'stepCardBg', stepCardBg);
  /* 표준 Fill F5-1 — − = stepCardBg 'transparent' · ＋ = 지난 색 · 없으면 토큰 기본 */
  wireFillSection({ prefix: 'stb-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); rerender(); },   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, stepCardBg); block.dataset.stepCardBg = 'transparent'; rerender(); showStepProperties(block, activeIdx); },
    add: () => { block.dataset.stepCardBg = fillLast.get(block.id, _stepToken('--preset-step-card-bg', '#f5f5f5')); rerender(); showStepProperties(block, activeIdx); },
    commit: () => window.pushHistory?.() } });
  bindColor('stb-num-bg',     'numBg',      numBg);
  bindColor('stb-num-color',  'numColor',   numColor);
  bindColor('stb-title-color','titleColor', titleColor);
  bindColor('stb-desc-color', 'descColor',  descColor);

  // ── 슬라이더 ──
  function bindSize(numberId, min, max, datasetKey) {
    const number = propPanel.querySelector('#' + numberId);
    if (!number) return;
    /* input = 바로 그림(화살표 스텝·Enter 합성 input — prop-number-commit-guard.js) · change = 이력 한 번 */
    const apply = () => { block.dataset[datasetKey] = Math.max(min, Math.min(max, parseInt(number.value) || min)); rerender(); };
    number.addEventListener('input', apply);
    number.addEventListener('change', () => { apply(); window.pushHistory?.(); });   // 옛 숫자칸 꼴: change 도 값을 먹인다
  }

  bindSize('stb-title-size-number', 12, 80, 'titleSize');
  bindSize('stb-desc-size-number',  10, 64, 'descSize');
  /* ★표준 Layout(C2) — 칸 배선은 부품(input = 범위 안이면 바로 · change = 잘라 그린 «뒤» 이력 한 번 · 빈 칸 = 옛 값) · 옛 bindSlider 와 같은 키·범위 */
  const wireOne = (numberId, min, max, key) => wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId, min, max, apply: (v) => { block.dataset[key] = v; rerender(); } } });
  wireOne('stb-num-size-number', 20, 80, 'numSize');
  wireOne('stb-gap-number', 8, 200, 'gap');
  wireOne('stb-badge-gap-number', 4, 200, 'badgeGap');
  wireAppearanceSection({ op: { numberId: 'stb-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // ★표준 Appearance A4(C2)
  // ── 좌우 패딩 체인 ──
  {
    let padLinked = stepPadL === stepPadR;
    const chainBtn = propPanel.querySelector('#stb-ph-chain');
    const plNum    = propPanel.querySelector('#stb-padl-number');
    const prNum    = propPanel.querySelector('#stb-padr-number');
    chainBtn.addEventListener('click', () => {
      padLinked = !padLinked;
      chainBtn.classList.toggle('active', padLinked);
      chainBtn.setAttribute('aria-pressed', String(padLinked));
      if (padLinked) {
        const v = parseInt(plNum.value);
        block.dataset.stepPadR = v; prNum.value = v;
        rerender();
      }
    });
    const setL = v => {
      block.dataset.stepPadL = v;
      if (padLinked) { block.dataset.stepPadR = v; prNum.value = v; }
      rerender();
    };
    const setR = v => {
      block.dataset.stepPadR = v;
      if (padLinked) { block.dataset.stepPadL = v; plNum.value = v; }
      rerender();
    };
    /* ★표준 Layout(C2) — 왼·오 칸 = 부품(잠금이면 짝 칸도 같은 값 · 이력 한 번 · 빈 칸 = 옛 값) */
    wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId: 'stb-padl-number', max: 300, apply: setL } });
    wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId: 'stb-padr-number', max: 300, apply: setR } });
  }

  // ── 배지 형식 ──
  propPanel.querySelector('#stb-badge-fmt-select').addEventListener('change', e => {
    block.dataset.badgeFormat = e.target.value;
    rerender();
    window.pushHistory?.();
  });


  // ── 시작 번호 (이 step-block 첫 번호) ──
  const startNumInput = propPanel.querySelector('#stb-start-number');
  if (startNumInput) {
    startNumInput.addEventListener('input', () => {
      const v = Math.max(1, Math.min(99, parseInt(startNumInput.value) || 1));
      block.dataset.startNumber = v;
      rerender();
    });
    startNumInput.addEventListener('change', () => {
      window.pushHistory?.('시작 번호');
      window.scheduleAutoSave?.();
    });
  }

  // ── 연결선 토글 ──
  /* 깃발 켬 = 스타일 고르개가 표준 Style 줄로 옮겨 감(dstd 다리) → 옛 줄만 숨기면 그 줄이 남음 · 표준 줄도 같이(끔 = 그 줄 없음 = null · 옛 줄 꼴 그대로) */
  const connStdRow = () => propPanel.querySelector('.prop-std [data-rid="stb-connector-style-select"]');
  if (!connector && connStdRow()) connStdRow().style.display = 'none';
  propPanel.querySelector('#stb-connector').addEventListener('change', e => {
    block.dataset.connector = String(e.target.checked);
    const styleRow = propPanel.querySelector('#stb-connector-style-row');
    if (styleRow) styleRow.style.display = e.target.checked ? 'flex' : 'none';
    const stdRow = connStdRow(); if (stdRow) stdRow.style.display = e.target.checked ? '' : 'none';
    rerender();
    window.pushHistory?.();
  });

  // ── 연결선 스타일 ──
  propPanel.querySelector('#stb-connector-style-select').addEventListener('change', e => {
    block.dataset.connectorStyle = e.target.value;
    rerender();
    window.pushHistory?.();
  });

  // ── 스텝 목록 ──
  function rebindStepsList() {
    const list = propPanel.querySelector('#stb-steps-list');
    if (!list) return;
    list.innerHTML = stepsHtml();

    /* ★[R1 · 2026-09-22 · T-005 ④ · T-030 ⑤] 이 두 칸은 `input` 하나뿐이라 히스토리에
       칸을 «한 번도» 안 만들었다. 그래서 제목·설명을 고친 뒤 ⌘Z 를 누르면 그 편집이 아니라
       «그 앞 동작»이 풀렸다(스텝 추가 10→9 와 설명 되돌림이 «동시에»).
       고침 = 같은 파일 #stb-start-number(위 :372~:380)와 «같은 꼴»로 맞춘다 —
         `input` = 적용(타자마다) · `change` = 히스토리 한 칸(포커스 떠날 때 한 번).
       ⛔`input` 쪽에 pushHistory 를 달지 마라 — 글자 하나마다 칸이 생긴다.
       ⛔updateStepBlock 을 타게 바꾸지도 마라 — 그러면 js/model-update-history.js 가
         끝 표본을 찍어 주므로 여기서 또 찍는 꼴이 된다(중복은 무변화 차단이 삼키지만
         라벨이 엉킨다). rerender() 는 renderStepBlock 이라 그 통로를 안 탄다. */
    propPanel.querySelectorAll('.stb-title-input').forEach(el => {
      el.addEventListener('input', () => {
        const i = parseInt(el.dataset.idx);
        steps[i].title = el.value;
        block.dataset.steps = JSON.stringify(steps);
        rerender();
      });
      el.addEventListener('change', () => {
        window.pushHistory?.('스텝 제목');
        window.scheduleAutoSave?.();
      });
    });

    propPanel.querySelectorAll('.stb-desc-input').forEach(el => {
      el.addEventListener('input', () => {
        const i = parseInt(el.dataset.idx);
        steps[i].desc = el.value;
        block.dataset.steps = JSON.stringify(steps);
        rerender();
      });
      el.addEventListener('change', () => {
        window.pushHistory?.('스텝 설명');
        window.scheduleAutoSave?.();
      });
    });

    propPanel.querySelectorAll('.stb-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.idx);
        if (steps.length <= 1) return;
        window.pushHistory?.();
        steps.splice(i, 1);
        block.dataset.steps = JSON.stringify(steps);
        rerender();
        // 삭제된 스텝이 보고 있던 스텝이면 한 칸 앞으로(bn2 삭제 핸들러와 동일 규약) — 칩도 같이 갱신되니 전체 재렌더.
        showStepProperties(block, activeIdx === null ? null : Math.max(0, i - 1));
        /* ★[R1 · 2026-09-22] «끝 표본» — 위 :444 push-before 와 짝. 「스텝 추가」와 같은 병이라
           같이 닫는다(지운 «뒤» 상태가 스택에 없으면 다음 편집과 함께 풀린다). */
        window.pushHistory?.('스텝 삭제');
      });
    });
  }

  rebindStepsList();

  // ⑨ 스텝 선택 칩 — 클릭한 스텝만 펼친다("전체"는 옛 동작인 일괄 펼침으로 복귀)
  propPanel.querySelectorAll('#stb-step-chips [data-step-chip]').forEach(chip => {
    chip.addEventListener('click', () => {
      const v = chip.dataset.stepChip;
      showStepProperties(block, v === 'all' ? null : parseInt(v, 10));
    });
  });

  propPanel.querySelector('#stb-add-step').addEventListener('click', () => {
    expandSection('content');   // 새 항목은 Content 절에 생긴다 — 접혀 있으면 펼쳐 보인다(U5 · 틀 expandSection)
    // ★UI도 API(updateStepBlock, step-block.js:419)와 같은 상한(10) — QA 실측(적대적 QA)
    //   에서 UI만 무제한이라 36개까지 만들어져 상태 불일치가 났다(2026-09-15).
    if (steps.length >= 10) { window.showToast?.('스텝은 최대 10개까지입니다'); return; }
    window.pushHistory?.();
    /* ★기본 설명도 넣는다 — 캔버스는 설명이 비면 설명 칸 자체를 안 그려(step-block.js 변형 9곳)
     *   캔버스에서 설명을 넣을 자리가 없었다(2026-09-15 현빈 제보: 4단계 추가 시 설명 없음).
     *   기본 3단계(step-block.js:15~17)와 같은 말투. 상한 10(위) 까지만 필요하다. */
    const _ORD = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
    const _n = steps.length;
    steps.push({ title: `${_n + 1}단계`, desc: `${_ORD[_n] || (_n + 1)} 번째 단계 설명` });
    block.dataset.steps = JSON.stringify(steps);
    rerender();
    // 새로 추가한 스텝을 바로 펼쳐준다(전체 보기 중이면 전체 유지) — bn2-line-add와 동일 규약.
    showStepProperties(block, activeIdx === null ? null : steps.length - 1);
    /* ★[R1 · 2026-09-22 · T-030 ⑤] «끝 표본» — 위 :468 push-before 하나로는 그 카드가 안 닫힌다.
       push-before 는 «9개» 상태를 찍는다. 그러면 「10개인데 설명은 기본값」 표본이 한 번도 없어서,
       설명을 고치고 ⌘Z 하면 «10→9 와 설명 되돌림»이 한꺼번에 일어난다(현빈 제보 그대로).
       ⇒ 늘리고 «난 뒤»에 한 번 더 찍는다(⛔옮기기가 아니라 더하기). */
    window.pushHistory?.('스텝 추가');
  });
  wireFloatToggle({ block, buttonId: 'stb-float-toggle', rerender: () => { showStepProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'stb-x-number', yId: 'stb-y-number' });
}

window.showStepProperties = showStepProperties;
