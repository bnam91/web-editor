/* textgrad-span.test.mjs — 0.9.14 11 TEXT-GRAD-FIGMA-PAINT-SPAN-01(지디 · 대성 배정 261126)
 *   앱은 글자 그라데이션을 «글자 폭» 구간에 칠한다(text-block-color.js:217-257 · background-size w px · position 정렬 0/50/100%).
 *   Figma 렌더러는 노드 상자 전체에 깔았다 → JSON style.fill.span = { w(px), at(0|0.5|1) } 를 받아 gradientTransform 을 구간에 맞춘다.
 *   식: uw = w/노드폭 · u0 = (1−uw)·at · T_node 행 [a,b,c] → [a/uw, b, c − a·u0/uw](gradient-paint.mjs T 정의 :6-8 에 좌표 바꿈을 오른쪽에 곱함)
 *   S1 선형 90° · 노드 400 · span {w:200, at:0.5} → 진행도 t(x=0.25)=0 · t(0.75)=1 · t(0.5)=0.5
 *   S2 at 1(오른쪽) → t(0.5)=0 · t(1)=1 · at 0(왼쪽) → t(0)=0 · t(0.5)=1
 *   S3 방사형 중심 = 구간 가운데(0.5 → 구간 가운데 x 가 그라데이션 공간 0.5)
 *   S0 [지킴] span 없음 · 꽉 찬 span(w ≥ 노드폭) = 지금 값과 같다
 *   R1 렌더러 하네스: span 있는 글 → set_gradient 변환 = 구간 식 · R0 [지킴] span 없는 글 = 명령열 sha256 무변(바탕 cfb6659c1 에서 박음)
 *   양성대조 = gradient-paint.mjs 를 바탕으로 → S1 S2 S3 R1 빨강 · S0 R0 초록 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';
import { cssGradientToFigmaPaint } from '../../figma-renderer/gradient-paint.mjs';

const STOPS = [{ color: '#ff0000', offset: 0 }, { color: '#0000ff', offset: 1 }];
const tAt = (T, x, y = 0.5) => T[0][0] * x + T[0][1] * y + T[0][2];
const near = (a, b) => Math.abs(a - b) < 1e-6;

test('S1 선형 90° 가운데 구간 → 구간 왼끝 t0 · 오른끝 t1', () => {
  const T = cssGradientToFigmaPaint({ type: 'linear', angle: 90, stops: STOPS, span: { w: 200, at: 0.5 } }, 400, 100).gradientTransform;
  assert.deepEqual([tAt(T, 0.25), tAt(T, 0.75), tAt(T, 0.5)].map((v) => Math.round(v * 1e6) / 1e6), [0, 1, 0.5]);
});

test('S2 오른쪽 · 왼쪽 정렬 구간', () => {
  const R = cssGradientToFigmaPaint({ type: 'linear', angle: 90, stops: STOPS, span: { w: 200, at: 1 } }, 400, 100).gradientTransform;
  const L = cssGradientToFigmaPaint({ type: 'linear', angle: 90, stops: STOPS, span: { w: 200, at: 0 } }, 400, 100).gradientTransform;
  assert.ok(near(tAt(R, 0.5), 0) && near(tAt(R, 1), 1), 'right');
  assert.ok(near(tAt(L, 0), 0) && near(tAt(L, 0.5), 1), 'left');
});

test('S3 방사형 중심 = 구간 가운데', () => {
  const T = cssGradientToFigmaPaint({ type: 'radial', stops: STOPS, span: { w: 100, at: 1 } }, 400, 100).gradientTransform;
  const cx = (1 - 0.25) + 0.25 / 2;   // 구간 [0.75, 1] 가운데
  assert.ok(near(T[0][0] * cx + T[0][1] * 0.5 + T[0][2], 0.5) && near(T[1][0] * cx + T[1][1] * 0.5 + T[1][2], 0.5));
});

test('S0 [지킴] span 없음 · 꽉 찬 span = 지금 값', () => {
  const base = cssGradientToFigmaPaint({ type: 'linear', angle: 135, stops: STOPS }, 400, 100);
  assert.deepEqual(cssGradientToFigmaPaint({ type: 'linear', angle: 135, stops: STOPS, span: { w: 400, at: 0.5 } }, 400, 100), base);
  assert.deepEqual(cssGradientToFigmaPaint({ type: 'linear', angle: 135, stops: STOPS, span: { w: 999, at: 0 } }, 400, 100), base);
});

/* ── 렌더러 하네스(진짜 sangpe_to_figma.mjs + 가짜 figma_cmd · divider-keys-renderer 와 같은 꼴) ── */
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FAKE = `import { appendFileSync } from 'fs';
const a = process.argv; const cmd = a[a.indexOf('--command') + 1]; const p = a[a.indexOf('--params') + 1];
const id = 'n' + process.hrtime.bigint();
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ cmd, params: JSON.parse(p), id }) + '\\n');
console.log(JSON.stringify(cmd === 'get_document_info' ? { children: [] } : cmd === 'load_font_async' ? { success: true, id } : { id }));`;
function render(blocks) {
  const dir = mkTmpRoot('renderer-textgrad-span-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
function digest(list) {
  const ix = new Map(list.map((c, i) => [c.id, i]));
  return crypto.createHash('sha256').update(JSON.stringify(list.map((c) => {
    const p = { ...c.params }; for (const k of ['parentId', 'nodeId']) if (p[k] != null) p[k] = ix.has(p[k]) ? `#${ix.get(p[k])}` : '#out';
    return [c.cmd, p];
  }))).digest('hex');
}
const TX = (fill, align = 'center') => ({ type: 'text', variant: 'body', id: 'tx', content: '가나다라', height: 60, padding: { top: 0, right: 0, bottom: 0, left: 0 },
  style: { fontSize: 36, fontWeight: 400, color: 'rgb(255, 0, 0)', textAlign: align, lineHeight: 1.6, ...(fill ? { fill } : {}) } });

test('R1 렌더러 — span 있는 글 → set_gradient 변환 = 구간 식', () => {
  const all = render([TX({ kind: 'gradient', type: 'linear', angle: 90, stops: STOPS, span: { w: 200, at: 0.5 } })]);
  const tn = all.find((c) => c.cmd === 'create_text' && c.params.name === 'text_tx');
  const g = all.find((c) => c.cmd === 'set_gradient' && c.params.nodeId === tn.id);
  assert.ok(g, 'set_gradient 없음');
  const W = tn.params.width, uw = 200 / W, u0 = (1 - uw) * 0.5, T = g.params.gradientTransform;
  assert.ok(near(tAt(T, u0), 0) && near(tAt(T, u0 + uw), 1), `구간 [${u0}, ${u0 + uw}] 이 t 0..1 이 아니다: ${JSON.stringify(T)}`);
});

test('R0 [지킴] span 없는 그라데이션 글 · 단색 글 = 명령열 무변', () => {
  assert.equal(digest(render([TX({ kind: 'gradient', type: 'linear', angle: 90, stops: STOPS }), TX(null, 'left')])), '06788b607a2feb109902b12c5b869cddcc1a71836ae0b93d67d06ceddabb3beb'   /* 0.9.13 판에서 FIGMA-TEXT-BOX-CLIP(bbfc46089) 과 합쳐 한 번 바뀜 — 렌더러 차이 = 글 상자 create_frame 의 clipsContent:false 뿐(그 갈래 옛·새 명령 대조) · gradient-paint 무변 */);
});
