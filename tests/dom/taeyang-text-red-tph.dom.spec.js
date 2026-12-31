/* taeyang-text-red-tph — 태양 글 01~13 가지(0a31fe206 · 커밋 다섯) 줄마다 빨 시험 · jihye-탑-h(시험 손 · 쓴 이 아님 · 261230)
 * 기대 = taeyang-text-expect-tph.md (v2 ef526463 · B diff 안 보고 고정) · 낱말 = 태양 기대 d4f6118b·4ff81df4·6bae8651 · 대성 shell-title-words 07731be1
 * 꼴 = dstd-text.dom.spec.js 와 같은 길: 앱 부팅(기본 = FAMILY 다 켬) → 블럭 넣기 → openPanelForBlock · 끔/켬 = 시험 안에서 FAMILY 를 바꾸고 다시 엶
 *   차례 = 켬(부팅 그대로) → 끔 → 다시 켬(«부팅 뒤 켬» = 모듈 상수 흠 잡이) · 끔 = 옛 한글 바이트(바탕 6c9c3d966)
 * [전제] 줄 = 장면이 섰는지(빨이면 장면 흠 · 앱 판정 아님) · ★ 줄 = 판정
 * X4(42e7ac9eb) = 기존 dstd-text.dom.spec.js 09·13 이 잼(여기 없음) · X2u = tests/unit/panel-redesign-1.test.mjs R5a 갈음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
const flags = (page, v) => page.evaluate((on) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = on; }); }, v);

async function addBlock(page, add, sel) {
  const ids0 = await page.evaluate(async (s) => { await window.addSection(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec); return [...document.querySelectorAll(`#canvas ${s}`)].map((e) => e.id); }, sel);
  await page.evaluate((a) => new Function(`return window.${a}`)(), add);
  await settle(page);
  const id = await page.evaluate(({ s, ids0 }) => [...document.querySelectorAll(`#canvas ${s}`)].map((e) => e.id).find((x) => x && !ids0.includes(x)), { s: sel, ids0 });
  expect(id, `[전제] 새 블럭 ${add}`).toBeTruthy();
  return id;
}
const reopen = async (page, id) => { await page.evaluate((i) => window.openPanelForBlock(document.getElementById(i)), id); await settle(page); };
/* 패널 안 title 값 모두(숨은 탭 포함) */
const titles = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right [title]')].map((e) => e.getAttribute('title')));
/* 칸 id 에서 위로 첫 title(대성 «재는 자리») */
const upTitle = (page, q) => page.evaluate((s) => { const el = document.querySelector(`#panel-right ${s}`); return el ? (el.closest('[title]')?.getAttribute('title') ?? '') : null; }, q);
const checkLabel = (page, id) => page.evaluate((i) => { const el = document.getElementById(i); if (!el) return null; return (el.closest('label') || el.parentElement).textContent.trim(); }, id);

let errs;
test.beforeEach(async ({ page }) => {
  errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function' && window.dstdApply.FAMILY, null, { timeout: 20000 });
});
test.afterEach(() => { expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]); });

/* ── X1 c817725ad · 13 Typography 빈 띠 0(켬) ── */
test('X1 13 라이너 켬 Typography rest 빈 띠 0 · #txt-size-number 보관함', async ({ page }) => {
  await flags(page, true);
  const id = await addBlock(page, 'addLinerBlock()', '.liner-block');
  await reopen(page, id);
  const d = await page.evaluate(() => {
    const sec = document.querySelector('#panel-right [data-sec="typography"]');
    const rest = sec ? [...sec.querySelectorAll('.prop-std-rest')] : [];
    const tall = rest.flatMap((r) => [...r.children]).filter((c) => c.getBoundingClientRect().height > 0).map((c) => `${c.className || c.tagName} ${Math.round(c.getBoundingClientRect().width)}×${Math.round(c.getBoundingClientRect().height)}`);
    const sz = document.getElementById('txt-size-number');
    const fs = document.querySelectorAll('#panel-right #lnr-fontsize');
    return { sec: !!sec, std: sec ? sec.querySelectorAll('.prop-std').length : 0, tall,
      szIn: !sz ? 'none' : sz.closest('.prop-std-drop') ? 'drop' : sz.closest('.prop-std-rest') ? 'rest' : 'other',
      fsN: fs.length, fsWs: !!fs[0]?.closest('[data-rid="weight-size"]') };
  });
  expect(d.sec && d.std >= 1, '[전제] 13 켬 Typography 표준 절').toBe(true);
  expect(d.tall, '★X1a Typography .prop-std-rest 높이>0 자식 0 · 잰 값').toEqual([]);
  expect(d.szIn, '★X1b #txt-size-number = 문서에 남고 .prop-std-drop 안').toBe('drop');
  expect([d.fsN, d.fsWs], 'X1c #lnr-fontsize 1 개 · weight-size 안').toEqual([1, true]);
});
test('X1d 01 켬 #txt-size-number 는 weight-size 안(남 블럭 무변)', async ({ page }) => {
  await flags(page, true);
  const id = await addBlock(page, "addTextBlock('h1')", '.text-block');
  await reopen(page, id);
  const ok = await page.evaluate(() => { const s = document.getElementById('txt-size-number'); return !!s?.closest('[data-rid="weight-size"]') && s.getBoundingClientRect().height > 0; });
  expect(ok, 'X1d 01 #txt-size-number weight-size 안 보임').toBe(true);
});

