// HTML template extracted from prop-text.js (Phase 2 refactor)
import { buildTypographySectionHtml, buildFillSectionHtml } from './_typo-section.js';
import { fillHiddenOf, fillHeadToolsHTML } from './_fill-section.js';
import { blockHeaderHTML, sliderRowHTML, SWAP_ICON_SVG, checkHTML, animGifBtnHTML, ALIGN_ICONS, kindSelectRowHTML } from './_helpers.js';
import { sec, buildPanelHTML, compTabInScope } from './_panel-frame.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222 DS-POSITION-STD-REST-01)
import { strokeSectionHTML, strokeHeadToolsHTML, STROKE_POP_WHY } from './_stroke-section.js';
import { colorFieldHTML } from './color-picker.js';   // 13320 C8 글 그림자 색 = 공용 색 칸(_stroke-section 이 이미 color-picker 를 진짜 import · 하네스 스텁에 colorFieldHTML 있음)
import { sectionOrderFor, sectionRank } from './_section-spec.js';
import { fxSectionParts } from '../effects-registry.js';   // 전역 숨은 의존 0 — S12 뒤 태그·라벨도 늘 부름(하네스가 registry 안 실어도)
/* T7 — 글머리 명부·판정은 ★한 자리(text-type-class.js). 패널과 배선이 ★같은 하나를 본다. */
import { BULLET_LIST_STYLES, bulletListStyleOf } from './text-type-class.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A3)
import { layoutSizeRowHTML, layoutGapSlotHTML, layoutPadSlotHTML, layoutSlotNumberHTML, LAY_SIZING } from './_layout-section.js';   // 표준 Layout(L2~L4 · C3)
const _en = (ko, en) => (globalThis.dstdApply?.FAMILY?.text ? en : ko);   /* 보이는 이름표 영어 = 글 묶음 깃발 켬만(그릴 때 읽음 · 끔 = 옛 한글 바이트 · 기대 hub-in/taeyang-ko0-expect-261230.md 6bae8651 · 낱말 = 카탈로그 @lbl) */

/* 366 T — Typography «Text alignment» 줄 세로 3 = 앱 기능 0 → 흐림(typography_v1.4 · title 0 = v1.5) · 그림 = 시안 8910 그 판 그대로
 *   12777 R13·R15 — 인용(prop-quote)·다중(prop-multisel)도 이 한 벌 · why = 까닭 title(다중 = 줄 전체가 흐림이라 붙임) */
const _vIcon = (d) => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const TYPO_V_WHY = '글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요';   // 13259 글 계열 = 가로 3 + 사슬 · 세로 셋 = 흐림+까닭(QA-REQ-⑥ 12 칸)
export function typoVAlignOffHTML(why = '') {
  return `<div class="prop-align-group" role="group" aria-label="Vertical align" style="flex-wrap: nowrap">${[['top', 'M2 2h8M6 10V4M4 6l2-2 2 2'], ['middle', 'M2 6h8M6 1v3M6 11V8M4.5 2.5 6 4l1.5-1.5M4.5 9.5 6 8l1.5 1.5'], ['bottom', 'M2 10h8M6 2v6M4 6l2 2 2-2']].map(([k, d]) => `<button type="button" class="prop-align-btn" disabled aria-disabled="true" aria-label="Align ${k}"${why ? ` title="${why}"` : ''} style="min-width: 0; flex: 1 1 0">${_vIcon(d)}</button>`).join('')}</div>`;
}

/* 12777 R15 — 줄 전체가 못 받는 판(72 다중: 일괄 글 정렬 기능 없음) = 가로 3 + 세로 3 다 흐림 + 까닭 · data-align 0 = 글 정렬 배선(prop-text-wireup-align)에 안 잡힘 */
export function typoAlignOffRowHTML(why) {
  return `<div class="prop-row" data-typo-align="" style="gap: var(--ui-space-1_5)"><div class="prop-align-group" role="group" aria-label="Text align" style="flex-wrap: nowrap">${['left', 'center', 'right'].map((k) => `<button type="button" class="prop-align-btn" disabled aria-disabled="true" aria-label="Align ${k}" title="${why}" style="min-width: 0; flex: 1 1 0">${ALIGN_ICONS.text[k]}</button>`).join('')}</div>
      ${typoVAlignOffHTML(why)}</div>`;
}

