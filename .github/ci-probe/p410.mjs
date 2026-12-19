// 임시 #410 탐침(지디 261220 · 한 판 뒤 걷음): spawnSync 받는 env·args·cwd + 그 자리 git 출력, tool import 앞/뒤
import cp from 'node:child_process';
const ARGS = ['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*', 'origin/main'];
const envOf = () => Object.keys(process.env).filter(k => /^(GIT_|HOME$|XDG_)/.test(k)).sort().map(k => `${k}=${process.env[k]}`).join(' ');
const run = (tag) => { const r = cp.spawnSync('git', ['-C', process.cwd(), ...ARGS], { encoding: 'utf8' });
  console.log(`TMP-410b ${tag} cwd=${process.cwd()} env=[${envOf()}] args=${JSON.stringify(ARGS)} st=${r.status} out=${JSON.stringify(r.stdout)} err=${JSON.stringify(r.stderr)}`); };
run('before-import');
const m = await import(process.cwd() + '/tools/css-token-lint.mjs');
run('after-import');
const calls = [];
const spy = (...a) => { const r = cp.spawnSync('git', ['-C', process.cwd(), ...a], { encoding: 'utf8' }); calls.push({ a, st: r.status, out: r.stdout.trim().split('\n').slice(0, 3) }); return r; };
console.log('TMP-410b derive-spy', JSON.stringify(m.deriveBase(spy)), JSON.stringify(calls));
console.log('TMP-410b derive-own', JSON.stringify(m.deriveBase()));
