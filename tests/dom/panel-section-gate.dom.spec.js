/* panel-section-gate — 우측 패널 «절»이 정본(js/props/_section-spec.js)과 같은가. (right-panel-unify U0 · §6-1)
 * 분모 = _block-roster-294 rosterOf()(js/editor.js SECTION_BLOCK_TYPE_SEL 파생) ＋ 수동 6(page·section·frame·row·multisel·annotation-block — 로스터 밖).
 * 판정(_panel-sections.js judgePanel): ★소유(_section-spec.js OWNERSHIP — 컨트롤 id·class·data-* → 있어야 할 절) · SECTION_ORDER 부분열 · 중복 0 · 제목 == SECTION_TITLE(special 은 영어 Title Case 1~2단어 규칙) ·
 *   머리 없는 절은 맨 앞 header 만 · 라벨이 절 제목을 되풀이 0 · prop-hint ≤ 2 · data-sec 절 ≥ 1.
 * ★미이관은 UNMIGRATED 한 명단에만 둔다(test.skip) — 단위(U1~U5)가 자기 블록을 옮기면 그 줄을 지운다. U6 에서 0.
 *   명단에도 없고 이관도 안 된 «새 블록»은 판정에 들어가 빨강이 된다(조용히 빠지지 않는다).
 * 양성대조(내장 G2): 실제로 잰 브릿지 패널을 «뒤집은 SECTION_ORDER»·«틀린 제목 표»로 재면 위반이 나와야 한다.
 * 순서 예외(G2b): 정본 순서 = sectionOrderFor(패널의 data-order) — 섹션 패널만 Fill 앞(현빈 261118 D5 ①) · 전역 순서로 재면 빨강.
 *   바깥 양성대조: prop-bridge.js 의 sec('fill' …) 을 sec('effects' …) 로 바꾸면 G1 빨강(소유 위반 — brg-color 는 fill 절 속성).
 *   ⚠️순서 위반은 이관 블록에선 «날 수 없다»(renderPanel 이 정렬한다) — 그래서 소유가 이 게이트의 본 칼날이다. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { addKind } = require('./_block-roster-294.js');
const { loadSectionSpec, readPanel, judgePanel, resolveRoster, ENTRY_ALIAS } = require('./_panel-sections.js');

/* ★미이관 명단 — U1 그리드 · U2 텍스트 · U3 컨테이너 · U4 미디어/도형 · U5 조합/스티커. U0 이관 = gap-block · bridge-block. */
const UNMIGRATED = [
];
/* 수동 5 — 로스터 밖 패널의 입구. null = 아직 입구를 안 적었다(그 단위가 UNMIGRATED 에서 뺄 때 채운다 — 비어 있으면 빨강). */
const MANUAL = {
  page: () => { window.deselectAll?.(); window.showPageProperties(); },
  section: () => { window.deselectAll?.(); window.selectSection(window.__secEl()); },
  /* U3 — 섹션 직속 새 프레임 · 칸 둘 row · 글 둘 흐름 멀티선택(정렬·분배·글자 크기) */
  frame: () => { window.deselectAll?.(); const s = window.__secEl(); window.selectSection(s); window.addFrameBlock(); window.showFrameProperties([...s.querySelectorAll('.frame-block:not([data-text-frame])')].pop()); },
  row: () => { window.deselectAll?.(); const r = document.createElement('div'); r.className = 'row'; r.dataset.layout = 'flex'; r.innerHTML = '<div class="col" data-flex="1"></div><div class="col" data-flex="1"></div>'; window.__secEl().querySelector('.section-inner').appendChild(r); window.showRowProperties(r); },
  multisel: () => { window.deselectAll?.(); const s = window.__secEl(); for (let i = 0; i < 2; i++) { window.selectSection(s); window.addTextBlock('body'); } const t = [...s.querySelectorAll('.text-block')].slice(-2); window.deselectAll?.(); t.forEach((b) => b.classList.add('selected')); window.showFlowMultiSelPanel(); },
  /* annotation-block 은 SECTION_BLOCK_TYPE_SEL 밖이라 로스터가 못 센다 — 펜 도구 대신 공용 생성기(makeAnnotationBlock)로 넣고 패널을 연다(annot-point-angle-leak 꼴) */
  'annotation-block': () => { const a = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'GATE' }); window.__secEl().appendChild(a); window.deselectAll?.(); window.showAnnotationProperties(a); },
};
for (const k of UNMIGRATED) test.skip(`${k} — 미이관(UNMIGRATED)`, () => {});

const SPEC = loadSectionSpec();

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); window.__secEl = () => sec; window.clearHistory?.(); });
  return errs;
}
/** 블록을 넣고 그 패널을 연다(정본 디스패치 = selectBlock). */
async function openKind(page, kind) {
  const r = await addKind(page, kind);
  if (r.err) return r;
  await page.evaluate((id) => window.selectBlock(id), r.id);
  await expect(page.locator('#panel-right .panel-body .prop-section').first()).toBeAttached();
  return r;
}

