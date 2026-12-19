/* rp-324-paste-tpl-ab-btn-f4.dom.spec.js — #324 회귀(미카사3 실앱 ✘ · train 3c8f35036 · 대조 8e84f6223 = 있음): 섹션 붙여넣기·섹션 템플릿 넣기 뒤 툴바 A/B 단추 빠짐
 *   시험 손 f4 · 고칠 손 f7 · 바탕 train 366a5d93c · 앱 0 · 길 = 앱 함수(copySelected/pasteClipboard · saveAsTemplate/insertTemplate = 템플릿 「삽입」 단추 함수) · 진짜 ⌘C/V 0
 *   R1 [빨] 섹션 붙여넣기 → 새 섹션 툴바 단추 넷(메모·보호·AI·A/B) ② 저장 HTML section-toolbar 0
 *   R2 [빨] 섹션 템플릿 넣기 → 같은 둘
 *   K  [대조] 다시 열기(저장 → applyProjectData) = 섹션마다 단추 넷 · 저장 HTML section-toolbar 0(지금 초)
 *   [전제] 새 섹션(원본) 단추 넷 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const FOUR = ['ab', 'ai', 'memo', 'protected'];
async function scene(page) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'qA'; window.deselectAll();
    for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.__btns = (s) => { const tb = s.querySelector(':scope > .section-toolbar, .section-toolbar'); return tb ? [...tb.querySelectorAll('.st-btn')].map((b) => (b.classList.contains('st-ab-btn') ? 'ab' : b.classList.contains('st-ai-fill-btn') ? 'ai' : b.classList.contains('st-memo-btn') ? 'memo' : b.classList.contains('st-protected-btn') ? 'protected' : String(b.className))).sort() : null; };
    window.__savedTb = () => JSON.parse(window.serializeProject()).pages.reduce((n, p) => n + (String(p.canvas).match(/section-toolbar/g) || []).length, 0);
  });
  expect(await page.evaluate(() => window.__btns(document.getElementById('qA'))), '[전제] 새 섹션 툴바 단추 넷').toEqual(FOUR);
  return errs;
}
const newSec = (page, act) => page.evaluate(async (act) => {
  const pre = new Set(document.querySelectorAll('#canvas .section-block'));
  const A = document.getElementById('qA');
  if (act === 'paste') { window.deselectAll(); window.selectSection(A); window.copySelected(); await window.pasteClipboard(); }
  else { const store = new Map(), base = window.electronAPI;   // 3판: 템플릿 저장소 = 메모리(e104 setup 꼴 · 하네스 electronAPI 가짜)
    window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'saveTemplateCanvas' ? async (id, html) => { store.set(id, html); return { ok: true }; } : k === 'loadTemplateCanvas' ? async (id) => store.get(id) ?? null : base?.[k]) });
    await window.saveAsTemplate(A, 'q324-sec', '기타', '', [], 'section'); const tpl = window.loadTemplates().find((t) => t.name === 'q324-sec'); window.deselectAll(); window.selectSection(A); await window.insertTemplate(tpl); }   // 2판: e104 G1 처럼 섹션 고른 채 넣기(안 고르면 안 들어감)
  for (let i = 0; i < 6; i++) await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const s = [...document.querySelectorAll('#canvas .section-block')].find((e) => !pre.has(e));
  return s ? { btns: window.__btns(s), saved: window.__savedTb() } : null;
}, act);
for (const [k, act, nm] of [['R1', 'paste', '섹션 붙여넣기'], ['R2', 'tpl', '섹션 템플릿 넣기']]) {
  test(`${k} [빨] ${nm} 뒤 툴바 단추 넷(A/B 포함) · 저장 HTML 툴바 0`, async ({ page }) => {
    const errs = await scene(page);
    const r = await newSec(page, act);
    expect(r, `[전제] ${nm} = 새 섹션 생김`).not.toBeNull();
    expect.soft(r.btns, `① ${nm} 뒤 툴바 단추 = 메모·보호·AI·A/B 넷(다시 연 판과 같음)`).toEqual(FOUR);
    expect.soft(r.saved, `② ${nm} 뒤 저장 HTML section-toolbar 0(#324)`).toBe(0);
    expect(errs).toEqual([]);
  });
}
test('K [대조] 다시 열기 = 섹션마다 단추 넷 · 저장 HTML 툴바 0', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(async () => {
    await window.addSection(); const data = JSON.parse(window.serializeProject());
    await window.applyProjectData(data); for (let i = 0; i < 6; i++) await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { btns: [...document.querySelectorAll('#canvas .section-block')].map((s) => window.__btns(s)), saved: window.__savedTb() };
  });
  expect(r.btns.length, '[전제] 섹션 둘').toBe(2);
  expect(r.btns, '다시 연 섹션마다 단추 넷').toEqual([FOUR, FOUR]);
  expect(r.saved, '다시 연 뒤 저장 HTML 툴바 0').toBe(0);
  expect(errs).toEqual([]);
});
