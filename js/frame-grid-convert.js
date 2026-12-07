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
 *   graph 줄 = 거절 고정(D8 · ⑦-4) · divider 줄 ⇄ 칸 안 divider-block(⑦-3 · 샤샤 10 키 lineWidthPct·lineAlign · 굵기 40) · 나머지는 다음 조각에서 하나씩 연다. */
/* 12800 — 변환 알림의 칸 이름 = 새 그리드 보이는 이름(A•1 · frame-grid.js frameGridCellName) · 창 없는 유닛(gf-convert-plan)에선 옛 꼴 */
const _cn = (r, c) => (typeof globalThis.frameGridCellName === 'function' ? globalThis.frameGridCellName(r, c) : `칸 ${r + 1}·${c + 1}`);
(function (root) {
  'use strict';
  const TEXT_ROLES = ['label', 'h1', 'h2', 'h3', 'body', 'caption'];
  const DECO = ['align', 'valign', 'bg', 'padding', 'radius', 'padSides', 'bgFit', 'bgPos', 'bgImg'];   // 렌더러 칸 필드 명부(GRID_CELL_FIELDS) − lines · bgImg = 이미지 1조각(auto 행 · 칸 프레임 Fill 이미지)
  const CELL_BORDER_KEYS = ['cellBorderWidth', 'cellBorderStyle', 'cellBorderColor', 'cellBorderEdges'];   // 옛 블럭 dataset 그대로 실어 되돌린다
  const RULE_KEYS = ['colRuleOn', 'colRuleWidth', 'colRuleColor', 'colRuleInset', 'colRuleSpan', 'rowRuleOn', 'rowRuleWidth', 'rowRuleColor', 'rowRuleInset', 'rowRuleSpan'];
  const ANIM_KEYS = ['animFx', 'animStep', 'animGif', 'animGifGrow'];   // 그리드 GIF 효과(신호등 grid-step.js) — 15 GRIDSTEP 뒤 프레임 그리드 호스트도 같은 키로 돈다(animation-engine.js _mkOf) ⇒ 호스트로 실어 가고 되돌릴 때 «지금 호스트 값»으로
  const REBUILT = ['type', 'cols', 'rows', 'cells', 'merges', 'gap', 'rowGap', 'colGap', 'valign', 'cellPadY', 'layerName'];   // 되짓기가 계산해 쓰는 블럭 키 — 그 밖 옛 키는 «전부» from.keep 으로 실어 그대로 돌린다(명부식 실음의 구멍 막음 · 저장 꼴 훑기 R8)
  const LINES_W_MAX = 20;   // 새 칸 선 굵기 상한(frame-grid.js _normLines 의 _num(w, 0, 20)) — 넘으면 조여져 그림이 달라진다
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
    if (Array.isArray(l.cols)) return '나란히 두 칸 줄(중첩 그리드 · 다음 조각)';   // 중첩 줄 = 제 cols 를 품은 줄(이름 토큰은 grid-block 정본 상수 · S1)
    if (t === 'image') {   // 이미지 2조각 ㉠ — 사각 줄을 받는다(칸 안 에셋 · 대성 261127) · 빈 자리(체커) = 칸 안 빈 에셋(대성 261203)
      if (l.imgShape === 'circle') return '원형 이미지 줄(다음 조각)';
      const set = (v) => v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v));   // 옛 렌더 cropped 판정과 같은 꼴(grid-block.js:2563 · h > 0 + 크롭 셋 중 하나)
      if (Number(l.height) > 0 && (set(l.imgSizePct) || set(l.imgPosX) || set(l.imgPosY))) return '자른 이미지 줄(크롭 · 다음 조각)';
      return null;
    }
    if (t === 'divider' && l.marginTop === 'auto') return '위 여백 auto 구분선(블럭 padV 8 이 auto 에 더해져 빈 틈 없을 때 8px 커짐 · 다음 조각)';   // 말뭉치 무작위 5 실측
    if (t === 'gap' || t === 'divider') return null;
    if (!TEXT_ROLES.includes(t)) return `모르는 줄 종류 «${t}»`;
    if (typeof l.bg === 'string' && l.bg.trim()) return '배지 줄(배경 칩 · 다음 조각)';
    return null;
  }

  /* 구분선 블럭 dataset(applyDividerStyle 이 읽는 키 전부) · 옛 줄 필드로 가는 넷 — 나머지 키가 지을 때와 다르면 옛 줄에 꼴이 없다(거절). */
  const DVD_KEYS = ['lineColor', 'lineStyle', 'lineWeight', 'padV', 'padH', 'lineDir', 'lineLength', 'lineWidth', 'lineWidthPct', 'lineAlign', 'tickGap', 'tickHeight', 'markerPos', 'markerColor', 'markerSize'];
  const DVD_MAP = { lineWeight: 'height', lineColor: 'color', lineWidthPct: 'widthPct', lineAlign: 'align' };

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
    /* 칸 테두리 → 칸 프레임 Stroke(앱 프레임 stroke = 네 변 한 값 · FigCraft StrokeProps). 네 변을 같게 긋는지는 DOM 이 옛 렌더에서 잰다(ctx.cellBorderUniform — 렌더러 규칙 사본 0).
       ⛔PLAN ③ 표의 «cellBorder* → data-grid-lines» 줄을 갈음(대성 261126 GO): lines 층은 칸 안쪽을 안 먹어 옛 border(내용을 bw 만큼 민다)와 상자가 다르다 — 칸 패딩 +bw 꼼수가 패널에 보이고 간격 0 은 PAD4 2축으로 못 맞춘다. */
    if (num(ds.cellBorderWidth) > 0 && ctx.cellBorderUniform !== true) why.push('칸 테두리 변마다 다름(간격 0 의 맞닿은 선 한 겹 · 구분선 모드 — 칸 프레임 Stroke 는 네 변 한 값 · 다음 조각)');
    const cellBorder = {};
    for (const k of CELL_BORDER_KEYS) if (ds[k] !== undefined) cellBorder[k] = String(ds[k]);
    /* 블럭 외곽선 → 호스트 프레임 Stroke(네 변 한 값) — 옛 외곽선 = 블럭 자기 border(내용을 민다) · lines outer 층은 안 민다(칸 테두리와 같은 까닭). 네 변 같음은 DOM 이 잰다. */
    if (ds.blockOutline !== undefined && ctx.outlineUniform === false) why.push('블럭 외곽선 변 일부(호스트 프레임 Stroke 는 네 변 한 값 · 다음 조각)');
    const legacyOutline = ds.blockOutline !== undefined ? String(ds.blockOutline) : null;    const fxKeys = ['rotation', 'shadow', 'fxKind', 'fxOpacity'].filter((k) => ds[k] !== undefined && ds[k] !== '');
    if (fxKeys.length) why.push(`블럭 꾸밈(${fxKeys.join('·')} · 프레임 모드 호스트에 안 걸림 · 다음 조각)`);   // 리뷰 2 ③ — 블럭 일반 효과 키
    if (ctx.blockStyleExtra && ctx.blockStyleExtra.length) why.push(`블럭 꾸밈(인라인 ${ctx.blockStyleExtra.join('·')} · 렌더러가 안 쓰는 꼴 · 다음 조각)`);
    /* 현빈 13236 105 — 블럭 배경(blockBgOn '1')은 이제 «감싼 바깥 프레임»으로 옮김(아래 G19 감싸기 넓힘) · 옛 거절 걷음 */
    if (ds.ifgPreset) why.push('인포그래픽 프리셋(다음 조각)');
    if (ctx.placeBad && ctx.placeBad.length) why.push(`프레임 안 자리(폭·위치) — 넣을 때 쓰는 꼴 밖(${ctx.placeBad.join(' · ')}) · 다음 조각`);   // 미카사 11A S8
    if ((ds.gridWidth && !ctx.inFrame) || ds.fullBleed === 'true' || ds.overlayBlock === 'true') why.push('그리드 자체 폭·좌우 패딩 제외·떠 있음(다음 조각)');
    const cellPadY = Math.max(0, num(ds.cellPadY) || 0);
    const merges = cleanMerges(parse(ds.merges, []), R, C);
    /* 칸 사이 줄 → 호스트 data-grid-lines col/row(PLAN ③ 표 · 옛도 겹친 층). 켠 경계 = 옛 «경계 목록»('1,0,1') · 굵기·색·들임·통짜 = DOM 이 옛 줄 div 에서 잰 값(ctx.rules · 렌더러 기본값 사본 0). */
    let gridLines = null;
    for (const ax of ['col', 'row']) {
      const n = Math.max(0, (ax === 'col' ? C : R) - 1), parts = String(ds[ax + 'RuleOn'] ?? '').split(',');
      const on = Array.from({ length: n }, (_, i) => String(parts[i] ?? '').trim() === '1');
      if (!on.some(Boolean)) continue;
      const ru = ctx.rules && ctx.rules[ax];
      if (!ru) continue;   // 켠 경계가 전부 합친 칸 안 — 옛도 안 그린다(새 층도 덮인 자리는 안 그림) · 옛 키는 keep 으로 돌아간다
      if (ru.w > LINES_W_MAX) why.push(`칸 사이 줄 굵기 ${LINES_W_MAX} 넘음(새 칸 선 상한 · 다음 조각)`);
      if (ctx.cellBorderOn) why.push('칸 사이 줄 + 칸 테두리 함께(옛 줄은 칸 테두리 안쪽 기준이라 굵기만큼 어긋남 · 다음 조각)');   // 수지 DOM 실측: out 장면 PNG 0.93% · 말뭉치 줄 사각형 어긋남
      if (ru.span === 'cell') for (const m of merges) {   // 옛 = 합친 칸 하나가 제 오른/아래 경계에 줄 하나 · 새 = track 마다 끊김
        const edge = ax === 'col' ? m.c + m.cs - 1 : m.r + m.rs - 1, long = ax === 'col' ? m.rs > 1 : m.cs > 1;
        if (long && edge < n && on[edge]) why.push(`칸 사이 줄 — 여러 ${ax === 'col' ? '행' : '열'} 합친 칸 옆 «칸마다» 경계(옛 = 칸 하나에 한 줄 · 새 = 칸마다 끊김 · 다음 조각)`);
      }
      (gridLines ||= {})[ax] = { on, w: ru.w, color: ru.color, inset: ru.inset, span: ru.span };
    }
    const legacyLines = {};
    for (const k of RULE_KEYS) if (ds[k] !== undefined) legacyLines[k] = String(ds[k]);
    const covered = (r, c) => merges.some((m) => r >= m.r && r < m.r + m.rs && c >= m.c && c < m.c + m.cs && !(r === m.r && c === m.c));
    const cells = [], hidden = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const cell = (model.cells[r] && model.cells[r][c]) || {}, col = cols[c] || {};
      const pick = (k) => (cell[k] !== undefined ? cell[k] : col[k]);
      if (covered(r, c)) {   // 옛 grid 는 가려진 칸 데이터를 들고 있다(병합 풀면 다시 보임) — 그리지 않고 실어 둔다
        if (pick('bgImg')) why.push(`${_cn(r, c)} 숨은 칸 배경 그림(합친 칸 아래 · 숨은 데이터는 꾸밈만 실어 그림이 사라짐 · 다음 조각)`);   // 리뷰 2 ★1
        const deco = {};
        for (const k of DECO) { const v = pick(k); if (v !== undefined) deco[k] = v; }
        hidden.push({ r, c, deco, lines: clone(Array.isArray(cell.lines) ? cell.lines : []) });
        continue;
      }
      const m = merges.find((o) => o.r === r && o.c === c);
      if (pick('bgImg') && rows.slice(r, r + (m ? m.rs : 1)).some((x) => x && x.height !== 'auto' && x.height != null)) why.push(`${_cn(r, c)} 배경 그림 + 고정 높이 행(행이 칸 폭×그림 비율로 자람 grid-block.js E157 · 다음 조각)`);   // 이미지 1조각 — auto 행만 받는다(대성 261127)
      const ps = pick('padSides');   // PAD4 = 2축으로 닫힘(현빈) — 네 변 같으면 패딩 한 값과 같은 그림(옛 렌더가 인라인 padding 으로 그린다 · 칸 꼴로 옮김) · padSides 그대로 실어 되돌린다
      if (Array.isArray(ps) && new Set(ps.map(Number)).size !== 1) why.push(`${_cn(r, c)} 변마다 패딩(네 변이 다름 · 칸 패딩은 2축 · 다음 조각)`);
      const lines = Array.isArray(cell.lines) ? cell.lines : [];
      lines.forEach((l, li) => { const w = lineWhy(l); if (w) why.push(`${_cn(r, c)} 줄 ${li + 1}: ${w}`); });
      const deco = {};
      for (const k of DECO) { const v = pick(k); if (v !== undefined) deco[k] = v; }
      cells.push({ r, c, rs: m ? m.rs : 1, cs: m ? m.cs : 1, deco, lines: clone(lines) });
    }
    if (why.length) return { why: [...new Set(why)], plan: null };
    const plan = {
      cols: cols.map((c) => `${Number(c.width) > 0 ? Number(c.width) : 1}fr`),
      rows: rows.map((r) => (r.height === 'auto' || r.height == null ? 'auto' : `${Number(r.height) + 2 * cellPadY}px`)),
      colGap, rowGap, cellPadY, valign: ds.valign || 'top', merges, cells, hidden, cellBorder, gridLines, legacyLines, legacyOutline,
    };
    return { why: [], plan };
  }

  /** 호스트 서술 → 계획(CONV-REV). h = { cols[], rows[], colGap, rowGap, merges, from, cells:[{r,c,rs,cs,gfCell,styled,kids:[…]}] }
   *  kid = { kind:'text'|'gap'|'frame'|'other', name, gfLine, gfCss, gfHtml, css, html, text, plain, height }
   *    gfHtml = 지을 때 옮긴 innerHTML(안 고쳤나 자) · plain = html 이 text 를 글자로만 넣은 꼴과 같나(DOM 이 잰다 · 이스케이프 사본 0). 반환 { why[], plan(+ds) | null }. */
  function planFromHost(h) {
    const why = [];
    h.cols.forEach((s, i) => { if (!/^\d*\.?\d+fr$/.test(s)) why.push(/px$/.test(s) ? `열 ${i + 1} px 열(옛 그리드는 비율만)` : `열 ${i + 1} 폭 «${s}»`); });
    h.rows.forEach((s, i) => { if (s !== 'auto' && !/^\d*\.?\d+px$/.test(s)) why.push(`행 ${i + 1} 행 높이 «${s}»`); });
    const from = h.from || {};
    const cells = h.cells.map((k) => {
      const at = `${_cn(k.r, k.c)}`;
      const deco = k.gfCell ? parse(k.gfCell, {}) : {};
      if (deco.bgImg === 1) { if (k.bgImg) deco.bgImg = k.bgImg; else delete deco.bgImg; }   // 이미지 1조각 — 원본은 칸 프레임 bgImg(바뀌면 아래 «꾸밈을 바꾼 칸» 이 거절)
      if (!k.gfCell && k.styled) why.push(`${at} 꾸밈 표식 없음(새로 꾸민 칸 · 다음 조각)`);
      if (k.gfCell && k.clip !== 'false') why.push(`${at} 내용 자르기를 켠 칸(옛 칸은 안 자른다)`);
      if (k.gfCell && k.cellCss !== k.gfCellCss) why.push(`${at} 꾸밈을 바꾼 칸(변환 뒤 바뀜 · 옛 값으로 조용히 못 돌린다)`);
      const lines = [];
      (k.kids || []).forEach((d, i) => {
        const w = `${at} 블럭 ${i + 1}`;
        if (d.kind === 'frame') return why.push(`${w}: 칸 안 프레임(깊이 3 · 옛 그리드에 없음)`);
        if (d.kind !== 'text' && d.kind !== 'gap' && d.kind !== 'divider' && d.kind !== 'image') return why.push(`${w}: 옛 줄로 못 옮기는 블럭 «${d.name || '?'}»`);
        const old = d.gfLine ? parse(d.gfLine, null) : null;
        if (d.kind === 'gap') return lines.push(old && d.css === d.gfCss ? old : { type: 'gap', height: Math.max(0, Math.round(num(d.height) || 0)) });
        if (d.kind === 'image') {   // 이미지 2조각 ㉠ — 지을 때 꼴(그림·크기·자리) 그대로면 옛 줄 그대로 · 바뀌면 거절(조용히 옛 그림 0)
          if (!old) return why.push(`${w}: 표식 없는 에셋 블럭(변환 뒤 새로 넣음 · 다음 조각)`);
          if (d.css !== d.gfCss) return why.push(`${w}: 꼴을 바꾼 줄(에셋 그림·크기 · 옛 줄 키로 못 적음)`);
          return lines.push(old);
        }
        if (d.kind === 'divider') {   // 지을 때 찍은 dataset(gfDvd)과 같은 키는 옛 줄 값 그대로 — 바뀐 넷만 옛 필드로
          if (!old) return why.push(`${w}: 표식 없는 구분선 블럭(변환 뒤 새로 넣음 · 다음 조각)`);
          if (d.css !== d.gfCss) return why.push(`${w}: 꼴을 바꾼 줄(구분선 위 여백 · 옛 줄 키로 못 적음)`);
          const s = parse(d.gfDvd, {}), v = d.dvd || {}, same = (q) => (v[q] ?? '') === (s[q] ?? '');
          const odd = DVD_KEYS.filter((q) => !DVD_MAP[q] && !same(q));
          if (odd.length) return why.push(`${w}: 옛 줄에 없는 구분선 꼴(${odd.join('·')})`);
          const l = { ...old };
          if (!same('lineWeight')) l.height = +v.lineWeight;
          if (!same('lineColor')) l.color = v.lineColor;
          if (!same('lineWidthPct')) { if (num(v.lineWidthPct) != null && +v.lineWidthPct < 100) l.widthPct = +v.lineWidthPct; else delete l.widthPct; }
          if (!same('lineAlign')) l.align = v.lineAlign || 'center';   // 키 없음 = 가운데(applyDividerStyle)
          return lines.push(l);
        }
        if (!old) return why.push(`${w}: 표식 없는 글 블럭(변환 뒤 새로 넣음 · 다음 조각)`);
        if (d.css !== d.gfCss) return why.push(`${w}: 꼴을 바꾼 줄(옛 줄 키로 못 적음)`);
        if (d.html === d.gfHtml) return lines.push(old);
        const l = { ...old, text: d.text };
        delete l.textHtml;
        if (!d.plain) l.textHtml = d.html;
        lines.push(l);
      });
      return { r: k.r, c: k.c, rs: k.rs || 1, cs: k.cs || 1, deco, lines };
    });
    if (h.from && h.clip !== 'false') why.push('호스트 내용 자르기를 켬(옛 그리드는 안 자른다)');
    if (h.strays && h.strays.length) why.push(`칸 밖 블럭(호스트 바로 아래 ${h.strays.join('·')} · 옛 그리드에 자리 없음)`);   // 리뷰 1 ⑥
    const hidden = parse(h.hidden, []);
    if (hidden.length) {   // 리뷰 1 ★1 — 숨은 칸(합친 칸 아래 옛 줄)은 변환 때 칸 자리·합침 그대로일 때만 맞는 칸으로 돌아간다
      const moved = h.cells.some((k) => k.gfRc !== `${k.r},${k.c},${k.rs || 1},${k.cs || 1}`);
      const uncovered = hidden.some((x) => x.r >= h.rows.length || x.c >= h.cols.length || !h.cells.some((k) => x.r >= k.r && x.r < k.r + (k.rs || 1) && x.c >= k.c && x.c < k.c + (k.cs || 1) && !(x.r === k.r && x.c === k.c)));
      if (moved || uncovered) why.push('숨은 칸(합친 칸 아래 옛 줄)의 자리가 변환 뒤 바뀜(트랙 옮김·풀기·지움 · 옛 줄을 맞는 칸에 못 돌림)');
    }
    if ((h.gridLines || h.gfLines) && h.gridLines !== h.gfLines) why.push('칸 선을 바꾼 호스트(새 칸 선 모델을 옛 줄 키로 못 적음 · 다음 조각)');
    if (h.gfHostCss !== undefined && h.hostCss !== h.gfHostCss) why.push('호스트 꾸밈을 바꾼(Stroke 등 · 옛 외곽선으로 못 적음)');
    if (why.length) return { why: [...new Set(why)], plan: null };
    const cellPadY = Math.max(0, num(from.cellPadY) || 0);
    const merges = cleanMerges(h.merges, h.rows.length, h.cols.length);
    const plan = { cols: h.cols.slice(), rows: h.rows.slice(), colGap: h.colGap, rowGap: h.rowGap, cellPadY, valign: from.valign || 'top', merges, cells, hidden };
    plan.ds = { valign: plan.valign, cellPadY: String(cellPadY), rowGap: String(h.rowGap), colGap: String(h.colGap), merges: JSON.stringify(merges) };
    plan.ds = { ...(from.keep || {}), ...(from.cellBorder || {}), ...(from.lines || {}), ...(from.outline != null ? { blockOutline: from.outline } : {}), ...plan.ds };
    return { why: [], plan };
  }

  /** 계획 → 옛 모델(되돌림 · 열 값은 width 와 행 0 줄만 · 꾸밈은 칸마다). */
  function foldPlan(plan) {
    const R = plan.rows.length, C = plan.cols.length;
    const cols = plan.cols.map((s) => ({ width: parseFloat(s) || 1, lines: [] }));
    const rows = plan.rows.map((s) => ({ height: s === 'auto' ? 'auto' : Math.max(0, parseFloat(s) - 2 * (plan.cellPadY || 0)) }));   // 리뷰 2 ⑥ 하한 0
    const cells = Array.from({ length: R }, (_, r) => Array.from({ length: C }, () => (r > 0 ? { lines: [] } : {})));
    for (const k of [...plan.cells, ...(plan.hidden || [])]) {
      const o = cells[k.r] && cells[k.r][k.c];
      if (!o) continue;   // 범위 밖(planFromHost 가 먼저 거절 — 던지지 않게 한 겹 더)
      for (const d of DECO) if (k.deco[d] !== undefined) o[d] = k.deco[d];
      if (k.r === 0) cols[k.c].lines = clone(k.lines); else o.lines = clone(k.lines);
    }
    return { cols, rows, cells, merges: plan.merges.map((m) => ({ ...m })) };
  }

  /* ══ DOM 판 — 짓기(CONV-FWD) ══════════════════════════════════════════════════════════════════════
     칸·줄 꼴 = 옛 렌더러가 그 칸(.grd-cell)·줄([data-line])에 박은 인라인 스타일을 그대로 옮긴다(렌더러 한 곳 · 역할 표 사본 0).
     되돌림 표식: 호스트 data-gf-from(블럭 축 값) · 칸 data-gf-cell(펼친 꾸밈) · 블럭 data-gf-line(옛 줄 JSON) + data-gf-css(옮긴 스타일). */
  /* 39 TEXTTONE M1 — 옛 렌더가 색 안 정한 줄에 박은 «어두운 배경 역할색»(grid-block.js:2705 · 표 window.__gdGridRoleOnDark) = 자동색 ⇒ 옮기되 표식 둘(data-tone-auto = 그 색 · data-tone-legacy = 섹션 톤도 따름 canvas-contrast.js syncFrameGridTextTone).
     되돌림 비교·gfCss 에선 legacy 글의 color 를 뺀다(톤 동기가 바꾸거나 걷어도 «꼴 바꾼 줄» 아님 · 옛 줄 JSON 엔 color 가 없어 옛 렌더가 다시 정함). 사용자가 색을 고치면 동기가 legacy 를 걷어 color 가 다시 비교에 든다. */
  function _markAutoTone(ce, line) {
    const map = root.__gdGridRoleOnDark;
    if (line.color || !map || !ce.style.color) return;
    const p = document.createElement('span'); p.style.color = map[line.type] || map.body;
    if (p.style.color !== ce.style.color) return;   // light 표 값만(var(--preset-*)·hex 자동색 = 표식 0 · E127 ⒜)
    ce.dataset.toneAuto = ce.style.color; ce.dataset.toneLegacy = '1';
  }
  function _cssOf(ce) {
    if (ce.dataset.toneLegacy === undefined) return ce.style.cssText;
    const p = document.createElement('span'); p.style.cssText = ce.style.cssText; p.style.removeProperty('color');
    return p.style.cssText;
  }
  const BOX_CSS = ['overflow-wrap', 'word-break', 'white-space', 'display', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-left', 'margin-right', 'margin-bottom', 'background-color', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-radius', 'max-width'];
  const _boxWant = new WeakMap();
  /* 붙은 뒤(계산값이 있을 때) — 옛 줄과 계산값이 다른 상자 꼴만 인라인으로 적고 gfCss 를 그 뒤 값으로 다시 찍는다. width 는 안 옮긴다(옛 계산값 = 그때 칸 폭 px · display 가 맞으면 따라온다). */
  function _fixBoxes(host) {
    for (const ce of host.querySelectorAll('.text-block [class^="tb-"]')) {
      const want = _boxWant.get(ce);
      if (!want) continue;
      const cs = getComputedStyle(ce);
      BOX_CSS.forEach((q, i) => {
        if (cs.getPropertyValue(q) === want[i]) return;
        ce.style.setProperty(q, want[i]);
      });
      ce.closest('.text-block').dataset.gfCss = _cssOf(ce);
    }
  }
  /* 끝 표본을 정착 뒤 값으로 다시 찍는다(insert-history.js 규약 ⑤와 같은 길 · 새 칸 0 · 안전조건은 restampHistoryTop 이 본다) — 예방.
     까닭: 붙인 뒤 한 프레임 안에 레이아웃 값이 더 써지면 꼭대기 ≠ 라이브 → ⌘Z 첫 번이 먹통 한 칸(삽입 입구에서 실측된 병 · 여기선 아직 못 잼). */
  function _restampSoon() {
    const tip = root.getHistoryTip?.(), seq = tip && !tip.empty ? tip.seq : null;
    if (seq == null || typeof root.restampHistoryTop !== 'function') return;
    const run = () => { try { root.restampHistoryTop(seq); } catch (_) {} };
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(run, 0)));
    setTimeout(run, 120);   // rAF 가 늦거나 안 돌 때(insert-history RESTAMP_FALLBACK_MS 와 같은 값)
  }
  const hexOf = (c) => { const v = (c.match(/[\d.]+/g) || []).map(Number); return v.length === 3 || v[3] === 1 ? '#' + v.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('') : c; };   // 패널 색 칸은 #hex
  const hostCssOf = (h) => JSON.stringify(['borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'background', 'padding'].map((q) => h.style[q] || ''));   // 되돌림 «호스트 꾸밈 바뀜» 자
  const CELL_CSS = ['background', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderRadius', 'justifyContent', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'];
  function _buildCell(fc, oc, k) {
    const os = oc.style, s = fc.style;
    for (const p of CELL_CSS) if (os[p]) s[p] = os[p];
    if (k.deco.bg && os.background) fc.dataset.bg = String(k.deco.bg).trim();   // 리뷰 1 곁 — 렌더러가 그린 값이면 꼴 무관(hsl()·var() 도 · 앞 판은 #/rgb 만)
    fc.dataset.padY = String(parseFloat(os.paddingTop) || 0);
    fc.dataset.padX = String(parseFloat(os.paddingLeft) || 0);
    if (parseFloat(os.borderRadius) > 0) fc.dataset.radius = String(parseFloat(os.borderRadius));
    if (os.justifyContent) fc.dataset.justifyContent = os.justifyContent;
    const ocs = getComputedStyle(oc), bw = parseFloat(ocs.borderTopWidth) || 0;
    if (bw > 0) {   // 칸 프레임 Stroke 칸(prop-frame «stroke» · save-load 복원이 읽는 키) — 네 변 같음은 앞에서 잼
      Object.assign(fc.dataset, { borderWidth: String(bw), borderStyle: ocs.borderTopStyle, borderColor: hexOf(ocs.borderTopColor) });
    }
    if (k.deco.bgImg) {   // 이미지 1조각 — 칸 배경 그림 → 칸 프레임 Fill 이미지(prop-frame.js:1018-1021 · frame-bg.js:35·41 과 같은 키)
      fc.dataset.bgImg = String(k.deco.bgImg);   // 원본 그대로(data:/goya-asset:// · save-load.js:1845 복원이 읽음)
      fc.dataset.bgSize = os.backgroundSize || 'cover';
      if (os.backgroundPosition) fc.dataset.bgPos = os.backgroundPosition;
      // 축약 복사는 url 을 잃는다(실측 43a571a39 · «background: right bottom transparent») — 롱핸드로 직접 · 프레임은 되풀이 기본이라 옛 no-repeat 도 적는다(grid-block.js:3031-3036)
      Object.assign(s, { backgroundImage: `url("${fc.dataset.bgImg}")`, backgroundSize: fc.dataset.bgSize, backgroundPosition: os.backgroundPosition || 'center', backgroundRepeat: 'no-repeat' });
    }
    fc.dataset.gfCell = JSON.stringify(k.deco.bgImg ? { ...k.deco, bgImg: 1 } : k.deco);   // 그림 원본은 칸 프레임 bgImg 한 곳에만(저장본 두 벌 0) · 되돌림이 거기서 읽음
    fc.dataset.clipContent = 'false';
    fc.style.isolation = 'isolate';   // 칸 하나 = 칠하기 한 덩어리(옛 grid 항목처럼 DOM 차례) — 위치 잡힌 글 틀이 넘쳐 옆 칸 배경 «위»로 올라오던 것(판정 3 #452·#497)
    const els = [...oc.children].filter((e) => e.hasAttribute('data-line'));
    let missing = 0;
    k.lines.forEach((line, i) => {
      const el = els[i];
      if (!el) { missing++; return; }   // 리뷰 1 ③ — 부르는 쪽이 거절로 돌린다(줄이 조용히 빠지지 않게)
      if ((line.type || 'body') === 'gap') {
        const gb = root.makeGapBlock();
        gb.style.height = el.style.height;
        if (el.style.marginTop) gb.style.marginTop = el.style.marginTop;
        gb.dataset.gfLine = JSON.stringify(line);
        gb.dataset.gfCss = gb.style.cssText;
        fc.appendChild(gb);
        return;
      }
      if (line.type === 'image') {   // 이미지 2조각 ㉠ — 옛 틀(grd-img-frame · 폭 % · 높이 = 그림 비율 계산값) → 칸 안 에셋(같은 상자 · 그림 cover = 같은 비율이라 안 잘림)
        const { block: ab } = root.makeAssetBlock(), es = el.style, al = _gridImgAlign(es);
        fc.appendChild(ab);
        if (line.imgSrc) root.setAssetImageFromSrc(ab, line.imgSrc);   // dataset.imgSrc = 원본 그대로(data:/goya-asset://) · 빈 자리 = 빈 에셋(체커는 편집용 무늬 · 상자만 옮김 grid-block.js:2469-2496)
        Object.assign(ab.style, { width: es.width || '100%', height: /%$/.test(es.height) ? es.height : getComputedStyle(el).height, minHeight: es.minHeight, borderRadius: es.borderRadius, marginTop: es.marginTop, alignSelf: al === 'right' ? 'flex-end' : al === 'center' ? 'center' : 'flex-start' });
        // 높이 없는 빈 자리 = 칸 채움(height 100% + 최소 · grid-block.js:2494) — px 로 굳히면 780 처럼 글이 더 접혀 칸이 커질 때 18px 모자람(인텔 실측 E1) ⇒ % 그대로
        ab.dataset.align = al;   // 칸 안 에셋은 좌우 margin 이 0 !important(editor-blocks.css:262) — 정렬은 alignSelf 로
        ab.dataset.gfLine = JSON.stringify(line);
        ab.dataset.gfCss = _assetCss(ab);
        return;
      }
      if (line.type === 'divider') {   // 옛 렌더가 그린 div(배경·높이·%폭·좌우 auto) → 선(hr) · 위아래 숨 margin-block 8 = padV 8 · 위 여백은 «계산값 − 8»
        const { block: dv } = root.makeDividerBlock(), es = el.style, d = dv.dataset;
        Object.assign(d, { lineColor: es.backgroundColor || 'transparent', lineStyle: 'solid', lineWeight: String(parseFloat(es.height) || 1), padV: '8', padH: '0' });
        if (/%$/.test(es.width) && parseFloat(es.width) < 100) {
          d.lineWidthPct = String(parseFloat(es.width));
          if (es.marginLeft !== 'auto') d.lineAlign = 'left'; else if (es.marginRight !== 'auto') d.lineAlign = 'right';   // 옛: 가운데 = 좌우 auto · 오른 = 왼만 auto · 왼 = 둘 다 없음
        }
        root.applyDividerStyle(dv);
        dv.style.marginTop = `${(parseFloat(getComputedStyle(el).marginTop) || 0) - 8}px`;   // auto 는 앞에서 거절(lineWhy)
        if (dv.style.marginTop === '0px') dv.style.marginTop = '';
        dv.dataset.gfLine = JSON.stringify(line);
        dv.dataset.gfDvd = JSON.stringify(Object.fromEntries(DVD_KEYS.filter((q) => d[q] !== undefined).map((q) => [q, d[q]])));
        dv.dataset.gfCss = dv.style.marginTop;
        fc.appendChild(dv);
        return;
      }
      const { block: tb } = root.makeTextBlock(line.type || 'body');
      const ce = tb.querySelector('[class^="tb-"]');
      ce.innerHTML = el.innerHTML;
      if (el.dataset.isPlaceholder === 'true') { ce.dataset.isPlaceholder = 'true'; ce.dataset.placeholder = el.dataset.placeholder || ''; }
      else delete ce.dataset.isPlaceholder;
      const ff = el.style.fontFamily || getComputedStyle(el).fontFamily;   // 글꼴을 안 정한 줄 = 블럭에서 물려받던 글꼴(만드는 문의 Pretendard 인라인을 덮는다)
      ce.style.cssText = el.style.cssText;
      ce.style.fontFamily = ff;
      _markAutoTone(ce, line);
      const ocs = getComputedStyle(el);
      _boxWant.set(ce, BOX_CSS.map((q) => ocs.getPropertyValue(q)));   // 역할 클래스(.tb-label 칩 등)가 덧대는 꼴을 붙인 뒤 옛 값으로 맞춘다(_fixBoxes)
      tb.dataset.gfLine = JSON.stringify(line);
      tb.dataset.gfCss = _cssOf(ce);
      tb.dataset.gfHtml = ce.innerHTML;
      const wrap = root._makeTextFrame();
      wrap.dataset.clipContent = 'false';
      if (el.style.marginTop === 'auto') wrap.style.marginTop = 'auto';   // 옛 칸(flex 세로)에서 아래로 미는 auto — 글 요소는 감싼 틀 안이라 틀이 받아야 민다
      wrap.appendChild(tb);
      fc.appendChild(wrap);
    });
    return missing;
  }

  /** 옛 grid-block → 프레임 그리드 호스트(제자리 바꿈 · 이력 한 칸). 반환 { ok, host } | { ok:false, why[] }(아무것도 안 바뀜). */
  function convertGridToFrame(block) {
    if (!block || !block.classList || !block.classList.contains('grid-block')) return { ok: false, why: ['옛 그리드 블럭이 아니에요'] };
    const inner = block.querySelector(':scope > .grd-inner');
    if (!inner) return { ok: false, why: ['아직 그려지지 않은 그리드예요'] };
    const kids = block.querySelector(':scope > .grd-children');
    const sides = (k) => { const c = getComputedStyle(k); return ['Top', 'Right', 'Bottom', 'Left'].map((q) => [c['border' + q + 'Width'], c['border' + q + 'Style'], c['border' + q + 'Color']].join(' ')); };
    const cellBorderUniform = [...inner.querySelectorAll(':scope > .grd-cell')].every((k) => new Set(sides(k)).size === 1);   // 옛 렌더가 칸마다 네 변을 같게 그었나
    const ruleOf = (sel, len, a, b) => {   // 옛 렌더 줄 div 한 축 — 굵기·색 · 음수 끝 = 통짜(들임 0) · 아니면 들임
      const es = [...inner.querySelectorAll(sel)]; if (!es.length) return undefined;
      const thru = es.some((e) => parseFloat(e.style[a]) < 0 || parseFloat(e.style[b]) < 0);
      return { w: parseFloat(es[0].style[len]) || 0, color: getComputedStyle(es[0]).backgroundColor, inset: thru ? 0 : Math.max(0, parseFloat(es[0].style[a]) || 0), span: thru ? 'through' : 'cell' };
    };
    const rules = { col: ruleOf('.grd-crule', 'width', 'top', 'bottom'), row: ruleOf('.grd-rrule', 'height', 'left', 'right') };
    const outlineUniform = new Set(sides(block)).size === 1;
    const OWN_STYLE = /^(width|max-width|box-sizing|isolation|border-(top|right|bottom|left)-(width|style|color))$/;   // max-width:100% = 그리드 폭 모델 있을 때 렌더러가 씀(grid-block.js:2928)   // 렌더러가 블럭 자기 style 에 쓰는 것(100% 폭 · 외곽선 · 블럭 배경 켬 때 isolation grid-block.js:632-636) — 그 밖 = 다른 손이 건 꾸밈
    /* 미카사 11A S8 — 프레임(자유·stack) 안 그리드: 넣을 때 프레임이 쓰는 자리(block-factory.js:1930-1940 _insertToFlowFrame B · block-drag.js:3226-3230 makeAbsolute ·
       grid-block.js:885 fitGridWidthToFreeFrame · frame-geometry.js:613-640 applyFrameHAlignToChild) = 자리 꼴 → 호스트로 실어 가고 되돌릴 때 그때 호스트 자리로 */
    const inFrame = !!(block.parentElement && block.parentElement.classList.contains('frame-block'));
    const st = block.style, placeBad = [];
    if (inFrame) {
      if (!['', 'absolute'].includes(st.position)) placeBad.push(`position ${st.position}`);
      if (!['', 'none'].includes(st.transform)) placeBad.push(`transform ${st.transform}`);
      for (const q of ['marginLeft', 'marginRight']) if (!['', '0px', 'auto'].includes(st[q])) placeBad.push(`${q} ${st[q]}`);
      for (const q of ['marginTop', 'marginBottom']) if (!['', '0px'].includes(st[q])) placeBad.push(`${q} ${st[q]}`);
      if (!['', '0'].includes(st.flexShrink)) placeBad.push(`flex-shrink ${st.flexShrink}`);   // ⛔flex 계열 통째 열기 금지 — 쓰는 손이 쓰는 0 만
      const freeFr = block.parentElement.dataset.freeLayout === 'true';   // stack 프레임 폭은 stackW 파생(prop-frame.js:242 _applyStackChildWidths) — 그리드 폭 모델과 견주는 건 자유 프레임만
      if (freeFr && block.dataset.gridWidth && st.width !== `${block.dataset.gridWidth}px`) placeBad.push(`폭 ${st.width} ≠ 그리드 폭 모델 ${block.dataset.gridWidth}px`);
    }
    const blockStyleExtra = [...block.style].filter((q) => !OWN_STYLE.test(q) && !(inFrame && PLACE.test(q)));
    const cellBorderOn = [...inner.querySelectorAll(':scope > .grd-cell')].some((k) => parseFloat(getComputedStyle(k).borderTopWidth) > 0 || parseFloat(getComputedStyle(k).borderLeftWidth) > 0);
    const dsx = { ...block.dataset }, padY = root.getGridCellPadY?.(block);   // 렌더러가 «읽어 그린» cellPadY(0~70 정수 · 무효 = 0) — 손 고친 저장값이 그림과 다를 때만 갈음
    if (typeof padY === 'number' && Number(dsx.cellPadY || 0) !== padY) dsx.cellPadY = String(padY);
    const res = planFromLegacy(root.getGridModel(block), dsx, { childCount: kids ? kids.childElementCount : 0, cellBorderUniform, rules, outlineUniform, cellBorderOn, blockStyleExtra, inFrame, placeBad });
    if (!res.plan) return { ok: false, why: res.why };
    const p = res.plan;
    const host = root.makeFrameGrid({ cols: p.cols, rows: p.rows, colGap: p.colGap, rowGap: p.rowGap, merges: p.merges });
    host.dataset.clipContent = 'false';   // 옛 .grd-inner·.grd-cell 은 넘친 글을 안 자른다 — 프레임 기본(자름)을 끈다(말뭉치 판정 3 표본 실측)
    host.dataset.gfFrom = JSON.stringify({ valign: p.valign, cellPadY: p.cellPadY, rowGap: p.rowGap, colGap: p.colGap, ...(Object.keys(p.cellBorder).length ? { cellBorder: p.cellBorder } : {}),
      ...(Object.keys(p.legacyLines).length ? { lines: p.legacyLines } : {}), ...(p.legacyOutline != null ? { outline: p.legacyOutline } : {}),
      keep: Object.fromEntries(Object.entries(block.dataset).filter(([k]) => !REBUILT.includes(k) && !/^gf[A-Z]/.test(k))) });
    const bcs = getComputedStyle(block), obw = parseFloat(bcs.borderTopWidth) || 0;
    if (obw > 0) {   // 옛 외곽선(네 변 같음은 앞에서 잼) → 호스트 프레임 Stroke
      host.style.border = `${obw}px ${bcs.borderTopStyle} ${bcs.borderTopColor}`;
      Object.assign(host.dataset, { borderWidth: String(obw), borderStyle: bcs.borderTopStyle, borderColor: hexOf(bcs.borderTopColor) });
    }
    const kidEls = kids ? [...kids.children].filter((c) => !c.classList.contains('drop-indicator')) : [];
    const place = inFrame ? Object.fromEntries([...block.style].filter((q) => PLACE.test(q)).map((q) => [q, st.getPropertyValue(q)])) : null;
    const putPlace = (el) => {   // 자리 꼴을 받는 것(호스트 · G19 3조각 밑 블럭 있으면 감싼 프레임 — 그 안 호스트는 꽉 폭) — 겉 같음(폭 px · 절대 좌표 · 정렬) · 자유 프레임 좌표 키도
      for (const [q, v] of Object.entries(place)) el.style.setProperty(q, v);
      if (/px$/.test(st.width)) el.dataset.width = String(Math.round(parseFloat(st.width)));
      for (const k of ['offsetX', 'offsetY', 'stackW']) if (block.dataset[k] !== undefined) el.dataset[k] = block.dataset[k];   // stackW = stack 프레임이 폭을 다시 낼 때 읽는 뜻
      el.dataset.gfPlace = JSON.stringify(place);
    };
    if (place && !kidEls.length) putPlace(host);
    for (const k of ANIM_KEYS) if (block.dataset[k] !== undefined) host.dataset[k] = block.dataset[k];
    if (p.hidden.length) host.dataset.gfHidden = JSON.stringify(p.hidden);
    if (block.dataset.layerName) host.dataset.layerName = block.dataset.layerName;
    const short = [];
    for (const k of p.cells) {
      const fc = [...host.children].find((e) => +e.dataset.gr === k.r && +e.dataset.gc === k.c);
      const oc = inner.querySelector(`:scope > .grd-cell[data-r="${k.r}"][data-c="${k.c}"]`);
      if (!fc || !oc) { short.push(`${_cn(k.r, k.c)}`); continue; }
      fc.dataset.gfRc = `${k.r},${k.c},${k.rs},${k.cs}`;   // 리뷰 1 ★1 — 변환 때 칸 자리·합침(숨은 칸 짝 자)
      if (_buildCell(fc, oc, k)) short.push(`${_cn(k.r, k.c)}`);
    }
    if (short.length) return { ok: false, why: [`옛 렌더 줄 요소가 모자람(${short.join(' · ')} · 그린 것과 모델이 어긋남)`] };   // 아직 아무것도 안 붙임
    root.applyFrameGrid(host);
    for (const fc of host.children) if (fc.dataset.gfCell) fc.dataset.gfCellCss = cellCssOf(fc);
    if (p.gridLines) { root.frameGridSetLines(host, p.gridLines); host.dataset.gfLines = host.dataset.gridLines || ''; }
    host.dataset.gfHostCss = hostCssOf(host);   // 그린 뒤의 칸 꼴 = 되돌림 때 «바뀌었나» 자
    root.ensureHistoryCheckpoint?.();
    const row = block.parentElement;
    /* G19 그리드 밑 블럭 — [호스트, 자식들] 을 투명 stack 프레임으로 감싼다(대성 261126 판정 · MEASURE-gf-g19-261126.md) · 감싼 프레임 = 옛 row 안(되돌림 row 규칙과 짝)
       gfWrap = 옛 childGap 원문(되돌림은 keep 이 childGap 을 돌림) · gap = 옛 렌더 값(grid-children.js gridChildGap) · gfWrapCss = 되돌림 «꾸밈 바뀜» 자 */
    let wrap = null;
    const bbg = block.dataset.blockBgOn === '1';   // 105 — 배경 켬이면 밑 블럭이 없어도 감쌈
    if (kidEls.length || bbg) {
      wrap = root.makeFrameBlock({ fullWidth: true, bg: 'transparent' });
      if (bbg) {   // 옛 키 → 바깥 프레임(ds /tmp/ds-105-wrap.md 표) · Fill 색·이미지·위치·불투명 · Padding 상하·좌우(좌우 = 풀블리드) · 코너
        wrap.dataset.gridBbg = '1';
        const col = block.dataset.blockBgColor || root.FRAME_GRID_BBG_DEFAULT || '#F5F5F5'; wrap.dataset.bg = col; wrap.style.background = col;
        if (block.dataset.blockBgImg) { wrap.style.backgroundImage = `url("${block.dataset.blockBgImg}")`; wrap.style.backgroundSize = 'cover'; wrap.style.backgroundPosition = block.dataset.blockBgPos || 'center'; wrap.dataset.bgImg = block.dataset.blockBgImg; }
        if (block.dataset.blockBgOpacity !== undefined && block.dataset.blockBgOpacity !== '') wrap.dataset.bgOpacity = String(block.dataset.blockBgOpacity);
        const py = Math.max(0, num(block.dataset.blockBgPadY) || 0), px = Math.max(0, num(block.dataset.blockBgPadX) || 0);
        if (py) { wrap.dataset.padY = String(py); wrap.style.paddingTop = `${py}px`; wrap.style.paddingBottom = `${py}px`; }
        if (px) { wrap.dataset.padX = String(px); wrap.style.paddingLeft = `${px}px`; wrap.style.paddingRight = `${px}px`; }
        const rad = Math.max(0, num(block.dataset.blockBgRadius) || 0); if (rad) { wrap.dataset.radius = String(rad); wrap.style.borderRadius = `${rad}px`; wrap.style.overflow = 'hidden'; }
      }
      const g = root.gridChildGap ? root.gridChildGap(block) : 24;
      wrap.dataset.gfWrap = block.dataset.childGap ?? '';
      wrap.dataset.gap = String(g); wrap.style.gap = `${g}px`;
      if (place) putPlace(wrap);
    }
    const made = wrap || host;
    const slot = !wrap && row && row.classList.contains('row') && row.children.length === 1 ? row : block;
    const oldId = block.id;
    const prevSel = [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).filter(Boolean);   // ① 에셋을 지으면 setAssetImageFromSrc 끝 showAssetProperties 가 패널을 바꿈(image-handling.js:770 · 공용 손 0) — 끝에 고른 것으로 되돌림
    try {   // 리뷰 1 ④ — 바꿔치기 뒤 하나라도 던지면 옛 블럭을 그 자리에 되돌린다(문서가 반쪽으로 남지 않게)
      slot.replaceWith(made);
      if (wrap) wrap.append(host, ...kidEls);
      if (oldId) host.id = oldId;   // 리뷰 1 ⑤ — id 로 가리키는 것(참고 이미지·IAL 복귀·주석 대상)이 안 끊기게
      _fixBoxes(host);
      root.rebindAll?.({ preserveHistory: true });   // ⛔옵션 없이 부르면 clearHistory(save-load.js rebindAll) — ⌘Z 가 죽는다(탐침 실측 · section-merge.js:359 선례)
      if (wrap && wrap.dataset.gridBbg === '1') root.frameGridBbgBleed?.(wrap);   // 105 좌우 풀블리드(붙은 뒤 섹션 패딩을 잴 수 있음)
      if (wrap) { wrap.dataset.gfWrapDs = wrapDsOf(wrap); wrap.dataset.gfWrapCss = wrapCssOf(wrap); }   // 묶은 «뒤» 찍음(rebind 가 붙이는 키·stack 폭 다시 냄까지 같은 자)
      if (p.gridLines) root.frameGridLinesSync?.(host);   // 붙기 전엔 track 을 못 재 층이 비었다 — 붙은 뒤 다시 그림
      root.pushHistory?.('프레임 그리드로 바꾸기');
    } catch (e) {
      if (wrap) kids.append(...kidEls);   // 자식을 옛 그릇으로 먼저
      return _undoSwap(made, slot, e);
    }
    _restampSoon();
    root.buildLayerPanel?.();
    if (host.querySelector('.asset-block')) {   // 고른 것 없음 = 쪽 패널(deselectAll) · 옛 그리드 = 같은 id 의 호스트 → 레이어 줄 누름과 같은 길(layer-panel-items.js:867 · 프레임은 selectBlock 표에 없음 panel-dispatch.js:126)
      root.deselectAll?.();
      prevSel.forEach((id) => { if (!root.selectBlock?.(id)) document.getElementById(id)?._layerItem?.click(); });
    }
    root.scheduleAutoSave?.();
    return { ok: true, host };
  }

  /* 바꿔치기 뒤 던짐 — 새 것을 빼고 옛 것을 제자리에(이력은 checkpoint 그대로라 한 칸도 안 쌓임) · 다시 묶기는 한 번 시도(또 던지면 삼킴) */
  function _undoSwap(made, old, e) {
    if (made.isConnected) made.replaceWith(old);
    try { root.rebindAll?.({ preserveHistory: true }); } catch (_) {}
    return { ok: false, why: [`바꾸는 중 오류 — 옛 것으로 되돌림(${(e && e.message) || e})`] };
  }

  /* ══ DOM 판 — 읽기·되짓기(CONV-REV) ══ */
  const PLACE = /^(position|left|top|width|transform|align-self|margin-left|margin-right|margin-top|margin-bottom|flex-shrink)$/;   // 프레임 안 자리 꼴 — + stack 단추 _convertFreeLayoutToStack(prop-frame.js:266-273 flex-shrink 0) · stack→자유 _convertStackToFree(:362 margin 0) — 그 손이 쓰는 값만(convertGridToFrame placeBad)
  const PLACE_DS = ['width', 'offsetX', 'offsetY', 'stackW'];   // 자리 꼴 data 키(옮김·폭 다시 냄이 씀)
  const wrapDsOf = (w) => JSON.stringify(Object.entries(w.dataset).filter(([k]) => !/^gf[A-Z]/.test(k) && !PLACE_DS.includes(k)).sort());   // G19 2조각 — 감싼 프레임 data 키(레이어 이름 등) 자 · gf 표식 뺌 · 3조각 — 자리 꼴 키 뺌(옮김은 꾸밈이 아니다)
  const wrapCssOf = (w) => [...w.style].filter((q) => !PLACE.test(q)).map((q) => `${q}:${w.style.getPropertyValue(q)}`).join(';');   // 3조각 — 꾸밈 자 = 자리 꼴 뺀 인라인(호스트 자리 꼴과 같은 뜻 · S8 옮긴 뒤 되돌림)
  const cellCssOf = (fc) => JSON.stringify(CELL_CSS.map((p) => fc.style[p] || ''));
  const _gridImgAlign = (es) => (es.marginLeft === 'auto' ? (es.marginRight === 'auto' ? 'center' : 'right') : 'left');   // 옛: 가운데 = 좌우 auto · 오른 = 왼만 auto(grid-block.js:2461)
  const _assetCss = (ab) => JSON.stringify([ab.dataset.imgSrc, ab.dataset.fit, ab.dataset.imgW, ab.dataset.imgX, ab.dataset.imgY, ab.dataset.imgPosition, ...['width', 'height', 'borderRadius', 'marginTop', 'alignSelf'].map((q) => ab.style[q])]);   // 되돌림 «꼴 바꾼 줄» 자
  function _kidOf(e) {
    const tb = e.classList.contains('text-block') ? e
      : (e.dataset.textFrame === 'true' && e.children.length === 1 && e.firstElementChild.classList.contains('text-block') ? e.firstElementChild : null);
    if (tb) {
      const ce = tb.querySelector('[class^="tb-"]');
      if (!ce) return { kind: 'other', name: 'text-block(알맹이 없음)' };
      if (ce.dataset.isPlaceholder === 'true') {   // 자리표시 — 지을 때 찍은 글과 같으면 안 고친 것(옛 자리표시 줄 = 진짜 글 «내용을 입력하세요.» · 미카사 11A S1) · 다르면 붙인 뒤 rebind 가 빈 줄에 채운 안내 글 = «»
        const html = ce.innerHTML === tb.dataset.gfHtml ? ce.innerHTML : '';
        return { kind: 'text', gfLine: tb.dataset.gfLine, gfCss: tb.dataset.gfCss, gfHtml: tb.dataset.gfHtml, css: _cssOf(ce), html, text: html ? ce.textContent : '', plain: true };
      }
      const t = document.createElement('div'); t.textContent = ce.textContent;
      return { kind: 'text', gfLine: tb.dataset.gfLine, gfCss: tb.dataset.gfCss, gfHtml: tb.dataset.gfHtml, css: _cssOf(ce), html: ce.innerHTML, text: ce.textContent, plain: t.innerHTML === ce.innerHTML };
    }
    if (e.classList.contains('gap-block')) return { kind: 'gap', gfLine: e.dataset.gfLine, gfCss: e.dataset.gfCss, css: e.style.cssText, height: parseFloat(e.style.height) || 0 };
    if (e.classList.contains('divider-block')) return { kind: 'divider', gfLine: e.dataset.gfLine, gfDvd: e.dataset.gfDvd, css: e.style.marginTop, gfCss: e.dataset.gfCss,
      dvd: Object.fromEntries(DVD_KEYS.filter((q) => e.dataset[q] !== undefined).map((q) => [q, e.dataset[q]])) };
    if (e.classList.contains('asset-block')) return { kind: 'image', gfLine: e.dataset.gfLine, gfCss: e.dataset.gfCss, css: _assetCss(e) };
    if (e.classList.contains('frame-block')) return { kind: 'frame' };
    return { kind: 'other', name: e.classList[0] || e.tagName.toLowerCase() };
  }
  /** 호스트 DOM → 서술(planFromHost 입력). */
  function readHost(host) {
    const tracks = (k) => parse(host.dataset[k], []).map((t) => t.s);
    const cells = [...host.children].filter((e) => e.dataset.gridCell === 'true').map((fc) => {
      const d = fc.dataset;
      return { r: +d.gr, c: +d.gc, rs: +d.grs || 1, cs: +d.gcs || 1, gfRc: d.gfRc, clip: d.clipContent, gfCell: d.gfCell, gfCellCss: d.gfCellCss, cellCss: cellCssOf(fc),
        styled: !!((d.bg && d.bg !== 'transparent') || +d.radius > 0 || +d.padY > 0 || +d.padX > 0 || +d.borderWidth > 0 || d.bgImg), bgImg: d.bgImg,
        kids: [...fc.children].map(_kidOf) };
    }).sort((a, b) => a.r - b.r || a.c - b.c);
    return { cols: tracks('gridCols'), rows: tracks('gridRows'), colGap: num(host.dataset.gridColGap) ?? 0, rowGap: num(host.dataset.gridRowGap) ?? 0,
      merges: cells.filter((k) => k.rs * k.cs > 1).map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs })), from: parse(host.dataset.gfFrom, null), clip: host.dataset.clipContent, gridLines: host.dataset.gridLines, gfLines: host.dataset.gfLines, hostCss: hostCssOf(host), gfHostCss: host.dataset.gfHostCss, hidden: host.dataset.gfHidden, cells,
      strays: [...host.children].filter((e) => e.dataset.gridCell !== 'true' && !e.classList.contains('fg-lines')).map((e) => e.classList[0] || e.tagName.toLowerCase()) };
  }

  /** 프레임 그리드 호스트 → 옛 grid-block(제자리 · 이력 한 칸). 반환 { ok, block } | { ok:false, why[] }(아무것도 안 바뀜).
   *  shortcut: 호스트 자체의 배경·패딩·폭은 안 본다(옛 블럭에 자리 없음) — 호스트 꾸밈 패널이 열리면 거절 이유로 더한다. */
  function convertFrameToGrid(host) {
    if (!host || !host.classList || !host.classList.contains('frame-block') || host.dataset.layout !== 'grid' || host.dataset.gridCell === 'true') return { ok: false, why: ['프레임 그리드 호스트가 아니에요'] };
    const wrap = host.parentElement && host.parentElement.classList.contains('frame-block') && host.parentElement.dataset.gfWrap !== undefined ? host.parentElement : null;   // G19 감싼 프레임
    if (wrap) {
      const w = [];
      if (wrap.firstElementChild !== host) w.push('감싼 프레임 안 호스트 앞 블럭(옛 그릇은 그리드 «밑»만)');
      if (wrapCssOf(wrap) !== wrap.dataset.gfWrapCss || wrap.dataset.bg !== 'transparent' || wrap.dataset.freeLayout !== undefined || wrapDsOf(wrap) !== wrap.dataset.gfWrapDs) w.push('감싼 프레임 꾸밈을 바꿈(이름 등 · 옛 그릇엔 꾸밈·이름이 없다)');   // 2조각 ① — data 만 바뀐 편집(레이어 이름 layer-panel-items.js:85)도
      if (w.length) return { ok: false, why: w };
    }
    const res = planFromHost(readHost(host));
    if (!res.plan) return { ok: false, why: res.why };
    const m = foldPlan(res.plan), ds = res.plan.ds;
    const cells = m.cells.map((row, r) => (r === 0 ? row.map((o, c) => ({ ...o, lines: m.cols[c].lines })) : row));
    const { row, block } = root.makeGridBlock({ cols: m.cols, rows: m.rows, cells, gap: +ds.colGap, rowGap: +ds.rowGap, colGap: +ds.colGap, valign: ds.valign, cellPadY: +ds.cellPadY });
    if (m.merges.length) block.dataset.merges = JSON.stringify(m.merges);
    for (const [k, v] of Object.entries(ds)) if (!REBUILT.includes(k) && v !== undefined) block.dataset[k] = v;   // 옛 키 전부(keep · 칸 테두리 · 칸 사이 줄 · 외곽선)
    /* 프레임 안에서 온 그리드 — 지금 호스트가 «프레임 안»일 때만 그 자리(옮겼으면 옮긴 자리)로. 섹션 흐름으로 끌려 나왔으면 자리 꼴 안 실음(대성 확인 ⑴) */
    const pl = wrap || host;   // 자리 꼴을 지닌 것(G19 3조각 — 밑 블럭 있으면 감싼 프레임)
    const hostFrame = pl.parentElement && pl.parentElement.classList.contains('frame-block') ? pl.parentElement : null;   // 감싼 프레임 자체는 자리 그릇이 아니다
    for (const k of ANIM_KEYS) if (host.dataset[k] !== undefined) block.dataset[k] = host.dataset[k]; else delete block.dataset[k];   // 프레임 그리드에서 효과를 바꿨으면 그 값 · 껐으면 끔(keep 의 옛 값보다 지금 호스트)
    const placed = pl.dataset.gfPlace && hostFrame ? Object.keys(parse(pl.dataset.gfPlace, {})) : null;
    const freeTarget = !!(hostFrame && hostFrame.dataset.freeLayout === 'true');
    if (placed) {
      const hw = pl.style.width;
      if (freeTarget && block.dataset.gridWidth !== undefined && /px$/.test(hw)) block.dataset.gridWidth = String(Math.round(parseFloat(hw)));
      for (const k of ['offsetX', 'offsetY', 'stackW']) if (pl.dataset[k] !== undefined) block.dataset[k] = pl.dataset[k]; else delete block.dataset[k];
    } else if (pl.dataset.gfPlace) {
      for (const k of ['offsetX', 'offsetY']) delete block.dataset[k];   // 흐름으로 나온 그리드엔 자유 좌표 키가 뜻이 없다
    }
    if (host.dataset.layerName && !['그리드', 'Grid'].includes(host.dataset.layerName)) block.dataset.layerName = host.dataset.layerName;
    root.renderGridBlock(block);
    if (placed) for (const q of placed) { const v = pl.style.getPropertyValue(q); if (v && !(q === 'width' && freeTarget && block.dataset.gridWidth !== undefined)) block.style.setProperty(q, v); }   // 자유 프레임 폭은 그리드 폭 모델이 그림 · stack 은 stackW 파생 폭 그대로
    root.ensureHistoryCheckpoint?.();
    const hostId = host.id;
    const out = wrap || host, wrapKids = wrap ? [...wrap.children].slice(1).filter((c) => !c.classList.contains('drop-indicator')) : [];   // 2조각 — 끄는 중 표시선은 옛 그릇에 안 감(gridKids 와 같은 거름)
    const put = out.parentElement && out.parentElement.classList.contains('section-inner') ? row : block;   // 리뷰 2·3 ② — row 는 섹션 흐름 그릇(.section-inner 직속) 자리에서만 · 칼럼(.col)·프레임·칸 안이면 블럭만(앞으로 갈 때 «row 의 유일한 자식이면 row 째» 의 짝)
    try {
      out.replaceWith(put);
      if (wrapKids.length) root.ensureGridKidsBox(block).append(...wrapKids);   // G19 — 감싼 프레임 자식 = 옛 그릇(간격 = keep 이 돌린 childGap)
      if (hostId) block.id = hostId;   // 리뷰 1 ⑤ — 변환 때 지킨 옛 id 로
      root.rebindAll?.({ preserveHistory: true });   // ⛔옵션 없이 부르면 clearHistory(save-load.js rebindAll) — ⌘Z 가 죽는다(탐침 실측 · section-merge.js:359 선례)
      root.pushHistory?.('옛 그리드로 바꾸기');
    } catch (e) {
      if (wrap) wrap.append(...wrapKids);
      return _undoSwap(put, out, e);
    }
    _restampSoon();
    root.buildLayerPanel?.();
    root.scheduleAutoSave?.();
    return { ok: true, block };
  }

  /* ══ 입구(CONV-MENU) — #block-context-menu 에 제 항목을 스스로 붙인다(1020t2d2 스타일 복사와 같은 꼴 · block-factory 무접촉).
     보임 = 관리자(animGifVisible · slide-block 과 같은 판정) 이고 우클릭 대상이 옛 grid-block → «프레임 그리드로» / 그리드 호스트 자체 → «옛 그리드로».
     대상은 window._openBlockContextMenu(e, block) 를 감싸 받는다(부르는 쪽 넷 모두 부를 때 window 에서 읽는다). */
  function _installMenu() {
    const menu = document.getElementById('block-context-menu');
    if (!menu || document.getElementById('bcm-gf-to-frame') || typeof root._openBlockContextMenu !== 'function') return false;
    const mk = (id, label) => {
      const it = document.createElement('div');
      it.className = 'bcm-item'; it.id = id; it.style.display = 'none';
      it.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.5" y="1.5" width="9" height="9" rx="1"/><path d="M6 1.5v9M1.5 6h9"/></svg>${label}`;
      return it;
    };
    const toFrame = mk('bcm-gf-to-frame', '프레임 그리드로'), toGrid = mk('bcm-gf-to-grid', '옛 그리드로');
    const anchor = document.getElementById('bcm-style-paste') || document.getElementById('bcm-insert-gap');
    if (anchor && anchor.parentElement === menu) { anchor.after(toFrame); toFrame.after(toGrid); } else { menu.append(toFrame, toGrid); }
    let target = null;
    const isHost = (b) => !!b && b.classList.contains('frame-block') && b.dataset.layout === 'grid' && b.dataset.gridCell !== 'true';
    const orig = root._openBlockContextMenu;
    root._openBlockContextMenu = function (e, block) {
      const r = orig.apply(this, arguments);
      const admin = !!root.animGifVisible?.(root.ANIM_GIF_ENABLED, root.__admin && typeof root.__admin.state === 'function' ? root.__admin.state() : null);
      target = block;
      toFrame.style.display = admin && block && block.classList.contains('grid-block') ? 'flex' : 'none';
      toGrid.style.display = admin && isHost(block) ? 'flex' : 'none';
      return r;
    };
    const run = (fn) => (e) => {
      e.stopPropagation();
      const b = target; target = null;
      menu.style.display = 'none';
      if (!b || !b.isConnected) return;
      let res;
      try { res = fn(b); } catch (err) { res = { ok: false, why: [`오류 ${(err && err.message) || err}`] }; }   // 바꿔치기 전 단계 예외(읽기·계획) — 문서는 안 바뀜
      if (!res.ok) root.showToast?.(`바꾸지 않았어요 — ${res.why.join(' · ')}`);
    };
    toFrame.addEventListener('click', run(convertGridToFrame));
    toGrid.addEventListener('click', run(convertFrameToGrid));
    return true;
  }
  if (root && typeof document !== 'undefined') {
    if (!_installMenu()) document.addEventListener('DOMContentLoaded', _installMenu, { once: true });
  }

  const api = { planFromLegacy, planFromHost, foldPlan, TEXT_ROLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) Object.assign(root, { gfPlanFromLegacy: planFromLegacy, gfFoldPlan: foldPlan, gfPlanFromHost: planFromHost, gfConvertFrameToGrid: convertFrameToGrid, gfReadHost: readHost, gfConvertGridToFrame: convertGridToFrame });
})(typeof window !== 'undefined' ? window : null);
