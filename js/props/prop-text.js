import { propPanel, state } from '../globals.js';
import { wireStyleCodeFold } from './text-style-code-fold.js';
import { rgbToHex } from './prop-text-utils.js';
import { parseAlphaFromColor, colorFieldHTML } from './color-picker.js';   /* ★형광펜 색 칸 — 스티커 형광펜이 쓰는 그 부품 그대로(새로 만들지 않는다) */
import { panelRenderedPx, labelShapeFromRendered, panelRenderedWeight } from './_panel-rendered.js';
import { buildTextPanelSpec } from './prop-text-template.js';
import { wireFillSection, setFillHiddenKey } from './_fill-section.js';
import { renderPanel, compTabInScope } from './_panel-frame.js';
import { detectMix, mixKeyOf, paintMixFields } from './prop-text-mix-detect.js';
import { wireBubbleSection }   from './prop-text-wireup-bubble.js';
import { wireFontSection }     from './prop-text-wireup-font.js';
import { wireTypeSection, wireBulletStyleSection, wireTextToQuote } from './prop-text-wireup-type.js';
import { wireLabelSection }    from './prop-text-wireup-label.js';
import { wireAlignSection, ALIGN_SELF_OF } from './prop-text-wireup-align.js';
import { wireTextEditSection, isHighlightOn, isDotOn, isGlowOn } from './prop-text-wireup-text-edit.js';
import { wireSpacingSection }  from './prop-text-wireup-spacing.js';
import { wirePositionSection, textFlowBoxOf } from './prop-text-wireup-position.js';
import { wirePaddingSection }  from './prop-text-wireup-padding.js';
import { wireShadowSection, readShadowState } from './prop-text-wireup-shadow.js';
import { wireStrokeSection, readStrokeState } from './prop-text-wireup-stroke.js';   /* ★1012t1E1 Stroke(외곽선 · 내부/가운데/외부) */
import { wireOverlaySection }  from './prop-text-wireup-overlay.js';
import { wireLoremToggle }     from './prop-text-wireup-lorem.js';   /* 189 Typography 머리 «더미» 켬/끔(현빈 11577) */
import './text-style-copy.js';   /* ★1020t2d2 스타일 복사/붙여넣기(⌥⌘C/⌥⌘V) — window 다리만 건다(editor.js 단축키 · block-factory.js 우클릭이 부른다) */

/* ★1020t2d3 — mix «범위»의 입력 = 이 글자칸 안에서 편집 중일 때의 선택(아니면 null = 블럭 전체). */
function _mixRangeIn(contentEl) {
  try {
    if (!contentEl || !contentEl.isContentEditable) return null;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const r = sel.getRangeAt(0);
    return contentEl.contains(r.commonAncestorContainer) ? r : null;
  } catch (_) { return null; }
}
const _mixKeyOf = mixKeyOf;   /* 한 벌은 prop-text-mix-detect.js */
/* ★1020t2d3 — 편집 중 커서·선택이 옮겨 «판정 값»이 바뀌면 그 세 칸(크기·굵기·색)을 «제자리에서» 고친다(paintMixFields 한 벌).
   ⛔패널을 통째로 다시 그리지 않는다 — 그 사이 사람이 누른 칸이 갈려 나갔다(text-selection-panel T8 1/6 · (47) 실측).
   ⛔값이 같으면 안 건드린다 · 한 프레임에 한 번(rAF). */
if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__mixScopeBound) {
  window.__mixScopeBound = true;
  let _raf = 0;
  document.addEventListener('selectionchange', () => {
    if (_raf) return;
    _raf = requestAnimationFrame(() => {
      _raf = 0;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const n = sel.anchorNode;
      const el = n && (n.nodeType === 1 ? n : n.parentElement);
      const tb = el && el.closest && el.closest('.text-block.selected');
      if (!tb) return;
      const ce = tb.querySelector('[contenteditable="true"]');
      if (!ce || !ce.contains(el)) return;
      const mix = detectMix(ce, { range: _mixRangeIn(ce) });
      const key = _mixKeyOf(mix);
      if (key === tb._mixKey) return;
      tb._mixKey = key;
      paintMixFields(ce, mix);
    });
  });
}

/** 282 — 아이콘 텍스트 imgSrc(svg data URI)의 뿌리 색(#rrggbb) · svg 아님(자리표 · 사진) = null · 뿌리 색 없는 svg = '' */
export function itbIconColorOf(src) {
  const m = /^data:image\/svg\+xml;base64,(.*)$/.exec(String(src || '')); if (!m) return null;
  let svg = ''; try { svg = new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))); } catch { return null; }
  const c = /^\s*<svg\b[^>]*\sstyle\s*=\s*"[^"]*color\s*:\s*(#[0-9a-f]{6})/i.exec(svg); return c ? c[1].toLowerCase() : '';
}

