/* std-parts-3-page-asset-frame.dom.spec.js — 409 ③ STD-SECTION-SHARED-PARTS-01 페이지 75 · 에셋 14~19 · 프레임 28 빨강 판(지디 261205 확정 · 쟝).
 *   칸 72 = 설계 md ⑨ 표(sha256 eba2402d21d57a16 · 404 갈림 stdwait-split 그대로) — 상태마다 셈(겹수).
 *   ㉮ P-* 양성대조 = 72 칸이 지금 앱 #panel-right 어딘가에 있음(절 상관없음) → 지금 72 초록 · 앱에 아예 없는 칸 = ③ 대상 아님(지디에게 이름으로 알림)
 *   ㉯ M-* 판정 = 72 칸 전부 #panel-right .prop-section[data-sec=<시안 절>][data-std-form] 안 → 지금 72 빨강(표식 0) · 공용 갈래(탑-pos) + ③ 고침 뒤 초록
 *      실패 글 칸마다 세 갈래: «아예 없음» / «다른 절(지금 앱 절 = x)» / «절 맞고 표식 없음» — 지금 앱 절은 정보로만(⑨ 55/17 = 시안 일 크기 가름 · spec 이 안 따짐)
 *   표식 = data-std-form(속성 · 값 없음 · 탑-pos) · 시안 절 = flyout.js MAPSEC(size·padding·layout → layout · special:Layout Guide → layoutguide) · 마크업 꼴 클래스·줄 구조는 안 물음
 *   ★지디 정정(261205 · 앱 공용 갈래 1c75c1e8b): 시안 절 layout = Layout 머리 하나 아래 몸 셋 .prop-section.prop-sec-part[data-sec=size|layout|padding][data-std-form] 어디든 · «다른 절» = 그 묶음 밖일 때만
 *   ★지디 ⓑ(다): 시안 절 layoutguide = 앱 .prop-section[data-sec-state="special:Layout Guide"](12407 = 탭 가름 · data-sec 이름 규칙 아님 · SECTION_ORDER 손 0)
 *   장면 = check-census 와 같은 추가식(addAssetBlock(kind) · addFrameBlock() · 고른 것 없음 = showPageProperties) · 연 패널 = window.show*Properties
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* [이름, 찾기(css · 글이면 { css, text }), 시안 절] */
const ASSET = [
  ['Width', '#asset-w-number', 'layout'], ['Height', '#asset-h-number', 'layout'], ['비율 사슬', '#asset-ratio', 'layout'],
  ['padx-toggle', '#asset-padx-toggle', 'layout'],   /* ★기대 바뀜(C7 · 현빈 13320 · comp3 519d9a571 · fill 83d746d90 B12): 에셋 «패딩 제외» = 공용 layoutPadExcludeClipHTML(Layout 묶음 Padding 절 · clip-toggle 과 같은 잼 · Clip content 위 · 327 Padding 맨 아래 줄 짝) · 옛 시안 content */ ['칠 더하기', '#asset-fill-add', 'fill'],
  ['clip-toggle', '#asset-clip-toggle', 'layout'] ];   // 지디 ⓐ(가) — ★327 Clip content = Layout 묶음 Padding 맨 아래(Figma 꼴 · 시안 layout_v1.4~1.7 Layout 2군) · ⑨ «appearance» = 327 전 캡처
