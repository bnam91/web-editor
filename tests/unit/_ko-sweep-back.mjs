/* 지디 261224 A 한글 · 0.9.16 · 되돌림 짝 10
 * _ko-sweep-back.mjs — 0.9.16 A 한글→영어(현빈 GO 18940 · 지디 261224 A 한글 · 옛 핀 갈음) 낱말 되돌림
 *   _p13-back.mjs 와 같은 법: 바이트 시험이 옛 판(커밋·골든·해시)과 견줄 때 «A 판이 일부러 바꾼 낱말»만 옛 한글로 되돌린다 → 그 밖 바이트는 한 글자도 같아야(단언 약화 0)
 *   짝 = 짓는 쪽 판(7a62ef984) 산출과 옛 기대의 토큰 차에서 기계로 뽑은 것(옛 = 한글 · 새 = 한글 0 만) · 정확한 글 짝만 · 긴 것 먼저 */
export const KO_SWEEP_PAIRS = [
  ['Constrain proportions — W and H change together', '비율 사슬 — 켜면 W 를 바꿀 때 H 가 비율대로(H 도 같다)'],
  ['"Link left and right"', '"좌우 같이"'],
  ['Top and bottom share one value — separate editing comes in a later version', '위·아래는 같은 값 — 따로 고치기는 다음 판'],
  ['Tag padding', '태그 좌우'],   // 라벨 span · 끌기 title · aria 세 자리 같은 낱말
  ['"Horizontal position follows the flow order"', '"가로 자리는 흐름 차례가 정해요"'],
  ['"Drag left or right to change the angle"', '"좌우로 끌면 각도가 바뀐다"'],
  ['"Rotate 90° clockwise"', '"90° 시계 방향 회전"'],
  ['"Rotation angle"', '"회전 각도"'],
  ['"Flip horizontal"', '"좌우 반전"'],
  ['"Flip vertical"', '"상하 반전"'],
];
export function koSweepBack(h) { let s = String(h); for (const [n, o] of KO_SWEEP_PAIRS) s = s.split(n).join(o); return s; }
