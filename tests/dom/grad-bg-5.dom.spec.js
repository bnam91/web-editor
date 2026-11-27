/* grad-bg-5 — 배경 그라데이션 다섯 블럭(탑 grad 261127 · 현빈 09:44) · 화면 · PNG(h2c 썸네일 길) · HTML 내보내기
 * 블럭마다 한 칸(bootApp 한 번): 그라데이션을 넣고
 *   ① 화면 = computed background-image / SVG path fill = url(#…) + 정의
 *   ② PNG = 섹션 클론 → html2canvas(썸네일과 같은 꼴 · h2c-prep 올림) → 그 칸 영역 픽셀에 두 색(빨강·파랑)
 *      꼬리(Chat·Modal) = «몸과 이어짐»까지: 90deg 빨강→파랑이면 왼쪽 꼬리 ≈ 빨강 · 오른쪽 꼬리 ≈ 파랑(꼬리 자신 박스면 둘 다 섞임)
 *   ③ HTML 내보내기 글자에 그 칠(css linear-gradient 또는 <linearGradient>)
 * 고르기: LabelGroup = 패널 피커가 내는 goya-cp:gradient 이벤트(패널 켬) · 나머지 넷 = dataset 에 넣고 다시 그림(패널 줄은 W2·W8 뒤)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const GRAD = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
  });
  return errs;
}

/* 섹션 클론을 h2c 로 찍고 셀렉터마다 영역 픽셀의 빨강·파랑·검정 수 */
const pngColors = (page, sels) => page.evaluate(async (sels) => {
  const mod = await import('/js/io/h2c-prep.js');
  const sec = document.querySelector('#canvas .section-block:not([data-ghost])');
  const clone = sec.cloneNode(true);
  clone.style.cssText += ';position:fixed;top:-99999px;left:0;width:860px;margin:0;outline:none;';
  document.body.appendChild(clone);
  mod.liftSvgTransformsForH2C(clone);
  const base = clone.getBoundingClientRect();
  const boxes = sels.map((s) => { const e = clone.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left - base.left, y: q.top - base.top, w: q.width, h: q.height }; });
  const cv = await html2canvas(clone, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
  clone.remove();
  const ctx = cv.getContext('2d'), k = cv.width / base.width;
  return boxes.map((b) => {
    if (!b || !b.w || !b.h) return null;
    const d = ctx.getImageData(Math.round(b.x * k), Math.round(b.y * k), Math.max(1, Math.round(b.w * k)), Math.max(1, Math.round(b.h * k))).data;
    let red = 0, blue = 0, black = 0;
    for (let i = 0; i < d.length; i += 4) {
      const [r, g, bl] = [d[i], d[i + 1], d[i + 2]];
      if (r > 150 && bl < 110 && g < 110) red++;
      if (bl > 150 && r < 110 && g < 110) blue++;
      if (r < 40 && g < 40 && bl < 40) black++;
    }
    return { red, blue, black };
  });
}, sels);

/* 패널 피커 길 — 패널을 열고 그 칸 native input 에 피커가 내는 이벤트를 쏜다(gradient + commit) · 다시 열어 시드 확인 */
const pickGrad = (page, { blockId, show, field, css }) => page.evaluate(({ blockId, show, field, css }) => {
  const b = document.getElementById(blockId);
  window.selectBlock?.(blockId); window[show](b);
  const inp = document.getElementById(field + '-color');
  const modes = inp?.dataset.cpModes || null;
  inp.dispatchEvent(new CustomEvent('goya-cp:gradient', { detail: { css, type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }] } }));
  inp.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { detail: { css } }));
  window[show](document.getElementById(blockId));
  return { modes, seed: !!document.getElementById(field + '-color')?.dataset.cpGradient };
}, { blockId, show, field, css });

const exportedHtml = (page) => page.evaluate(async () => {
  let blob = null;
  const oc = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return oc.call(URL, b); };
  const ac = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download !== 'export.html') return ac.call(this); };
  try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ac; }
  return blob ? blob.text() : null;
});

