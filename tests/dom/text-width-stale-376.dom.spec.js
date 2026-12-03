/* text-width-stale-376 — 0.9.14_t10 376 TEXT-PANEL-WIDTH-STALE-OVERFLOW-01(지디 261203 · 375 ③ 곁)
 *   일반 텍스트(프레임) 패널 Width 는 저장값 data-width 를 먼저 읽는다(js/props/prop-text.js currentW) →
 *   행보다 넓은 옛 저장값(예 870 · 그리는 폭 = 부모 내용 폭 · .frame-block max-width:100%)이면 손잡이·패널을 손대기 전까지 패널 ≠ 화면.
 * 고침 꼴 = 375 ③: 읽기만 그리는 폭 · 저장값 덮기는 손댈 때만 · 새 키 0.
 * S1 ★넘친 옛 저장값 문서를 열고(직렬화 → 다시 그림 → rebindAll) 블럭을 «누르기만» → 패널 Width = 프레임 offsetWidth
 * S2 ★같은 상태에서 저장값 무변 — data-width · style.width 그대로(열기·고르기만으로 안 씀)
 * S3 양성대조 — 행 안에 맞는 저장값(400) 문서 → 패널 = 400 = 그리는 폭(고치기 전·뒤 초록)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 장면 = 흐름 본문 글 하나 · 프레임에 저장값(extra = 부모 내용 폭 + extra · 또는 abs 고정 px)을 박고 «문서 열기» 꼴(innerHTML 왕복 + rebindAll)로 다시 그린다 */
async function scene(page, { extra = null, abs = null }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ([extra, abs]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    window.deselectAll(); window.selectSection(sec);
    const before = new Set([...inner.children]); window.addTextBlock('body');
    const u = [...inner.children].find((x) => !before.has(x)); const tf = u.matches('.frame-block[data-text-frame]') ? u : u.querySelector('.frame-block[data-text-frame]');
    const par = tf.parentElement, cs = getComputedStyle(par), cap = Math.round(par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    const w = abs ?? (cap + extra);
    tf.style.width = w + 'px'; tf.dataset.width = String(w);
    const tfId = tf.id, tbId = tf.querySelector('.text-block').id;
    window.deselectAll();
    c.innerHTML = c.innerHTML; window.rebindAll?.(); window.clearHistory?.();   // 문서 열기 꼴 — 저장된 DOM 그대로 다시 그림
    return { tf: tfId, tb: tbId, w, cap };
  }, [extra, abs]);
  await waitZoomSettled(page, 100);
  return { errs, ...r };
}
/* 블럭 «누르기만» — 진짜 클릭(손잡이·패널 안 건드림) */
async function clickBlock(page, tbId) {
  const p = await page.evaluate((id) => { const q = document.getElementById(id).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, tbId);
  await page.mouse.click(p[0], p[1]); await raf(page);
}
const read = (page, tfId) => page.evaluate((id) => { const e = document.getElementById(id), n = document.getElementById('txt-width-number');
  return { drawn: e.offsetWidth, ds: e.dataset.width ?? null, style: e.style.width, panel: n ? Number(n.value) : null }; }, tfId);

test('S1 넘친 옛 저장값 문서 → 고르기만 → 패널 Width = 그리는 폭', async ({ page }) => {
  const s = await scene(page, { extra: 300 });
  await clickBlock(page, s.tb);
  const r = await read(page, s.tf);
  expect(r.drawn, '[전제] 그리는 폭 = 부모 내용 폭(max-width:100%)').toBe(s.cap);
  expect(r.panel, `★패널 Width(${r.panel}) = 그리는 폭(${r.drawn}) · 저장값 ${s.w} 아님`).toBe(r.drawn);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('S2 넘친 옛 저장값 문서 → 열기·고르기만으로 저장값 무변', async ({ page }) => {
  const s = await scene(page, { extra: 300 });
  await clickBlock(page, s.tb);
  const r = await read(page, s.tf);
  expect(r.panel, '[전제] 패널 열림').not.toBeNull();
  expect({ ds: r.ds, style: r.style }, `★저장값 ${s.w} 그대로`).toEqual({ ds: String(s.w), style: s.w + 'px' });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('S3 양성대조 — 행 안에 맞는 저장값(400) → 패널 = 400 = 그리는 폭', async ({ page }) => {
  const s = await scene(page, { abs: 400 });
  await clickBlock(page, s.tb);
  const r = await read(page, s.tf);
  expect({ drawn: r.drawn, panel: r.panel, ds: r.ds }, '★맞는 저장값 = 그대로').toEqual({ drawn: 400, panel: 400, ds: '400' });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* S4(지디 판정 · 376 안 «숫자·저장 = 화면») — 넘친 옛 저장값 위에 화면과 같은 수(그리는 폭)를 치면 «바뀐 것 없음»으로 건너뛰지 말고 씀
 *   비교 기준 = 저장값 data-width(화면 폭 아님) */
test('S4 넘친 옛 저장값 위에 화면 폭을 침 → data-width = 화면 폭', async ({ page }) => {
  const s = await scene(page, { extra: 300 });
  await clickBlock(page, s.tb);
  const a = await read(page, s.tf);
  expect(a.ds, '[전제] 저장값 넘침').toBe(String(s.w));
  await page.locator('#txt-width-number').fill(String(a.drawn));
  await page.locator('#txt-width-number').press('Enter'); await raf(page);
  const b = await read(page, s.tf);
  expect({ ds: b.ds, style: b.style, panel: b.panel, drawn: b.drawn }, `★저장값 = 친 수 = 화면(${a.drawn})`).toEqual({ ds: String(a.drawn), style: a.drawn + 'px', panel: a.drawn, drawn: a.drawn });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* S5(지디 판정 · 376 안) — 아이콘 텍스트도 같은 꼴: 넘친 옛 저장값(행+300) 위에 화면 폭을 치면 씀(비교 기준 = 블럭 data-width) */
test('S5 아이콘 텍스트 넘친 옛 저장값 위에 화면 폭을 침 → data-width = 화면 폭', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    window.deselectAll(); window.selectSection(sec); window.addIconTextBlock();
    const itb = inner.querySelector('.icon-text-block'), par = itb.parentElement, cs = getComputedStyle(par);
    const w = Math.round(par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) + 300;
    itb.style.width = w + 'px'; itb.dataset.width = String(w); const id = itb.id;
    window.deselectAll(); c.innerHTML = c.innerHTML; window.rebindAll?.(); window.clearHistory?.();   // 문서 열기 꼴
    return { id, w };
  });
  await waitZoomSettled(page, 100);
  await clickBlock(page, s.id);
  const a = await read(page, s.id);
  expect({ ds: a.ds, panel: a.panel }, '[전제] 저장값 넘침 · 패널 = 화면(375 ③)').toEqual({ ds: String(s.w), panel: a.drawn });
  await page.locator('#txt-width-number').fill(String(a.drawn));
  await page.locator('#txt-width-number').press('Enter'); await raf(page);
  const b = await read(page, s.id);
  expect({ ds: b.ds, style: b.style, panel: b.panel, drawn: b.drawn }, `★저장값 = 친 수 = 화면(${a.drawn})`).toEqual({ ds: String(a.drawn), style: a.drawn + 'px', panel: a.drawn, drawn: a.drawn });
  expect(errs, errs.join(' | ')).toEqual([]);
});
