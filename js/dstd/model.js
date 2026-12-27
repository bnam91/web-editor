/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* 모델 문 · 레이아웃 ID — catalog.js 와 manual.js(표준 절 설명서)가 같이 씀(10차 덧 뒤 · 옮김만 · 손 0) */
/* 모델 문(4차 · 지디) — 줄 미리보기 몸 폭 ÷ 6 = 1u · 줄 안 가장 바깥 칸의 왼끝·오른끝을 u 에 맞춤(±0.3u) · 빈틈 없이 이어 6(짧은 라벨 = 라벨 2 뒤 4) 을 채우면 모델 안
 * 끝 칸 = 엔드슬롯 단추(따로 셈) · 결과 = 줄 data-model · 모델 밖 = 딱지 자동 + 정의 offModelWhy(없으면 화면 오류 = 검사 빨) */
export const LEAF = '.ui-fx-row-label, .ui-fill-btn, .ui-s2-cell, .prop-select, .prop-input, .prop-icon-input, .prop-align-btn, .prop-type-btn, .prop-color-field, .prop-action-btn, .prop-btn-full, .prop-slider, .prop-number, .ui-edge-btn, .ui-check, .prop-chain-btn, [data-part="end-slot"], .prop-label, .prop-field-label';
export const TOL = 0.3;
/* 가까운 나눔(7차 · 지디 H 잣대 · 모델 밖 꼬리 = 묶는 열쇠) — 칸 폭이 다 같으면 «같은 크기 나눔» 중 칸 수가 가장 가까운 것(같으면 잘게) ·
 * 아니면 폭 같고 딱 붙은 칸 무리를 한 칸으로 묶고 무리 왼끝을 경계로(마지막 = 끝까지) · 칸 0 = 통째 한 칸 */
