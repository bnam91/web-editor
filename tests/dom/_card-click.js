/* _card-click.js — 카드 DOM spec 셋(card-unify-select·clip·panel)의 «카드 누르기» 한 곳(79 덧 · 대성 261202).
 *   옛: 세 벌 — panel 판(79 D4)만 창 가운데로 데려와 단언했고 select·clip 은 점만 재고 눌렀다.
 *   srv(창 1200)에서 아래 줄 가운데 카드 누름 점이 #floating-panel 띠(y 1128~1172)에 먹혔다(clip C1 3/3 · select K2 1/3 · 수지는 카드 크기가 달라 비켜 감).
 *   꼴: 그 카드를 창 가운데로(nearest 면 아래 줄 점이 띠에 붙는다) → 멈춤(waitStableRect) → 점 = 가운데 x · 아래 1/8 y(글자 띠 · 그림 칸 피함 · 옛 점 그대로)
 *       → 그 점의 elementFromPoint 가 그 카드 안인지 단언(창 밖·가림이면 그 자리에서 빨강 · 옛 좌표로 안 누름) → 보조키 누른 채 누름. */
const { expect } = require('@playwright/test');
const { waitStableRect } = require('./_root-harness.js');

async function clickCard(page, id, i, mods = []) {
  const sel = `#${id} [data-cvb-card-idx="${i}"]`;
  /* #349 — 배율 바뀜(applyZoom · #canvas-scaler transform 0.15s)이 아직 도는 중에 가운데로 데리면 작은 배율로 셈 → 다 자란 뒤 카드가 창 아래로 밀림
     (탐침 s0pos 261219: 0.4 에서 데림 → 1 로 자란 뒤 카드 3 [844,1369] · 창 1200). 멈춘 뒤 카드가 창 안이 아니면 다시 데리고 다시 멈춤 기다림(창 높이 짐작 0 · innerHeight) */
  let p;
  for (let t = 0; t < 3; t++) {
    await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'nearest' }), sel);
    await waitStableRect(page, sel);
    p = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - r.height / 8, inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; }, sel);
    if (p.inView) break;
  }
  const on = await page.evaluate(([s, P]) => { const e = document.elementFromPoint(P.x, P.y); return !!e && document.querySelector(s).contains(e); }, [sel, p]);
  expect(on, `누를 점 (${Math.round(p.x)},${Math.round(p.y)}) 이 카드 ${i} 위가 아니다(창 밖·가림)`).toBe(true);
  for (const m of mods || []) await page.keyboard.down(m);
  await page.mouse.click(p.x, p.y);
  for (const m of mods || []) await page.keyboard.up(m);
}

module.exports = { clickCard };
