#!/usr/bin/env node
/* dstd 묶음 생성(P4 ⑤) — 조사 json(g1~g8) → js/dstd/bridge/<묶음>.js · js/dstd/exceptions/<묶음>.js · tools/dstd-gen-report.md
 * 쓰기: node tools/dstd-gen.mjs [조사 폴더] [--out <앱 뿌리>]  (기본 조사 폴더 = ~/rp-serve/catalog/docs/dstd · 기본 out = 이 저장소)
 * 칸 열쇠 = "<rid>:<줄>-<칸>" — asm.js rowRender/splitShort 꼴을 글로 따라 셈(브라우저 0 · 틀 그림과 대조 안 함 = 보고 «확인 못 한 것»).
 * 판정: a = 다리 · b·std_missing = dim · c = rest(덮개 rest 목록 · apply 는 안 읽음 · 옮기지 않으면 저절로 rest) · exceptions = notes(근거 src 그대로). */
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAIN = import.meta.url === `file://${process.argv[1]}`;
const args = MAIN ? process.argv.slice(2) : [];
const oi = args.indexOf('--out');
const OUT = oi >= 0 ? path.resolve(args[oi + 1]) : ROOT;
const IN = args.find((a, i) => !a.startsWith('--') && (oi < 0 || i !== oi + 1)) || path.join(os.homedir(), 'rp-serve', 'catalog', 'docs', 'dstd');
const DEFAULT_WHY = '이 블럭은 이 칸을 받지 않아요';

/* 묶음 = 패널 파일 기준 · next = 첫 판 밖(깃발 없음) */
const BUNDLE_OF_FILE = {
  'prop-text': 'text', 'prop-text-template': 'text', 'prop-label-group': 'text', 'prop-quote': 'text',
  'prop-asset': 'asset', 'prop-mockup': 'asset', 'prop-icon-circle': 'asset', 'prop-iconify': 'asset', 'prop-vector': 'asset', 'prop-gradient': 'asset',
  'prop-shape': 'shape', 'prop-divider': 'shape', 'prop-gap': 'shape', 'prop-laurel': 'shape', 'prop-radial': 'shape', 'prop-bridge': 'shape',
  'prop-frame': 'frame', 'prop-section': 'frame', 'prop-banner02': 'frame', 'prop-slide': 'frame', 'prop-zoom': 'frame', 'prop-modal': 'frame',
  'prop-infocard': 'card', 'prop-innercard': 'card', 'prop-simple-card': 'card', 'prop-cert': 'card', 'prop-coupon': 'card', 'prop-comparison': 'card', 'prop-qa': 'card', 'prop-step': 'card', 'prop-chat': 'card',
  'prop-sticker': 'sticker', 'prop-annotation': 'sticker',
  'prop-graph': 'chart', 'prop-grid': 'chart', 'prop-table': 'chart',
  'prop-multisel': 'misc', 'prop-page': 'misc',
  'prop-joker': 'next', 'prop-row': 'next', 'prop-table-cell': 'chart',   // 칸 장면 = chart 묶음(지디 261227 (가))
};
const NEXT_IDS = new Set(['82', '83', '56', 'x:showRowProperties']);   // x:showTableCellProperties 뺌 — chart.js 손 다리 칸 장면 몸이 품음(지디 261227 blk55 G2 (가) · 47382bf1f ng·ngc 꼴)
export const BUNDLES = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];

