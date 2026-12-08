/* U-OVFLOAT — 오버레이(플로팅)가 «한 곳»에서 나오는가 + 세 패널이 실제로 그걸 부르는가.
 *   실행: node --test "tests/unit/*.test.mjs" "tests/unit/*.test.js"
 *   ⛔`node --test tests/unit`(디렉터리)로 부르지 마라 — Node 24 에서 한 개도 안 돌고 죽는다.
 *
 * ★왜 이 파일이 있나 (2026-09-20, 0920b-overlay-extend / T-052)
 *   현빈: 「쉐이프 블럭과 에셋블럭도 오버레이 버튼과 기능이 있어야할 것」.
 *   진입/이탈/드래그 코드는 2026-09-15~16 사이 «후속 P0 수정만 11커밋»을 받은 자리다.
 *   도형·에셋용으로 베끼면 그 11개 버그를 두 번 더 만든다 ⇒ js/overlay-float.js 한 곳으로
 *   모으고 세 패널이 그걸 «부르게» 했다. 이 파일이 지키는 것은 둘이다:
 *     ⑴ 알맹이가 두 벌이 되지 않았다            (T1·T2)
 *     ⑵ 오버레이 판정이 «텍스트 전용»으로 남지 않았다 (T3·T4·T5)
 *   ⛔⑵ 가 없으면 복사/붙여넣기·Figma 내보내기·일반 드래그 가드가 텍스트에서만 초록이고
 *     도형·에셋은 «조용히» 옛 버그(절대배치 소실 · export 드롭 · 섹션 침범)를 그대로 겪는다.
 *
 * ⚠️이 파일은 «소스 문자열»을 단언한다. 정상적인 리팩터링에도 빨강이 날 수 있다 — 그때는
 *   지우지 말고 「오버레이가 여전히 한 곳에서 오는가 / 타입 비의존인가」를 확인한 뒤 패턴을 고쳐라.
 *
 * ⛔주석 걷어내기는 공용 부품(./_strip-comments.js)만 쓴다(S-6 가 자기 벌을 막는다).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const _req = createRequire(import.meta.url);
const { stripComments } = _req('./_strip-comments.js');
const { readSrc } = _req('./_srcread.js');
const { sliceBlock } = _req('./_slice-block.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const S = (rel) => stripComments(readSrc(ROOT, rel));

const SRC = {
  float:    S('js/overlay-float.js'),
  textWire: S('js/props/prop-text-wireup-overlay.js'),
  textTpl:  S('js/props/prop-text-template.js'),
  shape:    S('js/props/prop-shape.js'),
  asset:    S('js/props/prop-asset.js'),
  helpers:  S('js/props/_helpers.js'),
  drag:     S('js/block-drag.js'),
  editor:   S('js/editor.js'),
  figma:    S('js/io/export-figma-json.js'),
  geom:     S('js/frame-geometry.js'),
  handles:  S('js/overlay-handles.js'),
};

/* ══ T0 — 입력이 살아 있다. 본 단언 «앞»에 세운다. ═══════════════════════ */
test('T0 ★소스를 실제로 읽었다(빈 문자열끼리 비교하며 초록이 되는 것을 막는다)', () => {
  for (const [k, v] of Object.entries(SRC)) {
    assert.ok(v.length > 200, `${k} 소스가 ${v.length}자다 — 경로가 바뀌었거나 파일이 비었다`);
  }
});

