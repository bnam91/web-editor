/* rp-426-chat-laurel-panel-en-f4.dom.spec.js — #426(지디 낱말 OK · LABEL-DISAMBIG CHT1·LRL1 · 바탕 train e7ad9f31e · 고칠 손 f9)
 *   R  챗(chat) · 월계관(laurel) 블럭 고른 패널 Design·Component 두 탭 보이는 글(라벨·단추·optgroup 아닌 글자) 한글 0
 *   K  [대표 낱말] 챗 «+ Add message» · 월계관 «Solid» 가 패널에 보임(표 CHT1·LRL1 · 고친 뒤 확인용 · 지금은 빨 쪽)
 *   ★챗 캔버스 기본 글 «새 대화» = 사용자 산출물 글 → 단언 0(패널만 · 입력칸 값·textarea 글 제외) · title = #393 몫 단언 0. ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const koText = (page) => page.evaluate(() => {
  const out = []; const w = document.createTreeWalker(document.getElementById('panel-right'), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); const el = n.parentElement;
    if (!t || !/[\uac00-\ud7a3]/.test(t) || !el || el.closest('script,style,template,textarea,[contenteditable]') || !el.getClientRects().length) continue;
    out.push(`${el.id || (el.className || el.tagName).toString().slice(0, 30)}: ${t.slice(0, 40)}`); }
  return out;
});
const panelText = (page) => page.evaluate(() => document.getElementById('panel-right').innerText);
for (const [k, add, cls, show, word] of [['chat', 'addChatBlock({})', 'chat-block', 'showChatProperties', '+ Add message'], ['laurel', 'addLaurelBlock({})', 'laurel-block', 'showLaurelProperties', 'Solid']]) {
  test(`R ${k} 고른 패널 Design·Component 보이는 한글 0 · 대표 낱말 «${word}»`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1200 });
    const errs = await bootApp(page);
    await page.evaluate(async ([add, cls, show]) => {
      window.confirm = () => true;
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
      (0, eval)('window.' + add); const b = [...sec.querySelectorAll('.' + cls)].pop(); window.__b = b;
      window.deselectAll(); b.classList.add('selected'); window[show](b);
    }, [add, cls, show]);
    const all = []; let seen = false;
    for (const tab of ['design', 'component']) { await rpTab(page, tab); for (const x of await koText(page)) all.push(`[${tab}] ${x}`); if ((await panelText(page)).includes(word)) seen = true; }
    console.log(`[${k}]`, JSON.stringify(all));
    expect(await page.evaluate(() => !!window.__b), `[전제] ${k} 블럭 만듦`).toBe(true);
    expect([...new Set(all)], `R ★${k} 패널 보이는 한글 0`).toEqual([]);
    expect(seen, `K ${k} 대표 낱말 «${word}» 보임`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
