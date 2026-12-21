// ── Canvas Block ─────────────────────────────────────────────────────────────
// Figma에서 임포트한 레이어 합성 블록 (shape + image + text 절대배치 단일 컴포넌트)
// + Simple Card Mode (이미지 + 텍스트 카드 그리드)
//
// 의존성:
//   - genId, showNoSelectionHint, insertAfterSelected (drag-utils.js)
//   - bindBlock (drag-drop.js)
//   - window._insertToFlowFrame (block-factory.js 노출 헬퍼)

import { genId, showNoSelectionHint, insertAfterSelected, colorLuminance } from '../drag-utils.js';
import { bindBlock } from '../drag-drop.js';
import { checkerBg } from '../checker-tokens.js';
import { sanitizeIconMarkup } from '../util/sanitize-svg.js';
import { CVB_H_MIN, CVB_H_MAX } from './card-limits.js';   // 카드 높이 자 = 한 자리(끌기·패널과 같은 값)
import { effSectionPadX as _effSectionPadX } from './outer-pad.js';   // ⛔사본을 되만들지 마라 — 챗과 «한 글자도 안 다른» 두 벌이었다(그 파일 머리말)
/* ★1017t1d1 — 심플카드가 line-host 의 «다섯 번째 주인». comparison-block.js·laurel-block.js·chat-block.js 가
 *   이미 쓰는 같은 ESM import(사본 아님) — 순환 없음(line-host.js 는 grid-block.js 만 import 한다). */
import { lnHasLines, lnLinesHtml, lnValidateLines, lnRemark, LN_KINDS } from './line-host.js';
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const cornersCss = (a, s) => globalThis.cornerRadii?.cornersCss(a, s) ?? `${s}px`;

// slot: null | 'top' | 'bottom' — labelPos='both'일 때 상/하단 라벨이 서로 다른 내용·색을 갖도록 분리.
//   - slot==='top'    → card.titleTop/descTop (없으면 card.title/desc fallback), 색은 titleColorTop/descColorTop (없으면 블록색)
//   - slot==='bottom' → card.titleBottom/descBottom (없으면 card.title/desc fallback), 색은 titleColorBottom/descColorBottom
//   - slot===null     → 기존 단일 슬롯 (card.title/desc)
// dataset.field/slot은 인라인 편집(_bindCvbDblEdit) 라우팅에 사용.
/* ★[1012t1K1] slot → (필드 이름·글자) 를 «한 자리»에서 정한다 — 렌더(_appendCardTexts)와
 *   「어느 줄이 비었나」 판정(cvbMissingTextSlots → 캔버스 ＋)이 «같은 폴백»을 쓰게 하려고 뽑았다.
 *   (둘이 따로 폴백을 적으면 both 모드 descTop undefined→desc 폴백에서 ＋ 와 화면이 갈린다.) */
const _cvbPick = (v, fb) => (v !== undefined && v !== null) ? v : fb;
function _cvbSlotTexts(card, slot) {
  card = card || {};
  if (slot === 'top') {
    return { titleField: 'titleTop', descField: 'descTop',
      titleText: _cvbPick(card.titleTop, card.title), descText: _cvbPick(card.descTop, card.desc) };
  }
  if (slot === 'bottom') {
    return { titleField: 'titleBottom', descField: 'descBottom',
      titleText: _cvbPick(card.titleBottom, card.title), descText: _cvbPick(card.descBottom, card.desc) };
  }
  return { titleField: 'title', descField: 'desc', titleText: card.title, descText: card.desc };
}
// 렌더가 「글자가 있다」고 보는 술어 — 공백만이면 «없다»(요소를 안 그린다).
const _cvbHasText = (t) => !!(t && String(t).trim() !== '');
/* ★★[1020t1c] 카드 글자색 «자동»의 ★한 자리 — 밴드·칸·슬롯·줄추가가 ★모두 이 식을 쓴다.
 *   ★왜 모았나(현빈 「★카드블럭 ★줄추가하면 ★텍스트 색이 ★바뀌네?」 261020):
 *     식이 ★네 벌이었고 ★null 갈래가 ★갈렸다 — 렌더 셋은 null 일 때 ★«밴드 색»으로 떨어졌는데
 *     줄추가(_cvbBeginAdd)만 ★'#1a1a1a'/'#555555' 를 ★손으로 박았다.
 *     ⇒ ★어두운 밴드 ＋ ★휘도를 못 재는 칸 배경에서 ★기존 줄은 ★흰 글자, ★새 줄은 ★검은 글자였다
 *       (실측 261020: 배경 꼴 21가지 중 ★4가지에서 갈렸다 · 명시 색 지정 시 0/21).
 *   ⛔사본을 ★다시 만들지 마라 — 주석으로는 못 막는다. 네 자리가 ★이 함수를 부른다.
 * bg       : 그 글자가 ★«실제로» 앉는 배경(평색이면 휘도를 잰다)
 * kind     : 'title' | 'desc'
 * fallback : ★bg 의 휘도를 ★못 잴 때 쓸 색(그라데이션 · transparent · 이름색 navy · var() · 빈값).
 *            ★상위 단계가 ★이미 정한 색을 넘긴다 — 칸·슬롯·줄추가는 ★밴드 색, 밴드 자신은 ★최종 기본색. */
const CVB_TEXT_LUM_DARK = 0.45;   // ★문턱 한 자리 — 이 아래면 «어두운 배경»으로 본다
function cvbAutoTextColor(bg, kind, fallback) {
  const lum = colorLuminance(bg);
  if (lum === null) return fallback;
  const dark = lum < CVB_TEXT_LUM_DARK;
  return kind === 'title' ? (dark ? '#ffffff' : '#1a1a1a') : (dark ? '#e0e0e0' : '#555555');
}
// 제목/설명 요소의 인라인 스타일 — 렌더와 캔버스 ＋ 의 임시 칸이 같은 꼴로 쓰게 한 줄로 둔다.
function _cvbTextCss(kind, size, color, align) {
  return kind === 'title'
    ? `font-size:${size}px;font-weight:600;color:${color};text-align:${align};white-space:pre-wrap;word-break:break-word;line-height:1.3;font-family:Pretendard,-apple-system,sans-serif;`
    : `font-size:${size}px;font-weight:400;color:${color};text-align:${align};white-space:pre-wrap;word-break:break-word;line-height:1.4;font-family:Pretendard,-apple-system,sans-serif;`;
}

/* ★[1012t1K1] 「캔버스에서 ＋ 로 채울 수 있는 빈 줄」 목록 — [{ slot: null|'top'|'bottom', field }].
 *   · textHide → [] (글자 영역 자체가 없다)
 *   · 제목·설명 «둘 다» 빔 → [] (그 칸은 안내문 .cvb-card-ph 가 맡는다 — 더블클릭 복구 경로)
 *   · 설명만 빔 → 설명 필드 · 제목만 빔 → 제목 필드
 *   · 영역 수: 세로(portrait) + labelPos 'both' → top·bottom 둘, 그 밖(가로 포함) → 하나(slot null).
 *     (renderCanvas 가로 분기는 labelPos 를 안 보고 슬롯 하나만 그린다 — 그래서 orient 를 받는다.) */
export function cvbMissingTextSlots(card, labelPos, textHide, orient) {
  if (textHide === true || textHide === 'true') return [];
  /* ★1017t1d1 — 줄(line-host)이 있으면 ★「빈 슬롯」 개념이 없다(그리드가 줄 모드에서 빈칸 ＋ 를
     안 쓰는 것과 같은 뜻 — 줄 추가는 T/G 단축키·줄바 「+ 줄 추가」로 간다). */
  if (lnHasLines(card && card.lines)) return [];
  const slots = (labelPos === 'both' && orient !== 'landscape') ? ['top', 'bottom'] : [null];
  const out = [];
  for (const slot of slots) {
    const t = _cvbSlotTexts(card, slot);
    const hasT = _cvbHasText(t.titleText), hasD = _cvbHasText(t.descText);
    if (hasT && !hasD) out.push({ slot, field: t.descField });
    else if (!hasT && hasD) out.push({ slot, field: t.titleField });
  }
  return out;
}

function _appendCardTexts(container, card, titleSize, descSize, textAlign, titleColor, descColor, cardIdx, slot) {
  /* ★1017t1d1 D1 갈음 — 줄(line-host 다섯 번째 주인)이 있으면 ★본문 대신 줄만 그린다(그리드·버블·
     laurel 과 같은 규칙 · line-host.js 머리말). ⛔「both」 라벨(slot 있음)은 글자 그릇이 카드 하나에
     둘이라 이 모델 밖이다 — slot 이 있으면 항상 옛 길(아래)로 간다(line-host lnCardHost.rowOk 의
     _cvbSingleSlot 가름과 같은 뜻을 렌더 쪽에서도 지킨다). */
  if (!slot && cardIdx != null && lnHasLines(card.lines)) {
    /* ★★★`CVB-LINEHOST-DROPS-TEXT-COLOR-01` (2026-10-25 · 현빈 `1020t1c` 「👉 ★해결 안 됐다」)
       ★무엇이었나 — ★줄추가로 ★이 길을 타면 ★★글자색이 ★«사라졌다».
         현빈 증거: 전 `<div class="cvb-card-title" style="… ★color: rgb(26,26,26) …">`
                   후 `<div class="ln-row"><div class="grd-line grd-body" style="…">` ← ★color 가 ★없다
       ★까닭 — `lnLinesHtml(lines, m, c, align)` 은 ★색 인자가 ★없고 `gridLineHtml(l, align)` 을
         ★2-인자로 부른다 ⇒ `grid-block.js` 의 `effColor = color || (useRoleColor ? … : '')` 가 `''`
         ⇒ 줄에 `color:` 가 ★한 글자도 ★안 실린다.
       ★★★처방은 ★«서명을 고치는 것»이 ★아니다 — ★선례 ★셋이 ★이미 ★다른 수법을 쓴다(실측 261025):
           비교   `comparison-block.js:462`  그릇에 color:${textColor} ⇒ 줄이 ★상속
           챗     `chat-block.js:142`        그릇에 color:${color}
           월계수 `laurel-block.js:274`      <div class="laurel-cell" style="color:${leafColor};">
         ⇒ ★★카드만 ★그릇에 ★아무것도 ★안 걸었다. ★그래서 ★여기만 ★깨졌다.
       ⇒ ★★같은 수법으로 맞춘다 — ★받아 놓고 ★안 쓰던 `titleColor`/`descColor` 를 ★그릇에 건다.
       ★역할색이 ★있는 줄은 `gridLineHtml` 이 ★제 색으로 ★덮어쓴다(그 조건부는 ★안 건드렸다 · C4 가 잠근다).
       ⛔이 줄을 지우지 마라 — 지우면 ★현빈이 겪은 ★그 증상이 ★그대로 돌아온다.
       ★★내가 10-20 에 고친 `54114954` 는 ★「색을 ★어떻게 고르나」였다 — ★★이 자리가 ★아니었다. */
    container.style.color = titleColor || descColor || '';
    container.innerHTML = lnLinesHtml(card.lines, cardIdx, null, textAlign);
    return;
  }
  const { titleField, descField, titleText, descText } = _cvbSlotTexts(card, slot);
  let _tc = titleColor, _dc = descColor;
  if (slot === 'top') {
    if (card.titleColorTop) _tc = card.titleColorTop;
    if (card.descColorTop)  _dc = card.descColorTop;
  } else if (slot === 'bottom') {
    if (card.titleColorBottom) _tc = card.titleColorBottom;
    if (card.descColorBottom)  _dc = card.descColorBottom;
  }
  _tc = _tc || '#ffffff';
  _dc = _dc || '#ffffff';
  if (_cvbHasText(titleText)) {
    const el = document.createElement('div');
    el.className = 'cvb-card-title';
    if (cardIdx != null) { el.dataset.cardIdx = cardIdx; el.dataset.field = titleField; if (slot) el.dataset.slot = slot; }
    el.style.cssText = _cvbTextCss('title', titleSize, _tc, textAlign);
    el.textContent = titleText;
    /* #241 — 라벨 앞 머리표(도형) · 크기 = 제목 글자 1em(새 키 0) · 키 없음 = 옛 그대로 */
    if (card.lead?.leadKind === 'shape' && window.leadMarkSVG) el.insertAdjacentHTML('afterbegin', window.leadMarkSVG(card.lead, { inline: true }));   // window 다리(lead-mark.js) — 이 파일은 node 유닛이 바로 import(block-factory DOM 끌림 0)
    container.appendChild(el);
  }
  if (_cvbHasText(descText)) {
    const el = document.createElement('div');
    el.className = 'cvb-card-desc';
    if (cardIdx != null) { el.dataset.cardIdx = cardIdx; el.dataset.field = descField; if (slot) el.dataset.slot = slot; }
    el.style.cssText = _cvbTextCss('desc', descSize, _dc, textAlign);
    el.textContent = descText;
    container.appendChild(el);
  }
  if (!_cvbHasText(titleText) && !_cvbHasText(descText)) {
    // ★빈 문자열 함정 — 글자를 전부 지우면 렌더러가 위 두 요소를 «안 만든다». 그러면 캔버스에는
    //   겨냥할 것이 남지 않아 다시 못 고친다(duo 에서 실기로 재현된 것과 같은 성질).
    //   이 안내문은 «이미 있던 요소»다 → 새 룩을 만들지 않고 여기에 주소를 붙여 복구 경로로 쓴다.
    //   진입 시 _cvbBeginEdit 가 안내 문구를 비우므로 힌트가 데이터로 새지 않는다.
    const ph = document.createElement('div');
    ph.className = 'cvb-card-ph';
    if (cardIdx != null) { ph.dataset.cardIdx = cardIdx; ph.dataset.field = titleField; if (slot) ph.dataset.slot = slot; }
    /* ★내보내기에 «안내문이 박히지 않게» 앱의 기존 표식을 붙인다 (지디 실기 QA FAIL 해소).
     * export-image.js:241 이 `[data-is-placeholder="true"]` 를 찾아 visibility:hidden 으로 가린다
     * (자식 DOM·높이는 유지하고 «글자만» 사라지게 하는 정석 — textContent='' 는 높이가 collapse 된다).
     * 이 표식이 없어서 실측상 export 클론에 「텍스트를 입력하세요」가 그대로 보였다:
     *   클론 visibility=visible · display=block · 글자 있음 → ★FAIL.
     * ⛔새 장치를 만들지 않는다. 텍스트블럭 등이 이미 쓰는 그 관례를 그대로 쓴다. */
    ph.dataset.isPlaceholder = 'true';
    ph.style.cssText = 'color:#bbb;font-size:13px;font-family:sans-serif;text-align:center;';
    ph.textContent = '텍스트를 입력하세요';
    container.appendChild(ph);
  }
}

// 카드 이미지 zoom(배율) → backgroundSize 계산.
//   - scale<=1(미설정/100): 기존 그대로 cover|contain (회귀 없음)
//   - scale>1: contain은 비율 유지하며 (`contain` 기준 × scale 불가하므로) cover처럼 `${100*scale}% auto` 대신
//     가로/세로 모두 키우는 `${100*scale}%`(cover 근사) 사용. backgroundPosition(imgX/imgY)과 병행 동작.
/**
 * 카드 이미지 «칠하기» 단일 경로 — 세로/가로/오버레이 세 렌더 분기가 모두 여기를 부른다.
 * ★.cvb-card-img 클래스가 색보정의 «대상 술어»(image-color-adjust.js ADJ_TARGET_SEL)다.
 *   카드 이미지는 <img> 가 아니라 background-image div 이므로, 클래스가 없으면
 *   패널·저장복원·내보내기 어느 쪽도 이 이미지를 찾지 못한다.
 * ★조정값의 «정본»은 DOM 이 아니라 card.adj 다 — div 는 재렌더마다 새로 만들어져
 *   dataset 이 통째로 날아간다. 그래서 렌더할 때마다 card.adj 로 다시 칠한다.
 */
function _paintCardImage(div, card, block, idx) {
  div.classList.add('cvb-card-img');
  div.style.backgroundImage    = `url("${card.imgSrc}")`;
  div.style.backgroundSize     = _cvbBackgroundSize(card);
  div.style.backgroundPosition = `${card.imgX ?? 50}% ${card.imgY ?? 50}%`;
  div.style.backgroundRepeat   = 'no-repeat';
  const _ib = block.dataset.imgBg;   // #243 그림 칸 뒷배경(contain 여백) · 없으면 손 0 = 옛 문서 그대로
  if (_ib && CSS.supports('color', _ib)) div.style.backgroundColor = _ib;
  if (card.adj && Object.values(card.adj).some(v => Math.abs(Number(v) || 0) > 0.001)) {
    window.applyImgColorAdjust?.(div, card.adj);
  }
  _bindCvbImgDrag(div, block, idx);
}

function _cvbBackgroundSize(card) {
  const scale = Math.max(1, (Number(card.imgScale) || 100) / 100);
  if (scale <= 1) return card.imgFit === 'contain' ? 'contain' : 'cover';
  // cover를 기준으로 확대: backgroundSize 퍼센트는 가로 기준이라 cover와 정확히 같진 않지만
  // 일반 가로>세로 카드에서 자연스러운 확대. contain도 확대 시 cover-like로 통일.
  return `${Math.round(100 * scale)}%`;
}

// 라벨 배경 그라데이션 재조립 — dataset.gradDir/gradStopPos/gradOpacity → linear-gradient 문자열.
//   - dir==null(또는 NaN): 단색 rgba(0,0,0,op) 반환 (방향 없는 반투명 검정)
//   - 그 외: linear-gradient(${dir}deg, transparent ${stop}%, rgba(0,0,0,${op/100}))
// stop/op는 0~100 클램프. prop 패널·updateCanvasBlock(MCP) 양쪽이 공유.
function _cvbBuildGrad(dir, stop, op) {
  const o = Math.min(100, Math.max(0, Number(op) || 0)) / 100;
  const s = Math.min(100, Math.max(0, Number(stop) || 0));
  const alpha = Math.round(o * 100) / 100;
  if (dir === null || dir === undefined || isNaN(Number(dir))) {
    return `rgba(0,0,0,${alpha})`;
  }
  return `linear-gradient(${Number(dir)}deg, transparent ${s}%, rgba(0,0,0,${alpha}))`;
}

