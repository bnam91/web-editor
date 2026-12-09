/* c8b-liner-open-same.dom.spec.js — 지디: 라이너 곡선 글이 «꽉 폭이면 저장된 text-align 따름»(pos 고침 예정) — 옛 프로젝트를 열기만 해서 그림이 바뀌면 안 됨 · ⛔앱 손 0
 *   입력: env LNR_PROJ_DIR = 현빈 프로젝트 «사본의 사본»(돌리는 손이 만듦) — 그 아래 lnr_ 든 proj json 을 찾아 ★시험 임시 루트(mkTmpRoot)로 복사한 뒤 그 복사본만 읽음(원 폴더 쓰기 0 · 전후 sha256 같음 단언)
 *   잼: 쪽마다 applyProjectData(ial-width-copy 열기 길) → 누름 0 · 배율 100 멈춤 · 글꼴 준비 뒤 모든 [id^="lnr_"] 의 곡선 글 상자(svg.lnr-svg text) x·w(블럭 왼끝 기준 · 레이아웃 px)
 *   바탕: LNR_BASE_WRITE=1 → tests/fixtures/c8b-liner-open-same.json 에 씀(9cb66a7b9 에서 한 번) · 보통 = 그 자와 ±1px 대조(고친 머리)
 * 실행(돌리는 손):
 *   바탕 뜸: LNR_PROJ_DIR=<사본의 사본> LNR_BASE_WRITE=1 npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 "/dom/c8b-liner-open-same\.dom\.spec\.js"
 *   대조:   LNR_PROJ_DIR=<사본의 사본> npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 "/dom/c8b-liner-open-same\.dom\.spec\.js" */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { mkTmpRoot } = require('../unit/_tmproot.js');

const DIR = process.env.LNR_PROJ_DIR || '';
const FIX = path.join(__dirname, '..', 'fixtures', 'c8b-liner-open-same.json');
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function findProj(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { const r = findProj(f); if (r) return r; }
    else if (e.name.endsWith('.json') && fs.statSync(f).size < 200e6) { const t = fs.readFileSync(f, 'utf8'); if (t.includes('"pages"') && /id=\\?"lnr_/.test(t)) return f; }
  }
  return null;
}

test('L1 옛 프로젝트 열기만 = 라이너 곡선 글 상자 x·w 그대로(±1px · 바탕 = 9cb66a7b9)', async ({ page }) => {
  test.skip(!DIR, 'LNR_PROJ_DIR 없음(사본 판에서만 돈다)');
  test.setTimeout(300000);
  const src = findProj(DIR);
  expect(src, `[전제] ${DIR} 아래 lnr_ 든 proj json`).toBeTruthy();
  const h0 = sha(src);
  const tmp = mkTmpRoot('c8b-liner-open-same-');
  const copy = path.join(tmp, 'proj.json'); fs.copyFileSync(src, copy);   // 원 폴더는 읽기·복사만 · 앱엔 복사본
  const data = JSON.parse(fs.readFileSync(copy, 'utf8'));
  const pages = (data.pages || []).filter((p) => /id=\\?"lnr_|id="lnr_/.test(String(p.canvas || '')));
  expect(pages.length, '[전제] 라이너 든 쪽 있음').toBeGreaterThan(0);

  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  const got = {};
  for (const pg of pages) {
    const d = { ...data, currentPageId: pg.id || data.currentPageId, pages: [pg, ...data.pages.filter((p) => p !== pg)] };
    await page.evaluate((d) => window.applyProjectData(d), d);
    await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
    await page.waitForFunction(() => { const ls = [...document.querySelectorAll('#canvas [id^="lnr_"]')]; return ls.length > 0 && ls.every((b) => b.querySelector('svg.lnr-svg text')); }, null, { timeout: 30000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // 글꼴 뒤 다시 그림 한 틀
    const m = await page.evaluate(() => {
      const out = {};
      for (const b of document.querySelectorAll('#canvas [id^="lnr_"]')) {
        const sec = b.closest('.section-block'), z = sec ? sec.getBoundingClientRect().width / sec.offsetWidth : 1;
        const t = b.querySelector('svg.lnr-svg text'), br = b.getBoundingClientRect(), tr = t.getBoundingClientRect();
        out[b.id] = { x: Math.round((tr.left - br.left) / z * 10) / 10, w: Math.round(tr.width / z * 10) / 10 };
      }
      return out;
    });
    got[pg.id || `p${pages.indexOf(pg)}`] = m;
  }
  console.log('[라이너 글 상자]', JSON.stringify(got));
  if (process.env.LNR_BASE_WRITE === '1') {
    fs.mkdirSync(path.dirname(FIX), { recursive: true }); fs.writeFileSync(FIX, JSON.stringify(got, null, 1));
    console.log('LNR 바탕 씀', FIX);
  } else {
    expect(fs.existsSync(FIX), `[전제] 바탕 자 ${FIX}(LNR_BASE_WRITE=1 로 9cb66a7b9 에서 먼저 뜸)`).toBe(true);
    const base = JSON.parse(fs.readFileSync(FIX, 'utf8'));
    const bad = [];
    for (const [pid, blocks] of Object.entries(base)) for (const [id, v] of Object.entries(blocks)) {
      const n = got[pid]?.[id];
      if (!n) bad.push(`${pid}/${id} 없음`);
      else if (Math.abs(n.x - v.x) > 1 || Math.abs(n.w - v.w) > 1) bad.push(`${pid}/${id} x ${v.x}→${n.x} · w ${v.w}→${n.w}`);
    }
    for (const [pid, blocks] of Object.entries(got)) for (const id of Object.keys(blocks)) if (!base[pid]?.[id]) bad.push(`${pid}/${id} 바탕에 없음`);
    expect(bad, '★열기만으로 라이너 곡선 글 상자 바뀜 0(±1px)').toEqual([]);
  }
  expect(sha(src), '[지킴] 원 사본 파일 바이트 그대로(쓰기 0)').toBe(h0);
  console.log('[콘솔 오류]', JSON.stringify(errs.slice(0, 8)));   // 사본은 그림이 안 실려 오류가 날 수 있음 — 판정엔 안 씀
});
