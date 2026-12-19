/* panel-frame.test.mjs — 우측 패널 틀(js/props/_panel-frame.js · _section-spec.js)의 규칙을 잠근다. (right-panel-unify U0)
 *   실행: node --test tests/unit/panel-frame.test.mjs
 *
 * ★소스를 vm 에 그대로 올려 «진짜로» 부른다(선례 _text-template-harness.js) — 마크업을 베껴 들지 않는다.
 *   같은 vm 에 _helpers.js(disclosureSectionHtml 한 벌) · _section-spec.js · _panel-frame.js 를 올린다.
 *
 *   F1 정렬 — SECTION_ORDER 순 · special 은 선언순
 *   F2 중복 — 같은 key 두 번 / 같은 special 제목 두 번 → throw
 *   F3 빈 절 — html 이 빈 문자열·공백이면 DOM 에 없다
 *   F4 제목 규칙 — special 은 title 필수 · 단어(Title Case 또는 약어 2~4자) 1~2개(+개수) 아니면(한글·괄호·기호) → throw · 모르는 key → throw
 *   F5 ★기대 바뀜(패널 재설계 1차 · 현빈 확정 «표준 절 접기 없음») — 옛 접기 기억(gd-panel-collapsed)이 남아도 절은 펼쳐 그린다
 *   F6 절 머리 = 제목 글자만(쉐브론·role=button·aria-expanded 없음) · 몸 hidden 없음
 *   F7 disclosureSectionHtml(하위 접기) 산출은 바이트 그대로(그리드 골든 보호) — 4인자 «틀 판» 갈래는 걷었다
 *   F10 렌더된 틀 마크업(머리·껍데기)에 색·px·rem·em 리터럴 0 — check-design-tokens.sh 하드게이트와 같은 정규식
 *   F11 docs/styleguide.html 정적 15행 표 == SECTION_ORDER · SECTION_TITLE (문서 순서 기계검사 · ★15 = selection 더함 · 현빈 261123 섹션 보강)
 *   N2 ★양성대조 — 그 표의 두 행을 맞바꾼 판이면 F11 판정이 빨강
 *   F12 소유 규칙 ownerOf/controlIdent — 컨트롤 id·data·«색이다» 표식 → 있어야 할 절(게이트의 본 칼날) · class 는 안 본다 · 표의 절 key 는 정본에 있다
 *   F14 unwrapSection — 절 통째 → 몸 · 몸통만 → 그대로(U0c ⑨ · shortcut — U6 에서 걷는다)
 *   F13 하위 접기 제외는 «그릇 안»만 — 같은 컨트롤이 그릇 밖이면 소유 위반(judgePanel · tests/dom/_panel-sections.js)
 *   F8 정본 표 — SECTION_ORDER 와 SECTION_TITLE 가 special 외 1:1 · 모든 제목이 규칙을 지킨다
 *   F9 파일럿 — prop-gap.js · prop-bridge.js 는 propPanel.innerHTML 대신 renderPanel 을 쓴다
 *   N1 ★양성대조 — SECTION_ORDER 를 뒤집은 판을 올리면 F1 의 기대가 깨진다
 *   F15 Design / Component 탭(STD-SECTION-SHARED-PARTS-01 ② · 꼴 = 시안 a1828b8 #comptab) — Component 절 = content · kind · special:*(GIF · Layout Guide 빼고 · 12407)
 *       · Component 0 = 탭 disabled + aria-disabled + title «이 블럭은 Component 칸이 없어요» · 몸통 글 0 · 고른 탭 = aria-selected · 마크업 색·px 리터럴 0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const _req = createRequire(import.meta.url);
const { readSrc } = _req('./_srcread.js');
const { stripComments } = _req('./_strip-comments.js');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** ESM 문법만 벗긴다(import 줄 · export 키워드). 본문은 그대로. */
const stripEsm = (src) => String(src).replace(/^import[^\n]*\n/gm, '').replace(/^export\s+/gm, '');

function memStorage(seed = {}) {
  const m = new Map(Object.entries(seed));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m };
}

/** 틀을 새 vm 에 올린다. specPatch 로 _section-spec.js 소스를 바꿔 끼울 수 있다(양성대조용). */
function loadFrame({ storage, specPatch = (s) => s, win } = {}) {
  const parts = [
    stripEsm(readSrc(ROOT, 'js/props/_helpers.js')),
    stripEsm(specPatch(readSrc(ROOT, 'js/props/_section-spec.js'))),
    stripEsm(readSrc(ROOT, 'js/props/_panel-frame.js')),
  ];
  const propPanel = { innerHTML: '', addEventListener() {}, contains: () => true };
  const ctx = { console, propPanel };
  if (storage !== undefined) ctx.localStorage = storage;
  if (win) ctx.window = win;
  vm.createContext(ctx);
  vm.runInContext(parts.join('\n;\n') + `
;globalThis.__F = { sec, renderPanel, buildPanelHTML,
  fieldRowHTML, hintHTML, scopeChipsHTML, unwrapSection, expandSection, disclosureSectionHtml, disclosureChevronHtml, SECTION_ORDER, SECTION_ORDER_EXCEPT, sectionOrderFor, SECTION_TITLE, isValidSectionTitle, OWNERSHIP, OWNERSHIP_EXEMPT_SCOPES, controlIdent, ownerOf,
  panelTabsHTML: typeof panelTabsHTML === 'function' ? panelTabsHTML : undefined, panelHasComp: typeof panelHasComp === 'function' ? panelHasComp : undefined, COMP_NONE_WHY: typeof COMP_NONE_WHY === 'string' ? COMP_NONE_WHY : undefined, compTabInScope: typeof compTabInScope === 'function' ? compTabInScope : undefined, COMP_TAB_SCOPE: typeof COMP_TAB_SCOPE !== 'undefined' ? COMP_TAB_SCOPE : undefined, blockTemplateSection, wireBlockTemplate };`, ctx);
  return { ...ctx.__F, propPanel };
}

/* ★기대 바뀜(Q1 · Q2 · 현빈 GO 261120) — Layout 묶음 겉(data-sec-group)은 빼고 그 안 몸의 key 를 센다 · Type 은 이름표 상자 안 띠 */
const secsOf = (html) => [...html.matchAll(/ data-sec="([a-z]+)"/g)].map((m) => m[1]);
const titlesOf = (html) => [...html.matchAll(/<span class="prop-sec-title-text">([^<]*)<\/span>/g)].map((m) => m[1]);

/** F1 의 기대 — 틀 판마다 다시 잰다(N1 이 같은 함수로 뒤집힌 판을 잰다). */
function orderedAsExpected(F) {
  const html = F.buildPanelHTML({ sections: [
    F.sec('fill', 'f'), F.sec('size', 's'), F.sec('special', 'a', { title: 'First' }),
    F.sec('kind', 'k'), F.sec('special', 'b', { title: 'Second' }), F.sec('template', 't'),
  ] });
  return { html, secs: secsOf(html), titles: titlesOf(html) };
}

test('F1 정렬 — SECTION_ORDER 순 · special 은 선언순', () => {
  const r = orderedAsExpected(loadFrame());
  assert.deepEqual(r.secs, ['kind', 'size', 'fill', 'special', 'special', 'template']);   // ★기대 바뀜(rpqa 공용 S5 · g1#18 — 블럭 고유 절이 Templates·Export 밑 맨 끝 → [Special] → Templates → Export)
  assert.deepEqual(r.titles, ['Layout', 'Fill', 'First', 'Second', 'Templates']);   // ★기대 바뀜(공용 S5)   // ★기대 바뀜(Q2 Type 머리 없음 · Q1 Size → «Layout» 머리)
  assert.match(r.html, /id="psec-special-0"[\s\S]*First[\s\S]*id="psec-special-1"[\s\S]*Second/, '★special id 가 선언순으로 안 붙는다');
});

