/* dstd 다리 표(P4-BASE-DESIGN ⑤) — 절 문서 칸 열쇠 → 앱 살아 있는 칸 id 끝말.
 * 경계 규칙:
 *   ① 열쇠 = "<rid>:<줄>-<칸>"(rid = 절 문서 줄 이름 · 짧은 라벨로 쪼갠 줄은 "<rid>-1" · 줄·칸 번호 = asm 틀 칸 data-k 의 ":" 뒤) — «몇째 줄» 번호 쓰지 않음(줄 끼워도 안 밀림).
 *   ② 값 = 앱 id 꼴 "{p}-…"({p} = 묶음 접두어 p) · 앱 id 를 바꾸지 않는다(배선·저장·옛 시험 id 무변).
 *   ③ 다리에 없는 틀 칸 = 비움 · 다리로 못 옮긴 옛 노드 = .prop-std-rest(rest 0 = 묶음 끝 판정).
 *   ④ 이 파일 = 얇은 문 — 묶음 내용은 bridge/<묶음>.js(생성 = tools/dstd-gen.mjs) · 여기선 합치기만 · next 묶음(새 그리드·표 칸·행·조커) = 첫 판 밖이라 안 합침.
 * 꼴 v2(261223): 묶음 파일 = { p, sec, byBlock: [{ sel: '<블럭 선택자>', p, sec: { <절>: { '<rid>:<줄>-<칸>' | '<rid>'(줄 통째): '{p}-…' } }, exc: { <절>: { skip, dim, mean, comp } } }] } — byBlock 이 묶음 공통 위에 덮임 · 절 머리 줄은 다리 밖(앱 머리 그대로)
 * 옛 꼴: { <묶음>: { p: '<접두어>', blocks: [조사 블럭 id], sec: { <절 key>: { '<rid>:0-0': '{p}-…' } } } } */
import text from './bridge/text.js';
import asset from './bridge/asset.js';
import shape from './bridge/shape.js';
import frame from './bridge/frame.js';
import card from './bridge/card.js';
import sticker from './bridge/sticker.js';
import chart from './bridge/chart.js';
import misc from './bridge/misc.js';

export const BRIDGE = { text, asset, shape, frame, card, sticker, chart, misc };
export default BRIDGE;
