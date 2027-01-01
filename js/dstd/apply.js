/* dstd 바탕 고리(P4-BASE-DESIGN ②③④⑤-그리기·⑦·⑧) — 카탈로그 절 틀(asm.sectionLook)에 앱 살아 있는 칸을 옮겨 심는다.
 * 부르는 곳 = _panel-frame.js renderPanel 의 globalThis.dstdApply?.() 한 줄(props → dstd import 0 = 순환 0).
 * FAMILY 깃발 기본 전부 false = 아무것도 안 함 = 옛 바이트 그대로. 묶음 다리 내용(bridge.js)은 다음 단계. */
import * as ASM from './asm.js';
import SECTIONS from './sections.js';
import LABELS from './labels.js';
import * as AX from './atomsx/index.js';
import BRIDGE from './bridge.js';
import EXC from './exceptions.js';
import { redrawFor } from './redraw.js';
import { propPanel } from '../globals.js';
/* APP = 카탈로그 embed.js APP_MODS 와 같은 목록(앱 안 경로) */
import * as M1 from '../props/_helpers.js';
import * as M2 from '../props/_layout-section.js';
import * as M3 from '../props/_position-section.js';
import * as M4 from '../props/_panel-frame.js';
import * as M5 from '../props/_section-spec.js';
import * as M6 from '../props/color-picker.js';
import * as M7 from '../props/_fill-section.js';
import * as M8 from '../props/_stroke-section.js';
import * as M9 from '../props/_effects-section.js';
import * as M10 from '../props/_appearance-section.js';
import * as M11 from '../props/_typo-section.js';
import * as M12 from '../props/_img-pick.js';
import * as M13 from '../props/color-var-chips.js';
import * as M14 from '../props/_grid-picker.js';

const APP = Object.assign({}, M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12, M13, M14);

/* 묶음 깃발 — 꼴 = _panel-frame.js COMP_TAB_FAMILY · 켤 때는 그 묶음 다리·시험과 같은 커밋 */
export const FAMILY = { text: true, asset: true, shape: true, frame: true, card: true, sticker: true, chart: true, misc: true, next: true };   /* 합친 머리(261228 · 지디 «합집합» · family-on 72c092615 + sticker 50763c350) ‖ family-on: misc 켬(261228 · 태양 지혜 측정 곁가지 새 0 · 도구 e 잃음 1 = 72 Slide mode(Layout 몸 0 → hideEmptySecs · misc.js:55·:70) · 72 장면 처음 잼 · f8 짝 표 misc 4 = 맞음 4) */   /* next 켬(261228 · 태양 지혜 측정 곁가지 새 0 · 잃음 1 = 56 blk-tpl-toggle = Templates 늘 펼침 apply.js:213-216 · 대상 = 56 조커만 · 82·83·행·표칸 = 깃발 밖 bridge.js:6) */   /* chart 켬(현빈 261228 «전부 켬» · 장부 FAMILY-ON-0916 · 태양 지혜 12e354037 측정 곁가지 새 0 · 잃음 6 = 의도 걷음: blk-tpl-toggle ×5 = Templates 늘 펼침(apply.js:213-216) · 32 빈 Effects 절 접기 prop-graph.js:576 + hideEmptySecs :86-91 · f8 대조 맞음) */   /* 파일럿 = 글·에셋·도형 3 묶음만 켬(현빈 261223 «첫 출시 아니고 파일럿») · 나머지 5 = 끔(옛 패널) · 몸은 합본에 다 있음 ‖ sticker: sticker 켬(261228 · 현빈 hy-19 (가) · 지디: 잃음 다 가름 = 머리 10 의도 u403mh · 60 의도 · 73 Icon = 도구 열쇠 겹침 · 끔 길 샘 아님 offleak · 62 3x2 ✓ 태양 실측 007873e7b) */   /* 파일럿 = 글·에셋·도형 3 묶음만 켬(현빈 261223 «첫 출시 아니고 파일럿») · 나머지 5 = 끔(옛 패널) · 몸은 합본에 다 있음 */
export const FAMILY_SEL = {
  text: ['.text-block', '.icon-text-block', '.label-group-block', '.quote-block'],
  asset: ['.asset-block', '.mockup-block', '.icon-circle-block', '.icon-block', '.vector-block', '.gradient-block'],
  shape: ['.shape-block', '.divider-block', '.gap-block', '.laurel-block', '.radial-block', '.bridge-block'],
  frame: ['.frame-block', '.section-block', '.banner02-block', '.slide-block', '.zoom-block', '.modal-block'],
  card: ['.infocard-block', '.innercard-block', '.canvas-block', '.cert-block', '.coupon-block', '.comparison-block', '.qa-block', '.step-block', '.chat-block'],
  sticker: ['.sticker-block', '.annotation-block'],
  chart: ['.graph-block', '.grid-block', '.table-block'],
  misc: ['[data-dstd-panel="page"]', '[data-dstd-panel="multi"]'],
  next: ['.joker-block'],   /* 56 조커(지디 261227 ④ · 다리 = bridge.js JOKER) */   /* 72 페이지·75 여럿 = 블럭 없는 패널 · 표식 = _panel-frame renderPanel 이 붙임(a237 · misc 끔이면 지움) */
};

const famOf = (block) => Object.keys(FAMILY).find((f) => FAMILY[f] && FAMILY_SEL[f].some((q) => block?.matches?.(q)));
const SEC_DOC = (k) => SECTIONS[`section-${k}@main`];
const LBL = LABELS?.items ? Object.fromEntries(LABELS.items.map((i) => [i.id, i])) : (LABELS || {});
const labelStyle = () => ({ form: 'asis', lang: 'en', ...(globalThis._settings?.panelLabelStyle || {}) });
const CTRL = 'input,select,button,textarea,[contenteditable]';

/* 꽂은 원자(글 정렬·안내 글 등) — embed.js atomsx() 와 같은 꼴 · 실패해도 고리는 섬 */
try {
  const L = AX.loadAtomsX ? await AX.loadAtomsX() : (AX.default || []);
  ASM.addSlotParts(L.filter((x) => x.atom).map((x) => x.atom));
} catch (e) { console.warn('[dstd] atomsx 실패:', e); }