test('F1b 순서 예외 — panel 이름이 SECTION_ORDER_EXCEPT 에 있으면 그 예외(before)대로 · 없으면 전역 · data-order 표식', () => {
  /* ★기대 바뀜(현빈 261123 «섹션도 예외없이 일단 layout 다음 fill») — 섹션 예외 first(fill 맨 앞 · 11-18 D5 ①) 걷음 · 남은 섹션 예외 = before(layout 이 size 앞 · 섹션 보강 v117a) */
  const F = loadFrame();
  const mk = (panel) => F.buildPanelHTML({ panel, sections: [F.sec('kind', 'k'), F.sec('size', 's'), F.sec('layout', 'l'), F.sec('fill', 'f')] });
  /* ★기대 바뀜(Q2 · 현빈 GO 261120) — kind 는 순서와 상관없이 이름표 아래 띠(맨 앞) · 나머지가 예외 순서 */
  const want = ['kind', ...[...F.sectionOrderFor('section')].filter((k) => ['size', 'layout', 'fill'].includes(k))];   // 기대는 예외표에서 — 순서를 여기 박지 않는다 · [...] = vm(다른 realm) 배열을 이 realm 배열로
  assert.deepEqual(secsOf(mk('section')), want);
  assert.deepEqual(want, ['kind', 'layout', 'size', 'fill'], '★섹션 = Layout(정렬) → Size → Fill(예외 first 없음)');
  assert.equal(F.SECTION_ORDER_EXCEPT.section.first, undefined, '★섹션 «Fill 맨 앞» 예외가 되살아났다(현빈 261123 걷음)');
  assert.match(mk('section'), /data-order="section"/);
  for (const p of ['', 'nope']) { assert.deepEqual(secsOf(mk(p)), ['kind', 'size', 'layout', 'fill'], `★예외 없는 패널(${p || '없음'})이 전역 순서가 아니다`); assert.doesNotMatch(mk(p), /data-order/); }
  /* ★기대 바뀜(현빈 16:42 ⑧ · 탑 261126 공용 물음 답) — 페이지 = Export 가 Layout Guide(special) 아래 · 다른 순서 그대로 */
  const pg = [...F.sectionOrderFor('page')];
  assert.equal(pg.indexOf('special') + 1, pg.indexOf('export'), '★페이지 Export 가 Layout Guide 바로 아래가 아니다');
  assert.deepEqual(pg.filter((k) => k !== 'special'), [...F.SECTION_ORDER].filter((k) => k !== 'special'), '★페이지 예외가 special 말고 다른 절 순서까지 바꿨다');
  const pgHtml = F.buildPanelHTML({ panel: 'page', sections: [F.sec('export', 'e'), F.sec('special', 'g', { title: 'Layout Guide' })] });
  assert.deepEqual(secsOf(pgHtml), ['special', 'export']);
});

test('F2 중복 — 같은 key 두 번 · 같은 special 제목 두 번 → throw', () => {
  const F = loadFrame();
  assert.throws(() => F.buildPanelHTML({ sections: [F.sec('size', 'a'), F.sec('size', 'b')] }), /두 번/);
  assert.throws(() => F.buildPanelHTML({ sections: [F.sec('size', 'a'), F.sec('size', '')] }), /두 번/, '★빈 절이라도 두 번 선언은 결함이다');
  assert.throws(() => F.buildPanelHTML({ sections: [F.sec('special', 'a', { title: 'Tail' }), F.sec('special', 'b', { title: 'Tail' })] }), /두 번/);
  assert.doesNotThrow(() => F.buildPanelHTML({ sections: [F.sec('special', 'a', { title: 'Tail' }), F.sec('special', 'b', { title: 'Handles' })] }));
});

test('F3 빈 절 — 빈 문자열·공백 html 은 DOM 에 없다', () => {
  const F = loadFrame();
  const html = F.buildPanelHTML({ header: '<div class="prop-block-label">H</div>', sections: [F.sec('kind', ''), F.sec('size', '  \n '), F.sec('fill', 'x'), F.sec('stroke', undefined)] });
  assert.deepEqual(secsOf(html), ['fill']);
  assert.match(html, /^\s*<div class="prop-section">\s*<div class="prop-block-label">H<\/div>/, '★header 가 맨 앞 머리 절(data-sec 없음)로 안 나온다');
  assert.equal(F.buildPanelHTML({ sections: [F.sec('kind', '')] }).trim(), '', '★절이 다 비면 빈 패널이어야 한다');
  // U0b ② — 몸이 비어도 headTools 가 있으면 머리 + 빈 몸으로 그린다(Effects 효과 0개 = 추가 목록 한 줄) · 둘 다 비면 버린다
  const ht = F.buildPanelHTML({ sections: [F.sec('effects', '', { headTools: '<select id="txt-fx-add"></select>', id: 'txt-fx-section' }), F.sec('fill', '', { headTools: '  ' })] });
  assert.deepEqual(secsOf(ht), ['effects'], '★headTools 만 있는 절이 빠졌거나 · 공백 headTools 절이 남았다');
  assert.match(ht, /id="txt-fx-section"[\s\S]*<\/div><select id="txt-fx-add"><\/select>\s*<\/div>\s*<div class="prop-sec-body" id="txt-fx-section-body">\s*<\/div>/, '★머리(+손잡이)·빈 몸 꼴이 아니다');
});

test('F4 제목 규칙 — special title 필수 · 규칙 밖 → throw · 모르는 key → throw', () => {
  const F = loadFrame();
  assert.throws(() => F.sec('special', 'x'), /title 이 필수/);
  for (const t of ['꼬리', 'Tail (V)', 'size', 'Arrow line', 'Three Word Title', 'Stroke(Text)', 'Cards-3', 'Cards 3 4', 'SIZES', 'Q', 'qa', 'qA', 'QA-Ticket', 'FAQ Set Two', '3d', '[Cell]', '']) {
    assert.throws(() => F.sec('special', 'x', { title: t }), /규칙 위반|필수/, `★「${t}」 를 통과시켰다`);
  }
  assert.throws(() => F.sec('size', 'x', { title: '크기' }), /규칙 위반/, '★special 아닌 절도 제목 덮어쓰기는 같은 규칙');
  assert.throws(() => F.sec('nope', 'x'), /모르는 절/);
  for (const t of ['Tail', 'Cards 3', 'Arrow Line', 'Arrow Line 2', 'QA', 'FAQ', '3D', 'SVG', 'CTA', 'QA Ticket', 'SVG Presets', '3D Mockup', 'FAQ 2']) assert.doesNotThrow(() => F.sec('special', 'x', { title: t }), t);
});

/* ★기대 바뀜(패널 재설계 1차 · 현빈 확정 «표준 절 접기 없음») — 옛 F5·F5b(접기 저장/복원)를 걷고 이것으로.
 *   옛 판에서 접어 둔 사람의 localStorage 키가 남아도 절이 숨지 않아야 한다(숨으면 열 길이 없다).
 *   양성대조: buildPanelHTML 에 `hidden` 을 다시 붙이는 판이면 빨강. */
test('F5 옛 접기 기억이 남아도 절은 펼쳐 그린다 · 접기 API 없음', () => {
  const F = loadFrame({ storage: memStorage({ 'gd-panel-collapsed': JSON.stringify(['size', 'effects', 'special:Tail']) }) });
  const html = F.buildPanelHTML({ sections: [F.sec('size', 'x'), F.sec('effects', 'e'), F.sec('special', 'a', { title: 'Tail' })] });
  assert.doesNotMatch(html, /hidden|is-collapsed/, '★옛 접기 기억이 절을 숨겼다');
  assert.equal(F.isSectionCollapsed, undefined, '★접기 상태 API 가 남았다');
  assert.equal(typeof F.expandSection, 'function', '[전제] 부르는 곳 15곳이 남아 있어 빈 함수는 있어야 한다');
  assert.doesNotThrow(() => F.expandSection('effects'));
});

