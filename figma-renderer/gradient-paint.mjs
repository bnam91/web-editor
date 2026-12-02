// gradient-paint.mjs — CSS 그라데이션 모델 → Figma GradientPaint (0918r2 textgrad, 순수 함수).
//
// 입력 모델 = goditor gradient-model 형식 {type:'linear'|'radial', angle(deg), stops:[{color:#hex, offset 0..1, opacity 0..1}]}
// 출력 = figma-plugin set_gradient 인자 {type, stops:[{position, color{r,g,b,a}}], gradientTransform}
//
// ★gradientTransform 의 뜻(Figma): 노드 정규화 좌표(0..1)의 점 [x,y,1] 에 T 를 곱하면 «그라데이션 공간» 좌표가 나온다.
//   선형: 그 x 가 곧 진행도 t(0=첫 스탑, 1=끝 스탑). 방사형: (0.5,0.5) 중심, 반지름 0.5 가 t=1.
//   기존 카드 오버레이의 세로 그라데이션 [[0,1,0],[-1,0,1]] 이 이 규약이며, 아래 공식에 180° 1×1 을 넣으면 정확히 그 값이 나온다.
//
// CSS 선형(각도 θ, 박스 w×h): 방향 d=(sinθ, −cosθ), 그라데이션 선 길이 L=|w·sinθ|+|h·cosθ|,
//   t(X,Y) = ((X−w/2)·d.x + (Y−h/2)·d.y)/L + 0.5  (X,Y 는 픽셀) → 정규화 x=X/w, y=Y/h 로 풀면 T 의 첫 행.
//   둘째 행은 픽셀 공간에서 d 에 수직인 축(p=(cosθ, sinθ)) — 선형에선 보이는 결과에 영향이 없고 역행렬이 존재하게만 한다.
// CSS 방사형 `circle`(= farthest-corner): 반지름 R=√(w²+h²)/2 → 모서리가 t=1.

function _hexToRgb01(hex) {
  const h = String(hex || '#000000').replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
  const n = (i) => (parseInt(full.slice(i, i + 2), 16) || 0) / 255;
  return { r: n(0), g: n(2), b: n(4) };
}

function _colorOf(c) {
  const s = String(c || '').trim();
  const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (m) return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255, a: m[4] == null ? 1 : +m[4] };
  return { ..._hexToRgb01(s), a: 1 };
}

const _clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(+v) ? +v : 0));

/** 스탑 → Figma 스탑 (위치 0..1 클램프·오름차순, 알파 = 색 알파 × opacity) */
export function figmaStops(stops, range) {
  const lo = range ? range.lo : 0, span = range ? (range.hi - range.lo) || 1 : 1;
  return (stops || [])
    .map(s => {
      const c = _colorOf(s.color);
      return { position: _clamp01(((Number(s.offset) || 0) - lo) / span), color: { r: c.r, g: c.g, b: c.b, a: stopAlpha(s) } };
    })
    .sort((a, b) => a.position - b.position);
}

/** 스탑 알파 «한 번만»(0919 QA) — parseGradient 는 rgba(…,a) 색과 opacity=a 를 «둘 다» 싣는다.
 *  곱하면 a² 가 된다(50% → 25%). opacity 가 1 미만이면 그게 정본, 1/없음이면 색 알파. (prop-shape shapeStopPaint 와 같은 규칙) */
export function stopAlpha(s) {
  const c = _colorOf(s && s.color);
  const o = (s && s.opacity != null && Number.isFinite(+s.opacity)) ? _clamp01(s.opacity) : null;
  return _clamp01(o == null || o >= 1 ? c.a : o);
}

/** 스탑 위치 범위 — 끝점을 도형 밖으로 끈 스탑(offset <0, >1)을 잘라 버리지 않고 선을 늘려 담는다(캔버스 svgStopRemap 과 같은 뜻). */
export function stopRange(stops) {
  const offs = (stops || []).map(s => Number(s.offset) || 0);
  return { lo: Math.min(0, ...offs), hi: Math.max(1, ...offs) };
}

/** 선형 CSS 각도 → gradientTransform (노드 정규화 → 그라데이션 공간) */
export function linearTransform(angleDeg, w, h) {
  const th = (Number(angleDeg) || 0) * Math.PI / 180;
  const sin = Math.sin(th), cos = Math.cos(th);
  const W = Math.max(1e-9, w), H = Math.max(1e-9, h);
  const L = Math.abs(W * sin) + Math.abs(H * cos) || 1;
  const a = W * sin / L, b = -H * cos / L;
  const a2 = W * cos / L, b2 = H * sin / L;
  return [
    [a, b, 0.5 - (a + b) / 2],
    [a2, b2, 0.5 - (a2 + b2) / 2],
  ];
}

/** 방사형(circle = farthest-corner) → gradientTransform */
export function radialTransform(w, h) {
  const W = Math.max(1e-9, w), H = Math.max(1e-9, h);
  const R = Math.sqrt(W * W + H * H) / 2;
  const a = W / (2 * R), d = H / (2 * R);
  return [
    [a, 0, 0.5 - a / 2],
    [0, d, 0.5 - d / 2],
  ];
}

/** 원뿔형(CSS conic from θ) → GRADIENT_ANGULAR gradientTransform — FX-GRADIENT-GAZE-01 v2.
 *  CSS conic 0° = 위(12시)·시계방향 · 픽셀 공간 각도. 그라데이션 공간 x 축을 시작 방향 d=(sinθ, −cosθ), y 축을 n=(cosθ, sinθ)(시계방향 90°)에 맞춘다(선형 변환과 같은 꼴).
 *  ⚠️가정(실측 안 함 — 실 피그마 조작 금지): Figma ANGULAR 는 그라데이션 공간 +x 에서 시작해 +y 쪽(시계방향)으로 돈다. 피그마 실물 확인 전까지 «방향·시작점 불일치 가능». */
