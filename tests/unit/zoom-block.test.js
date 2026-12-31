/* 단위 하네스 — 확대블럭(zoom-block)
 * 실행: node --test tests/unit/*.test.js tests/unit/*.test.mjs
 *
 * 두 갈래로 잰다.
 *   ⓐ 기하 — js/blocks/zoom-geometry.js 를 tmp `.mjs` 사본으로 «진짜 실행»한다
 *      (tests/unit/aifill-goya-asset.test.js 의 수법. 이 레포는 package.json 이
 *       "type":"commonjs" 라 js/**.js 를 node 가 그냥은 못 읽는다).
 *      ★그래서 기하를 zoom-block.js 에서 «떼어» zoom-geometry.js 로 뒀다 —
 *        모듈 최상단에 window 접근이 하나라도 있으면 그 import 가 ReferenceError 로 죽는다.
 *   ⓑ 배선 — 신규 블록 체크리스트 5곳 + 금지사항. 소스는 «반드시» _srcread.js 의 readSrc() 로
 *      읽고(CRLF 체크아웃에서 파일이 통째로 안 도는 것 방지), 주석은 stripComments() 로 «구문»으로
 *      거른 뒤에 센다.
 *      ★★거르개 자신에게도 대조를 붙였다(ⓑ-0) — 오늘 팀이 「금지 주석을 위반으로 세어」
 *        dev 를 빨갛게 만든 사고가 있었다. 거르개가 ①주석을 정말 지우는지 ②코드는 안 지우는지
 *        (특히 문자열 안의 `http://...` 를 «//주석»으로 오인해 잘라먹지 않는지) 둘 다 잰다.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { readSrc } = require('./_srcread.js');
const { sliceBlock, sliceCall } = require('./_slice-block.js');
const { mkTmpRoot } = require('./_tmproot.js');

const ROOT = path.resolve(__dirname, '../..');

/* ── 주석 거르개 — «구문»으로 거른다 ─────────────────────────────────────────
 *  · /* … *\/ 블록은 줄을 넘어가도 상태를 들고 지운다(이 레포 주석은 이어지는 줄이
 *    `*` 로 시작하지 않는 경우가 흔해서, 「`*` 로 시작하는 줄만 버리기」로는 새어나간다).
 *  · // 는 «줄 맨 앞» 것만 지운다. 줄 중간까지 지우면 문자열 안의
 *    'http://www.w3.org/2000/svg' 를 잘라먹어 «코드가 사라진다»(= 검사가 조용히 눈멀음).
 * ───────────────────────────────────────────────────────────────────────── */
function stripComments(src) {
  const out = [];
  let inBlock = false;
  for (const line of String(src).split('\n')) {
    let l = line;
    if (inBlock) {
      const e = l.indexOf('*/');
      if (e < 0) { out.push(''); continue; }
      l = l.slice(e + 2); inBlock = false;
    }
    /* ★따옴표 «안»의 /* · // 는 주석이 아니다 — 한 글자씩 훑어 인용 상태를 들고 간다.
       ⛔이 줄이 없으면 `inp.accept = 'image/[*]'` 의 [*] 를 주석 시작으로 읽고 «파일 끝까지»
         삼킨다(실제로 그랬다 — 검사 둘이 「없다」고 빨개져서 잡혔다).
         `'http://…'` 는 앞서 「줄 맨 앞 // 만」 규칙으로 이미 살렸는데, 이건 그 규칙을 빠져나갔다.
       ⚠️여러 줄 템플릿 리터럴은 이 한 줄 상태기가 못 따라간다 — 그 안에 /[*] 를 쓰면
         여전히 잘린다. 이 레포엔 그런 자리가 없다(검사 ⓑ-0-3 이 그걸 «세서» 지킨다). */
    let res = '', q = null;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (q) {
        res += c;
        if (c === '\\') { if (i + 1 < l.length) { res += l[++i]; } continue; }
        if (c === q) q = null;
        continue;
      }
      if (c === "'" || c === '"' || c === '`') { q = c; res += c; continue; }
      if (c === '/' && l[i + 1] === '*') {
        const e = l.indexOf('*/', i + 2);
        if (e < 0) { inBlock = true; i = l.length; break; }
        i = e + 1; continue;                      // 한 줄 안에서 닫히면 건너뛴다
      }
      if (c === '/' && l[i + 1] === '/') { i = l.length; break; }   // 줄 나머지는 주석
      res += c;
    }
    out.push(res);
  }
  return out.join('\n');
}

const RAW = {
  geom:   readSrc(ROOT, 'js', 'blocks', 'zoom-geometry.js'),
  block:  readSrc(ROOT, 'js', 'blocks', 'zoom-block.js'),
  prop:   readSrc(ROOT, 'js', 'props', 'prop-zoom.js'),
  helpers: readSrc(ROOT, 'js', 'props', '_helpers.js'),
  editor: readSrc(ROOT, 'js', 'editor.js'),
  layer:  readSrc(ROOT, 'js', 'panels', 'layer-panel-items.js'),
  drag:   readSrc(ROOT, 'js', 'block-drag.js'),
  css:    readSrc(ROOT, 'css', 'editor-blocks.css'),
  html:   readSrc(ROOT, 'index.html'),
  save:   readSrc(ROOT, 'js', 'io', 'save-load.js'),
  handles: readSrc(ROOT, 'js', 'overlay-handles.js'),
  dragu:   readSrc(ROOT, 'js', 'drag-utils.js'),
  multisel: readSrc(ROOT, 'js', 'props', 'prop-multisel.js'),
  assets:  readSrc(ROOT, 'js', 'panels', 'assets-panel.js'),
  overlay: readSrc(ROOT, 'js', 'selection-overlay.js'),
  sticker: readSrc(ROOT, 'js', 'blocks', 'sticker-block.js'),
  stickerSel: readSrc(ROOT, 'js', 'sticker-select.js'),
  gradientSel: readSrc(ROOT, 'js', 'gradient-select.js'),
  annotSel:    readSrc(ROOT, 'js', 'annotation-select.js'),   // ⓑ-20b 음성 계열(1013t2C1)
  layout:  readSrc(ROOT, 'css', 'editor-layout.css'),
  extra:   readSrc(ROOT, 'css', 'editor-extra.css'),
  /* ★2026-09-20 — _blockRotationDeg 의 «본체»가 js/frame-geometry.js 로 옮겨졌다
     (0920b-overlay-extend: 오버레이 공용 모듈도 같은 판정을 써야 하는데 overlay-handles.js 는
      무거워 import 할 수 없다). ⓑ-ROT-5 가 그 사슬을 새 자리에서 잰다. */
  frameGeom: readSrc(ROOT, 'js', 'frame-geometry.js'),
};
const SRC = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, stripComments(v)]));
// 「확대블럭엔 전용 선택 모듈이 없다」는 «전제»도 재서 쓴다(있으면 위 판정 기준이 달라진다)
RAW.hasZoomSelect = fs.existsSync(path.join(ROOT, 'js', 'zoom-select.js'));

/* ── ⓑ-0 거르개 자신의 대조 ────────────────────────────────────────────────── */
test('ⓑ-0-1 거르개는 주석을 «정말» 지운다 (금지어가 주석에만 있는 자리로 잰다)', () => {
  assert.ok(RAW.geom.includes('linearGradient'), '전제: zoom-geometry.js 주석에 금지어 설명이 있다');
  assert.equal(SRC.geom.includes('linearGradient'), false, '거른 뒤엔 그 주석이 남으면 안 된다');
});

test('ⓑ-0-2 거르개는 «코드»는 안 지운다 — 문자열 안의 `//` 를 주석으로 오인하지 않는다', () => {
  assert.ok(RAW.geom.includes('http://www.w3.org/2000/svg'), '전제: xmlns 문자열이 소스에 있다');
  assert.ok(SRC.geom.includes('http://www.w3.org/2000/svg'),
    '줄 중간의 // 까지 자르면 이 줄이 사라진다 = 아래 금지검사들이 조용히 눈먼다');
  assert.ok(SRC.block.includes('function renderZoomBlock'), '함수 정의는 남아야 한다');
  assert.ok(SRC.geom.includes('export function silhouette'), '기하 함수 정의는 남아야 한다');
});

/* ── ⓐ 기하 — 진짜 실행 ────────────────────────────────────────────────────── */
const SRC_MOD = path.resolve(ROOT, 'js/blocks/zoom-geometry.js');
let _modP = null;
function loadGeom() {
  if (!_modP) {
    const dir = mkTmpRoot('zoom-geom-');
    const mjs = path.join(dir, 'zoom-geometry.mjs');
    fs.copyFileSync(SRC_MOD, mjs);
    _modP = import(pathToFileURL(mjs).href);
  }
  return _modP;
}

const ST = {
  shape: 'rect', angle: 0, length: 170, spread: 0,
  maxop: 30, curve: 100, narrow: 62, size: 260, rot: 0,
  fill: '#cfd6e0', shadow: 'on', bd: 'off', bdw: 6, bdc: '#ffffff', bdr: 0,
  w: null, h: null,
};
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

test("ⓑ-0-3 거르개는 «문자열 안»의 /* 를 주석으로 오인하지 않는다", () => {
  /* ⛔실제로 오인해서 파일 뒤를 통째로 삼켰다(prop-zoom 의 inp.accept = 'image/[*]').
     ★그때 「없다」로 빨개진 검사가 둘이었고, 그 덕에 잡혔다 — 「0건」은 대조가 있어야 측정이다. */
  const sample = "const a = 'image/*'; const keep = 1; /* 진짜주석 */ const b = 2;";
  const got = stripComments(sample);
  assert.ok(got.includes("'image/*'"), '문자열 안의 별표를 주석으로 읽었다');
  assert.ok(got.includes('const keep = 1;') && got.includes('const b = 2;'), '뒤가 잘렸다');
  assert.equal(got.includes('진짜주석'), false, '진짜 주석은 지워야 한다');
  // ★실물 대조 — 이 레포에서 실제로 그 자리를 갖는 파일이 «끝까지» 살아남나
  assert.ok(SRC.prop.includes('window.showZoomProperties = showZoomProperties'),
    'prop-zoom.js 의 마지막 줄이 사라졌다 — 거르개가 중간에서 삼켰다');
  /* ⚠️한계는 «단언하지 않고» 적는다: 여러 줄 템플릿 리터럴 안의 /[*] 는 이 한 줄 상태기가
     못 따라간다. 처음엔 「그런 자리가 없다」를 정규식으로 세려 했는데 백틱 짝을 못 맞춰
     오탐이 났다 — ⛔못 재는 것을 단언하면 그 검사가 거짓말을 한다. 그래서 뺐다.
     대신 «실물 대조»(위 두 줄)가 실제 파일이 끝까지 살아남는지를 잰다. */
});

test('ⓐ-1 rect 실루엣은 «광원을 마주보는 두 꼭짓점»이다 (+양성대조: 무한광원 근사는 다르게 답한다)', async () => {
  const g = await loadGeom();
  const L = g.lightPoint(0, 300, 0, 0);
  const [A, B] = g.silhouette('rect', 130, 0, L, 0, 0);
  // ★리터럴로 적는다: r=130, 6.5:3.5 → 꼭짓점 (±130, ±70). 광원은 (300,0).
  const got = [A, B].map(p => `${p.x},${p.y}`).sort();
  assert.deepEqual(got, ['130,-70', '130,70'].sort());

  // ★양성대조 — 「축에 수직인 극점」(광원이 «무한히 멀 때»만 맞는 근사)로 골랐다면
  //   각도 기준을 도형 중심에 두게 된다. 그 산식이 «같은 답을 내지 않음»을 보여야
  //   이 검사가 「아무 두 점이나 통과시키는 것」이 아님이 증명된다.
  const ps = g.shapePts('rect', 130, 0, 0, 0);
  const perp = ps.slice().sort((p, q) => Math.abs(q.y) - Math.abs(p.y)).slice(0, 2);
  const perpKeys = perp.map(p => `${p.x},${p.y}`).sort();
  assert.notDeepEqual(perpKeys, got, '두 방식이 같은 답이면 이 검사는 아무것도 못 가른다');
});

test('ⓐ-1b ★실루엣은 «지지선» 조건을 만족한다 — 갈리는 자리를 «계산»으로 고른다', async () => {
  const g = await loadGeom();
  /* ⛔예전엔 갈리는 (각도)를 «사람이» 찾아 박아 뒀다. 두 번 놓쳤다:
       0.625 → 2/3 로 비율이 바뀌자 각도를 20°로 옮겼고, 7/13 에서 다시 15°로 옮겼는데
       ★그때 «길이»를 300 으로 같이 올려 갈림을 밖으로 밀어냈다 — 한 축만 다시 찾으면
       다른 축이 그걸 무효로 만든다. 결과: M2 를 «못 잡는» 검사가 됐다(Evaluator 실측).
     ⇒ 사람이 다시 찾는 구조를 없앤다. 근사 산식을 여기 두고 «참 ≠ 근사» 인 (각도, 길이)를
       검사가 «찾아서» 그 점에서 잰다. 비율이 또 바뀌어도 안 썩는다. */
  const R = 130;
  const approx = (kind, r, rot, L, cx, cy) => {   // 「축에 수직인 극점」 = 무한광원 근사
    const ps = g.shapePts(kind, r, rot, cx, cy);
    const base = Math.atan2(cy - L.y, cx - L.x);
    let lo = ps[0], hi = ps[0], lv = 1e9, hv = -1e9;
    for (const pt of ps) {
      let q = Math.atan2(pt.y - cy, pt.x - cx) - base;
      while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI;
      if (q < lv) { lv = q; lo = pt; } if (q > hv) { hv = q; hi = pt; }
    }
    return [lo, hi];
  };
  const key = (pts) => pts.map(pt => `${pt.x.toFixed(3)},${pt.y.toFixed(3)}`).sort().join('|');

  // ★갈리는 자리를 «찾는다» — 각도 × 길이 격자를 훑는다(갈림은 각도만의 성질이 아니다)
  let pick = null;
  for (const ang of [5, 10, 15, 20, 25, 30, 40, 50, 60]) {
    for (const len of [R + 40, 170, 200, 250, 300, 400, 600]) {
      const L = g.lightPoint(ang, len, 0, 0);
      if (key(g.silhouette('rect', R, 0, L, 0, 0)) !== key(approx('rect', R, 0, L, 0, 0))) {
        pick = { ang, len, L }; break;
      }
    }
    if (pick) break;
  }
  assert.ok(pick, '★두 산식이 «어디서도» 안 갈린다 — 그러면 이 검사가 M2 를 못 잡는다(구조가 썩었다)');

  const [A, B] = g.silhouette('rect', R, 0, pick.L, 0, 0);
  const ps = g.shapePts('rect', R, 0, 0, 0);

  /* 지지선 조건: L–P 를 지나는 직선의 «한쪽»에 도형 전체가 있어야 한다.
     ★근사는 이 조건을 어긴다 — 그래서 M2 가 여기서 잡힌다. */
  const sideOk = (P) => {
    const ux = P.x - pick.L.x, uy = P.y - pick.L.y;
    const cr = ps.map(q => ux * (q.y - pick.L.y) - uy * (q.x - pick.L.x));
    return cr.every(c => c >= -1e-6) || cr.every(c => c <= 1e-6);
  };
  assert.ok(sideOk(A), `ang=${pick.ang} len=${pick.len}: A 가 지지선이 아니다 — 실루엣이 아니다`);
  assert.ok(sideOk(B), `ang=${pick.ang} len=${pick.len}: B 가 지지선이 아니다 — 실루엣이 아니다`);

  // ★그리고 «그 자리에서» 근사와 답이 다르다 — 이게 이 검사가 M2 를 잡는 이유다
  assert.notEqual(key([A, B]), key(approx('rect', R, 0, pick.L, 0, 0)),
    `ang=${pick.ang} len=${pick.len}: 근사와 답이 같다 — 표본이 둘을 못 가른다`);
});

test('ⓐ-2 circle 실루엣은 «접점»이다 — |CA|=r 이고 LA ⊥ CA', async () => {
  const g = await loadGeom();
  const L = g.lightPoint(0, 200, 0, 0);
  const [A, B] = g.silhouette('circle', 80, 0, L, 0, 0);
  for (const P of [A, B]) {
    assert.ok(Math.abs(Math.hypot(P.x, P.y) - 80) < 1e-9, '접점은 원 위에 있다');
    const dot = (P.x - L.x) * (P.x - 0) + (P.y - L.y) * (P.y - 0);
    assert.ok(Math.abs(dot) < 1e-9, `접선 성질 위반: dot=${dot}`);
  }
  assert.ok(dist(A, B) > 1, '두 접점이 겹치면 안 된다');
});

test('ⓐ-3 광원이 도형 안이면 circle 은 «퇴화»를 명시적으로 돌려준다(NaN 아님)', async () => {
  const g = await loadGeom();
  const L = g.lightPoint(0, 10, 0, 0);
  const [A, B] = g.silhouette('circle', 80, 0, L, 0, 0);
  assert.deepEqual(A, { x: 0, y: 0 });
  assert.deepEqual(B, { x: 0, y: 0 });
});

test('ⓐ-4 띠: A·B 쪽이 최대농도, a·b 쪽이 0, 그 사이는 단조감소', async () => {
  const g = await loadGeom();
  const geo = g.computeZoomGeometry(ST, null);
  const html = g.strips(geo.A, geo.B, geo.a, geo.b, 64, 1.0, 0.3);
  const ops = [...html.matchAll(/fill-opacity="([\d.]+)"/g)].map(m => parseFloat(m[1]));
  assert.equal(ops.length, 64);
  assert.ok(Math.abs(ops[0] - 0.3 * (1 - 0.5 / 64)) < 1e-4, `첫 띠 농도=${ops[0]}`);
  assert.ok(ops[63] < 0.005, `마지막 띠는 거의 투명이어야: ${ops[63]}`);
  for (let i = 1; i < ops.length; i++) assert.ok(ops[i] < ops[i - 1], `단조감소 위반 @${i}`);
});

test('ⓐ-5 ★비대칭 a·b 에서도 «윗변 전체가 한 농도»다 (선형 그라데이션이면 갈린다 — 대조로 잰다)', async () => {
  const g = await loadGeom();
  const geo = g.computeZoomGeometry(ST, null);
  const A = geo.A, B = geo.B;
  // a 는 광원 근처, b 는 «훨씬 멀리» — 축 방향 거리가 크게 다른 «그 상황»을 만든다.
  const a = { x: 170, y: 19 };
  const b = { x: 420, y: -60 };
  const PW = 1.0, MAXOP = 0.3;

  const html = g.strips(A, B, a, b, 40, PW, MAXOP);
  const polys = [...html.matchAll(/points="([^"]+)" fill="#000" fill-opacity="([\d.]+)"/g)];
  assert.equal(polys.length, 40);
  const last = polys[polys.length - 1];
  const pts = last[1].split(' ').map(s => s.split(',').map(Number));
  // 마지막 띠의 t1=1 쪽 두 점이 곧 a 와 b 다 — «한 폴리곤 = 한 농도» 라 둘이 갈릴 수가 없다.
  const has = (p) => pts.some(q => Math.abs(q[0] - p.x) < 0.01 && Math.abs(q[1] - p.y) < 0.01);
  assert.ok(has(a) && has(b), 'a·b 가 같은(마지막) 띠의 두 끝이어야 한다');
  assert.ok(parseFloat(last[2]) < 0.005, '그 띠의 농도는 0 에 가깝다');

  // ★대조 — 「축에 수직인 등농도선」(=linearGradient) 모델로 재면 a 와 b 의 농도가 «갈린다».
  const mAB = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  const mab = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const ax = mab.x - mAB.x, ay = mab.y - mAB.y, alen = Math.hypot(ax, ay);
  const linOp = (p) => {
    const s = ((p.x - mAB.x) * ax + (p.y - mAB.y) * ay) / (alen * alen);
    return Math.pow(1 - Math.min(1, Math.max(0, s)), PW) * MAXOP;
  };
  const gap = Math.abs(linOp(a) - linOp(b));
  assert.ok(gap > 0.02, `선형 모델이 안 갈리면 이 대조가 무의미하다: gap=${gap}`);
});

/* ★ⓐ-6 은 «갈아엎었다»(2026-09-08). 옛 단언은 「|AB| 가 spread 만큼 커진다」였다 —
   그건 A·B 를 «직선»으로 밀어내던 판이고, 현빈이 그걸 콕 집어 물렀다:
     「벌리기 슬라이드를 하면 c,d의 거리가 벌어지는데 «그게아니고», … 쉐이프 선따라서 가고」
   ⇒ 이제 두 점은 «둘레를 탄다». 사각형에서는 긴 변 길이가 그대로(140)인 채 미끄러진다.
   ⛔옛 단언을 남겨 두면 «현빈이 무른 동작»을 검사가 도로 강제한다. 그래서 지우고 바꾼다.
   자세한 그물은 tests/unit/zoom-spread-outline.test.mjs 가 친다. 여기선 «옛 모델이 아니다»만 못박는다. */
