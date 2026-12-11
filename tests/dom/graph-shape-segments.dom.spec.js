/* graph-shape-segments.dom.spec.js — 1012t1G4 막대·실루엣을 비율별 마디로 (태양 098-graph 2026-10-12)
 * 현빈 G4: 「막대그래프 혹은 특정 svg를 넣으면 비율별로 마디 나눠서 볼 수 있게」(예: 약통이 아래부터 제품원가/영업비/광고비/마진).
 * 고침: items[i].segments([{label,value,color?}] · 0번이 맨 아래) — js/graph-shape.js shapeColsHTML 의 마디 쌓기 · 마스크 밖 라벨 층 ·
 *   canvas-contrast 마디 라벨 톤(파생 변수) · prop-graph.js Data 절의 마디 줄 · 항목을 다시 쓰는 세 자리의 보존(carryItemExtras).
 * 기하는 offsetHeight/offsetTop(레이아웃 px — 배율과 무관). 기다림은 전부 조건 — 고정 대기 0.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/graph-shape-segments.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#grb-type-h": 'component', "#grb-type-line": 'component', "#grb-type-pie": 'component', "#grb-type-v": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강
const { bootApp, waitStableRect } = require('./_root-harness.js');

const raf2 = (page) => page.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const SEG4 = [{ label: '제품원가', value: 40 }, { label: '영업비', value: 30 }, { label: '광고비', value: 20 }, { label: '마진', value: 10 }];

async function setup(page, { items = null, extra = {} } = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(({ items, extra }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sG" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.applyZoom?.(100);
    const S = document.getElementById('sG'); window.selectSection(S); window.addGraphBlock({ chartType: 'bar-v' });
    const g = [...document.querySelectorAll('#sG .graph-block')].pop();
    if (!g) return null;
    if (items) g.dataset.items = JSON.stringify(items);
    for (const [k, v] of Object.entries(extra)) g.dataset[k] = v;
    if (items || Object.keys(extra).length) window.renderGraph(g);
    window.deselectAll?.();
    return g.id;
  }, { items, extra });
  expect(id, '전제: 그래프 블럭이 만들어졌다').toBeTruthy();
  expect(await page.evaluate((id) => document.getElementById(id).dataset.chartType, id), '전제: 세로 막대다').toBe('bar-v');
  await raf2(page);
  return { errs, id };
}
const ds = (page, id, k) => page.evaluate(([id, k]) => document.getElementById(id).dataset[k] ?? null, [id, k]);
const setDs = (page, id, kv) => page.evaluate(([id, kv]) => { const b = document.getElementById(id); for (const [k, v] of Object.entries(kv)) { if (v == null) delete b.dataset[k]; else b.dataset[k] = typeof v === 'string' ? v : JSON.stringify(v); } window.renderGraph(b); }, [id, kv]);
const itemsOf = (page, id) => page.evaluate((id) => JSON.parse(document.getElementById(id).dataset.items), id);
const openPanel = (page, id) => page.evaluate((id) => window.showGraphProperties(document.getElementById(id)), id);
/* 상자마다: 쌓기·마디·라벨의 레이아웃 px(상자 기준 위치는 offsetTop 사슬) */
const segGeom = (page, id) => page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.grb-shape-box')].map(box => {
  const topIn = (e) => { let t = 0; for (; e && e !== box; e = e.offsetParent) t += e.offsetTop; return t; };
  const stack = box.querySelector('.grb-seg-stack'), mask = box.querySelector('.grb-shape-mask'), track = box.querySelector('.grb-shape-track');
  const cm = getComputedStyle(mask);
  return {
    boxH: box.offsetHeight, boxW: box.offsetWidth, on: box.classList.contains('grb-shape-on'),
    mask: (cm.maskImage && cm.maskImage !== 'none') ? cm.maskImage : (cm.webkitMaskImage || 'none'),
    stackH: stack ? stack.offsetHeight : null, stackW: stack ? stack.offsetWidth : null, stackTop: stack ? topIn(stack) : null, fill: stack ? stack.getAttribute('data-fill') : null,
    gap: stack ? parseFloat(getComputedStyle(stack).rowGap) : null,
    trackTop: track ? topIn(track) : null, trackH: track ? track.offsetHeight : null,
    segs: [...box.querySelectorAll('.grb-seg')].map(s => { const ink = s.querySelector('.grb-seg-ink'), c = getComputedStyle(ink); return { top: topIn(s), h: s.offsetHeight, w: s.offsetWidth, bg: c.backgroundColor, op: parseFloat(c.opacity), shown: getComputedStyle(s).display !== 'none' }; }),
    labels: [...box.querySelectorAll('.grb-seg-label')].map(l => ({ text: l.textContent, top: topIn(l), h: l.offsetHeight, inMask: !!l.closest('.grb-shape-mask'), color: getComputedStyle(l).color, shown: getComputedStyle(l).display !== 'none' })),
  };
}), id);

