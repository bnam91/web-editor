/* 0.9.14 RP-STD2-MATRIX-B7(탑 W6 · MATRIX.md B7) — Banner02 줄 글 칸 → 표준 Typography(buildTypographySectionHtml)
 *  소스 단언 · 줄 크기 칸 data-line-size-num 그대로(옛 spec 이 잰다) · 저장 키 fontFamily/fontWeight/size/letterSpacing 그대로
 *  cert callout 크기 = 의도 유지(현빈 ⑰ⓓ · ~/tp-briefs/out-tp-0914-std2-typo.md) ⇒ 여기서 안 바꾼다 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BN2 = fs.readFileSync(path.join(ROOT, 'js', 'props', 'prop-banner02.js'), 'utf8');

test('B7-1 banner02 Typography 절 = 표준 부품', () => {
  assert.match(BN2, /import \{[^}]*buildTypographySectionHtml[^}]*\} from '\.\/_typo-section\.js'/);
  assert.match(BN2, /sec\('typography',/);
  assert.match(BN2, /wireFontPicker\(/);
});
test('B7-2 손짠 글꼴·굵기·자간 칸 걷힘(카탈로그 미러 FONT_OPTS 도)', () => {
  assert.doesNotMatch(BN2, /data-line-font=/);
  assert.doesNotMatch(BN2, /data-line-weight=/);
  assert.doesNotMatch(BN2, /data-line-ls=/);
  assert.doesNotMatch(BN2, /const FONT_OPTS = \[/);
});
test('B7-3 줄 크기 칸 data-line-size-num 그대로 · 저장 키 그대로', () => {
  assert.match(BN2, /data-line-size-num="\$\{idx\}"/);
  for (const k of ['fontFamily', 'fontWeight', 'letterSpacing']) assert.match(BN2, new RegExp(`arr\\[idx\\]\\.${k} = `), k);
  assert.match(BN2, /arr\[idx\]\.size = /);
});