test('G0 [전제] 명단이 낡지 않았다 — UNMIGRATED 의 이름은 전부 로스터나 수동 입구에 있다 · 수동 입구는 패널을 연다', async ({ page }) => {
  await scene(page);
  const roster = await resolveRoster(page);
  const known = new Set([...roster.map((k) => k.cls), ...Object.keys(MANUAL)]);
  expect(UNMIGRATED.filter((k) => !known.has(k)), '★로스터에 없는 이름이 명단에 남았다').toEqual([]);
  expect(new Set(UNMIGRATED).size, '★명단 중복').toBe(UNMIGRATED.length);
  /* ★수동 입구가 «실제로» 패널을 연다(미이관이어도 — 이관 단위가 명단에서 빼는 날 바로 잴 수 있게) */
  for (const [name, open] of Object.entries(MANUAL)) {
    if (!open) continue;
    await page.evaluate(() => { document.querySelector('#panel-right .panel-body').innerHTML = ''; });
    await page.evaluate(open);
    expect(await page.locator('#panel-right .panel-body .prop-section').count(), `★수동 입구 ${name} 가 패널을 안 연다`).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.querySelectorAll('.annotation-block').length), '[전제] annotation 입구가 블록을 넣었다').toBeGreaterThan(0);
  /* ★모든 로스터 블록이 «실제» 넣기 함수로 풀린다(별칭 오타·사라진 입구 = 빨강) · 별칭 표가 낡지 않았다 */
  expect(roster.filter((k) => !k.entryOk).map((k) => `${k.cls} → ${k.entry}`), '★입구가 안 풀린다').toEqual([]);
  expect(Object.keys(ENTRY_ALIAS).filter((c) => !roster.some((k) => k.cls === c)), '★별칭 표에 로스터 밖 이름').toEqual([]);
  expect(roster.find((k) => k.cls === 'icon-block')?.entry, '[전제] icon-block = addIconifyBlock').toBe('addIconifyBlock');
  /* ★양성대조 — 별칭 오타는 같은 판정으로 거짓이 된다 */
  expect(await page.evaluate(() => typeof window.addIconifyBlok), '[양성대조] 오타 이름은 함수가 아니다').toBe('undefined');
});

/* ★기대 바뀜(지디 판 · 미카사 가름 · 결과 G37A 5f559020 본 뒤) — 옛 «절 소유표»(_section-spec OWNERSHIP) 잣대 중 «표준(카탈로그) 절 꼴» 인 것만 G1 에서 걷음:
 *   ⑴ 패딩 칸 = size 절(표준 Size 절이 Padding 을 품음 · 28 ss-padx/pady · 38 mdl-padx/pady · asset/icon-circle 등)
 *   ⑵ 크기(Dimensions)·패딩 칸 = layout 절(표준 섹션·블럭 패널은 Dimensions·여백이 Layout 절 안 · SECTION_SEC.layout)
 *   (⑶ special 뒤 position = 걷음 아님 · 아래 탭마다 차례로 · 지디 판)
 *   걷은 줄은 [measure] 로 늘 찍음 · 나머지 꼴(data-own·Card·Bubble·layoutguide 등)은 그대로 잼(남 몫) · G2·G4 판정기 양성대조 손 0 */
/* ★좁힘(지디 판 · 23cdb7af0e 넓힘 꼴 바로잡음): 걷음은 «카탈로그 대조를 본 블럭 명단» 안에서만 — 지금 = 미카사(프레임 리드) 본 28 frame · 38 modal · 47 banner02 · 68 zoom · section.
 *   남 블럭 줄은 같은 꼴이어도 그대로 빨(그 리드 봄 오면 명단에 덧) */
/* 늘(켬·끔) 걷는 명단 = 빈 채(지디 판 · 근거가 켬 카탈로그 꼴뿐 → 다 켬 명단으로 옮김 · 끔 판에서 빨 나면 옛 바탕 흠 = 따로 가름) */
const CATALOG_FORM_BLOCKS = [];
/* ★켬 판(FAMILY 다 true)에서만 걷는 명단(지디 판 · OWNERSHIP_EXEMPT 에 id 넣지 않음 = 끔 판정은 그대로):
 *   page(75 · 대성 가름: page-padx/pady = layout@main indiv-pad · page-padx-asset only 75 · 다리 misc.js:28) ·
 *   divider-block(33 · f3 가름 g1-42-leads 4cb5cba9: indiv-pad 가 section-layout@main · 다리 shape.js:77) ·
 *   laurel-block(44 · f3 가름: lrl-all-height-num layout@main only 44 · 다리 shape.js:87) */
const CATALOG_FORM_BLOCKS_ON = [
  /* 옮김(앞 늘 명단 · 미카사·f8 가름) */ 'frame', 'modal-block', 'banner02-block', 'zoom-block', 'section', 'graph-block', 'grid-block', 'radial-block',
  'page', 'divider-block', 'laurel-block',
  /* 탑-b 가름 g1-42-card-tb 87179429(31·35·36·43 · indiv-pad 등 section-layout@main · 다리 card.js:113·130·144·168) */ 'comparison-block', 'step-block', 'chat-block', 'canvas-block',
  /* f7 가름(annot-label-pad-num = section-layout@main indiv-pad · apply.js:216-226 절 합침) */ 'annotation-block',
  /* 태양 가름(section-layout@main dimensions·indiv-pad·lg-all-height-number) */ 'label-group-block', 'icon-text-block', 'quote-block',
  /* f4 가름(카탈로그 00836f5d8 sections.js · exclude-padding·pad-x = section-layout@main · 지디 «오면 다음 커밋») */ 'asset-block', 'icon-circle-block'];
/* 절 머리 접기 단추(fold-for · end-slot fold) = 그 절 머리 제 단추 · OWNERSHIP 낱말(fold-title 글)로 오판 → 켬 판만 소유 판정에서 뺌(그 단추만 · f7 가름 · 지디 판 · OWNERSHIP_EXEMPT 손 0) */
const FOLD_BTN = /^소유 위반: part end-slot fold-for \S+ fold-title .+ 는 \S+ 절 속성인데 .+ 절에 있다$/;
/* 걷는 잣대 한 곳(G1·G2b 같이 부름 · 지디 판 «베끼지 말 것») — name = 판정 줄 앞머리(블럭·수동 입구 이름) · body = 그 뒤 글 */
const allOnOf = (page) => page.evaluate(() => { const v = Object.values(window.dstdApply?.FAMILY || {}); return v.length > 0 && v.every((x) => x === true); });
const formBlocks = (allOn) => (allOn ? [...CATALOG_FORM_BLOCKS, ...CATALOG_FORM_BLOCKS_ON] : CATALOG_FORM_BLOCKS);
/* 켬 page 만(대성 r773 가름 · 지디 판): 켬이 special «Layout Guide» 절을 카탈로그 key layoutguide 로 이름 바꿈(_section-spec 에 그 key 없음) →
 *   ⓐ layoutguide 절을 special:Layout Guide 자리로 봄(차례·제목 그대로 잼) ⓑ 그러면 data-own «special:Layout Guide» = 그 절(소유 그대로 잼 · 다른 절로 새면 빨) */
