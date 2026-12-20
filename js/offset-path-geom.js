/* offset-path-geom.js — 0.9.13 77 t13B-04 Offset Path 1차 셈(순수 · DOM 0). 현빈 261119 ⓑ = 일러스트레이터 꼴(원본 두고 새 도형 · ⌘Z 쉬움).
 * 1차 범위(지디 261125 R3): 사각·원 × Round / Miter · Bevel 은 2차(사각 Bevel = 다각형 도형으로 바뀜).
 * 입력은 «도형 상자 px»(포장 프레임 크기) — svg 가 preserveAspectRatio="none" 이라 viewBox 로 재면 축마다 d 가 달라진다(PLAN U1) ⇒ 상자 px 로만 잰다.
 *   사각: 새 상자 = (w + 2d) × (h + 2d) · 모서리 반경 r' = Round 면 max(0, r + d)(뾰족한 사각 + 바깥 d = 반경 d) · Miter 면 r > 0 일 때만 max(0, r + d)(뾰족은 뾰족 그대로)
 *   원(타원): 새 상자 = (w + 2d) × (h + 2d) — 타원의 참 오프셋 곡선은 타원이 아니다 · rx+d·ry+d 근사(PLAN · 오차 작음) · 모서리 종류 무관
 *   자리: 원본 왼위에서 (−d, −d) · 안쪽(음수 d)으로 상자가 0 이하가 되면 null(거부)
 * @param {{type:'rectangle'|'ellipse', w:number, h:number, r?:number, d:number, join?:'round'|'miter'}} o
 * @returns {{w:number,h:number,r:number,dx:number,dy:number}|null} */
export function offsetBox({ type, w, h, r = 0, d, join = 'miter' }) {   // #259 기본 = 일러 Miter
  if (!['rectangle', 'ellipse'].includes(type)) return null;
  if (![w, h, r, d].every(Number.isFinite) || w <= 0 || h <= 0) return null;
  const nw = w + 2 * d, nh = h + 2 * d;
  if (nw < 1 || nh < 1) return null;
  let nr = 0;
  if (type === 'rectangle') nr = join === 'miter' ? (r > 0 ? Math.max(0, r + d) : 0) : Math.max(0, r + d);
  const k = (v) => Math.round(v * 100) / 100 || 0;   // || 0 = −0 을 0 으로(d = 0 이면 dx = −0)
  return { w: k(nw), h: k(nh), r: k(nr), dx: k(-d), dy: k(-d) };
}
if (typeof window !== 'undefined') window.offsetBox = offsetBox;

/** #259 별·다각형 = 제 윤곽 오프셋(일러 Offset Path 꼴) · 모서리 join = 'miter'(기본 · 지디 #259 일러 꼴 · 한도 4 넘으면 Bevel — 일러 기본 limit 4) | 'round'(호 · 고를 때만).
 *  입력 pts = 상자 px 점(닫힌 다각형 · 방향 무관) · d > 0 밖 · d < 0 안 · 변마다 법선으로 d 민 선들 — 서로 넘는 모서리 = 교점 · 벌어지는 모서리 = join.
 *  @returns {number[][]|null} 새 점(상자 px) · 안쪽으로 뒤집히거나(넓이 부호 바뀜) 퇴화면 null */
export function offsetPolygon(pts, d, join = 'miter', limit = 4) {
  const n = pts?.length;
  if (!(n >= 3) || !Number.isFinite(d) || !pts.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))) return null;
  const area = (p) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2;
  const A = area(pts);
  if (!A) return null;
  const sg = A > 0 ? 1 : -1;   // 넓이 부호로 바깥 법선 방향을 맞춤(점 방향 무관)
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [sg * dy / L, -sg * dx / L, dx / L, dy / L]; };
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = pts[(i - 1 + n) % n], c = pts[i], q = pts[(i + 1) % n];
    const [ax, ay, tx, ty] = nrm(p, c), [bx, by] = nrm(c, q), cos = ax * bx + ay * by;
    const e1 = [c[0] + d * ax, c[1] + d * ay], e2 = [c[0] + d * bx, c[1] + d * by];
    const m = 1 + cos > 1e-9 ? [c[0] + d * (ax + bx) / (1 + cos), c[1] + d * (ay + by) / (1 + cos)] : null;
    const gap = !m || (m[0] - e1[0]) * tx + (m[1] - e1[1]) * ty > 1e-9;   // 교점이 앞 변 끝보다 앞 = 두 오프셋 변이 벌어짐(join 자리)
    if (!gap) { out.push(m); continue; }
    if (join === 'miter' && m && 1 / Math.sqrt((1 + cos) / 2) <= limit) { out.push(m); continue; }
    if (join !== 'round') { out.push(e1, e2); continue; }   // Bevel
    const a0 = Math.atan2(e1[1] - c[1], e1[0] - c[0]);
    let da = Math.atan2(e2[1] - c[1], e2[0] - c[0]) - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const k = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 18)));   // 10° 마다 한 점
    for (let j = 0; j <= k; j++) out.push([c[0] + Math.abs(d) * Math.cos(a0 + (da * j) / k), c[1] + Math.abs(d) * Math.sin(a0 + (da * j) / k)]);
  }
  const B = area(out);
  if (Math.sign(B) !== sg || Math.abs(B) < 1) return null;
  /* 안쪽으로 너무 밀어 뒤집힌 꼴(자기 교차) 거부 — 참 오프셋 점은 모두 원본 윤곽에서 |d| 이상 · 안(d<0)/밖(d>0) 한쪽 */
  const seg = ([x, y]) => pts.reduce((mn, a, i) => { const b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.min(mn, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); }, Infinity);
  const inside = ([x, y]) => pts.reduce((v, a, i) => { const b = pts[(i + 1) % n]; return ((a[1] > y) !== (b[1] > y)) && x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]) ? !v : v; }, false);
  return d === 0 || out.every((p) => seg(p) >= Math.abs(d) - 0.5 && inside(p) === d < 0) ? out : null;
}
if (typeof window !== 'undefined') window.offsetPolygon = offsetPolygon;
