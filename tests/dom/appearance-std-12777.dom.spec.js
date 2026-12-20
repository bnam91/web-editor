/* appearance-std-12777.dom.spec.js — 12777 진짜 차 R3·R3b·R3c(대성 real-diff 앱 C 553197aee ↔ 표준 8910 bb01446 · 탑 차례 3 · grad 몫)
 *   근거 = 시안 판 이름 appearance_v1(현빈 11848 «정본 꼴 = FigCraft Opacity | Corner radius · 못 받는 칸 = 흐림») ~ appearance_v1.5(현빈 12385 · 시트 407)
 *   표준 꼴 = Appearance 몸 한 줄: [Opacity 칸][Corner radius 칸][모서리 따로 단추] · 칸 = 작은 라벨 위 · 숫자 칸 아래 · 한 줄(nowrap)
 *   A1 범위 24 블럭(01~08 · 10~13 · 14~19 · 23 · 24 · 26 · 28 · 34 · 69) — 한 줄 안에 Opacity·Corner radius 칸 + 모서리 단추(같은 줄 · 칸 위 = 같은 높이)
 *   A2 칸 = 라벨 위(라벨 아래 끝 ≤ 숫자 칸 위 끝)
 *   A3 반지름 못 받는 블럭(앱 줄에 Opacity 하나뿐이던 16: 01~05 07 08 10~13 23 24 26 34 69) = Corner radius 칸·모서리 단추 흐림(aria-disabled · 까닭 title · 새 키 0)
 * 빨강 기대(바탕 6a9b49014 · 2e66efaca 는 시험만 더함): A1(앱 = Opacity 하나 · 에셋·프레임 = 두 줄) · A2(라벨 옆) · A3(칸 없음) 빨강.
 *   증명 = 인텔 lockrun 6a9b49014(at2) 24 failed(로그 [A] 01 {"op":true,"rad":false,…,"rowH":24} · [A] 14 {…"rad":true,"btn":true,"sameRow":false,…,"rowH":52}) · A 28 = 16:14 다시(프레임 고르기 고침 뒤 rowH 52 빨강) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const R_ONLY = ['11'];   // 238행 말풍선 — 반지름 칸만 삶
const NO_R = ['01', '02', '03', '04', '05', '07', '08', '10', '11', '12', '13', '23', '24', '26', '34', '69'];
const BLOCKS = [
  ['01', "addTextBlock('h1')", 'text-block'], ['02', "addTextBlock('h2')", 'text-block'], ['03', "addTextBlock('h3')", 'text-block'],
  ['04', "addTextBlock('body')", 'text-block'], ['05', "addTextBlock('caption')", 'text-block'], ['06', "addTextBlock('label')", 'text-block'],
  ['07', "addTextBlock('bullet')", 'text-block'], ['08', 'addBlankTextBlock()', 'text-block'], ['10', 'addIconTextBlock()', 'icon-text-block'],
  ['11', "addSpeechBubbleBlock('left')", 'text-block'], ['12', 'addQuoteBlock()', 'quote-block'], ['13', "addLinerBlock('arc-up')", 'text-block'],
  ['14', "addAssetBlock('standard')", 'asset-block'], ['15', "addAssetBlock('square')", 'asset-block'], ['16', "addAssetBlock('tall')", 'asset-block'],
  ['17', "addAssetBlock('wide')", 'asset-block'], ['18', "addAssetBlock('small')", 'asset-block'], ['19', "addAssetBlock('logo')", 'asset-block'],
  ['23', "addShapeBlock('line')", 'shape-block'], ['24', "addShapeBlock('arrow')", 'shape-block'], ['26', "addShapeBlock('polygon')", 'shape-block'],
  ['28', 'addFrameBlock()', 'frame-block'], ['34', 'addGapBlock(undefined,{asSibling:true})', 'gap-block'], ['69', 'addVectorBlock()', 'vector-block'],
];

async function scene(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.' + cls));
    await (0, eval)('window.' + add);
    const nw = [...document.querySelectorAll('.' + cls)].filter((e) => !before.has(e));
    const sel = nw.find((e) => e.classList.contains('selected'));   // 프레임 = 더하면 스스로 골라 패널을 연다(새 섹션엔 기본 프레임이 따로 하나 · appearance-opacity-e2e 와 같은 고르기)
    if (sel) return;
    const b = nw[0]; b.id = b.id || 'ax';
    window.deselectAll(); window.selectBlock(b.id);
  }, { add, cls });
  await page.waitForSelector('#panel-right .prop-section[data-sec="appearance"] .ui-appearance', { state: 'attached' });
  return errs;
}
const look = (page) => page.evaluate(() => {
  const ap = document.querySelector('#panel-right .prop-section[data-sec="appearance"] .ui-appearance');
  const row = ap?.querySelector(':scope > .ui-s2-main');
  const cells = row ? [...row.querySelectorAll(':scope > .ui-s2-cell')] : [];
  const lab = (c) => (c.querySelector(':scope > span')?.textContent || '').trim();
  const op = cells.find((c) => lab(c) === 'Opacity'), rad = cells.find((c) => lab(c) === 'Corner radius');
  const btn = row?.querySelector(':scope > .prop-chain-btn[id$="-corners"]');
  const R = (e) => e?.getBoundingClientRect();
  const inRad = rad?.querySelector('input'), sp = (c) => R(c?.querySelector(':scope > span')), inp = (c) => R(c?.querySelector('.prop-icon-input'));
  return { op: !!op, rad: !!rad, btn: !!btn, sameRow: !!(op && rad && Math.abs(R(op).top - R(rad).top) < 1 && (!btn || R(btn).top < R(op).bottom)),
    labelAbove: !!(op && rad && sp(op).bottom <= inp(op).top + 0.5 && sp(rad).bottom <= inp(rad).top + 0.5),
    radDim: !!(inRad && (inRad.disabled || inRad.getAttribute('aria-disabled') === 'true') && (inRad.title || rad.title || inRad.closest('[title]')?.title)),
    btnDim: btn?.getAttribute('aria-disabled') === 'true', rowH: R(row)?.height ?? null };
});

for (const [nn, add, cls] of BLOCKS) {
  test(`A ${nn} — Appearance 한 줄 [Opacity | Corner radius | 모서리] · 라벨 위${NO_R.includes(nn) ? ' · 반지름 흐림' : ''}`, async ({ page }) => {
    const errs = await scene(page, add, cls);
    const r = await look(page);
    console.log('[A]', nn, JSON.stringify(r));
    expect(r, '★A1 한 줄 안에 Opacity·Corner radius 칸 + 모서리 단추').toEqual(expect.objectContaining({ op: true, rad: true, btn: true, sameRow: true }));
    expect(r.labelAbove, '★A2 칸 = 작은 라벨 위 · 숫자 칸 아래').toBe(true);
    /* 238행(c0264d9e7) 뜻 바뀜 — 말풍선(11)은 Corner radius 칸 삶 · 모서리 단추는 흐림 그대로 */
    if (R_ONLY.includes(nn)) expect({ radDim: r.radDim, btnDim: r.btnDim }, '★A3 말풍선 = Corner radius 칸 삶 · 모서리 단추 흐림(238행)').toEqual({ radDim: false, btnDim: true });
    else if (NO_R.includes(nn)) expect({ radDim: r.radDim, btnDim: r.btnDim }, '★A3 반지름 못 받는 블럭 = Corner radius 칸·모서리 단추 흐림(aria-disabled · 까닭)').toEqual({ radDim: true, btnDim: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
