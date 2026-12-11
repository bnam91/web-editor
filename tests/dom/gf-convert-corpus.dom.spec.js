/* gf-convert-corpus.dom.spec.js — 그리드=프레임모드 7·8 PLAN ③-3 «말뭉치» — 옛 grid-block ⇄ 프레임 그리드 변환기를 많은 모델에 돌린다.
 * 말뭉치: ① 시험 픽스처 — tests/dom/*.spec.js 의 addGridBlock(…)/makeGridBlock(…) 인자 중 «글자 그대로 값»인 것(변수 낀 것은 셈만)
 *         ② 인포그래픽 프리셋 2 × 열 1~4(ifgBuildOpts · 있는 그대로 + ifgPreset 키만 뺀 것 — 프리셋 키 뒤에 무엇이 또 막는지)
 *         ③ 시드 고정 무작위 500(열·행 1~8 · 줄 종류 전부 · 병합 · 칸 선 · 음수 간격 · 중첩 깊이 2 · 40% 는 거절감 1~2개 섞음)
 *         ④ 실사용 꼴 — 현빈 프로젝트 폴더는 열지 않는다(PLAN) → 이 판에는 없음.
 * 모델마다: 옛으로 그림 → 변환. 거절이면 이유가 있고 옛 블럭 outerHTML 이 그대로여야 한다.
 *   바뀌면 판정 2(칸·줄 상자 ±1 · 글 · 꼴) → 되돌림 → 판정 1(정규 모델 같음 · rev B1 과 같은 정규화).
 * 끝에 표: 출처별 바꿈/거절/실패 · 거절 이유 분포(자리 앞머리 걷음 · 모델당 한 번) · 실패는 줄마다 이유. 실패 0 이어야 초록.
 * C2 판정 3(산출 동등) — 무작위 500 을 시드 섞음으로 돌며 «바뀌는» 것 20 표본: 실앱 PNG 내보내기(gf-convert-out 과 같은 손) 픽셀 차 · 0 아닌 것은 이유 줄.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-corpus.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { bootApp } = require('./_root-harness.js');

/* ① 픽스처 — 여는 괄호에서 짝 닫는 괄호까지(문자열·템플릿 안 괄호는 건너뜀) · 첫 인자가 «{» 로 시작하고 빈 맥락에서 값이 되면 모델 */
function fixtureModels() {
  const dir = __dirname, out = [], seen = new Set();
  let calls = 0, notLiteral = 0;
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.spec.js') && n !== path.basename(__filename))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const re = /\b(?:addGridBlock|makeGridBlock)\(/g;
    for (let m; (m = re.exec(src));) {
      calls++;
      let i = re.lastIndex, depth = 1, q = null;
      for (; i < src.length && depth; i++) {
        const ch = src[i];
        if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
        if (ch === '"' || ch === "'" || ch === '`') q = ch; else if ('([{'.includes(ch)) depth++; else if (')]}'.includes(ch)) depth--;
      }
      const arg = src.slice(re.lastIndex, i - 1).trim();
      let v = null;
      if (arg.startsWith('{')) { try { v = vm.runInNewContext(`(${arg})`, {}, { timeout: 50 }); } catch (_) { v = null; } }
      if (!v || !Array.isArray(v.cols)) { notLiteral++; continue; }
      const key = JSON.stringify(v);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ src: '픽스처', name: `${f}:${src.slice(0, m.index).split('\n').length}`, opts: JSON.parse(key), ds: {} });
    }
  }
  return { models: out, calls, notLiteral };
}

