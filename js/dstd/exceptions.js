/* dstd 예외 덮개(P4-BASE-DESIGN ⑤) — 다리로 안 되는 칸만 적는다. 차례 = skip → mean → (옮겨 심기) → comp → dim → (빈칸) → rest.
 * 꼴: { v: 1, blocks: { <묶음>: { <절 key>: {
 *   skip: ['<열쇠>' | '*'],              — 그 칸(또는 '*' = 절 통째) 옮기지 않음 · 옛 몸 그대로
 *   mean: { '<열쇠>': '<다른 열쇠>' },    — 이 묶음에선 칸 뜻이 다름(다리 값을 다른 열쇠 것으로)
 *   comp: ['<앱 id 끝말>'],               — 옮긴 뒤 그 칸 줄을 Component 몫으로 표(data-std-comp)
 *   dim: { '<열쇠>': '<까닭 한 줄>' },    — 흐림(disabled + aria-disabled + title + data-std-dim)
 * } } } } · 열쇠 = bridge.js 와 같은 "<rid>:<줄>-<칸>" */
export const EXCEPTIONS = { v: 1, blocks: {} };
export default EXCEPTIONS;
