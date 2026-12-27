#!/usr/bin/env node
/* DOM 전수 base↔cand 비교 — .github/workflows/dom-full.yml 전용. 의존성 0.
 *   merge   <artdir> <N> <outdir>            artdir/dom-{base,cand}-{1..N}/{report.json,exit-code,list-total.txt}
 *   confirm <base.json|-> <cand.json|-> <new-reds.json>   --repeat-each=3 결과로 «재현/흔들림» 판정
 *   --selftest
 * ⛔빠진 샤드·분모 불일치·비정상 종료는 «incomplete» — 절대 조용히 초록이 되지 않는다. */
import fs from 'node:fs';
import path from 'node:path';

const TARGETS = ['base', 'cand'];
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const readText = (p) => { try { return fs.readFileSync(p, 'utf8').trim(); } catch { return null; } };
const FAIL = new Set(['failed', 'timedOut', 'interrupted']);

// playwright json → [{key,file,line,status}] · status = expected|unexpected|flaky|skipped
function specs(report) {
  const out = [];
  const walk = (suite, trail) => {
    for (const sp of suite.specs || []) {
      for (const t of sp.tests || []) {
        out.push({ key: [sp.file, ...trail, sp.title].join(' › '), file: sp.file, title: sp.title, line: sp.line, status: t.status,
          fails: (t.results || []).filter((r) => FAIL.has(r.status)).length, runs: (t.results || []).filter((r) => r.status !== 'skipped').length });
      }
    }
    for (const s of suite.suites || []) walk(s, [...trail, s.title]);
  };
  // 최상위 suite = 파일(제목=파일경로) → trail 에 안 넣는다
  for (const f of report.suites || []) { for (const sp of f.specs || []) walk({ specs: [sp] }, []); for (const s of f.suites || []) walk(s, [s.title]); }
  return out;
}

export function merge(shards, N) {
  // shards: { base: {1:{report,exit,listTotal}|undefined,...}, cand: {...} }
  const res = { status: 'complete', problems: [], N, targets: {} };
  for (const tg of TARGETS) {
    const t = { total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0, denominatorLine: null, denominator: null, missingShards: [], failedKeys: [], lines: {} };
    for (let i = 1; i <= N; i++) {
      const s = shards[tg]?.[i];
      if (!s || !s.report) { t.missingShards.push(i); res.problems.push(`${tg} 샤드 ${i}/${N}: 결과 JSON 없음 (job 실패·취소·시간초과?)`); continue; }
      if (s.listTotal) t.denominatorLine = s.listTotal;
      const st = s.report.stats || {};
      const sp = specs(s.report);
      for (const x of sp) {
        t.total++;
        if (x.status === 'expected') t.passed++; else if (x.status === 'unexpected') { t.failed++; t.failedKeys.push(x.key); }
        else if (x.status === 'flaky') t.flaky++; else if (x.status === 'skipped') t.skipped++;
        t.lines[x.key] = { file: x.file, line: x.line };
      }
      const exit = s.exit == null ? null : Number(s.exit);
      if (exit == null) res.problems.push(`${tg} 샤드 ${i}: exit-code 없음`);
      else if (exit !== 0 && !sp.some((x) => x.status === 'unexpected')) res.problems.push(`${tg} 샤드 ${i}: exit ${exit} 인데 실패 0건 (전역 오류?) ${JSON.stringify((s.report.errors || []).map((e) => e.message).slice(0, 2))}`);
      const stSum = (st.expected || 0) + (st.unexpected || 0) + (st.flaky || 0) + (st.skipped || 0);
      if (st.expected != null && stSum !== sp.length) res.problems.push(`${tg} 샤드 ${i}: stats 합 ${stSum} ≠ 스펙 ${sp.length}`);
    }
    const m = /Total:\s*(\d+)\s+test/.exec(t.denominatorLine || '');
    t.denominator = m ? Number(m[1]) : null;
    if (t.denominator == null) res.problems.push(`${tg}: 분모(--list Total) 없음`);
    else if (t.missingShards.length === 0 && t.denominator !== t.total) res.problems.push(`${tg}: 실행 ${t.total} ≠ 분모 ${t.denominator}`);
    res.targets[tg] = t;
  }
  if (res.problems.length) res.status = 'incomplete';
  const b = new Set(res.targets.base.failedKeys), c = new Set(res.targets.cand.failedKeys);
  res.newReds = [...c].filter((k) => !b.has(k)).sort().map((k) => ({ key: k, ...res.targets.cand.lines[k], baseLine: res.targets.base.lines[k]?.line ?? null }));
  res.baseOnlyReds = [...b].filter((k) => !c.has(k)).sort();
  return res;
}

