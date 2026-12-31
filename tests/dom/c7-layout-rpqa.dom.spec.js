/* c7-layout-rpqa.dom.spec.js — C7 ② Layout 짝 빨강(고친 손 comp3 · 짠 손 fill · 짝 바꿈 13086 · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C6b c9d88cc35
 *   L1 12 인용구 Layout 절 라벨 = Gap 만 · 세로 정렬(#qt-valign-group · id 그대로) = Component 쪽 절 안 «꼴» 라벨 밑(DOM 차례 뒤) · Design Layout 엔 0
 *   L2 12 인용구 칸 차례(13262 «엉망») = Padding → Gap (패널 라벨 차례)
 *   L3 25·27 도형 개수 칸(바탕 Layout «개수» 줄 칸 id) = Component 쪽 1 · Design Layout 0
 *   L4 14~19 에셋 Layout 절 있음 · Dimensions W·H 살아 있음 · Padding 칸 전부 disabled · «패딩 제외»·«Clip content» 체크 살아 있음
 *   L5 69 벡터 Layout 절 있음
 *   L6 그 밖 블럭(12·14~19·25·27·69 빼고) Layout 절 바이트 = 바탕 · L7 칸 id 다중집합 ⊇ 바탕
 *   (유닛 기대 바뀜 t366-typo S14 «Layout 정렬 슬롯엔 세로만» → 걷힘 = 같은 빨강 커밋)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c7-layout-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { NN, scenes, base, lostIds, openBlock } = require('./_c7-scene.js');
const { judgeAll, lostBad, ALLOW, ON_ALLOW } = require('./_c7-allow.js');

/* 지디 261223 판 ⓒ — dstd 깃발 켬(장면 R 에 data-std-doc)이면 바탕 대조 줄을 fixtures/dstd-layout-allow.json 줄(블럭·칸id·차꼴·근거)로만 더 허용 · 끔이면 옛 판정 그대로 */
const DSTD_ALLOW = require('./fixtures/dstd-layout-allow.json').rows.filter((x) => x && x.블럭 && x.칸id && x.차꼴 && x.근거);
const dstdOn = (R0) => Object.values(R0).some((x) => x && x.sec && Object.values(x.sec).some((h) => typeof h === 'string' && h.includes('data-std-doc')));
const dstdHit = (line, rows) => rows.find((a) => a.차꼴 === 'L7 사라짐' ? line === `${a.블럭}:${a.칸id}` : line.startsWith(`${a.블럭}:`) && line.includes(a.칸id) && line.includes(a.차꼴));
const dstdKeep = (lines, R0, rows = DSTD_ALLOW) => dstdOn(R0) ? lines.filter((l) => !dstdHit(l, rows)) : lines;
const ASSET = ['14', '15', '16', '17', '18', '19'], SHAPE = ['25', '27'];
const R = {};
/* 그 블럭을 다시 넣고 골라 DOM 을 직접 잰다(L1·L2·L4) — 장면 R 은 문자열만 */
const { bootApp } = require('./_root-harness.js');
async function live(page, add, cls, fn) {   // _c7-scene openBlock(장면과 같은 길 · 섹션 고르고 넣음)
  const errs = await openBlock(page, add, cls);
  return { errs, r: await page.evaluate(fn) };
}
const QUOTE = () => {
  const P = document.getElementById('panel-right');
  const isComp = (s) => { const k = s.getAttribute('data-sec-state') || ''; return (k === 'content' || k === 'kind' || k.startsWith('special:')) && k !== 'special:GIF' && k !== 'special:Layout Guide'; };
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const lab = (root) => [...root.querySelectorAll('.prop-label, .prop-field-label, .ui-s2-label')].map(own).filter(Boolean);
  const L = [...P.querySelectorAll('.prop-section[data-sec="layout"]')];
  const vg = [...P.querySelectorAll('#qt-valign-group')], v = vg[0], vs = v && v.closest('.prop-section[data-sec]');
  const kkol = vs ? [...vs.querySelectorAll('*')].find((e) => own(e) === '꼴') : null;
  const all = lab(P);
  const byText = (t) => [...P.querySelectorAll('*')].filter((e) => own(e) === t && e.getClientRects().length);
  const pos = (t) => { const e = byText(t)[0]; return e ? [...P.querySelectorAll('*')].indexOf(e) : -1; };
  return { on: !!P.querySelector('.prop-section[data-std-doc]'), layLabels: L.flatMap(lab).concat(L.flatMap((s) => [...s.querySelectorAll('*')].filter((e) => own(e) === 'Gap').map(() => 'Gap'))).filter((x, i, a) => x !== 'Gap' || a.indexOf('Gap') === i), vg: vg.length, vInLayout: L.some((s) => s.contains(v)), vComp: !!vs && isComp(vs), vSec: vs ? vs.getAttribute('data-sec-state') : null,
    afterKkol: !!kkol && !!v && !!(kkol.compareDocumentPosition(v) & Node.DOCUMENT_POSITION_FOLLOWING), iPad: [...P.querySelectorAll('*')].indexOf(document.getElementById('qt-padx-number')), iGap: [...P.querySelectorAll('*')].indexOf(document.getElementById('qt-gap-number')), gapSec: (() => { const sc = document.getElementById('qt-gap-number')?.closest('.prop-section[data-sec]'); return sc ? sc.getAttribute('data-sec-state') : null; })(), all };   /* ★기대 바뀜(c7 #5 ⓑ · 지디 판 261213 · 네갭 C7-LAYOUT-49-RCA) — 글(«Gap»·«Padding»)로 찾기 → 칸 id 로(#qt-gap-number · #qt-padx-number · prop-quote.js:283·226): S1-cmp af7e41b14 Stroke 팝오버 «Gap» 이 먼저 잡히고 · S1 0630a41da 가 «Padding» 혼자 라벨을 걷어 글로는 못 찾음 · 단언(Gap = Marks · Padding → Gap 차례) 그대로 */
};
const ASSETM = () => {
  const P = document.getElementById('panel-right');
  const Ls = [...P.querySelectorAll('.prop-section[data-sec="size"], .prop-section[data-sec="layout"], .prop-section[data-sec="padding"]')]; if (!Ls.length) return { lay: false, wh: [], pad: [] };   // 앱 Layout 묶음 = size·layout·padding 절
  const L = { querySelectorAll: (q) => Ls.flatMap((x) => [...x.querySelectorAll(q)]) };
  const inp = (re) => [...P.querySelectorAll('input')].filter((e) => re.test(e.id));
  const cb = (re) => { const row = [...P.querySelectorAll('.prop-row, label')].find((r) => re.test(r.textContent) && r.querySelector('input[type=checkbox]')); const c = row && row.querySelector('input[type=checkbox]'); return c ? (c.disabled ? 'dis' : 'ok') : 'none'; };
  const secIn = (k) => [...P.querySelectorAll(`.prop-section[data-sec="${k}"] input:not([type=checkbox])`)].filter((e) => e.type === 'number' || e.type === 'text');
  if (P.querySelector('.prop-section[data-std-doc="section-layout@main"]')) {   /* ★기대 바뀜(dstd 켬 85aabc7a7): Layout 묶음 = 표준 절 한 절(size·padding 절은 hidden 빈 껍데기) → 칸은 id 로 · 패딩 칸 = W·H·체크 밖 숫자 칸(표준 줄 skip 이면 0 = 못 씀) */
    const one = (id) => { const e = document.getElementById(id); return e ? (e.disabled ? 'dis' : 'ok') : 'none'; };
    const all = Ls.flatMap((x) => [...x.querySelectorAll('input')]).filter((e) => (e.type === 'number' || e.type === 'text') && !/-(w|h)-number$/.test(e.id) && e.getClientRects().length);
    return { lay: true, std: true, wh: ['asset-w-number', 'asset-h-number'].filter((id) => document.getElementById(id)).map((id) => id + window.__dimMark(document.getElementById(id))), pad: all.map((e) => (e.id || e.getAttribute('aria-label') || '?') + window.__dimMark(e)), padEx: one('asset-padx-toggle'), clip: one('asset-clip-toggle') };
  }
  return { lay: true, wh: secIn('size').slice(0, 2).map((e) => (e.id || e.getAttribute('aria-label') || '?') + window.__dimMark(e)), pad: secIn('padding').map((e) => (e.id || e.getAttribute('aria-label') || '?') + window.__dimMark(e)), padEx: cb(/Exclude padding/), clip: cb(/Clip content/) };   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimMark(글·숫자 칸 = readonly + aria-disabled 셋 다 · 단추 = disabled) · 줄 «패딩 제외» → «Exclude padding»(S1 ③) */
};

