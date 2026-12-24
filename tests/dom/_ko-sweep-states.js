/* _ko-sweep-states.js — 0.9.16 A 한글→영어 시험(86·20행 · intel-f9 · 탑 261224) 공용 «패널 상태 전수» 틀
 *   상태 = 로스터 모든 블럭(_block-roster-294 · 입구 산 것) + 섹션 + 페이지(안 고름) + 프레임(쌓기) + 흐름 안 글 + 글 둘 멀티선택
 *   각 상태 = 섹션 하나 판에 넣고 selectBlock(정본 디스패치)로 패널을 연다 · 패널 하나씩 읽고 다음 상태 · Math.random 씨앗 고정(id 흔들림 0)
 *   ⛔공유 하네스(_root-harness.js) 손 0 · 관리자 켬은 부르는 spec 이 require('./_ng-admin.js') */
const { expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { addKind } = require('./_block-roster-294.js');
const { resolveRoster } = require('./_panel-sections.js');

const seeded = () => { let s = 7; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(seeded);
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); window.__secEl = () => sec; });
  return errs;
}
const panelUp = (page) => expect(page.locator('#panel-right .panel-body .prop-section').first()).toBeAttached();
const viaPage = (page, fn) => async () => { await page.evaluate(fn); await panelUp(page); return null; };

async function states(page) {
  const roster = (await resolveRoster(page)).filter((k) => k.entryOk);
  const out = roster.map((k) => [k.cls, async () => { const r = await addKind(page, k); if (r.err) return r.err; await page.evaluate((id) => window.selectBlock(id), r.id); await panelUp(page); return null; }]);
  out.push(['section', viaPage(page, () => { window.deselectAll?.(); window.selectSection(window.__secEl()); })]);
  out.push(['page', viaPage(page, () => { window.deselectAll?.(); window.showPageProperties(); })]);
  out.push(['frame-stack', viaPage(page, () => { window.deselectAll?.(); const s = window.__secEl(); window.selectSection(s); window.addFrameBlock(); const f = [...s.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); f.id = f.id || 'ko_f'; window.selectBlock(f.id); })]);
  out.push(['flow-child-text', viaPage(page, () => { window.deselectAll?.(); const s = window.__secEl(); window.selectSection(s); window.addFrameBlock(); const f = [...s.querySelectorAll('.frame-block:not([data-text-frame])')].pop();
    window.deselectAll?.(); window._activeFrame = f; window.addTextBlock('body', { content: 'flow' }); const t = [...f.querySelectorAll('.text-block')].pop(); t.id = t.id || 'ko_t'; window._activeFrame = null; window.selectBlock(t.id); })]);
  out.push(['multisel', viaPage(page, () => { window.deselectAll?.(); const s = window.__secEl(); for (let i = 0; i < 2; i++) { window.selectSection(s); window.addTextBlock('body'); } const t = [...s.querySelectorAll('.text-block')].slice(-2); window.deselectAll?.(); t.forEach((b) => b.classList.add('selected')); window.showFlowMultiSelPanel(); })]);
  return out;
}
/* 상태마다 read(page) 를 부른다 → { seen: {이름: 값}, errs } · only 주면 그 상태만 */
async function eachState(page, read, only) {   // only = 상태 이름 목록(없으면 전부)
  const errs0 = await scene(page); const seen = {}; const errs = [];
  for (const [name, open] of (await states(page)).filter(([n]) => !only || only.includes(n))) {
    const e = await open().catch((x) => String(x.message).slice(0, 80));
    if (e) { errs.push(`${name}: ${e}`); continue; }
    seen[name] = await read(page, name);
  }
  return { seen, errs, bootErrs: errs0 };
}
module.exports = { eachState };
