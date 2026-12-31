/* L2c «둘을 빼기» — node tools/l2c/diff.mjs <바탕.json> <뒤.json> [--json]   ·   node tools/l2c/diff.mjs --selftest
 * 산 칸 = 보이고 켜짐(on) 이거나 접힘 안(fold) · drop(숨은 보관함) 칸 = 잃음으로 셈(플랜 §6 · 까닭 필요)
 * 판정: 바탕에서 산 칸이 뒤에서 없음 / 안 보임(접힘 아님) / 꺼짐 / drop = «잃음» · 같은 열쇠가 탭·절만 바뀜 = «옮김» · 뒤에만 = «새»
 * 돌림 코드 = 잃음 수(0 = 통) */
import fs from 'fs';
const live = (r) => r && !r.drop && ((r.vis && r.on) || r.fold);
export function diff(A, B) {
  const out = { lost: [], moved: [], added: [], opt: [] };
  for (const [n, a] of Object.entries(A.blocks)) {
    const b = B.blocks[n]; const bm = new Map((b?.rows || []).map((r) => [r.key, r]));
    for (const r of a.rows) {
      if (!live(r)) continue;
      const s = bm.get(r.key);
      if (!live(s)) out.lost.push({ n, key: r.key, label: r.label, was: `${r.tab}/${r.sec}`, now: s ? `${s.tab}/${s.sec} vis=${s.vis} on=${s.on}${s.drop ? ' drop' : ''}` : 'none' });
      else { if (s.tab !== r.tab || s.sec !== r.sec) out.moved.push({ n, key: r.key, label: r.label, from: `${r.tab}/${r.sec}`, to: `${s.tab}/${s.sec}` });
        if ((r.opts || s.opts) && JSON.stringify([r.opts, r.sel]) !== JSON.stringify([s.opts, s.sel])) out.opt.push({ n, key: r.key, label: r.label, from: { opts: r.opts, sel: r.sel }, to: { opts: s.opts, sel: s.sel } });   /* select option 글·고른 글 바뀜 = 따로 셈(잃음 아님 · LEDGER-SELECT-OPTIONS-01) */
        if ((s.label || '') !== (r.label || '')) (out.relabelId ||= []).push({ n, key: r.key, from: r.label, to: s.label }); }   /* id 칸(열쇠 같음) 글만 바뀜 — 앞 판은 id 없는 칸만 셌음(대성 261227 · 32 i18n 20 이 «글 바뀜 5» 밖이었음) */
    }
    const am = new Set(a.rows.map((r) => r.key));
    for (const r of b?.rows || []) if (live(r) && !am.has(r.key)) out.added.push({ n, key: r.key, label: r.label, at: `${r.tab}/${r.sec}` });
  }
  /* id 없는 칸 열쇠 = 절|종류|라벨|n → 라벨만 바뀐 같은 칸(i18n 등)은 잃음+새 짝 · 같은 블럭·절·종류·n 이면 «글 바뀜»으로 옮김 */
  out.relabel = [];
  const sig = (x) => { const p = x.key.split('|'); return p.length >= 4 ? `${x.n}|${p[0]}|${p[1]}|${p[p.length - 1]}` : null; };
  for (const l of [...out.lost]) { const g = sig(l); const i = g ? out.added.findIndex((a) => sig(a) === g) : -1; if (i < 0) continue; const [a] = out.added.splice(i, 1); out.lost.splice(out.lost.indexOf(l), 1); out.relabel.push({ n: l.n, from: l.label, to: a.label }); }
  out.relabel.push(...(out.relabelId || [])); delete out.relabelId;
  return out;
}
if (process.argv[2] === '--selftest') {
  const mk = (rows) => ({ blocks: { '01': { rows } } });
  const r = (key, o = {}) => ({ key, tab: 'design', sec: 'fill', label: key, vis: true, on: true, fold: false, drop: false, ...o });
  const A = mk([r('a'), r('b'), r('c'), r('d', { vis: false, fold: true })]);
  const t = (B, want) => { const d = diff(A, B); const got = [d.lost.length, d.moved.length, d.added.length, d.relabel.length].join(',') + (want.split(',').length > 4 ? ',' + d.opt.length : ''); if (got !== want) { console.error('selftest 빨', want, got, JSON.stringify(d)); process.exit(1); } };
  t(A, '0,0,0,0');
  t(mk([r('a'), r('b'), r('c', { vis: false }), r('d', { vis: false, fold: true })]), '1,0,0,0');   /* 음성: 칸 하나 숨김 → 잃음 1 */
  t(mk([r('a'), r('b'), r('c', { drop: true }), r('d', { vis: false, fold: true })]), '1,0,0,0');    /* drop = 잃음 */
  t(mk([r('a', { tab: 'component' }), r('b'), r('c'), r('d', { fold: true, vis: false }), r('e')]), '0,1,1,0');
  t(mk([r('a'), r('b'), r('c', { on: false }), r('d', { fold: true, vis: false })]), '1,0,0,0');
  const C = { blocks: { '01': { rows: [r('fill|button|한글|1')] } } }; const C2 = { blocks: { '01': { rows: [r('fill|button|English|1')] } } };
  { const d = diff(C, C2); if (d.lost.length || d.added.length || d.relabel.length !== 1) { console.error('selftest 빨 relabel', JSON.stringify(d)); process.exit(1); } }
  { const I = { blocks: { '01': { rows: [r('grb-type-pie', { label: '원형' })] } } }, I2 = { blocks: { '01': { rows: [r('grb-type-pie', { label: 'Pie' })] } } }; const d = diff(I, I2); if (d.lost.length || d.added.length || d.relabel.length !== 1) { console.error('selftest 빨 relabel id', JSON.stringify(d)); process.exit(1); } }
  { const S = (o = {}) => ({ blocks: { '01': { rows: [r('sel-x', { kind: 'select', opts: ['Solid', 'Dashed'], sel: 'Solid', ...o })] } } }); const T = (B, want) => { const d = diff(S(), B); const got = [d.lost.length, d.opt.length].join(','); if (got !== want) { console.error('selftest 빨 opt', want, got, JSON.stringify(d)); process.exit(1); } };
    T(S(), '0,0');                                   /* 음성: 바꿈 0 → option 바뀜 0 */
    T(S({ opts: ['Solid', 'Dashes'] }), '0,1');      /* 양성: option 글 한 자 → 1 · 잃음 0 */
    T(S({ sel: 'Dashed' }), '0,1');                  /* 고른 글 바뀜 → 1 */
    T(S({ opts: ['Solid', 'Dashes'], vis: false }), '1,0'); }   /* 칸 숨음 = 잃음(option 셈 안 함) */
  console.log('selftest ok'); process.exit(0);
}
const [fa, fb] = process.argv.slice(2);
const d = diff(JSON.parse(fs.readFileSync(fa, 'utf8')), JSON.parse(fs.readFileSync(fb, 'utf8')));
if (process.argv.includes('--json')) console.log(JSON.stringify(d, null, 1));
else { console.log(`잃음 ${d.lost.length} · 옮김 ${d.moved.length} · 새 ${d.added.length} · 글 바뀜 ${d.relabel.length} · option 바뀜 ${d.opt.length}`); for (const x of d.opt) console.log(`  option ${x.n} ${x.key} ${JSON.stringify(x.from)} → ${JSON.stringify(x.to)}`); for (const x of d.moved) console.log(`  옮김 ${x.n} ${x.key} «${x.label}» ${x.from} → ${x.to}`); for (const x of d.lost.slice(0, 40)) console.log(`  잃음 ${x.n} ${x.key} «${x.label}» ${x.was} → ${x.now}`); }
process.exit(Math.min(d.lost.length, 100));
