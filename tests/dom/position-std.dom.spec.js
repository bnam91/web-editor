/* position-std.dom.spec.js — 표준 Position 절(시트 0.9.14 73행 · 현빈 확정 261124 10:47·10:49·11:03·11:11 · 시안 8910 #mkp-posstd gdragon 0f8d0ca · 계획 handoff/PLAN-position-std-261124 · 지디 GO)
 *   P1 = 부품(js/props/_position-section.js) + 머리 엔드슬롯 [슬라이드 모드][IAL ⊡] + 슬라이드 모드(패널 설정 하나) + 첫 소비자 modal
 *   PS1 흐름 안 모달 — 머리 엔드슬롯 단추 둘(슬라이드 → IAL 순) · 정렬 6·X/Y = 있음 + disabled(숨김 아님 · 툴팁 6-2) · 회전 칸은 씀
 *   PS2 떠 있는 모달 — 정렬 6·X/Y 씀(disabled 0) · X/Y = offsetX/Y
 *   PS3 슬라이드 모드 — 머리 토글 = 회전 슬라이더 줄(옛 숫자 칸·90°·뒤집기 그대로 아래) · 패널 설정이라 다른 모달 골라도 켜진 채 · 다시 누르면 꺼짐
 *   PS4 슬라이더 30 → 저장 키 = 옛 dataset.rotation(키 무변) · 숫자 칸 30 · ⌘Z 한 번 = 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { toChild, toSelf } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변
const setNum = (page, id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);

async function scene(page, n = 1) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((n) => {
    try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1"><div class="section-hitzone"></div><div class="section-inner" id="inner1"></div></div>');
    window.rebindAll?.();
    window.__mdls = [];
    for (let i = 0; i < n; i++) { document.getElementById('sec1').classList.add('selected'); const m = window.addModalBlock?.({}); window.__mdls.push(m && m.block); }
    window.deselectAll?.(); window.selectBlock?.(window.__mdls[0].id); window.showModalProperties?.(window.__mdls[0]); window.clearHistory?.();
  }, n);
  await page.waitForSelector('#mdl-float-toggle');
  return errs;
}
/* ★지디 V 리뷰 덧(REVIEW-FIXQ-V-f4 · 셈만으로는 축 뒤집힘이 초록) — 어느 셋: 가로(l·c·r) = 씀 · 세로(t·m·b) = 흐림(QA-REQ-34b:36 세로 쌓기 부모) */
const axisOf = (page) => page.evaluate(() => { const b = [...document.querySelectorAll('#panel-right [data-float-align]')]; const k = (f) => b.filter(f).map((x) => x.dataset.floatAlign).sort(); return { live: k((x) => !x.disabled), dim: k((x) => x.disabled) }; });
const AX_H = { live: ['c', 'l', 'r'], dim: ['b', 'm', 't'] };
const posSec = (page) => page.evaluate(() => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  if (!sec) return null;
  const head = [...sec.querySelectorAll(':scope > .prop-sec-head button, :scope > .prop-sec-head label')].filter((b) => b.querySelector('svg') || b.id).map((b) => b.id || b.querySelector('input')?.id || '');
  const al = [...sec.querySelectorAll('[data-float-align]')];
  const x = document.getElementById('mdl-x-number'), y = document.getElementById('mdl-y-number');
  return { head, align: al.length, alignDisabled: al.filter((b) => b.disabled).length, xy: [!!x, !!y], xyDisabled: [x?.disabled, y?.disabled], xTip: x?.closest('[title]')?.getAttribute('title') || x?.title || '',
    rot: !!document.getElementById('mdl-rot-number') && !((e) => (e.disabled || e.getAttribute('aria-disabled') === 'true'))(document.getElementById('mdl-rot-number')), slider: !!document.getElementById('mdl-rot-number-slider') };
});