export function nearOf(ln, at0) {
  const N = 6 - at0, w = ln.map((c) => c.e - c.s);
  if (!ln.length) return [N];
  if (w.every((x) => Math.abs(x - w[0]) < 0.15)) { const cs = [...Array(N)].map((_, i) => i + 1).filter((d) => N % d === 0);
    const c = cs.reduce((b, x) => (Math.abs(x - ln.length) < Math.abs(b - ln.length) || (Math.abs(x - ln.length) === Math.abs(b - ln.length) && x > b) ? x : b), cs[0]); return Array(c).fill(N / c); }
  const gs = []; ln.forEach((c, k) => { const g = gs[gs.length - 1]; if (g && Math.abs(w[k] - w[k - 1]) < 0.15 && c.s - ln[k - 1].e < 0.2) g.e = c.e; else gs.push({ s: c.s, e: c.e }); });
  const bnd = [at0, ...gs.slice(1).map((g) => Math.round(g.s)), 6];
  return bnd.slice(1).map((b, k) => b - bnd[k]).filter((x) => x > 0);
}
export function modelOf(body) {
  const B = body.getBoundingClientRect(), z = B.width / body.offsetWidth, cs = getComputedStyle(body), L = B.left + parseFloat(cs.paddingLeft) * z, u = (B.width - (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) * z) / 6;
  const all = [...body.querySelectorAll(LEAF)].filter((e) => e.getBoundingClientRect().width > 0 && !e.closest('[hidden]'));
  const top = all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  /* 7차 b 잣대 ⓐ(지디) — 끝 칸 = 자리로: 몸 6u 밖(끝 칼럼)에서 시작하는 것만 +1 · 몸 안 단추 묶음 = 칸 하나(Fill 눈 → 5*1)
   * 잣대 ③ — .prop-chain-btn 이라도 끝 칸으로 안 넘치면 끝 단추 아님(자리로 셈 · 효과 줄 설정 단추 = 왼끝 칸 하나 → 1*5) · 효과 줄 이름 칸(.ui-fx-row-label) = 칸 */
  const isEnd = (e) => (e.getBoundingClientRect().left - L) / u >= 6 - TOL, isLab = (e) => e.matches('.prop-label, .prop-field-label');
  /* 라벨 자리(7차) = 꼴 이름 아니라 자리로: 라벨 글(.prop-label · .prop-field-label · 칸 안 글 span)이 칸과 같은 줄 = short · 칸보다 위 = top · 글 없는 아이콘 span = 라벨 아님 */
  const labs = [...top.filter((e) => e.matches('.prop-label, .prop-field-label')), ...[...body.querySelectorAll('.ui-s2-cell > span')].filter((e) => e.textContent.trim() && e.getBoundingClientRect().width > 0)];
  const cellRects = top.filter((e) => !e.matches('.prop-label, .prop-field-label') && (e.getBoundingClientRect().left - L) / u < 6 - TOL).map((e) => e.getBoundingClientRect());
  const sameLine = (l) => { const r = l.getBoundingClientRect(); return cellRects.some((c) => r.top < c.bottom - 1 && r.bottom > c.top + 1 && r.right <= c.left + 1); };
  const label = !labs.length ? 'none' : labs.some(sameLine) ? 'short' : 'top';
  const raw = top.filter((e) => !isEnd(e) && !isLab(e)).map((e) => { const r = e.getBoundingClientRect(); return { s: (r.left - L) / u, e: (r.right - L) / u, t: r.top, b: r.bottom }; });
  /* 줄 = 세로로 겹치는 칸끼리(얇은 슬라이더 + 숫자 칸 = 한 줄 · 두 줄 = 짧은 라벨 + 줄 넘김 칩 등) */
  /* 높이 0 칸(aria-hidden 빈 반칸 등) = 줄 셈에서 빼고 칸 자리는 셈(미카사 ◑ · gap-row 3*3 꼴) — 줄은 높이 있는 칸으로 짓고 빈 칸은 첫 줄에 */
  const lines = []; raw.filter((c) => c.b - c.t > 1).sort((a, b) => a.t - b.t || a.s - b.s).forEach((c) => { const l = lines.find((x) => x.some((y) => c.t < y.b - 1 && c.b > y.t + 1)); if (l) l.push(c); else lines.push([c]); });
  raw.filter((c) => c.b - c.t <= 1).forEach((c) => (lines[0] ? lines[0].push(c) : lines.push([c])));
  const at0 = label === 'short' ? 2 : 0, bad = [], splits = [], nears = [], widths = [];
  for (const ln of lines) { ln.sort((a, b) => a.s - b.s); let at = at0; const sp = [];
    /* 7차 b 잣대 ⓑ(지디) — 줄 안 컨트롤 하나(체크·단추 하나·고르기 하나) = 줄 통째(제 폭 짧아도 · Figma 체크 줄 꼴) */
    if (ln.length === 1 && Math.abs(ln[0].s - at0) <= TOL) { splits.push([6 - at0]); nears.push([6 - at0]); widths.push(String(Math.round((ln[0].e - ln[0].s) * 2) / 2)); continue; }
    /* 잣대 ⑤(8차 · 지디 · 대성 H 덧) — 칸 경계가 u 에 맞고 사이·끝이 통째 u 만큼 비면 빈 칸 «_»(한 u 에 하나) */
    for (const c of ln) { const rs = Math.round(c.s), re = Math.round(c.e); if (Math.abs(c.s - rs) > TOL || Math.abs(c.e - re) > TOL || re <= rs || rs < at) bad.push(`${c.s.toFixed(2)}~${c.e.toFixed(2)}u`); else { while (at < rs) { sp.push('_'); at++; } sp.push(re - rs); at = re; } }
    if (!bad.length) while (at < 6) { sp.push('_'); at++; }
    if (at !== 6) bad.push(`끝 ${at}/6`);
    splits.push(sp); widths.push(ln.map((c) => Math.round((c.e - c.s) * 2) / 2).join('.'));
    nears.push(nearOf(ln, at0)); }
  if (!lines.length) { bad.push('칸 0'); nears.push([6 - at0]); }
  const ok = !bad.length;
  return { label, split: splits.map((x) => x.join('+')).join(' / ') || '-', end: top.some(isEnd), ok, bad: bad.join(' '), lines: ok ? splits : nears, widths: widths.join(' / ') };
}
/* 레이아웃 ID(6차 덧 · 지디 · 현빈) = 모델 문 잰 값으로 채움(손 0): L-<라벨>-<나눔 «.»>-<e0|e1> · 모델 밖 = L-<라벨>-off-<칸 폭 0.5u 반올림 «.»>-<e> */
/* 레이아웃 ID = 숫자 꼴(7차 · 지디 · 현빈): 내용 칸 나눔 «*» · 짧은 라벨 = 앞 «2|» · 엔드슬롯 = 끝 «+1» · 두 줄 = «/» · 모델 밖 = 끝 «~»(가까운 나눔) · 줄 위 라벨/라벨 없음 = ID 에 안 넣음 */
export const lidOf = (m) => `${m.label === 'short' ? '2|' : ''}${m.lines.map((l) => l.join('*') || '0').join('/') || '0'}${m.end ? '+1' : ''}${m.ok ? '' : '~'}`;