export function buildTextPanelSpec(state) {
  const {
    tb, isOverlayTb, currentClass, currentAlign,
    currentX, currentY, currentRotation = 0, currentW, currentFont, currentWeight, currentSize,
    currentLH, currentLS, currentColor, currentColorAlpha,
    currentPadT, currentPadL, currentPadR, phLinked,
    isLabel, currentBgColor, currentRadius, labelCorners = null, labelPillH, labelPadX = 0, labelIsCircle = false, labelShape = null,
    isSpeechBubble, currentBubbleStyle, currentTail,
    bubbleBgHex, bubbleBgColorHtml, labelBgColorHtml, showSender, bubbleSizeFixed, bubbleW, bubbleH,
    isIconText, currentItbGap, itbVertical, itbIconColorHtml, itbIconColorWhy,
    mix,
    shadow,
    stroke, strokeColorHtml,   /* ★1012t1E1 Stroke 절 — 상태(readStrokeState)·색 칸 마크업은 prop-text.js 가 준다. 없으면 절 0 ⇒ 골든 바이트 동일 */
    isLiner,
    std366 = false,   /* ★366 갈래 T(현빈 12581 · 지디 Q2) — 범위 블럭(prop-text.js compTabInScope)만: Text align → Typography 맨 아래 한 줄 · Typography 머리 접기 · 없으면 옛 바이트 */
    isStrike,
    isUnderline,
    isDot,
    isBold,
    isItalic,
    isHighlight,
    hlColorHtml, hlH, hlY,          /* ★형광펜 «색 칸 마크업»·바 높이·★획 세로자리 (2026-10-06 ＋ ★hlY 2026-10-08). 마크업은 prop-text.js 가 만들어 준다 */
    ulColorHtml, ulThick, ulOffset, /* ★밑줄 «색 칸 마크업»·두께·위치 (2026-10-08). 같은 까닭으로 prop-text.js 가 만든다 */
    dotColorHtml, dotSize, dotGap, dotX, dotY,   /* ★점 찍기 «색 칸 마크업»·네 수 (⑥ · 2026-10-08). 같은 까닭으로 prop-text.js 가 만든다 */
    showGlow, isGlow, glowColorHtml, glowK,      /* ★1012t1E2 범위 글로우 — prop-text.js 가 showGlow:true 로 켠다. 없으면 단추·칸 0 ⇒ 골든 바이트 동일 */
    isOverlayBlock,
    flowAlignKey = '', flowAlignWhy = '',   /* 326 덧 — 흐름 정렬 키(자리 요소 dataset.align · prop-text.js textFlowBoxOf) · 없음 = 안 눌림 */
    showAnimGif,   /* GIF 단추를 «그릴» 판(U6 — 덧칠 글이 아니면 참 · 눌림은 prop-text.js 가 어드민 게이트로 disabled+까닭). 거짓이면 GIF 절째 없음 */
  } = state;
  const _EN = !!window.dstdApply?.FAMILY?.text;   // 켬만 영어(대성 WORDS-ctab-ANSWER-ds ㉯ 1e3be3c5 · f3 261230) · 끔 = 옛 한글 바이트

  /* ★t4-01 — 텍스트 그림자는 Effects 「효과 추가」의 «그림자» 카드로 산다(js/effects-shadow.js · 명부 effects-registry 는 앱에 늘 실린다) · 말풍선·태그·아이콘텍스트도(공용 S12 — 아래 Effects).
     ⛔명부가 없을 때의 대체 갈래를 두지 마라(앱엔 그런 판이 없다 · 단위 하네스가 명부를 싣는다). */
  const _plainText = !isSpeechBubble && !isLabel && !isIconText;

  /* ★1012t1E1 Stroke(외곽선) 절 — Fill 다음(피그마 순서 Fill → Stroke → Effects · 순서는 이제 틀이 정한다).
   * 대상 밖 = 말풍선·라벨(Tag)·아이콘텍스트·곡선(liner). 마크업 = 이 파일 끝 strokeSection 한 벌(인용구 패널도 같은 것). */

  // Figma "Mix" 정책: 자식들의 스타일이 섞여있으면 input 을 빈 값 + placeholder="Mix" 로 표시
  const _mix = mix || { color:{mixed:false}, fontSize:{mixed:false}, fontWeight:{mixed:false} };

  /* ═══ T7 ★불릿 «글머리» — 현빈 2026-10-07 「불릿의 크기 및, 모양 및 숫자 및 알파벳 등 프리셋 필요」 ═══
   * ★★«비-불릿이면 ★빈 문자열»이라 ★산출이 ★바이트 동일하다 — ⛔템플릿 «안»에 조건식을 ★줄로 넣지 마라:
   *   그러면 ★개행·들여쓰기가 ★모든 타입의 산출에 ★더해져 ★`typo-section-ssot` ★T1 골든이 ★빨개진다
   *   (★2026-10-07 실측 — 내가 ★그렇게 넣어 ★그 골든을 깨뜨렸다. ★선례: G20 의 `${circleRows}` 가 같은 꼴).
   * ★★⛔단추에 `prop-type-btn` 을 ★쓰지 않는다 — `prop-text-wireup-type.js` 의 `wireTypeSection` 이
   *   ★`propPanel.querySelectorAll('.prop-type-btn')` 으로 ★패널 ★전역을 잡아, 붙이면 ★내 단추도 물고
   *   `btn.dataset.cls`=undefined 로 ★타입 클래스가 ★지워진다(★별건으로 올렸다).
   *   ⇒ 모양은 `prop-preset-group`＋`prop-preset-btn` 한 쌍(css/editor-props.css 그 절) ⇒ ★새 클래스 0.
   * ★「지금 무엇이 골라졌나」 = ★인라인(`bulletListStyleOf`) — ⛔computed 금지(기본 disc 와 못 가른다).
   *   ★아무것도 안 골랐으면 ★`disc` 를 active 로 보인다(화면이 그러하므로) — ★값은 여전히 빈 문자열이다. */
  const _bulletSec = currentClass !== 'tb-bullet' ? '' : (() => {
    const _ul = tb?.querySelector?.('ul.tb-bullet');
    const _cur = _ul ? bulletListStyleOf(_ul) : '';
    return `
      <div class="prop-type-group prop-preset-group" title="${_EN ? 'Size follows the font size in Typography' : '크기는 Typography 의 글자 크기를 따릅니다'}">   <!-- 옛 prop-hint → title(B10 · 0.9.14 std2) -->
        ${BULLET_LIST_STYLES.map(x => `<button class="prop-preset-btn${(_cur || 'disc') === x.v ? ' active' : ''}" data-lst="${x.v}" title="${_EN ? x.en : x.title}">${x.label}</button>`).join('\n        ')}
      </div>`;
  })();

  /* ★189(현빈 11577) — 옛 Content 절 «더미 글» 칸(단위·개수·언어·Apply)은 걷음 → Typography 머리 «더미» 켬/끔(prop-text-wireup-lorem.js wireLoremToggle). */
  const _loremSec = '';
  /* 447행(대성 · 지디 261220) — Content 줄 라벨 = 8910 낱말 «Icon» · «Icon color»(라벨만 · 단추 글·꼴 무변) */
  /* 447행 덧(지디 261221) — 아이콘 바꾸기 = 공용 끝 슬롯 .prop-chain-btn[data-part=end-slot] · 그림 = imgPick ⇄(SWAP_ICON_SVG) · title «Choose icon» · 글 0 · 줄 끝 = margin-left:auto(새 CSS 0) · id·배선 무변 */
  /* ★282(지디 261205) — 아이콘 텍스트 «아이콘 바꾸기» = 캔버스 더블클릭과 같은 문(block-drag.js itbOpenIconPick · 앵커 = 이 단추) */
  const _itbPick = !isIconText ? '' : `
      ${tb.dataset.leadKind === 'shape' ? '' : '<div class="prop-row"><span class="prop-label">Icon</span><button type="button" class="prop-chain-btn" id="itb-icon-pick-btn" data-part="end-slot" aria-label="Choose icon" title="Choose icon" style="margin-left:auto">' + SWAP_ICON_SVG + '</button></div>'}${/* 234 네갭 nit — 도형 머리표면 아이콘 바꾸기 = 안 보이는 아이콘을 바꾸는 헛 단추 → 숨김(Icon 으로 돌리면 다시) */ ''}${window.leadMarkRowHTML?.('itb', tb.dataset) || ''}`;   // #234 앞 머리표(아이콘 | 도형 · js/blocks/lead-mark.js · window 다리 = 템플릿은 import 0 · 하네스 그대로) · 크기 = 아이콘 크기 칸 그대로
  /* ★282 — «아이콘 색» = Fill 아래 슬롯(tag-bg · bubble-bg 꼴) · 막힘 = 흐림(--ui-disabled-opacity) + not-allowed + title 까닭 */
  const _itbIconColor = !isIconText ? '' : `
      <div class="ui-fill-slot" data-slot="below" data-slot-kind="icon-color"${itbIconColorWhy ? ` title="${itbIconColorWhy}" style="opacity:var(--ui-disabled-opacity);cursor:not-allowed"` : ''}>
      <div class="prop-color-row"><span class="prop-label">Icon color</span>${itbIconColorHtml || ''}</div></div>`;

  /* ═══ right-panel-unify U2(2026-11-13) — 절은 틀(_panel-frame.js)이 그린다 ═══
   * ★여기는 «절 몸통»만 낸다: sec(key, 몸통) — 순서·제목·접기·머리 = 틀(_section-spec.js SECTION_ORDER).
   * ★id·data-*·핸들러가 붙는 칸은 한 글자도 안 바꿨다(배선·spec 이 #id 로 잰다). 바뀐 것 = «어느 절에 사나»:
   *   정렬 → Layout · 회전/X/Y → Position · 태그 모서리 → Appearance · 태그 배경 → Fill · 태그 높이·아이콘 크기 → Size ·
   *   아이콘텍스트 방향/세로/간격 → Layout · 그림자/Effects → Effects 한 절(한 패널 한 key · fx 는 window.fxSectionParts).
   * ★없는 절은 «빈 문자열» ⇒ 틀이 버린다(옛 display:none 껍데기 폐지). 타입을 바꾸면 패널을 다시 그린다
   *   (prop-text-wireup-type.js — 태그 절들이 그때 서고 걷힌다).
   * ★말풍선(Bubble)은 special 한 절에 모은다 — ⛔Typography/Fill 에 넣지 마라: 줄 모드(js/blocks/line-host.js
   *   _hideBlockTypo)가 «#txt-font-picker·#txt-color 가 든 절 통째»를 숨겨 말풍선 손잡이까지 사라진다. */
  const _typo = buildTypographySectionHtml({
      p: 'txt', bare: true, fontLabel: false,   /* 재설계 1차 ⑩ — «Font» 라벨 글 걷음(텍스트만) */
      font: currentFont, weight: currentWeight, size: currentSize,
      isBold, isItalic, isStrike, isHighlight, isUnderline,
      lh: currentLH, ls: currentLS,
      sizeMin: 8, sizeMax: 800,
      showStyleGroup: !isLiner || std366,   /* 366 T 라이너 (가) — 표준 = 꾸밈 줄 보임(못 받는 칸 흐림 = liner-transform) */ showLetterSpacing: !isLiner, showSize: !isLiner,
      /* ★텍스트 패널만 형광펜 색·바 높이 칸을 갖는다 — 배선(wireTextEditSection)이 여기에만 있다.
         ⛔모달(prop-modal.js)·그리드(prop-grid.js)는 기본값 false 라 마크업이 «바이트 동일»이다. */
      showHighlightOpts: !isLiner, hlColorHtml, hlH, hlY,
      /* ★밑줄(U) 단추·«색·두께·위치» 칸은 ★텍스트 패널만 — 배선(wireTextEditSection)이 여기에만 있다.
         ★isLiner 는 서식 그룹 자체가 숨는 판이라 칸만 떠 있으면 「눌리는데 아무 일 없음」이 된다(점 칸과 같은 까닭). */
      showUnderline: true,
      showUnderlineOpts: !isLiner, ulColorHtml, ulThick, ulOffset,
      /* ★점 찍기(⑥)도 ★텍스트 패널만 — 모달·그리드·챗은 기본 false ⇒ «바이트 동일». isLiner 는 손잡이 칸을 안 준다. */
      showDots: true, showDotOpts: !isLiner, isDot, dotColorHtml, dotSize, dotGap, dotX, dotY,
      /* ★범위 글로우(1012t1E2)도 ★텍스트 패널만 — 배선이 wireTextEditSection 에만 있다. */
      showGlow: !!showGlow, showGlowOpts: !!showGlow && !isLiner, isGlow: !!isGlow, glowColorHtml: glowColorHtml || '', glowK: glowK ?? 70,
      mix: _mix,
    });
  /* ★「최근 그라데이션」 줄도 ★텍스트 패널만 — 글자 그라데이션 배선이 wireTextEditSection 에만 있다. */
  const _fill = buildFillSectionHtml({ p: 'txt', bare: true, colorLabel: false, colorHex: currentColor, alpha: currentColorAlpha, mix: _mix, showGradRecent: true, eye: fillHiddenOf(tb), std: std366 });   // 366 F ② 범위 = T 의 std366 표지(따로 안 만듦) 줄 끝 눈·− = data-std-form   // 217 — 눈 = 글자 칠 숨김(css .text-block[data-fill-hidden])

  /* Effects — 한 절 key · 한 꼴 = fx 명부(fxSectionParts → {headTools, body, id} · 머리 «＋» → 종류 메뉴 → 카드).
     공용 S12(rpqa 0914 g1 typo#11) — 말풍선·태그·아이콘텍스트도 같은 꼴(옛 Shadow 절 · 1120b B3 머리 ＋ 토글 걷음) · 그 셋이 고를 종류 = 그림자 하나(옛 절과 같은 뜻 · 저장 data-shadow-* 그대로). */
  const _fx = fxSectionParts(tb, 'txt', _plainText ? { plus: true } : { plus: true, only: ['shadow'] });   /* 재설계 1차 ⑨ — 머리 «＋»(누르면 종류 목록) */
  const _effects = sec('effects', _fx.body, { fold: compTabInScope(tb) ? 'open' : undefined, id: _fx.id, headTools: _fx.headTools });

  /* 366 T — 표준(typography_v1.4~v1.7) 한 줄 꼴: 묶음 이름·단추 이름·칸 나눔만 더함(id·data-align·배선 그대로) */
  const _aStd = (k) => (std366 ? ` aria-label="Align ${k}" style="min-width: 0; flex: 1 1 0"` : '');
  const _alignGrp = `
      <div class="prop-align-group" id="txt-align-group"${std366 ? ' role="group" aria-label="Text align" style="flex-wrap: nowrap"' : ''}>
          <button class="prop-align-btn ${currentAlign==='left'||currentAlign===''?'active':''}" data-align="left"${_aStd('left')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
              <line x1="1" y1="3" x2="13" y2="3"/><line x1="1" y1="6" x2="9" y2="6"/>
              <line x1="1" y1="9" x2="11" y2="9"/><line x1="1" y1="12" x2="7" y2="12"/>
            </svg>
          </button>
          <button class="prop-align-btn ${currentAlign==='center'?'active':''}" data-align="center"${_aStd('center')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
              <line x1="1" y1="3" x2="13" y2="3"/><line x1="3" y1="6" x2="11" y2="6"/>
              <line x1="2" y1="9" x2="12" y2="9"/><line x1="4" y1="12" x2="10" y2="12"/>
            </svg>
          </button>
          <button class="prop-align-btn ${currentAlign==='right'?'active':''}" data-align="right"${_aStd('right')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
              <line x1="1" y1="3" x2="13" y2="3"/><line x1="5" y1="6" x2="13" y2="6"/>
              <line x1="3" y1="9" x2="13" y2="9"/><line x1="7" y1="12" x2="13" y2="12"/>
            </svg>
          </button>
      </div>`;
  const _alignBtns = `
      <span class="prop-field-label">Text align</span>   <!-- rpqa g1 #4 — Position «Alignment»(블럭 정렬)와 낱말 겹침 걷음 -->` + _alignGrp;
  const _alignStd = !std366 ? '' : `
      <span class="prop-field-label" style="margin-top: var(--ui-space-1_5)">Text alignment</span>
      <div class="prop-row" data-typo-align="" style="gap: var(--ui-space-1_5)">${_alignGrp}
      ${typoVAlignOffHTML(TYPO_V_WHY)}
      </div>`;

  /* ★Icon Text — 방향·아이콘 세로·간격 = Layout · 아이콘 크기 = Size (OWNERSHIP: size). 아이콘텍스트일 때만. */
  /* ★366 A(현빈 12601 · 탑 판) — Icon Y = 이 블럭에만 있는 칸 → Component(Content 절 · 방향 아래) · #181 줄 그대로(id·끌기·슬라이드 모드 따라감) · 자리만 */
  const _itbIconY = !isIconText ? '' : `
${itbVertical ? '' : /* ★ICONTEXT-VALIGN-SLIDER-01(261110) — 아이콘 세로 = 슬라이더+숫자칸. 가로 방향에서만(세로 방향엔 뜻이 없다). */ `
      ${/* #181(B8 Q1 · 현빈 12572 · 지디 ⓑ+ⓒ) — 늘 보이는 슬라이더 걷음 · 숫자 칸(아이콘 좌우 끌기) + 절 머리 슬라이드 모드로 슬라이더 · id·범위·0.1 눈금 그대로 */ ''}${layoutSlotNumberHTML({ id: 'itb-dy-number', label: 'Icon Y', value: window.iconTextDyOf?.(tb) ?? 0, min: window.iconTextDyRange?.(tb).min ?? -60, max: window.iconTextDyRange?.(tb).max ?? 60, step: 0.1, slide: true })}`}`;
  const _itbLayout = !isIconText ? '' : `
      ${layoutGapSlotHTML({ id: 'itb-gap-number', value: currentItbGap, max: 80 })}`;   /* ★표준 Layout Gap 슬롯(C3) — 옛 슬라이더 걷음 · id·범위 무변. ⛔아이콘 세로(itb-dy) 슬라이더는 남김 — 0.1 단위(부품 = 정수) */
  /* ★366 L(현빈 12601 · 지디·탑) — 아이콘글 «방향» = 이 블럭에만 있는 칸 → Component(Content 절) · id·배선·저장 그대로 · 자리만
     #223(T2-15400-1-1) — 단추 = 간단 svg 만(보이는 글 «가로/세로» 걷음 · 뜻 = title + aria-label · data-dir·배선 무변) */
  const _itbDir = !isIconText ? '' : `
      <div class="prop-row">
        <span class="prop-label" title="방향">Direction</span>
        <div class="prop-align-group" id="itb-dir-group">
          <button class="prop-align-btn${!itbVertical?' active':''}" data-dir="horizontal" title="가로 — 아이콘 왼쪽 · 글 오른쪽" aria-label="가로 — 아이콘 왼쪽 · 글 오른쪽">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><line x1="1" y1="7" x2="13" y2="7"/></svg>
          </button>
          <button class="prop-align-btn${itbVertical?' active':''}" data-dir="vertical" title="세로 — 아이콘 위 · 글 아래" aria-label="세로 — 아이콘 위 · 글 아래">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><line x1="7" y1="1" x2="7" y2="13"/></svg>
          </button>
        </div>
      </div>`;

  /* 재설계 1차 ⑥ — 너비 = 숫자 칸(칸 안 라벨 · 라벨 좌우 끌기) + 같은 줄 높이 칸. 텍스트 블럭은 높이가 없다(내용에 맞춤) ⇒ 꺼진 칸 «auto» */
  /* ★표준 Layout(현빈 261124 L-4/7 · C3) — W 숫자 + 라벨 끌기 · 높이 = 자동(막힌 칸 · 사슬 막힘) · 태그 높이·아이콘 크기 = 한 칸(옛 슬라이더 걷음 · id·범위 무변) */
  const _sizeHtml = (isOverlayTb ? '' : layoutSizeRowHTML({ prefix: 'txt',
      w: { id: 'txt-width-number', min: 80, max: 860, value: currentW },
      h: { id: 'txt-height-number', auto: true }, std: true, dims: true,
      end: { id: 'txt-ratio', on: tb?.dataset?.hug === 'true', title: 'Hug contents' } }));   // #274 — 끝 슬롯 = Hug 켬/끔(Figma Resizing hug · 키 data-hug · 옛 «비율 사슬 막힘» 흐림 갈음 · id 그대로)   // 409 ⑤ 표준 꼴(지디 · data-std-form · ③ 꼴)

  /* ★366 L(현빈 12601 지디 덧) — 이 블럭에만 있는 칸 → Component: 태그 높이 = Kind(태그 모양 아래) · 아이콘 크기 = Content(방향 아래 · Icon Y 는 A 갈래 #181 몫이라 Layout 그대로) · id·배선·저장 그대로 · 자리만 */
  const _tagH = !isLabel ? '' : `<div data-own="kind">${layoutSizeRowHTML({ prefix: 'label-pill-h', one: { id: 'label-pill-height-number', label: _en('태그 높이', 'Tag height'), icon: 'h', min: 0, max: 120, value: labelPillH } })}</div>`;   // data-own: 칸 낱말 height 라 size 로 읽힘 → 12601 Component(Kind) 자리
  /* #224(T2-15400-1-2) — Icon size 한 줄 = [라벨 | 슬라이더 | 숫자] = 카탈로그 부품 sliderRowHTML 그대로(몸 손 0) · 숫자 칸 id·범위 무변 · 배선 = prop-text-wireup-align.js bindSlider */
  const _itbSize = !isIconText ? '' : `<div data-own="content">${sliderRowHTML('Icon size', 'itb-icon-size-slider', 'itb-icon-size-number', { min: window.ITB_ICON_SIZE?.min ?? 16, max: window.ITB_ICON_SIZE?.max ?? 200, step: 1, value: window.iconTextIconSizeOf?.(tb) ?? 40 })}</div>`;   // data-own: 칸 낱말 size 라 size 로 읽힘 → 12601 Component(Content) 자리

  /* ★현빈 12768 Q4 (나) — 태그 좌우(알약 안쪽 · contentEl padding) = 태그에만 있는 칸 → Component(Kind · 태그 높이 아래 · 12601 길 · f96e6b4d2 꼴) · Design Padding = 블럭 바깥(txt-ph) 그대로
     id·배선(prop-text-wireup-label 117~133 · 타입 바꿈 wireup-type 표시 토글)·저장 그대로 · 자리만 · 늘 그림(태그 아님·원형 = 숨김 → 타입 바꿈이 펴 보임) */
  const _tagPadX = isOverlayTb ? '' : `
      <div id="txt-label-padx-wrap" data-own="kind" style="display:${isLabel && !labelIsCircle ? 'block' : 'none'}">   <!-- data-own: 칸 낱말 pad 라 padding 으로 읽힘 → 12768 Component(Kind) 자리 -->
      ${layoutSizeRowHTML({ prefix: 'txt-label-padx', one: { id: 'txt-label-padx-number', label: _en('태그 좌우', 'Tag horizontal padding'), min: 0, max: 100, value: labelPadX } })}
      </div>`;
  const _paddingHtml = isOverlayTb ? '' : `
      ${/* 공용 S15(g1#24 · S2 와 같은 뿌리) — 손짠 상하·좌우·좌측·우측 줄 넷 → 표준 패딩 슬롯 세 줄(asks A8 그릇 때문에 한 줄 대신 세 줄 · id·키·배선 그대로)
           ① ↕ 상하만(S2 yId 꼴 · 그릇 밖 = 태그도 보임) — 말풍선 = 막힌 칸 + 까닭 title(★⑷㉣ 현빈 sb_ts0he_4lus8he · 꼬리 absolute) */ ''}
      ${/* ★366 L(layout_v1.23 · 판정 (가) 탑 · 지디 Q3) — 옛 세 줄(상하 · 좌우+사슬 · 왼·오) → 표준 한 줄[좌우 · 상하] + Individual padding 엔드슬롯(id txt-ph-chain 그대로 = 옛 잠금 단추 · 눌림 = 풂)
           펼치면 왼(txt-pl)·위(txt-pt)·오른(txt-pr)·아래(txt-pb) · 위·아래 = 상하 한 값(txt-pv)에 묶음(배선 prop-text-wireup-padding) · 태그 = 보통 글과 같음(현빈 12768 Q4 (나) · 옛 A8 숨김 걷음) · 말풍선 = 상하 쪽 막힘 그대로 */ ''}
      ${layoutPadSlotHTML({ xId: 'txt-ph-number', yId: 'txt-pv-number', x: currentPadL, y: currentPadT, max: 120, yWhy: isSpeechBubble ? '말풍선 꼬리가 몸통에서 떨어져 상하 패딩은 막혀 있어요' : '',
        indiv: { btnId: 'txt-ph-chain', on: !phLinked, lId: 'txt-pl-number', rId: 'txt-pr-number', tId: 'txt-pt-number', bId: 'txt-pb-number', l: currentPadL, r: currentPadR,   // 현빈 12768 Q4 (나) — 태그도 보통 글과 같은 꼴(옛 A8 view·yLabel·숨김 걷음)
          tbTitle: '위·아래는 같은 값 — 따로 고치기는 다음 판', phAttr: ' data-ph=""' } })}
`;

  /* ★태그(Tag) — 모양 단추 = Appearance(A8 지디 261128 · g1#9 · 옛 Typography · #label-style-section id 그대로 — 기존 spec 이 이 id 안의 .prop-btn-full 을 잰다) ·
     배경 = Fill · 모서리 = Appearance · 높이 = Size. 태그일 때만. */
  const _tagShape = !isLabel ? '' : `
      <div id="label-style-section">
        <div class="prop-row">
          <span class="prop-label">Style</span>
          <select class="prop-select" id="label-shape-select" aria-label="Tag style">${labelShape ? '' : `
            <option value="" selected disabled hidden>—</option>`}${[['pill', 'Pill'], ['box', 'Box'], ['outline', 'Outline'], ['circle', 'Circle'], ['oval', 'Oval'], ['text', 'Text']].map(([v, t]) => `
            <option value="${v}"${labelShape === v ? ' selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
      </div>`;   // ★327(지디·탑 261201) — Tag Style 단추 6 → Kind 절 «Style» 드롭다운(115 꼴) · 고른 꼴 = 옛 단추 몸 그대로(prop-text-wireup-label.js _shapeFns) · 키 = 그려진 인라인(무변) · #label-style-section id 그대로(wireup-type 표시 토글)
  const _tagBg = !isLabel ? '' : `
      <div class="prop-color-row">
        <span class="prop-label">${_EN ? 'Tag fill' : '배경색'}</span>
        ${labelBgColorHtml || ''}
        ${checkHTML({ id: 'label-bg-none', label: _en('없음', 'None'), checked: currentBgColor === 'transparent' })}   <!-- 현빈 261123 «온/오프 = 체크» -->
      </div>`;
  const _tagRadius = !isLabel ? '' : `
      ${appearanceSectionHTML({ prefix: 'label', radius: { numberId: 'label-radius-number', value: currentRadius, max: 40, corners: labelCorners } })}   <!-- ★표준 Appearance A3(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·키·범위 무변 -->`;

  /* ★말풍선 — special 「Bubble」 한 절(스타일·말꼬리·크기 · 줄 모드에도 보인다).
     ★공용 S14(rpqa 0914 g1 typo#17 · asks A1 «Fill = 배경») — 배경색(bubble-bg-*)은 소유표 그대로 Fill 슬롯(below · bubble-bg · 태그 배경 tag-bg 와 같은 꼴) ·
       줄 모드(line-host _hideBlockTypo)는 Fill 절에서 «글자색 칸만» 숨긴다 · id·값(--bubble-bg) 그대로. */
  const _bubbleBg = !isSpeechBubble ? '' : `
      <div class="prop-color-row">
        <span class="prop-label">${_EN ? 'Bubble fill' : '배경색'}</span>
        ${bubbleBgColorHtml || ''}
      </div>`;
  /* 238 — 말풍선 radius 새 키 = 블럭 인라인 --bubble-r · 없으면 지금 값 22 */
  const _bubbleR = isSpeechBubble ? (parseInt(tb?.style?.getPropertyValue?.('--bubble-r'), 10) || 22) : 0;
  /* 240 — 꼬리 새 키 셋(data-bubble-tail-shape/-w/-arc) · 없으면 지금 값(곡선 · 19 · 0) */
  const _tailShape = tb?.dataset?.bubbleTailShape === 'triangle' ? 'triangle' : 'curve';
  const _tailW = parseInt(tb?.dataset?.bubbleTailW, 10) || (currentTail === 'center' ? 18 : 19),   // center 꼬리 = 18 폭(getBubbleTailSVG 와 같음 · 샤샤 리뷰)
    _tailArc = parseInt(tb?.dataset?.bubbleTailArc, 10) || 0;
  const _bubble = !isSpeechBubble ? '' : `
      <div id="bubble-style-section">
        <div class="prop-row">
          <span class="prop-label">스타일</span>
          <select class="prop-select" id="bubble-style-select">
            <option value="default" ${currentBubbleStyle==='default'||!currentBubbleStyle?'selected':''}>Default</option>
            <option value="imessage" ${currentBubbleStyle==='imessage'?'selected':''}>iMessage</option>
            <option value="apple" ${currentBubbleStyle==='apple'?'selected':''}>Apple</option>
          </select>
        </div>
        <div class="prop-row">
          <span class="prop-label">말꼬리</span>
          <div class="prop-align-group">
            <button class="prop-align-btn ${currentTail==='left'?'active':''}" id="bubble-tail-left" title="${_EN ? 'Tail on the left' : '왼쪽 말꼬리'}">←</button>
            <button class="prop-align-btn ${currentTail==='center'?'active':''}" id="bubble-tail-center" title="${_EN ? 'No tail / Center' : '말꼬리 없음 / 중앙'}">—</button>
            <button class="prop-align-btn ${currentTail==='right'?'active':''}" id="bubble-tail-right" title="${_EN ? 'Tail on the right' : '오른쪽 말꼬리'}">→</button>
          </div>
        </div>
        <!-- 240(지디 ⓐ 새 키 셋 · 브릿지 Tail 꼴 · 라벨 영어 LABEL-DISAMBIG-0915-EN) — 꼬리 모양·너비·곡률 · 키 없는 옛 문서 = 지금 꼴(기본값 = 지금 값) -->
        <div class="prop-row">
          <span class="prop-label">Tail shape</span>
          <select class="prop-select" id="bubble-tail-shape" style="flex:1">
            <option value="curve"${_tailShape === 'curve' ? ' selected' : ''}>Curve</option>
            <option value="triangle"${_tailShape === 'triangle' ? ' selected' : ''}>Right triangle</option>
          </select>
        </div>
        ${layoutSlotNumberHTML({ id: 'bubble-tail-w-number', label: 'Width', value: _tailW, min: 8, max: 120, step: 1 })}
        ${layoutSlotNumberHTML({ id: 'bubble-tail-arc-number', label: 'Curvature', value: _tailArc, min: -100, max: 100, step: 1 })}
        <!-- ★1017t1m3 크기 — 「자동」= 글 길이 따라 · 「고정」= 너비 고정 + 높이 최소 · ★L4b(현빈 L-2) 옛 자동/고정 세그먼트 → 표준 W/H 줄 + 모드 드롭다운(이미 있는 두 모드만 · 한 키 bubbleSize 라 칸 하나) · id·범위 무변 -->
        <div data-own="special:Bubble">${layoutSizeRowHTML({ prefix: 'bubble', chain: { on: false, blocked: '말풍선 높이는 «최소» 높이라 비율을 묶을 수 없어요' },
          w: { id: 'bubble-w-number', min: 60, max: 860, value: bubbleW || '', auto: !bubbleSizeFixed },
          h: { id: 'bubble-h-number', min: 40, max: 2000, value: bubbleH || '', auto: !bubbleSizeFixed },
          mode: { w: { id: 'bubble-size-mode', value: bubbleSizeFixed ? 'fixed' : 'auto', options: [['fixed', ...LAY_SIZING.fixed], ['auto', ...LAY_SIZING.hug]] } } })}</div>   <!-- data-own: 모드 칸 id 의 «size» 낱말이 Size 절로 오판되지 않게(배경색 줄과 같은 까닭 · 말풍선 크기는 Bubble 절) -->
        <div class="prop-row" title="${_en('발신자 이름 표시 — 이름은 캔버스에서 더블클릭해 고친다', 'Show the sender name — double-click it on the canvas to edit')}">
        ${checkHTML({ id: 'bubble-show-sender', label: _en('발신자 이름', 'Sender name'), checked: showSender })}
      </div>
      </div>`;

  const _rotHost = tb?.closest?.('.frame-block[data-text-frame="true"]') || tb;   // 회전·반전이 걸리는 요소(js/asset-rotate.js _textFrameHost 와 같은 판정)
  /* 타입 칸 켜짐 = 정확히 한 칸(블럭 종류가 먼저 · 그다음 내용 칸 클래스) — 재설계 1차 ⑫ 매핑 교정 */
  const _kind = (isSpeechBubble || isLiner || isIconText) ? '' : currentClass;   // 켜진 꼴 = 정확히 하나 · 말풍선 = 빈 첫 칸 «—»(#364 지디 ⓑ · 현빈 261120)

  /* ★120+333(지디 판정 ⓐ 261201 · 탑) — GIF = Export 절 안 전폭 단추(FigCraft export_panel.rs wide_button · 에셋·그리드·슬라이드와 같은 animGifBtnHTML · 같은 id #open-anim-btn)
     옛 1120b F1(Special «GIF» 절 머리 ＋)을 걷음 · 어드민 게이트·배선은 prop-text.js _applyAnimGate 그대로(같은 창 openAnimModal) */
  const _anim = (isOverlayTb || !showAnimGif) ? '' : animGifBtnHTML();

  return {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <line x1="1" y1="3" x2="11" y2="3"/><line x1="1" y1="6" x2="11" y2="6"/><line x1="1" y1="9" x2="7" y2="9"/>
          </svg>`,
      name: tb.dataset.layerName,
      defaultName: (isOverlayTb ? 'Overlay Text' : isIconText ? 'Icon Text' : isSpeechBubble ? 'Bubble' : isLiner ? 'Liner' : 'Text Block'),   // rpqa g1 #14 — 레이어 패널 낱말(layer-panel-items labels)
      crumb: window.getBlockBreadcrumb(tb),
      id: tb.id,
      /* ★117 — 종류 바꾸기 = 머리 이름 메뉴(옛 띠 «Quote» 단추 자리 · 곡선·아이콘텍스트는 띠가 없던 그대로 메뉴도 없음) · 배선 = prop-text-wireup-type.js wireTextToQuote */
      kinds: (isLiner || isIconText) ? undefined : [{ k: isSpeechBubble ? 'bubble' : 'text', label: isSpeechBubble ? 'Bubble' : 'Text', on: true }, { k: 'quote', label: 'Quote' }],
    }),
    sections: [
      /* 재설계 1차 ⑫ — 타입 12칸 두 줄(시안 v9 덧 = 7·5: H1·H2·H3·Body·Cap·Bullet·Label / Tags·Icon·Bubble·Quote·Liner ·
         «Caption» 은 칸에 안 들어 앱 이름 «Cap» 그대로 · «Icon Text» → «Icon» 현빈 v9).
         ★켜짐은 «정확히 한 칸»(현빈 261120 교정 — PLAN «텍스트 종류 12칸 매핑»): 말풍선·곡선·아이콘텍스트는 자기 칸만(내용 칸 클래스가 무엇이든 Body 등은 안 켜짐).
         Tags(태그 = label-group 블럭 · 자기 패널) · Icon · Bubble · Liner 로 «바꾸기»는 앱에 없다 ⇒ disabled(자기 블럭이면 켜짐은 보인다).
         곡선·아이콘텍스트는 타입 절 없음(옛 판 그대로 · 시안 v10 실측도 칸 0 — 지디 261120).
         ★한 묶음(#txt-kind-group) 안 — Quote 가 묶음 밖 혼자일 때 «마지막 칸 왼 테두리 없음» 규칙(editor-props.css 세그먼트)에 잘렸다. */
      sec('kind', (isLiner || isIconText) ? '' : `
      ${kindSelectRowHTML({ id: 'txt-kind-group', selectId: 'txt-kind', value: _kind, blank: isSpeechBubble })}   <!-- #364 — 8910 06·11 kindRow = 공용 select 줄(옛 칩 7) · 바꿀 수 없는 종류·Quote = 머리 이름 메뉴(★117) -->${_tagShape}${_tagH}${_tagPadX}${_tagBg && `<div data-own="kind">${_tagBg}</div>`}`, { id: 'type-section' }),   /* ★⑥-d ①(지디 판정) — 06 태그 배경색 = 블럭 전용 칸 → Component Type(Tag) · 줄 마크업·id·배선 무변(꼴 손 0) */
      /* #225(T2-15400-1-3) — 아이콘글 Direction = Content 절 맨 위(_itbDir 를 앞으로 · 아이콘글 아니면 빈 글 = 다른 블럭 차례 무변) */
      /* 12777 R11(현빈 12829 · 대성) — 범위(10 아이콘텍스트)만: «아이콘» 색 슬롯 = Fill → Content 절(Component 열쇠 · 8910 fill 표준에 없는 칸) · 슬롯 마크업·id·배선(prop-text-wireup-align.js:147 #id) 그대로 · 범위 밖 = 옛 Fill 자리 */
      sec('content', _itbDir + _bulletSec + _loremSec + _itbPick + (std366 && _itbIconColor ? `<div data-own="content">${_itbIconColor}</div>` : '') + _itbIconY + _itbSize, { id: _bulletSec ? 'bullet-style-section' : undefined }),   /* 병합(탑 261122): dev 더미 글(_loremSec) 절 유지 · 불릿이면 옛 id 그대로 */
      /* ★2026-09-16g(T-001) — Ignore Auto Layout 토글은 Position «절 머리» 오른쪽 끝(Figma). id·배선 그대로 — 자리 = headTools. */
      sec('position', `${/* 0.9.14 B11 — 정렬 6·X/Y = 부품 몸(overlay-float floatPositionRowHTML · 떠 있음/흐름 disabled 같은 길) · posEl 자리에 값만 넘김(currentX/Y = style.left 우선 · 옛 칸 값 그대로) · 배선 = prop-text-wireup-position.js 그대로 */ ''}
      ${positionSectionHTML({ prefix: 'txt', posEl: { dataset: { overlayBlock: isOverlayBlock ? 'true' : '', offsetX: currentX, offsetY: currentY } }, ...(isOverlayTb ? {} : { flowAlign: flowAlignWhy ? { why: flowAlignWhy } : { key: flowAlignKey, id: 'txt-flow-align-group' } }), rot: { block: _rotHost, p: 'txt', numberId: 'txt-rot-number', value: currentRotation, flipH: _rotHost?.dataset?.flipH === '1', flipV: _rotHost?.dataset?.flipV === '1' } })}`, { headTools: isOverlayTb ? positionHeadToolsHTML({ prefix: 'txt', rotCan: false }) : positionHeadToolsHTML({ prefix: 'txt', ialId: 'txt-overlay-toggle', ialOn: isOverlayBlock }) }),   // overlay-tb = IAL·회전 배선 없음(옛 그대로) → 슬라이드 disabled
      sec('size', _sizeHtml, { std: true }),   // 409 ⑤ — Hug(비율 사슬) 표준 꼴 · 태그 높이·아이콘 크기(Component)도 같은 절 = 409② 탭 몸 뒤 옮김
      sec('layout', _itbLayout),   // 366 T — 범위 = Text align 은 Typography 로(지디 Q2) · ★C8 A(layout_v1.29 · 현빈 13077) — 범위 밖도 Layout «Text align» 걷음 → Typography 끝(글 정렬 = 글 속성 · id·data-align·배선 무변)
      sec('padding', _paddingHtml),
      sec('appearance', (compTabInScope(tb) && isLabel   /* 12777 R3c — 06 태그 = Opacity | Corner radius 한 줄(옛 두 줄 · id txt-opacity·label-radius-number·label-corners 그대로) */
        ? appearanceSectionHTML({ prefix: 'label', op: { value: window.readBlockOpacity?.(tb) ?? 100, id: 'txt-opacity' }, radius: { numberId: 'label-radius-number', value: currentRadius, max: 40, corners: labelCorners }, std366: true })
        : appearanceSectionHTML({ prefix: 'txt', op: { value: window.readBlockOpacity?.(tb) ?? 100 }, ...(isSpeechBubble ? { radius: { numberId: 'bubble-radius-number', value: _bubbleR, max: 100 } } : {}), std366: compTabInScope(tb) }) + _tagRadius), { fold: compTabInScope(tb) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: _tagRadius ? 'label' : 'txt' }) }),   /* rpqa g1 #12 — 머리 눈(보류 표식) 글 전부 · 태그 = 옛 id */   /* A4 Opacity(블럭 · C3) — 배선 = prop-text-wireup-align.js */
      sec('typography', _typo + (std366 ? _alignStd : _alignBtns), { std: true, ...(std366 ? { fold: 'open' } : {}) }),   // 366 T — 처음 열림(typography_v1.10)   // 409 ⑤ — 라이너 Size·Spacing 은 liner-transform.js 가 이 몸에 꽂음(손 0)
      sec('fill', _fill + (std366 ? '' : _itbIconColor), { std: true, ...(std366 ? { headTools: fillHeadToolsHTML({ prefix: 'txt-fill', on: true, std: true }) } : {}) }),   // 366 F ② 409④ 머리 토글 · 범위 = std366(끔 = data-fill-hidden · 배선 prop-text.js wireFillSection hide) —   // 표준 Fill F4 — 태그 배경 = Fill 슬롯(below · tag-bg) · 쓰는 자리에서 감쌈(_tagBg 줄 무변 = dev «체크» 이관 b74749fbc 와 안 겹침 · 탑 261124)
      /* ★1012t1E1/E1 — Stroke(글자 윤곽선 — §8 「Stroke 절 안 행」) · Effects. 대상 밖 = 말풍선·아이콘텍스트(+liner 는 Stroke 만). 13264 C7 ⑤ — 태그(06)는 8910 stroke_v1.11 꼴로 Stroke 절 넣음(04 와 같은 절 · 배선 prop-text.js wireStrokeSection 그대로). */
      /* ★S0-B 281(ULTRAPLAN-0914 · S0B-281-DESIGN.md) — 아이콘글(.itb-text)·말풍선(.tb-bubble)도 같은 글자칸 키 한 벌(data-stroke-on/-w/-color/-align) · 말풍선 = 안쪽 막힘(배경 상자 가장자리를 깎음) */
      (!stroke || isLiner) ? sec('stroke', '') : strokeSection({ p: 'txt', stroke, colorHtml: strokeColorHtml, fold: compTabInScope(tb), noInside: isSpeechBubble }),
      _effects,
      sec('special', _bubble + (_bubbleBg && `<div data-own="special:Bubble">${_bubbleBg}</div>`), { title: 'Bubble', id: 'txt-bubble-section' }),   /* ★⑥-d ① — 11 말풍선 배경색 = Component Bubble(블럭 전용 칸) · 줄 마크업·id(bubble-bg-*)·배선 무변 */
      sec('gif', _anim, { id: 'txt-anim-section', ...(_anim ? { fold: 'closed' } : {}) }),   // 현빈 12765 Q2 — Export → 표준 GIF 절(시안 gif_v1.3 · 첫 접힘 · id·배선 그대로 · 단추 없는 글 = 빈 절 그대로)   /* ★120+333 — Export 절(id 그대로) · 몸 = 전폭 GIF 단추 · 절 순서 정본 v1.2 맨 끝 */
    ],
    panel: isLiner ? 'liner' : std366 ? (isIconText ? 'itext+std' : 'text+std') : 'text',   // ★132·134(지디 정정) — 라이너 = 텍스트와 같은 표준 차례(_section-spec liner · Typography 가 Fill 위)
      // 366 T — 표준 절 순서(typography 가 fill 앞 · _section-spec sectionOrderFor 꼬리 std)   /* _section-spec SECTION_ORDER_EXCEPT.text — Layout(가로 정렬)이 Size 위(재설계 1차 ④) */
  };
}

