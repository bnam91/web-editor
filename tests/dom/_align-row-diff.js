/* _align-row-diff.js — 0.9.14.1 골든 갈음(지디 판 · 탑 261214 ②) 공용 자: 핀 ↔ 지금 패널 HTML 이 «정렬 줄 자리만» 다른가
 *   줄 수 같음 + 줄마다 같거나, 아래 허용 짝 하나일 때만 통과 · 그 밖 다른 줄 = 목록으로 돌려줌(빨)
 *   A 옛 Alignment 줄(data-float-align-row) → 새 <div data-align-target-box> 줄(줄 하나 + 끝 토글 + 사슬 + template)
 *   B 빈 줄 → <div hidden="">(숨은 세로 묶음 감쌈 열기)   C </div> → </div></div>(그 닫기)
 *   ★조이기(네갭 권고 · 탑·지디 판 261214) — pinA = 새 정렬 줄(A) 바이트 sha256 앞 16 핀(줄 «안» 단추 빠짐·끼움도 빨) · 39·48·28 = ALIGN_ROW_0914_SHA
 *   D 빈 줄 → 섹션 «Alignment» 라벨(title «Align child blocks inside» · 옛 «안의 블럭 정렬»)   E 섹션 #sec-align-group 줄 = 끝칸 빈 자리(ui-lay-spacer) 하나가 사슬 단추 하나로 갈림(그 밖 같음) */
const crypto = require('crypto');
const h16 = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
/* 새 정렬 줄(A) 바이트 핀 — 수지 f4eb03b23 덤프 r9-39·r9-48·g2-28 셋 다 같은 줄(8739 자 · 블럭 id = ⟦ID⟧ 갈음 뒤) */
const ALIGN_ROW_0914_SHA = '4790a2f228b47578';   // ★낡음 갈음(f3 감사 261219 · 지디 «릴리스 앞 정리») — #306 4c541af1d 흐름 정렬 줄 켜진 단추 = 블럭 지금 자리(가운데 active · aria-pressed true) · 옛 핀 aeaf2f3a40f274fd(#302) ↓
// const ALIGN_ROW_0914_SHA = 'aeaf2f3a40f274fd';   // ★#302(잠정 0.9.16 · 뜻 바뀜 · 탑 261219 · f8) — 골든 줄에서 self 단추(나/자식 둘 → 자식 하나 on/off) 만 걷은 줄의 sha · 골든 줄 = 핀 그대로 맞춤 · 옛 = 12b251b907c72c70(아래 줄)
// const ALIGN_ROW_0914_SHA = '12b251b907c72c70';   // ★다시 핀(hf→train 9253677cf · 지디 판 · 탑 261215 · f4) — 같은 줄에 train 영어 aria/title + 정렬 단추 aria-pressed(99ee 덤프 줄과 토큰마다 같음) · 토글 낱말 TV31~33 · 옛 핀 아래
// const ALIGN_ROW_0914_SHA = '0b6019031bb73698';
/* ★키마다 sha(f3 감사 261219 · 탑 GO) — #289 뒤 정렬 줄 사슬 = 블럭마다 다름(#306 켜진 단추 = 블럭 지금 자리 · 28 프레임 왼쪽 ≠ 39 버즈·48 배너 가운데) → 한 값으로 못 묶음 · 없는 키 = ALIGN_ROW_0914_SHA */
const ALIGN_ROW_SHA_BY_KEY = { 'r9-39': '4790a2f228b47578', 'r9-48': '4790a2f228b47578', 'g2-28': '8f60ef20f9300885' };
const CHAIN_BTN = /<button[^>]*data-align-text-chain[^>]*>[\s\S]*?<\/button>/;
const SPACER = '<span class="ui-lay-spacer" aria-hidden="true"></span>';
const PAIRS = [
  ['A', (o, n) => /data-float-align-row=/.test(o) && />Alignment<\/span>/.test(o) && /^\s*<div data-align-target-box="">/.test(n)],
  ['B', (o, n) => o.trim() === '' && n.trim() === '<div hidden="">'],
  ['C', (o, n) => o.trim() === '</div>' && n.trim() === '</div></div>'],
  ['D', (o, n) => o.trim() === '' && n.trim() === '<span class="prop-field-label" title="Align child blocks inside">Alignment</span>'],   // ★기대 바뀜(hf→train 9253677cf · 탑 261215) — title «안의 블럭 정렬» → «Align child blocks inside»(9253 prop-section:760 · 네갭 REVIEW-9253677cf ⑤2)
  ['E', (o, n) => /id="sec-align-group"/.test(o) && o.split(SPACER).length === 2 && CHAIN_BTN.test(n) && n.replace(CHAIN_BTN, SPACER) === o],
];
/** → { bad: [다른 줄 설명…], used: {A: n, …} } */
function alignOnlyDiff(now, pin, { pinA } = {}) {
  const N = now.split('\n'), O = pin.split('\n'), bad = [], used = {}; let aSeen = 0;
  if (N.length !== O.length) return { bad: [`줄 수 다름 지금 ${N.length} · 핀 ${O.length}`], used };
  for (let i = 0; i < N.length; i++) {
    if (N[i] === O[i]) continue;
    const hit = PAIRS.find(([, f]) => f(O[i], N[i]));
    if (hit && hit[0] === 'A' && pinA) { const want = pinA[aSeen++], got = h16(N[i]); if (got !== want) bad.push(`줄 ${i + 1} 새 정렬 줄 바이트 핀 다름 · sha ${got} · 핀 ${want}`); }
    if (hit) used[hit[0]] = (used[hit[0]] || 0) + 1; else bad.push(`줄 ${i + 1} 지금 «${N[i].slice(0, 160)}» · 핀 «${O[i].slice(0, 160)}»`);
  }
  if (pinA && aSeen !== pinA.length) bad.push(`새 정렬 줄 ${aSeen} 개 · 핀 ${pinA.length} 개`);
  return { bad, used };
}
/* ★기대 바뀜(0.9.14.1 G1 고침 cf09badea · s0pos · 지디·탑 판) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각 끝 — 줄 수 바뀐 패널(39·48 · G2 28) = 느슨한 짝 대신 새 골든 바이트 통째 정확 비교(fixtures/hf0914-g1-panels-golden.json · 수지 bc950085a 덤프)
 *   + 정렬 줄(A) 줄 «안» sha 핀 그대로(줄이 옮겨도 내용 무변 = 기능 누락 0 근거) · 한 개 */
