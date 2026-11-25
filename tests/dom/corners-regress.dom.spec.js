/* corners-regress.dom.spec.js — 모서리 따로(7-3) 지디 독립 리뷰(409d25fe0) ❶~❻ 재현 · 장면 = ⌘Z/리로드/패널 다시 열기/Mixed 켜기
 *   RG1 프레임 네 값이 리로드(rebindAll) 뒤에도 그림 [0,10,20,30](❶ save-load rebindAll 이 한 값으로 덮음)
 *   RG2 치수선 라벨 네 값이 리로드(makeAnnotationBlock 재생성) 뒤에도(❷)
 *   RG3 에셋·글 라벨 — r20 → 켬 → «왼위만» 30 = [30,20,20,20](❸ 나머지가 0 이 됨) · 넷 같아도 단추는 켜진 채
 *   RG4 프레임 r10 → 켬 → 한 값 칸 30(넷 30) → 다른 블럭 갔다 옴 → 끔 = 한 값 키 30 · 그림 30(❹) · 에셋 [5,20,20,20] → 끔 = 20(max)
 *   RG5 행 자식 Mixed(8·12) → 켬 → 왼위 0 = [0,8,8,8]·[0,12,12,12](❺ 제 값 잃음)
 *   RG6 한 값 쓰는 바깥 길(updateFrameBlock radius) = 따로 끔(네 키 지움 · ❻)
 * 빨강 기대: 409d25fe0 = RG1~RG6 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
  });
  return errs;
}
const set = (page, id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
const click = (page, id) => page.evaluate((id) => document.getElementById(id).click(), id);
const radii = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); const cs = getComputedStyle(e);
  return ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map((p) => parseFloat(cs[p])); }, sel);
const reload = (page) => page.evaluate(async () => { const s = window.serializeProject(); window.deselectAll(); await window.applyProjectData(JSON.parse(s)); });
const four = async (page, numId) => { for (const [t, v] of [['tl', 0], ['tr', 10], ['br', 20], ['bl', 30]]) await set(page, `${numId}-${t}`, v); };

test('RG1 프레임 네 값 — 리로드(rebindAll) 뒤에도 그림 [0,10,20,30]', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); f.id = 'rgF'; window.selectBlock('rgF'); });
  await set(page, 'ss-radius-num', 12); await click(page, 'ss-corners'); await four(page, 'ss-radius-num');
  expect(await radii(page, '#rgF'), '[전제] 켬 그림').toEqual([0, 10, 20, 30]);
  await reload(page);
  expect(await radii(page, '#rgF'), '★RG1 리로드 뒤 그림 = 네 값(한 값 12 로 덮이면 안 됨)').toEqual([0, 10, 20, 30]);
  await page.evaluate(() => window.rebindAll?.());
  expect(await radii(page, '#rgF'), 'rebindAll 한 번 더').toEqual([0, 10, 20, 30]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG2 치수선 라벨 네 값 — 리로드(재생성) 뒤에도', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block .section-inner');
    const b = window.makeAnnotationBlock({ points: [[200, 160], [500, 160]], text: 'A', annotKind: 'dim' }); b.id = 'rgA'; sec.appendChild(b); window.showAnnotationProperties(b); });
  await click(page, 'annot-label-corners'); await four(page, 'annot-label-radius-num');
  expect(await radii(page, '#rgA .annot-label'), '[전제] 켬 그림').toEqual([0, 10, 20, 30]);
  await reload(page);
  expect(await page.evaluate(() => ['Tl', 'Tr', 'Br', 'Bl'].map((t) => document.getElementById('rgA').dataset['labelRadius' + t])), '★RG2 네 키 남음').toEqual(['0', '10', '20', '30']);
  expect(await radii(page, '#rgA .annot-label'), '★RG2 리로드 뒤 그림 = 네 값').toEqual([0, 10, 20, 30]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [name, make, numId, prefix, sel] of [
  ['asset', () => { window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].pop(); b.id = 'rgS'; window.selectBlock('rgS'); }, 'asset-r-number', 'asset', '#rgS'],
  ['label', () => { window.addTextBlock('label'); const b = [...document.querySelectorAll('#canvas .text-block')].pop(); b.id = 'rgS'; window.selectBlock('rgS'); }, 'label-radius-number', 'label', '#rgS [class^="tb-"]'],
]) {
  test(`RG3 ${name} — r20 → 켬 → 왼위만 30 = [30,20,20,20] · 넷 같아도 단추 켜진 채`, async ({ page }) => {
    const errs = await boot(page);
    await page.evaluate(`(${make})()`);
    await set(page, numId, 20); await click(page, `${prefix}-corners`);
    await expect(page.locator(`#${prefix}-corners`), '★넷 같아도 켜진 채').toHaveAttribute('aria-pressed', 'true');
    await set(page, `${numId}-tl`, 30);
    expect(await radii(page, sel), '★RG3 나머지 셋은 20 그대로').toEqual([30, 20, 20, 20]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('RG4 프레임 r10 → 켬 → 넷 30 → 다른 블럭 갔다 옴 → 끔 = 한 값 키 30 · 그림 30', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); f.id = 'rgF';
    window.addAssetBlock(); const a = [...document.querySelectorAll('#canvas .asset-block')].pop(); a.id = 'rgO'; window.selectBlock('rgF'); });
  await set(page, 'ss-radius-num', 10); await click(page, 'ss-corners');
  for (const t of ['tl', 'tr', 'br', 'bl']) await set(page, `ss-radius-num-${t}`, 30);
  await page.evaluate(() => { window.selectBlock('rgO'); window.selectBlock('rgF'); });
  await click(page, 'ss-corners');
  expect(await page.evaluate(() => document.getElementById('rgF').dataset.radius), '★RG4 끔 = 한 값 키 = max 30').toBe('30');
  expect(await radii(page, '#rgF'), '★RG4 그림 30').toEqual([30, 30, 30, 30]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG4b 에셋 [5,20,20,20] → 끔 = 20(max · 왼위로 접지 않음)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].pop(); b.id = 'rgS'; window.selectBlock('rgS'); });
  await set(page, 'asset-r-number', 20); await click(page, 'asset-corners'); await set(page, 'asset-r-number-tl', 5);
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('rgS'); });
  await click(page, 'asset-corners');
  expect(await radii(page, '#rgS'), '★RG4b 끔 = max 20').toEqual([20, 20, 20, 20]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG5 행 자식 Mixed(8·12) → 켬 → 왼위 0 = 자식마다 제 값', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block .section-inner');
    sec.insertAdjacentHTML('beforeend', '<div class="row" id="rgRow" data-layout="flex"><div class="col"><div class="card-block" id="rgK0" data-radius="8" style="border-radius:8px;min-height:80px;background:#eee"></div></div><div class="col"><div class="card-block" id="rgK1" data-radius="12" style="border-radius:12px;min-height:80px;background:#eee"></div></div></div>');
    window.rebindAll?.(); window.showRowProperties(document.getElementById('rgRow')); });
  expect(await page.inputValue('#row-child-r-number'), '[전제] Mixed').toBe('');
  await click(page, 'row-child-corners'); await set(page, 'row-child-r-number-tl', 0);
  expect(await radii(page, '#rgK0'), '★RG5 자식0 = [0,8,8,8]').toEqual([0, 8, 8, 8]);
  expect(await radii(page, '#rgK1'), '★RG5 자식1 = [0,12,12,12]').toEqual([0, 12, 12, 12]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG6 바깥 길 updateFrameBlock({radius}) = 따로 끔(네 키 지움)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); f.id = 'rgF'; window.selectBlock('rgF'); });
  await click(page, 'ss-corners'); await four(page, 'ss-radius-num');
  await page.evaluate(() => window.updateFrameBlock('rgF', { radius: 14 }));
  expect(await page.evaluate(() => Object.keys(document.getElementById('rgF').dataset).filter((k) => /^radius(Tl|Tr|Br|Bl)$/.test(k))), '★RG6 네 키 0').toEqual([]);
  expect(await radii(page, '#rgF'), 'RG6 그림 = 한 값 14').toEqual([14, 14, 14, 14]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
