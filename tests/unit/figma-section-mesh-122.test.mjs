/* figma-section-mesh-122 — 0.9.14 122행 SECTION-MESH-FIGMA-NOT-EXPORTED-01 ⒜(지디 261202 GO · ~/JJ-122-REC.md)
 * 섹션 배경 메시(data-bg-mesh · data-bg-mesh-geo · radial 4겹 + 평균색 바탕)를 Figma 섹션 프레임 «칠 5겹»(SOLID 평균 + GRADIENT_RADIAL 4)으로.
 * 칸
 *   M1 gp meshPaints — 기본 네 모서리: 칠 5장 · 차례 [SOLID, BL, BR, TR, TL](Figma 는 끝이 위 · CSS 는 첫째가 위) · SOLID = 평균색 · TL T = [[.5,0,.5],[0,.5,.5]] · 정지점 0/.72 · 알파 1/0
 *   M2 옮긴 겹(geo) — T 가 식과 같고, 표본점마다 Figma t(중심거리/0.5) = CSS ellipse rx% ry% at x% y% 의 거리비
 *   M3 꼴 틀림 → null(겹 수·반지름 0·정지점 < 2·없음)
 *   M4 efj _sectionMeshOut — 메시 섹션 = { base, layers[{x,y,rx,ry,stops[{color,offset,opacity}]}×4] }(TL·TR·BR·BL) · 메시 없음/그림 있음/꼴 틀림 = null
 *   M5 efj _section — _sectionMeshOut 을 부르고 반환 최상위에 ...(bgMesh ? { bgMesh } : {}) (없으면 키 0 = 메시 없는 섹션 JSON 바이트 무변)
 *   M6 렌더러 — 섹션 프레임 set_fill_color 뒤 · 블럭 순회 앞에서 meshPaints → set_fills(실패면 평균색 단색 그대로)
 *   M7 플러그인 set_fills — 칠 배열 그대로(SOLID·GRADIENT_* · 차례·변환·정지점) · 꼴 틀림은 던짐(칠 손 0)
 *   M8 옛 플러그인(set_fills 갈래 없음) — set_fill_color 뒤 set_fills = Unknown command 로 던지고 칠은 평균색 SOLID 한 장 그대로(오늘과 같음)
 * 자: gp 는 동적 import(없는 이름 = 칸마다 빨강) · efj 는 _slice-block 으로 떠서 가짜 window 로 실행 · 플러그인은 vm(figma-fill-hidden-f7 선례) · ⛔실 Figma 0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { sliceBlock, findBlockEnd } = require('./_slice-block.js');
const { stripComments } = require('./_strip-comments.js');

const ROOT = process.env.GD1001_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const gp = () => import(pathToFileURL(path.join(ROOT, 'figma-renderer/gradient-paint.mjs')).href);

const fade = (c) => [{ color: c, offset: 0, opacity: 1 }, { color: c, offset: 0.72, opacity: 0 }];
const DEF_GEO = [{ x: 0, y: 0, rx: 100, ry: 100 }, { x: 100, y: 0, rx: 100, ry: 100 }, { x: 100, y: 100, rx: 100, ry: 100 }, { x: 0, y: 100, rx: 100, ry: 100 }];
const COLS = ['#f5f5f5', '#d9d9d9', '#a8a8a8', '#e6e6e6'];   // ps MESH_DEFAULT(TL·TR·BR·BL)
const MESH = { base: 'rgb(215, 215, 215)', layers: DEF_GEO.map((g, i) => ({ ...g, stops: fade(COLS[i]) })) };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} ≠ ${b}`);
const tOf = (T, u, v) => Math.hypot(T[0][0] * u + T[0][1] * v + T[0][2] - 0.5, T[1][0] * u + T[1][1] * v + T[1][2] - 0.5) / 0.5;
const cssT = (g, u, v) => Math.hypot((u * 100 - g.x) / g.rx, (v * 100 - g.y) / g.ry);

test('M1 기본 네 모서리 → 칠 5장 · 차례 [SOLID, BL, BR, TR, TL] · 평균색 · TL 변환 · 정지점', async () => {
  const { meshPaints } = await gp();
  assert.equal(typeof meshPaints, 'function', 'gradient-paint.mjs 에 meshPaints 가 없다');
  const p = meshPaints(MESH);
  assert.deepEqual(p.map((x) => x.type), ['SOLID', 'GRADIENT_RADIAL', 'GRADIENT_RADIAL', 'GRADIENT_RADIAL', 'GRADIENT_RADIAL']);
  near(p[0].color.r, 215 / 255, 'SOLID r'); near(p[0].color.b, 215 / 255, 'SOLID b'); assert.equal(p[0].color.a, 1);
  const hex = (s) => '#' + [s.color.r, s.color.g, s.color.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  assert.deepEqual(p.slice(1).map((x) => hex(x.stops[0])), [COLS[3], COLS[2], COLS[1], COLS[0]], '겹 차례 = BL·BR·TR·TL(맨 위 = TL)');
  assert.deepEqual(p[4].gradientTransform, [[0.5, 0, 0.5], [0, 0.5, 0.5]], 'TL 기본 변환');
  assert.deepEqual(p[4].stops.map((s) => [s.position, s.color.a]), [[0, 1], [0.72, 0]], 'TL 정지점 0%·72% · 알파 1→0');
  near(tOf(p[4].gradientTransform, 1, 0), 1, 'TL 겹은 TR 모서리에서 t=1');
  near(tOf(p[4].gradientTransform, 0.5, 0.5), Math.SQRT1_2, '가운데 t=0.707(ps MESH_STOP 머리말)');
});

test('M2 옮긴 겹 — 표본점마다 Figma t = CSS ellipse 거리비', async () => {
  const { meshPaints } = await gp();
  const geos = [{ x: 37.5, y: -12, rx: 63, ry: 150 }, { x: 120, y: 50, rx: 10, ry: 200 }, { x: -20, y: 110.25, rx: 44.5, ry: 12 }, { x: 50, y: 50, rx: 100, ry: 100 }];
  const p = meshPaints({ base: 'rgb(0, 0, 0)', layers: geos.map((g, i) => ({ ...g, stops: fade(COLS[i]) })) });
  geos.forEach((g, i) => {
    const T = p[4 - i].gradientTransform;   // 겹 i(TL=0) → 칠 4-i
    for (let a = 0; a <= 10; a++) for (let b = 0; b <= 10; b++) near(tOf(T, a / 10, b / 10), cssT(g, a / 10, b / 10), `겹 ${i} (${a / 10},${b / 10})`);
  });
});

test('M3 꼴 틀림 → null', async () => {
  const { meshPaints } = await gp();
  assert.equal(meshPaints(null), null);
  assert.equal(meshPaints({ base: 'rgb(1, 1, 1)', layers: MESH.layers.slice(0, 3) }), null, '겹 셋');
  assert.equal(meshPaints({ ...MESH, layers: MESH.layers.map((l, i) => (i ? l : { ...l, rx: 0 })) }), null, '반지름 0');
  assert.equal(meshPaints({ ...MESH, layers: MESH.layers.map((l, i) => (i ? l : { ...l, stops: l.stops.slice(0, 1) })) }), null, '정지점 하나');
});

/* efj _sectionMeshOut — 가짜 window(prop-section 의 sectionMeshCss·meshGeoOf 자리) */
function meshOut(win) {
  const src = sliceBlock(read('js/io/export-figma-json.js'), 'function _sectionMeshOut(');
  return new Function('window', `${src}; return _sectionMeshOut;`)(win);
}
const WIN = {
  meshGeoOf: () => DEF_GEO.map((g) => ({ ...g })),
  sectionMeshCss: (spec) => (spec === 'OK' ? { base: 'rgb(215, 215, 215)', corners: COLS.map((c) => [{ color: c, pct: 0, opacity: 1 }, { color: c, pct: 72, opacity: 0 }]) } : null),
};
const secOf = (ds) => ({ dataset: { ...ds } });