const ASSET2 = [['checker-tone-on', '#asset-checker-tone-on', 'fill'], ['어드민 계정 단추', '#open-anim-btn', 'gif']]   /* ★기대 바뀜(현빈 12765 Q2) — Export → 표준 GIF 절(std 그대로) */;   // 15~19(14 = 허용 목록 asset-checker-tone · export-sections-only)
const STATES = [
  ['14', 'asset-standard', { asset: 'standard' }, ASSET],
  ['15', 'asset-square', { asset: 'square' }, [...ASSET, ...ASSET2]],
  ['16', 'asset-tall', { asset: 'tall' }, [...ASSET, ...ASSET2]],
  ['17', 'asset-wide', { asset: 'wide' }, [...ASSET, ...ASSET2]],
  ['18', 'asset-object-small', { asset: 'small' }, [...ASSET, ...ASSET2]],
  ['19', 'asset-logo', { asset: 'logo' }, [...ASSET, ...ASSET2]],
  ['28', 'frame', { frame: true }, [
    /* ★기대 바뀜(12777 R9 · 현빈 12311·12829 · 대성 ⓑ) — 잃는 셋(투명도·사이즈·위치) = 28 special «Background» 절(Component · 표식 아님 = content 와 같은 판정)
         · 이미지 줄 둘(라벨 «이미지» · ss-bg-img-btn) 걷음 → 색 칩 고르개 이미지 탭 하나(ss-bg-color data-cp-modes image) = 칸 72 → 71 */
    ['비율 사슬', '#ss-ratio', 'layout'], ['배경 투명도', '#ss-bgopa-num', 'bg28'], ['칩 이미지 탭', '#ss-bg-color[data-cp-modes*="image"]', 'fill'],
    ['bg-img-empty', '#ss-bg-img-empty', 'fill'], ['label:Size', { css: '.prop-label', text: 'Size' }, 'bg28'],
    ['bg-size', '#ss-bg-size', 'bg28'], ['label:Position', { css: '.prop-label', text: 'Position' }, 'bg28'], ['bg-pos-btn', '#ss-bg-pos-btn', 'bg28'],
    ['tpl-folder', '#ss-tpl-folder', 'template'], ['tpl-cat', '#ss-tpl-cat', 'template'], ['컴포넌트 이름', '#ss-tpl-name', 'template'], ['tpl-save-btn', '#ss-tpl-save-btn', 'template'] ]],
  ['75', 'no-selection', { page: true }, [
    ['Gap', '#section-gap-number', 'layout'], ['padx-asset', '#page-padx-asset', 'layout'],   /* ★기대 바뀜(지디 확정 · 현빈 OK live 75 · 12601 «Padding = Design») — f96e6b4d2 의 content 되돌림 · ★기대 바뀜(PAGE-BULK-ALIGN-REMOVE-01 · 현빈 12635) — «가운데 정렬»(page-align-center) 걷음 */
    ['grid-on', '#page-grid-on', 'layoutguide'], ['Opacity(그리드)', '#page-grid-alpha', 'layoutguide'], ['Opacity(패딩 힌트)', '#page-pad-hint-alpha', 'layoutguide'],
    ['label:칼럼', { css: '#page-grid-opts .prop-label', text: 'Columns' }, 'layoutguide'], ['6', '#page-grid-col-presets [data-cols="6"]', 'layoutguide'],
    ['12', '#page-grid-col-presets [data-cols="12"]', 'layoutguide'], ['칼럼 수', '#page-grid-cols', 'layoutguide'],
    ['label:거터', { css: '#page-grid-opts .prop-label', text: 'Gutter' }, 'layoutguide'], ['거터 px', '#page-grid-gut', 'layoutguide'], ['pad-hint-on', '#page-pad-hint-on', 'layoutguide'] ]] ];

test('[전제] 칸 70 = ⑨ 표 72 − 1(12777 R9 28 이미지 줄 둘 → 칩 이미지 탭 하나) − 1(PAGE-BULK-ALIGN-REMOVE-01 75 가운데 정렬 걷음)', () => { expect(STATES.reduce((a, s) => a + s[3].length, 0)).toBe(70); });

