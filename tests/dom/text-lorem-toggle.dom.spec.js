/* text-lorem-toggle — 189 AUDIT1128-DUMMY-SLIDER-01(현빈 11577 · 0.9.14_t1 «일단 고쳐줘» · 11556 두 줄 안을 대체)
 *   더미 = Typography 절 머리 엔드슬롯 «더미» 켬/끔 단추 하나(# 스타일 번호 옆) · 켜면 높이만큼 영어(lorem) 낱말로 꽉 · 껐다 켜면 새 낱말로 바로
 *   한글/로렘·문장/문단·슬라이더·개수 칸 없음.
 * D1 단추 자리 = Typography 절 머리(엔드슬롯 꼴 .prop-chain-btn[data-part=end-slot]) · # 단추가 있으면 그 바로 뒤 · Content 절에 옛 더미 칸 0
 * D2 진짜 클릭 켬 → 눌림 · 글 = 라틴 낱말만(마침표 0 · 한글 0) · 높이 그대로 · 글이 상자 안 · 꽉(낱말 하나 더 = 넘침)
 * D3 끔 → 켜기 전 글·안내문구 표식 그대로 · 눌림 풀림 · ⌘Z = 켠 꼴 · ⌘Z 한 번 더 = 처음
 * D4 껐다 켬 → 다른 낱말(새 씨앗) · 높이 그대로
 * D5 auto 상자 — 켬 = 그 순간 높이를 굳힘(높이 그대로) · 글 상자 안
 * D7 진짜 글(굵게·줄바꿈 섞임)이 든 블럭에서 켬 → ⌘Z 한 번 = 원래 글 바이트 그대로 · 켬 = 이력 1칸(지디 261201)
 * D8 한 줄 auto 높이 불릿 켬 → li 마다 문장 하나 이상(마침표로 끝 · 낱말 하나 «Sint» 아님 · 189 미카사 49판) · 글이 상자 안
 * D6 사용자 글로 고치면(한 글자) 패널 다시 그릴 때 단추 = 꺼짐
 * 양성대조: 옛 판(f4c02dff5) = #txt-lorem-toggle 없음 → D1~D6 빨강(첫 단언).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, settledRect } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, fixedH, kind = 'body') {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); c.querySelector('.section-block').id = 'sL'; window.applyZoom?.(100); });
  await waitZoomSettled(page, 100);
  await page.evaluate(([fixedH, kind]) => {
    const sec = document.getElementById('sL'); document.getElementById('canvas-wrap').scrollTop = 0; sec.scrollIntoView({ block: 'start' });
    const before = new Set(sec.querySelectorAll('.text-block')); window.deselectAll(); window.selectSection(sec); window.addTextBlock(kind);
    const tb = [...sec.querySelectorAll('.text-block')].find((x) => !before.has(x)); tb.id = 'tbL';
    const ed = tb.querySelector('[class^="tb-"]'); if (ed) ed.style.fontSize = '18px';
    const f = tb.closest('.frame-block[data-text-frame]') || tb; f.id = 'tfL';
    if (fixedH) { f.dataset.fixedH = String(fixedH); f.style.minHeight = fixedH + 'px'; }
    window.clearHistory?.();
  }, [fixedH, kind]);
  const xy = await settledRect(page, '#tbL [class^="tb-"]').then((r) => [r.left + Math.min(20, r.width / 2), r.top + r.height / 2]);
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.evaluate(() => { if (!document.getElementById('txt-lorem-toggle')) window.showTextProperties?.(document.getElementById('tbL')); });
  await page.waitForFunction(() => !!document.getElementById('txt-lorem-toggle'), null, { timeout: 5000 });
  await page.evaluate(() => document.activeElement?.blur?.());   // 글 편집 칸에서 빠짐(⌘Z 가 글 편집 되돌리기로 안 가게)
  return errs;
}
const st = (page) => page.evaluate(() => {
  const b = document.getElementById('tbL'), f = document.getElementById('tfL'), e = b.querySelector('[class^="tb-"]');
  const mh = f.style.minHeight; f.style.minHeight = ''; const content = f.offsetHeight; f.style.minHeight = mh;
  return { h: f.offsetHeight, content, fh: f.dataset.fixedH ?? null, text: e.textContent, html: e.innerHTML, ph: e.dataset.isPlaceholder ?? null,
    pressed: document.getElementById('txt-lorem-toggle')?.getAttribute('aria-pressed') ?? null, mark: !!window.loremMark?.(b) };
});
const click = async (page) => { await page.click('#txt-lorem-toggle'); await raf(page); };

test('D1 단추 = Typography 머리 엔드슬롯(# 옆) · Content 옛 더미 칸 0', async ({ page }) => {
  const errs = await scene(page, 600);
  const r = await page.evaluate(() => {
    const b = document.getElementById('txt-lorem-toggle'), head = b?.closest('.prop-sec-head'), sec = head?.closest('.prop-section');
    const code = document.getElementById('txt-code-fold-toggle');
    return { sec: sec?.dataset.sec ?? null, inHead: head?.parentElement === sec, part: b?.dataset.part ?? null, cls: b?.classList.contains('prop-chain-btn') ?? null,
      afterCode: code ? (code.parentElement === head && code.nextElementSibling === b) : 'no-code',
      oldCtl: document.querySelectorAll('#txt-lorem-unit, #txt-lorem-count, #txt-lorem-count-slider, #txt-lorem-lang, #txt-lorem-run').length,
      label: b?.getAttribute('aria-label') ?? null, pressed: b?.getAttribute('aria-pressed') ?? null };
  });
  expect(r.afterCode === true || r.afterCode === 'no-code', `# 단추가 있으면 그 바로 뒤 ${r.afterCode}`).toBe(true);
  expect({ ...r, afterCode: undefined }).toEqual({ sec: 'typography', inHead: true, part: 'end-slot', cls: true, afterCode: undefined, oldCtl: 0, label: '더미', pressed: 'false' });
  expect(errs).toEqual([]);
});

test('D2 켬 = 라틴 낱말로 꽉 · 높이 그대로 · 상자 안', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  const a = await st(page);
  const more = await page.evaluate(() => { const b = document.getElementById('tbL'), m = window.loremMark(b); window.applyLorem(b, { unit: m.u, lang: m.l, seed: m.s, n: m.n + 1 }); const f = document.getElementById('tfL'), mh = f.style.minHeight; f.style.minHeight = ''; const c = f.offsetHeight; f.style.minHeight = mh; return { c, n: window.loremMark(b).n, m: m.m }; });
  console.log('[D2 실측]', JSON.stringify({ h: a.h, content: a.content, words: a.text.trim().split(/\s+/).length, more }));
  expect([a.pressed, a.mark, a.h, a.content <= 600], '★눌림 · 표식 · 높이 600 그대로 · 글 상자 안').toEqual(['true', true, 600, true]);
  expect([/^[A-Za-z]+( [A-Za-z]+)+$/.test(a.text.trim()), /[가-힣.]/.test(a.text)], `★라틴 낱말만(문장 마침표·한글 0) ${a.text.slice(0, 80)}`).toEqual([true, false]);
  expect(more.n, '★꽉 = 최대(한 낱말 더 청해도 최대)').toBe(more.m);
  expect(a.text.trim().split(/\s+/).length > 50, '★높이만큼(600px = 낱말 수십 개 이상)').toBe(true);
  expect(errs).toEqual([]);
});

test('D3 끔 = 켜기 전 글 · ⌘Z 두 번 = 켬 → 처음', async ({ page }) => {
  const errs = await scene(page, 600);
  const a0 = await st(page);
  await click(page);
  const on = await st(page);
  await click(page);
  const off = await st(page);
  expect([off.pressed, off.mark, off.html, off.ph, off.h], '★끔 = 켜기 전 글·표식 · 높이 그대로').toEqual(['false', false, a0.html, a0.ph, 600]);
  await page.evaluate(() => window.undo()); await raf(page);
  const u1 = await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').textContent);
  expect(u1, '★⌘Z 1 = 켠 꼴').toBe(on.text);
  await page.evaluate(() => window.undo()); await raf(page);
  const u2 = await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').textContent);
  expect(u2, '★⌘Z 2 = 처음').toBe(a0.text);
  expect(errs).toEqual([]);
});

test('D4 껐다 켬 = 새 낱말 · 높이 그대로', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page); const a = await st(page);
  await click(page); await click(page); const b = await st(page);
  expect([b.pressed, b.h, b.content <= 600], '★다시 켬 · 높이 그대로 · 상자 안').toEqual(['true', 600, true]);
  expect(b.text !== a.text, '★껐다 켜면 다른 낱말').toBe(true);
  expect(errs).toEqual([]);
});

test('D5 auto 상자 — 켬 = 그 순간 높이를 굳힘', async ({ page }) => {
  const errs = await scene(page, 0);
  const a0 = await st(page);
  expect(a0.fh, '[전제] 높이 auto').toBeNull();
  await click(page);
  const a = await st(page);
  expect([a.h, a.fh, a.content <= a0.h + 1, a.pressed], `★높이 그대로(${a0.h}) · 굳힘 · 상자 안 · 눌림`).toEqual([a0.h, String(a0.h), true, 'true']);
  expect(errs).toEqual([]);
});

test('D6 사용자 글로 고치면 단추 = 꺼짐', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  await page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); e.appendChild(document.createTextNode(' x')); window.showTextProperties?.(document.getElementById('tbL')); });
  await page.waitForFunction(() => !!document.getElementById('txt-lorem-toggle'));
  expect(await page.getAttribute('#txt-lorem-toggle', 'aria-pressed'), '★고친 글 = 사용자 글 = 꺼짐').toBe('false');
  expect(errs).toEqual([]);
});

test('D7 진짜 글 위에 켬 → ⌘Z 한 번 = 원래 글 바이트 그대로 · 켬 = 이력 1칸', async ({ page }) => {
  const errs = await scene(page, 600);
  await page.evaluate(() => {
    const e = document.querySelector('#tbL [class^="tb-"]');
    e.innerHTML = '진짜 <b>글</b> 첫 줄<br>둘째 줄 &amp; 끝'; delete e.dataset.isPlaceholder;
    window.clearHistory?.(); window.pushHistory?.();   // 사용자가 쓴 상태 = 이력 바닥(실앱은 글 편집 끝에 찍힘)
  });
  const a0 = await st(page);
  await click(page);
  const on = await st(page);
  expect([on.pressed, on.text !== a0.text], '[전제] 켬 = 글이 덮임').toEqual(['true', true]);
  await page.evaluate(() => window.undo()); await raf(page);
  const u = await page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); return { html: e.innerHTML, ph: e.dataset.isPlaceholder ?? null, lorem: document.getElementById('tbL').dataset.lorem ?? null }; });
  expect(u, '★⌘Z 한 번 = 원래 글 바이트 그대로 · 표식 0').toEqual({ html: a0.html, ph: a0.ph, lorem: null });
  await page.evaluate(() => window.redo()); await raf(page);
  const r = await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').textContent);
  expect(r, '★켬 = 이력 1칸(⌘Z 한 번에 원래 · ⌘⇧Z 한 번에 켠 글)').toBe(on.text);
  expect(errs).toEqual([]);
});

test('D8 한 줄 auto 높이 불릿 — 켬 = li 마다 문장 하나 이상(낱말 하나 아님)', async ({ page }) => {
  const errs = await scene(page, 0, 'bullet');
  await page.evaluate(() => { const ul = document.querySelector('#tbL ul, #tbL ol'); if (ul) { while (ul.children.length > 1) ul.lastElementChild.remove(); ul.firstElementChild.textContent = 'a'; } const e = document.querySelector('#tbL [class^="tb-"]'); if (e) e.style.fontSize = '36px'; });   // 한 줄 불릿 · 36px(미카사 49판 D4-bullet-on: 폭 716 · 36 이면 문장 하나가 두 줄 = «한 문장도 안 들어가는 높이» → 낱말 «Sint»)
  const a0 = await st(page);
  expect(a0.fh, '[전제] 높이 auto').toBeNull();
  await click(page);
  const r = await page.evaluate(() => [...document.querySelectorAll('#tbL li')].map((l) => l.textContent.trim()));
  const a = await st(page);
  console.log('[D8 실측]', JSON.stringify({ h0: a0.h, h: a.h, fh: a.fh, li: r }));
  expect(r.length >= 1, '[전제] li 있음').toBe(true);
  expect(r.every((t) => /\.$/.test(t) && t.split(/\s+/).length >= 4), `★li 마다 문장(마침표 · 낱말 여럿) ${JSON.stringify(r)}`).toBe(true);
  expect([a.content <= Number(a.fh) + 1, a.pressed], '★글이 상자 안 · 눌림').toEqual([true, 'true']);
  expect(errs).toEqual([]);
});

/* ★지디 261201(189 덧 c2a2991be 뒤) — 켤 때 auto(Hug) 상자를 «잰 높이로 굳힘»(fixedH) = 높이 모드가 고정으로 바뀐다.
   D9 끄면 auto 로 돌아온다(원래 Hug 가 끈 뒤 고정으로 남으면 안 됨) · D10 ⌘Z 한 번이면 글·높이 모드 둘 다 돌아온다. */
