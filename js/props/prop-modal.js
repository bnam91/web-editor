/* ── Modal 블록 프로퍼티 패널 — 컨테이너(변형/크기/패딩/배경/테두리) + 텍스트 ──
   ★prop-innercard.js 의 관례를 그대로 쓴다: colorFieldHTML/wireColorField, 슬라이더+숫자 «쌍»,
     prop-block-label 풀 구조, setRpIdBadge, pushHistory()+scheduleAutoSave().
   글자 편집은 캔버스에서 더블클릭(block-drag) — 여기선 구조/스타일만 만진다. */
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A2)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { propPanel } from '../globals.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor,
         wireHexText, parseHex6, formatHex6 } from './color-picker.js';
import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokeSection, STROKE_STYLES_CSS, STROKE_POP_WHY } from './_stroke-section.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey, fillKindOfCss, setFillKindName } from './_fill-section.js';
const _gradOf = (c) => (fillKindOfCss(c) === 'solid' ? '' : c);   // grad 패널 — 그라데이션 글자면 칩·시드 · 단색이면 ''

import { hasSides, readSides, writeSides, sidesMixed } from '../stroke-look.js';
/* ★1017a5 — ★배경 크기 칸의 ★현재값·기본값은 js/frame-bg.js 가 정본(⛔사본 금지 · 그 머리말 :22). */
import { frameBgSize, pickerFitToBgSize, bgSizeToPickerFit } from '../frame-bg.js';
import { alignBtn, blockHeaderHTML, escHtml, wireRotRow, checkHTML, wireKindMenu, setFieldOff, kindSelectRowHTML } from './_helpers.js';
import { positionSectionHTML, positionHeadToolsHTML, wirePositionSection } from './_position-section.js';   // 표준 Position 절(0.9.14 73행 P1 · 첫 소비자)
import { renderPanel, sec, fieldRowHTML, unwrapSection, expandSection, compTabInScope } from './_panel-frame.js';   /* unwrapSection — _typo-section 빌더가 «절 통째»를 주므로 몸통만(U0c) */
/* ★오버레이(플로팅) — T3(현빈 섹션메모 `sec_3e0suk0` 「모달 오버레이 기능이 안 보인다」 · 2026-10-07).
   ★★진입·이탈·드래그를 ★여기서 짜지 않는다 — `js/overlay-float.js` 가 ★정본이고 ★그 파일이
     「사본을 만들면 ★그 11개(후속 P0 수정)를 ★두 번 더 만든다」고 ★막아 뒀다.
   ★모달이 ★꽂히는 자리가 ★이미 셋 맞았다(착수 전 실측):
     ★`posElOf` 가 모달을 어느 갈래에도 안 걸어 ★`return block` 으로 떨어뜨린다 ⇒ ★어댑터 수정 ★0
     ★`wireFloatToggle` 이 ★이미 매개화됐다(선례 = 텍스트 `prop-text-wireup-overlay.js` · 도형 `prop-shape.js`)
     ★제외 명부 `_isFlowAnchor` 에 ★모달이 ★없다 ⇒ 안 막힌다
   ⛔id 는 ★`mdl-float-toggle` 이다 — `_helpers.js` 가 적어 둔 그 함정(에셋이 `asset-overlay-toggle` 을
     ★못 쓴 까닭 = 이미 「이미지 위 어두운 막」 체크박스가 그 id 를 갖고 있다)을 피해 ★`-float-` 꼴로 간다.
     ★실측: `mdl-float-toggle`·`mdl-x-number`·`mdl-y-number` 셋 다 레포 안 ★0건이었다. */
import { wireFloatToggle, wireFloatPosition, posElOf, isFloat }
  from '../overlay-float.js';
import { buildTypographySectionHtml, buildFillSectionHtml } from './_typo-section.js';
import { wireFontPicker } from './_font-picker.js';
import { wireColorVarChips, parseColorVarName } from './color-var-chips.js';
/* ★min/max 는 «리터럴로 쓰지 않는다» — modal-block.js 의 MODAL_LIMITS 한 표에서 온다.
   패널과 오버레이 핸들이 같은 표를 봐야 클램프가 갈라지지 않는다. */
/* ★그림자 단계도 «리터럴 금지» — MODAL_DROP_SHADOWS 한 표에서 온다.
   패널이 자기 배열을 갖는 순간, 표에 단계를 하나 더해도 패널이 안 따라온다. */
import { applyModalVariant, _effDefault, MODAL_DEFAULTS, MODAL_LIMITS, clampModal, setModalSizeMode,
         MODAL_DROP_SHADOWS, MODAL_DECO_TAILS, MODAL_DECO_TAPES } from '../blocks/modal-block.js';
/* ★프로필(1017t1l2) — 값·경계·착지점은 전부 modal-block.js 한 표에서 온다.
     ⛔패널이 제 식(×1.6)·제 경계(24~400)를 갖는 순간 화면과 캔버스가 갈라진다.
   ★★줄을 «따로» 놨다 — 위 줄에 붙이면 tests/unit/modal-shadow.test.mjs S-4 가 발갬다.
     그 검사는 「MODAL_DROP_SHADOWS 와 from '../blocks/modal-block.js' 가 ★200자 이내」로
     «한 표에서 벌려 연다»를 재는다(실제로 발개졌다 · 2026-10-19). ⛔다시 붙이지 마라. */
import { MODAL_PROFILE_SIDES, MODAL_PROFILE_SIZE_LIMIT,
         modalProfileSize, modalProfileSide, modalProfileKind, setModalProfile } from '../blocks/modal-block.js';
/* ★rp119(RP-MODAL-HIGHLIGHT-SELECTION-01) — 저장 선택(패널로 가도 든다 · _text-selection RETAIN .modal-block)을 «읽는다»:
     크기·H = 고른 글자만(span · dataset.<slot>Html) · 슬롯 전체 칸 = 선택 칠을 버린다(보이는 선택 ≠ 먹는 자리 0 · AUDIT R2) */
import { getSavedTextSelection, withTextSelection, applyStyleToRange, clearTextSelection, discardTextSelection } from './_text-selection.js';
import { sanitizeRichTextHtml, richTextHasFormatting } from '../util/sanitize-rich-text.js';
import { MODAL_SLOT_KEYS, MODAL_RICH_TEXT_OPTS } from '../blocks/modal-block.js';
import { layoutSizeRowHTML, layoutPadSlotHTML, layoutGapSlotHTML, layoutSlotNumberHTML, wireLayoutSection, ratioLockOn, setRatioLock, LAY_FULLW_WHY, LAY_SIZING } from './_layout-section.js';   // 표준 Layout L2·L3·L4
import { effectRowHTML } from './_effects-section.js';   // 표준 Effects 줄(0.9.14 224)
import { fxAddOffHTML } from '../effects-registry.js';   // RPQA-G3 245 — Effects 머리 = 막힌 «효과 추가»(까닭 title · zoom·cert 꼴)
const _fr = (en, ko) => (window.dstdApply?.FAMILY?.frame ? en : ko);   // 우측패널 프레임 몫 영어(켬 = 영어 · 끔 = 옛 한글 그대로 · 부를 때마다 고름 · 미카사 261230 · 표 rp-frame-en-table-mikasa · 낱말 대성 9180b141)
const L = MODAL_LIMITS;

/* 스와치·hex 칸에 «보여 줄» 색.
   ⚠️dataset.textColor 는 hex 만 담는 게 아니다 — 컬러변수 칩은 `var(--color-x, #hex)` 를,
     alpha 조절은 `rgba(...)` 를 넣는다. 그 raw 를 hex 칸에 그대로 꽂으면
     「VAR(--COLOR…」가 글자로 뜨고 <input type="color"> 는 값을 못 읽어 «검정»으로 죽는다(실측).
   ⇒ 텍스트 패널과 같은 규칙: 보여 주는 것은 «풀린 hex» 다(변수의 폴백 hex = 그 변수의 현재 색).
     칩의 active 표시는 raw dataset 을 따로 보므로 바인딩 정보는 안 잃는다. */