test('G4-1 비율·순서 — [40,30,20,10] 은 마디 높이 4:3:2:1 · 0번이 맨 아래 · 항목 값은 합(100)', async ({ page }) => {
  const { errs, id } = await setup(page);
  /* 쓰는 길 = updateGraphBlock(자동화 입구) — 항목 값을 일부러 틀리게 줘도 합으로 써 둔다 */
  const r = await page.evaluate(([id, segs]) => window.updateGraphBlock(id, { items: [{ label: '원가 구조', value: 1, segments: segs }, { label: '보통', value: 50 }] }), [id, SEG4]);
  expect(r.ok, '전제: 쓰기가 됐다 ' + JSON.stringify(r)).toBe(true);
  await raf2(page);
  const items = await itemsOf(page, id);
  expect(items[0].value, 'item.value = 마디 합').toBe(100);
  expect(items[0].segments.map(s => [s.label, s.value])).toEqual(SEG4.map(s => [s.label, s.value]));
  const g = await segGeom(page, id);
  expect(g.length, '전제: 상자 2(마디 항목 + 보통 항목)').toBe(2);
  const b = g[0];
  expect(b.segs.length, '전제: 마디 4').toBe(4);
  expect(b.stackH, '전제: 쌓기에 높이가 있다').toBeGreaterThan(100);
  expect(b.gap, '전제: 틈 = 기본값').toBe(await page.evaluate(() => window.GRAPH_LIMITS.SEG_GAP_DEFAULT));
  const usable = b.stackH - b.gap * 3;
  [0.4, 0.3, 0.2, 0.1].forEach((ratio, j) => expect(Math.abs(b.segs[j].h - usable * ratio), `마디 ${j}: 높이 ${b.segs[j].h} ↔ ${usable} × ${ratio}`).toBeLessThanOrEqual(1));
  /* 0번이 맨 아래(offsetTop 최대) · 위로 갈수록 작아진다 */
  const tops = b.segs.map(s => s.top);
  expect(tops[0], '0번 마디가 맨 아래').toBe(Math.max(...tops));
  expect([...tops].sort((x, y) => y - x), '아래 → 위 순서 = 색인 순서').toEqual(tops);
  expect(Math.abs((b.segs[0].top + b.segs[0].h) - b.boxH), '0번 마디의 바닥 = 상자 바닥').toBeLessThanOrEqual(1);
  expect(b.fill, '채움 비율 = 100 / max(items)=100').toBe('1.000');
  /* 값 라벨은 합을 보인다 · 모델도 같은 수 */
  expect(await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.grb-bar-val-label')].map(e => e.textContent), id)).toEqual(['100', '50']);
  const m = await page.evaluate((id) => window.graphFillModel(id), id);
  expect(m.items[0]).toEqual({ label: '원가 구조', value: 100, ratio: 1, segments: [
    { label: '제품원가', ratio: 0.4, color: null }, { label: '영업비', ratio: 0.3, color: null }, { label: '광고비', ratio: 0.2, color: null }, { label: '마진', ratio: 0.1, color: null }] });
  expect(m.items[1]).toEqual({ label: '보통', value: 50, ratio: 0.5, segments: [] });
  /* 마디 없는 이웃 항목은 보통 막대 높이(50 / 100) */
  expect(Math.abs(g[1].boxH * 0.5 - (await page.evaluate((id) => document.getElementById(id).querySelectorAll('.grb-shape-box')[1].querySelector('.grb-shape-fill').offsetHeight, id)))).toBeLessThanOrEqual(1);
  /* 값 0 마디는 자리를 안 차지하고(틈도 없다) 요소는 남는다 · 틈 키를 따른다 */
  await setDs(page, id, { segGap: '6', items: [{ label: 'z', value: 30, segments: [{ label: 'a', value: 10 }, { label: 'b', value: 0 }, { label: 'c', value: 20 }] }] });
  const z = (await segGeom(page, id))[0];
  expect(z.segs.map(s => s.shown)).toEqual([true, false, true]);
  expect(z.gap).toBe(6);
  expect(Math.abs(z.segs[0].h - (z.stackH - 6) / 3), '보이는 둘이 1:2').toBeLessThanOrEqual(1);
  expect(Math.abs(z.segs[2].h - (z.stackH - 6) * 2 / 3)).toBeLessThanOrEqual(1);
  expect((await page.evaluate((id) => document.getElementById(id).innerHTML, id)).includes('NaN')).toBe(false);
  expect(errs).toEqual([]);
});

test('G4-2 색 — 정한 색은 그 마디만 · 안 정한 마디는 막대색 그대로에 위로 갈수록 옅게', async ({ page }) => {
  const segs = [{ label: 'a', value: 25 }, { label: 'b', value: 25, color: '#ff8800' }, { label: 'c', value: 25 }, { label: 'd', value: 25 }];
  const { errs, id } = await setup(page, { items: [{ label: '마디', value: 100, segments: segs }, { label: '보통', value: 100 }] });
  const g = await segGeom(page, id);
  expect(g[0].segs.length, '전제: 마디 4').toBe(4);
  const barColor = await page.evaluate((id) => getComputedStyle(document.getElementById(id).querySelectorAll('.grb-shape-box')[1].querySelector('.grb-shape-fill')).backgroundColor, id);
  expect(/^rgb/.test(barColor), '전제: 이웃 보통 막대의 색을 읽었다').toBe(true);
  const s = g[0].segs;
  expect(s[1].bg, '정한 색').toBe('rgb(255, 136, 0)');
  expect(s[1].op, '정한 색은 불투명').toBe(1);
  [0, 2, 3].forEach(j => expect(s[j].bg, `마디 ${j}: 막대색 그대로`).toBe(barColor));
  expect(s[0].op, '맨 아래는 막대색 그대로').toBe(1);
  expect(s[2].op, '위로 갈수록 옅다').toBeLessThan(s[0].op);
  expect(s[3].op).toBeLessThan(s[2].op);
  expect(s[3].op).toBeGreaterThan(0);
  /* 항목 색 · 블럭 막대색도 그대로 먹는다(마디가 그 색의 사다리) */
  await setDs(page, id, { items: [{ label: '마디', value: 100, color: '#00aa00', segments: segs }, { label: '보통', value: 100 }] });
  const t = (await segGeom(page, id))[0].segs;
  expect([t[0].bg, t[2].bg, t[1].bg]).toEqual(['rgb(0, 170, 0)', 'rgb(0, 170, 0)', 'rgb(255, 136, 0)']);
  /* 검증기를 못 지나는 마디 색은 버린다(속성 탈출 0) */
  await setDs(page, id, { items: [{ label: '마디', value: 2, segments: [{ label: 'a', value: 1, color: 'red;background:url(x)"><i>' }, { label: 'b', value: 1 }] }] });
  expect(await page.evaluate((id) => { const b = document.getElementById(id); return [b.querySelectorAll('i').length, b.innerHTML.includes('url(x)'), b.querySelectorAll('.grb-seg').length]; }, id)).toEqual([0, false, 2]);
  expect(errs).toEqual([]);
});

test('G4-3 라벨 — 글자 = 마디 라벨(태그는 글자 그대로) · 가운데가 자기 마디 안 · 마스크 밖 · 바탕에 맞는 글자색', async ({ page }) => {
  const segs = [{ label: '제품원가', value: 40, color: '#111111' }, { label: '<b>x</b>', value: 30, color: '#ffff00' }, { label: '"q"&', value: 30 }];
  const { errs, id } = await setup(page, { items: [{ label: '약통', value: 100, segments: segs }], extra: { barShape: 'bottle', chartHeight: '400' } });
  const b = (await segGeom(page, id))[0];
  expect(b.labels.length, '전제: 라벨 3').toBe(3);
  expect(b.segs.length, '전제: 마디 3').toBe(3);
  expect(b.labels.map(l => l.text)).toEqual(['제품원가', '<b>x</b>', '"q"&']);
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('b').length, id), '태그로 안 읽힌다').toBe(0);
  b.labels.forEach((l, j) => {
    const mid = l.top + l.h / 2, s = b.segs[j];
    expect(mid >= s.top - 1 && mid <= s.top + s.h + 1, `라벨 ${j} 가운데 ${mid} 가 마디 ${s.top}~${s.top + s.h} 안`).toBe(true);
    expect(l.inMask, `라벨 ${j} 는 마스크 밖(실루엣에 안 잘린다)`).toBe(false);
  });
  /* 글자색: 어두운 마디 위는 밝게, 밝은 마디 위는 어둡게 — 두 색이 다르다 */
  expect(b.labels[0].color, '#111 위 = 밝은 글자').toBe('rgb(242, 242, 242)');
  expect(b.labels[1].color, '노랑 위 = 어두운 글자').toBe('rgb(34, 34, 34)');
  /* 그 색은 파생 변수 — 저장본엔 안 실린다(열면 다시 계산) · 라이브엔 있다 */
  const sv = await page.evaluate((id) => ({ live: document.getElementById(id).innerHTML.includes('--grb-seg-fg'), saved: window.getSerializedCanvas().includes('--grb-seg-fg'), savedHasLabel: window.getSerializedCanvas().includes('grb-seg-label') }), id);
  expect(sv).toEqual({ live: true, saved: false, savedHasLabel: true });
  /* 섹션 바탕이 바뀌면 옅은 마디의 판정이 따라 바뀐다(관찰자) — 흰 바탕 위 옅은 마디 = 어두운 글자 → 검은 바탕 위 = 밝은 글자 */
  await setDs(page, id, { items: [{ label: '약통', value: 100, segments: [{ label: 'a', value: 50 }, { label: 'b', value: 50 }, { label: 'c', value: 50 }, { label: 'd', value: 50 }, { label: 'e', value: 50 }] }] });
  const top0 = (await segGeom(page, id))[0];
  expect(top0.segs[4].op, '전제: 맨 위 마디는 옅다').toBeLessThan(0.5);
  expect(top0.labels[4].color, '흰 바탕 위 옅은 마디 = 어두운 글자').toBe('rgb(34, 34, 34)');
  await page.evaluate(() => { document.getElementById('sG').style.background = '#000000'; });
  await expect.poll(async () => (await segGeom(page, id))[0].labels[4].color, { message: '검은 바탕 위 옅은 마디 = 밝은 글자' }).toBe('rgb(242, 242, 242)');
  /* 카테고리 라벨·값 라벨은 그대로 한 벌 */
  expect(await page.evaluate((id) => { const g = document.getElementById(id); return [g.querySelectorAll('.grb-bar-label').length, g.querySelectorAll('.grb-bar-val-label').length]; }, id)).toEqual([1, 1]);
  expect(errs).toEqual([]);
});

