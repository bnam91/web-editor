import { propPanel } from '../globals.js';
import { blockHeaderHTML, wireRotRow, FLOW_ALIGN_KEY, checkHTML } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { fxAddOffHTML } from '../effects-registry.js';   // QA34 3-7 — Effects 절 흐림(태그 묶음 꼴)
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';   // 표준 Fill F5-1b(탑 import 6행과 떨어진 자리)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { strokeSectionHTML, wireStrokeSection } from './_stroke-section.js';
import { positionSectionHTML, positionHeadToolsHTML, wirePositionSection } from './_position-section.js';   // 표준 Position 절(0.9.14 73행 P3)
import { sanitizeSvgString, svgDroppedNote } from '../util/sanitize-svg.js';
import { normIconStroke, isStrokeIcon, iconStrokeOf, applyIconStroke, msFillState, msNameFor, ICON_STROKE_MIN, ICON_STROKE_MAX, ICON_STROKE_STEP } from '../blocks/icon-variant.js';   /* ICON-FEATHER-MATERIAL(261121) 선 두께·채움 */

import { layoutSizeRowHTML, layoutPadSlotHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(C2)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance A4(C2)

/* ICON-FEATHER-MATERIAL — Iconify 에서 SVG 한 장(iconify-panel _doInsert 와 같은 검사: HTTP 오류·SVG 아님 = 실패) · 세척본만 돌려준다. */
async function _fetchIconSvg(name) {
  const [prefix, icon] = String(name).split(':');
  try {
    const res = await fetch(`https://api.iconify.design/${prefix}/${icon}.svg`);
    if (!res.ok) return null;
    const body = await res.text();
    if (!/^\s*<svg[\s>]/i.test(body)) return null;
    return sanitizeSvgString(body) || null;
  } catch (_) { return null; }
}

/* 아이콘 색 칠하기 한 곳 — 숨김 키(data-fill-hidden)면 투명 · 아니면 iconColor(없으면 손 0 = 옛 바이트) */
function _paintIcnColor(block) {
  if (fillHiddenOf(block)) block.style.color = 'transparent';
  else if (block.dataset.iconColor) block.style.color = block.dataset.iconColor;
  else if (block.style.color === 'transparent') block.style.color = '';
}

/** @param {object} [o] 모달 아이콘 슬롯(prop-modal showModalIconProperties)이 쓴다 — noAlign = 정렬 절 안 그림(슬롯의 .row = 모달 row) · headTop = 이름표 상자 맨 앞 HTML(돌아가는 단추) · RP-STD2-MATRIX-B15 그린 뒤 깎기 0 */
export function showIconifyProperties(block, { noAlign = false, headTop = '' } = {}) {
  const iconName = block.dataset.iconName || '';
  const size     = parseInt(block.dataset.size)     || 64;
  const rotation = parseInt(block.dataset.rotation) || 0;
  const color    = block.dataset.iconColor || '#000000';
  const colorAlpha = parseAlphaFromColor(color);
  /* ★오버레이(플로팅) — 공용 js/overlay-float.js(아이콘은 posElOf 가 «자기 자신»). 선례: prop-grid.js(그리드 오버레이).
     ⛔정적 import 하지 않는다 — unit 하네스 여럿이 이 파일을 축소 복사로 불러서 import 를 늘리면 모듈 로드가 통째로 실패한다
       (그리드 d9c3525e 가 실측한 함정). window 로 부른다. */
  const floating = block.dataset.overlayBlock === 'true';
  const isRaster = block.dataset.raster === '1'; // PNG/JPG(<img>) — currentColor 착색 불가 → 색 UI 비활성
  /* ICON-FEATHER-MATERIAL-RESEARCH-01(현빈 261121 발주2 #3) — 넣은 뒤 그 아이콘에서: 선 아이콘(뿌리 stroke-width · Feather 등) = «선 두께» · Material Symbols = «채움/선» */
  const _rootSvg = isRaster ? null : block.querySelector(':scope > svg');
  const strokeable = isStrokeIcon(_rootSvg);
  const strokeW = strokeable ? (normIconStroke(block.dataset.iconStroke) ?? normIconStroke(iconStrokeOf(_rootSvg)) ?? 2) : null;
  const fillState = isRaster ? null : msFillState(iconName);
  const std = compTabInScope(block);   // ★③ F3-b — COMP_TAB_FAMILY.f3 켜면 범위 안 = 표준 접기(13540 ⑨ · 에셋 꼴) · 끔 = 옛 바이트
  /* QA34 3-7·3-8(8910 표준 절 · f3 깃발 문 · 끔 = 옛 바이트) — 정렬 3 = Layout → Position 흐름 정렬 줄(에셋 13320 꼴 · id icn-align-group·키 dataset.align·배선 그대로) · Padding·Effects = 흐림+까닭 */
  const _alignPos = std && !noAlign && !floating;
  const _dA = !!window.dstdApply?.FAMILY?.asset;   // U403 asset#20(지디 261227 owner 예외) — asset 묶음 깃발 켬 = 늘 막힌 Effects ＋ 절 안 냄(카탈로그 not 21) · 끔 = 옛 바이트
  /* ★283·210 #37 Fill 눈 살림 — 키 = 표준 data-fill-hidden(숨길 때만 · 새 키 0) · 그리기 = 아이콘 색(currentColor)을 투명으로(_paintIcnColor 한 곳)
   *  모달 아이콘 슬롯 = 모달이 제 색으로 다시 그려(prop-modal slot.style.color) 숨김이 안 먹음 → 흐림 그대로 */
  /* SLIDE-BLOCK-PRESET-INSTA-01 — 슬라이드 인스타 게시물의 하트·저장 아이콘(data-ig-btn)만 «특수기능» 켬/끔 줄(Component 탭 special 절 · 판 Ⓕ) */
  const _igBtn = !isRaster && (block.dataset.igBtn === 'heart' || block.dataset.igBtn === 'save') && typeof window.igBtnSet === 'function' ? block.dataset.igBtn : '';
  const eyeWhy = block.closest?.('.modal-block') ? (window.dstdApply?.FAMILY?.asset ? "Icons in a modal can't be hidden yet" : '모달 아이콘은 숨기기를 못 해요 — 곧 지원') : '';

  renderPanel(block, {
    header: headTop + blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Icon',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      sec('content', `
      <div class="prop-row" style="gap:4px;">
        <span class="prop-label" id="icn-name-label" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;color:#888;"></span>
        <button class="prop-btn" id="icn-replace-btn" title="${window.dstdApply?.FAMILY?.asset ? 'Replace from Iconify' : 'Iconify에서 교체'}"
          style="width:auto;height:auto;padding:3px 8px;font-size:10px;">${window.dstdApply?.FAMILY?.asset ? 'Replace' : '교체'}</button>
        <button class="prop-btn" id="icn-svg-file-btn" title="${window.dstdApply?.FAMILY?.asset ? 'Load a local image file (SVG, PNG, JPG)' : '로컬 이미지 파일 불러오기 (SVG·PNG·JPG)'}"
          style="width:auto;height:auto;padding:3px 8px;font-size:10px;">${window.dstdApply?.FAMILY?.asset ? 'Image file' : '이미지 파일'}</button>
        <input type="file" id="icn-svg-file-input" accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg" style="display:none">
      </div>`),
      // 플로팅 토글 = Position 절 머리 손잡이(§2-1 — 플로팅·X/Y·회전은 Position)
      sec('position', `
      ${/* 0/90/180/270 단추 4 걷음(현빈 GO 261124 14:25 · 키 rotation 무변 · 90° 돌리기 = 회전 줄 ↻) · C8 13073 P1 — 자리 줄 + 회전 = 공용 한 번(옛 floatPositionRowHTML 직접 + xy:false 두 번) */ ''}${positionSectionHTML({ prefix: 'icn', flowAlign6: compTabInScope(block), ...(_alignPos ? { flowAlign: { key: block.dataset.align || 'center', id: 'icn-align-group' } } : {}), posEl: block, rot: { p: 'icn', numberId: 'icn-rot-number', value: (rotation > 180 ? rotation - 360 : rotation), flipH: block.dataset.flipH === '1', flipV: block.dataset.flipV === '1' } })}`, { headTools: positionHeadToolsHTML({ prefix: 'icn', ialId: 'icn-float-toggle', ialOn: floating }) }),   // 표준 Position P3(슬라이드 모드 씀 · 90° 단추 4 걷음 = 현빈 GO 261124 14:25)
      sec('size', layoutSizeRowHTML({ prefix: 'icn', one: { id: 'icn-size-number', label: 'Size', icon: 'px', min: 16, max: 512, value: size } })),   // ★표준 Layout(C2) — 옛 슬라이더 icn-size-slider 걷음 · 숫자 칸 id·범위 무변
      ...(_alignPos ? [sec('padding', layoutPadSlotHTML({ na: '아이콘은 패딩 칸이 없어요 — 크기는 Size 로 정해요' }), { std: true }),   // QA34 3-8 — 8910 Layout Padding = 흐림+까닭(에셋 L5a 꼴)
        ...(_dA ? [] : [sec('effects', '', { headTools: fxAddOffHTML('icn', '아이콘은 붙일 효과가 없어요') })])] : []),   // QA34 3-7 — 8910 Effects 절 = 막힌 ＋ + 까닭(태그 묶음 꼴 · 새 키 0)
      sec('appearance', appearanceSectionHTML({ prefix: 'icn', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: std }), { fold: std ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'icn' }) }),   // ★표준 Appearance A4(C2) — Opacity 만(모서리 없음)
      // 플로팅이면 정렬이 뜻이 없다 ⇒ 절째 안 그린다(숨긴 줄만 든 빈 머리 금지)
      sec('layout', floating || noAlign || _alignPos ? '' : `
      <span class="prop-field-label">Alignment</span>${/* rpqa g1#36 — 글·에셋 Layout 과 같은 꼴(라벨 위 · 영어) */ ''}
      <div class="prop-row">
        <div class="prop-align-group" id="icn-align-group">
          <button class="prop-align-btn${(block.dataset.align || 'center') === 'left'   ? ' active' : ''}" data-align="left"   title="${window.dstdApply?.FAMILY?.asset ? 'Align left' : '좌측 정렬'}">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="1" y1="6" x2="9" y2="6"/><line x1="1" y1="9" x2="11" y2="9"/><line x1="1" y1="12" x2="7" y2="12"/></svg>
          </button>
          <button class="prop-align-btn${(block.dataset.align || 'center') === 'center' ? ' active' : ''}" data-align="center" title="${window.dstdApply?.FAMILY?.asset ? 'Align center' : '중앙 정렬'}">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="3" y1="6" x2="11" y2="6"/><line x1="2" y1="9" x2="12" y2="9"/><line x1="4" y1="12" x2="10" y2="12"/></svg>
          </button>
          <button class="prop-align-btn${(block.dataset.align || 'center') === 'right'  ? ' active' : ''}" data-align="right"  title="${window.dstdApply?.FAMILY?.asset ? 'Align right' : '우측 정렬'}">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="5" y1="6" x2="13" y2="6"/><line x1="3" y1="9" x2="13" y2="9"/><line x1="7" y1="12" x2="13" y2="12"/></svg>
          </button>
        </div>
      </div>`),
      /* ★표준 Stroke 2-5(현빈 261124 ⓑ · 8910 #mkp-linestroke) — 선 아이콘: 굵기만(색 = Fill 의 아이콘 한 색) · ＋/− · 위치 · ⫶ 없음 · 옛 id icn-stroke-w-number · 걸음·한도 = icon-variant 상수 그대로 */
      sec('stroke', strokeable ? strokeSectionHTML({ prefix: 'icn-stroke', noColor: true, noAlign: true, width: strokeW, minWidth: ICON_STROKE_MIN, maxWidth: ICON_STROKE_MAX, step: ICON_STROKE_STEP, widthId: 'icn-stroke-w-number' }) : '', { fold: std && strokeable ? 'open' : undefined }),   // 196(C8b ⑨) — 범위 안 = 머리 공용 접기(굵기만 · ＋/− 없음 = 선 아이콘은 늘 선)
      sec('fill', `${isRaster ? `
      <div class="prop-row">
        <span class="prop-label" style="font-size:10px;color:#888;line-height:1.4;">${window.dstdApply?.FAMILY?.asset ? "Images (PNG/JPG) can't be recolored" : '이미지(PNG/JPG)는 색을 바꿀 수 없어요'}</span>
      </div>` : fillSectionHTML({ prefix: 'icn-fill', hiddenWhy: eyeWhy, hidden: fillHiddenOf(block), removeWhy: (window.dstdApply?.FAMILY?.asset ? "Can't remove yet — the icon would disappear" : '아이콘이 안 보이게 되는 길이라 지금은 못 지워요'), colorHtml: colorFieldHTML({ idPrefix: 'icn-color', hex: color, alpha: colorAlpha }),
        slotsBelow: fillState ? `<div class="ui-fill-slot" data-slot="below" data-slot-kind="ms-fill"${_igBtn ? ' style="display:none;"' : ''}>
      <div class="prop-row">
        <span class="prop-label">${window.dstdApply?.FAMILY?.asset ? 'Fill' : '채움'}</span>
        <div class="prop-align-group" id="icn-ms-fill-group">
          <button class="prop-align-btn${fillState === 'fill' ? ' active' : ''}" data-ms-fill="fill" title="${window.dstdApply?.FAMILY?.asset ? 'Filled (Material Symbols)' : '채운 모양(Material Symbols)'}">${window.dstdApply?.FAMILY?.asset ? 'Filled' : '채움'}</button>
          <button class="prop-align-btn${fillState === 'outline' ? ' active' : ''}" data-ms-fill="outline" title="${window.dstdApply?.FAMILY?.asset ? 'Outlined (Material Symbols)' : '선 모양(Material Symbols)'}">${window.dstdApply?.FAMILY?.asset ? 'Outlined' : '선'}</button>
        </div>
      </div></div>` : '' })}`, std && !isRaster ? { headTools: fillHeadToolsHTML({ prefix: 'icn-fill', on: true, std: true }), std: true } : undefined),   // F3-b — 범위 안 = 409④ 머리 접기 토글   // 표준 Fill F5-1b — 아이콘 색 = 표준 줄(− 막힘 = 아이콘이 안 보임 · 사실) · «채움/선»(Material Symbols) = 슬롯(ms-fill) · 이미지 아이콘 = 옛 까닭 줄 그대로(막힘)
      _igBtn ? sec('special', `
      <div class="prop-row">${checkHTML({ id: 'icn-ig-on', label: _igBtn === 'heart' ? 'Liked' : 'Saved', checked: !!window.igBtnOn?.(block) })}</div>`, { title: 'Instagram' }) : '',   // 슬라이드 인스타 단추(data-ig-btn) 제 절 · 제목 = 지디 261223 확정 · 이 아이콘엔 위 «채움/선» 줄 숨김(지디 261223 ②)
      // 옛 「내 SVG 프리셋」 — 내 라이브러리(저장·불러오기). 블록 고유 절
      sec('special', `
      <div class="prop-row" style="gap:4px;">
        <span class="prop-label">카테고리</span>
        <select id="icn-preset-cat" class="prop-number" style="flex:1;width:auto;text-align:left;padding:0 6px;">
          <option value="">${window.dstdApply?.FAMILY?.asset ? 'Loading…' : '로딩중...'}</option>
        </select>
        <button class="prop-btn" id="icn-preset-new-cat-btn" title="${window.dstdApply?.FAMILY?.asset ? 'Add category' : '새 카테고리 추가'}" style="width:24px;height:24px;padding:0;font-size:14px;line-height:1;">+</button>
      </div>
      <div class="prop-row" id="icn-preset-newcat-row" style="display:none;gap:4px;margin-top:4px;">${window.dstdApply?.FAMILY?.asset ? '<span class="prop-label">New category</span>' : ''}
        <input type="text" id="icn-preset-newcat-input" placeholder="${window.dstdApply?.FAMILY?.asset ? 'Type a category name, then press Enter' : '새 카테고리 이름 입력 후 Enter'}" class="prop-color-hex" style="flex:1;">
        <button class="prop-btn" id="icn-preset-newcat-cancel" title="${window.dstdApply?.FAMILY?.asset ? 'Cancel' : '취소'}" style="width:24px;height:24px;padding:0;font-size:11px;">✕</button>
      </div>
      <div id="icn-preset-grid" style="display:grid;grid-template-columns:repeat(3, 1fr);gap:6px;margin-top:6px;min-height:24px;"></div>
      <div class="prop-row" style="gap:4px;">
        <button class="prop-btn" id="icn-preset-save-btn" title="${window.dstdApply?.FAMILY?.asset ? 'Save this SVG to my library (current category)' : '현재 SVG를 내 라이브러리에 저장 (현재 선택된 카테고리로)'}" style="flex:1;height:24px;padding:0 8px;font-size:11px;">${window.dstdApply?.FAMILY?.asset ? 'Save to library' : '라이브러리에 저장'}</button>
      </div>
      <div class="prop-row" id="icn-preset-save-row" style="display:none;gap:4px;margin-top:4px;">${window.dstdApply?.FAMILY?.asset ? '<span class="prop-label">Name</span>' : ''}
        <input type="text" id="icn-preset-save-input" placeholder="${window.dstdApply?.FAMILY?.asset ? 'Name (press Enter to save)' : '이름 (Enter로 저장)'}" class="prop-color-hex" style="flex:1;">
        <button class="prop-btn" id="icn-preset-save-cancel" title="${window.dstdApply?.FAMILY?.asset ? 'Cancel' : '취소'}" style="width:24px;height:24px;padding:0;font-size:11px;">✕</button>
      </div>
      <!-- 옛 자리 = 패널 맨 끝(따로 절) — 위 「교체」(작은 단추)와 붙지 않게 마지막 절 끝에 둔다 -->
      <button class="prop-btn-full" id="icn-open-modal-btn">${window.dstdApply?.FAMILY?.asset ? 'Replace from Iconify' : 'Iconify에서 교체'}</button>`, { title: 'Library' }),
    ],
  });

  /* ★아이콘 이름은 틀에 안 넣는다 (T-049) — 빈 칸 + 프로퍼티 쓰기. */
  const iconLabel = propPanel.querySelector('#icn-name-label');
  iconLabel.title = iconName || (window.dstdApply?.FAMILY?.asset ? 'No icon yet — choose one with Replace' : '아직 고른 아이콘이 없다 — «교체»로 Iconify 에서 고른다');   // rpqa g1#35 — 새 아이콘 = 빈 자리표 그림 · «(없음)» 대신 상태 낱말
  iconLabel.textContent = iconName || (window.dstdApply?.FAMILY?.asset ? 'No icon' : '빈 아이콘');   // ko22 ㉰ — 빈 상태 글 깃발 켬만 영어(지디 판 «No icon») · 끔 = 옛 한글

  // ── SVG 프리셋 라이브러리 ────────────────────────────────────────────
  const presetCatSelect = propPanel.querySelector('#icn-preset-cat');
  const presetGrid      = propPanel.querySelector('#icn-preset-grid');
  let _presetCategories = [];

  /* VISUAL-9(261119): 피그마 SVG 는 거의 다 clip0 같은 «같은 id» — 칸·블럭마다 접두사를 붙여 서로 잘라먹지 않게(마킹 블럭 mk-<블럭id>- 선례).
     세척이 버린 태그(text 등)는 조용히 넘기지 않는다 — 미리보기 칸 툴팁 + 적용 때 토스트. 허용 목록(보안 경계)은 그대로. */
  const _droppedNote = svgDroppedNote;
  const renderPresetGrid = (catName) => {
    presetGrid.innerHTML = '';
    const cat = _presetCategories.find(c => c.name === catName);
    if (!cat) return;
    cat.items.forEach((it, idx) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;aspect-ratio:1;';
      const cell = document.createElement('button');
      cell.className = 'prop-btn';
      cell.title = `${catName} / ${it.name} — 클릭하면 적용`;
      cell.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:4px;background:#ffffff;border:1px solid var(--ui-border-mid, #ddd);border-radius:4px;cursor:pointer;overflow:hidden;';
      cell.dataset.cat = catName;
      cell.dataset.file = it.file;
      // 비동기 미리보기 로드 — SVG 색은 어두운 회색(흰 배경에서 잘 보임)
      window.electronAPI?.svgPresets?.read({ category: catName, file: it.file }).then(res => {
        if (res?.ok && res.svg) {
          const dropped = [];
          cell.innerHTML = sanitizeSvgString(res.svg, { idPrefix: `icnp${idx}-`, dropped, allowText: true });   // ★라이브러리 파일은 사용자 폴더에 있어 손댈 수 있다 — 그릴 때 거른다(SEC · 피그마 에셋 가져오기 앞 단독 커밋)
          const svg = cell.querySelector('svg');
          if (svg) { svg.setAttribute('width', '28'); svg.setAttribute('height', '28'); svg.style.color = '#222'; }
          if (dropped.length) { cell.title += _droppedNote(dropped); cell.dataset.svgDropped = dropped.join(','); }
        }
      });
      cell.addEventListener('click', async () => {
        const res = await window.electronAPI?.svgPresets?.read({ category: catName, file: it.file });
        if (!res?.ok) { window.showToast?.('SVG 로드 실패: ' + (res?.error || '')); return; }
        const dropped = [], bid = String(block.id || '').replace(/[^A-Za-z0-9_-]/g, '');
        /* 모달 아이콘 슬롯은 모달이 기본 세척(sanitizeIconMarkup)으로 다시 그린다 ⇒ 글자를 싣지 않고 토스트로 말한다(보이는 것 = 남는 것 · 지디 261126) */
        const svg = sanitizeSvgString(res.svg, { idPrefix: bid ? `icn-${bid}-` : '', dropped, allowText: !block.closest?.('.modal-block') });   // ★같은 까닭 — 블럭에 넣고 dataset 에 남기는 것도 세척본
        if (!svg) { window.showToast?.('SVG 를 읽을 수 없습니다(안전하지 않거나 그림이 아님)'); return; }
        if (dropped.length) window.showToast?.(`SVG 에서 지원하지 않는 요소를 뺐습니다${_droppedNote(dropped)}`);
        const existingSvg = block.querySelector('svg');
        if (existingSvg) existingSvg.remove();
        const existingImg = block.querySelector('img'); // 래스터(PNG)였다면 <img> 제거
        if (existingImg) existingImg.remove();
        block.insertAdjacentHTML('beforeend', svg);
        const newSvg = block.querySelector('svg');
        if (newSvg) {
          const sz = parseInt(block.dataset.size) || 64;
          newSvg.setAttribute('width', sz);
          newSvg.setAttribute('height', sz);
        }
        delete block.dataset.raster;   // 래스터 → 벡터 전환: 마커/URL 정리
        delete block.dataset.iconSrc;
        block.dataset.iconName = `preset:${catName}/${it.name}`;
        block.dataset.iconSvg = svg;
        _paintIcnColor(block);
        window.pushHistory?.('SVG 프리셋 적용');
        window.scheduleAutoSave?.();
      });
      // 호버 시 삭제 (X) 버튼
      const delBtn = document.createElement('button');
      delBtn.textContent = '×';
      delBtn.title = `삭제: ${catName} / ${it.name}`;
      delBtn.style.cssText = 'position:absolute;top:-4px;right:-4px;width:16px;height:16px;padding:0;line-height:14px;font-size:12px;background:#ff4444;color:#fff;border:1px solid #fff;border-radius:50%;cursor:pointer;opacity:0;transition:opacity 0.1s;z-index:2;';
      wrap.addEventListener('mouseenter', () => { delBtn.style.opacity = '1'; });
      wrap.addEventListener('mouseleave', () => { delBtn.style.opacity = '0'; });
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (window.confirm && !window.confirm(`삭제할까요?\n${catName} / ${it.name}`)) return;
        const res = await window.electronAPI?.svgPresets?.delete({ category: catName, file: it.file });
        if (res?.ok) {
          window.showToast?.(`삭제됨: ${it.name}`);
          await loadPresets();
          presetCatSelect.value = catName;
          renderPresetGrid(catName);
        } else {
          window.showToast?.('삭제 실패: ' + (res?.error || ''));
        }
      });
      wrap.appendChild(cell);
      wrap.appendChild(delBtn);
      presetGrid.appendChild(wrap);
    });
  };

  const loadPresets = async () => {
    const api = window.electronAPI?.svgPresets?.list;
    const res = await api?.();
    if (!res?.ok) {
      /* rpqa g1#39 — 저장소 길이 아예 없으면(브라우저·하네스) «실패»가 아니라 «앱에서만» · 길이 있는데 못 읽었을 때만 실패 */
      presetCatSelect.innerHTML = api ? '<option value="">(불러오기 실패)</option>' : (window.dstdApply?.FAMILY?.asset ? '<option value="">(desktop app only)</option>' : '<option value="">(앱에서만)</option>');
      presetCatSelect.title = api ? (res?.error || '') : (window.dstdApply?.FAMILY?.asset ? 'My library opens only in the desktop app' : '내 라이브러리는 데스크톱 앱에서만 열린다');
      return;
    }
    _presetCategories = res.categories || [];
    /* ★카테고리 이름도 틀에 안 넣는다 (T-049) — option 을 노드로 만들고 value·글자는 프로퍼티로. */
    presetCatSelect.innerHTML = '';
    presetCatSelect.title = '';   // 카테고리가 생기면 빈 안내 title 을 걷는다
    if (!_presetCategories.length) {
      /* U21(2026-10-05) — 안내 전문을 <option> 에 넣으면 칸 폭에서 잘린다(「(폴더 비어있음 — Application S…」).
         칸엔 짧은 상태만, 안내는 그 칸 title 로(B10 · 0.9.14 — 옛: 그리드 자리 prop-hint).
         ⛔폴더 경로를 글로 적지 않는다 — 실제 자리는 app.getPath('userData')/svg-presets(main.js:1714 · 이름은 :33 app.name)라
           맥만 「Application Support/GODITOR」이고 윈도우는 %APPDATA%\GODITOR 다(옛 문구는 윈도우에서 틀린 길이었다).
           앱 «안»의 길(+ · 라이브러리에 저장)만 가리킨다. */
      presetCatSelect.innerHTML = '<option value="">(비어 있음)</option>';
      presetCatSelect.title = '카테고리가 없습니다. + 로 만든 뒤 「라이브러리에 저장」으로 SVG 를 넣으세요.';   // 옛 prop-hint(그리드 자리) → title(B10 · 0.9.14 std2)
      presetGrid.innerHTML = '';
    } else {
      for (const c of _presetCategories) {
        const o = document.createElement('option');
        o.value = c.name;
        o.textContent = `${c.name} (${c.items.length})`;
        presetCatSelect.appendChild(o);
      }
    }
    if (_presetCategories.length > 0) {
      presetCatSelect.value = _presetCategories[0].name;
      renderPresetGrid(_presetCategories[0].name);
    }
  };

  presetCatSelect.addEventListener('change', () => renderPresetGrid(presetCatSelect.value));
  loadPresets();

  // 새 카테고리 추가 — inline input (Electron prompt 차단 회피)
  const newCatBtn   = propPanel.querySelector('#icn-preset-new-cat-btn');
  const newCatRow   = propPanel.querySelector('#icn-preset-newcat-row');
  const newCatInput = propPanel.querySelector('#icn-preset-newcat-input');
  const newCatCancel = propPanel.querySelector('#icn-preset-newcat-cancel');
  const showNewCatInput = () => {
    if (newCatRow) { newCatRow.style.display = 'flex'; newCatInput.value = ''; newCatInput.focus(); }
  };
  const hideNewCatInput = () => { if (newCatRow) newCatRow.style.display = 'none'; };
  const submitNewCat = async () => {
    const name = newCatInput.value.trim();
    if (!name) { hideNewCatInput(); return; }
    if (!window.electronAPI?.svgPresets) { window.showToast?.('프리셋 라이브러리는 데스크톱 앱에서만 사용할 수 있어요'); return; }
    const res = await window.electronAPI?.svgPresets?.createCategory({ name });
    if (res?.ok) {
      window.showToast?.(`카테고리 생성: ${res.name}`);
      hideNewCatInput();
      await loadPresets();
      presetCatSelect.value = res.name;
      renderPresetGrid(res.name);
    } else {
      window.showToast?.('생성 실패: ' + (res?.error || ''));
    }
  };
  newCatBtn?.addEventListener('click', () => {
    if (newCatRow?.style.display === 'none') showNewCatInput();
    else hideNewCatInput();
  });
  newCatInput?.addEventListener('keydown', (e) => {
    // ★한글 조합 중 Enter 가드 — 없으면 «같은 이름 카테고리가 두 번» 생성된다.
    //   submitNewCat 은 await 전에 입력을 비우지 않아 두 번째 호출도 같은 name 으로 진행된다.
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') { e.preventDefault(); submitNewCat(); }
    else if (e.key === 'Escape') { e.preventDefault(); hideNewCatInput(); }
  });
  newCatCancel?.addEventListener('click', hideNewCatInput);

  // 현재 SVG → 라이브러리에 저장 — inline input (prompt 차단 회피)
  const saveBtn    = propPanel.querySelector('#icn-preset-save-btn');
  const saveRow    = propPanel.querySelector('#icn-preset-save-row');
  const saveInput  = propPanel.querySelector('#icn-preset-save-input');
  const saveCancel = propPanel.querySelector('#icn-preset-save-cancel');
  const guessSvgName = () => {
    // dataset.iconName 에서 적당히 추출 (예: "lucide:alert-triangle" → "alert-triangle")
    const raw = block.dataset.iconName || '';
    return raw.split('/').pop().split(':').pop() || 'my-icon';
  };
  const showSaveInput = () => {
    if (!saveRow) return;
    saveRow.style.display = 'flex';
    saveInput.value = guessSvgName();
    saveInput.focus(); saveInput.select();
  };
  const hideSaveInput = () => { if (saveRow) saveRow.style.display = 'none'; };
  const submitSave = async () => {
    const svg = block.dataset.iconSvg || block.querySelector('svg')?.outerHTML;
    if (!svg) { window.showToast?.('저장할 SVG 없음'); hideSaveInput(); return; }
    const cat = presetCatSelect.value || _presetCategories[0]?.name;
    if (!cat) { window.showToast?.('카테고리 먼저 선택/추가'); return; }
    const name = saveInput.value.trim();
    if (!name) { return; }
    if (!window.electronAPI?.svgPresets) { window.showToast?.('프리셋 라이브러리는 데스크톱 앱에서만 사용할 수 있어요'); return; }
    const res = await window.electronAPI?.svgPresets?.save({ category: cat, name, svg });
    if (res?.ok) {
      /* 0.9.13 144행 되돌림(휴먼QA 05) — 썸네일·적용은 세척본이라 글자(<text>) 등이 빠진다 ⇒ 저장 때 같은 세척기로 재서 같은 낱말로 말한다(파일은 원본 그대로 · 허용 목록 안 넓힘) */
      const dropped = []; sanitizeSvgString(svg, { dropped, allowText: true });   // 썸네일과 같은 옵션(글자 살림 · 261126)
      window.showToast?.(`저장: ${res.category}/${res.file}${_droppedNote(dropped)}`);
      hideSaveInput();
      await loadPresets();
      presetCatSelect.value = cat;
      renderPresetGrid(cat);
    } else {
      window.showToast?.('저장 실패: ' + (res?.error || ''));
    }
  };
  saveBtn?.addEventListener('click', () => {
    if (saveRow?.style.display === 'none') showSaveInput();
    else hideSaveInput();
  });
  saveInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitSave(); }
    else if (e.key === 'Escape') { e.preventDefault(); hideSaveInput(); }
  });
  saveCancel?.addEventListener('click', hideSaveInput);

  // 크기
  const applySize = v => {
    v = Math.min(512, Math.max(16, v));
    block.dataset.size = v;
    block.style.width  = v + 'px';
    block.style.height = v + 'px';
    const svg = block.querySelector('svg');
    if (svg) { svg.setAttribute('width', v); svg.setAttribute('height', v); }
    const img = block.querySelector('img');
    if (img) { img.width = v; img.height = v; }
  };
  /* ★표준 Layout(C2) — 옛 슬라이더 걷음 · 칸 배선은 부품(input = 범위 안이면 바로 · change = 잘라 그린 «뒤» 이력 한 번 — 2026-09-21 순서 그대로 · 빈 칸 = 옛 값) */
  wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId: 'icn-size-number', min: 16, max: 512, apply: applySize } });
  wireAppearanceSection({ op: { numberId: 'icn-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // ★표준 Appearance A4(C2)

  // ICON-FEATHER-MATERIAL — 선 두께(라이브 input · 끝 표본 change · 크기 칸과 같은 이력 규약)
  /* 표준 Stroke 2-5 — 부품 배선(어댑터 = 옛 applyStroke 그대로: normIconStroke → dataset.iconStroke → applyIconStroke · change = 이력 한 칸 + 자동저장) */
  if (propPanel.querySelector('#icn-stroke-w-number')) wireStrokeSection({ prefix: 'icn-stroke', widthId: 'icn-stroke-w-number', minWidth: ICON_STROKE_MIN, maxWidth: ICON_STROKE_MAX, step: ICON_STROKE_STEP, noColor: true,
    adapter: { width: (v) => { const w = normIconStroke(v); if (w == null) return; block.dataset.iconStroke = String(w); applyIconStroke(block); }, commit: () => { window.pushHistory?.(); window.triggerAutoSave?.(); } } });
  // ICON-FEATHER-MATERIAL — Material Symbols 채움/선: 이름 꼴을 바꿔 그 SVG 를 받아 갈아 끼움(updateIconifyBlock 이 이력·저장 · 색·크기·회전 그대로)
  propPanel.querySelectorAll('#icn-ms-fill-group [data-ms-fill]').forEach((btn) => btn.addEventListener('click', async () => {
    const next = msNameFor(block.dataset.iconName, btn.dataset.msFill);
    if (!next || next === block.dataset.iconName) return;
    const svg = await _fetchIconSvg(next);
    if (!svg) { window.showToast?.('이 아이콘은 그 모양이 없거나 지금 받을 수 없어요'); return; }
    window.updateIconifyBlock?.(block.id, { iconName: next, svg });
    showIconifyProperties(block);
  }));

  /* SLIDE-BLOCK-PRESET-INSTA-01 — 켬/끔 = 이름·색만(slide-insta.js igBtnSet · 받기 0) · 바뀐 «뒤» 이력 한 칸 · 캔버스 맨 클릭은 고름 그대로 */
  propPanel.querySelector('#icn-ig-on')?.addEventListener('change', (e) => {
    if (window.igBtnSet?.(block, e.target.checked)) { window.pushHistory?.(); window.scheduleAutoSave?.(); }
    showIconifyProperties(block, { noAlign, headTop });
  });

  // 색상 (SVG currentColor 활용) — 래스터(PNG/JPG)는 색 UI 자체가 렌더되지 않으므로 wire 생략
  if (!isRaster) {
    wireColorField('icn-color', {
      initialAlpha: colorAlpha,
      onApply: (c) => {
        block.dataset.iconColor = c;
        _paintIcnColor(block);
      },
      onCommit: () => window.pushHistory?.(),
    });
    /* 283 — 눈 = 숨김 키 + 다시 칠함 · − 은 막힘(removeWhy) · ＋ 없음(늘 칠 있음) */
    wireFillSection({ prefix: 'icn-fill', adapter: {
      hide: (on) => { setFillHiddenKey(block, on); _paintIcnColor(block); window.scheduleAutoSave?.(); },
      none: () => {}, add: () => {}, commit: () => window.pushHistory?.() } });
  }

  // 회전 — 공유 헬퍼(applyRotationDeg, dataset.rotation)로 통일. (0/90/180/270 단추 4 = 걷음 · 현빈 GO 261124 14:25 · 90° = 회전 줄 ↻ 단추)·
  // 자유 슬라이더/숫자(icn-rot-*)·코너 핫존(asset-rotate.js)이 같은 상태를 쓴다.
  const _icnRotS = propPanel.querySelector('#icn-rot-slider');
  const _icnRotN = propPanel.querySelector('#icn-rot-number');
  const _icnSyncUI = (deg, typing) => {
    const signed = deg > 180 ? deg - 360 : deg;     // 슬라이더는 -180..180
    if (_icnRotS) _icnRotS.value = signed;
    if (_icnRotN && !typing) _icnRotN.value = signed;   // QA2 M4 — 치는 중엔 칸을 다시 안 쓴다(«-30» 을 칠 수 있게) · 끝낼 때(change) 범위로 정규화
  };
  const _icnFree = (v, typing) => {
    v = Math.min(180, Math.max(-180, parseInt(v) || 0));
    window.applyRotationDeg?.(block, v);
    _icnSyncUI(v, typing);
  };
  _icnRotS?.addEventListener('input',  () => _icnFree(_icnRotS.value));
  _icnRotN?.addEventListener('input',  () => _icnFree(_icnRotN.value, true));
  _icnRotS?.addEventListener('change', () => window.pushHistory?.());
  _icnRotN?.addEventListener('change', () => { _icnFree(_icnRotN.value); window.pushHistory?.(); });
  wireRotRow({ p: 'icn', numberId: 'icn-rot-number', host: () => block });
  wirePositionSection({ prefix: 'icn', numberId: 'icn-rot-number', rerender: () => window.showIconifyProperties?.(block) });   // Q17 · Q20(시안 v10 — 슬라이더 없음 · 0/90/180/270 묶음은 Q19 미결이라 그대로)

  // 교체 버튼
  const openModal = () => window.openIconifyModal?.();
  propPanel.querySelector('#icn-replace-btn').addEventListener('click', openModal);
  propPanel.querySelector('#icn-open-modal-btn').addEventListener('click', openModal);

  // 로컬 SVG 파일 불러오기 — 파일 텍스트 읽어 소독 후 아이콘으로 적용.
  const svgFileBtn = propPanel.querySelector('#icn-svg-file-btn');
  const svgFileInput = propPanel.querySelector('#icn-svg-file-input');
  svgFileBtn?.addEventListener('click', () => svgFileInput?.click());
  svgFileInput?.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 같은 파일 재선택 허용
    if (!file) return;
    const isSvg    = /\.svg$/i.test(file.name) || /svg/i.test(file.type);
    const isRasterFile = /\.(png|jpe?g)$/i.test(file.name) || /^image\/(png|jpe?g)$/i.test(file.type);
    if (!isSvg && !isRasterFile) {
      window.showToast?.('⚠️ SVG·PNG·JPG 파일만 지원합니다'); return;
    }

    // ── SVG(벡터): 기존 경로 — 텍스트 읽어 소독 후 raw SVG innerHTML 렌더 ──
    if (isSvg) {
      if (file.size > 3000000) { window.showToast?.('⚠️ SVG가 너무 큽니다(3MB 초과)'); return; }
      let text = await file.text();
      // 보안 소독(script·on*·javascript: 제거) — 아이콘 블록은 raw SVG를 innerHTML로 렌더하므로 필수
      try { text = window.sanitizeCanvasHtml ? window.sanitizeCanvasHtml(text) : text; }
      catch (_) { window.showToast?.('⚠️ SVG 를 안전하게 읽지 못했습니다'); return; }   // SEC r3 N4 — 정리 실패 = 안 넣음
      if (!/<svg[\s>]/i.test(text)) { window.showToast?.('⚠️ 유효한 SVG가 아닙니다'); return; }
      const nm = 'local:' + file.name.replace(/\.svg$/i, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
      const r = window.updateIconifyBlock?.(block.id, { iconName: nm, svg: text });
      if (r && r.ok === false) { window.showToast?.('⚠️ 불러오기 실패: ' + (r.message || r.code)); return; }
      window.showToast?.('✅ SVG 불러옴: ' + file.name);
      window.showIconifyProperties?.(block); // 패널 갱신(iconName 표시)
      return;
    }

    // ── 래스터(PNG/JPG): ★외부화 경로 — data-URL을 dataset/canvas에 인라인하지 않고
    //    assetsSaveCanvasImage(IPC)로 goya-asset:// 에셋 저장 → URL만 블록에 세팅(proj.json 비대화 방지) ──
    if (file.size > 8000000) { window.showToast?.('⚠️ 이미지가 너무 큽니다(8MB 초과)'); return; }
    if (!window.electronAPI?.assetsSaveCanvasImage) {
      window.showToast?.('⚠️ 이미지 아이콘은 데스크톱 앱에서만 지원합니다'); return;
    }
    const projectId = window.activeProjectId
      || new URLSearchParams(window.location.search).get('project')
      || null;
    if (!projectId) { window.showToast?.('⚠️ 프로젝트를 먼저 저장/선택해주세요'); return; }
    // FileReader로 data URL → 순수 base64(콤마 뒤)만 추출
    let dataUrl;
    try {
      dataUrl = await new Promise((res, rej) => {
        const rd = new FileReader();
        rd.onload = () => res(rd.result);
        rd.onerror = () => rej(rd.error || new Error('read error'));
        rd.readAsDataURL(file);
      });
    } catch (err) { window.showToast?.('⚠️ 이미지 읽기 실패: ' + (err?.message || '')); return; }
    const comma = String(dataUrl).indexOf(',');
    const b64 = comma >= 0 ? String(dataUrl).slice(comma + 1) : '';
    if (!b64) { window.showToast?.('⚠️ 이미지 읽기 실패'); return; }
    const mime = /png/i.test(file.type) || /\.png$/i.test(file.name) ? 'image/png' : 'image/jpeg';
    let saved;
    try {
      saved = await window.electronAPI.assetsSaveCanvasImage({ projectId, b64, mime });
    } catch (err) { window.showToast?.('⚠️ 이미지 저장 실패: ' + (err?.message || '')); return; }
    if (!saved?.ok || !saved.url) { window.showToast?.('⚠️ 이미지 저장 실패: ' + (saved?.error || '')); return; }
    const nm = 'img:' + file.name.replace(/\.(png|jpe?g)$/i, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    const r = window.updateIconifyBlock?.(block.id, { iconName: nm, src: saved.url, raster: true });
    if (r && r.ok === false) { window.showToast?.('⚠️ 불러오기 실패: ' + (r.message || r.code)); return; }
    window.showToast?.('✅ 이미지 불러옴: ' + file.name);
    window.showIconifyProperties?.(block); // 패널 갱신(색 UI 비활성 반영)
  });

  // 초기 색상 적용
  _paintIcnColor(block);

  // 정렬 — 부모 row의 justifyContent + block 자체 margin 둘 다 사용 (어느 컨테이너든 작동)
  const applyAlign = (align) => {
    block.dataset.align = align;
    // block 자체 margin (block-level일 때)
    if (align === 'left')   { block.style.marginLeft = '0';    block.style.marginRight = 'auto'; }
    else if (align === 'right')  { block.style.marginLeft = 'auto'; block.style.marginRight = '0'; }
    else                         { block.style.marginLeft = 'auto'; block.style.marginRight = 'auto'; }
    // 부모 row의 flex 정렬
    const row = block.closest('.row');
    if (row) row.style.justifyContent = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
    propPanel.querySelectorAll('#icn-align-group .prop-align-btn').forEach(b => {
      b.classList.toggle('active', (b.dataset.align || FLOW_ALIGN_KEY[b.dataset.floatAlign]) === align);
    });
  };
  propPanel.querySelectorAll('#icn-align-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      applyAlign(btn.dataset.align || FLOW_ALIGN_KEY[btn.dataset.floatAlign]);   // QA34 3-8 — Position 흐름 줄 = data-float-align l·c·r(에셋 13320 꼴)
      window.pushHistory?.('아이콘 정렬');
      window.scheduleAutoSave?.();
    });
  });
  /* flowAlign6 가로 줄 부모 = 산 세로 셋 t·m·b → 공용 문 alignSelectedToParent(align-self · 이력 = 그 안 · 에셋과 같은 길) */
  propPanel.querySelectorAll('[data-float-align-row="flow-live"] [data-float-align]').forEach(btn => {
    const dir = { t: 'top', m: 'middle', b: 'bottom' }[btn.dataset.floatAlign];
    if (dir) btn.addEventListener('click', () => { window.alignSelectedToParent?.(dir, [block]); btn.parentElement.querySelectorAll('[data-float-align]').forEach(b => b.classList.toggle('active', b === btn)); });
  });
  // 초기 정렬 복원 — ⛔떠 있으면 건너뛴다: applyAlign 이 margin 을 auto 로 덮어 오버레이 자리(left/top)와 싸운다
  if (block.dataset.align && block.dataset.overlayBlock !== 'true') applyAlign(block.dataset.align);

  /* 오버레이 토글·X/Y — 공용 배선(도형·에셋 패널과 같은 함수). 토글 뒤엔 패널을 다시 그린다(정렬 줄 숨김/보임). */
  window.wireFloatToggle?.({ block, buttonId: 'icn-float-toggle', rerender: () => showIconifyProperties(block) });
  window.wireFloatPosition?.({ block, xId: 'icn-x-number', yId: 'icn-y-number' });
}

window.showIconifyProperties = showIconifyProperties;