function _swatchHex(v) {
  const s = String(v || '').trim();
  const m6 = s.match(/#([0-9a-fA-F]{6})\b/);
  if (m6) return '#' + m6[1].toLowerCase();
  const m3 = s.match(/#([0-9a-fA-F]{3})\b/);
  if (m3) return '#' + m3[1].toLowerCase().split('').map((ch) => ch + ch).join('');
  const rgb = s.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const p = rgb[1].split(',').map((x) => parseInt(x, 10));
    const to = (n) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
    return '#' + to(p[0]) + to(p[1]) + to(p[2]);
  }
  return MODAL_DEFAULTS.textColor;
}

const _MDL_VARIANT_LABELS = {
  'plain': 'Default box', 'titled': 'Title + Body', 'icon': 'Icon + Text',   // #364 — 8910 38 영어(지디 ⓐ)
  'icon-stack': 'Icon stack', 'grid-2': '2-column grid', 'dashed': 'Dashed stroke',
};

/* rp119 — 형광펜 켜짐 = 어느 슬롯 HTML 에 span.tb-hl 이 있다(옛 dataset.highlight 는 렌더가 이관해 지운다) */
function _mdlHlOn(block) {
  return Object.values(MODAL_SLOT_KEYS).some((K) => /class="tb-hl"/.test(block.dataset[K.html] || '')) || block.dataset.highlight === '1';
}
/* rp119 — 범위를 span.tb-hl 로(텍스트블럭 _hlWrap 과 같은 꼴 · 반쯤 걸친 범위는 꺼내 다시 넣는다) */
function _hlWrap(range) {
  const sp = document.createElement('span');
  sp.className = 'tb-hl';
  try { range.surroundContents(sp); } catch (_) { sp.appendChild(range.extractContents()); range.insertNode(sp); }
  return sp;
}

export function showModalProperties(block) {
  const v = block.dataset.variant || 'plain';
  // ★폴백은 «그 변형의 유효 기본값»이어야 한다 — MODAL_VARIANT_IDENTITY 와 같은 표를 본다.
  //   dataset 키가 없는 블록(손수 만든/가져온)에서 캔버스는 2px dashed 인데 패널만 0/solid 로
  //   보이던 «화면이 거짓말하는» 자리를 없앤다. renderModalBlock 의 폴백과 같은 값을 쓴다.
  const bg = block.dataset.bg || _effDefault(v, 'bg');
  const textColor = block.dataset.textColor || '#1c1c1e';
  const borderColor = block.dataset.borderColor || '#c3c3ca';
  /* ★1017a5 — 배경이미지. ★꼴은 프레임 패널(prop-frame.js:455~) ★그대로 · id 접두만 `mdl-`(실측 3벌의 관례).
     ★「직접 조절」 select 함정도 같다 — px 쌍을 안 넣으면 select 가 Cover 로 거짓말한다. */
  const hasBgImg = !!block.dataset.bgImg;
  const _bgSizeNow = frameBgSize(block);
  const _bgSizeCustom = /px/.test(_bgSizeNow);
  // ⛔리터럴 금지 — 폴백은 modal-block.js 의 표에서 온다(같은 수가 두 벌이 되는 자리였다).
  const iconColor = block.dataset.iconColor || MODAL_DEFAULTS.iconColor;
  const _i = (k, d) => { const n = parseInt(block.dataset[k]); return Number.isFinite(n) ? n : d; };
  // ★표 밖의 값(손수 넣은 dataset.radius=75 같은 것)을 «패널만» 다르게 보여 주지 않는다 —
  //   renderModalBlock 도 같은 clampModal 로 자른다. 셋이 갈라지던 자리다.
  const radius = clampModal(_i('radius', L.radius.min), L.radius);
  const padX = _i('padX', 20), padY = _i('padY', 18);
  const borderW = _i('borderW', _effDefault(v, 'borderW'));
  const borderStyle = block.dataset.borderStyle || _effDefault(v, 'borderStyle');
  const wMode = block.dataset.wMode === 'fixed' ? 'fixed' : 'full';
  const hMode = block.dataset.hMode === 'fixed' ? 'fixed' : 'auto';
  const width = _i('width', 400), height = _i('height', 120);
  const align = block.dataset.align || 'left';
  /* ★그림자 — 표 밖의 값(손으로 고친 저장본)은 «없음»으로 착지시킨다.
     renderModalBlock 의 _dropShadow 와 «같은 착지점»이어야 한다 — 여기만 다르면
     캔버스엔 그림자가 없는데 패널만 「강하게」가 켜져 보이는 «화면이 거짓말하는» 자리가 생긴다. */
  const dropShadow = MODAL_DROP_SHADOWS.includes(block.dataset.dropShadow)
    ? block.dataset.dropShadow : MODAL_DEFAULTS.dropShadow;
  /* 장식 — 표 밖의 값은 «없음»으로(그리는 쪽 _decoHtml 과 같은 착지점). */
  const decoTail = MODAL_DECO_TAILS.includes(block.dataset.decoTail) ? block.dataset.decoTail : 'none';
  const decoTape = MODAL_DECO_TAPES.includes(block.dataset.decoTape) ? block.dataset.decoTape : 'none';
  const fontSize = _i('fontSize', MODAL_DEFAULTS.fontSize);
  const gap = _i('gap', 14);
  // ★타이포 — 텍스트 패널과 «같은 절»을 쓴다(_typo-section.js). dataset 이 진실이다.
  const fontFamily = block.dataset.fontFamily || '';
  const fontWeight = block.dataset.fontWeight || '';
  const _f = (k, d) => { const n = parseFloat(block.dataset[k]); return Number.isFinite(n) ? n : d; };
  const lineHeight = _f('lineHeight', MODAL_DEFAULTS.lineHeight);
  const letterSpacing = _f('letterSpacing', 0);
  const on = (k) => block.dataset[k] === '1';

  /* ★떠 있나 — ★공용 판정(`isFloat`)을 쓴다. ⛔`dataset.overlayBlock` 을 여기서 다시 읽지 않는다. */
  const _mdlPosEl   = posElOf(block);
  const _mdlIsFloat = !!(_mdlPosEl && isFloat(_mdlPosEl));
  /* ★X/Y 줄도 ★공용 조립기다 — 떠 있지 않으면 ★빈 문자열을 돌려준다(그 함수가 스스로 가른다). */
  const isIcon = (v === 'icon' || v === 'icon-stack');
  const isGrid = (v === 'grid-2');
  const isRaster = block.dataset.raster === '1';
  /* ★프로필(1017t1l2) — «지금 값»은 전부 modal-block.js 의 창구에서 읽는다(그리는 자와 같은 착지점).
     isPlainish = 그리는 자리가 있는 변형만 — modal-block.js 의 plain · dashed 갈래와 ★같은 집합이어야 한다. */
  const isPlainish = !isIcon && !isGrid && v !== 'titled';
  const pfKind = modalProfileKind(block);
  const pfSide = modalProfileSide(block);
  const pfSize = modalProfileSize(block);

  /* ★M1 「프레임화 하기」(2026-10-04) → ★117(시안 22): 형태 드롭다운 «구조» 칸에서 머리 이름 메뉴 «Frame» 으로 옮김 · 확인창 없음 — ⌘Z 한 번(js/blocks/modal-frameify.js) · 가로 형태(icon·grid-2)면 항목 없음 */
  const _fz = window.canFrameifyModal?.(block) || { ok: false, reason: '' };
  /* ★U3(right-panel-unify) — 절은 틀(_panel-frame.js)에 등록. 플로팅 토글·회전 = Position · 모서리 = Appearance(Q2) ·
     배경·배경이미지·아이콘색·글자색 = Fill 한 절 · 그림자·장식 = Effects 한 절 · 아이콘·프로필 = Content. 절 «안» 마크업·id 는 옛 그대로. */
  const _typo = unwrapSection(buildTypographySectionHtml({
      p: 'mdl-typo',
      font: fontFamily, weight: fontWeight, size: fontSize,
      isBold: on('bold'), isItalic: on('italic'), isStrike: on('strike'), isHighlight: _mdlHlOn(block),   // rp119 — 형광펜 = 슬롯 HTML 의 span.tb-hl
      lh: lineHeight, ls: letterSpacing,
      sizeMin: 10, sizeMax: 60,
    }));
  const _fill = unwrapSection(buildFillSectionHtml({ p: 'mdl-typo', colorHex: _swatchHex(textColor), alpha: parseAlphaFromColor(textColor) }));
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {};   // ⑥ F6-d — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 부위 색 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1.5" y="2" width="9" height="8" rx="1.5"/><path d="M3.5 7.5 H8.5 M3.5 5 H6.5"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Modal',
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
      /* ★117 — 「프레임화 하기」 = 머리 이름 메뉴 «Frame»(옛 형태 드롭다운 「구조」 칸 · 시안 22) · 못 하는 형태(가로 icon·grid-2)면 항목 없음(FigCraft :556 · 까닭 툴팁도 같이 걷힘) */
      kinds: _fz.ok ? [{ k: 'modal', label: 'Modal', on: true }, { k: 'frame', label: 'Frame' }] : undefined,
    }),
    sections: [
      sec('kind', `
${kindSelectRowHTML({ selectId: 'mdl-variant', label: 'Variant', options: Object.entries(_MDL_VARIANT_LABELS), value: v })}   <!-- #364 공용 kind 줄 -->
`),
      sec('content', (isIcon ? `
      <div class="prop-row">
        <span class="prop-label">${_fr('Icon', '아이콘')}</span>
        <button class="prop-btn-full" id="mdl-icon-pick" style="flex:1">${_fr('Choose icon', '아이콘 고르기')}</button>
      </div>
      <!-- ⑶⑷ 이미지 파일·SVG 프리셋은 «아이콘블럭의 그 패널»을 그대로 연다(아래 showModalIconProperties). -->
      <div class="prop-row">
        <span class="prop-label"></span>
        <button class="prop-btn-full" id="mdl-icon-more" style="flex:1">${_fr('Image file · SVG preset …', '이미지 파일 · SVG 프리셋 …')}</button>
      </div>
      ${layoutSlotNumberHTML({ id: 'mdl-isize-number', label: _fr('Icon size', '크기'), value: _i('iconSize', 24), min: 12, max: 96, step: 2 })}<!-- 표준 블럭 슬롯 숫자(std128-w7 · 슬라이더 걷음 · id·dataset.iconSize·범위 무변) -->
` : '') + (isPlainish ? `
    <!-- 프로필(1017t1l2 · 현빈 1018t1-l2a/b/c) — 장식 절과 같은 꼴·같은 하네스.
         버즈 낱개는 진짜 모달이라 ★여기가 «낱개마다» 고치는 자리다(묶음 전체는 프레임 패널의 Buzz 절).
         ⚠plain · dashed 에서만 뜨게 했다 — 그리는 자리가 그 갈래 하나라(modal-block.js), 다른 변형에서
           칸만 보이면 «화면이 거짓말하는» 자리가 된다(이 파일 그림자·표 밖 값 주석의 그 까닭).
         ★없는 칸 — 꼴(원형/네모/둥근네모)과 이모지 크기 갈래는 ★현빈 미결이라 안 놓았다(⛔지어내지 말 것 · 근거는 modal-block.js 프로필 머리말 ②). -->
      <span class="prop-field-label">Profile</span>
      <button class="prop-action-btn secondary" id="mdl-pf-img-btn">${_fr('Choose image', '이미지 선택')}</button>
      <input type="file" id="mdl-pf-img-input" accept="image/*" style="display:none">
      <div class="prop-row">
        <span class="prop-label">${_fr('Emoji', '이모지')}</span>
        <input type="text" class="prop-input" id="mdl-pf-emoji" maxlength="8" style="flex:1;min-width:0"
               value="${escHtml(block.dataset.profileEmoji || '')}" placeholder="${_fr('e.g. 😊', '예: 😊')}" aria-label="${_fr('Emoji', '이모지')}">
      </div>
      ${pfKind ? `
      <div class="prop-row">
        <span class="prop-label">${_fr('Side', '자리')}</span>
        <div class="prop-align-group" id="mdl-pf-side-group" role="group" aria-label="${_fr('Profile side', '프로필 자리')}">
          ${MODAL_PROFILE_SIDES.map((sd) => `<button class="prop-align-btn${sd === pfSide ? ' active' : ''}" data-pside="${sd}">${sd === 'left' ? _fr('Left', '왼쪽') : _fr('Right', '오른쪽')}</button>`).join('')}
        </div>
      </div><!-- 라벨 + 값 한 줄(prop-row · std128-w7 · 검사 1) -->
      <!-- data-own=content: 프로필 «사진» 크기 — 블록 크기(Size)가 아니라 프로필(Content)의 속성 -->
      <div data-own="content" title="${_fr('Moves separately from the body text', '본문 글자와 따로 움직인다(현빈 l2c 「프로필 크기만 키울 수 있도록」)')}">${layoutSlotNumberHTML({ id: 'mdl-pf-size-number', label: _fr('Profile size', '크기'), value: pfSize, min: MODAL_PROFILE_SIZE_LIMIT.min, max: MODAL_PROFILE_SIZE_LIMIT.max, step: MODAL_PROFILE_SIZE_LIMIT.step })}</div>
      <div class="prop-row" title="${_fr('Keeps the card height — a larger profile spills over the top and bottom', '켜면 카드 높이를 안 늘린다 — 커지면 배경 위아래로 넘쳐 걸친다(현빈 l2c)')}">
        ${checkHTML({ id: 'mdl-pf-overlay', label: _fr('Overlay', '오버레이'), checked: block.dataset.profileOverlay === '1' })}
      </div>
      <button class="prop-action-btn danger" id="mdl-pf-clear" style="margin-top:4px;">${_fr('Remove profile', '프로필 제거')}</button>` : ''}
` : '')),
      /* ★표준 Position 절(0.9.14 73행 · 현빈 261124) — 머리 [슬라이드 모드][IAL] · 흐름이면 정렬 6·X/Y disabled(6-2) · 떠 있으면 S1-4 그대로 · 회전 = 옛 rotRowHTML(+ 슬라이드 모드 슬라이더) · id·키 무변 */
      sec('position', positionSectionHTML({ prefix: 'mdl', flowAlign6: compTabInScope(block), posEl: _mdlPosEl, rot: { p: 'mdl', numberId: 'mdl-rot-number', value: parseInt(block.dataset.rotation || '0'), flipH: block.dataset.flipH === '1', flipV: block.dataset.flipV === '1' } }),
        { headTools: positionHeadToolsHTML({ prefix: 'mdl', ialId: 'mdl-float-toggle', ialOn: _mdlIsFloat }) }),
      /* ★표준 Layout L2·L4(현빈 261124 L-2 19:22 · 시안 #mkp-layoutstd ①-b) — W/H 줄 + 모드 드롭다운(옛 세그먼트 data-wm/data-hm 의 «이미 있는 모드»만: 너비 풀폭/고정 · 높이 자동/최소)
         · 숫자 칸 id·범위·dataset.width/height/wMode/hMode 무변 · 풀폭 = 사슬 막힘(LAY_FULLW_WHY) · 높이 자동 = H 칸 막힘 «자동» · 비율 사슬 기본 끔 */
      sec('size', layoutSizeRowHTML({ prefix: 'mdl', chain: { on: ratioLockOn(block, false), blocked: wMode === 'fixed' ? null : LAY_FULLW_WHY },
        w: { id: 'mdl-w-number', value: width, min: L.width.min, max: L.width.max },
        h: { id: 'mdl-h-number', value: height, min: L.height.min, max: L.height.max, auto: hMode !== 'fixed' },
        mode: { w: { id: 'mdl-wm', value: wMode, options: [['full', ...LAY_SIZING.fill], ['fixed', ...LAY_SIZING.fixed]] }, h: { id: 'mdl-hm', value: hMode, options: [['auto', ...LAY_SIZING.hug], ['fixed', ...LAY_SIZING.minH]] } } })),
      /* G1 «빈 머리 절: layout»(지디 (가) · 헤드리스 눈 = 높이 0 · 머리 없음) — C8 A 7b941e264(13077 · layout_v1.29)가 글 정렬을 Typography 로 옮긴 뒤 비 grid 모달 Layout 몸 = 주석뿐 → grid-2 만 절을 낸다(빈 몸 = 틀이 절 안 그림 _panel-frame.js:68 · grid 바이트 그대로) */
      sec('layout', isGrid ? `
      ${layoutGapSlotHTML({ id: 'mdl-gap-number', value: gap, max: 40 })}   <!-- 표준 Layout L3 간격 슬롯(«칸 간격» · 슬라이더 걷음 · id·키·범위 무변) -->
` : ''),
      sec('padding', layoutPadSlotHTML({ xId: 'mdl-padx-number', yId: 'mdl-pady-number', x: padX, y: padY, max: 80 })),   // 표준 Layout L3 패딩 슬롯(슬라이더 걷음 · id·dataset.padX/padY·범위 무변)
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'mdl', std366: _f6, op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: { numberId: 'mdl-radius-number', corners: readCorners(block.dataset, 'radius', block.dataset.radius), value: radius, min: L.radius.min, max: L.radius.max } })}   <!-- ★표준 Appearance A2(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·dataset.radius·범위 무변 -->
`, { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'mdl' }) }),
      sec('typography', _typo.body + `
      <div data-own="typography"><span class="prop-field-label">Color</span>${_fill.body}</div>
      <span class="prop-field-label">Text alignment</span>   <!-- ★C8 A(layout_v1.29 · 현빈 13077 · 12601 R8) — Layout 에서 Typography 끝으로 · id·data-al·배선 무변 -->
      <div class="prop-align-group" id="mdl-text-align-group">
          ${alignBtn('text', 'left',   { label: _fr('Align left', '왼쪽 정렬'),   title: _fr('Align left', '왼쪽 정렬'),   active: align === 'left',   attrs: { 'data-al': 'left' } })}
          ${alignBtn('text', 'center', { label: _fr('Align center', '가운데 정렬'), title: _fr('Align center', '가운데 정렬'), active: align === 'center', attrs: { 'data-al': 'center' } })}
          ${alignBtn('text', 'right',  { label: _fr('Align right', '오른쪽 정렬'), title: _fr('Align right', '오른쪽 정렬'), active: align === 'right',  attrs: { 'data-al': 'right' } })}
      </div><!-- 텍스트 Layout 꼴(.prop-field-label «Alignment» + .prop-align-group · 에셋 Position 과 같은 줄 · std128-w7) -->`, _fd),   // A1(지디 261128 · g3#19) — 글자색(+VAR 칩) = Typography · Fill = 배경·아이콘색만 · id·키 무변(mdl-typo-color · textColor)
      sec('fill', `
      ${fillSectionHTML({ prefix: 'mdl-fill', std: _f6, hiddenWhy: '', hidden: fillHiddenOf(block), on: bg !== 'transparent', kind: fillKindOfCss(_gradOf(bg)), colorHtml: colorFieldHTML({ idPrefix: 'mdl-bg', hex: _gradOf(bg) ? '#f6f7f9' : bg, alpha: parseAlphaFromColor(bg), gradientCss: _gradOf(bg) }) })}
      <div class="ui-fill-slot" data-slot="below" data-slot-kind="bg-image">${fieldRowHTML(_fr('Image', '이미지'), `<button class="prop-action-btn secondary" id="mdl-bg-img-btn" style="flex:1">${_fr('Choose image', '이미지 선택')}</button>`)}
      <input type="file" id="mdl-bg-img-input" accept="image/*" style="display:none">
      ${hasBgImg ? `
        <div class="prop-row">
          <span class="prop-label">${_fr('Size', '사이즈')}</span>
          <select class="prop-select" id="mdl-bg-size">
            <option value="cover"   ${_bgSizeNow === 'cover'   ? 'selected' : ''}>Cover</option>
            <option value="contain" ${_bgSizeNow === 'contain' ? 'selected' : ''}>Contain</option>
            <option value="auto"    ${_bgSizeNow === 'auto'    ? 'selected' : ''}>Auto</option>
            ${_bgSizeCustom ? `<option value="${_bgSizeNow}" selected>${_fr('Custom', '직접 조절')}</option>` : ''}
          </select>
        </div>
        ${fieldRowHTML(_fr('Position', '위치'), `<button class="prop-action-btn secondary" id="mdl-bg-pos-btn" style="flex:1">${block._secBgEditing ? _fr('Done editing', '배경이미지 편집 완료') : _fr('Edit background image', '배경이미지 편집')}</button>`)}
        <button class="prop-action-btn danger" id="mdl-bg-img-clear" style="margin-top:4px;">${_fr('Remove image', '이미지 제거')}</button>
      ` : ''}</div>
` + (isIcon ? `
      <div class="prop-row">
        <span class="prop-label">${_fr('Icon color', '아이콘색')}</span>
        ${isRaster
          ? `<span class="prop-label" style="opacity:.55" title="${_fr("Image color can't be changed", '이미지는 색 변경 불가')}" aria-label="${_fr("Image color can't be changed", '이미지는 색 변경 불가')}">—</span>`
          : colorFieldHTML({ idPrefix: 'mdl-ic', hex: iconColor, alpha: parseAlphaFromColor(iconColor) })}
      </div>
` : ''), { headTools: fillHeadToolsHTML({ prefix: 'mdl-fill', std: _f6, on: bg !== 'transparent' }) }),   // 표준 Fill F2 — 배경 = 표준 줄 · 아이콘색 = 부위 색(그대로) · 글자색 = Typography(A1)
      /* ★표준 Stroke 절 부품(현빈 261123 GO · 8910 strokestd2) — 머리 ＋/−(없음 = borderW 0 명시 · 키 없는 옛 저장본은 변형 기본 그대로 · §4c 없음 열) · 옛 «스타일» 단추 묶음 = line-style 슬롯(단계 3 팝오버로)
         위치 = 칸만 막힘: 모달 테두리는 CSS border(box-sizing:border-box) = 안쪽 · 옛 id(mdl-bw-number · mdl-bc · [data-bs]) 지킴 */
      sec('stroke', strokeSectionHTML({ prefix: 'mdl-stroke', color: borderColor, alpha: parseAlphaFromColor(borderColor), width: borderW, maxWidth: 12, align: 'inside', canAlign: false,
        alignWhy: _fr('Position (inside · center · outside) — coming soon · inside for now', '위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 안쪽'), on: borderW > 0, widthId: 'mdl-bw-number', colorId: 'mdl-bc', bodyId: 'mdl-stroke-body',
        pop: { styles: STROKE_STYLES_CSS, style: borderStyle || 'solid', styleId: 'mdl-border-style', why: STROKE_POP_WHY.css },
        sides: { w: hasSides(block.dataset) ? readSides(block.dataset, borderW) : null, std: borderW, open: hasSides(block.dataset), mixed: sidesMixed(block.dataset, borderW) } }),   // 단계 4-2 □ 면별   // 단계 3-1: 옛 «스타일» 단추 셋([data-bs] 실선·점선·점) → ⫶ 팝오버 «스타일» select(값 그대로)
        { ..._fd   /* F6-d 197·196 — 현빈 13540 ⑨ 절 늘 펼침 · ＋ 숨김 = 굵기 0 끔 */, headTools: strokeHeadToolsHTML({ prefix: 'mdl-stroke', on: borderW > 0, fold: _f6 }) }),
      sec('effects', `
    <!-- ★그림자 — 현빈 발주 2026-09-09. 줌블럭의 「도형 그림자」와 «같은 하네스»다:
           prop-align-group + prop-align-btn[data-val] 세 개, 어휘도 없음/부드럽게/강하게 그대로
           (선례 js/props/prop-zoom.js:227-233). ⛔새 컨트롤 종류를 발명하지 않는다.
         ⚠️줌에는 절 제목에 「(줌 이펙트와 별개)」가 붙는다 — 거기엔 광원(dataset.shadow)이라는
           «다른 그림자»가 이미 있어 가르는 말이 필요했기 때문이다. 모달에는 그 말이 없어
           (실측: modal-block.js·prop-modal.js 에 shadow/box-shadow 0건) 제목이 짧다.
         ⛔안내문 행을 두지 마라 — prop-label 은 폭 ~56px 라 문장이 잘린다(prop-zoom.js 실측 주석). -->
      ${effectRowHTML({ id: 'mdl-fx-shadow', label: 'Shadow', body: `
      <div class="prop-row">
        <div class="prop-align-group" id="mdl-drop-group">
          <button class="prop-align-btn${dropShadow === 'none'   ? ' active' : ''}" data-val="none">None</button>
          <button class="prop-align-btn${dropShadow === 'soft'   ? ' active' : ''}" data-val="soft">Soft</button>
          <button class="prop-align-btn${dropShadow === 'strong' ? ' active' : ''}" data-val="strong">Strong</button>
        </div>
      </div>` })}
    <!-- 장식(1012t1Z5) — 꼬리 · 테이프. 모달의 옵션이다(버즈 묶음 안팎 같다). 그리는 것은 renderModalBlock.
         단추 묶음은 절 «직속»이고 라벨은 윗줄(.prop-field-label) — 넷이 한 줄에 들어가야 한다.
         단추 속성은 data-tail / data-tape 다(이 파일의 data-val 은 그림자 3단의 것이다). -->
      ${effectRowHTML({ id: 'mdl-fx-deco', label: 'Decoration', body: `
      <span class="prop-field-label">${_fr('Tail', '꼬리')}</span>
      <div class="prop-align-group" id="mdl-deco-tail-group">
        <button class="prop-align-btn${decoTail === 'none'  ? ' active' : ''}" data-tail="none">${_fr('None', '없음')}</button>
        <button class="prop-align-btn${decoTail === 'left'  ? ' active' : ''}" data-tail="left">${_fr('Left', '왼쪽')}</button>
        <button class="prop-align-btn${decoTail === 'right' ? ' active' : ''}" data-tail="right">${_fr('Right', '오른쪽')}</button>
      </div>
      <span class="prop-field-label">${_fr('Tape', '테이프')}</span>
      <div class="prop-align-group" id="mdl-deco-tape-group">
        <button class="prop-align-btn${decoTape === 'none'   ? ' active' : ''}" data-tape="none">${_fr('None', '없음')}</button>
        <button class="prop-align-btn${decoTape === 'left'   ? ' active' : ''}" data-tape="left">${_fr('Left', '왼쪽')}</button>
        <button class="prop-align-btn${decoTape === 'center' ? ' active' : ''}" data-tape="center">${_fr('Center', '가운데')}</button>
        <button class="prop-align-btn${decoTape === 'right'  ? ' active' : ''}" data-tape="right">${_fr('Right', '오른쪽')}</button>
      </div>` })}
`, { ..._fd, headTools: fxAddOffHTML('mdl', _fr('Effects (shadow · decoration) are always on — choose in each row', '효과(그림자 · 장식)는 늘 다 있다 — 고르기는 각 줄에서')) }),
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  const rerender = () => window.renderModalBlock?.(block);
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };

  // ── 색 필드 (raw input[type=color] 금지 — 공용 컴포넌트 사용) ──
  const wireColor = (prefix, key) => {
    if (!document.getElementById(`${prefix}-color`)) return;
    wireColorField(prefix, {
      initialAlpha: parseAlphaFromColor(block.dataset[key] || ''),
      onApply: (c) => { block.dataset[key] = c; rerender(); },
      onCommit: commit,
    });
  };
  /* grad 4/5 — 배경만 그라데이션 탭(몸 background + 꼬리 data:svg 가 받는다) · 옛 wireColor 와 같은 쓰기 */
  /* 409①(지디 12455 · 38 모달) — 배경 색 칸 고르개 이미지 탭 켬 · 받는 길 = 아래 goya-cp:image → «이미지 선택» 단추와 같은 키(dataset.bgImg) · ⛔wireColorField 보다 먼저(섹션 :897 과 같은 꼴) */
  { const ci = document.getElementById('mdl-bg-color'); if (ci) { ci.dataset.cpModes = 'solid,gradient,image'; if (block.dataset.bgImg) ci.dataset.cpImageFit = bgSizeToPickerFit(frameBgSize(block)) || 'fill'; } }   // 391행 — 그림 든 모달 = 지금 맞춤 표식(#375 프레임 꼴 · 고르개 처음 값 = 지금 값)
  if (document.getElementById('mdl-bg-color')) wireColorField('mdl-bg', {
    initialAlpha: parseAlphaFromColor(block.dataset.bg || ''),
    gradientValue: _gradOf(bg),
    onApply: (c) => { block.dataset.bg = c; rerender(); setFillKindName(document.getElementById('mdl-bg-hex'), 'solid'); },
    onGradient: (css, c) => { block.dataset.bg = css; rerender(); setFillKindName(document.getElementById('mdl-bg-hex'), fillKindOfCss(css)); if (c) commit(); },
    onCommit: commit,
  });
  /* 표준 Fill F2 — 배경 «없음» = bg 'transparent'(렌더 = CSS 그대로 · Figma = 옛 길 a:0) · ＋ = 지난 색 · 없으면 그 변형 기본 */
  wireFillSection({ prefix: 'mdl-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); rerender(); window.scheduleAutoSave?.(); },   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, bg); block.dataset.bg = 'transparent'; rerender(); window.scheduleAutoSave?.(); showModalProperties(block); },
    add: () => { block.dataset.bg = fillLast.get(block.id, _effDefault(v, 'bg')); rerender(); window.scheduleAutoSave?.(); showModalProperties(block); },
    commit: () => window.pushHistory?.() } });
  /* 표준 Stroke 부품 배선 — 어댑터 = 옛 wireColor/wireNum 이 하던 쓰기 그대로(dataset.borderColor·borderW · rerender · commit) · 없음 = borderW 0 */
  wireStrokeSection({ prefix: 'mdl-stroke', alpha: parseAlphaFromColor(block.dataset.borderColor || ''), maxWidth: 12, widthId: 'mdl-bw-number', colorId: 'mdl-bc', onWidth: 2,
    adapter: { color: (c) => { block.dataset.borderColor = c; rerender(); }, width: (v) => { block.dataset.borderW = String(v); rerender(); }, commit,
      sides: { read: () => { const sd = Number(block.dataset.borderW) || 0; return hasSides(block.dataset) ? readSides(block.dataset, sd) : null; }, write: (o) => { writeSides(block.dataset, o, Number(block.dataset.borderW) || 0); rerender(); }, std: () => Number(block.dataset.borderW) || 0 } } });
  if (isIcon && !isRaster) wireColor('mdl-ic', 'iconColor');

  /* ── 배경이미지(1017a5) — ★★꼴은 prop-frame.js:833~901 을 ★본으로(발주서 design_refs).
     ★모달은 ★cssText 가 정본이라 ★두 draw 경로(프레임의 ::before/본체) 대신 ★renderModalBlock 하나만 부른다. */
  const bgImgBtn   = document.getElementById('mdl-bg-img-btn');
  const bgImgInput = document.getElementById('mdl-bg-img-input');
  const bgImgClear = document.getElementById('mdl-bg-img-clear');
  const bgSizeSel  = document.getElementById('mdl-bg-size');
  bgImgBtn?.addEventListener('click', () => bgImgInput.click());
  /* 409① — 고르개 이미지 올림 = 위 «이미지 선택»(bgImgInput change)과 같은 저장 길(src 는 고르개가 grdAssetSrcFor 로 이미 받음) · 패널은 다시 안 그림(섹션 254 와 같은 까닭) · 탭만 누름(src 없음) = 모달엔 체크 자리표시가 없어 손 0 */
  document.getElementById('mdl-bg-color')?.addEventListener('goya-cp:image', (e) => {
    const d = e.detail || {}, ci = e.currentTarget;
    const putFit = (fit) => { const f = pickerFitToBgSize(fit); block.dataset.bgSize = f.size; if (f.repeat === 'repeat') block.dataset.bgRepeat = 'repeat'; else delete block.dataset.bgRepeat; delete block.dataset.bgPos; };
    if (d.fitOnly) { if (!block.dataset.bgImg || !block.isConnected) return; const f = pickerFitToBgSize(d.fit);   // 391행 — 맞춤만(그림 그대로 · !d.src 앞 · #375 프레임 꼴) · 같은 맞춤 = 손 0
      if (f.size === frameBgSize(block) && (f.repeat === 'repeat') === (block.dataset.bgRepeat === 'repeat')) return; putFit(d.fit); rerender(); commit(); return; }
    if (!d.src) return;
    block.dataset.bgImg = d.src;
    if (d.fit) putFit(d.fit);   // 391행 — 올릴 때 고른 맞춤 읽음
    ci.dataset.cpImageFit = bgSizeToPickerFit(frameBgSize(block)) || 'fill';   // 패널 안 다시 그림 → 이 칸에 표식(같은 열림 맞춤만 바꿈이 받이에 닿게)
    rerender();
    commit();
  });
  bgImgInput?.addEventListener('change', () => {
    const file = bgImgInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => { /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
      const src = await window.grdAssetSrcFor(block, e.target.result); if (!src) return;
      block.dataset.bgImg = src;
      rerender();
      commit();
      showModalProperties(block);   /* ★사이즈 칸·제거 버튼이 새로 뜬다(prop-frame 과 같은 결) */
    };
    reader.readAsDataURL(file);
  });
  /* ★10171a5 — 「배경이미지 편집」(섹션 패널 #sec-bg-pos-btn 과 ★같은 이름·같은 토글). 본문은 섹션·프레임과 ★한 벌
     (js/image-handling.js _enterBgEditMode · 모달 숙주 칸). */
  document.getElementById('mdl-bg-pos-btn')?.addEventListener('click', () => {
    if (block._secBgEditing) window.exitModalBgEditMode?.(block);
    else                     window.enterModalBgEditMode?.(block);
  });
  bgImgClear?.addEventListener('click', () => {
    delete block.dataset.bgImg;
    delete block.dataset.bgSize;
    delete block.dataset.bgPos;
    delete block.dataset.bgRotate;   /* ★10171a5 — 회전도 그림의 일부다(남기면 그림 없는 레이어가 선다 · needsBgLayer 가 회전만 본다) */
    rerender();
    commit();
    showModalProperties(block);
  });
  bgSizeSel?.addEventListener('change', () => {
    block.dataset.bgSize = bgSizeSel.value;
    if (!/px/.test(bgSizeSel.value)) delete block.dataset.bgPos;
    rerender();
    commit();
  });

  // ── 슬라이더 + 숫자 «쌍» ──
  wireAppearanceSection({ radius: { numberId: 'mdl-radius-number', min: L.radius.min, max: L.radius.max, apply: (v) => { block.dataset.radius = String(v); rerender(); }, commit, corners: { read: () => readCorners(block.dataset, 'radius', block.dataset.radius), apply: (a) => { const w = readCorners(block.dataset, 'radius'); writeCorners(block.dataset, 'radius', a); if (cornersRedraw(w, a)) rerender(); } } },
    op: { numberId: 'mdl-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });   // 표준 Appearance A2 — 옛 wireNum('radius') 자리(슬라이더 걷음)
  /* 표준 Layout L3 — 옛 wireNum('padx'·'pady'·'gap') 자리(슬라이더 걷음) · 같은 쓰기(dataset → rerender · change = commit 한 번) */
  const _mdlKey = (key) => (v) => { block.dataset[key] = String(v); rerender(); };
  wireLayoutSection({ commit, w: { numberId: 'mdl-padx-number', max: 80, apply: _mdlKey('padX'), read: () => _i('padX', 20) }, h: { numberId: 'mdl-pady-number', max: 80, apply: _mdlKey('padY'), read: () => _i('padY', 18) } });
  if (isGrid) wireLayoutSection({ commit, w: { numberId: 'mdl-gap-number', max: 40, apply: _mdlKey('gap'), read: () => _i('gap', gap) } });
  if (isIcon) wireLayoutSection({ commit, w: { numberId: 'mdl-isize-number', min: 12, max: 96, step: 2, apply: _mdlKey('iconSize'), read: () => _i('iconSize', 24) } });   // 옛 wireNum('isize') 자리(슬라이더 걷음 · std128-w7)

  /* ── 타이포 배선 ──────────────────────────────────────────────────────────
     ★전부 «dataset 에 쓰고 rerender()» 다. ⛔슬롯(.tb-mdl-text)에 인라인으로 박지 마라 —
       renderModalBlock 이 `block.innerHTML = html` 로 슬롯을 통째로 새로 만들기 때문에
       인라인은 «첫 측정을 통과하고 조용히 죽는다»(패널의 모든 조작·변형 전환·로드마다 재렌더). */
  const setDs = (key, val) => {
    if (val === null || val === '') delete block.dataset[key];
    else block.dataset[key] = String(val);
    if (getSavedTextSelection(block)) discardTextSelection();   // rp119 — 슬롯 «전체»에 먹었다 ⇒ 고른 글자 칠을 남기지 않는다(AUDIT R2 ⓐ)
    rerender();
  };
  /* rp119 — 이 블럭 슬롯 안의 저장 선택 { range, host(슬롯) } · 안내문구 칸은 없음 */
  const _sel = () => { const s = getSavedTextSelection(block); return (s && s.host.dataset?.mdlSlot && s.host.dataset.isPlaceholder !== 'true') ? s : null; };
  /* rp119 — 슬롯 DOM(서식 span 을 두른 뒤)을 dataset.<slot>Html 로 싣는다 · 글자는 그대로(평문 무변) */
  const _commitSlotHtml = (host) => {
    const K = MODAL_SLOT_KEYS[host.dataset.mdlSlot];
    if (!K) return;
    const html = sanitizeRichTextHtml(host.innerHTML, MODAL_RICH_TEXT_OPTS);
    window.commitModalSlot?.(block, host.dataset.mdlSlot, block.dataset[K.plain] || '', richTextHasFormatting(html, MODAL_RICH_TEXT_OPTS) ? html : '');
  };

  // 폰트 — 위젯은 텍스트 패널과 «같은 벌»(_font-picker.js). 우리는 «적용»만 준다.
  wireFontPicker({
    root: propPanel,
    p: 'mdl-typo',
    getCurrent: () => block.dataset.fontFamily || '',
    onPick: (rawVal) => { setDs('fontFamily', rawVal); commit(); },
  });

  // 굵기 select
  document.getElementById('mdl-typo-font-weight')?.addEventListener('change', (e) => {
    setDs('fontWeight', e.target.value); commit();
  });

  // 크기 — ★범위는 10~60 이다(모달 쪽 값을 지킨다). 텍스트 패널의 8~800 이 아니다.
  const fsNum = document.getElementById('mdl-typo-size-number');
  fsNum?.addEventListener('change', () => {
    const x = Math.min(60, Math.max(10, parseInt(fsNum.value) || MODAL_DEFAULTS.fontSize));
    fsNum.value = x;
    if (_sel()) {   // rp119 — 고른 글자만(어노 라벨 _annotApplyToSelection 과 같은 길) · 슬롯 크기(dataset.fontSize) 무변 · 선택은 남는다(2회째도 같은 글자)
      withTextSelection((range, host) => { const sp = applyStyleToRange(range, host, 'fontSize', x + 'px'); _commitSlotHtml(host); return sp; }, { within: block });
      rerender(); commit(); return;
    }
    setDs('fontSize', x); commit();
  });

  /* B / I / S / H — ⚠️이 «패널 단추»는 슬롯 «전체»(dataset.bold/italic/strike/highlight)에만 걸린다.
     부분 서식은 따로 있다 — 캔버스 편집 ⌘B 등은 dataset.<slot>Html(textHtml 꼴)로 커밋되고 렌더가 sanitizeRichTextHtml 로 그린다(modal-block.js _textHtml).
     ⇒ 패널이 고른 글자를 안 읽는 것은 «원리» 한계가 아니라 아직 안 이은 것(AUDIT R2·R3 · 정정 rp120 O5). */
  // ★id 는 «통짜로» 적는다 — 템플릿으로 조립하면 grep 도 검사도 그 배선을 «못 본다».
  for (const [id, key] of [['mdl-typo-bold-btn', 'bold'], ['mdl-typo-italic-btn', 'italic'],
                           ['mdl-typo-strike-btn', 'strike']]) {
    const btn = document.getElementById(id);
    btn?.addEventListener('click', () => {
      const next = block.dataset[key] !== '1';
      btn.classList.toggle('active', next);
      setDs(key, next ? '1' : null); commit();
    });
  }

  /* H(형광펜) — rp119: 텍스트블럭과 같은 기전(prop-text-wireup-text-edit.js 형광펜 · span.tb-hl 글자 길이).
     고른 글자가 있으면 그 글자만 두른다 · 없으면 켜고 끄기 = 모든 슬롯 글자 전체를 두르거나 걷는다. ⛔슬롯 상자 칠(옛 dataset.highlight)로 되돌리지 마라. */
  const hlBtn = document.getElementById('mdl-typo-highlight-btn');
  hlBtn?.addEventListener('click', () => {
    const s = _sel();
    let on;
    if (s) {
      withTextSelection((range, host) => { _hlWrap(range); _commitSlotHtml(host); return null; }, { within: block });
      clearTextSelection(); on = true;
    } else {
      on = !_mdlHlOn(block);
      for (const host of block.querySelectorAll('[data-mdl-slot]')) {
        if (host.dataset.isPlaceholder === 'true' || !(host.textContent || '').trim()) continue;
        host.querySelectorAll('span.tb-hl').forEach((sp) => { sp.replaceWith(...sp.childNodes); });
        host.normalize();
        if (on) { const r = document.createRange(); r.selectNodeContents(host); _hlWrap(r); }
        _commitSlotHtml(host);
      }
    }
    delete block.dataset.highlight;
    hlBtn.classList.toggle('active', on);
    rerender(); commit();
  });

  // 줄간격 / 자간
  const lhNum = document.getElementById('mdl-typo-lh-number');
  lhNum?.addEventListener('change', () => {
    const x = Math.min(3, Math.max(1, parseFloat(lhNum.value) || MODAL_DEFAULTS.lineHeight));
    lhNum.value = x; setDs('lineHeight', x); commit();
  });
  const lsNum = document.getElementById('mdl-typo-ls-number');
  lsNum?.addEventListener('change', () => {
    const x = Math.min(40, Math.max(-10, parseFloat(lsNum.value) || 0));
    lsNum.value = x; setDs('letterSpacing', x); commit();
  });

  /* ── 글자색 (Fill 절) ──
     ⛔wireColorField 를 못 쓴다 — 그건 `<prefix>-hex` 를 보는데 이 절의 id 는
       텍스트 패널과 «같은» `<prefix>-color-hex` 다. 절을 공유한 대가로 배선은 여기서 짠다. */
  const cPick  = document.getElementById('mdl-typo-color');
  const cHex   = document.getElementById('mdl-typo-color-hex');
  const cAlpha = document.getElementById('mdl-typo-color-alpha');
  const cSwatch = cPick?.closest('.prop-color-swatch');
  // 스와치 «배경»만은 raw 로 — var() 바인딩이면 변수의 실제 색이 보여야 한다.
  if (cSwatch && textColor) cSwatch.style.background = textColor;
  let _mdlAlpha = parseAlphaFromColor(textColor);
  let _mdlLastHex = parseHex6(cHex?.value || '') || '';   // '' = 아무도 안 정했다(placeholder 갈래)
  const buildColor = () => {
    const h = (cPick.value || '#000000').replace('#', '');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    const a = Math.max(0, Math.min(1, _mdlAlpha / 100));
    return a >= 1 ? cPick.value : `rgba(${r},${g},${b},${a})`;
  };
  const applyColor = () => {
    const c = buildColor();
    if (cSwatch) cSwatch.style.background = c;
    setDs('textColor', c);
  };
  cPick?.addEventListener('input', () => {
    // alpha 0 이면 색을 바꿔도 안 보인다 — 사용자가 alpha 를 안 건드렸으면 되살린다.
    if (_mdlAlpha === 0) { _mdlAlpha = 100; if (cAlpha) cAlpha.value = '100'; }
    if (cHex) cHex.value = cPick.value.replace('#', '').toUpperCase();
    _mdlLastHex = cPick.value;              // 피커로 바꾼 색도 「마지막 유효값」이다(blur 복원 기준)
    applyColor();
  });
  cPick?.addEventListener('change', commit);
  /* 글자색 hex — 배선은 color-picker.js 의 wireHexText 한 자리(2026-09-21 픽스 라운드).
     ★여긴 blur 핸들러가 «아예 없던» 마지막 두 자리 중 하나였다(다른 하나 = prop-grid.js).
       마크업(maxlength 7)은 앞 라운드가 고쳤는데 배선만 옛 손사본으로 남아, 신고 증상
       「무효값이 말없이 무시되고 칸에 영원히 남는다」가 이 칸에 100% 그대로 있었다.
     ★빈 값은 «무효»가 아니라 「아무도 안 정했다」다 — _typo-section 의 placeholder 갈래를
       지켜야 한다(안 그러면 blur 때 역할 기본색이 칸에 «박혀» 굳는다). */
  wireHexText(cHex, {
    parse: (raw) => (String(raw ?? '').trim() === '' ? '' : parseHex6(raw)),
    format: (v) => (v ? formatHex6(v) : ''),
    getCurrent: () => _mdlLastHex,
    onApply: (v) => {
      if (!v) return;                       // 빈 칸 = 미지정 — 아무 것도 안 한다(옛 동작과 같다)
      _mdlLastHex = v;
      cPick.value = v;
      if (_mdlAlpha === 0) { _mdlAlpha = 100; if (cAlpha) cAlpha.value = '100'; }
      applyColor();
    },
    onCommit: (v) => { if (v) commit(); },
  });
  cAlpha?.addEventListener('change', () => {
    _mdlAlpha = Math.min(100, Math.max(0, parseInt(cAlpha.value) || 0));
    cAlpha.value = String(_mdlAlpha);
    applyColor(); commit();
  });

  /* 컬러 변수 칩 — 정적 hex 복사가 아니라 var(--color-<name>, #hex) «바인딩»이다.
     ★modal-block.js 의 _MDL_COLOR_RE 가 var() 를 받도록 넓혔다 — 안 그러면 여기서
       칩이 「눌리는데 안 먹는」 상태가 된다(2026-09-08 실측). */
  const chipBox = document.getElementById('mdl-typo-color-chips');
  if (chipBox) {
    wireColorVarChips({
      container: chipBox,
      getActiveName: () => parseColorVarName(block.dataset.textColor || ''),
      getFallbackHex: (name, hex) => hex,
      onPick: (cssRef) => {
        setDs('textColor', cssRef);
        window.pushHistory?.();
        const fb = (String(cssRef).match(/#[0-9a-fA-F]{6}/) || [])[0];
        if (fb && cPick) { cPick.value = fb; _mdlLastHex = fb; if (cHex) cHex.value = fb.replace('#', '').toUpperCase(); }
        // var 바인딩이면 불투명도는 100 — 칩 색이 안 보이는 일 방지(텍스트 패널과 같은 관례)
        _mdlAlpha = 100; if (cAlpha) cAlpha.value = '100';
        if (cSwatch) cSwatch.style.background = cssRef;
        window.scheduleAutoSave?.();
      },
    });
  }

  // ── 변형 ──
  /* ★117 — 「프레임화 하기」 누르는 자리 = 머리 이름 메뉴 «Frame»(몸 = frameifyModal 그대로 · 이력·토스트·거절 갈래는 그쪽 몫) */
  wireKindMenu(propPanel, (k) => { if (k === 'frame') window.frameifyModal?.(block); });
  const sel = document.getElementById('mdl-variant');
  sel?.addEventListener('change', () => {
    // ★순서 고정 — applyModalVariant 가 «채우기 먼저, dataset.variant 갱신 나중»을 한 번에 한다.
    //   (dataset.variant 를 먼저 쓰면 「이전 변형의 기본값」 판정이 무너진다.)
    //   변형의 정체(테두리/배경)는 여기서 dataset 에 «박혀야» 한다 —
    //   dataset.variant 만 바꾸면 렌더된 borderTopStyle 이 none 으로 남는다.
    applyModalVariant(block, sel.value);
    /* 새 변형이 줄을 더하는 절은 연다 — 아이콘 변형 = Content(아이콘 고르기·크기) · grid-2 = Layout(칸 간격) (U0c expandSection) */
    if (sel.value === 'icon' || sel.value === 'icon-stack') expandSection('content');
    if (sel.value === 'grid-2') expandSection('layout');
    rerender(); commit();
    // 재렌더 후 패널을 다시 그린다 — 값 필드(두께/스타일/배경)가 «새 정체»를 반영해야 한다.
    showModalProperties(block);   // 변형에 따라 패널 구성이 달라진다(아이콘/간격 행)
  });

  // ── 크기 모드 ──
  const wNum = document.getElementById('mdl-w-number');
  /* ★dataset.wMode 를 여기서 «직접» 쓰지 않는다 — setModalSizeMode 가 단 하나의 문이다.
     「늘어나는 그 순간」 판정이 패널과 핸들 두 벌로 갈라지면 한쪽만 고쳐진다.
     돌려주는 값이 true 면 자동 가운데정렬이 채워진 것 ⇒ 정렬 버튼도 다시 그려야 한다. */
  /* ★표준 Layout L4 — 모드 = 드롭다운(옛 세그먼트 단추 자리 · 같은 문 setModalSizeMode · 같은 rerender + commit) · 바꾸면 패널을 다시 그린다(칸 막힘·자동 표시·사슬 막힘이 모드를 따른다) */
  [['w', 'mdl-wm'], ['h', 'mdl-hm']].forEach(([axis, id]) => document.getElementById(id)?.addEventListener('change', (e) => {
    setModalSizeMode(block, axis, e.target.value);
    rerender(); commit();
    showModalProperties(block);
  }));
  if (wNum) { setFieldOff(wNum, wMode !== 'fixed'); if (wMode !== 'fixed') wNum.title = _fr('Width follows the row (Fill) — set Width sizing to Fixed to enter a value', '너비는 줄 폭이 정해요(Fill) — Width sizing 을 Fixed 로 바꾸면 칠 수 있다'); }   // g3#15 — 막힘 까닭(높이 칸 «Hug» 와 같은 꼴)   // 풀폭 = W 칸 막힘(옛 그대로 · 부품 꼴엔 W 막힘 칸이 없어 배선 쪽에서)
  /* 표준 Layout L2 — 숫자 칸 배선 = 부품(input = 바로 · change = 잘라 + commit 한 번 · 빈 칸 = 되돌림(옛 «기본값으로» 폴백 자리) · 라벨 끌기 · 비율 사슬) */
  wireLayoutSection({ commit,
    w: { numberId: 'mdl-w-number', min: L.width.min, max: L.width.max, apply: _mdlKey('width'), read: () => _i('width', MODAL_DEFAULTS.width) },
    h: { numberId: 'mdl-h-number', min: L.height.min, max: L.height.max, apply: _mdlKey('height'), read: () => _i('height', MODAL_DEFAULTS.height) },
    chain: { id: 'mdl-ratio', on: ratioLockOn(block, false), set: (on) => setRatioLock(block, on, false), blocked: () => (block.dataset.wMode === 'fixed' ? null : LAY_FULLW_WHY) } });

  // ── 테두리 스타일 / 정렬 ──
  /* 테두리 스타일 — ⫶ 팝오버 «스타일» select(단계 3-1 · 옛 [data-bs] 단추 셋과 같은 쓰기: dataset.borderStyle · rerender · commit) */
  document.getElementById('mdl-border-style')?.addEventListener('change', (e) => { block.dataset.borderStyle = e.target.value; rerender(); commit(); });
  /* ── 그림자 3단 ──
     ★줌의 #zm-drop-group 배선(prop-zoom.js:290-302)과 «같은 하네스»다: 선택자를 id 로 좁히고,
       active 를 갈아끼우고, dataset 에 쓴다.
     ⚠️★한 가지가 다르다 — 줌은 rerender 를 «안» 부른다(칠하는 일을 CSS 가 하니까).
       모달은 renderModalBlock 이 cssText 를 «다시 짜야» box-shadow 가 나온다.
       ⛔block.style.boxShadow 로 직접 박지 마라 — cssText 는 통째 교체라, 다음 재렌더(패널의
         모든 조작·변형 전환·저장 로드)에서 «조용히 죽는다». 이 파일 타이포 주석과 같은 병이다.
     ⛔이 절은 «값이 같으면 아무 것도 안 한다» — 히스토리에 빈 칸을 안 쌓는다(줌과 같다). */
  propPanel.querySelectorAll('#mdl-drop-group .prop-align-btn').forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.val;
    if (block.dataset.dropShadow === next) return;
    propPanel.querySelectorAll('#mdl-drop-group .prop-align-btn')
      .forEach(b => b.classList.toggle('active', b === btn));
    block.dataset.dropShadow = next;
    rerender(); commit();
  }));
  /* ── 장식: 꼬리 · 테이프 — 그림자 3단과 같은 하네스(값이 같으면 아무 것도 안 한다 · 'none' 은 칸을 지운다) ── */
  const wireDeco = (groupId, attr, key) => {
    propPanel.querySelectorAll(`#${groupId} .prop-align-btn`).forEach(btn => btn.addEventListener('click', () => {
      const next = btn.dataset[attr];
      if ((block.dataset[key] || 'none') === next) return;
      propPanel.querySelectorAll(`#${groupId} .prop-align-btn`)
        .forEach(b => b.classList.toggle('active', b === btn));
      if (next === 'none') delete block.dataset[key];
      else block.dataset[key] = next;
      rerender(); commit();
    }));
  };
  wireDeco('mdl-deco-tail-group', 'tail', 'decoTail');
  wireDeco('mdl-deco-tape-group', 'tape', 'decoTape');

  /* ── 프로필(1017t1l2) ── 배경이미지 절과 ★같은 결이다: 고르면 → dataset → 다시 그리기 → commit → 패널 되읽기.
     ★폭이 변하므로 버즈 묶음 안이면 그 row 폭만 다시 재다(⛔자리를 다시 놓지 않는다 — 그러면 흔어짐이 다시 뿌려진다). */
  const pfAfter = (reopen) => {
    rerender();
    window.refitBuzzRowWidth?.(block);
    commit();
    if (reopen) showModalProperties(block);
  };
  const pfImgBtn   = document.getElementById('mdl-pf-img-btn');
  const pfImgInput = document.getElementById('mdl-pf-img-input');
  pfImgBtn?.addEventListener('click', () => pfImgInput?.click());
  pfImgInput?.addEventListener('change', () => {
    const file = pfImgInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    /* ★캔버스 칩(아래 _syncProfileAddChip)과 ★같은 문 — 붙이고 · 그리고 · row 폭 · 이력 · 패널 되읽기(자리·크기 칸과 «제거»가 뜬다). */
    reader.onload = async (e) => { const src = await window.grdAssetSrcFor(block, e.target.result); if (src) setModalProfile(block, { img: src }); };
    reader.readAsDataURL(file);
  });
  const pfEmoji = document.getElementById('mdl-pf-emoji');
  pfEmoji?.addEventListener('change', () => {
    const next = String(pfEmoji.value || '').trim();
    const had = !!modalProfileKind(block);
    if (next) { block.dataset.profileEmoji = next; delete block.dataset.profileImg; }
    else delete block.dataset.profileEmoji;
    /* «있다 ↔ 없다»가 바뎀 때만 패널을 다시 그린다 — 글자만 고쳐 놓고 다시 그리면 칸이 포커스를 잃는다. */
    pfAfter(had !== !!modalProfileKind(block));
  });
  propPanel.querySelectorAll('#mdl-pf-side-group .prop-align-btn').forEach((btn) => btn.addEventListener('click', () => {
    const next = btn.dataset.pside;
    if (modalProfileSide(block) === next) return;   /* 값이 같으면 아무 것도 — 히스토리에 빈 칸을 안 쌓는다(그림자 3단과 같다) */
    propPanel.querySelectorAll('#mdl-pf-side-group .prop-align-btn').forEach((b) => b.classList.toggle('active', b === btn));
    block.dataset.profileSide = next;
    pfAfter(false);
  }));
  const _pfL = MODAL_PROFILE_SIZE_LIMIT;
  wireLayoutSection({ commit, w: { numberId: 'mdl-pf-size-number', min: _pfL.min, max: _pfL.max, step: _pfL.step, apply: _mdlKey('profileSize'), read: () => modalProfileSize(block) } });   // 옛 wireNum('pf-size') 자리(슬라이더 걷음 · std128-w7)
  /* 크기를 바꾸면 카드 폭도 바뀐다 — wireNum 은 공용이라 건드리지 않고 «끝»에만 한 줄 더한다. */
  document.getElementById('mdl-pf-size-number')?.addEventListener('change', () => { window.refitBuzzRowWidth?.(block); });
  document.getElementById('mdl-pf-overlay')?.addEventListener('change', (e) => {
    if (e.target.checked) block.dataset.profileOverlay = '1';
    else delete block.dataset.profileOverlay;
    pfAfter(false);
  });
  document.getElementById('mdl-pf-clear')?.addEventListener('click', () => {
    delete block.dataset.profileImg;
    delete block.dataset.profileEmoji;
    delete block.dataset.profileOn;   // ★t5-01 — 빈 원 자리도 같이
    pfAfter(true);
  });
  propPanel.querySelectorAll('[data-al]').forEach(btn => btn.addEventListener('click', () => {
    block.dataset.align = btn.dataset.al;
    propPanel.querySelectorAll('[data-al]').forEach(b => b.classList.toggle('active', b === btn));
    rerender(); commit();
  }));

  /* ── 아이콘 고르기 ──
     ★버튼도 «캔버스 클릭과 같은 문»으로 들어간다 — openModalIconPicker(modal-block.js).
       전에는 고른 값을 dataset 에 앉히는 세 줄이 «이 파일에만» 있었다. ⑵로 캔버스 경로가
       생기는 순간 그 세 줄이 두 벌이 될 자리였다 ⇒ 옮기지 않고 «부른다». */
  document.getElementById('mdl-icon-pick')?.addEventListener('click', () => {
    window.openModalIconPicker?.(block);
  });

  // ⑶⑷ — 아이콘블럭의 «기본 기능들»(이미지 파일·SVG 프리셋·색·크기·회전) 그대로 열기
  document.getElementById('mdl-icon-more')?.addEventListener('click', () => {
    showModalIconProperties(block);
  });

  /* ★오버레이 토글 — ★텍스트·도형 패널과 «같은 함수»를 부른다(js/overlay-float.js).
     ⛔여기서 enter/exit 을 다시 짜지 마라: 그 코드는 ★11개의 후속 P0 수정을 받은 자리다.
     ★rerender 에 ★손잡이를 같이 넣는 까닭 = 텍스트 선례(prop-text-wireup-overlay.js:30~36)
       「켜자마자 모서리 손잡이가 «뜬다» / 끄면 «사라진다» — showHandlesFor 가 posEl 의
        dataset.overlayBlock 으로 스스로 갈라서, 해제 쪽에서는 hide 로 떨어진다」 */
  wireFloatToggle({
    block,
    buttonId: 'mdl-float-toggle',
    rerender: () => {
      showModalProperties(block);
      window.showHandlesFor?.(block);
    },
  });
  /* ── 회전 — ★공유 헬퍼(applyRotationDeg · dataset.rotation)로 ★핫존과 ★같은 값을 본다.
       ★선례 = prop-canvas.js:198~210 (★범위 −180~180 도 ★그 선례의 수다 — ⛔내가 고른 수가 아니다).
       ⛔두 칸 중 ★하나만 맞추지 마라 — 슬라이더와 숫자가 갈라진다(이 레포 고질). */
  const _mRotS = document.getElementById('mdl-rot-slider');
  const _mRotN = document.getElementById('mdl-rot-number');
  if (_mRotN) {   // Q20(시안 v10) — 슬라이더 없음
    const _mdlRotSet = (v, typing) => {
      v = Math.min(180, Math.max(-180, parseInt(v) || 0));
      window.applyRotationDeg?.(block, v);
      if (_mRotS) _mRotS.value = v; if (!typing) _mRotN.value = v;   // QA2 M4 — 치는 중엔 칸을 다시 안 쓴다(«-30» 을 칠 수 있게) · 끝낼 때(change) 범위로 정규화
    };
    wireRotRow({ p: 'mdl', numberId: 'mdl-rot-number', host: () => block });   // Q17
    _mRotS?.addEventListener('input',  () => _mdlRotSet(_mRotS.value));
    _mRotN.addEventListener('input',  () => _mdlRotSet(_mRotN.value, true));
    _mRotS?.addEventListener('change', () => window.pushHistory?.());   // QA2 C1 — 슬라이더를 걷어 null 이었다(TypeError → 아래 배선이 통째로 안 묶였다)
    _mRotN.addEventListener('change', () => { _mdlRotSet(_mRotN.value); window.pushHistory?.(); });
  }
  /* 떠 있을 때만 나오는 X/Y 두 칸 — 텍스트·도형 Position 절과 «같은 규약»(overlay-float.js). */
  wireFloatPosition({ block, xId: 'mdl-x-number', yId: 'mdl-y-number' });
  wirePositionSection({ prefix: 'mdl', numberId: 'mdl-rot-number', rerender: () => showModalProperties(block) });   // 슬라이드 모드 토글·슬라이더만(나머지 = 위 옛 배선)
  _syncProfileAddChip(block, isPlainish);
}

