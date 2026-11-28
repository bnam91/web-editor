/* liner-std — 라이너 Curve 절 슬라이더 다섯 = 표준 블럭 슬롯 숫자(layoutSlotNumberHTML · id·키·범위 무변 · 탑 261127) · 소스만 잰다(잘림은 tests/dom/liner-std L2) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SRC = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'liner-transform.js'), 'utf8');
const panel = SRC.slice(SRC.indexOf('function enhanceLinerPropPanel'), SRC.indexOf('// ── 로드 시 모든 liner-block 복구'));

test('U1 Curve 절 슬라이더 0 · 숫자 칸 짝 없는 «-val» 글 0', () => {
  assert.ok(!/type="range"/.test(panel), '슬라이더가 남았다');
  assert.ok(!/-val"/.test(panel), '숫자 칸 대신 값 글(-val)이 남았다');
});
test('U2 다섯 칸 = layoutSlotNumberHTML(옛 id 그대로)', () => {
  for (const id of ['lnr-fontsize', 'lnr-curvature', 'lnr-letterspacing', 'lnr-startangle', 'lnr-outline-width'])
    assert.match(panel, new RegExp(`layoutSlotNumberHTML\\(\\{ id: '${id}'`), `${id} 가 슬롯 숫자가 아니다`);
});

/* U3 라벨 = 짧은 낱말(한글 3자 이하 · 56px 라벨 칸 — 글꼴이 넓은 판(srv 헤드리스)에서도 안 잘리게) · 긴 뜻은 title. 프리셋 글 ≤ 5자(select 폭) */
test('U3 라벨 짧은 낱말 · 프리셋 글 짧게', () => {
  const labels = [...panel.matchAll(/<span class="prop-label"[^>]*>([^<$]+)<\/span>|label: '([^']+)'/g)].map((m) => (m[1] || m[2]).trim());
  const long = labels.filter((t) => [...t].length > 3);
  assert.deepEqual(long, [], `긴 라벨: ${long.join(' · ')}`);
  const presets = [...SRC.slice(SRC.indexOf('const LINER_PRESETS'), SRC.indexOf('];', SRC.indexOf('const LINER_PRESETS'))).matchAll(/label: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(presets.length, 5);
  assert.deepEqual(presets.filter((t) => [...t].length > 5), [], '긴 프리셋 글');
});
