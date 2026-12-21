/* ng-245b-wrap-plus-undo-red.dom.spec.js — #245 ⌘Z 바이트 빨 먼저(미카사 실앱 39fd2bdf4 · QA-245-39fd run4 ⑤ · intel-탑-b-ngopen · 탑-b 261219 · 앱 0)
 *   바탕 = tp/0915-245-on-9c80 39fd2bdf4(ng 9c80d0e53 + #245)
 *   실앱 길(미카사 run4 S): 섹션 글 Body + 에셋 → 글 클릭 + 에셋 ⇧클릭 → ⌥⌘G(프레임으로 감싸기 = Free 프레임 · 글 = 그 프레임 직속 text-block)
 *     → 글 한 번 클릭 = 그 프레임 고름 → 아래 ＋ 진짜 클릭(그리드 2×1) → 진짜 ⌘Z 한 번
 *   실앱 결과: 그리드 풀리고 Free 로 오나 첫 자식 id 바뀜(tb_… → ss_m… = 새 글 틀) ⇒ 처음 아님
 *   헤드리스 ng-245 R4 는 초 — 그 장면은 addTextBlock 으로 프레임 안 글(글 틀째)이라 길 다름 · 여기는 ⌥⌘G 꼴(글 틀 벗긴 맨 text-block)
 *   R1 ★⌘Z 한 번 = ＋ 누르기 전과 같음: 프레임 자손 id 차례 같음 · 저장본 바이트 같음(고름 꼴 class 만 걷음)
 *   차림은 앱 함수(섹션·글·에셋 넣기) · 고름·감싸기·＋·⌘Z = 진짜 손 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
/* 바이트 잣대 = 고름 꼴 class + 앱 «편집 아님» 명부(js/non-edit-roster.js NON_EDIT_ATTRS = draggable true/false · history.js _NON_EDIT_ATTR_RE 와 같은 낱말) — 첫 판 고침 위 ×1: id 같고 draggable="false" 둘만 다름 */
const saved = (page) => page.evaluate(() => window.serializeProject().replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, '').replace(/\s?draggable=\\?"(?:true|false)\\?"/g, ''));
const center = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);
const ownerAt = (page, p, id) => page.evaluate(({ p, id }) => { const t = document.elementFromPoint(p.x, p.y), e = document.getElementById(id); return !!t && (t === e || e.contains(t)); }, { p, id });