const pageView = (panel, name, allOn) => (allOn && name === 'page'
  ? { ...panel, secs: panel.secs.map((x) => (x.sec === 'layoutguide' ? { ...x, sec: 'special', title: 'Layout Guide' } : x)) } : panel);
/* 켬 판만 블럭별 카탈로그 꼴 줄(리드 가름 · 지디 판 · ③ 0):
 *   graph = data-own «special:Graph»(카탈로그 component-32 에 그 절 없음 · 라벨 색 = fill · f8)
 *   step·infocard·chat = data-own 옛 special:* 인데 칸이 selection 절(카탈로그 section-selection · 탑-b g1-56-tb.md af957ba3)
 *   speech-bubble = 색 셋 bg → fill(카탈로그 fill color-bg) · 크기 넷 → Layout 끝(지디 261225 · text.js:64 · 대성 r775) */
/* data-own 줄은 지금 걷는 칸 id 머리만(미카사 권 · 지디 판 · 새 흠 가림 막기) */
const SEL_OWN = /^소유 위반: \S+ 는 special:.+ 절 속성인데 selection 절에 있다$/;
const ownTo = (head) => new RegExp(`^data-own 이 이 패널에 없는 절: ${head}\\S* → special:.+$`);
const ON_RULES = {
  'graph-block': [/^data-own 이 이 패널에 없는 절: \S+ → special:Graph$/, /^소유 위반: \S+ 는 special:Graph 절 속성인데 \S+ 절에 있다$/],
  'step-block': [ownTo('stb-(num|title|desc)-color-'), SEL_OWN], 'infocard-block': [ownTo('ifc-(accent|text|sub)-'), SEL_OWN], 'chat-block': [ownTo('chb-color-(left|right)-'), SEL_OWN],
  'speech-bubble-block': [/^소유 위반: bubble-bg-(color|hex|alpha) 는 \S+ 절 속성인데 \S+ 절에 있다$/, /^소유 위반: bubble-(w-number|h-number|size-mode|ratio) 는 \S+ 절 속성인데 \S+ 절에 있다$/],
};
const waived = (name, body, allOn) => (formBlocks(allOn).includes(name) && CATALOG_FORM.some((r) => r.test(body))) || (allOn && FOLD_BTN.test(body))
  || (allOn && (ON_RULES[name] || []).some((r) => r.test(body)));
const CATALOG_FORM = [/^소유 위반: \S+ 는 padding 절 속성인데 (size|layout) 절에 있다$/, /^소유 위반: \S+ 는 size 절 속성인데 layout 절에 있다$/];
/* ⑶ «special 뒤 position» = 걷음에서 뺌(지디 판 · f8: 카탈로그 order 는 position 맨 앞 · 이 줄은 Component·Design 두 탭을 한 DOM 차례로 잰 탓).
 *   대신 탭마다 따로 잼(탭 = 앱 COMP_SEC 식 · data-sec-tab 은 예외 절에만 붙음): Design 절 차례에서 position 이 맨 앞 · Component = kind → content → special 부분열 · 둘이 다른 탭 —
 *   이 셋이 서면 그 줄만 걷음(켬 판만 · 블럭 가리지 않음 · 지디 판: 순서 줄은 탭 잣대가 맡음 · 명단 아님) · 안 서면·끔 판 = 빨로 남김 · [measure] 에 탭 차례 찍음 */
const TAB_ORDER_LINE = '순서 위반: special 뒤에 position';
/* 켬 판 · 탭 잣대가 문서 차례(byDoc)로 ok 일 때만 걷음(지디 판 · 결과 CG6A/B 본 뒤): 앱 kind 절 = special:Type · 30 Header 가 content 앞 = 카탈로그 차례 */
const CONTENT_LINE = '순서 위반: special 뒤에 content';
const tabWaive = async (page, name, bad) => {
  if (!bad.includes(TAB_ORDER_LINE) && !bad.includes(CONTENT_LINE)) return bad;
  const t = await tabSplit(page); console.log(`[measure] G1 탭 차례 ${name} ${JSON.stringify(t)}`);
  return bad.filter((b) => !((b === TAB_ORDER_LINE && t.ok) || (b === CONTENT_LINE && t.ok && t.byDoc)));
};
const tabSplit = (page) => page.evaluate(async () => {
  /* 탭 = 앱이 가르는 식 글자째(js/dstd/apply.js:237 COMP_SEC · line-host.js:665 같음 · 지디 판 · 결과 본 뒤 바로잡음): 이 식에 맞으면 Component · 나머지 Design */
  const COMP_SEC = '.prop-section:is([data-sec-state="content"],[data-sec-state="kind"],[data-sec-state^="special:"]):not([data-sec-tab="design"])';
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((e) => ({ sec: e.dataset.sec, tab: e.matches(COMP_SEC) ? 'component' : 'design' }));
  const by = (t) => secs.filter((x) => x.tab === t).map((x) => x.sec);
  const design = by('design'), comp = by('component'), tabOf = (k) => secs.find((x) => x.sec === k)?.tab ?? null;
  /* Component 안 차례 = 그 블럭 카탈로그 component 문서 줄 차례(f8·대성 r774 · 지디 판): 절마다 제 첫 줄(data-rid)의 문서 자리로 맞댐 ·
   *   state 이름(kind·special:Type)은 안 봄 = 29·30 첫 절 풀림 · 진짜 뒤바뀜은 빨 · 문서 못 찾으면 옛 고정 kind→content→special */
  const S = (await import(new URL('js/dstd/sections.js', location.href).href)).default;
  const compEls = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((e) => e.matches(COMP_SEC));
  const docId = compEls.map((e) => e.dataset.stdDoc).find((d) => d && /component-/.test(d));
  const rows = docId && S[docId]?.rows;
  let ci = null, docRank = null, noRank = [];
  if (rows) { docRank = compEls.map((e) => { const r = [...e.querySelectorAll('[data-rid]')].map((x) => rows.findIndex((w) => w.rid === x.dataset.rid)).filter((i) => i >= 0); return r.length ? Math.min(...r) : -1; });
    noRank = compEls.filter((e, i) => docRank[i] < 0).map((e) => e.dataset.secState || e.dataset.sec);
    /* [전제] 문서 자리 잡힌 절 ≥ 2 일 때만 문서 잣대(다 -1 = 빈 배열 = 헛초 막기 · 지디 판) · 아니면 옛 잣대로 떨어뜨림 */
    if (docRank.filter((i) => i >= 0).length >= 2) ci = docRank.filter((i) => i >= 0); }
  const byDoc = !!ci;
  if (!ci) ci = ['kind', 'content', 'special'].map((k) => comp.indexOf(k)).filter((i) => i >= 0);
  const ok = !!tabOf('position') && !!tabOf('special') && tabOf('position') !== tabOf('special') && design[0] === 'position' && ci.every((v, i) => i === 0 || ci[i - 1] < v);
  return { ok, designFirst: design[0] ?? null, design, comp, docId: docId || null, docRank, byDoc, noRank }; });
