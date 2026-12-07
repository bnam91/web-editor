/* gf-convert-plan.test.js — 그리드=프레임모드 7 CONV-FWD · 8 CONV-REV 의 «순수 판»(PLAN ③-1 3 · ③-3 판정 1 데이터 왕복).
 *   planFromLegacy(옛 모델, dataset, ctx) → 계획 | 거절 이유 · foldPlan(계획) → 옛 모델.
 *   자: foldPlan(planFromLegacy(m)) ≡ normalize(m) — normalize = 열 기본값을 칸마다 펼침 · 빈 키 걷음(이 파일에 따로 적는다 — 변환기와 다른 손).
 *   거절: 매핑 밖 줄(graph · duo · 배지 · 이미지(다음 조각)) — 구분선 줄은 샤샤 10 키(lineWidthPct·lineAlign) 뒤로 받는다(F5) · 음수 간격 · 칸 선/블럭 배경·외곽선 · 그리드 밑 블럭 · 칸 배경 그림 · 변마다 패딩. */
const test = require('node:test');
const assert = require('node:assert');
const { planFromLegacy, foldPlan } = require('../../js/frame-grid-convert.js');

const DECO = ['align', 'valign', 'bg', 'padding', 'radius'];
/* 변환기와 «다른 손» — 열 기본값(cols[c].꾸밈)을 칸마다 펼치고 cols 엔 width·lines 만 남긴다. */
function normalize(m, ds) {
  const R = m.rows.length, C = m.cols.length;
  const cells = [];
  for (let r = 0; r < R; r++) {
    cells.push([]);
    for (let c = 0; c < C; c++) {
      const cell = (m.cells[r] && m.cells[r][c]) || {}, col = m.cols[c];
      const o = {};
      for (const k of DECO) { const v = cell[k] !== undefined ? cell[k] : col[k]; if (v !== undefined) o[k] = v; }
      if (r > 0) o.lines = JSON.parse(JSON.stringify(cell.lines || []));
      cells[r].push(o);
    }
  }
  return {
    cols: m.cols.map((c) => ({ width: Number(c.width) > 0 ? Number(c.width) : 1, lines: JSON.parse(JSON.stringify(c.lines || [])) })),
    rows: m.rows.map((r) => ({ height: r.height === 'auto' || r.height == null ? 'auto' : Number(r.height) })),
    cells,
    merges: JSON.parse(ds.merges || '[]'),
  };
}
/* getGridModel 꼴 — 행 0 칸 = { lines: cols[c].lines, ...cells[0][c] }(grid-block.js getGridModel 과 같은 합침). */
const gm = (m) => ({ cols: m.cols, rows: m.rows, cells: [m.cols.map((c, i) => ({ lines: c.lines || [], ...((m.cells[0] || [])[i] || {}) })), ...m.cells.slice(1)] });
const txt = (type, text, extra) => ({ type, text, ...extra });
const M1 = {
  cols: [
    { width: 1, bg: '#eeeeee', padding: 12, lines: [txt('h2', '제목'), txt('body', '본문', { marginTop: 8 })] },
    { width: 2, align: 'center', lines: [txt('label', '라벨'), { type: 'gap', height: 20 }, txt('caption', '캡션', { color: '#ff0000' })] },
  ],
  rows: [{ height: 'auto' }, { height: 120 }],
  cells: [[{}, { bg: '#123456' }], [{ lines: [txt('h3', '셋')], valign: 'middle', radius: 8 }, { lines: [] }]],
};
const DS1 = { gap: '16', rowGap: '10', merges: '[]', valign: 'top' };

test('F1 데이터 왕복 — 열 기본값 펼침 · marginTop · 칸 꾸밈 · track', () => {
  const p = planFromLegacy(gm(M1), DS1, {});
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual(foldPlan(p.plan), normalize(M1, DS1));
  assert.deepStrictEqual([p.plan.cols, p.plan.rows, p.plan.colGap, p.plan.rowGap], [['1fr', '2fr'], ['auto', '120px'], 16, 10]);
});

test('F2 병합 — span 이 계획 칸에 실린다 · 가려진 칸은 칸 없음 · 왕복', () => {
  const ds = { ...DS1, merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) };
  const p = planFromLegacy(gm(M1), ds, {});
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual(p.plan.cells.map((k) => [k.r, k.c, k.rs, k.cs]), [[0, 0, 2, 1], [0, 1, 1, 1], [1, 1, 1, 1]]);
  assert.deepStrictEqual(foldPlan(p.plan).merges, [{ r: 0, c: 0, rs: 2, cs: 1 }]);
});

