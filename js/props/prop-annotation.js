// prop-annotation.js — 어노테이션 우측 속성 패널
// 프리셋 / 선 / 시작점 / 라벨 (디자인 시스템 공용 컴포넌트 사용)
import { propPanel } from '../globals.js';
import { blockHeaderHTML, escHtml, checkHTML, wireNumberScrub } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { positionHeadToolsHTML, positionSectionHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 몸 = 표준(std128 W8b R1)
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography 절(시트 221) — 크기칸만(챗 선례 prop-chat.js)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillKindOfCss, setFillKindName, fillHiddenOf, setFillHiddenKey, fillLast } from './_fill-section.js';
const _gradOf = (c) => (fillKindOfCss(c) === 'solid' ? '' : c);   // grad 패널 — 그라데이션 글자면 칩·시드 · 단색이면 ''

import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokeSection, STROKE_STYLES_CSS, STROKE_POP_WHY } from './_stroke-section.js';
/* ★1017t1h3 — 「고른 글자만」 한 벌. ⛔선택을 여기서 따로 저장하지 않는다(_text-selection.js 머리말 ⛔). */
import { getSavedTextSelection, withTextSelection, applyStyleToRange } from './_text-selection.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, appearanceSlotNumberHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A3 · annotation)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { layoutPadSlotHTML, layoutSizeRowHTML, layoutSlotNumberHTML, wireLayoutSection, LAY_AUTO_WHY, LAY_SIZING } from './_layout-section.js';   // 표준 Layout 패딩 슬롯(C3)

// ── 프리셋 ───────────────────────────────────────────────────────────────
/* ★1013t1A2 — 프리셋은 «색·선·시작점»만 바꾼다. 글자 크기(옛 16)는 뺐다: 기본이 24 가 됐는데
   프리셋을 누르는 순간 16 으로 줄어드는 것을 막는다(크기는 「라벨 › 크기」에서만). */
const ANNOTATION_PRESETS = [
  {
    name: '빨간 콜아웃',
    strokeColor: '#e74c3c',
    strokeWidth: 1.5,
    anchorShape: 'circle',
    anchorSize:  7,
    labelColor:  '#1a1a1a',
    labelBg:     '#ffffff',
    labelBorderColor: '#e74c3c',
  },
  {
    name: '파란 라벨',
    strokeColor: '#1592fe',
    strokeWidth: 2,
    anchorShape: 'square',
    anchorSize:  8,
    labelColor:  '#ffffff',
    labelBg:     '#1592fe',
    labelBorderColor: '#1592fe',
  },
  {
    name: '검은 화살표',
    strokeColor: '#1a1a1a',
    strokeWidth: 2.5,
    anchorShape: 'triangle',
    anchorSize:  10,
    labelColor:  '#1a1a1a',
    labelBg:     '#ffffff',
    labelBorderColor: '#1a1a1a',
  },
];

// ── dataset → 정규화 상태 ─────────────────────────────────────────────
/* ★★t3-01 — ★「크기」 칸은 ★`text`(라벨 글)를 ★만드는 ★도우미다. ⛔값을 ★따로 저장하지 않는다
   — 그러면 ★라벨에 직접 친 글과 ★패널 값이 ★둘째 명부가 되어 ★어긋난다(현빈이 라벨을 ★직접 칠 수 있다).
   ⇒ ★저장은 ★`text` ★하나 ＋ ★단위만 ★기억(dimUnit). */
function _dimValOf(st) {
  const t = String(st.text ?? '').trim();
  if (!t || t === '수치입력') return '';
  const u = String(st.dimUnit || '');
  return (u && t.endsWith(u)) ? t.slice(0, -u.length).trim() : t;
}
function _dimTextOf(val, unit) {
  const v = String(val ?? '').trim();
  if (!v) return '수치입력';
  const u = String(unit || '').trim();
  return u ? v + u : v;
}

function _readState(block) {
  // ★1013t1A3-pre — rebindAll 과 «같은 한 벌»(js/blocks/annotation-block.js annotPropsFromDataset)
  return window.annotPropsFromDataset(block);
}

/* ★잰 길이를 ★참고로 보여준다 — ⛔값을 ★자동으로 채우지 않는다(현빈이 ★실제 크기를 적는 칸이다)
   ★185 ANNOT-PANEL-MEASURED-LENGTH-STALE-01 — 글을 쓰는 자리가 패널 그릴 때 한 번뿐이라, 패널을 다시 안 그리는
   방향 단추(136 뒤로 선 길이를 바꾼다) 뒤에 옛 값이 남았다(앱 실측 ×3: 가로 뒤 선 300 · 글 316). ⇒ 쓰는 자리를 이 하나로 두고
   «패널 그리기»·«방향 바꿈» 이 같이 부른다. 끌기 끝·⌘Z·다시 고름은 패널을 다시 그리므로 따로 안 부른다.
   재는 자 = tests/dom/annot-measured-refresh-185.dom.spec.js */
function _refreshDimMeasured(block) {
  const meas = propPanel.querySelector('#annot-dim-measured');
  if (!meas || typeof window.annotDimGeometry !== 'function') return;
  const st = _readState(block);
  const g = window.annotDimGeometry(st.points, { dimAxis: st.dimAxis });
  if (g) meas.textContent = `잰 길이 ${Math.round(g.len)}px (참고)`;
}

// ── dataset 갱신 + 재렌더 + autoSave ──────────────────────────────────
function _writeProps(block, partial) {
  if ('strokeColor'      in partial) block.dataset.strokeColor      = String(partial.strokeColor);
  if ('strokeWidth'      in partial) block.dataset.strokeWidth      = String(partial.strokeWidth);
  if ('anchorShape'      in partial) block.dataset.anchorShape      = String(partial.anchorShape);
  if ('anchorSize'       in partial) block.dataset.anchorSize       = String(partial.anchorSize);
  if ('labelFontSize'    in partial) block.dataset.labelFontSize    = String(partial.labelFontSize);
  if ('labelColor'       in partial) block.dataset.labelColor       = String(partial.labelColor);
  if ('labelBg'          in partial) block.dataset.labelBg          = String(partial.labelBg);
  if ('labelBorderColor' in partial) block.dataset.labelBorderColor = String(partial.labelBorderColor);
  if ('text'             in partial) block.dataset.text             = String(partial.text);
  /* ★★t3-01 치수선 칸 — ⛔`annotKind` 는 ★여기서 안 바꾼다(치수선을 ★일반 어노테이션으로 ★되돌리는 길은
     ★패널이 아니라 ★지우고 다시 찍기다 — 두 꼴은 ★점 수·라벨 뜻이 ★다르다). */
  if ('dimAxis'      in partial) block.dataset.dimAxis      = String(partial.dimAxis);
  if ('dimOffset'    in partial) block.dataset.dimOffset    = String(partial.dimOffset);
  if ('dimSlide'     in partial) block.dataset.dimSlide     = String(partial.dimSlide);
  if ('dimGap'       in partial) block.dataset.dimGap       = String(partial.dimGap);
  if ('dimOver'      in partial) block.dataset.dimOver      = String(partial.dimOver);
  if ('dimShowExt'   in partial) block.dataset.dimShowExt   = partial.dimShowExt ? '1' : '0';
  if ('dimLabelLift' in partial) block.dataset.dimLabelLift = String(partial.dimLabelLift);
  if ('dimUnit'      in partial) block.dataset.dimUnit      = String(partial.dimUnit);
  if ('dimExtStyle'  in partial) block.dataset.dimExtStyle  = String(partial.dimExtStyle);
  if ('labelMode' in partial) {
    const mode = partial.labelMode === 'image' ? 'image' : 'text';
    block.dataset.labelMode = mode;
    // 모드 전환 시 반대편 데이터 폐기 (보존 X)
    if (mode === 'text') {
      delete block.dataset.labelImageSrc;
      delete block.dataset.labelImageSize;
    } else {
      block.dataset.text = (window.ANNOT_DEFAULTS?.text) || '텍스트';
      /* ★1017t1h3 — 글을 기본값으로 되돌리니 ★부분 서식도 같이 버린다(위 「반대편 데이터 폐기」와 같은 규약).
         ⛔안 지우면 image 로 갔다 text 로 돌아올 때 ★없는 글의 서식이 되살아난다. */
      delete block.dataset.labelHtml;
      if (!block.dataset.labelImageSize) {
        block.dataset.labelImageSize = String((window.ANNOT_DEFAULTS?.labelImageSize) || 120);
      }
    }
  }
  if ('labelImageSrc'    in partial) block.dataset.labelImageSrc    = String(partial.labelImageSrc);
  if ('labelImageSize'   in partial) block.dataset.labelImageSize   = String(partial.labelImageSize);
  if ('labelImageRadius' in partial) block.dataset.labelImageRadius = String(partial.labelImageRadius);
  if ('labelBorderStyle' in partial) block.dataset.labelBorderStyle = String(partial.labelBorderStyle);
  if ('lineStyle' in partial) { if (partial.lineStyle === 'dashed' || partial.lineStyle === 'dotted') block.dataset.lineStyle = partial.lineStyle; else delete block.dataset.lineStyle; }   // 실선 = 키 없음(옛 바이트)
  if ('labelBorderWidth' in partial) block.dataset.labelBorderWidth = String(partial.labelBorderWidth);
  if ('labelPad' in partial) {   // ★1017t1h5 — null = CSS 기본으로 되돌림(키 삭제)
    if (partial.labelPad == null) delete block.dataset.labelPad;
    else block.dataset.labelPad = String(partial.labelPad);
  }
  /* ★1013t2C6 — 라벨 너비·모서리. labelPad 와 같은 규약(null = 키 삭제 = 옛 동작). 값은 팩토리와 같은 자로 자른다. */
  for (const k of ['labelWidth', 'labelRadius']) {
    if (!(k in partial)) continue;
    const v = window.annotClampLabelBox?.(partial[k], k) ?? null;
    if (v == null) delete block.dataset[k];
    else block.dataset[k] = String(v);
  }
  _rerenderAnnotation(block);
  window.annotRefreshHandles?.(block);   // ★1013t2C6 — 라벨 상자 손잡이가 새 크기를 따라간다
  window.scheduleAutoSave?.();
}

