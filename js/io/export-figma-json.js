import { canvasEl, state } from '../globals.js';
import { inlineGoyaAssetsInJSON, makeElectronAssetReader } from './goya-asset-inline.js';
import { NOT_HIDDEN_VARIATION } from '../variation-visibility.js';
import { getTextGradient, hasPaintingTextEffect, textShadowSource } from '../props/text-block-color.js';
import { parseGradient } from '../props/gradient-model.js';
import { readRedact, redactPx, normalizeRedact, normalizeDecorBlur } from '../effects/image-redact.js';   /* ★이미지 블러(Redact, 1012t1 C1) */
import { collabParams, collabSlotSrc } from '../blocks/logo-collab.js';   /* ★1013t2A2 로고 콜라보 */
import { COLLAB_GLYPH } from '../blocks/logo-collab-model.js';
import { sanitizeRichTextHtml } from '../util/sanitize-rich-text.js';
import { gridNumOr } from '../blocks/grid-block.js';
import { isStillPlaceholderText } from './capture-safety.js';   /* 0.9.13 미카사 14판 B 곁 — 안내(자리표시) 글은 Figma 에 안 싣는다 · PNG·HTML 과 같은 술어 한 벌 */   /* ★197 내보내기 축 — 0 을 살리는 문 하나(빈 값만 기본 · 두 벌 금지) */
import { cmpCapOn, CMP_CELL_FMT_KEYS, CMP_ROW_KEEP } from '../blocks/comparison-block.js';   /* QA 261125 M⑴ 리뷰 ④ — 아래 글 키 정규화 한 벌 */
import '../cell-span-grid.js';   // side-effect import — window.cellSpanGrid(표 칸 셈 한 벌 · :631)를 이 모듈이 직접 싣는다 · index.html 만 싣던 때 ESM 만 부르는 판(figma-export-coverage FX-1)에서 undefined.build 로 터졌다 · drag-utils 의 graph-limits 와 같은 길
/* 332 — 모달 슬롯 부분 서식 ↔ 평문 tx 의 글자 범위. 받는 쪽(figma-renderer/text-ranges.mjs)이 칠할 수 있는 굵게·색만 싣는다.
   글자가 평문과 안 맞으면 틀린 자리를 칠하느니 안 싣는다. */
function _modalTextRanges(html, tx) {
  if (!html) return [];
  const tpl = document.createElement('template');
  tpl.innerHTML = sanitizeRichTextHtml(html);
  let text = '';
  const raw = [];
  const walk = (n, bold, color) => {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) {
        if (c.data && (bold || color)) raw.push({ start: text.length, end: text.length + c.data.length, bold, color });
        text += c.data;
      } else if (c.nodeType === 1) {
        if (c.tagName === 'BR') { text += '\n'; continue; }
        const w = c.style?.fontWeight, col = c.style?.color;
        walk(c, bold || /^(B|STRONG)$/.test(c.tagName) || w === 'bold' || w === 'bolder' || Number(w) >= 600, col || color);
      }
    }
  };
  walk(tpl.content, false, '');
  const lead = text.length - text.trimStart().length;
  if (text.trim() !== tx) return [];
  const out = [];
  for (const r of raw) {
    const start = Math.max(0, r.start - lead), end = Math.min(tx.length, r.end - lead), last = out[out.length - 1];
    if (end <= start) continue;
    if (last && last.end === start && last.bold === r.bold && last.color === r.color) { last.end = end; continue; }
    out.push({ start, end, bold: r.bold, color: r.color });
  }
  return out.map(({ start, end, bold, color }) => ({ start, end, ...(bold ? { bold } : {}), ...(color ? { color } : {}) }));
}


const CANVAS_W = 860;

/* ── SHAPE → Figma JSON (0919 QA) ────────────────────────────────────────────
 * ⑴ 크기: 도형 크기는 «래퍼 프레임»(dataset.width/height, 캔버스 실측)에 있고 .shape-block 자체엔 style.width 가 없다
 *    → 예전엔 늘 75×75 로 나갔다(200×200 가림막이 Figma 에선 14% 만 덮어 밑 콘텐츠 노출). 실측 폭 > 래퍼 dataset > style.
 * ⑵ 그라데이션: shapeColor 에 CSS 그라데이션 문자열이 그대로 실려 렌더러가 SVG color/fill 에 넣고 → 검은 사각형.
 *    color = 마지막 단색(폴백), gradientDef = 캔버스가 그리는 «바로 그» SVG <linearGradient|radialGradient>(끝점이 도형
 *    밖인 스탑 재매핑 포함) — 렌더러가 도형 SVG 에 그대로 넣는다(캔버스와 같은 수식).
 * ⑶ 가림막: redact 표시 + 불투명 덮개 색. ⛔반투명·원본 노출 금지(프라이버시). */
const _REDACT_COVER = '#4a4a4a';   // 모자이크 안전실패 색과 같은 회색(캔버스 폴백과 같다)
/* ★이미지 블러(Redact, 1012t1 C1) — 블러는 Figma 로 못 옮긴다(LAYER_BLUR 로 보내면 원본이 피그마 파일에 실려 효과를 끄면 보인다).
 *   ⇒ 도형 가림막과 같은 원칙: 원본 src 를 «싣지 않고» 불투명 덮개 색을 싣는다. 렌더러는 block.redact 갈래에서 그 색으로 칠한다.
 *   켜져 있지 않으면 null(필드 자체를 안 붙인다 — 옛 JSON 바이트 그대로). */
/* IMG-FX-HALFTONE-01 — 하프톤이 켜진 그림 에셋이면 구운 덮개 그림(data URL) · 아니면 null. 블러(가림)가 켜지면 덮개가 없다(effects-halftone.js) ⇒ 가림이 이긴다. */
function _halftoneSrc(el) {
  if (!el?.dataset?.halftone || el.dataset.redact) return null;
  /* 빌더는 «저장 문자열»을 읽는다 — 덮개는 저장에서 빠지는 파생 그림이라 «라이브» 블럭(같은 id)에서 읽는다(높이를 라이브에서 읽는 것과 같은 결). */
  const live = (el.id && typeof document !== 'undefined' && document.getElementById(el.id)) || el;
  if (!live.dataset?.halftone || live.dataset.redact) return null;
  const ov = live.querySelector?.(':scope > .asset-img-clip > img.asset-halftone');
  return ov && ov.getAttribute('src') ? ov.getAttribute('src') : null;
}
/* IMG-FX-BLUR-01 꾸밈 «흐림» — 가림과 달리 원본을 그대로 싣고 LAYER_BLUR 반지름(px)만 더한다(렌더러 figma-renderer image 갈래가 set_effects). 가림이 켜지면 없음. */
function _imageDecorBlur(el) {
  return readRedact(el) > 0 ? 0 : normalizeDecorBlur(el?.dataset?.decorBlur);
}
function _imageRedactField(el) {
  const v = readRedact(el);
  return v > 0 ? { intensity: v, blurPx: redactPx(v), cover: _REDACT_COVER } : null;
}
/* ★1013t2A2 로고 «콜라보» — [로고1 × 로고2 (× 로고3)] 를 «자유 프레임» 하나로 싸서 낸다(G14 icon-circle 선례 · 렌더러 무변경).
 *   좌표는 «모델»(collabGeometry)에서 — DOM 측정 아님(줌 무관). 칸1 = 기존 이미지 블록 출력(블러 포함) · 칸2·3 = 그 칸 img src.
 *   × = text 블록(키는 위 text 갈래와 같다) · 색·글꼴은 라이브 .asset-collab-x 의 computed 값(var() 를 푼 값).
 *   ⛔꺼짐(data-collab 없음)이면 이 함수를 안 부른다 — 옛 type:'image' 바이트 그대로. */
function _assetCollabFigmaFrame(el, slot1) {
  const p = collabParams(el);
  const H = Math.round(p.H), S = p.S;
  const live = (el.id && document.getElementById(el.id)) || el;
  const xEl = live.querySelector(':scope > .asset-collab > .asset-collab-x');
  const cs = xEl ? getComputedStyle(xEl) : null;
  const radius = parseFloat(el.style.borderRadius) || 0;
  const children = [{ x: p.geo.slots[0], y: 0, w: S, block: { ...slot1, height: H, sizePct: 100, padX: 0 } }];
  for (let k = 2; k <= p.n; k++) {
    const xLeft = p.geo.xs[k - 2];
    children.push({ x: Math.round(xLeft), y: Math.round((H - p.x) / 2), w: p.x, block: {
      type: 'text', variant: 'body', id: (el.id || 'ab') + '__x' + (k - 1),
      content: COLLAB_GLYPH, height: p.x, liveWidth: p.x,
      style: {
        fontSize: (cs && cs.fontSize) || (p.x + 'px'),
        fontWeight: (cs && cs.fontWeight) || '400',
        fontFamily: (cs && cs.fontFamily) || '',
        color: (cs && cs.color) || p.color || '#555555',
        textAlign: 'center',
        lineHeight: (cs && cs.lineHeight) || (p.x + 'px'),
        letterSpacing: '', textShadow: '',
      },
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
    } });
    children.push({ x: Math.round(p.geo.slots[k - 1]), y: 0, w: S, block: {
      type: 'image', id: (el.id || 'ab') + '__logo' + k, height: H, sizePct: 100, padX: 0,
      style: { borderRadius: radius }, src: collabSlotSrc(live, k) || collabSlotSrc(el, k) || null,
      overlayOn: false, overlayText: '', overlayColor: '', overlayBg: 0,
    } });
  }
  return { type: 'frame', id: (el.id || slot1.id) + '__collab', width: Math.round(p.geo.width), height: H, bg: '', radius: 0, free: true, children };
}
/* ★245 — 섹션 배경 그림의 «원문»(url(…) 꼴) 한 자리. 읽는 차례: 레이어 → 인라인 style → style 속성 글자 → data-bg-img.
 *   ★1017t1k1·k2 — rotate·색보정이 걸린 섹션은 레이어(.sec-bg-img, js/bg-layer.js)가 그림을 들고 본체 backgroundImage 는 'none' ⇒ 레이어 먼저.
 *   ★245 — 저장(serializeCleanRoot)이 섹션 style 의 같은 url() 을 뺀다(정본 = data-bg-img · 열 때 save-load.js 가 다시 칠함).
 *     이 빌더는 «저장 문자열»(flushCurrentPage → page.canvas)을 읽으므로 style 이 비면 속성을 읽어야 그림이 산다
 *     (S5 앱 ×3: 고친 serialize 에서 이 줄 없이 무거운 7 섹션 bgImage 7 → 0). */
function _sectionBgImgRaw(secEl) {
  const _bgLayerEl = secEl.querySelector?.(':scope > .sec-bg-clip > .sec-bg-img') || null;
  const _bgLayerImg = _bgLayerEl ? (_bgLayerEl.style.backgroundImage || '') : '';
  if (_bgLayerImg && _bgLayerImg !== 'none') return _bgLayerImg;
  const styleAttr = (secEl.getAttribute && secEl.getAttribute('style')) || '';
  /* ★258 — 값 안의 url(...) 은 통째로 잡는다(data URI 의 «;base64» 에서 끊기지 않게) · 그 밖은 옛 꼴대로 ; 까지. */
  const inline = secEl.style.backgroundImage || (/background(-image)?:\s*((?:url\([^)]*\)|[^;])+)/.exec(styleAttr) || [])[2] || '';
  if (inline && inline !== 'none') return inline;
  const attr = secEl.dataset && secEl.dataset.bgImg;
  return attr ? `url("${attr}")` : inline;
}
/* ★186 — 섹션의 «아래 여백»(sec.style.paddingBottom · prop-section applyPadB)과 «바닥»(sec.style.minHeight · section-bottom-handle)을 싣는다.
 *   전엔 빌더가 둘 다 안 실어 Figma 에서 섹션 아래 빈 공간이 사라졌다(v0.9.8 에도 있던 흠). 값 없음 = 0. */
function _sectionBox(secEl) {
  return { paddingBottom: parseFloat(secEl.style.paddingBottom) || 0, minHeight: parseFloat(secEl.style.minHeight) || 0,
           heightPin: secEl.dataset.heightPin === 'true' ? (parseFloat(secEl.style.height) || 0) : 0 };   // ⑦ 핀 높이(0 = 핀 아님)
}

/* 0.9.14 122 SECTION-MESH-FIGMA — 섹션 배경 메시 → { base, layers[{x,y,rx,ry,stops[{color,offset,opacity}]}×4 TL·TR·BR·BL] }(렌더러 meshPaints 가 칠 5겹으로).
 *   그림이 있으면 null — 앱 _applySectionBg 와 같은 규칙(그림이 주인 · data-bg-img 도 본다). 꼴은 prop-section 한 자리(sectionMeshCss·meshGeoOf)가 읽는다.
 *   메시가 없으면 null = 섹션 JSON 에 키 0(바이트 무변). */
function _sectionMeshOut(secEl, bgImage) {
  if (bgImage || secEl.dataset.bgImg || !secEl.dataset.bgMesh) return null;
  const geo = window.meshGeoOf?.(secEl), m = geo && window.sectionMeshCss?.(secEl.dataset.bgMesh, geo);
  if (!m) return null;
  return { base: m.base, layers: m.corners.map((stops, i) => ({ ...geo[i], stops: stops.map((st) => ({ color: st.color, offset: st.pct / 100, opacity: st.opacity })) })) };
}
/* ★FIGMA-ASSET-CLIP-OFF-AND-CROP-MISMATCH-01(현빈 0.9.12 134) — 단일 에셋 그림의 «내용 자르기»와 크롭을 싣는다.
   clip  : 끔일 때만 false(켬 = 키 없음 = 옛 바이트). 렌더러가 Figma clipsContent 를 이 값으로 «늘 명시»한다.
   crop  : 그림 편집(dataset.imgW)이 있을 때만 — 그림 상자를 블럭 상자에 대한 비(0~1 밖도 된다)로. 높이 = imgW × 원본 세로/가로(applyImageTransform 의 height:auto 와 같은 식).
   shortcut: 그림 회전(imgRotate)·object-position·블럭 안쪽 padding 은 안 싣는다 — 그런 보고가 오면 그때 더한다. */
function _assetFigmaClipCrop(el) {
  const out = {};
  if (window.clipsContent?.(el) === false) out.clip = false;
  const live = (el.id && document.getElementById(el.id)) || el;
  const img = live.querySelector?.('.asset-img');
  const iw = parseFloat(el.dataset.imgW), W = live.offsetWidth, H = live.offsetHeight;
  const nw = img?.naturalWidth, nh = img?.naturalHeight;
  if (iw > 0 && W > 0 && H > 0 && nw > 0 && nh > 0) {
    const r4 = (v) => Math.round(v * 10000) / 10000;
    out.crop = { x: r4((parseFloat(el.dataset.imgX) || 0) / W), y: r4((parseFloat(el.dataset.imgY) || 0) / H), w: r4(iw / W), h: r4(iw * nh / nw / H) };
  }
  return out;
}