test('G4-4 패널 — 「+ 마디 추가」로 늘고 · 항목 라벨을 고쳐도 마디가 남고 · 마디 ✕ 는 그 마디만 지운다 · ⌘Z', async ({ page }) => {
  const { errs, id } = await setup(page);
  await openPanel(page, id);
  const it0 = (await itemsOf(page, id))[0];
  const n = (await itemsOf(page, id)).length;
  expect(it0.segments, '전제: 마디 없음').toBeUndefined();
  expect(it0.value, '전제: 첫 항목에 값이 있다').toBeGreaterThan(0);
  await expect(page.locator('#grb-data-list .grb-seg-add'), '전제: 항목마다 「+ 마디 추가」').toHaveCount(n);
  const html0 = await page.evaluate((id) => document.getElementById(id).innerHTML, id);
  const seg0 = async () => (await itemsOf(page, id))[0].segments ?? null;
  /* 첫 마디는 항목 값을 통째로 받는다(막대 높이 무변) */
  await rpTabFor(page, '#grb-data-list', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.locator('#grb-data-list .grb-seg-add').first().click();
  await expect.poll(async () => (await seg0())?.length ?? 0).toBe(1);
  expect((await seg0())[0].value).toBe(it0.value);
  expect((await itemsOf(page, id))[0].value).toBe(it0.value);
  await page.locator('#grb-data-list .grb-seg-add').first().click();
  await expect.poll(async () => (await seg0())?.length ?? 0).toBe(2);
  const sum2 = it0.value + 10;
  expect((await itemsOf(page, id))[0].value, '값 = 합').toBe(sum2);
  /* 줄 꼴: 마디 줄 2 · 부모 값 칸은 읽기 전용(합) · 항목 줄 수는 그대로 · 안 넘친다 */
  const rows = await page.evaluate(() => { const l = document.getElementById('grb-data-list'); const p = l.querySelector('.grb-data-item:not(.grb-seg-item)');
    return { seg: l.querySelectorAll('.grb-seg-item').length, item: l.querySelectorAll('.grb-data-item:not(.grb-seg-item)').length, ro: p.querySelector('.grb-data-val-input').readOnly, val: p.querySelector('.grb-data-val-input').value,
      fits: [...l.querySelectorAll('.grb-data-item')].every(r => r.scrollWidth <= r.clientWidth) && l.scrollWidth <= l.clientWidth, segLabelW: l.querySelector('.grb-seg-item .grb-data-label-input').offsetWidth > 60,
      colorIds: [...l.querySelectorAll('.grb-seg-item [id$="-hex"]')].map(e => e.id) }; });
  expect(rows).toEqual({ seg: 2, item: n, ro: true, val: String(sum2), fits: true, segLabelW: true, colorIds: ['grb-seg-color-0-0-hex', 'grb-seg-color-0-1-hex'] });
  /* 부모 라벨 칸에 타이핑 → 마디가 남는다(옛 syncItems 는 모르는 필드를 떨궜다) */
  const pLabel = page.locator('#grb-data-list .grb-data-item:not(.grb-seg-item) .grb-data-label-input').first();
  await pLabel.fill('원가 구조');
  await expect.poll(async () => (await itemsOf(page, id))[0].label).toBe('원가 구조');
  expect((await seg0()).length, '라벨을 고쳐도 마디 2 그대로').toBe(2);
  expect((await itemsOf(page, id))[0].value).toBe(sum2);
  /* 마디 값·라벨 타이핑 → 모델 · 그림 · 부모 합 칸 */
  const s1 = page.locator('#grb-data-list .grb-seg-item[data-seg="1"]').first();
  await s1.locator('.grb-data-val-input').fill('25');
  await s1.locator('.grb-data-label-input').fill('마진');
  await s1.locator('.grb-data-label-input').press('Tab');
  await expect.poll(async () => (await seg0()).map(s => [s.label, s.value])).toEqual([['마디 1', it0.value], ['마진', 25]]);
  expect((await itemsOf(page, id))[0].value).toBe(it0.value + 25);
  expect(await page.locator('#grb-data-list .grb-data-item:not(.grb-seg-item) .grb-data-val-input').first().inputValue(), '부모 합 칸이 따라온다').toBe(String(it0.value + 25));
  expect(await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.grb-seg-label')].map(e => e.textContent), id)).toEqual(['마디 1', '마진']);
  /* 마디 ✕ — 0번 마디만 지운다(항목은 그대로) */
  await page.locator('#grb-data-list .grb-seg-item[data-seg="0"] .grb-data-del-btn').first().click();
  await expect.poll(async () => (await seg0())?.map(s => s.label)).toEqual(['마진']);
  expect((await itemsOf(page, id)).length, '항목 수 그대로').toBe(n);
  expect((await itemsOf(page, id))[0].value).toBe(25);
  /* ⌘Z 한 번 = ✕ 직전(마디 둘) */
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => { const g = document.querySelector('#sG .graph-block'); return g ? (JSON.parse(g.dataset.items)[0].segments || []).map(s => s.label) : null; })).toEqual(['마디 1', '마진']);
  /* 마지막 마디까지 지우면 보통 막대로 — 다른 덧키가 없으니 옛 세로 막대 꼴 */
  const live = await page.evaluate(() => document.querySelector('#sG .graph-block').id);
  await openPanel(page, live);
  await rpTabFor(page, '#grb-data-list .grb-seg-item[data-seg="1"] .grb-data-del-btn', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — ⌘Z 로 블럭이 갈리면 탭이 Design 으로 돌아옴 · 마디 − = Content
  await page.locator('#grb-data-list .grb-seg-item[data-seg="1"] .grb-data-del-btn').first().click();
  await expect.poll(async () => ((await itemsOf(page, live))[0].segments || []).length).toBe(1);
  await page.locator('#grb-data-list .grb-seg-item[data-seg="0"] .grb-data-del-btn').first().click();
  await expect.poll(async () => (await itemsOf(page, live))[0].segments ?? null).toBeNull();
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('.grb-shape-box, .grb-seg').length, live), '마디가 다 없어지면 옛 세로 막대 길').toBe(0);
  /* 항목 ✕ 는 여전히 항목을 지운다(가드가 기존 길을 안 막았다) */
  await page.locator('#grb-data-list .grb-data-item:not(.grb-seg-item) .grb-data-del-btn').first().click();
  await expect.poll(async () => (await itemsOf(page, live)).length).toBe(n - 1);
  /* 다른 유형에선 마디 줄이 안 나온다 */
  await page.locator('#grb-type-h').click();
  await expect.poll(() => ds(page, live, 'chartType')).toBe('bar-h');
  expect(await page.locator('#grb-data-list .grb-seg-add').count()).toBe(0);
  expect(html0.includes('grb-seg'), '전제 확인: 처음 그림엔 마디가 없었다').toBe(false);
  expect(errs).toEqual([]);
});