test('G1 이관된 블록 패널 — 절 순서·제목·중복·머리·라벨·힌트가 정본과 같다', async ({ page }) => {
  const errs = await scene(page);
  const roster = await resolveRoster(page);
  const allOn = await allOnOf(page);
  const judged = []; const fails = [];
  for (const kind of roster.filter((k) => !UNMIGRATED.includes(k.cls))) {
    if (!kind.entryOk) { fails.push(`${kind.cls}: 입구 없음(${kind.entry})`); continue; }
    const r = await openKind(page, kind);
    if (r.err) { fails.push(`${kind.cls}: ${r.err}`); continue; }
    let bad = judgePanel(pageView(await readPanel(page), kind.cls, allOn), SPEC);
    if (allOn) bad = await tabWaive(page, kind.cls, bad);
    judged.push(kind.cls); for (const b of bad) fails.push(`${kind.cls}: ${b}`);
  }
  for (const [name, open] of Object.entries(MANUAL)) {
    if (UNMIGRATED.includes(name)) continue;
    if (!open) { fails.push(`${name}: 수동 입구가 비었다 — MANUAL 에 채워라`); continue; }
    await page.evaluate(open); judged.push(name);
    let bad = judgePanel(pageView(await readPanel(page), name, allOn), SPEC);
    if (allOn) bad = await tabWaive(page, name, bad);
    for (const b of bad) fails.push(`${name}: ${b}`);
  }
  expect(judged, '[전제] 파일럿 둘은 판정에 들어갔다').toEqual(expect.arrayContaining(['gap-block', 'bridge-block']));
  const blocks = formBlocks(allOn);
  console.log(`[measure] G1 켬 전부 ${allOn} · 걷음 명단 ${JSON.stringify(blocks)}`);
  /* 끔 판 = 옛 단언 그대로(걷음 0 · 탭 잣대 0) · 앞 늘 명단이던 여덟 블럭 줄이 끔에서도 나는지 찍음(지디 판 · 나면 옛 바탕 흠 = 따로 가름) */
  if (!allOn) { const EIGHT = ['frame', 'modal-block', 'banner02-block', 'zoom-block', 'section', 'graph-block', 'grid-block', 'radial-block'];
    console.log(`[measure] G1 끔 판 여덟 블럭 줄 ${JSON.stringify(fails.filter((f) => EIGHT.includes(f.split(': ')[0])))}`); }
  const form = fails.filter((f) => waived(f.split(': ')[0], f.replace(/^[^:]+: /, ''), allOn));
  console.log(`[measure] G1 카탈로그 절 꼴로 걷음 ${form.length}: ${JSON.stringify(form)}`);
  expect(fails.filter((f) => !form.includes(f))).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 ★내장 양성대조 — 뒤집은 순서·틀린 제목 표로 재면 판정이 빨강', async ({ page }) => {
  await scene(page);
  const r = await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  expect(r.err, '[전제] 브릿지를 넣었다').toBeUndefined();
  const panel = await readPanel(page);
  /* ★기대 바뀜(RP-PRD-PREEXIST-FAIL-01 · 261121) — ⑴ '__group' = 읽개(readPanel)가 Layout 묶음 머리에 붙이는 표식(750b9fae6 · 판정기도 절에서 뺀다) ⇒ 여기서도 뺀다
     ⑵ 블록 «Template» 절(c5686f5a7 · Q37 · 현빈 GO 261120)이 모든 블럭 패널 끝에 붙는다 */
  expect(panel.secs.filter((s) => s.sec && s.sec !== '__group').map((s) => s.sec), '[전제] 브릿지 = Position·Size·Fill·Appearance·Tail·Template').toEqual(['position', 'size', 'fill', 'appearance', 'special', 'template']);   // ★기대 바뀜(S5 · 정본 v1.1 꼬리 = effects→special→template→export · 블럭 고유 절이 Templates 앞 · QA g1#18 · 지디 판정서 11-29) · ★기대 바뀜(dev 표준 A4 Appearance + 234 IAL Position 절 · dev-af merge)
  expect(judgePanel(panel, SPEC), '[전제] 정본으론 통과').toEqual([]);
  expect(judgePanel(panel, SPEC, [...SPEC.SECTION_ORDER].reverse()).join(' | '), '★뒤집은 순서를 못 잡는다').toContain('순서 위반');
  const wrongTitles = { ...SPEC, SECTION_TITLE: { ...SPEC.SECTION_TITLE, size: 'Dimensions' } };
  expect(judgePanel(panel, wrongTitles).join(' | '), '★틀린 제목을 못 잡는다').toContain('제목 불일치');
  const dup = { ...panel, secs: [...panel.secs, panel.secs.find((s) => s.sec === 'size')] };
  expect(judgePanel(dup, SPEC).join(' | '), '★중복을 못 잡는다').toContain('중복 절');
  // ★소유 — 진짜 DOM 에서 색 필드 절을 stroke 로 바꾼 가짜 렌더(순서·제목은 정본 그대로 맞춰 «소유»만 틀리게)
  // ★기대 바뀜(P-2 v1) — 옛 가짜 = effects 였으나 v1 에선 effects 가 appearance 뒤라 «순서 위반»도 났다 ⇒ fill 자리에서 순서가 맞는 stroke(Fill → Stroke → Appearance)
  await page.evaluate(() => { const s = document.getElementById('psec-fill'); s.dataset.sec = 'stroke'; s.querySelector(':scope > .prop-sec-head .prop-sec-title-text').textContent = 'Stroke'; });
  const moved = await readPanel(page);
  expect(moved.secs.find((s) => s.sec === 'stroke')?.controls.length, '[전제] 색 컨트롤이 stroke 절로 갔다').toBeGreaterThan(0);
  const v = judgePanel(moved, SPEC);
  expect(v.join(' | '), '★색 필드가 stroke 절에 있는데 못 잡는다').toContain('소유 위반: brg-color');
  expect(v.filter((x) => !x.startsWith('소유 위반')), '[전제] 소유 «만» 틀린 가짜다').toEqual([]);
});

