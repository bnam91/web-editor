/* gf-convert-rev.test.js — 그리드=프레임모드 8 CONV-REV «새 호스트 → 옛 grid-block» 순수 판(PLAN ③-1 · ③-3 판정 1).
 *   planFromHost(호스트 서술) → { why[], plan } · foldPlan(plan) → 옛 모델 · plan.ds = 블럭 dataset 축 값.
 *   호스트 서술 = DOM 읽기가 만드는 평범한 객체(열·행 track · 간격 · 병합 · from 표식 · 칸마다 gfCell · 자식 블럭 목록).
 *   자: 앞 변환(planFromLegacy)이 지은 그대로면 왕복 ≡ normalize · 글자만 고치면 text/textHtml 만 바뀜 ·
 *       매핑 밖(px 열 · 표식 없는 글 블럭 · 그림 등 · 칸 안 프레임(깊이 3) · 꼴을 바꾼 줄)은 거절 + 이유. */
const test = require('node:test');
const assert = require('node:assert');
const { planFromLegacy, planFromHost, foldPlan } = require('../../js/frame-grid-convert.js');

const txt = (type, text, extra) => ({ type, text, ...extra });
const M1 = {
  cols: [
    { width: 1, bg: '#eeeeee', padding: 12, lines: [txt('h2', '제목'), txt('body', '본문', { marginTop: 8 })] },
    { width: 2, align: 'center', lines: [txt('label', '라벨'), { type: 'gap', height: 20 }, txt('caption', '캡션', { color: '#ff0000' })] },
  ],
  rows: [{ height: 'auto' }, { height: 120 }],
  cells: [[{}, { bg: '#123456' }], [{ lines: [txt('h3', '셋')], valign: 'middle', radius: 8 }, { lines: [] }]],
};
const gm = (m) => ({ cols: m.cols, rows: m.rows, cells: [m.cols.map((c, i) => ({ lines: c.lines || [], ...((m.cells[0] || [])[i] || {}) })), ...m.cells.slice(1)] });
const DS1 = { gap: '16', rowGap: '10', merges: '[]', valign: 'top', cellPadY: '5' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* 구분선 블럭 서술 — 지을 때 찍은 dataset 한 벌(gfDvd)과 지금 dataset(dvd) · css = 블럭 margin-top(앞 변환이 «marginTop − 8»로 적은 값). */
const dvdKid = (l) => {
  const v = { lineColor: l.color || '#e0e0e0', lineStyle: 'solid', lineWeight: String(l.height || 1), padV: '8', padH: '0', lineDir: 'horizontal' };
  if (l.widthPct < 100) v.lineWidthPct = String(l.widthPct);
  if (l.align && l.align !== 'center') v.lineAlign = l.align;
  const mt = l.marginTop !== undefined ? `${l.marginTop - 8}px` : '';
  return { kind: 'divider', gfLine: JSON.stringify(l), gfDvd: JSON.stringify(v), dvd: { ...v }, css: mt, gfCss: mt };
};
/* «지은 호스트»를 손으로 서술 — 변환기 DOM 판이 남기는 표식 그대로(다른 손). css 는 아무 문자열이면 된다(gfCss 와 같기만). */
function hostOf(plan) {
  return {
    cols: plan.cols, rows: plan.rows, colGap: plan.colGap, rowGap: plan.rowGap, merges: plan.merges,
    from: { valign: plan.valign, cellPadY: plan.cellPadY, rowGap: plan.rowGap, colGap: plan.colGap }, clip: 'false',
    hidden: plan.hidden && plan.hidden.length ? JSON.stringify(plan.hidden) : undefined,   // 호스트 data-gf-hidden(가려진 칸)
    cells: plan.cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs, gfRc: `${k.r},${k.c},${k.rs},${k.cs}`, clip: 'false', gfCell: JSON.stringify(k.deco),
      kids: k.lines.map((l, i) => (l.type === 'divider' ? dvdKid(l)
        : l.type === 'gap'
        ? { kind: 'gap', gfLine: JSON.stringify(l), css: `height:${l.height}px`, gfCss: `height:${l.height}px` }
        : { kind: 'text', gfLine: JSON.stringify(l), css: `font-size:${i}px`, gfCss: `font-size:${i}px`, gfHtml: esc(l.text), html: esc(l.text), text: l.text, plain: true })) })),
  };
}
const normalize = (m) => foldPlan(planFromLegacy(gm(m), DS1, {}).plan);   // 앞 판(F1 이 normalize 와 대조) 을 자로 쓴다

test('R1 왕복 — 지은 그대로면 옛 모델 ≡ · dataset 축 값(valign·cellPadY·간격·병합)', () => {
  const ds = { ...DS1, merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) };
  const p0 = planFromLegacy(gm(M1), ds, {}).plan;
  const p = planFromHost(hostOf(p0));
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual(foldPlan(p.plan), foldPlan(p0));
  assert.deepStrictEqual(p.plan.ds, { valign: 'top', cellPadY: '5', rowGap: '10', colGap: '16', merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) });
  assert.deepStrictEqual(foldPlan(p.plan).rows, [{ height: 'auto' }, { height: 120 }]);
});