test('D9 auto 상자 켬 → 끔 = 높이 모드 auto(Hug) 로 · 높이 = 켜기 전', async ({ page }) => {
  const errs = await scene(page, 0);
  const a0 = await st(page);
  expect(a0.fh, '[전제] 높이 auto').toBeNull();
  await click(page);
  expect((await st(page)).fh, '[전제] 켬 = 굳힘').not.toBeNull();
  await click(page);
  const b = await st(page);
  const mh = await page.evaluate(() => document.getElementById('tfL').style.minHeight);
  expect({ fh: b.fh, mh, h: b.h, pressed: b.pressed }, '★끔 = auto(fixedH 없음 · min-height 없음) · 높이 = 켜기 전').toEqual({ fh: null, mh: '', h: a0.h, pressed: 'false' });
  expect(errs).toEqual([]);
});
test('D10 auto 상자 켬 → ⌘Z 한 번 = 글 · 높이 모드 auto 둘 다', async ({ page }) => {
  const errs = await scene(page, 0);
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });   // 켜기 전 = 이력 바닥
  const a0 = await st(page);
  await click(page);
  expect((await st(page)).fh, '[전제] 켬 = 굳힘').not.toBeNull();
  await page.evaluate(() => window.undo()); await raf(page);
  const u = await page.evaluate(() => { const f = document.getElementById('tfL'), e = document.querySelector('#tbL [class^="tb-"]'); return { fh: f.dataset.fixedH ?? null, mh: f.style.minHeight, html: e.innerHTML, lorem: document.getElementById('tbL').dataset.lorem ?? null }; });
  expect(u, '★⌘Z 한 번 = 높이 auto · 글 그대로 · 표식 0').toEqual({ fh: null, mh: '', html: a0.html, lorem: null });
  expect(errs).toEqual([]);
});

