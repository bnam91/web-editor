/* frame-flow-align6-f1.dom.spec.js — S0-5 흐름 정렬 6 · ① 프레임 한 벌(대성 261209 · ①②⑦ 공통 꼴 · 시험 = 샤샤 · 고칠 손 = ①)
 *   열쇠(S0 3e93053a1 _helpers.js:372~416 · _position-section.js:33~46 직접 읽음 · id 없음):
 *     줄 = #panel-right .prop-section[data-sec="position"] [data-float-align-row="flow"] · 칸 = [data-float-align=l|c|r|t|m|b]
 *     흐림 = disabled + aria-disabled="true" + title = POS_FLOW_V_WHY(부모 세로 쌓기 → t·m·b) / POS_FLOW_H_WHY(부모 가로 줄 → l·c·r)
 *     값→캔버스 = overlay-float.js:1307 → editor.js alignSelectedToParent → 그 블럭 style.alignSelf(ALIGN_SELF_OF l flex-start · c center · r flex-end)
 *     담는 블럭(프레임) = 같은 절에 [data-float-align-row="inner"] 여섯 + [data-align-text-chain] 하나 → inner 칸 = #ss-align-* 누름(overlay-float.js:1318)
 *   상태: sec = 섹션 바로 아래 stack 프레임 · flow = stack 프레임 안 자식 프레임(census6 차림 꼴) — 둘 다 부모 세로 쌓기(flowCrossAxis 'h')
 *   FA1 여섯 칸 있음(l c r t m b 각 하나 · 흐름 줄 하나)
 *   FA2 부모 세로 쌓기 = l·c·r 삶 · t·m·b 흐림 + 까닭 POS_FLOW_V_WHY
 *   FA3 값→캔버스: c 진짜 클릭 = alignSelf center · r = flex-end · 진짜 ⌘Z 한 번 = center · 흐린 t 클릭 = alignSelf 무변
 *   FA4 담는 블럭 = inner 여섯 + 사슬 하나(흐름 줄과 둘 다) · inner c 진짜 클릭 = 프레임 style.alignItems center
 *   FA5 부모 가로 줄 = [전제] «차림 못 함»(프레임 바로 부모가 flex row 인 앱 길 ① 손 답 대기 · 대성 261209 ⓑ) — skip · 빨강 아님
 *   ★바탕 f1/0914-frame 55cc1c4b9 = 빨강 예상(대성 261209: ① 이 flowAlign6 끼웠으나 프레임 Position = liveXY 라 S0 six 가드가 끔 · 바이트 0 · 탑 S0 토막 기다림) — FA1·FA2·FA3 빨강 · FA4 는 inner 줄만 보면 초록일 수 있음
 *   양성대조: FA6_MUT=1 = 하네스 overlay 로 _helpers.js 에서 «아래» 칸 하나 뺀 판 → FA1·FA2 빨강이어야 함(bootApp opts.overlay · 공유 하네스 손 0)
 * ⛔고정 대기 0 · 스크린샷 0 · 값 넣기 = 진짜 클릭 · 인텔 = 문법만(판 = 인텔 줄 C8b 뒤) */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT, openPos } = require('./_root-harness.js');
const { toChild, childAlign, childLit } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변

