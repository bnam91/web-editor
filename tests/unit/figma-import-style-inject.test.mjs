/* figma-import-style-inject.test.mjs — 0.9.13 FIGMA-IMPORT-STYLE-INJECTION-01 (보안 · 141 독립 리뷰가 찾은 싱크).
 * js/io/import-figma-json.js convertFrameToSectionHTML 이 JSON 값을 이스케이프 없이 style="…" 에 넣어 → insertAdjacentHTML → onerror 실행이 됐다
 *   (CSP 'unsafe-inline' · electronAPI 닿음 · 저장되면 열 때마다).
 * S1 글꼴 이름 «x'><img src=x onerror=…>» → 태그 0 · 글꼴 = 허용 문자만(글자·숫자·빈칸·-_ 밖이면 빼고 기본 글꼴)
 * S2 크기·자간·줄높이·굵기 = 숫자(유한·범위) · 문자열 '36px"><img…' → 기본값 · 색 = #hex/rgb()/rgba() 만 · 정렬 = left/center/right/justify 만
 * S3 프레임 배경 · 그림 칸 높이 · 그림 src(data:image/·https: 만 · 따옴표 이스케이프) 도 같은 잣대
 * S4 [음성] 정상 값은 그대로(Inter · 12px · #ffffff · center · letter-spacing 0.5px)
 * S5 data-name(_escapeAttr)은 «속성 안»이라 < 가 남아도 태그가 안 생김 — 파싱된 DOM 으로 잰다(DOM spec FI3) · 여기선 따옴표 탈출 0 만
 * 양성대조(실측은 커밋 메시지): 글꼴 허용 문자 검사를 빼면 S1 빨강.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkTmpRoot('gd-figimp-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.mkdirSync(path.join(tmp, 'js/io'), { recursive: true });
fs.mkdirSync(path.join(tmp, 'js/util'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'js/globals.js'), 'export const canvasEl = null; export const state = {};');
for (const f of ['js/io/import-figma-json.js', 'js/util/sanitize-svg.js', 'js/util/svg-import-size.js', 'js/shape-star.js']) fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));
globalThis.window = globalThis.window || {};
const { convertFrameToSectionHTML } = await import(pathToFileURL(path.join(tmp, 'js/io/import-figma-json.js')).href);

const EVIL = "x'><img src=x onerror=window.__pwn=1>";
const tags = (h) => (h.match(/<(img|script|iframe|svg|object)\b/gi) || []).length;
const styleOf = (h, cls) => (h.match(new RegExp(`class="${cls}" style="([^"]*)"`)) || [])[1];
const frame = (style, extra = {}) => ({ name: 'F', width: 860, children: [{ type: 'TEXT', x: 0, y: 0, width: 100, height: 20, text: '가', style }], ...extra });

test('S1 악성 글꼴 이름 → 태그 0 · 글꼴 빠짐', () => {
  const h = convertFrameToSectionHTML(frame({ fontSize: 36, fontFamily: EVIL }), 0);
  assert.equal(tags(h), 0, h);
  assert.ok(!/onerror/i.test(h.replace(/>[^<]*</g, '><')), '속성·태그 자리에 onerror 0');
  assert.ok(!/font-family/.test(styleOf(h, 'tb-body') || ''), '허용 밖 글꼴 = 안 씀');
});

test('S2 숫자 아닌 크기·자간·줄높이·굵기 · 색 · 정렬 → 기본값', () => {
  const bad = '36px"><img src=x onerror=window.__pwn=1>';
  const h = convertFrameToSectionHTML(frame({ fontSize: bad, letterSpacing: bad, lineHeight: bad, fontWeight: bad, color: 'red;"><img src=x onerror=1>', textAlign: 'left"><img src=x onerror=1>' }), 0);
  assert.equal(tags(h), 0, h);
  const st = styleOf(h, 'tb-body');
  assert.ok(st, '기본 크기 36 → tb-body');
  assert.match(st, /font-size:36px;/);
  assert.match(st, /font-weight:400;/);
  assert.match(st, /color:#111111;/);
  assert.match(st, /line-height:1\.6;/);
  assert.match(st, /text-align:left;/);
  assert.ok(!/letter-spacing/.test(st));
  const h2 = convertFrameToSectionHTML(frame({ fontSize: 1e9, letterSpacing: -1e9 }), 0);
  assert.ok(!/font-size:1000000000px/.test(h2) && !/letter-spacing:-1000000000px/.test(h2), '범위 밖 → 기본/자름');
});

test('S3 배경 · 그림 높이 · 그림 src', () => {
  const h = convertFrameToSectionHTML({ name: 'F', width: 860, background: 'red;"><img src=x onerror=1>',
    children: [{ type: 'IMAGE', x: 0, y: 0, width: 10, height: '1"><img src=x onerror=1>', imageData: 'x" onerror="window.__pwn=1' },
      { type: 'IMAGE', x: 0, y: 900, width: 10, height: 10, imageData: 'javascript:alert(1)' }] }, 0);
  assert.equal(tags(h), 0, h);
  assert.match(h, /style="background:#ffffff"/);
  const ok = convertFrameToSectionHTML({ name: 'F', width: 860, children: [{ type: 'IMAGE', x: 0, y: 0, width: 10, height: 50, imageData: 'data:image/png;base64,iVBORw0KGgo=' }] }, 0);
  assert.equal(tags(ok), 1, '정상 data:image 는 그림 하나');
  assert.match(ok, /height:50px/);
});

test('S4 [음성] 정상 값 그대로', () => {
  const h = convertFrameToSectionHTML(frame({ fontSize: 12, fontWeight: 600, color: '#ffffff', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0.5, fontFamily: 'Inter' }, { background: '#fafafa' }), 0);
  const st = styleOf(h, 'tb-label');
  assert.equal(st, "font-size:12px;font-weight:600;color:#ffffff;line-height:1.2;letter-spacing:0.5px;text-align:center;font-family:'Inter',sans-serif;");
  assert.match(h, /style="background:#fafafa"/);
  const k = convertFrameToSectionHTML(frame({ fontSize: 40, fontFamily: 'Noto Sans KR', color: 'rgba(0, 0, 0, 0.5)' }), 0);
  assert.match(styleOf(k, 'tb-body'), /color:rgba\(0, 0, 0, 0\.5\);.*font-family:'Noto Sans KR',sans-serif;/);
});

test('S5 data-name 따옴표 탈출 0', () => {
  const h = convertFrameToSectionHTML({ name: 'a" onmouseover="x', width: 860, children: [] }, 0);
  assert.ok(!/data-name="a" onmouseover/.test(h));
});