test('G4-5 보존 — AI 채움 · updateGraphBlock 이 항목을 다시 써도 마디·항목 모양이 남는다(새 값엔 같은 비율로 맞춘다)', async ({ page }) => {
  const { errs, id } = await setup(page, { items: [{ label: 'A', value: 100, segments: SEG4, shape: 'drop' }, { label: 'B', value: 40 }], extra: { barShape: 'person' } });
  expect((await itemsOf(page, id))[0].segments.length, '전제: 마디 4').toBe(4);
  expect(await page.evaluate(() => [typeof window._aiApplyExt_graph, typeof window.updateGraphBlock]), '전제: AI 적용 함수 · updateGraphBlock 이 실제로 있다').toEqual(['function', 'function']);
  /* AI 채움: { label, value } 만 준다 */
  const ok = await page.evaluate((id) => window._aiApplyExt_graph(document.getElementById('sG'), { id, items: [{ label: '새A', value: 50 }, { label: '새B', value: 70 }] }), id);
  expect(ok).toBe(true);
  let it = await itemsOf(page, id);
  expect(it.map(i => i.label)).toEqual(['새A', '새B']);
  expect(it[0].segments.map(s => s.label), '마디가 남는다').toEqual(['제품원가', '영업비', '광고비', '마진']);
  expect(it[0].segments.map(s => s.value), '새 값 50 에 같은 비율로').toEqual([20, 15, 10, 5]);
  expect(it[0].value).toBe(50);
  expect(it[0].shape, '항목 모양도 남는다').toBe('drop');
  expect(it[1]).toEqual({ label: '새B', value: 70 });
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('.grb-seg').length, id), '그림에도 마디 4').toBe(4);
  /* updateGraphBlock({items}) */
  const r = await page.evaluate((id) => window.updateGraphBlock(id, { items: [{ label: 'U', value: 200 }, { label: 'V', value: 10 }] }), id);
  expect(r.ok).toBe(true);
  it = await itemsOf(page, id);
  expect(it[0].segments.map(s => s.value)).toEqual([80, 60, 40, 20]);
  expect([it[0].label, it[0].value, it[0].shape]).toEqual(['U', 200, 'drop']);
  /* 들어온 항목이 마디를 직접 주면 그것으로 바꾼다 · 값 = 합 · 색은 단순 색 글자만 */
  const r2 = await page.evaluate((id) => window.updateGraphBlock(id, { items: [{ label: 'W', value: 0, segments: [{ label: 'x', value: 3, color: '#abcdef' }, { label: 'y', value: 7, color: 'url(evil)' }, { label: 'z', value: -4 }] }] }), id);
  expect(r2.ok).toBe(true);
  it = await itemsOf(page, id);
  expect(it[0]).toEqual({ label: 'W', value: 10, shape: 'drop', segments: [{ label: 'x', value: 3, color: '#abcdef' }, { label: 'y', value: 7 }, { label: 'z', value: 0 }] });
  /* 새 값이 0 이면 마디 비율을 안 잃는다(값은 합으로) */
  await page.evaluate((id) => window._aiApplyExt_graph(document.getElementById('sG'), { id, items: [{ label: 'W', value: 0 }] }), id);
  it = await itemsOf(page, id);
  expect(it[0].segments.map(s => s.value)).toEqual([3, 7, 0]);
  expect(it[0].value).toBe(10);
  expect(errs).toEqual([]);
});

test('G4-6 사각 쌓기 — 모양이 없으면 마스크 없이 막대 두께 그대로 쌓는다 · 트랙 없음 · 마디를 걷으면 옛 막대와 바이트 동일', async ({ page }) => {
  const { errs, id } = await setup(page, { extra: { vBarThickness: '40' } });
  const html0 = await page.evaluate((id) => document.getElementById(id).innerHTML, id);
  const base = await itemsOf(page, id);
  expect(base.length, '전제: 항목이 있다').toBeGreaterThan(1);
  await setDs(page, id, { items: [{ ...base[0], segments: SEG4 }, ...base.slice(1)] });
  const g = await segGeom(page, id);
  expect(g.length, '전제: 상자 = 항목 수').toBe(base.length);
  const b = g[0];
  expect(b.segs.length, '전제: 마디 4').toBe(4);
  expect(b.on, '모양 상자가 아니다').toBe(false);
  expect(b.mask, '마스크 없음').toBe('none');
  expect(b.boxW, '상자 폭 = 두께').toBe(40);
  expect(b.stackW, '쌓기 폭 = 두께').toBe(40);
  expect(b.segs.every(s => s.w === 40)).toBe(true);
  expect(b.trackH, '사각엔 트랙이 없다').toBeNull();
  expect(await ds(page, id, 'barShape')).toBeNull();
  /* 분모 = 옛 max(items) — 합 100 이 가장 크니 꽉 찬다 · 이웃은 값 / 100 */
  expect(b.fill).toBe('1.000');
  expect(Math.abs(b.stackH - b.boxH)).toBeLessThanOrEqual(1);
  expect(g[1].on).toBe(false);
  /* 두께 칸의 위 끝은 여전히 «칸 폭»(마디가 아니라) */
  await openPanel(page, id);
  const thk = await page.evaluate((id) => { const s = document.getElementById('grb-bar-thickness-number');   /* ★기대 바뀜(표준 Appearance/Layout · 현빈 261124 L-4/7 슬라이더 걷음) — 숫자 칸 max */ return [Number(s.max), document.getElementById(id).querySelector('.grb-bar-col').clientWidth]; }, id);
  expect(thk[0], `두께 상한 ${thk[0]} = 칸 폭 ${thk[1]}`).toBe(thk[1]);
  /* 마디를 걷으면 옛 길 — 처음과 바이트 동일 */
  await setDs(page, id, { items: base });
  expect(await page.evaluate((id) => document.getElementById(id).innerHTML, id)).toBe(html0);
  expect(errs).toEqual([]);
});

