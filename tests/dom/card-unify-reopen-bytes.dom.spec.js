/* card-unify-reopen-bytes.dom.spec.js — 79 덧 1 ①(지디 · 대성 261202): «옛 카드 문서를 열고 → 저장 → 바이트 무변».
 *   card-unify-golden 은 카드를 «새로 지어» 잰다. 이 spec 은 그 골든 5장(= 저장 HTML 그대로)을 «문서로 열어»
 *   (applyProjectData = 파일·탭·가지 열기 길 · sanitize → stripLoadedRuntimeState → rebindAll → renderCanvas)
 *   다시 저장(serializeSectionClone)한 바이트가 골든과 같은지 본다 — 열 때 다시 그리는 길(canvas-block 렌더)·저장 세척(section-serialize)이 같이 잡힌다.
 *   ★비교 = «.canvas-block 아래 통째»(저장 문자열에서 그 div 를 날것 그대로 잘라 냄 · id 는 그 안에서 다시 C0.. 차례로)만 — 대성 res1 ❸:
 *     섹션 껍데기(data-section 번호 · st-btn 속성 순서 = 0.9.14 316 몫 · section-inner padding = 연 문서 padX)는 카드가 아니라 범위 밖.
 *     다르면 attrDiff(그 아래만 · 요소 차례 + 속성) + 첫 다른 글자 ±40 을 같이 적는다(80자 자르기로 [style] 다른 곳이 가려졌던 것).
 *   R1 5장 왕복 무변(다르면 속성 단위로 무엇이 바뀌었나 적음 · 저장 키 바뀜 = 커밋 말고 회신)
 *   R2 층 모드(layers) 문서 1장(덧 3 · 5369d803e 에서 _gen-card-layers 로 뜸) 왕복 무변 + 전제(연 뒤에도 층 모드)
 *   R0 ★양성대조: 연 뒤 카드 블럭에 data-x-probe 하나 → 같은 자가 빨강이어야(자가 «본다»)
 * id 는 골든과 같이 «처음 나온 차례»로 ID0.. 에 맞춘다. ⛔고정 대기 0. ⛔아이맥에서 돌리지 않음(대성 인텔). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const GOLD = path.join(__dirname, 'fixtures', 'card-unify-golden');
const NAMES = ['default-1x1', 'img-text-3x2', 'label-both', 'overlay-grad', 'lines'];
const norm = (s, ids) => { let o = s; ids.forEach((id, i) => { o = o.split(id).join(`ID${i}`); }); return o; };
/* 저장 문자열에서 첫 .canvas-block div 를 날것 그대로(여는 div ~ 짝 닫는 div · div 만 셈 — 안의 span/svg 는 짝 셈에 안 듦) */
function cardPart(html) {
  const m = /<div class="canvas-block[" ]/.exec(html);
  if (!m) return null;
  const re = /<div\b|<\/div>/g; re.lastIndex = m.index; let d = 0, x;
  while ((x = re.exec(html))) { d += x[0] === '</div>' ? -1 : 1; if (d === 0) { const part = html.slice(m.index, re.lastIndex); const seen = []; for (const t of part.match(/\bID\d+\b/g) || []) if (!seen.includes(t)) seen.push(t); return part.replace(/\bID\d+\b/g, (t) => `C${seen.indexOf(t)}`); } }
  return null;
}
const CTX = 40;   // 회신용 «보이기» 앞뒤 글자 수 — 단언 창이 아님(단언은 통째 === · fixed-window-census 가 보는 소스 게이트 창과 다른 것)
const around = (v, i) => (v == null ? 'null' : JSON.stringify(v.slice(Math.max(0, i - CTX), i + CTX)));
const firstDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= a.length && i >= b.length ? '' : `@${i}: ${around(a, i)} → ${around(b, i)}`; };

/* ★res1(수지 261202) — 카드 높이·cvb-inner scale 은 «렌더 때 블럭 폭»으로 셈한 맞춤 값이다. 골든은 페이지 padX 32(section-inner 좌우 32px)에서 떴는데
   옛 판은 padX 0 으로 열어 쓸 폭이 796 → 860(×1.0804)이 되어 4장이 다르다고 나왔다(7698121ce·머리 글자 같음 = 합치기 탓 아님 · 자 탓).
   ⇒ 표본이 뜬 페이지 padX 를 표본의 section-inner padding-left 에서 읽어 «같은 페이지»로 연다(값 맞춰 덮기 아님 · 맞춤 값은 그대로 바이트 비교). */
