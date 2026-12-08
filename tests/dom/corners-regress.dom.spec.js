/* corners-regress.dom.spec.js — 모서리 따로(7-3) 지디 독립 리뷰(409d25fe0) ❶~❻ 재현 · 장면 = ⌘Z/리로드/패널 다시 열기/Mixed 켜기
 *   RG1 프레임 네 값이 리로드(rebindAll) 뒤에도 그림 [0,10,20,30](❶ save-load rebindAll 이 한 값으로 덮음)
 *   RG2 치수선 라벨 네 값이 리로드(makeAnnotationBlock 재생성) 뒤에도(❷)
 *   RG3 에셋·글 라벨 — r20 → 켬 → «왼위만» 30 = [30,20,20,20](❸ 나머지가 0 이 됨) · 넷 같아도 단추는 켜진 채
 *   RG4 프레임 r10 → 켬 → 한 값 칸 30(넷 30) → 다른 블럭 갔다 옴 → 끔 = 한 값 키 30 · 그림 30(❹) · 에셋 [5,20,20,20] → 끔 = 20(max)
 *   RG5 행 자식 Mixed(8·12) → 켬 → 왼위 0 = [0,8,8,8]·[0,12,12,12](❺ 제 값 잃음)
 *   RG6 한 값 쓰는 바깥 길(updateFrameBlock radius) = 따로 끔(네 키 지움 · ❻)
 * 2회차(f85f07bdf 리뷰): RG5b Mixed 켬 → 바로 끔 = 자식 제 값(N1 · 0 으로 덮임) · RG6b~e 바깥 길 넷(배너02 MCP · applyLabelStyleToItem · bindLabelItem · 태그 원형 전환 · N2)
 *   RG7 = 가드(재현 아님 — annotRedrawDim 은 처음부터 style 을 안 다시 지음) · RG9 에셋 [5,20,5,5] 패널 다시 열고 끔 = 20(왼위 ≠ max · 옛 [20,5,5,5] 는 왼위=max 라 헛시험이었다 · 3회차)
 * 3회차(9bbfb64f2 리뷰): RG10 자식 한 값 같고 모서리만 Mixed 끔 = 제 값 · RG11 원형 프리셋 = 네 키 지움 · RG12 원형 태그 켬→편집→끔 = % 유지 · RG13 키 없던 card 자식 Mixed 켬→끔 = 키 안 씀 · RG14 글 라벨 한 값 = max
 * train-k15 머지 뒤: RG15 Offset Path(새 한 값 바깥 길) = 새 도형 네 키 0 · 리로드 뒤 한 값
 * 빨강 기대: 409d25fe0 = RG1~RG6 빨강 · f9e4aa406 = RG15 빨강. */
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