/* ★미카사 52판(871170b10 · 지디 261201) — confirmed-0914-53
   D11 auto «본문»(불릿 아님) 36px = 켜도 지금 높이 그대로 채움(«문장 하나 높이»는 불릿만 · 49판 58 그대로)
   D12 진짜 글 → 켬 → ⌘Z → ⇧⌘Z → 끔 = 원래 글 그대로(옛: 빈칸 — 켜기 전 글을 요소 키 메모리에만 둬 다시 하기 뒤 못 찾음) */
test('D11 auto 본문 36px — 켬 = 높이 그대로(58 · 문장 높이로 안 늘림)', async ({ page }) => {
  const errs = await scene(page, 0);
  await page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); e.style.fontSize = '36px'; e.textContent = 'a'; document.getElementById('tfL').style.width = '240px'; });   // 좁은 폭 = 어떤 문장도 두 줄 이상(옛 길의 «문장 높이로 늘림»이 씨앗과 무관하게 빨강)
  const a0 = await st(page);
  expect(a0.fh, '[전제] 높이 auto').toBeNull();
  await click(page);
  const a = await st(page);
  expect([a.h, a.fh, a.pressed], `★높이 그대로(${a0.h})`).toEqual([a0.h, String(a0.h), 'true']);
  expect(errs).toEqual([]);
});
test('D12 진짜 글 → 켬 → ⌘Z → ⇧⌘Z → 끔 = 원래 글 바이트 그대로(빈칸 아님)', async ({ page }) => {
  const errs = await scene(page, 600);
  await page.evaluate(() => {
    const e = document.querySelector('#tbL [class^="tb-"]');
    e.innerHTML = '진짜 <b>글</b> 첫 줄<br>둘째 줄'; delete e.dataset.isPlaceholder;
    window.clearHistory?.(); window.pushHistory?.();
  });
  const a0 = await st(page);
  await click(page);
  await page.evaluate(() => window.undo()); await raf(page);
  await page.evaluate(() => window.redo()); await raf(page);
  await page.evaluate(() => { if (!document.getElementById('txt-lorem-toggle')?.isConnected) window.showTextProperties?.(document.getElementById('tbL')); });
  const on = await st(page);
  expect(on.pressed, '[전제] ⇧⌘Z 뒤 = 켬').toBe('true');
  await click(page);
  const u = await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').innerHTML);
  expect(u, '★끔 = 원래 글 그대로').toBe(a0.html);
  expect(errs).toEqual([]);
});

