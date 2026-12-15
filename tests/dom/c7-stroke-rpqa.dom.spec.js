/* c7-stroke-rpqa.dom.spec.js — C7 ⑤ Stroke 짝 빨강(고친 손 쟝 · 짠 손 fill · 짝 바꿈 13086 · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C6b c9d88cc35
 *   S1 06 태그 Stroke 절 생김 = 04 Stroke 절 꼴(prop-text-template.js:324 — 컨트롤 여는 태그 다중집합 · 값·checked·블럭 id 걷고)
 *   S2 다른 글 블럭(01~05 · 07~13) Stroke 절 바이트 = 바탕 · S3 칸 id 다중집합 ⊇ 바탕
 *   S4 표 칸 Stroke(쟝 13320 덧) = 공용 strokeSectionHTML(noColor · noAlign · widthId tblc-bd-number · max 12):
 *      S4a 칸 하나 — Stroke 절 = 굵기 부품([data-field=stroke-width] 안 #tblc-bd-number max 12) · 슬라이더 0 · 색 줄 0 · 위치 select 0
 *      S4b 숫자 4 → 그 칸 --tc-bd 4px · 렌더러가 읽음(계산된 테두리 굵기 바뀜) · S4c 두 칸 굵기 다름 = 빈 칸 + placeholder «Mixed»
 *   S5 카드 고름 Stroke(쟝 덧) = 공용 꼴: S5a 굵기 #cvbsel-border-w = [data-field=stroke-width] 안 · 색 #cvbsel-border 줄 = Stroke 절 안 · 위치 칸 0 · 슬라이더 0
 *      S5b 바꾸면 카드 테두리 computed 바뀜 · S5c 여러 카드 굵기 다름 = 빈 칸 + «Mixed»([지킴] 바탕부터)
 *   (유닛: _text-golden-judge label 상태 Stroke 절 J8 · cvb-card-inline 하네스 _stroke-section 더블 한 줄 — 바탕엔 그 import 없어 «못 찾음» 25 빨강 = 쟝 고침이 import 넣으면 초록 · 표 칸 유닛 바뀜 0 = 쟝 실측)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c7-stroke-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { NN, scenes, base, lostIds } = require('./_c7-scene.js');
const { lostBad, judgeSec } = require('./_c7-allow.js');   // 옛 빚 10 — LOST_ALLOW 판정 한 벌 · C7 바이트 = SEC_ALLOW(지디 판 261216)

const R = {};
test.describe.serial('C7 장면 · 판정(장면 R 공유 = 한 일꾼 · 판정 = 한 test 안 단계마다 expect.soft)', () => {
scenes(test, R);
/* 꼴 = 컨트롤(input·select·button·option) 여는 태그에서 값·checked·selected·style 을 걷은 다중집합 */
const shape = (h) => (h.match(/<(input|select|button|option)\b[^>]*>/g) || []).map((t) => t.replace(/\s(value|checked|selected|style|aria-pressed)(="[^"]*")?/g, '')).sort();

test('[판정] 바탕 대조 — 단계마다 expect.soft(빨강 하나가 뒤 단계를 안 가림)', async () => {
  await test.step('S1 06 태그 Stroke 절 = 04 Stroke 꼴', async () => {
  const a = R['06'].sec.stroke || '', b = R['04'].sec.stroke || '';
  console.log('S1', JSON.stringify({ has06: !!a, has04: !!b, n06: shape(a).length, n04: shape(b).length }));
  expect.soft(!!b, '전제: 04 Stroke 절 있음').toBe(true);
  expect.soft(!!a, '★06 태그 Stroke 절 있음').toBe(true);
  expect.soft(shape(a), '★06 Stroke 꼴 = 04').toEqual(shape(b));
  });
  await test.step('S2 다른 글 블럭 Stroke 바이트 = 바탕 · S3 칸 id ⊇ 바탕', async () => {
  /* ★바탕 다시 뜸(C7_BASE_WRITE=1 · 돌리는 손 한 번 · 고친 판): 다른 글 블럭 Stroke 바이트 = 현빈 13540 ⑨(Stroke 절 늘 펼침 · 굵기 칸 하한 0)로 바뀜
     · 10·11 = 281(S0-B 새 Stroke 키 · 지디 r1 수렴) · 13 라이너 = 13540 ② — 자(fixtures/c7-base.json)만 다시 뜨고 단언 그대로 */
  const B = base();
  const no = (h) => (h || '').replace(/ data-order="[^"]*"/g, '');   // ★기대 바뀜(탑·comp3 261208 · 13264 L4 · comp3 084f3e101): panel 'quote' 예외표 → _panel-frame.js:101 이 그 패널 모든 절에 data-order 붙임(Stroke 몸·머리 손 0) — 그 속성만 빼고 대조
  /* ★기대 바뀜(C7 근거표 C7-STROKE-TYPO-BASIS-f5.md · 지디 판 261216) — 바탕 핀 그대로 · 바뀜은 _c7-allow.js SEC_ALLOW.stroke(블럭×갈래×sha · 09·10·11·13 새 절 = 칸 id 못 박음) 안에서만 */
  const d = NN.filter((n) => +n <= 13 && n !== '06').flatMap((n) => judgeSec('stroke', n, no(B[n].sec.stroke), no(R[n].sec.stroke)));
  console.log('S2', d.join(',') || '0');
  expect.soft(d, '★다른 글 블럭 Stroke 바이트 = 바탕').toEqual([]);
  const lost = lostIds(R, B, NN);
  /* ★기대 바뀜(옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216) — 사라진 칸 id = _c7-allow.js LOST_ALLOW(지디 12-12 승인 · c7-layout L7 과 같은 문) 밖 0 · 바이트 판정(위 단계)은 손 0 */
  expect.soft(lostBad(lost), '★칸 id 사라짐 = 허용 목록 밖 0').toEqual([]);
  });
});
});