export function summaryMd(r) {
  const L = [`## DOM 전수 base ↔ cand — ${r.status === 'complete' ? '✅ complete' : '⛔ INCOMPLETE (결과를 초록으로 읽지 마라)'}`, ''];
  if (r.problems.length) { L.push('### ⛔ 문제', ...r.problems.map((p) => `- ${p}`), ''); }
  L.push('| target | total | passed | failed | skipped | flaky | 분모(--list) | 빠진 샤드 |', '|---|---|---|---|---|---|---|---|');
  for (const tg of TARGETS) { const t = r.targets[tg]; L.push(`| ${tg} | ${t.total} | ${t.passed} | ${t.failed} | ${t.skipped} | ${t.flaky} | ${t.denominatorLine ?? '없음'} | ${t.missingShards.join(',') || '-'} |`); }
  L.push('', `### NEW REDS (cand 에만 빨강) — ${r.newReds.length}건`, ...(r.newReds.length ? r.newReds.map((x) => `- ${x.key}`) : ['- 없음']));
  L.push('', `### base 에만 빨강 (cand 에서 고쳐졌거나 사라짐) — ${r.baseOnlyReds.length}건`, ...(r.baseOnlyReds.length ? r.baseOnlyReds.map((k) => `- ${k}`) : ['- 없음']));
  return L.join('\n') + '\n';
}

// confirm: 같은 key 의 fails/runs 합산. report 없으면 null
export function confirm(baseRep, candRep, newReds) {
  const idx = (rep) => { if (!rep) return null; const m = {}; for (const x of specs(rep)) { const e = (m[x.key] ||= { fails: 0, runs: 0 }); e.fails += x.fails; e.runs += x.runs; } return m; };
  const B = idx(baseRep), C = idx(candRep);
  return newReds.map((x) => {
    const c = C?.[x.key], b = x.baseLine == null ? 'absent' : B?.[x.key];
    let verdict;
    if (!c) verdict = '측정 없음';
    else if (c.fails === c.runs && c.runs > 0 && (b === 'absent' || (b && b.fails === 0))) verdict = '재현';
    else if (b && b !== 'absent' && b.fails > 0 && c.fails > 0) verdict = '흔들림(base 도 빨강)';
    else verdict = '흔들림';
    const fmt = (e) => (e === 'absent' ? 'base 에 없음' : e ? `${e.fails}/${e.runs}` : '측정 없음');
    return { key: x.key, cand: fmt(c), base: fmt(b), verdict };
  });
}

function loadArt(artdir, N) {
  const shards = { base: {}, cand: {} };
  for (const tg of TARGETS) for (let i = 1; i <= N; i++) {
    const d = path.join(artdir, `dom-${tg}-${i}`);
    if (!fs.existsSync(d)) continue;
    shards[tg][i] = { report: readJson(path.join(d, 'report.json')), exit: readText(path.join(d, 'exit-code')), listTotal: readText(path.join(d, 'list-total.txt')) };
  }
  return shards;
}

