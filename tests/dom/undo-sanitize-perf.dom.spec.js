/* SEC-UNDO-SANITIZE-PERF-01 — ⌘Z 스냅샷이 «정리기 한 번»에 고정점이 되게(59MB 판 첫 ⌘Z +3.5s · r169).
 *   뿌리: 직렬화가 섹션 툴바 단추(📝·✨ … )의 onclick 속성을 싣는다 → 정리기가 걷을 것 1+ 을 보고 큰 판을 «다시» 파싱(고정점 확인).
 *   P1 스냅샷·저장 글에 툴바 onclick 0 · 정리기 출력 = 입력(한 번에 고정점)
 *   G1(지킴) ⌘Z 로 되살린 섹션의 📝·🔒·✨ 단추가 눌린다(onclick 은 앱이 다시 건다) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('P1 스냅샷·저장 글 — 툴바 onclick 0 · 정리기 한 번에 고정점', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    await window.addSection();
    window.rebindAll?.();
    const live = c.querySelectorAll('.section-toolbar [onclick]').length;   // 양성대조 — 라이브엔 있다
    const snap = window.getSerializedCanvas();
    const save = JSON.parse(window.serializeProject()).pages.map((p) => p.canvas || '').join('');
    const warns = []; const w = console.warn; console.warn = (...a) => { warns.push(String(a[0])); return w.apply(console, a); };
    let fixed;
    try { fixed = window.sanitizeCanvasHtml(snap + '<!--p1-->') === snap + '<!--p1-->'; } finally { console.warn = w; }
    return { live: live > 0, snapOn: (snap.match(/\sonclick=/g) || []).length, saveOn: (save.match(/\sonclick=/g) || []).length, fixed, stripWarn: warns.some((m) => m.includes('[sanitize]')) };
  });
  expect(r, `★스냅샷 ${JSON.stringify(r)}`).toEqual({ live: true, snapOn: 0, saveOn: 0, fixed: true, stripWarn: false });
});

test('G1(지킴) ⌘Z 로 되살린 섹션의 📝·🔒·✨ 단추가 눌린다', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    const sec = await window.addSection(); sec.id = 'sec_pg1';
    window.rebindAll?.();
    window.pushHistory('g1 전');
    document.getElementById('sec_pg1').remove(); window.pushHistory('g1 지움');
    window.undo();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const back = document.getElementById('sec_pg1');
    const calls = { memo: 0, protect: 0, ai: 0 }, has = { memo: 0, protect: 0, ai: 0 };
    const keep = { m: window.toggleSectionMemoPopover, p: window.toggleSectionProtectionPopover, a: window.openAIFillUI };
    window.toggleSectionMemoPopover = () => { calls.memo++; };
    window.toggleSectionProtectionPopover = () => { calls.protect++; };
    window.openAIFillUI = () => { calls.ai++; };
    try {
      const tb = back && back.querySelector(':scope > .section-toolbar');
      for (const [k, sel] of [['memo', '.st-memo-btn'], ['protect', '.st-protected-btn'], ['ai', '.st-ai-fill-btn']]) {
        const b = tb && tb.querySelector(sel); if (b) { has[k]++; b.click(); }
      }
    } finally { window.toggleSectionMemoPopover = keep.m; window.toggleSectionProtectionPopover = keep.p; window.openAIFillUI = keep.a; }
    return { back: !!back, has, calls };
  });
  expect(r.back, `[전제] 섹션이 돌아왔다 ${JSON.stringify(r)}`).toBe(true);
  expect(r.has, `[양성대조] 세 단추가 있다 ${JSON.stringify(r)}`).toEqual({ memo: 1, protect: 1, ai: 1 });
  expect(r.calls, `★⌘Z 뒤 단추 ${JSON.stringify(r)}`).toEqual(r.has);
});
