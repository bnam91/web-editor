/* chat36-labels-red-bb.dom.spec.js — CHAT36 라벨 둘 빨 시험(탑-b 261229 · 짓는 손 imac-탑-b-빨 · 고치는 손 따로 · 앱 0)
 * 뜻: 36 챗 블럭 → 오른 패널 Design 탭
 *   ⑴ Layout 절 Padding 줄(숫자 칸 aria-label «Padding»)에 보이는 라벨 «Padding» 있음
 *   ⑵ Typography 절 글 크기 줄(그 절 숫자 칸)에 보이는 라벨 «Font size» 있음
 * «그 줄 라벨» = 칸이 든 절 안 · 보임 · 제 글(자식 글 마디)이 그 낱말과 똑같음 · 세로 가운데가 칸 위 28px ~ 칸 아래 끝 사이
 * 실측(앱 js/css 안 읽음 · 8896091fe 런타임 잼):
 *   켬 = Padding 칸 #chb-padding-val 둘레 «Padding» 라벨 0(같은 절 라벨은 Gap·Exclude padding·…·Bubble padding) · Font size 칸 둘레 라벨 0(절 머리 «Typography» 만)
 *   끔(apply.js FAMILY 아홉 false · 옛 패널) = Padding 라벨 0 · «Font size» 라벨 있음(SPAN 칸 바로 위) → 끔 판은 비교 기록만(단언 = 전제만)
 * ⑷~⑹ 덧(지디 뜻 바뀜 · 바탕 c403a7e3d) = 36·38 Padding .toplab 셈 1 + 38 모서리 빈 라벨 0 — 맨 아래 글
 * ⑶ 덧 = 31 카드 Layout Padding 줄 라벨 «Padding»(맨 아래 글)
 * 바탕 v16base 69d479590 켬 = ⑴⑵⑶ 빨 기대 · 고정 기다림 0 · 장면마다 test() */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, off, blk = { add: 'addChatBlock', cls: 'chat-block', what: '36 챗' }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  if (off) {
    await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); Object.freeze(F); });
    expect(await page.evaluate(() => Object.values(window.dstdApply.FAMILY).filter(Boolean).length), '[전제] 깃발 아홉 다 false').toBe(0);
  }
  const id = await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.selectSection([...c.querySelectorAll('.section-block')].pop());
    const before = new Set(document.querySelectorAll('#canvas .' + cls));
    await window[add]();
    const b = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !before.has(e));
    window.deselectAll(); window.selectBlock(b.id); return b.id;
  }, blk);
  await expect.poll(() => page.evaluate((i) => document.getElementById(i)?.classList.contains('selected') && !!document.querySelector('#panel-right .prop-panel-tabs'), id), { message: `[전제] ${blk.what} 블럭 패널` }).toBe(true);
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if ((await t.getAttribute('aria-selected')) !== 'true') await t.click();
  await expect(t, '[전제] Design 탭').toHaveAttribute('aria-selected', 'true');
  return errs;
}

/* 줄 하나: 칸(anchor) 찾고 → 같은 절 안 그 줄 라벨 글 목록 + 잰 값 */
const rowLabels = (page, q) => page.evaluate(({ sec, inputSel, word }) => {
  const v = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0';
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  let s = null, inp = null;
  for (const k of sec) { const x = document.querySelector(`#panel-right .prop-section[data-sec="${k}"]`); const i = x && [...x.querySelectorAll(inputSel)].find(v); if (i) { s = x; inp = i; break; } }
  if (!inp) return null;
  const ib = inp.getBoundingClientRect();
  const near = [...s.querySelectorAll('*')].filter((e) => v(e) && own(e) && !['INPUT', 'SELECT', 'OPTION', 'TEXTAREA'].includes(e.tagName)).map((e) => {
    const r = e.getBoundingClientRect(); return { t: own(e), cy: (r.top + r.bottom) / 2 };
  }).filter((x) => x.cy >= ib.top - 28 && x.cy <= ib.bottom);
  return { sec: s.dataset.sec, id: inp.id, at: `${Math.round(ib.left)},${Math.round(ib.top)}`, has: near.some((x) => x.t === word), near: near.map((x) => x.t) };
}, q);
const PAD = { sec: ['layout'], inputSel: 'input[type="number"][aria-label="Padding"]', word: 'Padding' };
const FONT = { sec: ['typography'], inputSel: 'input[type="number"]', word: 'Font size' };

