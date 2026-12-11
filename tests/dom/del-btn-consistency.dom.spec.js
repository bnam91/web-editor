/* del-btn-consistency.dom.spec.js — PANEL-DELETE-BUTTON-CONSISTENCY-01(현빈 12524 · 지디 · 탑-fill) 빨강 먼저 · 꼴은 현빈 답 오면 맞춤
 *   W  배선 — 누르는 spec 이 없던 둘: 스텝(.stb-del-btn) · 배너02 줄([data-line-remove]) — 누름 = 그 항목 하나 지움 · ⌘Z 한 번 = 되살림
 *      (바탕 573e76891 에서 «초록» 이어야 장면이 맞음 · 고침 뒤에도 초록)
 *   C  꼴 = Effects 줄 끝 −(prop-icon-btn «−» · 기준 단추와 계산값 같음 · 덧 = 바탕 초록 6 양성대조) + 계산 색 «빨강 아님» — 공용 API 로 패널을 여는 자리(아래 SITES) · 빨강 = 글·테가 --ui-danger 토큰 색 · danger class · 빨간 빛(R 이 G·B 보다 60 넘게 큼 · 인라인 손색 포함) · 바탕에선 danger·인라인 빨강 자리가 빨강
 *   ★닿지 않은 자리(이 spec 밖 · 유닛 del-btn-consistency D3·D5 + 그 자리 기존 spec 이웃 몫): 고르개 그라데이션 스톱(.goya-cp-grad-stop-del · 고르개 팝오버) ·
 *     파티클 색 칩 · 섹션 메시 스톱 · 그리드 줄 삭제(줄 고름 = 그 spec 들의 전용 하네스)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/del-btn-consistency.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#panel-right .stb-del-btn": 'component', "#panel-right [data-line-remove]": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강
const { bootApp } = require('./_root-harness.js');
const { expectOneUndoStep } = require('./_history-step.js');   // 「한 조작 = ⌘Z 한 걸음」 스택(pos·len·seq)·화면 바이트 둘로 잼 — 수지맥 2판 «⌘Z 뒤 3≠2» 가름용

async function scene(page, add, cls, show) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, show }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.' + cls)); (0, eval)('window.' + add);
    const b = [...document.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window.__bid = b.id; window.__show = show; window.deselectAll?.(); b.classList.add('selected'); window[show](b);
  }, { add, cls, show });
  return errs;
}
/* ⌘Z 가 캔버스를 통째로 갈아 끼움 → 옛 참조(window.__b) 말고 id 로 다시 찾음(수지맥 3판 · 탑 · 스택은 맞고 «세는 자»가 옛 요소를 읽었음) */
const reopen = (page) => page.evaluate(() => window[window.__show](document.getElementById(window.__bid)));
const count = (page, sel) => page.evaluate((sel) => document.querySelectorAll('#panel-right ' + sel).length, sel);
/* 항목 수 = 블럭 데이터(패널은 고른 항목 하나만 삭제 단추를 보임 · 수지맥 1판 [전제] 1) */
const items = (page, k) => page.evaluate((k) => { const b = document.getElementById(window.__bid); return ({ step: () => JSON.parse(b.dataset.steps || '[]').length, banner02: () => window._bn2Lines.read(b).length })[k](); }, k);

