/* 123 ② 뒤탈(탑 261127 인텔 bisect · frame-paste-target-c1 ㉡㉡㉢㉤ 빨강 4 · 첫 빨강 머지 e005bb293 = 83b792300)
 *  섹션 툴바 아이콘을 innerHTML 로 «부를 때마다» 다시 쓰면 고칠 것이 없어도 새 <svg> 요소가 생긴다(옛 textContent = 글자 노드뿐).
 *  붙여넣기·다시 묶기가 그 함수를 부를 때마다 «옛 단추 안 새 요소»가 생겨, 새로 생긴 단위를 세는 시험·감시가 그것을 붙인 것으로 본다.
 *  ⇒ 꼴이 이미 같으면 안 쓴다(보호 = 고리 path · A/B 바꾸기 = 다음 안 글자 + 맞바꿈 path). 소스 단언(지혜맥 DOM 0). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('C1 보호 단추 — 고리 꼴이 같으면 innerHTML 안 씀', () => {
  const s = rd('js/section-protection.js');
  assert.doesNotMatch(s, /^\s*btn\.innerHTML = on \? _LOCK_ON_SVG : _LOCK_OFF_SVG;/m, '부를 때마다 다시 씀');
  assert.match(s, /if \(_lockShackle\(btn\) !== _lockShackle\(want\)\) btn\.innerHTML = want;/);
});
test('C2 A/B 바꾸기 단추 — 다음 안 글자·아이콘이 같으면 innerHTML 안 씀', () => {
  const s = rd('js/section-variation.js');
  assert.doesNotMatch(s, /^\s*abBtn\.innerHTML = `\$\{_AB_SWAP_SVG\} \$\{nextV\}`;/m, '부를 때마다 다시 씀');
  assert.match(s, /if \(abBtn\.textContent\.trim\(\) !== nextV \|\| !abBtn\.querySelector\('svg path\[d\^="M2 4h7\.5"\]'\)\) abBtn\.innerHTML = `\$\{_AB_SWAP_SVG\} \$\{nextV\}`;/);
});
