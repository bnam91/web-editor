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
test('S1 8-3 칸 값 프로젝트 — 열기 → 저장 = 바이트 같음(updatedAt·ast id 만 뺌)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const got = await page.evaluate(async (src) => {
    window.applyProjectData(JSON.parse(src));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.deselectAll?.();
    return window.serializeProject();
  }, SRC);
  const out = process.env.GRID_SAVE_OUT;
  if (out) fs.writeFileSync(out, norm(got));
  expect(pick(got), '열기 → 저장 바이트(pages·체크리스트·갤러리)').toBe(pick(SRC));
  expect(errs).toEqual([]);
});
