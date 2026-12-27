/* labels.json(라벨 판) → 라벨 글 종류: ⓐ 기계 라벨(사람 라벨 있음/없음 · 출처) ⓑ 잘림 · node labels-cmp.cjs */
const fs = require('fs'), path = require('path');
const SP = process.env.SKEL_SP+'', CAT = process.env.SKEL_CAT;
const { LAB, OLDLAB } = JSON.parse(fs.readFileSync(path.join(SP, 'labels.json'), 'utf8'));
const CT = JSON.parse(fs.readFileSync(path.join(SP, 'ctgtb4.json'), 'utf8'));
const LJ = JSON.parse(fs.readFileSync(path.join(CAT, 'labels.json'), 'utf8')).items;
const DOCS = Object.fromEntries(fs.readdirSync(path.join(CAT, 'sections')).filter((f) => f.endsWith('@main.json')).map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(CAT, 'sections', f), 'utf8'))]));
const D = JSON.parse(fs.readFileSync(path.join(CAT, 'design-tab.json'), 'utf8')); const FAM = Object.fromEntries(D.blocks.map((b) => [b.n, b.fam]));
const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, '');
const isMachine = (text, rid, row) => { if (row?.lab && /^@lbl-/.test(row.lab.split('|')[0])) return false;
  const t = norm(text), r = norm(rid); if (!t || /[가-힣]/.test(text)) return false;
  return (t.length >= 3 && r.includes(t) && t.length / r.length >= 0.4) || /검수 대기/.test(row?.note || '') || /검수 대기/.test(row?.lab || ''); };
const humanOf = (blk, rid, row, ctl) => { const src = [];
  const ct = (CT[blk] || []).find((x) => x.lab && new RegExp(`(^|[^a-z0-9-])${rid.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9-]|$)`).test(x.f)); if (ct) src.push(`8910 CTGTB4 ${blk} f/lab «${ct.lab}»`);
  if (CT._lab?.[rid]) src.push(`8910 CTGTB4 _lab «${CT._lab[rid]}»`);
  const fl = /js\/props\/([\w.-]+\.js:\d+)/.exec(row?.note || '')?.[1]; const lj = fl && LJ.find((i) => (i.used || []).includes(`app:${fl}`)); if (lj) src.push(`catalog labels.json ${lj.id} «${lj.en}»`);
  for (const c of ctl) { const o = OLDLAB[blk]?.[c.id]; if (o && !o.std) { const h = [o.lab, o.aria, o.title].find((x) => x && !isMachine(x, rid, null) && x.length < 40); if (h) { src.push(`앱 옛 패널(60b03c5eb #${c.id}) «${h}»`); break; } } }
  return src; };
const rows = [];
for (const blk of Object.keys(LAB)) for (const l of LAB[blk]) { if (!l.doc) continue;
  const row = DOCS[l.doc]?.rows.find((r) => r.rid === l.rid);
  let mach = isMachine(l.text, l.rid, row);
  const h0 = mach ? humanOf(blk, l.rid, row, l.ctl) : [];
  if (mach && h0.some((x) => norm(/«(.+)»/.exec(x)?.[1] || '') === norm(l.text))) mach = false;   /* 사람 출처 글 = 지금 글 → 기계 아님 */
  if (!mach && !l.trunc) continue;
  const h = mach ? h0 : [];
  rows.push({ block: blk, fam: FAM[blk], doc: l.doc, rid: l.rid, text: l.text, machine: mach, trunc: l.trunc, sw: l.sw, cw: l.cw, human: h, kind: mach ? (h.length ? 'ⓐ 기계 라벨 · 사람 라벨 있는데 안 씀' : 'ⓐ 기계 라벨 · 사람 라벨 없음') : 'ⓑ 잘림', docLab: row?.lab || '' });
  if (mach && l.trunc) rows.push({ block: blk, fam: FAM[blk], doc: l.doc, rid: l.rid, text: l.text, machine: true, trunc: true, sw: l.sw, cw: l.cw, human: [], kind: 'ⓑ 잘림', docLab: row?.lab || '' });
}
fs.writeFileSync(path.join(SP, 'labcmp.json'), JSON.stringify(rows, null, 1));
const by = (L, f) => L.reduce((m, o) => ((m[o[f]] = (m[o[f]] || 0) + 1), m), {});
console.log(rows.length, by(rows, 'kind'), by(rows.filter((r) => r.machine), 'fam'));
