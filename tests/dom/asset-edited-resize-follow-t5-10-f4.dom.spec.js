/* asset-edited-resize-follow-t5-10-f4 — T5-10 (#296) · 현빈 (가) 채택 · 지디 판 · 탑 261215 · 빨 먼저(앱 0)
 *   편집 들어갔던(그림에 인라인 크기 박힌 · dataset.imgW/X/Y) 에셋의 «틀» 모서리를 끌면 그림도 틀 비율로 같이 커지고/작아진다.
 *   지금(711c61c4e): 그림은 인라인 px 그대로 — 틀만 커지고 그림은 안 따라온다.
 * 칸 (그림 배율 = 틀 가로폭 비율 · A1 모서리도 가로 기준)
 *   A1 새 에셋 → 더블클릭(편집) → Esc → SE 모서리 끌기(틀 비율 그대로 ×1.25) = 그림 w·h 도 ×1.25
 *   ★그림 크기 = «틀 가로폭 비율»로만(현빈 «응» · 지디 · 탑 261215 단언 확정 · «덮는 큰 쪽» 버림)
 *   A2 가로(E 변)만 끌기(SE 를 dy 0 으로 · 에셋엔 E 변 손잡이가 없다) = 그림 가로 = 틀 가로 비율로 · 세로는 그림 가로세로비대로(찌그러짐 0)
 *   A2b 세로(S 변)만 끌기(SE 를 dx 0 으로) = 그림 w·h·x·y × k(k = max(새W/옛W, 새H/옛H) = #273 지디 (가) · 갈음 f9 261219 · 옛 기대 «그대로» 걷음)
 *   A3 편집에서 그림을 옮긴 자리(x·y)도 비율로 따라간다
 *   A4 옛 저장본 꼴(data-img-w/x/y + img 인라인 width/left/top 심은 블럭 · 편집 모드 안 거침) 끌기도 따라온다
 *   A5 [대조] 새 에셋(편집 안 함) 끌기 = 지금처럼 그림이 틀을 채운 채 따라온다(지금 초록)
 *   A6 꽉 찬 에셋(섹션 패딩 40 · 패딩 제외 calc · applyAssetFullBleed) 편집 → Esc → SE +30(dy 0 · 860 캡 넘김) = 틀은 그대로 · 그림 폭 = 틀 그려진 폭(±1)
 *      (s0pos 탐침 t510-bleed-probe · 탑·지디 판 261215 · 87768ab65 빨 «그림만 860» → 7fe57701a 초)
 * 잼: 그림·틀 크기·자리 = getBoundingClientRect ÷ 캔버스 배율(앱이 어떤 꼴로 그리든 «보이는 것»). 저장 값 dataset.imgW 도 보이는 폭과 같아야 한다(다시 열면 그 값으로 그린다).
 * 양성대조: 711c61c4e 에서 A1~A4 빨강(그림 그대로) · A5 초록.
 * 안 잰 것: ⌘Z · 회전된 에셋 · 자유 배치(절대 자리) 에셋 · Shift 끌기 · 실앱(일렉트론).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* 대기는 «조건»으로만(dom-fixed-wait-census). */
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };
const TOL = 2;

