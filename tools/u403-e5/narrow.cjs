/* 좁히기: cmp.json · labcmp.json · emptycomp.json · feat.json(단추 글) → ds-msg/CT-SKEL-NARROW-261226.md · .json */
const fs = require('fs'), path = require('path');
const SP = process.env.SKEL_SP+'', APP = process.env.APP_ROOT, CAT = process.env.SKEL_CAT, OUTD = process.env.SKEL_SP;
const DROP = new Set(['40', '49', '51', '52', '53']);
const J = (f) => JSON.parse(fs.readFileSync(path.join(SP, f), 'utf8'));
const { rows: R0, stale } = J('cmp.json'); const lab0 = J('labcmp.json'); const EC = J('emptycomp.json'); const F = J('feat.json'); const CT = J('ctgtb4.json'); const meta = J('meta.json');
const D = JSON.parse(fs.readFileSync(path.join(CAT, 'design-tab.json'), 'utf8')); const FAM = Object.fromEntries(D.blocks.map((b) => [b.n, b.fam]));
const rows = R0.filter((o) => !DROP.has(o.block)), lab = lab0.filter((o) => !DROP.has(o.block));
/* 다리 까닭 찾기 — 묶음 다리 파일 줄에서(블럭 항목 단위 아님 · 묶음 파일 첫 맞는 줄) */
const BR = {}; const lines = (fam) => BR[fam] ??= (['bridge', 'exceptions'].flatMap((d) => { const f = path.join(APP, `js/dstd/${d}/${fam}.js`); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').map((t, i) => ({ f: `js/dstd/${d}/${fam}.js:${i + 1}`, t })) : []; }));
/* 블럭 제 항목 줄 = sel:/comp( 로 시작하는 항목 중 block:'NN' 또는 comp(…, 'NN') 든 것 · 없으면 byBlock 앞 공용 몫만 */
const ENT = {}; const entryOf = (fam, n) => ENT[fam + n] ??= (() => { const L = lines(fam).filter((l) => l.f.includes('/bridge/')); const st = L.map((l, i) => (/\b"?sel"?:\s*['"]|^\s*comp\(/.test(l.t) ? i : -1)).filter((i) => i >= 0);
  const hit = L.findIndex((l) => new RegExp(`"?block"?:\\s*['"]${n}['"]|[,(]\\s*'${n}'\\s*[,)]`).test(l.t)); const bb = L.findIndex((l) => /byBlock/.test(l.t));
  const common = L.slice(0, bb > 0 ? bb : 0).map((l) => ({ ...l, common: true })).concat(lines(fam).filter((l) => l.f.includes('/exceptions/')).map((l) => ({ ...l, common: true })));
  if (hit < 0) return common; const s0 = Math.max(...st.filter((i) => i <= hit), 0), e0 = Math.min(...st.filter((i) => i > hit), L.length); return L.slice(s0, e0).concat(common); })();
const findL = (fam, test, n) => { const E = entryOf(fam, n); return E.find((l) => !l.common && test(l.t)) || E.find((l) => l.common && test(l.t)); };
const reason = (l) => `${l.f}${l.common ? ' (묶음 공용)' : ''} «${l.t.trim().replace(/\s+/g, ' ').slice(0, 110)}»`;
const SECK = (doc) => /^section-(.+)@main$/.exec(doc)?.[1] || '';
const bridgeWhy = (o) => { const fam = FAM[o.block]; const [doc, rest] = o.target.split(/\/(.*)/s); const k = SECK(doc.replace(/#.*$/, '')); const rid = (rest || '').split(':')[0];
  if (o.kind === '절 없음' || o.kind === '절 옛 몸(표준 아님)') { const l = findL(fam, (t) => new RegExp(`\\b${k}\\b['"]?\\s*:\\s*(SKIP|\\{\\s*skip:\\s*\\['\\*'\\])`).test(t), o.block) || findL(fam, (t) => /skipBut|SKIP_SECS/.test(t) && t.includes(k), o.block); return l ? reason(l) : ''; }
  if (/skip|빠짐|숨김/.test(o.kind + o.detail) && rid)   /* 숨김(앱 노드 0) = 옛 칸 빠짐과 같은 다리 근거(blk47 42 clip-content·43 color-text 헛떨어짐) */ { const l = findL(fam, (t) => t.includes(`'${rid}`) && /skip|dim|keepOld/.test(t), o.block); if (l) return reason(l); }
  if (o.kind === '옛 몸 줄(keepOld)' && rid) { const l = findL(fam, (t) => t.includes(`'${rid}`) && /keepOld/.test(t), o.block); if (l) return reason(l); }
  return ''; };
const idsOf = (o) => { const ids = []; const [, rest] = o.target.split(/\/(.*)/s); if (rest && rest !== 'rest') ids.push(rest.split(':')[0]);
  (o.extra || []).concat(o.miss || []).forEach((x) => ids.push(x.replace(/^app:/, '')));
  const m = /문서 밖 앱 덩이 (\S+)/.exec(o.detail); if (m) ids.push(m[1]); const w = /앱 덩이 (\S+)/.exec(o.detail); if (w) ids.push(w[1]); return ids.filter((x) => x && x.length > 3); };
const ctWhy = (o) => { const ct = CT[o.block]; if (!Array.isArray(ct)) return null; const k = SECK(o.target.split(/[/#]/)[0]); for (const id of idsOf(o)) { const re = new RegExp(`(^|[^\\w-])${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\w-]|$)`); const r = ct.find((x) => re.test(x.f) && (k.startsWith('component') || !x.sec || x.sec.toLowerCase().includes(k === 'layout' ? 'size' : k) || x.sec.toLowerCase().includes(k))); if (r) return `8910 CTGTB4 ${o.block} · tab ${r.tab} · sec ${r.sec} · f «${r.f.slice(0, 80)}»`; } return ''; };
/* e5(지디·대성 261227): 다리 stateWhy 적힌 줄 = «닫힘(까닭)» 별 칸(고칠 것에서 뺌 · 숨김 아님) · statewhy.json = statewhy.mjs 가 씀 */
const SW = fs.existsSync(path.join(SP, 'statewhy.json')) ? J('statewhy.json') : {};
const stateWhy = (o) => { const W = SW[o.block]; if (!W) return ''; const [doc, rest] = o.target.split(/\/(.*)/s); const k = SECK(doc.replace(/#.*$/, '')); if (rest === 'rest') return '';
  const keys = rest ? [rest, rest.split(':')[0]] : ['*'];   /* 빈 rid(절 통째 줄 · 절 없음) = 그 절 열쇠 '*' 만(대성 blk33 70·71·74 청 · 다른 rid 열쇠로 덮지 않음) */ const secs = k.startsWith('component') ? Object.keys(W).filter((s) => !/^(layout|fill|stroke|effects|appearance|typography|position|size|export|template)$/.test(s)) : [k];
  for (const kind of ['state', 'skip', 'keepOld']) for (const s of secs) for (const key of keys) { const m = W[s]?.[kind]; if (m && m[key]) return [kind, `다리 ${kind} ${s}.${key} «${String(m[key]).slice(0, 90)}»`]; }
  /* 숨김(앱 노드 0) 줄 = 줄째 숨어 칸 열쇠가 target 에 없음 → 그 rid 의 칸 열쇠(rid:k)로도 찾음(blk47 state 202→69 헛떨어짐 · 숨김 kind 만 · 옛 줄 빠짐 판정 무변) */
  if (o.kind === '숨김(앱 노드 0)' && rest) for (const kind of ['state', 'skip', 'keepOld']) for (const s of secs) { const m = W[s]?.[kind]; const kk = m && Object.keys(m).find((x) => x.split(':')[0] === rest); if (kk) return [kind, `다리 ${kind} ${s}.${kk} «${String(m[kk]).slice(0, 90)}»`]; }
  return null; };
/* 닫힘 다섯째 종류 cond(지디 261227 · 생성기 탑-b 가 카탈로그 sections/<doc>.json 에 씀): 줄(rid)에 cond = 그 줄 · 절 머리(kind sec) 또는 문서 cond = 빈 rid·#frame·#head 줄
 * 까닭에 앱 파일:줄(«name.js:123») 없으면 닫힘 아님 → 고칠 것 + why «cond 근거 없음» · 양성 = U403_COND_DROP=<doc> 로 그 문서 cond 지움 */
const CDOC = {}; const condDoc = (doc) => CDOC[doc] ??= (() => { if ((process.env.U403_COND_DROP || '').split(',').includes(doc)) return null; const f = path.join(CAT, 'sections', doc + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; })();
const FL = /[\w.\-/]+\.(?:js|mjs|cjs|css|html):\d+/;
/* 장면 블럭 → 장면 이름(scene:<이름> 과 맞춤) · shortcut: 손 목록, 장면 블럭이 늘면 덤프 scene 에서 뽑기로 */
const SCENE = { 'x:showTableCellProperties': 'cell' };
const condWhy = (o) => { const [doc0, rest] = o.target.split(/\/(.*)/s); const doc = doc0.replace(/#.*$/, ''); const D = condDoc(doc); if (!D) return null; const rid = (rest || '').split(':')[0];
  if (doc0.endsWith('#frame')) { /* 절 틀: cond(근거 있음) 붙은 머리를 뺀 남은 머리 수 = 앱 절 수일 때만 닫힘(탑-b 261227 «남는 머리 수 = 앱 절 수») */
    const H = [...new Map((D.rows || []).filter((x) => x.kind === 'sec' && x.rid !== 'head').map((x) => [x.title, x])).values()]; const ok = H.filter((x) => x.cond && FL.test(String(x.cond))); const bad = H.filter((x) => x.cond && !FL.test(String(x.cond)));
    const m = /앱 절 (\d+)/.exec(o.detail || '');
    /* 장면 열쇠(지디 261227 (나) · 탑-b b3bbaaf 머리 줄 "scene": "scene:<이름>"): 장면 열쇠 있는 문서 = 그 장면(또는 장면 없음) 머리 중 cond 없는 수 == 앱 절 수 · 줄 장면 = SCENE[블럭] 없으면 block · 열쇠 없는 문서 = 옛 규칙 */
    const scn = (x) => (/scene:([\w-]+)/.exec(String(x.scene || '')) || [])[1]; if (H.some(scn)) { if (!m) return ['', `장면 있으나 앱 절 수 못 읽음`]; const here = SCENE[o.block] || 'block';
      const W = H.filter((x) => (!scn(x) || scn(x) === here) && !x.cond); return W.length === +m[1] && !bad.length ? ['cond', `카탈로그 scene:${here} 머리 cond 없는 ${W.length}(${W.map((x) => x.title).join('·').slice(0, 60)}) = 앱 절 ${m[1]}`] : ['', `scene:${here} 머리 cond 없는 ${W.length} ≠ 앱 절 ${m[1]}${bad.length ? ` · cond 근거 없음 ${bad.length}` : ''}`]; }
    if (!ok.length && !bad.length) return null; if (!m) return ['', `cond 있으나 앱 절 수 못 읽음`];
    const left = H.length - ok.length; return left === +m[1] && !bad.length ? ['cond', `카탈로그 cond 머리 ${ok.length}(${ok.map((x) => x.title).join('·').slice(0, 60)}) 빼면 남은 ${left} = 앱 절 ${m[1]}`] : ['', `cond 뺀 남은 머리 ${left} ≠ 앱 절 ${m[1]}${bad.length ? ` · cond 근거 없음 ${bad.length}` : ''}`]; }
  const whole = !rest || doc0.includes('#'); const r = whole ? (D.rows || []).find((x) => x.kind === 'sec' && x.cond) : (D.rows || []).find((x) => x.rid === rid && x.cond);
  const c = r?.cond || (whole ? D.cond : null); if (!c) return null; return FL.test(String(c)) ? ['cond', `카탈로그 cond ${doc}${whole ? '' : '/' + rid} «${String(c).slice(0, 90)}»`] : ['', `cond 근거 없음(앱 파일:줄 빠짐) «${String(c).slice(0, 60)}»`]; };
/* 깃발 대기(지디 261227 행 4): 카탈로그 fam next + 덤프에 다리 항목이 하나도 안 걸림(sels 0) = 표준 길 안 탐 → «깃발 꺼짐(next) 대기» 별 칸(고칠 것·닫힘 아님 · 숫자 안 숨김) · 양성 = U403_NEXT_WAIT_OFF=1 이면 옛 꼴(아님) */
const NOSEL = new Set(fs.readdirSync(path.join(SP, 'dump')).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => JSON.parse(fs.readFileSync(path.join(SP, 'dump', f), 'utf8'))).filter((d) => !(d.sels || []).length).map((d) => d.block));
const nextWait = (o) => process.env.U403_NEXT_WAIT_OFF !== '1' && FAM[o.block] === 'next' && NOSEL.has(o.block);
const verdict = (o) => { if (nextWait(o)) return ['깃발 대기(next)', '카탈로그 fam next · 다리 항목 안 걸림(sels 0) — FAMILY next 켬(현빈 GO) 뒤 다시 셈 · U403-OPEN-FOR-HYUNBIN next 줄']; if (o.kind === '숨은 절에 산 컨트롤') return ['아님(고칠 것)', '규칙이 산 컨트롤 든 절을 숨김 — 다리 state 로도 안 닫음']; if (o.kind === '빈 절 숨김(규칙)') { o.closeKind = 'rule'; return ['닫힘(까닭)', '앱 hideEmptySecs — 산 컨트롤 0 인 절은 숨김(지디 261227)']; } const sw = stateWhy(o); if (sw) { o.closeKind = sw[0]; return ['닫힘(까닭)', sw[1]]; } const cw = condWhy(o); if (cw && cw[0]) { o.closeKind = 'cond'; return ['닫힘(까닭)', cw[1]]; } if (cw) return ['아님(고칠 것)', cw[1]]; const b = bridgeWhy(o); if (b) return ['일부러 둠', b]; const c = ctWhy(o); if (c) return ['일부러 둠', c]; if (c === null && !lines(FAM[o.block]).length) return ['판 기록 없음', '']; return c === null ? ['판 기록 없음', 'CTGTB4 에 블럭 없음 · 다리 까닭 줄 못 찾음'] : ['아님(고칠 것)', '']; };
/* 권(내 짐작) — 켜기 전 꼭 = 산 앱에서 빈 칸·옛 절·덩이로 보이는 것 / 켠 뒤 = 머리 단추·비율·차례·문서 쪽 */
const KWON = { '칸 빠짐': '켜기 전 꼭', '절 옛 몸(표준 아님)': '켜기 전 꼭', '절 옛 몸(문서 짝 없음)': '켜기 전 꼭', '줄 통째 앱 덩이(비율 잃음)': '켜기 전 꼭', '절 없음': '켜기 전 꼭', '줄 빠짐': '켜기 전 꼭', '숨김(앱 노드 0)': '켜기 전 꼭', '옛 몸 줄(keepOld)': '켠 뒤 해도 됨' };
const kwon = (o, v) => (v === '일부러 둠' ? '켠 뒤 해도 됨' : KWON[o.kind] || '켠 뒤 해도 됨');
for (const o of rows) { const [v, why] = verdict(o); o.v = v; o.why = why; o.kwon = kwon(o, v); }
/* ① 고칠 자리 = 같은 종류·같은 대상(블럭 뺀 것)·같은 내용·같은 file:line → 한 곳 고치면 N 블럭 */
const HF = J('cmp.json').rows ? null : null;
const spotKey = (o) => [o.kind, o.target, o.detail.replace(/[0-9]+(?=\s*·\s*«)/, '#'), o.file || ''].join('¦');
const S = new Map(); for (const o of rows) { const k = spotKey(o); const s = S.get(k) || { kind: o.kind, target: o.target, detail: o.detail, file: o.file || '', root: o.root, effort: o.effort, blocks: [], v: {}, why: new Set(), kwon: {} }; s.blocks.push(o.block); s.v[o.v] = (s.v[o.v] || 0) + 1; if (o.why) s.why.add(o.why); s.kwon[o.kwon] = (s.kwon[o.kwon] || 0) + 1; S.set(k, s); }
const spots = [...S.values()].map((s) => ({ ...s, why: [...s.why].slice(0, 2), shared: s.blocks.length > 1, verdict: Object.keys(s.v).length === 1 ? Object.keys(s.v)[0] : `섞임(${Object.entries(s.v).map(([a, b]) => `${a} ${b}`).join(' · ')})`, kwon: Object.entries(s.kwon).sort((a, b) => b[1] - a[1])[0][0] }));
/* 큰 다섯 공용 자리 = 종류·절 단위 묶음(내용이 블럭마다 조금 달라도 고칠 곳 하나) */
const BIG = [['칸 더함(rest)', 'section-layout@main', 'Layout rest — 문서 밖 앱 Layout 덩이(ui-layout·ui-lay-slot·Dimensions)'], ['칸 더함(rest)', 'section-fill@main', 'Fill rest — 문서 밖 앱 Fill 덩이(ui-fill·Checker)'], ['머리 끝 빠짐/더함', 'section-appearance@main', 'Appearance 머리 눈 단추(앱만)'], ['머리 끝 빠짐/더함', 'section-position@main', 'Position 머리 align-target(앱은 Alignment 줄 안)'], ['칸 빠짐', 'section-fill@main', 'Fill color-text·color-bg 빈 칸']];
const big = BIG.map(([kind, doc, name]) => { const L = rows.filter((o) => o.kind === kind && o.target.startsWith(doc)); const v = {}; L.forEach((o) => (v[o.v] = (v[o.v] || 0) + 1)); return { name, kind, doc, n: L.length, blocks: [...new Set(L.map((o) => o.block))].length, file: (kind === '칸 빠짐' && doc === 'section-fill@main' ? 'js/dstd/bridge/text.js:30 txtSec fill = color·cvar 만 다리(color-text·color-bg 칸 다리 0 → 빈 칸 · 다른 묶음도 같은 꼴)' : '') || [...new Set(L.map((o) => o.file).filter(Boolean))].slice(0, 2).join(' · ') || ({ 'section-appearance@main': 'js/props/_appearance-section.js:31', 'section-position@main': 'js/props/_position-section.js:37 · 머리 = js/props/_panel-frame.js:72' })[doc] || 'js/dstd/apply.js:142 rest 몫(다리 안 걸린 덩이 · .prop-std-rest)', v, why: [...new Set(L.filter((o) => o.v === '일부러 둠').map((o) => o.why).filter(Boolean))].slice(0, 2) }; });
/* 단추 글 라벨 — 산 앱 줄 안 단추 글(아이콘 단추·한 글자 뺌) · 기계 = id 를 풀어쓴 글 · 잘림 */
const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, '');
/* 닫힘 넷째 종류 word(지디 261227 (가) · t3824): 사람이 고른 낱말 = 판 줄 근거 · 기계 셈에서 빼고 btnWord 별 수 · 양성 = U403_WORD_DROP 로 한 낱말 빼면 기계로 */
const WORD = { '32|grb-add-item|+ Add item': '지디 261227 t3802/t3805 · Add segment 짝', '32|grb-type-line|Line': '지디 261227 t3802/t3805 · 사전 같음', '32|grb-type-radial|Radial': '지디 261227 t3802/t3805 · 사전 같음', '10|itb-lead-icon|Icon': '지디 261227 B34 판 B7 · 사람 동사·낱말', '28|ss-to-stack-btn|Stack': '지디 261227 B34 판 B7 · 사람 동사·낱말', '39|bzf-reroll|🎲 Reroll': '지디 261227 B34 판 B7 · 사람 동사·낱말', '48|ss-to-stack-btn|Stack': '지디 261227 B34 판 B7 · 사람 동사·낱말', '73|stk-count-renumber|Renumber': '지디 261227 B34 판 B7 · 사람 동사·낱말', '83|ss-gcell-merge-right|Merge right': '지디 261227 B34 판 B7 · 사람 동사·낱말', '83|ss-gcell-merge-down|Merge down': '지디 261227 B34 판 B7 · 사람 동사·낱말', '83|ss-gcell-unmerge|Unmerge': '지디 261227 B34 판 B7 · 사람 동사·낱말', 'ngc|ss-gcell-merge-right|Merge right': '지디 261227 B34 판 B7 · 사람 동사·낱말', 'ngc|ss-gcell-merge-down|Merge down': '지디 261227 B34 판 B7 · 사람 동사·낱말', 'ngc|ss-gcell-unmerge|Unmerge': '지디 261227 B34 판 B7 · 사람 동사·낱말' };
for (const k of (process.env.U403_WORD_DROP || '').split(',').filter(Boolean)) delete WORD[k];
const btn = []; for (const [blk, A] of Object.entries(F.app)) { if (DROP.has(blk)) continue; for (const s of A.secs) if (s.doc) for (const r of s.rows) if (r.vis) for (const b of r.btns || []) { if (b.tag !== 'BUTTON') continue;
  const t = norm(b.text), ids = [b.id, r.rid].map(norm); const mach = t.length >= 4 && !/[가-힣]/.test(b.text) && ids.some((i) => i && i.includes(t) && t.length / i.length >= 0.35);
  const word = mach ? WORD[`${blk}|${b.id}|${b.text}`] || '' : '';
  if (mach || b.trunc) btn.push({ block: blk, fam: FAM[blk], doc: s.doc, rid: r.rid, id: b.id, text: b.text, machine: mach && !word, word, trunc: b.trunc, sw: b.sw, cw: b.cw }); } }
/* 쓰기 */
const by = (L, f) => L.reduce((m, o) => ((m[o[f]] = (m[o[f]] || 0) + 1), m), {}); const fmt = (m) => Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ');
const esc = (x) => String(x ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const fix = spots.filter((s) => s.verdict !== '일부러 둠' && s.verdict !== '닫힘(까닭)' && s.verdict !== '깃발 대기(next)');
/* 라벨 word(지디 261227 t3845 · CTGTB4 secFull 사람 말): sub 머리 라벨 = 기계 셈에서 빼고 labWord 별 수 · 양성 = U403_LABWORD_DROP=1 */
const LABWORD = new Set(process.env.U403_LABWORD_DROP === '1' ? [] : ['29', '37', '55'].flatMap((b) => ['sub-content-nested-lines|Nested Lines', 'sub-content-selected-line|Selected Line', 'sub-outer-stroke|Outer stroke', 'sub-cell-lines|Cell lines', 'sub-content-pill|Pill'].map((k) => `${b}|${k}`)));
for (const x of lab) if (x.machine && LABWORD.has(`${x.block}|${x.rid}|${x.text}`)) { x.machine = false; x.word = '지디 261227 t3845 · CTGTB4 secFull'; }
/* 잘림 셈 밖 «내용 글»(지디 261227 blk42 판 ③): 43 열 이름 = 사용자 데이터 + 대표 별 · 글이 바뀌면 열쇠가 안 맞아 다시 셈 · 양성 = U403_CONTENT_DROP=1 */
const CONTENT = new Set(process.env.U403_CONTENT_DROP === '1' ? [] : ['43|cmp-c0|Column 2 ★', '43|prop-cell-card|Column 2 ★']);
for (const x of lab) if (x.kind === 'ⓑ 잘림' && CONTENT.has(`${x.block}|${x.rid}|${x.text}`)) { x.kind = 'ⓒ 내용 글(잘림 셈 밖)'; x.contentWhy = '지디 261227 blk42 ③ · 사용자 데이터+별'; }
const Lm = lab.filter((x) => x.machine && x.kind !== 'ⓑ 잘림');
const L = [];
L.push('# CT-SKEL-NARROW-261226 — 좁힌 표(지디 GO) · 옛 표 CT-SKEL-AUDIT-261226 그대로', '');
L.push(`- 바탕 = CT-SKEL-AUDIT-261226 와 같은 대조(앱 ${meta.appSha} · 6ffa1c85c 포함 · 깃발 다 켬 · 카탈로그 ${meta.catSha}) · 새 덤프 ${meta.dumped}/83(73 다시 뜸 — 진짜 누름이 안 찍혀 앱 제 함수 _cntStamp(count-sticker-tool.js:481) 로 같은 점 찍음 · 사본 도구만) · 단추 글 라벨 산 앱에서 잼`);
L.push(`- 걷은 블럭: 40·49·51·52·53(지디) · 판정 열: «일부러 둠» = 다리(js/dstd/bridge·exceptions) skip/dim/keepOld 줄 또는 8910 CTGTB4 그 블럭 줄(f 에 칸 id) 근거 / «아님(고칠 것)» = 판 기록 있는데 이 자리 근거 없음 / «판 기록 없음» = CTGTB4 블럭 없음·다리 까닭 못 찾음 · 다리 근거는 묶음 파일 첫 맞는 줄(블럭 항목까지 좁히지 않음)`);
L.push(`- ● 열 = 지디 판(빈칸) · 권 열 = 내 짐작(켜기 전 꼭: 산 앱에서 빈 칸·옛 절·덩이로 보이는 것 / 켠 뒤 해도 됨: 머리 단추·비율·차례·rest·일부러 둠)`, '');
L.push('## 앞머리 요약', '');
L.push(`- 불일치 ${rows.length}건(걷은 뒤) → **고칠 자리 ${spots.length}** = 공용(한 곳 고치면 2+ 블럭) ${spots.filter((s) => s.shared).length} · 블럭 하나 ${spots.filter((s) => !s.shared).length}`);
L.push(`- 판정(건): ${fmt(by(rows, 'v'))} · 판정(자리): 일부러 둠 ${spots.filter((s) => s.verdict === '일부러 둠').length} · 아님(고칠 것) ${spots.filter((s) => s.verdict === '아님(고칠 것)').length} · 판 기록 없음 ${spots.filter((s) => s.verdict === '판 기록 없음').length} · 섞임 ${spots.filter((s) => s.verdict.startsWith('섞임')).length}`);
L.push(`- 고칠 자리(일부러 둠 뺌) ${fix.length} = 공용 ${fix.filter((s) => s.shared).length} · 블럭 하나 ${fix.filter((s) => !s.shared).length} · 권: ${fmt(by(fix, 'kwon'))}`);
L.push(`- 라벨: 기계 ${Lm.length}(사람 라벨 있는데 안 씀 ${Lm.filter((x) => x.kind.includes('있는데')).length} · 없음 ${Lm.filter((x) => x.kind.includes('없음')).length}) · 잘림 ${lab.filter((x) => x.kind === 'ⓑ 잘림').length} · 단추 글 기계 ${btn.filter((x) => x.machine).length} · 단추 글 잘림 ${btn.filter((x) => x.trunc).length}`);
L.push(`- 빈 Component 탭(같은 수 블럭 뺌): ${EC.out.filter((x) => !DROP.has(x.block) && !x.verdict.includes('같은 수')).map((x) => `${x.block} ${x.verdict}`).join(' · ')}`, '');
L.push('## ① 공용 자리 — 큰 다섯(한 곳 고치면 N 블럭)', '', '| 자리 | 건 | 블럭 | 파일:줄 | 판정(건) | 근거 | ● | 권 |', '|---|---|---|---|---|---|---|---|');
big.forEach((b) => L.push(`| ${esc(b.name)} | ${b.n} | ${b.blocks} | ${esc(b.file)} | ${esc(fmt(b.v))} | ${esc(b.why.join(' · '))} |  | ${b.kind === '칸 빠짐' ? '켜기 전 꼭' : '켠 뒤 해도 됨'} |`));
L.push('', '## ① 공용 자리 — 전부(2+ 블럭 · 블럭 수 차례)', '', '| 종류 | 대상 | 내용 | 파일:줄 | 블럭 | 판정 | 근거 | ● | 권 |', '|---|---|---|---|---|---|---|---|---|');
spots.filter((s) => s.shared).sort((a, b) => b.blocks.length - a.blocks.length).forEach((s) => L.push(`| ${s.kind} | ${esc(s.target)} | ${esc(s.detail.slice(0, 140))} | ${esc(s.file)} | ${s.blocks.length}: ${s.blocks.join(' ')} | ${s.verdict} | ${esc(s.why.join(' · ').slice(0, 220))} |  | ${s.kwon} |`));
L.push('', '## 블럭 하나 자리', '', '| 블럭 | 종류 | 대상 | 내용 | 파일:줄 | 판정 | 근거 | ● | 권 |', '|---|---|---|---|---|---|---|---|---|');
spots.filter((s) => !s.shared).sort((a, b) => a.blocks[0].localeCompare(b.blocks[0])).forEach((s) => L.push(`| ${s.blocks[0]} | ${s.kind} | ${esc(s.target)} | ${esc(s.detail.slice(0, 140))} | ${esc(s.file)} | ${s.verdict} | ${esc(s.why.join(' · ').slice(0, 220))} |  | ${s.kwon} |`));
L.push('', '## 라벨 글 — ⓐ 기계 · ⓑ 잘림', '', '| 블럭 | 묶음 | 문서/rid | 지금 글 | 종류 | 있는 사람 라벨(출처) | ● | 권 |', '|---|---|---|---|---|---|---|---|');
lab.sort((a, b) => a.kind.localeCompare(b.kind) || a.block.localeCompare(b.block)).forEach((x) => L.push(`| ${x.block} | ${x.fam} | ${esc(x.doc.replace(/^section-|@main$/g, ''))}/${esc(x.rid)} | ${esc(x.text)} | ${x.kind} | ${esc(x.human.join(' · '))} |  | 켠 뒤 해도 됨 |`));
L.push('', '## 라벨 글 — 단추 글(기계 · 잘림)', '', '| 블럭 | 묶음 | 문서/rid | 단추 id | 지금 글 | 기계 | 잘림 | ● | 권 |', '|---|---|---|---|---|---|---|---|---|');
btn.forEach((x) => L.push(`| ${x.block} | ${x.fam} | ${esc(x.doc.replace(/^section-|@main$/g, ''))}/${esc(x.rid)} | ${esc(x.id)} | ${esc(x.text)} | ${x.machine ? 'ⓐ' : ''} | ${x.trunc ? `ⓑ ${x.sw}>${x.cw}` : ''} |  | 켠 뒤 해도 됨 |`));
L.push('', '## 빈 Component 탭', '', '| 블럭 | 앱 Component 절 | 값 칸 | 8910 Component 줄 | 판정 | ● | 권 |', '|---|---|---|---|---|---|---|');
EC.out.filter((x) => !DROP.has(x.block)).forEach((x) => L.push(`| ${x.block} | ${esc(x.appSecs)} | ${x.valueCtl} | ${x.ctgtb4Comp ?? '기록 없음'}${x.ctgtb4None ? ' («Component 칸 없음» 줄)' : ''} | ${x.verdict} |  | ${x.verdict.includes('빠짐') ? '켜기 전 꼭' : x.verdict.includes('꺼야') || x.block === '66' ? '켜기 전 꼭(탭 끄기)' : '켠 뒤 해도 됨'} |`));
fs.writeFileSync(path.join(OUTD, 'CT-SKEL-NARROW-261226.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(OUTD, 'CT-SKEL-NARROW-261226.json'), JSON.stringify({ meta: { ...meta, appSha: '(낡은 고정 meta — dumpSha 를 보라)', dropped: [...DROP] }, summary: { rows: rows.length, spots: spots.length, shared: spots.filter((s) => s.shared).length, single: spots.filter((s) => !s.shared).length, verdictRows: by(rows, 'v'), closedRows: by(rows.filter((o) => o.closeKind), 'closeKind'), closedSpots: by(spots.filter((x) => x.verdict === '닫힘(까닭)').map((x) => ({ k: rows.find((o) => o.closeKind && o.kind === x.kind && o.target === x.target)?.closeKind || '?' })), 'k'), dumpSha: fs.existsSync(path.join(SP, 'dumpsha.json')) ? J('dumpsha.json') : '?', fix: fix.length, labels: { machine: Lm.length, truncContent: lab.filter((x) => x.contentWhy).length, labWord: lab.filter((x) => x.word).length, trunc: lab.filter((x) => x.kind === 'ⓑ 잘림').length, btnMachine: btn.filter((x) => x.machine).length, btnWord: btn.filter((x) => x.word).length, btnTrunc: btn.filter((x) => x.trunc).length } }, big, spots, rows, labels: lab, buttons: btn, emptyComp: EC }, null, 1) + '\n');
console.log(L.slice(5, 14).join('\n'));