/* ══ ★1017t1l2 ② 캔버스 «프로필 추가» 칩 (2026-10-25 S3 · 현빈 「캔버스에서 어떻게 추가하는지?」) ══
   ★잰 것(t8 · 판 f62653ce): 패널로는 6/6 붙는데 캔버스엔 «지우는» × 만 있고 «붙이는» 입구가 0 이었다.
   ★이식 — 패널 Profile 절의 두 입구(이미지 선택 · 이모지)를 ★그대로 캔버스 곁으로 옮긴다. 쓰는 문은
     modal-block.js setModalProfile ★하나(패널 이미지 길도 그 문을 부른다).
   ★언제 뜨나 — 그 모달이 «골라졌고» · 패널 Profile 절이 뜨는 변형(isPlainish)이고 · 프로필이 «없을» 때.
     프로필이 생기면 숨는다(그때부터는 × 가 그 자리의 단추다).
   ★어디 사나 — document.body 의 fixed 요소(#canvas «밖») ⇒ 저장·내보내기·직렬화 대상이 아니다
     (고스트 .sec-bg-ghost 가 #canvas 밖이라 소독기 명부에 안 올라간 것과 같은 까닭).
   ★자리 — 프로필이 붙을 쪽(modalProfileSide) 모서리의 세로 가운데. RAF 로 따라가다 조건이 깨지면 숨고 멈춘다. */
