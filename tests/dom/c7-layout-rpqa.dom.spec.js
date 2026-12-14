/* c7-layout-rpqa.dom.spec.js — C7 ② Layout 짝 빨강(고친 손 comp3 · 짠 손 fill · 짝 바꿈 13086 · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C6b c9d88cc35
 *   L1 12 인용구 Layout 절 라벨 = Gap 만 · 세로 정렬(#qt-valign-group · id 그대로) = Component 쪽 절 안 «꼴» 라벨 밑(DOM 차례 뒤) · Design Layout 엔 0
 *   L2 12 인용구 칸 차례(13262 «엉망») = Padding → Gap (패널 라벨 차례)
 *   L3 25·27 도형 개수 칸(바탕 Layout «개수» 줄 칸 id) = Component 쪽 1 · Design Layout 0
 *   L4 14~19 에셋 Layout 절 있음 · Dimensions W·H 살아 있음 · Padding 칸 전부 disabled · «패딩 제외»·«Clip content» 체크 살아 있음
 *   L5 69 벡터 Layout 절 있음
 *   L6 그 밖 블럭(12·14~19·25·27·69 빼고) Layout 절 바이트 = 바탕 · L7 칸 id 다중집합 ⊇ 바탕
 *   (유닛 기대 바뀜 t366-typo S14 «Layout 정렬 슬롯엔 세로만» → 걷힘 = 같은 빨강 커밋)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c7-layout-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { NN, scenes, base, lostIds, openBlock } = require('./_c7-scene.js');
const { judgeAll, lostBad } = require('./_c7-allow.js');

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
  return { layLabels: L.flatMap(lab).concat(L.flatMap((s) => [...s.querySelectorAll('*')].filter((e) => own(e) === 'Gap').map(() => 'Gap'))).filter((x, i, a) => x !== 'Gap' || a.indexOf('Gap') === i), vg: vg.length, vInLayout: L.some((s) => s.contains(v)), vComp: !!vs && isComp(vs), vSec: vs ? vs.getAttribute('data-sec-state') : null,
    afterKkol: !!kkol && !!v && !!(kkol.compareDocumentPosition(v) & Node.DOCUMENT_POSITION_FOLLOWING), iPad: pos('Padding'), iGap: (() => { const e = [...P.querySelectorAll('*')].find((x) => own(x) === 'Gap'); return e ? [...P.querySelectorAll('*')].indexOf(e) : -1; })(), gapSec: (() => { const g = [...P.querySelectorAll('*')].find((e) => own(e) === 'Gap'); const sc = g && g.closest('.prop-section[data-sec]'); return sc ? sc.getAttribute('data-sec-state') : null; })(), all };
};
const ASSETM = () => {
  const P = document.getElementById('panel-right');
  const Ls = [...P.querySelectorAll('.prop-section[data-sec="size"], .prop-section[data-sec="layout"], .prop-section[data-sec="padding"]')]; if (!Ls.length) return { lay: false, wh: [], pad: [] };   // 앱 Layout 묶음 = size·layout·padding 절
  const L = { querySelectorAll: (q) => Ls.flatMap((x) => [...x.querySelectorAll(q)]) };
  const inp = (re) => [...P.querySelectorAll('input')].filter((e) => re.test(e.id));
  const cb = (re) => { const row = [...P.querySelectorAll('.prop-row, label')].find((r) => re.test(r.textContent) && r.querySelector('input[type=checkbox]')); const c = row && row.querySelector('input[type=checkbox]'); return c ? (c.disabled ? 'dis' : 'ok') : 'none'; };
  const secIn = (k) => [...P.querySelectorAll(`.prop-section[data-sec="${k}"] input:not([type=checkbox])`)].filter((e) => e.type === 'number' || e.type === 'text');
  return { lay: true, wh: secIn('size').slice(0, 2).map((e) => (e.id || e.getAttribute('aria-label') || '?') + (e.disabled ? '[dis]' : '')), pad: secIn('padding').map((e) => (e.id || e.getAttribute('aria-label') || '?') + (e.disabled || e.getAttribute('aria-disabled') === 'true' ? '[dis]' : '')), padEx: cb(/패딩 제외/), clip: cb(/Clip content/) };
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
  const d = judgeAll(R, B, NN, skip);
  console.log('L6', d.length ? d.join(' | ') : '0');
  expect.soft(d, '★그 밖 블럭 Layout = 바탕 + 허용 변화 목록(블럭×칸 id×갈래)뿐').toEqual([]);
  const lost = lostIds(R, B, NN);
  /* ★기대 바뀜(②시험 · 지디 12-12) — 사라진 칸 id = 허용 목록(_c7-allow.js LOST_ALLOW: 블럭 × id × 갈래 sha) 밖 0 — ② U2·U4 · R9 칩 고르개 · F5-a */
  expect.soft(lostBad(lost), '★칸 id 사라짐 = 허용 목록 밖 0').toEqual([]);
  });
});
/* 양성 대조 — 허용 목록이 «진짜 밖 바뀜»을 잡는지(목록 밖 한 칸 심은 사본 빨 · 안 심은 R 은 허용 안에서 0) */
test('[양성] 허용 목록 밖 바뀜 하나 심으면 잡힌다 · 목록 밖 블럭의 공백 한 칸도 잡힌다', async () => {
  const B = base(), skip = ['12', ...ASSET, ...SHAPE, '69'];
  expect(judgeAll(R, B, NN, skip), '대조: 심기 전 = 허용 안').toEqual([]);
  const R2 = JSON.parse(JSON.stringify(R)); R2['31'].sec.layout = R2['31'].sec.layout.replace('</div>', '<i id="zz-plant"></i></div>');
  expect(judgeAll(R2, B, NN, skip).join('|'), '심은 칸 id 가 잡힘').toContain('zz-plant');
  const R3 = JSON.parse(JSON.stringify(R)); R3['33'].sec.layout = (R3['33'].sec.layout || '') + ' ';
  expect(judgeAll(R3, B, NN, skip).join('|'), '목록 밖 블럭 33 의 바이트 바뀜이 잡힘').toContain('33:');
  /* ★0.9.14.1 G1(cf09badea) 양성(탑·지디 L6 판) — L6 허용(ALLOW.removed)은 «Layout 조각 글» 단계에만 · L7(LOST_ALLOW · 패널 전체)엔 0 → 정렬 id 일곱 각각 28 패널에서 빼면 L7 빨 7/7 */
  for (const id of ['ss-align-group', 'ss-align-left', 'ss-align-hcenter', 'ss-align-right', 'ss-align-top', 'ss-align-vcenter', 'ss-align-bottom']) {
    const RG1 = JSON.parse(JSON.stringify(R)); RG1['28'].ids = RG1['28'].ids.filter((x) => x !== id);
    const got = lostBad(lostIds(RG1, B, NN));
    console.log(`G1-L7 ${id} → ${JSON.stringify(got)}`);
    expect.soft(got, `L7 = 28 에서 ${id} 뺀 것을 잡음`).toContain(`28:${id}`);
  }
  expect(lostBad(lostIds(R, B, NN)), '대조: 안 뺀 R = L7 사라짐 0').toEqual([]);
  const lostNow = lostIds(R, B, NN);
  expect(lostBad(lostNow), '대조: 심기 전 사라진 id = 허용 안').toEqual([]);
  const R5 = JSON.parse(JSON.stringify(R)); R5['31'].ids = R5['31'].ids.slice(1);
  expect(lostBad(lostIds(R5, B, NN)).join('|'), '허용 밖 사라진 id 는 잡힘').toContain('31:');
  const R4 = JSON.parse(JSON.stringify(R)); R4['09'].sec.layout = R4['09'].sec.layout.replace(/data-order="[^"]*"/, 'data-order="itext"');
  expect(judgeAll(R4, B, NN, skip).join('|'), '허용된 블럭이라도 허용 값 밖(09 data-order)은 잡힘').toContain('09:');
});
});

