/* table-unify-golden.dom.spec.js — 0.9.14 테이블 리팩터 S0 «기준판»(PLAN-0914-table-unify-261124 · 대성).
 * S1~S5(칸 셈 한 벌 · TSV · 여러 칸 서식 · 칸 선 패널 겉)는 «표를 바꾸지 않는다»가 약속이다. 그 자 = 고정 표 6장의
 *   ⑴ 저장 HTML(serializeSectionClone — 저장과 같은 세척) ⑵ Figma JSON(buildFigmaExportJSON 의 table 노드) ⑶ 화면 픽셀(요소 스크린샷 · 500행 제외).
 * 골든 = dev bb85e952f 에서 뜬 것(tests/dom/fixtures/table-unify-golden/). 뜨는 법: TBL_GOLDEN=update npx playwright test --config=tests/dom/playwright.dom.config.js table-unify-golden
 *   ⛔update 는 «바꾸지 않는 판»(dev 기준 또는 S0 커밋)에서만. 일부러 표 꼴을 바꾸는 단계가 생기면 머리말에 날짜·사유를 적고 간다.
 * 양성대조: TBL_GOLDEN_MUT=1 → 표 하나의 칸 글 한 글자를 바꾼 뒤 잰다 = 셋 다 빨강이어야 이 자가 «본다».
 * id 는 genId 무작위라 «처음 나온 차례»로 ID0.. 에 바꿔 견준다(HTML · JSON 같은 표).
 * ⚠️픽셀 골든은 뜬 기계의 글꼴 그림이다 — 픽셀 단언은 _machine.json 기계(지금 인텔)에서만 · 다른 기계는 n·colors 적기만(지디 261202 ⓒ).
 * 261130 다시 뜸(인텔 · train ba68d5a8a): HTML = 섹션 툴바 🔓·A/B → 선 SVG(26be43d52 123②) + 합친 칸 class="" 속성 차례만 · JSON 무변 · 픽셀 = 인텔 dev bb85e952f 판과 0 차(srv → 인텔 글꼴 · DOM 은 인텔에서 돈다). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { bootApp } = require('./_root-harness.js');

const GOLD = path.join(__dirname, 'fixtures', 'table-unify-golden');
const UPDATE = process.env.TBL_GOLDEN === 'update';
/* 지디 261202 ⓒ(카드 C0 와 같은 병 · 쟝 79 card-unify-golden 꼴 그대로) — 픽셀 기준판 = 뜬 기계의 글꼴 그림 ⇒ 픽셀 단언은 그 기계에서만(다른 기계 = n·colors 적기만 · 문턱 0 그대로).
   기계 가름 한 곳 = 기준판 메타 _machine.json 의 machine ↔ os.hostname()(.local·대소문자 무시) · UPDATE 가 메타도 다시 쓴다. 저장 HTML·Figma 는 어느 기계든 단언. */
const META = path.join(GOLD, '_machine.json');
const hostKey = (h) => String(h || '').toLowerCase().replace(/\.local$/, '');
const GOLDEN_HOST = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')).machine : '';
const ON_GOLDEN_HOST = hostKey(os.hostname()) === hostKey(GOLDEN_HOST);
const MUT = process.env.TBL_GOLDEN_MUT === '1';
const NAMES = ['default', 'body-merge', 'header-merge', 'img-row', 'cols-32', 'rows-500'];

