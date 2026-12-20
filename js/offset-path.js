/* offset-path.js — 0.9.13 77 t13B-04 Offset Path 1차(DOM). 셈 = offset-path-geom.js(순수).
 * 꼴(현빈 261119 ⓑ 일러 꼴 · 지디 261125 R2·R3): 고른 사각·원 → «새 도형» 하나(원본 무변) = 같은 칠·선 · 상자 ±2d · 자리 −d ·
 *   원본 «바로 아래 층»(같은 부모 안에서 원본 바로 앞 = 겹친 떠 있는 것끼리는 DOM 순서가 층) · 새 것이 골라짐 · 이력 한 칸(push-after).
 * 1차 = «떠 있는» 원본만(IAL 섹션 오버레이 · 자유 프레임 안 절대 자리) — 흐름 원본은 떠 있는 새 도형을 그 아래 층에 둘 수 없다
 *   (IAL = 섹션 직속 z 80 · 흐름 = section-inner 안) ⇒ «먼저 Ignore Auto Layout» 알림만(지디 판정 ⓐ).
 * FigCraft 와 갈린 점: FigCraft vector.offset 은 그 도형을 제자리에서 벡터로 바꾼다(파괴 · crates/engine/src/vector_offset_tests.rs:41-49) — 현빈 결정(새 도형)이 우선. */
import { offsetBox, offsetPolygon } from './offset-path-geom.js';
import { posElOf, isFloat, _applyOverlayPos, enterFloat, flowLayerUnitOf, flowLayerK, setFlowLayer } from './overlay-float.js';

const _wrapOf = (block) => (block?.parentElement?.matches?.('.frame-block') && block.parentElement.querySelector(':scope > .shape-block') === block) ? block.parentElement : block;
/** 좌표를 가진 단위인가 — IAL(섹션·프레임 직속 떠 있음) 또는 자유 프레임 안 절대 자리 */
function _isPositioned(unit) {
  if (!unit) return false;
  if (unit.dataset.overlayBlock === 'true') return true;
  return !!unit.parentElement?.matches?.('.frame-block[data-free-layout="true"]') && getComputedStyle(unit).position === 'absolute';
}

/** #259 — 별·다각형 polygon 마다 점(viewBox) → 상자 px(preserveAspectRatio none = 축마다 늘임) → offsetPolygon · 새 상자 = 모든 점 bbox
 *  @returns {{box:{w,h,dx,dy}, polys:string[]}|null} polys = 새 상자 px 기준 points 글 */
function _polyOffset(block, w, h, d, join) {
  const svg = block.querySelector('svg'), els = [...(svg?.querySelectorAll('polygon') || [])];
  const vb = (svg?.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (!els.length || vb.length !== 4 || !(vb[2] > 0) || !(vb[3] > 0)) return null;
  const sx = w / vb[2], sy = h / vb[3];
  const outs = els.map((el) => offsetPolygon((el.getAttribute('points') || '').trim().split(/\s+/).map((q) => { const [x, y] = q.split(',').map(Number); return [(x - vb[0]) * sx, (y - vb[1]) * sy]; }), d, join));
  if (outs.some((o) => !o)) return null;
  const all = outs.flat(), x0 = Math.min(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1]));
  const k = (v) => Math.round(v * 100) / 100 || 0;
  const bw = k(Math.max(...all.map((p) => p[0])) - x0), bh = k(Math.max(...all.map((p) => p[1])) - y0);
  if (bw < 1 || bh < 1) return null;
  return { box: { w: bw, h: bh, r: 0, dx: k(x0), dy: k(y0) }, polys: outs.map((o) => o.map(([x, y]) => `${k(x - x0)},${k(y - y0)}`).join(' ')) };
}

const _FLOW_WHY = 'This shape is in auto layout — use Ignore Auto Layout first';
/* #259(T2-15510-31 · f3 빨) — 섹션 흐름 직속 도형도 된다: 새 도형 = 그 자리에서 띄운 사본(흐름 자리 안 밀림) · 섹션 떠 있는 것 맨 아래 · 원본 흐름 단위는 층 키(data-z-layer · 371 옛 키)로 그 위 = 원본 «바로 위» 그대로 */
const _isFlowUnit = (unit) => !!unit && flowLayerUnitOf(unit) === unit;
/** 패널 단추 막음 까닭 — '' = 됨 */
export function offsetPathWhy(block) { const unit = posElOf(block) || _wrapOf(block); return _isPositioned(unit) || _isFlowUnit(unit) ? '' : _FLOW_WHY; }
if (typeof window !== 'undefined') window.offsetPathWhy = offsetPathWhy;