test('F6 절 머리 = 제목 글자만 · 몸 hidden 없음 · renderPanel 은 propPanel 에 쓴다', () => {
  const F = loadFrame({ storage: memStorage() });
  const p = F.renderPanel({}, { header: 'H', sections: [F.sec('size', 'x'), F.sec('stroke', 'y')] });
  assert.equal(p, F.propPanel, '★renderPanel 이 propPanel 을 안 돌려준다');
  assert.doesNotMatch(p.innerHTML, /hidden>|is-collapsed/);
  /* ★기대 바뀜(패널 재설계 1차) — 옛 판은 role=button·aria-expanded·쉐브론 svg 를 기대했다 */
  assert.doesNotMatch(p.innerHTML, /role="button"|aria-expanded|aria-controls|<svg|prop-sec-chevron|tabindex/, '★절 머리에 접기 손잡이가 남았다');
  for (const k of ['size', 'stroke']) {
    assert.match(p.innerHTML, new RegExp(`<div class="prop-section-title" id="psec-${k}-head" role="heading" aria-level="3"><span class="prop-sec-title-text">`), '★절 머리가 heading 이 아니다(QA 경5)');
    assert.match(p.innerHTML, new RegExp(`<div class="prop-sec-body" id="psec-${k}-body">`));
  }
  assert.match(p.innerHTML, /<div class="prop-section-title-row prop-sec-head">/, '★절 머리가 title-row 안에 없다(손잡이 정렬 규칙 밖)');
  assert.ok(p.innerHTML.includes('>Stroke</span>'), '★stroke 제목이 «Stroke» 가 아니다(§8 Q1 정정 — 영어 Figma 명명)');
  /* 배선도 없다 — propPanel 에 click/keydown 을 안 단다 */
  const src = stripComments(readSrc(ROOT, 'js/props/_panel-frame.js'));
  /* ★기대 바뀜(Q37 · 현빈 GO 261120) — 틀이 블록 Template 절 단추(#blk-tpl-*)를 배선하므로 «패널 위임(click/keydown)» 만 금지로 좁힌다 */
  assert.doesNotMatch(src, /(?:propPanel|panel)\.addEventListener\('(click|keydown)'/, '★절 머리 접기 배선(패널 위임)이 남았다');
});

test('F7 disclosureSectionHtml(하위 접기) = 바이트 그대로 · 4번째 인자는 무시(틀 판 갈래 걷음)', () => {
  const F = loadFrame();
  /* ★3인자 골든 — 판 2852c9f44 의 산출(그리드 6절·카드가 쓰는 꼴). ⛔한 자도 고치지 마라(bt2-grid-panel-golden.json 이 같은 바이트를 품는다)
     ★기대 바뀜(S1-add X15 · 지디): title «접기/펼치기» → «Collapse/Expand» 낱말만(foldToggleHTML 과 같은 짧은 동사) */
  const chev = (open) => F.disclosureChevronHtml(open);   // 쉐브론 바이트는 disclosure-chevron-ssot 가 따로 잠근다
  for (const open of [true, false]) {
    const three = F.disclosureSectionHtml('h', 'T', open);
    assert.equal(three, `
      <div class="prop-section-title" id="h" role="button" tabindex="0"
           style="display:flex;align-items:center;gap:6px;cursor:pointer;"
           title="${open ? 'Collapse' : 'Expand'}">
        ${chev(open)}
        <span style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">T</span>
      </div>`, '★3인자 산출이 바뀌었다 — 그리드 골든이 깨진다');
    /* ★기대 바뀜(패널 재설계 1차) — 옛 4인자 «틀 판»(aria-controls)은 걷었다: 표준 절 머리가 이걸 더 안 부른다 */
    assert.equal(F.disclosureSectionHtml('h', 'T', open, 'b'), three, '★4인자 틀 판 갈래가 남았다');
  }
});

/* scripts/check-design-tokens.sh 의 LIT_RE 와 같은 꼴(grep -E → JS) */
const LIT_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|[0-9]+(px|r?em)\b/;

test('F10 렌더된 틀 마크업(머리·껍데기)에 색·px·rem·em 리터럴 0', () => {
  const F = loadFrame({ storage: memStorage({ 'gd-panel-collapsed': '["fill"]' }) });
  const html = F.buildPanelHTML({ sections: [F.sec('size', 'BODY'), F.sec('fill', 'BODY'), F.sec('special', 'BODY', { title: 'Tail' })] });
  /* ★기대 바뀜(패널 재설계 1차) — 접힌 판이 없어졌다(옛 «[전제] 접힌 판도 같이 쟀다» 걷음) */
  const hit = html.split('\n').filter((l) => LIT_RE.test(l));
  assert.deepEqual(hit, [], '★틀이 그린 마크업에 리터럴이 있다 — 토큰(css panel-frame 블록)으로');
  assert.ok(LIT_RE.test('<div style="gap:6px">') && LIT_RE.test('hsl(0,0%,50%)') && LIT_RE.test('2rem'), '[양성대조] 정규식이 산다');
});

/** styleguide.html 정적 표 → [[key, title], …] */
function styleguideRows(html) {
  const i = html.indexOf('<section id="panel-frame">');
  assert.ok(i > -1, '★styleguide.html 에 panel-frame 절이 없다');
  const sec = html.slice(i, html.indexOf('</section>', i));
  return [...sec.matchAll(/<tr><td>(\d+)<\/td><td><code>([a-z]+)<\/code><\/td><td><b>([^<]*)<\/b><\/td>/g)].map((m) => [m[2], m[3]]);
}
const styleguideMismatch = (rows, F) => {
  const want = F.SECTION_ORDER.map((k) => [k, F.SECTION_TITLE[k] ?? '(호출부가 줌)']);
  return JSON.stringify(rows) === JSON.stringify(want) ? null : { rows, want };
};

test('F11 docs/styleguide.html 정적 15행 표 == SECTION_ORDER · SECTION_TITLE', () => {
  const F = loadFrame();
  const rows = styleguideRows(readSrc(ROOT, 'docs/styleguide.html'));
  assert.equal(rows.length, 16, `[전제] 표 ${rows.length}행`);   // ★기대 바뀜 15→16 — gif(GIF · 현빈 12765 Q2 · 시안 gif_v1.3)   // ★기대 바뀜 14→15 — selection(Selection Colors · 현빈 261123 섹션 보강)
  assert.equal(styleguideMismatch(rows, F), null, '★문서 표가 정본과 갈렸다 — docs/styleguide.html 패널 절 표를 고쳐라');
});

test('N2 ★양성대조 — 문서 표 두 행을 맞바꾸면 F11 판정이 빨강', () => {
  const F = loadFrame();
  const rows = styleguideRows(readSrc(ROOT, 'docs/styleguide.html'));
  [rows[3], rows[4]] = [rows[4], rows[3]];
  assert.notEqual(styleguideMismatch(rows, F), null, '★행을 바꿔도 같다 — F11 이 «안 재고» 있다');
});

test('F8 정본 표 — ORDER 와 TITLE 이 special 외 1:1 · 모든 제목이 규칙을 지킨다', () => {
  const F = loadFrame();
  assert.equal(F.SECTION_ORDER.length, 16);   // ★기대 바뀜 15→16 — gif(현빈 12765 Q2 · 어드민 애니 단추 Export → 표준 GIF 절)   // ★기대 바뀜 14→15 — selection(현빈 261123 섹션 보강 · 지디 261123 «Selection Colors» Title Case)
  assert.deepEqual([...F.SECTION_ORDER].filter((k) => k !== 'special').sort(), Object.keys(F.SECTION_TITLE).sort());
  for (const [k, t] of Object.entries(F.SECTION_TITLE)) assert.ok(F.isValidSectionTitle(t), `${k}: ${t}`);
  /* ★현빈 확정 라벨(2026-11-13 Q1 정정 · 지디 확정값) — 바꾸려면 현빈 결정이 먼저다 */
  assert.deepEqual({ ...F.SECTION_TITLE }, { kind: 'Type', content: 'Content', position: 'Position', size: 'Size', layout: 'Layout',
    padding: 'Padding', appearance: 'Appearance', typography: 'Typography', fill: 'Fill', stroke: 'Stroke', effects: 'Effects',
    selection: 'Selection Colors', gif: 'GIF', export: 'Export', template: 'Templates' });   // ★gif 더함 — 현빈 12765 Q2(시안 gif_v1.3 절 이름 «GIF»)   // ★selection 더함 — 현빈 261123 섹션 보강(근거 8910 v117a 상태 70 · 지디 261123 이름 판정)
  assert.equal(new Set(Object.values(F.SECTION_TITLE)).size, 15, '★제목이 겹친다');   // ★기대 바뀜 14→15 — GIF
});

test('F9 파일럿 — prop-gap.js · prop-bridge.js 는 renderPanel 을 쓰고 propPanel.innerHTML 을 안 쓴다', () => {
  for (const rel of ['js/props/prop-gap.js', 'js/props/prop-bridge.js']) {
    const code = stripComments(readSrc(ROOT, rel));
    assert.match(code, /renderPanel\(/, `${rel}: ★renderPanel 을 안 부른다`);
    assert.doesNotMatch(code, /propPanel\.innerHTML\s*=/, `${rel}: ★패널을 손으로 짠다`);
    assert.doesNotMatch(code, /class="prop-section-title"/, `${rel}: ★절 머리를 손으로 짠다`);
  }
  const frame = stripComments(readSrc(ROOT, 'js/props/_panel-frame.js'));
  assert.equal((frame.match(/propPanel\.innerHTML\s*=/g) || []).length, 1, '★틀 안 innerHTML 대입이 한 곳이 아니다');
});

test('N1 ★양성대조 — SECTION_ORDER 를 뒤집은 판이면 F1 의 기대가 깨진다', () => {
  const ANCHOR = "'kind', 'content', 'position', 'size', 'layout', 'padding', 'fill',\n  'stroke', 'appearance', 'typography', 'selection', 'effects', 'special', 'gif', 'template', 'export',";   // ★닻 바뀜(공용 S5 — special 을 template 앞으로)   // ★기대 바뀜(P-2 SECTION_ORDER v1 · 지디 승인)   // ★닻 바뀜 — selection(현빈 261123 섹션 보강)
  const src = readSrc(ROOT, 'js/props/_section-spec.js');
  assert.ok(src.includes(ANCHOR), '★변이 닻을 못 찾았다 — 이 양성대조는 «안 재고» 있다');
  const rev = ANCHOR.replace(/\n/, ' ').split(',').map((s) => s.trim()).filter(Boolean).reverse().join(', ') + ',';
  const r = orderedAsExpected(loadFrame({ specPatch: (s) => s.replace(ANCHOR, rev) }));
  assert.notDeepEqual(r.secs, ['kind', 'size', 'fill', 'special', 'special', 'template'], '★순서를 뒤집어도 같은 결과 — F1 이 순서를 안 잰다');
  assert.equal(r.secs[1], 'template', '[전제] 뒤집힌 판이 실제로 올라갔다(★기대 바뀜 공용 S5 — 뒤집으면 export → template 이 맨 앞 · Q2 — kind 는 순서와 상관없이 이름표 아래 띠라 늘 맨 앞)');
});

test('F12 소유 규칙 ownerOf/controlIdent — 컨트롤 식별 → 있어야 할 절', () => {
  const F = loadFrame();
  const cases = {
    'brg-color color': 'fill', 'mdl-bg-hex': 'fill', 'tb-border-color': 'stroke', 'stkStrokeColor': 'stroke',
    'frame-border-w': 'stroke', 'modal-radius': 'appearance', 'page-padx-number': 'padding', 'tb-pad-l': 'padding',
    'shadowBlur': 'effects', 'stk-glow-size': 'effects', 'tb-line-height': 'typography', 'letterSpacing': 'typography', 'font-picker': 'typography',
    'rotation-input': 'position', 'stk-x': 'position', 'asset-width': 'size', 'fr-height-number': 'size',
    'grd-colrule-w': 'stroke', 'grd-rowrule-inset': 'stroke',
    'brg-h-slider': null, 'gap-preset-btn h 20': null, 'gap-slider': null,
    /* U0b ⑦ 줄임 단어(블록 접두 뒤에서만): stk→stroke · sh→shadow */
    'stk-t-stk-c-color color': 'stroke', 'stk-t-stk-w': 'stroke', 'stk-t-sh-x': 'effects', 'stk-t-sh-y': 'effects',
    'stk-t-sh-num': 'effects', 'stk-t-sh-c-color color': 'effects',
    'stk-t-fill-color color': 'fill', 'stk-color color': 'fill', 'stk-x': 'position',   // ★함정: 첫 단어 stk(스티커 접두)는 stroke 가 아니다
    /* U0c ① 글 부위 단어 바로 뒤 size = 글자 크기 · 표 글자 크기는 id 줄기 · 그냥 블록 size-w/h 는 Size */
    'stb-title-size-slider': 'typography', 'stb-desc-size-number': 'content' /* ★기대 바뀜(C7 13320 · 13073 T1 둘째 크기 = Component Content · 6c7ecad10 · comp3 61db2ed03 표) · 옛 typography */, 'chb-typo-size-number': 'typography',
    'tbl-header-size-slider': 'special:Header' /* ★기대 바뀜(#217·#218 Header 절 · f8 EST-G1 · 지디 261220) · 옛 special:Column Colors(C7 13320 · 2dea6bdaa) · 그 앞 typography */, 'grb-pct-size-number': 'content' /* ★기대 바뀜(C7 13320 · c638f8012 · comp3 61db2ed03 표) · 옛 typography */, 'cpn-slot-size-slider': 'typography',
    'tbl-size-slider': 'typography', 'tbl-size-number': 'typography', 'stb-size-w': 'size', 'mck-size-h': 'size', 'tbl-sizer-w': null,   // 줄기 tbl-size 는 「tbl-size」·「tbl-size-」만 — tbl-sizer 는 아니다
    'stb-title-gap-size': 'size',   // title 바로 뒤가 size 가 아니다(인접 규칙)
    /* U0c ⑪ 공용 Typography 빌더(_typo-section)의 글자 크기 칸 — 접두만 다르고 typo-size 꼴 하나 ⇒ 같은 규칙(그리드 제외 없이) */
    'grd-typo-size-number': 'typography', 'grd-typo-size-slider': 'typography', 'mdl-typo-size-number': 'typography', 'qte-typo-size-slider': 'typography',
    'grd-size-number': 'size',   // 양성대조: typo 없는 grd-size 는 블록 크기
    /* 공용 빌더의 실제 접두(실측): txt · qt-typo · grd-typo · mdl-typo · chb-typo ⇒ 텍스트 패널은 txt-size-number · 점 지름은 <p>-dot-size(-num) */
    'txt-size-number': 'typography', 'qt-typo-size-number': 'typography', 'txt-dot-size': 'typography', 'chb-typo-dot-size-num': 'typography', 'txt-w-number': null,
    /* U0c ⑱ txt-size 는 id 줄기(「txt-size」·「txt-size-」만) — 비슷한 이름은 안 삼킨다 · 접두가 다른 *-txt-size 도 아니다 */
    'txt-size': 'typography', 'txt-sizer-w': null, 'txt-sizing-h': null, 'cmp-txt-size-w': 'size',
    /* U0c ⑤ export 단어 → Export 절 · 그냥 폭은 Size */
    /* U0c ⑥ bc(테두리 색) → Stroke — 색 칸의 짝(hex·alpha)도 같은 꼴 */
    'mdl-bc-color color': 'stroke', 'mdl-bc-hex color': 'stroke', 'mdl-bc-alpha color': 'stroke', 'bc-color color': 'fill',   // 첫 단어 bc 는 접두(바꾸지 않음)
    /* U0c ⑩ bdc(줌 테두리 색) → Stroke · shc(줌 효과 색) → Effects */
    'zm-bdc-color color': 'stroke', 'zm-bdc-hex color': 'stroke', 'zm-shc-color color': 'effects', 'zm-shc-alpha color': 'effects', 'zm-color color': 'fill',
    'sec-export-width': 'export', 'page-export-width': 'export', 'page-export-bg color': 'export', 'sec-width': 'size', 'mdl-width-number': 'size',
    /* U0c ② 선 = line + 색/두께 → Stroke(색짝 hex/alpha 포함) · line+height 는 그대로 Typography */
    'rdl-line-color color': 'stroke', 'rdl-line-hex color': 'stroke', 'rdl-line-alpha color': 'stroke', 'rdl-line-width': 'stroke',
    'tbl-line-color color': 'stroke', 'tbl-line-hex color': 'stroke', 'tb-line-height-number': 'typography', 'rdl-line-style': null,
  };
  assert.deepEqual(Object.fromEntries(Object.keys(cases).map((k) => [k, F.ownerOf(k)])), cases);
  /* 컨트롤 꼴 — readPanel 이 넘기는 {id,type,data,pairedColor}. ★class 는 넘겨도 안 쓴다. */
  const ctl = {
    'brg-color(type=color)': [{ id: 'brg-color', type: 'color' }, 'fill'],
    'brg-hex(색짝)': [{ id: 'brg-hex', type: 'text', pairedColor: true, cls: 'prop-color-hex' }, 'fill'],
    'brg-alpha(색짝)': [{ id: 'brg-alpha', type: 'text', pairedColor: true }, 'fill'],
    'iconify 프리셋 이름칸(.prop-color-hex 껍데기)': [{ id: 'icn-preset-newcat-input', type: 'text', cls: 'prop-color-hex' }, null],
    'iconify 저장 이름칸': [{ id: 'icn-preset-save-input', type: 'text', cls: 'prop-color-hex' }, null],
    '그리드 칸 사이 줄 색(type=color)': [{ id: 'grd-colrule-color', type: 'color' }, 'stroke'],
    '그리드 칸 사이 줄 hex(색짝)': [{ id: 'grd-rowrule-hex', type: 'text', pairedColor: true, cls: 'prop-color-hex' }, 'stroke'],
    'data 로 말하는 칸': [{ id: 'x1', type: 'number', data: [['prop', 'radius']] }, 'appearance'],
  };
  assert.deepEqual(Object.fromEntries(Object.entries(ctl).map(([k, [c]]) => [k, F.ownerOf(F.controlIdent(c))])),
    Object.fromEntries(Object.entries(ctl).map(([k, [, want]]) => [k, want])));
  /* ★양성대조 — class 를 단어로 쳤다면 iconify 이름칸은 fill 로 갔다(그래서 controlIdent 가 class 를 버린다) */
  assert.equal(F.ownerOf('icn-preset-newcat-input prop-color-hex'), 'fill', '[양성대조] class 단어가 들어가면 색으로 오판한다');
  for (const [, key] of F.OWNERSHIP) assert.ok(F.SECTION_ORDER.includes(key), `★표에 모르는 절 key: ${key}`);
  assert.deepEqual(Object.keys(F.OWNERSHIP_EXEMPT_SCOPES).sort(), ['grd-bbg-section', 'grd-cell-body', 'grd-cellall-body', 'grd-img-section', 'grd-line-body', 'grd-rule-body']);
  for (const [id, v] of Object.entries(F.OWNERSHIP_EXEMPT_SCOPES)) {
    assert.ok(v.sec === null || F.SECTION_ORDER.includes(v.sec), `${id}: 모르는 절 ${v.sec}`);
    assert.ok(typeof v.why === 'string' && v.why.length > 5, `${id}: 까닭이 없다`);
  }
  /* ★양성대조 — 줄임 단어를 첫 단어에도 걸었다면 스티커 채움 색이 stroke 로 갔다(그래서 i > 0 만) */
  assert.equal(F.ownerOf('stroke color color'), 'stroke', '[양성대조] stk 를 첫 단어에도 풀면 stk-color 가 stroke 로 간다');
  /* ★양성대조(U0c ①) — 인접 규칙이 없던 판이면 stb-title-size 는 Size 로 갔다: 같은 단어열에서 title 을 떼면 Size */
  assert.equal(F.ownerOf('stb-size-slider'), 'size', '[양성대조] 글 부위 단어가 없으면 Size');
  assert.equal(F.ownerOf('stb-title-x-size'), 'position', '[양성대조] 인접이 아니면 title>size 가 안 걸린다');
  /* ★양성대조(U0c ②) — line 없는 같은 색 칸은 Fill(규칙이 «line» 에 걸려 있다) */
  assert.equal(F.ownerOf('rdl-fill-color color'), 'fill');
});

test('F13 하위 접기 제외는 «그릇 안»만 — 같은 컨트롤이 그릇 밖이면 소유 위반', () => {
  const { loadSectionSpec, judgePanel } = _req('../dom/_panel-sections.js');
  const spec = loadSectionSpec();
  const c = (scope) => ({ id: 'grd-cell-bg-color', type: 'color', data: [], pairedColor: false, scope });
  const panel = (scope) => ({ hints: 0, secs: [
    { sec: null, isHeader: true, title: null, labels: [], controls: [] },
    { sec: 'size', isHeader: false, title: 'Size', labels: [], controls: [c(scope)] },
  ] });
  assert.deepEqual(judgePanel(panel('grd-cell-body'), spec), [], '★하위 접기 그릇 안인데 빨갛다');
  assert.deepEqual(judgePanel(panel(null), spec), ['소유 위반: grd-cell-bg-color 는 fill 절 속성인데 size 절에 있다'], '★그릇 밖인데 안 잡는다');
  /* U0c ⑭ 절에 묶인 그릇 — 제 절이면 판정 밖 · 엉뚱한 절이면 그 안 컨트롤도 판정 */
  const bbg = (sec) => ({ hints: 0, secs: [{ sec, isHeader: false, title: spec.SECTION_TITLE[sec], labels: [],
    controls: [{ id: 'grd-bbg-pad-number', type: 'number', data: [], scope: 'grd-bbg-section' }] }] });
  assert.deepEqual(judgePanel(bbg('fill'), spec), [], '★Fill 안 블럭 배경 그릇의 여백 칸이 빨갛다');
  assert.deepEqual(judgePanel(bbg('size'), spec), ['소유 위반: grd-bbg-pad-number 는 padding 절 속성인데 size 절에 있다'], '[양성대조] 그릇이 엉뚱한 절이면 판정');
  const all = (sec) => ({ hints: 0, secs: [{ sec, isHeader: false, title: spec.SECTION_TITLE[sec], labels: [],
    controls: [{ id: 'grd-cellall-bg-color', type: 'color', data: [], scope: 'grd-cellall-body' }] }] });
  assert.deepEqual(judgePanel(all('content'), spec), []);
  assert.deepEqual(judgePanel(all('stroke'), spec), ['소유 위반: grd-cellall-bg-color 는 fill 절 속성인데 stroke 절에 있다']);
  /* U0c ⑮ effects-registry 카드 목록(#<P>-fx-list) 안 칸 = Effects — 단어 하나짜리 fxsh/fxgl 를 규칙으로 읽으면 fill/position/size 로 샌다 */
  const FX = [['asset-fxsh-color', 'color'], ['asset-fxsh-color-hex', 'text', true], ['frm-fxsh-x-number', 'number'], ['frm-fxsh-y-slider', 'range'],
    ['grd-fxgl-color', 'color'], ['grd-fxgl-size-number', 'number'], ['txt-fxbl-amount', 'range'], ['txt-fxft-reset', 'button']];
  const fx = (sec, fxCard) => ({ hints: 0, secs: [{ sec, isHeader: false, title: spec.SECTION_TITLE[sec], labels: [],
    controls: FX.map(([id, type, paired]) => ({ id, type, data: [], pairedColor: !!paired, fxCard })) }] });
  assert.deepEqual(judgePanel(fx('effects', true), spec), [], '★Effects 안 효과 카드 칸이 빨갛다');
  assert.deepEqual(judgePanel(fx('fill', true), spec).length, FX.length, '[양성대조] 카드 목록이 엉뚱한 절(Fill)이면 칸마다 빨강 — 건너뛰기가 아니다');
  assert.deepEqual(judgePanel(fx('effects', false), spec), [
    '소유 위반: asset-fxsh-color 는 fill 절 속성인데 effects 절에 있다', '소유 위반: asset-fxsh-color-hex 는 fill 절 속성인데 effects 절에 있다',
    '소유 위반: frm-fxsh-x-number 는 position 절 속성인데 effects 절에 있다', '소유 위반: frm-fxsh-y-slider 는 position 절 속성인데 effects 절에 있다',
    '소유 위반: grd-fxgl-color 는 fill 절 속성인데 effects 절에 있다', '소유 위반: grd-fxgl-size-number 는 size 절 속성인데 effects 절에 있다',
  ], '[양성대조] 카드 표식이 없으면 규칙이 낱말 하나(fxsh/fxgl)를 못 읽어 샌다 — 그래서 그릇으로 가린다');
  /* U0c ② 그리드 「줄」(글줄)의 색 칸 — 규칙상 line+color = stroke 지만 #grd-line-body 그릇 안이면 판정 밖 · 그릇 밖이면 잡힌다 */
  const gl = (scope) => ({ hints: 0, secs: [{ sec: 'typography', isHeader: false, title: 'Typography', labels: [],
    controls: [{ id: 'grd-line-color', type: 'color', data: [], pairedColor: false, scope }] }] });
  assert.deepEqual(judgePanel(gl('grd-line-body'), spec), [], '★그리드 글줄 색이 그릇 안인데 stroke 로 잡혔다');
  assert.deepEqual(judgePanel(gl(null), spec), ['소유 위반: grd-line-color 는 stroke 절 속성인데 typography 절에 있다'], '[양성대조] 그릇 밖이면 잡는다');
  /* U0c ③ data-own 명시 덮어쓰기 — 건너뛰기가 아니라 «그 절이어야 한다» */
  const rad = (sec, own, data = []) => ({ hints: 0, secs: [{ sec, isHeader: false, title: spec.SECTION_TITLE[sec], labels: [],
    controls: [{ id: 'rdl-radius-slider', type: 'range', data, pairedColor: false, scope: null, own }] }] });
  assert.deepEqual(judgePanel(rad('layout', null), spec), ['소유 위반: rdl-radius-slider 는 appearance 절 속성인데 layout 절에 있다'], '[양성대조] 덮어쓰기 없으면 radius = appearance');
  assert.deepEqual(judgePanel(rad('layout', 'layout'), spec), [], '★조상 줄 data-own=layout 인데 빨갛다');
  assert.deepEqual(judgePanel(rad('layout', null, [['own', 'layout']]), spec), [], '★컨트롤 자신의 data-own=layout 인데 빨갛다');
  const two = { hints: 0, secs: [{ sec: 'layout', isHeader: false, title: 'Layout', labels: [], controls: [] },
    { sec: 'appearance', isHeader: false, title: 'Appearance', labels: [], controls: [{ id: 'rdl-radius-slider', type: 'range', data: [], own: 'layout' }] }] };
  assert.deepEqual(judgePanel(two, spec), ['소유 위반: rdl-radius-slider 는 layout 절 속성인데 appearance 절에 있다'], '★덮어쓰기가 판정을 건너뛰었다(여전히 재야 한다)');
  assert.deepEqual(judgePanel(rad('layout', 'lay-out'), spec), ['data-own 이 이 패널에 없는 절: rdl-radius-slider → lay-out'], '★오타 key 를 못 잡는다');
  assert.deepEqual(judgePanel(rad('layout', 'appearance'), spec), ['data-own 이 이 패널에 없는 절: rdl-radius-slider → appearance'], '★패널에 없는 정본 key 를 못 잡는다');
  /* U0c ⑦ 블록 고유 절 key — data-own="special:<제목>" (페이지 Grid 보기 도우미 · Buzz …) */
  const grid = (own, title = 'Grid') => ({ hints: 0, secs: [{ sec: 'special', isHeader: false, title, labels: [],
    controls: [{ id: 'page-grid-color', type: 'color', data: [], own }, { id: 'page-pad-hint-color', type: 'color', data: [], own }] }] });
  assert.deepEqual(judgePanel(grid('special:Grid'), spec), [], '★special 절 key 덮어쓰기가 안 먹는다');
  assert.deepEqual(judgePanel(grid(null), spec), ['소유 위반: page-grid-color 는 fill 절 속성인데 special:Grid 절에 있다',
    '소유 위반: page-pad-hint-color 는 padding 절 속성인데 special:Grid 절에 있다'], '[양성대조] 덮어쓰기 없으면 fill');
  assert.deepEqual(judgePanel(grid('special:Gird'), spec).length, 2, '★special 오타를 못 잡는다');
  /* U0c ④ 반복 항목 카드 — Content 안이면 판정 밖 · 같은 카드가 다른 절(Appearance)이면 판정 */
  const card = (sec, itemCard) => ({ hints: 0, secs: [{ sec, isHeader: false, title: spec.SECTION_TITLE[sec], labels: [],
    controls: [{ id: 'cmp-card-0-bg-color', type: 'color', data: [], pairedColor: false, scope: null, own: null, itemCard }] }] });
  assert.deepEqual(judgePanel(card('content', true), spec), [], '★Content 안 항목 카드인데 빨갛다');
  assert.deepEqual(judgePanel(card('appearance', true), spec), ['소유 위반: cmp-card-0-bg-color 는 fill 절 속성인데 appearance 절에 있다'], '[양성대조] Appearance 의 카드는 판정');
  assert.deepEqual(judgePanel(card('content', false), spec), ['소유 위반: cmp-card-0-bg-color 는 fill 절 속성인데 content 절에 있다'], '[양성대조] 카드 밖 Content 컨트롤은 판정');
  /* U0c ⑳ 보이는 컨트롤 0 인 절 = 빈 머리(렌더러 몫) — liveControls 를 안 실은 합성 판은 판정 밖 */
  const live = (n) => ({ hints: 0, secs: [{ sec: 'fill', isHeader: false, title: 'Fill', labels: [], controls: [], liveControls: n }] });
  assert.deepEqual(judgePanel(live(0), spec), ['빈 머리 절: fill — 보이는 컨트롤 0(렌더러가 그 절을 안 내야 한다)']);
  assert.deepEqual(judgePanel(live(1), spec), [], '[양성대조] 보이는 컨트롤 하나면 통과');
  /* U0b ⑦ 코인 금속색 — 색 칸 id 를 제외하면 그 짝(hex·alpha)도 빠진다 · 제외 밖 짝은 여전히 잡는다 */
  const coin = (id, pairId) => ({ id, type: pairId ? 'text' : 'color', data: [], pairedColor: !!pairId, pairId, scope: null });
  const special = (controls) => ({ hints: 0, secs: [{ sec: 'special', isHeader: false, title: 'Coin', labels: [], controls }] });
  assert.deepEqual(judgePanel(special([coin('stk-coin-face-color'), coin('stk-coin-face-hex', 'stk-coin-face-color'),
    coin('stk-coin-side-color'), coin('stk-coin-side-alpha', 'stk-coin-side-color')]), spec), [], '★코인 금속색(제외)이 빨갛다');
  assert.deepEqual(judgePanel(special([coin('stk-coin-rim-hex', 'stk-coin-rim-color')]), spec),
    ['소유 위반: stk-coin-rim-hex 는 fill 절 속성인데 special:Coin 절에 있다'], '[양성대조] 제외 밖 색짝은 잡는다');
});

test('F14 unwrapSection — 절 통째 → 몸 · 몸통만 → 그대로 · 제목줄 손잡이·id 를 돌려준다', () => {
  const F = loadFrame();
  const body = '\n      <div class="prop-row"><span class="prop-label">A</span></div>\n    ';
  assert.deepEqual({ ...F.unwrapSection(`\n    <div class="prop-section">\n      <div class="prop-section-title">Typography</div>${body}</div>`) },
    { id: undefined, head: '', body }, '★제목만 있는 절 통째에서 몸을 못 꺼냈다');
  const withRow = F.unwrapSection(`<div class="prop-section" id="txt-fx-section">
      <div class="prop-section-title-row">
        <div class="prop-section-title">Effects</div><select id="txt-fx-add"></select>
      </div>${body}</div>`);
  assert.deepEqual({ ...withRow }, { id: 'txt-fx-section', head: '<select id="txt-fx-add"></select>', body });
  for (const only of [body, '<div class="prop-row">x</div>', '', '<div class="prop-section" style="x">a</div>']) {
    assert.equal(F.unwrapSection(only).body, only, `★몸통만(또는 꼴 밖) 입력이 바뀌었다: ${only}`);
  }
  assert.equal(F.unwrapSection(undefined).body, '');
  /* ★양성대조 — 같은 판정을 «껍데기를 안 벗기는» 가짜(입력 그대로)에 걸면 거짓이 나와야 이 칸이 무엇을 잰다 */
  const strips = (fn) => fn(`<div class="prop-section"><div class="prop-section-title">T</div>${body}</div>`).body === body;
  assert.equal(strips(F.unwrapSection), true);
  assert.equal(strips((h) => ({ id: undefined, head: '', body: h })), false, '[양성대조] 가짜가 통과했다 — 판정이 안 잰다');
});

test('F15 ★txt-size 줄기 가드 — 텍스트 패널 소스에 «블록 크기»인 txt-size* id 가 없다(있으면 줄기가 삼킨다)', () => {
  const files = ['js/props/_typo-section.js', 'js/props/text-type-class.js']
    .concat(fs.readdirSync(path.join(ROOT, 'js/props')).filter((f) => /^prop-text.*\.js$/.test(f)).map((f) => `js/props/${f}`))
    .filter((rel) => fs.existsSync(path.join(ROOT, rel)));
  assert.ok(files.length >= 5, `[전제] 텍스트 패널 소스 ${files.length}개 — 글롭이 깨졌다`);
  const ids = new Set();
  for (const rel of files) for (const m of stripComments(readSrc(ROOT, rel)).matchAll(/['"`]txt-size[a-z0-9-]*['"`]|id="txt-size[a-z0-9-]*"/g)) ids.add(m[0].replace(/^id=|['"`]/g, ''));
  const notFont = [...ids].filter((x) => !/^txt-size(-number)?$/.test(x));
  assert.deepEqual(notFont, [], `★txt-size 줄기가 글자 크기 아닌 id 를 삼킨다: ${notFont}`);
  /* ★양성대조 — 같은 판정이 가짜 블록 크기 id 를 잡는다 */
  assert.deepEqual(['txt-size-w-number'].filter((x) => !/^txt-size(-number)?$/.test(x)), ['txt-size-w-number']);
});

/* ★기대 바뀜(패널 재설계 1차 · 표준 절 접기 없음) — 옛 F16 은 expandSection 이 접힌 저장 상태를 연다고 잠갔다.
 *   이제 표준 절은 늘 펼침이라 효과 추가 뒤 새 카드가 보이는지는 «Effects 몸에 hidden 이 없다»로 충분하다. */
test('F16 효과 추가 뒤 다시 그려도 Effects 몸이 보인다(hidden 없음)', () => {
  const F = loadFrame({ storage: memStorage({ 'gd-panel-collapsed': '["effects"]' }) });
  assert.match(F.buildPanelHTML({ sections: [F.sec('effects', 'x')] }), /id="psec-effects-body">x/);
});

/* Q2 Type 띠 · Q1 Layout 묶음(시안 v10 · 현빈 GO 261120). 양성대조: buildPanelHTML 의 묶음 갈래를 빼면 F18 빨강 */
test('F17 Type 띠 — kind 는 머리 없이 이름표 상자 안 .prop-section[data-sec=kind] · id·몸 id 그대로 · 머리 손잡이는 띠 끝', () => {
  const F = loadFrame();
  const html = F.buildPanelHTML({ header: '<div class="prop-block-label">H</div>', sections: [F.sec('kind', '<b id="k1">k</b>', { id: 'type-section', headTools: '<i id="t1"></i>' }), F.sec('fill', 'f')] });
  assert.match(html, /^\s*<div class="prop-section">\s*<div class="prop-block-label">H<\/div>\s*<div class="prop-section prop-kind-band" data-sec="kind" data-sec-state="kind" data-title="Type" id="type-section">\s*<div class="prop-sec-body" id="type-section-body"><b id="k1">k<\/b>\s*<\/div><div class="prop-kind-band-tools"><i id="t1"><\/i><\/div>/);
  assert.doesNotMatch(html, />Type<\/span>/, '★Type 머리가 남았다');
});

test('F18 Layout 묶음 — 머리 «Layout» 하나 · 몸 = 옛 절(.prop-section[data-sec] · id · 몸 id) · 작은 제목은 둘 이상일 때 Size 만(Padding = S1 걷음)', () => {
  const F = loadFrame();
  const three = F.buildPanelHTML({ sections: [F.sec('padding', 'P'), F.sec('size', 'S'), F.sec('layout', 'L'), F.sec('fill', 'f')] });
  assert.equal((three.match(/prop-sec-title-text">Layout</g) || []).length, 1);
  assert.doesNotMatch(three, /prop-sec-title-text">(?:Size|Padding)</, '★Size/Padding 이 머리로 남았다');
  assert.match(three, /<div class="prop-section prop-sec-group" data-sec-group="size layout padding" id="psec-size-group">[\s\S]*id="psec-size-head"[\s\S]*<div class="prop-section prop-sec-part" data-sec="size" data-sec-state="size" data-title="Size" id="psec-size">\s*<div class="prop-sec-sub-row"><span class="prop-field-label prop-sec-sub">Size<\/span><\/div>\s*<div class="prop-sec-body" id="psec-size-body">S[\s\S]*data-sec="layout" data-sec-state="layout" data-title="Layout" id="psec-layout">\s*<div class="prop-sec-body" id="psec-layout-body">L[\s\S]*data-sec="padding"[^>]*id="psec-padding">\s*<div class="prop-sec-body" id="psec-padding-body">P/);   // ★기대 바뀜(S1 · DESIGN-LABEL-WORDS-UNIFY-01 · 지디 261212): Padding 작은 제목 줄 걷음(라벨 혼자 줄) · Size 작은 제목 그대로
  assert.deepEqual(secsOf(three), ['size', 'layout', 'padding', 'fill'], '★겉이 key 를 가로챘다(겉은 data-sec 없음)');
  const one = F.buildPanelHTML({ sections: [F.sec('size', 'S')] });
  assert.match(one, /prop-sec-title-text">Layout<[\s\S]*id="psec-size">\s*<div class="prop-sec-body" id="psec-size-body">S/);
  assert.doesNotMatch(one, /prop-sec-sub/, '★하나뿐인데 작은 제목');
  const text = F.buildPanelHTML({ panel: 'text', sections: [F.sec('size', 'S'), F.sec('layout', 'L')] });
  assert.match(text, /data-sec-group="layout size" data-order="text"[\s\S]*id="psec-layout-head"[\s\S]*data-sec="layout"[\s\S]*data-sec="size"[\s\S]*>Size</, '★텍스트 순서(Layout → Size) · 머리 id = 첫 몸');
});

test('F15 Design / Component 탭 — Component 절 가름 · 0 블럭 = disabled + title · 몸통 글 0', () => {
  const F = loadFrame();
  assert.equal(typeof F.panelTabsHTML, 'function', 'panelTabsHTML 없음');
  assert.equal(typeof F.panelHasComp, 'function', 'panelHasComp 없음');
  assert.equal(F.COMP_NONE_WHY, 'This block has no Component settings');   // ★기대 바뀜(공용 P13 · typo #4)
  const S = (k, h, t) => F.sec(k, h, t ? { title: t } : {});
  assert.equal(F.panelHasComp([S('kind', 'k'), S('fill', 'f')]), true, 'kind = Component');
  assert.equal(F.panelHasComp([S('content', 'c')]), true, 'content = Component');
  assert.equal(F.panelHasComp([S('special', 'x', 'Grid')]), true, 'special:* = Component');
  assert.equal(F.panelHasComp([F.sec('special', 'l', { title: 'Layout Guide', tab: 'design' }), S('fill', 'f')]), false, 'Layout Guide = Design(12407)');   // ★기대 바뀜(N3 글로 찾기 · s0pos · 지디 최종): 절이 제 탭을 말함(tab:\'design\') · 제목 글 가름 걷음 · special GIF = 부르는 곳 0 이라 걷음
  assert.equal(F.panelHasComp([S('kind', '  '), S('position', 'p')]), false, '빈 절은 절 아님(틀이 안 그림)');
  assert.equal(F.panelHasComp([null, '', S('fill', 'f')]), false);
  /* ★GIF 줄 갈음(지디 «단언 지움 0»): 옛 «special 절 title GIF = Design» 단언 → «special GIF 절을 부르는 곳 0» 단언(근거 git grep 17cf3f7bf: js 안 title 'GIF' 절 0 · GIF 절 = 제 키 'gif'(_section-spec.js:75) · special 아님)
   *   누가 special GIF 절을 다시 만들면 = 탭 가름(tab:'design') 없이 Component 로 넘어가니 빨 */
  const titled = (re) => { const out = []; for (const d of ['js', 'js/props', 'js/blocks']) for (const f of fs.readdirSync(path.join(ROOT, d)).filter((x) => x.endsWith('.js')))
    if (re.test(fs.readFileSync(path.join(ROOT, d, f), 'utf8'))) out.push(`${d}/${f}`); return out; };
  assert.ok(titled(/title:\s*['"]Layout Guide['"]/).includes('js/props/prop-page.js'), '[양성대조] 같은 훑기가 Layout Guide 절(prop-page)은 찾는다');
  assert.deepEqual(titled(/title:\s*['"]GIF['"]/), [], '★절 title «GIF» 부르는 곳 0(GIF = 제 키 gif · special 아님)');
  /* ★N3(글로 찾기 · _panel-frame:182 · s0pos · 지디 최종) — 제목 글이 바뀌어도 Design 몫 그대로 = 탭은 절 인자가 말함 · 옛(제목 글 가름) = 빨 */
  const G = F.sec('special', 'x', { title: 'Renamed Guide', tab: 'design' });
  assert.equal(F.panelHasComp([G, S('fill', 'f')]), false, '★N3 제목 바뀐 Design 절 = Component 아님(tab:design)');
  assert.match(F.buildPanelHTML({ sections: [G, S('fill', 'f')] }), /data-sec="special"[^>]*data-sec-tab="design"|data-sec-tab="design"[^>]*data-sec="special"/, '★N3 틀이 data-sec-tab="design" 을 적음');
  const off = F.panelTabsHTML(false, 'design');
  assert.match(off, /role="tablist"/);
  assert.match(off, /data-rp-tab="design"[^>]*aria-selected="true"/);
  assert.match(off, /data-rp-tab="component"[^>]*disabled[^>]*aria-disabled="true"[^>]*title="This block has no Component settings"/);   // ★기대 바뀜(공용 P13 · typo #4)
  const on = F.panelTabsHTML(true, 'component');
  assert.match(on, /data-rp-tab="component"[^>]*aria-selected="true"/);
  assert.doesNotMatch(on, /disabled|title=/, 'Component 있는 블럭 = 막힘·title 0');
  const text = (h) => h.replace(/<[^>]*>/g, '|').split('|').map((x) => x.trim()).filter(Boolean);
  assert.deepEqual(text(off), ['Design', 'Component'], '탭 이름 말고 글 0(몸통 글 0)');
  for (const h of [off, on]) assert.doesNotMatch(h, /#[0-9a-fA-F]{3,8}\b|rgba?\(|[0-9]+(px|r?em)\b/, '마크업 색·px 리터럴 0');
});

test('F19 탭 줄 범위(409② · 0.9.14 = 범위 26 상태만 · 지디 · 현빈 12490/12414/12421) — 블럭 꼴로 가름 · 페이지 = page 표식 · 목록 한 곳', () => {
  const F = loadFrame();
  assert.equal(typeof F.compTabInScope, 'function');
  /* 가짜 블럭 — matches 는 가장 흔한 꼴(클래스 · [data-*] · :not([data-*]))만 읽는다 */
  const el = (cls, data = {}) => ({ matches: (q) => q.split(',').some((one) => { const m = /^\.([\w-]+)((?:\[[^\]]+\]|:not\(\[[^\]]+\]\))*)$/.exec(one.trim()); if (!m || m[1] !== cls) return false;
    return [...m[2].matchAll(/(:not\()?\[([\w-]+)(?:="([^"]*)")?\]\)?/g)].every(([, not, k, v]) => { const has = k in data && (v === undefined || data[k] === v); return not ? !has : has; }); }) });
  const IN = [el('text-block'), el('icon-text-block'), el('quote-block'), el('asset-block'), el('shape-block', { 'data-shape-type': 'polygon' }), el('frame-block'), el('joker-block'), el('vector-block'), el('section-block'), el('label-group-block'), el('sticker-block'), el('annotation-block'), el('zoom-block'), el('icon-circle-block'), el('icon-block'), el('mockup-block'), el('shape-block', { 'data-shape-type': 'rectangle' }), el('shape-block', { 'data-shape-type': 'ellipse' }), el('frame-block', { 'data-buzz': '1' }), el('frame-block', { 'data-banner-preset': 'frame_8' }), el('table-block'), el('infocard-block'), el('grid-block')];   // ★기대 바뀜(통합 줄 ① f1 켬 · ① QA·누락 0·8910 = 켬 꼴로 잼 · 지디 261209) — 버즈·배너 프레임 = 범위 안(옛: OUT) · ★기대 바뀜(현빈 13544 · c8b) — 09 · ⑤ f5 깃발(ULTRAPLAN-0914 S0-6 · F5) — 스티커·주석·줌 태그 묶음 = 탭 줄 범위 안(옛: OUT) · ★기대 바뀜(통합 줄 ③ f3 · MERGE-PLAN-3456 ㉡ 합집합) — 아이콘원·아이콘·목업 = 범위 안(양성대조) · ★기대 바뀜(통합 줄 ④ F4-a · f4 켬) — 22 사각·25 원 = 범위 안(옛: OUT)
  const OUT = [];   // ★기대 바뀜(② f2 merge · 지디 261209) — 옛 그리드도 IN → 범위 밖 블럭 0(① f1 · ⑥ f6 · 탑 261210)
  IN.forEach((b, i) => assert.equal(F.compTabInScope(b), true, '범위 안 ' + i));
  OUT.forEach((b, i) => assert.equal(F.compTabInScope(b), false, '범위 밖 ' + i));
  assert.equal(F.compTabInScope(null, true), true, '75 페이지 = page 표식');
  assert.equal(F.compTabInScope(null), false, '고른 것 없는 다른 패널(72 여러 개 고름 등) = 밖');
});

/* ★366 갈래 T(현빈 12581 · 지디 261206 · 8910 typography_v1.11 · 표준 절 순서): 범위 블럭 = position → layout → typography → fill → stroke → appearance → effects → template
 *   옵트인 — 범위(compTabInScope) 블럭이고 그 패널에 typography 절이 있을 때만 '+std' 순서 · 그 밖 = 옛 순서·옛 바이트 그대로 */
const T_SECS = (F) => [F.sec('template', 't'), F.sec('effects', 'e'), F.sec('typography', 'ty'), F.sec('appearance', 'a'), F.sec('stroke', 'st'), F.sec('fill', 'f'), F.sec('layout', 'l'), F.sec('position', 'p')];
test('T1 366 절 순서 — 「+std」 = typography 가 fill 바로 앞 · 다른 절 순서·예외 그대로', () => {
  const F = loadFrame();
  for (const p of ['', 'text', 'section', 'page']) {
    const base = [...F.sectionOrderFor(p)], std = [...F.sectionOrderFor(p ? p + '+std' : 'std')];
    assert.equal(std.indexOf('typography') + 1, std.indexOf('fill'), `★${p || '전역'}+std: typography 가 fill 바로 앞이 아니다`);
    assert.deepEqual(std.filter((k) => k !== 'typography'), base.filter((k) => k !== 'typography'), `★${p || '전역'}+std: typography 말고 다른 절 순서가 바뀌었다`);
  }
  assert.deepEqual(secsOf(F.buildPanelHTML({ panel: 'text+std', sections: T_SECS(F) })), ['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template'], '★표준 절 순서(8910) 아님');
  assert.match(F.buildPanelHTML({ panel: 'text+std', sections: T_SECS(F) }), /data-order="text\+std"/, '★순서 표식(data-order)이 게이트가 읽을 이름이 아니다');
  assert.deepEqual(secsOf(F.buildPanelHTML({ panel: 'text', sections: T_SECS(F) })), ['position', 'layout', 'fill', 'stroke', 'appearance', 'typography', 'effects', 'template'], '★옛 text 순서가 바뀌었다');
});
test('T2 366 옵트인 — renderPanel: 범위 + typography 절 = +std · 범위 밖·typography 없음 = 옛 바이트 그대로', () => {
  const F = loadFrame();
  const IN = { matches: (q) => q === '.text-block' }, OUT = { matches: () => false };
  const old = (panel, secs) => F.buildPanelHTML({ panel, sections: secs });
  assert.deepEqual(secsOf(F.renderPanel(IN, { panel: 'text', sections: T_SECS(F) }).innerHTML), ['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template'], '★범위 글 블럭이 표준 순서가 아니다');
  assert.equal(F.renderPanel(OUT, { panel: 'text', sections: T_SECS(F) }).innerHTML, old('text', T_SECS(F)), '★범위 밖 패널 바이트가 바뀌었다');
  const noTy = (G, lay = {}) => [G.sec('fill', 'f'), G.sec('layout', 'l', lay), G.sec('export', 'x')];
  /* ★기대 바뀜(열차 ba7c24565 merge · 366 L+P 공용 접기 — 범위 패널 Layout = 머리 끝 접기 'open'(renderPanel _withStdFolds)): 견줄 옛 바이트 = 같은 절에 L+P 접기만 얹은 꼴 · T 가 typography 없는 패널에 손 안 댐 뜻은 그대로 */
  assert.equal(F.renderPanel(IN, { panel: 'section', sections: noTy(F) }).innerHTML.replace(/<div class="prop-panel-tabs[\s\S]*$/, ''), old('section', noTy(F, { fold: 'open' })), '★typography 없는 범위 패널 바이트가 바뀌었다');
});

/* S0 옵션(대성 ① T2) — blockTemplateSection(block, sections, opts) · force 는 고르개·이미 있는 template 검사를 건너뛰고 · bodyOnly 는 sec 없이 단추+폼만 */
test('S0 blockTemplateSection — 기본 부름 그대로 · force · bodyOnly 폼 id', () => {
  const F = loadFrame({ win: { SECTION_BLOCK_TYPE_SEL: '.blk' } });
  const hit = { matches: (s) => s === '.blk' }, miss = { matches: () => false };
  const html = (x) => F.buildPanelHTML({ sections: [x] });
  // 기본 부름 = 옛 꼴: 맞는 블럭만 절 · 안 맞으면 null · template 절이 이미 있으면 null · 빈 opts 와 같은 바이트
  const def = html(F.blockTemplateSection(hit));
  assert.ok(def.includes('id="blk-tpl-section"') && def.includes('data-sec="template"'));
  assert.equal(html(F.blockTemplateSection(hit, [], {})), def);
  assert.equal(F.blockTemplateSection(miss), null);
  assert.equal(F.blockTemplateSection(hit, [F.sec('template', 't')]), null);
  // force — 안 맞는 블럭 · template 절 있어도 절을 낸다(기본 맞는 판과 같은 바이트)
  assert.equal(html(F.blockTemplateSection(miss, [F.sec('template', 't')], { force: true })), def);
  // bodyOnly — 절 껍데기 없이 wireBlockTemplate 이 찾는 id 전부
  const body = F.blockTemplateSection(miss, [], { force: true, bodyOnly: true });
  assert.ok(!body.includes('blk-tpl-section') && !body.includes('data-sec='));
  for (const id of ['blk-tpl-toggle', 'blk-tpl-form', 'blk-tpl-name', 'blk-tpl-folder', 'blk-tpl-folder-new', 'blk-tpl-tags', 'blk-tpl-save']) {
    assert.ok(body.includes(`id="${id}"`), id);
    assert.ok(def.includes(`id="${id}"`), id);
  }
  // 양성대조 — window 없는 판은 기본 부름이 null(고르개 검사가 실제로 돈다)
  assert.equal(loadFrame().blockTemplateSection(hit), null);
});