/** 텍스트 패널 HTML(문자열) — 골든(tests/unit/typo-section-ssot T1)·유닛이 본다. 패널은 prop-text.js 가 renderPanel(buildTextPanelSpec(…)) 로 그린다. */
export function buildTextPropsHtml(state) {
  return buildPanelHTML(buildTextPanelSpec(state));
}

/** 클래식 증강(곡선 텍스트 liner-transform.js · 텍스트 효과 text-effect-transform.js)이 텍스트 패널에 절을 얹는 «한 자리». (U2)
 *  틀(sec · buildPanelHTML) 경유 ⇒ 머리·접기·data-sec 가 이관 절과 같고, 자리는 SECTION_ORDER 대로(⛔'beforeend' 로 끝에 붙이지 않는다).
 *  effects 는 «한 패널 한 key» — 이미 Effects 절이 있으면 그 몸에 덧붙인다. id 가 있으면 옛 절을 걷고 다시 놓는다.
 *  (클래식 스크립트라 window.placeTextPanelSection 으로 닿는다 · 여러 블럭 종류가 쓰게 되면 _panel-frame.js 로 올린다) */
export function placeTextPanelSection(panel, key, html, { title, id } = {}) {
  if (!panel) return;
  if (key === 'effects') {
    const body = panel.querySelector(':scope > .prop-section[data-sec="effects"] > .prop-sec-body');
    if (body) { body.insertAdjacentHTML('beforeend', html); window.refreshPanelTabs?.(panel); return; }
  }
  if (id) panel.querySelector(`:scope > #${id}`)?.remove();
  const order = sectionOrderFor(panel.querySelector(':scope > .prop-section[data-order]')?.dataset.order || 'text');   // 132 — 그려진 판 차례 그대로(라이너 = liner+std · 옛: 늘 'text' 라 +std 판과 어긋나 Stroke 가 Typography 앞에 끼임)
  const out = buildPanelHTML({ sections: [sec(key, html, { title, id })], panel: 'text' });
  // 자리 = 틀과 같은 정렬 수(sectionRank) — 9c2e19fcd ⑶ⓑ 뒤 GIF 는 Effects 바로 뒤라, 옛 «GIF 앞에» 규칙은 Curve 를 GIF 앞(Template 위)에 넣었다
  const rank = (e) => sectionRank(order, e.dataset.sec, e.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim());
  const want = sectionRank(order, key, title);
  const next = [...panel.querySelectorAll(':scope > .prop-section[data-sec]')].find((e) => rank(e) > want);
  if (next) next.insertAdjacentHTML('beforebegin', out); else panel.insertAdjacentHTML('beforeend', out);
  window.refreshPanelTabs?.(panel);   // 덧붙인 절까지 탭 다시 셈(13 라이너 Curve = Component 갈래 · effects 같은 길) · 이름 import ✗ = 옛 _panel-frame.js 를 얹은 판(comp-tab-scope S3 «409② 전» overlay)에서 모듈 연결이 깨져 effects-shadow 등이 안 섬(지혜맥 S-03 실측)
}
if (typeof window !== 'undefined') window.placeTextPanelSection = placeTextPanelSection;

