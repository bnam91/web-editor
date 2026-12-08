/* _card-click.js — 카드 DOM spec 셋(card-unify-select·clip·panel)의 «카드 누르기» 한 곳(79 덧 · 대성 261202).
 *   옛: 세 벌 — panel 판(79 D4)만 창 가운데로 데려와 단언했고 select·clip 은 점만 재고 눌렀다.
 *   srv(창 1200)에서 아래 줄 가운데 카드 누름 점이 #floating-panel 띠(y 1128~1172)에 먹혔다(clip C1 3/3 · select K2 1/3 · 수지는 카드 크기가 달라 비켜 감).
 *   꼴: 그 카드를 창 가운데로(nearest 면 아래 줄 점이 띠에 붙는다) → 멈춤(waitStableRect) → 점 = 가운데 x · 아래 1/8 y(글자 띠 · 그림 칸 피함 · 옛 점 그대로)
 *       → 그 점의 elementFromPoint 가 그 카드 안인지 단언(창 밖·가림이면 그 자리에서 빨강 · 옛 좌표로 안 누름) → 보조키 누른 채 누름. */
const { expect } = require('@playwright/test');
const { waitStableRect } = require('./_root-harness.js');

async function clickCard(page, id, i, mods = []) {
  const sel = `#${id} [data-cvb-card-idx="${i}"]`;
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'nearest' }), sel);
  await waitStableRect(page, sel);
  const p = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - r.height / 8 }; }, sel);
  const on = await page.evaluate(([s, P]) => { const e = document.elementFromPoint(P.x, P.y); return !!e && document.querySelector(s).contains(e); }, [sel, p]);
  expect(on, `누를 점 (${Math.round(p.x)},${Math.round(p.y)}) 이 카드 ${i} 위가 아니다(창 밖·가림)`).toBe(true);
  for (const m of mods || []) await page.keyboard.down(m);
  await page.mouse.click(p.x, p.y);
  for (const m of mods || []) await page.keyboard.up(m);
}

module.exports = { clickCard };
