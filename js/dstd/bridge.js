/* dstd 다리 표(P4-BASE-DESIGN ⑤) — 절 문서 칸 열쇠 → 앱 살아 있는 칸 id 끝말.
 * 경계 규칙:
 *   ① 열쇠 = "<rid>:<줄>-<칸>"(rid = 절 문서 줄 이름 · 짧은 라벨로 쪼갠 줄은 "<rid>-1" · 줄·칸 번호 = asm 틀 칸 data-k 의 ":" 뒤) — «몇째 줄» 번호 쓰지 않음(줄 끼워도 안 밀림).
 *   ② 값 = 앱 id 꼴 "{p}-…"({p} = 묶음 접두어 p) · 앱 id 를 바꾸지 않는다(배선·저장·옛 시험 id 무변).
 *   ③ 다리에 없는 틀 칸 = 비움 · 다리로 못 옮긴 옛 노드 = .prop-std-rest(rest 0 = 묶음 끝 판정).
 *   ④ 이 파일 = 얇은 문 — 묶음 내용은 bridge/<묶음>.js(생성 = tools/dstd-gen.mjs) · 여기선 합치기만 · next 묶음 = 생성물 그대로 합치고 56 조커만 byBlock 덮음(지디 261227) · 표 칸(x:showTableCellProperties) = chart 묶음(tools/dstd-gen.mjs:29·31 · 지디 261227 blk55 G2) · 82(ng)·83(ngc) = frame 묶음 켬(bridge/frame.js:286·290 ng · :294 ngc · 현빈 261228 «전부 켬») · 행(x:showRowProperties) = next 생성물 blocks 엔 있으나 apply.js FAMILY_SEL 에 없음.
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
import next from './bridge/next.js';

/* 56 조커(지디 261227 ④) — next 생성물({p}=ss 꼴 · 손 0) 위에 덮는 byBlock · 조커 id = prop-joker.js:29 · Templates = _panel-frame.js:292-305 blk-tpl-*
 * 회전 = 늘 막힘(rot.why) → 카탈로그 not 56 + 보관함 · 자식 정렬·글 정렬 사슬 = 카탈로그 endNot 56 */
const JOKER = {
  sel: '.joker-block', p: 'joker',
  sec: {
    position: { 'alignment:0-0': '[data-float-align-row]', 'position:0-0': 'joker-x-number', 'position:0-1': 'joker-y-number' },
    template: { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' },
  },
  exc: { position: { skip: ['rotation', 'alignment:end'], drop: ['.prop-std-rest > :is(.prop-rot-row, :has(.prop-rot-row))'] } },
};

export const BRIDGE = { text, asset, shape, frame, card, sticker, chart, misc, next: { ...next, byBlock: [...(next.byBlock || []), JOKER] } };
export default BRIDGE;