/* ③ 무작위 — mulberry32 시드 고정(같은 500이 늘 나온다) */
function randomModels(n, seed) {
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (a) => a[Math.floor(rnd() * a.length)], p = (x) => rnd() < x;
  const ROLES = ['label', 'h1', 'h2', 'h3', 'body', 'caption'], COLORS = ['#ff0000', '#123456', '#888888', '#00aa55'];
  const WORDS = ['가나다', '본문 글', '짧은', '조금 더 긴 줄 글자', 'AB 12', '제목'];
  /* ★저장 꼴 그대로(261126 훑기): 렌더러 _GRID_BG_IMG_RE 는 따옴표·괄호·<>·공백 든 값을 «안 그린다» — 앞 판 svg utf8 꼴은 헛꼴(거절만 부풀림) → base64 1×1 PNG */
  const IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const okLine = () => {
    const k = rnd();
    if (k < 0.12) return { type: 'gap', height: int(0, 40), ...(p(0.2) ? { marginTop: int(0, 20) } : {}) };
    if (k < 0.24) {
      const d = { type: 'divider' };
      if (p(0.7)) d.height = int(1, 40);
      if (p(0.5)) d.color = pick(COLORS);
      if (p(0.6)) d.widthPct = int(5, 100);
      if (p(0.5)) d.align = pick(['left', 'center', 'right']);
      if (p(0.3)) d.marginTop = p(0.15) ? 'auto' : int(0, 30);
      return d;
    }
    const t = { type: pick(ROLES), text: pick(WORDS) };
    if (p(0.3)) t.marginTop = p(0.1) ? 'auto' : int(0, 24);
    if (p(0.25)) t.color = pick(COLORS);
    if (p(0.2)) t.align = pick(['left', 'center', 'right']);
    return t;
  };
  const badLine = () => pick([
    () => ({ type: 'graph', items: [{ label: 'a', value: int(0, 100) }] }),
    () => ({ type: 'image', imgSrc: IMG }),
    () => ({ type: pick(ROLES), text: '배지', bg: pick(COLORS) }),
    () => ({ type: 'duo', cols: [{ width: 1, lines: [okLine()] }, { width: 1, lines: [{ type: 'duo', cols: [{ width: 1, lines: [okLine()] }] }] }] }),
  ])();
  const deco = () => { const o = {}; if (p(0.3)) o.bg = pick(COLORS); if (p(0.3)) o.padding = int(0, 24); if (p(0.05)) { const n = int(0, 24); o.padSides = [n, n, n, n]; } if (p(0.04)) o.bgFit = pick(['cover', 'contain']); if (p(0.25)) o.align = pick(['left', 'center', 'right']); if (p(0.2)) o.valign = pick(['top', 'middle', 'bottom']); if (p(0.15)) o.radius = int(0, 16); return o; };
  const lines = () => Array.from({ length: int(0, 3) }, okLine);
  const out = [];
  for (let i = 0; i < n; i++) {
    const C = int(1, 8), R = int(1, Math.max(1, Math.min(8, Math.floor(24 / C))));
    const opts = {
      cols: Array.from({ length: C }, () => ({ width: int(1, 3), ...deco(), lines: lines() })),
      rows: Array.from({ length: R }, () => ({ height: p(0.6) ? 'auto' : int(40, 200) })),
      cells: Array.from({ length: R }, (_, r) => Array.from({ length: C }, () => ({ ...deco(), ...(r > 0 ? { lines: lines() } : {}) }))),
      gap: int(0, 40),
    };
    const ds = {};
    if (p(0.4)) ds.rowGap = String(int(0, 40));
    if (p(0.4)) ds.colGap = String(int(0, 40));
    if (p(0.3)) ds.cellPadY = String(int(0, 12));
    if (p(0.3)) ds.valign = pick(['top', 'middle', 'bottom']);
    const merges = [];
    for (let k = int(0, 2); k > 0; k--) { const r = int(0, R - 1), c = int(0, C - 1); merges.push({ r, c, rs: int(1, R - r), cs: int(1, C - c) }); }
    if (merges.length) ds.merges = JSON.stringify(merges);
    /* 바꿀 수 있는 저장 꼴(옛 grid-block 이 dataset 에 쓰는 그대로 — updateGridBlock 꼴): 칸 사이 줄 «경계 목록» · 칸 테두리 · 외곽선 네 변 */
    for (const ax of ['col', 'row']) if (p(0.15)) {
      const n = (ax === 'col' ? C : R) - 1; if (n < 1) continue;
      ds[ax + 'RuleOn'] = Array.from({ length: n }, () => (p(0.7) ? '1' : '0')).join(',');
      ds[ax + 'RuleWidth'] = String(int(1, 8)); ds[ax + 'RuleColor'] = pick(COLORS);
      if (p(0.4)) ds[ax + 'RuleInset'] = String(int(1, 12)); if (p(0.4)) ds[ax + 'RuleSpan'] = 'through';
    }
    if (p(0.12)) { ds.cellBorderWidth = String(int(1, 4)); ds.cellBorderStyle = pick(['solid', 'dashed', 'dotted']); ds.cellBorderColor = pick(COLORS); }
    if (p(0.08)) ds.blockOutline = 'top,right,bottom,left';
    if (p(0.4)) {   // 거절감 1~2개
      for (let k = int(1, 2); k > 0; k--) {
        pick([
          () => { const c = int(0, C - 1); opts.cols[c].lines.push(badLine()); },
          () => { if (R > 1) opts.cells[int(1, R - 1)][int(0, C - 1)].lines.push(badLine()); else opts.cols[0].lines.push(badLine()); },
          () => { ds.colGap = String(-int(1, 20)); },
          () => { ds.colRuleOn = Array.from({ length: Math.max(1, C - 1) }, () => '1').join(','); },   // 옛 «경계 목록» 꼴('1,1,…' · 앞 판의 JSON [true…] 는 렌더러가 안 읽어 줄 없음이었다 · rnd 부름 수 같음)
          () => { ds.cellBorderWidth = '1'; },
          () => { opts.cells[0][0].bgImg = IMG; },
          () => { opts.cols[0].padSides = [1, 2, 3, 4]; },
          () => { ds.blockBgOn = '1'; ds.blockBgColor = pick(COLORS); },   // 저장 꼴 «1»(렌더러 on: === '1')
          () => { ds.blockOutline = 'top,bottom'; },                        // 외곽선 일부 변
          () => { ds.cellBorderWidth = '2'; ds.cellBorderEdges = 'top,vsep'; },   // 구분선 모드
          () => { ds.cellBorderWidth = '2'; ds.rowGap = '0'; ds.colGap = '0'; },  // 간격 0 맞닿은 선
          () => { ds.colRuleOn = '1'; ds.colRuleWidth = String(int(21, 40)); },   // 새 칸 선 상한 넘음
        ])();
      }
    }
    out.push({ src: '무작위', name: `seed${seed}#${i}`, opts, ds });
  }
  return out;
}

