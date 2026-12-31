/* fill-std — 표준 Fill 절 부품(js/props/_fill-section.js · 현빈 261124 GO · 시트 0.9.14 DS-FILL-STD-SECTION-01 · 시안 8910 #mkp-fillstd) · F1 = 부품 + 첫 소비자(도형)
 * D1 도형 Fill = .ui-fill[data-part=fill] › .ui-fill-layer[data-fill-index="0"] 하나 · 옛 색 칸 id(shape-color-*) 그대로 · 눈 막힘(F6 전) · 머리 ＋ 없음 · 옛 «색상» 라벨 없음
 * D2 − = 칠 없음(shapeColor 'transparent' · 지디 (ㄱ)) · 선 색이 면 색을 따르던 도형 = 선 색을 박음(선이 같이 안 사라짐) · 패널 = «칠 없음» + 머리 ＋ · ⌘Z 한 칸 = 옛 색
 * D3 ＋ = 지난 색 · D4 [음성] 옛 알파 0 도형 = «켬·0%» · 내보내기 color 바이트 그대로(지디 단언)
 * 양성대조: _patches/fill-f1-CTL.patch(어댑터 none 이 shapeColor 를 안 씀) ⇒ D2 빨강
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');   // ★④ F4 깃발 켬(통합 줄 2f8f3f3cc): 옮긴 칸(#grad-style · #dvd-hex) = Component 탭 — 누르기 전 탭(offset-path-shape f4 꼴)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* ★켬 갈래(fillstd-f3 68faaf8c #4·#11): 다리가 − 를 보관함으로 뺀 판(data-std-drop · apply.js:208) = 안 보임 단언 + 배선 사건 직접(D2 13540 ① 꼴) · 끔 = 옛 누름 그대로 */
const rmClick = async (page, sel) => { if (await page.locator(sel).getAttribute('data-std-drop') === null) return page.click(sel);
  await expect(page.locator(sel), '★켬 = − 보관함(안 보임 · id·배선 남김)').toBeHidden(); await page.locator(sel).dispatchEvent('click'); };

async function scene(page, color) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (color) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addShapeBlock('rectangle'); const b = sec.querySelector('.shape-block'); b.id = b.id || 'shF'; if (color) { b.dataset.shapeColor = color; b.querySelector('svg').style.color = color; } window.selectBlock(b.id); window.showShapeProperties?.(b); window.clearHistory?.(); return b.id; }, color);
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]', { state: 'attached' });
  return { errs, id };
}
const st = (page, id) => page.evaluate((id) => { const b = document.getElementById(id), f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  return { color: b.dataset.shapeColor ?? null, svg: b.querySelector('svg')?.style.color ?? null, strokeKey: b.dataset.shapeStrokeColor ?? null,
    layers: f ? (f.querySelector('.ui-fill[data-part="fill"]')?.querySelectorAll(':scope > .ui-fill-layer[data-fill-index="0"]:not([data-fill-empty])').length ?? 0) : -1, empty: !!f?.querySelector('.ui-fill[data-empty="1"]'),
    emptyRow: f ? f.querySelectorAll('.ui-fill-layer[data-fill-empty]').length : -1,   /* ★켬 판 빈 칠 = ＋ 든 빈 줄(_fill-section.js:77-79 · 대성·지디 261228) — 칠 겹(layers) 셈 밖 */
    add: !!document.getElementById('shape-fill-add'), addVis: !!document.getElementById('shape-fill-add')?.getClientRects().length, hex: document.getElementById('shape-color-hex')?.value ?? null, alpha: document.getElementById('shape-color-alpha')?.value ?? null }; }, id);

