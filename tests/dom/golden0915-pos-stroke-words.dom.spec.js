/* golden0915-pos-stroke-words.dom.spec.js — 0.9.15 정답지: Design 표준 Stroke 절 낱말(지디 261213 00:2x 목록 · Dash = 보이는 글 Dash · title/aria Dash length 01:0x · 만든 손 ≠ 시험 손 · 고침 = 네갭)
 *   ★지금 앱(train d87239cbc)엔 빨이 맞음(시험 먼저 · 앱 손 0) · 근거 CMP-S1-S1c-미카사(Stroke ❌ 라벨 «위치·굵기» · 팝오버 «면별 굵기·뾰족/깎음/둥글게·Miter 각도» 한글 섞임)
 *   부품 = js/props/_stroke-section.js 한 벌(strokeSectionHTML · strokePopHTML · sidesSlot · endsSlotHTML) → 도형(사각·선)·프레임 세 장면이면 공용 낱말 전부 닿음
 *   읽기만(누름 0): 팝오버·면별 슬롯은 숨은 채 DOM 에 있음 → 글·title·aria 를 바로 읽음(장면 흔들림 0) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const HAN = /[가-힣]/;

/* 절 안 글·이름 뽑기 — p = 접두(shape-stroke · ss-stroke) */
const words = (page, p) => page.evaluate((p) => {
  const $ = (s) => document.querySelector(s), t = (e) => (e ? e.textContent.trim() : null), at = (e, a) => (e ? e.getAttribute(a) : null);
  const ui = document.getElementById(`${p}-align`)?.closest('.ui-stroke'), pop = document.getElementById(`${p}-pop`), sb = document.getElementById(`${p}-sides-btn`);
  const names = (f) => [...(pop?.querySelectorAll(`.ui-stroke-pop-btns[data-field="${f}"] button`) || [])].map((b) => (at(b, 'aria-label') || t(b)));
  const di = pop?.querySelector('[data-field="stroke-dash"] input');
  const opts = (s) => [...(s?.options || [])].map((o) => o.textContent.trim());
  return {
    caps: [...(ui?.querySelectorAll('.ui-s2-cell > span') || [])].map(t),
    alignAria: at(document.getElementById(`${p}-align`), 'aria-label'),
    align: opts(document.getElementById(`${p}-align`)),
    weightTitle: at(ui?.querySelector('[data-field="stroke-width"] .prop-xy-label'), 'title'),
    weightAria: at(ui?.querySelector('[data-field="stroke-width"] input'), 'aria-label'),
    styleAria: at(pop?.querySelector('[data-field="stroke-style"]'), 'aria-label'),
    custom: (() => { const c = document.querySelector(`#${p}-sides [data-edge-preset="custom"]`); return c && { aria: at(c, 'aria-label'), title: at(c, 'title') }; })(),
    more: at(document.getElementById(`${p}-more`), 'aria-label'),
    popAria: at(pop, 'aria-label'), popTitle: t(pop?.querySelector('.ui-stroke-pop-title')),
    popLabels: [...(pop?.querySelectorAll('.prop-label') || [])].map(t),
    style: opts(pop?.querySelector('[data-field="stroke-style"]')),
    cap: names('stroke-cap'), join: names('stroke-join'), dash: di && { aria: at(di, 'aria-label'), title: at(di, 'title'), off: at(di, 'aria-disabled') === 'true' },
    sides: sb && { aria: at(sb, 'aria-label'), title: at(sb, 'title') },
    start: opts(document.getElementById(`${p}-start`)), end: opts(document.getElementById(`${p}-end`)),
    startAria: at(document.getElementById(`${p}-start`), 'aria-label'),
  };
}, p);
const open = async (page, add, cls) => { const errs = await openBlock(page, add, cls); await rpTab(page, 'design'); return errs; };

