/* dstd 다시 그리기 입구 표(P4 ③) — 톱니 panelLabelStyle 바뀜 → 고른 블럭 패널을 다시 연다.
 * 블럭 패널 표 정본 = js/panel-dispatch.js _PANEL_BY_CLASS(openPanelForBlock) · 사본을 또 만들지 않으려고 여기엔 그 표에 «없는» 것만 적는다.
 * 근거: js/block-drag.js 의 frame-block 클릭(showFrameProperties) · js/props/prop-section.js showSectionProperties.
 * 꼴: [선택자, 앱 함수 이름] · 먼저 맞는 것이 이김 · 표에 없으면 apply.js 가 옛 길(openPanelForBlock). */
export const REDRAW = [
  ['.section-block', 'showSectionProperties'],
  ['.frame-block', 'showFrameProperties'],
];

export function redrawFor(el) {
  const hit = REDRAW.find(([q]) => el?.matches?.(q));
  const fn = hit && globalThis[hit[1]];
  return typeof fn === 'function' ? () => fn(el) : null;
}
export default REDRAW;
