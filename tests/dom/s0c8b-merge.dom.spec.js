/* s0c8b-merge.dom.spec.js — S0 + C8b 합칠 때 지킴 둘(탑 · 지디 판정) · ⛔앱 손 0 · srv 안 돎(DOM 문 밖)
 *   M1 가로 줄 부모(S0-5: 세로 t·m·b 산 단추 · align-self 만) 안 블럭 — 가로 l 뒤 세로 t·m·b: x ±1 그대로 · 인라인 margin-left/right 무변(C8b margin 길 = 세로엔 안 탐) · 세로 자리만 바뀜
 *      가로 줄 부모 = 옛 저장본 꼴 .row[data-layout="flex"](row-select-layer-0914 · corners-regress 픽스처와 같은 꼴) 에 블럭 둘을 바로(좁은 iconify 64 + 높은 에셋 300)
 *   M2 overlay-float 정렬 누름 지킴 — 고른 것 없을 때 [data-float-align] 누름 · 고른 채 모르는 값(data-float-align="zz") 누름 = 아무 일 0(이력 칸 0 · 예외 0 · 캔버스 바이트 무변)
 *      양성대조(pos/합치는 손 한 번): overlay-float.js:1310 `if (!blk || !dir) return;` 을 걷은 사본 → :1312 active 토글이 돌아 M2 빨강(아래 M2 머리 주석)
 * 기다림 = 값·요소 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
  });
  return errs;
}
const vbtn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();

/* ★M1 자 고침(S0 얼림 판 7cde3c36d · 지디): S0-5 흐름 정렬 6(t·m·b) 단추는 positionSectionHTML({ flowAlign6: true }) 옵트인인데 7cde3c36d 에 넘기는 패널 0(git grep flowAlign6 = _position-section.js 정의만 · s0-25-pos 유닛만 잼)
 *   → 패널에 t·m·b 가 안 그려져 단추 길은 지금 못 잼. 대신 단추가 부르는 «같은 한 문» window.alignSelectedToParent(dir, [자리 요소])(overlay-float.js:1311 · editor.js:2688 S0-5 ⓑ)를 직접 부름
 *   가로 줄 부모 = 앱 판정 flowCrossAxis(_helpers.js · 부모 computed display flex + flex-direction row = 'v') 그대로 맞춘 부모 · [전제] window.flowCrossAxis(블럭) === 'v'
 *   단추가 패널에 서면(옵트인 생기면) 그 단추로 누름 — 같은 단언 */