// 이스터에그(아이콘 모드): 카드 이미지 자리에 iconify SVG를 중앙 렌더 (currentColor로 색 제어)
function _fillCardIcon(div, card, areaSize, opts) {
  opts = opts || {};
  div.style.display = 'flex';
  div.style.alignItems = 'center';
  div.style.justifyContent = 'center';
  div.style.background = opts.bg    || card.iconBg    || 'transparent';
  div.style.color      = opts.color || card.iconColor || '#333333';
  const scale = (opts.scale != null ? opts.scale : 46) / 100;
  const iconSize = Math.round(Math.max(12, (areaSize || 80) * scale));
  const wrap = document.createElement('div');
  wrap.style.cssText = `width:${iconSize}px;height:${iconSize}px;display:flex;align-items:center;justify-content:center;pointer-events:none;`;
  wrap.innerHTML = sanitizeIconMarkup(card.icon.svg);   // ★카드 아이콘 svg — 그릴 때 거른다(SEC 261114)
  const svg = wrap.querySelector('svg');
  if (svg) {
    svg.setAttribute('width', iconSize);
    svg.setAttribute('height', iconSize);
    svg.style.display = 'block';
    svg.style.width  = iconSize + 'px';
    svg.style.height = iconSize + 'px';
  }
  div.appendChild(wrap);
}

/* ── 카드 제목/설명 캔버스 인라인 편집 ──────────────────────────────────────────
 * 규약은 duo(그리드) 인라인 편집(block-drag.js _duoEditable/_duoEndEdit)과 «같다».
 *   ⑴ 판정 술어는 «하나»(_cvbEditable) — 렌더·dblclick·blur·keydown 이 전부 그걸 쓴다.
 *      (옛 코드는 '.cvb-card-title, .cvb-card-desc' 셀렉터를 세 곳에 «복사»해 뒀다 → 한 곳만 고치면 갈린다.)
 *   ⑵ 커밋은 «한 경로» — updateCanvasBlock(id,{patchCards}) 만. dataset 직접 쓰기 금지.
 *      (옛 코드는 dataset.cards 를 손으로 갈아 검증(≤500자)·재렌더·패널 갱신을 전부 건너뛰었다.)
 *   ⑶ pushHistory 는 편집 세션당 «1회» — updateCanvasBlock 안의 _pushOnce 가 보장한다.
 *   ⑷ blur·Escape·딴 곳 클릭이 모이는 «단일 커밋 choke point»(_cvbEndEdit). 안 바뀌었으면 아무 일도 안 한다.
 *   ⑸ dblclick 은 «블록에 위임» — renderCanvas 가 .cvb-inner.innerHTML 을 통째로 갈아끼우므로
 *      요소에 직접 걸면 첫 커밋 한 번에 전부 죽는다.
 */
/* ★[M38] 「카드블럭에 이미지 영역 체크배경으로 해줘. 다른 이미지 에셋 블럭 배경처럼 말야」(현빈)
 *   ⇒ «새로 그리는 것»이 아니라 «기존 것을 재사용»하는 요구다. 기준(정본)은 빈 `.asset-block` —
 *     css/editor-layout.css:505 의 이 값이고, 이 파일의 layers 경로(:866)가 이미 같은 값을 갖고 있었다.
 *     ★같은 파일 안에서 layers 는 체커인데 cards 만 `rgba(0,0,0,0.06)` 단색이었다 = 그게 현빈이 본 것.
 *   ⇒ 리터럴을 «이 파일에서 한 줄»로 올리고 네 자리(layers + 카드 가로/세로/오버레이)가 그 한 줄을 본다.
 *   ⚠️리포 전체로는 이 값이 6벌(css 2 · js 4)로 흩어져 있고, `js/io/export-figma-json.js:383` 이
 *     `/repeating-conic-gradient/` 정규식으로 «빈 icon-circle»을 판정한다. 그 판정기는 `.icb-circle`
 *     «만» 보므로 이 변경과 무관하지만(카드는 그 셀렉터에 안 걸린다), 6벌을 토큰 하나로 합치는
 *     리팩터는 그 판정기를 같이 움직이므로 «이번 범위 밖»으로 남긴다(FIX 보고서 「못 깬 것」).
 *
 * ★[M38-b · 적대검수 조건①] 위 판단에서 «틀린 것»은 값이 아니라 «두는 자리»였다.
 *   이 상수를 네 자리가 «인라인 style» 로 박았는데, 인라인은 직렬화돼 저장본에 실리고
 *   내보내기 결과물에도 체커와 '+' 가 그대로 찍힌다. 정본으로 삼은 `.asset-block` 은
 *   애초에 체커를 «CSS 에» 둔다 — 재사용해야 했던 것은 «값»이 아니라 «그 방식»이었다.
 *   (옛 코드의 `rgba(0,0,0,0.06)` 도 같은 인라인 병이었다. 회색이라 안 띄었을 뿐이고,
 *    체커로 바꾸면서 «보이게» 된 것이다 — 새로 생긴 병이 아니라 드러난 병이다.)
 *   ⇒ 네 자리 모두 클래스로 옮겼다: .cvb-img-empty(카드 3자리, 체커+'+')
 *     · .cvb-img-empty-plain(레이어, 체커만). 이 상수는 이제 «쓰는 곳이 없다».
 *   ⚠️상수를 지우지 않고 남긴 이유: 위 「6벌 흩어짐」 기록이 이 주석에 달려 있고,
 *     그 리팩터(export-figma-json 판정기 포함)는 아직 안 했다. 값이 아니라 «기록»이 자산이다. */
// eslint-disable-next-line no-unused-vars
const _CVB_CHECKER_BG = () => checkerBg('big');   // 값은 CSS --goya-checker-big-* 에서 «읽는다»(js/checker-tokens.js)

const _CVB_EDIT_SEL = '.cvb-card-title, .cvb-card-desc, .cvb-card-ph';
// patchCards 로 보낼 수 있는 필드만. 렌더러(_appendCardTexts)가 찍는 값과 «같은 목록»이어야 한다.
const _CVB_EDIT_FIELDS = ['title', 'desc', 'titleTop', 'descTop', 'titleBottom', 'descBottom'];

// ⑴ 판정 술어 — 「이 DOM 은 고칠 수 있는가 / 어느 카드의 어느 필드인가」를 여기 하나에만 둔다.
//    돌려주는 host 가 «글자를 담는 요소»다. 조건 하나라도 안 맞으면 null(편집 대상 아님).
function _cvbEditable(node, block) {
  const host = node?.closest?.(_CVB_EDIT_SEL);
  if (!host || !block.contains(host)) return null;
  const idx = parseInt(host.dataset.cardIdx, 10);
  const field = host.dataset.field;
  if (!Number.isInteger(idx) || idx < 0) return null;
  if (!_CVB_EDIT_FIELDS.includes(field)) return null;
  return { host, idx, field };
}

// 렌더러가 white-space:pre-wrap 이라 줄바꿈이 살아난다 → textContent 가 아니라 innerText.
// 개행만 정규화하고 «앞뒤 공백은 건드리지 않는다» — 옛 .trim() 은 사용자가 넣은 들여쓰기를
// 조용히 지웠다. 다만 contenteditable 이 끝에 남기는 개행은 걷어낸다(타이핑 결과가 아니다).
function _cvbReadText(host) {
  return String(host.innerText ?? '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
}

// ⑷ 단일 커밋 choke point — blur / Escape / 딴 곳 클릭이 전부 여기로 모인다.
function _cvbEndEdit(block, host) {
  const hit = _cvbEditable(host, block);
  host.contentEditable = 'false';
  host.removeAttribute('draggable');
  host.style.outline = ''; host.style.outlineOffset = '';
  block.classList.remove('editing');
  const before = host._cvbBeforeText;
  const beforeDom = host._cvbBeforeDom;
  delete host._cvbBeforeText; delete host._cvbBeforeDom;
  /* #241 ✘2 — 라벨 앞 머리표(.lead-mark)는 글자가 아니다 · textContent 되돌림이 같이 지웠다(Esc 뒤 사라짐) ⇒ 되돌린 뒤 다시 앞에 */
  const _lead = host.querySelector(':scope > .lead-mark');
  const restore = () => { host.textContent = beforeDom; if (_lead) host.prepend(_lead); };
  // ★[1012t1K1] 캔버스 ＋ 가 만든 «임시 칸»(host._cvbTemp) — 데이터에 없던 요소다.
  //   빈 채로 나가면 «그냥 걷는다»(재렌더·히스토리·저장 없음 = 안 누른 것과 같다).
  const temp = host._cvbTemp === true;
  if (!hit) { if (temp) host.remove(); return; }       // 주소를 잃었으면 데이터는 건드리지 않는다
  const text = _cvbReadText(host);
  if (before === undefined || text === before) {      // 안 바뀌었으면 재렌더도 히스토리도 없다
    if (temp) { host.remove(); return; }
    if (beforeDom !== undefined) restore();
    return;
  }
  // 화면을 «편집 전»으로 되돌린 뒤 커밋한다 — 실패해도 화면과 데이터가 갈라진 채 남지 않는다.
  // ★[1012t1K1 · 이벨 D1] 임시 칸은 «편집 전» 화면에 없던 요소다 → 글자만 비우지 말고 «걷고» 커밋한다.
  //   남겨 두면 updateCanvasBlock 의 push-before 표본에 빈 <div class="cvb-card-desc"> 가 찍혀 꼭대기와 달라지고
  //   (무변화 중복 차단을 못 탄다) ＋ 커밋 한 번이 히스토리 «두 칸» — 두 번째 ⌘Z 가 화면 변화 없는 빈 걸음이 된다.
  if (temp) host.remove();
  else if (beforeDom !== undefined) restore();
  // 렌더러는 cards[idx] 가 없어도 `cards[idx] || {}` 로 «셀은 그린다» → 그리드가 cards 보다 길면
  // 화면에 보이는 칸의 index 가 배열 밖일 수 있다. patchCards 는 그걸 NOT_FOUND 로 막으므로
  // 그 «한 경우»에만 같은 API 의 cards 전체교체로 채워 넣는다(새 경로를 만들지는 않는다).
  let curLen = 0;
  try { const a = JSON.parse(block.dataset.cards || '[]'); if (Array.isArray(a)) curLen = a.length; } catch (_) {}
  let partial;
  if (hit.idx < curLen) {
    partial = { patchCards: [{ index: hit.idx, [hit.field]: text }] };
  } else {
    let arr = [];
    try { const a = JSON.parse(block.dataset.cards || '[]'); if (Array.isArray(a)) arr = a; } catch (_) {}
    while (arr.length <= hit.idx) arr.push({ title: '', desc: '', imgSrc: '', cellBg: '' });
    arr[hit.idx] = { ...arr[hit.idx], [hit.field]: text };
    partial = { cards: arr };
  }
  const r = window.updateCanvasBlock?.(block.id, partial);
  if (r && r.ok === false) {
    try { window.showToast?.(`카드 글자를 저장하지 못했습니다 — ${r.message || r.code}`); } catch (_) {}
  }
}

// 편집 진입. 클릭한 «글자 위치»에 캐럿을 세운다(텍스트 블록 더블클릭과 같은 방식).
function _cvbBeginEdit(block, hit, e) {
  const { host } = hit;
  if (host.contentEditable === 'true') return;
  host._cvbBeforeDom = host.textContent;
  // 안내문(.cvb-card-ph)은 «데이터가 아니라 힌트»다 — 비교 기준은 빈 문자열이고, 진입 시 비운다.
  const isPh = host.classList.contains('cvb-card-ph');
  host._cvbBeforeText = isPh ? '' : _cvbReadText(host);
  if (isPh) host.textContent = '';
  block.classList.add('editing');   // mousedown(block-drag.js:111)·dragstart(:1583) 가드가 이걸 본다
  host.contentEditable = 'true';
  host.setAttribute('draggable', 'false'); // 글자 드래그선택이 블록 드래그가 되지 않게
  host.style.outline = '2px dashed var(--ui-accent-primary, #3b82f6)';
  host.style.outlineOffset = '2px';
  host.focus();
  let range = null;
  if (e && document.caretRangeFromPoint) range = document.caretRangeFromPoint(e.clientX, e.clientY);
  if (!range || !host.contains(range.startContainer)) {
    range = document.createRange();
    range.selectNodeContents(host);
    range.collapse(false);
  }
  const sel = window.getSelection();
  sel.removeAllRanges(); sel.addRange(range);
}

// «.editing 고착» 자가치유 — 클래스만 믿지 않는다. 포커스된 요소가 DOM 에서 제거되면
// Chromium 은 blur 를 «안 준다» → 재렌더(.cvb-inner.innerHTML 교체)가 편집 요소를 떼어가면
// .editing 이 영영 남아 mousedown(block-drag.js:111)·dragstart 가드가 블록을 못 쓰게 만든다.
// 실제로 살아있는 contenteditable 이 없으면 스스로 걷어낸다.
function _cvbHealEditing(block) {
  if (!block.classList.contains('editing')) return;
  if (block.querySelector('[contenteditable="true"]')) return;
  block.classList.remove('editing');
}

// ⑸ block 자체에 «한 번만» 등록 — renderCanvas 가 매번 불러도 재등록되지 않는다.
//    (등록은 한 번이지만 «치유»는 매 렌더마다 해야 하므로 early return 앞에 둔다.)
function _bindCvbDblEdit(block) {
  _cvbHealEditing(block);
  if (block._cvbDblBound) return;
  block._cvbDblBound = true;
  block.addEventListener('dblclick', (e) => {
    _cvbHealEditing(block);
    // 앞선 커밋이 innerHTML 을 갈면 첫 클릭 타깃이 detach 돼 dblclick 타깃이 블록까지 올라온다
    // → 실제 화면 좌표에 «지금» 있는 요소를 먼저 본다(duo 와 같은 이유·같은 순서).
    const at = document.elementFromPoint?.(e.clientX, e.clientY);
    const hit = _cvbEditable(at, block) || _cvbEditable(e.target, block);
    if (!hit) {
      // ★★261019 현빈 — 「★그리드블럭에서 줄추가하는 것과 ★같은 로직이면 될 것 같은데
      //   ★굳이 (cvb-add-btn) 이거는 ★필요없지 않겠어?」
      //   ⇒ ★빈칸채우기 ＋ 단추를 ★없앴다(_cvbBlockMounts 의 want=[]).
      //   ★그런데 ★그 단추가 ★«빈 줄을 캔버스에서 만드는 ★유일한 입구»였다(실측) —
      //     ★_cvbEditable 은 ★«이미 있는» 글자 요소만 잡는다.
      //   ⇒ ★★입구만 ★옮긴다: ★빈 줄의 ★텍스트 영역(_cvbTextArea)을 ★더블클릭하면 ★만든다.
      //   ★한 영역에 ★빈 칸은 ★최대 ★하나다 — ★_cvbTextArea 는 ★«있는» 형제의 부모를 쓰므로
      //     ★둘 다 비면 ★영역이 ★null 이다(그때는 ★옛 ＋ 도 ★안 떴다). ⇒ ★첫 일치로 ★충분.
      //   ⛔★«요소 포함»으로 ★재면 ★안 된다 — ★실측(261019): ★빈 줄 자리의
      //     ★elementFromPoint 는 ★영역이 아니라 ★★블럭 자신('canvas-block selected')을 준다
      //     (★영역이 ★그 지점에서 ★맨 위가 ★아니다). ⇒ ★★«좌표가 ★영역 ★사각형 안인가»로 ★잰다.
      for (const w of _cvbMissingAll(block)) {
        const area = _cvbTextArea(block, w.idx, w.slot);
        if (!area) continue;
        const r = area.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
        e.stopPropagation();
        _cvbBeginAdd(block, w.idx, w.field, w.slot || null);
        return;
      }
      return;
    }
    e.stopPropagation();
    _cvbBeginEdit(block, hit, e);
  });
  block.addEventListener('blur', (e) => {
    const host = e.target?.closest?.(_CVB_EDIT_SEL);
    if (!host || host.contentEditable !== 'true') return;
    _cvbEndEdit(block, host);
  }, true);
  block.addEventListener('keydown', (e) => {
    const host = e.target?.closest?.(_CVB_EDIT_SEL);
    if (!host || host.contentEditable !== 'true') return;
    // Escape / ⌘Enter 는 «커밋하고 편집만 끝낸다»(duo 와 동일). blur 가 choke point 를 부른다.
    if (e.key === 'Escape') { e.preventDefault(); host.blur(); }
    else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); host.blur(); }
  });
}

/* ══ [1012t1K1] 캔버스 ＋ — 카드의 «빈 줄»(설명/제목)을 캔버스에서 만든다 (안 ㉠ · 데이터 형식 불변) ══════════
 * ★무엇: 제목만 있는 카드(기본)는 설명 줄 요소가 «아예 안 그려져서» 더블클릭할 곳이 없었다(우측 패널 textarea 만 길).
 *   ⇒ 카드 블럭이 골라져 있으면 빈 줄마다 ＋ 하나 · 누르면 그 자리에 «임시 칸»을 열고 기존 인라인 편집(_cvbBeginEdit)에 넘긴다.
 *   커밋은 기존 choke point(_cvbEndEdit → updateCanvasBlock patchCards) «한 길» — 빈 채로 나가면 임시 칸만 걷힌다.
 * ★＋ 는 블럭 «밖» 층 #cvb-plus-layer(#canvas-scaler 끝 · #canvas 의 형제)에 산다 — 그리드 G15 ＋(grid-block.js
 *   _gridPlusLayer) 와 같은 까닭(E65·RG5): 블럭 DOM 에 있으면 PNG·MCP·innerText·저장으로 샌다. 글리프도 CSS ::before.
 * ★뜨는 조건은 _cvbPlusShown «하나» · 어느 줄인지는 cvbMissingTextSlots «하나»(렌더와 같은 폴백). */
const CVB_PLUS_LAYER_ID = 'cvb-plus-layer';
const CVB_ADD_BTN_CLS = 'cvb-add-btn';
const _cvbPlusBtns = new Map();   // block → { sig, btns[] } — ＋ 가 떠 있는 블럭만

/* ══ [1017t1d3] 캔버스 ＋ — 카드그리드(gridCols×gridRows) 열·행 «성장»(그리드블럭 G15 선례의 짝) ══════
 * ★현빈 1017t1d3: 「그리드 블럭 보면 칼럼 추가를 할 수 있게 우측에도 있지 않니? 우측에도 추가해줘.」
 *   d3 재확인(2026-10-18)으로 가린 답: 위 cvbMissingTextSlots ＋(하단 중심 하나)는 ★«빈 줄 채우기»라
 *   title/desc 가 항상 세로로만 쌓여 우측에 채울 필드가 구조적으로 없었다 — ★진짜 선례는 gridCols/gridRows
 *   (카드 여러 장의 r×c 배치)뿐이고, 그건 지금 ★패널 피커(prop-canvas.js insertCanvasGrid)로만 늘었다.
 *   ⇒ 그리드블럭처럼 ★«늘리는» ＋ 를 캔버스 우측(열)·하단(행) 양쪽에 새로 둔다.
 * ★클래스를 CVB_ADD_BTN_CLS(빈칸 채우기)와 가른다 — 사용자·검사 모두 두 ＋ 를 헷갈리지 않게.
 *   ⛔grid-block.js 의 .grd-add-btn 도 재사용하지 않는다 — 문서 전체 개수를 전제단언하는 시험이 있다
 *   (tests/dom/grid-plus-g15-leak.dom.spec.js:38 `querySelectorAll('.grd-add-btn').length===2`).
 * ★층은 기존 #cvb-plus-layer 를 그대로 빌린다(새 층 안 만듦 — line-host.js 가 #grd-plus-layer 를 빌리는
 *   것과 같은 결, line-host.js:972).
 * ★상한 — d3 census 로 UI 피커(prop-canvas.js:134·prop-simple-card.js:541) 4×4 / API 검증(updateCanvasBlock
 *   :1437,1443) cols≤4·rows≤20 / 생성경로(makeCanvasBlock) 무제한, 세 곳이 불일치했다. 지디 판정(2026-10-18):
 *   ★«참값»=UI 피커의 4×4(사용자가 보는 값·이미 쓰임) — API·생성 경로 불일치는 ⛔이 묶음에서 안 건드린다(별건).
 *   ⇒ 아래 두 상수가 그 ★«한 자리»다 — 새 ＋ 의 disabled 판정이 이 값을 읽는다(숫자를 또 안 박는다). */