/* 앱 id 끝말(접두어 뗀 것) → [rid, 칸 차례 | 'end' | 'head:<끝 부품>'] · 절마다 · 첫 맞는 것이 이김 */
const HINTS = {
  position: [[/(^|-)(float|overlay)-toggle$|(^|-)ial/, 'head', 'end-slot-ial'], [/align-target|align-child/, 'head', 'end-slot-align-target'], [/align-text|align-chain/, 'alignment', 'end'],
    [/(^|-)(float-align|flow-align|align)(-group)?$|flowalign/i, 'alignment', 0], [/(^|-)x(-number|-num|-input)?$/, 'position', 0], [/(^|-)y(-number|-num|-input)?$/, 'position', 1],
    [/rot-90|rotate-90|r90/, 'rotation', 1], [/rotate-deg/, 'rotation', 0], [/flip-h/, 'rotation', 2], [/flip-v/, 'rotation', 3], [/(^|-)rot(ation)?(-number|-num|-input)?$/, 'rotation', 0]],
  layout: [[/slide/, 'head', 'end-slot-slide'], [/(^|-)(w|width)(-number|-num|-input)?$/, 'dimensions', 0], [/(^|-)(h|height)(-number|-num|-input)?$/, 'dimensions', 1],
    [/ratio|pin-btn|wh-chain/, 'dimensions', 'end'], [/fullbleed|padx-toggle|exclude/, 'exclude-padding', 0], [/clip/, 'clip-content', 0], [/(^|-)(pad|ph|pv|pl|pr|pt|pb|padx|pady)(-|$)/, 'indiv-pad', 0]],
  typography: [[/lorem/, 'head', 'end-slot-lorem'], [/style-code|-code$/, 'head', 'end-slot-style-code'], [/font-(picker|trigger)|(^|-)font$/, 'font', 0], [/weight/, 'weight-size', 0],
    [/(^|-)(size|font-size)(-number|-num|-input)?$/, 'weight-size', 1], [/(^|-)(lh|line-height)(-number|-num|-input)?$/, 'line-height', 0],
    [/(^|-)(ls|letter-spacing)(-number|-num|-input|-col)?$/, 'line-height', 1], [/align-group|talign|text-align/, 'text-alignment', 0], [/(bold|italic|strike|underline|highlight|dot|glow|style)(-|$)|(^|-)(hl|ul)-/, 'text-style', 0]],
  fill: [[/checker|bg-img-empty/, 'head', 'end-slot-checker'], [/color-chips|cvar/, 'cvar', 0], [/fill-eye/, 'color', 'end'], [/(^|-)(color|bg|fill-color|hex|bg-color)(-hex)?$/, 'color', 0]],
  gif: [[/anim|gif/, 'create-gif', 0]],
  template: [[/tpl-folder-new/, null, null], [/tpl-name/, 'template-name', 0], [/tpl-folder/, 'folder', 0], [/tpl-tags/, 'tags-comma', 0], [/tpl-save/, 'save', 0]],
  selection: [[/accent/, 'accent', 0], [/(^|-)(text|txt)(-|$)/, 'text-color', 0], [/(^|-)(sub|secondary)(-|$)/, 'secondary', 0]],
  export: [[/export-format|(^|-)format$/, 'format', 0], [/export-width|(^|-)width$/, 'format', 1], [/export-(btn|section)/, 'export-section', 0]],
  layoutguide: [[/grid-opts/, 'grid-guide', 'end'], [/grid-on|grid-guide/, 'grid-guide', 0], [/grid-color/, 'grid-guide', 1], [/pad-hint-on|padding-guide/, 'padding-guide', 0], [/pad-hint-color/, 'padding-guide', 1], [/link-count|ref/, 'reference-images', 0]],
  card: [[/title-color/, 'title-color', 0], [/body-color/, 'body-color', 0], [/title-weight|title-font/, 'title', 0], [/title-size/, 'title', 1], [/body-weight|body-font/, 'body', 0], [/body-size/, 'body', 1], [/ratio/, 'ratio', 0], [/fit/, 'fit', 0]],
};
const FOLD = /(^|-)(toggle|fold|add-toggle)$/;

const evalDefault = (src) => new Function(src.replace(/^\s*export default\s+/m, 'return '))();
function loadSections() { return evalDefault(fs.readFileSync(path.join(ROOT, 'js', 'dstd', 'sections.js'), 'utf8')); }
function loadMols() {
  const s = fs.readFileSync(path.join(ROOT, 'js', 'dstd', 'asm.js'), 'utf8');
  const a = s.indexOf('export const MOLS = '), b = s.indexOf('\nconst vObj', a);
  if (a < 0 || b < 0) throw new Error('asm.js MOLS 를 못 찾음');
  return new Function('return ' + s.slice(a + 20, b).trim().replace(/;$/, ''))();
}