/* ── S4 표 칸 Stroke(쟝 13320) — table-unify-cell-panel setup 꼴 ── */
const { bootApp } = require('./_root-harness.js');
async function tbl(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y']] }); window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id); });
  return errs;
}
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);
const setNum = async (page, id, v) => { await page.fill(`#${id}`, String(v)); await page.press(`#${id}`, 'Enter'); };
const bdOf = (page, r, c) => page.evaluate(([r, c]) => { const t = window.__b.querySelector(`tbody tr:nth-child(${r}) td:nth-child(${c})`); const cs = getComputedStyle(t);
  return { v: t.style.getPropertyValue('--tc-bd').trim(), w: ['Top', 'Right', 'Bottom', 'Left'].map((k) => cs[`border${k}Width`]).join(' ') }; }, [r, c]);

test('S4a·S4b 표 칸 Stroke = 공용 굵기 부품(슬라이더·색·위치 0 · max 12) · 숫자 → --tc-bd · 렌더러 읽음', async ({ page }) => {
  const errs = await tbl(page);
  await td(page, 1, 2).click();
  await expect(page.locator('#tblc-bd-number')).toHaveCount(1);
  const r = await page.evaluate(() => { const S = document.querySelector('#panel-right .prop-section[data-sec="stroke"]'), n = document.getElementById('tblc-bd-number');
    return { inPart: !!n.closest('[data-field="stroke-width"]'), inStroke: !!S && S.contains(n), max: n.max, range: S.querySelectorAll('input[type=range]').length,
      color: S.querySelectorAll('.prop-color-row, input[type=color]').length, align: S.querySelectorAll('[data-field="stroke-align"]').length }; });
  console.log('S4a', JSON.stringify(r));
  expect(r, '★표 칸 Stroke = 공용 굵기 부품 · 슬라이더 0 · 색 줄 0 · 위치 0 · max 12').toEqual({ inPart: true, inStroke: true, max: '12', range: 0, color: 0, align: 0 });
  const b0 = await bdOf(page, 1, 2);
  await setNum(page, 'tblc-bd-number', 4);
  const b1 = await bdOf(page, 1, 2);
  console.log('S4b', JSON.stringify({ b0, b1 }));
  expect(b1.v, '[지킴] 그 칸 --tc-bd = 4px(키 그대로)').toBe('4px');
  expect(b1.w, '[지킴] 렌더러가 --tc-bd 를 읽음(계산된 테두리 굵기 바뀜)').not.toBe(b0.w);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S4c 표 칸 두 칸 굵기 다름 = 빈 칸 + «Mixed»', async ({ page }) => {
  const errs = await tbl(page);
  await td(page, 1, 1).click();
  await setNum(page, 'tblc-bd-number', 4);
  await td(page, 2, 3).click({ modifiers: ['ControlOrMeta'] });
  const n = page.locator('#tblc-bd-number');
  await expect(n, '★여러 칸 굵기 다름 = 빈 칸').toHaveValue('');
  await expect(n, '★placeholder «Mixed»(공용 부품 꼴)').toHaveAttribute('placeholder', 'Mixed');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── S5 카드 고름 Stroke(쟝 덧) — card-unify-panel setup·pickCards 꼴 그대로 ── */
const { waitStableRect } = require('./_root-harness.js');
const { clickCard } = require('./_card-click.js');
const SEC5 = `<div class="section-block" id="sP" data-section="1" data-name="sP"><div class="section-hitzone"></div><div class="section-inner" id="innerP">
  <div id="slotP"></div></div></div>`;
const CARDS5 = Array.from({ length: 4 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: '' }));
async function cards(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([sec, cs]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    c.insertAdjacentHTML('beforeend', sec); const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 2, gridRows: 2, cards: cs });
    made.block.id = 'cvb_c7s'; document.getElementById('slotP').replaceWith(made.row); window.applyZoom?.(100); window.rebindAll?.(); window.deselectAll?.();
    window.renderCanvas(made.block); made.block.scrollIntoView({ block: 'center' }); return made.block.id; }, [SEC5, CARDS5]);
  await page.waitForFunction((x) => document.querySelectorAll(`#${x} [data-cvb-card-idx]`).length === 4, id);
  await waitStableRect(page, `#${id} [data-cvb-card-idx="0"]`);
  return { id, errs };
}
async function pick(page, id, idxs) {
  await clickCard(page, id, (idxs[0] + 1) % 4);
  await page.waitForFunction((x) => document.getElementById(x).classList.contains('selected'), id);
  await clickCard(page, id, idxs[0]);
  for (const i of idxs.slice(1)) await clickCard(page, id, i, ['Meta']);
  await page.waitForFunction(() => !!document.getElementById('cvbsel-border-w'), null, { timeout: 3000 });
}
const cardBd = (page, id, i) => page.evaluate(([x, i]) => { const e = document.querySelector(`#${x} [data-cvb-card-idx="${i}"]`); return [e, ...e.querySelectorAll('*')].map((n) => { const c = getComputedStyle(n); return ['Top', 'Right', 'Bottom', 'Left'].map((k) => c[`border${k}Width`]).join(' ') + '|' + c.outlineWidth + '|' + c.boxShadow; }).join(';'); }, [id, i]);   // 카드 테두리 그리는 요소가 겉·속 어디든(렌더러 읽음)