test('ⓐ-6 spread 는 A·B 를 «도형 선을 따라» 미끄러뜨린다 (직선으로 밀어내지 «않는다»)', async () => {
  const g = await loadGeom();
  const base = g.computeZoomGeometry({ ...ST, spread: 0 }, null);
  const wide = g.computeZoomGeometry({ ...ST, spread: 60 }, null);
  assert.ok(dist(base.A, wide.A) > 1, '전제: spread 가 A 를 «실제로» 움직였다');
  // 옛 모델(직선 밀어내기)이 내놓았을 자리 — 그것과 «달라야» 한다
  const d0 = dist(base.A, base.B), ux = (base.B.x - base.A.x) / d0, uy = (base.B.y - base.A.y) / d0;
  const oldA = { x: base.A.x - ux * 30, y: base.A.y - uy * 30 };
  assert.ok(dist(wide.A, oldA) > 1, '직선 밀어내기로 되돌아갔다');
  // 새 계약: 긴 변 길이는 그대로고(사각형), 점은 «도형 위»에 남는다
  assert.ok(Math.abs(dist(wide.A, wide.B) - d0) < 1e-9, '사각형에서 긴 변은 미끄러질 뿐 길이가 안 변한다');
});

test('ⓐ-7 narrow 는 «광원 위에 중심을 둔» 짧은 변을 만든다 (|ab| = |AB|·k)', async () => {
  const g = await loadGeom();
  const geo = g.computeZoomGeometry({ ...ST, narrow: 62 }, null);
  const k = 1 - 62 / 100;
  assert.ok(Math.abs(dist(geo.a, geo.b) - dist(geo.A, geo.B) * k) < 1e-9);
  const mid = { x: (geo.a.x + geo.b.x) / 2, y: (geo.a.y + geo.b.y) / 2 };
  assert.ok(dist(mid, geo.L) < 1e-9, '짧은 변의 중점은 광원이다');
});

test('ⓐ-8 rot 은 실루엣을 «실제로» 바꾼다 (square 45°)', async () => {
  const g = await loadGeom();
  const L = g.lightPoint(0, 300, 0, 0);
  const s0 = g.silhouette('square', 80, 0, L, 0, 0);
  const s45 = g.silhouette('square', 80, 45, L, 0, 0);
  assert.ok(dist(s0[0], s45[0]) > 1 || dist(s0[1], s45[1]) > 1);
});

test('ⓐ-9 ★a·b 는 «언제나 자동»으로 방향을 따라간다 — 끈 뒤에만 안 따라간다', async () => {
  const g = await loadGeom();
  const at0  = g.computeZoomGeometry({ ...ST, angle: 0 },  null);
  const at90 = g.computeZoomGeometry({ ...ST, angle: 90 }, null);
  assert.ok(dist(at0.a, at90.a) > 1, '자동인데 방향을 바꿔도 안 움직이면 광원과 그림자가 따로 논다');

  const pin = { a: { x: 11, y: 22 }, b: { x: 33, y: 44 } };
  const p0  = g.computeZoomGeometry({ ...ST, angle: 0 },  pin);
  const p90 = g.computeZoomGeometry({ ...ST, angle: 90 }, pin);
  assert.deepEqual(p0.a, pin.a);
  assert.deepEqual(p90.a, pin.a);
  assert.deepEqual(p90.b, pin.b);
  // 자동값은 그래도 같이 돌려준다 — 「자동으로 되돌리기」가 계산을 다시 안 해도 되게.
  assert.ok(dist(p0.autoA, p90.autoA) > 1);
});

test('ⓐ-10 ★마크업 실측 — buildZoomInner 가 실제로 내보내는 것을 «파싱해서» 잰다', async () => {
  const g = await loadGeom();
  const html = g.buildZoomInner({ ...ST, fill: '#cfd6e0' }, null);

  assert.equal(html.includes('NaN'), false, 'NaN 이 한 글자라도 새면 SVG 가 통째로 안 그려진다');
  assert.equal(html.includes('linearGradient'), false, '내보내는 마크업에도 선형이 없어야 한다');
  assert.equal((html.match(/<svg\b/g) || []).length, 2, 'SVG 는 둘 — 본체 + 손잡이 층');
  assert.equal((html.match(/<polygon[^>]*fill="#000"/g) || []).length, 64, '띠 64장');
  assert.equal((html.match(/class="zoom-shape"/g) || []).length, 1, '도형은 하나');
  /* ★2 → 3 : «요구가 바뀌었다»(현빈 승인 2026-09-09 「손잡이 셋」). 내 코드를 통과시키려
     기댓값을 낮춘 것이 아니다 — 빛(L) 손잡이가 «새로 생겼고», 그게 이 절의 요지다.
     ⇒ 셋을 «세는» 것으로 끝내지 않고 «어느 셋인지»를 아래에서 이름으로 못박는다. */
  assert.equal((html.match(/class="zoom-handle"/g) || []).length, 3, '손잡이 셋 — 빛(L)·a·b');
  assert.deepEqual([...html.matchAll(/class="zoom-handle" data-pt="([^"]+)"/g)].map(m => m[1]),
                   ['a', 'b', 'L'], '★L 이 «마지막» = 맨 위. 셋이 겹칠 때 집히는 것은 「통째로 옮기기」다');
  // ⛔플로팅으로 옮기면서 «보조 선택상자»는 없어졌다 — 블록 자신이 그 상자다
  assert.equal(/zoom-sel-box|zoom-stage/.test(html), false, '보조 상자가 되살아났다');

  assert.ok(html.indexOf('zoom-shadow') < html.indexOf('zoom-shape'), '도형이 그림자 «뒤»면 사다리꼴이 도형을 덮는다');
  assert.ok(html.indexOf('zoom-shape') < html.indexOf('zoom-handle-layer'), '핸들은 도형 뒤에');

  const geo = g.computeZoomGeometry(ST, null);
  const ha = html.match(/data-pt="a" cx="([-\d.]+)" cy="([-\d.]+)"/);
  assert.ok(ha);
  assert.ok(Math.abs(parseFloat(ha[1]) - geo.a.x) < 0.01 && Math.abs(parseFloat(ha[2]) - geo.a.y) < 0.01);
  const vbs = [...html.matchAll(/viewBox="([^"]+)"/g)].map(m => m[1]);
  assert.equal(vbs.length, 2);
  assert.equal(vbs[0], vbs[1], '두 층의 viewBox 가 다르면 핸들이 엉뚱한 자리에 뜬다');
  /* ★그리는 것 전부가 «클리핑 층» 하나 안에 든다 — 섹션 밖 크롭이 거기 걸린다.
     ⛔블록에 걸면 안 잘리거나(값 0) 잘리는 순간 그림자가 도형에서 끊긴다. */
  assert.equal((html.match(/class="zoom-clip"/g) || []).length, 1, '클리핑 층이 없다');
  assert.ok(html.startsWith('<div class="zoom-clip"'), '클리핑 층이 «전부»를 감싸야 한다');
  assert.ok(html.endsWith('</div>'));
  for (const cls of ['zoom-svg', 'zoom-shape', 'zoom-handle-layer']) {
    assert.ok(html.indexOf(cls) > html.indexOf('zoom-clip'), `${cls} 가 클리핑 층 밖에 있다`);
  }
  // 층의 상자 = SVG 상자여야 인셋이 «그려지는 영역» 기준이 된다
  const box = g.zoomBox({ ...ST, fill: '#cfd6e0' }, null);
  const off = g.svgOffset({ ...ST, fill: '#cfd6e0' }, null);
  const cm = html.match(/class="zoom-clip" style="left:([-\d.]+)px;top:([-\d.]+)px;width:([\d.]+)px;height:([\d.]+)px;"/);
  assert.ok(cm, '클리핑 층 치수를 못 읽었다');
  assert.deepEqual(cm.slice(1).map(Number),
    [+off.left.toFixed(2), +off.top.toFixed(2), +box.w.toFixed(2), +box.h.toFixed(2)]);
});

test('ⓐ-11 뷰박스가 도형·그림자·광원을 «전부» 담는다 (잘리면 화면에서 사다리꼴 끝이 사라진다)', async () => {
  const g = await loadGeom();
  for (const st of [ST, { ...ST, shape: 'circle' }, { ...ST, shape: 'square', angle: 135, length: 400, spread: 90 }]) {
    const svg = g.buildZoomSvg(st, null);
    const vb = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).slice(1).map(Number);
    const [x, y, w, h] = vb;
    const geo = g.computeZoomGeometry(st, null);
    const must = [geo.A, geo.B, geo.a, geo.b, geo.L, ...g.outerExtentPts(st)];
    for (const p of must) {
      assert.ok(p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h,
        `${st.shape}/${st.angle}: (${p.x.toFixed(1)},${p.y.toFixed(1)}) 가 뷰박스 밖`);
    }
    // width/height 는 뷰박스와 «같은 단위 수»여야 캔버스 100% 에서 1:1 로 보인다.
    const wa = parseFloat(svg.match(/width="([\d.]+)"/)[1]);
    assert.ok(Math.abs(wa - w) < 0.01);
  }
});

test('ⓐ-12 색은 «걸러서» 마크업에 들어간다 (색 자리로 태그가 못 들어온다)', async () => {
  const g = await loadGeom();
  const svg = g.buildZoomSvg({ ...ST, fill: '"/><script>x()</script><rect fill="red' }, null);
  assert.equal(svg.includes('<script'), false, '색 문자열로 태그가 끼어들었다');
  assert.ok(svg.includes('fill="#cfd6e0"'), 'fallback 색으로 떨어져야 한다');
  // 대조 — 정상 색은 그대로 통과한다(거르개가 «전부» 막아버리면 색 기능이 죽는다)
  assert.ok(g.buildZoomSvg({ ...ST, fill: 'rgba(10, 20, 30, 0.5)' }, null).includes('rgba(10, 20, 30, 0.5)'));
});

test('ⓐ-13 퇴화(광원이 도형 안)여도 «도형은» 그려지고 NaN 이 안 샌다', async () => {
  const g = await loadGeom();
  const svg = g.buildZoomSvg({ ...ST, shape: 'circle', length: 5 }, null);
  assert.equal(svg.includes('NaN'), false);
  assert.equal((svg.match(/class="zoom-shape"/g) || []).length, 1);
  assert.equal((svg.match(/<polygon[^>]*fill="#000"/g) || []).length, 0, '퇴화면 그림자는 접는다');
});

/* ── ⓐ 그림자 라디오 · 테두리 (현빈 2026-09-08 정정) ────────────────────────
 * 이 둘이 「스티커 블록 둘 → 확대블럭 하나」의 근거다.
 *   끔 = 도형 + 테두리(에셋블럭 스티커) · 켬 = 도형 + 그림자(돋보기)
 * ───────────────────────────────────────────────────────────────────────── */
test("ⓐ-14 ★shadow:'off' 면 그림자 폴리곤이 «0개»다 (투명도 0 이 아니라 «안 그린다»)", async () => {
  const g = await loadGeom();
  const off = g.buildZoomSvg({ ...ST, shadow: 'off' }, null);
  assert.equal((off.match(/<polygon[^>]*fill="#000"/g) || []).length, 0, '띠가 남아 있으면 DOM 만 무거워진다');
  assert.equal(off.includes('fill-opacity="0.0000"'), false, '투명도 0 으로 «두는» 것도 안 된다');
  assert.equal((off.match(/class="zoom-shape"/g) || []).length, 1, '도형은 그대로 있어야 한다');
  assert.equal((off.match(/class="zoom-handle"/g) || []).length, 0, '그림자가 없으면 a·b 핸들도 뜻이 없다');

  // 대조 — 같은 st 에서 켜면 돌아온다
  const on = g.buildZoomSvg({ ...ST, shadow: 'on' }, null);
  assert.equal((on.match(/<polygon[^>]*fill="#000"/g) || []).length, 64);
});

test("ⓐ-15 ★off→on 왕복에 그림자 값이 «그대로» 돌아온다 (조립기가 st 를 안 건드린다)", async () => {
  const g = await loadGeom();
  const on1 = g.buildZoomSvg({ ...ST, shadow: 'on' }, null);
  g.buildZoomSvg({ ...ST, shadow: 'off' }, null);          // 껐다가
  const on2 = g.buildZoomSvg({ ...ST, shadow: 'on' }, null); // 다시 켠다
  assert.equal(on2, on1, '왕복 후 그림이 달라지면 어딘가에서 값이 샜다');

  // ★더 세게 — 얼린 st 로 불러도 던지지 않아야 한다(= 조립기가 상태를 쓰지 않는다)
  const frozen = Object.freeze({ ...ST, shadow: 'off' });
  assert.doesNotThrow(() => g.buildZoomSvg(frozen, null));
  assert.equal(frozen.angle, ST.angle);
  assert.equal(frozen.length, ST.length);
});

test('ⓐ-16 ★테두리는 도형 «바깥»에 그린다 — 도형 크기가 안 줄어든다', async () => {
  const g = await loadGeom();
  const plain  = g.buildZoomSvg({ ...ST, bd: 'off' }, null);
  const bd     = g.buildZoomSvg({ ...ST, bd: 'on', bdw: 6 }, null);

  const shapeOf = (svg) => svg.match(/<rect class="zoom-shape"[^>]*>/)[0];
  assert.equal(shapeOf(bd), shapeOf(plain), '★테두리를 켰다고 도형 마크업이 바뀌면 «안쪽»으로 먹은 것이다');

  const bdEl = bd.match(/<rect class="zoom-border"[^>]*>/)[0];
  const num = (el, a) => parseFloat(el.match(new RegExp(a + '="([-\\d.]+)"'))[1]);
  assert.equal(num(bdEl, 'width'),  num(shapeOf(bd), 'width') + 12,  '두께 6 이면 좌우로 6 씩 = +12');
  assert.equal(num(bdEl, 'height'), num(shapeOf(bd), 'height') + 12);
  assert.ok(bd.indexOf('zoom-border') < bd.indexOf('zoom-shape'), '테두리판은 도형 «뒤»에 깔려야 한다');
  assert.equal((plain.match(/zoom-border/g) || []).length, 0, "bd:'off' 면 테두리는 아예 없다");
});

test('ⓐ-16b 모서리(bdr)를 주면 링 두께가 어디서나 같다 (바깥 rx = 안쪽 rx + 두께)', async () => {
  const g = await loadGeom();
  const svg = g.buildZoomSvg({ ...ST, bd: 'on', bdw: 6, bdr: 12 }, null);
  const rx = (cls) => parseFloat(svg.match(new RegExp('<rect class="' + cls + '"[^>]*rx="([\\d.]+)"'))[1]);
  assert.equal(rx('zoom-shape'), 12);
  assert.equal(rx('zoom-border'), 18);
});

test('ⓐ-17 뷰박스가 «테두리까지» 담는다 (안 담으면 링이 잘린다)', async () => {
  const g = await loadGeom();
  /* ★기대값을 outerExtentPts 로 만들면 «계측이 자기 자신을 잰다» — 그 함수를 망가뜨리는 변이(M16)가
     코드와 기대를 «같이» 줄여서 초록으로 통과했다(실제로 그랬다). ⇒ 여기서 직접 계산한다. */
  assert.equal(g.ZOOM_RECT_RATIO, 3.5 / 6.5, '★6.5:3.5. 비율이 바뀌면 아래 기대식도 같이 고쳐야 한다');
  const expectPts = (st) => {
    const half = st.size / 2;
    const bw = (st.bd === 'on') ? st.bdw : 0;
    if (st.shape === 'circle') { const R = half + bw; return [{ x: -R, y: -R }, { x: R, y: R }]; }
    const hw = half + bw;
    const hh = (st.shape === 'rect' ? half * (3.5 / 6.5) : half) + bw;
    const th = (st.rot || 0) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
    return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]
      .map(p => ({ x: p[0] * co - p[1] * si, y: p[0] * si + p[1] * co }));
  };
  const cases = [
    { ...ST, bd: 'on', bdw: 24 },
    { ...ST, shape: 'circle', bd: 'on', bdw: 24 },
    { ...ST, shape: 'square', rot: 30, bd: 'on', bdw: 24, shadow: 'off' },
  ];
  for (const st of cases) {
    const svg = g.buildZoomSvg(st, null);
    const [x, y, w, h] = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).slice(1).map(Number);
    for (const p of expectPts(st)) {
      assert.ok(p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h,
        `${st.shape}: 테두리 꼭짓점 (${p.x.toFixed(1)},${p.y.toFixed(1)}) 가 뷰박스 [${x.toFixed(1)},${(x + w).toFixed(1)}]×[${y.toFixed(1)},${(y + h).toFixed(1)}] 밖`);
    }
    // 대조 — 테두리를 끄면 상자가 «실제로» 줄어든다(그래야 위 통과가 「그냥 커서」가 아님이 증명된다)
    const noBd = g.buildZoomSvg({ ...st, bd: 'off' }, null);
    const w0 = parseFloat(noBd.match(/viewBox="[-\d.]+ [-\d.]+ ([-\d.]+)/)[1]);
    assert.ok(w0 < w, '테두리 유무로 뷰박스가 안 달라지면 이 검사는 아무것도 못 가른다');
  }
});

test('ⓐ-18 그림자와 테두리는 «배타가 아니다» — 둘 다 켤 수 있다', async () => {
  const g = await loadGeom();
  const both = g.buildZoomSvg({ ...ST, shadow: 'on', bd: 'on' }, null);
  assert.equal((both.match(/<polygon[^>]*fill="#000"/g) || []).length, 64);
  assert.equal((both.match(/zoom-border/g) || []).length, 1);
});

test('ⓐ-19 ★그림자는 «테두리 바깥» 윤곽에서 시작한다 — bdw 를 키우면 같이 나간다', async () => {
  const g = await loadGeom();
  const base = { ...ST, angle: 0, length: 600, bd: 'on' };
  // 기대값은 «검사 안에서» 독립 계산한다 — 대상 함수로 만들면 같이 틀려서 영원히 초록이다(M16 교훈).
  for (const bdw of [0, 6, 24]) {
    const geo = g.computeZoomGeometry({ ...base, bdw }, null);
    assert.ok(Math.abs(geo.A.x - (130 + bdw)) < 1e-9, `bdw=${bdw}: A.x=${geo.A.x}, 기대 ${130 + bdw}`);
    // ★세로도 «두께만큼» 늘어야 한다. 반지름만 키우면 rect 세로가 (r+두께)·0.625 로 «두께가 줄어든다».
    assert.ok(Math.abs(Math.abs(geo.A.y) - (70 + bdw)) < 1e-9, `bdw=${bdw}: |A.y|=${geo.A.y}, 기대 ${70 + bdw}`);
  }
  // 원은 반지름이 그대로 커진다
  const c = g.computeZoomGeometry({ ...base, shape: 'circle', bdw: 24 }, null);
  assert.ok(Math.abs(Math.hypot(c.A.x, c.A.y) - 154) < 1e-9, `circle |A|=${Math.hypot(c.A.x, c.A.y)}`);
});

test("ⓐ-19b ⛔bd:'off' 면 bdw 가 커도 «도형» 실루엣 그대로다 — ★프리셋 «전수»로", async () => {
  const g = await loadGeom();
  /* ⛔예전엔 ST.shape='rect' «하나»로만 쟀다. Evaluator 사보타주 C6(「원만 테두리 게이트 우회」)이
     그 구멍으로 통과했다 — 한 프리셋만 훑는 검사는 «다른 프리셋에서 갈리는 결함»을 못 본다.
     ⇒ rect·circle·square 를 «다» 돈다. 기대값은 검사 안에서 리터럴로 세운다(대상 코드로 만들지 않는다). */
  const EXPECT = {
    // ★리터럴: angle 0 · length 600 · size 260(6.5:3.5) 에서 bd 켬/끔의 |A| 성분
    rect:   { offX: 130, offY: 70,  onX: 154, onY: 94 },
    square: { offX: 130, offY: 130, onX: 154, onY: 154 },
    circle: { offR: 130,            onR: 154 },
  };
  for (const shape of ['rect', 'circle', 'square']) {
    const base = { ...ST, shape, angle: 0, length: 600, bdw: 24 };
    const off = g.computeZoomGeometry({ ...base, bd: 'off' }, null);
    const on  = g.computeZoomGeometry({ ...base, bd: 'on' }, null);
    const e = EXPECT[shape];
    if (shape === 'circle') {
      assert.ok(Math.abs(Math.hypot(off.A.x, off.A.y) - e.offR) < 1e-9, `${shape}: 껐는데 나갔다`);
      assert.ok(Math.abs(Math.hypot(on.A.x, on.A.y) - e.onR) < 1e-9, `${shape}: 켰는데 안 나갔다`);
    } else {
      assert.ok(Math.abs(off.A.x - e.offX) < 1e-9 && Math.abs(Math.abs(off.A.y) - e.offY) < 1e-9,
        `${shape}: bd=off 인데 (${off.A.x},${off.A.y})`);
      assert.ok(Math.abs(on.A.x - e.onX) < 1e-9 && Math.abs(Math.abs(on.A.y) - e.onY) < 1e-9,
        `${shape}: bd=on 인데 (${on.A.x},${on.A.y})`);
    }
    // ★대조 — 켬/끔이 «실제로» 갈려야 이 프리셋에서 뭔가를 가른다
    assert.ok(Math.hypot(on.A.x - off.A.x, on.A.y - off.A.y) > 1,
      `${shape}: 켬/끔이 같은 답이면 이 프리셋에선 아무것도 못 가른다`);
  }
});

