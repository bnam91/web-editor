/* golden0915-gradient — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 67 gradient
 *   ★정답 = ctgt/67.tsv(58222312) Component 줄 2 그대로 · 라벨 = LABEL-DISAMBIG-0915-EN L61 · §3 · ★지금 앱엔 빨강이 맞다(시험 먼저 · 앱 손 0)
 *   판정 대기(단언 안 함): grad-direction 꼴 segRow ↔ dropdown · 방향 값 영어 낱말(E 짐작) — 값은 «한글 0 · 글자 화살표 0 · 8 개» 만 잰다. */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul, inlineLit } = require('./_golden0915-s0fill.js');

const S = expect.soft;

test('G67-a Type 띠 Style(Linear · Radial) · 새 절 Gradient 에 Direction(띠에서 빠짐) · 값 한글·화살표 0', async ({ page }) => {
  await openPanel(page, { make: 'window.addGradientBlock()', pick: '.gradient-block', show: 'showGradientProperties' });
  S(await compOrder(page), '★ctgt 67 · Component 탭 절 = Type 띠 → Gradient').toEqual(['kind', 'special:Gradient']);
  S(await hangul(page), '★보이는 줄 라벨·값 한글 0').toEqual([]);
  const f = await facts(page, ['grad-style', 'grad-direction']);
  const st = f['grad-style'];
  S([st.has, st.sec, st.label], '★67:2 grad-style · kind · 줄 라벨 «Style»(L61)').toEqual([true, 'kind', 'Style']);
  S(st.options, '★67:2 값 Linear · Radial(FILL_KIND_NAME)').toEqual(['Linear', 'Radial']);
  S(inlineLit(st.style) || /flex/.test(st.style), '★67:2 인라인 style 걷음').toBe(false);
  const d = f['grad-direction'];
  S([d.has, d.sec, d.label], '★67:3 grad-direction · special:Gradient · 줄 라벨 «Direction»').toEqual([true, 'special:Gradient', 'Direction']);
  const vals = d.options || d.btns.map((b) => b.name || b.text);
  S(vals.length, '★67:3 방향 8(DIRS 그대로)').toBe(8);
  S(vals.filter((v) => /[가-힣]|[←↑→↓↖↗↘↙]/.test(v)), '★67:3 값 한글 0 · 글자 화살표 걷음').toEqual([]);
  S(vals, '★67:3 값 낱말 8(ctgt 67 «값 낱말» · DIRS 차례 · 짐작 · 네갭 P13-REMAIN)').toEqual(['Top to bottom', 'Bottom to top', 'Left to right', 'Right to left', 'Top left to bottom right', 'Top right to bottom left', 'Bottom left to top right', 'Bottom right to top left']);
});
