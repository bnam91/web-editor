/* taeyang-en2-red-tph — 태양 글 덧 939be8f28(06 «태그 높이» → 켬만 Tag height) 빨 시험 · jihye-탑-h(시험 손 · 쓴 이 아님 · 261231)
 * 기대 = taeyang-en2-expect-tph.md v2(Y1 켬 = 표준 줄 글 «Tag H» 지킴 · A 판 뒤 B 전 · B diff 안 봄) · 낱말 = A js/dstd/labels.js @lbl-tag-height en «Tag height»
 * 꼴 = taeyang-text-red-tph X2 그대로: 부팅(FAMILY 다 켬) → 06 넣기 → 켬 → 끔 → 다시 켬(다시 엶) · [전제] = 장면 · ★ = 판정 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
const flags = (page, v) => page.evaluate((on) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = on; }); }, v);
const reopen = async (page, id) => { await page.evaluate((i) => window.openPanelForBlock(document.getElementById(i)), id); await settle(page); };
async function addBlock(page, add, sel) {
  const ids0 = await page.evaluate(async (s) => { await window.addSection(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec); return [...document.querySelectorAll(`#canvas ${s}`)].map((e) => e.id); }, sel);
  await page.evaluate((a) => new Function(`return window.${a}`)(), add);
  await settle(page);
  const id = await page.evaluate(({ s, ids0 }) => [...document.querySelectorAll(`#canvas ${s}`)].map((e) => e.id).find((x) => x && !ids0.includes(x)), { s: sel, ids0 });
  expect(id, `[전제] 새 블럭 ${add}`).toBeTruthy();
  return id;
}
/* 칸 이름표 잡이 = X2a page2padx 와 같은 꼴(.ui-s2-cell > span · 다리가 옮겨도 칸 id 로) */
const probe = (page) => page.evaluate(() => {
  const span = (id) => { const el = document.getElementById(id); const cell = el?.closest('.ui-s2-cell') || el?.closest('[data-part="layout"]'); return el ? (cell?.querySelector(':scope > span')?.textContent.trim() ?? cell?.textContent.trim() ?? '') : null; };
  const h = document.getElementById('label-pill-height-number');
  const row = h?.closest('[data-rid]');   /* 켬 = 다리가 칸을 표준 줄 0-1 칸으로 옮김(A js/dstd/bridge/text.js:129) · 보이는 이름 = 그 줄 글(카탈로그 · asm.js:584 short) */
  return { has: !!h, Y1: span('label-pill-height-number'), rid: row?.dataset.rid ?? null, Y1s: row ? row.textContent.replace(/\s+/g, ' ').trim() : null, Y2: h?.getAttribute('aria-label') ?? null,
    Y3: document.getElementById('label-pill-height-number-scrub')?.getAttribute('title') ?? null, Y4: span('txt-label-padx-number') };
});

let errs;
test.beforeEach(async ({ page }) => {
  errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function' && window.dstdApply.FAMILY, null, { timeout: 20000 });
});
test.afterEach(() => { expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]); });

test('Y 06 태그 높이 이름표 켬 «Tag height» · 끔 «태그 높이» (Y1 켬 표준 줄 글 지킴 · Y2 aria · Y3 끌기 title · Y4 태그 좌우 지킴)', async ({ page }) => {
  const id = await addBlock(page, "addTextBlock('label')", '.text-block');
  await flags(page, true); await reopen(page, id); const on1 = await probe(page);
  await flags(page, false); await reopen(page, id); const off = await probe(page);
  await flags(page, true); await reopen(page, id); const on2 = await probe(page);
  for (const [k, r] of Object.entries({ 켬: on1, 끔: off, 끔켬: on2 })) expect(r.has, `[전제] Y0 ${k} #label-pill-height-number 있음`).toBe(true);
  expect(off.Y1, '[전제] Y1 끔 = 옛 한글 «태그 높이»').toBe('태그 높이');
  expect(off.Y2, '[전제] Y2 끔 aria = «태그 높이»').toBe('태그 높이');
  expect(off.Y3 ?? '', '[전제] Y3 끔 끌기 title 에 «태그 높이»').toContain('태그 높이');
  expect(off.Y4, 'Y4 끔 태그 좌우 = «태그 좌우»').toBe('태그 좌우');
  for (const [k, r] of Object.entries({ '켬(부팅 그대로)': on1, '끔→켬': on2 })) {
    expect.soft(r.rid, `[전제] Y1 ${k} 칸이 표준 줄 안(data-rid)`).toBe('label-pill-height-number');
    expect.soft(r.Y1s, `Y1 ${k} 보이는 이름 = 표준 줄 카탈로그 온 글 «Tag height»(560de45e3 06@main label-pill-height-number full: true · labels en · 지디 270101)`).toBe('Tag height');
    expect.soft(r.Y2, `★Y2 ${k} aria = «Tag height»`).toBe('Tag height');
    expect.soft(r.Y3 ?? '', `★Y3 ${k} 끌기 title 에 «Tag height»`).toContain('Tag height');
    expect.soft(r.Y3 ?? '', `★Y3 ${k} 끌기 title 에 한글 «태그 높이» 0`).not.toContain('태그 높이');
    expect.soft(r.Y4, `Y4 ${k} 태그 좌우 지킴 = «Tag horizontal padding»`).toBe('Tag horizontal padding');
  }
});

test('Y5 01 h1 = #label-pill-height-number 없음(남 블럭 무변 · 켬·끔)', async ({ page }) => {
  const id = await addBlock(page, "addTextBlock('h1')", '.text-block');
  for (const on of [true, false]) {
    await flags(page, on); await reopen(page, id);
    expect(await page.evaluate(() => !!document.getElementById('txt-size-number')), `[전제] Y5 ${on ? '켬' : '끔'} 01 패널 그려짐`).toBe(true);
    expect(await page.evaluate(() => !!document.getElementById('label-pill-height-number')), `Y5 ${on ? '켬' : '끔'} 태그 높이 칸 0`).toBe(false);
  }
});
