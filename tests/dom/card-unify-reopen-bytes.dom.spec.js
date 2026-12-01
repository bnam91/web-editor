/* card-unify-reopen-bytes.dom.spec.js — 79 덧 1 ①(지디 · 대성 261202): «옛 카드 문서를 열고 → 저장 → 바이트 무변».
 *   card-unify-golden 은 카드를 «새로 지어» 잰다. 이 spec 은 그 골든 5장(= 저장 HTML 그대로)을 «문서로 열어»
 *   (applyProjectData = 파일·탭·가지 열기 길 · sanitize → stripLoadedRuntimeState → rebindAll → renderCanvas)
 *   다시 저장(serializeSectionClone)한 바이트가 골든과 같은지 본다 — 열 때 다시 그리는 길(canvas-block 렌더)·저장 세척(section-serialize)이 같이 잡힌다.
 *   R1 5장 왕복 무변(다르면 속성 단위로 무엇이 바뀌었나 적음 · 저장 키 바뀜 = 커밋 말고 회신)
 *   R0 ★양성대조: 연 뒤 카드 블럭에 data-x-probe 하나 → 같은 자가 빨강이어야(자가 «본다»)
 * id 는 골든과 같이 «처음 나온 차례»로 ID0.. 에 맞춘다. ⛔고정 대기 0. ⛔아이맥에서 돌리지 않음(대성 인텔). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const GOLD = path.join(__dirname, 'fixtures', 'card-unify-golden');
const NAMES = ['default-1x1', 'img-text-3x2', 'label-both', 'overlay-grad', 'lines'];
const norm = (s, ids) => { let o = s; ids.forEach((id, i) => { o = o.split(id).join(`ID${i}`); }); return o; };

async function reopen(page, html, probe) {
  return page.evaluate(async ([h, p]) => {
    window.applyProjectData({ version: 2, currentPageId: 'page_1',
      pages: [{ id: 'page_1', name: 'Page 1', label: '', pageSettings: { bg: '#ffffff', padX: 0 }, canvas: h }] });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.deselectAll?.();
    const sec = document.querySelector('#canvas .section-block');
    const cvb = sec && sec.querySelector('.canvas-block');
    if (!cvb) return { err: '열린 문서에 카드 블럭이 없다' };
    if (p) cvb.setAttribute('data-x-probe', '1');
    const ids = [sec, ...sec.querySelectorAll('[id]')].map((e) => e.id).filter(Boolean);
    return { html: window.serializeSectionClone(sec), ids, cells: cvb.querySelectorAll('[data-cvb-card-idx]').length };
  }, [html, probe]);
}

/* 다른 자리를 «요소 차례 + 속성 이름» 으로 적는다(저장 키·class·속성 순서 바뀜을 한 줄씩 회신하려고) */
async function attrDiff(page, a, b) {
  return page.evaluate(([x, y]) => {
    const P = (s) => { const t = document.createElement('template'); t.innerHTML = s; return [...t.content.querySelectorAll('*')]; };
    const A = P(x), B = P(y), out = [];
    if (A.length !== B.length) out.push(`요소 수 ${A.length} → ${B.length}`);
    for (let i = 0; i < Math.min(A.length, B.length) && out.length < 12; i++) {
      const ea = A[i], eb = B[i], tag = `${ea.tagName.toLowerCase()}#${i}${ea.className && typeof ea.className === 'string' ? '.' + ea.className.split(/\s+/)[0] : ''}`;
      if (ea.tagName !== eb.tagName) { out.push(`${tag}: 태그 ${ea.tagName} → ${eb.tagName}`); continue; }
      const na = ea.getAttributeNames(), nb = eb.getAttributeNames();
      if (na.join() !== nb.join() && [...na].sort().join() === [...nb].sort().join()) out.push(`${tag}: 속성 순서 ${na.join(',')} → ${nb.join(',')}`);
      for (const n of new Set([...na, ...nb])) if (ea.getAttribute(n) !== eb.getAttribute(n)) out.push(`${tag} [${n}]: ${JSON.stringify(ea.getAttribute(n))?.slice(0, 80)} → ${JSON.stringify(eb.getAttribute(n))?.slice(0, 80)}`);
    }
    if (!out.length) out.push('속성 같음 — 글/공백 차이');
    return out;
  }, [a, b]);
}

test('R0 ★양성대조 — 연 뒤 카드에 속성 하나 더하면 같은 자가 다르다고 한다', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const want = fs.readFileSync(path.join(GOLD, 'img-text-3x2.html'), 'utf8');
  const g = await reopen(page, want, true);
  expect(g.err).toBeUndefined();
  expect(norm(g.html, g.ids) === want, '자가 속성 하나 더함을 못 본다').toBe(false);
  expect((await attrDiff(page, want, norm(g.html, g.ids))).join(' | ')).toContain('data-x-probe');
  expect(errs).toEqual([]);
});

test('R1 옛 카드 문서 5장 — 열기 → 저장 바이트가 골든과 같다(저장 키·class·속성 순서 포함)', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const bad = [], cells = [];
  for (const n of NAMES) {
    const want = fs.readFileSync(path.join(GOLD, `${n}.html`), 'utf8');
    const g = await reopen(page, want, false);
    if (g.err) { bad.push(`${n}: ${g.err}`); continue; }
    cells.push(g.cells);
    const got = norm(g.html, g.ids);
    if (got !== want) bad.push(`${n}: ${(await attrDiff(page, want, got)).join(' ; ')}`);
  }
  expect(cells, '[전제] 연 카드 칸 수').toEqual([1, 6, 2, 2, 2]);
  expect(bad, '열기→저장으로 바뀐 것').toEqual([]);
  expect(errs).toEqual([]);
});
