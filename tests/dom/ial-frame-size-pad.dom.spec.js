/* ial-frame-size-pad.dom.spec.js — 0.9.14 62행 IAL-FRAME-SIZE-PAD-01 (미카사 IAL 1회차 S2-2 · S2-5 · 지디 배정 · 기준 = Figma 11505)
 * 판: 섹션 860(좌우 패딩 72) 안 Frame F = Stack · 600×300 · 좌우 패딩 20 · 안 F1·F2 = 100×100 사각(도형 프레임) 흐름 자식.
 *  ① 너비 800 → ★현빈 11762 «(나)»: 섹션 바로 아래 프레임은 섹션 안쪽 폭(716)에서 멈춤 · 숫자 칸 = 저장 폭 = 보이는 폭 = 716(숨은 800 없음) · 자식은 안 줄어듦
 *  ② 패딩은 «내용 칸»만 줄인다 · 고정 폭 자식 = 그대로 · 채움(Fill) 자식만 남은 칸에 맞춤
 * 손 = 패널 칸(#ss-width-num · #ss-height-num · #ss-padx-num · #ss-to-stack-btn) — page.fill / page.click.
 * 판 깔기(섹션·프레임·사각 둘의 첫 자리)만 evaluate — 재는 축(폭·패딩)은 손으로만.
 * 저장→다시 열기 = serializeProject → applyProjectData(열기 입구 · 다른 spec 과 같은 두 줄).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js ial-frame-size-pad --workers=2 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미

async function pickFrame(page) {   // 드릴인 피함 — 고른 프레임을 다시 누르면 자식을 고른다
  await page.evaluate(() => window.deselectAll?.());
  await page.click('#sF', { timeout: 2500, position: { x: 5, y: 5 } });
}
const READ = () => {
  const F = document.getElementById('sF'); const fr = F.getBoundingClientRect(); const z = fr.width / F.offsetWidth || 1;
  const cs = getComputedStyle(F);
  const kid = (id) => { const k = document.getElementById(id); return k ? Math.round(k.getBoundingClientRect().width / z) : null; };
  return {
    F: Math.round(fr.width / z), field: document.getElementById('ss-width-num')?.value ?? null, dataW: F.dataset.width ?? null, styleW: F.style.width,
    content: Math.round(F.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)),
    F1: kid('F1'), F2: kid('F2'),
    fill: [...F.children].filter((k) => k.dataset.stackW == null).map((k) => Math.round(k.getBoundingClientRect().width / z)),
  };
};
const read = (page) => page.evaluate(READ);
const reopen = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
const setW = async (page, v) => { await page.fill('#ss-width-num', String(v)); await page.press('#ss-width-num', 'Enter'); };
const setPad = async (page, v) => { await page.fill('#ss-padx-num', String(v)); await page.press('#ss-padx-num', 'Enter'); };

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sS"><div class="section-hitzone"></div><div class="section-inner" id="sS-in"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.state.pageSettings.padX = 72; window.applyPageSettings();
    const S = document.getElementById('sS'); window.selectSection(S); window.addFrameBlock();
    [...S.querySelectorAll('.frame-block:not([data-text-frame])')].pop().id = 'sF';
  });
  await pickFrame(page);
  await setW(page, 600); await page.fill('#ss-height-num', '300'); await page.press('#ss-height-num', 'Enter');
  await page.evaluate(() => {   // 사각 둘을 F 안에(들어간 상태 = 자식) — 첫 자리 100×100 · 위아래로
    const F = document.getElementById('sF');
    for (const i of [1, 2]) {
      const before = new Set(F.children); window._activeFrame = F; window._enteredFrame = F; F.classList.add('frame-entered');
      window.addShapeBlock('rectangle');
      const el = [...F.children].filter((x) => !before.has(x)).pop(); el.id = 'F' + i;
      Object.assign(el.style, { width: '100px', height: '100px', minHeight: '100px', left: '20px', top: (i === 1 ? 20 : 140) + 'px' });
      el.dataset.width = '100'; el.dataset.height = '100';
    }
  });
  await pickFrame(page);
  await setPad(page, 20);
  /* ★기대 바뀜(0.9.14 탭 나눔 · 프레임 Type 띠 «Layout mode» = sec('kind')(prop-frame.js:553) = Component(_panel-frame.js _isCompKey kind) · 탑 가름): 단추 앞 Component 탭(Design 숨음 + Component 보이고 눌림) → 누른 뒤 Design(재는 폭·패딩 = Design 그대로) */
  await (await showComp(page, '#ss-to-stack-btn', { what: '프레임 Layout mode «Stack»(Type 띠 · Component)' })).click();
  await rpTab(page, 'design');
  await pickFrame(page);
  const pre = await read(page);
  expect(pre.F, '전제: F 화면 폭 600').toBe(600);
  expect(pre.content, '전제: 내용 칸 = 600 − 2·20').toBe(560);
  expect(await page.evaluate(() => [document.getElementById('sF').dataset.freeLayout ?? null, !!document.querySelector('#F1 > .shape-block')]), '전제: F = stack · F1 = 사각(도형 프레임)').toEqual([null, true]);
  console.log('[전제 stack·pad20]', JSON.stringify(pre));
  return pre;
}