/* ══ T1 — 알맹이가 «한 곳»에 있다 ═════════════════════════════════════════ */
test('T1 ★진입/이탈/드래그의 알맹이가 js/overlay-float.js 에만 있다', () => {
  // 알맹이의 지문 — 섹션 직속으로 올리는 appendChild + 탄성 상수
  /* ★기대 바뀜(t13D-06 · 지디 승인 계획 ①) — 진입이 «자리 주인»(섹션 또는 프레임 · floatHostOf)에 붙인다: host.appendChild. 알맹이는 여전히 이 파일 한 곳(아래 사본 금지 단언 그대로) */
  assert.match(SRC.float, /(?:sec|host)\.appendChild\(posEl\)/, 'overlay-float.js 에 진입 구현이 없다');
  assert.match(SRC.float, /OVERLAY_RESIST_ZONE_SCREEN_PX/, 'overlay-float.js 에 탄성 상수가 없다');
  for (const k of ['textWire', 'shape', 'asset']) {
    assert.doesNotMatch(SRC[k], /OVERLAY_RESIST_ZONE_SCREEN_PX\s*=/,
      `${k} 에 탄성 상수 «사본»이 생겼다 — 알맹이는 js/overlay-float.js 한 곳이다`);
    assert.doesNotMatch(SRC[k], /dataset\.overlayReturnParent\s*=/,
      `${k} 에 진입/이탈 «사본»이 생겼다 — wireFloatToggle 을 불러라`);
  }
});

test('T1-b ★회전각 읽기가 한 곳이다(frame-geometry.js) — 규약 셋이 갈라지지 않는다', () => {
  assert.match(SRC.geom, /export function blockRotationDeg/, 'blockRotationDeg 가 frame-geometry.js 에 없다');
  assert.match(SRC.geom, /shapeRotation/, 'blockRotationDeg 가 도형 규약(shapeRotation)을 안 본다');
  // overlay-handles.js 는 «자기 벌»을 갖지 않고 그 함수를 import 해서 쓴다
  assert.match(SRC.handles, /import \{[^}]*blockRotationDeg[^}]*\} from '\.\/frame-geometry\.js'/,
    'overlay-handles.js 가 blockRotationDeg 를 import 하지 않는다 — 사본이 남았다');
  assert.doesNotMatch(SRC.handles, /function _blockRotationDeg\s*\(/,
    'overlay-handles.js 에 옛 사본 함수가 남아 있다');
  assert.match(SRC.float, /blockRotationDeg/, 'overlay-float.js 가 회전각 SSOT 를 안 쓴다');
});

