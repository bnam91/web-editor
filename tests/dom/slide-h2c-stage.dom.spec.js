/* slide-h2c-stage — 0.9.13 227 «첫 찍기 ≈1초» 단계 분해(재기만 · 지디 GO ② 261126).
 *   ⓑ(배율 0.5) 실측 효과 0 ⇒ html2canvas 시간이 화소에 안 매인다 — 어느 단계인가.
 *   장면 = 섹션 여러 개(글 블럭 든 섹션 8 · 미카사 판처럼) + 맨 끝 섹션에 프레임 슬라이드(칸1 goya-asset · 칸2·3 800px 사진).
 *   잣대 = html2canvas logging:true 단계 로그 시각(console.debug 가로채 performance.now):
 *     clone = «Starting document clone» → «Document cloned»(문서 전체 iframe 복제·적재) · parse = → «Starting renderer»(DOM·스타일 읽기) · render = → «Finished rendering»
 *   X1 그대로 · X2 실험 = ignoreElements 로 «찍는 클론 갈래 밖» 노드 건너뜀(head 는 남김 — 스타일시트) · 둘 다 GIF 단추 첫 찍기 · 사진 화소 전제만 단언.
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

for (const [name, ignore] of [['X1 그대로', false], ['X2 ignoreElements(클론 갈래 밖 건너뜀)', true]]) {
  for (const run of [1, 2]) {
    test(`${name} · ${run}`, async ({ page }) => {
      test.setTimeout(120000);
      const errs = await scene(page, ignore);
      await page.click('#open-anim-btn');
      await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진(칸 그림 깨짐 0)', timeout: 30000 }).toBeGreaterThan(50);
      console.log(`[${name.split(' ')[0]}-${run} 실측]`, JSON.stringify(await stages(page)));
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  }
}
