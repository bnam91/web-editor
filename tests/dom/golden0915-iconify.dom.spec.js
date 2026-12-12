/* golden0915-iconify — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 21 iconify
 *   ★정답 = ctgt/21.tsv(161f4df5) Component 줄 9 그대로 · 라벨 = LABEL-DISAMBIG-0915-EN · X-RULING · ★지금 앱엔 빨강이 맞다(시험 먼저 · 앱 손 0)
 *   판정 대기(단언 안 함): icn-open-modal-btn(Library 둘째 교체) 걷기 · 상태 option 영어 낱말(E 짐작 — 한글 0 만 잰다). */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul, inlineLit } = require('./_golden0915-s0fill.js');

const S = expect.soft;

test('G21-a Content Icon 줄 끝 슬롯 둘 · Library 절(Category ＋ · 갤러리 · 저장 끝 슬롯) · 인라인 px/hex 0', async ({ page }) => {
  await openPanel(page, { make: "window.addIconifyBlock('', '', 64)", pick: '.icon-block', show: 'showIconifyProperties' });
  S(await compOrder(page), '★ctgt 21 · Component 탭 절 = Content → Library').toEqual(['content', 'special:Library']);
  S(await hangul(page), '★보이는 줄 라벨·단추·값·자리 글 한글 0').toEqual([]);
  const ids = ['icn-name-label', 'icn-replace-btn', 'icn-svg-file-btn', 'icn-preset-cat', 'icn-preset-new-cat-btn', 'icn-preset-newcat-input', 'icn-preset-newcat-cancel',
    'icn-preset-grid', 'icn-preset-save-btn', 'icn-preset-save-input', 'icn-preset-save-cancel'];
  const f = await facts(page, ids);
  for (const id of ids) S(f[id].has, `★21 ${id} 있음(id 그대로)`).toBe(true);
  // 21:2·3·4 Content — Icon 줄
  for (const [id, name] of [['icn-replace-btn', 'Choose icon'], ['icn-svg-file-btn', 'Choose file']]) {   // ★V W7(WORDS-SAME-ACTION-RULING · Upload file → Choose file · ctgt 21 a473d87b)
    S(f[id].sec, `★21 ${id} 절 = content`).toBe('content');
    S(f[id].label, `★21 ${id} 줄 라벨 «Icon»`).toBe('Icon');
    S(f[id].endSlot, `★21 ${id} 끝 슬롯`).toBe(true);
    S(f[id].name, `★21 ${id} 끝 슬롯 이름`).toBe(name);
    if (id !== 'icn-svg-file-btn') S([f[id].text, f[id].svg], `★21 ${id} 글 0 · 아이콘`).toEqual(['', true]);
    else S(f[id].text, '★21:3 icn-svg-file-btn 아이콘 단추 = 글 0(지디 ①)').toBe('');   // 그림(svg) = 아래 fixme
  }
  S(f['icn-replace-btn'].rowKey === f['icn-svg-file-btn'].rowKey && f['icn-name-label'].rowKey === f['icn-replace-btn'].rowKey, '★21:2~4 셋이 한 줄(Icon)').toBe(true);
  S(inlineLit(f['icn-name-label'].style), '★21:4 보기 글 인라인 px·hex 0(P10 · 토큰)').toBe(false);
  // 21:5~10 Library
  const lib = ids.slice(3);
  for (const id of lib) S(f[id].sec, `★21 ${id} 절 = special:Library`).toBe('special:Library');
  S(f['icn-preset-cat'].label, '★21:5 줄 라벨 «Category»').toBe('Category');
  S(f['icn-preset-cat'].cls, '★21:5 class prop-select(드롭다운 부품)').toMatch(/\bprop-select\b/);
  S(inlineLit(f['icn-preset-cat'].style), '★21:5 인라인 px 0').toBe(false);
  const catOpts = f['icn-preset-cat'].options || [];   // 웹 판 = 앱 상태 글 하나(옛 «(앱에서만)» · «로딩중...» · «(불러오기 실패)»)
  S(catOpts.filter((o) => /[가-힣]/.test(o)), '★21:5 값 한글 0(네갭 P13-REMAIN)').toEqual([]);
  if (catOpts.length === 1) S(['(Desktop app only)', 'Loading…', '(Load failed)'], '★21:5 상태 글 영어(ctgt 21 «값 낱말» · 짐작)').toContain(catOpts[0]);
  const nc = f['icn-preset-new-cat-btn'];
  S(nc.inHead, '★21:6 Library 머리 ＋(secAdd)').toBe(true);
  S(nc.cls, '★21:6 secAdd 꼴(.prop-sec-add)').toMatch(/\bprop-sec-add\b/);
  S([nc.text, nc.svg, nc.name], '★21:6 글자 ＋ 0 · 아이콘 · title «Add category»').toEqual(['', true, 'Add category']);
  S(f['icn-preset-newcat-input'].placeholder, '★21:7 자리 글 «New category name»').toBe('New category name');
  S(f['icn-preset-newcat-input'].label, '★21:7 줄 라벨 «Category»').toBe('Category');
  for (const id of ['icn-preset-newcat-cancel', 'icn-preset-save-cancel']) {
    S([f[id].endSlot, f[id].name, f[id].text, f[id].svg], `★21 ${id} 끝 슬롯 ✕ · 이름 «Cancel» · 글 0`).toEqual([true, 'Cancel', '', true]);
  }
  S(inlineLit(f['icn-preset-grid'].style), '★21:8 갤러리 인라인 px 0(토큰)').toBe(false);
  S(f['icn-preset-grid'].label, '★21:8 줄 라벨 «Library»(ctgt 11 열 · 낱말 = 지디 판정 거리 · 바뀌면 같이 · f4 검토 ①)').toBe('Library');
  const sv = f['icn-preset-save-btn'];
  S([sv.label, sv.endSlot, sv.name, sv.text], '★21:9 Library 줄 끝 슬롯 «Save to library» · 글 0').toEqual(['Library', true, 'Save to library', '']);
  S(f['icn-preset-save-input'].placeholder, '★21:10 자리 글 «Name»').toBe('Name');
  S(f['icn-preset-save-input'].label, '★21:10 줄 라벨 «Name»').toBe('Name');
  const order = ['icn-preset-cat', 'icn-preset-newcat-input', 'icn-preset-grid', 'icn-preset-save-btn'].map((id) => f[id].rowIdx);
  S(order.every((v, i) => i === 0 || v > order[i - 1]), `★21 Library 줄 차례 1 구조 → 2 → 3 → 7 동작 (${order})`).toBe(true);
  for (const id of ids) S(inlineLit(f[id].style), `★21 ${id} 인라인 px·hex 0`).toBe(false);
});

/* ★판정 대기(지디 ① 07:0x) — 21:3 icn-svg-file-btn 그림: 정본 아이콘 없음 → 새 svg 0 · NEW-ICON-ASK-0915 #12(파일 불러오기) 현빈 답 대기 → 답 나면 fixme 걷음 */
test.fixme('G21-b [NEW-ICON-ASK-0915 #12 · 현빈 답 대기] icn-svg-file-btn 끝 슬롯 그림', async ({ page }) => {
  await openPanel(page, { make: "window.addIconifyBlock('', '', 64)", pick: '.icon-block', show: 'showIconifyProperties' });
  const x = (await facts(page, ['icn-svg-file-btn']))['icn-svg-file-btn'];
  S(x.svg, '★21:3 icn-svg-file-btn 그림(NEW-ICON-ASK #12)').toBe(true);
});
