/* corner-radii.js — 모서리 따로(Individual corners · 7-3 · 현빈 261125 14:53 GO «둥글기 있는 블럭 전 17곳») 순수 셈 한 벌.
 *   저장 꼴(지디 261125): 한 값 키(옛 키)는 그대로 · 네 모서리 키 = 옛 키 + Tl/Tr/Br/Bl 꼬리 — «따로» 켰을 때만 쓰고 끄면 지운다(옛 문서 바이트 그대로).
 *   인라인 style 만 쓰는 블럭(에셋·글 라벨)은 새 dataset 키 없이 style 네 값(border-top-left-radius…).
 *   순서 = [왼위, 오른위, 오른아래, 왼아래](CSS border-radius · FigCraft corners.radii 와 같다).
 *   끌 때 접는 값 = 넷 중 max(FigCraft crates/ui-egui/src/panels/right/paints.rs radius_of — 다른 모서리 상대 편집은 max 에서 시작).
 */
export const CORNER_TAILS = Object.freeze(['Tl', 'Tr', 'Br', 'Bl']);
const _num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };

/** dataset 네 키 → [tl,tr,br,bl] · 하나도 없으면 null(따로 꺼짐) · 빠진 칸은 한 값(single)으로 */
export function readCorners(ds, key, single = 0) {
  if (!ds || !CORNER_TAILS.some((t) => ds[key + t] != null)) return null;
  return CORNER_TAILS.map((t) => _num(ds[key + t]) ?? _num(single) ?? 0);
}
/** dataset 네 키 쓰기 · null = 넷 다 지움 */
export function writeCorners(ds, key, arr) {
  CORNER_TAILS.forEach((t, i) => { if (arr) ds[key + t] = String(arr[i]); else delete ds[key + t]; });
}
/** 끌 때 접는 값 */
export const foldCorners = (arr) => Math.max(0, ...arr.map((v) => _num(v) ?? 0));
/** 넷이 같으면 그 값 · 다르면 null(Mixed) */
export const uniformCorners = (arr) => (arr && arr.every((v) => v === arr[0]) ? arr[0] : null);
/** 다시 그려야 하나 — 앞·뒤 둘 다 «넷 같음/꺼짐»이면 그림이 같다(다시 그리면 블럭 제 마크업 정리로 바이트만 바뀐다 · 규칙①) */
export const cornersRedraw = (was, now) => !!((was && uniformCorners(was) == null) || (now && uniformCorners(now) == null));
/** CSS border-radius 값 — 따로 켬 = 네 값 · 꺼짐 = 한 값(px) */
export const cornersCss = (arr, single) => (arr ? arr.map((v) => `${v}px`).join(' ') : `${single}px`);

/** 여럿(행 자식 등 · 지디 규칙③ 한 값 Mixed 와 같은 꼴) — 하나도 안 켰으면 null · 모서리마다 다 같으면 값 / 다르면 null(Mixed) · 안 켠 것은 넷 다 제 한 값 */
export function readCornersMany(list, key) {
  const per = list.map((e) => readCorners(e.dataset, key, e.dataset[key]));
  if (!per.some(Boolean)) return null;
  const full = per.map((a, i) => a || Array(4).fill(_num(list[i].dataset[key]) ?? 0));
  return [0, 1, 2, 3].map((k) => (full.every((a) => a[k] === full[0][k]) ? full[0][k] : null));
}
/** 여럿 쓰기 — 칸 값 null(Mixed) = 그 자식 제 값 그대로 · arr null = 넷 다 지움 · styleToo = 인라인 border-radius 도 */
export function writeCornersMany(list, key, arr, styleToo = false) {
  list.forEach((e) => {
    const one = _num(e.dataset[key]) ?? 0, cur = readCorners(e.dataset, key, one) || [one, one, one, one];
    const nx = arr ? arr.map((v, k) => (v == null ? cur[k] : v)) : null;
    writeCorners(e.dataset, key, nx);
    if (!arr && e.dataset[key] != null) { const m = foldCorners(cur); if (String(m) !== e.dataset[key]) e.dataset[key] = String(m); }   // 끔 = 자식마다 제 max 로 접음(리뷰 N1 · 같으면 손 0 · 키 없던 자식은 안 씀 = 옛 바이트 · 3회차 ④)
    if (styleToo) writeStyleCorners(e, nx, one);
  });
}
const _LONG = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
/** 인라인 style 네 값 → 배열 · 넷 다 같으면 null(= 한 값 · 새 키가 없는 블럭이라 «켬»은 넷이 다를 때만 남는다) */
export function readStyleCorners(el) {
  const a = _LONG.map((p) => _num(el?.style?.[p]) ?? 0);
  return a.every((v) => v === a[0]) ? null : a;
}
/** 인라인 style 쓰기 — 배열 = 네 값 · null = 한 값(single px) 짧은 꼴로 */
export function writeStyleCorners(el, arr, single) {
  if (arr && uniformCorners(arr) == null) _LONG.forEach((p, i) => { el.style[p] = `${arr[i]}px`; });
  else if (readStyleCorners(el)) el.style.borderRadius = `${arr ? arr[0] : foldCorners(readStyleCorners(el))}px`;   // 넷 같아짐 = 그 값 · 끔 = max(리뷰 ❹ · 왼위로 접지 않음)   // 넷이 같아짐/끔 = 짧은 한 값으로 · 이미 한 값이면 손 0(인라인이 없던 블럭에 새로 안 씀)
}

if (typeof window !== 'undefined') {
  window.cornerRadii = { readCorners, writeCorners, cornersRedraw, readCornersMany, writeCornersMany, foldCorners, uniformCorners, cornersCss, readStyleCorners, writeStyleCorners };
}
