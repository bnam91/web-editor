/* 0.9.13 123 VISUAL-P1-FIX ②③④⑤(탑 261126 · ①쿠폰은 dev 끝) — 소스 단언(지혜맥 DOM 0)
 *  ④ 우측 패널 라벨 칸 고정폭에 잘리는 라벨 → 마우스 올린 «그 순간» 잘렸으면 title(칸 폭은 안 바꾼다 · 좌표 spec 많음)
 *  ③ 하단 플로팅 툴바 아이콘 한 세트(선 · 같은 크기 토큰) — 이모지·면 아이콘 0
 *  ② 섹션 호버 툴바 한 세트 — 자물쇠·A/B·메모 글자 대신 선 SVG (⛔ai-section-fill.js 옛 ✨ 주입은 손 0 · 0.9.14)
 *  ⑤ 프로젝트 카드 폴더·공유 단추 = SVG currentColor(이모지는 색·hover 가 안 먹는다) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const has = (p) => fs.existsSync(path.join(ROOT, p));
const INDEX = rd('index.html');
const FP = INDEX.slice(INDEX.indexOf('<div id="floating-panel">'), INDEX.indexOf('<!-- Plugin Panel'));
/* 툴바 «맨 위 단추»의 아이콘만(드롭다운 메뉴 글자 · 꺾쇠 · 주석 처리된 단추는 뺀다) */
const fpTopIcons = () => FP.replace(/<!--[\s\S]*?-->/g, '').replace(/<div class="fp-dropdown-menu"[\s\S]*?<\/div>/g, '')
  .match(/<svg(?![^>]*fp-chevron)(?![^>]*branch-dd-chevron)[\s\S]*?<\/svg>/g) || [];

// ── ④ ──
test('L1 잘린 .prop-label 에 title — 패널에 한 번 건 mouseover · 그 순간 scrollWidth 로 판정', () => {
  assert.ok(has('js/props/prop-label-tip.js'), 'prop-label-tip.js 없음');
  const s = rd('js/props/prop-label-tip.js');
  assert.match(s, /addEventListener\('mouseover'/);
  assert.match(s, /closest\('\.prop-label'\)/);
  assert.match(s, /scrollWidth > \w+\.clientWidth/);
  assert.match(INDEX, /<script type="module" src="js\/props\/prop-label-tip\.js"><\/script>/);
});
test('L2 라벨 칸 폭은 그대로(--ui-form-label-w 고정 · 말줄임)', () => {
  assert.match(rd('css/editor-props.css'), /\.prop-label \{[^}]*width: var\(--ui-form-label-w\);[^}]*text-overflow: ellipsis;/);
});

// ── ③ ──
test('T1 플로팅 툴바에 이모지 아이콘 0(✨)', () => {
  assert.doesNotMatch(FP.replace(/<!--[\s\S]*?-->/g, ''), /\p{Extended_Pictographic}/u);
});
test('T2 툴바 아이콘 = 선(면 칠 currentColor · 남의 색 0)', () => {
  const icons = fpTopIcons();
  assert.ok(icons.length >= 10, `아이콘 ${icons.length}개만 셈 — 자르는 자리가 늙었다`);
  for (const svg of icons) assert.doesNotMatch(svg, /fill="(currentColor|#[0-9a-fA-F]+)"/, svg.slice(0, 120));
});
test('T3 툴바 아이콘 크기 = 토큰 하나(.fp-btn > svg)', () => {
  assert.match(rd('css/floating-toolbar.css'), /\.fp-btn > svg:not\(\.fp-chevron\) \{ width: var\(--ui-icon-md\); height: var\(--ui-icon-md\); \}/);
  assert.match(rd('css/editor-base.css'), /--ui-icon-md:\s*var\(--ui-/);
});

// ── ② ──
test('S1 보호 단추 = 선 SVG(🔒🔓 글자 0)', () => {
  assert.doesNotMatch(rd('js/section-protection.js'), /textContent = [^;]*['"](🔒|🔓)/);
});
test('S2 A/B 단추 = 선 SVG(«A/B»·«▷» 글자 0)', () => {
  const s = rd('js/section-variation.js');
  assert.doesNotMatch(s, /abBtn\.(textContent|innerHTML) = [`']?(A\/B|▷)/);
  assert.match(s, /abBtn\.innerHTML = _AB_MAKE_SVG/);
});
test('S3 옛 프로젝트 메모 단추 = 새 판과 같은 선 SVG(📝 0)', () => {
  assert.doesNotMatch(rd('js/section-memo.js'), /textContent = '📝'/);
});

// ── ⑤ ──
test('P1 카드 폴더·공유 단추 = SVG currentColor(📁👥 글자 0)', () => {
  const s = rd('pages/projects.html');
  assert.doesNotMatch(s, /class="card-action card-(folder-move|share)[^`]*>(📁|👥)<\/button>/);
  assert.match(s, /card-folder-move"[^`]*>\$\{cardIconFolder\}<\/button>/);
  assert.match(s, /card-share"[^`]*>\$\{cardIconShare\}<\/button>/);
  assert.match(s, /const cardIconFolder = '<svg[^>]*stroke="currentColor"/);
  assert.match(s, /const cardIconShare {2}= '<svg[^>]*stroke="currentColor"/);
});