const CVB_GRID_MAX_COLS = 4;
const CVB_GRID_MAX_ROWS = 4;
const CVB_GRID_ADD_BTN_CLS = 'cvb-grid-add-btn';
const _cvbGridPlusBtns = new Map();   // block → { col, row } — ＋ 가 떠 있는 블럭만(그리드 _gridPlusBtns 와 같은 꼴)

function _cvbPlusLayer() {
  let L = document.getElementById(CVB_PLUS_LAYER_ID);
  if (L) return L;
  const scaler = document.getElementById('canvas-scaler');
  if (!scaler) return null;          // 스케일러 없는 하네스(단위 시험)에선 ＋ 없음
  L = document.createElement('div');
  L.id = CVB_PLUS_LAYER_ID;
  scaler.appendChild(L);
  return L;
}

function _cvbPlusShown(block) {
  return !!(block?.classList?.contains('selected')
    && block.dataset?.cardMode === 'simple'
    && !block.classList.contains('editing'));
}

// 지금 블럭 데이터에서 «빈 줄» 전부 — [{ idx, slot, field }]
function _cvbMissingAll(block) {
  let cards = [];
  try { const a = JSON.parse(block.dataset.cards || '[]'); if (Array.isArray(a)) cards = a; } catch (_) {}
  const n = (parseInt(block.dataset.gridCols) || 1) * (parseInt(block.dataset.gridRows) || 1);
  const out = [];
  for (let idx = 0; idx < n; idx++) {
    for (const m of cvbMissingTextSlots(cards[idx] || {}, block.dataset.labelPos || 'bottom', block.dataset.textHide, block.dataset.cardOrient || 'portrait')) {
      out.push({ idx, slot: m.slot, field: m.field });
    }
  }
  return out;
}

// 빈 줄의 «텍스트 영역» = 같은 카드·같은 슬롯에 «있는» 글자 요소의 부모(빈 줄은 한쪽만 비었으니 다른 쪽이 늘 있다).
//   ⇒ 렌더 DOM 에 표식을 새로 달지 않는다(블럭 바이트 불변).
function _cvbTextArea(block, idx, slot) {
  for (const el of block.querySelectorAll('.cvb-card-title, .cvb-card-desc')) {
    if (el.dataset.cardIdx === String(idx) && (el.dataset.slot || '') === (slot || '')) return el.parentElement;
  }
  return null;
}

function _cvbBlockMounts(block) {
  _cvbBindPlusObserver(block);
  // ★★261019 현빈 — ★빈칸채우기 ＋(.cvb-add-btn)는 ★더 안 띄운다.
  //   ★입구는 ★_bindCvbDblEdit 의 ★«빈 칸 더블클릭»으로 ★옮겼다(기능은 그대로).
  //   ⛔_cvbMissingAll 은 ★죽지 않았다 — ★그 더블클릭 판정이 ★여전히 ★쓴다.
  //   ★성장 ＋(.cvb-grid-add-btn)는 ★별도 자(_syncCvbGridAddBtns)라 ★여기 영향 없다.
  const want = [];
  if (!want.length) { _dropCvbPlus(block); return; }
  const L = _cvbPlusLayer();
  if (!L) return;
  const sig = want.map(w => `${w.idx}:${w.slot || ''}:${w.field}`).join('|');
  let p = _cvbPlusBtns.get(block);
  // ⛔같은 목록이면 갈아끼우지 않는다(마우스 밑 노드를 빼지 않는다 — grid G15 2026-10-04 실측과 같은 까닭)
  if (!p || p.sig !== sig || p.btns.some(b => !b.isConnected)) {
    _dropCvbPlus(block);
    p = { sig, btns: want.map(w => _makeCvbAddBtn(block, w)) };
    L.append(...p.btns);
    _cvbPlusBtns.set(block, p);
  }
  _placeCvbAddBtns(block);
  _startCvbPlusRaf();
}
function _syncCvbAddBtns(block) { try { _cvbBlockMounts(block); } catch (_) {} }

function _dropCvbPlus(block) {
  const p = _cvbPlusBtns.get(block);
  if (p) p.btns.forEach(b => b.remove());
  _cvbPlusBtns.delete(block);
}

// 블럭마다 한 번 — class 가 바뀌면(골라짐·풀림·편집 진입/끝) 다시 맞춘다. 층은 #canvas 밖이라 자동저장 감시에 안 걸린다.
const _cvbPlusBound = new WeakSet();
function _cvbBindPlusObserver(block) {
  if (!block?.addEventListener || _cvbPlusBound.has(block) || typeof MutationObserver !== 'function') return;
  _cvbPlusBound.add(block);
  let was = _cvbPlusShown(block);
  new MutationObserver(() => {
    const now = _cvbPlusShown(block);
    if (now === was) return;
    was = now;
    _syncCvbAddBtns(block);
    _syncCvbGridAddBtns(block);   // ★1017t1d3 — 같은 관측자가 두 ＋ 묶음을 같이 맞춘다(조건이 같다 — _cvbPlusShown)
  }).observe(block, { attributes: true, attributeFilter: ['class'] });
}

// 떠 있는 동안만 도는 rAF — 배율·스크롤·재렌더·삭제를 따라간다(grid _startGridPlusRaf 꼴).
let _cvbPlusRaf = 0;
function _startCvbPlusRaf() {
  if (_cvbPlusRaf || typeof requestAnimationFrame !== 'function') return;
  const loop = () => {
    _cvbPlusRaf = 0;
    for (const blk of [..._cvbPlusBtns.keys()]) {
      if (!blk.isConnected || !_cvbPlusShown(blk)) { _dropCvbPlus(blk); continue; }
      _placeCvbAddBtns(blk);
    }
    if (_cvbPlusBtns.size) _cvbPlusRaf = requestAnimationFrame(loop);
  };
  _cvbPlusRaf = requestAnimationFrame(loop);
}

// 자리 = 텍스트 영역 «아래 변 가운데»(CSS transform 이 중심을 그 점에 둔다). 좌표 = 스케일러 로컬(grid _placeGridAddBtns 와 같은 식).
function _placeCvbAddBtns(block) {
  const p = _cvbPlusBtns.get(block);
  const scaler = p && p.btns[0]?.parentElement?.parentElement;
  if (!p || !scaler) return;
  const sr = scaler.getBoundingClientRect();
  const scale = (window.currentZoom || 40) / 100;
  for (const b of p.btns) {
    const area = _cvbTextArea(block, parseInt(b.dataset.cvbIdx, 10), b.dataset.cvbSlot || null);
    if (!area) { if (b.style.display !== 'none') b.style.display = 'none'; continue; }
    if (b.style.display) b.style.display = '';
    const r = area.getBoundingClientRect();
    const l = ((r.left + r.right) / 2 - sr.left) / scale + 'px';
    const t = (r.bottom - sr.top) / scale + 'px';
    if (b.style.left !== l) b.style.left = l;
    if (b.style.top !== t) b.style.top = t;
  }
}