test('G2b ★순서 예외 — 섹션 패널 = Layout 묶음 안 Alignment(layout)가 Size 위 · Fill 은 전역 자리(현빈 261123 «섹션도 예외없이 layout 다음 fill» · D5 걷음) · 다른 패널은 전역 순서', async ({ page }) => {
  await scene(page);
  await page.evaluate(MANUAL.section);
  await page.waitForFunction(() => !!document.getElementById('sec-height-value') && !!document.querySelector('#panel-right .panel-body .prop-section[data-sec="fill"]'));
  const panel = await readPanel(page);
  /* ★기대 바뀜(RP-PRD-PREEXIST-FAIL-01 · 261121) — 판정기(_panel-sections judgePanel)와 같은 규칙으로 순서를 본다: kind(Type 띠 · Q1·Q2 현빈 GO 261120)는 늘 이름표 아래 맨 앞이라 순서 밖 ·
     '__group' 은 Layout 묶음 머리 표식(절 아님). Fill 이 «절 중» 첫째인 D5 ① 은 그대로 잰다. */
  const keys = panel.secs.filter((s) => s.sec && s.sec !== '__group' && s.sec !== 'kind').map((s) => s.sec);
  expect(panel.order, '[전제] 섹션 패널 = 예외 이름 section').toBe('section');
  expect(keys, '★순서 = 예외표 몫의 부분열').toEqual(SPEC.sectionOrderFor('section').filter((k) => keys.includes(k)));
  /* ★기대 바뀜(현빈 261123 «섹션도 예외없이 일단 layout 다음 fill» — 11-18 D5 «Fill 첫 절» 걷음) · 남은 섹션 예외 = before(layout → size) */
  /* ★기대 바뀜(지디 판 · 미카사 가름 · 결과 G37A 본 뒤): 표준 섹션 패널 = Dimensions 가 layout 절 안(SECTION_SEC.layout) → size 절 없음(keys -1).
   *   잣대 = 크기 칸(#sec-height-value)이 layout 절 안 · size 절이 있으면 layout 뒤(옛 뜻 «Alignment 가 Size 위» 그대로) */
  expect(await page.evaluate(() => document.getElementById('sec-height-value')?.closest('.prop-section[data-sec]')?.dataset.sec ?? null), '★섹션 크기 칸 = layout 절 안(카탈로그 절 꼴)').toBe('layout');
  if (keys.includes('size')) expect(keys.indexOf('layout'), '★Alignment(layout)이 Size 앞').toBeLessThan(keys.indexOf('size'));
  /* 켬 판 = padding 절 없음(-1 < x 늘 참 = 헛 단언) → layout < fill(둘 다 ≥ 0 전제)로 갈음 · 끔 판 옛 단언 그대로(지디 판 · f8 꼴) */
  const allOnG2b = await allOnOf(page);
  const layoutBeforeFill = (k) => k.indexOf('layout') < k.indexOf('fill');
  if (!allOnG2b) expect(keys.indexOf('padding'), '★Layout 묶음(정렬·크기·여백)이 Fill 앞').toBeLessThan(keys.indexOf('fill'));
  else {
    expect(['layout', 'fill'].filter((k) => keys.indexOf(k) < 0), `[전제] 켬 layout·fill 절 둘 다 읽힘 · ${keys.join('>')}`).toEqual([]);
    expect(layoutBeforeFill(keys), `★켬 Layout 이 Fill 앞 · ${keys.join('>')}`).toBe(true);
  }
  expect(SPEC.SECTION_ORDER_EXCEPT.section.first, '★섹션 «Fill 맨 앞» 예외가 되살아났다').toBeUndefined();
  /* 켬 판 = G1 과 같은 걷는 잣대(waived · 'section')로 카탈로그 절 꼴 줄 뺌 · 끔 판 그대로(지디 판 · 결과 본 뒤) */
  const allOn2b = await allOnOf(page);
  const bad2b = judgePanel(panel, SPEC);
  console.log(`[measure] G2b 켬 전부 ${allOn2b} · 걷음 ${JSON.stringify(bad2b.filter((b) => waived('section', b, allOn2b)))}`);
  expect(bad2b.filter((b) => !waived('section', b, allOn2b)), '정본(예외표)으론 통과').toEqual([]);
  /* 양성대조(지디 판 · 결과 CG2A/B 본 뒤 · 가짜 조각 안 거둠): 끔 판 = 옛 «전역 순서로 재면 순서 위반» 그대로 ·
   *   켬 판 = 그 전제 낡음(켬 섹션 절 차례는 전역으로도 위반 0) → G2 꼴 «뒤집은 SECTION_ORDER 로 재면 순서 위반» */
  if (!allOn2b) expect(judgePanel(panel, SPEC, SPEC.SECTION_ORDER).join(' | '), '★양성대조 — 전역 순서로 재면 순서 위반').toContain('순서 위반');
  else {
    /* [전제] 헛전제 막기(지디 판 · 가짜 조각 indexOf -1 참 흠 본 뒤): 순서 판정에 드는 절 중 SECTION_ORDER 에 자리 있는 것 ≥ 2(indexOf ≥ 0) */
    const ranked = panel.secs.filter((x) => x.sec && x.sec !== '__group' && x.sec !== 'kind' && SPEC.SECTION_ORDER.indexOf(x.sec) >= 0).map((x) => x.sec);
    console.log(`[measure] G2b 켬 양성 자리 있는 절 ${ranked.join('>')}`);
    expect(new Set(ranked).size, `[전제] 켬 양성 — SECTION_ORDER 자리 있는 절 ≥ 2 · ${ranked.join('>')}`).toBeGreaterThanOrEqual(2);
    expect(judgePanel(panel, SPEC, [...SPEC.SECTION_ORDER].reverse()).join(' | '), '★양성대조(켬) — 뒤집은 순서로 재면 순서 위반').toContain('순서 위반');
  }
  if (allOnG2b) {
    /* 양성(켬 · 지디 판): Fill 절을 Layout 묶음 감싸개([data-sec-group]) «바깥» 바로 앞에 옮긴 조각(DOM 안 · 앱 손 0) → 위 layout<fill 단언이 빨이어야
     *   (감싸개 안에 넣으면 readPanel 이 fill 을 못 읽음 = 52159c1869 가 안 선 까닭) */
    const moved = await page.evaluate(() => { const pb = document.querySelector('#panel-right .panel-body'); const F = pb?.querySelector('.prop-section[data-sec="fill"]');
      const L = pb?.querySelector('.prop-section[data-sec="layout"]'); const W = L?.closest('[data-sec-group]') || L;
      if (!F || !W || W.contains(F)) return false; W.parentNode.insertBefore(F, W); return true; });
    expect(moved, '[전제] 켬 양성 — Fill 을 Layout 감싸개 바깥 앞으로 옮김').toBe(true);
    const fk = (await readPanel(page)).secs.filter((x) => x.sec && x.sec !== '__group' && x.sec !== 'kind').map((x) => x.sec);
    console.log(`[measure] G2b 켬 감싸개 바깥 양성 차례 ${fk.join('>')}`);
    expect(['layout', 'fill'].filter((k) => fk.indexOf(k) < 0), `[전제] 켬 양성 layout·fill 둘 다 읽힘 · ${fk.join('>')}`).toEqual([]);
    expect(layoutBeforeFill(fk), `★양성대조(켬) — Fill 을 Layout 앞에 두면 layout<fill 단언이 빨 · ${fk.join('>')}`).toBe(false);
  }
  const r = await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  expect(r.err, '[전제] 브릿지').toBeUndefined();
  expect((await readPanel(page)).order, '★다른 패널엔 예외 표식 없음').toBe('');
});

