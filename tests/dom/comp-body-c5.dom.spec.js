/* comp-body-c5.dom.spec.js — 366 C 차례 5 «Component 몸 채움(③~⑥)» 빨강 시험(현빈 13086 ② 짝 바꿈 · 짠 손 = grad · 고칠 손 = pos)
 *   요청(탑 차례 5 · pos 원문 /tmp/pos-req-grad.txt): 꼴 = 시안 a1828b8 #comptab
 *     ① Component 몸 = 그 블럭 comp 절(content · kind · special · 옮긴 칸) ② Design 에선 그 절 숨김(탭 바꾸면 보임)
 *     ③ 빈 블럭 = «이 블럭은 Component 칸이 없어요»(COMP_NONE_WHY) ④ id·배선·저장 무변(절은 다시 붙일 뿐)
 *     근거 _panel-frame.js:150 · 7bc524c4c ② · 지디 12455 · 미카사 116 S8 · 현빈 12939·12601·12829·12944 · 덧 현빈 13071(섹션 전용 칸 자리·동작 그대로)
 *   comp 절 = .panel-body 바로 아래 .prop-section 중 data-sec-state ∈ {content, kind, special:*} · special:GIF · special:Layout Guide 빼고(_isCompKey)
 *   R1 라이너 Component 탭 → comp 절 보임 · 표준 절 안 보임        (f3d71b4a2 빨강: Component 몸 = 빈 .prop-comp-body)
 *   R2 라이너 Design 탭 → comp 절 안 보임 · 표준 절 보임            (f3d71b4a2 빨강: Design 에 Curve 가 보임)
 *   R3 [지킴] 오가도 comp 절 같은 요소(=== · id 무변 · 다시 그림 0) · Component 에서 칸 값 바꿈 → dataset.liner 키 그대로
 *   R4 [지킴] 섹션(comp 절 0) → Component 탭 흐림 · title = COMP_NONE_WHY · Design 의 Fill 이미지 칸 보임 · 섹션 절 전부 보임(섹션 전용 칸 자리 그대로)
 *   «보임» = checkVisibility()(display:none 조상 · hidden 이면 false) — 장면 = liner-comp-tab.dom.spec.js 와 같은 실마우스 고름
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const COMP_NONE_WHY = 'This block has no Component settings';   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32 · 네갭 c36ed65dc)(typo #4)   // _panel-frame.js COMP_NONE_WHY 를 손으로 옮겨 박음(계측 대상과 다른 경로)

/** 패널 절 읽기 — comp / 표준(그 밖) 갈래 · 보임 여부 */
const sections = (page) => page.evaluate(() => {
  const P = document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right');
  const isComp = (st) => st === 'content' || st === 'kind' || (/^special:/.test(st) && st !== 'special:GIF' && st !== 'special:Layout Guide');
  const out = { comp: [], std: [] };
  for (const s of P.querySelectorAll(':scope > .prop-section[data-sec-state]')) {
    const st = s.dataset.secState;
    (isComp(st) ? out.comp : out.std).push({ st, id: s.id, vis: s.checkVisibility() });
  }
  return out;
});
const tab = (page, k) => page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`).click();

async function linerScene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window.addLinerBlock('arc-up');
    const blk = sec.querySelector('.liner-block'); blk.id = 'lnS'; window.applyLiner(blk); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  const xy = await page.evaluate(() => { const e = document.getElementById('lnS'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 10]; });
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.waitForFunction(() => !!document.getElementById('liner-controls-section') && !!document.querySelector('#panel-right .prop-panel-tabs'), null, { timeout: 10000 });
  return errs;
}

test('R1 라이너 Component 탭 → comp 절 보임 · 표준 절 안 보임', async ({ page }) => {
  const errs = await linerScene(page);
  await tab(page, 'component'); await raf(page);
  const s = await sections(page);
  console.log('[R1]', JSON.stringify(s));
  expect(s.comp.map((x) => x.st), '★전제: 라이너 comp 절에 Curve').toContain('special:Curve');
  expect(s.std.length, '★전제: 표준 절이 있다').toBeGreaterThan(0);
  expect(s.comp.filter((x) => !x.vis).map((x) => x.st), '★Component 탭인데 안 보이는 comp 절').toEqual([]);
  expect(s.std.filter((x) => x.vis).map((x) => x.st), '★Component 탭인데 보이는 표준 절').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R2 라이너 Design 탭 → comp 절 안 보임 · 표준 절 보임', async ({ page }) => {
  const errs = await linerScene(page);
  await tab(page, 'component'); await raf(page); await tab(page, 'design'); await raf(page);   // 오갔다 돌아온 Design(처음 Design 과 같은 꼴이어야)
  const s = await sections(page);
  console.log('[R2]', JSON.stringify(s));
  expect(s.comp.length, '★전제: comp 절이 있다').toBeGreaterThan(0);
  expect(s.comp.filter((x) => x.vis).map((x) => x.st), '★Design 탭인데 보이는 comp 절').toEqual([]);
  expect(s.std.filter((x) => !x.vis).map((x) => x.st), '★Design 탭인데 안 보이는 표준 절').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 [지킴] 오가도 comp 절 같은 요소 · id 무변 · Component 에서 칸 바꿈 = dataset.liner 키', async ({ page }) => {
  const errs = await linerScene(page);
  await page.evaluate(() => { window.__c5 = document.getElementById('liner-controls-section'); window.__c5n = document.getElementById('lnr-curvature'); });
  await tab(page, 'component'); await raf(page); await tab(page, 'design'); await raf(page); await tab(page, 'component'); await raf(page);
  const same = await page.evaluate(() => ({ sec: document.getElementById('liner-controls-section') === window.__c5, num: document.getElementById('lnr-curvature') === window.__c5n, conn: window.__c5.isConnected }));
  expect(same, '★탭 오감 = 같은 요소(다시 그림 0 · id 무변)').toEqual({ sec: true, num: true, conn: true });
  await page.evaluate(() => { const n = document.getElementById('lnr-curvature'); n.value = '60'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  expect((JSON.parse(await page.evaluate(() => document.getElementById('lnS').dataset.liner))).curvature, '★저장 키 dataset.liner.curvature').toBe(60);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R4 [지킴] 섹션 = Component 탭 흐림 · title COMP_NONE_WHY · Design 섹션 전용 칸 보임(현빈 13071)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
  });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-panel-tabs'), null, { timeout: 10000 }); await raf(page);
  const r = await page.evaluate((why) => {
    const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
    const vis = (id) => { const e = document.getElementById(id); return e ? e.checkVisibility() : null; };
    return { disabled: b.disabled, title: b.getAttribute('title') === why, imgEmpty: vis('sec-bg-img-empty'),
      secs: [...(document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right')).querySelectorAll(':scope > .prop-section[data-sec-state]')].map((e) => e.dataset.secState + ':' + e.checkVisibility()) };
  }, COMP_NONE_WHY);
  console.log('[R4]', JSON.stringify(r));
  expect(r.disabled, '★섹션 Component 탭 흐림').toBe(true);
  expect(r.title, '★title = COMP_NONE_WHY').toBe(true);
  expect(r.imgEmpty, '★Design Fill 이미지 빈 칸(#sec-bg-img-empty) 보임').toBe(true);
  expect(r.secs.length, '★전제: 섹션 패널 절이 있다').toBeGreaterThan(0);
  expect(r.secs.filter((x) => x.endsWith(':false')), '★Design 에서 안 보이는 섹션 절(Fill 체커·Effects 메시·노트·파티클 = 섹션 전용 칸 자리 그대로 · 현빈 13071)').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── K(차례 5 덧 · pos 원문 /tmp/pos-req-grad2.txt · comp2·comp3 짚음): kind 띠(.prop-kind-band)는 이름표 상자 안이라 «> .prop-section» Design 규칙 밖 —
 *   K1 14 에셋 · 28 프레임 Design 탭 → .prop-kind-band 안 보임   (f41843736 빨강 예상: Design·Component 둘 다 보임)
 *   K2 같은 블럭 Component 탭 → .prop-kind-band 보임 · 그 안 칸 같은 요소(=== · id 무변) */
const KIND = [['14', "addAssetBlock('standard')", 'asset-block', ['asset-padx-toggle']], ['28', 'addFrameBlock()', 'frame-block', ['ss-layout-mode', 'ss-to-stack-btn']]];
for (const [nn, add, cls, ids] of KIND) {
  test(`K1·K2 ${nn} kind 띠 — Design 안 보임 · Component 보임(같은 요소)`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async ([add, cls]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
      const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
      const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'kS'; window.deselectAll(); window.selectBlock(b.id);
      if (!document.querySelector('#panel-right .prop-kind-band')) (cls === 'frame-block' ? window.showFrameProperties : window.showAssetProperties)?.(b);   // 패널이 안 열린 판 대비(고름 길 = fill-12777 R9 꼴)
    }, [add, cls]);
    await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-kind-band') && !!document.querySelector('#panel-right .prop-panel-tabs'), null, { timeout: 10000 }); await raf(page);
    const rd = (ids) => page.evaluate((ids) => { const k = document.querySelector('#panel-right .prop-kind-band');
      if (!window.__kIds) window.__kIds = ids.map((i) => document.getElementById(i));
      return { band: k.checkVisibility(), same: ids.map((i, n) => !!document.getElementById(i) && document.getElementById(i) === window.__kIds[n]) }; }, ids);
    const d = await rd(ids);
    await tab(page, 'component'); await raf(page);
    const k = await rd(ids);
    console.log(`[K ${nn}]`, JSON.stringify({ d, k }));
    expect(d.same, `★전제: kind 띠 칸(${ids})이 있다`).toEqual(ids.map(() => true));
    expect(d.band, `★K1 ${nn} Design 인데 kind 띠 보임`).toBe(false);
    expect(k.band, `★K2 ${nn} Component 인데 kind 띠 안 보임`).toBe(true);
    expect(k.same, `★K2 ${nn} 탭 오감 = 같은 요소`).toEqual(ids.map(() => true));
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── B(현빈 13113 · 탑 짝 빨강 · 고칠 손 = srv-탑-comp2): 11 말풍선 «+ 줄 추가» 줄 패널 = Component 탭으로
 *   지금: line-host.js _insertAfterHeader 가 #ln-line-panel(select #grd-line-add-kind · prop-grid.js lineBarHtml)을 머리 .prop-section 뒤(panel-body 직속 · 절 아님)에 끼움 → Design 에 보임
 *   B1 11 말풍선 Design → #ln-line-panel 안 보임 · Component 탭 → 보임(#grd-line-add-kind 보임 · 같은 요소 · 자리 = #txt-bubble-section 몸 맨 앞)
 *   B2 챗(36) — ★기대 바뀜(⑥ 줄 절 Component 이사 · pos 068ed28f8+ · 지디 261210 · 13590): 챗도 탭 줄(⑥ f6) · 줄 패널 = 첫 Component 절 몸 맨 앞 · Component 탭에서 보임 (옛 «챗 = 탭 줄 범위 밖 · 그대로 보임») */
const bubbleScene = async (page, add, cls, show) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, cls, show]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
    const b = [...sec.querySelectorAll(cls)].pop(); b.id = 'bS'; window.deselectAll(); window.selectBlock(b.id); window[show]?.(b);
    if (show === 'showChatProperties') window.grdSetActiveLine?.(b, { r: 0, c: 0, li: null });
  }, [add, cls, show]);
  await page.waitForFunction(() => !!document.getElementById('ln-line-panel'), null, { timeout: 10000 }); await raf(page);
  return errs;
};
const lnVis = (page) => page.evaluate(() => { const p = document.getElementById('ln-line-panel'), k = document.getElementById('grd-line-add-kind');
  if (!window.__lnP) window.__lnP = p;
  return { panel: p.checkVisibility(), kind: !!k && k.checkVisibility(), same: p === window.__lnP, tabs: !!document.querySelector('#panel-right .prop-panel-tabs'),
    first: !!p.parentElement?.matches('#txt-bubble-section > .prop-sec-body') && p.parentElement.firstElementChild === p }; });

test('B1 11 말풍선 «+ 줄 추가» 줄 패널 — Design 안 보임 · Component 보임(현빈 13113)', async ({ page }) => {
  const errs = await bubbleScene(page, "window.addSpeechBubbleBlock('left')", '.speech-bubble-block', 'showTextProperties');
  const d = await lnVis(page);
  await tab(page, 'component'); await raf(page);
  const k = await lnVis(page);
  console.log('[B1]', JSON.stringify({ d, k }));
  expect(d.tabs, '★전제: 말풍선 = 탭 줄 범위(11)').toBe(true);
  expect(d.panel, '★B1 Design 인데 줄 패널(#ln-line-panel) 보임').toBe(false);
  expect({ panel: k.panel, kind: k.kind, same: k.same, first: k.first }, '★B1 Component = 줄 패널 · 줄 종류 고르개 보임 · 같은 요소 · 자리 = Bubble 절 몸 맨 앞(탑 13113)').toEqual({ panel: true, kind: true, same: true, first: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B2 챗 줄 패널 = 첫 Component 절 몸 맨 앞 · Component 탭에서 보임(⑥ · 지디 261210)', async ({ page }) => {
  const errs = await bubbleScene(page, 'window.addChatBlock()', '.chat-block', 'showChatProperties');
  /* ★기대 바뀜(pos DOM 확인 261210 · 13590) — «+ 줄 추가»(#grd-line-add-kind)는 메시지를 «고른 뒤»에만 선다(bt2-lines T2-c 와 같은 길) · 장면이 코드로 줄만 켠 것 → 진짜 클릭으로 첫 메시지 고름 */
  const msg = await waitStableRect(page, '#bS .chb-btext[data-msg-idx="0"]'); await page.mouse.click(msg.cx, msg.cy); await raf(page);
  await tab(page, 'component'); await raf(page);
  const r = await lnVis(page);
  const compFirst = await page.evaluate(() => { const p = document.getElementById('ln-line-panel'), b = p?.parentElement;
    return !!b?.matches('#panel-right .panel-body > .prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]) > .prop-sec-body') && b.firstElementChild === p; });
  console.log('[B2]', JSON.stringify(r));
  expect({ tabs: r.tabs, panel: r.panel, kind: r.kind, compFirst }, '★챗 = 탭 줄 있음 · Component 탭에서 줄 패널·「+ 줄 추가」 보임 · 자리 = 첫 Component 절 몸 맨 앞').toEqual({ tabs: true, panel: true, kind: true, compFirst: true });   // ★기대 바뀜(⑥ 줄 절 Component 이사 · pos 068ed28f8+ · 지디 261210 · 13590) — 옛 { tabs: false, panel: true }
  expect(errs, errs.join(' | ')).toEqual([]);
});