test('R2 글자만 고침 — text 가 DOM 글로 · 서식이 있으면 textHtml · 다른 키 그대로', () => {
  const h = hostOf(planFromLegacy(gm(M1), DS1, {}).plan);
  Object.assign(h.cells[0].kids[0], { html: '새 제목', text: '새 제목' });
  Object.assign(h.cells[0].kids[1], { html: '<b>굵</b>게', text: '굵게', plain: false });
  const m = foldPlan(planFromHost(h).plan);
  assert.deepStrictEqual(m.cols[0].lines[0], txt('h2', '새 제목'));
  assert.deepStrictEqual(m.cols[0].lines[1], txt('body', '굵게', { marginTop: 8, textHtml: '<b>굵</b>게' }));
  assert.deepStrictEqual(m, { ...normalize(M1), cols: m.cols });
});

test('R3 거절 — px 열 · 표식 없는 글 · 그림 블럭 · 칸 안 프레임 · 꼴 바꾼 줄 · 이상한 행 · 꾸밈 바꾼 칸', () => {
  const h = hostOf(planFromLegacy(gm(M1), DS1, {}).plan);
  h.cols = ['200px', '2fr']; h.rows = ['auto', 'min-content'];
  h.cells[0].kids.push({ kind: 'text', css: '', html: 'x', text: 'x' }, { kind: 'other', name: 'image-block' }, { kind: 'frame' });
  h.cells[1].kids[0].css = 'font-size:99px';
  Object.assign(h.cells[2], { cellCss: '["#000"]', gfCellCss: '["#123456"]' });
  h.cells[1].clip = 'true'; h.clip = undefined;   // 변환 뒤 «내용 자르기» 켬 — 옛 칸·블럭에 자리 없음   // 변환 뒤 칸 배경을 바꿈 — gfCell 이 낡았다
  const why = planFromHost(h).why.join(' | ');
  for (const w of ['px 열', '행 높이', '표식 없는 글', 'image-block', '칸 안 프레임', '꼴을 바꾼 줄', '꾸밈을 바꾼 칸', '내용 자르기를 켠 칸', '호스트 내용 자르기']) assert.ok(why.includes(w), `${w} — ${why}`);
});

test('R4 병합에 가려진 칸 — 옛 데이터(줄·꾸밈)가 계획 hidden 으로 실려 되돌림에 그대로 돌아온다(DOM B1 이 찾은 유실)', () => {
  const ds = { ...DS1, merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) };
  const p0 = planFromLegacy(gm(M1), ds, {}).plan;
  assert.deepStrictEqual(p0.hidden, [{ r: 1, c: 0, deco: { bg: '#eeeeee', padding: 12, valign: 'middle', radius: 8 }, lines: [txt('h3', '셋')] }]);
  const h = { ...hostOf(p0), hidden: JSON.stringify(p0.hidden) };
  const m = foldPlan(planFromHost(h).plan);
  assert.deepStrictEqual(m.cells[1][0], { lines: [txt('h3', '셋')], valign: 'middle', bg: '#eeeeee', padding: 12, radius: 8 });
});

test('R5 구분선 블럭 — 안 고치면 옛 줄 그대로 · 굵기/색/%/정렬 고치면 그 키만 · 옛 줄에 없는 꼴·표식 없음·여백 바꿈은 거절', () => {
  const m = JSON.parse(JSON.stringify(M1));
  const D0 = { type: 'divider', height: 30, color: '#ff8800', widthPct: 40, align: 'right' };
  const D1 = { type: 'divider', height: 2, widthPct: 60, marginTop: 20 };
  m.cols[0].lines.push(D0); m.cells[1][0].lines.push(D1);
  const p0 = planFromLegacy(gm(m), DS1, {}).plan;
  const same = planFromHost(hostOf(p0));
  assert.deepStrictEqual(same.why, []);
  assert.deepStrictEqual(foldPlan(same.plan), foldPlan(p0));
  const h = hostOf(p0);
  const k0 = h.cells[0].kids[2], k1 = h.cells.find((k) => k.r === 1 && k.c === 0).kids[1];
  Object.assign(k0.dvd, { lineWeight: '12', lineColor: '#000000' }); delete k0.dvd.lineWidthPct;   // % 지움 = 꽉참
  k1.dvd.lineAlign = 'left';
  const f = foldPlan(planFromHost(h).plan);
  assert.deepStrictEqual(f.cols[0].lines[2], { type: 'divider', height: 12, color: '#000000', align: 'right' });
  assert.deepStrictEqual(f.cells[1][0].lines[1], { ...D1, align: 'left' });
  const bad = hostOf(p0);
  bad.cells[0].kids[2].dvd.lineStyle = 'dashed';
  bad.cells[0].kids.push({ kind: 'divider', dvd: {}, css: '', gfCss: '' });
  bad.cells.find((k) => k.r === 1 && k.c === 0).kids[1].css = '30px';
  const why = planFromHost(bad).why.join(' | ');
  for (const w of ['옛 줄에 없는 구분선 꼴', 'lineStyle', '표식 없는 구분선', '꼴을 바꾼 줄']) assert.ok(why.includes(w), `${w} — ${why}`);
});

