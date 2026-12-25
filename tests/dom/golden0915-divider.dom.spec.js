/* golden0915-divider — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 33 divider
 *   ★정답 = ctgt/33.tsv(e1f487ce) Component 줄 6 그대로 · 라벨 = LABEL-DISAMBIG-0915-EN L1~L3 · §3 · ★지금 앱엔 빨강이 맞다(시험 먼저 · 앱 손 0)
 *   판정 대기(단언 안 함): dvd-dir 꼴(kindRow ↔ 아이콘 세그) · dvd-style dashed 낱말·Tick(값은 한글 0 만 잰다). */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul } = require('./_golden0915.js');

const S = expect.soft;

test('G33-a Type 띠 Direction · Line 절(style → color → weight → length ↺ → align 아이콘) · 슬라이더 0', async ({ page }) => {
  await openPanel(page, { make: 'window.addDividerBlock()', pick: '.divider-block', show: 'showDividerProperties', prep: "b.dataset.lineWidthPct = '50';" });
  S(await compOrder(page), '★ctgt 33 · Component 탭 절 = Type 띠 → Line').toEqual(['kind', 'special:Line']);
  S(await hangul(page), '★보이는 줄 라벨·단추·값 한글 0').toEqual([]);
  const f = await facts(page, ['dvd-dir-group', 'dvd-dir', 'dvd-style', 'dvd-color', 'dvd-weight-number', 'dvd-weight-slider', 'dvd-wpct-number', 'dvd-wpct-slider', 'dvd-wpct-reset', 'dvd-align-group', 'dvd-align-left', 'dvd-align-center', 'dvd-align-right']);
  // 33:2 Type 띠
  const dir = f['dvd-dir-group'].has ? f['dvd-dir-group'] : f['dvd-dir'];
  S(dir.has, '★33:2 #dvd-dir-group 또는 select#dvd-dir 있음').toBe(true);
  S(dir.sec, '★33:2 절 = kind(Type 띠)').toBe('kind');
  S(dir.label, '★33:2 줄 라벨 «Direction»').toBe('Direction');
  const vals = dir.options || dir.btns.map((b) => b.name || b.text);
  S(vals, '★33:2 값 Horizontal · Vertical(앱 글 그대로)').toEqual(['Horizontal', 'Vertical']);
  // 33:3~7 Line
  const want = [['dvd-style', 'Style' /* ★기대 갈음(지디 261225 · 8910 lbl-style 이 이김 · rid #dvd-style section-component-33 · f8): 옛 Line style */], ['dvd-color', 'Line color'], ['dvd-weight-number', 'Line weight'], ['dvd-wpct-number', 'Line length'], ['dvd-align-group', 'Alignment']];   // ★V: Line align → Line alignment(X-RULING Y1) → Alignment(EYE-PRE ③(나) · Line 절 안 앞말 걷음 · 라벨 칸 잘림)
  for (const [id, lab] of want) {
    S(f[id].has, `★33 ${id} 있음`).toBe(true);
    S(f[id].sec, `★33 ${id} 절 = special:Line`).toBe('special:Line');
    S(f[id].label, `★33 ${id} 줄 라벨 «${lab}»`).toBe(lab);
  }
  const idx = want.map(([id]) => f[id].rowIdx);
  S(idx.every((v, i) => i === 0 || v > idx[i - 1]), `★33 줄 차례 2 꾸밈 → 3 색 → 4 크기 → 4 크기 → 5 정렬 (${idx})`).toBe(true);
  S(f['dvd-style'].options?.[0], '★33:4 첫 값 «Solid»(§6 Stroke 값)').toBe('Solid');
  S((f['dvd-style'].options || []).filter((o) => /[가-힣()]/.test(o)), '★33:4 값 한글·괄호 0(«(레일)» 걷음)').toEqual([]);
  S(f['dvd-style'].options, '★33:4 값 낱말 넷(ctgt 33 «값 낱말» · Solid·Dashed·Dotted = §6 · Tick = 짐작 · 네갭 P13-REMAIN)').toEqual(['Solid', 'Dashed', 'Dotted', 'Tick']);
  S([f['dvd-weight-slider'].has, f['dvd-wpct-slider'].has], '★33:5·6 옛 슬라이더 걷음(slotNumber)').toEqual([false, false]);
  S(f['dvd-weight-number'].cls + ' ' + (await page.evaluate(() => document.getElementById('dvd-weight-number')?.closest('.prop-row')?.className || '')), '★33:5 slotNumber(ui-lay-slot-num)').toMatch(/ui-lay-slot-num/);
  const rs = f['dvd-wpct-reset'];
  S(rs.rowKey === f['dvd-wpct-number'].rowKey, '★33:6 ↺ 가 Line length 줄 안(두 줄 → 한 줄)').toBe(true);
  S([rs.endSlot, rs.name, rs.text, rs.svg], '★33:6 ↺ 끝 슬롯 · 이름 «Reset to px» · 글 0').toEqual([true, 'Reset to px', '', true]);
  const al = f['dvd-align-group'];
  S(al.btns.map((b) => [b.id, b.name, b.text, b.svg]), '★33:7 alignBtn(object-h) 셋 · P14 id · title Align left/center/right(★V: T27 · §6 · PREBAKE) · 글 0').toEqual([
    ['dvd-align-left', 'Align left', '', true], ['dvd-align-center', 'Align center', '', true], ['dvd-align-right', 'Align right', '', true]]);
});