/* ── X2 30ccc56d8 · 06·11 보이는 이름표 셋 ── */
const X2 = [
  { n: '06', add: "addTextBlock('label')", sel: '.text-block', get: (p) => page2padx(p), en: 'Tag horizontal padding', ko: '태그 좌우', tag: 'X2a' },
  { n: '06', add: "addTextBlock('label')", sel: '.text-block', get: (p) => checkLabel(p, 'label-bg-none'), en: 'None', ko: '없음', tag: 'X2b' },
  { n: '11', add: 'addSpeechBubbleBlock()', sel: '.speech-bubble-block', get: (p) => checkLabel(p, 'bubble-show-sender'), en: 'Sender name', ko: '발신자 이름', tag: 'X2c' },
];
function page2padx(p) { return p.evaluate(() => { const el = document.getElementById('txt-label-padx-number'); const cell = el?.closest('.ui-s2-cell') || el?.closest('[data-part="layout"]'); return el ? (cell?.querySelector(':scope > span')?.textContent.trim() ?? cell?.textContent.trim() ?? '') : null; }); }
for (const c of X2) {
  test(`${c.tag} ${c.n} 이름표 켬 «${c.en}» · 끔 «${c.ko}»`, async ({ page }) => {
    const id = await addBlock(page, c.add, c.sel);
    await flags(page, true); await reopen(page, id);
    const on1 = await c.get(page);
    await flags(page, false); await reopen(page, id);
    const off = await c.get(page);
    await flags(page, true); await reopen(page, id);
    const on2 = await c.get(page);
    expect(off, `[전제] ${c.tag} 칸 있음(끔)`).not.toBeNull();
    expect(off, `${c.tag} 끔 = 옛 한글 «${c.ko}»`).toBe(c.ko);
    expect(on1, `★${c.tag} 켬(부팅 그대로) = «${c.en}»`).toBe(c.en);
    expect(on2, `★${c.tag} 끔→켬 = «${c.en}»`).toBe(c.en);
  });
}

/* ── X3 1b5918167 · 최근 칩 줄 title ── */
const X3 = [
  { tag: 'X3a', row: 'txt-fx-recent-row', en: 'Recent effects (click to apply to this text)' },
  { tag: 'X3b', row: 'txt-ul-recent-row', en: 'Recent underlines (click to apply to this text)' },
  { tag: 'X3c', row: 'txt-grad-recent-row', en: 'Recent gradients (click to apply to this text)' },
];
const chipLook = (page) => page.evaluate((rows) => Object.fromEntries(rows.map((r) => {
  const row = document.getElementById(r);
  if (!row) return [r, null];
  return [r, { hidden: row.hidden, word: row.querySelector('.cv-chips-label')?.textContent.trim() ?? null,
    t: [...row.querySelectorAll('.cv-chips-label, .ts-chip')].map((e) => e.getAttribute('title')),
    chips: row.querySelectorAll('.ts-chip').length, aria: [...row.querySelectorAll('.ts-chip')].map((e) => e.getAttribute('aria-label')) }];
})), X3.map((x) => x.row));
test('X3 01 최근 칩 줄 title 켬 영어 · 끔 옛 한글', async ({ page }) => {
  const id = await addBlock(page, "addTextBlock('body')", '.text-block');
  await page.evaluate(() => {
    const DS = window.DesignSystem, t = Date.now() - 600000;
    DS.pushTextStyleHistory('hl', { '--tb-hl-color': '#ffd400' }, { now: t });
    DS.pushTextStyleHistory('ul', { '--tb-ul-thick': '3px' }, { now: t + 1 });
    DS.pushTextStyleHistory('grad', { css: 'linear-gradient(90deg,#111 0%,#999 100%)' }, { now: t + 2 });
  });
  await flags(page, true); await reopen(page, id); const on1 = await chipLook(page);
  await flags(page, false); await reopen(page, id); const off = await chipLook(page);
  await flags(page, true); await reopen(page, id); const on2 = await chipLook(page);
  for (const x of X3) {
    for (const [nm, s] of [['켬1', on1], ['끔', off], ['켬2', on2]]) {
      const r = s[x.row];
      expect(r && !r.hidden && r.chips >= 1 && r.word === 'Recent', `[전제] ${x.tag} ${nm} 줄 열림 · 칩 ≥1 · 보이는 글 Recent`).toBe(true);
      expect(r.aria.every((a) => /^최근 .+ \d+$/.test(a)), `X3d ${x.tag} ${nm} aria-label 옛 «최근 … N» 그대로`).toBe(true);
    }
    expect(off[x.row].t.filter((t) => !(t.startsWith('최근 ') && t.endsWith(' — 누르면 이 글에 그대로 입힌다'))), `${x.tag} 끔 = 옛 한글 title`).toEqual([]);
    expect(on1[x.row].t.filter((t) => t !== x.en), `★${x.tag} 켬(부팅 그대로) title = «${x.en}» · 다른 값`).toEqual([]);
    expect(on2[x.row].t.filter((t) => t !== x.en), `★${x.tag} 끔→켬 title = «${x.en}» · 다른 값`).toEqual([]);
  }
});

