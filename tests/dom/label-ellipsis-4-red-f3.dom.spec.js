/* ⑩ 켬 라벨 «…» 넷 빨 시험(f3 · 짓는 손 = 대성 · 돌림 = f8 · 지디 261229) — Component 탭 · 첫 카드/인스턴스
 * 근거 = grade-in/g4-lg-padguide-b0bc.md(b0160f17 · 덧 «대성 four candidates») + b0bc1ebdd 끔 런타임 + 8896091fe 켬·끔 런타임(헤드리스 잼 261229 · 1280×720)
 * ⛔ 안 봄: 대성 G1·고침 커밋 · 앱 js/css grep 0 · 요소 = 글로 찾음 · 넘침 = 글 요소부터 위로 첫 overflow≠visible 상자(자르는 상자) scrollW ≤ clientW
 * 잰 값: 8896 켬 = 43 «Content text size» toplab 84/57 · 35 «Description size» toplab 78/57 · 09 «Preset name» toplab 62/57 · 28·39 «Freeform» Mode 단추 54/28 · 다 11px
 *        끔(b0bc1ebdd = 8896 깃발 아홉 false 같은 값) = 28·39 «Freeform» 104/104 · 43 «Content text size» 183/183 · 35 «설명» · 09 «프리셋» 안 잘림 · 표준 줄 0
 * 8896 켬에서 빨 = ①②③④(값 줄) · 초 = 양성(같은 패널 안 잘리는 라벨) · ⑤ 끔 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const steady = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__leLast === h; window.__leLast = h; return same; }, null, { polling: 'raf', timeout: 15000 });
const ownerOk = () => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.dataset.copyId === window.__u3T?.id;
/* 글 t 인 첫 보이는 요소의 자르는 상자 잼(브라우저) */
const M = (t) => { const P = document.getElementById('panel-right');
  const e = [...P.querySelectorAll('*')].find((x) => x.getClientRects().length && [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() === t);
  if (!e) return null; let c = e; for (let p = e; p; p = p.parentElement) { if (getComputedStyle(p).overflowX !== 'visible') { c = p; break; } if (p.matches('.prop-section')) break; }
  return { text: e.textContent.trim(), fs: getComputedStyle(e).fontSize, sw: c.scrollWidth, cw: c.clientWidth, box: c.tagName.toLowerCase() + '.' + String(c.className).split(' ')[0], std: !!e.closest('.prop-std'), std0: P.querySelectorAll('.prop-std').length }; };
const lab = (page, t) => page.evaluate(M, t);
const note = (n, v) => test.info().annotations.push({ type: n, description: JSON.stringify(v) });

/* 블럭 열기 — 패널 주인 = 그 블럭이 아니면 블럭 가운데 진짜 클릭(frame·buzz 장면 · 패널 주인 표지 .prop-block-id[data-copy-id]) */
async function open(page, n, off = false) {
  await openBlock(page, n);
  if (off) await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); });
  if (off || !(await page.evaluate(ownerOk))) {
    const r = await page.evaluate(() => { const t = window.__u3T; window.deselectAll(); t.scrollIntoView({ block: 'center' }); const b = t.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await page.mouse.click(r[0], r[1]);
    await page.waitForFunction(ownerOk, null, { timeout: 10000 });
  }
  if (off) await page.waitForFunction(() => document.querySelectorAll('#panel-right .prop-std').length === 0, null, { timeout: 10000 });
  expect(await tab(page, 'component'), `[전제] ${n} Component 탭`).toBe(true);
  await steady(page);
}

/* [블럭, 잘리던 글, 양성 글(같은 패널 · 8896 켬 안 잘림)] */
const CASES = [
  ['①', '43', 'Comparison', 'Content text size', 'Header fill'],
  ['②', '35', 'Step', 'Description size', '스텝 1'],
  ['③', '09', 'LabelGroup', 'Preset name', 'Tag Group'],
  ['④a', '28', 'Frame', 'Freeform', 'Background'],
  ['④b', '39', 'Buzz', 'Freeform', '흩어짐'],
];
for (const [k, n, name, t, pos] of CASES) {
  test(`${k} 켬 ${name}(${n}) «${t}» 넘침 0 · 글·11px 무변 · 양성 «${pos}»`, async ({ page }) => {
    await boot(page); await open(page, n);
    const r = await lab(page, t), p = await lab(page, pos); note('잼', { r, p });
    expect(r, `[전제] ${name} «${t}» 보임`).not.toBeNull();
    expect(r.std, '[전제] 켬 = 표준 줄').toBe(true);
    /* 양성 먼저(같은 패널 · 지금도 안 잘림) */
    expect(p, `[양성] «${pos}» 보임`).not.toBeNull();
    expect(p.sw, `[양성] «${pos}» 넘침 0 — 값 ${p.sw}/${p.cw}`).toBeLessThanOrEqual(p.cw);
    expect.soft(r.text, '글 무변').toBe(t);
    expect.soft(r.fs, '글자 크기 무변(8896 켬 11px)').toBe('11px');
    expect.soft(r.sw, `«${t}» 자르는 상자 ${r.box} scrollWidth ≤ clientWidth — 값 ${r.sw}/${r.cw}`).toBeLessThanOrEqual(r.cw);
  });
}

test('⑤ 끔(깃발 아홉 false) = 바탕 끔(b0bc1ebdd) 같음', async ({ page }) => {
  await boot(page);
  const OFF = [['28', 'Freeform', [104, 104]], ['39', 'Freeform', [104, 104]], ['43', 'Content text size', [183, 183]], ['35', '설명', null], ['09', '프리셋', null]];
  for (const [n, t, v] of OFF) {
    await open(page, n, true);
    const r = await lab(page, t); note(n, r);
    expect.soft(r?.std0, `${n} 끔 = 표준 줄 0`).toBe(0);
    expect.soft(r && r.sw <= r.cw, `${n} 끔 «${t}» 안 잘림 — 값 ${r?.sw}/${r?.cw}`).toBe(true);
    if (v) expect.soft([r?.sw, r?.cw], `${n} 끔 «${t}» = 바탕 끔 ${v.join('/')}`).toEqual(v);
  }
});
