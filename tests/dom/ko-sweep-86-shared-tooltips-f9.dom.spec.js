/* ko-sweep-86-shared-tooltips-f9.dom.spec.js — 시트 0.9.16 86행 SHARED-PANEL-TOOLTIPS-KOREAN-01 빨 먼저(intel-f9 · 탑 261224 · 현빈 GO 18940 · 바탕 dev 5f22b66d7 · 시험 손)
 *   원문: 우측 패널 공용 부품(프레임·코너·레이아웃) title(마우스 올리면 뜨는 글) 한글 11줄 이상 — 예 «세로 자리는 흐름 차례가 정해요» · «이 블럭은 이 칸을 받지 않아요» ·
 *         «프레임은 왼·오른·위·아래 패딩을 따로 못 정해요» · «Stack — 자식을 위에서 아래로 쌓는다» 등 · 여러 블럭이 같이 씀 → 한 가지에서 전수(grep) 영어로 · 키·값 무변
 *   T1 [화면 전수] _ko-sweep-states.js 상태 전부(로스터 모든 블럭 + 섹션 + 페이지 + 프레임(쌓기) + 흐름 안 글 + 멀티선택) → 패널을 열고 공용 부품 자리(Position·Size·Layout·Padding·Appearance 절) 안 title 전부 «한글 0»
 *   T2 [소스 전수] 공용 부품 파일(SRC_FILES = 패널 틀·모서리(Appearance)·Layout·Position·공용 도움 + 프레임 패널) 의 title 자리(title= · .title = · setAttribute('title' · *_WHY =) 문자열에 한글 0 — 기계 grep(손 고름 0)
 *   T3 [무변] T1 자리의 컨트롤 열쇠(id · data-field · data-part) = 바탕 5f22b66d7 에서 뜬 것(fixtures/ko-sweep-86-keys-5f22b66d7.json) 그대로
 *     · 지문 다시 뜨기 = KO86_RECORD=1(바탕에서만 · 짓는 손 판에서 다시 뜨면 시험이 빈 것이 됨)
 *   ★낱말은 정하지 않음(영어 문구 = 짓는 손 몫)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ko-sweep-86-shared-tooltips-f9.dom.spec.js */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
require('./_ng-admin.js');
const { eachState } = require('./_ko-sweep-states.js');

const ROOT = path.join(__dirname, '..', '..');
const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
const KEYS_FX = path.join(__dirname, 'fixtures', 'ko-sweep-86-keys-5f22b66d7.json');
/* 공용 부품(프레임·코너·레이아웃 + 원문 예 «세로 자리» = Position) 파일 — 여러 블럭이 같이 싣는 것 */
const SRC_FILES = ['js/props/_panel-frame.js', 'js/props/_appearance-section.js', 'js/props/_layout-section.js', 'js/props/_position-section.js', 'js/props/_helpers.js', 'js/props/prop-frame.js'];
const ZONE = '[data-sec="position"], [data-sec="size"], [data-sec="layout"], [data-sec="padding"], [data-sec="appearance"]';

/* 공용 부품 자리의 title 과 열쇠 */
const readZone = (page, ZONE) => page.evaluate((ZONE) => {
  const p = document.querySelector('#panel-right'); const titles = new Set(); const keys = new Set();
  p.querySelectorAll(ZONE).forEach((z) => [z, ...z.querySelectorAll('*')].forEach((e) => {
    const t = e.getAttribute('title'); if (t) titles.add(t);
    if (e.id) keys.add('#' + e.id); if (e.dataset.field) keys.add('f:' + e.dataset.field); if (e.dataset.part) keys.add('p:' + e.dataset.part);
  }));
  return { titles: [...titles], keys: [...keys].sort() };
}, ZONE);
let SEEN = null;   // 상태 이름 → { titles, keys } (T1·T3 같은 판)
async function census(page) { if (!SEEN) SEEN = await eachState(page, (pg) => readZone(pg, ZONE)); return SEEN; }

