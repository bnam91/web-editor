/* qa1642-w2.dom.spec.js — 현빈 직접 QA 16:42(판 9bfc8c903) W2 몫: ⑩⑪⑫ 섹션 · ⑭⑮ 섹션 배경 피커 이미지 탭 · ⑳ 스타일 번호 엔드슬롯 · ㉕ 패딩 제외 낱말
 * 바탕 refs/tp-srv/stk2 9bfc8c903 = 빨강 기대: Q10(두 줄) · Q11(그림이 색 아래) · Q12(회색·까닭 없음) · Q14(이미지 탭 막힘) · Q15(올림 무반응) · Q20(카드 머리) · Q25(옛 낱말). Q0 = 음성대조(초록).
 * 진짜 마우스(page.mouse / page.click). 지혜맥 DOM 0 — 쓰기만(탑이 수지에서 돌림). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* 1×1 빨강 PNG */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');

async function sectionPanel(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.id = 'qS';
    window.deselectAll?.(); await window.selectSection(sec);
  });
  await page.waitForSelector('#sec-bg-color', { state: 'attached' });
  return errs;
}
const secBytes = (page) => page.evaluate(() => { const s = document.getElementById('qS'); return { style: s.getAttribute('style') || '', ds: JSON.stringify({ ...s.dataset }) }; });

test('Q0 음성대조 — 섹션 패널을 열기만 하면 섹션 바이트 그대로', async ({ page }) => {
  const errs = await sectionPanel(page);
  const b0 = await secBytes(page);
  await page.evaluate(() => window.selectSection(document.getElementById('qS'))); await page.waitForSelector('#sec-bg-color', { state: 'attached' });
  expect(await secBytes(page)).toEqual(b0);
  expect(errs).toEqual([]);
});

test('Q10 ★Background Image 아래 «한 줄» — 이미지 선택 · 라이트 · 다크가 같은 줄 · 줄 바로 위가 라벨', async ({ page }) => {
  const errs = await sectionPanel(page);
  const r = await page.evaluate(() => {
    const rows = ['sec-bg-img-btn', 'sec-bg-chk-light', 'sec-bg-chk-dark'].map((id) => document.getElementById(id)?.closest('.prop-row'));
    const same = !!rows[0] && rows.every((x) => x === rows[0]);
    const top = ['sec-bg-img-btn', 'sec-bg-chk-light', 'sec-bg-chk-dark'].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().top));
    const prev = rows[0]?.previousElementSibling;
    return { same, oneLine: Math.max(...top) - Math.min(...top) <= 2, label: prev?.textContent?.trim() ?? null, shown: !!rows[0]?.getClientRects().length };
  });
  /* ★기대 바뀜(409 ④ · 0b45e11bf · 지디 판정 ① (나) · 현빈 12313 · ④ F1) — 따로 선 [이미지 선택 | 라이트 · 다크] 줄 = 숨김(한 줄 그대로 · id·배선 남김 · 그 길 = 고르개 이미지 탭 409① = Q14·Q15 · picker-image-tone-modal) · 그 위 «Background Image» 라벨 = 그림 있을 때만 */
  expect(r).toEqual({ same: true, oneLine: true, label: null, shown: false });
  expect(errs).toEqual([]);
});

test('Q11 ★Fill 절 안 배경 그림 = 색 칠 «위»(문서 순서 · 화면 위아래)', async ({ page }) => {
  const errs = await sectionPanel(page);
  /* ★409 ④(0b45e11bf · 지디 판정 ① (가) · 현빈 12313 · ④ F1) — «Background Image» 라벨 = 그림 있을 때만 ⇒ 섹션에 그림을 넣고 잰다(옛 = 빈 섹션에도 라벨) · 뜻(그림 칸이 색 칠 위) 그대로 */
  await page.evaluate((b64) => { const s = document.getElementById('qS'); s.dataset.bgImg = 'data:image/png;base64,' + b64; window.showSectionProperties(s); }, PNG.toString('base64'));
  await page.waitForSelector('#sec-bg-img-remove', { state: 'attached' });
  const r = await page.evaluate(() => {
    const fill = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
    const lab = [...fill.querySelectorAll('.prop-field-label')].find((e) => e.textContent.trim() === 'Background Image');
    const col = document.getElementById('sec-bg-color')?.closest('.prop-color-swatch') || document.getElementById('sec-bg-hex');
    return { lab: !!lab, before: !!lab && !!(lab.compareDocumentPosition(col) & Node.DOCUMENT_POSITION_FOLLOWING), above: !!lab && lab.getBoundingClientRect().top < col.getBoundingClientRect().top };
  });
  expect(r).toEqual({ lab: true, before: true, above: true });
  expect(errs).toEqual([]);
});

test('Q12 ★섹션 너비 칸 = 읽기 전용 꼴(회색) · 머물면/누르면 까닭', async ({ page }) => {
  const errs = await sectionPanel(page);
  const r = await page.evaluate(() => {
    const box = document.getElementById('sec-width-value').closest('.prop-icon-input');
    return { op: parseFloat(getComputedStyle(box).opacity), title: box.title };
  });
  expect(r.op, '회색(불투명도 < 1)').toBeLessThan(1);
  expect(r.title, '까닭 title').toContain('Section width is fixed to the page width (it cannot change per section) — choose the export width in Export');  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  const b = await page.locator('#sec-width-value').boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect(page.locator('#editor-toast'), '누르면 까닭 토스트').toContainText('page width');   // ★뜻 바뀜 까닭(지디 261225 A 한→영 · 탑 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(errs).toEqual([]);
});