export function showTextProperties(tb) {
  const isOverlayTb = tb.classList.contains('overlay-tb');
  // contenteditable 속성이 없는 경우(저장 후 복원 시 속성 누락) fallback으로 내부 첫 자식 div를 사용
  let contentEl = tb.querySelector('[contenteditable]');
  if (!contentEl) {
    /* ★`.itb-text` 를 «같이» 세는 이유 — 아이콘+텍스트 블럭의 본문 칸은 접두사가 itb- 라
       이 tb-* 목록에 «없었다». 그런데 복원 스냅샷은 contenteditable 을 «전부» 떼고
       (js/io/section-serialize.js), 되붙이는 자리는 `.text-block` 만 돈다
       (js/io/save-load.js rebindAll) ⇒ .icon-text-block 만 두 그물을 다 빠져나가
       여기서 contentEl=null 로 떨어지고, 아래 console.warn 뒤 조용히 return 한다.
       증상은 «⌘Z 한 번이면 그 블럭의 우측 패널이 영영 안 열린다»였다 — 오버레이를 켠
       상태였다면 토글조차 못 찾아 끌 수도 없다(2026-09-20 실앱 9505·줌 40% 실측:
       ⌘Z 직후 contenteditable=null · 다시 클릭해도 패널 토글 0개).
       ⚠️이 fallback 은 «두 번째 방어선»이다. 첫 번째(복원 시 속성 되붙이기)는
         js/io/save-load.js 쪽에서 같은 날 같이 고쳤다 — 한쪽만 고치면 이 칸을 읽는
         다른 자리(editor.js·text-effect-transform.js 등)는 그대로 못 본다. */
    contentEl = tb.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet,.tb-liner,.itb-text');
    if (contentEl) contentEl.setAttribute('contenteditable', 'false');
  }
  if (!contentEl) {
    console.warn('[prop-text] showTextProperties: contentEl not found in', tb.id);
    return;
  }
  const computed   = window.getComputedStyle(contentEl);

  const isSpeechBubble = tb.classList.contains('speech-bubble-block');
  const isIconText     = tb.classList.contains('icon-text-block');
  const isLiner        = tb.classList.contains('liner-block');
  const currentClass = ['tb-h1','tb-h2','tb-h3','tb-body','tb-caption','tb-label','tb-bullet','tb-liner'].find(c => contentEl.classList.contains(c)) || (isSpeechBubble ? 'tb-bubble' : isLiner ? 'tb-liner' : 'tb-body');
  const rawBg = window.getComputedStyle(contentEl).backgroundColor;
  const currentBgColor = (!rawBg || rawBg === 'rgba(0, 0, 0, 0)' || rawBg === 'transparent') ? '#111111' : (rgbToHex(rawBg) || '#111111');
  const _lc4 = window.cornerRadii?.readStyleCorners(contentEl) ?? null;   // 모서리 따로 켬 = 한 값 = max(왼위만 읽지 않음 · 7-3 리뷰 2회차)
  const currentRadius = _lc4 ? Math.max(..._lc4) : Math.round(panelRenderedPx(contentEl, 'borderTopLeftRadius'));   // 묶음 B E113 — 그려진 모서리(CSS var(--preset-label-radius)=8). 옛 `|| 4` 는 빈 값·0 둘 다 4
  const isLabel = currentClass === 'tb-label';
  const currentTail = tb.dataset.tail || 'left';
  /* BT3 — dataset 이 없으면 «기본»(템플릿의 selected 판정·makeSpeechBubbleBlock 기본값과 같은 값). 옛 'imessage' 폴백은 드롭다운엔 iMessage 를 띄우고 모습은 기본이라 어긋났다. */
  const currentBubbleStyle = tb.dataset.bubbleStyle || 'default';
  const _blockBubbleVar = isSpeechBubble ? tb.style.getPropertyValue('--bubble-bg').trim() : '';
  const bubbleBg = isSpeechBubble ? (_blockBubbleVar || contentEl.style.backgroundColor || '#e5e5ea') : '#e5e5ea';
  const bubbleBgHex = isSpeechBubble ? (_blockBubbleVar || rgbToHex(window.getComputedStyle(contentEl).backgroundColor) || '#e5e5ea') : '#e5e5ea';
  const showSender = isSpeechBubble && tb.dataset.showSender === 'true';
  /* ★1017t1m3 — 말풍선 크기 «고정» 모드(모달 「너비 고정 · 높이 최소」 이식) — 값은 tb.dataset 한 자리(prop-text-wireup-bubble.js) */
  const bubbleSizeFixed = isSpeechBubble && tb.dataset.bubbleSize === 'fixed';
  const bubbleW = parseInt(tb.dataset.bubbleW, 10) || 0;
  const bubbleH = parseInt(tb.dataset.bubbleH, 10) || 0;
  /* ★#9(E121 · 2026-10-05): 옛 `parseInt(contentEl.style.paddingTop) || 4` 는 인라인이 비면 4+4=8 을 그렸다 — 실제는 CSS .tb-label 11+11=22.
     «그려진 값»을 읽는다(_panel-rendered.js). U22① 로 남긴 「높이」 손잡이가 이 값을 쓴다 — U22① 의 전제 조건(지디). */
  const labelPillPadT = Math.round(panelRenderedPx(contentEl, 'paddingTop'));
  const labelPillPadB = Math.round(panelRenderedPx(contentEl, 'paddingBottom'));
  // ★원형(Circle)의 «크기»는 패딩이 아니라 지름(인라인 width)이다 — 패딩으로 읽으면
  //   실제 지름 100 짜리에 슬라이더가 8 을 가리켜 다시 잡을 때 크기가 툭 튄다.
  const _isCircleLabel = contentEl.dataset.shape === 'circle';
  const labelPillH    = _isCircleLabel
    ? (parseInt(contentEl.style.width) || Math.round(contentEl.getBoundingClientRect().width) || 64)
    : labelPillPadT + labelPillPadB;
  // 알약 «안쪽» 좌우 패딩 — 인라인이든 CSS 기본(36px)이든 «지금 그려진 값»을 읽는다(읽기만, 쓰지 않는다)
  const labelPadX = isLabel && !_isCircleLabel ? Math.round(panelRenderedPx(contentEl, 'paddingLeft')) : 0;
  const labelShape = isLabel ? labelShapeFromRendered(contentEl) : null;   // ★U7(E121): Tag Style 켜짐 — 그려진 모양에서
  const _jcToAlign  = { 'flex-start': 'left', 'center': 'center', 'flex-end': 'right' };
  // 326-r2 (a) — Typography 글 정렬은 글만 움직인다(상자 = Position) ⇒ 눌린 칸 = 글 정렬 그대로(옛 U10 «상자 자리와 어긋나면 빈칸» 걷음).
  const currentAlign = isLabel
    ? (tb.style.textAlign || 'left')
    : isIconText
      /* ★S3V — 세로(data-itb-dir="v")면 정렬 키가 alignItems(기본 = 가운데, 지디 시안 ㉮). 가로는 옛 그대로. */
      ? (tb.dataset.itbDir === 'v' ? (window.iconTextAlignOf?.(tb) || 'center') : (_jcToAlign[tb.style.justifyContent] || 'left'))
      : (contentEl.style.textAlign || 'left');
  const currentItbGap = isIconText ? (parseInt(tb.style.gap) || 16) : 16;
  const itbVertical = isIconText && tb.dataset.itbDir === 'v';   // ★S3V 「방향」 단추 active
  // 자식 span/div에 inline font-size가 있으면 그 값을 우선 사용 (복사 블록 대응)
  const _firstSizedChild = contentEl.querySelector('[style*="font-size"]');
  const currentSize  = _firstSizedChild
    ? (parseInt(window.getComputedStyle(_firstSizedChild).fontSize) || parseInt(computed.fontSize) || 15)
    : (parseInt(computed.fontSize) || 15);
  /* LINER-FILL-ALPHA-READS-MIRROR-01 — 라이너의 미러(.tb-liner)는 CSS 로 투명이라 computed 를 읽으면 «000000 · 0%».
     실제 그려진 SVG 글자 칠(js/liner-transform.js resolveLinerFill 결과)을 읽는다.
     SVG 글자가 아직 없으면 미러 인라인 색(없거나 투명이면 그리개 기본 #111111) — 어느 쪽이든 0% 로 보이지 않게. */
  const _linerTextEl = isLiner ? tb.querySelector('svg.lnr-svg text') : null;
  const _linerMirrorColor = (contentEl.style.color || '').trim();
  const _colorSrc = !isLiner ? computed.color
    : _linerTextEl ? window.getComputedStyle(_linerTextEl).fill
    : (_linerMirrorColor && !/^transparent$|,\s*0(\.0+)?\s*\)$/i.test(_linerMirrorColor) ? _linerMirrorColor : '#111111');
  const currentColor = (/^#/.test(_colorSrc) ? _colorSrc.toLowerCase() : rgbToHex(_colorSrc)) || '#111111';
  const _colorM = (_colorSrc || '').match(/rgba?\(([^)]+)\)/i);
  const currentColorAlpha = _colorM && _colorM[1].split(',').length === 4
    ? Math.round(parseFloat(_colorM[1].split(',')[3]) * 100)
    : 100;
  const currentLH    = (parseFloat(computed.lineHeight) / parseFloat(computed.fontSize) || 1.5).toFixed(2);
  const currentLS    = isNaN(parseFloat(contentEl.style.letterSpacing))
    ? (parseFloat(computed.letterSpacing) || 0)
    : parseFloat(contentEl.style.letterSpacing);
  const currentPadT  = parseInt(tb.style.paddingTop)    || 0;
  const currentPadB  = parseInt(tb.style.paddingBottom) || 0;
  const currentPadL  = parseInt(tb.style.paddingLeft)  || 0;
  const currentPadR  = parseInt(tb.style.paddingRight) || 0;
  /* Q26(재설계 1차 ⑤) — 잠금/풂은 블럭에 저장된 값(data-pad-x-linked). 칸이 없는 옛 저장본만 좌 = 우 이면 잠금으로 읽는다 */
  let   phLinked     = tb.dataset.padXLinked != null ? tb.dataset.padXLinked === '1' : currentPadL === currentPadR;
  // rawFont: CSS가 fontFamily를 정규화(따옴표 변환 등)하므로 raw option값을 별도 저장해서 우선 사용
  const currentFont   = contentEl.dataset.rawFont || contentEl.style.fontFamily || '';
  /* ★묶음 B #16 — «그려진» 굵기(_panel-rendered.js). 옛 판은 인라인만 읽어 빈 인라인을 Regular 400 · B 꺼짐으로 그렸다(CSS .tb-h1 700 · .tb-h2/.tb-h3 600).
     B 켜짐 = 600 이상 — B 토글(prop-text-wireup-text-edit.js isOn)과 같은 잣대. */
  const currentWeight = panelRenderedWeight(contentEl);
  const isBold        = parseInt(currentWeight, 10) >= 600;
  const isItalic      = contentEl.style.fontStyle  === 'italic';
  const isStrike      = (contentEl.style.textDecorationLine || contentEl.style.textDecoration || '').includes('line-through');
  /* ★밑줄(⑤ · 2026-10-08 수지 피드백 — ⚠️출처는 2차다, server-manager 가 전한 요약) —
     ★취소선과 ★같은 CSS 속성(text-decoration-line)에 ★같이 산다. 그래서 「있나」를 ★포함으로 본다
     (`=== 'underline'` 로 재면 둘이 켜진 'underline line-through' 를 ★꺼짐으로 읽어, 한 번 누를 때
      밑줄을 켜는 대신 끈다). ★토글 쪽 정본은 prop-text-wireup-text-edit.js 의 _decoTokens 다 — 같은 잣대. */
  const isUnderline   = (contentEl.style.textDecorationLine || contentEl.style.textDecoration || '').includes('underline');
  /* ★형광펜(2026-10-06 현빈 tb_5bkw8dq) — 정본은 ★.text-block 의 인라인 --tb-hl-color / --tb-hl-h
     ★하나씩이다(사본을 dataset 에 두지 않는다 — 그리는 값과 패널 값이 갈린다). 없으면 CSS 기본값.
     ⛔옛 `tb.dataset.highlight`('none'|'highlight'|'underline')는 ★지웠다 — 레포 전수에 ★쓰는 코드가
       0건이던 죽은 값이었고(읽는 자리가 여기뿐), 그 짝인 ::after 바는 «글자 길이»를 못 잰다. */
  const currentHighlightColor = (tb.style.getPropertyValue('--tb-hl-color') || '').trim()
                             || getComputedStyle(document.documentElement).getPropertyValue('--ui-highlight').trim();
  const _hlH = Math.min(100, Math.max(5, parseInt(tb.style.getPropertyValue('--tb-hl-h'), 10) || 100));
  /* ★획 세로자리(2026-10-08 현빈 「바높이 ★및 y값도」) — ★정본은 ★--tb-hl-y ★하나(색·높이와 ★같은 규약).
     ★안 정하면 ★0 이다 — ★CSS 기본값도 0px 이라 ★두 값이 ★같다(점 네 값처럼 getComputedStyle 로 끌어올
     ★까닭이 없다: 0 은 ★숫자 하나고 ★CSS 쪽 기본이 ★바뀔 손잡이가 없다. ⛔점 쪽을 베껴 복잡하게 만들지 마라).
     ★★그래도 ★둘이 ★갈리면 ★검사 U-Y0 이 ★빨개진다 — 패널 ★초기값과 ★computed --tb-hl-y 를 ★견준다. */
  const _hlY = Math.min(40, Math.max(-40, parseInt(tb.style.getPropertyValue('--tb-hl-y'), 10) || 0));
  /* ★밑줄 손잡이 셋(2026-10-08 현빈 「언더라인 기능도 ★두께 조절」) — ★정본은 ★--tb-ul-* ★하나씩.
     ★★''(빈 문자열)을 ★그대로 넘긴다 = ★«아무도 안 정했다» ⇒ 칸이 비고 placeholder 가 「자동」을 보인다.
     ⛔`|| 0` 으로 ★메우지 마라 — 0 은 ★«정했다»가 되어 CSS 의 auto 를 ★끈다(안 만진 글에서 그림이 바뀐다). */
  const _ulRaw = (n) => (tb.style.getPropertyValue(n) || '').trim();
  const _ulNum = (n) => { const v = _ulRaw(n); if (!v || v === 'auto') return ''; const f = parseFloat(v); return Number.isFinite(f) ? f : ''; };
  const _ulThick  = _ulNum('--tb-ul-thick');
  const _ulOffset = _ulNum('--tb-ul-offset');
  /* ★색은 ★스와치가 «지금 무슨 색인가»(진실)여야 한다 — 안 고르면 CSS 기본이 currentColor 라 ★글자색이 그 답이다
     (점 색과 ★같은 갈래 · buildFillSectionHtml 머리말의 그 규약). */
  const _ulColorRaw = _ulRaw('--tb-ul-color');
  // ⑨ 서식 버튼 — 블록 전체에 걸린 인라인 서식 여부(부분 서식은 selection 기준이라 여기서 안 본다)
  /* ★켜짐 판정은 «식»을 여기 두지 않는다 — 정본은 prop-text-wireup-text-edit.js 의 isHighlightOn 하나.
     단추 표시(여기)와 토글 방향(거기)이 갈리면 ★옛 형광펜을 지우고 새로 칠하는 사고가 난다. */
  const isHighlight   = isHighlightOn(contentEl);
  /* ★점 찍기(⑥ · 2026-10-08 수지 — ⚠️출처 2차) — 정본은 ★.text-block 의 인라인 --tb-dot-* ★하나씩
     (형광펜 --tb-hl-* 과 ★같은 규약. ⛔사본을 dataset 에 두지 않는다).
     ★켜짐 판정의 «식»은 여기 두지 않는다 — 정본은 prop-text-wireup-text-edit.js 의 isDotOn 하나.
     ★★수 네 개의 ★참값은 ★css/editor-layout.css 의 --tb-dot-* 기본값이다.
       ⇒ ★여기 4·0·0·0 을 다시 적지 «않고» getComputedStyle 로 ★거기서 뽑는다(명부 둘 방지).
       ⚠️아래 `?? 0` 은 «CSS 가 안 실린 판»의 바닥일 뿐이다 — 브라우저에선 늘 CSS 기본값이 온다.
         「패널 값이 CSS 에서 파생한다」는 tests/dom/text-dot-over.dom.spec.js D3 의 ★전제가 잰다
         (패널 칸 값 + 'px' === getComputedStyle 의 --tb-dot-size — 둘 다 ★런타임에서 읽는다). */
  const isDot = isDotOn(contentEl);
  const _tbCs = window.getComputedStyle(tb);
  const _dotNum = (v) => { const n = parseInt(_tbCs.getPropertyValue(v), 10); return Number.isFinite(n) ? n : 0; };
  const dotSize = _dotNum('--tb-dot-size');
  const dotGap  = _dotNum('--tb-dot-gap');
  const dotX    = _dotNum('--tb-dot-x');
  const dotY    = _dotNum('--tb-dot-y');
  /* ★스와치는 «지금 무슨 색인가»(진실)다 — 안 고르면 CSS 기본값이 currentColor 라 ★글자색이 그 답이다.
     (buildFillSectionHtml 머리말의 그 갈래: 스와치=진실 / hex 칸=누가 정했나.) */
  const _dotColorRaw = (tb.style.getPropertyValue('--tb-dot-color') || '').trim();
  const dotColor = /^(#|rgb)/i.test(_dotColorRaw) ? _dotColorRaw : currentColor;
  /* ★범위 글로우(1012t1E2) — 정본은 ★.text-block 인라인 --tb-glow-color / --tb-glow-k(형광펜·점과 같은 규약).
     ★켜짐 판정의 «식»은 여기 두지 않는다 — prop-text-wireup-text-edit.js isGlowOn 하나.
     ★색·세기의 참값은 css/editor-layout.css 의 --tb-glow-* 기본값 ⇒ getComputedStyle 로 거기서 뽑는다(점과 같은 까닭 — 명부 둘 방지). */
  const isGlow = isGlowOn(contentEl);
  const _glowColorRaw = (_tbCs.getPropertyValue('--tb-glow-color') || '').trim();
  const glowColor = /^(#|rgb)/i.test(_glowColorRaw) ? _glowColorRaw : '#ff00ff';   /* ⚠️바닥값 = css 가 안 실린 판에서만 · css 기본과 같은 값 */
  const _glowKRaw = parseFloat(_tbCs.getPropertyValue('--tb-glow-k'));
  const glowK = Number.isFinite(_glowKRaw) ? Math.max(0, Math.min(100, Math.round(_glowKRaw * 100))) : 70;

  // 위치/크기 — text-frame(래퍼)이 position/size를 보유
  const _tf         = tb.closest('.frame-block[data-text-frame="true"]');
  const _posEl      = _tf || tb;  // freeLayout 안: text-frame, 그 외: tb
  const isAbsolute  = _posEl.style.position === 'absolute';
  // 오버레이(플로팅) 토글 — Figma "오버레이"와 같은 개념. isAbsolute(freeLayout 절대배치)와
  // 갈래를 나눠 dataset 플래그로 판정한다: freeLayout 섹션에 새로 추가된 절대배치 블록은
  // 이 플래그가 없어 "오버레이 아님"으로 남는다(별개 기존 기능, 이번 범위 아님).
  const isOverlayBlock = _posEl.dataset.overlayBlock === 'true';
  const currentX    = parseInt(_posEl.style.left  || _posEl.dataset.offsetX || '0');
  const currentY    = parseInt(_posEl.style.top   || _posEl.dataset.offsetY || '0');
  const currentRotation = parseFloat(_posEl.dataset.rotation || '0') || 0;
  const _tbRow      = tb.closest('.row');
  /* 375 ③ · 376(지디) — 패널 Width = «그리는 폭»(아이콘 텍스트 = 블럭 · 그 밖 = 글 프레임 → 행 → 글). 옛 저장값 data-width 를 먼저 읽으면
     행보다 넓은 옛 값(870 · 화면 570)이 손대기 전까지 패널에 남았다 · 저장값은 안 씀(덮기는 Width·손잡이를 손댈 때만). */
  const currentW    = Math.round((tb.classList.contains('icon-text-block') ? tb : (_tf || _tbRow || tb)).offsetWidth);

  // Mix 감지 (Figma 패턴): contentEl 내부 자식들이 서로 다른 color/fontSize/fontWeight 를 가지면 "Mix" 표시
  /* ★1020t2d3 — 편집 중 «이 글자칸 안»의 선택이 있으면 그 범위로 잰다(커서 = 그 노드 · 선택 = 그 영역). 없으면 옛 «블럭 전체». */
  const mix = detectMix(contentEl, { range: _mixRangeIn(contentEl) });
  tb._mixKey = _mixKeyOf(mix);
  /* ★1020t2d3 — 범위로 쟀고 «안 섞였으면» 그 범위의 실제 값을 칸에 싣는다(크기·굵기·색 — 그리는 자리 셋에 넘기는 값만).
     ⛔범위가 없으면(블럭만 고름) 옛 값 그대로 — 첫 크기 자식·글자칸 computed. */
  const _mixScoped = !!_mixRangeIn(contentEl);
  const _panelSize   = (_mixScoped && !mix.fontSize.mixed && mix.fontSize.value) ? mix.fontSize.value : currentSize;
  const _panelWeight = (_mixScoped && !mix.fontWeight.mixed && mix.fontWeight.value) ? mix.fontWeight.value : currentWeight;
  const _panelColor  = (_mixScoped && !mix.color.mixed && mix.color.value) ? (rgbToHex(mix.color.value) || currentColor) : currentColor;

  // Shadow 상태 — dataset에서 읽음 (저장본 복원 호환)
  const shadow = readShadowState(contentEl);
  // ★1012t1E1 외곽선 — 읽기만 한다(레거시 API 외곽선은 «외부 · W/2» 로 해석 · 화면 무변화)
  const stroke = readStrokeState(contentEl);

  /* GIF 단추 «눌림» 판정 = 아래 _animVisible 하나(킬스위치 ∧ 어드민). 단추는 덧칠 글이 아니면 늘 그린다 — 안 되면 «보이되 안 눌림 + 까닭»(U6 · 지디 261113 되돌림). */
  const _adminState = () => (window.__admin && typeof window.__admin.state === 'function' ? window.__admin.state() : null);
  const _animVisible = () => (window.animGifVisible
    ? !!window.animGifVisible(window.ANIM_GIF_ENABLED, _adminState())
    : false);   /* ★feature-flags 가 안 실렸으면 «아님» — ⛔「없으니 열어두자」로 가면 현빈 말보다 넓어진다 */
  renderPanel(tb, buildTextPanelSpec({
    std366: compTabInScope(tb),   /* ★366 갈래 T — 범위 블럭만 표준 Typography(Text align 옮김 · 접기) */
    tb, isOverlayTb, currentClass, currentAlign,
    currentX, currentY, currentRotation, currentW, currentFont, currentWeight: _panelWeight, currentSize: _panelSize,
    currentLH, currentLS, currentColor: _panelColor, currentColorAlpha,
    currentPadT, currentPadL, currentPadR, phLinked,
    isLabel, currentBgColor, currentRadius, labelCorners: window.cornerRadii?.readStyleCorners(contentEl) ?? null, labelPillH, labelPadX, labelIsCircle: _isCircleLabel, labelShape,
    isSpeechBubble, currentBubbleStyle, currentTail,
    bubbleBgHex, showSender, bubbleSizeFixed, bubbleW, bubbleH,
    /* 1120b B2 — 말풍선 배경 색 칸 = Fill 과 같은 부품(스와치 + HEX + %) · 투명도는 --bubble-bg 값(rgba) 안에 산다(100% 면 옛 hex 그대로) */
    /* SHARED-PARTS ① — 태그 배경 색 칸 = 부품(투명도 칸 없음 · 없음 = 빈 HEX + swatch-none · id label-bg-color/-hex 그대로) */
    labelBgColorHtml: isLabel ? colorFieldHTML({ idPrefix: 'label-bg', hex: currentBgColor === 'transparent' ? '#111111' : currentBgColor, alpha: false, empty: currentBgColor === 'transparent' }) : '',
    bubbleBgColorHtml: isSpeechBubble ? colorFieldHTML({ idPrefix: 'bubble-bg', hex: bubbleBgHex, alpha: parseAlphaFromColor(_blockBubbleVar || bubbleBgHex) || 100 }) : '',
    isIconText, currentItbGap, itbVertical,
    /* ★282(지디 261205) — 아이콘 색 = imgSrc svg 뿌리 style color(새 저장 키 0) · svg 아니면(자리표 · 사진) 막힘 까닭 */
    itbIconColorHtml: isIconText ? colorFieldHTML({ idPrefix: 'itb-icon-color', hex: itbIconColorOf(tb.dataset.imgSrc) || '#000000', alpha: false }) : '',
    itbIconColorWhy: !isIconText ? '' : itbIconColorOf(tb.dataset.imgSrc) !== null ? '' : (tb.dataset.imgSrc ? (globalThis.dstdApply?.FAMILY?.text ? "Photos can't be recolored" : '사진은 색을 바꿀 수 없어요') : (globalThis.dstdApply?.FAMILY?.text ? 'Choose an icon to change its color' : '아이콘을 고르면 색을 바꿀 수 있어요')),   // 켬 영어 = 대성 낱말 표 e25d1ac7 · 그릴 때 깃발 읽음 · 끔 = 옛 한글
    mix,
    shadow,
    stroke,
    /* ★외곽선 «색 칸»도 형광펜·점·밑줄과 같은 까닭으로 여기서 만든다(템플릿은 color-picker 를 import 하면 안 된다). */
    strokeColorHtml: colorFieldHTML({ idPrefix: 'txt-stroke-color', hex: stroke.color, alpha: parseAlphaFromColor(stroke.color) || 100 }),
    isLiner,
    isStrike,
    isUnderline,
    isDot,
    isBold,
    isItalic,
    isHighlight,
    /* ★색 칸 마크업은 «여기»서 만든다 — _typo-section.js 는 마크업만 내는 순수 함수라 color-picker 를
       import 하면 안 된다(단위 하네스가 vm 에 그 모듈을 안 올려 골든이 통째로 빨강이 된다. 2026-10-06 실측). */
    hlColorHtml: colorFieldHTML({ idPrefix: 'txt-hl-color', hex: currentHighlightColor, alpha: parseAlphaFromColor(currentHighlightColor) || 100 }),
    hlH: _hlH,
    hlY: _hlY,
    /* ★점 «색 칸»도 같은 까닭으로 ★여기서 만든다(⑥) — _typo-section.js 는 color-picker 를 import 하면 안 된다. */
    dotColorHtml: colorFieldHTML({ idPrefix: 'txt-dot-color', hex: dotColor, alpha: parseAlphaFromColor(dotColor) || 100 }),
    dotSize, dotGap, dotX, dotY,
    /* ★밑줄 «색 칸»도 ★같은 까닭으로 ★여기서 만든다 — _typo-section.js 는 color-picker 를 import 하면 안 된다. */
    ulColorHtml: colorFieldHTML({ idPrefix: 'txt-ul-color', hex: (/^(#|rgb)/i.test(_ulColorRaw) ? _ulColorRaw : currentColor), alpha: parseAlphaFromColor(/^(#|rgb)/i.test(_ulColorRaw) ? _ulColorRaw : currentColor) || 100 }),
    ulThick: _ulThick,
    ulOffset: _ulOffset,
    /* ★범위 글로우 «색 칸»도 같은 까닭으로 여기서 만든다(1012t1E2) — _typo-section.js 는 color-picker 를 import 하면 안 된다. */
    showGlow: true, isGlow, glowK,
    glowColorHtml: colorFieldHTML({ idPrefix: 'txt-glow-color', hex: glowColor, alpha: parseAlphaFromColor(glowColor) || 100 }),
    isOverlayBlock,
    flowAlignKey: ((b) => b?.dataset.align || Object.keys(ALIGN_SELF_OF).find((k) => ALIGN_SELF_OF[k] === b?.style.alignSelf) || '')(textFlowBoxOf(tb)),   /* 326 덧 · r3 ③ 키 없는 옛 문서 = 실제 alignSelf 로 눌린 칸만 보여 줌(안 씀) */
    /* 326 덧(지디 리뷰 1회차 ③⑤) — 자리 상자 없음(줄 안 맨 글)·절대 요소(자유 배치 프레임) = 막힘 단추 + 까닭 */
    flowAlignWhy: isAbsolute ? '자유 배치 프레임 안 글은 자리를 X·Y 로 정해요 — 정렬 단추는 쌓기(흐름) 안에서만 써요'
      : !textFlowBoxOf(tb) ? '여러 칸 줄 안 글은 줄이 자리를 정해요 — 줄을 골라 정렬하세요'
      : '',   /* C7 v1.6(현빈 13259 «글 블럭(H1) IAL 끔 정렬 가로 3 기본 활성» · P2) — 꽉 참 = 막힘 걷음 → 산 단추(flow-live · 상자 못 옮기면 applyTextFlowAlign 무동작 · 사슬 = 글자 정렬) · 절대 글·여러 칸 줄 = 막힘 그대로(탑 q326c) */
    showAnimGif: !isOverlayTb,   /* U6 — 보이되 안 눌림(현빈 08-28 「보이되 안 눌린다」 · 261021 「어드민용으로만 공개」) · U2 의 «안 보이면 절째 없음»을 되돌림 */
  }));

  if (window.setRpIdBadge) window.setRpIdBadge(tb.id || null);

  // wireTypeSection이 contentEl을 교체할 수 있으므로 ctx 객체로 공유 (R1)
  // 각 wireup 핸들러는 ctx.contentEl을 동적 참조해 type 토글 후 새 노드를 본다
  const ctx = { contentEl };

  if (isSpeechBubble) wireBubbleSection({ tb, ctx });
  wireFontSection({ propPanel, ctx });
  // 라이너 블록은 Type 토글 숨김 — 클릭 시 contentEl.className 교체로 .tb-liner가 깨지는 회귀 방지 (M2)
  if (!isLiner) wireTypeSection({ tb, propPanel, ctx, rerender: () => showTextProperties(tb) });   // U2 — 타입을 바꾸면 다시 그린다(태그 절이 서고 걷힌다)
  if (!isLiner) wireTextToQuote({ tb, propPanel, ctx });   // 1017t1m1 — #type-section 안, 라이너면 그 절 자체가 없다
  wireBulletStyleSection({ propPanel, ctx });   // T7 — 절이 없으면(불릿 아니면) 아무것도 안 한다

  wireLabelSection({ ctx });
  wireAlignSection({ tb, ctx, propPanel, isIconText });
  wireTextEditSection({ tb, ctx, currentColorAlpha });   // tb: 0920b textgrad-bar — 캔버스 그라데이션 바 대상 블럭
  wireFillSection({ prefix: 'txt-fill', adapter: { hide: (on) => { setFillHiddenKey(tb, on); window.scheduleAutoSave?.(); }, commit: () => window.pushHistory?.() } });   // 217 — 눈만(− 막힘 · ＋ 없음) · 그리기 = css 규칙 한 벌
  wireSpacingSection({ ctx, isLiner }); // M6b: 라이너는 자간 바인딩 스킵(우리 슬라이더 단일소스)
  wireShadowSection({ ctx, initial: shadow });
  wireStrokeSection({ ctx, initial: stroke });   // ★1012t1E1 — 절이 없으면(liner) 아무것도 안 한다 · 281 — 말풍선·아이콘글은 절 있음(같은 글자칸 키)
  window.wireFxSection?.(tb, 'txt', () => showTextProperties(tb));
  wireStyleCodeFold(propPanel, 'txt');   // 1020t2d1 — 형광펜·점·밑줄 «번호» 줄을 한 머리로 접기(줄이 없으면 아무것도 안 한다)   // ★E1 Effects — 절이 없으면 아무것도 안 한다
  wireLoremToggle({ tb, propPanel });   // 189(현빈 11577) — Typography 머리 # 옆 «더미» 켬/끔 · 글 자리가 없으면(줄 모드 말풍선) 아무것도 안 한다
  if (!isOverlayTb) wirePositionSection({ tb });
  if (!isOverlayTb) wirePaddingSection({ tb, phLinked });
  if (!isOverlayTb) wireOverlaySection({ tb });

  /* 애니메이션 GIF 버튼 — ★261021 현빈 「gif는 우선 ★어드민용으로만 ★공개」(킬스위치 ∧ 어드민 · 술어 한 자리 = 위 _animVisible).
   * ★«보이되 안 눌린다»(현빈 2026-08-28 — Figma·개발자·협업과 같은 방식: 감추면 「있었다」는 것조차 사라진다).
   *   U2(d9579f489)가 «안 보이면 단추·절째 없음»으로 바꿨던 것을 U6 에서 되돌렸다(지디 261113 · 현빈 결정 존중).
   *   disabled 단추도 «보이는 컨트롤»이라 GIF 절(1120b F1 · 머리 ＋ = 이 단추)은 빈 머리가 아니다.
   * ⛔isAdmin 을 손으로 다시 판정하지 않는다 — ★둘째 명부가 된다.
   * ★어드민 상태는 ★늦게 온다(로그인 직후·세션 재검증 뒤). 캐시가 ∅ 면 «아님»으로 그리고,
   *   ★한 번 당겨 와서 ★이 버튼만 다시 칠한다(패널 전체를 다시 그리지 않는다). 버튼이 이미 떨어졌으면 아무것도 안 한다. */
  const animBtn = document.getElementById('open-anim-btn');
  if (animBtn) {
    const _applyAnimGate = (btn) => {
      /* P5 덧(현빈 UX 판 · G1 P5-1 «어디서든» · 지디) — 뜻 바뀜 까닭: 위 «보이되 안 눌린다»(U6) → 못 쓰면 GIF 절째 숨김(_helpers.js wireAnimGifBtn 과 같은 꼴) · 절 = 단추를 담은 data-sec="gif"(텍스트 txt-anim-section · prop-text-template.js:340) · 늦은 refresh 뒤 다시 부름 = 아래 길 그대로 */
      const _gifSec = btn.closest('.prop-section[data-sec="gif"]');
      if (_gifSec) _gifSec.hidden = !_animVisible();
      if (_animVisible()) {
        btn.onclick = () => window.openAnimModal(tb);
        btn.disabled = false;
        btn.removeAttribute('aria-disabled');
        btn.style.opacity = '';
        btn.style.cursor = '';
        btn.title = '애니메이션 GIF 만들기';   /* 1120b F1 — 단추가 글 없는 ＋ 라 툴팁이 이름이다 */
        return;
      }
      btn.onclick = null;
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      btn.style.opacity = 'var(--ui-disabled-opacity)';
      btn.style.cursor = 'default';
      /* ★「왜 안 눌리나」를 가려서 적는다 — 스위치가 꺼진 것과 «내 계정이 아닌 것»은 할 일이 다르다. */
      btn.title = window.ANIM_GIF_ENABLED === true
        ? '어드민 계정에서만 사용할 수 있습니다'
        : '이번 버전에서는 사용할 수 없습니다';
    };
    _applyAnimGate(animBtn);
    /* ★캐시가 ∅ 일 때만 한 번 당긴다(매 패널 렌더마다 IPC 를 때리지 않는다). */
    if (window.ANIM_GIF_ENABLED === true && !_adminState()
        && window.__admin && typeof window.__admin.refresh === 'function') {
      Promise.resolve(window.__admin.refresh())
        .then(() => { if (animBtn.isConnected) _applyAnimGate(animBtn); })
        .catch(() => {});
    }
  }

  window.bindLayoutInput?.(tb);

  // 이스터에그: 텍스트 효과가 적용된 블록이면 우측 패널에 컨트롤 증강
  if (tb.dataset.textEffect) window.enhanceTextEffectPropPanel?.(tb);

  // 라이너(곡선 텍스트): 프리셋 select + 곡률 슬라이더 증강
  if (isLiner) window.enhanceLinerPropPanel?.(tb);

  // ★BT2 — 말풍선 «줄»: 줄바(＋ 줄 추가)·줄 꾸미기·줄 Typography. 줄 모드면 블럭 단위 글자 절을 숨긴다(D6). js/blocks/line-host.js
  if (isSpeechBubble) window.lnAugmentBubblePanel?.(tb);
}

// Backward compat: classic scripts call these via window.*
window.showTextProperties = showTextProperties;
window.rgbToHex           = rgbToHex;
