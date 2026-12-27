/* 빈 Component 탭: 새 덤프에서 Component 탭 켜짐(component 절 ≥1) 인데 값 칸(보이는 input·select·textarea + 줄·rest 안 단추) ≤2 인 블럭 · 8910 CTGTB4 Component 줄 수 맞댐 · 59~66 kind 절 조작 id 비교 */
const fs = require('fs'), path = require('path');
const SP = process.env.SKEL_SP+'';
const CT = JSON.parse(fs.readFileSync(path.join(SP, 'ctgtb4.json'), 'utf8'));
/* e4(지디 261227): 빈 탭 판정 기준 = 카탈로그 component 문서(feat.json cat.secs) · CTGTB4 표는 «표 대비» 칸 따로 — e3 은 CTGTB4 만 봐 54·69·69m·66 을 «8910 없음/기록 없음» 으로 거짓 적음 */
const DOC_ALIAS = Object.fromEntries(['15', '16', '17', '18'].map((n) => [`section-component-${n}@main`, 'section-component-14@main']));
const DOCS = Object.fromEntries((JSON.parse(fs.readFileSync(path.join(SP, 'feat.json'), 'utf8')).cat.secs || []).map((d) => [d.id, d]));
const docOf = (b) => { const id = `section-component-${b}@main`; const k = DOC_ALIAS[id] || id; return DOCS[k] ? { id: k, rows: DOCS[k].rows.filter((r) => r.wholeFirst !== 'sech' && !/^sec-d-/.test(r.rid || '')).length } : null; };   /* 문서 머리 줄(sech · sec-d-*) 빼고 셈 — 앱 std 줄도 머리 안 셈 */
const out = [], all = {};
const ctlIds = (html) => [...html.replace(/<div class="prop-sec-head[\s\S]*?<\/div>\s*<div class="prop-sec-body/, '').matchAll(/<(input|select|textarea|button)\b([^>]*)>/g)].filter((m) => !/type="hidden"|display:\s*none|data-part="end-slot"|ui-fold/.test(m[2])).map((m) => (/\bid="([^"]+)"/.exec(m[2]) || [])[1] || `${m[1]}(${(/aria-label="([^"]+)"/.exec(m[2]) || /title="([^"]+)"/.exec(m[2]) || [])[1] || ''})`);
for (const f of fs.readdirSync(path.join(SP, 'dump')).filter((x) => x.endsWith('.json')).sort()) {
  const o = JSON.parse(fs.readFileSync(path.join(SP, 'dump', f), 'utf8')); if (!o.component.length) continue;
  const val = o.component.reduce((n, s) => { const F = s.feat; if (!F.hasStd) return n + Math.max(0, F.ctl - F.ends.length); return n + F.rows.filter((r) => r.vis).reduce((m, r) => m + r.slots.filter((x) => x.vis).reduce((k, x) => k + x.ctl, 0) + (r.whole || r.keepOld ? r.slots.length ? 0 : 1 : 0), 0) + F.rest.reduce((m, x) => m + x.ctl, 0); }, 0);
  const ids = o.component.flatMap((s) => ctlIds(s.html));
  const ct = CT[o.block]; const comp = Array.isArray(ct) ? ct.filter((r) => /^Component/.test(r.tab)) : null, none = Array.isArray(ct) && ct.some((r) => r.none);
  all[o.block] = { secs: o.component.map((s) => s.sec), val, ids };
  if (val > 2) continue;
  const rowsAll = o.component.reduce((n, s) => n + (s.feat.hasStd ? s.feat.rows.length : 0), 0), rowsHid = o.component.reduce((n, s) => n + (s.feat.hasStd ? s.feat.rows.filter((r) => !r.vis).length : 0), 0);   /* 42 꼴(지디 261227) — 문서 줄은 다 섰는데 상태 칸(칸 고름 전)이 숨어 보이는 칸만 적은 것 = 빈 탭 아님 */
  const doc = docOf(o.block), stdSecs = o.component.filter((s) => s.feat.hasStd).length;
  const docVerdict = !doc ? 'component 문서 없음(카탈로그)' : (!rowsAll && !val) ? `★빈 탭(문서 줄 ${doc.rows} · 앱 줄 0)` : rowsAll < doc.rows ? `앱 줄 ${rowsAll} < 문서 줄 ${doc.rows}(빠진 줄 = 줄 빠짐 칸에 따로)` : `문서 대로(앱 줄 ${rowsAll} · 문서 줄 ${doc.rows})`;
  const ctVerdict = rowsAll > val && rowsHid ? `줄 있음 ${rowsAll} · 숨은 줄 ${rowsHid}(상태 칸 · 빈 탭 아님)` : !Array.isArray(ct) ? '8910 기록 없음' : comp.length > val ? '8910 에 칸 있는데 앱 안 실음(빠짐)' : comp.length ? '8910 도 같은 수(빠짐 아님 · 칸 적은 블럭)' : '8910 도 없음(탭 꺼야 함?)';
  out.push({ block: o.block, label: o.label, appSecs: o.component.map((s) => s.sec).join(' / '), valueCtl: val, stdRows: rowsAll, hiddenRows: rowsHid, appIds: ids.slice(0, 8), ctgtb4Comp: comp ? comp.length : null, ctgtb4None: none, ctgtb4Rows: comp ? comp.slice(0, 5).map((r) => r.f.slice(0, 50)) : [], doc: doc && doc.id, docRows: doc ? doc.rows : null, stdSecs, verdict: docVerdict, ctVerdict: 'CTGTB4 표 대비: ' + ctVerdict });
}
const stk = ['59', '60', '61', '62', '63', '64', '65', '66'].map((b) => ({ block: b, secs: all[b]?.secs, val: all[b]?.val, ids: all[b]?.ids, ctgtb4Comp: Array.isArray(CT[b]) ? CT[b].filter((r) => /^Component/.test(r.tab)).length : null }));
fs.writeFileSync(path.join(SP, 'emptycomp.json'), JSON.stringify({ out, stk }, null, 1));
console.log(out.map((x) => `${x.block} ${x.appSecs} val ${x.valueCtl} 앱줄 ${x.stdRows} 문서줄 ${x.docRows} · ${x.verdict} · ${x.ctVerdict}`).join('\n'));
console.log(stk.map((x) => `${x.block} ${x.secs} val ${x.val} ct ${x.ctgtb4Comp} ids ${x.ids?.join(',')}`).join('\n'));