function dim(slot, why, skel = 'stdSkel' in slot.dataset) {
  /* 앱 #176 규칙 = 글·숫자 칸은 readOnly + aria-disabled(진짜 disabled 0) · 단추·고르기·체크는 disabled · 카탈로그 뼈대 칸(skel · 배선·값 0)은 글칸도 disabled */
  slot.querySelectorAll(CTRL).forEach((c) => { const txt = c.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),textarea'); if (txt) c.readOnly = true; if (!txt || skel) c.disabled = true; c.setAttribute('aria-disabled', 'true'); c.title = why; });
  slot.dataset.stdDim = why;
  if (skel) slot.dataset.stdSkel = '';
}

/* 계약 v2(대성 261223) — 묶음 파일 = { p, sec, byBlock: [{ sel, p, sec, exc }] } · byBlock 이 묶음 공통 위에 덮임
 * 열쇠 "<rid>:<줄>-<칸>" = 칸 하나 · "<rid>" = 줄 통째 · 값 = 앱 id 꼴 "{p}-…" 또는 선택자("." "[" 로 시작 · 패널 안 첫 맞음)
 * v2.1(묶음 8 보고 · 261223): A Layout 묶음(size·layout·padding) = 한 절 · B 노드 찾기 = 패널 전체 · C 선택자 값 · D 감싸개째(숫자·색 칸) · E 줄 통째도 흐림 · F 접는 폼 절(template·export) = 첫 판 옛 몸 그대로 */
const pick = (br, block) => (br.byBlock || []).find((e) => e.sel && block?.matches?.(e.sel) && (!e.when || e.when(block))) || null;
/* only 규약(카탈로그 a43662b · 지디 261227 판 1) — 문서 줄 only:['16','33'] = 그 블럭에서만 그림 · 블럭 열쇠 = 다리 항목 block('70,71') 또는 compDoc 의 NN · 열쇠 없는 항목 = only 줄 안 그림 */
const blkOf = (ent) => (ent?.block ? String(ent.block).split(',') : [/section-component-([^@]+)@main/.exec(ent?.compDoc || '')?.[1]].filter(Boolean));
/* not(카탈로그 1b9ce2a): 패널의 블럭이 모두 not 일 때만 줄 뺌 — 한 블럭이라도 쓰면 그림(기능 잃음 0) */
const onlyOk = (r, bs) => (!r.only || r.only.some((b) => bs.includes(b))) && !(r.not && bs.length && bs.every((b) => r.not.includes(b)));
const mergeX = (a = {}, b = {}) => ({ keepOld: [...(a.keepOld || []), ...(b.keepOld || [])], skip: [...(a.skip || []).filter((k) => !(b.unskip || []).includes(k)), ...(b.skip || [])], keepRest: [...(a.keepRest || []), ...(b.keepRest || [])], dim: { ...(a.dim || {}), ...(b.dim || {}) }, dimIfMissing: { ...(a.dimIfMissing || {}), ...(b.dimIfMissing || {}) }, mean: { ...(a.mean || {}), ...(b.mean || {}) }, lab: { ...(a.lab || {}), ...(b.lab || {}) }, drop: [...(a.drop || []), ...(b.drop || [])], invert: [...(a.invert || []), ...(b.invert || [])] });
const DOC_OF = { size: 'layout', padding: 'layout' };
const SKIP_SECS = new Set(['export']);   /* export = 다리에 export 열쇠 있는 블럭만 표준(지디 261227 ⓔ9 · 70·71·74 frame.js:127) · 열쇠 없는 grid·page 는 옛 몸 그대로 */   /* template = 그 블럭 byBlock 에 template 다리 있을 때만(판정 ⑤ · 없으면 옛 몸 그대로) */
const WRAP = '.prop-icon-input, .prop-color-field, .ui-check';   /* .ui-check = 체크 + 라벨 글째(261223 · Clip content 등 라벨 떨어짐) */
/* 배선 조상 껍데기(261223 · 흐름 X/Y [data-pos-flow] · 흐름 정렬 .prop-row[data-float-align-row] 등 closest() 로 잡는 배선) — 옮긴 칸을 옛 조상들의 얕은 복제(id 뺌 · display:contents)로 감쌈 = 배치 무변 · closest 그대로 */
const hideLeftCol = (col) => { if (col?.isConnected && !col.querySelector(CTRL)) { col.hidden = true; col.style.display = 'none'; } };   /* 인라인 display:block(-ls-col) 이 [hidden] 을 이겨서 둘 다 */
const shellWrap = (n, stop) => { const col = n.parentElement?.closest('.prop-lhls-col'); let cur = n, op = n.parentElement?.closest('[style*="opacity"]') ? +(getComputedStyle(n).opacity || 1) : 1;   /* 칸 제 흐림 — 고리 첫 바퀴에 칸이 문서에서 떨어져 계산값이 비므로 먼저 읽음 */ for (let a = n.parentElement; a && a !== stop && !a.matches('.prop-sec-body, .prop-section, .prop-std-rest, #panel-right'); a = a.parentElement) { const sh = a.cloneNode(false); sh.removeAttribute('id'); sh.removeAttribute('hidden'); sh.removeAttribute('data-align-target-box');   /* 갈고리 속성 = 앱이 첫 맞음으로 찾음(overlay-float.js:1398 · _panel-frame.js:144) → 껍데기가 진짜 상자보다 앞에 서서 55 자식 토글 0(DSTD-55-CHILD-ALIGN-TOGGLE-DEAD-01) */ if (a.style.opacity) n.style.opacity = op *= a.style.opacity;   /* contents 껍데기의 흐림은 안 칠해짐 → 칸에 옮김 = 제 값 × 덮개 값(옛 패널 화면과 같음 · 31 Hidden · 31 하나 고름 0.175 · 68 글자 끔) · 못 누름은 이어받음 */ sh.style.display = 'contents'; sh.dataset.stdShell = ''; sh.appendChild(cur === n ? n : cur); cur = sh; } hideLeftCol(col); return cur; };   /* 파일럿 B(지디 261228) — 칸이 떠난 옛 Line Height·Letter Spacing 열 = 이름표만 남으니 숨김(노드·id 남김 · 라이너가 #lnr-ls-col 로 찾아 걷음) */
/* rest 에 칸 품어 남겼던 덩이가 뒤 손(applyComp 다리 열쇠)에 칸을 다 뺏겨 라벨 껍데기만 남으면 걷음(31 «Width Height» · cvb-ratio 를 kind 머리가 가져감) · keepRest(칸 0 덩이)는 표 없음 = 손 0 */
const sweepEmptied = (panel) => panel.querySelectorAll('.prop-std-rest').forEach((r) => { r.querySelectorAll(':scope > [data-std-had-ctl]').forEach((c) => { if (!c.matches(CTRL + ',[id]') && !c.querySelector(CTRL + ',[id]')) c.remove(); }); if (!r.firstElementChild) r.remove(); });
/* 빈 문서 줄 숨김(지디 261227 · 38 프로필 없음 Side·Size·Overlay) — 칸이 다 비고(data-std-empty · 앱 노드 0) 흐림(까닭) 0 · 컨트롤 0 인 줄 = 줄째 hidden(라벨만 보이던 결함) · 칸 0 줄(sub 머리·라벨만)·모듈 줄 손 0 · 칸이 차면(늦은 채움 · 다시 그림) 다시 보임 · 멱등 */
/* A4 좁힘(지디 261229 (나)) — 즐겨찾기 칸(#stk-fav-grid)이 비면 그 칸 = 빈 칸 표지(공용 hideEmptyRows 손 0 · 그 한 id 만) → 줄째 숨음 → 62·65·66 Type 빈 절 숨김 · 차면 표지 걷음 */
const favEmpty = (panel) => panel.querySelectorAll('.prop-std .slot[data-k]:has(#stk-fav-grid)').forEach((x) => { if (x.querySelector('#stk-fav-grid:empty')) x.dataset.stdEmpty = ''; else delete x.dataset.stdEmpty; });
const hideEmptyRows = (panel) => panel.querySelectorAll('.prop-std [data-rid]').forEach((row) => {   /* + 모듈 줄(data-mod) — 칸 다 빈 껍데기(62·63·65·66 indiv-pad · 지디 261227 빈 줄 0) · 컨트롤·흐림 있으면 그대로 */
  const slots = [...row.querySelectorAll('.slot[data-k]')].filter((x) => x.closest('[data-rid]') === row);
  const empty = !row.querySelector(CTRL) && !('stdDim' in row.dataset) && !row.querySelector('[data-std-dim]') && ('stdEmpty' in row.dataset ? true : slots.length > 0 && slots.every((x) => 'stdEmpty' in x.dataset));
  if (empty) { row.hidden = true; row.dataset.stdHid = ''; } else if ('stdHid' in row.dataset) { row.hidden = false; delete row.dataset.stdHid; } });
/* 빈 절 0(지디 261227 ③ · 공용) — 펼친 절에서 표준 줄이 다 숨고 몸에 보이는 컨트롤 0 = 절째 hidden + data-std-hid(셈 남김) · 줄이 다시 차면 되돌림 · 머리는 접기·막힌 ＋ 뿐이라 안 셈(census 01 gif·37 effects·38 content·43 fill) · 표준 몸 없는 절 손 0 */
const hideEmptySecs = (panel) => { panel.querySelectorAll('.prop-section[data-sec]').forEach((sec) => {   /* 깊이 무관 — Layout 묶음(psec-size-group) 안 절도(62~66) · 보관함(.prop-std-drop) 안은 이미 숨음 */
  const body = sec.querySelector(':scope > .prop-sec-body'); if (!body?.querySelector('.prop-std')) return;
  if (sec.querySelector('[data-fold-for][aria-expanded="false"]') && !('stdHid' in sec.dataset)) return;   /* 접힌 절 = 몸이 접혀 숨은 것 → 가름 안 함(잃음 0) */
  const headLive = [...sec.querySelectorAll(CTRL)].some((e) => !body.contains(e) && !e.matches('[data-fold-for]') && !e.disabled && e.getAttribute('aria-disabled') !== 'true');   /* 머리에 산 단추(접기 밖) = 절 남김 */
  const seen = (e) => { const h = e.closest('[hidden]'); return !h || h.contains(body); };   /* 몸 «안» 숨음만 셈 — 숨은 절 자신·묶음까지 세면 줄이 차도 늘 빔 = 다시 안 열림(62·65·66 Type · b-빨 ③) */
  const empty = !headLive && ![...body.querySelectorAll('.prop-std [data-rid]')].some(seen) && ![...body.querySelectorAll(CTRL)].some(seen);
  if (empty) { sec.hidden = true; sec.dataset.stdHid = ''; } else if ('stdHid' in sec.dataset) { sec.hidden = false; delete sec.dataset.stdHid; } });
  /* 묶음(.prop-sec-group · _panel-frame.js:92 Layout 묶음) = 안 절이 다 숨고 머리 산 단추(접기 밖) 0 → 묶음째 hidden(빈 머리 0 · 62~66) · 다시 차면 되돌림 */
  panel.querySelectorAll('.prop-sec-group').forEach((g) => {
    const kids = [...g.querySelectorAll(':scope > .prop-section[data-sec]')]; if (!kids.length) return;
    const headLive = [...g.querySelectorAll(CTRL)].some((e) => !kids.some((k) => k.contains(e)) && !e.matches('[data-fold-for]') && !e.disabled && e.getAttribute('aria-disabled') !== 'true');
    if (!headLive && kids.every((k) => k.hidden)) { g.hidden = true; g.dataset.stdHid = ''; } else if ('stdHid' in g.dataset) { g.hidden = false; delete g.dataset.stdHid; } }); };
const holdOf = (panel) => { let h = panel.querySelector(':scope > .prop-std-drop'); if (!h) { h = document.createElement('div'); h.className = 'prop-std-drop'; h.hidden = true; panel.appendChild(h); } return h; };
/* 문서 줄 → 표준 줄 · 다리 칸 꽂기 · keepOld · rest — Design(applyDoc)·Component(applyComp) 같은 길 */
function applyRows(docRows, secs, main, body, map, X, P, st, panel, K, places = [], blk) {
  /* 줄 통째 = 몸(body) 바로 아래 덩어리째 — Design 은 body = .prop-sec-body 라 옛 topOf 와 같음 · Component 는 덮개 body(앱이 절 몸을 한 겹 더 싼 꼴 · 32 #grb-radial-section)에서 멈춤 */
  let std = null;
  const topOf = (n) => { let t = n; while (t.parentElement && t.parentElement !== body && !t.parentElement.matches('.prop-sec-body, .prop-std-rest')) t = t.parentElement;   /* rest 안 덩이(Design 이 남긴 것을 Component 덧 머리가 가져감)도 rest 통째가 아니라 그 덩이만 */ return t.parentElement ? t : n; };
  /* 끝 칸 단추(data-part=end-slot)가 앞 칸 덩이째 떨어진 std 안으로 먼저 갔으면 거기서 꺼냄(30 그리드 피커 접기 · 칸 0-0 = .ui-layout 덩이) */
  const find = (v) => { if (!v) return null; const q = v.replaceAll('{p}', P); const sel = /^[.\[]/.test(q) ? q : '#' + CSS.escape(q); const e = std?.querySelector(sel); const n = panel.querySelector(sel) || (e && (e.matches('select, [data-part="end-slot"]') || e.closest('[data-std-whole]')) ? e : null);   /* 줄 통째 다리(indiv-pad 등)가 덮개째 먼저 가져간 남의 다리 칸(29·37·55 #grd-use-padx)도 std 안에서 찾아 제 칸으로 */ const w = n?.closest(WRAP); return n ? { n: w && (n.closest('.prop-std') == null || w.matches('[data-std-whole] :is(.ui-check, .prop-icon-input)')) ? w : n, id: q } : null; };   /* 줄 통째 덩이에서 되찾는 체크 = 라벨 글째(알맹이만 꺼내면 폭 100% 막대 · 29·37 #grd-use-padx) */
  /* 값 = 문자열 하나 또는 배열(판정 ⑨⑧ · 한 줄 안 여러 앱 덩이를 차례로) */
  const lives = (key) => [].concat(map[X.mean[key] ?? key] ?? []).map(find).filter(Boolean);
  const live = (key) => lives(key)[0] || null;
  /* 모듈 안 줄(판정 ④) — 열쇠 '<모듈 줄 rid>/<안 rid>' 먼저 · 없으면 '<안 rid>' */
  const modOf = (row) => row.parentElement?.closest('[data-mod][data-rid]')?.dataset.rid;
  const kOf = (row, k) => { const m = modOf(row); return m && map[`${m}/${k}`] !== undefined ? `${m}/${k}` : k; };
  const place = (L) => { if (L.n.closest('.prop-std')) return L.n; const body0 = L.n.closest('.prop-sec-body'); const box = L.n.parentElement?.closest('.prop-icon-input'); const hdr = L.n.closest('.tbl-header-ctl')?.style.display, sh = shellWrap(box && body0?.contains(box) && box.querySelectorAll(CTRL).length === 1 ? box : L.n, body0); if (hdr !== undefined) [sh, ...sh.querySelectorAll('[data-std-shell]')].forEach((e) => { if (e.matches('.tbl-header-ctl')) e.style.display = hdr; });   /* 표 헤더 끔 = 앱이 클래스로 여닫는 덮개(prop-table.js:527·567) → 껍데기도 그 값(끔 none · 켬 빈 값 = css contents) */ return sh; };   /* 숫자 칸 = 상자째(끌기 손잡이 -scrub·단위 px 같이 · 지디 261227 blk62 «한 기능 한 집» · 라이너 글자 크기 등) — 상자에 칸이 하나일 때만 */
  const rows0 = docRows.filter((r) => r.kind !== 'sec' && r.kind !== 'sub');
  /* mol-hint 줄 val 글(«Ratio» 등 · labels 키) = 틀이 그린 글을 앱도 보임(지디 261227 판 (가)) — 다리 열쇠 없는 칸만 · 앱 칸이 오면 그것 */
  const HINT = new Set(docRows.filter((r) => r.mol === 'mol-hint' && r.val && r.rid).map((r) => r.rid));
  const rows = st.form === 'asis' ? rows0 : rows0.map((r) => (r.mod ? r : { ...r, label: st.form }));
  /* 대상 표식(data-scope · prop-grid.js _grdApplyTarget 이 칸마다 closest 로 읽음)이 옛 절 겉(.prop-section)이나 그 위에 있으면 shellWrap 이 겉에서 멈춰 표식을 잃고 칸이 «블럭 칸»으로 잠김(줄 글자색 고르개 안 열림) → 옮기기 전에 겉 안 자식에 내려 줌 */
  for (const s of secs) s.querySelectorAll('.prop-section:not([data-sec])').forEach((w) => { const v = w.closest('[data-scope]')?.dataset.scope; if (v) for (const c of w.children) c.dataset.scope ??= v; });
  std = document.createElement('div');
  std.className = 'prop-std';
  std.innerHTML = ASM.sectionLook(APP, rows.map((r) => (X.lab[r.rid] ? { ...r, lab: X.lab[r.rid] } : r)), blk);   /* exc.lab = { rid: 라벨 } — 문서 이름표가 그 블럭에서 뜻을 잃을 때만 덮음(36 두 칠 다 «Color») */   /* blk = 머리 끝 칸 endOnly(카탈로그 endsFor · 9d0e0ca) · shortcut: 여러 블럭 항목은 첫 블럭으로 가름, endOnly 가 그 블럭들을 갈라 적으면 항목을 나눌 것 */
  std.querySelectorAll('.idline').forEach((e) => e.remove());
  std.querySelectorAll('.slot[title]').forEach((e) => e.removeAttribute('title'));   /* 카탈로그 도구 글(asm.js:347 «<부품>@main · 눌러 바꾸기» · «눌러 부품 넣기» · 끝 칸 «…@main») 이 앱 칸 말풍선으로 샘 = 걷음(대성 e030771 ⑤(가) · 지디 판 · 깃발 켬만 = 이 길만) · 까닭 title(흐림·stateWhy)은 이 뒤에 붙어 무변 */
  /* 머리 끝 칸 열쇠 'head:end-<j>' = 앱 절 머리 단추를 표준 끝 칸으로 표시(절 머리 줄은 rows0 에서 빠지고 앱 머리가 그대로라 줄 열쇠 길로는 못 읽음 · 70·71·74 #sec-export-toggle · 지디 261227 ①) — ui-fold = 공용 접기 꼴 이름표만(CSS 0 · 공용 배선은 data-fold-for 라 안 붙음 · _panel-frame.js:117) */
  const H0 = docRows.find((r) => r.kind === 'sec');
  Object.keys(map).forEach((k) => { const m = /^head:end-(\d+)$/.exec(k); if (!m) return; const e = H0?.ends?.[+m[1]];
    lives(k).forEach(({ n }) => { n.dataset.part = 'end-slot'; if (e === 'end-slot-fold') n.classList.add('ui-fold'); }); });
  docRows.forEach((r, i) => { if (r.kind !== 'sub') return; const sub = document.createElement('div'); sub.className = 'prop-sec-sub-row'; sub.innerHTML = `<span class="prop-field-label prop-sec-sub">${String(r.title).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</span>`;   /* 하위 제목 = _panel-frame 묶음 하위 라벨 꼴(새 CSS 0) */
    const nx = docRows.slice(i + 1).find((x) => x.kind !== 'sub' && x.kind !== 'sec' && x.rid), at = nx && std.querySelector(`:scope > [data-rid="${CSS.escape(nx.rid)}"]`); if (at) at.before(sub); else std.appendChild(sub); });   /* 카탈로그 부품 ID 줄 = 앱 패널엔 노드째 0(css 숨김만으론 textContent 에 «ctrl-…» 샘 · layout-qt-frame-366 Q1) */
  for (const row of std.querySelectorAll('[data-rid]')) {
    const rid = row.dataset.rid;
    if (row.dataset.mod && map[rid] === undefined && !row.querySelector('[data-rid]')) {   /* 모듈 그리개 0(앱) = 빈 틀 · '<모듈 rid>/…' 다리 덩이를 열쇠 차례로 통째 */
      const ks = Object.keys(map).filter((k) => k.startsWith(rid + '/'));
      if (ks.length) { const Ws = ks.flatMap((k) => lives(k)); (row.querySelector('.look') || row).replaceChildren(...Ws.map((w) => topOf(w.n))); row.dataset.stdWhole = '';
        ks.forEach((k) => { const why = X.dim[k] || (!lives(k).length && X.dimIfMissing[k]); if (why) dim(row, why); }); if (!Ws.length) row.dataset.stdEmpty = ''; continue; }
    }
    if (X.skip.includes(rid)) { row.remove(); continue; }
    if (X.keepOld.includes(rid)) {   /* 옛 몸 그대로(판정 대기 등 · 지디 261223 ⓑ) — 그 줄 다리 칸의 옛 덩어리(라벨째)를 줄 자리에 통째 */
      const k0 = Object.keys(map).find((k) => k.startsWith(rid + ':')); const L0 = k0 && live(k0); const look = row.querySelector('.look') || row;
      const T0 = L0 ? topOf(L0.n) : null, labs = [];   /* 바로 앞 «라벨만» 형제(부위 라벨 등 · 칸 0)도 같이 — 옛 몸 꼴 그대로 */
      for (let p = T0?.previousElementSibling; p && !p.matches('.prop-row') && !p.matches(CTRL) && !p.querySelector(CTRL) && p.textContent.trim(); p = p.previousElementSibling) labs.unshift(p);   /* .prop-row = 칸이 표준 줄로 떠난 옛 줄 껍데기(라벨만 남음) — 부위 라벨 아님(30 tbl-rowh-toggle 이 앞 일곱 줄 라벨 Ratio…Row height 를 끌어오던 결함 · 지디 261227) */
      look.replaceChildren(...labs, ...(T0 ? [T0] : [])); row.dataset.stdKeepOld = ''; continue;
    }
    const rk = kOf(row, rid);
    if (map[rk] !== undefined) {
      const Ws = lives(rk), look = row.querySelector('.look') || row;
      /* Padding (다) · 지디·대성 261229 — 통째로 옛 덩이를 끼워도 카탈로그 줄 위 라벨(.toplab)은 남김 · 글 있는 것만(빈칸·nbsp = 버림 → 모서리·Stroke 빈 라벨 줄 0) · 짧은 왼쪽 라벨(style grid-column span)은 손 0 */
      const keepLab = [...look.children].find((e) => e.matches('.toplab:not([style])') && e.textContent.trim());
      /* 모듈 줄(data-mod · 선 모듈 등) = 앱 모듈 덩이 그 노드째(place) — topOf 는 절 몸 바로 아래까지 올라가 29·55·37 바깥 선 덩이째 끌고 옴(지디 261227 ⓔ7·8 · 모듈 줄 공용 한 곳) */
      /* 열쇠가 모듈 덩이 자체(.ui-stroke 등 · 칸 아님)일 때만 노드째 — 칸 하나(padx-number 등)를 가리키면 옛 topOf 로 모듈 통째(blk24 재대조 레이아웃 rest 21 회귀 · 지디 261227) */
      look.replaceChildren(...(keepLab ? [keepLab] : []), ...Ws.map((w) => (row.dataset.mod && !w.n.matches(`${CTRL},${WRAP}`) && !(w.n.id && panel.querySelector(`[aria-controls="${CSS.escape(w.n.id)}"]`)) ? place(w) : topOf(w.n))));   /* 접기 몸(aria-controls 대상 · grd-stroke-body 등)은 접기 단추와 같이 = topOf(29·37·55 stroke-sides 상자 0 회귀) */
      row.dataset.stdWhole = '';
      /* ko22 ㉯(대성 표 d373d886 · 지디 판) — 줄 통째로 옮겨 온 옛 덩이 안 이름표가 딱 하나이고 한글이면 그 글만 카탈로그 이름(lab · exc.lab 덮음 먼저 · @lbl- 풀어 넣음) · 글 노드만(단추·title·id·data-* 손 0) · 모듈 줄·keepOld(위에서 continue) 뺌 · lab 없음/label none = 손 0 · 두 번 돌아도 같은 글(영어면 한글 아님 = 손 0) */
      if (!row.dataset.mod) {
        const r = rows.find((x) => x.rid === rid), lab = X.lab[rid] || r?.lab, L = r && r.label !== 'none' && typeof lab === 'string' && !lab.includes('|') ? ASM.labText(lab) : '';
        const pl = L && !L.includes('@lbl-') && !/[\u3131-\u318e\uac00-\ud7a3]/.test(L) ? [...look.querySelectorAll('.prop-label')] : [];   /* 카탈로그 글도 한글(65 휨 · ㉮ 패치 전)이면 손 0 */
        if (pl.length === 1 && /[\u3131-\u318e\uac00-\ud7a3]/.test(pl[0].textContent)) { const tn = [...pl[0].childNodes].filter((c) => c.nodeType === 3 && c.textContent.trim()); if (tn.length === 1) tn[0].textContent = L; }
      }
      const why = X.dim[rk] || (!Ws.length && X.dimIfMissing[rk]);
      if (why) dim(row, why);
      if (!Ws.length) row.dataset.stdEmpty = '';
      continue;
    }
    for (const slot of row.querySelectorAll('.slot[data-k]')) {
      const key = kOf(row, `${rid}:${slot.dataset.k.split(':').pop()}`);
      if (X.skip.includes(key)) { slot.replaceChildren(); continue; }
      const Ls = lives(key);
      const why = X.dim[key] || (!Ls.length && X.dimIfMissing[key]);   /* dimIfMissing = 다리 노드가 패널에 없을 때만(판정 ③) */
      /* 판정 10 (가) «숨기지 말고 흐림» — 앱 칸 없는 흐림 칸은 카탈로그 뼈대 칸(uid id · 배선 0)을 남겨 흐림 · 그 밖은 비우고 앱 칸 */
      const sk = /:end$/.test(slot.dataset.k) ? slot.querySelector('button[data-part="end-slot"]') : null, ico = sk?.querySelector('svg') ? sk : null;
      if (!Ls.length && !why && HINT.has(rid) && !/:end$/.test(slot.dataset.k) && slot.textContent.trim() && !slot.querySelector(CTRL)) continue;
      if (Ls.length || !why) slot.replaceChildren();
      for (const L of Ls) { const from = L.n.closest('[data-std-whole] :is(.prop-row, .prop-color-row)'), col = L.n.closest('[data-std-whole] .prop-lhls-col'); slot.appendChild(place(L)); if (from && !from.querySelector(CTRL + ',[id]')) from.remove(); if (col && !col.querySelector(CTRL)) col.style.display = 'none'; }   /* 되찾은 뒤 칸 0 인 옛 줄 = 이름표만 홀로 남음(60 Color·Letter Spacing) → 걷음 · id 든 칼럼은 숨김 */
      /* 아이콘 끝 칸(end-slot-reset 등 · CTGTB4 끝 슬롯 ↺)에 앱 글 단추 = 글 → 카탈로그 부품 아이콘 · 글은 title·aria-label · id·리스너·data-* 그대로 · 폭 = 부품 class(인라인 padding·width 걷음) */
      if (ico) for (const btn of Ls.flatMap((L) => [L.n, ...L.n.querySelectorAll('button')]).filter((e) => e.matches('button') && !e.querySelector('svg') && e.textContent.trim())) {
        const t = btn.textContent.trim();
        if (!btn.title) btn.title = t;
        if (!btn.hasAttribute('aria-label')) btn.setAttribute('aria-label', t);
        btn.innerHTML = ico.innerHTML; btn.classList.remove('prop-btn', 'prop-btn-full'); btn.classList.add(...ico.classList); for (const k of ['padding', 'width', 'height', 'font-size', 'line-height', 'white-space', 'background', 'color', 'border', 'border-radius', 'box-sizing']) btn.style.removeProperty(k);   /* 꼴 = 부품 class(22 끝 단추) · 남은 인라인 height 24 = 22 칸 2px 넘침(29·37·55 Ratio · 대성 261227) · display 등 상태 칸은 안 걷음 */
      }
      if (why) dim(slot, why, !Ls.length);
      if (!Ls.length) slot.dataset.stdEmpty = '';
      if (!Ls.length && !why && P === 'grd' && rid === 'gap') { const lab = row.querySelector('.cellabs')?.children[+slot.dataset.k.split('-').pop()]; if (lab) lab.style.visibility = 'hidden'; }   /* 그리드 1열·1행 = 간격 칸이 없음 → 그 칸 이름표도 숨김(짝 없는 이름표 0 · 옛 패널 = 하나) · 자리는 지킴 */
    }
  }
  /* 못 옮긴 옛 노드 = rest(칸·id 를 품은 것만 · 빈 껍데기는 버림) · 묶음 다른 절 몸도 모아 옴 */
  /* keepRest 선택자에 걸린 칸 0 덩이(47 줄 이름표 «#n»)는 버리지 않고 rest 로 — applyComp 덧 머리(상태 D)가 다리 열쇠로 가져감 */
  const keepQ = X.keepRest.map((v) => v.replaceAll('{p}', P));
  const keepRest = (c) => keepQ.some((q) => { try { return c.matches(q); } catch (e) { return false; } });
  const rest = document.createElement('div');
  rest.className = 'prop-std-rest';
  const merged = [];
  for (const s of secs) { const b = s === main ? body : s.querySelector(':scope > .prop-sec-body'); if (!b) continue;   /* 몸이 앱 덮개면(exc[state].body) 덮개 안만 쓸어 담음 — 덮개째 rest 로 빠지던 결함(b6 실측 · 7706d2ffb) */
    [...b.children].forEach((c) => { const had = c.matches(CTRL + ',[id]') || c.querySelector(CTRL + ',[id]'); if (had) c.dataset.stdHadCtl = ''; if (had || keepRest(c)) rest.appendChild(c); else c.remove(); });
    if (s !== main) { s.hidden = true; s.dataset.stdMerged = K; merged.push(s); } }
  body.replaceChildren(std);
  if (rest.firstChild) body.appendChild(rest);
  /* place = 다리가 정한 rest 덩어리를 표준 줄(rid) 뒤로(지디 261224 «순서 = 8910 그대로» · 29·37·55 피커·비율) — 노드째(id·배선 그대로) · 줄·노드 없으면 rest 그대로 */
  for (const { after, nodes = [], any = false } of places) {   /* any = 패널 전체에서도 찾음(v2.1 B · 11 말풍선 크기 줄 = special:Bubble → Design Layout 끝 · CTGTB4 11#4~6) */
    let at = std.querySelector(`[data-rid="${CSS.escape(after)}"]`);
    for (const v of nodes) { const q = v.replaceAll('{p}', P), r = at && rest.querySelector(q), n = r || (at && (std.querySelector(q) || (any && panel.querySelector(q)))); if (!n) continue; let t = n; while (r && t.parentElement && t.parentElement !== rest) t = t.parentElement; at.after(t); at = t; }   /* 표준 줄([data-rid])도 차례에 끼움(8910 그리드 Padding 끝) */
  }
  /* drop = 판정이 «같이 걷음»(⑧ 면별 굵기) — 절 밖 숨은 보관함으로 옮김(노드·배선 남김 · 끔 판 무변) · 덩이를 여는 단추(aria-controls)도 같이 · std 가 패널에 붙은 뒤에 찾음(전엔 떨어진 std 안이라 못 찾음) */
  for (const v of X.drop) { const q = v.replaceAll('{p}', P); const n = /^[.\[]/.test(q) ? panel.querySelector(q) : panel.querySelector('#' + CSS.escape(q)); if (!n) continue;
    const hold = holdOf(panel);
    for (const d of [n, ...(n.id ? panel.querySelectorAll(`[aria-controls="${CSS.escape(n.id)}"]`) : [])]) { d.hidden = true; d.dataset.stdDrop = ''; hold.appendChild(d); } }
  /* invert = 표준 끝 칸 꼴(📌 높이 고정)이 앱 단추와 켬/끔 거꾸로(text #txt-ratio = Hug · 지디 261227 ⓑ) — 보이는 것만 뒤집음: 그림 📌 · 눌림 칠(.active) = Hug 꺼짐 · aria-pressed·aria-label = 앱 값(Hug) 그대로 · title = 두 뜻 · 클릭마다 패널 다시 그려 이 자리 다시 돎 */
  for (const k of X.invert || []) { const v = [map[k]].flat()[0]; const n = typeof v === 'string' && std.querySelector('#' + CSS.escape(v.replaceAll('{p}', P))); if (!n) continue;
    n.dataset.stdInvert = ''; n.textContent = '📌'; n.title = 'Pin height — off = Hug contents'; n.classList.toggle('active', n.getAttribute('aria-pressed') !== 'true'); }
  return { std, rest, merged };
}
function applyDoc(K, secs, fam, st, block, panel) {
  const doc = SEC_DOC(K);
  const main = secs.find((s) => s.dataset.sec === K) || secs[0];
  const body = main.querySelector(':scope > .prop-sec-body');
  const br = BRIDGE[fam] || {}, ent = pick(br, block);
  const X = mergeX(EXC.blocks?.[fam]?.[K], ent?.exc?.[K]);
  if (!doc?.rows || !body || X.skip.includes('*') || (SKIP_SECS.has(K) && !ent?.sec?.[K] && !br.sec?.[K]) || (K === 'template' && !ent?.sec?.template)) return;
  const map = { ...(br.sec?.[K] || {}), ...(ent?.sec?.[K] || {}) }, P = ent?.p ?? br.p ?? '';
  for (const s of secs) { const k = s.dataset.sec; if (k === K) continue; Object.assign(map, br.sec?.[k] || {}, ent?.sec?.[k] || {}); Object.assign(X.dim, ent?.exc?.[k]?.dim || {}); Object.assign(X.dimIfMissing, ent?.exc?.[k]?.dimIfMissing || {}); X.skip.push(...(ent?.exc?.[k]?.skip || []).filter((x) => x !== '*')); }   /* 묶음 갈래(size·padding) 이름으로 적은 다리·덮개도 합침(대표 절이 size 여도) */
  const bs = blkOf(ent);
  const { std, merged } = applyRows(doc.rows.filter((r) => onlyOk(r, bs)), secs, main, body, map, X, P, st, panel, K, [].concat(ent?.exc?.[K]?.place || []), bs[0]);
  /* 합친 절(size·padding → layout 등) = 표준엔 없는 절(8910 · 판정 6) — 빈 머리 껍데기를 패널 몸에 안 남기고 숨은 보관함으로(노드·hidden·data-std-merged 그대로 · 게이트 «빈 머리 절» P4·P15·P16·V7) */
  if (merged.length) main.dataset.stdHas = merged.map((s) => s.dataset.sec).join(' ');   /* 보관함으로 간 절 키 — expandPanelSection(키)가 주 절(묶음)을 찾게(fold-expand-366 E2) */
  for (const s of merged) holdOf(panel).appendChild(s);
  /* Templates 표준 = 폼 늘 펼침 · 접기 토글 없음(8910 section-template · W4 P18) — 칸은 표준 줄로 옮겼으니 여닫이 단추·빈 폼 틀은 보관함으로(노드·배선 남김) */
  if (K === 'template') { const tog = panel.querySelector('#blk-tpl-toggle'), form = panel.querySelector('#blk-tpl-form');
    if (tog) { tog.hidden = true; holdOf(panel).appendChild(tog); }
    if (form) { form.hidden = false; if (!form.querySelector(CTRL)) { std.replaceWith(form); form.appendChild(std); } } }   /* 빈 폼 틀 = 표준 줄을 감싸 늘 보임(#blk-tpl-form 보임 · P18b) · 칸 남은 폼은 rest 에서 펼침 */   /* 표준 줄이 못 받은 칸이 남은 블럭(gap 등)은 폼째 펼쳐 rest 에 둠 — 토글 걷고 칸까지 숨기면 저장 길이 사라짐(게이트 «빈 머리 절: template») */
  main.dataset.stdDoc = doc.id || `section-${K}@main`;
  main.dataset.stdForm = st.form;
}

/* Component 절(content·kind·special:*) · compBody = 앱에 없는 special:<제목> 절 짓기(applyComp 덧 머리 · 상태 D) · 묶음 깃발 끔 = 여기 안 옴 = 옛 바이트 */
const COMP_SEC = '.prop-section:is([data-sec-state="content"], [data-sec-state="kind"], [data-sec-state^="special:"]):not([data-sec-tab="design"])';
function compBody(panel, title, first = false) {
  let s = [...panel.querySelectorAll(':scope > .prop-section[data-sec="special"]')].find((e) => e.dataset.secState === `special:${title}` && e.dataset.secTab !== 'design');
  if (!s) {
    const t = document.createElement('template');
    t.innerHTML = APP.buildPanelHTML({ sections: [APP.sec('special', '<!-- comp -->', { title, id: `psec-special-comp-${title.toLowerCase()}` })] });
    s = t.content.querySelector('.prop-section');
    s.dataset.stdCompSec = '';
    const last = [...panel.querySelectorAll(`:scope > ${COMP_SEC}`)].pop(), hold = panel.querySelector(':scope > .prop-std-drop');
    const head = first && panel.querySelector(`:scope > ${COMP_SEC}`);   /* kind 머리 = 문서 맨 앞(31 cvb-ratio · 69) → 첫 Component 절 앞 */
    const tail = panel.querySelector(':scope > .prop-section:is([data-sec="gif"], [data-sec="template"], [data-sec="export"])');   /* gif.js 차례 …Effects→[Special]→GIF→Templates→Export — 09 label-group «gif 뒤 special» 고침(지디 261228 psg G1) */   /* 절 차례 정본 v1.2 …Effects→[Special]→Templates→Export — Component 절 없는 블럭(gradient·label-group·vector)도 Templates 앞(지디 261227 G1) */
    if (head) head.before(s); else if (last) last.after(s); else if (tail) tail.before(s); else if (hold) hold.before(s); else panel.appendChild(s);
  }
  return s.querySelector(':scope > .prop-sec-body');
}
/* Component 절 문서(ent.compDoc · 머리 줄 kind:'sec' 로 쪼갬) → 앱 Component 절(data-sec-state)마다 applyRows · 다리 = ent.sec['<data-sec-state>'] · 다리 없는 절 = 옛 몸 그대로 */
function applyComp(panel, block, fam, st) {
  const br = BRIDGE[fam] || {}, ent = pick(br, block), doc = SECTIONS[ent?.compDoc];
  if (!doc?.rows) return;
  const P = ent.p ?? br.p ?? '', parts = [];
  let cur = null;
  const bs = blkOf(ent);
  for (const r of doc.rows) {
    if (r.kind !== 'sec') { if (!r.hold && onlyOk(r, bs)) cur?.rows.push(r); continue; }
    const state = r.state ?? /sec «([^»]+)»/.exec(r.note || '')?.[1];
    /* 같은 앱 절로 가는 머리 줄 여럿(29·55 Content › … 다섯) = 한 몫 — 따로 돌면 둘째 applyRows 가 첫 .prop-std 를 rest 로 밀어냄 */
    const had = state && parts.find((p) => p.state === state);
    cur = had || (parts.push({ state, title: r.title, rows: [] }), parts.at(-1));
    if (had && r.title) cur.rows.push({ kind: 'sub', title: r.title });   /* 한 덩이 둘째 머리부터 = 문서 자리에 하위 제목 줄(지디 261227 Q3 ① · 29/37/55·30·43·38·39) */
  }
  for (const { state, title, rows } of parts) {
    if (!rows.some((r) => r.kind !== 'sub')) continue;
    let main = state && [...panel.querySelectorAll(COMP_SEC)].find((s) => s.dataset.secState === state);
    /* 덧 머리(상태 D · 앱에 없는 special:<제목> 절) = 다리 있으면 그 절을 지어 그림(moveComp 걷음 · 지디 261226 ④⑤ · 자리·제목 = 옛 moveComp 와 같은 compBody) */
    const has = (v) => { const q = v.replaceAll('{p}', P); try { return !!panel.querySelector(/^[.\[]/.test(q) ? q : '#' + CSS.escape(q)); } catch (e) { return false; } };
    /* 그 절 칸이 패널에 하나도 없으면(30 그림 줄 0 등) 절도 안 지음 = 옛 moveComp 와 같음 */
    /* kind 머리인데 앱에 kind 띠 없음(69 벡터 · prop-vector.js:127 비율 사슬) = 같은 길로 절 지음 · 제목 = 문서 머리 라벨(지디 261227 · 잃는 기능 0) */
    const add = state?.startsWith('special:') ? state.slice(8) : state === 'kind' ? (LBL[String(title || '').replace(/^@/, '')]?.en || 'Type') : null;
    let built = false; if (!main && add && rows.length && Object.values(ent.sec?.[state] || {}).flat().some(has)) { main = compBody(panel, add, state === 'kind').parentElement; built = true; }
    const bsel = ent.exc?.[state]?.body, sb = main?.querySelector(':scope > .prop-sec-body');
    /* 덮개 body = 앱이 절 몸 안을 한 겹 더 싼 덩이(배선이 그 덩이 셀렉터로 칸을 찾음 · graph-radial.js:235) → 표준 줄을 그 안에 지음 */
    const body = bsel ? (sb?.querySelector(bsel) || (built ? sb : null)) : sb, map = { ...(ent.sec?.[state] || {}) };   /* 방금 지은 덧 절엔 앱 덮개가 없음(덮개는 첫 절 #bzf-section 안) → 제 몸에 지음 · 칸 덩이는 앞 절 rest 에서 덩이째(topOf = rest 바로 아래) · 39 Card·Motion·Profile(지디 261227 묶음2) */
    if (!body || !rows.length || !Object.keys(map).length || main.dataset.stdDoc) continue;   /* 이미 그린 절 = 다시 안 돎(늦은 절 dstdApply.comp 두 번째 부름) */
    applyRows(rows, [main], main, body, map, mergeX(EXC.blocks?.[fam]?.[state], ent.exc?.[state]), P, st, panel, state, [].concat(ent.exc?.[state]?.place || []), blkOf(ent)[0]);
    main.dataset.stdDoc = doc.id;
    main.dataset.stdForm = st.form;
  }
  /* 절 차례 = 문서 머리 차례(지디 261227 Q5 ② (ㄱ) · 30·31·35·39·43) — 문서가 가진 앱 절만 · 맨 앞 것 자리에 문서 차례로 모음 */
  /* kind 띠 = 머리 .prop-section 안(_panel-frame.js:77-80) → 부모 달라 모음 틀어짐 · 띠는 늘 맨 앞이라 모음에서 뺌(지디 261227 ⑧ · 30·31·35·39·43) */
  const els = parts.map((p) => p.state && [...panel.querySelectorAll(COMP_SEC)].find((s) => s.dataset.secState === p.state)).filter((e) => e && !e.matches('.prop-kind-band')).filter((e) => !(ent.exc?.gatherSkip || []).includes(e.dataset.secState));   /* gatherSkip = 다리가 밝힌 절은 안 모으고 앱 자리 그대로(cardList Card → Background) */
  const same = els.filter((e) => e.parentElement === els[0]?.parentElement);
  if (same.length > 1) { const first = same.reduce((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? b : a)); const mark = document.createComment(''); first.before(mark); mark.replaceWith(...same); }
}

export function dstdApply(panel, block) {
  block = block || (panel?.dataset?.dstdPanel ? panel : null);   /* 블럭 없는 패널(72·75) = 패널 표식이 블럭 자리 */
  const fam = famOf(block);
  if (!fam || !panel?.querySelectorAll) return;
  const st = labelStyle();
  ASM.setLabels(LBL, st.lang);
  /* 앱에 없는 Design 절인데 다리 항목이 그 절을 가짐(addSec · 72 여럿 고름 정렬·분배 → Position · 지디 261227) = 빈 절을 맨 위 절 앞에 지어 문서대로 그림 */
  for (const K of [].concat(pick(BRIDGE[fam] || {}, block)?.addSec || [])) if (!panel.querySelector(`:scope > .prop-section[data-sec="${K}"]`)) {
    const t = document.createElement('template'); t.innerHTML = APP.buildPanelHTML({ sections: [APP.sec(K, '<!-- std -->')] });
    const s = t.content.querySelector('.prop-section'); if (!s) continue; s.dataset.stdAddSec = '';
    const first = panel.querySelector(':scope > .prop-section[data-sec]'); if (first) first.before(s); else panel.appendChild(s);
  }
  const G = {};
  panel.querySelectorAll('.prop-section[data-sec]').forEach((sec) => { const K = DOC_OF[sec.dataset.sec] || sec.dataset.sec; (G[K] ||= []).push(sec); });
  /* f6 = Selection 색을 special 절이 그림(card 35·36 · 판정 ①) — selection 머리가 없으면 selection 다리 노드를 품은 special 절을 표준 Selection 절로 끌어옴 · Design 탭 몫(data-sec-tab · 안 주면 Component 탭 절이라 Design 보기에서 display:none) */
  for (const K of ['selection', 'layoutguide']) if (!G[K] && G.special) {   /* + 75 Layout Guide = 앱 special 절(prop-page.js:357-397 title 'Layout Guide') → 표준 layoutguide 절(같은 끌어옴 · e5 fix73 «절 없음» · 지디 261227) */
    const br = BRIDGE[fam] || {}, ent = pick(br, block), P = ent?.p ?? br.p ?? '';
    const vals = Object.values({ ...(br.sec?.[K] || {}), ...(ent?.sec?.[K] || {}) }).flat().filter((v) => typeof v === 'string').map((v) => v.replaceAll('{p}', P));
    const has = (s) => vals.some((q) => { try { return s.querySelector(/^[.\[]/.test(q) ? q : '#' + CSS.escape(q)); } catch { return false; } });
    const got = G.special.filter(has);
    if (got.length) { got.forEach((s) => { s.dataset.stdWasSec = s.dataset.sec; s.dataset.sec = K; s.dataset.secTab = 'design';
      /* 끌어온 절 머리 = 표준 이름(35·36 «Step»·«Chat» → «Selection Colors» · _section-spec.js SECTION_TITLE · 탑-b·지디 261229 · 대성 허락 이 고침 한해) — 머리 글·data-title·접기 단추 data-fold-title·aria-label 넷 · data-sec-state 손 0(접기 기억·절 찾기 열쇠) · 75 Layout Guide 무변 */
      const T = K === 'selection' && M5.SECTION_TITLE?.selection; if (!T) return;
      const tt = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text, :scope > .prop-section-title-row .prop-sec-title-text'); if (tt) tt.textContent = T;
      if (s.dataset.title != null) s.dataset.title = T;
      s.querySelectorAll(`.ui-fold[data-fold-for="${CSS.escape(s.id || '')}"]`).forEach((f) => { f.dataset.foldTitle = T; f.setAttribute('aria-label', `${f.getAttribute('aria-expanded') === 'false' ? 'Expand' : 'Collapse'} ${T.toLowerCase()}`); }); }); G[K] = got; G.special = G.special.filter((s) => !got.includes(s)); if (!G.special.length) delete G.special; }
  }
  for (const [K, secs] of Object.entries(G)) { try { applyDoc(K, secs, fam, st, block, panel); } catch (e) { console.warn('[dstd] 절 표준 그리기 실패 — 옛 몸 그대로', K, e); } }   /* 절 하나가 깨져도 패널은 열림 */
  try { applyComp(panel, block, fam, st); } catch (e) { console.warn('[dstd] Component 절 표준 그리기 실패 — 옛 몸 그대로', e); }
  sweepEmptied(panel); favEmpty(panel); hideEmptyRows(panel); hideEmptySecs(panel);
  globalThis.refreshPanelTabs?.(panel);
  /* 그린 뒤 같은 틱의 앱 손(paintAlignTextChain·패널 배선)이 흐림 칸 disabled·title 을 되돌림 → 틱 끝에 한 번 더 막음(같은 값 · 산 칸 무변) */
  queueMicrotask(() => panel.querySelectorAll('.prop-std [data-std-dim]').forEach((s) => dim(s, s.dataset.stdDim)));
}
dstdApply.FAMILY = FAMILY;
dstdApply.FAMILY_SEL = FAMILY_SEL;   /* props _helpers stdFold 가 전역으로 읽음(import 순환 0) */
dstdApply.famOf = famOf;   /* 0.9.17 24행 STD6-KOFIX-FAMILY-FLAG — props _helpers stdEnFor 가 «블럭 제 묶음 켬» 으로 읽음 */
/* 그린 «뒤» 덧붙은 Component 절(13 라이너 Liner·Curve = liner-transform.js placeTextPanelSection) 에 Component 문서만 다시 — 깃발 끔·compDoc 없음 = 손 0 */
dstdApply.comp = (panel, block) => {
  const fam = famOf(block);
  if (!fam || !panel?.querySelectorAll) return;
  try { applyComp(panel, block, fam, labelStyle()); } catch (e) { console.warn('[dstd] 늦은 Component 절 표준 그리기 실패 — 옛 몸 그대로', e); }
  sweepEmptied(panel); favEmpty(panel); hideEmptyRows(panel); hideEmptySecs(panel);
  globalThis.refreshPanelTabs?.(panel);
};
/* 그린 «뒤» 칸 속이 차거나 빔(스티커 즐겨찾기 = prop-sticker.js _renderFavGrid) → 빈 줄·빈 절 숨김 다시 셈 · 표준 몸 없으면(깃발 끔) 손 0 */
dstdApply.hideEmpty = (panel) => {
  if (!panel?.querySelector?.('.prop-std')) return;
  favEmpty(panel); hideEmptyRows(panel); hideEmptySecs(panel);
  globalThis.refreshPanelTabs?.(panel);
};
/* 그린 «뒤» 덧붙은 Design 절(13 라이너 Stroke = liner-transform.js lnr-stroke-section · ask text#13 지디 261227) 에 그 절 문서만 — 이미 그린 절(data-std-doc)·깃발 끔 = 손 0 */
dstdApply.doc = (panel, block, K) => {
  const fam = famOf(block);
  if (!fam || !panel?.querySelectorAll) return;
  const secs = [...panel.querySelectorAll(':scope > .prop-section[data-sec]')].filter((s) => (DOC_OF[s.dataset.sec] || s.dataset.sec) === K && !s.dataset.stdDoc);
  if (secs.length) {
    const st = labelStyle();
    ASM.setLabels(LBL, st.lang);
    try { applyDoc(K, secs, fam, st, block, panel); } catch (e) { console.warn('[dstd] 늦은 절 표준 그리기 실패 — 옛 몸 그대로', K, e); }
  }
  /* 이미 그린 절의 빈 칸(stdEmpty) = 다리 열쇠 노드가 그 뒤에 생겼으면(13 라이너 lnr-fontsize·lnr-ls-col · 지디 261227 «한 기능 한 집 = 다리 열쇠») 그 칸에 놓음 · 멱등(찬 칸 손 0) */
  const br = BRIDGE[fam] || {}, ent = pick(br, block), P = ent?.p ?? br.p ?? '', map = { ...(br.sec?.[K] || {}), ...(ent?.sec?.[K] || {}) };
  panel.querySelectorAll(':scope > .prop-section .prop-std [data-rid] .slot[data-k][data-std-empty]').forEach((slot) => {
    const sec = slot.closest('.prop-section'); if ((DOC_OF[sec.dataset.sec] || sec.dataset.sec) !== K) return;
    const key = `${slot.closest('[data-rid]').dataset.rid}:${slot.dataset.k.split(':').pop()}`;
    const ns = [].concat(map[key] ?? []).map((v) => { const q = v.replaceAll('{p}', P); try { return panel.querySelector(/^[.\[]/.test(q) ? q : '#' + CSS.escape(q)); } catch { return null; } }).filter((n) => n && !slot.contains(n));
    if (!ns.length) return;
    const cols = ns.map((n) => n.parentElement?.closest('.prop-lhls-col'));   /* 라이너 = 자간 열을 표준 줄 안(lhRow)에 그려 상자가 노드째 옮겨짐 — 남은 이름표 열 숨김 */
    slot.replaceChildren(...ns.map((n) => { if (n.closest('.prop-std')) return n; const body0 = n.closest('.prop-sec-body'), box = n.parentElement?.closest('.prop-icon-input'); if (!(box && body0?.contains(box) && box.querySelectorAll(CTRL).length === 1)) return shellWrap(n, body0); box.querySelectorAll(':scope > .prop-unit').forEach((u) => holdOf(panel).appendChild(u)); return shellWrap(box, body0); }));   /* 지디 261228 ⓐ — 늦은 길(13 lnr-fontsize · 라이너가 apply 뒤에 그림)도 «칸 하나 상자째»(끌기 손잡이 -scrub 같이) · px 표지는 보관함(.prop-std-drop · 2fr 칸 50px 에 숫자 자리 · 8910 글 크기 칸 단위 없음) */   /* 이미 표준 줄 안(옛 길 lhRow 칸) = 노드째 · 밖(rest) = 덮개째(place 와 같은 셈) */
    cols.forEach(hideLeftCol);
    delete slot.dataset.stdEmpty; delete slot.dataset.stdDim; delete slot.dataset.stdSkel;
  });
  favEmpty(panel); hideEmptyRows(panel);
  globalThis.refreshPanelTabs?.(panel);
};
globalThis.dstdApply = dstdApply;
/* PAGE-PANEL-BOOT-NOT-STD-01(지디 결함 판 · 대성 OK · 이 묶음만) — 이 모듈은 머리 await(loadAtomsX)라 늦게 섬 → 그 전에 그린 패널(부팅 첫 Page · 프로젝트 열기 직후)은 FAMILY 모름 = 옛 몸
 * → 다 뜬 지금 떠 있는 패널의 show 를 한 번 더(패널 코드가 그릴 때 FAMILY 를 읽어 몸 꼴 가름 · prop-page.js:330 등 = 다시 적용만으론 모자람) · 이미 .prop-std = 손 0 · 글자 치는 중(포커스 입력칸·IME) = 손 0 · 입구 = 위 settings:changed 와 같은 길 */
{
  const P = propPanel, a = document.activeElement;
  const typing = !!a?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,select,[contenteditable]:not([contenteditable="false"])');
  if (P?.querySelector && P.firstElementChild && !P.querySelector('.prop-std') && !typing) {
    const b = [...document.querySelectorAll('#canvas .selected')].find((e) => redrawFor(e) || globalThis.hasPanelForBlock?.(e));
    if (b) (redrawFor(b) || (() => globalThis.openPanelForBlock?.(b)))();
    else if (P.querySelector('#section-gap-number')) globalThis.showPageProperties?.();   /* 페이지 패널 표지 = 섹션 간격 칸(prop-page.js 만) */
  }
}

/* 톱니 panelLabelStyle 바뀜 → 열린 dstd 패널만 다시 그림 · 입구 = redraw.js 표 → 없으면 panel-dispatch.js openPanelForBlock(고른 블럭) */
let lastStyle = JSON.stringify(labelStyle());
globalThis.addEventListener?.('settings:changed', () => {
  const now = JSON.stringify(labelStyle());
  if (now === lastStyle) return;
  lastStyle = now;
  if (!propPanel?.querySelector('[data-std-doc]')) return;
  const b = [...document.querySelectorAll('#canvas .selected')].find((e) => redrawFor(e) || globalThis.hasPanelForBlock?.(e));
  if (b) (redrawFor(b) || (() => globalThis.openPanelForBlock?.(b)))();
});