/* ══ DUMMY-TEXT-RESTORE-PERSIST-01(현빈 11752 «(나)» · 지디 261202 · 189 곁) — 켜기 전 글을 «파일에도»
 *   새 키 data-lorem-before(JSON {html, ph}) · 켤 때만 씀 · 끄면 지움 · 표식이 버려지면(사용자 글) 같이 버림.
 * D13 진짜 글 → 켬 → 저장본(섹션 HTML) → 새 창(메모리 0)에서 다시 열기 → 끔 = 원래 글 바이트 그대로 · 끈 뒤 새 키 0
 * D14 바이트: 안 켠 블럭 = 새 키 0 · 옛 저장본(표식만 · 새 키 없음) 다시 열고 끔 = 옛 꼴(빈 글) · 새 키 0 · 오류 0
 * D15 켬 → 한 글자 고침(사용자 글) → 표식과 같이 새 키도 버림(지킴 — 옛 판엔 키가 없어 초록)
 * 양성대조: 46f608b19 → D13 빨강(다시 연 뒤 끔 = 빈 글). */
async function reopen(page, html) {
  const p2 = await page.context().newPage();
  await p2.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(p2);
  await p2.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.applyZoom?.(100);
    window.deselectAll(); window.showTextProperties?.(document.getElementById('tbL'));
  }, html);
  await p2.waitForFunction(() => !!document.getElementById('txt-lorem-toggle'), null, { timeout: 5000 });
  return { p2, errs };
}
const saved = (page) => page.evaluate(() => document.getElementById('sL').outerHTML);

