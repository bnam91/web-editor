/* _card-part.js — 79 카드 «저장 바이트» 자의 범위 한 곳(card-unify-reopen-bytes R0~R2 · card-unify-golden C0 «저장 HTML» · 지디 261202 ②).
 * 섹션 껍데기(data-section 번호 · 섹션 도구 단추 · section-inner padding)는 열차·316 몫이라 범위 밖 — 카드 블럭 아래만 견준다. */
/* 저장 문자열에서 첫 .canvas-block div 를 날것 그대로(여는 div ~ 짝 닫는 div · div 만 셈 — 안의 span/svg 는 짝 셈에 안 듦) */
function cardPart(html) {
  const m = /<div class="canvas-block[" ]/.exec(html);
  if (!m) return null;
  const re = /<div\b|<\/div>/g; re.lastIndex = m.index; let d = 0, x;
  while ((x = re.exec(html))) { d += x[0] === '</div>' ? -1 : 1; if (d === 0) { const part = html.slice(m.index, re.lastIndex); const seen = []; for (const t of part.match(/\bID\d+\b/g) || []) if (!seen.includes(t)) seen.push(t); return part.replace(/\bID\d+\b/g, (t) => `C${seen.indexOf(t)}`); } }
  return null;
}
module.exports = { cardPart };
