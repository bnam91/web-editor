/* t366-typo.test.mjs — 366 갈래 T(현빈 12581 · 지디 261206 Q2) · 8910 typography_v1.11 = 글 패널 Typography
 *   S1 Text align 통째 옮김: Layout 몸에 #txt-align-group 0 · Typography 몸 맨 아래 «Text alignment» 라벨 + 한 줄 [가로 3(#txt-align-group · id 그대로 · data-align) | 세로 3(Align top/middle/bottom · disabled · aria-disabled · title 0 — v1.5)]
 *   S2 Typography 머리 끝 공용 접기 토글(366 ⑯ · 처음 열림 = v1.10 note)
 *   S3 옵트인 — std366 없으면 옛 바이트(정렬 Layout · 접기 0)
 *   S4 prop-text.js 가 범위(compTabInScope)로 std366 을 넘김 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const _req = createRequire(import.meta.url);
const { loadTextTemplate, GOLDEN_STATE, ROOT } = _req('./_text-template-harness.js');
const secOf = (html, k) => { const m = new RegExp(`<div class="prop-section[^"]*" data-sec="${k}"[\\s\\S]*?(?=\\n    <div class="prop-section|$)`).exec(html); return m ? m[0] : ''; };

test('S1 Text align → Typography 맨 아래 한 줄 [가로 3 | 세로 3] · Layout 에 0', () => {
  const html = loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, std366: true });
  assert.doesNotMatch(secOf(html, 'layout'), /txt-align-group/, '★Layout 몸에 Text align 이 남았다');
  const ty = secOf(html, 'typography');
  assert.match(ty, /<span class="prop-field-label"[^>]*>Text alignment<\/span>\s*<div class="prop-row" data-typo-align=""/, '★«Text alignment» 라벨 + 정렬 줄이 없다');
  const row = /<div class="prop-row" data-typo-align=""[\s\S]*$/.exec(ty)[0];
  assert.match(row, /id="txt-align-group"[^>]*role="group" aria-label="Text align"/, '★가로 묶음 id·이름');
  assert.deepEqual([...row.matchAll(/data-align="(\w+)"/g)].map((m) => m[1]), ['left', 'center', 'right'], '★가로 3(앱 단추 그대로)');
  assert.deepEqual([...row.matchAll(/aria-label="(Align \w+)"/g)].map((m) => m[1]), ['Align left', 'Align center', 'Align right', 'Align top', 'Align middle', 'Align bottom']);
  assert.equal((row.match(/disabled aria-disabled="true"/g) || []).length, 3, '★세로 3 = 흐림(앱 기능 0)');
  assert.doesNotMatch(row, /title="Align (top|middle|bottom)/, '★세로 단추 title(지은 설명) = 0(v1.5)');
});
test('S2 Typography 머리 끝 공용 접기 토글 — 처음 열림', () => {
  const ty = secOf(loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, std366: true }), 'typography');
  assert.match(ty, /data-fold-for="psec-typography"[^>]*aria-expanded="true"/, '★접기 토글 없음 또는 처음 접힘');
});
test('S3 옵트인 — std366 없으면 옛 꼴(정렬 Layout · 접기 0)', () => {
  const html = loadTextTemplate().buildTextPropsHtml(GOLDEN_STATE);
  /* ★기대 바뀜(C8 A · comp3 aa102ca03 · 현빈 13073 L1 · 12601 R8): 366 범위 밖 글도 «Text align» = Typography 끝 · 범위 밖 글 Layout 절 없어짐 — 옵트인 뜻 = 접기 토글만 범위(접기 0 그대로) */
  assert.equal(secOf(html, 'layout'), '', '★범위 밖 글 Layout 절이 남았다');
  assert.match(secOf(html, 'typography'), /id="txt-align-group"/, '★범위 밖 글 정렬이 Typography 에 없다');
  assert.doesNotMatch(html, /data-fold-for="psec-typography"/);
});
test('S4 prop-text.js — 범위 블럭만 std366', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/props/prop-text.js'), 'utf8');
  assert.match(src, /std366: compTabInScope\(tb\)/, '★prop-text.js 가 범위로 std366 을 안 넘긴다');
});
test('S5 간격 = 범위 Typography 만(data-order 꼬리 std) · 토큰만', () => {
  const css = fs.readFileSync(path.join(ROOT, 'css/editor-props.css'), 'utf8');
  for (const r of [/\[data-order\$="std"\] \.font-picker \{ margin-bottom: var\(--ui-space-1_5\); \}/, /\[data-order\$="std"\] \.prop-style-group \{ margin-bottom: var\(--ui-space-4\); \}/, /\[data-order\$="std"\]:last-child \{ padding-bottom: var\(--ui-sec-body-pb\); \}/]) assert.match(css, r);
  assert.match(css, /\.font-picker \{\n  width: 100%;\n  margin-bottom: var\(--ui-space-1\);/, '★옛(범위 밖) 값이 바뀌었다');
  assert.match(loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, std366: true }), /data-sec="typography"[^>]*data-order="text\+std"|data-order="text\+std"[^>]*id="psec-typography"/, '★표식이 Typography 절에 없다(하네스 = panel 그대로면 빨강 · 렌더러 몫)');
});
test('S6 인용구 12(늘 범위) — Typography «Font» 라벨 0(v1.3) · 머리 끝 공용 접기 처음 열림(v1.10)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/props/prop-quote.js'), 'utf8');
  const call = /sec\('typography', buildTypographySectionHtml\(\{[\s\S]*?, \{ std: true, fold: 'open' \}\)/.exec(src)?.[0] || '';   // 자 고침(S14 · 인용구 정렬 줄이 빌더 뒤에 붙음 → 끝 단언을 «절 옵션 = std·접기 열림» 으로)
  assert.match(call, /fontLabel: false/, '★인용구 Font 라벨이 남았다');
  assert.ok(call.length, '★인용구 Typography 접기 토글 없음');
});
test('S7 아이콘텍스트 10 Layout 묶음 = Dimensions(size) → Padding → 고유 줄(layout) · data-order itext+std · 범위 밖 옛 순서', () => {
  const T = loadTextTemplate(), st = { ...GOLDEN_STATE, isIconText: true, currentItbGap: 8, itbVertical: false };
  const grp = (h) => (/data-sec-group="([a-z ]+)"/.exec(h) || [])[1];
  const hs = T.buildTextPropsHtml({ ...st, std366: true });
  assert.equal(grp(hs), 'size padding layout', '★범위 아이콘글 Layout 묶음 순서가 표준 덤프(Dimensions → Padding → 고유 줄)가 아니다');
  assert.match(hs, /data-order="itext\+std"/);
  assert.equal(grp(T.buildTextPropsHtml(st)), 'layout size padding', '★범위 밖(옵트인 없음) 옛 순서가 바뀌었다');
});
test('S8 72 다중 선택(가)(탑 정함 · 지디 Q4) — 앱 칸 그대로(#msp-font-size·[적용]) + 표준 몫만: 표준 순서·절 끝 16(panel std · v1.8) · Typography 머리 접기 처음 열림', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/props/prop-multisel.js'), 'utf8');
  const call = src.slice(src.lastIndexOf('renderPanel(null, {'), src.indexOf('});', src.lastIndexOf('renderPanel(null, {')));
  assert.match(call, /id="msp-font-size"[\s\S]*id="msp-font-size-apply"/, '★앱 일괄 크기 칸이 사라졌다(지움 ⛔)');
  assert.match(call, /sec\('typography', textCount > 0 \?[\s\S]*?: '', \{ fold: 'open' \}\)/, '★72 Typography 머리 접기 없음');
  assert.match(call, /\n    panel: 'std',/, '★72 표준 순서·절 끝 옵트인(panel std) 없음');
  assert.equal((src.match(/panel: 'std'/g) || []).length, 1, '★72 말고 다른 다중 선택 패널까지 옵트인했다');
});