let _pfChip = null, _pfChipBlock = null, _pfChipRaf = 0;

function _ensureProfileAddChip() {
  if (_pfChip && _pfChip.isConnected) return _pfChip;
  const el = document.createElement('div');
  el.id = 'mdl-pf-add-chip';
  el.style.cssText = 'position:fixed;z-index:9000;display:none;left:0;top:0;';
  el.innerHTML = `
    <button type="button" class="mdl-pf-add-btn" aria-label="프로필 추가" title="프로필 추가 (이미지 · 이모지)"
      style="width:24px;height:24px;border-radius:50%;border:1px solid #fff;background:var(--sel-color,#0d99ff);color:#fff;font-size:15px;line-height:1;padding:0;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.35);transform:translate(-50%,-50%);">+</button>
    <div class="mdl-pf-add-pop"
      style="position:absolute;left:-12px;top:16px;width:180px;padding:8px;border-radius:8px;background:var(--ui-bg-card,#2c2c2c);box-shadow:0 4px 16px rgba(0,0,0,.4);display:none;flex-direction:column;gap:6px;">
      <button type="button" class="prop-action-btn secondary" aria-label="프로필 이미지 선택">이미지 선택</button>
      <input type="file" accept="image/*" style="display:none">
      <input type="text" class="prop-input" aria-label="프로필 이모지" placeholder="이모지 입력 후 Enter" maxlength="8">
    </div>`;
  /* 칩 안 누름이 캔버스·문서 쪽 «바깥 누름»(선택 해제)으로 새지 않게 — × 단추가 mousedown 을 세운 것과 같은 까닭. */
  el.addEventListener('mousedown', (e) => e.stopPropagation());
  const [btn, pop] = [el.querySelector('.mdl-pf-add-btn'), el.querySelector('.mdl-pf-add-pop')];
  const [pick, file, emoji] = [pop.querySelector('button'), pop.querySelector('input[type=file]'), pop.querySelector('input[type=text]')];
  /* ⛔`hidden` 속성으로 여닫지 마라 — 이 상자는 인라인 display:flex 가 필요하고, 인라인 display 는 [hidden] 을 이긴다
     (실측 261026: 늘 떠 있어 좁은 모달의 se 폭 손잡이를 덮었다 · tests/dom/modal-overlay-float M-OVL4 빨강). */
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = pop.style.display === 'none';
    pop.style.display = open ? 'flex' : 'none';
    if (open) { emoji.value = ''; emoji.focus(); }
  });
  pick.addEventListener('click', (e) => { e.stopPropagation(); file.click(); });
  file.addEventListener('change', () => {
    const f = file.files[0];
    const b = _pfChipBlock;
    file.value = '';
    if (!f || !b) return;
    const reader = new FileReader();
    reader.onload = async (ev) => { pop.style.display = 'none'; const src = await window.grdAssetSrcFor(b, ev.target.result); if (src) setModalProfile(b, { img: src }); };
    reader.readAsDataURL(f);
  });
  emoji.addEventListener('keydown', (e) => {
    e.stopPropagation();   /* 글자칸 안의 키가 편집기 단축키로 새지 않게 */
    if (e.key === 'Escape') { pop.style.display = 'none'; return; }
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const b = _pfChipBlock;
    if (b && setModalProfile(b, { emoji: emoji.value })) { pop.style.display = 'none'; emoji.blur(); }
  });
  document.body.appendChild(el);
  _pfChip = el;
  return el;
}

