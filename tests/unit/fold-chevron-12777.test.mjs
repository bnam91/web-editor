/* fold-chevron-12777 — 공용 접기 토글(foldToggleHTML · wireFolds) 그림 = 셰브론(현빈 12777 · 지디 · 탑 · 8910 MKPART.fold = 그리드 피커 v1.1 단추 바이트)
 *   C1 접힘 = 아래 셰브론(M3 4.5 6 7.5l3-3) · 펼침 = 위 셰브론(M3 7.5 6 4.5l3 3) · ＋/− 그림 0 · 글(aria-label·title «… 펼치기/접기»)·aria-expanded 그대로
 *   C2 그림 바이트 = 앱에 이미 있는 그리드 접기(prop-grid.js _GRD_FOLD_DN/UP)와 같다(새 그림 0)
 *   C3 wireFolds 누름 뒤 그림도 셰브론(옛 _FOLD_P/_FOLD_M 상수가 ＋/− 이면 빨강)
 *   ⛔ Stroke·Effects «더하기 ＋»(prop-sec-add · fx 더하기)는 이 일 밖 — 손 0
 * 빨강 기대(바탕 969006274): C1·C2·C3 빨강(＋/− 그림). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, 'js', 'props', f), 'utf8');
const strip = (s) => s.replace(/^import[^\n]*\n/gm, '').replace(/^export\s+/gm, '');
const P = vm.runInNewContext(`${strip(rd('_helpers.js'))}\n;\n({ foldToggleHTML, wireFolds })`, { console, propPanel: { innerHTML: '' }, window: {}, document: { getElementById: () => null } });
const DN = 'M3 4.5 6 7.5l3-3', UP = 'M3 7.5 6 4.5l3 3';
const grid = rd('prop-grid.js');
const gridSvg = (n) => (grid.match(new RegExp(`const _GRD_FOLD_${n} = '([^']+)'`)) || [])[1];

test('C1 접힘 = 아래 셰브론 · 펼침 = 위 셰브론 · ＋/− 0 · 글·aria 그대로', () => {
  const c = P.foldToggleHTML({ forId: 'psec-position', title: 'Position', open: false });
  const o = P.foldToggleHTML({ forId: 'psec-position', title: 'Position', open: true });
  assert.ok(c.includes(`d="${DN}"`), `★접힘 그림이 아래 셰브론이 아니다: ${c}`);
  assert.ok(o.includes(`d="${UP}"`), `★펼침 그림이 위 셰브론이 아니다: ${o}`);
  for (const h of [c, o]) assert.ok(!/M6 2v8M2 6h8|d="M2 6h8"/.test(h), `★＋/− 그림이 남았다: ${h}`);
  assert.match(c, /aria-expanded="false" aria-label="Expand position" title="Expand">/, '[지킴] 접힘 글·aria');
  assert.match(o, /aria-expanded="true" aria-label="Collapse position" title="Collapse">/, '[지킴] 펼침 글·aria');   // ★기대 바뀜(S1-add ③ · 지디)
});

test('C2 그림 바이트 = prop-grid.js _GRD_FOLD_DN/UP(새 그림 0)', () => {
  const dn = gridSvg('DN'), up = gridSvg('UP');
  assert.ok(dn && up, '[전제] 그리드 접기 그림 상수를 찾았다');
  assert.ok(P.foldToggleHTML({ forId: 'x', title: 'X', open: false }).endsWith(`>${dn}</button>`), '★접힘 그림 ≠ 그리드 _GRD_FOLD_DN');
  assert.ok(P.foldToggleHTML({ forId: 'x', title: 'X', open: true }).endsWith(`>${up}</button>`), '★펼침 그림 ≠ 그리드 _GRD_FOLD_UP');
});

test('C3 wireFolds 누름 = 그림도 셰브론으로 뒤집힘', () => {
  const kids = [{ classList: { contains: (c) => c === 'prop-sec-head' } }, { classList: { contains: () => false }, hidden: true }];
  let onClick = null;
  const attrs = { 'data-fold-for': 'bx', 'aria-expanded': 'false' };
  const btn = { dataset: { foldFor: 'bx', foldTitle: 'Bx' }, innerHTML: '', title: '', getAttribute: (k) => attrs[k], setAttribute: (k, v) => { attrs[k] = v; }, addEventListener: (_, f) => { onClick = f; } };
  const root = { querySelectorAll: () => [btn], ownerDocument: { getElementById: () => ({ children: kids }) } };
  P.wireFolds(root, '');
  assert.ok(onClick, '[전제] 누름 배선');
  onClick();
  assert.equal(attrs['aria-expanded'], 'true', '[전제] 펼침');
  assert.ok(btn.innerHTML.includes(`d="${UP}"`), `★펼친 뒤 그림이 위 셰브론이 아니다: ${btn.innerHTML}`);
  onClick();
  assert.ok(btn.innerHTML.includes(`d="${DN}"`), `★접은 뒤 그림이 아래 셰브론이 아니다: ${btn.innerHTML}`);
});

/* C4(탑 ③ · 현빈 12777 «절마다 토글» 전부) — 머리 여닫이(aria-expanded · 몸 hidden 토글) 그림 = 같은 셰브론 바이트 — Template·Export 여닫이 단추 넷 벌
 *   _panel-frame _P8/_M8(#blk-tpl-toggle) · prop-frame _TPL_P/_TPL_M(#ss-tpl-toggle) · prop-page _P8/_M8(#page-export-toggle) · prop-section _SEC_P8/_SEC_M8(#sec-export-toggle · #sec-tpl-toggle)
 *   ⛔ 더하기 단추(Stroke·Effects ＋ · 칠 더하기)는 밖 — 손 0 */