test('ⓐ-19c [리팩터 대조] 쪼갠 실루엣이 «리터럴 오라클»과 같은 답이다', async () => {
  const g = await loadGeom();
  /* ⛔예전 판은 shapeCornerPts ↔ shapePts 를 «서로» 비교했다 — 둘이 «같이» 틀리면 초록이다
     (Evaluator 2026-09-08 지적: 자기일관성 검사). ⇒ 기대값을 «리터럴»로 세운다. */
  assert.equal(g.ZOOM_RECT_RATIO, 3.5 / 6.5, '★6.5:3.5. 비율이 바뀌면 아래 리터럴도 같이 고쳐야 한다');
  const key = ps => ps.map(p => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).sort().join('|');

  // size 260 → rect 반치수 130×70(6.5:3.5), square 130×130. 회전 0.
  assert.equal(key(g.shapeCornerPts({ ...ST, shape: 'rect', rot: 0 }, 0)),
               key([{x:-130,y:-70},{x:130,y:-70},{x:130,y:70},{x:-130,y:70}]));
  assert.equal(key(g.shapeCornerPts({ ...ST, shape: 'square', rot: 0 }, 0)),
               key([{x:-130,y:-130},{x:130,y:-130},{x:130,y:130},{x:-130,y:130}]));
  // 회전 90° — (x,y) → (-y, x). rect 130×70 이 70×130 으로 선다.
  assert.equal(key(g.shapeCornerPts({ ...ST, shape: 'rect', rot: 90 }, 0)),
               key([{x:70,y:-130},{x:70,y:130},{x:-70,y:130},{x:-70,y:-130}]));
  // grow 는 «각 반치수에 따로» 더한다(비율로 키우지 않는다)
  assert.equal(key(g.shapeCornerPts({ ...ST, shape: 'rect', rot: 0 }, 24)),
               key([{x:-154,y:-94},{x:154,y:-94},{x:154,y:94},{x:-154,y:94}]));

  // 겉함수와 쪼갠 알맹이가 같은 답 — 이건 «구조» 대조라 리터럴 위에서만 뜻이 있다
  const L = g.lightPoint(15, 300, 0, 0);
  assert.deepEqual(g.silhouette('rect', 130, 0, L, 0, 0),
                   g.silhouetteFromPts(g.shapePts('rect', 130, 0, 0, 0), L, 0, 0));
  assert.deepEqual(g.silhouette('circle', 130, 0, L, 0, 0), g.silhouetteCircle(130, L, 0, 0));
});

test('ⓐ-20 ★블록 «자신»이 도형 상자다 — 원이면 원, 테두리 켜면 테두리 바깥', async () => {
  const g = await loadGeom();
  /* 기대값은 검사 «안에서» 독립 계산한다(M16 교훈 — 대상 함수로 만들면 같이 틀린다). */
  const expect = (st) => {
    const half = st.size / 2, bw = (st.bd === 'on') ? st.bdw : 0;
    const circle = st.shape === 'circle';
    const hh = (circle ? half : (st.shape === 'rect' ? half * (3.5 / 6.5) : half)) + bw;
    return { w: (half + bw) * 2, h: hh * 2,
             radius: circle ? '50%' : (((st.bdr || 0) > 0 ? st.bdr + bw : 0).toFixed(2) + 'px') };
  };
  for (const st of [
    { ...ST, shape: 'rect' }, { ...ST, shape: 'circle' }, { ...ST, shape: 'square', rot: 30 },
    { ...ST, shape: 'rect', bd: 'on', bdw: 6, bdr: 12 }, { ...ST, shape: 'circle', bd: 'on', bdw: 24 },
  ]) {
    const box = g.blockBoxSpec(st);
    const e = expect(st);
    assert.equal(box.w, e.w, `${st.shape}: 폭`);
    assert.equal(box.h, e.h, `${st.shape}: 높이`);
    assert.equal(box.radius, e.radius, `${st.shape}: 모서리`);
  }
  assert.notEqual(g.blockBoxSpec({ ...ST, shape: 'circle' }).radius,
                  g.blockBoxSpec({ ...ST, shape: 'rect' }).radius);
  // 원은 돌려도 같은 모양 → 회전을 안 붙인다
  assert.equal(g.blockBoxSpec({ ...ST, shape: 'circle', rot: 30 }).rot, 0);
  assert.equal(g.blockBoxSpec({ ...ST, shape: 'square', rot: 30 }).rot, 30);
});

test('ⓐ-20b ★SVG 오프셋 — 도형 중심이 «블록 중심»에 정확히 앉는다', async () => {
  const g = await loadGeom();
  for (const st of [ST, { ...ST, shape: 'circle' }, { ...ST, bd: 'on', bdw: 24 }, { ...ST, angle: 90, length: 300 }]) {
    const off = g.svgOffset(st, null);
    const box = g.zoomBox(st, null);
    const b = g.blockBoxSpec(st);
    // 뷰박스 (0,0) = 도형 중심. 그 점의 블록 내 픽셀 좌표 = off + (-minX, -minY)
    assert.ok(Math.abs((off.left - box.minX) - b.w / 2) < 1e-9, `${st.shape}: 가로 중심 어긋남`);
    assert.ok(Math.abs((off.top - box.minY) - b.h / 2) < 1e-9, `${st.shape}: 세로 중심 어긋남`);
    // 그림자가 있으면 SVG 는 블록 «밖»으로 나간다(플로팅이라 아무것도 안 밀린다)
    if (st.shadow !== 'off') assert.ok(off.left < 0 || off.top < 0);
  }
});

test('ⓐ-21 ④체크패턴 — 기본 배경은 무늬고, 그때 도형은 «안 칠한다»', async () => {
  const g = await loadGeom();
  const chk = g.buildZoomInner({ ...ST, fill: g.ZOOM_CHECKER }, null);
  assert.match(chk, /class="zoom-bg"/, '체크 층이 없다');
  assert.match(chk, /<rect class="zoom-shape"[^>]*fill="none"/, '무늬 위에 색을 덧칠하면 체크가 안 보인다');
  const col = g.buildZoomInner({ ...ST, fill: '#cfd6e0' }, null);
  assert.equal(/class="zoom-bg"/.test(col), false);
  assert.match(col, /<rect class="zoom-shape"[^>]*fill="#cfd6e0"/);

  /* 무늬 상자 = «도형» 상자(테두리 제외). 블록 좌상단 기준이라 테두리 두께만큼 안쪽에서 시작한다. */
  const m = (html) => {
    const x = html.match(/class="zoom-bg" style="left:([-\d.]+)px;top:([-\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/);
    assert.ok(x, '무늬 상자 치수를 못 읽었다');
    return x.slice(1).map(Number);
  };
  /* ★좌표는 «클리핑 층» 기준이다(층이 SVG 상자만큼 왼쪽·위로 나가 있으므로 그만큼 되민다).
     크기는 여전히 «도형» 상자다 — 테두리를 켜도 안 변한다(그게 이 검사의 요지). */
  const off0 = g.svgOffset({ ...ST, fill: g.ZOOM_CHECKER }, null);
  assert.deepEqual(m(chk), [+(-off0.left).toFixed(2), +(-off0.top).toFixed(2), 260, 140]);
  const bdSt = { ...ST, fill: g.ZOOM_CHECKER, bd: 'on', bdw: 6 };
  const offB = g.svgOffset(bdSt, null);
  const bd = g.buildZoomInner(bdSt, null);
  assert.deepEqual(m(bd), [+(6 - offB.left).toFixed(2), +(6 - offB.top).toFixed(2), 260, 140]);
  assert.match(g.buildZoomInner({ ...ST, shape: 'circle', fill: g.ZOOM_CHECKER }, null), /class="zoom-bg"[^>]*border-radius:50%/);
});

test('ⓐ-22 ⑤크기 덧씌우개 — w/h 가 «이기고», 없으면 size+프리셋 비율에서 파생된다', async () => {
  const g = await loadGeom();
  // 파생
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'rect' }), { hw: 130, hh: 70 });     // ★6.5:3.5
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'square' }), { hw: 130, hh: 130 });
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'circle' }), { hw: 130, hh: 130 });
  // 덧씌우개가 이긴다
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'rect', w: 300, h: 120 }), { hw: 150, hh: 60 });
  // w 만 주면 square/circle 은 정비율, rect 는 여전히 «비율»로 세로를 만든다
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'square', w: 300 }), { hw: 150, hh: 150 });
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'rect', w: 300 }), { hw: 150, hh: 70 });
  // ⛔크기가 바뀌면 실루엣·뷰박스가 «같이» 따라온다
  const small = g.computeZoomGeometry({ ...ST, angle: 0, length: 600 }, null);
  const big   = g.computeZoomGeometry({ ...ST, angle: 0, length: 600, w: 300, h: 120 }, null);
  assert.equal(small.A.x, 130); assert.equal(big.A.x, 150);
  assert.ok(Math.abs(big.A.y) === 60);
  assert.ok(g.zoomBox({ ...ST, w: 300, h: 120 }, null).w > g.zoomBox(ST, null).w, '뷰박스가 안 따라왔다');
  // 블록 상자(=아웃라인·핸들이 앉는 자리)도 따라온다
  assert.equal(g.blockBoxSpec({ ...ST, w: 300, h: 120 }).w, 300);
});

/* ═══ A4 세로형 프리셋 (현빈 2026-09-09) ═══════════════════════════════════
   ★이 프리셋은 «여섯 자리»를 같이 고쳐야 산다. 아래 검사들은 «한 자리씩» 문다 —
     한 검사가 여러 자리를 덮으면 어디가 빠졌는지 못 짚는다.
   ★두 병이 «조용하다»(오류도 경고도 없다) ⇒ 각각에 양성대조를 붙였다:
       ⑴ ZOOM_SHAPES 에 이름이 없으면 'a4' 가 «조용히» 'rect' 로 떨어진다
       ⑵ shapeHalf 에 분기가 없으면 «조용히» 정사각(hh=hw)이 된다
   ═══════════════════════════════════════════════════════════════════════ */

/** ZOOM_SHAPES 리터럴을 «소스에서 꺼내 실제로 실행»한다.
 *  ⛔정규식으로 'a4' 가 «있나»만 보면 안 된다 — 그건 문(門)이 열렸는지가 아니라
 *    글자가 있는지를 재는 것이다. 여기서는 실제 배열을 만들어 includes() 를 돌린다. */
function zoomShapesLiteral() {
  const m = SRC.block.match(/const ZOOM_SHAPES = (\[[^\]]*\]);/);
  assert.ok(m, 'ZOOM_SHAPES 리터럴을 못 찾았다');
  return JSON.parse(m[1].replace(/'/g, '"'));
}
/** readZoomState(:118)·makeZoomBlock(:373) 이 쓰는 «그 판정»을 그대로 재현한다. */
const gateShape = (want, shapes) => shapes.includes(want) ? want : 'rect';

test("ⓐ-A4-1 [자리①/정문] 'a4' 가 «조용히» 'rect' 로 떨어지지 않는다 (+양성대조)", () => {
  const shapes = zoomShapesLiteral();
  // ★양성대조를 «앞»에 — 이 하네스가 「떨어지는 것」을 실제로 잡아내나부터 본다.
  assert.equal(gateShape('triangle', shapes), 'rect',
    '양성대조 실패: 모르는 프리셋이 rect 로 안 떨어지면 이 검사는 아무것도 못 잰다');
  assert.equal(gateShape('rect', shapes), 'rect');
  // 본 단언 — 문이 닫혀 있으면 'a4' 도 위 triangle 과 «똑같이» rect 가 된다
  assert.equal(gateShape('a4', shapes), 'a4',
    "ZOOM_SHAPES 에 'a4' 가 없다 — 기하를 아무리 고쳐도 'a4' 는 rect 로 떨어진다(오류 없이)");
  // 기존 셋이 사라지지 않았다(저장된 프로젝트 보호)
  for (const k of ['rect', 'circle', 'square']) assert.ok(shapes.includes(k), `${k} 가 사라졌다`);
});

test('ⓐ-A4-2 [자리③] 비율 상수는 99/70 «분수»다 — √2 도 소수도 아니다', async () => {
  const g = await loadGeom();
  assert.ok(typeof g.ZOOM_A4_RATIO === 'number', 'ZOOM_A4_RATIO 를 안 내보낸다');
  assert.equal(g.ZOOM_A4_RATIO, 99 / 70);          // = 297/210, ISO 216 규격 그 자체
  /* ⛔√2 로 바꾸면 «눈으로는» 못 본다 — 그래서 수로 못박는다.
     130 × 99/70 = 183.857142…  ·  130 × √2 = 183.847763…  (0.0094px 차) */
  assert.notEqual(g.ZOOM_A4_RATIO, Math.SQRT2);
  assert.ok(Math.abs(g.ZOOM_A4_RATIO - Math.SQRT2) > 1e-6, '√2 로 바뀌었다(A4 는 √2 «가» 아니라 √2 에 반올림된 규격이다)');
  // rect 비율과 «눈에 띄게» 달라야 프리셋이 프리셋 구실을 한다
  assert.ok(g.ZOOM_A4_RATIO > 1 && g.ZOOM_RECT_RATIO < 1, 'A4 는 세로형, rect 는 가로형이어야 한다');
});

test('ⓐ-A4-3 [자리②/크기의 유일한 출처] shapeHalf 가 «조용히 정사각»이 되지 않는다 (+양성대조)', async () => {
  const g = await loadGeom();
  const half = g.shapeHalf({ ...ST, shape: 'a4' });
  /* ★양성대조를 «앞»에 — 분기가 없을 때 나오는 값(정사각)을 먼저 계산해 두고,
     실제 값이 «그것과 다른지»를 본다. 이게 없으면 hh 를 그냥 읽고 초록을 줄 뻔했다. */
  const IF_NO_BRANCH = { hw: 130, hh: 130 };       // = square/circle 이 내는 값
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'square' }), IF_NO_BRANCH,
    '양성대조 실패: 분기 없을 때의 값이 정사각이 아니면 아래 대조가 뜻을 잃는다');
  assert.notDeepEqual(half, IF_NO_BRANCH,
    'shapeHalf 에 a4 분기가 없다 — 오류 없이 «정사각»이 된다');
  // 본 값 — size 260 → 260 × 367.714285…
  assert.equal(half.hw, 130);
  assert.ok(Math.abs(half.hh - 130 * 99 / 70) < 1e-12, `hh=${half.hh}`);
  assert.ok(half.hh > half.hw, '★A4 는 «세로형»이다(현빈 확답) — 가로형이면 뒤집혔다');
  // 덧씌우개(w/h)는 A4 에서도 «이긴다» — rect 와 같은 규약
  assert.deepEqual(g.shapeHalf({ ...ST, shape: 'a4', w: 300, h: 120 }), { hw: 150, hh: 60 });
  // w 만 주면 rect 와 «같은 관용구»로 size 에서 세로를 만든다
  assert.equal(g.shapeHalf({ ...ST, shape: 'a4', w: 300 }).hh, 130 * 99 / 70);
  // 블록 상자·뷰박스가 «같이» 따라온다(한 곳만 고치면 상자와 그림이 갈린다)
  const box = g.blockBoxSpec({ ...ST, shape: 'a4' });
  assert.equal(box.w, 260);
  assert.ok(Math.abs(box.h - 260 * 99 / 70) < 1e-12, `블록 상자 높이가 안 따라왔다: ${box.h}`);
});

test('ⓐ-A4-4 [자리④] shapePts 도 «같이» 고쳐졌다 (검사 전용 경로라 잊기 쉽다, +양성대조)', async () => {
  const g = await loadGeom();
  const pts = g.shapePts('a4', 130, 0, 0, 0);
  const ys = pts.map(p => Math.abs(p.y));
  const xs = pts.map(p => Math.abs(p.x));
  // 양성대조 — 분기가 없으면 정사각(|y| = 130)이 나온다
  assert.deepEqual(g.shapePts('square', 130, 0, 0, 0).map(p => Math.abs(p.y)), [130, 130, 130, 130],
    '양성대조 실패: square 가 130 이 아니면 아래 대조가 뜻을 잃는다');
  assert.ok(ys.every(y => Math.abs(y - 130 * 99 / 70) < 1e-9),
    `shapePts 에 a4 분기가 없다 — 조용히 정사각이 된다: ${ys.join(',')}`);
  assert.ok(xs.every(x => Math.abs(x - 130) < 1e-9));
});

test('ⓐ-A4-5 A4 는 «도형»일 뿐 — 실루엣·그림자가 rect 와 «같은 규약»으로 돈다', async () => {
  const g = await loadGeom();
  const D = { ...ST, shape: 'a4', angle: -90, length: 600 };
  const geo = g.computeZoomGeometry(D, null);
  const { hh } = g.shapeHalf(D);
  // 광원이 12시면 실루엣은 «위 두 꼭짓점» — A4 의 세로 반치수를 실제로 쓴다
  assert.ok(Math.abs(Math.abs(geo.A.y) - hh) < 1e-9, `실루엣이 A4 세로를 안 쓴다: ${geo.A.y} vs ${hh}`);
  assert.ok(Math.abs(Math.abs(geo.A.x) - 130) < 1e-9);
  // 마크업이 NaN 없이 나온다
  const svg = g.buildZoomInner(D, null, null);
  assert.equal(/NaN/.test(svg), false, '마크업에 NaN 이 샜다');
  assert.ok(/<rect[^>]*class="zoom-shape"/.test(svg), 'A4 도 rect 엘리먼트로 그린다');
});