test('G1 Annotation 라벨 배경 — 화면·PNG·HTML', async ({ page }) => {
  const errs = await scene(page);
  const scr = {};
  await page.evaluate((GRAD) => {
    const sec = document.querySelector('#canvas .section-block');
    const b = window.makeAnnotationBlock({ points: [[40, 40], [200, 120]], text: '그라데이션라벨', labelFontSize: 28 }); b.id = 'anG'; sec.querySelector('.section-inner').appendChild(b);
  }, GRAD);
  const pk = await pickGrad(page, { blockId: 'anG', show: 'showAnnotationProperties', field: 'annot-label-bg', css: GRAD });
  expect(pk, '패널 피커 = 그라데이션 탭 · 다시 열면 시드').toEqual({ modes: 'solid,gradient', seed: true });
  Object.assign(scr, await page.evaluate(() => { const b = document.getElementById('anG'); return { bgi: getComputedStyle(b.querySelector('.annot-label')).backgroundImage, key: b.dataset.labelBg }; }));
  expect(scr.bgi, '화면 = 라벨 background-image 그라데이션').toContain('linear-gradient');
  expect(scr.key, '저장 키 labelBg 글자 그대로').toBe(GRAD);
  const [px] = await pngColors(page, ['#anG .annot-label']);
  console.log('[G1 PNG]', JSON.stringify(px));
  expect(px.red > 20 && px.blue > 20, 'PNG 라벨에 두 색').toBe(true);
  const html = await exportedHtml(page);
  expect(html, 'HTML 내보내기에 칠').toMatch(/annot-label[^>]*linear-gradient/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 LabelGroup 태그 배경 — 패널 피커 그라데이션 · 화면·PNG·HTML · 다시 열면 그라데이션 탭', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate((GRAD) => {
    window.addLabelGroupBlock({ labels: ['태그하나긴글자'] });
    const b = document.querySelector('#canvas .label-group-block'); b.id = 'lgG';
    const it = b.querySelector('.label-item'); it.style.fontSize = '40px';
    window.showLabelGroupProperties(b, it);
    const inp = document.getElementById('lg-item-bg-color');
    const modes = inp?.dataset.cpModes;
    inp.dispatchEvent(new CustomEvent('goya-cp:gradient', { detail: { css: GRAD, type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }] } }));
    inp.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { detail: { css: GRAD } }));
    window.showLabelGroupProperties(b, it);   // 다시 열기
    const inp2 = document.getElementById('lg-item-bg-color');
    return { modes, bgi: getComputedStyle(it).backgroundImage, key: it.dataset.bg, seed: !!inp2.dataset.cpGradient, hex: document.getElementById('lg-item-bg-hex')?.value };
  }, GRAD);
  console.log('[G2 화면]', JSON.stringify(r));
  expect(r.modes, '피커에 그라데이션 탭').toContain('gradient');
  expect(r.bgi, '화면 = 태그 background-image').toContain('linear-gradient');
  expect(r.key).toBe(GRAD);
  expect(r.seed, '다시 열면 그라데이션 시드').toBe(true);
  const [px] = await pngColors(page, ['#lgG .label-item']);
  console.log('[G2 PNG]', JSON.stringify(px));
  expect(px.red > 20 && px.blue > 20, 'PNG 태그에 두 색').toBe(true);
  const html = await exportedHtml(page);
  expect(html).toMatch(/label-item[^>]*linear-gradient/);
  /* 옛 hex 태그 — 손 0 */
  const old = await page.evaluate(() => { window.addLabelGroupBlock({ labels: ['옛'], bg: '#123456' }); const it = [...document.querySelectorAll('#canvas .label-group-block')].pop().querySelector('.label-item'); return [it.dataset.bg, getComputedStyle(it).backgroundColor]; });
  expect(old, '옛 hex = dataset 그대로 · 같은 색').toEqual(['#123456', 'rgb(18, 52, 86)']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G3 Chat 말풍선 — 꼬리 SVG 정의 · 몸에 이어짐(왼 꼬리 빨강 · 오른 꼬리 파랑) · id 겹침 0 · HTML', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((GRAD) => {
    const mk = (id, viaPanel) => { window.addChatBlock(); const b = [...document.querySelectorAll('#canvas .chat-block')].pop(); b.id = id; if (!viaPanel) { b.dataset.bgLeft = GRAD; b.dataset.bgRight = GRAD; } window.renderChatBlock(b); return b; };
    mk('chG1', true); mk('chG2');
  }, GRAD);
  for (const field of ['chb-bg-left', 'chb-bg-right']) {
    const pk = await pickGrad(page, { blockId: 'chG1', show: 'showChatProperties', field, css: GRAD });
    expect(pk, `${field} 패널 피커 = 그라데이션 탭 · 시드`).toEqual({ modes: 'solid,gradient', seed: true });
  }
  const r = await page.evaluate((GRAD) => {
    const b1 = document.getElementById('chG1');
    const tails = [...document.querySelectorAll('#canvas .chb-tail')];
    const ids = tails.map((t) => t.querySelector('linearGradient')?.id);
    const path = b1.querySelector('.chb-left .chb-tail path') || b1.querySelector('.chb-tail path');
    return { keys: [b1.dataset.bgLeft, b1.dataset.bgRight], n: tails.length, ids, uniq: new Set(ids).size, fill: getComputedStyle(path).fill, units: b1.querySelector('.chb-tail linearGradient')?.getAttribute('gradientUnits'),
      hasL: !!b1.querySelector('.chb-left .chb-tail'), hasR: !!b1.querySelector('.chb-right .chb-tail') };
  }, GRAD);
  console.log('[G3 화면]', JSON.stringify(r));
  expect(r.keys, '패널 길로 키에 그라데이션').toEqual([GRAD, GRAD]);
  expect(r.n, '[전제] 꼬리 여럿').toBeGreaterThan(2);
  expect(r.ids.every(Boolean), '꼬리마다 정의').toBe(true);
  expect(r.uniq, '★id 겹침 0(블럭 둘·말풍선 여럿)').toBe(r.n);
  expect(r.fill).toMatch(/^url\(/);
  expect(r.units, '몸 박스 선(렌더 끝 맞춤)').toBe('userSpaceOnUse');
  expect([r.hasL, r.hasR], '[전제] 왼·오 말풍선 다 있다').toEqual([true, true]);
  const [L, R] = await pngColors(page, ['#chG1 .chb-left .chb-tail', '#chG1 .chb-right .chb-tail']);
  console.log('[G3 PNG]', JSON.stringify({ L, R }));
  expect(L.red > 10 && L.red > L.blue * 3, '★왼 꼬리 = 몸 왼끝 색(빨강)').toBe(true);
  expect(R.blue > 10 && R.blue > R.red * 3, '★오른 꼬리 = 몸 오른끝 색(파랑)').toBe(true);
  expect(L.black + R.black, '꼬리 검정 0').toBe(0);
  const html = await exportedHtml(page);
  expect(html).toContain('<linearGradient id="chG1-tg0"');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G4 Modal 배경 — 만들 때 그라데이션 · 꼬리 data:svg 정의 · 몸에 이어짐 · HTML', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate((GRAD) => {
    window.addModalBlock({ bg: GRAD });
    const b = [...document.querySelectorAll('#canvas .modal-block')].pop(); b.id = 'mdG';
    const key = b.dataset.bg;
    b.dataset.decoTail = 'left'; window.renderModalBlock(b);
    const img = b.querySelector('.mdl-deco-tail');
    const svg = img ? decodeURIComponent(img.getAttribute('src').replace(/^data:image\/svg\+xml,/, '')) : '';
    return { key, bgi: getComputedStyle(b).backgroundImage, svg };
  }, GRAD);
  console.log('[G4 화면]', JSON.stringify({ key: r.key, bgi: r.bgi.slice(0, 60), svg: r.svg.slice(0, 300) }));
  expect(r.key, '★만들 때 검사가 그라데이션을 안 버린다').toBe(GRAD);
  const G2C = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';
  const pk = await pickGrad(page, { blockId: 'mdG', show: 'showModalProperties', field: 'mdl-bg', css: G2C });
  expect(pk, '모달 패널 피커 = 그라데이션 탭 · 시드').toEqual({ modes: 'solid,gradient', seed: true });
  expect(r.bgi).toContain('linear-gradient');
  expect(r.svg).toMatch(/<linearGradient id="mdl-tg" gradientUnits="userSpaceOnUse"/);
  expect(r.svg).toMatch(/fill="url\(#mdl-tg\)"/);
  const [T] = await pngColors(page, ['#mdG .mdl-deco-tail']);
  console.log('[G4 PNG]', JSON.stringify(T));
  expect(T.red > 10 && T.red > T.blue * 3, '★왼 꼬리(왼끝 가까이) = 빨강 쪽').toBe(true);
  expect(T.black, '꼬리 검정 0').toBe(0);
  const html = await exportedHtml(page);
  expect(html).toMatch(/mdl-deco-tail[^>]*linearGradient/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G5 Laurel 잎 — leafColor 그라데이션 · 칸마다 고유 id · 다시 그려도 같은 바이트 · PNG·HTML', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    window.addLaurelBlock();
    const b = [...document.querySelectorAll('#canvas .laurel-block')].pop(); b.id = 'lrG';
  });
  const pk = await pickGrad(page, { blockId: 'lrG', show: 'showLaurelProperties', field: 'lrl-all-leaf', css: GRAD });
  expect(pk, '월계수 패널 일괄 잎 = 그라데이션 탭 · 시드').toEqual({ modes: 'solid,gradient', seed: true });
  const r = await page.evaluate(() => {
    const b = document.getElementById('lrG');
    const html1 = b.innerHTML; window.renderLaurelBlock(b);
    const paths = [...b.querySelectorAll('.laurel-leaf path')];   // 다시 그린 «뒤» 노드(앞 노드는 떨어져 computed 가 빈 글자)
    return { key: JSON.parse(b.dataset.cells)[0].leafColor, fills: paths.map((p) => getComputedStyle(p).fill), ids: [...b.querySelectorAll('.laurel-leaf linearGradient')].map((g) => g.id), stable: html1 === b.innerHTML };
  });
  expect(r.key, '패널 길로 leafColor 에 그라데이션').toBe(GRAD);
  console.log('[G5 화면]', JSON.stringify(r));
  expect(r.fills.length).toBe(2);
  expect(r.fills.every((f) => /^url\(/.test(f)), '잎 칠 = 정의').toBe(true);
  expect(r.ids).toEqual(['lrG-lf0l', 'lrG-lf0r']);
  expect(r.stable, '★다시 그려도 바이트 같다(옛 = 무작위 id)').toBe(true);
  const [Lf] = await pngColors(page, ['#lrG .laurel-leaf-left svg']);
  console.log('[G5 PNG]', JSON.stringify(Lf));
  expect(Lf.red > 20 && Lf.blue > 20, 'PNG 잎에 두 색').toBe(true);
  const html = await exportedHtml(page);
  expect(html).toContain('<linearGradient id="lrG-lf0l"');
  expect(errs, errs.join(' | ')).toEqual([]);
});
