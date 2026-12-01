/* 표준 Effects 절 «효과 한 줄»(_effects-section.js effectRowHTML · 시트 0.9.14 224 DS-EFFECTS-STD-REST-01 · 탑 OK 261125)
 *  꼴 = FigCraft ~/ref/figcraft/crates/ui-egui/src/panels/right/effects.rs:38-59 [⚙ 펼침][이름]…[끝] + 몸(:171~ 값 칸)
 *  R1 마크업 = [data-part=effect-row] › 머리 [data-part=fx-open](aria-expanded·aria-controls) + 이름 · 몸 = 옛 마크업 바이트 그대로
 *  R2 head 를 주면 이름 자리 = 그 마크업(켬/끔 체크) · end = 끝 칸
 *  P1 손짠 Effects 패널 7(cert graph mockup modal shape text-template zoom)이 sec('effects') 몸을 effectRowHTML 로 그린다 · 옛 칸 id 그대로 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PART = path.join(ROOT, 'js', 'props', '_effects-section.js');
const has = fs.existsSync(PART);
let effectRowHTML = null;
if (has) {
  const d = mkTmpRoot('fx-row-part-');
  fs.copyFileSync(PART, path.join(d, 'fx.mjs'));
  ({ effectRowHTML } = await import(pathToFileURL(path.join(d, 'fx.mjs')).href));
}

test('R1 줄 마크업 — data-part · 펼침 단추 · 몸 바이트 그대로', () => {
  assert.ok(has, '_effects-section.js 없음');
  const body = '<div class="prop-align-group" id="x-group"><button data-val="none">없음</button></div>';
  const h = effectRowHTML({ id: 'mkp-fx-shadow', label: '그림자', body });
  assert.match(h, /<div class="ui-fx-row" data-part="effect-row" id="mkp-fx-shadow">/);
  assert.match(h, /id="mkp-fx-shadow-open" data-part="fx-open" aria-expanded="true" aria-controls="mkp-fx-shadow-body"/);
  assert.match(h, /<span class="ui-fx-row-label"[^>]*>그림자<\/span>/);
  assert.match(h, /id="mkp-fx-shadow-body">/);
  assert.ok(h.includes(body), '몸은 바이트 그대로');
});
test('R2 head = 이름 자리 마크업 그대로 · end = 끝 칸', () => {
  assert.ok(has, '_effects-section.js 없음');
  const head = '<label class="ui-check" data-part="check"><input type="checkbox" class="ui-check-box" id="zm-shadow-on" checked><span class="ui-check-label">줌 이펙트</span></label>';
  const h = effectRowHTML({ id: 'r', head, end: '<i id="e"></i>', body: '' });
  assert.ok(h.includes(head));
  assert.doesNotMatch(h, /ui-fx-row-label/);
  assert.match(h, /<i id="e"><\/i>/);
});

const PANELS = {
  cert: ['crt-fx-rot-number', 'crt-fx-shadow'],   // ★기대 바뀜(표준 Effects 몸 숫자 슬롯 · 슬라이더 걷음 · 탑 워커 W8 261126)
  graph: ['grb-drop-group'],
  mockup: ['mkp-shadow-group'],
  modal: ['mdl-drop-group', 'mdl-deco-tail-group', 'mdl-deco-tape-group'],
  shape: ['shape-redact-toggle'],   // ★기대 바뀜(t13B-05 W4): 옛 shape-ellipse-shadow-toggle 은 효과 카드로 흡수돼 걷힘
  /* ★기대 바뀜(rpqa 0914 공용 S12 · g1 typo#11): text-template 빠짐 — 말풍선·태그·아이콘텍스트 Effects 도 fx 명부(그림자 카드 = effects-shadow _txtCardHtml · txt-shadow-controls 그대로)라 효과 줄 부품을 안 부른다 */
  zoom: ['zm-shadow-on', 'zm-drop-group'],
};
for (const [p, ids] of Object.entries(PANELS)) {
  test(`P1 ${p} — Effects 몸 = effectRowHTML · 옛 칸 id 그대로`, () => {
    const s = fs.readFileSync(path.join(ROOT, 'js', 'props', `prop-${p}.js`), 'utf8');
    assert.ok(/import \{[^}]*effectRowHTML[^}]*\} from '\.\/_effects-section\.js'/.test(s), `prop-${p}.js 가 부품을 안 부른다`);
    assert.ok(/effectRowHTML\(\{/.test(s), `prop-${p}.js 에 효과 줄이 없다`);
    for (const id of ids) assert.ok(s.includes(id), `옛 id ${id} 사라짐`);
  });
}

test('R3 펼침 단추 = document 위임 한 벌 — 누르면 몸 hidden·aria-expanded 뒤집힘 · 다시 그려도 닫힘 기억', async () => {
  let onClick = null;
  const body = { hidden: false };
  const row = { id: 'zz-row' };
  const btn = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, closest: (s) => (s === '[data-part="fx-open"]' ? btn : row) };
  const saved = globalThis.document;
  delete globalThis.__fxRowWired;
  globalThis.document = { addEventListener: (t, f) => { if (t === 'click') onClick = f; }, getElementById: (id) => (id === 'zz-row-body' ? body : null) };
  try {
    const d = mkTmpRoot('fx-row-wire-');
    fs.copyFileSync(PART, path.join(d, 'fx2.mjs'));
    const m = await import(pathToFileURL(path.join(d, 'fx2.mjs')).href);
    assert.equal(typeof onClick, 'function');
    onClick({ target: btn });
    assert.equal(body.hidden, true); assert.equal(btn.attrs['aria-expanded'], 'false');
    assert.match(m.effectRowHTML({ id: 'zz-row', label: 'a', body: '' }), /aria-expanded="false"[\s\S]*id="zz-row-body" hidden>/);
    onClick({ target: btn });
    assert.equal(body.hidden, false); assert.equal(m.fxRowOpen('zz-row'), true);
    onClick({ target: { closest: () => null } });   // 딴 곳 클릭 = 무시
  } finally { globalThis.document = saved; delete globalThis.__fxRowWired; }
});
