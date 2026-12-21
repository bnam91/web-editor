/* rp-306-position-align-pressed-f4 — #306 T6-15717-03 Position › Alignment 켜진 단추 표시 0 빨(미카사 헤드리스 재현 084315ed · 탑 261216 · 앱 0 · 바탕 train f3792e0ff)
 *   A1~A3 [빨] 텍스트 · 아이콘글 · 표 블럭 진짜 클릭 → Design Position 절 «Alignment» 줄 섹션 정렬 단추(«… — section») 중 켜짐(class active 또는 aria-pressed=true) ≥ 1 · «Also align text» 토글은 셈 밖
 *   AC [대조] 에셋 = 그 줄 Center 켜짐(지금 초) · TC [대조] 텍스트 Typography «Text align» 켜짐(지금 초)
 *   미카사 판 = 사용자 프로젝트 사본 · 이 시험 = 새 블럭(프로젝트 파일 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitHitRect } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; /* 둘째 판(탐침 m3/p1): 왼위 근처 누름 = 아이콘글 패널 안 열림 → 가운데(미카사 판 그대로) */ }, id); await f2(page); { const h = await waitHitRect(page, '#' + id); p[0] = h.cx; p[1] = h.cy; }   /* 흔들림 굳힘(TRIAGE2 TC) — 스크롤이 멎고 가운데 점 임자 = 그 블럭일 때 누름(옛: 한 번 잰 점) */
  await page.mouse.click(p[0], p[1]); await f2(page); }
/* 셋째 판(m3 r2 · 39/40 아이콘글 패널 안 열림): 아이콘글 = text-block.icon-text-block · 진짜 누름은 글 편집으로 들어가 패널이 빔 → 차림 = 앱 문 selectBlock + showTextProperties(재는 손 = 그 뒤 타자·읽기만) */
const openItb = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id);

const alignRow = (page) => page.evaluate(() => { const pr = document.getElementById('panel-right');
  const rows = [...pr.querySelectorAll('.prop-field-label, .prop-label')].filter((l) => /^alignment$/i.test(l.textContent.trim()) && l.getClientRects().length);
  const btns = rows.flatMap((l) => [...(l.nextElementSibling ? [l.nextElementSibling] : []), ...l.parentElement.querySelectorAll('.prop-align-group, [role=group]')]).flatMap((g) => [...g.querySelectorAll('button')]);
  const uniq = [...new Set(btns)].filter((b) => b.getClientRects().length);
  const sect = uniq.filter((b) => /— section$/.test(b.getAttribute('aria-label') || b.title || ''));   // 둘째 판(탐침 m3/p1): «Also align text» 토글(늘 켜짐)은 정렬 자리 아님 → 섹션 정렬 단추만
  return { rows: rows.length, btns: sect.length, on: sect.filter((b) => b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('aria-label') || b.title || '?') }; });
const KINDS = [['A1', '텍스트', "window.addTextBlock('body', { content: 'align me' })", '#canvas .text-block'], ['A2', '아이콘글', 'window.addIconTextBlock()', '#canvas .icon-text-block'], ['A3', '표', 'window.addTableBlock()', '#canvas .table-block']];
for (const [tag, name, fn, sel] of KINDS) test(`${tag} [빨] #306 ${name} Position › Alignment 켜진 단추 ≥ 1`, async ({ page }) => {
  const errs = await boot(page); const id = await add(page, fn, sel); if (tag === 'A2') await openItb(page, id); else await clickId(page, id);
  /* 21행(07b5cc46e) 뒤 표 몸 칸 진짜 클릭 = 칸 고름(패널 머리 «1 cell … Esc = block») → 사용자 길 Esc 로 블럭 고름 패널(Position 절) — 전제 바로잡음 · 단언 무변 */
  if (tag === 'A3') { await page.keyboard.press('Escape'); await f2(page);
    expect(await page.evaluate(() => /Esc = block/.test(document.querySelector('#panel-right .prop-block-label')?.textContent || '')), '[전제] Esc 뒤 표 블럭 패널(칸 고름 아님)').toBe(false); }
  await rpTab(page, 'design'); await f2(page);
  const a = await alignRow(page);
  expect(a.rows > 0 && a.btns > 0, `[전제] Design «Alignment» 줄·단추 보임(${JSON.stringify(a)})`).toBe(true);
  expect(a.on.length >= 1, `#306 ${name} Alignment 켜진 단추 0(${JSON.stringify(a)})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('AC [대조] 에셋 Position › Alignment = 켜진 단추 있음', async ({ page }) => {
  const errs = await boot(page); const id = await add(page, 'window.addAssetBlock()', '#canvas .asset-block'); await clickId(page, id); await rpTab(page, 'design'); await f2(page);
  const a = await alignRow(page);
  expect(a.on.length >= 1, `[대조] 에셋(${JSON.stringify(a)})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('TC [대조] 텍스트 Typography Text align = 켜진 단추 있음', async ({ page }) => {
  const errs = await boot(page); const id = await add(page, "window.addTextBlock('body', { content: 'align me' })", '#canvas .text-block'); await clickId(page, id); await rpTab(page, 'design'); await f2(page);
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#panel-right [aria-label="Text align"]')].some((g) => g.getClientRects().length)), { message: '[전제] Typography Text align 줄 보임' }).toBe(true);   // 패널이 그려진 뒤 셈
  const on = await page.evaluate(() => [...document.querySelectorAll('#panel-right [aria-label="Text align"]')].filter((g) => g.getClientRects().length).flatMap((g) => [...g.querySelectorAll('button')]).filter((b) => b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true').length);
  expect(on >= 1, `[대조] Text align 켜짐 ${on}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