/**
 * Stroke 절 — 켜기 토글(절 머리 headTools) · 두께 · 색상 · 위치(내부/가운데/외부). (1012t1E1 · 1012t1H5 · U2 틀 이관)
 * ★배선은 prop-text-wireup-stroke.js wireStrokeSection({ p }) 한 벌 — id 는 옛 판과 같다(`${p}-stroke-section` = 절 id).
 * ★§8 — 글자 윤곽선은 «Stroke 절 안 행»이다(별도 절 없음).
 *
 * @param {object} o
 * @param {string} o.p          id 접두사 ('txt' | 'qt')
 * @param {{on:boolean,width:number,align:string}} o.stroke  지금 상태
 * @param {string} o.colorHtml  색 칸 마크업(부르는 쪽이 colorFieldHTML 로 만든다 — 단위 하네스가 color-picker 를 안 올린다)
 * @returns 틀 절(sec) — renderPanel/buildPanelHTML 의 sections 에 넣는다
 */
export const STROKE_NO_INSIDE_WHY = '말풍선은 안쪽 외곽선을 못 그려요 — 가운데·바깥만';   // S0-B 281 — inside 필터(SourceAlpha)가 글자 아닌 말풍선 상자 가장자리를 긋는다
export const STROKE_NO_INSIDE_LABEL = 'Inside — 말풍선은 못 써요';   // S1-cmp: 값 낱말 영어(공용 STROKE_ALIGNS) · 뒤 까닭 = 한국어 허용   // 281 ◑(미카사 · 지디) — 네이티브 목록은 aria-disabled 를 흐리지 못해 글에 까닭을 붙인다
export function strokeSection({ p, stroke, colorHtml, fold = false, noInside = false } = {}) {   // noInside = 281 말풍선(안쪽 칸만 막힘 · 안 넘기면 옛 바이트)   // fold = 범위 30(366 A stroke_v1.10 · 부르는 쪽이 compTabInScope)
  /* ★표준 Stroke 부품(현빈 261123 · 8910 strokestd2 1·2) — 꼴만 부품 · 배선은 그대로 prop-text-wireup-stroke.js(= 이 블럭의 어댑터: data-stroke-on/w/color/align · 레거시 해석)
     없음 = data-stroke-on 지움(굵기·색·위치 값은 남김 — 다시 켜면 그대로 · §4c 없음 열) · 굵기 0.5 걸음·하한 0.5 · 위치 = «살아 있음»(안쪽·가운데·바깥 다 그린다 · 실측 T1/T2/T4)
     옛 id 그대로: ${p}-stroke-on · -controls(몸) · -w-number · -align · -color · 절 id ${p}-stroke-section */
  const body = strokeSectionHTML({ prefix: `${p}-stroke`, pop: { why: STROKE_POP_WHY.soon, styleWhy: STROKE_POP_WHY.soon }, colorHtml, width: stroke.width, maxWidth: 20, minWidth: 0.5, step: 0.5,
    align: stroke.align || 'outside', on: !!stroke.on, bodyId: `${p}-stroke-controls`, widthId: `${p}-stroke-w-number`, colorId: `${p}-stroke-color` });
  /* 281 r1 F2 — 집안 규약 = aria-disabled + 까닭 title · 네이티브 팝업엔 옵션 title 이 안 떠서 고르개에도 같은 까닭 · 골라도 안 먹음 = prop-text-wireup-stroke.js 위치 듣개 가드
     ★281 opt(지디 · S0-B) — 목록 option 만 규약 예외로 disabled 덧(네이티브 회색 · option 은 title 이 안 뜨니 aria-disabled 만으론 안 흐려짐 · 까닭은 option 글에 이미 있음) */
  return sec('stroke', noInside ? body.replace('<option value="inside"', `<option value="inside" disabled aria-disabled="true" title="${STROKE_NO_INSIDE_WHY}"`).replace(/(data-field="stroke-align" aria-label="[^"]*")/, `$1 title="${STROKE_NO_INSIDE_WHY}"`).replace(/(<option value="inside"[^>]*>)[^<]*</, `$1${STROKE_NO_INSIDE_LABEL}<`) : body, {
    id: `${p}-stroke-section`, ...(fold ? { fold: 'open' } : {}),
    headTools: strokeHeadToolsHTML({ prefix: `${p}-stroke`, on: !!stroke.on, fold }),   // 재설계 1차 ⑨ 머리 ＋/− 그대로(같은 체크박스 id)
  });
}

