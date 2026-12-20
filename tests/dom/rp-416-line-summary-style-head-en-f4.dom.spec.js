/* rp-416-line-summary-style-head-en-f4.dom.spec.js — #416 덧 둘째(지디 (가) · 바탕 train 11a1148c7 · 고칠 손 f9)
 *   비교·챗·심플카드·월계관 — 줄 하나(첫 줄) 고른 뒤 Component 탭:
 *   R1 줄바 요약(#grd-line-summary) 꼬리 = «— N overridden · N from role»(옛 «직접 지정 N · 역할 기본 N») · 한글 0
 *   R2 줄 꾸미기 절 머리(#grd-line-toggle 줄) = «Line style · Line 1»(옛 «줄 꾸미기 · 1번째 줄») · 한글 0
 *   R3 넓힘(지디 · 같은 _grdSummaryText) — 그리드 패널 줄 머리 «Row 1 · Column 1 · Line 2» · 그림/여백 줄 꼬리 «— Image|Gap line · no typography» · 빈 body(text '') = 글자 줄 꼬리 «Line 5 (body) — 0 overridden · 8 from role»(탑 판 (가) · 앱 gridLineHasText) · 줄 꾸미기 머리
 *   [전제] 넷 다 요약·머리가 보임 · 줄 = line-host 주인 commit(앱 저장 길)으로 두 줄 넣음
 *   ⛔앱 손 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const KO = /[\uac00-\ud7a3]/;
const KINDS = [
  ['cmp', 'addComparisonBlock', 'comparison-block', 'showComparisonProperties'],
  ['chat', 'addChatBlock', 'chat-block', 'showChatProperties'],
  ['card', 'addCanvasBlock', 'canvas-block', 'showSimpleCardProperties'],
  ['laurel', 'addLaurelBlock', 'laurel-block', 'showLaurelProperties'],
];
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  const made = await page.evaluate(async (KINDS) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sL';
    const lh = await import('/js/blocks/line-host.js');
    const out = {};
    for (const [k, add, cls] of KINDS) {
      window.deselectAll(); window.selectSection(sec);
      const pre = new Set(document.querySelectorAll('.' + cls));
      if (add === 'addCanvasBlock') window.addCanvasBlock(); else window[add]({});   // CSP = unsafe-eval 0 → 이름으로 부름
      const b = [...document.querySelectorAll('.' + cls)].find((e) => !pre.has(e)); if (!b) { out[k] = { made: false }; continue; }
      (window.__L ||= {})[k] = b.id;   // 앱 id 그대로(카드 API 는 cvb_ 머리 id 만 받음)
      const host = lh.lnHostFor(b);
      let ok = false;
      let res; try { res = await host.commitLines(0, 0, [{ type: 'body', text: 'one' }, { type: 'body', text: 'two' }], {}) /* 앱 줄 넣기 문(첫 전환이면 지금 글이 첫 줄로 구워짐) */; ok = true; } catch (e) { out[k] = { made: true, commitErr: String(e).slice(0, 120) }; continue; }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      out[k] = { made: true, ok, res: res === undefined ? null : JSON.stringify(res).slice(0, 160), mode: b.dataset.cardMode || null, cards: (b.dataset.cards || '').slice(0, 80), lines: (host.getLines(0, 0) || []).length };
    }
    return out;
  }, KINDS);
  return { errs, made };
}
async function lineView(page, k, show) {
  await page.evaluate(([k, show]) => { const b = document.getElementById(window.__L[k]); window.deselectAll(); b.classList.add('selected'); window.grdSetActiveLine(b, { r: 0, c: 0, li: 0 }); window[show](b); }, [k, show]);
  await rpTab(page, 'component'); await raf(page);
  return page.evaluate(() => { const s = document.getElementById('grd-line-summary'), t = document.getElementById('grd-line-toggle');
    const head = t;   // 절 머리 = #grd-line-toggle(disclosureSectionHtml · 제목 span)
    return { summary: s && s.getClientRects().length ? s.textContent.replace(/\s+/g, ' ').trim() : null, head: head ? head.textContent.replace(/\s+/g, ' ').trim() : null }; });
}
test('R1+R2 #416 줄 고른 뒤 줄바 요약 꼬리 · 줄 꾸미기 머리 영어(비교·챗·카드·월계관)', async ({ page }) => {
  const s = await scene(page);
  console.log('[made]', JSON.stringify(s.made));
  const got = {};
  for (const [k, , , show] of KINDS) {
    expect(s.made[k]?.lines, `[전제] ${k} 줄 ≥ 1 들어감 (${JSON.stringify(s.made[k])})`).toBeGreaterThanOrEqual(1);
    got[k] = await lineView(page, k, show);
  }
  console.log('[R]', JSON.stringify(got));
  for (const [k] of KINDS) expect([got[k].summary !== null, got[k].head !== null], `[전제] ${k} 요약·머리 보임`).toEqual([true, true]);
  const bad = [];
  for (const [k] of KINDS) {
    const { summary, head } = got[k];
    if (KO.test(summary) || !/— \d+ overridden · \d+ from role/.test(summary)) bad.push(`R1 ${k}: ${summary}`);
    if (KO.test(head) || !/^Line style · Line 1$/.test(head)) bad.push(`R2 ${k}: ${head}`);
  }
  expect(bad, 'R1 꼬리 «— N overridden · N from role» · R2 머리 «Line style · Line 1» · 한글 0').toEqual([]);
  expect(s.errs).toEqual([]);
});

