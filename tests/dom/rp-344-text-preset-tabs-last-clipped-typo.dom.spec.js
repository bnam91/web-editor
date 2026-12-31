/* rp-344-text-preset-tabs-last-clipped-typo.dom.spec.js — #344 TEXT-PRESET-TABS-LAST-CLIPPED-01 빨(시험 손 = typo · 고칠 손 = 다른 손 · 탑 261217)
 * 원 줄(LANE-F-ROWS-261216 #344): «텍스트 블럭 Component 탭 프리셋 탭 줄(H1·H2·H3·Body·Cap·Bullet·Label…) 끝 탭 잘림»
 * 자리 = ★라벨 묶음(태그) 패널 js/props/prop-label-group.js sec('kind') #lg-kind-group(칩 8 = 글 꼴 7 흐림 + «Tags» 눌림 · 머리 이름 «Text Block» = 원 줄 «텍스트 블럭») · 끝 «Tags» 가 잘림(#232 캡처 «Ta»)
 *   + 지킴 둘: 글 블럭 js/props/prop-text-template.js #txt-kind-group(칩 7 · 끝 «Label») · 바탕 = train aece5f46a
 * 단언(1440 · 패널 기본 폭 · 손 0):
 *   칩 꼴이면 — 칩 7(H1 … Label) 다 있음 · 칩마다 글 안 잘림(scrollWidth ≤ clientWidth) · ★끝 칩 = 다 보임(오른끝 ≤ 묶음 오른끝 · ≤ 패널 몸 보이는 오른끝)
 *   드롭다운 꼴(golden-0915-text-f3 K 목표 · select#txt-kind)로 바뀌었으면 — 갈래 7 다 있음 · 닫힌 칸 폭 ≥ 제 긴 갈래 폭(flex none 폭) = 고침 길 둘 다 받음
 * ★덧(탑 261217 · 8910 정답 = 09 kindRow select · 06 꼴): 라벨 묶음이 드롭다운 꼴이면 — 갈래 = 글 꼴 7 + Tags 다 · 값 = Tags 고름 · 고르개 통째 흐림(aria-disabled true · title = LG_NA.kind «태그 묶음은 글 블럭 종류로 바꿀 수 없어요») · 줄 라벨 «Text style»
 * [양성대조] 끝 칩 글을 길게 심고 묶음 overflow hidden → 끝 칩 «잘림/밖» 으로 잡힘(잼이 잘림을 볼 줄 앎 · 앞 판 «묶음 좁힘» = 칩이 같이 줄어 못 잡음)
 * 앱 손 0 · 고정 대기 0(rAF · waitForFunction 만)
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);

const raf = (p, n = 2) => p.evaluate((n) => new Promise((r) => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const KIND_V = ['tb-h1', 'tb-h2', 'tb-h3', 'tb-body', 'tb-caption', 'tb-bullet', 'tb-label'];
const KIND_T = ['H1', 'H2', 'H3', 'Body', 'Cap', 'Bullet', 'Label'];
/* 까닭 title = 켬(앱 기본) 영어 글자째 · 끔 옛 한글 바이트(대성 shell-title-words-ds «〃 kind» · 태양 LG_NA 켬 영어 · s0pos 고침 261231 · 결과 본 뒤 · 지디 판 · 단언 뜻 무변) */
const LG_NA_KIND = { on: "A tag group can't change to a text block type", off: '태그 묶음은 글 블럭 종류로 바꿀 수 없어요' };
const LG_SEL = { value: 'Tags', dis: true, title: LG_NA_KIND.on, label: 'Text style' };   // 8910 09 kindRow 정답(드롭다운 꼴일 때만 잼)
const CASES = [   // [이름, 넣는 식, 블럭 꼴, 묶음 id, 바라는 칩 글, 드롭다운 꼴 덧 기대]
  ['라벨 묶음 · 빨', 'addLabelGroupBlock()', '.label-group-block', 'lg-kind-group', [...KIND_T, 'Tags'], LG_SEL],
  ['글 H1 · 지킴', "addTextBlock('h1')", '.text-block', 'txt-kind-group', KIND_T],
  ['글 Body · 지킴', "addTextBlock('body')", '.text-block', 'txt-kind-group', KIND_T],
];

