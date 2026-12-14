/* c8-pos-std.dom.spec.js — C8 B Position 짝 빨강(고칠 손 = pos · 짠 손 = grad · 현빈 13086 짝 바꿈 · 탑 C8 B)
 *   공용 꼴(positionSectionHTML · 근거 13073 P1 · 13320 · C7 ③ 줄 거리 ①~⑤):
 *     P1 Position 절 하나 · 머리 IAL 하나(슬라이드 0) · 흐름 정렬 가로 3(씀) · X/Y 씀 · 사슬 «글자 정렬도 같이» 하나 · (iconify = 회전 줄 하나)
 *     P2 X 값 넣으면 블럭 자리 바뀜(렌더러가 읽음) = ★흐름 그대로(IAL 끔 · 현빈 13547·13550) · offsetX · 그림 +40
 *   B1(지금 · 1차 넷) = coupon 40 · graph 32 · innercard 50 · iconify 21
 *   B2(다음 차례 · comp3 뒤 · 요청서 미리) = chat · grid(정렬 6 = inner · ⑤) · laurel · simple-card · step · table
 * 빨강 증명 바탕 = C7c ce86d12d8. ⛔앱 손 0. */
const { test, expect } = require('@playwright/test');
const { toChild } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
const { bootApp } = require('./_root-harness.js');

/* 새 섹션에 make 로 블럭 하나 → 새로 생긴 «-block» 맨 바깥 요소를 고른다(블럭 class 를 손으로 안 적음) */
async function scene(page, make, show) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ make, show }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('*'));
    await (0, eval)('window.' + make);
    const isBlk = (e) => /(^|\s)[a-z-]+-block(\s|$)/.test(e.className || '') && !/(^|\s)(frame-block|section-block|text-block)(\s|$)/.test(e.className);
    const fresh = [...sec.querySelectorAll('*')].filter((e) => !before.has(e) && isBlk(e));
    const b = fresh.find((e) => !fresh.some((o) => o !== e && o.contains(e)));
    if (!b.id) b.id = 'c8b_' + Math.random().toString(36).slice(2, 8);
    window.deselectAll(); window.selectBlock(b.id);
    if (show && !document.querySelector('#panel-right .prop-section[data-sec="position"]')) window[show]?.(b);
    window.clearHistory?.();
    return b.id;
  }, { make, show });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached', timeout: 8000 }).catch(() => {});
  return { errs, id };
}
const posLook = (page, p) => page.evaluate((p) => {
  const secs = document.querySelectorAll('#panel-right .prop-section[data-sec="position"]');
  const s = secs[0], head = s?.querySelector(':scope > .prop-sec-head');
  const flow = [...(s?.querySelectorAll('[data-float-align-row^="flow"] [data-float-align]') || [])];
  const inner = [...(s?.querySelectorAll('[data-float-align-row="child"] [data-float-align]') || [])];   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
  const x = document.getElementById(`${p}-x-number`), y = document.getElementById(`${p}-y-number`);
  return { n: secs.length, ial: head ? head.querySelectorAll(`#${p}-float-toggle`).length : -1,
    slide: document.querySelectorAll('#panel-right .ui-pos-slide, #panel-right [id$="-rot-slide"], #panel-right .ui-rot-slide-row').length,
    flow: [flow.length, flow.filter((b) => b.disabled).length], inner: [inner.length, inner.filter((b) => b.disabled).length],
    xy: [!!x && !!s?.contains(x), !!y && !!s?.contains(y)], xyDis: [!!x?.disabled, !!y?.disabled],
    chain: s ? s.querySelectorAll('[data-align-text-chain]').length : -1, rot: s ? s.querySelectorAll('.prop-rot-row').length : -1 };
}, p);
const floatOf = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); const p = b.closest('[data-overlay-block="true"]') || b;
  const s = b.closest('.section-block').getBoundingClientRect(), r = b.getBoundingClientRect();
  const anc = []; for (let e = b; e && !e.classList.contains('section-block'); e = e.parentElement) anc.push(e);
  const car = anc.find((e) => e.dataset.offsetX !== undefined);   // ★기대 바뀜(현빈 13550 · c8b) — 흐름 밂 offsetX 도 읽음(옛: 떠 있을 때만)
  return { on: p.dataset.overlayBlock === 'true', x: p.dataset.overlayBlock === 'true' ? String(parseInt(p.dataset.offsetX) || 0) : car ? String(parseInt(car.dataset.offsetX) || 0) : null, left: Math.round(r.left - s.left), lx: Math.round((r.left - s.left) / (s.width / b.closest('.section-block').offsetWidth)) }; }, id);

