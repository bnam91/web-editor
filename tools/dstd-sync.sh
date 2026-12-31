#!/bin/zsh
# 카탈로그 → js/dstd/ 사본 갱신 — zsh tools/dstd-sync.sh <카탈로그 경로>(설계 P4-BASE-DESIGN ①)
# 지문 대조: sections-ledger.json 에 없는 절 · rid 없는 줄 → 멈춤 · 같은 원천 두 번 = 바이트 같음(시각은 VERSION.json 만)
set -e
CAT=${1:?카탈로그 경로}; CAT=${CAT:A}; OUT=${0:A:h:h}/js/dstd
[ -f $CAT/asm.js -a -f $CAT/sections-ledger.json ] || { echo "카탈로그 아님: $CAT"; exit 1; }
SHA=$(git -C $CAT rev-parse HEAD)
mkdir -p $OUT/atomsx
node - "$CAT" "$OUT" "$SHA" <<'EOF'
const fs = require('fs'), path = require('path');
const [CAT, OUT, SHA] = process.argv.slice(2);
const HEAD = '/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */\n';
const rd = (p) => fs.readFileSync(path.join(CAT, p), 'utf8');
const wr = (p, s) => fs.writeFileSync(path.join(OUT, p), HEAD + s);
const ledger = JSON.parse(rd('sections-ledger.json')).sections;
const secs = {};
for (const f of fs.readdirSync(path.join(CAT, 'sections')).filter((f) => f.endsWith('@main.json')).sort())   /* 앱 사본 = main 만(dev = 카탈로그 시안 · 대성 261223) */ {
  const k = f.slice(0, -5), d = JSON.parse(rd('sections/' + f));
  if (!(k in ledger)) throw new Error('ledger 에 없는 절: ' + k);
  const bad = (d.rows || []).filter((r) => !r.rid);
  if (bad.length) throw new Error(k + ': rid 없는 줄 ' + bad.length);
  secs[k] = d;
}
for (const f of ['asm.js', 'model.js', 'icons.js', 'chip-icons.js']) wr(f, rd(f));
const atoms = fs.readdirSync(path.join(CAT, 'atomsx')).filter((f) => f.endsWith('.js')).sort();
for (const f of atoms) {
  let s = rd('atomsx/' + f).replaceAll("'../app/js/", "'../../");
  if (f === 'index.js') {
    const files = JSON.parse(s.match(/ATOMX_FILES = (\[[^\]]*\])/)[1].replaceAll("'", '"'));
    const imp = files.map((n, i) => `import * as m${i} from './${n}.js';`).join('\n');
    const mods = files.map((n, i) => `m${i}`).join(', ');
    // 동적 import → 정적 목록(번들·순서 고정) · 돌려주는 꼴은 원본과 같음
    s = s.replace(/export const loadAtomsX = .*\n?/, `const MODS = [${mods}];\nexport const loadAtomsX = () => Promise.resolve(ATOMX_FILES.map((f, i) => ({ f, atom: MODS[i].atom })));\n`);
    s = imp + '\n' + s;
  }
  if (s.includes('../app/')) throw new Error(f + ': 카탈로그 밖 경로 남음');
  wr('atomsx/' + f, s);
}
wr('sections.js', 'export default ' + JSON.stringify(secs, null, 1) + ';\n');
wr('labels.js', 'export default ' + rd('labels.json').trim() + ';\n');
const prints = Object.fromEntries(Object.keys(secs).map((k) => [k, ledger[k]]));
fs.writeFileSync(path.join(OUT, 'VERSION.json'), JSON.stringify({ note: 'tools/dstd-sync.sh 가 씀 · 손으로 고치지 마', catalogSha: SHA, copiedAt: new Date().toISOString(), prints }, null, 1) + '\n');
console.log('dstd 사본: 절 ' + Object.keys(secs).length + ' · 원자 ' + atoms.length + ' · ' + SHA.slice(0, 9));
EOF