test('D13 진짜 글 → 켬 → 저장 → 다시 열기 → 끔 = 원래 글 바이트 그대로', async ({ page }) => {
  const errs = await scene(page, 600);
  await page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); e.innerHTML = '진짜 <b>글</b> 첫 줄<br>둘째 줄 &amp; 끝'; delete e.dataset.isPlaceholder; });
  const a0 = await st(page);
  await click(page);
  expect((await st(page)).pressed, '[전제] 켬').toBe('true');
  const { p2, errs: e2 } = await reopen(page, await saved(page));
  expect(await p2.getAttribute('#txt-lorem-toggle', 'aria-pressed'), '[전제] 다시 연 뒤 = 켬(표식)').toBe('true');
  await p2.click('#txt-lorem-toggle'); await raf(p2);
  const u = await p2.evaluate(() => { const b = document.getElementById('tbL'), e = b.querySelector('[class^="tb-"]'); return { html: e.innerHTML, ph: e.dataset.isPlaceholder ?? null, lorem: b.dataset.lorem ?? null, before: b.dataset.loremBefore ?? null }; });
  expect(u, '★다시 연 뒤 끔 = 원래 글 바이트 그대로 · 표식·새 키 0').toEqual({ html: a0.html, ph: a0.ph, lorem: null, before: null });
  expect([errs, e2]).toEqual([[], []]);
});

test('D14 안 켠 블럭·옛 저장본 = 새 키 0 · 옛 저장본 끔 = 옛 꼴', async ({ page }) => {
  const errs = await scene(page, 600);
  expect(await saved(page), '★안 켠 블럭 = 새 키 0').not.toContain('data-lorem-before');
  await click(page);
  await click(page);
  expect(await saved(page), '★켬 → 끔 = 새 키 0').not.toContain('data-lorem-before');
  await click(page);
  const old = await page.evaluate(() => { const s = document.getElementById('sL').cloneNode(true); delete s.querySelector('#tbL').dataset.loremBefore; return s.outerHTML; });   // 옛 판이 저장한 꼴(표식만)
  const { p2, errs: e2 } = await reopen(page, old);
  await p2.click('#txt-lorem-toggle'); await raf(p2);
  const on = await st(page);
  const u = await p2.evaluate(() => { const b = document.getElementById('tbL'); return { text: b.querySelector('[class^="tb-"]').textContent, lorem: b.dataset.lorem ?? null, before: b.dataset.loremBefore ?? null }; });
  expect([u.text !== on.text, u.lorem, u.before], `★옛 저장본 끔 = 더미 걷힘(빈 글·안내 = 옛 꼴) · 키 0 «${u.text.slice(0, 40)}»`).toEqual([true, null, null]);
  expect([errs, e2]).toEqual([[], []]);
});

