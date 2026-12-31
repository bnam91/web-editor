/* del-btn-consistency.test.mjs — PANEL-DELETE-BUTTON-CONSISTENCY-01(현빈 12524 · 12620 ⑩ · 지디 · 탑-fill) 빨강 먼저
 *   ★기대 바뀜(현빈 12620 ⑩ · 지디 기준 꼴 고침): 옛 기대 = 새 공용 부품 delBtnHTML(_helpers.js · 휴지통 svg · .prop-del-btn CSS)
 *     → 새 기대 = 새 부품 0 · 실제로 남는 «Effects 카드 줄 끝 −»(effects-shadow.js row-del = button.prop-icon-btn 안 글자 −) 꼴·클래스 그대로 재사용
 *     (Fill 줄 끝 − 는 12383 으로 빠지는 중이라 기준 아님)
 *   표 = ~/tp-briefs/panel-delete-buttons.md «가. 목록 항목 지우기» 14 자리(열차 573e76891 · 4321f3ce7 에서 14 파일 무변)
 *   R  기준 자리 = effects-shadow.js row-del 이 prop-icon-btn + «−» 그대로(기준이 움직이면 이 시험부터 다시)
 *   D1 14 자리 단추 = type=button · class prop-icon-btn · 안 글자 «−» 하나(✕/×/줄 삭제/svg 0) · 손 꼴 class(prop-btn·prop-btn-sm·prop-btn-danger) 0
 *      · 툴팁 title «삭제»(막힘 자리는 까닭 아니면 «삭제») · aria-label 에 «삭제» · 인라인 style 에 꼴 값(color·background·border·padding·font-size·width) 0
 *   D2 막힘 = disabled + 까닭이 title(슬라이드 칸 «칸이 하나뿐이라 못 뺀다»)
 *   D3 옛 class·data-*·id 표식 그대로(배선·시험 그대로)
 *   D4 표식 class 의 CSS 낱 규칙(맨 class 고르개)에 꼴 값 0(color·background·border·font-size·width·height·border-radius) · hex·--ui-danger 0
 *      — 꼴은 .prop-icon-btn 한 곳 · 자리 규칙(> 조합 = 줄 칸 자리 · .fxpart-chip-wrap 칩 모서리 배지 = fx-particles-panel D8 이 잠금)은 밖
 * 배선(누르면 그 항목 지워짐 · ⌘Z 한 칸)·계산 색은 DOM spec tests/dom/del-btn-consistency.dom.spec.js 가 잼 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
/* 표식이 든 <button …>…</button> 전부 — [태그, 안 글자] */
const btns = (src, mark) => [...src.matchAll(new RegExp(`<button\\b([^>]*${esc(mark)}[^>]*)>([\\s\\S]*?)</button>`, 'g'))].map((m) => [m[1], m[2]]);

/* [파일, 남길 표식, 이름] — 14 자리 */
export const SITES = [
  ['js/props/color-picker.js', 'goya-cp-grad-stop-del', '고르개 그라데이션 스톱'],
  ['js/props/prop-banner02.js', 'data-line-remove', '배너02 줄'],
  ['js/props/prop-chat.js', 'chb-del-btn', '채팅 메시지'],
  ['js/props/prop-comparison.js', 'cmp-row-del', '비교 행'],
  ['js/props/prop-comparison.js', 'cmp-col-del', '비교 칼럼'],
  ['js/props/prop-gradient.js', 'grad-stop-del', '그라데이션 블럭 스톱'],
  ['js/props/prop-graph.js', 'data-seg', '그래프 마디'],
  ['js/props/prop-graph.js', 'data-index', '그래프 항목'],
  ['js/props/prop-grid.js', 'grd-line-del-btn', '그리드 줄'],
  ['js/props/prop-section-particles.js', 'fxpart-chip-del', '파티클 색 칩'],
  ['js/props/prop-section.js', 'sec-mesh-', '섹션 메시 스톱'],
  ['js/props/prop-slide.js', 'sld-cell-del', '슬라이드 칸'],
  ['js/props/prop-slide.js', 'sld-del', '슬라이드 사진'],
  ['js/props/prop-step.js', 'stb-del-btn', '스텝'],
];
const MARK_CSS = ['goya-cp-grad-stop-del', 'grad-stop-del', 'grb-data-del-btn', 'chb-del-btn', 'cmp-row-del', 'cmp-col-del', 'stb-del-btn', 'sld-cell-del', 'sld-del', 'fxpart-chip-del'];

test('[전제] 14 자리', () => { assert.equal(SITES.length, 14); });

test('R 기준 = Effects 카드 줄 끝 −(effects-shadow.js row-del · prop-icon-btn · 글자 −)', () => {
  const b = btns(rd('js/effects-shadow.js'), "'row-del'");
  assert.equal(b.length, 1, 'row-del 단추 하나');
  assert.match(b[0][0], /class="prop-icon-btn"/); assert.equal(b[0][1].trim(), '−');
});

