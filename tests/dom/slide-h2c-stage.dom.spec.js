/* slide-h2c-stage — 0.9.13 227 «첫 찍기 ≈1초» 단계 분해 + 고침 잣대(지디 GO ② 261126).
 *   ⓑ(배율 0.5) 실측 효과 0 ⇒ html2canvas 시간이 화소에 안 매인다 — 어느 단계인가.
 *   장면 = 섹션 여러 개(글 블럭 든 섹션 8 · 미카사 판처럼) + 맨 끝 섹션에 프레임 슬라이드(칸1 goya-asset · 칸2·3 800px 사진).
 *   잣대 = html2canvas logging:true 단계 로그 시각(console.debug 가로채 performance.now):
 *     clone = «Starting document clone» → «Document cloned»(문서 전체 iframe 복제·적재) · parse = → «Starting renderer» · render = → «Finished rendering»
 *   실측(아이맥 ×1 · 509520c1f): X1 그대로 total 1882·1914ms(clone 1858·1892 · parse 11 · render 10~12) · X2 시험 감싸기 ignoreElements(클론 밖) total 244·247ms(clone 221·223).
 *   T1 ★미리보기 첫 찍기 = «일 양» 단언(SLIDE-H2C-T1-600MS-FLAKY-01 · 지디 · guard3 V1 꼴 e96dc117c) — 옛 «total ≤ 600ms»는 기계 흔들림(인텔 602·610·683·824ms · 후보/바탕 둘 다)
 *     지키는 것 = 73b2aa0f5(227) 미리보기 찍기가 «클론 밖» 문서(캔버스 섹션 9 = 시간의 98%)를 복제하지 않음 ⇒ html2canvas onclone 이 받은 복제 문서로 잰다(결정적):
 *     ① 복제 문서에 #canvas 섹션 0(라이브 = 9) ② 복제 요소 수 ≤ 라이브 요소 수 − 캔버스 요소 수 ③ 첫 찍기 html2canvas 부름 1 · 칸 셋 모두 사진 화소(깨짐 0) · 시간 = 로그만(단언 0)
 *     양성대조: 73b2aa0f5 의 skipOutside(ignoreElements) 한 줄을 뺀 코드 ⇒ ① 9 · ② 넘침 빨강
 *   T2 [지킴] 내보내기 길(captureCloneToCanvas 옵션 없음) = ignoreElements 안 줌(문서 전체 복제 그대로 · 손 0)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* 현빈 12765 Q2 — GIF 단추 = 표준 GIF 절 몸(첫 접힘) · 누르기 전 사람 길대로 절 머리 접기 단추(＋)를 누름(펼쳐 있으면 그대로) */
const openGif = async (page) => { await page.waitForSelector('#open-anim-btn', { state: 'attached' }); const t = page.locator('#panel-right .prop-section[data-sec="gif"] > .prop-sec-head [data-fold-for]'); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };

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
      const oc = opts.onclone;   // 일 양 = html2canvas 가 실제로 복제한 문서(T1)
      opts.onclone = (doc, ...r) => { (window.__clones ||= []).push({ nodes: doc.getElementsByTagName('*').length, secs: doc.querySelectorAll('#canvas .section-block').length,
        live: document.getElementsByTagName('*').length, liveCanvas: document.getElementById('canvas').getElementsByTagName('*').length + 1, liveSecs: document.querySelectorAll('#canvas .section-block').length }); return oc?.(doc, ...r); };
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

test('T1 ★미리보기 첫 찍기 = 클론 밖 문서 복제 0(섹션 9 장면 · 일 양) · 칸 그림 깨짐 0', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await scene(page, false);
  await openGif(page);   // ★기대 바뀜(12765 Q2) — GIF 단추 = 접힌 GIF 절 몸 · 머리 접기 단추로 펼침
  await page.click('#open-anim-btn');
  await expect.poll(() => red(page), { message: '[전제] 첫 미리보기에 사진', timeout: 30000 }).toBeGreaterThan(50);
  const st = await stages(page);
  const cells = await page.evaluate(() => document.querySelector('.slide-block')._sldImgs.imgs.map((cv) => { const d = cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data; return d[0] > 200 && d[1] < 60 && d[2] < 60; }));
  console.log('[T1 실측]', JSON.stringify({ ...st, cells }));
  expect(cells, '★칸 셋 모두 사진 화소(goya-asset 칸 포함)').toEqual([true, true, true]);
  const c = await page.evaluate(() => (window.__clones || [])[0] || null);
  console.log('[T1 일 양]', JSON.stringify(c));
  expect(st.n, '★첫 미리보기 = html2canvas 부름 1').toBe(1);
  expect(c && c.liveSecs, '[전제] 라이브 캔버스 섹션 9').toBe(9);
  expect(c.secs, `★복제 문서에 캔버스 섹션 0(클론 밖 복제 안 함 · 227) ${JSON.stringify(c)}`).toBe(0);
  expect(c.nodes, `★복제 요소 수 ≤ 라이브 − 캔버스 ${JSON.stringify(c)}`).toBeLessThanOrEqual(c.live - c.liveCanvas);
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
