/* ko-sweep-20-step-comment-f9.dom.spec.js — 시트 0.9.16 20행 ⓑ 중 «패널에 샌 코드 주석» 하나(지디 판 · 탑 261224 · 짓기 범위 = 지움 · intel-f9 빨 먼저 · 바탕 dev 5f22b66d7)
 *   자리: 스텝 블럭(step-block) 고름 → 우측 패널 typography 절(psec-typography-body) 에 보이는 글
 *         «/* ★C7 13320·13073 T1 — 둘째 글 크기(설명 stb-desc-size-number) = … *\/» (js/props/prop-step.js 템플릿 안 주석이 글로 샘)
 *   C1 [지움] step-block 패널 보이는 글 마디 중 «/*» 로 시작하는 것 0(패널 전체 · 두 탭 · 접힌 몸 포함)
 *   C2 [무변] typography 절 칸 id 목록 = 바탕 판 그대로(fixtures/ko-sweep-20-step-typo-ids-5f22b66d7.json · KO20C_RECORD=1 로 바탕에서 뜸)
 *        + descSize 칸(stb-desc-size-number) 있음 · 값 = 블럭 dataset.descSize
 *   ⛔나머지 ⓑ 247 은 현빈 GO 전 시험 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ko-sweep-20-step-comment-f9.dom.spec.js */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
require('./_ng-admin.js');
const { eachState } = require('./_ko-sweep-states.js');

const FX = path.join(__dirname, 'fixtures', 'ko-sweep-20-step-typo-ids-5f22b66d7.json');
const read = (page) => page.evaluate(() => {
  const root = document.querySelector('#panel-right'); const comments = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); const el = n.parentElement;
    if (!t.startsWith('/*') || !el || el.closest('script,style,template')) continue;
    comments.push({ sec: el.closest('[data-sec]')?.dataset.sec || '-', id: el.closest('[id]')?.id || '—', text: t.slice(0, 120) });
  }
  const typo = root.querySelector('[data-sec="typography"]');
  const blk = document.querySelector('.step-block.selected') || [...document.querySelectorAll('.step-block')].pop();
  const ds = document.getElementById('stb-desc-size-number');
  return { comments, typoIds: typo ? [...typo.querySelectorAll('[id]')].map((e) => e.id) : null,
    desc: { has: !!(ds && root.contains(ds)), value: ds ? ds.value : null, data: blk ? blk.dataset.descSize : null } };
});
let SEEN = null;
const one = async (page) => { if (!SEEN) SEEN = await eachState(page, read, ['step-block']); return SEEN; };

test('C1 [지움] step-block 패널 보이는 글에 «/*» 주석 글 0', async ({ page }) => {
  test.setTimeout(300000);
  const { seen, errs } = await one(page);
  expect(errs, '[전제] step-block 패널 열림').toEqual([]);
  expect(seen['step-block'], '[전제] step-block 상태 읽음').toBeTruthy();
  expect(seen['step-block'].comments.map((c) => `${c.sec} ${c.id} «${c.text}»`), '★패널에 코드 주석 글 샘').toEqual([]);
});
test('C2 [무변] typography 절 칸 id 그대로 · descSize 칸 있음·값 같음', async ({ page }) => {
  test.setTimeout(300000);
  const { seen, errs } = await one(page);
  expect(errs, '[전제] step-block 패널 열림').toEqual([]);
  const s = seen['step-block'];
  expect(s.typoIds, '[전제] typography 절 있음').not.toBeNull();
  if (process.env.KO20C_RECORD) fs.writeFileSync(FX, JSON.stringify({ base: '5f22b66d7', state: 'step-block', sec: 'typography', ids: s.typoIds }, null, 1) + '\n');
  expect(s.typoIds, 'typography 절 칸 id 바뀜').toEqual(JSON.parse(fs.readFileSync(FX, 'utf8')).ids);
  expect(s.desc.has, 'descSize 칸(stb-desc-size-number) 사라짐').toBe(true);
  expect(s.desc.value, 'descSize 칸 값 ≠ 블럭 dataset.descSize').toBe(s.desc.data);
});
