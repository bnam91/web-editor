/* lost-vbpop-mk2 — 켬 잃음 ④ «69 Stroke 설정 팝 자리» 재는 시험(미카사2 · 지디 청 270101 · 판 f8)
 * 바탕 00836f5d8 · 잃음 잼 = 대성(lost7-off-on-00836f5d8.png d6ca8e49 · 끔 = ⫶ 누르면 «Stroke settings» 팝이 Stroke 줄 밑에 뜸 · 켬 = 기준 부모 0×0 로 자리 잃음)
 *   죔(대성 vbpop-off-f4-width 96caf773 · 지디·f8 판): 켬 ae19506ee = 자리는 옴 · 폭 22(끔 183) = 칸 찌그러져 못 씀 · 자동 클릭은 패널을 굴려 «먹음» = 거짓 초
 * 판 셋 = all-on · only-asset(69·69m 묶음) · all-off(잣대 = 끔 앱 · A·B 둘 다 초록이어야 함)
 * 장면 둘(선이 있어야 ⫶ 가 생김 · 대성 270101 흠 잡음 · 지디 판 «판 전 고침»): 69 = 선 하나(stroke 2 · vector-multicolor-stroke LINE 꼴) · 69m = 칠 네모 둘 + 선 하나
 * 장면마다: 두 탭 중 #vb-stroke-more 가 보이는 탭에서 진짜 클릭 →
 *   ⓐ #vb-stroke-pop 폭 = 같은 spec all-off 판에서 그 블럭으로 잰 폭(숫자 안 박음 · 잣대 창 따로) · 칸 수도 같음 · 높이 > 0 · 뷰포트 안 · 패널과 겹침
 *   ⓑ 팝 안 칸(button·select·input) 각각 scrollWidth ≤ clientWidth · 팝 상자 안 · 가운데 elementFromPoint = 그 칸
 *   ⓒ 팝 안 글 든 요소(제목 «Stroke settings» 포함)마다 글 Range 사각 = 팝 상자 안 · 제 요소 상자 안(잘림 0) + 줄 수(사각 top 가짓수) = all-off 잣대(줄바꿈 0)
 *      (옛 ⓒ = scrollWidth 식은 찌그러진 팝에서도 0 = 혼자 못 잡음 · 대성 맞댐 270101 → 갈음 · 양성 = f4 ae19506ee 켬에서 ⓒ 혼자 빨 나는지 판 때 잼 · 안 나면 여기 «ⓒ 혼자 못 잡음» 적음)
 *   ⓓ «square» 가운데를 page.mouse.click 좌표로 누름 → 패널 굴림 0 · 선 든 도형(계산값 stroke ≠ none · 첫 도형 아님) linecap = square
 * 기대: A(00836f5d8) = 켬 둘 빨 · 끔 초 · f4 ae19506ee = 켬 빨(폭) · f4 덧 커밋 = 다 초 · FAMILY = overlay(앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
const MODES = [['all-on', FAMS], ['only-asset', ['asset']], ['all-off', []]];
const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^export const FAMILY = \{[^}]*\}/m, () => `export const FAMILY = { ${FAMS.map((f) => `${f}: ${on.includes(f)}`).join(', ')} }`)]]);
const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function settle(page, msg) { await expect.poll(async () => { const a = await panelHTML(page, 1); return a.length > 0 && a === await panelHTML(page, 2); }, { timeout: 30000, message: msg }).toBe(true); }
async function tabTo(page, tab) { await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab); await settle(page, tab + ' 탭'); }
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const LINE = `<svg ${NS} viewBox="0 0 40 10" width="160" height="40"><line x1="2" y1="5" x2="38" y2="5" stroke="#000000" stroke-width="2"/></svg>`;
const MULTI = `<svg ${NS} viewBox="0 0 40 10" width="160" height="40"><rect width="10" height="10" fill="#ff0000"/><rect x="10" width="10" height="10" fill="#0000ff"/><line x1="22" y1="5" x2="38" y2="5" stroke="#000000" stroke-width="2"/></svg>`;
const SCENES = [['69', LINE], ['69m', MULTI]];
const SQ = '#vb-stroke-pop [data-field="stroke-cap"] [data-value="square"]';
/* 선 든 도형의 계산값 linecap(칠만 든 도형은 건너뜀 · 대성 흠 ⓓ) */
const capNow = (page) => page.evaluate(() => { const e = [...window.__u4T.querySelectorAll('.vb-inner svg :is(path, line, polyline, polygon, rect, circle, ellipse)')].find((x) => { const cs = getComputedStyle(x); return cs.stroke && cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0; }); return e ? getComputedStyle(e).strokeLinecap : null; });
const panelScroll = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right, #panel-right .panel-body')].map((e) => e.scrollLeft + ',' + e.scrollTop).join('|'));