/* 틀 400×300 · 그림 원본 400×200(2:1) — 편집 들어가면 그림 400×200 · top 50 */
async function scene(page, { oldSave = false, bleed = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([oldSave, bleed]) => {
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 200; const g = cv.getContext('2d');
    g.fillStyle = '#3366cc'; g.fillRect(0, 0, 400, 200); g.fillStyle = '#cc3333'; g.fillRect(0, 0, 100, 100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sS-in"><div class="gap-block" data-type="gap" style="height:30px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100);
    window.deselectAll?.(); window.selectSection?.(document.getElementById('sS'));
    const before = new Set([...document.querySelectorAll('#canvas .asset-block')].map(e => e.id));
    window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find(e => !before.has(e.id));
    window.setAssetImageFromSrc(ab, cv.toDataURL('image/png'));
    ab.style.width = '400px'; ab.style.height = '300px';
    if (bleed) { window.applyPadXToSection(document.getElementById('sS-in'), 40); ab.dataset.usePadx = 'true'; window.applyAssetFullBleed(ab); }   // 꽉 참(패딩 제외 calc)
    if (oldSave) {   // 옛 저장본 꼴 — data-img-w/x/y + img 인라인(applyImageTransform 이 다시 열 때 심는 꼴 그대로)
      ab.dataset.imgW = '300'; ab.dataset.imgX = '20'; ab.dataset.imgY = '40';
      const img = ab.querySelector('.asset-img');
      Object.assign(img.style, { position: 'absolute', objectFit: 'cover', width: '300px', height: 'auto', left: '20px', top: '40px' });
    }
    window.deselectAll?.();
    return ab.id;
  }, [oldSave, bleed]);
  await page.waitForFunction(() => [...document.querySelectorAll('#sS img')].every(i => i.complete && i.naturalWidth > 0));
  /* 줌 바뀜(애니메이션)이 끝나 보이는 배율 = 적힌 배율일 때까지(r2 에서 0.98 배로 잰 틈) */
  await page.waitForFunction((id) => { const sc = document.getElementById('canvas-scaler'); const z = sc ? parseFloat(sc.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1') : 1;
    const ab = document.getElementById(id); return Math.abs(ab.getBoundingClientRect().width - ab.offsetWidth * z) < 0.5; }, id);
  await f2(page);
  return { errs, id };
}

const center = (page, id) => page.evaluate((id) => { const el = document.getElementById(id); el.scrollIntoView({ block: 'center' });
  const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);

/* 틀·그림 = 레이아웃 px(화면 ÷ 배율) · 그림 자리 = 틀 왼위 기준 */
const geo = (page, id) => page.evaluate((id) => {
  const ab = document.getElementById(id); const img = ab.querySelector('.asset-img');
  const sc = document.getElementById('canvas-scaler'); const z = sc ? parseFloat(sc.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1') : 1;
  const a = ab.getBoundingClientRect(); const i = img.getBoundingClientRect(); const r = (v) => Math.round(v * 10) / 10;
  return { z, fw: r(a.width / z), fh: r(a.height / z), iw: r(i.width / z), ih: r(i.height / z), ix: r((i.left - a.left) / z), iy: r((i.top - a.top) / z),
    dW: ab.dataset.imgW == null ? null : parseFloat(ab.dataset.imgW), dX: ab.dataset.imgX == null ? null : parseFloat(ab.dataset.imgX), dY: ab.dataset.imgY == null ? null : parseFloat(ab.dataset.imgY),
    editing: ab.classList.contains('img-editing') };
}, id);

async function select(page, id) {
  const c = await center(page, id);
  await page.mouse.click(c.x, c.y);
  await until(page, () => !!document.querySelector('.asset-overlay-handle.se'));
  expect(await page.evaluate(() => !!document.querySelector('.asset-overlay-handle.se')), '[전제] 고르면 SE 크기 손잡이').toBe(true);
}

async function editAndEsc(page, id, move) {
  const c = await center(page, id);
  await page.mouse.click(c.x, c.y); await until(page, (id) => document.getElementById(id).classList.contains('selected'), id);
  await page.mouse.dblclick(c.x, c.y); await until(page, (id) => document.getElementById(id).classList.contains('img-editing'), id);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('img-editing'), id), '[전제] 더블클릭으로 편집 모드').toBe(true);
  if (move) {   // 편집 안에서 그림 끌어 옮기기(가운데 자석 피하는 거리)
    const g = await geo(page, id);
    const a = await page.evaluate((id) => { const r = document.getElementById(id).querySelector('.asset-img').getBoundingClientRect(); return { x: r.left + r.width * 0.3, y: r.top + r.height * 0.3 }; }, id);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + move.dx * g.z * k / 8, a.y + move.dy * g.z * k / 8);
    await page.mouse.up(); await f2(page);
  }
  await page.keyboard.press('Escape');
  await until(page, (id) => !document.getElementById(id).classList.contains('img-editing'), id);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('img-editing'), id), '[전제] Esc 로 편집 끝').toBe(false);
}

