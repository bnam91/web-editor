/* Q2 T3 «두 칸 끝» 따로 시험(f3 · Q2 값 안 본 손 · 지디 261229 판) — 29·37 Design › Appearance: Opacity · Corner radius 두 칸 왼끝·오른끝 같음(±1)
 * 근거 = 일 글 «두 칸 왼끝·오른끝 같음» + 바탕 385385938 런타임(헤드리스 잼 261229 · 1280×720)
 * 털어놓음: 계획 grade-in/p-q2-grid-fast.md(444fccd2) 읽음(눈 가림 목록 오기 전) — 자는 계획 css 고름자 안 따름 · Q2 머리 값·f8 판·대성 G1 안 봄 · 앱 grep 0
 * 칸 = 눈에 보이는 감싼 칸 상자 .prop-icon-input[data-part="number"](안 input 아님 · 지디 판) · 두 칸 = Appearance 절 안 #grd-opacity · #grd-cellall-radius(바탕 런타임 잰 id) 를 품은 감싼 상자 · .ui-s2-cell 등 계획 고름자 안 씀
 * 바탕 385385938 켬 잰 값: 29·37 Opacity 상자 왼 1093.6 · 오른 1238 / Corner radius 상자 왼 1139.7 · 오른 1238 → 왼끝 46.1 다름(빨) · 오른끝 같음
 * 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const steady = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__q2eLast === h; window.__q2eLast = h; return same; }, null, { polling: 'raf', timeout: 15000 });
const CELLS = () => { const P = document.getElementById('panel-right');
  const sec = [...P.querySelectorAll('.prop-section')].find((s) => s.getClientRects().length && /^Appearance$/.test(s.querySelector('.prop-sec-title-text')?.textContent.trim() || ''));
  if (!sec) return null;
  const pick = (id) => { const w = sec.querySelector(`#${id}`)?.closest('.prop-icon-input[data-part="number"]');
    if (!w || !w.getClientRects().length) return null; const r = w.getBoundingClientRect(); return { id, l: +r.left.toFixed(1), r: +r.right.toFixed(1), w: +r.width.toFixed(1) }; };
  return { op: pick('grd-opacity'), cr: pick('grd-cellall-radius') }; };

for (const n of ['29', '37']) {
  test(`T3e ${n} Appearance «Opacity» · «Corner radius» 감싼 칸 상자 왼끝·오른끝 같음 ±1`, async ({ page }) => {
    await boot(page); await openBlock(page, n); await tab(page, 'design'); await steady(page);
    const c = await page.evaluate(CELLS);
    test.info().annotations.push({ type: '잼', description: JSON.stringify(c) });
    expect(c?.op, `[전제] ${n} Appearance «Opacity» 감싼 칸`).toBeTruthy();
    expect(c?.cr, `[전제] ${n} Appearance «Corner radius» 감싼 칸`).toBeTruthy();
    expect.soft(Math.abs(c.op.l - c.cr.l), `${n} 두 칸 왼끝 같음 ±1 — Opacity ${c.op.l} · Corner radius ${c.cr.l}`).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(c.op.r - c.cr.r), `${n} 두 칸 오른끝 같음 ±1 — Opacity ${c.op.r} · Corner radius ${c.cr.r}`).toBeLessThanOrEqual(1);
  });
}