test('G4-7 모양+마디 — 약통 실루엣 안에 마디 넷 · 합이 최대값보다 작으면 위는 트랙', async ({ page }) => {
  const { errs, id } = await setup(page, { items: [{ label: '원가 구조', value: 100, segments: SEG4 }], extra: { barShape: 'bottle', chartHeight: '400' } });
  let b = (await segGeom(page, id))[0];
  expect(b.segs.length, '전제: 마디 4').toBe(4);
  expect(b.on).toBe(true);
  expect(b.mask.startsWith('url("data:image/svg+xml,'), '마스크 있음: ' + b.mask.slice(0, 40)).toBe(true);
  expect(b.mask.includes(';base64')).toBe(false);
  expect(Math.abs(b.boxW / b.boxH - 120 / 200), '상자 비 = 약통 viewBox 비').toBeLessThan(0.02);
  expect(b.labels.map(l => l.text)).toEqual(['제품원가', '영업비', '광고비', '마진']);
  expect(b.fill, '합 100 / 최대값 100').toBe('1.000');
  expect(b.trackH, '꽉 차면 트랙 없음').toBeNull();
  const usable = b.stackH - b.gap * 3;
  [0.4, 0.3, 0.2, 0.1].forEach((ratio, j) => expect(Math.abs(b.segs[j].h - usable * ratio), `마디 ${j}`).toBeLessThanOrEqual(1));
  /* 최대값 125 → 합 100 은 0.8 까지만 · 그 위 0.2 는 트랙(마디 틈으로 트랙이 안 비친다 — 트랙은 쌓기 위에만) */
  await setDs(page, id, { fillMax: '125' });
  b = (await segGeom(page, id))[0];
  expect(b.fill).toBe('0.800');
  expect(Math.abs(b.stackH - b.boxH * 0.8)).toBeLessThanOrEqual(1);
  expect(Math.abs(b.trackH - b.boxH * 0.2), `트랙 ${b.trackH} = 상자 ${b.boxH} × 0.2`).toBeLessThanOrEqual(1);
  expect(b.trackTop, '트랙은 맨 위에서').toBe(0);
  expect(Math.abs((b.trackTop + b.trackH) - b.stackTop), '트랙 바닥 = 쌓기 꼭대기').toBeLessThanOrEqual(1);
  /* 모양을 끄면 같은 마디가 사각 쌓기로(데이터는 그대로) */
  expect(await page.evaluate((id) => window.setGraphShape(id, { shape: null }), id)).toEqual({ ok: true, shape: null });
  b = (await segGeom(page, id))[0];
  expect([b.on, b.mask, b.segs.length]).toEqual([false, 'none', 4]);
  expect((await itemsOf(page, id))[0].segments.length).toBe(4);
  expect(errs).toEqual([]);
});

test('G4-8 다른 유형 — 마디 있는 항목을 꺾은선·원형·가로로 바꾸면 값 칸이 풀리고(읽기 전용 아님) · 마디는 남고 · 세로 막대로 돌아오면 값 = 마디 합', async ({ page }) => {
  const { errs, id } = await setup(page, { items: [{ label: 'A', value: 100, segments: SEG4 }, { label: 'B', value: 40 }] });
  await openPanel(page, id);
  const pVal = () => page.locator('#grb-data-list .grb-data-item:not(.grb-seg-item) .grb-data-val-input:not(.grb-data-val2-input)').first();
  const panel = () => page.evaluate(() => { const l = document.getElementById('grb-data-list'); const v = l.querySelector('.grb-data-item:not(.grb-seg-item) .grb-data-val-input');
    return { ro: v.readOnly, val: v.value, segRows: l.querySelectorAll('.grb-seg-item').length, add: l.querySelectorAll('.grb-seg-add').length }; });
  const it0 = async () => (await itemsOf(page, id))[0];
  const segVals = async () => ((await it0()).segments || []).map(s => s.value);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const goType = async (btn, type) => { await rpTabFor(page, btn, RPTF_TAB[btn]); await page.locator(btn).click(); await expect.poll(() => ds(page, id, 'chartType')).toBe(type); };
  /* 전제: 세로 막대에선 읽기 전용 합 칸 + 마디 줄 4 */
  expect(await panel(), '전제: 세로 막대 = 읽기 전용 합').toEqual({ ro: true, val: '100', segRows: 4, add: 2 });
  expect(await segVals(), '전제: 마디 4').toEqual([40, 30, 20, 10]);

  /* ① 꺾은선 — 값 칸이 풀린다 · 마디 줄은 없다 · 마디는 모델에 남는다 */
  await goType('#grb-type-line', 'line');
  expect(await panel(), '꺾은선: 값 칸이 읽기 전용이 아니다').toEqual({ ro: false, val: '100', segRows: 0, add: 0 });
  expect(await segVals(), '유형을 바꿔도 마디는 남는다').toEqual([40, 30, 20, 10]);
  await pVal().fill('70');
  await expect.poll(async () => (await it0()).value, { message: '값 입력이 items[0].value 에 반영된다(마디 합 100 으로 되써지지 않는다)' }).toBe(70);
  expect((await it0()).segments.map(s => s.label), '마디가 남아 있다').toEqual(['제품원가', '영업비', '광고비', '마진']);
  expect(await pVal().inputValue(), '칸의 글자도 그대로').toBe('70');
  await pVal().press('Enter');
  await expect.poll(segVals, { message: '확정하면 마디를 새 값에 같은 비율로 맞춘다' }).toEqual([28, 21, 14, 7]);
  expect((await it0()).value).toBe(70);
  /* 라벨을 고쳐도 값·마디가 그대로 */
  await page.locator('#grb-data-list .grb-data-item:not(.grb-seg-item) .grb-data-label-input').first().fill('에이');
  await expect.poll(async () => (await it0()).label).toBe('에이');
  expect([(await it0()).value, await segVals()]).toEqual([70, [28, 21, 14, 7]]);
  /* 세로 막대로 복귀 — 값 = 마디 합 · 다시 읽기 전용 · 그림도 그 값 */
  await goType('#grb-type-v', 'bar-v');
  expect((await it0()).value, '복귀: item.value === 마디 합').toBe(sum(await segVals()));
  expect((await it0()).value).toBe(70);
  expect(await panel()).toEqual({ ro: true, val: '70', segRows: 4, add: 2 });
  expect(await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.grb-bar-val-label')].map(e => e.textContent), id)).toEqual(['70', '40']);
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('.grb-seg').length, id), '마디 4 가 다시 그려진다').toBe(4);

  /* ② 원형 — 값 0 을 확정하면 마디는 그대로(비율 보존) · 돌아오면 마디 합이 값이 된다 */
  await goType('#grb-type-pie', 'pie');
  expect(await panel()).toEqual({ ro: false, val: '70', segRows: 0, add: 0 });
  await pVal().fill('0');
  await pVal().press('Enter');
  await expect.poll(async () => (await it0()).value).toBe(0);
  expect(await segVals(), '값 0: 마디는 그대로').toEqual([28, 21, 14, 7]);
  await goType('#grb-type-v', 'bar-v');
  expect([(await it0()).value, await segVals()], '복귀: 값 = 마디 합(70)').toEqual([70, [28, 21, 14, 7]]);

  /* ③ 가로 막대 — 확정 키 없이 곧장 유형 단추를 눌러도 같은 규칙(값이 이긴다) */
  await goType('#grb-type-h', 'bar-h');
  expect((await panel()).ro, '가로: 값 칸이 읽기 전용이 아니다').toBe(false);
  await pVal().fill('35');
  await expect.poll(async () => (await it0()).value).toBe(35);
  await goType('#grb-type-v', 'bar-v');
  expect([(await it0()).value, await segVals()], '복귀: 마디가 35 에 같은 비율로').toEqual([35, [14, 10.5, 7, 3.5]]);
  expect(await panel()).toEqual({ ro: true, val: '35', segRows: 4, add: 2 });
  /* 마디 없는 이웃 항목은 내내 그대로 */
  expect((await itemsOf(page, id))[1]).toEqual({ label: 'B', value: 40 });
  expect(errs).toEqual([]);
});