test('S5a·S5b 카드 고름 Stroke = 공용 꼴(굵기·색 · 위치 0 · 슬라이더 0) · 바꾸면 카드 테두리 computed 바뀜', async ({ page }) => {
  const { id, errs } = await cards(page);
  await pick(page, id, [0]);
  const r = await page.evaluate(() => { const S = document.querySelector('#panel-right .prop-section[data-sec="stroke"]'), w = document.getElementById('cvbsel-border-w'), c = document.getElementById('cvbsel-border-hex') || document.getElementById('cvbsel-border');
    return { wPart: !!w && !!w.closest('[data-field="stroke-width"]'), wIn: !!S && !!w && S.contains(w), cIn: !!S && !!c && S.contains(c), align: S ? S.querySelectorAll('[data-field="stroke-align"]').length : -1, range: S ? S.querySelectorAll('input[type=range]').length : -1 }; });
  console.log('S5a', JSON.stringify(r));
  expect.soft(r, '★카드 Stroke = 공용 꼴(굵기 = stroke-width 부품 · 색 = Stroke 절 · 위치 0 · 슬라이더 0)').toEqual({ wPart: true, wIn: true, cIn: true, align: 0, range: 0 });
  const a = await cardBd(page, id, 0);
  await page.fill('#cvbsel-border-w', '4'); await page.press('#cvbsel-border-w', 'Enter');
  await expect.poll(() => cardBd(page, id, 0), { message: '[지킴] 굵기 바꾸면 카드 테두리 computed 바뀜' }).not.toBe(a);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('S5c 여러 카드 굵기 다름 = 빈 칸 + «Mixed»', async ({ page }) => {
  const { id, errs } = await cards(page);
  await pick(page, id, [0]);
  await page.fill('#cvbsel-border-w', '4'); await page.press('#cvbsel-border-w', 'Enter');
  await pick(page, id, [0, 1]);
  const n = page.locator('#cvbsel-border-w');
  await expect.soft(n, '★굵기 다름 = 빈 칸').toHaveValue('');
  await expect.soft(n, '★placeholder «Mixed»').toHaveAttribute('placeholder', 'Mixed');
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