/* ══ ★★1017t1h3 패널 «부분 서식» — 라벨 글자 일부를 고르고 크기·색을 바꾸면 «고른 글자만» ═══════════
 * ★현빈 원문: 「라벨의 텍스트인 경우 선택한 영역만 색지정 혹은 폰트크기 등 각 다르게 … 일반 텍스트 블럭 처럼」
 * ★일반 텍스트 블럭과 ★같은 길이다 — 저장 선택(_text-selection.js ★한 벌) → `applyStyleToRange`(★한 벌)
 *   → 그 라벨 HTML 을 ★커밋 때와 ★같은 식(`annotReadLabelHtml`)으로 읽어 `dataset.labelHtml` 로 쓴다
 *   (line-host `lnApplyLinePartialColor` 와 ★같은 꼴 · ⛔새 거르개·새 저장 장치 0).
 * ★★선택이 «이 블럭의 라벨» 안에 없으면 ★false ⇒ 부르는 자가 ★옛 갈래(라벨 전체 dataset)를 탄다.
 *   ⇒ ★선택 없이 쓰던 손짓은 ★한 글자도 안 바뀐다(「편집 밖에서 바꾼 값은 블럭 전체」 — 핀·피그마와 같은 규약).
 * ★★«편집이 아직 열려 있나»로 ★두 갈래다 — ★line-host lnApplyLinePartialColor 가 ★같은 갈림을 쓴다.
 *   ⑴ ★열려 있으면(contenteditable=true) ★DOM 에만 칠하고 ★다시 그리지 ★않는다.
 *      ★왜 — 색 피커 스와치는 ★mousedown 을 막아 ★포커스가 라벨에 ★남는다(line-host 실측 probe:
 *        스와치 클릭에 blur·focusout 0). ★그 채로 라벨을 다시 그리면 ★방금 ★친 글자가 ★사라진다.
 *      ⇒ ★싣는 것은 ★커밋(annotation-select.js finish)이 한다. ★dataset 은 ★미리 써 둔다(편집 중 autoSave 가 들고 가게).
 *   ⑵ ★닫혀 있으면(패널로 간 blur 가 이미 커밋했다) ★다시 그린다 — ★«화면»과 ★«저장값»이 ★갈리지 않게
 *      (거르개가 떨군 것이 화면에만 남으면 다음 리로드에 ★조용히 사라진다).
 *      ★저장 선택은 `_alive()` 가 ★오프셋으로 되찾는다(글자 전체가 그대로라 ★지문이 같다)
 *      ⇒ ★연달아 두 번째 조작도 ★같은 글자에 간다(TX1 이 고친 그 증상).
 * ★★이 패널은 ★적용이 ★블럭을 ★통째로 다시 그리지 ★않는다(_rerenderAnnotation 은 ★라벨 «스타일»만 만진다)
 *   ⇒ ★그래서 line-host 처럼 ★«먼저 커밋»할 ★필요가 없다 — ⑴ 이 ★더 적게 건드린다.
 * ⛔`_writeProps` 를 부르지 않는다 — 그건 ★라벨 ★전체(labelFontSize·labelColor)를 바꾼다.
 */
/* ★FIX5 1017t1h3 ⒝ — 칠하기 «전»에 범위를 글자에 맞춰 조인다(복사본을 돌려준다 · 저장 선택은 안 건드린다).
 * 까닭: 패널 칸을 누르면 blur 커밋(finish)이 라벨을 다시 쓰고, 저장 선택은 `_alive()` 가 오프셋으로 되찾는다.
 *   그 경계가 «앞 글자 노드의 끝 ~ 서식 span 안 글자의 끝»에 잡히면 applyStyleToRange 의 extractContents 가
 *   그 span 의 «사본»만 옮기고 원본 span 을 ★빈 채로 남긴다
 *   (실측 ca702d40 저장 HTML: `…마바</span></span><span style="color:…"></span>` · 색을 넣을 때마다 하나씩).
 * ① 시작이 글자 노드의 끝이면 → 다음 글자 노드의 0. 끝이 글자 노드의 0 이면 → 앞 글자 노드의 끝.
 * ② 그 범위가 라벨 안 span 하나의 글자 «전부»면 → 그 span 의 내용으로(spanExactlyCovering 이 알아본다)
 *    ⇒ 같은 글자에 두 번째 색을 넣으면 span 을 겹치지 않고 그 span 의 값만 바꾼다(텍스트블럭 연달아 적용과 같은 꼴). */
function _annotTightenRange(range, label) {
  const r = range.cloneRange();
  const walk = (from) => { const w = document.createTreeWalker(label, NodeFilter.SHOW_TEXT); w.currentNode = from; return w; };
  if (r.startContainer.nodeType === 3 && r.startOffset === r.startContainer.nodeValue.length && label.contains(r.startContainer)) {
    const w = walk(r.startContainer);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.length) { r.setStart(n, 0); break; }
  }
  if (r.endContainer.nodeType === 3 && r.endOffset === 0 && label.contains(r.endContainer)) {
    const w = walk(r.endContainer);
    for (let n = w.previousNode(); n; n = w.previousNode()) if (n.nodeValue.length) { r.setEnd(n, n.nodeValue.length); break; }
  }
  if (r.collapsed || r.toString() !== range.toString()) return range;   // 조이다 글자가 달라지면(있을 수 없다) 옛 범위 그대로
  const c = r.commonAncestorContainer;
  for (let sp = (c.nodeType === 1 ? c : c.parentElement)?.closest('span'); sp && sp !== label && label.contains(sp);
    sp = sp.parentElement?.closest('span')) {
    if (sp.textContent === r.toString()) { r.selectNodeContents(sp); break; }
  }
  return r;
}

function _annotApplyToSelection(block, prop, value) {
  const label = block.querySelector('.annot-label');
  if (!label || block.dataset.labelMode === 'image') return false;
  if (!getSavedTextSelection(label)) return false;
  const span = withTextSelection(
    (range, host) => (range ? applyStyleToRange(_annotTightenRange(range, label), host, prop, value) : null),
    { within: label },
  );
  if (!span) return false;
  const next = window.annotLabelHtmlToStore?.(window.annotReadLabelHtml?.(label) || '') || '';
  if (next) block.dataset.labelHtml = next;
  else delete block.dataset.labelHtml;
  // ⑴ 편집이 열려 있으면 ★다시 그리지 않는다(위 머리말) — 커밋이 싣는다.
  if (label.getAttribute('contenteditable') !== 'true') {
    if (next) label.innerHTML = next;
    else label.textContent = block.dataset.text || '';
  }
  window.scheduleAutoSave?.();
  return true;
}

