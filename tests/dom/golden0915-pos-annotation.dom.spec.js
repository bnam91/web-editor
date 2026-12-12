/* golden0915-pos-annotation.dom.spec.js — 0.9.15 Component 목표 패널 정답지(pos · 지디 B 261212 · 탑 GO) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/annotation.tsv Component 줄 9(md5 2b3811ba · 값 낱말 3·6 · 줄 라벨 3 Image(Z19) · 6 Dash(보이는 글) · Dash length(title/aria) — 지디 261213 01:0x 판정)
 *   라벨 = ctgt 11 열(Preset Z18 · Image · End size L38 · End rotation L39 · Label X·Label Y L37) · 되돌리기 둘 = 숫자 슬롯 끝 슬롯 ↺ title «Reset to auto»(NEW-ICON reset · 지디 OK 261212)
 *   annotation = 로스터 밖 블럭(SECTION_BLOCK_TYPE_SEL 밖) → panel-section-gate MANUAL 과 같은 공용 생성기(makeAnnotationBlock) + showAnnotationProperties 로 패널 엶
 *   공용 = _golden0915.js(f4 20b14e289 바이트 그대로) — 도우미 새로 0 */
const { goldenBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const ADD = "(() => { const a = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'GATE' }); [...document.querySelectorAll('#canvas .section-block')].pop().appendChild(a); })()";
const open = (mode) => async (page) => {
  await page.evaluate(() => { window.deselectAll?.(); window.showAnnotationProperties(window.__ccT); });
  /* ★마른 판(B 06:44) [전제] 빨 3 고침: goldenBlock 은 pre 뒤에 Component 탭으로 감 → 글/그림 세그(content = Component 탭)를 누르기 전 그 탭으로 */
  if (mode) { await rpTab(page, 'component'); await page.locator(`#annot-label-mode-group [data-mode="${mode}"]`).click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); }
};
const BORDER = { key: 'special', title: 'Label Stroke' }   /* PREBAKE 261212: X19 Border 낱말 0 → ctgt annotation 7d6e29fa */, ENDS = { key: 'special', title: 'Endpoints' }, OFFS = { key: 'special', title: 'Label Offset' };

/* 글 라벨(기본 꼴) — ctgt 2·3·5~10 */
goldenBlock('annotation', { add: ADD, cls: 'annotation-block', blockTitle: 'Annotation', pre: open(null),
  rows: [
    { line: 2, f: 'annot-preset-select', sec: { key: 'kind' }, ord: 1, ids: ['annot-preset-select'], labels: ['Preset'], endSlot: false, dim: false, parity: false },
    { line: 3, f: 'annot-label-mode-group(Text · Image)', sec: { key: 'content' }, ord: 1, ids: ['annot-label-mode-group'], labels: ['Image'], endSlot: false, dim: false, parity: false,
      vis: [{ sel: '#annot-label-mode-group [data-mode]', min: 2 }] },
    /* 5 = 표준 Stroke 조각 — 줄 라벨 = Design Stroke 부품 낱말 그대로 따라감(LABEL-DISAMBIG-0915-EN §2 :89 · 부품 손 0) → 라벨 단언 0 · 칸·절만 */
    { line: 5, f: 'annot-lb-on · annot-label-border-{color,hex,alpha} · annot-border-w-num · annot-lb-more', sec: BORDER, ord: 2, ids: ['annot-lb-on', 'annot-border-w-num'], labels: [], endSlot: false, dim: false, parity: false },
    /* 6 = 선 꼴 팝오버(열어야 보임 · id 없는 칸) — 목표 꼴 «막힘 = aria-disabled + 까닭만» = 팝오버 여는 손 정해지면 켬 */
    { line: 6, f: '선 꼴 팝오버(점선 길이·간격·Miter 각도 · 꼭짓점 단추)', sec: BORDER, ord: 2, ids: [], labels: [], endSlot: false, dim: true, parity: true },
    /* 7 = 끝 모양 격자 8(그림 지킴) · 줄 라벨 «End shape»(V26 P12 G · L38·L39 짝 · ctgt annotation 11 열) · P14 id 채움 annot-shape-<key> · pipe·slash title «Bar»·«Slash»(지디 OK) */
    { line: 7, f: '#annot-shape-group 단추 8(circle·glow·square·triangle·arrowhead·pipe·slash·none)', sec: ENDS, ord: 2,
      ids: ['annot-shape-circle', 'annot-shape-glow', 'annot-shape-square', 'annot-shape-triangle', 'annot-shape-arrowhead', 'annot-shape-pipe', 'annot-shape-slash', 'annot-shape-none'],
      labels: ['End shape'], title: 'Bar', endSlot: false, dim: false, parity: false, vis: [{ sel: '#annot-shape-group .prop-align-btn', min: 8 }] },
    { line: 8, f: 'annot-anchor-size-num', sec: ENDS, ord: 4, ids: ['annot-anchor-size-num'], labels: ['End size'], endSlot: false, dim: false, parity: false },
    { line: 9, f: 'annot-anchor-rot-num · annot-anchor-rot-reset(끝 슬롯 ↺)', sec: ENDS, ord: 4, ids: ['annot-anchor-rot-num', 'annot-anchor-rot-reset'], labels: ['End rotation'], title: 'Reset to auto', endSlot: true, dim: false, parity: false },
    { line: 10, f: 'annot-label-dx · annot-label-dy · annot-label-reset(끝 슬롯 ↺)', sec: OFFS, ord: 6, ids: ['annot-label-dx', 'annot-label-dy', 'annot-label-reset'], labels: ['Label X', 'Label Y'], title: 'Reset to auto', endSlot: true, dim: false, parity: false },
  ] });

