// ── Sticker Block (플로팅 오버레이) ───────────────────────────────────────
// 섹션 안에 absolute로 떠있는 작은 뱃지. 어노테이션과 같은 overlay 패턴.
// 첫 종류: 원 + NEW 텍스트 (빨간 배경 + 흰 글자)
//
// 의존성:
//   - window.getSelectedSection / showNoSelectionHint / pushHistory /
//     bindStickerSelect / scheduleAutoSave

// B13: sticky — 마지막에 쓴 스티커 스타일을 shape별로 기억해 다음 addStickerBlock 기본값으로 사용.
//      위치(x/y)·절대크기·text 내용은 제외(cascade/placeholder 담당), 스타일 토큰만 캡처.
const _lastStickerStyle = Object.create(null);  // { [shape]: {필드...}, __last: {...} }
// 위치 다양화는 addStickerBlock cascade(A25)로 처리.
const STICKER_DEFAULTS = {
  shape: 'circle',
  size: 60,
  text: 'NEW',
  bgColor: '#e74c3c',
  textColor: '#ffffff',
  fontSize: 14,
  fontWeight: 700,
  x: 40,
  y: 40,
};

/* ★«부분 서식 HTML» 한 벌 = js/util/sanitize-rich-text.js (2026-10-08 · 지디 판정으로 ★이사했다).
 *   ★왜 — ★모달 슬롯(수지②)이 ★같은 일을 해야 한다. 베끼면 ★명부가 둘이 되고 조용히 갈린다.
 *   ★본문 로직은 ★한 글자도 안 바뀌었다(이름만). ★그 무변을 ★tests/dom/rich-text-sanitize.dom.spec.js 가 잰다 —
 *     ★이사 ★전에 ★먼저 세워 ★7/7 초록을 받아 두었고, ★이사 뒤 ★같은 입구로 ★다시 초록이어야 한다.
 *   ★★window 알리아스 ★둘은 ★여기 ★그대로 둔다 — ★기존 호출자(js/sticker-select.js)가 그걸 부른다.
 *     ⛔모달은 ★이 전역을 부르지 «않는다» — ★그 모듈을 ★직접 import 한다(이름이 거짓말을 하지 않게).
 *     ★S7 이 ★`window._sanitizeStickerHtml === sanitizeRichTextHtml` 을 잠근다(★사본이 아니라 한 벌). */
import { stripCtlChars, sanitizeRichTextHtml, richTextHasFormatting } from '../util/sanitize-rich-text.js';
window._sanitizeStickerHtml     = sanitizeRichTextHtml;
window._stickerHtmlHasFormatting = richTextHasFormatting;
/* ★svg 문자열 거르개 한 벌 = js/util/sanitize-svg.js (1013t2B5 · 마킹 블럭의 커스텀 아이콘).
 *   그릴 때는 여기서 직접 부르고, 고전 스크립트(js/count-sticker-tool.js)는 dataset 에 «쓸 때» 아래 알리아스로 부른다(사본이 아니라 같은 함수). */
import { sanitizeSvgString, sanitizeIconMarkup, svgDroppedNote } from '../util/sanitize-svg.js';
import { burstPoints, burstRingR, BURST_DEFAULTS } from './burst-geometry.js';   // B2 톱니 스탬프(261114) — 자체 제작 도형
import { escHtml } from '../props/_helpers.js';   // HTML 이스케이프 정본 한 벌(사본 금지 — name-axes-to-markup X9)
import { safeImgSrc } from './zoom-geometry.js';   // 저장본 src → 마크업 (따옴표·꺾쇠·모르는 scheme 은 빈 값)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const cornersCss = (a, s) => globalThis.cornerRadii?.cornersCss(a, s) ?? `${s}px`;
window._sanitizeSvgString = sanitizeSvgString;
window._svgDroppedNote = svgDroppedNote;   // 고전·비모듈 부르는 곳(block-factory 아이콘 → 스티커 변환 토스트)의 같은 낱말

/* 마킹 블럭(data-count)의 아이콘 표기(data-count-style="icon") — .sticker-text 자리에 들어갈 마크업. (1013t2B5)
 *   크기 = 폰트 크기, 색 = 글자색(투명 모양이면 배경색) — 그 두 칸이 아이콘에도 그대로 먹는다.
 *   ★em·상속에 기대지 않고 px·색을 «숫자로» 굽는다(내보내기·미리보기 클론이 같은 그림을 내게).
 *   · 내장 글리프: js/count-sticker-tool.js 의 표(CountSticker.glyphSvg).
 *   · custom: data-count-icon-svg 를 «그릴 때마다» 다시 거른다 — 저장본을 손대 넣은 on*·script 가 여기서 걸린다. 거른 결과가 비면 기본 글리프.
 *   ⚠️글리프 표가 안 실렸으면(고전 스크립트 사고) 콘솔에 알리고 null — 부르는 쪽이 옛 글자 길로 그린다(조용히 다른 그림을 안 그린다). */
/* 그릴 때마다 도는 세척을 줄인다(2차 · D1) — «같은 문자열 · 같은 크기 · 같은 색»이면 바로 앞 결과를 다시 쓴다(한 칸짜리).
   섹션 일괄·로드·undo 는 같은 svg 를 든 블럭을 줄지어 그리므로 한 칸이면 거의 다 맞는다. 값은 «거른 결과»만 든다. */