test('M4 _sectionMeshOut — 메시 섹션 = base·layers(TL·TR·BR·BL) · 없음/그림/꼴 틀림 = null', () => {
  const f = meshOut(WIN);
  assert.deepEqual(f(secOf({ bgMesh: 'OK' }), ''), MESH);
  assert.equal(f(secOf({}), ''), null, '메시 없음');
  assert.equal(f(secOf({ bgMesh: 'OK' }), 'data:image/png;base64,AA'), null, '그림이 주인(내보낼 그림)');
  assert.equal(f(secOf({ bgMesh: 'OK', bgImg: 'https://x/y.png' }), ''), null, '그림이 주인(data-bg-img · 앱 _applySectionBg 와 같은 규칙)');
  assert.equal(f(secOf({ bgMesh: 'BAD' }), ''), null, '꼴 틀림');
  assert.equal(meshOut({})(secOf({ bgMesh: 'OK' }), ''), null, 'prop-section 이 안 실렸으면 null(던지지 않음)');
});

test('M5 _section — _sectionMeshOut 을 부르고 반환 최상위에 ...(bgMesh ? { bgMesh } : {})', () => {
  const body = stripComments(sliceBlock(read('js/io/export-figma-json.js'), '  function _section('));
  assert.match(body, /const\s+bgMesh\s*=\s*_sectionMeshOut\(secEl,\s*bgImage\)/);
  const tops = [...body.matchAll(/\breturn\s*\{/g)].map((m) => {
    const from = m.index + m[0].length - 1, end = findBlockEnd(body, m.index, '_section return');
    let depth = 0, top = '';
    for (const ch of body.slice(from + 1, end)) { if (ch === '{') depth++; else if (ch === '}') depth--; else if (depth === 0) top += ch; }
    return top;
  });
  assert.ok(tops.some((t) => /\.\.\.\(bgMesh \? *: *\)/.test(t)), '반환 최상위에 ...(bgMesh ? { bgMesh } : {}) (메시 없으면 키 0)');
});

test('M6 렌더러 — 섹션 프레임 set_fill_color 뒤 · 블럭 순회 앞에서 meshPaints → set_fills', () => {
  const R = stripComments(read('figma-renderer/sangpe_to_figma.mjs'));
  assert.match(R, /import\s*\{[^}]*\bmeshPaints\b[^}]*\}\s*from\s*'\.\/gradient-paint\.mjs'/);
  const iFill = R.indexOf("run('set_fill_color', { nodeId: secFrame.id");
  /* ★기대 바뀜(지디 diff 덧 261202) — meshPaints 결과를 먼저 받아 null 이면 set_fills 를 안 부른다(M9) ⇒ 부르는 꼴 = paints: _mp */
  const iMp = R.search(/const\s+_mp\s*=\s*section\.bgMesh\s*\?\s*meshPaints\(section\.bgMesh\)\s*:\s*null/);
  const iMesh = R.search(/if\s*\(_mp\s*&&\s*!run\('set_fills',\s*\{\s*nodeId:\s*secFrame\.id,\s*paints:\s*_mp\s*\}\)\)/);
  assert.ok(iMp > 0 && iMesh > iMp, `meshPaints 를 먼저 받고(${iMp}) 있을 때만 set_fills(${iMesh})`);
  const iBlocks = R.indexOf('for (const block of section.blocks)');
  assert.ok(iFill > 0 && iMesh > iFill && iBlocks > iMesh, `차례 set_fill_color(${iFill}) < set_fills(${iMesh}) < 블럭(${iBlocks})`);
});

