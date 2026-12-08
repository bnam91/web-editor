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

export function isCssGradient(css) { return /^\s*(repeating-)?(linear|radial|conic)-gradient\s*\(/i.test(css || ''); }

/* GRAD-BG-5 ② — parseGradient 가 deg 만 읽어 turn·rad·grad·«to 변/모서리» 가 색 스탑(검정)이 됐다 ⇒ 같은 deg 로.
   모서리 = css 규칙(0%·100% 줄이 맞은 두 모서리를 지남) → 박스 비율에 달림(box 없음 = 정사각 bbox). 모르는 글자 = null(옛 길). */
function _cgsDeg(tok, W, H) {
  const u = /^(-?[\d.]+)(turn|rad|grad)$/i.exec(tok);
  if (u) return parseFloat(u[1]) * { turn: 360, rad: 180 / Math.PI, grad: 0.9 }[u[2].toLowerCase()];
  const m = /^to\s+(top|bottom|left|right)(?:\s+(top|bottom|left|right))?$/i.exec(tok);
  if (!m) return null;
  const w = [m[1].toLowerCase(), (m[2] || '').toLowerCase()];
  const sx = w.includes('right') ? 1 : w.includes('left') ? -1 : 0, sy = w.includes('bottom') ? 1 : w.includes('top') ? -1 : 0;
  if (m[2] && (!sx || !sy)) return null;   // «to top bottom» 같은 틀린 글자
  return Math.atan2(sx * H, -sy * W) * 180 / Math.PI;
}
/* var() 스탑 — 속성 stop-color 는 var 를 못 푼다(검정) ⇒ style 로. 꼴은 좁게(이름 + 단순 대체값) · 그 밖 = 옛 속성 */
const _CGS_VAR = /^var\(\s*--[\w-]+\s*(,\s*[#\w\s.%,()-]*)?\)$/;
const _cgsStop = (off, color) => (_CGS_VAR.test(color) && !/url\(/i.test(color)
  ? `<stop offset="${_cgsN(off)}" style="stop-color:${_cgsEsc(color)}"/>`
  : `<stop offset="${_cgsN(off)}" stop-color="${_cgsEsc(color)}"/>`);

/* GRAD-BG-5 ④ — 잴 수 없을 때(비활성 변형 섹션 = display:none · 붙기 전) 꼬리는 자기 박스 첫 칠에서 멈춰 몸과 어긋났다
   ⇒ el 이 처음 크기를 가지면 fn 한 번(그 뒤 안 봄). el 이 이미 크기가 있으면 안 기다린다(꼬리 크기 0 같은 다른 까닭 = 기다려도 안 바뀜). */
export function redrawWhenSized(el, fn) {
  const RO = typeof window !== 'undefined' && window.ResizeObserver;
  if (!RO || !el || el.offsetWidth || el._cgsRO) return;
  const ro = el._cgsRO = new RO(() => { if (!el.offsetWidth) return; ro.disconnect(); el._cgsRO = null; fn(); });
  ro.observe(el);
}

/** css 칠 → { fill, def } · id 는 문서에서 고유해야 한다(호출측이 블럭 id 를 붙인다). transform = gradientTransform(칠할 path 가 뒤집혀 있으면 같은 것). */
export function cssFillToSvg(css, id, { box = null, transform = '' } = {}) {
  const s = String(css ?? '');
  if (!isCssGradient(s)) return { fill: s, def: '' };
  const W = box ? box.w : 1, H = box ? box.h : 1, X = box ? box.x : 0, Y = box ? box.y : 0;
  const rep = /^\s*repeating-/i.test(s);   // ② repeating = SVG spreadMethod repeat(한 주기 = 첫 스탑 ~ 끝 스탑)
  const m = parseGradient(s.replace(/^\s*repeating-/i, '').replace(/^(\s*linear-gradient\(\s*)([^,()]+?)(\s*,)/i,
    (all, a, tok, c) => { const d = _cgsDeg(tok.trim(), W, H); return d == null ? all : `${a}${_cgsN(d)}deg${c}`; }));
  if (!m || !m.stops?.length) return { fill: s, def: '' };
  if (m.type === 'conic') return { fill: m.stops[0].color, def: '' };
  const units = box ? ' gradientUnits="userSpaceOnUse"' : '';
  const gt = transform ? ` gradientTransform="${_cgsEsc(transform)}"` : '';
  const stops = (offs) => m.stops.map((st, i) => _cgsStop(offs[i], st.color)).join('');
  const raw = m.stops.map((st) => st.offset), lo = raw[0], hi = raw[raw.length - 1];
  const period = rep && hi > lo;
  const spread = period ? ' spreadMethod="repeat"' : '';
  let def;
  if (m.type === 'radial') {
    const ln = gradientLine(m, { space: 'css', w: W, h: H });
    const R = box ? Math.hypot(W / 2, H / 2) : Math.hypot(0.5, 0.5);   // 피커 radial = circle · farthest-corner
    /* shortcut: repeating-radial 은 0~끝 스탑을 한 주기로 본다(첫 스탑 > 0 이면 안쪽 0~첫 스탑이 반복 대신 첫 색) — 그런 글자가 실제로 오면 fr 로 */
    const r = period && hi > 0 ? R * hi : R;
    const offs = raw.map((o) => Math.max(0, Math.min(1, period && hi > 0 ? o / hi : o)));
    def = `<radialGradient id="${_cgsEsc(id)}"${units}${gt}${spread} cx="${_cgsN(X + ln.p0.x * W)}" cy="${_cgsN(Y + ln.p0.y * H)}" r="${_cgsN(r)}">${stops(offs)}</radialGradient>`;
  } else {
    const ln = gradientLine(m, { space: 'css', w: W, h: H });
    const line = { x1: ln.p0.x, y1: ln.p0.y, x2: ln.p1.x, y2: ln.p1.y };
    const dx = line.x2 - line.x1, dy = line.y2 - line.y1;
    const seg = period
      ? { x1: line.x1 + dx * lo, y1: line.y1 + dy * lo, x2: line.x1 + dx * hi, y2: line.y1 + dy * hi, offsets: raw.map((o) => (o - lo) / (hi - lo)) }
      : svgStopRemap(line, raw);
    def = `<linearGradient id="${_cgsEsc(id)}"${units}${gt}${spread} x1="${_cgsN(X + seg.x1 * W)}" y1="${_cgsN(Y + seg.y1 * H)}" x2="${_cgsN(X + seg.x2 * W)}" y2="${_cgsN(Y + seg.y2 * H)}">${stops(seg.offsets)}</linearGradient>`;
  }
  return { fill: `url(#${_cgsEsc(id)})`, def };   // id 는 블럭 id(저장본)에서 온다 — def 의 id="…" 와 같은 이스케이프
}
