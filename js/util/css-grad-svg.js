/* css-grad-svg — CSS 그라데이션 글자 → SVG 칠 (탑 grad 261127 · Chat 꼬리 · Modal 꼬리 · Laurel 잎 한 길)
 * 까닭: SVG fill 엔 css linear-/radial-gradient 가 안 들어간다(빈칸·검정) → 같은 그림의 <linearGradient>/<radialGradient> 로 옮긴다.
 * box = css 그라데이션이 깔리는 박스(칠할 SVG 의 user 좌표) → userSpaceOnUse 로 몸과 같은 선(꼬리가 몸에 이어 보인다).
 *   box 없음 = 칠할 모양 자신의 박스(objectBoundingBox · 잎처럼 따로 선 모양).
 * 선 = gradient-model.gradientLine(css 공간 · 각도·대각 길이 규칙 그대로) · 0~1 밖 스탑 = svgStopRemap.
 * 단색·모르는 글자 = { fill: 글자 그대로, def: '' } (옛 동작) · conic = 첫 스탑 색(shortcut: 원뿔은 SVG 에 없다, 필요하면 패턴 이미지로).
 */
import { parseGradient, gradientLine, svgStopRemap } from '../props/gradient-model.js';

const _cgsEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const _cgsN = (v) => Math.round(v * 1000) / 1000;

export function isCssGradient(css) { return /^\s*(linear|radial|conic)-gradient\s*\(/i.test(css || ''); }

/** css 칠 → { fill, def } · id 는 문서에서 고유해야 한다(호출측이 블럭 id 를 붙인다). transform = gradientTransform(칠할 path 가 뒤집혀 있으면 같은 것). */
export function cssFillToSvg(css, id, { box = null, transform = '' } = {}) {
  const s = String(css ?? '');
  if (!isCssGradient(s)) return { fill: s, def: '' };
  const m = parseGradient(s);
  if (!m || !m.stops?.length) return { fill: s, def: '' };
  if (m.type === 'conic') return { fill: m.stops[0].color, def: '' };
  const W = box ? box.w : 1, H = box ? box.h : 1, X = box ? box.x : 0, Y = box ? box.y : 0;
  const units = box ? ' gradientUnits="userSpaceOnUse"' : '';
  const gt = transform ? ` gradientTransform="${_cgsEsc(transform)}"` : '';
  const stops = (offs) => m.stops.map((st, i) => `<stop offset="${_cgsN(offs[i])}" stop-color="${_cgsEsc(st.color)}"/>`).join('');
  let def;
  if (m.type === 'radial') {
    const ln = gradientLine(m, { space: 'css', w: W, h: H });
    const r = box ? Math.hypot(W / 2, H / 2) : Math.hypot(0.5, 0.5);   // 피커 radial = circle · farthest-corner
    const offs = m.stops.map((st) => Math.max(0, Math.min(1, st.offset)));
    def = `<radialGradient id="${_cgsEsc(id)}"${units}${gt} cx="${_cgsN(X + ln.p0.x * W)}" cy="${_cgsN(Y + ln.p0.y * H)}" r="${_cgsN(r)}">${stops(offs)}</radialGradient>`;
  } else {
    const ln = gradientLine(m, { space: 'css', w: W, h: H });
    const seg = svgStopRemap({ x1: ln.p0.x, y1: ln.p0.y, x2: ln.p1.x, y2: ln.p1.y }, m.stops.map((st) => st.offset));
    def = `<linearGradient id="${_cgsEsc(id)}"${units}${gt} x1="${_cgsN(X + seg.x1 * W)}" y1="${_cgsN(Y + seg.y1 * H)}" x2="${_cgsN(X + seg.x2 * W)}" y2="${_cgsN(Y + seg.y2 * H)}">${stops(seg.offsets)}</linearGradient>`;
  }
  return { fill: `url(#${_cgsEsc(id)})`, def };   // id 는 블럭 id(저장본)에서 온다 — def 의 id="…" 와 같은 이스케이프
}