function selftest() {
  const assert = (c, m) => { if (!c) { console.error('SELFTEST FAIL:', m); process.exit(1); } };
  const rep = (tests) => ({ stats: { expected: tests.filter((t) => t[2] === 'expected').length, unexpected: tests.filter((t) => t[2] === 'unexpected').length, flaky: 0, skipped: 0 },
    suites: tests.map(([file, title, status]) => ({ title: file, file, specs: [], suites: [{ title: 'grp', specs: [{ title, file, line: 7, tests: [{ status, results: [{ status: status === 'expected' ? 'passed' : 'failed' }] }] }] }] })) });
  const sh = {
    base: { 1: { report: rep([['a.spec.js', 'A', 'expected'], ['b.spec.js', 'B', 'unexpected']]), exit: '1', listTotal: 'Total: 3 tests in 3 files' },
            2: { report: rep([['c.spec.js', 'C', 'expected']]), exit: '0' } },
    cand: { 1: { report: rep([['a.spec.js', 'A', 'unexpected'], ['b.spec.js', 'B', 'expected']]), exit: '1', listTotal: 'Total: 3 tests in 3 files' } }, // 샤드 2 없음
  };
  const r = merge(sh, 2);
  assert(r.status === 'incomplete', 'missing shard → incomplete');
  assert(r.targets.cand.missingShards.join() === '2', 'cand shard 2 missing');
  assert(r.newReds.length === 1 && r.newReds[0].key === 'a.spec.js › grp › A', 'one new red: ' + JSON.stringify(r.newReds));
  assert(r.baseOnlyReds.length === 1 && r.baseOnlyReds[0] === 'b.spec.js › grp › B', 'one fixed');
  assert(r.targets.base.total === 3 && r.targets.base.denominator === 3, 'base complete count');
  sh.cand[2] = { report: rep([['c.spec.js', 'C', 'expected']]), exit: '0' };
  assert(merge(sh, 2).status === 'complete', 'all shards → complete');
  assert(summaryMd(r).includes('INCOMPLETE'), 'summary flags incomplete');
  const rep3 = (fails) => ({ suites: [{ title: 'a.spec.js', file: 'a.spec.js', specs: [], suites: [{ title: 'grp', specs: [{ title: 'A', file: 'a.spec.js', line: 7,
    tests: [0, 1, 2].map((i) => ({ status: i < fails ? 'unexpected' : 'expected', results: [{ status: i < fails ? 'failed' : 'passed' }] })) }] }] }] });
  assert(confirm(rep3(0), rep3(3), r.newReds)[0].verdict === '재현', 'confirm 재현');
  assert(confirm(rep3(0), rep3(1), r.newReds)[0].verdict === '흔들림', 'confirm 흔들림');
  console.log('selftest OK');
}

const [cmd, ...a] = process.argv.slice(2);
if (cmd === '--selftest') selftest();
else if (cmd === 'merge') {
  const [artdir, n, outdir] = a; const N = Number(n);
  if (!(N >= 1)) { console.error('N?'); process.exit(2); }
  const r = merge(loadArt(artdir, N), N);
  fs.mkdirSync(outdir, { recursive: true });
  const md = summaryMd(r);
  fs.writeFileSync(path.join(outdir, 'summary.md'), md);
  for (const t of Object.values(r.targets)) delete t.lines; // merged json 가볍게
  fs.writeFileSync(path.join(outdir, 'dom-full-merged.json'), JSON.stringify(r, null, 2));
  fs.writeFileSync(path.join(outdir, 'new-reds.json'), JSON.stringify(r.newReds, null, 2));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `status=${r.status}\nnew_red_count=${r.newReds.length}\n`);
  console.log(md);
} else if (cmd === 'confirm') {
  const [bp, cp, np, capped] = a;
  const rows = confirm(bp === '-' ? null : readJson(bp), cp === '-' ? null : readJson(cp), readJson(np) || []);
  const md = ['## 새 빨강 ×3 재확인 (--repeat-each=3 --retries=0)', capped ? `⚠️ ${capped}` : '', '',
    '| test | cand 실패 | base 실패 | 판정 |', '|---|---|---|---|', ...rows.map((x) => `| ${x.key.replace(/\|/g, '\\|')} | ${x.cand} | ${x.base} | ${x.verdict} |`)].join('\n') + '\n';
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  console.log(md);
} else { console.error('usage: merge <artdir> <N> <outdir> | confirm <base.json|-> <cand.json|-> <new-reds.json> [capnote] | --selftest'); process.exit(2); }