test('G4-9 사각 쌓기 라벨 — 기본 두께(24px) 막대 오른쪽 바깥 · 3막대 기본 라벨은 안 잘린다 · 이웃 막대 앞과 블럭 가장자리 안에서 끝난다(긴 라벨·8막대는 말줄임) · 색 = 카테고리 라벨 색(labelColor 따름) · 약통은 그대로 실루엣 위', async ({ page }) => {
  const segs = [{ label: '제품원가', value: 40, color: '#111111' }, { label: '영업비', value: 30 }, { label: '광고비', value: 20 }, { label: '마진', value: 10 }];
  const { errs, id } = await setup(page, { items: [{ label: 'A', value: 100, segments: segs }, { label: 'B', value: 80, segments: SEG4.map(s => ({ ...s, value: s.value * 0.8 })) }, { label: 'C', value: 60 }] });
  /* 화면 좌표(같은 배율끼리만 견준다) + 글자 상자의 넘침 */
  const read = () => page.evaluate((id) => { const g = document.getElementById(id); const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
    /* 글자 폭은 «글자 칸»에서 잰다 — 사각 쌓기는 말줄임 칸(.grb-seg-text), 모양은 라벨 자신 */
    return { ink: getComputedStyle(g.querySelector('.grb-bar-label')).color, block: R(g), boxes: [...g.querySelectorAll('.grb-shape-box')].map(box => ({ ...R(box), w: box.offsetWidth, on: box.classList.contains('grb-shape-on'),
      segs: [...box.querySelectorAll('.grb-seg')].map(R),
      labels: [...box.querySelectorAll('.grb-seg-label')].map(l => { const t = l.querySelector('.grb-seg-text') || l;
        return { ...R(l), text: l.textContent, sw: t.scrollWidth, cw: t.clientWidth, wrapped: t !== l, ellipsis: getComputedStyle(t).textOverflow, color: getComputedStyle(l).color, fgVar: l.style.getPropertyValue('--grb-seg-fg').trim() }; }) })) }; }, id);
  const g = await read();
  expect(g.boxes.length, '전제: 상자 3(마디 둘 + 보통 하나)').toBe(3);
  const b = g.boxes[0];
  expect(b.segs.length, '전제: 마디 4 가 그려졌다').toBe(4);
  expect(b.labels.map(l => l.text), '전제: 라벨 4').toEqual(['제품원가', '영업비', '광고비', '마진']);
  expect(b.on, '전제: 모양 없는 사각 쌓기').toBe(false);
  expect(await ds(page, id, 'vBarThickness'), '전제: 두께 키 없음(기본 두께)').toBeNull();
  expect(b.w, '전제: 막대 폭 = 기본 두께').toBe(await page.evaluate(() => window.GRAPH_LIMITS.BAR_THICKNESS_DEFAULT));
  expect(await ds(page, id, 'labelColor'), '전제: 라벨 색 키 없음').toBeNull();
  expect(/^rgb/.test(g.ink), '전제: 카테고리 라벨의 글자색을 읽었다').toBe(true);
  expect(b.labels[0].fgVar, '전제: 톤 변수는 여전히 라벨에 실려 있다(#111 위 = 밝은 글자) — 사각에선 그것을 안 읽는다').toBe('#f2f2f2');
  g.boxes.slice(0, 2).forEach((box, k) => box.labels.forEach((l, j) => {
    expect(l.cw, `막대 ${k} 라벨 ${j}: 글자 상자에 폭이 있다`).toBeGreaterThan(0);
    expect(l.sw, `막대 ${k} 라벨 ${j}「${l.text}」: 글자 폭 ${l.sw} ≤ 상자 폭 ${l.cw}(안 잘린다)`).toBeLessThanOrEqual(l.cw);
    expect(l.l, `막대 ${k} 라벨 ${j}: 막대 오른쪽 바깥(${l.l} ≥ ${box.r})`).toBeGreaterThanOrEqual(box.r - 0.5);
    expect(l.r, `막대 ${k} 라벨 ${j}: 이웃 막대 앞에서 끝난다(${l.r} ≤ ${g.boxes[k + 1].l})`).toBeLessThanOrEqual(g.boxes[k + 1].l + 0.5);
    const mid = (l.t + l.b) / 2, s = box.segs[j];
    expect(mid >= s.t - 1 && mid <= s.b + 1, `막대 ${k} 라벨 ${j}: 가운데 ${mid} 가 제 마디 ${s.t}~${s.b} 높이 안`).toBe(true);
    expect(l.color, `막대 ${k} 라벨 ${j}: 글자색 = 블럭 글자색(채움 위가 아니다)`).toBe(g.ink);
  }));
  /* 라벨 색 — labelColor 를 주면 마디 라벨도 카테고리 라벨과 같은 색(같은 길) · 카테고리 색(xlabelColor)이 따로 있으면 그것 · 걷으면 원래대로 */
  const rgbOf = (c) => page.evaluate((c) => { const e = document.createElement('i'); e.style.color = c; document.body.appendChild(e); const v = getComputedStyle(e).color; e.remove(); return v; }, c);
  const RED = await rgbOf('#ff0000'), BLUE = await rgbOf('#0000ff');
  expect(g.ink, '전제: 기본 글자색은 빨강·파랑이 아니다(아래 비교가 뜻이 있다)').not.toBe(RED);
  expect(g.ink).not.toBe(BLUE);
  await setDs(page, id, { labelColor: '#ff0000' });
  const c1 = await read();
  expect(c1.ink, '전제: labelColor 가 카테고리 라벨에 닿았다').toBe(RED);
  c1.boxes.slice(0, 2).forEach((box, k) => box.labels.forEach((l, j) => expect(l.color, `labelColor: 막대 ${k} 마디 라벨 ${j} 색 = 카테고리 라벨 색`).toBe(RED)));
  await setDs(page, id, { xlabelColor: '#0000ff' });
  const c2 = await read();
  expect(c2.ink, '전제: xlabelColor 가 카테고리 라벨에서 이긴다').toBe(BLUE);
  c2.boxes.slice(0, 2).forEach((box, k) => box.labels.forEach((l, j) => expect(l.color, `xlabelColor: 막대 ${k} 마디 라벨 ${j} 색 = 카테고리 라벨 색`).toBe(BLUE)));
  await setDs(page, id, { labelColor: null, xlabelColor: null });
  const c3 = await read();
  expect(c3.ink, '전제: 색 키를 걷으면 카테고리 라벨이 원래 색').toBe(g.ink);
  c3.boxes.slice(0, 2).forEach((box, k) => box.labels.forEach((l, j) => expect(l.color, `색 키 없음: 막대 ${k} 마디 라벨 ${j} = 블럭 글자색(기존대로)`).toBe(g.ink)));
  /* 블럭 가장자리 — 마지막 막대(오른쪽에 이웃 없음)의 긴 라벨도 블럭 오른쪽 안 · 넘는 글자는 말줄임 */
  const LONG = '제품원가와 물류비 합계';
  const edge = (r, tag) => r.boxes.filter(box => box.labels.length).forEach((box) => { const k = r.boxes.indexOf(box); box.labels.forEach((l, j) => {
    expect(l.wrapped, `${tag} 막대 ${k} 라벨 ${j}: 전제 — 말줄임 칸이 있다`).toBe(true);
    expect(l.ellipsis, `${tag} 막대 ${k} 라벨 ${j}: 넘치면 말줄임`).toBe('ellipsis');
    expect(l.cw, `${tag} 막대 ${k} 라벨 ${j}: 글자 칸에 폭이 있다`).toBeGreaterThan(0);
    expect(l.l, `${tag} 막대 ${k} 라벨 ${j}: 막대 오른쪽 바깥`).toBeGreaterThanOrEqual(box.r - 0.5);
    expect(l.r, `${tag} 막대 ${k} 라벨 ${j}「${l.text}」: 오른쪽 ${l.r} ≤ 블럭 오른쪽 ${r.block.r}`).toBeLessThanOrEqual(r.block.r + 0.5);
    if (r.boxes[k + 1]) expect(l.r, `${tag} 막대 ${k} 라벨 ${j}: 이웃 막대 ${r.boxes[k + 1].l} 를 안 덮는다`).toBeLessThanOrEqual(r.boxes[k + 1].l + 0.5);
  }); });
  await setDs(page, id, { items: [{ label: 'A', value: 100, segments: segs }, { label: 'B', value: 80 }, { label: 'C', value: 100, segments: [{ label: LONG, value: 60 }, { label: '마진', value: 40 }] }] });
  const e3 = await read();
  expect(e3.boxes.length, '전제: 3막대').toBe(3);
  expect(e3.boxes[2].labels.map(l => l.text), '전제: 마지막 막대에 긴 라벨').toEqual([LONG, '마진']);
  expect(e3.boxes[2].labels[0].sw, '전제: 긴 라벨은 제 칸보다 길다(말줄임이 실제로 걸린다)').toBeGreaterThan(e3.boxes[2].labels[0].cw);
  edge(e3, '3막대·긴 라벨');
  await setDs(page, id, { items: Array.from({ length: 8 }, (_, i) => ({ label: 'M' + (i + 1), value: 100, segments: SEG4 })) });
  const e8 = await read();
  expect(e8.boxes.length, '전제: 8막대').toBe(8);
  expect(e8.boxes.every(box => box.labels.length === 4 && !box.on), '전제: 8막대 모두 사각 쌓기 · 라벨 4').toBe(true);
  edge(e8, '8막대');
  /* 약통(모양)으로 바꾸면 라벨은 옛 자리 — 실루엣 상자 안 · 마디 바탕에 맞춘 글자색(라벨 색 키가 있어도 톤 변수가 이긴다) */
  await setDs(page, id, { items: [{ label: 'A', value: 100, segments: segs }, { label: 'B', value: 80, segments: SEG4.map(s => ({ ...s, value: s.value * 0.8 })) }, { label: 'C', value: 60 }], labelColor: '#ff0000' });
  await setDs(page, id, { barShape: 'bottle', chartHeight: '400' });
  await expect.poll(async () => (await read()).boxes[0].labels[0].color, { message: '약통: #111 마디 위 = 밝은 글자(톤 변수)' }).toBe('rgb(242, 242, 242)');
  const t = (await read()).boxes[0];
  expect(t.on, '전제: 모양 상자').toBe(true);
  expect((await read()).ink, '전제: 약통에서도 카테고리 라벨은 labelColor').toBe(RED);
  t.labels.forEach((l, j) => {
    expect(l.wrapped, `약통 라벨 ${j}: 말줄임 칸 없음(옛 구조 그대로)`).toBe(false);
    expect(l.l >= t.l - 0.5 && l.r <= t.r + 0.5, `약통 라벨 ${j}: 상자 안(${l.l}~${l.r} ⊂ ${t.l}~${t.r})`).toBe(true);
    expect(l.sw, `약통 라벨 ${j}: 안 잘린다`).toBeLessThanOrEqual(l.cw);
  });
  expect(Math.abs((t.labels[0].l + t.labels[0].r) / 2 - (t.l + t.r) / 2), '약통 라벨은 상자 가로 가운데').toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});

