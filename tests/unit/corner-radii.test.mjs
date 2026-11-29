/* corner-radii.test.mjs — 모서리 따로(Individual corners · 7-3 · 현빈 261125 14:53 GO «둥글기 있는 블럭 전 17곳» · 지디 규칙 셋)
 *   CR1 네 키는 «켰을 때만» — 꺼짐 = 키 0(옛 문서 바이트 그대로) · 끄면 지움
 *   CR2 끌 때 접는 값 = max(FigCraft crates/ui-egui/src/panels/right/paints.rs radius_of) · 한 값 칸 = 넷 같으면 값 / 다르면 Mixed(null)
 *   CR3 인라인 style 블럭(에셋·글 라벨) = 새 dataset 키 0 · style 네 값
 *   CR4 Figma 렌더러 = 같은 값끼리 set_corner_radius 한 번(corners 가림막 · 플러그인 code.js setCornerRadius 손 0) · 없으면 옛 한 값 호출
 *   CR5 쿠폰 SVG — 바깥 모서리만 네 값 · 안쪽 맞닿음은 한 값 · 꺼짐 = 옛 경로 바이트 그대로
 * 하네스 — js/*.js 는 package type=commonjs 라 .mjs 별칭 사본으로 싣는다(coupon-path.test.mjs 관례 · import 0 인 파일만). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const alias = async (rel, name) => {
  const p = path.join(mkTmpRoot('corner-radii-'), name);
  fs.writeFileSync(p, fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  return import(pathToFileURL(p).href);
};
const C = await alias('js/corner-radii.js', 'corner-radii.mjs');
const G = await alias('js/blocks/coupon-geometry.js', 'coupon-geometry.mjs');
const { cornerRadiusCalls } = await import(pathToFileURL(path.join(ROOT, 'figma-renderer', 'corner-calls.mjs')).href);

test('CR1 네 키 = 켰을 때만 · 끄면 지움 · 꺼짐 = 키 0', () => {
  const ds = { radius: '12' };
  assert.equal(C.readCorners(ds, 'radius', ds.radius), null, '키 없음 = 꺼짐');
  C.writeCorners(ds, 'radius', [0, 10, 20, 30]);
  assert.deepEqual({ ...ds }, { radius: '12', radiusTl: '0', radiusTr: '10', radiusBr: '20', radiusBl: '30' }, '한 값 키는 그대로 · 네 키 = 옛 키 + 꼬리');
  assert.deepEqual(C.readCorners(ds, 'radius', ds.radius), [0, 10, 20, 30]);
  C.writeCorners(ds, 'radius', null);
  assert.deepEqual({ ...ds }, { radius: '12' }, '끄면 넷 다 지움 = 옛 바이트');
  for (const key of ['cornerRadius', 'cellRadius', 'blockBgRadius', 'labelRadius']) {
    const d = {}; C.writeCorners(d, key, [1, 2, 3, 4]);
    assert.deepEqual(Object.keys(d), ['Tl', 'Tr', 'Br', 'Bl'].map((t) => key + t), `${key} 꼬리`);
  }
});

test('CR2 접는 값 = max · 한 값 칸 = 같으면 값 / 다르면 Mixed', () => {
  assert.equal(C.foldCorners([0, 10, 30, 20]), 30);
  assert.equal(C.uniformCorners([8, 8, 8, 8]), 8);
  assert.equal(C.uniformCorners([8, 8, 8, 9]), null);
  assert.equal(C.cornersCss(null, 12), '12px', '꺼짐 = 옛 한 값');
  assert.equal(C.cornersCss([0, 10, 20, 30], 12), '0px 10px 20px 30px');
});

test('CR3 인라인 style 블럭 = style 네 값 · 넷 같으면 «꺼짐»으로 읽힘', () => {
  const el = { style: { borderRadius: '6px' } };
  ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].forEach((p) => { el.style[p] = '6px'; });
  assert.equal(C.readStyleCorners(el), null);
  C.writeStyleCorners(el, [0, 4, 8, 12], 6);
  assert.deepEqual(C.readStyleCorners(el), [0, 4, 8, 12]);
});

test('CR4 Figma 렌더러 호출 — 같은 값끼리 가림막 · 없으면 옛 한 값', () => {
  assert.deepEqual(cornerRadiusCalls('n1', 12, undefined), [{ nodeId: 'n1', radius: 12 }]);
  assert.deepEqual(cornerRadiusCalls('n1', 0, undefined), [], '0 = 옛처럼 안 부름');
  assert.deepEqual(cornerRadiusCalls('n1', 12, [0, 10, 10, 30]), [
    { nodeId: 'n1', radius: 0, corners: [true, false, false, false] },
    { nodeId: 'n1', radius: 10, corners: [false, true, true, false] },
    { nodeId: 'n1', radius: 30, corners: [false, false, false, true] },
  ]);
  /* 플러그인 setCornerRadius 가 corners 가림막을 «켜진 모서리에만» 쓰는지 — 소스 그대로 읽어 잰다(손 0) */
  const plug = fs.readFileSync(path.join(ROOT, 'figma-plugin', 'code.js'), 'utf8');
  assert.match(plug, /const \{ nodeId, radius, corners \} = params/);
  assert.match(plug, /if \(corners\[0\]\) node\.topLeftRadius = radius;/);
  assert.match(plug, /if \(corners\[3\]\) node\.bottomLeftRadius = radius;/);
});

test('CR5 쿠폰 — 바깥 모서리만 네 값 · 맞닿는 안쪽 한 값 · 꺼짐 = 옛 조각·경로 바이트 그대로(시안 makePieces 지디 위임 261125)', () => {
  const base = { cw: 460, ch: 259, radius: 14, split: 'none', stubPct: 30, gap: 8 };
  const M = (S) => G.makePieces(S, 500, 300).P;
  for (const split of ['none', 'lr', 'tb', 'two']) {
    assert.deepEqual(M({ ...base, split, corners: null }), M({ ...base, split }), `${split} 꺼짐 = 옛 조각 그대로`);
    const p0 = M({ ...base, split }).map((p) => G.couponPath(p)), p1 = M({ ...base, split, corners: undefined }).map((p) => G.couponPath(p));
    assert.deepEqual(p1, p0, `${split} 꺼짐 = 옛 경로 문자열 그대로`);
  }
  assert.deepEqual(M({ ...base, corners: [0, 10, 20, 30] })[0].rs, [0, 10, 20, 30]);
  assert.deepEqual(M({ ...base, split: 'lr', corners: [1, 2, 3, 4] }).map((p) => p.rs), [[1, 0, 0, 4], [0, 2, 3, 0]]);
  assert.deepEqual(M({ ...base, split: 'tb', corners: [1, 2, 3, 4] }).map((p) => p.rs), [[1, 2, 0, 0], [0, 0, 3, 4]]);
  assert.deepEqual(M({ ...base, split: 'two', corners: [1, 2, 3, 4] }).map((p) => p.rs), [[1, 2, 14, 14], [14, 14, 3, 4]], '맞닿는 안쪽 = 한 값');
});
