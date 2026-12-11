/* std128-w4.dom.spec.js — 매트릭스 128 W4 묶음(현빈 22:06 «128칸도 0.9.13 에 최대한» · task-std128.md · PLAN-128 ② W4 줄)
 *   칸 하나 = 그 절을 공용 부품으로 — 여기서 재는 것 = «표준 부품 씀» + 옛 배선(키·이력) 그대로
 *   D1 Slide.layout     점/진행바 sliderRowHTML 넷 → layoutSlotNumberHTML(키 layout.dotGap·dotSpace·barThick)
 *   I1 InfoCard.appearance(모) 표준 Opacity 절(appearanceSectionHTML · readBlockOpacity/setBlockOpacity 옛 계약)
 *   R1 Radial.special   Center 크기·가로 밀기 _pairRow 슬라이더 → layoutSlotNumberHTML(키 centerSize·centerDx)
 *   B1 Bridge.special   Tail 슬라이더 다섯(물결 둘 · V 셋) → layoutSlotNumberHTML(키 bridgeWave*·bridgeWidth·Depth·Arc)
 * 빨강 기대: 0fcfcf4bf = D1(×2)·I1·R1·B1(×2) 빨강 6 · 탑 261126 몫 줄임 = IAL-B 패널만(Page·Section·Row·Gap = W6) · Q1(QA 안내 <p> → title · 탑 판정) 빨강 1 더 · R2(×2)·F1(위험 칸 GO 현빈 02:01 · 저장 무변) 빨강 3 더. */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');

async function scene(page, body) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (body) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.deselectAll(); window.selectSection(s);
    await new Function('s', `return (async () => { ${body} })()`)(s);
  }, body);
  return errs;
}
const blockScene = (page, add, cls, show) => scene(page, `${add}; const b = [...document.querySelectorAll('#canvas .${cls}')].pop(); window.selectBlock?.(b.id); window.${show}(b);`);
/* 이 절(들) 안 슬라이더 수 · 칸들이 표준 슬롯 숫자(.ui-lay-slot-num[data-part=layout]) 안인가 */
const slotState = (page, ids) => page.evaluate((ids) => ({
  sliders: document.querySelectorAll('#panel-right input[type="range"]:not([data-lay-for])').length,
  notSlot: ids.filter((id) => !document.getElementById(id)?.closest('.ui-lay-slot-num[data-part="layout"]')),
  noScrub: ids.filter((id) => !document.getElementById(id + '-scrub')),
}), ids);
const setNum = (page, id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);

