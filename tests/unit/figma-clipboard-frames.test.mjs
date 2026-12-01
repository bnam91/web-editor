/* figma-clipboard-frames.test.mjs — 141 ③ Figma 클립보드 노드 → importFigmaFrames 꼴(frames/children) (js/io/figma-clipboard.js figmaClipToFrames).
 * 픽스처 = figma-paste/clip-*.html(figma-clipboard-decode.test.mjs 와 같은 실측 다섯).
 * C1 낱 글(clip-1) → 프레임 하나 · TEXT 자식(글·크기 12·색 #ffffff·글꼴 Inter 400) · 자리 0,0 · 프레임 폭 = 글 폭.
 * C2 프레임(clip-4) → 프레임 하나(이름·폭 350·배경 #ffffff) · RECTANGLE 자식 = 프레임 기준 자리 60,60 · 140×120.
 * C3 그림(clip-3) → IMAGE 자식(바이트 없음) · missingImages 1.
 * C4 오토레이아웃(clip-5) → 프레임 안 TEXT 자리 = 10,10(패딩) · 배경 없음(fills 0 → 흰).
 * C5 맨 위가 프레임 아닌 낱 레이어 여럿 → 한 프레임으로 묶음(묶음 상자 기준 자리) · 프레임은 저마다 하나(대성 261126).
 * C6 [음성] 쪼개진 메시지(노드 0 · 선택 0) → frames 0.
 * 양성대조(실측은 커밋 메시지): 낱 레이어 묶기를 «하나씩 프레임»으로 바꾸면 C5 빨강.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FX = path.join(ROOT, 'tests/unit/fixtures/figma-paste');
const MOD = path.join(ROOT, 'js/io/figma-clipboard.js');
const tmp = mkTmpRoot('gd-figframes-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(tmp, 'figma-clipboard.js'), fs.readFileSync(MOD, 'utf8').replace(/'\.\.\/\.\.\/node_modules\/([^']+)'/g, (_, r) => `'${pathToFileURL(path.join(ROOT, 'node_modules', r)).href}'`));
const M = await import(pathToFileURL(path.join(tmp, 'figma-clipboard.js')).href);
const conv = (c) => M.figmaClipToFrames(M.decodeFigmaClipboard(fs.readFileSync(path.join(FX, c + '.html'), 'utf8')).message);

test('C1 낱 글 → 프레임 하나 · TEXT 자식', () => {
  const r = conv('clip-1-text');
  assert.equal(r.frames.length, 1);
  const f = r.frames[0];
  assert.equal(f.width, 91);
  assert.equal(f.children.length, 1);
  const t = f.children[0];
  assert.deepEqual({ type: t.type, x: t.x, y: t.y, width: t.width, height: t.height, text: t.text },
    { type: 'TEXT', x: 0, y: 0, width: 91, height: 15, text: '붙여넣기 글 Hello' });
  assert.equal(t.style.fontSize, 12);
  assert.equal(t.style.fontWeight, 400);
  assert.equal(t.style.color, '#ffffff');
  assert.equal(t.style.fontFamily, 'Inter');
  assert.equal(r.missingImages, 0);
});

test('C2 프레임 → 이름·폭·배경 · 사각 자식 = 프레임 기준 자리', () => {
  const r = conv('clip-4-frame');
  assert.equal(r.frames.length, 1);
  const f = r.frames[0];
  assert.deepEqual({ name: f.name, width: f.width, background: f.background }, { name: 'Frame 1', width: 350, background: '#ffffff' });
  assert.deepEqual(f.children.map((c) => [c.type, c.x, c.y, c.width, c.height]), [['RECTANGLE', 60, 60, 140, 120]]);
});

test('C3 그림 → IMAGE 자식(바이트 없음) · missingImages 1', () => {
  const r = conv('clip-3-image');
  assert.equal(r.missingImages, 1);
  const c = r.frames[0].children[0];
  assert.equal(c.type, 'IMAGE');
  assert.ok(!c.imageData, '그림 바이트 없음 → 빈 그림 칸');
  assert.equal(c.height, 800);
});

test('C4 오토레이아웃 → 글 자리 = 패딩 10,10 · 칠 없음 → 흰', () => {
  const r = conv('clip-5-autolayout');
  const f = r.frames[0];
  assert.equal(f.name, 'Frame 2');
  assert.equal(f.background, '#ffffff');
  const t = f.children.find((c) => c.type === 'TEXT');
  assert.deepEqual([t.x, t.y, t.text], [10, 10, '오토레이아웃 Item']);
});

test('C5 낱 레이어 여럿 → 한 프레임(묶음 상자 기준) · 프레임은 저마다', () => {
  const a = M.decodeFigmaClipboard(fs.readFileSync(path.join(FX, 'clip-1-text.html'), 'utf8')).message;
  const fr = M.decodeFigmaClipboard(fs.readFileSync(path.join(FX, 'clip-4-frame.html'), 'utf8')).message;
  const page = a.nodeChanges.find((n) => n.type === 'CANVAS');
  const t1 = a.nodeChanges.find((n) => n.type === 'TEXT');
  const t2 = { ...t1, guid: { sessionID: 9, localID: 1 }, transform: { ...t1.transform, m02: t1.transform.m02 + 20, m12: t1.transform.m12 + 100 }, textData: { characters: '둘째' } };
  const frame = fr.nodeChanges.filter((n) => n.type === 'FRAME' || n.type === 'ROUNDED_RECTANGLE');
  const msg = { nodeChanges: [...a.nodeChanges.filter((n) => n.type === 'DOCUMENT'), page, t1, t2, ...frame],
    clipboardSelectionRegions: [{ parent: page.guid, nodes: [t1.guid, t2.guid, frame[0].guid] }] };
  const r = M.figmaClipToFrames(msg);
  assert.equal(r.frames.length, 2, '낱 레이어 묶음 하나 + 프레임 하나');
  const loose = r.frames.find((f) => f.children.length === 2);
  assert.ok(loose, '낱 글 둘이 한 프레임');
  assert.deepEqual(loose.children.map((c) => [c.text, c.x, c.y]), [['붙여넣기 글 Hello', 0, 0], ['둘째', 20, 100]]);
  assert.equal(loose.width, 111);
  assert.ok(r.frames.some((f) => f.name === 'Frame 1'));
});

test('C6 [음성] 노드·선택 0 → frames 0', () => {
  assert.deepEqual(M.figmaClipToFrames({ nodeChanges: [] }).frames, []);
  assert.deepEqual(M.figmaClipToFrames({}).frames, []);
});

/* C7 141 ◑(지디 261130) — 사각형(칠 SOLID)은 칠 색·모서리를 싣는다(가져오기가 고디터 사각형으로 짓게) · 기대 = clip 의 그 노드 fillPaints·cornerRadius(손 hex 아님) */
test('C7 사각형 자식 = fill(fillPaints SOLID 의 #rrggbb) · radius(cornerRadius · 없으면 0)', () => {
  for (const c of ['clip-2-rect', 'clip-4-frame']) {
    const m = M.decodeFigmaClipboard(fs.readFileSync(path.join(FX, c + '.html'), 'utf8')).message;
    const n = m.nodeChanges.find((x) => /RECTANGLE$/.test(x.type));
    const p = n.fillPaints.find((f) => f.type === 'SOLID' && f.visible !== false);
    const hx = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
    const kid = M.figmaClipToFrames(m).frames[0].children[0];
    assert.deepEqual({ type: kid.type, fill: kid.fill, radius: kid.radius },
      { type: 'RECTANGLE', fill: '#' + hx(p.color.r) + hx(p.color.g) + hx(p.color.b), radius: n.cornerRadius || 0 }, c);
  }
});