test('D1 도형 Fill = 표준 부품 · 겹 줄 하나 · 옛 id · 눈 산다(F6-1b) · 머리 ＋ 없음', async ({ page }) => {
  const { errs, id } = await scene(page);
  const ui = await page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); const eye = document.getElementById('shape-fill-eye');
    /* ★켬 갈래(승격 기대 갈음 · 지디 261231 end2 «꽂음» · bridge/shape.js:32 'color-top:end2': 'shape-fill-remove' · 옛 «− = 보관함» 거둠): − = Fill 안 표준 줄 rid color-top 둘째 끝 칸 · 덩이 #shape-fill-row 는 그대로 보관함 · 색 칸 셋은 Fill 안 표준 줄 · 끔 = 옛 자 그대로 */
    const S = !!f.querySelector('.prop-std');
    return { ids: S ? ['shape-color-color', 'shape-color-hex', 'shape-color-alpha', 'shape-fill-remove'].every((i) => f.contains(document.getElementById(i))) && !!document.getElementById('shape-fill-remove')?.closest('.prop-std [data-rid="color-top"]') : ['shape-color-color', 'shape-color-hex', 'shape-color-alpha', 'shape-fill-remove'].every((i) => f.contains(document.getElementById(i))), eye: eye?.getAttribute('aria-disabled'), why: !!eye?.title,
      oldLabel: [...f.querySelectorAll('.prop-label')].some((l) => l.textContent.trim() === '색상') }; });
  const s = await st(page, id);
  expect([s.layers, s.empty, s.add], '★겹 줄 하나 · 칠 있음 · 머리 ＋ 없음').toEqual([1, false, false]);
  /* ★기대 바뀜(F6-1b · 지디 (가) 261124): 옛 «눈 = 막힘(aria-disabled · 까닭 툴팁)» → 눈 산다(막힘 속성·까닭 없음) — 뒤집히면 F6-1b 와 이 줄을 같이 되돌림 */
  expect(ui, '★옛 색 칸 id 그대로 · 눈 = 산다 · 옛 «색상» 라벨 없음').toEqual({ ids: true, eye: null, why: false, oldLabel: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('D2·D3 − = 칠 없음(transparent · 선 색 박음) · ⌘Z 한 칸 · ＋ = 지난 색', async ({ page }) => {
  const { errs, id } = await scene(page, '#ff0000');
  const s0 = await st(page, id);
  /* ★기대 바뀜(현빈 13540 ① · css editor-props.css:1528 · 통합 줄 2f8f3f3cc): 표준 Fill 꼴(data-std-form)에선 «−» 숨김(잠시 빼기 = 눈) · id·동작 남김 → 숨음 단언 + 배선은 사건 직접(아래 단언 그대로) */
  await expect(page.locator('#shape-fill-remove'), '★표준 꼴 = − 안 보임(13540 ①)').toBeHidden();
  await page.locator('#shape-fill-remove').dispatchEvent('click'); await raf(page);   // ★13540 ① − 숨김 · 배선(id·동작 남김) 잼
  const s1 = await st(page, id);
  console.log('[D2 실측]', JSON.stringify({ s0, s1 }));
  expect([s1.color, s1.svg, s1.layers, s1.empty, s1.add], '★− = shapeColor transparent · svg 색 투명 · 패널 «칠 없음» + 머리 ＋').toEqual(['transparent', 'transparent', 0, true, true]);
  /* ★덧(지디 261228 f23 판): − 뒤 ＋ 가 «눈에 보임» = 칠 다시 넣는 길(blk62 = Fill 접혀 ＋ 안 보임 = 결함) · 켬 판([data-std-doc])이면 빈 줄 1 · 끔 판(옛 꼴)은 빈 줄 0 */
  const stdForm = await page.evaluate(() => !!document.querySelector('#panel-right [data-std-doc]'));   /* 켬 판 표지 = 표준 문서 틀(dstd · _fill-section.js:79 빈 줄은 dstd 일 때만) */
  expect({ addVis: s1.addVis, emptyRow: s1.emptyRow }, '★− 뒤 ＋ 보임 · 빈 줄 = 켬 1 / 끔 0').toEqual({ addVis: true, emptyRow: stdForm ? 1 : 0 });
  expect(s0.emptyRow, '[양성] 칠 있을 때 빈 줄 0').toBe(0);
  expect(s1.strokeKey, '★선 색이 면 색을 따르던 도형 = 지운 색을 선 색으로 박음(선이 같이 안 사라짐)').toBe(s0.strokeKey ?? '#ff0000');
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
  const s2 = await page.evaluate((id) => document.getElementById(id)?.dataset.shapeColor ?? null, id);
  expect(s2, '★⌘Z 한 칸 = 지우기 전 색').toBe('#ff0000');
  await page.keyboard.press('Meta+Shift+z'); await raf(page);
  await page.evaluate((id) => { const b = document.getElementById(id); window.selectBlock(id); window.showShapeProperties?.(b); }, id);
  await page.click('#shape-fill-add'); await raf(page);
  const s3 = await st(page, id);
  expect([s3.color, s3.layers, s3.add, s3.hex], '★＋ = 지난 색(#ff0000) · 겹 줄 돌아옴 · 머리 ＋ 사라짐').toEqual(['#ff0000', 1, false, 'FF0000']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('D4 [음성] 옛 알파 0 도형 = «켬·0%» · 내보내기 color 바이트 그대로', async ({ page }) => {
  const { errs, id } = await scene(page, 'rgba(255, 0, 0, 0)');
  const s = await st(page, id);
  const out = await page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null; (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.type === 'shape' && o.id === id) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit && hit.color; }, id);
  expect([s.layers, s.empty, s.alpha], '★알파 0 = 칠 켬 · 0%(«칠 없음» 아님)').toEqual([1, false, '0']);
  expect(out, '★내보내기 color = 저장값 그대로').toBe('rgba(255, 0, 0, 0)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F2-1 — 단색 블럭 묶음(프레임·모달·인너카드·브릿지) · 없음 = 그 블럭 색 키 'transparent'(도형 (ㄱ)과 같은 결 · 각 블럭 색 검사가 이미 받는 값) · 옛 id 그대로
 * D5 − = 키 transparent · 패널 «칠 없음» + 머리 ＋ · ⌘Z 한 칸 = 옛 색 · ＋ = 지난 색 · D6 새 프레임 = 칠 켬(#EFEFEF · 실측 — block-factory 의 bg transparent 는 텍스트 프레임만) · 저장 bg transparent = 칠 없음 · 알파 0 rgba 프레임 = 켬·0%
 * 양성대조: _patches/fill-f2-1-CTL.patch(프레임 어댑터 none 이 bg 를 안 씀) ⇒ D5 frame 빨강 */
/* ★기대 바뀜(0d3262457 f6 켬 · 13590) — ⑥ 복합(modal · innercard · bridge · banner02 · radial · coupon · 심플카드 글 영역 배경)의 Fill = 표준 꼴(fillSectionHTML std: _f6 · 눈·접기 토글 · −(#p-remove)는 id 만 남고 안 보임) · 옛 «− 누름» 기대는 비 ⑥ 에만 남김 → ⑥ 는 K.std(stdOff) 길. 근거 = prop-modal/innercard/bridge/banner02/radial/coupon/simple-card 의 fillSectionHTML({ std: … }) · 13540 ① 규칙(frame·asset 과 같은 길) · MISSING-⑥ «fill-remove ×6» 판정 문서는 이 checkout 에 없어 코드로 근거함 */
const F2 = {
  frame:     { make: 'window.addFrameBlock()', sel: '.frame-block:not([data-text-frame])', show: 'showFrameProperties', p: 'ss-fill', hex: 'ss-bg-hex', key: 'bg', seed: '#ff0000', std: true },
  modal:     { make: 'window.addModalBlock()', sel: '.modal-block', show: 'showModalProperties', p: 'mdl-fill', hex: 'mdl-bg-hex', key: 'bg', seed: '#ff0000', std: true },
  innercard: { make: 'window.addInnerCardBlock()', sel: '.innercard-block', show: 'showInnerCardProperties', p: 'icd-fill', hex: 'icd-bg-hex', key: 'bg', seed: '#ff0000', std: true },
  bridge:    { make: 'window.addBridgeBlock()', sel: '.bridge-block', show: 'showBridgeProperties', p: 'brg-fill', hex: 'brg-hex', key: 'bridgeColor', seed: '#ff0000', std: true },
};
async function scene2(page, K, seed) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ([make, sel, show, key, seed]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = sec.querySelector(sel); b.id = b.id || 'f2B'; if (seed) { b.dataset[key] = seed; if (key === 'bg' && b.classList.contains('frame-block')) { b.style.backgroundColor = seed; } window.renderModalBlock?.(b); window.renderInnerCardBlock?.(b); if (b.classList.contains('bridge-block')) window.renderBridgeBlock?.(b); }   /* ★다시 그리기 덧(f3 탐침 · ⑥ D5 bridge — 씨앗 뒤 안 그리면 path = 옛 색 · renderBridgeBlock 은 종류 안 가림 = bridge 만 · 단언 그대로) */ window.selectBlock?.(b.id); window[show](b); window.clearHistory?.(); return b.id; }, [K.make, K.sel, K.show, K.key, seed]);
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
  return { errs, id };
}
/* ★켬 갈래(fillstd-f3 #2·#5 · D6·D10): 빈 ＋ 줄(.ui-fill-layer[data-fill-empty] · _fill-section.js:79 dstd 때만) = 칠 겹 아님 — st(위)와 같은 :not · 끔 판엔 그 줄이 없어 무변 */
const st2 = (page, id, K) => page.evaluate(([id, key, p, hex]) => { const b = document.getElementById(id), f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  return { v: b.dataset[key] ?? null, layers: f ? (f.querySelector('.ui-fill[data-part="fill"]')?.querySelectorAll(':scope > .ui-fill-layer[data-fill-index="0"]:not([data-fill-empty])').length ?? 0) : -1, add: !!document.getElementById(`${p}-add`), hex: document.getElementById(hex)?.value ?? null }; }, [id, K.key, K.p, K.hex]);
/* ★기대 바뀜(409 ④ · 지디 ④ ⑵ (가) · 현빈 12383② · 12384② · 지디 ② 판정 «③ 블럭(에셋·프레임)도 눈·− 숨김») — 표준 꼴 블럭(K.std)은 칠 줄 끝 −(#p-remove) 안 보임 · 머리 끝 접기 토글(#p-toggle)
 *   옛 «− = 키 없음 값 · 칠 없음 · 머리 ＋ · ⌘Z 한 칸 · ＋ = 지난 색» → 새 «토글 끔 = 칠 안 보임 · 값 그대로 · ⌘Z 한 칸 · 켬 = 같은 값»
 *   옛 «칠 없음» 뜻은 사람 길로 지킴: 끔 → 저장 → 다시 열기 → 여전히 안 보임 · 섹션 PNG(native·h2c) 칠 화소 0 ([전제] 켠 채 PNG = 화소 있음) */
async function secPngRed(page, context, secId, native) {
  if (!page.__d5shot) { const cdp = await context.newCDPSession(page); page.__d5shot = true;
    await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true })).data); }
  await page.evaluate((native) => { window.electronAPI = new Proxy({}, { get: (t, k) => k === 'captureSection' ? (native ? (() => Promise.resolve(null)) : undefined) : k === 'captureSectionCdp' ? ((o) => window.__cdpShot(o)) : (() => Promise.resolve(null)) }); }, native);
  await page.evaluate((s) => { window.deselectAll(); const sec = document.getElementById(s); window.selectSection(sec); window.showSectionProperties?.(sec); }, secId);
  await page.evaluate(() => { const f = document.getElementById('sec-export-form'); if (f && f.hidden) document.getElementById('sec-export-toggle')?.click(); });   // D27 과 같은 길(접힌 Export = 머리 ＋)
  await page.waitForSelector('#sec-export-btn'); await page.selectOption('#sec-export-format', 'png');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => document.getElementById('sec-export-btn').click())]);
  const b64 = require('fs').readFileSync(await dl.path()).toString('base64');
  await page.evaluate(() => document.querySelector('#exres-modal [data-act="close"]')?.click());
  return page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 245 && d[i + 1] < 10 && d[i + 2] < 10 && d[i + 3] > 200) n++; return n; }, b64);
}
async function stdOff(page, context, id, K, seed) {
  const T = `#${K.p}-toggle`, E = `#${K.p}-eye`;   // ★기대 바뀜(현빈 13540 ① · c8b): 머리 토글 = 접기/펴기만 · 잠시 숨김 = 눈(엔드슬롯 · pos 790532bb3 보임) → 아래 숨김/보임 누름 = E · T 는 «접어도 칠 그대로» 한 칸만
  const vis = () => page.evaluate(async (id) => { await Promise.all(document.getAnimations().map((an) => an.finished.catch(() => {}))); const b = document.getElementById(id);
    return [b, ...b.querySelectorAll('*')].some((e) => { const cs = getComputedStyle(e); return /rgb\(255, 0, 0\)/.test(cs.backgroundColor) || /rgb\(255, 0, 0\)/.test(cs.backgroundImage) || (e instanceof SVGElement && /rgb\(255, 0, 0\)/.test(cs.fill) && parseFloat(cs.fillOpacity) > 0); }); }, id);   /* ★보임 판정 덧(⑥ D5 bridge · F6-2b 숨김 = svg fill-opacity:0 · path fill 색 그대로 — 안 보이는 칠은 칠 아님 · 단언 그대로) */   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 쿠폰 몸 색 = svg path fill(CSS 배경 아님) · 칠 «보임» 판정에 svg fill 도 셈(숨김 판정은 더 엄하지 않고 같다: 숨기면 fill 이 빠짐)
  const k = async () => [await vis(), ...(await page.evaluate(([id, key, E]) => { const b = document.getElementById(id); return [b?.getAttribute('data-fill-hidden') ?? null, b?.dataset[key] ?? null, document.querySelector(E)?.getAttribute('aria-pressed') ?? null]; }, [id, K.key, E]))];
  const reopenPanel = () => page.evaluate(([id, show]) => { window.deselectAll(); const b = document.getElementById(id); window.selectBlock(id); window[show](b); }, [id, K.show]);
  const secId = await page.evaluate((id) => document.getElementById(id).closest('.section-block').id, id);
  expect(await page.locator(`#${K.p}-remove`).isVisible(), '[전제] 표준 꼴 = − 안 보임(id 남김)').toBe(false);
  expect(await page.locator(T).count(), '[전제] 머리 끝 접기 토글').toBe(1);
  await expect.poll(k, { message: '[전제] 켬 = 칠 보임 · 키 없음 · 값 · 눈 안 눌림' }).toEqual([true, null, seed, 'false']);   // ★기대 바뀜(13540 ①): 넷째 칸 = 옛 토글 aria-expanded → 눈 aria-pressed
  /* ★13540 ① 덧 — 머리 토글 = 접기/펴기만: 접어도 칠 보임 · 키 없음 · 값 그대로 · 펴서 되돌림 */
  await page.click(T); await raf(page);
  await expect.poll(async () => [...(await k()).slice(0, 3), await page.locator(T).getAttribute('aria-expanded')], { message: '★토글 접기 = 칠 그대로(보임 · 키 없음 · 값) · 접힘(13540 ①)' }).toEqual([true, null, seed, 'false']);
  await page.click(T); await raf(page);
  await expect(page.locator(T), '토글 펴기').toHaveAttribute('aria-expanded', 'true');
  const shown = { native: await secPngRed(page, context, secId, true), h2c: await secPngRed(page, context, secId, false) };
  expect([shown.native > 0, shown.h2c > 0], `[전제] 켠 채 섹션 PNG = 칠 화소 있음 ${JSON.stringify(shown)}`).toEqual([true, true]);
  await reopenPanel(); await raf(page); await page.evaluate(() => window.clearHistory?.());
  await page.click(E); await raf(page);   // ★기대 바뀜(13540 ①): 옛 T(토글 끔) → 눈
  await expect.poll(k, { message: '★눈 = 칠 안 보임 · 키 1 · 값 그대로 · 눈 눌림' }).toEqual([false, '1', seed, 'true']);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
  await expect.poll(async () => (await k()).slice(0, 3), { message: '★⌘Z 한 칸 = 끄기 전(보임 · 키 없음 · 값 그대로)' }).toEqual([true, null, seed]);
  await page.keyboard.press('Meta+Shift+z'); await raf(page);
  await expect.poll(async () => (await k()).slice(0, 3), { message: '★다시 하기 = 다시 끔' }).toEqual([false, '1', seed]);
  await reopenPanel(); await raf(page);
  await expect.poll(k, { message: '★다시 고름 = 숨김 유지 · 눈 눌림' }).toEqual([false, '1', seed, 'true']);   // ★기대 바뀜(13540 ①): 넷째 칸 토글 'false' → 눈 'true'
  await page.click(E); await raf(page);   // ★13540 ① 옛 T → 눈
  await expect.poll(k, { message: '★눈 다시 = 같은 값 돌아옴 · 눈 안 눌림' }).toEqual([true, null, seed, 'false']);
  await page.click(E); await raf(page);   // ★13540 ① 옛 T → 눈
  await reopenFile(page); await raf(page); await reopenPanel(); await raf(page);
  await expect.poll(k, { message: '★숨김 → 저장 → 다시 열기 = 여전히 안 보임 · 키 1 · 값 그대로 · 눈 눌림' }).toEqual([false, '1', seed, 'true']);   // ★13540 ① 넷째 칸 = 눈
  const hidden = { native: await secPngRed(page, context, secId, true), h2c: await secPngRed(page, context, secId, false) };
  console.log(`[D5·D7 std ${K.p} PNG]`, JSON.stringify({ shown, hidden }));
  expect(hidden, '★끔 저장·다시 연 뒤 섹션 PNG 칠 화소 0(옛 «칠 없음» 뜻 · 사람 길)').toEqual({ native: 0, h2c: 0 });
}
for (const [kind, K] of Object.entries(F2)) {
  test(K.std ? `D5 ${kind} — 눈(13540 ①) = 칠 안 보임 · 값 그대로 · ⌘Z 한 칸 · 켬 = 같은 값 · 끔 저장 → 다시 열기 → PNG 칠 0` : `D5 ${kind} — − = ${K.key} transparent · ⌘Z 한 칸 · ＋ = 지난 색 · 옛 id`, async ({ page, context }) => {
    if (K.std) test.setTimeout(180000);
    const { errs, id } = await scene2(page, K, K.seed);
    const s0 = await st2(page, id, K);
    expect([s0.layers, s0.add, s0.hex], '[전제] 칠 있음 · 옛 색 칸 id(HEX) 그대로').toEqual([1, false, 'FF0000']);
    if (K.std) { await stdOff(page, context, id, K, K.seed); expect(errs, errs.join(' | ')).toEqual([]); return; }
    await page.click(`#${K.p}-remove`); await raf(page);
    const s1 = await st2(page, id, K);
    expect([s1.v, s1.layers, s1.add], '★− = 키 transparent · «칠 없음» · 머리 ＋').toEqual(['transparent', 0, true]);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
    const v2 = await page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key]);
    expect(v2, '★⌘Z 한 칸 = 지우기 전 색').toBe('#ff0000');
    await page.keyboard.press('Meta+Shift+z'); await raf(page);
    await page.evaluate(([id, show]) => { const b = document.getElementById(id); window.selectBlock?.(id); window[show](b); }, [id, K.show]);
    await page.click(`#${K.p}-add`); await raf(page);
    const s3 = await st2(page, id, K);
    expect([s3.v, s3.layers, s3.add], '★＋ = 지난 색 · 겹 줄 돌아옴').toEqual(['#ff0000', 1, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('D6 새 프레임 = 칠 켬 · 저장 bg transparent = 칠 없음 · 알파 0 rgba 프레임 = 켬·0%', async ({ page }) => {
  const K = F2.frame;
  const { errs, id } = await scene2(page, K, null);
  const s0 = await st2(page, id, K);
  expect([s0.v, s0.layers, s0.add], '[전제] 새 프레임 = 칠 켬(#EFEFEF · 머리 ＋ 없음)').toEqual(['#EFEFEF', 1, false]);
  await page.evaluate(([id, show]) => { const b = document.getElementById(id); b.dataset.bg = 'transparent'; b.style.backgroundColor = 'transparent'; window[show](b); }, [id, K.show]);
  const sT = await st2(page, id, K);
  expect([sT.layers, sT.add], '★저장 bg transparent(옛 프레임 · 텍스트 프레임 기본 값) = «칠 없음» + 머리 ＋').toEqual([0, true]);
  await page.evaluate(([id, show]) => { const b = document.getElementById(id); b.dataset.bg = 'rgba(255, 0, 0, 0)'; b.style.backgroundColor = 'rgba(255, 0, 0, 0)'; window[show](b); }, [id, K.show]);
  const s1 = await st2(page, id, K);
  const a1 = await page.evaluate(() => document.getElementById('ss-bg-alpha')?.value ?? null);
  expect([s1.layers, s1.add, a1, s1.v], '★알파 0 = 켬·0% · 키 바이트 그대로').toEqual([1, false, '0', 'rgba(255, 0, 0, 0)']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F2-2 — 에셋(없음 = bgColor 'transparent' · 지디 (ㄴ) 261124 · 키 없음 = 옛 그대로 «켬·A0A0A0») · 레이어 캔버스 canvas(prop-canvas · 없음 = 'transparent' = 옛 기본 · ★심플카드는 prop-simple-card = F5) · banner02(없음 = 'transparent') · 옛 id 그대로
 * D7 − = 그 «없음» · 패널 «칠 없음» + 머리 ＋ · ⌘Z 한 칸 = 옛 색 · ＋ = 지난 색 · D8 새 에셋(키 없음) = 옛 그대로 «켬·A0A0A0»((ㄴ) · 바이트 무변) · 체커 줄 = 슬롯 ·  새 레이어 캔버스 = «칠 없음»
 * 양성대조: _patches/fill-f2-2-CTL.patch(에셋 어댑터 none 이 키를 안 지움) ⇒ D7 asset 빨강 */
const F22 = {
  asset:    { make: 'window.addAssetBlock()', sel: '.asset-block', show: 'showAssetProperties', p: 'asset-fill', hex: 'asset-bg-hex', key: 'bgColor', none: 'transparent', std: true },
  canvas:   { make: "window.addCanvasBlock({ layers: [{ type: 'image', src: '', x: 0, y: 0, w: 300, h: 200 }] })", sel: '.canvas-block', show: 'showCanvasProperties', p: 'cvb-fill', hex: 'cvb-bg-hex', key: 'bg', none: 'transparent' },
  banner02: { make: 'window.addBanner02Block()', sel: '.banner02-block', show: 'showBanner02Properties', p: 'bn2-fill', hex: 'bn2-bg-hex', key: 'bg', none: 'transparent' , std: true },
};
for (const [kind, K] of Object.entries(F22)) {
  test(K.std ? `D7 ${kind} — 머리 토글 끔 = 칠 안 보임 · 값 그대로 · ⌘Z 한 칸 · 켬 = 같은 값 · 끔 저장 → 다시 열기 → PNG 칠 0` : `D7 ${kind} — − = ${K.none === null ? `${K.key} 키 지움` : `${K.key} transparent`} · ⌘Z 한 칸 · ＋ = 지난 색 · 옛 id`, async ({ page, context }) => {
    if (K.std) test.setTimeout(180000);
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await page.evaluate(async ([make, sel, show, key]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = [...sec.querySelectorAll(sel)].pop(); b.id = b.id || 'f22B'; b.dataset[key] = '#ff0000'; if (key === 'bgColor') b.style.backgroundColor = '#ff0000'; if (b.classList.contains('canvas-block')) window.renderCanvas(b); if (b.classList.contains('banner02-block')) window.renderBanner02(b); window.selectBlock?.(b.id);   window[show](b); window.clearHistory?.(); return b.id; }, [K.make, K.sel, K.show, K.key]);
    await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
    const s0 = await st2(page, id, K);
    expect([s0.layers, s0.add, s0.hex], '[전제] 칠 있음 · 옛 색 칸 id(HEX) 그대로').toEqual([1, false, 'FF0000']);
    if (K.std) { await stdOff(page, context, id, K, '#ff0000'); expect(errs, errs.join(' | ')).toEqual([]); return; }
    await page.click(`#${K.p}-remove`); await raf(page);
    const s1 = await st2(page, id, K);
    expect([s1.v, s1.layers, s1.add], '★− = 그 블럭 «없음» · «칠 없음» · 머리 ＋').toEqual([K.none, 0, true]);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page);
    await expect.poll(() => page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key]), { message: '★⌘Z 한 칸 = 지우기 전 색(캔버스 되돌리기는 두 프레임보다 늦게 옴 · 실측 = 300ms 안)' }).toBe('#ff0000');
    await page.keyboard.press('Meta+Shift+z'); await expect.poll(() => page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key])).toBe(K.none);
    await page.evaluate(([id, show]) => { const b = document.getElementById(id); window.selectBlock?.(id); window[show](b); }, [id, K.show]);
    await page.click(`#${K.p}-add`); await raf(page);
    const s3 = await st2(page, id, K);
    expect([s3.v, s3.layers, s3.add], '★＋ = 지난 색 · 겹 줄 돌아옴').toEqual(['#ff0000', 1, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('D8 새 에셋(키 없음) = 옛 그대로 켬·A0A0A0 · 체커 줄 = 슬롯 · 새 레이어 캔버스 = «칠 없음»', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const out = {};
  for (const [kind, K] of [['asset', F22.asset], ['canvas', F22.canvas]]) {
    const id = await page.evaluate(async ([make, sel, show]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = [...sec.querySelectorAll(sel)].pop(); b.id = b.id || 'f22N'; window.selectBlock?.(b.id); window[show](b); return b.id; }, [K.make, K.sel, K.show]);
    const s = await st2(page, id, K);
    out[kind] = [s.v, s.layers, s.add];
  }
  // ★기대 바뀜(74행 ASSET-BG-NOKEY-FALSE-ON-DISPLAY-01 · 지디 261125): 키 없음 = 캔버스 체커(칠 없음)라 패널도 «칠 없음» + 머리 ＋(옛 기대 «켬·A0A0A0» = 거짓 표시) · 값 검사 = D39
  // ★기대 바뀜(366 F 라 · 현빈 12303ⓐ MOCK-STD-FILL-IMAGE-ROW-01 · 대성 261206): 빈 에셋 Fill = Image 줄(체커 칩 · 레이어 1) · 키 null 그대로(저장 0) · 머리 ＋ 남김(12595 · 대성 ①)
  expect(out.asset, '★새 에셋 = 키 없음 · Image 줄(레이어 1) + 머리 ＋').toEqual([null, 1, true]);
  expect(out.canvas, '★새 레이어 캔버스 = bg transparent(옛 기본) · «칠 없음» + 머리 ＋').toEqual(['transparent', 0, true]);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addAssetBlock(); const b = [...sec.querySelectorAll('.asset-block')].pop(); window.selectBlock?.(b.id); window.showAssetProperties(b); });
  /* ★켬 갈래(fillstd-f3 #3 · prop-asset.js:255 _dA): 체커 톤 = Fill 머리 끝 칸(checkerToneEndSlotHTML · data-part=end-slot) · 몸 슬롯 아님 · 끔 = 옛 슬롯 자 그대로 */
  const slot = await page.evaluate(() => !!document.querySelector(window.dstdApply?.FAMILY?.asset ? '#panel-right .prop-section[data-sec="fill"] #asset-checker-tone-on[data-part="end-slot"]:not(.ui-fill-slot *)' : '#panel-right .prop-section[data-sec="fill"] .ui-fill-slot[data-slot="below"][data-slot-kind="checker"] #asset-checker-tone-on'));
  expect(slot, '★체커 어둡게 = 슬롯(data-slot-kind=checker · 켬 = 머리 끝 칸) · 옛 id 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F2-3 — 방사형 radial(없음 = bg '' = 옛 «배경 지우기 (투명)» 값 · 옛 기본) · 확대 zoom(없음 = fill 'checker' = 옛 «체크패턴» 라디오 값 · 옛 기본) · 부위 색(점·칸·가운데·라벨 / 글자) 그대로
 * D9 − = 그 «없음» · «칠 없음» + 머리 ＋ · ⌘Z 한 칸 = 옛 색 · ＋ = 지난 색 · D10 새 radial·zoom = «칠 없음»(옛 기본값 그대로) · 옛 «배경 지우기» 단추·체크패턴 라디오 없음
 * 양성대조: _patches/fill-f2-3-CTL.patch(zoom 어댑터 none 이 fill 을 안 씀) ⇒ D9 zoom 빨강 */
const F23 = {
  radial: { make: 'window.addRadialBlock()', sel: '.radial-block', show: 'showRadialProperties', p: 'rdl-fill', hex: 'rdl-bg-hex', key: 'bg', none: '', fresh: '' , std: true },
  zoom:   { make: 'window.addZoomBlock()', sel: '.zoom-block', show: 'showZoomProperties', p: 'zm-fillstd', hex: 'zm-fill-hex', key: 'fill', none: 'checker', fresh: 'checker' },
};
const mk23 = (page, K, seed) => page.evaluate(async ([make, sel, show, key, seed]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = [...sec.querySelectorAll(sel)].pop(); b.id = b.id || 'f23B'; if (seed) { b.dataset[key] = seed; if (b.classList.contains('radial-block')) window.renderRadialBlock(b); else window.renderZoomBlock(b); } window.selectBlock?.(b.id); window[show](b); window.clearHistory?.(); return b.id; }, [K.make, K.sel, K.show, K.key, seed]);
for (const [kind, K] of Object.entries(F23)) {
  test(K.std ? `D9 ${kind} — 눈(13540 ①) = 칠 안 보임 · 값 그대로 · ⌘Z 한 칸 · 켬 = 같은 값 · 끔 저장 → 다시 열기 → PNG 칠 0` : `D9 ${kind} — − = ${K.key} ${JSON.stringify(K.none)} · ⌘Z 한 칸 · ＋ = 지난 색 · 옛 id`, async ({ page, context }) => {
    if (K.std) test.setTimeout(180000);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — ⑥ radial = 표준 Fill
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await mk23(page, K, '#ff0000');
    await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
    const s0 = await st2(page, id, K);
    expect([s0.layers, s0.add, s0.hex], '[전제] 칠 있음 · 옛 색 칸 id(HEX) 그대로').toEqual([1, false, 'FF0000']);
    if (K.std) { await stdOff(page, context, id, K, '#ff0000'); expect(errs, errs.join(' | ')).toEqual([]); return; }   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 표준 꼴 = 눈 길(stdOff)
    await rmClick(page, `#${K.p}-remove`); await raf(page);   // ★켬 갈래(fillstd-f3 #4 · bridge/frame.js:261 drop 'zm-fillstd-remove')
    const s1 = await st2(page, id, K);
    expect([s1.v, s1.layers, s1.add], '★− = 그 블럭 «없음» · «칠 없음» · 머리 ＋').toEqual([K.none, 0, true]);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
    await expect.poll(() => page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key]), { message: '★⌘Z 한 칸 = 지우기 전 색' }).toBe('#ff0000');
    await page.keyboard.press('Meta+Shift+z'); await expect.poll(() => page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key])).toBe(K.none);
    await page.evaluate(([id, show]) => { const b = document.getElementById(id); window.selectBlock?.(id); window[show](b); }, [id, K.show]);
    await page.click(`#${K.p}-add`); await raf(page);
    const s3 = await st2(page, id, K);
    expect([s3.v, s3.layers, s3.add], '★＋ = 지난 색 · 겹 줄 돌아옴').toEqual(['#ff0000', 1, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('D10 새 radial·zoom = «칠 없음»(옛 기본값) · 옛 «배경 지우기» 단추·체크패턴 라디오 없음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const out = {};
  for (const [kind, K] of Object.entries(F23)) {
    const id = await mk23(page, K, null);
    const s = await st2(page, id, K);
    out[kind] = [s.v ?? '', s.layers, s.add, await page.evaluate(() => !!document.querySelector('#rdl-bg-clear, input[name="zm-bg"]'))];
  }
  expect(out, '★새 블럭 = 옛 기본(radial bg 없음 · zoom checker) = «칠 없음» + 머리 ＋ · 옛 단추·라디오 0').toEqual({ radial: ['', 0, true, false], zoom: ['checker', 0, true, false] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F3ⓐ — 그라데이션 블럭 Fill = 표준 겹 줄(이름칸 Linear/Radial · 견본 = goya-cp 그라데이션 탭만 · − 막힘) + 옛 정지점 바·목록 = 슬롯(옛 id)
 * D11 탭 방출(goya-cp:gradient) → 정지점 키 gradStops · 종류 · 방향 = 가까운 프리셋(지디 (가) · 100° → «to right») · 견본 툴팁에 맞춘 이름·각도(조용히 안 바뀜) · commit = ⌘Z 한 칸
 * D12 옛 손잡이(종류 select)를 바꾸면 견본 이름칸·시드가 따라온다 · − 막힘(까닭) · 단색/이미지 탭 막힘 표식(cpModes)
 * 양성대조: _patches/fill-f3-CTL.patch(탭 방출이 방향을 안 맞춤) ⇒ D11 빨강 */
async function gradScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); const b = window.addGradientBlock(); const el = (b && b.id && document.getElementById(b.id)) || [...document.querySelectorAll('.gradient-block')].pop(); window.selectBlock?.(el.id); window.showGradientProperties(el); window.clearHistory?.(); return el.id; });
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
  return { errs, id };
}
test('D11 그라데이션 블럭 — 탭 방출 → 정지점·종류·방향(가까운 프리셋) · 툴팁 = 맞춘 이름 · ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await gradScene(page);
  const g0 = await page.evaluate((id) => ({ ds: { ...document.getElementById(id).dataset }, name: document.getElementById('grad-fill-hex')?.value, ro: document.getElementById('grad-fill-hex')?.dataset.fillKind, modes: document.getElementById('grad-fill-color')?.dataset.cpModes, slot: !!document.querySelector('[data-slot-kind="gradient-stops"] #grad-stops-bar') }), id);
  expect([g0.name, g0.ro, g0.modes, g0.slot], '[전제] 이름칸 Linear(종류 표식 · 포커스 = HEX) · 탭 = 그라데이션만 · 옛 정지점 바 = 슬롯').toEqual(['Linear', 'linear', 'gradient', true]);
  await page.evaluate(() => { const i = document.getElementById('grad-fill-color'); const detail = { type: 'linear', angle: 100, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 0.5 }], commit: true };
    i.dispatchEvent(new CustomEvent('goya-cp:gradient', { bubbles: true, detail })); i.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { bubbles: true, detail })); });
  const g1 = await page.evaluate((id) => { const b = document.getElementById(id); return { dir: b.dataset.gradDirection, style: b.dataset.gradStyle, stops: JSON.parse(b.dataset.gradStops || '[]'), sel: document.getElementById('grad-direction')?.value, tip: document.getElementById('grad-fill-color')?.closest('.prop-color-swatch')?.title || '' }; }, id);
  expect([g1.dir, g1.style, g1.sel], '★100° → 가까운 프리셋 «to right»(키 gradDirection 그대로) · 방향 select 도').toEqual(['to right', 'linear', 'to right']);
  expect(g1.stops, '★정지점 = 탭 값(키 gradStops · alpha = opacity)').toEqual([{ color: '#ff0000', alpha: 1, offset: 0 }, { color: '#0000ff', alpha: 0.5, offset: 1 }]);
  expect(g1.tip, '★툴팁 = 맞춘 방향 이름 + 탭 각도(조용히 안 바뀜 · 켬 영어 · f8 가름 261231 · 끔 = asset-en-off-nb D11-off)').toMatch(/Left to right.*100°/);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.gradDirection ?? null, id), { message: '★⌘Z 한 칸 = 옛 방향' }).toBe(g0.ds.gradDirection ?? null);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('D12 옛 종류 select → 이름칸·시드 따라옴 · − 막힘(까닭)', async ({ page }) => {
  const { errs, id } = await gradScene(page);
  await rpTab(page, 'component');   // ★기대 바뀜(④ F4 깃발 켬 · 통합 줄 2f8f3f3cc): #grad-style = Component 탭(kind)
  await page.selectOption('#grad-style', 'radial');
  await rpTab(page, 'design');   // ★④ — 아래 Fill 칸(이름칸·−)은 Design
  const r = await page.evaluate(() => ({ name: document.getElementById('grad-fill-hex')?.value, seed: JSON.parse(document.getElementById('grad-fill-color')?.dataset.cpGradient || '{}').type, rm: document.getElementById('grad-fill-remove')?.getAttribute('aria-disabled'), why: document.getElementById('grad-fill-remove')?.title || '' }));
  expect([r.name, r.seed], '★종류 select = Radial → 이름칸·탭 시드 Radial').toEqual(['Radial', 'radial']);
  /* ★켬 갈래(fillstd-f3 #6 · prop-gradient.js:89 noEnds: FAMILY.asset · bridge/asset.js:146 «늘 막힌 칸 안 그림»): − 단추 자체 0 = 지우는 길 0 · 끔 = 옛 «막힘 + 까닭 · 숨음 · 사건 직접» 그대로 */
  if (await page.evaluate(() => window.dstdApply?.FAMILY?.asset === true)) expect(await page.locator('#grad-fill-remove').count(), '★켬 = − 안 그림(늘 막힌 칸 0)').toBe(0);
  else {
  expect([r.rm, /지울 수 없/.test(r.why)], '★− 막힘 + 까닭').toEqual(['true', true]);
  await expect(page.locator('#grad-fill-remove'), '★표준 꼴 = − 안 보임(13540 ① · css:1528)').toBeHidden();   // ★기대 바뀜 현빈 13540 ①(통합 줄 · 수지 5c2860436): 옛 force 누름 = «not visible»
  await page.locator('#grad-fill-remove').dispatchEvent('click');   // ★13540 ① − 숨김 · 배선(막힘 그대로) 잼 — 옛 page.click({ force })
  }
  expect(await page.evaluate((id) => !!document.getElementById(id)?.dataset.gradStops || !!document.getElementById(id)?.dataset.gradStart, id), '★막힌 − = 칠 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F4 — 텍스트류 Fill(이름 «Fill» = 글자색 · 현빈 GO 261124) = 공용 빌더 buildFillSectionHtml 한 곳 → 표준 겹 줄(옛 색 칸 id txt-color/-hex/-alpha 그대로 · 이름 = 칸 aria-label «글자색» · 눈·− 막힘)
 * D13 텍스트 패널 Fill = 부품 · 겹 줄 하나 · 옛 id · 옛 «글자색» 라벨 줄 없음 · 눈·− 막힘(까닭) · 글자색 칸 입력 = 옛 배선 그대로 글자에 칠함 */
test('D13 텍스트 Fill = 표준 겹 줄 · 옛 id · 눈·− 막힘 · 글자색 칸 = 옛 배선', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addTextBlock('body'); const b = [...sec.querySelectorAll('.text-block')].pop(); b.id = b.id || 'txtF'; window.selectBlock?.(b.id); window.showTextProperties?.(b); return b.id; });
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
  /* 표준(카탈로그 sections/section-fill@main.json) 이 그렇게 정함 — 절 Fill · 행 rid color(mol-color 색 칸 한 줄) · 깃발 켬 판(.prop-std)은 겹 줄 자리 = 그 행 · 끔 판은 옛 .ui-fill-layer 그대로 */
  /* ★켬 갈래(fillstd-f3 #7 · bridge/text.js:29): 글자색 = 행 rid color-text(옛 자 rid color = 글자색 아님) · 끔 = 옛 .ui-fill-layer 그대로 */
  const ui = await page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); const L = f.querySelector('.prop-std') ? '.prop-std [data-rid="color-text"]' : '.ui-fill-layer[data-fill-index="0"]'; const ok = (i) => !!f.querySelector(L + ' #' + i);
    return { layers: f.querySelectorAll(f.querySelector('.prop-std') ? '.prop-std [data-rid="color-text"]' : '.ui-fill-layer').length, ids: ['txt-color', 'txt-color-hex', 'txt-color-alpha'].every(ok), aria: document.getElementById('txt-color')?.getAttribute('aria-label'),
      oldLabel: [...f.querySelectorAll('.prop-label')].some((l) => l.textContent.trim() === '글자색'), eye: document.getElementById('txt-fill-eye')?.getAttribute('aria-disabled'), rm: document.getElementById('txt-fill-remove')?.getAttribute('aria-disabled') }; });
  /* ★기대 바뀜(0.9.13 217 · 미카사 15판 ◑ «눈 = 곧 지원 토스트만»): 눈 산다(막힘 속성 0) · − 는 그대로 막힘 — 동작은 D26·D27 text 칸 */
  expect(ui, '★겹 줄 하나 · 옛 id · 이름 = aria «글자색» · 옛 라벨 줄 없음 · 눈 산다 · − 막힘').toEqual({ layers: 1, ids: true, aria: '글자색', oldLabel: false, eye: null, rm: 'true' });
  /* 0.9.13 217 (B) — Figma JSON 글 색 = 화면 프리셋 색(인라인 색 없는 body · 옛: 표 #111111 · 화면 #555555) */
  const fc = await page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null;
    (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type === 'text') { hit = o; return; } Object.values(o).forEach(walk); })(j);
    const m = getComputedStyle(document.getElementById(id).querySelector('.tb-body')).color.match(/\d+/g).slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join('');
    return { fig: String(hit?.style?.color || '').toLowerCase(), live: '#' + m }; }, id);
  console.log('[D13 Figma 글 색 실측]', JSON.stringify(fc));
  expect(fc.fig, `★Figma 글 색 = 화면 색(${fc.live})`).toBe(fc.live);
  await page.fill('#txt-color-hex', 'FF0000'); await page.locator('#txt-color-hex').press('Enter'); await raf(page);
  const col = await page.evaluate((id) => { const b = document.getElementById(id); const t = b.querySelector('[class^="tb-"]') || b; return getComputedStyle(t).color; }, id);
  expect(col, '★글자색 칸 = 옛 배선 그대로 글자에 칠함').toBe('rgb(255, 0, 0)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F4 나머지 — 글자 그라데이션 이름칸(Linear/Radial · 읽기 전용 · 단색 복귀 = HEX) · 태그·말풍선 배경 = Component(13590 · 8910 Tag/Bubble · 지디 261209 · 옛: Fill 슬롯 tag-bg) · − 막힘 까닭 = 사실(지디 (가))
 * D14 텍스트 그라데이션(goya-cp:gradient) → 이름칸 «Linear»(패널 다시 열어도) · 라벨 = tag-bg 슬롯 안 label-bg-* · − 까닭 «지금은 못 지워요»
 * 양성대조: _patches/fill-f4b-CTL.patch(_syncGradUi 이름칸 줄 뺌) ⇒ D14 빨강 */
test('D14 글자 그라데이션 이름칸 · 태그 배경 슬롯 · − 까닭', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addTextBlock('body'); const b = [...sec.querySelectorAll('.text-block')].pop(); window.selectBlock?.(b.id); window.showTextProperties?.(b); return b.id; });
  await page.waitForSelector('#txt-color', { state: 'attached' });
  /* ★켬 갈래(four6 · 지디 270101 f8 꼴): 깃발 하나라도 켬 = 영어 — 기대 = 대성 WHY-WORDS 9f89fa3d R18 글자째(앱 _fill-section.js:43 textRemoveWhy · 8f8cce4bd) · 끔 = 옛 한글 그대로 */
  const d14en = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}).some(Boolean));
  expect(await page.evaluate(() => document.getElementById('txt-fill-remove')?.title), `★− 막힘 까닭 = 사실(약속 아님 · 깃발 ${d14en ? '켬' : '끔'})`).toBe(d14en ? "Can't remove — the text would become invisible" : '글자가 안 보이게 되는 길이라 지금은 못 지워요');
  await page.evaluate(() => { const i = document.getElementById('txt-color'); const detail = { css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }], commit: true };
    i.dispatchEvent(new CustomEvent('goya-cp:gradient', { bubbles: true, detail })); i.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { bubbles: true, detail })); });
  const g = await page.evaluate(() => { const h = document.getElementById('txt-color-hex'); return [h.value, h.dataset.fillKind]; });
  expect(g, '★글자 그라데이션 = 이름칸 «Linear»(종류 표식)').toEqual(['Linear', 'linear']);
  await page.evaluate((id) => { const b = document.getElementById(id); window.selectBlock?.(id); window.showTextProperties?.(b); }, id);
  const g2 = await page.evaluate(() => { const h = document.getElementById('txt-color-hex'); return [h.value, h.dataset.fillKind]; });
  expect(g2, '★패널 다시 열어도 «Linear»').toEqual(['Linear', 'linear']);
  const lid = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addTextBlock('label'); const b = [...sec.querySelectorAll('.text-block')].pop(); window.selectBlock?.(b.id); window.showTextProperties?.(b); return b.id; });
  await page.waitForSelector('#label-bg-color', { state: 'attached' });
  /* ★기대 바뀜 — 태그·말풍선 배경 = Component(13590 · 8910 Tag/Bubble · 지디 261209) · ⑥-d 7dc0e6379: 06 = Type 끝 data-own=kind · 11 = Bubble 절 끝 data-own=special:Bubble · Fill 엔 없음 · id 그대로 · 값 바꾸면 캔버스 배경 바뀜 */
  const where = (ids, box) => page.evaluate(([ids, box]) => ids.map((i) => { const e = document.getElementById(i); return [e?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, !!e?.closest(box), !!e?.closest('#panel-right .prop-section[data-sec="fill"]')]; }), [ids, box]);
  const setHex = (sel, v) => page.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
  const painted = (bid, rgb) => page.evaluate(([bid, rgb]) => { const b = document.getElementById(bid); return [b, ...b.querySelectorAll('*')].some((e) => e.style.backgroundColor === rgb); }, [bid, rgb]);
  /* ★켬 갈래(승격 기대 갈음 · 대성 06@dev33 = Type 한 절 · bridge/text.js:126 06 kind 'label-bg-color:0-0'·'label-bg-none:0-0' · 옛 덧 절 «Tag» 거둠): 06 태그 배경 = Component Type 절(kind) 표준 줄 · 11 말풍선 배경 = Fill 행 rid color-bg(:64 그대로) · 끔 = 옛 ⑥-d 자 그대로 */
  const TX = await page.evaluate(() => window.dstdApply?.FAMILY?.text === true);
  expect(await where(['label-bg-color', 'label-bg-hex', 'label-bg-none'], TX ? '.prop-section[data-sec="kind"] .prop-std' : '#type-section [data-own="kind"]'), `★06 태그 배경 = Component Type ${TX ? '절 표준 줄' : '끝'} · Fill 엔 없음 · id 셋 그대로`).toEqual([['kind', true, false], ['kind', true, false], ['kind', true, false]]);
  await setHex('#label-bg-hex', 'ff0000');
  expect(await painted(lid, 'rgb(255, 0, 0)'), '★06 태그 배경 hex 바꾸면 캔버스 배경 바뀜').toBe(true);
  const bid = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addSpeechBubbleBlock('left'); const b = [...sec.querySelectorAll('.text-block')].pop(); window.selectBlock?.(b.id); window.showTextProperties?.(b); return b.id; });
  await page.waitForSelector('#bubble-bg-color', { state: 'attached' });
  expect(await where(['bubble-bg-color', 'bubble-bg-hex', 'bubble-bg-alpha'], TX ? '.prop-std [data-rid="color-bg"]' : '#txt-bubble-section [data-own="special:Bubble"]'), TX ? '★11 말풍선 배경 = Fill 행 color-bg(켬) · id 셋 그대로' : '★11 말풍선 배경 = Component Bubble 절 끝 · Fill 엔 없음 · id 셋 그대로').toEqual(TX ? [['fill', true, true], ['fill', true, true], ['fill', true, true]] : [['special', true, false], ['special', true, false], ['special', true, false]]);
  await setHex('#bubble-bg-hex', '00ff00');
  expect(await painted(bid, 'rgb(0, 255, 0)'), '★11 말풍선 배경 hex 바꾸면 캔버스 배경 바뀜').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* D15 이름칸 = 읽기 전용 아님(text-gradient G6 옛 길) — 포커스 = 첫 정지점 HEX · 안 치고 나가면 «Linear» · HEX 치면 단색(이름 표식 걷힘) */