test('F3 cellPadY — 행 px track 에 2배를 더한다(옛 gridTrackMin 한 식)', () => {
  const p = planFromLegacy(gm(M1), { ...DS1, cellPadY: '5' }, {});
  assert.deepStrictEqual(p.plan.rows, ['auto', '130px']);
  assert.strictEqual(foldPlan(p.plan).rows[1].height, 120);
});

test('F4 거절 — 이유 목록(조용한 근사 0)', () => {
  const bad = JSON.parse(JSON.stringify(M1));
  bad.cols[0].lines.push({ type: 'graph', items: [] }, { type: 'duo', cols: [] }, { type: 'image', imgSrc: 'data:image/png;base64,iVBORw0KGgo', height: 120, imgSizePct: 150 }, txt('body', '배지', { bg: '#000000' }), { type: 'divider', marginTop: 'auto' });
  const why = planFromLegacy(gm(bad), { ...DS1, rowGap: '-10' }, { childCount: 2 }).why.join(' | ');
  for (const w of ['막대 그래프', '나란히 두 칸', '자른 이미지', '배지', '위 여백 auto 구분선', '음수 간격']) assert.ok(why.includes(w), `${w} — ${why}`);   // 칸 사이 줄·외곽선 거절은 F8·F9(옛 «[true]»·«{}» 꼴은 렌더러가 안 그리는 값이라 거절감이 아니었다)
});

test('F18 그리드 밑 블럭(G19) — 거절 아님(감싸기는 DOM 판 · 대성 261126)', () => {
  const p = planFromLegacy(gm(M1), DS1, { childCount: 2 });
  assert.ok(!p.why.join(' ').includes('그리드 밑 블럭'), p.why.join(' | '));
  assert.ok(p.plan, p.why.join(' | '));
});

test('F19 프레임 안 그리드 밑 블럭(G19 3조각) — 거절 아님(감싼 프레임이 자리 꼴 · 대성 261127)', () => {
  const p = planFromLegacy(gm(M1), DS1, { childCount: 2, inFrame: true });
  assert.ok(!p.why.join(' ').includes('밑 블럭'), p.why.join(' | '));
  assert.ok(p.plan, p.why.join(' | '));
});

test('F20 칸 배경 그림(이미지 1조각 · 대성 261127) — auto 행이면 거절 아님 · bgImg·bgFit·bgPos 실어 감·접어 돌림 · 고정 높이 행 = 거절 남김', () => {
  const SRC = 'data:image/png;base64,iVBORw0KGgo';
  const m = JSON.parse(JSON.stringify(M1));
  m.cells[0][1] = { ...m.cells[0][1], bgImg: SRC, bgFit: 'contain', bgPos: 'left top' };
  const p = planFromLegacy(gm(m), DS1, {});
  assert.ok(p.plan, p.why.join(' | '));
  const k = p.plan.cells.find((x) => x.r === 0 && x.c === 1);
  assert.deepStrictEqual([k.deco.bgImg, k.deco.bgFit, k.deco.bgPos], [SRC, 'contain', 'left top']);
  const back = foldPlan(p.plan).cells[0][1];
  assert.deepStrictEqual([back.bgImg, back.bgFit, back.bgPos], [SRC, 'contain', 'left top']);
  const f = JSON.parse(JSON.stringify(M1));
  f.cells[1][0] = { ...f.cells[1][0], bgImg: SRC };   // 행 2 = 높이 120(고정)
  const why = planFromLegacy(gm(f), DS1, {}).why.join(' | ');
  assert.ok(why.includes('배경 그림') && why.includes('고정 높이'), why);
});

