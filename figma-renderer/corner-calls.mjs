/* corner-calls.mjs — 모서리 따로(7-3 · 0.9.14) 네 값을 플러그인 set_corner_radius 로.
 *   플러그인(figma-plugin/code.js setCornerRadius)은 corners 가림막[tl,tr,br,bl]을 받아 «켜진 모서리»에만 radius 를 쓴다 ⇒ 같은 값끼리 한 번씩 부른다(플러그인 손 0).
 *   corners 없음 = 옛 한 값 호출 그대로(0 이면 안 부름).
 */
export function cornerRadiusCalls(nodeId, radius, corners) {
  if (!Array.isArray(corners) || corners.length !== 4) return (radius || 0) > 0 ? [{ nodeId, radius }] : [];
  return [...new Set(corners)].map((v) => ({ nodeId, radius: v, corners: corners.map((c) => c === v) }));
}
