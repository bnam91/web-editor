/* card-unify-golden.dom.spec.js — 0.9.14 카드 «쓰는 느낌 통일» C0 «기준판»(PLAN-0914-card-unify-261124 · 대성 · K).
 * C1~C3(카드 고르기 · 고른 카드 패널 · 카드 복붙)은 «카드를 바꾸지 않는다»가 약속이다. 그 자 = 고정 카드 5장의
 *   ⑴ 저장 HTML(serializeSectionClone — 저장과 같은 세척) ⑵ Figma JSON(buildFigmaExportJSON 의 card-grid 노드) ⑶ 화면 픽셀(요소 스크린샷).
 * 장면: 1×1 기본 · 3×2 그림+글 · labelPos both · 오버레이 그라데이션 · 장마다 lines.
 * 골든 = 746d59e65+49c2c5857(C0 커밋 바로 앞) 에서 뜬 것(tests/dom/fixtures/card-unify-golden/). 뜨는 법:
 *   CARD_GOLDEN=update npx playwright test --config=tests/dom/playwright.dom.config.js card-unify-golden --workers=1
 *   ⛔update 는 «바꾸지 않는 판»에서만. 일부러 카드 꼴을 바꾸는 단계가 생기면 머리말에 날짜·사유를 적고 간다.
 * 양성대조: CARD_GOLDEN_MUT=1 → 3×2 카드 한 장의 제목 한 글자를 바꾼 뒤 잰다 = 셋 다 빨강이어야 이 자가 «본다».
 * id 는 genId 무작위라 «처음 나온 차례»로 ID0.. 에 바꿔 견준다. 그림 = 인라인 SVG data URI(망 0).
 * ⚠️픽셀 골든은 뜬 기계(srv)의 글꼴 그림이다 — 다른 기계에서 빨강이면 먼저 그 기계에서 C0 판으로 update 해 견줄 것. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { bootApp } = require('./_root-harness.js');
const { cardPart } = require('./_card-part.js');

const GOLD = path.join(__dirname, 'fixtures', 'card-unify-golden');
const UPDATE = process.env.CARD_GOLDEN === 'update';
/* 지디 261202 ① — 픽셀 기준판 = 뜬 기계의 글꼴 그림 ⇒ 픽셀 단언은 그 기계에서만(다른 기계 = n·colors 적기만 · 문턱 0 그대로).
   기계 가름 한 곳 = 기준판 메타 _machine.json 의 machine ↔ os.hostname()(.local·대소문자 무시) · UPDATE 가 메타도 다시 쓴다. 저장 HTML·Figma 는 어느 기계든 단언. */
const META = path.join(GOLD, '_machine.json');
const hostKey = (h) => String(h || '').toLowerCase().replace(/\.local$/, '');
const GOLDEN_HOST = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')).machine : '';
const ON_GOLDEN_HOST = hostKey(os.hostname()) === hostKey(GOLDEN_HOST);
const MUT = process.env.CARD_GOLDEN_MUT === '1';
const NAMES = ['default-1x1', 'img-text-3x2', 'label-both', 'overlay-grad', 'lines'];
const IMG = (c) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${c}"/><circle cx="20" cy="15" r="9" fill="#fff"/></svg>`).toString('base64');

async function build(page) {
  await page.evaluate(async ([imgs, mut]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    const add = async (opts) => {
      await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop();
      window.selectSection(sec); window.addCanvasBlock(opts); return sec.querySelector('.canvas-block');
    };
    const base = { width: 240, height: 300, bg: 'transparent', radius: 12, cardMode: 'simple', imgRatio: 60, textBg: '#a2abb8', titleSize: 28, descSize: 16, textAlign: 'center', layerName: 'Card', layers: [], cardGap: 12, padX: 0 };
    window.__cvb = [];
    window.__cvb.push(await add({}));                                                                   // 1×1 기본(플로팅 Card 단추와 같은 문)
    window.__cvb.push(await add({ ...base, gridCols: 3, gridRows: 2,
      cards: Array.from({ length: 6 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: i % 2 ? imgs[0] : imgs[1], cellBg: i === 4 ? '#223344' : '' })) }));
    window.__cvb.push(await add({ ...base, gridCols: 2, gridRows: 1, labelPos: 'both',
      cards: [{ titleTop: '위A', descTop: '위설명', titleBottom: '아래A', descBottom: '아래설명', imgSrc: imgs[0] }, { titleTop: '위B', titleBottom: '아래B', imgSrc: imgs[1] }] }));
    window.__cvb.push(await add({ ...base, gridCols: 2, gridRows: 1, labelPos: 'overlay-bottom',
      cards: [{ title: '오버A', desc: '그라데이션', imgSrc: imgs[1] }, { title: '오버B', desc: '', imgSrc: imgs[0] }] }));
    const ov = window.__cvb[3].id;
    const r = window.updateCanvasBlock(ov, { gradDir: 180, gradOpacity: 80, gradStopPos: 30 });
    if (!r || r.ok === false) throw new Error('grad: ' + JSON.stringify(r));
    window.__cvb.push(await add({ ...base, gridCols: 2, gridRows: 1,
      cards: [{ title: '', lines: [{ type: 'title', text: '줄 제목' }, { type: 'body', text: '줄 본문' }] }, { title: '', lines: [{ type: 'body', text: '줄B' }] }] }));
    window.deselectAll();
    if (mut) { const b = window.__cvb[1]; const cs = JSON.parse(b.dataset.cards); cs[0].title = '제목!'; b.dataset.cards = JSON.stringify(cs); window.renderCanvas(b); }
  }, [[IMG('#c0392b'), IMG('#2e86de')], MUT]);
  await page.mouse.move(5, 5);
}

