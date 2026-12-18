/* S0-2·5(199·490 · 탑-pos) — ① 회전 줄 통째 흐림(rotRowHTML why) ② 흐름 안 정렬 6 꼴(flowAlign*HTML six · positionSectionHTML flowAlign6)
 *   옵션 안 넘기면 옛 바이트 · 세로 셋 = 흐림 + 까닭(흐름 위임은 l·c·r 만 · 현빈 13547 IAL 안 켬) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import vm from 'node:vm';
const strip = (f) => fs.readFileSync(new URL(`../../js/props/${f}.js`, import.meta.url), 'utf8')
  .replace(/^import[^\n]*\n/gm, '').replace(/^export\s*\{[^}]*\};?[^\n]*$/gm, '').replace(/^export\s+/gm, '');
const H = (() => { const c = { getComputedStyle: (p) => p.__cs }; vm.createContext(c); vm.runInContext(strip('_helpers') + ';globalThis.__H = { rotRowHTML, flowAlignDisabledHTML, flowAlignLiveHTML, floatAlignRowHTML, POS_FLOW_V_WHY, POS_FLOW_H_WHY, flowCrossAxis, alignTargetRowHTML: typeof alignTargetRowHTML === "undefined" ? undefined : alignTargetRowHTML };', c); return c.__H; })();
const P = (() => {
  const c = { ...H, overlayToggleBtnHTML: () => '', POS_FLOW_WHY: '', floatPositionRowHTML: (o) => `FPR${JSON.stringify({ ...o, posEl: 0 })}` };
  vm.createContext(c); vm.runInContext(strip('_position-section') + ';globalThis.__P = { positionSectionHTML };', c); return c.__P;
})();
const el = (o = {}, cls = '', cs = { display: 'flex', flexDirection: 'column' }) => ({ dataset: o, classList: { contains: (k) => k === cls }, parentElement: { __cs: cs } });
const esc = (w) => w.replace(/[()]/g, '\\$&');
const R = { p: 'q', numberId: 'q-rot', value: 30 };
/* ★기대 바뀜(0.9.14.1 핫픽스 · 현빈 15545·15551 · 지디 OK · s0pos v4 7378f95a) — 담는 블럭 정렬 = 줄 하나 + 끝 «나/자식» 토글 + 사슬(alignTargetRowHTML) · row6 = 흐름 6 줄(끝칸 = 넘긴 글) */
const row6 = (axis) => (end) => H.flowAlignDisabledHTML('', { six: true, ...(axis ? { axis } : {}), chain: end });
const VIS = (s) => s.replace(/<template>[\s\S]*?<\/template>/g, '');