for (const kind of ['dots', 'bar']) {
  test(`D1 Slide.layout ${kind} — 표시 줄 수 = 슬롯 숫자(슬라이더 0) · 치면 layout 키에 먹음`, async ({ page }) => {
    const errs = await blockScene(page, 'window.addSlideBlock()', 'slide-block', 'showSlideProperties');
    await page.selectOption('#sld-dots-kind', kind);
    const ids = kind === 'dots' ? ['sld-dotgap-number', 'sld-dotspace-number'] : ['sld-bargap-number', 'sld-barh-number'];
    await expect(page.locator('#' + ids[0])).toBeAttached();
    const r = await slotState(page, ids);
    expect({ notSlot: r.notSlot, noScrub: r.noScrub }, '★표준 슬롯 숫자').toEqual({ notSlot: [], noScrub: [] });
    expect(await page.evaluate((ids) => ids.filter((id) => document.getElementById(id.replace('-number', '-slider'))), ids), '★옛 슬라이더 걷음').toEqual([]);
    await setNum(page, ids[1], 7);
    const L = await page.evaluate(() => { const b = [...document.querySelectorAll('#canvas .slide-block')].pop(); return window.readSlideState ? window.readSlideState(b).layout : JSON.parse(b.dataset.slideLayout || '{}'); });
    expect(kind === 'dots' ? L.dotSpace : L.barThick, '★키 그대로').toBe(7);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('I1 InfoCard.appearance — 표준 Opacity 절 · 치면 블럭 불투명도', async ({ page }) => {
  const errs = await blockScene(page, 'window.addInfoCardBlock()', 'infocard-block', 'showInfoCardProperties');
  const r = await page.evaluate(() => { const n = document.getElementById('ifc-opacity'); return { sec: n?.closest('.prop-section[data-sec]')?.dataset.sec || null, part: !!n?.closest('[data-part="appearance"]'), v: n?.value ?? null }; });
  expect(r, '★표준 Appearance Opacity').toEqual({ sec: 'appearance', part: true, v: '100' });
  await setNum(page, 'ifc-opacity', 40);
  expect(await page.evaluate(() => window.readBlockOpacity?.([...document.querySelectorAll('#canvas .infocard-block')].pop())), '★블럭 불투명도 40').toBe(40);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R1 Radial.special Center — 크기·가로 밀기 = 슬롯 숫자(슬라이더 0) · 치면 키', async ({ page }) => {
  const errs = await blockScene(page, 'window.addRadialBlock()', 'radial-block', 'showRadialProperties');
  const ids = ['rdl-center-number', 'rdl-centerdx-number'];
  await expect(page.locator('#rdl-center-number')).toBeAttached();
  expect(await slotState(page, ids), '★표준 슬롯 숫자').toMatchObject({ notSlot: [], noScrub: [] });
  expect(await page.evaluate(() => ['rdl-center-slider', 'rdl-centerdx-slider'].filter((id) => document.getElementById(id))), '★옛 슬라이더 걷음').toEqual([]);
  await setNum(page, 'rdl-centerdx-number', 12);
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .radial-block')].pop().dataset.centerDx), '★키 centerDx').toBe('12');
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const shape of ['round', 'v']) {
  test(`B1 Bridge.special Tail ${shape} — 수 칸 = 슬롯 숫자(슬라이더 0) · 치면 키`, async ({ page }) => {
    const errs = await blockScene(page, 'window.addBridgeBlock()', 'bridge-block', 'showBridgeProperties');
    await rpTabFor(page, '#brg-shape', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
    if (shape === 'round') { await page.selectOption('#brg-shape', 'round'); }
    const ids = shape === 'round' ? ['brg-wa-number', 'brg-wn-number'] : ['brg-w-number', 'brg-d-number', 'brg-a-number'];
    await expect(page.locator('#' + ids[0])).toBeAttached();
    expect(await slotState(page, ids), '★표준 슬롯 숫자 · 패널 슬라이더 0').toEqual({ sliders: 0, notSlot: [], noScrub: [] });
    const [id, k, v] = shape === 'round' ? ['brg-wa-number', 'bridgeWaveAmp', 22] : ['brg-d-number', 'bridgeDepth', 40];
    await setNum(page, id, v);
    expect(await page.evaluate((k) => [...document.querySelectorAll('#canvas .bridge-block')].pop().dataset[k], k), `★키 ${k}`).toBe(String(v));
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('Q1 QA 안내 문장(<p>) 걷음 — hint 걷기 규칙 · 까닭(캔버스에서 입력 · 내보내기 제외)은 title 툴팁 · Template 절 그대로(탑 판정 의도 유지)', async ({ page }) => {
  const errs = await blockScene(page, 'window.addQABlock()', 'qa-block', 'showQAProperties');
  const r = await page.evaluate(() => {
    /* ★기대 바뀜(night-int B16 fa7b20637 · 탑 261129): 티켓·제목·판정 = special «Ticket» 절(template 키 오용 걷음 · Templates = 표준 블록 템플릿 절) — 걷은 <p> 0 · 까닭 title 은 그 절에서 잰다(값·단언 그대로 · u5-variants-combo V-Q 와 같은 까닭) */
    const t = document.querySelector('#panel-right .prop-section[data-sec-state="special:Ticket"]');
    return { tmpl: !!t, p: t ? [...t.querySelectorAll('p')].map((e) => e.textContent.trim()).filter((x) => /캔버스에서 직접|내보내기/.test(x)) : null,
      tip: t ? [...t.querySelectorAll('[title]')].map((e) => e.getAttribute('title')).some((x) => /캔버스에서/.test(x) && /내보내기/.test(x)) : false };
  });
  expect(r, '★안내 <p> 0 · 까닭은 title').toEqual({ tmpl: true, p: [], tip: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 위험 칸 GO(현빈 02:01 · 탑) — 저장 무변 정리 · out-std128-risk-W4.md 안 A */
for (const [old, shown, pick, stored] of [['bold', '700', '400', 'normal'], ['normal', '400', '700', 'bold']]) {
  test(`R2 Radial.typography 라벨 굵기 ${old} — 표준 굵기 select(400·700 둘만) · 읽기 ${old}→${shown} · 고르면 옛 글자 ${stored} 저장`, async ({ page }) => {
    const errs = await blockScene(page, `window.addRadialBlock(); [...document.querySelectorAll('#canvas .radial-block')].pop().dataset.labelWeight = '${old}'`, 'radial-block', 'showRadialProperties');
    const r = await page.evaluate(() => { const s = document.getElementById('rdl-typo-font-weight');
      return { opts: s ? [...s.options].map((o) => o.value) : null, v: s?.value ?? null, sec: s?.closest('.prop-section[data-sec]')?.dataset.sec || null, oldBtn: !!document.getElementById('rdl-labelweight-bold') }; });
    expect(r, '★표준 굵기 select').toEqual({ opts: ['400', '700'], v: shown, sec: 'typography', oldBtn: false });
    await page.selectOption('#rdl-typo-font-weight', pick);
    expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .radial-block')].pop().dataset.labelWeight), '★저장 = 옛 글자').toBe(stored);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('F1 InfoCard.fill 색 셋 — 이름 영어 Accent/Text/Sub · solid colorField · 키 그대로', async ({ page }) => {
  const errs = await blockScene(page, 'window.addInfoCardBlock()', 'infocard-block', 'showInfoCardProperties');
  const r = await page.evaluate(() => ['ifc-accent', 'ifc-text', 'ifc-sub'].map((p) => { const c = document.getElementById(p + '-color');
    return [c?.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null, c?.closest('.prop-section[data-sec]')?.dataset.sec || null]; }));
  expect(r, '★이름 영어 · ★기대 바뀜(A11 · 판정서) Selection Colors 절(R-2 «Fill 아래» → 지디 261129)').toEqual([['강조', 'special'], ['글자', 'special'], ['보조', 'special']]);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 키 selection → special(infocard-a11 과 같은 뜻) ·   // ★기대 바뀜(rpqa g4#40 · 탑 261202 «보이는 라벨 글만 한글» · id·키 무변)
  expect(await page.evaluate(() => [...document.querySelectorAll('#panel-right [data-part="fill"]')].filter((f) => f.querySelector('#ifc-accent-color, #ifc-text-color, #ifc-sub-color')).length), '★부위 색 셋은 fillSectionHTML 밖(그라데이션 길 0) · ★기대 바뀜(A11 · 판정서) Fill 겹은 카드 배경(bg)만').toBe(0);
  await page.evaluate(() => { const h = document.getElementById('ifc-text-hex'); h.value = '112233'; h.dispatchEvent(new Event('input', { bubbles: true })); h.dispatchEvent(new Event('change', { bubbles: true })); h.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .infocard-block')].pop().dataset.textColor), '★키 textColor 그대로').toMatch(/^#112233$/i);
  expect(errs, errs.join(' | ')).toEqual([]);
});