test('F21 이미지 줄(이미지 2조각 ㉠ · 대성 261127) — 그림 든 사각 줄 = 거절 아님 · 줄 그대로 접어 돌림 · 자른 줄·원 = 거절 남김(빈 자리 = F21b)', () => {
  const SRC = 'data:image/png;base64,iVBORw0KGgo';
  const m = JSON.parse(JSON.stringify(M1));
  const L = { type: 'image', imgSrc: SRC, widthPct: 50, align: 'right', radius: 12, marginTop: 20 };
  m.cols[0].lines.push(L);
  const p = planFromLegacy(gm(m), DS1, {});
  assert.ok(p.plan, p.why.join(' | '));
  const back = foldPlan(p.plan).cols[0].lines.slice(-1)[0];
  assert.deepStrictEqual(back, L);
  for (const [bad, want] of [[{ type: 'image', imgSrc: SRC, height: 120, imgSizePct: 150 }, '자른 이미지'], [{ type: 'image', imgSrc: SRC, imgShape: 'circle' }, '원형 이미지']]) {
    const f = JSON.parse(JSON.stringify(M1)); f.cols[0].lines.push(bad);
    const why = planFromLegacy(gm(f), DS1, {}).why.join(' | ');
    assert.ok(why.includes(want), `${JSON.stringify(bad)} → ${why}`);
  }
});

test('F21b 빈 이미지 자리 줄(이미지 조각 · 대성 261203) — 거절 아님 · 줄 그대로 접어 돌림(높이·폭·정렬·모서리·위 여백) · 빈 원 = 원형 거절 남김', () => {
  for (const L of [{ type: 'image' }, { type: 'image', height: 160, widthPct: 50, align: 'center', radius: 12, marginTop: 20 }]) {
    const m = JSON.parse(JSON.stringify(M1)); m.cols[0].lines.push(L);
    const p = planFromLegacy(gm(m), DS1, {});
    assert.ok(p.plan, `${JSON.stringify(L)} → ${p.why.join(' | ')}`);
    assert.deepStrictEqual(foldPlan(p.plan).cols[0].lines.slice(-1)[0], L);
  }
  const f = JSON.parse(JSON.stringify(M1)); f.cols[0].lines.push({ type: 'image', imgShape: 'circle' });
  assert.ok(planFromLegacy(gm(f), DS1, {}).why.join(' | ').includes('원형 이미지'));
});

test('F5 구분선 줄 — 거절 아님 · 굵기·색·%너비·정렬·marginTop 그대로 왕복', () => {
  const m = JSON.parse(JSON.stringify(M1));
  m.cols[0].lines.push({ type: 'divider', height: 30, color: '#ff8800', widthPct: 40, align: 'right' }, { type: 'divider' });
  m.cells[1][0].lines.push({ type: 'divider', height: 2, widthPct: 60, marginTop: 20 });
  const p = planFromLegacy(gm(m), DS1, {});
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual(foldPlan(p.plan), normalize(m, DS1));
});

test('F6 칸 테두리 — 네 변 고른 꼴(ctx.cellBorderUniform · DOM 이 옛 렌더에서 잼)이면 거절 아님 · 옛 키 그대로 실음 · 아니면 «변마다» 거절', () => {
  const ds = { ...DS1, cellBorderWidth: '3', cellBorderStyle: 'dashed', cellBorderColor: '#ff0000' };
  const ok = planFromLegacy(gm(M1), ds, { cellBorderUniform: true });
  assert.deepStrictEqual(ok.why, []);
  assert.deepStrictEqual(ok.plan.cellBorder, { cellBorderWidth: '3', cellBorderStyle: 'dashed', cellBorderColor: '#ff0000' });
  const no = planFromLegacy(gm(M1), { ...ds, rowGap: '0' }, { cellBorderUniform: false }).why.join(' | ');
  assert.ok(no.includes('칸 테두리 변마다'), no);
  assert.deepStrictEqual(planFromLegacy(gm(M1), DS1, {}).plan.cellBorder, {}, '테두리 키 없음 = 빈 짐');
});

test('F7 변마다 패딩(PAD4 = 2축으로 닫힘) — 네 변 같으면 바꿈(padSides 그대로 실어 왕복) · 다르면 거절 그대로', () => {
  const same = JSON.parse(JSON.stringify(M1)); same.cells[1][0].padSides = [6, 6, 6, 6];
  const p = planFromLegacy(gm(same), DS1, {});
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual(foldPlan(p.plan).cells[1][0].padSides, [6, 6, 6, 6]);
  const diff = JSON.parse(JSON.stringify(M1)); diff.cols[0].padSides = [1, 2, 3, 4];
  assert.ok(planFromLegacy(gm(diff), DS1, {}).why.join(' ').includes('변마다 패딩'));
});