test('ST1 도형 사각 Stroke — Position/Weight · Inside/Center/Outside · Stroke settings · 팝오버 Style·Dash·Gap·Dash cap·Join·Miter angle · Cap·Join 값 · Per-side weight', async ({ page }) => {
  const errs = await open(page, "addShapeBlock('rectangle')", 'shape-block');
  const w = await words(page, 'shape-stroke');
  expect(w.align.length, '[전제] #shape-stroke-align 있음(Stroke 절 그려짐)').toBeGreaterThan(0);
  expect.soft(w.caps, '★줄 캡션 = Position · Weight').toEqual(['Position', 'Weight']);
  expect.soft(w.alignAria, '★위치 고르개 aria = Position').toBe('Position');
  expect.soft(w.align, '★위치 값 = Inside · Center · Outside').toEqual(['Inside', 'Center', 'Outside']);
  expect.soft(w.weightTitle, '★굵기 아이콘 title = Weight').toBe('Weight');
  expect.soft(w.weightAria, '★굵기 입력 aria = Weight(지디 02:4x)').toBe('Weight');
  expect.soft(w.styleAria, '★스타일 고르개 aria = Style(지디 02:4x)').toBe('Style');
  expect.soft(w.custom, '★면별 프리셋 «사용자» = aria·title Custom(지디 02:4x)').toEqual({ aria: 'Custom', title: 'Custom' });
  expect.soft([w.more, w.popAria, w.popTitle], '★팝오버 머리 = Stroke settings(⫶ aria · 창 aria · 머리 글)').toEqual(['Stroke settings', 'Stroke settings', 'Stroke settings']);
  for (const l of ['Style', 'Dash', 'Gap', 'Dash cap', 'Join', 'Miter angle']) expect.soft(w.popLabels, `★팝오버 줄 라벨 «${l}»(지금: ${w.popLabels.join(' / ')})`).toContain(l);
  expect.soft(w.dash?.aria, '★Dash 칸 aria = Dash length(보이는 글 Dash · 지디 01:0x)').toBe('Dash length');
  if (!w.dash?.off) expect.soft([null, 'Dash length'], '★Dash 칸 title = 없음 또는 Dash length(막힘이면 title = 까닭이라 셈 밖)').toContain(w.dash?.title ?? null);
  expect.soft(w.style.slice(0, 2), '★스타일 값 = Solid · Dashed(SVG 블럭)').toEqual(['Solid', 'Dashed']);
  expect.soft(w.cap, '★Cap 값 = None · Square · Round').toEqual(['None', 'Square', 'Round']);
  expect.soft(w.join, '★Join 값 = Miter · Bevel · Round').toEqual(['Miter', 'Bevel', 'Round']);
  expect.soft(w.sides, '★면별 단추 = aria·title «Per-side weight»').toEqual({ aria: 'Per-side weight', title: 'Per-side weight' });
  expect.soft([...w.caps, ...w.align, w.alignAria, w.weightTitle, ...w.popLabels, ...w.style, ...w.cap, ...w.join, w.sides?.aria].filter((x) => x && HAN.test(x)), '★Stroke 절·팝오버 보이는 글·이름 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('ST2 도형 선 Stroke 끝점 — Ends 값 None·Round·Square·Line arrow·Triangle arrow·Reversed triangle·Circle·Diamond', async ({ page }) => {
  const errs = await open(page, "addShapeBlock('line')", 'shape-block');
  const w = await words(page, 'shape-stroke');
  expect(w.start.length, '[전제] #shape-stroke-start 있음(선 = 끝점 슬롯)').toBeGreaterThan(0);
  const ENDS = ['None', 'Round', 'Square', 'Line arrow', 'Triangle arrow', 'Reversed triangle', 'Circle', 'Diamond'];
  expect.soft(w.start, '★시작 끝 값 = Ends 여덟').toEqual(ENDS);
  expect.soft(w.end, '★끝 끝 값 = Ends 여덟').toEqual(ENDS);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('ST3 프레임 Stroke — 스타일 값 Solid·Dashed·Dotted(CSS 테두리 블럭)', async ({ page }) => {
  const errs = await open(page, 'window.addFrameBlock()', 'frame-block');
  const w = await words(page, 'ss-stroke');
  expect(w.align.length, '[전제] #ss-stroke-align 있음(프레임 Stroke 절)').toBeGreaterThan(0);
  expect.soft(w.style, '★스타일 값 = Solid · Dashed · Dotted').toEqual(['Solid', 'Dashed', 'Dotted']);
  expect.soft(w.caps, '★줄 캡션 = Position · Weight').toEqual(['Position', 'Weight']);
  expect.soft(w.align, '★위치 값 = Inside · Center · Outside').toEqual(['Inside', 'Center', 'Outside']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
