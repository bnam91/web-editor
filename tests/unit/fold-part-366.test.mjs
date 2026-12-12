/* fold-part-366.test.mjs — 366 ⑯ 공용 접기 부품(탑 판정 · A·L·P·T 네 갈래 공용 · 탑-pos L 첫 커밋)
 *   sec(key, html, { fold: 'open' | 'closed' }) → 절 머리 끝 접기 토글(_helpers foldToggleHTML · 앱 Template·Export 머리 토글 꼴) · 처음 상태 = 인자 · 저장 0
 *   F1 [지킴] fold 안 넘김 = sec 객체에 fold 키 0 · buildPanelHTML 바이트 = 옛 꼴(접기 마크업 0 · hidden 0)
 *   F2 fold 'closed' = 머리 끝 토글 aria-expanded=false · 몸 hidden · 'open' = true · hidden 0 · 토글 = 그 절 상자 id 를 가리킴
 *   F3 Layout 묶음(size·layout·padding) = 머리 하나에 토글 하나 · 몸 여럿(prop-sec-part)을 같이 hidden
 *   F4 이상한 값('yes' · true) = 옛 꼴(옵트인은 두 낱말만)
 * 실행: node --test tests/unit/fold-part-366.test.mjs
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
const P = vm.runInNewContext(`${strip(rd('_helpers.js'))}\n;\n${strip(rd('_section-spec.js'))}\n;\n${strip(rd('_panel-frame.js'))}\n({ sec, buildPanelHTML, foldToggleHTML })`, { console, propPanel: { innerHTML: '' } });

test('F1 [지킴] fold 안 넘김 = 옛 꼴(fold 키 0 · 접기 마크업 0)', () => {
  const s = P.sec('position', '<i>p</i>');
  assert.equal('fold' in s, false, 'sec 객체에 fold 키 0');
  const h = P.buildPanelHTML({ sections: [s, P.sec('size', '<i>s</i>'), P.sec('padding', '<i>d</i>')] });
  assert.equal(/data-fold-for|ui-fold/.test(h), false, '접기 마크업 0');
  assert.equal(/ hidden[ >]/.test(h), false, 'hidden 0');
});

test('F2 fold closed/open = 머리 끝 토글 · 처음 상태 = 인자', () => {
  const c = P.buildPanelHTML({ sections: [P.sec('position', '<i>p</i>', { fold: 'closed' })] });
  assert.match(c, /<button type="button" class="prop-chain-btn ui-fold" data-part="end-slot" data-fold-for="psec-position" data-fold-title="Position" aria-expanded="false" aria-label="Expand position" title="Expand">/);
  assert.match(c, /<div class="prop-sec-body" id="psec-position-body" hidden>/, '접힘 = 몸 hidden');
  assert.match(c, /ui-fold[^]*?<\/button>\s*<\/div>\s*<div class="prop-sec-body"/, '토글 = 머리 맨 끝');
  const o = P.buildPanelHTML({ sections: [P.sec('position', '<i>p</i>', { fold: 'open' })] });
  assert.match(o, /aria-expanded="true" aria-label="Collapse position" title="Collapse"/);   // ★기대 바뀜(S1-add ③ · 지디): 접기 aria 동사+대상 · title 짧은 동사
  assert.match(o, /<div class="prop-sec-body" id="psec-position-body">/, '펼침 = hidden 0');
});

test('F3 Layout 묶음 = 머리 하나 · 토글 하나 · 몸 여럿 같이', () => {
  const h = P.buildPanelHTML({ sections: [P.sec('size', '<i>s</i>', { fold: 'closed' }), P.sec('layout', '<i>l</i>'), P.sec('padding', '<i>d</i>')] });
  assert.equal((h.match(/ui-fold/g) || []).length, 1, '토글 하나');
  assert.match(h, /data-fold-for="psec-size-group" data-fold-title="Layout"/, '묶음 상자를 가리킴');
  assert.equal((h.match(/class="prop-section prop-sec-part"[^>]* hidden>/g) || []).length, 3, '몸 셋 다 hidden');
});

test('F4 이상한 값 = 옛 꼴', () => {
  for (const v of ['yes', true, 1]) {
    const s = P.sec('position', '<i>p</i>', { fold: v });
    assert.equal('fold' in s, false, String(v));
  }
});