test('G4 ★하위 접기 제외는 «그릇 안»만 — 그리드 칸 컨트롤이 그릇 밖이면 소유 위반(진짜 DOM 가짜 렌더)', async ({ page }) => {
  await scene(page);
  await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  expect(judgePanel(await readPanel(page), SPEC), '[전제] 정본 판은 통과').toEqual([]);
  // 그리드 「칸 꾸미기」 몸통(#grd-cell-body) 안의 색 칸 — Size 절에 있어도 제외
  await page.evaluate(() => { const w = document.createElement('div'); w.id = 'grd-cell-body'; w.innerHTML = '<input type="color" id="grd-cell-bg-color">'; document.getElementById('psec-size-body').appendChild(w); });
  expect(judgePanel(await readPanel(page), SPEC), '★그릇 안 컨트롤이 빨갛다(제외가 안 먹는다)').toEqual([]);
  // 같은 컨트롤을 그릇 «밖»(Size 절 몸 바로 아래)으로 — 빨강이어야 한다
  await page.evaluate(() => { const c = document.getElementById('grd-cell-bg-color'); document.getElementById('psec-size-body').appendChild(c); document.getElementById('grd-cell-body').remove(); });
  expect(judgePanel(await readPanel(page), SPEC), '★그릇 밖인데 못 잡는다').toEqual(['소유 위반: grd-cell-bg-color 는 fill 절 속성인데 size 절에 있다']);
  // U0c ⑭ 절에 묶인 그릇 — #grd-bbg-section(Fill 몫) 안 여백 칸: Fill 절이면 통과 · Size 절로 옮기면 빨강
  await page.evaluate(() => { document.getElementById('grd-cell-bg-color').remove(); const w = document.createElement('div'); w.id = 'grd-bbg-section'; w.innerHTML = '<input type="number" id="grd-bbg-pad-number">'; document.getElementById('psec-fill-body').appendChild(w); });
  expect(judgePanel(await readPanel(page), SPEC), '★Fill 안 블럭 배경 그릇인데 빨갛다').toEqual([]);
  await page.evaluate(() => document.getElementById('psec-size-body').appendChild(document.getElementById('grd-bbg-section')));
  expect(judgePanel(await readPanel(page), SPEC), '[양성대조] 그릇이 엉뚱한 절(Size)이면 판정').toEqual(['소유 위반: grd-bbg-pad-number 는 padding 절 속성인데 size 절에 있다']);
});

