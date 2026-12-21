/* std-form-seam.test.mjs — 표준 꼴 갈래 «자리»(STD-SECTION-SHARED-PARTS-01 ⑩ⓐ · 지디 승인 · 한 손 = 탑-pos)
 *   공용 부품 셋(_fill-section · _layout-section · _panel-frame)이 { std: true } 를 받으면 그 뿌리에 data-std-form 표 하나만 단다.
 *   ③(쟝 · 페이지·에셋·프레임) · ④(섹션) 고침이 이 표 위에 얹는다(이음매) — 지금은 새 동작 0: 표를 빼면 옛 마크업과 바이트 같음 · 안 넘기면 옛 꼴 그대로.
 *   G1 fillSectionHTML · fillHeadToolsHTML   G2 layoutSizeRowHTML · layoutPadSlotHTML · layoutGapSlotHTML · layoutAlignHTML
 *   G3 selectionColorsSectionHTML · sec → buildPanelHTML(보통 절 · Layout 묶음 몸)   G4 std 안 넘김 / false / 'yes'(참 아님) = 표 0
 * ★소스를 vm 에 그대로 올려 «진짜로» 부른다(선례 panel-frame.test.mjs · layout-section-shapes.test.mjs).
 *   실행: node --test tests/unit/std-form-seam.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, 'js', 'props', f), 'utf8');
const strip = (s) => s.replace(/^import[^\n]*\n/gm, '').replace(/^export\s+/gm, '');
/* S1(0.9.15): − 아이콘 = _helpers.js MINUS_ICON_SVG(공용 한 곳 · import 는 벗겨지므로 그 상수만 곁들임) */
const F = vm.runInNewContext(`${(/^export const MINUS_ICON_SVG = [^\n]*$/m.exec(rd('_helpers.js')) || [''])[0].replace(/^export /, '')}\n;${strip(rd('_fill-section.js'))}\n({ fillSectionHTML, fillHeadToolsHTML })`, {});
const L = vm.runInNewContext(`const wireNumberScrub = () => {};\n${strip(rd('_layout-section.js'))}\n({ layoutSizeRowHTML, layoutPadSlotHTML, layoutGapSlotHTML, layoutAlignHTML })`, {});
const P = vm.runInNewContext(`${strip(rd('_helpers.js'))}\n;\n${strip(rd('_section-spec.js'))}\n;\n${strip(rd('_panel-frame.js'))}\n({ selectionColorsSectionHTML, sec, buildPanelHTML })`, { console, propPanel: { innerHTML: '' } });

const MARK = ' data-std-form=""';
const unmark = (h) => h.split(MARK).join('');
const count = (h) => h.split(MARK).length - 1;
/* 표 하나 · 그 자리 = 부품 뿌리 · 빼면 옛 마크업 바이트 같음 */
function seam(name, fn, args, rootRe) {
  const old = fn({ ...args }), on = fn({ ...args, std: true });
  assert.equal(count(old), 0, `${name}: 안 넘기면 표 0`);
  assert.equal(count(on), 1, `${name}: std:true = 표 하나`);
  assert.equal(unmark(on), old, `${name}: 표 빼면 옛 마크업 바이트 같음(새 동작 0)`);
  assert.match(on, rootRe, `${name}: 표 자리 = 부품 뿌리`);
}