test('ⓑ-A4-6 [자리⑤] 프로퍼티 패널에 A4 버튼이 있다 — 없으면 사람이 못 고른다', () => {
  // ★기대 바뀜(115 · 시안 20) — 모양 단추 묶음 → «모양» 드롭다운(#zm-shape) · A4 = 그 option · 골라짐 = 다른 셋과 같은 관용구(selected)
  const A4RE = /\['a4', (?:'A4 \(세로\)'|T\('A4 \(세로\)', '[^',]+'\))\]/;   // 재는 자리(결과 본 뒤 · 지디 판): 옛 글 · T('A4 (세로)', 빈 아닌 영어) 감쌈 두 꼴만 · 한글 무변
  assert.ok(A4RE.test(SRC.prop), '#zm-shape 에 A4 항목이 없다');
  for (const bad of ["['a4', T('A4 (새로)', 'A4 portrait')]", "['a4', T('A4 (세로)', '')]", "['a4', U('A4 (세로)', 'A4 portrait')]"])
    assert.equal(A4RE.test(bad), false, `반례 받음: ${bad}`);
  assert.ok(/st\.shape === v \? ' selected' : ''/.test(SRC.prop), '모양 드롭다운의 selected 분기가 없다');
  // ⛔가로형은 «안 넣는다» — 시키지 않은 것을 넣지 않았나를 같이 잰다
  assert.equal(/'a4-landscape'|'a4l'/.test(SRC.prop), false, '가로형은 지시에 없다');
});

test('ⓐ-23 ⑥a·b 기본 위치는 «12시»다 — y 가 아래로 증가하니 재서 골랐다', async () => {
  const g = await loadGeom();
  const D = { ...ST, angle: -90 };
  const L = g.lightPoint(D.angle, D.length, 0, 0);
  assert.ok(Math.abs(L.x) < 1e-9 && L.y < 0, `광원이 12시가 아니다: (${L.x},${L.y})`);
  const geo = g.computeZoomGeometry(D, null);
  assert.ok(geo.a.y < 0 && geo.b.y < 0, 'a·b 가 도형 «위»에 없다');
  assert.ok(Math.abs(geo.a.y - geo.b.y) < 1e-9, 'a·b 가 같은 높이여야 «수직»이다');
  assert.ok(Math.abs(geo.a.x + geo.b.x) < 1e-9, 'a·b 가 세로축에 대칭이어야 한다');
  // ⛔대조 — 옛 기본(0°)은 «오른쪽»이었다. 그게 현빈이 「오른쪽에 두지 말라」고 한 그 자리다.
  const old = g.computeZoomGeometry({ ...ST, angle: 0 }, null);
  assert.ok(old.a.x > 0 && Math.abs(old.a.y) < Math.abs(old.a.x), '대조가 성립 안 하면 이 검사는 무의미');
});

test('ⓐ-25 ★㉒이미지 — 도형 «안»에 담기고, ★기하는 «한 줄도» 안 바뀐다', async () => {
  const g = await loadGeom();
  const IMG = 'data:image/png;base64,iVBORw0KGgo=';
  /* ★현빈 설계의 핵심 불변식: 이미지는 도형 프레임 «안»이라 바깥 윤곽은 여전히 도형이다.
     ⇒ 실루엣·그림자·A·B·a·b 가 이미지 유무로 «달라지면 안 된다». 프리셋 3종 전수로 잰다. */
  for (const shape of ['rect', 'circle', 'square']) {
    for (const bd of ['off', 'on']) {
      const base = { ...ST, shape, bd, bdw: 24, angle: 0, length: 600 };
      const a = g.computeZoomGeometry(base, null);
      const b = g.computeZoomGeometry({ ...base, imgSrc: IMG }, null);
      assert.deepEqual({ A: b.A, B: b.B, a: b.a, b: b.b, L: b.L }, { A: a.A, B: a.B, a: a.a, b: a.b, L: a.L },
        `${shape}/bd=${bd}: 이미지를 넣었더니 기하가 바뀌었다 — 설계 전제가 깨졌다`);
      // 상자·모서리도 그대로여야 한다(아웃라인·핸들이 안 흔들린다)
      assert.deepEqual(g.blockBoxSpec({ ...base, imgSrc: IMG }), g.blockBoxSpec(base), `${shape}/bd=${bd}: 상자`);
    }
  }
});

test('ⓐ-26 ★㉒이미지는 «도형 층»에 들어간다 — 블록에 직접 넣지 않는다', async () => {
  const g = await loadGeom();
  const IMG = 'data:image/png;base64,iVBORw0KGgo=';
  const html = g.buildZoomInner({ ...ST, imgSrc: IMG, bd: 'on', bdw: 6 }, null);
  /* ⛔블록에 직접 넣고 블록을 자르면 «그림자까지» 잘린다. 그래서 도형 크기·도형 모서리를 가진
     .zoom-bg 안에 넣고 거기서만 자른다. */
  const bg = html.match(/<div class="zoom-bg"[^>]*>(.*?)<\/div>/);
  assert.ok(bg, '도형 층을 못 찾았다');
  assert.match(bg[1], /<img class="zoom-img"/, '이미지가 도형 층 «안»에 없다');
  assert.equal((html.match(/zoom-img/g) || []).length, 1, '이미지가 둘 이상이다');
  // 도형 층의 크기 = «도형» 상자다(테두리 제외) — 테두리를 켜도 안 변한다
  const m = bg[0].match(/width:([\d.]+)px;height:([\d.]+)px/);
  assert.deepEqual(m.slice(1).map(Number), [260, 140], '이미지 층이 도형 크기가 아니다');
  // 원이면 이미지도 원으로 잘린다 · 회전은 층이 같이 돈다
  assert.match(g.buildZoomInner({ ...ST, shape: 'circle', imgSrc: IMG }, null), /class="zoom-bg"[^>]*border-radius:50%/);
  assert.match(g.buildZoomInner({ ...ST, shape: 'square', rot: 30, imgSrc: IMG }, null), /class="zoom-bg"[^>]*transform:rotate\(30deg\)/);
});

test('ⓐ-27 ★㉒이미지 URL 을 «걸러서» 넣는다 (속성을 깨고 나올 수 없다)', async () => {
  const g = await loadGeom();
  /* ★관문이 «둘»이다: ①따옴표·꺾쇠·공백 거르개 ②접두(data:image·goya-asset·blob·http(s)·상대경로).
     ⛔처음엔 ②만으로도 다 걸리는 것만 시험해서 ①을 없애는 변이(M69)가 «통과했다».
       ⇒ ②를 «통과하면서» ①이 필요한 것을 넣는다 — 접두는 맞는데 따옴표로 속성을 깨고 나오는 형태. */
  for (const bad of ['" onerror=alert(1) x="', 'javascript:alert(1)', 'data:text/html,<script>', 'a b',
                     'data:image/png;base64,AAA" onerror=alert(1) x="',
                     'https://a/b.png" onload="x',
                     'data:image/png;base64,AAA><img src=y onerror=z']) {
    const html = g.buildZoomInner({ ...ST, imgSrc: bad }, null);
    assert.equal(/zoom-img/.test(html), false, `걸러야 할 URL 이 들어갔다: ${bad}`);
    assert.equal(/onerror|<script/.test(html), false);
  }
  // ★대조 — 정상 URL 은 그대로 통과한다(거르개가 «전부» 막으면 기능이 죽는다)
  for (const ok of ['data:image/png;base64,AAA', 'goya-asset://p/abc.png', 'blob:x', 'https://a/b.png', './x.png']) {
    assert.ok(g.hasZoomImage({ imgSrc: ok }), `정상 URL 을 막았다: ${ok}`);
  }
});

/* ── ⓑ 배선 — 신규 블록 체크리스트 5곳 ────────────────────────────────────── */
/* ★구간 떠내기는 «공용 부품»(_slice-block.js)을 쓴다 — ⛔여기서 자를 새로 만들지 마라.
   2026-09-09 이전 이 파일의 sliceFn 은 끝을 `src.indexOf('\n}\n', i)` 로 찾았다.
   그 자는 `};` 로 끝나는 구간(화살표·객체리터럴)에 «안 걸리고» -1 도 아니라
   «다음 최상위 `}` 까지 달려간다» ⇒ 구간이 남의 코드를 삼킨다. 실측(HEAD ad39400):
     const bindPair = … =>       진짜 27줄 → 옛 자로 140줄  (+113)
     const bindRadio = … =>      진짜 12줄 → 옛 자로  95줄  (+83)
     const _ROTATE_HANDLERS = {  진짜 10줄 → 옛 자로  17줄  (+7)
     const ZOOM_DEFAULTS = {     진짜 56줄 → 옛 자로  74줄  (+18)
   삼킨 구역은 검사를 «양쪽으로» 눈멀게 한다 — 구간 밖의 코드가 단언을 만족시켜 거짓 초록이
   되고(ad39400 이 실물로 겪었다), 반대로 「이 구간엔 X 가 없다」가 남의 X 로 거짓 빨강이 된다. */

test('ⓑ-1 [체크리스트①] js/editor.js deselectAll() 이 .zoom-block 의 .selected 를 푼다', () => {
  /* ★2026-09-21(T-084): 마커 해제 본문은 deselectAll 이 «부르는» 정본 한 자리
     clearSelectionMarks 로 옮겼다(selectBlock 도 같은 함수를 쓴다) — 재는 대상은
     「deselectAll 이 도달하는 코드」이므로 둘을 붙여서 본다. */
  const des = sliceBlock(SRC.editor, 'function deselectAll()');
  assert.ok(/clearSelectionMarks\(/.test(des),
    'deselectAll 이 정본(clearSelectionMarks)을 안 부른다 — 이 검사의 전제가 사라졌다');
  const body = des + '\n' + sliceBlock(SRC.editor, 'function clearSelectionMarks(');
  assert.ok(body.includes('.zoom-block'), 'deselectAll 안에 .zoom-block 이 없다 = 아웃라인이 안 풀린다');
});

test('ⓑ-1b js/editor.js 의 «선택 블록 SSOT» 목록에도 .zoom-block.selected 가 있다', () => {
  assert.ok(SRC.editor.includes('.zoom-block.selected'), 'Delete·복사 대상에서 빠진다');
});

test('ⓑ-2 [체크리스트②] layer-panel-items.js — 감지·type·labels·typeLbls·아이콘·클릭·프레임자식', () => {
  const s = SRC.layer;
  assert.ok(/const isZoom\s*=\s*block\.classList\.contains\('zoom-block'\)/.test(s), 'isZoom 감지 없음');
  assert.ok(s.includes("isZoom ? 'zoom'"), 'type 분기 없음 → Asset 으로 표시된다');
  // labels / typeLbls 는 «한 줄»에 수십 항목이라 길이제한 정규식으로 잡으면 놓친다 — 그 줄을 통째로 집는다.
  const lineWith = (needle) => s.split('\n').find(l => l.trimStart().startsWith(needle));
  const labelsLine = lineWith('const labels');
  const typeLine   = lineWith('const typeLbls');
  assert.ok(labelsLine && /zoom:\s*'Zoom'/.test(labelsLine), 'labels 등록 없음');
  assert.ok(typeLine   && /zoom:\s*'Zoom'/.test(typeLine),   "typeLbls 등록 없음(‘Component’ 로 뭉뚱그리지 않는다)");
  assert.ok(/\bzoom:\s*`<svg class="layer-item-icon"/.test(s), 'layerIcons 항목 없음');
  assert.ok(s.includes('window.showZoomProperties?.(block)'), '레이어 클릭 → 프로퍼티 연결 없음');
  /* ★프레임 자식 판정은 2026-09-30 부터 손 명부가 아니라 정본 표(js/panel-dispatch.js _PANEL_BY_CLASS)
     파생이다(그 손 명부가 mockup 등 7종을 빠뜨렸다). 뜻은 그대로 — 「프레임 안 줌이 레이어에서 안 사라진다」
     = ⑴ 프레임 자식 루프가 hasPanelForBlock 을 묻고 ⑵ 정본 표에 zoom-block 이 있다. */
  assert.ok(/else if \(window\.hasPanelForBlock\?\.\(child\)\)/.test(s),
    '프레임 자식 루프가 정본 표(hasPanelForBlock)를 안 묻는다 = 명부가 다시 두 벌이 됐다');
  const dispatch = fs.readFileSync(path.join(ROOT, 'js/panel-dispatch.js'), 'utf8');
  assert.ok(/\['zoom-block',/.test(dispatch),
    '정본 표에 zoom-block 이 없다 = 프레임 안에 넣으면 레이어에서 사라진다');
});

/** `blockHeaderHTML({ … })` 호출의 «인자 본문»만 잘라 낸다 — 중괄호 짝을 센다.
 *  못 찾으면 null 을 준다(호출자가 «못 잘랐다»를 먼저 빨갛게 낸다). */
function headerCallArgs(src) {
  const at = src.indexOf('blockHeaderHTML({');
  if (at < 0) return null;
  const open = src.indexOf('{', at);
  let depth = 0;
  for (let j = open; j < src.length; j++) {
    const c = src[j];
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return src.slice(open + 1, j);
  }
  return null;
}

test('ⓑ-3 [체크리스트③] js/props/prop-zoom.js 헤더가 «풀 구조»다', () => {
  /* ★2026-09-22 (T-049) — 헤더 마크업이 이 파일에서 _helpers.js 의 blockHeaderHTML 로 «옮겨갔다».
     옛 판은 prop-zoom.js «소스에» 클래스 이름이 박혀 있는지를 봤는데, 그 문장은 SSOT 로 걷은
     순간 빨개지고 — 그 빨강은 「헤더가 사라졌다」가 아니라 「헤더가 한 자리로 모였다」는 뜻이다.
     ⇒ 재는 곳을 둘로 나눈다: ⑴ 이 패널이 그 함수를 «실제로 부른다» ⑵ 그 함수가 풀 구조를 «낸다».
     ⛔검사를 지우지 않았다 — 헤더를 빼면 ⑴이, 틀에서 칸을 지우면 ⑵가 빨개진다. */
  const s = SRC.prop;
  assert.match(s, /import\s*\{[^}]*\bblockHeaderHTML\b[^}]*\}\s*from\s*['"]\.\/_helpers\.js['"]/,
    'prop-zoom.js 가 헤더 SSOT(_helpers.js blockHeaderHTML)를 import 하지 않는다');
  // U4(right-panel-unify): 헤더는 틀(renderPanel)의 header 칸으로 넘긴다 — 옛 꼴은 템플릿 안 \${blockHeaderHTML({ … })}
  assert.match(s, /header:\s*blockHeaderHTML\(\{/, 'prop-zoom.js 가 헤더 SSOT 를 틀의 header 칸으로 부르지 않는다');
  /* ★인자는 «호출 본문 안»에서만 찾는다 (2026-09-22, 검사자 지적).
     전엔 파일 전체에 `s.includes('name:')` 이었다 — 그건 «검사처럼 생긴 문장»이다.
     파일 아무 데나 그 글자가 있으면 통과하므로, 호출에서 이름 칸을 «빼도» 초록이 된다.
     지금 우연히 맞는 이유는 그 넷이 이 파일에선 헤더 호출에만 있기 때문이지 검사의 힘이 아니다. */
  const args = headerCallArgs(s);
  assert.ok(args, 'blockHeaderHTML({ … }) 호출 본문을 못 잘라 냈다 — 아래 단언이 «허공»을 잰다');
  for (const key of ['icon:', 'name:', 'crumb:', 'id:']) {
    assert.ok(args.includes(key), `헤더 «호출»에 ${key} 인자가 없다 — 그 칸이 안 그려진다`);
  }
  const h = SRC.helpers;
  for (const cls of ['prop-block-label', 'prop-block-icon', 'prop-block-info', 'prop-block-id']) {
    assert.ok(h.includes(cls), `헤더 풀 구조 누락(_helpers.js blockHeaderHTML): ${cls}`);
  }
  assert.ok(h.includes('prop-block-name') && h.includes('prop-breadcrumb'), '블록명·위치 표기 누락');
  assert.ok(s.includes('window.showZoomProperties = showZoomProperties'), 'window 노출 없음');
});

test('ⓑ-4 [체크리스트④] js/block-drag.js — isZoom 감지 + 클릭 시 프로퍼티 패널', () => {
  const s = SRC.drag;
  assert.ok(/const isZoom\s*=\s*block\.classList\.contains\('zoom-block'\)/.test(s), 'isZoom 감지 없음');
  assert.ok(/if \(isZoom\) \{[\s\S]{0,1600}?window\.showZoomProperties\?\.\(block\)/.test(s),
    'isZoom 클릭 핸들러에서 showZoomProperties 를 안 부른다 = 클릭해도 패널이 안 열린다');
});

test('ⓑ-5 [체크리스트⑤] CSS 가 .zoom-block 의 선택 outline 을 «명시»한다', () => {
  const s = SRC.css;
  const m = s.match(/\.zoom-block\.selected\s*\{([^}]*)\}/);
  assert.ok(m, '.zoom-block.selected 규칙이 없다');
  assert.ok(/outline:\s*var\(--sel-outline-w\)\s+solid\s+var\(--ui-sel-overlay/.test(m[1]),
    '★확대블럭은 «스티커 계열»이라 보라(--ui-sel-overlay)다. 폭은 여전히 --sel-outline-w 토큰.');
  assert.ok(/outline-offset:\s*calc\(-1 \* var\(--sel-outline-w\)\)/.test(m[1]), 'offset -1px 상당 누락');
});

/* ★2026-09-08 이사 — 현빈 「줌블럭은 스티커 패널에 넣어줘야하고」.
   입구가 #fp-component-menu → #fp-pen-menu 로 옮겼다. 검사의 «뜻»은 안 바뀐다:
   「형제들과 같은 어휘로, 자기 메뉴를 닫으면서, 한 군데에만 있다」.
   ⚠️닫는 인자를 같이 안 옮기면 «남의 메뉴»를 닫으라 시켜서 이 메뉴가 안 닫힌다. */
test('ⓑ-6 삽입 입구 — #fp-pen-menu(스티커 패널)에 형제들과 같은 어휘로 항목이 있다', () => {
  const menu = SRC.html.slice(SRC.html.indexOf('id="fp-pen-menu"'));
  const end = menu.indexOf('</div>');
  const body = menu.slice(0, end);
  assert.ok(/onclick="addZoomBlock\(\);toggleFpDropdown\('fp-pen-dropdown'\)"/.test(body),
    '스티커 메뉴에 확대블럭 입구가 없다(닫는 인자가 fp-pen-dropdown 인지도 같이 본다)');
  const comp = SRC.html.slice(SRC.html.indexOf('id="fp-component-menu"'));
  const compBody = comp.slice(0, comp.indexOf('</div>'));
  assert.equal((compBody.match(/addZoomBlock/g) || []).length, 0,
    '컴포넌트 메뉴에 확대블럭이 아직 남아 있다 — 옮긴 게 아니라 «복사»했다');
  assert.ok(SRC.html.includes('src="js/blocks/zoom-block.js"'), '블록 스크립트 태그 없음');
  assert.ok(SRC.html.includes('src="js/props/prop-zoom.js"'), '프로퍼티 스크립트 태그 없음');
});

test('ⓑ-7 저장/로드 — 캔버스 HTML 스냅샷이 정본이라 dataset 은 자동으로 실린다. 다만 로드 후 «재렌더»는 필요하다', () => {
  const s = SRC.save;
  assert.ok(s.includes('.zoom-block'), 'rebindAll 셀렉터에 .zoom-block 이 없다 = 로드 후 클릭이 안 먹는다');
  assert.ok(s.includes('window.renderZoomBlock?.(b)'),
    '저장본 SVG 는 스냅샷이라 a·b 핸들 드래그 위임이 없다 → laurel/chat 처럼 재렌더해야 한다');
  assert.ok(s.includes("'zmb'"), 'id 접두사 보강 경로에 zmb 가 없다');
});

/* ── ⓑ 금지사항 ──────────────────────────────────────────────────────────── */
test('ⓑ-8 ⛔선형 그라데이션(linearGradient)을 «코드»로 쓰지 않는다', () => {
  for (const k of ['geom', 'block', 'prop']) {
    assert.equal(SRC[k].includes('linearGradient'), false,
      `${k}: 선형은 축에 수직인 등농도선이라 a·b 의 농도가 갈린다 — 띠(strip)로 채워야 한다`);
  }
});

test('ⓑ-9 ⛔`?? alert(` 금지 (showToast 가 undefined 를 반환해 네이티브 alert 이 렌더러를 얼린다)', () => {
  for (const k of ['geom', 'block', 'prop']) {
    assert.equal(/\?\?\s*alert\(/.test(SRC[k]), false, `${k} 에 ?? alert( 이 있다`);
  }
});

test('ⓑ-10 ⛔makeZoomBlock 은 a·b 를 «박지 않는다» (끌기 전까지 언제나 자동)', () => {
  const body = sliceBlock(SRC.block, 'function makeZoomBlock(');
  for (const key of ['ax', 'ay', 'bx', 'by']) {
    assert.equal(new RegExp(`dataset\\.${key}\\s*=`).test(body), false,
      `생성 시점에 dataset.${key} 를 박으면 방향·길이를 바꿔도 그림자가 안 따라온다`);
  }
  assert.ok(SRC.block.includes('function clearPinnedShortEdge'), '자동으로 되돌리는 길이 있어야 한다');
});

/* ★기대 바뀜(현빈 261123 온/오프=체크 · chku 1–3 GO · ③ⓐ 세그먼트 — 옛 ‹라디오로› 결정 대체) — 켬/끔 = check 부품(checkHTML) · 저장 값 'on'/'off' 그대로 */
test("ⓑ-14 ★그림자·테두리는 «체크»다 — 그리고 켤 때 값을 «안 지운다»", () => {
  const s = SRC.prop;
  for (const id of ['zm-shadow-on', 'zm-bd-on']) {
    assert.match(s, new RegExp(`checkHTML\\(\\{ id: '${id}'`), `${id} 켬/끔 체크가 없다`);
  }
  assert.equal(/type="radio" name="zm-(shadow|bd)"/.test(s), false, '옛 켬/끔 라디오가 남았다');
  // ⛔체크 핸들러가 그림자 값을 지우면 다시 켰을 때 안 돌아온다.
  const body = sliceBlock(s, 'const bindCheck = (id, key, label) =>');
  for (const k of ['angle', 'length', 'maxop', 'curve', 'narrow', 'spread']) {
    assert.equal(new RegExp(`delete\\s+block\\.dataset\\.${k}\\b`).test(body), false,
      `라디오가 dataset.${k} 를 지운다 — 다시 켜면 값이 사라진다`);
  }
  assert.ok(/block\.dataset\[key\] = on \? 'on' : 'off'/.test(body), "체크는 'on'/'off' 만 쓴다");
});

/* ═══════════════════════════════════════════════════════════════════════════
   ⓑ-14b — ★방향°·길이 슬라이더는 «손잡이 고정 셋을 다» 푼다 (현빈 승인 2026-09-09)
   ⛔안 풀면 슬라이더를 끝까지 밀어도 화면이 «한 픽셀도» 안 움직인다 — 고정이 이기기 때문이다.
     (크기 슬라이더가 w/h 에서 이미 겪은 병. 같은 처방을 같은 자리에 둔다.)
   ★변이: apply() 의 `if (key === 'angle' || key === 'length') …clearPinned…` 한 줄을 지우면 빨개진다.
   ═══════════════════════════════════════════════════════════════════════════ */
test("ⓑ-14b 방향°·길이 슬라이더가 «손잡이 고정»을 푼다 (안 풀면 슬라이더가 먹통이 된다)", () => {
  const body = sliceBlock(SRC.prop, 'const bindPair = (id, key, label, min, max) =>');
  assert.ok(body.length > 100, `전제: bindPair 몸통을 떴다 (${body.length}자)`);
  const m = body.match(/if \(([^)]*key === '(?:angle|length)'[^)]*)\)\s*window\.clearPinnedZoomShortEdge\?\.\(block\);/);
  assert.ok(m, '★방향°·길이가 손잡이 고정을 «안» 푼다 — 슬라이더가 먹통이 된다');
  for (const k of ['angle', 'length']) {
    assert.ok(new RegExp(`key === '${k}'`).test(m[1]), `${k} 이 조건에서 빠졌다`);
  }
  /* ⛔셋을 «따로» 풀지 않는다 — 빛만 풀고 a·b 를 남기면 축과 짧은 변이 따로 논다.
     그래서 여기서 부르는 것은 «여섯 키를 다 지우는» 한 함수여야 한다. */
  const clr = sliceBlock(SRC.block, 'function clearPinnedShortEdge(block)');
  for (const k of ['ax', 'ay', 'bx', 'by', 'lx', 'ly']) {
    assert.ok(new RegExp(`delete block\\.dataset\\.${k}\\b`).test(clr), `clearPinnedShortEdge 가 ${k} 를 안 지운다`);
  }
  // 그리고 그 함수가 window 로 나가 있어야 프로퍼티 패널이 부를 수 있다
  assert.ok(/window\.clearPinnedZoomShortEdge\s*=\s*clearPinnedShortEdge/.test(SRC.block),
    'clearPinnedZoomShortEdge 가 window 에 안 걸려 있다 — 패널의 호출이 조용히 no-op 이 된다');
});

/* ═══════════════════════════════════════════════════════════════════════════
   ⓑ-15b — ★빛(L) 손잡이는 «빨강», a·b 는 보라 (현빈 승인 2026-09-09)
   하는 일이 다르면 색도 달라야 한다: L=통째로 옮기기 / a·b=각자 벌리기.
   ⛔리터럴 hex 로 칠하지 않는다 — 이 레포의 빨강 정본은 --ui-danger 하나다.
   ★변이: `.zoom-block .zoom-handle[data-pt="L"] { stroke: … }` 규칙을 지우면 빨개진다.
   ═══════════════════════════════════════════════════════════════════════════ */
test('ⓑ-15b ★빛 손잡이는 빨강 — a·b 보라와 «눈으로» 갈린다', () => {
  const s = SRC.css;
  const base = s.match(/\.zoom-block \.zoom-handle \{([^}]*)\}/);
  assert.ok(base, '전제: 손잡이 기본 규칙이 있다');
  assert.ok(/var\(--ui-sel-overlay/.test(base[1]), '전제: a·b 는 보라(--ui-sel-overlay)다');

  const rules = [...s.matchAll(/\.zoom-block \.zoom-handle\[data-pt="L"\][^{]*\{([^}]*)\}/g)].map(m => m[1]);
  assert.ok(rules.length >= 2,
    `빛 손잡이 규칙이 ${rules.length}개 — 테두리(stroke)와 집힌 채움(fill) 둘이어야 한다`);
  const all = rules.join(' ');
  assert.ok(/stroke:\s*var\(--ui-danger/.test(all), '빛 손잡이 테두리가 --ui-danger(빨강)가 아니다');
  assert.ok(/fill:\s*var\(--ui-danger/.test(all), '집었을 때 채움이 --ui-danger 가 아니다');
  assert.equal(/var\(--ui-sel-overlay/.test(all), false, '빛 손잡이가 a·b 와 «같은 보라»면 갈리지 않는다');
  // ⛔새 빨강을 만들지 않았는지 — 토큰 밖 리터럴 hex 가 «채움/테두리 값»으로 들어오면 안 된다
  assert.equal(/(?:stroke|fill):\s*#[0-9a-fA-F]{3,8}\s*;/.test(all), false,
    '리터럴 hex 로 칠했다 — 토큰이 정본이다(fallback 은 var() «안»에만 둔다)');
});

test('ⓑ-15 ★확대블럭은 «스티커 계열» 보라다 — hover 도 같은 토큰, 새 색 0건', () => {
  const s = SRC.css;
  const hov = s.match(/\.zoom-block:hover\s*\{([^}]*)\}/);
  assert.ok(hov && /var\(--ui-sel-overlay/.test(hov[1]), 'hover 도 보라여야 계열이 갈리지 않는다');
  // 대조 — 스티커 원본과 «같은 토큰»인지(색을 새로 만들지 않았는지)
  const stk = s.match(/\.sticker-block\.selected\s*\{([^}]*)\}/);
  assert.ok(stk && /var\(--ui-sel-overlay/.test(stk[1]), '전제: 스티커가 그 토큰을 쓴다');
  /* ★블록 자신이 «플로팅»이라 absolute 다 — 그래야 상자가 도형 상자가 되고, 오버레이가
     그 상자의 border-radius 를 읽어 원을 그린다. 보조 상자(.zoom-sel-box)는 없어졌다. */
  const blk = s.match(/\n\.zoom-block\s*\{([^}]*)\}/);
  assert.ok(blk, '.zoom-block 규칙이 없다');
  assert.match(blk[1], /position:\s*absolute/, '플로팅이 아니면 상자가 행 전체 폭이 된다');
  assert.equal(/width:\s*100%/.test(blk[1]), false, '행 전체 폭으로 되돌아갔다');
  assert.equal(/\.zoom-sel-box/.test(s), false, '보조 선택상자가 되살아났다');
});

test('ⓑ-16 ★선택 오버레이 — 변경 표면이 «_variantOf 세 줄»뿐이다', () => {
  const s = SRC.overlay;
  // ⑴ 갈래(보라)를 «선언»으로 받는다 — 블록 이름 목록을 안 늘린다(이 파일 머리의 규칙)
  assert.ok(/host\.dataset\?\.selVariant/.test(s), 'data-sel-variant 를 안 읽는다 = 보라가 안 붙는다');

  // ⛔⑵ 기존 입력의 답이 안 바뀐다 = 새 분기가 «옛 분기 뒤»에 온다
  const variant = sliceBlock(s, 'function _variantOf(host)');
  assert.ok(variant.indexOf("classList.contains('sticker-block')") < variant.indexOf('dataset?.selVariant'),
    '선언형 분기가 «앞»에 오면 기존 두 블록의 판정이 바뀔 수 있다');

  /* ⛔⑶ 퇴행 방지 — _geomOf 와 _hostOf 는 «한 글자도» 안 건드렸다.
     ★플로팅으로 옮기면서 _hostOf 의 보조상자 분기가 «죽은 가지»가 됐다 — 죽은 가지는 썩으니 지웠다.
       그래서 지금 _hostOf 는 dev 원본과 같아야 한다. */
  const hostOf = sliceBlock(s, 'function _hostOf(el)');
  assert.equal(/sel-box|SEL_BOX|selVariant|zoom/.test(hostOf), false,
    '_hostOf 에 확대블럭 전용 가지가 남아 있다 — 플로팅이면 필요 없다');
  /* ★머리는 «앞부분만» 적는다(sliceBlock 계약) — T-072 가 인자 하나(outset)를 더해 «)» 로 닫힌 머리가
     더는 원문과 같지 않다. 이 검사가 재는 것은 «머리 모양»이 아니라 아래 네 낱말의 부재다. */
  const geom = sliceBlock(s, 'function _geomOf(el, variant, scale');
  for (const w of ['zoom', 'sel-box', 'selVariant', 'selBox']) {
    assert.equal(geom.includes(w), false, `_geomOf 에 ${w} 가 들어갔다 — 공용 함수를 건드렸다`);
  }

  // ⛔⑷ 선 굵기 표를 안 늘렸다(sticker 는 1 그대로)
  const sw = s.match(/export const STROKE_W = \{([^}]*)\}/);
  assert.ok(sw && /sticker:\s*1/.test(sw[1]), 'sticker 굵기가 1 이 아니다');
  assert.equal(sw[1].split(',').filter(x => x.trim()).length, 3, '굵기 갈래를 늘렸다 — sticker 를 그대로 써야 한다');
});

test('ⓑ-11 ⛔새 색을 만들지 않는다 — 체크패턴은 «전례와 바이트 동일»해야 통과한다', () => {
  const cssAll = SRC.css;
  const zone = cssAll.slice(cssAll.indexOf('.zoom-block {'));
  const mine = zone.slice(0, zone.indexOf('\n.chb-msg'));
  assert.ok(mine.length > 0);

  /* ★체크무늬 값은 «정본이 하나»여야 한다. 새로 쓴 게 아니라 .icb-circle 것을 그대로 쓴 것인지를
     «두 문자열이 같은가»로 잰다 — 눈으로 「비슷하다」고 넘기면 조용히 갈라진다. */
  /* ⚠️«줄머리»로 고정한다 — 그냥 indexOf 로 찾으면 `.icon-circle-block.drag-over .icb-circle {`
     같은 «다른 규칙»이 먼저 잡힌다(실제로 잡혔고, 위 전제 단언이 그걸 잡아냈다). */
  const grab = (src, sel) => {
    const i = src.indexOf('\n' + sel);
    assert.notEqual(i, -1, `${sel} 를 못 찾음`);
    const body = src.slice(i, src.indexOf('}', i));
    const m = body.match(/repeating-conic-gradient\([^;]*/);
    return m ? m[0].replace(/\s+/g, ' ').trim() : null;
  };
  const precedent = grab(cssAll, '.icb-circle {');
  const zoomBg    = grab(cssAll, '.zoom-block .zoom-bg {');
  assert.ok(precedent, '전제: .icb-circle 이 체크무늬를 갖고 있다');
  assert.equal(zoomBg, precedent, '★체크무늬를 «베꼈다» — 전례와 한 글자라도 다르면 두 정본이 된다');

  // 그 밖의 색 선언은 여전히 토큰이거나 중립값이어야 한다(체크무늬 줄만 면제)
  const decls = [...mine.matchAll(/(?:^|\s)(?:color|fill|stroke|background|outline)\s*:\s*([^;]+);/g)]
    .map(m => m[1].replace(/\s+/g, ' ').trim())
    .filter(d => !d.includes('repeating-conic-gradient'));
  for (const d of decls) {
    const ok = d.includes('var(--') || /^(#fff|none|transparent|currentColor)$/i.test(d) || /^\d/.test(d);
    assert.ok(ok, `새 색을 만들었다: ${d}`);
  }
});

test('ⓑ-19 ★⑧계열 = «플로팅»(스티커) — 행에 넣지 않는다', () => {
  const b = SRC.block;
  // ⑴ 삽입 자리 = 섹션 «직접 자식». 스티커와 같은 자리다.
  const add = sliceBlock(b, 'function addZoomBlock(opts = {})');
  assert.ok(/sec\.appendChild\(block\)/.test(add), '섹션 직접 자식이 아니다 = 플로팅이 아니다');
  assert.equal(/insertAfterSelected/.test(b), false, '흐름 삽입 헬퍼가 남아 있다');
  // ⑵ 행(row)을 «만들지 않는다»
  const mk = sliceBlock(b, 'function makeZoomBlock(opts = {})');
  assert.equal(/className = 'row'/.test(mk), false, '행을 다시 만들고 있다');
  assert.ok(/return block;/.test(mk), '행 없이 블록만 돌려줘야 한다');
  // ⑶ 위치 = absolute + left/top(px) + dataset.x/y — 스티커의 cssText 관례
  const rend = sliceBlock(b, 'function renderZoomBlock(block)');
  assert.ok(/position:absolute;left:\$\{st\.x\}px;top:\$\{st\.y\}px;/.test(rend), '절대 위치를 안 쓴다');
  assert.ok(/width:\$\{box\.w[\s\S]{0,60}?height:\$\{box\.h/.test(rend), 'absolute 면 크기를 스스로 가져야 한다');
  assert.ok(/border-radius:\$\{box\.radius\}/.test(rend), '★블록의 border-radius 가 곧 아웃라인 모양이다');
  // ⑷ 이동 드래그도 «스티커 규약»을 그대로 쓴다(새로 만들지 않는다)
  const mv = sliceBlock(b, 'function _bindZoomMoveDrag(block)');
  assert.ok(/window\._clampToSection/.test(mv) && /window\._findSectionAt/.test(mv),
    '스티커의 좌표 헬퍼를 안 쓰고 새로 만들었다');
  /* ★⑲ 뒤로 위치 쓰기는 «한 자리»(_applyZoomPos)로 모였다 — 드래그는 그걸 «부르기만» 한다.
     ⛔두 군데서 각자 쓰면 또 갈린다(지디 실측: style 에 캔버스 절대 y 가 들어가 846 어긋남). */
  assert.ok(/_applyZoomPos\(block, cx, cy\)/.test(mv), '위치를 «한 자리»에서 안 쓴다');
  const setPos = sliceBlock(b, 'function _applyZoomPos(block, x, y)');
  assert.ok(/dataset\.x = /.test(setPos) && /dataset\.y = /.test(setPos), 'dataset 을 안 쓴다');
  /* ★style 은 «dataset 을 되읽어» 쓴다 — 지역 변수에서 따로 쓰면 dataset 에 없는 값이 들어갈 수 있다. */
  assert.ok(/style\.left = block\.dataset\.x \+ 'px'/.test(setPos), 'style.left 가 dataset 에서 안 온다');
  assert.ok(/style\.top  = block\.dataset\.y \+ 'px'/.test(setPos), 'style.top 이 dataset 에서 안 온다');
  // ⑸ 보라 갈래는 블록이 «스스로» 든다
  assert.ok(/dataset\.selVariant = 'sticker'/.test(b), '선택 오버레이가 보라를 못 고른다');
  // ⑹ 배율은 «정본 함수»에서 온다 — 베끼면 핸들과 갈라진다
  assert.ok(/import \{ _canvasScaleNow \} from '\.\.\/overlay-handles\.js'/.test(b), '배율을 베꼈다');
});

test('ⓑ-20 ★⑽D1 — 「흐름 블록 목록」 사본이 «하나»다 (둘이면 조용히 빈 패널이 된다)', () => {
  /* 실제로 난 결함: editor.js 목록엔 zoom 이 있고 prop-multisel 리터럴엔 없어서
     _countFlowMultiSel()=2 로 패널은 열리는데 _getSelectedFlowBlocks()=0 이라
     «아무것도 안 그리고 조용히 return» 했다. 폴백(「N개 선택됨」)도 안 탔다.
     ⇒ 사본을 없애 구조로 닫는다. 이 검사는 사본이 «되살아나면» 빨개진다. */
  const m = SRC.multisel;
  assert.equal(/const FLOW_SEL\s*=/.test(m), false, '리터럴 사본이 되살아났다');
  /* ⚠️「리터럴이 하나도 없어야 한다」로 재면 «다른 목록»(BLOCK_SEL — freeLayout 래퍼용,
     shape·sticker 를 포함하고 mockup·banner02 는 없는 «다른 집합»)까지 잡는다. 실제로 잡혔다.
     ⇒ «흐름 목록의 구별되는 구성원»이 다시 리터럴로 나타났는지만 잰다. */
  const flowOnly = ['mockup-block', 'banner02-block', 'comparison-block'];
  assert.equal(flowOnly.every(c => m.includes('.' + c + '.selected')), false,
    '흐름 목록을 리터럴로 다시 적었다(사본 부활)');
  // ★대조 — 그 셋이 «정본»에는 실제로 있다. 없으면 위 판정이 아무것도 안 가른다.
  assert.ok(flowOnly.every(c => SRC.editor.includes('.' + c + '.selected')), '전제: 정본에 그 셋이 있다');
  assert.ok(/window\.FLOW_BLOCK_SEL_SELECTED/.test(m), '정본을 안 읽는다');
  // 정본 쪽이 실제로 노출하는지 — 한쪽만 고치면 querySelectorAll(null) 로 죽는다
  assert.ok(/window\.FLOW_BLOCK_SEL_SELECTED = FLOW_BLOCK_SEL_SELECTED/.test(SRC.editor),
    'editor.js 가 정본을 노출하지 않는다');
  // 못 읽었을 때 «던지지 않는다»(로드 순서상 이론적으로 가능)
  assert.ok(/if \(!sel\) return \[\];/.test(m), '못 읽으면 던진다 — 패널이 통째로 죽는다');
});

test('ⓑ-20b ★흐름 목록의 기준 — «규칙»을 재서 판정한다(손으로 적은 답표가 아니라)', () => {
  /* ⛔이 검사는 두 번 틀렸다. 기록으로 남긴다.
     ⑴ 처음엔 「확대블럭은 플로팅이니 목록에 있으면 안 된다」였다 — gradient 가 플로팅인데
        목록에 «있어» 거짓이었다(형제를 둘만 보고 세운 결론).
     ⑵ 다음엔 「전용 선택 모듈이 있으면 빠진다」로 적고 표를 손으로 채웠다 — 그런데
        gradient «도» js/gradient-select.js 를 갖는다. 규칙대로면 gradient 를 빼라는 뜻이 되어
        코드와 정반대다. ★즉 그 표는 규칙에서 «도출»된 게 아니라 오늘 답에 맞춰 적은 것이었다.
     ⑶ 지디가 준 「deselectAll 을 부르는가」도 판별자가 아니다 — 재보니 셋 다 부른다
        (sticker 5 · gradient 3 · zoom 의 선택 경로 2). 그쪽은 zoom-block.js(0건)를 봤는데
        확대블럭의 «선택 경로»는 js/block-drag.js 의 if (isZoom) 구간이다.
     ★진짜 판별자 = 「Cmd/Shift 복수선택 분기가 있는가」(toggleBlockSelect · ⇧ — 7042 전엔 rangeSelectBlocks 였다).
       복수선택이 되는 블록만 이 목록이 뜻을 갖는다 — 2개를 못 고르면 그 패널이 애초에 안 뜬다. */
  const e = SRC.editor;
  const i = e.indexOf('const FLOW_BLOCK_SEL_SELECTED');
  assert.notEqual(i, -1, '흐름 목록을 못 찾음 — 검사가 대상을 놓쳤다');
  const decl = e.slice(i, e.indexOf(';', i));
  const inList = (cls) => decl.includes(`.${cls}.selected`);
  assert.ok([...decl.matchAll(/\.([a-z0-9-]+)\.selected/g)].length > 20, '목록을 제대로 못 읽었다');

  /* ★전제검사를 «세 계열 다 같은 형태»로 — 각자의 «선택 경로 원문»을 같은 방식으로 뜬다.
     (예전엔 sticker 만 grep · zoom 만 파일존재 · gradient 는 0 이라 비대칭이었다.) */
  /* ⛔1차 수리(af1c90f) 때 여기를 놓쳤다 — 꼬리가 `\n  }\n`(들여쓴 닫기)라 `\n}\n` grep 에
     안 걸렸다. ★그게 「명부로 세면 다음 변종이 샌다」의 실물이다. 이제 센다.
     그리고 «못 찾으면 파일 끝까지» 폴백도 없앴다 — 그건 못 잰 것을 통과로 만든다. */
  const handler = (src, marker) => sliceBlock(src, marker, `선택 경로를 못 찾음: ${marker}`);
  const PATHS = {
    'sticker-block':  SRC.stickerSel,                       // 전용 모듈 = 파일 전체가 선택 경로
    'gradient-block': SRC.gradientSel,
    'zoom-block':     handler(SRC.drag, 'if (isZoom) {'),
    'laurel-block':   handler(SRC.drag, 'if (isLaurel) {'), // 양성대조(흐름 계열)
    /* ★1013t2C1 — 음성 계열. 스티커·그라데이션에 ⌘/⇧ 복수 선택이 들어가 위 넷이 «모두 true» 가 되자
       아래 「상수면 빨강」이 계측을 못 가르게 됐다. 어노테이션은 자기 선택 모델(⌘드래그 = 끝점 이동)이라
       복수선택 분기가 없고 흐름 목록에도 없다 — «false 쪽»을 실물로 하나 둔다(답을 박는 게 아니라 갈림을 되살린다). */
    'annotation-block': SRC.annotSel,
  };
  const multiSel = {};
  for (const [cls, src] of Object.entries(PATHS)) {
    assert.ok(src.length > 100, `${cls}: 선택 경로를 ${src.length}자밖에 못 떴다 — 못 잰 것이다`);
    // 현빈 7042 피그마식 — ⇧ 도 toggleBlockSelect 로 간다(rangeSelectBlocks 없앰). 판별자 = «⌘/⇧ 를 보고 toggleBlockSelect 로 보내는 분기가 있는가»
    multiSel[cls] = /toggleBlockSelect/.test(src) && /shiftKey/.test(src);
  }
  /* ★계측기가 «상수»를 돌려주지 않는지 — 갈리지 않으면 아무것도 판정 못 한다.
     ⛔계열별 «오늘 답»을 박지 않는다(그게 ⑳에서 잡힌 병이다). 「갈리는가」만 본다. */
  assert.ok(new Set(Object.values(multiSel)).size > 1,
    `복수선택 판정이 모두 ${Object.values(multiSel)[0]} 다 — 계측이 상수라 아무것도 못 가른다`);

  /* ★못박는 것 — «도출한 값»으로 판정한다. 리터럴 true/false 를 쓰면 규칙이 아니라
     「오늘 배치」를 잠그는 것이고, 훗날 스티커 복수선택을 «옳게» 구현한 사람이 빨간 검사를 보고
     「내가 틀렸나」로 읽는다(⑽의 「거꾸로 잠금」과 같은 모양 — Evaluator 가 M60 으로 증명했다). */
  for (const cls of ['zoom-block', 'sticker-block', 'gradient-block', 'annotation-block']) {
    assert.equal(inList(cls), multiSel[cls],
      multiSel[cls]
        ? `${cls} 는 복수선택이 되는데 흐름 목록에 없다 — 2개 고르면 패널이 조용히 빈다`
        : `${cls} 는 복수선택이 안 되는데 흐름 목록에 있다 — 목록이 뜻을 갖지 않는다`);
  }

  /* ⛔gradient 는 규칙과 «어긋난다»(복수선택 분기 없음인데 목록에 있음). ★이건 이 브랜치 밖의
     «기존 자리»라 여기서 고치지도, 어긋남을 «고정»하지도 않는다(고정하면 남이 고쳤을 때 빨개진다).
     대신 「어긋난 계열이 늘지 않는다」만 잰다 — 지디 백로그.
     ★1013t2C1-g 에서 gradient 에도 복수선택 분기가 들어가 이제 규칙과 맞는다(off = 0) — 위 루프가 그것을 잰다. */
  const off = Object.keys(PATHS).filter(c => multiSel[c] !== inList(c));
  assert.ok(off.length <= 1, `규칙과 어긋나는 계열이 늘었다: ${off.join(', ')}`);
  if (off.length === 1) {
    assert.equal(off[0], 'gradient-block',
      `새로 어긋난 계열이 있다(기존에 알려진 것은 gradient-block 뿐): ${off[0]}`);
  }

  // freeLayout 래퍼 수집 목록(BLOCK_SEL)은 «플로팅» 계열을 담는다 — sticker 가 있으니 zoom 도 있어야 한다
  const wrap = SRC.multisel.slice(SRC.multisel.indexOf('const BLOCK_SEL'));
  const decl2 = wrap.slice(0, wrap.indexOf(';') + 1);
  assert.ok(/\.sticker-block\.selected/.test(decl2), '전제: 플로팅 계열이 이 목록에 있다');
  assert.ok(/\.zoom-block\.selected/.test(decl2), '같은 계열인데 확대블럭만 빠졌다');
});

test('ⓑ-26 ★⑯모서리 핸들이 «보라» — 그리고 자산 블록은 «안» 물든다', () => {
  const css = SRC.css;
  /* ★2026-09-08 클래스 분리 — 확대블럭 핸들이 .asset-overlay-handle 을 «빌려 쓰다가»
     hideAssetResizeHandles() 의 일괄 제거에 같이 쓸려나갔다(재클릭 4→0, 그 뒤 영영 0).
     자기 클래스 .zm-overlay-handle 로 갈랐고, 보라 한정자도 «같이» 옮겼다.
     안 옮기면 확대블럭 핸들만 색을 잃는다 — 그래서 여기 셀렉터도 같이 바뀐다. */
  const rule = css.match(/\.zm-overlay-handle\[data-zoom-resize-dir\]\s*\{([^}]*)\}/);
  assert.ok(rule, '확대블럭 핸들 색 규칙이 없다');
  assert.match(rule[1], /border-color:\s*var\(--ui-sel-overlay/, '아웃라인과 다른 색이면 한 블록에 두 색이 된다');
  /* ⛔공용 규칙(.asset-overlay-handle)은 파랑 그대로여야 한다 — 바꾸면 자산 블록이 물든다. */
  /* ★2026-09-08 «목록»을 못박지 않는다 (툴매니저 지적).
       전엔 세 셀렉터를 «순서·개행까지» 정규식에 박아 뒀다. 그러면 누가 그 규칙을
       «공유»하려고 셀렉터를 하나 더할 때마다 빨개진다 — 「복사하지 말고 공유하라」는
       이 레포의 규율과 «정면으로» 부딪힌다. 검사가 권장 행동을 벌하면 안 된다.
     ⇒ 재는 것을 「목록이 이 문자열인가」에서 「셋이 그 규칙을 «함께 쓰나»」로 바꾼다.
       (같은 방식이 zoom-block-polish.test.mjs:238 에 이미 있다 — 그걸 따른다) */
  const _rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(m => ({ sel: m[1], body: m[2] }));
  const _r = _rules.find(r => r.sel.includes('.asset-overlay-handle')
                           && r.sel.includes('.icb-overlay-handle')
                           && r.sel.includes('.zm-overlay-handle'));
  const shared = _r ? [null, _r.body] : null;
  assert.ok(shared, '공용 핸들 규칙을 못 찾았다 — 검사가 대상을 놓쳤다');
  assert.match(shared[1], /border:[^;]*var\(--sel-color\)/, '공용 핸들을 보라로 바꿨다 — 자산 블록이 같이 물든다');
  assert.equal(/ui-sel-overlay/.test(shared[1]), false);
  // 한정 수단이 «실제로» 붙는가 — 안 붙으면 위 규칙이 아무 데도 안 걸린다
  assert.ok(/dataset\.zoomResizeDir = dir/.test(SRC.handles), '확대블럭 핸들에 한정 표식이 안 붙는다');
});

test('ⓑ-24 ★⑫z-순서 — 스티커보다 «위», 섹션 UI 는 «안» 덮는다 (실제 숫자를 읽어 잰다)', () => {
  /* 현빈 2026-09-08 「가장 위에 플로팅되게. 하이라이트 스티커가 밑으로 가는 건 되지만
     이건 내려가면 안 돼」. ⇒ 순서 «불변식»을 못박는다 — 남의 숫자가 바뀌어도 여기서 잡힌다.
     ★261026 왜 바뀜 = 현빈 답(f5) 「주석은 확대블럭 위로 갈 수 있다」(z 조절 허용 · ⌘[ / ⌘]) — 09-08 «늘 맨 위»의 예외 하나.
       ⛔숫자는 안 바꿨다(기본 순서 그대로) · 예외는 «주석 하나를 ⌘] 로» 뿐(annotation-select.js annotLayerOrder · 인라인 z).
       ⇒ 아래에 «주석 기본 z < 확대»(기본은 여전히 아래)를 같이 잰다 — ⌘] 없이 주석이 위로 가면 빨강. */
  const num = (src, re, what) => {
    const m = src.match(re);
    assert.ok(m, `${what} 의 z-index 를 못 찾았다 — 검사가 대상을 놓쳤다`);
    return parseInt(m[1], 10);
  };
  const zoom    = num(SRC.css,    /\.zoom-block \{[^}]*z-index:\s*(\d+)/, '확대블럭');
  const toolbar = num(SRC.layout, /\.section-toolbar \{[^}]*z-index:\s*(\d+)/, '섹션 툴바');
  /* ⛔스티커의 z 는 «하나가 아니다» — 리터럴 여섯(1·55·1·55·55·55)이 흩어져 있고
     1 은 «일부러» 낮춘 하이라이트다(텍스트 아래로 가라는 현빈 확정).
     ★처음엔 첫 매치만 읽어 1 을 「일반 스티커」로 쓴 탓에, z 를 40 으로 낮추는 변이(M50)가
       «통과했다». ⇒ 전수로 세고 «일반 스티커 = 최댓값»으로 잡는다. */
  const zs = [...SRC.sticker.matchAll(/z-index:(\d+);pointer-events:auto/g)].map(m => +m[1]);
  assert.ok(zs.length >= 4, `스티커 z 를 ${zs.length}개밖에 못 셌다 — 못 잰 것이다`);
  const sticker = Math.max(...zs);
  assert.ok(Math.min(...zs) < sticker, '전수 대조: 하이라이트(낮은 값)가 같이 잡혀야 정상이다');

  assert.ok(sticker < zoom, `스티커(${sticker}) 위여야 한다 — 지금 ${zoom}`);
  assert.ok(zoom < toolbar, `툴바(${toolbar})를 덮으면 툴바가 안 눌린다 — 지금 ${zoom}`);
  // ★대조 — 세 숫자가 «실제로» 다르다. 같으면 위 비교가 아무것도 안 가른다.
  assert.equal(new Set([zoom, sticker, toolbar]).size, 3, `세 값이 겹친다: ${zoom}/${sticker}/${toolbar}`);
  // ★261026(f5) — 주석 «기본»은 여전히 확대 아래(⌘] 로만 위) · 주석 기본 z 를 css 에서 읽는다
  const annot = num(SRC.css, /\.annotation-block \{[^}]*z-index:\s*(\d+)/, '주석');
  assert.ok(annot < zoom, `주석 기본(${annot})이 확대(${zoom}) 아래가 아니다 — ⌘] 없이 위로 간다`);
  // ⛔JS 렌더에 리터럴로 흩뿌리지 않았다(스티커의 55 가 그렇게 넷으로 흩어져 있다)
  assert.equal(/z-index:\s*\d+/.test(SRC.block), false, '확대블럭이 z-index 를 JS 에 박았다');
});

test('ⓑ-25 ★스티커 계열이 지키는 «약속 전수» — 확대블럭이 하나도 안 빠졌다', () => {
  /* ⛔계열을 옮길 때 약속이 «두 번» 안 따라왔다(⑪ 클리핑 · ⑫ z-순서). 세 번째가 안 나게
     약속을 «데이터»로 적고 기계로 센다. 새 약속이 생기면 여기 한 줄 늘려라. */
  const PROMISES = [
    { name: '섹션 직속 + absolute',   ok: () => /sec\.appendChild\(block\)/.test(SRC.block) && /position:absolute/.test(SRC.block) },
    { name: 'dataset.x/y 좌표',        ok: () => /dataset\.x = /.test(SRC.block) && /dataset\.y = /.test(SRC.block) },
    { name: '섹션 밖 크롭(--sec-clip)', ok: () => /\.zoom-block > \.zoom-clip/.test(SRC.css) && /_updateStickerSecClip/.test(SRC.block) },
    { name: 'z-순서(스티커 위)',        ok: () => /\.zoom-block \{[^}]*z-index:\s*\d+/.test(SRC.css) },
    { name: '보라 선택 갈래',           ok: () => /dataset\.selVariant = 'sticker'/.test(SRC.block) },
    { name: '삽입 기준점에서 제외',      ok: () => !/\.zoom-block\.selected/.test(SRC.dragu) },
    { name: 'freeLayout 래퍼 목록',     ok: () => /\.zoom-block\.selected/.test(SRC.multisel) },
    { name: '캔버스 선택 폴백 목록',     ok: () => /\.zoom-block\.selected/.test(SRC.assets) },
    { name: '흐름 목록(전용 모듈 없음)', ok: () => /\.zoom-block\.selected/.test(SRC.editor) },
  ];
  const broken = PROMISES.filter(p => !p.ok()).map(p => p.name);
  assert.deepEqual(broken, [], `계열 약속이 안 지켜졌다: ${broken.join(' · ')}`);
  assert.ok(PROMISES.length >= 9, '약속 표가 줄었다 — 지우지 말고 늘려라');
});

test('ⓑ-21 ★⑪계열 약속 ① — 「섹션 밖 크롭」 3규칙에 확대블럭이 «다» 있다', () => {
  /* ⚠️처음엔 「섹션 밖 크롭」이라는 «낱말»로 구간을 잘랐는데, 내가 새로 쓴 주석이 그 낱말을
     먼저 갖고 있어 엉뚱한 데를 잘랐다. ⇒ 낱말이 아니라 «규칙»으로 잡는다(주석은 거른 뒤). */
  const rules = [...SRC.css.matchAll(/([^{}]*)\{([^}]*)\}/g)]
    .map(m => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2].trim().replace(/\s+/g, ' ') }))
    .filter(r => /clip-path/.test(r.body));
  assert.ok(rules.length >= 3, `clip-path 규칙을 ${rules.length}개밖에 못 셌다 — 못 잰 것이다`);

  /* 규약은 셋이 «한 벌»이다: 걸기 · 선택 중 해제 · 「섹션 밖 보이기」 해제.
     하나만 빠져도 조용히 어긋난다(선택 중 해제가 없으면 조작이 잘려 핸들이 안 잡힌다). */
  const put   = rules.filter(r => /clip-path:\s*var\(--sec-clip/.test(r.body));
  const onSel = rules.filter(r => /^clip-path:\s*none;?$/.test(r.body) && /\.selected/.test(r.sel));
  const onOvf = rules.filter(r => /^clip-path:\s*none;?$/.test(r.body) && /data-overflow-visible/.test(r.sel));
  for (const [name, arr] of [['걸기', put], ['선택 중 해제', onSel], ['섹션 밖 보이기 해제', onOvf]]) {
    assert.equal(arr.length, 1, `${name} 규칙이 ${arr.length}개 — 하나여야 한다`);
    assert.ok(arr[0].sel.includes('.zoom-clip'), `${name} 규칙에 확대블럭이 없다`);
    // ★대조 — 같은 규칙에 전례(sticker/mockup)가 «실제로» 있다. 없으면 이 판정이 헛돈다.
    assert.ok(/sticker-block|mockup-block/.test(arr[0].sel), `${name}: 전례를 못 찾았다 — 자가 도는지 확인`);
  }
  /* ⛔클립은 «블록»이 아니라 «그리는 층»에 건다 — 블록 상자는 도형이라 거기 걸면
     ①평상시 값 0 이라 안 잘리고 ②잘리는 순간 그림자가 도형에서 끊긴다. */
  assert.equal(/(^|,)\s*\.zoom-block\s*(,|$)/.test(put[0].sel), false, '블록에 «직접» 걸었다');
  assert.ok(/\.zoom-block > \.zoom-clip/.test(put[0].sel), '그리는 층에 안 걸었다');
});

test('ⓑ-22 ★⑪계열 약속 ② — 클립 계산은 «같은 함수»를 쓴다(식을 베끼지 않았다)', () => {
  assert.ok(/window\._updateStickerSecClip\?\.\(layer\)/.test(SRC.block),
    '스티커의 계산 함수를 안 쓴다 — 식을 베끼면 두 정본이 된다');
  assert.equal(/offsetLeft|offsetTop|inset\(/.test(SRC.block), false,
    '확대블럭이 클립 «식»을 자기가 계산하고 있다');
  // 공유 함수는 섹션까지 «누적»해야 한다 — 확대블럭의 층은 블록 «안»에 있다
  assert.ok(/for \(let el = block; el && el !== sec && sec\.contains\(el\); el = el\.offsetParent\)/.test(SRC.sticker),
    '공유 함수가 한 단계만 본다 — 중첩된 층에서 값이 0 으로 나온다');
});

test('ⓑ-23 ★⑪계열 약속 ③ — 「캔버스에 뭔가 선택됨」 폴백 목록이 정본과 어긋나지 않는다', () => {
  /* D1 과 같은 병(사본이 둘). 여기는 폴백이 «역할»이라 지우지 않고, 대신 어긋나면 빨개지게 한다. */
  const cls = (t) => new Set([...t.matchAll(/\.([a-z0-9-]+)\.selected/g)].map(m => m[1]));
  const slice = (src, start) => { const i = src.indexOf(start); assert.notEqual(i, -1, start); return src.slice(i, src.indexOf(';', i)); };
  const canon = cls(slice(SRC.editor, 'const CANVAS_SEL_BLOCKS ='));
  const fb = cls(slice(SRC.assets, 'const _canvasSel = window.CANVAS_SEL_BLOCKS_AND_SHAPE'));
  assert.ok(canon.size > 20, `정본을 ${canon.size}종밖에 못 셌다 — 못 잰 것이다`);
  const missing = [...canon].filter(c => !fb.has(c));
  assert.deepEqual(missing, [], `폴백에 빠진 블록: ${missing.join(', ')}`);
});

test('ⓑ-27 ★⑲원인 — 일반 절대드래그가 확대블럭에서 «비켜준다»', () => {
  /* ★⑲의 원인이다(지디 실측 + 내 코드 대조로 확정):
       block-drag.js 의 «일반 절대드래그»는 `_getParentFrame(block)` 이 없으면
       `block.style.position !== 'absolute'` 만 보고 통과시킨다. 확대블럭은 플로팅이라
       absolute 다 ⇒ 내 _bindZoomMoveDrag 와 «둘 다» 돌았다.
       그 일반 드래그는 ①섹션이 바뀌는 걸 모르고(startTop + cdy/scale) ②dataset.offsetX/offsetY
       라는 «다른 키»에 쓴다 ⇒ 마지막에 쓰는 쪽이 style 을 이겨 dataset 과 갈린다.
       실측: dataset.y=114 · style.top=960 · 차이 846 = 화면델타 338 ÷ 배율 0.4 = 섹션 간 레이아웃 거리.
       x 가 맞았던 건 그 드래그가 «세로»여서 x 가 안 움직였기 때문 — 우연이다.
     ⛔스티커는 bindBlock 을 아예 안 타서(bindStickerSelect 전용) 이 병이 없었다. */
  const d = SRC.drag;
  const i = d.indexOf("block.addEventListener('mousedown'");
  assert.notEqual(i, -1, '일반 드래그 핸들러를 못 찾음 — 검사가 대상을 놓쳤다');
  /* ★163 — 고정 창 대신 등록 호출을 짝 괄호까지(sliceCall) · 콜백이 이름이면 그 function 본문(febeb65c 꼴 · ⛔창 넓히기) — 실측 7f3c6de2: 단언 둘이 2500 창의 2281·2444 글자째(끝에서 56). */
  const MD = "block.addEventListener('mousedown'";
  const mdCall = sliceCall(d, MD);
  const mdNamed = /^\s*,\s*([A-Za-z_$][\w$]*)\s*[,)]/.exec(mdCall.slice(MD.length));
  const head = mdNamed ? sliceBlock(d, `function ${mdNamed[1]}(`) : mdCall;

  const gz = head.indexOf('if (isZoom) return;');
  assert.notEqual(gz, -1, '확대블럭이 일반 절대드래그에서 «안» 비킨다 — 두 드래그가 같이 돌아 좌표가 갈린다');
  const gp = head.indexOf("if (block.style.position !== 'absolute') return;");
  assert.notEqual(gp, -1, '전제: 일반 드래그의 absolute 게이트를 못 찾음');
  assert.ok(gz < gp, '확대블럭 가드가 absolute 게이트 «뒤»에 있으면 이미 통과한 뒤라 늦다');

  /* ★대조 — 다른 절대배치 블록은 «여전히» 이 드래그를 탄다(가드를 통째로 무력화하지 않았다). */
  assert.ok(/if \(block\.style\.position !== 'absolute'\) return;/.test(head),
    '일반 드래그가 다른 블록에서도 죽었다 — 남의 기능을 껐다');
  assert.equal(/if \(isSticker\) return;|if \(isLaurel\) return;/.test(head), false,
    '다른 계열까지 비키게 만들었다 — 확대블럭만 비켜야 한다');

  // 확대블럭은 «자기» 드래그를 갖는다(비켜도 못 움직이면 안 된다)
  assert.ok(/function _bindZoomMoveDrag\(block\)/.test(SRC.block), '비켰는데 자기 드래그가 없다');
});

test('ⓑ-19b ★⑧이 «새로 여는 경계» — 플로팅은 삽입 기준점이 되면 안 된다', () => {
  /* insertAfterSelected 는 이 목록으로 `ref.after(el)` 의 기준점을 고른다. 플로팅 블록을
     기준으로 삼으면 새 블록이 «섹션 직속»으로 끼어들어 section-inner 흐름에서 빠진다.
     ⇒ 확대블럭이 흐름이던 시절 들어갔던 것을 ⑧에서 뺐다. */
  const d = SRC.dragu;
  assert.equal(/\.zoom-block\.selected/.test(d), false,
    '플로팅인데 삽입 기준점 목록에 남아 있다 — 형제 블록이 흐름 밖으로 샌다');
  assert.equal(/\.sticker-block\.selected/.test(d), false, '전제: 플로팅 계열은 이 목록에 없다');
  /* ★계기를 옮겼다 (2026-09-10) — 이 판정은 이제 «명부»가 아니라 «성질»이다.
     insertAfterSelected 가 modal·mockup·joker 를 명부에서 빠뜨려 g 가 갭을 엉뚱한 데 붙이던 병을
     고치며 목록을 통째로 걷어냈다(drag-utils.isFlowAnchorBlock). 그래서 옛 양성대조였던
     `.laurel-block.selected` 는 «있을 수가 없다» — 대조를 다른 토큰으로 옮긴다.
     ⛔대조를 «지우지» 마라. 대조 없이 「없다」만 재면 0 이 「없다」가 아니라 「못 쟀다」다. */
  assert.ok(/\.shape-block\.selected/.test(d),
    '전제: 같은 토큰 형태가 이 파일에 실재한다(컨테이너 특례) — 정규식이 자가 도는지 확인');
  /* ★그리고 «판정 자체»가 플로팅을 튕기는 근거 둘이 살아 있어야 한다.
     ⑴ 인라인 position:absolute 배제  ⑵ .section-inner 안으로 한정(섹션 직속 플로팅 배제) */
  assert.ok(/'absolute'[\s\S]{0,40}'fixed'/.test(d),
    '성질 판정에서 «인라인 absolute/fixed 배제»가 사라졌다 — 플로팅이 기준점이 된다');
  assert.ok(/'\.section-inner \.selected'/.test(d),
    '성질 판정에서 «.section-inner 한정»이 사라졌다 — 섹션 직속 플로팅이 기준점이 된다');
  // 세부 계약은 tests/unit/insert-anchor-property.test.mjs 가 전수로 잠근다.
});

test('ⓐ-24 ★⑧좌표 경계 — x/y 가 깨져도 NaN 이 새지 않는다', async () => {
  const g = await loadGeom();
  // readZoomState 는 _num 으로 걸러 기본값(40)으로 떨어뜨린다 — 그 계약을 «렌더 결과»로 잰다.
  const b = SRC.block;
  assert.ok(/x:\s*_num\(d\.x, ZOOM_DEFAULTS\.x\)/.test(b), 'x 를 안 거른다 = left:NaNpx 가 나갈 수 있다');
  assert.ok(/y:\s*_num\(d\.y, ZOOM_DEFAULTS\.y\)/.test(b), 'y 를 안 거른다');
  // 음수 좌표는 «허용»이다(⌘ 자유이동). 그때도 마크업이 안 깨져야 한다.
  for (const st of [{ ...ST, x: -500, y: -300 }, { ...ST, x: 0, y: 0 }]) {
    const html = g.buildZoomInner(st, null);
    assert.equal(html.includes('NaN'), false);
    assert.equal(html.includes('undefined'), false);
  }
});

test('ⓑ-17 ⑤핸들 배선 — 아웃라인 상자에 붙고, dataset.w/h 로 커밋한다', () => {
  const s = SRC.handles;
  assert.ok(/showHandlesFor[\s\S]{0,300}?zoom-block[\s\S]{0,120}?showZoomResizeHandles/.test(s),
    'showHandlesFor 가 zoom 을 안 태운다 = 핸들이 안 뜬다');
  const body = sliceBlock(s, 'function _onZoomResizeMouseDown(e, zb, dir)');
  assert.ok(/zb\.dataset\.w = /.test(body) && /zb\.dataset\.h = /.test(body),
    '★크기를 style.width 로 쓰면 안 된다 — 확대블럭 크기는 CSS 상자가 아니라 SVG 안 도형이다');
  assert.equal(/zb\.style\.width/.test(body), false, 'style.width 로 쓰면 도형이 안 변한다');
  assert.ok(/window\.renderZoomBlock\?\.\(zb\)/.test(body), '재렌더 없이는 실루엣·그림자가 안 따라온다');
  assert.ok(/isCircle[\s\S]{0,120}?newW = newH/.test(body), '원은 정원만 그릴 수 있다(w=h 로 묶어야 한다)');
  /* ★핸들 기준 = «블록 자신». 플로팅이라 블록 상자가 곧 도형(+테두리) 상자다.
     ⛔보조 상자를 다시 들이면 블록 상자와 «두 벌»이 되어 아웃라인과 핸들이 갈린다. */
  const boxFn = sliceBlock(s, 'function _zoomOutlineBox(zb)');
  assert.equal(/zoom-sel-box/.test(boxFn), false, '보조 상자가 되살아났다');
  assert.ok(/return zb;/.test(boxFn), '핸들 기준이 블록 자신이 아니다');
  // 캔버스 클릭 경로에서도 불러야 한다(레이어패널만 되면 반쪽이다)
  assert.ok(/if \(isZoom\)[\s\S]{0,1800}?window\.showHandlesFor\?\.\(block\)/.test(SRC.drag),
    '캔버스에서 클릭했을 때 핸들이 안 뜬다');
});

/* ═══ 모서리 라운드를 «캔버스에서» (현빈 2026-09-09) ══════════════════════════
   ★두 함정이 «조용하다» — 둘 다 양성대조를 앞에 세워서 문다.
     ⑴ `.asset-radius-handle` 클래스를 빌리면 hideAssetRadiusHandles() 가 같이 쓸어간다
     ⑵ `style.borderRadius` 에 쓰면 renderZoomBlock 의 cssText 통짜 덮어쓰기에 날아간다
   ═══════════════════════════════════════════════════════════════════════════ */

test('ⓑ-BDR-1 캔버스에 모서리 핸들이 «뜬다» — showHandlesFor 의 zoom 갈래가 태운다', () => {
  const s = SRC.handles;
  assert.ok(/function showZoomRadiusHandles\(zb\)/.test(s), 'showZoomRadiusHandles 가 없다');
  assert.ok(/showHandlesFor[\s\S]{0,300}?zoom-block[\s\S]{0,200}?showZoomRadiusHandles/.test(s),
    'showHandlesFor 가 zoom 에서 모서리 핸들을 안 태운다 = 핸들이 영영 안 뜬다');
  // 형제(리사이즈)를 «밀어내지» 않았다 — 둘 다 떠야 한다
  assert.ok(/showHandlesFor[\s\S]{0,300}?zoom-block[\s\S]{0,200}?showZoomResizeHandles/.test(s),
    '모서리를 넣으면서 리사이즈 갈래를 지웠다');
});

test('ⓑ-BDR-2 ★[함정2] dataset.bdr 에 쓰고 재렌더한다 — style.borderRadius 에 쓰지 «않는다» (+양성대조)', () => {
  const s = SRC.handles;
  /* ★양성대조를 «앞»에 — 기존 코너반경 핸들 «넷»은 정말로 style.borderRadius 에 쓴다.
     그게 사실이 아니면 아래 「확대블럭은 안 그런다」가 아무것도 안 재는 말이 된다. */
  const asset = sliceBlock(s, 'function _onAssetRadiusHandleMouseDown(e, ab, dir)');
  /* t13C-01(⌥ = 그 모서리만)부터 에셋 핸들은 `ab.style[oneCorner ? cornerProp : 'borderRadius'] = …` 로 쓴다 — 여전히 «style 에 바로» 쓴다(뜻 같음).
     ⇒ 양성대조는 «style 에 바로 쓰는가»를 두 꼴(점 · 대괄호에 'borderRadius' 든 키) 다 받는다 · 아래 확대블럭 본 단언은 그대로. */
  assert.ok(/ab\.style\.borderRadius = /.test(asset) || /ab\.style\[[^\]]*'borderRadius'[^\]]*\] = /.test(asset),
    '양성대조 실패: 에셋 핸들이 style(borderRadius · 모서리별 키)에 바로 안 쓰면 이 대조는 뜻이 없다');

  const body = sliceBlock(s, 'function _onZoomRadiusMouseDown(e, zb, dir)');
  assert.ok(body.length > 200, '_onZoomRadiusMouseDown 를 못 찾았다');
  // 본 단언 — 확대블럭은 «그 길로 가면 안 된다»
  assert.equal(/zb\.style\.borderRadius/.test(body), false,
    '★style.borderRadius 에 썼다 — renderZoomBlock 의 style.cssText 통짜 덮어쓰기에 «조용히» 날아간다');
  assert.ok(/zb\.dataset\.bdr = String\(newR\)/.test(body), 'dataset.bdr 에 안 쓴다');
  assert.ok(/window\.renderZoomBlock\?\.\(zb\)/.test(body),
    '재렌더가 없으면 SVG 안의 rect rx 가 안 따라온다(도형은 그대로, 상자만 둥글어진다)');
  /* ★시작값도 dataset 에서 읽어야 한다 — style.borderRadius 엔 «도형 반경 + 테두리 두께»가
     들어 있어(blockBoxSpec.radius) 테두리를 켠 순간 손끝이 bdw 만큼 튄다. */
  assert.equal(/parseInt\(zb\.style\.borderRadius\)/.test(body), false, '시작값을 style 에서 읽었다');
  assert.ok(/readZoomState\?\.\(zb\)\?\.bdr/.test(body), '시작값을 dataset(readZoomState)에서 안 읽는다');
});

test('ⓑ-BDR-3 ★[함정1] 클래스는 `.zm-radius-handle` — 에셋 것을 «빌리지» 않는다 (+양성대조)', () => {
  const s = SRC.handles;
  /* ★양성대조 — hideAssetRadiusHandles() 는 «클래스로» 싹 쓸어간다. 그래서 클래스를 빌리면
     남의 정리 한 번에 이쪽 핸들이 사라진다(이 레포가 두 번 밟은 그 함정). */
  const hideAsset = sliceBlock(s, 'function hideAssetRadiusHandles()');
  assert.ok(/querySelectorAll\('\.asset-radius-handle'\)/.test(hideAsset),
    '양성대조 실패: 에셋 정리가 클래스로 쓸어가지 않으면 이 대조는 뜻이 없다');

  const show = sliceBlock(s, 'function showZoomRadiusHandles(zb)');
  assert.ok(/`zm-radius-handle \$\{dir\}`/.test(show), '클래스가 zm-radius-handle 이 아니다');
  assert.equal(/asset-radius-handle/.test(show), false,
    '★에셋 클래스를 빌렸다 — hideAssetRadiusHandles() 한 번에 같이 쓸려나간다');
  // 자기 정리는 «자기 표식»으로 — 남의 클래스를 훑지 않는다
  const hideZoom = sliceBlock(s, 'function hideZoomRadiusHandles()');
  assert.ok(/\[data-zoom-radius-dir\]/.test(hideZoom), '자기 핸들을 자기 표식으로 안 지운다');
  // 모양은 CSS 에서 «얹어» 쓴다(복사가 아니라 공유) + 계열 색(보라)이 리사이즈와 같다
  assert.ok(/\.zm-radius-handle[\s\S]{0,80}?\{[\s\S]{0,400}?border-radius: 50%/.test(SRC.css),
    'CSS 가 기존 코너반경 규칙에 안 얹혀 있다');
  assert.ok(/\.zm-radius-handle\[data-zoom-radius-dir\][\s\S]{0,120}?--ui-sel-overlay/.test(SRC.css),
    '★확대블럭 계열은 보라다 — 모서리 핸들만 파랑이면 한 블록에 두 색이 된다');
});

test('ⓑ-BDR-4 ★상한은 «실루엣 결함의 크기»에서 나온 수다 — 올리려면 실루엣부터 고쳐야 한다', () => {
  const s = SRC.handles;
  const m = s.match(/const ZOOM_BDR_MAX = (\d+);/);
  assert.ok(m, 'ZOOM_BDR_MAX 상수가 없다 — 상한을 인라인 숫자로 흩뿌리면 근거가 사라진다');
  const cap = Number(m[1]);
  /* ★결함: 실루엣은 «꼭짓점»에서 잡는데(shapeCornerPts) 라운드를 주면 실제 윤곽은 안으로
     들어간다 ⇒ 빛줄기 밑변이 g = bdr·(√2−1) 만큼 «뜬다».
     ⛔이 검사는 「상한이 얼마인가」가 아니라 「그때 뜨는 양이 얼마인가」를 잰다. */
  const gap  = cap * (Math.SQRT2 - 1);                 // 꼭짓점 → 호 «최단» 거리
  const area = cap * cap * (1 - Math.PI / 4);          // 코너 하나당 도형 «밖»으로 삐져나온 넓이
  /* ★상한 16 은 «재서» 골랐다(9363, 배율 100%, rect 260×140, shadow on, maxop 60):
       16 → 코너당 54.9px² «안 보인다»  ·  24 → 123.6px² «쐐기가 보이기 시작»  ·  40 → 343.4px² «날개»
     ⇒ 「안 보인다」의 마지막 칸에서 끊었다. 아래 두 수가 그 칸을 지킨다. */
  assert.ok(gap <= 7,
    `상한 ${cap} 이면 빛줄기 밑변이 ${gap.toFixed(2)}px 뜬다(최단) — ★올리려면 «실루엣부터» 고쳐라 ` +
    '(zoom-geometry.js silhouetteFromPts 가 shapeCornerPts 의 꼭짓점이 아니라 라운드된 윤곽의 접점을 잡도록).');
  assert.ok(area <= 60,
    `상한 ${cap} 이면 코너마다 ${area.toFixed(1)}px² 가 도형 밖으로 삐져나온다 — 24 부터 눈에 띈다(실측).`);
  // 끄는 쪽이 그 상한을 실제로 «쓴다»(상수만 두고 안 쓰면 상한이 없는 것과 같다)
  const body = sliceBlock(s, 'function _onZoomRadiusMouseDown(e, zb, dir)');
  assert.ok(/Math\.min\(ZOOM_BDR_MAX,/.test(body), '상한을 안 물린다');
  assert.ok(/Math\.max\(0,/.test(body), '음수 반경이 들어갈 수 있다');
});

/* ═══ 회전을 «캔버스에서» (현빈 2026-09-09) ═════════════════════════════════
   ★인프라(asset-rotate.js _makeRotateType)를 «그대로 붙이면» 셋이 조용히 깨진다.
     셋 다 양성대조를 앞에 세워서 문다.
     ⑴ 자식으로 붙이면 renderZoomBlock 의 innerHTML 덮어쓰기에 죽는다
     ⑵ _applyRotationDeg(style.transform) 를 쓰면 SVG 까지 돌아 그림자가 세계좌표를 벗어난다
     ⑶ _syncNumSlider('zm-rot') 는 «아무 일도 안 한다»(id 규약이 다르다)
   ═══════════════════════════════════════════════════════════════════════════ */

test('ⓑ-ROT-1 ★[함정1] 핫존은 «오버레이 트랙»에 산다 — 블록의 자식으로 붙이지 «않는다» (+양성대조)', () => {
  const s = SRC.handles;
  const show = sliceBlock(s, 'function showZoomRotateHandles(zb)');
  assert.ok(show.length > 200, 'showZoomRotateHandles 가 없다');
  /* ★양성대조 — asset-rotate.js 의 팩토리는 정말로 «자식»으로 붙인다(host.appendChild).
     그게 사실이 아니면 「우린 안 그런다」가 아무것도 안 재는 말이 된다. */
  assert.ok(/host\.appendChild\(z\)/.test(readSrc(ROOT, 'js', 'asset-rotate.js')),
    '양성대조 실패: 팩토리가 자식으로 안 붙이면 이 대조는 뜻이 없다');
  // 본 단언 — 확대블럭은 오버레이에 붙인다(재렌더가 innerHTML 을 덮어도 안 죽는다)
  assert.ok(/overlay\.appendChild\(z\)/.test(show), '핫존을 오버레이에 안 붙인다');
  assert.equal(/zb\.appendChild/.test(show), false,
    '★자식으로 붙였다 — renderZoomBlock 의 innerHTML 덮어쓰기에 «조용히» 죽는다');
  // 형제들과 «같은 트랙»이라 좌표도 같은 함수로 따라간다
  const pos = sliceBlock(s, 'function _updateZoomRotatePositions()');
  assert.ok(/_cornerScreen\(box, h\.dataset\.zoomRotDir, -ROT_OUT\)/.test(pos),
    '좌표를 _cornerScreen 으로 안 얻는다 — 베끼면 핸들과 선이 갈린다');
  assert.ok(/showHandlesFor[\s\S]{0,300}?zoom-block[\s\S]{0,250}?showZoomRotateHandles/.test(s),
    'showHandlesFor 가 회전 갈래를 안 태운다');
});

test('ⓑ-ROT-2 ★[함정2] dataset.rot + 재렌더 — _applyRotationDeg(style.transform)를 쓰지 «않는다» (+양성대조)', () => {
  const s = SRC.handles;
  const rot = readSrc(ROOT, 'js', 'asset-rotate.js');
  /* ★양성대조 — 다른 회전 대상들은 정말로 style.transform 에 rotate() 를 건다. */
  /* ★기대 바뀜(패널 재설계 QA2 ③ 지디 261120 — 회전 transform 은 «한 함수» js/block-flip.js writeRotation 이 쓴다 ·
     _applyRotationDeg 는 그 함수를 부른다) — 대조를 그 길 그대로 따라간다: _applyRotationDeg → writeRotation → style.transform 에 rotate() */
  assert.ok(/function _applyRotationDeg[\s\S]{0,400}?window\.writeRotation\(/.test(rot),
    '양성대조 실패: _applyRotationDeg 가 회전 쓰기 한 함수를 안 부르면 이 대조는 뜻이 없다');
  assert.ok(/function writeRotation[\s\S]{0,900}?`rotate\(\$\{d\}deg\)`[\s\S]{0,200}?el\.style\.transform = next/.test(readSrc(ROOT, 'js', 'block-flip.js')),
    '양성대조 실패: writeRotation 이 transform 에 rotate() 를 안 걸면 이 대조는 뜻이 없다');

  const body = sliceBlock(s, 'function _onZoomRotateMouseDown(e, zb)');
  assert.ok(body.length > 200, '_onZoomRotateMouseDown 를 못 찾았다');
  assert.ok(/zb\.dataset\.rot = String\(deg\)/.test(body), 'dataset.rot 에 안 쓴다');
  assert.ok(/window\.renderZoomBlock\?\.\(zb\)/.test(body), '재렌더가 없으면 도형이 안 돈다');
  assert.equal(/_applyRotationDeg/.test(body), false,
    '★_applyRotationDeg 를 썼다 — style.transform 은 «안에 든 SVG 까지» 돌려 그림자가 세계좌표를 벗어난다');
  assert.equal(/zb\.style\.transform/.test(body), false, 'style.transform 을 직접 걸었다');
  // 공유 부품은 «빌려» 쓴다(새 스냅 규칙을 만들지 않는다)
  assert.ok(/window\._snapRotate/.test(body), '45° 스냅을 공유 부품으로 안 쓴다');
  assert.ok(/Math\.atan2/.test(body), 'atan2 자유회전이 아니다');
});

test('ⓑ-ROT-3 ★[함정3] 패널 동기는 «전용» — _syncNumSlider 는 조용히 무동작이다 (+양성대조)', () => {
  const s = SRC.handles;
  const rot = readSrc(ROOT, 'js', 'asset-rotate.js');
  /* ★양성대조 «두 겹» — ⑴ 그 헬퍼는 -slider/-number 를 찾는다 ⑵ prop-zoom 이 만드는 id 는
     zm-rot / zm-rot-num 이다. 둘이 «어긋난다»는 것이 함정의 실체다. */
  assert.ok(/function _syncNumSlider[\s\S]{0,300}?\$\{prefix\}-slider[\s\S]{0,120}?\$\{prefix\}-number/.test(rot),
    '양성대조 실패: _syncNumSlider 가 -slider/-number 를 안 찾으면 이 대조는 뜻이 없다');
  assert.ok(/id: `\$\{id\}-num`/.test(SRC.prop),   // ★기대 바뀜(std128 W1 · _pairRow = layoutSlotNumberHTML({ id: `${id}-num` }) · 만드는 id 같음)
    '양성대조 실패: _pairRow 가 -num 을 안 만들면 어긋남이 성립하지 않는다');
  assert.equal(/id="zm-rot-slider"|id="zm-rot-number"/.test(SRC.prop), false,
    '★어긋남이 사라졌다 — prop-zoom 이 -slider/-number 를 만들기 시작했다면 이 검사를 다시 써라');

  // 본 단언 — 확대블럭은 «전용» 동기를 쓴다
  assert.equal(/_syncNumSlider\(\s*'zm-rot'/.test(s), false,
    "★_syncNumSlider('zm-rot') 를 썼다 — 둘 다 null 이라 오류도 없이 «아무 일도 안 한다»");
  const sync = sliceBlock(s, 'function _syncZoomRotUI(deg)');
  assert.ok(/getElementById\('zm-rot'\)/.test(sync) && /getElementById\('zm-rot-num'\)/.test(sync),
    '전용 동기가 prop-zoom 의 실제 id 를 안 쓴다');
  const body = sliceBlock(s, 'function _onZoomRotateMouseDown(e, zb)');
  assert.ok(/_syncZoomRotUI\(deg\)/.test(body), '끄는 동안 패널이 안 따라온다');
});

test('ⓑ-ROT-4 크기조절과 «영역이 갈린다» — 모서리 «바깥» 링 + 커서가 다르다', () => {
  const s = SRC.handles;
  const pos = sliceBlock(s, 'function _updateZoomRotatePositions()');
  assert.ok(/ROT_OUT\s*=\s*16/.test(pos), '바깥 거리가 프레임(16)과 다르다');
  assert.ok(/-ROT_OUT/.test(pos), '★음수 inset 이 아니면 «안쪽»에 앉아 리사이즈와 겹친다');
  const show = sliceBlock(s, 'function showZoomRotateHandles(zb)');
  assert.ok(/_FRAME_ROTATE_CURSOR/.test(show), '회전 커서를 공유 부품으로 안 쓴다');
  /* ⛔수정키로 가르지 않았다 — 현빈은 「마우스를 가져다주면」이라 했다(hover 로 알아야 한다).
     Shift 는 이미 비율고정·45°스냅으로 포화다. */
  assert.equal(/(altKey|metaKey|ctrlKey)/.test(show), false, '수정키로 회전/크기를 갈랐다');
  // 리사이즈 쪽 커서는 그대로 resize 다(둘이 커서로 갈린다는 것이 이 기능의 실체)
  assert.ok(/\.zm-overlay-handle\.nw[^\n]*nw-resize/.test(SRC.css), '리사이즈 커서가 사라졌다');
});

test('ⓑ-ROT-5 회전 뒤 리사이즈가 «안 깨진다» — dataset.rotation 미러가 살아 있다', () => {
  /* ★배선: renderZoomBlock 이 st.rot → dataset.rotation 을 미러 → _blockRotationDeg 가 읽어
     _cornerScreen(핸들 자리)·_unrotateDelta(끄는 방향)를 «자동으로» 보정한다.
     ⇒ 이 사슬 중 하나만 끊겨도 회전된 블록에서 핸들이 엉뚱한 데 앉는다. 사슬을 통째로 잰다. */
  assert.ok(/block\.dataset\.rotation = String\(box\.rot\)/.test(SRC.block),
    'renderZoomBlock 이 rot → dataset.rotation 미러를 안 한다');
  /* ★본체는 js/frame-geometry.js 의 blockRotationDeg 다(2026-09-20 이관). overlay-handles.js
     는 그 이름을 import 해서 쓴다 — 사슬이 «둘 다» 살아 있어야 회전 보정이 돈다. */
  const deg = sliceBlock(SRC.frameGeom, 'export function blockRotationDeg(el)');
  assert.ok(/d\.rotation/.test(deg), 'blockRotationDeg 가 dataset.rotation 을 안 읽는다');
  assert.ok(/import \{[^}]*blockRotationDeg[^}]*\} from '\.\/frame-geometry\.js'/.test(SRC.handles),
    'overlay-handles.js 가 회전각 SSOT 를 import 하지 않는다 — 사슬이 끊겼다');
  const rs = sliceBlock(SRC.handles, 'function _onZoomResizeMouseDown(e, zb, dir)');
  assert.ok(/_unrotateDelta\(box,/.test(rs), '회전된 블록에서 끄는 방향 보정이 없다');
  const up = sliceBlock(SRC.handles, 'function _updateZoomHandlePositions()');
  assert.ok(/_cornerScreen\(box, h\.dataset\.zoomResizeDir\)/.test(up), '핸들 자리 보정이 없다');
});

/* ═══ ④ 「끄는 코너가 손끝을 따라온다」 ══════════════════════════════════════
   기존 결함(회전과 무관): _onZoomResizeMouseDown 이 dataset.w/h 만 쓰고 x/y 를 안 건드려
   어느 코너를 끌든 «좌상단이 못박히고» 오른쪽·아래로만 자랐다. 네 코너 중 se 하나만
   «우연히» 맞았다 — 그래서 오래 안 들켰다.
   ★검사는 «소스의 그 식을 꺼내 실제로 실행»한다. 식을 베껴 적으면 소스가 바뀌어도
     검사만 초록으로 남는다(= 검사가 눈머는 길).
   ═══════════════════════════════════════════════════════════════════════════ */

/** _onZoomResizeMouseDown 의 «앵커 식 네 줄»을 소스에서 꺼내 함수로 만든다. */
function zoomAnchorFn() {
  const body = sliceBlock(SRC.handles, 'function _onZoomResizeMouseDown(e, zb, dir)');
  const sx = body.match(/const sx = (dir\.includes\('e'\) \? 1 : -1);/);
  const sy = body.match(/const sy = (dir\.includes\('s'\) \? 1 : -1);/);
  const ex = body.match(/zb\.dataset\.x = String\(([^;]+)\);/);
  const ey = body.match(/zb\.dataset\.y = String\(([^;]+)\);/);
  /* ★반치수 줄도 «소스에서» 꺼낸다 — 여기 식을 베껴 적었더니 «/2 를 빼먹는» 변이가
     초록으로 통과했다(실측). 검사가 자기 사본을 재고 있었던 것이다. */
  const dh = body.match(/(const dHW = [^;]+;)/);
  assert.ok(sx && sy, '★sx/sy(끄는 코너의 로컬 부호)를 못 찾았다 — ④ 수정이 통째로 없다');
  assert.ok(ex && ey, '★dataset.x/y 를 «안 쓴다» — 좌상단이 못박혀 코너가 안 따라온다');
  assert.ok(dh, '반치수(dHW/dHH) 줄을 못 찾았다');
  return new Function('dir', 'th', 'startPosX', 'startPosY', 'startW', 'startH', 'newW', 'newH', `
    const sx = ${sx[1]}, sy = ${sy[1]};
    const cosT = Math.cos(th), sinT = Math.sin(th);
    ${dh[1]}
    return { x: ${ex[1]}, y: ${ey[1]} };
  `);
}
/** 코너 dir 의 «세계» 좌표 — 블록 상자 중심 기준 회전. overlay 의 _cornerScreen 과 같은 모형. */
function cornerAt(x, y, w, h, th, dir) {
  const cx = x + w / 2, cy = y + h / 2;
  const lx = (dir.includes('e') ? 1 : -1) * w / 2;
  const ly = (dir.includes('s') ? 1 : -1) * h / 2;
  return { x: cx + lx * Math.cos(th) - ly * Math.sin(th),
           y: cy + lx * Math.sin(th) + ly * Math.cos(th) };
}
const OPP = { nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' };

test('ⓑ-④-1 ★네 코너 «전수» — 끄는 코너의 맞은편이 «안 움직인다» (+양성대조: 옛 판은 se 만 맞았다)', () => {
  const anchor = zoomAnchorFn();
  const W0 = 260, H0 = 140, X0 = 120, Y0 = 80;
  const W1 = 340, H1 = 190;          // 실측과 같은 변화폭 (+80, +50)
  for (const th of [0, 30 * Math.PI / 180, 45 * Math.PI / 180, Math.PI / 2]) {
    for (const dir of ['nw', 'ne', 'sw', 'se']) {
      /* ★양성대조를 «앞»에 — 옛 판(x/y 를 «안» 쓴다)을 같은 오라클로 재서,
         se 를 뺀 셋에서 맞은편이 «실제로 움직이는지» 먼저 본다. 안 움직이면 이 검사는 무의미. */
      const oldOpp0 = cornerAt(X0, Y0, W0, H0, th, OPP[dir]);
      const oldOpp1 = cornerAt(X0, Y0, W1, H1, th, OPP[dir]);   // 위치를 안 고친 판
      const oldMoved = Math.hypot(oldOpp1.x - oldOpp0.x, oldOpp1.y - oldOpp0.y);
      if (dir !== 'se') {
        assert.ok(oldMoved > 1,
          `양성대조 실패(${dir}, θ=${(th * 180 / Math.PI).toFixed(0)}°): 옛 판에서도 맞은편이 안 움직이면 잴 게 없다`);
      }
      // 본 단언 — 새 판에서는 맞은편이 «불변»이어야 한다
      const p = anchor(dir, th, X0, Y0, W0, H0, W1, H1);
      const opp0 = cornerAt(X0, Y0, W0, H0, th, OPP[dir]);
      const opp1 = cornerAt(p.x, p.y, W1, H1, th, OPP[dir]);
      assert.ok(Math.hypot(opp1.x - opp0.x, opp1.y - opp0.y) < 1e-9,
        `${dir} (θ=${(th * 180 / Math.PI).toFixed(0)}°): 맞은편 코너가 움직였다 — 끄는 코너가 손끝을 안 따라온다`);
    }
  }
});

test('ⓑ-④-2 se 는 «예전과 똑같이» 좌상단을 고정한다 — 되던 것을 깨지 않았다', () => {
  const anchor = zoomAnchorFn();
  const p = anchor('se', 0, 120, 80, 260, 140, 340, 190);
  assert.ok(Math.abs(p.x - 120) < 1e-9 && Math.abs(p.y - 80) < 1e-9,
    `se 에서 좌상단이 움직였다: (${p.x},${p.y})`);
  // nw 는 «반대로» 크기가 자란 만큼 좌상단이 통째로 옮겨간다
  const q = anchor('nw', 0, 120, 80, 260, 140, 340, 190);
  assert.ok(Math.abs(q.x - (120 - 80)) < 1e-9 && Math.abs(q.y - (80 - 50)) < 1e-9,
    `nw 에서 좌상단이 (-80,-50) 만큼 안 옮겨갔다: (${q.x},${q.y})`);
});

test('ⓑ-④-3 회전각은 «드래그 내내» 한 번만 읽는다 + 크기가 안 변하면 위치도 안 변한다', () => {
  const body = sliceBlock(SRC.handles, 'function _onZoomResizeMouseDown(e, zb, dir)');
  /* θ 를 onMove 안에서 읽으면 «드래그 도중 회전이 바뀌는» 경우에 앵커가 흔들린다.
     ⇒ mousedown 몸통(onMove 앞)에서 한 번만 읽어야 한다. */
  const beforeMove = body.split('function onMove(')[0];
  assert.ok(/const th = _blockRotationDeg\(box\)/.test(beforeMove), 'θ 를 mousedown 에서 한 번만 안 읽는다');
  // 크기 변화가 0 이면 위치도 그대로(끌다가 되돌아왔을 때 블록이 안 흘러야 한다)
  const anchor = zoomAnchorFn();
  for (const dir of ['nw', 'ne', 'sw', 'se']) {
    const p = anchor(dir, 30 * Math.PI / 180, 120, 80, 260, 140, 260, 140);
    assert.ok(Math.abs(p.x - 120) < 1e-9 && Math.abs(p.y - 80) < 1e-9, `${dir}: 크기가 안 바뀌었는데 위치가 흘렀다`);
  }
});

test('ⓑ-ROT-6 ★회전 슬라이더는 «남는다» — 그리고 핸들과 «양방향»으로 맞는다 (+양성대조)', () => {
  /* ★집 관용구가 「핸들 ＋ 슬라이더, 동기」다 — 핸들이 슬라이더를 «대체»한 전례가 레포에 없다.
     현빈 원문도 「회전 슬라이드«로만» 하니까」였다: 불만은 「슬라이더가 있다」가 아니라 「그것뿐이다」.
     ⇒ 핸들을 «더하는» 것이 답이고 빼는 것이 아니다. 아래가 그 결정을 못박는다. */
  const rot = readSrc(ROOT, 'js', 'asset-rotate.js');
  /* ★양성대조 ① — 「집 관용구가 핸들 ＋ 슬라이더 동기다」가 사실인가.
     ⛔2026-09-09 정정: 앞선 판(ad39400)은 근거를 「등록된 회전 8종이 «전부» 동기한다」로 적었다.
       ★그건 «틀렸다». 8종 중 asset-block·shape-block 은 `{add, remove}` 뿐이라 syncUI 가 «없다».
       그리고 그때 실제로 «잰» 것은 `_syncNumSlider('<접두>')` 라는 «한 관용구»뿐이었다 —
       그 관용구를 안 쓰는 둘(iconify=icn-rot-number · vector=vb-rotate-deg)은 세지도 못했다.
     ★★교훈을 여기 남긴다: «한 관용구를 세고 «성질»을 셌다고 하지 마라.»
       ⇒ 그러니 아래는 관용구가 아니라 «성질»(syncUI 를 가졌나)을 센다. */
  const registry = sliceBlock(rot, 'const _ROTATE_HANDLERS = {');
  const entries = [...registry.matchAll(/^\s*'([\w-]+)':\s*(.+?),\s*$/gm)].map((m) => [m[1], m[2].trim()]);
  /* ★2026-10-07 — ★모달이 들어와 ★8 → ★9 (T11 · 현빈 「모달블럭도 로테이트」).
     ⛔「숫자만 고치지 마라」는 ★아래 두 단언이 ★집행한다 — ★모달을 ★동기하는 쪽에 ★이름으로 넣었다.
     ★그리고 ★모달은 ★`_syncNumSlider('mdl-rot')` 관용구를 ★쓴다(★txt·mkp·cvb·icb 와 ★같은 꼴)
       ⇒ ★아래 그 넷을 세는 표에도 ★다섯째로 ★들어간다. ⇒ ★★관용구 쪽 전수도 ★같이 늘렸다. */
  assert.equal(entries.length, 9, `회전 레지스트리가 ${entries.length}종 — 전제(9종)가 바뀌었다면 근거를 다시 재라`);
  const synced = entries.filter(([, v]) =>
    /syncUI\s*:/.test(v.startsWith('{') ? v : sliceBlock(rot, `const ${v} = _makeRotateType({`, '회전 설정')));
  assert.deepEqual(synced.map(([k]) => k).sort(),
    ['canvas-block', 'icon-block', 'icon-circle-block', 'mockup-block', 'modal-block', 'text-block', 'vector-block'],
    '★동기하는 종류가 바뀌었다 — 근거를 다시 재라(⛔숫자만 고치지 마라)');
  assert.deepEqual(entries.filter(([k]) => !synced.some(([j]) => j === k)).map(([k]) => k).sort(),
    ['asset-block', 'shape-block'],
    '★동기 «안» 하는 둘이 바뀌었다 — 「전부」가 아니라는 사실 자체가 근거의 일부다');
  /* ⇒ ★7/9 이다(2026-10-07 모달 추가 전엔 6/8). 「전부」가 아니므로 슬라이더를 남기는 근거는 «그쪽»이 아니다.
     ★진짜 근거는 현빈 원문 「회전 슬라이드«로만» 하니까」다 — 고칠 대상은 «로만»이지 슬라이더가 아니다.
       불만은 「슬라이더가 있다」가 아니라 「그것뿐이다」 ⇒ 핸들을 «더하는» 것이 답이다.
     ⚠️그리고 「_syncNumSlider 만 grep 해서 «동기 안 한다»」로 읽어도 틀린다 —
       iconify 는 icn-rot-number, vector 는 vb-rotate-deg 로 «다른 id 관용구»를 쓴다. */
  for (const [pre, cnt] of [['txt-rot', 1], ['mkp-rot', 1], ['cvb-rot', 1], ['icb-rot', 1], ['mdl-rot', 1]]) {
    assert.equal((rot.match(new RegExp(`_syncNumSlider\\('${pre}'`, 'g')) || []).length, cnt,
      `${pre} 가 _syncNumSlider 로 동기하지 않는다 — 이 ★다섯이 그 관용구를 쓰는 «전수»다(2026-10-07 모달 추가)`);
  }
  for (const id of ['icn-rot-number', 'vb-rotate-deg']) {
    assert.ok(rot.includes(id), `${id} 가 없다 — «다른 id 관용구»로 동기하는 둘이 사라졌다`);
  }

  /* ★양성대조 ② — 이 파일은 «줄을 가리는» 관용구를 실제로 쓴다(bdr·angle·length·narrow).
     그러니 「회전은 안 가려져 있다」가 재는 말이 된다. 가려진 것이 하나도 없으면 무의미하다. */
  for (const hidden of ['zm-bdr', 'zm-angle', 'zm-length', 'zm-narrow']) {
    // 원본엔 «주석으로» 남아 있고(되살릴 수 있게), 주석을 걷어낸 소스엔 «없다» = 진짜 가려졌다
    assert.ok(new RegExp(`//\\s*bindPair\\('${hidden}'`).test(RAW.prop),
      `양성대조 실패: ${hidden} 의 주석 처리된 bindPair 가 없다 — 「가리는 관용구」 전제가 무너진다`);
    assert.equal(new RegExp(`bindPair\\('${hidden}'`).test(SRC.prop), false,
      `양성대조 실패: ${hidden} 이 «살아» 있다 — 그러면 「회전만 남았다」가 재는 말이 아니다`);
  }

  // ── 본 단언 ① 슬라이더가 «살아 있다» (가려지지 않았다 + 바인딩까지 있다)
  /* ★기대 바뀜(Q20 · 현빈 GO 261120 · 시안 v10) — 회전은 슬라이더 대신 각도 칸(숫자 + ° · 회전 줄 한 벌). «정확히 치는 길»은 그 칸이 맡는다 */
  assert.ok(/(rotRowHTML\(|rot: )\{ p: 'zm', numberId: 'zm-rot-num'/.test(SRC.prop),   /* 2026-11-24 기대 바뀜 — 표준 Position P3: 회전 줄 = 부품 positionSectionHTML({ rot: { p:'zm', numberId:'zm-rot-num' } })(안에서 rotRowHTML) */
    "★회전 각도 칸이 사라졌다 — 각도를 «정확히» 치는 길이 패널에 없다");
  assert.ok(/bindPair\('zm-rot',\s*'rot'/.test(SRC.prop),
    '★UI 만 있고 바인딩이 없다 — 슬라이더를 움직여도 아무 일도 안 난다');

  // ── 본 단언 ② 방향 A: 핸들 → 슬라이더
  const drag = sliceBlock(SRC.handles, 'function _onZoomRotateMouseDown(e, zb)');
  assert.ok(/_syncZoomRotUI\(deg\)/.test(drag), '핸들로 돌려도 슬라이더가 안 따라온다');
  const sync = sliceBlock(SRC.handles, 'function _syncZoomRotUI(deg)');
  assert.ok(/getElementById\('zm-rot'\)/.test(sync) && /getElementById\('zm-rot-num'\)/.test(sync),
    '전용 동기가 prop-zoom 의 «실제» id 를 안 쓴다');
  assert.equal(/_syncNumSlider/.test(SRC.handles), false,
    "★_syncNumSlider 를 썼다 — id 가 -slider/-number 라 zm-rot 에서는 «조용히 무동작»이다");

  /* ── 본 단언 ③ 방향 B: 슬라이더 → 핸들.
     사슬 = bindPair 가 dataset.rot 을 쓰고 → rerender() → renderZoomBlock 이 dataset.rotation 을
     미러 → _blockRotationDeg → _cornerScreen(핸들 자리). 한 마디만 끊겨도 슬라이더를 움직였을 때
     도형만 돌고 핸들이 «제자리에» 남는다. 사슬을 통째로 잰다. */
  /* ⛔2026-09-09 정정 — 앞선 판(ad39400)의 «진단»이 틀렸었다.
       그때는 「apply 가 bindPair 안에 «중첩»돼서 `\n}\n` 이 안 맞는다」고 적었다. 아니다:
       ★중첩된 블록의 `}` 는 들여쓰기돼 있어 `\n}\n` 에 «애초에» 안 걸린다.
       진짜 기제는 «`};` vs `}`» 다 — bindPair 가 `};` 로 끝나 옛 자가 그걸 못 맞추고
       «다음 최상위 `}`» 까지 달려가 남의 rerender() 를 삼켰다.
     ⇒ 진단이 틀려서 처방이 일반화되지 않았다: 그때는 «붙어 있는 세 줄»을 통째로 못박아
       증상만 덮었고, 화살표·객체리터럴을 구간 머리로 쓰는 자리가 늘 때마다 같은 구멍이 다시 났다.
     ★이제 자(_slice-block)를 고쳤으니 «구간으로» 잰다 — 그게 뿌리다.
       그리고 «순서»까지 잰다(dataset 에 쓴 «뒤» 재렌더). 앞뒤가 뒤집히면 낡은 값으로 그린다. */
  const bindPairBody = sliceBlock(SRC.prop, 'const bindPair = (id, key, label, min, max) =>');
  const apply = sliceBlock(bindPairBody, 'const apply = v =>', 'bindPair 안의 반영 함수');
  const iSet = apply.indexOf('block.dataset[key] =');
  const iRe  = apply.search(/\brerender\(\)/);
  assert.ok(iSet >= 0, '★apply 가 dataset 에 안 쓴다 — 슬라이더가 값을 못 남긴다');
  assert.ok(iRe > iSet,
    '★슬라이더가 dataset 에 쓴 «뒤» 재렌더를 안 부른다 — dataset.rotation 미러가 안 갱신돼 ' +
    '도형만 돌고 핸들이 «제자리»에 남는다(슬라이더 → 핸들 방향이 끊긴다)');
  assert.ok(/const rerender = \(\) => window\.renderZoomBlock\?\.\(block\)/.test(SRC.prop),
    'rerender 가 renderZoomBlock 이 아니다');
  assert.ok(/block\.dataset\.rotation = String\(box\.rot\)/.test(SRC.block), 'rot → rotation 미러가 없다');
  for (const fn of ['_updateZoomRotatePositions()', '_updateZoomRadiusPositions()', '_updateZoomHandlePositions()']) {
    assert.ok(/_cornerScreen\(/.test(sliceBlock(SRC.handles, 'function ' + fn)),
      `${fn} 이 _cornerScreen 을 안 쓴다 — 회전이 바뀌어도 그 핸들만 안 따라온다`);
  }
});

test("ⓑ-18 ⑦bdr 슬라이더는 «가려져» 있다 — 그러나 값·렌더 경로는 살아 있다", () => {
  const p = SRC.prop;
  // ⛔거른 소스(주석 제거본)에 zm-bdr 이 «없어야» 숨긴 것이다
  assert.equal(/zm-bdr/.test(p), false, '모서리 슬라이더가 아직 패널에 나온다');
  // ★그런데 «지우지는» 않았다 — 원본에는 주석으로 남아 있어야 「아직」을 되돌릴 수 있다
  assert.ok(RAW.prop.includes('zm-bdr'), '지워버리면 「아직」이 아니라 「없앰」이다');
  // ⛔값과 렌더 경로는 살아 있다
  assert.ok(/bdr:\s*_num\(d\.bdr/.test(SRC.block), 'dataset.bdr 을 안 읽는다');
  assert.ok(/bdr:\s*0,/.test(SRC.block), '기본값 0 이 사라졌다');
  assert.ok(/const bdr = Math\.max\(0, Number\(st\.bdr\) \|\| 0\)/.test(SRC.geom), '렌더가 bdr 을 안 쓴다');
});

test('ⓑ-12 기하 모듈은 window/document 를 «안 만진다» (그래야 검사가 실행으로 잴 수 있다)', () => {
  assert.equal(/\bwindow\b/.test(SRC.geom), false, 'zoom-geometry.js 에 window 가 있으면 동적 import 가 죽는다');
  assert.equal(/\bdocument\b/.test(SRC.geom), false);
});

test('ⓑ-13 기본값 — shape=rect(★기본은 사각형) · maxop=30 · length=170 · narrow=62 · curve=100 · ★angle=-90(12시) · spread=0', () => {
  const body = sliceBlock(SRC.block, 'const ZOOM_DEFAULTS = {');
  const pick = (k) => {
    const m = body.match(new RegExp(`${k}:\\s*'?([^,'\\s]+)'?`));
    assert.ok(m, `기본값 ${k} 없음`);
    return m[1];
  };
  assert.equal(pick('shape'), 'rect');
  assert.equal(pick('angle'), '-90');   // ★12시(위) — y 가 아래로 증가하는 좌표계라 «음수»가 위다
  assert.equal(pick('length'), '170');
  assert.equal(pick('spread'), '0');
  assert.equal(pick('maxop'), '30');
  assert.equal(pick('curve'), '100');
  assert.equal(pick('narrow'), '62');
  assert.equal(pick('shadow'), 'off');   // ★기본은 «끔» = 에셋블럭 스티커(현빈 2026-09-08)
  assert.ok(/fill:\s*ZOOM_CHECKER/.test(body), '★기본 배경은 체크패턴이어야 한다');
  assert.equal(pick('bd'), 'off');       // ★테두리는 «끔»이 기본
  assert.equal(pick('bdw'), '6');
  assert.equal(pick('bdc'), '#ffffff');
  assert.equal(pick('bdr'), '0');
  assert.ok(/ZOOM_SHAPES = \['rect', 'circle', 'square', 'a4'\]/.test(SRC.block), '프리셋 넷(사각형·원·정사각형·A4세로) 누락');
});