test('PS1 흐름 안 모달 — 머리 [슬라이드][IAL] · 정렬 6·X/Y = disabled(숨김 아님) + 툴팁 · 회전 씀', async ({ page }) => {
  const errs = await scene(page);
  const r = await posSec(page);
  expect(r, '[전제] Position 절').not.toBeNull();
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) */
  expect(r.head.filter((h) => h === 'mdl-rot-slide' || h === 'mdl-float-toggle'), '★머리 엔드슬롯 = IAL 하나(슬라이드 0)').toEqual(['mdl-float-toggle']);
  expect([r.align, r.alignDisabled], '★정렬 6 = 가로 셋 씀 · 세로 셋 흐림(S0-5)').toEqual([6, 3]);   // ★기대 바뀜(FIX-QUEUE ⓐ·V · ⑥ 222d20be5 S0-5 · 모달 = 상태 38) — 현빈 13121 P2 «정렬 6 기본 활성»(STD-VS-APP-13684.md:44 · 상태 14~62) · QA-REQ-34b §A(13547·13121 P2·S0-5) «세로 쌓기 부모 = 가로 셋 산 · 세로 셋 흐림+까닭»
  expect(await axisOf(page), '★어느 셋 — 가로 씀 · 세로 흐림').toEqual(AX_H);
  expect([r.xy, r.xyDisabled], '★X/Y = 있음 · 씀').toEqual([[true, true], [false, false]]);
  expect(r.xTip, '★«흐름이라 못 씀» 막힘 툴팁 걷힘').not.toMatch(/흐름 안 블럭은 자리가 흐름으로/);
  expect(r.rot, '회전 칸은 씀').toBe(true);
  expect(errs).toEqual([]);
});

test('PS2 떠 있는 모달 — 정렬 6·X/Y 씀 · X/Y = offsetX/Y', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#mdl-float-toggle');
  await expect.poll(() => posSec(page).then((r) => r && [r.align, r.alignDisabled, r.xyDisabled])).toEqual([6, 0, [false, false]]);
  const v = await page.evaluate(() => { const p = window.__mdls[0].closest('[data-overlay-block="true"]') || window.__mdls[0]; return [String(parseInt(p.dataset.offsetX) || 0), String(parseInt(p.dataset.offsetY) || 0), document.getElementById('mdl-x-number').value, document.getElementById('mdl-y-number').value]; });
  expect([v[2], v[3]], '★X/Y 칸 = offsetX/Y').toEqual([v[0], v[1]]);
  expect(errs).toEqual([]);
});

test('PS3 슬라이드 모드 걷힘 — 머리 토글 0 · 슬라이더 줄 0 · 다른 모달도 같음(①)', async ({ page }) => {
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 옛 «토글 = 슬라이더 줄 · 패널 설정» 단언 뜻 걷힘(기능 자체 걷음) → 없음 단언으로 */
  const errs = await scene(page, 2);
  expect(await page.locator('#mdl-rot-slide').count(), '★머리 슬라이드 토글 0').toBe(0);
  expect((await posSec(page)).slider, '★슬라이더 줄 0').toBe(false);
  await page.evaluate(() => { window.deselectAll?.(); window.selectBlock?.(window.__mdls[1].id); window.showModalProperties?.(window.__mdls[1]); });
  await expect.poll(() => posSec(page).then((r) => r && [r.slider, r.rot]), '★다른 모달 = 슬라이더 0 · 회전 칸 씀').toEqual([false, true]);
  expect(errs).toEqual([]);
});

test('PS4 회전 칸 30 → 옛 키 dataset.rotation · 숫자 칸 30 · ⌘Z 한 번 = 0', async ({ page }) => {
  const errs = await scene(page);
  const mid = await page.evaluate(() => window.__mdls[0].id);
  await setNum(page, 'mdl-rot-number', 30);   // ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 슬라이더 걷힘 → 같은 회전 숫자 칸으로(옛 키·⌘Z 단언 그대로)
  await expect.poll(() => page.evaluate(() => [window.__mdls[0].dataset.rotation, document.getElementById('mdl-rot-number').value])).toEqual(['30', '30']);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).dataset.rotation || '0', mid), '★⌘Z 한 번 = 0(되돌리기는 블럭 DOM 을 새로 그린다 → id 로 다시 집는다)').toBe('0');
  expect(errs).toEqual([]);
});

