/* rp-259-offset-path-contour-f5.dom.spec.js — #259 쉐이프 Offset Path = 일러스트레이터 Offset Path(지디 (나)) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 jihye-탑-g · 앱 0 · train 9074159cd 위
 *   판정: 새 도형 하나(원본 무변 · 한 층 아래 · 이력 한 칸 = 지금대로) · 상자 ±d 말고 «도형 제 윤곽»(별·다각형(기본 = 삼각) 포함 · 모서리 일러 기본 Miter)을 따라 N px 밖/안 · 새 도형 종류 0 · 흐름 = 지금 알림 그대로
 *   지금 = js/offset-path.js:22 사각·원만(«1차는 사각·원만») · 상자 ±2d
 *   ★도형마다(사각·원·별·다각형) d = +10 · −6: 새 도형 생김 · 새 윤곽 표본 점 → 원본 윤곽까지 거리 = |d|
 *     허용: 표본의 90% 이상이 |d| ± 1.5 캔버스 px · 가장 가까운 점 ≥ |d| − 1.5(Miter 꼭짓점 끝은 |d| 보다 멀어도 됨 = 90% 밖 몫)
 *   ★원본 무변(outerHTML 바이트) · [대조] 사각·원 = 지금도 됨(지킴) · 흐름 도형도 새 도형(지킴)
 *   잣대 바꿈(지디 판 261219 «흐름 도형도 됨 · 기본 Miter»): ① 흐름 = 알림 → 흐름도 새 도형 하나 ② 별·다각형 d>0 = Miter 뾰족 끝은 |d| 보다 멀어지는 게 맞음 → 끝 몫(|d|+1.5 넘는 표본) 따로 셈: 끝 몫 ≤ 상한(별 0.6 · 다각형 0.4) · 끝도 Miter 한도 4 안(최대 ≤ 4|d|) · 나머지(변 몫) 90%+ = |d|±1.5 · |d|−1.5 보다 가까운 점 0 은 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function shape(page, type, float = true) {
  return page.evaluate(async ([type, float]) => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .shape-block')); window.addShapeBlock(type);
    const b = [...document.querySelectorAll('#canvas .shape-block')].find((e) => !pre.has(e));
    if (float) { const m = await import('/js/overlay-float.js'); m.enterFloat(m.posElOf(b)); }
    window.deselectAll(); window.selectBlock?.(b.id); window.showShapeProperties?.(b); b.scrollIntoView({ block: 'center' }); return b.id;
  }, [type, float]);
}
/* 윤곽 표본(화면 좌표 → 캔버스 px) */
const outline = (page, id, n) => page.evaluate(([i, n]) => {
  const b = document.getElementById(i), el = b?.querySelector('svg :is(polygon,path,rect,ellipse,circle)'); if (!el) return null;
  const sc = parseFloat((document.getElementById('canvas-scaler')?.style.transform || '').match(/scale\(([^)]+)\)/)?.[1] || '1');
  const m = el.getScreenCTM(), L = el.getTotalLength(), pts = [];
  for (let k = 0; k < n; k++) { const p = el.getPointAtLength((L * k) / n); pts.push([(m.a * p.x + m.c * p.y + m.e) / sc, (m.b * p.x + m.d * p.y + m.f) / sc]); }
  return { tag: el.tagName, pts };
}, [id, n]);
function dist(newPts, oldPts, d) {
  const ds = newPts.map(([x, y]) => Math.min(...oldPts.map(([u, v]) => Math.hypot(x - u, y - v))));
  const ok = ds.filter((v) => Math.abs(v - Math.abs(d)) <= 1.5).length / ds.length;
  const lim = Math.abs(d) + 1.5, edge = ds.filter((v) => v <= lim);   /* 끝 몫 = Miter 뾰족 끝(|d| 보다 먼 표본) */
  const okEdge = edge.length ? edge.filter((v) => Math.abs(v - Math.abs(d)) <= 1.5).length / edge.length : 0;
  return { ok: Math.round(ok * 100) / 100, okEdge: Math.round(okEdge * 100) / 100, tip: Math.round((1 - edge.length / ds.length) * 100) / 100, min: Math.round(Math.min(...ds) * 10) / 10, max: Math.round(Math.max(...ds) * 10) / 10 };
}
async function offset(page, id, d) {
  /* 별·다각형은 지금 Offset 줄 자체가 안 그려짐(prop-shape.js:305 사각·원만) · 흐름 = 단추 막힘 → 칸·단추 없거나 막히면 누르지 않음(30s 기다림 0) */
  const st = await page.evaluate(() => { const f = document.getElementById('shape-offset-d'), b = document.getElementById('shape-offset-apply');
    return { field: !!f, btn: !!b, off: !!b && (b.disabled || b.getAttribute('aria-disabled') === 'true') }; });
  if (!st.field || !st.btn || st.off) return page.evaluate((i) => ({ n: document.querySelectorAll('#canvas .shape-block').length, newId: null, st: 'no-row-or-blocked' }), id);
  const k = await page.evaluate(() => { const e = document.getElementById('shape-offset-d'), c = e?.closest('#panel-right .prop-section[data-sec]'); return c?.dataset.sec === 'special' || c?.dataset.sec === 'content' || c?.dataset.sec === 'kind' ? 'component' : 'design'; });
  await rpTabFor(page, '#shape-offset-d', k);
  const f = page.locator('#shape-offset-d'); await f.scrollIntoViewIfNeeded(); await f.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(d)); await page.keyboard.press('Enter');
  const before = await page.evaluate(() => new Set([...document.querySelectorAll('#canvas .shape-block')].map((e) => e.id)).size);
  await page.locator('#shape-offset-apply').click({ timeout: 3000 }).catch(() => {}); await raf(page);
  return page.evaluate((i) => { const all = [...document.querySelectorAll('#canvas .shape-block')]; const sel = document.querySelector('#canvas .shape-block.selected');
    return { n: all.length, newId: sel && sel.id !== i ? sel.id : null }; }, id);
}

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1600, height: 1100 }); });

