/* rp-199-no-blktpl-row-f4 — #199 T1-15360-5-2 새 그리드·프레임 우측패널 몸 «블록 템플릿으로 저장» 줄 뺌(탑 ASSIGN-T-261216 · 고칠 손 typo · 앱 0 · 바탕 train 9074159cd)
 *   R1 [빨] 새 그리드(addFrameGrid) 패널 = 몸 줄 «블록 템플릿으로 저장»(#blk-tpl-toggle · #blk-tpl-form) 없음
 *   R2 [빨] 프레임(addFrameBlock) 패널 = 같음
 *   RC [대조] 둘 다 머리 ＋ «컴포넌트로 저장»(#ss-tpl-toggle) 은 그대로 있음(저장 길 하나 남음) — 지금 초
 *   보기 탭 둘(Design/Component) 다 봄 · 줄 = 보이는 글 «블록 템플릿으로 저장» 또는 #blk-tpl-* 보이는 것
 *   ⚠️고친 뒤 기대 갈음 필요 이웃(blk-tpl id 셈 · 시험 손 몫 = f4): bt2-safety · c8b-13544 · common-p13-words · frame-std-f1 T-10 · std2-b16-ticket-frame-tpl 등(커밋 글 목록)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (kind) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b0 = new Set(c.querySelectorAll('.frame-block'));
    if (kind === 'grid') window.addFrameGrid(); else window.addFrameBlock();
    const f = [...c.querySelectorAll('.frame-block')].find((e) => !b0.has(e) && !e.dataset.textFrame && (kind !== 'grid' || e.dataset.layout === 'grid'));
    f.id = 'tF'; window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
  }, kind);
  await f2(page);
  expect(await page.evaluate((kind) => { const f = document.getElementById('tF'); return !!f && (kind !== 'grid' || f.dataset.layout === 'grid'); }, kind), `[전제] ${kind} 만들고 패널 띄움`).toBe(true);
  return errs;
}
/* 두 보기 다 훑어 본 것 모음 */
async function look(page) {
  const out = { row: [], tpl: false };
  for (const k of ['design', 'component']) {
    await rpTab(page, k); await f2(page);
    const r = await page.evaluate(() => { const P = document.getElementById('panel-right'), vis = (e) => !!e && e.getClientRects().length > 0;
      const txt = [...P.querySelectorAll('*')].filter((e) => !e.children.length && vis(e) && e.textContent.trim() === '블록 템플릿으로 저장').length;
      const ids = ['blk-tpl-toggle', 'blk-tpl-form'].filter((id) => vis(P.querySelector('#' + id)));
      return { txt, ids, tpl: vis(P.querySelector('#ss-tpl-toggle')) }; });
    if (r.txt || r.ids.length) out.row.push(`${k}: 글 ${r.txt} · ${r.ids.join(',')}`);
    out.tpl = out.tpl || r.tpl;
  }
  return out;
}
for (const [id, kind, name] of [['R1', 'grid', '새 그리드'], ['R2', 'frame', '프레임']]) test(`${id} [빨] #199 ${name} 패널 몸 «블록 템플릿으로 저장» 줄 없음`, async ({ page }) => {
  const errs = await scene(page, kind);
  const r = await look(page);
  expect(r.row, `#199 ${id} ${name} 패널에 «블록 템플릿으로 저장» 줄 남음`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] 새 그리드·프레임 머리 ＋ «컴포넌트로 저장»(#ss-tpl-toggle) 있음', async ({ page }) => {
  for (const kind of ['grid', 'frame']) {
    const errs = await scene(page, kind);
    expect((await look(page)).tpl, `[대조] ${kind} 머리 #ss-tpl-toggle 보임`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  }
});