/* ── P2 — 6-2 흐름 안 블럭 정렬·X/Y = disabled(숨김 아님)을 공용 floatPositionRowHTML 한 곳에서 → 소비자 전부 ── */
const KINDS = [
  ['shape', "window.addShapeBlock('rectangle')", '.shape-block', 'shape'],
  ['cert', 'window.addCertBlock()', '.cert-block', 'crt'],
  ['grid', 'window.addGridBlock()', '.grid-block', 'grd'],
  ['iconify', 'window.addIconifyBlock()', '.icon-block', 'icn'],
  ['comparison', 'window.addComparisonBlock()', '.comparison-block', 'cmp'],
  ['text', "window.addTextBlock('body')", '.text-block', 'txt'],
];
async function flowScene(page, add) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    (0, eval)(add);
  }, add);
  return errs;
}
const flowRead = (page, pfx) => page.evaluate((pfx) => {
  const x = document.getElementById(pfx + '-x-number'), y = document.getElementById(pfx + '-y-number');
  const al = [...document.querySelectorAll('#panel-right [data-float-align]')];
  return { xy: [!!x && x.disabled, !!y && y.disabled], tip: /흐름/.test((x && (x.title || x.closest('[title]')?.title)) || ''), align: [al.length, al.filter((b) => b.disabled).length] };
}, pfx);

for (const [name, add, , pfx] of KINDS) {
  test(`PS5 흐름 안 ${name} — X/Y·정렬 6 = 있음 + disabled + 툴팁(6-2)`, async ({ page }) => {
    const errs = await flowScene(page, add);
    await expect.poll(() => flowRead(page, pfx), `★${name} 흐름 = X/Y 씀 · 정렬(글 = 가로 3 · 그리드 = 6 · 나머지 = 6 중 세로 셋 흐림) · 막힘 툴팁 0`).toEqual({ xy: [false, false], tip: false, align: name === 'grid' ? [6, 3] /* ★기대 바뀜(0.9.14.1 · 현빈 15545 줄 하나 — 안 블럭 6 은 토글 뒤 template 에서 맞바뀜 · 아래 따로 잼) */ : name === 'text' ? [3, 0] : [6, 3] });   /* ★기대 바뀜(FIXQ-0914 ⓐ·V · 지디 판정 · f357be0b2 U10 «제 자리 6 + 안 블럭 6 두 벌» · S0-5 · 13121 P2): 그리드 = 두 벌 12 · 흐림 3 = 제 자리 벌 세로 셋(아래 두 벌 따로 셈) */   /* ★기대 바뀜(FIX-QUEUE ⓐ·V · S0-5 ③ b8d87dd3c iconify · ④ 84d145e0d shape · ⑥ 222d20be5 cert(41)·comparison(43)) — 현빈 13121 P2 «정렬 6 기본 활성»(STD-VS-APP-13684.md:44 · 상태 14~62) · QA-REQ-34b §A(13547·13121 P2·S0-5) «세로 쌓기 부모 = 가로 셋 산 · 세로 셋 흐림+까닭» · 글 = 13259 가로 3 그대로 · 그리드 = ⓑ 줄(12) 손 0 */   /* 그리드 = ⑤ 정렬 6(inner · «안의 블럭 기준») · ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) */   // ★기대 바뀜(326 — 흐름 안 = 가로 셋) · ★기대 바뀜(326 덧 — 글 셋 = 산 단추 · (가) 살림 현빈 11505) · ★기대 바뀜(326-r4 ② A6-1 — 새 글 프레임 폭 100% = 꽉 참 → 글도 막힘)
    if (name !== 'grid' && name !== 'text') expect(await axisOf(page), `★${name} 어느 셋 — 가로 씀 · 세로 흐림`).toEqual(AX_H);
    if (name === 'grid') {   // FIXQ-0914 ⓐ·V — 두 벌 각각: 안 블럭 벌 = data-float-align-row="inner"(_helpers.js floatAlignRowHTML inner) · 제 자리 벌 = 그 밖(flow/flow-live · _position-section.js _flowAlign6HTML)
      const SETS = () => page.evaluate(() => {
        const al = [...document.querySelectorAll('#panel-right [data-float-align]')], inn = (b) => !!b.closest('[data-float-align-row="child"]');
        const k = (bs, f) => bs.filter(f).map((x) => x.dataset.floatAlign).sort();
        const one = (bs) => ({ n: bs.length, live: k(bs, (x) => !x.disabled), dim: k(bs, (x) => x.disabled) });
        return { own: one(al.filter((b) => !inn(b))), inner: one(al.filter(inn)) };
      });
      const s0 = await SETS(); await toChild(page); const s1 = await SETS();   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변 — 제 자리 벌 = 토글 전(나) · 안 블럭 벌 = 토글 뒤(자식)
      const sets = { own: s0.own, inner: s1.inner };
      expect(sets.own, '★그리드 제 자리 벌 = 정렬 6 · 부모 세로 쌓기 = 가로 셋 씀 · 세로 셋 흐림(S0-5)').toEqual({ n: 6, ...AX_H });
      expect(sets.inner, '★그리드 안 블럭 벌 = 정렬 6 다 씀(«안의 블럭 기준» · U10)').toEqual({ n: 6, live: ['b', 'c', 'l', 'm', 'r', 't'], dim: [] });
    }
    expect(errs).toEqual([]);
  });
}

