/* c7-allow-on-09-10-42-b-red.test.mjs — c7 L6 켬 on 조각 09·10·42(_c7-allow.d 09·10·11) 음·양 시험(탑-b 261231 브리프 «node 음 시험 덧» · imac-탑-b-빨 · 앱 0 · 판정 f8)
 * 바탕 b = tests/dom/fixtures/c7-base.json 의 그 블럭 Layout 바이트 · 켬 r = b 에 허용 칸을 표준 줄(data-rid) 안에 덧 / 라벨 걷음 / 절 머리 data-std-doc 덧(꾸밈 · 앱 안 띄움)
 * 양: 허용 그대로 = 판 줄 0 · 음(빨 나야 함): 칸 하나 더 · 허용 칸 하나 뺌 · 허용 라벨 하나만 걷음 · 허용 밖 라벨 덧 · 다른 문서(data-std-doc) · only 줄 하나 더 · 끔 꼴 ALLOW 로 같은 r */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(new URL(import.meta.url))), '..', '..');   // CI16 ②-5(f8 가름): .pathname 대신 fileURLToPath
const { judgeOne, ON_ALLOW, ALLOW } = require(path.join(ROOT, 'tests', 'dom', '_c7-allow.js'));
const BASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'dom', 'fixtures', 'c7-base.json'), 'utf8'));
const lay = (n) => BASE[n].sec.layout || '';
const NEW = (n) => ON_ALLOW[n].added.filter((i) => !ALLOW[n].added.includes(i));   // 이 조각이 덧댄 칸
const box = (ids, rid = 'dimensions', only = '') => `<div class="prop-row" data-rid="${rid}"${only ? ` data-only="${only}"` : ''}>${ids.map((i) => `<input id="${i}">`).join('')}</div>`;
const withDoc = (h, doc) => h.replace(/^<([a-z]+)/, `<$1 data-std-doc="${doc}"`);
const dropLab = (h, t) => h.replace(new RegExp(`(<(?:span|label)[^>]*class="[^"]*(?:prop-label|prop-field-label|ui-s2-label|prop-xy-label)[^"]*"[^>]*>)${t}<`), '$1<');
/* 켬 r = 끔 허용(ALLOW: 칸 덧·라벨 덧·걷음·data-order) 에 이 조각 덧까지 다 든 꼴 — 조각만 따로 재려고 바탕 허용은 늘 그대로 넣음 */
const on = (n, ids, { doc = 'section-layout@main', only = [], labs = [] } = {}) => {
  const A = ALLOW[n], add = [...A.added, ...ids], labAdd = (A.labelsAdded || []).map((t) => `<span class="prop-label">${t}</span>`).join('');
  let r = lay(n).replace(/<\/div>\s*$/, `${box(add)}${labAdd}${only.map((o) => box([], o, n)).join('')}</div>`);
  for (const t of [...A.labelsRemoved, ...labs]) r = dropLab(r, t);
  if (A.dataOrder) r = r.replace(/^<([a-z]+)/, `<$1 data-order="${A.dataOrder}"`);
  return withDoc(r, doc);
};
const ONLY = { '09': ['lg-all-height-number'], '10': ['gap-1'], '42': ['sld-cardw-number', 'sld-dots-kind', 'sld-mode', 'sld-scroll-fix'] };   // 카탈로그 section-layout@main a77a2e16 only∋블럭
/* ★② 단언 갈음(f8 판 · 지디 270101 · Q1 10): 승격 뒤 판 자(stdWhy)의 문서 only∋10 = [gap-1] → 켬 r 의 10 only 줄 = gap-1 하나 · 근거 = 승격 카탈로그 11f1c30 section-layout@dev29(5f7febb1) rid gap-1 only∋«09»·«10»·«42»(lab @lbl-gap · 다리 text.js 열쇠 gap-1:0-0 → #itb-gap-number = 바탕 Layout 에 이미 있는 칸 → 새 칸 덧 0)
   (11f1c30 section-layout@main a77a2e16 의 gap-1 only 엔 10 없음 · 09·42 는 rest null = std 잼 안 씀 → gap-1 안 잼 · Q2·Q3 손 0) */
const LABS = (n) => ON_ALLOW[n].labelsRemoved.filter((l) => !ALLOW[n].labelsRemoved.includes(l));

test('Q0 조각 셋이 실림 — 덧 칸 수 = log-B L6 줄(09 8 · 10 16 · 42 4) · 10 std · 42 라벨 둘', () => {
  assert.deepEqual([NEW('09').length, NEW('10').length, NEW('42').length], [8, 16, 4]);
  assert.equal(ON_ALLOW['10'].std, 'section-layout@main');
  assert.deepEqual(LABS('42'), ['레이아웃', '점 표시']);
  for (const n of ['09', '42']) assert.equal(ON_ALLOW[n].rest, null, `${n} rest null = std 안 씀`);
});

for (const n of ['09', '10', '42']) {
  const base = lay(n), ok = { only: ONLY[n], labs: LABS(n) };
  test(`Q1 ${n} 양 — 허용 그대로 = 판 줄 0`, () => {
    assert.ok(base.length > 0, `[전제] ${n} 바탕 Layout 있음`);
    for (const t of LABS(n)) assert.notEqual(dropLab(base, t), base, `[전제] ${n} 바탕에 라벨 «${t}»`);
    assert.deepEqual(judgeOne(n, base, on(n, NEW(n), ok), ON_ALLOW), []);
  });
  test(`Q2 ${n} 음 — 칸 하나 더 / 허용 칸 하나 뺌 = 빨`, () => {
    assert.ok(judgeOne(n, base, on(n, [...NEW(n), `${n}-planted-number`], ok), ON_ALLOW).some((l) => l.includes('새 칸 id')));
    assert.ok(judgeOne(n, base, on(n, NEW(n).slice(1), ok), ON_ALLOW).some((l) => l.includes('새 칸 id')));
  });
  test(`Q3 ${n} 음 — 끔 꼴(ALLOW) 로는 같은 r 이 빨(조각이 켬에서만 실림)`, () => {
    assert.ok(judgeOne(n, base, on(n, NEW(n), ok), ALLOW).length > 0);
  });
}
test('Q4 42 음 — 허용 라벨 둘 중 하나만 걷음 / 허용 밖 라벨 덧 = 빨(42 바탕 라벨 = 그 둘뿐)', () => {
  assert.ok(judgeOne('42', lay('42'), on('42', NEW('42'), { only: ONLY['42'], labs: ['레이아웃'] }), ON_ALLOW).some((l) => l.includes('사라진 라벨')));
  const r = on('42', NEW('42'), { only: ONLY['42'], labs: LABS('42') }).replace(/<\/div>\s*$/, '<span class="prop-label">Planted</span></div>');
  assert.ok(judgeOne('42', lay('42'), r, ON_ALLOW).some((l) => l.includes('새 라벨')));
});
test('Q5 10 음 — 다른 문서 / only 줄 하나 더 = 바이트 줄 빨(std 잼 틀림)', () => {
  assert.ok(judgeOne('10', lay('10'), on('10', NEW('10'), { doc: 'section-typography@main' }), ON_ALLOW).some((l) => l.includes('표준 절 잼 틀림')));
  assert.ok(judgeOne('10', lay('10'), on('10', NEW('10'), { only: ['lg-all-height-number'] }), ON_ALLOW).some((l) => l.includes('표준 절 잼 틀림')));
});