function _hideProfileAddChip() {
  if (_pfChipRaf) { cancelAnimationFrame(_pfChipRaf); _pfChipRaf = 0; }
  _pfChipBlock = null;
  if (_pfChip) { _pfChip.style.display = 'none'; _pfChip.querySelector('.mdl-pf-add-pop').style.display = 'none'; }
}

function _syncProfileAddChip(block, plainish) {
  if (!plainish || modalProfileKind(block)) { _hideProfileAddChip(); return; }
  const chip = _ensureProfileAddChip();
  if (_pfChipBlock !== block) chip.querySelector('.mdl-pf-add-pop').style.display = 'none';
  _pfChipBlock = block;
  if (_pfChipRaf) return;
  const tick = () => {
    _pfChipRaf = 0;
    const b = _pfChipBlock;
    if (!b || !b.isConnected || !b.classList.contains('selected') || b.classList.contains('editing') || modalProfileKind(b)) {
      _hideProfileAddChip();
      return;
    }
    const r = b.getBoundingClientRect();
    if (!(r.width > 0)) { chip.style.display = 'none'; }
    else {
      chip.style.display = 'block';
      chip.style.left = (modalProfileSide(b) === 'right' ? r.right : r.left) + 'px';
      chip.style.top  = (r.top + r.height / 2) + 'px';
    }
    _pfChipRaf = requestAnimationFrame(tick);
  };
  tick();
}