test('D15 그라데이션 이름칸 포커스 = HEX · 나가면 이름 · HEX 치면 단색', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addTextBlock('body'); const b = [...sec.querySelectorAll('.text-block')].pop(); window.selectBlock?.(b.id); window.showTextProperties?.(b); });
  await page.waitForSelector('#txt-color', { state: 'attached' });
  await page.evaluate(() => { const i = document.getElementById('txt-color'); const detail = { css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }], commit: true };
    i.dispatchEvent(new CustomEvent('goya-cp:gradient', { bubbles: true, detail })); i.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { bubbles: true, detail })); });
  await page.focus('#txt-color-hex');
  const onFocus = await page.evaluate(() => document.getElementById('txt-color-hex').value);
  await page.evaluate(() => document.activeElement?.blur?.());
  const onBlur = await page.evaluate(() => document.getElementById('txt-color-hex').value);
  expect([onFocus, onBlur], '★포커스 = 첫 정지점 HEX · 나가면 «Linear»').toEqual(['FF0000', 'Linear']);
  await page.fill('#txt-color-hex', '112233'); await page.locator('#txt-color-hex').press('Enter');
  const after = await page.evaluate(() => { const h = document.getElementById('txt-color-hex'); return [h.value, h.dataset.fillKind ?? null]; });
  expect(after, '★HEX 치면 단색 · 이름 표식 걷힘').toEqual(['112233', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F5-1 — 쿠폰(본체 = 표준 · 없음 'transparent' · 스텁 = 부위 색) · 스텝(카드 꼴일 때 카드 배경 = 표준 · 없음 'transparent' · 배지·제목·설명 = 부위 색) · 월계수(일괄 색 = 표준 · − 막힘 = 잎이 안 보임 · «일괄 채움» 프리셋 = 슬롯)
 * D16 쿠폰·스텝 − = 키 transparent · ⌘Z 한 칸 · ＋ = 지난 색 · 월계수 − 막힘(까닭) · 프리셋 select = 슬롯(leaf-fill-preset) 안
 * 양성대조: _patches/fill-f5-1-CTL.patch(쿠폰 어댑터 none 이 bodyCol 을 안 씀) ⇒ D16 coupon 빨강 */
const F51 = {
  coupon: { make: 'window.addCouponBlock()', sel: '.coupon-block', show: 'showCouponProperties', p: 'cpn-fill', hex: 'cpn-body-hex', key: 'bodyCol', none: 'transparent', pre: {}, std: true, render: 'renderCouponBlock' },
  step:   { make: 'window.addStepBlock()', sel: '.step-block', show: 'showStepProperties', p: 'stb-fill', hex: 'stb-card-bg-hex', key: 'stepCardBg', none: 'transparent', pre: { stepStyle: 'card' }, std: true, render: 'renderStepBlock' },
};
for (const [kind, K] of Object.entries(F51)) {
  test(K.std ? `D16 ${kind} — 눈(13540 ①) = 칠 안 보임 · 값 그대로 · ⌘Z 한 칸 · 켬 = 같은 값 · 끔 저장 → 다시 열기 → PNG 칠 0` : `D16 ${kind} — − = ${K.key} transparent · ⌘Z 한 칸 · ＋ = 지난 색 · 옛 id`, async ({ page, context }) => {
    if (K.std) test.setTimeout(180000);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — ⑥ coupon = 표준 Fill
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await page.evaluate(async ([make, sel, show, key, pre, render]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = [...sec.querySelectorAll(sel)].pop(); b.id = b.id || 'f51B'; Object.assign(b.dataset, pre); b.dataset[key] = '#ff0000'; window[render]?.(b); window.selectBlock?.(b.id); window[show](b); window.clearHistory?.(); return b.id; }, [K.make, K.sel, K.show, K.key, K.pre, K.render]);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 씨앗 뒤 다시 그리기(coupon·step · 칠이 svg/CSS 로 «그려져야» stdOff 보임 판정이 섬 · D5 bridge 와 같은 꼴 · 단언 그대로)
    await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
    const s0 = await st2(page, id, K);
    expect([s0.layers, s0.add, s0.hex], '[전제] 칠 있음 · 옛 색 칸 id(HEX) 그대로').toEqual([1, false, 'FF0000']);
    if (K.std) { await stdOff(page, context, id, K, '#ff0000'); expect(errs, errs.join(' | ')).toEqual([]); return; }   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 표준 꼴 = 눈 길(stdOff)
    await page.click(`#${K.p}-remove`); await raf(page);
    const s1 = await st2(page, id, K);
    expect([s1.v, s1.layers, s1.add], '★− = 키 transparent · «칠 없음» · 머리 ＋').toEqual([K.none, 0, true]);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
    await expect.poll(() => page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key]), { message: '★⌘Z 한 칸 = 지우기 전 색' }).toBe('#ff0000');
    await page.keyboard.press('Meta+Shift+z'); await expect.poll(() => page.evaluate(([id, key]) => document.getElementById(id)?.dataset[key] ?? null, [id, K.key])).toBe(K.none);
    await page.evaluate(([id, show]) => { const b = document.getElementById(id); window.selectBlock?.(id); window[show](b); }, [id, K.show]);
    await page.click(`#${K.p}-add`); await raf(page);
    const s3 = await st2(page, id, K);
    expect([s3.v, s3.layers, s3.add], '★＋ = 지난 색 · 겹 줄 돌아옴').toEqual(['#ff0000', 1, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('D16 laurel — 일괄 색 = 표준 줄 · − 막힘(잎이 안 보임) · «일괄 채움» 프리셋 = 슬롯', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addLaurelBlock(); const b = [...sec.querySelectorAll('.laurel-block')].pop(); window.selectBlock?.(b.id); window.showLaurelProperties(b); });
  await page.waitForSelector('#lrl-all-leaf-color', { state: 'attached' });
  const r = await page.evaluate(() => ({ inLayer: !!document.querySelector('.ui-fill-layer #lrl-all-leaf-hex'), rm: document.getElementById('lrl-fill-remove')?.getAttribute('aria-disabled'), why: document.getElementById('lrl-fill-remove')?.title,
    preset: !!document.querySelector('.ui-fill-slot[data-slot-kind="leaf-fill-preset"] #lrl-all-fill'), shape: window.dstdApply?.FAMILY?.shape === true }));
  /* ★켬 갈래(fillstd-f3 #9 · prop-laurel.js:150 = FAMILY.shape 켬이면 영어 · D17 7c6c3d0b1 꼴) — why 만 깃발 따라 · 켬 글 = 대성 WORDS-ctab-ANSWER-ds.md(f6ca4b58) :397 E3 «앱 글 꼴» 글자째 · 끔 = 옛 한글 그대로 · inLayer·rm·preset 손 0 */
  const { shape, ...got } = r;
  expect(got, `★일괄 색 = 겹 줄 · − 막힘 까닭 · 프리셋 = 슬롯(shape 깃발 ${shape ? '켬' : '끔'})`).toEqual({ inLayer: true, rm: 'true', why: shape ? "Can't remove yet — the leaves would disappear" : '잎이 안 보이게 되는 길이라 지금은 못 지워요', preset: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F5-1b — iconify: 아이콘 색 = 표준 줄(− 막힘 = 아이콘이 안 보임) · «채움/선»(Material Symbols) = 슬롯(ms-fill) · 이미지 아이콘 = 옛 까닭 줄(막힘)
 * D17 아이콘 색 = 겹 줄 · 옛 id icn-color-* · − 막힘 까닭 · «채움/선» 무리가 있으면 슬롯 안 */
test('D17 iconify — 아이콘 색 = 표준 줄 · − 막힘 · 채움/선 = 슬롯', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addIconifyBlock(); const b = [...sec.querySelectorAll('.icon-block')].pop(); window.selectBlock?.(b.id); window.showIconifyProperties(b); });
  await page.waitForSelector('#icn-color-color', { state: 'attached' });
  const r = await page.evaluate(() => { const g = document.getElementById('icn-ms-fill-group');
    return { inLayer: ['icn-color-color', 'icn-color-hex', 'icn-color-alpha'].every((i) => !!document.querySelector('.ui-fill-layer #' + i)), rm: document.getElementById('icn-fill-remove')?.getAttribute('aria-disabled'), why: document.getElementById('icn-fill-remove')?.title,
      msOk: !g || !!g.closest('.ui-fill-slot[data-slot-kind="ms-fill"]'), asset: window.dstdApply?.FAMILY?.asset === true }; });
  /* ★기대 바뀜(en2 관문 D17 · 탑 261231 · 앱 en2 prop-iconify.js:111 = FAMILY.asset 켬이면 영어) — why 만 깃발 따라 · 켬 글 = 대성 WORDS-ctab-ANSWER-ds.md(c136c945) :397 E3 글자째 · 끔 = 옛 한글 그대로 · inLayer·rm·msOk 손 0 */
  const { asset, ...got } = r;
  expect(got, `★아이콘 색 = 겹 줄 · − 막힘 까닭 · 채움/선 = 슬롯(asset 깃발 ${asset ? '켬' : '끔'})`).toEqual({ inLayer: true, rm: 'true', why: asset ? "Can't remove yet — the icon would disappear" : '아이콘이 안 보이게 되는 길이라 지금은 못 지워요', msOk: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F5-2a — 그리드 블럭 배경: 켬/끔 정본 = 옛 토글(지디 (가) · Stroke 그리드와 같게 · 키 무변) · 배경색 = 표준 줄(옛 id grd-bbg-*) · − 막힘(까닭 = 토글로 끄기)
 * D18 토글 켬 → 블럭 배경 절 안 표준 겹 줄 · 옛 id 셋 · − 막힘 까닭 · 머리 ＋ 없음(토글이 정본)
 * 양성대조: _patches/fill-f5-2a-CTL.patch(옛 판 prop-grid.js) ⇒ D18 빨강 */
test('D18 그리드 블럭 배경 — 머리 ＋/− 정본 · 배경색 = 표준 줄 · − 산다', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addGridBlock(); const g = [...sec.querySelectorAll('.grid-block')].pop(); window.selectBlock?.(g.id); window.showGridProperties?.(g); });
  /* ★기대 바뀜(rpqa A5 · 지디 261128 g3#4): 켬/끔 정본 = 옛 «켜기» 체크 → Fill 머리 ＋/−(다른 블럭 Fill 과 같음 · 키 blockBgOn 그대로) · ＋ 를 누른다(사용자 길) · − 산다 */
  await page.waitForSelector('#grd-bbg-fill-add', { state: 'attached' });
  const tg = page.locator('#grd-bbg-fill-add'); await tg.scrollIntoViewIfNeeded(); await tg.click();
  await page.waitForSelector('#grd-bbg-color', { state: 'attached' });
  const r = await page.evaluate(() => { const s = document.getElementById('grd-bbg-section');
    /* ★켬 갈래(fillstd-f3 #10 · bridge/chart.js:36 'color-bg:0-0' grd-bbg-hex): 배경색 = Fill 표준 행 rid color-bg(.ui-fill-layer 밖) · 끔 = 옛 자 그대로
       ★승격 기대 갈음 ②(지디 261231 · promoexp10 f81205cd): 블럭 바탕 줄 rid color-bg → grd-bbg-color(bridge/chart.js:34 'grd-bbg-color:0-0' · sections.js:13149) */
    const F = document.querySelector('#panel-right .prop-section[data-sec="fill"] .prop-std');
    return { inLayer: ['grd-bbg-color', 'grd-bbg-hex', 'grd-bbg-alpha'].every((i) => !!(F ? F.querySelector('[data-rid="grd-bbg-color"] #' + i) : s.querySelector('.ui-fill-layer #' + i))), rm: document.getElementById('grd-bbg-fill-remove')?.getAttribute('aria-disabled'),
      why: document.getElementById('grd-bbg-fill-remove')?.title, add: !!document.getElementById('grd-bbg-fill-add'), toggle: !!document.getElementById('grd-bbg-toggle')?.checked }; });
  expect(r, '★표준 줄 · 옛 id · − 산다 · 머리 ＋ 없음(켜짐) · 옛 체크 0').toEqual({ inLayer: true, rm: null, why: 'Remove fill', add: false, toggle: false });   /* ★기대 바뀜(S1 덧 K2 · 샤샤·지디 261212): Fill − aria·title «칠 지우기» → «Remove fill» */
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F5-2b — 스티커: 아이콘·형광펜·선 형광펜 색 = 표준 줄(− 막힘 · 사실) · 원/버스트 바탕 = 표준 줄(− 막힘 «바탕이 곧 모양») · 글 스티커 = 배경 표준 줄(− = 'transparent' · 옛 «알파 0» 값) + 글자색 = 부위 색
 * D19 글 스티커 − = bgColor transparent · ⌘Z 한 칸 · ＋ = 지난 색 · 다른 넷 = 막힘 까닭
 * 양성대조: _patches/fill-f5-2b-CTL.patch(글 스티커 − 가 bgColor 안 씀) ⇒ D19 text 빨강 */
test('D19 글 스티커 배경 − / ⌘Z / ＋ · 아이콘·형광펜·원 = − 막힘', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const mk = (shape, seed) => page.evaluate(async ([shape, seed]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addStickerBlock({ shape }); const b = [...document.querySelectorAll('.sticker-block')].pop(); if (seed) b.dataset.bgColor = seed; window.renderStickerBlock?.(b); window.selectBlock?.(b.id); window.showStickerProperties(b); window.clearHistory?.(); return b.id; }, [shape, seed]);
  const why = {};
  const STK_EN = { icon: "Can't remove yet — the icon would disappear", highlight: "Can't remove yet — the highlight would disappear", highlightB: "Can't remove yet — the highlight would disappear", circle: "The fill is the sticker's shape — it can't be removed yet" };   // 원 = 모양 갈래(countShape 기본 = shape · isCountNone 아님 · prop-sticker.js:163)
  for (const [shape, p] of [['icon', 'stk-icon-fill'], ['highlight', 'stk-hl-fill'], ['highlightB', 'stk-hlb-fill'], ['circle', 'stk-bg-fill']]) {
    await mk(shape);
    /* ★켬 갈래(en-kr4 9b1ef64b6 · 지디 261231): sticker 깃발 켬 = 막힌 − 까닭 영어 — 기대 = 대성 WORDS-ctab-ANSWER-ds.md(31595655) :474 61 · :475 64 · :476 63 · :477 59·73 글자째 · 끔 = 옛 한글 끝말 자 그대로 */
    why[shape] = await page.evaluate(([p, en]) => { const r = document.getElementById(p + '-remove'); return r ? [r.getAttribute('aria-disabled'), window.dstdApply?.FAMILY?.sticker ? r.title === en : /지금은 못 지워요$/.test(r.title)] : null; }, [p, STK_EN[shape]]);
  }
  expect(why, '★아이콘·형광펜·선 형광펜·원 = − 막힘 + 사실 까닭').toEqual({ icon: ['true', true], highlight: ['true', true], highlightB: ['true', true], circle: ['true', true] });
  const id = await mk('text', '#ff0000');
  const K = { p: 'stk-t-fill', hex: 'stk-t-bg-hex', key: 'bgColor' };
  const s0 = await st2(page, id, K);
  expect([s0.layers, s0.add, s0.hex], '[전제] 글 스티커 배경 = 칠 있음 · 옛 id').toEqual([1, false, 'FF0000']);
  const STD = await page.evaluate(() => !!document.querySelector('#panel-right .prop-section[data-sec="fill"] .prop-std'));
  /* ★켬 지우기 길 갈음(지디 261231 · f8 가름 · 대성 산 화면 잼): 켬 − 는 보관함 안(사람 손 못 닿음) · 사건 click 뒤 ⌘Z = 머리·dry14 둘 다 안 됨 = 시험 길 탓 → 켬 = 사람 길 투명도 칸 0 · Enter
     (input = onApply · change = onCommit 이력 · color-picker.js wireColorField · prop-sticker.js:649-657 알파 0 = 'transparent') · 끔 = 진짜 클릭 − 그대로 */
  if (STD) { await page.fill('#stk-t-bg-alpha', '0'); await page.press('#stk-t-bg-alpha', 'Enter'); } else await rmClick(page, '#stk-t-fill-remove');
  await raf(page);
  const s1 = await st2(page, id, K);
  /* ★승격 기대 갈음 ②(지디 261231): 켬(표준 줄) = 색 줄 늘 섬 · 머리 ＋ 없음 · 칸 = 지운 색 0%(prop-sticker.js:383 on: dstd · hex fillLast(:662) 없으면 #ffffff · alpha 0 · :489 머리 ＋ 없음) · 끔 = 옛 자 그대로 */
  if (STD) expect([s1.v, s1.layers, s1.add, s1.hex, await page.evaluate(() => document.getElementById('stk-t-bg-alpha')?.value ?? null)], '★켬 − = bgColor transparent · 색 줄 늘 섬 · ＋ 없음 · 지운 색 0%').toEqual(['transparent', 1, false, 'FF0000', '0']);   /* ★내 기대 흠 고침(promoexp13 B · 결과 본 뒤 고침): 칸 hex = fillLast.get(id, '#ffffff')(prop-sticker.js:383 dstd 갈래) · − 가 지우기 전 색을 넣어 둠(:662 fillLast.set · _fill-section.js:25) → 지운 색 FF0000 · 0% · FFFFFF 는 지난 색 없을 때 기본값뿐 */
  else expect([s1.v, s1.layers, s1.add], '★− = bgColor transparent · «칠 없음» · 머리 ＋').toEqual(['transparent', 0, true]);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.bgColor ?? null, id), { message: '★⌘Z 한 칸 = 지우기 전 색' }).toBe('#ff0000');
  if (STD) { await page.evaluate((id) => { const b = document.getElementById(id); window.selectBlock?.(id); window.showStickerProperties(b); }, id);   // ★켬 ⌘Z 뒤 칸 = FF0000 · 100(f8 가름)
    expect(await page.evaluate(() => [document.getElementById('stk-t-bg-hex')?.value ?? null, document.getElementById('stk-t-bg-alpha')?.value ?? null]), '★켬 ⌘Z = FF0000 · 100 돌아옴').toEqual(['FF0000', '100']); }
  await page.keyboard.press('Meta+Shift+z'); await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.bgColor ?? null, id)).toBe('transparent');
  await page.evaluate((id) => { const b = document.getElementById(id); window.selectBlock?.(id); window.showStickerProperties(b); }, id);
  if (!STD) { await page.click('#stk-t-fill-add'); await raf(page);   // ★켬 = ＋ 없음(prop-sticker.js:489) → 끔만
    expect((await st2(page, id, K)).v, '★＋ = 지난 색').toBe('#ff0000'); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F5-2c — 심플카드: 글 영역 배경(일괄) = 표준 줄(옛 «투명» 단추 = −/＋ · 같은 몸 setTextBgNone = 밝은 글자 자동 어둡게 그대로) · 어둠 그라데이션 = 슬롯(card-overlay) · 라벨 배경·제목·설명·아이콘 = 부위 색
 * D20 − = textBg transparent + 흰 제목 자동 어둡게(옛 몸) · ⌘Z 한 칸 · ＋ = 지난 색 · 슬롯 card-overlay 안 cvb-grad-op-row
 * 양성대조: _patches/fill-f5-2c-CTL.patch(− 어댑터가 몸을 안 부름) ⇒ D20 빨강 */
test('D20a 심플카드 글 영역 배경 눈(13540 ①) + D20·D20-guard 지디 ⓐ · ⌘Z · 옛 id · 어둠 그라데이션 슬롯', async ({ page, context }) => {
  test.setTimeout(180000);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — ⑥ 심플카드 글 영역 배경 = 표준 Fill(− 안 보임 · 눈 길 = stdOff)
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addCanvasBlock({ cardMode: 'simple' }); const b = [...sec.querySelectorAll('.canvas-block')].pop(); b.dataset.textBg = '#ff0000'; b.dataset.titleColor = '#ffffff'; window.renderCanvas?.(b); window.selectBlock?.(b.id); window.showSimpleCardProperties(b); window.clearHistory?.(); return b.id; });
  await page.waitForSelector('#cvb-textbg-hex', { state: 'attached' });
  const pre = await page.evaluate(() => ({ slot: !!document.querySelector('.ui-fill-slot[data-slot-kind="card-overlay"] #cvb-grad-op-row'), layer: !!document.querySelector('.ui-fill-layer #cvb-textbg-hex'), hex: document.getElementById('cvb-textbg-hex')?.value }));
  expect(pre, '[전제] 겹 줄 · 옛 id · 어둠 그라데이션 = 슬롯').toEqual({ slot: true, layer: true, hex: 'FF0000' });
  await stdOff(page, context, id, { p: 'cvb-textbg-fill', key: 'textBg', show: 'showSimpleCardProperties' }, '#ff0000');   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 옛 «− → transparent · 제목 자동 어둡게 · ＋ → 지난 색» 몸은 옛 기대(비 ⑥ 없음) — 표준 꼴은 눈(값 그대로 · ⌘Z 한 칸 · 저장 왕복 · PNG 칠 0)
  await d20Steps(page, errs);   // D20 · D20-guard(지디 ⓐ) — 같은 앱 부트
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* D20 지디 ⓐ(원 뜻) — 심플카드: 표준 Fill 눈(− 는 숨음) = 글 영역 투명 + 밝은 제목 자동 어둡게 · 눈 다시 = 앞 색 · 제목 색 되돌림 · ⌘Z 한 칸씩 · 저장 → 다시 열기 유지
 * 앱 = 808095933(prop-simple-card hide 어댑터 darkenLightText·restoreText) · 양성대조 = a988fe110(그 길 없음) ⇒ 이 시험 빨강 */
const d20Card = (page) => page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addCanvasBlock({ cardMode: 'simple' }); const b = [...sec.querySelectorAll('.canvas-block')].pop(); b.dataset.textBg = '#ff0000'; b.dataset.titleColor = '#ffffff'; window.renderCanvas?.(b); window.selectBlock?.(b.id); window.showSimpleCardProperties(b); window.clearHistory?.(); return b.id; });
async function d20Steps(page, errs) {   // 같은 부트에서 D20a 뒤에 돈다(bootApp 걸쇠 ≤33) — D20 · D20-guard 단언 그대로
  const id = await d20Card(page);
  await page.waitForSelector('#cvb-textbg-fill-eye', { state: 'attached' });
  const k = () => page.evaluate(async (id) => { await Promise.all(document.getAnimations().map((an) => an.finished.catch(() => {}))); const b = document.getElementById(id);
    const t = b.querySelector('.cvb-card-title'); return { red: [b, ...b.querySelectorAll('*')].some((e) => /rgb\(255, 0, 0\)/.test(getComputedStyle(e).backgroundColor) || /rgb\(255, 0, 0\)/.test(getComputedStyle(e).backgroundImage)),
      title: t ? getComputedStyle(t).color : null, key: b.dataset.titleColor ?? null, hid: b.getAttribute('data-fill-hidden'), len: window.getHistoryTip().len, pos: window.getHistoryTip().pos }; }, id);
  const reopenPanel = () => page.evaluate((id) => { window.deselectAll(); const b = document.getElementById(id); window.selectBlock(id); window.showSimpleCardProperties(b); }, id);
  const s0 = await k();
  expect([s0.red, s0.title, s0.hid], '[전제] 켬 = 빨강 칠 보임 · 흰 제목').toEqual([true, 'rgb(255, 255, 255)', null]);
  await page.click('#cvb-textbg-fill-eye');
  await expect.poll(async () => { const s = await k(); return [s.red, s.hid, s.title, s.key]; }, { message: '★눈 = 칠 투명(computed) · 제목 자동 어두움 #222' }).toEqual([false, '1', 'rgb(34, 34, 34)', '#222222']);
  const s1 = await k();
  expect(s1.pos, '★눈 한 번 = 이력 +1').toBe(s0.pos + 1);
  await reopenPanel(); await page.click('#cvb-textbg-fill-eye');
  await expect.poll(async () => { const s = await k(); return [s.red, s.hid, s.title, s.key]; }, { message: '★눈 다시 = 앞 색(빨강 그대로) · 제목 흰색 되돌림' }).toEqual([true, null, 'rgb(255, 255, 255)', '#ffffff']);
  expect((await k()).pos, '★눈 두 번째 = 이력 +1 더').toBe(s0.pos + 2);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const s = await k(); return [s.red, s.title, s.pos]; }, { message: '★⌘Z 한 칸 = 숨김 + 어두운 제목 상태' }).toEqual([false, 'rgb(34, 34, 34)', s0.pos + 1]);
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const s = await k(); return [s.red, s.title, s.pos]; }, { message: '★⌘Z 또 한 칸 = 처음(빨강 · 흰 제목)' }).toEqual([true, 'rgb(255, 255, 255)', s0.pos]);
  await page.keyboard.press('Meta+Shift+z'); await reopenPanel(); await page.waitForSelector('#cvb-textbg-fill-eye', { state: 'attached' });
  await expect.poll(async () => (await k()).title, { message: '다시 하기 = 숨김 상태' }).toBe('rgb(34, 34, 34)');
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await expect.poll(async () => { const s = await k(); return [s.red, s.hid, s.title]; }, { message: '★저장 → 다시 열기 = 투명 · 어두운 제목 유지' }).toEqual([false, '1', 'rgb(34, 34, 34)']);
  /* D20-guard(같은 부트) — ⑥ 다른 블럭(인포카드): 표준 눈 = 칠 숨김만 · 제목·글자 색 키 손 0 */
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); await window.addInfoCardBlock(); window.__b = sec.querySelector('.infocard-block'); window.selectBlock(window.__b.id); document.activeElement?.blur?.();
    window.__b.dataset.bg = '#ff0000'; window.showInfoCardProperties(window.__b); });
  await page.waitForSelector('#ifc-fill-eye', { state: 'attached' });
  const colors = () => page.evaluate(() => JSON.stringify(Object.entries(window.__b.dataset).filter(([n]) => /color|bg$/i.test(n) && n !== 'bg').sort()));
  const before = await colors();
  await page.click('#ifc-fill-eye');
  await expect.poll(() => page.evaluate(() => window.__b.getAttribute('data-fill-hidden')), { message: '★D20-guard 눈 = 숨김 키 1' }).toBe('1');
  expect(await colors(), '★D20-guard 글자·부위 색 키 그대로').toBe(before);
  expect(await page.evaluate(() => window.__b.dataset.bg), '★D20-guard 칠 값 그대로').toBe('#ff0000');
}