// ── 라벨 «상자 꼴» 한 벌 — 일반 어노테이션 · 치수선 둘 다 부른다(★택일5 261022 에 _rerenderAnnotation 안에서 꺼냈다 · 몸은 그대로) ──
function _applyAnnotLabelBoxStyle(label, st) {
  label.style.fontSize     = st.labelFontSize + 'px';
  label.style.color        = st.labelColor;
  /* GRAD-BG-5 ① — background 단축은 그림·크기·반복·위치까지 되돌린다 ⇒ 색 칸과 그림 칸만 쓴다(단색 → 우리가 넣은 그라데이션 그림만 걷음) */
  const g = _gradOf(st.labelBg);
  label.style.backgroundColor = g ? 'transparent' : st.labelBg;
  if (g) label.style.backgroundImage = g;
  else if (/gradient\(/i.test(label.style.backgroundImage)) label.style.backgroundImage = '';
  label.style.borderColor  = st.labelBorderColor;
  label.style.borderStyle  = st.labelBorderStyle;
  label.style.borderWidth  = st.labelBorderWidth + 'px';
  label.classList.toggle('annot-label-image', st.labelMode === 'image');

  // 이미지 모드 + radius > 0이면 padding 0 + border-radius 동기화 (이미지와 테두리 같은 모양)
  const imgWrapping = st.labelMode === 'image' && (parseFloat(st.labelImageRadius) || 0) > 0;
  if (imgWrapping) {
    const r = Math.max(0, Math.min(50, parseFloat(st.labelImageRadius) || 0));
    label.style.padding = '0';
    label.style.borderRadius = r + '%';
    label.style.overflow = 'hidden';
  } else {
    // ★1017t1h5 — labelPad 가 null 이면 CSS 기본(4px 8px) 유지, 그 외엔 사방 동일로 이긴다.
    label.style.padding = st.labelPad != null ? st.labelPad + 'px' : '';
    label.style.borderRadius = st.labelRadius != null ? st.labelRadius + 'px' : '';   // ★택일5 — null 이면 CSS 기본(4px)
    label.style.overflow = '';
  }
}

// ── 블록 재렌더 (innerHTML 보존, 부분 갱신) ────────────────────────────
function _rerenderAnnotation(block) {
  const st = _readState(block);
  if (!st.points || st.points.length < 2) return;

  /* ★★t3-01 — 치수선은 ★그림이 통째로 다르다(폴리라인이 ★아니라 치수선＋보조선＋양끝).
     ⇒ ★한 자리(annotation-block.js annotRedrawDim)에서 ★다시 그린다. ⛔여기서 ★따로 그리지 않는다.
     ★아래 폴리라인·앵커 갈래는 ★일반 어노테이션의 것이라 ★치수선에는 ★해당이 없다. */
  if (window.annotRedrawDim?.(block, st)) {
    /* ★택일5(261022) — 치수선도 «라벨 상자 꼴»(글 크기·색·배경·테두리·여백·모서리)은 ★같은 한 벌로 먹인다.
       ⛔옛 판은 여기서 바로 돌아가 그 갈래를 안 탔다 ⇒ 패널의 라벨 칸이 치수선엔 화면에 안 닿았다
       (05eefbd5 실측: «여백» 12 → dataset.labelPad '12' · 계산 padding «4px 8px» 그대로 — tests/dom/dim-label-radius-t5 R3).
       ★자리(transform)·글은 annotRedrawDim 몫이라 여기서 안 건드린다. */
    const dl = block.querySelector('.annot-label');
    if (dl) _applyAnnotLabelBoxStyle(dl, st);
    /* ★합침 261026 — 너비·모서리(1013t2C6)도 같은 한 벌로 — 아래 일반 갈래와 같이 annotApplyLabelBox 가 translate 를 «맨 끝»으로 다시 붙인다 */
    if (st.labelMode !== 'image' && window.annotApplyLabelBox) window.annotApplyLabelBox(block);
    else window.annotApplyLabelOffset?.(block);
    return;
  }

  // 선 (polyline)
  const line = block.querySelector('.annot-line');
  if (line) {
    line.setAttribute('stroke', st.strokeColor);
    line.setAttribute('stroke-width', String(st.strokeWidth));
    { const d = window.annotLineDash?.(st.lineStyle, st.strokeWidth) || ''; if (d) line.setAttribute('stroke-dasharray', d); else line.removeAttribute('stroke-dasharray'); }   // 선 꼴(⫶) · 굵기 바뀌면 같이 다시 잰다
  }

  // anchor 노드 교체 — ★1013t2C7-pre 한 벌(js/blocks/annotation-block.js annotRedrawAnchor)
  window.annotRedrawAnchor?.(block, st.points);

  // 라벨 스타일
  const label = block.querySelector('.annot-label');
  if (label) {
    _applyAnnotLabelBoxStyle(label, st);

    // 이미지 원형(반 이상 라운드)이면 라벨 중앙 부착, 아니면 4방향 모서리
    const isImgCircleish = st.labelMode === 'image' && (parseFloat(st.labelImageRadius) || 0) >= 25;
    if (isImgCircleish) {
      label.style.transform = 'translate(-50%,-50%)';
    } else if (typeof window._calcAnnotLabelTransform === 'function') {
      label.style.transform = window._calcAnnotLabelTransform(st.points);
    }

    if (st.labelMode === 'image') {
      // 이미지 모드: contenteditable 강제 해제 + img/placeholder 렌더
      if (label.getAttribute('contenteditable') === 'true') {
        label.setAttribute('contenteditable', 'false');
      }
      const inner = window._renderAnnotLabelInner?.('image', {
        labelImageSrc: st.labelImageSrc,
        labelImageSize: st.labelImageSize,
        labelImageRadius: st.labelImageRadius,
      });
      if (inner !== undefined) label.innerHTML = inner;
    } else {
      // 텍스트 모드
      if (label.querySelector('.annot-label-img, .annot-label-img-placeholder')) {
        label.innerHTML = '';
        label.textContent = st.text;
      } else if (label.getAttribute('contenteditable') !== 'true') {
        if ((label.textContent || '').trim() !== st.text) label.textContent = st.text;
      }
    }
    // ★1013t2C6 — 너비·모서리(텍스트 모드) — 위 갈래가 border-radius 를 비웠으니 그 뒤에 칠한다.
    //   그 함수가 translate 를 «맨 끝»으로 다시 붙인다(★1013t1A3 — 위에서 padding 등이 새로 붙었을 수 있다).
    if (st.labelMode !== 'image' && window.annotApplyLabelBox) window.annotApplyLabelBox(block);
    else window.annotApplyLabelOffset?.(block);
  }
}

// ── 우측 패널 빌더 ──────────────────────────────────────────────────────
/* ⑤ 되돌림(f4 13/14) — 흐린 «되돌리기» 단추 까닭(흐림 칸 = title 규칙) */
const ANNOT_LABEL_AUTO_WHY = '라벨이 이미 자동 배치예요 — 끌거나 X/Y 를 바꾸면 켜져요';
const ANNOT_ROT_AUTO_WHY = '시작점이 이미 자동 방향이에요 — 회전°를 바꾸면 켜져요';
/* ㉯ 켬 영어(FAMILY.sticker · 대성 WORDS 5c8b7d02 덧 ②③) — 상수는 글만 · 깃발은 그릴 때(함수 안) 고름 · 끔 = 위 한글 그대로 */
const ANNOT_LABEL_AUTO_WHY_EN = 'The label is already in its auto position. Drag it or change X/Y to turn this on';
const ANNOT_ROT_AUTO_WHY_EN = 'The start point is already in its auto direction. Change the rotation to turn this on';
const _annotEn = () => !!window.dstdApply?.FAMILY?.sticker;
const _rotWhy = () => (_annotEn() ? ANNOT_ROT_AUTO_WHY_EN : ANNOT_ROT_AUTO_WHY);
export function showAnnotationProperties(block) {
  if (!block) return;
  const st = _readState(block);
  const id = block.id || '';

  // ★1017t1h7 — 프리셋 드롭다운(정본 꼴 = js/props/prop-sticker.js #stk-preset-select).
  // 현빈 확정: 「가려져도 OK」 — 색 점 미리보기는 버린다.
  const presetOptions = ANNOTATION_PRESETS.map((p, i) => `<option value="${i}">${escHtml(p.name)}</option>`).join('');

  // 시작점 모양: 공용 .prop-align-group + .prop-align-btn (active 풀배경)
  /* ★t3-01 — ★pipe·slash 는 ★치수선의 ★끝 막음 표시(현빈 「파이프 같은 게 양끝에」).
     ⛔일반 어노테이션에도 ★뜨지만 ★해롭지 않다(끝 모양이 ★하나 더 느는 것뿐이다). */
  const SHAPES = ['circle', 'glow', 'square', 'triangle', 'arrowhead', 'pipe', 'slash', 'none'];
  const shapeBtns = SHAPES.map(s => `
    <button class="prop-align-btn ${st.anchorShape === s ? 'active' : ''}" data-shape="${s}" title="${s}">
      ${_shapeIcon(s)}
    </button>
  `).join('');

  // 라벨 배경/테두리는 alpha 0(투명) 입력 가능
  const labelBgAlpha     = parseAlphaFromColor(st.labelBg);
  const labelBorderAlpha = parseAlphaFromColor(st.labelBorderColor);
  const strokeAlpha      = parseAlphaFromColor(st.strokeColor);
  const labelColorAlpha  = parseAlphaFromColor(st.labelColor);
  // ★1013t1A3 라벨 개별 위치(방사형 블럭 호의 「라벨 간격」 · 「자동 배치로 되돌리기」 꼴)
  const LIM    = window.ANNOT_LIMITS;
  const manual = st.labelDx !== 0 || st.labelDy !== 0;
  // ★1013t2C7 시작점 회전 — 삼각형·화살촉만(다른 모양엔 «방향»이 없다). 모양을 바꿔도 데이터는 남는다.
  const rotatable = st.anchorShape === 'triangle' || st.anchorShape === 'arrowhead';

  const dstd = !!window.dstdApply?.FAMILY?.sticker;   // U403 G3 — 새 꼴(접기·단추 id)은 깃발 켬만 · 끔 = 6ffa1c85c 바이트
  const T = (ko, en) => (dstd ? en : ko);   // ㉯ 켬 영어 · 끔 = 한글 바이트 그대로
  const _fd = dstd ? { fold: 'open' } : {};   // U403 F7 — 깃발 켬 = 표준 절 머리 공용 접기(Appearance·Typography·Stroke · 카탈로그 end-slot-fold · Component 절 접기 = _panel-frame 몫) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3" stroke-linecap="round">
            <circle cx="3" cy="9" r="1.5" fill="#888" stroke="none"/>
            <line x1="4" y1="8" x2="9.5" y2="2.5"/>
            <path d="M8 1.5 L10.5 4 L9.5 2.5 Z" fill="#888" stroke="none"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: st.annotKind === 'dim' ? 'Dimension' : 'Annotation',   /* ★261021 현빈 — 치수선은 ★Annotation 이 아니다 */
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: id,
    }),
    sections: [
      // 옛 「프리셋」. ★패널 표식(data-prop-panel) — hideAnnotationProperties·DOM spec 이 찾는다. 머리 마크업에 기대지 않게 절 몸통 첫 칸에 [hidden] 으로 둔다
      sec('kind', `
      <span hidden data-prop-panel="annotation"></span>
      <div class="prop-row">
        <select class="prop-select" id="annot-preset-select" style="flex:1;min-width:0;">
          <option value="">${T('프리셋 선택...', 'Choose preset…')}</option>
          ${presetOptions}
        </select>
      </div>`),
      // 옛 「라벨」 절의 꼴(텍스트/이미지)·안내·이미지 올리기
      sec('content', `
      <div class="prop-row">
        <div class="prop-align-group" id="annot-label-mode-group">
          <button ${dstd ? 'id="annot-label-mode-text" data-annot-label-mode ' : ''}class="prop-align-btn ${st.labelMode === 'text' ? 'active' : ''}" data-mode="text" title="${T('텍스트 — 캔버스에서 라벨을 더블클릭해 글을 고칩니다 · Enter 줄바꿈 · ⌘Enter/Esc 마침', 'Text: double-click the label on the canvas to edit. Enter = new line · ⌘Enter or Esc = done')}">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><text x="8" y="12" text-anchor="middle" font-size="12" font-weight="700" font-family="system-ui">Aa</text></svg>
          </button>
          <button ${dstd ? 'id="annot-label-mode-image" data-annot-label-mode ' : ''}class="prop-align-btn ${st.labelMode === 'image' ? 'active' : ''}" data-mode="image" title="${T('이미지', 'Image')}">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="3" width="12" height="10" rx="1"/><circle cx="6" cy="7" r="1.2" fill="currentColor"/><path d="M2 11 L6 8 L9 10 L14 6" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>
      ${st.labelMode === 'text' ? '' /* std128 W8 — 옛 prop-hint(글 고치는 길) → 위 «텍스트» 단추 title */ : `
      <div class="prop-row">
        <button class="prop-btn" id="annot-label-img-upload" style="width:100%;padding:8px 12px;">
          ${st.labelImageSrc ? T('이미지 변경', 'Replace image') : T('이미지 업로드', 'Upload image')}
        </button>
      </div>
      ${st.labelImageSrc ? `
      <div class="prop-row" style="justify-content:center;">
        <img src="${st.labelImageSrc}" style="max-width:100%;max-height:120px;border-radius:4px;border:1px solid var(--ui-border);" draggable="false">
      </div>
      <div class="prop-row">
        <button class="prop-btn" id="annot-label-img-remove" style="width:100%;padding:6px 12px;font-size:12px;color:var(--ui-text-muted);">${T('이미지 제거', 'Remove image')}</button>
      </div>
      ` : ''}`}`),
      /* std128 W8b R1(현빈 261127 02:01 GO) — Position = 표준 몸(블럭 자리 · 주석은 흐름 밖 떠 있기 없음 ⇒ 정렬·X/Y disabled + 까닭 툴팁 · 회전 없음)
         옛 dx/dy(라벨만 덧 이동 · 키 labelDx/Dy)는 뜻이 달라 아래 special «Label Offset» 으로 옮김 — 키·id 무변 */
      sec('position', positionSectionHTML({ prefix: 'annot', flowAlign6: compTabInScope(block), posEl: block }), { headTools: positionHeadToolsHTML({ prefix: 'annot', rotCan: false }) }),
      // 옛 「치수선」(치수선만) + 라벨 이미지 크기 / 라벨 너비
      sec('size', `${st.annotKind === 'dim' ? `
    <!-- ★★t3-01 사이즈 스티커(치수선) — ★이 절은 ★annotKind==='dim' 일 때만 그린다.
         ⛔일반 어노테이션에는 ★한 줄도 안 뜬다(회귀 0 — 검사가 그 축을 잰다).
         ★현빈 「패널 간소화」 — 겉에 ★방향 하나, 나머지는 ★「자세히」 안으로. -->
      <div class="prop-row">
        <span class="prop-label">크기</span>
        <input type="text" class="prop-text" id="annot-dim-val" placeholder="수치입력" value="${_dimValOf(st)}" style="flex:1;min-width:0">
        <select class="prop-select" id="annot-dim-unit">
          ${['mm', 'cm', 'm', 'inch', 'px', ''].map((u) => `<option value="${u}"${st.dimUnit === u ? ' selected' : ''}>${u || '없음'}</option>`).join('')}
        </select>
      </div>
      <div class="prop-row">
        <span class="prop-help" id="annot-dim-measured" style="opacity:.6;font-size:11px"></span>
      </div>
      <div class="prop-row">
        <span class="prop-label">방향</span>
        <div class="prop-align-group" id="annot-dim-axis">
          ${['auto', 'h', 'v'].map((a) => `<button class="prop-align-btn${st.dimAxis === a ? ' active' : ''}" data-axis="${a}" title="${a === 'auto' ? '두 점을 잇는 방향 그대로' : a === 'h' ? '가로로만 잰다' : '세로로만 잰다'}">${a === 'auto' ? '자동' : a === 'h' ? '가로' : '세로'}</button>`).join('')}
        </div>
      </div>
      <!-- ★표준 Layout(C3 · 현빈 261124 L-4/7) — «자세히» 다섯 줄 슬라이더 걷음 → 숫자 + 라벨 끌기(끝 단추 없음) · id·키·범위 무변 -->
      <details class="prop-details" id="annot-dim-more">
        <summary class="prop-label" style="cursor:pointer;padding:4px 0">자세히</summary>
        ${layoutSlotNumberHTML({ id: 'annot-dim-off-num', label: '치우침', value: st.dimOffset, min: -200, max: 200 })}
        ${layoutSlotNumberHTML({ id: 'annot-dim-slide-num', label: '좌우', value: st.dimSlide, min: -200, max: 200 })}
        <div class="prop-row">
          ${checkHTML({ id: 'annot-dim-ext', label: T('보조선', 'Extension lines'), checked: st.dimShowExt })}   <!-- 현빈 261123 «온/오프 = 체크» -->
          <select class="prop-select" id="annot-dim-extstyle">
            ${[['solid', T('실선', 'Solid')], ['dashed', T('대시', 'Dashed')], ['dotted', T('점선', 'Dotted')]].map(([v, n]) => `<option value="${v}"${st.dimExtStyle === v ? ' selected' : ''}>${n}</option>`).join('')}
          </select>
        </div>
        ${layoutSlotNumberHTML({ id: 'annot-dim-gap-num', label: '간격', value: st.dimGap, min: 0, max: 40 })}
        ${layoutSlotNumberHTML({ id: 'annot-dim-over-num', label: '넘침', value: st.dimOver, min: 0, max: 40 })}
        ${layoutSlotNumberHTML({ id: 'annot-dim-lift-num', label: '글 띄움', value: st.dimLabelLift, min: 0, max: 40 })}
      </details>` : ''}${st.labelMode === 'text' ? '' : `
      ${layoutSizeRowHTML({ prefix: 'annot-img-size', one: { id: 'annot-img-size-num', label: T('크기', 'Size'), icon: 'px', min: 20, max: 800, value: st.labelImageSize } })}`}   <!-- C3 — 슬라이더 걷음(숫자 칸 범위 20~800 그대로) -->
      ${st.labelMode !== 'image' ? `
      ${layoutSizeRowHTML({ prefix: 'annot-label', chain: { on: false, blocked: LAY_AUTO_WHY },   /* ★L4b(현빈 L-2) — 옛 «자동» 단추 → 너비 모드 드롭다운(고정/자동 · 이미 있는 두 모드만) · 높이 = 글(칸 없음) · id·키(labelWidth)·범위 무변 */
        w: { id: 'annot-label-w', min: LIM.labelWidth.min, max: LIM.labelWidth.max, value: st.labelWidth ?? '', auto: st.labelWidth == null },
        mode: { w: { id: 'annot-label-w-mode', value: st.labelWidth == null ? 'auto' : 'fixed', options: [['fixed', ...LAY_SIZING.fixed], ['auto', ...LAY_SIZING.hug]] } } })}
      ` : ''}`),
      /* ★표준 Layout 패딩 슬롯(C3 · 현빈 261124 L-4/7) — 사방 한 값 한 칸 · 옛 슬라이더 걷음 · id·키·0~24 무변 */
      sec('padding', layoutPadSlotHTML({ allId: 'annot-label-pad-num', all: st.labelPad ?? 8, max: 24 })),
      // 모서리(radius)는 어디서나 Appearance(§8 Q2) — 라벨 이미지 라운드 · 치수선 라벨 모서리
      /* ★표준 Appearance A3(지디 261124 (가)) — 표준 R = 치수선 라벨 모서리(부품 · 치수선만) · 라벨 그림 라운드 = 아래 슬롯 «숫자 + 라벨 끌기» 한 줄(부위 R · 끝 단추 없음) · 옛 슬라이더 둘 걷음 · id·키·0~50 무변 */
      sec('appearance', `${appearanceSectionHTML({ prefix: 'annot-label', op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: st.annotKind === 'dim' ? { numberId: 'annot-label-radius-num', value: st.labelRadius ?? 4, max: 50, corners: readCorners(block.dataset, 'labelRadius', st.labelRadius ?? 4) } : null }).replace('class="ui-appearance"', 'class="ui-appearance" id="annot-label-app"')}${st.labelMode === 'text' ? '' : appearanceSlotNumberHTML({ id: 'annot-img-radius-num', label: '그림 라운드', value: st.labelImageRadius, max: 50, kind: 'image-radius' })}`, { headTools: appearanceHeadToolsHTML({ prefix: 'annot' }), ..._fd }),
      sec('typography', st.labelMode === 'text' ? buildTypographySectionHtml({
        p: 'annot-typo', bare: true, size: st.labelFontSize, sizeMin: 8, sizeMax: 48,
        showFont: false, showWeight: false, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,   // 배선은 크기칸(#annot-typo-size-number) 하나만 찾는다 · 옛 슬라이더 annot-font-size 걷음 · 저장 키 labelFontSize 그대로
      }) : '', _fd),
      sec('fill', `
      ${fillSectionHTML({ prefix: 'annot-fill', hiddenWhy: '', hidden: fillHiddenOf(block), on: st.labelBg !== 'transparent', kind: fillKindOfCss(_gradOf(st.labelBg)), colorHtml: colorFieldHTML({ idPrefix: 'annot-label-bg', hex: _gradOf(st.labelBg) ? '#ffffff' : _hex(st.labelBg), alpha: labelBgAlpha, placeholder: '없음', gradientCss: _gradOf(st.labelBg) }),
        slotsBelow: st.labelMode === 'text' ? `
      <div class="prop-color-row">
        <span class="prop-label">${window.dstdApply?.FAMILY?.sticker ? 'Text' : '글자색'}</span>
        ${colorFieldHTML({ idPrefix: 'annot-label-color', hex: _hex(st.labelColor), alpha: labelColorAlpha })}
      </div>` : '' }).replace('class="ui-fill"', 'class="ui-fill" id="annot-fill-box"')}`, { headTools: fillHeadToolsHTML({ prefix: 'annot-fill', on: st.labelBg !== 'transparent' }) }),   /* 331 덧(미카사 52판 B1) — labelBg 'transparent'(− 의 값 · 치수선 기본) = 빈 칠: 칠 줄 0 · 머리 ＋ */   // std128 W8 — 글자색 = 부품 slotsBelow   // 표준 Fill(DS-FILL-STD-REST-01) — 라벨 배경(늘 섬) = 겹 줄 · 글자색(글 모드) = 부위 줄 · 없음 = 옛 그대로 알파 0(체커 견본)
      // 옛 「선」 + 라벨 테두리
      /* ★표준 Stroke 2-5(현빈 261124 ⓑ · 8910 #mkp-linestroke) — 주석 선: 색 + 굵기 · ＋/− · 위치 없음(선 = 가운데 고정) · ⫶ = 선 꼴(209 마감 ◑ 261125) · 옛 id annot-stroke(색) · annot-stroke-w-num
         «Label border» = 표준 ＋/− 있는 절(없음 = 굵기 0 · 색 알파 0 은 색의 일 — 지디에 갈림 줄 올림) · 선 꼴 = ⫶ 팝오버(실선·대시·점 · 옛 값) · 옛 id annot-label-border(색 · placeholder 없음) · annot-border-w-num */
      sec('stroke', strokeSectionHTML({ prefix: 'annot-line', bodyId: 'annot-line-stroke', noAlign: true, colorId: 'annot-stroke', color: _hex(st.strokeColor), alpha: strokeAlpha, width: st.strokeWidth, minWidth: 0.5, maxWidth: 8, step: 0.5, widthId: 'annot-stroke-w-num',
        /* ★0.9.13 209 마감 ◑(지디 261125 · 현빈 ⓑ «끝 모양/선 꼴 = ⫶ 설정») — 주석 선 ⫶ = 선 꼴 셋(실선·대시·점 · 키 lineStyle · 실선 = 키 없음) · 끝 모양은 «Endpoints» 절이 맡는다 · 점선 수치·꼭짓점 = 곧 지원 */
        pop: { styles: [['solid', '— 실선'], ['dashed', '- - 대시'], ['dotted', '· · 점']], style: st.lineStyle || 'solid', styleId: 'annot-line-style' } }), _fd),
      sec('special', `<div data-own="special:Label Border">${strokeSectionHTML({ prefix: 'annot-lb',   /* 패널 틀 규칙 = stroke 절은 한 번만 → 블럭 고유 «Label Border» = special(제목 붙은 절 · 머리 ＋/− 그대로) · data-own = 칸 소유를 이 절로(Endpoints 선례) */ noAlign: true, colorId: 'annot-label-border', colorHtml: colorFieldHTML({ idPrefix: 'annot-label-border', hex: _hex(st.labelBorderColor), alpha: labelBorderAlpha, placeholder: '없음' }),
        width: st.labelBorderWidth, minWidth: 0, maxWidth: 8, step: 0.5, widthId: 'annot-border-w-num', on: st.labelBorderWidth > 0,
        pop: { styles: STROKE_STYLES_CSS.map(([v, t]) => [v, v === 'dashed' ? '- - 대시' : t]), style: st.labelBorderStyle || 'solid', styleId: 'annot-border-style', why: STROKE_POP_WHY.css } })}</div>`,
        { title: 'Label Border', headTools: strokeHeadToolsHTML({ prefix: 'annot-lb', on: st.labelBorderWidth > 0 }) }),
      // 옛 「시작점」/「양끝」 → 블록 고유 절 «Endpoints». 끝 크기(annot-anchor-size)는 data-own 으로 Endpoints 소유
      sec('special', `
      <!-- data-own: 끝 «모양» 고르개 — data-shape="glow" 는 끝 모양 이름이지 Glow 효과가 아니다(소유 표의 glow 단어가 Effects 로 끈다) -->
      <div class="prop-row" data-own="special:Endpoints">
        <div class="prop-align-group" id="annot-shape-group">${shapeBtns}</div>
      </div>
      <!-- data-own: 끝 모양의 크기는 그 모양 고르개 바로 아래가 집(Endpoints) — size 단어가 Size 절로 끌어도 여기 둔다 -->
      <!-- std128 W8 — 끝 크기·회전 슬라이더 걷음 → 숫자 + 라벨 끌기(layoutSlotNumberHTML) · 숫자 id·범위·키 무변 -->
      <div data-own="special:Endpoints">${layoutSlotNumberHTML({ id: 'annot-anchor-size-num', label: st.annotKind === 'dim' ? T('길이', 'Length') : T('크기', 'Size'), value: st.anchorSize, min: 2, max: 24 })}</div>
      ${rotatable ? `
      ${layoutSlotNumberHTML({ id: 'annot-anchor-rot-num', label: T('회전°', 'Rotation°'), value: st.anchorRot, min: LIM.anchorRot.min, max: LIM.anchorRot.max })}
      <button class="prop-btn-full" id="annot-anchor-rot-reset"${st.anchorRot !== 0 ? '' : ` disabled title="${T(ANNOT_ROT_AUTO_WHY, ANNOT_ROT_AUTO_WHY_EN)}"`}>${T('자동 방향으로 되돌리기', 'Reset to auto direction')}</button>
      ` : ''}`, { title: 'Endpoints' }),
      // std128 W8b R1 — 라벨 덧 이동(옛 「라벨 위치」 · id annot-label-pos-section 이 절로) = 표준 숫자 슬롯 둘 + 라벨 끌기 · id annot-label-dx/dy · 키 labelDx/Dy 무변
      sec('special', `
      ${layoutSlotNumberHTML({ id: 'annot-label-dx', label: 'X', value: st.labelDx, min: LIM.labelDx.min, max: LIM.labelDx.max })}
      ${layoutSlotNumberHTML({ id: 'annot-label-dy', label: 'Y', value: st.labelDy, min: LIM.labelDy.min, max: LIM.labelDy.max })}
      <button class="prop-btn-full" id="annot-label-reset"${manual ? '' : ` disabled title="${T(ANNOT_LABEL_AUTO_WHY, ANNOT_LABEL_AUTO_WHY_EN)}"`}>${T('자동 배치로 되돌리기', 'Reset to auto position')}</button>`, { id: 'annot-label-pos-section', title: 'Label Offset' }),
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(id || null);

  // ── 이벤트 와이어링 ────────────────────────────────────────────────
  // ★1017t1h7 — 프리셋(드롭다운) · push-after(쓰고 → 다시 그리고 → 찍는다 · :542-546 onOffset 과 같은 규약)
  propPanel.querySelector('#annot-preset-select')?.addEventListener('change', (e) => {
    const idx = parseInt(e.target.value, 10);
    const p = ANNOTATION_PRESETS[idx];
    if (!p) return;
    _writeProps(block, { ...p });
    showAnnotationProperties(block);
    window.pushHistory?.('어노테이션 프리셋');
    window.scheduleAutoSave?.();
  });

  /* ★★t3-01 치수선 배선 — ⛔`annotKind!=='dim'` 이면 ★이 요소들이 ★없다(절을 안 그렸다).
     ⇒ ★`?.` 없이 ★존재를 ★먼저 보고 나간다 — ★일반 어노테이션에서 ★에러가 나면 ★패널 전체가 죽는다. */
  const dimAxisGrp = propPanel.querySelector('#annot-dim-axis');
  if (dimAxisGrp) {
    dimAxisGrp.querySelectorAll('.prop-align-btn').forEach((b) => {
      b.addEventListener('click', () => {
        /* ★6634 — 그 방향 성분이 없는 잰 구간(가로로 찍고 v · 세로로 찍고 h)은 길이 0 이라 선이 1px 로 접혀 사라졌다(앱 값). 안 바꾸고 말한다. */
        const pts0 = _readState(block).points, d0 = pts0?.[0], c0 = pts0?.[pts0.length - 1];
        const comp = d0 && c0 && (b.dataset.axis === 'h' ? Math.abs(c0[0] - d0[0]) : b.dataset.axis === 'v' ? Math.abs(c0[1] - d0[1]) : Infinity);
        if (comp < 1) { window.showToast?.(b.dataset.axis === 'h' ? '두 점의 가로 길이가 없어 가로로 잴 수 없습니다' : '두 점의 세로 길이가 없어 세로로 잴 수 없습니다'); return; }
        dimAxisGrp.querySelectorAll('.prop-align-btn').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        /* ★136 DIM-AXIS-BTN-NO-EFFECT-01(현빈 GO 261027) — 그리는 자리는 하나(annotDimGeometry)인데 «선 방향»을 정하는 값이 둘이다:
             dimAxis(잰 구간 방향) 와 저장된 dimA·dimB(치수선 양끝 · ③클릭·양끝 끌기가 채운다). a·b 가 있으면 기하가 그대로 써서
             dimAxis 만 바꾸면 그려진 선의 각도·길이가 안 바뀌었다(dataset 만 바뀜).
           ⇒ 방향을 «고른» 이 손짓에서만 a·b 를 그 방향으로 다시 놓는다 — 지금 치수선의 가운데를 그대로 두고 ③클릭과 같은 함수
             (annotDimPlaceAt: 잰 구간 길이·방향 · 축 고정 포함)로. ⛔기하 함수는 안 바꾼다(끌어 둔 a·b 를 존중하는 계약 그대로) ·
             이력 = 아래 pushHistory 한 칸에 dimAxis·dimA·dimB 같이 실린다. */
        const axis = b.dataset.axis;
        const st0 = _readState(block);
        /* ⛔이미 고른 방향을 «다시» 누르면 아무것도 안 한다(고치기 전과 같음) — 끝을 끌어 비뚤게 둔 선을 펴 버리면 그건 새 동작이다(이 판 밖). */
        const g0 = axis !== st0.dimAxis && st0.dimA && st0.dimB && window.annotDimGeometry?.(st0.points, { ...st0 });
        const place = g0 && window.annotDimPlaceAt?.(st0.points, g0.mid, { dimAxis: axis });
        if (place) {
          const r1 = (v) => Math.round(v * 10) / 10;
          block.dataset.dimA = JSON.stringify([r1(place.dimA[0]), r1(place.dimA[1])]);
          block.dataset.dimB = JSON.stringify([r1(place.dimB[0]), r1(place.dimB[1])]);
        }
        _writeProps(block, { dimAxis: axis });
        _refreshDimMeasured(block);
        window.pushHistory?.('치수선 방향');
      });
    });
    /* ★슬라이더 ＋ 숫자 ★한 쌍 — 위 「선 두께」와 ★같은 관용구를 ★돌려 쓴다(⛔복붙 다섯 벌 금지) */
    const pair = (id, prop, lo, hi, label) =>   // C3 — 슬라이더 걷음 · 숫자 칸 = 부품 배선(범위 안 즉시 · change 잘라 + 이력 한 번)
      wireLayoutSection({ commit: () => window.pushHistory?.(label), w: { numberId: id + '-num', min: lo, max: hi, apply: (v) => _writeProps(block, { [prop]: v }) } });
    pair('annot-dim-off',   'dimOffset',    -200, 200, '치수선 치우침');
    pair('annot-dim-slide', 'dimSlide',     -200, 200, '치수선 좌우');
    pair('annot-dim-gap',   'dimGap',          0,  40, '보조선 간격');
    pair('annot-dim-over',  'dimOver',         0,  40, '보조선 넘침');
    pair('annot-dim-lift',  'dimLabelLift',    0,  40, '치수 글 띄움');
    /* ★크기 ＋ 단위 — 둘 중 ★무엇이 바뀌어도 ★`text` 를 ★다시 만든다(한 자리) */
    const dv = propPanel.querySelector('#annot-dim-val');
    const du = propPanel.querySelector('#annot-dim-unit');
    const applyDimText = () => {
      _writeProps(block, { text: _dimTextOf(dv?.value, du?.value) });
      if (du) _writeProps(block, { dimUnit: du.value });
    };
    if (dv) {
      dv.addEventListener('input', applyDimText);
      dv.addEventListener('change', () => window.pushHistory?.('치수 값'));
    }
    if (du) du.addEventListener('change', () => { applyDimText(); window.pushHistory?.('치수 단위'); });

    _refreshDimMeasured(block);

    const exs = propPanel.querySelector('#annot-dim-extstyle');
    if (exs) exs.addEventListener('change', () => {
      _writeProps(block, { dimExtStyle: exs.value });
      window.pushHistory?.('보조선 선꼴');
    });

    const ext = propPanel.querySelector('#annot-dim-ext');
    if (ext) ext.addEventListener('change', () => {
      _writeProps(block, { dimShowExt: ext.checked });
      window.pushHistory?.('보조선 보임');
    });
  }

  // 선 색 — 공용 colorField
  wireColorField('annot-stroke', {
    initialAlpha: strokeAlpha,
    onApply: (c) => _writeProps(block, { strokeColor: c }),
    onCommit: () => window.pushHistory?.('선 색'),
  });

  // 선 두께
  /* 표준 Stroke 2-5 — 선 굵기 = 부품(어댑터 = 옛 _writeProps strokeWidth · change = 이력 «선 두께») · 색은 위 옛 wireColorField('annot-stroke') 그대로(부품 색 배선 안 함) */
  let _lineLbl = '선 두께';   // 마지막으로 바꾼 칸의 이력 이름(굵기 = 선 두께 · ⫶ 선 꼴 = 선 꼴)
  wireStrokeSection({ prefix: 'annot-line', widthId: 'annot-stroke-w-num', minWidth: 0.5, maxWidth: 8, step: 0.5, noColor: true,
    adapter: { width: (v) => { _lineLbl = '선 두께'; _writeProps(block, { strokeWidth: v }); }, look: (part) => { if (part.style) { _lineLbl = '선 꼴'; _writeProps(block, { lineStyle: part.style }); } }, commit: () => window.pushHistory?.(_lineLbl) } });   // 미카사 7판 곁(209): 선 꼴 바꿈 이력 이름 = «선 꼴»(옛: 굵기와 같은 commit 이라 «선 두께»)

  // 시작점 모양 (공용 .prop-align-btn)
  propPanel.querySelectorAll('#annot-shape-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = btn.dataset.shape;
      propPanel.querySelectorAll('#annot-shape-group .prop-align-btn')
        .forEach(b => b.classList.toggle('active', b === btn));
      window.pushHistory?.('시작점 모양');
      _writeProps(block, { anchorShape: s });
      // ★1013t2C7 — 회전 줄·회전 손잡이는 모양에 따라 섰다 사라진다
      showAnnotationProperties(block);
      window.annotRefreshHandles?.(block);
    });
  });

  // 시작점 크기 — std128 W8: 슬라이더 걷음 · 옛 숫자 칸 배선 그대로(input 잘라 씀 · change 이력) + 라벨 끌기
  const aszN = propPanel.querySelector('#annot-anchor-size-num');
  aszN.addEventListener('input', () => {
    const v = Math.min(24, Math.max(2, parseFloat(aszN.value) || 2));
    _writeProps(block, { anchorSize: v });
  });
  aszN.addEventListener('change', () => window.pushHistory?.('시작점 크기'));
  wireNumberScrub(propPanel.querySelector('#annot-anchor-size-num-scrub'), aszN, { min: 2, max: 24 });

  // ★1013t2C7 시작점 회전 — input 에서 쓰고(그림·손잡이 같이) change 에서 찍는다(push-after · prop-shape 「회전°」 꼴)
  const rotN = propPanel.querySelector('#annot-anchor-rot-num');
  const rotReset = propPanel.querySelector('#annot-anchor-rot-reset');
  const applyRot = (v) => {
    window.annotSetAnchorRot?.(block, parseFloat(v) || 0);
    const r = window.annotAnchorRotOf?.(block) || 0;
    if (rotReset) { rotReset.disabled = r === 0; rotReset.title = r === 0 ? _rotWhy() : ''; }
    return r;
  };
  if (rotN) {   // std128 W8 — 슬라이더 걷음 · 감기(wrap) 배선은 옛 숫자 칸 그대로 + 라벨 끌기
    rotN.addEventListener('input',  () => { applyRot(rotN.value); });
    // 확정(change) 때는 숫자칸에도 «감긴» 값을 되쓴다(200 → −160 · 이벨 D2). input 중엔 안 쓴다 — 치는 도중 '-' 등을 덮지 않게.
    rotN.addEventListener('change', () => { const r = applyRot(rotN.value); rotN.value = r; window.pushHistory?.('시작점 회전'); });
    wireNumberScrub(propPanel.querySelector('#annot-anchor-rot-num-scrub'), rotN, { min: LIM.anchorRot.min, max: LIM.anchorRot.max });
  }
  rotReset?.addEventListener('click', () => {
    if (!window.annotResetAnchorRot?.(block)) return;
    showAnnotationProperties(block);
    window.pushHistory?.('시작점 방향 되돌리기');
  });

  // 라벨 모드 토글 — U403 G3: 고르개는 옛 class 꼴(끔 = id 없음 · 켬 = id 있음 둘 다 맞음)
  propPanel.querySelectorAll('#annot-label-mode-group .prop-align-btn, .prop-align-btn[data-annot-label-mode]').forEach(btn => {   // 무리 id 말고 단추 속성(U403 sticker.js BTNS 칸 흩음 · 끔 = 무리 id · 켬 = 무리 표 data-annot-label-mode · 패널 전체 선택자 0 · 지디 261227)
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (mode === st.labelMode) return;
      _writeProps(block, { labelMode: mode });
      window.pushHistory?.('라벨 모드');
      showAnnotationProperties(block); // UI 재빌드
    });
  });

  /* ★1013t1A2 — 글 입력칸(#annot-text)은 걷었다(현빈 「우측패널에 굳이 텍스트 입력할 플레이스홀더는 필요없음」).
     글은 캔버스에서 쓴다: 만든 직후 자동 편집(annotation-tool.js) · 라벨 더블클릭 — 둘 다 annotation-select.js annotBeginLabelEdit 한 벌(1013t2C6). */
  // ── 텍스트 모드 wireup (텍스트 모드일 때만 DOM 존재) ──
  const fsN = propPanel.querySelector('#annot-typo-size-number');
  if (fsN) {
    /* ★1017t1h3 — 고른 글자가 있으면 ★그 글자만, 없으면 ★예전 그대로 라벨 전체(_annotApplyToSelection 머리말). */
    fsN.addEventListener('input', () => {
      const v = Math.min(48, Math.max(8, parseFloat(fsN.value) || 8));
      if (_annotApplyToSelection(block, 'fontSize', v + 'px')) return;
      _writeProps(block, { labelFontSize: v });
    });
    fsN.addEventListener('change', () => window.pushHistory?.('라벨 크기'));
  }

  if (propPanel.querySelector('[data-color-field="annot-label-color"]') || document.getElementById('annot-label-color-hex')) {
    wireColorField('annot-label-color', {
      initialAlpha: labelColorAlpha,
      // ★1017t1h3 — 크기와 같은 규약: 고른 글자가 있으면 그 글자만.
      onApply: (c) => { if (_annotApplyToSelection(block, 'color', c)) return; _writeProps(block, { labelColor: c }); },
      onCommit: () => window.pushHistory?.('라벨 색'),
    });
  }

  // ── 이미지 모드 wireup ──
  const uploadBtn = propPanel.querySelector('#annot-label-img-upload');
  if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = e => {
        const file = e.target.files[0];
        if (!file || !file.type.startsWith('image/')) return;
        if (file.size > 10 * 1024 * 1024) { alert('이미지 파일은 10MB 이하만 업로드할 수 있습니다.'); return; }
        const reader = new FileReader();
        reader.onload = ev => {
          _writeProps(block, { labelImageSrc: ev.target.result });
          window.pushHistory?.('라벨 이미지');
          showAnnotationProperties(block); // 미리보기 갱신
        };
        reader.readAsDataURL(file);
      };
      input.click();
    });
  }
  const removeBtn = propPanel.querySelector('#annot-label-img-remove');
  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      _writeProps(block, { labelImageSrc: '' });
      window.pushHistory?.('라벨 이미지 제거');
      showAnnotationProperties(block);
    });
  }
  wireLayoutSection({ commit: () => window.pushHistory?.('라벨 이미지 크기'), w: { numberId: 'annot-img-size-num', min: 20, max: 800, apply: (v) => _writeProps(block, { labelImageSize: v }) } });   // C3 — 슬라이더 걷음

  const imgRN = propPanel.querySelector('#annot-img-radius-num');   // 부위 R 슬롯(표준 Appearance A3 · 슬라이더 걷음) — 옛 숫자 칸 배선 그대로 + 라벨 끌기
  if (imgRN) {
    imgRN.addEventListener('input', () => {
      const v = Math.min(50, Math.max(0, parseFloat(imgRN.value) || 0));
      _writeProps(block, { labelImageRadius: v });
    });
    imgRN.addEventListener('change', () => window.pushHistory?.('라벨 이미지 라운드'));
    wireNumberScrub(propPanel.querySelector('#annot-img-radius-num-scrub'), imgRN, { min: 0, max: 50 });
  }

  // ★1017t1h5 — 「없음」 발견 가능성: 알파 0 이면 스와치에 swatch-none(체커)을 켠다(prop-grid.js 꼴).
  const bgSwatch = propPanel.querySelector('#annot-label-bg-color')?.closest('.prop-color-swatch');
  bgSwatch?.classList.toggle('swatch-none', labelBgAlpha === 0);
  const borderSwatch = propPanel.querySelector('#annot-label-border-color')?.closest('.prop-color-swatch');
  borderSwatch?.classList.toggle('swatch-none', labelBorderAlpha === 0);

  /* 미카사 19판 C 220 — − = 칠 지우기: labelBg 'transparent'(옛 «투명도 0» 값 · 키를 안 지움 = 닫힌 명부 ANNOT_DATA_KEYS 순서 지킴) · 이력 한 칸 · 눈 = 157 숨김 키(블럭 속성 · 명부 밖 — rebindAll 은 명부 키만 덮어쓰고 블럭 속성을 안 지움 · 그리기 = css editor-blocks F6-2b) */
  wireFillSection({ prefix: 'annot-fill', adapter: { hide: (on) => setFillHiddenKey(block, on), none: () => { fillLast.set(block.id, _readState(block).labelBg);   /* 331 덧 2(미카사 54판 A2) — 누르는 «그 순간» 값(옛: 패널 열 때 st 를 기억 → HEX 바꾼 뒤 − ＋ 가 옛 색) */ _writeProps(block, { labelBg: 'transparent' }); showAnnotationProperties(block); },
    add: () => { _writeProps(block, { labelBg: fillLast.get(block.id, window.ANNOT_DEFAULTS?.labelBg || st.labelBg) }); showAnnotationProperties(block); },   /* 331 덧 ＋ = 지우기 전 색 · 없으면 기존 기본 색(ANNOT_DEFAULTS · 새 hex 0) */
    commit: () => window.pushHistory?.('라벨 배경') } });
  wireColorField('annot-label-bg', {
    initialAlpha: labelBgAlpha,
    gradientValue: _gradOf(st.labelBg),   // grad — 재오픈 = 그라데이션 탭(그리기는 이미 background:)
    onApply: (c) => { _writeProps(block, { labelBg: c }); bgSwatch?.classList.toggle('swatch-none', parseAlphaFromColor(c) === 0); setFillKindName(document.getElementById('annot-label-bg-hex'), 'solid'); },
    onGradient: (css, commit) => { _writeProps(block, { labelBg: css }); bgSwatch?.classList.remove('swatch-none'); setFillKindName(document.getElementById('annot-label-bg-hex'), fillKindOfCss(css)); if (commit) window.pushHistory?.('라벨 배경'); },
    onCommit: () => window.pushHistory?.('라벨 배경'),
  });
  wireColorField('annot-label-border', {
    initialAlpha: labelBorderAlpha,
    onApply: (c) => { _writeProps(block, { labelBorderColor: c }); borderSwatch?.classList.toggle('swatch-none', parseAlphaFromColor(c) === 0); },
    onCommit: () => window.pushHistory?.('라벨 테두리'),
  });

  // 선 스타일 토글

  // 선 두께
  /* 표준 Stroke 2-5 — «Label border» = 부품(머리 ＋/− · 없음 = 굵기 0 · 켜면 지난 굵기 · 없으면 1) · 선 꼴 = ⫶ 팝오버 · 쓰기 = 옛 _writeProps · 이력 이름 옛 그대로 · 색은 위 옛 wireColorField('annot-label-border') */
  wireStrokeSection({ prefix: 'annot-lb', widthId: 'annot-border-w-num', minWidth: 0, maxWidth: 8, step: 0.5, onWidth: 1, noColor: true,
    adapter: { width: (v) => _writeProps(block, { labelBorderWidth: v }), look: (part) => { if (part.style) _writeProps(block, { labelBorderStyle: part.style }); }, commit: () => window.pushHistory?.('선 두께') } });

  // ★1017t1h5 — 여백(패딩). 건드려야만 CSS 기본(4px 8px)을 사방 동일 값으로 이긴다.
  wireLayoutSection({ commit: () => window.pushHistory?.('라벨 여백'), w: { numberId: 'annot-label-pad-num', max: 24, apply: (v) => _writeProps(block, { labelPad: v }) } });   // C3 — 슬라이더 걷음

  /* ★1013t2C6 — 라벨 너비. ★L4b(현빈 L-2) — 칸 = 표준 Layout 부품 배선(input = 바로 · change = 잘라 + 이력 한 번 · 빈 칸 = 옛 값 · 라벨 끌기) · 자동은 아래 모드 드롭다운으로(옛 «빈 칸 = 자동» 길 걷음) */
  wireLayoutSection({ commit: () => window.pushHistory?.('라벨 너비'),
    w: { numberId: 'annot-label-w', min: LIM.labelWidth.min, max: LIM.labelWidth.max, read: () => parseFloat(block.dataset.labelWidth), apply: (v) => _writeProps(block, { labelWidth: v }) } });
  /* ★L4b 너비 모드 — 자동 = 옛 «자동» 단추 길(키 지움) · 고정 = 지금 그려진 라벨 폭(라벨 손잡이 끌기와 같은 자 offsetWidth)을 키로 */
  propPanel.querySelector('#annot-label-w-mode')?.addEventListener('change', (e) => {
    const auto = e.target.value === 'auto';
    if (auto === (block.dataset.labelWidth == null)) return;
    _writeProps(block, { labelWidth: auto ? null : Math.round(block.querySelector('.annot-label')?.offsetWidth || LIM.labelWidth.min) });
    showAnnotationProperties(block);
    window.pushHistory?.(auto ? '라벨 너비 자동' : '라벨 너비');
  });
  // ★택일5 — 모서리(치수선만 · 칸이 없으면 무동작). 건드려야만 CSS 기본(4px)을 이긴다 — 여백(labelPad)과 같은 꼴.
  wireAppearanceSection({ op: { numberId: 'annot-label-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // A4 Opacity(블럭)
  wireAppearanceSection({ radius: { numberId: 'annot-label-radius-num', max: 50, apply: (v) => _writeProps(block, { labelRadius: v }), commit: () => window.pushHistory?.('라벨 모서리'),
    corners: { read: () => readCorners(block.dataset, 'labelRadius', block.dataset.labelRadius ?? 4), apply: (a) => { const w = readCorners(block.dataset, 'labelRadius'); writeCorners(block.dataset, 'labelRadius', a); if (cornersRedraw(w, a)) _writeProps(block, {}); } } } });   // 모서리 따로(7-3) — 치수선만(칸 없으면 무동작)   // 표준 R(치수선만 · 칸 없으면 무동작) · 범위 = ANNOT_LIMITS.labelRadius 0~50 과 같음

  // ★1013t1A3 라벨 위치 — 쓰고 → 다시 그리고(패널 포함) → 찍는다(push-after · tests/unit/prop-push-after)
  const dxIn = propPanel.querySelector('#annot-label-dx');
  const dyIn = propPanel.querySelector('#annot-label-dy');
  const onOffset = () => {
    if (!window.annotSetLabelOffset?.(block, parseFloat(dxIn.value) || 0, parseFloat(dyIn.value) || 0)) return;
    showAnnotationProperties(block);
    window.pushHistory?.('라벨 위치');
  };
  dxIn?.addEventListener('change', onOffset);
  dyIn?.addEventListener('change', onOffset);
  wireNumberScrub(propPanel.querySelector('#annot-label-dx-scrub'), dxIn, { min: LIM.labelDx.min, max: LIM.labelDx.max });   // 라벨 끌기 = 놓을 때 change 한 번(위 onOffset)
  wireNumberScrub(propPanel.querySelector('#annot-label-dy-scrub'), dyIn, { min: LIM.labelDy.min, max: LIM.labelDy.max });
  propPanel.querySelector('#annot-label-reset')?.addEventListener('click', () => {
    if (!window.annotResetLabelOffset?.(block)) return;
    showAnnotationProperties(block);
    window.pushHistory?.('라벨 위치 되돌리기');
  });
}
window.showAnnotationProperties = showAnnotationProperties;

export function hideAnnotationProperties() {
  // 현재 패널이 annotation 마커인 경우에만 비움 (다른 블록 선택 중 충돌 방지)
  if (!propPanel) return;
  if (propPanel.querySelector('[data-prop-panel="annotation"]')) {
    renderPanel(null, {});   // 비우기도 틀로(패널 직접 쓰기 0 — U6 센서스)
    window.showPageProperties?.();
  }
}
window.hideAnnotationProperties = hideAnnotationProperties;

// ── 유틸 ─────────────────────────────────────────────────────────────────
function _hex(c) {
  if (!c) return '#000000';
  if (/^#[0-9a-fA-F]{6}$/.test(c)) return c;
  // rgba/rgb → hex
  const m = String(c).match(/\d+/g);
  if (!m || m.length < 3) return '#000000';
  return '#' + m.slice(0, 3).map(n => Math.max(0, Math.min(255, parseInt(n))).toString(16).padStart(2, '0')).join('');
}
function _shapeIcon(s) {
  // currentColor 사용 → .prop-align-btn.active 시 흰색으로 자연스럽게 반전
  if (s === 'square')   return `<svg width="14" height="14" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" fill="currentColor"/></svg>`;
  if (s === 'triangle') return `<svg width="14" height="14" viewBox="0 0 16 16"><polygon points="8,2 14,13 2,13" fill="currentColor"/></svg>`;
  if (s === 'none')     return `<svg width="14" height="14" viewBox="0 0 16 16"><line x1="3" y1="13" x2="13" y2="3" stroke="currentColor" stroke-width="1.4"/><line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" stroke-width="1.4"/></svg>`;
  if (s === 'glow')     return `<svg width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="currentColor" opacity="0.3"/><circle cx="8" cy="8" r="3" fill="currentColor"/></svg>`;
  if (s === 'arrowhead') return `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4,3 12,8 4,13"/></svg>`;
  return `<svg width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="currentColor"/></svg>`;
}
