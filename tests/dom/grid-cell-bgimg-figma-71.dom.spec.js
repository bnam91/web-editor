/* grid-cell-bgimg-figma-71.dom.spec.js — 0.9.14 71행 FIGMA-FRAME-BG-IMAGE-MISSING-01 의 그리드 칸 몫(태양 a4c5dfab1 _frameBlock 과 같은 식 · 대성 몫).
 * 그리드 칸·호스트 노드는 export-figma-json.js _gridHostBlock 이 직접 짓는다(_frameBlock 안 탐) → 같은 두 키(bgImg 원문 · bgSize)를 싣는다.
 * 칸: G1 그림 칸 = bgImg 원문·bgSize · G2 goya-asset → Inlined 후처리 data URI · G3 [지킴] 그림 없는 칸·자리표시(bgImgEmpty) = 키 0(옛 바이트)
 * 양성대조 = 고치기 전 판(d94226c99) G1·G2 빨강. 렌더러 그림 칠은 태양 a4c5dfab1 frame 갈래(칸도 type 'frame'). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

test('G1~G3 그리드 칸 배경 그림 — Figma JSON bgImg·bgSize · goya-asset → data URI · [지킴] 없음·자리표시 = 키 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await page.evaluate((PNG) => { window.electronAPI = { ...(window.electronAPI || {}), assetsReadAsDataUri: async ({ projectId, filename }) => (projectId === 'proj_x' && filename === 'f1.png' ? { ok: true, dataUri: PNG } : { ok: false }) }; }, PNG);
  const ids = await page.evaluate(async (PNG) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const h = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, cellPad: 12 }));
    const k = [...h.children].filter((x) => x.dataset.gridCell === 'true').map((x) => x.id);
    const put = (id, src) => { const f = document.getElementById(id); f.style.backgroundImage = `url('${src}')`; f.dataset.bgImg = src; };
    put(k[0], PNG); document.getElementById(k[0]).dataset.bgSize = 'contain';
    put(k[1], 'goya-asset://proj_x/f1.png');
    const e = document.getElementById(k[3]); e.dataset.bgImg = PNG; e.dataset.bgImgEmpty = '1';
    return k;
  }, PNG);
  const entry = (id, inlined) => page.evaluate(async ([id, inlined]) => { const j = inlined ? await window.buildFigmaExportJSONInlined(null) : window.buildFigmaExportJSON(null); let hit = null;
    (function walk(o) { if (!o || typeof o !== 'object' || hit) return; if (o.id === id && o.type) { hit = o; return; } Object.values(o).forEach(walk); })(j); return hit ? JSON.parse(JSON.stringify(hit)) : null; }, [id, inlined]);
  const A = await entry(ids[0]), B = await entry(ids[1], true), C = await entry(ids[2]), D = await entry(ids[3]);
  expect([A?.type, A?.bgImg, A?.bgSize], 'G1 그림 칸 = bgImg 원문·bgSize').toEqual(['frame', PNG, 'contain']);
  expect(String(B?.bgImg).startsWith('data:image/png;base64,'), `G2 goya-asset 그림이 data URI 로 안 바뀜: ${String(B?.bgImg).slice(0, 40)}`).toBe(true);
  expect([C?.type, 'bgImg' in (C || {}), 'bgSize' in (C || {})], 'G3 [지킴] 그림 없는 칸 = 키 0').toEqual(['frame', false, false]);
  expect('bgImg' in (D || {}), 'G3 [지킴] 자리표시(bgImgEmpty) = 키 0').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
