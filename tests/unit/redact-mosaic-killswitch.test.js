/* redact-mosaic-killswitch.test.js — 가림막 「모자이크」 임시 차단(2026-09-20 «0920b-mosaic-off» T-070) 정적 회귀.
 *
 * ★현빈 원문: 「가림막(Redact)에 모자이크가 안됨. 우선 모자이크 버튼의 기능은 막아둘 것(블러만 둘 것)」
 *
 * ★이 검사가 지키는 것 — «차단이 실제로 닫혀 있는가»를 소스로 고정한다.
 *   ⒜ 스위치가 단일 원본(js/feature-flags.js)에 있고, «되살리는 조건»이 주석에 적혀 있다.
 *   ⒝ 패널이 그 스위치를 읽고, 모자이크 버튼이 disabled + 안내 title 이다(⛔버튼 삭제 아님).
 *   ⒞ 버튼 class 는 여전히 «템플릿 표현식 하나» — redact-mode-seg-markup.test.js:38 과 충돌 금지.
 *   ⒟ 회색 대신 블러로 보이는 CSS 오버라이드와, 비활성 버튼 표시 CSS 가 실재한다.
 *   ⒠ 게이트 비교가 `=== false` 다 — undefined(플래그 미주입 하네스)는 «켜짐»이어야 기존 DOM 스펙 5개가
 *      수정 0건으로 초록이다.
 *   ⒡ (픽스 라운드) 레거시 모자이크의 «저장 강도»가 CSS 만으로 살아난다(JS 미실행에서도).
 *   ⒢ (픽스 라운드) 강도 슬라이더가 dataset 을 blur 로 굳히지 않는다 — 모드는 «고른 호출»만 바꾼다.
 *   ⒣ (픽스 라운드) goditor-api 의 DISABLED 게이트가 «한 글자도 바꾸기 전»(함수 맨 앞)에 있다.
 *
 * 음성대조(dev @20e50e3): U1~U5 전부 빨강이다 — 그 커밋엔 REDACT_MOSAIC_ENABLED 자체가 없다.
 *   실측 출력: `REDACT_MOSAIC_ENABLED` grep 0건 / `body.redact-mosaic-off` 0건 / `.prop-align-btn:disabled` 0건.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeStripper } = require('./_strip-comments.js');

const REPO = path.join(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');
const codeOnly = (src) => { const strip = makeStripper(); return src.split('\n').map(strip).join('\n'); };

const FLAGS_RAW = read('js/feature-flags.js');
const FLAGS     = codeOnly(FLAGS_RAW);
const SHAPE     = codeOnly(read('js/props/prop-shape.js'));
const MOSAIC    = codeOnly(read('js/effects/redact-mosaic.js'));
const FACTORY   = codeOnly(read('js/block-factory.js'));
const BLOCKS_CSS = read('css/editor-blocks.css');
const PROPS_CSS  = read('css/editor-props.css');

test('U1 ★킬스위치가 단일 원본(js/feature-flags.js)에 false 로 있고, 되살리는 조건이 주석에 있다', () => {
  assert.match(FLAGS, /w\.REDACT_MOSAIC_ENABLED\s*=\s*false\s*;/,
    'feature-flags.js 에 REDACT_MOSAIC_ENABLED = false 가 없다 — 스위치의 단일 원본이 비었다');
  // ⛔주석은 «있는 척»이 아니라 되살리는 절차를 담아야 한다(막은 이유 + 되살리는 조건 + 카드).
  assert.match(FLAGS_RAW, /되살리는 조건/, '막아 둔 이유만 있고 «되살리는 조건»이 없다');
  assert.match(FLAGS_RAW, /0920b-mosaic-cause/, '원인 카드 번호가 주석에 없다 — 나중에 누가 무엇을 확인하고 켜야 하는지 모른다');
  assert.match(FLAGS_RAW, /goya-asset/, '막은 이유(캡처가 goya-asset 이미지를 못 싣는다)가 주석에 없다');
  // ⚠️데이터는 안 지웠다 — 그 사실이 주석에 남아야 되살릴 때 헷갈리지 않는다.
  assert.match(FLAGS_RAW, /shapeRedactMode="mosaic"|데이터는 아무것도 안 지웠다/, '데이터 보존 사실이 주석에 없다');
});

test('U2 ★패널이 스위치를 읽고, 모자이크 버튼은 «지워지지 않고» disabled + 안내 title', () => {
  assert.match(SHAPE, /window\.REDACT_MOSAIC_ENABLED\s*!==\s*false/,
    'prop-shape.js 가 킬스위치를 안 읽는다(또는 === false 로 뒤집어 읽는다)');
  const m = SHAPE.match(/<button\b[^>]*data-mode="mosaic"[^>]*>/);
  assert.ok(m, 'data-mode="mosaic" 버튼을 못 찾았다 — ⛔버튼을 지우면 안 된다(현빈: 「기능은 막아둘 것」)');
  assert.match(m[0], /\$\{mosaicOK \? '' : ' disabled/,
    `모자이크 버튼에 조건부 disabled 가 없다: ${m[0]}`);
  assert.match(m[0], /Pixelate is temporarily off/, '왜 못 누르는지 알려주는 title 이 없다');   // ★기대 바뀜(#403 단추 title 영어 · 지디 판 · f9 013d57d75 바이트 · 옛 = «일시적으로 꺼져 있습니다»)
  // blur 버튼은 «절대» 비활성이 아니다 — 블러만 남기는 게 이 유닛의 전부다.
  const mb = SHAPE.match(/<button\b[^>]*data-mode="blur"[^>]*>/);
  assert.ok(mb, 'data-mode="blur" 버튼이 없다');
  assert.ok(!/\sdisabled/.test(mb[0]), `블러 버튼까지 비활성이다: ${mb[0]}`);
});

test('U3 ★seg 버튼 class 는 여전히 «템플릿 표현식 하나» (redact-mode-seg-markup.test.js:38 과 충돌 금지)', () => {
  const seg = SHAPE.match(/<div\s+class="([^"]*)"\s+id="shape-redact-mode-seg">([\s\S]*?)<\/div>/);
  assert.ok(seg, 'shape-redact-mode-seg 컨테이너를 못 찾았다');
  const btns = [...seg[2].matchAll(/<button\b[^>]*>/g)].map(x => x[0]);
  assert.equal(btns.length, 2, `방식 버튼이 2개가 아니다(${btns.length}) — 삭제 금지`);
  for (const b of btns) {
    assert.match(b, /class="prop-align-btn(\$\{[^}]*\})?"/,
      `class 에 정적 클래스를 더했다 — 기존 초록 테스트가 깨진다: ${b}`);
  }
});

test('U4 ★CSS — 회색 대신 블러로 보이는 오버라이드 2규칙 + 비활성 버튼 표시', () => {
  assert.match(BLOCKS_CSS, /^body\.redact-mosaic-off \.shape-block\.shape-redact\[data-shape-redact-mode="mosaic"\]\s*\{/m,
    'body.redact-mosaic-off 의 블러 오버라이드가 없다 — 레거시 모자이크 블록이 회색 덩어리로 남는다');
  assert.match(BLOCKS_CSS, /^body\.redact-mosaic-off [^\n]*canvas\.redact-mosaic-canvas\s*\{/m,
    '차단 중에 모자이크 캔버스를 감추는 규칙이 없다');
  assert.match(PROPS_CSS, /^\.prop-align-btn:disabled\s*\{/m,
    '.prop-align-btn:disabled 가 없다 — 「비활성인데 눌릴 것처럼」 보인다');
});

test('U5 ★게이트 비교는 === false — undefined 는 «켜짐»(기존 DOM 스펙 5개 수정 0건)', () => {
  assert.match(MOSAIC, /window\.REDACT_MOSAIC_ENABLED\s*===\s*false/,
    'redact-mosaic.js 의 게이트가 === false 비교가 아니다(undefined 를 «꺼짐»으로 읽으면 기존 스펙이 전부 깨진다)');
  // 문은 «하나» — 캡처 입구에서 막는다.
  assert.match(MOSAIC, /export function captureMosaicSnapshot\(block, opts\) \{\s*\n\s*if \(mosaicDisabled\(\)\)/,
    'captureMosaicSnapshot 첫 줄 게이트가 없다 — 호출처마다 막으면 새 호출처에서 샌다');
  assert.match(MOSAIC, /export function wireMosaicAutoRefresh\(\) \{\s*\n\s*if \(mosaicDisabled\(\)\)/,
    'mouseup 자동 재캡처 리스너 게이트가 없다');
  assert.match(MOSAIC, /export function captureMosaicsAfterLoad\(root\) \{\s*\n\s*if \(mosaicDisabled\(\)\)/,
    '로드 후 일괄 캡처 게이트가 없다');
  assert.match(MOSAIC, /document\.body\?\.classList\.add\('redact-mosaic-off'\)/,
    'body.redact-mosaic-off 를 모듈이 스스로 붙이지 않는다(CSS 오버라이드가 영영 안 걸린다)');
  // ⛔export 안전실패 경로엔 게이트를 걸지 않는다 — 막으면 오히려 원본이 샐 수 있다.
  const fin = MOSAIC.match(/export async function finalizeMosaicForClone\([\s\S]*?\n\}/);
  assert.ok(fin, 'finalizeMosaicForClone 를 못 찾았다');
  assert.ok(!/mosaicDisabled\(\)/.test(fin[0]),
    '⛔finalizeMosaicForClone 에 킬스위치가 걸렸다 — export 안전실패(회색)가 안 돌면 원본이 샌다');
});

test('U6 ★goditor-api 는 조용히 blur 로 바꾸지 않고 DISABLED 로 거절한다(오류 삼키기 금지)', () => {
  assert.match(FACTORY, /window\.REDACT_MOSAIC_ENABLED === false[\s\S]{0,400}code: 'DISABLED'/,
    "applyShapeProps 가 mosaic 요청을 DISABLED 로 거절하지 않는다 — 호출자는 «걸렸다»고 믿는다");
});

/* ══ 픽스 라운드(2026-09-20) — 이벨류에이터 지적 3건을 소스에 고정 ══════════════════ */