/* ── X5 0a31fe206 · 껍데기 title 09·10·11 ── */
const LG = [
  ['X5a', 'A tag group can\'t change to a text block type', '태그 묶음은 글 블럭 종류로 바꿀 수 없어요'],
  ['X5b', 'In the layout flow, a tag group fills the row width', '흐름 안 태그 묶음은 줄 폭을 채워요'],
  ['X5c', 'Horizontal tag padding is fixed', '태그 좌우 안쪽 여백은 저장 칸이 없어요(CSS 고정)'],
  ['X5d', 'Tags only save font size and weight', '태그 글꼴은 크기·굵기만 저장돼요'],
  ['X5e', 'Tag groups can\'t rotate or flip', '태그 묶음은 회전·반전이 없어요'],
];
const LG_KO8 = [...LG.map((x) => x[2]), '태그 테두리는 안쪽에만 그려져요(CSS border) — 위치는 못 바꿔요', '태그 묶음은 아직 GIF 를 못 만들어요', '모양 변수를 쓰는 중 — 끊으면 색을 고칠 수 있어요(Appearance)'];
test('X5a~f 09 태그 묶음 까닭 title 켬 영어 · 끔 옛 한글 · 켬 LG_NA 한글 0', async ({ page }) => {
  const id = await addBlock(page, 'addLabelGroupBlock()', '.label-group-block');
  await flags(page, true); await reopen(page, id); const on1 = await titles(page);
  await flags(page, false); await reopen(page, id); const off = await titles(page);
  await flags(page, true); await reopen(page, id); const on2 = await titles(page);
  for (const [tag, en, ko] of LG) {
    expect(off.includes(ko), `[전제] ${tag} 끔 = 옛 한글 «${ko}» 있음(장면 섰음)`).toBe(true);
    expect.soft(on1.includes(en), `★${tag} 켬(부팅 그대로) «${en}»`).toBe(true);
    expect.soft(on2.includes(en), `★${tag} 끔→켬 «${en}»`).toBe(true);
  }
  expect([...new Set([...on1, ...on2].filter((t) => LG_KO8.includes(t)))], '★X5f 09 켬 LG_NA 한글 여덟 0 · 잰 값').toEqual([]);
});
const ICON = [
  { tag: 'X5g', set: (tb) => { delete tb.dataset.imgSrc; }, en: 'Choose an icon to change its color', ko: '아이콘을 고르면 색을 바꿀 수 있어요' },
  { tag: 'X5h', set: 'png', en: 'Photos can\'t be recolored', ko: '사진은 색을 바꿀 수 없어요' },
];
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
for (const c of ICON) {
  test(`${c.tag} 10 아이콘 색 칸 까닭 켬 «${c.en}» · 끔 «${c.ko}»`, async ({ page }) => {
    const id = await addBlock(page, 'addIconTextBlock()', '.icon-text-block');
    await page.evaluate(({ i, png }) => { const tb = document.getElementById(i); if (png) tb.dataset.imgSrc = png; else delete tb.dataset.imgSrc; }, { i: id, png: c.set === 'png' ? PNG : '' });
    const q = '[data-slot-kind="icon-color"]';
    await flags(page, true); await reopen(page, id); const on1 = await upTitle(page, q);
    await flags(page, false); await reopen(page, id); const off = await upTitle(page, q);
    await flags(page, true); await reopen(page, id); const on2 = await upTitle(page, q);
    expect(off, `[전제] ${c.tag} 아이콘 색 칸 있음`).not.toBeNull();
    expect(off, `${c.tag} 끔 = 옛 한글`).toBe(c.ko);
    expect(on1, `★${c.tag} 켬(부팅 그대로)`).toBe(c.en);
    expect(on2, `★${c.tag} 끔→켬`).toBe(c.en);
  });
}
test('X5i 11 발신자 줄 title 켬 영어 · 끔 옛 한글', async ({ page }) => {
  const id = await addBlock(page, 'addSpeechBubbleBlock()', '.speech-bubble-block');
  const EN = 'Show the sender name — double-click it on the canvas to edit', KO = '발신자 이름 표시 — 이름은 캔버스에서 더블클릭해 고친다';
  await flags(page, true); await reopen(page, id); const on1 = await upTitle(page, '#bubble-show-sender');
  await flags(page, false); await reopen(page, id); const off = await upTitle(page, '#bubble-show-sender');
  await flags(page, true); await reopen(page, id); const on2 = await upTitle(page, '#bubble-show-sender');
  expect(off, '[전제] X5i #bubble-show-sender 있음').not.toBeNull();
  expect(off, 'X5i 끔 = 옛 한글').toBe(KO);
  expect(on1, '★X5i 켬(부팅 그대로)').toBe(EN);
  expect(on2, '★X5i 끔→켬').toBe(EN);
});