test('RG4 프레임 r10 → 켬 → 넷 30 → 패널 다시 열림 → 끔 = 한 값 키 30 · 그림 30', async ({ page }) => {
  const errs = await boot(page);
  /* 장면 고침(인텔 9bbfb64f2 · srv 632011616): 두 번째 블럭을 넣으면 넣기 래퍼가 늦게 골라 프레임 패널이 안 열렸다 → 블럭 하나 · «다시 열림» = 풀고 다시 고름 */
  await page.evaluate(() => { window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); f.id = 'rgF'; });
  /* 프레임 패널 열기 = showFrameProperties(selectBlock 만으로는 프레임 패널이 안 열린다 — RG1 은 넣기 래퍼의 늦은 고름이 열어 줌 · srv c2ab1a91a :77 진단) */
  const openFrame = () => page.evaluate(() => { const f = document.getElementById('rgF'); window.deselectAll(); f.classList.add('selected'); window.showFrameProperties(f); });
  await openFrame();
  await page.waitForSelector('#ss-radius-num', { state: 'attached' });
  await set(page, 'ss-radius-num', 10); await click(page, 'ss-corners');
  for (const t of ['tl', 'tr', 'br', 'bl']) await set(page, `ss-radius-num-${t}`, 30);
  await openFrame();   // 패널 다시 열림
  await page.waitForSelector('#ss-corners', { state: 'attached' });
  expect(await page.getAttribute('#ss-radius-num', 'data-single'), '[전제] 다시 연 패널 = 한 값 키 10').toBe('10');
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

test('RG5b 행 자식 Mixed(8·12) → 켬 → 바로 끔 = 자식 제 값 그대로(N1)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block .section-inner');
    sec.insertAdjacentHTML('beforeend', '<div class="row" id="rgRow" data-layout="flex"><div class="col"><div class="card-block" id="rgK0" data-radius="8" style="border-radius:8px;min-height:80px;background:#eee"></div></div><div class="col"><div class="card-block" id="rgK1" data-radius="12" style="border-radius:12px;min-height:80px;background:#eee"></div></div></div>');
    window.rebindAll?.(); window.showRowProperties(document.getElementById('rgRow')); });
  await click(page, 'row-child-corners');
  expect(await page.evaluate(() => Object.keys(document.getElementById('rgK0').dataset).filter((k) => /^radius(Tl|Tr|Br|Bl)$/.test(k)).length), '[전제] 첫 클릭 뒤 네 키 생김').toBe(4);
  await click(page, 'row-child-corners');
  expect(await page.evaluate(() => ['rgK0', 'rgK1'].map((id) => document.getElementById(id).dataset.radius)), '★RG5b 한 값 키 제 값').toEqual(['8', '12']);
  expect(await radii(page, '#rgK0'), '★RG5b 자식0 그림 8').toEqual([8, 8, 8, 8]);
  expect(await radii(page, '#rgK1'), '★RG5b 자식1 그림 12').toEqual([12, 12, 12, 12]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG6b 배너02 바깥 길(updateBanner02Block radius) = 네 키 지움 · 그림 = 그 값', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addBanner02Block(); const b = [...document.querySelectorAll('#canvas .banner02-block')].pop(); b.id = 'rgB'; });
  await page.waitForFunction(() => document.getElementById('rgB')?.classList.contains('selected')); await page.evaluate(() => window.selectBlock('rgB'));
  await click(page, 'bn2-corners'); await four(page, 'bn2-radius-num');
  expect(await page.evaluate(() => ['Tl', 'Tr', 'Br', 'Bl'].map((t) => document.getElementById('rgB').dataset['radius' + t])), '[전제] four() 들어감').toEqual(['0', '10', '20', '30']);
  await page.evaluate(() => window.updateBanner02Block('rgB', { radius: 14 }));
  expect(await page.evaluate(() => Object.keys(document.getElementById('rgB').dataset).filter((k) => /^radius(Tl|Tr|Br|Bl)$/.test(k))), '★RG6b 네 키 0').toEqual([]);
  expect(await radii(page, '#rgB'), '★RG6b 그림 14').toEqual([14, 14, 14, 14]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG6c~e 라벨그룹 태그 바깥 길 셋 = 네 키 지움(applyLabelStyleToItem · bindLabelItem · 원형 전환)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addLabelGroupBlock(); const b = [...document.querySelectorAll('#canvas .label-group-block')].pop(); b.id = 'rgLG';
    [...b.querySelectorAll('.label-item')].forEach((it, i) => { it.id = 'rgI' + i; }); });
  const seed = () => page.evaluate(() => [...document.querySelectorAll('#rgLG .label-item')].forEach((it) => window.cornerRadii.writeCorners(it.dataset, 'radius', [0, 10, 20, 30])));
  const left = () => page.evaluate(() => [...document.querySelectorAll('#rgLG .label-item')].map((it) => Object.keys(it.dataset).filter((k) => /^radius(Tl|Tr|Br|Bl)$/.test(k)).length));
  await seed(); await page.evaluate(async () => { const m = await import('./js/label-presets.js'); m.applyLabelStyleToItem(document.getElementById('rgI0'), { radius: '16' }); });
  expect((await left())[0], '★RG6c applyLabelStyleToItem 뒤 네 키 0').toBe(0);
  await seed(); await page.evaluate(() => window.LabelShape.bindLabelItem(document.getElementById('rgI0'), 'pill', { kind: 'round', radius: 12, bg: '#111111', color: '#ffffff' }));
  expect((await left())[0], '★RG6d bindLabelItem 뒤 네 키 0').toBe(0);
  await seed(); await page.evaluate(() => window.updateLabelGroupBlock('rgLG', { shape: 'circle' }));
  expect((await left()).every((n) => n === 0), '★RG6e 원형 전환 뒤 네 키 0').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG7 치수선 점 끌기 길(annotRedrawDim) 뒤에도 라벨 네 값', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block .section-inner');
    const b = window.makeAnnotationBlock({ points: [[200, 160], [500, 160]], text: 'A', annotKind: 'dim' }); b.id = 'rgA'; sec.appendChild(b); window.showAnnotationProperties(b); });
  await click(page, 'annot-label-corners'); await four(page, 'annot-label-radius-num');
  await page.evaluate(() => { const b = document.getElementById('rgA'); const st = window.annotPropsFromDataset(b); st.points = [[220, 160], [520, 160]]; window.annotRedrawDim(b, st); });
  expect(await radii(page, '#rgA .annot-label'), '★RG7 다시 그린 라벨 = 네 값').toEqual([0, 10, 20, 30]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG9 에셋 [5,20,5,5] → 패널 다시 열고 끔 = 20(max · 왼위 아님)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].pop(); b.id = 'rgS'; });
  await page.waitForFunction(() => document.getElementById('rgS')?.classList.contains('selected')); await page.evaluate(() => window.selectBlock('rgS'));
  await set(page, 'asset-r-number', 5); await click(page, 'asset-corners'); await set(page, 'asset-r-number-tr', 20);
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('rgS'); });
  expect(await page.getAttribute('#asset-r-number', 'data-single'), 'RG9 다시 연 패널 한 값 = max 20(짧은 꼴 parseInt = 왼위 아님)').toBe('20');
  await click(page, 'asset-corners');
  expect(await radii(page, '#rgS'), '★RG9 끔 = 20').toEqual([20, 20, 20, 20]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const rowOf = (page, k0, k1) => page.evaluate(([k0, k1]) => { const sec = document.querySelector('#canvas .section-block .section-inner');
  const card = (id, a) => `<div class="card-block" id="${id}"${a}style="min-height:80px;background:#eee"></div>`;
  sec.insertAdjacentHTML('beforeend', `<div class="row" id="rgRow" data-layout="flex"><div class="col">${card('rgK0', k0)}</div><div class="col">${card('rgK1', k1)}</div></div>`);
  window.rebindAll?.(); window.showRowProperties(document.getElementById('rgRow')); }, [k0, k1]);

test('RG10 자식 한 값 10 같고 모서리만 Mixed(A=[12,12,12,20] B=[12,12,12,12]) → 켬→끔 = 자식 제 값(①)', async ({ page }) => {
  const errs = await boot(page);
  /* 한 값 키 둘 다 10(같음 = Mixed 아님) · 모서리만 A=[12,12,12,20] B=[12,12,12,12] — 옛 코드는 접는 값 12(null→0 max) ≠ 한 값 10 이라 r.apply(12) 가 A 의 20 을 덮었다(9bbfb64f2 리뷰 ① · 앞 판 RG10 은 한 값 12 라 헛시험) */
  await rowOf(page, ' data-radius="10" data-radius-tl="12" data-radius-tr="12" data-radius-br="12" data-radius-bl="20" ', ' data-radius="10" data-radius-tl="12" data-radius-tr="12" data-radius-br="12" data-radius-bl="12" ');
  await page.evaluate(() => { document.getElementById('rgK0').style.borderRadius = '12px 12px 12px 20px'; document.getElementById('rgK1').style.borderRadius = '12px'; window.showRowProperties(document.getElementById('rgRow')); });
  await expect(page.locator('#row-child-corners'), '[전제] 켜진 채 열림').toHaveAttribute('aria-pressed', 'true');
  await click(page, 'row-child-corners');
  expect(await page.evaluate(() => ['rgK0', 'rgK1'].map((id) => document.getElementById(id).dataset.radius)), '★RG10 A = 20(제 max) · B = 12').toEqual(['20', '12']);
  expect(await radii(page, '#rgK0'), '★RG10 A 그림 20').toEqual([20, 20, 20, 20]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG11 원형 프리셋(applyLabelStyleToItem shape circle) = 네 키 지움(②)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addLabelGroupBlock(); const b = [...document.querySelectorAll('#canvas .label-group-block')].pop(); b.id = 'rgLG'; b.querySelector('.label-item').id = 'rgI0'; });
  await page.evaluate(async () => { const it = document.getElementById('rgI0'); window.cornerRadii.writeCorners(it.dataset, 'radius', [0, 10, 20, 30]);
    const m = await import('./js/label-presets.js'); m.applyLabelStyleToItem(it, { shape: 'circle' }); });
  expect(await page.evaluate(() => Object.keys(document.getElementById('rgI0').dataset).filter((k) => /^radius(Tl|Tr|Br|Bl)$/.test(k)).length), '★RG11 네 키 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG12 원형 태그(50%) 켬 → 편집 → 끔 = 한 값 키·그림 50% 유지(③)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addLabelGroupBlock(); const b = [...document.querySelectorAll('#canvas .label-group-block')].pop(); b.id = 'rgLG';
    const it = b.querySelector('.label-item'); it.id = 'rgI0'; it.style.borderRadius = '50%'; it.dataset.radius = '50%'; window.showLabelGroupProperties(b, it); });
  await click(page, 'lg-item-corners'); await set(page, 'lg-item-radius-number-tl', 4); await click(page, 'lg-item-corners');
  expect(await page.evaluate(() => { const it = document.getElementById('rgI0'); return [it.dataset.radius, it.style.borderRadius]; }), '★RG12 % 유지').toEqual(['50%', '50%']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG13 radius 키 없던 옛 card 자식 Mixed 켬→끔 = 키 안 씀(④ 옛 바이트)', async ({ page }) => {
  const errs = await boot(page);
  await rowOf(page, ' ', ' data-radius="12" ');
  const ds0 = await page.evaluate(() => JSON.stringify({ ...document.getElementById('rgK0').dataset }));
  await click(page, 'row-child-corners'); await click(page, 'row-child-corners');
  expect(await page.evaluate(() => JSON.stringify({ ...document.getElementById('rgK0').dataset })), '★RG13 키 없던 자식 dataset 그대로').toBe(ds0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('RG14 글 라벨 [5,20,5,5] → 패널 다시 열면 한 값 = max 20', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addTextBlock('label'); const b = [...document.querySelectorAll('#canvas .text-block')].pop(); b.id = 'rgS'; });
  await page.waitForFunction(() => document.getElementById('rgS')?.classList.contains('selected')); await page.evaluate(() => window.selectBlock('rgS'));
  await set(page, 'label-radius-number', 5); await click(page, 'label-corners'); await set(page, 'label-radius-number-tr', 20);
  await page.evaluate(() => { window.deselectAll(); window.selectBlock('rgS'); });
  expect(await page.getAttribute('#label-radius-number', 'data-single'), '★RG14 한 값 = max 20(computed 왼위 아님)').toBe('20');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* RG15(train-k15 머지 뒤 · W7) — 새로 들어온 한 값 바깥 길 Offset Path(js/offset-path.js · 0.9.13 77): 도형 감싼 프레임이 네 키를 가지면 복제본이 네 키를 그대로 물려받아
   한 값(box.r)과 어긋남(리로드 rebindAll = 옛 네 값으로 되그림) · 기대 = 새 도형은 한 값만(네 키 0 · 리뷰 ❻ 꼴) · 원본 네 키 그대로 */
test('RG15 Offset Path 바깥 길 = 새 도형 네 키 0 · 리로드 뒤 한 값 · 원본 네 키 그대로', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => {
    const sec = document.querySelector('#canvas .section-block'); sec.id = 'sO'; window.addShapeBlock('rectangle');
    const shp = [...sec.querySelectorAll('.shape-block')].pop(), wr = shp.parentElement; shp.id = 'oS'; wr.id = 'oW';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(shp) || wr);
    wr.dataset.radius = '10'; window.cornerRadii.writeCorners(wr.dataset, 'radius', [0, 10, 20, 30]); wr.style.borderRadius = window.cornerRadii.cornersCss([0, 10, 20, 30]);
    const r = window.applyOffsetPath(shp, 10, 'round'); if (!r.ok) throw new Error(r.why);
    const n = [...sec.querySelectorAll('.shape-block')].find((s) => s !== shp); n.parentElement.id = 'oN';
  });
  const keys = (id) => page.evaluate((id) => Object.keys(document.getElementById(id).dataset).filter((k) => /^radius(Tl|Tr|Br|Bl)$/.test(k)), id);
  expect(await keys('oN'), '★RG15 새 도형 네 키 0').toEqual([]);
  expect(await keys('oW'), 'RG15 원본 네 키 그대로').toEqual(['radiusTl', 'radiusTr', 'radiusBr', 'radiusBl']);
  await reload(page);
  const r = await radii(page, '#oN');
  expect(new Set(r).size, '★RG15 리로드 뒤 새 도형 = 한 값(넷 같음)').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