/* 플러그인 vm — figma-fill-hidden-f7 선례 */
function plugin(nodes, src = read('figma-plugin/code.js')) {
  const figma = {
    showUI() {}, ui: { postMessage() {}, onmessage: null }, on() {}, notify() {}, clientStorage: { getAsync: async () => null, setAsync: async () => {} }, currentPage: { appendChild() {} },
    mixed: Symbol('mixed'), getNodeByIdAsync: async (id) => nodes[id] || null, getNodeById: (id) => nodes[id] || null,
  };
  const ctx = vm.createContext({ figma, __html__: '', console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout });
  vm.runInContext(src + '\n;globalThis.__hc = handleCommand;', ctx);
  return ctx.__hc;
}
const frame = () => ({ id: '1:1', name: 'S', type: 'FRAME', fills: [] });
const BASE = { r: 215 / 255, g: 215 / 255, b: 215 / 255, a: 1 };

test('M7 set_fills — 칠 배열 그대로 · 꼴 틀림은 던지고 칠 손 0', async () => {
  const { meshPaints } = await gp();
  const n = frame(), hc = plugin({ '1:1': n });
  await hc('set_fills', { nodeId: '1:1', paints: meshPaints(MESH) });
  const f = JSON.parse(JSON.stringify(n.fills));
  assert.deepEqual(f.map((x) => x.type), ['SOLID', 'GRADIENT_RADIAL', 'GRADIENT_RADIAL', 'GRADIENT_RADIAL', 'GRADIENT_RADIAL']);
  assert.deepEqual(f[4].gradientTransform, [[0.5, 0, 0.5], [0, 0.5, 0.5]]);
  assert.deepEqual(f[4].gradientStops.map((s) => [s.position, s.color.a]), [[0, 1], [0.72, 0]]);
  assert.deepEqual([f[0].color, f[0].opacity], [{ r: BASE.r, g: BASE.g, b: BASE.b }, 1]);
  assert.ok(f.every((x) => x.visible === true && x.blendMode === 'NORMAL'), '모두 보임 · NORMAL(ps MESH_BLEND normal)');
  const before = JSON.stringify(n.fills);
  for (const bad of [[], [{ type: 'IMAGE' }], [{ type: 'GRADIENT_RADIAL', stops: [{ position: 0, color: BASE }], gradientTransform: [[1, 0, 0], [0, 1, 0]] }], [{ type: 'SOLID' }]]) {
    await assert.rejects(hc('set_fills', { nodeId: '1:1', paints: bad }), undefined, JSON.stringify(bad));
  }
  assert.equal(JSON.stringify(n.fills), before, '던질 때 칠 손 0');
});

