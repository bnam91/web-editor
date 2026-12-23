/* sec-layout-12781.dom.spec.js — 현빈 12781(결정노트 3 · 섹션 Layout (B) 표준 꼴) + 12783 (가) · 시안 layout_v1.23·70 · 탑 판정
 *   새 키 0 · 섹션이 못 받는 칸 = 흐림(disabled + 까닭 title · v1.4 꼴) · id·배선·저장 무변
 *   E1 Alignment(#sec-align-group) · 가로 3 = 옛 단추(sec-align-left/center/right · 그림 = 8910 표준 object-h · 현빈 12935) · ★흐린 세로 3 걷음 = 활성 3 만(현빈 13540 ⑩ · 옛 12783)
 *   E2 Padding = 두 칸 [↔ sec-padx] [↕ 흐림] + 엔드슬롯 «Individual padding» · 켬 = 네 칸 [↔(좌우 한 값 · 왼 자리)·위]/[오른·아래] · 오른·위 흐림 · 아래 = #sec-padb-number(옮김) · 따로 Bottom 줄 0
 *   E3 [지킴] 옮긴 아래 칸 = 옛 배선(섹션 padding-bottom) · 좌우 칸 = 옛 배선(inner padding)
 *   E4 Dimensions 끝 = 📌(sec-pin-btn · 현빈 12942 · 12198 layout_v1.18 · 12781 Component 옮김 되돌림) · 숨은 블럭 줄 = 그 밑  · 섹션 Content 절 0(12939) · Component 탭 = 비어 막힘(12944)
 *   E5 Layout 머리 엔드슬롯 둘 = 슬라이드 모드 · 접기(그 차례)
 *   E6 [지킴] Clip content 그대로 · 패딩 제외 0
 *   E7 현빈 12937 섹션 Templates·Export 처음 = 접힘(전 블럭 · 12777 R7 되돌림) · 머리 단추 = 펼치기
 *   E8 12777 R4(탑 (가)) Layout 칸 라벨→칸 = --ui-space-1 · 글 블럭 줄 38→40 · Stroke·Appearance 손 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/sec-layout-12781.dom.spec.js
 */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'sE1'; window.deselectAll?.(); window.selectSection(s); window.showSectionProperties(s);
  });
  await raf(page);
  return errs;
}
const COMP = ['kind', 'content', 'special'];