/* 칸 사이 줄 · 블럭 외곽선 — 풀이된 값(굵기·색·들임·통짜)은 DOM 이 옛 렌더의 줄 div 에서 재서 ctx.rules 로 준다(렌더러 기본값 사본 0). */
const RULES = { col: { w: 4, color: 'rgb(255, 0, 0)', inset: 10, span: 'cell' }, row: { w: 2, color: 'rgb(0, 0, 255)', inset: 0, span: 'through' } };
test('F8 칸 사이 줄 → data-grid-lines col/row — 켠 경계 목록 · 굵기 20 넘음 거절 · 여러 행 합친 칸 옆 «칸마다» 경계 거절', () => {
  const ds = { ...DS1, colRuleOn: '1', rowRuleOn: '1', colRuleWidth: '4' };
  const p = planFromLegacy(gm(M1), ds, { rules: RULES });
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual(p.plan.gridLines, { col: { on: [true], w: 4, color: 'rgb(255, 0, 0)', inset: 10, span: 'cell' }, row: { on: [true], w: 2, color: 'rgb(0, 0, 255)', inset: 0, span: 'through' } });
  assert.deepStrictEqual(p.plan.legacyLines, { colRuleOn: '1', rowRuleOn: '1', colRuleWidth: '4' }, '옛 키 문자열 그대로 실음(되돌림)');
  const wide = planFromLegacy(gm(M1), ds, { rules: { ...RULES, col: { ...RULES.col, w: 30 } } }).why.join(' ');
  assert.ok(wide.includes('칸 사이 줄 굵기'), wide);
  const mg = planFromLegacy(gm(M1), { ...ds, merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) }, { rules: RULES }).why.join(' ');
  assert.ok(mg.includes('합친 칸 옆'), mg);
  assert.deepStrictEqual(planFromLegacy(gm(M1), DS1, {}).plan.gridLines, null, '줄 없음 = null');
});

test('F9 블럭 외곽선 — 네 변 다 켜고 DOM 이 잰 네 변 같음이면 호스트 Stroke · 일부 변 = 거절', () => {
  const all = planFromLegacy(gm(M1), { ...DS1, blockOutline: 'top,right,bottom,left' }, { outlineUniform: true });
  assert.deepStrictEqual(all.why, []);
  assert.strictEqual(all.plan.legacyOutline, 'top,right,bottom,left');
  const part = planFromLegacy(gm(M1), { ...DS1, blockOutline: 'top,bottom' }, { outlineUniform: false }).why.join(' ');
  assert.ok(part.includes('블럭 외곽선 변 일부'), part);
});

/* ── 저장 꼴 훑기(대성·지디 261126) — 판정이 «렌더러가 읽는 저장 꼴»로 비교하나 ── */
/* 기대 바뀜(근거 현빈 13236 «3으로 가보자» · 105 NEWGRID-BLOCK-BG-WRAP-01 · frame-grid-convert.js:82 블럭 배경 거절 걷음 = 감쌈으로 옮김): blockBgOn «1» = 거절 아님 · plan 섬 */
test('F10 블럭 배경 — 저장 꼴 blockBgOn «1» = 거절 아님(105 감쌈으로 옮김 · 13236) · «true» 도 거절 아님', () => {
  const r = planFromLegacy(gm(M1), { ...DS1, blockBgOn: '1', blockBgColor: '#ff0000' }, {});
  assert.ok(!r.why.join(' ').includes('블럭 배경'), `블럭 배경 거절이 남았다: ${r.why.join(' · ')}`);
  assert.ok(r.plan, '블럭 배경 켬 옛 그리드도 plan 이 선다');
  assert.deepStrictEqual(planFromLegacy(gm(M1), { ...DS1, blockBgOn: 'true' }, {}).why, []);
});

test('F11 칸 필드 명부(GRID_CELL_FIELDS) 전부 왕복 — bgFit·bgPos(그림 없으면 안 그려지는 값)도 조용히 안 버린다', () => {
  const m = JSON.parse(JSON.stringify(M1)); m.cols[1].bgFit = 'contain'; m.cells[1][0].bgPos = 'left top';
  const f = foldPlan(planFromLegacy(gm(m), DS1, {}).plan);
  assert.deepStrictEqual([f.cells[0][1].bgFit, f.cells[1][1].bgFit, f.cells[1][0].bgPos], ['contain', 'contain', 'left top']);
});