test('D15 켬 → 사용자 글로 고침 = 표식과 같이 새 키 버림', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  const k = await page.evaluate(() => {
    const b = document.getElementById('tbL'); b.querySelector('[class^="tb-"]').appendChild(document.createTextNode(' x'));
    window.loremMark(b); return { lorem: b.dataset.lorem ?? null, before: b.dataset.loremBefore ?? null };
  });
  expect(k, '★사용자 글 = 표식·새 키 둘 다 0').toEqual({ lorem: null, before: null });
  expect(errs).toEqual([]);
});

/* ══ 356 독립 리뷰 1회차(~/.gd-work/reviews/356-r1-261202.md · 지디 261202)
 * D16 ① 만든 파일의 data-lorem-before {"html":"<img src=x onerror=…>"} → 열고 끔 = 실행 0 · 정상 글은 남음
 * D17 ② HTML 내보내기에 data-lorem-before 0(가린 원래 글 안 나감)
 * D18 ③ 켠 채 글 침(input) → 패널 다시 안 열어도 키 0
 * D19 ④ A 켬 → 끔 → C 로 고침 → 켬 → ⌘Z ×3(첫 켬 · 키 = A) → 끔 = A(메모리 C 아님)
 * 양성대조: 2c20ba295 → D16~D19 빨강. */
test('D16 만든 파일의 원래 글 키에 onerror → 끔 = 실행 0 · 정상 글 남음', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  const html = await page.evaluate(() => { const s = document.getElementById('sL').cloneNode(true); s.querySelector('#tbL').dataset.loremBefore = JSON.stringify({ html: '안전 <b>글</b><img src="x" onerror="window.__pwn=1">', ph: null }); return s.outerHTML; });
  const { p2, errs: e2 } = await reopen(page, html);
  await p2.click('#txt-lorem-toggle'); await raf(p2);
  // 깨진 그림 error 가 끝날 때까지(고정 대기 대신 이벤트 · inline onerror 가 먼저 돈다)
  await p2.evaluate(() => Promise.all([...document.querySelectorAll('#tbL img')].map((i) => i.complete ? 0 : new Promise((r) => { i.addEventListener('error', r, { once: true }); i.addEventListener('load', r, { once: true }); }))));
  const u = await p2.evaluate(() => ({ pwn: window.__pwn ?? null, html: document.querySelector('#tbL [class^="tb-"]').innerHTML }));
  expect([u.pwn, /onerror/i.test(u.html), u.html.includes('안전 <b>글</b>')], `★실행 0 · onerror 0 · 서식 글 남음 ${u.html}`).toEqual([null, false, true]);
  expect([errs, e2.filter((e) => !/sanitize/.test(e))]).toEqual([[], []]);
});

test('D17 HTML 내보내기에 data-lorem-before 0', async ({ page }) => {
  const errs = await scene(page, 600);
  await page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); e.innerHTML = '숨긴 원래 글 비밀'; delete e.dataset.isPlaceholder; });
  await click(page);
  expect(await saved(page), '[전제] 저장본엔 키').toContain('data-lorem-before');
  const body = await page.evaluate(async () => {
    const OrigBlob = window.Blob, origClick = HTMLAnchorElement.prototype.click; let b = null;
    HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (parts, o) { b = (parts || []).join(''); return new OrigBlob(parts, o); };
    try { window.__admin._forceState({ ok: true, isAdmin: true }); await window.exportHTMLFile(); } catch (e) { b = 'THREW:' + (e && e.message); }
    window.Blob = OrigBlob; HTMLAnchorElement.prototype.click = origClick;
    return b;
  });
  expect(typeof body === 'string' && body.length > 1000 && !/^THREW:/.test(body), '[전제] 내보낸 본문을 잡음').toBe(true);
  expect([/data-lorem-before/.test(body), body.includes('숨긴 원래 글 비밀')], '★키·가린 글 0').toEqual([false, false]);
  expect(errs).toEqual([]);
});