async function build(page) {
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    const add = async (opts) => {
      await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop();
      window.selectSection(sec); window.addTableBlock(opts); return sec.querySelector('.table-block');
    };
    window.__tbl = [];
    window.__tbl.push(await add({}));                                                                         // default — 7행 placeholder
    window.__tbl.push(await add({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z'], ['D', '4', 'w']] }));
    window.__tbl.push(await add({ headers: ['가', '나', '다', '라'], rows: [['1', '2', '3', '4'], ['5', '6', '7', '8']] }));
    window.__tbl.push(await add({ headers: ['이름', '값'], rows: [['a', '1'], ['b', '2'], ['c', '3']] }));
    window.__tbl.push(await add({ cols: 32, rowCount: 3 }));
    window.__tbl.push(await add({ headers: ['n', 'v'], rows: Array.from({ length: 500 }, (_, i) => [`r${i}`, String(i)]) }));
    window.deselectAll();
  });
  // body-merge — 앱 손짓 그대로: 표 고르고 ⇧클릭 두 번(B1:C2 사각) → mergeSelectedCells
  const t1 = await page.evaluate(() => window.__tbl[1].id);
  await page.evaluate((id) => { window.selectBlock(id); document.getElementById(id).scrollIntoView({ block: 'center' }); }, t1);
  const td = (r, c) => page.locator(`#${t1} tbody tr:nth-child(${r}) td:nth-child(${c})`);
  await td(1, 2).click({ modifiers: ['Shift'] });
  await td(2, 3).click({ modifiers: ['Shift'] });
  await page.evaluate(() => window.mergeSelectedCells());
  // header-merge — updateTableBlock(패널 «0:2,2:2» 와 같은 문)
  await page.evaluate(() => { const r = window.updateTableBlock(window.__tbl[2].id, { mergedHeaderCols: [[0, 2], [2, 2]] }); if (!r || r.ok === false) throw new Error('header merge: ' + JSON.stringify(r)); });
  // img-row — 둘째 본문 행을 그림 행으로(패널이 부르는 같은 함수)
  await page.evaluate(() => window.__convertTableRowToImg(window.__tbl[3].querySelectorAll('tbody tr')[1]));
  await page.evaluate((mut) => {
    window.deselectAll(); window.tableClearCellSelection?.();
    if (mut) window.__tbl[1].querySelector('tbody td').textContent = 'A!';
  }, MUT);
  await page.mouse.move(5, 5);
}

/* 셋을 뽑는다 — 섹션별 저장 HTML · table 노드 JSON · id 목록(바꿈표 차례) */
async function harvest(page) {
  return page.evaluate(async () => {
    const ps = { bg: '#ffffff', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    const find = (id) => { let f = null; const walk = (o) => { if (!o || typeof o !== 'object' || f) return; if (o.type === 'table' && o.id === id) { f = o; return; } Object.values(o).forEach(walk); }; walk(json); return f; };
    return window.__tbl.map((b) => {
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

test('S0 표 6장 — 저장 HTML · Figma JSON · 픽셀이 기준판과 같다', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  await build(page);
  const got = await harvest(page);
  // 전제(거짓 초록 방지): 픽스처가 정말 그 꼴인가
  const pre = await page.evaluate(() => ({
    merged: window.__tbl[1].querySelectorAll('td[rowspan="2"][colspan="2"]').length,
    hdr: window.__tbl[2].dataset.mergedHeaderCols,
    img: window.__tbl[3].querySelectorAll('tr[data-row-img="true"]').length,
    cols32: window.__tbl[4].querySelectorAll('thead th').length,
    rows500: window.__tbl[5].querySelectorAll('tbody tr').length,
  }));
  expect(pre, '[전제] 픽스처 꼴').toEqual({ merged: 1, hdr: '[[0,2],[2,2]]', img: 1, cols32: 32, rows500: 500 });
  got.forEach((g, i) => expect(g.figma, `[전제] ${NAMES[i]} Figma table 노드`).not.toBe('null'));
  fs.mkdirSync(GOLD, { recursive: true });
  const bad = [];
  for (let i = 0; i < NAMES.length; i++) {
    const n = NAMES[i], g = got[i];
    const html = norm(g.html, g.ids), figma = norm(g.figma, g.ids);
    const fh = path.join(GOLD, `${n}.html`), fj = path.join(GOLD, `${n}.figma.json`), fp = path.join(GOLD, `${n}.png`);
    let png = null;
    if (n !== 'rows-500') {
      await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), await page.evaluate((k) => window.__tbl[k].id, i));
      png = await page.locator(`#${await page.evaluate((k) => window.__tbl[k].id, i)}`).screenshot();
    }
    if (UPDATE) {
      fs.writeFileSync(fh, html); fs.writeFileSync(fj, figma); if (png) fs.writeFileSync(fp, png); fs.writeFileSync(META, JSON.stringify({ ...(fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')) : {}), machine: os.hostname() }, null, 2) + '\n');
      continue;
    }
    if (html !== fs.readFileSync(fh, 'utf8')) bad.push(`${n}: 저장 HTML`);
    if (figma !== fs.readFileSync(fj, 'utf8')) bad.push(`${n}: Figma JSON`);
    if (png) {
      const d = await pixelDiff(page, png.toString('base64'), fs.readFileSync(fp).toString('base64'));
      if (d.n !== 0 && ON_GOLDEN_HOST) bad.push(`${n}: 픽셀 ${JSON.stringify(d)}`);
      else if (d.n !== 0) { const t = `${n}: n ${d.n} · colors ${d.colors} · 이 기계 ${os.hostname()} ≠ 기준판 ${GOLDEN_HOST} = 적기만`; console.log(`S0 픽셀(다른 기계) ${t}`); test.info().annotations.push({ type: 'pixel-other-host', description: t }); }
      else expect(d.colors, `[전제] ${n} 그림에 색이 둘 이상`).toBeGreaterThan(1);
    }
  }
  if (UPDATE) test.info().annotations.push({ type: 'golden', description: `written ${GOLD}` });
  expect(bad, '기준판과 다른 것').toEqual([]);
  expect(errs).toEqual([]);
});