/* 페이지 안 판 — 모델 하나를 옛으로 그리고 바꾸고 재고 되돌린다. 반환 { state:'ok'|'refused'|'fail'|'oldfail', why[] } */
/* ★기대 바뀜(지디 261211 SIDE43 ⑵ · 현빈 12688 cdfc00d40 빈 칸 최소 14→40 → 12785 9ddcbbdb5 «빈 칸만 72 · 글 든 칸 = 내용 높이»):
   변환된 새 그리드의 «빈 칸»은 새 기본 최소(--fg-cell-min 72)로 큰 것이 맞음(변환기 = 우클릭·관리자 입구만 · 로드 때 0 = 새 블럭 = 새 기본 · frame-grid-convert.js:4·:599)
   → 판정 2·3 재기 전: ① 빈 칸이 정말 그 최소 이상인지 따로 잼(빨강 = «빈 칸 최소 안 먹음») ② 새 호스트 --fg-cell-min 을 옛 빈 칸 바닥(grid-block.js GRID_EMPTY_CELL_MIN_H 14)으로 되돌려
   «정한 차이(빈 칸 h + 그 아래 밀림)»만 걷고 나머지 겉(글 든 칸·줄·선·외곽선)은 옛과 같아야 — 글 든 칸 기대 손 0 */
