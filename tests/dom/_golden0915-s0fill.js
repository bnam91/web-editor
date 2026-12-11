/* _golden0915-s0fill — 0.9.15 목표 패널 정답지(B · 지디 06:0x) 공용 읽개 · R3 s0fill 블럭(20·21·33·67·68·69)
 *   ★정답지 = ctgt/<번호>.tsv 의 Component 줄 그대로(절 차례 · 영어 라벨 · 칸 id · 끝 슬롯 · 흐림+까닭) — 지금 앱(0.9.14)엔 빨강이 맞다(시험 먼저).
 *   읽기만: 블럭 하나 깔고 패널 열고 Component 탭 → 칸마다 사실(facts) · 절 차례(compOrder) · 보이는 한글(hangul).
 *   단언은 spec 쪽 expect.soft(빨강 목록 한 번에). */
'use strict';
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

/** make = 섹션 안에서 블럭을 만드는 식(글) · pick = 새 블럭 셀렉터 · show = 패널 여는 window 함수 이름 · prep(b) = 패널 전 상태 식(글 · 선택) */
async function openPanel(page, { make, pick, show, prep = '' }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, pick, show, prep }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
    await (0, eval)(make);
    const b = [...document.querySelectorAll('#canvas ' + pick)].pop();
    if (!b) throw new Error('새 블럭 없음: ' + pick);
    b.id = 'g15B';
    if (prep) (0, eval)(`(function (b) { ${prep} })`)(b);
    window.deselectAll?.(); window[show](b);
  }, { make, pick, show, prep });
  await rpTab(page, 'component');
  return errs;
}

/** Component 탭 절 차례 = ['kind', 'content', 'special:Line', …] (rpTabFor 와 같은 가름: content · kind · special(GIF·Layout Guide 뺌)) */
const compOrder = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((s) => {
  const k = s.dataset.sec, t = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '';
  if (k === 'content' || k === 'kind') return k;
  if (k === 'special' && t !== 'GIF' && t !== 'Layout Guide') return 'special:' + t;
  return null;
}).filter(Boolean));

/** 칸 id 마다 사실 — 없으면 { has: false } */
const facts = (page, ids) => page.evaluate((ids) => {
  const out = {};
  for (const id of ids) {
    const e = document.getElementById(id);
    if (!e) { out[id] = { has: false }; continue; }
    const s = e.closest('.prop-section[data-sec]');
    const sk = s ? (s.dataset.sec === 'special' ? 'special:' + (s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '') : s.dataset.sec) : null;
    const row = e.closest('.prop-row');
    const rows = s ? [...s.querySelectorAll('.prop-row')] : [];
    out[id] = {
      has: true, tag: e.tagName.toLowerCase(), cls: e.className && typeof e.className === 'string' ? e.className : '',
      sec: sk, inHead: !!e.closest('.prop-sec-head'),
      label: row?.querySelector('.prop-label:not(#icn-name-label)')?.textContent.trim() ?? null,   // ★f4 검토 ③: :not([id]) 은 id 단 진짜 줄 라벨을 놓침 → 보기 글 하나만 뺌
      checkLabel: e.closest('.ui-check')?.querySelector('.ui-check-label')?.textContent.trim() ?? null,
      rowIdx: row ? rows.indexOf(row) : -1, rowKey: row ? (row.id || rows.indexOf(row)) : null,
      endSlot: e.dataset.part === 'end-slot',
      name: (e.getAttribute('aria-label') || e.getAttribute('title') || '').trim(),
      title: (e.getAttribute('title') || '').trim(),
      text: e.textContent.replace(/\s+/g, ' ').trim(),
      svg: !!e.querySelector('svg'),
      ariaDisabled: e.getAttribute('aria-disabled'), nativeDisabled: e.disabled === true,
      style: e.getAttribute('style') || '',
      placeholder: e.getAttribute('placeholder'),
      options: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null,
      btns: [...e.querySelectorAll('button')].map((x) => ({ id: x.id, text: x.textContent.replace(/\s+/g, ' ').trim(), name: (x.getAttribute('aria-label') || x.getAttribute('title') || '').trim(), svg: !!x.querySelector('svg') })),
    };
  }
  return out;
}, ids);

/** Component 탭 절 안 «보이는» 한글: 줄 라벨 · 절 제목 · 단추 글 · 골라진 option · 자리 글 (title·aria = 안 보임 → 뺌) */
const hangul = (page) => page.evaluate(() => {
  const H = /[가-힣]/, out = [];
  const comp = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => {
    const k = s.dataset.sec, t = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return k === 'content' || k === 'kind' || (k === 'special' && t !== 'GIF' && t !== 'Layout Guide');
  });
  for (const s of comp) {
    for (const e of s.querySelectorAll('.prop-label, .prop-sec-title-text, button, input[placeholder]')) {   // ★f4 검토 ③: 보기 글(icn-name-label = 아이콘 이름 값)도 보이는 글이라 같이 셈
      const t = e.matches('input') ? e.placeholder : e.textContent.replace(/\s+/g, ' ').trim();
      if (H.test(t)) out.push(`${s.dataset.sec}: ${e.id ? '#' + e.id : e.className || e.tagName} «${t}»`);
    }
    for (const sel of s.querySelectorAll('select')) {
      const o = sel.options[sel.selectedIndex]; if (o && H.test(o.textContent)) out.push(`${s.dataset.sec}: #${sel.id} option «${o.textContent.trim()}»`);
    }
  }
  return out;
});

/** 인라인 px·hex(P10 · 토큰으로) */
const inlineLit = (style) => /\d+(\.\d+)?px|#[0-9a-fA-F]{3,8}\b|opacity\s*:/.test(style);

module.exports = { openPanel, compOrder, facts, hangul, inlineLit };
