/* table-unify-golden-pixel-host.test.mjs — 지디 261202 ⓒ(표 S0 = 카드 C0 와 같은 병 · 같은 처방 · 쟝 79 card-unify-golden-pixel-host 꼴 그대로):
 *   S0 «픽셀» 단언은 기준판을 뜬 기계에서만 — 다른 기계(수지·srv) = n·colors 를 적기만(빨강 아님) · 문턱 손 0(d.n !== 0 그대로) · 저장 HTML·Figma 단언은 어느 기계든 그대로.
 *   기계 가름 = 한 곳: fixtures/table-unify-golden/_machine.json 의 machine(기준판 메타) ↔ os.hostname() (.local·대소문자 무시) · UPDATE 가 같이 씀.
 *   기준판 기계 = 인텔(a869439e1 261130 «다시 뜸(인텔)») = a1ui-MacBookPro.local.
 *   이 자 = 메타 파일 꼴 + spec 소스(주석 뗀)의 갈래가 위 꼴인지. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const META = path.join(ROOT, 'tests/dom/fixtures/table-unify-golden/_machine.json');
const src = stripComments(fs.readFileSync(path.join(ROOT, 'tests/dom/table-unify-golden.dom.spec.js'), 'utf8'));
const lines = src.split('\n');
const lineOf = (needle) => lines.find((l) => l.includes(needle)) || '';

test('H1 기준판 메타 — _machine.json 에 machine = 인텔(a869439e1 다시 뜬 기계)', () => {
  assert.ok(fs.existsSync(META), '기준판 메타가 없다 — 어느 기계 그림인지 모른다');
  const m = JSON.parse(fs.readFileSync(META, 'utf8'));
  assert.equal(typeof m.machine, 'string');
  assert.equal(m.machine.toLowerCase().replace(/\.local$/, ''), 'a1ui-macbookpro');
});
test('H2 픽셀 빨강은 뜬 기계에서만 · 다른 기계는 적기만 · 문턱 0 그대로', () => {
  const push = lineOf('픽셀 ${JSON.stringify(d)}');
  assert.match(push, /ON_GOLDEN_HOST/, '픽셀 다름이 어느 기계에서든 빨강 — 기계 글꼴 차가 표 빨강으로 샌다');
  assert.match(src, /d\.n !== 0/, '문턱 손 0(d.n !== 0) 이 아니다');
  assert.match(src, /os\.hostname\(\)/, '기계 가름이 hostname 이 아니다');
  assert.match(src, /_machine\.json/, '기계 가름이 기준판 메타를 안 읽는다');
  assert.match(src, /annotations\.push\(\{ type: 'pixel-other-host'/, '다른 기계의 n·colors 를 annotation 으로 안 적는다');
});
test('H3 저장 HTML·Figma 단언은 기계 갈래 밖(어느 기계든)', () => {
  assert.doesNotMatch(lineOf('저장 HTML`'), /ON_GOLDEN_HOST/);
  assert.doesNotMatch(lineOf('Figma JSON`'), /ON_GOLDEN_HOST/);
});
test('H4 UPDATE 가 메타(machine)를 같이 씀 — 다시 뜬 기계 = 단언 기계', () => {
  assert.match(lineOf('fs.writeFileSync(fh, html)'), /META/, 'UPDATE 가 기준판만 쓰고 기계 이름은 안 바꾼다');
});