test('G4-10 (1020t2g1ⓐ) 마디 간격 칸 — 세로 막대 패널에 «마디 간격» · 10 → 마디 틈 10px · 키 10 · 기본(2)으로 돌리면 키를 지운다 · (음성) 가로 막대엔 줄 없음', async ({ page }) => {
  /* 현빈 원문: 「마디 추가 시 흰색 간격 조절」 — 바닥 68ba1f1b 실앱 ×3: 마디 2 · 틈 2px 고정 · dataset.segGap 없음 · 간격 칸 0(「항목 간격」만 — 막대 사이 간격이지 마디 틈이 아니다).
     그리개(graph-shape.js shapeColsHTML)는 이미 dataset.segGap 을 읽었다 — 칸 한 줄만 없었다. 한도 = graph-limits.js SEG_GAP_MIN·MAX(한 표). */
  const { errs, id } = await setup(page, { items: [{ label: 'A', value: 0, segments: SEG4 }] });
  await openPanel(page, id);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #grb-seg-gap-number'))).toBe(true);
  const lim = await page.evaluate(() => { const n = document.getElementById('grb-seg-gap-number'); return { min: n.min, max: n.max, v: n.value, L: [window.GRAPH_LIMITS.SEG_GAP_MIN, window.GRAPH_LIMITS.SEG_GAP_MAX, window.GRAPH_LIMITS.SEG_GAP_DEFAULT] }; });
  expect(lim, '칸의 한도·처음 값 = 한 표(graph-limits.js)').toEqual({ min: String(lim.L[0]), max: String(lim.L[1]), v: String(lim.L[2]), L: lim.L });
  expect((await segGeom(page, id))[0].gap, '★전제: 옛 틈 = 기본 2').toBe(2);
  await page.fill('#grb-seg-gap-number', '10');
  await page.press('#grb-seg-gap-number', 'Enter');
  await expect.poll(async () => (await segGeom(page, id))[0].gap).toBe(10);
  expect(await ds(page, id, 'segGap')).toBe('10');
  const g = (await segGeom(page, id))[0].segs.filter(s => s.shown).sort((a, b) => a.top - b.top);
  const gaps = g.slice(1).map((s, i) => s.top - (g[i].top + g[i].h));   // offsetTop·offsetHeight 는 정수라 ±1 반올림
  expect(gaps.length && gaps.every(d => Math.abs(d - 10) <= 1), `이웃 마디 사이 실제 틈 ≈ 10 (${gaps})`).toBe(true);
  await page.fill('#grb-seg-gap-number', '2');
  await page.press('#grb-seg-gap-number', 'Enter');
  await expect.poll(() => ds(page, id, 'segGap'), '기본과 같으면 키 없음(옛 저장본과 같은 바이트)').toBe(null);
  expect((await segGeom(page, id))[0].gap).toBe(2);
  await page.fill('#grb-seg-gap-number', '999');
  await page.press('#grb-seg-gap-number', 'Enter');
  await expect.poll(() => ds(page, id, 'segGap'), '상한으로 죈다').toBe(String(lim.L[1]));
  await setDs(page, id, { chartType: 'bar-h' });
  await openPanel(page, id);
  expect(await page.evaluate(() => !!document.querySelector('#panel-right #grb-seg-gap-number')), '(음성) 가로 막대 = 마디 없음 = 줄 없음').toBe(false);
  expect(errs).toEqual([]);
});

