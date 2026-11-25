/* sticker-over-default-title — 0.9.13 128행 STICKER-BORDER-UNDER-DEFAULT-TITLE-01
 *   새 섹션(기본 제목 있음) → 테두리형 스티커(Sticker · Highlight · 옛 highlight)를 «기본 제목 위»에 넣고 그 자리를 진짜 클릭 →
 *   스티커가 골라져야 한다(옛: 제목이 골라짐 — 스티커가 제목 «아래» 깔림).
 * ⛔고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

for (const [id, shape] of [['B1', undefined], ['B2', 'highlightB'], ['B3', 'highlight']]) {
  test(`${id} ${shape || 'Sticker(기본)'} 를 기본 제목 위에 넣고 클릭 → 스티커가 골라짐`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1000 });
    const errs = await bootApp(page);
    const info = await page.evaluate(async (shape) => {
      document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
      await window.addSection();
      const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
      sec.scrollIntoView({ block: 'center' });
      const tf = sec.querySelector('.section-inner .frame-block[data-text-frame]');
      if (!tf) return { noTitle: true };
      const tr = tf.getBoundingClientRect(), sr = sec.getBoundingClientRect(), z = (window.currentZoom || 100) / 100;
      window.selectSection?.(sec);
      // 제목 가운데에 스티커 상자 가운데가 오게(섹션 px)
      window.addStickerBlock(shape ? { shape, x: Math.round((tr.left + tr.width / 2 - sr.left) / z) - 20, y: Math.round((tr.top + tr.height / 2 - sr.top) / z) - 6 }
        : { x: Math.round((tr.left + tr.width / 2 - sr.left) / z) - 20, y: Math.round((tr.top + tr.height / 2 - sr.top) / z) - 20 });
      window.deselectAll?.();
      const st = [...sec.querySelectorAll('.sticker-block')].pop();
      const q = st.getBoundingClientRect();
      return { shape: st.dataset.shape, cx: q.left + q.width / 2, cy: q.top + q.height / 2, bw: q.width, bh: q.height };
    }, shape);
    expect(info.noTitle, '[전제] 새 섹션에 기본 제목').toBeFalsy();
    const top = await page.evaluate(({ cx, cy }) => {
      const el = document.elementFromPoint(cx, cy);
      const chain = []; for (let e = el; e && chain.length < 6; e = e.parentElement) chain.push(e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''));
      const st = [...document.querySelectorAll('.sticker-block')].pop();
      const tf = st.closest('.section-block').querySelector('.section-inner .frame-block[data-text-frame]');
      const cs = (e) => { const c = getComputedStyle(e); return `${c.position}/z${c.zIndex}/pe${c.pointerEvents}`; };
      return { hitSticker: !!el?.closest('.sticker-block'), chain: chain.join(' < '), st: cs(st), tf: cs(tf), tb: cs(tf.querySelector('.text-block')) };
    }, info);
    await page.mouse.click(info.cx, info.cy);
    const sel = await page.evaluate(() => ({ st: document.querySelectorAll('.sticker-block.selected').length, tb: document.querySelectorAll('.text-block.selected').length }));
    expect(sel, `★${info.shape} 클릭 → 스티커 골라짐 · 맨 위=${top.chain} · 스티커 ${top.st} · 제목틀 ${top.tf} · 제목 ${top.tb} · 상자 ${info.bw}×${info.bh}`).toEqual({ st: 1, tb: 0 });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
