/* e5: 블럭마다 다리 stateWhy(상태 까닭) → SKEL_SP/statewhy.json { 블럭: { 절: { 열쇠: 까닭 } } }
 * 고르기 = apply.js pick 과 같음: 그 묶음 byBlock 중 sel 이 블럭에 맞는 첫 항목(덤프 head.sels = 페이지에서 잰 matches) · 쓰는 법: SKEL_SP=… APP_ROOT=… node statewhy.mjs */
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const SP = process.env.SKEL_SP, APP = process.env.APP_ROOT;
const ESM = path.join(SP, 'dstd-esm-sw'); fs.cpSync(path.join(APP, 'js/dstd'), path.join(ESM, 'js/dstd'), { recursive: true }); fs.writeFileSync(path.join(ESM, 'package.json'), '{"type":"module"}');   // 앱 package.json 에 type module 없음
const { BRIDGE } = await import(pathToFileURL(path.join(ESM, 'js/dstd/bridge.js')).href);
if (!BRIDGE || !Object.keys(BRIDGE).length) { console.error('statewhy: BRIDGE 비었음'); process.exit(3); }
const out = {}; let hit = 0, none = 0; const shas = new Set();
for (const f of fs.readdirSync(path.join(SP, 'dump')).filter((x) => x.endsWith('.json') && x !== 'index.json')) {
  const d = JSON.parse(fs.readFileSync(path.join(SP, 'dump', f), 'utf8')); const sels = d.sels || [];
  const fams = [...new Set(sels.map((s) => s.split('|')[0]))]; const fam = d.fam && BRIDGE[d.fam] ? d.fam : fams[0];
  const e = fam && (BRIDGE[fam].byBlock || []).find((x) => x.sel && sels.includes(fam + '|' + x.sel));
  /* 지디 261227 ②: 적힌 까닭 셋 = state(stateWhy) · skip(skipWhy) · keepOld(그 절 notes 첫 줄 · notes 없으면 근거 없음 = 안 셈) — 종류별 따로 */
  const sw = {}; for (const [sec, v] of Object.entries(e?.exc || {})) { if (!v) continue; const k = {};
    if (v.stateWhy) k.state = v.stateWhy; if (v.skipWhy) k.skip = v.skipWhy;
    if (Array.isArray(v.keepOld) && (v.notes || []).length) k.keepOld = Object.fromEntries(v.keepOld.map((id) => [id, String(v.notes[0])]));
    if (Object.keys(k).length) sw[sec] = k; }
  shas.add(d.sha);
  if (Object.keys(sw).length) { out[d.block] = sw; hit++; } else none++;
}
fs.writeFileSync(path.join(SP, 'statewhy.json'), JSON.stringify(out, null, 1)); fs.writeFileSync(path.join(SP, 'dumpsha.json'), JSON.stringify([...shas]));
console.log(`statewhy: 까닭 있는 블럭 ${hit} · 없음 ${none}`);
if (hit + none === 0) { console.error('statewhy: 덤프 0 — 무효'); process.exit(4); }
