/* s1-design-labels — 0.9.15 S1 덧(지디 최종 261212 · 0914-KNOWN-ISSUES.md:20 나머지 = S1 안) · 시험 손 = 샤샤 · 고침 = 네갭
 *   K1 «패딩 제외» → Exclude padding(에셋 Design Padding 절 체크 줄)
 *   K3 41 cert Effects «그림자» 같은 라벨 두 줄 → 줄 «Shadow» · 값 None·Soft·Strong · 머리 ≠ 줄(지디 261212 최종 · Drop shadow 안은 거둠)
 *   K4 Padding 절 «Padding» 라벨 혼자 줄 → 그 줄 라벨 걷음 · 칸 둘(가로·세로 아이콘 칸) 그대로(글 블럭 · 좌우·상하 두 칸)
 *   (K2 «칠 없음 — ＋ 로 더하기» → No fill — click ＋ to add = 바탕 6db4f8248 에 그 글 0(331 에서 .ui-fill-none 줄 걷음) · 자리 물음 중 → 답 오면 덧)
 *   바탕 6db4f8248 = 빨강 · 네갭 nk/0915-comp-S1 위 초록이 목표 · 앱 손 0
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1-design-labels.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTabFor } = require('./_comp-tab.js');

const vis = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()), sel);

test('K1 에셋 Padding 절 체크 = «Exclude padding» · «패딩 제외» 0', async ({ page }) => {
  const errs = await openBlock(page, "addAssetBlock('standard')", 'asset-block');
  await rpTabFor(page, '#asset-padx-toggle', 'design');
  const row = await page.evaluate(() => document.getElementById('asset-padx-toggle')?.closest('.prop-row')?.textContent.replace(/\s+/g, ' ').trim() ?? null);
  expect(row, '[전제] #asset-padx-toggle 줄').not.toBeNull();
  expect(row).toContain('Exclude padding');
  expect(row).not.toContain('패딩 제외');
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});

test('K3 41 cert Effects — 줄 «Shadow» · 값 None·Soft·Strong · «그림자» 0 · 머리 ≠ 줄(겹치면 머리 = Effects)', async ({ page }) => {
  /* 지디 261212: #crt-fx-shadow 줄 라벨 «Shadow» · 값 «None · Soft · Strong»(SHADOW_LABEL 공용 = 모달·목업·그래프·이너카드 같이) · 머리 줄과 겹치면 머리 = Effects 절 이름 */
  const errs = await openBlock(page, 'addCertBlock()', 'cert-block');
  await rpTabFor(page, '#crt-fx-shadow', 'design');
  await page.evaluate(() => { const b = document.getElementById('crt-fx-sh-open'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); });   // 효과 줄 몸 펼침(라벨 둘이 같이 보이게)
  await expect(page.locator('#crt-fx-shadow')).toBeVisible();
  const r = await page.evaluate(() => {
    const sel = document.getElementById('crt-fx-shadow');
    const row = sel.closest('.prop-row');
    const lab = row?.querySelector('.prop-label')?.textContent.trim() ?? null;
    const head = document.querySelector('#crt-fx-sh .ui-fx-row-label')?.textContent.trim() ?? null;
    const all = [...document.querySelectorAll('#crt-fx-section .ui-fx-row-label, #crt-fx-section .prop-label')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim());
    return { lab, head, opts: [...sel.options].map((o) => o.textContent.trim()), all };
  });
  expect(r.lab, '줄 라벨').toBe('Shadow');
  expect(r.opts, '값').toEqual(['None', 'Soft', 'Strong']);
  expect(r.all.filter((t) => t === '그림자'), `«그림자» ${JSON.stringify(r.all)}`).toEqual([]);
  expect(r.head, '[전제] 효과 줄 머리').not.toBeNull();
  expect(r.head, '머리 = 줄과 안 겹침(겹치면 Effects)').not.toBe(r.lab);
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});

test('K4 글 블럭 Padding 절 — «Padding» 라벨 줄 걷음 · 가로·세로 아이콘 칸 둘 그대로', async ({ page }) => {
  const errs = await openBlock(page, "addTextBlock('body')", 'text-block');
  await rpTabFor(page, '#txt-ph-number', 'design');
  const r = await page.evaluate(() => {
    const slot = document.getElementById('txt-ph-number')?.closest('.ui-lay-slot');
    if (!slot) return null;
    const cells = [...slot.querySelectorAll('.ui-s2-cell')].filter((c) => c.getClientRects().length && c.querySelector('input.prop-number'));
    return {
      lab: cells.map((c) => [...c.children].filter((k) => k.tagName === 'SPAN' && !k.classList.contains('prop-xy-label') && k.getClientRects().length).map((k) => k.textContent.trim()).join('|')),
      ids: cells.map((c) => c.querySelector('input.prop-number').id),
      icons: cells.map((c) => !!c.querySelector('.prop-xy-label svg')),
    };
  });
  expect(r, '[전제] Padding 슬롯').not.toBeNull();
  expect(r.ids, '칸 둘(좌우·상하) 그대로').toEqual(['txt-ph-number', 'txt-pv-number']);
  expect(r.icons, '아이콘 칸 그대로').toEqual([true, true]);
  expect(r.lab.filter((t) => t === 'Padding'), `칸 위 라벨 ${JSON.stringify(r.lab)}`).toEqual([]);
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});