/* F5-3(현빈 «표준 줄 없이 부위 색만» · 구분선 = Special «Line» · Stroke 2-2 이사와 같게)
 * D21 구분선 — Fill 절 없음 · 색 칸(dvd-* 옛 id) = Special «Line» 첫 줄 · 색 바꾸면 lineColor 그대로 씀
 * D22 채팅·인포카드·그래프·비교표 — Fill 절 = 부위 색만(표준 부품 0 · 머리 ＋ 0) · 부위 색 칸 옛 id 그대로
 * 양성대조: 구분선 이사 전 판(e98cb4310)에서 D21 빨강 · D22 초록(넷은 손 0 = 지키는 칸) */
async function bootBlk(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls }) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); await (typeof window[add] === 'function' ? window[add]() : (0, eval)(add));   // 이름 = 넣기 함수 · 아니면 식(패널도 식이 엶 · FR1)
    if (cls) { window.__b = sec.querySelector('.' + cls); window.selectBlock(window.__b.id); } document.activeElement?.blur?.(); }, { add, cls });
  await page.waitForSelector('#panel-right .prop-section', { state: 'attached' });
  return errs;
}
test('D21 구분선 — 색 = Special «Line» 첫 줄 · Fill 절 없음 · 색 쓰기 그대로', async ({ page }) => {
  const errs = await bootBlk(page, 'addDividerBlock', 'divider-block');
  const ui = await page.evaluate(() => { const sp = document.querySelector('#panel-right .prop-section[data-sec="special"]'); const first = sp?.querySelector('.prop-section-body, .prop-section-content')?.firstElementChild || sp?.querySelector('.prop-row, .prop-color-row');
    return { fill: !!document.querySelector('#panel-right .prop-section[data-sec="fill"]'), title: sp?.querySelector('.prop-section-title, .prop-section-header')?.textContent.trim().slice(0, 8) ?? null,
      inLine: ['dvd-color', 'dvd-hex', 'dvd-alpha'].every((i) => sp?.contains(document.getElementById(i))), firstIsColor: !!first?.querySelector('#dvd-hex') }; });
  expect(ui, '★Fill 절 0 · 색 칸 = Line 절 안 첫 줄 · 옛 id').toEqual({ fill: false, title: expect.stringContaining('Line'), inLine: true, firstIsColor: true });
  await rpTab(page, 'component');   // ★기대 바뀜(④ F4 깃발 켬 · 통합 줄 2f8f3f3cc): Line 절(special) = Component 탭
  await page.fill('#dvd-hex', '#ff0000'); await page.press('#dvd-hex', 'Enter');
  await expect.poll(() => page.evaluate(() => window.__b.dataset.lineColor), { message: '★색 쓰기 = 옛 배선 그대로' }).toBe('#ff0000');
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* ★기대 바뀜(미카사 18판 220 · 탑 워커 261127) — 채팅·그래프는 D22 에서 빠져 FR1(표준 칠 줄 · 눈 막힘)로 간다 · 인포카드·비교표 = D22 그대로 */
/* ★기대 바뀜(A11 · 판정서) — 인포카드는 D22 를 떠났다(지디 261129 A11): Fill = 카드 배경 표준 겹(bg 키 · 빈 = 칠 없음 ＋) · 부위 색 셋 = Selection Colors · 아래 D22-ifc 가 잰다 */
test('D22-ifc infocard-block — Fill = 표준 겹(빈 = ＋) · 부위 색 = Selection Colors · 옛 id', async ({ page }) => {
  const errs = await bootBlk(page, 'addInfoCardBlock', 'infocard-block');
  const ui = await page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
    return { fill: !!f, std: !!f?.querySelector('[data-part="fill"]'), add: !!document.getElementById('ifc-fill-add'), part: document.getElementById('ifc-accent-hex')?.closest('.prop-section[data-sec]')?.dataset.sec ?? null }; });
  /* ★켬 갈래(fillstd-f3 #12 · bridge/card.js:38 ifc-accent/text/sub-field → selection = 카탈로그 자리): card 깃발 켬 = 'selection' · 끔 = f6 'special' 그대로 */
  const card = await page.evaluate(() => window.dstdApply?.FAMILY?.card === true);
  expect(ui, `★기대 바뀜(A11 · 판정서 · card 깃발 ${card ? '켬' : '끔'})`).toEqual({ fill: true, std: true, add: true, part: card ? 'selection' : 'special' });   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — f6 켬: 부위 색 셋 = sec(_f6 ? 'special' : 'selection') · 절 이름 «Selection Colors» 그대로 · 키만 special(infocard-a11 과 같은 뜻)
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [add, cls, part] of [['addComparisonBlock', 'comparison-block', 'cmp-c0HdBg-hex']]) {
  test(`D22 ${cls} — Fill = 부위 색만 · 표준 부품 0 · ＋ 0 · 옛 id`, async ({ page }) => {
    const errs = await bootBlk(page, add, cls);
    const ui = await page.evaluate((part) => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
      return { fill: !!f, std: !!f?.querySelector('[data-part="fill"]'), add: !!f?.querySelector('[id$="-fill-add"]') || !!f?.closest('.prop-section')?.querySelector('.prop-section-header [id$="-fill-add"]'), part: !!f?.contains(document.getElementById(part)) }; }, part);
    /* ★기대 바뀜(C7 ④ · 현빈 13121·13123·13320 · comp2) — 비교표 칼럼 색 = Component special «Column Colors»(손짠 Fill 사본 걷음 · comp2 ac7fb0178) → 블럭 패널 Fill 절 0 · 부위 색 칸 옛 id 그대로 special */
    /* ★켬 갈래(fillstd-f3 #13 · prop-comparison.js:224 `_f6 && !FAMILY.card` · bridge/card.js:126 U403 A5 «늘 막힌 칸 안 그림»): card 켬 = 흐린 표준 부품 안 그림(std false) · 끔 = 옛 자 그대로 */
    const card = await page.evaluate(() => window.dstdApply?.FAMILY?.card === true);
    expect(ui, '★f6: Fill 절 = 표준 부품 흐림 통째(dimAllWhy · card 켬 = 안 그림) · ＋ 0 · 부위 색 칸은 Fill 밖(special Column Colors)').toEqual({ fill: true, std: !card, add: false, part: false });   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — prop-comparison sec('fill', cellFill || (_f6 ? fillSectionHTML({ std: true, dimAllWhy }) : ''))
    expect(await page.evaluate((part) => { const e = document.getElementById(part); const s = e?.closest('.prop-section[data-sec]'); return [s?.dataset.sec ?? null, (s?.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent || '').trim()]; }, part), '★부위 색 칸 옛 id = special «Column Colors»').toEqual(['special', 'Column Colors']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* FR1(시트 0.9.13 220 DS-FILL-STD-REST-01 · 탑 워커 fill · 0913-e 위로 옮김 261126) — 남은 여섯 패널 몸 색 = 표준 겹 줄(radial F2-3 꼴 · 부위 색 줄 그대로)
 *   그 몸 색 칸(옛 id)이 Fill 절 안 .ui-fill[data-part=fill] › .ui-fill-layer[data-fill-index="0"] · 부품 하나 · 눈 막힘(− 막힘 블럭 = 태양 꼴 «눈 = − 따라감») · ＋ 0
 *   채팅·인포카드·그래프 = D22(현빈 «부위 색만») 그대로라 여기 없음 · 양성대조 = 바탕 0e3657ad1(여섯 손 0) ⇒ FR1 여섯 빨강 */
const LASTB = (cls) => `[...document.querySelectorAll('#canvas .${cls}')].pop()`;
for (const [name, add, cls, colorId, prefix] of [
  ['annotation', "{ const s = [...document.querySelectorAll('#canvas .section-block')].pop(); const a = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'FR' }); s.appendChild(a); window.showAnnotationProperties(a); }", null, 'annot-label-bg', 'annot-fill'],
  ['label-group', `(window.addLabelGroupBlock(), (() => { const b = ${LASTB('label-group-block')}; window.showLabelGroupProperties(b, b.querySelector('.label-item')); })())`, null, 'lg-item-bg', 'lg-item-fill'],
  ['quote', 'addQuoteBlock', null, 'qt-textcol', 'qt-fill'],
  ['section', "window.showSectionProperties([...document.querySelectorAll('#canvas .section-block')].pop())", null, 'sec-bg', 'sec-fill'],
  ['sticker-arrow', "window.addStickerBlock({ shape: 'arrow' })", null, 'stk-arrow-color', 'stk-arrow-fill'],
  ['vector', 'addVectorBlock', null, 'vb', 'vb-fill'],
  ['chat', 'addChatBlock', 'chat-block', 'chb-bg-left', 'chb-fill'],        // ★기대 바뀜(미카사 18판 220 · 탑 워커 261127) — D22 에서 옮김
  ['graph', 'addGraphBlock', 'graph-block', 'grb-label', 'grb-fillsec'],     // ★기대 바뀜(미카사 18판 220 · 탑 워커 261127) — D22 에서 옮김
]) {
  /* 표준(카탈로그 sections/section-fill@main.json) 이 그렇게 정함 — 절 Fill · 행 rid color(mol-color) · 라벨 색 블럭(판정 2 고쳐 씀) = 행 rid color-bg · 깃발 켬 판(.prop-std) 부품 = 표준 몸 하나 · 끔 판 옛 자 그대로 */
  test(`FR1 ${name} — 몸 색(${colorId}) = 표준 겹 줄 안 · 부품 하나 · 눈 막힘 · ＋ 0`, async ({ page }) => {
    const errs = await bootBlk(page, add, cls);
    await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]', { state: 'attached' });
    /* ★켬 갈래(fillstd-f3 #14·#15 · bridge/text.js:110 qt-textcol · bridge/chart.js:217 grb-label = 행 rid color-text): 인용구·그래프 몸 색 = 글자색 행 · 나머지 여섯 = 옛 color/color-bg 그대로 · 끔 = 옛 자 그대로 */
    /* ★승격 기대 갈음 ②(지디 261231): 섹션·화살 스티커·벡터 = 새 rid color-top(bridge/frame.js:134 sec-bg-color · sticker.js:84 stk-arrow-color-hex · asset.js:88 vb-hex) · 나머지 그대로 */
    const RT = ['quote', 'graph'].includes(name) ? '.prop-std [data-rid="color-text"]' : ['section', 'sticker-arrow', 'vector'].includes(name) ? '.prop-std [data-rid="color-top"]' : '.prop-std [data-rid="color"], .prop-std [data-rid="color-bg"]';
    const o = await page.evaluate(([colorId, prefix, RT]) => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); const hex = document.getElementById(`${colorId}-hex`);
      const S = !!f.querySelector('.prop-std');
      return { parts: f.querySelectorAll(S ? '.prop-std' : '.ui-fill[data-part="fill"]').length, inLayer: !!hex?.closest(S ? RT : '.ui-fill[data-part="fill"] > .ui-fill-layer[data-fill-index="0"]') && f.contains(hex),
        eye: document.getElementById(`${prefix}-eye`)?.getAttribute('aria-disabled') ?? null, add: !!document.getElementById(`${prefix}-add`) }; }, [colorId, prefix, RT]);
    /* ★기대 바뀜(0.9.13 217): 섹션 눈 산다(막힘 속성 0 · 동작 = D26·D27 section 칸) · 나머지 다섯 = 눈 막힘 그대로 */
    /* ★기대 바뀜(0.9.14 157 FILL-EYE-HIDDEN-KEY-4BLOCKS · 탑 queue13): 주석·채팅·그래프 눈도 산다(숨김 키 + 렌더 · rpqa-q157-fill-eye Q1 이 잼) */
    expect(o, '★몸 색 = 겹 줄 · 부품 하나 · 눈 막힘(섹션·주석·채팅·그래프·인용구 = 산다) · ＋ 0').toEqual({ parts: 1, inLayer: true, eye: ['section', 'annotation', 'chat', 'graph', 'quote'].includes(name) ? null : 'true', add: false });   // ★기대 바뀜 현빈 13540 ①(132 ①ⓑ · pos 6b5dc1e31): 인용구 눈 산 단추(옛 막힘 'true')
    if (name === 'quote') {   /* ★현빈 13540 ① — 인용구 눈 = 잠시 숨김: 누름 = 몸 칠 숨김(data-fill-hidden 1) · 다시 = 되돌림 */
      const key = () => page.evaluate(() => [...document.querySelectorAll('#canvas .quote-block')].pop()?.getAttribute('data-fill-hidden') ?? null);
      expect(await key(), '[전제] 처음 숨김 키 없음').toBe(null);
      await page.click('#qt-fill-eye'); await raf(page);   // ★현빈 13540 ①
      await expect.poll(key, { message: '★인용구 눈 = 숨김 키 1(13540 ①)' }).toBe('1');
      await page.click('#qt-fill-eye'); await raf(page);   // ★현빈 13540 ①
      await expect.poll(key, { message: '★인용구 눈 다시 = 키 없음(13540 ①)' }).toBe(null);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* F6-1(현빈 GO 261124 · 지디 (가) 눈 = v1) — 숨김(눈) · 새 키 data-fill-hidden="1" 은 숨길 때만(보이면 키 없음 = 옛 바이트) · 색 값은 안 지움
 * D23 도형 눈 — 누름 = 키 1 · svg fill-opacity 0(면만 · 선은 그대로 · PNG 가 쓰는 SVG 직렬화에도 실리게 인라인) · 색 그대로 · 눈 눌림 · 줄 흐림 · ⌘Z/⇧⌘Z 한 칸 · 다시 누름 = 키 없음 · 숨긴 채 − = 숨김도 걷힘
 * 양성대조: _patches/fill-f6-1-CTL.patch(도형이 눈을 안 켬 = hiddenWhy 기본 «곧 지원») ⇒ D23 빨강 */
test('D23 도형 눈 = 숨김 키 · 면만 투명 · 색 지킴 · ⌘Z · 다시 누름 = 키 없음 · − 가 숨김도 걷음', async ({ page }) => {
  const { errs, id } = await scene(page, '#ff0000');
  const hs = () => page.evaluate((id) => { const b = document.getElementById(id), eye = document.getElementById('shape-fill-eye'), svg = b.querySelector('svg');
    return { key: b.getAttribute('data-fill-hidden'), fo: svg?.style.fillOpacity ?? null, color: b.dataset.shapeColor ?? null, dis: eye?.getAttribute('aria-disabled') ?? null,
      pressed: eye?.getAttribute('aria-pressed') ?? null, dim: (() => {
        /* ★켬 갈래(지디 판 261231 · 탑 덧 · fillstd-f3 #16): 켬 판 눈 = 표준 줄(bridge/shape.js:32 color:end) · 옛 .ui-fill-layer = 보관함 → 주 자 = 사용자에게 보이는 것 = 숨긴 줄 색 칸 computed opacity(칸 → 눈의 표준 줄까지 곱 · < 1 = 흐림 '1') · data-hidden = 아래 덧 줄 · 끔 = 옛 자 그대로 */
        const row = eye?.closest('.prop-std [data-rid]'); if (!row) return document.querySelector('#panel-right .ui-fill-layer')?.getAttribute('data-hidden') ?? null;
        let op = 1; for (let e = document.getElementById('shape-color-hex')?.closest('.prop-color-field'); e; e = e === row ? null : e.parentElement) op *= +getComputedStyle(e).opacity;
        return op < 1 ? '1' : null; })() }; }, id);
  const reopen = () => page.evaluate((id) => { const b = document.getElementById(id); window.selectBlock(id); window.showShapeProperties?.(b); }, id);
  expect(await hs(), '★처음 = 눈 산다 · 키 없음').toEqual({ key: null, fo: '', color: '#ff0000', dis: null, pressed: 'false', dim: null });
  await page.click('#shape-fill-eye'); await raf(page);
  expect(await hs(), '★누름 = 키 1 · 면 투명 · 색 그대로 · 눈 눌림 · 줄 흐림').toEqual({ key: '1', fo: '0', color: '#ff0000', dis: null, pressed: 'true', dim: '1' });
  const rowHid = () => page.evaluate(() => { const r = document.getElementById('shape-fill-eye')?.closest('.prop-std [data-rid]'); return r ? r.getAttribute('data-fill-hidden') : `off:${document.querySelectorAll('#panel-right [data-fill-hidden]').length}`; });
  expect(await rowHid(), '[덧] 켬 = 눈의 표준 줄 data-fill-hidden 1(끔 = 그 표식 0 · off:0)').toBe(await page.evaluate(() => document.querySelector('#panel-right .prop-std') ? '1' : 'off:0'));   // ★켬 갈래 보조(지디 판 · 탑 덧 · 270101 f8 권 = 태양 be5748731 표식 data-fill-hidden) — 주 단언 = 위 dim(computed opacity)
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); await reopen();
  expect((await hs()).key, '★⌘Z 한 칸 = 보임').toBe(null);
  await page.keyboard.press('Meta+Shift+z'); await raf(page); await reopen();
  expect(await hs(), '★⇧⌘Z = 다시 숨김(DOM 복원 · 패널도 눌림)').toEqual({ key: '1', fo: '0', color: '#ff0000', dis: null, pressed: 'true', dim: '1' });
  await page.click('#shape-fill-eye'); await raf(page);
  expect(await hs(), '★다시 누름 = 키 «없음»(빈 값 아님) · 면 돌아옴').toEqual({ key: null, fo: '', color: '#ff0000', dis: null, pressed: 'false', dim: null });
  await page.click('#shape-fill-eye'); await raf(page);
  await expect(page.locator('#shape-fill-remove'), '★표준 꼴 = − 안 보임(13540 ① · css:1528)').toBeHidden();   // ★기대 바뀜 현빈 13540 ①
  await page.locator('#shape-fill-remove').dispatchEvent('click'); await raf(page);   // ★13540 ① − 숨김 · 배선(id·동작 남김) 잼 — 옛 page.click(보이는 −)
  await page.click('#shape-fill-add'); await raf(page);
  const s = await hs();
  expect([s.key, s.fo, s.color], '★숨긴 채 − → ＋ = 숨김 안 남음 · 지난 색').toEqual([null, '', '#ff0000']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* D23c(지디 270101 C1 고침 짝 · 태양 be5748731 · s0pos) — 켬 판 눈 누름 = 눈이 든 표준 줄(맨 안쪽 [data-rid])에 data-fill-hidden="1" · 색 칸 computed opacity = --ui-disabled-opacity(css :has 0 · JS 표식)
 *   22 사각 · 35 스텝(카드 꼴 · 칠 줄 = stb-card-bg-row) — 누름→흐림 · ⌘Z→풀림 · ⇧⌘Z→흐림 · 다시 열기→흐림 · 풂→풀림 · ★22 숨긴 채 다시 그린 뒤 풂 = 색 칸 안 흐림(겹 표식 남던 흠)
 *   끔 = 패널에 표식 0 · A(82e34aac1) 빨(표식 없음 · 22 겹 흐림 남음) / B(be5748731) 초 기대 */
const U3 = require('./_u403-S3.js');
const D23C = [{ n: '22', eye: 'shape-fill-eye', hex: 'shape-color-hex' }, { n: '35', eye: 'stb-fill-eye', hex: 'stb-card-bg-hex', card: true }];
for (const K of D23C) for (const on of [true, false]) test(`D23c ${K.n} ${on ? '켬' : '끔'} — 눈 = ${on ? '표준 줄 표식 data-fill-hidden·흐림 · ⌘Z·⇧⌘Z·다시 열기·풂' : '패널 표식 0'}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await U3.boot(page); await U3.openBlock(page, K.n);
  const bid = await page.evaluate(() => { const t = window.__u3T || document.querySelector('#canvas .selected[id]'); return t?.id || ''; });
  expect(bid, '[전제] 블럭 id').not.toBe('');
  if (!on) await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
  const reopen = async () => { await page.evaluate((id) => { window.deselectAll?.(); window.selectBlock(id); }, bid); await raf(page); await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await raf(page); };
  await reopen();
  if (K.card) { await page.evaluate(() => { const e = document.getElementById('stb-style'); e.value = 'card'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await raf(page); await reopen(); }   // 35 칠 줄 = 카드 꼴에서만 보임(prop-step.js:176) · 앱 고르개 길(:219-224 pushHistory) = ⌘Z 가 눈만 되돌림
  const st = () => page.evaluate(([eyeId, hexId]) => { const eye = document.getElementById(eyeId), row = eye?.closest('.prop-std [data-rid]') || null, hex = document.getElementById(hexId);
    let op = 1, inRow = false; for (let e = hex; e; e = e === row ? null : e.parentElement) { op *= +getComputedStyle(e).opacity; if (e === row) inRow = true; }
    const v = +getComputedStyle(document.documentElement).getPropertyValue('--ui-disabled-opacity').trim();
    return { std: !!row, inRow, mark: row ? row.getAttribute('data-fill-hidden') : null, op: Math.round(op * 1000) / 1000, v, pressed: eye?.getAttribute('aria-pressed') ?? null,
      panelMarks: document.querySelectorAll('#panel-right [data-fill-hidden]').length }; }, [K.eye, K.hex]);
  const dim = (s) => [s.mark, s.pressed, Math.abs(s.op - s.v) < 0.01], clear = (s) => [s.mark, s.pressed, s.op];
  const s0 = await st();
  if (!on) { expect(s0.std, '[전제] 끔 = 표준 줄 없음').toBe(false);
    await page.click(`#${K.eye}`); await raf(page); const s1 = await st();
    expect([s1.pressed, s1.panelMarks], `★끔 눈 누름 = 패널 표식 0 ${JSON.stringify(s1)}`).toEqual(['true', 0]);
    expect(errs, errs.join(' | ')).toEqual([]); return; }
  expect([s0.std, s0.inRow, s0.v > 0 && s0.v < 1], `[전제] 켬 = 눈·색 칸 같은 표준 줄 · 흐림 var 있음 ${JSON.stringify(s0)}`).toEqual([true, true, true]);
  expect(clear(s0), `★처음 = 표식 없음 · 안 흐림 ${JSON.stringify(s0)}`).toEqual([null, 'false', 1]);
  await page.click(`#${K.eye}`); await raf(page); let s = await st();
  expect(dim(s), `★누름 = 표식 1 · 흐림(투명도 var) ${JSON.stringify(s)}`).toEqual(['1', 'true', true]);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); await reopen(); s = await st();
  expect(clear(s), `★⌘Z = 풀림 ${JSON.stringify(s)}`).toEqual([null, 'false', 1]);
  await page.keyboard.press('Meta+Shift+z'); await raf(page); await reopen(); s = await st();
  expect(dim(s), `★⇧⌘Z = 흐림 ${JSON.stringify(s)}`).toEqual(['1', 'true', true]);
  await reopen(); s = await st();
  expect(dim(s), `★다시 열기 = 흐림 ${JSON.stringify(s)}`).toEqual(['1', 'true', true]);
  await page.click(`#${K.eye}`); await raf(page); s = await st();
  if (K.n === '22') expect(s.op, `★22 숨긴 채 다시 그린 뒤 풂 = 색 칸 안 흐림(겹 표식 남음 0 · 태양 덧) ${JSON.stringify(s)}`).toBe(1);
  expect(clear(s), `★풂 = 풀림 ${JSON.stringify(s)}`).toEqual([null, 'false', 1]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* D24 파일 왕복(지디 261124) — serializeProject → 캔버스 비움 → applyProjectData(big-block-dragout 의 reopen 꼴)
 *   ① 숨긴 도형 = 다시 열어도 data-fill-hidden="1" · 면 fill-opacity 0 · 색 키 그대로 · 패널 눈 눌림
 *   ② [음성] 옛 저장본(키 없음 · 안 숨긴 도형) = 다시 열어도 키·fill-opacity 없음 · 색 그대로 · 저장 문자열에 두 낱말 0
 * 양성대조: _patches/fill-f6-1-save-CTL.patch(serializeCleanRoot 가 data-fill-hidden 을 뺌) ⇒ ① 빨강 */
const reopenFile = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
const fileSt = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); if (!b) return null; window.selectBlock(id); window.showShapeProperties?.(b);
  return { key: b.getAttribute('data-fill-hidden'), fo: b.querySelector('svg')?.style.fillOpacity ?? null, color: b.dataset.shapeColor ?? null, pressed: document.getElementById('shape-fill-eye')?.getAttribute('aria-pressed') ?? null }; }, id);
test('D24 파일 왕복 — 숨김 유지 · 색 그대로 · [음성] 키 없는 옛 저장본 무변', async ({ page }) => {
  const { errs, id } = await scene(page, '#ff0000');
  await reopenFile(page); await raf(page);
  const old = await fileSt(page, id);
  const oldTxt = await page.evaluate(() => window.serializeProject());
  expect(old, '★[음성] 키 없는 저장본 = 다시 열어도 키·면 투명 없음 · 색 그대로').toEqual({ key: null, fo: '', color: '#ff0000', pressed: 'false' });
  expect([/data-fill-hidden/.test(oldTxt), /fill-opacity/.test(oldTxt)], '★안 숨기면 저장 문자열에 숨김 흔적 0(옛 바이트)').toEqual([false, false]);
  await page.click('#shape-fill-eye'); await raf(page);
  await reopenFile(page); await raf(page);
  expect(await fileSt(page, id), '★숨긴 채 저장 → 다시 열기 = 키 1 · 면 투명 · 색 그대로 · 눈 눌림').toEqual({ key: '1', fo: '0', color: '#ff0000', pressed: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F6-2 렌더러 9(지디 261124 «증상 그 자체를 고정») — 패널에서 끈 칠이 «다른 값 하나 바꾼 rerender» 뒤 되살아나지 않는다
 * D25 블럭마다 1칸: 유일 색(#12ab34)으로 칠 → [전제] 그 색이 그림에 있다 → 눈 → 없다 · 키 1 → radius 바꿔 렌더러 다시 부름 → 여전히 없다 · 색 키 그대로
 *   «그림에 있다» = 블럭 하위 인라인/SVG 속성 문자열(data-* 저장 키 뺌) + 계산된 background·fill·stop-color 어디에든 그 색
 * 양성대조: _patches/fill-f6-2-CTL-<블럭>.patch(그 렌더러 한 줄만 뺌) ⇒ 그 블럭 칸만 빨강 */
const F62 = [
  ['canvas', "window.addCanvasBlock()", '.canvas-block', 'showCanvasProperties', 'renderCanvas', 'bg', 'cvb-fill', { cardMode: 'layers', layers: JSON.stringify([{ type: 'text', content: 'T', color: '#000000', fontSize: 16 }]) }],   // 심플 모드는 심플카드 패널(글 배경 = 패널 직접칠 5 쪽)
  ['modal', "window.addModalBlock()", '.modal-block', 'showModalProperties', 'renderModalBlock', 'bg', 'mdl-fill', {}],
  ['innercard', "window.addInnerCardBlock()", '.innercard-block', 'showInnerCardProperties', 'renderInnerCardBlock', 'bg', 'icd-fill', {}],
  ['banner02', "window.addBanner02Block()", '.banner02-block', 'showBanner02Properties', 'renderBanner02', 'bg', 'bn2-fill', {}],
  ['step', "window.addStepBlock()", '.step-block', 'showStepProperties', 'renderStepBlock', 'stepCardBg', 'stb-fill', { stepStyle: 'card' }],
  ['sticker-text', "window.addStickerBlock({ shape: 'text' })", '.sticker-block', 'showStickerProperties', 'renderStickerBlock', 'bgColor', 'stk-t-fill', {}],
  ['radial', "window.addRadialBlock()", '.radial-block', 'showRadialProperties', 'renderRadialBlock', 'bg', 'rdl-fill', {}],
  ['coupon', "window.addCouponBlock()", '.coupon-block', 'showCouponProperties', 'renderCouponBlock', 'bodyCol', 'cpn-fill', {}],
  ['zoom', "window.addZoomBlock()", '.zoom-block', 'showZoomProperties', 'renderZoomBlock', 'fill', 'zm-fillstd', {}],
];
for (const [name, make, sel, show, render, key, px, prep] of F62) {
  test(`D25 ${name} — 숨김 → 다른 값 rerender → 여전히 숨김 · 색 키 그대로`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await page.evaluate(async ([make, sel, show, render, key, prep]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = sec.querySelector(sel);
      Object.assign(b.dataset, prep, { [key]: '#12ab34' }); window[render](b); window.selectBlock(b.id); window[show](b); return b.id; }, [make, sel, show, render, key, prep]);
    const has = () => page.evaluate((id) => { const b = document.getElementById(id), all = [b, ...b.querySelectorAll('*')];
      const cl = b.cloneNode(true); [cl, ...cl.querySelectorAll('*')].forEach((e) => [...e.attributes].forEach((at) => { if (at.name.startsWith('data-')) e.removeAttribute(at.name); }));   // 저장 키(data-*)는 «그림»이 아니다
      if (/12ab34|rgb\(18, ?171, ?52\)/i.test(cl.outerHTML)) return true;
      return all.some((e) => { const cs = getComputedStyle(e); return [cs.backgroundColor, cs.backgroundImage, cs.fill, cs.stopColor].some((v) => /rgb\(18, 171, 52\)/.test(v || '')); }); }, id);
    const k = () => page.evaluate(([id, key]) => { const b = document.getElementById(id); return [b.getAttribute('data-fill-hidden'), b.dataset[key]]; }, [id, key]);
    expect(await has(), '[전제] 유일 색이 그림에 있다(없으면 «숨김»이 공짜로 참)').toBe(true);
    await page.click(`#${px}-eye`); await raf(page);
    expect([await has(), ...(await k())], '★눈 = 그림에서 그 색 0 · 키 1 · 색 키 그대로').toEqual([false, '1', '#12ab34']);
    await page.evaluate(([id, render]) => { const b = document.getElementById(id); b.dataset.radius = '9'; window[render](b); }, [id, render]); await raf(page);
    expect([await has(), ...(await k())], '★다른 값 바꿔 rerender 뒤에도 숨김(렌더러가 키를 본다)').toEqual([false, '1', '#12ab34']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* F6-2b 패널 직접칠 5(지디 261124) — 칠 style 을 쓰는 자리가 여럿 ⇒ 그리기 = 프레임·에셋·아이콘원은 css/editor-blocks.css 규칙 한 벌(!important) · 브리지·심플카드 글 배경은 렌더러 한 줄
 * D26 블럭마다: 유일 색 칠 → [전제] «계산된» 그림에 보임 → 눈 → 안 보임·키 1 → ⑴ 선택 풀고 다시 고름 → 유지·눈 눌림 → ⑵ 색을 다른 유일 색으로 다시 씀(그 블럭의 style 쓰는 자리를 다시 탐) → 유지 → ⑶ 저장·다시 열기(D24 꼴) → 유지
 *   ★계산값은 expect.poll 로 잰다 — 에셋은 배경 transition 이 있어 한 번 읽으면 칠하는 도중(투명)을 읽는다(첫 판 [전제] 빨강의 까닭)
 *   «보임» = 계산된 background-color/-image 에 그 색 · 또는 SVG 계산 fill 에 그 색이고 계산 fill-opacity ≠ 0 — ★인라인 문자열은 안 본다(숨김은 색·인라인을 «그대로 두는» 꼴이라 문자열엔 늘 있다)
 * 양성대조: _patches/fill-f6-2b-CTL-<블럭>.patch(그 블럭의 CSS 규칙 / 렌더러 한 줄만 뺌) ⇒ 그 블럭 칸만 빨강 */
const F62B = [
  ['frame', 'window.addFrameBlock()', '.frame-block:not([data-text-frame])', 'showFrameProperties', 'ss-fill', 'ss-bg-hex'],
  ['asset', 'window.addAssetBlock()', '.asset-block', 'showAssetProperties', 'asset-fill', 'asset-bg-hex'],
  ['icon-circle', 'window.addIconCircleBlock()', '.icon-circle-block', 'showIconCircleProperties', 'icb-fill', 'icb-bg-hex'],
  ['bridge', 'window.addBridgeBlock()', '.bridge-block', 'showBridgeProperties', 'brg-fill', 'brg-hex'],
  ['simple-card', 'window.addCanvasBlock()', '.canvas-block', 'showCanvasProperties', 'cvb-textbg-fill', 'cvb-textbg-hex'],
  /* 0.9.13 217(미카사 15판 ◑) — 텍스트 = 글자 칠(계산 -webkit-text-fill-color) · 섹션 = 배경(섹션 자체 · sel 이 섹션과 맞으면 그 섹션) · 끝 칸 true = D27 에서 Figma JSON fillHidden 도 잰다 */
  ['text', "(window.addTextBlock('h1'), Object.assign([...document.querySelectorAll('#canvas .text-block .tb-h1')].pop(), { textContent: '가나다 ABC' }))", '.text-block', 'showTextProperties', 'txt-fill', 'txt-color-hex', true],
  ['section', 'null', '.section-block', 'showSectionProperties', 'sec-fill', 'sec-bg-hex', true],
  /* 217 16판 ② — 그리드 블럭 배경(켠 뒤) = .grd-bg 색 칠만 · Figma 렌더러는 그리드 블럭 배경을 안 그린다(그 길 = sometime) ⇒ Figma 칸 없음 */
  ['grid', "(window.addGridBlock(), (() => { const g = [...document.querySelectorAll('#canvas .grid-block')].pop(); window.updateGridBlock(g.id, { blockBg: { on: true } }); })())", '.grid-block', 'showGridProperties', 'grd-bbg-fill', 'grd-bbg-hex'],
];
for (const [name, make, sel, show, px, hex] of F62B) {
  test(`D26 ${name} — 숨김 유지: ⑴ 다시 고름 ⑵ 색 다시 씀 ⑶ 저장·다시 열기`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await page.evaluate(async ([make, sel, show]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = sec.matches(sel) ? sec : [...sec.querySelectorAll(sel)].pop(); window.selectBlock(b.id); window[show](b); return b.id; }, [make, sel, show]);
    const reopenPanel = () => page.evaluate(([id, show]) => { window.deselectAll(); const b = document.getElementById(id); window.selectBlock(id); window[show](b); }, [id, show]);
    const setHex = async (v) => { if (!(await page.$(`#${hex}`)) && (await page.$(`#${px}-add`))) { await page.click(`#${px}-add`); await raf(page); }
      await page.fill(`#${hex}`, v); await page.press(`#${hex}`, 'Enter'); await raf(page); await reopenPanel(); };
    const vis = () => page.evaluate(async (id) => { await Promise.all(document.getAnimations().map((an) => an.finished.catch(() => {})));   // transition 끝난 값만(«안 보임»이 칠하는 도중의 투명으로 공짜로 참이 되지 않게)
      const b = document.getElementById(id); const re = /rgb\(18, 171, 5[23]\)/;
      return [b, ...b.querySelectorAll('*')].some((e) => { const cs = getComputedStyle(e);
        if (re.test(cs.backgroundColor) || re.test(cs.backgroundImage) || re.test(cs.webkitTextFillColor)) return true;   // 217 글자 = 칠하는 색(text-fill)
        return e instanceof SVGElement && re.test(cs.fill) && parseFloat(cs.fillOpacity) !== 0; }); }, id);
    const k = () => page.evaluate(([id, px]) => [document.getElementById(id)?.getAttribute('data-fill-hidden') ?? null, document.getElementById(`${px}-eye`)?.getAttribute('aria-pressed') ?? null], [id, px]);
    await setHex('#12ab34');
    await expect.poll(vis, { message: '[전제] 유일 색이 계산된 그림에 보인다(배경 transition 이 있는 블럭 = 다 칠할 때까지 기다림)' }).toBe(true);
    /* ★409 ④(9528d8337 · 지디 판정 (ㄱ) · 현빈 12384② · 12383② · fill_v1.11) 옛 길 «칠 줄 끝 눈 #${px}-eye» → 새 길 «머리 토글 #${px}-toggle»(표준 꼴 블럭 = 섹션·에셋·프레임 · 눈 숨김) · 나머지 블럭 = 눈 그대로 */
    const std = !!(await page.$(`#${px}-toggle`));
    const flip = async () => { await page.click(`#${px}-eye`); await raf(page); };   // ★기대 바뀜(현빈 13540 ① · c8b): 표준 꼴도 숨김 = 눈(토글 = 접기만 · pos 790532bb3 눈 보임) · std 갈래(끔→켬→색) 길은 그대로 둠(눈으로도 같은 뜻)
    await flip();
    await expect.poll(async () => [await vis(), ...(await k())], { message: '★눈 = 안 보임 · 키 1 · 눈 눌림' }).toEqual([false, '1', 'true']);
    await reopenPanel(); await raf(page);
    await expect.poll(async () => [await vis(), ...(await k())], { message: '★⑴ 선택 풀고 다시 고름 → 유지 · 눈 눌림' }).toEqual([false, '1', 'true']);
    if (std) {   /* ★기대 바뀜(409 ④ · 현빈 12383② · fill_v1.11 «끔 = 칠 줄 안 보임 · 값 기억» · 지디 판정 ⑴) — 끈 칠은 몸이 숨어 «숨긴 채 색 씀» 길 없음 ⇒ 끔 → 켬 → 값 그대로 + 색 바꿈 → 끔 → (아래 끝 칸) 켬 → 바꾼 값 */
      await flip();
      await expect.poll(async () => [await vis(), ...(await k())], { message: '★⑵ 끔 → 켬 → 값 그대로(보임 · 키 없음 · 눈 안 눌림)' }).toEqual([true, null, 'false']);
      await setHex('#12ab35'); await flip();
    } else await setHex('#12ab35');
    await expect.poll(async () => [await vis(), ...(await k())], { message: '★⑵ 색을 다시 씀(그 블럭의 style 쓰는 자리) → 유지' }).toEqual([false, '1', 'true']);
    await reopenFile(page); await raf(page); await reopenPanel(); await raf(page);
    await expect.poll(async () => [await vis(), ...(await k())], { message: '★⑶ 저장·다시 열기 → 유지 · 눈 눌림' }).toEqual([false, '1', 'true']);
    await flip();   // ★409 ④ 옛 눈 → 표준 꼴 블럭 = 머리 토글(위 flip)
    await expect.poll(async () => [await vis(), (await k())[0]], { message: '★눈 다시 = 다시 보임(⑵ 색) · 키 없음' }).toEqual([true, null]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* D27 내보내기 경로마다 1칸(지디 261124 «산출물 경로 하나 = 검사 하나») — 프레임·에셋·아이콘원(CSS 규칙) · 브리지·심플카드(렌더러)
 *   PNG = 섹션 «이 섹션 내보내기»(png) 진짜 다운로드 파일을 풀어 유일 색 화소 수 — ★두 갈래 따로: native(앱 = Electron 이면 늘 이것 · isNativeCapture · captureSectionCdp 를 main.js 와 같은 CDP Page.captureScreenshot 로 · annot-export-show 선례) · h2c(electronAPI.captureSection 없을 때 = 브라우저) · HTML = exportHTMLFile 진짜 다운로드 파일을 «따로 연 페이지»(망 끊음)에서 그 블럭 계산된 그림
 *   [전제] 보일 때 내보내면 그 색이 «있다» → 눈 → 다시 내보내면 «없다»
 * 양성대조: D26 CTL 패치(_patches/fill-f6-2b-CTL-<블럭>.patch)를 걸면 그 블럭 숨김 내보내기에 색이 다시 나와 빨강 */
const fsx = require('fs');
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };
for (const [name, make, sel, show, px, hex, fig] of F62B) {
  test(`D27 ${name} — 숨김이 PNG·HTML 내보내기에도 · [전제] 보일 땐 실림`, async ({ page, context }) => {
    test.setTimeout(240000);
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const cdp = await context.newCDPSession(page);
    await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true })).data);
    const lane = (native) => page.evaluate((native) => { window.electronAPI = new Proxy({}, { get: (t, k) => k === 'captureSection' ? (native ? (() => Promise.resolve(null)) : undefined) : k === 'captureSectionCdp' ? ((o) => window.__cdpShot(o)) : (() => Promise.resolve(null)) }); }, native);
    const ids = await page.evaluate(async ([make, sel, show]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = sec.matches(sel) ? sec : [...sec.querySelectorAll(sel)].pop(); window.selectBlock(b.id); window[show](b); return { id: b.id, sec: sec.id }; }, [make, sel, show]);
    if (!(await page.$(`#${hex}`)) && (await page.$(`#${px}-add`))) { await page.click(`#${px}-add`); await raf(page); }
    await page.fill(`#${hex}`, '#12ab34'); await page.press(`#${hex}`, 'Enter'); await raf(page);
    const png = async (native) => { await lane(native); await page.evaluate((s) => { window.deselectAll(); const sec = document.getElementById(s); window.selectSection(sec); window.showSectionProperties?.(sec); }, ids.sec);
      /* ★기대 바뀜(0913-e · 0913-d Q33 «섹션 Export = 처음엔 머리만 · ＋ 로 펼침»): 접혀 있으면 머리 ＋(#sec-export-toggle)로 펼친 뒤(사용자 길) · 뜻 그대로 */
      await page.evaluate(() => { const f = document.getElementById('sec-export-form'); if (f && f.hidden) document.getElementById('sec-export-toggle')?.click(); });
      await page.waitForSelector('#sec-export-btn'); await page.selectOption('#sec-export-format', 'png');
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => document.getElementById('sec-export-btn').click())]);   // 단추가 창 아래끝(y≈1041)이라 page.click 은 «누를 수 있나» 기다리다 멈춤(실측) — 단추 동작 그대로 부름
      const b64 = fsx.readFileSync(await dl.path()).toString('base64');
      await page.evaluate(() => document.querySelector('#exres-modal [data-act="close"]')?.click());   // 내보내기 결과 창(#exres-modal)이 패널을 덮어 다음 눈 누름이 멈춤(실측) — 그 창의 닫기 단추로 닫음
      return page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 18) < 6 && Math.abs(d[i + 1] - 171) < 6 && Math.abs(d[i + 2] - 52) < 6 && d[i + 3] > 200) n++; window.__d27corner = [d[0], d[1], d[2], d[3]]; return n; }, b64); };
    const corner = () => page.evaluate(() => window.__d27corner);   // 217 16판 ① — 왼위 화소(섹션 바탕 · 내용 없는 자리)
    const html = async () => { const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); return null; })]);
      const body = fsx.readFileSync(await dh.path(), 'utf8'); const xp = await context.newPage(); await xp.setViewportSize({ width: 1500, height: 1100 });
      await xp.route('**/*', (rq) => { const u = rq.request().url(); if (u === 'http://fx.test/export.html') return rq.fulfill({ contentType: 'text/html', body }); if (u.startsWith('data:') || u.startsWith('blob:')) return rq.continue(); return rq.abort(); });
      await xp.goto('http://fx.test/export.html');
      const r = await xp.evaluate(async (id) => { await Promise.all(document.getAnimations().map((an) => an.finished.catch(() => {}))); const b = document.getElementById(id); if (!b) return 'no-block'; const re = /rgb\(18, 171, 52\)/;
        return [b, ...b.querySelectorAll('*')].some((e) => { const cs = getComputedStyle(e); if (re.test(cs.backgroundColor) || re.test(cs.backgroundImage) || re.test(cs.webkitTextFillColor)) return true; return e instanceof SVGElement && re.test(cs.fill) && parseFloat(cs.fillOpacity) !== 0; }); }, ids.id);
      await xp.close(); return r; };
    const figE = () => page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null;   // 217 — 그 항목(블럭 = type · 섹션 = blocks)
      (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && (o.type || o.blocks)) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit ? { fh: hit.fillHidden ?? null, c: String(hit.style?.color ?? hit.background ?? '') } : null; }, ids.id);
    const figShown = fig ? await figE() : null;
    const shown = { native: await png(true), h2c: await png(false), html: await html() };
    expect([shown.native > 0, shown.h2c > 0, shown.html], `[전제] 보일 때 내보내면 실린다 ${JSON.stringify(shown)}`).toEqual([true, true, true]);
    await page.evaluate(([id, show]) => { window.deselectAll(); const b = document.getElementById(id); window.selectBlock(id); window[show](b); }, [ids.id, show]);
    /* ★흔들림 고침(section 3/20 · 바탕 1/5 · 240s 멈춤): 바로 앞 HTML 내보내기가 띄운 결과 창(#exres-modal)은 png() 만 닫고 html() 은 안 닫음 →
       섹션 패널(Export 펼침으로 길어짐)의 Fill 눈이 그 창 밑에 깔려 page.click 이 «누를 수 있나»를 끝까지 기다림. 창 닫고 · 눈이 붙음·보임·산 단추·가운데 점 임자 = 눈 일 때까지(값 조건) 기다린 뒤 누름 */
    await page.evaluate(() => document.querySelector('#exres-modal [data-act="close"]')?.click());
    const eyeL = page.locator(`#${px}-eye`).first();
    await expect(eyeL, `[전제] ${px}-eye 붙음·보임(패널 다시 그림 끝)`).toBeVisible({ timeout: 15000 });
    await expect(eyeL, `[전제] ${px}-eye 산 단추`).toBeEnabled();
    await expect.poll(() => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return 'none'; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return h && (h === e || e.contains(h)) ? 'ok' : `덮음: ${h ? (h.id || String(h.className).slice(0, 40) || h.tagName) : '없음'}`; }, `${px}-eye`), { message: `[전제] ${px}-eye 가운데 점 = 눈(안 덮임)`, timeout: 15000 }).toBe('ok');
    await eyeL.click({ timeout: 10000 }); await raf(page);   // ★기대 바뀜(현빈 13540 ① · c8b): 숨김 = 눈(표준 꼴도 · 토글 = 접기만) · 옛 ★409 ④(9528d8337 · 지디 (ㄱ) · 현빈 12384②) 옛 길 «눈» → 표준 꼴 블럭(섹션·에셋·프레임) = 머리 토글 · 나머지 = 눈 그대로
    const hidden = { native: await png(true) };
    const cornerN = await corner(); hidden.h2c = await png(false); const cornerH = await corner(); hidden.html = await html();
    if (name === 'section') {   /* ★217 16판 ①(미카사 A-217-png-sec03) — 숨긴 섹션 PNG 바탕 = 앱 화면에서 섹션 뒤에 보이는 것(페이지 바탕 state.pageSettings.bg) · 옛 = native 가 불투명 #1A1A1A(밑바탕 샘) */
      const pg = await page.evaluate(() => { const h = (window.state.pageSettings.bg || '#ffffff').replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); });
      const near = (c) => !!c && c[3] > 250 && c.slice(0, 3).every((v, i) => Math.abs(v - pg[i]) <= 3);
      console.log('[D27 section 바탕]', JSON.stringify({ pg, cornerN, cornerH }));
      expect({ native: near(cornerN), h2c: near(cornerH) }, `★숨긴 섹션 PNG 바탕 = 페이지 바탕 ${JSON.stringify({ pg, cornerN, cornerH })}`).toEqual({ native: true, h2c: true });
    }
    console.log(`[D27 ${name} 실측]`, JSON.stringify({ shown, hidden }));
    expect(hidden, '★숨기면 PNG(native·h2c) 화소 0 · 따로 연 HTML 에서 안 보임').toEqual({ native: 0, h2c: 0, html: false });
    if (fig) {
      const figHidden = await figE();
      console.log(`[D27 ${name} Figma]`, JSON.stringify({ figShown, figHidden }));
      expect([figShown?.fh, /18, ?171, ?52|12ab34/i.test(figShown?.c)], '[지킴] 안 숨기면 Figma fillHidden 키 0 · [전제] 그 색이 간다').toEqual([null, true]);
      expect([figHidden?.fh, /18, ?171, ?52|12ab34/i.test(figHidden?.c)], '★숨기면 Figma JSON fillHidden:true · 색 그대로').toEqual([true, true]);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* F6-3 여러 고름 Fill(지디 261124) — 종류 표(_fill-section FILL_KINDS)
 * D28 «두 길 같은 결과»(지디 조건) — 종류 15(캔버스 = 레이어/심플 두 모드 = 16칸): 같은 꼴 블럭 둘 · (가) 단일 패널 색 칸(hex Enter = 그 패널 onApply) (나) 표 paint
 *   → 두 블럭 outerHTML 바이트 같음(블럭 id → BID · .selected 뺌) · 한 칸이라도 다르면 = 표가 키·렌더러를 잘못 앎
 * 양성대조: _patches/fill-f6-3-CTL-parity.patch(표 한 종류(modal)의 색 키를 틀리게) ⇒ D28 modal 만 빨강 */
const F63 = [
  ['shape', "window.addShapeBlock('rectangle')", '.shape-block', 'showShapeProperties', 'shape-fill', 'shape-color-hex', {}],
  ['frame', 'window.addFrameBlock()', '.frame-block:not([data-text-frame])', 'showFrameProperties', 'ss-fill', 'ss-bg-hex', {}],
  ['asset', 'window.addAssetBlock()', '.asset-block', 'showAssetProperties', 'asset-fill', 'asset-bg-hex', {}],
  ['icon-circle', 'window.addIconCircleBlock()', '.icon-circle-block', 'showIconCircleProperties', 'icb-fill', 'icb-bg-hex', {}],
  ['bridge', 'window.addBridgeBlock()', '.bridge-block', 'showBridgeProperties', 'brg-fill', 'brg-hex', {}],
  ['canvas', 'window.addCanvasBlock()', '.canvas-block', 'showCanvasProperties', 'cvb-fill', 'cvb-bg-hex', { cardMode: 'layers', layers: JSON.stringify([{ type: 'text', content: 'T', color: '#000000', fontSize: 16 }]) }],
  ['simple-card', 'window.addCanvasBlock()', '.canvas-block', 'showCanvasProperties', 'cvb-textbg-fill', 'cvb-textbg-hex', {}],
  ['modal', 'window.addModalBlock()', '.modal-block', 'showModalProperties', 'mdl-fill', 'mdl-bg-hex', {}],
  ['innercard', 'window.addInnerCardBlock()', '.innercard-block', 'showInnerCardProperties', 'icd-fill', 'icd-bg-hex', {}],
  ['banner02', 'window.addBanner02Block()', '.banner02-block', 'showBanner02Properties', 'bn2-fill', 'bn2-bg-hex', {}],
  ['step', 'window.addStepBlock()', '.step-block', 'showStepProperties', 'stb-fill', 'stb-card-bg-hex', { stepStyle: 'card' }],
  ['sticker-text', "window.addStickerBlock({ shape: 'text' })", '.sticker-block', 'showStickerProperties', 'stk-t-fill', 'stk-t-bg-hex', {}],
  ['radial', 'window.addRadialBlock()', '.radial-block', 'showRadialProperties', 'rdl-fill', 'rdl-bg-hex', {}],
  ['coupon', 'window.addCouponBlock()', '.coupon-block', 'showCouponProperties', 'cpn-fill', 'cpn-body-hex', {}],
  ['zoom', 'window.addZoomBlock()', '.zoom-block', 'showZoomProperties', 'zm-fillstd', 'zm-fill-hex', {}],
];
const RENDER_OF = { canvas: 'renderCanvas', 'simple-card': 'renderCanvas', modal: 'renderModalBlock', innercard: 'renderInnerCardBlock', banner02: 'renderBanner02', step: 'renderStepBlock', 'sticker-text': 'renderStickerBlock', radial: 'renderRadialBlock', coupon: 'renderCouponBlock', zoom: 'renderZoomBlock', bridge: 'renderBridgeBlock' };
async function twoBlocks(page, make, sel, prep, render) {
  return page.evaluate(async ([make, sel, prep, render]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make);
    const a = sec.querySelector(sel); Object.assign(a.dataset, prep); if (render) window[render]?.(a);
    /* B = A 의 «복제본»(지디 «같은 블럭 복제본 둘») — 섹션 바로 아래 단위째 복제 · id 는 앞에 q(블럭 id 로 접두하는 속 id 는 paint 가 다시 그림) */
    const unit = [...sec.querySelectorAll('*')].find((e) => e.contains(a) && e.parentElement?.classList.contains('section-inner')) || a;
    const dup = unit.cloneNode(true); [dup, ...dup.querySelectorAll('[id]')].forEach((e) => { if (e.id) e.id = 'q' + e.id; }); unit.after(dup); window.rebindAll?.();
    return { ids: [a.id, 'q' + a.id], sec: sec.id }; }, [make, sel, prep, render]);
}
const openPanel = (page, id, show) => page.evaluate(([id, show]) => { window.deselectAll(); const b = document.getElementById(id); window.selectBlock(id); window[show](b); }, [id, show]);
for (const [name, make, sel, show, px, hex, prep] of F63) {
  test(`D28 ${name} — 두 길(단일 패널 / 여러 고름 표) 같은 바이트`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const { ids } = await twoBlocks(page, make, sel, prep, RENDER_OF[name]);
    for (const id of ids) { await openPanel(page, id, show); if (!(await page.$(`#${hex}`)) && (await page.$(`#${px}-add`))) { await page.click(`#${px}-add`); await raf(page); } }
    await openPanel(page, ids[0], show);
    await page.fill(`#${hex}`, '#12ab34'); await page.press(`#${hex}`, 'Enter'); await raf(page);
    await page.evaluate(async ([id]) => { const m = await import('/js/props/_fill-section.js'); const b = document.getElementById(id); const it = m.fillKindOf(b); it.k.paint(it.block, '#12ab34'); }, [ids[1]]);
    await page.evaluate(() => window.deselectAll()); await raf(page);
    const [a, b] = await page.evaluate((ids) => ids.map((id) => { const el = document.getElementById(id).cloneNode(true); [el, ...el.querySelectorAll('*')].forEach((e) => e.classList?.remove('selected'));
      return el.outerHTML.split(id).join('BID').replace(/ class=""/g, ''); }), ids);   // 빈 class="" = 패널 선택 표식(스텝 고른 칸)을 뗀 자국 · 그림 아님
    expect(a.includes('12ab34') || a.includes('18, 171, 52') || /12AB34/.test(a), '[전제] 단일 패널 길이 실제로 그 색을 썼다').toBe(true);
    expect(b, `★두 길 같은 바이트(${name})`).toBe(a);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* D29 여러 고름 Fill 동작(흐름 여러 고름 패널 · 프레임 둘 + 에셋 하나 = 종류 섞임)
 *   색 같음 = 그 색 · 다름 = Mix(빈 값·placeholder Mix·빗금) · 색 고름 = 셋 다 · ⌘Z «한 번» = 셋 다 되돌림 · 눈 = 일부 숨김 mixed → 누름 = 다 숨김 → 누름 = 다 보임
 *   그라데이션 섞임 = 색 칸 막힘 · 표 밖(글)이 섞이면 Fill 절 없음
 * 양성대조: _patches/fill-f6-3-CTL-multi.patch(여러 고름 색 onApply 가 첫 블럭만 칠함) ⇒ D29 빨강 */
test('D29 여러 고름 Fill — Mix · 색 일괄 · ⌘Z 한 번 전부 · 눈 세 상태 · 그라데이션 막힘 · 글 섞이면 절 없음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (const mk of ['addFrameBlock', 'addFrameBlock', 'addAssetBlock']) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.frame-block:not([data-text-frame]), .asset-block')); await window[mk]();
      out.push([...sec.querySelectorAll('.frame-block:not([data-text-frame]), .asset-block')].find((x) => !before.has(x)).id); }
    return out; });
  const paint = (cols) => page.evaluate(async ([ids, cols]) => { const m = await import('/js/props/_fill-section.js'); ids.forEach((id, i) => { const it = m.fillKindOf(document.getElementById(id)); it.k.paint(it.block, cols[i]); }); }, [ids, cols]);
  const open = (extra) => page.evaluate(([ids, extra]) => { window.deselectAll(); ids.forEach((id) => document.getElementById(id).classList.add('selected')); if (extra) extra.forEach((id) => document.getElementById(id).classList.add('selected')); window.showFlowMultiSelPanel(); }, [ids, extra || null]);
  const ui = () => page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), hx = document.getElementById('msp-fill-hex'), eye = document.getElementById('msp-fill-eye');
    return { fill: !!f, mixed: !!f?.querySelector('.ui-fill-mixed'), hex: hx?.value ?? null, ph: hx?.getAttribute('placeholder') ?? null, eye: eye?.getAttribute('aria-pressed') ?? null, dis: f?.querySelector('.prop-color-field')?.getAttribute('aria-disabled') ?? null }; });
  const cols = () => page.evaluate(async (ids) => { const m = await import('/js/props/_fill-section.js'); return ids.map((id) => { const it = m.fillKindOf(document.getElementById(id)); return it.k.get(it.block); }); }, ids);
  const keys = () => page.evaluate((ids) => ids.map((id) => document.getElementById(id).getAttribute('data-fill-hidden')), ids);
  await paint(['#111111', '#111111', '#111111']); await open();
  expect(await ui(), '★색 같음 = 그 색 · Mix 아님 · 눈 안 눌림').toEqual({ fill: true, mixed: false, hex: '111111', ph: null, eye: 'false', dis: null });
  await paint(['#111111', '#111111', '#222222']); await open();
  expect(await ui(), '★색 다름 = Mix(빈 값 · placeholder Mix · 빗금)').toEqual({ fill: true, mixed: true, hex: '', ph: 'Mix', eye: 'false', dis: null });
  await page.evaluate(() => window.pushHistory?.());
  await page.fill('#msp-fill-hex', '#12ab34'); await page.press('#msp-fill-hex', 'Enter'); await raf(page);
  expect((await cols()).map((c) => String(c).toLowerCase()), '★색 고름 = 셋 다 그 색(종류 섞여도)').toEqual(['#12ab34', '#12ab34', '#12ab34']);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await raf(page);
  expect(await cols(), '★⌘Z «한 번» = 셋 다 되돌림').toEqual(['#111111', '#111111', '#222222']);
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); m.fillSetHidden(it.block, it.k, true); }, ids[2]);
  await open();
  expect((await ui()).eye, '★일부 숨김 = 눈 mixed').toBe('mixed');
  await page.click('#msp-fill-eye'); await raf(page);
  expect([await keys(), (await ui()).eye], '★mixed 에서 누름 = 다 숨김').toEqual([['1', '1', '1'], 'true']);
  await page.click('#msp-fill-eye'); await raf(page);
  expect([await keys(), (await ui()).eye], '★다 숨김에서 누름 = 다 보임(키 없음)').toEqual([[null, null, null], 'false']);
  await page.evaluate((id) => { const b = document.getElementById(id); b.dataset.bg = 'linear-gradient(90deg, #ff0000, #0000ff)'; }, ids[0]); await open();
  expect((await ui()).dis, '★그라데이션 섞임 = 색 칸 막힘').toBe('true');
  const tid = await page.evaluate(async () => { const sec = document.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); await window.addTextBlock('body'); return [...sec.querySelectorAll('.text-block')].pop().id; });
  await open([tid]);
  expect((await ui()).fill, '★표 밖(글)이 섞이면 Fill 절 없음').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F7 내보내기(지디 261124) — D30 Figma JSON(buildFigmaExportJSON): 숨기면 그 블럭 항목에 fillHidden:true · 색 키 그대로 · 안 숨기면 키 0(옛 바이트)
 *   종류 = Figma 로 칠이 실제로 가는 것(실측 · 프레임 빼고 7: 도형·아이콘원·스텝 카드·배너02·모달·이너카드·방사 + 심플카드 글 배경) · 아이콘원은 숨기면 null(→ 빈 원 체커) 대신 원래 색
 *   ⛔프레임은 자유 배치 프레임만 bg 가 Figma 로 간다(흐름 프레임은 펴서 bg 안 실음 · 옛 꼴) — 장면 세우기를 srv 에서 못 돌려 이 칸 밖 · 렌더러 쪽은 유닛 figma-fill-hidden-f7 R1 frame
 *   ⛔옛 결손 6종(에셋 배경·캔버스 레이어 배경·브리지·글 스티커 배경·쿠폰·줌)은 Figma 로 Fill 이 «아예» 안 감 = F8 후보(지디) · 이 칸 밖
 * 양성대조: _patches/fill-f7-CTL-export.patch(_fh 가 늘 {}) → D30 빨강 */