/* ══ T2 — 세 패널이 «그 함수를» 실제로 부른다 ════════════════════════════ */
test('T2 ★텍스트·도형·에셋 세 패널이 전부 같은 토글 버튼·같은 배선을 쓴다', () => {
  assert.match(SRC.helpers, /export function overlayToggleBtnHTML/, '버튼 SSOT 함수가 없다');
  // 버튼 «그림»
  for (const k of ['textTpl', 'shape', 'asset']) {
    assert.match(SRC[k], /overlayToggleBtnHTML\(\s*\{|positionHeadToolsHTML\(\s*\{[^}]*ialId:/, `${k} 이 overlayToggleBtnHTML 을 안 부른다`); /* 2026-11-24 기대 바뀜 — 표준 Position P3b: 부품 positionHeadToolsHTML({ ialId }) · positionSectionHTML({ prefix }) 도 같은 SSOT(안에서 overlayToggleBtnHTML·floatPositionRowHTML) */
    assert.doesNotMatch(SRC[k], /class="prop-chain-btn prop-chain-btn--overlay/,
      `${k} 에 버튼 «리터럴 사본»이 남아 있다 — overlayToggleBtnHTML 로 부르라`);
  }
  // 클릭 «배선»
  for (const k of ['textWire', 'shape', 'asset']) {
    assert.match(SRC[k], /wireFloatToggle\(\s*\{/, `${k} 이 wireFloatToggle 을 안 부른다`);
  }
});

test('T2-b ★버튼 id 셋이 서로 다르고, 에셋은 Text Overlay 의 id 를 «재사용하지 않는다»', () => {
  const idOf = (src) => [...src.matchAll(/overlayToggleBtnHTML\(\s*\{\s*id:\s*'([^']+)'|positionHeadToolsHTML\(\s*\{[^}]*ialId:\s*'([^']+)'/g)].map(m => m[1] || m[2]); /* 2026-11-24 기대 바뀜 — 표준 Position P3b: 부품 positionHeadToolsHTML({ ialId }) · positionSectionHTML({ prefix }) 도 같은 SSOT(안에서 overlayToggleBtnHTML·floatPositionRowHTML) */
  const ids = [...idOf(SRC.textTpl), ...idOf(SRC.shape), ...idOf(SRC.asset)];
  assert.equal(ids.length, 3, `토글 호출이 3개가 아니다: ${JSON.stringify(ids)}`);
  assert.equal(new Set(ids).size, 3, `버튼 id 가 겹친다: ${JSON.stringify(ids)}`);
  /* ⛔asset-overlay-toggle 은 「이미지 위 어두운 막+텍스트」(Text Overlay)가 이미 쓰는 id 다.
     같은 id 를 쓰면 getElementById 가 먼저 것을 잡아 두 기능이 서로를 눌러 버린다. */
  assert.ok(!ids.includes('asset-overlay-toggle'),
    '플로팅 토글이 Text Overlay 의 id(asset-overlay-toggle)를 가로챘다');
  /* 1120b A4(현빈 261120 「텍스트 막 토글 CSS·기능 없앨 것」) — 옛 Text Overlay 체크박스는 걷혔다(그 id 를 다른 것이 다시 쓰지도 않는다) */
  /* ★기대 바뀜(C7 ④ · 현빈 13121·13123 · 8910 fill_v1.17) — 0.9.11 «어두운 막»(data-overlay · .asset-overlay)이 Fill 머리 엔드슬롯 켬/끔 단추로 돌아옴(id asset-overlay-toggle) · 슬라이더 0
     옛 Text Overlay(막+글 · 1120b A4 걷음)의 체크박스·세기 슬라이더는 그대로 0 · 플로팅 토글과 id 안 겹침(위 단언) */
  assert.match(SRC.asset, /<button type="button" class="prop-chain-btn[^"]*" id="asset-overlay-toggle" data-part="end-slot" aria-pressed=/, '어두운 막 = Fill 머리 엔드슬롯 단추가 아니다');
  assert.doesNotMatch(SRC.asset, /<input[^>]*id="asset-overlay-toggle"|id="asset-overlay-(?:opacity|slider|range)/, 'Text Overlay 체크박스·세기 슬라이더가 되살아났다(1120b A4 에서 걷음)');
  assert.match(SRC.asset, /asset-float-toggle/, '에셋 플로팅 토글 id 가 없다');
});

/* ══ T3~T5 — 판정이 «텍스트 전용»으로 남지 않았다 ═════════════════════════ */
test('T3 ★복사/붙여넣기의 오버레이 판정에 textFrame 하드코딩이 0건이다', () => {
  const copy = SRC.editor.match(/const _overlayWrapper =[^\n]*\n[^\n]*/);
  assert.ok(copy, '복사 쪽 오버레이 판정을 못 찾았다 — 패턴을 고쳐라');
  assert.doesNotMatch(copy[0], /textFrame/, `복사 판정이 아직 텍스트 전용이다: ${copy[0]}`);
  assert.match(copy[0], /data-overlay-block/, '복사 판정이 data-overlay-block 을 안 본다');

  const paste = SRC.editor.match(/\} else if \([^)]*overlayBlock === 'true'\) \{/);
  assert.ok(paste, '붙여넣기 쪽 오버레이 분기를 못 찾았다');
  assert.doesNotMatch(paste[0], /textFrame/, `붙여넣기 분기가 아직 텍스트 전용이다: ${paste[0]}`);
});

test('T4 ★Figma 내보내기의 오버레이 분기가 도형 래퍼(frame-block)도 집는다', () => {
  /* ⛔_TRAVERSE_SKIP 이 frame-block 을 통째로 제외하므로, 도형 오버레이는 이 분기에 안 걸리면
     «화면엔 멀쩡한데 내보내기에서만 사라진다» — 가장 늦게 발견되는 부류다. */
  const idx = SRC.figma.indexOf("dataset?.overlayBlock === 'true'");
  assert.ok(idx > 0, '내보내기에 타입 비의존 오버레이 판정이 없다');
  const seg = SRC.figma.slice(idx, idx + 700);
  assert.match(seg, /shape-block/, '오버레이 분기가 도형(.shape-block)을 안 집는다');
  assert.match(seg, /offsetX/, '오버레이 좌표 규약(offsetX/offsetY)을 안 읽는다');
  // 일반 플로팅 순회는 오버레이를 «제외»해야 한다(에셋이 두 번 실리는 것 방지)
  assert.match(SRC.figma, /overlayBlock !== 'true' && _isContentBlock\(c\)/,
    '일반 플로팅 순회가 오버레이를 제외하지 않는다 — 에셋 오버레이가 중복으로 실린다');
});

test('T5 ★일반 드래그 가드도, 전용 드래그 배선도 «둘 다» 타입 비의존이다', () => {
  assert.match(SRC.drag, /_floatPosElOf\(block\)\?\.dataset\.overlayBlock === 'true'\) return;/,
    'block-drag.js 의 일반 드래그에 타입 비의존 오버레이 가드가 없다 — 섹션 침범 P0 가 도형·에셋에서 재발한다');
  /* ★2026-09-21 갱신(마지막 라운드 최종반영 QA medium) — 옛 단언은 `if (isShape || isAsset) {`
     라는 «클래스 갈래»를 문자 그대로 박아 뒀다. 그 꼴이 바로 결함이었다: .icon-text-block 은
     .text-block 이 아니고 text-frame 래퍼도 없어 두 갈래(도형·에셋 / 텍스트) 어디에도 안 걸려,
     저장→다시 연 오버레이가 0px 도 안 움직이고 선택까지 풀렸다(실앱 9515 실측).
     가드는 타입 비의존인데 «받아줄 드래그»만 세 타입이면 그 사이로 새는 타입이 또 생긴다
     ⇒ 이 파일의 머리말이 말한 대로 «지우지 말고 패턴을 고친다» — 뜻(⑵ 오버레이 판정이
       텍스트 전용으로 남지 않았다)은 그대로 두고, 더 센 뜻(«어느 타입 전용»도 아니다)으로 올린다.
     클래스 갈래로 되돌아가는 것 자체는 tests/unit/overlay-icon-text-handles.test.mjs 문⑥ 이 막는다. */
  assert.match(SRC.drag, /_bindFloatMoveDrag\(_posForFloat\)/, '전용 드래그 바인딩 호출이 없다');
  assert.match(SRC.drag, /const _posForFloat = _floatPosElOf\(block\);/,
    '전용 드래그의 자리를 posElOf 로 안 구한다 — 타입 해석이 두 벌이 된다(SSOT 는 js/overlay-float.js)');
  assert.doesNotMatch(SRC.drag, /if \(isShape \|\| isAsset\) \{[\s\S]{0,200}?_bindFloatMoveDrag/,
    '전용 이동 드래그가 다시 «클래스 갈래» 안으로 들어갔다 — 그 목록에 없는 타입(.icon-text-block 등)이 또 샌다');
});

test('T5-c ★«프레임» 드래그에도 같은 가드가 있다 — 재로드한 떠 있는 도형에 핸들러가 둘 붙는다', () => {
  /* 도형 오버레이의 posEl 은 .frame-block «그 자체»고, 저장본에는 position:absolute 가 담긴다
     ⇒ 재로드하면 bindFrameDropZone 의 절대배치 갈래가 열려 같은 요소에 드래그가 둘 붙는다.
     그쪽은 부모로 «하드» 클램프하므로 현빈 2026-09-20 결정(섹션 밖까지)이 도형에서만 깨진다.
     행동 검사 = tests/dom/overlay-float-frame-drag-conflict.dom.spec.js (음성대조 포함). */
  /* 재는 자리는 bindFrameDropZone «안»의 «절대배치 갈래» 하나다 — 같은 함수의 click 핸들러에도
     stopPropagation 이 있어서 함수 전체를 재면 순서 단언이 엉뚱한 자리를 본다. */
  const abs = sliceBlock(SRC.drag, "if (ss.style.position === 'absolute') {");
  assert.match(abs, /if \(ss\.dataset\.overlayBlock === 'true'\) return;/,
    '프레임 드래그에 오버레이 가드가 없다 — 재로드 뒤 떠 있는 도형이 섹션 경계로 끌려온다');
  /* ⛔stopPropagation «전»이어야 한다 — 같은 요소에 걸린 전용 리스너는 그걸로 못 막는다. */
  assert.ok(abs.indexOf("if (ss.dataset.overlayBlock === 'true') return;") < abs.indexOf('e.stopPropagation();'),
    '가드가 stopPropagation 뒤에 있다 — 그 자리면 전용 드래그와 «둘 다» 돈다');
});

test('T5-b ★띄우는 동안 음수 마진을 걷어내고 이탈 때 되돌린다(풀블리드 좌표 점프)', () => {
  assert.match(SRC.float, /function _freezeMargins/, '음수 마진 처리가 없다 — 풀블리드 에셋이 좌로 뛴다');
  assert.match(SRC.float, /function _unfreezeMargins/, '되돌리기가 없다 — 이탈하면 풀블리드가 안 돌아온다');
  /* ⛔순서가 규약이다: 좌표를 «재고 난 뒤» 걷어내야 한다(먼저 걷어내면 어긋난 자리를 굳힌다). */
  assert.ok(SRC.float.indexOf('const elRect  = posEl.getBoundingClientRect();') < SRC.float.indexOf('_freezeMargins(posEl);'),
    '마진을 좌표 측정 «전»에 걷어낸다 — 그 순서면 마진만큼 어긋난 자리가 정답으로 굳는다');
});

test('T6 ★CSS z-index 규칙이 타입 비의존이다(도형 래퍼·에셋도 클릭이 닿는다)', () => {
  const css = readSrc(ROOT, 'css/editor-blocks.css');
  assert.match(css, /\.section-block > \[data-overlay-block="true"\] \{[\s\S]{0,1400}?z-index: var\(--ovz, 80\) !important;/,   // 371 — 80 = --ovz 기본값(층 올린 흐름 블럭이 있을 때만 그 아래 칸이 80 미만)
    'z-index 규칙이 타입 한정이거나 선택 상태 규칙에 진다 — 고르는 순간 본문 밑으로 깔린다\n' +
    '  (2026-09-20 라이브 실측: .asset-block.selected{z-index:2} · .frame-block[data-text-frame]:has(.text-block.selected){z-index:2} 가 이겼다)');
  assert.doesNotMatch(css, /^\[data-overlay-block="true"\] \{/m,
    '특이도 낮은 옛 규칙이 되살아났다 — 선택하는 순간 다시 밑으로 깔린다');
});

/* ══ T7~T9 — 2026-09-20 픽스라운드(이벨류에이터) ═══════════════════════════
   뿌리 = «진입 당시 스냅샷을 정답으로 굳힌다». 떠 있는 동안 세상이 바뀌면 그 스냅샷이
   사용자의 편집(high)과 페이지 패딩 변경(medium)을 조용히 덮어썼다.                */

test('T7 ★이탈 복원이 «우리가 넣은 값»과 대조한다 — 사용자의 편집을 덮지 않는다', () => {
  assert.match(SRC.float, /overlayFrozenWidth/,
    '우리가 넣은 폭을 기록하지 않는다 — 사용자가 바꾼 폭인지 가를 근거가 없다');
  assert.match(SRC.float, /const userChanged = !!frozen && nowW !== frozen;/,
    '대조 없이 되돌린다 — 떠 있는 사이 한 리사이즈가 해제하는 순간 사라진다');
  assert.match(SRC.float, /if \(userChanged\) \{/, '대조 결과를 안 쓴다');
  // 마진도 같은 규약이어야 한다(짝이 갈리면 폭만 남고 마진이 되돌아가 좌로 밀린다)
  assert.match(SRC.float, /const untouched = \(posEl\.style\.marginLeft \|\| ''\)\.trim\(\) === '0px'/,
    '마진 복원에 같은 대조가 없다');
});

test('T8 ★풀블리드 복원이 SSOT(applyAssetFullBleed)를 다시 부른다 — 옛 문자열을 안 쓴다', () => {
  assert.match(SRC.float, /window\.applyAssetFullBleed\(posEl\)/,
    '풀블리드 복원이 SSOT 를 안 부른다 — 떠 있는 사이 패딩이 바뀌면 옛 폭이 되살아나 섹션 밖으로 잘린다');
  /* SSOT 는 width + 음수마진을 «세트로» 쓴다(prop-page.js 주석) ⇒ 세트로 정했으면 마진 복원은
     건너뛰어야 한다. 안 그러면 폭은 새 값, 마진은 옛 값으로 갈린다. */
  assert.match(SRC.float, /if \(!_unfreezeWidth\(posEl\)\) _unfreezeMargins\(posEl\);/,
    'SSOT 가 마진까지 정한 경우에도 마진을 또 되돌린다 — 폭과 마진이 갈린다');
});

test('T9 ★도형·에셋 패널에도 오버레이 X/Y 두 칸이 있고, 동작은 overlay-float.js 한 곳이다', () => {
  assert.match(SRC.float, /export function floatPositionRowHTML/, '좌표칸 마크업 SSOT 가 없다');
  assert.match(SRC.float, /export function wireFloatPosition/, '좌표칸 배선 SSOT 가 없다');
  for (const k of ['shape', 'asset']) {
    /* ★2026-11-24 기대 바뀜 — 표준 Position P2(0.9.14 73행): 에셋은 flowAlign:false(흐름용 가로 3칸이 따로 산다) 인자를 더 넘긴다 */
    assert.match(SRC[k], /floatPositionRowHTML\(\{ prefix: '(shape|asset)', posEl: floatPosEl(, flowAlign: false)? \}\)|positionSectionHTML\(\{ prefix: '(shape|asset)', posEl: floatPosEl/,
      `${k} 패널이 오버레이 좌표칸을 안 낸다 — 도형·에셋은 드래그로만 자리를 잡을 수 있다`);
    assert.match(SRC[k], /wireFloatPosition\(\{ block/, `${k} 패널이 좌표칸을 안 배선한다`);
  }
  // ⛔빈 칸을 0 으로 커밋하지 않는다(T-077 grad-alpha 와 같은 병)
  assert.match(SRC.float, /if \(Number\.isNaN\(v\)\) return;/,
    '빈 칸/중간 입력을 그대로 커밋한다 — 백스페이스 도중 블록이 (0,0) 으로 튄다');
});

/* ══ T10 — 아이콘 블럭(B1)도 같은 부품을 «부른다» — 패널 접두사 'icn' 이 X/Y 되비침 명부에 있다 ═══════ */
test('T10 ★아이콘 패널이 공용 토글·X/Y 를 부르고, 떠 있으면 정렬(margin auto)을 건너뛴다', () => {
  const icon = S('js/props/prop-iconify.js');
  assert.ok(icon.length > 500, '전제 — prop-iconify.js 를 읽었다');
  // 정적 import 가 아니라 window 로 부른다(unit 하네스 축소 복사 때문 — prop-grid 선례)
  assert.match(icon, /overlayToggleBtnHTML\?\.\(\s*\{\s*id:\s*'icn-float-toggle'|positionHeadToolsHTML\(\s*\{[^}]*ialId:\s*'icn-float-toggle'/, '아이콘 패널에 icn-float-toggle 이 없다'); /* 2026-11-24 기대 바뀜 — 표준 Position P3b: 부품 positionHeadToolsHTML({ ialId }) · positionSectionHTML({ prefix }) 도 같은 SSOT(안에서 overlayToggleBtnHTML·floatPositionRowHTML) */
  /* ★기대 바뀜(C8 B · 현빈 13073 P1 · 13320 · pos): 아이콘 Position = 공용 부품 positionSectionHTML({ prefix: 'icn' })(안에서 floatPositionRowHTML · 흐름 정렬·X/Y 활성 · 회전 줄) — 옛 «floatPositionRowHTML?.({ prefix: 'icn'» 직접 부름 걷힘 */
  assert.match(icon, /positionSectionHTML\(\s*\{\s*prefix:\s*'icn'/, "아이콘 패널에 positionSectionHTML(prefix 'icn') 이 없다");
  assert.doesNotMatch(icon, /floatPositionRowHTML\?\.\(\s*\{\s*prefix:\s*'icn'/, '아이콘 패널이 옛 floatPositionRowHTML 직접 부름을 남겼다');
  assert.match(icon, /wireFloatToggle\?\.\(\s*\{[^}]*buttonId:\s*'icn-float-toggle'/, '아이콘 패널이 wireFloatToggle 을 안 부른다');
  assert.match(icon, /wireFloatPosition\?\.\(\s*\{[^}]*xId:\s*'icn-x-number'/, '아이콘 패널이 wireFloatPosition 을 안 부른다');
  assert.match(icon, /block\.dataset\.align && block\.dataset\.overlayBlock !== 'true'\)\s*applyAlign/,
    '떠 있어도 초기 정렬 복원이 margin 을 auto 로 덮는다(applyAlign 가드가 빠졌다)');
  // 드래그가 움직인 좌표를 열린 패널 X/Y 칸에 되비치는 명부 — 'icn-' 이 빠지면 끌어도 칸이 안 따라온다
  const sync = sliceBlock(SRC.float, 'function _syncPanelXY');
  assert.match(sync, /getElementById\('icn-' \+ suf\)/, "_syncPanelXY 명부에 'icn-' 이 없다");
  for (const pre of ['txt-', 'shape-', 'asset-', 'lg-'])
    assert.match(sync, new RegExp(`getElementById\\('${pre}' \\+ suf\\)`), `_syncPanelXY 명부에서 '${pre}' 가 빠졌다`);
});

/* ══ T11 — 벡터 블럭(VECTOR-OVERLAY-TOGGLE-01 · 261118)도 같은 부품을 «부른다» — 아이콘(T10)과 같은 꼴 · 접두사 'vb' ═══════ */
test('T11 ★벡터 패널이 공용 토글·X/Y 를 부르고, 드래그 X/Y 되비침 명부에 vb- 가 있다', () => {
  const vec = S('js/props/prop-vector.js');
  assert.ok(vec.length > 500, '전제 — prop-vector.js 를 읽었다');
  /* ★2026-11-24 기대 바뀜 — 표준 Position P3(0.9.14 73행): 벡터 패널은 부품(_position-section.js)으로 — 토글 = positionHeadToolsHTML({ …, ialId: 'vb-float-toggle' }) · 자리 줄 = positionSectionHTML({ prefix: 'vb' })(안에서 공용 floatPositionRowHTML 을 부른다) */
  assert.match(vec, /overlayToggleBtnHTML\?\.\(\s*\{\s*id:\s*'vb-float-toggle'|positionHeadToolsHTML\(\s*\{[^}]*ialId:\s*'vb-float-toggle'/, '벡터 패널에 vb-float-toggle 이 없다');
  assert.match(vec, /floatPositionRowHTML\(\s*\{\s*prefix:\s*'vb'|positionSectionHTML\(\s*\{\s*prefix:\s*'vb'/, "벡터 패널에 floatPositionRowHTML(prefix 'vb') 이 없다");
  assert.match(vec, /wireFloatToggle\?\.\(\s*\{[^}]*buttonId:\s*'vb-float-toggle'/, '벡터 패널이 wireFloatToggle 을 안 부른다');
  assert.match(vec, /wireFloatPosition\?\.\(\s*\{[^}]*xId:\s*'vb-x-number'/, '벡터 패널이 wireFloatPosition 을 안 부른다');
  assert.doesNotMatch(vec, /class="prop-chain-btn prop-chain-btn--overlay/, '버튼 리터럴 사본 금지 — overlayToggleBtnHTML 로');
  const sync = sliceBlock(SRC.float, 'function _syncPanelXY');
  assert.match(sync, /getElementById\('vb-' \+ suf\)/, "_syncPanelXY 명부에 'vb-' 가 없다");
});
