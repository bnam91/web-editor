/* U403 Q1 실앱 확인(지디 SHAPE 판 ② · 탑-b 청 · 탑 261227) — 블럭 파 shape 1316a562e 가 fill «−» 를 걷어 지우기 = «눈 끔»
 * 조건: 눈 끔이 캔버스·PNG(html2canvas 길 · block-opacity B4 꼴) 둘 다에서 채움을 안 그림 = «투명» 과 같음
 * 블럭 = 22 rect · 25 ellipse · 26 polygon · 27 star(#shape-fill-eye) · 45 bridge(#brg-fill-eye) · 넣는 식 = check-census(_u403-S3 openBlock · 깃발 다 켬)
 * 잣대 = 블럭 사각 안 «채움 색(색 칸 값 ±12)» 화소 수 · 양성 = 눈 켬일 때 그 수 ≥ 20(자리·색을 바로 잼) · 판정 = 눈 끔 뒤 ≤ max(2, 켬의 1%) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const CASES = [['22', 'shape'], ['25', 'shape'], ['26', 'shape'], ['27', 'shape'], ['45', 'brg'], ['32', 'grb']];   /* 32 = 지디 CHART 판 ④ · 눈 = color-text:end(탑-b 36d1675fa) */
const EYE = { shape: '#shape-fill-eye', brg: '#brg-fill-eye', grb: '#grb-fillsec-eye' };
const HEX = { shape: '#shape-color-hex', brg: '#brg-hex', grb: '#grb-label-hex' };

/* 화소 셈(브라우저 안) — data URL 그림의 사각 [x,y,w,h] 안에서 rgb 가 c 와 ±12 인 화소 수(2px 걸음) */
const countIn = (page, url, box, rgb) => page.evaluate(async ([u, b, c]) => {
  const img = new Image(); img.src = u; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(Math.max(0, Math.round(b[0])), Math.max(0, Math.round(b[1])), Math.max(1, Math.round(b[2])), Math.max(1, Math.round(b[3])));
  let n = 0;
  for (let y = 0; y < d.height; y += 2) for (let x = 0; x < d.width; x += 2) { const i = (y * d.width + x) * 4; if (Math.abs(d.data[i] - c[0]) <= 12 && Math.abs(d.data[i + 1] - c[1]) <= 12 && Math.abs(d.data[i + 2] - c[2]) <= 12) n++; }
  return n;
}, [url, box, rgb]);

/* 캔버스 = 실제 화면(블럭 사각 스샷) · 고름 풀고 찍음(고름 테두리 뺌) */
async function canvasCount(page, rgb) {
  await page.evaluate(() => window.deselectAll?.());
  await page.waitForFunction(() => !document.querySelector('#canvas .selected'), null, { timeout: 5000 });
  const r = await page.evaluate(() => { const b = window.__u3T.getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; });
  const buf = await page.screenshot({ clip: r });
  return countIn(page, 'data:image/png;base64,' + buf.toString('base64'), [0, 0, r.width, r.height], rgb);
}

/* PNG = 앱 내보내기 길(prepareCloneForCapture → captureCloneToCanvas · html2canvas) · 블럭 사각을 섹션 좌표로 옮겨 셈 */
async function pngCount(page, rgb) {
  const out = await page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    const t = window.__u3T, sec = t.closest('.section-block');
    const sr = sec.getBoundingClientRect(), br = t.getBoundingClientRect(), z = sr.width / sec.offsetWidth;
    const clone = await ex.prepareCloneForCapture(sec, 860, false); ex.renderComponentsInClone(clone);
    const { canvas } = await ex.captureCloneToCanvas(clone, 860, '#ffffff', false, sec); clone.remove();
    const s = canvas.width / 860;
    return { url: canvas.toDataURL('image/png'), box: [(br.left - sr.left) / z * s, (br.top - sr.top) / z * s, br.width / z * s, br.height / z * s] };
  });
  return countIn(page, out.url, out.box, rgb);
}

const rgbOf = (hex) => { const h = String(hex || '').replace('#', '').trim(); return h.length === 6 ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) : null; };

