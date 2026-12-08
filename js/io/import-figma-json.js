/* ═══════════════════════════════════════════════════════════════
   FIGMA → EDITOR IMPORT
   Figma 플러그인이 내보낸 JSON을 에디터 섹션으로 변환해 삽입한다.
   섹션 단위로 임포트하며, rebindAll() 이후 완전히 활성화된다.
═══════════════════════════════════════════════════════════════ */
import { canvasEl, state } from '../globals.js';
import { sanitizeSvgString, SVG_MAX_LEN_CEIL } from '../util/sanitize-svg.js';
import { svgImportSize } from '../util/svg-import-size.js';
import { starPointsList, starViewBox } from '../shape-star.js';   // 313 — 별 꼭짓점·통통함 그리기(패널 _applyStarGeom 과 같은 자 · import 0 순수 모듈)

/* ── ID 생성 (drag-utils.genId와 동일 형식) ── */
function _genId(prefix) {
  return (prefix || 'b') + '_' + Math.random().toString(36).slice(2, 9);
}

/* ── 텍스트 fontSize → 에디터 variant 매핑 ──
   TEXT_DEFAULTS (export-figma-json.js 기준 역매핑)
   h1: 104  h2: 72  h3: 52  body: 36  caption/label: 26
*/
function _mapTextVariant(fontSize, fontWeight) {
  if (fontSize >= 90) return { cls: 'tb-h1', dataType: 'heading' };
  if (fontSize >= 60) return { cls: 'tb-h2', dataType: 'heading' };
  if (fontSize >= 44) return { cls: 'tb-h3', dataType: 'heading' };
  if (fontSize >= 30) return { cls: 'tb-body', dataType: 'body' };
  if (fontWeight >= 600) return { cls: 'tb-label', dataType: 'label' };
  return { cls: 'tb-caption', dataType: 'caption' };
}

/* ── 바깥 JSON 값 거르기 (FIGMA-IMPORT-STYLE-INJECTION-01 · 보안) ──
   아래 HTML 은 insertAdjacentHTML/innerHTML 로 들어간다(CSP 'unsafe-inline') — style="…"·src="…" 에 넣는 값은 모두 여기를 지난다.
   숫자 = 유한·범위 안 숫자(숫자뿐인 글자 포함)만 · 색 = #hex / rgb()·rgba() 만 · 정렬 = 넷 · 글꼴 = 글자·숫자·빈칸·-_ 만 · 그림 = data:image/…;base64 · https: 만. 아니면 기본값. */
