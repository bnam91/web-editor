/* comptab-assert-guard.dom.spec.js — rpTabFor(page, sel, want) 자체 양성대조(저장소 안 · 지디 리뷰 덧 ① 12-11).
 * 헬퍼가 soft 로 바뀌거나 단언이 지워지면 여기서 빨강: 탭 뒤집음 · 셋째 인자 없음 · 절 밖 칸에 탭 · 절 안 칸에 null · 없는 칸에 탭 = rejects.
 * 같은 판에서 맞는 부름은 풀림(짝 음성) · 앱 손 0 · 고정 sleep 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용'], rows: [['A', '1'], ['B', '2']] });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
    window.__b.scrollIntoView({ block: 'center' });
  });
  return errs;
}
const OUT = '#layer-panel-body .layer-item';   // 절 밖 칸(레이어 패널)

test('G1 표 블록 — Design 절 칸 #tbl-size-number: 맞는 탭 풀림 · 뒤집음·없음·null = rejects', async ({ page }) => {
  const errs = await setup(page);
  await rpTabFor(page, '#tbl-size-number', 'design');
  await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]')).toHaveAttribute('aria-selected', 'true');
  await expect(rpTabFor(page, '#tbl-size-number', 'component'), '★탭 뒤집음 = 빨강').rejects.toThrow(/칸의 절 탭 = 기대 탭 component/);
  await expect(rpTabFor(page, '#tbl-size-number'), '★셋째 인자 없음 = 빨강').rejects.toThrow(/표에 없음: #tbl-size-number/);
  await expect(rpTabFor(page, '#tbl-size-number', 'Design'), '★틀린 글 = 빨강').rejects.toThrow(/셋째 인자 기대 탭/);
  await expect(rpTabFor(page, '#tbl-size-number', null), '★절 안 칸에 null = 빨강').rejects.toThrow(/null\(절 밖 칸\)인데 절 안 칸/);
  expect(errs).toEqual([]);
});

test('G2 표 칸 — Component 절 칸 #tblc-img-add: 맞는 탭 풀림 · 뒤집음 = rejects', async ({ page }) => {
  await setup(page);
  await page.locator('.table-block tbody tr:nth-child(2) td:nth-child(2)').click();
  await rpTabFor(page, '#tblc-img-add', 'component');
  await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]')).toHaveAttribute('aria-selected', 'true');
  await expect(rpTabFor(page, '#tblc-img-add', 'design'), '★탭 뒤집음 = 빨강').rejects.toThrow(/칸의 절 탭 = 기대 탭 design/);
});

test('G3 절 밖 칸·없는 칸 — null 풀림 · 탭 적으면 rejects', async ({ page }) => {
  await setup(page);
  await expect(page.locator(OUT).first()).toBeAttached();
  await rpTabFor(page, OUT, null);
  await expect(rpTabFor(page, OUT, 'design'), '★절 밖 칸에 탭 = 빨강').rejects.toThrow(/칸의 절 탭 = 기대 탭 design/);
  await rpTabFor(page, '#comptab-guard-none', null);
  await expect(rpTabFor(page, '#comptab-guard-none', 'component'), '★없는 칸에 탭 = 빨강(attached 기다린 뒤)').rejects.toThrow(/칸 있음/);
});
