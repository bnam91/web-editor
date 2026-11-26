/* slide-h2c-stage — 0.9.13 227 «첫 찍기 ≈1초» 단계 분해 + 고침 잣대(지디 GO ② 261126).
 *   ⓑ(배율 0.5) 실측 효과 0 ⇒ html2canvas 시간이 화소에 안 매인다 — 어느 단계인가.
 *   장면 = 섹션 여러 개(글 블럭 든 섹션 8 · 미카사 판처럼) + 맨 끝 섹션에 프레임 슬라이드(칸1 goya-asset · 칸2·3 800px 사진).
 *   잣대 = html2canvas logging:true 단계 로그 시각(console.debug 가로채 performance.now):
 *     clone = «Starting document clone» → «Document cloned»(문서 전체 iframe 복제·적재) · parse = → «Starting renderer» · render = → «Finished rendering»
 *   실측(아이맥 ×1 · 509520c1f): X1 그대로 total 1882·1914ms(clone 1858·1892 · parse 11 · render 10~12) · X2 시험 감싸기 ignoreElements(클론 밖) total 244·247ms(clone 221·223).
 *   T1 ★미리보기 첫 찍기 total ≤ 600ms — 문턱 근거: 고침 전 ≥1.86초 · 감싸기 실험 ≈0.25초 ⇒ 600 = 실험의 ×2.4 여유 · 고침 전의 ⅓ · 칸 셋 모두 사진 화소(깨짐 0)
 *   T2 [지킴] 내보내기 길(captureCloneToCanvas 옵션 없음) = ignoreElements 안 줌(문서 전체 복제 그대로 · 손 0)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, ignore) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (ignore) => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const cv = document.createElement('canvas'); cv.width = cv.height = 800; const x = cv.getContext('2d'); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 800, 800);
    const url = cv.toDataURL('image/png');
    window.activeProjectId = 'p1';
    window.electronAPI = new Proxy(window.electronAPI, { get: (t, k) => (k === 'assetsReadAsDataUri' ? async () => ({ ok: true, dataUri: url }) : t[k]) });
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (let i = 0; i < 8; i++) {
      await window.addSection();
      window.selectSection([...c.querySelectorAll('.section-block')].pop());
      for (const t of ['h1', 'body', 'body', 'body']) window.addTextBlock(t, { content: `섹션 ${i} 글 ${t} — 미카사 판처럼 섹션 여러 개` });
    }
    await window.addSection();
    window.selectSection([...c.querySelectorAll('.section-block')].pop());
    const made = window.addSlideBlock();
    [...made.block.querySelectorAll('.sld-cell')].forEach((cell, i) => cell.insertAdjacentHTML('beforeend', `<img src="${i === 0 ? 'goya-asset://p1/ast_red.png' : url}" style="display:block;width:100%;height:100%;object-fit:cover;">`));
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    window.__log = [];
    const dbg = console.debug.bind(console);
    console.debug = (...a) => { window.__log.push([performance.now(), a.slice(2).join(' ').slice(0, 40)]); };
    const h = window.html2canvas;
    window.html2canvas = function (el, o) {
      const opts = { ...o, logging: true };
      if (ignore) opts.ignoreElements = (n) => !(n === el || n.contains(el) || el.contains(n) || n.closest?.('head'));
      const t0 = performance.now(); window.__log.push([t0, 'CALL']);
      return h.call(this, el, opts).finally(() => window.__log.push([performance.now(), 'END']));
    };
    window.__nodes = document.getElementsByTagName('*').length;
    void dbg;
  }, ignore);
  return errs;
}
const red = (page) => page.evaluate(() => {
  const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
  return n;
});
const stages = (page) => page.evaluate(() => {
  const L = window.__log, at = (re) => (L.find((e) => re.test(e[1])) || [NaN])[0];
  const call = at(/^CALL/), cs = at(/^Starting document clone/), cd = at(/^Document cloned/), sp = at(/^Starting DOM parsing/), sr = at(/^Starting renderer/), fr = at(/^Finished rendering/), end = at(/^END/);
  const r = (a, b) => Math.round(b - a);
  return { nodes: window.__nodes, total: r(call, end), pre: r(call, cs), clone: r(cs, cd), parse: r(sp ?? cd, sr), render: r(sr, fr), tail: r(fr, end), n: L.filter((e) => e[1] === 'CALL').length };
});

test('T1 ★미리보기 첫 찍기 ≤ 600ms(섹션 9 장면) · 칸 그림 깨짐 0', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await scene(page, false);
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 30000 }).toBeGreaterThan(50);
  const st = await stages(page);
  const cells = await page.evaluate(() => document.querySelector('.slide-block')._sldImgs.imgs.map((cv) => { const d = cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data; return d[0] > 200 && d[1] < 60 && d[2] < 60; }));
  console.log('[T1 실측]', JSON.stringify({ ...st, cells }));
  expect(cells, '★칸 셋 모두 사진 화소(goya-asset 칸 포함)').toEqual([true, true, true]);
  expect(st.total, `★첫 찍기 ${st.total}ms ≤ 600 · ${JSON.stringify(st)}`).toBeLessThanOrEqual(600);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 [지킴] 내보내기 길 = ignoreElements 안 줌(손 0)', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await scene(page, false);
  const r = await page.evaluate(async () => {
    const m = await import('/js/io/export-image.js');
    const h = window.html2canvas; let seen = 'not-called';
    window.html2canvas = function (el, o) { seen = typeof o.ignoreElements; return h.call(this, el, o); };
    const sec = document.querySelector('.section-block'), w = Math.round(sec.offsetWidth);
    const clone = await m.prepareCloneForCapture(sec, w, false);
    try { await m.captureCloneToCanvas(clone, w, '#ffffff', false, sec); } finally { clone.remove(); }
    return seen;
  });
  console.log('[T2 실측]', r);
  expect(r, '★옵션 없는 길 = ignoreElements 없음').toBe('undefined');
  expect(errs, errs.join(' | ')).toEqual([]);
});