/** @returns {{ok:true, block:Element}|{ok:false, why:string}} */
export function applyOffsetPath(block, d, join = 'miter') {   // #259 지디 — 기본 = 일러 Miter
  if (!block?.classList?.contains('shape-block')) return { ok: false, why: 'Not a shape' };
  const type = block.dataset.shapeType || 'rectangle';
  const poly = type === 'star' || type === 'polygon';   // #259 별·다각형 = 제 윤곽(Round·Miter) · 사각·원 = 옛 상자 셈 그대로
  if (type !== 'rectangle' && type !== 'ellipse' && !poly) return { ok: false, why: 'Offset Path works on rectangles, circles, stars and polygons only' };
  const unit = posElOf(block) || _wrapOf(block);
  const flow = !_isPositioned(unit) && _isFlowUnit(unit);
  if (!_isPositioned(unit) && !flow) return { ok: false, why: _FLOW_WHY };
  /* ★327⑤ 도형 제 Corner radius(data-shape-radius · 사각형)가 있으면 그것 · 없으면 옛 바깥 그릇 radius 그대로
     모서리 따로(네 값) = 사본 모서리마다 «각자 + 오프셋»(아래 own 갈래 · 3회차 덧) · 상자 크기·자리는 한 값(대표)으로 잰다 */
  const own = type === 'rectangle' && block.dataset.shapeRadius != null;   // 키 data-shape-radius(리뷰 ① · 옛 data-radius = 이 파일이 써 온 그릇 꼴 · 손 0)
  const w = unit.offsetWidth, h = unit.offsetHeight, r = parseFloat(own ? block.dataset.shapeRadius : unit.dataset.radius) || 0;
  const pb = poly ? _polyOffset(block, w, h, Number(d), join) : null;
  const box = poly ? pb?.box : offsetBox({ type, w, h, r, d: Number(d), join });
  if (!box) return { ok: false, why: 'That inset would make the shape disappear' };
  let x0 = Number(unit.dataset.offsetX ?? parseFloat(unit.style.left)) || 0, y0 = Number(unit.dataset.offsetY ?? parseFloat(unit.style.top)) || 0;
  const c = window.duplicateUnitBefore?.(unit);   // editor.js — 새 id · 원본 «바로 앞»(= 아래 층) · 고름 없음
  if (!c) return { ok: false, why: 'Could not copy the shape' };
  if (flow) {   // #259 — 사본이 원본 자리에 선 채 띄움(enterFloat = 그려진 자리 그대로) → 원본은 제 흐름 자리로 돌아옴 · 사본 = 섹션 떠 있는 것 맨 아래 · 원본 층 = 그 위
    if (!enterFloat(c)) { c.remove(); return { ok: false, why: 'Could not copy the shape' }; }
    const sec = c.parentElement, first = [...sec.children].find((o) => o !== c && o.dataset?.overlayBlock === 'true');
    if (first) sec.insertBefore(c, first);
    if (!flowLayerK(unit)) setFlowLayer(unit, 1);
    x0 = Number(c.dataset.offsetX ?? parseFloat(c.style.left)) || 0; y0 = Number(c.dataset.offsetY ?? parseFloat(c.style.top)) || 0;
  }
  c.style.width = box.w + 'px'; c.style.height = box.h + 'px'; c.style.minHeight = box.h + 'px';
  if (c.dataset.width != null || c.dataset.height != null) { c.dataset.width = String(box.w); c.dataset.height = String(box.h); }
  if (own) {   // ★327⑤ 새 도형 제 키로(그릇 자르기 0) — 그리기 = 아래 refreshShapeInnerSVG
    const nsb = c.querySelector(':scope > .shape-block') || c;
    /* 327⑤ 3회차 덧(탑 261202) — 모서리 따로면 사본도 넷 «각자 + 오프셋»(0 은 0 유지 · 음수 0 하한) · 대표 한 값 = 그 최대(패널 규칙) · 넷 다 0 = 키 없음 */
    const rc = window.cornerRadii?.readCorners(block.dataset, 'shapeRadius', block.dataset.shapeRadius) ?? null;
    if (rc) {
      const nc = rc.map((v) => (v > 0 ? Math.max(0, Math.round(v + Number(d))) : 0)), m = Math.max(...nc);
      window.cornerRadii.writeCorners(nsb.dataset, 'shapeRadius', m > 0 ? nc : null);
      if (m > 0) nsb.dataset.shapeRadius = String(m); else delete nsb.dataset.shapeRadius;
    } else {
      if (box.r > 0) nsb.dataset.shapeRadius = String(box.r); else delete nsb.dataset.shapeRadius;
      window.cornerRadii?.writeCorners(nsb.dataset, 'shapeRadius', null);
    }
  } else if (type === 'rectangle') {
    if (box.r > 0) { c.dataset.radius = String(box.r); c.style.borderRadius = box.r + 'px'; c.style.overflow = 'hidden'; }
    else { delete c.dataset.radius; c.style.borderRadius = ''; }
    window.cornerRadii?.writeCorners(c.dataset, 'radius', null);   // 한 값 쓰는 바깥 길 = 모서리 따로 끔(7-3 · 리뷰 ❻ · 복제본이 네 키를 물려받지 않게)
  }
  if (isFloat(c) || c.dataset.overlayBlock === 'true') _applyOverlayPos(c, Math.round(x0 + box.dx), Math.round(y0 + box.dy));
  else { const nx = Math.round(x0 + box.dx), ny = Math.round(y0 + box.dy); c.style.left = nx + 'px'; c.style.top = ny + 'px'; c.dataset.offsetX = String(nx); c.dataset.offsetY = String(ny); }
  const nb = c.querySelector(':scope > .shape-block') || c;
  if (pb) {   // 새 도형 svg = 새 상자 px viewBox · 점 = 오프셋 윤곽(별 키로 다시 그리면 별 꼴로 돌아감 — 일러도 결과는 맨 패스)
    const svg = nb.querySelector('svg');
    svg?.setAttribute('viewBox', `0 0 ${box.w} ${box.h}`);
    [...(svg?.querySelectorAll('polygon') || [])].forEach((el, i) => pb.polys[i] && el.setAttribute('points', pb.polys[i]));
  }
  window.refreshShapeInnerSVG?.(nb);
  window.buildLayerPanel?.();
  window.deselectAll?.(); window.selectBlock?.(nb.id); window.showShapeProperties?.(nb);
  window.pushHistory?.('Offset Path');
  window.scheduleAutoSave?.();
  return { ok: true, block: nb };
}
if (typeof window !== 'undefined') window.applyOffsetPath = applyOffsetPath;