/** 섹션 비우고 글 블럭 넣기 → 직접 눌러 고름 → Component 탭(golden-0915-text-f3 open() 꼴 · 폭 = 1440) */
async function open(page, add, cls, gid, { off = false } = {}) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = off ? await bootApp(page, { overlay: offOverlay() }) : await bootApp(page);
  await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
    await (0, eval)('window.' + add);
    const b = [...sec.querySelectorAll(cls)].pop(); if (!b) throw new Error('블럭 없음 ' + add);
    window.deselectAll?.(); b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + Math.min(8, r.width / 2), clientY: r.top + r.height / 2 };
    b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
  }, { add, cls });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), null, { timeout: 10000 });
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  if (!(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') await t.click();
  await raf(page);
  await expect(t, '[전제] Component 탭 눌림').toHaveAttribute('aria-selected', 'true');
  await page.waitForFunction((gid) => !!document.getElementById(gid), gid, { timeout: 10000 });
  return errs;
}

/** 잼 — 칩 꼴 / 드롭다운 꼴 */
const measure = (page, gid) => page.evaluate((gid) => {
  const g = document.getElementById(gid), sel = g.querySelector('select');
  const body = g.closest('.panel-body') || document.getElementById('panel-right'), br = body.getBoundingClientRect(), gr = g.getBoundingClientRect();
  const bodyRight = br.left + body.clientWidth;   // 세로 스크롤바 뺀 보이는 오른끝
  if (sel) { const got = sel.offsetWidth; sel.style.flex = 'none'; const nat = sel.offsetWidth; sel.style.flex = '';
    const row = g.closest('.prop-row') || g.parentElement, lab = [...row.querySelectorAll('.prop-label, .prop-field-label')].map((e) => e.textContent.trim()).filter(Boolean)[0] || '';
    return { form: 'select', vals: [...sel.options].map((o) => o.value), txt: [...sel.options].map((o) => o.textContent.trim()), got, nat,
      selTxt: sel.selectedOptions[0]?.textContent.trim() || '', dis: sel.getAttribute('aria-disabled') === 'true' || sel.disabled, title: sel.title || g.title || '', label: lab }; }
  const chips = [...g.querySelectorAll('.prop-type-btn')], last = chips[chips.length - 1], lr = last?.getBoundingClientRect();
  return { form: 'chips', vals: chips.map((c) => c.dataset.cls || c.textContent.trim()), txt: chips.map((c) => c.textContent.trim()),
    cut: chips.filter((c) => c.scrollWidth > c.clientWidth + 0.5).map((c) => `${c.textContent.trim()} ${c.scrollWidth}>${c.clientWidth}`),
    lastR: lr ? +lr.right.toFixed(1) : null, groupR: +gr.right.toFixed(1), bodyR: +bodyRight.toFixed(1), panelW: Math.round(br.width) };
}, gid);
const verdict = (m, want) => (m.form === 'select'
  ? { all: want.every((t) => m.txt.includes(t)) || KIND_V.every((v) => m.vals.includes(v)) && want.filter((t) => !KIND_T.includes(t)).every((t) => m.txt.includes(t)), fit: m.got + 0.5 >= m.nat }
  : { all: m.txt.join() === want.join(), cut: m.cut, lastIn: m.lastR != null && m.lastR <= Math.min(m.groupR, m.bodyR) + 0.5 });

for (const [name, add, cls, gid, want, selWant] of CASES) {
  test(`#344 ★${name} — Component 프리셋 탭 줄(#${gid}) 끝 탭 다 보임 · 1440 · 패널 기본 폭`, async ({ page }) => {
    const errs = await open(page, add, cls, gid);
    const m = await measure(page, gid), v = verdict(m, want), info = JSON.stringify(m);
    if (m.form === 'select') {
      expect.soft(v.all, `★드롭다운 꼴 — 갈래(H1…Label) 다 ${info}`).toBe(true);
      expect.soft(v.fit, `★드롭다운 꼴 — 닫힌 칸 폭 ${m.got} ≥ 제 긴 갈래 폭 ${m.nat}(글 안 잘림)`).toBe(true);
      if (selWant) expect.soft({ value: m.selTxt, dis: m.dis, title: m.title, label: m.label }, `★드롭다운 꼴(8910 09 kindRow) — 값 Tags · 통째 흐림 + 까닭 title · 라벨 Text style ${info}`).toEqual(selWant);
    } else {
      expect.soft(v.all, `★칩 ${want.length} 다 있음(${want.join('·')}) ${info}`).toBe(true);
      expect.soft(v.cut, `★칩 글 안 잘림(scrollWidth ≤ clientWidth) ${info}`).toEqual([]);
      expect.soft(v.lastIn, `★끝 칩(${m.txt[m.txt.length - 1]}) 다 보임: 오른끝 ${m.lastR} ≤ 묶음 ${m.groupR} · 패널 몸 ${m.bodyR} (패널 ${m.panelW}px)`).toBe(true);
      /* [양성대조] 끝 칩 글을 길게 심고 묶음 overflow hidden → 잘림/밖으로 잡혀야 · 되돌림 */
      const pc = await page.evaluate((gid) => { const g = document.getElementById(gid), old = g.style.cssText, chips = [...g.querySelectorAll('.prop-type-btn')], last = chips[chips.length - 1], t0 = last.textContent;
        g.style.overflow = 'hidden'; last.textContent = `${t0} ${'W'.repeat(40)}`;
        const lr = last.getBoundingClientRect(), gr = g.getBoundingClientRect(), cut = last.scrollWidth > last.clientWidth + 0.5 || lr.right > gr.right + 0.5;
        last.textContent = t0; g.style.cssText = old; return cut; }, gid);
      expect(pc, '[양성대조] 끝 칩 글 길게 심으면 잘림/밖으로 잡힘').toBe(true);
      /* [양성대조 · 드롭다운 덧] 틀린 드롭다운(값 H1 · 흐림 0 · 라벨 0)을 잠깐 심으면 덧 단언이 다름을 잡아야 · 되돌림 */
      if (selWant) { const pm = await page.evaluate((gid) => { const g = document.getElementById(gid), old = g.innerHTML;
          g.innerHTML = '<select class="prop-select"><option>H1</option><option>Tags</option></select>'; return old; }, gid);
        const mm = await measure(page, gid);
        await page.evaluate(([gid, old]) => { document.getElementById(gid).innerHTML = old; }, [gid, pm]);
        expect({ value: mm.selTxt, dis: mm.dis, title: mm.title, label: mm.label }, '[양성대조] 틀린 드롭다운 = 덧 단언이 다름 잡음').not.toEqual(selWant); }
    }
    expect.soft(errs, `화면 오류 0 ${errs.join(' | ')}`).toEqual([]);
  });
}

/* 끔 양성(s0pos 261231 · 지디 판) — 깃발 다 끔(overlay · 앱 파일 손 0) = 라벨 묶음 드롭다운 까닭 title 옛 한글 바이트 그대로 · 켬 영어 0 */
test('#344 ★라벨 묶음 · 끔 — 드롭다운 까닭 title = 옛 한글 바이트', async ({ page }) => {
  const errs = await open(page, 'addLabelGroupBlock()', '.label-group-block', 'lg-kind-group', { off: true });
  expect(await page.evaluate(() => Object.values(window.dstdApply.FAMILY).every((v) => v === false)), '[전제] FAMILY 다 끔').toBe(true);
  const m = await measure(page, 'lg-kind-group');
  expect(m.form, `[전제] 드롭다운 꼴 ${JSON.stringify(m)}`).toBe('select');
  expect({ value: m.selTxt, dis: m.dis, title: m.title, label: m.label }, `끔 드롭다운 = 값 Tags · 통째 흐림 · 까닭 title 옛 한글 글자째 · 라벨 Text style(eacb01124 끔 덤프 꼴) ${JSON.stringify(m)}`).toEqual({ ...LG_SEL, title: LG_NA_KIND.off });
  expect(errs).toEqual([]);
});