function _num(v, def, min, max) {
  const n = typeof v === 'number' ? v : (typeof v === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(v) ? Number(v) : NaN);
  return Number.isFinite(n) && n >= min && n <= max ? n : def;
}
const _cssColor = (v, def) => (typeof v === 'string' && (/^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\(\s*[\d.\s,%]+\)$/i.test(v)) ? v : def);
const _align = (v) => (['left', 'center', 'right', 'justify'].includes(v) ? v : 'left');
const _fontName = (v) => (typeof v === 'string' && /^[\p{L}\p{N} _-]{1,64}$/u.test(v) ? v : '');
const _imgSrc = (v) => (typeof v === 'string' && (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(v) || /^https:\/\/[^\s"'<>]+$/i.test(v)) ? v : '');

/* ── 텍스트 블록 HTML ── */
function _buildTextBlockHTML(child) {
  const style = child.style || {};
  const fontSize   = _num(style.fontSize, 36, 1, 1000);
  const fontWeight = _num(style.fontWeight, 400, 1, 1000);
  const color      = _cssColor(style.color, '#111111');
  const textAlign  = _align(style.textAlign);
  const lineHeight = _num(style.lineHeight, 1.6, 0.1, 10);
  const ls         = _num(style.letterSpacing, 0, -100, 100);
  const lsPx       = ls ? `letter-spacing:${ls}px;` : '';
  const ff         = _fontName(style.fontFamily);
  const fontFamily = ff ? `font-family:'${ff}',sans-serif;` : '';

  const { cls, dataType } = _mapTextVariant(fontSize, fontWeight);
  const tbId = _genId('tb');

  return `<div class="text-block" data-type="${dataType}" id="${tbId}">` +
    `<div class="${cls}" style="font-size:${fontSize}px;font-weight:${fontWeight};` +
    `color:${color};line-height:${lineHeight};${lsPx}text-align:${textAlign};${fontFamily}" ` +
    `contenteditable="false">${_escapeHtml(child.text || '')}</div>` +
    `</div>`;
}

/* ── 에셋 블록 HTML ── */
function _buildAssetBlockHTML(child) {
  const abId  = _genId('ab');
  const h     = _num(child.height, 780, 1, 20000);
  const src   = _escapeHtml(_imgSrc(child.imageData));
  const imgTag = src
    ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover;pointer-events:none;">`
    : '';
  const hasCls = src ? ' has-image' : '';

  return `<div class="asset-block${hasCls}" id="${abId}" data-align="center"` +
    ` data-overlay="false" style="height:${h}px">` +
    `${imgTag}<div class="asset-overlay"></div>` +
    `</div>`;
}

/* ── VECTOR → 벡터 블럭 (t3-06 (A) · 현빈 결정 «가져와 쓰는» 수준) ──
   옛 길: VECTOR 도 _buildAssetBlockHTML = <img src=imageData> 로 굳었다(색·크기 손잡이 없음 · 플러그인 export_node_as_image 는 data: 머리 없는 base64 라 그대로면 깨진 그림).
   SVG 가 실려 오면(child.svg · imageData 가 data:image/svg+xml · mimeType image/svg+xml 인 맨 base64) 거르개를 지나 벡터 블럭으로. 그 밖(PNG 등·못 읽음)은 옛 그림 길 그대로.
   ★그리기는 여기서 안 한다 — innerHTML 자리는 renderVector 하나(vector-block.js) · importFigmaFrames 가 넣은 뒤 부른다. */
function _figmaVectorSvg(child) {
  if (typeof child.svg === 'string') return child.svg;
  const d = typeof child.imageData === 'string' ? child.imageData.trim() : '';
  const m = d.match(/^data:image\/svg\+xml(;[^,]*)?,(.*)$/is);
  const b64 = m ? (/;base64/i.test(m[1] || '') ? m[2] : null) : (child.mimeType === 'image/svg+xml' ? d : null);
  try {
    if (b64 !== null) return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
    if (m) return decodeURIComponent(m[2]);
  } catch (_) { /* 못 읽으면 옛 그림 길 */ }
  return '';
}
function _buildVectorBlockHTML(child) {
  const clean = sanitizeSvgString(_figmaVectorSvg(child), { maxLen: SVG_MAX_LEN_CEIL });
  if (!clean) return '';
  const fit = svgImportSize(clean);
  const dim = (v, f) => (Number.isFinite(v) && v > 0 ? Math.min(4000, Math.max(10, Math.round(v))) : f);
  return `<div class="vector-block" data-type="vector" id="${_genId('vb')}" draggable="true"` +
    ` data-svg="${_escapeHtml(clean)}" data-color="#000000" data-w="${dim(child.width, fit.w)}" data-h="${dim(child.height, fit.h)}"` +
    ` data-layer-name="${_escapeHtml(child.name || 'Vector')}"><div class="vb-inner"></div></div>`;
}

/* ── 칠 있는 도형 → 고디터 도형(141 ◑ 사각형 · 313 원·별·다각형 · 지디 «가져오기 = Figma 기준») ──
   틀 = convertAssetToRect·addShapeBlock 과 같은 래퍼(makeFrameBlock) + makeShapeBlock(종류) — 새 꼴·손 HTML 을 안 만든다(앱 공장의 outerHTML).
   칠 = dataset.shapeColor + svg color(prop-shape 단색 칠과 같은 두 자리 · alpha = rgba() — parseAlphaFromColor 가 읽는 꼴) · 모서리 = 래퍼 radius(사각형만).
   별 = dataset.starPoints·starInner(패널 키) + 그 자(shape-star starPointsList)로 그린 points · 그라데이션 = window._applyShapeGradient + dataset.shapeGradient(패널·피커와 같은 길) ·
   노드 opacity = window.setBlockOpacity(A4 · 패널 Opacity 와 같은 키 data-opacity).
   ★fill 키가 #rrggbb 로 실려 올 때만(클립보드 141·313) — 키 없는 옛 JSON·146 파일 가져오기는 옛 빈 칸 바이트 그대로 · 공장 없음(node)도 옛 칸. */
const _SHAPE_KINDS = ['rectangle', 'ellipse', 'star', 'polygon'];
const _HEX6 = /^#[0-9a-f]{6}$/i;
const _rgba = (hex, a) => (a < 1 ? `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${a})` : hex);
function _gradientDetail(g) {
  if (!g || (g.type !== 'linear' && g.type !== 'radial') || !Array.isArray(g.stops) || g.stops.length < 2) return null;
  const stops = g.stops.slice(0, 16).map((st) => ({ color: _HEX6.test(st?.color) ? st.color : '', offset: _num(st?.offset, 0, 0, 1), opacity: _num(st?.opacity, 1, 0, 1) }));
  if (stops.some((st) => !st.color)) return null;
  const angle = g.type === 'linear' ? _num(g.angle, 180, 0, 360) : 0;
  const css = `${g.type}-gradient(${g.type === 'linear' ? angle + 'deg' : 'circle'}, ${stops.map((st) => `${_rgba(st.color, st.opacity)} ${Math.round(st.offset * 100)}%`).join(', ')})`;
  return { css, type: g.type, angle, stops };
}
function _buildShapeHTML(child) {
  const fill = typeof child.fill === 'string' && _HEX6.test(child.fill) ? child.fill : '';
  const kind = child.shape == null ? 'rectangle' : (_SHAPE_KINDS.includes(child.shape) ? child.shape : '');
  const W = globalThis.window;
  if (!fill || !kind || typeof W?.makeShapeBlock !== 'function' || typeof W?.makeFrameBlock !== 'function') return '';
  const w = Math.round(_num(child.width, 100, 1, 20000)), h = Math.round(_num(child.height, 100, 1, 20000)), r = kind === 'rectangle' ? _num(child.radius, 0, 0, 10000) : 0;
  const { block } = W.makeShapeBlock(kind);   // shortcut: 다각형은 고디터 삼각형 하나뿐(변 수 키 없음) — Figma 변 수(sides)가 3 이 아니면 삼각형 근사 + 붙여넣기 알림 · 변 수 키가 생기면 그 키로
  const svg = block.querySelector('svg');
  const color = _rgba(fill, _num(child.fillOpacity, 1, 0, 1));
  block.dataset.shapeColor = color;
  if (svg) svg.style.color = color;
  if (kind === 'star' && svg) {
    const n = Math.round(_num(child.starPoints, 5, 3, 12)), inner = Math.round(_num(child.starInner, 40, 15, 95));
    block.dataset.starPoints = String(n); block.dataset.starInner = String(inner);
    svg.setAttribute('viewBox', starViewBox(1));
    svg.querySelector('polygon')?.setAttribute('points', starPointsList(n, 1, undefined, inner)[0]);
  }
  const gd = _gradientDetail(child.gradient);
  if (gd && svg && typeof W._applyShapeGradient === 'function') {
    W._applyShapeGradient(block, svg, gd);
    block.dataset.shapeColor = gd.css;
    block.dataset.shapeGradient = JSON.stringify({ type: gd.type, angle: gd.angle, stops: gd.stops });
  }
  const op = _num(child.opacity, 1, 0, 1);
  if (op < 1) W.setBlockOpacity?.(block, Math.round(op * 100));
  block.style.position = 'absolute'; block.style.left = '0'; block.style.top = '0';
  const ss = W.makeFrameBlock();
  const name = child.name || kind;
  ss.dataset.layerName = name; ss.setAttribute('data-layer-name', name);
  ss.dataset.width = String(w); ss.dataset.height = String(h);
  ss.style.width = w + 'px'; ss.style.height = h + 'px'; ss.style.minHeight = h + 'px'; ss.style.maxWidth = '100%';
  ss.style.backgroundColor = 'transparent'; ss.style.background = ''; ss.style.padding = '0'; ss.dataset.bg = '';
  ss.style.margin = '0 auto'; ss.style.alignSelf = 'center';
  if (r) { ss.dataset.radius = String(r); ss.style.borderRadius = r + 'px'; ss.style.overflow = 'hidden'; }
  ss.appendChild(block);
  return ss.outerHTML;
}

/* ── Gap 블록 HTML ── */
function _buildGapHTML(h) {
  return `<div class="gap-block" data-type="gap" id="${_genId('gb')}" style="height:${h}px"></div>`;
}

/* ── 단일 블록 → HTML 디스패치 ── */
function _buildBlockHTML(child) {
  if (child.type === 'TEXT') return _buildTextBlockHTML(child);
  if (child.type === 'VECTOR') return _buildVectorBlockHTML(child) || _buildAssetBlockHTML(child);
  if (child.type === 'IMAGE') return _buildAssetBlockHTML(child);
  if (child.type === 'RECTANGLE') {
    if (child.children && child.children.length > 0) {
      // 텍스트 자식이 있는 사각형 → 텍스트로 대표
      return _buildTextBlockHTML(child.children[0]);
    }
    return _buildShapeHTML(child) || _buildAssetBlockHTML(child);
  }
  return '';
}

/* ── Y 좌표 기준 행 그루핑 ──
   같은 행으로 인식하는 Y 허용 오차: 30px
*/
function _detectRows(children, frameWidth) {
  const sorted = [...children].sort((a, b) => (a.y || 0) - (b.y || 0));
  const rows = [];
  let curRow = [];
  let prevY  = null;
  const TOLERANCE = 30;

  for (const child of sorted) {
    const y = child.y || 0;
    if (prevY === null || Math.abs(y - prevY) <= TOLERANCE) {
      curRow.push(child);
    } else {
      if (curRow.length) rows.push(curRow);
      curRow = [child];
    }
    prevY = y;
  }
  if (curRow.length) rows.push(curRow);

  // 각 row에 col 너비 계산 (frameWidth 기준 %)
  return rows.map(rowChildren => {
    const total = rowChildren.reduce((s, c) => s + (c.width || frameWidth), 0);
    return rowChildren.map(c => ({
      child: c,
      widthPct: Math.round((c.width || frameWidth) / (total || frameWidth) * 100),
    }));
  });
}

/* ── 행 HTML (멀티 col 포함) ── */
function _buildRowHTML(rowDef) {
  const rowId = _genId('row');
  const layout = rowDef.length > 1 ? 'cols' : 'stack';
  const colsHTML = rowDef.map(({ child, widthPct }) => {
    const colId = _genId('col');
    const blockHTML = _buildBlockHTML(child);
    return `<div class="col" id="${colId}" data-width="${widthPct}">${blockHTML}</div>`;
  }).join('');
  return `<div class="row" id="${rowId}" data-layout="${layout}">${colsHTML}</div>`;
}

/* ── 프레임 하나 → section-block HTML ── */
export function convertFrameToSectionHTML(frame, index) {
  const secId   = _genId('sec');
  const bgColor = _cssColor(frame.background, '#ffffff');
  const secName = frame.name || `Section ${index + 1}`;
  const children = frame.children || [];

  // 행 그루핑 (Y 기준)
  const rowDefs = _detectRows(children, frame.width || 860);

  // 연속 행 사이 gap 삽입 (Y 간격 40px 이상)
  let innerHTML = '';
  let prevRowBottomY = null;
  const sorted = [...children].sort((a, b) => (a.y || 0) - (b.y || 0));

  for (const rowDef of rowDefs) {
    const firstChild = rowDef[0].child;
    const rowTopY    = firstChild.y || 0;
    if (prevRowBottomY !== null) {
      const gap = rowTopY - prevRowBottomY;
      if (gap >= 40) {
        innerHTML += _buildGapHTML(Math.min(gap, 200));
      }
    }
    innerHTML += _buildRowHTML(rowDef);
    const maxBottom = Math.max(...rowDef.map(({ child: c }) => (c.y || 0) + (c.height || 0)));
    prevRowBottomY = maxBottom;
  }

  return `<div class="section-block" id="${secId}" data-section="${index + 1}" ` +
    `data-name="${_escapeAttr(secName)}" style="background:${bgColor}">` +
    `<div class="section-hitzone"><span class="section-label">Section ${index + 1}</span></div>` +
    `<div class="section-toolbar">` +
    `</div>` +
    `<div class="section-inner">${innerHTML}</div>` +
    `</div>`;
}

/* ── JSON 유효성 검증 ── */
export function parseFigmaImportJSON(raw) {
  let data;
  try {
    data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    throw new Error('유효하지 않은 JSON 파일입니다.');
  }
  if (!data.frames || !Array.isArray(data.frames) || data.frames.length === 0) {
    throw new Error('frames 배열이 없거나 비어있습니다. Figma 플러그인 출력 형식을 확인하세요.');
  }
  return data;
}

/* ── 실제 임포트 실행 ──
   checked: 임포트할 frame 인덱스 배열 (없으면 전체)
*/
export function importFigmaFrames(frames, checked, { after: afterSection = null, preserveHistory = false } = {}) {
  const targets = checked && checked.length > 0
    ? frames.filter((_, i) => checked.includes(i))
    : frames;

  // 기존 캔버스를 비우지 않고 섹션을 추가 (섹션 단위 임포트 원칙)
  const existingCount = canvasEl.querySelectorAll('.section-block').length;
  /* 141 ③ — after(캔버스 안 섹션)가 오면 그 바로 뒤에 차례로(⌘V = 고른 섹션 뒤) · 없으면 옛 길 그대로 끝에.
     preserveHistory — ⌘V 는 이력을 지킨다(rebindAll 기본은 clearHistory → ⌘Z 가 붙이기 전으로 못 감 · 수지 탐침 len 4→2) · 파일 가져오기(doFigmaImport)도 같은 옵션(146) */
  let anchor = afterSection && canvasEl.contains(afterSection) ? afterSection : null;
  const added = [];

  targets.forEach((frame, i) => {
    /* OTHER-SINKS-01 — 들여온 글도 정리기 + div 맥락 노드로(붙일 기준 섹션 자리에서 다시 읽지 않음) · 거부한 프레임은 건너뜀 */
    let html;
    try { html = window.sanitizeCanvasHtml(convertFrameToSectionHTML(frame, existingCount + i)); }
    catch (e) { console.warn('[figma-import] 정리 실패 — 그 프레임 건너뜀', e); window.showToast?.('⚠️ 안전하게 읽지 못한 프레임은 넣지 않았습니다'); return; }
    const frag = window.canvasFragment(html), first = frag.firstElementChild;
    if (anchor) { anchor.after(frag); if (first) { anchor = first; added.push(first); } }
    else canvasEl.append(frag);
  });
  /* t3-06 (A) — 들여온 벡터 블럭을 그린다(유일한 그리기 문 renderVector · 그 안에서 한 번 더 거른다) */
  (afterSection && added.length ? added : [...canvasEl.querySelectorAll('.section-block')].slice(existingCount))
    .forEach((sec) => sec.querySelectorAll('.vector-block').forEach((b) => window.renderVector?.(b)));

  // 에디터 재바인딩
  if (window.rebindAll)       window.rebindAll(preserveHistory ? { preserveHistory: true } : undefined);
  if (window.buildLayerPanel) window.buildLayerPanel();
  if (window.pushHistory)     window.pushHistory('Figma 가져오기');
  if (window.triggerAutoSave) window.triggerAutoSave();
}

/* ── 파일 선택 → 프리뷰 모달 ── */
export function openFigmaImportPreview(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  // 파일 input 초기화 (같은 파일 재선택 허용)
  event.target.value = '';

  const reader = new FileReader();
  reader.onload = e => {
    let data;
    try {
      data = parseFigmaImportJSON(e.target.result);
    } catch (err) {
      alert('Figma JSON 파싱 오류: ' + err.message);
      return;
    }

    // 임시 저장
    window._figmaImportData = data;

    // 모달 프레임 목록 렌더링
    const listEl = document.getElementById('figma-import-list');
    listEl.innerHTML = data.frames.map((f, i) => `
      <label class="figma-sec-row" style="cursor:pointer;">
        <input type="checkbox" class="figma-import-cb" data-idx="${i}" checked
          style="accent-color:var(--ui-accent-primary); cursor:pointer; flex-shrink:0;">
        <span style="flex:1; font-size:11px; color:#ccc; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${_escapeHtml(f.name || `Frame ${i+1}`)}</span>
        <span style="font-size:10px; color:#555; white-space:nowrap;">${_num(f.width, 860, 1, 100000)}×${_num(f.height, 780, 1, 100000)}</span>
      </label>`).join('');

    document.getElementById('figma-import-modal').style.display = 'flex';
  };
  reader.readAsText(file);
}

export function doFigmaImport() {
  const data = window._figmaImportData;
  if (!data) return;

  const checked = [...document.querySelectorAll('.figma-import-cb:checked')]
    .map(cb => parseInt(cb.dataset.idx));

  if (checked.length === 0) { alert('임포트할 프레임을 선택하세요.'); return; }

  closeFigmaImportModal();
  importFigmaFrames(data.frames, checked, { preserveHistory: true });   // 146 — 파일 가져오기도 ⌘Z 한 번 = 가져오기 전(⌘V 141 과 같은 길)
  delete window._figmaImportData;
}

export function closeFigmaImportModal() {
  document.getElementById('figma-import-modal').style.display = 'none';
}

/* ── 유틸 ── */
function _escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function _escapeAttr(str) {
  /* ★앰퍼샌드를 «맨 먼저» 덮는다 (T-049) — 빠지면 실체참조가 든 이름이 되돌려 읽힐 때
     한 겹 풀려 나온다. 순서를 뒤로 미루면 이미 만든 &quot; 를 또 덮어 이중이 된다. */
  return String(str).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

/* ── window 노출 (inline onclick에서 접근) ── */
window.openFigmaImportPreview = openFigmaImportPreview;
window.doFigmaImport          = doFigmaImport;
window.closeFigmaImportModal  = closeFigmaImportModal;