async function open(page, how) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate((how) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sS"><div class="section-hitzone"></div><div class="section-inner"></div></div>');
    window.rebindAll?.();
    const S = document.getElementById('sS');
    if (how.page) { window.deselectAll?.(); window.showPageProperties(); return; }
    window.selectSection(S);
    if (how.asset) { window.addAssetBlock(how.asset); const b = [...S.querySelectorAll('.asset-block')].pop(); window.deselectAll?.(); window.showAssetProperties(b); }
    else { window.addFrameBlock(); const b = [...S.querySelectorAll('.frame-block')].pop(); window.deselectAll?.(); window.showFrameProperties(b); }
  }, how);
  return errs;
}

/* 칸마다: 있나 · 지금 앱 절(data-sec · data-sec-state) · 시안 절 + 표식 안인가 — 글 칸은 표식 절 안 것 먼저 고름(남의 같은 글에 안 흔들림) */
const where = (page, items) => page.evaluate((items) => {
  const P = document.getElementById('panel-right');
  const SECS = { layout: ['[data-sec="size"]', '[data-sec="layout"]', '[data-sec="padding"]'], layoutguide: ['[data-sec-state="special:Layout Guide"]'], bg28: ['[data-sec-state="special:Background"]'] };   // bg28 = 12777 R9 28 Background(Component)   // 지디 정정 — Layout 묶음 몸 셋 · Layout Guide = special 절(ⓑ 다)
  return items.map(([name, f, tgt]) => {
    const ks = SECS[tgt] || [`[data-sec="${tgt}"]`];
    const cands = typeof f === 'string' ? [...P.querySelectorAll(f)] : [...P.querySelectorAll(f.css)].filter((e) => e.textContent.trim() === f.text);
    const inStd = (e) => ks.some((k) => !!e.closest(`.prop-section${k}[data-std-form]`));
    const e = cands.find(inStd) || cands[0];
    if (!e) return { name, tgt, has: false };
    const s = e.closest('.prop-section[data-sec]');
    const sec = s ? s.getAttribute('data-sec') + (s.getAttribute('data-sec-state') && s.getAttribute('data-sec-state') !== s.getAttribute('data-sec') ? '(' + s.getAttribute('data-sec-state') + ')' : '') : '(절 밖)';
    const inTgt = ks.some((k) => !!e.closest(`.prop-section${k}`));
    return { name, tgt, has: true, sec, inTgt, ok: tgt === 'content' || tgt === 'bg28' ? inTgt : inStd(e) };   // ★기대 바뀜(366 L · 현빈 12601 · f96e6b4d2) — 한 블럭에만 있는 칸(에셋 패딩 제외 · 페이지 에셋블록 제외) = Component(Content) 절 · 표준 절 아님 ⇒ 표식(data-std-form) 안 물음
  });
}, items);

for (const [nn, label, how, items] of STATES) {
  test(`P-${nn} ㉮ 양성대조 ${label} — 칸 ${items.length} 앱 패널에 있음(절 상관없음)`, async ({ page }) => {
    const errs = await open(page, how);
    const r = await where(page, items);
    console.log(`[③ ${nn} ${label}] ` + r.map((x) => `${x.name}=${x.has ? x.sec : '없음'}`).join(' · '));   // 지금 앱 절 = 정보로만
    for (const x of r) expect.soft(x.has, `${nn} ${x.name}: 앱에 아예 없음 → ③ 대상 아님(지디에게)`).toBe(true);
    expect(errs).toEqual([]);
  });

  test(`M-${nn} ㉯ 판정 ${label} — 칸 ${items.length} 전부 .prop-section[data-sec=시안 절(layout = size·layout·padding)][data-std-form] 안`, async ({ page }) => {
    const errs = await open(page, how);
    const r = await where(page, items);
    for (const x of r) {
      const why = !x.has ? '아예 없음' : !x.inTgt ? `다른 절(지금 앱 절 = ${x.sec})` : '절 맞고 표식 없음(data-std-form)';
      expect.soft(x.ok, `${nn} ${x.name} → 시안 ${x.tgt}: ${why}`).toBe(true);
    }
    expect(errs).toEqual([]);
  });
}