const F7X = [
  ['shape', "window.addShapeBlock('rectangle')", '.shape-block', 'color', {}],
  ['icon-circle', 'window.addIconCircleBlock()', '.icon-circle-block', 'bgColor', {}],
  ['step', 'window.addStepBlock()', '.step-block', 'cardBg', { stepStyle: 'card' }],
  ['banner02', 'window.addBanner02Block()', '.banner02-block', 'bg', {}],
  ['modal', 'window.addModalBlock()', '.modal-block', 'bg', {}],
  ['innercard', 'window.addInnerCardBlock()', '.innercard-block', 'bg', {}],
  ['radial', 'window.addRadialBlock()', '.radial-block', 'bg', {}],
  ['simple-card', 'window.addCanvasBlock()', '.canvas-block', 'textBg', {}],
];
for (const [name, make, sel, key, prep] of F7X) {
  test(`D30 ${name} — Figma JSON: 숨김 = fillHidden:true · 색 그대로 · 아니면 키 0`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await page.evaluate(async ([make, sel, prep]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = sec.querySelector(sel); Object.assign(b.dataset, prep);
      const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(b); it.k.paint(it.block, '#12ab34'); return b.id; }, [make, sel, prep]);
    const entry = () => page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null;
      (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j);
      return hit ? JSON.parse(JSON.stringify(hit)) : null; }, id);
    const e0 = await entry();
    expect(e0, '[전제] 그 블럭 항목이 Figma JSON 에 있다').not.toBeNull();
    expect(String(e0[key] || '').toLowerCase(), `[전제] 칠 색이 ${key} 로 간다`).toMatch(/12ab34|18, ?171, ?52/);
    expect('fillHidden' in e0, '[지킴] 안 숨기면 fillHidden 키 0(옛 바이트)').toBe(false);
    await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); m.fillSetHidden(it.block, it.k, true); }, id);
    const e1 = await entry();
    expect(e1.fillHidden, '★숨기면 fillHidden:true').toBe(true);
    expect(String(e1[key] || '').toLowerCase(), '★색 키 그대로(숨김은 색을 안 지움 · 아이콘원도 null 아님)').toMatch(/12ab34|18, ?171, ?52/);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* F8 탐침 + ③(지디 261125) — D32 쿠폰·줌·브리지·캔버스 레이어 모드 블럭의 Figma JSON 실측(로그 [D32 실측]: svg 길이 · cards 수)
 *   단언: 쿠폰·줌·브리지 항목에 svg 가 «실린다»(렌더러가 그리게 된 것의 전제) · 브리지 숨김 = fillHidden + svg 뿌리 fill-opacity:0 «뺌»(Figma 에서 칠 눈을 켜면 색이 돌아오게)
 *   레이어 모드 cards 수는 «재기만»(0 이면 지디 판단 · 손 0) */
