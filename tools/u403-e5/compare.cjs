/* feat.json → 대조 목록 cmp.json · 새 덤프(앱 head)와 옛 덤프(60b03c5eb) 둘 다 같은 잣대로 · node compare.cjs */
const fs = require('fs'), path = require('path');
const SP = process.env.SKEL_SP+'', CAT = process.env.SKEL_CAT, APP = process.env.APP_ROOT;
const F = JSON.parse(fs.readFileSync(path.join(SP, 'feat.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(CAT, 'design-tab.json'), 'utf8'));
const DOC = Object.fromEntries(F.ids.map((id) => [id, JSON.parse(fs.readFileSync(path.join(CAT, 'sections', id + '.json'), 'utf8'))]));
const BLK_ALIAS = { 82: 'ng', 83: 'ngc', 'x:showTableCellProperties': '30' };   /* e5 블럭 → 다리 block(문서 only/not/endNot 열쇠) */
const DOC_ALIAS = Object.fromEntries(['15', '16', '17', '18'].map((n) => [`section-component-${n}@main`, 'section-component-14@main']));
const CS = Object.fromEntries(F.cat.secs.map((s) => [s.id, s]));
const endsOf = (doc, blk) => { const h = DOC[doc].rows.find((r) => r.kind === 'sec'); return (h?.ends || []).filter(Boolean).filter((e) => blk == null || ((!h.endOnly?.[e] || h.endOnly[e].includes(blk)) && !(h.endNot && !Array.isArray(h.endNot) && (h.endNot[e] || []).includes(blk)))); };   /* 머리 endNot 객체(카탈로그 fd0b2c6) = 그 블럭 그 끝 칸 기대 0 */   /* endOnly(카탈로그 asm.js endsFor · 9d0e0ca): 그 끝 칸 = 적힌 블럭에서만 */
const endSig = {};
for (const s of F.cat.secs) endsOf(s.id).forEach((e, i) => { const g = s.ends[i]; if (g && g.d && !endSig[g.d]) endSig[g.d] = e; });
const HEUR = [[(b) => /ui-fold/.test(b.cls), 'end-slot-fold'], [(b) => b.id.endsWith('lorem-toggle'), 'end-slot-lorem'], [(b) => b.id.endsWith('code-fold-toggle'), 'end-slot-style-code'], [(b) => /ui-lay-slide/.test(b.cls), 'end-slot-slide'],
  [(b) => b.aria === 'Dark overlay', 'end-slot-overlay'], [(b) => b.aria === 'Darken checker' || b.title === 'Darken checker' || /checker-tone-on$/.test(b.id), 'end-slot-checker'],   /* e4b: 앱 톤 단추 = 카탈로그 end-slot-checker 같은 부품(_fill-section.js checkerToneEndSlotHTML · 대성 가름 ⓐ14) */ [(b) => b.title === 'Reroll' || b.aria === 'Reroll', 'end-slot-dice'], [(b) => b.aria === 'More', 'head-menu'], [(b) => /reset/i.test(b.id) || b.title === '기본값으로', 'end-slot-reset'], [(b) => b.aria === 'Individual padding', 'end-slot-indiv-pad']];
const classify = (b) => endSig[b.d] || (HEUR.find(([f]) => f(b)) || [])[1] || `app:${b.id || b.aria || b.title || b.text || b.cls}`;
/* 다리 file:line = 블럭 묶음 다리 파일에서 '<rid' 첫 줄(낱말 있는 줄 먼저) */
const BR = {}; const brLines = (fam) => BR[fam] ??= (fs.existsSync(path.join(APP, `js/dstd/bridge/${fam}.js`)) ? fs.readFileSync(path.join(APP, `js/dstd/bridge/${fam}.js`), 'utf8').split('\n') : []);
const where = (fam, rid, word) => { const L = brLines(fam); let i = L.findIndex((l) => l.includes(`'${rid}`) && (!word || l.includes(word))); if (i < 0 && word) i = L.findIndex((l) => l.includes(`'${rid}`)); return i < 0 ? '' : `js/dstd/bridge/${fam}.js:${i + 1}`; };
const SECKEY = (doc) => /^section-(.+)@main$/.exec(doc)?.[1];
const appSecName = { layout: 'size' };
const tplN = (g) => g.filter((x) => x.ks.length || /toplab/.test(x.cls)).map((x) => (/toplab/.test(x.cls) ? 'lab' : `${x.col}|${x.tpl}`)).join(' ; ');
const cmp = (AP) => { const out = []; const add = (o) => out.push(o);
  for (const blk of D.blocks) {
    const A = AP[blk.n], fam = blk.fam; if (!A) { add({ block: blk.n, target: '(블럭)', kind: '덤프 없음', detail: '앱 덤프 실패' }); continue; }
    /* e3 · 지디 261227 Q3 (a): 15~18 = 14 와 한 패널 한 문서 → component-14 문서로 셈(그 블럭 문서 component-15~18 은 안 셈 · 숫자는 rest 아님 = 14 문서 줄로 다 잼) */
    const exp = blk.secs.filter((s) => s.main).map((s) => DOC_ALIAS[`section-${s.k}@main`] || `section-${s.k}@main`); const used = new Set();
    for (const doc of exp) {
      const k = SECKEY(doc); if (!DOC[doc]) { add({ block: blk.n, target: doc, kind: '카탈로그 문서 없음', detail: 'design-tab main 인데 sections/ 에 없음' }); continue; }
      const hidS = A.secs.filter((s) => s.doc === doc && s.ruleHid); hidS.forEach((x) => used.add(x));   /* 규칙 숨김 절(hideEmptySecs · data-std-hid · 탑 261227): 보이는 절 잣대(머리·틀·줄)로 안 잼 */
      const as = A.secs.filter((s) => s.doc === doc && !s.ruleHid);
      if (!as.length && hidS.length) { const live = hidS.reduce((n, x) => n + (x.hidLive || 0), 0); add({ block: blk.n, target: doc, kind: live ? '숨은 절에 산 컨트롤' : '빈 절 숨김(규칙)', detail: live ? `규칙으로 숨은 절 안 산 컨트롤 ${live}` : `앱 hideEmptySecs 로 숨음 · 산 컨트롤 0(접기·Slide mode 뺌)` }); continue; }   /* 한 문서가 앱 절 여럿으로 갈림(Layout size·padding · Component content·special) = 한 몸으로 */
      const a = as.length ? { ...as[0], rows: as.flatMap((x) => x.rows), rest: as.flatMap((x) => x.rest), parts: as.map((x) => x.sec) } : null;
      as.forEach((x) => used.add(x));
      if (!a) { const old = A.secs.find((s) => !s.doc && !used.has(s) && (s.sec === (appSecName[k] || k) || (k.startsWith('component') && s.tab === 'component' && s.sec !== 'kind')));
        if (old) used.add(old);
        add({ block: blk.n, target: doc, kind: old ? '절 옛 몸(표준 아님)' : '절 없음', detail: old ? `앱 data-sec=${old.sec} · 표준 줄 0 · 칸 ${old.ctl} · 라벨 ${old.oldLabels.slice(0, 6).join('/')}` : '앱 패널에 이 절 안 보임', file: where(fam, k, 'skip') }); continue; }
      const SEC = new Set(DOC[doc].rows.filter((r) => r.kind === 'sec' && r.rid !== 'head').map((r) => r.rid));
      /* sub 머리 줄(탑-b 770724d) = 앱도 그 rid 로 그림 → 빼지 않음(빼면 앱 쪽 «줄 더함» 27 · blk37 판 261227 · 안 빼면 그 줄 0 = 맞음) */
      const ONLY = Object.fromEntries(DOC[doc].rows.filter((r) => Array.isArray(r.only)).map((r) => [r.rid, r.only]));   /* only 규약(카탈로그 asm.js 머리 · a43662b): only 줄 = 그 블럭에서만 기대 · 남 블럭에 있으면 줄 더함 */
      const ENDNOT = Object.fromEntries(DOC[doc].rows.filter((r) => Array.isArray(r.endNot)).map((r) => [r.rid, r.endNot]));   /* endNot(카탈로그 1ddd386): 그 블럭에선 줄 끝 칸 기대 0 */
      const RIDS = new Set(DOC[doc].rows.map((r) => r.rid).filter(Boolean));   /* 문서 줄 rid(gap-1 등)는 그대로 — -N 꼬리 걷기는 덤프 겹 줄(문서에 없는 rid)만 · 앱 asm/apply 꼴(지디 261227 자 엇갈림 판) */
      const baseRid = (rid) => (RIDS.has(rid) ? rid : String(rid).replace(/-\d+$/, ''));
      /* 블럭 별칭(대성 261227 · frame.js:280-284 다리 block 'ng'/'ngc' · 표칸 = 30 장면): 문서 only/not/endNot 의 ng·ngc·30 이 e5 블럭 82·83·표칸에도 먹음 · 양성 = U403_BLK_ALIAS_OFF=1 */
      const inB = (L) => L.includes(blk.n) || (process.env.U403_BLK_ALIAS_OFF !== '1' && !!BLK_ALIAS[blk.n] && L.includes(BLK_ALIAS[blk.n]));
      /* 직접 적힘이 별칭보다 이김(지디 261227 표칸 text-style): 그 줄 only·not·endNot·has 어디든 이 블럭 id 가 그대로 적혀 있으면 그 줄은 별칭 안 씀 · has = «이 블럭 있음» 표시만(판정엔 안 씀) · 줄별 예외 목록 0 */
      /* 표칸 not = 직접 적힌 id 만(지디 261227 · 30 표 not 이 칸 패널에 안 먹음 · 82←ng·83←ngc 는 not 까지 별칭 그대로) · 양성 = U403_TBLC_NOT_ALIAS=1 이면 옛 꼴 */
      const NOT_DIRECT = new Set(process.env.U403_TBLC_NOT_ALIAS === '1' ? [] : ['x:showTableCellProperties']);
      const HAS = Object.fromEntries(DOC[doc].rows.filter((r) => Array.isArray(r.has)).map((r) => [r.rid, r.has]));
      const direct = (rid) => { const k = baseRid(rid); return [ONLY, NOT, ENDNOT, HAS].some((M) => (M[rid] ?? M[k] ?? []).includes(blk.n)); };
      const inR = (rid, L) => (direct(rid) ? L.includes(blk.n) : inB(L));
      const notEnd = (rid) => inR(rid, ENDNOT[rid] ?? ENDNOT[baseRid(rid)] ?? []);
      const NOT = Object.fromEntries(DOC[doc].rows.filter((r) => Array.isArray(r.not)).map((r) => [r.rid, r.not]));   /* not(카탈로그 · 지디 261227): 그 블럭에선 그 줄 기대 0 · 앱이 그리면 줄 더함 */
      const onlyOk = (rid) => { const k = baseRid(rid); const o = ONLY[rid] ?? ONLY[k]; const nt = NOT[rid] ?? NOT[k]; return (!o || inR(rid, o)) && !(nt && (NOT_DIRECT.has(blk.n) ? nt.includes(blk.n) : inR(rid, nt))); };
      const C = { ...CS[doc], rows: CS[doc].rows.filter((r) => !SEC.has(r.rid) && onlyOk(r.rid)) }, arV = a.rows.filter((r) => r.vis).map((r) => r.rid), cr = C.rows.map((r) => r.rid);
      const heads = [...new Set(DOC[doc].rows.filter((r) => r.kind === 'sec').map((r) => r.title))];
      if (SEC.size && heads.length !== a.parts.length + new Set(hidS.map((x) => x.sec)).size) add({ block: blk.n, target: `${doc}#frame`, kind: '절 틀(안 머리 수)', detail: `카탈로그 머리 ${heads.length}(${heads.slice(0, 5).join(' / ')}${heads.length > 5 ? ' …' : ''}) · 앱 절 ${a.parts.length}(${a.parts.join(' / ')})` });
      const ce = endsOf(doc, blk.n), ae = a.ends.map(classify);
      if (ce.join() !== ae.join()) { const same = ce.length === ae.length && ce.every((x) => ae.includes(x));
        add({ block: blk.n, target: `${doc}#head`, kind: same ? '머리 끝 차례' : '머리 끝 빠짐/더함', detail: `카탈로그 [${ce.join(' · ')}] · 앱 [${ae.join(' · ')}]`, miss: ce.filter((x) => !ae.includes(x)), extra: ae.filter((x) => !ce.includes(x)) }); }
      if (a.form && a.form !== 'asis') add({ block: blk.n, target: doc, kind: '라벨 꼴', detail: `앱 data-std-form=${a.form}(문서 asis)` });
      for (const r of C.rows) if (!arV.includes(r.rid)) { const ar = a.rows.find((x) => x.rid === r.rid);
        /* 숨김(앱 노드 0)(지디 261227 t3874 ②): apply 가 «칸 전부 std-empty» 줄을 숨겨도 셈에서 안 사라짐 · 별 kind · 닫힘(state 등)은 narrow 가 그대로 · 양성 = U403_HIDE_AS_MISS=1 이면 옛 «줄 빠짐» */
        const hid0 = ar && ar.slots && ar.slots.length && ar.slots.every((s) => s.empty) && process.env.U403_HIDE_AS_MISS !== '1';
        if (hid0) { add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '숨김(앱 노드 0)', detail: `줄 숨김 · 칸 ${ar.slots.length} 전부 std-empty(앱 노드 0)`, file: where(fam, r.rid) }); continue; }
        add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '줄 빠짐', detail: ar ? `줄은 있으나 안 보임(CSS·hidden)` : `다리 skip 으로 지움${r.mod ? ' (모듈 ' + r.mod + ')' : ''}`, file: where(fam, r.rid, 'skip') }); }
      for (const r of a.rows) if (r.vis && !cr.includes(r.rid)) add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '줄 더함', detail: `앱 줄 ${r.rid} · 문서에 없음`, file: where(fam, r.rid) });
      const c1 = cr.filter((x) => arV.includes(x)), a1 = arV.filter((x) => cr.includes(x));
      if (c1.join() !== a1.join()) add({ block: blk.n, target: doc, kind: '줄 차례', detail: `카탈로그 ${c1.join('>')} · 앱 ${a1.join('>')}` });
      for (const r of a.rows.filter((x) => x.vis)) { const c = C.rows.find((x) => x.rid === r.rid); if (!c) continue;
        if (r.keepOld) { add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '옛 몸 줄(keepOld)', detail: `줄 자리에 옛 덩이 ${r.wholeFirst}`, file: where(fam, r.rid, 'keepOld') }); continue; }
        if (r.whole) { if (!c.mod && !r.mod && c.slots.length) add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '줄 통째 앱 덩이(비율 잃음)', detail: `카탈로그 칸 ${c.slots.map((s) => s.k).join(',')} [${tplN(c.grids)}] → 앱 덩이 ${r.wholeFirst}`, file: where(fam, r.rid) });
          else if (r.empty && !r.dim) add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '칸 빠짐', detail: '모듈 줄 덩이 0(stdEmpty)', file: where(fam, r.rid) }); continue; }
        if (tplN(c.grids) !== tplN(r.grids)) add({ block: blk.n, target: `${doc}/${r.rid}`, kind: '비율', detail: `카탈로그 [${tplN(c.grids)}] · 앱 [${tplN(r.grids)}]` });
        if (notEnd(r.rid)) { const e = r.slots.find((x) => x.k === 'end'); if (e && e.vis && e.ctl && !e.empty) add({ block: blk.n, target: `${doc}/${r.rid}:end`, kind: '칸 더함(endNot)', detail: '문서 endNot 인데 앱 끝 칸 산 채 그림', file: where(fam, `${r.rid}:end`) }); }
        else if (c.slots.some((x) => x.k === 'end' && x.kids) && !r.slots.some((x) => x.k === 'end')) add({ block: blk.n, target: `${doc}/${r.rid}:end`, kind: '칸 빠짐', detail: '문서 끝 칸 · 앱 줄에 끝 칸 자리 없음', file: where(fam, `${r.rid}:end`) || where(fam, r.rid) });
        for (const s of r.slots) { const cs = c.slots.find((x) => x.k === s.k); if (!cs || !cs.kids || s.dim || (s.k === 'end' && notEnd(r.rid))) continue;
          if (!s.vis || !s.kids || (!s.ctl && cs.ctl)) add({ block: blk.n, target: `${doc}/${r.rid}:${s.k}`, kind: '칸 빠짐', detail: s.empty ? '다리 칸 못 찾음(stdEmpty · 흐림 아님)' : !s.kids ? '다리 skip 으로 칸 비움' : !s.vis ? '칸 안 보임' : '칸에 조작 0', file: where(fam, `${r.rid}:${s.k}`) || where(fam, r.rid) }); } }
      for (const x of a.rest.filter((x) => x.ctl)) add({ block: blk.n, target: `${doc}/rest`, kind: '칸 더함(rest)', detail: `문서 밖 앱 덩이 ${x.id || x.cls} · 칸 ${x.ctl} · «${x.txt}»` });
    }
    for (const a of A.secs) { if (used.has(a)) continue;
      if (a.ruleHid) { if (a.hidLive) add({ block: blk.n, target: a.doc || `app:${a.tab}/${a.sec}`, kind: '숨은 절에 산 컨트롤', detail: `규칙으로 숨은 절(문서 밖) 안 산 컨트롤 ${a.hidLive}` }); continue; }
      if (a.doc && out.some((o) => o.block === blk.n && o.target === a.doc && o.kind === '절 더함')) continue;
      if (a.doc) add({ block: blk.n, target: a.doc, kind: '절 더함', detail: `앱 표준 절 · design-tab main 아님 (${a.tab})` });
      else if (a.sec !== 'kind' || a.ctl) add({ block: blk.n, target: `app:${a.tab}/${a.sec}`, kind: '절 옛 몸(문서 짝 없음)', detail: `표준 줄 0 · 칸 ${a.ctl} · 라벨 ${a.oldLabels.slice(0, 6).join('/')}` }); }
  }
  return out; };