test('S9 13 라이너 B·I = 흐림(지디 판정 · 탑-fill 판독 2e88144c0: 곡선 글 SVG 에 B·I 안 먹음 · 굵기 select 만 먹음 → 표준 v1.8 못 받는 칸) · 굵기 select 는 살림', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/liner-transform.js'), 'utf8');
  const dim = /tyStd\.querySelectorAll\('([^']+)'\)\.forEach\(\(e\) => \{ e\.disabled = true;/.exec(src);
  assert.ok(dim, '★라이너 흐림 줄이 없다');
  for (const s of ['[id$="-bold-btn"]', '[id$="-italic-btn"]']) assert.ok(dim[1].includes(s), '★흐림에 없음 ' + s);
  assert.doesNotMatch(dim[1], /weight/, '★굵기 select 까지 흐림');
});

test('S10 앱 칸 id 다중집합 ⊇ 바탕(지디 · 현빈 12595 «앱에만 있는 건 걷지 않음») — 글·라이너·아이콘글·말풍선 std366 판에 사라진 칸 0 · 절 틀 id(psec-*)만 뺌(Text align 이 떠난 빈 Layout 몸)', () => {
  const t = loadTextTemplate();
  const ids = (h) => { const c = {}; for (const m of h.matchAll(/\sid="([^"]+)"/g)) if (!m[1].startsWith('psec-')) c[m[1]] = (c[m[1]] || 0) + 1; return c; };
  for (const v of [{}, { isLiner: true }, { isIconText: true }, { isSpeechBubble: true }]) {
    const st = { ...GOLDEN_STATE, ...v }, a = ids(t.buildTextPropsHtml(st)), b = ids(t.buildTextPropsHtml({ ...st, std366: true }));
    assert.deepEqual(Object.keys(a).filter((k) => (b[k] || 0) < a[k]), [], '★사라진 앱 칸 ' + JSON.stringify(v));
  }
});

test('S11 Typography 머리 엔드슬롯 차례 = 스타일 번호 → 더미 → 접기 맨 끝(v1.11 · 수지 ×20 D2 빨강 5e9eae94e: 번호 단추가 접기 뒤에 붙음) · 접기 없는 옛 꼴 = 끝에 붙임 그대로', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/props/text-style-code-fold.js'), 'utf8');
  assert.match(src, /const f = head\.querySelector\(':scope > \[data-fold-for\]'\);\s*head\.insertBefore\(btn, f \? \(head\.querySelector\(':scope > \[id\$="-lorem-toggle"\]'\) \|\| f\) : null\)/, '★번호 단추가 접기(·더미) 앞에 안 들어감');
});