test('D32 F8 탐침 — 쿠폰·줌·브리지 svg 실림 · 브리지 숨김 svg 에 fill-opacity:0 없음 · 레이어 모드 cards 수(재기만)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = {};
    for (const [k, mk, sel] of [['coupon', () => window.addCouponBlock(), '.coupon-block'], ['zoom', () => window.addZoomBlock(), '.zoom-block'], ['bridge', () => window.addBridgeBlock(), '.bridge-block'], ['layers', () => window.addCanvasBlock(), '.canvas-block']]) {
      window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll(sel)); await mk(); out[k] = [...sec.querySelectorAll(sel)].find((x) => !before.has(x)).id; }
    const L = document.getElementById(out.layers); L.dataset.cardMode = 'layers'; L.dataset.layers = JSON.stringify([{ type: 'text', content: 'T', color: '#000000', fontSize: 16 }]); window.renderCanvas(L);
    return out; });
  const entries = () => page.evaluate((ids) => { const j = window.buildFigmaExportJSON(null); const got = {};
    (function walk(o) { if (!o || typeof o !== 'object') return; for (const [k, id] of Object.entries(ids)) if (o.id === id && o.type && !got[k]) got[k] = JSON.parse(JSON.stringify(o)); Object.values(o).forEach(walk); })(j); return got; }, ids);
  const e = await entries();
  console.log('[D32 실측]', JSON.stringify(Object.fromEntries(Object.entries(e).map(([k, v]) => [k, { type: v.type, kind: v.kind, svgLen: (v.svg || '').length, cards: Array.isArray(v.cards) ? v.cards.length : null }]))));
  for (const k of ['coupon', 'zoom', 'bridge']) expect([e[k]?.type, e[k]?.kind, (e[k]?.svg || '').startsWith('<svg')], `★${k} = generic · svg 실림`).toEqual(['generic', k, true]);
  expect(e.layers, '[전제] 레이어 모드 블럭 항목 있음').toBeTruthy();
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); m.fillSetHidden(it.block, it.k, true); }, ids.bridge);
  const live = await page.evaluate((id) => document.getElementById(id).querySelector('svg')?.getAttribute('style') || '', ids.bridge);
  expect(live, '[전제] 캔버스 브리지 svg 에는 fill-opacity:0(F6-2b)').toContain('fill-opacity:0');
  const b1 = (await entries()).bridge;
  expect([b1.fillHidden, /fill-opacity:0/.test(b1.svg)], '★브리지 숨김 = fillHidden · 내보낸 svg 엔 fill-opacity:0 없음').toEqual([true, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F8 ①(시트 81행 · 지디 261125) — D34 에셋 배경색 → Figma JSON image 항목 bg(렌더러가 프레임 칠로 · 그림은 자식 imgfill · 유닛 figma-fill-hidden-f7 A1~A5)
 *   ★bg = bgColor · 숨김 = fillHidden + 색 그대로 · [지킴] 키 없음 = bg·fillHidden 키 0(옛 바이트) · 'transparent'(− 누름) = bg 0
 * 양성대조: 고치기 전 판 4188f69c1 에서 D34 빨강(bg 없음) */
test('D34 에셋 배경색 — Figma JSON image bg = bgColor · 숨김 키 · [지킴] 키 없음·transparent = 키 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (let i = 0; i < 3; i++) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.asset-block')); await window.addAssetBlock(); out.push([...sec.querySelectorAll('.asset-block')].find((x) => !before.has(x)).id); }
    const m = await import('/js/props/_fill-section.js');
    { const it = m.fillKindOf(document.getElementById(out[1])); it.k.paint(it.block, '#12ab34'); }
    document.getElementById(out[2]).dataset.bgColor = 'transparent';
    window.deselectAll(); return out; });
  const entry = (id) => page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null;
    (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit ? JSON.parse(JSON.stringify(hit)) : null; }, id);
  const a = await entry(ids[0]), b = await entry(ids[1]), t = await entry(ids[2]);
  expect([a?.type, b?.type, t?.type], '[전제] 셋 다 image 항목').toEqual(['image', 'image', 'image']);
  expect(['bg' in a, 'fillHidden' in a], '[지킴] 키 없음 = bg·fillHidden 0').toEqual([false, false]);
  expect('bg' in t, "[지킴] 'transparent' = bg 0").toBe(false);
  expect(String(b.bg).toLowerCase(), '★배경색이 Figma JSON bg 로').toMatch(/^(#12ab34|rgb\(18, 171, 52\))$/);
  expect('fillHidden' in b, '안 숨기면 키 0').toBe(false);
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); m.fillSetHidden(it.block, it.k, true); }, ids[1]);
  const b1 = await entry(ids[1]);
  expect([b1.fillHidden, String(b1.bg).toLowerCase()], '★숨기면 fillHidden · 색 그대로').toEqual([true, String(b.bg).toLowerCase()]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* F8b(미카사 F7/F8 실기 12k · 지디 OK 261125) — D35 원·네모·별 스티커 → Figma JSON(예전: bg 빈 값 · radius 0 · 글 0 = Figma 빈 프레임)
 *   ★원 = bg 화면 배경색 · radius = 짧은 변 ÷ 2 · 글 · ★네모 = radius 계산 px(>0) · ★별 = svg 에 stk-burst · [지킴] 글 스티커 bg = bgColor 그대로(+글이 이제 실림)
 * 양성대조: 고치기 전 판 1f00271d0 에서 D35 빨강 */
/* 0913-e 걸쇠(bootApp ≤33 · 고정 대기 1305): 옛 D31(81행 ④ 글 스티커 bg·숨김 · 양성대조 70f325a69)·D36(85행 원·쿠폰 글 꼴 · 양성대조 48e155c14)을 이 한 판에 합침 · 옛 D33(에셋 배경 화소 탐침 · 단언 = 장면 섰다뿐)은 지움 — 제품 단언은 D34 */
test('D35 원·네모·별 스티커 — Figma JSON bg·둥글기·글·별 svg + 옛 D31·D36', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (const o of [{ shape: 'circle' }, { shape: 'square' }, { shape: 'burst' }, { shape: 'text' }]) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.sticker-block')); window.addStickerBlock(o);
      out.push([...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x)).id); }
    const t = document.getElementById(out[3]); t.dataset.bgColor = '#12ab34'; window.renderStickerBlock(t);
    window.deselectAll(); window.selectSection(sec); { const before = new Set(sec.querySelectorAll('.coupon-block')); await window.addCouponBlock(); out.push([...sec.querySelectorAll('.coupon-block')].find((x) => !before.has(x)).id); }
    return out; });
  const entry = (id) => page.evaluate((id) => { const j = window.buildFigmaExportJSON(null); let hit = null;
    (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit ? JSON.parse(JSON.stringify(hit)) : null; }, id);
  const live = (id) => page.evaluate((id) => { const e = document.getElementById(id); const cs = getComputedStyle(e); return { bg: cs.backgroundColor, w: e.offsetWidth, h: e.offsetHeight, shape: e.dataset.shape }; }, id);
  const [c, q, b, t] = [await entry(ids[0]), await entry(ids[1]), await entry(ids[2]), await entry(ids[3])];
  const lc = await live(ids[0]);
  expect([c?.kind, q?.kind, b?.kind, t?.kind], '[전제] 넷 다 generic sticker').toEqual(['sticker', 'sticker', 'sticker', 'sticker']);
  expect([lc.shape, c.bg], '★원 bg = 화면 배경색').toEqual(['circle', lc.bg]);
  expect(c.radius, '★원 둥글기 = 짧은 변 ÷ 2').toBe(Math.round(Math.min(lc.w, lc.h) / 2));
  expect(c.texts.map((x) => x.t).join('|'), '★원 글이 실린다').toMatch(/\S/);
  expect(q.radius > 0 && q.bg !== '', `★네모 둥글기 px·bg (${q.radius} · ${q.bg})`).toBe(true);
  expect(/class="[^"]*stk-burst/.test(b.svg || ''), '★별 svg = stk-burst').toBe(true);
  expect([c.svg, q.svg, t.svg], '[지킴] 원·네모·글 스티커는 svg 안 실음(렌더러가 그리는 건 별 몸뿐)').toEqual(['', '', '']);
  expect(String(t.bg).toLowerCase(), '[지킴] 글 스티커 bg = bgColor').toBe('#12ab34');
  expect('fillHidden' in t, '[지킴] 안 숨기면 키 0(옛 D31)').toBe(false);
  // 옛 D36(85행) — 원 스티커·쿠폰 글 꼴 = 화면
  /* 규칙 충돌 정리(지디 GO ㉮ 261203): 69ccb27bd(0.9.13 · 11-26) «안내 글은 Figma JSON 에 안 실음»(isStillPlaceholderText · PNG 와 같은 판정)이
     옛 D36(0ccaa12a0·1d31057c5 · 11-25)보다 뒤 — 화면 글 목록에서 안내문구 줄을 빼고 견준다. 새 쿠폰은 다섯 칸이 다 안내문구라 윗줄에 사용자 글을 넣어 양성 대조. */
  const CPN_USER = '회원 특가 쿠폰';
  await page.evaluate(({ id, txt }) => { const b = document.getElementById(id); window.commitCouponSlot(b, 'top', txt); window.renderCouponBlock(b); }, { id: ids[4], txt: CPN_USER });
  const res = await page.evaluate(async (ids) => { const { isStillPlaceholderText } = await import('/js/io/capture-safety.js'); const j = window.buildFigmaExportJSON(null); const find = (id) => { let hit = null; (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit; };
    return ids.map((id) => { const e = find(id); const live = [...document.getElementById(id).querySelectorAll('.sticker-text, .tb-cpn-line')].filter((x) => (x.innerText || '').trim() && !isStillPlaceholderText(x));
      return { kind: e?.kind, texts: (e?.texts || []).map((t) => ({ t: t.t, fs: t.fs, color: t.color, fw: t.fw, w: t.w, align: t.align })),
        live: live.map((x) => { const cs = getComputedStyle(x); return { t: x.innerText.trim(), fs: parseInt(cs.fontSize), color: cs.color, fw: parseInt(cs.fontWeight) }; }) }; }); }, [ids[0], ids[4]]);
  for (const r of res) {
    expect(r.live.length > 0, `[전제] ${r.kind} 살아 있는 글 있음`).toBe(true);
    for (const l of r.live) {
      const e = r.texts.find((x) => x.t === l.t);
      expect(e, `★${r.kind} 글 «${l.t}» 이 JSON 에 없다`).toBeTruthy();
      expect([e.fs, e.color, e.fw], `★${r.kind} «${l.t}» 꼴(크기·색·굵기) ≠ 화면 ${JSON.stringify(l)}`).toEqual([l.fs, l.color, l.fw]);
      expect(e.w > 0, `★${r.kind} «${l.t}» 자리 폭 없음`).toBe(true);
    }
  }
  expect(res[0].texts[0].align, '★스티커 글 가운데').toBe('CENTER');
  expect(res[1].texts.map((x) => x.t), `★쿠폰 윗줄 사용자 글 «${CPN_USER}» 이 JSON 에 있다(양성 대조)`).toContain(CPN_USER);
  // 옛 D31 — 글 스티커 숨김 = fillHidden · 색 그대로
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); m.fillSetHidden(it.block, it.k, true); }, ids[3]);
  const t1 = await entry(ids[3]);
  expect([t1.fillHidden, String(t1.bg).toLowerCase()], '★숨기면 fillHidden · 색 그대로(옛 D31)').toEqual([true, '#12ab34']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 86행(+81행 ②) — D37·D38 캔버스 레이어 모드 → Figma JSON «canvas-layers»(예전: card-grid · cards 0 · 배경·내용 0)
 *   D37 ★배경 = grid.bg · 숨기면 grid.bgHidden · 색 그대로 · [지킴] 심플 모드 = card-grid 그대로(키 목록 = 옛 그대로 · canvas-layers 0)
 *   D38 ★layers = dataset.layers 와 같은 꼴(알려진 칸) · grid(칸 수·틈·칸 크기) · scale = 살아 있는 .cvb-inner 배율 · ★그림 레이어 goya-asset:// → Inlined 후처리로 data URI(빈 그림 0 · IPC 만 가짜)
 * 양성대조: 고치기 전 판 c384ce4aa 에서 D37·D38 빨강 */
const CV_LAYERS = [{ type: 'shape', x: 20, y: 20, w: 120, h: 80, color: '#ff0000', radius: 8 }, { type: 'text', x: 30, y: 150, w: 260, h: 40, content: '레이어 글', fontSize: 28, color: '#000000' }];
const CARD_GRID_KEYS = ['type', 'id', 'cards', 'gridCols', 'gridRows', 'cardGap', 'canvasW', 'canvasH', 'radius', 'imgRatio', 'cardMode', 'textBg', 'labelPos', 'overlayHeight', 'overlayWidth', 'gradientBg', 'imgShape', 'titleSize', 'descSize', 'titleColor', 'descColor', 'iconColor', 'textAlign', 'padX', 'height'];
async function addCanvases(page, list) {
  return page.evaluate(async (list) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (const opts of list) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.canvas-block')); window.addCanvasBlock(opts); out.push([...sec.querySelectorAll('.canvas-block')].find((x) => !before.has(x)).id); }
    return out; }, list);
}
const cvEntry = (page, id, inlined) => page.evaluate(async ([id, inlined]) => { const j = inlined ? await window.buildFigmaExportJSONInlined(null) : window.buildFigmaExportJSON(null); let hit = null;
  (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit ? JSON.parse(JSON.stringify(hit)) : null; }, [id, inlined]);
test('D37 캔버스 레이어 모드 배경 — canvas-layers grid.bg · 숨김 키 · [지킴] 심플 모드 card-grid 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await addCanvases(page, [{ bg: '#12ab34', canvasW: 360, canvasH: 300, layers: CV_LAYERS }, {}]);
  const L = await cvEntry(page, ids[0]), S = await cvEntry(page, ids[1]);
  expect(L?.type, '★레이어 모드 = canvas-layers').toBe('canvas-layers');
  expect([String(L.grid.bg).toLowerCase(), 'bgHidden' in L.grid], '★배경 = grid.bg · 안 숨기면 키 0').toEqual(['#12ab34', false]);
  expect([S?.type, Object.keys(S || {})], '[지킴] 심플 모드 = card-grid 옛 키 목록 그대로').toEqual(['card-grid', CARD_GRID_KEYS]);
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); m.fillSetHidden(it.block, it.k, true); }, ids[0]);
  const L1 = await cvEntry(page, ids[0]);
  expect([L1.grid.bgHidden, String(L1.grid.bg).toLowerCase()], '★숨기면 bgHidden · 색 그대로').toEqual([true, '#12ab34']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('D38 캔버스 레이어 내용 — layers·grid·scale = 화면 · 그림 레이어 goya-asset → data URI', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await page.evaluate((PNG) => { window.electronAPI = { ...(window.electronAPI || {}), assetsReadAsDataUri: async ({ projectId, filename }) => (projectId === 'proj_x' && filename === 'a1.png' ? { ok: true, dataUri: PNG } : { ok: false }) }; }, PNG);
  const layers = [...CV_LAYERS, { type: 'image', x: 200, y: 20, w: 100, h: 100, src: 'goya-asset://proj_x/a1.png', radius: 4 }];
  const [id] = await addCanvases(page, [{ bg: '#12ab34', canvasW: 360, canvasH: 300, gridCols: 2, gridRows: 2, cardGap: 12, layers }]);
  const E = await cvEntry(page, id), live = await page.evaluate((id) => { const b = document.getElementById(id); const m = /scale\(([\d.]+)\)/.exec(b.querySelector('.cvb-inner').style.transform); return { scale: m ? parseFloat(m[1]) : null, w: b.offsetWidth, layers: JSON.parse(b.dataset.layers), cw: parseInt(b.dataset.canvasW) || 360, ch: parseInt(b.dataset.canvasH) || 400 }; }, id);
  expect(E?.type).toBe('canvas-layers');
  expect(E.layers, '★layers = dataset.layers(알려진 칸)').toEqual(live.layers.map((l) => Object.fromEntries(Object.entries(l).filter(([k, v]) => ['type', 'x', 'y', 'w', 'h', 'color', 'radius', 'src', 'content', 'fontSize', 'fontWeight', 'align'].includes(k) && v !== '' && v != null))));
  expect([E.grid.cols, E.grid.rows, E.grid.gap, E.grid.cellW, E.grid.cellH], '★칸 그리드(칸 크기 = 앱이 그리는 dataset 값)').toEqual([2, 2, 12, live.cw, live.ch]);
  expect([E.scale, E.width], '★scale·폭 = 살아 있는 블럭').toEqual([live.scale, live.w]);
  const I = await cvEntry(page, id, true);
  const img = I.layers.find((l) => l.type === 'image');
  expect(String(img.src).startsWith('data:image/png;base64,'), `★그림 레이어가 data URI 로 안 바뀜(빈 그림): ${String(img.src).slice(0, 40)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 74행 ASSET-BG-NOKEY-FALSE-ON-DISPLAY-01 — D39 새 에셋(bgColor 키 없음)은 캔버스 = 체커(칠 없음)인데 패널은 «켬·A0A0A0» 이었다(거짓 표시)
 *   ★키 없음 → 패널 «칠 없음 — ＋ 로 더하기»(.ui-fill[data-empty]) · 머리 ＋ · 캔버스 체커 그대로 · ＋ 누르면 칠 생김·패널 켬 · [지킴] 색 지정한 에셋 = 켬
 * 양성대조: 고치기 전 판(fillOn = bgColor !== 'transparent') 에서 D39 빨강 */
test('D39 새 에셋(키 없음) 패널 = 칠 없음 · ＋ 로 더하면 켬 · [지킴] 색 있는 에셋 = 켬', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const st = (id) => page.evaluate((id) => { const b = document.getElementById(id); window.selectBlock?.(id); window.showAssetProperties(b);
    const f = document.querySelector('#panel-right [data-part="fill"]'); const cs = getComputedStyle(b);
    return { key: b.dataset.bgColor ?? null, empty: f?.dataset.empty === '1', none: !!document.querySelector('#panel-right .ui-fill-none'), add: !!document.getElementById('asset-fill-add'), checker: /repeating-conic/.test(cs.backgroundImage),
      name: document.getElementById('asset-bg-hex')?.value ?? null, kind: document.getElementById('asset-bg-hex')?.dataset.fillKind ?? null }; }, id);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (let i = 0; i < 2; i++) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.asset-block')); await window.addAssetBlock(); out.push([...sec.querySelectorAll('.asset-block')].find((x) => !before.has(x)).id); }
    const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(out[1])); it.k.paint(it.block, '#12ab34'); return out; });
  const a0 = await st(ids[0]);
  expect([a0.key, a0.checker], '[전제] 새 에셋 = 키 없음 · 캔버스 체커').toEqual([null, true]);
  /* ★기대 바뀜(366 F 라 · 현빈 12303ⓐ MOCK-STD-FILL-IMAGE-ROW-01 · 대성 261206): 키 없음 = «칠 없음»(data-empty) → Image 줄(empty 아님 · 이름 «Image» · kind image) · 머리 ＋ 남김
     · 거짓 «켬·A0A0A0» 지킴(74행)은 그대로 — 이름칸이 색 hex 가 아니라 «Image» 여야 함 */
  expect([a0.empty, a0.none, a0.add, a0.name, a0.kind], `★키 없음 = Image 줄(색 hex 아님 · 거짓 «켬» 0) ${JSON.stringify(a0)}`).toEqual([false, false, true, 'Image', 'image']);   // ★기대 바뀜(331 FILL-STD-NO-DIVIDER-NO-HINT-01 · 현빈 11585 — «칠 없음» 문장 걷음 · 칠 없음 = data-empty + 머리 ＋)
  await page.evaluate(() => document.getElementById('asset-fill-add').click());
  const a1 = await st(ids[0]);
  expect([a1.key !== null && a1.key !== 'transparent', a1.empty, a1.add, a1.checker], `＋ 뒤 = 칠 생김 · 패널 켬 · 체커 없음 ${JSON.stringify(a1)}`).toEqual([true, false, false, false]);
  const b0 = await st(ids[1]);
  expect([b0.empty, b0.add], '[지킴] 색 지정 에셋 = 켬').toEqual([false, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 74행 곁(지디 261125) — D40 «두 길 같은 결과»: 키 없는 에셋 = 단일 패널 «칠 없음» ⇔ 여러 고름도 «칠 없음»(옛: 여러 고름은 #a0a0a0 색으로 셈)
 *   ★키 없는 에셋 둘 = 여러 고름 Fill «칠 없음»(.ui-fill[data-empty]) · 색 칸 없음 · 단일 패널도 «칠 없음» · ★키 없음 + 색 = Mix · [지킴] 색 둘 같음 = 그 색
 * 양성대조: 고치기 전 판(cf680cce1) 에서 D40 빨강 */
test('D40 여러 고름 Fill — 키 없는 에셋 = 단일 패널과 같은 «칠 없음» · 섞이면 Mix · [지킴] 같은 색', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (let i = 0; i < 3; i++) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.asset-block')); await window.addAssetBlock(); out.push([...sec.querySelectorAll('.asset-block')].find((x) => !before.has(x)).id); }
    return out; });
  const open = (sel) => page.evaluate((sel) => { window.deselectAll(); sel.forEach((id) => document.getElementById(id).classList.add('selected')); window.showFlowMultiSelPanel(); }, sel);
  const ui = () => page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), part = f?.querySelector('[data-part="fill"]'), hx = document.getElementById('msp-fill-hex');
    return { fill: !!f, empty: part?.dataset.empty === '1', hex: hx ? hx.value : null, mixed: !!f?.querySelector('.ui-fill-mixed') }; });
  /* ★기대 바뀜([전제] 줄만 · 366 F 라 · 현빈 12303ⓐ · 대성·지디·탑 261206): 단일 패널 = 키 없는 빈 에셋 → Image 줄(«칠 없음» 아님) · 여러 고름(72 prop-multisel)은 손 0 → 아래 단언 셋 그대로
     · «72 도 Image 줄로» = 지디 0.9.15 후보 줄(Figma 같은 그림 여럿 고름 = Image 칠 줄) — 그때까지 «두 길 같은 결과»는 갈림 */
  const single = (id) => page.evaluate((id) => { window.deselectAll(); window.selectBlock?.(id); window.showAssetProperties(document.getElementById(id)); return document.getElementById('asset-bg-hex')?.dataset.fillKind ?? null; }, id);
  expect(await single(ids[0]), '[전제] 단일 패널 = Image 줄(12303ⓐ)').toBe('image');
  await open([ids[0], ids[1]]);
  /* ★승격 기대 갈음 ②(지디 261231 · 대성 셈 셋): 켬(표준 줄) = 빈 절 0(apply.js:87-94 hideEmptySecs · 지디 261227 ③) → Fill 절 숨음 · 색 칸 없음 · 끔 = 옛 자 그대로 */
  const empty2 = await page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); return f?.querySelector('.prop-std') ? { hid: f.hidden === true, hex: document.getElementById('msp-fill-hex')?.value ?? null } : null; });
  if (empty2) expect(empty2, '★켬 키 없는 에셋 둘 = Fill 절 숨음 · 색 칸 없음').toEqual({ hid: true, hex: null });
  else expect(await ui(), '★키 없는 에셋 둘 = 여러 고름도 «칠 없음»(색 칸 0)').toEqual({ fill: true, empty: true, hex: null, mixed: false });
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); it.k.paint(it.block, '#12ab34'); }, ids[2]);
  await open([ids[0], ids[2]]);
  expect((await ui()).mixed, '★키 없음 + 색 = Mix').toBe(true);
  await page.evaluate(async (id) => { const m = await import('/js/props/_fill-section.js'); const it = m.fillKindOf(document.getElementById(id)); it.k.paint(it.block, '#12ab34'); }, ids[1]);
  await open([ids[1], ids[2]]);
  const same = await ui(); same.hex = String(same.hex).toLowerCase();   // 색 칸은 대문자로 보여줌(12AB34) — 값만 견줌
  expect(same, '[지킴] 같은 색 둘 = 그 색').toEqual({ fill: true, empty: false, hex: '12ab34', mixed: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 71행 FIGMA-FRAME-BG-IMAGE-MISSING-01 — D41 프레임 배경 그림 → Figma JSON frame bgImg·bgSize(prop-frame 과 같은 꼴: dataset.bgImg = 원문 src)
 *   ★그림 프레임 = bgImg 원문·bgSize · ★goya-asset:// → Inlined 후처리 data URI · [지킴] 그림 없는 프레임·자리표시(bgImgEmpty) = 키 0
 * 양성대조: 고치기 전 판(5b1a07b19) 에서 D41 빨강 */
test('D41 프레임 배경 그림 — Figma JSON bgImg·bgSize · goya-asset → data URI · [지킴] 없음·자리표시 = 키 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await page.evaluate((PNG) => { window.electronAPI = { ...(window.electronAPI || {}), assetsReadAsDataUri: async ({ projectId, filename }) => (projectId === 'proj_x' && filename === 'f1.png' ? { ok: true, dataUri: PNG } : { ok: false }) }; }, PNG);
  const ids = await page.evaluate(async (PNG) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); const out = [];
    for (let i = 0; i < 4; i++) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.frame-block:not([data-text-frame])')); await window.addFrameBlock(); out.push([...sec.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !before.has(x)).id); }
    const put = (id, src) => { const f = document.getElementById(id); f.style.backgroundImage = `url('${src}')`; f.dataset.bgImg = src; };
    put(out[0], PNG); document.getElementById(out[0]).dataset.bgSize = 'contain';
    put(out[1], 'goya-asset://proj_x/f1.png');
    const e = document.getElementById(out[3]); e.dataset.bgImg = PNG; e.dataset.bgImgEmpty = '1';
    return out; }, PNG);
  const entry = (id, inlined) => page.evaluate(async ([id, inlined]) => { const j = inlined ? await window.buildFigmaExportJSONInlined(null) : window.buildFigmaExportJSON(null); let hit = null;
    (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit ? JSON.parse(JSON.stringify(hit)) : null; }, [id, inlined]);
  const A = await entry(ids[0]), B = await entry(ids[1], true), C = await entry(ids[2]), D = await entry(ids[3]);
  expect([A?.type, A?.bgImg, A?.bgSize], '★그림 프레임 = bgImg 원문·bgSize').toEqual(['frame', PNG, 'contain']);
  expect(String(B?.bgImg).startsWith('data:image/png;base64,'), `★goya-asset 그림이 data URI 로 안 바뀜: ${String(B?.bgImg).slice(0, 40)}`).toBe(true);
  expect([C?.type, 'bgImg' in (C || {}), 'bgSize' in (C || {})], '[지킴] 그림 없는 프레임 = 키 0').toEqual(['frame', false, false]);
  expect('bgImg' in (D || {}), '[지킴] 자리표시(bgImgEmpty) = 키 0').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 87행 FRAME-BG-CONTAIN-REPEATS-01 — D42 프레임 배경 그림 «Contain» = 그림 하나(지디 261125 · Figma FIT 과 같은 뜻) · Cover 는 옛 그대로
 *   ★캔버스(본체·::before 반투명 길) computed no-repeat · 열기(serialize → applyProjectData) 뒤 그대로 · PNG(CDP) 빨강 넓이 ≈ 그림 하나 · HTML 내보내기 computed no-repeat
 *   [지킴] Cover = repeat 그대로 · 인라인 단축 background 그대로(옛 바이트)
 * 양성대조: _patches/d87-CTL-product.patch(제품 고침 되돌림) ⇒ D42 빨강 */
test('D42 프레임 배경 Contain = 반복 없음(캔버스·::before·열기·PNG·HTML) · [지킴] Cover 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const RED = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';
  const BLUE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC';
  const build = async () => { const errs = await bootApp(page);
    const ids = await page.evaluate(async ([RED, BLUE]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); sec.id = 'sD42'; sec.style.backgroundColor = '#ffffff'; const out = [];
      for (const src of [RED, BLUE, RED]) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.frame-block:not([data-text-frame])')); await window.addFrameBlock();
        const f = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !before.has(x)); f.style.width = '400px'; f.style.height = '100px'; f.style.minHeight = '0px';
        /* prop-frame 그림 고르기와 같은 손(ss-bg-img-input onload) */
        f.style.backgroundImage = `url('${src}')`; f.style.backgroundSize = window.frameBgSize(f); f.style.backgroundPosition = 'center'; f.dataset.bgImg = src; out.push(f.id); }
      return out; }, [RED, BLUE]);
    return { errs, ids }; };
  const { errs, ids } = await build();
  for (const i of [0, 2]) {   /* 패널 «사이즈» = Contain (실 배선) */
    await page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); window.selectBlock(id); window.showFrameProperties(f); }, ids[i]);
    await compTab(page);   // ★기대 바뀜(366 C 차례 5) — 사이즈 = Background 절(Component 열쇠 · 12829) = Component 탭
    await page.selectOption('#ss-bg-size', 'contain');
  }
  await page.evaluate((id) => { const f = document.getElementById(id); f.dataset.bgOpacity = '0.5'; f.style.setProperty('--frame-bg-opacity', '0.5'); f.classList.add('has-bg-opacity'); window.syncFrameBgVars(f); }, ids[2]);   /* ::before 길 — frame-bg.js setFrameBgOpacity 몸통(창에 안 걸림) 그대로 */
  const rep = (ids) => page.evaluate((ids) => ids.map((id) => { const f = document.getElementById(id); return { size: f.dataset.bgSize ?? null, rep: getComputedStyle(f).backgroundRepeat, before: getComputedStyle(f, '::before').backgroundRepeat, rl: f.style.backgroundRepeat }; }), ids);
  const live = await rep(ids);
  const snap = await page.evaluate(() => window.serializeProject());
  /* PNG — 실앱 capture-section-cdp 를 같은 CDP 명령으로 흉내(stroke-std installCdpCapture 와 같은 손) */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  const png = await page.evaluate(async () => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) });
    const url = await window.exportSection(document.getElementById('sD42'), 'png', 860, { returnDataUrl: true }); window.electronAPI = old;
    if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: 'not png' };
    const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let red = 0, blue = 0;
    for (let k = 0; k < d.length; k += 4) { if (d[k] > 200 && d[k + 1] < 60 && d[k + 2] < 60) red++; if (d[k] < 60 && d[k + 1] < 60 && d[k + 2] > 200) blue++; }
    return { red, blue, w: i.width }; });
  /* HTML — 받은 파일을 그대로 다른 탭에 띄워 computed 를 잰다 */
  const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); return null; })]);
  const html = require('fs').readFileSync(await dh.path(), 'utf8');
  const hp = await page.context().newPage();
  await hp.setContent(html, { waitUntil: 'domcontentloaded' });
  const htm = await hp.evaluate((ids) => ids.map((id, i) => { const f = document.getElementById(id); return f ? getComputedStyle(f, i === 2 ? '::before' : null).backgroundRepeat : null; }), ids);   /* 셋째 = ::before 길(본체는 그림 비움) */
  await hp.close();
  /* 열기 — 저장본을 새 부팅에 얹는다 */
  const errs2 = await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
  await page.waitForFunction((id) => !!document.getElementById(id), ids[0]);
  const reopened = await rep(ids);
  console.log('[D42 실측]', JSON.stringify({ live, png, htm, reopened }));
  expect(live.slice(0, 2).map((x) => [x.size, x.rep]), '★캔버스 Contain = no-repeat · [지킴] Cover = repeat(옛 그대로)').toEqual([['contain', 'no-repeat'], [null, 'repeat']]);
  expect(live[2].before, '★반투명(::before) 길 Contain = no-repeat').toBe('no-repeat');
  expect(live.map((x) => x.rl), '★인라인 반복 = Contain 만 no-repeat · [지킴] Cover = 단축 그대로(initial · 옛 바이트) · ::before 길 = 본체 비움').toEqual(['no-repeat', 'initial', '']);
  expect(reopened.slice(0, 2).map((x) => x.rep), '★열기 뒤 그대로').toEqual(['no-repeat', 'repeat']);
  expect(reopened[2].before, '★열기 뒤 ::before 그대로').toBe('no-repeat');
  /* 빨강 프레임 400×100 · Contain = 100×100 하나(≈10000) · 반복이면 ≈40000 · 파랑 Cover 400×100 ≈ 40000 */
  expect(png.red, `★PNG Contain 빨강 = 그림 하나 넓이(${png.red})`).toBeGreaterThan(5000);
  expect(png.red, `★PNG Contain 빨강 = 반복 없음(${png.red})`).toBeLessThan(15000);
  expect(png.blue, `[지킴] PNG Cover 파랑 = 상자 가득(${png.blue})`).toBeGreaterThan(35000);
  expect(htm, '★HTML 내보내기 Contain = no-repeat · [지킴] Cover = repeat · ::before 길 = no-repeat').toEqual(['no-repeat', 'repeat', 'no-repeat']);
  /* Contain → Cover 되돌리면 반복도 돌아온다(우리가 박은 no-repeat 만 걷음) */
  await page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); window.selectBlock(id); window.showFrameProperties(f); }, ids[0]);
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — 다른 블럭(ids[0])을 다시 고르면 탭 = Design(옛 규칙) ⇒ 사이즈(Background 절 · 12829) 누르기 전 다시 Component
  await page.selectOption('#ss-bg-size', 'cover');
  expect(await page.evaluate((id) => { const f = document.getElementById(id); return [f.style.backgroundRepeat, getComputedStyle(f).backgroundRepeat]; }, ids[0]), '★Cover 로 되돌림 = 인라인 반복 걷힘 · repeat').toEqual(['', 'repeat']);
  expect(errs, errs.join(' | ')).toEqual([]);
  expect(errs2, errs2.join(' | ')).toEqual([]);
});