/* 마디 둘 사이 경계를 찍어 열마다 «흰 틈의 첫 줄·두께»를 잰다(화면 그림 — mask 는 레이아웃에 안 잡히니 픽셀로 본다) */
const seamPix = async (page, id) => {
  await waitStableRect(page, `[id="${id}"] .grb-seg-stack`);   // ★쌓기 폭이 setup 직후 11→24px 로 늦게 선다(실측 J323X ×9 · 2/6) — 멈춘 뒤에 찍는다
  const r = await page.evaluate((id) => { const st = document.getElementById(id).querySelector('.grb-seg-stack'); const s = [...st.querySelectorAll('.grb-seg')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.getBoundingClientRect()).sort((a, b) => a.top - b.top); const sr = st.getBoundingClientRect(); return { x: sr.left + 2, y: s[0].bottom - 14, width: sr.width - 4, height: 28 + (s[1].top - s[0].bottom) }; }, id);
  const buf = await page.screenshot({ clip: r });
  return page.evaluate(async (b64) => {
    const im = new Image(); await new Promise(z => { im.onload = z; im.src = 'data:image/png;base64,' + b64; });
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
    const white = (x, y) => { const i = (y * c.width + x) * 4; return d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235; };
    const first = [], thick = [];
    for (let x = 0; x < c.width; x++) { let f = -1, n = 0; for (let y = 0; y < c.height; y++) if (white(x, y)) { if (f < 0) f = y; n++; } first.push(f); thick.push(n); }
    return { first, thick };
  }, buf.toString('base64'));
};

test('G4-11 (1020t2g1ⓑ) 경계 물결 — 켜면 마디 경계가 물결(흰 틈 윗줄이 열마다 오르내림) · 틈 두께는 어디나 같다 · 끄면 키를 지우고 곧은 경계 · (음성) 옛 저장본(키 없음)엔 마스크 없음', async ({ page }) => {
  /* 현빈 원문: 「마디 경계 물결 모양」 — 바닥 68ba1f1b 실앱 ×3: 물결 칸 없음 · 마디 마스크 none. 곡선 = liner-transform.js buildLinerPathD('wave') 한 자리 · 진폭 = graph-limits.js SEG_WAVE_AMP. */
  const { errs, id } = await setup(page, { items: [{ label: 'A', value: 0, segments: [{ label: '아래', value: 50, color: '#2255cc' }, { label: '위', value: 50, color: '#cc3322' }] }] });
  const masks = () => page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.grb-seg-stack .grb-seg-ink')].map(e => { const c = getComputedStyle(e); const m = (c.maskImage && c.maskImage !== 'none') ? c.maskImage : (c.webkitMaskImage || 'none'); return m === 'none' ? 0 : m.split('url(').length - 1; }), id);
  expect(await masks(), '★전제: 옛 저장본(키 없음) = 마스크 없음').toEqual([0, 0]);
  const off = await seamPix(page, id);
  const vOff = off.first.filter(f => f >= 0);
  expect(vOff.length, `★전제: 찍은 폭 ≥10 열(흰 틈을 본 열 ${vOff.length} / 찍은 열 ${off.first.length})`).toBeGreaterThanOrEqual(10);
  expect(Math.max(...vOff) - Math.min(...vOff), `★전제: 곧은 경계(윗줄 고름 ${Math.min(...vOff)}~${Math.max(...vOff)})`).toBeLessThanOrEqual(1);
  await openPanel(page, id);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #grb-seg-wave-toggle'))).toBe(true);
  await page.click('#panel-right label:has(#grb-seg-wave-toggle)');
  await expect.poll(() => ds(page, id, 'segWave')).toBe('1');
  await raf2(page);
  expect(await masks(), '보이는 마디마다 띠 하나(맞닿은 쪽만)').toEqual([1, 1]);
  const on = await seamPix(page, id);
  const vOn = on.first.filter(f => f >= 0), tOn = on.thick.filter(t => t > 0);
  const A = await page.evaluate(() => window.GRAPH_LIMITS.SEG_WAVE_AMP), dpr = await page.evaluate(() => devicePixelRatio);
  expect(Math.max(...vOn) - Math.min(...vOn), `물결: 흰 틈 윗줄이 오르내린다(≈ 진폭 ${A}px × ${dpr})`).toBeGreaterThanOrEqual(Math.floor(A * dpr * 0.6));
  expect(Math.max(...tOn) - Math.min(...tOn), `틈 두께는 어디나 같다(${Math.min(...tOn)}~${Math.max(...tOn)})`).toBeLessThanOrEqual(Math.ceil(2 * dpr));
  await page.click('#panel-right label:has(#grb-seg-wave-toggle)');
  await expect.poll(() => ds(page, id, 'segWave'), '끄면 키 없음(옛 저장본과 같은 바이트)').toBe(null);
  expect(await masks()).toEqual([0, 0]);
  expect(errs).toEqual([]);
});