test.describe.serial('C7 장면 · 판정(장면 R 공유 = 한 일꾼 · 판정은 expect.soft = 빨강 하나가 뒤 판정을 안 가림)', () => {
scenes(test, R);

test('[판정] 바탕 대조 — 단계마다 expect.soft(빨강 하나가 뒤 단계를 안 가림)', async () => {
  await test.step('L3 25·27 도형 개수 칸 = Component 1 · Design Layout 0', async () => {
  const B = base();
  const r = SHAPE.map((n) => { const ids = (B[n].secIds.layout || []).filter((i) => /count/.test(i)); return { n, ids, lay: ids.filter((i) => (R[n].secIds.layout || []).includes(i)).length, comp: ids.map((i) => R[n].compIds.filter((x) => x === i).length) }; });
  console.log('L3', JSON.stringify(r));
  expect.soft(r.filter((x) => !x.ids.length).map((x) => x.n), '전제: 바탕 Layout 에 개수 칸').toEqual([]);
  expect.soft(r.filter((x) => x.lay || x.comp.some((c) => c !== 1)).map((x) => `${x.n}(Layout${x.lay} Comp${x.comp.join('/')})`), '★개수 칸 Component 1 · Design Layout 0').toEqual([]);
  });
  await test.step('L5 69 벡터 Layout 절 있음', async () => {
  console.log('L5', R['69'].secOrder.join(','));
  expect.soft(['size', 'layout', 'padding'].some((k) => !!R['69'].sec[k]) && !!R['69'].sec.stroke && !!R['69'].sec.effects, '★69 Layout(size·layout·padding)·Stroke·Effects 절').toBe(true);
  });
  await test.step('L6 그 밖 블럭 Layout 바이트 = 바탕 · L7 칸 id ⊇ 바탕', async () => {
  const B = base(), skip = ['12', ...ASSET, ...SHAPE, '69'];
  /* ★기대 바뀜(②시험 · 지디 판정 12-12 · C7-BASE-DIFF-0914) — 「바탕과 바이트 같음」 → 「허용 변화 목록(_c7-allow.js: 블럭 × 칸 id × 커밋 sha·현빈 번호) 밖 바뀜 0」
   *  (C8 A 정렬 이사 13077 · f6 켬 13590 · Grid picker 13671 …로 18 블럭 Layout 이 일부러 바뀜 · 스냅샷 c7-base.json 손 0 · 블럭·절 통째 허용 0) */
  const d = dstdKeep(judgeAll(R, B, NN, skip, dstdOn(R) ? ON_ALLOW : ALLOW), R);   /* 머리 빨 ⑤ — 켬 = _c7-allow.d 조각 on 줄 덧(근거 있는 줄만) */   /* 지디 261223 판 ⓒ — 켬 = 허용 파일 줄 밖 0 · 끔 = 옛 판정 */
  console.log('L6', d.length ? d.join(' | ') : '0');
  expect.soft(d, '★그 밖 블럭 Layout = 바탕 + 허용 변화 목록(블럭×칸 id×갈래)뿐').toEqual([]);
  const lost = lostIds(R, B, NN);
  /* ★기대 바뀜(②시험 · 지디 12-12) — 사라진 칸 id = 허용 목록(_c7-allow.js LOST_ALLOW: 블럭 × id × 갈래 sha) 밖 0 — ② U2·U4 · R9 칩 고르개 · F5-a */
  expect.soft(dstdKeep(lostBad(lost), R), '★칸 id 사라짐 = 허용 목록 밖 0(지디 261223 판 ⓒ 켬 = 허용 파일 덧)').toEqual([]);
  });
});
});
/* ★[양성] 홀로 서기(지디 270101 · imac-탑-b-빨) — 옛 꼴 = 위 describe 의 장면 R 을 같이 씀 → -g 단독 = R 빈 채 TypeError · [판정] 빨이면 직렬이라 건너뜀(허용 표 큰 갈음 뒤 한 번도 안 잼)
   → 제 describe · 제 R(scenes 로 제 장면 짓기 · 위 R 공유 0) · 위 [판정] 빨이어도 돎 · describe 이름에 «[양성]» = -g '[양성]' 에 장면 시험도 같이 걸림 · 아래 몸(단언·심는 바뀜·기대) 글자째 그대로 */
