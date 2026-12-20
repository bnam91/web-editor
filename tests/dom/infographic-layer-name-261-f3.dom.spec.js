/* infographic-layer-name-261-f3 — 시트 0.9.15 #261 T2-15510-33 «[그래프 블럭] 인포그래픽 버튼 좌측레이어가 그리드블럭으로 표시되는 문제» · 빨 먼저
 *   f3 시험 손 · 고칠 손 pos(갈래 D·C 뒤) · 지디 배치 261215 · 표 RP-TOP15.md 8번(대성 e92f521e) · 바탕 ng df1ab98df · 앱 0
 * 자리(짐작 · 대성): 레이어 = js/panels/layer-panel-items.js isGrid(:207) → type 'grid' → labels.grid 'Grid'(:232)
 *                   패널 머리 = js/props/prop-grid.js blockHeaderHTML defaultName 'Grid Block'(:4298)
 *   인포그래픽 = 설계상 grid-block + data-ifg-preset(js/blocks/grid-infographic.js addInfographicBlock) · 넣는 단추 글 = «Infographic»(index.html:793)
 * 줄 찾기 = block._layerItem(레이어 패널이 블럭에 다는 자기 줄 · layer-panel-items.js:404)
 * 길: 섹션 하나 → addInfographicBlock()(= Component › Infographic 단추가 부르는 함수) → 레이어 줄 읽음 → 그 줄 누름(사람 손 고르기) → 패널 머리 이름 읽음
 *   L1 [빨] 인포그래픽 레이어 줄 이름 = Infographic(Grid 아님)
 *   L2 [빨] 인포그래픽 고른 패널 머리 이름 = Infographic 이 듦(Grid 아님)
 *   C1 [대조] 맨 그리드(addGridBlock) = 레이어 «Grid» · 머리 «Grid Block» 그대로(고침이 맨 그리드 이름을 바꾸면 안 됨)
 * 낱말: 기대 = 넣는 단추 글 «Infographic» 이 듦(머리 «Infographic» / «Infographic Block» 어느 쪽이든 초) · 레이어 오른 칸 종류 글(layer-item-type)은 이 줄 밖(로그만)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function make(page, fn) {
  const errs = await bootApp(page);
  const id = await page.evaluate(async (fn) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s);
    const before = new Set(document.querySelectorAll('.grid-block'));
    window[fn]();
    const g = [...document.querySelectorAll('.grid-block')].find((e) => !before.has(e));
    return g ? g.id : null;
  }, fn);
  expect(id, `[전제] ${fn}() 로 grid-block 하나 생김`).toBeTruthy();
  await page.waitForFunction((id) => !!document.getElementById(id)?._layerItem?.isConnected, id, { timeout: 3000 }).catch(() => {});
  return { errs, id };
}
const rowOf = (page, id) => page.evaluate((id) => {
  const it = document.getElementById(id)?._layerItem;
  return it ? { name: it.querySelector('.layer-item-name')?.textContent, tag: it.querySelector('.layer-item-type')?.textContent, ifg: document.getElementById(id).dataset.ifgPreset || null } : null;
}, id);
async function headOf(page, id) {
  const ok = await page.evaluate((id) => { const it = document.getElementById(id)?._layerItem;
    if (!it) return false; it.scrollIntoView({ block: 'center' }); return true; }, id);
  expect(ok, '[전제] 레이어 줄 있음').toBe(true);
  const box = await page.evaluate((id) => { const it = document.getElementById(id)?._layerItem;
    const r = it.querySelector('.layer-item-name').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
  await page.mouse.click(box[0], box[1]);
  await page.waitForFunction((id) => document.getElementById(id)?.classList.contains('selected') && !!document.querySelector('#panel-right .prop-block-name, .prop-block-name'), id, { timeout: 3000 }).catch(() => {});
  await raf(page);
  return page.evaluate((id) => ({ sel: document.getElementById(id).classList.contains('selected'), head: document.querySelector('.prop-block-name')?.textContent?.trim() ?? null,
    headId: document.querySelector('.prop-block-id')?.textContent?.trim() ?? null }), id);
}

test('L1 [빨] 인포그래픽 레이어 줄 이름 = Infographic(Grid 아님)', async ({ page }) => {
  const { errs, id } = await make(page, 'addInfographicBlock');
  const r = await rowOf(page, id);
  console.log('[L1 실측]', JSON.stringify(r));
  expect(r?.ifg, '[전제] 인포그래픽 표식(data-ifg-preset) 있음').toBeTruthy();
  expect({ hasInfographic: /Infographic/.test(r?.name || ''), isGrid: /^Grid\b/.test(r?.name || '') }, `★인포그래픽 레이어 이름 «${r?.name}»(종류 칸 «${r?.tag}»)`).toEqual({ hasInfographic: true, isGrid: false });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('L2 [빨] 인포그래픽 고른 패널 머리 = Infographic(Grid 아님)', async ({ page }) => {
  const { errs, id } = await make(page, 'addInfographicBlock');
  const h = await headOf(page, id);
  console.log('[L2 실측]', JSON.stringify(h));
  expect(h.sel && h.headId === id, `[전제] 레이어 줄 누름 = 그 블럭 고름 · 머리 id 같음(지금 ${h.headId})`).toBe(true);
  expect({ hasInfographic: /Infographic/.test(h.head || ''), isGrid: /^Grid\b/.test(h.head || '') }, `★인포그래픽 패널 머리 «${h.head}»`).toEqual({ hasInfographic: true, isGrid: false });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C1 [대조] 맨 그리드 = 레이어 «Grid» · 머리 «Grid Block» 그대로', async ({ page }) => {
  const { errs, id } = await make(page, 'addGridBlock');
  const r = await rowOf(page, id);
  const h = await headOf(page, id);
  console.log('[C1 실측]', JSON.stringify({ r, h }));
  expect(r?.ifg, '[전제] 맨 그리드 = 인포그래픽 표식 없음').toBeNull();
  expect({ name: r?.name, head: h.head, sel: h.sel }, '맨 그리드 이름 그대로').toEqual({ name: 'Grid', head: 'Grid Block', sel: true });
  expect(errs, errs.join('\n')).toEqual([]);
});