/* 절 문서 줄 → { rid, kind, slots: [열쇠 꼴 "<rid>:<k>"] , end, heads } — asm molRow/splitShort 를 글로 따름 */
function rowSlots(x, MOLS) {
  if (x.kind === 'sec') return { rid: x.rid, kind: 'sec', ends: (x.ends || []).map((e, j) => [e, `${x.rid}:end-${j}`]) };
  if (x.mod) return { rid: x.rid, kind: 'mod' };
  let id = MOLS[x.mol] ? x.mol : null, label = x.label;
  if (!id && x.mol) for (const [k, m] of Object.entries(MOLS)) { const w = m.was.find((o) => o[0] === x.mol); if (w) { id = k; label = label || w[1]; } }
  if (!id) return { rid: x.rid, kind: 'raw' };
  const m = MOLS[id]; label = label || 'none';
  const end = typeof x.end === 'string' ? x.end : m.end;
  const S = label === 'short' && m.s4;
  let cells;
  if (S && !S.inline) cells = S.cells.flatMap((line, r) => line.map((_, i) => `${x.rid}:${r}-${i}`));
  else if (S && S.inline) cells = S.cells[0].map((c, i) => (c === 'rlabel' ? null : `${x.rid}:0-${i}`)).filter(Boolean);
  else cells = m.cells.map((_, i) => `${x.rid}:0-${i}`);
  const L = typeof x.lab === 'string' ? x.lab.split('|') : [];
  if (!S && !x.shortLab && label === 'short' && L.length >= 2 && L.length === m.cells.length) cells = m.cells.map((_, i) => `${x.rid}${i ? '-' + i : ''}:0-0`);
  return { rid: x.rid, kind: 'mol', cells, end: end ? `${x.rid}:end` : null };
}

function docIndex(SECTIONS, MOLS) {
  const out = {};
  for (const [id, d] of Object.entries(SECTIONS)) {
    const K = id.replace(/^section-/, '').replace(/@main$/, '');
    out[K] = Object.fromEntries(d.rows.map((r) => [r.rid, rowSlots(r, MOLS)]));
  }
  return out;
}

/* 조사 key 글 → 앱 id 낱말들 · «txt-flip-h/v» → txt-flip-h · txt-flip-v · «txt-x/y-number» → txt-x-number · txt-y-number */
export function idTokens(key) {
  const out = [];
  const s = String(key || '').replace(/\([^)]*\)/g, ' ');
  for (const m of s.matchAll(/(?<![.\w-])#?(?!data-)([a-z][a-z0-9]*(?:-[a-z0-9*<>]+)+)((?:\/[a-z0-9]+)*)(-[a-z0-9-]+)?/gi)) {
    const base = m[1], alts = m[2] ? m[2].split('/').filter(Boolean) : [], tail = m[3] || '';
    if (!alts.length) { out.push(base + tail); continue; }
    const head = base.slice(0, base.lastIndexOf('-') + 1);
    [base, ...alts.map((a) => head + a)].forEach((t) => out.push(t + tail));
  }
  return [...new Set(out)];
}

function resolve(sec, tok, fieldName, DOC) {
  const d = DOC[sec];
  if (!d) return { todo: `절 문서 없음(${sec})` };
  if (/[*<>]/.test(tok)) return { todo: '와일드카드 id' };
  const pre = tok.split('-')[0], rest = tok.slice(pre.length + 1);
  const headEnd = (part) => { const e = d.head?.ends?.find(([n]) => n === part); return e ? { key: e[1] } : { todo: `머리 끝 칸 없음(${part})` }; };
  for (const [re, rid, at] of HINTS[sec] || []) {
    if (!re.test(rest) && !re.test(tok)) continue;
    if (!rid) return { todo: '절 문서에 줄 없음' };
    if (rid === 'head') return headEnd(at);
    const r = d[rid];
    if (!r) return { todo: `rid 없음(${rid})` };
    if (r.kind !== 'mol') return { todo: `${r.kind === 'mod' ? '모듈' : '분자 아닌'} 줄 = 틀 칸 없음(${rid})` };
    if (at === 'end') return r.end ? { key: r.end } : { todo: `끝 칸 없음(${rid})` };
    return r.cells[at] ? { key: r.cells[at] } : { todo: `칸 없음(${rid}#${at})` };
  }
  if (FOLD.test(rest) && /머리|접기|여닫|펼|＋|\+/.test(fieldName || '')) return headEnd('end-slot-fold');
  if (/opacity|bgopa/.test(rest)) return { todo: '절 문서에 줄 없음(opacity)' };
  const mods = Object.values(d).filter((r) => r.kind === 'mod');
  if (mods.length === 1 && !Object.values(d).some((r) => r.kind === 'mol')) return { todo: `모듈 줄 = 틀 칸 없음(${mods[0].rid})` };
  return { todo: '칸 이름 못 맞춤' };
}