test('M8 옛 플러그인(set_fills 없음) — 평균색 SOLID 한 장이 남는다(오늘과 같음)', async () => {
  const { meshPaints } = await gp();
  const src = read('figma-plugin/code.js');
  const OLD = src.replace(/\n\s*case "set_fills":\n\s*return await setFills\(params\);/, '');
  const n = frame(), hc = plugin({ '1:1': n }, OLD);
  await hc('set_fill_color', { nodeId: '1:1', color: BASE });   // 렌더러 s2f 섹션 프레임 첫 칠(section.background = 평균색)
  await assert.rejects(hc('set_fills', { nodeId: '1:1', paints: meshPaints(MESH) }), /Unknown command/);
  const f = JSON.parse(JSON.stringify(n.fills));
  assert.equal(f.length, 1); assert.equal(f[0].type, 'SOLID');
  near(f[0].color.r, BASE.r, '평균색 그대로');
  assert.ok(src.length - OLD.length > 0, '[전제] 새 플러그인엔 set_fills 갈래가 있다(이걸 빼야 «옛» 이 된다)');
});

/* M9(지디 diff 덧 261202) — 꼴 틀린 bgMesh 면 set_fills 를 «아예» 안 부른다(null 을 넘기면 플러그인이 던지고 «옛 플러그인?» 로그가 까닭을 틀리게 말한다).
   자: 렌더러 섹션 칠 구간(섹션 프레임 set_fill_color 줄 ~ `let blockY = 0;` 앞)을 떠서 가짜 run·hex·_hideFills 로 «실행»(모양 말고 행동). */
test('M9 꼴 틀린 bgMesh → set_fills 호출 0 · 평균색 단색 그대로 · 좋은 bgMesh → set_fills 한 번(칠 5)', async () => {
  const { meshPaints } = await gp();
  const go = (bgMesh) => {
    const R = read('figma-renderer/sangpe_to_figma.mjs');
    const i = R.indexOf("  run('set_fill_color', { nodeId: secFrame.id"), j = R.indexOf('  let blockY = 0;', i);
    const calls = [], logs = [];
    const run = (cmd, p) => { calls.push([cmd, p]); return cmd === 'set_fills' && !p.paints ? null : { id: 'x' }; };
    new Function('run', 'hex', '_hideFills', 'meshPaints', 'section', 'secFrame', 'console', R.slice(i, j))(
      run, (c) => c, () => calls.push(['_hideFills']), meshPaints, { background: 'rgb(215, 215, 215)', bgMesh, blocks: [] }, { id: '1:1' }, { log: (m) => logs.push(String(m)) });
    return { cmds: calls.map((c) => c[0]), calls, logs };
  };
  const bad = go({ base: 'rgb(215, 215, 215)', layers: MESH.layers.slice(0, 3) });
  assert.deepEqual(bad.cmds, ['set_fill_color'], `꼴 틀림 = set_fills 0 (부른 것 ${JSON.stringify(bad.cmds)})`);
  assert.equal(bad.calls[0][1].color, 'rgb(215, 215, 215)', '평균색 단색');
  assert.ok(!bad.logs.some((m) => /옛 플러그인/.test(m)), `«옛 플러그인?» 로그 0 (${JSON.stringify(bad.logs)})`);
  const good = go(MESH);
  assert.deepEqual(good.cmds, ['set_fill_color', 'set_fills']);
  assert.equal(good.calls[1][1].paints.length, 5);
  const none = go(undefined);
  assert.deepEqual(none.cmds, ['set_fill_color'], '메시 없는 섹션 = 옛 그대로');
});