export function angularTransform(angleDeg, w, h) {
  const th = (Number(angleDeg) || 0) * Math.PI / 180;
  const dx = Math.sin(th), dy = -Math.cos(th), nx = Math.cos(th), ny = Math.sin(th);
  const W = Math.max(1e-9, w), H = Math.max(1e-9, h), S = Math.max(W, H);
  return [
    [W * dx / S, H * dy / S, 0.5 - (W * dx + H * dy) / (2 * S)],
    [W * nx / S, H * ny / S, 0.5 - (W * nx + H * ny) / (2 * S)],
  ];
}

/** CSS 그라데이션 모델 + 노드 크기 → set_gradient 인자(nodeId 제외). 모델이 못 쓰면 null. */
/** 0.9.14 11 TEXT-GRAD-FIGMA-PAINT-SPAN-01 — 칠 구간(span = { w: 앱이 잰 칠 폭 px, at: 정렬 0|0.5|1 })이 있으면 그 구간 상자로 그라데이션을 짓고
 *  노드 좌표로 옮긴다: uw = w/노드폭 · u0 = (1−uw)·at · 노드 x → 구간 x' = (x−u0)/uw ⇒ T 각 행 [a,b,c] → [a/uw, b, c − a·u0/uw](선형·방사·원뿔 공통).
 *  앱 = text-block-color.js syncTextGradGeometry(background-size w px · position 정렬 % · origin content-box). span 없음·꽉 참(uw ≥ 0.999) = 옛 값 그대로. */
export function cssGradientToFigmaPaint(model, w, h) {
  const sp = model && model.span, W = Number(w);
  const uw = sp && Number(sp.w) > 0 && W > 0 ? Number(sp.w) / W : 1;
  if (!(uw < 0.999)) return _boxGradientPaint(model, w, h);
  const at = Math.max(0, Math.min(1, Number(sp.at) || 0)), u0 = (1 - uw) * at;
  const p = _boxGradientPaint(model, W * uw, h);
  if (p) p.gradientTransform = p.gradientTransform.map(([a, b, c]) => [a / uw, b, c - a * u0 / uw]);
  return p;
}
function _boxGradientPaint(model, w, h) {
  if (!model || !Array.isArray(model.stops) || model.stops.length < 2) return null;
  if (model.type === 'conic') return { type: 'GRADIENT_ANGULAR', stops: figmaStops(model.stops), gradientTransform: angularTransform(model.angle, w, h) };   // FX-GRADIENT-GAZE-01 원뿔형
  const radial = model.type === 'radial';
  if (radial) {
    return { type: 'GRADIENT_RADIAL', stops: figmaStops(model.stops), gradientTransform: radialTransform(w, h) };
  }
  // 선형: 스탑이 0..1 밖이면 위치를 [lo,hi]→[0,1] 로 재매핑하고 변환의 진행축(첫 행)도 같은 식으로 — 보이는 색은 그대로.
  const range = stopRange(model.stops);
  const T = linearTransform(model.angle == null ? 180 : model.angle, w, h);
  const span = (range.hi - range.lo) || 1;
  if (range.lo !== 0 || range.hi !== 1) {
    T[0] = [T[0][0] / span, T[0][1] / span, (T[0][2] - range.lo) / span];
  }
  return { type: 'GRADIENT_LINEAR', stops: figmaStops(model.stops, range), gradientTransform: T };
}

/** 0.9.14 122 SECTION-MESH-FIGMA — 섹션 배경 메시(앱 js/props/prop-section.js sectionMeshCss) → 칠 5겹 [SOLID 바탕, BL, BR, TR, TL].
 *  입력 = 내보내기 bgMesh { base:'rgb(…)', layers:[{x,y,rx,ry(단위 % · 100 = 상자 폭·높이), stops:[{color,offset,opacity}]}×4 TL·TR·BR·BL] }.
 *  CSS `ellipse rx% ry% at x% y%` 는 정규좌표 타원이라 변환이 크기와 무관: 그라데이션 공간 (0.5,0.5)에서 거리 0.5 = t 1(radialTransform 과 같은 규약).
 *  차례: CSS 는 첫 겹(TL)이 맨 위 · Figma fills 는 끝이 맨 위 ⇒ 뒤집음 · 섞기 NORMAL(앱 MESH_BLEND normal). 꼴이 틀리면 null(렌더러는 바탕 단색 그대로). */
export function meshPaints(mesh) {
  const L = mesh && Array.isArray(mesh.layers) ? mesh.layers : null;
  if (!L || L.length !== 4) return null;
  const ok = (l) => l && [l.x, l.y, l.rx, l.ry].every(Number.isFinite) && l.rx > 0 && l.ry > 0 && Array.isArray(l.stops) && l.stops.length >= 2;
  if (!L.every(ok)) return null;
  const radial = (l) => {
    const a = 50 / l.rx, d = 50 / l.ry;
    return { type: 'GRADIENT_RADIAL', stops: figmaStops(l.stops), gradientTransform: [[a, 0, 0.5 - a * l.x / 100], [0, d, 0.5 - d * l.y / 100]] };
  };
  return [{ type: 'SOLID', color: _colorOf(mesh.base) }, ...L.slice().reverse().map(radial)];
}