function loadSurvey() {
  const blocks = [];
  for (let i = 1; i <= 8; i++) {
    const f = path.join(IN, `g${i}.json`);
    const g = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const [bid, b] of Object.entries(g.blocks)) blocks.push({ bid, ...b, g: g.group });
  }
  return blocks;
}

export function bundleOf(b) {
  if (NEXT_IDS.has(b.bid)) return 'next';
  const file = path.basename(String(b.panel_file).split(/[\s:]/)[0], '.js');
  return BUNDLE_OF_FILE[file] || 'misc';
}

export function generate() {
  const MOLS = loadMols(), DOC = docIndex(loadSections(), MOLS), blocks = loadSurvey();
  const B = Object.fromEntries(BUNDLES.map((n) => [n, { blocks: [], bridge: {}, exc: {}, pre: {}, n: { bridge: 0, dim: 0, rest: 0, todo: 0, clash: 0 }, todos: [] }]));
  for (const b of blocks) {
    const X = B[bundleOf(b)];
    X.blocks.push(b.bid);
    for (const v of Object.values(b.sections)) for (const f of v.fields || []) for (const t of idTokens(f.key)) X.pre[t.split('-')[0]] = (X.pre[t.split('-')[0]] || 0) + 1;
  }
  for (const X of Object.values(B)) X.p = Object.entries(X.pre).sort((a, c) => c[1] - a[1] || (a[0] < c[0] ? -1 : 1))[0]?.[0] || '';
  const todo = (X, b, sec, what, why) => { X.n.todo++; X.todos.push(`${b.bid} ${sec} ${what} — ${why}`); };
  /* 1바퀴 = 다리(a) · 2바퀴 = dim/rest(다리 열쇠와 겹치면 묶음 충돌로 셈) */
  for (const pass of ['a', 'rest']) for (const b of blocks) {
    const X = B[bundleOf(b)];
    for (const [sec, v] of Object.entries(b.sections)) {
      const br = (X.bridge[sec] ||= {}), ex = (X.exc[sec] ||= {});
      if (pass === 'a') {
        for (const f of v.fields || []) {
          if (f.verdict !== 'a') continue;
          const toks = idTokens(f.key);
          if (!toks.length) { todo(X, b, sec, f.name, 'key 에 앱 id 없음'); continue; }
          for (const t of toks) {
            const r = resolve(sec, t, f.name, DOC);
            if (r.todo) { todo(X, b, sec, t, r.todo); continue; }
            const pre = t.split('-')[0], val = pre === X.p ? '{p}' + t.slice(pre.length) : t;
            if (br[r.key] == null) { br[r.key] = val; X.n.bridge++; } else if (br[r.key] !== val) X.n.clash++;
          }
        }
        continue;
      }
      /* 흐린 칸 = 꺼진 칸 0(지디 261227) — 안 하는 칸은 그리지 않음(apply: 다리·dim 없는 끝 칸 = 빈 칸) · 까닭은 notes 에 블럭별로 */
      const dimKey = (key, why) => { if (br[key] != null) { X.n.clash++; return; } (ex.notes ||= []).push({ block: b.bid, rule: `${key} 안 그림 — ${why}`, keep: '흐림 0 · 이 블럭에서 일하면 다리로' }); X.n.dim++; };
      for (const f of v.fields || []) {
        if (f.verdict === 'b') {
          const toks = idTokens(f.key);
          if (!toks.length) { todo(X, b, sec, f.name, 'dim · key 에 앱 id 없음'); continue; }
          for (const t of toks) { const r = resolve(sec, t, f.name, DOC); if (r.todo) todo(X, b, sec, t, 'dim · ' + r.todo); else dimKey(r.key, f.note || DEFAULT_WHY); }
        } else if (f.verdict === 'c') {
          const toks = idTokens(f.key);
          (ex.rest ||= []);
          for (const t of toks.length ? toks : [f.name]) if (!ex.rest.includes(t)) { ex.rest.push(t); X.n.rest++; }
        }
      }
      for (const m of v.std_missing || []) {
        const part = String(m).match(/end-slot-[a-z-]+/)?.[0];
        const d = DOC[sec];
        let key = null;
        if (part && d) {
          key = d.head?.ends?.find(([n]) => n === part)?.[1] || null;
          if (!key) for (const r of Object.values(d)) if (r.kind === 'mol' && r.end && SECTIONS_END[sec]?.[r.rid] === part) key = r.end;
        }
        if (key) dimKey(key, DEFAULT_WHY); else todo(X, b, sec, String(m).slice(0, 40), 'std_missing 칸 못 맞춤');
      }
      for (const e of v.exceptions || []) (ex.notes ||= []).push({ block: b.bid, rule: e.rule, src: e.src, ...(e.keep && { keep: e.keep }) });
    }
  }
  return B;
}