test('F12 그리드 GIF 효과(data-anim-fx/anim-step/anim-gif) — 거절 아님(15 GRIDSTEP 머지 뒤 프레임 그리드 호스트도 신호등 · animation-engine.js _mkOf · 키는 호스트로 실어 감 · 앞 판 ★2 거절을 엶)', () => {
  for (const k of ['animFx', 'animStep', 'animGif']) assert.ok(!planFromLegacy(gm(M1), { ...DS1, [k]: k === 'animStep' ? '{"dwell":1.2}' : 'step-pop' }, {}).why.join(' ').includes('GIF'), k);
});

test('F13 칸 사이 줄 — 칸 테두리와 함께면 거절(옛 줄은 칸 테두리 안쪽 기준 · 수지 DOM 실측) · 켠 경계를 옛이 하나도 안 그렸으면(전부 합친 칸 안) 거절 아님 · 줄 없음', () => {
  const ds = { ...DS1, colRuleOn: '1', cellBorderWidth: '3' };
  assert.ok(planFromLegacy(gm(M1), ds, { rules: RULES, cellBorderUniform: true, cellBorderOn: true }).why.join(' ').includes('칸 사이 줄 + 칸 테두리'));
  const none = planFromLegacy(gm(M1), { ...DS1, colRuleOn: '1' }, { rules: {} });
  assert.deepStrictEqual([none.why, none.plan.gridLines], [[], null]);
});

/* ── 리뷰 2라운드(지디 261126) ── */
test('F14 ★1 숨은 칸(합친 칸 아래)의 배경 그림 — 칸 값이든 열 값이든 거절(숨은 데이터는 DECO 만 실어 그림이 조용히 사라졌다)', () => {
  const IMG = 'data:image/png;base64,iVBORw0KGgo=';
  const ds = { ...DS1, merges: JSON.stringify([{ r: 0, c: 0, rs: 1, cs: 2 }]) };
  const cellImg = JSON.parse(JSON.stringify(M1)); cellImg.cells[0][1].bgImg = IMG;
  assert.ok(planFromLegacy(gm(cellImg), ds, {}).why.join(' ').includes('숨은 칸 배경 그림'));
  const colImg = JSON.parse(JSON.stringify(M1)); colImg.cols[1].bgImg = IMG;   // 열 값 — (0,1) 은 숨고 (1,1) 은 보임
  assert.ok(planFromLegacy(gm(colImg), ds, {}).why.join(' ').includes('배경 그림'));
});

test('F15 ③ 블럭 단위 꾸밈 — 렌더러가 안 쓰는 블럭 인라인 꼴(ctx.blockStyleExtra · DOM 이 잼)·일반 효과 키(rotation·shadow·fxKind·fxOpacity)는 거절', () => {
  assert.ok(planFromLegacy(gm(M1), DS1, { blockStyleExtra: ['opacity', 'transform'] }).why.join(' ').includes('블럭 꾸밈'));
  for (const k of ['rotation', 'shadow', 'fxKind', 'fxOpacity']) assert.ok(planFromLegacy(gm(M1), { ...DS1, [k]: '1' }, {}).why.join(' ').includes('블럭 꾸밈'), k);
});

test('F16 ⑥ 행 높이 하한 0 — 프레임 행 px < 2×cellPadY 면 되돌림 행 높이 음수 대신 0', () => {
  const f = foldPlan({ cols: ['1fr'], rows: ['6px'], cellPadY: 5, merges: [], cells: [{ r: 0, c: 0, rs: 1, cs: 1, deco: {}, lines: [] }], hidden: [] });
  assert.strictEqual(f.rows[0].height, 0);
});

/* ── 미카사 11판 A(대성 261126) ── */
test('F17 ❷ 프레임 안 그리드 — 그리드 폭 모델(gridWidth)은 프레임 안이면 자리(ctx.inFrame)로 받음 · 섹션 흐름이면 거절 그대로 · 프레임 자리 밖 꼴(ctx.placeBad)은 «프레임 안 자리» 이유로 거절', () => {
  const ds = { ...DS1, gridWidth: '573', gridWidthAuto: '1' };
  assert.deepStrictEqual(planFromLegacy(gm(M1), ds, { inFrame: true }).why, []);
  assert.ok(planFromLegacy(gm(M1), ds, {}).why.join(' ').includes('그리드 자체 폭'));
  assert.ok(planFromLegacy(gm(M1), ds, { inFrame: true, placeBad: ['폭 600px ≠ 그리드 폭 모델 573'] }).why.join(' ').includes('프레임 안 자리(폭·위치)'));
});