let _cntIconCacheKey = null, _cntIconCacheVal = '';
function _countIconHTML(block, sizePx, color) {
  const CS = window.CountSticker;
  if (!CS || typeof CS.glyphSvg !== 'function') {
    console.error('[sticker] CountSticker(글리프 표)가 안 실렸다 — 마킹 아이콘을 그리지 못한다', block.id);
    return null;
  }
  const safeColor = String(color || '').replace(/["<>;]/g, '');
  let svg = '';
  if (block.dataset.countIcon === 'custom') {
    const raw = block.dataset.countIconSvg || '';
    /* id 접두사(3차 · N2) — svg 가 id 를 쓸 때만(그라데이션·clipPath·mask). 같은 아이콘을 든 블럭이 여럿이어도 url(#…) 가 제 것을 가리키게
       블럭 id 에서 짓는다(복제·붙여넣기는 블럭 id 를 새로 지은 뒤 다시 그린다). id 가 없는 아이콘은 접두사가 없어 캐시가 블럭을 넘어 맞는다. */
    const _bid = /\bid\s*=/i.test(raw) ? String(block.id || '').replace(/[^A-Za-z0-9_-]/g, '') : '';
    const idPrefix = _bid ? `mk-${_bid}-` : '';
    const key = sizePx + '|' + safeColor + '|' + idPrefix + '|' + raw;
    if (key !== _cntIconCacheKey) {
      const cleaned = sanitizeSvgString(raw, {
        root: { width: String(sizePx), height: String(sizePx), style: `color:${safeColor};display:block;flex:none;pointer-events:none;` },
        idPrefix,
      });
      /* 걸러 보니 «그릴 것»이 없으면(빈 껍데기 <svg></svg> 등) 빈 값으로 — 아래에서 기본 글리프로 떨어진다(3차 · N11).
         판정은 쓰는 길(CountSticker.setGroup)과 같은 함수 하나다. */
      _cntIconCacheVal = CS.svgDrawable(cleaned) ? cleaned : '';
      _cntIconCacheKey = key;
    }
    svg = _cntIconCacheVal;
  }
  if (!svg) {
    const name = CS.iconNameOf(block.dataset.countIcon);
    svg = CS.glyphSvg(name === 'custom' ? CS.GLYPH_DEFAULT : name, { size: sizePx, color: safeColor });
  }
  return `<span class="sticker-count-icon" style="display:flex;align-items:center;justify-content:center;line-height:0;pointer-events:none;">${svg}</span>`;
}

/* 마킹 블럭(data-count)의 «옆 텍스트 라벨»(data-count-label) — 마커 블럭 «안»의 자식 한 개. (1013t2B5)
 *   ★상자는 마커 그대로다 — 선택 outline·코너 손잡이·회전·찍는 중심·섹션 가두기는 전부 마커(sizeW×sizeH) 기준이고,
 *     라벨은 마커의 자식이라 이동·회전·복제·삭제를 같이 탄다(라벨을 눌러도 블럭이 골라지고 끌린다).
 *   ★자리 스타일은 전부 «인라인»이다 — 저장본·미리보기·내보내기 클론이 에디터 CSS 없이도 같은 자리에 그린다.
 *     (CSS 에는 «편집 중» 표시만 있다 — css/editor-blocks.css.) ⛔편집 진입 때 인라인 style 을 쓰지 마라(저장본에 굳는다).
 *   자리 4갈래(data-count-label-pos): right(기본) · left · top · bottom — 마커 옆에 gap(= 마커 폭의 20%)만큼 띄운다.
 *   색(data-count-label-color)이 없으면 마커 배경색을, 크기(data-count-label-size)가 없으면 마커 폰트 크기를,
 *   굵기(data-count-label-weight)가 없으면 마커 폰트 굵기를 따른다 — 폴백은 _countLabelLook 한 자리.
 *   ★1017t1j1(현빈) — 크기(data-count-label-size)가 «있으면» 마커 크기(일괄 조절·코너 드래그)를 따라 ★비율로 같이 커진다
 *     (js/count-sticker-tool.js countStickerRescaleLabel · 호출자 js/props/prop-sticker-count.js applySize · js/sticker-select.js 코너드래그).
 *     키가 없을 때의 폴백(마커 폰트 크기를 따른다)은 그대로다 — 이건 «키가 있을 때»만의 추가 동작이다.
 *   글자는 «평문»이다 — 이스케이프해서 넣는다(\n 은 white-space:pre 가 줄바꿈으로 그린다).
 *   opts.empty = 글자가 없어도 빈 라벨을 만든다(더블클릭 인라인 편집의 진입 — js/sticker-select.js). */
const COUNT_LABEL_POS = ['right', 'left', 'top', 'bottom'];
/* 라벨의 «보이는 값» 한 자리(2차 · D6) — 그리기와 우측 패널(js/props/prop-sticker-count.js)이 같은 폴백을 읽는다.
   ⛔패널에 폴백을 다시 적지 마라(1차에 패널은 검정, 그리기는 스티커 기본색이라 색 키 없는 블럭에서 둘이 갈렸다). */
function _countLabelLook(block) {
  const d = block.dataset;
  const size0 = parseInt(d.size) || STICKER_DEFAULTS.size;
  const sizeW = parseInt(d.sizeW) || size0;
  const fs    = parseInt(d.fontSize) || STICKER_DEFAULTS.fontSize;
  const fw    = parseInt(d.fontWeight) || STICKER_DEFAULTS.fontWeight;
  const lsRaw = parseInt(d.countLabelSize);
  const lwRaw = parseInt(d.countLabelWeight);
  return {
    pos:    COUNT_LABEL_POS.includes(d.countLabelPos) ? d.countLabelPos : 'right',
    gap:    Math.round(sizeW * 0.2),
    size:   Number.isFinite(lsRaw) ? Math.min(150, Math.max(6, lsRaw)) : fs,
    weight: Number.isFinite(lwRaw) ? Math.min(900, Math.max(100, lwRaw)) : fw,
    color:  d.countLabelColor || d.bgColor || STICKER_DEFAULTS.bgColor,
  };
}
window._stickerCountLabelLook = _countLabelLook;

function _countLabelHTML(block, opts) {
  const d = block.dataset;
  if (!d.count) return '';
  const raw = d.countLabel;
  const has = raw != null && raw !== '';
  if (!has && !(opts && opts.empty)) return '';
  const look  = _countLabelLook(block);
  const pos   = look.pos, gap = look.gap;
  const color = String(look.color).replace(/["<>;]/g, '');
  const place = pos === 'left'   ? `right:100%;top:50%;transform:translateY(-50%);margin-right:${gap}px;text-align:right;`
              : pos === 'top'    ? `bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:${gap}px;text-align:center;`
              : pos === 'bottom' ? `top:100%;left:50%;transform:translateX(-50%);margin-top:${gap}px;text-align:center;`
              :                    `left:100%;top:50%;transform:translateY(-50%);margin-left:${gap}px;text-align:left;`;
  const safe = has ? stripCtlChars(String(raw)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';
  return `<span class="sticker-count-label" data-pos="${pos}" style="position:absolute;${place}`
    + `white-space:pre;line-height:1.2;font-size:${look.size}px;font-weight:${look.weight};font-style:normal;text-decoration:none;color:${color};">${safe}</span>`;
  /* ⛔여기에 outline:none 을 인라인으로 넣지 마라(3차 · N1) — 인라인이 스타일시트를 이겨 «편집 중 점선»(css/editor-blocks.css)이 한 번도 안 그려졌다.
     편집 중이 아닌 라벨은 포커스를 못 받으므로(contenteditable 없음) 포커스 링을 끌 것도 없다. */
}
window._stickerCountLabelHTML = _countLabelHTML;

function renderStickerBlock(block) {
  _renderStickerBlockInner(block);
  window.applyFlip?.(block);   // Q17 — transform 을 통째로 다시 쓴 뒤 반전(dataset.flipH/V)을 다시 붙인다(js/block-flip.js)
  // 섹션 밖 크롭(--sec-clip) 재계산 — 렌더 branch들의 cssText 대입이 인라인 스타일을 통째로
  // 덮어써 기존 변수가 지워지므로 매 렌더 후 필수. shape별 early return과 무관하게 wrapper에서
  // 일괄 처리, auto 폭(max-content) 측정 위해 layout 확정 후(rAF).
  requestAnimationFrame(() => _updateStickerSecClip(block));
}

function _renderStickerBlockInner(block) {
  const shape      = block.dataset.shape      || STICKER_DEFAULTS.shape;
  const size       = parseInt(block.dataset.size)       || STICKER_DEFAULTS.size;
  // 모서리 핸들 리사이즈 시 W/H 독립 (sizeW/sizeH 우선, 없으면 size로 정사각)
  const sizeW      = parseInt(block.dataset.sizeW) || size;
  const sizeH      = parseInt(block.dataset.sizeH) || size;
  const text       = stripCtlChars(block.dataset.text ?? STICKER_DEFAULTS.text);
  const bgColor    = block.dataset.bgColor    || STICKER_DEFAULTS.bgColor;
  const textColor  = block.dataset.textColor  || STICKER_DEFAULTS.textColor;
  const fontSize   = parseInt(block.dataset.fontSize)   || STICKER_DEFAULTS.fontSize;
  const fontWeight = parseInt(block.dataset.fontWeight) || STICKER_DEFAULTS.fontWeight;
  const x          = parseInt(block.dataset.x) || 0;
  const y          = parseInt(block.dataset.y) || 0;
  const imgSrc     = block.dataset.imgSrc || '';
  const mode       = block.dataset.mode || (imgSrc ? 'image' : 'text');
  // 회전 — circle/square/image 스티커도 드래그 회전 지원 (텍스트 스티커는 자체 브랜치에서 처리)
  const _stkRot    = parseFloat(block.dataset.rotation) || 0;
  const _stkRotCss = _stkRot ? `transform:rotate(${_stkRot}deg);transform-origin:center center;` : '';

  /* ★glow(이펙트 스티커 · 2026-10-06 지디 발주 FOUR) — 그림은 js/fx/glow-render.js(SVG filter · seed 고정).
     상자 = sizeW×sizeH, 후광은 overflow:visible 로 상자 밖까지. 저장은 dataset 만 — 매번 여기서 다시 그린다
     (리로드·undo·내보내기가 같은 seed 로 같은 모습). 필터 id = 'fxg-<block.id>'(highlightB 'hlb-rough-<id>' 와 같은 꼴).
     ⚠️GlowFx 가 아직 안 실렸으면(고전 스크립트 순서 사고) 빈 상자 + 콘솔 — 조용히 다른 그림을 그리지 않는다. */
  if (shape === 'glow') {
    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${sizeW}px;height:${sizeH}px;`
      + `background:transparent;overflow:visible;${_stkRotCss}`
      + `user-select:none;cursor:move;z-index:55;pointer-events:auto;`;
    if (!window.GlowFx || !window.FxSeed) { console.error('[sticker/glow] GlowFx·FxSeed 가 안 실렸다 — index.html 고전 스크립트 순서'); block.innerHTML = ''; return; }
    block.innerHTML = window.GlowFx.svg({
      filterId: 'fxg-' + (block.id || 'tmp'),
      kind: block.dataset.fxKind, glowColor: block.dataset.glowColor, coreColor: block.dataset.coreColor,
      intensity: block.dataset.intensity, spread: block.dataset.spread, rays: block.dataset.rays, chroma: block.dataset.chroma, seed: block.dataset.seed,
      fxOpacity: block.dataset.fxOpacity,
    });
    return;
  }

  /* ★coin(코인 스티커) — 그림은 js/fx/coin-draw.js(CoinFx.svg · 순수 SVG 문자열). glow 와 같은 꼴이다:
     상자 = sizeW×sizeH, 저장은 dataset 만 — 매번 여기서 다시 그린다(리로드·undo·복제·내보내기가 같은 그림).
     gradient·clipPath id 의 접두 = 'coin-<block.id>' — 블럭 id 가 바뀌면(복제) 다시 그려야 제 id 를 가리킨다.
     data-rotation 은 상자의 CSS 회전이고, 그리개엔 extRot 로 넘겨 «빛 방향»만 보정한다(코인이 돌아도 빛은 왼쪽 위).
     ⚠️CoinFx 가 안 실렸으면 빈 상자 + 콘솔 — 조용히 다른 그림을 그리지 않는다. */
  if (shape === 'coin') {
    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${sizeW}px;height:${sizeH}px;`
      + `background:transparent;overflow:visible;${_stkRotCss}`
      + `user-select:none;cursor:move;z-index:55;pointer-events:auto;`;
    block._coinLitRot = _stkRot;   // 이 그림의 빛이 맞춰진 회전값(아래 _relightCoinAfterRotate 가 읽는다 · 저장 안 됨)
    if (!window.CoinFx) { console.error('[sticker/coin] CoinFx 가 안 실렸다 — index.html 고전 스크립트 순서'); block.innerHTML = ''; return; }
    const d = block.dataset, D = window.CoinFx.DEFAULTS;
    const n = (v, fb) => { const p = parseFloat(v); return Number.isFinite(p) ? p : fb; };
    block.innerHTML = window.CoinFx.svg({
      idPrefix: 'coin-' + (block.id || 'tmp'),
      tilt: n(d.coinTilt, 0), dir: n(d.coinDir, 0),
      metal: d.coinMetal || D.metal, face: d.coinFace, side: d.coinSide,
      glyph: d.coinGlyph ?? D.glyph,
      k: n(d.coinK, D.k) / 100, gloss: n(d.coinGloss, D.gloss),
      blur: n(d.coinBlur, 0),   // 번짐(1013t2C3) — 없으면 0(= 옛 저장본은 그림이 그대로다)
      extRot: _stkRot,
    });
    return;
  }

  /* ★arrow(화살표 스티커 · 1013t2C4) — 그림은 js/fx/arrow-render.js(ArrowFx.svg · 순수 SVG 문자열 · marker/필터 0).
     위치 = 두 끝점(x1,y1)(x2,y2) — 선 형광펜(highlightB)과 같은 «선 스티커» 기계(끝점 손잡이 .hlb-handle · 몸통 끌기 = 두 점 평행이동).
     상자 = 그리개가 준 bbox(끝점·제어점·머리 외접 + pad). ★상자는 pointer-events:none — 맞힘은 그림 안 투명 굵은 path(stroke)만
     (대각선 화살표의 빈 귀퉁이가 아래 블럭 클릭을 먹지 않는다 · 캡처 리스너는 조상이라 그대로 돈다).
     ⚠️ArrowFx 가 안 실렸으면 빈 상자 + 콘솔 — 조용히 다른 그림을 그리지 않는다(glow·coin 선례). */
  if (shape === 'arrow') {
    const d = block.dataset;
    const fx = window.ArrowFx;
    const out = fx ? fx.svg({ x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, kind: d.arrowKind, head: d.arrowHead, tip: d.arrowTip,
      dash: d.arrowDash, thickness: d.thickness, bend: d.arrowBend, color: d.arrowColor, seed: d.seed }) : null;
    const bb = out ? out.bbox : { left: x, top: y, w: 0, h: 0 };
    block.style.cssText = `position:absolute;left:${bb.left}px;top:${bb.top}px;width:${bb.w}px;height:${bb.h}px;`
      + `background:transparent;overflow:visible;user-select:none;cursor:move;z-index:55;pointer-events:none;`;
    if (!out) { console.error('[sticker/arrow] ArrowFx 가 안 실렸다 — index.html 고전 스크립트 순서(js/fx/arrow-render.js)'); block.innerHTML = ''; return; }
    block.innerHTML = out.html;
    return;
  }

  if (shape === 'highlight') {
    // 형광펜 모드 — 색 사각형 (글자 없음), W/H 별도, z-index 낮음 (텍스트 아래)
    const hlW = parseInt(block.dataset.hlW) || 160;
    const hlH = parseInt(block.dataset.hlH) || 28;
    const hlColor = block.dataset.hlColor || 'rgba(255, 235, 70, 0.7)';
    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${hlW}px;height:${hlH}px;`
      + `background:${hlColor};border-radius:4px;`
      + `user-select:none;cursor:move;z-index:1;pointer-events:auto;`;
    block.innerHTML = '';
    return;
  }

  if (shape === 'text') {
    // [스트로크 v2 마이그레이션] 구버전(1배 렌더 시절)에 저장된 블록은 strokeV 마커가 없다.
    // 2배 렌더 정합화로 보이는 두께가 2배가 되는 것을 막기 위해 1회만 절반으로 환산해
    // 기존 저장 프로젝트의 '보이는 두께'를 그대로 유지한다. 신규 블록은
    // makeStickerBlock/updateStickerBlock(shape→text)에서 strokeV='2' 마킹되어 스킵.
    // dataset은 직렬화로 영속 → 재로드 시 이중 환산 없음.
    if (block.dataset.strokeV !== '2') {
      const _legacyW = parseFloat(block.dataset.strokeWidth);
      if (Number.isFinite(_legacyW) && _legacyW > 0) block.dataset.strokeWidth = String(_legacyW / 2);
      block.dataset.strokeV = '2';
    }
    // 텍스트 스티커 — 캔버스에 자유 배치하는 텍스트 (auto-size, 풀 옵션)
    const tFontFamily    = block.dataset.fontFamily    || "'Pretendard', sans-serif";
    const tFontSize      = parseInt(block.dataset.fontSize) || 32;
    const tFontWeight    = parseInt(block.dataset.fontWeight) || 700;
    const tTextColor     = block.dataset.textColor     || '#222222';
    const tStrokeWidth   = parseFloat(block.dataset.strokeWidth) || 0;
    const tStrokeColor   = block.dataset.strokeColor   || '#ffffff';
    const tLetterSpacing = parseFloat(block.dataset.letterSpacing);
    const tTextAlign     = block.dataset.textAlign     || 'left';
    const tShadowOn      = block.dataset.shadowOn === '1';
    const tShadowX       = parseFloat(block.dataset.shadowX) || 0;
    const tShadowY       = parseFloat(block.dataset.shadowY) || 2;
    const tShadowBlur    = parseFloat(block.dataset.shadowBlur) || 4;
    const tShadowColor   = block.dataset.shadowColor   || 'rgba(0,0,0,0.4)';
    const tBgColor       = block.dataset?.fillHidden === '1' ? 'transparent' : (block.dataset.bgColor       || 'transparent');   // F6-2 숨김(키 = props/_fill-section setFillHiddenKey · import 0 = 하네스 단독 적재) — 칠만 안 함 · 색 키 그대로
    const tRotation      = parseFloat(block.dataset.rotation) || 0;
    const tText          = block.dataset.text ?? 'Text';
    // 폰트 스타일 (이탤릭) / 장식 (밑줄·취소선 — 공백 조합 허용)
    const tFontStyle = block.dataset.fontStyle === 'italic' ? 'italic' : 'normal';
    const _TEXT_DECOS = ['none', 'underline', 'line-through', 'underline line-through'];
    const tTextDeco = _TEXT_DECOS.includes(block.dataset.textDecoration) ? block.dataset.textDecoration : 'none';

    const tPadX = parseInt(block.dataset.padX);
    const tPadY = parseInt(block.dataset.padY);
    const padX = Number.isFinite(tPadX) ? tPadX : 10;
    const padY = Number.isFinite(tPadY) ? tPadY : 6;
    const lsStr     = Number.isFinite(tLetterSpacing) ? `${tLetterSpacing}px` : 'normal';
    const shadowStr = tShadowOn ? `${tShadowX}px ${tShadowY}px ${tShadowBlur}px ${tShadowColor}` : 'none';
    // -webkit-text-stroke는 글리프 윤곽 '중앙 정렬'이고 paint-order:stroke fill로 안쪽 절반이
    // fill에 덮여 실제 보이는 외곽선 두께 ≈ w/2. asset(border)/shape(SVG stroke)의 "값 N = 보이는 N px"
    // 시맨틱과 맞추기 위해 2배로 렌더 (dataset.strokeWidth 수치 자체는 불변).
    const strokeCss = tStrokeWidth > 0
      ? `-webkit-text-stroke:${tStrokeWidth * 2}px ${escHtml(tStrokeColor)};paint-order:stroke fill;`
      : '';
    const rotCss = tRotation !== 0 ? `transform:rotate(${tRotation}deg);transform-origin:center center;` : '';
    const safeText = stripCtlChars(tText).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // 박스 너비 — 'auto'(또는 미지정) = 내용맞춤, 고정 px = 그 폭 안에서 줄바꿈(원치 않는
    // 자동 줄바꿈 해소용으로 넓힘). box-sizing:border-box로 지정 폭이 padding 포함 총 박스폭이 되게 함
    // (패널 토글 시 offsetWidth로 seed하는 값과 일치).
    // auto는 max-content: absolute 요소의 shrink-to-fit이 섹션 우측 경계 안에서만 폭을 잡아
    // 경계에 붙이면 줄바꿈되던 것 → 프레임처럼 섹션 밖으로 자연 오버플로우 (\n 명시 줄바꿈은 pre-wrap 보존).
    const tBoxWraw = block.dataset.boxW;
    const tBoxW    = parseInt(tBoxWraw);
    const boxWCss  = (tBoxWraw && tBoxWraw !== 'auto' && Number.isFinite(tBoxW) && tBoxW > 0)
      ? `width:${tBoxW}px;box-sizing:border-box;` : 'width:max-content;';
    // 코너 라운드 — 미설정 시 4(기존 하드코딩 값과 동일, 무회귀)
    const tCornerR = Number.isFinite(parseInt(block.dataset.cornerRadius)) ? parseInt(block.dataset.cornerRadius) : 4;

    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;`
      + `background:${tBgColor};border-radius:${cornersCss(readCorners(block.dataset, 'cornerRadius', tCornerR), tCornerR)};`   /* 모서리 따로(7-3) */
      + `padding:${padY}px ${padX}px;${boxWCss}`
      + `display:inline-block;white-space:pre-wrap;word-break:break-word;`
      + `font-family:${tFontFamily};font-size:${tFontSize}px;font-weight:${tFontWeight};font-style:${tFontStyle};`
      + `color:${tTextColor};letter-spacing:${lsStr};text-align:${tTextAlign};`
      + `text-shadow:${shadowStr};${rotCss}`
      + `user-select:none;cursor:move;z-index:55;pointer-events:auto;line-height:1.25;`;
    // -webkit-text-stroke + paint-order는 span에 직접 적용해야 외곽선이 안정적으로 보임
    // (block 인라인-블럭에 상속만 의존하면 일부 환경에서 paint-order가 무시됨)
    // text-decoration도 span에 직접 — span이 inline-block이라 부모 장식이 전파되지 않음.
    const spanStyle = `display:inline-block;outline:none;text-decoration:${tTextDeco};${strokeCss}`;
    // U6b: dataset.textHtml(부분 서식)이 있으면 재-sanitize한 HTML을, 없으면 기존 평문 safeText 그대로.
    //   ⇒ 옛 저장본(textHtml 없음) 완전 무변·무회귀.
    const tInner = block.dataset.textHtml ? _sanitizeStickerHtml(block.dataset.textHtml) : safeText;
    block.innerHTML = `<span class="sticker-text" style="${spanStyle}">${tInner}</span>`;
    return;
  }

  if (shape === 'icon') {
    // U6(e): 아이콘 스티커 — Iconify SVG(또는 img fallback)를 인라인 렌더.
    //   드래그/리사이즈/회전은 일반 스티커(circle/square)와 동일 경로(코너 핸들).
    //   텍스트 편집 분기는 .sticker-text가 없으므로 자동 제외됨.
    const iconSvg   = block.dataset.iconSvg || block.dataset.imgSrc || '';
    const iconColor = block.dataset.iconColor || '';
    const colorCss  = iconColor ? `color:${iconColor};` : '';
    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${sizeW}px;height:${sizeH}px;`
      + `background:transparent;overflow:visible;`
      + `display:flex;align-items:center;justify-content:center;`
      + `${colorCss}${_stkRotCss}`
      + `user-select:none;cursor:move;z-index:55;pointer-events:auto;`;
    if (iconSvg && /^https?:\/\//.test(iconSvg)) {
      // URL인 경우 img로 (fetch 실패 fallback 등)
      block.innerHTML = `<img class="sticker-icon-img" src="${safeImgSrc(iconSvg)}" style="width:100%;height:100%;object-fit:contain;pointer-events:none;" draggable="false">`;
    } else if (iconSvg) {
      /* VISUAL-9(261119): id 든 아이콘(clip0 등)은 블럭 id 접두사 — 같은 아이콘 스티커·다른 아이콘끼리 url(#…) 가 남의 틀을 안 잡게(마킹 mk- 선례) */
      const _sbid = /\bid\s*=/i.test(iconSvg) ? String(block.id || '').replace(/[^A-Za-z0-9_-]/g, '') : '';
      block.innerHTML = sanitizeIconMarkup(iconSvg, _sbid ? { idPrefix: `stk-${_sbid}-` } : undefined);   // svg 또는 iconify <img> 폴백(SEC 2차)   // ★아이콘 스티커 svg 도 그릴 때 거른다(sanitize-svg.js 머리말의 «기존 구멍» · 저장본·라이브러리에서 온다)
      const svg = block.querySelector('svg');
      if (svg) {
        svg.setAttribute('width', sizeW);
        svg.setAttribute('height', sizeH);
        svg.style.display = 'block';
        svg.style.pointerEvents = 'none';
      } else {
        // svg 파싱 실패 시 raw 문자열(예: img 태그)도 그대로 들어옴 — pointer-events만 차단
        const inner = block.firstElementChild;
        if (inner) inner.style.pointerEvents = 'none';
      }
    } else {
      // placeholder (아이콘 미지정) — iconify-block과 동일한 빈 아이콘
      block.innerHTML = `<svg width="${sizeW}" height="${sizeH}" viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="1.5" style="pointer-events:none;"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
    }
    return;
  }

  if (shape === 'highlightB') {
    // 선 형태 형광펜 — 두 점 (x1,y1)→(x2,y2) 사이를 두께 thickness만큼 칠함
    // lineStyle: 'line' | 'wavy' | 'marker'
    const x1 = parseFloat(block.dataset.x1) || 0;
    const y1 = parseFloat(block.dataset.y1) || 0;
    const x2 = parseFloat(block.dataset.x2) || 0;
    const y2 = parseFloat(block.dataset.y2) || 0;
    const thickness = parseInt(block.dataset.thickness) || 12;
    const hlColor   = block.dataset.hlColor || 'rgba(255, 235, 70, 0.7)';
    /* ★1012t1J2 두들 다섯(js/fx/doodle-line-render.js DoodleLine) · ★모르는 값(앞날의 enum·손상)은 'line' 으로 떨어진다 —
       옛 판은 pathD = '' 라 선이 «안 보였다». DoodleLine 이 안 실렸으면 두들도 line 으로(그리고 크게 알린다 — glow 선례). */
    const _DL = window.DoodleLine;
    const _rawStyle = block.dataset.lineStyle || 'line';
    const _isDoodle = !!(_DL && _DL.STYLES.includes(_rawStyle));
    if (!_DL && ['scribble', 'brush', 'circle', 'double', 'scratch'].includes(_rawStyle)) {
      console.error('[sticker] DoodleLine 이 안 실렸다 — js/fx/doodle-line-render.js 의 script 태그를 확인하라. 두들을 직선으로 그린다.');
    }
    const lineStyle = (_isDoodle || ['line', 'wavy', 'marker'].includes(_rawStyle)) ? _rawStyle : 'line';
    const amplitude = parseFloat(block.dataset.amplitude) || 6;   // wavy 진폭(px)
    const period    = parseFloat(block.dataset.period)    || 30;  // wavy 주기(px)
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    // 회전 후 그리는 좌표계: 길이방향 = x축, 두께방향 = y축
    // amplitude를 thickness 위/아래로 펼치므로 bbox 패딩 = thickness/2 + amplitude
    const padThick = Math.ceil(thickness / 2) + 2;
    const padAmp   = lineStyle === 'wavy' ? Math.ceil(amplitude) + 2 : 0;
    const padMarker = lineStyle === 'marker' ? 4 : 0; // 끝부분 roughness 여유
    const padDoodle = _isDoodle ? _DL.extraPad(lineStyle, { thickness, amplitude, length }) : 0;
    const pad = padThick + padAmp + padMarker + padDoodle;
    /* ★1012t1J2 D1 — 길이 방향 넘침(circle 타원이 선분 양끝 밖으로 나감)을 회전각으로 나눠 축별 pad 에 얹는다.
       회전된 띠(길이 L+2·along, 두께 2·pad)의 축 정렬 외접 상자 = 끝점 상자 + (|cos|·along + |sin|·pad, |sin|·along + |cos|·pad).
       두들이 아니거나 along=0 이면 padX = padY = pad (옛 판과 같은 bbox). */
    const along = _isDoodle && _DL.extraPadAlong ? _DL.extraPadAlong(lineStyle, { thickness, amplitude, length }) : 0;
    const _ca = length > 0 ? Math.abs(dx) / length : 1, _sa = length > 0 ? Math.abs(dy) / length : 0;
    const padX = Math.max(pad, Math.ceil(_ca * along + _sa * pad));
    const padY = Math.max(pad, Math.ceil(_sa * along + _ca * pad));
    const bboxLeft = Math.min(x1, x2) - padX;
    const bboxTop  = Math.min(y1, y2) - padY;
    const bboxW    = Math.abs(dx) + padX * 2;
    const bboxH    = Math.abs(dy) + padY * 2;
    block.style.cssText = `position:absolute;left:${bboxLeft}px;top:${bboxTop}px;`
      + `width:${bboxW}px;height:${bboxH}px;`
      + `background:transparent;pointer-events:auto;user-select:none;z-index:1;`;
    // 내부 SVG — 회전된 좌표계에서 그림. 중심점 = (cx-bboxLeft, cy-bboxTop)
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    const lineLeft = cx - bboxLeft;
    const lineTop  = cy - bboxTop;
    // SVG 내부 좌표: viewBox 0 0 length (svgH); y 중심 = svgH/2
    const svgH = thickness + (padAmp + padMarker + padDoodle) * 2;
    const yMid = svgH / 2;

    // path 생성 ──────────────────────────────
    let pathD = '';
    if (lineStyle === 'line') {
      pathD = `M0,${yMid} L${length},${yMid}`;
    } else if (lineStyle === 'wavy') {
      // 사인파 근사 — 한 주기당 2개 cubic Bezier 사용 (왕복 1회)
      // 시작 high → low → high … 형태가 자연스러움
      const halfPeriod = Math.max(2, period / 2);
      pathD = `M0,${yMid}`;
      let dir = 1;
      for (let x = 0; x < length; x += halfPeriod) {
        const x2p = Math.min(x + halfPeriod, length);
        const xMid = (x + x2p) / 2;
        // quadratic — 컨트롤 포인트를 위/아래로 amplitude 만큼
        pathD += ` Q${xMid},${yMid + amplitude * dir} ${x2p},${yMid}`;
        dir *= -1;
      }
    } else if (lineStyle === 'marker') {
      // 형광펜 마커 — 끝점이 약간 거친 라인 (살짝 일그러진 곡선)
      // 살짝 비뚤어진 효과: 컨트롤 포인트를 미세하게 어긋나게
      const wobble = Math.min(2, thickness * 0.1);
      const c1x = length * 0.33;
      const c1y = yMid - wobble;
      const c2x = length * 0.66;
      const c2y = yMid + wobble * 0.6;
      pathD = `M0,${yMid} C${c1x},${c1y} ${c2x},${c2y} ${length},${yMid}`;
    }

    // 마커 전용 filter (feTurbulence + displacement) — block id 기반 고유 id
    const filterId = `hlb-rough-${String(block.id || 'tmp').replace(/[^A-Za-z0-9_-]/g, '')}`;   // id 는 저장본에서 온다 — 속성·url(#) 안에 들어가니 글자 거름
    const filterDef = (lineStyle === 'marker') ? `
      <defs>
        <filter id="${filterId}" x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3"/>
          <feDisplacementMap in="SourceGraphic" scale="${Math.min(2.5, thickness * 0.18)}"/>
        </filter>
      </defs>` : '';
    const filterAttr = (lineStyle === 'marker') ? ` filter="url(#${filterId})"` : '';

    // ★두들 — 획 목록(DoodleLine.paths)을 <path> 마다 찍는다. 흔들림은 저장된 seed 에서만(없으면 block.id 해시 — 옛 블럭도 결정적).
    let strokes;
    if (_isDoodle) {
      let seed = parseInt(block.dataset.seed, 10);
      if (!(seed > 0)) { seed = 0; for (const ch of String(block.id || 'hlb')) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0; seed = seed || 1; }
      const rng = window.FxSeed ? window.FxSeed.mulberry32(seed) : (() => 0.5);
      strokes = _DL.paths(lineStyle, { length, thickness, yMid, amplitude, rng });
    } else {
      strokes = [{ d: pathD, width: thickness, opacity: 1 }];
    }
    const pathsHTML = strokes.map(st => `<path class="sticker-hlb-line" d="${st.d}" `
      + `fill="none" stroke="${escHtml(hlColor)}" stroke-width="${st.width}"${st.opacity !== 1 ? ` stroke-opacity="${st.opacity}"` : ''} `
      + `stroke-linecap="round" stroke-linejoin="round"${filterAttr}/>`).join('');

    const svgNS = 'http://www.w3.org/2000/svg';
    block.innerHTML = `<svg class="sticker-hlb-svg" xmlns="${svgNS}" width="${length}" height="${svgH}" `
      + `viewBox="0 0 ${length} ${svgH}" preserveAspectRatio="none" `
      + `style="position:absolute;left:${lineLeft}px;top:${lineTop}px;`
      + `width:${length}px;height:${svgH}px;`
      + `transform:translate(-50%, -50%) rotate(${angle}deg);transform-origin:center center;`
      + `overflow:visible;cursor:move;pointer-events:auto;">`
      + filterDef
      + pathsHTML
      + `</svg>`;
    return;
  }

  /* 마킹 블럭의 사각 모서리(data-count-radius = «짧은» 변의 % · 0~50 · 1013t2B5 2차) — 키가 없으면 옛 고정값 8px 그대로(옛 저장본·일반 스티커 무변). */
  const _cntRadRaw = block.dataset.count ? parseFloat(block.dataset.countRadius) : NaN;
  /* ★% 를 CSS 에 그대로 주지 않는다(3차 · N3) — border-radius 의 % 는 가로·세로를 따로 재서 비정사각(코너 드래그로 120×56)에서 타원 모서리가 된다.
     «짧은 변 × %» 를 px 로 구워 어느 비율에서도 둥근 네모가 되게 한다. */
  /* B2(261114) — 톱니 스탬프: 바탕을 CSS 가 아니라 svg 다각형으로 그린다(clip-path 는 섹션 밖 크롭 --sec-clip 이 쓴다 — 겹치면 하나가 죽는다).
     마킹(data-count)은 circle/square 만 쓰므로 여기 안 들어온다. */
  const _isBurst = shape === 'burst' && !block.dataset.count;
  const radius = shape === 'circle' ? '50%' : _isBurst ? (mode === 'image' && imgSrc ? '50%' : '0')
    : (Number.isFinite(_cntRadRaw) ? `${Math.round(Math.min(sizeW, sizeH) * Math.min(50, Math.max(0, _cntRadRaw)) / 100)}px` : '8px');
  if (mode === 'image' && imgSrc) {
    // 이미지 모드 — 배경 색 무시, 이미지로 채움
    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${sizeW}px;height:${sizeH}px;`
      + `background:transparent;border-radius:${radius};overflow:hidden;`
      + `display:flex;align-items:center;justify-content:center;`
      + `${_stkRotCss}`
      + `user-select:none;cursor:move;z-index:55;pointer-events:auto;`;
    block.innerHTML = `<img class="sticker-img" src="${safeImgSrc(imgSrc)}" style="width:100%;height:100%;object-fit:cover;pointer-events:none;" draggable="false">`;
  } else {
    // 텍스트 모드 (기본)
    // 폰트 스타일(이탤릭)/장식(밑줄·취소선) — text shape 브랜치(:85-87)와 동일 파싱 규칙
    const bFontStyle = block.dataset.fontStyle === 'italic' ? 'italic' : 'normal';
    const _B_TEXT_DECOS = ['none', 'underline', 'line-through', 'underline line-through'];
    const bTextDeco = _B_TEXT_DECOS.includes(block.dataset.textDecoration) ? block.dataset.textDecoration : 'none';
    // 카운트 스티커(1012t1Z4)의 «투명» 모양 — 배경을 비우고 숫자를 배경색(bgColor)으로 칠한다.
    //   모양은 dataset.countShape 가 든다(circle|square|none). none 일 때도 dataset.shape 는 circle/square 그대로다.
    const _cntNone = !!block.dataset.count && block.dataset.countShape === 'none';
    const _bBg  = (_cntNone || _isBurst) ? 'transparent' : bgColor;
    const _bCol = _cntNone ? bgColor : textColor;
    block.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${sizeW}px;height:${sizeH}px;`
      + `background:${_bBg};color:${_bCol};border-radius:${radius};`
      + `display:flex;align-items:center;justify-content:center;`
      + `font-size:${fontSize}px;font-weight:${fontWeight};font-style:${bFontStyle};line-height:1;`
      + `${_stkRotCss}`
      + `user-select:none;cursor:move;z-index:55;pointer-events:auto;`;
    // outline:none — 더블클릭 편집(contenteditable+focus) 시 브라우저 기본 포커스링(주황 auto) 억제.
    //   text 스티커 span(:115)과 동일 컨벤션 → 편집 중 시각 = 블럭 레벨 선택 아웃라인만 (타 블럭과 정합).
    // text-decoration은 span에 직접 — flex 자식이라 부모 장식 전파에 의존하지 않음.
    // U6b: circle/square 뱃지도 편집 시 부분 서식이 붙을 수 있어 동일 분기(silent loss 방지).
    //   textHtml 있으면 재-sanitize, 없으면 기존 평문 text 그대로(무회귀).
    const bInner = _sanitizeStickerHtml(block.dataset.textHtml || text);   // data-text 도 마크업에 들어가므로 같은 세척기(평문은 그대로 · 처리기·스크립트만 빠짐)
    /* 마킹 블럭의 아이콘 표기(1013t2B5) — 번호 글자 대신 아이콘. 못 그리면(null) 아래 옛 글자 길 그대로. */
    const _cntIconHTML = (block.dataset.count && block.dataset.countStyle === 'icon') ? _countIconHTML(block, fontSize, _bCol) : null;
    const _burstSvg = _isBurst
      ? `<svg class="stk-burst" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;">`
        + `<polygon points="${burstPoints({ teeth: block.dataset.burstTeeth, depth: block.dataset.burstDepth, round: block.dataset.burstRound })}" fill="${_escAttrBurst(bgColor)}"/>`
        + ((block.dataset.burstRing ?? BURST_DEFAULTS.ring) === 'on'
          ? `<circle cx="50" cy="50" r="${burstRingR({ depth: block.dataset.burstDepth })}" fill="none" stroke="${_escAttrBurst(textColor)}" stroke-width="1.2" stroke-opacity="0.6" vector-effect="non-scaling-stroke"/>` : '')
        + `</svg>`
      : '';
    /* B3(261114) — 커스텀 인증마크: 원형·톱니 배지에 «둘레 글자»(원 따라 도는 글) · «테두리 링» · «작은 둘째 줄»(실측: 셋 다 없었다 —
       부분 서식은 font-size 를 안 받는다 · 공용 세척기를 넓히지 않고 칸을 따로 둔다). 마킹(data-count)은 제외. */
    const _mark = !block.dataset.count && (shape === 'circle' || _isBurst) ? _markLayers(block, { isBurst: _isBurst, textColor, fontSize }) : { svg: '', sub: '' };
    const _mainSpan = `<span class="sticker-text" style="text-align:center;padding:4px;outline:none;text-decoration:${bTextDeco};${(_isBurst || _mark.svg) ? 'position:relative;' : ''}">${bInner}</span>`;
    // 작은 줄은 편집 span(.sticker-text) «밖» 형제 — 안에 두면 더블클릭 편집이 끝날 때 본문 글에 섞인다
    const _textPart = _mark.sub ? `<div class="stk-mark-stack" style="position:relative;display:flex;flex-direction:column;align-items:center;line-height:1.1;">${_mainSpan}${_mark.sub}</div>` : _mainSpan;
    block.innerHTML = _burstSvg + _mark.svg + (_cntIconHTML || _textPart)
      + _countLabelHTML(block);   // 마킹 블럭의 옆 라벨(없으면 '') — 1013t2B5
  }
}

// 섹션 밖 크롭 — 편집 캔버스에서도 잘림(현빈 확정). 스티커 로컬 좌표(offset*)로 섹션 경계
// 침범량을 계산해 인라인 CSS 변수 --sec-clip(inset)에 기록한다. 실제 적용/해제는 CSS가 결정:
// .selected(조작 중)와 [data-overflow-visible=true] 섹션은 clip-path:none으로 무시.
// 인라인 변수라 저장 HTML·미리보기·Export 클론에 그대로 복제 → 세 화면이 한 소스로 잘림.
// ★회전한 스티커(data-rotation ≠ 0 · 섹션 직속)는 inset 이 아니라 polygon 으로 적는다(1013t2C2).
//   clip-path 는 요소의 «회전 전» 좌표에 걸려 요소와 함께 돈다 — inset 으로 두면 잘리는 선이 섹션 경계와 어긋난다
//   (독립 평가 실측 2026-10-14: 180° 돌린 코인을 위로 밀자 섹션 안 0% · 섹션 밖 36% 가 보였다).
//   ⇒ 섹션 사각형의 네 귀를 요소의 회전 전 좌표로 옮겨 그 꼴로 자른다(요소 중심 둘레로 -회전). 섹션 안에 통째로 있으면 변수를 지운다.
//   예전엔 「회전 스티커 사용례 0」이라 한계로 남겨 두었는데, 코인은 회전 손잡이가 있고 섹션 밖으로 나가는 길이 정식으로 열렸다.
function _updateStickerSecClip(block) {
  /* 같은 값이면 안 쓴다 — 섹션 감시자(js/section-height.js)가 크기 변화마다 부르므로, 헛쓰기가 자동저장 감시자를 깨우지 않게.
     ⛔밖으로 빼지 마라 — tests/unit/zoom-state.test.js 가 이 함수 본문만 잘라 돌린다. */
  const _setSecClip = (b, v) => { if (b.style.getPropertyValue('--sec-clip') !== v) b.style.setProperty('--sec-clip', v); };
  const sec = block.closest('.section-block');
  if (!sec) return;
  const w = block.offsetWidth, h = block.offsetHeight;
  if (!w || !h) { block.style.removeProperty('--sec-clip'); return; }
  const rotDeg = block.parentElement === sec && block.classList.contains('sticker-block') ? (parseFloat(block.dataset.rotation) || 0) % 360 : 0;
  if (rotDeg) {
    const th = rotDeg * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    const cx = block.offsetLeft + w / 2, cy = block.offsetTop + h / 2;
    const hw = (Math.abs(w * c) + Math.abs(h * s)) / 2, hh = (Math.abs(w * s) + Math.abs(h * c)) / 2;   /* 돌아간 상자의 바깥 사각형 */
    const SW = sec.clientWidth, SH = sec.clientHeight;
    if (cx - hw >= 0 && cy - hh >= 0 && cx + hw <= SW && cy + hh <= SH) { block.style.removeProperty('--sec-clip'); return; }
    const r1 = (v) => Math.round(v * 10) / 10;
    /* 섹션 좌표의 점 → 요소의 회전 전 좌표: 중심 둘레로 -회전 */
    const pt = (X, Y) => { const dx = X - cx, dy = Y - cy; return `${r1(dx * c + dy * s + w / 2)}px ${r1(-dx * s + dy * c + h / 2)}px`; };
    _setSecClip(block, `polygon(${pt(0, 0)}, ${pt(SW, 0)}, ${pt(SW, SH)}, ${pt(0, SH)})`);
    return;
  }
  /* ★섹션까지 «누적» 오프셋.
     스티커·목업은 섹션 «직속»이라 루프가 한 번 돌고 x=offsetLeft 로 «예전과 같은 값»이 나온다.
     확대블럭은 그려지는 층(.zoom-clip)이 블록 «안»에 있어 한 단계 더 올라가야 한다
     (블록 상자는 도형이고 그림자는 그 밖으로 나간다 — 블록에 클립을 걸면 그림자가 잘린다).
     ⚠️sec.contains 로 묶어 offsetParent 사슬이 섹션 밖으로 새는 것을 막는다. */
  let x = 0, y = 0;
  for (let el = block; el && el !== sec && sec.contains(el); el = el.offsetParent) {
    x += el.offsetLeft; y += el.offsetTop;
  }
  /* ★마킹 블럭의 옆 라벨(1013t2B5) — 라벨은 마커 상자 «밖»에 그려진다. 아래 옛 식(inset ≥ 0)은 마커 상자 밖을 통째로 자르므로
     마커가 섹션 경계에 걸치는 순간 라벨이 사라진다. ⇒ 라벨이 있으면 «마커+라벨을 합친 상자»를 섹션 상자와 겹친 만큼만 남긴다
     (섹션 안쪽으로 나간 라벨 쪽은 inset 이 음수가 된다 — 섹션 밖으로 나간 부분만 잘린다).
     라벨의 가운데 맞춤은 transform 이라 offset* 에 안 잡힌다 — 자리(data-pos)로 반 칸을 보정한다.
     라벨이 없는 블럭은 이 가지를 안 탄다(아래 옛 식 그대로 = 값 무변). */
  const lab = block.querySelector ? block.querySelector(':scope > .sticker-count-label') : null;
  if (lab && lab.offsetWidth && lab.offsetHeight) {
    const side = lab.dataset.pos === 'left' || lab.dataset.pos === 'top' || lab.dataset.pos === 'bottom' ? lab.dataset.pos : 'right';
    const horiz = side === 'right' || side === 'left';
    const lx = lab.offsetLeft - (horiz ? 0 : lab.offsetWidth / 2);
    const ly = lab.offsetTop  - (horiz ? lab.offsetHeight / 2 : 0);
    const uL = Math.min(0, lx), uT = Math.min(0, ly);
    const uR = Math.max(w, lx + lab.offsetWidth), uB = Math.max(h, ly + lab.offsetHeight);
    const secW = sec.clientWidth, secH = sec.clientHeight;
    if (x + uL < 0 || y + uT < 0 || x + uR > secW || y + uB > secH) {
      const ct = Math.round(Math.max(0, y + uT) - y);
      const cl = Math.round(Math.max(0, x + uL) - x);
      const cr = Math.round((x + w) - Math.min(secW, x + uR));
      const cb = Math.round((y + h) - Math.min(secH, y + uB));
      _setSecClip(block, `inset(${ct}px ${cr}px ${cb}px ${cl}px)`);
    } else {
      block.style.removeProperty('--sec-clip');
    }
    return;
  }
  const t = Math.max(0, -y);
  const l = Math.max(0, -x);
  const r = Math.max(0, x + w - sec.clientWidth);
  const b = Math.max(0, y + h - sec.clientHeight);
  if (t || l || r || b) _setSecClip(block, `inset(${t}px ${r}px ${b}px ${l}px)`);
  else block.style.removeProperty('--sec-clip');
}
window._updateStickerSecClip = _updateStickerSecClip;

// B13: 현재 sticker의 스타일 토큰을 shape별 슬롯에 저장 (위치/절대크기/text 제외)
function rememberStickerStyle(block) {
  if (!block || !block.classList || !block.classList.contains('sticker-block')) return;
  // 카운트 스티커는 기억하지 않는다 — 번호 뱃지의 크기·색이 다음 일반 「Sticker」로 새면 안 된다.
  //   (카운트 스티커끼리의 물려받기는 js/count-sticker-tool.js 가 섹션에서 직접 읽는다.)
  if (block.dataset.count) return;
  const d = block.dataset;
  const shape = d.shape || 'circle';
  const slot = {};
  const put = (k) => { if (d[k] !== undefined && d[k] !== '') slot[k] = d[k]; };
  /* ★glow: 모양 축만 기억(seed·위치·크기 제외 — seed 는 «찍을 때마다 다른 모습»이라 매번 새로).
     ⛔__last 에는 안 올린다 — 펜 메뉴 「Sticker」(shape 미지정) 한 번 클릭이 «마지막 shape»를 다시 만드는데,
       글로우를 쓴 뒤 그게 글로우가 되면 일반 뱃지 버튼이 글로우를 낳는다(2026-10-06 설계 판단). */
  if (shape === 'glow') {
    ['fxKind', 'glowColor', 'coreColor', 'intensity', 'spread', 'rays', 'chroma', 'fxOpacity'].forEach(put);
    slot.shape = shape;
    _lastStickerStyle.glow = slot;
    return;
  }
  /* ★coin: 생김새 축만 기억(무늬번호·각도·각도 잠금·위치·크기 제외 — 각도는 «찍을 때마다 새로»).
     glow 와 같은 까닭으로 ⛔__last 에는 안 올린다 — 올리면 일반 「Sticker」 단추가 코인을 낳는다.
     각인은 빈 값('' = 각인 없음)도 뜻이 있어 put(빈 값 건너뜀)을 쓰지 않는다. */
  if (shape === 'coin') {
    ['coinMetal', 'coinFace', 'coinSide', 'coinGlyph', 'coinK', 'coinGloss', 'coinBlur'].forEach((k) => { if (d[k] !== undefined) slot[k] = d[k]; });
    slot.shape = shape;
    _lastStickerStyle.coin = slot;
    return;
  }
  /* ★arrow(1013t2C4): 스타일 축만 기억(끝점·seed 제외 — 위치는 계단식 자리, 손그림 흔들림은 찍을 때마다 새로).
     glow·coin 과 같은 까닭으로 ⛔__last 에는 안 올린다 — 올리면 일반 「Sticker」 단추가 화살표를 낳는다. */
  if (shape === 'arrow') {
    ['arrowKind', 'arrowHead', 'arrowTip', 'arrowDash', 'thickness', 'arrowBend', 'arrowColor'].forEach(put);
    slot.shape = shape;
    _lastStickerStyle.arrow = slot;
    return;
  }
  if (shape === 'highlight') {
    put('hlColor');
  } else if (shape === 'highlightB') {
    put('hlColor'); put('thickness'); put('lineStyle'); put('amplitude'); put('period');
  } else if (shape === 'text') {
    ['fontFamily','fontSize','fontWeight','fontStyle','textDecoration','textColor','strokeWidth','strokeColor',
     'letterSpacing','textAlign','shadowOn','shadowX','shadowY','shadowBlur','shadowColor',
     'bgColor','padX','padY','cornerRadius'].forEach(put);
  } else if (shape === 'icon') {
    // U6(e): 아이콘은 색상(currentColor SVG)만 sticky — iconName/iconSvg는 매번 새로 고르므로 제외
    put('iconColor');
  } else { // circle / square (image 모드는 imgSrc 제외 — 다음 생성은 텍스트 스타일만)
    ['bgColor','textColor','fontSize','fontWeight','fontStyle','textDecoration'].forEach(put);
  }
  slot.shape = shape;
  _lastStickerStyle[shape] = slot;
  _lastStickerStyle.__last = slot;   // shape 미지정 생성 시 마지막 shape 재현용
}
window.rememberStickerStyle = rememberStickerStyle;

/* ★coin — 회전 손잡이(js/sticker-select.js _bindRotateDrag)는 끄는 동안 상자의 CSS transform 만 고친다(다시 안 그린다).
   코인은 «빛 방향»이 회전값에 묶여 있어, 놓는 순간 한 번 다시 그려야 화면·히스토리 표본·저장본이 dataset 과 같은 그림이 된다.
   document 의 capture 단계라 그 드래그의 onUp(버블 단계 · pushHistory)보다 «먼저» 돈다 ⇒ 표본에 보정된 그림이 찍힌다.
   그린 회전값과 같으면(=회전이 아닌 모든 mouseup) 아무것도 안 한다. */
function _relightCoinAfterRotate() {
  document.querySelectorAll('.sticker-block.selected[data-shape="coin"]').forEach((b) => {
    if (b._coinLitRot === (parseFloat(b.dataset.rotation) || 0)) return;
    renderStickerBlock(b);
    window._rekeepCoin?.(b);         // 돌면 그림이 달라진다 — 섹션 밖 10% 남기기를 다시 건다(1013t2C2 · js/sticker-select.js)
    window._syncCoinPosFields?.(b);  // 돌면 X·Y 칸의 범위도 달라진다
    window._addCornerHandles?.(b);   // 그리기가 innerHTML 을 갈아 끼워 손잡이가 사라지므로 다시 단다
  });
}
document.addEventListener('mouseup', _relightCoinAfterRotate, true);

/* B3 — 인증마크 층. 둘레 글자 = svg textPath(원 지름 = 상자) · 테두리 = 원/톱니 위 선 · 작은 줄 = 본문 아래 작은 글.
   글은 평문으로 escHtml(정본) · 색은 _escAttrBurst · 수치는 범위로 묶는다. textPath id 는 블럭마다(stkr-<id>). */
function _markLayers(block, { isBurst, textColor, fontSize }) {
  const d = block.dataset;
  const ring = stripCtlChars(d.ringText || '').slice(0, 80);
  const bw = Math.max(0, Math.min(12, parseFloat(d.ringBorderW) || 0));
  const bc = _escAttrBurst(d.ringBorderColor || textColor);
  const rc = _escAttrBurst(d.ringTextColor || textColor);
  const rs = Math.max(5, Math.min(16, parseFloat(d.ringTextSize) || 9));   // 100 상자 단위
  const sub = stripCtlChars(d.subText || '').slice(0, 60);
  let svg = '';
  if (ring || bw) {
    const id = `stkr-${String(block.id || 'x').replace(/[^A-Za-z0-9_-]/g, '')}`;
    const r = isBurst ? 30 : 50 - rs * 0.75 - bw * 0.5 - 2;   // 글 줄 반지름 — 테두리 안쪽
    svg = `<svg class="stk-mark" viewBox="0 0 100 100" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;">`
      + (bw && !isBurst ? `<circle cx="50" cy="50" r="${(50 - bw / 2).toFixed(2)}" fill="none" stroke="${bc}" stroke-width="${bw}"/>` : '')
      + (bw && isBurst ? `<circle cx="50" cy="50" r="${(burstRingR({ depth: d.burstDepth }) + 4).toFixed(2)}" fill="none" stroke="${bc}" stroke-width="${bw}"/>` : '')
      /* 경로 시작 = 6시 · 12시 = 50% — 9시 시작 + 25% 면 글 반 길이 > 둘레 25% 일 때 첫 글자가 경로 앞(음수)으로 빠져 안 그려졌다(톱니 «PREMIUM QUALITY» → «REMIUM…») · liner-transform 원형과 같은 꼴 */
      + (ring ? `<defs><path id="${id}" d="M 50,50 m 0,${r} a ${r},${r} 0 1,1 0,-${r * 2} a ${r},${r} 0 1,1 0,${r * 2}"/></defs>`
        + `<text font-size="${rs}" font-weight="700" fill="${rc}" letter-spacing="1"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${escHtml(ring)}</textPath></text>` : '')
      + `</svg>`;
  }
  const subHtml = sub ? `<span class="sticker-sub" style="display:block;font-size:${Math.max(8, Math.round(fontSize * 0.42))}px;font-weight:600;opacity:0.85;margin-top:0.25em;letter-spacing:0.04em;">${escHtml(sub)}</span>` : '';
  return { svg, sub: subHtml };
}

/** 톱니 svg 속성값 — 색 문자열이 «블럭 데이터»라 속성 이스케이프(색이 아니면 빈 값 대신 검정). */
function _escAttrBurst(v) {
  const s = String(v ?? '');
  return /^(#[0-9a-fA-F]{3,8}|rgba?\([\d.,\s%]+\)|transparent|[a-z]{3,20})$/i.test(s.trim()) ? s.trim() : '#000000';
}

function makeStickerBlock(opts = {}) {
  const block = document.createElement('div');
  block.className = 'sticker-block';
  block.id = 'stk_' + Math.random().toString(36).slice(2, 8);
  block.dataset.type       = 'sticker';
  block.dataset.shape      = opts.shape      ?? STICKER_DEFAULTS.shape;
  block.dataset.size       = opts.size       ?? STICKER_DEFAULTS.size;
  block.dataset.text       = opts.text       ?? (opts.shape === 'burst' ? 'BEST' : STICKER_DEFAULTS.text);
  if (opts.shape === 'burst') {   // B2 — 톱니 스탬프 기본(자체 도형 · 글자 «BEST» 는 사용자가 바꾼다)
    block.dataset.burstTeeth = String(opts.burstTeeth ?? BURST_DEFAULTS.teeth);
    block.dataset.burstDepth = String(opts.burstDepth ?? BURST_DEFAULTS.depth);
    block.dataset.burstRing  = opts.burstRing === 'off' ? 'off' : BURST_DEFAULTS.ring;
  }
  block.dataset.bgColor    = opts.bgColor    ?? STICKER_DEFAULTS.bgColor;
  block.dataset.textColor  = opts.textColor  ?? STICKER_DEFAULTS.textColor;
  block.dataset.fontSize   = opts.fontSize   ?? STICKER_DEFAULTS.fontSize;
  block.dataset.fontWeight = opts.fontWeight ?? STICKER_DEFAULTS.fontWeight;
  // 폰트 스타일/장식 — circle/square에도 유효 (sticky/즐겨찾기 승계용). 미지정 시 dataset 미생성(렌더 기본 normal/none).
  if (opts.fontStyle      !== undefined) block.dataset.fontStyle      = opts.fontStyle;
  if (opts.textDecoration !== undefined) block.dataset.textDecoration = opts.textDecoration;
  block.dataset.x          = opts.x          ?? STICKER_DEFAULTS.x;
  block.dataset.y          = opts.y          ?? STICKER_DEFAULTS.y;
  // highlightB (선 형광펜) 전용 데이터
  if (opts.shape === 'highlightB') {
    block.dataset.x1        = opts.x1        ?? 0;
    block.dataset.y1        = opts.y1        ?? 0;
    block.dataset.x2        = opts.x2        ?? 100;
    block.dataset.y2        = opts.y2        ?? 0;
    block.dataset.thickness = opts.thickness ?? 12;
    block.dataset.hlColor   = opts.hlColor   ?? 'rgba(255, 235, 70, 0.7)';
    block.dataset.lineStyle = opts.lineStyle ?? 'line';   // 'line' | 'wavy' | 'marker'
    block.dataset.amplitude = opts.amplitude ?? 6;
    block.dataset.period    = opts.period    ?? 30;
    // ★1012t1J2 두들 흔들림의 seed — «만들 때» 한 번(찍을 때마다 다른 손맛 · 저장하면 같은 모습)
    block.dataset.seed      = opts.seed      ?? (window.FxSeed ? window.FxSeed.newSeed() : 1);
  }
  // ★glow(이펙트) — 프리셋(js/fx/glow-render.js GlowFx.PRESETS)을 깔고 opts 로 덮는다. seed 는 «만들 때» 새로(찍을 때마다 다른 모습).
  if (opts.shape === 'glow') {
    const kind = (window.GlowFx && window.GlowFx.KINDS.includes(opts.fxKind)) ? opts.fxKind : 'star';
    const pre = (window.GlowFx && window.GlowFx.PRESETS[kind]) || {};
    block.dataset.fxKind    = kind;
    block.dataset.glowColor = opts.glowColor ?? pre.glowColor ?? '#e0e0e0';
    block.dataset.coreColor = opts.coreColor ?? pre.coreColor ?? '#ffffff';
    block.dataset.intensity = opts.intensity ?? pre.intensity ?? 70;
    block.dataset.spread    = opts.spread    ?? pre.spread    ?? 6;
    block.dataset.rays      = opts.rays      ?? pre.rays      ?? 4;
    block.dataset.chroma    = opts.chroma    ?? pre.chroma    ?? '0';
    block.dataset.fxOpacity = opts.fxOpacity ?? pre.fxOpacity ?? 100;
    block.dataset.seed      = opts.seed      ?? (window.FxSeed ? window.FxSeed.newSeed() : 1);
    block.dataset.sizeW     = opts.sizeW     ?? pre.sizeW     ?? 96;
    block.dataset.sizeH     = opts.sizeH     ?? pre.sizeH     ?? 96;
    block.dataset.text      = '';   // glow 는 글자 없음
  }
  // ★coin — 무늬번호(seed)는 «만들 때» 새로, 보는 각도(tilt·dir)는 그 번호에서(CoinFx.angleFromSeed).
  //   tilt·dir 이 그림의 정본이다 — 패널의 다시뽑기·무늬번호 칸이 이 둘을 다시 쓴다(js/props/prop-sticker-coin.js).
  //   앞면·옆면 색은 「커스텀」일 때만 읽으므로 준 것만 적는다. 각도 잠금(data-coin-lock)은 패널에서만 켠다.
  if (opts.shape === 'coin') {
    const D = (window.CoinFx && window.CoinFx.DEFAULTS) || {};
    const seed = opts.seed ?? (window.FxSeed ? window.FxSeed.newSeed() : 1);
    const ang = window.CoinFx ? window.CoinFx.angleFromSeed(+seed) : [0, 0];
    block.dataset.seed      = seed;
    block.dataset.coinTilt  = opts.coinTilt  ?? ang[0];
    block.dataset.coinDir   = opts.coinDir   ?? ang[1];
    block.dataset.coinMetal = opts.coinMetal ?? D.metal ?? 'gold';
    if (opts.coinFace !== undefined) block.dataset.coinFace = opts.coinFace;
    if (opts.coinSide !== undefined) block.dataset.coinSide = opts.coinSide;
    block.dataset.coinGlyph = opts.coinGlyph ?? D.glyph ?? '$';
    block.dataset.coinK     = opts.coinK     ?? D.k     ?? 22;
    block.dataset.coinGloss = opts.coinGloss ?? D.gloss ?? 22;
    if (opts.coinBlur !== undefined) block.dataset.coinBlur = opts.coinBlur;   // 번짐 — 준 것만 적는다(없음 = 0)
    block.dataset.sizeW     = opts.sizeW     ?? opts.size ?? D.size ?? 120;
    block.dataset.sizeH     = opts.sizeH     ?? opts.size ?? D.size ?? 120;
    block.dataset.size      = Math.max(+block.dataset.sizeW || 0, +block.dataset.sizeH || 0);
    if (opts.rotation !== undefined) block.dataset.rotation = opts.rotation;
    block.dataset.text      = '';   // coin 은 글자 없음(각인은 data-coin-glyph)
  }
  // ★arrow(1013t2C4) — 두 끝점 + 스타일. 기본값 표는 그리개 한 자리(ArrowFx.DEFAULTS). seed 는 «만들 때» 새로(손그림 흔들림).
  if (opts.shape === 'arrow') {
    const D = (window.ArrowFx && window.ArrowFx.DEFAULTS) || {};
    block.dataset.x1         = opts.x1         ?? 0;
    block.dataset.y1         = opts.y1         ?? 0;
    block.dataset.x2         = opts.x2         ?? (D.len ?? 160);
    block.dataset.y2         = opts.y2         ?? 0;
    block.dataset.arrowKind  = opts.arrowKind  ?? D.kind  ?? 'straight';
    block.dataset.arrowHead  = opts.arrowHead  ?? D.head  ?? 'end';
    block.dataset.arrowTip   = opts.arrowTip   ?? D.tip   ?? 'fill';
    block.dataset.arrowDash  = opts.arrowDash  ?? D.dash  ?? 'solid';
    block.dataset.thickness  = opts.thickness  ?? D.thickness ?? 4;
    block.dataset.arrowBend  = opts.arrowBend  ?? D.bend  ?? 40;
    block.dataset.arrowColor = opts.arrowColor ?? D.color ?? '#1a1a1a';
    block.dataset.seed       = opts.seed       ?? (window.FxSeed ? window.FxSeed.newSeed() : 1);
    block.dataset.text       = '';   // arrow 는 글자 없음
  }
  // U6(e): 아이콘 스티커 — Iconify에서 고른 SVG/이름 보관 (size는 위 size dataset 공유)
  if (opts.shape === 'icon') {
    block.dataset.iconName  = opts.iconName  ?? '';
    // 콜백 페이로드는 {name, svg, size} — svg를 iconSvg dataset에 보관(직렬화로 영속)
    block.dataset.iconSvg   = opts.iconSvg   ?? opts.svg   ?? '';
    block.dataset.iconColor = opts.iconColor ?? '';
    block.dataset.size      = opts.size      ?? 64;
    block.dataset.text      = '';  // icon은 텍스트 없음
  }
  // 텍스트 스티커 — 풀 옵션 (폰트/사이즈/컬러/외곽선/자간/정렬/그림자/배경/회전)
  if (opts.shape === 'text') {
    block.dataset.text          = opts.text          ?? 'Text';
    block.dataset.fontFamily    = opts.fontFamily    ?? "'Pretendard', sans-serif";
    block.dataset.fontSize      = opts.fontSize      ?? 32;
    block.dataset.fontWeight    = opts.fontWeight    ?? 700;
    block.dataset.fontStyle     = opts.fontStyle     ?? 'normal';
    block.dataset.textDecoration = opts.textDecoration ?? 'none';
    block.dataset.textColor     = opts.textColor     ?? '#222222';
    block.dataset.strokeWidth   = opts.strokeWidth   ?? 0;
    block.dataset.strokeV       = '2'; // 신규 블록 = v2 시맨틱(값 N=보이는 N px) — 렌더 마이그레이션 스킵
    block.dataset.strokeColor   = opts.strokeColor   ?? '#ffffff';
    block.dataset.letterSpacing = opts.letterSpacing ?? 0;
    block.dataset.textAlign     = opts.textAlign     ?? 'left';
    block.dataset.shadowOn      = opts.shadowOn      ?? '0';
    block.dataset.shadowX       = opts.shadowX       ?? 0;
    block.dataset.shadowY       = opts.shadowY       ?? 2;
    block.dataset.shadowBlur    = opts.shadowBlur    ?? 4;
    block.dataset.shadowColor   = opts.shadowColor   ?? 'rgba(0,0,0,0.4)';
    block.dataset.bgColor       = opts.bgColor       ?? 'transparent';
    if (opts.cornerRadius !== undefined) block.dataset.cornerRadius = opts.cornerRadius;
    block.dataset.rotation      = opts.rotation      ?? 0;
  }
  // 카운트 스티커(1012t1Z4) — circle/square 의 변형. 순번·시작·표기·모양을 dataset 에 적는다(js/count-sticker-tool.js).
  if (opts.count != null) {
    block.dataset.count      = opts.count;
    block.dataset.countStart = opts.countStart ?? 1;
    block.dataset.countStyle = opts.countStyle ?? 'num';
    block.dataset.countShape = opts.countShape ?? block.dataset.shape;
    block.dataset.sizeW      = opts.sizeW ?? block.dataset.size;
    block.dataset.sizeH      = opts.sizeH ?? block.dataset.size;
    // 아이콘 표기(1013t2B5) — 준 것만 적는다(없으면 키가 안 생긴다 = 옛 저장본과 같은 꼴). svg 는 여기서도 거른다.
    if (opts.countIcon !== undefined && opts.countIcon !== '') block.dataset.countIcon = opts.countIcon;
    if (opts.countIconSvg !== undefined && opts.countIconSvg !== '') {
      const _svg = sanitizeSvgString(String(opts.countIconSvg));
      if (_svg) block.dataset.countIconSvg = _svg;
    }
    // 옆 라벨(1013t2B5) — 준 것만 적는다. 라벨 «글자»는 도구가 안 넘긴다(새로 찍은 것은 라벨 없음) — 넘어오면 그대로 적는다.
    if (opts.countLabel      !== undefined && opts.countLabel      !== '') block.dataset.countLabel      = opts.countLabel;
    if (opts.countLabelPos   !== undefined && opts.countLabelPos   !== '') block.dataset.countLabelPos   = opts.countLabelPos;
    if (opts.countLabelColor !== undefined && opts.countLabelColor !== '') block.dataset.countLabelColor = opts.countLabelColor;
    if (opts.countLabelSize  !== undefined && opts.countLabelSize  !== '') block.dataset.countLabelSize  = opts.countLabelSize;
    if (opts.countLabelWeight !== undefined && opts.countLabelWeight !== '') block.dataset.countLabelWeight = opts.countLabelWeight;
    if (opts.countRadius     !== undefined && opts.countRadius     !== '') block.dataset.countRadius     = opts.countRadius;
  }
  renderStickerBlock(block);
  // B13(Codex): 프리셋/메뉴로 생성한 스타일도 다음 스티커에 sticky하게 — 생성 직후 기억.
  try { rememberStickerStyle(block); } catch (_) {}
  return block;
}

/* 선 형광펜(highlightB) 메뉴 생성 기본 길이 — shape 전환 기본값(updateStickerBlock · prop-sticker baseX+160)과 같은 수. */
const HLB_DEFAULT_LEN = 160;
/* 화살표 스티커(arrow · 1013t2C4) 메뉴 생성 기본 길이 — 그리개 기본값(ArrowFx.DEFAULTS.len) 한 자리에서 읽는다. */
const ARROW_DEFAULT_LEN = (window.ArrowFx && window.ArrowFx.DEFAULTS && window.ArrowFx.DEFAULTS.len) || 160;

function addStickerBlock(opts = {}) {
  // U6(b): 섹션 미선택 게이트 — sec 결정 우선순위(맨아래-섹션 자동 폴백 제거):
  //   1) getSelectedSection() (이제 .sticker-block.selected 포함 — editor.js U6 보강)
  //   2) 현재 선택된 sticker/일반 블록의 closest('.section-block') (명시적 회귀 방지)
  //   둘 다 없으면(=아무것도 선택 안 됨) 추가하지 않고 "섹션을 선택하세요" 토스트만 띄움.
  //   (구 3순위 last-section 폴백은 의도치 않은 맨아래 섹션 추가를 유발해 제거됨)
  const selectedAnyBlock = document.querySelector('.sticker-block.selected, .block.selected, [class*="-block"].selected');
  const sec = window.getSelectedSection?.()
    || selectedAnyBlock?.closest('.section-block');
  /* ★경고는 «한 벌»이다 — 다른 블럭 추가 입구 19곳과 같은 문장·같은 흔들림을 쓴다
     (drag-utils.js showNoSelectionHint). 옛 판은 여기만 showToast('섹션을 선택하세요')
     라 문장이 다르고 툴바가 안 흔들렸다 — 「눌렀는데 아무 일도 안 났다」로 읽힌다.
     ⛔«추가하지 않는다»는 U6(b) 결정은 그대로다(맨아래-섹션 폴백을 되살리지 마라).
     회귀: tests/unit/block-add-noselection-hint.test.mjs T1·T2. (2026-09-21) */
  if (!sec) { window.showNoSelectionHint?.(); return; }
  // B13 가드: 값이 undefined인 키는 '지정 안 함'과 동일 취급 — spread 머지에서
  //   undefined 키가 remembered 스타일(예: iconColor)을 덮어써 ''로 강등시키는 것 방지.
  //   (호출자 객체 비변조 — 새 객체로 재구성)
  {
    const cleaned = {};
    for (const [k, v] of Object.entries(opts)) if (v !== undefined) cleaned[k] = v;
    opts = cleaned;
  }
  // B13: sticky — 호출 opts에 없는 스타일 필드는 마지막에 쓴 스타일로 보충.
  //   shape 결정: 명시 opts.shape > 마지막에 쓴 shape > 기본. 그 shape 슬롯을 깔고 opts로 덮어씀.
  //   슬롯은 x/y/size/text를 안 담으므로 cascade·placeholder 분기 영향 없음.
  {
    const wantShape = opts.shape ?? _lastStickerStyle.__last?.shape ?? STICKER_DEFAULTS.shape;
    const remembered = _lastStickerStyle[wantShape];
    if (remembered) opts = { shape: wantShape, ...remembered, ...opts };
    else if (opts.shape == null && wantShape !== STICKER_DEFAULTS.shape) opts = { ...opts, shape: wantShape };
  }
  // A25/A27: x/y 미지정 시 cascade offset — 같은 자리 겹침 방지 (highlight 포함 shape 공통)
  if (opts.x == null && opts.y == null) {
    const n = sec.querySelectorAll('.sticker-block').length;
    let cx = 40 + (n % 8) * 24;
    let cy = 40 + (n % 8) * 24;
    /* ★1020t2f2(현빈 「항상 섹션 상단에 고정위치에 추가되는거 같은데 ★현재 보는 화면 중간에 추가되게」) — 계단의 «출발점»을
       섹션 왼위(40,40)가 아니라 «지금 보이는 캔버스 창(#canvas-wrap)의 가운데»로 옮긴다(섹션 좌표 · 줌 보정).
       계단(n%8 × 24)은 그대로 — 같은 자리 겹침 방지(A25)는 살린다. 상자 크기(bw·bh)는 아래에서 정해지므로 «가운데 점»만 여기서 잡고
       상자 반만큼은 아래에서 뺀다. 창이 없거나(하네스) 섹션이 안 보이면 옛 자리로 떨어지고, 끝 clamp 가 섹션 안으로 넣는다. */
    let _viewCenter = null;
    {
      const wrap = document.getElementById('canvas-wrap');
      const z = (window.currentZoom || 100) / 100;
      if (wrap && z > 0) {
        const wr = wrap.getBoundingClientRect(), sr = sec.getBoundingClientRect();
        /* ★창 가운데가 «이 섹션 위»면 그 점 · 아니면(섹션이 창보다 짧아 가운데가 섹션 밖) «섹션의 보이는 부분»의 가운데 ·
             하나도 안 보이면 옛 자리(40,40 계단). ⛔창 가운데를 섹션 안으로 clamp 만 하면 섹션 «끝»에 붙는다 —
             그러면 끌 여유가 없고(coin K12: 420 섹션에서 y 300 = 바닥) 선 스티커는 어림 높이(bh)보다 큰 상자가 밖으로 샌다(arrow A1). */
        const vx = wr.left + wr.width / 2, vy = wr.top + wr.height / 2;
        const inSec = vx >= sr.left && vx <= sr.right && vy >= sr.top && vy <= sr.bottom;
        const L = Math.max(wr.left, sr.left), R = Math.min(wr.right, sr.right), T = Math.max(wr.top, sr.top), B = Math.min(wr.bottom, sr.bottom);
        const pt = inSec ? [vx, vy] : (R > L && B > T ? [(L + R) / 2, (T + B) / 2] : null);
        if (pt) {
          _viewCenter = [(pt[0] - sr.left) / z + (n % 8) * 24, (pt[1] - sr.top) / z + (n % 8) * 24];
        }
      }
    }
    // highlight는 폭이 커서 clamp 가정 크기를 분기 (A27) · ★highlightB(선 형광펜)도 기본 길이 × 두께로 (1012t1J1)
    const _isHlB = opts.shape === 'highlightB';
    // coin 은 기본 상자가 60 보다 크다 — 60 으로 재면 섹션 오른쪽·아래 끝에서 상자가 밖으로 나간다
    const _coinBox = opts.shape === 'coin' ? (Number(opts.sizeW ?? opts.size) || window.CoinFx?.DEFAULTS?.size || 60) : 60;
    // ★arrow(1013t2C4)도 선 스티커 — 기본 길이 × 머리 높이(두께에서 · ArrowFx.headLen)로 재야 오른쪽·아래 끝에서 밖으로 안 나간다
    const _isArw = opts.shape === 'arrow';
    const _arwH = _isArw ? (window.ArrowFx?.headLen?.(Number(opts.thickness) || window.ArrowFx?.DEFAULTS?.thickness || 4) || 12) : 0;
    const bw = (opts.shape === 'highlight') ? 160 : _isHlB ? HLB_DEFAULT_LEN : _isArw ? ARROW_DEFAULT_LEN : _coinBox;
    const bh = (opts.shape === 'highlight') ? 28  : _isHlB ? (Number(opts.thickness) || 12) : _isArw ? _arwH : _coinBox;
    if (_viewCenter) { cx = _viewCenter[0] - bw / 2; cy = _viewCenter[1] - bh / 2; }   // ★1020t2f2 — 상자 가운데가 창 가운데
    const [qx, qy] = window._clampToSection?.(cx, cy, sec, bw, bh) || [cx, cy];
    opts = { ...opts, x: qx, y: qy };
  }
  /* ★1012t1J1 — 선 형광펜은 «누르면 바로» 생긴다(현빈 「찍으면 선이 되는데 그냥 누르면 만들어지게 하고 그다음 조정」).
     끝점 둘을 안 주면 계단식 자리(x,y)에서 기본 길이(HLB_DEFAULT_LEN) 수평선을 깐다. 조정은 생성 직후
     _selectSticker 가 붙이는 끝점 핸들 2개로 한다 — ★261018 정정: .hlb-handle 은 ★이제 ★3개다(1017t1e1 이 ★두께 손잡이에 ★같은 클래스를 썼다 · data-endpoint="thick") ⇒ ★«끝점»만 셀 때는 [data-endpoint="start"],[data-endpoint="end"] 로 ★좁혀라. 두 클릭 모드(highlight-line-tool.js)는 설정 이스터에그 입구로만 남았다.
     ⚠️이 갈래가 없으면 makeStickerBlock 기본값 (0,0)→(100,0) 이 들어가 섹션 왼쪽 위 모서리에 박힌다(MCP·콘솔 호출도 같은 병).
     회귀: tests/dom/highlight-line-j1j2.dom.spec.js J1-a. */
  if (opts.shape === 'highlightB' && opts.x1 == null && opts.x2 == null) {
    const t  = Number(opts.thickness) || 12;
    const x1 = Number(opts.x) || 0;
    const y1 = (Number(opts.y) || 0) + t / 2;
    opts = { ...opts, x1, y1, x2: x1 + HLB_DEFAULT_LEN, y2: y1 };
  }
  /* ★1013t2C4 — 화살표도 «누르면 바로» 생긴다(선 형광펜 J1 과 같은 꼴): 끝점을 안 주면 계단식 자리에서 기본 길이 가로 화살표.
     세로 가운데 = 머리 높이의 절반(위 cascade 의 bh) — 상자가 계단 자리 안에 앉는다. 조정은 끝점 손잡이 둘. */
  if (opts.shape === 'arrow' && opts.x1 == null && opts.x2 == null) {
    const hh = window.ArrowFx?.headLen?.(Number(opts.thickness) || window.ArrowFx?.DEFAULTS?.thickness || 4) || 12;
    const x1 = Number(opts.x) || 0;
    const y1 = (Number(opts.y) || 0) + hh / 2;
    opts = { ...opts, x1, y1, x2: x1 + ARROW_DEFAULT_LEN, y2: y1 };
  }
  window.pushHistory?.('스티커 추가');
  const block = makeStickerBlock(opts);
  sec.appendChild(block); // 섹션 직접 자식 (absolute → 섹션 기준)
  window.bindStickerSelect?.(block);
  // A24: 생성 직후 자동 선택 → 핸들 + 우측 속성패널 노출 (_selectSticker가 deselect/select/handles/panel 일괄 처리)
  window._selectSticker?.(block);
  // A26: text shape는 생성 직후 인라인 편집 진입 (rAF로 DOM 부착·핸들 생성 후 안전 focus)
  if ((opts.shape ?? STICKER_DEFAULTS.shape) === 'text') {
    requestAnimationFrame(() => window._enterStickerEdit?.(block));
  }
  /* ★★W2D-04a — 좌측 레이어 패널에 행을 ★「바로」 세운다.
     ⛔없으면 ★다른 까닭으로 패널이 ★다시 그려질 때까지 ★스티커가 ★레이어에 ★안 나타난다.
     ★실측(2026-10-21 · 9421): 스티커 1→2 인데 ★줄은 16→★16(직후) → ★17(다시 그린 뒤).
     ★★어노테이션이 ★2026-10-13(1013t1A1)에 ★똑같은 병을 ★이 한 줄로 고쳤다 —
       「섹션 직속 플로팅 블럭(그라데이션·확대)은 ★만든 자리에서 buildLayerPanel 을 부르는데 ★여기만 빠졌다」.
     ⇒ ★스티커도 ★섹션 직속 플로팅이다. ★같은 자리에 ★같은 줄. */
  window.buildLayerPanel?.();
  window.scheduleAutoSave?.();
}

// ── 수정 ────────────────────────────────────────────────────────────────────
// PM의 update_sticker_block(MCP) → main(_invokeRendererUpdateStickerBlock) → 여기.
// banner02 패턴 미러링: NOT_FOUND/INVALID + before snapshot + pushHistory + dataset partial write
// + renderStickerBlock 재렌더 + scheduleAutoSave.
//
// sticker는 polymorphic 블록 — shape에 따라 활성 dataset 키가 완전히 달라짐:
//   - circle/square: size/sizeW/sizeH/text/bgColor/textColor/fontSize/fontWeight/fontStyle/textDecoration/mode/imgSrc/rotation
//   - text:          text/fontFamily/fontSize/fontWeight/fontStyle/textDecoration/textColor/strokeWidth/strokeColor/letterSpacing/textAlign/shadow*/bgColor/padX/padY/rotation
//   - highlight:     hlW/hlH/hlColor
//   - highlightB:    x1/y1/x2/y2/thickness/hlColor/lineStyle/amplitude/period
//
// 모든 필드는 partial 허용. renderer가 무관 키는 알아서 무시. shape 변경 시에는 prop-sticker.js Shape 토글 패턴 그대로
// 기본값을 server-side에서 주입해 PM이 1콜로 "circle → text 전환"해도 깨지지 않게 함.
function updateStickerBlock(blockId, partial = {}) {
  if (!blockId) return { ok: false, code: 'NOT_FOUND', message: 'blockId required' };
  const block = document.getElementById(String(blockId));
  if (!block || !block.classList.contains('sticker-block')) {
    return { ok: false, code: 'NOT_FOUND', message: `sticker-block not found: ${blockId}` };
  }
  if (partial == null || typeof partial !== 'object') {
    return { ok: false, code: 'INVALID', message: 'partial must be object' };
  }
  if (Object.keys(partial).length === 0) {
    return { ok: false, code: 'INVALID', message: 'partial empty — provide at least one field' };
  }

  // before 스냅샷 (mutate 전, undo 푸시 전) — 주요 식별 필드만 저장 (전체 dataset 무게 줄임)
  const before = {
    shape: block.dataset.shape,
    mode: block.dataset.mode,
    text: block.dataset.text,
    bgColor: block.dataset.bgColor,
    textColor: block.dataset.textColor,
    fontSize: block.dataset.fontSize,
    fontWeight: block.dataset.fontWeight,
    size: block.dataset.size,
    sizeW: block.dataset.sizeW,
    sizeH: block.dataset.sizeH,
    x: block.dataset.x,
    y: block.dataset.y,
    rotation: block.dataset.rotation,
    imgSrc: block.dataset.imgSrc,
    layerName: block.dataset.layerName,
    hlW: block.dataset.hlW,
    hlH: block.dataset.hlH,
    hlColor: block.dataset.hlColor,
    x1: block.dataset.x1, y1: block.dataset.y1,
    x2: block.dataset.x2, y2: block.dataset.y2,
    thickness: block.dataset.thickness,
    lineStyle: block.dataset.lineStyle,
    amplitude: block.dataset.amplitude,
    period: block.dataset.period,
    fontFamily: block.dataset.fontFamily,
    fontStyle: block.dataset.fontStyle,
    textDecoration: block.dataset.textDecoration,
    strokeWidth: block.dataset.strokeWidth,
    strokeColor: block.dataset.strokeColor,
    letterSpacing: block.dataset.letterSpacing,
    textAlign: block.dataset.textAlign,
    shadowOn: block.dataset.shadowOn,
    shadowX: block.dataset.shadowX,
    shadowY: block.dataset.shadowY,
    shadowBlur: block.dataset.shadowBlur,
    shadowColor: block.dataset.shadowColor,
    padX: block.dataset.padX,
    padY: block.dataset.padY,
    cornerRadius: block.dataset.cornerRadius,
    boxW: block.dataset.boxW,
    iconName: block.dataset.iconName,
    iconColor: block.dataset.iconColor,
  };

  window.pushHistory?.('스티커 수정');

  const applied = {};

  // 공통 헬퍼
  const _SHAPES = ['circle','square','text','highlight','highlightB','icon'];
  const _MODES  = ['text','image'];
  const _WEIGHTS = ['300','400','500','600','700','800','900'];
  const _ALIGNS = ['left','center','right'];
  const _LSTYLES = ['line','wavy','marker', ...(window.DoodleLine?.STYLES || [])];   // ★1012t1J2 두들 다섯
  const _FONTS = [
    "'Pretendard', sans-serif",
    "'Noto Sans KR', sans-serif",
    "'Noto Serif KR', serif",
    "'Inter', sans-serif",
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    'sans-serif', 'serif', 'monospace',
  ];
  const _COLOR_RE = /^#[0-9a-fA-F]{3,8}$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$/;

  const _isColor = (v) => typeof v === 'string' && (v === 'transparent' || _COLOR_RE.test(v.trim()));
  const _setNum = (datasetKey, value, min, max) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return false;
    if (min !== undefined && n < min) return false;
    if (max !== undefined && n > max) return false;
    block.dataset[datasetKey] = String(n);
    return true;
  };
  const _applyNum = (key, datasetKey, min, max) => {
    if (partial[key] === undefined || partial[key] === null) return;
    if (_setNum(datasetKey, partial[key], min, max)) applied[key] = Number(partial[key]);
  };
  const _applyColor = (key, datasetKey) => {
    if (partial[key] === undefined || partial[key] === null) return;
    if (!_isColor(partial[key])) return; // silently ignore invalid color (mcp validator should have caught)
    block.dataset[datasetKey] = String(partial[key]).trim();
    applied[key] = block.dataset[datasetKey];
  };
  const _applyEnum = (key, datasetKey, allowed) => {
    if (partial[key] === undefined || partial[key] === null) return;
    if (!allowed.includes(String(partial[key]))) return;
    block.dataset[datasetKey] = String(partial[key]);
    applied[key] = block.dataset[datasetKey];
  };
  const _applyStr = (key, datasetKey, maxLen) => {
    if (partial[key] === undefined || partial[key] === null) return;
    if (typeof partial[key] !== 'string') return;
    if (maxLen !== undefined && [...partial[key]].length > maxLen) return;
    block.dataset[datasetKey] = partial[key];
    applied[key] = partial[key];
  };

  // 1) shape 변경 — Shape 토글 패턴 (prop-sticker.js 486~542 mirror): 기본값 자동 주입
  if (partial.shape !== undefined) {
    if (!_SHAPES.includes(partial.shape)) {
      return { ok: false, code: 'INVALID', message: `invalid shape: ${partial.shape}` };
    }
    const prevShape = block.dataset.shape;
    const nextShape = String(partial.shape);
    if (prevShape !== nextShape) {
      block.dataset.shape = nextShape;
      applied.shape = nextShape;

      if (nextShape === 'text') {
        // text shape 기본값 주입
        if (!block.dataset.fontFamily)    block.dataset.fontFamily    = "'Pretendard', sans-serif";
        const curFs = parseInt(block.dataset.fontSize);
        if (!Number.isFinite(curFs) || curFs < 8) block.dataset.fontSize = '32';
        if (!block.dataset.fontWeight)    block.dataset.fontWeight    = '700';
        if (block.dataset.fontStyle === undefined) block.dataset.fontStyle = 'normal';
        if (block.dataset.textDecoration === undefined) block.dataset.textDecoration = 'none';
        if (!block.dataset.textColor)     block.dataset.textColor     = '#222222';
        if (block.dataset.strokeWidth === undefined) block.dataset.strokeWidth = '0';
        // 스트로크 v2 마이그레이션 선반영 — 구버전 잔존값(과거 text→타 shape 왕복)은 절반 환산 후 마킹.
        // 여기서 마킹해 두면 같은 호출의 partial.strokeWidth(v2 시맨틱)가 렌더에서 재환산되지 않음.
        if (block.dataset.strokeV !== '2') {
          const _lw = parseFloat(block.dataset.strokeWidth);
          if (Number.isFinite(_lw) && _lw > 0) block.dataset.strokeWidth = String(_lw / 2);
          block.dataset.strokeV = '2';
        }
        if (!block.dataset.strokeColor)   block.dataset.strokeColor   = '#ffffff';
        if (block.dataset.letterSpacing === undefined) block.dataset.letterSpacing = '0';
        if (!block.dataset.textAlign)     block.dataset.textAlign     = 'left';
        if (block.dataset.shadowOn === undefined) block.dataset.shadowOn = '0';
        if (block.dataset.shadowX === undefined) block.dataset.shadowX = '0';
        if (block.dataset.shadowY === undefined) block.dataset.shadowY = '2';
        if (block.dataset.shadowBlur === undefined) block.dataset.shadowBlur = '4';
        if (!block.dataset.shadowColor)   block.dataset.shadowColor   = 'rgba(0,0,0,0.4)';
        block.dataset.bgColor    = 'transparent';
        if (block.dataset.rotation === undefined) block.dataset.rotation = '0';
        if (!block.dataset.text || block.dataset.text === 'NEW') block.dataset.text = 'Text';
        if (block.dataset.padX === undefined) block.dataset.padX = '10';
        if (block.dataset.padY === undefined) block.dataset.padY = '6';
      } else if (nextShape === 'highlightB') {
        // highlightB 전환 — 두 점 기본값 주입 (현재 x,y 기준)
        const baseX = parseInt(block.dataset.x) || 0;
        const baseY = parseInt(block.dataset.y) || 0;
        if (block.dataset.x1 === undefined) block.dataset.x1 = String(baseX);
        if (block.dataset.y1 === undefined) block.dataset.y1 = String(baseY + 20);
        if (block.dataset.x2 === undefined) block.dataset.x2 = String(baseX + 160);
        if (block.dataset.y2 === undefined) block.dataset.y2 = String(baseY + 20);
        if (block.dataset.thickness === undefined) block.dataset.thickness = '12';
        if (!block.dataset.hlColor) block.dataset.hlColor = 'rgba(255, 235, 70, 0.7)';
        if (!block.dataset.lineStyle) block.dataset.lineStyle = 'line';
      } else if (nextShape === 'highlight') {
        if (block.dataset.hlW === undefined) block.dataset.hlW = '160';
        if (block.dataset.hlH === undefined) block.dataset.hlH = '28';
        if (!block.dataset.hlColor) block.dataset.hlColor = 'rgba(255, 235, 70, 0.7)';
      } else {
        // circle/square — text shape에서 돌아올 때 transform 잔재 제거
        if (prevShape === 'text') {
          block.style.transform = '';
          block.style.transformOrigin = '';
        }
      }
    }
  }

  // 2) mode (circle/square 전용) — partial.mode='text' 또는 imgSrc='' 시 dataset.imgSrc 클리어
  if (partial.mode !== undefined && partial.mode !== null) {
    if (!_MODES.includes(partial.mode)) {
      return { ok: false, code: 'INVALID', message: `invalid mode: ${partial.mode}` };
    }
    block.dataset.mode = String(partial.mode);
    applied.mode = block.dataset.mode;
    if (block.dataset.mode === 'text') {
      delete block.dataset.imgSrc;
    }
  }

  // 3) imgSrc — banner02 패턴: 길이/escape 가드 + 빈 문자열은 클리어 의미
  if (partial.imgSrc !== undefined && partial.imgSrc !== null) {
    const src = String(partial.imgSrc);
    if (src.length > 200000) {
      return { ok: false, code: 'TOO_LARGE', message: 'imgSrc too long (>200000)' };
    }
    if (/["\r\n]/.test(src)) {
      return { ok: false, code: 'INVALID', message: 'imgSrc contains quote/newline (escape unsafe)' };
    }
    if (src === '') {
      delete block.dataset.imgSrc;
      block.dataset.mode = 'text';
      applied.imgSrc = '';
      applied.mode = 'text';
    } else {
      // prefix 가드 (mockup _validateMkpImgSrc pattern)
      const okPrefix = /^(data:image\/|https?:\/\/|assets\/)/.test(src);
      if (!okPrefix) {
        return { ok: false, code: 'INVALID', message: 'imgSrc must start with data:image/, http(s)://, or assets/' };
      }
      block.dataset.imgSrc = src;
      applied.imgSrc = src;
    }
  }

  // 4) text content
  _applyStr('text', 'text', 500);
  // U6b: MCP 텍스트 수정은 평문 → 잔존 textHtml이 새 text를 가리지 않도록 제거(렌더 우선순위 정합).
  if (applied.text !== undefined) delete block.dataset.textHtml;

  // 5) layerName
  _applyStr('layerName', 'layerName', 200);

  // 6) position
  _applyNum('x', 'x', -4000, 4000);
  _applyNum('y', 'y', -4000, 4000);

  // 7) rotation
  if (partial.rotation !== undefined && partial.rotation !== null) {
    const n = Number(partial.rotation);
    if (Number.isFinite(n) && n >= -180 && n <= 180) {
      block.dataset.rotation = String(n);
      applied.rotation = n;
    }
  }

  // 8) circle/square size — size sync (size 들어오면 sizeW/sizeH 모두 덮어씀; bindNumPair syncKeys 미러)
  if (partial.size !== undefined && partial.size !== null) {
    if (_setNum('size', partial.size, 10, 600)) {
      const n = Number(partial.size);
      block.dataset.sizeW = String(n);
      block.dataset.sizeH = String(n);
      applied.size = n;
      applied.sizeW = n;
      applied.sizeH = n;
    }
  }
  _applyNum('sizeW', 'sizeW', 10, 600);
  _applyNum('sizeH', 'sizeH', 10, 600);

  // 9) fontSize — shape 검사 후 max 적용 (circle/square: 6~150, text: 8~400)
  if (partial.fontSize !== undefined && partial.fontSize !== null) {
    const n = Number(partial.fontSize);
    const curShape = block.dataset.shape;
    const minFs = curShape === 'text' ? 8 : 6;
    const maxFs = curShape === 'text' ? 400 : 150;
    if (Number.isFinite(n) && n >= minFs && n <= maxFs) {
      block.dataset.fontSize = String(n);
      applied.fontSize = n;
    }
  }

  // 10) fontWeight — number/string 모두 받아서 string normalize
  if (partial.fontWeight !== undefined && partial.fontWeight !== null) {
    const fw = String(partial.fontWeight);
    if (_WEIGHTS.includes(fw)) {
      block.dataset.fontWeight = fw;
      applied.fontWeight = fw;
    }
  }

  // 11) 색상 — bgColor/textColor/hlColor/strokeColor/shadowColor
  _applyColor('bgColor', 'bgColor');
  _applyColor('textColor', 'textColor');
  _applyColor('hlColor', 'hlColor');
  _applyColor('strokeColor', 'strokeColor');
  _applyColor('shadowColor', 'shadowColor');

  // 12) highlight (사각 형광펜)
  _applyNum('hlW', 'hlW', 10, 1200);
  _applyNum('hlH', 'hlH', 4, 400);

  // 13) highlightB (선 형광펜)
  _applyNum('x1', 'x1', -4000, 4000);
  _applyNum('y1', 'y1', -4000, 4000);
  _applyNum('x2', 'x2', -4000, 4000);
  _applyNum('y2', 'y2', -4000, 4000);
  _applyNum('thickness', 'thickness', 1, 200);
  _applyEnum('lineStyle', 'lineStyle', _LSTYLES);
  _applyNum('amplitude', 'amplitude', 1, 60);
  _applyNum('period', 'period', 6, 200);

  // 14) text shape 전용 — fontFamily / strokeWidth / letterSpacing / textAlign / shadow / padding
  if (partial.fontFamily !== undefined && partial.fontFamily !== null) {
    if (_FONTS.includes(String(partial.fontFamily))) {
      block.dataset.fontFamily = String(partial.fontFamily);
      applied.fontFamily = block.dataset.fontFamily;
    }
  }
  _applyEnum('fontStyle', 'fontStyle', ['normal', 'italic']);
  // textDecoration — 토큰 순서 무관 수용: 'line-through underline'도 정순서로 정규화 후 적용.
  //   sort() = ['line-through','underline'] → reverse() = 정순서 'underline line-through'.
  //   단일 토큰/none은 sort·reverse가 no-op. 중복/미지 토큰은 allowed 불일치로 기존처럼 무시.
  if (typeof partial.textDecoration === 'string') {
    const _decoNorm = partial.textDecoration.trim().split(/\s+/).sort().reverse().join(' ');
    if (['none', 'underline', 'line-through', 'underline line-through'].includes(_decoNorm)) {
      block.dataset.textDecoration = _decoNorm;
      applied.textDecoration = _decoNorm;
    }
  }
  _applyNum('strokeWidth', 'strokeWidth', 0, 50);
  if (partial.letterSpacing !== undefined && partial.letterSpacing !== null) {
    const n = Number(partial.letterSpacing);
    if (Number.isFinite(n) && n >= -10 && n <= 40) {
      block.dataset.letterSpacing = String(n);
      applied.letterSpacing = n;
    }
  }
  _applyEnum('textAlign', 'textAlign', _ALIGNS);

  // shadowOn — boolean true/false 도 받아서 '1'/'0' normalize (prop UI는 문자열 저장)
  if (partial.shadowOn !== undefined && partial.shadowOn !== null) {
    const so = (partial.shadowOn === true || partial.shadowOn === '1' || partial.shadowOn === 1) ? '1' : '0';
    block.dataset.shadowOn = so;
    applied.shadowOn = so;
  }
  _applyNum('shadowX', 'shadowX', -20, 20);
  _applyNum('shadowY', 'shadowY', -20, 20);
  _applyNum('shadowBlur', 'shadowBlur', 0, 40);
  _applyNum('padX', 'padX', 0, 400);
  _applyNum('padY', 'padY', 0, 400);
  _applyNum('cornerRadius', 'cornerRadius', 0, 400);


  // 14-a) 박스 너비 (text shape 전용) — 'auto'(내용맞춤) 또는 고정 px(20~2000)
  if (partial.boxW !== undefined && partial.boxW !== null) {
    if (partial.boxW === 'auto' || partial.boxW === '') {
      block.dataset.boxW = 'auto';
      applied.boxW = 'auto';
    } else {
      const bw = Number(partial.boxW);
      if (Number.isFinite(bw) && bw >= 20 && bw <= 2000) {
        block.dataset.boxW = String(Math.round(bw));
        applied.boxW = Math.round(bw);
      }
    }
  }

  // 14-b) icon shape 전용 — iconColor / iconName / svg(iconSvg)
  _applyColor('iconColor', 'iconColor');
  if (partial.iconName !== undefined && partial.iconName !== null) {
    const nm = String(partial.iconName);
    if (nm.length <= 200) { block.dataset.iconName = nm; applied.iconName = nm; }
  }
  // svg / iconSvg — Iconify 교체 시 새 SVG 문자열 주입 (길이 sanity check)
  const _svgIn = (partial.iconSvg !== undefined && partial.iconSvg !== null) ? partial.iconSvg
               : ((partial.svg !== undefined && partial.svg !== null) ? partial.svg : undefined);
  if (_svgIn !== undefined) {
    const s = String(_svgIn);
    if (s.length <= 200000) { block.dataset.iconSvg = s; applied.iconSvg = s; }
  }

  // 15) 재렌더 (변경 없어도 idempotent)
  try {
    renderStickerBlock(block);
  } catch (e) {
    return { ok: false, code: 'RENDER_ERROR', message: e.message };
  }

  // 16) 우측 패널 갱신 (선택 상태일 때만)
  if (block.classList.contains('selected')) {
    try { window.showStickerProperties?.(block); } catch (_) {}
  }
  // 17) 레이어 패널 (layerName 변경 가능성 대비)
  try { window.buildLayerPanel?.(); } catch (_) {}

  try { rememberStickerStyle(block); } catch (_) {}
  window.scheduleAutoSave?.();

  const changedKeys = Object.keys(applied);
  return { ok: true, blockId, before, applied, changedKeys };
}

window.updateStickerBlock = updateStickerBlock;

/* ★«선 스티커» = 위치가 두 끝점(x1,y1)(x2,y2)인 스티커 — 선 형광펜(highlightB) · 화살표(arrow · 1013t2C4).
     끝점 손잡이(.hlb-handle)·몸통 끌기(두 점 평행이동)·복수 선택 「서로 맞춤」(js/props/prop-multisel.js _setOverlayPos)이
     이 판정 «한 자리»를 읽는다 — 새 선 스티커는 이 표에만 더한다. */
const LINE_STICKER_SHAPES = Object.freeze(['highlightB', 'arrow']);
function _isLineSticker(block) {
  return !!block && LINE_STICKER_SHAPES.includes(block.dataset?.shape);
}
/* ★W2D-06d(지디 다시 걸기 · S7 실측) — 선 스티커의 «자리»(dataset.x/y)를 끝점에서 다시 셈하는 ★한 벌.
 *   선 스티커는 끝점(x1..y2)으로 그린다 — 그런데 끌기·끝점/두께 손잡이·정렬·패널 두께·모양 바꾸기가 끝점(또는 두께)만 바꾸고
 *   dataset.x/y 는 «만든 자리»에 남겼다(실측: 몸통 끌기 뒤 끝점 500,283 · dataset 350,229). dataset.x/y 를 읽는 쪽(붙여넣기 계단
 *   _stkPos · 저장 serialize)이 «옛 자리»를 봤다.
 *   ⇒ 식 = addStickerBlock 의 선 갈래와 «같다»(x = min(x1,x2) · y = min(y1,y2) − 보정) · 보정 = highlightB 두께/2 · arrow ArrowFx.headLen(두께)/2.
 *   ⛔이 식을 다른 파일에 베끼지 마라 — 쓰는 자리는 window._syncLineStickerPos 를 부른다. 끝점을 모르면(NaN) 아무것도 안 쓴다(⛔0 으로 메우지 않는다). */
function _lineStickerBox(block) {
  if (!block || !_isLineSticker(block)) return null;
  const d = block.dataset;
  const x1 = parseFloat(d.x1), y1 = parseFloat(d.y1), x2 = parseFloat(d.x2), y2 = parseFloat(d.y2);
  if ([x1, y1, x2, y2].some(Number.isNaN)) return null;
  const corr = d.shape === 'highlightB'
    ? (Number(d.thickness) || 12) / 2
    : (window.ArrowFx?.headLen?.(Number(d.thickness) || window.ArrowFx?.DEFAULTS?.thickness || 4) || 12) / 2;
  return { x: Math.min(x1, x2), y: Math.min(y1, y2) - corr };
}
function _syncLineStickerPos(block) {
  const b = _lineStickerBox(block);
  if (!b) return;
  block.dataset.x = String(b.x);
  block.dataset.y = String(b.y);
}

/** 스티커를 (dx, dy) 만큼 옮긴다 — 선 스티커는 네 끝점 + 다시 그리기, 나머지는 x/y(+style). ⛔클램프 없음(호출자 몫). */
function _translateSticker(block, dx, dy) {
  if (!block) return;
  dx = Math.round(Number(dx) || 0); dy = Math.round(Number(dy) || 0);
  if (_isLineSticker(block)) {
    ['x1', 'x2'].forEach(k => { block.dataset[k] = String((parseFloat(block.dataset[k]) || 0) + dx); });
    ['y1', 'y2'].forEach(k => { block.dataset[k] = String((parseFloat(block.dataset[k]) || 0) + dy); });
    _syncLineStickerPos(block);   // ★W2D-06d — 끝점을 민 만큼 자리도
    renderStickerBlock(block);
    return;
  }
  block.dataset.x = String((parseInt(block.dataset.x) || 0) + dx);
  block.dataset.y = String((parseInt(block.dataset.y) || 0) + dy);
  block.style.left = block.dataset.x + 'px';
  block.style.top  = block.dataset.y + 'px';
  _updateStickerSecClip(block);
}
window._isLineSticker    = _isLineSticker;
window._translateSticker = _translateSticker;
window._lineStickerBox    = _lineStickerBox;
window._syncLineStickerPos = _syncLineStickerPos;

// ── window 노출 ────────────────────────────────────────────────────────────
window.makeStickerBlock   = makeStickerBlock;
window.addStickerBlock    = addStickerBlock;
window.renderStickerBlock = renderStickerBlock;

export { makeStickerBlock, addStickerBlock, updateStickerBlock, renderStickerBlock, rememberStickerStyle, STICKER_DEFAULTS };