for (const [file, mark, name] of SITES) {
  test(`D1·D3 ${name}(${file.replace('js/props/', '')}) — prop-icon-btn «−» · 툴팁 «삭제» · 표식 «${mark}» 남김`, () => {
    const all = btns(rd(file), mark);
    assert.ok(all.length > 0, `${name}: «${mark}» 단추 없음(표식 사라짐)`);
    for (const [tag, body] of all) {
      const cls = (tag.match(/class="([^"]*)"/) || [, ''])[1];
      assert.match(tag, /type="button"/, `${name}: type=button`);
      assert.match(cls, /(^|\s)prop-icon-btn(\s|$)/, `${name}: class prop-icon-btn(${cls})`);
      assert.doesNotMatch(cls, /(^|\s)prop-btn(-sm|-danger)?(\s|$)|danger/, `${name}: 손 꼴 class 남음(${cls})`);
      assert.equal(body.trim(), '−', `${name}: 안 글자 «−» 하나`);
      /* ★기대 바뀜(s0pos e8513a0e3 · 옛 그리드 패널 낱말 · 지디 15:1x · W8·W9 «title 짧게 Remove + aria 길게 Remove <kind>»): 그리드 줄 − 만 영어 · 나머지 13 자리 «삭제» 그대로 · 단언 수 같음 */
      const EN = mark === 'grd-line-del-btn';
      /* ★기대 바뀜(지디 261231 CI D1·D2 GO): 슬라이드 칸 − 만 영어 글자째 «Delete»(prop-slide.js:38) · 넓힘 0 */
      const SC = mark === 'sld-cell-del';
      assert.match(tag, EN ? /title="Remove"/ : SC ? /title="\$\{n <= 1 \? 'Only one cell — cannot delete' : 'Delete'\}"/ : /title="(삭제|\$\{[^"]*'삭제'[^"]*\})"/, `${name}: title ${EN ? '«Remove»' : SC ? '«Delete»' : '«삭제»'}`);
      assert.match(tag, EN ? /aria-label="Remove row"/ : SC ? /aria-label="Delete"/ : /aria-label="[^"]*삭제[^"]*"/, `${name}: aria-label ${EN ? '«Remove row»' : SC ? '«Delete»' : '«삭제»'}`);
      const st = (tag.match(/style="([^"]*)"/) || [, ''])[1];
      assert.doesNotMatch(st, /(^|[;\s])(color|background|border|padding|font-size|width)\s*:/, `${name}: 인라인 꼴 값(${st})`);
    }
  });
}

test('D2 막힘 = disabled + 까닭 title(슬라이드 칸)', () => {
  const [[tag]] = btns(rd('js/props/prop-slide.js'), 'sld-cell-del');
  assert.match(tag, /disabled/); assert.match(tag, /Only one cell — cannot delete/);   /* 지디 261231 GO · 글자째 */
});

test('D4 표식 class 낱 규칙 = 꼴 값 0 · hex·--ui-danger 0(꼴은 .prop-icon-btn 한 곳)', () => {
  const css = fs.readdirSync(path.join(ROOT, 'css')).filter((f) => f.endsWith('.css')).map((f) => [f, rd('css/' + f)]);
  const bad = [];
  for (const [f, src] of css) for (const [, sel, body] of src.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    for (const s of sel.split(',').map((x) => x.trim())) {
      const m = MARK_CSS.find((k) => new RegExp(`\\.${esc(k)}(?![\\w-])`).test(s)); if (!m) continue;
      if (/>|\.fxpart-chip-wrap/.test(s)) continue;   // 자리 규칙(줄 칸 · 칩 배지)
      if (/#[0-9a-fA-F]{3,8}\b|--ui-danger/.test(body)) bad.push(`${f} ${s} 빨강/hex`);
      const p = [...body.matchAll(/(?:^|;)\s*(color|background(?:-color)?|border(?:-color)?|font-size|width|height|border-radius)\s*:/g)].map((x) => x[1]);
      if (p.length) bad.push(`${f} ${s} 꼴 값(${p.join(',')})`);
    }
  }
  assert.deepEqual(bad, []);
});

/* 미카사 113 회송(지디 · 탑): ⑩ 14 는 js/props 만 훑었다 — Effects 카드 «머리» 효과 삭제(js/effects-*.js · 12 파일 13 자리)는 그 목록 밖이라 × 로 남음
 *   E1 카드 머리 «-del» 단추 = 같은 prop-icon-btn · 글자 «−» · title «삭제»로 시작 · aria-label «삭제»
 *   G1 그라데이션 스톱 바 툴팁 = 옛 «×로 삭제» 글 0(단추가 − 라 «− 로 삭제») */
const FX_HEADS = ['effects-freetransform', 'effects-glow', 'effects-halftone', 'effects-holo', 'effects-layer-blur', 'effects-noise', 'effects-oblique', 'effects-reflect', 'effects-shadow', 'effects-soft-shadow'].map((f) => `js/${f}.js`);
test('E1 Effects 카드 머리 효과 삭제 = prop-icon-btn «−» · title «삭제…» · aria «삭제»', () => {
  const all = FX_HEADS.flatMap((f) => [...rd(f).matchAll(/<button\b([^>]*\bid="\$\{P\}-fx[a-z]*-del"[^>]*)>([\s\S]*?)<\/button>/g)].map((m) => [f, m[1], m[2]]));
  assert.ok(all.length >= 12, `[전제] 카드 머리 효과 삭제 단추 ${all.length}`);
  const bad = all.filter(([, tag, body]) => !/class="prop-icon-btn"/.test(tag) || body.trim() !== '−' || !/title="삭제/.test(tag) || !/aria-label="삭제"/.test(tag)).map(([f, tag, body]) => `${f.replace('js/', '')} «${body.trim()}» ${(tag.match(/title="[^"]*"/) || [''])[0]}`);
  assert.deepEqual(bad, []);
});
test('G1 그라데이션 스톱 바 툴팁 = «×로 삭제» 옛 글 0', () => {
  assert.doesNotMatch(rd('js/props/prop-gradient.js'), /×\s*로 삭제/);
});