/* ── 넓힘(지디 · 한 함수 _grdSummaryText 다 같이) — 그리드 패널: 줄 머리 «Row N · Column N · Line N» · 타이포 없는 줄 꼬리 */
async function gridLine(page, li) {
  await page.evaluate((li) => { const g = document.getElementById('L_grid'); window.deselectAll(); g.classList.add('selected'); window.grdSetActiveLine(g, { r: 0, c: 0, li }); window.showGridProperties(g); }, li);
  const read = () => page.evaluate(() => { const s = document.getElementById('grd-line-summary'), t = document.getElementById('grd-line-toggle');
    const head = t;   // 절 머리 = #grd-line-toggle(disclosureSectionHtml · 제목 span)
    return { summary: s && s.getClientRects().length ? s.textContent.replace(/\s+/g, ' ').trim() : null, head: head && head.getClientRects().length ? head.textContent.replace(/\s+/g, ' ').trim() : null }; });
  await rpTab(page, 'component'); await raf(page); let v = await read();
  if (v.summary === null) { await rpTab(page, 'design'); await raf(page); v = await read(); }
  return v;
}
test('R3 #416 넓힘 — 그리드 패널 줄 머리 Row·Column·Line · 그림/여백/빈 body 줄 꼬리 «— X line · no typography» · 줄 꾸미기 머리 · 한글 0', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sG';
    const lines = [{ type: 'body', text: 'one' }, { type: 'body', text: 'two' }, { type: 'image' }, { type: 'gap', h: 20 }, { type: 'body', text: '' }];
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines }] });
    g.id = 'L_grid'; (sec.querySelector('.section-inner') || sec).appendChild(g); window.rebindAll?.(); window.renderGridBlock(g);
  });
  const n = await page.evaluate(() => window.getGridModel(document.getElementById('L_grid')).cells[0][0].lines.map((l) => l.type));
  expect(n, '[전제] 그리드 칸 줄 다섯(body·body·image·gap·빈 body)').toEqual(['body', 'body', 'image', 'gap', 'body']);
  const got = {}; for (const li of [1, 2, 3, 4]) got[li] = await gridLine(page, li);
  console.log('[R3]', JSON.stringify(got));
  for (const li of [1, 2, 3, 4]) expect(got[li].summary !== null, `[전제] 줄 ${li + 1} 요약 보임`).toBe(true);
  const bad = [];
  const want = { 1: /^Row 1 · Column 1 · Line 2\b/, 2: /— Image line · no typography$/, 3: /— Gap line · no typography$/, 4: /^Row 1 · Column 1 · Line 5 \(body\) — 0 overridden · 8 from role$/ };
  for (const li of [1, 2, 3, 4]) { const t = got[li].summary; if (KO.test(t) || !want[li].test(t)) bad.push(`줄 ${li + 1}: ${t}`); }
  if (got[1].head !== null && (KO.test(got[1].head) || !/Line style · Line 2/.test(got[1].head))) bad.push(`줄 꾸미기 머리: ${got[1].head}`);
  expect(bad, 'R3 ★그리드 줄 머리 «Row 1 · Column 1 · Line 2» · 꼬리 Image/Gap/Body line · no typography · 줄 꾸미기 머리 · 한글 0').toEqual([]);
  expect(errs).toEqual([]);
});
