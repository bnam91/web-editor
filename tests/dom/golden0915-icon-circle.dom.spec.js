/* golden0915-icon-circle — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 20 icon-circle
 *   ★정답 = 아이맥 ~/Downloads/goditor-0915-comp/ctgt/20.tsv(48f147e5) Component 줄 5 그대로 · 라벨 = LABEL-DISAMBIG-0915-EN(a5fde7ea) · X-RULING(eb754e66)
 *   ★지금 앱(0.9.14 · 바탕 c249b77b9)엔 빨강이 맞다 — 시험 먼저 · 앱 손 0 · 0.9.15 앱 손(LANE-IMPL-s0fill-0915 §2)이 초록으로 만든다.
 *   판정 대기 줄(ctgt 13 열)은 단언 안 함. */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul } = require('./_golden0915-s0fill.js');

const OPEN = { make: 'window.addIconCircleBlock()', pick: '.icon-circle-block', show: 'showIconCircleProperties' };
const S = expect.soft;

test('G20-a 그림 없음 — Content 한 절 · Image 줄 끝 슬롯 «Choose image» · Clip content · Add block…', async ({ page }) => {
  await openPanel(page, OPEN);
  S(await compOrder(page), '★ctgt 20 · Component 탭 절 = Content 하나').toEqual(['content']);
  S(await hangul(page), '★보이는 줄 라벨·단추·값 한글 0(현빈 14866 ⓐ)').toEqual([]);
  const f = await facts(page, ['icb-upload-btn', 'icb-clip-toggle', 'icb-kid-add-kind']);
  const up = f['icb-upload-btn'];
  S(up.has, '★20:2 icb-upload-btn 있음').toBe(true);
  S(up.sec, '★20:2 절 = content').toBe('content');
  S(up.label, '★20:2 줄 라벨 «Image»(X1)').toBe('Image');
  S(up.endSlot, '★20:2 끝 슬롯(data-part=end-slot · P2)').toBe(true);
  S(up.name, '★20:2 끝 슬롯 이름 «Choose image»').toBe('Choose image');
  S([up.text, up.svg], '★20:2 글 0 · 아이콘').toEqual(['', true]);
  S(up.cls, '★20:2 꽉 찬 동작 단추 아님').not.toMatch(/prop-action-btn/);
  const ck = f['icb-clip-toggle'];
  S(ck.checkLabel, '★20:5 체크 라벨 «Clip content»(§3 · Y3)').toBe('Clip content');
  S(ck.rowIdx > up.rowIdx, '★20 줄 차례 1 그림 → 2 꾸밈').toBe(true);
  const kid = f['icb-kid-add-kind'];
  S(kid.has, '★20:6 icb-kid-add-kind 있음(id·option 그대로)').toBe(true);
  S(kid.options?.[0], '★20:6 첫 option «Add block…»').toBe('Add block…');
  S((kid.options || []).filter((o) => /[＋+]/.test(o)), '★20:6 글자 ＋ 0(P11 · 머리 ＋ 아이콘으로)').toEqual([]);
  S(await page.evaluate(() => { const h = document.querySelector('#panel-right .prop-section[data-sec="content"] > .prop-sec-head .prop-sec-add'); return !!h && !!h.querySelector('svg'); }),
    '★20:6 Content 머리 ＋(secAdd · PLUS_ICON_SVG)').toBe(true);
});

test('G20-b 그림 있음 — 같은 Image 줄 끝 슬롯 셋(Replace · Remove .danger · Adjust)', async ({ page }) => {
  await openPanel(page, { ...OPEN, prep: "b.classList.add('has-image');" });
  S(await hangul(page), '★보이는 한글 0').toEqual([]);
  const f = await facts(page, ['icb-replace-btn', 'icb-remove-btn', 'icb-pos-btn']);
  const want = { 'icb-replace-btn': 'Replace image', 'icb-remove-btn': 'Remove image', 'icb-pos-btn': 'Adjust image' };
  for (const [id, name] of Object.entries(want)) {
    const x = f[id];
    S(x.has, `★20 ${id} 있음`).toBe(true);
    S(x.label, `★20 ${id} 줄 라벨 «Image»`).toBe('Image');
    S(x.endSlot, `★20 ${id} 끝 슬롯`).toBe(true);
    S(x.name, `★20 ${id} 끝 슬롯 이름`).toBe(name);
    S([x.text, x.svg], `★20 ${id} 글 0 · 아이콘`).toEqual(['', true]);
  }
  S(new Set(Object.keys(want).map((id) => f[id].rowKey)).size, '★20:3·4 셋이 한 줄(Image)').toBe(1);
  S(f['icb-remove-btn'].cls, '★20:3 빼기 = .danger').toMatch(/\bdanger\b/);
});