async function dragSE(page, dx, dy) {   // dx·dy = 레이아웃 px
  const h = await page.evaluate(() => { const e = document.querySelector('.asset-overlay-handle.se'); const r = e.getBoundingClientRect();
    const sc = document.getElementById('canvas-scaler'); const z = sc ? parseFloat(sc.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1') : 1;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, z }; });
  await page.mouse.move(h.x, h.y); await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(h.x + dx * h.z * k / 10, h.y + dy * h.z * k / 10);
  await page.mouse.up(); await f2(page);
}

const near = (a, b) => Math.abs(a - b) <= TOL;

test('A1 편집 → Esc → SE 끌기(틀 ×1.25) = 그림 w·h 도 ×1.25', async ({ page }) => {
  const { errs, id } = await scene(page);
  await editAndEsc(page, id);
  await select(page, id);
  const g0 = await geo(page, id);
  expect(g0.dW, '[전제] 편집 들어갔던 에셋 = dataset.imgW 박힘').not.toBeNull();
  expect([g0.fw, g0.fh], '[전제] 틀 400×300').toEqual([400, 300]);
  await dragSE(page, 100, 75);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 500×375 로 컸다').toEqual([500, 375]);
  const s = g1.fw / g0.fw;
  expect({ iw: near(g1.iw, g0.iw * s), ih: near(g1.ih, g0.ih * s) }, `그림이 틀 비율(×${s})로 안 따라왔다 · 전 ${g0.iw}×${g0.ih} → 후 ${g1.iw}×${g1.ih} (기대 ${g0.iw * s}×${g0.ih * s})`).toEqual({ iw: true, ih: true });
  expect(near(g1.dW, g1.iw), `저장 값 dataset.imgW(${g1.dW}) ≠ 보이는 그림 폭(${g1.iw}) — 다시 열면 옛 크기`).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A2 가로만 끌기(SE · dy 0) = 그림 가로 = 틀 가로 비율 · 찌그러짐 0', async ({ page }) => {
  const { errs, id } = await scene(page);
  await editAndEsc(page, id);
  await select(page, id);
  const g0 = await geo(page, id);
  await dragSE(page, 100, 0);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 500×300(가로만)').toEqual([500, 300]);
  const s = g1.fw / g0.fw;   // 틀 가로폭 비율만(탑 261215 확정)
  expect({ iw: near(g1.iw, g0.iw * s), ih: near(g1.ih, g0.ih * s) }, `그림이 틀 가로 비율(×${s})로 안 따라왔다 · 전 ${g0.iw}×${g0.ih} → 후 ${g1.iw}×${g1.ih} (기대 ${g0.iw * s}×${g0.ih * s})`).toEqual({ iw: true, ih: true });
  expect(Math.abs(g1.iw / g1.ih - g0.iw / g0.ih) <= 0.02, `그림 가로세로비가 바뀌었다(찌그러짐) · 전 ${g0.iw / g0.ih} → 후 ${g1.iw / g1.ih}`).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A2b 세로만 끌기(SE · dx 0) = 그림 w·h·x·y × k(#273 max)', async ({ page }) => {
  const { errs, id } = await scene(page);
  await editAndEsc(page, id);
  await select(page, id);
  const g0 = await geo(page, id);
  await dragSE(page, 0, 75);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 400×375(세로만)').toEqual([400, 375]);
  const k = Math.max(g1.fw / g0.fw, g1.fh / g0.fh);   // #273 지디 (가) — 세로만 = 새H/옛H
  expect({ iw: near(g1.iw, g0.iw * k), ih: near(g1.ih, g0.ih * k), ix: near(g1.ix, g0.ix * k), iy: near(g1.iy, g0.iy * k) }, `세로만 끌기 = 그림 × k(${k.toFixed(3)}) · 전 ${g0.iw}×${g0.ih} (${g0.ix},${g0.iy}) → 후 ${g1.iw}×${g1.ih} (${g1.ix},${g1.iy})`).toEqual({ iw: true, ih: true, ix: true, iy: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A3 편집으로 옮긴 그림 자리(x·y)도 틀 비율로 따라간다', async ({ page }) => {
  const { errs, id } = await scene(page);
  await editAndEsc(page, id, { dx: -60, dy: 30 });
  await select(page, id);
  const g0 = await geo(page, id);
  expect(Math.abs(g0.ix) > 20 && Math.abs(g0.iy - 50) > 10, `[전제] 편집에서 그림을 옮겼다(x ${g0.ix} · y ${g0.iy})`).toBe(true);
  await dragSE(page, 100, 75);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 500×375').toEqual([500, 375]);
  const s = g1.fw / g0.fw;
  expect({ ix: near(g1.ix, g0.ix * s), iy: near(g1.iy, g0.iy * s), iw: near(g1.iw, g0.iw * s) }, `옮긴 자리·크기가 비율(×${s})로 안 따라왔다 · 전 (${g0.ix},${g0.iy}) ${g0.iw} → 후 (${g1.ix},${g1.iy}) ${g1.iw}`).toEqual({ ix: true, iy: true, iw: true });
  expect({ dX: near(g1.dX, g1.ix), dY: near(g1.dY, g1.iy) }, `저장 값 imgX/Y(${g1.dX},${g1.dY}) ≠ 보이는 자리(${g1.ix},${g1.iy})`).toEqual({ dX: true, dY: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A4 옛 저장본 꼴(data-img-w/x/y + img 인라인) 끌기도 따라온다', async ({ page }) => {
  const { errs, id } = await scene(page, { oldSave: true });
  await select(page, id);
  const g0 = await geo(page, id);
  expect([g0.iw, g0.ix, g0.iy, g0.dW], '[전제] 옛 꼴: 그림 폭 300 · 자리 (20,40) · dataset.imgW 300').toEqual([300, 20, 40, 300]);
  await dragSE(page, 100, 75);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 500×375').toEqual([500, 375]);
  const s = g1.fw / g0.fw;
  expect({ iw: near(g1.iw, g0.iw * s), ih: near(g1.ih, g0.ih * s), ix: near(g1.ix, g0.ix * s), iy: near(g1.iy, g0.iy * s) }, `옛 저장본 그림이 비율(×${s})로 안 따라왔다 · 전 ${g0.iw}×${g0.ih} (${g0.ix},${g0.iy}) → 후 ${g1.iw}×${g1.ih} (${g1.ix},${g1.iy})`).toEqual({ iw: true, ih: true, ix: true, iy: true });
  expect(near(g1.dW, g1.iw), `저장 값 dataset.imgW(${g1.dW}) ≠ 보이는 그림 폭(${g1.iw})`).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A5 [대조] 새 에셋(편집 안 함) 끌기 = 그림이 틀을 채운 채 따라온다', async ({ page }) => {
  const { errs, id } = await scene(page);
  await select(page, id);
  const g0 = await geo(page, id);
  expect(g0.dW, '[전제] 편집 안 한 에셋 = dataset.imgW 없음').toBeNull();
  await dragSE(page, 100, 75);
  const g1 = await geo(page, id);
  expect([g1.fw, g1.fh], '[전제] 틀 500×375').toEqual([500, 375]);
  expect({ iw: near(g1.iw, g1.fw), ih: near(g1.ih, g1.fh), ix: near(g1.ix, 0), iy: near(g1.iy, 0) }, `새 에셋 그림이 틀을 안 채운다 · 틀 ${g1.fw}×${g1.fh} · 그림 ${g1.iw}×${g1.ih} (${g1.ix},${g1.iy})`).toEqual({ iw: true, ih: true, ix: true, iy: true });
  expect(g1.dW, '편집 안 한 에셋에 dataset.imgW 가 생겼다').toBeNull();
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A6 꽉 찬 에셋(패딩 제외 calc) 편집 → Esc → SE +30(캡 넘김) = 틀 그대로 · 그림 폭 = 틀 그려진 폭', async ({ page }) => {
  const { errs, id } = await scene(page, { bleed: true });
  await editAndEsc(page, id);
  await select(page, id);
  const g0 = await geo(page, id);
  expect(Math.abs(g0.iw - g0.fw) <= 1, `[전제] 편집 들어간 그림 폭 = 틀 폭(${g0.iw} vs ${g0.fw})`).toBe(true);
  await dragSE(page, 30, 0);
  const g1 = await geo(page, id);
  expect(g1.fw, `[전제] 캡 넘겨 끌어도 꽉 찬 틀 폭 그대로(${g0.fw})`).toBe(g0.fw);
  expect(Math.abs(g1.iw - g1.fw) <= 1, `그림 폭(${g1.iw})이 틀 그려진 폭(${g1.fw})과 다르다 · 전 그림 ${g0.iw} · dataset.imgW ${g1.dW}`).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
