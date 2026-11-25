/* frame-grid-convert.js — 옛 grid-block ⇄ 프레임 그리드(.frame-block[data-layout="grid"]) 변환기
 *   (시트 «그리드=프레임모드» 7 CONV-FWD · 8 CONV-REV · 9 CONV-MENU · 설계 = PLAN-grid-frame-mode-261123 ③).
 *
 * ★규율(PLAN §0 · D1) — 로드 때 변환 0. 사람이 누르는 입구(우클릭 메뉴 · 관리자 깃발 뒤)만 부른다. 변환 한 번 = ⌘Z 한 번.
 * ★두 겹:
 *   ① 순수 판(node 에서 잰다) — planFromLegacy(옛 모델, dataset, ctx) → { why[], plan } · foldPlan(plan) → 옛 모델.
 *      plan 의 칸 꾸밈 = «칸 값 → 없으면 열 값»을 펼친 것(D3 · 상속 개념 소멸) · 줄 = 옛 줄 객체 그대로(버리는 키 0).
 *   ② DOM 판 — 짓기(옛 블럭 → 호스트)·읽기(호스트 → plan). 줄 꼴은 «옛 렌더러가 그 줄에 박은 인라인 스타일»을 그대로 옮긴다
 *      (역할 기본값 표를 여기 다시 적지 않는다 = 렌더러 한 곳). 되돌림용으로 옛 줄 JSON·옮긴 스타일을 블럭 표식에 남긴다.
 * ★거절(조용한 근사 금지 · PLAN ⑤-4 ②) — 매핑 표에 아직 없는 것은 바꾸지 않고 이유를 돌려준다.
 *   graph 줄 = 거절 고정(D8 · ⑦-4) · divider 줄 = 샤샤 2키(lineWidthPct·lineAlign) 뒤까지 거절(⑦-3) · 나머지는 다음 조각에서 하나씩 연다. */