/* ═══ ⑶⑷ 모달 아이콘 = «아이콘블럭과 같은 것»으로 다루기 ═══════════════════════════
   현빈 지시(2026-09-09): 「이미지파일 등의 버튼과 svg 프리셋 절이 나오게 / 아이콘 블럭과
   같은 역할이라 우측 프로퍼티에서 아이콘 선택 시 아이콘블럭에 있는 기본 기능들 나타나면 됨」

   ★★베끼지 않았다. prop-iconify.js 의 프리셋 라이브러리(카테고리·그리드·저장·삭제)와
     이미지 파일 불러오기는 «약 200줄»이고, 전부 showIconifyProperties 안에 산다.
     그 200줄을 이 파일로 옮기면 이 레포가 오늘만 여러 번 밟은 「같은 줄이 두 벌」이 된다.
   ⇒ 대신 .mdl-icon 슬롯을 «그 순간만» 아이콘블럭의 계약(class=icon-block + id + dataset)에
     맞춰 입히고 window.showIconifyProperties 를 «그대로» 부른다. 패널의 모든 절이 그
     아이콘블럭 코드에서 나온다. 아이콘블럭 파일(js/blocks/iconify-block.js ·
     js/props/prop-iconify.js)은 «한 글자도» 안 고쳤다.

   ★모델은 여전히 「모달의 dataset 이 진실」이다(modal-block.js:8).
     슬롯은 «보는 창»일 뿐이라, 슬롯에서 바뀐 값은 MutationObserver 로 모달 dataset 에
     되돌려 놓는다. 안 되돌리면 재렌더·저장·로드 왕복에서 아이콘이 증발한다.
   ⚠️입힌 것(class=icon-block)은 «임시»다 — 세션이 끝나면 벗기고 재렌더한다. 저장본은
     innerHTML 스냅샷이지만 로드가 renderModalBlock 으로 다시 그린다(save-load.js:1105)
     ⇒ 임시 class 가 저장본에 섞여도 로드된 화면에는 남지 않는다. */

