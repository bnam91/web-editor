#!/usr/bin/env node
/* ci-run-line.mjs — test-ci.yml 한 run → 한 줄 요약(손들이 srv 에서 부름 · gh 로그인 필요).
 *   쓰는 법: node tools/ci-run-line.mjs <run-id | ci/가지이름> [--repo bnam91/web-editor]
 *   꼴: «ci <가지> <sha12> <결론> · 잡 unit✓×3 dom✓×2 report✗ · [unit] tests … · [dom] … · ✖ 이름… · MACHINE=… · <url>»
 *   수·이름·MACHINE 은 report 잡 로그(tools/ci-sum.mjs 가 찍은 줄)에서 «그대로» 옮긴다 — 여기서 새로 세지 않는다.
 *   rc: 0 = 끝남+success · 1 = 끝남+실패 · 4 = 아직 도는 중 · 3 = 못 읽음(gh 실패 · report 줄 없음).
 *   잠그는 자리 = tests/unit/ci-run-line.test.mjs (gh 없이 summarize 만). */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const MARK = /^(\[(?:unit|dom)\] .*|✖ .*|⛔못 읽음 .*|MACHINE=.*)$/;

/** run JSON(gh run view --json) + report 잡 로그 글 → { line, rc } */
export function summarize(run, reportLog) {
  const jobs = new Map();
  for (const j of run.jobs || []) {
    const k = j.name.replace(/\s*\(.*$/, '');                       // 'unit (1)' → 'unit'
    const s = j.conclusion === 'success' ? '✓' : j.conclusion === 'skipped' ? '－' : j.status !== 'completed' ? '…' : '✗';
    (jobs.get(k) || jobs.set(k, []).get(k)).push(s);
  }
  const jobStr = [...jobs].map(([k, a]) => `${k}${[...new Set(a)].join('')}×${a.length}`).join(' ');
  const head = `ci ${run.headBranch} ${String(run.headSha).slice(0, 12)} ${run.status === 'completed' ? run.conclusion : run.status}`;
  if (run.status !== 'completed') return { line: `${head} · 잡 ${jobStr} · ${run.url}`, rc: 4 };
  /* gh 잡 로그 한 줄 = «잡\t단계\t시각 글» — 시각까지 떼고 ci-sum 줄만 */
  const marks = String(reportLog || '').split('\n')
    .map((l) => l.split('\t').pop().replace(/^﻿?\d{4}-\d\d-\d\dT[\d:.]+Z\s?/, ''))
    .filter((l) => MARK.test(l));
  const uniq = [...new Set(marks)];
  if (!uniq.some((l) => l.startsWith('[unit]'))) return { line: `${head} · 잡 ${jobStr} · ⛔report 줄 없음 · ${run.url}`, rc: 3 };
  return { line: [head, `잡 ${jobStr}`, ...uniq, run.url].join(' · '), rc: run.conclusion === 'success' ? 0 : 1 };
}

function gh(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) { process.stderr.write(`[ci-run-line] ⛔gh ${args.join(' ')} rc ${r.status}\n${r.stderr || r.error || ''}\n`); process.exit(3); }
  return r.stdout;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2);
  const ri = a.indexOf('--repo'); const repo = ri >= 0 ? a.splice(ri, 2)[1] : 'bnam91/web-editor';
  const key = a[0];
  if (!key) { process.stderr.write('[ci-run-line] 쓰는 법: node tools/ci-run-line.mjs <run-id | ci/가지> [--repo o/r]\n'); process.exit(2); }
  const id = /^\d+$/.test(key) ? key
    : JSON.parse(gh(['run', 'list', '--repo', repo, '--workflow', 'test-ci.yml', '--branch', key, '--limit', '1', '--json', 'databaseId']))[0]?.databaseId;
  if (!id) { process.stderr.write(`[ci-run-line] ⛔${key} 의 test-ci run 이 없다\n`); process.exit(3); }
  const run = JSON.parse(gh(['run', 'view', String(id), '--repo', repo, '--json', 'status,conclusion,headSha,headBranch,url,jobs']));
  const rep = (run.jobs || []).find((j) => j.name === 'report');
  const log = run.status === 'completed' && rep ? gh(['run', 'view', '--repo', repo, '--job', String(rep.databaseId), '--log']) : '';
  const { line, rc } = summarize(run, log);
  process.stdout.write(line + '\n');
  process.exit(rc);
}
