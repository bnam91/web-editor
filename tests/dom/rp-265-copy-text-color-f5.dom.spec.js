/* rp-265-copy-text-color-f5.dom.spec.js — #265 T3-15590-02 재현 → 빨(f5 시험 손 · train a51ef67ad 위 · 앱 0 · 탑 261216)
 *   원문(WAIT-T): 「우측패널에서 글 색 안 바뀜(tb_44q60_6r2pp4d)」 · 탑: 원문 블럭 = 사본의 사본
 *   ★글 블럭 ⌘D → 그 사본 ⌘D(사본의 사본) → 그 블럭만 고르고 우측 글 색 hex = 글 색이 바뀜 · 원본·첫 사본은 그대로
 *   [대조] 원본 블럭에 같은 손 = 바뀜(색 길이 산다) · 진짜 마우스·키(⌘D · hex 칸 타이핑)
 *   글 종류 = body·h2·label */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const SEC = '<div class="section-block" id="sA" data-section="1" data-name="sA"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>';

async function setup(page, type) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([html, type]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
    const before = new Set([...document.querySelectorAll('#canvas .text-block')]);
    window.addTextBlock(type, { content: 'AAA BBB CCC' });
    return [...document.querySelectorAll('#canvas .text-block')].find((e) => !before.has(e))?.id || null;
  }, [SEC, type]);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return { errs, id };
}
const ids = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].map((e) => e.id));
async function clickBlock(page, id) {
  await page.locator('#' + id).scrollIntoViewIfNeeded();
  const b = await page.locator('#' + id).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => page.evaluate((i) => document.getElementById(i).classList.contains('selected'), id), { message: `[전제] ${id} 골라짐` }).toBe(true);
}
async function dup(page, id) {
  await clickBlock(page, id);
  const pre = await ids(page);
  await page.keyboard.press('Meta+d');
  await expect.poll(async () => (await ids(page)).length, { message: '[전제] ⌘D 뒤 글 블럭 하나 늚' }).toBe(pre.length + 1);
  const nu = (await ids(page)).filter((x) => !pre.includes(x));
  expect(nu.length, `[전제] ⌘D 가 ${id} 사본 하나`).toBe(1);
  return nu[0];
}
const colorOf = (page, id) => page.evaluate((i) => getComputedStyle(document.getElementById(i).querySelector('[class^="tb-"]')).color, id);
async function hex(page, v) {
  const f = page.locator('#panel-right #txt-color-hex'); await f.scrollIntoViewIfNeeded();
  const b = await f.boundingBox(); await page.mouse.click(b.x + Math.min(12, b.width / 3), b.y + b.height / 2);
  await expect.poll(() => page.evaluate(() => document.activeElement?.id), { message: '[전제] hex 칸 초점' }).toBe('txt-color-hex');
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('txt-color-hex')?.value?.toUpperCase()), { message: 'hex 칸 = 넣은 값' }).toBe(v.toUpperCase());
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

