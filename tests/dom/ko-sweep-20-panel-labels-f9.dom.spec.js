/* ko-sweep-20-panel-labels-f9.dom.spec.js — 시트 0.9.16 20행 PANEL-VISIBLE-LABEL-KO-SWEEP-128-01 · ⓐ 몫 빨 먼저(intel-f9 · 탑 261224 · 현빈 GO 18940 · 바탕 dev 5f22b66d7 · 시험 손)
 *   원문: 패널 «보이는 라벨» 자리에 남은 한글 낱말 전수 128 곳(f3 grep) → 표 나눔 ⓐ 8910 에 같은 자리 영어 있음(옮기기만) · ⓑ 없음(새 낱말) · ⓒ 라벨 아님
 *   이 파일 = ⓐ 몫만 시험(ⓑ 낱말은 지디·FigCraft 판 뒤 · ⓒ 는 그대로 둠)
 *   자리 뽑기 = _ko-sweep-states.js 상태 전부 · #panel-right 글 마디(두 탭 · 접힌 몸 · option 포함) 중 한글 든 것 · title·aria·placeholder·value 는 글 마디가 아니라 빠짐
 *     (절 = 가장 가까운 [data-sec] · 칸 id = 가장 가까운 id 든 조상)
 *   L0 [표 뜨기] KO20_OUT=<json> 이면 지금 판 자리 목록을 씀(바탕에서 표 나눔용 · 시험 아님)
 *   A1 [ⓐ] fixtures/ko-sweep-20-a-5f22b66d7.json 의 ⓐ 자리(상태·칸 id·한글) — 지금 판 같은 상태·같은 칸 id 에 그 한글 글이 없어야(영어로 옮김)
 *   A2 [무변] ⓐ 자리 칸 id 는 그대로 있어야(낱말만 바꿈 · 키·저장 값 무변)
 *   A3 [ⓐ′ · 덧 지디 판 탑 261224] 8910 에 같은 낱말 짝이 다른 자리에 있는 62 자리(fixtures/ko-sweep-20-a2-5f22b66d7.json) — 같은 낱말 = 같은 영어:
 *      그 자리 한글 글 0 + 그 칸(id) 글에 표의 8910 영어가 보임(짝 여럿 = 그 중 하나) · A4 칸 id 무변
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ko-sweep-20-panel-labels-f9.dom.spec.js */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
require('./_ng-admin.js');
const { eachState } = require('./_ko-sweep-states.js');

const A_FX = path.join(__dirname, 'fixtures', 'ko-sweep-20-a-5f22b66d7.json');
const A2_FX = path.join(__dirname, 'fixtures', 'ko-sweep-20-a2-5f22b66d7.json');
const WANT = [...new Set(JSON.parse(fs.readFileSync(A2_FX, 'utf8')).rows.map((r) => r.id))];   // A3 영어 볼 칸 id
const readKo = (page) => page.evaluate((WANT) => {
  const H = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
  const root = document.querySelector('#panel-right'); const out = []; const ids = new Set();
  root.querySelectorAll('[id]').forEach((e) => ids.add(e.id));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!t || !H.test(t)) continue;
    const el = n.parentElement; if (!el || el.closest('script,style,template')) continue;
    let p = el; while (p && p !== root && !p.id) p = p.parentElement;
    out.push({ sec: el.closest('[data-sec]')?.dataset.sec || '-', id: p && p !== root ? p.id : '—', text: t });
  }
  const txt = {}; for (const id of WANT) { const e = document.getElementById(id); if (e && root.contains(e)) txt[id] = e.textContent.replace(/\s+/g, ' ').trim(); }
  return { ko: out, ids: [...ids], txt };
}, WANT);
let SEEN = null;
const census = async (page) => { if (!SEEN) SEEN = await eachState(page, readKo); return SEEN; };

test('L0 [표 뜨기] 지금 판 패널 한글 글 자리 목록(KO20_OUT 있을 때만 씀)', async ({ page }) => {
  test.setTimeout(600000);
  const { seen, errs } = await census(page);
  expect(errs, '[전제] 모든 상태 패널 열림').toEqual([]);
  if (process.env.KO20_OUT) fs.writeFileSync(process.env.KO20_OUT, JSON.stringify(Object.fromEntries(Object.entries(seen).map(([n, v]) => [n, v.ko])), null, 1) + '\n');
});
test('A1 [ⓐ] 8910 에 영어 있는 자리 = 한글 글 0', async ({ page }) => {
  test.setTimeout(600000);
  const A = JSON.parse(fs.readFileSync(A_FX, 'utf8')).rows;
  expect(A.length, '[전제] ⓐ 자리 있음').toBeGreaterThan(0);
  const { seen, errs } = await census(page);
  expect(errs, '[전제] 모든 상태 패널 열림').toEqual([]);
  const left = A.filter((r) => (seen[r.state]?.ko || []).some((k) => k.id === r.id && k.text === r.text));
  expect(left.map((r) => `${r.state} ${r.sec} ${r.id} «${r.text}» → ${r.en}`), '★ⓐ 자리에 한글 남음').toEqual([]);
});
test('A2 [무변] ⓐ 자리 칸 id 그대로', async ({ page }) => {
  test.setTimeout(600000);
  const A = JSON.parse(fs.readFileSync(A_FX, 'utf8')).rows.filter((r) => r.id !== '—');
  const { seen } = await census(page);
  const gone = A.filter((r) => !(seen[r.state]?.ids || []).includes(r.id));
  expect(gone.map((r) => `${r.state} ${r.id}`), 'ⓐ 칸 id 사라짐').toEqual([]);
});
test('A3 [ⓐ′] 8910 같은 낱말 짝 자리 = 한글 글 0 · 표의 영어 보임', async ({ page }) => {
  test.setTimeout(600000);
  const A = JSON.parse(fs.readFileSync(A2_FX, 'utf8')).rows;
  expect(A.length, '[전제] ⓐ′ 자리 있음').toBeGreaterThan(0);
  const { seen, errs } = await census(page);
  expect(errs, '[전제] 모든 상태 패널 열림').toEqual([]);
  const left = A.filter((r) => (seen[r.state]?.ko || []).some((k) => k.id === r.id && k.text === r.text));
  expect(left.map((r) => `${r.state} ${r.sec} ${r.id} «${r.text}» → ${r.en}`), '★ⓐ′ 자리에 한글 남음').toEqual([]);
  const noEn = A.filter((r) => !r.en.split(' / ').some((e) => (seen[r.state]?.txt?.[r.id] || '').includes(e)));
  expect(noEn.map((r) => `${r.state} ${r.id} 기대 «${r.en}»`), '★ⓐ′ 자리에 8910 영어 안 보임').toEqual([]);
});
test('A4 [무변] ⓐ′ 자리 칸 id 그대로', async ({ page }) => {
  test.setTimeout(600000);
  const A = JSON.parse(fs.readFileSync(A2_FX, 'utf8')).rows;
  const { seen } = await census(page);
  const gone = A.filter((r) => !(seen[r.state]?.ids || []).includes(r.id));
  expect(gone.map((r) => `${r.state} ${r.id}`), 'ⓐ′ 칸 id 사라짐').toEqual([]);
});
