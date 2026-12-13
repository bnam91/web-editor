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
test('U2 넷 칸 = layoutSlotNumberHTML(옛 id 그대로) · 외곽선 굵기 = Curve 밖(Stroke 절)', () => {
  /* ★기대 바뀜(현빈 13540 ② «라이너 Stroke 는 Design Stroke 절로» · c8b): 'lnr-outline-width' 를 이 목록에서 뺀 까닭 = 그 칸이 Curve(Component) 절을 떠나 Stroke 절로 감 — 아래 두 줄이 대신 잰다 */
  for (const id of ['lnr-fontsize', 'lnr-curvature', 'lnr-letterspacing', 'lnr-startangle'])
    assert.match(panel, new RegExp(`layoutSlotNumberHTML\\(\\{ id: '${id}'`), `${id} 가 슬롯 숫자가 아니다`);
  const curve = panel.slice(panel.indexOf('const html = `'), panel.indexOf("placeTextPanelSection?.(propPanel, 'special'"));
  assert.ok(curve.length > 0, 'Curve 절 마크업 자리를 못 찾음');
  assert.doesNotMatch(curve, /lnr-outline-(width|color)|special:Curve" title="곡선 글자 외곽선/, '외곽선 칸이 아직 Curve(Component) 절에 있다(13540 ②)');
  const tpl = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'props', 'prop-text-template.js'), 'utf8');
  assert.match(panel + tpl, /lnr-outline-width/, '외곽선 굵기 칸 id(lnr-outline-width) 가 사라졌다 — 옛 id 지킴');
});

/* U3 라벨 = 짧은 낱말(한글 3자 이하 · 56px 라벨 칸 — 글꼴이 넓은 판(srv 헤드리스)에서도 안 잘리게) · 긴 뜻은 title. 프리셋 글 ≤ 5자(select 폭) */
test('U3 라벨 짧은 낱말 · 프리셋 글 짧게', () => {
  /* ★기대 바뀜(rpqa g1 #20 · 261128): 라벨 영어(같은 패널 다른 절 = 영어 · 한글 = title) ⇒ «한글 3자» 자를 «폭 단위»로 — 한글 2 · 그 밖 1 · ≤ 7(«Spacing»·«Outline» 7 = 한글 3자 6 과 같은 칸 · 잘림 실측 = DOM liner-std L2)
     colorFieldHTML 의 label = 색 칸 aria 이름(보이는 라벨 아님) ⇒ 뺀다 */
  const labels = [...panel.replace(/colorFieldHTML\([^)]*\)/g, '').matchAll(/<span class="prop-label"[^>]*>([^<$]+)<\/span>|label: '([^']+)'/g)].map((m) => (m[1] || m[2]).trim());
  const w = (t) => [...t].reduce((n, ch) => n + (/[가-힣]/.test(ch) ? 2 : 1), 0);
  const long = labels.filter((t) => w(t) > 7);
  assert.deepEqual(long, [], `긴 라벨: ${long.join(' · ')}`);
  const presets = [...SRC.slice(SRC.indexOf('const LINER_PRESETS'), SRC.indexOf('];', SRC.indexOf('const LINER_PRESETS'))).matchAll(/label: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(presets.length, 5);
  /* ★기대 바뀜(지디 판 261214 · 13 앱 반영) — «프리셋 글 ≤ 5자» → 낱말 = LABEL-DISAMBIG E5~E8 + ctgt 13 «Circle» 그대로 · select 잘림 0 = tests/dom/liner-std L2(scrollWidth 류 실측)가 잼 */
  assert.deepEqual(presets, ['Rounded', 'Arc up', 'Arc down', 'Wave', 'Circle'], '프리셋 글 = E5~E8 + Circle');
});