test('PS6 흐름 안 에셋 — X/Y disabled + 툴팁 · 정렬 = 흐름용 가로 3칸(씀 · S1-4 그대로) · 부모 기준 6칸 없음', async ({ page }) => {
  const errs = await flowScene(page, "window.addAssetBlock('standard')");
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) · 에셋 흐름 정렬 = 공용 flow-live(#asset-align-group · data-float-align · 13320) */
  await expect.poll(() => flowRead(page, 'asset').then((r) => ({ xy: r.xy, tip: r.tip, n: r.align[0], dis: r.align[1] }))).toEqual({ xy: [false, false], tip: false, n: 6, dis: 3 });
  expect(await axisOf(page), '★에셋 어느 셋 — 가로 씀 · 세로 흐림').toEqual(AX_H);
  /* ★기대 바뀜(FIX-QUEUE ⓐ·V · ③ b8d87dd3c S0-5 에셋) — 현빈 13121 P2 «정렬 6 기본 활성»(STD-VS-APP-13684.md:44 · 상태 14~62) · QA-REQ-34b §A(13547·13121 P2·S0-5) «세로 쌓기 부모 = 가로 셋 산 · 세로 셋 흐림+까닭» */
  expect(await page.evaluate(() => [...document.querySelectorAll('#asset-align-group [data-float-align]')].map((b) => b.disabled)), '★흐름용 3칸은 씀').toEqual([false, false, false]);
  expect(errs).toEqual([]);
});