for (const type of ['rectangle', 'ellipse', 'star', 'polygon']) {
  for (const d of [10, -6]) {
    test(`#259 ${type} d=${d} = 제 윤곽 따라 ${Math.abs(d)}px ${d > 0 ? '밖' : '안'} · 새 도형 하나 · 원본 무변`, async ({ page }) => {
      const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
      const id = await shape(page, type);
      const orig = await outline(page, id, 400);
      expect(orig, `[전제] ${type} 윤곽 요소`).not.toBe(null);
      /* 원본 바이트 = 고름 표시(class selected)는 뺌(새 도형이 골라져 원본 고름이 풀리는 것 = 지금 꼴 · 첫 판 차이는 그것뿐) */
      /* 둘째 판: 고름 UI(회전 띠·손잡이 div)도 고름 따라 붙고 빠짐 = 문서 내용 아님 → 도형 내용 = svg + dataset + 인라인 style 로 견줌 */
      const bytes = (i) => page.evaluate((i) => { const e = document.getElementById(i); if (!e) return null; return JSON.stringify([e.querySelector('svg')?.outerHTML ?? null, { ...e.dataset }, e.getAttribute('style')]); }, i);
      const html0 = await bytes(id);
      const r = await offset(page, id, d);
      const html1 = await bytes(id);
      expect.soft(html1, `★${type} 원본 무변(바이트)`).toBe(html0);
      expect.soft(r.newId, `★${type} d=${d} 새 도형 하나 생김(지금 사각·원만)`).not.toBe(null);
      if (r.newId) {
        const nw = await outline(page, r.newId, 200);
        const m = dist(nw.pts, orig.pts, d);
        console.log('OFFSET', type, d, orig.tag, nw.tag, JSON.stringify(m));
        const miter = d > 0 && (type === 'star' || type === 'polygon');
        if (miter) {   /* 잣대 바꿈(지디 261219 기본 Miter): 뾰족 끝 몫은 멀어도 됨 — 끝 몫 상한·Miter 한도 4 · 변 몫 90%+ */
          const cap = type === 'star' ? 0.6 : 0.4;
          expect.soft(m.okEdge >= 0.9, `★${type} d=${d} 변 몫 표본 90%+ = ${Math.abs(d)}±1.5px(지금 ${JSON.stringify(m)})`).toBe(true);
          expect.soft(m.tip <= cap, `★${type} d=${d} Miter 끝 몫 ≤ ${cap}(지금 ${JSON.stringify(m)})`).toBe(true);
          expect.soft(m.max <= 4 * Math.abs(d), `★${type} d=${d} 끝도 Miter 한도 4 안(최대 ≤ ${4 * Math.abs(d)} · 지금 ${m.max})`).toBe(true);
        } else expect.soft(m.ok >= 0.9, `★${type} d=${d} 새 윤곽 표본 90%+ = 원본 윤곽에서 ${Math.abs(d)}±1.5px(지금 ${m.ok} · ${m.min}~${m.max})`).toBe(true);
        expect.soft(m.min >= Math.abs(d) - 1.5, `★${type} d=${d} 새 윤곽이 원본에 ${Math.abs(d)}px 보다 가깝게 붙은 점 0(지금 최소 ${m.min})`).toBe(true);
      }
      expect.soft(errs, errs.join(' | ')).toEqual([]);
    });
  }
}