const MUT = process.env.FA6_MUT === '1';
function overlay() {
  if (!MUT) return undefined;
  const p = '/js/props/_helpers.js', s = fs.readFileSync(path.join(ROOT, p), 'utf8');
  const cut = " + b('object-v', 'bottom', 'b', '아래')";
  if (!s.includes(cut)) throw new Error('[양성대조] 뺄 칸 글이 _helpers.js 에 없음 — 자 다시 맞출 것');
  return new Map([[p, Buffer.from(s.split(cut).join(''))]]);
}

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: overlay() });
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const newFrame = (into = null) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = into; const b = new Set(c.querySelectorAll('.frame-block')); window.addFrameBlock(); return [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); };
    const toStack = (f) => { if (f.dataset.freeLayout !== 'true') return; window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); document.getElementById('ss-to-stack-btn')?.click(); };   /* 통합 줄: 새 프레임 기본 = Free(탐침 zz-f1probe3 · f1 켬/끔 같음) → «stack» 차림 = Stack 칩(빈 프레임도 바뀜 · ① f686ebba0 2-1 ⓑ) */
    const st = newFrame(); st.id = st.id || 'faSec'; toStack(st);
    const fl = newFrame(st); fl.id = fl.id || 'faFlow'; toStack(fl);   // FA4 flow «담는 블럭» = 안 프레임도 Stack(기본 Free 면 inner c = childAlignX 길 · 탐침 zz-f1probe3)
    window.rebindAll?.({ preserveHistory: true });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    st.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { sec: st.id, flow: fl.id, stackOk: st.dataset.freeLayout !== 'true' && fl.dataset.freeLayout !== 'true' && fl.style.position !== 'absolute' };
  });
  await settle(page);
  expect(ids.stackOk, '[전제] 섹션 프레임 = Stack · 안 프레임 = 흐름(절대 자리 아님)').toBe(true);
  return { errs, ...ids };
}
/* 진짜 손 — 첫 클릭(맨 바깥 프레임) → 아직이면 같은 점 진짜 더블클릭(drag-utils.js:509~537 B안 «한 겹 내려가기 = 진입 + 자식 고름» · 프레임 고름은 덮개를 안 풂)
   · 지혜맥 453453eaa: 클릭만 셋 = stack 안 자식 못 고름([전제] 빨강 = 시험 탓) · 누를 점 = 그 프레임 안 자식 프레임 아닌 곳 */
async function pick(page, id) {
  const pt = await page.evaluate((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); const kid = [...e.children].find((k) => k.classList.contains('frame-block'));
    const y = kid ? Math.min(r.bottom - 4, kid.getBoundingClientRect().bottom + Math.max(4, (r.bottom - kid.getBoundingClientRect().bottom) / 2)) : r.top + r.height / 2; return { x: r.left + 12, y }; }, id);
  const on = () => page.evaluate((id) => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === id, id);
  await page.mouse.click(pt.x, pt.y); await frames2(page);
  for (let i = 0; i < 2 && !(await on()); i++) { await page.mouse.dblclick(pt.x, pt.y); await frames2(page); }
  expect(await on(), `[전제] 진짜 클릭 → 더블클릭 한 겹씩 = 패널 블럭 ${id}`).toBe(true);
  await openPos(page); await frames2(page);
}
const look = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  const row = (k) => [...(s?.querySelectorAll(`[data-float-align-row="${k}"]`) || [])];
  const btn = (b) => ({ k: b.dataset.floatAlign, dis: b.disabled, aria: b.getAttribute('aria-disabled'), title: b.getAttribute('title') || '' });
  return { flowRows: row('flow').length, flow: row('flow').flatMap((r) => [...r.querySelectorAll('[data-float-align]')].map(btn)),
    innerRows: row('child').length, inner: row('child').flatMap((r) => [...r.querySelectorAll('[data-float-align]')].map(btn)),
    chain: s ? s.querySelectorAll('[data-float-align-row="child"] [data-align-text-chain]').length : -1,   /* 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변 — inner → child(토글 뒤) */   /* 사슬 = 줄마다 하나(floatAlignRowHTML 끝) → inner 줄 것만 셈 */ V: window.POS_FLOW_V_WHY, H: window.POS_FLOW_H_WHY };
});
const flowBtn = (k) => `#panel-right .prop-section[data-sec="position"] [data-float-align-row="flow"] [data-float-align="${k}"]`;
async function clickFlow(page, k) {   // 흐린 칸도 진짜 클릭(force 아님 · 마우스 좌표) — disabled 는 앱이 거름
  await expect(page.locator(flowBtn(k)), `FA3 흐름 줄 ${k} 칸 있음`).toHaveCount(1, { timeout: 3000 });   // 없으면 30s 시간 넘김 대신 이름 있는 빨강(지혜맥 453453eaa FA3)
  const r = await page.locator(flowBtn(k)).first().boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page);
}
const selfOf = (page, id) => page.evaluate((id) => document.getElementById(id).style.alignSelf, id);