test('L1·L2 12 인용구 — Layout 에 Gap 0(Marks 로 이사) · 세로 정렬 = Component «꼴» 밑 · Padding → Gap', async ({ page }) => {
  const { errs, r } = await live(page, 'addQuoteBlock()', 'quote-block', QUOTE);
  console.log('L1', JSON.stringify(r));
  expect(r.vg, '[지킴] #qt-valign-group 하나(id 그대로)').toBe(1);
  /* ★기대 바뀜(C8 A a0c34359f · 현빈 13417) — 부호↔글 간격(Gap · #qt-gap-number)이 Layout → Component Marks 로 이사(id·키 무변): Layout 에 Gap 라벨 0 · Gap 은 Marks 절. 세로 정렬 = Component «꼴» 밑은 그대로. */
  expect({ lay: r.layLabels, gapSec: r.gapSec, vInLayout: r.vInLayout, vComp: r.vComp, afterKkol: r.afterKkol }, '★Layout 에 Gap 0 · Gap = Marks(Component) · 세로 정렬 = Component 쪽 «꼴» 밑').toEqual({ lay: [], gapSec: 'special:Marks', vInLayout: false, vComp: true, afterKkol: true });
  expect(r.iPad >= 0 && r.iGap > r.iPad, `★칸 차례 Padding → Gap (Padding ${r.iPad} · Gap ${r.iGap})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [n, add] of ASSET.map((n, i) => [n, ["addAssetBlock('standard')", "addAssetBlock('square')", "addAssetBlock('tall')", "addAssetBlock('wide')", "addAssetBlock('small')", "addAssetBlock('logo')"][i]])) {
  test(`L4 ${n} 에셋 Layout — W·H 살아 · Padding 흐림 · 패딩 제외·Clip 살아`, async ({ page }) => {
    const { errs, r } = await live(page, add, 'asset-block', ASSETM);
    console.log('L4', n, JSON.stringify(r));
    expect.soft(r.lay, '★Layout 절 있음').toBe(true);
    const whOk = n === '19' ? r.wh.length === 2 && !/\[dis\]/.test(r.wh[1]) : r.wh.length === 2 && r.wh.every((s) => !/\[dis\]/.test(s));   // ★기대(탑 261208): 19 로고 W = 바탕부터 disabled(로고 너비 잠금) → H 만 살아 있음
    expect.soft({ wh: whOk, pad: r.pad.length > 0 && r.pad.every((s) => /\[dis\]/.test(s)), padEx: r.padEx, clip: r.clip }, '★W·H 살아 · Padding 전부 disabled · 패딩 제외·Clip 살아').toEqual({ wh: true, pad: true, padEx: 'ok', clip: 'ok' });
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}


