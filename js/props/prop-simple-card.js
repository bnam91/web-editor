// prop-simple-card.js
// prop-canvas.js에서 분리: 심플 카드 블록 프로퍼티 패널 (showSimpleCardProperties + _escHtml)
import { propPanel } from '../globals.js';
import { blockHeaderHTML, discSecOpen, discSecToggle, wireDisclosureSection, disclosureSectionHtml, checkHTML, wireCheck, setFieldOff, setCtlOff, RESET_ICON_SVG, stdFold } from './_helpers.js';
import { gridPickerHeadHTML, wireGridPicker } from './_grid-picker.js';   // #198 공용 Grid picker 부품
import { renderPanel, sec, expandSection, scopeChipsHTML, hintHTML, selectionColorsSectionHTML, compTabInScope } from './_panel-frame.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A2)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
/* 색 코드 칸의 배선은 «한 자리»에서 온다 — 이 파일 안에만 손복사본이 여섯 벌 있었다
   (input/blur 가 아예 없어 무효값이 영원히 남던 사본 포함). 2026-09-20 유닛 colorhex. */
import { wireHexText, parseHex6, formatHex6, parseHex6OrTransparent, formatHex6OrTransparent, isCssBackgroundValue } from './color-picker.js';
import { panelRenderedColor } from './_panel-rendered.js';
import { textRemoveWhy, fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';   // 표준 Fill F5-2c
import { CVB_H_MIN, CVB_H_MAX } from '../blocks/card-limits.js';   // #cvb-h min/max = updateCanvasBlock 의 자

import { layoutSizeRowHTML, layoutPadSlotHTML, layoutPadExcludeClipHTML, layoutGapSlotHTML, layoutSlotNumberHTML, wireLayoutSection, ratioLockOn, setRatioLock } from './_layout-section.js';   // 표준 Layout(C2)
import { buildTypographySectionHtml } from './_typo-section.js';   // C7 13320 — 표준 Typography 공용(크기 칸만)
import { strokeSectionHTML } from './_stroke-section.js';   // 13320 표준 Stroke 공용
import { positionHeadToolsHTML, positionSectionHTML } from './_position-section.js';   // RPQA-G3 254 #32 — Position 머리 = 표준 [슬라이드][IAL](회전 없음 = 슬라이드 막힘+까닭)
/* ㉯ 켬 영어(FAMILY.card · 대성 WORDS 5c8b7d02) — 깃발은 부를 때(그릴 때) 읽음 · 끔 = 한글 바이트 그대로 */
const _cardEn = () => !!globalThis.dstdApply?.FAMILY?.card;
const _transWhy = () => (_cardEn() ? 'Transparent is on. Turn it off to choose a color' : '투명이 켜져 있어요 — 끄면 색을 고를 수 있어요');
const _fontWhy = () => (_cardEn() ? "Font and size follow the block and can't be set per card" : '글꼴·크기는 블럭을 따라요 — 카드마다 따로 못 바꿔요');

// ② 카드 텍스트 입력칸 펼침 상태 — 블록별 «펼친 카드 인덱스» 집합.
//   ★캔버스에서 더블클릭으로 바로 고칠 수 있게 됐으니(canvas-block.js _bindCvbDblEdit) 우측
//     입력칸은 «두 번째 입구»다 → 기본 접힘. 카드 N개면 textarea 2N개가 늘 펼쳐져 있던 것을 접는다.
//   ★지우지 «않는» 이유: 캔버스에서 글자를 전부 지우면 title/desc 요소가 사라져 겨냥할 것이 없다.
//     그 순간 이 입력칸이 «유일한» 복구 수단이다(그래서 아래 _isEmpty 카드는 자동으로 펼친다).
//   ★디스크에 안 남긴다(순수 UI 상태). 패널이 통째로 재생성돼도(updateCanvasBlock →
//     showSimpleCardProperties) 블록별로 «기억»된다 — prop-banner02.js:9 _bn2ExpandedLines 와 같은 방식.
/* 색칸 표기의 «한 규약» — 6자리 hex 면 「# 없는 대문자 6자」(전 패널 다수결), 그 밖(rgba·gradient·
   transparent 등 이 패널이 실제로 담는 값)은 원문 그대로. ⛔무턱대고 '#' 만 떼면 gradient 가 깨진다. */
const _hexBox = (v) => (/^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? formatHex6(v) : String(v ?? ''));

/* 카드 글 접기 상태 = 공용 discSec(js/props/_helpers.js · 블록 id 별 Map — ⌘Z 로 블록이 갈려도 남는다). 키 = 'cardtext<i>'.
   cvbCardFold 는 .has(i) 만 본다(단위시험 계약 그대로). */
const _cvbTextKey = (i) => 'cardtext' + i;
function _cvbExpanded(block) {
  return { has: (i) => discSecOpen(block, _cvbTextKey(i)) };
}
function _cvbSetExpanded(block, i, open) {
  if (discSecOpen(block, _cvbTextKey(i)) !== open) discSecToggle(block, _cvbTextKey(i));
}

// ② 접힘 판정 — 이 «하나»가 (펼칠까 / 미리보기에 뭘 쓸까)를 다 정한다. 렌더 안에 두면
//   호출부가 늘 때마다 복제될 자리라 모듈 스코프의 순수 함수로 꺼내 뒀다(단위테스트 대상).
//   ★값 해석은 렌더러(canvas-block.js _appendCardTexts)와 «같은 규칙»이어야 미리보기가 거짓말을
//     안 한다 — both 모드의 슬롯 값은 미설정 시 title/desc 로 폴백한다.
export function cvbCardTexts(card, isBoth) {
  const c = card || {};
  return isBoth
    ? [c.titleTop ?? c.title, c.descTop ?? c.desc, c.titleBottom ?? c.title, c.descBottom ?? c.desc]
    : [c.title, c.desc];
}
// expanded: Set<number> — 사용자가 «직접» 펼친 카드들. 없으면 접힘이 기본.
export function cvbCardFold(card, i, isBoth, expanded) {
  const parts = cvbCardTexts(card, isBoth).map(v => String(v ?? '').trim()).filter(Boolean);
  const isEmpty = parts.length === 0;
  return {
    // ★빈 카드는 «항상» 펼친다 — 글자가 없으면 캔버스에 겨냥할 것이 없어(제목/설명 요소가
    //   렌더되지 않는다) 여기가 사실상 유일한 입구가 된다. 접어도 다시 열리는 건 의도다.
    open: isEmpty || !!expanded?.has?.(i),
    isEmpty,
    // 미리보기 — 카드 3장이 전부 「카드 N」이면 번호만으론 구분이 안 된다.
    preview: isEmpty ? '(빈 카드)' : parts.join(' · ').replace(/\s+/g, ' ').slice(0, 28),
  };
}

// 라벨 모드 전환의 «단일 진실원».
//   같은 상태(dataset.labelPos / dataset.textHide)를 만지는 컨트롤이 둘이다 —
//   ① 「라벨 모드」 세그먼트(분리/오버레이/숨김)  ② 「이미지 배경」 체크박스.
//   로직을 «복사»하면 한쪽만 고쳤을 때 dataset 이 갈린다(drift). 그래서 «호출»로 묶는다.
// newMode: 'separate' | 'overlay' | 'hide'
function _applyCvbLabelMode(block, newMode) {
  const currentPos = block.dataset.labelPos || 'bottom';
  const wasOverlay = currentPos.startsWith('overlay-');
  // hide 모드 — textHide=true. 다른 모드면 textHide=false
  if (newMode === 'hide') {
    block.dataset.textHide = 'true';
  } else {
    block.dataset.textHide = 'false';
    // 모드 변경 시 labelPos 매핑: separate↔overlay 적절 기본값
    if (newMode === 'overlay' && !wasOverlay) {
      const bare = currentPos === 'both' ? 'bottom' : currentPos;
      block.dataset.labelPos = 'overlay-' + bare;
    } else if (newMode === 'separate' && wasOverlay) {
      const bare = currentPos.replace('overlay-', '').replace('center', 'bottom');
      block.dataset.labelPos = bare;
    }
  }
  window.renderCanvas(block);
  window.pushHistory?.('라벨 모드');
  window.scheduleAutoSave?.();
  // prop UI 재렌더 (위치 버튼·체크박스가 모드에 따라 달라지므로)
  // ★이 호출이 패널(renderPanel)을 통째로 갈아끼운다 ⇒ 호출 전에 overlay-h/w-row 의
  //   style.display 를 손으로 쓰던 옛 코드는 «덮어써지는 죽은 코드»였다 → 옮기며 제거.
  window.showSimpleCardProperties(block);
}

// expandCardArg: 어느 카드의 텍스트칸을 펼칠지 — «인자 > 기억값 > 기본(전부 접힘)».
//   정수  = 그 카드를 펼친 채로 그린다(기억에도 남는다)
//   null  = 전부 접는다
//   생략  = 기억값 그대로 (updateCanvasBlock 의 패널 갱신이 이 경로다 → 펼침이 유지된다)
/* ── 0.9.14 C2 «고른 카드» 패널(PLAN-0914-card-unify · 시안 card.tpl.html) ─────────────────────────────────────
 * 절 = 표준 v1 순서(Content 범위 칩 → Typography(블럭 절 · 흐림) → Fill 글자색 → Stroke 테두리 → Card 배경·그림).
 * 쓰기 = 장 키 옛 이름만(cellBg · titleColor* · descColor* · borderWidth/borderColor · imgFit · imgSrc) · 새 키 0.
 * 여럿 = 한꺼번에 · 다른 값 = Mixed · 한 번 바꿈 = updateCanvasBlock({cards}) 한 번 = 이력 한 칸(⌘Z 한 번).
 * 글자색 장 키는 슬롯이 있는 라벨 위치(top → *Top · both → *Top+*Bottom)에서만 렌더가 읽는다 — 그 밖(아래·오버레이·가로)은
 *   새 키를 안 만들려고 칸을 막고 까닭을 단다(블럭 절 Fill 의 제목 색/설명 색이 그 자리). */
let _cvbSelScope = 'title';
function _cvbSelSlots(block) {
  if ((block.dataset.cardOrient || 'portrait') === 'landscape') return [];
  const lp = block.dataset.labelPos || 'bottom';
  return lp === 'top' ? ['Top'] : lp === 'both' ? ['Top', 'Bottom'] : [];
}
function _cvbSelSame(arr) { return arr.every(v => v === arr[0]) ? arr[0] : null; }   // null = Mixed
function _cvbSelApply(block, ix, fn) {
  const n = Math.max(1, parseInt(block.dataset.gridCols) || 1) * Math.max(1, parseInt(block.dataset.gridRows) || 1);
  const cards = JSON.parse(block.dataset.cards || '[]');
  while (cards.length < n) cards.push({ title: '', desc: '', imgSrc: '', cellBg: '' });
  ix.forEach(i => { cards[i] = { ...cards[i] }; fn(cards[i]); });
  const r = window.updateCanvasBlock(block.id, { cards });
  if (r && r.ok === false) window.showToast?.(`카드 바꾸기 실패: ${r.message}`);
}
/* 색 칸(견본 + hex · _cvbSelColorRow 와 같은 칸) — 공용 칠 줄(fillSectionHTML colorHtml) 용 · id ${id}-pick/-hex 무변 */
function _cvbSelField(id, label, val, { disabled = false, why = '' } = {}) {
  const hex = val ? formatHex6(val) : '';
  return `<div class="prop-color-field"${why ? ` title="${_escHtml(why)}"` : ''}><div class="prop-color-swatch" style="background:${val || 'transparent'}"><input type="color" id="${id}-pick" value="${parseHex6(val) || '#ffffff'}" aria-label="${label}"${disabled ? ` aria-disabled="true" title="${_escHtml(why)}"` : ''}></div>
        <input type="text" class="prop-color-hex" id="${id}-hex" value="${hex}" maxlength="7" aria-label="${label}"${val === null ? ' placeholder="Mixed" data-empty="invalid"' : ''}${disabled ? ' readonly aria-disabled="true"' : ''}></div>`;
}
function _cvbSelColorRow(id, label, val, { disabled = false, why = '' } = {}) {
  const hex = val ? formatHex6(val) : '';
  return `<div class="prop-color-row"${why ? ` title="${_escHtml(why)}"` : ''}>
        <span class="prop-label">${label}</span>
        <div class="prop-color-swatch" style="background:${val || 'transparent'}"><input type="color" id="${id}-pick" value="${parseHex6(val) || '#ffffff'}" aria-label="${label}"${disabled ? ' disabled' : ''}></div>
        <input type="text" class="prop-color-hex" id="${id}-hex" value="${hex}" maxlength="7" aria-label="${label}"${val === null ? ' placeholder="Mixed" data-empty="invalid"' : ''}${disabled ? ' readonly aria-disabled="true"' : ''}>
      </div>`;
}
function _showCvbCardSel(block, ix) {
  const cards = JSON.parse(block.dataset.cards || '[]');
  const ms = ix.map(i => cards[i] || {});
  const slots = _cvbSelSlots(block);
  const scope = _cvbSelScope;
  const ck = scope === 'title' ? 'titleColor' : 'descColor';
  const txtCol = slots.length ? _cvbSelSame(ms.flatMap(m => slots.map(s => m[ck + s] || ''))) : '';
  const bg = _cvbSelSame(ms.map(m => m.cellBg || ''));
  const bw = _cvbSelSame(ms.map(m => String(parseInt(m.borderWidth) || 0)));
  const bc = _cvbSelSame(ms.map(m => m.borderColor || ''));
  const fit = _cvbSelSame(ms.map(m => m.imgFit || 'cover'));
  const anyImg = ms.some(m => m.imgSrc), allImg = ms.every(m => m.imgSrc);
  const noSlotWhy = 'Only when the label is above, or above and below — use the block colors instead';
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {}, _ud = stdFold(block);   // ⑥ F6-b — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 블럭 전용 칸 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3"><rect x="1" y="1" width="10" height="10" rx="1"/><rect x="4" y="4" width="4" height="4"/></svg>`,
      name: `${ix.length} card${ix.length === 1 ? '' : 's'}`,
      crumb: ix.map(i => `Card ${i + 1}`).join(' · '),
      id: block.id,
    }),
    sections: [
      sec('content', `<div id="cvbsel-scope">${scopeChipsHTML([{ scope: 'title', label: 'Title' }, { scope: 'desc', label: 'Description' }], scope)}</div>
      ${hintHTML('Esc = block · ⇧ = range · ⌘ = one card · Double-click = text')}`, _ud),
      sec('typography', `<div class="cvb-text-area-dim" style="opacity:0.35;" title="${_fontWhy()}">
      <div class="prop-row"><span class="prop-label" title="${scope === 'title' ? 'Title size' : 'Description size'}">${scope === 'title' ? 'Title size' : 'Body size'}</span><input type="number" class="prop-number" id="cvbsel-size" aria-label="${scope === 'title' ? 'Title size' : 'Description size'}" value="${parseInt(scope === 'title' ? block.dataset.titleSize : block.dataset.descSize) || (scope === 'title' ? 20 : 14)}" readonly aria-disabled="true" title="${_fontWhy()}"></div>
      </div>`, _fd),
      sec('fill', fillSectionHTML({ prefix: 'cvbsel-fill', std: true, removeWhy: textRemoveWhy(block), colorHtml: _cvbSelField('cvbsel-text', scope === 'title' ? 'Title color' : 'Description color', txtCol, slots.length ? {} : { disabled: true, why: noSlotWhy }) }), _fd),   // C7 13320 — 손짠 색 줄 → 공용 칠 줄(칸 id cvbsel-text-pick/-hex·배선 무변)
      /* 13320 C7(현빈 · 지디) — 표준 Stroke = 공용 strokeSectionHTML(쓰는 칸 = 색·굵기 · 위치 없음) · id cvbsel-border-pick/-hex·cvbsel-border-w · 키 borderColor/borderWidth · 배선 무변 */
      sec('stroke', strokeSectionHTML({ prefix: 'cvbsel-border', noAlign: true, colorHtml: _cvbSelField('cvbsel-border', 'Stroke color', bc), width: bw ?? 0, maxWidth: 20, widthId: 'cvbsel-border-w', mixed: bw === null }), _fd),
      sec('special', `${_cvbSelColorRow('cvbsel-bg', 'Card fill', bg)}
      <button class="prop-btn-full" id="cvbsel-img-add">${allImg ? 'Replace image' : 'Choose image'}</button>
      <div class="prop-row"><span class="prop-label">Fit</span><div class="prop-align-group" id="cvbsel-fit">
        <button class="prop-align-btn${fit === 'cover' ? ' active' : ''}" data-fit="cover">Fill</button><button class="prop-align-btn${fit === 'contain' ? ' active' : ''}" data-fit="contain">Fit</button></div></div>
      <button class="prop-btn-full" id="cvbsel-img-del"${anyImg ? '' : ' disabled'}>Remove image</button>`, { ..._ud, title: 'Card' }),
    ],
  });
  const $ = (id) => document.getElementById(id);
  const apply = (fn) => _cvbSelApply(block, ix, fn);
  const wireColor = (id, set) => {
    const go = (v) => { const h = parseHex6(v); if (h) apply(m => set(m, h)); };
    $(id + '-pick')?.addEventListener('change', e => go(e.target.value));
    $(id + '-hex')?.addEventListener('change', e => go(e.target.value));
  };
  document.querySelectorAll('#cvbsel-scope [data-scope]').forEach(b => b.addEventListener('click', () => { _cvbSelScope = b.dataset.scope; _showCvbCardSel(block, ix); }));
  if (slots.length) wireColor('cvbsel-text', (m, h) => slots.forEach(s => { m[ck + s] = h; }));
  wireColor('cvbsel-border', (m, h) => { m.borderColor = h; if (!(parseInt(m.borderWidth) > 0)) m.borderWidth = 1; });
  wireColor('cvbsel-bg', (m, h) => { m.cellBg = h; });
  $('cvbsel-border-w')?.addEventListener('change', e => { const v = parseInt(e.target.value); if (Number.isInteger(v) && v >= 0 && v <= 20) apply(m => { m.borderWidth = v; if (v > 0 && !m.borderColor) m.borderColor = '#ffffff'; }); });
  document.querySelectorAll('#cvbsel-fit [data-fit]').forEach(b => b.addEventListener('click', () => apply(m => { m.imgFit = b.dataset.fit; })));
  $('cvbsel-img-del')?.addEventListener('click', () => apply(m => { m.imgSrc = ''; }));
  $('cvbsel-img-add')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = (e) => {   // 몸통 = canvas-block.js _triggerCvbCardImage 와 같은 문(10MB · grdAssetSrcFor) — 여러 장에 한 번에
      const file = e.target.files && e.target.files[0];
      if (!file || !file.type.startsWith('image/')) return;
      if (file.size > 10 * 1024 * 1024) { alert('이미지 파일은 10MB 이하만 업로드할 수 있습니다.'); return; }
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const src = await window.grdAssetSrcFor(block, ev.target.result); if (!src) return;
        window.cvbSetCardImages(block, ix, src); window.showSimpleCardProperties?.(block);   // 79 리뷰1 ③ — 옛 카드별 그림 길과 같은 몸(큰 data URL 도 들어감)
      };
      reader.readAsDataURL(file);
    };
    input.click();
  });
  window.lnAugmentCardPanel?.(block);   // 옛 패널 꼬리와 같은 두 줄 — 고른 카드/줄의 줄바(+ 줄 추가)·손잡이 · 행 경계 거터
  window.showCvbGutters?.(block);
}

