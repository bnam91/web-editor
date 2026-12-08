/* frame-bg-pos-figma.dom.spec.js — 0.9.13 288 FIGMA-FRAME-BG-IMAGE-POS-01 · 내보내기 쪽: 끌어 옮긴 프레임 배경(dataset.bgPos px)이 Figma JSON 프레임 노드에 bgPos 로 · 편집 안 한 프레임은 키 없음(옛 바이트)
 * «배경이미지 편집»이 남기는 값 = image-handling.js:1406·1502 의 host.dataset.bgPos / bgSize «Npx Npx» — 그 꼴을 그대로 넣고 잰다(끌기 손은 그 시험 몫).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAFklEQVR42mP8z8DwnwEJMDGgAcQAAAPMAQ/4QOMDAAAAAElFTkSuQmCC';
test('B1 편집한 프레임 = bgPos·bgSize px 가 JSON 에 · 편집 안 한 프레임 = bgPos 키 없음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async (src) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sB" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="frame-block" id="fEd" data-free-layout="true" style="position:relative;width:400px;height:200px;margin:0 auto"></div>
      <div class="gap-block" data-type="gap" style="height:20px"></div>
      <div class="frame-block" id="fNo" data-free-layout="true" style="position:relative;width:400px;height:200px;margin:0 auto"></div></div></div>`);
    for (const id of ['fEd', 'fNo']) { const f = document.getElementById(id); f.dataset.bgImg = src; f.style.backgroundImage = `url('${src}')`; f.style.backgroundSize = 'cover'; }
    const e = document.getElementById('fEd'); e.dataset.bgSize = '800px 400px'; e.dataset.bgPos = '-200px -100px'; e.style.backgroundSize = '800px 400px'; e.style.backgroundPosition = '-200px -100px';
    window.rebindAll?.();
    const nodes = {}; const walk = (n) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(walk); if (n.id === 'fEd' || n.id === 'fNo') nodes[n.id] = n; Object.values(n).forEach(walk); };
    walk(window.buildFigmaExportJSON());
    const pick = (n) => n && { bgImg: !!n.bgImg, bgSize: n.bgSize ?? null, hasPos: 'bgPos' in n, bgPos: n.bgPos ?? null };
    return { ed: pick(nodes.fEd), no: pick(nodes.fNo) };
  }, PNG);
  console.log('[B1]', JSON.stringify(r));
  expect(r.ed, '편집한 프레임').toEqual({ bgImg: true, bgSize: '800px 400px', hasPos: true, bgPos: '-200px -100px' });
  expect(r.no, '편집 안 한 프레임 = 옛 바이트(bgPos 키 없음)').toEqual({ bgImg: true, bgSize: 'cover', hasPos: false, bgPos: null });
  expect(errs).toEqual([]);
});
