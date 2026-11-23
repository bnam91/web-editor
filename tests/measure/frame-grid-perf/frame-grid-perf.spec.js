/* frame-grid-perf.spec.js — 1단계 성능 게이트: «블럭 수 폭증»을 같은 장면 옛/새로 잰다(헤드리스 하네스 · 앱 0 · 9510 무접촉).
 *
 * 장면(PLAN ④-3): S3 = 3×3·칸당 글자 3 · S8 = 8×8·칸당 글자 10(D6 한도 후보 끝) · P10 = 4×4·칸당 3 그리드 10개(한 페이지)
 * 지표(장면마다 old/new):
 *   blocks(.frame-block+.text-block 수 — 새 모델만 의미) · nodes(캔버스 요소 수) · bytes(getSerializedCanvas 길이)
 *   layerMs(buildLayerPanel 중앙값×7) · histMs(pushHistory 중앙값×7 — 매번 한 글자 바꿔 중복 차단 피함)
 *   renderMs(old = renderGridBlock 한 번 = 옛 모델의 «편집 한 번» 값 · new = applyFrameGrid)
 *   drag(글자 하나를 칸→칸 끌기 · rAF 간격 p50/p95/max ms · 한 제스처 벽시계 ms)
 * 시간 단언 없음 — 숫자를 FG_PERF_OUT 에 쓰고 콘솔에 표로 찍는다. 장비·충전 상태는 부르는 쪽이 적는다.
 * ⚠️헤드리스 rAF 는 디스플레이 동기 없이 돈다 — drag p95 는 «상대 비교»(old vs new · 장면 간)로만 읽는다.
 */
const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('../../dom/_root-harness.js');

const OUT = process.env.FG_PERF_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-perf.json');
const SCENES = [
  { key: 'S3', n: 1, C: 3, R: 3, per: 3 },
  { key: 'S8', n: 1, C: 8, R: 8, per: 10 },
  { key: 'P10', n: 10, C: 4, R: 4, per: 3 },
];

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
  });
  return errs;
}

/* 장면 만들기 — 넣기 문을 수천 번 부르면 pushHistory 가 장면을 먼저 무너뜨린다 ⇒ 글자 틀 하나를 만들고 «복제»한다(재는 것은 만든 뒤의 비용). */
async function build(page, s, model) {
  return page.evaluate(({ s, model }) => {
    const sec = document.querySelector('.section-block');
    const inner = sec.querySelector('.section-inner');
    let seq = 0;
    const uid = (p) => `${p}_pf${(seq++).toString(36)}`;
    if (model === 'new') {
      window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
      window.addTextBlock('body', { content: '본문 글자 줄' });
      const tf0 = [...sec.querySelectorAll('.frame-block[data-text-frame]')].pop();
      for (let g = 0; g < s.n; g++) {
        const h = window.makeFrameGrid({ cols: s.C, rows: s.R, colGap: 16, rowGap: 16, cellPad: 12 });
        h.id = uid('ss');
        for (const k of h.children) for (let i = 0; i < s.per; i++) {
          const tf = tf0.cloneNode(true); tf.id = uid('ss');
          tf.querySelectorAll('[id]').forEach(e => { e.id = uid(e.id.split('_')[0] || 'tb'); });
          k.appendChild(tf);
        }
        inner.appendChild(h);
      }
      tf0.remove();
    } else {
      const line = { type: 'body', text: '본문 글자 줄' };
      for (let g = 0; g < s.n; g++) {
        const cols = Array.from({ length: s.C }, () => ({ width: 1, padding: 12, lines: Array.from({ length: s.per }, () => ({ ...line })) }));
        const cells = Array.from({ length: s.R }, () => Array.from({ length: s.C }, () => ({ lines: Array.from({ length: s.per }, () => ({ ...line })) })));
        const row = document.createElement('div'); row.className = 'row'; row.id = uid('row'); row.dataset.layout = 'stack';
        const b = document.createElement('div'); b.className = 'grid-block'; b.id = uid('grd'); b.dataset.type = 'grid';
        Object.assign(b.dataset, { cols: JSON.stringify(cols), cells: JSON.stringify(cells), rows: JSON.stringify(Array.from({ length: s.R }, () => ({ height: 'auto' }))), rowGap: '16', colGap: '16' });
        row.appendChild(b); inner.appendChild(row);
      }
    }
    window.rebindAll(); window.buildLayerPanel(); window.clearHistory?.(); window.deselectAll();
    return true;
  }, { s, model });
}

async function measure(page, model) {
  return page.evaluate(async (model) => {
    const med = (a) => { const b = [...a].sort((x, y) => x - y); return Math.round(b[Math.floor(b.length / 2)] * 100) / 100; };
    const c = document.getElementById('canvas');
    const time = (fn, n = 7) => { const t = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); fn(i); t.push(performance.now() - t0); } return med(t); };
    const anyTb = c.querySelector('.text-block .tb-body, .grd-line');
    const out = {
      blocks: c.querySelectorAll('.frame-block, .text-block').length,
      nodes: c.querySelectorAll('*').length,
      bytes: window.getSerializedCanvas().length,
      layerMs: time(() => window.buildLayerPanel()),
      histMs: time((i) => { if (anyTb) anyTb.dataset.pf = String(i); window.pushHistory(); }),
    };
    if (model === 'old') { const g = c.querySelector('.grid-block'); out.renderMs = time(() => window.renderGridBlock(g)); }
    else { const h = c.querySelector('[data-layout="grid"]'); out.renderMs = time(() => window.applyFrameGrid(h)); }
    return out;
  }, model);
}