const TOP_BG_WHY = 'Only when the label is above or below';
const DESC_WHY = 'Only for cards with a description';
function showSimpleCardProperties(block, expandCardArg) {
  if (expandCardArg === null) JSON.parse(block.dataset.cards || '[]').forEach((_, i) => _cvbSetExpanded(block, i, false));
  else if (Number.isInteger(expandCardArg)) _cvbSetExpanded(block, expandCardArg, true);
  const _selIdx = window.cvbSelectedCards?.(block) || [];
  if (_selIdx.length) { _showCvbCardSel(block, _selIdx); return; }   // 0.9.14 C2 — 카드를 고르면 «고른 카드» 패널(고르지 않으면 아래 옛 패널 그대로)
  const w         = parseInt(block.dataset.canvasW)  || 360;
  const h         = parseInt(block.dataset.canvasH)  || 480;
  const radius    = parseInt(block.dataset.radius)   || 12;
  const imgRatio  = parseInt(block.dataset.imgRatio) || 76;   // #207 샤샤 8 — NaN 이면 글 칸이 «NaN:NaN»
  const textHide   = block.dataset.textHide === 'true';
  const isTextBgTransparent = block.dataset.textBg === 'transparent';
  const textBgLast = block.dataset.textBgLast || '#f5f5f5';
  const textBg    = isTextBgTransparent ? textBgLast : (block.dataset.textBg || '#f5f5f5');
  /* 묶음 B E118 — 비면 «그려진» 글자색(렌더 canvas-block.js 는 띠 밝기로 #1a1a1a/#555 · #fff/#e0e0e0 를 고른다). 옛 `|| #ffffff` 는 흰 띠 위 검은 글자를 흰색으로 보였다.
     ⚠️첫 카드가 자기 색(titleColorTop 등)을 가지면 그 색이 보인다 — 블럭 색이 화면에 그대로 드러나는 첫 글자에서 읽는 것이 정확하지만 표시만이라 여기서 멈춘다. */
  const _rgbHex = (c) => { const m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(c || ''); return m ? '#' + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join('') : ''; };   // 이 패널의 색 칸은 #rrggbb 만 받는다(color input)
  const titleColor = block.dataset.titleColor || _rgbHex(panelRenderedColor(block.querySelector('.cvb-card-title'), 'color')) || '#ffffff';
  const descColor  = block.dataset.descColor  || _rgbHex(panelRenderedColor(block.querySelector('.cvb-card-desc'), 'color'))  || '#ffffff';
  const titleSize = parseInt(block.dataset.titleSize) || 20;
  const descSize  = parseInt(block.dataset.descSize)  || 14;
  const textAlign = block.dataset.textAlign || 'left';
  const cards     = JSON.parse(block.dataset.cards   || '[]');
  const gridCols  = parseInt(block.dataset.gridCols) || 1;
  const gridRows  = parseInt(block.dataset.gridRows) || 1;
  const cardGap   = parseInt(block.dataset.cardGap ?? 12);
  const padX      = parseInt(block.dataset.padX ?? 0);
  const imgShape  = block.dataset.imgShape || 'rect';
  const labelPos  = block.dataset.labelPos || 'bottom';
  const overlayHeight = parseInt(block.dataset.overlayHeight) || 140;
  const overlayWidth  = Math.min(100, Math.max(10, parseInt(block.dataset.overlayWidth) || 100));
  const isOverlay = labelPos.startsWith('overlay-');
  // 「이미지 배경」 = 카드 이미지가 셀 «전체»를 덮는 상태. 새 dataset 키를 만들지 않고
  // 이미 있는 렌더 분기를 그대로 노출한다(실측 근거 = canvas-block.js):
  //   · :580 overlay-* 분기 → fullImg 가 position:absolute;inset:0 (셀 전체를 덮음)
  //   · :519 textHide=true  → imgH = designH (텍스트 밴드 없이 셀 전체)
  // ⇒ 켜짐 = overlay || textHide. 끄면 '분리'(imgRatio 밴드)로 돌아간다.
  const _IMGBG_WHY = 'Image background color — fills the space around a fitted image (none = transparent)';   // #243 샤샤 판 ② — «Image background» 줄 끝 칸 하나(라벨 하나 · 새 낱말 0)
  const cardOrient  = block.dataset.cardOrient || 'portrait';
  const isLandscape = cardOrient === 'landscape';
  const imgBgOn     = isOverlay || textHide;
  // 가로 카드는 renderCanvas 의 landscape 분기에 overlay 처리가 «없다»(canvas-block.js:475~512)
  // → 켜도 화면이 안 바뀐다. 죽은 컨트롤을 내보내지 않도록 잠근다.
  const imgBgLocked = textHide || isLandscape;
  // 텍스트 세로위치(px) — Text Area 슬라이더용. 0~100 클램프.
  const textVOffset = Math.min(100, Math.max(0, parseInt(block.dataset.textVOffset) || 0));
  // 라벨 배경 그라데이션 미세조정 상태. dataset.textBg가 실제 렌더 소스, grad*는 슬라이더 보존용.
  // showSimpleCardProperties 진입 시 textBg(linear-gradient/rgba 단색)를 역파싱해 grad*를 back-fill →
  // 사용자가 raw 입력으로 직접 그라데이션을 타이핑해도 슬라이더 초기값이 실제와 맞도록 desync 완화.
  const _curTextBg = block.dataset.textBg || '';
  const _gradM = /linear-gradient\(\s*(-?\d+(?:\.\d+)?)deg\s*,\s*transparent\s+(\d+(?:\.\d+)?)%\s*,\s*rgba\(0,\s*0,\s*0,\s*([\d.]+)\)\s*\)/i.exec(_curTextBg);
  const _soloM = /^rgba\(0,\s*0,\s*0,\s*([\d.]+)\)$/i.exec(_curTextBg.trim());
  let gradDir = parseInt(block.dataset.gradDir);
  if (isNaN(gradDir)) gradDir = _gradM ? Math.round(parseFloat(_gradM[1])) : 180;
  let gradStopPos = (block.dataset.gradStopPos !== undefined && block.dataset.gradStopPos !== '')
    ? Math.min(100, Math.max(0, parseInt(block.dataset.gradStopPos)))
    : (_gradM ? Math.min(100, Math.max(0, Math.round(parseFloat(_gradM[2])))) : 0);
  let gradOpacity = (block.dataset.gradOpacity !== undefined && block.dataset.gradOpacity !== '')
    ? Math.min(100, Math.max(0, parseInt(block.dataset.gradOpacity)))
    : (_gradM ? Math.round(parseFloat(_gradM[3]) * 100)
       : _soloM ? Math.round(parseFloat(_soloM[1]) * 100)
       : 85);
  // isGradient: linear-gradient 또는 rgba 단색(半)이면 강도 슬라이더 노출. 단색 hex/transparent는 숨김.
  const _isLinearGrad = /linear-gradient/i.test(_curTextBg);
  const _isSolo = !!_soloM;
  const isGradient = _isLinearGrad || _isSolo;
  // 레거시 회귀 방지: textBg가 그라데이션인데 grad* dataset가 비어 있으면 역파싱값을 dataset에 고정한다.
  // (이게 없으면 _curDir()/_applyGradTextBg가 gradDir=undefined→null로 읽어, 강도/위치 슬라이더를
  //  한 번만 건드려도 기존 linear-gradient가 방향·시작위치를 잃고 단색으로 평탄화됨.)
  if (isGradient) {
    if (block.dataset.gradDir === undefined || block.dataset.gradDir === '')
      block.dataset.gradDir = _isLinearGrad ? String(gradDir) : '';
    if (block.dataset.gradStopPos === undefined || block.dataset.gradStopPos === '')
      block.dataset.gradStopPos = String(gradStopPos);
    if (block.dataset.gradOpacity === undefined || block.dataset.gradOpacity === '')
      block.dataset.gradOpacity = String(gradOpacity);
  }
  const iconMode  = block.dataset.iconMode === 'true';
  const iconScale = Math.min(90, Math.max(10, parseInt(block.dataset.iconScale) || 46));
  const iconColor = block.dataset.iconColor || '#333333';
  const iconBgRaw = block.dataset.iconBg || (iconMode ? '#eeeeee' : 'transparent');
  const isIconBgTransparent = iconBgRaw === 'transparent';
  const iconBg    = isIconBgTransparent ? (block.dataset.iconBgLast || '#eeeeee') : iconBgRaw;

  const isBoth = labelPos === 'both';
  const _descOn = !!block.querySelector('.cvb-card-desc');   // 지디 조건부 칸 ③ — 설명 요소(렌더러가 글 있을 때만 그림 · 옛 저장본 desc)가 없으면 설명 색 = 흐림+까닭(C34 꼴)
  const _topDis = isBoth ? '' : ' aria-disabled="true"';   // disabled 0(맥 호버 title 살림 · C34·281 F2 · imghex 꼴) — 막기 = 처리기 첫 줄 가드   // 지디 조건부 칸 — 상단 라벨 배경 = «위+아래» 꼴의 위 슬롯만 그림 → 밖이면 흐림+까닭(C34 꼴)
  const cardItemsHtml = cards.map((card, i) => {
    const imgScale = Math.min(400, Math.max(100, parseInt(card.imgScale) || 100));
    const fold = cvbCardFold(card, i, isBoth, _cvbExpanded(block));
    return `
    <div class="cvb-card-item" data-card-index="${i}">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">
        <span class="cvb-card-meta-label">Card ${i + 1}</span>
        <div class="prop-color-swatch cvb-card-bg-swatch" style="width:16px;height:16px;border-radius:3px;flex-shrink:0;background:${card.cellBg || textBg};" title="Cell fill">
          <input type="color" class="cvb-card-cell-bg" data-card-index="${i}" value="${card.cellBg || textBg}">
        </div>
        <button class="prop-btn cvb-card-img-btn cvb-card-btn-sm" data-card-index="${i}" title="${card.imgSrc ? 'Replace' : 'Choose'}" aria-label="${card.imgSrc ? 'Replace image' : 'Choose image'}" style="display:inline-flex;align-items:center;justify-content:center;padding:3px 6px;">
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
            <rect x="1.5" y="2.5" width="11" height="9" rx="1.3"/>
            <circle cx="5" cy="5.5" r="1"/>
            <path d="M12.5 9L9.5 6.5 4 11.5"/>
          </svg>
        </button>
        ${card.imgSrc ? `<button class="prop-btn cvb-card-img-clear cvb-card-btn-sm-del" data-card-index="${i}" title="Remove" aria-label="Remove image">✕</button>` : ''}
        ${block.dataset.iconMode === 'true' ? `
        <button class="prop-btn cvb-card-icon-btn cvb-card-btn-sm" data-card-index="${i}" title="${card.icon ? 'Replace' : 'Choose'}" aria-label="${card.icon ? 'Replace icon' : 'Choose icon'}" style="display:inline-flex;align-items:center;justify-content:center;padding:3px 6px;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.4 6.9.6-5.2 4.6 1.6 6.8L12 17.9 5.8 21.5l1.6-6.8L2.2 9.5l6.9-.6z"/></svg>
        </button>
        ${card.icon ? `<button class="prop-btn cvb-card-icon-clear cvb-card-btn-sm-del" data-card-index="${i}" title="Remove" aria-label="Remove icon">✕</button>` : ''}` : ''}
      </div>
      ${card.imgSrc ? `
      <div style="display:flex;align-items:center;gap:4px;margin-bottom:5px;">
        <span class="cvb-card-meta" style="flex:1;">Fit</span>
        <button class="prop-align-btn cvb-card-fit-btn cvb-card-btn-sm${(card.imgFit||'cover')==='cover'?' active':''}" data-card-index="${i}" data-fit="cover" style="padding:2px 8px;">Fill</button>
        <button class="prop-align-btn cvb-card-fit-btn cvb-card-btn-sm${(card.imgFit||'cover')==='contain'?' active':''}" data-card-index="${i}" data-fit="contain" style="padding:2px 8px;">Fit</button>
      </div>
      <div style="display:flex;align-items:center;gap:4px;margin-bottom:5px;">
        <span class="cvb-card-meta" style="flex:0 0 auto;">Zoom</span>
        <input type="range" class="prop-slider cvb-card-zoom" data-card-index="${i}" min="100" max="400" step="10" value="${imgScale}" style="flex:1;">
        <input type="number" class="prop-number cvb-card-zoom-num" data-card-index="${i}" min="100" max="400" step="10" value="${imgScale}" style="width:54px;">
        <span class="cvb-card-meta">%</span>
      </div>` : ''}${window.leadMarkRowHTML?.(`cvb-card-${i}`, card.lead) || ''}   <!-- #241 라벨 앞 머리표(아이콘 텍스트와 같은 부품 · 키 = 카드 JSON lead{}) -->
      <div style="display:flex;align-items:center;gap:4px;margin-bottom:5px;">
        <span class="cvb-card-meta" style="flex:1;">Stroke</span>
        <div class="prop-color-swatch cvb-card-border-swatch" style="width:16px;height:16px;border-radius:3px;flex-shrink:0;background:${card.borderColor || '#ffffff'};" title="Stroke color">
          <input type="color" class="cvb-card-border-color" data-card-index="${i}" value="${card.borderColor || '#ffffff'}">
        </div>
        <input type="number" class="cvb-card-border-width" data-card-index="${i}" value="${card.borderWidth || 0}" min="0" max="20">
        <span class="cvb-card-meta">px</span>
      </div>
      <!-- ② 텍스트 접기 머리 — ★U3: 손으로 베낀 머리(쉐브론+제목+미리보기) → 공용 접이식 머리(js/props/_helpers.js
           disclosureSectionHtml · 그리드 칸/줄과 같은 부품). 상태도 공용(discSecOpen/discSecToggle · 블록 id 별 — ⌘Z 뒤에도 남는다).
           미리보기는 제목 줄 안 메타 글(.cvb-card-meta) — .prop-hint 가 아니다(패널당 힌트 ≤2). 누름 배선 = 아래 [data-card-text-toggle] 위임. -->
      <div class="cvb-card-text-toggle" data-card-text-toggle="${i}">
${disclosureSectionHtml(`cvb-card-text-head-${i}`, `Text <span class="cvb-card-meta">${_escHtml(fold.preview)}</span>`, fold.open)}
      </div>
      ${!fold.open ? '' : isBoth ? `
      <div class="cvb-slot-block" style="border-left:2px solid var(--ui-border, #ddd);padding-left:6px;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
          <span class="cvb-card-meta" style="flex:1;font-weight:600;">Top label</span>
          <div class="prop-color-swatch" style="width:14px;height:14px;border-radius:3px;flex-shrink:0;background:${card.titleColorTop || titleColor};" title="Top title color">
            <input type="color" class="cvb-slot-color" data-card-index="${i}" data-slot-field="titleColorTop" value="${/^#[0-9a-fA-F]{6}$/.test(card.titleColorTop||'') ? card.titleColorTop : (/^#[0-9a-fA-F]{6}$/.test(titleColor)?titleColor:'#ffffff')}">
          </div>
          <div class="prop-color-swatch" style="width:14px;height:14px;border-radius:3px;flex-shrink:0;background:${card.descColorTop || descColor};" title="Top description color">
            <input type="color" class="cvb-slot-color" data-card-index="${i}" data-slot-field="descColorTop" value="${/^#[0-9a-fA-F]{6}$/.test(card.descColorTop||'') ? card.descColorTop : (/^#[0-9a-fA-F]{6}$/.test(descColor)?descColor:'#ffffff')}">
          </div>
        </div>
        <textarea class="cvb-card-input cvb-slot-input" data-card-index="${i}" data-slot-field="titleTop" placeholder="Top title" rows="1">${_escHtml(card.titleTop ?? '')}</textarea>
        <textarea class="cvb-card-input cvb-slot-input" data-card-index="${i}" data-slot-field="descTop" placeholder="Top description" rows="1">${_escHtml(card.descTop ?? '')}</textarea>
      </div>
      <div class="cvb-slot-block" style="border-left:2px solid var(--ui-border, #ddd);padding-left:6px;">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
          <span class="cvb-card-meta" style="flex:1;font-weight:600;">Bottom label</span>
          <div class="prop-color-swatch" style="width:14px;height:14px;border-radius:3px;flex-shrink:0;background:${card.titleColorBottom || titleColor};" title="Bottom title color">
            <input type="color" class="cvb-slot-color" data-card-index="${i}" data-slot-field="titleColorBottom" value="${/^#[0-9a-fA-F]{6}$/.test(card.titleColorBottom||'') ? card.titleColorBottom : (/^#[0-9a-fA-F]{6}$/.test(titleColor)?titleColor:'#ffffff')}">
          </div>
          <div class="prop-color-swatch" style="width:14px;height:14px;border-radius:3px;flex-shrink:0;background:${card.descColorBottom || descColor};" title="Bottom description color">
            <input type="color" class="cvb-slot-color" data-card-index="${i}" data-slot-field="descColorBottom" value="${/^#[0-9a-fA-F]{6}$/.test(card.descColorBottom||'') ? card.descColorBottom : (/^#[0-9a-fA-F]{6}$/.test(descColor)?descColor:'#ffffff')}">
          </div>
        </div>
        <textarea class="cvb-card-input cvb-slot-input" data-card-index="${i}" data-slot-field="titleBottom" placeholder="Bottom title" rows="1">${_escHtml(card.titleBottom ?? '')}</textarea>
        <textarea class="cvb-card-input cvb-slot-input" data-card-index="${i}" data-slot-field="descBottom" placeholder="Bottom description" rows="1">${_escHtml(card.descBottom ?? '')}</textarea>
      </div>
      ` : `
      <textarea class="cvb-card-title-input cvb-card-input" data-card-index="${i}" placeholder="Title" rows="2">${_escHtml(card.title || '')}</textarea>
      <textarea class="cvb-card-desc-input cvb-card-input" data-card-index="${i}" placeholder="Description" rows="2">${_escHtml(card.desc || '')}</textarea>
      `}
    </div>
  `;
  }).join('');

  /* 카드 수 고르개 접기 상태 = 공용 discSec 'cardgrid'(블록별 · 저장 0) · #198 부터 처음 = 펼침(공용 Grid picker 부품) */
  const _cardGridOpen = discSecOpen(block, 'cardgrid', true);   // #198 부품 = 처음 펼침(새 그리드와 같음)

  /* ★U3(right-panel-unify) — 절은 틀(_panel-frame.js)에 등록. 옛 절(Card Grid·Card Size·아이콘·Text Area·Card Spacing·Cards)은
     속성마다 제 절로 갈랐다: 카드 수 = Layout 안 접이식(공용 discSec) · 라벨 모드/위치·글 세로 위치·정렬 = Layout · 이미지 모양·모서리 = Appearance ·
     색 = Fill · 글 크기 = Typography. 숨김 모드에서 글 칸이 흐려지는 것은 칸마다(옛 #cvb-text-area-controls 는 Fill 쪽 첫 칸). */
  const _taDim = `${textHide ? 'opacity:0.35;pointer-events:none;' : ''}`;
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {}, _ud = stdFold(block);   // ⑥ F6-b — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 블럭 전용 칸 = Component) · 끔 = 옛 바이트
  const _iconRows = iconMode ? `
      <div class="prop-color-row">
        <span class="prop-label" title="Icon color">Color</span>
        <div class="prop-color-swatch" style="background:${iconColor}">
          <input type="color" id="cvb-icon-color-pick" value="${iconColor}">
        </div>
        <input type="text" class="prop-color-hex" id="cvb-icon-color-hex" value="${_hexBox(iconColor)}" maxlength="7" aria-label="Icon color">
      </div>
      <div class="prop-color-row">
        <span class="prop-label" title="Icon fill">Fill</span>
        <div class="prop-color-swatch" style="background:${isIconBgTransparent ? 'transparent' : iconBg}; ${isIconBgTransparent ? 'background-image:repeating-conic-gradient(#888 0% 25%,#555 0% 50%);background-size:8px 8px;' : ''}">
          <input type="color" id="cvb-iconbg-pick" value="${iconBg}" ${isIconBgTransparent ? `aria-disabled="true" title="${_transWhy()}"` : ''}>
        </div>
        <input type="text" class="prop-color-hex" id="cvb-iconbg-hex" value="${isIconBgTransparent ? 'transparent' : _hexBox(iconBg)}" maxlength="11" aria-label="Icon fill" ${isIconBgTransparent ? `readonly aria-disabled="true" title="${_transWhy()}"` : ''}>
        <button class="prop-align-btn prop-align-btn--aux${isIconBgTransparent ? ' active' : ''}" id="cvb-iconbg-transparent-btn">Transparent</button>
      </div>
` : '';   // F6-b — 아이콘 색·아이콘 배경 = 카드 부위 색(블럭 전용) → 깃발 켬 = Component «Icon»(13590 · id·배선 무변 · 자리만)
  renderPanel(block, {
    panel: 'padBeforeLayout',
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="1" width="10" height="10" rx="2"/>
            <rect x="3" y="3" width="3" height="6" rx="0.5" fill="#888" stroke="none"/>
            <rect x="7" y="3" width="2" height="3" rx="0.5" fill="#888" stroke="none"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Card',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      /* 0.9.13 234(현빈 00:57 «IAL 은 모든 블럭») — 카드 모드 canvas 의 Position 절 머리 = 공용 IAL 단추 · 떠 있으면 공용 X/Y · 공용 부품은 부르기만 */
      sec('position', positionSectionHTML({ prefix: 'cvb', flowAlign6: compTabInScope(block), posEl: block }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="cvb-align-row" data-float-align-row='), { headTools: positionHeadToolsHTML({ prefix: 'cvb', ialId: 'cvb-float-toggle', ialOn: block.dataset.overlayBlock === 'true', rotCan: false }) }),
      sec('content', `
      <span class="prop-field-label" title="Add rows with ＋ on the canvas. Double-click to edit.">Cards ${cards.length}</span>   <!-- #205 — 보이는 prop-hint 걷음 · 뜻 = title -->
      <div id="cvb-card-items">${cardItemsHtml}</div>
      <div class="prop-row">
        <span class="prop-label" title="Image shape">Shape</span>
        <div class="prop-align-group" id="cvb-img-shape-group" role="group" aria-label="Image shape">
          <button class="prop-align-btn${imgShape === 'rect' ? ' active' : ''}" data-shape="rect" title="Square">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="2.5" width="11" height="11" rx="1"/></svg>
          </button>
          <button class="prop-align-btn${imgShape === 'circle' ? ' active' : ''}" data-shape="circle" title="Circle">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5"/></svg>
          </button>
        </div>
      </div>   <!-- ★327(지디·탑 261201) — 이미지 모양 = Content 절(카드 목록 아래 · 옛 자리 Appearance 슬롯) · data-img-shape·id 무변 -->
      <div class="cvb-text-area-dim" style="${_taDim}">${layoutSlotNumberHTML({ id: 'cvb-desc-number', label: 'Description size', value: descSize, min: 10, max: 40 }).replace('<span class="prop-label">Description size</span>', '<span class="prop-label" title="Description size">Body size</span>')}</div>   <!-- ★C7 13320·13073 T1 — 둘째 글 크기(설명) = Component · 숫자칸 id·범위·키 descSize 무변 -->
`, _ud),
      /* ★표준 Layout(C2) — W/H = 부품 한 줄(+비율 사슬 기본 끔) · 옛 슬라이더(이미지 비율·아이콘 크기·오버레이 높이/너비·세로 위치·Gap·좌우패딩) 걷음 → 블럭 슬롯·간격·패딩(좌우만) · 숫자 칸 id·범위·저장 키 무변 */
      sec('size', `${layoutSizeRowHTML({ prefix: 'cvb', chain: { on: ratioLockOn(block, false) },
        w: { id: 'cvb-w', min: 100, max: 1200, value: w },
        h: { id: 'cvb-h', min: CVB_H_MIN, max: CVB_H_MAX, value: h } })}
      <div class="prop-row" style="gap:var(--ui-space-1_5);">
        <span class="prop-label" title="Image : text">Image ratio</span><input type="text" class="prop-input" id="cvb-img-ratio" placeholder="1:1" title="Image : text — e.g. 1:2 → 33% · outside 20–90% snaps to the nearest end" aria-label="Image ratio" value="${imgRatio}:${100 - imgRatio}" style="flex:1 1 0;min-width:0;">
      <button type="button" class="prop-icon-btn" data-part="end-slot" id="cvb-img-ratio-reset" title="Even split — image : text 50:50" aria-label="Even split — image : text 50:50">${RESET_ICON_SVG}</button>
      </div>` + (iconMode ? `
      ${layoutSlotNumberHTML({ id: 'cvb-icon-size-number', label: 'Icon size', value: iconScale, min: 10, max: 90 })}` : '')),
      sec('layout', `
${gridPickerHeadHTML({ id: 'cvb-grid', cols: gridCols, rows: gridRows, max: 4, open: _cardGridOpen })}   <!-- #198 — 공용 Grid picker 부품(PART-grid-picker-13671 · 옛 Card Grid 접이식 + 4×4 손 고르개 걷음) · 접기 기억 = 옛 discSec 'cardgrid' -->
      <div class="prop-row">
        ${checkHTML({ id: 'cvb-imgbg-toggle', label: 'Image background', checked: imgBgOn, blockedWhy: imgBgLocked ? (isLandscape ? 'Not supported for landscape cards yet' : 'Hidden mode already fills the card with the image') : '', attrs: imgBgLocked ? '' : 'title="Image fills the card, label on top"' })}   <!-- 막힘 = aria-disabled + 까닭 툴팁(태양 §2c · 옛 disabled+흐림) -->
        <div class="prop-color-swatch${block.dataset.imgBg ? '' : ' swatch-none'}" data-part="end-slot" title="${_IMGBG_WHY}" style="margin-left:auto;${block.dataset.imgBg && CSS.supports('color', block.dataset.imgBg) ? `background:${_escHtml(block.dataset.imgBg)}` : ''}"><input type="color" id="cvb-imgbg-color" aria-label="Image background color" value="${/^#[0-9a-f]{6}$/i.test(block.dataset.imgBg || '') ? block.dataset.imgBg : '#ffffff'}"></div>${block.dataset.imgBg ? `<button type="button" class="prop-align-btn prop-align-btn--aux" id="cvb-imgbg-clear" title="No color (transparent)" aria-label="Clear image background color">✕</button>` : ''}
      </div>
      <!-- #205(T1 6-1 · 현빈 15366) — 체크 밑 힌트 걷음 · 뜻 = 체크 title(막힘이면 blockedWhy 까닭) -->
      <span class="prop-field-label">Label mode</span>
      <div class="prop-row">
        <div class="prop-align-group" id="cvb-label-mode-group">
          <button class="prop-align-btn${(!isOverlay && !textHide) ? ' active' : ''}" data-mode="separate" title="Separate">Separate</button>
          <button class="prop-align-btn${(isOverlay && !textHide) ? ' active' : ''}" data-mode="overlay" title="Overlay">Overlay</button>
          <button class="prop-align-btn${textHide ? ' active' : ''}" data-mode="hide" title="Hidden">Hidden</button>
        </div>
      </div>
      <div class="prop-row">
        <span class="prop-label" title="Label position">Label position</span>
        <div class="prop-align-group" id="cvb-label-pos-group" data-mode="${isOverlay ? 'overlay' : 'separate'}">
          ${!isOverlay ? `
          <button class="prop-align-btn${labelPos === 'top' ? ' active' : ''}" data-pos="top" title="Above">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="3.5" fill="currentColor"/><rect x="2" y="6.5" width="12" height="7.5"/></svg>
          </button>
          <button class="prop-align-btn${labelPos === 'bottom' ? ' active' : ''}" data-pos="bottom" title="Below">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="7.5"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor"/></svg>
          </button>
          <button class="prop-align-btn${labelPos === 'both' ? ' active' : ''}" data-pos="both" title="Above and below">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="2.5" fill="currentColor"/><rect x="2" y="5.5" width="12" height="5"/><rect x="2" y="11.5" width="12" height="2.5" fill="currentColor"/></svg>
          </button>
          ` : `
          <button class="prop-align-btn${labelPos === 'overlay-top' ? ' active' : ''}" data-pos="overlay-top" title="Overlay top">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="12"/><rect x="2" y="2" width="12" height="3.5" fill="currentColor" opacity="0.7"/></svg>
          </button>
          <button class="prop-align-btn${labelPos === 'overlay-bottom' ? ' active' : ''}" data-pos="overlay-bottom" title="Overlay bottom">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="12"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor" opacity="0.7"/></svg>
          </button>
          <button class="prop-align-btn${labelPos === 'overlay-center' ? ' active' : ''}" data-pos="overlay-center" title="Overlay center">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="12"/><rect x="2" y="6.5" width="12" height="3" fill="currentColor" opacity="0.7"/></svg>
          </button>
          `}
        </div>
      </div>
      <div id="cvb-overlay-h-row" style="display:${isOverlay ? 'block' : 'none'}">
        ${layoutSlotNumberHTML({ id: 'cvb-overlay-h-number', label: 'Overlay height', value: overlayHeight, min: 40, max: 400 })}
      </div>
      <div id="cvb-overlay-w-row" style="display:${isOverlay ? 'block' : 'none'}">
        ${layoutSlotNumberHTML({ id: 'cvb-overlay-w-number', label: 'Overlay width', value: overlayWidth, min: 10, max: 100 })}
      </div>
      <div class="cvb-text-area-dim" style="${_taDim}">
      ${layoutSlotNumberHTML({ id: 'cvb-tvoffset-number', label: 'Vertical position', value: textVOffset, min: 0, max: 100 })}
      <span class="prop-field-label">Text Align</span>
      <div class="prop-align-group" id="cvb-align-group">
        <button class="prop-align-btn${textAlign==='left'?' active':''}"   data-align="left">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
            <line x1="1" y1="3" x2="13" y2="3"/><line x1="1" y1="6" x2="9" y2="6"/>
            <line x1="1" y1="9" x2="11" y2="9"/><line x1="1" y1="12" x2="7" y2="12"/>
          </svg>
        </button>
        <button class="prop-align-btn${textAlign==='center'?' active':''}" data-align="center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
            <line x1="1" y1="3" x2="13" y2="3"/><line x1="3" y1="6" x2="11" y2="6"/>
            <line x1="2" y1="9" x2="12" y2="9"/><line x1="4" y1="12" x2="10" y2="12"/>
          </svg>
        </button>
        <button class="prop-align-btn${textAlign==='right'?' active':''}"  data-align="right">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
            <line x1="1" y1="3" x2="13" y2="3"/><line x1="5" y1="6" x2="13" y2="6"/>
            <line x1="3" y1="9" x2="13" y2="9"/><line x1="7" y1="12" x2="13" y2="12"/>
          </svg>
        </button>
      </div>
      </div>
      ${layoutGapSlotHTML({ id: 'cvb-gap-number', value: cardGap, max: 48 })}
`),
      sec('padding', `
      ${layoutPadSlotHTML({ xId: 'cvb-padx-number', x: padX, max: 80 })}
      ${/* C8 A(13320) — 패딩 제외 = 공용 체크 줄(id·키·배선 무변) */ layoutPadExcludeClipHTML({ exclude: { id: 'cvb-fullbleed-toggle', checked: block.dataset.fullBleed === 'true', attrs: 'title="Extend to section edges — ignores the section side padding"' } })}
`),
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'cvb', op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: { numberId: 'cvb-radius-number', corners: readCorners(block.dataset, 'radius', block.dataset.radius), value: radius, max: 60 }, std366: _f6 }).replace('<div class="ui-appearance"', '<div class="ui-appearance" id="cvb-app-box"')}   <!-- ★표준 Appearance A2(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·dataset.radius·범위 무변 -->
`, { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'cvb' }) }),
      /* ★C7 13320(현빈 · 지디) — Typography = 공용 buildTypographySectionHtml 를 «쓰는 칸만»(크기 하나 · 렌더러가 dataset titleSize 만 읽음) · 숫자칸 id cvb-title-number 그대로(공용 id <p>-size-number → 옛 id 로) · 슬라이더 줄·배선 걷음(std128 «슬라이더 0» · 키 무변) · 둘째 크기(설명) = Component Content 끝(13073 T1) */
      sec('typography', `
      <div class="cvb-text-area-dim" style="${_taDim}">
      <span class="prop-field-label">Title</span>${buildTypographySectionHtml({
        p: 'cvb-title', bare: true, size: titleSize, sizeMin: 12, sizeMax: 80,
        font: block.dataset.cvbTitleFont || '', weight: block.dataset.cvbTitleWeight || '600',   // #206 — 표준 글꼴·굵기(그리개 canvas-block.js _cvbTitleTypo · 없으면 옛 600)
        showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,
      }).replace('id="cvb-title-size-number"', 'id="cvb-title-number"')}
      </div>`, _fd),
      sec('fill', `
      <div class="ui-fill-slot" data-slot="below" data-slot-kind="card-overlay">   <!-- 표준 Fill F5-2c — 어둠 그라데이션(프리셋·강도·시작 위치) = 슬롯 -->
      <div class="prop-row">   <!-- S17-2: --wide 걷음(끝 칸까지 28 넘침) · 칩 = 공용 칩 묶음(S17 줄어듦) -->
        <span class="prop-label">Gradient</span>
        <div class="prop-align-group">
        <button class="prop-align-btn cvb-grad-preset" data-graddir="180" title="Darker at bottom" style="background:linear-gradient(180deg, transparent, rgba(0,0,0,0.85));">↓</button>
        <button class="prop-align-btn cvb-grad-preset" data-graddir="0" title="Darker at top" style="background:linear-gradient(0deg, transparent, rgba(0,0,0,0.85));">↑</button>
        <button class="prop-align-btn cvb-grad-preset" data-graddir="180" data-grad-strong="1" title="Strong at bottom" style="background:linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.95));">⇊</button>
        <button class="prop-align-btn cvb-grad-preset" data-graddir="" title="Even dark" style="background:rgba(0,0,0,0.5);">Even</button>
        </div>
      </div>
      <div class="prop-row" id="cvb-grad-op-row" style="display:${isGradient ? 'flex' : 'none'}">
        <span class="prop-label">Darkness</span>
        <input type="range" class="prop-slider" id="cvb-grad-op-slider" min="0" max="100" step="1" value="${gradOpacity}">
        <input type="number" class="prop-number" id="cvb-grad-op-number" min="0" max="100" value="${gradOpacity}">
      </div>
      <div class="prop-row" id="cvb-grad-stop-row" style="display:${(isGradient && _isLinearGrad) ? 'flex' : 'none'}">
        <span class="prop-label">Gradient start</span>
        <input type="range" class="prop-slider" id="cvb-grad-stop-slider" min="0" max="100" step="1" value="${gradStopPos}">
        <input type="number" class="prop-number" id="cvb-grad-stop-number" min="0" max="100" value="${gradStopPos}">
      </div>
      </div>
      <div id="cvb-text-area-controls" style="${_taDim}">
      <span class="prop-label" title="Label fill for all cards">Fill (all cards)</span>
      ${fillSectionHTML({ prefix: 'cvb-textbg-fill', std: _f6, hiddenWhy: '', hidden: fillHiddenOf(block), on: !isTextBgTransparent, colorHtml: `<div class="prop-color-field"><div class="prop-color-swatch" style="background:${textBg}"><input type="color" id="cvb-textbg-pick" value="${textBg}"></div><input type="text" class="prop-color-hex" id="cvb-textbg-hex" value="${_hexBox(textBg)}" maxlength="11" aria-label="Color"></div>` })}   <!-- 표준 Fill F5-2c — 글 영역 배경(일괄) = 표준 줄 · 옛 «투명» 단추 = −/＋(같은 몸 setTextBgNone · 밝은 글자 자동 어둡게 그대로) · 이름표 «(일괄)» 지킴(카드별 색과 범위 가름) -->
      </div>` + (iconMode && !_f6 ? _iconRows : ''), { headTools: fillHeadToolsHTML({ prefix: 'cvb-textbg-fill', std: _f6, on: !isTextBgTransparent }) }),   // 표준 Fill F5-2c — 글 영역 배경 없음이면 머리 ＋
      sec('special', _iconRows && _f6 ? _iconRows : '', { ..._ud, title: 'Icon' }),   // F6-b — 아이콘 색·배경 = Component «Icon»(깃발 켬)
      /* C7 13320(현빈 · 지디 · 탑) — «라벨 배경»·«상단 라벨 배경» = 카드 블럭에만 있는 손짠 칸 → Component(special 「Label」 · 마크업·id cvb-text-bg-*·배선 무변 · 자리만) · Fill = 공용 칠 줄(글 영역 배경)만 */
      sec('special', `
      <div class="prop-color-row">
        <span class="prop-label">Label fill</span>
        <div class="prop-color-field">${/* B5(127) — colorFieldHTML 꼴(.prop-color-field > 견본 + 글 칸) · 글 칸이 그라데이션 글자도 받아(maxlength 없음 · colorFieldHTML 은 7 고정) 손 꼴 유지 · id·배선 무변 */ ''}
        <div class="prop-color-swatch" id="cvb-text-bg-swatch" style="background:${(block.dataset.textBg || 'transparent').replace(/"/g, '&quot;')}" title="Choose color">
          <input type="color" id="cvb-text-bg-pick" value="${/^#[0-9a-fA-F]{6}$/.test(block.dataset.textBg || '') ? block.dataset.textBg : '#222222'}">
        </div>
        <input type="text" class="prop-color-hex" id="cvb-text-bg-raw" aria-label="Label fill" value="${_hexBox(block.dataset.textBg || '').replace(/"/g, '&quot;')}" placeholder="hex / rgba / linear-gradient(...)" title="${(block.dataset.textBg || '').replace(/"/g, '&quot;')}">
        </div>
      </div>
      <div class="prop-color-row" title="${isBoth ? 'Top label fill (empty = Label fill)' : TOP_BG_WHY}"${isBoth ? '' : ' aria-disabled="true"'}>
        <span class="prop-label" title="Top label fill">Top fill</span>
        <div class="prop-color-field"${isBoth ? '' : ` title="${TOP_BG_WHY}" style="opacity:var(--ui-disabled-opacity)"`}>
        <div class="prop-color-swatch" id="cvb-text-bg-top-swatch" style="background:${(block.dataset.textBgTop || 'transparent').replace(/"/g, '&quot;')}">
          <input type="color" id="cvb-text-bg-top-pick"${_topDis} value="${/^#[0-9a-fA-F]{6}$/.test(block.dataset.textBgTop || '') ? block.dataset.textBgTop : '#ffffff'}">
        </div>
        <input type="text" class="prop-color-hex" id="cvb-text-bg-top-raw" aria-label="Top label fill"${_topDis} value="${_hexBox(block.dataset.textBgTop || '').replace(/"/g, '&quot;')}" placeholder="Inherit" title="${(block.dataset.textBgTop || '').replace(/"/g, '&quot;')}">
        </div>
        <button class="prop-align-btn prop-align-btn--aux" id="cvb-text-bg-top-clear" title="${isBoth ? 'Clear' : TOP_BG_WHY}" aria-label="Clear top label fill"${_topDis}${isBoth ? '' : ' style="opacity:var(--ui-disabled-opacity)"'}>✕</button>
      </div>
`, { ..._ud, title: 'Label' }),
      /* 공용 S14(RPQA-G1-BUBBLE-01) — 제목/설명 색 = 글 부위 색 둘 → Fill 밖 «Selection Colors»(칸 꼴·id·배선 그대로 · 숨김 모드 흐림 = 옛 글 영역 묶음과 같은 _taDim) */
      sec(_f6 ? 'special' : 'selection', selectionColorsSectionHTML([
        { label: 'Title color', html: window.colorFieldHTML({ idPrefix: 'cvb-title-color', label: 'Title color', hex: titleColor, alpha: false, ids: { color: 'cvb-title-color-pick', hex: 'cvb-title-color-hex' }, gradientCss: /^#[0-9a-f]{6}$/i.test(titleColor) ? '' : titleColor }).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="cvb-title-color-field"') },
        { label: 'Body color', html: (_descOn ? window.colorFieldHTML({ idPrefix: 'cvb-desc-color', label: 'Description color', hex: descColor, alpha: false, ids: { color: 'cvb-desc-color-pick', hex: 'cvb-desc-color-hex' }, gradientCss: /^#[0-9a-f]{6}$/i.test(descColor) ? '' : descColor }) : window.colorFieldHTML({ idPrefix: 'cvb-desc-color', label: 'Description color', hex: descColor, alpha: false, ids: { color: 'cvb-desc-color-pick', hex: 'cvb-desc-color-hex' }, gradientCss: /^#[0-9a-f]{6}$/i.test(descColor) ? '' : descColor }).replace(/<(input|button)\b/g, '<$1 aria-disabled="true"').replace('class="prop-color-field"', `class="prop-color-field" aria-disabled="true" title="${DESC_WHY}" style="opacity:var(--ui-disabled-opacity)"`)).replace('<div class="prop-color-field"', '<div class="prop-color-field" id="cvb-desc-color-field"'), ...(_descOn ? {} : { title: DESC_WHY }) },
      ], { wrapStyle: _taDim, own: _f6 ? 'special:Card' : 'selection' }), _f6 ? { ..._ud, title: 'Card' } : {}),   // F6-b — 제목/설명 색 = 카드 부위 색 → 깃발 켬 = Component «Card»(13590 · id·배선 무변)
    ],
  });
  window.wireFloatToggle?.({ block, buttonId: 'cvb-float-toggle', rerender: () => { showSimpleCardProperties(block); window.showHandlesFor?.(block); } });   // 0.9.13 234 IAL(카드 모드 canvas)
  window.wireFloatPosition?.({ block, xId: 'cvb-x-number', yId: 'cvb-y-number' });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  // ── Grid picker(#198 공용 부품 · 카드 상한 4×4) ─────────────────────────────
  wireGridPicker({ id: 'cvb-grid', max: 4, onToggle: () => discSecToggle(block, 'cardgrid', true), onPick: (cols, rows) => {
    const total = cols * rows;
    const curCards = JSON.parse(block.dataset.cards || '[]');
    if (curCards.length < total) expandSection('content');   // 카드 줄이 Content 절에 늘어난다 — 접혀 있으면 «아무 일 없는» 것처럼 보인다(U0c expandSection)
    while (curCards.length < total) curCards.push({ title: '카드 제목', desc: '', imgSrc: '', cellBg: '' });
    while (curCards.length > total) curCards.pop();
    block.dataset.cards    = JSON.stringify(curCards);
    block.dataset.gridCols = cols;
    block.dataset.gridRows = rows;
    window.renderCanvas(block);
    window.pushHistory?.();
    window.scheduleAutoSave?.();
    showSimpleCardProperties(block);
  } });

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const getCards = () => JSON.parse(block.dataset.cards || '[]');
  const setCards = (arr, skipHistory) => {
    block.dataset.cards = JSON.stringify(arr);
    window.renderCanvas(block);
    window.scheduleAutoSave?.();
    if (!skipHistory) window.pushHistory?.();
  };

  /* #241 — 카드마다 라벨 앞 머리표(공용 부품 lead-mark.js) · 키 = 카드 JSON lead{}(없음 = 옛 바이트 · Icon = lead 통째 걷음) */
  getCards().forEach((_, i) => window.wireLeadMark?.(`cvb-card-${i}`, {   // window 다리(lead-mark.js) — 이 파일은 유닛이 import 줄을 스텁으로 갈아 싣는다
    set: (patch) => { const arr = getCards(), L = { ...(arr[i]?.lead || {}) };
      for (const [k, v] of Object.entries(patch)) { if (v == null) delete L[k]; else L[k] = v; }
      if (Object.keys(L).length) arr[i].lead = L; else delete arr[i].lead;
      block.dataset.cards = JSON.stringify(arr); window.renderCanvas(block); },
    commit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
    rerender: () => window.showSimpleCardProperties?.(block),
  }));

  // ── 카드 크기 ────────────────────────────────────────────────────────────────
  /* ★표준 Layout(C2) — 칸 배선은 부품(input = 범위 안이면 바로 · change = 잘라 그린 «뒤» 이력 한 번 · 빈 칸 = 옛 값 · 라벨 끌기 · 사슬) · 저장 키·범위 무변
     이력 규약은 옛 칸마다 그대로: pushHistory 만(크기·이미지 비율·아이콘 크기) / pushHistory + scheduleAutoSave(오버레이·세로 위치·Gap·좌우패딩 = 부품 기본) */
  const cvbHist = () => window.pushHistory?.();
  const cvbSet = (key) => (v) => { block.dataset[key] = v; window.renderCanvas(block); };
  wireLayoutSection({ commit: cvbHist,
    w: { numberId: 'cvb-w', min: 100, max: 1200, apply: cvbSet('canvasW'), read: () => parseInt(block.dataset.canvasW) || 360 },
    h: { numberId: 'cvb-h', min: CVB_H_MIN, max: CVB_H_MAX, apply: cvbSet('canvasH'), read: () => parseInt(block.dataset.canvasH) || 480 },
    chain: { id: 'cvb-ratio', on: ratioLockOn(block, false), set: (on) => setRatioLock(block, on, false) } });

  // ── 이미지 모양 (사각/원형) ──────────────────────────────────────────────────
  const shapeGroup = document.getElementById('cvb-img-shape-group');
  shapeGroup?.querySelectorAll('.prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const shape = btn.dataset.shape;
      shapeGroup.querySelectorAll('.prop-align-btn').forEach(b => b.classList.toggle('active', b === btn));
      block.dataset.imgShape = shape;
      window.renderCanvas(block);
      window.pushHistory?.('이미지 모양');
      window.scheduleAutoSave?.();
    });
  });

  // ── 이미지 배경 (카드 전체를 이미지로) ────────────────────────────────────────
  // 새 상태를 만들지 않는다 — 켜기=오버레이 모드, 끄기=분리 모드. 「라벨 모드」 세그먼트와
  // «같은» _applyCvbLabelMode 를 부르므로 두 컨트롤이 어긋날 수 없다.
  const imgBgToggle = wireCheck(document.getElementById('cvb-imgbg-toggle'));   // 막힘(aria-disabled)이면 click 을 막는다(옛 disabled 자리 · 태양 §2c)
  imgBgToggle?.addEventListener('change', () => {
    _applyCvbLabelMode(block, imgBgToggle.checked ? 'overlay' : 'separate');
  });

  // ── 라벨 모드 (분리 vs 오버레이) — 모드 바꾸면 prop UI 재렌더 ───────────────────
  const modeGroup = document.getElementById('cvb-label-mode-group');
  const overlayHRow = document.getElementById('cvb-overlay-h-row');
  modeGroup?.querySelectorAll('.prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => _applyCvbLabelMode(block, btn.dataset.mode));
  });

  // ── 라벨 위치 (모드에 맞는 옵션 중 선택) ────────────────────────────────────────
  const posGroup = document.getElementById('cvb-label-pos-group');
  posGroup?.querySelectorAll('.prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pos = btn.dataset.pos;
      posGroup.querySelectorAll('.prop-align-btn').forEach(b => b.classList.toggle('active', b === btn));
      block.dataset.labelPos = pos;
      const overlayOn = pos.startsWith('overlay-');
      if (overlayHRow) overlayHRow.style.display = overlayOn ? 'block' : 'none';   // 슬롯(부품 prop-row)을 감싸는 줄 — block
      const owRow = document.getElementById('cvb-overlay-w-row');
      if (owRow) owRow.style.display = overlayOn ? 'block' : 'none';
      window.renderCanvas(block);
      window.pushHistory?.('라벨 위치');
      window.scheduleAutoSave?.();
      if ((pos === 'both') !== isBoth) window.showSimpleCardProperties(block);   // 조건부 칸 — 위+아래 들고 남 = 상단 라벨 배경 흐림/산 다시 그림
    });
  });

  // ── 오버레이 높이 ────────────────────────────────────────────────
  wireLayoutSection({ w: { numberId: 'cvb-overlay-h-number', min: 40, max: 400, apply: cvbSet('overlayHeight') } });
  // ── 오버레이 너비(%) ────────────────────────────────────────────────
  wireLayoutSection({ w: { numberId: 'cvb-overlay-w-number', min: 10, max: 100, apply: cvbSet('overlayWidth') } });

  // ── 라벨 배경 raw CSS (그라데이션/rgba 등 임의 입력) ────────────────────────
  // sanitize: <>"' 문자, javascript:/data:image/svg+xml inline, expression() 등 XSS 벡터 차단
  const sanitizeCss = (s) => {
    if (!s) return '';
    if (/[<>"]/.test(s)) return '';
    if (/javascript\s*:/i.test(s)) return '';
    if (/expression\s*\(/i.test(s)) return '';
    if (/<\s*script/i.test(s)) return '';
    if (/onerror|onclick|onload|onfocus/i.test(s)) return '';
    return s;
  };
  const textBgRaw = document.getElementById('cvb-text-bg-raw');
  const textBgSwatch = document.getElementById('cvb-text-bg-swatch');
  const textBgPick2 = document.getElementById('cvb-text-bg-pick');
  const syncSwatch = (v) => { if (textBgSwatch) textBgSwatch.style.background = v || 'transparent'; };
  // dataset.textBg를 공유하는 두 컨트롤(Card Size raw + Text Area 일괄)의 위젯을 양방향 동기화 —
  // 한쪽 변경 시 다른쪽 스와치/입력값이 stale로 남아 조용히 덮어쓰던 이중소스 desync 수정.
  function syncTextBgUI() {
    const v = block.dataset.textBg || '';
    const isT = v === 'transparent';
    const isHex6 = /^#[0-9a-fA-F]{6}$/.test(v);
    // cluster1 (Card Size)
    const c1raw = document.getElementById('cvb-text-bg-raw');
    const c1sw  = document.getElementById('cvb-text-bg-swatch');
    const c1pk  = document.getElementById('cvb-text-bg-pick');
    if (c1raw) { c1raw.value = isT ? '' : _hexBox(v); c1raw.title = v; }
    if (c1sw)  c1sw.style.background = isT ? 'transparent' : (v || 'transparent');
    if (c1pk && isHex6) c1pk.value = v;
    // cluster2 (Text Area 일괄)
    const c2pk = document.getElementById('cvb-textbg-pick');
    const c2hx = document.getElementById('cvb-textbg-hex');
    const c2bt = document.getElementById('cvb-textbg-transparent-btn');
    const c2sw = c2pk && c2pk.closest('.prop-color-swatch');
    if (c2bt) c2bt.classList.toggle('active', isT);
    if (c2pk) c2pk.disabled = isT;
    if (c2hx) setFieldOff(c2hx, isT);   // S1: 글 칸 = readOnly + aria-disabled
    if (isT) {
      if (c2hx) c2hx.value = 'transparent';
      if (c2sw) { c2sw.style.background = ''; c2sw.style.backgroundImage = 'repeating-conic-gradient(#888 0% 25%,#555 0% 50%)'; c2sw.style.backgroundSize = '8px 8px'; }
    } else {
      if (c2sw) { c2sw.style.backgroundImage = ''; c2sw.style.background = v || '#f5f5f5'; }
      if (isHex6) { if (c2pk) c2pk.value = v; if (c2hx) c2hx.value = _hexBox(v); }
      else if (c2hx && v.length <= 11) c2hx.value = v; // 그라데이션 등 긴 값은 스와치만 반영(hex 필드 미변경)
    }
  }
  /* ★자유형식 칸의 «문법» — 빈 값(=해제)이거나, sanitize 를 통과하고 «브라우저가 실제로 읽는»
     배경값이어야 한다. 예전엔 XSS 문자만 걸렀을 뿐 「유효한 색인가」는 아무도 안 봐서
     쓰레기 문자열이 그대로 background 에 박혔다(= 다른 칸들과 같은 병, 다른 문법). */
  const parseRawBg = (raw) => {
    const t = String(raw ?? '').trim();
    if (!t) return '';
    // ★옆 칸(cvb-textbg-hex)과 «같은 값»을 담는 칸이다 — 거기서 쓰는 「# 없는 6자」도 여기서 통해야
    //   한 패널 안에서 두 규칙을 외우지 않는다. 그 밖은 자유 CSS 그대로.
    const asHex = parseHex6(t);
    if (asHex) return asHex;
    const v = sanitizeCss(t);
    if (!v) return null;
    return isCssBackgroundValue(v) ? v : null;
  };
  if (textBgRaw) {
    // 실시간 preview + 무효 표시 + blur 복원 — 배선은 공용 wireHexText 한 자리.
    wireHexText(textBgRaw, {
      parse: parseRawBg,
      format: (v) => _hexBox(v),
      getCurrent: () => (block.dataset.textBg === 'transparent' ? '' : (block.dataset.textBg || '')),
      onApply: (v) => syncSwatch(v),
      onCommit: (v) => commitRawBg(v || ''),
    });
    function commitRawBg(v) {
      if (v) block.dataset.textBg = v;
      else delete block.dataset.textBg;
      syncSwatch(v);
      textBgRaw.title = v;
      syncTextBgUI();
      // 사용자가 raw로 직접 그라데이션/단색을 입력 → grad 슬라이더 행 노출 재판정 + grad* 역산
      const _lg = /linear-gradient\(\s*(-?\d+(?:\.\d+)?)deg\s*,\s*transparent\s+(\d+(?:\.\d+)?)%\s*,\s*rgba\(0,\s*0,\s*0,\s*([\d.]+)\)\s*\)/i.exec(v);
      const _so = /^rgba\(0,\s*0,\s*0,\s*([\d.]+)\)$/i.exec((v || '').trim());
      const isGrad = /linear-gradient/i.test(v || '') || !!_so;
      if (_lg) {
        block.dataset.gradDir     = String(Math.round(parseFloat(_lg[1])));
        block.dataset.gradStopPos = String(Math.min(100, Math.max(0, Math.round(parseFloat(_lg[2])))));
        block.dataset.gradOpacity = String(Math.round(parseFloat(_lg[3]) * 100));
      } else if (_so) {
        block.dataset.gradDir     = '';
        block.dataset.gradOpacity = String(Math.round(parseFloat(_so[1]) * 100));
      }
      if (gOpSlider && block.dataset.gradOpacity) { gOpSlider.value = block.dataset.gradOpacity; gOpNumber.value = block.dataset.gradOpacity; }
      if (gStopSlider && block.dataset.gradStopPos) { gStopSlider.value = block.dataset.gradStopPos; gStopNumber.value = block.dataset.gradStopPos; }
      if (gradOpRow)   gradOpRow.style.display   = isGrad ? 'flex' : 'none';
      if (gradStopRow) gradStopRow.style.display = (isGrad && !!_lg) ? 'flex' : 'none';
      window.renderCanvas(block);
      window.pushHistory?.('라벨 배경');
      window.scheduleAutoSave?.();
    }
  }
  // swatch 컬러 picker — 단색만 선택. 그라데이션 입력 상태에서 picker로 단색 선택 시 raw input도 hex로 동기화
  if (textBgPick2) {
    textBgPick2.addEventListener('input', () => {
      const v = textBgPick2.value;
      block.dataset.textBg = v;
      if (textBgRaw) { textBgRaw.value = _hexBox(v); textBgRaw.title = v; }
      syncSwatch(v);
      syncTextBgUI();
      // 단색 hex 선택 → 그라데이션 아님, 슬라이더 행 숨김
      if (gradOpRow)   gradOpRow.style.display   = 'none';
      if (gradStopRow) gradStopRow.style.display = 'none';
      window.renderCanvas(block);
    });
    textBgPick2.addEventListener('change', () => window.pushHistory?.('라벨 배경'));
  }
  // ── 상단 라벨 배경 (textBgTop) — 상단 라벨만 별도 배경색. 비우면 라벨 배경 상속 ──
  const topRaw   = document.getElementById('cvb-text-bg-top-raw');
  const topPick  = document.getElementById('cvb-text-bg-top-pick');
  const topSwatch= document.getElementById('cvb-text-bg-top-swatch');
  const topClear = document.getElementById('cvb-text-bg-top-clear');
  const setTopBg = (v, push) => {
    if (block.dataset.labelPos !== 'both') return;   // 조건부 칸 가드 — 흐린 칸은 값 안 받음
    if (v) block.dataset.textBgTop = v; else delete block.dataset.textBgTop;
    if (topSwatch) topSwatch.style.background = v || 'transparent';
    if (topRaw) { topRaw.value = _hexBox(v || ''); topRaw.title = v || ''; }
    window.renderCanvas(block);
    if (push) { window.pushHistory?.('상단 라벨 배경'); window.scheduleAutoSave?.(); }
  };
  if (topRaw) {
    wireHexText(topRaw, {
      parse: parseRawBg,
      format: (v) => _hexBox(v),
      getCurrent: () => block.dataset.textBgTop || '',
      onApply: (v) => { if (block.dataset.labelPos !== 'both') return; if (topSwatch) topSwatch.style.background = v || 'transparent'; },   // 조건부 칸 가드
      onCommit: (v) => setTopBg(v, true),
    });
  }
  if (topPick) {
    topPick.addEventListener('input',  () => setTopBg(topPick.value, false));
    topPick.addEventListener('change', () => window.pushHistory?.('상단 라벨 배경'));
  }
  if (topClear) topClear.addEventListener('click', () => { if (topClear.getAttribute('aria-disabled') === 'true') return; setTopBg('', true); });
  // ── 그라데이션 미세조정 (방향 프리셋 + 강도/시작위치 슬라이더) ─────────────────
  // dataset.textBg(렌더 소스) = _cvbBuildGrad(gradDir, gradStopPos, gradOpacity) 재조립.
  // gradDir==='' (半, 방향 없음) → 단색 rgba(0,0,0,op). 그 외 → linear-gradient.
  const gradOpRow    = document.getElementById('cvb-grad-op-row');
  const gradStopRow  = document.getElementById('cvb-grad-stop-row');
  const gOpSlider    = document.getElementById('cvb-grad-op-slider');
  const gOpNumber    = document.getElementById('cvb-grad-op-number');
  const gStopSlider  = document.getElementById('cvb-grad-stop-slider');
  const gStopNumber  = document.getElementById('cvb-grad-stop-number');
  const _buildGrad   = (dir, stop, op) => (window._cvbBuildGrad
    ? window._cvbBuildGrad(dir, stop, op)
    : (dir === null || dir === undefined || dir === '' || isNaN(Number(dir))
        ? `rgba(0,0,0,${Math.round(Math.min(100,Math.max(0,op))) / 100})`
        : `linear-gradient(${Number(dir)}deg, transparent ${Math.min(100,Math.max(0,stop))}%, rgba(0,0,0,${Math.round(Math.min(100,Math.max(0,op))) / 100}))`));
  // 현재 dataset.gradDir → 슬라이더/재조립용 dir 해석(빈 문자열=null=단색)
  const _curDir = () => {
    const d = block.dataset.gradDir;
    if (d === undefined || d === '') return null;
    const n = parseInt(d);
    return isNaN(n) ? null : n;
  };
  // textBg 재조립 후 공유 위젯 동기화
  const _applyGradTextBg = (pushLabel) => {
    const dir  = _curDir();
    const op   = Math.min(100, Math.max(0, parseInt(block.dataset.gradOpacity) || 0));
    const stop = Math.min(100, Math.max(0, parseInt(block.dataset.gradStopPos) || 0));
    const grad = _buildGrad(dir, stop, op);
    // 투명 토글 stale 방지 — 그라데이션은 투명과 공존 불가
    if (block.dataset.textBg === 'transparent') block.dataset.textBgLast = grad;
    block.dataset.textBg = grad;
    if (textBgRaw) { textBgRaw.value = grad; textBgRaw.title = grad; }
    syncSwatch(grad);
    syncTextBgUI();
    window.renderCanvas(block);
    if (pushLabel) { window.pushHistory?.(pushLabel); window.scheduleAutoSave?.(); }
  };

  // 방향 프리셋 — gradDir set + (없으면) 기본 op/stop 채우고 재조립, 슬라이더 표출
  document.querySelectorAll('.cvb-grad-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const dirAttr = btn.dataset.graddir; // '' = 半(단색)
      const isSolo  = dirAttr === '';
      block.dataset.gradDir = dirAttr; // '' or deg
      // 기본값: op 85(강조 프리셋이면 95), stop 0(강조면 30)
      if (block.dataset.gradOpacity === undefined || block.dataset.gradOpacity === '') {
        block.dataset.gradOpacity = btn.dataset.gradStrong ? '95' : '85';
      } else if (btn.dataset.gradStrong) {
        block.dataset.gradOpacity = '95';
      }
      if (block.dataset.gradStopPos === undefined || block.dataset.gradStopPos === '') {
        block.dataset.gradStopPos = btn.dataset.gradStrong ? '30' : '0';
      } else if (btn.dataset.gradStrong) {
        block.dataset.gradStopPos = '30';
      }
      // 슬라이더 value 동기화
      const opV   = Math.min(100, Math.max(0, parseInt(block.dataset.gradOpacity) || 0));
      const stopV = Math.min(100, Math.max(0, parseInt(block.dataset.gradStopPos) || 0));
      if (gOpSlider)   gOpSlider.value   = opV;
      if (gOpNumber)   gOpNumber.value   = opV;
      if (gStopSlider) gStopSlider.value = stopV;
      if (gStopNumber) gStopNumber.value = stopV;
      // 강도행은 항상, 시작위치행은 단색(半) 아닐 때만 표출
      if (gradOpRow)   gradOpRow.style.display   = 'flex';
      if (gradStopRow) gradStopRow.style.display = isSolo ? 'none' : 'flex';
      _applyGradTextBg('라벨 배경 그라데이션');
    });
  });

  // 어둠 강도 슬라이더
  if (gOpSlider) {
    const applyOp = v => {
      v = Math.min(100, Math.max(0, v));
      block.dataset.gradOpacity = v;
      gOpSlider.value = v; gOpNumber.value = v;
      _applyGradTextBg(null);
    };
    gOpSlider.addEventListener('input',  () => applyOp(parseInt(gOpSlider.value)));
    gOpNumber.addEventListener('change', () => { applyOp(parseInt(gOpNumber.value)); window.pushHistory?.('라벨 배경 그라데이션'); window.scheduleAutoSave?.(); });
    gOpSlider.addEventListener('change', () => { window.pushHistory?.('라벨 배경 그라데이션'); window.scheduleAutoSave?.(); });
  }
  // 시작 위치 슬라이더 (단색 半은 stop 무의미 — 행 숨김 상태라 미동작)
  if (gStopSlider) {
    const applyStop = v => {
      v = Math.min(100, Math.max(0, v));
      block.dataset.gradStopPos = v;
      gStopSlider.value = v; gStopNumber.value = v;
      _applyGradTextBg(null);
    };
    gStopSlider.addEventListener('input',  () => applyStop(parseInt(gStopSlider.value)));
    gStopNumber.addEventListener('change', () => { applyStop(parseInt(gStopNumber.value)); window.pushHistory?.('라벨 배경 그라데이션'); window.scheduleAutoSave?.(); });
    gStopSlider.addEventListener('change', () => { window.pushHistory?.('라벨 배경 그라데이션'); window.scheduleAutoSave?.(); });
  }

  // ── 이미지 비율 ──────────────────────────────────────────────────────────────
  /* #207 — Image ratio = 새 그리드 «열 비율» 줄 꼴(prop-frame ss-grid-ratio · 균등) · 글 «이미지:글»(또는 % 한 수) → imgRatio(%) · 20~90 밖 = 가까운 끝 · 저장 키 그대로 */
  const _irField = document.getElementById('cvb-img-ratio');
  const _irSet = (pct) => { const v = Math.min(90, Math.max(20, Math.round(pct))); cvbSet('imgRatio')(String(v)); cvbHist(); if (_irField) _irField.value = `${v}:${100 - v}`; };
  _irField?.addEventListener('change', () => {
    const m = _irField.value.trim().match(/^(\d+(?:\.\d+)?)\s*(?::\s*(\d+(?:\.\d+)?)|%?)$/);
    const a = m ? +m[1] : NaN, b = m && m[2] != null ? +m[2] : NaN;
    const pct = !m ? NaN : m[2] == null ? a : (a + b > 0 ? a / (a + b) * 100 : NaN);
    if (Number.isFinite(pct)) _irSet(pct);
    else { const cur = parseInt(block.dataset.imgRatio) || 76; _irField.value = `${cur}:${100 - cur}`; }   // 못 읽는 글 = 지금 값으로 되돌림
  });
  document.getElementById('cvb-img-ratio-reset')?.addEventListener('click', () => _irSet(50));

  // ── 모서리 ───────────────────────────────────────────────────────────────────
  wireAppearanceSection({ radius: { numberId: 'cvb-radius-number', corners: { read: () => readCorners(block.dataset, 'radius', block.dataset.radius), apply: (a) => { const w = readCorners(block.dataset, 'radius'); writeCorners(block.dataset, 'radius', a); if (cornersRedraw(w, a)) window.renderCanvas(block); } }, max: 60, apply: (v) => { block.dataset.radius = v; window.renderCanvas(block); } },
    op: { numberId: 'cvb-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit: () => window.pushHistory?.() } });   // 126 B3 — Opacity 칸(comparison A4 와 같은 계약 · 키 data-opacity · 100 = 키 없음)   // 표준 Appearance A2(슬라이더 걷음 · 이미지 모양 줄은 위 슬롯 그대로)

  // ── 아이콘 컨트롤 (이스터에그, iconMode일 때만 존재) ──────────────────────────
  if (document.getElementById('cvb-icon-size-number')) {
    wireLayoutSection({ commit: cvbHist, w: { numberId: 'cvb-icon-size-number', min: 10, max: 90, apply: cvbSet('iconScale') } });

    const icPick = document.getElementById('cvb-icon-color-pick');
    const icHex  = document.getElementById('cvb-icon-color-hex');
    const icSwatch = icPick.closest('.prop-color-swatch');
    const applyIconColor = (v, { echoHex = true } = {}) => {
      block.dataset.iconColor = v;
      window.renderCanvas(block);
      icPick.value = v;
      if (echoHex) icHex.value = _hexBox(v);
      if (icSwatch) icSwatch.style.background = v;
    };
    icPick.addEventListener('input',  () => applyIconColor(icPick.value));
    icPick.addEventListener('change', () => window.pushHistory?.());
    /* ★이 칸엔 input 도 blur 도 «없었다» — 타이핑 중 미리보기가 없고, 무효값은 영원히 칸에 남았다.
       배선을 공용 wireHexText 로 옮기면 (실시간 적용 · 무효 표시 · blur 복원)이 한꺼번에 붙는다. */
    wireHexText(icHex, {
      parse: parseHex6,
      format: formatHex6,
      getCurrent: () => block.dataset.iconColor || icPick.value || '#333333',
      onApply: (v) => applyIconColor(v, { echoHex: false }),
      onCommit: () => window.pushHistory?.(),
    });

    const ibPick = document.getElementById('cvb-iconbg-pick');
    const ibHex  = document.getElementById('cvb-iconbg-hex');
    const ibSwatch = ibPick.closest('.prop-color-swatch');
    const ibTransBtn = document.getElementById('cvb-iconbg-transparent-btn');
    const applyIconBg = v => {
      block.dataset.iconBgLast = v;
      block.dataset.iconBg = v;
      window.renderCanvas(block);
      ibPick.value = v; ibHex.value = _hexBox(v);
      if (ibSwatch) { ibSwatch.style.backgroundImage = ''; ibSwatch.style.background = v; }
    };
    ibTransBtn.addEventListener('click', () => {
      const on = !ibTransBtn.classList.contains('active');
      if (on) { block.dataset.iconBgLast = (block.dataset.iconBg && block.dataset.iconBg !== 'transparent') ? block.dataset.iconBg : (block.dataset.iconBgLast || '#eeeeee'); block.dataset.iconBg = 'transparent'; }
      else { block.dataset.iconBg = block.dataset.iconBgLast || '#eeeeee'; }
      window.renderCanvas(block);
      window.pushHistory?.();
      ibTransBtn.classList.toggle('active', on);
      setCtlOff(ibPick, on, _transWhy()); setFieldOff(ibHex, on); if (on) ibHex.title = ibPick.title; else { ibPick.removeAttribute('title'); ibHex.removeAttribute('title'); }   // #176 C5 꼴
      if (on) { ibHex.value = 'transparent'; ibSwatch.style.background = ''; ibSwatch.style.backgroundImage = 'repeating-conic-gradient(#888 0% 25%,#555 0% 50%)'; ibSwatch.style.backgroundSize = '8px 8px'; }
      else { const v = block.dataset.iconBgLast || '#eeeeee'; ibHex.value = _hexBox(v); ibPick.value = v; ibSwatch.style.backgroundImage = ''; ibSwatch.style.background = v; }
    });
    ibPick.addEventListener('input',  () => applyIconBg(ibPick.value));
    ibPick.addEventListener('change', () => window.pushHistory?.());
    /* 이 칸의 «문법»에는 `transparent` 도 들어 있다(버튼과 같은 상태를 글자로도 쓸 수 있다).
       그래서 parse 를 갈아끼운다 — 공유하는 건 배선이지 문법이 아니다. */
    wireHexText(ibHex, {
      parse: parseHex6OrTransparent,
      format: formatHex6OrTransparent,
      getCurrent: () => block.dataset.iconBg || ibPick.value || '#eeeeee',
      onApply: (v) => {
        if (v === 'transparent') {
          block.dataset.iconBg = 'transparent';
          window.renderCanvas(block);
          ibTransBtn.classList.add('active');
          if (ibSwatch) { ibSwatch.style.background = ''; ibSwatch.style.backgroundImage = 'repeating-conic-gradient(#888 0% 25%,#555 0% 50%)'; ibSwatch.style.backgroundSize = '8px 8px'; }
          return;
        }
        ibTransBtn.classList.remove('active');
        const keep = ibHex.value;
        applyIconBg(v);
        ibHex.value = keep;               // 타이핑 중인 글자를 덮어쓰지 않는다(커서가 튄다)
      },
      onCommit: () => window.pushHistory?.(),
    });
  }

  // ── 텍스트 영역 숨김 토글 (구 버튼 — label-mode-group의 'hide'로 이관됨. legacy 호환 유지) ──
  const textHideBtn     = document.getElementById('cvb-text-hide-btn');
  const textAreaControls = document.getElementById('cvb-text-area-controls');
  textHideBtn?.addEventListener('click', () => {
    const on = !textHideBtn.classList.contains('active');
    block.dataset.textHide = String(on);
    window.renderCanvas(block);
    window.pushHistory?.();
    textHideBtn.classList.toggle('active', on);
    if (textAreaControls) {
      textAreaControls.style.opacity = on ? '0.35' : '';
      textAreaControls.style.pointerEvents = on ? 'none' : '';
    }
  });

  // ── 텍스트 배경색 (일괄) ─────────────────────────────────────────────────────
  const textBgPick  = document.getElementById('cvb-textbg-pick');
  const textBgHex   = document.getElementById('cvb-textbg-hex');
  const textBgPickSwatch = textBgPick?.closest('.prop-color-swatch');
  const textBgTransBtn = document.getElementById('cvb-textbg-transparent-btn');

  const setTextBgTransparentUI = on => {
    if (!textBgPick || !textBgHex) return;   // 표준 Fill F5-2c — 칠 없음이면 색 칸이 안 그려짐
    textBgTransBtn?.classList.toggle('active', on);
    setCtlOff(textBgPick, on, _transWhy());   // #176 ⑨ C5 꼴(native disabled 0)
    setFieldOff(textBgHex, on); if (on) textBgHex.title = textBgPick.title; else { textBgPick.removeAttribute('title'); textBgHex.removeAttribute('title'); }
    if (on) {
      textBgHex.value = 'transparent';
      textBgPickSwatch.style.background = '';
      textBgPickSwatch.style.backgroundImage = 'repeating-conic-gradient(#888 0% 25%,#555 0% 50%)';
      textBgPickSwatch.style.backgroundSize = '8px 8px';
    } else {
      const v = block.dataset.textBgLast || '#f5f5f5';
      textBgHex.value = _hexBox(v);
      textBgPick.value = v;
      textBgPickSwatch.style.backgroundImage = '';
      textBgPickSwatch.style.background = v;
    }
  };

  const applyTextBg = v => {
    block.dataset.textBgLast = v;
    block.dataset.textBg = v;
    window.renderCanvas(block);
    if (textBgPick) textBgPick.value = v;
    if (textBgHex) textBgHex.value  = _hexBox(v);
    if (textBgPickSwatch) textBgPickSwatch.style.background = v;
    syncTextBgUI();
    // 단색 배경 선택 → 그라데이션 슬라이더 행 숨김 (그라데이션 상태 해제)
    if (gradOpRow)   gradOpRow.style.display   = 'none';
    if (gradStopRow) gradStopRow.style.display = 'none';
  };

  /* 표준 Fill F5-2c — 옛 «투명» 단추 몸을 한 벌로(on = 칠 없음) · −/＋ 와 (남아 있으면) 옛 단추가 같이 부른다 */
  /* 글 영역 배경이 사라질 때(− 지움 · ⑥ 표준 눈 숨김) 밝은 제목·설명 = 자동 어둡게 / 돌아올 때 = 앞 색 — 키 = 옛 titleColorLast·descColorLast 그대로(새 키 0) */
  const darkenLightText = () => {
      // 투명 활성화 — 카드 배경이 사라지므로 밝은 텍스트는 안 보임. 밝은 색이면 자동으로 어둡게 전환
      // (FIX-6) dataset 미존재 시 패널 렌더와 동일하게 effective 기본값 '#ffffff' 적용
      //          → 신규 카드(기본 흰 글자)도 투명 전환 시 어두운색으로 바뀜.
      const _effTitle = block.dataset.titleColor || '#ffffff';
      const _effDesc  = block.dataset.descColor  || '#ffffff';
      if (_cvbIsLightColor(_effTitle)) {
        block.dataset.titleColorLast = _effTitle;
        block.dataset.titleColor = '#222222';
      }
      if (_cvbIsLightColor(_effDesc)) {
        block.dataset.descColorLast = _effDesc;
        block.dataset.descColor = '#222222';
      }
  };
  const restoreText = () => {
      // 투명 해제 — 자동 전환했던 텍스트 색을 원래 흰색으로 복원
      if (block.dataset.titleColorLast) { block.dataset.titleColor = block.dataset.titleColorLast; delete block.dataset.titleColorLast; }
      if (block.dataset.descColorLast)  { block.dataset.descColor  = block.dataset.descColorLast;  delete block.dataset.descColorLast; }
  };
  const setTextBgNone = (on) => {
    if (on) {
      block.dataset.textBgLast = block.dataset.textBg || '#f5f5f5';
      block.dataset.textBg = 'transparent';
      darkenLightText();
    } else {
      block.dataset.textBg = block.dataset.textBgLast || '#f5f5f5';
      restoreText();
    }
    window.renderCanvas(block);
    window.pushHistory?.();
    setTextBgTransparentUI(on);
    // prop UI 갱신 (색상 picker swatch 동기화)
    if (block.classList.contains('selected')) window.showSimpleCardProperties?.(block);
  };
  textBgTransBtn?.addEventListener('click', () => setTextBgNone(!textBgTransBtn.classList.contains('active')));
  wireFillSection({ prefix: 'cvb-textbg-fill', adapter: { none: () => setTextBgNone(true), add: () => setTextBgNone(false),
    hide: (on) => { setFillHiddenKey(block, on); if (_f6) { if (on) darkenLightText(); else restoreText(); } window.renderCanvas(block);   /* ⑥ 지디 D20 ⓑ — 표준 꼴은 − 가 숨어 눈이 «잠시 빼기» 길 → 숨김 = 글 영역 투명이라 밝은 글자 자동 어둡게 · 되살림 = 앞 색(같은 이력 한 칸) · 끔 = 옛 길(숨김은 글자 손 0) */ window.scheduleAutoSave?.(); window.pushHistory?.(); if (_f6 && block.classList.contains('selected')) window.showSimpleCardProperties?.(block); },   /* 감사 ③ — 어둡게 바뀐 제목/설명 색 칸(Card) 맞춤 = setTextBgNone 과 같이 패널 다시 그림 */   // F6-2b 숨김 — 키 + 다시 그림(렌더러 textBg 한 줄) · commit 이 빈 함수라 이력은 여기서 한 칸 · ⛔setTextBgNone 의 글자 자동 어둡게는 안 탐(숨김은 지우기가 아님)
    commit: () => {} } });   // 이력 = 몸 안 pushHistory 한 칸

  textBgPick?.addEventListener('input',  () => applyTextBg(textBgPick.value));
  textBgPick?.addEventListener('change', () => window.pushHistory?.());
  if (textBgHex) wireHexText(textBgHex, {
    parse: parseHex6OrTransparent,
    format: formatHex6OrTransparent,
    getCurrent: () => block.dataset.textBg || textBgPick.value || '#f5f5f5',
    onApply: (v) => {
      if (v === 'transparent') { block.dataset.textBg = 'transparent'; window.renderCanvas(block); setTextBgTransparentUI(true); return; }
      const keep = textBgHex.value;
      applyTextBg(v);
      textBgHex.value = keep;
    },
    onCommit: () => window.pushHistory?.(),
  });

  // ── 제목/설명 텍스트 색상 ─────────────────────────────────────────────────────
  const bindTextColor = (pickId, hexId, datasetKey) => {
    const pick  = document.getElementById(pickId);
    const hex   = document.getElementById(hexId);
    const swatch = pick.closest('.prop-color-swatch');
    const apply = v => {
      if (datasetKey === 'descColor' && !block.querySelector('.cvb-card-desc')) return;   // 조건부 칸 가드 — 흐린 설명 색은 값 안 받음
      block.dataset[datasetKey] = v;
      // 사용자가 텍스트 색을 수동 변경하면 투명-토글-자동백업 무효화 — OFF 시 사용자 선택을 덮어쓰지 않게
      if (datasetKey === 'titleColor') delete block.dataset.titleColorLast;
      if (datasetKey === 'descColor')  delete block.dataset.descColorLast;
      window.renderCanvas(block);
      pick.value = v;
      hex.value  = _hexBox(v);
      if (swatch) swatch.style.background = v;
    };
    pick.addEventListener('input',  () => apply(pick.value));
    pick.addEventListener('change', () => window.pushHistory?.());
    wireHexText(hex, {
      parse: parseHex6,
      format: formatHex6,
      getCurrent: () => block.dataset[datasetKey] || pick.value || '#ffffff',
      onApply: (v) => { const keep = hex.value; apply(v); hex.value = keep; },
      onCommit: () => window.pushHistory?.(),
    });
  };
  bindTextColor('cvb-title-color-pick', 'cvb-title-color-hex', 'titleColor');
  /* #243 — 그림 칸 뒷배경 색(키 imgBg · 없음 = 키 없음) */
  const _imgBgSet = (v) => { if (v) block.dataset.imgBg = v; else delete block.dataset.imgBg; window.renderCanvas(block); };
  const _ibPick = document.getElementById('cvb-imgbg-color');
  _ibPick?.addEventListener('input', () => { _imgBgSet(_ibPick.value); const sw = _ibPick.closest('.prop-color-swatch'); sw?.classList.remove('swatch-none'); if (sw) sw.style.background = _ibPick.value; });
  _ibPick?.addEventListener('change', () => { showSimpleCardProperties(block); window.pushHistory?.(); });   // PA-1 — 다시 그림 먼저 · 이력 나중
  document.getElementById('cvb-imgbg-clear')?.addEventListener('click', () => { _imgBgSet(''); showSimpleCardProperties(block); window.pushHistory?.(); });
  bindTextColor('cvb-desc-color-pick',  'cvb-desc-color-hex',  'descColor');

  // ── 제목 크기 ────────────────────────────────────────────────────────────────
  const titleNumber = document.getElementById('cvb-title-number');
  const applyTitleSize = v => {
    v = Math.min(80, Math.max(12, v));
    block.dataset.titleSize = v;
    window.renderCanvas(block);
    titleNumber.value = v;
  };
  titleNumber.addEventListener('change', () => { applyTitleSize(parseInt(titleNumber.value)); window.pushHistory?.(); });   // C7 13320 — 슬라이더 걷음(숫자칸 · 키 titleSize 무변)
  /* #206 — 제목 글꼴·굵기(표준 Typography 절 공용 부품 · 카드 전용 키 cvbTitleFont·cvbTitleWeight) · 글꼴 고르개가 pushHistory 를 한다(push-after)
     늦은 import — cvb-card-inline 유닛 하네스가 이 파일의 상대 import 를 줄마다 더블로 갈아 끼운다(정적 import 를 더하면 그 파일 통째 빨강)
     트리거를 지금 잡아 둔다 — import 가 풀릴 때 패널이 다시 그려졌거나 다른 패널이면 붙지 않는다(옛 트리거 = TypeError · 새 트리거에 두 번 = 열자마자 닫힘) */
  const _titleFontTrig = document.getElementById('cvb-title-font-trigger');
  import('./_font-picker.js').then(({ wireFontPicker }) => { if (!_titleFontTrig?.isConnected) return;
    wireFontPicker({ root: _titleFontTrig.closest('.font-picker').parentElement, p: 'cvb-title', getCurrent: () => block.dataset.cvbTitleFont || '',
      onPick: (v) => { if (v) block.dataset.cvbTitleFont = v; else delete block.dataset.cvbTitleFont; window.renderCanvas(block); } }); });
  document.getElementById('cvb-title-font-weight')?.addEventListener('change', (e) => {
    block.dataset.cvbTitleWeight = e.target.value; window.renderCanvas(block); window.pushHistory?.(); });

  // ── 설명 크기 ────────────────────────────────────────────────────────────────
  const descNumber = document.getElementById('cvb-desc-number');
  const applyDescSize = v => {
    v = Math.min(40, Math.max(10, v));
    block.dataset.descSize = v;
    window.renderCanvas(block);
    descNumber.value = v;
  };
  descNumber?.addEventListener('change', () => { applyDescSize(parseInt(descNumber.value)); window.pushHistory?.(); });   // C7 13320 — 둘째 크기 = Component Content · 슬라이더 걷음(키 descSize 무변)

  // ── 텍스트 세로위치 (px, 기존 padding 위에 가산) ─────────────────────────────
  wireLayoutSection({ w: { numberId: 'cvb-tvoffset-number', max: 100, apply: cvbSet('textVOffset') } });

  // ── 텍스트 정렬 ──────────────────────────────────────────────────────────────
  propPanel.querySelectorAll('#cvb-align-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = btn.dataset.align;
      block.dataset.textAlign = a;
      window.renderCanvas(block);
      window.pushHistory?.();
      propPanel.querySelectorAll('#cvb-align-group .prop-align-btn').forEach(b => b.classList.toggle('active', b.dataset.align === a));
    });
  });

  // ── Gap / PadX ───────────────────────────────────────────────────────────────
  wireLayoutSection({ w: { numberId: 'cvb-gap-number', max: 48, apply: cvbSet('cardGap') } });
  wireLayoutSection({ w: { numberId: 'cvb-padx-number', max: 80, apply: cvbSet('padX') } });

  // full-bleed: 섹션 좌우패딩 무시 토글. 에셋 패턴과 달리 카드는 renderCanvas가 width를 통합 처리.
  const fullBleedToggle = document.getElementById('cvb-fullbleed-toggle');
  if (fullBleedToggle) {
    fullBleedToggle.addEventListener('change', e => {
      if (e.target.checked) block.dataset.fullBleed = 'true';
      else delete block.dataset.fullBleed;
      window.renderCanvas?.(block);
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    });
  }

  // ── 카드별 항목 편집 ─────────────────────────────────────────────────────────
  const cardItemsEl = document.getElementById('cvb-card-items');

  // 텍스트 입력 (실시간, 히스토리 없음)
  cardItemsEl.addEventListener('input', e => {
    const titleInput = e.target.closest('.cvb-card-title-input');
    const descInput  = e.target.closest('.cvb-card-desc-input');
    const bgPick     = e.target.closest('.cvb-card-cell-bg');

    if (titleInput) {
      const idx = parseInt(titleInput.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) { arr[idx].title = titleInput.value; setCards(arr, true); }
    }
    if (descInput) {
      const idx = parseInt(descInput.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) { arr[idx].desc = descInput.value; setCards(arr, true); }
    }
    if (bgPick) {
      const idx = parseInt(bgPick.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        arr[idx].cellBg = bgPick.value;
        const swatch = bgPick.closest('.cvb-card-bg-swatch');
        if (swatch) swatch.style.background = bgPick.value;
        setCards(arr, true);
      }
    }

    const borderColor = e.target.closest('.cvb-card-border-color');
    if (borderColor) {
      const idx = parseInt(borderColor.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        arr[idx].borderColor = borderColor.value;
        const swatch = borderColor.closest('.cvb-card-border-swatch');
        if (swatch) swatch.style.background = borderColor.value;
        setCards(arr, true);
      }
    }

    const borderWidth = e.target.closest('.cvb-card-border-width');
    if (borderWidth) {
      const idx = parseInt(borderWidth.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        arr[idx].borderWidth = parseInt(borderWidth.value) || 0;
        setCards(arr, true);
      }
    }

    // 이미지 확대(zoom) 슬라이더 — 실시간(히스토리 없음). number 동기화.
    const zoomSlider = e.target.closest('.cvb-card-zoom');
    if (zoomSlider) {
      const idx = parseInt(zoomSlider.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        const v = Math.min(400, Math.max(100, parseInt(zoomSlider.value) || 100));
        arr[idx].imgScale = v;
        const num = cardItemsEl.querySelector(`.cvb-card-zoom-num[data-card-index="${idx}"]`);
        if (num) num.value = v;
        setCards(arr, true);
      }
    }

    // 라벨 상/하 분리 슬롯 텍스트(both 모드) — 실시간(히스토리 없음)
    const slotInput = e.target.closest('.cvb-slot-input');
    if (slotInput) {
      const idx = parseInt(slotInput.dataset.cardIndex);
      const field = slotInput.dataset.slotField;
      const arr = getCards();
      if (arr[idx] !== undefined && field) { arr[idx][field] = slotInput.value; setCards(arr, true); }
    }

    // 라벨 상/하 분리 슬롯 색 override(both 모드) — 실시간
    const slotColor = e.target.closest('.cvb-slot-color');
    if (slotColor) {
      const idx = parseInt(slotColor.dataset.cardIndex);
      const field = slotColor.dataset.slotField;
      const arr = getCards();
      if (arr[idx] !== undefined && field) {
        arr[idx][field] = slotColor.value;
        const swatch = slotColor.closest('.prop-color-swatch');
        if (swatch) swatch.style.background = slotColor.value;
        setCards(arr, true);
      }
    }
  });

  // change → pushHistory
  cardItemsEl.addEventListener('change', e => {
    // 확대 number 입력은 슬라이더와 별도 경로(input 안 탐) — 여기서 값 반영 + 히스토리
    const zoomNum = e.target.closest('.cvb-card-zoom-num');
    if (zoomNum) {
      const idx = parseInt(zoomNum.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        const v = Math.min(400, Math.max(100, parseInt(zoomNum.value) || 100));
        arr[idx].imgScale = v;
        zoomNum.value = v;
        const sl = cardItemsEl.querySelector(`.cvb-card-zoom[data-card-index="${idx}"]`);
        if (sl) sl.value = v;
        setCards(arr, true);
      }
      window.pushHistory?.();
      return;
    }
    if (e.target.closest('.cvb-card-title-input, .cvb-card-desc-input, .cvb-card-cell-bg, .cvb-card-border-color, .cvb-card-border-width, .cvb-card-zoom, .cvb-slot-input, .cvb-slot-color')) {
      window.pushHistory?.();
    }
  });

  // ② 텍스트칸 펼침/접힘 — 상태만 뒤집고 패널을 다시 그린다(빈 카드는 _cardFold 가 다시 펼친다 — 의도).
  const toggleCardText = (foldToggle, refocus) => {
    const i = parseInt(foldToggle.dataset.cardTextToggle, 10);
    discSecToggle(block, _cvbTextKey(i));
    showSimpleCardProperties(block);
    if (refocus) document.getElementById(`cvb-card-text-head-${i}`)?.focus();   // 다시 그리면 포커스가 날아간다 — 키보드로 연 사람은 그 머리에 남는다
  };
  /* 머리는 role=button·tabindex=0 — Enter/Space 도 같은 토글(평가 F7). Space 가 패널을 스크롤하지 않게 막는다. */
  cardItemsEl.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const head = e.target.closest?.('[data-card-text-toggle] > .prop-section-title');
    if (!head) return;
    e.preventDefault(); e.stopPropagation();
    toggleCardText(head.parentElement, true);
  });

  // 이미지 업로드 / 제거 버튼
  cardItemsEl.addEventListener('click', e => {
    const foldToggle = e.target.closest('[data-card-text-toggle]');
    if (foldToggle) { toggleCardText(foldToggle, false); return; }
    const imgBtn   = e.target.closest('.cvb-card-img-btn');
    const clearBtn = e.target.closest('.cvb-card-img-clear');
    const iconBtn   = e.target.closest('.cvb-card-icon-btn');
    const iconClear = e.target.closest('.cvb-card-icon-clear');

    // 이스터에그(아이콘 모드): 카드 이미지 자리에 iconify 아이콘 지정
    if (iconBtn) {
      const idx = parseInt(iconBtn.dataset.cardIndex);
      window.openIconifyModal?.((picked) => {
        const arr = getCards();
        if (arr[idx] !== undefined) {
          arr[idx].icon = { name: picked.name, svg: picked.svg };
          setCards(arr);
          showSimpleCardProperties(block);
        }
      }, { hideSize: true });   // ★E134 — 카드 아이콘 크기는 블럭 «아이콘 크기»(%)가 정한다 · 창의 px 칸은 안 쓰이므로 안 보인다
      return;
    }
    if (iconClear) {
      const idx = parseInt(iconClear.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        delete arr[idx].icon;
        setCards(arr);
        showSimpleCardProperties(block);
      }
      return;
    }

    if (imgBtn) {
      const idx = parseInt(imgBtn.dataset.cardIndex);
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async ev => {
          const src = await window.grdAssetSrcFor(block, ev.target.result); if (!src) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
          const arr = getCards();
          if (arr[idx] !== undefined) {
            arr[idx].imgSrc = src;
            setCards(arr);
            showSimpleCardProperties(block);
          }
        };
        reader.readAsDataURL(file);
      };
      input.click();
    }

    if (clearBtn) {
      const idx = parseInt(clearBtn.dataset.cardIndex);
      const arr = getCards();
      if (arr[idx] !== undefined) {
        arr[idx].imgSrc = '';
        setCards(arr);
        showSimpleCardProperties(block);
      }
    }

    const fitBtn = e.target.closest('.cvb-card-fit-btn');
    if (fitBtn) {
      const idx = parseInt(fitBtn.dataset.cardIndex);
      const fit = fitBtn.dataset.fit;
      const arr = getCards();
      if (arr[idx] !== undefined) {
        arr[idx].imgFit = fit;
        setCards(arr);
        window.renderCanvas(block);
        window.pushHistory?.();
        // 버튼 active 상태 즉시 갱신
        cardItemsEl.querySelectorAll(`.cvb-card-fit-btn[data-card-index="${idx}"]`).forEach(b => {
          b.classList.toggle('active', b.dataset.fit === fit);
        });
      }
    }
  });

  /* ★1017t1d1 — 고른 카드/줄이 있으면 헤더 바로 아래에 공용 줄 절(줄바 「+ 줄 추가▾」·줄 꾸미기·Typography)을
     얹는다(laurel·비교와 같은 자리 — prop-laurel.js:414). */
  window.lnAugmentCardPanel?.(block);
  /* ★t5-16 — 캔버스 «행 경계 드래그» 거터(js/overlay-handles.js showCvbGutters). 비교 블록 패널 꼬리의 showCmpGutters 와
     같은 자리·같은 까닭(패널이 뜨는 자리마다 같이 띄운다 · 해제는 editor.js deselectAll 의 hideCvbGutters). */
  window.showCvbGutters?.(block);
}

// HTML 특수문자 이스케이프 (textarea/input value 안전 삽입)
function _escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 색이 '밝은가' 판정 — 6자리 #hex만 파싱(상대휘도 sRGB), 임계 0.6 초과면 true.
// rgba()/linear-gradient()/var()/transparent 등은 파싱 실패로 false → 자동전환 안 함(안전).
function _cvbIsLightColor(hex) {
  if (!hex) return false;
  const v = String(hex).trim().toLowerCase();
  if (v === '#fff' || v === '#ffffff') return true;
  const m = /^#([0-9a-f]{6})$/.exec(v);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 0xff) / 255;
  const g = ((n >> 8) & 0xff) / 255;
  const b = (n & 0xff) / 255;
  const lin = c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.6;
}

window.showSimpleCardProperties = showSimpleCardProperties;
