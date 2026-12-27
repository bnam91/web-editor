#!/usr/bin/env node
/* 다리 값 꼴 막이(지디 261227 · 탑-b 15af80216 결함) — apply find(apply.js:90): '.'·'[' 시작 = 선택자 · 그 밖 = 맨 id(CSS.escape)
 * → '#' 시작에 공백·[·.·:·>·, 섞인 값은 id 로 escape 돼 늘 0 찾음 = 칸 가름이 몰래 안 먹음. 전 다리(js/dstd/bridge.js BRIDGE) 훑어 빨.
 * 쓰기: node tools/dstd-bridge-check.mjs [js/dstd 폴더] · 0 = 통 · 1 = 빨(어긴 값 줄마다) */
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const SRC = path.resolve(process.argv[2] || 'js/dstd');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'dstd-bc-'));   // 앱 js 는 package type 없음 → 모듈 사본에서 import
try {
  fs.cpSync(SRC, path.join(T, 'dstd'), { recursive: true }); fs.writeFileSync(path.join(T, 'package.json'), '{"type":"module"}');
  const { BRIDGE } = await import(pathToFileURL(path.join(T, 'dstd', 'bridge.js')).href);
  const PROSE = new Set(['note', 'notes', 'why', 'skipWhy', 'stateWhy', 'bridgeWhy', 'condWhy', 'dim', 'dimIfMissing', 'src', 'rule', 'keep']);
  const BAD = /^#.*[\s[.:>,]/;
  const bad = [];
  const walk = (v, at) => { if (typeof v === 'string') { if (BAD.test(v.replaceAll('{p}', 'p'))) bad.push(`${at} = ${v}`); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!PROSE.has(k)) walk(x, `${at}.${k}`); };
  for (const [fam, br] of Object.entries(BRIDGE)) { walk(br.sec, `${fam}.sec`); walk(br.exc, `${fam}.exc`); (br.byBlock || []).forEach((e, i) => { const id = e.block || e.blocks?.join(',') || i; walk(e.sec, `${fam}[${id}].sec`); walk(e.exc, `${fam}[${id}].exc`); }); }
  if (bad.length) { console.log(`빨 · 다리 값 꼴 ${bad.length} — '#' 시작 값은 맨 id 만(선택자는 '[id="…"] …' 꼴 · apply.js find)`); bad.forEach((b) => console.log('  ' + b)); process.exitCode = 1; }
  else console.log('ok · 다리 값 꼴 — \'#\' 시작 선택자 0');
} finally { fs.rmSync(T, { recursive: true }); }