/* 그림 라벨 꼴(Image 고름 뒤에만 보이는 줄) — ctgt 4 */
goldenBlock('annotation(image)', { add: ADD, cls: 'annotation-block', blockTitle: 'Annotation', pre: open('image'),
  rows: [
    { line: 4, f: 'annot-label-img-pick · annot-label-img-del(S1c imgPickRow · 빈 장면 · ID-MAP-S1C-pos 45b2ab8a)', sec: { key: 'content' }, ord: 1, ids: ['annot-label-img-pick', 'annot-label-img-del'], labels: ['Image'], endSlot: true, dim: false, parity: false },
  ] });

/* ★값 낱말(네갭 census-gate 7 판 P13 남은 줄 · P13-REMAIN-네갭-0915 2e2fa2d1 · ctgt annotation 3·6 11 열 «값 «옛 → 새»» · 빼기 0)
 *   3 = 글/그림 세그 이름 «Text · Image»(§6 radial center 법) · 6 = 선 꼴 팝오버(Design Stroke 공용 부품 strokePopHTML) 낱말 = Style · Dash(보이는 글 · title/aria = Dash length · 지디 01:0x) · Gap · Miter angle · Dash cap · Join
 *   + 끝 None·Square·Round(§6 Design Stroke cap) · 꼭짓점 Miter·Bevel·Round — ★Dash cap·Join·Miter·Bevel = 짐작(f6 다섯째 묶음 지디) · 공용 부품이라 Design Stroke 와 한 벌 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const HAN = /[가-힣]/;
const openAnn = async (page) => { const errs = await openBlock(page, ADD, 'annotation-block'); await open(null)(page); await rpTab(page, 'component'); return errs; };

test('V3 annotation ctgt:3 값 — 글/그림 세그 이름 = Text · Image(한글 0)', async ({ page }) => {
  const errs = await openAnn(page);
  const names = await page.evaluate(() => [...document.querySelectorAll('#annot-label-mode-group [data-mode]')].map((b) => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent).trim()));
  expect.soft(names, '★#annot-label-mode-group 단추 이름(aria·title·글) = Text · Image').toEqual(['Text', 'Image']);
  expect.soft(names.filter((x) => HAN.test(x)), '★세그 이름 한글 0(P13)').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('V6 annotation ctgt:6 값 — 선 꼴 팝오버 낱말 = Design Stroke 영어(Style·Dash(aria Dash length)·Gap·Miter angle·Dash cap·Join · None·Square·Round · Miter·Bevel·Round)', async ({ page }) => {
  const errs = await openAnn(page);
  await page.locator('#annot-lb-more').click();
  await expect(page.locator('#annot-lb-pop'), '[전제] 팝오버 열림').toBeVisible();
  const got = await page.evaluate(() => { const p = document.getElementById('annot-lb-pop');
    const names = (f) => [...p.querySelectorAll(`.ui-stroke-pop-btns[data-field="${f}"] button`)].map((b) => (b.getAttribute('aria-label') || b.textContent).trim());
    const di = p.querySelector('[data-field="stroke-dash"] input');
    return { labels: [...p.querySelectorAll('.prop-label')].map((e) => e.textContent.trim()), cap: names('stroke-cap'), join: names('stroke-join'), dash: di && { aria: di.getAttribute('aria-label'), title: di.getAttribute('title'), off: di.getAttribute('aria-disabled') === 'true' } }; });
  for (const l of ['Style', 'Dash', 'Gap', 'Miter angle', 'Dash cap', 'Join']) expect.soft(got.labels, `★팝오버 줄 라벨 «${l}»(지금: ${got.labels.join(' / ')})`).toContain(l);
  expect.soft(got.dash?.aria, '★Dash 칸 aria = Dash length(보이는 글 Dash · 지디 01:0x)').toBe('Dash length');
  if (!got.dash?.off) expect.soft([null, 'Dash length'], '★Dash 칸 title = 없음 또는 Dash length(막힘이면 title = 까닭이라 셈 밖)').toContain(got.dash?.title ?? null);
  expect.soft(got.cap, '★점선 끝 단추 이름 = None · Square · Round(§6 Design Stroke cap)').toEqual(['None', 'Square', 'Round']);
  expect.soft(got.join, '★꼭짓점 단추 이름 = Miter · Bevel · Round(짐작 · Figma)').toEqual(['Miter', 'Bevel', 'Round']);
  expect.soft([...got.labels, ...got.cap, ...got.join].filter((x) => HAN.test(x)), '★팝오버 보이는 낱말 한글 0(P13)').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* W7·W8 + S1c 부품 꼴(9529f6d72 _img-pick.js imgPickRowHTML · prefix annot-label · id = 부품 꼴 정본 지디 18:3x · ctgt annotation:4 73b3cca7 · ID-MAP-S1C-pos 45b2ab8a)
 *   빈 = pick(title Choose · aria Choose image) + − 막힘(aria-disabled · title No image · aria Remove image) · 있음 = ⇄ swap(title Replace · aria Replace image) + −(title Remove · aria Remove image) */
