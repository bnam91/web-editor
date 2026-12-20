/* cmp-rclick-label.test.mjs — 0.9.14 비교 M⑵(QA 261125 · 지디): 비교 칸 우클릭 문구 = 표 우클릭·Cell 패널과 같은 말.
 * 옛 «이미지 칸으로 / 텍스트 칸으로» → «칸 그림 넣기 / 칸 그림 빼기»(표 #bcm-cell-img «칸 그림 넣기» · 패널 «그림 넣기…/그림 빼기»). 동작·id 무변.
 * ★기대 바뀜(#416 · 지디 낱말 · 탑 판 «패널과 같은 말») — 우클릭 «칸 그림 넣기/빼기» → «Add image / Make text cell» · 패널 «그림 넣기…/그림 빼기» → «Add image…/Make text cell»(지디 (가) 261220). */
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const html = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'index.html'), 'utf8');
const label = (id) => { const m = html.match(new RegExp(`<div class="bcm-item" id="${id}"[^>]*>([\\s\\S]*?)</div>`)); return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : null; };
test('L1 비교 우클릭 = «Add image» · «Make text cell» · 옛 문구 0', () => {
  assert.strictEqual(label('bcm-cmp-img'), 'Add image');
  assert.strictEqual(label('bcm-cmp-text'), 'Make text cell');
  assert.doesNotMatch(html, /이미지 칸으로|텍스트 칸으로/);
});
// L2 = 같은 갈래 안 짝(Cell 패널 말) — 표 #bcm-cell-img(T1) 와의 같음은 통합 사본에서만 잴 수 있다
test('L2 Cell 패널과 같은 말(«Add image» · «Make text cell»)', () => {
  const pc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'props', 'prop-comparison.js'), 'utf8');
  assert.match(pc, /'Add image…'/); assert.match(pc, /'Make text cell'/);
  assert.ok(label('bcm-cmp-img').endsWith('Add image') && label('bcm-cmp-text').endsWith('Make text cell'));
});
