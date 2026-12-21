/* section-fkey-264-g1-oldsave-f4 — #264 섹션 F 핫키 G1 옛 저장 지킴(지디 ⓐ · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 typo tp/0915-fkey-264-typo b749e0b69)
 *   G1 [지킴] 옛 저장 = localStorage section-fkey-map 에 한 섹션 두 키({"1":"s2","2":"s2"}) 넣고 «열기»(레이어 패널·섹션 패널 다시 그림 · 두 섹션 고름)
 *     → 저장값 무변(바이트) · F1·F2 둘 다 s2 로 이동(캔버스 위 40px 근처)
 *     s2 를 쓴 까닭 = 첫 섹션 s1 은 맨 위라 «이동했나»가 안 갈림(C1 과 같은 꼴)
 *   양성대조 = FK_G1_MIMIC=1 이면 «열 때 한 키로 줄이는» 꼴을 시험 안에서 흉내({"2":"s2"} 로 줄임) → 바이트·F1 이동 빨(커밋 글에 근거)
 *   안 잰 것: 앱 다시 띄우기(page reload) 뒤 열기 · 다른 페이지 섹션 키.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };
/* 섹션 둘(s1·s2) · section-fkey-map 비움 · 이스터에그(fkeyHotkeys) 기본 켬 · s1 고름 */
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    localStorage.removeItem('section-fkey-map');
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (const id of ['s1', 's2']) { const s = await window.addSection(); s.id = id; window.selectSection(s); window.addTextBlock('body'); window.addGapBlock?.(); }
    window.deselectAll(); window.selectSection(document.getElementById('s1')); window.buildLayerPanel?.(); document.activeElement?.blur?.();
  });
  await f2(page);
  return errs;
}
const map = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('section-fkey-map') || '{}'));
const pick = async (page, id) => { await page.evaluate((id) => { window.deselectAll(); window.selectSection(document.getElementById(id)); window.buildLayerPanel?.(); document.activeElement?.blur?.(); }, id); await f2(page); };
/* F 딱지 = 글이 정확히 «F1»~«F9» 인 요소(잎) */
const badges = (page, rootSel) => page.evaluate((rootSel) => [...document.querySelectorAll(rootSel + ' *')].filter((e) => !e.children.length && /^F[1-9]$/.test(e.textContent.trim()) && e.offsetParent).map((e) => e.textContent.trim()), rootSel);
const layerRowBadges = (page, secId) => page.evaluate((secId) => { const name = document.getElementById(secId)?.dataset.name || '';
  const h = [...document.querySelectorAll('.layer-section-header')].find((x) => x._block === document.getElementById(secId) || x.dataset.id === secId || x.closest('[data-section-id]')?.dataset.sectionId === secId) || [...document.querySelectorAll('.layer-section-header')][['s1', 's2'].indexOf(secId)];
  return h ? [...h.querySelectorAll('*')].filter((e) => !e.children.length && /^F[1-9]$/.test(e.textContent.trim())).map((e) => e.textContent.trim()) : null; }, secId);
const OLD = '{"1":"s2","2":"s2"}';
const jumpTo = async (page, key, id) => { await page.evaluate(() => { document.getElementById('canvas-wrap').scrollTop = 0; }); await f2(page);
  await page.keyboard.press(key);
  await until(page, (id) => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById(id).getBoundingClientRect(); return Math.abs((s.top - w.top) - 40) <= 6; }, id);
  return page.evaluate((id) => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById(id).getBoundingClientRect(); return Math.round(s.top - w.top); }, id); };
test('G1 [지킴] 옛 저장 한 섹션 두 키 = 열어도 저장 바이트 그대로 · F1·F2 둘 다 그 섹션으로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(([v, mimic]) => { localStorage.setItem('section-fkey-map', v); if (mimic) localStorage.setItem('section-fkey-map', '{"2":"s2"}'); }, [OLD, process.env.FK_G1_MIMIC === '1']);
  for (const id of ['s2', 's1']) await pick(page, id);   // 열기 = 섹션 패널·레이어 패널 다시 그림
  const raw0 = await page.evaluate(() => localStorage.getItem('section-fkey-map'));
  const o1 = await jumpTo(page, 'F1', 's2'); await pick(page, 's1'); const o2 = await jumpTo(page, 'F2', 's2');
  const raw1 = await page.evaluate(() => localStorage.getItem('section-fkey-map'));
  expect({ open: raw0, after: raw1, f1: Math.abs(o1 - 40) <= 6, f2: Math.abs(o2 - 40) <= 6 }, `#264 G1 옛 저장 한 섹션 두 키(F1 → s2 위 ${o1}px · F2 → ${o2}px)`).toEqual({ open: OLD, after: OLD, f1: true, f2: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