test('G5 data-own 명시 덮어쓰기 — 조상 줄의 data-own 을 readPanel 이 읽고 «그 절»로 판정한다(진짜 DOM)', async ({ page }) => {
  await scene(page);
  await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  // radius 단어 = 규칙상 Appearance. Size 절 몸에 넣고 줄에 data-own="size" — 통과
  await page.evaluate(() => { const r = document.createElement('div'); r.className = 'prop-row'; r.id = '__own-row'; r.dataset.own = 'size'; r.innerHTML = '<input type="range" id="xx-radius-slider">'; document.getElementById('psec-size-body').appendChild(r); });
  expect(judgePanel(await readPanel(page), SPEC), '★data-own=size 줄 안인데 빨갛다').toEqual([]);
  // 덮어쓰기를 걷으면 규칙대로 Appearance ⇒ 빨강
  await page.evaluate(() => { delete document.getElementById('__own-row').dataset.own; });
  expect(judgePanel(await readPanel(page), SPEC), '[양성대조] 덮어쓰기 없으면 잡는다').toEqual(['소유 위반: xx-radius-slider 는 appearance 절 속성인데 size 절에 있다']);
});

test('G6 반복 항목 카드는 Content 안에서만 판정 밖 — 같은 카드가 다른 절이면 판정(진짜 DOM)', async ({ page }) => {
  await scene(page);
  await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  // 브릿지 Size 절 몸에 항목 카드(.prop-cell-card) + 색 칸 — Size 절이라 판정 ⇒ 빨강
  await page.evaluate(() => { const k = document.createElement('div'); k.className = 'prop-cell-card'; k.innerHTML = '<input type="color" id="cmp-card-0-bg-color">'; document.getElementById('psec-size-body').appendChild(k); });
  expect(judgePanel(await readPanel(page), SPEC), '[양성대조] Content 밖 카드는 판정').toEqual(['소유 위반: cmp-card-0-bg-color 는 fill 절 속성인데 size 절에 있다']);
  // 그 절을 Content 로(data-sec·제목만 — 순서는 content < fill < special 이라 정본 부분열) ⇒ 카드 안이라 판정 밖
  /* ★기대 바뀜(RP-PRD-PREEXIST-FAIL-01 · 261121) — Size 는 Layout 묶음(Q2 · 현빈 GO 261120) 안 몸(.prop-sec-part[data-sec=size] · 몸 #psec-size-body · 제목 = data-title)이다 — 그 몸을 Content 로 바꾼 가짜 */
  await page.evaluate(() => { document.getElementById('psec-position')?.remove(); const s = document.getElementById('psec-size-body').closest('[data-sec]'); s.dataset.sec = 'content'; s.dataset.title = 'Content'; });   /* ★기대 바뀜(234 · a1081c34d) — 브릿지에 Position 절(content < position < size)이 생겨 «Size → Content» 가짜가 순서 위반이 됨 → 가짜에서 Position 절도 뺀다(재는 것 = Content 안 카드 판정 밖 · 그대로) */
  expect(judgePanel(await readPanel(page), SPEC), '★Content 안 항목 카드인데 빨갛다').toEqual([]);
});

test('G7 simple-card 꼴 항목 카드([data-card-index] · id 없는 칸) — Content 안에서만 판정 밖(진짜 DOM)', async ({ page }) => {
  await scene(page);
  await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  /* prop-simple-card.js #cvb-card-items 의 꼴 그대로: .cvb-card-item[data-card-index] 안 input[type=color][data-card-index] (id 없음) */
  await page.evaluate(() => { const k = document.createElement('div'); k.id = 'cvb-card-items'; k.innerHTML = '<div class="cvb-card-item" data-card-index="0"><input type="color" class="cvb-card-cell-bg" data-card-index="0"></div>'; document.getElementById('psec-size-body').appendChild(k); });
  const red = judgePanel(await readPanel(page), SPEC);
  expect(red, '[양성대조] Size 절의 카드는 판정 — 색 칸 소유 위반 1건').toEqual(['소유 위반: card-index 0 color 는 fill 절 속성인데 size 절에 있다']);
  /* ★기대 바뀜(RP-PRD-PREEXIST-FAIL-01 · 261121) — Size 는 Layout 묶음(Q2 · 현빈 GO 261120) 안 몸(.prop-sec-part[data-sec=size] · 몸 #psec-size-body · 제목 = data-title)이다 — 그 몸을 Content 로 바꾼 가짜 */
  await page.evaluate(() => { document.getElementById('psec-position')?.remove(); const s = document.getElementById('psec-size-body').closest('[data-sec]'); s.dataset.sec = 'content'; s.dataset.title = 'Content'; });   /* ★기대 바뀜(234 · a1081c34d) — 브릿지에 Position 절(content < position < size)이 생겨 «Size → Content» 가짜가 순서 위반이 됨 → 가짜에서 Position 절도 뺀다(재는 것 = Content 안 카드 판정 밖 · 그대로) */
  expect(judgePanel(await readPanel(page), SPEC), '★Content 안 simple-card 항목 칸인데 빨갛다').toEqual([]);
});

test('G8 effects-registry 카드 칸 = Effects — 진짜 에셋 블록 + 그림자 카드(fxSectionParts) 를 틀로 그려 잰다', async ({ page }) => {
  await scene(page);
  const r = await addKind(page, { cls: 'asset-block', entry: 'addAssetBlock' });
  expect(r.err, '[전제] 에셋 블록').toBeUndefined();
  const draw = (key) => page.evaluate(async ({ id, key }) => {
    const { renderPanel, sec } = await import('/js/props/_panel-frame.js');
    const ab = document.getElementById(id);
    const t = window.fxTypesFor(ab).find((x) => x.key === 'shadow');
    if (t && !t.has(ab)) t.add(ab);
    const p = window.fxSectionParts(ab, 'asset');
    renderPanel(ab, { sections: [sec(key, p.body, { headTools: p.headTools, id: p.id })] });
    return !!document.getElementById('asset-fxsh-color');
  }, { id: r.id, key });
  expect(await draw('effects'), '[전제] 그림자 카드의 색 칸이 그려졌다').toBe(true);
  const ok = await readPanel(page);
  expect(ok.secs.find((s) => s.sec === 'effects').controls.filter((c) => c.fxCard).length, '[전제] 카드 칸을 fx 목록 안으로 읽었다').toBeGreaterThan(2);
  expect(judgePanel(ok, SPEC), '★Effects 안 그림자 카드 칸이 빨갛다').toEqual([]);
  await draw('fill');   // 같은 카드 목록을 Fill 절에 — 판정이 «effects 여야 한다»로 빨개져야 한다
  const red = judgePanel(await readPanel(page), SPEC);
  expect(red, '[양성대조] 카드 목록이 Fill 절이면 빨강').toContain('소유 위반: asset-fxsh-color 는 effects 절 속성인데 fill 절에 있다');
});