function _shapeFigmaBlock(el) {
  const live = (el.id && document.getElementById(el.id)) || el;
  const frame = live.parentElement && live.parentElement.classList?.contains('frame-block') ? live.parentElement : null;
  const pick = (...vals) => { for (const v of vals) { const n = parseFloat(v); if (Number.isFinite(n) && n > 0) return n; } return 75; };
  const width  = Math.round(pick(live.offsetWidth,  frame && frame.dataset.width,  frame && frame.style.width,  el.style.width));
  const height = Math.round(pick(live.offsetHeight, frame && frame.dataset.height, frame && frame.style.height, el.style.height));
  const raw = el.dataset.shapeColor || '#cccccc';
  const isGrad = /gradient\s*\(/i.test(raw);
  const svg = el.querySelector('svg.shape-svg') || el.querySelector('svg');
  const lastSolid = (svg && svg.style && svg.style.color && !/currentcolor/i.test(svg.style.color)) ? svg.style.color : '';
  let color = isGrad ? (lastSolid || '#cccccc') : raw;
  let gradientDef = '';
  if (isGrad && svg) {
    const def = svg.querySelector('linearGradient, radialGradient');
    if (def) {
      const c = def.cloneNode(true);
      c.setAttribute('id', 'g');
      gradientDef = new XMLSerializer().serializeToString(c).replace(/ xmlns="[^"]*"/g, '');
    }
  }
  const redact = el.dataset.shapeRedact === 'true';
  /* 별의 갯수·간격·통통함·꼭짓점 둥글기·별마다 배율·평점 칠 — 옛 판은 여기서 0건이라 Figma 엔 «별 하나 + 색 하나»로 갔다(t1bstar 2026-10-10 기록).
   ⇒ 261117 SHAPE-STAR-FIGMA-EXPORT-FIXED-FORM-01 이 아래 starViewBox·starPolygons 로 고쳤다(캔버스가 이미 그린 SVG 를 그대로 싣는다). */
  const out = {
    type: 'shape', id: el.id || '', ...(el.dataset?.fillHidden === '1' ? { fillHidden: true } : {}),   // F7 숨김(= _fh · 이 함수는 유닛이 홀로 잘라 쓰니 helper 없이 같은 한 줄)
    shapeType: el.dataset.shapeType || 'rect',
    color,
    // ★0 보존(0918 기본 테두리 0) — `|| 1` 이면 0이 1이 돼 피그마에 1px 테두리가 생긴다. 누락/NaN 만 1.
    strokeWidth: (() => { const n = parseInt(el.dataset.shapeStrokeWidth); return Number.isFinite(n) ? n : 1; })(),
    rotation: parseInt(el.dataset.shapeRotation) || 0,
    width, height,
  };
  if (gradientDef && !redact) out.gradientDef = gradientDef;
  if (el.dataset.shapeStrokeColor && !redact) out.strokeColor = el.dataset.shapeStrokeColor;   // ★도형 선 색(지디 261124 · 실측: 렌더러가 선을 «면 색»으로 칠해 Figma 선 = 회색) · 키 없는 도형은 안 실음 = 옛 JSON 바이트 · 화살촉은 캔버스처럼 면 색(color) 그대로
  /* ★327⑤ 사각형 Corner radius — 키 있을 때만(없으면 옛 JSON 바이트) · radius(+corners) + 캔버스가 «이미 그린» path 그대로(받는 쪽 식 두 벌 금지 · 선·화살표 shapeInner 와 같은 길) */
  if (out.shapeType === 'rectangle' && svg) {
    const r0 = parseFloat(el.dataset.shapeRadius) || 0, rc = globalThis.cornerRadii?.readCorners(el.dataset, 'shapeRadius', r0) ?? null, p = svg.querySelector(':scope > path');   // 키 data-shape-radius(리뷰 ①)
    /* 리뷰 2회차 ① — 캔버스 id(fill="url(#grad-…)" · filter="url(#fxsh-…)")는 내보내기에 없다(정의 = id g · 그림자 필터 0) ⇒ 걷어 svg 칠(url(#g) · 원뿔 단계 칠)을 물려받게 */
    if ((r0 > 0 || rc?.some((v) => v > 0)) && p) { const q = p.cloneNode(false); q.removeAttribute('fill'); q.removeAttribute('filter'); out.radius = r0; if (rc) out.corners = rc; out.shapeInner = q.outerHTML; }
  }
  { const K = ['strokeWidthTop', 'strokeWidthRight', 'strokeWidthBottom', 'strokeWidthLeft'], sw0 = Number(el.dataset.shapeStrokeWidth) || 0;   // 표준 Stroke 4-2b/4-3 — 사각형 면별(캔버스 _shapeInnerSVG 와 같은 [위,오른쪽,아래,왼쪽])
    if (out.shapeType === 'rectangle' && sw0 > 0 && K.some((k) => el.dataset[k] != null)) out.strokeSides = K.map((k) => (el.dataset[k] != null ? Math.max(0, Number(el.dataset[k]) || 0) : sw0)); }
  /* ★표준 Stroke 단계 3-2(§4c ②b) — 점선·점선 끝·꼭짓점·Miter = 캔버스가 «이미 그린» svg 값 그대로(prop-shape paintShapeLook) · 키 없는 도형은 안 싣는다 = 옛 JSON 바이트 */
  /* 표준 Stroke 단계 5 — 선·화살표 끝점: 캔버스가 «이미 그린» SVG 를 그대로 싣는다(별 starPolygons 선례 · 식 두 벌 금지) · 키 없는 선·화살표는 안 실음 = 옛 JSON 바이트 */
  if ((out.shapeType === 'line' || out.shapeType === 'arrow') && (el.dataset.strokeStart != null || el.dataset.strokeEnd != null) && svg) out.shapeInner = svg.innerHTML.replace(/\s+/g, ' ').trim();
  if (svg && el.dataset.strokeStyle != null && svg.style?.getPropertyValue('stroke-dasharray')) out.strokeDasharray = svg.style.getPropertyValue('stroke-dasharray').replace(/px/g, '').trim().split(/[\s,]+/).join(' ');   // 브라우저는 «24, 16» 으로 돌려준다 → 렌더러 꼴(공백 숫자)로
  if (svg && el.dataset.strokeCap != null && svg.style?.getPropertyValue('stroke-linecap')) out.strokeLinecap = svg.style.getPropertyValue('stroke-linecap').trim();
  if (svg && el.dataset.strokeJoin != null && svg.style?.getPropertyValue('stroke-linejoin')) out.strokeLinejoin = svg.style.getPropertyValue('stroke-linejoin').trim();
  if (svg && el.dataset.strokeMiter != null && svg.style?.getPropertyValue('stroke-miterlimit')) out.strokeMiterlimit = Number(svg.style.getPropertyValue('stroke-miterlimit')) || undefined;
  /* FX-GRADIENT-GAZE-01 원뿔형 — SVG def 는 linear 대역이라 모델을 따로 싣는다(렌더러가 GRADIENT_ANGULAR 로) */
  if (!redact) { try { const gm = JSON.parse(el.dataset.shapeGradient || 'null'); if (gm && gm.type === 'conic' && Array.isArray(gm.stops)) out.gradientModel = { type: 'conic', angle: Number(gm.angle) || 0, stops: gm.stops }; } catch (_) { /* 깨진 값 = 안 실음 */ } }
  /* ★SHAPE-STAR-FIGMA-EXPORT-FIXED-FORM-01(현빈 0.9.12 131) — 별은 캔버스가 «이미 그린» SVG(viewBox + polygon 점·칠)를 그대로 싣는다.
     갯수·간격·통통함·꼭짓점 둥글기·별마다 배율이 다 points 에, 평점·별마다 색이 polygon fill 에 녹아 있다(prop-shape _applyStarGeom) — 식을 여기서 다시 짓지 않는다.
     옛 별 하나(기본 viewBox · polygon 1 · 칠 없음 · 옛 점)면 안 싣는다 = 옛 JSON 바이트. 칠은 단색만 — url(#…) 그라데이션은 gradientDef(면 칠)가 맡는다. */
  if (out.shapeType === 'star' && svg && !redact && typeof svg.querySelectorAll === 'function') {
    const polys = [...svg.querySelectorAll('polygon')].map((p) => {
      const o = { points: String(p.getAttribute('points') || '').trim().replace(/\s+/g, ' ') };
      const f = String(p.getAttribute('fill') || '').trim();
      if (/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(f)) o.fill = f;
      return o;
    }).filter((p) => p.points);
    const vb = String(svg.getAttribute('viewBox') || '').trim().replace(/\s+/g, ' ');
    const OLD = '100,8 122,70 188,70 135,110 155,172 100,132 45,172 65,110 12,70 78,70';   // block-factory SHAPE_DEFS.star · shape-star OLD_POINTS
    const plain = polys.length === 1 && !polys[0].fill && polys[0].points === OLD && vb === '0 0 200 190';
    if (polys.length && vb && !plain) { out.starViewBox = vb; out.starPolygons = polys; }
  }
  /* ★1013t2A1 원 «갯수·간격·원마다 색·이너 그림자» — 켜진 것만 싣는다(꺼져 있으면 필드 0 = 옛 JSON 바이트 그대로).
     ⚠️렌더러(sangpe_to_figma)는 아직 이 필드를 안 읽는다 ⇒ 피그마에는 «원 1개 + 색 하나»로 간다(별과 같은 기존 흠).
     ⛔「피그마도 된다」로 읽지 마라 — 렌더러를 고칠지는 별건 판정이다. (그래프 G2 선례와 같은 꼴) */
  if ((el.dataset.shapeType || '') === 'ellipse') {
    const ec = parseInt(el.dataset.ellipseCount, 10);
    if (Number.isFinite(ec) && ec > 1) {
      out.ellipseCount = ec;
      if (el.dataset.ellipseGap !== undefined && el.dataset.ellipseGap !== '') out.ellipseGap = Number(el.dataset.ellipseGap);
      if (el.dataset.ellipseColors) out.ellipseColors = String(el.dataset.ellipseColors).split(',').map(v => v.trim() || null);
    }
    const es = parseInt(el.dataset.ellipseShadow, 10);
    if (Number.isFinite(es) && es > 0) out.innerShadow = { strength: es };
  }
  if (redact) {
    out.redact = { mode: el.dataset.shapeRedactMode || 'blur' };
    out.color = _REDACT_COVER;   // 불투명 덮개 — 흐림/모자이크 비트맵은 Figma 로 못 옮긴다(가리기가 우선)
  }
  return out;
}

/* FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01(지디 261206 설계 OK) — 그림자 → Figma effects 짝. 읽기 = fxShadowsOf 한 함수(옛 6키·fxShadows 줄 둘 다 · effects-shadow.js).
   drop = DROP_SHADOW · inner = INNER_SHADOW · 색 #hex → 0~1 · op → a · blur = radius 1:1(겹 순서·흐림 계수 실측 = 미카사) · 끈 줄 뺌 · 켠 줄 0 = null(칸 안 씀 → 옛 JSON 바이트 그대로). 새 저장 키 0. */
const _FX_KINDS = ['shape-block', 'asset-block', 'frame-block', 'vector-block'];
function _fx01(hex) {
  const h = String(hex || '#000000').replace('#', ''), f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(f, 16) || 0, r = (v) => Math.round(v / 255 * 10000) / 10000;
  return { r: r((n >> 16) & 255), g: r((n >> 8) & 255), b: r(n & 255) };
}
export function fxEffectsOf(el) {
  if (!el || !el.classList || !_FX_KINDS.some((k) => el.classList.contains(k)) || typeof window.fxShadowsOf !== 'function') return null;
  const rows = window.fxShadowsOf(el).filter((r) => r && r.on);
  if (!rows.length) return null;
  return rows.map((r) => ({ type: r.type === 'inner' ? 'INNER_SHADOW' : 'DROP_SHADOW', color: { ..._fx01(r.color), a: Math.round(Math.max(0, Math.min(100, +r.op || 0))) / 100 },
    offset: { x: +r.x || 0, y: +r.y || 0 }, radius: Math.max(0, +r.blur || 0), spread: +r.spread || 0, visible: true, blendMode: 'NORMAL' }));
}
/** 노드 하나(배열·없음은 그대로)에 effects 를 «있을 때만» 붙인다(_block 은 window._withFx 로 부른다) */
function _withFx(el, out) {
  if (!out || typeof out !== 'object' || Array.isArray(out)) return out;
  const fx = fxEffectsOf(el);
  if (fx) out.effects = fx;
  return out;
}
/** 반사(효과 명부 reflect · -webkit-box-reflect)는 Figma 짝이 없다 → JSON 에 안 싣고 비차단 알림(그레인 꼴). 돌려주는 수 = 반사 켠 블럭 수. */
function _reflectCount(roots) {
  const list = roots && roots.length ? roots : [document.getElementById('canvas')];
  let n = 0;
  for (const r of list) n += r?.querySelectorAll?.('[data-fx-reflect="on"]').length || 0;
  return n;
}
/** r1 ③ — 문구만(없으면 '') · 내보내기·업로드는 이걸 _msgs 한 줄에 합친다(토스트 칸이 하나라 따로 띄우면 앞 알림을 덮는다) */
export function figmaReflectText(roots) { const n = _reflectCount(roots); return n ? `반사 ${n}곳은 피그마로 안 나갑니다(PNG·HTML 엔 나감)` : ''; }

/* IMG-FX-GRAIN-01(현빈 261121) — 그레인(.asset-grain 필름 노이즈)은 Figma JSON 에 안 실린다(조용히 빠졌다 · 261121 실측).
   ⇒ 내보내기·업로드 직전 비차단 알림(certOutputNotice 와 같은 꼴 · showToast). roots = 살필 섹션들(없으면 캔버스 전체). 돌려주는 수 = 그레인 켠 그림 수.
   shortcut: 지금 열린 페이지(라이브 캔버스)만 센다 — 다른 페이지의 그레인까지 세야 하면 pages[].canvas 문자열을 파싱해 센다. */
export function figmaGrainNotice(roots) {
  const list = roots && roots.length ? roots : [document.getElementById('canvas')];
  let n = 0;
  for (const r of list) r?.querySelectorAll?.('.asset-block > .asset-grain').forEach((g) => { if ((parseInt(g.dataset.grainIntensity, 10) || 0) > 0) n++; });
  if (n) window.showToast?.(figmaGrainText(list));
  return n;
}
/** r2 ④ — 그레인 문구만(없으면 '') · 두 길 _msgs 한 줄에 같은 순서로(빠진 그림 · 그레인 · 반사 · 반전) */
export function figmaGrainText(roots) {
  const list = roots && roots.length ? roots : [document.getElementById('canvas')];
  let n = 0;
  for (const r of list) r?.querySelectorAll?.('.asset-block > .asset-grain').forEach((g) => { if ((parseInt(g.dataset.grainIntensity, 10) || 0) > 0) n++; });
  return n ? `그레인 ${n}곳은 피그마로 안 나갑니다(PNG·HTML 엔 나감)` : '';
}

/* QA2 ④(지디 261120 ⓑ) — 반전(data-flip-h/v · js/block-flip.js)은 Figma JSON 에 «안 실린다»(필드+플러그인 = 별건 티켓 ⓐ).
   반전 든 블럭이 «있을 때만» 알림 문구 · 없으면 ''(알림 없음). roots = 내보내는 섹션들(문자열 판 DOM 이든 라이브든). */
function flipNotExportedText(roots) {
  let n = 0;
  for (const r of roots || []) n += r?.querySelectorAll?.('[data-flip-h="1"], [data-flip-v="1"]').length || 0;
  return n ? `반전(좌우·상하)은 Figma 로 안 나갑니다 — 반전 블럭 ${n}개는 원래 방향으로 들어갑니다` : '';
}

async function exportFigmaJSON() {
  /* ★E157 공용 대기(whenGridRatiosSettled · grid-block.js) — 칸 배경 비율이 서고 그 그리드가 다시 그려진 «뒤»에 찍는다(틀린 행 높이가 산출물로 굳지 않게).
     반환 none(기다릴 것 없음) / settled / cap(상한 — 함수가 수·주소를 찍음). ⛔그 결과로 막지 않는다 — 찍기는 그대로 간다. */
  await window.whenGridRatiosSettled?.();
  // 현재 페이지를 pages 배열에 반영
  window.flushCurrentPage();

  /* ★281행(LEGACY-EXPORTFIGMAJSON-NO-SLIDE-01) — 파일 저장도 업로드(figma-publish.js)와 «같은 해석기»를 쓴다.
     옛 자체 해석기(text/asset/gap 만 · {source:'sangpe-wizard', pages})는 슬라이드·그리드·프레임 등을 통째 빠뜨렸다(UI 부름 0 · 콘솔 도구만). */
  const { json: output, unresolvedAssets } = await buildFigmaExportJSONInlined(null, null);

  /* QA2 ④ 반전 안내 — 실제로 내보낸 섹션만 센다(숨은 A/B 시안 · 유령 제외 · 술어 = js/variation-visibility.js) */
  const parser = new DOMParser();
  const _flipRoots = [];
  state.pages.forEach((pg) => parser.parseFromString(`<div id="canvas">${pg.canvas || ''}</div>`, 'text/html')
    .querySelectorAll(`#canvas > .section-block:not([data-ghost])${NOT_HIDDEN_VARIATION}`).forEach((sec) => _flipRoots.push(sec)));

  const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'sangpe_export.json';
  a.click();
  URL.revokeObjectURL(a.href);
  /* #11 — 내보내기 공용 «못 실은 그림» 문구 · QA2 ④ 반전 안내(반전 블럭 있을 때만) — 토스트 칸이 하나라 한 줄로 합친다(뒤 것이 앞 것을 덮지 않게) */
  const _msgs = [unresolvedAssets ? window.missingImageText?.(unresolvedAssets) : '', figmaGrainText(_flipRoots), figmaReflectText(_flipRoots), flipNotExportedText(_flipRoots)].filter(Boolean);   // r1 ③ 반사 = 같은 한 줄(반전 문구 앞 · panel-redesign-1 R20 꼴 지킴)
  if (_msgs.length) window.showToast?.(_msgs.join(' · '));
}


function getTextWithLineBreaks(el) {
  if (!el) return '';
  function extract(node) {
    if (node.nodeType === 3) return node.textContent;   // 텍스트 노드
    if (node.nodeName === 'BR') return '\n';
    const isBlock = node.nodeName === 'DIV' || node.nodeName === 'P';
    const inner = Array.from(node.childNodes).map(extract).join('');
    if (isBlock && node.previousSibling) return '\n' + inner;
    return inner;
  }
  return extract(el).trim();
}

function buildFigmaExportJSON(selectedIds, nodeMap) {
  /* FIGMA-ASSET-CLIP-OFF-AND-CROP-MISMATCH-01 r4(지디 261117 실앱) — 아래 순회는 라이브 캔버스가 아니라 «저장 문자열»(page.canvas)을 읽는다.
     지금 페이지를 먼저 굳히지 않으면 마지막 저장 뒤의 편집(예: 「내용 자르기」 끔)이 빠진다. 업로드(figma-publish)는 이미 부르고 있었지만
     직접 부르는 자리(콘솔·MCP)는 빠졌다 ⇒ 빌더가 스스로 굳힌다(두 번 불러도 같은 값). */
  window.flushCurrentPage?.();
  /* SLIDE-CELL-AS-FRAME-01 커밋 4 — 프레임 칸 슬라이드는 칸마다 «기존 프레임 내보내기»(_section 안 _frameBlock · 자식 재귀)를 탄다.
     _frameBlock 은 섹션마다 psEx 를 품은 안쪽 함수라 _block(슬라이드 갈래)이 직접 못 부른다 ⇒ _section 이 들어올 때 이 자리에 걸어 둔다(블럭은 늘 _section → _row → _block 으로 온다). */
  let _frameBlockOfSection = null;
  // sangpe_to_figma.mjs 가 기대하는 포맷으로 빌드
  // sections[].blocks[] — gap / text / image / { columns:[{width,blocks}] }

  // CSS 클래스 기본값 (editor.css 기준) · 색 = css/editor-base.css :root --preset-<종류>-color 와 같은 값(217 — 옛: 전부 #111111)
  const TEXT_DEFAULTS = {
    'tb-h1':      { fontSize: 104, fontWeight: 700, color: '#111111', lineHeight: 1.1,  letterSpacing: -2.08 },
    'tb-h2':      { fontSize: 72,  fontWeight: 600, color: '#1a1a1a', lineHeight: 1.15, letterSpacing: 0 },
    'tb-h3':      { fontSize: 52,  fontWeight: 600, color: '#333333', lineHeight: 1.2,  letterSpacing: 0 },
    'tb-body':    { fontSize: 36,  fontWeight: 400, color: '#555555', lineHeight: 1.6,  letterSpacing: 0 },
    'tb-caption': { fontSize: 26,  fontWeight: 400, color: '#999999', lineHeight: 1.6,  letterSpacing: 0.26 },
    'tb-label':   { fontSize: 26,  fontWeight: 700, color: '#ffffff', lineHeight: 1.4,  letterSpacing: 1.56 },
  };

  function _getTextStyle(inner, el) {
    const cls = [...inner.classList].find(c => TEXT_DEFAULTS[c]) || 'tb-body';
    const def = TEXT_DEFAULTS[cls] || TEXT_DEFAULTS['tb-body'];

    // 인라인 스타일 우선, 없으면 첫 번째 자식 div의 font-size, 없으면 CSS 기본값
    const firstChildFs = (() => {
      const fc = inner.querySelector('div[style*="font-size"]');
      return fc ? parseFloat(fc.style.fontSize) : NaN;
    })();
    const fontSize   = parseFloat(inner.style.fontSize)   || firstChildFs || def.fontSize;
    const fontWeight = parseInt(inner.style.fontWeight)   || def.fontWeight;
    const lsRaw      = parseFloat(inner.style.letterSpacing);
    const letterSpacing = isNaN(lsRaw) ? def.letterSpacing : lsRaw;

    // color: inline → computed (live DOM) → 기본값
    let color = inner.style.color;
    if (!color) {
      try { color = window.getComputedStyle(inner).color; } catch {}
    }
    /* 217 — 순회는 «저장 문자열»(DOMParser 문서)이라 computed 가 비어 표로 떨어졌다(h2 화면 #1a1a1a → Figma #111111)
       ⇒ 그 글의 프리셋 변수 = 섹션 인라인(_section 의 --preset-label-* 선례) → 라이브 :root → 표 · 변수 이름 = 클래스 tb-<종류> 의 <종류> */
    if (!color || color.startsWith('var(')) {
      const _pv = `--preset-${cls.slice(3)}-color`;
      color = inner.closest?.('.section-block')?.style.getPropertyValue(_pv).trim()
        || (() => { try { return getComputedStyle(document.documentElement).getPropertyValue(_pv).trim(); } catch { return ''; } })()
        || def.color;
    }

    // lineHeight
    let lineHeight = def.lineHeight;
    if (inner.style.lineHeight) {
      const lh = parseFloat(inner.style.lineHeight);
      if (!isNaN(lh)) lineHeight = lh > 10 ? lh / fontSize : lh;
    }

    const textAlign = el.style.textAlign || inner.style.textAlign || 'left';

    // fontFamily: 인라인 우선, 없으면 CSS 기본값
    let fontFamily = inner.style.fontFamily;
    if (!fontFamily) {
      try { fontFamily = window.getComputedStyle(inner).fontFamily; } catch {}
    }
    fontFamily = (fontFamily || 'Noto Sans KR').replace(/["']/g, '').split(',')[0].trim();

    // text-effect(tfx-neon 등) 글로우 — Figma는 text-shadow 미지원 → live computed text-shadow를 캡처해 sangpe가 DROP_SHADOW로 적용(회차12 chart "92,000대" 크림글로우 fix)
    let textShadow = '';
    try {
      const _li = (el.id && document.getElementById(el.id)?.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label')) || inner;
      // 0919r3 textshadow: 그라데이션 글자는 .tgs 가 computed text-shadow 를 none 으로 가리고 drop-shadow 로 그린다
      //   → 원본 목록(--tgs-src)을 보낸다(안 그러면 Figma 에서 그림자가 사라진다).
      const ts = window.fxFigmaTextShadow?.(_li) ?? textShadowSource(_li);   /* 오블리크 = Figma 8겹 상한으로 솎은 목록(js/effects-oblique.js) */
      if (ts && ts !== 'none') textShadow = ts;
    } catch {}

    return { fontSize, fontWeight, color, lineHeight, letterSpacing, textAlign, fontFamily, textShadow };
  }

  /* ★A4 블럭 불투명도(지디 261124) — data-opacity(0~100 · 키 없음 = 100) → 노드 opacity(0~1). 키 없으면 아무것도 안 실음(옛 바이트).
     ⛔미리 곱하지 않는다 — 겹친 노드(프레임 > 블럭)는 각자 제 값을 싣고 Figma 가 곱한다. */
  function _opacityOf(el) {
    const raw = el?.dataset?.opacity;
    const n = Number(raw);
    return raw == null || raw === '' || !Number.isFinite(n) || n >= 100 ? null : Math.max(0, n) / 100;
  }
  /* FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 — 도형·에셋·벡터(·떠 있는 프레임은 _frameBlock) 그림자 → effects 한 칸. 갈래가 많아 «감싸개 한 곳»에서 붙인다(갈래마다 ⛔). */
  function _block(el, ps) {
    const out = _blockRaw(el, ps);
    const op = _opacityOf(el);
    if (out && op != null) out.opacity = op;
    return typeof window !== 'undefined' && window._withFx ? window._withFx(el, out) : out;   // FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 — 그림자 effects(있을 때만 칸 · window 다리 = 이 함수만 잘라 쓰는 유닛도 그대로)
  }
  function _blockRaw(el, ps) {
    if (el.classList.contains('gap-block')) {
      return { type: 'gap', height: parseFloat(el.style.height) || 50 };
    }
    // liner-block(곡선텍스트 SVG)은 text-block 클래스도 갖지만 tb-inner가 없어
    // 여기서 null 드롭됐었음 → liner-block 핸들러(아래)로 흘려보낸다.
    // ★그리고 그 «같은 병»이 speech-bubble-block 에도 있었다 (2026-09-09 실측):
    //   class="text-block speech-bubble-block" 인데 안쪽이 .tb-bubble/.tb-sender-name 이라
    //   tb-* 명부에 안 걸려 `return null` 로 «조용히» 통째로 사라졌다.
    //   ⇒ 「tb-* 가 있을 때만 텍스트로 다룬다」를 «조건»으로 올린다. 없으면 아래 갈래들을
    //     지나 GENERIC 폴백이 받는다(높이·배경·내부 텍스트/아이콘 보존). ⛔드롭보다 낫다.
    //     명부(tb-*)를 늘려 막지 않는 이유가 그거다 — 다음 변종에서 또 샌다.
    if (el.classList.contains('text-block') && !el.classList.contains('liner-block')
        && el.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label')) {
      const inner = el.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label');
      const padX = ps?.padX || 0;
      const variant = inner.classList.contains('tb-h1') ? 'heading'
        : inner.classList.contains('tb-h2') ? 'subheading'
        : inner.classList.contains('tb-h3') ? 'subheading3'
        : inner.classList.contains('tb-body') ? 'body'
        : inner.classList.contains('tb-caption') ? 'caption' : 'label';
      const style = _getTextStyle(inner, el);

      // label: 개별 라벨의 라이브 computed-style(bg/색)을 우선 — 전역 ps.labelBg/labelColor 하드코딩은 흰bg/검은글자 라벨을 뒤집음(회차12 tja5ovp).
      // 라이브 못 찾으면(클론DOM·var() 미해석) ps 폴백.
      const _liveLabel = (variant === 'label' && el.id) ? (document.getElementById(el.id)?.querySelector('.tb-label') || null) : null;
      const _liveLabelBg = _liveLabel ? getComputedStyle(_liveLabel).backgroundColor : '';
      const _liveLabelColor = _liveLabel ? getComputedStyle(_liveLabel).color : '';
      const _labelBgOpaque = _liveLabelBg && _liveLabelBg !== 'transparent' && !/rgba\([^)]*,\s*0\s*\)/.test(_liveLabelBg);
      const textColor = variant === 'label'
        ? (_liveLabelColor || ps?.labelColor || '#ffffff')
        : style.color;

      const block = {
        type: 'text',
        variant, ..._fh(el),   // 217 — 글자 칠 숨김(F7 꼴)
        id: el.id || ('tb_' + Math.random().toString(36).slice(2,8)),
        content: getTextWithLineBreaks(inner),
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 0),  // 라이브 DOM 실측 높이
        // 라이브 DOM 실측 폭 — sangpe wrap폭 정확도용(padding 폴백 72가 실제 인셋과 다를 때 텍스트 잘림 방지, 회차12 u2o2f04). 시각폭/프레임은 불변.
        liveWidth: Math.round((el.id && document.getElementById(el.id)?.offsetWidth) || el.offsetWidth || 0),
        style: {
          fontSize:      style.fontSize,
          fontWeight:    style.fontWeight,
          fontFamily:    style.fontFamily,
          color:         textColor,
          textAlign:     style.textAlign,
          lineHeight:    style.lineHeight,
          letterSpacing: style.letterSpacing,
          textShadow:    style.textShadow || '',
        },
        padding: {
          top:    parseFloat(el.style.paddingTop)    || 0,
          right:  gridNumOr(parseFloat(el.style.paddingRight), padX),
          bottom: parseFloat(el.style.paddingBottom) || 0,
          left:   gridNumOr(parseFloat(el.style.paddingLeft), padX),
        },
      };

      // 0918r2 textgrad: 글자 그라데이션 — style.fill 에 모델을 싣는다(sangpe_to_figma 가 set_gradient 로 칠함).
      //   style.color 는 첫 스탑 단색 그대로 둔다(하위 호환 · 그라데이션 실패 시 폴백).
      //   ★인라인 color 는 «마지막 단색» 저장소라 폴백 style.color 는 첫 스탑으로 덮는다(캔버스에 보이는 색에 가깝게).
      //   ★칠하는 글자 효과(메탈릭 등)가 걸려 있으면 캔버스에선 효과가 이긴다 → 그라데이션을 싣지 않는다(캔버스=Figma).
      if (variant !== 'label' && !hasPaintingTextEffect(inner)) {
        const _tg = getTextGradient(inner);
        if (_tg) {
          block.style.fill = { kind: 'gradient', type: _tg.type, angle: _tg.angle, stops: _tg.stops };
          /* 0.9.14 11 TEXT-GRAD-FIGMA-PAINT-SPAN-01 — 앱 칠 구간(text-block-color.js syncTextGradGeometry: background-size w px · position 정렬 %)이
             내용폭보다 좁을 때만 span = { w, at } (렌더러 gradient-paint.mjs 가 구간으로 맞춘다) · 꽉 참·옛 저장본(기하 없음) = 키 없음(옛 바이트).
             내용폭은 살아있는 DOM 에서(이 el 은 떼어진 사본 — 계산값 없음 · 라벨 :525 선례). */
          const _sw = parseFloat(inner.style.backgroundSize);
          const _li = el.id ? document.getElementById(el.id)?.querySelector('.tb-h1, .tb-h2, .tb-body, .tb-caption, .tb-label') : null;
          let _cw = 0;
          if (_li) { const _c = getComputedStyle(_li); _cw = _li.clientWidth - (parseFloat(_c.paddingLeft) || 0) - (parseFloat(_c.paddingRight) || 0); }
          if (_sw > 0 && _cw > 0 && _sw < _cw - 0.5) block.style.fill.span = { w: Math.round(_sw * 10) / 10, at: Math.max(0, Math.min(1, (parseFloat(inner.style.backgroundPosition) || 0) / 100)) };
          const _fh = [..._tg.stops].sort((a, b) => a.offset - b.offset)[0]?.color || '';
          const _m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(_fh);
          if (_m) block.style.color = `rgb(${parseInt(_m[1], 16)}, ${parseInt(_m[2], 16)}, ${parseInt(_m[3], 16)})`;
        }
      }

      // label: 배경 박스 정보 추가
      if (variant === 'label') {
        // 개별 라벨의 inline borderRadius 우선, 없으면 프리셋 fallback
        const inlineRadius = parseFloat(inner.style.borderRadius);
        // 라이브 tb-label의 실제 computed 패딩 우선(프리셋마다 다름 — 하드코딩 36/11은 알약형 27 패딩을 못 맞춰 박스가 짧아짐, 회차12 thhvp4d)
        const _lcs = _liveLabel ? getComputedStyle(_liveLabel) : null;
        const _padH = _lcs ? Math.round(parseFloat(_lcs.paddingLeft)) : NaN;
        const _padV = _lcs ? Math.round(parseFloat(_lcs.paddingTop))  : NaN;
        block.labelBox = {
          bg:       _labelBgOpaque ? _liveLabelBg : (ps?.labelBg || '#111111'),
          radius:   !isNaN(inlineRadius) ? inlineRadius : (ps?.labelRadius || 8),
          paddingH: !isNaN(_padH) ? _padH : 36,
          paddingV: !isNaN(_padV) ? _padV : 11,
          ...(globalThis.cornerRadii?.readStyleCorners(inner) ? { corners: globalThis.cornerRadii?.readStyleCorners(inner) } : {}),   // 모서리 따로(7-3) — 넷이 다를 때만
        };
      }

      return block;
    }
    if (el.classList.contains('label-group-block')) {
      const items = [];
      el.querySelectorAll('.label-item').forEach(item => {
        const span = item.querySelector('.label-item-text');
        items.push({
          text:   span?.textContent.trim() || 'Label',
          bg:     item.dataset.bg    || '#111111',
          color:  item.dataset.color || '#ffffff',
          radius: parseInt(item.dataset.radius) || 40, ...(globalThis.cornerRadii?.readCorners(item.dataset, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(item.dataset, 'radius', item.dataset.radius) } : {}),   /* 모서리 따로(7-3) */
        });
      });
      const gap   = parseInt(el.style.gap) || 10;
      const jc    = el.style.justifyContent || 'flex-start';
      const align = jc === 'center' ? 'center' : jc === 'flex-end' ? 'right' : 'left';
      const rowGap = parseInt(el.style.rowGap) || gap;
      return {
        type:   'label-group',
        id:     el.id || ('lg_' + Math.random().toString(36).slice(2, 8)),
        items,
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 0),
        style:  { gap, rowGap, align, paddingX: gridNumOr(parseInt(el.style.paddingLeft), 20) }   /* ★197 — 둔 0 은 0(T7 «읽기 전부» 자가 찾은 일곱째 자리) */,
      };
    }
    if (el.classList.contains('asset-block')) {
      // dataset.size 우선, 없으면 실제 렌더 폭/섹션폭으로 산출(중앙정렬 가정) — 풀블리드 오인 방지.
      // ⚠️ offsetWidth는 detached/레이아웃前엔 0 → 인라인 style.width로 폴백(클론DOM·리로드직후 안전).
      let sizePct = parseInt(el.dataset.size);
      if (!sizePct) {
        const secEl = el.closest('.section-block');
        const renderedW = el.offsetWidth || parseFloat(el.style.width) || 0;
        const secW = (secEl && secEl.offsetWidth) || parseFloat(secEl && secEl.style.width) || 860;
        sizePct = (renderedW > 0 && secW > 0)
          ? Math.max(1, Math.min(100, Math.round(renderedW / secW * 100)))
          : 100;
      }
      // (가) 설계: effective usePadx — dataset 명시값 우선, 미설정이면 글로벌 디폴트
      const usePadx   = typeof window.getEffectiveUsePadx === 'function'
        ? window.getEffectiveUsePadx(el)
        : (el.dataset.usePadx === 'true' ? true : (el.dataset.usePadx === 'false' ? false : true));
      const padX      = usePadx ? 0 : (ps?.padX || 0); // 패딩 제외 ON → full width (padX=0)
      const overlayOn = el.dataset.overlay === 'true';
      const ovEl      = el.querySelector('.asset-overlay');
      const overlayText    = overlayOn ? (ovEl?.innerText || '') : '';
      const overlayColor   = overlayOn ? (ovEl?.style.color || '#ffffff') : '';
      const overlayBg      = overlayOn ? parseFloat(ovEl?.dataset.ovOpacity ?? '0.35') : 0;
      const _assetOut = {
        type: 'image',
        id: el.id || ('ab_' + Math.random().toString(36).slice(2, 8)),
        height: parseFloat(el.style.height) || 780,
        sizePct,
        padX,
        style: { borderRadius: parseFloat(el.style.borderRadius) || 0, ...(globalThis.cornerRadii?.readStyleCorners(el) ? { corners: globalThis.cornerRadii?.readStyleCorners(el) } : {}) },   // 모서리 따로(7-3) — 넷이 다를 때만
        src: el.dataset.imgSrc || null,
        ...(_halftoneSrc(el) ? { src: _halftoneSrc(el), halftone: true } : {}),   // IMG-FX-HALFTONE-01 — 덮개 = 화면에 보이는 그 상자 그대로 구운 그림(아래 clip·crop 안 씀)
        ...(!_halftoneSrc(el) && _imageDecorBlur(el) ? { decorBlur: _imageDecorBlur(el) } : {}),   // IMG-FX-BLUR-01 흐림 — 원본 + LAYER_BLUR(하프톤 덮개 있으면 안 실음 · 열차 261121)
        overlayOn,
        overlayText,
        overlayColor,
        overlayBg,
        ...(() => {   // ★블러(Redact, 1012t1 C1): 원본 src 를 덮개로 바꾼다 — 원본 바이트가 앱 밖으로 안 나간다
          const redact = _imageRedactField(el);
          return redact ? { src: null, redact } : {};
        })(),
      };
      { const _bd = _strokeBorderOut(el.dataset, parseInt(el.dataset.strokeWidth) || 0, el.dataset.strokeColor || '#000000', 'solid'); if (_bd) _assetOut.border = _bd; }   // 표준 Stroke 4-3 — 에셋 테두리(굵기 0 = 안 실음 = 옛 바이트)
      { const _abg = el.dataset.bgColor;   // F8 ①(시트 81행 · 지디 261125): 배경색 = 빈 칸·투명 PNG 사이로 캔버스에 보인다(D33) · 키 없음·transparent = 안 실음 = 옛 바이트
        if (_abg && _abg !== 'transparent') {
          Object.assign(_assetOut, { bg: _abg }, _fh(el));
          if (/gradient\s*\(/i.test(_abg)) { const g = parseGradient(_abg); if (g && Array.isArray(g.stops) && g.stops.length >= 2) _assetOut.bgGradient = { type: g.type, angle: g.angle, stops: g.stops }; }
        } }
      if (!el.dataset.collab && !_assetOut.halftone) Object.assign(_assetOut, _assetFigmaClipCrop(el));   // FIGMA-ASSET-CLIP-OFF-AND-CROP-MISMATCH-01 — 단일 그림만 clip·crop(묶음은 아래 콜라보 갈래 그대로)
      return el.dataset.collab ? _assetCollabFigmaFrame(el, _assetOut) : _assetOut;   // ★1013t2A2
    }
    if (el.classList.contains('icon-circle-block')) {
      const size    = parseInt(el.dataset.size) || 240;
      const imgSrc  = el.dataset.imgSrc  || null;
      // 빈 원 신호 = .icb-circle가 체커보드(repeating-conic-gradient) & 투명 배경(섹션bg fix와 동일 live computed-style 판정).
      // dataset.bgColor는 빈 원도 기본 placeholder '#e8e8e8'가 박혀 있어 신호로 못 씀(회차12 imac 정정).
      // → live .icb-circle computed-style: 체커보드면 빈 원=bgColor null(투명), 솔리드 색이면 그 색.
      let bgColor = null;
      const _live = el.id ? document.getElementById(el.id) : null;
      const _circ = _live ? _live.querySelector('.icb-circle') : null;
      if (_circ) {
        const _cs = getComputedStyle(_circ);
        const _checker = /repeating-conic-gradient/.test(_cs.backgroundImage || '');
        const _bg = _cs.backgroundColor || '';
        const _opaque = _bg && _bg !== 'transparent' && !/rgba\([^)]*,\s*0\s*\)/.test(_bg);
        if (!_checker && _opaque) bgColor = _bg;   // 사용자가 색 지정한 원만 그 색
      } else {
        // live 못 찾으면(클론DOM) dataset 폴백 — 단 기본 placeholder '#e8e8e8'는 빈 원이므로 null
        const _ds = el.dataset.bgColor;
        bgColor = (_ds && _ds !== '#e8e8e8') ? _ds : null;
      }
      if (_fh(el).fillHidden) { const _hc = el.dataset.bgColor; if (_hc && _hc !== '#e8e8e8' && _hc !== 'transparent') bgColor = _hc; }   // F7 숨김 — 계산 style 은 숨김 규칙에 투명이라 null(→ 렌더러 빈 원 체커)이 됐다 · 원래 색 + fillHidden 으로 보내 Figma 칠 눈만 끔
      const _circleOut = {
        type:    'circle', ..._fh(el),
        id:      el.id || ('icb_' + Math.random().toString(36).slice(2, 8)),
        size,
        bgColor,
        src:     imgSrc,
      };
      /* Q11(현빈 261112) — 「내용 자르기」 끔이면 clip:false 를 싣는다(켬 = 키 없음 = 옛 바이트). ⚠️figma-renderer circle 분기는 아직 «안 읽는다»
         (원 = 둥근 프레임의 이미지 채움이라 밖으로 보일 자리가 없다 — G17 border 와 같은 처지 · 받는 쪽 미구현). */
      if (window.clipsContent?.(el) === false) _circleOut.clip = false;
      /* ★G14 — «원 안» 자식(.icb-circle > .icb-children)이 있으면 원 + 자식을 «자유 프레임» 하나로 싸서 낸다.
         렌더러(figma-renderer) 무변경 — frame(free) 분기는 이미 있다(좁으면 가운데 · 자식은 x,y 절대). 원은 그 프레임의 (0,0)·폭 size.
         자식 좌표는 «살아 있는 문서»에서 잰다(G19 _gridKidBlocks 와 같은 수법 · 배율은 화면폭/레이아웃폭으로 나눈다).
         ⛔자식 0개면 옛 출력 그대로(type:'circle' 하나 — tests/dom/icb-children K12b).
         ⚠️배경색 형식(computed rgb() 문자열 → 렌더러 hexToRgb)은 손대지 않는다 — E49, 범위 밖(지디 2026-10-04).
         ⚠️피그마 프레임은 «네모»로 자른다 — 원 밖·네모 안으로 넘친 글자는 피그마에선 보인다(캔버스는 원으로 자른다). 미측정. */
      const _kbox = el.querySelector(':scope > .icb-circle > .icb-children');
      const _kidEls = _kbox ? [..._kbox.children].filter(k => !k.classList.contains('drop-indicator')) : [];
      if (_kidEls.length) {
        const children = [{ x: 0, y: 0, w: size, block: _circleOut }];
        const cr = _circ ? _circ.getBoundingClientRect() : null;
        const z = (_circ && _circ.offsetWidth) ? ((cr.width / _circ.offsetWidth) || 1) : 1;
        _kidEls.forEach(kid => {
          const blocks = _flowKidBlocks(kid, ps);
          if (!blocks.length) return;
          const lk = kid.id ? document.getElementById(kid.id) : null;
          const kr = lk ? lk.getBoundingClientRect() : null;
          const x = (cr && kr) ? Math.round((kr.left - cr.left) / z) : 0;
          const y = (cr && kr) ? Math.round((kr.top - cr.top) / z) : 0;
          const w = lk ? (lk.offsetWidth || size) : size;
          blocks.forEach(b => children.push({ x, y, w, block: b }));
        });
        return { type: 'frame', id: (el.id || _circleOut.id) + '__kids', width: size, height: size, bg: '', radius: 0, free: true, children };
      }
      return _circleOut;
    }
    if (el.classList.contains('table-block')) {
      const table   = el.querySelector('.tb-table');
      const trEls    = table ? [...table.querySelectorAll('tr')] : [];
      const _rgbToHex = (rgb) => {
        const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(rgb || '');
        if (!m) return null;
        const _h = n => Math.round(parseFloat(n)).toString(16).padStart(2, '0');
        return '#' + _h(m[1]) + _h(m[2]) + _h(m[3]);
      };
      // 라이브 DOM 테이블(computed-style용) — el은 detached라 getComputedStyle 빈값(회차12 table fix)
      const _liveTbl = (el.id && document.getElementById(el.id)?.querySelector('.tb-table')) || table;
      const _liveTrs = _liveTbl ? [..._liveTbl.querySelectorAll('tr')] : [];
      // #5-b: 논리 그리드 «평면화 복원» — rowspan/colspan을 풀어 모든 행의 열수를 논리 colCount로 정합.
      //   앵커 셀에 내용, 가려진(spanned) 위치는 빈 셀로 채워 «열 밀림 0».
      //   병합 없는 표는 각 셀이 물리 위치=논리 위치 → 기존과 동일 결과(회귀 0).
      const _grid = window.cellSpanGrid.build(trEls);   // S1 — 칸 셈 한 벌(js/cell-span-grid.js)
      let colCount = window.cellSpanGrid.colCount(_grid);
      if (!colCount) colCount = trEls.length ? Math.max(...trEls.map(tr => tr.querySelectorAll('th,td').length)) : 2;
      const rows = trEls.map((tr, ri) => {
        const cells = [];
        for (let c = 0; c < colCount; c++) {
          const slot = _grid[ri] && _grid[ri][c];
          if (slot && slot.isAnchor) {
            const cCell = slot.cell;
            const lc = _liveTrs[ri] ? [..._liveTrs[ri].querySelectorAll('th,td')][slot.phys] : null;
            let cs; try { cs = lc ? window.getComputedStyle(lc) : null; } catch { cs = null; }
            const obj = {
              text:     (cCell.innerText || '').trim(),
              align:    (cs && cs.textAlign) || cCell.style.textAlign || el.dataset.cellAlign || 'center',
              color:    (cs && _rgbToHex(cs.color)) || null,
              weight:   (cs && parseInt(cs.fontWeight)) || null,
              fontSize: (cs && Math.round(parseFloat(cs.fontSize))) || null,
            };
            if (slot.cs > 1) obj.colSpan = slot.cs;   // 메타(빌더가 무시해도 무방)
            /* 0.9.14 ⓑ(QA 261125) — 칸 그림(table-cell-img.js S6): 그림 틀 인라인이 정본 · 없으면 키 없음(옛 바이트) · src 는 data: 또는 goya-asset://(저장하면 외부화된다 → inlineGoyaAssetsInJSON 이 data: 로 바꿈 · ⛔file:// 안 읽음) */
            const _ci = cCell.dataset && cCell.dataset.cellImg === 'true' ? cCell.querySelector(':scope > .tbl-img-cell') : null;   // 표 리뷰 1차 ⑥ — 칸 그림(data-cell-img)만 · 옛 «그림 행» 칸은 키 0(손 안 댄 옛 문서 Figma 출력 무변)
            const _cu = _ci && /url\(["']?((?:data:|goya-asset:\/\/)[^"')]+)["']?\)/.exec(_ci.style.backgroundImage || '');
            if (_cu) {
              const _sz = _ci.style.backgroundSize, _ps = (_ci.style.backgroundPosition || '50% 50%').split(' ').map(v => parseFloat(v));
              obj.img = { src: _cu[1], size: !_sz || _sz === 'cover' ? 100 : (parseFloat(_sz) || 100), pos: [Number.isFinite(_ps[0]) ? _ps[0] : 50, Number.isFinite(_ps[1]) ? _ps[1] : 50], h: parseInt(_ci.style.height) || null };
              if (_ci.classList.contains('tbl-img-round')) obj.img.round = true;
            }
            if (slot.rs > 1) obj.rowSpan = slot.rs;
            cells.push(obj);
          } else {
            // 가려진 위치(spanned) 또는 그리드 밖 → 빈 셀로 채워 열 정합
            cells.push({ text: '', align: el.dataset.cellAlign || 'center', color: null, weight: null, fontSize: null, _spanned: !!slot });
          }
        }
        return {
          header: !!(tr.parentElement && tr.parentElement.tagName === 'THEAD'),
          cells,
        };
      });
      const firstCell = table?.querySelector('td,th');
      let fontSize = 28;
      try { if (firstCell) fontSize = Math.round(parseFloat(window.getComputedStyle(firstCell).fontSize)) || 28; } catch {}
      const realH = Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 0);
      return {
        type:       'table',
        id:         el.id || ('tbl_' + Math.random().toString(36).slice(2, 8)),
        rows,
        colCount,
        rowCount:   rows.length,
        showHeader: el.dataset.showHeader !== 'false',
        showVLines: (el.dataset.showVLines == null ? el.dataset.style !== 'colored' : el.dataset.showVLines !== 'false'),   // 378 ⓐ 안 선 — colored + 키 없음 = 끔(prop-table _tblEdgeOn 과 같은 뜻)
        ...((on) => ((on('showOuterX') || on('showOuterY')) ? { outer: { x: on('showOuterX') || (el.dataset.style === 'colored' && el.dataset.tblEdgesV !== '2' && el.dataset.showVLines === 'true'),   /* 378 표지(지디 판 (나)) — 표지 없는 옛 colored 표는 세로선 켬이면 칸 border 로 바깥 좌우가 보임(css 옛 그림) → Figma 도 켬 */ y: on('showOuterY'), width: parseInt(el.dataset.outerWidth) || 1 } } : {}))((k) => (el.dataset[k] == null ? el.dataset.style !== 'colored' : el.dataset[k] !== 'false')),   // 표준 Stroke 4-3 — 표 바깥 변(edge-select left/right · top/bottom) · 둘 다 끔이면 안 실음 · 378 ⓒ·outer-y ⓐ: colored + 키 없음 = 끔(prop-table _tblEdgeOn 과 같은 뜻)
        showHLines: (el.dataset.showHLines == null ? el.dataset.style !== 'colored' : el.dataset.showHLines !== 'false'),   // 378 ⓐ 안 선 — 같은 뜻
        lineColor:  el.dataset.lineColor  || '#cccccc',
        headerBg:   el.dataset.headerBg   || '#f0f0f0',
        textColor:  el.dataset.textColor  || '#222222',
        cellAlign:  el.dataset.cellAlign  || 'center',
        fontSize,
        rowH:       parseInt(el.dataset.rowH) || 0,
        height:     realH || (rows.length * (fontSize + 28) + 24),
        /* 0.9.14 ⓑ — 새 키는 «쓴 표»에만(없으면 옛 바이트 · S0 골든 무변): 열/행 간격 · 세로 정렬(T1 7단계) · 표 폭(T2 H5 dataset.tableW) */
        ...(parseInt(el.dataset.colGap) > 0 ? { colGap: parseInt(el.dataset.colGap) } : {}),
        ...(parseInt(el.dataset.rowGap) > 0 ? { rowGap: parseInt(el.dataset.rowGap) } : {}),
        ...(el.dataset.cellVAlign ? { cellVAlign: el.dataset.cellVAlign } : {}),
        ...(parseInt(el.dataset.tableW) > 0 ? { tableW: parseInt(el.dataset.tableW) } : {}),
      };
    }
    if (el.classList.contains('canvas-block') && (el.dataset.cardMode || '') !== 'simple' && el.dataset.layers) {
      /* 86행 FIGMA-CANVAS-LAYERS-CONTENT-NOT-EXPORTED-01(+81행 ② 칸마다 배경) — 레이어 모드 = 칸 그리드(gridRows×gridCols · 칸 사이 cardGap · 칸마다 배경·둥글기)
         × 칸마다 되풀이되는 레이어(도형·글·그림 · 디자인 좌표). 예전엔 card-grid(cards 0)로 나가 배경·내용 모두 Figma 에 0.
         꼴 = MCP add_canvas_block 레이어 꼴 그대로(알려진 칸만) · 그림 src(goya-asset://)는 buildFigmaExportJSONInlined 후처리가 data URI 로 · 심플 모드는 아래 card-grid 그대로(바이트 무변) */
      let layers = [];
      try { layers = JSON.parse(el.dataset.layers || '[]'); } catch {}
      const LK = ['type', 'x', 'y', 'w', 'h', 'color', 'radius', 'src', 'content', 'fontSize', 'fontWeight', 'align'];
      layers = (Array.isArray(layers) ? layers : []).filter((l) => l && ['shape', 'text', 'image'].includes(l.type))
        .map((l) => Object.fromEntries(LK.filter((k) => l[k] !== undefined && l[k] !== null && l[k] !== '').map((k) => [k, l[k]])));
      const _lv = (el.id && document.getElementById(el.id)) || el;
      const _in = _lv.querySelector('.cvb-inner');
      const _sm = /scale\(([\d.]+)\)/.exec((_in && _in.style.transform) || '');
      const bg = el.dataset.bg || '';
      const grid = { cols: parseInt(el.dataset.gridCols) || 1, rows: parseInt(el.dataset.gridRows) || 1, gap: parseInt(el.dataset.cardGap ?? '12'),
        cellW: parseInt(el.dataset.canvasW) || 360, cellH: parseInt(el.dataset.canvasH) || 400, radius: parseInt(el.dataset.radius) || 0, padX: parseInt(el.dataset.padX ?? '0') || 0,
        ...(bg && bg !== 'transparent' ? { bg } : {}), ...(el.dataset.fillHidden === '1' && bg && bg !== 'transparent' ? { bgHidden: true } : {}) };
      if (grid.bg && /gradient\s*\(/i.test(grid.bg)) { const g = parseGradient(grid.bg); if (g && Array.isArray(g.stops) && g.stops.length >= 2) grid.bgGradient = { type: g.type, angle: g.angle, stops: g.stops }; }
      return { type: 'canvas-layers', id: el.id || ('cvb_' + Math.random().toString(36).slice(2, 8)), layers, grid,
        scale: _sm ? parseFloat(_sm[1]) : 1, width: Math.round(_lv.offsetWidth || 0), height: Math.round(_lv.offsetHeight || 0) };
    }
    if (el.classList.contains('canvas-block')) {
      let cards = [];
      try { cards = JSON.parse(el.dataset.cards || '[]'); } catch {}
      // cvb-inner는 캔버스 디자인공간을 섹션공간으로 scale 축소 → 폰트크기에 곱해야 실제 렌더와 일치.
      const cvbInner = el.querySelector('.cvb-inner');
      const sm = /scale\(([\d.]+)\)/.exec(cvbInner && cvbInner.style.transform || '');
      const cvbScale = sm ? parseFloat(sm[1]) : 1;
      return {
        type:      'card-grid',
        id:        el.id || ('cvb_' + Math.random().toString(36).slice(2, 8)),
        cards,
        gridCols:  parseInt(el.dataset.gridCols)  || 2,
        gridRows:  parseInt(el.dataset.gridRows)  || 1,
        cardGap:   parseInt(el.dataset.cardGap)   || 10,
        canvasW:   parseInt(el.dataset.canvasW)   || 440,
        canvasH:   parseInt(el.dataset.canvasH)   || 400,
        radius:    parseInt(el.dataset.radius)    || 16, ...(globalThis.cornerRadii?.readCorners(el.dataset, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(el.dataset, 'radius', el.dataset.radius) } : {}),   /* 모서리 따로(7-3) */
        imgRatio:  parseInt(el.dataset.imgRatio)  || 75,
        cardMode:  el.dataset.cardMode || 'simple', ...((el.dataset.cardMode || 'simple') === 'simple' ? _fh(el) : {}),   // F7 — 숨김 키는 카드 하나(레이어 모드 배경과 같은 키) · Figma 로 가는 칠은 심플 글 배경뿐이라 심플일 때만
        textBg:    el.dataset.textBg   || '#cccccc',
        labelPos:      el.dataset.labelPos || 'below',
        overlayHeight: parseInt(el.dataset.overlayHeight) || 180,
        overlayWidth:  parseInt(el.dataset.overlayWidth)  || 100,
        gradientBg:    (el.dataset.textBg && el.dataset.textBg.includes('gradient')) ? el.dataset.textBg : '',
        imgShape:      el.dataset.imgShape || 'rect',
        titleSize: Math.round((parseInt(el.dataset.titleSize) || 32) * cvbScale),
        descSize:  Math.round((parseInt(el.dataset.descSize)  || 20) * cvbScale),
        titleColor: el.dataset.titleColor || '',
        descColor:  el.dataset.descColor  || '',
        iconColor:  el.dataset.iconColor  || '',
        textAlign: el.dataset.textAlign || 'center',
        padX:      ps?.padX || 0,
        height:    Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 400),
      };
    }
    if (el.classList.contains('chat-block')) {
      let messages = [];
      try { messages = JSON.parse(el.dataset.messages || '[]'); } catch {}
      // 버블 색은 dataset 기본값(우=파랑 #1888fe)이 goditor 실제(회색)와 어긋남 → live .chb-bubble computed-style을 우선 읽음(회차12 p6bwvy9).
      const _liveChat = el.id ? document.getElementById(el.id) : null;
      const _bubbles = _liveChat ? [..._liveChat.querySelectorAll('.chb-bubble')] : [];
      const _rows = _liveChat ? [..._liveChat.querySelectorAll('.chb-msg')] : [];
      const _topPad = _rows.length ? Math.round(_rows[0].offsetTop) : 0;
      const _gap = (_rows.length >= 2 && _bubbles.length >= 1)
        ? Math.max(0, Math.round((_rows[1].offsetTop - _rows[0].offsetTop) - _bubbles[0].offsetHeight))
        : 46;
      // 버블은 messages 순서대로 렌더 → 첫 좌/우 메시지 인덱스의 버블을 집음(가장 견고).
      const _idxL = messages.findIndex(m => m.align !== 'right');
      const _idxR = messages.findIndex(m => m.align === 'right');
      const _lb = _idxL >= 0 ? _bubbles[_idxL] : _bubbles[0];
      const _rb = _idxR >= 0 ? _bubbles[_idxR] : null;
      const _bg = (n, fb) => { if (!n) return fb; const c = getComputedStyle(n).backgroundColor; return (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\s*\)/.test(c)) ? c : fb; };
      const _fg = (n, fb) => { if (!n) return fb; const c = getComputedStyle(n).color; return c || fb; };
      return {
        type:       'chat',
        id:         el.id || ('chb_' + Math.random().toString(36).slice(2, 8)),
        /* ★BT2 — 줄 있는 메시지는 «줄 글자 평문»(msg.text 는 이스케이프된 거울이라 &lt; 가 그대로 찍힌다). 줄별 크기·굵기는 E40 과 같은 별건. */
        messages:   messages.map((m, mi) => ({ text: (Array.isArray(m.lines) && m.lines.length && window.lnPlainText) ? window.lnPlainText(m.lines) : (m.text || ''), align: m.align === 'right' ? 'right' : 'left', w: _bubbles[mi] ? Math.round(_bubbles[mi].offsetWidth) : 0, h: _bubbles[mi] ? Math.round(_bubbles[mi].offsetHeight) : 0 })),
        fontSize:   parseInt(el.dataset.fontSize) || 32,
        bgLeft:     _bg(_lb, el.dataset.bgLeft    || '#e5e5ea'),
        bgRight:    _bg(_rb, el.dataset.bgRight   || '#1888fe'),
        colorLeft:  _fg(_lb, el.dataset.colorLeft || '#111111'),
        colorRight: _fg(_rb, el.dataset.colorRight|| '#ffffff'),
        radius:     parseInt(el.dataset.radius)  || 16, ...(globalThis.cornerRadii?.readCorners(el.dataset, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(el.dataset, 'radius', el.dataset.radius) } : {}),   /* 모서리 따로(7-3) */
        gap:        _gap,
        topPad:     _topPad,
        padding:    parseInt(el.dataset.padding) || 16,
        height:     Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 200),
      };
    }
    // ── ICON (icon-block) : SVG 아이콘 ──
    if (el.classList.contains('icon-block')) {
      const size = parseInt(el.dataset.size) || parseFloat(el.style.width) || 48;
      // 아이콘 실제 x(섹션폭 대비 fraction) 캡처 — sangpe 무조건 중앙정렬 버그(회차12 u2o2f04 'A' 왼쪽인데 가운데로 밀림)
      const _live = (el.id && document.getElementById(el.id)) || el;
      const _sec = _live.closest && _live.closest('.section-block');
      let xFrac = null;
      if (_sec) {
        const sr = _sec.getBoundingClientRect(); const z = (sr.width / (_sec.offsetWidth || 1)) || 1;
        const r = _live.getBoundingClientRect();
        xFrac = (r.left - sr.left) / z / (_sec.offsetWidth || 1);
      }
      return {
        type: 'icon', id: el.id || '',
        svg: el.dataset.iconSvg || (el.querySelector('svg')?.outerHTML) || '',
        color: el.dataset.iconColor || '#000000',
        size, rotation: parseInt(el.dataset.rotation) || 0, xFrac,
        height: size,
      };
    }
    // ── DIVIDER (divider-block) : 선 (가로=두께가 높이, 세로=lineLength가 높이) ──
    if (el.classList.contains('divider-block')) {
      const padV = parseInt(el.dataset.padV) || 0;
      const weight = parseInt(el.dataset.lineWeight) || 1;
      const dir = el.dataset.lineDir || 'horizontal';
      const lineLength = parseInt(el.dataset.lineLength) || 100; // 가로=% , 세로=px
      const height = dir === 'vertical' ? (padV * 2 + lineLength) : (padV * 2 + weight);
      /* 0.9.13 277 — 가로 선은 «그려진» 폭·자리(모델 px · offset* 는 캔버스 배율 안 탐)를 싣는다: 앱 = 꽉 참(− padH) 또는 lineWidth px 가운데 · 옛 lineLength(기본 80 박힘)는 가로에 안 씀(drag-utils.js applyDividerStyle). 못 재면(0) 옛 꼴 */
      const live = (el.id && document.getElementById(el.id)) || el;   // 내보내기는 클론을 걷는다 — 잴 땐 살아 있는 블럭(graph 절과 같은 꼴)
      const hr = dir === 'vertical' ? null : live.querySelector('.dvd-line');
      let drawn = {};
      if (hr && hr.offsetWidth > 0) {   // 자리 = 블럭 왼쪽 끝부터(offsetLeft 는 offsetParent 기준이라 화면 상자 차 ÷ 배율)
        const er = live.getBoundingClientRect(), hrr = hr.getBoundingClientRect(), k = live.offsetWidth > 0 ? er.width / live.offsetWidth : 1;
        drawn = { drawnW: hr.offsetWidth, drawnX: Math.round((hrr.left - er.left) / (k || 1)) };
      }
      return {
        type: 'divider', id: el.id || '',
        color: el.dataset.lineColor || '#cccccc',
        weight, lineLength, dir, padV, height, ...drawn,
        /* ★10 DIVIDER(PLAN §⑦-3) — %너비·정렬 키가 있을 때만 싣는다(없으면 옛 바이트 그대로) · 그려진 폭(drawn · 277)이 있으면 렌더러가 그것을 먼저 씀 */
        ...(() => { const p = Number(el.dataset.lineWidthPct); if (!(Number.isFinite(p) && p < 100)) return {};
          const al = el.dataset.lineAlign; return { widthPct: Math.max(5, p), align: al === 'left' || al === 'right' ? al : 'center' }; })(),
      };
    }
    // ── GRAPH (graph-block) : 막대/라인 차트 ──
    if (el.classList.contains('graph-block')) {
      let items = []; try { items = JSON.parse(el.dataset.items || '[]'); } catch {}
      return {
        type: 'graph', id: el.id || '',
        chartType: el.dataset.chartType || 'bar',
        items,
        width: Math.round((el.id && document.getElementById(el.id)?.offsetWidth) || el.offsetWidth || 0),
        height: parseInt(el.dataset.chartHeight) || parseFloat(el.style.height) || 300,
        // GR2·GR3 — 축·격자·꺾은선 토글은 «켜진 것만» 싣는다(꺼진 그래프의 JSON 은 예전과 같다). ⚠️렌더러(sangpe_to_figma)는 아직 안 읽는다(E11).
        ...(['showAxis', 'showGrid', 'showLine'].some(k => el.dataset[k] === '1')
          ? { showAxis: el.dataset.showAxis === '1', showGrid: el.dataset.showGrid === '1', showLine: el.dataset.showLine === '1' } : {}),
        // ★1017t1f6㉠ — 축이 켜져 있고 사용자가 눈금 글자를 고친 게 있을 때만 싣는다(옛 그래프 JSON 은 무변). ⚠️렌더러는 아직 안 읽는다(위와 같은 사정).
        ...(el.dataset.showAxis === '1' && el.dataset.axisTickText
          ? { axisTickText: (window.__grbParseAxisTickOv ? window.__grbParseAxisTickOv(el.dataset.axisTickText) : {}) } : {}),
        // 1012t1G2·G3 — 실루엣·채움 분모도 «켜진 것만» 싣는다(옛 JSON 무변). ⚠️렌더러(sangpe_to_figma)는 아직 안 읽는다 — 피그마에선 보통 세로 막대.
        ...(window.GRAPH_SHAPE.shapeOn(el.dataset) ? { barShape: el.dataset.barShape, fillMax: window.GRAPH_SHAPE.fillMaxOf(el.dataset, items) } : {}),
        // 1013t1C — 원형·도너츠의 블럭 수준 키도 «있는 것만» 싣는다(새 키가 없는 원형·옛 donut 의 JSON 은 예전과 같다 — pieHole 은 pieDonut 이 켜졌을 때만).
        //   조각별 키(pieGrow · piePull · pieTag)는 items 에 이미 실린다. ⚠️렌더러(sangpe_to_figma)는 아직 안 읽는다 — 피그마에선 원형이 여전히 막대로 나간다.
        ...(((ds) => {
          const o = {};
          if (ds.chartType !== 'pie' && ds.chartType !== 'donut') return o;
          const int = (k) => { const n = parseInt(ds[k]); if (ds[k] !== undefined && Number.isFinite(n)) o[k] = n; };
          if (ds.pieDonut === '1') { o.pieDonut = true; int('pieHole'); }
          int('pieStart'); int('pieGap');
          if (ds.pieRank === '1') o.pieRank = true;
          if (ds.pieName === '1') o.pieName = true;
          if (ds.dropShadow === 'soft' || ds.dropShadow === 'strong') o.dropShadow = ds.dropShadow;
          return o;
        })(el.dataset)),
      };
    }
    // ── SHAPE (shape-block) : 도형(선/사각/원) ──
    if (el.classList.contains('shape-block')) {
      return _shapeFigmaBlock(el);
    }
    // ── STEP (step-block) : 번호badge + 제목/설명 카드 ──
    if (el.classList.contains('step-block')) {
      let steps = []; try { steps = JSON.parse(el.dataset.steps || '[]'); } catch {}
      return {
        type: 'step', id: el.id || '', ..._fh(el),
        steps: steps.map(s => ({ title: s.title || '', desc: s.desc || '' })),
        startNumber: parseInt(el.dataset.startNumber) || 1,
        numBg: el.dataset.numBg || '#222222',
        numColor: el.dataset.numColor || '#ffffff',
        numSize: parseInt(el.dataset.numSize) || 50,
        titleSize: parseInt(el.dataset.titleSize) || 36,
        descSize: parseInt(el.dataset.descSize) || 24,
        titleColor: el.dataset.titleColor || '#222222',
        descColor: el.dataset.descColor || '#888888',
        cardBg: el.dataset.stepCardBg || '#ffffff',
        badgeFormat: el.dataset.badgeFormat || 'padded',
        badgeGap: parseInt(el.dataset.badgeGap) || 20,
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 80),
      };
    }
    // ── BANNER02 (banner02-block) : 라운드 컬러박스 + 텍스트스택 + 이미지 ──
    if (el.classList.contains('banner02-block')) {
      let lines = []; try { lines = JSON.parse(el.dataset.lines || '[]'); } catch {}
      return {
        type: 'banner02', id: el.id || '', ..._fh(el),
        bannerW: parseInt(el.dataset.bannerW) || 780,
        bannerH: parseInt(el.dataset.bannerH) || 260,
        radius: parseInt(el.dataset.radius) || 20, ...(globalThis.cornerRadii?.readCorners(el.dataset, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(el.dataset, 'radius', el.dataset.radius) } : {}),   /* 모서리 따로(7-3) */
        bg: el.dataset.bg || '#1a1f3d',
        textX: parseInt(el.dataset.textX) || 36,
        textY: parseInt(el.dataset.textY) || 35,
        textW: parseInt(el.dataset.textW) || 358,
        lines: lines.map(l => ({ kind: l.kind, text: l.text || '', size: l.size || 16, color: l.color || '#ffffff', gapTop: l.gapTop || 0, weight: l.fontWeight || 400 })),
        imgSrc: el.dataset.imgSrc || '',
        imgX: parseInt(el.dataset.imgX) || 0, imgY: parseInt(el.dataset.imgY) || 0,
        imgW: parseInt(el.dataset.imgW) || 0, imgH: parseInt(el.dataset.imgH) || 0,
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || (parseInt(el.dataset.bannerH) || 260)),
      };
    }
    // comparison 행 셀: 문자열은 그대로, 객체면 텍스트 추출(예전 [object Object] 갭 방지)
    function _cmpCell(r) {
      if (typeof r === 'string') return r;
      if (r && typeof r === 'object') {
        const v = r.text ?? r.value ?? r.label ?? r.title ?? r.name;
        if (v != null) return String(v);
        const strs = Object.values(r).filter(x => typeof x === 'string' && x.trim());
        return strs.join(' ');
      }
      return r == null ? '' : String(r);
    }
    // comparison 행: image 행은 객체로 보존(placeholder 텍스트 노출 방지), 그 외 텍스트 (회차12 z8lg3v4 fix)
    function _cmpRow(r) {
      if (r && typeof r === 'object' && r.type === 'image') {   // 3회차 ② — «칸 그림 빼기»가 imgSrc 를 일부러 남긴다 → 키가 아니라 type 으로(시트 92행 닫음)
        /* ★1012t1D4 셀 이미지 블러 — 에셋(_imageRedactField)과 같은 원칙: 원본 imgSrc 를 싣지 않고 덮개 색만. */
        const rd = r.imgSrc ? normalizeRedact(r.redact) : 0;
        const cap = cmpCapOn(r) ? { cap: 1 } : {};   // 리뷰 ④ — true·'1' 도 캔버스와 같게(정규화 한 벌)   // M⑴ — 아래 글을 그리는 칸만(렌더러가 cap 없는 글은 안 그림 · 글은 실음)
        if (rd > 0) return { type: 'image', imgSrc: '', imgFit: r.imgFit || 'cover', text: r.text || '', ...cap,
                             redact: { intensity: rd, blurPx: redactPx(rd), cover: _REDACT_COVER } };
        /* 0.9.13 273 — 위치·확대(1012t1D3 편집기 · 캔버스 background-position/size) · 명부로 다시 걸러 실음 · 없으면 키 없음(옛 바이트) */
        const pos = {};
        for (const k of ['imgX', 'imgY', 'imgScale']) { if (r[k] == null || r[k] === '') continue; const v = CMP_ROW_KEEP[k](r[k]); if (v !== '' && v != null) pos[k] = v; }
        return { type: 'image', imgSrc: r.imgSrc || '', imgFit: r.imgFit || 'cover', text: r.text || '', ...cap, ...pos };
      }
      const out = { type: 'text', text: _cmpCell(r) };
      /* B3(PLAN-cmp-B 「산출」) — 칸 서식 키 11 · 글 칸만 · 명부(CMP_ROW_KEEP)로 다시 걸러 실음(손 편집·옛 문서 대비) · 기본값 = 키 없음 = 옛 바이트 */
      if (r && typeof r === 'object') for (const k of CMP_CELL_FMT_KEYS) {
        if (r[k] == null || r[k] === '') continue;
        const v = CMP_ROW_KEEP[k](r[k]); if (v !== '' && v != null) out[k] = v;
      }
      return out;
    }
    // ── COMPARISON (comparison-block) : 2열 비교(헤더+행, featured 강조) ──
    if (el.classList.contains('comparison-block')) {
      let cols = []; try { cols = JSON.parse(el.dataset.cols || '[]'); } catch {}
      const feat = el.dataset.featured;
      return {
        type: 'comparison', id: el.id || '',
        cols: cols.map(c => ({ title: c.title || '', bg: c.bg || '', text: c.text || '', rows: (c.rows || []).map(_cmpRow) })),
        featured: (feat !== undefined && feat !== '') ? parseInt(feat) : -1,
        compW: parseInt(el.dataset.compW) || 720,
        padX: parseInt(el.dataset.padX) || 0,
        padY: parseInt(el.dataset.padY) || 0,
        overlap: (el.dataset.overlap !== undefined && el.dataset.overlap !== '') ? parseInt(el.dataset.overlap) : 32,
        rowHeights: (() => { try { const a = JSON.parse(el.dataset.rowHeights || 'null'); return Array.isArray(a) ? a : []; } catch { return []; } })(),
        titleFont: parseInt(el.dataset.titleFont) || 38,
        rowFont: parseInt(el.dataset.rowFont) || 32,
        headerH: parseInt(el.dataset.headerH) || 72,
        rowH: parseInt(el.dataset.rowH) || 74,
        rowGap: parseInt(el.dataset.rowGap) || 12,
        radius: parseInt(el.dataset.radius) || 20, ...(globalThis.cornerRadii?.readCorners(el.dataset, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(el.dataset, 'radius', el.dataset.radius) } : {}),   /* 모서리 따로(7-3) */
        featScale: parseFloat(el.dataset.featScale) || 1.2,
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 400),
      };
    }
    // ── MOCKUP (mockup-block) : 디바이스 프레임 이미지 ──
    if (el.classList.contains('mockup-block')) {
      const img = el.querySelector('img');
      const out = {
        type: 'mockup', id: el.id || '',
        imgSrc: img ? img.src : '',
        width: parseInt(el.dataset.width) || 575,
        offsetX: parseInt(el.dataset.offsetX) || 0,
        offsetY: parseInt(el.dataset.offsetY) || 0,
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 400),
      };
      /* FIGMA-EXPORT-MOCKUP-SCREEN-MISSING-01 — 화면 그림은 <img> 가 아니라 .mkp-screen 배경(applyMockupScreenImage · 정본 dataset.imgSrc)이라
         위 img(틀 PNG)만 실려 Figma 화면이 검었다. 그림이 있을 때만 screen 을 싣는다(없으면 옛 바이트) · 자리 = .mkp-screen 의 % 상자 그대로.
         goya-asset:// 는 inlineGoyaAssetsInJSON(모든 문자열을 돈다)이 data URI 로 바꾼다. */
      const _scr = el.querySelector('.mkp-screen');
      if (el.dataset.imgSrc && _scr) {
        const pct = (v) => parseFloat(v) || 0;
        out.screen = { src: el.dataset.imgSrc, l: pct(_scr.style.left), t: pct(_scr.style.top), w: pct(_scr.style.width), h: pct(_scr.style.height),
          radius: String(_scr.style.borderRadius || '') };
      }
      return out;
    }
    // ── LINER (liner-block) : 곡선텍스트 → 렌더된 SVG 그대로 임베드 ──
    if (el.classList.contains('liner-block')) {
      const svg = el.querySelector('svg');
      return {
        type: 'liner', id: el.id || '',
        svg: svg ? svg.outerHTML : '',
        width: Math.round((el.id && document.getElementById(el.id)?.offsetWidth) || el.offsetWidth || 716),
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 56),
      };
    }
    // ── LAUREL (laurel-block) : 월계관 잎 SVG + 중앙 텍스트 ──
    if (el.classList.contains('laurel-block')) {
      let cells = []; try { cells = JSON.parse(el.dataset.cells || '[]'); } catch {}
      /* ★1013t1B2 C3 — 줄 저장 꼴이 그리드 줄(type·weight …)로 바뀌었다. 수신측(figma-renderer laurel)은 옛 이름(fontWeight)을 읽는다
         ⇒ 글자 줄만 옛 꼴로 맞춰 보낸다(여백·구분선·그림은 빠진다 · 결정 B2-10). ⛔블럭 모듈을 import 하지 않는다 — window 로 부른다.
         없으면(모듈 미적재) 옛 판처럼 그대로 보낸다. 지키는 검사: tests/dom/laurel-lines.dom.spec.js LL11. */
      if (typeof window._lrlFigmaCells === 'function') cells = window._lrlFigmaCells(cells);
      const _live = (el.id && document.getElementById(el.id)) || el;
      const _br = _live.getBoundingClientRect();
      const _z = (_br.width / (_live.offsetWidth || 1)) || 1;
      const _sec = _live.closest('.section-block');
      const _sr = _sec ? _sec.getBoundingClientRect() : _br;
      const _secW = (_sec ? _sec.offsetWidth : _live.offsetWidth) || 1;
      const leaf = _live.querySelector('svg');
      // 좌/우 월계관 잎의 실제 위치(섹션폭 대비 fraction)·세로위치(블록기준)·좌우반전(scaleX -1) 캡처
      //  — 하드코딩 위치/flip누락 버그 방지(회차12 uk8ggh2). 섹션 fraction이라 sangpe 프레임폭에 무관.
      const leaves = [..._live.querySelectorAll('.laurel-leaf-left,.laurel-leaf-right')].map(sp => {
        const svg = sp.querySelector('svg') || sp; const r = svg.getBoundingClientRect();
        const cs = getComputedStyle(svg);
        const flip = /matrix\(-1|scaleX\(-1\)/.test((cs.transform || '') + (svg.style.transform || ''));
        return { xFrac: (r.left - _sr.left) / _z / _secW, wFrac: r.width / _z / _secW,
                 y: Math.round((r.top - _br.top) / _z), h: Math.round(r.height / _z), flip };
      });
      return {
        type: 'laurel', id: el.id || '',
        cells, leafSvg: leaf ? leaf.outerHTML : '', leaves,
        height: Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 116),
      };
    }
    // ── MODAL BLOCK 전용 (현빈 발주 2026-09-08) ──
    //  ★type 은 'generic' 을 «그대로» 쓴다. 수신측(Figma 플러그인)이 이미 아는 형태라
    //    드롭되지 않는다 — 여기서 새 type 을 만들면 «모르는 타입»이 되어 조용히 빠질 수 있다.
    //    대신 kind='modal' 과 변형·패딩·테두리·간격을 실어 후속 refinement 가 쓸 수 있게 한다.
    //  ⛔텍스트 수집은 아래 generic 과 «같은 규칙»(tb- 접두)이다 — 두 벌로 갈리지 않게 한 곳에서만 센다.
    if (el.classList.contains('modal-block')) {
      const ds = el.dataset || {};
      /* ★글자는 dataset 에서 읽는다 — DOM 이 아니라.
         내보내기는 «분리된 문서»(DOMParser 클론)를 걸을 수 있고 거기선 innerText 가 빈 문자열이다
         (layout 이 없다). dataset 은 이 블록의 진실이므로 붙어 있든 떨어져 있든 같은 값을 준다.
         안내문구(placeholder)는 dataset 이 애초에 비어 있어 «저절로» 빠진다 — 따로 거르지 않는다. */
      /* ★이 숫자는 js/blocks/modal-block.js 의 MODAL_DEFAULTS.fontSize 와 «같은 값»이어야 한다.
         ⛔import 로 묶지 않는다 — 내보내기는 «분리된 문서»(DOMParser 클론)를 걷는 경로라
           블록 모듈(window/DOM 에 손대는)을 끌고 오면 안 된다. 결합 대신 검사로 묶었다:
           tests/unit/modal-text-defaults.test.mjs 의 T1 이 「세 자리가 같은 값을 본다」를
           소스에서 못박는다 — 한 자리만 고치면 그 검사가 빨개진다.
         ⚠️폴백 자체는 «남긴다». dataset 이 비어 있는 블록(손수 만든/가져온)에서 fs 가 NaN 이 되면
           내보낸 JSON 의 fs 가 null 로 나가 수신측이 조용히 깨진다. 없앨 것은 «14 라는 딴 값»이지
           폴백이 아니다.
      */
      const fs = parseInt(ds.fontSize) || 36;
      const color = ds.textColor || '#1c1c1e';
      const texts = [];
      const push = (slot, val, html) => {
        const tx = String(val ?? '').trim();
        if (!tx) return;
        const ranges = _modalTextRanges(html, tx);
        texts.push({ t: tx, fs, color, slot, x: 0, y: 0, ...(ranges.length ? { ranges } : {}) });
      };
      if (ds.variant === 'titled') { push('title', ds.titleText, ds.titleHtml); push('text', ds.textText, ds.textHtml); }
      else if (ds.variant === 'grid-2') { push('cell1', ds.cell1); push('cell2', ds.cell2); }
      else push('text', ds.textText, ds.textHtml);
      const bw = parseInt(ds.borderW) || 0;
      return {
        type: 'generic', id: el.id || '', kind: 'modal', variant: ds.variant || 'plain', ..._fh(el),
        width: (ds.wMode === 'fixed' && parseInt(ds.width)) || null,
        /* ★#88 — hMode='fixed' 의 H 는 «최소 높이»(renderModalBlock min-height · frameify minHeight) ⇒ max(H, 실측) */
        height: Math.max((ds.hMode === 'fixed' && parseInt(ds.height)) || 0,
                Math.round((el.id && document.getElementById(el.id)?.offsetHeight) || el.offsetHeight || 0)),
        bg: ds.bg || '', radius: parseInt(ds.radius) || 0, ...(globalThis.cornerRadii?.readCorners(ds, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(ds, 'radius', ds.radius) } : {}),   /* 모서리 따로(7-3) */
        padX: parseInt(ds.padX) || 0, padY: parseInt(ds.padY) || 0,
        border: _strokeBorderOut(ds, bw, ds.borderColor || '', ds.borderStyle || 'solid'),   // 표준 Stroke 4-3 — 옛 {width,style,color} 같은 글자 순서 · 면별 키 있으면 sides 덧붙음
        gap: ds.variant === 'grid-2' ? (parseInt(ds.gap) || 0) : 0,
        align: ds.align || 'left',
        svg: el.querySelector('.mdl-icon svg')?.outerHTML || '',
        texts,
      };
    }

    // ── GENERIC 폴백 (잔여) ──
    //    드롭 방지: 높이 보존 + 배경 + 내부 텍스트/아이콘 살림. (완벽 레이아웃은 후속 refinement)
    if (/(-block)$/.test([...el.classList].find(c => c.endsWith('-block')) || '')) {
      /* ★G19 — 그리드 «밑» 자식 블럭(:scope > .grd-children)은 «블럭»으로 따로 나간다(_blockAll · _gridKidBlocks).
         여기서 그 안의 글자·아이콘까지 긁으면 자식 글자가 그리드 껍데기 (0,0)에 24px 로 «한 번 더» 찍힌다(측정 M2).
         ⇒ 껍데기 수집은 그릇 «밖»만 본다. 자식이 없으면 _kidsBox 가 null 이라 옛 수집과 «같은 결과»다. */
      const _kidsBox = _kidsBoxOf(el);   /* ★표 한 자리에서 — G19 그리드 · ★1011t1C 인용구 */
      const _notKid = (n) => !_kidsBox || !_kidsBox.contains(n);
      /* ★★★2026-10-24 — ★`parseFloat(el.style.width)` 이 ★★«퍼센트»를 ★★px 로 ★둔갑시켰다.
         ★★실측 : `parseFloat('100%') === 100`. ★단위가 ★조용히 ★사라진다.
         ★어노테이션은 `block.style.width = '100%'`(annotation-block.js:438 · ★섹션을 덮는 ★오버레이)라
           ★Figma JSON 에 ★★`width: 100` 이 ★실렸다 — ★★«100px 짜리 상자»다.
         ⛔내가 ★처음 붙인 이름 `ANNOT-FIGMA-BOX-IS-CSS-DEFAULT-NOT-DRAWING-EXTENT-01` 은
           ★★까닭을 ★틀렸다(「CSS 기본 100px」이 ★아니다 · CSS 는 `width:100%` 다).
           ★참 이름 = ★`FIGMA-GENERIC-PARSES-PERCENT-AS-PX-01`
         ⇒ ★★px(또는 단위 없는 수)만 ★받고, ★아니면 ★★«살아 있는 요소»의 실측 폭으로 ★떨어진다.
         ★재는 자 = `tests/dom/annot-same-as-other-blocks.dom.spec.js` A1 · A4 */
      const _pxOnly = (v) => {
        if (!v) return null;
        const t = String(v).trim();
        if (!/^-?[0-9.]+(px)?$/.test(t)) return null;   /* ⛔% · em · rem · calc() · auto 전부 거절 */
        const n = parseFloat(t);
        return Number.isFinite(n) ? n : null;
      };
      const _liveEl = el.id ? document.getElementById(el.id) : null;
      const w = (el.dataset.fullBleed === 'true' && el.dataset.fbW && (Math.round(_liveEl?.offsetWidth || 0) || Number(el.dataset.fbW)))   // 라이브 없음 = 키 px(리뷰 330-r1 ①)   // ★330 패딩 제외 Fixed 폭 = 그려진 px(data-width 는 «끄면 돌아갈» 폭이라 안 본다)
                || parseInt(el.dataset.bannerW || el.dataset.compW || el.dataset.width) || _pxOnly(el.style.width)
                || Math.round((_liveEl && _liveEl.offsetWidth) || el.offsetWidth || 0) || null;
      /* ★자식이 있는 그리드의 «껍데기 높이» = 격자(.grd-inner) 높이 — 그리드 상자 높이엔 자식이 들어 있어 그대로 쓰면
         Figma 에서 격자 프레임이 자식 높이만큼 길어지고 그 밑에 자식이 «또» 쌓인다. */
      const _liveInner = (_kidsBox && el.id) ? document.getElementById(el.id)?.querySelector(_kidsInnerSel(el)) : null;   /* ★표 한 자리에서 */
      /* ★높이도 ★같은 병이었다 — `parseFloat(el.style.height)` 이 `'100%'` 를 ★100 으로 읽었다.
         ★다만 ★여기엔 ★★«살아 있는 높이» 폴백이 ★이미 ★맨 뒤에 ★있었다 ⇒ ★`_pxOnly` 로 거르면 ★그리로 떨어진다. */
      const h = (_liveInner && Math.round(_liveInner.offsetHeight))
                || parseInt(el.dataset.bannerH || el.dataset.chartHeight) || _pxOnly(el.style.height)
                || Math.round((_liveEl && _liveEl.offsetHeight) || el.offsetHeight || 0);
      const texts = [];
      /* ★★★2026-10-24 — ★`.annot-label` 을 ★★더했다. ★★현빈 ★결정의 ★연장(「★다른 블록처럼」).
         ★★증상 : ★어노테이션·치수선의 ★★그림(svg)은 ★나가는데 ★★라벨 ★글자는 ★안 나갔다
           — ★수집기가 ★`tb-` ★접두만 ★봤고 ★라벨은 ★`.annot-label` 이다.
           ★이름 = `ANNOT-LABEL-TEXT-NOT-IN-FIGMA-TEXTS-01`
         ★★x·y 가 ★맞는 ★근거 : ★라벨은 ★인라인으로 `left:<px>; top:<px>` 를 ★이미 ★가진다
           (`annotation-block.js:531` labelStyle) ⇒ ★아래 `parseFloat(t.style.left)` 가 ★그대로 ★읽는다.
           ⛔짐작이 아니다 — ★그 줄을 ★읽고 ★넣었다.
         ★★★다만 ★모형에 ★★안 ★담기는 ★것이 ★둘 ★있다(★«나간다»로 ★뭉개지 않게 ★적는다) :
           ⒜ ★라벨의 ★`transform: translate(0,-50%)` ★계열 ★정렬(`_calcLabelTransform`) —
              ★선의 ★방향에 ★따라 ★라벨을 ★좌/우/위/아래로 ★당기는 ★몫이다. ★여기선 ★안 ★싣는다.
           ⒝ ★`translate:<dx>px <dy>px`(사용자가 ★끌어 ★옮긴 ★몫 · `:547`).
           ⇒ ★이름 = `ANNOT-LABEL-ANCHOR-TRANSFORM-NOT-IN-FIGMA-01` (★미측정 · ★수신측 영향 안 쟀다)
         ★재는 자 = `tests/dom/annot-same-as-other-blocks.dom.spec.js` A1 · A5 */
      /* ICONTEXT-TEXT-NOT-IN-FIGMA-TEXTS-01 — 아이콘텍스트 글자(.itb-text)도 싣는다(옛: tb-·annot-label 만 봐서 빠졌다).
         x·y 는 인라인 left/top 이 없어 0 — generic 프레임엔 아이콘(img)이 안 그려져 겹칠 것이 없다. */
      /* FIGMA-GRID-CELL-TEXT-NOT-EXPORTED-01 — 그리드 칸 글(.grd-line · 원 안 글 .grd-img-circle-text)도 싣는다.
         이 셋(_LIVE_TXT)은 인라인 left/top 이 없다 ⇒ 살아 있는 문서가 있으면 그 자리·폭·정렬을 블럭 왼위 기준 레이아웃 px 로 싣는다
         (그리드 칸 그림 images 와 같은 셈). 살아 있는 짝이 없으면(다른 페이지) 글만 — 옛 꼴(x·y 0). */
      const _LIVE_TXT = '.itb-text, .grd-line, .grd-img-circle-text, .tb-cpn-line, .sticker-text';   // 85행 — 쿠폰 줄·스티커 글도 살아 있는 짝에서 크기·색·굵기·자리·정렬(사본은 안 그려져 계산 style 이 비어 24·#111·왼위로 갔다)
      const _lt = el.id ? document.getElementById(el.id) : null;
      const _ltr = _lt && _lt.getBoundingClientRect(), _ltz = _ltr ? (_ltr.width / (_lt.offsetWidth || 1)) || 1 : 1;
      const _ltCopy = [...el.querySelectorAll(_LIVE_TXT)], _ltLive = _lt ? [..._lt.querySelectorAll(_LIVE_TXT)] : [];
      const _ltPos = (t) => {
        const i = _ltLive.length === _ltCopy.length ? _ltCopy.indexOf(t) : -1;
        const lv = i >= 0 ? _ltLive[i] : null; if (!lv) return null;
        const r = lv.getBoundingClientRect(), lcs = window.getComputedStyle(lv), al = lcs.textAlign;   // 사본은 안 그려져 computed 가 비었다 — 크기·색도 살아 있는 짝에서
        return { fs: parseInt(lcs.fontSize) || 24, color: lcs.color || '#111111', fw: parseInt(lcs.fontWeight) || 400,
          x: Math.round((r.left - _ltr.left) / _ltz), y: Math.round((r.top - _ltr.top) / _ltz), w: Math.round(r.width / _ltz),
          align: al === 'center' ? 'CENTER' : (al === 'right' || al === 'end') ? 'RIGHT' : 'LEFT' };
      };
      el.querySelectorAll('[class^="tb-"], [class*=" tb-"], .annot-label, .itb-text, .grd-line, .grd-img-circle-text, .sticker-text').forEach(t => {   // F8b — 스티커 글(.sticker-text · 원·네모·별·글 스티커)도 싣는다(예전 0 → Figma 빈 프레임)
        if (!_notKid(t)) return;
        { const g = t.closest('.grid-block'); if (g && g !== el && el.contains(g)) return; }   // 원 위에 얹힌 자식 그리드의 글은 그 자식 몫
        /* ★1012t1H5 — 인용구 줄(.tb-qt-line) «안»의 효과 span(tb-dot 글자마다 · tb-hl · tb-glow)은 줄이 이미 실은 글자다.
           안 거르면 점을 켠 순간 글자가 한 자씩 또 실린다. ⛔줄 자신과 줄 밖(.tb-qt-body·부호)은 그대로(옛 JSON 바이트 동일). */
        if (t.parentElement && t.parentElement.closest('.tb-qt-line')) return;
        if (t.parentElement && t.parentElement.closest(_LIVE_TXT)) return;   // 칸 글·아이콘텍스트 «안»의 서식 span(tb-hl 등)은 그 줄이 이미 실었다
        if (isStillPlaceholderText(t)) return;   // 0.9.13 — 옛 그리드 기본 칸 «내용을 입력하세요.» 등 안내 글(data-is-placeholder · 글이 안내문과 같을 때만) = 산출에 안 실음(PNG hidePlaceholderTextForCapture 와 같은 판정)
        const tx = (t.tagName === 'UL' ? [...t.children].map(li => li.textContent.trim()).join('\n') : (t.innerText || '')).trim();   // 374 — 불릿은 li 마다 한 줄(떨어진 사본에선 innerText 가 li 사이 줄바꿈을 잃는다)
        if (tx) { const cs = (typeof window.getComputedStyle === 'function') ? window.getComputedStyle(t) : {};
          texts.push({ t: tx, fs: parseInt(cs.fontSize) || 24, color: cs.color || '#111111',
            x: parseFloat(t.style.left) || 0, y: parseFloat(t.style.top) || 0, ...(t.matches(_LIVE_TXT) ? _ltPos(t) : null) }); }
      });
      const ds = el.dataset || {};
      /* F8b(미카사 F7/F8 실기 12k · 시트 83행 곁) — 원·네모 스티커 = CSS 배경색 + 둥글기(svg 0) → 예전 bg=ds.bg(빈 값)·radius=ds.radius 라 Figma 빈 프레임
         그 배지만: 화면에 보이는 배경색(계산 style · 없으면 bgColor) + 원 = 짧은 변 ÷ 2 · 네모 = 계산 둥글기 px · 이미지 모드·투명 카운트는 손 0 */
      const _stkBadge = ds.type === 'sticker' && ['circle', 'square'].includes(ds.shape || 'circle') && (ds.mode || (ds.imgSrc ? 'image' : 'text')) !== 'image' && !(ds.count && ds.countShape === 'none');
      let _stkBg = '', _stkR = 0;
      if (_stkBadge) {
        const _lv = (el.id && document.getElementById(el.id)) || el;
        const _cs = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(_lv) : null;
        const _cb = _cs && _cs.backgroundColor;
        _stkBg = (_cb && !/^(transparent|rgba\([^)]*,\s*0\))$/.test(_cb)) ? _cb : (ds.bgColor || '');
        _stkR = (ds.shape || 'circle') === 'circle' ? Math.round(Math.min(w, h || w) / 2) : (parseFloat(_cs && _cs.borderTopLeftRadius) || 0);
      }
      const out = {
        type: 'generic', id: el.id || '', kind: ds.type || '', ..._fh(el),
        width: w, height: h || 0, bg: (ds.type === 'sticker' && ds.shape === 'text' ? ds.bgColor : _stkBadge ? _stkBg : ds.bg) || '', radius: _stkBadge ? _stkR : (parseInt(ds.radius) || 0), ...(globalThis.cornerRadii?.readCorners(ds, 'radius') ? { corners: globalThis.cornerRadii?.readCorners(ds, 'radius', ds.radius) } : {}),   /* 모서리 따로(7-3) */   // F8 ④ 글 스티커 배경 = bgColor(ds.bg 아님 · 예전엔 늘 빈 값 → Figma 칠 0) · 'transparent' 면 렌더러가 투명
        svg: ds.type === 'sticker' ? ([...el.querySelectorAll('svg.stk-burst')].find(s => _notKid(s))?.outerHTML || '')   // F8b — 스티커는 별(톱니) 몸 svg 만(렌더러가 그림) · 둘레 글자·동전·화살표 등 다른 svg 는 안 실음(실화면 확인 전 · 예전에도 Figma 엔 안 그려짐)
          : ([...el.querySelectorAll('svg')].find(s => _notKid(s) && !s.closest('.itb-icon'))?.outerHTML || ''), texts,   /* ICONTEXT-EMPTY-ICON-PLACEHOLDER-IN-EXPORT-01 — .itb-icon 안 svg 는 편집 자리표시뿐(고른 아이콘·사진은 img) */
      };
      /* VECTOR-OUTLINE-STROKE-01 r4 ①(지디 ⓐ) — 외곽선 벡터의 svg 는 상자보다 m(굵기 반)씩 넓다 → 렌더러가 (−m,−m)·(W+2m) 로 놓게 m 을 싣는다 · 외곽선 없으면 키 0(옛 JSON 바이트) */
      if (ds.type === 'vector') { const _vp = globalThis.vectorOutlinePad?.((el.id && document.getElementById(el.id)) || el) || 0; if (_vp > 0) out.svgPad = _vp; }
      /* F8 ③ 브리지 숨김 — 캔버스 svg 뿌리 style 의 fill-opacity:0(F6-2b 렌더러)을 그대로 싣으면 Figma 가 «불투명도 0 칠»로 받아 칠 눈을 켜도 안 보인다 → 뺀다(숨김은 렌더러가 칠 visible:false 로 · F7) */
      if (ds.type === 'bridge' && out.fillHidden && out.svg) out.svg = out.svg.replace(/;fill-opacity:0(?=[;"])/, '');
      /* FIGMA-EXPORT-GRID-IMAGES-MISSING-01 — 그리드 칸 그림(<img class="grd-img">)은 위 svg·texts 어디에도 안 실려 Figma 엔 빈 프레임이었다.
         그리드일 때만 · 그림이 있을 때만 images 를 싣는다(없으면 옛 바이트). 자리는 «살아 있는 문서»에서 블럭 왼위 기준 레이아웃 px(화면 사각형 ÷ 배율)
         — 자식(G19 그릇 안) 그림은 자식 블럭이 따로 싣는다(살아 있는 그릇 _lkb 로 거름). 원 모양은 circle. */
      if (el.classList.contains('grid-block')) {
        const _lg = el.id ? document.getElementById(el.id) : null;
        const _gr = _lg && _lg.getBoundingClientRect(), _gz = _gr ? (_gr.width / (_lg.offsetWidth || 1)) || 1 : 1;
        const _lkb = _lg && _kidsBoxOf(_lg);   // el 은 복제본일 수 있다 — 자식 그릇은 살아 있는 그리드에서 다시 찾는다
        const images = _lg ? [..._lg.querySelectorAll('img.grd-img')].filter((im) => (!_lkb || !_lkb.contains(im)) && im.getAttribute('src')).map((im) => {
          /* t13C-07 — 원 안 아이콘을 줄였으면(아이콘 크기 < 100%) 그림은 원 안에 다 들어간다 ⇒ 그림 자리 그대로 · 원 자르기 없음(캔버스와 같은 그림). */
          const _fr = im.closest('.grd-img-frame'), _ir = im.getBoundingClientRect();
          const _inner = !!_fr && _fr.classList.contains('grd-img-circle') && _ir.width < _fr.getBoundingClientRect().width - 0.5;
          const r = _inner ? _ir : (_fr || im).getBoundingClientRect();
          return { src: im.getAttribute('src'), x: Math.round((r.left - _gr.left) / _gz), y: Math.round((r.top - _gr.top) / _gz),
            w: Math.round(r.width / _gz), h: Math.round(r.height / _gz), circle: !_inner && !!im.closest('.grd-img-circle') };
        }) : [];
        if (images.length) out.images = images;
      }
      /* 0.9.13 MOTION 슬라이드 블럭 — Figma = 정적 «첫 장면»(카드 그림 · 지디 결정 ⓒ) · 그리드와 같은 images 꼴(받는 쪽 sangpe_to_figma 가 FILL 로 채움).
         자리 = 블럭 데이터(readSlideState)에서 셈 — 카드 i 왼끝 = i × (카드 폭 + 간격)(renderSlideBlock flex 줄 · slideGeom 과 같은 식).
         <img> 사각형을 재지 않는 까닭: 그림이 아직 안 떴거나 깨지면 사각형이 0 이 되어 통째로 빠졌다(MOTION1 M6 실측 null).
         블럭 폭 밖 카드는 뺌 · 걸친 카드는 보이는 폭까지(shortcut: 잘린 카드는 그 폭에 cover 로 다시 맞춰져 화면과 크롭이 조금 다름 — 맞추려면 받는 쪽에 크롭 칸을 더한다). */
      /* SLIDE-CELL-AS-FRAME-01 — 프레임 모드 = 정적 첫 장면 그대로 «프레임 + 칸 프레임들»(칸 안 글자·그림까지 · images 아님).
         칸 자리·크기 = 살아 있는 칸 사각형(블럭 기준 · 줌 나눔) · 없으면 누적합(칸 data-w | cardW · slideGeom 과 같은 식) · 블럭 밖 칸은 뺌 · 사진 모드는 아래 images 그대로. */
      if (el.classList.contains('slide-block') && el.dataset.cellMode === 'frame' && _frameBlockOfSection && typeof window.readSlideState === 'function') {
        const _ls = el.id ? document.getElementById(el.id) : null;
        const { layout, fx } = window.readSlideState(el);
        const _v = window.slideAxis?.(fx) === 'y';
        const bw = Math.round((_ls && _ls.offsetWidth) || el.offsetWidth || w || 0), bh = Math.round(layout.h);
        const L = _v ? bh : bw;
        const br = _ls?.getBoundingClientRect(), k = br && _ls.offsetWidth ? br.width / _ls.offsetWidth : 1;
        let acc = (!_v && window.slideIgPad?.(el, layout)) || 0;   // 인스타 왼쪽 꼴 첫 카드 32 안(살아 있는 칸 사각형이 없을 때만 쓰는 누적합 · 그 밖 0 = 옛 그대로)
        const children = [...el.querySelectorAll(':scope > .sld-track > .sld-cell')].map((c) => {
          const lc = c.id ? document.getElementById(c.id) : null;
          let x, y, cw, ch;
          if (br && lc) { const r = lc.getBoundingClientRect(); x = (r.left - br.left) / k; y = (r.top - br.top) / k; cw = r.width / k; ch = r.height / k; }
          else {
            const len = (L * (parseFloat(c.dataset.w) || layout.cardW)) / 100;
            [x, y, cw, ch] = _v ? [0, acc, bw, len] : [acc, 0, len, bh];
            acc += len + layout.gap;
          }
          const inner = _frameBlockOfSection(c);
          /* SLIDE-CELL-SHADOW-FIGMA-01 — 칸 그림자(soft|strong)를 칸 프레임에 싣는다(렌더러 = DROP_SHADOW + 위아래 «슬라이드 그림자 여백» 감싸개) · 없으면 키 0(옛 JSON) */
          const _sh = window.CELL_SHADOWS?.[c.dataset.shadow];
          return inner ? { x: Math.round(x), y: Math.round(y), w: Math.round(cw), block: { ...inner, width: Math.round(cw), height: Math.round(ch), ...(_sh ? { shadow: { y: _sh.y, blur: _sh.blur, color: _sh.color } } : {}) } } : null;
        }).filter((m) => m && (_v ? m.y : m.x) < L && m.w > 0);
        return { type: 'frame', id: el.id || '', width: bw, height: bh, bg: '', radius: 0, free: true, clip: true, children };
      }
      if (el.classList.contains('slide-block') && typeof window.readSlideState === 'function') {
        const _ls = el.id ? document.getElementById(el.id) : null;
        const { slides, layout, fx } = window.readSlideState(el);
        const _v = window.slideAxis?.(fx) === 'y';   // 2단계 세로 — 같은 셈을 y 로(카드 크기 % = 높이의 %)
        const _bw = Math.round((_ls && _ls.offsetWidth) || el.offsetWidth || w || 0), _L = _v ? Math.round(layout.h) : _bw;
        /* SLIDE-LAYOUT-STATIC-MODES-01 — 정지 꼴이 가운데/단일이면 셈 대신 살아 있는 카드 사각형(카드는 flex 크기라 그림 로드와 무관) */
        const _cards = layout.mode !== 'row' && _ls ? [..._ls.querySelectorAll(':scope > .sld-track > .sld-card')] : null, _br = _cards ? _ls.getBoundingClientRect() : null, _k = _br && _ls.offsetWidth ? _br.width / _ls.offsetWidth : 1;
        let _acc = 0;   // SLIDE-CELL-SIZE-EACH-01 — 카드 왼끝 = 앞 카드들 (폭+간격) 누적합(칸별 폭 slides[i].w · 없으면 공통 cardW · slideGeom 과 같은 식)
        const images = slides.map((sl, i) => {
          if (_cards && _cards[i]) { const r = _cards[i].getBoundingClientRect(), x = Math.round((r.left - _br.left) / _k), wv = Math.round(r.width / _k), len = Math.min(wv, Math.round(_bw - x)); return _v ? { src: sl.src, x: 0, y: Math.round((r.top - _br.top) / _k), w: _bw, h: Math.round(r.height / _k), circle: false } : { src: sl.src, x, y: 0, w: len, h: Math.round(layout.h), circle: false }; }
          const _cw = (_L * (sl.w ?? layout.cardW)) / 100;
          const p = Math.round(_acc) - (_v ? 0 : (Math.round(+el.dataset.scrollX) || 0)), len = Math.min(Math.round(_cw), _L - p);   // «스크롤 고정»(SLIDE-TEMP-HSCROLL-FIX-EXPORT-01) 자리만큼 왼쪽으로
          _acc += _cw + layout.gap;
          return _v ? { src: sl.src, x: 0, y: p, w: _bw, h: len, circle: false } : { src: sl.src, x: p, y: 0, w: len, h: Math.round(layout.h), circle: false };
        }).filter((m) => (_v ? m.y : m.x) < _L && (_v ? m.h : m.w) > 0);
        if (images.length) out.images = images;
      }
      /* Q11(현빈 261112) — 래디얼 「내용 자르기」 끔이면 clip:false(켬 = 키 없음 = 옛 바이트). ⚠️figma-renderer generic 은 아직 «안 읽는다»(G17 border 와 같은 처지). */
      if (window.clipFamily?.(el) === 'radial' && window.clipsContent?.(el) === false) out.clip = false;
      /* ★G17 그리드 «블럭 외곽선» — 키(data-block-outline)가 있을 때만 `border` 를 싣는다(없으면 JSON 바이트 그대로).
       *   값은 렌더러가 블럭 style 에 «이미 그은» 변을 그대로 읽는다(모델 해석을 여기서 다시 하지 않는다 — 두 벌 금지).
       *   ⚠️figma-renderer/sangpe_to_figma.mjs 의 generic 분기는 아직 `border` 를 «안 읽는다»(플러그인에 면별 stroke 명령 0).
       *     ⇒ 피그마 화면에 선이 나오는 것은 «미구현·미측정»이다. 여기서는 «실어 보낸다»까지만. */
      /* ★G12 블럭 배경 — 켰을 때 선은 «배경 바깥 가장자리»의 .grd-edge 가 긋고 블럭 자기 테두리는 색이 투명이다(안 A).
       *   ⇒ 선 값은 .grd-edge 에서 읽는다(렌더러가 «이미 그은» 것을 읽는 원칙 그대로 · 모델 해석 두 벌 금지). */
      const _bbg = el.classList.contains('grid-block') ? window.gridBlockBg?.(el) : null;
      const _edge = _bbg && _bbg.on ? el.querySelector(':scope > .grd-edge') : null;
      if (ds.blockOutline && el.classList.contains('grid-block') && el.style) {
        const border = {};
        const src = _edge || el;
        for (const sd of ['top', 'right', 'bottom', 'left']) {
          const st = src.style.getPropertyValue('border-' + sd + '-style');
          border[sd] = st && st !== 'none'
            ? { width: parseFloat(src.style.getPropertyValue('border-' + sd + '-width')) || 0, style: st, color: src.style.getPropertyValue('border-' + sd + '-color') }
            : null;
        }
        out.border = border;
        if (_edge) out.borderAt = 'bg-edge';   // 선이 블럭 상자가 아니라 배경 바깥 가장자리에 있다
      }
      /* ★G12 블럭 배경 — 켰을 때만 `blockBg` 를 싣는다(끄면 JSON 바이트 그대로). 읽는 문 = grid-block.js gridBlockBg(window) «하나».
       *   height = 살아 있는 그리드 상자 높이(G19 자식 포함 — 위 껍데기 높이 h 와 다르다: 배경은 자식까지 덮는다).
       *   ⚠️figma-renderer/sangpe_to_figma.mjs generic 은 아직 이것을 «안 그린다»(G17 border 와 같은 처지 · 미구현·미측정). */
      if (_bbg && _bbg.on) {
        const _live = el.id ? document.getElementById(el.id) : null;
        out.blockBg = { color: _bbg.color, opacity: _bbg.opacity, padX: _bbg.padX, padY: _bbg.padY, pos: _bbg.pos, hasImage: !!_bbg.img,
          height: Math.round((_live && _live.offsetHeight) || h || 0) };
      }
      return out;
    }
    return null;
  }

  /* ═══ ★G19 그리드 «밑» 자식 블럭 — 그리드 전용 분기 ═══════════════════════════════════════
     그리드 블럭 = [격자 껍데기(GENERIC)] + [자식 블럭들]. 자식은 «흐름 블럭»으로 그리드 «뒤»에 잇는다
     (그릇 간격 data-child-gap 만큼 gap 블럭을 앞에 하나씩 — 화면의 margin-top·flex gap 과 같은 자리).
     ⛔순회기(_walkSectionChild·_row)는 그리드 «안»으로 안 내려간다 — 그래서 여기 «한 자리»에서만 내려간다.
     _blockAll 은 _block 과 같되 그리드면 자식 블럭을 뒤에 붙여 «목록»을 돌려준다(자식 0개면 [그리드] 하나 — 옛 출력과 같다). */
  /* ★★★«자식 그릇을 ★가진 블럭»의 ★표 ★한 자리 — ★`1011t1C`(2026-10-11 · 지디 조건 ⑵).
     ★★칸: [★블럭 클래스, ★그릇 클래스, ★★안쪽 래퍼 클래스, ★간격 dataset 키(없으면 null), ★간격 기본값]
     ★★★왜 ★여기 ★또 ★표가 ★있나 — ★`js/panels/layer-panel-items.js` 의 ★`LAYER_KIDS_BOX_BY_CLASS` 와
       ★★«합치지 ★못했다». ★까닭을 ★적는다(★지디 「★못 하면 ★왜 못 하나를 ★적어라」):
         ⒤ ★레이어 표는 ★★«그릇을 찾는 ★window 함수 ★이름»을 ★든다(★살아 있는 문서 · ★런타임)
         ⒥ ★★이 표는 ★★«클래스 ★글자»를 ★든다 — ★★이 모듈은 ★★«복제된 DOM»을 ★걷고(★`el` 이 ★클론일 수 있다)
            ★그리고 ★★«안쪽 래퍼»와 ★★«간격»까지 ★필요하다. ★레이어는 ★그 둘을 ★★안 묻는다
         ⇒ ★★★두 표가 ★★«다른 물음»에 ★답한다. ★합치면 ★한쪽이 ★안 쓰는 칸을 ★들고 다닌다
       ⚠️★그래서 ★★값은 ★겹친다(★클래스 이름 ★둘). ★★한쪽을 고치면 ★★다른 쪽도 ★보라 —
         ★그 둘을 ★★한 검사가 ★같이 잰다(★`tests/dom/quote-children-figma.dom.spec.js` ＋ ★`quote-children.dom.spec.js`).
     ⛔서클(`icon-circle-block`)은 ★★이 표에 ★없다 — ★그릇이 ★★`:scope > .icb-circle > .icb-children` ★★두 단이라
       ★★«클래스 ★한 칸»으로 ★안 담긴다. ★그 자리는 ★제 분기 그대로 둔다(★이 레인에서 ★안 건드렸다). */
  const KIDS_SHELL_BY_CLASS = [
    ['grid-block',  'grd-children', 'grd-inner', 'childGap', 24],   /* G19 */
    ['quote-block', 'qt-children',  'qt-inner',  null,        0],   /* ★1011t1C — ★간격 키가 ★없다 ⇒ ★화면도 ★0 이다
                                                                        (★`css/editor-blocks.css` 의 ★`.qt-children` 절이 ★간격을 ★안 준다 — ★실측) */
  ];
  const _kidsSpecOf = (el) => (el && el.classList)
    ? (KIDS_SHELL_BY_CLASS.find(([c]) => el.classList.contains(c)) || null) : null;
  /** ★★그 블럭이 ★자식 그릇을 ★가질 ★꼴인가 — ⛔클래스를 ★손으로 ★적지 ★마라. */
  const _hasKidsShell = (el) => !!_kidsSpecOf(el);
  /** ★그릇 — ★없으면 ★`null`(★자식 0개면 ★옛 출력과 ★같은 결과가 된다). */
  function _kidsBoxOf(el) {
    const spec = _kidsSpecOf(el);
    if (!spec) return null;
    for (const ch of el.children) if (ch.classList && ch.classList.contains(spec[1])) return ch;
    return null;
  }
  /** ★★안쪽 래퍼 — ★«껍데기 높이»를 ★그것으로 ★잰다(★상자엔 ★자식이 ★들어 있다). */
  const _kidsInnerSel = (el) => { const s = _kidsSpecOf(el); return s ? `:scope > .${s[2]}` : null; };
  /** ★그릇 간격 — ★표의 ★키·기본값에서. ★★키가 ★`null` 이면 ★★항상 ★기본값이다. */
  function _kidsGap(el) {
    const spec = _kidsSpecOf(el);
    if (!spec) return 0;
    const [, , , key, dflt] = spec;
    if (!key) return dflt;
    const raw = el.dataset?.[key];
    const n = Number(raw);
    return (raw !== undefined && raw !== '' && Number.isFinite(n)) ? Math.max(0, Math.min(80, Math.round(n))) : dflt;
  }
  let _frameBlockFn = null;   // _section 이 자기 _frameBlock 을 걸어 둔다(자식 중 자유배치 프레임용)
  /** 그릇 «한 자식»(row · gap · 글자 래퍼 · 흐름/자유 프레임 · 맨몸 블럭) → 블럭 목록. */
  function _flowKidBlocks(kid, ps) {
    if (!kid || kid.nodeType !== 1 || !kid.classList || kid.classList.contains('drop-indicator')) return [];
    if (kid.classList.contains('row')) return _row(kid, ps);
    if (kid.classList.contains('gap-block')) return [{ type: 'gap', height: parseFloat(kid.style.height) || 50 }];
    if (kid.classList.contains('frame-block')) {
      if (kid.dataset.freeLayout === 'true' && _frameBlockFn) return [_frameBlockFn(kid)];
      const out = [];
      _blockChildren(kid).forEach(b => out.push(..._blockAll(b, ps)));
      kid.querySelectorAll(':scope > .frame-block').forEach(n => out.push(..._flowKidBlocks(n, ps)));
      return out;
    }
    return _isContentBlock(kid) ? _blockAll(kid, ps) : [];
  }
  /** 그리드의 자식 블럭 — [{dy, blocks}] (dy = 그리드 윗변에서 그 자식 윗변까지, 캔버스 px · 살아 있는 문서에서 잼). */
  function _gridKidBlocks(grid, ps) {
    const box = _kidsBoxOf(grid);
    if (!box) return [];
    const liveGrid = grid.id ? document.getElementById(grid.id) : null;
    const gr = liveGrid ? liveGrid.getBoundingClientRect() : null;
    const z = liveGrid && liveGrid.offsetWidth ? (gr.width / liveGrid.offsetWidth) || 1 : 1;
    const out = [];
    [...box.children].forEach(kid => {
      const blocks = _flowKidBlocks(kid, ps);
      if (!blocks.length) return;
      const lk = kid.id ? document.getElementById(kid.id) : null;
      const dy = (gr && lk) ? Math.round((lk.getBoundingClientRect().top - gr.top) / z) : null;
      out.push({ dy, blocks });
    });
    return out;
  }
  /** _block + 그리드면 자식 블럭을 «흐름»으로 뒤에 잇는다(간격 gap 블럭 포함). */
  function _blockAll(el, ps) {
    const parsed = _block(el, ps);
    if (!parsed) return [];
    if (!_hasKidsShell(el)) return [parsed];   /* ★표 한 자리에서 */
    const kids = _gridKidBlocks(el, ps);
    if (!kids.length) return [parsed];
    const gap = _kidsGap(el);
    const out = [parsed];
    kids.forEach(k => { if (gap > 0) out.push({ type: 'gap', height: gap }); out.push(...k.blocks); });
    return out;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     순회 판정 — ★명부가 아니라 «성질»로 잡는다.

     ⛔왜 바꿨나 (2026-09-09 실측)
       순회 셀렉터가 «손으로 적은 명부» 네 벌이었고 이미 서로 어긋나 있었다
       (row 직속 18개엔 canvas-block 이 없고, 섹션 직속 18개엔 gap-block 이 없었다. 합집합 19).
       그런데 핸들러 `_block` 은 «GENERIC 폴백»(위 787줄)이 있어 이미 성질로 짜여 있다 —
       classList 중 `-block` 으로 끝나는 게 하나라도 있으면 잡는다.
       ⇒ 결함은 「핸들러는 멀쩡한데 순회가 거기까지 못 간다」였다.
         js/ 가 노출하는 add*Block 38종 중 «11종»이 row 안에서 이 명부에 없어
         `{"columns":[]}` 빈 껍데기로 나갔다(bridge·grid·infocard·innercard·icon-text·joker·vector…).

     ★그래서 순회를 핸들러에 «맞춘다» — 같은 판정을 쓴다.
       ⛔네 벌을 «한 곳으로 모으기만» 하면 안 된다. 모아도 그 한 곳이 손 명부면
         20번째 블록이 생기는 날 또 샌다. 명부는 «제외»에만 쓴다 — 제외는 짧고,
         한 줄마다 «왜»를 적을 수 있다.
     ═══════════════════════════════════════════════════════════════════════ */

  /* 제외 — 「-block 으로 끝나지만 _block() 에 넘기면 «안» 되는 것」. 각 줄에 이유가 붙는다.
     ⛔여기에 이유 없이 한 줄 더하면 그 종은 조용히 다시 샌다. 늘리려면 이유를 적어라. */
  const _TRAVERSE_SKIP = {
    // 자기 «전용 분기»가 이미 있다 — 여기서도 집으면 이중 처리되고, 게다가 GENERIC 폴백이
    // 프레임 구조(자식·좌표·free-layout)를 납작한 껍데기로 뭉갠다.
    'frame-block': '전용 분기(_processFrameBlock / _frameBlock)가 자식까지 내려간다',
    'group-block': '전용 분기(.group-inner > .row)가 안쪽 row 를 따로 돈다',
    // 컨테이너지 콘텐츠가 아니다. 섹션을 블록으로 집으면 자기 자신을 삼킨다.
    'section-block': '섹션 컨테이너 — 콘텐츠 블록이 아니다',
    /* ★뿌리를 «섹션 직속»까지 넓히면서 새로 필요해진 제외 (2026-09-09).
       어노테이션은 «편집 주석»이지 산출물이 아니다 — 짐작이 아니라 실물 근거가 있다:
       market-merge.js:29 의 normSection 이 .section-label·.section-toolbar·.variation-badge
       와 «같은 줄»에서 .annotation-block 을 지운다. 즉 이 레포는 이미 이걸 «내용이 아님»
       으로 판정하고 있다. 그 판정을 여기서도 따른다. */
    /* ★★★2026-10-24 — ★`'annotation-block'` 을 ★★★뺐다. ★★현빈 ★결정.
       ★★현빈 원문 : 「★왜 ★다르게 ★보냐 · ★★★똑같이 ★해 · ★다른 ★블록처럼」
       ⇒ ★★어노테이션(펜 주석)·치수선을 ★★★다른 블록과 ★★동일 ★취급한다.
         ★Figma JSON · 마켓 비교 · 저장 · 내보내기 ★★전부 ★같게.
       ★★★그리고 ★위 ★주석의 ★까닭이 ★★★죽었다 —
         ★그 까닭은 「★`market-merge.js:29` 가 ★이미 ★«내용 아님»으로 ★판정했다」인데
         ★★★그 줄도 ★★오늘 ★같이 ★고쳤다(★같은 결정) ⇒ ★★기댈 ★근거가 ★없다.
         ★★261024 에 ★`capture-safety` 가 ★★이미 ★그 판정을 ★뒤집었고
         (★현빈 261022 ⒝ 「★최종 이미지에 ★보인다」) ★★적대적 ⒠ 가
         「★★근거가 ★사라졌는데 ★결과는 ★남아 ★있다」로 ★★잡아 ★줬다.
       ★★⇒ ★★위 ★긴 주석은 ★★«역사 문장»이라 ★★그대로 ★둔다(★그때의 ★까닭이다).
         ⛔그 아래 ★한 줄만 ★★걷었다. ★★닫힌 이름 = `ANNOT-STILL-SKIPPED-IN-FIGMA-JSON-01`
       ★재는 자 = `tests/dom/annot-same-as-other-blocks.dom.spec.js` (★양성대조 — ★★«나온다»가 ★참) */
    'qa-block': 'admin QA 전용 체크리스트 — 콘텐츠가 아니라 작업 메타데이터다(export-image.js 와 같은 원칙)',
  };

  /** 핸들러(_block GENERIC 폴백)와 «같은» 판정 + 이유 붙은 제외. */
  function _isContentBlock(el) {
    if (!el || el.nodeType !== 1 || !el.classList) return false;
    const cls = [...el.classList];
    if (!cls.some(c => c.endsWith('-block'))) return false;
    return !cls.some(c => _TRAVERSE_SKIP[c]);
  }
  /** 직속 자식 중 «콘텐츠 블록»만. 네 자리가 전부 이걸 쓴다. */
  function _blockChildren(parent) {
    return parent ? [...parent.children].filter(_isContentBlock) : [];
  }

  function _row(rowEl, ps) {
    /* ★「직속 블록 «이냐» 컬럼 «이냐»」의 갈림길을 없앴다 (2026-09-09).
       ⛔예전엔 둘 중 하나만 골랐다. 그래서 «둘 다 있는» row 에서 한쪽이 통째로 사라졌다.
         실측 — row 안에 canvas-block(직속) + col>text 를 같이 두면:
           고치기 전(canvas 특례) : ["card-grid"]  ← col 의 text 가 사라진다
           특례만 지웠을 때       : ["text"]       ← 직속 canvas 가 사라진다
         ⇒ 어느 쪽도 맞지 않았다. 둘 다 모은다.
       ★그리고 여기서 옛 `directCanvas` 특례(`:scope > .canvas-block` 을 «따로» 집어
         그것만 돌려주던 자리)를 지웠다. 이제 canvas-block 은 _blockChildren 이 «성질»로
         잡으므로 중복이고, 남겨 두면 다음 사람이 「특례가 필요한 자리」로 읽는다.
         (그 특례가 명부에 canvas-block 이 «없다는 사실»을 오래 가려 주고 있었다.) */
    const toBlocks = (els) => {
      const out = [];
      els.forEach(b => out.push(..._blockAll(b, ps)));   // G19 — 그리드면 자식 블럭이 뒤에 붙는다(자식 0개면 _block 과 같다)
      return out;
    };

    const directBlocks = toBlocks(_blockChildren(rowEl));
    const colEls = [...rowEl.children].filter(c => c.classList && c.classList.contains('col'));
    if (!colEls.length) return directBlocks;

    const cols = colEls.map(col => ({
      width: parseInt(col.dataset.width) || 100,
      blocks: toBlocks(_blockChildren(col)),
    }));
    // stack(단일 컬럼) → blocks 직접 반환, 멀티컬럼 → { columns }
    const colPart = (cols.length === 1) ? cols[0].blocks : [{ columns: cols }];
    return [...directBlocks, ...colPart];
  }

  function _section(secEl, ps) {
    const inner = secEl.querySelector('.section-inner');
    if (!inner) return null;

    // 섹션 인라인 스타일에서 label CSS 변수 추출 (DOMParser 환경에서도 동작)
    const labelBg     = secEl.style.getPropertyValue('--preset-label-bg').trim()     || '#111111';
    const labelColor  = secEl.style.getPropertyValue('--preset-label-color').trim()  || '#ffffff';
    const labelRadius = parseFloat(secEl.style.getPropertyValue('--preset-label-radius')) || 8;
    const psEx = { ...ps, labelBg, labelColor, labelRadius };

    const blocks = [];
    _frameBlockOfSection = _frameBlock;   // 위 머리말 — 이 섹션의 psEx 로
    /* shortcut: 흐름 프레임은 Figma 노드가 없다(자식이 섹션에 납작하게 깔림) ⇒ 그 프레임 불투명도만 자식에 곱해 싣는다
       (겹침 없는 흐름이라 그림은 같다 · 흐름 프레임이 노드를 갖게 되면 노드에 싣고 곱셈을 걷는다). */
    function _processFrameBlock(fb, mul = 1) {
      const m = mul * (_opacityOf(fb) ?? 1);
      /* FIGMA-FLOW-FRAME-GAP-01(0.9.13 · 대성 261126) — 펴는 흐름 프레임의 «자식 사이 간격»(flex column gap · 저장 data-gap → style.gap)을 gap 블럭으로 · 차례 = DOM 차례(앞 판: 직속 블럭 먼저 · 안 프레임 뒤)
         간격 = 살아 있는 요소의 계산값(배율 무관 CSS px) · flex 세로일 때만(블럭 꼴이면 gap 이 안 그려짐) · 살아 있는 요소가 없으면(복제본) 인라인 값 */
      const _live = (fb.id && typeof document !== 'undefined' && document.getElementById(fb.id)) || fb, _cs = typeof getComputedStyle === 'function' ? getComputedStyle(_live) : {};
      const gap = _cs.display ? (/flex/.test(_cs.display) && /^column/.test(_cs.flexDirection) ? parseFloat(_cs.rowGap) || 0 : 0) : (parseFloat(fb.style.rowGap) || 0);
      let n = 0;
      [...fb.children].forEach(c => {
        const at = blocks.length;
        if (c.classList.contains('frame-block')) { if (c.dataset.layout === 'grid') blocks.push(_frameBlock(c)); else _processFrameBlock(c, m); }   // 그리드 호스트 = 노드 하나(P2 ③ · 9470 · C7c merge 로 DOM 차례 고리 안에 옮겨 심음)
        else if (_isContentBlock(c)) _blockAll(c, psEx).forEach(x => {   // G19 — 그리드면 자식 블럭까지
          if (m < 1 && x.type !== 'gap') x.opacity = Math.round((x.opacity ?? 1) * m * 1000) / 1000;
          blocks.push(x);
        });
        if (blocks.length === at) return;
        if (n++ && gap > 0) blocks.splice(at, 0, { type: 'gap', height: gap });
      });
    }
    // free-layout 프레임: 절대배치 구조 보존(높이·배경·자식 위치) → 렌더 충실도↑.
    /* 그리드 호스트(frame-grid.js · P2 ③) — 흐름 프레임 길(_processFrameBlock)은 칸을 섹션 흐름으로 «펴서» 세로로 쌓았고,
       자유 프레임 안이면 _frameBlock 이 칸을 모두 0,0 에 포갰다. ⇒ 호스트 = 자유 프레임 노드 · 칸 = 그 안 자유 프레임(살아 있는 배치 자리) ·
       칸 안 = 칸 안 자리(offsetLeft/Top — 줌 transform 무관 · 호스트·칸은 position:relative 라 offsetParent 가 곧 그 그릇).
       내보내기는 파싱한 사본에서 돌 수 있다 ⇒ 자리는 «같은 id 의 살아 있는 요소»로 잰다(없으면 세로로 쌓아 둠 — 빠지지는 않게). */
    function _gridHostBlock(fb) {
      const live = (el) => (el && el.id && document.getElementById(el.id)) || null;
      const box = (el, i, acc) => { const L = live(el); return L ? { x: L.offsetLeft, y: L.offsetTop, w: L.offsetWidth, h: L.offsetHeight } : { x: 0, y: acc, w: 0, h: 0 }; };
      const node = (el, kidsOf) => {
        const L = live(el);
        const out = { type: 'frame', id: el.id || '', width: L ? L.offsetWidth : (parseInt(el.dataset.width) || null), height: L ? L.offsetHeight : 0,
          bg: el.dataset.bg || '', radius: parseInt(el.dataset.radius) || 0, free: true, children: [] };
        /* 0.9.14 71행 칸 몫 — 배경 그림 키 둘. _frameBlock(태양 a4c5dfab1)과 «같은 식»(원문 src · 없음·자리표시 = 키 0 = 옛 바이트) — 렌더러 frame 갈래가 그대로 그린다 */
        if (el.dataset.bgImg && el.dataset.bgImgEmpty !== '1') { out.bgImg = el.dataset.bgImg; out.bgSize = el.dataset.bgSize || 'cover'; }
        let acc = 0;
        kidsOf(el).forEach((c, i) => {
          const b = box(c, i, acc);
          const inner = kidsOf === _cellKids ? _cellChild(c, b) : node(c, _cellKids);
          if (inner) { out.children.push({ x: b.x, y: b.y, w: b.w || out.width || 716, block: inner }); acc = b.y + b.h; }
        });
        return out;
      };
      /* 칸 안 한 단위 → 노드. 미카사 실기(261124): 글자 틀을 _frameBlock 에 넣으면 «흐름» 글자 틀이라 높이 0·폭 null 프레임이 되고
         그 안 글은 섹션 기준 폭(716)으로 나와 칸 밖에서 잘렸다(Clip). ⇒ 글자 틀은 «벗겨» 글 블럭을 칸 기준 자리·폭으로 바로 놓는다
         (자유 프레임 갈래와 같은 꼴: 글 padding 0). 그 밖 프레임은 살아 있는 폭·높이로 메운다(흐름 프레임은 dataset 크기가 없다). */
      const _cellChild = (c, b) => {
        if (c.classList.contains('frame-block') && c.dataset.textFrame === 'true') {
          const tb = c.querySelector(':scope > .text-block');
          const t = tb ? _block(tb, psEx) : null;
          if (t) { t.padding = { top: 0, right: 0, bottom: 0, left: 0 }; if (b.w) t.liveWidth = b.w; if (b.h && !(t.height > 0)) t.height = b.h; t.noClip = true; }   // noClip — 렌더러 글 상자(모든 글에 씌우는 `<variant>_<id>` 프레임) 자르기 끔: 칸에 꼭 맞게 놓여 Figma 에서 글을 늘리면 잘렸다(미카사 재실기 ③c)
          return t;
        }
        if (c.classList.contains('frame-block')) {
          const f = _frameBlock(c);
          if (f && f.type === 'frame') { if (!(f.width > 0) && b.w) f.width = b.w; if (!(f.height > 0) && b.h) f.height = b.h; }
          return f;
        }
        return _block(c, psEx);
      };
      const _cells = (h) => [...h.children].filter((k) => k.dataset && k.dataset.gridCell === 'true');
      /* 12675 — 칸에 넣은 에셋은 .row 감싸개째 들어온다(넣기 길 = 보통 프레임과 같음). row 를 _block 에 주면 GENERIC 상자로 떨어져 그림이 빠졌다 ⇒ row 는 벗겨 안 블럭을 칸 단위로.
         shortcut: row > .col(멀티 카드) 는 한 겹만 벗긴다 — 칸 안 .col 이 실제로 생기면 _row 꼴로 넓힐 때. */
      const _cellKids = (k) => [...k.children].flatMap((c) => (c.classList.contains('row') ? [...c.children] : [c])).filter((c) => !c.classList.contains('drop-indicator'));
      const out = node(fb, _cells);
      out.children.forEach((c) => { c.block.noClip = true; });
      /* 110(샤샤 #10) — Clip content 켬 칸 = Figma 도 자름(렌더러가 clip:true 를 noClip 보다 먼저 봄) · 꺼짐 칸 = 키 0(옛 바이트) */
      out.children.forEach((c) => { const k = c.block.id && _cells(fb).find((x) => x.id === c.block.id); if (k && window.clipKeyOn?.(k)) c.block.clip = true; });
      /* 12800 — 칸 프레임 Figma 레이어 이름 = 보이는 이름(A•1 · 사용자 이름) · 칸만(렌더러는 noClip 칸에서만 name 을 씀 = 다른 프레임 바이트 0) */
      if (window.frameGridCellDisplayName) out.children.forEach((c) => { const k = c.block.id && _cells(fb).find((x) => x.id === c.block.id); if (k) c.block.name = window.frameGridCellDisplayName(k); });
      /* P2 D4 칸 선 — Figma 엔 그리드 선이 없다 ⇒ 선 하나 = 칠한 사각형 프레임 노드(PLAN ②-4) · 자는 화면 층과 같은 frameGridLineRects.
         shortcut: 점선·파선도 실선 사각형으로 나간다 — Figma 점선이 필요해지면 렌더러에 stroke 선 노드를 더할 때. */
      const _rect = (x, y, w, h, color) => (w > 0 && h > 0 ? { x, y, w, block: { type: 'frame', id: '', name: 'grid-line', width: w, height: h, bg: color, radius: 0, free: true, children: [] } } : null);
      const _L = live(fb);
      (_L && window.frameGridLineRects ? window.frameGridLineRects(_L) : []).forEach((r) => {
        const rs = r.kind === 'rule' ? [_rect(r.x, r.y, r.w, r.h, r.color)]
          : [r.sides[0] && _rect(r.x, r.y, r.w, r.bw, r.color), r.sides[1] && _rect(r.x + r.w - r.bw, r.y, r.bw, r.h, r.color),
             r.sides[2] && _rect(r.x, r.y + r.h - r.bw, r.w, r.bw, r.color), r.sides[3] && _rect(r.x, r.y, r.bw, r.h, r.color)];
        rs.filter(Boolean).forEach((n) => out.children.push(n));
      });   // ③d — 칸 프레임 자르기 끔: 앱은 칸이 내용만큼 자라 글을 안 자른다(행 track auto/최소 px) · Figma 칸은 고정 크기라 켜 두면 앱과 다르다(미카사 재실기 2)
      /* 0.9.16 카드 목록 r8 X1 — Figma 레이어 이름 = 레이어 줄 이름(Cards › Card N › Image · Label › Title · Body) · 카드 목록만(다른 그리드 바이트 0) */
      if (fb.classList.contains('cardlist-block')) {
        const _nm = (n) => { if (!n || typeof n !== 'object') return; if (n.type && n.id && !n.name) { const e = n.id === fb.id ? fb : fb.querySelector(`[id="${n.id}"]`); if (e?.dataset.layerName) n.name = e.dataset.layerName; } Object.values(n).forEach(_nm); };
        _nm(out);
      }
      return out;
    }
    function _frameBlock(fb) {
      if (fb.dataset && fb.dataset.layout === 'grid') return _gridHostBlock(fb);
      // ★0919 QA: 폭 = 캔버스에서 «보이는» 폭. dataset.width(860)인데 max-width:100% 로 716 에 눌린 프레임이
      //   Figma 에선 860 으로 나갔다. 지금 페이지의 살아 있는 요소가 있으면 그 layout 폭(줌 transform 무관)이 더 좁을 때 그걸 쓴다.
      const _liveFb = fb.id ? document.getElementById(fb.id) : null;
      const _liveW = _liveFb && _liveFb.offsetWidth ? _liveFb.offsetWidth : 0;
      // dataset.width 가 '100%'(⌘G 섹션레벨 그룹)면 parseInt 가 100(px)으로 읽혀 Figma 에서 100px 폭이 됐다 → 실폭(없으면 null=가용폭)
      const _dsPct = /%\s*$/.test(String(fb.dataset.width || ''));
      const _dsW = _dsPct ? null : (parseInt(fb.dataset.width) || null);
      const w = _dsPct ? (_liveW || null) : ((_dsW && _liveW && _liveW < _dsW) ? _liveW : _dsW);
      const h = parseInt(fb.dataset.height) || parseFloat(fb.style.height) || 0;
      const free = fb.dataset.freeLayout === 'true';
      const children = [];
      [...fb.children].forEach(c => {
        const x = parseFloat(c.style.left) || 0;
        const y = parseFloat(c.style.top) || 0;
        const cwRaw = (c.style.width || '').trim();
        const cw = cwRaw.endsWith('%') ? Math.round((parseFloat(cwRaw) / 100) * (w || 716)) : (parseFloat(cwRaw) || (w || 716));
        let innerB = c.classList.contains('frame-block') ? _frameBlock(c) : _block(c, psEx);
        if (innerB) {
          if (free && innerB.type === 'text') innerB.padding = { top: 0, right: 0, bottom: 0, left: 0 };
          children.push({ x, y, w: cw, block: innerB });
          /* G19 — 자유배치 프레임 안 그리드의 «밑» 자식: 같은 x, y = 그리드 y + 살아 있는 문서에서 잰 dy. */
          const _g = _hasKidsShell(c) ? c
            : (c.classList.contains('row') ? [...c.children].find(_hasKidsShell) || null : null);   /* ★표 한 자리에서 */
          if (_g) _gridKidBlocks(_g, psEx).forEach(k => k.blocks.forEach(b => children.push({ x, y: y + (k.dy ?? 0), w: cw, block: b })));
        }
      });
      const _bg = fb.dataset.bg || '';
      const out = { type: 'frame', id: fb.id || '', width: w, height: h,
               bg: _bg, radius: parseInt(fb.dataset.radius) || 0, free, children, ..._fh(fb) };
      { const _cr = globalThis.cornerRadii?.readCorners(fb.dataset, 'radius', fb.dataset.radius); if (_cr) out.corners = _cr; }   // 모서리 따로(7-3) — 켰을 때만 실음(꺼짐 = 옛 JSON 그대로)
      { const _op = _opacityOf(fb); if (_op != null) out.opacity = _op; }   // ★A4 — 프레임 노드 제 값(자식은 제 노드에 따로)
      /* 71행 FIGMA-FRAME-BG-IMAGE-MISSING-01 — 프레임 배경 그림(prop-frame 이 쓰는 dataset.bgImg = 원문 src · data: 또는 goya-asset:// · url() 안 씌움) + 맞춤(bgSize)
         그림 없음·자리표시(bgImgEmpty)면 키 0(옛 바이트) · goya-asset 은 buildFigmaExportJSONInlined 후처리가 data URI 로 · 그리드 칸(_gridHostBlock)도 같은 식(대성 몫) */
      if (fb.dataset.bgImg && fb.dataset.bgImgEmpty !== '1') { out.bgImg = fb.dataset.bgImg; out.bgSize = fb.dataset.bgSize || 'cover'; if (fb.dataset.bgPos) out.bgPos = fb.dataset.bgPos; }   // 0.9.13 288 — 끌어 옮긴 자리(배경이미지 편집 · 없으면 키 없음 = 옛 바이트)
      { const _bd = _strokeBorderOut(fb.dataset, parseInt(fb.dataset.borderWidth) || 0, fb.dataset.borderColor || '', fb.dataset.borderStyle || 'solid'); if (_bd) out.border = _bd; }   // 표준 Stroke 4-3 — 프레임 테두리(굵기 0 = 안 실음)
      // ★0919 QA: 배경 그라데이션 → 모델(렌더러가 set_gradient 로 칠함). 예전엔 렌더러가 CSS 문자열에서 «처음 나오는 rgba()»
      //   를 단색으로 칠해 가운데 스탑 색 한 가지가 됐다.
      if (/gradient\s*\(/i.test(_bg)) {
        const g = parseGradient(_bg);
        if (g && Array.isArray(g.stops) && g.stops.length >= 2) out.bgGradient = { type: g.type, angle: g.angle, stops: g.stops };
      }
      /* 미카사 110 🟥 — 그림자 켠 도형의 «껍데기» 프레임은 캔버스가 안 자른다(css/editor-blocks.css t13B-01 · t13B-05 :has(> .shape-block[data-fx-shadow="on"|data-fx-shadows]) overflow visible).
         Figma 도 같게: clip:false(렌더러가 frame_ clipsContent false). 판정 = 그 직속 도형 + 살아 있는 계산값 visible(껍데기에 자르기를 명시로 켠 !important 는 이긴다) · 그 밖 프레임 = 키 0(옛 바이트). */
      if (_liveFb && _liveFb.querySelector(':scope > .shape-block[data-fx-shadow="on"], :scope > .shape-block[data-fx-shadows]') && getComputedStyle(_liveFb).overflowY === 'visible') out.clip = false;
      return _withFx(fb, out);   // FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 — 떠 있는(free-layout) 프레임 그림자 · 흐름 프레임은 펴져 노드가 없다(적음)
    }
    /* G19 — 떠 있는(오버레이) 그리드의 «밑» 자식도 떠 있는 블럭으로: 같은 x, y = 그리드 y + dy(살아 있는 문서에서 잼). */
    function _pushFloatingGridKids(el, parsed) {
      if (!_hasKidsShell(el)) return;   /* ★표 한 자리에서 */
      _gridKidBlocks(el, psEx).forEach(k => k.blocks.forEach(b => {
        blocks.push({ ...b, floating: true, x: parsed.x, y: parsed.y + (k.dy ?? 0) });
      }));
    }
    _frameBlockFn = _frameBlock;   // G19 — 그리드 자식 중 자유배치 프레임은 이 섹션의 _frameBlock 으로
    /* ★.section-merged-part(합쳐 넣은 아래 섹션의 몸)는 «투명하게» 통과한다.
       이 화이트리스트에 안 걸리면 자식을 내려가 보지도 않고 버려서, 합친 섹션을
       내보내면 아래쪽 몸이 «조용히» 통째로 사라진다(에러도 경고도 없다). */
    const _walkSectionChild = (child) => {
      if (child.classList.contains('section-merged-part')) {
        [...child.children].forEach(_walkSectionChild);
        return;
      }
      if (child.classList.contains('row')) {
        _row(child, psEx).forEach(b => blocks.push(b));
      } else if (child.classList.contains('group-block')) {
        child.querySelectorAll(':scope > .group-inner > .row').forEach(r => {
          _row(r, psEx).forEach(b => blocks.push(b));
        });
      } else if (child.classList.contains('gap-block')) {
        blocks.push({ type: 'gap', height: parseFloat(child.style.height) || 50 });
      } else if (child.classList.contains('frame-block')) {
        if (child.dataset.freeLayout === 'true' || child.dataset.layout === 'grid') blocks.push(_frameBlock(child));   // + 그리드 호스트(P2 ③)
        else _processFrameBlock(child);
      } else if (_isContentBlock(child)) {
        // section-inner 직속 콘텐츠 블록(row/frame 미포함) — 드롭 방지. G19 — 그리드면 자식 블럭까지.
        _blockAll(child, psEx).forEach(x => blocks.push(x));
      }
    };
    [...inner.children].forEach(_walkSectionChild);

    /* ═══ ★순회의 «뿌리»는 .section-inner 하나가 아니다 ═══════════════════════
       ⛔2026-09-09 까지 이 순회는 `[...inner.children]` «만» 돌았다. 그런데 플로팅 블록
         (zoom·sticker·gradient…)은 .section-block «직속»에 position:absolute 로 산다
         — `sec.appendChild(block)` (sticker-block.js:558 · zoom-block.js:411 ·
         gradient-block.js:150, 셋 다 「섹션 직접 자식 (absolute → 섹션 기준)」이라 적혀 있다).
         ⇒ .section-inner 의 «형제»라서 방문 «대상 자체»가 아니었다.
       ★그래서 셀렉터를 아무리 «성질»로 바꿔도 이 부류엔 닿지 않는다. 뿌리를 넓혀야 닿는다.
         (같은 뿌리에서 PNG 쪽은 「섹션 높이에 기여를 안 해 잘린다」로 나타난다 — 별건.)

       ⛔셋을 «이름»으로 적지 않는다. 그러면 네 번째 플로팅 블록이 생기는 날 조용히 빠진다
         — 오늘 이 병이 난 이유가 정확히 그것이다. 「.section-inner 가 아닌 섹션 직속
         콘텐츠 블록」이라는 «구조»로 집는다.

       ⚠️FIGMA_ENABLED=false 이던 시절(globals.js:50 · index.html 킬스위치)에 이 부류가
         통째로 빠져 있었다. 다음 런칭에 「한 글자」로 켜질 때 바로 맞아야 한다. */
    [...secEl.children]
      // ⛔오버레이(플로팅)는 아래 «전용 분기»가 좌표규약(offsetX/offsetY)까지 맞춰 집는다 —
      //   여기서도 집으면 에셋 오버레이가 두 번 실린다(.asset-block 은 콘텐츠 블록이다).
      .filter(c => c !== inner && c.dataset?.overlayBlock !== 'true' && _isContentBlock(c))
      .forEach(fc => {
        const parsed = _block(fc, psEx);
        if (!parsed) return;
        /* ★좌표를 «같이» 싣는다 — 순서만 넣으면 위치가 사라진다.
           ★출처는 dataset.x/y 다. style.left/top 은 «캔버스 절대 y»가 들어가 있을 수 있다
             (zoom-block.js:227 실측: 섹션 간 드래그 뒤 dataset.y=114 인데 style.top=960,
              차이 846 = 그 섹션의 offsetTop). dataset 이 단일 진실원이고 style 은 그걸 되읽어 쓴다.
           ⇒ dataset 을 먼저 보고, 없을 때만 style 로 떨어진다. */
        const dx = fc.dataset.x, dy = fc.dataset.y;
        parsed.floating = true;
        parsed.x = (dx !== undefined && dx !== '') ? (parseFloat(dx) || 0) : (parseFloat(fc.style.left) || 0);
        parsed.y = (dy !== undefined && dy !== '') ? (parseFloat(dy) || 0) : (parseFloat(fc.style.top)  || 0);
        blocks.push(parsed);
        _pushFloatingGridKids(fc, parsed);
      });

    /* ★오버레이(플로팅) 텍스트 — js/props/prop-text-wireup-overlay.js 의 _enterOverlay 가
       `sec.appendChild(posEl)` 로 심는 posEl 은 .text-block 이 아니라 그 «래퍼»
       .frame-block[data-text-frame="true"] 다(텍스트는 항상 이 래퍼에 담겨 만들어진다 —
       block-factory.js:1389). 위 순회는 frame-block 을 통째로 제외한다(_TRAVERSE_SKIP —
       「전용 분기(_processFrameBlock/_frameBlock)가 자식까지 내려간다」는 이유인데, 그 전용
       분기는 «inner.children 을 도는 _walkSectionChild»에서만 불린다. 이 래퍼는 inner 의
       형제(섹션 직속)라 그 순회를 타지 않는다 ⇒ 어느 쪽에도 안 걸려 통째로 드롭됐다
       (2026-09-15 실측: 오버레이로 전환만 해도 내보내기에서 사라진다 — 프레임 드롭과 무관).
       ★위치 출처는 dataset.x/y 가 아니라 dataset.offsetX/offsetY 다(다른 키 — _enterOverlay
       가 이 키에 쓴다, prop-text-wireup-overlay.js:73-74). style.left/top 은 항상 최신이므로
       폴백으로 쓴다. */
    [...secEl.children]
      /* ★2026-09-20(0920b-overlay-extend) — 판정을 «타입 비의존»으로 넓혔다. 도형 오버레이의
         posEl 은 자유배치 «래퍼 프레임»이라 _TRAVERSE_SKIP['frame-block'] 에 걸려 위 순회에서도
         빠진다 ⇒ 안 넓히면 도형을 오버레이로 띄우는 순간 Figma 내보내기에서 «조용히» 사라진다
         (화면엔 멀쩡해 가장 늦게 발견되는 부류). 에셋 오버레이는 위 순회에 걸리긴 하지만
         좌표를 dataset.x/y 에서 찾아 offsetX/offsetY 를 못 읽는다 — 여기로 모은다.
         ⚠️data-text-frame 조건은 «or» 로 남긴다: 옛 프로젝트에 overlayBlock 없이 섹션 직속으로
           남은 텍스트프레임이 있어도 예전처럼 실린다(회귀 0). */
      .filter(c => c !== inner && (
        c.dataset?.overlayBlock === 'true'
        || (c.classList.contains('frame-block') && c.dataset.textFrame === 'true')))
      .forEach(tf => {
        // 래퍼면 안쪽 콘텐츠 블록, 아니면(에셋 등) 자기 자신. 이름 목록이 아니라 구조로 집는다.
        const tb = tf.classList.contains('frame-block')
          ? (tf.querySelector('.text-block') || tf.querySelector('.shape-block'))
          : tf;
        if (!tb) return;
        /* 234 공용 ③(묶음 B qa) — 떠 있는 갈래도 «내용 아님» 제외(_TRAVERSE_SKIP 의 qa-block 등)를 지킨다 · 구조 키(frame·group·section)는 이 갈래가 직접 푸는 것이라 뺀다 */
        if ([...tb.classList].some(c => _TRAVERSE_SKIP[c] && !['frame-block', 'group-block', 'section-block'].includes(c))) return;
        const parsed = _block(tb, psEx);
        if (!parsed) return;
        const dx = tf.dataset.offsetX, dy = tf.dataset.offsetY;
        parsed.floating = true;
        parsed.x = (dx !== undefined && dx !== '') ? (parseFloat(dx) || 0) : (parseFloat(tf.style.left) || 0);
        parsed.y = (dy !== undefined && dy !== '') ? (parseFloat(dy) || 0) : (parseFloat(tf.style.top)  || 0);
        blocks.push(parsed);
        _pushFloatingGridKids(tb, parsed);
      });

    const bgColor = secEl.style.backgroundColor || '';
    const bgImgRaw = _sectionBgImgRaw(secEl);   // ★245 — 레이어 → style → data-bg-img(정본) 한 자리
    // 섹션 배경: 이미지(data URI 또는 goya-asset://) / 그라디언트 / 솔리드 분기
    // ★goya-asset URL은 buildFigmaExportJSONInlined 후처리에서 data URI로 치환된다.
    let bgImage = '';
    const urlM = /url\(["']?((?:data:image|goya-asset:\/\/)[^"')]+)["']?\)/.exec(bgImgRaw);
    if (urlM) bgImage = urlM[1];
    const isGradient = /gradient/.test(bgImgRaw) && !urlM;
    // 섹션 실제 렌더색을 라이브 getComputedStyle로 읽는다 — .section-block{background:#fff}
    // 클래스 때문에 흰 섹션(74개)이 흰색으로 잡힌다. 진짜 투명한 섹션만 페이지배경(ps.bg)으로 채운다.
    // (예전엔 inline bg만 보고 흰 섹션에 ps.bg(회색)를 과적용해 Figma만 회색 되는 역갭이 있었음)
    const _liveEl = secEl.id ? document.getElementById(secEl.id) : null;
    const _liveBg = _liveEl ? getComputedStyle(_liveEl).backgroundColor : '';
    const _liveOpaque = _liveBg && _liveBg !== 'transparent' && !/rgba\([^)]*,\s*0\s*\)/.test(_liveBg);
    let background;
    if (_liveOpaque) background = _liveBg;
    else if (bgColor && bgColor !== 'transparent' && bgColor !== 'rgba(0, 0, 0, 0)') background = bgColor;
    else background = isGradient ? '#eeeeee' : secEl.dataset.fillHidden === '1' ? '#ffffff' : (ps.bg || '#ffffff'); // 진짜 투명 섹션 → 페이지 회색 · 217 숨김이면 라이브가 숨김 규칙에 투명 = 클래스 흰색(색 그대로 + fillHidden)
    const name = secEl.dataset.name
      || secEl.querySelector('.section-label')?.textContent?.trim()
      || 'Section';
    /* ★t3-09 노트 무늬 — 섹션 그라데이션은 Figma 에서 한 색으로 떨어진다(MESH-FIGMA-* 카드) ⇒ 노트는 같은 값의 SVG 를 따로 싣는다.
       그림이 있으면 그림이 주인(_applySectionBg 와 같은 규칙) · 크기는 라이브 섹션(없으면 캔버스 폭·최소 높이). */
    const _noteSpec = !bgImage && !secEl.dataset.bgMesh ? secEl.dataset.bgNote : '';
    const bgNoteSvg = _noteSpec && window.sectionNoteSvg
      ? window.sectionNoteSvg(_noteSpec, _liveEl?.offsetWidth || CANVAS_W || 860, _liveEl?.offsetHeight || parseFloat(secEl.style.minHeight) || 400)
      : '';
    const bgMesh = _sectionMeshOut(secEl, bgImage);   // 122
    return { id: secEl.id || '', name, background, bgImage, ..._fh(secEl), ...(bgNoteSvg ? { bgNoteSvg } : {}), ...(bgMesh ? { bgMesh } : {}), ..._sectionBox(secEl), blocks };   // ★186 — 아래 여백·바닥(min-height)
  }

  const parser = new DOMParser();
  const allSections = [];
  const nm = nodeMap || {};

  state.pages.forEach(pg => {
    const doc = parser.parseFromString(`<div id="c">${pg.canvas || ''}</div>`, 'text/html');
    const ps  = pg.pageSettings || state.pageSettings;
    /* ★숨은 A/B 시안은 «업로드에도» 안 싣는다 — 피그마에 안 고른 시안이 한 벌 더 얹히던 자리.
       exportFigmaJSON(파일 저장)과 «같은 술어»를 본다(js/variation-visibility.js). */
    doc.querySelectorAll(`#c > .section-block:not([data-ghost])${NOT_HIDDEN_VARIATION}`).forEach(sec => {
      const secId = sec.id || '';
      // selectedIds 필터링 (null 이면 전체 포함)
      if (selectedIds && !selectedIds.includes(secId)) return;

      const s = _section(sec, ps);
      if (!s) return;

      // node_map 에 등록된 섹션이면 figmaId / figmaY 주입 (업데이트 모드)
      const mapped = nm[secId];
      if (mapped?.figmaId) {
        s.figmaId = mapped.figmaId;
        if (mapped.y !== undefined) s.figmaY = mapped.y;
      }

      allSections.push(s);
    });
  });

  const ps = state.pageSettings;
  return {
    version: 'sangpe-design-v1',
    meta: {
      title: document.getElementById('project-tab-name')?.textContent?.trim() || 'Untitled',
      canvasWidth: CANVAS_W || 860,
      theme: { background: ps.bg, sectionGap: ps.gap },
      exportedAt: new Date().toISOString(),
    },
    sections: allSections,
  };
}

/**
 * buildFigmaExportJSON + goya-asset:// → data URI 재인라인(후처리).
 * 빌드 함수는 동기 DOM 순회라 그대로 두고, 결과 JSON에서 goya-asset URL을 모아
 * IPC(assets:readAsDataUri)로 1회씩 읽어 치환한다. 피그마 플러그인은 커스텀 스킴을 못 가져오므로
 * 업로드 경로(figma-publish.js doFigmaUpload)는 이 함수를 써야 이미지가 빠지지 않는다.
 * ⚠️ 실패(IPC 없음=웹·파일 없음)는 원본 URL 유지 + unresolvedAssets 로 보고 → 호출측이 토스트.
 * @returns {Promise<{ json, totalAssets, resolvedAssets, unresolvedAssets, unresolvedUrls }>}
 */
async function buildFigmaExportJSONInlined(selectedIds, nodeMap) {
  const json = buildFigmaExportJSON(selectedIds, nodeMap);
  const r = await inlineGoyaAssetsInJSON(json, makeElectronAssetReader());
  if (r.unresolvedAssets) console.warn('[export-figma-json] 재인라인 실패 에셋', r.unresolvedAssets, '건 — 원본 URL 유지', r.unresolvedUrls);
  return r;
}

export {
  flipNotExportedText,
  exportFigmaJSON,
  getTextWithLineBreaks,
  buildFigmaExportJSON,
  buildFigmaExportJSONInlined,
};

// Backward compat

window.exportFigmaJSON       = exportFigmaJSON;
window.flipNotExportedText   = flipNotExportedText;
window.getTextWithLineBreaks = getTextWithLineBreaks;
window.buildFigmaExportJSON  = buildFigmaExportJSON;
window.figmaGrainNotice      = figmaGrainNotice;
window.figmaReflectText      = figmaReflectText;
window.figmaGrainText        = figmaGrainText;
window.fxEffectsOf           = fxEffectsOf;
window._withFx               = _withFx;
window.buildFigmaExportJSONInlined = buildFigmaExportJSONInlined;

/* ══ 표준 Stroke 4-3 — CSS 테두리 → Figma(굵기 0 이면 null = 안 실음 = 옛 바이트) · 면별 키(strokeWidthTop/Right/Bottom/Left · js/stroke-look.js 와 같은 이름) 있으면 sides ══ */
/* F7 표준 Fill 숨김(지디 261124) — 블럭 data-fill-hidden="1" 이면 { fillHidden:true }(색·종류 키는 그대로 · 렌더러가 그 칠만 visible:false) · 아니면 {}(바이트 무변) */
function _fh(el) { return el?.dataset?.fillHidden === '1' ? { fillHidden: true } : {}; }

function _strokeBorderOut(ds, width, color, style) {
  const w = Number(width) || 0;
  if (!(w > 0)) return null;
  const out = { width: w, style, color };
  const K = [['top', 'strokeWidthTop'], ['right', 'strokeWidthRight'], ['bottom', 'strokeWidthBottom'], ['left', 'strokeWidthLeft']];
  if (K.some(([, k]) => ds[k] != null)) out.sides = Object.fromEntries(K.map(([sd, k]) => [sd, ds[k] != null ? Math.max(0, Number(ds[k]) || 0) : w]));
  return out;
}
