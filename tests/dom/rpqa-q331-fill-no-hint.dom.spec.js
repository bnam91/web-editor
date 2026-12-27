/* rpqa-q331-fill-no-hint.dom.spec.js — 0.9.14_t2 331 FILL-STD-NO-DIVIDER-NO-HINT-01 (현빈 11585 · 탑 t2)
 *   표준 Fill 절: 칠 0개 = 머리 ＋ 만(«칠 없음 — ＋ 로 더하기» .ui-fill-none 줄 0 · S8 «배경 칠 없음» 0) · 겹 아래 슬롯 점선 구분선 0(틈만).
 *   ★빨강 기대(바탕 2f282a66f): N1 둘(문장 있음) · N2(슬롯 border-top dashed). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function insert(page, entry, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ entry, arg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await (arg === undefined ? window[entry]() : window[entry](arg));
  }, { entry, arg });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-name'), null, { timeout: 5000 });
  return errs;
}

const st = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  return { none: s?.querySelectorAll('.ui-fill-none').length ?? -1, text: /칠 없음/.test(s?.textContent || ''), add: !!s?.querySelector(':scope > .prop-sec-head .ui-fill-add, :scope > .prop-sec-head [id$="-fill-add"]'),   /* ★기대 바뀜(옛것43 f4 가름 ⓐ·S) — 표준 Fill(std) 칠 없음 머리 = ＋ 대신 접힌 토글 꼴 · id «…-fill-add» 남김(9528d8337 409④ fillHeadToolsHTML std · 현빈 12821 · fill-12777 R6 머리와 같은 꼴) · 옛 .ui-fill-add 는 std 아닌 머리(radial N1)에 그대로 */ layers: s?.querySelectorAll('.ui-fill-layer').length ?? -1,
    addN: s ? [...s.querySelectorAll('.ui-fill-add, [id$="-fill-add"]')].filter((e) => e.getClientRects().length).length : -1, real: s?.querySelectorAll('.ui-fill-layer:not([data-fill-empty])').length ?? -1, std: !!document.querySelector('#panel-right [data-std-doc]') };   /* addN = 보이는 ＋ 수 · real = 빈 칠 줄 뺀 칠 겹 · std = 켬 판 표지 */
});

test('N1 도형 − = 칠 없음 → 문장 0 · 머리 ＋ 만', async ({ page }) => {
  const errs = await insert(page, 'addShapeBlock', 'rect');
  /* ★기대 바뀜(옛것43 f4 가름 ⓐ·S) — 표준 Fill 칠 줄 «−» = 숨김(현빈 12383②·12384②·409④ · MISSING-④:29 · id·배선 남김) · rpqa-shared-s8 5c4857022 와 같은 꼴 ⇒ 칠 없음으로 가는 손 = 숨은 − 의 배선 */
  await page.$eval('#shape-fill-remove', (b) => b.click());
  if (process.env.Q331_CTL) await page.evaluate(() => { const a = document.getElementById('shape-fill-add'); a.parentElement.appendChild(a.cloneNode(true)).removeAttribute('id'); });   /* 양성대조 = 보이는 ＋ 둘 → 빨이어야 */
  /* ★기대 바뀜(지디 261228 · 현빈 331 원문 = 문장 빼기 · ＋ 자리 지정 없음): 켬 판 = 문장 0 · 보이는 ＋ 정확히 1(머리든 빈 칠 줄이든 · 둘이면 빨) · 칠 겹(빈 줄 뺌) 0 — 끔 판 = 옛 기대(머리 ＋ · 겹 0) 그대로 = 양성 */
  await expect.poll(async () => { const r = await st(page); return r.std ? { std: true, none: r.none, text: r.text, addN: r.addN, real: r.real } : { std: false, none: r.none, text: r.text, add: r.add, layers: r.layers }; })
    .toEqual((await st(page)).std ? { std: true, none: 0, text: false, addN: 1, real: 0 } : { std: false, none: 0, text: false, add: true, layers: 0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N1 끔 — 도형 − = 칠 없음 → 옛 꼴(머리 ＋ · 겹 0) [양성]', async ({ page }) => {
  const errs = await insert(page, 'addShapeBlock', 'rect');
  await page.evaluate(() => { if (window.dstdApply?.FAMILY) window.dstdApply.FAMILY.shape = false; const b = document.querySelector('#canvas .shape-block'); window.deselectAll?.(); window.openPanelForBlock?.(b) ?? window.showShapeProperties?.(b); });
  await page.waitForFunction(() => !document.querySelector('#panel-right [data-std-doc]') && !!document.getElementById('shape-fill-remove'), null, { timeout: 10000 });
  await page.$eval('#shape-fill-remove', (b) => b.click());
  await expect.poll(() => st(page).then((r) => ({ std: r.std, none: r.none, text: r.text, add: r.add, layers: r.layers }))).toEqual({ std: false, none: 0, text: false, add: true, layers: 0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N1 radial 칠 없음(부위 색 줄 있음) → «배경 칠 없음» 문장 0 · 머리 ＋', async ({ page }) => {
  const errs = await insert(page, 'addRadialBlock');
  if (await page.$('#rdl-fill-remove')) await page.click('#rdl-fill-remove');
  await expect.poll(() => st(page).then((r) => ({ none: r.none, text: r.text, add: r.add, layers: r.layers }))).toEqual({ none: 0, text: false, add: true, layers: 0 });   /* 옛 넷만(3d3f33377 이 st 에 덧 칸을 더해 통째 비교가 빨이던 것) */
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N2 겹 아래 슬롯(에셋 체커 줄) — 점선 구분선 0', async ({ page }) => {
  const errs = await insert(page, 'addAssetBlock');
  /* ★기대 갈음(지디 261227 · srv 화면 음성 바탕 초/후보 빨 → (가)): asset 묶음 켬 = 몸 체커 줄(겹 아래 슬롯) 0 · 체커 톤 = Fill 머리 end-slot #asset-checker-tone-on(280fe6e75 · 1120b A5 와 같은 뿌리) · 끔(바탕 포함) = 옛 슬롯 · 점선 0 그대로 */
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]');
  const st = await page.evaluate(() => { const b = document.querySelector('#panel-right .ui-fill-slot[data-slot="below"]');
    return { on: !!window.dstdApply?.FAMILY?.asset, below: !!b, border: b ? getComputedStyle(b).borderTopStyle : null, head: !!document.querySelector('#panel-right .prop-section[data-sec="fill"] .prop-section-header #asset-checker-tone-on, #panel-right .prop-section[data-sec="fill"] [data-part="end-slot"]#asset-checker-tone-on') }; });
  if (st.on) expect(st, '켬 = 겹 아래 슬롯 0 · 체커 톤 = Fill 머리').toEqual({ on: true, below: false, border: null, head: true });
  else expect(st, '끔 = 옛 겹 아래 슬롯 · 점선 0').toMatchObject({ on: false, below: true, border: 'none' });
  expect(errs, errs.join('\n')).toEqual([]);
});