test('#259 [지킴] 흐름 도형도 새 도형 하나(잣대 바꿈 · 지디 261219 «흐름 도형도 됨»)', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const id = await shape(page, 'star', false);
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .shape-block').length);
  const r = await offset(page, id, 10);
  expect(r.n, '[지킴] 흐름 도형 Offset = 새 도형 하나 늘어남').toBe(n0 + 1);
  expect(r.newId, '[지킴] 새 도형이 골라짐(원본 아님)').not.toBe(null);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* 덧(샤샤 리뷰 40aea35e5 #3 · 탑 261219 · 시험만): 흐름 프레임 «안» 도형 = 옛 막힘 그대로(섹션 흐름 직속만 풀림) — 단추 흐림 + 까닭 «Ignore Auto Layout» · 새 도형 0 */
test('#259 [지킴] 흐름 프레임 안 도형 = 막힘 그대로(단추 흐림 + 옛 까닭 · 새 도형 0)', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const [id, fid] = await page.evaluate(() => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec);
    const preF = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock({ fullWidth: true });   /* v2: 기본 addFrameBlock() = 자유 배치(data-free-layout) → 흐름 프레임 = fullWidth(block-factory.js:502 흐름 갈래) */
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !preF.has(e) && !e.dataset.textFrame);
    window._activeFrame = f; const pre = new Set(document.querySelectorAll('#canvas .shape-block')); window.addShapeBlock('rectangle');
    const b = [...document.querySelectorAll('#canvas .shape-block')].find((e) => !pre.has(e));
    f.id = f.id || 'f5fl'; { const w = b.closest('.frame-block'); if (w && !f.contains(w)) f.appendChild(w.closest('.row') || w); }   /* v3: 방금 만든 빈 프레임 = 오브젝트 고름 → 다음 형제로 감(_insFrameGate) → 흐름 프레임 안으로 옮김(rp-248 장면 꼴) */ window.deselectAll(); window.selectBlock?.(b.id); window.showShapeProperties?.(b); b.scrollIntoView({ block: 'center' }); return [b.id, f.id];
  });
  /* v3(261219 · v2 ×3 [전제] 빨 = 시험 탓): 도형은 제 래퍼 프레임(makeFrameBlock · 블럭 absolute) 안 → closest('.frame-block') = 래퍼(자유). 잴 것 = «만든 흐름 프레임 f 가 래퍼를 품음 · f 자유 아님 · 래퍼가 f 안에서 띄움 아님» */
  const pre = await page.evaluate(([i, fi]) => { const b = document.getElementById(i), f = document.getElementById(fi), w = b?.closest('.frame-block'); return { inFrame: !!f && w !== f && f.contains(w), free: f?.dataset.freeLayout === 'true', abs: !!w && getComputedStyle(w).position === 'absolute' }; }, [id, fid]);
  expect(pre, '[전제] 도형 = 흐름 프레임 안(자유 배치 아님 · 띄움 아님)').toEqual({ inFrame: true, free: false, abs: false });
  await page.waitForSelector('#shape-offset-apply', { state: 'attached' });
  await rpTabFor(page, '#shape-offset-apply', 'component');
  const btn = page.locator('#shape-offset-apply');
  await expect(btn, '[지킴] 흐름 프레임 안 = 단추 흐림').toBeDisabled();
  await expect(btn, '[지킴] 옛 까닭 title').toHaveAttribute('title', /Ignore Auto Layout/);
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .shape-block').length);
  await btn.click({ force: true }); await raf(page);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .shape-block').length), '[지킴] 새 도형 0').toBe(n0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