/* 모달 dataset 키 ↔ 아이콘블럭 dataset 키. ⛔양쪽에 따로 적지 않는다 — 표 하나. */
const _MDL_ICON_KEYMAP = [
  ['iconSize',     'size'],
  ['iconColor',    'iconColor'],
  ['iconName',     'iconName'],
  ['iconSvg',      'iconSvg'],
  ['iconSrc',      'iconSrc'],
  ['raster',       'raster'],
  ['iconRotation', 'rotation'],
];

/** 모달 → 슬롯 (세션 시작) */
function _dressIconSlot(block, slot) {
  slot.classList.add('icon-block');
  if (!slot.id) slot.id = `${block.id || 'mdl'}__icn`;
  for (const [mk, ik] of _MDL_ICON_KEYMAP) {
    const v = block.dataset[mk];
    if (v === undefined || v === '') delete slot.dataset[ik];
    else slot.dataset[ik] = v;
  }
  if (!slot.dataset.size)     slot.dataset.size = String(MODAL_DEFAULTS.iconSize);
  if (!slot.dataset.rotation) slot.dataset.rotation = String(MODAL_DEFAULTS.iconRotation);
  slot.dataset.layerName = '모달 아이콘';
}

/** 슬롯 → 모달 (변경이 생길 때마다). ★여기가 「dataset 이 진실」을 지키는 자리다. */
function _syncIconSlotToModal(block, slot) {
  for (const [mk, ik] of _MDL_ICON_KEYMAP) {
    const v = slot.dataset[ik];
    if (v === undefined || v === '') delete block.dataset[mk];
    else block.dataset[mk] = v;
  }
  /* ⚠️벡터 SVG 는 dataset 에 «안 남는 길»이 있다 — updateIconifyBlock 은 새 SVG 를
       innerHTML 로만 그리고 dataset.iconSvg 를 안 쓴다(iconify-block.js:268~).
       그 길(로컬 SVG 파일 불러오기)로 들어온 그림을 DOM 에서 «주워» 모달에 남긴다.
     ⛔iconName 이 없으면 줍지 않는다 — 그건 아직 «자리표시자 SVG»라, 주우면
       placeholder 가 진짜 아이콘으로 굳어 버린다. */
  if (slot.dataset.raster === '1') {
    delete block.dataset.iconSvg;
  } else {
    delete block.dataset.raster; delete block.dataset.iconSrc;
    if (!block.dataset.iconSvg && slot.dataset.iconName) {
      const svg = slot.querySelector?.('svg')?.outerHTML;
      if (svg) block.dataset.iconSvg = svg;
    }
    /* _applyIconifyBlockStyle 은 cssText 를 통째 갈아끼워 color 를 «지운다».
       세션 중에는 재렌더를 안 하므로(패널이 슬롯 노드를 붙들고 있다) 여기서 되살린다. */
    if (block.dataset.iconColor) slot.style.color = block.dataset.iconColor;
  }
}