async function harvest(page) {
  return page.evaluate(async () => {
    const ps = { bg: '#ffffff', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    const find = (id) => { let f = null; const walk = (o) => { if (!o || typeof o !== 'object' || f) return; if (o.type === 'card-grid' && o.id === id) { f = o; return; } Object.values(o).forEach(walk); }; walk(json); return f; };
    return window.__cvb.map((b) => {
      const sec = b.closest('.section-block');
      const ids = [sec, ...sec.querySelectorAll('[id]')].map((e) => e.id).filter(Boolean);
      return { html: window.serializeSectionClone(sec), figma: JSON.stringify(find(b.id), null, 1), ids };
    });
  });
}
const norm = (s, ids) => { let o = s; ids.forEach((id, i) => { o = o.split(id).join(`ID${i}`); }); return o; };

async function pixelDiff(page, aB64, bB64) {
  return page.evaluate(async ([a, b]) => {
    const load = async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }; };
    const A = await load(a), B = await load(b);
    if (A.w !== B.w || A.h !== B.h) return { size: [A.w, A.h, B.w, B.h], n: -1 };
    let n = 0; for (let i = 0; i < A.d.length; i += 4) if (A.d[i] !== B.d[i] || A.d[i + 1] !== B.d[i + 1] || A.d[i + 2] !== B.d[i + 2] || A.d[i + 3] !== B.d[i + 3]) n++;
    return { n, colors: new Set(Array.from({ length: A.d.length / 4 }, (_, i) => A.d[i * 4] << 16 | A.d[i * 4 + 1] << 8 | A.d[i * 4 + 2])).size };
  }, [aB64, bB64]);
}

test('C0 카드 5장 — 저장 HTML · Figma JSON · 픽셀이 기준판과 같다', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  await build(page);
  const got = await harvest(page);
  const pre = await page.evaluate(() => window.__cvb.map((b) => ({
    cells: b.querySelectorAll('[data-cvb-card-idx]').length, lp: b.dataset.labelPos || '', lines: b.querySelectorAll('.ln-row').length,
    imgs: b.querySelectorAll('.cvb-card-img').length, grad: b.dataset.gradDir || '',
  })));
  expect(pre, '[전제] 픽스처 꼴').toEqual([
    { cells: 1, lp: '', lines: 0, imgs: 0, grad: '' },
    { cells: 6, lp: '', lines: 0, imgs: 6, grad: '' },
    { cells: 2, lp: 'both', lines: 0, imgs: 2, grad: '' },
    { cells: 2, lp: 'overlay-bottom', lines: 0, imgs: 2, grad: '180' },
    { cells: 2, lp: '', lines: 3, imgs: 0, grad: '' },
  ]);
  got.forEach((g, i) => expect(g.figma, `[전제] ${NAMES[i]} Figma card-grid 노드`).not.toBe('null'));
  fs.mkdirSync(GOLD, { recursive: true });
  const bad = [];
  for (let i = 0; i < NAMES.length; i++) {
    const n = NAMES[i], g = got[i];
    const html = norm(g.html, g.ids), figma = norm(g.figma, g.ids);
    const fh = path.join(GOLD, `${n}.html`), fj = path.join(GOLD, `${n}.figma.json`), fp = path.join(GOLD, `${n}.png`);
    const id = await page.evaluate((k) => window.__cvb[k].id, i);
    await page.evaluate((x) => document.getElementById(x).scrollIntoView({ block: 'center' }), id);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const png = await page.locator(`#${id}`).screenshot();
    if (UPDATE) { fs.writeFileSync(fh, html); fs.writeFileSync(fj, figma); fs.writeFileSync(fp, png); fs.writeFileSync(META, JSON.stringify({ ...(fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')) : {}), machine: os.hostname() }, null, 2) + '\n'); continue; }
    if (cardPart(html) !== cardPart(fs.readFileSync(fh, 'utf8')) || !cardPart(html)) bad.push(`${n}: 저장 HTML`);   // 지디 261202 ② — .canvas-block 아래만(섹션 껍데기 = 열차 몫 · 골든 다시 뜨기 0)
    if (figma !== fs.readFileSync(fj, 'utf8')) bad.push(`${n}: Figma JSON`);
    const d = await pixelDiff(page, png.toString('base64'), fs.readFileSync(fp).toString('base64'));
    if (d.n !== 0 && ON_GOLDEN_HOST) bad.push(`${n}: 픽셀 ${JSON.stringify(d)}`);
    else if (d.n !== 0) { const t = `${n}: n ${d.n} · colors ${d.colors} · 이 기계 ${os.hostname()} ≠ 기준판 ${GOLDEN_HOST} = 적기만`; console.log(`C0 픽셀(다른 기계) ${t}`); test.info().annotations.push({ type: 'pixel-other-host', description: t }); }
    else expect(d.colors, `[전제] ${n} 그림에 색이 둘 이상`).toBeGreaterThan(1);
  }
  if (UPDATE) test.info().annotations.push({ type: 'golden', description: `written ${GOLD}` });
  expect(bad, '기준판과 다른 것').toEqual([]);
  expect(errs).toEqual([]);
});