const padXOf = (html) => { const m = /class="section-inner" style="padding-left: (\d+)px/.exec(html); return m ? Number(m[1]) : 0; };

async function reopen(page, html, probe) {
  return page.evaluate(async ([h, p, padX]) => {
    window.applyProjectData({ version: 2, currentPageId: 'page_1',
      pages: [{ id: 'page_1', name: 'Page 1', label: '', pageSettings: { bg: '#ffffff', padX }, canvas: h }] });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.deselectAll?.();
    const sec = document.querySelector('#canvas .section-block');
    const cvb = sec && sec.querySelector('.canvas-block');
    if (!cvb) return { err: '열린 문서에 카드 블럭이 없다' };
    if (p) cvb.setAttribute('data-x-probe', '1');
    const ids = [sec, ...sec.querySelectorAll('[id]')].map((e) => e.id).filter(Boolean);
    let layers = null; try { layers = JSON.parse(cvb.dataset.layers || '[]').map((l) => l.type); } catch (_) {}
    return { html: window.serializeSectionClone(sec), ids, cells: cvb.querySelectorAll('[data-cvb-card-idx]').length,
      cardMode: cvb.dataset.cardMode ?? null, layers };
  }, [html, probe, padXOf(html)]);
}

/* 다른 자리를 «요소 차례 + 속성 이름» 으로 적는다(저장 키·class·속성 순서 바뀜을 한 줄씩 회신하려고) */
async function attrDiff(page, a, b) {
  return page.evaluate(([x, y, ctx]) => {
    const cut = (v, i) => (v == null ? 'null' : JSON.stringify(v.slice(Math.max(0, i - ctx), i + ctx)));
    const P = (s) => { const t = document.createElement('template'); t.innerHTML = s; return [...t.content.querySelectorAll('*')]; };
    const A = P(x), B = P(y), out = [];
    if (A.length !== B.length) out.push(`요소 수 ${A.length} → ${B.length}`);
    for (let i = 0; i < Math.min(A.length, B.length) && out.length < 12; i++) {
      const ea = A[i], eb = B[i], tag = `${ea.tagName.toLowerCase()}#${i}${ea.className && typeof ea.className === 'string' ? '.' + ea.className.split(/\s+/)[0] : ''}`;
      if (ea.tagName !== eb.tagName) { out.push(`${tag}: 태그 ${ea.tagName} → ${eb.tagName}`); continue; }
      const na = ea.getAttributeNames(), nb = eb.getAttributeNames();
      if (na.join() !== nb.join() && [...na].sort().join() === [...nb].sort().join()) out.push(`${tag}: 속성 순서 ${na.join(',')} → ${nb.join(',')}`);
      for (const n of new Set([...na, ...nb])) {
        const va = ea.getAttribute(n), vb = eb.getAttribute(n);
        if (va === vb) continue;
        let k = 0; if (va != null && vb != null) while (k < va.length && va[k] === vb[k]) k++;   // 다른 자리 ±40(긴 style 도 보이게)
        out.push(`${tag} [${n}]@${k}: ${cut(va, k)} → ${cut(vb, k)}`);
      }
    }
    if (!out.length) out.push('속성 같음 — 글/공백 차이');
    return out;
  }, [a, b, CTX]);
}

test('R0 ★양성대조 — 연 뒤 카드에 속성 하나 더하면 같은 자가 다르다고 한다', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const want = fs.readFileSync(path.join(GOLD, 'img-text-3x2.html'), 'utf8');
  const g = await reopen(page, want, true);
  expect(g.err).toBeUndefined();
  const A = cardPart(want), B = cardPart(norm(g.html, g.ids));
  expect(A && B, '[전제] 두 쪽 다 카드 부분을 잘라 냈다').toBeTruthy();
  expect(A === B, '자가 속성 하나 더함을 못 본다').toBe(false);
  expect((await attrDiff(page, A, B)).join(' | ')).toContain('data-x-probe');
  expect(errs).toEqual([]);
});

test('R1 옛 카드 문서 5장 — 열기 → 저장 «.canvas-block 아래» 바이트가 골든과 같다(저장 키·class·속성 순서 포함)', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const bad = [], cells = [];
  for (const n of NAMES) {
    const want = fs.readFileSync(path.join(GOLD, `${n}.html`), 'utf8');
    const g = await reopen(page, want, false);
    if (g.err) { bad.push(`${n}: ${g.err}`); continue; }
    cells.push(g.cells);
    const A = cardPart(want), B = cardPart(norm(g.html, g.ids));
    if (!A || !B) { bad.push(`${n}: 카드 부분 못 잘라 냄(골든 ${!!A} · 연 것 ${!!B})`); continue; }
    if (A !== B) bad.push(`${n}: ${(await attrDiff(page, A, B)).join(' ; ')} ; 첫 다른 글자 ${firstDiff(A, B)}`);
  }
  expect(cells, '[전제] 연 카드 칸 수').toEqual([1, 6, 2, 2, 2]);
  expect(bad, '열기→저장으로 바뀐 것').toEqual([]);
  expect(errs).toEqual([]);
});

test('R2 층 모드(layers) canvas 문서 — 열기 → 저장 «.canvas-block 아래» 바이트가 표본과 같다 · 연 뒤에도 층 모드', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const want = fs.readFileSync(path.join(GOLD, 'layers.html'), 'utf8');
  const g = await reopen(page, want, false);
  expect(g.err).toBeUndefined();
  // ★전제 — 판정 키(export-figma-json.js:700 과 같은 술어): cardMode ≠ 'simple' · dataset.layers = 표본의 층 3개
  expect({ cardMode: g.cardMode, layers: g.layers }, '[전제] 연 뒤에도 층 모드').toEqual({ cardMode: null, layers: ['shape', 'image', 'text'] });
  const A = cardPart(want), B = cardPart(norm(g.html, g.ids));
  expect(A && B, '[전제] 두 쪽 다 카드 부분을 잘라 냈다').toBeTruthy();
  expect(A === B ? [] : [...await attrDiff(page, A, B), `첫 다른 글자 ${firstDiff(A, B)}`], '열기→저장으로 바뀐 것(.canvas-block 아래)').toEqual([]);
  expect(errs).toEqual([]);
});