test.describe.serial('C7 [양성] 제 장면(R 공유 0)', () => {
const R = {};
scenes(test, R);

/* 양성 대조 — 허용 목록이 «진짜 밖 바뀜»을 잡는지(목록 밖 한 칸 심은 사본 빨 · 안 심은 R 은 허용 안에서 0) */
test('[양성] 허용 목록 밖 바뀜 하나 심으면 잡힌다 · 목록 밖 블럭의 공백 한 칸도 잡힌다', async () => {
  const B = base(), skip = ['12', ...ASSET, ...SHAPE, '69'];
  /* ★[판정] 과 같은 허용 고리(지디 270101 · imac-탑-b-빨) — 켬 장면이면 ON_ALLOW(_c7-allow.d 다 실림) + dstdKeep · 끔이면 ALLOW · 옛 꼴은 늘 끔 ALLOW 로 셈 = 켬 장면 대조 39 줄 빨(four20) · 단언·심는 바뀜 글자째 그대로 */
  const AL = dstdOn(R) ? ON_ALLOW : ALLOW;
  /* ★f8 자(지디 270101 갈음): 대조 = «심기 전 0» 대신 fresh = 심은 뒤 빨 − 심기 전 빨 · 심은 줄이 fresh 에 서야 초 · 머리에 남은 빨(L7 19 등)과 무관 · 단언 뜻·심는 바뀜 그대로 */
  const J = (X, A = AL) => dstdKeep(judgeAll(X, B, NN, skip, A), R), preJ = J(R), fresh = (X, A) => J(X, A).filter((l) => !preJ.includes(l));
  const LB = (X) => dstdKeep(lostBad(lostIds(X, B, NN)), R), preL = LB(R), freshL = (X) => LB(X).filter((l) => !preL.includes(l));
  console.log(`[양성] 심기 전 빨 L6 ${preJ.length} · L7 ${preL.length}`, JSON.stringify(preL));
  expect(fresh(R), '대조: 심기 전 = 허용 안').toEqual([]);
  const R2 = JSON.parse(JSON.stringify(R)); R2['31'].sec.layout = R2['31'].sec.layout.replace('</div>', '<i id="zz-plant"></i></div>');
  expect(fresh(R2).join('|'), '심은 칸 id 가 잡힘').toContain('zz-plant');
  const R3 = JSON.parse(JSON.stringify(R)); R3['33'].sec.layout = (R3['33'].sec.layout || '') + ' ';
  expect(fresh(R3).join('|'), '목록 밖 블럭 33 의 바이트 바뀜이 잡힘').toContain('33:');
  /* ★0.9.14.1 G1(cf09badea) 양성(탑·지디 L6 판) — L6 허용(ALLOW.removed)은 «Layout 조각 글» 단계에만 · L7(LOST_ALLOW · 패널 전체)엔 0 → 정렬 id 일곱 각각 28 패널에서 빼면 L7 빨 7/7 */
  for (const id of ['ss-align-group', 'ss-align-left', 'ss-align-hcenter', 'ss-align-right', 'ss-align-top', 'ss-align-vcenter', 'ss-align-bottom']) {
    const RG1 = JSON.parse(JSON.stringify(R)); RG1['28'].ids = RG1['28'].ids.filter((x) => x !== id);
    const got = freshL(RG1);
    console.log(`G1-L7 ${id} → ${JSON.stringify(got)}`);
    expect.soft(got, `L7 = 28 에서 ${id} 뺀 것을 잡음`).toContain(`28:${id}`);
  }
  expect(freshL(R), '대조: 안 뺀 R = L7 사라짐 0').toEqual([]);
  expect(freshL(R), '대조: 심기 전 사라진 id = 허용 안').toEqual([]);
  const R5 = JSON.parse(JSON.stringify(R)); R5['31'].ids = R5['31'].ids.slice(1);
  expect(freshL(R5).join('|'), '허용 밖 사라진 id 는 잡힘').toContain('31:');
  /* ★c7 #5 양성대조(지디 261213) — 허용 갈음(subs) 칸의 글을 «승인 밖» 글로 바꾼 사본 = 빨 · 허용 줄 없는 칸 title 하나 바꾼 사본 = 빨 */
  /* ★R6·R8 켬 꼴(f8 가름 · 지디 270101): 켬 31 = rest same + std(표준 절 잼)라 글 갈음 심기는 대조 자에 안 맞음 → 끔(ALLOW)일 때만 옛 꼴 · 켬이면 같은 뜻(«31 허용 밖 바뀜이 잡힘») 켬 양성 둘
     R6 켬 = 31 표준 줄 하나(data-rid cvb-tvoffset-number · 카탈로그 11f1c30 section-layout@main only 31) 지운 사본 · R8 켬 = 31 절 data-std-doc 을 딴 문서 이름으로 바꾼 사본 */
  if (!dstdOn(R)) {
    const R6 = JSON.parse(JSON.stringify(R)); R6['31'].sec.layout = R6['31'].sec.layout.replace('title="Gap · drag to change"', 'title="Gap · zz"');
    expect(R6['31'].sec.layout, '전제: 31 에 바꿀 글 있음').toContain('title="Gap · zz"');
    expect(fresh(R6).join('|'), '허용 갈음 칸의 승인 밖 글이 잡힘').toContain('31:');
  } else {
    const R6 = JSON.parse(JSON.stringify(R)); R6['31'].sec.layout = R6['31'].sec.layout.replace(/\sdata-rid="cvb-tvoffset-number"/, '');
    expect(R6['31'].sec.layout, '전제: 31 에 표준 줄 cvb-tvoffset-number 있음(켬)').not.toBe(R['31'].sec.layout);
    expect(fresh(R6).join('|'), '켬: 31 표준 줄 하나 지운 사본이 잡힘').toContain('31:');
  }
  /* ★R7 켬 꼴(지디 270101 «남은 R 전부 한 번에» · R6·R8 과 같은 꼴): 켬 44 = rest same + std · 이름표 = labtxt(span.prop-label 0 → 옛 심기 전제 빨 · four23)
     켬 = 44 표준 줄 하나 지운 사본(data-rid="lrl-all-height-num" · 카탈로그 11f1c30 section-layout@main·@dev29 rid lrl-all-height-num only 44) → fresh 에 44: */
  if (!dstdOn(R)) {
    const R7 = JSON.parse(JSON.stringify(R)); R7['44'].sec.layout = R7['44'].sec.layout.replace(/(<span[^>]*class="prop-label"[^>]*>)([^<]+)/, '$1$2 zz');
    expect(R7['44'].sec.layout, '전제: 44 라벨 바꿈').not.toBe(R['44'].sec.layout);
    expect(fresh(R7).join('|'), '허용 줄 밖 라벨 바뀜(44)이 잡힘').toContain('44:');
  } else {
    const R7 = JSON.parse(JSON.stringify(R)); R7['44'].sec.layout = R7['44'].sec.layout.replace(/\sdata-rid="lrl-all-height-num"/, '');
    expect(R7['44'].sec.layout, '전제: 44 에 표준 줄 lrl-all-height-num 있음(켬)').not.toBe(R['44'].sec.layout);
    expect(fresh(R7).join('|'), '켬: 44 표준 줄 하나 지운 사본이 잡힘').toContain('44:');
  }
  const R4 = JSON.parse(JSON.stringify(R)); R4['09'].sec.layout = R4['09'].sec.layout.replace(/data-order="[^"]*"/, 'data-order="itext"');
  expect(fresh(R4).join('|'), '허용된 블럭이라도 허용 값 밖(09 data-order)은 잡힘').toContain('09:');
  /* ★심플카드 texts 양성대조(f4 · s0pos b821793ff) — 허용 글 자리(31 Above)에 승인 밖 글 = 빨 · 바탕에 없는 옛 글을 허용 줄에 둔 목록 = 빨(자리 0곳) */
  if (!dstdOn(R)) {
    const R8 = JSON.parse(JSON.stringify(R)); R8['31'].sec.layout = R8['31'].sec.layout.replace('title="Above"', 'title="Above zz"');
    expect(R8['31'].sec.layout, '전제: 31 에 Above 글 있음').toContain('title="Above zz"');
    expect(fresh(R8).join('|'), '허용 글 자리의 승인 밖 글이 잡힘').toContain('31:');
  } else {
    const R8 = JSON.parse(JSON.stringify(R)); R8['31'].sec.layout = R8['31'].sec.layout.replace(/data-std-doc="section-layout@main"/g, 'data-std-doc="section-typography@main"');
    expect(R8['31'].sec.layout, '전제: 31 절 data-std-doc = section-layout@main(켬)').not.toBe(R['31'].sec.layout);
    expect(fresh(R8).join('|'), '켬: 31 절 문서 이름 바꾼 사본이 잡힘').toContain('31:');
  }
  const A9 = { ...AL, '31': { ...AL['31'], texts: [...AL['31'].texts, ['zz-not-in-base', 'zz', 'f4 대조']] } };
  expect(fresh(R, A9).join('|'), '바탕에 없는 허용 글 = 빨(자리 0곳)').toContain('31: 허용 글 갈음 자리 0곳');
  /* 지디 261223 판 ⓒ 양성대조 — 켬 꼴 R 에서 허용 파일 줄 하나 = 그 줄만 걷힘 · 근거 칸 빈 줄은 읽을 때 버려짐 · 끔 꼴 R 은 걷힘 0 */
  const ON = { zz: { sec: { layout: '<div data-std-doc="section-layout@main"></div>' } } }, OFF = { zz: { sec: { layout: '<div></div>' } } };
  const LINES = ['33: 사라진 칸 id ["zz-a"] ≠ 허용 []', '33: 새 칸 id ["zz-b"] ≠ 허용 []', '33:zz-a'];
  const ROW = [{ 블럭: '33', 칸id: 'zz-a', 차꼴: '사라진 칸 id', 근거: '대조' }];
  expect(dstdKeep(LINES, ON, ROW), '켬 = 허용 줄(블럭·칸id·차꼴)만 걷힘').toEqual(LINES.slice(1));
  expect(dstdKeep(LINES, ON, [{ ...ROW[0], 차꼴: 'L7 사라짐' }]), '켬 = L7 줄은 «블럭:칸id» 같을 때만').toEqual(LINES.slice(0, 2));
  expect(dstdKeep(LINES, OFF, ROW), '끔 = 옛 판정 그대로').toEqual(LINES);
  expect(DSTD_ALLOW.every((x) => String(x.근거).trim()), '허용 파일 줄 = 근거 있음').toBe(true);
});
});

