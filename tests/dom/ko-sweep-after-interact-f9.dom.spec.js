/* ko-sweep-after-interact-f9.dom.spec.js — 0.9.16 A 한글→영어 덧(지디 판 · 탑 261224 · intel-f9 빨 먼저 · 바탕 dev 5f22b66d7)
 *   «글 바뀐 뒤 배선이 되쓰는 경우» — 패널을 연 그때는 영어여도, 상호작용 뒤 배선이 textContent 를 한글로 되쓰면 잡는다.
 *   상호작용마다 [전제] 그 상태가 됐다(칸 있음 · 상태 표시) → 그 칸 보이는 글(textContent)을 다시 읽어 한글 0
 *   I1 label-group 내 프리셋 «지우기» 한 번 누름 → 확인 상태(data-armed=1) · 단추 글
 *   I2 banner02 글·그림 겹침 경고 뜸(#bn2-hint-row) · 경고 줄 글
 *   I3 banner02 넘침 경고 뜸 + «맞추기» 단추(#bn2-fit-h) · 경고 줄 글
 *   I4 프레임 «컴포넌트로 저장»(#ss-tpl-save-btn) 누름 → 저장됨 상태(disabled) · 단추 글
 *   I5 섹션 «템플릿으로 저장»(#sec-tpl-save-btn) 누름 → 저장됨 상태(disabled) · 단추 글
 *   I6 radial 칸 SVG 붙여넣기 거부(#rdl-item-svg-msg · data-err) · 알림 글
 *   ⛔진짜 키 0 · 지우기 둘째 누름 0(armed 까지만) · AI 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ko-sweep-after-interact-f9.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { eachState } = require('./_ko-sweep-states.js');

const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
const txt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const ACT = {
  'label-group-block': async (page) => {
    const pre = await page.evaluate(() => {
      localStorage.setItem('goditor_label_presets', JSON.stringify([{ id: 'lp_kof9', name: 'KO f9', style: { bg: '#000000', color: '#ffffff' } }]));
      const b = document.querySelector('.label-group-block.selected') || [...document.querySelectorAll('.label-group-block')].pop();
      window.showLabelGroupProperties(b);
      const s = document.getElementById('lg-style-select');
      const has = !!s && [...s.options].some((o) => o.value === 'user:lp_kof9');
      if (has) { s.value = 'user:lp_kof9'; s.dispatchEvent(new Event('change', { bubbles: true })); }
      return { has, row: document.getElementById('lg-preset-user-row')?.style.display };
    });
    await page.evaluate(() => document.getElementById('lg-preset-delete-btn')?.click()); await settle(page);
    const armed = await page.evaluate(() => document.getElementById('lg-preset-delete-btn')?.dataset.armed);
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('goditor_label_presets') || '[]').length);
    return { I1: { ok: pre.has && pre.row !== 'none' && armed === '1' && kept === 1, why: JSON.stringify({ ...pre, armed, kept }), text: await txt(page, '#lg-preset-delete-btn') } };
  },
  'banner02-block': async (page) => {
    const b = 'document.querySelector(".banner02-block.selected") || [...document.querySelectorAll(".banner02-block")].pop()';
    const overlap = await page.evaluate((b) => {
      const k = eval(b); Object.assign(k.dataset, { textX: '0', textW: '400', imgX: '100', imgW: '300' });
      window.refreshBanner02Hint(k); const row = document.getElementById('bn2-hint-row');
      return { shown: !!row && row.style.display !== 'none', fit: !!document.getElementById('bn2-fit-h') };
    }, b);
    const I2 = { ok: overlap.shown && !overlap.fit, why: JSON.stringify(overlap), text: await txt(page, '#bn2-hint-row') };
    const over = await page.evaluate((b) => {
      const k = eval(b); Object.assign(k.dataset, { textX: '0', textW: '100', imgX: '500', imgW: '100', bannerH: '60', autoHeight: 'false' });   // 손 높이(자동 키움 0) → 글이 넘침
      window.renderBanner02?.(k); window.refreshBanner02Hint(k); const row = document.getElementById('bn2-hint-row');
      return { shown: !!row && row.style.display !== 'none', fit: !!document.getElementById('bn2-fit-h'), info: window.bn2OverflowInfo?.(k) || null };
    }, b);
    return { I2, I3: { ok: over.shown && over.fit, why: JSON.stringify(over), text: await txt(page, '#bn2-hint-row') } };
  },
  'frame-stack': async (page) => {
    const pre = await page.evaluate(() => { const n = document.getElementById('ss-tpl-name'); if (n) n.value = 'KO f9 frame'; return !!n && !!document.getElementById('ss-tpl-save-btn'); });
    await page.evaluate(() => document.getElementById('ss-tpl-save-btn')?.click());
    const dis = await page.evaluate(() => document.getElementById('ss-tpl-save-btn')?.disabled);
    return { I4: { ok: pre && dis === true, why: JSON.stringify({ pre, dis }), text: await txt(page, '#ss-tpl-save-btn') } };
  },
  section: async (page) => {
    const pre = await page.evaluate(() => { const n = document.getElementById('sec-tpl-name'); if (n) n.value = 'KO f9 section'; return !!n && !!document.getElementById('sec-tpl-save-btn'); });
    await page.evaluate(() => document.getElementById('sec-tpl-save-btn')?.click());
    const dis = await page.evaluate(() => document.getElementById('sec-tpl-save-btn')?.disabled);
    return { I5: { ok: pre && dis === true, why: JSON.stringify({ pre, dis }), text: await txt(page, '#sec-tpl-save-btn') } };
  },
  'radial-block': async (page) => {
    const pre = await page.evaluate(() => {
      const k = document.querySelector('.radial-block.selected') || [...document.querySelectorAll('.radial-block')].pop();
      window.showRadialProperties(k, 0); const ta = document.getElementById('rdl-item-svg');
      if (ta) ta.value = 'not an svg at all';
      return !!ta && !!document.getElementById('rdl-item-svg-apply');
    });
    await page.evaluate(() => document.getElementById('rdl-item-svg-apply')?.click()); await settle(page);
    const err = await page.evaluate(() => document.getElementById('rdl-item-svg-msg')?.dataset.err || '');
    return { I6: { ok: pre && !!err, why: JSON.stringify({ pre, err }), text: await txt(page, '#rdl-item-svg-msg') } };
  },
};
let SEEN = null;
const run = async (page) => {
  if (!SEEN) { const r = await eachState(page, (p, name) => ACT[name](p), Object.keys(ACT)); SEEN = { errs: r.errs, got: Object.assign({}, ...Object.values(r.seen)) }; }
  return SEEN;
};
const NAMES = { I1: 'label-group 지우기 확인 상태', I2: 'banner02 겹침 경고', I3: 'banner02 넘침 경고 + 맞추기', I4: '프레임 컴포넌트로 저장 → 저장됨', I5: '섹션 템플릿으로 저장 → 저장됨', I6: 'radial SVG 거부 알림' };
for (const [k, what] of Object.entries(NAMES)) {
  test(`${k} [상호작용 뒤 다시 읽기] ${what} = 보이는 글 한글 0`, async ({ page }) => {
    test.setTimeout(300000);
    const { errs, got } = await run(page);
    expect(errs, '[전제] 상태 패널 열림').toEqual([]);
    const r = got[k];
    expect(r, `[전제] ${k} 읽음`).toBeTruthy();
    expect(r.ok, `[전제] ${what} 상태가 됨 ${r.why}`).toBe(true);
    expect(r.text, `[전제] ${k} 글 있음`).toBeTruthy();
    expect(HANGUL.test(r.text) ? r.text : '', `★${what} 뒤 보이는 글에 한글`).toBe('');
  });
}