/* D18 ★기대 바뀜(356 r3 · 지디 GO · r1 ③ 판정 뒤집음): 옛 = «글 치면 라이브 키 0» → 새 = «직렬화본(저장·⌘Z 표본) 키 0 · 라이브 키는 남김»(치고 지우면 원문 · D22) */
test('D18 켠 채 글을 치면(input) — 직렬화본 키 0 · 라이브 키는 남음(r3 · 지디 GO)', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  const k = await page.evaluate(() => {
    const b = document.getElementById('tbL'), e = b.querySelector('[class^="tb-"]');
    e.appendChild(document.createTextNode(' x')); e.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: 'x' }));
    return { live: !!b.dataset.loremBefore, ser: /data-lorem/.test(window.getSerializedCanvas()) };
  });
  expect(k, '★글 침 = 저장·표본엔 표식·키 0 · 라이브는 남음').toEqual({ live: true, ser: false });
  expect(errs).toEqual([]);
});

test('D19 A 켬 → 끔 → C → 켬 → ⌘Z ×3 → 끔 = A', async ({ page }) => {
  const errs = await scene(page, 600);
  const setText = (t) => page.evaluate((t) => { const e = document.querySelector('#tbL [class^="tb-"]'); e.innerHTML = t; delete e.dataset.isPlaceholder; window.pushHistory?.(); }, t);
  await page.evaluate(() => window.clearHistory?.());
  await setText('글 <b>A</b>');
  await click(page); await click(page);
  await setText('글 <b>C</b>');
  await click(page);
  for (let i = 0; i < 3; i++) { await page.evaluate(() => window.undo()); await raf(page); }
  await page.evaluate(() => { window.deselectAll(); window.showTextProperties?.(document.getElementById('tbL')); });
  await page.waitForFunction(() => !!document.getElementById('txt-lorem-toggle'));
  expect(await page.getAttribute('#txt-lorem-toggle', 'aria-pressed'), '[전제] ⌘Z ×3 = 첫 켬').toBe('true');
  await click(page);
  expect(await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').innerHTML), '★끔 = 첫 켬의 원래 글 A').toBe('글 <b>A</b>');
  expect(errs).toEqual([]);
});

/* ══ 356 독립 리뷰 2회차(~/.gd-work/reviews/356-r2-261203.md) · r3 = 지디 GO(한 뿌리 = 직렬화가 낡은 키 벗김 · 라이브 키 남김)
 * D20 CONFIRMED 1 붙여넣기(input 없음 · block-drag.js paste) → 직렬화본 키 0
 * D21 CONFIRMED 1 프로그램 쓰기(AI·MCP 꼴 = writeTextSlot · input 없음) → 직렬화본 키 0
 * D22 PLAUSIBLE 3 한 글자 치고 지움 → 켬 그대로 · 끄면 원래 글 바이트 그대로
 * D23 PLAUSIBLE 2 만든 파일 키에 iframe srcdoc → 끔 = srcdoc 0(정리기 = 367 판 sanitizeCanvasHtml)
 * D24 지디 덧 ① OPEN-NOSAVE(감시자가 «직렬화가 벗기나»를 묻는다)와 만남 — 켬·끔·글 고침이 «편집 아님»으로 빠지지 않는다(세대 오름 · 미저장 섬) · 끔 = 원문 저장
 * 양성대조: 29a3ed104(r2 판 + 열차) → D20·D21·D22 빨강. */
const serHasKey = (page) => page.evaluate(() => /data-lorem/.test(window.getSerializedCanvas()));
const KEEP = '진짜 <b>원문</b> 글';
const realText = (page) => page.evaluate((h) => { const e = document.querySelector('#tbL [class^="tb-"]'); e.innerHTML = h; delete e.dataset.isPlaceholder; }, KEEP);

test('D20 켠 채 붙여넣기(input 없음) → 직렬화본 키 0', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  expect(await serHasKey(page), '[전제] 켬 = 저장본에 키').toBe(true);
  const fired = await page.evaluate(() => {
    document.getElementById('tbL')._enterTextEditMode();   // 앱 편집 진입(Enter 길) — 붙여넣기 처리기가 여기서 붙는다
    const e = document.activeElement;
    const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    let inp = 0; e.addEventListener('input', () => { inp++; }, { once: true });
    const dt = new DataTransfer(); dt.setData('text/plain', ' 붙인 글');
    e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    return { inp, text: e.textContent.endsWith(' 붙인 글'), inTb: !!e.closest?.('#tbL') };
  });
  expect(fired, '[전제] 앱 붙여넣기 길이 글을 넣었고 input 은 안 났다').toEqual({ inp: 0, text: true, inTb: true });
  expect(await serHasKey(page), '★붙여넣은 사용자 글인데 저장본에 옛 원문 키가 남았다').toBe(false);
  expect(errs).toEqual([]);
});