const GOLD_G1 = () => JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'hf0914-g1-panels-golden.json'), 'utf8'));
/** exactPanelG1(now, key) → 다른 것 목록(빈 = 통과) — 골든과 바이트 같음 · 정렬 줄 하나 · 그 줄 sha = ALIGN_ROW_0914_SHA */
function exactPanelG1(now, key) {
  const bad = [], gold = GOLD_G1()[key];
  if (gold == null) return [`골든 없음 ${key}`];
  if (now !== gold) { const N = now.split('\n'), O = gold.split('\n'); let k = 0; while (k < N.length && N[k] === O[k]) k++; bad.push(`${key} 골든과 다름 · 줄 ${k + 1} 지금 «${(N[k] ?? '(끝)').slice(0, 160)}» · 골든 «${(O[k] ?? '(끝)').slice(0, 160)}» · 줄 수 ${N.length}/${O.length}`); }
  const A = now.split('\n').filter((l) => /^\s*<div data-align-target-box="">/.test(l));
  if (A.length !== 1) bad.push(`${key} 정렬 줄 ${A.length} 개(1 이어야)`);
  else { const want = ALIGN_ROW_SHA_BY_KEY[key] || ALIGN_ROW_0914_SHA; if (h16(A[0]) !== want) bad.push(`${key} 정렬 줄 바이트 핀 다름 · sha ${h16(A[0])} · 핀 ${want}`); }
  return bad;
}
module.exports = { alignOnlyDiff, exactPanelG1, ALIGN_ROW_0914_SHA };
