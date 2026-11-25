/* 성능 자 공용 부품 — 장면 짓기·재기·끌기(frame-grid-perf · drag-trace 가 같이 쓴다 · 두 벌 금지). */
const { bootApp } = require('../../dom/_root-harness.js');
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
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { void document.documentElement.offsetHeight; r(); }))));   // rAF 두 번 + 강제 읽기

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
    return { sx: a.left + a.width / 2, sy: a.top + a.height / 2, dx: b.left + b.width / 2, dy: b.top + Math.min(b.height / 2, 40) };
  }, model);
  // 표본 창 = 끌기만(지디 261125 · 태양 가라앉힘 실측): 빌드가 남긴 첫 스타일 계산(S8 3272)과 «마우스 첫 진입» :hover 재계산(editor-blocks.css:1074 · 23~30ms)은 창 밖에서 치른다.
  //   첫 진입은 숨기지 않는다 → entryMs(진입 둘레 rAF 최대 틈)로 따로 남긴다.
  await settle(page);
  await page.evaluate(() => { window.__pfEntry = []; let last = performance.now(); window.__pfEntryOn = true; const tk = (t) => { if (!window.__pfEntryOn) return; window.__pfEntry.push(t - last); last = t; requestAnimationFrame(tk); }; requestAnimationFrame(tk); });
  await page.mouse.move(pts.sx, pts.sy);
  const entryMs = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { window.__pfEntryOn = false; r(Math.round(Math.max(0, ...window.__pfEntry) * 10) / 10); }))));
  await settle(page);
  await page.evaluate(() => {
    window.__pfFrames = []; window.__pfAt = []; let last = performance.now(); window.__pfOn = true;
    const tick = (t) => { if (!window.__pfOn) return; window.__pfFrames.push(t - last); window.__pfAt.push(t); last = t; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    window.__pfDropAt = null; document.addEventListener('drop', () => { window.__pfDropAt = performance.now(); }, { capture: true, once: true });
  });
  const t0 = Date.now();
  await page.mouse.down();
  await page.mouse.move(pts.sx + 10, pts.sy + 10, { steps: 3 });
  // 표본 ≥100 프레임(지디 261124 — ~20 프레임이면 p95 = 최악 1프레임) · 한 프레임에 한 걸음(실제 마우스 꼴) · 옛/새 같은 걸음 수 · FG_DRAG_STEPS
  const N = Number(process.env.FG_DRAG_STEPS || 120), x0 = pts.sx + 10, y0 = pts.sy + 10;
  for (let i = 1; i <= N; i++) {
    await page.mouse.move(x0 + (pts.dx - x0) * i / N, y0 + (pts.dy - y0) * i / N);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
  }
  await page.evaluate(() => { window.__pfUpAt = performance.now(); });
  await page.mouse.up();
  // 고정 대기 0(dom-fixed-wait-census H2 — 이 파일은 DOM spec 공용 하네스) · 놓은 뒤 표본이 드롭 닻 창(+250ms)을 다 덮을 때까지
  await page.waitForFunction(() => { const a = window.__pfAt; return a.length && a[a.length - 1] >= (window.__pfDropAt ?? window.__pfUpAt) + 260; }, null, { timeout: 5000 });
  const wall = Date.now() - t0;
  return page.evaluate(({ wall, entryMs }) => {
    window.__pfOn = false;
    const D = window.__pfDropAt, at = window.__pfAt, fr = window.__pfFrames;   // 드롭 닻 창(-20 ~ +250ms) 최대 틈 — 하네스가 드롭을 «덮지 않는다»의 자
    const dw = D == null ? [] : fr.filter((_, i) => i > 0 && at[i] >= D - 20 && at[i] - fr[i] <= D + 250);
    const f = window.__pfFrames.slice(1).sort((x, y) => x - y);
    const q = (p) => f.length ? Math.round(f[Math.min(f.length - 1, Math.floor(p * f.length))] * 10) / 10 : null;
    const src = document.getElementById('pfSrc') || [...document.querySelectorAll('.text-block')].pop();
    const now = src ? ((src.closest('[data-grid-cell]') || src.closest('.grd-cell')) ? 'cell' : 'sec') : 'gone';   // 옛 G9 = 블럭이 줄이 되며 사라진다(gone)
    const moved = now === 'gone' || (src && (src.closest('[data-grid-cell]') || {}).id !== window.__pfFrom);
    return { p50: q(0.5), p95: q(0.95), max: f.length ? Math.round(f[f.length - 1] * 10) / 10 : null, frames: f.length, wallMs: wall, moved, entryMs, dropMax: dw.length ? Math.round(Math.max(...dw) * 10) / 10 : null };
  }, { wall, entryMs });
}

module.exports = { SCENES, boot, build, measure, dragProbe };