for (const st of ['sec', 'flow']) {
  test.describe(`S0-5 ① 프레임 ${st === 'sec' ? '섹션 바로 아래' : 'stack 프레임 안'}`, () => {
    test(`FA1 ${st} 여섯 칸 있음`, async ({ page }) => {
      const s = await scene(page); await pick(page, s[st]);
      const L = await look(page);
      expect({ rows: L.flowRows, keys: L.flow.map((b) => b.k).sort().join('') }, 'FA1 흐름 줄 하나 · l c r t m b 각 하나').toEqual({ rows: 1, keys: 'bclmrt' });
      expect(s.errs).toEqual([]);
    });
    test(`FA2 ${st} 부모 세로 쌓기 = l·c·r 삶 · t·m·b 흐림+까닭`, async ({ page }) => {
      const s = await scene(page); await pick(page, s[st]);
      expect(await page.evaluate((id) => window.flowCrossAxis(document.getElementById(id)), s[st]), '[전제] 부모 축 = 세로 쌓기(h)').toBe('h');
      const L = await look(page);
      expect(L.V, '[전제] 까닭 글 있음').toBeTruthy();
      const by = Object.fromEntries(L.flow.map((b) => [b.k, b]));
      expect(['l', 'c', 'r', 't', 'm', 'b'].map((k) => by[k] ? [k, by[k].dis, by[k].aria, by[k].dis ? by[k].title : ''] : [k, '없음']),
        'FA2 가로 셋 삶 · 세로 셋 흐림+aria+까닭 V').toEqual([['l', false, null, ''], ['c', false, null, ''], ['r', false, null, ''], ['t', true, 'true', L.V], ['m', true, 'true', L.V], ['b', true, 'true', L.V]]);
      expect(s.errs).toEqual([]);
    });
    test(`FA3 ${st} 값→캔버스: c=center · r=flex-end · ⌘Z=center · 흐린 t 무변`, async ({ page }) => {
      const s = await scene(page); await pick(page, s[st]);
      await clickFlow(page, 'c'); expect(await selfOf(page, s[st]), 'FA3 c = align-self center').toBe('center');
      await clickFlow(page, 'r'); expect(await selfOf(page, s[st]), 'FA3 r = align-self flex-end').toBe('flex-end');
      await clickFlow(page, 't'); expect(await selfOf(page, s[st]), 'FA3 흐린 t = 무변').toBe('flex-end');
      await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
      expect(await selfOf(page, s[st]), 'FA3 진짜 ⌘Z 한 번 = r 앞(center)').toBe('center');
      expect(s.errs).toEqual([]);
    });
    test(`FA4 ${st} 담는 블럭 = inner 여섯 + 사슬 하나 · inner c = 프레임 align-items center`, async ({ page }) => {
      const s = await scene(page); await pick(page, s[st]);
      const L0 = await look(page); await toChild(page); const L = { ...(await look(page)), flowRows: L0.flowRows };   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변 — 흐름 줄 = 토글 전(self) · 안의 블럭 줄 = 토글 뒤(줄 하나 맞바꿈)
      expect({ flow: L.flowRows, inner: L.innerRows, keys: L.inner.map((b) => b.k).sort().join(''), innerDis: L.inner.filter((b) => b.dis).length, chain: L.chain },
        'FA4 흐름 줄 + inner 여섯(모두 삶) + inner 줄 사슬 하나 — 둘 다').toEqual({ flow: 1, inner: 1, keys: 'bclmrt', innerDis: 0, chain: 1 });
      const r = await page.locator('#panel-right .prop-section[data-sec="position"] [data-float-align-row="child"] [data-float-align="c"]').first().boundingBox();
      await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page);
      expect(await page.evaluate((id) => document.getElementById(id).style.alignItems, s[st]), 'FA4 inner c = 안의 블럭 가로 가운데(#ss-align-hcenter 길)').toBe('center');
      expect(s.errs).toEqual([]);
    });
  });
}
test('FA5 부모 가로 줄 = l·c·r 흐림+까닭 H · t·m·b 삶', async () => {
  test.skip(true, '[전제] 차림 못 함 — 프레임 바로 부모가 flex row 인 앱 길 없음(.row[data-layout=flex] 는 .col 을 끼움) · ① 손 답 대기(대성 261209 ⓑ) · 빨강 아님');
});