/* 줄 끝 부품 이름(절 문서 end 글) — std_missing «end-slot-…» 을 줄 끝 칸에 맞출 때 씀 */
const SECTIONS_END = (() => {
  const o = {};
  for (const [id, d] of Object.entries(loadSections())) {
    const K = id.replace(/^section-/, '').replace(/@main$/, '');
    o[K] = Object.fromEntries(d.rows.filter((r) => typeof r.end === 'string' && r.end).map((r) => [r.rid, r.end]));
  }
  return o;
})();

const prune = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && Object.keys(v).length));
const HEAD = '/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */\n';

export function write(B, out = OUT) {
  const files = [];
  for (const n of BUNDLES) {
    const X = B[n];
    const bridge = { p: X.p, blocks: X.blocks, sec: prune(X.bridge) };
    const exc = prune(X.exc);
    for (const [dir, obj] of [['bridge', bridge], ['exceptions', exc]]) {
      const f = path.join(out, 'js', 'dstd', dir, `${n}.js`);
      // 손 파일(머리가 생성 표지 HEAD 가 아님)은 덮지 않음
      if (fs.existsSync(f) && !fs.readFileSync(f, 'utf8').startsWith(HEAD)) { console.log(`손 파일 건너뜀 ${path.relative(out, f)}`); continue; }
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, HEAD + 'export default ' + JSON.stringify(obj, null, 1) + ';\n');
      files.push(f);
    }
  }
  const rows = BUNDLES.map((n) => { const x = B[n]; return `| ${n} | ${x.p} | ${x.blocks.length} | ${x.n.bridge} | ${x.n.dim} | ${x.n.rest} | ${x.n.todo} | ${x.n.clash} |`; });
  const md = ['# dstd-gen 보고(생성 = tools/dstd-gen.mjs · 손으로 고치지 마)', '',
    '| 묶음 | p | 블럭 | 다리 줄 | dim | rest | TODO | 충돌 |', '|---|---|---|---|---|---|---|---|', ...rows, '',
    '충돌 = 같은 묶음 안 같은 열쇠에 다른 앱 id(첫 것 남김) 또는 다리 열쇠에 dim(dim 안 씀) — 다리·덮개가 묶음 하나에 한 벌이라 생김.', '',
    ...BUNDLES.flatMap((n) => (B[n].todos.length ? [`## TODO · ${n}`, '', ...B[n].todos.map((t) => `- ${t}`), ''] : []))].join('\n');
  const rf = path.join(out, 'tools', 'dstd-gen-report.md');
  fs.mkdirSync(path.dirname(rf), { recursive: true });
  fs.writeFileSync(rf, md);
  files.push(rf);
  return files;
}

if (MAIN) {
  const B = generate();
  write(B);
  for (const n of BUNDLES) console.log(n, JSON.stringify({ blocks: B[n].blocks.length, ...B[n].n }));
}