test('R1 ★⌥⌘G 로 감싼 Free 프레임 ＋(그리드) 뒤 ⌘Z 한 번 = 바뀌기 전과 같음(자식 id·저장본 바이트)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bt = new Set(sec.querySelectorAll('.text-block')), ba = new Set(sec.querySelectorAll('.asset-block'));
    window.addTextBlock('body', { content: '감쌀 글' }); window.addAssetBlock();
    const t = [...sec.querySelectorAll('.text-block')].find((e) => !bt.has(e)), a = [...sec.querySelectorAll('.asset-block')].find((e) => !ba.has(e));
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return { sec: sec.id, t: t?.id, a: a?.id, tInTf: !!t?.parentElement?.closest('[data-text-frame="true"]') };
  });
  expect({ t: !!s.t, a: !!s.a }, '[전제] 섹션에 글·에셋').toEqual({ t: true, a: true });
  /* 진짜 손: 글 클릭 + 에셋 ⇧클릭 */
  /* 장면 굳힘 2(×3 1/3 «글 클릭 = 글 고름» 거짓 · 탑-b 261220 · 단언 무변): 점 다시 셈 → 임자 = 글 [전제] → 클릭 → 고름 될 때까지 ≤3 */
  for (let i = 0; i < 3; i++) {
    await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), s.t); await frames2(page);
    const pt = await center(page, s.t); expect(await ownerAt(page, pt, s.t), '[전제] 글 점 임자 = 글').toBe(true);
    await page.mouse.click(pt.x, pt.y); await frames2(page);
    if (await page.evaluate((t) => document.getElementById(t).classList.contains('selected'), s.t)) break;
    await page.waitForFunction((t) => document.getElementById(t).classList.contains('selected'), s.t, { timeout: 1000 }).catch(() => {});
    if (await page.evaluate((t) => document.getElementById(t).classList.contains('selected'), s.t)) break;
  }
  /* 장면 굳힘(×3 2/3 흔들림 · 탑-b 261220 · 단언 무변): 글 고름 poll → 에셋 점 다시 셈 → ⇧클릭 · 둘 고름 될 때까지 ≤3 */
  await expect.poll(() => page.evaluate((t) => document.getElementById(t).classList.contains('selected'), s.t), { message: '[전제] 글 클릭 = 글 고름', timeout: 3000 }).toBe(true);
  for (let i = 0; i < 3; i++) {
    /* 글 고른 뒤 글 손잡이·툴바가 에셋 가운데를 덮는 때가 있음(×3 1/3) → 에셋 상자를 6×6 으로 훑어 임자 = 에셋인 첫 점 */
    const pa = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), own = [];
      for (let j = 1; j < 6; j++) for (let i = 1; i < 6; i++) { const x = r.left + r.width * i / 6, y = r.top + r.height * j / 6, t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) own.push({ x, y }); }
      return own[Math.floor(own.length / 2)] || null; }, s.a);
    expect(pa, '[전제] 에셋 점 임자 = 에셋(훑어 한 점)').not.toBe(null);
    await page.keyboard.down('Shift'); await page.mouse.click(pa.x, pa.y); await page.keyboard.up('Shift'); await frames2(page);
    if (await page.evaluate(({ t, a }) => [t, a].every((id) => document.getElementById(id).classList.contains('selected')), s)) break;
  }
  expect(await page.evaluate(({ t, a }) => [t, a].map((id) => document.getElementById(id).classList.contains('selected')), s), '[전제] 글·에셋 둘 다 고름').toEqual([true, true]);
  /* 진짜 ⌥⌘G */
  await page.keyboard.press('Meta+Alt+KeyG'); await frames2(page);
  const F = await page.evaluate(({ t, a }) => { const tb = document.getElementById(t), f = tb?.parentElement?.closest('.frame-block:not([data-text-frame])');
    return f ? { id: f.id, free: f.dataset.freeLayout === 'true', kids: [...f.children].filter((k) => /-block\b/.test(k.className)).map((k) => k.id), aIn: f.contains(document.getElementById(a)) } : null; }, s);
  expect(F && { free: F.free, kids: F.kids, aIn: F.aIn }, `[전제] ⌥⌘G = Free 프레임 · 글 직속(실앱 꼴) ${JSON.stringify(F)}`).toEqual({ free: true, kids: [s.t, s.a], aIn: true });
  /* 글 한 번 클릭 = 그 프레임 고름(실앱 ①) */
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const pt2 = await center(page, s.t); await page.mouse.click(pt2.x, pt2.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected') && window._activeFrame?.id === id, F.id), '[전제] 글 클릭 = 프레임 고름').toBe(true);
  const before = await saved(page), idsB = await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('[id]')].map((e) => e.id), F.id);
  /* 진짜 아래 ＋ */
  /* 장면: 에셋 든 프레임이 길어 아래 ＋ 가 뷰 밖(y 1296 · 뷰 900) → 프레임 아래 끝을 뷰 안으로(실앱 = 손이 스크롤) */
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'end', behavior: 'instant' }), F.id); await frames2(page); await frames2(page);
  await page.evaluate((id) => { const b = [...document.querySelectorAll('.fg-to-grid[data-dir="down"]')].find((e) => e.getClientRects().length); if (!b) return;
    const over = b.getBoundingClientRect().top - innerHeight / 2; if (over <= 0) return;   // ＋ 는 프레임 밑 +6 · 아래 띠는 떠 있는 도구막대(fp-btn)가 덮음 → ＋ 를 뷰 가운데로
    for (let p = document.getElementById(id).parentElement; p; p = p.parentElement) { const oy = getComputedStyle(p).overflowY; if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(oy)) { p.scrollTop += over; return; } } }, F.id);
  await frames2(page); await frames2(page);
  const plus = await page.evaluate((id) => { const bs = [...document.querySelectorAll('.fg-to-grid[data-dir="down"]')], b = bs.find((e) => e.getClientRects().length); if (!b) return { n: bs.length };
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
    return { x, y, n: bs.length, hit: !!t && (t === b || b.contains(t)), top: t ? String(t.className).split(' ')[0] + '#' + t.id : null, vh: innerHeight }; }, F.id);
  expect({ shown: plus.x != null, hit: plus.hit }, `[전제] 아래 ＋ 보임 · 점 임자 = ＋ ${JSON.stringify(plus)}`).toEqual({ shown: true, hit: true });
  await page.mouse.click(plus.x, plus.y); await frames2(page);
  expect(await page.evaluate((id) => window.isFrameGridHost(document.getElementById(id)), F.id), '[전제] ＋ = 그리드').toBe(true);
  /* 진짜 ⌘Z 한 번 */
  await page.keyboard.press('Meta+KeyZ');
  await expect.poll(() => page.evaluate((id) => { const f = document.getElementById(id); return !!f && !window.isFrameGridHost(f); }, F.id), { message: '[전제] ⌘Z = 그리드 풀림', timeout: 5000 }).toBe(true);
  const after = await saved(page), idsA = await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('[id]')].map((e) => e.id), F.id);
  expect(idsA, `R1 ⌘Z 뒤 프레임 자손 id 차례 = 처음(앞 ${idsB.join(',')} · 뒤 ${idsA.join(',')})`).toEqual(idsB);
  expect(after === before, 'R1 ⌘Z 뒤 저장본 바이트 = ＋ 앞').toBe(true);
  expect(errs).toEqual([]);
});
