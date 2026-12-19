/* train-16-sticker-top-under-title-guard-b.dom.spec.js — #16 STICKER-TOP-SHIFT-UNDER-TITLE-RECORD-01 지킴(재현 0 · 닫음 근거) · imac-탑-b-빨 · 앱 0 · 바탕 train ab71ba258
 *   원문: 미카사 21판 저장본(repro-128 사본) — 섹션 기본 제목 밑 형광펜(섹션 직속 absolute)이 저장본에선 top ~150 밀려 밑 에셋 자리(622).
 *     탐침 E 로 잰 손짓(넣기·빈 곳 클릭·맨클릭×2·⌥ 0거리 끌기·제목 뒤 인포그래픽 흐름 넣기) = 안 밂. 못 잰 손짓 = 인포그래픽 손잡이 끌기·더블클릭 + ⌘S.
 *     사본의 사본(proj.json) 실측: 형광펜 stk data-y 624 = 이미 밀린 채 저장됨(열기 손짓으론 원인 못 봄)
 *   장면: 섹션 > 제목 글(h2) + 에셋 · 형광펜 highlightB = 제목 바로 밑(섹션 직속 absolute)
 *   R1 못 잰 손짓 차례대로 — ① 제목 뒤 인포그래픽 흐름 넣기 ② 인포그래픽 진짜 더블클릭 ③ 인포그래픽 폭 손잡이 꼴(updateGridBlock width 줄임 · 손잡이 끝 효과) ④ 저장 = serializeProject → applyProjectData(다시 열기)
 *      → 각 손짓 뒤 형광펜 top(style · 섹션 기준 화면) = 처음 그대로 · 고정 대기 0 · 진짜 ⌘ 키 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const stk = (page) => page.evaluate(() => { const s = document.querySelector('#canvas .sticker-block'), sec = s?.closest('.section-block');
  if (!s || !sec) return null; const sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;
  return { top: s.style.top, dy: Math.round((s.getBoundingClientRect().top - sec.getBoundingClientRect().top) / z), direct: s.parentElement === sec || s.parentElement?.classList.contains('section-inner') }; });

test('R1 ★제목 밑 형광펜 — 인포그래픽 넣기·더블클릭·폭 손잡이 꼴·저장 다시 열기 = 형광펜 top 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('h2'); const t = [...sec.querySelectorAll('.text-block')].pop(); t.id = t.id || 'T16';
    window.deselectAll(); window.selectSection(sec); window.addAssetBlock('standard');
    const sr = sec.getBoundingClientRect(), tr = t.getBoundingClientRect(), sc = document.getElementById('canvas-scaler'), z = sr.width / sec.offsetWidth;
    window.deselectAll(); window.selectSection(sec);
    window.addStickerBlock({ shape: 'highlightB', x: Math.round((tr.left - sr.left) / z), y: Math.round((tr.bottom - sr.top) / z) + 6 });
    window.deselectAll();
    sec.scrollIntoView({ block: 'start', behavior: 'instant' });
    return { t: t.id, sec: sec.id };
  });
  await frames2(page);
  const s0 = await stk(page);
  expect(s0 && { direct: s0.direct }, `[전제] 형광펜 = 섹션 직속(${JSON.stringify(s0)})`).toEqual({ direct: true });
  const log = { s0 };
  // ① 제목 뒤 인포그래픽 흐름 넣기(제목 고름 → 넣기 = 고른 블럭 다음)
  const ig = await page.evaluate((tid) => { const t = document.getElementById(tid); window.deselectAll(); t.classList.add('selected'); window.selectSection(t.closest('.section-block')); t.classList.add('selected'); const b = window.addInfographicBlock(); if (b) b.id = b.id || 'IG16'; window.deselectAll(); return b?.id || null; }, ids.t);
  expect(ig, '[전제] 인포그래픽 넣음').toBeTruthy();
  await frames2(page); log.s1 = await stk(page);
  // ② 인포그래픽 진짜 더블클릭(빈 곳 → 인포그래픽 가운데)
  const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(40, r.height / 2) }; }, ig);
  await page.mouse.dblclick(p.x, p.y); await frames2(page); await page.keyboard.press('Escape'); await frames2(page); log.s2 = await stk(page);
  // ③ 폭 손잡이 끝 효과 = 폭 줄임(손잡이 끌기의 정본 길)
  await page.evaluate((id) => { const w = document.getElementById(id).offsetWidth; window.updateGridBlock(id, { width: Math.max(200, Math.round(w * 0.6)) }); window.deselectAll(); }, ig);
  await frames2(page); log.s3 = await stk(page);
  // ④ 저장 → 다시 열기
  await page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); window.deselectAll(); await window.applyProjectData(d); });
  await frames2(page); await frames2(page); log.s4 = await stk(page);
  console.log('#16', JSON.stringify(log));
  const k = (s) => s && { top: s.top, dy: s.dy };
  expect({ s1: k(log.s1), s2: k(log.s2), s3: k(log.s3), s4: k(log.s4) }, '★R1 손짓마다 형광펜 top 그대로').toEqual({ s1: k(s0), s2: k(s0), s3: k(s0), s4: k(s0) });
  expect(errs).toEqual([]);
});