function _makeCvbAddBtn(block, w) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = CVB_ADD_BTN_CLS;
  if (block.id) btn.dataset.cvbFor = block.id;
  btn.dataset.cvbIdx = String(w.idx);
  btn.dataset.cvbField = w.field;
  btn.dataset.cvbSlot = w.slot || '';
  const label = /^title/.test(w.field) ? '줄 추가 (제목)' : '줄 추가 (설명)';
  btn.title = label;
  btn.setAttribute('aria-label', label);
  // ⛔캔버스 쪽 손(마키·팬·선택 해제)으로 새지 않게 · 포커스를 뺏지 않게(grid _makeGridAddBtn 꼴)
  btn.addEventListener('mousedown', e => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('dblclick', e => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('click', e => {
    e.stopPropagation(); e.preventDefault();
    _cvbBeginAdd(block, w.idx, w.field, w.slot || null);
  });
  return btn;
}

/* ══ [1017t1d3] 열·행 성장 ＋ — 몸통(그리드 _syncGridAddBtns/_makeGridAddBtn/_placeGridAddBtns/gridAddAtEnd 짝) ══ */

// 블럭마다 한 번 — 떠 있으면(두 버튼이 아직 없거나 끊겼으면) 새로 만들고, 상한에 따라 disabled·자리를 맞춘다.
function _syncCvbGridAddBtns(block) {
  if (!block?.addEventListener) return;
  let p = _cvbGridPlusBtns.get(block);
  if (!_cvbPlusShown(block) || !block.isConnected) { _dropCvbGridPlus(block); return; }
  const L = _cvbPlusLayer();
  if (!L) return;
  // ⛔이미 떠 있으면 갈아끼우지 않는다(마우스 밑 노드를 빼지 않는다 — grid G15 2026-10-04 실측과 같은 까닭)
  if (!p || !p.col.isConnected || !p.row.isConnected) {
    _dropCvbGridPlus(block);
    p = { col: _makeCvbGridAddBtn(block, 'col'), row: _makeCvbGridAddBtn(block, 'row') };
    L.append(p.col, p.row);
    _cvbGridPlusBtns.set(block, p);
  }
  const nC = parseInt(block.dataset.gridCols) || 1, nR = parseInt(block.dataset.gridRows) || 1;
  const full = { col: nC >= CVB_GRID_MAX_COLS, row: nR >= CVB_GRID_MAX_ROWS };   // ★상한 판정은 이 한 줄 — grid 와 같은 결
  for (const b of [p.col, p.row]) b.disabled = !!full[b.dataset.cvbGridAdd];
  _placeCvbGridAddBtns(block);
  _startCvbGridPlusRaf();
}
function _dropCvbGridPlus(block) {
  const p = _cvbGridPlusBtns.get(block);
  if (p) { p.col.remove(); p.row.remove(); }
  _cvbGridPlusBtns.delete(block);
}

// 떠 있는 동안만 도는 rAF — 배율·스크롤·재렌더·삭제를 따라간다(grid _startGridPlusRaf 꼴 그대로).
let _cvbGridPlusRaf = 0;
function _startCvbGridPlusRaf() {
  if (_cvbGridPlusRaf || typeof requestAnimationFrame !== 'function') return;
  const loop = () => {
    _cvbGridPlusRaf = 0;
    for (const blk of [..._cvbGridPlusBtns.keys()]) {
      if (!blk.isConnected || !_cvbPlusShown(blk)) { _dropCvbGridPlus(blk); continue; }
      _placeCvbGridAddBtns(blk);
    }
    if (_cvbGridPlusBtns.size) _cvbGridPlusRaf = requestAnimationFrame(loop);
  };
  _cvbGridPlusRaf = requestAnimationFrame(loop);
}

/* 자리 = 블럭 자신의 바운딩박스 기준(그리드 G15 의 «자식 없을 때» 가지와 같다 — 카드 블럭엔 G19 자식 그릇이 없다):
 *   오른쪽(열) = (블럭 오른쪽 끝, 블럭 세로 가운데) · 중심을 기준점에(transform translate(-50%,-50%)).
 *   아래(행)  = (블럭 가로 가운데, 블럭 아래 끝) · 왼쪽으로 반 칸만(transform translateX(-50%)).
 * 좌표 = 스케일러 로컬 — 기존 _placeCvbAddBtns 와 같은 식(zoom 재확인 ⒉: 이미 같은 식이라 안전 재사용).
 *
 * ★1018 버그(태양·지디 가름 · card-canvas-add-line A1~A4b·A8) — 기본 생성 상태(gridCols=1·gridRows=1·
 *   카드 하나)에서 행 성장 ＋(블럭 바닥 가운데)와 빈칸 채우기 ＋(그 카드 텍스트 영역 바닥 가운데)가
 *   «같은 점»에 겹친다 — 카드가 하나면 카드 중심=블럭 중심이고, labelPos='bottom'(기본)이면 텍스트
 *   영역 바닥=블럭 바닥이기 때문. ⇒ DOM 에 나중에 붙는 행 성장 ＋(_syncCvbGridAddBtns 가
 *   _syncCvbAddBtns 뒤에 돈다 — :474,1139)가 ★위에 덮여 elementFromPoint 가 행 성장 ＋ 를 집고,
 *   빈칸 채우기 ＋ 가 영영 못 눌린다.
 * ★고침 — 행 성장 ＋ 의 자리만 비킨다(⛔빈칸 채우기 ＋ 의 자리는 안 건드린다 — 그게 먼저 있던,
 *   이미 쓰이는 기능이다. 새 기능이 비켜야 한다): 놓기 «직전»에 기존 빈칸 채우기 ＋ 들의 자리
 *   (스케일러 로컬 — 같은 좌표계)와 겹치는지 보고, 겹치면 가로로 한 칸(지름+여유) 민다.
 * ⚠️첫 손질 — 겹침 문턱(40px)·민 거리(50px)는 소스로만 재서 정한 값이다. 실 DOM(태양 인텔)에서
 *   시각 확인 뒤 조정이 필요할 수 있다. */
const CVB_GRID_ROW_DODGE_PX = 50;   // ★버튼 지름 40 + 여유 10 — 겹치면 이만큼 가로로 민다
function _placeCvbGridAddBtns(block) {
  const p = _cvbGridPlusBtns.get(block);
  const scaler = p && p.col.parentElement && p.col.parentElement.parentElement;
  if (!p || !scaler) return;
  const sr = scaler.getBoundingClientRect();
  const scale = (window.currentZoom || 40) / 100;
  const br = block.getBoundingClientRect();
  const put = (b, x, y) => { const l = (x - sr.left) / scale + 'px', t = (y - sr.top) / scale + 'px'; if (b.style.left !== l) b.style.left = l; if (b.style.top !== t) b.style.top = t; };
  put(p.col, br.right, (br.top + br.bottom) / 2);

  let rowX = (br.left + br.right) / 2;
  const rowY = br.bottom;
  /* ★★261019 — ★★비킴을 ★★없앴다(현빈 「★로우추가하는 ＋는 ★위치가 ★이상한데? ★중앙이 ★아니지 않니?」).
       ★경위를 ★적는다 — ★★내가 ★한 번 ★과하게 ★고쳤다:
       ⑴ ★빈칸채우기 ＋(.cvb-add-btn)를 ★없애고 ★입구를 ★«빈 칸 ★더블클릭»으로 ★옮겼다.
       ⑵ ★행 ＋ 를 ★translate(-50%,-50%) 로 ★통일하자 ★위 절반 20px 이 ★텍스트 영역에 ★들어왔다.
       ⑶ ★실측하니 ★«글자 아래 띠 ★가운데» 한 점이 ★버튼에 ★덮였다 ⇒ ★★비킴을 ★되살렸다.
       ⑷ ★★그런데 ★그 처방이 ★틀렸다 — ★★내 더블클릭 판정은 ★★«영역 ★사각형 ★안 ★아무 데나»다.
          ★영역 ★≈144×46 · ★버튼이 ★가리는 ★부분 ★≈40×20 ⇒ ★★나머지 ★어디를 ★눌러도 ★열린다.
          ⇒ ★★비킬 ★까닭이 ★없었고, ★비키니 ★★현빈 눈에 ★«중앙이 ★아닌» ★꼴이 ★됐다.
       ⇒ ★★행 ＋ 는 ★★언제나 ★블럭 ★하단 ★가로 ★가운데다(열 ＋ 와 ★대칭).
       ⛔CVB_GRID_ROW_DODGE_PX 는 ★이제 ★안 쓴다 — ★되살릴 일이 ★생기면 ★위 ⑷를 ★먼저 ★읽어라. */
  put(p.row, rowX, rowY);
}

// ＋ 글리프 = CSS ::before «+»(그리드·빈칸채우기 ＋ 와 같은 꼴) — 글자 노드 없음(E65).
function _makeCvbGridAddBtn(block, axis) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = CVB_GRID_ADD_BTN_CLS;
  btn.dataset.cvbGridAdd = axis;
  if (block.id) btn.dataset.cvbGridFor = block.id;
  const label = axis === 'col' ? '열 추가' : '행 추가';
  btn.title = label;
  btn.setAttribute('aria-label', label);
  // ⛔캔버스 쪽 손(마키·팬·선택 해제)으로 새지 않게 — mousedown/dblclick 을 여기서 멈춘다(grid _makeGridAddBtn 꼴)
  btn.addEventListener('mousedown', e => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('dblclick', e => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('click', e => {
    e.stopPropagation(); e.preventDefault();
    if (btn.disabled) return;
    _cvbGridAddAtEnd(block, axis);
  });
  return btn;
}

/* ＋ 한 번 = 끝에 열(axis 'col') 또는 행(axis 'row') 하나. 상한이면 아무것도 안 한다(grid gridAddAtEnd 꼴).
 * ★뮤테이션은 insertCanvasGrid(prop-canvas.js:344-358) «재사용» — d3 재확인 ⒉: 그 함수가 dataset.gridCols/
 *   gridRows·cards 길이를 실제로 같이 바꾸고 renderCanvas 를 완전히 다시 불러(⒊: gridCols===1 전용 CSS 폭
 *   분기(:808-816 대역)도 그 재렌더가 그대로 흡수한다 — 부분 패치 지름길 없음).
 * ★pushHistory — ★«변경 전»(그리드식)으로 부른다. insertCanvasGrid 자신의 «후» 호출(prop-canvas.js:356)은
 *   그대로 둔다(별건 — 그 함수의 다른 호출자인 패널 피커까지 바꾸는 건 범위 밖). 이 둘이 한 클릭에 같이 돌아도
 *   ⌘Z 가 두 칸을 먹지 않는다: 이 호출(«전» 상태)은 직전 액션이 이미 찍은 히스토리 꼭대기와 글자 하나 다르지
 *   않아 pushHistory 의 무변화 중복차단(js/history.js:250-256)에 걸려 조용히 버려지고, 실제로 쌓이는 건
 *   insertCanvasGrid 내부의 «후» 호출(=바뀐 뒤 상태) 하나뿐이다 — js/CLAUDE.md 히스토리 규약의 ⑴ 이음매
 *   (바뀌기 전 상태가 «빠진 칸»으로 남는 꼴)가 아니다. */
function _cvbGridAddAtEnd(block, axis) {
  const nC = parseInt(block.dataset.gridCols) || 1, nR = parseInt(block.dataset.gridRows) || 1;
  const nextC = axis === 'col' ? nC + 1 : nC;
  const nextR = axis === 'row' ? nR + 1 : nR;
  if (nextC > CVB_GRID_MAX_COLS || nextR > CVB_GRID_MAX_ROWS) return false;   // 상한 — 버튼은 disabled 로 이미 막지만 직접호출 대비
  window.pushHistory?.(axis === 'col' ? '카드 열 추가' : '카드 행 추가');
  window.insertCanvasGrid?.(block, nextC, nextR);
  return true;
}
window.cvbGridAddAtEnd = _cvbGridAddAtEnd;   // ★grid 의 window.gridAddAtEnd 와 같은 결 — CDP·시험이 직접 부를 수 있게

// ＋ → 그 영역에 «임시 칸»(제목이면 맨 앞, 설명이면 맨 뒤)을 열고 기존 인라인 편집에 넘긴다.
function _cvbBeginAdd(block, idx, field, slot) {
  if (!_CVB_EDIT_FIELDS.includes(field)) return;
  const area = _cvbTextArea(block, idx, slot);
  if (!area) return;
  const isTitle = /^title/.test(field);
  // 글꼴 크기·정렬·색은 렌더(renderCanvas/_appendCardTexts)와 같은 차례로 고른다:
  //   카드 슬롯색(titleColorTop 등) → 블럭색(dataset.titleColor/descColor) → 영역 바탕 휘도 자동(cvbAutoTextColor 한 자리).
  //   임시 칸은 커밋 순간 재렌더로 갈리므로, 여기 색은 «쓰는 동안» 보이는 색이다 — 그래서 ★재렌더가 고를 색과 같아야 한다.
  let card = {};
  try { const a = JSON.parse(block.dataset.cards || '[]'); if (Array.isArray(a) && a[idx]) card = a[idx]; } catch (_) {}
  const size = isTitle ? (parseInt(block.dataset.titleSize) || 20) : (parseInt(block.dataset.descSize) || 14);
  const align = block.dataset.textAlign || 'left';
  const slotKey = (isTitle ? 'titleColor' : 'descColor') + (slot === 'top' ? 'Top' : slot === 'bottom' ? 'Bottom' : '');
  /* ★★1020t1c — ★fallback 은 ★«밴드 색»이다. ⛔여기에 '#1a1a1a'/'#555555' 를 ★다시 박지 마라:
       렌더러(cell·slot)는 휘도를 못 잴 때 ★밴드 색으로 떨어지므로, 손으로 박으면 ★어두운 밴드에서
       ★기존 줄(흰 글자) ↔ ★새 줄(검은 글자)로 ★갈린다(현빈 보고 261020 · 21꼴 중 4꼴). */
  const _textBg = block.dataset.textBg || '#f5f5f5';
  const _band = isTitle
    ? (block.dataset.titleColor || cvbAutoTextColor(_textBg, 'title', '#1a1a1a'))
    : (block.dataset.descColor  || cvbAutoTextColor(_textBg, 'desc',  '#555555'));
  const auto = cvbAutoTextColor(area.style.backgroundColor || '', isTitle ? 'title' : 'desc', _band);
  const color = (slot && card[slotKey]) || (isTitle ? block.dataset.titleColor : block.dataset.descColor) || auto;
  const host = document.createElement('div');
  host.className = isTitle ? 'cvb-card-title' : 'cvb-card-desc';
  host.dataset.cardIdx = String(idx);
  host.dataset.field = field;
  if (slot) host.dataset.slot = slot;
  host.style.cssText = _cvbTextCss(isTitle ? 'title' : 'desc', size, color, align);
  if (isTitle) _cvbTitleTypo(block, [host]);   // #206 — 임시 칸도 렌더와 같은 꼴
  host._cvbTemp = true;
  if (isTitle) area.insertBefore(host, area.firstChild); else area.appendChild(host);
  _cvbBeginEdit(block, { host, idx, field });
}

// 카드 이미지 영역 더블클릭 → 파일 피커로 card.imgSrc 추가/교체
// (image-handling.js:506 triggerAssetUpload + loadImageToAsset FileReader 미러)
function _triggerCvbCardImage(block, idx) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = e => {
    const file = e.target.files && e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 10 * 1024 * 1024) { alert('이미지 파일은 10MB 이하만 업로드할 수 있습니다.'); return; }
    const reader = new FileReader();
    reader.onload = async ev => {
      const src = await window.grdAssetSrcFor(block, ev.target.result); if (!src) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
      cvbSetCardImages(block, [idx], src);
      if (block.classList.contains('selected') && window.showSimpleCardProperties) window.showSimpleCardProperties(block);
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

/* 카드 그림 쓰기 한 몸 — 옛 카드별 그림 길(_triggerCvbCardImage)과 고른 카드 패널 «그림 넣기»(79 리뷰1 ③)가 같이 쓴다.
   dataset 을 바로 쓴다(updateCanvasBlock 검사 밖 — grdAssetSrcFor 가 저장소 못 쓸 때 큰 data URL 로 떨어져도 옛 길처럼 들어감) · 맞춤 없으면 cover · 다시 그림·이력·자동저장 한 번. */
function cvbSetCardImages(block, idxs, src) {
  const cards = JSON.parse(block.dataset.cards || '[]');
  idxs.forEach(i => { if (!cards[i]) cards[i] = {}; cards[i].imgSrc = src; if (!cards[i].imgFit) cards[i].imgFit = 'cover'; });
  block.dataset.cards = JSON.stringify(cards);
  window.renderCanvas?.(block);
  window.pushHistory?.('카드 이미지');
  window.scheduleAutoSave?.();
}

// 이미지 없는 placeholder 영역에도 더블클릭=이미지 추가 배선
function _bindCvbImgPlaceholder(div, block, idx) {
  div.style.cursor = 'pointer';
  div.style.pointerEvents = 'auto';
  div.title = '더블클릭하여 이미지 추가';
  div.addEventListener('dblclick', e => {
    e.stopPropagation();
    e.preventDefault();
    _triggerCvbCardImage(block, idx);
  });
}

function _bindCvbImgDrag(imgDiv, block, idx) {
  if (!imgDiv.style.position) imgDiv.style.position = 'relative';
  imgDiv.style.pointerEvents = 'auto';
  imgDiv.style.cursor = 'default';

  // 블록 선택된 상태에서 단일 클릭 → 편집 모드 진입 (블록 선택 안된 경우 버블 허용)
  imgDiv.addEventListener('click', function(e) {
    if (imgDiv._cvbAssetEdit) return;
    if (!block.classList.contains('selected')) return;
    e.stopPropagation();
    _enterCvbImgEditMode(imgDiv, block, idx);
  });

  // 더블클릭 → 이미지 편집 모드 (일반 에디터 관행: 더블클릭=크롭/이동 편집).
  // 이미지 교체는 프로퍼티 패널의 카드별 '이미지 교체' 버튼으로 (기존 더블클릭=교체에서 이관).
  /* #242(T2-15510-14) — 더블클릭 = 에셋 블럭과 같은 편집기(경계선·모서리/변 손잡이·고스트·정렬 · enterImageEditMode) · 한 번 클릭(블럭 고른 채) = 옛 위치·휠 확대 그대로.
     더블클릭의 첫 클릭이 옛 모드를 열었으면 닫고 들어간다. */
  imgDiv.addEventListener('dblclick', function(e) {
    e.stopPropagation();
    e.preventDefault();
    imgDiv._cvbExit?.();
    if (!_enterCvbImgAssetEdit(imgDiv, block, idx)) _enterCvbImgEditMode(imgDiv, block, idx);   // 그림 없음·편집기 없음 = 옛 길
  });
}

/* #242 — 카드 그림(background-image div)을 에셋 편집기로 — 섹션 배경과 같은 «대역(proxy)» 꼴(image-handling.js enterSectionBgEditMode).
   ★대역은 블럭 «바로 아래»(카드 층 .cvb-inner 밖)에 둔다 — 카드 층은 scale 로 줄어 있어 그 안에 두면 편집기 손잡이 셈(캔버스 줌만 앎)이 어긋난다.
   ★모델 = card.imgScale(%, 100~400 · 없음 = imgFit cover/contain) · card.imgX/imgY(background-position %) — 편집기 px 를 나올 때 그 셋으로 옮긴다
     (모델이 못 담는 것: 기준보다 작게 · 400% 넘게 · 회전 = 막힘 · 회전 존 0). 색보정은 옛 한 번 클릭 모드 몫(대역 그림에 쓰면 사라짐) = 이 편집기에선 끔. */
function _enterCvbImgAssetEdit(imgDiv, block, idx) {
  if (imgDiv._cvbAssetEdit || typeof window.enterImageEditMode !== 'function') return false;
  let card; try { card = JSON.parse(block.dataset.cards || '[]')[idx]; } catch (_) { return false; }
  if (!card?.imgSrc) return false;
  const z = (window.currentZoom || 100) / 100, bR = block.getBoundingClientRect(), r = imgDiv.getBoundingClientRect();
  const W = r.width / z, H = r.height / z;
  if (!(W > 0 && H > 0)) return false;
  imgDiv._cvbAssetEdit = true;
  const proxy = document.createElement('div');
  proxy.className = 'cvb-img-proxy';
  proxy.style.cssText = `position:absolute;left:${(r.left - bR.left) / z - block.clientLeft}px;top:${(r.top - bR.top) / z - block.clientTop}px;width:${W}px;height:${H}px;z-index:20;`;
  proxy.innerHTML = '<div class="asset-img-clip"><img class="asset-img" draggable="false"></div>';
  ['click', 'dblclick', 'mousedown'].forEach((t) => proxy.addEventListener(t, (e) => e.stopPropagation()));   // 블럭 고르기·끌기로 새지 않게
  const img = proxy.querySelector('.asset-img');
  const prevBg = imgDiv.style.backgroundImage;
  const done = () => { proxy.remove(); imgDiv.style.backgroundImage = prevBg; imgDiv._cvbAssetEdit = false; };
  img.onerror = done;
  img.onload = () => {
    if (!imgDiv._cvbAssetEdit) return;
    const nw = img.naturalWidth || W, nh = img.naturalHeight || H;
    const coverW = nw * Math.max(W / nw, H / nh), containW = nw * Math.min(W / nw, H / nh);
    const baseW = card.imgFit === 'contain' ? containW : coverW;
    const sc = Math.max(1, (Number(card.imgScale) || 100) / 100);
    const w0 = sc > 1 ? W * sc : baseW, h0 = w0 * nh / nw;
    const x0 = (W - w0) * (card.imgX ?? 50) / 100, y0 = (H - h0) * (card.imgY ?? 50) / 100;
    proxy.dataset.imgW = w0;
    proxy.dataset.imgX = x0;
    proxy.dataset.imgY = y0;
    imgDiv.style.backgroundImage = 'none';   // 두 겹 그림 0 — 편집 중엔 대역이 그린다
    const clamp = (v) => Math.round(Math.max(0, Math.min(100, v)) * 10) / 10;
    window.enterImageEditMode(proxy, {
      noRotate: true, noColorAdjust: true, historyLabel: '카드 이미지 크기',
      beforeCommit: (p) => {
        const w = parseFloat(p.dataset.imgW) || w0, x = parseFloat(p.dataset.imgX) || 0, y = parseFloat(p.dataset.imgY) || 0;
        /* 샤샤 리뷰 #5 — 열고 닫기만(크기·자리 그대로) = 카드 모델 손 0: imgX/imgY 50 새로 박지 않음 → data-cards 바이트 같음 · 이력 칸 0(pushHistory 무변 차단) */
        if (Math.abs(w - w0) <= 0.5 && Math.abs(x - x0) <= 0.5 && Math.abs(y - y0) <= 0.5) { done(); return; }
        try {
          const arr = JSON.parse(block.dataset.cards || '[]'), c = arr[idx];
          if (c) {
            if (Math.abs(w - baseW) <= 0.5) delete c.imgScale; else c.imgScale = Math.min(400, Math.max(100, Math.round(w / W * 100)));
            const fw = c.imgScale > 100 ? W * c.imgScale / 100 : baseW, fh = fw * nh / nw;   // 모델이 실제로 그릴 크기
            c.imgX = Math.abs(W - fw) > 0.5 ? clamp(x / (W - fw) * 100) : 50;
            c.imgY = Math.abs(H - fh) > 0.5 ? clamp(y / (H - fh) * 100) : 50;
            block.dataset.cards = JSON.stringify(arr);
            done();
            imgDiv.style.backgroundSize = _cvbBackgroundSize(c);
            imgDiv.style.backgroundPosition = `${c.imgX}% ${c.imgY}%`;
            return;
          }
        } catch (_) {}
        done();
      },
      afterExit: () => { if (block.classList.contains('selected')) window.showCanvasProperties?.(block); },
    });
  };
  block.appendChild(proxy);
  img.src = card.imgSrc;
  return true;
}

function _enterCvbImgEditMode(imgDiv, block, idx) {
  if (imgDiv._cvbEditing) return;
  imgDiv._cvbEditing = true;

  // ★색상 조정 — 에셋 이미지와 «같은 몸짓»: 편집 모드에 들어가면 패널이 뜨고, 나가면 닫힌다
  //   (image-handling.js enterImageEditMode 끝 / exitImageEditMode 와 동일 규약).
  //   카드는 dataset 이 재렌더로 날아가므로 onChange 로 card.adj 에 되쓴다 — 여기가 «정본».
  //   ★꾸밈(외곽선·힌트) «앞»에 연다 — 이 패널이 여는 때 찍는 시작 표본에 꾸밈이 실리면 나올 때 캔버스가 달라 열고 닫기만 해도 이력 한 칸(샤샤 리뷰 #5)
  window.showColorAdjustPanel?.(imgDiv, {
    onChange: (adj) => {
      try {
        const arr = JSON.parse(block.dataset.cards || '[]');
        if (arr[idx]) { arr[idx].adj = { ...adj }; block.dataset.cards = JSON.stringify(arr); }
      } catch (_) {}
    },
  });

  imgDiv.style.cursor = 'grab';
  imgDiv.style.outline = '2px solid var(--color-handle, #1592fe)';
  imgDiv.style.outlineOffset = '-2px';

  const hint = document.createElement('div');
  hint.style.cssText = 'position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.65);color:#fff;font-size:10px;padding:3px 10px;border-radius:4px;pointer-events:none;white-space:nowrap;z-index:10;';
  // 확대 100%(cover)면 이동 여백이 거의 없어 드래그가 무효과로 느껴짐(현빈 리포트) —
  // 상황 인지형 안내: 줌 전엔 '휠로 확대'를 앞세우고, 확대 후 일반 안내로 전환(onWheel에서 갱신).
  const _updateHint = () => {
    let s = 100;
    try { s = Math.max(100, parseInt(JSON.parse(block.dataset.cards || '[]')[idx]?.imgScale) || 100); } catch (_) {}
    hint.textContent = s <= 100
      ? '휠로 확대하면 위치를 조절할 수 있어요 · ESC 종료'
      : '드래그 이동 · 휠 확대/축소 · ESC/바깥클릭 종료';
  };
  _updateHint();
  imgDiv.appendChild(hint);

  let _wheelDirty = false; // 휠 줌 변경 여부 — 종료 시 한 번만 history push

  const exitMode = () => {
    if (!imgDiv._cvbEditing) return;
    imgDiv._cvbEditing = false;
    imgDiv._cvbExit = null;
    imgDiv.style.cursor = 'default';
    imgDiv.style.outline = '';
    imgDiv.style.outlineOffset = '';   // 샤샤 리뷰 #5 — 들어갈 때 단 −2px 이 남으면 캔버스 바이트가 바뀌어 열고 닫기만 해도 이력 한 칸
    hint.remove();
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('mousedown', onOutside, true);
    imgDiv.removeEventListener('mousedown', onDragStart);
    imgDiv.removeEventListener('wheel', onWheel);
    window.hideColorAdjustPanel?.();
    if (_wheelDirty) { window.pushHistory?.('카드 이미지 확대'); window.scheduleAutoSave?.(); }
  };
  imgDiv._cvbExit = exitMode;   // #242 — 더블클릭(에셋 편집기)이 이 옛 모드를 닫는 문


  const onKey = (e) => {
    if (e.key === 'Escape') { exitMode(); return; }
    // 편집모드 중 Backspace/Delete = 이 카드의 이미지만 제거.
    // capture+stopImmediatePropagation으로 전역 '블록 삭제' 단축키 선점 —
    // 이미지 지우려다 카드블럭 통삭제되던 사고(현빈 리포트) 방지.
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      e.stopImmediatePropagation();
      exitMode();
      try {
        const arr = JSON.parse(block.dataset.cards || '[]');
        if (arr[idx]) {
          arr[idx].imgSrc = '';
          delete arr[idx].imgX; delete arr[idx].imgY; delete arr[idx].imgScale; // 위치/줌도 초기화
          block.dataset.cards = JSON.stringify(arr);
          window.renderCanvas?.(block);
          window.pushHistory?.('카드 이미지 제거');
          window.scheduleAutoSave?.();
          window.showToast?.('카드 이미지 제거됨');
        }
      } catch (_) {}
    }
  };
  // capture 단계 등록 — 전역(bubble) 삭제 핸들러보다 먼저 실행되어야 선점 가능
  document.addEventListener('keydown', onKey, true);

  // 바깥 클릭 종료 — 일반 에디터 관행 (ESC와 동일 동작)
  const onOutside = (e) => {
    if (e.target.closest?.('#color-adjust-panel')) return; // 색상 조정 패널 클릭은 편집 모드 유지
    if (!imgDiv.contains(e.target)) exitMode();
  };
  setTimeout(() => document.addEventListener('mousedown', onOutside, true), 0);

  // 휠 = 이미지 확대/축소(imgScale 100~400) — 패널 '확대' 슬라이더와 같은 필드라 상호 동기
  const onWheel = (we) => {
    we.preventDefault();
    we.stopPropagation();
    const arr = JSON.parse(block.dataset.cards || '[]');
    const c = arr[idx];
    if (!c) return;
    const cur  = Math.min(400, Math.max(100, parseInt(c.imgScale) || 100));
    const next = Math.min(400, Math.max(100, cur - Math.sign(we.deltaY) * 5));
    if (next === cur) return;
    c.imgScale = next;
    block.dataset.cards = JSON.stringify(arr);
    _updateHint();
    imgDiv.style.backgroundSize = _cvbBackgroundSize(c);
    _wheelDirty = true;
  };
  imgDiv.addEventListener('wheel', onWheel, { passive: false });

  const onDragStart = (e) => {
    e.stopPropagation();
    e.preventDefault();

    const cards = JSON.parse(block.dataset.cards || '[]');
    const c = cards[idx] || {};
    const startMouseX = e.clientX;
    const startMouseY = e.clientY;
    const startImgX = c.imgX ?? 50;
    const startImgY = c.imgY ?? 50;
    let curX = startImgX;
    let curY = startImgY;

    imgDiv.style.cursor = 'grabbing';

    const _hist = window.beginDragHistory?.('카드 이미지 위치');
    const onMove = (me) => {
      const scale = block._cvbScale || 1;
      /* ★«시작 상태»를 여기서 1회 찍는다 — 끝 상태는 onUp 의 pushHistory. 드래그는 «양쪽 끝»을
         다 남겨야 삽입(push-before) 뒤 첫 드래그에서 ⌘Z 가 삽입까지 먹지 않는다(js/drag-history.js). */
      _hist?.arm((me.clientX - startMouseX) / scale, (me.clientY - startMouseY) / scale);
      curX = Math.max(0, Math.min(100, startImgX - (me.clientX - startMouseX) / scale * 0.1));
      curY = Math.max(0, Math.min(100, startImgY - (me.clientY - startMouseY) / scale * 0.1));
      imgDiv.style.backgroundPosition = `${curX}% ${curY}%`;
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      imgDiv.style.cursor = 'grab';
      if (curX === startImgX && curY === startImgY) return;   // 샤샤 리뷰 #5 — 안 움직인 누름(더블클릭의 둘째 누름 포함) = 모델 손 0 · 이력 0(옛 길은 imgX/imgY 50 을 늘 새로 박았다)
      const arr = JSON.parse(block.dataset.cards || '[]');
      if (arr[idx]) {
        arr[idx].imgX = Math.round(curX * 10) / 10;
        arr[idx].imgY = Math.round(curY * 10) / 10;
        block.dataset.cards = JSON.stringify(arr);
        window.pushHistory?.();
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  imgDiv.addEventListener('mousedown', onDragStart);
}

// full-bleed: 카드가 속한 섹션의 effective 좌우패딩(px) 해석.
//   - closest('.section-inner')의 dataset.paddingX override가 있으면 그 값
//   - 없으면 window.state?.pageSettings?.padX (프로젝트 globals state)
//   - section-inner 없거나(프레임 free-layout 등) full-bleed 무의미하면 0
// 에셋블럭 패턴(prop-asset.js:217-221) 미러. free-layout 프레임 내부 카드는 절대좌표라 제외.

/* ── 0.9.14 C1 카드 고르기(PLAN-0914-card-unify) — 표 칸 · 원형 조각과 같은 «두 번째 클릭» 규약 ──────────────
 * 상태 = DOM 표식 하나뿐: 카드 요소([data-cvb-card-idx]).cvb-cell-selected — 이름이 -cell-selected 로 끝나
 *   section-serialize RUNTIME_MARKER_RE 가 저장·복사에서 벗긴다(새 저장 0). ⇧ 기준 카드만 JS 속성(block._cvbAnchor · DOM·저장 0).
 * 세우는 자: block-drag.js 카드 클릭(블럭이 이미 «이것 하나»로 골라졌을 때). 걷는 자: editor.js clearSelectionMarks · 첫 Esc(cvbClearCardSel).
 * .cvb-inner 는 pointer-events:none 이라 «누른 자리 → 카드»(좌표)로 판정한다. */
function _cvbMarkedIdx(block) {
  return [...block.querySelectorAll('[data-cvb-card-idx].cvb-cell-selected')].map(c => +c.dataset.cvbCardIdx).sort((a, b) => a - b);
}
function cvbCardIndexAt(block, x, y) {
  if (!block || block.dataset.cardMode !== 'simple') return -1;
  for (const c of block.querySelectorAll('[data-cvb-card-idx]')) {
    const r = c.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return +c.dataset.cvbCardIdx;
  }
  return -1;
}
/** 고른 카드 색인(오름차순) — 블럭이 골라져 있을 때만. */
function cvbSelectedCards(block) {
  return block && block.classList.contains('selected') ? _cvbMarkedIdx(block) : [];
}
function cvbCardSelect(block, idxs) {
  const s = new Set(idxs || []);
  block.querySelectorAll('[data-cvb-card-idx]').forEach(c => { c.classList.toggle('cvb-cell-selected', s.has(+c.dataset.cvbCardIdx)); if (!c.classList.length) c.removeAttribute('class'); });
}
/** 카드 클릭 — 맨 클릭 = 그 카드 하나 · ⇧ = 기준부터 사각 · ⌘/Ctrl = 한 장 더하기/빼기. */
function cvbCardPick(block, idx, e = {}) {
  const cols = Math.max(1, parseInt(block.dataset.gridCols) || 1);
  let next;
  if (e.shiftKey && Number.isInteger(block._cvbAnchor)) {
    const a = block._cvbAnchor, r0 = Math.min(Math.floor(a / cols), Math.floor(idx / cols)), r1 = Math.max(Math.floor(a / cols), Math.floor(idx / cols));
    const c0 = Math.min(a % cols, idx % cols), c1 = Math.max(a % cols, idx % cols);
    next = [];
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) next.push(r * cols + c);
  } else if (e.metaKey || e.ctrlKey) {
    const cur = new Set(_cvbMarkedIdx(block));
    cur.has(idx) ? cur.delete(idx) : cur.add(idx);
    next = [...cur]; block._cvbAnchor = idx;
  } else {
    next = [idx]; block._cvbAnchor = idx;
  }
  cvbCardSelect(block, next);
  return next;
}
/** 첫 Esc — 고른 카드가 있으면 풀고(블럭은 남음) 블럭 패널로. 풀었으면 true. */
function cvbClearCardSel() {
  const marked = document.querySelectorAll('#canvas [data-cvb-card-idx].cvb-cell-selected');
  if (!marked.length) return false;
  const block = marked[0].closest('.canvas-block');
  marked.forEach(c => { c.classList.remove('cvb-cell-selected'); if (!c.classList.length) c.removeAttribute('class'); });
  window.lnEscLine?.();   // 카드 줄 숙주의 «카드 선택»(li:null — 같은 두 번째 클릭이 세운다)도 같은 Esc 한 번에
  if (block && block.classList.contains('selected') && window.grdIsSoleSelected?.(block)) window.showSimpleCardProperties?.(block);   // 79 리뷰1 ① — 여럿 고름이면 여럿 패널 그대로
  return true;
}

/* ── 0.9.14 C3 카드 복붙(PLAN-0914-card-unify · 표 S2/S3 와 같은 자) ─────────────────────────────────────────
 * ⌘C(고른 카드) = OS 글자 TSV(카드 = 칸 · 제목+설명 공백 · 고른 범위의 사각 · 안 고른 칸 = 빈 글 · 모두 비면 «고디터 카드 w×h»)
 *   + 안 클립(장 깊은 사본 · 안 고른 칸 = null). 부르는 자 = editor.js _appCopy 첫 줄. 고른 카드 없으면 false(블럭 복사 옛 그대로).
 * ⌘V = paste 사건(OS 글은 여기에만 실린다 · 표 S3 와 같은 꼴). 고른 카드 왼위부터:
 *   안 클립이 최신(clipboardPrefersInternal + 내 복사 시각) → 장 덮어씀 · OS 가 더 새로우면 → 칸 글 = 카드 제목(설명 손 0).
 *   격자 밖 = 잘림 + 알림(격자를 안 키움 · 4×4 한도) · 쓰기 = updateCanvasBlock({cards}) 한 번 = ⌘Z 한 번.
 *   다른 고디터 복사(블럭 등)가 더 새로우면 손 0(옛 붙여넣기). */
let _cvbClip = null, _cvbClipAt = 0;
function _cvbSoleSelBlock() {
  const b = document.querySelector('#canvas .canvas-block.selected');
  return b && b.dataset.cardMode === 'simple' && window.grdIsSoleSelected?.(b) && cvbSelectedCards(b).length ? b : null;
}
function _cvbSelRect(block, ix) {
  const cols = Math.max(1, parseInt(block.dataset.gridCols) || 1);
  const rs = ix.map(i => Math.floor(i / cols)), cs = ix.map(i => i % cols);
  return { cols, rows: Math.max(1, parseInt(block.dataset.gridRows) || 1), r0: Math.min(...rs), r1: Math.max(...rs), c0: Math.min(...cs), c1: Math.max(...cs) };
}
function cvbCopyCards() {
  const block = _cvbSoleSelBlock();
  if (!block) return false;
  const ix = cvbSelectedCards(block), sel = new Set(ix), R = _cvbSelRect(block, ix);
  const cards = JSON.parse(block.dataset.cards || '[]');
  const one = (t) => String(t || '').replace(/[\t\r\n]+/g, ' ').trim();
  const deep = [], lines = [];
  for (let r = R.r0; r <= R.r1; r++) {
    const drow = [], trow = [];
    for (let c = R.c0; c <= R.c1; c++) {
      const i = r * R.cols + c, k = sel.has(i) ? (cards[i] || {}) : null;
      drow.push(k ? JSON.parse(JSON.stringify(k)) : null);
      trow.push(k ? [one(k.title), one(k.desc)].filter(Boolean).join(' ') : '');
    }
    deep.push(drow); lines.push(trow.join('\t'));
  }
  const w = R.c1 - R.c0 + 1, h = R.r1 - R.r0 + 1, tsv = lines.join('\n');
  _cvbClip = deep;
  window.claimInternalClipboard?.(tsv.replace(/[\t\n]/g, '') ? tsv : `고디터 카드 ${w}×${h}`);
  _cvbClipAt = window._internalClipboardTime || 0;
  window.showToast?.(`카드 ${w}×${h} 복사됨 — 붙일 카드를 고르고 ⌘V`);
  return true;
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('paste', (e) => {   // 가드 = 유닛 하네스(cvb-card-inline)가 이 파일을 Node 에서 싣는다
  const a = document.activeElement;
  if (a && (a.isContentEditable || a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
  const block = _cvbSoleSelBlock();
  if (!block) return;
  if ([...(e.clipboardData?.items || [])].some(it => it.type.startsWith('image/'))) return;
  const internal = window.clipboardPrefersInternal?.(e);
  const mine = internal && _cvbClip && _cvbClipAt === (window._internalClipboardTime || 0);
  const text = e.clipboardData?.getData('text/plain') || '';
  if (internal ? !mine : !text) return;   // 블럭 등 다른 고디터 클립이 최신 = 옛 붙여넣기
  e.preventDefault();
  window._scratchJustHandledPaste = true;   // ⌘V keydown 길(editor.js _appPaste)의 옛 붙여넣기가 물러난다
  setTimeout(() => { window._scratchJustHandledPaste = false; }, 100);
  const src = mine ? _cvbClip
    : text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').map(l => l.split('\t'));
  const R = _cvbSelRect(block, cvbSelectedCards(block));
  const n = R.cols * R.rows;
  const cards = JSON.parse(block.dataset.cards || '[]');
  while (cards.length < n) cards.push({ title: '', desc: '', imgSrc: '', cellBg: '' });
  let put = 0, cut = 0; const now = [];
  src.forEach((row, i) => row.forEach((v, j) => {
    if (mine && !v) return;
    const r = R.r0 + i, c = R.c0 + j;
    if (r >= R.rows || c >= R.cols) { cut++; return; }
    const t = r * R.cols + c;
    cards[t] = mine ? JSON.parse(JSON.stringify(v)) : { ...cards[t], title: String(v).slice(0, 500) };
    now.push(t); put++;
  }));
  if (!put) { window.showToast?.('붙일 자리가 카드 격자 밖이에요'); return; }
  const res = updateCanvasBlock(block.id, { cards });
  if (res && res.ok === false) { window.showToast?.(`카드 붙여넣기 실패: ${res.message}`); return; }
  cvbCardSelect(block, now);
  if (block.classList.contains('selected')) window.showSimpleCardProperties?.(block);
  const what = mine ? '카드' : '카드 제목';
  window.showToast?.(cut ? `⚠️ ${what} ${put}장 붙임 · ${cut}장은 격자 밖이라 잘림(격자는 안 키움)` : `${what} ${put}장 붙임`);
});

/* 렌더는 흐름 margin 을 '' 로 걷는다(아래 풀블리드 분기 짝) — 흐름 정렬 자리(align-self + margin 짝)는 drag-utils keepFlowAlign 이 되돌린다(return 여럿이라 감쌈) */
function renderCanvas(block) {
  const _keepAlign = window.keepFlowAlign?.(block);   // 창 이름 = import 줄 바이트 그대로(cvb 유닛이 import 줄을 글자째 맞춤)
  try { _renderCanvasBody(block); _cvbTitleTypo(block); } finally { _keepAlign?.(); }
}
/* #206 — 카드 Typography 표준 절(글꼴·굵기) = 카드 전용 키 cvbTitleFont·cvbTitleWeight(공용 titleFont 은 비교표·Figma 내보내기가 «크기»로 읽음) · 없으면 옛 바이트 그대로(Pretendard·600) · 제목만(절이 Title 칸).
   글꼴은 남의 문서에서 올 수 있는 글이라 ;{}<>\ 가 있으면 안 쓴다(style 탈출 막음) · 굵기 = 100~900 만. */
const _CVB_FONT_OK = /^[^;{}<>\\]{1,200}$/;
function _cvbTitleTypo(block, els) {
  const f = block.dataset.cvbTitleFont, w = block.dataset.cvbTitleWeight;
  if (!f && !w) return;
  for (const el of els || block.querySelectorAll('.cvb-card-title')) {
    if (f && _CVB_FONT_OK.test(f)) el.style.fontFamily = f;
    if (w && /^[1-9]00$/.test(w)) el.style.fontWeight = w;
  }
}
function _renderCanvasBody(block) {
  const layers   = JSON.parse(block.dataset.layers || '[]');
  const designW  = parseInt(block.dataset.canvasW) || 360;
  const designH  = parseInt(block.dataset.canvasH) || 400;
  const bg       = block.dataset?.fillHidden === '1' ? 'transparent' : (block.dataset.bg || 'transparent');   // F6-2 숨김(키 = props/_fill-section setFillHiddenKey · import 0 = 하네스 단독 적재) — 칠만 안 함 · 색 키 그대로
  const radius   = parseInt(block.dataset.radius) || 0;
  const _cvbR4 = readCorners(block.dataset, 'radius', radius) || [radius, radius, radius, radius];   // 모서리 따로(7-3) — 꺼짐 = 넷 다 한 값(옛 그림 그대로)
  const _cvbRad = cornersCss(readCorners(block.dataset, 'radius', radius), radius);
  const gridCols = parseInt(block.dataset.gridCols) || 1;
  const gridRows = parseInt(block.dataset.gridRows) || 1;
  const GAP      = parseInt(block.dataset.cardGap ?? '12'); // 카드 사이 간격

  // ── Simple Card Mode ──────────────────────────────────────────────────────
  if (block.dataset.cardMode === 'simple') {
    const imgRatio   = Math.min(90, Math.max(10, parseInt(block.dataset.imgRatio) ?? 76));
    const imgShape   = block.dataset.imgShape || 'rect'; // 'rect' | 'circle'
    const labelPos   = block.dataset.labelPos || 'bottom'; // 'top' | 'bottom' | 'both'
    const textHide   = block.dataset.textHide === 'true';
    const textBg     = block.dataset?.fillHidden === '1' ? 'transparent' : (block.dataset.textBg    || '#f5f5f5');   // F6-2b 숨김(키 = props/_fill-section setFillHiddenKey · import 0) — 칠만 안 함 · 색 키 그대로 · 글자 자동 색(_textBg 휘도)은 숨김과 무관하게 원래 색으로 잼
    const titleSize  = parseInt(block.dataset.titleSize) || 20;
    const descSize   = parseInt(block.dataset.descSize)  || 14;
    const textAlign  = block.dataset.textAlign || 'left';
    // 테마어웨어 기본 텍스트색 (2026-07-04 제니 발주): 명시 색(dataset/per-card) 최우선,
    // 미지정 시 텍스트 밴드 bg 휘도로 자동 — 구 #ffffff 고정은 라이트 카드에서 화이트온화이트 붕괴(bench S12)
    // ★1020t1c — 식은 cvbAutoTextColor 한 자리. 밴드는 «더 위»가 없으므로 최종 기본색을 fallback 으로 준다.
    //   ★옛 판과 같은 값이다: 옛 밴드식은 «휘도가 null 이면 어둡지 않다»로 보아 밝은 쪽 기본색을 썼다.
    //   ⛔이 주석에 ★문턱 숫자를 ★적지 마라 — 짝 검사가 소스에서 그 숫자를 ★세어 사본을 막는다.
    const titleColor = block.dataset.titleColor || cvbAutoTextColor(textBg, 'title', '#1a1a1a');
    const descColor  = block.dataset.descColor  || cvbAutoTextColor(textBg, 'desc',  '#555555');
    // 텍스트 세로위치(px) — 기존 padding 위에 가산. 0이면 회귀 없음(하위호환).
    const textVOffset = Math.min(100, Math.max(0, parseInt(block.dataset.textVOffset) || 0));
    // 아이콘 모드(이스터에그) 블록 레벨 설정 — 크기(%)·색·이미지 배경
    const iconScale  = Math.min(90, Math.max(10, parseInt(block.dataset.iconScale) || 46));
    const iconColor  = block.dataset.iconColor || '#333333';
    // 아이콘 모드면 이미지 배경 기본값을 연회색으로 → circle/rect가 바로 보임(reference 스타일).
    // 투명을 원하면 패널에서 명시적으로 transparent 지정(그땐 dataset.iconBg='transparent'라 이 기본값 무시).
    const iconBg     = block.dataset.iconBg    || (block.dataset.iconMode === 'true' ? '#eeeeee' : 'transparent');
    const _iconOpts  = { scale: iconScale, color: iconColor, bg: iconBg };
    const cards     = JSON.parse(block.dataset.cards    || '[]');

    const totalW = designW * gridCols + GAP * (gridCols - 1);
    const totalH = designH * gridRows + GAP * (gridRows - 1);

    // full-bleed: 섹션 좌우패딩 무시 — 음수마진 + calc 확장폭으로 섹션 가장자리까지 확장.
    // 에셋과 달리 카드는 renderCanvas가 매 렌더 width를 덮으므로 여기서 통합 처리.
    const _fb    = block.dataset.fullBleed === 'true';
    const _secPX = _fb ? _effSectionPadX(block) : 0;
    /* 0.9.13 234(지디·탑 판정 261126) — 떠 있으면(IAL) 폭 = 띄울 때 굳힌 px · 띄울 때 넣은 여백 0 유지 · 풀블리드 음수 여백 안 씀(comparison-block.js 굳힌 폭 꼴).
       안 그러면 다른 블럭 IAL 한 걸음 ⌘Z 의 재렌더가 이 카드의 margin 0px 를 '' 로 걷고 폭을 다시 짓는다(I8 canvas 빨강). */
    const _float = block.dataset.overlayBlock === 'true';
    if (_float) {
      if (block.dataset.overlayFrozenWidth) block.style.width = block.dataset.overlayFrozenWidth;
      else if (gridCols === 1) block.style.width = designW + 'px';
      block.style.maxWidth = '';
      block.style.minWidth = gridCols === 1 ? '' : '0';
      const _m = block.dataset.overlayIntroducedMargin === 'true' ? '0px' : '';
      block.style.marginLeft = _m; block.style.marginRight = _m;
    } else if (_fb && _secPX > 0) {
      block.style.width      = `calc(100% + ${_secPX * 2}px)`;
      block.style.maxWidth   = '';
      block.style.minWidth   = '0';
      block.style.marginLeft  = -_secPX + 'px';
      block.style.marginRight = -_secPX + 'px';
    } else {
      block.style.marginLeft  = '';
      block.style.marginRight = '';
      if (gridCols === 1) {
        block.style.width    = designW + 'px';
        block.style.maxWidth = '';
        block.style.minWidth = '';
      } else {
        block.style.width    = '100%';
        block.style.maxWidth = '';
        block.style.minWidth = '0';
      }
    }
    const padX = parseInt(block.dataset.padX ?? '0');

    block.style.minHeight     = '';
    block.style.aspectRatio   = '';
    block.style.background    = 'transparent';
    block.style.borderRadius  = '0';
    if (block.style.position !== 'absolute') block.style.position = 'relative';   // 자유 프레임 자리를 안 지운다
    block.style.overflow      = 'hidden';
    block.style.paddingLeft   = '';
    block.style.paddingRight  = '';
    block.style.boxSizing     = '';

    let inner = block.querySelector('.cvb-inner');
    if (!inner) { inner = document.createElement('div'); inner.className = 'cvb-inner'; block.appendChild(inner); }
    const _cvbSelKeep = _cvbMarkedIdx(block);   // C1 — 다시 그리면 카드 요소가 새로 난다 → 고른 카드 표식을 색인으로 옮겨 붙인다(원형 조각과 같은 길)
    inner.innerHTML = '';
    // right/bottom:auto to override CSS class inset:0
    inner.style.cssText = `position:absolute;top:0;left:${padX}px;right:auto;bottom:auto;width:${totalW}px;height:${totalH}px;transform-origin:top left;pointer-events:none;overflow:visible;`;

    const applyScale = () => {
      const aw = block.offsetWidth;
      if (aw <= 0) return;
      const availW = Math.max(1, aw - 2 * padX);
      const scale = availW / totalW;
      inner.style.transform = `scale(${scale})`;
      block.style.height = (totalH * scale) + 'px';
      block._cvbScale = scale;
    };
    applyScale();
    if (block._cvbRO) block._cvbRO.disconnect();
    block._cvbRO = new ResizeObserver(applyScale);
    block._cvbRO.observe(block);

    const orient = block.dataset.cardOrient || 'portrait'; // 'portrait' | 'landscape'

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const idx    = r * gridCols + c;
        const card   = cards[idx] || {};
        const cellX  = c * (designW + GAP);
        const cellY  = r * (designH + GAP);
        const cardBg = card.cellBg || textBg;
        // 테마어웨어 텍스트색을 '셀 실제 배경' 기준으로 — 카드별 라벨색(cellBg)을 어둡게 바꾸면
        // 블록 기본(textBg) 휘도만 보던 기존 로직은 다크온다크로 붕괴(현빈 리포트, cvb_gs1mt76).
        // 명시 색(dataset.titleColor / per-card 슬롯색)은 여전히 최우선. 그라데이션 등 휘도 계산
        // 불가(null)면 기존 블록 레벨 색으로 폴백(무회귀).
        const cellTitleColor = block.dataset.titleColor || cvbAutoTextColor(cardBg, 'title', titleColor);
        const cellDescColor  = block.dataset.descColor  || cvbAutoTextColor(cardBg, 'desc',  descColor);
        // desc 비었으면 title 세로 중앙 정렬 (공백만 있어도 비었다고 판단)
        const descEmpty = !card.desc || card.desc.trim() === '';
        const justifyMode = descEmpty ? 'center' : 'flex-start';

        const cell = document.createElement('div');
        const borderW = card.borderWidth > 0 ? parseInt(card.borderWidth) : 0;
        cell.style.cssText = `position:absolute;left:${cellX}px;top:${cellY}px;width:${designW}px;height:${designH}px;border-radius:${_cvbRad};overflow:hidden;`;
        // 스크래치 드롭 타깃 식별용 — canvas-scratch-drop의 'cvbcard' 분류가 이 인덱스로 카드 특정
        cell.dataset.cvbCardIdx = String(idx);

        if (orient === 'landscape') {
          // ── 가로 모드: 이미지 좌 / 텍스트 우 ────────────────────────────
          const imgW  = textHide ? designW : Math.round(designW * imgRatio / 100);
          const textW = designW - imgW;

          const imgDiv = document.createElement('div');
          if (imgShape === 'circle') {
            // 가로 모드 원형 — 이미지 영역 안에 중앙 정렬된 정사각 원 (portrait와 동일 규칙)
            const side = Math.min(imgW, designH);
            const ml = Math.max(0, Math.round((imgW - side) / 2));
            const mt = Math.max(0, Math.round((designH - side) / 2));
            imgDiv.style.cssText = `position:absolute;left:${ml}px;top:${mt}px;width:${side}px;height:${side}px;overflow:hidden;border-radius:50%;flex-shrink:0;`;
          } else {
            imgDiv.style.cssText = `position:absolute;left:0;top:0;width:${imgW}px;height:${designH}px;overflow:hidden;flex-shrink:0;`;
          }
          if (card.icon && card.icon.svg) {
            _fillCardIcon(imgDiv, card, Math.min(imgW, designH), _iconOpts);
          } else if (card.imgSrc) {
            _paintCardImage(imgDiv, card, block, idx);
          } else {
            /* [M38-b] 인라인이 아니라 «클래스» — 인라인은 저장본·내보내기 결과물에 실린다.
               체커와 '+' 는 css/editor-blocks.css 의 .cvb-img-empty 가 갖는다(에셋 블록과 같은 자리). */
            imgDiv.classList.add('cvb-img-empty');
            _bindCvbImgPlaceholder(imgDiv, block, idx);
          }
          cell.appendChild(imgDiv);

          if (!textHide) {
            const textDiv = document.createElement('div');
            textDiv.style.cssText = `position:absolute;left:${imgW}px;top:0;width:${textW}px;height:${designH}px;background:${cardBg};box-sizing:border-box;padding:14px 16px;display:flex;flex-direction:column;justify-content:${justifyMode};gap:6px;`;
            if (textVOffset) textDiv.style.paddingTop = Math.min(14 + textVOffset, Math.max(14, designH - 30)) + 'px';
            _appendCardTexts(textDiv, card, titleSize, descSize, textAlign, cellTitleColor, cellDescColor, idx);
            cell.appendChild(textDiv);
          }

        } else {
          // ── 세로 모드(기본): 이미지 상 / 텍스트 하 ──────────────────────
          // labelPos: 'top' | 'bottom'(default) | 'both' — both는 같은 텍스트를 위·아래 동일 표시
          const imgH  = textHide ? designH : Math.round(designH * imgRatio / 100);
          const textTotalH = designH - imgH;
          const textH = labelPos === 'both' ? Math.floor(textTotalH / 2) : textTotalH;

          const makeImgDiv = () => {
            const div = document.createElement('div');
            if (imgShape === 'circle') {
              const side = Math.min(designW, imgH);
              const topMargin = Math.max(0, Math.round((imgH - side) / 2));
              div.style.cssText = `width:${side}px;height:${side}px;margin:${topMargin}px auto 0;overflow:hidden;border-radius:50%;flex-shrink:0;`;
            } else {
              div.style.cssText = `width:100%;height:${imgH}px;overflow:hidden;box-sizing:border-box;flex-shrink:0;`;
            }
            if (card.icon && card.icon.svg) {
              _fillCardIcon(div, card, Math.min(designW, imgH), _iconOpts);
            } else if (card.imgSrc) {
              _paintCardImage(div, card, block, idx);
            } else {
              /* [M38-b] 인라인이 아니라 «클래스» — 인라인은 저장본·내보내기 결과물에 실린다.
                 체커와 '+' 는 css/editor-blocks.css 의 .cvb-img-empty 가 갖는다(에셋 블록과 같은 자리). */
              div.classList.add('cvb-img-empty');
              _bindCvbImgPlaceholder(div, block, idx);
            }
            return div;
          };
          // slot: null | 'top' | 'bottom' — both 모드에서만 상/하단 분리 슬롯 사용
          const makeTextDiv = (h, position, slot) => {
            // position: 'top' | 'bottom' | 'middle' — 모서리 radius 적용 결정
            const div = document.createElement('div');
            const rTop    = (position === 'top'    || position === 'middle') ? `${_cvbR4[0]}px ${_cvbR4[1]}px 0 0` : '0';
            const rBottom = (position === 'bottom' || position === 'middle') ? `0 0 ${_cvbR4[2]}px ${_cvbR4[3]}px` : '0';
            const br = position === 'top'    ? `${_cvbR4[0]}px ${_cvbR4[1]}px 0 0`
                     : position === 'bottom' ? `0 0 ${_cvbR4[2]}px ${_cvbR4[3]}px`
                     : '0';
            // 상단 라벨 배경 오버라이드: dataset.textBgTop 있으면 top 슬롯만 그 색 사용(없으면 기존 cardBg)
            const _topBg = block.dataset.textBgTop;
            const slotBg = (slot === 'top' && _topBg) ? _topBg : cardBg;
            div.style.cssText = `width:100%;height:${h}px;background:${slotBg};box-sizing:border-box;padding:10px 14px;display:flex;flex-direction:column;justify-content:${justifyMode};gap:4px;border-radius:${br};`;
            if (textVOffset) div.style.paddingTop = Math.min(10 + textVOffset, Math.max(10, h - 30)) + 'px';
            // 슬롯 실제 배경(textBgTop override 포함) 휘도 기준 자동 대비 — cell과 동일 규칙
            const slotTitleColor = block.dataset.titleColor || cvbAutoTextColor(slotBg, 'title', titleColor);
            const slotDescColor  = block.dataset.descColor  || cvbAutoTextColor(slotBg, 'desc',  descColor);
            _appendCardTexts(div, card, titleSize, descSize, textAlign, slotTitleColor, slotDescColor, idx, slot || null);
            return div;
          };

          if (labelPos === 'top') {
            if (!textHide) cell.appendChild(makeTextDiv(textH, 'top', 'top'));
            cell.appendChild(makeImgDiv());
          } else if (labelPos === 'both') {
            // 상/하단 라벨 완전 독립: 상단은 'top' 슬롯, 하단은 'bottom' 슬롯
            if (!textHide) cell.appendChild(makeTextDiv(textH, 'top', 'top'));
            cell.appendChild(makeImgDiv());
            if (!textHide) cell.appendChild(makeTextDiv(textH, 'bottom', 'bottom'));
          } else if (labelPos === 'overlay-bottom' || labelPos === 'overlay-top' || labelPos === 'overlay-center') {
            // 이미지가 셀 전체를 덮고 그 위에 라벨 absolute 오버레이
            const fullImg = document.createElement('div');
            fullImg.style.cssText = `position:absolute;inset:0;overflow:hidden;`;
            if (card.icon && card.icon.svg) {
              _fillCardIcon(fullImg, card, Math.min(designW, designH), _iconOpts);
            } else if (card.imgSrc) {
              _paintCardImage(fullImg, card, block, idx);
            } else {
              /* [M38-b] 인라인이 아니라 «클래스» — 인라인은 저장본·내보내기 결과물에 실린다.
                 체커와 '+' 는 css/editor-blocks.css 의 .cvb-img-empty 가 갖는다(에셋 블록과 같은 자리). */
              fullImg.classList.add('cvb-img-empty');
              _bindCvbImgPlaceholder(fullImg, block, idx);
            }
            cell.appendChild(fullImg);
            if (!textHide) {
              const overlayDiv = makeTextDiv(textH, 'middle');
              const overlayH = parseInt(block.dataset.overlayHeight) || textH;
              // 좌우 너비(%) — 기본 100%. left/right 대칭 inset 으로 가운데 정렬
              const overlayWPct = Math.min(100, Math.max(10, parseInt(block.dataset.overlayWidth) || 100));
              const sideInset = (100 - overlayWPct) / 2; // %
              const verticalAnchor =
                labelPos === 'overlay-top'    ? 'top:0;'
              : labelPos === 'overlay-center' ? `top:50%;transform:translateY(-50%);`
              :                                  'bottom:0;';
              overlayDiv.style.cssText = `position:absolute;left:${sideInset}%;right:${sideInset}%;${verticalAnchor}height:${overlayH}px;background:${cardBg};box-sizing:border-box;padding:10px 14px;display:flex;flex-direction:column;justify-content:${justifyMode};gap:4px;`;
              if (textVOffset) overlayDiv.style.paddingTop = Math.min(10 + textVOffset, Math.max(10, overlayH - 30)) + 'px';
              cell.appendChild(overlayDiv);
            }
          } else {
            // bottom (기본)
            cell.appendChild(makeImgDiv());
            if (!textHide) cell.appendChild(makeTextDiv(textH, 'bottom'));
          }
        }

        // 테두리 오버레이: 자식 위에 inset box-shadow 표시 (자식들이 cell 전체를 덮으므로 overlay 필요)
        if (borderW > 0 && card.borderColor) {
          const borderOverlay = document.createElement('div');
          borderOverlay.style.cssText = `position:absolute;inset:0;box-shadow:inset 0 0 0 ${borderW}px ${card.borderColor};border-radius:${_cvbRad};pointer-events:none;z-index:10;`;
          cell.appendChild(borderOverlay);
        }

        inner.appendChild(cell);
      }
    }
    if (_cvbSelKeep.length) cvbCardSelect(block, _cvbSelKeep);
    _bindCvbDblEdit(block);
    _syncCvbAddBtns(block);   // ★[1012t1K1] 캔버스 ＋ (블럭 밖 층 — 블럭 DOM 은 안 건드린다)
    _syncCvbGridAddBtns(block);   // ★[1017t1d3] 열·행 성장 ＋ — 재렌더마다 gridCols/gridRows 를 다시 읽어 disabled·자리를 맞춘다
    lnRemark(block);   // ★1017t1d1 — 다시 그리면 줄 선택 표시가 지워진다. 선택된 블럭의 활성 줄만 되붙인다(챗·비교·laurel 과 같은 자리 · 줄 없으면 DOM 무변)
    return;
  }
  // ── End Simple Card Mode ───────────────────────────────────────────────────

  const totalW = designW * gridCols + GAP * (gridCols - 1);
  const totalH = designH * gridRows + GAP * (gridRows - 1);

  // block: gridCols===1이면 고정 너비, 2+이면 섹션 너비에 맞춤
  // full-bleed면 섹션 좌우패딩 무시 — simple 분기와 동일 패턴(dataset 일관성)
  const _fbL    = block.dataset.fullBleed === 'true';
  const _secPXL = _fbL ? _effSectionPadX(block) : 0;
  if (_fbL && _secPXL > 0) {
    block.style.width      = `calc(100% + ${_secPXL * 2}px)`;
    block.style.maxWidth   = '';
    block.style.minWidth   = '0';
    block.style.marginLeft  = -_secPXL + 'px';
    block.style.marginRight = -_secPXL + 'px';
  } else {
    block.style.marginLeft  = '';
    block.style.marginRight = '';
    if (gridCols === 1) {
      block.style.width    = designW + 'px';
      block.style.maxWidth = '';
      block.style.minWidth = '';
    } else {
      block.style.width    = '100%';
      block.style.maxWidth = '';
      block.style.minWidth = '0';
    }
  }
  block.style.height       = '';
  block.style.minHeight    = '';
  block.style.aspectRatio  = `${totalW} / ${totalH}`;
  block.style.background   = 'transparent'; // 개별 셀이 배경 가짐
  block.style.borderRadius = '0';
  if (block.style.position !== 'absolute') block.style.position = 'relative';   // 자유 프레임 자리를 안 지운다
  block.style.overflow     = 'hidden';
  const padX = parseInt(block.dataset.padX ?? '0');
  block.style.paddingLeft  = '';
  block.style.paddingRight = '';
  block.style.boxSizing    = '';

  // cvb-inner: 디자인 좌표계 전체 크기
  let inner = block.querySelector('.cvb-inner');
  if (!inner) { inner = document.createElement('div'); inner.className = 'cvb-inner'; block.appendChild(inner); }
  inner.innerHTML = '';
  inner.style.cssText = `position:absolute;top:0;left:${padX}px;right:auto;bottom:auto;width:${totalW}px;height:${totalH}px;transform-origin:top left;pointer-events:none;overflow:visible;`;

  // scale 갱신 함수
  const applyScale = () => {
    const aw = block.offsetWidth;
    if (aw <= 0) return;
    const availW = Math.max(1, aw - 2 * padX);
    inner.style.transform = `scale(${availW / totalW})`;
  };
  applyScale();

  // ResizeObserver 로 동적 갱신
  if (block._cvbRO) block._cvbRO.disconnect();
  block._cvbRO = new ResizeObserver(applyScale);
  block._cvbRO.observe(block);

  // 빈 레이어 — 플레이스홀더 (그리드 셀 단위로)
  if (layers.length === 0) {
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const cellX = c * (designW + GAP);
        const cellY = r * (designH + GAP);
        const ph = document.createElement('div');
        ph.style.cssText = `position:absolute;left:${cellX}px;top:${cellY}px;width:${designW}px;height:${designH}px;display:flex;align-items:center;justify-content:center;border:2px dashed #ccc;border-radius:${_cvbRad};color:#bbb;font-size:13px;font-family:sans-serif;`;
        ph.textContent = 'Card Block';
        inner.appendChild(ph);
      }
    }
    return;
  }

  // 각 그리드 셀에 레이어 렌더링
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const cellX = c * (designW + GAP);
      const cellY = r * (designH + GAP);

      // 셀 컨테이너 (배경, 반경)
      const cell = document.createElement('div');
      cell.style.cssText = `position:absolute;left:${cellX}px;top:${cellY}px;width:${designW}px;height:${designH}px;background:${bg};border-radius:${_cvbRad};overflow:hidden;`;
      inner.appendChild(cell);

      // 레이어 렌더링
      layers.forEach((layer, layerIndex) => {
        const el = document.createElement('div');
        el.style.cssText = `position:absolute;left:${layer.x}px;top:${layer.y}px;width:${layer.w}px;height:${layer.h}px;`;

        if (layer.type === 'shape') {
          el.style.background   = layer.color || '#cccccc';
          el.style.borderRadius = (layer.radius || 0) + 'px';

        } else if (layer.type === 'image') {
          el.style.borderRadius = (layer.radius || 0) + 'px';
          /* [M38-b] 체커를 인라인이 아니라 «클래스»로. 인라인은 저장본·내보내기에 실린다.
             ★동작은 안 바뀐다 — 옛 코드가 `style.background`(단축)로 체커를 깔고 src 가 있으면
               바로 다음 줄 `style.backgroundImage` 로 «덮었다». 단축의 background-image 가
               통째로 교체되므로 src 가 있을 때 체커는 원래도 «안 보였다».
               (「투명 PNG 뒤로 체커가 비친다」는 이 자리에선 성립한 적이 없다 — 그건 .icb-circle
                판의 이야기다. 그래서 else 가지에만 거는 것이 옛 동작과 «같다».)
             ⚠️여기엔 '+' 안내문을 안 붙인다 — 카드 3자리는 «클릭해서 이미지를 넣는» 자리라
               안내가 필요하지만, 이건 절대배치 레이어라 그 배선(_bindCvbImgPlaceholder)이 없다.
               그래서 체커만 갖는 별도 클래스를 쓴다. */
          if (layer.src) {
            el.style.backgroundImage    = `url("${layer.src}")`;
            el.style.backgroundSize     = 'cover';
            el.style.backgroundPosition = 'center';
            el.style.backgroundRepeat   = 'no-repeat';
          } else {
            el.classList.add('cvb-img-empty-plain');
          }

        } else if (layer.type === 'text') {
          el.style.color         = layer.color || '#000000';
          el.style.fontSize      = (layer.fontSize || 16) + 'px';
          el.style.fontFamily    = 'Pretendard, -apple-system, sans-serif';
          el.style.fontWeight    = layer.fontWeight || '400';
          el.style.textAlign     = layer.align || 'left';
          el.style.whiteSpace    = 'pre-wrap';
          el.style.lineHeight    = '1.35';
          el.style.wordBreak     = 'break-word';
          el.style.pointerEvents = 'auto';
          el.style.overflow      = 'visible';
          el.style.cursor        = 'default';
          el.textContent         = layer.content || '';

          // 더블클릭 텍스트 편집 (첫 번째 셀만 편집 가능, 나머지는 동기화)
          if (r === 0 && c === 0) {
            el.addEventListener('dblclick', e => {
              e.stopPropagation();
              el.contentEditable = 'true';
              el.focus();
              const range = document.createRange();
              range.selectNodeContents(el);
              range.collapse(false);
              const sel = window.getSelection();
              sel.removeAllRanges();
              sel.addRange(range);
              el.style.outline    = '1.5px dashed #1592fe';
              el.style.background = 'rgba(255,255,255,0.15)';
              el.style.cursor     = 'text';
              block.dataset.editing = 'true';
            });
            el.addEventListener('blur', () => {
              el.contentEditable = 'false';
              el.style.outline    = '';
              el.style.background = '';
              el.style.cursor     = 'default';
              delete block.dataset.editing;
              const curLayers = JSON.parse(block.dataset.layers || '[]');
              if (curLayers[layerIndex]) {
                curLayers[layerIndex].content = el.innerText;
                block.dataset.layers = JSON.stringify(curLayers);
                window.pushHistory?.();
                window.scheduleAutoSave?.();
                if (block.classList.contains('selected')) window.showCanvasProperties?.(block);
              }
            });
            el.addEventListener('keydown', e => {
              if (e.key === 'Escape') { el.innerText = layer.content || ''; el.blur(); }
            });
          }
          el.addEventListener('mousedown', e => e.stopPropagation());
          el.addEventListener('click',     e => e.stopPropagation());
        }

        cell.appendChild(el);
      });
    }
  }
}

function makeCanvasBlock(data = {}) {
  const row = document.createElement('div');
  row.className = 'row'; row.id = genId('row'); row.dataset.layout = 'stack';

  const block = document.createElement('div');
  block.className = 'canvas-block'; block.dataset.type = 'canvas';
  block.id = genId('cvb');
  block.dataset.canvasW   = data.width    || 360;
  block.dataset.canvasH   = data.height   || 400;
  block.dataset.bg        = data.bg       || 'transparent';
  block.dataset.radius    = data.radius   || 0;
  block.dataset.layers    = JSON.stringify(data.layers || []);
  block.dataset.layerName = data.layerName || 'Card';
  block.dataset.gridCols  = data.gridCols || 1;
  block.dataset.gridRows  = data.gridRows || 1;
  block.dataset.cardGap   = data.cardGap ?? 12;
  block.dataset.padX      = data.padX ?? 0;
  // full-bleed: 섹션 좌우패딩 무시 옵션 (자동조립/MCP 경로 대응). 기본 off — true일 때만 set.
  if (data.fullBleed === true || data.fullBleed === 'true') block.dataset.fullBleed = 'true';
  if (data.cardMode) {
    block.dataset.cardMode  = data.cardMode;
    block.dataset.imgRatio  = data.imgRatio  ?? 76;
    block.dataset.textBg    = data.textBg    || '#f5f5f5';
    block.dataset.titleSize = data.titleSize || 20;
    block.dataset.descSize  = data.descSize  || 14;
    block.dataset.textAlign = data.textAlign || 'left';
    block.dataset.cards     = JSON.stringify(data.cards || [{ title: '카드 제목', desc: '', imgSrc: '', cellBg: '' }]);
    // U6: 생성 시점에도 심플카드 표시 옵션 수용 — 기존엔 updateCanvasBlock로만 가능해
    // CDP 조립 시 add 직후 update를 한 번 더 불러야 했음. 렌더는 전부 dataset 기반이라 추가 매핑만으로 동작.
    if (data.imgShape)   block.dataset.imgShape   = data.imgShape;     // 'rect' | 'circle'
    if (data.labelPos)   block.dataset.labelPos   = data.labelPos;
    if (data.cardOrient) block.dataset.cardOrient = data.cardOrient;   // 'portrait' | 'landscape'
    if (data.textHide === true || data.textHide === 'true') block.dataset.textHide = 'true';
    if (data.iconMode === true || data.iconMode === 'true') block.dataset.iconMode = 'true';
    if (data.iconScale  !== undefined) block.dataset.iconScale  = data.iconScale;
    if (data.iconColor)  block.dataset.iconColor  = data.iconColor;
    if (data.iconBg)     block.dataset.iconBg     = data.iconBg;
    if (data.titleColor) block.dataset.titleColor = data.titleColor;
    if (data.descColor)  block.dataset.descColor  = data.descColor;
    if (data.imgBg && data.imgBg !== 'transparent') block.dataset.imgBg = data.imgBg;   // #243
  }

  const gridCols = parseInt(block.dataset.gridCols) || 1;
  const gridRows = parseInt(block.dataset.gridRows) || 1;
  const GAP      = parseInt(block.dataset.cardGap ?? '12');
  const totalW   = (data.width || 360) * gridCols + GAP * (gridCols - 1);
  // 단독(stack) row일 때 너비를 전체 그리드 너비로 고정 (flex:1 환경에선 무시됨)
  block.style.width = totalW + 'px';

  renderCanvas(block);

  row.appendChild(block);
  return { row, block };
}

const CARD_DEFAULT_OPTS = {
  width: 360, height: 480,
  bg: 'transparent', radius: 12,
  cardMode: 'simple',
  imgRatio: 76,
  textBg: '#a2abb8',
  titleSize: 40,
  descSize: 22,
  textAlign: 'center',
  layerName: 'Card',
  layers: [],
  gridCols: 1, gridRows: 1, cardGap: 12, padX: 0,
  fullBleed: false,
  cards: [{ title: '카드 제목', desc: '', imgSrc: '', cellBg: '' }],
};

function addCanvasBlock(opts = {}) {
  // 옵션 없이 호출 시 (플로팅 패널 Card 버튼) → 기본 심플 카드 템플릿 사용
  if (!opts.cardMode && !opts.layers?.length) {
    opts = { ...CARD_DEFAULT_OPTS, ...opts };
  }
  if (window._insertToFlowFrame?.(() => {
    const { row, block } = makeCanvasBlock(opts);
    return { row, block };
  })) return;
  const sec = window.getSelectedSection();
  if (!sec) { showNoSelectionHint(); return; }
  window.pushHistory();
  const { row, block } = makeCanvasBlock(opts);
  insertAfterSelected(sec, row);
  bindBlock(block);
  window.buildLayerPanel();
  // 방금 추가한 블록 자동 선택 + 화면 안으로 스크롤 (C9: selectSection→deselectAll 회피)
  try { window.selectBlock?.(block.id); } catch (_) {}
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── 수정 (PM/MCP 진입점) ──────────────────────────────────────────────────────────────────────
// updateCanvasBlock(blockId, partial) — banner02 updateBanner02Block 패턴 미러.
// dual-mode 컴포넌트:
//   - 레이어 모드 (cardMode 미지정): layers[] / patchLayers[{index,...}] free-placement
//   - Simple Card Mode (cardMode='simple'): cards[] / patchCards[{index,...}] 그리드
// 시퀀스: 검증 → before snapshot → pushHistory → dataset write → renderCanvas → autosave → 패널 리프레시
// 보안:
//   - 색상: #hex | rgb(a)/hsl(a)() | transparent 만 허용 (CSS injection 차단)
//   - imgSrc / layer.src: length ≤200000 + ["\r\n] 차단 (CSS url("") 안전)
//   - icon.svg: length ≤20000 + <script / on*= / javascript: 차단
//   - layer.fontWeight: '100'..'900' | 'normal' | 'bold' 화이트리스트
//   - gridCols/gridRows 변경 시 cards 배열 자동 sync (insertCanvasGrid 패턴 미러)
function updateCanvasBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('canvas-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `canvas-block not found: ${blockId}` };
  }
  if (!String(blockId).startsWith('cvb_')) {
    return { ok: false, code: 'INVALID', message: `blockId must start with cvb_: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  // ── 내부 가드 helper (boundary 재검증 — main 보낸 값도 한 번 더) ─────────────
  const _COLOR_RE_HEX = /^#[0-9a-fA-F]{3,8}$/;
  const _COLOR_RE_FN  = /^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/;
  const _isColor = v => typeof v === 'string' && (v === 'transparent' || _COLOR_RE_HEX.test(v.trim()) || _COLOR_RE_FN.test(v.trim()));
  const _isImgSrc = v => typeof v === 'string' && v.length <= 200000 && !/["\r\n]/.test(v);
  const _SVG_BAD_RE = /<script\b|on[a-z]+\s*=|javascript\s*:/i;
  const _isSafeSvg = v => typeof v === 'string' && v.length <= 20000 && !_SVG_BAD_RE.test(v);
  const _FW_ALLOWED = ['100','200','300','400','500','600','700','800','900','normal','bold'];
  const _ALIGN_ALLOWED = ['left','center','right'];
  const _LAYER_TYPES = ['shape','image','text'];
  const _isInt = (n, min, max) => Number.isInteger(n) && (min === undefined || n >= min) && (max === undefined || n <= max);
  const _isNum = (n, min, max) => typeof n === 'number' && Number.isFinite(n) && (min === undefined || n >= min) && (max === undefined || n <= max);

  // before 스냅샷 (rollback/diff 용)
  const before = {
    canvasW: block.dataset.canvasW, canvasH: block.dataset.canvasH,
    bg: block.dataset.bg, radius: block.dataset.radius,
    layerName: block.dataset.layerName,
    gridCols: block.dataset.gridCols, gridRows: block.dataset.gridRows,
    cardGap: block.dataset.cardGap, padX: block.dataset.padX,
    fullBleed: block.dataset.fullBleed || '',
    cardMode: block.dataset.cardMode || '',
    imgRatio: block.dataset.imgRatio, imgShape: block.dataset.imgShape,
    labelPos: block.dataset.labelPos, textHide: block.dataset.textHide,
    textBg: block.dataset.textBg,
    textVOffset: block.dataset.textVOffset,
    gradDir: block.dataset.gradDir, gradOpacity: block.dataset.gradOpacity, gradStopPos: block.dataset.gradStopPos,
    titleSize: block.dataset.titleSize, descSize: block.dataset.descSize,
    textAlign: block.dataset.textAlign,
    titleColor: block.dataset.titleColor, descColor: block.dataset.descColor,
    cardOrient: block.dataset.cardOrient,
    iconMode: block.dataset.iconMode, iconScale: block.dataset.iconScale,
    iconColor: block.dataset.iconColor, iconBg: block.dataset.iconBg,
    imgBg: block.dataset.imgBg,   // #243
    cards: block.dataset.cards, layers: block.dataset.layers,
  };

  const applied = {};
  // history는 변경 직전 1회만 — 검증 통과 후
  const _pushOnce = (() => { let done = false; return () => { if (done) return; done = true; window.pushHistory?.(); }; })();

  // ── 1) 단순 dataset 필드 (int / color / enum / str) ──────────────────────────
  const _setIntField = (key, datasetKey, min, max) => {
    if (partial[key] === undefined) return;
    const n = Number(partial[key]);
    if (!_isInt(n, min, max)) {
      return { ok: false, code: 'INVALID', message: `${key} must be integer in [${min},${max}]: ${partial[key]}` };
    }
    _pushOnce(); block.dataset[datasetKey] = String(n); applied[key] = n;
  };
  const _setColorField = (key, datasetKey) => {
    if (partial[key] === undefined || partial[key] === null) return;
    if (!_isColor(partial[key])) {
      return { ok: false, code: 'INVALID', message: `${key} invalid color (allowed: #hex | rgb(a)/hsl(a)() | transparent): ${partial[key]}` };
    }
    _pushOnce(); block.dataset[datasetKey] = String(partial[key]).trim(); applied[key] = block.dataset[datasetKey];
  };
  const _setEnumField = (key, datasetKey, allowed) => {
    if (partial[key] === undefined) return;
    if (!allowed.includes(partial[key])) {
      return { ok: false, code: 'INVALID', message: `invalid ${key}: ${partial[key]}. allowed: ${allowed.join('|')}` };
    }
    _pushOnce(); block.dataset[datasetKey] = String(partial[key]); applied[key] = partial[key];
  };
  const _setStrField = (key, datasetKey, maxLen) => {
    if (partial[key] === undefined || partial[key] === null) return;
    if (typeof partial[key] !== 'string') {
      return { ok: false, code: 'INVALID', message: `${key} must be string` };
    }
    if (maxLen !== undefined && [...partial[key]].length > maxLen) {
      return { ok: false, code: 'INVALID', message: `${key} too long (>${maxLen} code points)` };
    }
    _pushOnce(); block.dataset[datasetKey] = partial[key]; applied[key] = partial[key];
  };
  // boolean → 'true'/'false' 문자열 저장
  const _setBoolStrField = (key, datasetKey) => {
    if (partial[key] === undefined || partial[key] === null) return;
    let v = partial[key];
    if (typeof v === 'boolean') v = v ? 'true' : 'false';
    if (!['true', 'false'].includes(v)) {
      return { ok: false, code: 'INVALID', message: `${key} must be boolean or 'true'/'false': ${partial[key]}` };
    }
    _pushOnce(); block.dataset[datasetKey] = v; applied[key] = v;
  };

  const _try = (r) => { if (r && r.ok === false) throw r; };

  try {
    _try(_setIntField('canvasW',   'canvasW',   100, 1200));
    _try(_setIntField('canvasH',   'canvasH',   CVB_H_MIN, CVB_H_MAX));
    _try(_setColorField('bg',      'bg'));
    _try(_setIntField('radius',    'radius',    0,   60));
    _try(_setStrField('layerName', 'layerName', 100));
    _try(_setIntField('cardGap',   'cardGap',   0,   48));
    _try(_setIntField('padX',      'padX',      0,   80));
    _try(_setBoolStrField('fullBleed', 'fullBleed'));
    _try(_setEnumField('cardMode', 'cardMode',  ['simple', '']));
    _try(_setIntField('imgRatio',  'imgRatio',  10,  90));
    _try(_setEnumField('imgShape', 'imgShape',  ['rect','circle']));
    _try(_setEnumField('labelPos', 'labelPos',  ['top','bottom','both','overlay-top','overlay-bottom','overlay-center']));
    _try(_setBoolStrField('textHide','textHide'));
    _try(_setColorField('textBg',  'textBg'));
    _try(_setIntField('textVOffset','textVOffset', 0,   100));
    _try(_setIntField('gradOpacity','gradOpacity', 0,   100));
    _try(_setIntField('gradStopPos','gradStopPos', 0,   100));
    _try(_setIntField('gradDir',   'gradDir',   0,   360));
    _try(_setIntField('titleSize', 'titleSize', 4,   400));
    _try(_setIntField('descSize',  'descSize',  4,   400));
    _try(_setEnumField('textAlign','textAlign', _ALIGN_ALLOWED));
    _try(_setColorField('titleColor','titleColor'));
    _try(_setColorField('descColor', 'descColor'));
    _try(_setEnumField('cardOrient','cardOrient', ['portrait','landscape']));
    _try(_setBoolStrField('iconMode','iconMode'));
    _try(_setIntField('iconScale', 'iconScale', 10,  90));
    _try(_setColorField('iconColor','iconColor'));
    _try(_setColorField('iconBg',  'iconBg'));
    _try(_setColorField('imgBg',   'imgBg'));  // #243 그림 칸 뒷배경 색(imgBg) — «transparent» = 키 지움(없음 = 옛 바이트)
    if (applied.imgBg === 'transparent') { delete block.dataset.imgBg; applied.imgBg = ''; }
  } catch (errResult) {
    return errResult;
  }

  // ── 2) grid 크기 변경 → cards 배열 자동 sync (insertCanvasGrid 패턴 미러) ──
  let needGridSync = false;
  if (partial.gridCols !== undefined) {
    const n = Number(partial.gridCols);
    if (!_isInt(n, 1, 4)) return { ok: false, code: 'INVALID', message: `gridCols must be integer in [1,4]: ${partial.gridCols}` };
    _pushOnce(); block.dataset.gridCols = String(n); applied.gridCols = n; needGridSync = true;
  }
  if (partial.gridRows !== undefined) {
    const n = Number(partial.gridRows);
    // U6(BL-CDZ-07): 사이즈/가격표 등 장리스트 그리드용 상한 20 (cards 상한 64와 렌더러는 원래 무제한 — UI 픽커만 4×4 유지)
    if (!_isInt(n, 1, 20)) return { ok: false, code: 'INVALID', message: `gridRows must be integer in [1,20]: ${partial.gridRows}` };
    _pushOnce(); block.dataset.gridRows = String(n); applied.gridRows = n; needGridSync = true;
  }

  // ── 3) cards 풀 교체 / patch ───────────────────────────────────────────────────
  const _validateCard = (c, ctx) => {
    if (!c || typeof c !== 'object') return { ok: false, code: 'INVALID', message: `${ctx} must be object` };
    if (c.title !== undefined && c.title !== null) {
      if (typeof c.title !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.title must be string` };
      if ([...c.title].length > 500) return { ok: false, code: 'INVALID', message: `${ctx}.title too long (>500)` };
    }
    if (c.desc !== undefined && c.desc !== null) {
      if (typeof c.desc !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.desc must be string` };
      if ([...c.desc].length > 500) return { ok: false, code: 'INVALID', message: `${ctx}.desc too long (>500)` };
    }
    if (c.imgSrc !== undefined && c.imgSrc !== null) {
      if (typeof c.imgSrc !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.imgSrc must be string` };
      if (c.imgSrc.length > 200000) return { ok: false, code: 'TOO_LARGE', message: `${ctx}.imgSrc too long (>200000)` };
      if (/["\r\n]/.test(c.imgSrc)) return { ok: false, code: 'INVALID', message: `${ctx}.imgSrc contains quote/newline (escape unsafe)` };
    }
    if (c.imgFit !== undefined && c.imgFit !== null) {
      if (!['cover','contain'].includes(c.imgFit)) return { ok: false, code: 'INVALID', message: `${ctx}.imgFit must be cover|contain` };
    }
    if (c.imgX !== undefined && c.imgX !== null) {
      if (!_isNum(Number(c.imgX), 0, 100)) return { ok: false, code: 'INVALID', message: `${ctx}.imgX must be number 0~100` };
    }
    if (c.imgY !== undefined && c.imgY !== null) {
      if (!_isNum(Number(c.imgY), 0, 100)) return { ok: false, code: 'INVALID', message: `${ctx}.imgY must be number 0~100` };
    }
    if (c.imgScale !== undefined && c.imgScale !== null) {
      if (!_isNum(Number(c.imgScale), 100, 400)) return { ok: false, code: 'INVALID', message: `${ctx}.imgScale must be number 100~400` };
    }
    // 라벨 상/하 분리 슬롯 텍스트(both 모드 전용, 미설정 시 title/desc fallback)
    for (const k of ['titleTop','descTop','titleBottom','descBottom']) {
      if (c[k] !== undefined && c[k] !== null) {
        if (typeof c[k] !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.${k} must be string` };
        if ([...c[k]].length > 500) return { ok: false, code: 'INVALID', message: `${ctx}.${k} too long (>500)` };
      }
    }
    // 라벨 상/하 분리 슬롯 색 override(미설정 시 블록 titleColor/descColor fallback)
    for (const k of ['titleColorTop','descColorTop','titleColorBottom','descColorBottom']) {
      if (c[k] !== undefined && c[k] !== null && c[k] !== '') {
        if (!_isColor(c[k])) return { ok: false, code: 'INVALID', message: `${ctx}.${k} invalid color` };
      }
    }
    if (c.cellBg !== undefined && c.cellBg !== null && c.cellBg !== '') {
      if (!_isColor(c.cellBg)) return { ok: false, code: 'INVALID', message: `${ctx}.cellBg invalid color` };
    }
    if (c.borderWidth !== undefined && c.borderWidth !== null) {
      if (!_isInt(Number(c.borderWidth), 0, 20)) return { ok: false, code: 'INVALID', message: `${ctx}.borderWidth must be integer 0~20` };
    }
    if (c.borderColor !== undefined && c.borderColor !== null && c.borderColor !== '') {
      if (!_isColor(c.borderColor)) return { ok: false, code: 'INVALID', message: `${ctx}.borderColor invalid color` };
    }
    if (c.icon !== undefined && c.icon !== null) {
      if (typeof c.icon !== 'object') return { ok: false, code: 'INVALID', message: `${ctx}.icon must be object` };
      if (c.icon.svg !== undefined && c.icon.svg !== null) {
        if (!_isSafeSvg(c.icon.svg)) return { ok: false, code: 'INVALID', message: `${ctx}.icon.svg unsafe or too long (≤20000, no <script/on*=/javascript:)` };
      }
    }
    if (c.iconBg !== undefined && c.iconBg !== null && c.iconBg !== '') {
      if (!_isColor(c.iconBg)) return { ok: false, code: 'INVALID', message: `${ctx}.iconBg invalid color` };
    }
    if (c.iconColor !== undefined && c.iconColor !== null && c.iconColor !== '') {
      if (!_isColor(c.iconColor)) return { ok: false, code: 'INVALID', message: `${ctx}.iconColor invalid color` };
    }
    /* ★1017t1d1 — 카드 「줄」(line-host 다섯 번째 주인). 잣대는 다른 세 주인과 같은 lnValidateLines
       한 벌(comparison-block.js :88·laurel-block.js :615 과 같은 꼴). null = 그 키를 지운다(줄 모드 해제). */
    if (c.lines !== undefined && c.lines !== null) {
      const lr = lnValidateLines(c.lines, `${ctx}.lines`, LN_KINDS, 'a card line');
      if (lr) return { ok: false, code: lr.code, message: lr.message };
    }
    return { ok: true };
  };

  if (partial.cards !== undefined) {
    if (!Array.isArray(partial.cards)) return { ok: false, code: 'INVALID', message: 'cards must be array' };
    if (partial.cards.length < 1 || partial.cards.length > 64) {
      return { ok: false, code: 'INVALID', message: `cards length ${partial.cards.length} out of range [1,64]` };
    }
    let _oldCards = []; try { _oldCards = JSON.parse(block.dataset.cards || '[]'); } catch (_) {}
    for (let i = 0; i < partial.cards.length; i++) {
      if (_oldCards[i] !== undefined && JSON.stringify(partial.cards[i]) === JSON.stringify(_oldCards[i])) continue;   // 79 리뷰1 ③ — 이번에 안 바뀐 카드(옛 값 글자 그대로)는 검사 밖 · 바뀐/새 카드만 검사(옛 값 고치기·지우기 0)
      const r = _validateCard(partial.cards[i], `cards[${i}]`);
      if (!r.ok) return r;
    }
    _pushOnce();
    block.dataset.cards = JSON.stringify(partial.cards);
    applied.cards = partial.cards.length;
    needGridSync = false; // 풀 교체했으므로 sync 불필요
  }

  if (partial.patchCards !== undefined) {
    if (!Array.isArray(partial.patchCards)) return { ok: false, code: 'INVALID', message: 'patchCards must be array' };
    if (partial.patchCards.length === 0 || partial.patchCards.length > 16) {
      return { ok: false, code: 'INVALID', message: `patchCards length ${partial.patchCards.length} out of range [1,16]` };
    }
    let curCards;
    try { curCards = JSON.parse(block.dataset.cards || '[]'); }
    catch (_) { curCards = []; }
    if (!Array.isArray(curCards)) curCards = [];
    const appliedPatches = [];
    for (let i = 0; i < partial.patchCards.length; i++) {
      const p = partial.patchCards[i];
      if (!p || typeof p !== 'object') return { ok: false, code: 'INVALID', message: `patchCards[${i}] must be object` };
      if (!Number.isInteger(p.index) || p.index < 0 || p.index >= curCards.length) {
        return { ok: false, code: 'NOT_FOUND', message: `patchCards[${i}].index out of range [0,${curCards.length - 1}]: ${p.index}` };
      }
      const { index, ...partialCard } = p;
      const r = _validateCard(partialCard, `patchCards[${i}]`);
      if (!r.ok) return r;
      const cur = curCards[index] || {};
      // icon 객체는 deep merge (svg만 들어오면 기존 icon 유지하고 svg만 교체)
      const merged = { ...cur, ...partialCard };
      if (partialCard.icon !== undefined && partialCard.icon !== null && typeof partialCard.icon === 'object') {
        merged.icon = { ...(cur.icon || {}), ...partialCard.icon };
      }
      curCards[index] = merged;
      appliedPatches.push({ index, ...partialCard });
    }
    _pushOnce();
    block.dataset.cards = JSON.stringify(curCards);
    applied.patchCards = appliedPatches;
  }

  // grid 크기 변경 후 cards 풀 교체가 없었다면 자동 sync (insertCanvasGrid 미러)
  if (needGridSync && block.dataset.cardMode === 'simple') {
    const cols  = parseInt(block.dataset.gridCols) || 1;
    const rows  = parseInt(block.dataset.gridRows) || 1;
    const total = cols * rows;
    let curCards;
    try { curCards = JSON.parse(block.dataset.cards || '[]'); } catch (_) { curCards = []; }
    if (!Array.isArray(curCards)) curCards = [];
    while (curCards.length < total) curCards.push({ title: '카드 제목', desc: '', imgSrc: '', cellBg: '' });
    while (curCards.length > total) curCards.pop();
    block.dataset.cards = JSON.stringify(curCards);
    applied.cardsSynced = total;
  }

  // ── 4) layers 풀 교체 / patch ───────────────────────────────────────────────────
  const _validateLayer = (l, ctx) => {
    if (!l || typeof l !== 'object') return { ok: false, code: 'INVALID', message: `${ctx} must be object` };
    if (l.type !== undefined && l.type !== null) {
      if (!_LAYER_TYPES.includes(l.type)) return { ok: false, code: 'INVALID', message: `${ctx}.type must be shape|image|text` };
    }
    if (l.x !== undefined && l.x !== null) {
      if (!_isInt(Number(l.x), -4000, 4000)) return { ok: false, code: 'INVALID', message: `${ctx}.x must be integer -4000~4000` };
    }
    if (l.y !== undefined && l.y !== null) {
      if (!_isInt(Number(l.y), -4000, 4000)) return { ok: false, code: 'INVALID', message: `${ctx}.y must be integer -4000~4000` };
    }
    if (l.w !== undefined && l.w !== null) {
      if (!_isInt(Number(l.w), 1, 4000)) return { ok: false, code: 'INVALID', message: `${ctx}.w must be integer 1~4000` };
    }
    if (l.h !== undefined && l.h !== null) {
      if (!_isInt(Number(l.h), 1, 4000)) return { ok: false, code: 'INVALID', message: `${ctx}.h must be integer 1~4000` };
    }
    if (l.color !== undefined && l.color !== null && l.color !== '') {
      if (!_isColor(l.color)) return { ok: false, code: 'INVALID', message: `${ctx}.color invalid color` };
    }
    if (l.radius !== undefined && l.radius !== null) {
      if (!_isInt(Number(l.radius), 0, 400)) return { ok: false, code: 'INVALID', message: `${ctx}.radius must be integer 0~400` };
    }
    if (l.src !== undefined && l.src !== null) {
      if (typeof l.src !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.src must be string` };
      if (l.src.length > 200000) return { ok: false, code: 'TOO_LARGE', message: `${ctx}.src too long (>200000)` };
      if (/["\r\n]/.test(l.src)) return { ok: false, code: 'INVALID', message: `${ctx}.src contains quote/newline (escape unsafe)` };
    }
    if (l.content !== undefined && l.content !== null) {
      if (typeof l.content !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.content must be string` };
      if ([...l.content].length > 2000) return { ok: false, code: 'INVALID', message: `${ctx}.content too long (>2000)` };
    }
    if (l.fontSize !== undefined && l.fontSize !== null) {
      if (!_isInt(Number(l.fontSize), 4, 400)) return { ok: false, code: 'INVALID', message: `${ctx}.fontSize must be integer 4~400` };
    }
    if (l.fontWeight !== undefined && l.fontWeight !== null) {
      const fw = String(l.fontWeight);
      if (!_FW_ALLOWED.includes(fw)) return { ok: false, code: 'INVALID', message: `${ctx}.fontWeight must be one of ${_FW_ALLOWED.join('|')}` };
    }
    if (l.align !== undefined && l.align !== null) {
      if (!_ALIGN_ALLOWED.includes(l.align)) return { ok: false, code: 'INVALID', message: `${ctx}.align must be left|center|right` };
    }
    if (l.label !== undefined && l.label !== null) {
      if (typeof l.label !== 'string') return { ok: false, code: 'INVALID', message: `${ctx}.label must be string` };
      if ([...l.label].length > 100) return { ok: false, code: 'INVALID', message: `${ctx}.label too long (>100)` };
    }
    return { ok: true };
  };

  if (partial.layers !== undefined) {
    if (!Array.isArray(partial.layers)) return { ok: false, code: 'INVALID', message: 'layers must be array' };
    if (partial.layers.length > 64) return { ok: false, code: 'INVALID', message: `layers length ${partial.layers.length} > 64` };
    for (let i = 0; i < partial.layers.length; i++) {
      const r = _validateLayer(partial.layers[i], `layers[${i}]`);
      if (!r.ok) return r;
      // type은 풀 교체일 때 필수
      if (!partial.layers[i].type) return { ok: false, code: 'INVALID', message: `layers[${i}].type required (shape|image|text)` };
    }
    _pushOnce();
    block.dataset.layers = JSON.stringify(partial.layers);
    applied.layers = partial.layers.length;
  }

  if (partial.patchLayers !== undefined) {
    if (!Array.isArray(partial.patchLayers)) return { ok: false, code: 'INVALID', message: 'patchLayers must be array' };
    if (partial.patchLayers.length === 0 || partial.patchLayers.length > 16) {
      return { ok: false, code: 'INVALID', message: `patchLayers length ${partial.patchLayers.length} out of range [1,16]` };
    }
    let curLayers;
    try { curLayers = JSON.parse(block.dataset.layers || '[]'); }
    catch (_) { curLayers = []; }
    if (!Array.isArray(curLayers)) curLayers = [];
    const appliedPatches = [];
    for (let i = 0; i < partial.patchLayers.length; i++) {
      const p = partial.patchLayers[i];
      if (!p || typeof p !== 'object') return { ok: false, code: 'INVALID', message: `patchLayers[${i}] must be object` };
      if (!Number.isInteger(p.index) || p.index < 0 || p.index >= curLayers.length) {
        return { ok: false, code: 'NOT_FOUND', message: `patchLayers[${i}].index out of range [0,${curLayers.length - 1}]: ${p.index}` };
      }
      const { index, ...partialLayer } = p;
      const r = _validateLayer(partialLayer, `patchLayers[${i}]`);
      if (!r.ok) return r;
      const cur = curLayers[index] || {};
      curLayers[index] = { ...cur, ...partialLayer };
      appliedPatches.push({ index, ...partialLayer });
    }
    _pushOnce();
    block.dataset.layers = JSON.stringify(curLayers);
    applied.patchLayers = appliedPatches;
  }

  // grad* 미세조정만 들어오고 textBg를 직접 주지 않은 경우(MCP/자동조립) → textBg 재조립.
  // textBg를 같이 보냈으면 사용자 의도 우선이라 덮지 않음.
  if ((applied.gradDir !== undefined || applied.gradOpacity !== undefined || applied.gradStopPos !== undefined) && partial.textBg === undefined) {
    const _gd = block.dataset.gradDir;
    const _dir = (_gd === undefined || _gd === '' || isNaN(parseInt(_gd))) ? null : parseInt(_gd);
    const _stop = parseInt(block.dataset.gradStopPos) || 0;
    const _op   = block.dataset.gradOpacity !== undefined ? parseInt(block.dataset.gradOpacity) : 85;
    block.dataset.textBg = _cvbBuildGrad(_dir, _stop, _op);
    applied.textBg = block.dataset.textBg;
  }

  if (Object.keys(applied).length === 0) {
    return { ok: false, code: 'INVALID', message: 'no valid fields applied' };
  }

  // ── 5) 재렌더 ───────────────────────────────────────────────────────────────────
  try {
    window.renderCanvas?.(block);
  } catch (e) {
    return { ok: false, code: 'RENDER_ERROR', message: e.message };
  }

  // ── 6) 우측 패널 갱신 (선택 상태일 때만) ───────────────────────────────────────
  if (block.classList.contains('selected')) {
    try {
      if (block.dataset.cardMode === 'simple' && typeof window.showSimpleCardProperties === 'function') {
        window.showSimpleCardProperties(block);
      } else if (typeof window.showCanvasProperties === 'function') {
        window.showCanvasProperties(block);
      }
    } catch (_) {}
  }
  // 7) 레이어 패널 (layerName 변경 가능성 대비)
  try { window.buildLayerPanel?.(); } catch (_) {}

  window.scheduleAutoSave?.();

  return { ok: true, blockId, before, applied };
}

// ── window 노출 ────────────────────────────────────────────────────────────
window.makeCanvasBlock  = makeCanvasBlock;
Object.assign(window, { cvbCardIndexAt, cvbSelectedCards, cvbCardSelect, cvbCardPick, cvbClearCardSel, cvbCopyCards, cvbSetCardImages });   // C1 카드 고르기
window.addCanvasBlock   = addCanvasBlock;
window.renderCanvas     = renderCanvas;
// window 노출 — banner02 패턴 미러
window.updateCanvasBlock = updateCanvasBlock;
/* ★1017t1d1 — 「끝 표본」 래퍼(js/model-update-history.js, window.update*Block 전부를 감싼다)를
   «안 타는» 원본. chat-block.js updateChatBlockRaw·laurel-block.js updateLaurelBlockRaw 와 같은 관용구
   (이름이 그 정규식에 안 걸리게 Raw 로 끝낸다). line-host.js lnCardHost 의 moveLine «다른 카드로» 가지
   (한 제스처가 두 문으로 나가는 호출자) 전용 — ⛔일반 호출부는 window.updateCanvasBlock 를 쓴다. */
window.updateCanvasBlockRaw = updateCanvasBlock;
window._triggerCvbCardImage = _triggerCvbCardImage;
window._cvbBuildGrad = _cvbBuildGrad;

export { makeCanvasBlock, addCanvasBlock, updateCanvasBlock, renderCanvas, CARD_DEFAULT_OPTS, _cvbBuildGrad, _cvbBackgroundSize };   // _cvbBackgroundSize — 비교 이미지 칸(1012t1D3)이 같은 식을 쓴다
// 인라인 편집의 «판정 술어»와 그 술어가 보는 상수 — 단위테스트가 리터럴을 다시 적지 않도록
// 여기서 가져다 쓴다(테스트 기대값에 셀렉터/필드목록을 박으면 SSOT 가 둘로 갈린다).
export { _cvbEditable, _cvbReadText, _appendCardTexts, _CVB_EDIT_SEL, _CVB_EDIT_FIELDS };
/* ★1020t1c — 글자색 자동의 한 자리. 짝 검사(tests/unit/cvb-card-auto-text-color.test.mjs)가 ★실물을 불러 잰다. */
export { cvbAutoTextColor, CVB_TEXT_LUM_DARK };
export { cvbSetCardImages };   // 79 리뷰1 ③ — 단위 하네스