const key = (o) => `${o.block}|${o.target}|${o.kind}`;
const now = cmp(F.app), was = cmp(F.old), nowK = new Set(now.map(key));
const ROOT = (o) => { switch (o.kind) {
  case '머리 끝 차례': return ['다', '작음'];
  case '머리 끝 빠짐/더함': return [o.extra?.length && !o.miss?.length ? '다' : '나', '작음'];
  case '라벨 꼴': return ['나', '작음'];
  case '줄 빠짐': case '칸 빠짐': case '숨김(앱 노드 0)': return ['나', '작음'];
  case '줄 더함': case '칸 더함(rest)': case '절 더함': return ['다', '반나절'];
  case '비율': case '줄 차례': case '절 틀(안 머리 수)': return ['다', '작음'];
  case '줄 통째 앱 덩이(비율 잃음)': case '옛 몸 줄(keepOld)': return ['나', '반나절'];
  case '절 옛 몸(표준 아님)': case '절 옛 몸(문서 짝 없음)': return ['나', '하루+'];
  case '절 없음': return ['나', '반나절'];
  default: return ['나', '작음']; } };
const rows = now.map((o) => { const [root, effort] = ROOT(o); return { ...o, root, effort }; });
const stale = was.filter((o) => !nowK.has(key(o))).map((o) => ({ ...o, root: '가', effort: '작음', detail: `옛 덤프(60b03c5eb)에만 · ${o.detail}` }));
fs.writeFileSync(path.join(SP, 'cmp.json'), JSON.stringify({ rows, stale }, null, 1));
const by = (L, f) => L.reduce((m, o) => ((m[o[f]] = (m[o[f]] || 0) + 1), m), {});
console.log('now', rows.length, by(rows, 'kind'), by(rows, 'root'), '\nstale(가)', stale.length, by(stale, 'kind'), '\nold total', was.length);
