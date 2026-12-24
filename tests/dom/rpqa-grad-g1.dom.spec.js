/* rpqa-grad-g1 — 0.9.14 우측패널 검수 g4 grad 묶음 G1(0.9.13 감 · 라벨·까닭·이름 · 탑 261128 out-g4)
 *   #6  chat Typography 라벨 없는 크기 칸 → 작은 라벨
 *   #26 chat 별점 숫자 칸 막힘인데 title 없음
 *   #18 step · #20 label-group 정렬 단추 줄에 «Alignment» 라벨 없음
 *   #24 price-card «뱃지(쉼표구분)» 라벨 잘림 · #25 review-card «별점(0~5)» 괄호 라벨 · «본문» 한 줄 input
 *   #27 radial «전체 자동 배치로 되돌리기» 막힘인데 title 없음
 *   #31 cert 효과 «회전° · 기울기°» 라벨에 단위
 *   #33 banner02 이름 없는 «추가» 단추(이미지) · #35 banner02 이름표 아이콘 없음
 */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { rpTabFor } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');

async function insert(page, entry, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ entry, arg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await (arg === undefined ? window[entry]() : window[entry](arg));
  }, { entry, arg });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-name'), null, { timeout: 5000 });
  return errs;
}
// ★기대 바뀜(e23037407·8b7f4cbbf C8 A · 13077/12829) — 정렬 단추 줄 = Component Kind 절 끝 · 라벨 span.prop-label «정렬» (Layout «Alignment» 걷음)
const kindAlign = (page, sel) => page.evaluate((sel) => { const g = document.querySelector('#panel-right .prop-section[data-sec="kind"] ' + sel); const p = g?.previousElementSibling; return p?.classList.contains('prop-label') ? p.textContent.trim() : null; }, sel);
const prevLabel = (page, sel) => page.evaluate((sel) => { const g = document.querySelector('#panel-right ' + sel); const p = g?.previousElementSibling; return p?.classList.contains('prop-field-label') ? p.textContent.trim() : null; }, sel);

test('G#6·#26 chat — Typography 크기 칸 라벨 · 별점 막힘 칸 title', async ({ page }) => {
  const errs = await insert(page, 'addChatBlock');
  const r = await page.evaluate(() => {
    const t = document.querySelector('#panel-right .prop-section[data-sec="typography"] .prop-sec-body');
    return { label: (t?.querySelector('.prop-field-label')?.textContent || '').trim(),
      offNoWhy: [...document.querySelectorAll('#panel-right .chb-stars-num')].filter((n) => window.__dimState(n) === true && !n.title).length,   /* ★기대 바뀜(S1 0.9.15 · DISABLED-TEXT-INPUT-TO-ARIA-01): 글·숫자 칸 흐림 = readonly + aria-disabled(native disabled 0) — 흐림 = _dim-field.js __dimState(셋 다 · 반쪽 = mixed) */
      off: [...document.querySelectorAll('#panel-right .chb-stars-num')].filter((n) => window.__dimState(n) === true).length };   /* ★기대 바뀜(S1 0.9.15 · DISABLED-TEXT-INPUT-TO-ARIA-01): 글·숫자 칸 흐림 = readonly + aria-disabled(native disabled 0) — 흐림 = _dim-field.js __dimState(셋 다 · 반쪽 = mixed) */
  });
  expect(r.off, '[전제] 막힌 별점 칸').toBeGreaterThan(0);
  expect(r.label, 'Typography 라벨').not.toBe('');
  expect(r.offNoWhy, 'title 없는 막힌 별점 칸').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G#18 step 정렬 줄 «Alignment»', async ({ page }) => {
  const errs = await insert(page, 'addStepBlock');
  expect(await kindAlign(page, '#stb-align-group')).toBe('정렬');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G#20 label-group 정렬 줄 «Alignment»', async ({ page }) => {
  const errs = await insert(page, 'addLabelGroupBlock');
  expect(await kindAlign(page, '.prop-align-group')).toBe('정렬');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G#24·#25 price·review — 괄호 라벨 0 · 잘림 0 · 본문 = 여러 줄 칸', async ({ page }) => {
  const errs = await insert(page, 'addInfoCardBlock');
  const read = () => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="content"] .prop-label')]
    .map((l) => ({ t: l.textContent.trim(), cut: l.scrollWidth > l.clientWidth + 0.5 })));
  for (const v of ['price', 'review']) {
    await rpTabFor(page, '#panel-right #ifc-variant', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
    await page.selectOption('#panel-right #ifc-variant', v);   // ★기대 바뀜(115 RP-VARIANT-DROPDOWN-01 · d31e28f77 — 변형 단추 묶음 → 라벨+드롭다운 · 키 무변)
    await page.waitForSelector(`#panel-right .ifc-field[data-key="${v === 'price' ? 'extrasText' : 'body'}"]`);
    const ls = await read();
    expect(ls.filter((l) => /[()]/.test(l.t) || l.cut).map((l) => l.t), `${v} 괄호·잘린 라벨`).toEqual([]);
  }
  expect(await page.evaluate(() => document.querySelector('#panel-right .ifc-field[data-key="body"]').tagName)).toBe('TEXTAREA');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G#27 radial 되돌리기 막힘 title', async ({ page }) => {
  const errs = await insert(page, 'addRadialBlock');
  const r = await page.evaluate(() => { const b = document.getElementById('rdl-reset-all'); return { off: !!b?.disabled, why: b?.title || '' }; });
  expect(r.off, '[전제] 막힘').toBe(true);
  expect(r.why).not.toBe('');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G#31 cert 효과 라벨 단위 0', async ({ page }) => {
  const errs = await insert(page, 'addCertBlock');
  const ls = await page.evaluate(() => ['crt-fx-rot-number', 'crt-fx-tilt-number'].map((id) => document.getElementById(id)?.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim()));
  expect(ls.every((t) => t && !t.includes('°')), JSON.stringify(ls)).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G#33·#35 banner02 — 이미지 단추 이름 · 이름표 아이콘', async ({ page }) => {
  const errs = await insert(page, 'addBanner02Block');
  const r = await page.evaluate(() => ({ btn: document.getElementById('bn2-img-upload')?.textContent.trim(), icon: !!document.querySelector('#panel-right .prop-block-label .prop-block-icon svg') }));
  expect(r.btn).toMatch(/^Choose$/);  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(r.icon).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