/** ★t4-01 — 텍스트 그림자 조절칸(X·Y·Blur·색상) 마크업 «한 벌». 옛 「Shadow」 절과 Effects 「그림자」 카드(js/effects-shadow.js)가 같이 부른다 — id 그대로라 배선은 wireShadowSection 하나. */
export function textShadowControlsHtml(_sh) {
  const _shHex = (_sh.color || '#000000').replace('#','').toUpperCase();
  const _shHexLow = '#' + _shHex.toLowerCase();
  const _shSwatchBg = (() => {
    const h = _shHex;
    const r = parseInt(h.slice(0,2), 16);
    const g = parseInt(h.slice(2,4), 16);
    const b = parseInt(h.slice(4,6), 16);
    const a = Math.max(0, Math.min(1, (_sh.alpha ?? 100) / 100));
    return a >= 1 ? _shHexLow : `rgba(${r},${g},${b},${a})`;
  })();
  return `      <div id="txt-shadow-controls" style="display:${_sh.enabled ? 'block' : 'none'}">
        ${layoutSlotNumberHTML({ id: 'txt-shadow-x-number', label: 'X', value: _sh.x, min: -20, max: 20, slide: true })}
        ${layoutSlotNumberHTML({ id: 'txt-shadow-y-number', label: 'Y', value: _sh.y, min: -20, max: 20, slide: true })}
        ${layoutSlotNumberHTML({ id: 'txt-shadow-blur-number', label: 'Blur', value: _sh.blur, min: 0, max: 40, slide: true })}
        <div class="prop-color-row">
          <span class="prop-label">색상</span>${/* 13320 C8 D(현빈 · 지디) — 색 칸 = 공용 colorFieldHTML(id txt-shadow-color · -hex · -alpha 무변 · 견본 = 알파 섞은 색 그대로 · 배선 무변) */ ''}
          ${colorFieldHTML({ idPrefix: 'txt-shadow-color', ids: { color: 'txt-shadow-color', hex: 'txt-shadow-color-hex' }, hex: _shHexLow, alpha: _sh.alpha, gradientCss: _shSwatchBg, label: 'Shadow color' })}
        </div>
      </div>`;
}