for (const [n, kind] of CASES) {
  test(`Q1 ${n} 눈 끔 = 캔버스·PNG 채움 없음(${EYE[kind]})`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await boot(page);
    await openBlock(page, n);
    /* 32: 새 그래프는 labelColor 없음 → #grb-label-hex 빈칸이 정상(«미설정» · prop-graph.js:443 · 탑-b 261227) → 진한 색을 넣고 패널 onApply 와 같은 길(renderGraph :1139)로 그린 뒤 패널 다시 엶 */
    if (kind === 'grb') await page.evaluate(() => { const b = window.__u3T; b.dataset.labelColor = '#e0245e'; window.renderGraph(b); window.pushHistory?.('시험 · 32 라벨 색'); window.openPanelForBlock(b); });   /* 이력 한 칸으로 박음 — 안 박으면 눈 끔 undo 가 라벨 색까지 걷어 양성 0(ef2 32 undo canvas 0) */
    const hex = await page.evaluate((s) => document.querySelector('#panel-right ' + s)?.value || '', HEX[kind]);
    const rgb = rgbOf(hex);
    expect(rgb, `[전제] ${n} 채움 색 칸 ${HEX[kind]} 값 «${hex}»`).not.toBeNull();
    const onC = await canvasCount(page, rgb), onP = await pngCount(page, rgb);
    console.log(`[q1 ${n}] 켬 canvas ${onC} png ${onP} · 색 ${hex}`);
    expect(onC, `[양성] ${n} 눈 켬 캔버스에 채움 색 화소`).toBeGreaterThanOrEqual(20);
    expect(onP, `[양성] ${n} 눈 켬 PNG 에 채움 색 화소`).toBeGreaterThanOrEqual(20);
    await page.evaluate(() => window.openPanelForBlock(window.__u3T));
    const eye = page.locator('#panel-right ' + EYE[kind]);
    await expect(eye, `[전제] ${n} 눈 단추 보임`).toBeVisible();
    expect(await eye.getAttribute('aria-disabled'), `[전제] ${n} 눈 살아있음(_fill-section.js:113)`).not.toBe('true');
    await eye.click();
    const offC = await canvasCount(page, rgb), offP = await pngCount(page, rgb);
    console.log(`[q1 ${n}] 끔 canvas ${offC} png ${offP}`);
    expect(offC, `★${n} 눈 끔 뒤 캔버스에 채움 남음(켬 ${onC})`).toBeLessThanOrEqual(Math.max(2, Math.floor(onC / 100)));
    expect(offP, `★${n} 눈 끔 뒤 PNG 에 채움 남음(켬 ${onP})`).toBeLessThanOrEqual(Math.max(2, Math.floor(onP / 100)));
    /* 지디 덧(261227): 인라인 fillOpacity 는 «그 순간»만 보증 → 다시 그린 뒤에도 끔이어야 함(키만 남고 그릴 때 안 읽으면 채움이 돌아옴) */
    const id = await page.evaluate(() => window.__u3T.id);
    const again = async (why) => {
      const c = await canvasCount(page, rgb), p = await pngCount(page, rgb);
      console.log(`[q1 ${n}] ${why} canvas ${c} png ${p}`);
      expect(c, `★${n} ${why} 뒤 캔버스 채움 돌아옴(켬 ${onC})`).toBeLessThanOrEqual(Math.max(2, Math.floor(onC / 100)));
      expect(p, `★${n} ${why} 뒤 PNG 채움 돌아옴(켬 ${onP})`).toBeLessThanOrEqual(Math.max(2, Math.floor(onP / 100)));
    };
    /* ① undo = 양성(켬으로 돌아와 채움 보임 · 다시 그림이 키를 읽음) → redo = 끔 */
    await page.evaluate(() => window.undo());
    await page.evaluate((i) => { window.__u3T = document.getElementById(i) || window.__u3T; }, id);   /* undo 가 노드를 갈아 끼움 → 옛 __u3T 사각 0(ef-q56 «clip.width 0» 6) */
    const undoC = await canvasCount(page, rgb);
    console.log(`[q1 ${n}] undo canvas ${undoC}`);
    expect(undoC, `[양성] ${n} undo 뒤 채움 돌아와야 함(눈 끔이 이력 한 칸)`).toBeGreaterThanOrEqual(20);
    await page.evaluate(() => window.redo());
    await page.evaluate((i) => { window.__u3T = document.getElementById(i) || window.__u3T; }, id);
    await again('undo→redo');
    /* ② 다른 블럭 갔다 오기(섹션 고름 → 그 블럭 다시 고름 · 패널 다시 그림) */
    await page.evaluate((i) => { const t = document.getElementById(i); window.selectSection?.(t.closest('.section-block')); window.openPanelForBlock(t); window.__u3T = t; }, id);
    await again('다른 고름 갔다 옴');
    /* ③ 프로젝트 다시 열기(serialize → 캔버스 비움 → applyProjectData · _frame-judge-294 reopen 꼴) */
    await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
    await page.waitForFunction((i) => !!document.getElementById(i), id, { timeout: 10000 });
    await page.evaluate((i) => { window.__u3T = document.getElementById(i); }, id);
    await again('다시 열기');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
