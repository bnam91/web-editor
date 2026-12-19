/* asset-273-two-assets-f9 — #273 T3-15590-10 빨 먼저(현빈 원문 · 탑 261219 · f9 시험 손 · 고칠 손 s0pos(옛 고침 701a05880 이어감) · 앱 0 · 바탕 train c570b2e2d)
 *   원문 «ab_44q60_v3aa0vr 는 모서리 핸들 당기면 스케일 조절 되는데, ★ab_44q60_sfb9mfs 는 안 됨» = 두 에셋 차이 → 한 섹션에 두 에셋 나란히 · 같은 모서리 끌기
 *     v3 꼴 = 편집 안 든 에셋(그림 = 틀 채움) · sf 꼴 = 편집 든 에셋(dataset.imgW/X/Y + 그림 인라인 px · f4 asset-273-crop-maxk R1 꼴 전폭 305×150 · imgW 305 · 0,0)
 *   규칙(지디 (가)): 편집 든 에셋 틀 끌기 = 그림 배율 k = max(새W/옛W, 새H/옛H) · imgW·X·Y 같은 k → 그림이 틀을 덮음 · 크롭 왼위 비율 같음
 *   P1 SE 세로만 +100 · P2 SE 대각 +60·+100(⇧ 없음) — 칸마다: [지킴] v3 = 그림이 틀 덮음 · [빨] sf = 그림이 틀 덮음 + w·h·x·y = 옛 × k(±1) + 크롭 왼위 같음(±1%)
 * 잼: 틀·그림 = rect ÷ 배율 · 고정 대기 0(조건만 · census W1) · 안 잰 것: N·W 손잡이 · 회전 · ⌘Z · 실앱
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 200; const g = cv.getContext('2d'); g.fillStyle = '#3366cc'; g.fillRect(0, 0, 400, 200); g.fillStyle = '#cc3333'; g.fillRect(0, 0, 100, 100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sS-in"><div class="gap-block" data-type="gap" style="height:30px"></div></div></div>');
    window.rebindAll?.(); window.applyZoom?.(100);
    const out = [];
    for (const edited of [false, true]) {
      window.deselectAll?.(); window.selectSection?.(document.getElementById('sS'));
      const before = new Set([...document.querySelectorAll('#canvas .asset-block')].map((e) => e.id)); window.addAssetBlock();
      const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !before.has(e.id)); window.setAssetImageFromSrc(ab, cv.toDataURL('image/png'));
      ab.style.width = '305px'; ab.style.height = '150px';
      if (edited) { ab.dataset.imgW = '305'; ab.dataset.imgX = '0'; ab.dataset.imgY = '0';
        Object.assign(ab.querySelector('.asset-img').style, { position: 'absolute', objectFit: 'cover', width: '305px', height: 'auto', left: '0px', top: '0px' }); }
      out.push(ab.id);
    }
    window.deselectAll?.(); return { v3: out[0], sf: out[1] };
  });
  await page.waitForFunction(() => [...document.querySelectorAll('#sS img')].every((i) => i.complete && i.naturalWidth > 0));
  await waitZoomSettled(page, 100); await f2(page);
  return { errs, ids };
}
const geo = (page, id) => page.evaluate((id) => {
  const ab = document.getElementById(id), img = ab.querySelector('.asset-img'); const a = ab.getBoundingClientRect(), i = img.getBoundingClientRect(), z = a.width / ab.offsetWidth, r = (v) => Math.round(v * 10) / 10;
  return { fw: r(a.width / z), fh: r(a.height / z), iw: r(i.width / z), ih: r(i.height / z), ix: r((i.left - a.left) / z), iy: r((i.top - a.top) / z) };
}, id);
async function select(page, id) {
  const c = await page.evaluate((id) => { const el = document.getElementById(id); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
  await page.mouse.click(c[0], c[1]);
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.classList.contains('selected') && !!document.querySelector('.asset-overlay-handle.se'), id), { message: '[전제] 고르면 SE 손잡이' }).toBe(true);
  await f2(page);
}
const STEPS = 10;   // 끌기 마디 수(화면 px 아님 · census Z3)
async function dragSE(page, dx, dy) {
  const h = await page.evaluate(() => { const r = document.querySelector('.asset-overlay-handle.se').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(h[0], h[1]); await page.mouse.down();
  for (let k = 1; k <= STEPS; k++) await page.mouse.move(h[0] + dx * k / STEPS, h[1] + dy * k / STEPS);
  await page.mouse.up(); await f2(page);
}
const covers = (g) => g.ix <= 1 && g.iy <= 1 && g.ix + g.iw >= g.fw - 1 && g.iy + g.ih >= g.fh - 1;
const near = (a, b) => Math.abs(a - b) <= 1;

for (const [name, dx, dy] of [['P1 SE 세로만 +100', 0, 100], ['P2 SE 대각 +60·+100', 60, 100]]) {
  test(`${name} — [지킴] 편집 안 든 에셋(v3 꼴) 덮음 · [빨] #273 편집 든 에셋(sf 꼴) 덮음 + 배율 k = max`, async ({ page }) => {
    const { errs, ids } = await scene(page);
    const res = {};
    for (const k of ['v3', 'sf']) {
      await select(page, ids[k]);
      const g0 = await geo(page, ids[k]);
      await dragSE(page, dx, dy);
      const g1 = await geo(page, ids[k]);
      expect([g1.fw, g1.fh], `[전제] ${k} 틀 = ${305 + dx}×${150 + dy}`).toEqual([305 + dx, 150 + dy]);
      const kk = Math.max(g1.fw / g0.fw, g1.fh / g0.fh);
      res[k] = { g0, g1, kk };
      await page.evaluate(() => window.deselectAll?.()); await f2(page);
    }
    expect(covers(res.v3.g1), `[지킴] v3 꼴(편집 안 든) 그림이 틀 덮음 · ${JSON.stringify(res.v3.g1)}`).toBe(true);
    const { g0, g1, kk } = res.sf;
    const tl0 = [-g0.ix / g0.iw, -g0.iy / g0.ih], tl1 = [-g1.ix / g1.iw, -g1.iy / g1.ih];
    expect.soft(covers(g1), `★#273 sf 꼴(편집 든) 그림이 틀 덮음 · 그림 ${g1.iw}×${g1.ih} @ ${g1.ix},${g1.iy} · 틀 ${g1.fw}×${g1.fh}`).toBe(true);
    expect.soft({ iw: near(g1.iw, g0.iw * kk), ih: near(g1.ih, g0.ih * kk), ix: near(g1.ix, g0.ix * kk), iy: near(g1.iy, g0.iy * kk) },
      `★sf 그림 w·h·x·y = 옛 × k(${kk.toFixed(3)}) · 전 ${g0.iw}×${g0.ih} (${g0.ix},${g0.iy}) → 후 ${g1.iw}×${g1.ih} (${g1.ix},${g1.iy})`).toEqual({ iw: true, ih: true, ix: true, iy: true });
    expect.soft(Math.abs(tl0[0] - tl1[0]) <= 0.01 && Math.abs(tl0[1] - tl1[1]) <= 0.01, '★sf 크롭 왼위 비율 같음(±1%)').toBe(true);
    expect.soft(errs, errs.join('\n')).toEqual([]);
  });
}