test('U7 ★레거시 모자이크의 «저장 강도»를 CSS 가 직접 읽는다(JS 미실행에서도) + backdrop 미지원 폴백', () => {
  // high: 인라인 --redact-blur 는 «패널을 열었을 때만» 채워진다 ⇒ 열지 않은 블록이 폴백 8px 로 약해졌다.
  //       data-shape-redact-blur(=저장값)로 --redact-blur 를 CSS 가 채워야 JS 없이도 저장 강도가 나온다.
  const sel = 'body\\.redact-mosaic-off \\.shape-block\\.shape-redact\\[data-shape-redact-mode="mosaic"\\]';
  const missing = [];
  for (let n = 2; n <= 20; n++) {
    const re = new RegExp(`^${sel}\\[data-shape-redact-blur="${n}"\\]\\s*\\{\\s*--redact-blur:\\s*${n}px;\\s*\\}`, 'm');
    if (!re.test(BLOCKS_CSS)) missing.push(n);
  }
  assert.deepEqual(missing, [],
    `data-shape-redact-blur → --redact-blur 규칙이 빠진 강도: ${missing.join(',')} (clamp 범위 2~20 전부 있어야 한다)`);
  // clamp 범위가 «두 파일에서» 2~20 인지도 같이 묶는다 — 범위가 바뀌면 위 목록도 바꿔야 한다.
  assert.match(SHAPE, /Math\.max\(2,\s*Math\.min\(20,/, 'prop-shape 의 강도 clamp 가 2~20 이 아니다 — CSS 목록도 같이 고쳐라');
  assert.match(FACTORY, /_setInt\('shapeRedactBlur',\s*partial\.shapeRedactBlur,\s*2,\s*20\)/, 'block-factory 의 강도 clamp 가 2~20 이 아니다 — CSS 목록도 같이 고쳐라');
  // low: backdrop-filter 를 못 쓰면 근투명 배경만 남아 «안 가려짐»이 된다 ⇒ 그 축은 회색으로 되돌린다.
  assert.match(BLOCKS_CSS, /@supports not \(\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\)/,
    'backdrop-filter 미지원 폴백(@supports not)이 없다 — 그 렌더러에서 실패 방향이 «위험 쪽»으로 뒤집힌다');
  const sup = BLOCKS_CSS.slice(BLOCKS_CSS.indexOf('@supports not ((backdrop-filter'));
  assert.match(sup.slice(0, 400), /background:\s*#4a4a4a/, '@supports not 안에서 불투명 회색으로 되돌리지 않는다');
});

test('U8 ★강도 슬라이더가 레거시 mosaic 을 blur 로 «굳히지» 않는다 — 모드는 «고른 호출»만 바꾼다', () => {
  // medium: 패널이 mosaic 을 blur 로 «읽기만» 하는데 슬라이더가 그 읽은 값을 도로 넘겨 dataset 을 굳혔다.
  assert.match(SHAPE, /function applyRedact\(on, blurPx, mode, opts\)/,
    'applyRedact 가 «모드를 실제로 골랐는지»를 구분할 인자(opts)를 안 받는다');
  assert.match(SHAPE, /!mosaicOK && on && mode === 'blur' && !opts\?\.explicitMode[\s\S]{0,240}shapeRedactMode === 'mosaic'[\s\S]{0,80}mode = 'mosaic'/,
    '차단 중 비-명시 호출에서 저장된 mosaic 을 보존하는 가드가 없다');
  // 방식 버튼(=모드를 실제로 고른 곳)만 explicitMode 를 단다.
  assert.match(SHAPE, /applyRedact\(true, redactBlurSliderValue\(\), m, \{ explicitMode: true \}\)/,
    '방식 버튼 호출에 explicitMode 표시가 없다 — 그러면 모드 전환 자체가 막힌다');
  /* ★«explicitMode 가 1개»는 갯수를 센 «대리지표»였다 — 이 검사가 실제로 지켜야 할 것은
     「강도 조작(슬라이더·숫자칸)에는 explicitMode 가 안 붙는다」이지 「전체 1개」가 아니다.
     2026-09-21 레거시 mosaic 전용 「블러로 바꾸기」 버튼이 생기면서 «모드를 실제로 고른»
     정당한 두 번째 호출이 들어왔다 ⇒ 갯수 대신 ⑴explicit 가 붙은 자리를 «이름으로» 못 박고
     ⑵강도 조작 두 자리엔 opts 자체가 없는지를 직접 잰다(약화가 아니라 더 좁은 잣대). */
  const explicitCalls = SHAPE.match(/applyRedact\(true, redactBlurSliderValue\(\), [^,]+, \{ explicitMode: true \}\)/g) || [];
  assert.ok(explicitCalls.includes("applyRedact(true, redactBlurSliderValue(), m, { explicitMode: true })"),
    '방식 seg 버튼의 explicit 호출이 없다');
  assert.ok(explicitCalls.includes("applyRedact(true, redactBlurSliderValue(), 'blur', { explicitMode: true })"),
    '레거시 mosaic → 「블러로 바꾸기」 버튼의 explicit 호출이 없다 — 전환 길이 닫힌다');
  assert.equal(explicitCalls.length, 2, `explicit 호출이 «모드를 고르는» 두 자리가 아니다(${explicitCalls.length})`);
  const allExplicit = (SHAPE.match(/explicitMode: true/g) || []).length;
  assert.equal(allExplicit, explicitCalls.length,
    `모드를 고르지 않는 자리에 explicitMode 가 붙었다(전체 ${allExplicit} vs 모드선택 ${explicitCalls.length})`);
  // ★강도 조작 두 자리 — opts 없이 부른다(붙는 순간 레거시 mosaic 이 blur 로 굳는다).
  assert.ok(!/redactBlurSlider\b/.test(SHAPE), '강도 슬라이더가 남았다');   // ★기대 바뀜(표준 블럭 슬롯 숫자 · 탑 워커 std128-w7 261126) — 강도 = 숫자 칸 한 자리
  assert.match(SHAPE, /applyRedact\(true, v, redactMode\);/,
    '강도 숫자칸이 applyRedact 를 opts 없이 부르지 않는다');
});

test('U9 ★goditor-api DISABLED 게이트는 «한 글자도 바꾸기 전»(updateShapeBlock 맨 앞)에 있다', () => {
  // low: 게이트가 중간에 있으면 {shapeColor, shapeRotation, shapeRedactMode:'mosaic'} 에서
  //      색·회전만 DOM 에 남은 채 ok:false 가 돌아간다(호출자는 「아무것도 안 됐다」로 읽는다).
  const fn = FACTORY.slice(FACTORY.indexOf('function updateShapeBlock(blockId, partial = {})'));
  const gateAt = fn.indexOf("code: 'DISABLED'");
  assert.ok(gateAt > 0, 'updateShapeBlock 안에 DISABLED 게이트가 없다');
  const firstWrite = Math.min(...[
    fn.indexOf('block.dataset.shapeType ='),
    fn.indexOf('block.dataset.shapeColor ='),
    fn.indexOf('svg.style.color ='),
  ].filter((i) => i > 0));
  assert.ok(gateAt < firstWrite,
    `DISABLED 게이트(${gateAt})가 첫 DOM 쓰기(${firstWrite})보다 뒤에 있다 — 절반만 적용된 채 거절된다`);
});

test('U10 ★차단 중 «강도만» 바꾸는 API 경로가 인라인 --redact-blur 를 같이 올린다 (int/0920b)', () => {
  /* medium(0920b 이벨류에이터): updateShapeBlock({shapeRedactBlur:N}) 를 레거시 mosaic 블록에
     쏘면 ok:true · dataset 은 N 인데, 남아 있는 «옛 인라인» --redact-blur 가 새 CSS 규칙
     (U7 의 data-shape-redact-blur → --redact-blur)을 이겨 화면·내보내기는 옛 강도 그대로였다.
     인라인은 패널을 한 번 열기만 해도 박히고(prop-shape.js:302) 저장 HTML 에 구워진다 ⇒
     한 번 만진 블록은 저장 파일에서도 영구히 그 상태다. 실패 방향이 «위험 쪽»(강도를 올렸는데
     약한 채로 남음)이라 이 레포의 「오류 삼키는 코드 = 위 판정 거짓말」 규약에 걸린다. */
  const branch = FACTORY.slice(
    FACTORY.indexOf("} else if (partial.shapeRedactBlur !== undefined"),
    FACTORY.indexOf('applied.shapeRedactBlur = bp;'),
  );
  assert.ok(branch.length > 50, '하네스가 늙었다 — shapeRedactBlur 단독 갈래를 못 찾았다');
  const mosaicPart = branch.slice(branch.indexOf("if (block.dataset.shapeRedactMode === 'mosaic')"));
  assert.match(mosaicPart, /window\.REDACT_MOSAIC_ENABLED === false[\s\S]{0,160}setProperty\('--redact-blur', `\$\{bp\}px`\)/,
    '차단 중인데도 mosaic 갈래가 인라인 --redact-blur 를 안 올린다 — dataset 만 바뀌고 화면은 옛 값이다');
  /* ⛔`=== false` — 플래그를 안 얹는 하네스(undefined)는 «켜짐»이고, 그때는 캡처만 해야 한다(U5). */
  assert.doesNotMatch(mosaicPart, /!window\.REDACT_MOSAIC_ENABLED/,
    '게이트를 truthy 부정으로 썼다 — undefined(플래그 미주입)에서도 블러 인라인이 박힌다');
  /* 되살릴 때(T-071) 이 갈래가 스스로 옛 동작으로 돌아가는지 — 캡처 호출은 그대로 남아 있어야 한다. */
  assert.match(mosaicPart, /captureMosaicSnapshot\?\.\(block, \{ reuseFullRes: true \}\)/,
    '강도만 바꾼 경우의 캡처 재사용 호출이 사라졌다 — 스위치를 되살리면 강도 변경이 안 찍힌다');
});