const IMG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const nameOf = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(id);
  return [id, e && { title: e.getAttribute('title'), aria: e.getAttribute('aria-label'), off: e.getAttribute('aria-disabled') === 'true', dis: e.disabled === true }]; })), ids);
test('V4 annotation ctgt:4 빈 장면 — pick «Choose image» · − 막힘(No image) (W7·W8 · S1c)', async ({ page }) => {
  const errs = await openAnn(page);
  await page.locator('#annot-label-mode-group [data-mode="image"]').click();
  await expect(page.locator('#annot-label-mode-group [data-mode="image"]'), '[전제] 그림 모드 눌림').toBeVisible();
  const g = await nameOf(page, ['annot-label-img-pick', 'annot-label-img-del']);
  expect.soft(g['annot-label-img-pick'], '★#annot-label-img-pick = title Choose · aria Choose image').toMatchObject({ title: 'Choose', aria: 'Choose image' });
  expect.soft(g['annot-label-img-del'], '★#annot-label-img-del 빈 = 막힘(aria-disabled · native disabled 0) · title No image · aria Remove image').toMatchObject({ title: 'No image', aria: 'Remove image', off: true, dis: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('V4b annotation ctgt:4 그림 있음 — ⇄ Replace · − Remove (W8 · S1c)', async ({ page }) => {
  const ADD_IMG = ADD.replace("text: 'GATE' }", `text: 'GATE', labelMode: 'image', labelImageSrc: '${IMG1}' }`);
  expect(ADD_IMG, '[전제] ADD 꼴 그대로(그림 opts 붙음)').not.toBe(ADD);
  const errs = await openBlock(page, ADD_IMG, 'annotation-block'); await open(null)(page); await rpTab(page, 'component');
  expect(await page.evaluate(() => window.__ccT?.dataset.labelImageSrc?.length > 0), '[전제] 주석에 그림 듦').toBe(true);
  const g = await nameOf(page, ['annot-label-img-swap', 'annot-label-img-del']);
  expect.soft(g['annot-label-img-swap'], '★#annot-label-img-swap = title Replace · aria Replace image').toMatchObject({ title: 'Replace', aria: 'Replace image' });
  expect.soft(g['annot-label-img-del'], '★#annot-label-img-del = title Remove · aria Remove image · 막힘 0').toMatchObject({ title: 'Remove', aria: 'Remove image', off: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
