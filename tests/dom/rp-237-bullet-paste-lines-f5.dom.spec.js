/* rp-237-bullet-paste-lines-f5.dom.spec.js — #237 불릿 붙여넣기(지디 · 미카사 꼴) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f6 · 앱 0 · train a965f6290 위
 *   불릿 블럭 편집 든 채 여러 줄 글 붙여넣기 한 번 → 줄마다 li · 빈 줄·끝 줄바꿈 = 앱 Enter 로 친 꼴과 같게(같은 판 Enter 꼴을 먼저 재어 자로) · ⌘Z 한 번 = 붙이기 전
 *   클립보드 = 시험 안 page 의 DataTransfer 로 만든 paste 이벤트(실 클립보드 손 0)
 *   편집 진입 = 앱 같은 문 block._enterTextEditMode()(더블클릭·Enter 가 부르는 몸)
 *   뿌리 짐작 = block-drag.js:1539 paste — 글 통째 텍스트 노드 하나로 insertNode(줄바꿈이 li 하나 안에 뭉침) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 새 불릿 블럭 → (clean = 빈 li 하나로 차림) → 편집 진입 */
async function fresh(page, clean) {
  const id = await page.evaluate((clean) => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock('bullet');
    const b = [...document.querySelectorAll('#canvas .text-block')].find((e) => !pre.has(e) && e.querySelector('ul.tb-bullet'));
    const ul = b.querySelector('ul.tb-bullet');
    if (clean) { ul.innerHTML = '<li><br></li>'; delete ul.dataset.isPlaceholder; delete ul.dataset.blank; delete b.dataset.blank; }
    window.deselectAll(); b.scrollIntoView({ block: 'center' }); b._enterTextEditMode(); return b.id;
  }, clean);
  await raf(page);
  return id;
}
const lis = (page, id) => page.evaluate((i) => [...document.getElementById(i).querySelectorAll('ul.tb-bullet > li')].map((l) => l.textContent), id);
const paste = (page, text) => page.evaluate((t) => { const dt = new DataTransfer(); dt.setData('text/plain', t);
  const el = document.activeElement; el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return `${el.tagName}.${el.className}`; }, text);
async function typed(page, lines) {   // Enter 꼴 — 줄마다 치고 Enter(마지막 줄 뒤는 없음)
  const id = await fresh(page, true);
  for (let k = 0; k < lines.length; k++) { if (lines[k]) await page.keyboard.type(lines[k]); if (k < lines.length - 1) await page.keyboard.press('Enter'); }
  await raf(page); return lis(page, id);
}
async function pasted(page, text) { const id = await fresh(page, true); await paste(page, text); await raf(page); return lis(page, id); }

test('#237 불릿 편집 중 여러 줄 붙여넣기 = 줄마다 li(Enter 꼴과 같게) · ⌘Z 한 칸', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });
  /* 대조 — Enter 로 친 줄은 li 따로(지금 초) */
  const E3 = await typed(page, ['하나', '둘', '셋']);
  console.log('ENTER-FORM 3', JSON.stringify(E3));
  expect(E3, '[전제] 대조 — Enter 로 친 세 줄 = li 셋').toEqual(['하나', '둘', '셋']);
  const Eblank = await typed(page, ['하나', '', '셋']);
  const Etail = await typed(page, ['하나', '둘', '']);
  console.log('ENTER-FORM blank', JSON.stringify(Eblank), 'tail', JSON.stringify(Etail));
  /* 미카사 꼴 — 자리표시 든 새 불릿 · 편집 든 채 붙여넣기 한 번 */
  const id = await fresh(page, false);
  const before = await page.evaluate((i) => document.getElementById(i).querySelector('ul.tb-bullet').innerHTML, id);
  const at = await paste(page, '하나\n둘\n셋'); await raf(page);
  const P3 = await lis(page, id);
  console.log('PASTE 3', at, JSON.stringify(P3));
  expect.soft(P3, '★세 줄 붙여넣기 한 번 = li 셋(줄마다 · #237 · 지금 li 하나에 뭉침)').toEqual(['하나', '둘', '셋']);
  await page.keyboard.press('Meta+z'); await raf(page);
  /* census W3·W4 — 고정 대기 걷음: ⌘Z 가 붙이기 전으로 돌아올 때까지 조건 대기(못 돌아오면 아래 soft 단언이 잡음) */
  await expect.poll(() => page.evaluate((i) => document.getElementById(i).querySelector('ul.tb-bullet').innerHTML, id)).toBe(before).catch(() => {});
  expect.soft(await page.evaluate((i) => document.getElementById(i).querySelector('ul.tb-bullet').innerHTML, id), '★⌘Z 한 번 = 붙이기 전(한 칸)').toBe(before);
  /* 빈 줄 · 끝 줄바꿈 = Enter 꼴과 같게(같은 판에서 잰 자) */
  const Pblank = await pasted(page, '하나\n\n셋');
  const Ptail = await pasted(page, '하나\n둘\n');
  console.log('PASTE blank', JSON.stringify(Pblank), 'tail', JSON.stringify(Ptail));
  expect.soft(Pblank, `★빈 줄 낀 붙여넣기 = Enter 꼴 ${JSON.stringify(Eblank)}`).toEqual(Eblank);
  expect.soft(Ptail, `★끝 줄바꿈 붙여넣기 = Enter 꼴 ${JSON.stringify(Etail)}`).toEqual(Etail);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
