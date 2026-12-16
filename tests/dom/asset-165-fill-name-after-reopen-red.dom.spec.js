/* asset-165-fill-name-after-reopen-red — 시트 0.9.15 165 ASSET-FILL-ROW-NAME-HEX-AFTER-REOPEN-01 재현 먼저(갈래 F 빌림 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 train ab71ba258 · 앱 0)
 *   원문: 에셋 배경 그라데이션 저장 → 다시 열기 뒤 Fill 칠 줄 이름칸이 «Linear» 대신 «A0A0A0»(저장 값은 같음 · 보이는 이름만)
 *   장면: 섹션 › 빈 에셋 · 배경 linear-gradient(dataset.bgColor + style · 저장 꼴) → serializeProject → applyProjectData(다시 열기) → 에셋 진짜 클릭 고름
 *   R1 다시 연 뒤 #asset-bg-hex = «Linear»(data-fill-kind linear) · R2 다시 열기 없이 같은 고름도 같음(첫 ×1: 둘 다 «FF0000» · kind linear = 다시 열기 몫 아님 · 패널 새로 그릴 때 이름칸 = 첫 스탑 hex · 원문 A0A0A0 = 그 장면 첫 스탑 짐작) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const G = 'linear-gradient(90deg, rgb(255, 0, 0) 0%, rgb(0, 0, 255) 100%)';

async function build(page, reopen) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (G) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock(); const a = [...document.querySelectorAll('.asset-block')].find((e) => !b.has(e));
    a.id = 'a165'; a.dataset.bgColor = G; a.style.background = G; window.deselectAll();
  }, G);
  if (reopen) await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await raf(page);
  const st = await page.evaluate(() => document.getElementById('a165')?.dataset.bgColor || null);
  expect(st, '[전제] 저장 값 = 그라데이션 그대로').toBe(G);
  await page.evaluate(() => document.getElementById('a165').scrollIntoView({ block: 'center' })); await raf(page);
  const r = await page.evaluate(() => { const x = document.getElementById('a165').getBoundingClientRect(); return { x: x.left + x.width / 2, y: x.top + x.height / 2 }; });
  await page.mouse.click(r.x, r.y); await raf(page);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('asset-bg-hex')), '[전제] 에셋 패널 Fill 줄').toBe(true);
  return errs;
}
const nameOf = (page) => page.evaluate(() => { const h = document.getElementById('asset-bg-hex'); return { v: h.value, kind: h.dataset.fillKind || null, focused: document.activeElement === h }; });

for (const [id, reopen] of [['R1', true], ['R2', false]]) {   // 첫 ×1: 다시 열기 없이도 같은 빨(FF0000 · kind linear) → K1 아님 · R2(패널 새로 그릴 때 이름 대신 첫 스탑 hex)
  test(`${id} 에셋 배경 그라데이션${reopen ? ' 저장→다시 열기 뒤' : '(다시 열기 없이)'} 고름 = Fill 이름칸 «Linear»`, async ({ page }) => {
    const errs = await build(page, reopen);
    const n = await nameOf(page);
    expect(n.focused, '[전제] 이름칸 초점 아님(초점 = HEX 보임 길 제외)').toBe(false);
    expect({ v: n.v, kind: n.kind }, `${id} Fill 이름칸 ${JSON.stringify(n)}`).toEqual({ v: 'Linear', kind: 'linear' });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
