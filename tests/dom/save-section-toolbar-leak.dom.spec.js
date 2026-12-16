/* save-section-toolbar-leak.dom.spec.js — 저장본에 편집 UI(section-toolbar) 샘 · 데이터 부류 맨 앞(지디 · 대성 261208) · 시험 = 샤샤
 *   발견: 판10 진단(G5·G7·K1 첫 다름) = 다시 연 뒤 섹션 안 section-toolbar 단추 html 이 serializeProject 에 실림(길이 3797 → 14678)
 *   열기 길 = 실앱과 같은 문: save-load.js initLoad applyAndFinish → applyProjectData(data)(loadProjectForOpen 은 디스크 읽기 · 브라우저 하네스엔 electronAPI 0 → 그 뒤 같은 apply 문)
 *     ⇒ 이 spec 은 캔버스를 손으로 비우지 않음(실앱 apply 와 같게) · 그리드 의존 0(SV1) → 715caf6c3 · 0.9.14 C dev 에서도 돎
 *   SV1 그리드 없는 섹션 하나(글 하나) · 저장 a → applyProjectData(a) → 저장 b = b 에 section-toolbar 0 · a 에도 0 · a === b
 *   SV2 그리드 섹션 같은 장면(addFrameGrid 2×1)
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const count = (s, needle) => s.split(needle).length - 1;

async function run(page, withGrid) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (withGrid) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '저장 샘 시험 글' });
    if (withGrid) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addFrameGrid({ cols: 2, rows: 1 }); }
    window.deselectAll(); window._activeFrame = null;
  }, withGrid);
  await settle(page);
  const r = await page.evaluate(async () => {
    const a = window.serializeProject();
    await window.applyProjectData(JSON.parse(a));   // 실앱 initLoad applyAndFinish 와 같은 문(캔버스 손으로 안 비움)
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const b = window.serializeProject();
    let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return { a, b, i };
  });
  return { errs, ...r };
}
for (const [name, withGrid] of [['SV1 그리드 없는 섹션', false], ['SV2 그리드 섹션', true]]) {
  test(`${name} — 저장 → 실앱 apply 문으로 다시 열기 → 저장 = section-toolbar 0 · 바이트 같음`, async ({ page }) => {
    const s = await run(page, withGrid);
    const T = (v) => v.split(/(?<=[>,{}\[\]])/), A = T(s.a), B = T(s.b); let k = 0; while (k < A.length && k < B.length && A[k] === B[k]) k++;   /* UNIT9 #5(W1) — 고정 창(±80) 대신 구조 조각 첫 다름 · 진단 글만 */
    const diag = s.a === s.b ? '' : ` · 첫 다른 조각 #${k}/${A.length}·${B.length} 전 «${A[k - 1] ?? ''}${A[k] ?? '(끝)'}» 뒤 «${B[k - 1] ?? ''}${B[k] ?? '(끝)'}» · 글자 @${s.i}`;
    expect({ before: count(s.a, 'section-toolbar'), after: count(s.b, 'section-toolbar'), same: s.a === s.b }, `${name}${diag}`).toEqual({ before: 0, after: 0, same: true });
    expect(s.errs).toEqual([]);
  });
}

/* ── SV3 #163 왕복(f5 · 탑 261217 · f8 고침 9480ac4e1 «저장본에서 툴바 걷고 열 때 다시 심음» 덧 빨 · 고정 대기 0)
 *   옛 문서 = 섹션 html 에 section-toolbar(단추 다) 든 저장본(0.9.14 까지 실제로 샌 꼴) — 지금 판 섹션의 산 툴바 html 을 그 자리에 심어 지음
 *   ★열기 → 섹션 단추(.st-btn 꼴 모음) = 새 섹션과 같음 · ★다시 저장 → 저장본 section-toolbar 0 · ★다시 열기 → 단추 다(왕복) */
const btnSet = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].map((s) =>
  [...s.querySelectorAll(':scope > .section-toolbar .st-btn')].map((b) => [...b.classList].filter((c) => c !== 'st-btn' && c !== 'active').sort().join('.')).sort().join(' ')));
test('SV3 #163 옛 문서(툴바 든 저장본) 열기 → 단추 다 · 다시 저장 = 툴바 0 · 다시 열기 = 단추 다', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '왕복 시험 글' }); window.deselectAll(); });
  await settle(page);
  const want = await btnSet(page);
  expect(want[0]?.split(' ').length ?? 0, `[전제] 새 섹션 툴바 단추 ≥2 ${JSON.stringify(want)}`).toBeGreaterThanOrEqual(2);
  /* 옛 문서 짓기 — 저장본 섹션 html 에 산 툴바를 심음(히트존 바로 뒤 = 옛 자리) */
  const old = await page.evaluate(() => { const tb = document.querySelector('#canvas .section-block > .section-toolbar').outerHTML; const d = JSON.parse(window.serializeProject()); let n = 0;
    const walk = (o) => { if (Array.isArray(o)) return o.map(walk); if (o && typeof o === 'object') { for (const k of Object.keys(o)) o[k] = walk(o[k]); return o; }
      if (typeof o === 'string' && o.includes('section-block') && !o.includes('section-toolbar')) { const r = o.replace(/(<div class="section-hitzone">[\s\S]*?<\/div>)/g, (m) => { n++; return m + tb; }); return r; } return o; };
    return { d: walk(d), n }; });
  expect(old.n, '[전제] 옛 문서에 툴바 심음 ≥1').toBeGreaterThan(0);
  expect(JSON.stringify(old.d).includes('section-toolbar'), '[전제] 옛 문서 = 툴바 든 저장본').toBe(true);
  await page.evaluate(async (d) => { await window.applyProjectData(d); }, old.d); await settle(page);
  expect.soft(await btnSet(page), '★옛 문서 열기 → 섹션 단추 다(새 섹션과 같음)').toEqual(want);
  const b = await page.evaluate(() => window.serializeProject());
  expect.soft(count(b, 'section-toolbar'), '★다시 저장 = 저장본 section-toolbar 0').toBe(0);
  await page.evaluate(async (s) => { await window.applyProjectData(JSON.parse(s)); }, b); await settle(page);
  expect.soft(await btnSet(page), '★다시 열기 → 단추 다(왕복)').toEqual(want);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