test('T1 [화면 전수] 공용 부품 자리 title = 한글 0(패널 상태 전부)', async ({ page }) => {
  test.setTimeout(600000);
  const { seen, errs } = await census(page);
  expect(errs, '[전제] 모든 상태 패널 열림').toEqual([]);
  expect(Object.keys(seen).length, '[전제] 상태 30 이상').toBeGreaterThanOrEqual(30);
  const bad = {}; for (const [n, z] of Object.entries(seen)) for (const t of z.titles) if (HANGUL.test(t)) (bad[t] = bad[t] || []).push(n);
  expect(Object.entries(bad).map(([t, ns]) => `${t} ‹${ns.length} 상태 · ${ns.slice(0, 3).join(',')}›`), '★공용 부품 title 한글').toEqual([]);
});

// 소스 줄에서 title 자리 문자열만 뽑는다(주석 줄 · 줄 끝 // 주석 뺌 · 템플릿 안 «${/* … */}» 코드 주석 뺌 = 그려지지 않음)
//   ★덧(지디 261224 · 탑 GO ③): «${/* … */}» 만 걸러냄 — 템플릿 글에 맨 «/* … */» 은 그려지므로 그대로 잡음(스텝 C1 꼴 · T2b 양성대조)
const STR = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
const SITE = /(\btitle\s*=|\.title\s*=|setAttribute\(\s*'title'|_WHY\s*=)/;
const TPL_COMMENT = /\$\{\s*\/\*[\s\S]*?\*\/\s*(?:''|""|``)?\s*\}/g;   // ${/* … */} · ${/* … */ ''}
function lineTitles(raw) {
  const l = raw.replace(TPL_COMMENT, '${}').replace(/\s\/\/\s.*$/, ''); if (/^\s*(\/\/|\/\*|\*)/.test(l) || !SITE.test(l)) return [];
  const after = l.slice(l.search(SITE)); const out = [];
  for (const m of after.matchAll(STR)) { const s = (m[1] ?? m[2] ?? m[3]).replace(/\[\s*'[^']*'\s*\]/g, '[]'); if (HANGUL.test(s)) out.push(s); }
  return out;
}
function srcTitles() {
  const out = [];
  for (const f of SRC_FILES) fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').forEach((raw, i) => { for (const s of lineTitles(raw)) out.push(`${f}:${i + 1} ${s.slice(0, 60)}`); });
  return out;
}
test('T2 [소스 전수] 공용 부품 파일 title 자리 글 = 한글 0', () => {
  const got = srcTitles();
  expect(got, '★공용 부품 소스 title 자리 한글').toEqual([]);
});

test('T2b [양성대조] 뽑개 — 그려지는 글 안 맨 /* */ 한글은 잡고 · 템플릿 ${/* */} 코드 주석은 안 잡음', () => {
  const drawn = "el.title = `/* ★C7 13320 — 둘째 글 크기 */`;";   // 그려지는 글(title 문자열) 안 맨 /* */ 한글 = 스텝 C1 꼴 · 잡아야
  const code = "<i title=\"${a}\">${on ? '<b title=\"Off\">x</b>${/* #255·#326(지디 판) — 코드 주석 */ ''}<u>' : ''}";   // prop-frame.js:454 꼴(삼항 문자열 안 ${/* … */ ''}) · 옛 뽑개 1 · 새 0
  expect(lineTitles(drawn).length, '★그려지는 /* */ 한글을 못 잡음(뽑개가 너무 거름)').toBe(1);
  expect(lineTitles(code), '템플릿 ${/* */} 코드 주석을 셈').toEqual([]);
});
test('T3 [무변] 공용 부품 자리 열쇠(id·data-field·data-part) = 바탕 지문 그대로', async ({ page }) => {
  test.setTimeout(600000);
  const { seen, errs } = await census(page);
  expect(errs, '[전제] 모든 상태 패널 열림').toEqual([]);
  const now = Object.fromEntries(Object.entries(seen).map(([n, z]) => [n, z.keys]));
  if (process.env.KO86_RECORD === '1') { fs.writeFileSync(KEYS_FX, JSON.stringify({ base: '5f22b66d7', states: now }, null, 1) + '\n'); return; }
  const want = JSON.parse(fs.readFileSync(KEYS_FX, 'utf8')).states;
  expect(Object.keys(now).sort(), '상태 목록 무변').toEqual(Object.keys(want).sort());
  for (const n of Object.keys(want)) expect(now[n], `${n} 열쇠 무변`).toEqual(want[n]);
});