const SEC = { F: 716, field: '716', dataW: '716', styleW: '716px', F1: 100, F2: 100 };   // 섹션 860 − 2·72 · 현빈 11762 (나)
const pick = (r) => ({ F: r.F, field: r.field, dataW: r.dataW, styleW: r.styleW, F1: r.F1, F2: r.F2 });
test('A1 ① 너비 800 → 섹션 폭 716 에서 멈춤 · 칸 = 저장 = 화면 = 716 · F1·F2 100 그대로 · 저장→다시 열기 뒤도 하나(현빈 11762 (나))', async ({ page }) => {
  await scene(page);
  await setW(page, 800);
  const r = await read(page);
  console.log('[A1 w800]', JSON.stringify(r));
  expect(pick(r)).toEqual(SEC);
  await reopen(page); await pickFrame(page);
  const o = await read(page);
  console.log('[A1 다시 열기]', JSON.stringify(o));
  expect(pick(o)).toEqual(SEC);
});

test('A2 ① 너비 800 → 700 → 600 — 800 은 716 에서 멈춤 · 700·600 은 그대로 · 자식 100 그대로(누적 줄어듦 없음 · 현빈 11762 (나))', async ({ page }) => {
  await scene(page);
  const seen = [];
  for (const w of [800, 700, 600]) { await setW(page, w); const r = await read(page); seen.push({ w, F: r.F, field: r.field, dataW: r.dataW, F1: r.F1, F2: r.F2 }); }
  console.log('[A2]', JSON.stringify(seen));
  expect(seen).toEqual([{ w: 800, F: 716, field: '716', dataW: '716', F1: 100, F2: 100 }, { w: 700, F: 700, field: '700', dataW: '700', F1: 100, F2: 100 },
    { w: 600, F: 600, field: '600', dataW: '600', F1: 100, F2: 100 }]);
});

test('A3 ① 오른쪽 손잡이(se)로 섹션 밖까지 끌어도 716 에서 멈춤 · 칸 = 저장 = 716 · 자식 100(지디 확정 · 현빈 11762 (나))', async ({ page }) => {
  await scene(page);
  const f2 = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .ss-resize-handle.se'));
  const h = await page.evaluate(() => { const r = document.querySelector('#ss-handles-overlay .ss-resize-handle.se').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await page.mouse.move(h[0], h[1]); await page.mouse.down();
  await page.mouse.move(h[0] + 200, h[1], { steps: 10 }); await page.mouse.up(); await f2();
  const r = await read(page);
  console.log('[A3 끌기 +200]', JSON.stringify(r));
  expect(pick(r)).toEqual(SEC);
});

test('A4 ① 섹션 좌우 패딩 200 으로 바꾼 뒤 다시 고름 → 칸 상한 = 새 안쪽 460 · 800 쳐도 460 에서 멈춤(칸 = data-width = style.width = 화면 · 지디 덧 · 현빈 11762 (나))', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { window.state.pageSettings.padX = 200; window.applyPageSettings(); });   // 판 바꿈(섹션 패딩) — 재는 축(폭)은 손으로
  await pickFrame(page);
  const inner = await page.evaluate(() => { const si = document.querySelector('#sS .section-inner'); const cs = getComputedStyle(si); return Math.round(si.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); });
  expect(inner, '전제: 섹션 안쪽 = 860 − 2·200').toBe(460);
  expect(await page.evaluate(() => document.getElementById('ss-width-num')?.max), '칸 상한 = 새 안쪽 폭').toBe('460');
  await setW(page, 800);
  const r = await read(page);
  console.log('[A4 pad200 · w800]', JSON.stringify(r));
  expect(pick(r)).toEqual({ F: 460, field: '460', dataW: '460', styleW: '460px', F1: 100, F2: 100 });
});

test('B1 ② 패딩 60 → F1·F2 100 그대로 · 내용 칸만 600 − 120 = 480 · 다시 열기 뒤도 하나', async ({ page }) => {
  await scene(page);
  await setPad(page, 60);
  const r = await read(page);
  console.log('[B1 pad60]', JSON.stringify(r));
  expect({ F: r.F, content: r.content, F1: r.F1, F2: r.F2 }).toEqual({ F: 600, content: 480, F1: 100, F2: 100 });
  await reopen(page); await pickFrame(page);
  const o = await read(page);
  expect({ F: o.F, content: o.content, F1: o.F1, F2: o.F2 }).toEqual({ F: 600, content: 480, F1: 100, F2: 100 });
});

test('B2 ② (음성대조) 채움 자식(stackW 없음)은 남은 칸에 맞춤 — pad 20 = 560 · pad 60 = 480', async ({ page }) => {
  const pre = await scene(page);
  expect(pre.fill.length, '전제: 채움 자식이 있다').toBeGreaterThan(0);
  expect(pre.fill.every((w) => w === 560), `pad20 채움 = 560 · 잰 값 ${pre.fill}`).toBe(true);
  await setPad(page, 60);
  const r = await read(page);
  expect(r.fill.every((w) => w === 480), `pad60 채움 = 480 · 잰 값 ${r.fill}`).toBe(true);
});
