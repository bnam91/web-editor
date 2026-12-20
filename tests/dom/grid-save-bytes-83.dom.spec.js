/* grid-save-bytes-83.dom.spec.js — ② QA 8-3(지디 · 대성): 쟝 칸 값 사본(C8 9cb66a7b9 에서 저장한 프로젝트 · 칸 배경·여백·모서리·테두리 두 색·행 높이·열 비율 1:2)을
 *   «열기(applyProjectData) → 저장(serializeProject)» 한 바이트가 열기 전 바이트와 같은가.
 *   비교 = updatedAt · assetsTree 의 id(ast_ 무작위)만 빼고 «글자 그대로». 같은 spec 을 C8 머리와 ② 머리 두 곳에서 돌려 두 출력 파일도 맞춰 본다(GRID_SAVE_OUT 이 있으면 정규화한 저장본(전체)을 거기 씀).
 *   ⛔아이맥 DOM 0 — 인텔에서만. 돌린 쪽 머리 이름은 GRID_SAVE_OUT 파일명이 말한다. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');
const SRC = fs.readFileSync(path.join(__dirname, 'fixtures', 'grid-cellvals-c8.json'), 'utf8');
/* 뺀 것: updatedAt · assetsTree 의 ast_ id·addedAt(열 때마다 새로 짓는 기본 폴더 — 사본엔 빈 트리) · id/name(serializeProject 는 안 씀 — 저장 껍데기가 붙인다) */
const norm = (s) => { const o = JSON.parse(s); delete o.updatedAt; (function walk(a) { (a || []).forEach((n) => { if (n) { if (/^ast_/.test(n.id || '')) n.id = 'AST'; delete n.addedAt; } walk(n && n.children); }); })(o.assetsTree); return JSON.stringify(o, null, 2); };
const KEYS = ['version', 'currentPageId', 'pages', 'checklistItems', 'checklistSections', 'imageGallery'];   // 칸 값은 pages 안 — 나머지도 같이
const pick = (s) => { const o = JSON.parse(s); return JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, o[k]])), null, 2); };
test('S1 8-3 칸 값 프로젝트 — 열기 → 저장 = 툴바 마크업만 빠지고 바이트 같음(updatedAt·ast id 만 뺌 · #324)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const R = await page.evaluate(async (src) => {
    window.applyProjectData(JSON.parse(src));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.deselectAll?.();
    const got = window.serializeProject();
    /* ★기대 바뀜(#324 · 지디 판 · f7 f82f540eb — 저장본에 섹션 툴바 0) — 툴바 뺀 자(두 쪽 같은 템플릿으로 다시 씀) */
    const T = document.createElement('template');
    const stripJ = (str, plant) => { const o = JSON.parse(str); let k = 0; (o.pages || []).forEach((p, i) => { if (typeof p.canvas !== 'string') return; T.innerHTML = p.canvas; const tb = T.content.querySelectorAll('.section-toolbar'); k += tb.length; tb.forEach((e) => e.remove());
      if (plant && i === 0) { const b = T.content.querySelector('[id]:not(.section-block)'); if (b) b.setAttribute('data-q324', '1'); } p.canvas = T.innerHTML; }); return { s: JSON.stringify(o), k }; };
    const G = stripJ(got), S = stripJ(src);
    return { got, gotStrip: G.s, srcStrip: S.s, tbOut: G.k, tbSrc: S.k, plantSame: stripJ(got, true).s === S.s };
  }, SRC);
  const out = process.env.GRID_SAVE_OUT;
  if (out) fs.writeFileSync(out, norm(R.got));
  /* ★기대 바뀜(#324 · 지디 판 · f7 f82f540eb — 저장본에 섹션 툴바 0) — 옛 «날 바이트 같음» → «툴바 마크업만 빠지고 나머지 바이트 같음» + 대조 */
  expect(R.tbSrc, '[전제] 옛 저장본(C8)에 섹션 툴바 마크업 있음').toBeGreaterThan(0);
  expect(R.tbOut, '열기 → 저장 = 섹션 툴바 마크업 0(#324)').toBe(0);
  expect(pick(R.gotStrip), '열기 → 저장 바이트(pages·체크리스트·갤러리 · 툴바 뺀) = 걷힌 건 툴바뿐').toBe(pick(R.srcStrip));
  expect(R.plantSame, '[양성대조] 툴바 뺀 자도 블럭 속성 한 칸 다름을 잡음').toBe(false);
  expect(errs).toEqual([]);
});