for (const type of ['body', 'h2', 'label']) {
  test(`#265 ${type} 사본의 사본 = 우측 글 색 바뀜 · [대조] 원본도 바뀜`, async ({ page }) => {
    const { errs, id } = await setup(page, type);
    expect(id, '[전제] 글 블럭 생김').not.toBeNull();
    const c1 = await dup(page, id);
    const c2 = await dup(page, c1);
    const before = { o: await colorOf(page, id), c1: await colorOf(page, c1), c2: await colorOf(page, c2) };
    await clickBlock(page, c2);
    await hex(page, 'CC2929');
    const after = { o: await colorOf(page, id), c1: await colorOf(page, c1), c2: await colorOf(page, c2) };
    expect.soft(after.c2, `★${type} 사본의 사본 글 색 = rgb(204, 41, 41) ${JSON.stringify({ before, after })}`).toBe('rgb(204, 41, 41)');
    expect.soft([after.o, after.c1], `[지킴] 원본·첫 사본 그대로`).toEqual([before.o, before.c1]);
    /* [대조] 원본에 같은 손 */
    await clickBlock(page, id);
    await hex(page, '2929CC');
    expect(await colorOf(page, id), `[대조] ${type} 원본 글 색 바뀜(색 길 산다)`).toBe('rgb(41, 41, 204)');
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── 원문 꼴(대성 261216 · 사본 comp repro-t501-src 꼴 · 원본 손 0): tb_44q60_6r2pp4d = heading · .tb-h3 · 98.6px italic · 자간 −1.24 · 줄 1.1
 *   블럭 style color rgb(244,243,243) · ★글 전체가 <font color=#3cfe01> 로 싸임 · 글 «상페대장 고디터 텍스트 효과»
 *   고르고 우측 글 색 hex → 눈에 보이는 글 색(글 노드 부모 computed color) 바뀌나 · [대조] 싸개 없는 같은 블럭 · 저장·다시 열기로 «열린 문서» 꼴 */
const WORDS = '상페대장 고디터 텍스트 효과';
async function sourceScene(page, wrap) {
  const { errs, id } = await setup(page, 'h3');
  await page.evaluate(([i, wrap, w]) => {
    const b = document.getElementById(i); const c = b.querySelector('[class^="tb-"]');
    c.innerHTML = wrap === 'part' ? '상페대장 <font color="#3cfe01">고디터</font> 텍스트 효과' : wrap ? `<font color="#3cfe01">${w}</font>` : w;   /* 'part' = #265 ⓐ 덧(지디): 글 일부만 font 색 */
    b.style.color = 'rgb(244, 243, 243)';
    Object.assign(c.style, { fontSize: '98.6px', fontStyle: 'italic', letterSpacing: '-1.24px', lineHeight: '1.1' });
    window.deselectAll();
  }, [id, wrap, WORDS]);
  const d = await page.evaluate(() => JSON.parse(window.serializeProject()));
  await page.evaluate(async (x) => { await window.applyProjectData(x); }, d);
  await expect.poll(() => page.evaluate((w) => [...document.querySelectorAll('#canvas .text-block')].some((e) => (e.textContent || '').includes(w)), WORDS), { message: '[전제] 다시 열기 끝(원문 글 보임)' }).toBe(true);
  const rid = await page.evaluate((w) => { const b = [...document.querySelectorAll('#canvas .text-block')].find((e) => (e.textContent || '').includes(w)); if (b && !b.id) b.id = 'f5src'; return b ? b.id : null; }, WORDS);
  expect(rid, '[전제] 다시 연 원문 꼴 블럭').not.toBeNull();
  return { errs, rid };
}
const seen = (page, id) => page.evaluate((i) => { const c = document.getElementById(i).querySelector('[class^="tb-"]'); const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); const out = new Set(); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim()) out.add(getComputedStyle(n.parentElement).color); return [...out]; }, id);

for (const wrap of [true, false]) {
  test(`#265 원문 꼴 ${wrap ? '★글 전체 <font color> 싸개' : '[대조] 싸개 없음'} + 블럭 color 다름 · 우측 hex = 보이는 글 색 바뀜`, async ({ page }) => {
    const { errs, rid } = await sourceScene(page, wrap);
    const before = await seen(page, rid);
    if (wrap) expect(before, '[전제] 보이는 글 색 = 싸개 색 #3cfe01').toEqual(['rgb(60, 254, 1)']);
    await clickBlock(page, rid);
    await hex(page, 'CC2929');
    const after = await seen(page, rid);
    expect.soft(after, `${wrap ? '★' : '[대조] '}보이는 글 색 = rgb(204, 41, 41)(전 ${JSON.stringify(before)})`).toEqual(['rgb(204, 41, 41)']);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── #265 ⓐ 덧(지디 · 탑 261217): 선택 없이 우측 글 색 = 글 전체 한 색(Figma 꼴) — 글 «일부»만 <font color> 든 글도 글자 다 새 색
 *   차림 = 원문 꼴과 같음(h3 · 블럭 color 다름 · 저장·다시 열기) · 글 «상페대장 [고디터] 텍스트 효과» 중 «고디터»만 font #3cfe01
 *   [대조] = 위 «싸개 없음»(한 색 글) */
test('#265 ⓐ ★글 일부 <font color> + 선택 없이 우측 hex = 글자 다 새 색(한 색)', async ({ page }) => {
  const { errs, rid } = await sourceScene(page, 'part');
  const before = await seen(page, rid);
  expect({ n: before.length, part: before.includes('rgb(60, 254, 1)') }, `[전제] 보이는 글 색 둘 = 글 기본색 + 부분 font 색 ${JSON.stringify(before)}`).toEqual({ n: 2, part: true });   /* v4: 글 기본색 = .tb-h3 계산값(51,51,51 · 블럭 style color 아님) — 첫 판 전제가 그 값을 잘못 박았음 */
  await clickBlock(page, rid);
  await hex(page, 'CC2929');
  expect.soft(await seen(page, rid), `★선택 없이 글 색 = 글자 다 rgb(204, 41, 41)(전 ${JSON.stringify(before)})`).toEqual(['rgb(204, 41, 41)']);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* ── #265 선택 범위(지디 앞 판 · 탑 261217): 범위 안 글자 = 새 색이 보여야 — 글 «일부»만 <font color> 든 글에서 글 전체를 «선택 범위»로 잡고 우측 hex
 *   (= _applyColorSpanToRange 길) → «고디터»(안쪽 font 초록)까지 새 색 · 지금 = 안쪽 font[color] 가 남아 초록 */
test('#265 ★선택 범위 = 글 전체 · 글 일부 <font color> 든 글 → 우측 hex = 범위 안 글자 다 새 색', async ({ page }) => {
  const { errs, rid } = await sourceScene(page, 'part');
  const before = await seen(page, rid);
  expect(before.includes('rgb(60, 254, 1)'), `[전제] 부분 font 초록 보임 ${JSON.stringify(before)}`).toBe(true);
  await clickBlock(page, rid);
  const c = page.locator(`#${rid} [class^="tb-"]`); const b = await c.boundingBox();
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => page.evaluate((i) => { const a = document.activeElement; return !!a && a.isContentEditable && document.getElementById(i).contains(a); }, rid), { message: '[전제] 글 편집 들어감' }).toBe(true);
  await page.keyboard.press('ControlOrMeta+a');
  await expect.poll(() => page.evaluate(() => getSelection().toString()), { message: '[전제] 범위 = 글 전체' }).toBe(WORDS);
  await hex(page, 'CC2929');
  expect.soft(await seen(page, rid), `★범위 안 글자 다 rgb(204, 41, 41)(전 ${JSON.stringify(before)})`).toEqual(['rgb(204, 41, 41)']);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
