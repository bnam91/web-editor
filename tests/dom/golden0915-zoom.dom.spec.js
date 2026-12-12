/* golden0915-zoom — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 68 zoom
 *   ★정답 = ctgt/68.tsv(3216c89c) Component 줄 4 그대로 · 라벨 = LABEL-DISAMBIG-0915-EN §3 · §4 · ★지금 앱엔 빨강이 맞다(시험 먼저 · 앱 손 0)
 *   판정 대기(단언 안 함): 드롭존 글 영어 낱말(E 짐작) · ★지디 판정 ②(07:0x): Handles 줄 = 블럭 이름 절 «Zoom» 하나(블럭 고유 절 = 블럭 이름 · 7 줄 넘지 않으면 하위 절 0 · P8 법) → 단언 박음. */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul, inlineLit } = require('./_golden0915-s0fill.js');

const OPEN = { make: 'window.addZoomBlock()', pick: '.zoom-block', show: 'showZoomProperties' };
const S = expect.soft;
const PX1 = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

test('G68-a 그림 없음 — Type 띠 Shape · Content Image(드롭존 예외 · 끝 슬롯 Choose image) · Zoom 절 Handles ↺ 흐림+까닭', async ({ page }) => {
  await openPanel(page, OPEN);
  S(await compOrder(page), '★ctgt 68 · Component 탭 절 = Type 띠 → Content → Zoom(지디 ② · 블럭 이름 절)').toEqual(['kind', 'content', 'special:Zoom']);
  S(await hangul(page), '★보이는 줄 라벨·단추·값 한글 0').toEqual([]);
  const f = await facts(page, ['zm-shape', 'zm-img-drop', 'zm-img-btn', 'zm-ab-reset']);
  const sh = f['zm-shape'];
  S([sh.has, sh.sec, sh.label], '★68:2 zm-shape · kind · 줄 라벨 «Shape»').toEqual([true, 'kind', 'Shape']);
  S(sh.options, '★68:2 값(§3)').toEqual(['Rectangle', 'Circle', 'Square', 'A4 portrait']);
  S(inlineLit(sh.style), '★68:2 인라인 style 걷음').toBe(false);
  const bt = f['zm-img-btn'];
  S([bt.has, bt.sec, bt.label], '★68:3 zm-img-btn · content · 줄 라벨 «Image»').toEqual([true, 'content', 'Image']);
  S([bt.endSlot, bt.name, bt.text, bt.svg], '★68:3 끝 슬롯 «Choose image» · 글 0').toEqual([true, 'Choose image', '', true]);
  S(/width\s*:\s*100%/.test(bt.style), '★68:3 인라인 width 걷음').toBe(false);
  const dz = f['zm-img-drop'];
  S([dz.has, dz.sec], '★68:4 드롭존 남김(예외 · 기능 지킴)').toEqual([true, 'content']);
  S(inlineLit(dz.style), '★68:4 드롭존 인라인 px·hex 0(토큰)').toBe(false);
  const rs = f['zm-ab-reset'];
  S([rs.has, rs.sec, rs.label], '★68:5 zm-ab-reset · special:Zoom(지디 ②) · 줄 라벨 «Handles»').toEqual([true, 'special:Zoom', 'Handles']);
  S([rs.endSlot, rs.text, rs.svg], '★68:5 ↺ 끝 슬롯 · 글 0').toEqual([true, '', true]);
  S(rs.name, '★68:5 이름 «Reset handles»(aria-label · title = 까닭)').toBe('Reset handles');
  S([rs.ariaDisabled, rs.nativeDisabled, rs.title.length > 0], '★68:5 자동일 때 막힘 = aria-disabled + 까닭 title · native disabled 0').toEqual(['true', false, true]);
  S(/opacity/.test(rs.style), '★68:5 인라인 opacity 걷음(공용 흐림 css)').toBe(false);
});

test('G68-b 그림 있음 — 같은 Image 줄 끝 슬롯 «Remove image»(− 아이콘)', async ({ page }) => {
  await openPanel(page, { ...OPEN, prep: `b.dataset.imgSrc = '${PX1}';` });
  S(await hangul(page), '★보이는 한글 0').toEqual([]);
  const f = await facts(page, ['zm-img-btn', 'zm-img-clear']);
  const cl = f['zm-img-clear'];
  S([cl.has, cl.sec, cl.label], '★68:4 zm-img-clear · content · 줄 라벨 «Image»').toEqual([true, 'content', 'Image']);
  S([cl.endSlot, cl.name, cl.text, cl.svg], '★68:4 끝 슬롯 «Remove image» · 글 0').toEqual([true, 'Remove image', '', true]);
  S([cl.title, cl.name], '★68:4 빼기 = imgPickRow 끝 슬롯 − · title «Remove» · aria «Remove image»').toEqual(['Remove', 'Remove image']);   // ★V 기대 바뀜(지디 18:5x S1c 꼴 · 옛 .danger 글 단추)
  S(cl.rowKey === f['zm-img-btn'].rowKey, '★68:3·4 고르기 · 빼기 한 줄').toBe(true);
});

