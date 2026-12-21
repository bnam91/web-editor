/* 대성 ② 5-6·5-1(지디 판정) — 떠 있는 담는 블럭(그리드) Position = 제 자리 6(부모 기준 · 사슬 없음) + 안의 블럭 6(사슬 하나) + X/Y
 *   floatAlignRowHTML chain 옵션(기본 = 옛 바이트) · 안 담는 떠 있는 블럭 = 옛 바이트
 *   옛 바이트 = 부모 커밋 105cc2f18(top/0914-S0-FROZEN) 출력의 sha256 앞 16자(그 커밋에서 잰 값 · git 없이 돈다) */
import test from 'node:test';
import { p13back } from './_p13-back.mjs';   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32): 일부러 바꾼 낱말만 옛 글로 되돌려 견줌(그 밖 바이트 = 한 글자도 같아야)
import assert from 'node:assert/strict';
import fs from 'fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const rd = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const strip = (s) => s.replace(/^import[^\n]*\n/gm, '').replace(/^export\s*\{[^}]*\};?[^\n]*$/gm, '').replace(/^export\s+/gm, '');
const c = { getComputedStyle: (p) => p.__cs }; c.window = c; vm.createContext(c);
vm.runInContext(strip(rd('js/props/_helpers.js')) + ';globalThis.__H = { floatAlignRowHTML, flowAlignDisabledHTML, flowAlignLiveHTML, alignTargetRowHTML: typeof alignTargetRowHTML === "undefined" ? undefined : alignTargetRowHTML };', c);
const H = c.__H;
const m = /export function floatPositionRowHTML\([\s\S]*?\n\}/.exec(rd('js/overlay-float.js'));
assert.ok(m, '★floatPositionRowHTML 을 못 찾았다');
const FPR = new Function('window', m[0].replace('export ', '') + '; return floatPositionRowHTML;')(c);
const el = (cls, ov) => ({ dataset: { overlayBlock: ov, offsetX: '12', offsetY: '34' }, classList: { contains: (k) => k === cls } });
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
const n = (s, re) => (s.match(re) || []).length;
const CHAIN = /data-align-text-chain/g;

test('FI1 기본 부름 = 부모 커밋 바이트 그대로(floatAlignRowHTML·flow*·안 담는 떠 있는 블럭)', () => {
  const now = {
    def: H.floatAlignRowHTML(), inner: H.floatAlignRowHTML({ inner: true }), v0: H.floatAlignRowHTML({ vertical: false, active: 'c', hId: 'h' }),
    why: H.floatAlignRowHTML({ vWhy: 'V', hWhy: 'W' }), dis: H.flowAlignDisabledHTML('W'), live: H.flowAlignLiveHTML('left', 'h', { six: true, axis: 'v' }),
    floatPlain: FPR({ prefix: 'asset', posEl: el('', 'true') }), floatFrame: FPR({ prefix: 'shape', posEl: el('frame-block', 'true') }),
  };
  const PARENT = { def: '5f31cd5d7328af30', inner: '900b1e852f910afd', v0: '45d11d6d19dd8380', why: 'bc9dd1b903923440', dis: '7bcb4a6ca5531d01', live: '69eab76b20839cb0', floatPlain: '3e2a7b635e97c3cc', floatFrame: '67df5d8763413e06' };
  /* ★기대 바뀜(0.9.15 공용 · 정답지 216dba60b 09 · 지디): 고르는 정렬 단추(alignBtn active 넘김) = aria-pressed 덧 → 해시 새 값 ·
     부모 바이트 지킴 = .prop-align-btn 의 aria-pressed 만 걷은 산출이 PARENT 그대로(둘째 단언) */
  assert.deepEqual(Object.fromEntries(Object.entries(now).map(([k, v]) => [k, sha(p13back(v))])), { def: '9a4a4668ee35cf17', inner: 'dfaac4ecfaf10355', v0: 'd1826dbd953db513', why: 'e078bea07e01176b', dis: 'e2c7860b51b4522b', live: '23ab096c3ef9184a', floatPlain: 'ec7719bcab46b97d', floatFrame: '83da281aeaa7026d' });
  const unpress = (x) => x.replace(/(<button[^>]*?class="prop-align-btn[^"]*"[^>]*?) aria-pressed="(?:true|false)"(?=[^>]* aria-label=)/g, '$1');
  assert.deepEqual(Object.fromEntries(Object.entries(now).map(([k, v]) => [k, sha(unpress(p13back(v)))])), PARENT, '★aria-pressed 밖 바이트가 바뀌었다');
  assert.equal(H.floatAlignRowHTML({ chain: true }), H.floatAlignRowHTML());
  assert.equal(n(now.floatPlain, CHAIN), 1, '★양성대조 — 안 담는 떠 있는 블럭 = 정렬 한 줄 · 사슬 하나');
});

test('FI2 chain:false = 사슬만 빠짐(나머지 바이트 같음)', () => {
  const on = H.floatAlignRowHTML(), off = H.floatAlignRowHTML({ chain: false });
  assert.equal(n(off, CHAIN), 0);
  assert.equal(off, on.replace(/<button[^>]*data-align-text-chain[\s\S]*?<\/button>/, ''));
});

/* ★기대 바뀜(0.9.14.1 핫픽스 · 현빈 15545·15551 · 지디 OK · s0pos v4 7378f95a) — 떠 있는 옛 그리드 = 토글 유지(지디) · 보이는 줄 = 제 자리(parent) 하나 + 끝 «나/자식» 토글 + 사슬 · 자식 줄(child) = template · FPR 은 window.alignTargetRowHTML 부름 */
test('FI3 떠 있는 그리드 = 보이는 줄 하나(parent · 끝 토글 + 사슬) + template(child) + X/Y', () => {
  assert.equal(typeof H.alignTargetRowHTML, 'function', '[전제·★] alignTargetRowHTML 있음(0.9.14.1 «나/자식» 줄 · 옛 판 = 없음)');
  const s = FPR({ prefix: 'grd', posEl: el('grid-block', 'true') });
  const tpl = (s.match(/<template>([\s\S]*?)<\/template>/) || [])[1] || '', vis = s.replace(/<template>[\s\S]*?<\/template>/, '');
  assert.deepEqual([...vis.matchAll(/data-float-align-row="([^"]+)"/g)].map((x) => x[1]), ['parent'], '보이는 줄 = parent 하나');
  assert.deepEqual([...tpl.matchAll(/data-float-align-row="([^"]+)"/g)].map((x) => x[1]), ['child'], 'template = child 줄');
  assert.equal(n(vis, /data-float-align="/g), 6);
  assert.equal(n(vis, CHAIN), 1, '★보이는 사슬 하나(토글 뒤)');
  assert.ok(vis.indexOf('data-align-text-chain') > vis.indexOf('data-align-target ') && vis.indexOf('data-align-target ') > 0, '★사슬 = 토글 뒤');
  assert.match(s, /id="grd-x-number" value="12"[\s\S]*id="grd-y-number" value="34"/);
  assert.ok(s.startsWith(H.alignTargetRowHTML({ self: (end) => H.floatAlignRowHTML({ chain: end }) })), '★줄 = alignTargetRowHTML(self = 제 자리 줄)');
});