async function openSecPicker(page) {
  const sw = page.locator('#sec-bg-color').locator('xpath=ancestor::*[contains(@class,"prop-color-swatch")][1]');
  await sw.click();
  await page.waitForSelector('.goya-cp-tab[data-tab="image"]', { state: 'visible' });
}

test('Q14 ★섹션 배경 피커 «이미지» 탭이 열린다(막힘 아님) · 탭만 누름 = 체크 배경 자리표시(그림 없을 때)', async ({ page }) => {
  const errs = await sectionPanel(page);
  await openSecPicker(page);
  const tab = page.locator('.goya-cp-tab[data-tab="image"]');
  expect(await tab.isDisabled(), '이미지 탭 막힘').toBe(false);
  await tab.click();
  await expect.poll(() => page.evaluate(() => document.getElementById('qS').dataset.bgImgEmpty ?? null)).toBe('1');
  const d = await page.evaluate(() => ({ ...document.getElementById('qS').dataset }));
  expect({ empty: d.bgImgEmpty, img: d.bgImg ?? null }).toEqual({ empty: '1', img: null });
  expect(errs).toEqual([]);
});

test('Q15 ★피커 이미지 탭에서 올림 = «이미지 선택»과 같은 저장 키(bgImg · bgSize cover · bgImgEmpty 걷힘) · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await sectionPanel(page);
  const b0 = await secBytes(page);
  await openSecPicker(page);
  await page.click('.goya-cp-tab[data-tab="image"]');
  await expect.poll(() => page.evaluate(() => document.getElementById('qS').dataset.bgImgEmpty ?? null)).toBe('1');
  await page.evaluate(() => window.selectSection(document.getElementById('qS'))); await page.waitForSelector('#sec-bg-color', { state: 'attached' });
  await openSecPicker(page);
  await page.click('.goya-cp-tab[data-tab="image"]');
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]);
  await fc.setFiles({ name: 'q.png', mimeType: 'image/png', buffer: PNG });
  await expect.poll(() => page.evaluate(() => !!document.getElementById('qS').dataset.bgImg), { timeout: 5000 }).toBe(true);
  const d = await page.evaluate(() => ({ ...document.getElementById('qS').dataset }));
  expect({ size: d.bgSize, empty: d.bgImgEmpty ?? null }).toEqual({ size: 'cover', empty: null });
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 600);   // 패널·피커 밖 — 포커스를 글칸에서 뺀다
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => !!document.getElementById('qS').dataset.bgImg)).toBe(false);
  const u = await page.evaluate(() => ({ ...document.getElementById('qS').dataset }));
  expect(u.bgImg ?? null, '⌘Z 한 번 = 올림만 되돌림').toBeNull();
  expect(u.bgImgEmpty, '자리표시는 남음(앞 걸음)').toBe('1');
  expect(b0.ds).not.toContain('bgImg');
  expect(errs).toEqual([]);
});

test('Q20 ★스타일 번호 = Typography 절 머리 «엔드슬롯» 토글 · 기본 숨김 · 누르면 세 줄', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1400 });
  await page.addInitScript(() => { try { localStorage.removeItem('goditor.textStyleCodeFold.open'); } catch (_) {} });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    try { localStorage.removeItem('goditor.textStyleCodeFold.open'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    window.addTextBlock('body', { content: '글' });
    window.selectBlock([...sec.querySelectorAll('.text-block')].pop().id);
  });
  await page.waitForSelector('#txt-code-fold-toggle', { state: 'attached' });
  const shown = () => page.evaluate(() => ['hl', 'dot', 'ul'].map((k) => document.getElementById(`txt-${k}-code-row`)?.offsetParent !== null));
  const a = await page.evaluate(() => { const b = document.getElementById('txt-code-fold-toggle');
    return { inHead: !!b.closest('.prop-sec-head'), sec: b.closest('.prop-section')?.dataset.sec, slot: b.dataset.part, pressed: b.getAttribute('aria-pressed'), card: !!document.getElementById('txt-code-fold-card') }; });
  expect(a).toEqual({ inHead: true, sec: 'typography', slot: 'end-slot', pressed: 'false', card: false });
  expect(await shown()).toEqual([false, false, false]);
  await page.locator('#txt-code-fold-toggle').scrollIntoViewIfNeeded();
  await page.click('#txt-code-fold-toggle');
  expect(await page.getAttribute('#txt-code-fold-toggle', 'aria-pressed')).toBe('true');
  expect(await shown()).toEqual([true, true, true]);
  expect(errs).toEqual([]);
});

test('Q25 ★그리드 «패딩 제외» 낱말 = 다른 블럭과 한 낱말(옛 «좌우 패딩 제외 (전폭)»)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.grid-block'));
    await window.addGridBlock();
    const g = [...document.querySelectorAll('.grid-block')].find((x) => !before.has(x));
    window.selectBlock(g.id);
  });
  await page.waitForSelector('#grd-use-padx', { state: 'attached' });
  const t = await page.evaluate(() => document.getElementById('grd-use-padx').closest('.ui-check')?.textContent.trim());
  expect(t).toBe('Exclude padding');   /* ★기대 바뀜(S1 0.9.15 · DESIGN-LABEL-WORDS-UNIFY-01 · 지디 261212): 공용 라벨 영어 */
  expect(errs).toEqual([]);
});