test('M1 S0+C8b 가로 줄 부모 — 가로 l 뒤 세로 t·m·b = x·인라인 margin 그대로 · 세로만 · align-self 만', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => {
    const sec = document.getElementById('c8s');
    await window.addIconifyBlock('', '', 64); const icn = [...sec.querySelectorAll('.icon-block')].pop(); icn.id = 'c8b';
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', '<div class="row" id="c8row" data-layout="flex" style="display:flex;flex-direction:row;align-items:flex-start"><div class="asset-block" id="c8tall" data-align="center" data-overlay="false" style="height:300px;width:200px"><div class="asset-overlay"></div></div></div>');
    const row = document.getElementById('c8row'); const oldRow = icn.closest('.row'); row.insertBefore(icn, row.firstChild); if (oldRow && oldRow !== row && !oldRow.children.length) oldRow.remove();
    window.rebindAll?.(); window.buildLayerPanel?.(); window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.();
  });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  const st = () => page.evaluate(() => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, r = b.getBoundingClientRect(), s = sec.getBoundingClientRect();
    return { x: Math.round((r.left - s.left) / z), y: Math.round((r.top - s.top) / z), ml: b.style.marginLeft, mr: b.style.marginRight, as: b.style.alignSelf, ov: !!b.closest('[data-overlay-block="true"]') }; });
  expect(await page.evaluate(() => document.getElementById('c8b').parentElement.id), '[전제] 블럭 부모 = 가로 줄').toBe('c8row');
  expect(await page.evaluate(() => window.flowCrossAxis?.(window.OverlayFloat?.posElOf?.(document.getElementById('c8b')) || document.getElementById('c8b')) ?? 'no-fn'), '[전제] 앱 판정 flowCrossAxis = v(가로 줄 부모)').toBe('v');
  const press = async (k) => {   // 패널에 단추가 서면 그 단추 · 아니면 단추가 부르는 같은 문
    if (await vbtn(page, k).count() && await vbtn(page, k).isEnabled()) { await vbtn(page, k).click(); return; }
    await page.evaluate((k) => { const b = document.getElementById('c8b'); window.alignSelectedToParent({ l: 'left', c: 'center', r: 'right', t: 'top', m: 'middle', b: 'bottom' }[k], [window.OverlayFloat?.posElOf?.(b) || b]); }, k);
  };
  await press('l');
  await expect.poll(() => st().then((s) => s.ov), { message: '[전제] 흐름 그대로' }).toBe(false);
  const s0 = await st();
  const ys = [];
  for (const k of ['t', 'm', 'b']) {
    await press(k);
    await expect.poll(() => st().then((s) => s.as), { message: `[전제] 세로 ${k} = align-self 씀` }).toBe({ t: 'flex-start', m: 'center', b: 'flex-end' }[k]);
    const s1 = await st();
    expect(Math.abs(s1.x - s0.x), `★세로 ${k} = x 그대로(±1 · ${s0.x} → ${s1.x})`).toBeLessThanOrEqual(1);
    expect([s1.ml, s1.mr], `★세로 ${k} = 인라인 margin-left/right 무변(C8b margin 길 안 탐 · 지디)`).toEqual([s0.ml, s0.mr]);
    expect(s1.ov, `★세로 ${k} = IAL 끔`).toBe(false);
    ys.push(s1.y);
  }
  expect(ys[0] < ys[1] && ys[1] < ys[2], `★세로 t < m < b(세로 자리만 바뀜 · ${ys.join(' · ')})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★M2 자 고침(S0 얼림 판 · 지디 양성대조 실패 = 지킴 줄을 걷어도 초록): 옛 M2 는 가짜 줄을 패널 끝에 심어 «캔버스·이력»만 봤는데,
 *   지킴(overlay-float.js:1310 `if (!blk || !dir) return;`)을 걷어도 아래가 다 조용히 끝남 — 던지는 줄 없음:
 *     blk null → posElOf(null) = null(overlay-float.js:33) → alignSelectedToParent(dir, [null]) → filter 0 → return(editor.js:2698)
 *     dir 없음 → alignSelectedToParent(undefined, …) → vSelf·ALIGN_SELF_OF 없음 → return(editor.js:2690·2693)
 *   ⇒ 걷었을 때 «보이는 것» 은 그 뒤 한 줄뿐: overlay-float.js:1312 `b.closest('[data-float-align-row]').querySelectorAll('[data-float-align]').forEach((x) => x.classList.toggle('active', x === b))`
 *      = 누른 단추가 active 를 얻고 같은 줄 다른 단추 active 가 꺼짐 · 이 줄이 바로 지킴 다음 줄이라 지킴만이 막는다
 *   ⇒ 새 M2 = 진짜 패널(스텝 · 흐름 정렬 줄 [data-float-align-row="flow"]) 진짜 단추에서 ① 블럭을 DOM 에서 떼어 _panelBlock() = null 로 만든 뒤 r 누름 ② 같은 줄에 모르는 값 zz 단추를 끼워 누름 → 그 줄 active 꼴 무변 + 이력·캔버스·예외 0 */
/* M2 — 지킴 확인: 이력 칸(getHistoryTip) · 캔버스 바이트(getSerializedCanvas) · 예외(pageerror) */
const snap = (page) => page.evaluate(() => ({ tip: window.getHistoryTip(), canvas: window.getSerializedCanvas() }));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));   // _flowToFloat 다시 그림 몇 틀(값 조건 없음 = 「아무 일 0」 판정이라 틀 넘김으로)

test('M2 S0+C8b 정렬 누름 지킴 — 패널 블럭 없음 · 모르는 값 = 아무 일 0(줄 active 꼴 · 이력 · 예외 · 캔버스)', async ({ page }) => {
  const errs = await boot(page);
  /* ★자 고침(Intel «setting 'id'»): ① 뒤 섹션 고름이 풀려 addStepBlock 이 안 넣음 → 넣기 전 섹션 다시 고름 */
  const open = () => page.evaluate(async () => { const sec = document.getElementById('c8s'); document.getElementById('c8b')?.remove(); window.deselectAll(); window.selectSection(sec); await window.addStepBlock(); const b = [...sec.querySelectorAll('.step-block')].pop(); b.id = 'c8b'; window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.(); });
  const row = '#panel-right .prop-section[data-sec="position"] [data-float-align-row="flow"]';
  const act = () => page.evaluate((row) => [...document.querySelectorAll(`${row} [data-float-align]`)].map((b) => `${b.dataset.floatAlign}:${b.classList.contains('active') ? 1 : 0}`).join(' '), row);
  /* ① 패널은 열린 채 블럭을 뗌 → _panelBlock() = null */
  await open();
  await page.locator(`${row} [data-float-align="r"]`).first().waitFor({ state: 'attached' });
  await expect(page.locator(`${row} [data-float-align="r"]`).first(), '[전제] 진짜 흐름 정렬 줄 r 산 단추').toBeEnabled();
  await page.evaluate(() => { const b = document.getElementById('c8b'); (b.closest('.row') || b).remove(); });
  expect(await page.evaluate(() => { const id = document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id'); return !!id && !document.getElementById(id); }), '[전제] 패널 블럭 id 는 있는데 그 요소 없음 = _panelBlock() null').toBe(true);
  const a0 = await snap(page), r0 = await act();
  expect(r0.includes('r:0'), `[전제] r 단추 안 눌림(누르면 바뀌는 게 보이게) ${r0}`).toBe(true);
  await page.locator(`${row} [data-float-align="r"]`).first().dispatchEvent('click');
  await settle(page);
  const a1 = await snap(page);
  expect(await act(), '★패널 블럭 없음 = 줄 active 꼴 무변(지킴 걷으면 overlay-float.js:1312 가 r 을 켬)').toBe(r0);
  expect({ dPos: a1.tip.pos - a0.tip.pos, dLen: a1.tip.len - a0.tip.len, same: a1.canvas === a0.canvas }, '★이력 0 · 캔버스 무변').toEqual({ dPos: 0, dLen: 0, same: true });
  /* ② 고른 채 모르는 값 */
  await open();
  await page.locator(`${row} [data-float-align="r"]`).first().waitFor({ state: 'attached' });
  await page.evaluate((row) => { const r = document.querySelector(row); const z = document.createElement('button'); z.type = 'button'; z.className = 'prop-align-btn'; z.dataset.floatAlign = 'zz'; z.id = 'c8zz'; (r.querySelector('.prop-align-group') || r).appendChild(z); }, row);
  const b0 = await snap(page), q0 = await act();
  await page.locator('#c8zz').dispatchEvent('click');
  await settle(page);
  const b1 = await snap(page);
  expect(await act(), '★모르는 값 = 줄 active 꼴 무변(지킴 걷으면 zz 켜지고 다른 칸 꺼짐)').toBe(q0);
  expect({ dPos: b1.tip.pos - b0.tip.pos, dLen: b1.tip.len - b0.tip.len, same: b1.canvas === b0.canvas, ov: await page.evaluate(() => !!document.getElementById('c8b')?.closest('[data-overlay-block="true"]')) }, '★모르는 값 = 이력 0 · 캔버스 무변 · IAL 안 켬').toEqual({ dPos: 0, dLen: 0, same: true, ov: false });
  await page.evaluate(() => document.getElementById('c8zz')?.remove());
  expect(errs, `★예외 0 ${errs.join(' | ')}`).toEqual([]);
});