/* ── P3 — 회전 소비자(vector · icon-circle · mockup): 머리 슬라이드 토글 · 켜면 슬라이더 줄(같은 숫자 칸) · 옛 회전 id 그대로 ── */
const ROT_KINDS = [
  ['vector', 'window.addVectorBlock(\'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>\', { w: 80, h: 80 })', 'vb', 'vb-rotate-deg'],
  ['icon-circle', 'window.addIconCircleBlock()', 'icb', 'icb-rot-number'],
  ['mockup', 'window.addMockupBlock()', 'mkp', 'mkp-rot-number'],
];
for (const [name, add, pfx, num] of ROT_KINDS) {
  test(`PS7 ${name} — 슬라이드 토글 0 · 슬라이더 0 · 옛 회전 칸(${num}) 씀`, async ({ page }) => {
    const errs = await flowScene(page, add);
    /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 슬라이드 토글·슬라이더 걷힘 → 없음 단언 + 옛 회전 칸 그대로 씀 */
    await expect.poll(() => page.evaluate(([p, n]) => [!!document.getElementById(p + '-rot-slide'), !!document.getElementById(n + '-slider'), !!document.getElementById(n)], [pfx, num]), `★${name} 슬라이드 토글 0 · 슬라이더 0 · 옛 회전 칸 있음`).toEqual([false, false, true]);
    await setNum(page, num, 20);
    await expect.poll(() => page.evaluate((n) => document.getElementById(n).value, num), '★옛 회전 칸 20').toBe('20');
    await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
    expect(errs).toEqual([]);
  });
}

/* ── P3b — shape · frame · iconify(90° 단추 4 그대로 · 지디 261124) · sticker 텍스트/아이콘: 슬라이더 → 옛 숫자 칸 → 옛 저장 키(dataset) ── */
const ROT_KINDS_B = [
  ['shape', "window.addShapeBlock('rectangle')", 'shape', 'shape-rot-num', 'shapeRotation'],
  ['frame', 'window.addFrameBlock()', 'ss', 'ss-rotate-deg', 'rotateDeg'],
  ['iconify', 'window.addIconifyBlock()', 'icn', 'icn-rot-number', 'rotation'],
  ['sticker-text', "window.addStickerBlock({ shape: 'text' })", 'stk-t', 'stk-t-rot-num', 'rotation'],
  ['sticker-icon', "window.addStickerBlock({ shape: 'icon' })", 'stk-icon', 'stk-icon-rot-num', 'rotation'],
];
for (const [name, add, pfx, num, key] of ROT_KINDS_B) {
  test(`PS8 ${name} — 슬라이드 0 · 숫자 칸 20(${num}) → dataset.${key}`, async ({ page }) => {
    const errs = await flowScene(page, add);
    await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
    /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 슬라이드 토글·슬라이더 걷힘 → 옛 숫자 칸 → 옛 저장 키(단언 그대로) */
    await expect.poll(() => page.evaluate(([p, n]) => [!!document.getElementById(p + '-rot-slide'), !!document.getElementById(n + '-slider'), !!document.getElementById(n)], [pfx, num]), `★${name} 슬라이드 토글 0 · 슬라이더 0 · 옛 숫자 칸 있음`).toEqual([false, false, true]);
    await setNum(page, num, 20);
    await expect.poll(() => page.evaluate((n) => document.getElementById(n)?.value, num), '★숫자 칸 20').toBe('20');
    await expect.poll(() => page.evaluate((k) => [...document.querySelectorAll('#canvas *')].some((e) => e.dataset && e.dataset[k] === '20'), key), `★옛 저장 키 dataset.${key} = 20`).toBe(true);
    await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
    expect(errs).toEqual([]);
  });
}
test('PS9 iconify — 0/90/180/270 단추 4 걷음(현빈 GO 261124 14:25 · 기대 바뀜) · 회전 줄 ↻(90°)이 dataset.rotation 을 돌리고 슬라이드 슬라이더도 따라간다', async ({ page }) => {
  const errs = await flowScene(page, 'window.addIconifyBlock()');
  await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 슬라이드 토글·슬라이더 걷힘(슬라이더 따라감 단언 뜻 걷힘) · 90° 단추 → 숫자 칸·저장 키 그대로 */
  await expect(page.locator('#icn-rot-slide')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => [document.querySelectorAll('#icn-rotation-group, #panel-right [data-deg]').length, !!document.getElementById('icn-rot-number-slider'), !!document.getElementById('icn-rot-90')])).toEqual([0, false, true]);
  await page.click('#icn-rot-90');
  await expect.poll(() => page.evaluate(() => { const n = document.getElementById('icn-rot-number'); return [n && n.value, [...document.querySelectorAll('#canvas *')].some((e) => e.dataset && e.dataset.rotation === '90')]; })).toEqual(['90', true]);
  await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
  expect(errs).toEqual([]);
});


