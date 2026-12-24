/* newgrid-39-cell-copy-style-red-f4 — 0.9.16 B 39행 NEWGRID-CELL-COPY-STYLE-LOSS-01 빨 먼저(f4 · 탑 261225 · 바탕 7f4fd573a · 앱 0)
 *   원문: 새 그리드 칸 복사·넣기 때 자름(clip)·테두리·그림자가 안 따라감 · 미카사3 실앱 진짜 ⌘C⌘V = 바탕만
 *   장면 = _ng-clip-scene 2×2 · 칸 r1c0(빈 칸) 진짜 클릭 둘로 고름 → 패널로 꾸밈 셋(사용자 손 그대로):
 *     자름 = #ss-clip-toggle 켬 · 테두리 = #ss-border-w-num 에 3 + Enter · 그림자 = Effects 고르개 #ss-fx-add 에서 shadow
 *   꾸밈 키 = 손 앞·뒤 칸 dataset 다른 키(눈 가림 · 이름 안 박음) · 보임 = 계산 overflow · border-top-width · box-shadow · filter
 *   ⌘C/⌘V = page.keyboard(OS 클립 막음 · #314 B1 꼴) · 붙일 칸 = r1c1(빈 칸) 진짜 클릭 둘
 *   [전제] 붙인 칸 바탕 = 베낀 칸 바탕(붙임이 일어났다는 자 · 바탕은 #314 몫이라 단언 아님)
 *   R1 붙인 칸 = 베낀 칸과 꾸밈 키 값 같음 + 보임 넷 같음
 * 안 잰 것: 바탕(#314 몫) · 여러 칸 범위 · 다른 그리드 · ⌘Z. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickCell } = require('./_ng-clip-scene.js');

const look = (page, id) => page.evaluate((id) => { const k = document.getElementById(id), cs = getComputedStyle(k);
  return { ds: { ...k.dataset }, shown: { overflow: cs.overflow, borderTopWidth: cs.borderTopWidth, boxShadow: cs.boxShadow, filter: cs.filter } }; }, id);
const diff = (a, b) => Object.keys({ ...a, ...b }).filter((k) => a[k] !== b[k]);
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await frames2(page); await frames2(page); };

test('R1 자름·테두리·그림자 든 칸 ⌘C → 다른 칸 ⌘V = 꾸밈 따라옴', async ({ page }) => {
  const s = await scene(page);
  const src = s.cells[2], dst = s.cells[3];
  await page.evaluate((id) => { const k = document.getElementById(id); k.dataset.bg = '#ffcc00'; k.style.background = '#ffcc00'; }, src);   // 바탕 = 붙임이 일어났나 보는 자(원문 «바탕만 따라옴»)
  const a0 = await look(page, src);
  await pickCell(page, s, 2);
  const steps = [];
  const step = async (what, act) => { const b = await look(page, src); await act(); await settle(page); const a = await look(page, src); steps.push({ what, keys: diff(b.ds, a.ds), shown: diff(b.shown, a.shown) }); };
  await step('자름', () => page.locator('#ss-clip-toggle').check());
  await step('테두리', async () => { const n = page.locator('#ss-border-w-num'); await n.fill('3'); await n.press('Enter'); });
  await step('그림자', () => page.locator('#ss-fx-add').selectOption('shadow'));
  for (const st of steps) expect(st.keys.length + st.shown.length, `[전제] 패널 ${st.what} = 칸이 바뀜(${JSON.stringify(steps)})`).toBeGreaterThan(0);
  const a1 = await look(page, src);
  const keys = diff(a0.ds, a1.ds);
  await key(page, 'Meta+c');
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await pickCell(page, s, 3); await key(page, 'Meta+v'); await settle(page);
  const d = await look(page, dst);
  expect(d.ds.bg, '[전제] 붙임 일어남 = 바탕 따라옴').toBe('#ffcc00');
  const pick = (ds) => Object.fromEntries(keys.map((k) => [k, ds[k] ?? null]));
  expect({ ds: pick(d.ds), shown: d.shown }, `39행 붙인 칸 꾸밈(키 ${keys.join('·')})`).toEqual({ ds: pick(a1.ds), shown: a1.shown });
  expect(s.errs).toEqual([]);
});