test('G9 빈 머리 절 — 몸의 줄이 전부 display:none 이면 빨강(진짜 DOM)', async ({ page }) => {
  await scene(page);
  await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  expect(judgePanel(await readPanel(page), SPEC), '[전제] 정본 판 통과').toEqual([]);
  /* ★기대 바뀜(패널 재설계 1차 · 표준 절 접기 없음) — 옛 «접힌 절은 빈 머리가 아니다» 칸은 접기가 없어져 걷었다 */
  /* U4 실측 꼴(가림막 켠 Fill · 떠 있는 iconify 의 Layout): 몸의 줄이 전부 display:none */
  await page.evaluate(() => document.querySelectorAll('#psec-size-body > *').forEach((r) => { r.style.display = 'none'; }));
  expect(judgePanel(await readPanel(page), SPEC), '[양성대조] 줄이 다 숨은 절을 못 잡는다').toEqual(['빈 머리 절: size — 보이는 컨트롤 0(렌더러가 그 절을 안 내야 한다)']);
});

/* ★기대 바뀜(패널 재설계 1차 · 현빈 확정 «표준 절 접기 없음») — 옛 G3 은 «접기가 블록을 바꿔도·재로드해도 남는다»였다.
 *   이제: 머리를 눌러도 안 접히고, 옛 판이 남긴 저장(gd-panel-collapsed)이 있어도 다시 불러온 뒤 절이 펼쳐져 있다. */
test('G3 접기 없음 — 머리를 눌러도 그대로 · 옛 접기 저장이 있어도 재로드 뒤 펼침', async ({ page }) => {
  await scene(page);
  await openKind(page, { cls: 'gap-block', entry: 'addGapBlock' });
  const body = (k) => page.locator(`#psec-${k}-body`);
  await expect(body('size'), '[전제] 펼침').toBeVisible();
  await page.locator('#psec-size-head').click();
  await expect(body('size'), '★머리를 누르니 몸이 숨었다').toBeVisible();
  await page.evaluate(() => localStorage.setItem('gd-panel-collapsed', JSON.stringify(['size', 'fill'])));
  await page.reload();
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.groupSelectedBlocks === 'function', null, { timeout: 20000 });
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); window.__secEl = () => sec; });
  await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  await expect(page.locator('#brg-h-number'), '[전제] 브릿지 패널').toBeAttached();
  await expect(body('size'), '★옛 접기 저장이 절을 숨겼다').toBeVisible();
  await expect(body('fill'), '★옛 접기 저장이 절을 숨겼다').toBeVisible();
});

/* G3 ★소리 없는 잘림 0(QA dev37 261123 치명 5 — 칸 넷짜리 줄이 줄 폭 183 을 넘어 .prop-row overflow:hidden 에 잘림: 슬라이드 칸 ✕ · W·H 의 H · 페이지 거터 · 캔버스 그라데이션).
 * 판정 = 보이는 .prop-row 마다 scrollWidth ≤ clientWidth · 분모 = G1 과 같은 로스터 + 수동 입구(기본 상태). 양성대조 = G3b. */
const clippedRows = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .panel-body .prop-row')]
  .filter((r) => r.getClientRects().length && getComputedStyle(r).visibility !== 'hidden' && r.scrollWidth > r.clientWidth)
  .map((r) => `${r.closest('.prop-section')?.dataset.sec || '?'}›${(r.querySelector('.prop-label')?.textContent || r.id || r.className).trim().slice(0, 16)} sw${r.scrollWidth}>cw${r.clientWidth}`));
test('G3 보이는 .prop-row 가 잘리지 않는다(scrollWidth ≤ clientWidth) — 전 패널', async ({ page }) => {
  const errs = await scene(page);
  const roster = await resolveRoster(page);
  const fails = []; let judged = 0;
  for (const kind of roster) {
    if (!kind.entryOk) continue;
    const r = await openKind(page, kind);
    if (r.err) continue;
    judged++; for (const b of await clippedRows(page)) fails.push(`${kind.cls}: ${b}`);
  }
  for (const [name, open] of Object.entries(MANUAL)) {
    if (!open) continue;
    await page.evaluate(open); judged++;
    for (const b of await clippedRows(page)) fails.push(`${name}: ${b}`);
  }
  expect(judged, '[전제] 로스터 + 수동 입구를 다 쟀다').toBeGreaterThan(30);
  expect(fails).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('G3b ★양성대조 — 칸 넷짜리 줄을 넣으면 G3 판정이 잡는다(잘린 줄 1)', async ({ page }) => {
  await scene(page);
  const r = await openKind(page, { cls: 'bridge-block', entry: 'addBridgeBlock' });
  expect(r.err, '[전제] 브릿지를 넣었다').toBeUndefined();
  expect(await clippedRows(page), '[전제] 정본 패널은 잘림 0').toEqual([]);
  await page.evaluate(() => { const body = document.querySelector('#panel-right .panel-body .prop-section[data-sec] > .prop-sec-body');
    body.insertAdjacentHTML('beforeend', '<div class="prop-row" id="g3b-wide"><span class="prop-label">W</span><input type="number" class="prop-number"><span class="prop-label" style="width:56px">H</span><input type="number" class="prop-number"><input type="number" class="prop-number"></div>'); });
  expect((await clippedRows(page)).join(' | '), '★넘친 줄을 못 잡는다').toMatch(/›W sw\d+>cw\d+/);   // 넣은 줄 = 라벨 W · H 라벨은 인라인 56 이라 둘째 라벨 규칙이 못 줄임
});