/* 판 on 으로 띄워 블럭 n 의 팝을 열고 잼 */
async function popScene(page, on, sc, mode) {
  const [n, svg] = sc;
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), `[전제] ${mode} 깃발`).toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  await page.evaluate(async (svg) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    await window.addSection();
    const b = window.addVectorBlock(svg, { w: 160, h: 40 });
    window.renderVector(b); window.deselectAll?.(); b.scrollIntoView({ block: 'center' }); window.__u4T = b; window.openPanelForBlock(b);
  }, svg);
  await settle(page, n + ' 패널');
  /* [전제] 장면 판정(f8 청 · 다리 asset.js:104 판정 그대로): 69m = block._dstdVecMulti 참 · 69 = 거짓 · 켬 판만 단언(다리 = 켬 길) · 끔 판은 값만 적음 */
  const multi = await page.evaluate(() => !!window.__u4T._dstdVecMulti);
  if (on.length) expect(multi, `[전제] ${mode} ${n} 장면 _dstdVecMulti = ${n === '69m'}`).toBe(n === '69m');
  else console.log(`[${mode} ${n}] _dstdVecMulti = ${multi}`);
  let tab = null;
  for (const tb of ['design', 'component']) { await tabTo(page, tb); if (await vis(page, '#panel-right #vb-stroke-more')) { tab = tb; break; } }
  expect(tab, `[전제] ${mode} ${n} ⫶(#vb-stroke-more) 보이는 탭`).not.toBeNull();
  await page.locator('#panel-right #vb-stroke-more').click();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const g = await page.evaluate((sq) => {
    const p = document.getElementById('vb-stroke-pop'), pr = document.getElementById('panel-right').getBoundingClientRect();
    if (!p) return { there: false };
    const r = p.getBoundingClientRect(), shown = (e) => e.getClientRects().length > 0 && !e.closest('[hidden]');
    const ctl = [...p.querySelectorAll('button, select, input')].filter(shown).map((e) => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { k: (e.dataset.value || e.id || e.tagName) + '', fit: e.scrollWidth <= e.clientWidth, inPop: b.width > 0 && b.left >= r.left - 0.5 && b.right <= r.right + 0.5 && b.top >= r.top - 0.5 && b.bottom <= r.bottom + 0.5, onTop: !!(t && (t === e || e.contains(t))) }; });
    const own = (e) => [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').trim();
    /* ⓒ 글 = 제 글 마디마다 Range 사각 → 팝 상자 안 · 제 요소 상자 안(잘림) · 줄 수 = 사각 top 가짓수(줄바꿈) */
    const inR = (a, o) => a.left >= o.left - 0.5 && a.right <= o.right + 0.5 && a.top >= o.top - 0.5 && a.bottom <= o.bottom + 0.5;
    const txt = [...p.querySelectorAll('*')].filter((e) => shown(e) && own(e)).map((e) => {
      const rs = [...e.childNodes].filter((x) => x.nodeType === 3 && x.textContent.trim()).flatMap((x) => { const rg = document.createRange(); rg.selectNodeContents(x); return [...rg.getClientRects()].filter((q) => q.width > 0); });
      const er = e.getBoundingClientRect();
      return { t: own(e), fit: rs.length > 0 && rs.every((q) => inR(q, r) && inR(q, er)), lines: new Set(rs.map((q) => Math.round(q.top))).size }; });
    const b = document.querySelector(sq), br = b ? b.getBoundingClientRect() : null;
    return { there: true, w: Math.round(r.width), h: Math.round(r.height),
      inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      onPanel: r.right > pr.left && r.left < pr.right && r.bottom > pr.top && r.top < pr.bottom,
      nCtl: ctl.length, squeezed: ctl.filter((x) => !x.fit).map((x) => x.k), bad: ctl.filter((x) => !x.inPop || !x.onTop).map((x) => x.k),
      title: txt[0] ? txt[0].t : null, clipped: txt.filter((x) => !x.fit).map((x) => x.t), lines: Object.fromEntries(txt.map((x) => [x.t, x.lines])), sq: br ? [br.left + br.width / 2, br.top + br.height / 2] : null };
  }, SQ);
  expect(g.there, `[전제] ${mode} ${n} 팝(#vb-stroke-pop) 있음`).toBe(true);
  return { errs, g };
}