/* 끌기 — 새 모델은 칸 안 글자 틀을 다른 칸으로, 옛 모델은 섹션의 글자 블럭을 칸 위로(G9 길). rAF 간격을 잰다. */
async function dragProbe(page, model) {
  const pts = await page.evaluate((model) => {
    const c = document.getElementById('canvas');
    let src, dst;
    if (model === 'new') {
      const h = c.querySelector('[data-layout="grid"]');
      src = h.children[0].querySelector('.text-block'); dst = h.children[h.children.length > 1 ? 1 : 0];
    } else {
      window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
      window.addTextBlock('body', { content: '끌 글' });
      window.deselectAll();
      src = [...c.querySelectorAll('.text-block')].pop();
      dst = c.querySelector('.grd-cell[data-r="0"][data-c="1"]') || c.querySelector('.grd-cell');
    }
    if (!src.id) src.id = 'pfSrc';
    window.__pfFrom = (src.closest('[data-grid-cell]') || src.parentElement).id || 'sec';
    window.selectBlock?.(src.id);   // 고르지 않은 프레임의 자손은 누르기를 못 받는다(css :286) — 고른 뒤 끈다(리뷰 261123)
    src.scrollIntoView({ block: 'center' });
    const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
    window.__pfFrames = []; let last = performance.now(); window.__pfOn = true;
    const tick = (t) => { if (!window.__pfOn) return; window.__pfFrames.push(t - last); last = t; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    return { sx: a.left + a.width / 2, sy: a.top + a.height / 2, dx: b.left + b.width / 2, dy: b.top + Math.min(b.height / 2, 40) };
  }, model);
  const t0 = Date.now();
  await page.mouse.move(pts.sx, pts.sy); await page.mouse.down();
  await page.mouse.move(pts.sx + 10, pts.sy + 10, { steps: 3 });
  await page.mouse.move(pts.dx, pts.dy, { steps: 30 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  const wall = Date.now() - t0;
  return page.evaluate((wall) => {
    window.__pfOn = false;
    const f = window.__pfFrames.slice(1).sort((x, y) => x - y);
    const q = (p) => f.length ? Math.round(f[Math.min(f.length - 1, Math.floor(p * f.length))] * 10) / 10 : null;
    const src = document.getElementById('pfSrc') || [...document.querySelectorAll('.text-block')].pop();
    const now = src ? ((src.closest('[data-grid-cell]') || src.closest('.grd-cell')) ? 'cell' : 'sec') : 'gone';   // 옛 G9 = 블럭이 줄이 되며 사라진다(gone)
    const moved = now === 'gone' || (src && (src.closest('[data-grid-cell]') || {}).id !== window.__pfFrom);
    return { p50: q(0.5), p95: q(0.95), max: f.length ? Math.round(f[f.length - 1] * 10) / 10 : null, frames: f.length, wallMs: wall, moved };
  }, wall);
}

test('frame-grid 성능 게이트 — S3 · S8 · P10 × old/new', async ({ browser }) => {
  const rows = [];
  for (const s of SCENES) for (const model of ['old', 'new']) {
    const page = await browser.newPage();
    try {   // 한 장면이 죽어도 나머지는 잰다(한 판 규칙 — 다시 돌릴 기회가 없다)
      const errs = await boot(page);
      const tb0 = Date.now(); await build(page, s, model); const buildMs = Date.now() - tb0;
      const m = await measure(page, model);
      const d = await dragProbe(page, model);
        const built = await page.evaluate(() => ({ hosts: document.querySelectorAll('#canvas [data-layout="grid"]').length, olds: document.querySelectorAll('#canvas .grid-block').length }));
      rows.push({ scene: s.key, model, ...m, built, drag: d, buildMs, errs: errs.length, errList: errs.slice(0, 3) });
    } catch (e) {
      rows.push({ scene: s.key, model, fail: String(e).slice(0, 300), drag: {} });
    }
    await page.close();
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), host: require('os').hostname(), rows }, null, 1));
  console.log('scene model  blocks  nodes   bytes    layerMs histMs renderMs drag(p50/p95/max·wall)  errs');
  for (const r of rows) if (r.fail) console.log(`${r.scene} ${r.model} FAIL ${r.fail}`); else console.log(`${r.scene.padEnd(5)} ${r.model.padEnd(5)} ${String(r.blocks).padStart(6)} ${String(r.nodes).padStart(6)} ${String(r.bytes).padStart(8)} ${String(r.layerMs).padStart(8)} ${String(r.histMs).padStart(6)} ${String(r.renderMs).padStart(8)}  ${r.drag.p50}/${r.drag.p95}/${r.drag.max}·${r.drag.wallMs}${r.drag.moved ? '' : ' (안 옮겨짐!)'}  ${r.errs}`);
});