const MINFIX_SRC = `(host) => {
  const min = parseFloat(getComputedStyle(host).getPropertyValue('--fg-cell-min')) || 0;
  const emp = [...host.querySelectorAll(':scope > [data-grid-cell="true"]')].filter((k) => !k.querySelector(':scope > :not(.drop-indicator)'));
  const low = emp.filter((k) => k.offsetHeight < min - 1).map((k) => k.dataset.gr + ',' + k.dataset.gc + ' h ' + k.offsetHeight);
  host.style.setProperty('--fg-cell-min', '14px');
  window.frameGridLinesSyncAll?.(host.parentElement);   // 칸 사이 줄(.fg-lines 파생 층)도 되돌린 바닥으로 다시 그림(앱 로드 길과 같은 부름 · save-load.js)
  return { min, empty: emp.length, low };
}`;
const RUN_SRC = `async (list) => {
  const sec = document.querySelector('#canvas .section-block');
  const K = ['align', 'valign', 'bg', 'padding', 'radius', 'padSides', 'bgFit', 'bgPos'];
  const norm = (b) => { const m = window.getGridModel(b), ds = b.dataset, g = Number(ds.gap ?? 24);
    return { cols: m.cols.map((c) => Number(c.width) || 1), rows: m.rows.map((r) => (r.height === 'auto' || r.height == null ? 'auto' : Number(r.height))),
      cells: m.cells.map((row, r) => row.map((cell, c) => { const o = { lines: JSON.parse(JSON.stringify(cell.lines || [])) }; for (const k of K) { const v = cell[k] !== undefined ? cell[k] : m.cols[c][k]; if (v !== undefined) o[k] = v; } return o; })),
      lineKeys: ['cellBorderWidth', 'cellBorderStyle', 'cellBorderColor', 'cellBorderEdges', 'colRuleOn', 'colRuleWidth', 'colRuleColor', 'colRuleInset', 'colRuleSpan', 'rowRuleOn', 'rowRuleWidth', 'rowRuleColor', 'rowRuleInset', 'rowRuleSpan', 'blockOutline', 'blockBgOn'].map((k) => ds[k] ?? null),
      merges: window.gridMerges(b, m.rows.length, m.cols.length).map(({ r, c, rs, cs }) => ({ r, c, rs, cs })).sort((x, y) => x.r - y.r || x.c - y.c), valign: ds.valign || 'top', cellPadY: Number(ds.cellPadY || 0), rowGap: Number(ds.rowGap ?? g), colGap: Number(ds.colGap ?? g) }; };
  const bdOf = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].map((q) => s['border' + q + 'Width'] + ' ' + s['border' + q + 'Style'] + ' ' + s['border' + q + 'Color']).join(' | '); };
  const snap = (root, cellSel, lineSel, rc) => {
    const B = root.getBoundingClientRect(), z = B.width / root.offsetWidth;
    const rr = (e) => { const r = e.getBoundingClientRect(); return [(r.left - B.left) / z - root.clientLeft, (r.top - B.top) / z - root.clientTop, r.width / z, r.height / z].map(Math.round); };   // 바깥 = 옛 .grd-inner(테두리 없음) ↔ 새 호스트(외곽선 테두리 안쪽부터)
    const sty = (e) => { const s = getComputedStyle(e); return [s.fontSize, s.fontWeight, s.color, s.lineHeight, s.textAlign].join(' '); };
    return [...root.querySelectorAll(cellSel)].map((k) => ({ rc: rc(k), box: rr(k), bd: bdOf(k),
      lines: [...k.querySelectorAll(lineSel)].map((e) => { const t = e.matches('.grd-gap, .gap-block') ? 'gap' : e.matches('.grd-divider, hr') ? 'dv' : e.matches('.grd-img-frame, .asset-block') ? 'img' : 'txt';   // img = 이미지 2조각 ㉠(옛 틀 ↔ 칸 안 에셋 · 상자로 견줌)
        return { t, box: rr(e), text: t === 'txt' && e.dataset.isPlaceholder !== 'true' ? e.textContent : '', sty: t === 'txt' ? sty(e) : t === 'dv' ? getComputedStyle(e)[e.tagName === 'HR' ? 'borderTopColor' : 'backgroundColor'] : '' }; }) }))
      .sort((a, b) => a.rc[0] - b.rc[0] || a.rc[1] - b.rc[1]);
  };
  const diff = (o, n) => {
    const bad = [], near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
    if (o.length !== n.length) return ['칸 수 ' + o.length + ' ≠ ' + n.length];
    o.forEach((k, i) => { const m = n[i];
      if (String(k.rc) !== String(m.rc)) bad.push('칸 차례 ' + k.rc + ' ≠ ' + m.rc);
      if (!near(k.box, m.box)) bad.push('칸 ' + k.rc + ' 상자 ' + k.box + ' ≠ ' + m.box);
      if (k.bd !== m.bd) bad.push('칸 ' + k.rc + ' 테두리 ' + k.bd + ' ≠ ' + m.bd);
      if (k.lines.length !== m.lines.length) return bad.push('칸 ' + k.rc + ' 줄 수 ' + k.lines.length + ' ≠ ' + m.lines.length);
      k.lines.forEach((l, j) => { const q = m.lines[j];
        if (l.t !== q.t) bad.push('칸 ' + k.rc + ' 줄 ' + j + ' 종류 ' + l.t + ' ≠ ' + q.t);
        if (!near(l.box, q.box)) bad.push('칸 ' + k.rc + ' 줄 ' + j + '(' + l.t + ') 상자 ' + l.box + ' ≠ ' + q.box);
        if (l.text !== q.text) bad.push('칸 ' + k.rc + ' 줄 ' + j + ' 글 «' + l.text + '» ≠ «' + q.text + '»');
        if (l.sty !== q.sty) bad.push('칸 ' + k.rc + ' 줄 ' + j + ' 꼴 ' + l.sty + ' ≠ ' + q.sty); }); });
    return bad;
  };
  const firstDiff = (a, b, at = '') => {
    if (JSON.stringify(a) === JSON.stringify(b)) return null;
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = firstDiff(a[k], b[k], at + '.' + k); if (d) return d; }
    }
    return at + ' ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b);
  };
  const P = ['display', 'height', 'minHeight', 'gridTemplateRows', 'gridRow', 'alignSelf', 'paddingTop', 'wordBreak', 'overflowWrap', 'whiteSpace', 'letterSpacing', 'fontFamily', 'width', 'lineHeight', 'fontSize'];
  const cs = (e) => e ? Object.fromEntries(P.map((k) => [k, getComputedStyle(e)[k]])) : null;
  const out = [];
  for (const it of list) {
    sec.querySelectorAll('.row, .frame-block').forEach((e) => e.remove());
    window.deselectAll(); window.selectSection(sec);
    let block;
    try {
      ({ block } = window.addGridBlock(it.opts));
      Object.assign(block.dataset, it.ds);
      window.renderGridBlock(block);
    } catch (e) { out.push({ state: 'oldfail', why: ['옛 렌더 던짐: ' + (e && e.message)] }); continue; }
    if (!block || !block.querySelector(':scope > .grd-inner')) { out.push({ state: 'oldfail', why: ['옛 렌더 없음'] }); continue; }
    const n0 = norm(block), s0 = snap(block.querySelector('.grd-inner'), ':scope > .grd-cell', ':scope > [data-line]', (k) => [+k.dataset.r, +k.dataset.c]);
    const html0 = block.outerHTML;
    const rules0 = (() => { const O = block.getBoundingClientRect(), z = O.width / block.offsetWidth;
      return [...block.querySelectorAll('.grd-crule, .grd-rrule')].map((e) => { const r = e.getBoundingClientRect(); return [(r.left - O.left) / z, (r.top - O.top) / z, r.width / z, r.height / z].map(Math.round).concat(getComputedStyle(e).backgroundColor); }).sort((a, b) => a[0] - b[0] || a[1] - b[1]); })();
    const out0 = bdOf(block);
    const oldCs = it.probe ? [...block.querySelectorAll('[data-line]')].map((e) => e.className + ':' + JSON.stringify(cs(e))).join(' ; ') : '';
    let r;
    try { r = window.gfConvertGridToFrame(block); } catch (e) { out.push({ state: 'fail', why: ['변환 던짐: ' + (e && e.message)] }); continue; }
    if (!r.ok) {
      const why = r.why || [];
      if (!why.length) out.push({ state: 'fail', why: ['거절인데 이유 없음'] });
      else if (!block.isConnected || block.outerHTML !== html0) out.push({ state: 'fail', why: ['거절인데 옛 블럭이 바뀜', ...why] });
      else out.push({ state: 'refused', why });
      continue;
    }
    const mf = (0, eval)(window.__MINFIX)(r.host);   // ★위 MINFIX_SRC — 빈 칸 72 따로 잼 · 옛 바닥으로 되돌린 뒤 판정 2
    if (mf.min < 72 || mf.low.length) { out.push({ state: 'fail', why: ['빈 칸 새 최소 안 먹음 --fg-cell-min ' + mf.min + ' · 낮은 빈 칸 ' + mf.low.join(' / ')] }); continue; }
    const s1 = snap(r.host, ':scope > [data-grid-cell="true"]', '.gap-block, .text-block [class^="tb-"], .divider-block > hr, .asset-block', (k) => [+k.dataset.gr, +k.dataset.gc]);
    const bad = diff(s0, s1).map((x) => '판정2 ' + x);
    {   // 칸 사이 줄(옛 .grd-crule/.grd-rrule ↔ 새 .fg-lines > i) · 외곽선(옛 블럭 ↔ 새 호스트 네 변) — 바깥 상자 기준
      const mergeSegs = (a) => { const out = []; for (const r of a.slice().sort((p, q) => (p[2] > p[3]) - (q[2] > q[3]) || p[4].localeCompare(q[4]) || (p[2] > p[3] ? p[1] - q[1] || p[0] - q[0] : p[0] - q[0] || p[1] - q[1]))) { const l = out[out.length - 1], hz = r[2] > r[3]; if (l && (l[2] > l[3]) === hz && l[4] === r[4] && (hz ? Math.abs(l[1] - r[1]) <= 1 && Math.abs(l[3] - r[3]) <= 1 && r[0] <= l[0] + l[2] + 1 : Math.abs(l[0] - r[0]) <= 1 && Math.abs(l[2] - r[2]) <= 1 && r[1] <= l[1] + l[3] + 1)) { if (hz) l[2] = Math.max(l[0] + l[2], r[0] + r[2]) - l[0]; else l[3] = Math.max(l[1] + l[3], r[1] + r[3]) - l[1]; } else out.push(r.slice()); } return out; };   // 옛 통짜 = 칸마다 div 여럿(맞닿음) ↔ 새 = 이은 선 하나 — 맞닿은 같은 선을 이어 붙여 «덮은 자리»로 견준다
      const rects = (outer, sel) => { const O = outer.getBoundingClientRect(), z = O.width / outer.offsetWidth;
        return mergeSegs([...outer.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return [(r.left - O.left) / z, (r.top - O.top) / z, r.width / z, r.height / z].map(Math.round).concat(getComputedStyle(e).backgroundColor); })).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
      const ro = mergeSegs(rules0).sort((a, b) => a[0] - b[0] || a[1] - b[1]), rn = rects(r.host, ':scope > .fg-lines > i');
      if (ro.length !== rn.length) bad.push('판정2 칸 사이 줄 수 ' + ro.length + ' ≠ ' + rn.length);
      else ro.forEach((a, i) => { const b = rn[i]; if (a.slice(0, 4).some((v, j) => Math.abs(v - b[j]) > 1) || a[4] !== b[4]) bad.push('판정2 칸 사이 줄 ' + i + ' ' + a + ' ≠ ' + b); });
      if (out0 !== bdOf(r.host)) bad.push('판정2 외곽선 ' + out0 + ' ≠ ' + bdOf(r.host));
    }
    if (it.probe && bad.length) {   // GF_ONLY 로 고른 모델만 — 첫 어긋난 칸의 옛/새 꼴
      const m = /칸 (\d+),(\d+)/.exec(bad[0]), [pr, pc] = m ? [m[1], m[2]] : ["0", "0"];
      bad.push('PROBE old-html ' + html0.slice(0, 1500));
      bad.push('PROBE old-lines ' + oldCs);
      const nc = [...document.querySelectorAll('[data-grid-cell="true"]')].find((e) => e.dataset.gr === pr && e.dataset.gc === pc);
      bad.push('PROBE new-cell ' + (nc ? nc.style.cssText + ' | ' + JSON.stringify(cs(nc)) + ' | kids ' + [...nc.querySelectorAll('[class^="tb-"], .gap-block, hr')].map((e) => e.className + ':' + JSON.stringify(cs(e))).join(' ; ') : '없음'));
      bad.push('PROBE new-host ' + JSON.stringify(cs(nc && nc.parentElement)));
    }
    let back;
    try { back = window.gfConvertFrameToGrid(r.host); } catch (e) { back = { ok: false, why: ['되돌림 던짐: ' + (e && e.message)] }; }
    if (!back.ok) bad.push('되돌림 거절: ' + (back.why || []).join(' · '));
    else { const d = firstDiff(n0, norm(back.block)); if (d) bad.push('판정1 모델' + d); }
    out.push(bad.length ? { state: 'fail', why: bad } : { state: 'ok', why: [] });
    window.clearHistory?.();
  }
  return out;
}`;

