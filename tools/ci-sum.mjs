#!/usr/bin/env node
/* ci-sum.mjs — CI(.github/workflows/test-ci.yml) 결과 한 자리: JUnit 여럿(샤드) → 네 수 + 실패 이름 + 끝 줄 «MACHINE=… · sha=…».
 *   쓰는 법: node tools/ci-sum.mjs <unit|dom> <MACHINE> <sha> <junit.xml …>
 *   unit = node --test JUnit(끝 주석 <!-- tests N --> …) · dom = playwright JUnit(<testsuites tests= failures= skipped= errors=>).
 *   ★못 읽은 파일이 하나라도 있으면 rc 3(못 잰다 ≠ 통과) · fail(+cancelled·errors) > 0 이면 rc 1.
 *   GITHUB_STEP_SUMMARY 가 있으면 같은 글을 덧쓴다. 잠그는 자리 = tests/unit/ci-sum.test.mjs */
import fs from 'node:fs';
import path from 'node:path';

const [kind, machine, sha, ...files] = process.argv.slice(2);
if (!['unit', 'dom'].includes(kind) || !machine || !sha) {
  process.stderr.write('[ci-sum] 쓰는 법: node tools/ci-sum.mjs <unit|dom> <MACHINE> <sha> <junit.xml …>\n');
  process.exit(2);
}
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const attr = (tag, k) => { const m = new RegExp(`\\s${k}="([^"]*)"`).exec(tag); return m ? unesc(m[1]) : ''; };

function readUnit(xml) {
  const c = (k) => { const m = new RegExp(`<!-- ${k} (\\d+) -->`).exec(xml); return m ? Number(m[1]) : null; };
  const n = { tests: c('tests'), pass: c('pass'), fail: c('fail'), skip: c('skipped'), cancelled: c('cancelled') };
  if (Object.values(n).some((v) => v === null)) return null;
  const failed = [...xml.matchAll(/<testcase\b([^>]*[^/])>\s*<failure\b/g)].map((m) => { const f = attr(m[1], 'file'); return f ? `${attr(m[1], 'name')} (${path.basename(f)})` : attr(m[1], 'name'); });   // node 22 JUnit 엔 file= 이 없다(25 엔 있다 · CI 49863613617 실측)
  return { ...n, failed };
}
function readDom(xml) {
  const root = /<testsuites\b[^>]*>/.exec(xml);
  if (!root) return null;
  const g = (k) => Number(attr(root[0], k) || 0);
  const tests = g('tests'), fail = g('failures'), skip = g('skipped'), errors = g('errors');
  const failed = [...xml.matchAll(/<testcase\b([^>]*[^/])>\s*<failure\b/g)].map((m) => `${attr(m[1], 'name')} (${attr(m[1], 'classname')})`);
  return { tests, pass: tests - fail - skip - errors, fail, skip, cancelled: errors, failed };
}

const sum = { tests: 0, pass: 0, fail: 0, skip: 0, cancelled: 0, failed: [] };
const unread = [], empty = [];
/* CI_SUM_EXPECT = 기대 조각 수 — 조각이 모자라면(잡 취소·러너 못 잡음) rc 3 · ⛔받은 조각만 세어 «초» 로 접지 않는다(첫 run: dom 1/3 만 와서 «조각 1/1» 로 찍혔다) */
const expect = process.env.CI_SUM_EXPECT === undefined ? files.length : Number(process.env.CI_SUM_EXPECT);
for (const f of files) {
  let r = null;
  try { r = (kind === 'unit' ? readUnit : readDom)(fs.readFileSync(f, 'utf8')); } catch { /* 못 읽음 = 아래 */ }
  if (!r) { unread.push(f); continue; }
  if (r.tests === 0) empty.push(f);   // 시험 수 0 조각 = 빨(빈 조각은 초가 아니다)
  for (const k of ['tests', 'pass', 'fail', 'skip', 'cancelled']) sum[k] += r[k];
  sum.failed.push(...r.failed);
}
const lines = [
  `[${kind}] tests ${sum.tests} · pass ${sum.pass} · fail ${sum.fail} · skip ${sum.skip} · ${kind === 'unit' ? 'cancelled' : 'errors'} ${sum.cancelled} · 조각 ${files.length - unread.length}/${expect}`,
  ...sum.failed.map((n) => `✖ ${n}`),
  ...unread.map((f) => `⛔못 읽음 ${f}`),
  ...empty.map((f) => `⛔빈 조각(시험 0) ${f}`),
  ...(files.length < expect ? [`⛔조각 모자람 ${files.length}/${expect} — 안 돈 조각이 있다(초 아님)`] : []),
  `MACHINE=${machine} · sha=${sha}`,
];
const out = lines.join('\n') + '\n';
process.stdout.write(out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '```\n' + out + '```\n');
process.exit(unread.length || files.length === 0 || files.length < expect ? 3 : sum.fail + sum.cancelled + empty.length > 0 ? 1 : 0);