for (const [mode, on] of MODES) for (const sc of SCENES) test(`Stroke 설정 팝 ${mode} ${sc[0]} — 끔과 같은 폭 · 칸 다 닿음 · 제목 안 잘림 · 좌표로 눌림`, async ({ page, browser }) => {
  const n = sc[0];
  /* 잣대 = 같은 spec all-off 판(따로 창) */
  let ref;
  if (on.length) { const rp = await browser.newPage(); try { ref = (await popScene(rp, [], sc, 'all-off(잣대)')).g; } finally { await rp.close(); } }
  const { errs, g } = await popScene(page, on, sc, mode);
  if (!ref) ref = g;
  expect(ref.w > 0 && ref.nCtl > 0, `[전제] 잣대 all-off ${n} 폭 ${ref.w} · 칸 ${ref.nCtl}`).toBe(true);
  expect.soft(g.w, `★ⓐ ${mode} ${n} 팝 폭 = all-off ${ref.w} · 잰 ${g.w}×${g.h}`).toBe(ref.w);
  expect.soft(g.nCtl, `ⓐ ${mode} ${n} 팝 안 칸 수 = all-off ${ref.nCtl}`).toBe(ref.nCtl);
  expect.soft(g.h > 0, `ⓐ ${mode} ${n} 팝 높이 > 0`).toBe(true);
  expect.soft(g.inView, `ⓐ ${mode} ${n} 팝 뷰포트 안`).toBe(true);
  expect.soft(g.onPanel, `ⓐ ${mode} ${n} 팝이 패널과 겹침(제자리)`).toBe(true);
  expect.soft(g.squeezed, `★ⓑ ${mode} ${n} 칸 ${g.nCtl} 다 scrollWidth ≤ clientWidth · 찌그러짐`).toEqual([]);
  expect.soft(g.bad, `★ⓑ ${mode} ${n} 칸 다 팝 안 · 가운데 맨 위 = 그 칸 · 못 닿음`).toEqual([]);
  expect.soft(g.clipped, `★ⓒ ${mode} ${n} 제목(«${g.title}»)·글 Range 사각 = 팝 상자·제 상자 안 · 잘림`).toEqual([]);
  const wrap = Object.entries(g.lines).filter(([t, k]) => t in ref.lines && k !== ref.lines[t]).map(([t, k]) => `${t}:${k}≠${ref.lines[t]}`);
  expect.soft(wrap, `★ⓒ ${mode} ${n} 글 줄 수 = all-off 잣대 · 다름`).toEqual([]);
  expect(g.sq, `[전제] ${mode} ${n} square 단추`).not.toBeNull();
  const s0 = await panelScroll(page);
  await page.mouse.click(g.sq[0], g.sq[1]);
  expect(await panelScroll(page), `ⓓ ${mode} ${n} 누르는 동안 패널 굴림 0`).toBe(s0);
  await expect.poll(() => capNow(page), { timeout: 5000, message: `★ⓓ ${mode} ${n} square 좌표로 눌러 값 먹음` }).toBe('square');
  expect(errs, errs.join(' | ')).toEqual([]);
});
