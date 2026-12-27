/* dstd 예외 덮개(P4-BASE-DESIGN ⑤) — 다리로 안 되는 칸만 적는다. 차례 = skip → mean → (옮겨 심기) → keepRest → dim → (빈칸) → rest.
 * 꼴: { v: 1, blocks: { <묶음>: { <절 key>: {
 *   skip: ['<열쇠>' | '*'],              — 그 칸(또는 '*' = 절 통째) 옮기지 않음 · 옛 몸 그대로
 *   mean: { '<열쇠>': '<다른 열쇠>' },    — 이 묶음에선 칸 뜻이 다름(다리 값을 다른 열쇠 것으로)
 *   keepRest: ['<선택자>'],               — 칸 0 덩이(id·칸 없음)도 버리지 말고 rest 로(applyComp 덧 머리가 다리 열쇠로 가져감)
 *   dim: { '<열쇠>': '<까닭 한 줄>' },    — 흐림(disabled + aria-disabled + title + data-std-dim)
 *   rest: ['<앱 id>'] · notes: [{ block, rule, src, keep }] — 기록만(apply 는 안 읽음 · 다리에 없으면 저절로 rest)
 * } } } } · 열쇠 = bridge.js 와 같은 "<rid>:<줄>-<칸>" · 묶음 내용 = exceptions/<묶음>.js(생성 = tools/dstd-gen.mjs) · next = 생성물 그대로 합침(56 조커 · 지디 261227) */
import text from './exceptions/text.js';
import asset from './exceptions/asset.js';
import shape from './exceptions/shape.js';
import frame from './exceptions/frame.js';
import card from './exceptions/card.js';
import sticker from './exceptions/sticker.js';
import chart from './exceptions/chart.js';
import misc from './exceptions/misc.js';
import next from './exceptions/next.js';

export const EXCEPTIONS = { v: 1, blocks: { text, asset, shape, frame, card, sticker, chart, misc, next } };
export default EXCEPTIONS;
