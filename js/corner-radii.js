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
/** CSS border-radius 값 — 따로 켬 = 네 값 · 꺼짐 = 한 값(px) */
export const cornersCss = (arr, single) => (arr ? arr.map((v) => `${v}px`).join(' ') : `${single}px`);

const _LONG = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
/** 인라인 style 네 값 → 배열 · 넷 다 같으면 null(= 한 값 · 새 키가 없는 블럭이라 «켬»은 넷이 다를 때만 남는다) */
export function readStyleCorners(el) {
  const a = _LONG.map((p) => _num(el?.style?.[p]) ?? 0);
  return a.every((v) => v === a[0]) ? null : a;
}
/** 인라인 style 쓰기 — 배열 = 네 값 · null = 한 값(single px) 짧은 꼴로 */
export function writeStyleCorners(el, arr, single) {
  if (arr) _LONG.forEach((p, i) => { el.style[p] = `${arr[i]}px`; });
  else el.style.borderRadius = `${single}px`;
}

if (typeof window !== 'undefined') {
  window.cornerRadii = { readCorners, writeCorners, foldCorners, uniformCorners, cornersCss, readStyleCorners, writeStyleCorners };
}
