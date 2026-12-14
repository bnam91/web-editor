/* _align-row-diff.js — 0.9.14.1 골든 갈음(지디 판 · 탑 261214 ②) 공용 자: 핀 ↔ 지금 패널 HTML 이 «정렬 줄 자리만» 다른가
 *   줄 수 같음 + 줄마다 같거나, 아래 허용 짝 하나일 때만 통과 · 그 밖 다른 줄 = 목록으로 돌려줌(빨)
 *   A 옛 Alignment 줄(data-float-align-row) → 새 <div data-align-target-box> 줄(줄 하나 + 끝 토글 + 사슬 + template)
 *   B 빈 줄 → <div hidden="">(숨은 세로 묶음 감쌈 열기)   C </div> → </div></div>(그 닫기)
 *   D 빈 줄 → 섹션 «Alignment» 라벨(title «안의 블럭 정렬»)   E 섹션 #sec-align-group 줄 = 끝칸 빈 자리(ui-lay-spacer) 하나가 사슬 단추 하나로 갈림(그 밖 같음) */
const CHAIN_BTN = /<button[^>]*data-align-text-chain[^>]*>[\s\S]*?<\/button>/;
const SPACER = '<span class="ui-lay-spacer" aria-hidden="true"></span>';
const PAIRS = [
  ['A', (o, n) => /data-float-align-row=/.test(o) && />Alignment<\/span>/.test(o) && /^\s*<div data-align-target-box="">/.test(n)],
  ['B', (o, n) => o.trim() === '' && n.trim() === '<div hidden="">'],
  ['C', (o, n) => o.trim() === '</div>' && n.trim() === '</div></div>'],
  ['D', (o, n) => o.trim() === '' && n.trim() === '<span class="prop-field-label" title="안의 블럭 정렬">Alignment</span>'],
  ['E', (o, n) => /id="sec-align-group"/.test(o) && o.split(SPACER).length === 2 && CHAIN_BTN.test(n) && n.replace(CHAIN_BTN, SPACER) === o],
];
/** → { bad: [다른 줄 설명…], used: {A: n, …} } */
function alignOnlyDiff(now, pin) {
  const N = now.split('\n'), O = pin.split('\n'), bad = [], used = {};
  if (N.length !== O.length) return { bad: [`줄 수 다름 지금 ${N.length} · 핀 ${O.length}`], used };
  for (let i = 0; i < N.length; i++) {
    if (N[i] === O[i]) continue;
    const hit = PAIRS.find(([, f]) => f(O[i], N[i]));
    if (hit) used[hit[0]] = (used[hit[0]] || 0) + 1; else bad.push(`줄 ${i + 1} 지금 «${N[i].slice(0, 160)}» · 핀 «${O[i].slice(0, 160)}»`);
  }
  return { bad, used };
}
module.exports = { alignOnlyDiff };