test('S12 13 라이너 끌기 되살림(현빈 12595 · 수지 id 대조 31f5376aa: lnr-fontsize-scrub·lnr-letterspacing-scrub 사라짐) — 옮긴 자리에서도 끌기 손잡이 + 배선 · id 그대로', () => {
  const ty = { typoLsColHTML: _req('node:vm').runInContext('typoLsColHTML', loadTextTemplate().ctx) };
  const base = ty.typoLsColHTML({ id: 'x-ls', min: -10, max: 40, value: 0 });
  assert.doesNotMatch(base, /ui-app-scrub/, '★scrubId 없으면 옛 바이트(끌기 0)');
  assert.match(ty.typoLsColHTML({ id: 'lnr-letterspacing', min: -10, max: 40, value: 0, scrubId: 'lnr-letterspacing-scrub' }), /<span class="prop-xy-label ui-app-scrub" id="lnr-letterspacing-scrub" title="자간 — 좌우로 끌면 바뀐다">/, '★자간 끌기 손잡이 없음');
  const src = fs.readFileSync(path.join(ROOT, 'js/liner-transform.js'), 'utf8');
  assert.match(src, /scrubId: 'lnr-letterspacing-scrub'/, '★라이너 자간 열에 끌기 id 안 넘김');
  assert.doesNotMatch(src, /class="prop-number prop-number-select" id="lnr-fontsize"/, '★글자크기 = 끌기 없는 맨 칸');
  /* ★기대 바뀜(C8 시트 506 ㉯ · 현빈 12821·13073 T1 · 8910 typography_v1.13 «13 lnr-fontsize = 표준 크기 칸 자리» · typo bff4d4127) — 12777 R14(Component Curve 맨 위) 거둠 */
  assert.match(src, /szStd\.after\(/, '★C8 506 — 글자크기가 표준 Typography Font 줄 크기 자리(szStd 뒤)에 없다');
  assert.match(src, /_lnrStd\.slot\(\{ id: 'lnr-fontsize'/, '★글자크기 = 라이너 슬롯 칸(끌기 손잡이 + 칸 · id lnr-fontsize·-scrub 무변)');
  assert.doesNotMatch(src, /#liner-controls-section \.prop-sec-body[\s\S]{0,120}_lnrStd\.slot\(\{ id: 'lnr-fontsize'/, '★C8 506 — 글자크기가 아직 Component Curve 절 맨 위(12777 R14 옛 자리)');
});

test('S13 13 라이너 글자크기 = 표준 Typography Font 줄 끼움 상자(fsBox flex 2 1 0 · 미카사 107 숫자 보임 꼴) — ★기대 바뀜(C8 시트 506 ㉯ · typo bff4d4127 · 옛 = 12777 R14 Curve 슬롯 줄 · fsBox 0) · 숫자 보임·글 크기 = c8-liner-size-rpqa.dom', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/liner-transform.js'), 'utf8');
  assert.match(src, /fsBox[\s\S]{0,80}flex:2 1 0;min-width:0/, '★C8 506 — 글자크기 상자(fsBox) flex 2 1 0 · min-width 0(미카사 107 «숫자 안 보임» 고침 꼴) 없음');
});

test('S14 12 인용구 가로 정렬(#qt-align-group) = Typography 맨 아래 «Text alignment» 줄(지디 12601 덧 판정 · R8 + Q2 «글 정렬 = Typography») · ★기대 바뀜(C7 ② · 탑 261208): Layout 정렬 슬롯 걷힘 — 세로(#qt-valign-group)도 Layout 0(→ Component Marks «꼴» 밑 · c7-layout-rpqa.dom L1) · id·data-al 그대로', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/props/prop-quote.js'), 'utf8');
  const lay = (/sec\('layout',[\s\S]*?\n      sec\('/.exec(src) || [''])[0], ty = /sec\('typography',[\s\S]*?\{ std: true, fold: 'open' \}\)/.exec(src)[0];
  assert.doesNotMatch(lay, /qt-align-group/, '★가로 정렬이 Layout 에 남음');
  assert.doesNotMatch(lay, /qt-valign-group/, '★세로 정렬이 아직 Layout 정렬 슬롯에 남음(C7 ② = 걷힘)');
  assert.match(src, /qt-valign-group/, '★세로 정렬 id(qt-valign-group)가 사라짐 — id 그대로 옮겨야');
  assert.match(ty, /Text alignment[\s\S]*id="qt-align-group"/, '★Typography 에 «Text alignment» + #qt-align-group 없음');
  for (const a of ['left', 'center', 'right']) assert.match(ty, new RegExp(`'data-al': '${a}'`), '★data-al 바뀜 ' + a);
});