test('D21 켠 채 프로그램 쓰기(writeTextSlot · AI·MCP 꼴) → 직렬화본 키 0', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  await page.evaluate(async () => { const { findTextSlot, writeTextSlot } = await import('/js/ai-text-slots.js'); writeTextSlot(findTextSlot(document.getElementById('tbL')), 'AI 가 쓴 글'); });
  expect(await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').textContent), '[전제] 프로그램이 글을 바꿨다').toBe('AI 가 쓴 글');
  expect(await serHasKey(page), '★프로그램이 쓴 글인데 저장본에 옛 원문 키가 남았다').toBe(false);
  expect(errs).toEqual([]);
});

test('D22 켠 채 한 글자 치고 지움 → 켬 그대로 · 끄면 원래 글 바이트 그대로', async ({ page }) => {
  const errs = await scene(page, 600);
  await realText(page);
  const a0 = await st(page);
  await click(page);
  await page.evaluate(() => {
    const e = document.querySelector('#tbL [class^="tb-"]'), t = document.createTextNode('x');
    e.appendChild(t); e.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: 'x' }));
    t.remove(); e.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
  });
  await page.evaluate(() => { window.deselectAll(); window.showTextProperties?.(document.getElementById('tbL')); });
  await page.waitForFunction(() => !!document.getElementById('txt-lorem-toggle'));
  expect(await page.getAttribute('#txt-lorem-toggle', 'aria-pressed'), '★치고 지웠는데 켬이 풀렸다').toBe('true');
  await click(page);
  expect(await page.evaluate(() => document.querySelector('#tbL [class^="tb-"]').innerHTML), '★끔 = 켜기 전 원래 글').toBe(a0.html);
  expect(errs).toEqual([]);
});

test('D23 만든 파일의 원래 글 키에 iframe srcdoc → 끔 = srcdoc 0', async ({ page }) => {
  const errs = await scene(page, 600);
  await click(page);
  const html = await page.evaluate(() => { const s = document.getElementById('sL').cloneNode(true); s.querySelector('#tbL').dataset.loremBefore = JSON.stringify({ html: '안전 <b>글</b><iframe srcdoc="<p>x</p>"></iframe>', ph: null }); return s.outerHTML; });
  const { p2, errs: e2 } = await reopen(page, html);
  await p2.click('#txt-lorem-toggle'); await raf(p2);
  const u = await p2.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); return { srcdoc: !!e.querySelector('[srcdoc]'), keep: e.innerHTML.includes('안전 <b>글</b>') }; });
  expect(u, '★끔 = srcdoc 0 · 서식 글 남음').toEqual({ srcdoc: false, keep: true });
  expect([errs, e2.filter((e) => !/sanitize/.test(e))]).toEqual([[], []]);
});

test('D24 OPEN-NOSAVE 와 만남 — 켬·끔·글 고침 = 편집(세대 오름 · 미저장) · 끔 = 원문 저장', async ({ page }) => {
  const errs = await scene(page, 600);
  await realText(page);
  const gen = () => page.evaluate(() => window.__canvasGen?.());
  const step = async (label, fn) => {
    const g0 = await gen();
    await fn();
    const g1 = await gen();
    if (g0 != null) expect(g1, `★${label} — 캔버스 세대가 안 올랐다(«편집 아님»으로 빠짐)`).toBeGreaterThan(g0);
  };
  await step('켬', () => click(page));
  await step('켠 채 글 고침', () => page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); e.appendChild(document.createTextNode('y')); e.dispatchEvent(new InputEvent('input', { bubbles: true })); }));
  await page.evaluate(() => { const e = document.querySelector('#tbL [class^="tb-"]'); e.lastChild.remove(); });
  await step('끔', () => click(page));
  const ser = await page.evaluate(() => window.getSerializedCanvas());
  expect([ser.includes(KEEP), /data-lorem/.test(ser)], '★끔 = 저장본에 원문 · 키 0').toEqual([true, false]);
  expect(errs).toEqual([]);
});