test('E1 Alignment = 가로 3 옛 단추 · 활성 3 만(13540 ⑩)', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const g = document.getElementById('sec-align-group'); if (!g) return null;
    return [...g.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => ({ id: b.id || null, dis: b.disabled, why: !!(b.disabled && b.title), sec: g.closest('.prop-section[data-sec]')?.dataset.sec })); });   // ★현빈 13540 ⑩: 보이는 단추만 셈
  expect(r, '★Alignment 한 줄 묶음(#sec-align-group) 없음').not.toBeNull();
  expect(r.map((b) => b.id), '★가로 3 = 옛 id · 흐린 세로 3 걷음(13540 ⑩)').toEqual(['sec-align-left', 'sec-align-center', 'sec-align-right']);   // ★기대 바뀜 현빈 13540 ⑩(옛 12783 (가) 세로 3 null 갈음)
  expect(r.map((b) => b.dis), '★보이는 3 = 모두 활성(13540 ⑩)').toEqual([false, false, false]);   // ★기대 바뀜 현빈 13540 ⑩(옛 세로 3 true)
  expect(r.filter((b) => b.dis).length, '★흐린 단추 0(13540 ⑩ · 옛 «세로 3 = 까닭 title»)').toBe(0);   // ★기대 바뀜 현빈 13540 ⑩: 흐린 세로가 없어 까닭 단언 대상 0
  expect(r[0].sec, '[전제] Layout 절').toBe('layout');
  const svg = await page.evaluate(() => ['sec-align-left', 'sec-align-center', 'sec-align-right'].map((id) => document.querySelector(`#${id} svg path`)?.getAttribute('d')?.slice(0, 10) ?? null));
  expect(svg, '★가로 3 그림 = 8910 표준 바이트(object-h 칠 그림 · 표준 카드 #ss-align-* 와 같음 · 현빈 12935)').toEqual(['M3 2h1.5v1', 'M7.25 2h1.', 'M11.5 2H13']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E2 Padding 두 칸 + Individual — 켬 = 네 칸 · 아래 = sec-padb · 따로 Bottom 줄 0', async ({ page }) => {
  const errs = await scene(page);
  const cells = () => page.evaluate(() => { const slot = document.getElementById('sec-padx-number')?.closest('.ui-lay-slot'); if (!slot) return null;
    return { kind: slot.dataset.slot, shown: [...slot.querySelectorAll('input[type="number"]')].filter((n) => n.getClientRects().length).map((n) => ({ id: n.id || null, dis: window.__dimState(n), why: window.__dimState(n) ? n.title : '' })),   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimState(글·숫자 칸 = readonly + aria-disabled 셋 다 · 그 밖 = disabled · 반쪽 = mixed) */
      btn: slot.querySelector('[data-indiv-btn]')?.getAttribute('aria-label') ?? null, padbIn: slot.contains(document.getElementById('sec-padb-number')),
      padbRows: document.querySelectorAll('#panel-right #sec-padb-number').length }; });
  const a = await cells();
  expect(a && a.kind, '★Padding = 표준 패딩 묶음(pad-indiv)').toBe('pad-indiv');
  expect(a.shown, '★접힘 = [↔ sec-padx] [↕ 흐림 · 까닭]').toEqual([{ id: 'sec-padx-number', dis: false, why: '' }, { id: null, dis: true, why: '섹션은 위 패딩이 없어요 — 아래는 개별 패딩에서' }]);
  expect([a.btn, a.padbIn, a.padbRows], '★엔드슬롯 Individual padding · 아래 칸 = 그 묶음 안 하나(따로 Bottom 줄 0)').toEqual(['Individual padding', true, 1]);
  await page.click('#panel-right .ui-lay-slot[data-slot="pad-indiv"] [data-indiv-btn]'); await raf(page);
  const b = await cells();
  const LR = '섹션 좌우는 한 값 — ↔ 칸';
  expect(b.shown, '★켬 = 네 칸 [↔(좌우 한 값 · 왼 자리)·위]/[오른·아래] · 오른·위 흐림 · 아래 = sec-padb').toEqual([
    { id: 'sec-padx-number', dis: false, why: '' }, { id: null, dis: true, why: '섹션은 위 패딩이 없어요' }, { id: null, dis: true, why: LR }, { id: 'sec-padb-number', dis: false, why: '' }]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E3 [지킴] 옮긴 아래 칸 · 좌우 칸 = 옛 배선', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const b = document.querySelector('#panel-right [data-indiv-btn]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
  await raf(page);
  for (const [id, v] of [['sec-padb-number', '40'], ['sec-padx-number', '24']]) { await page.fill(`#${id}`, v); await page.press(`#${id}`, 'Enter'); await raf(page); }
  const r = await page.evaluate(() => { const s = document.getElementById('sE1'), i = s.querySelector('.section-inner'); return { b: s.style.paddingBottom, x: i.style.paddingLeft }; });
  expect(r, '★아래 = 섹션 padding-bottom · 좌우 = inner padding-left(옛 배선)').toEqual({ b: '40px', x: '24px' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E4 Dimensions 끝 = 📌(sec-pin-btn · 현빈 12942 · 12198 layout_v1.18) · 섹션 Content 절 0(12939)', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const row = document.getElementById('sec-height-value').closest('.ui-s2-main');
    return { end: [...row.querySelectorAll(':scope > button')].map((b) => b.id), ratio: !!document.getElementById('sec-ratio'), hidRow: !!document.getElementById('sec-pin-hidden-row')?.closest('.prop-section:is([data-sec="size"],[data-sec="layout"])'),   /* ★기대 바뀜(dstd 켬 · size 절 = Layout 한 절로 합침) */
     
      comp: [...document.querySelectorAll('#panel-right .prop-section[data-sec="content"], #panel-right .prop-section[data-sec="kind"]')].length,
      tab: (() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); return b ? { dis: b.disabled, why: b.title } : null; })() }; });
  expect([r.end, r.ratio], '★Dimensions 끝 = 📌 하나(사슬 없음)').toEqual([['sec-pin-btn'], false]);
  expect(r.hidRow, '★숨은 블럭 줄 = Dimensions 바로 밑(Size 절 · layout_v1.10)').toBe(true);
  expect(r.comp, '★섹션 Content·kind 절 0(현빈 12939)').toBe(0);
  expect(r.tab, '★Component 탭 = 비어 막힘(현빈 12944 · Component 없는 다른 블럭과 같은 꼴 = disabled + COMP_NONE_WHY)').toEqual({ dis: true, why: 'This block has no Component settings' });   // ★기대 바뀜(train 영어 낱말 빚 · c36ed65dc → 226da7816 · 지디 판 · 탑 261215 · 옛 «이 블럭은 Component 칸이 없어요»)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E5 Layout 머리 엔드슬롯 = 슬라이드 모드 · 접기', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const head = document.getElementById('sec-padx-number').closest('.prop-sec-group')?.querySelector(':scope > .prop-sec-head');
    return head ? [...head.querySelectorAll(':scope > button')].map((b) => (b.classList.contains('ui-lay-slide') ? 'slide' : b.hasAttribute('data-fold-for') ? 'fold' : b.className)) : null; });
  expect(r, '★Layout 묶음 머리 = [슬라이드 · 접기]').toEqual(['slide', 'fold']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E6 [지킴] Clip content 그대로 · 패딩 제외 0', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => ({ clip: document.getElementById('sec-clip-content')?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, fb: document.querySelectorAll('#panel-right [id$="-fullbleed-toggle"]').length }));
  /* 근거 = js/dstd/apply.js FAMILY(파일럿 글·에셋·도형만 켬 · 현빈 261223) — frame(섹션) 켬 = padding 절이 Layout 한 절로 합침(clip = layout) · 끔 = 옛 padding 절(켬 시절 전 b32a933d1^) */
  const fOn = await page.evaluate(() => !!window.dstdApply?.FAMILY?.frame);
  expect(r).toEqual({ clip: fOn ? 'layout' : 'padding', fb: 0 });
 
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E7 현빈 12937 — 섹션 Templates·Export 처음 = 접힘(전 블럭 · 12777 R7 «펼침» 되돌림) · 머리 단추 = 펼치기', async ({ page }) => {
  const errs = await scene(page);
  const st = () => page.evaluate(() => ['sec-tpl', 'sec-export'].map((k) => ({ k, shown: !!document.getElementById(`${k}-form`)?.getClientRects().length, exp: document.getElementById(`${k}-toggle`)?.getAttribute('aria-expanded') ?? null })));
  expect(await st(), '★처음 = 두 폼 접힘(머리만)').toEqual([{ k: 'sec-tpl', shown: false, exp: 'false' }, { k: 'sec-export', shown: false, exp: 'false' }]);
  await page.locator('#sec-export-toggle').click(); await raf(page);
  expect((await st())[1], '★머리 단추 = 펼치기').toEqual({ k: 'sec-export', shown: true, exp: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E8 12777 R4 — Layout 칸 라벨→칸 = --ui-space-1(layout_v1.13 ③ · v1.14 · 탑 (가)) · 글 블럭 줄 40 · Stroke·Appearance 손 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const s = document.getElementById('sE1'); window.selectSection(s); window.addTextBlock('body');
    const tb = [...s.querySelectorAll('.text-block')].pop(); window.deselectAll?.(); window.selectBlock?.(tb.id); window.showTextProperties(tb); });
  await raf(page);
  const r = await page.evaluate(() => { const tok = (n) => { const d = document.createElement('div'); d.style.width = `var(${n})`; document.body.appendChild(d); const w = getComputedStyle(d).width; d.remove(); return w; };
    const lay = document.querySelector('#panel-right .ui-layout [data-field="layout-w"]')?.closest('.ui-s2-cell'), oth = document.querySelector('#panel-right .ui-appearance .ui-s2-cell, #panel-right .ui-stroke2 .ui-s2-cell');
    /* 표준(카탈로그 sections/section-layout@main.json) 이 그렇게 정함 — 절 Layout · 행 rid dimensions(mol-wh · 줄 위 라벨) · 깃발 켬 판은 옮긴 칸의 옛 줄이 껍데기(display:contents)라 줄 = 표준 행 · 끔 판 옛 .ui-s2-main 그대로 */
    const row = lay?.closest('.prop-std [data-rid="dimensions"]') || lay?.closest('.ui-s2-main');
    return { lay: lay && getComputedStyle(lay).rowGap, s1: tok('--ui-space-1'), oth: oth ? getComputedStyle(oth).rowGap : null, s05: tok('--ui-space-0_5'), rowH: row ? Math.round(row.getBoundingClientRect().height) : null }; });
  expect(r.lay, '★Layout 칸 라벨→칸 = --ui-space-1').toBe(r.s1);
  /* 8910 layout · rid dimensions · 앱 실측 41(고친 손 인텔 측정 · 행 라벨 11px 뒤) — 글 깃발 켬 판(표준 행) = 41 · 끔 판 옛 40 */
  const dimStd = await page.evaluate(() => !!document.querySelector('#panel-right .prop-std [data-rid="dimensions"]'));
  expect(r.rowH, '★글 블럭 Layout 줄 높이 = 40(표준 · 옛 38 · 켬 = 표준 행 41)').toBe(dimStd ? 41 : 40);
  expect(r.oth === null || r.oth === r.s05, `[지킴] Stroke·Appearance 칸 = --ui-space-0_5 그대로(${r.oth})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