test('C1 말뭉치 — 픽스처 · ifg 2×4(그대로/키 뺌) · 무작위 500 : 바뀐 것은 판정 1·2 통과 · 거절은 이유 + 옛 블럭 무변 · 표', async ({ page }, info) => {
  test.setTimeout(15 * 60 * 1000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    /* 옛 빈 칸 편집 안내문(«+ 내용 추가» · #canvas 한정 ::before)은 산출물에 안 나가고 새 칸엔 짝이 없다 — 판정 2 자에서 뺀다.
       빈 줄 안내(옛 ::before 한 줄 ↔ 새 글 블럭 placeholder 한 줄)는 둘 다 한 줄이라 그대로 두고 글만 «»로 견준다(아래 snap) */
    const st = document.createElement('style'); st.textContent = '#canvas .grid-block .grd-cell-empty::before { content: none !important; }'; document.head.appendChild(st);
  });
  const fx = fixtureModels();
  const ifg = await page.evaluate(async () => {
    const { ifgBuildOpts, GRID_IFG_PRESETS } = await import('/js/blocks/grid-infographic.js');
    const out = [];
    for (const key of Object.keys(GRID_IFG_PRESETS)) for (let n = 1; n <= 4; n++) {
      const o = ifgBuildOpts([{ title: '제목', desc: '설명' }], n, 2, key);
      out.push({ src: 'ifg', name: `${key}×${n}`, opts: o, ds: {} });
      const bare = JSON.parse(JSON.stringify(o)); delete bare.ifgPreset;
      out.push({ src: 'ifg(키 뺌)', name: `${key}×${n}`, opts: bare, ds: {} });
    }
    return out;
  });
  /* 손 모델 — 무작위가 안 만드는 꼴(무작위 순서를 흔들지 않으려 따로): 네 변 같은 padSides(PAD4 · 열·칸 둘 다) */
  const hand = [{ src: '손', name: 'padSides 네 변 같음', ds: {}, opts: { cols: [{ width: 1, padSides: [10, 10, 10, 10], bg: '#eeeeee', lines: [{ type: 'h2', text: '열 값' }] }, { width: 1, lines: [{ type: 'body', text: '둘째' }] }],
    rows: [{ height: 'auto' }, { height: 80 }], cells: [[{}, {}], [{ lines: [{ type: 'body', text: '셋' }] }, { padSides: [24, 24, 24, 24], bg: '#123456', lines: [{ type: 'caption', text: '칸 값' }] }]], gap: 12 } }];
  let all = [...fx.models, ...ifg, ...hand, ...randomModels(500, 261126)];
  const only = (process.env.GF_ONLY || '').split(',').filter(Boolean);   // 조사용 — 이름 몇 개만 돌리고 꼴을 쏟는다
  if (only.length) all = all.filter((m) => only.includes(m.name)).map((m) => ({ ...m, probe: true }));
  const res = [];
  const CHUNK = 40;   // 한 page.evaluate 에 실을 모델 수
  for (let i = 0; i < all.length; i += CHUNK) {
    const chunk = all.slice(i, i + CHUNK);
    const r = await page.evaluate(({ src, mfx, list }) => { window.__MINFIX = mfx; return (0, eval)(src)(list); }, { src: RUN_SRC, mfx: MINFIX_SRC, list: chunk.map((m) => ({ opts: m.opts, ds: m.ds, probe: m.probe })) });
    r.forEach((x, j) => res.push({ ...chunk[j], ...x }));
  }
  /* 표 */
  const srcs = [...new Set(res.map((x) => x.src))];
  const L = [`# gf-convert 말뭉치 — ${new Date().toISOString().slice(0, 10)}`, '',
    `픽스처: addGridBlock/makeGridBlock 부름 ${fx.calls} · 글자 그대로 아님(변수 낌) ${fx.notLiteral} · 중복 뺀 모델 ${fx.models.length} · updateGridBlock(부분 패치)은 모델이 아니라 뺌`, '',
    '| 출처 | 모델 | 바꿈(판정 1·2 통과) | 거절 | 실패 | 옛 렌더 실패 |', '|---|---|---|---|---|---|'];
  for (const s of srcs) { const g = res.filter((x) => x.src === s), c = (st) => g.filter((x) => x.state === st).length; L.push(`| ${s} | ${g.length} | ${c('ok')} | ${c('refused')} | ${c('fail')} | ${c('oldfail')} |`); }
  const strip = (w) => w.replace(/^칸 \d+·\d+ (블럭 \d+: |줄 \d+: )?/, '').replace(/«[^»]*»/g, '«…»');
  const dist = {};
  for (const x of res.filter((y) => y.state === 'refused')) for (const w of new Set(x.why.map(strip))) { (dist[w] ||= {}); dist[w][x.src] = (dist[w][x.src] || 0) + 1; }
  L.push('', '## 거절 이유 분포(모델당 한 번 · 한 모델이 이유 여럿이면 여럿에 셈)', '', `| 이유 | ${srcs.join(' | ')} | 합 |`, `|---|${srcs.map(() => '---|').join('')}---|`);
  for (const [w, by] of Object.entries(dist).sort((a, b) => Object.values(b[1]).reduce((p, q) => p + q, 0) - Object.values(a[1]).reduce((p, q) => p + q, 0))) {
    L.push(`| ${w} | ${srcs.map((s) => by[s] || 0).join(' | ')} | ${Object.values(by).reduce((p, q) => p + q, 0)} |`);
  }
  const fails = res.filter((x) => x.state === 'fail' || x.state === 'oldfail');
  L.push('', `## 실패 ${fails.length}`, '');
  for (const x of fails) for (const w of x.why.slice(0, only.length ? 99 : 6)) L.push(`- ${x.src} ${x.name} — ${w}`);
  const md = L.join('\n');
  fs.writeFileSync(info.outputPath('gf-corpus-report.md'), md);
  console.log(md);
  expect(res.filter((x) => x.state === 'ok').length, '바뀐 모델이 있어야 판이 뭘 본다').toBeGreaterThan(50);
  expect(fails.map((x) => `${x.src} ${x.name} — ${x.why[0]}`)).toEqual([]);
  expect(errs).toEqual([]);
});