(function (root) {
  'use strict';
  const TEXT_ROLES = ['label', 'h1', 'h2', 'h3', 'body', 'caption'];
  const DECO = ['align', 'valign', 'bg', 'padding', 'radius'];
  const GAP_DEFAULT = 24;   // grid-block.js GRID_DEFAULTS.gap(옛 렌더러 _gridGaps 의 폴백)
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const num = (v) => (v !== undefined && v !== '' && Number.isFinite(+v) ? +v : null);
  const parse = (s, d) => { try { const v = JSON.parse(s); return v == null ? d : v; } catch (_) { return d; } };

  /* 옛 렌더러 gridMerges 와 같은 거르기 — 정수 · 표 안 · 2칸 이상 · 겹침 없음(앞이 이김). */
  function cleanMerges(raw, R, C) {
    const out = [];
    for (const m of Array.isArray(raw) ? raw : []) {
      if (!m || ![m.r, m.c, m.rs, m.cs].every(Number.isInteger) || m.r < 0 || m.c < 0 || m.rs < 1 || m.cs < 1 || m.r >= R || m.c >= C) continue;
      const g = { r: m.r, c: m.c, rs: Math.min(m.rs, R - m.r), cs: Math.min(m.cs, C - m.c) };
      if (g.rs * g.cs < 2 || out.some((o) => g.r < o.r + o.rs && o.r < g.r + g.rs && g.c < o.c + o.cs && o.c < g.c + g.cs)) continue;
      out.push(g);
    }
    return out;
  }

  /* 줄 하나의 거절 이유(없으면 null). */
  function lineWhy(l) {
    const t = (l && l.type) || 'body';
    if (t === 'graph') return '막대 그래프 줄(graph-block 과 모양이 달라 바꾸지 않아요)';
    if (t === 'duo') return '나란히 두 칸 줄(중첩 그리드 · 다음 조각)';
    if (t === 'divider') return '구분선 줄(구분선 블럭 %너비·정렬 키가 들어온 뒤)';
    if (t === 'image') return '이미지 줄(다음 조각)';
    if (t === 'gap') return null;
    if (!TEXT_ROLES.includes(t)) return `모르는 줄 종류 «${t}»`;
    if (typeof l.bg === 'string' && l.bg.trim()) return '배지 줄(배경 칩 · 다음 조각)';
    return null;
  }

  /** 옛 모델 → 계획. model = getGridModel(block) · ds = block.dataset(평범한 객체로 줘도 됨) · ctx = { childCount }.
   *  반환 { why: [거절 이유…], plan|null }. why 가 비어야 plan 이 있다. */
  function planFromLegacy(model, ds, ctx) {
    ds = ds || {}; ctx = ctx || {};
    const why = [];
    const cols = model.cols || [], rows = model.rows || [];
    const R = rows.length, C = cols.length;
    const legacyGap = num(ds.gap) ?? GAP_DEFAULT;
    const rowGap = num(ds.rowGap) ?? legacyGap, colGap = num(ds.colGap) ?? legacyGap;
    if (rowGap < 0 || colGap < 0) why.push('음수 간격(겹치기 · 다음 조각)');
    if (['colRuleOn', 'rowRuleOn'].some((k) => /true/.test(String(ds[k] || '')))) why.push('칸 사이 줄(칸 선 · 다음 조각)');
    if (num(ds.cellBorderWidth) > 0) why.push('칸 테두리(칸 선 · 다음 조각)');
    if (ds.blockOutline) why.push('블럭 외곽선(칸 선 · 다음 조각)');
    if (ds.blockBgOn === 'true') why.push('블럭 배경(다음 조각)');
    if (ds.ifgPreset) why.push('인포그래픽 프리셋(다음 조각)');
    if (ds.gridWidth || ds.fullBleed === 'true' || ds.overlayBlock === 'true') why.push('그리드 자체 폭·좌우 패딩 제외·떠 있음(다음 조각)');
    if (ctx.childCount > 0) why.push('그리드 밑 블럭(G19 · 다음 조각)');
    const cellPadY = Math.max(0, num(ds.cellPadY) || 0);
    const merges = cleanMerges(parse(ds.merges, []), R, C);
    const covered = (r, c) => merges.some((m) => r >= m.r && r < m.r + m.rs && c >= m.c && c < m.c + m.cs && !(r === m.r && c === m.c));
    const cells = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (covered(r, c)) continue;
      const cell = (model.cells[r] && model.cells[r][c]) || {}, col = cols[c] || {};
      const pick = (k) => (cell[k] !== undefined ? cell[k] : col[k]);
      if (pick('bgImg')) why.push(`칸 ${r + 1}·${c + 1} 배경 그림(다음 조각)`);
      if (Array.isArray(pick('padSides'))) why.push(`칸 ${r + 1}·${c + 1} 변마다 패딩(다음 조각)`);
      const lines = Array.isArray(cell.lines) ? cell.lines : [];
      lines.forEach((l, li) => { const w = lineWhy(l); if (w) why.push(`칸 ${r + 1}·${c + 1} 줄 ${li + 1}: ${w}`); });
      const deco = {};
      for (const k of DECO) { const v = pick(k); if (v !== undefined) deco[k] = v; }
      const m = merges.find((o) => o.r === r && o.c === c);
      cells.push({ r, c, rs: m ? m.rs : 1, cs: m ? m.cs : 1, deco, lines: clone(lines) });
    }
    if (why.length) return { why: [...new Set(why)], plan: null };
    const plan = {
      cols: cols.map((c) => `${Number(c.width) > 0 ? Number(c.width) : 1}fr`),
      rows: rows.map((r) => (r.height === 'auto' || r.height == null ? 'auto' : `${Number(r.height) + 2 * cellPadY}px`)),
      colGap, rowGap, cellPadY, valign: ds.valign || 'top', merges, cells,
    };
    return { why: [], plan };
  }

  /** 계획 → 옛 모델(되돌림 · 열 값은 width 와 행 0 줄만 · 꾸밈은 칸마다). */
  function foldPlan(plan) {
    const R = plan.rows.length, C = plan.cols.length;
    const cols = plan.cols.map((s) => ({ width: parseFloat(s) || 1, lines: [] }));
    const rows = plan.rows.map((s) => ({ height: s === 'auto' ? 'auto' : parseFloat(s) - 2 * (plan.cellPadY || 0) }));
    const cells = Array.from({ length: R }, (_, r) => Array.from({ length: C }, () => (r > 0 ? { lines: [] } : {})));
    for (const k of plan.cells) {
      const o = cells[k.r][k.c];
      for (const d of DECO) if (k.deco[d] !== undefined) o[d] = k.deco[d];
      if (k.r === 0) cols[k.c].lines = clone(k.lines); else o.lines = clone(k.lines);
    }
    return { cols, rows, cells, merges: plan.merges.map((m) => ({ ...m })) };
  }

  const api = { planFromLegacy, foldPlan, TEXT_ROLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) Object.assign(root, { gfPlanFromLegacy: planFromLegacy, gfFoldPlan: foldPlan });
})(typeof window !== 'undefined' ? window : null);