/* ── 프레임 예외(현빈 261121 · 261124 14:13 (나)): 흐름 안에서도 X/Y «씀» = translate 덧 이동 · 6-2 disabled 는 다른 블럭만 ── */
test('PS10 흐름 안 프레임 — X/Y 씀(disabled 아님) · X 15 → dataset.translateX 15 · 옛 id ss-pos-x/y', async ({ page }) => {
  const errs = await flowScene(page, 'window.addFrameBlock()');
  await expect.poll(() => page.evaluate(() => ['ss-pos-x', 'ss-pos-y'].map((id) => document.getElementById(id)?.disabled))).toEqual([false, false]);
  await page.evaluate(() => { const x = document.getElementById('ss-pos-x'); x.value = '15'; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#canvas *')].some((e) => e.dataset && e.dataset.translateX === '15')), '★흐름 프레임 X = translate 덧 이동').toBe(true);
  expect(errs).toEqual([]);
});

/* ── zoom(지디 261124 ②): 슬라이드 모드가 옛 «회전 슬라이더 남김»의 뜻을 가져감 · 캔버스 회전 핫존 → 숫자 칸·슬라이더 동기 유지 ── */
test('PS11 zoom — 슬라이더 20 → zm-rot-num → dataset.rot · 캔버스 회전 핫존을 끌면 숫자 칸·슬라이더가 같은 값으로 따라온다', async ({ page }) => {
  const errs = await flowScene(page, 'window.addZoomBlock()');
  await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y·정렬 활성(disabled 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 슬라이드 토글·슬라이더 걷힘 → 숫자 칸 20 → dataset.rot · 핫존 → 숫자 칸 따라옴(슬라이더 따라옴 단언 뜻 걷힘) */
  await expect(page.locator('#zm-rot-slide')).toHaveCount(0);
  await expect(page.locator('#zm-rot-num-slider')).toHaveCount(0);
  await setNum(page, 'zm-rot-num', 20);
  await expect.poll(() => page.evaluate(() => [document.getElementById('zm-rot-num')?.value, [...document.querySelectorAll('#canvas *')].some((e) => e.dataset && e.dataset.rot === '20')])).toEqual(['20', true]);
  /* 핫존 끌기 — 좌표는 자리 굳은 뒤(waitStableRect 대신 rect 두 번 같을 때까지) */
  const h = page.locator('.zm-rotate-handle').first();
  await expect(h).toHaveCount(1);
  let prev = null;
  await expect.poll(async () => { const b = await h.boundingBox(); const same = prev && b && Math.abs(b.x - prev.x) < 0.5 && Math.abs(b.y - prev.y) < 0.5; prev = b; return !!same; }).toBe(true);
  const hb = await h.boundingBox();
  const c = await page.evaluate(() => { const z = [...document.querySelectorAll('#canvas *')].find((e) => e.dataset && e.dataset.rot === '20'); const r = z.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const sx = hb.x + hb.width / 2, sy = hb.y + hb.height / 2, rad = Math.hypot(sx - c.x, sy - c.y), a0 = Math.atan2(sy - c.y, sx - c.x);
  await page.mouse.move(sx, sy); await page.mouse.down();
  for (let i = 1; i <= 6; i++) { const a = a0 + (i / 6) * (Math.PI / 4); await page.mouse.move(c.x + rad * Math.cos(a), c.y + rad * Math.sin(a)); }
  const v = await page.evaluate(() => [document.getElementById('zm-rot-num')?.value]);   // ★끄는 «동안»(놓기 전) — 놓은 뒤 패널 다시 그림이 덮어 주는 것과 가른다
  await page.mouse.up();
  expect(v[0], '★핫존이 회전을 바꿨다').not.toBe('20');
  await page.evaluate(() => { try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {} });
  expect(errs).toEqual([]);
});
