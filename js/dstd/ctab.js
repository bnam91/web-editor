/* Component 탭 표준 문서(ctab) 모음 — apply.js CTAB.<묶음> 켬일 때만 읽힘 · import 때 DOM·전역 손 0(순수 표)
 * 묶음 파일 계약(G1-ctab 261229): { docs: { '<문서 id>': { id, rows } }, labels: [{ id, en, ko, title }], byBlock: [{ sel, when?, block, compDoc, sec, exc }] }
 * 문서 줄 꼴 = sections.js Design 문서 줄 꼴 그대로 · 다리 열쇠·exc 뜻 = bridge 계약 v2.1(apply.js) 그대로 */
import text from './ctab/text.js';
import asset from './ctab/asset.js';
import shape from './ctab/shape.js';
import frame from './ctab/frame.js';
import card from './ctab/card.js';
import sticker from './ctab/sticker.js';
import chart from './ctab/chart.js';
import misc from './ctab/misc.js';
import next from './ctab/next.js';

export const CT = { text, asset, shape, frame, card, sticker, chart, misc, next };
/* 블럭에 맞는 ctab 항목을 옛 다리 항목 위에 덮음(sec·exc = 절 열쇠 단위) · 맞는 항목 없음 = 옛 항목 그대로(블럭 단위로 넘어감) */
export const ctabEnt = (c, ent, block) => {
  const e = (c?.byBlock || []).find((x) => x.sel && block?.matches?.(x.sel) && (!x.when || x.when(block)));
  return e ? { ...ent, ...e, sec: { ...ent?.sec, ...e.sec }, exc: { ...ent?.exc, ...e.exc }, doc: c.docs?.[e.compDoc], ctab: true } : ent;
};
export const ctabLabels = (c) => Object.fromEntries((c?.labels || []).map((i) => [i.id, i]));