for (const [name, add, cls, show, sel, grow, k] of [
  ['스텝', 'addStepBlock()', 'step-block', 'showStepProperties', '.stb-del-btn', '#stb-add-step', 'step'],
  ['배너02 줄', 'addBanner02Block()', 'banner02-block', 'showBanner02Properties', '[data-line-remove]', '#bn2-line-add', 'banner02'],
]) {
  test(`W ${name} — 누름 = 하나 지움 · ⌘Z 한 번 = 되살림`, async ({ page }) => {
    const errs = await scene(page, add, cls, show);
    if (await items(page, k) < 2) { await page.click('#panel-right ' + grow); await reopen(page); }   // 사람 길(패널 더하기 단추)
    const n0 = await items(page, k);
    expect(n0, `[전제] ${name} 항목 둘 이상`).toBeGreaterThanOrEqual(2);
    /* 가름(탑 · 수지맥 2판): 누름 = 하나 지움은 맞고 ⌘Z 한 번 뒤 수가 안 돌아옴 → 공용 헬퍼로 스택을 직접 봄(soft = 수를 찍고 아래서 단언)
       r.undoDLen = 1 · undoDPos = 0 이면 «구제»(지운 뒤 끝 표본과 라이브가 갈림 · 옛 결함 DEF-01 꼴) · −1 인데 수가 안 돌면 다른 까닭 */
    await rpTabFor(page, '#panel-right ' + sel, RPTF_TAB['#panel-right ' + sel]);   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
    const r = await expectOneUndoStep(page, async () => { await page.locator('#panel-right ' + sel).first().click(); }, `${name} 삭제`, { soft: true });
    console.log('W', name, JSON.stringify({ dPos: r.dPos, dLen: r.dLen, seqNew: r.seqNew, undoDPos: r.undoDPos, undoDLen: r.undoDLen, changed: r.changed, restored: r.restored, top: r.topAction }));
    await expect.poll(() => items(page, k), { message: `${name} ⌘Z 한 번 뒤 항목 수(헬퍼가 ⌘Z 한 번 누름) · 스택 ${JSON.stringify({ undoDPos: r.undoDPos, undoDLen: r.undoDLen })}`, timeout: 5000 }).toBe(n0);
    expect(r.restored, `${name}: ⌘Z 한 번 뒤 화면 = 지우기 전`).toBe(true);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

/* [이름, 넣기, 블럭 class, 패널 함수, 단추 고르개] — 공용 API 로 닿는 자리 */
const SITES = [
  ['채팅 메시지', "addChatBlock({ messages: [{ text: 'a', align: 'left' }, { text: 'b', align: 'right' }] })", 'chat-block', 'showChatProperties', '.chb-del-btn'],
  ['비교 행', 'addComparisonBlock()', 'comparison-block', 'showComparisonProperties', '.cmp-row-del'],
  ['비교 칼럼', "addComparisonBlock({ cols: [{ title: 'A', rows: [{ type: 'text', text: 'a' }] }, { title: 'B', rows: [{ type: 'text', text: 'b' }] }, { title: 'C', rows: [{ type: 'text', text: 'c' }] }] })", 'comparison-block', 'showComparisonProperties', '.cmp-col-del'],   // 칼럼 셋(canDelete = N > 2)
  ['그라데이션 블럭 스톱', 'addGradientBlock()', 'gradient-block', 'showGradientProperties', '.grad-stop-del'],
  ['그래프 마디(막대)', "addGraphBlock({ chartType: 'bar-v' })", 'graph-block', 'showGraphProperties', '.grb-data-del-btn'],
  ['그래프 항목(파이)', "addGraphBlock({ chartType: 'pie' })", 'graph-block', 'showGraphProperties', '.grb-data-del-btn[data-index]'],
  ['슬라이드 칸', 'addSlideBlock()', 'slide-block', 'showSlideProperties', '.sld-cell-del'],
  ['슬라이드 사진', "addSlideBlock({ cellMode: 'photo' })", 'slide-block', 'showSlideProperties', '.sld-del', 'photo'],   // 사진 한 장 = #sld-add 파일 고르기(slide-block spec 길)
  ['스텝', 'addStepBlock()', 'step-block', 'showStepProperties', '.stb-del-btn'],
  ['배너02 줄', 'addBanner02Block()', 'banner02-block', 'showBanner02Properties', '[data-line-remove]'],
];
const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
for (const [name, add, cls, show, sel, extra] of SITES) {
  test(`C ${name} — 삭제 단추 계산 색 빨강 아님`, async ({ page }) => {
    const errs = await scene(page, add, cls, show);
    if (extra === 'photo') {
      await rpTabFor(page, '#sld-add', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
      const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('#sld-add')]);
      await fc.setFiles([{ name: 'p.png', mimeType: 'image/png', buffer: PNG1 }]);
      await expect.poll(() => count(page, sel), { message: '[전제] 사진 줄 삭제 단추', timeout: 5000 }).toBeGreaterThan(0);
    }
    const r = await page.evaluate((sel) => {
      const b = document.querySelector('#panel-right ' + sel); if (!b) return null;
      const probe = document.createElement('span'); probe.style.color = 'var(--ui-danger)'; document.body.appendChild(probe);
      const danger = getComputedStyle(probe).color; probe.remove();
      const cs = getComputedStyle(b);
      /* 꼴 = Effects 카드 줄 끝 −(.prop-icon-btn) 그대로 — 같은 패널에 기준 단추 하나 세워 계산값 견줌(자리 값 폭·높이 빼고 · 양성대조: 바탕 손 꼴 단추는 여기서 짐) */
      const ref = document.createElement('button'); ref.className = 'prop-icon-btn'; ref.textContent = '−'; b.parentElement.appendChild(ref);
      const K = ['color', 'backgroundColor', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'fontSize'];
      const rs = getComputedStyle(ref), lookDiff = K.filter((k) => cs[k] !== rs[k]).map((k) => `${k} ${cs[k]}≠${rs[k]}`); ref.remove();
      const reddish = (c) => { const m = (c.match(/[\d.]+/g) || []).map(Number); return m.length >= 3 && (m.length < 4 || m[3] > 0.1) && m[0] - Math.max(m[1], m[2]) > 60; };   // 손짠 빨강(예: 인라인 색)도 잡음
      return { danger, color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, cls: b.className, red: ['color', 'backgroundColor', 'borderTopColor'].filter((k) => reddish(cs[k])), text: b.textContent.trim(), lookDiff };
    }, sel);
    console.log('C', name, JSON.stringify(r));
    expect(r, `${name}: 단추에 안 닿음(장면)`).not.toBeNull();
    expect([r.color, r.border].filter((x) => x === r.danger), `${name}: 글·테 = --ui-danger(${r.cls})`).toEqual([]);
    expect(/danger/.test(r.cls), `${name}: danger class`).toBe(false);
    expect(r.red, `${name}: 빨간 빛(${r.red.join(',')})`).toEqual([]);
    /* 덧(탑 · 인텔 판 «바탕 초록 6 = 꼴 안 잼»): 꼴 = prop-icon-btn «−» · 계산값 = 기준 단추와 같음 */
    expect([/\bprop-icon-btn\b/.test(r.cls), r.text], `${name}: prop-icon-btn «−»(${r.cls})`).toEqual([true, '−']);
    expect(r.lookDiff, `${name}: 꼴 계산값 = Effects − 기준`).toEqual([]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
