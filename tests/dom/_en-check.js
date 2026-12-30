/* _en-check.js — 한글→영어 빨 시험 판정(grade · 261230 · 프레임 _frame-en-check.js 2a56efcae 그대로 옮김). 65 화살표 시험이 EN_CHECK=1 일 때 장면마다 부름.
 * 기대 = fixtures/rp-frame-en/EXPECT-frame-en-261230.md 표(판 K·E·D·밖). K = 켬에서 그 장면·그 종류 자리에 그 글 남으면 빨 · E = 그 영어가 그 종류 자리에 있어야 · 끔(s0) = A 와 (종류,글) 모둠 같음(id 가림). */
const fs = require('fs'); const path = require('path');
const KIND = { '글': 'text', title: 'title', aria: 'aria', '빈칸': 'placeholder', '선': 'selected', option: 'option' };
const ID = /\b[a-z][a-z0-9]{1,3}_[a-z0-9]{5}_[a-z0-9]{6,8}\b|\bstk_[a-z0-9]{6}\b/g;   // 결과 본 뒤 고침(지디 판): 숫자 든 앞머리(bn2_)도 · 같은 id 꼴만 · ★G3 B 뒤 덧(지디 판 tok-g3s ⓒ): 스티커 한 마디 id stk_xxxxxx(65-s0 끔 A·B 차 = 이 글 하나뿐)
function loadExpect(file) {
  const rows = [];
  for (const ln of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!/^\| (K|E|D|밖) \|/.test(ln)) continue;
    const c = ln.slice(2, -2).split(/ (?<!\\)\| /).map((x) => x.replace(/\\\|/g, '|').trim());
    rows.push({ cls: c[0], blk: c[1], text: c[2], kind: KIND[c[3]] || c[3], scenes: c[4].split(' '), en: c[5] });
  }
  return rows;
}
const lists = (name, r) => name.endsWith('-s0') ? [r.on.Design, r.on.Component] : name.endsWith('-save') ? Object.values(r.steps || {}) : [r.Design, r.Component];
// 39 버즈 = «Total height» 바로 뒤 숫자 값 하나만 가림(무작위 높이 · A 끼리 861·887 실측 · 결과 본 뒤 고침 지디 판)
const thMask = (name, L) => L.map((x, i) => (name.startsWith('39-') && x[0] === 'text' && /^\d+px$/.test(x[1]) && i > 0 && L[i - 1][1] === 'Total height') ? [x[0], '<TH>'] : x);
const offSet = (r, name = '') => ['Design', 'Component'].map((t) => thMask(name, r.off[t] || []).map((x) => x[0] + '\u0000' + x[1].replace(ID, '<ID>')).sort().join('\n')).join('\n--\n');
function check(name, r, rows, aDir) {
  const have = new Set(); for (const l of lists(name, r)) for (const x of (l || [])) have.add(x[0] + '\u0000' + x[1]);
  const bad = [];
  for (const w of rows) {
    if (!w.scenes.includes(name)) continue;
    if ((w.cls === 'K' || w.cls === 'E') && have.has(w.kind + '\u0000' + w.text)) bad.push(['K 남음', w.kind, w.text]);
    if (w.cls === 'E' && !have.has(w.kind + '\u0000' + w.en)) bad.push(['E 없음', w.kind, w.en]);
  }
  if (name.endsWith('-s0') && aDir) {
    const a = JSON.parse(fs.readFileSync(path.join(aDir, name + '.json'), 'utf8'));
    if (offSet(a, name) !== offSet(r, name)) bad.push(['끔 A 와 다름', name]);
  }
  return bad;
}
module.exports = { loadExpect, check, offSet };
