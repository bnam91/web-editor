/* vector-479-multicolor-fill.test.mjs — 479 VECTOR-MULTICOLOR-FILL-ROWS-SAME-FORM-01(0.9.14 F4-b · 8910 fill_v1.14 fill-479-rows)
 * 두 색 이상 SVG Fill = 색마다 첫 줄과 같은 칠 줄(.ui-fill-layer) · «색 N» 글 0 · 칸 id vb-gK-* 무변 · 단추 id 는 첫 줄만 · 둘째 줄부터 단추 막힘.
 * 자 = 진짜 fillSectionHTML(_fill-section.js) + prop-vector.js 의 _vbLayerHTML·_vbMultiFill 원문을 vm 에서(색 칸 = id·aria 꼴만 흉내).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const strip = (s) => s.replace(/^import .*$/gm, '').replace(/^export /gm, '');

function load() {
  const pv = read('js/props/prop-vector.js');
  const why = /const _VB_RM_WHY = [^\n]+/.exec(pv)[0];
  const fn = /const _vbLayerHTML[\s\S]*?\n}\n/.exec(pv);
  assert.ok(fn, '[전제] prop-vector.js 에 _vbLayerHTML·_vbMultiFill 이 있다');
  const ctx = { document: undefined }; vm.createContext(ctx);
  /* S1(0.9.15): − 아이콘 = _helpers.js MINUS_ICON_SVG(공용 한 곳 · import 는 벗겨지므로 그 상수만 곁들임) */
  vm.runInContext(`${(/^export const MINUS_ICON_SVG = [^\n]*$/m.exec(read('js/props/_helpers.js')) || [''])[0].replace(/^export /, '')}\n;${strip(read('js/props/_fill-section.js'))}
    const _hex = (c) => c; const parseAlphaFromColor = () => 100;
    const colorFieldHTML = ({ idPrefix, hex }) => '<div class="prop-color-field"><input type="text" class="prop-color-hex" id="' + idPrefix + '-hex" value="' + hex + '" maxlength="7" aria-label="Color"><input id="' + idPrefix + '-alpha"></div>';
    ${why}\n${strip(fn[0])}\n;globalThis.__f = _vbMultiFill;`, ctx);
  return ctx.__f;
}

test('479 두 색 이상 SVG = 색마다 같은 칠 줄 · «색 N» 글 0 · 칸 id 무변 · 단추 id 첫 줄만', () => {
  const html = load()([{ color: '#ff0000' }, { color: '#00ff00' }, { color: '#0000ff' }]);
  assert.equal((html.match(/class="ui-fill"/g) || []).length, 1, '.ui-fill 하나(겹 줄 목록 한 개)');
  assert.deepEqual([...html.matchAll(/data-fill-index="(\d+)"/g)].map((m) => m[1]), ['0', '1', '2'], '색마다 칠 줄');
  for (const k of [0, 1, 2]) {
    assert.match(html, new RegExp(`id="vb-g${k}-hex"[^>]*aria-label="색 ${k + 1}"`), `색 ${k + 1} = hex aria-label`);
    assert.match(html, new RegExp(`id="vb-g${k}-alpha"`));
  }
  assert.doesNotMatch(html, /<span class="prop-label">색 \d/, '옛 «색 N» 글 줄 0');
  assert.equal((html.match(/id="vb-fill-eye"/g) || []).length, 1, '눈 id 첫 줄만');
  assert.equal((html.match(/id="vb-fill-remove"/g) || []).length, 1, '− id 첫 줄만');
  assert.equal((html.match(/class="prop-icon-btn ui-fill-btn"/g) || []).length, 6, '줄마다 눈 · −');
  assert.equal((html.match(/aria-disabled="true"/g) || []).length, 6, '단추 = 첫 줄 꼴(막힘)');
  assert.ok(html.trim().endsWith('</div>') && html.indexOf('data-fill-index="2"') < html.lastIndexOf('</div>'), '셋째 줄도 .ui-fill 안');
});