/* ── C2 판정 3 표본 — 내보내기 PNG 픽셀 차(어느 채널 > 48) · gf-convert-out 과 같은 CDP 캡처 · 문턱도 같은 값 ── */
const PX_MAX = 0.0005;
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) }); });
}
const PNG_SRC = `async (key) => {
  window.deselectAll?.();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const url = await window.exportSection(document.querySelector('#canvas .section-block'), 'png', 860, { returnDataUrl: true });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode();
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  (window.__px ||= {})[key] = g.getImageData(0, 0, im.width, im.height).data;
  (window.__url ||= {})[key] = url;
  return { w: im.width, h: im.height };
}`;

test('C2 판정 3 표본 — 무작위 중 바뀌는 20(시드 섞음) · PNG 픽셀 차 ≤ 문턱 · 0 아닌 것은 이유', async ({ page }, info) => {
  test.setTimeout(15 * 60 * 1000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  await installCdpCapture(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
  });
  const pool = randomModels(500, 261126);
  let s = 20261126 >>> 0;   // 표본 순서 — 시드 고정 섞음(Fisher-Yates)
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const rows = [];
  let tried = 0;
  for (const m of pool) {
    if (rows.length >= 20) break;
    tried++;
    const ok = await page.evaluate(({ opts, ds }) => {
      const sec = document.querySelector('#canvas .section-block');
      sec.querySelectorAll('.row, .frame-block').forEach((e) => e.remove());
      window.deselectAll(); window.selectSection(sec);
      const { block } = window.addGridBlock(opts); Object.assign(block.dataset, ds); window.renderGridBlock(block);
      window.__blk = block;
      return !!window.gfPlanFromLegacy(window.getGridModel(block), { ...block.dataset }, { childCount: 0 }).plan;
    }, { opts: m.opts, ds: m.ds });
    if (!ok) continue;
    const a = await page.evaluate(({ src }) => (0, eval)(src)('a'), { src: PNG_SRC });
    const conv = await page.evaluate(() => { const r = window.gfConvertGridToFrame(window.__blk); return r.ok || (r.why || []).join(' · '); });
    if (conv !== true) { rows.push({ name: m.name, why: '변환 거절(판 통과인데): ' + conv }); continue; }
    const mf = await page.evaluate((src) => { const h = [...document.querySelectorAll('#canvas .section-block .frame-block')].find((e) => window.isFrameGridHost?.(e)); return h ? (0, eval)(src)(h) : null; }, MINFIX_SRC);   // ★MINFIX_SRC — 빈 칸 72 따로 · 옛 바닥으로 되돌린 뒤 PNG
    if (!mf || mf.min < 72 || mf.low.length) { rows.push({ name: m.name, why: '빈 칸 새 최소 안 먹음 ' + JSON.stringify(mf) }); continue; }
    const b = await page.evaluate(({ src }) => (0, eval)(src)('b'), { src: PNG_SRC });
    if (a.err || b.err) { rows.push({ name: m.name, why: '내보내기 실패 ' + (a.err || b.err) }); continue; }
    if (a.w !== b.w || a.h !== b.h) { rows.push({ name: m.name, w: a.w, h: a.h, why: `크기 ${a.w}×${a.h} ≠ ${b.w}×${b.h}` }); continue; }
    const d = await page.evaluate(() => { const A = window.__px.a, B = window.__px.b; let bad = 0;
      for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) > 48 || Math.abs(A[i + 1] - B[i + 1]) > 48 || Math.abs(A[i + 2] - B[i + 2]) > 48) bad++;
      return { bad }; });
    if (d.bad && process.env.GF_PNG_DUMP) {   // 조사용 — 옛/새 PNG 를 결과 폴더에
      const u = await page.evaluate(() => [window.__url.a, window.__url.b]);
      u.forEach((x, k) => fs.writeFileSync(info.outputPath(`${m.name.replace('#', '_')}-${'ab'[k]}.png`), Buffer.from(x.split(',')[1], 'base64')));
    }
    rows.push({ name: m.name, w: a.w, h: a.h, bad: d.bad, why: d.bad ? `다른 픽셀 ${d.bad} = ${(100 * d.bad / (a.w * a.h)).toFixed(3)}%` : '' });
  }
  const L = ['# gf-convert 판정 3 표본(PNG)', '', `무작위 500 시드 섞음 → 앞에서부터 ${tried} 개를 보아 바뀌는 ${rows.length} 개`, '', '| 표본 | 크기 | 다른 픽셀 | 이유 |', '|---|---|---|---|',
    ...rows.map((r) => `| ${r.name} | ${r.w ? r.w + '×' + r.h : '-'} | ${r.bad ?? '-'} | ${r.why || ''} |`)];
  const md = L.join('\n');
  fs.writeFileSync(info.outputPath('gf-corpus-png.md'), md);
  console.log(md);
  expect(rows.length).toBe(20);
  expect(rows.filter((r) => r.why && !(r.bad !== undefined && r.bad / (r.w * r.h) <= PX_MAX)).map((r) => `${r.name} — ${r.why}`)).toEqual([]);
  expect(errs).toEqual([]);
});
