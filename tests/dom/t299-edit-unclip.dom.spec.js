/* t299-edit-unclip — 시트 #299 T5-15628-13(지디 배치 · 탑 261219 · 바탕 train 3f73f59f1 «이미 고쳐짐?» ×1)
 *   G 원문: «tb_44q60_yhpme37 : IAL 모드·섹션 고정이라 잘려 보이는 건 맞음. 단 ★텍스트 편집모드 진입(더블클릭) 시엔 ★잘린 부분도 보이게.
 *           + 더블클릭하니 ★텍스트블럭 아웃라인 높이가 달라짐(확인).»
 *   장면 = 섹션 직속 떠 있는 글 틀(data-overlay-block) · Clip 켬(섹션 고정) · 섹션 가장자리에 걸침(오른 = 이웃 0 · 아래 = 아래 이웃 섹션 있음)
 *   K0 [지킴] 편집 전 = 밖 점 잘림(elementFromPoint ≠ 그 틀 · clip-path ≠ none)
 *   K1 [빨]  더블클릭 편집 중 = 밖 점이 그 틀(잘림 풀림 · 아래 이웃 섹션도 안 덮음) — 아웃라인(점선 = 글 블럭 자신)도 같이 잘리던 것 = 둘째 줄 «높이 달라짐» 짐작
 *   K2 [지킴] 편집 끝(Esc) = 다시 잘림
 *   판정 = elementFromPoint(잘림·덮임 둘 다 잼 · 색 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, edge) {
  await page.setViewportSize({ width: 1440, height: 1400 });
  const errs = await bootApp(page);
  await page.evaluate((edge) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    const sec = (id, bg, h) => `<div class="section-block" id="${id}" data-section="1" style="background-color:${bg}"><div class="section-hitzone"></div><div class="section-inner" id="${id}-in"><div class="gap-block" data-type="gap" style="height:${h}px"></div></div></div>`;
    c.insertAdjacentHTML('beforeend', sec('sA', 'rgb(40, 80, 200)', 200) + sec('sD', '#ffffff', 400) + sec('sC', 'rgb(40, 80, 200)', 400));
    window.rebindAll?.(); window.applyZoom?.(100);
    const s = document.getElementById('sD');
    window.deselectAll?.(); window.selectSection?.(s);
    const b = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock('body');
    const tb = [...document.querySelectorAll('#canvas .text-block')].find((e) => !b.has(e)); tb.id = 'tbE';
    const ed = tb.querySelector('[contenteditable]'); ed.innerHTML = '첫 줄 글<br>둘째 줄 글<br>셋째 줄 글<br>넷째 줄 글'; ed.style.fontSize = '40px';
    const O = window.OverlayFloat; O.enterFloat(O.posElOf(tb)); const p = O.posElOf(tb); p.id = 'pE'; p.style.width = '300px';
    const W = s.clientWidth, H = s.clientHeight, ph = p.offsetHeight;
    const l = edge === 'right' ? W - 150 : 200, t = edge === 'right' ? 100 : H - Math.round(ph / 2);
    p.style.left = l + 'px'; p.style.top = t + 'px'; p.dataset.offsetX = String(l); p.dataset.offsetY = String(t); window._overlaySecClip?.(p);
    window.deselectAll?.();
  }, edge);
  await page.evaluate(() => document.getElementById('sD').scrollIntoView({ block: 'center' }));
  for (let i = 0; i < 6; i++) await f2(page);
  return errs;
}
/* 화면 점: 안 = 틀 안·섹션 안 · 밖 = 틀 안·섹션 밖(가장자리에서 30px) */
const probe = (page, edge) => page.evaluate((edge) => {
  const s = document.getElementById('sD').getBoundingClientRect(), p = document.getElementById('pE'), r = p.getBoundingClientRect();
  const inn = edge === 'right' ? [s.right - 40, (r.top + r.bottom) / 2] : [(r.left + r.right) / 2, s.bottom - 20];
  const out = edge === 'right' ? [Math.min(s.right + 30, r.right - 5), (r.top + r.bottom) / 2] : [(r.left + r.right) / 2, Math.min(s.bottom + 30, r.bottom - 5)];
  const hit = ([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (p.contains(e) ? 'pE' : (e.closest('.section-block')?.id || e.id || e.className || e.tagName)) : null; };
  return { inn, out, hitIn: hit(inn), hitOut: hit(out), clip: getComputedStyle(p).clipPath, secClip: p.style.getPropertyValue('--sec-clip'),
    editing: !!document.querySelector('#tbE.editing'), stuckOut: edge === 'right' ? r.right > s.right + 10 : r.bottom > s.bottom + 10 };
}, edge);

for (const edge of ['right', 'bottom']) {
  test(`#299 ${edge} · K0 편집 전 잘림 [지킴] → K1 더블클릭 편집 중 밖 보임 [빨] → K2 Esc 뒤 다시 잘림 [지킴]`, async ({ page }) => {
    const errs = await scene(page, edge);
    const k0 = await probe(page, edge);
    console.log('K0', edge, JSON.stringify(k0));
    expect({ stuckOut: k0.stuckOut, secClip: !!k0.secClip, hitIn: k0.hitIn }, '[전제] 틀이 섹션 밖에 걸침 · --sec-clip 있음 · 안 점 = 틀').toEqual({ stuckOut: true, secClip: true, hitIn: 'pE' });
    expect(k0.hitOut, `[지킴] K0 편집 전 Clip 켬 = 밖 점 잘림(${k0.clip})`).not.toBe('pE');

    await page.mouse.click(k0.inn[0], k0.inn[1]); await f2(page);
    await page.mouse.dblclick(k0.inn[0], k0.inn[1]); await f2(page); await f2(page);
    const k1 = await probe(page, edge);
    console.log('K1', edge, JSON.stringify(k1));
    expect(k1.editing, '[전제] 더블클릭 = 글 블럭 .editing').toBe(true);
    expect({ hitOut: k1.hitOut, clip: k1.clip }, `#299 편집 중엔 잘린 부분도 보임(${edge} 밖 점 = ${k1.hitOut})`).toEqual({ hitOut: 'pE', clip: 'none' });

    await page.keyboard.press('Escape'); await f2(page); await f2(page);
    const k2 = await probe(page, edge);
    console.log('K2', edge, JSON.stringify(k2));
    expect(k2.editing, '[전제] Esc = 편집 끝').toBe(false);
    expect({ hitOut: k2.hitOut === 'pE', clipNone: k2.clip === 'none', secClip: k2.secClip === k0.secClip }, '[지킴] K2 편집 끝 = 다시 잘림 · --sec-clip 값 그대로(저장 바이트 무변)').toEqual({ hitOut: false, clipNone: false, secClip: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
