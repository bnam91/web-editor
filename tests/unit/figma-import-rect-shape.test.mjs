/* figma-import-rect-shape.test.mjs — 141 ◑(지디 261130) 가져오기 쪽 지킴: js/io/import-figma-json.js convertFrameToSectionHTML.
 *   ★import-figma-json 은 146 파일 가져오기·JSON 가져오기와 공용 — 옛 길 바이트 무변이 조건(지시서 ⚠️).
 * I1 [지킴] fill 키 없는 RECTANGLE(옛 JSON·플러그인 꼴) → 옛 빈 그림 칸(asset-block) 그대로 · shape 0
 * I2 fill 실린 RECTANGLE · 앱 공장(window.makeShapeBlock/makeFrameBlock) 없음(node) → 옛 칸으로 물러남(던지지 않음)
 * I3 [보안] fill 이 #hex 아니면(«red;}<img…») → 옛 칸 · 태그 0
 * 실제 사각형 짓기(공장 있음)는 DOM spec figma-paste-rect PR1·PR2 가 잰다.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkTmpRoot('gd-figrect-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.mkdirSync(path.join(tmp, 'js/io'), { recursive: true });
fs.mkdirSync(path.join(tmp, 'js/util'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'js/globals.js'), 'export const canvasEl = null; export const state = {};');
for (const f of ['js/io/import-figma-json.js', 'js/util/sanitize-svg.js', 'js/util/svg-import-size.js', 'js/shape-star.js']) fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));
globalThis.window = globalThis.window || {};
const { convertFrameToSectionHTML } = await import(pathToFileURL(path.join(tmp, 'js/io/import-figma-json.js')).href);

const rect = (extra) => ({ name: 'F', width: 860, children: [{ type: 'RECTANGLE', name: 'R', x: 0, y: 0, width: 250, height: 170, ...extra }] });
const strip = (h) => h.replace(/\b(sec|row|col|ab|shp|ss)_[a-z0-9]+/g, 'ID');

test('I1 [지킴] fill 없는 RECTANGLE = 옛 빈 그림 칸 그대로', () => {
  const h = convertFrameToSectionHTML(rect({}), 0);
  assert.match(h, /class="asset-block" id="ab_[a-z0-9]+" data-align="center" data-overlay="false" style="height:170px"><div class="asset-overlay"><\/div><\/div>/);
  assert.doesNotMatch(h, /shape-block/);
});
test('I2 fill 실림 · 공장 없음(node) → 옛 칸(던짐 0)', () => {
  assert.equal(strip(convertFrameToSectionHTML(rect({ fill: '#d9d9d9', radius: 8 }), 0)), strip(convertFrameToSectionHTML(rect({}), 0)));
});
test('I3 [보안] fill 이 #hex 아님 → 옛 칸 · 태그 0', () => {
  window.makeShapeBlock = () => { throw new Error('부르면 안 됨'); }; window.makeFrameBlock = window.makeShapeBlock;
  try {
    const h = convertFrameToSectionHTML(rect({ fill: 'red;}"><img src=x onerror=1>' }), 0);
    assert.doesNotMatch(h, /<img|shape-block/);
    assert.match(h, /asset-block/);
  } finally { delete window.makeShapeBlock; delete window.makeFrameBlock; }
});