test('L1·L2 12 인용구 — Layout 에 Gap 0(Marks 로 이사) · 세로 정렬 = Component «꼴» 밑 · Padding → Gap', async ({ page }) => {
  const { errs, r } = await live(page, 'addQuoteBlock()', 'quote-block', QUOTE);
  console.log('L1', JSON.stringify(r));
  expect(r.vg, '[지킴] #qt-valign-group 하나(id 그대로)').toBe(1);
  /* ★기대 바뀜(C8 A a0c34359f · 현빈 13417) — 부호↔글 간격(Gap · #qt-gap-number)이 Layout → Component Marks 로 이사(id·키 무변): Layout 에 Gap 라벨 0 · Gap 은 Marks 절. 세로 정렬 = Component «꼴» 밑은 그대로. */
  if (!r.on) expect({ lay: r.layLabels, gapSec: r.gapSec, vInLayout: r.vInLayout, vComp: r.vComp, afterKkol: r.afterKkol }, '★Layout 에 Gap 0 · Gap = Marks(Component) · 세로 정렬 = Component 쪽 «꼴» 밑').toEqual({ lay: [], gapSec: 'special:Marks', vInLayout: false, vComp: true, afterKkol: true });
  /* ★켬 기대(지디 270101 · imac-탑-b-빨) — 세로 정렬 = special:Marks 절 안(#qt-valign-group) · 근거 = 카탈로그 11f1c30 section-component-12@main(e2c0e5c7) 줄 2 rid sec-marks(state special:Marks) 밑 줄 3 rid qt-valign-group · «꼴» 밑 단언은 끔만(끔 기대 손 0) */
  else expect({ lay: r.layLabels, gapSec: r.gapSec, vInLayout: r.vInLayout, vComp: r.vComp, vSec: r.vSec }, '★켬: Layout 에 Gap 0 · Gap = Marks · 세로 정렬 = special:Marks 절 안').toEqual({ lay: [], gapSec: 'special:Marks', vInLayout: false, vComp: true, vSec: 'special:Marks' });
  expect(r.iPad >= 0 && r.iGap > r.iPad, `★칸 차례 Padding → Gap (Padding ${r.iPad} · Gap ${r.iGap})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [n, add] of ASSET.map((n, i) => [n, ["addAssetBlock('standard')", "addAssetBlock('square')", "addAssetBlock('tall')", "addAssetBlock('wide')", "addAssetBlock('small')", "addAssetBlock('logo')"][i]])) {
  test(`L4 ${n} 에셋 Layout — W·H 살아 · Padding 흐림 · 패딩 제외·Clip 살아`, async ({ page }) => {
    const { errs, r } = await live(page, add, 'asset-block', ASSETM);
    console.log('L4', n, JSON.stringify(r));
    expect.soft(r.lay, '★Layout 절 있음').toBe(true);
    const whOk = n === '19' ? r.wh.length === 2 && !/\[dis\]/.test(r.wh[1]) : r.wh.length === 2 && r.wh.every((s) => !/\[dis\]/.test(s));   // ★기대(탑 261208): 19 로고 W = 바탕부터 disabled(로고 너비 잠금) → H 만 살아 있음
    expect.soft({ wh: whOk, pad: (r.std || r.pad.length > 0) && r.pad.every((s) => /\[dis\]/.test(s)), padEx: r.padEx, clip: r.clip }, '★W·H 살아 · Padding 전부 disabled · 패딩 제외·Clip 살아').toEqual({ wh: true, pad: true, padEx: 'ok', clip: 'ok' });
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}


/* ★c7 L6 37 산 잼(탑·대성 판 261231 · s0pos · 조각 _c7-allow.d/12-L6-37.js slot null·removed grd-valign-group 의 짝) — 켬이면 #grd-valign-group 이 Layout 밖 숨은 보관함으로 감(다리 chart.js:110 drop → apply.js:206) · «없어도 됨» 아님:
 *   ㉮ 패널 안 하나 ㉯ 숨어 있음(prop-grid.js:4349 늘 숨김) ㉰ 단추 셋 top·middle·bottom · 누름 = Position «자식» 세로 가운데(overlay-float.js:1388 _INNER_TARGET 이 id 로 찾음) → 블럭 dataset.valign · 음 = 그 노드 지운 사본 = 빨 · 끔도 같은 잼(끔 = Layout 안 숨은 덩이) */
const VG37 = (gone) => { if (gone) document.querySelectorAll('#panel-right #grd-valign-group').forEach((x) => x.remove()); const g = [...document.querySelectorAll('#panel-right #grd-valign-group')];
  return { n: g.length, hidden: g.length === 1 && !!g[0].closest('[hidden]') && !g[0].getClientRects().length, va: g.length === 1 ? [...g[0].querySelectorAll('[data-va]')].map((b) => b.dataset.va) : [] }; };
const VG37_OK = { n: 1, hidden: true, va: ['top', 'middle', 'bottom'] };
test('L6-37v 37 인포 — 세로 정렬 단추 = 패널 안 하나 · 숨음 · top·middle·bottom · Position «자식» 세로 가운데가 닿음', async ({ page }) => {
  const { errs, r } = await live(page, 'addInfographicBlock()', 'grid-block', VG37);
  console.log('L6-37v', JSON.stringify(r));
  expect(r, '★㉮ 패널 안 하나 ㉯ 숨음 ㉰ 단추 셋 top·middle·bottom').toEqual(VG37_OK);
  const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if (await tab.count() && (await tab.getAttribute('aria-selected')) !== 'true') await tab.click();
  const blk = await page.evaluate(() => { const b = [...document.querySelectorAll('#canvas .grid-block[data-ifg-preset]')].pop(); return { id: b?.id ?? null, va: b?.dataset.valign ?? null }; });
  expect(blk.id, '[전제] 37 인포 블럭').not.toBe(null);
  expect(blk.va, '[전제] 세로 정렬 처음 ≠ middle').not.toBe('middle');
  const kid = page.locator('#panel-right [data-align-target-v="child"]').first();
  if ((await kid.getAttribute('aria-pressed')) !== 'true') await kid.click();
  await page.locator('#panel-right [data-float-align-row="child"] [data-float-align="m"]').first().click();
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.valign ?? null, blk.id), '★Position «자식» 세로 가운데 → 숨은 단추 배선 산 채(dataset.valign)').toBe('middle');
  expect(await page.evaluate(VG37, true), '음 — 그 노드 지운 사본 = 빨(㉮ 0)').not.toEqual(VG37_OK);
  expect(errs, errs.join(' | ')).toEqual([]);
});