async function rowOf(page, q, what) {
  let r;
  await expect.poll(async () => { r = await rowLabels(page, q); return !!r; }, { message: `[전제] ${what} 칸 보임` }).toBe(true);
  return r;
}

test('⑴ 36 챗 Design › Layout Padding 줄 = 보이는 라벨 «Padding» 있음', async ({ page }) => {
  const errs = await open(page, false);
  const r = await rowOf(page, PAD, 'Layout Padding');
  expect(r.has, `Padding 줄 라벨 «Padding» — 칸 ${r.id} @${r.at} · 그 줄 글 ${JSON.stringify(r.near)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('⑵ 36 챗 Design › Typography 글 크기 줄 = 보이는 라벨 «Font size» 있음', async ({ page }) => {
  const errs = await open(page, false);
  const r = await rowOf(page, FONT, 'Typography 글 크기');
  expect(r.has, `글 크기 줄 라벨 «Font size» — 칸 ${r.id} @${r.at} · 그 줄 글 ${JSON.stringify(r.near)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('끔 기록 — 옛 패널(깃발 아홉 false) Padding·Font size 줄 라벨(비교만 · 단언 = 전제)', async ({ page }) => {
  const errs = await open(page, true);
  const p = await rowOf(page, { ...PAD, sec: ['layout', 'padding'] }, '끔 Padding');   // 옛 패널 = Padding 칸이 따로 «padding» 절
  const f = await rowOf(page, FONT, '끔 글 크기');
  const note = `끔 Padding 라벨 ${p.has ? '있음' : '없음'}(${p.sec}/${p.id} · ${JSON.stringify(p.near)}) · Font size 라벨 ${f.has ? '있음' : '없음'}(${f.id} · ${JSON.stringify(f.near)})`;
  test.info().annotations.push({ type: '끔 기록', description: note });
  console.log('[끔 기록] ' + note);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑶(지디 판 덧) 31 카드(캔버스 블럭) — Layout 절 Padding 줄이 챗과 같은 꼴(숫자 칸 하나 · 그 줄 라벨 글 0)
 * 실측 @69d479590: 31 = #cvb-padx-number(aria «Horizontal padding») 하나 · 그 줄 글 [] ← 챗 #chb-padding-val 과 같은 꼴 → 고름
 *   35 스텝 = L·R 칸 둘 + 라벨 «L»«R» · 43 비교 = 칸 둘(padx·pady) 라벨 0 → 꼴 다름 · 안 고름 */
const PAD31 = { sec: ['layout'], inputSel: 'input[type="number"][aria-label="Horizontal padding"]', word: 'Padding' };
test('⑶ 31 카드 Design › Layout Padding 줄 = 보이는 라벨 «Padding» 있음', async ({ page }) => {
  const errs = await open(page, false, { add: 'addCanvasBlock', cls: 'canvas-block', what: '31 카드' });
  const r = await rowOf(page, PAD31, '31 Layout Padding');
  expect(r.has, `31 Padding 줄 라벨 «Padding» — 칸 ${r.id} @${r.at} · 그 줄 글 ${JSON.stringify(r.near)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑷~⑹(지디 판 · 바탕 c403a7e3d 탭 옮김 판) — Padding 줄 라벨 셈 = #panel-right .prop-std [data-rid="indiv-pad"] .toplab 중 글 «Padding» · getClientRects 있음 → 1
 * 실측 @c403a7e3d(앱 js/css 안 읽음): 36 챗 · 38 모달 · x:bannerFrame(48 addBannerBlock frame_8) · x:slideCell(42 슬라이드 둘째 칸) 다 indiv-pad 줄 있음 · .toplab 0 → 셈 0
 *   38 = 모서리 줄(Appearance [data-rid="corners"] · Opacity·Corner radius) 있음 → ⑹ 빈 라벨 0 지킴 · bannerFrame = Appearance 절 없음 → 블럭 = 38 고름(bannerFrame·slideCell 장면은 다른 손 몫)
 * ⑹ 빈 라벨 줄 0 = 모서리 줄 안 보이는 라벨 칸(.toplab 또는 class 에 lab) 중 글 빈 것 · 그림 글자(svg·img·아이콘)도 없는 것 0(지금 0 = 지킴 · 고침 뒤 새로 생기면 빨) */
const padTop = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std [data-rid="indiv-pad"] .toplab')].filter((x) => x.textContent.trim() === 'Padding' && x.getClientRects().length > 0).length);
const padRow = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std [data-rid="indiv-pad"]')].filter((r) => r.getClientRects().length > 0).length);
const emptyLab = (page) => page.evaluate(() => { const r = [...document.querySelectorAll('#panel-right .prop-section[data-sec="appearance"] [data-rid="corners"]')].find((x) => x.getClientRects().length > 0);
  if (!r) return null;
  const glyph = (x) => [...x.querySelectorAll('svg, img, i, [class*="icon"]')].some((g) => g.getClientRects().length > 0 && g.getBoundingClientRect().width > 0);   // 그림 글자(아이콘) 든 라벨 = 빈 칸 아님
  return [...r.querySelectorAll('.toplab, [class*="lab"]')].filter((x) => x.getClientRects().length > 0 && !x.textContent.trim() && !glyph(x)).map((x) => `${x.tagName}.${String(x.className).split(' ')[0]} · 자식 ${x.children.length} · ${Math.round(x.getBoundingClientRect().width)}×${Math.round(x.getBoundingClientRect().height)}`); });
const SCN = {
  '36 챗': { add: 'addChatBlock', cls: 'chat-block', what: '36 챗' },
  '38 모달': { add: 'addModalBlock', cls: 'modal-block', what: '38 모달' },
};
async function openAny(page, k) {
  const S = SCN[k];
  if (S.add) return open(page, false, S);
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (src) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.selectSection([...c.querySelectorAll('.section-block')].pop());
    await (0, eval)('(' + src + ')')();
  }, S.src);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right .prop-panel-tabs')), { message: `[전제] ${S.what} 패널` }).toBe(true);
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if ((await t.getAttribute('aria-selected')) !== 'true') await t.click();
  await expect(t, '[전제] Design 탭').toHaveAttribute('aria-selected', 'true');
  return errs;
}
for (const [no, k] of [['⑷', '36 챗'], ['⑸', '38 모달']]) test(`${no} ${k} Design › Layout Padding 줄(indiv-pad) 보이는 .toplab «Padding» = 1`, async ({ page }) => {
  const errs = await openAny(page, k);
  await expect.poll(() => padRow(page), { message: `[전제] ${k} Padding 줄(.prop-std [data-rid=indiv-pad]) 보임` }).toBeGreaterThan(0);
  expect(await padTop(page), `${k} Padding 줄 .toplab «Padding» 수`).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('⑹ 38 모달 Appearance › 모서리 줄 = 빈 라벨 칸 0(지킴)', async ({ page }) => {
  const errs = await openAny(page, '38 모달');
  let e;
  await expect.poll(async () => { e = await emptyLab(page); return e !== null; }, { message: '[전제] 38 Appearance 모서리 줄(corners) 보임' }).toBe(true);
  expect(e, '38 모서리 줄 글 빈 라벨 칸').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