test('G1 Fill — fillSectionHTML · fillHeadToolsHTML', () => {
  const colorHtml = '<div class="prop-color-field"><input type="text" class="prop-color-hex" value="#336699"></div>';
  seam('fillSectionHTML', F.fillSectionHTML, { prefix: 'sec-fill', colorHtml, hiddenWhy: '' }, /<div class="ui-fill" data-part="fill" data-std-form="">/);
  seam('fillSectionHTML(on:false)', F.fillSectionHTML, { prefix: 'x-fill', colorHtml, on: false }, /<div class="ui-fill" data-part="fill" data-empty="1" data-std-form="">/);
  /* ★기대 바뀜(409 ④ · 지디 (ㄱ) · 현빈 12384② · fill_v1.11 ②) — 머리 = 표준 접기 토글: 칠 없음 = 옛 ＋ 바이트 + aria-expanded="false" 하나 · 칠 있음 = ${prefix}-toggle(옛 = 빈 문자열) */
  const hOld = F.fillHeadToolsHTML({ prefix: 'x-fill', on: false }), hOn = F.fillHeadToolsHTML({ prefix: 'x-fill', on: false, std: true });
  assert.equal(unmark(hOn).replace(' aria-expanded="false"', ''), hOld, 'fillHeadToolsHTML: 표·aria-expanded 빼면 옛 ＋ 바이트 같음');
  assert.equal(count(hOld) + count(hOn), 1, 'fillHeadToolsHTML: 안 넘기면 표 0 · std:true = 표 하나');
  assert.match(hOn, /id="x-fill-add" data-part="end-slot" data-std-form="" aria-expanded="false"/);
  assert.match(F.fillHeadToolsHTML({ prefix: 'x-fill', on: true, std: true }), /^<button type="button" class="prop-chain-btn" id="x-fill-toggle" data-part="end-slot" data-std-form="" aria-expanded="true"/, '칠 있으면 머리 = 접기 토글(펼침)');
  assert.equal(F.fillHeadToolsHTML({ prefix: 'x-fill', on: true }), '', 'std 안 넘기면 칠 있을 때 머리 없음 그대로');
});

test('G2 Layout — 크기 줄 · 패딩 · 간격 · 정렬', () => {
  const root = /<div class="ui-layout[^"]*" data-part="layout"[^>]*? data-std-form="">/;
  seam('layoutSizeRowHTML', L.layoutSizeRowHTML, { prefix: 'a', w: { id: 'a-w', value: 10, max: 100 }, h: { id: 'a-h', value: 20, max: 100 }, chain: { on: false } }, root);
  seam('layoutSizeRowHTML(one)', L.layoutSizeRowHTML, { prefix: 'a', one: { id: 'a-1', label: 'Size', value: 5, max: 9 } }, root);
  seam('layoutPadSlotHTML', L.layoutPadSlotHTML, { xId: 'p-x', yId: 'p-y', x: 1, y: 2, max: 99 }, root);
  seam('layoutGapSlotHTML', L.layoutGapSlotHTML, { id: 'g', value: 8, max: 99 }, root);
  seam('layoutAlignHTML', L.layoutAlignHTML, { h: { id: 'al-h', html: '<button></button>' } }, root);
});

test('G3 Selection Colors · 절 틀(sec → buildPanelHTML)', () => {
  const rows = [{ label: 'Heading', html: '<i></i>' }];
  const old = P.selectionColorsSectionHTML(rows), on = P.selectionColorsSectionHTML(rows, { std: true });
  assert.equal(count(old), 0); assert.equal(count(on), 1); assert.equal(unmark(on), old);
  assert.match(on, /^<div data-own="selection" data-std-form="">/);
  assert.equal(P.selectionColorsSectionHTML([], { std: true }), '', '줄 0 = 빈 문자열 그대로');
  const build = (std) => P.buildPanelHTML({ sections: [P.sec('fill', '<i>f</i>', std ? { std: true } : {}), P.sec('size', '<i>s</i>', std ? { std: true } : {}), P.sec('padding', '<i>p</i>')] });
  const b0 = build(false), b1 = build(true);
  assert.equal(count(b0), 0);
  assert.equal(count(b1), 2, '표 = std 넘긴 절 둘(fill · size)만');
  assert.equal(unmark(b1), b0, '표 빼면 옛 패널 바이트 같음');
  assert.match(b1, /<div class="prop-section" data-sec="fill" data-sec-state="fill" data-std-form="" id="psec-fill">/);
  assert.match(b1, /<div class="prop-section prop-sec-part" data-sec="size" data-sec-state="size" data-title="Size" data-std-form="" id="psec-size">/);
  assert.equal(P.sec('fill', 'x').std, false, 'sec 기본 = 옛 꼴');
});

test('G4 std 안 넘김 · false · 참 아닌 값 = 표 0', () => {
  for (const v of [undefined, false, 'yes', 1]) {
    assert.equal(count(F.fillSectionHTML({ prefix: 'q', colorHtml: '', std: v })), 0, String(v));
    assert.equal(count(L.layoutGapSlotHTML({ id: 'g', value: 1, max: 9, std: v })), 0, String(v));
    assert.equal(P.sec('fill', 'x', { std: v }).std, false, String(v));
  }
});
