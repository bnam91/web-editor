/* 규칙 숨김 절(덤프 ruleHid) 안 «산» 컨트롤 수 — 숨어서 vis 로는 못 세니 html 로: 막힘·readonly·접기·Slide mode 뺌(지디 261227 «하는 일 0») · 탑 */
const TAG = /<(input|select|button|textarea)\b[^>]*>/g;
const dead = (t) => /\sdisabled(=|\s|>)|\sreadonly(=|\s|>)|aria-disabled="true"|class="[^"]*\b(ui-fold|ui-lay-slide)\b|aria-label="(Collapse|Expand)\b|aria-label="Slide mode"/i.test(t);
const hidLive = (html) => (String(html || '').match(TAG) || []).filter((t) => !dead(t)).length;
module.exports = (s) => (s && s.ruleHid ? { ruleHid: true, hidLive: hidLive(s.html) } : {});
if (require.main === module) {   // 자가 확인
  const a = require('assert');
  a.strictEqual(hidLive('<button class="x ui-fold" aria-label="Collapse fill"></button><input disabled><input readonly><button aria-label="Slide mode">'), 0);
  a.strictEqual(hidLive('<input id="w" type="number"><button disabled=""></button>'), 1);
  a.deepStrictEqual(module.exports({ ruleHid: false, html: '<input>' }), {});
  console.log('hidlive ok');
}