/* [이름, make, 접두, show, 정렬 꼴, 회전 줄 수] */
/* ★기대 바뀜(⑥ 222d20be5 · f6 켬 13590 — 흐름 블럭 17 패널 positionSectionHTML({ flowAlign6 }) · ③ b8d87dd3c 와 같은 판정): 흐름 정렬 6 칸(부모 세로 쌓기 = 가로 셋 산 · 세로 셋 흐림) = 'flow6' [6,3] — 옛 'flow' 가로 3 [3,0] */
const B1 = [
  ['40 coupon', 'addCouponBlock()', 'cpn', 'showCouponProperties', 'flow6', 0],
  ['32 graph', 'addGraphBlock()', 'grb', 'showGraphProperties', 'flow6', 0],
  ['50 innercard', 'addInnerCardBlock()', 'icd', 'showInnerCardProperties', 'flow6', 0],
  ['21 iconify', 'addIconifyBlock()', 'icn', 'showIconifyProperties', 'flow6', 1],   // ★기대 바뀜(지디 S0-5 판정 · ③ b8d87dd3c flowAlign6 · f3 깃발 켬): 흐름 정렬 6 칸 · 부모 세로 쌓기 = 가로 셋 산 · 세로 셋 흐림(옛 'flow' 가로 3)
];
const B2 = [
  ['chat', 'addChatBlock()', 'chb', 'showChatProperties', 'flow6', 0],
  ['grid', 'addGridBlock()', 'grd', 'showGridProperties', 'inner', 0],
  ['laurel', 'addLaurelBlock()', 'lrl', 'showLaurelProperties', 'flow6', 0],
  ['simple-card', 'addCanvasBlock()', 'cvb', 'showSimpleCardProperties', 'flow6', 0],
  ['step', 'addStepBlock()', 'stb', 'showStepProperties', 'flow6', 0],
  ['table', 'addTableBlock()', 'tbl', 'showTableProperties', 'flow6', 0],
];

for (const [grp, LIST] of [['B1', B1], ['B2', B2]]) {
  test.describe(`C8 ${grp}`, () => {
    for (const [name, make, p, show, al, rot] of LIST) {
      test(`${grp} P1 ${name} — Position = 공용 꼴(절 하나 · 머리 IAL 하나 · 슬라이드 0 · 정렬 ${al === 'inner' ? '6 inner' : al === 'flow6' ? '6(가로 셋 산)' : '가로 3'} 씀 · X/Y 씀 · 사슬${rot ? ' · 회전 줄' : ''})`, async ({ page }) => {
        const { errs } = await scene(page, make, show);
        const r = await posLook(page, p);
        expect(r.n, `★${name} Position 절 하나`).toBe(1);
        expect([r.ial, r.slide], `★${name} 머리 IAL 하나 · 슬라이드 0`).toEqual([1, 0]);
        if (al === 'inner') { await toChild(page); r.inner = (await posLook(page, p)).inner; }   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
        if (al === 'inner') expect(r.inner, `★${name} 정렬 6(inner · «안의 블럭 기준») 씀`).toEqual([6, 0]);
        else if (al === 'flow6') expect(r.flow, `★${name} 흐름 정렬 6(가로 셋 산 · 세로 셋 흐림 · S0-5 ③ b8d87dd3c)`).toEqual([6, 3]);   // ★지디 S0-5 판정 · ③ b8d87dd3c
        else expect(r.flow, `★${name} 흐름 정렬 가로 3 씀`).toEqual([3, 0]);
        expect([r.xy, r.xyDis], `★${name} X/Y = Position 안 · 씀`).toEqual([[true, true], [false, false]]);
        expect(r.chain, `★${name} 사슬 «글자 정렬도 같이» 하나`).toBe(1);
        expect(r.rot, `★${name} 회전 줄 ${rot}`).toBe(rot);
        await expect(page.locator(`#${p}-x-number`), `★${name} X 칸 보임`).toBeVisible();
        expect(errs, errs.join(' | ')).toEqual([]);
      });
      test(`${grp} P2 ${name} — X 40 → 흐름 그대로(IAL 끔) · offsetX 40 · 그림 자리 바뀜(렌더러)`, async ({ page }) => {
        const { errs, id } = await scene(page, make, show);
        const x = page.locator(`#${p}-x-number`);
        await expect(x, `[전제] ${name} X 칸 씀`).toBeEnabled({ timeout: 3000 });
        const f0 = await floatOf(page, id);
        expect(f0.on, '[전제] 흐름 안').toBe(false);
        await x.fill('40'); await x.press('Enter');
        await expect.poll(() => floatOf(page, id).then((f) => [f.on, f.x]), { message: `★${name} X 40 = 흐름 그대로(IAL 끔) · offsetX 40` }).toEqual([false, '40']);   // ★기대 바뀜(현빈 13547·13550 · c8b): 옛 [true, '40'] = IAL 켬 → 흐름 그대로 밂
        await expect.poll(() => floatOf(page, id).then((f) => f.lx - f0.lx), { message: `★${name} 그림 +40(흐름 자리에서 밂 · 13550)` }).toBe(40);   // ★기대 바뀜(13550): 옛 «자리 바뀜»(!==) → 정확히 +40(c8b-13550 X1 꼴)
        expect(errs, errs.join(' | ')).toEqual([]);
      });
    }
  });
}
