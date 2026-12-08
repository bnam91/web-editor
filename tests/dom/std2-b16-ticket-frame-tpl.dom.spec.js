/* std2-b16-ticket-frame-tpl.dom.spec.js — 0.9.14 RP-STD2-MATRIX-B16 (탑 W6 · MATRIX.md:226)
 *   Q1 QA 티켓·제목·판정 = special «Ticket» 절(template 키 오용 걷음) · 값 그대로 보임
 *   Q2 QA Templates 절 = 표준 블록 템플릿 절(blk-tpl-toggle · 다른 블럭과 같음)
 *   F1 프레임 «컴포넌트로 저장» = 표준 절 머리 ＋(ss-tpl-toggle) · 몸 접힘 · 단추 id ss-tpl-save-btn 그대로
 *   F2 머리 ＋ 누름 → 몸 펼침 · 이름 칸 초점 · 다시 누름 → 접힘
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.deselectAll?.(); window.selectSection(c.querySelector('.section-block')); });
  return errs;
}
const titles = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-sec-title-text')].map((e) => e.textContent.trim()));

test('Q1·Q2 QA 티켓 = special Ticket · Templates = 표준 블록 절', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(async () => {
    const before = new Set(document.querySelectorAll('.qa-block')); await window.addQABlock();
    const b = [...document.querySelectorAll('.qa-block')].find((x) => !before.has(x));
    b.dataset.ticket = 'B16-T'; b.dataset.title = 'B16 제목'; delete b.dataset.feedback;
    window.selectBlock(b.id); window.showQAProperties(b);
  });
  expect(await titles(page)).toEqual(['Position', 'Ticket', 'Templates']);   // ★기대 바뀜(S5 · 정본 v1.1 꼬리 = effects→special→template→export · 블럭 고유 절이 Templates 앞 · QA g1#18 · 지디 판정서 11-29) · ★기대 바뀜(rpqa g4 #13 — 항목 없는 QA = Checklist 절째 없음 · rpqa-g4-chatqa 가 잼)
  const r = await page.evaluate(() => {
    const t = [...document.querySelectorAll('#panel-right .prop-section')].find((s) => s.querySelector('.prop-sec-title-text')?.textContent.trim() === 'Ticket');
    return { txt: t?.textContent || '', key: t?.dataset.sec, std: !!document.getElementById('blk-tpl-toggle') };
  });
  expect(r.key).toBe('special');
  expect(r.txt).toContain('B16-T'); expect(r.txt).toContain('B16 제목'); expect(r.txt).toContain('미정');
  expect(r.std, 'QA Templates = 표준 블록 템플릿 절').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('F1·F2 프레임 컴포넌트 저장 = 표준 절 머리 ＋ · 접힘/펼침 · 단추 id 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    const sec = document.querySelector('#canvas .section-block'); const FR = '.frame-block:not([data-text-frame])';
    const before = new Set(sec.querySelectorAll(FR)); window.addFrameBlock();
    const f = [...sec.querySelectorAll(FR)].find((x) => !before.has(x)); window.deselectAll(); window.showFrameProperties(f);
  });
  const st = () => page.evaluate(() => {
    const tog = document.getElementById('ss-tpl-toggle'), form = document.getElementById('ss-tpl-form');
    return { inHead: !!tog && !tog.closest('#ss-tpl-form'),
      hidden: form ? form.hidden : null, btn: !!document.querySelector('#ss-tpl-form #ss-tpl-save-btn'), exp: tog?.getAttribute('aria-expanded'),
      focus: document.activeElement?.id };
  });
  let s = await st();
  expect({ inHead: s.inHead, hidden: s.hidden, btn: s.btn, exp: s.exp }).toEqual({ inHead: true, hidden: true, btn: true, exp: 'false' });
  await page.click('#ss-tpl-toggle');
  s = await st();
  expect({ hidden: s.hidden, exp: s.exp, focus: s.focus }).toEqual({ hidden: false, exp: 'true', focus: 'ss-tpl-name' });
  await page.click('#ss-tpl-toggle');
  expect((await st()).hidden).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