const TOGGLES = [['_panel-frame.js', '_P8', '_M8'], ['prop-frame.js', '_TPL_P', '_TPL_M'], ['prop-page.js', '_P8', '_M8'], ['prop-section.js', '_SEC_P8', '_SEC_M8']];
test('C4 Template·Export 머리 여닫이 그림 = 그리드 셰브론 바이트(접힘 = 아래 · 펼침 = 위)', () => {
  const dn = gridSvg('DN'), up = gridSvg('UP');
  assert.ok(dn && up, '[전제] 그리드 접기 그림 상수');
  for (const [f, p, m] of TOGGLES) {
    const src = rd(f), get = (n) => (src.match(new RegExp(`const ${n} = '([^']+)'`)) || [])[1];
    assert.ok(get(p) && get(m), `[전제] ${f} ${p}/${m} 상수를 찾았다`);
    assert.equal(get(p), dn, `★${f} ${p}(접힘) ≠ 아래 셰브론`);
    assert.equal(get(m), up, `★${f} ${m}(펼침) ≠ 위 셰브론`);
  }
});

/* C5(현빈 12935⑤ · 지디 · claude-tg 9392 C4 f3d71b4a2 실측 «섹션 70 Fill 머리만 네모 안 − · 다른 절 머리 = 셰브론») — 표준 Fill 머리 켬/끔 토글(_fill-section.js fillHeadToolsHTML ${prefix}-toggle · offToggle ${prefix}-add · wireFillSection set)
 *   그림 = 같은 셰브론 바이트(켬·펼침 = 위 · 끔·접힘 = 아래) · 글·aria·id 그대로 · C4 표에서 빠졌던 다섯째 여닫이
 *   ⛔ 칠 없음 옛 «칠 더하기 ＋»(prop-sec-add ui-fill-add · std 없음 / std 만 = 39 buzz 등)은 더하기라 손 0 — 지킴 */
const FCTX = { console, document: { getElementById: () => null } };
const F = vm.runInNewContext(`${strip(rd('_fill-section.js'))}\n;\n({ fillHeadToolsHTML, wireFillSection })`, FCTX);
test('C5 표준 Fill 머리 토글 그림 = 셰브론(켬 = 위 · 끔/접힘 = 아래) · 누름 뒤도 · 옛 ＋(더하기) 지킴', () => {
  const dn = gridSvg('DN'), up = gridSvg('UP');
  assert.ok(dn && up, '[전제] 그리드 접기 그림 상수');
  // 8910 표준 fill_v1.15 MKPART.fold 바이트(쟝 261207 · panel-redesign.html:15391) = 그리드 바이트 한 자도 같음
  assert.deepEqual([up, dn], ['<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>',
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>'], '[전제] 그리드 셰브론 = 표준 fill_v1.15 MKPART.fold 바이트');
  const on = F.fillHeadToolsHTML({ prefix: 'sec-fill', on: true, std: true });
  const off = F.fillHeadToolsHTML({ prefix: 'ss-fill', on: false, std: true, offToggle: true });
  assert.match(on, /id="sec-fill-toggle" data-part="end-slot" data-std-form="" aria-expanded="true" aria-label="Collapse fill" title="Collapse">/, '[지킴] 켬 토글 id·aria·글');   // ★기대 바뀜(S1 덧 · 지디 X7): aria 동사+대상 · title 짧은 동사
  assert.match(off, /id="ss-fill-add" data-part="end-slot" data-std-form="" aria-expanded="false" aria-label="Expand fill" title="Expand">/, '[지킴] 끔 토글 id·aria·글');   // ★기대 바뀜(S1 덧 · 지디 X7)
  assert.ok(on.endsWith(`>${up}</button>`), `★켬(펼침) 토글 그림 ≠ 위 셰브론: ${on}`);
  assert.ok(off.endsWith(`>${dn}</button>`), `★칠 없음(접힘) 토글 그림 ≠ 아래 셰브론: ${off}`);
  for (const old of [F.fillHeadToolsHTML({ prefix: 'x-fill', on: false }), F.fillHeadToolsHTML({ prefix: 'x-fill', on: false, std: true })])
    assert.ok(/prop-sec-add ui-fill-add/.test(old) && old.includes('d="M6 2v8M2 6h8"'), `[지킴] 옛 칠 더하기 ＋ 그대로: ${old}`);
  // 누름 배선 — 끔 = 아래 · 다시 켬 = 위
  let onClick = null; const attrs = { 'aria-expanded': 'true' }, body = { hidden: false };
  const tog = { innerHTML: '', title: '', getAttribute: (k) => attrs[k], setAttribute: (k, v) => { attrs[k] = v; }, addEventListener: (_, f) => { onClick = f; },
    closest: () => ({ querySelector: () => body }) };
  const doc = { getElementById: (id) => (id === 'sec-fill-toggle' ? tog : null) };
  FCTX.document = doc; F.wireFillSection({ prefix: 'sec-fill', adapter: { hide() {}, commit() {} } });
  assert.ok(onClick, '[전제] 토글 누름 배선');
  onClick();
  assert.deepEqual([attrs['aria-expanded'], body.hidden], ['false', true], '[전제] 끔 = 접힘');
  assert.ok(tog.innerHTML === dn, `★끈 뒤 그림 ≠ 아래 셰브론: ${tog.innerHTML}`);
  onClick();
  assert.ok(tog.innerHTML === up, `★다시 켠 뒤 그림 ≠ 위 셰브론: ${tog.innerHTML}`);
});