test('S2-1 rotRowHTML why 없음 = 옛 바이트 · why = 같은 id 다 disabled + 까닭 · 반전 눌림 0', () => {
  assert.equal(H.rotRowHTML({ ...R, why: '' }), H.rotRowHTML(R));
  const s = H.rotRowHTML({ ...R, why: 'W', flipH: true });
  /* ★기대 바뀜(C5 뜻 · 14955 DISABLED-TEXT-INPUT-TO-ARIA-01 · s0fill f8df177c9 · 탑 261216): 각도 «숫자 칸»만 readonly + aria-disabled + title(native disabled 0) · 90°·반전 = 단추라 disabled 그대로 · 단언 수 그대로(넷) */
  for (const [id, kw] of [['q-rot', 'readonly'], ['q-rot-90', 'disabled'], ['q-flip-h', 'disabled'], ['q-flip-v', 'disabled']]) assert.match(s, new RegExp(`id="${id}"[^>]*${kw} aria-disabled="true" title="W"`));
  assert.match(s, /data-rot-off title="W"/);
  assert.doesNotMatch(s, /active|aria-pressed="true"/);
});
test('S5-1 flowAlign* six 없음 = 옛 바이트(가로 셋)', () => {
  assert.equal(H.flowAlignDisabledHTML('', {}), H.flowAlignDisabledHTML());
  assert.equal(H.flowAlignLiveHTML('left', 'h', {}), H.flowAlignLiveHTML('left', 'h'));
  assert.equal(H.floatAlignRowHTML({ vWhy: '' }), H.floatAlignRowHTML());
  assert.equal((H.flowAlignDisabledHTML().match(/data-float-align="/g) || []).length, 3);
});
test('S5-2 six = 6칸 · 가로 셋 산 · 세로 셋 흐림 + POS_FLOW_V_WHY', () => {
  for (const s of [H.flowAlignDisabledHTML('', { six: true }), H.flowAlignLiveHTML('center', '', { six: true })]) {
    assert.equal((s.match(/data-float-align="/g) || []).length, 6);
    for (const k of 'lcr') assert.doesNotMatch(s, new RegExp(`disabled[^>]*data-float-align="${k}"`));
    for (const k of 'tmb') assert.match(s, new RegExp(`disabled aria-disabled="true"[^>]*data-float-align="${k}"[^>]*title="${esc(H.POS_FLOW_V_WHY)}"`));
    assert.match(s, /data-float-align-row="flow/);
  }
  const w = H.flowAlignDisabledHTML('X', { six: true });
  assert.equal((w.match(/<button disabled/g) || []).length, 6, 'why = 여섯 다 막힘');
});
test('S5-3 positionSectionHTML flowAlign6 — 흐름·그리드(U10) 6 · 떠 있음/false/안 넘김 = 옛 길', () => {
  assert.equal(typeof H.alignTargetRowHTML, 'function', '[전제·★] alignTargetRowHTML 있음(0.9.14.1 «나/자식» 줄 · 옛 판 = 없음)');
  const flow = el();
  assert.equal(P.positionSectionHTML({ prefix: 'a', posEl: flow }), 'FPR{"prefix":"a","posEl":0}');
  const s = P.positionSectionHTML({ prefix: 'a', posEl: flow, flowAlign6: true });
  assert.ok(s.startsWith(H.flowAlignDisabledHTML('', { six: true })) && s.endsWith('FPR{"prefix":"a","posEl":0,"flowAlign":false}'));
  assert.ok(P.positionSectionHTML({ prefix: 'a', posEl: flow, flowAlign6: true, flowAlign: { key: 'right', id: 'g' } }).startsWith(H.flowAlignLiveHTML('right', 'g', { six: true })));
  assert.ok(P.positionSectionHTML({ prefix: 'a', posEl: flow, flowAlign6: true, flowAlign: { why: 'Z' } }).startsWith(H.flowAlignDisabledHTML('Z', { six: true })));
  const grid = el({}, 'grid-block');   // U10 — 그리드도 옵트인 = 6 + X/Y · 안 넘김 = 옛 바이트(리터럴)
  assert.equal(P.positionSectionHTML({ prefix: 'a', posEl: grid }), 'FPR{"prefix":"a","posEl":0}');
  const g = P.positionSectionHTML({ prefix: 'a', posEl: grid, flowAlign6: true });
  assert.equal(g, H.alignTargetRowHTML({ self: row6(), noSelf: false }) + 'FPR{"prefix":"a","posEl":0,"flowAlign":false}');   // ★기대 바뀜(0.9.14.1 핫픽스 · 현빈 15545·15551 · 지디 OK · s0pos v4 7378f95a)
  assert.equal(P.positionSectionHTML({ prefix: 'a', posEl: el({}, 'grid-block', { display: 'flex', flexDirection: 'row' }), flowAlign6: true }), H.alignTargetRowHTML({ self: row6('v'), noSelf: false }) + 'FPR{"prefix":"a","posEl":0,"flowAlign":false}');
  for (const [posEl, fa] of [[el({ overlayBlock: 'true' })], [grid, false], [flow, false]])
    assert.equal(P.positionSectionHTML({ prefix: 'a', posEl, flowAlign6: true, flowAlign: fa }), P.positionSectionHTML({ prefix: 'a', posEl, flowAlign: fa }));
  assert.match(P.positionSectionHTML({ prefix: 'a', posEl: flow, rot: { ...R, why: 'W' } }), /data-rot-off title="W"/);
});

test('S5-7 liveXY + flowAlign6(대성 ① 프레임) — 안 넘김 = 옛 바이트(리터럴) · 넘김 = 6 + liveXY · 부모 축 규칙 그대로', () => {
  assert.equal(typeof H.alignTargetRowHTML, 'function', '[전제·★] alignTargetRowHTML 있음(0.9.14.1 «나/자식» 줄 · 옛 판 = 없음)');
  const LXY = '\n      <div class="prop-lhls-row">\n        <div class="prop-lhls-col">\n          <div class="prop-icon-input">\n            <span class="prop-xy-label">X</span>\n            <input type="number" class="prop-number" id="ss-pos-x" value="3" aria-label="X position">\n          </div>\n        </div>\n        <div class="prop-lhls-col">\n          <div class="prop-icon-input">\n            <span class="prop-xy-label">Y</span>\n            <input type="number" class="prop-number" id="ss-pos-y" value="-4" aria-label="Y position">\n          </div>\n        </div>\n      </div>';
  const o = (x) => ({ prefix: 'ss', xy: false, liveXY: { xId: 'ss-pos-x', yId: 'ss-pos-y', x: 3, y: -4 }, ...x });
  const col = el(), row = el({}, '', { display: 'flex', flexDirection: 'row' }), IA = { id: 'f' }, IN = H.alignTargetRowHTML({ id: 'f', self: () => '', noSelf: true });   // ★기대 바뀜(0.9.14.1 핫픽스 · 현빈 15545·15551 · 지디 OK · s0pos v4 7378f95a) innerAlign = { id, noSelf } · 흐름 6 없으면 = 줄 = 자식 + 사슬(noSelf)
  for (const posEl of [null, col, row, el({ overlayBlock: 'true' })]) {
    assert.equal(P.positionSectionHTML(o({ posEl })), LXY);
    assert.equal(P.positionSectionHTML(o({ posEl, innerAlign: IA })), IN + LXY);
  }
  assert.equal(P.positionSectionHTML(o({ posEl: col, flowAlign6: true })), H.flowAlignDisabledHTML('', { six: true }) + LXY);
  assert.equal(P.positionSectionHTML(o({ posEl: row, flowAlign6: true, innerAlign: IA })), H.alignTargetRowHTML({ id: 'f', self: row6('v'), noSelf: false }) + LXY);   // ★기대 바뀜(0.9.14.1 핫픽스 · 현빈 15545·15551 · 지디 OK · s0pos v4 7378f95a) — 줄 하나(흐름 6 · 끝 토글+사슬) · 자식 줄 = template   // 13121 P2 · 7b68f115f — 담는 블럭 = 흐름 줄 사슬 뺌(사슬 = inner 줄 하나)
  assert.ok(P.positionSectionHTML(o({ posEl: col, flowAlign6: true, flowAlign: { key: 'right', id: 'g' } })).startsWith(H.flowAlignLiveHTML('right', 'g', { six: true })));
  for (const x of [{ posEl: null }, { posEl: el({ overlayBlock: 'true' }) }, { posEl: col, flowAlign: false }])
    assert.equal(P.positionSectionHTML(o({ ...x, flowAlign6: true })), LXY, '떠 있음·posEl 없음·flowAlign false = liveXY 만');
});
test('S5-8 담는 블럭(프레임 innerAlign · 그리드) six = 사슬 하나 · 카드(담는 블럭 아님) = 옛 바이트(사슬 둘)', () => {   // 13121 P2 · 7b68f115f
  assert.equal(typeof H.alignTargetRowHTML, 'function', '[전제·★] alignTargetRowHTML 있음(0.9.14.1 «나/자식» 줄 · 옛 판 = 없음)');
  const n = (s) => (s.match(/data-align-text-chain/g) || []).length;
  /* ★기대 바뀜(0.9.14.1 핫픽스 · 현빈 15545·15551 · 지디 OK · s0pos v4 7378f95a) — 보이는 사슬(template 밖) = 하나(줄 끝 토글 뒤) · template 안 자식 줄 사슬 하나 */
  const fr = P.positionSectionHTML({ prefix: 'ss', xy: false, liveXY: { xId: 'x', yId: 'y', x: 0, y: 0 }, posEl: el(), flowAlign6: true, innerAlign: { id: 'f' } });
  assert.equal(n(VIS(fr)), 1, '프레임 innerAlign + six = 보이는 사슬 하나');
  assert.equal(n(VIS(P.positionSectionHTML({ prefix: 'a', posEl: el({}, 'grid-block'), flowAlign6: true }))), 1, '그리드 = 보이는 줄 하나 + 끝 토글 + 사슬 하나(옛 = 흐름 줄 사슬 0 + inner 줄)');
  const card = P.positionSectionHTML({ prefix: 'a', posEl: el({}, 'card-block'), flowAlign6: true });
  assert.equal(n(card), 1, '카드 = 흐름 줄 사슬 그대로');
  assert.equal(card, H.flowAlignDisabledHTML('', { six: true }) + 'FPR{"prefix":"a","posEl":0,"flowAlign":false}');
});
test('S5-4 flowCrossAxis — 부모 flex row = v · column·block·grid·부모 없음 = h', () => {
  assert.equal(H.flowCrossAxis(el({}, '', { display: 'flex', flexDirection: 'row' })), 'v');
  assert.equal(H.flowCrossAxis(el({}, '', { display: 'inline-flex', flexDirection: 'row-reverse' })), 'v');
  for (const cs of [{ display: 'flex', flexDirection: 'column' }, { display: 'block', flexDirection: 'row' }, { display: 'grid', flexDirection: 'row' }]) assert.equal(H.flowCrossAxis(el({}, '', cs)), 'h');
  assert.equal(H.flowCrossAxis({}), 'h');
});
test('S5-5 axis v(부모 가로 줄) = 세로 셋 산 · 가로 셋 흐림 + POS_FLOW_H_WHY · 눌림 l→t', () => {
  const s = H.flowAlignLiveHTML('left', '', { six: true, axis: 'v' });
  for (const k of 'tmb') assert.doesNotMatch(s, new RegExp(`disabled[^>]*data-float-align="${k}"`));
  for (const k of 'lcr') assert.match(s, new RegExp(`disabled aria-disabled="true"[^>]*data-float-align="${k}"[^>]*title="${esc(H.POS_FLOW_H_WHY)}"`));
  assert.match(s, /class="prop-align-btn active"[^>]*data-float-align="t"/);
  const row = el({}, '', { display: 'flex', flexDirection: 'row' });
  assert.ok(P.positionSectionHTML({ prefix: 'a', posEl: row, flowAlign6: true }).startsWith(H.flowAlignDisabledHTML('', { six: true, axis: 'v' })));
});
test('S5-6 배선 — 흐름 위임 t·m·b → top·middle·bottom · alignSelectedToParent 세로 = align-self 만(마진·글 길 앞에서 끝)', () => {
  const of = fs.readFileSync(new URL('../../js/overlay-float.js', import.meta.url), 'utf8');
  assert.match(of, /\{ l: 'left', c: 'center', r: 'right', t: 'top', m: 'middle', b: 'bottom' \}\[b\.dataset\.floatAlign\]/);
  assert.match(of, /\n\s*if \(!blk \|\| !dir\) return;/, '가드가 제 줄에(주석에 먹히면 죽음)');
  const ed = fs.readFileSync(new URL('../../js/editor.js', import.meta.url), 'utf8');
  const fn = ed.slice(ed.indexOf('function alignSelectedToParent('), ed.indexOf('function alignSelectedToParent(') + 900);
  const v = fn.indexOf('const vSelf'), r = fn.indexOf('return; }', v), m = fn.indexOf('ALIGN_SELF_OF[dir]');
  assert.ok(v > 0 && r > v && m > r, '세로 갈래가 가로 사상표·마진 길 앞에서 끝나야');
  assert.match(fn.slice(v, r), /\{ top: 'flex-start', middle: 'center', bottom: 'flex-end' \}/);
  assert.doesNotMatch(fn.slice(v, r), /margin/);
});