/* ★열려 있는 «아이콘 세션»은 항상 하나다.
   ⛔둘을 겹치면(교체 → 재렌더 → 다시 열기) 옛 세션의 감시자가 «새» 슬롯을 지우고 나간다.
     실제로 그 순서가 난다: 재렌더가 슬롯을 갈아끼우고, 옛 감시자는 마이크로태스크 «뒤»에 깬다.
   ⇒ 새 세션을 시작하기 «전에» 옛 세션을 동기적으로 닫는다. */
let _iconSession = null;

export function showModalIconProperties(block) {
  _iconSession?.(false);   // 옛 세션 먼저 닫는다(없으면 no-op)
  const slot = block?.querySelector?.('.mdl-icon');
  if (!slot || typeof window.showIconifyProperties !== 'function') {
    window.showModalProperties?.(block);
    return false;
  }
  _dressIconSlot(block, slot);
  /* ★아이콘블럭의 패널 «그 자체» — 틀(renderPanel)이 한 번에 그린다(RP-STD2-MATRIX-B15 · 옛: 그린 뒤 정렬 줄 깎기 + 단추 insertBefore).
     noAlign = 아이콘블럭 「정렬」 안 그림: 그 핸들러는 block.closest('.row') 의 justifyContent 를 만지는데 슬롯의 .row 는 «모달 자신의 row» —
       누르면 모달이 움직인다 · 모달 안 아이콘 위치는 모달 정렬(align/vAlign)이 갖는다.
     headTop = 돌아가는 문(이름표 상자 맨 앞 · 0.9.13 NEW-현빈QA-MATRIX-EMPTY-SECTION — 키 없는 절 0) · 없으면 모달 속성으로 못 돌아온다. */
  window.showIconifyProperties(slot, { noAlign: true, headTop: `<button class="prop-btn-full" id="mdl-icn-back">${_fr('← Back to modal', '← 모달 속성으로')}</button>` });
  const back = document.getElementById('mdl-icn-back');
  /* 머리 이름 = 슬롯 layerName(저장될 수 있는 값이라 한글 그대로) · 켬일 때만 보이는 글을 영어로 — 값·끔 바이트 손 0(대성 K 표 5aba53ab #3) */
  if (window.dstdApply?.FAMILY?.frame) {
    const nm = propPanel.querySelector('.prop-block-label .prop-block-name');
    if (nm && slot.dataset.layerName === '모달 아이콘') nm.textContent = 'Modal icon';
  }

  /* ⭐아이콘블럭 패널의 「교체」 두 버튼을 «모달의 문»으로 돌려놓는다.
     ⛔그대로 두면 사고다 — 그 두 버튼은 콜백 없이 openIconifyModal 을 부르고
       (prop-iconify.js:360), 콜백이 없으면 iconify-panel 의 _doInsert 가
       addIconifyBlock 으로 «새 아이콘블럭을 캔버스에 꽂는다»(iconify-panel.js:376).
       ⇒ 모달 안에서 누르면 아이콘이 바뀌는 대신 «엉뚱한 블록»이 하나 생긴다.
     ⛔아이콘블럭 파일을 고쳐 콜백을 열지 «않는다» — 여기서 가로챈다.
     ⛔cloneNode 로 버튼을 갈아끼우지 «않는다» — 이 레포는 clone 경로를 명부로 관리한다
       (tests/unit/export-channel-roster.test.mjs). UI 버튼 하나 때문에 그 문을 새로 열지 않는다.
     ★대신 propPanel «조상»에서 캡처 단계로 잡는다 — 캡처는 대상에 닿기 «전»에 돌아서
       원래 리스너가 아예 안 뜬다(대상 요소에 같이 걸면 등록 순서라 보장이 안 된다).
     ⚠️propPanel 은 오래 사는 요소다 ⇒ 세션이 끝나면 «반드시» 떼어낸다(아래 finish). */
  const grabReplace = (e) => {
    if (done) return;
    if (!e.target?.closest?.('#icn-replace-btn, #icn-open-modal-btn')) return;
    e.stopPropagation(); e.preventDefault();
    window.openModalIconPicker?.(block);
  };
  propPanel.addEventListener('click', grabReplace, true);

  let done = false;
  let obs = null, panelObs = null;
  const finish = (reopen) => {
    if (done) return; done = true;
    if (_iconSession === finish) _iconSession = null;
    obs?.disconnect(); panelObs?.disconnect();
    propPanel.removeEventListener('click', grabReplace, true);   // 오래 사는 요소에 안 남긴다
    if (document.contains(slot)) {
      _syncIconSlotToModal(block, slot);
      slot.classList.remove('icon-block');   // 입힌 것을 벗긴다
      delete slot.dataset.layerName;
    }
    window.renderModalBlock?.(block);        // 모달 dataset 을 진실로 다시 그린다
    window.scheduleAutoSave?.();
    if (reopen) window.showModalProperties?.(block);
  };
  _iconSession = finish;

  /* 한 감시자로 둘을 본다:
     ⓐ 슬롯의 dataset/style 변화 → 모달로 되돌리기
     ⓑ 슬롯이 DOM 에서 사라짐(리사이즈 등으로 모달이 재렌더됨) → 세션 종료 */
  obs = new MutationObserver(() => {
    if (!document.contains(slot)) { finish(false); return; }
    _syncIconSlotToModal(block, slot);
    /* ★아이콘 크기가 여기서 바뀌면 «글자 쪽 오프셋»도 같이 따라가야 한다 (2026-09-20).
         이 패널은 16~512 까지 간다 — 모달 자기 패널(12~96)보다 훨씬 크게 갈 수 있어서,
         안 따라가면 아이콘과 첫 줄 중앙이 다시 어긋난다(실측 128→16px · 512→208px).
       ⛔여기서 renderModalBlock 을 부르지 마라 — 슬롯이 DOM 에서 사라져 세션이 끊긴다
         (바로 위 감시자 ⓑ). 위 color 되살리기와 «같은 이유·같은 자리»다. */
    window.syncModalIconFirstLineOffset?.(block);
    window.scheduleAutoSave?.();
  });
  obs.observe(slot, { attributes: true, childList: true, subtree: true });
  obs.observe(block, { childList: true });

  /* ⑶ 패널이 «다른 블록»으로 갈아끼워지면 세션도 끝난다 — 안 끝내면 슬롯이 icon-block 을
       입은 채 남고(선택 아웃라인·spacing 규칙이 딸려온다), 감시자도 영영 산다. */
  panelObs = new MutationObserver(() => {
    if (!propPanel.contains(back)) finish(false);
  });
  panelObs.observe(propPanel, { childList: true });

  document.getElementById('mdl-icn-back')?.addEventListener('click', () => finish(true));
  return true;
}

window.showModalIconProperties = showModalIconProperties;

window.showModalProperties = showModalProperties;