test('R6 칸 테두리 되돌림 — 호스트 표식(from.cellBorder)의 옛 키가 plan.ds 로', () => {
  const ds = { ...DS1, cellBorderWidth: '3', cellBorderStyle: 'dashed', cellBorderColor: '#ff0000' };
  const p0 = planFromLegacy(gm(M1), ds, { cellBorderUniform: true }).plan;
  const h = hostOf(p0); h.from.cellBorder = p0.cellBorder;
  const p = planFromHost(h);
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual([p.plan.ds.cellBorderWidth, p.plan.ds.cellBorderStyle, p.plan.ds.cellBorderColor], ['3', 'dashed', '#ff0000']);
});

test('R7 칸 사이 줄·외곽선 되돌림 — 호스트 표식의 옛 키가 plan.ds 로 · 줄 모델을 바꿨으면 거절', () => {
  const p0 = planFromLegacy(gm(M1), { ...DS1, colRuleOn: '1', blockOutline: 'top,right,bottom,left' }, { rules: { col: { w: 4, color: '#f00', inset: 0, span: 'cell' }, row: { w: 1, color: '#000', inset: 0, span: 'cell' } }, outlineUniform: true }).plan;
  const h = hostOf(p0);
  Object.assign(h.from, { lines: p0.legacyLines, outline: p0.legacyOutline });
  h.gridLines = h.gfLines = JSON.stringify(p0.gridLines); h.hostCss = h.gfHostCss = 'x';
  const p = planFromHost(h);
  assert.deepStrictEqual(p.why, []);
  assert.deepStrictEqual([p.plan.ds.colRuleOn, p.plan.ds.blockOutline], ['1', 'top,right,bottom,left']);
  const bad = { ...h, gridLines: '{"col":{"on":true,"w":9}}', hostCss: 'y' };
  const why = planFromHost(bad).why.join(' ');
  for (const w of ['칸 선을 바꾼', '호스트 꾸밈을 바꾼']) assert.ok(why.includes(w), `${w} — ${why}`);
});

test('R8 옛 블럭 dataset 키 «전부» 되돌림 — 변환기가 다시 짓지 않는 키(꺼 둔 블럭 배경 설정 · 모르는 키)는 호스트 표식 from.keep 으로 그대로', () => {
  const p0 = planFromLegacy(gm(M1), DS1, {}).plan;
  const h = hostOf(p0); h.from.keep = { blockBgColor: '#ff0000', blockBgOpacity: '40', someFutureKey: 'x' };
  const p = planFromHost(h);
  assert.deepStrictEqual([p.plan.ds.blockBgColor, p.plan.ds.blockBgOpacity, p.plan.ds.someFutureKey], ['#ff0000', '40', 'x']);
  assert.strictEqual(p.plan.ds.rowGap, '10', '다시 짓는 키는 계산값이 이긴다');
});

/* ── 리뷰 1라운드(지디 261126) ── */
test('R9 ★1 숨은 칸 짝 — 변환 뒤 칸 자리·합침이 바뀌면(트랙 옮김·풀기·지움) 되돌리기 거절 · 범위 밖 숨은 칸에도 던지지 않음', () => {
  const ds = { ...DS1, merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) };
  const p0 = planFromLegacy(gm(M1), ds, {}).plan;
  const moved = hostOf(p0); moved.cells.forEach((k) => { k.c = 1 - k.c; });   // 예A: 0열 ↔ 1열 옮김 — 표식 gfRc 는 옛 자리
  assert.ok(planFromHost(moved).why.join(' ').includes('숨은 칸'));
  const unmerged = hostOf(p0); Object.assign(unmerged.cells[0], { rs: 1 }); unmerged.cells.push({ r: 1, c: 0, rs: 1, cs: 1, clip: 'false', kids: [] });   // 예B: 풀기 → 빈 칸
  assert.ok(planFromHost(unmerged).why.join(' ').includes('숨은 칸'));
  const cut = hostOf(p0); cut.rows = ['auto']; cut.cells = cut.cells.filter((k) => k.r === 0);   // 행 지움 → 숨은 (1,0) 범위 밖
  assert.doesNotThrow(() => { const r = planFromHost(cut); if (r.plan) foldPlan(r.plan); });
  assert.ok(planFromHost(cut).why.join(' ').includes('숨은 칸'));
});

test('R10 ★6 호스트 바로 아래 칸 아닌 블럭 — 되돌리기 거절(조용히 사라지지 않게)', () => {
  const h = hostOf(planFromLegacy(gm(M1), DS1, {}).plan); h.strays = ['image-block'];
  assert.ok(planFromHost(h).why.join(' ').includes('칸 밖 블럭'));
});
