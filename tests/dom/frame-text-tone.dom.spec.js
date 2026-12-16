/* frame-text-tone.dom.spec.js — 0.9.13 FRAME-TEXT-AUTO-TONE-01(현빈 22:02 [8] «추천대로 0.9.13» · 대성 배정 261126)
 *   보통 프레임(그리드 아님) 어두운 Fill 위 글 블럭 — 그 프레임 칠이 어두울 때만 자동 밝은 글자(그리드 칸 TEXTTONE 과 같은 규칙)
 *   색 = 어두운 바탕 역할색 표(grid-block.js _GRID_ROLE_COLOR_ON_DARK = editor-layout.css tone-auto-light · 제목 #fff · 본문 #f2f2f2)
 *   쓰기 = 인라인 color + data-tone-auto · 사용자 색 안 덮음 · 밝아지면 표식 붙은 것만 걷음 · Figma 실림
 *   F1 stack 프레임 · F2 자유 프레임 · F3 [음성] 사용자 색 · F4 왕복 · F5 Figma JSON 색
 *   G1 [지킴] 섹션만 어두움(프레임 투명) = 무변 · G2 [지킴] 옛 그리드 어두운 바탕 = 그대로 밝아짐 · G3 [지킴] 이미 밝은 글(라벨) = 무변
 *   양성대조 = 고침 앞 바탕 → F1 F2 F4 F5 빨강(F3 은 전제 빨강) · G1~G3 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { pickTextKind, pickTextKindIn } = require('./_text-kind.js');   // #364 ⓑ — 글 꼴 바꾸기 손(칩 누름 | select 고름 · f7 머지 뒤 칩 갈래 지움)
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

const WHITE = 'rgb(255, 255, 255)', OFF = 'rgb(242, 242, 242)';
const wait = (page) => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300)))));
async function scene(page, { free = false, kinds = ['h3', 'body'] } = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async ([free, kinds]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    /* 글 넣기는 섹션에서(이 바닥 addTextBlock = 제 감싸개 프레임 안 · canvas-contrast.js:304 실측) → 첫 글의 감싸개 프레임 = 칠할 프레임 f · 다음 글은 f 로 옮긴다.
       64f263e06·c8ed2e214 수지: «고른 새 프레임 안에 넣기»가 이 바닥에선 안 들어가 전제 빨강 → 자를 바꿈. stack/자유 = 판정과 무관한 꼴 표식이라 dataset 으로 맞춘다. */
    const ids = []; let f = null;
    for (const k of kinds) {
      window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
      const seen = new Set(document.querySelectorAll('#canvas .text-block'));
      window.addTextBlock(k, { content: k === 'label' ? 'LABEL' : '글 ' + k });
      const tb = [...document.querySelectorAll('#canvas .text-block')].find((x) => !seen.has(x));
      if (!f) f = tb.closest('.frame-block');
      else if (!f.contains(tb)) { const w = tb.closest('.frame-block'); f.appendChild(tb); if (w && w !== f && !w.querySelector('.text-block')) w.remove(); }
      ids.push(tb.id);
    }
    if (free) f.dataset.freeLayout = 'true'; else delete f.dataset.freeLayout;
    window._activeFrame = null; window.deselectAll();
    return { f: f.id, free: f.dataset.freeLayout === 'true', ids, inF: ids.map((id) => !!f.contains(document.getElementById(id))) };
  }, [free, kinds]);
  return { errs, s };
}
const tone = (page, id) => page.evaluate((id) => { const e = document.getElementById(id).querySelector('[class^="tb-"]'); return { inline: e.style.color || null, mark: e.dataset.toneAuto ?? null, computed: getComputedStyle(e).color }; }, id);
const fill = (page, id, bg) => page.evaluate(([id, bg]) => window.updateFrameBlock(id, { bg }).ok, [id, bg]);

/* ⓑ 끌기 — 앱의 진짜 dragstart·drop 처리(bindPlacementDrag · section-drag · _bindFrameFlowDrop)를 합성 DragEvent 로 태운다.
 *   끌 단위 = 글의 묶인 감싸개(글 프레임 · 실측 probe: text-block 은 안 묶임) · 놓을 곳 = 섹션 안 또는 «글 프레임 아닌» 프레임(글 프레임엔 놓는 자리 없음). @returns 담은 곳이 바뀌었나 */
async function dragTo(page, id, targetSel) {
  return page.evaluate(async ([id, sel]) => {
    const tb = document.getElementById(id); let src = tb; while (src && !src._html5DragBound) src = src.parentElement;
    const tgt = document.querySelector(sel); if (!src || !tgt) return 'no-src-or-target';
    const host = (e) => e.parentElement && e.parentElement.closest('.frame-block, .section-block'), h0 = host(src);
    const dt = new DataTransfer(), rr = tgt.getBoundingClientRect(), at = { bubbles: true, cancelable: true, dataTransfer: dt, clientX: rr.left + rr.width / 2, clientY: rr.bottom - 6 };
    src.dispatchEvent(new DragEvent('dragstart', at));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));   // 앱은 dragstart 다음 프레임에 .dragging 을 단다(block-drag.js:652) — 같은 틱에 dragend 까지 쏘면 .dragging 이 남아 다음 끌기가 막힌다(탐침 P1 실측)
    tgt.dispatchEvent(new DragEvent('dragover', at)); tgt.dispatchEvent(new DragEvent('drop', at));
    src.dispatchEvent(new DragEvent('dragend', at));
    return src.isConnected && host(src) !== h0;
  }, [id, targetSel]);
}
/* 놓을 수 있는 진짜 프레임(글 프레임 아님) 하나 + 섹션에 글 하나(제 글 프레임) */
async function realFrameScene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const fs0 = new Set(c.querySelectorAll('.frame-block')); window.addFrameBlock();
    const R = [...c.querySelectorAll('.frame-block')].find((x) => !fs0.has(x) && !x.dataset.textFrame);
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const seen = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '밖 글' });
    const tb = [...c.querySelectorAll('.text-block')].find((x) => !seen.has(x));
    window.deselectAll();
    return { R: R && R.id, t: tb.id, tIn: !!(R && R.contains(tb)) };
  });
  return { errs, s };
}

for (const free of [false, true]) {
  test(`F${free ? 2 : 1} ${free ? '자유' : 'stack'} 프레임 어두운 칠 → 제목 #fff · 본문 #f2f2f2(인라인 + 표식)`, async ({ page }) => {
    const { errs, s } = await scene(page, { free });
    expect([s.free, s.inF], '[전제] 프레임 꼴 · 글이 그 프레임 안').toEqual([free, [true, true]]);
    expect(await fill(page, s.f, '#111111')).toBe(true);
    await expect.poll(async () => [(await tone(page, s.ids[0])).computed, (await tone(page, s.ids[1])).computed]).toEqual([WHITE, OFF]);
    expect((await tone(page, s.ids[0])).mark).toBe(WHITE);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('F3 [음성] 사용자가 고른 글자색은 안 덮음', async ({ page }) => {
  const { errs, s } = await scene(page);
  await page.evaluate((t) => window.editTextBlock(t, { color: '#ff0000' }), s.ids[0]);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).computed).toBe(OFF);   // [전제] 같은 프레임 다른 글은 바뀌었다
  expect(await tone(page, s.ids[0])).toEqual({ inline: 'rgb(255, 0, 0)', mark: null, computed: 'rgb(255, 0, 0)' });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('F4 바탕이 다시 밝아지면 자동 색 걷힘(표식째)', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.ids[0]);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  expect(await fill(page, s.f, '#ffffff')).toBe(true);
  await expect.poll(() => tone(page, s.ids[0])).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('F5 Figma JSON 글 색 = 자동 색', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).computed).toBe(OFF);
  const col = await page.evaluate((t) => {
    const j = window.buildFigmaExportJSON(null), o = typeof j === 'string' ? JSON.parse(j) : j;
    const find = (x) => { if (!x || typeof x !== 'object') return null; if (x.type === 'text' && x.id === t && x.style) return x; for (const v of Object.values(x)) { const f = find(v); if (f) return f; } return null; };
    const n = find(o); return n ? String(n.style.color).toLowerCase() : null;
  }, s.ids[1]);
  expect(['#f2f2f2', OFF]).toContain(col);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('G1 [지킴] 섹션만 어두움(프레임 투명) → 글 무변', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.ids[0]);
  await page.evaluate(() => { document.querySelector('.section-block').style.backgroundColor = '#111111'; });
  await wait(page);
  expect(await tone(page, s.ids[0])).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('G2 [지킴] 옛 그리드 어두운 바탕 → 그대로 밝아짐', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await page.evaluate(async () => {
    window.deselectAll(); window.selectSection(document.querySelector('.section-block')); window._activeFrame = null;
    window.addGridBlock(); const g = [...document.querySelectorAll('#canvas .grid-block')].pop();
    const col = () => { const w = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim()) return getComputedStyle(n.parentElement).color; return null; };
    const before = col(); window.updateGridBlock(g.id, { blockBg: { on: true, color: '#111111' } });
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300))));
    return [before, col()];
  });
  expect(r).toEqual(['rgb(85, 85, 85)', OFF]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('G3 [지킴] 이미 밝은 글(라벨) = 무변', async ({ page }) => {
  const { errs, s } = await scene(page, { kinds: ['label', 'body'] });
  const before = await tone(page, s.ids[0]);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).computed).toBe(OFF);   // [전제] 같은 프레임 본문은 바뀌었다
  expect(await tone(page, s.ids[0])).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 지디 독립 적대 리뷰(261127 · af58d7507) 고침 ════════════════════════════════════════════════
 *   R1 [확정①] lazy-sections 가 화면 밖 섹션 그림 배경을 내렸다 올려도 판정 안 함 → 저장 바이트 무변(내린 동안·돌아온 뒤 둘 다)
 *   R2 [확정②] 칠이 그라데이션·그림이라 바탕을 못 재면(backdropRgbAt null) = 그대로(자동 색·표식 안 걷음)
 *   R3 [확정③] 사용자가 자동값과 «같은» 색을 고르면 표식 지움 → 바탕이 밝아져도 그 색 그대로
 *   P1 [그럴듯] 어두운 프레임 밖으로 옮긴 글 → 자동 색 걷힘
 *   P2 [그럴듯] 편집 중 프레임 색 바뀜 → 편집 끝나면 따라옴
 *   P4 [그럴듯] 단독 HTML 내보내기에 data-tone-auto 안 새어 나감 */
const PNG1 = 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")';
const ser = (page) => page.evaluate(() => window.getSerializedCanvas());

test('R1 [확정①] lazy 로 그림 배경을 내렸다 올려도 저장 바이트 무변', async ({ page }) => {
  const { errs, s } = await scene(page);
  await page.evaluate(([fid, PNG1]) => {
    const f = document.getElementById(fid); f.style.backgroundImage = PNG1; f.style.backgroundColor = '#111111';   // 그림 + 어두운 색(그림 = 바탕 모름)
    const c = document.getElementById('canvas');
    for (let i = 0; i < 2; i++) { const sec = document.createElement('div'); sec.className = 'section-block'; sec.style.minHeight = '5000px'; sec.innerHTML = '<div class="section-inner"></div>'; c.appendChild(sec); }
    window.initLazySections?.(); window.refreshLazyObservation?.();
  }, [s.f, PNG1]);
  await wait(page);
  const S0 = await ser(page), t0 = await tone(page, s.ids[0]);
  await page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].pop().scrollIntoView());
  await expect.poll(() => page.evaluate((fid) => document.getElementById(fid).closest('.section-block').classList.contains('lazy-unloaded'), s.f), { timeout: 10000 }).toBe(true);   // [전제] 정말 내려갔다
  await wait(page);
  const Smid = await ser(page);
  await page.evaluate((fid) => document.getElementById(fid).closest('.section-block').scrollIntoView(), s.f);
  await expect.poll(() => page.evaluate((fid) => document.getElementById(fid).closest('.section-block').classList.contains('lazy-unloaded'), s.f), { timeout: 10000 }).toBe(false);
  await wait(page);
  expect([Smid === S0, (await ser(page)) === S0]).toEqual([true, true]);
  expect(await tone(page, s.ids[0])).toEqual(t0);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R2 [확정②] 칠을 그라데이션으로 바꿔 바탕을 못 재면 = 그대로', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  await page.evaluate((fid) => { document.getElementById(fid).style.backgroundImage = 'linear-gradient(#000000, #333333)'; }, s.f);
  await wait(page);
  expect(await tone(page, s.ids[0])).toEqual({ inline: WHITE, mark: WHITE, computed: WHITE });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R3 [확정③] 자동값과 같은 색을 고르면 표식 지움 → 밝아져도 그 색 그대로', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  await page.evaluate((id) => window.applyTextBlockColor(document.getElementById(id), '#ffffff'), s.ids[0]);
  expect((await tone(page, s.ids[0])).mark).toBe(null);
  expect(await fill(page, s.f, '#ffffff')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).mark).toBe(null);   // [전제] 다른 글은 걷혔다(관측자가 돌았다)
  expect(await tone(page, s.ids[0])).toEqual({ inline: WHITE, mark: null, computed: WHITE });
  expect(errs, errs.join('\n')).toEqual([]);
});

/* P1 — 놓은 프레임 R 은 자유 배치(addFrameBlock 기본 · 탐침 R.free=true)라 안에 든 글 감싸개는 absolute 가 되고, 앱은 그 감싸개의 HTML5 dragstart 를 막는다
 *   (block-drag.js «absolute 블록은 커스텀 mousemove drag» · 탐침 defaultPrevented=true) ⇒ 꺼내기는 진짜 마우스(더블클릭으로 고름 → 끌어 R 오른쪽 밖 섹션 자리 · free-frame-child-frame-dragout-section 꼴).
 *   이 길 = block-drag.js 자유배치 꺼냄 onUp 의 syncFrameTextTone(ⓑ) · 들이기는 그대로 합성 HTML5(canvas-contrast.js dragend). */
const _raf2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const _unitAt = (page, id) => page.evaluate((id) => { let u = document.getElementById(id); while (u && !u._html5DragBound) u = u.parentElement; const r = u.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, inSection: u.parentElement.classList.contains('section-inner') }; }, id);
test('P1 어두운 자유 프레임 밖으로 끌어 꺼낸 글(진짜 마우스) → 자동 색 걷힘', async ({ page }) => {
  const { errs, s } = await realFrameScene(page);
  expect(s.R && !s.tIn, '[전제] 진짜 프레임 · 글은 밖').toBe(true);
  const before = await tone(page, s.t);
  expect(await fill(page, s.R, '#111111')).toBe(true);
  expect(await dragTo(page, s.t, '#' + s.R), '[전제] 프레임 안으로 옮겨짐').toBe(true);
  expect((await tone(page, s.t)).computed, '[전제] 안에선 밝은 글').toBe(OFF);
  await page.evaluate((R) => { window.deselectAll(); window._activeFrame = null; document.getElementById(R).scrollIntoView({ block: 'center' }); }, s.R); await _raf2(page);
  /* 놓는 x = 섹션 오른쪽 끝과 캔버스 바깥(#canvas-wrap) 오른쪽 끝의 가운데 — 화면 px 끼리 · 고정 오프셋 없음(배율 무관 · dom-screen-px-census ⑷).
     탐침(배율 40%): R 591~909 · 섹션 578~922 = R 이 섹션을 거의 채워 «R·섹션 끝 가운데»는 섹션 안쪽 여백(꺼내지지 않음) · 섹션 밖 바탕에 놓으면 섹션 흐름으로 빠진다. */
  const tx = await page.evaluate((R) => { const sec = document.getElementById(R).closest('.section-block'); return (sec.getBoundingClientRect().right + document.getElementById('canvas-wrap').getBoundingClientRect().right) / 2; }, s.R);
  const w = await _unitAt(page, s.t);
  await page.mouse.dblclick(w.x, w.y); await _raf2(page);
  await page.mouse.move(w.x, w.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(w.x + (tx - w.x) * i / 12, w.y); await _raf2(page); }
  await page.mouse.up(); await _raf2(page);
  expect((await _unitAt(page, s.t)).inSection, '[전제] 프레임 밖(섹션 흐름)으로 꺼내짐').toBe(true);
  expect(await tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P2 편집 중 프레임 색 바뀜 → 편집 끝나면 따라옴', async ({ page }) => {
  const { errs, s } = await scene(page);
  await page.evaluate((id) => document.getElementById(id)._enterTextEditMode?.(), s.ids[0]);
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id).querySelector('[contenteditable="true"]'), s.ids[0])).toBe(true);   // [전제] 편집 중
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).computed).toBe(OFF);   // [전제] 편집 안 하는 글은 바뀌었다
  await page.evaluate(() => document.activeElement?.blur?.());
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P4 단독 HTML 내보내기에 data-tone-auto 없음(자동 색은 그대로)', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  const body = await page.evaluate(async () => {
    const OrigBlob = window.Blob, origClick = HTMLAnchorElement.prototype.click; let b = null;
    HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (parts, o) { b = (parts || []).join(''); return new OrigBlob(parts, o); };
    try { window.__admin._forceState({ ok: true, isAdmin: true }); await window.exportHTMLFile(); } catch (e) { b = 'THREW:' + (e && e.message); }
    /* HTML 내보내기 = 관리자만(100 HTML-EXPORT-ADMIN-ONLY-01 · grid-cell-selected-leak:79 꼴) — 안 켜면 Blob 이 안 생겨 body=null(탐침 P4 실측) */
    window.Blob = OrigBlob; HTMLAnchorElement.prototype.click = origClick;
    return b;
  });
  expect(String(body).slice(0, 300), '내보내기가 던짐').not.toMatch(/^THREW:/);
  expect(typeof body === "string" && body.length > 1000, "[전제] 내보낸 본문을 잡음").toBe(true);
  expect([/data-tone-auto/.test(body), /color:\s*rgb\(255,\s*255,\s*255\)/.test(body)]).toEqual([false, true]);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 지디 리뷰 2판(261127 · a07e1bd54) ═══════════════════════════════════════════════════════
 *   N1~N3 [새 확정] 섹션 노드가 «통째» 들어오는 길(프로젝트 열기 = innerHTML · undo 복원 · 페이지 전환)에선 판정 안 함
 *     → 손 안 댄 옛 문서(어두운 프레임 + 어두운 글)를 연 뒤 한 글자 편집 → 저장 바이트에 data-tone-auto 0
 *   Q1 [그럴듯①] lazy 깃발이 선 한 프레임 안의 «진짜» 프레임 색 바뀜은 잰다
 *   Q2 [그럴듯②] 섹션에 글 아닌 노드(손잡이 등)가 들어와도 섹션 전체를 다시 안 잰다
 *   Q3 [그럴듯③] 자동색 글을 라벨로 바꾸면 자동 표식을 걷고 라벨 색으로 → 나중에 프레임이 밝아져도 알약 글 = 라벨 색 */
/* 손 안 댄 옛 문서 HTML — 떼어진 사본에서 프레임을 어둡게(관측자 밖) · 글은 기본 어두운 색 그대로 */
const oldDocHtml = (page, fid) => page.evaluate((fid) => { const t = document.createElement('div'); t.innerHTML = document.getElementById('canvas').innerHTML; t.querySelector('#' + fid).style.backgroundColor = '#111111'; return t.innerHTML; }, fid);
const editOneChar = (page, id) => page.evaluate((id) => window.editTextBlock(id, { content: '글 body!' }), id);
const savedHasMark = (page) => page.evaluate(() => /data-tone-auto/.test(window.getSerializedCanvas()));

test('N1 [새 확정] 옛 문서 열기(innerHTML 통째) → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  const html = await oldDocHtml(page, s.f);
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.innerHTML = html; window.rebindAll?.(); }, html);
  await wait(page);
  expect((await tone(page, s.ids[0])).mark, '[전제] 열자마자 표식 없음').toBe(null);
  await editOneChar(page, s.ids[1]); await wait(page);
  expect(await savedHasMark(page)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N2 [새 확정] undo 복원(통째) → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await page.evaluate(([fid, bid]) => {   // 관측자가 돌기 «전»에 동기로 두 판을 찍음: ① 어두운 프레임·안 바뀐 글 ② 그 위 글 하나 바꿈
    window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(fid).style.backgroundColor = '#111111'; window.pushHistory?.();
    document.getElementById(bid).querySelector('[class^="tb-"]').textContent = '다른 판'; window.pushHistory?.();
  }, [s.f, s.ids[1]]);
  expect((await tone(page, s.ids[0])).mark, '날 DOM 쓰기 = 사람 손 문 아님 → 표식 없음(0.9.13 판 · 관측자 없음)').toBe(null);
  await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z');   // 어두운·안 바뀐 판으로 통째 복원
  await wait(page);
  expect((await tone(page, s.ids[0])).mark, '[전제] 복원 판은 표식 없음').toBe(null);
  await editOneChar(page, s.ids[1]); await wait(page);
  expect(await savedHasMark(page)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N3 [새 확정] 페이지 전환(통째) → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  const html = await oldDocHtml(page, s.f);
  const ok = await page.evaluate((html) => {
    const st = window.state; if (!st || !Array.isArray(st.pages) || typeof window.switchPage !== 'function') return false;
    const cur = st.pages.find((p) => p.id === st.currentPageId) || st.pages[0];
    st.pages.push({ ...cur, id: 'pg_tone_old', name: '옛', canvas: html }); window.switchPage('pg_tone_old'); return true;
  }, html);
  expect(ok, '[전제] 페이지 전환 길').toBe(true);
  await wait(page);
  expect((await tone(page, s.ids[0])).mark).toBe(null);
  await editOneChar(page, s.ids[1]); await wait(page);
  expect(await savedHasMark(page)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('Q1 [그럴듯①] lazy 깃발이 선 프레임 안의 진짜 프레임 색 바뀜도 잰다', async ({ page }) => {
  const { errs, s } = await scene(page);
  await page.evaluate((fid) => new Promise((res) => {
    window.state._lazyRenderPass = true;   // lazy-sections _withSuppressAutoSave 가 다음 rAF 까지 세우는 깃발
    window.updateFrameBlock(fid, { bg: '#111111' });
    requestAnimationFrame(() => { window.state._lazyRenderPass = false; res(); });
  }), s.f);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('Q2 [그럴듯②] 섹션에 글 아닌 노드가 들어와도 다시 안 잼(옛 문서 무변)', async ({ page }) => {
  const { errs, s } = await scene(page);
  const html = await oldDocHtml(page, s.f);
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.innerHTML = html; window.rebindAll?.(); }, html);
  await wait(page);
  await page.evaluate(() => { const d = document.createElement('div'); d.className = 'tone-probe-handle'; document.querySelector('#canvas .section-inner').appendChild(d); });
  await wait(page);
  expect((await tone(page, s.ids[0])).mark).toBe(null);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('Q3 [그럴듯③] 자동색 글 → 라벨로 바꿈 → 자동 표식 걷히고 라벨 색 · 프레임 밝아져도 라벨 색', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).mark).toBe(OFF);
  await page.evaluate((id) => { const tb = document.getElementById(id); window.deselectAll(); tb.classList.add('selected'); window.showTextProperties(tb); }, s.ids[1]);
  await pickTextKind(page, 'tb-label');
  const lab = await page.evaluate((id) => { const e = document.getElementById(id).querySelector('.tb-label'); return { mark: e.dataset.toneAuto ?? null, labelMark: e.dataset.labelAutoColor ?? null, color: getComputedStyle(e).color }; }, s.ids[1]);
  expect([lab.mark, !!lab.labelMark]).toEqual([null, true]);
  expect(await fill(page, s.f, '#ffffff')).toBe(true);
  await wait(page);
  expect(await page.evaluate((id) => getComputedStyle(document.getElementById(id).querySelector('.tb-label')).color, s.ids[1])).toBe(lab.color);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 지디 리뷰 3판(261127 · 5459da2c1) — «손 안 댄 문서가 바뀌는 길» 묶음 ══════════════════════════════
 *   뿌리: rebindAll(열기·페이지 전환·undo·redo)이 «방금 넣은» 프레임·섹션에 스타일을 씀 → 서명 없음 = 늘 «바탕 바뀜» → 프레임째 판정
 *   각 줄 = 옛 문서(어두운 프레임 + 어두운 글 · 표식 없음)를 그 길로 들임 → 표식 0 → 한 글자 편집 → 저장 바이트 data-tone-auto 0
 *   W1 면별 테두리 굵기(save-load :1856 border 단축 → 되돌림) · W2 옛 sub-section-inner 풀기(:1260) · W3 stack row 직속 글 → 글 프레임(:1314)
 *   W4 자유 프레임 직속 글 감쌈(:1346) · W5 프레임 배경 되살림(:1860) · W6 섹션 배경 되살림(:1490) · W7 프레임 높이 되살림(:1892)
 *   W8 redo · W9 블럭 붙여넣기 · W10 블럭 템플릿 삽입 · W11 MCP updateFrame 테두리만(block-factory :7088 같은 테두리 쓰기)
 *   W12 [그럴듯] 편집 끝(contenteditable true → false) = 그 글만 · 손 안 댄 옆 글 무변
 *   W13 [지킴] 어두운 프레임 안으로 «새 글(투명 글 프레임)»이 들어오면 여전히 밝은 글 */
async function openOld(page, s, recipe, via = 'open') {
  await page.evaluate(([fid, ids, recipe, via]) => {
    const t = document.createElement('div'); t.innerHTML = document.getElementById('canvas').innerHTML;
    const F = t.querySelector('#' + fid); F.style.backgroundColor = '#111111';
    if (recipe === 'side-border') { Object.assign(F.dataset, { borderWidth: '2', borderStyle: 'solid', borderColor: '#888888', strokeWidthTop: '6' }); F.style.border = '2px solid #888888'; F.style.borderWidth = '6px 2px 2px 2px'; }
    if (recipe === 'sub-inner') { F.classList.replace('frame-block', 'sub-section-block'); const inn = document.createElement('div'); inn.className = 'sub-section-inner'; [...F.childNodes].forEach((n) => inn.appendChild(n)); F.appendChild(inn); }
    if (recipe === 'stack-row') { const row = document.createElement('div'); row.className = 'row'; row.dataset.layout = 'stack'; F.appendChild(row); row.appendChild(t.querySelector('#' + ids[1])); }
    if (recipe === 'frame-bg') { F.style.backgroundColor = ''; F.dataset.bg = '#111111'; }
    if (recipe === 'sec-bg') { const sec = t.querySelector('.section-block'); sec.dataset.bg = '#222222'; sec.style.backgroundColor = ''; }
    if (recipe === 'frame-h') { F.dataset.height = '300'; F.style.height = ''; F.style.minHeight = ''; }
    if (via === 'page') {   // 페이지 전환 길(N3 와 같은 꼴)
      const st = window.state, cur = st.pages.find((p) => p.id === st.currentPageId) || st.pages[0];
      st.pages.push({ ...cur, id: 'pg_tone_' + recipe, name: '옛', canvas: t.innerHTML }); window.switchPage('pg_tone_' + recipe); return;
    }
    const c = document.getElementById('canvas'); c.innerHTML = t.innerHTML; window.rebindAll?.();
  }, [s.f, s.ids, recipe, via]);
  await wait(page);
}
const anyMark = (page) => page.evaluate(() => !!document.querySelector('#canvas [data-tone-auto]'));
async function editAndSave(page, s) { await editOneChar(page, s.ids[1]); await wait(page); return savedHasMark(page); }

for (const [k, recipe, free] of [['W1 면별 테두리 굵기 프레임', 'side-border'], ['W2 옛 sub-section-inner', 'sub-inner'], ['W3 stack row 직속 글', 'stack-row'],
  ['W4 자유 프레임 직속 글', 'plain', true], ['W5 프레임 배경 되살림', 'frame-bg'], ['W6 섹션 배경 되살림', 'sec-bg'], ['W7 프레임 높이 되살림', 'frame-h']]) {
  test(`${k} 문서 열기 → 한 글자 편집 → 저장에 data-tone-auto 0`, async ({ page }) => {
    const { errs, s } = await scene(page, { free: !!free });
    await openOld(page, s, recipe);
    expect(await anyMark(page), '[전제] 열자마자 표식 없음').toBe(false);
    expect(await editAndSave(page, s)).toBe(false);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('W8 redo(통째) → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  /* 자 고침(수지 c86f4eefc): undo 가 «살아 있는 끝»(자동색 찍힌 판)을 먼저 담아 redo 가 그 판으로 돌아온다 = 정상.
     ⇒ redo 대상 = 손 안 댄 옛 문서 위 «동기» 두 판(A 열린 그대로 · B 글 하나 바꿈 · 관측자 돌기 전) */
  const { errs, s } = await scene(page);
  await openOld(page, s, 'plain');
  expect(await anyMark(page), '[전제] 열자마자 표식 없음').toBe(false);
  await page.evaluate((bid) => {
    window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(bid).querySelector('[class^="tb-"]').textContent = '다른 판'; window.pushHistory?.();
  }, s.ids[1]);
  await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z'); await wait(page);
  await page.keyboard.press('Meta+Shift+z'); await wait(page);
  expect(await page.evaluate((bid) => document.getElementById(bid).textContent, s.ids[1]), '[전제] redo 됨').toContain('다른 판');
  expect(await anyMark(page), 'redo 판은 표식 없음').toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('W9 어두운 프레임 붙여넣기 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'plain');
  const n = await page.evaluate((fid) => {
    const n0 = document.querySelectorAll('#canvas .frame-block').length, f = document.getElementById(fid);
    window.deselectAll(); f.classList.add('selected'); window.copySelected(); window.pasteClipboard();
    return [n0, document.querySelectorAll('#canvas .frame-block').length];
  }, s.f);
  await wait(page);
  expect(n[1], '[전제] 붙여넣어짐').toBeGreaterThan(n[0]);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('W10 어두운 프레임 블럭 템플릿 삽입 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  const html = await page.evaluate((fid) => { const f = document.getElementById(fid).cloneNode(true); f.style.backgroundColor = '#111111'; return f.outerHTML; }, s.f);
  const n = await page.evaluate(async (html) => {
    const n0 = document.querySelectorAll('#canvas .frame-block').length;
    const toasts = [], ot = window.showToast; window.showToast = (m) => { toasts.push(String(m)); return ot?.(m); };
    const real = { loadTemplateCanvas: async () => html };   // 하네스 electronAPI = Proxy(넣은 키 무시 · 수지 628c98891 «불러오기 실패») → coin-sticker :585 꼴로 갈아 끼움
    window.electronAPI = new Proxy(real, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) });
    window.deselectAll(); window.selectSection(document.querySelector('#canvas .section-block'));
    try { await window.insertTemplate({ id: 'tpl_tone', type: 'block', name: 'tone' }); } catch (e) { toasts.push('THREW:' + e.message); }
    window.showToast = ot;
    return [n0, document.querySelectorAll('#canvas .frame-block').length, JSON.stringify({ toasts, api: typeof window.electronAPI?.loadTemplateCanvas, ins: typeof window.insertTemplate, sel: !!window.getSelectedSection?.() })];
  }, html);
  await wait(page);
  expect(n[1], '[전제] 템플릿 들어옴 ' + n[2]).toBeGreaterThan(n[0]);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('W11 MCP updateFrame 테두리만 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'plain');
  expect(await page.evaluate((fid) => window.updateFrameBlock(fid, { borderWidth: 2, borderColor: '#ff0000' }).ok, s.f), '[전제] 테두리 씀').toBe(true);
  await wait(page);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('W12 [그럴듯] 편집 끝 = 그 글만 · 손 안 댄 옆 글 무변', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'plain');
  await page.evaluate((bid) => { document.getElementById(bid).querySelector('[class^="tb-"]').setAttribute('contenteditable', 'true'); }, s.ids[1]);
  await wait(page);
  await page.evaluate((bid) => { document.getElementById(bid).querySelector('[class^="tb-"]').setAttribute('contenteditable', 'false'); }, s.ids[1]);
  await wait(page);
  expect((await tone(page, s.ids[0])).mark).toBe(null);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('W13 [지킴] 어두운 프레임을 골라 새 글 넣기(addTextBlock · ⓑ) → 밝은 글', async ({ page }) => {
  const { errs, s } = await scene(page, { free: true });   // 넣기 대상 = 자유배치·fullWidth 프레임만(block-factory addTextBlock 갈래 · stack 글 프레임은 섹션 길)
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await wait(page);
  const r = await page.evaluate((fid) => {
    const F = document.getElementById(fid); window.deselectAll(); window._activeFrame = F;
    const seen = new Set(document.querySelectorAll('#canvas .text-block'));
    window.addTextBlock('body', { content: '새 글' });
    const tb = [...document.querySelectorAll('#canvas .text-block')].find((x) => !seen.has(x));
    return { id: tb && tb.id, inF: !!(tb && F.contains(tb)) };
  }, s.f);
  expect(r.inF, '[전제] 고른 어두운 프레임 안에 들어감').toBe(true);
  expect((await tone(page, r.id)).computed).toBe(OFF);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ── 3판 넓힘(대성 «빠짐없이 · 넓게») — 같은 옛 문서를 다른 길로 ──────────────────────────
 *   X1 페이지 전환 × 옛 꼴 일곱 · X2 옛 마이그레이션 문서 위 undo · X3 ⌘D 제자리 복제 · X4 컴포넌트(subsection) 템플릿(배경·면별 테두리 되살림 :616)
 *   X5 섹션 템플릿 · X6 섹션째 붙여넣기 · X7 MCP updateFrame 배경 아닌 칸(모서리·안쪽 여백·높이·너비) */
for (const [k, recipe, free] of [['면별 테두리', 'side-border'], ['sub-section-inner', 'sub-inner'], ['stack row 직속 글', 'stack-row'],
  ['자유 프레임 직속 글', 'plain', true], ['프레임 배경 되살림', 'frame-bg'], ['섹션 배경 되살림', 'sec-bg'], ['프레임 높이 되살림', 'frame-h']]) {
  test(`X1 페이지 전환 × ${k} → 한 글자 편집 → 저장에 data-tone-auto 0`, async ({ page }) => {
    const { errs, s } = await scene(page, { free: !!free });
    expect(await page.evaluate(() => !!(window.state && Array.isArray(window.state.pages) && typeof window.switchPage === 'function')), '[전제] 페이지 전환 길').toBe(true);
    await openOld(page, s, recipe, 'page');
    expect(await page.evaluate((id) => !!document.getElementById(id), s.ids[1]), '[전제] 옛 페이지 열림').toBe(true);
    expect(await anyMark(page), '[전제] 열자마자 표식 없음').toBe(false);
    expect(await editAndSave(page, s)).toBe(false);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('X2 옛 마이그레이션 문서(sub-section-inner·면별 테두리) 위 undo → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'sub-inner');
  await page.evaluate((fid) => { const F = document.getElementById(fid); Object.assign(F.dataset, { borderWidth: '2', borderStyle: 'solid', borderColor: '#888888', strokeWidthTop: '6' }); }, s.f);
  await page.evaluate((bid) => {
    window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(bid).querySelector('[class^="tb-"]').textContent = '다른 판'; window.pushHistory?.();
  }, s.ids[1]);
  await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z'); await wait(page);
  expect(await page.evaluate((bid) => document.getElementById(bid).textContent, s.ids[1]), '[전제] undo 됨').not.toContain('다른 판');
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X3 어두운 프레임 ⌘D 제자리 복제 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'side-border');
  const n = await page.evaluate((bid) => {
    const n0 = document.querySelectorAll('#canvas .frame-block').length;
    window.deselectAll(); document.getElementById(bid).classList.add('selected'); window.duplicateInPlace();   // ⌘D 는 MULTI_SEL 블럭 → 단위(글 프레임 = f) · 수지 39eea270a: 프레임에 .selected = 안 잡힘
    return [n0, document.querySelectorAll('#canvas .frame-block').length];
  }, s.ids[0]);
  await wait(page);
  expect(n[1], '[전제] 복제됨').toBeGreaterThan(n[0]);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* 템플릿 넣기 — 하네스 electronAPI 는 Proxy(넣은 키 무시) → coin-sticker :585 꼴로 갈아 끼움 */
const insertTpl = (page, html, type) => page.evaluate(async ([html, type]) => {
  const n0 = document.querySelectorAll('#canvas .frame-block').length, toasts = [], ot = window.showToast;
  window.showToast = (m) => { toasts.push(String(m)); return ot?.(m); };
  const real = { loadTemplateCanvas: async () => html };
  window.electronAPI = new Proxy(real, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) });
  window.deselectAll(); window.selectSection(document.querySelector('#canvas .section-block'));
  try { await window.insertTemplate({ id: 'tpl_tone_' + type, type, name: 'tone', tags: [] }); } catch (e) { toasts.push('THREW:' + e.message); }
  window.showToast = ot;
  return [n0, document.querySelectorAll('#canvas .frame-block').length, toasts.join(' / ')];
}, [html, type]);

test('X4 컴포넌트 템플릿(배경 data-bg 만 · 면별 테두리) 삽입 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  const html = await page.evaluate((fid) => {
    const f = document.getElementById(fid).cloneNode(true); f.style.backgroundColor = ''; f.dataset.bg = '#111111';
    Object.assign(f.dataset, { borderWidth: '2', borderStyle: 'solid', borderColor: '#888888', strokeWidthTop: '6' }); return f.outerHTML;
  }, s.f);
  const n = await insertTpl(page, html, 'subsection');
  await wait(page);
  expect(n[1], '[전제] 템플릿 들어옴 ' + n[2]).toBeGreaterThan(n[0]);
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block')].some((f) => f.style.backgroundColor === 'rgb(17, 17, 17)')), '[전제] 배경 되살림').toBe(true);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X5 섹션 템플릿(어두운 프레임 · 배경 data-bg 만) 삽입 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  const html = await page.evaluate((fid) => {
    const sec = document.getElementById(fid).closest('.section-block').cloneNode(true), f = sec.querySelector('#' + fid);
    f.style.backgroundColor = ''; f.dataset.bg = '#111111'; return sec.outerHTML;
  }, s.f);
  const n = await insertTpl(page, html, 'section');
  await wait(page);
  expect(n[1], '[전제] 템플릿 들어옴 ' + n[2]).toBeGreaterThan(n[0]);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X6 어두운 프레임 든 섹션째 붙여넣기 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'side-border');
  const n = await page.evaluate(() => {
    const n0 = document.querySelectorAll('#canvas .section-block').length;
    window.deselectAll(); window.selectSection(document.querySelector('#canvas .section-block')); window.copySelected(); window.pasteClipboard();
    return [n0, document.querySelectorAll('#canvas .section-block').length];
  });
  await wait(page);
  expect(n[1], '[전제] 섹션 붙여넣어짐').toBeGreaterThan(n[0]);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X7 MCP updateFrame 배경 아닌 칸(모서리·안쪽 여백·높이·너비) → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'plain');
  for (const p of [{ radius: 12 }, { paddingY: 30 }, { height: 320 }, { width: 600 }]) {
    expect(await page.evaluate(([fid, p]) => window.updateFrameBlock(fid, p).ok, [s.f, p]), '[전제] ' + JSON.stringify(p)).toBe(true);
    await wait(page);
  }
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 넷째 판 남은 길(261127 · 7feb018f5 «안 잰 것» 둘) ══════════════════════════════
 *   Y1 lazy 내림/올림 — 그림 칠 가진 옛 어두운 프레임 문서: 스크롤로 나갔다(data-lazy-bg) 돌아옴 → 표식 0 → 한 글자 편집 → 저장 data-tone-auto 0
 *   Y2 [지킴] lazy 내림/올림 — 자동색이 이미 찍힌 문서: 나갔다 와도 표식·색 그대로 · 저장 바이트 같음
 *   Y3 Figma JSON 가져오기 — 옛 문서(면별 테두리)에 어두운 프레임 JSON 들임(insertAdjacentHTML + rebindAll) → 표식 0 → 한 글자 편집 → 저장 data-tone-auto 0 */
async function lazyArm(page, s) {
  await page.evaluate((fid) => {
    const c = document.getElementById('canvas'), sec = document.getElementById(fid).closest('.section-block');
    sec.id = sec.id || 'sTone';
    const mk = (id, body) => `<div class="section-block" id="${id}" data-section="9"><div class="section-hitzone"></div><div class="section-inner">${body}</div></div>`;
    window.__gdTextTone?.flushTextTone?.();
    c.insertAdjacentHTML('beforeend', mk('sGapT', '<div class="gap-block" data-type="gap" style="height:12000px"></div>') + mk('sFarT', '<div class="gap-block" id="farMarkT" data-type="gap" style="height:40px"></div>'));
    window.applyZoom?.(100); window.initLazySections(); window.refreshLazyObservation();
  }, s.f);
  await wait(page);
}
async function lazyRoundTrip(page, s) {
  const secId = await page.evaluate((fid) => document.getElementById(fid).closest('.section-block').id, s.f);
  await page.evaluate(() => document.getElementById('farMarkT').scrollIntoView({ block: 'center' }));
  await page.waitForFunction((id) => document.getElementById(id).classList.contains('lazy-unloaded'), secId, { timeout: 5000 });
  const away = await page.evaluate((fid) => document.getElementById(fid).hasAttribute('data-lazy-bg'), s.f);
  await wait(page);
  await page.evaluate((fid) => document.getElementById(fid).scrollIntoView({ block: 'center' }), s.f);
  await page.waitForFunction((id) => !document.getElementById(id).classList.contains('lazy-unloaded'), secId, { timeout: 5000 });
  await wait(page);
  return away;
}

test('Y1 lazy 내림/올림 옛 어두운 그림 칠 프레임 → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'plain');
  await page.evaluate((fid) => { const F = document.getElementById(fid); F.style.backgroundImage = 'url(a.png)'; }, s.f);
  await wait(page);
  await lazyArm(page, s);
  expect(await anyMark(page), '[전제] 들인 뒤 표식 없음').toBe(false);
  expect(await lazyRoundTrip(page, s), '[전제] 나간 동안 프레임 그림 내림(data-lazy-bg)').toBe(true);
  expect(await anyMark(page), '나갔다 와도 표식 없음').toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('Y2 [지킴] lazy 내림/올림 — 자동색 찍힌 문서는 표식·색 그대로 · 저장 바이트 같음', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  await page.evaluate((fid) => { document.getElementById(fid).style.backgroundImage = 'url(a.png)'; }, s.f);
  await wait(page);
  await lazyArm(page, s);
  const t0 = [await tone(page, s.ids[0]), await tone(page, s.ids[1])];
  const b0 = await page.evaluate(() => window.getSerializedCanvas());
  expect(await lazyRoundTrip(page, s), '[전제] 나간 동안 프레임 그림 내림(data-lazy-bg)').toBe(true);
  expect([await tone(page, s.ids[0]), await tone(page, s.ids[1])]).toEqual(t0);
  expect(await page.evaluate(() => window.getSerializedCanvas()) === b0, '저장 바이트 같음').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('Y3 Figma JSON 가져오기(옛 문서에 어두운 프레임 들임) → 한 글자 편집 → 저장에 data-tone-auto 0', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openOld(page, s, 'side-border');
  const n = await page.evaluate(() => {
    const n0 = document.querySelectorAll('#canvas .section-block').length;
    window._figmaImportData = { frames: [{ name: 'F', background: '#111111', width: 860, children: [
      { type: 'TEXT', text: '가져온 제목', x: 0, y: 0, width: 400, height: 50, style: { fontSize: 40, fontWeight: 700 } },
      { type: 'TEXT', text: '가져온 본문', x: 0, y: 120, width: 400, height: 30, style: { fontSize: 18 } }] }] };
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'figma-import-cb'; cb.dataset.idx = '0'; cb.checked = true; document.body.appendChild(cb);
    const ok = typeof window.doFigmaImport === 'function'; if (ok) window.doFigmaImport(); cb.remove();
    return [n0, document.querySelectorAll('#canvas .section-block').length, ok];
  });
  await wait(page);
  expect(n[1], '[전제] 가져옴 ' + JSON.stringify(n)).toBeGreaterThan(n[0]);
  expect(await anyMark(page)).toBe(false);
  expect(await editAndSave(page, s)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 0.9.13 판(대성 261128 · 현빈 «0.9.13 에 넣어라» · 조건 = 손 안 댄 옛 문서 열기 무변) — «사람 손 세 문» ═══════════════
 *   A1 ⓐ 패널 배경색(#ss-bg input·change) · A2 ⓐ 패널 칠 눈(숨김 → 밝음 걷힘) · B2 ⓑ 섹션 글을 어두운 프레임 안으로 끌어 넣음 · C1 ⓒ 자동 되돌림(사용자 색 걷고 대비)
 *   Z1 [그럴듯] 태그 바꿈(h3 → 본문) = 표식이 h3 값으로 남지 않고 본문 역할색 */
async function openFramePanel(page, fid) {
  await page.evaluate((fid) => window.showFrameProperties(document.getElementById(fid)), fid);
  await page.evaluate(() => { if (!document.getElementById('ss-bg-color')) document.getElementById('ss-fill-add')?.click(); });   // 칠 없음(투명) = 색 줄 없음 · 머리 ＋ 만(표준 Fill F2) → ＋ 로 켠다
  await page.waitForSelector('#ss-bg-color', { state: 'attached' });   // 피커 id = <접두>-color(color-picker.js wireColorField)
}
test('A1 ⓐ 패널 배경색 어둡게 → 그 프레임 글 밝아짐', async ({ page }) => {
  const { errs, s } = await scene(page);
  await openFramePanel(page, s.f);
  await page.evaluate(() => { const p = document.getElementById('ss-bg-color'); p.value = '#111111'; p.dispatchEvent(new Event('input', { bubbles: true })); p.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(await page.evaluate((fid) => getComputedStyle(document.getElementById(fid)).backgroundColor, s.f), '[전제] 칠 바뀜').toBe('rgb(17, 17, 17)');
  expect((await tone(page, s.ids[0])).computed).toBe(WHITE);
  expect((await tone(page, s.ids[1])).computed).toBe(OFF);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('A2 ⓐ 패널 칠 눈으로 숨김 → 자동 색 걷힘', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.ids[1]);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  expect((await tone(page, s.ids[1])).computed).toBe(OFF);
  await openFramePanel(page, s.f);
  await page.evaluate(() => document.getElementById('ss-fill-eye').click());
  expect(await page.evaluate((fid) => document.getElementById(fid).hasAttribute('data-fill-hidden'), s.f), '[전제] 숨김').toBe(true);
  expect(await tone(page, s.ids[1])).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('B2 ⓑ 섹션 글을 어두운 프레임 안으로 끌어 넣음 → 밝은 글', async ({ page }) => {
  const { errs, s } = await realFrameScene(page);
  expect(s.R && !s.tIn, '[전제] 진짜 프레임 · 글은 밖').toBe(true);
  expect(await fill(page, s.R, '#111111')).toBe(true);
  const out = await tone(page, s.t);
  expect(out.computed, '[전제] 밖에선 어두운 글').not.toBe(OFF);
  expect(await dragTo(page, s.t, '#' + s.R), '[전제] 프레임 안으로 옮겨짐').toBe(true);
  expect(await tone(page, s.t)).toEqual({ inline: OFF, mark: OFF, computed: OFF });
  expect(errs, errs.join('\n')).toEqual([]);
});
test('C1 ⓒ 글자색 «자동» 되돌림 → 사용자 색 걷고 프레임 대비 색', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await page.evaluate((id) => window.applyTextBlockColor(document.getElementById(id), '#333333'), s.ids[1])).toBe(true);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  expect((await tone(page, s.ids[1])).inline, '[전제] 사용자 색 그대로').toBe('rgb(51, 51, 51)');
  expect(await page.evaluate((id) => window.__gdTextTone?.resetFrameTextTone?.(document.getElementById(id)), s.ids[1])).toBe(1);
  expect(await tone(page, s.ids[1])).toEqual({ inline: OFF, mark: OFF, computed: OFF });
  expect(errs, errs.join('\n')).toEqual([]);
});
test('Z1 [그럴듯] 자동색 제목 → 본문으로 태그 바꿈 → 본문 역할색(h3 표식이 남지 않음)', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  expect((await tone(page, s.ids[0])).computed, '[전제] 제목 #fff').toBe(WHITE);
  await page.evaluate(([id, pk]) => { window.showTextProperties(document.getElementById(id)); (0, eval)(`(${pk})`)('tb-body'); }, [s.ids[0], String(pickTextKindIn)]);   // #364 ⓑ
  expect(await page.evaluate((id) => !!document.getElementById(id).querySelector('.tb-body'), s.ids[0]), '[전제] 본문으로 바뀜').toBe(true);
  expect(await tone(page, s.ids[0])).toEqual({ inline: OFF, mark: OFF, computed: OFF });
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 지디 독립 리뷰(261128 · 208877ceb) 고침 ════════════════════════════════════════════════
 *   O1 [리뷰①] 배경 불투명 <100(has-bg-opacity = 본체 transparent · ::before 가 칠함)인 어두운 칠 → 밝은 글
 *   O2 [리뷰①] 패널 «배경 투명도» 슬라이더 왕복(100→95→100) — 이미 붙은 자동색·표식 그대로
 *   O3 [리뷰①·지킴] 손 안 댄 글(표식 없음)은 불투명만 바꿔도 «칠이 어두울 때만» 규칙 그대로 — 밝은 칠 + 불투명 90 = 무변
 *   N4 [리뷰②] 바깥 프레임 칠 바꿈(ⓐ) — 안쪽 «칠 있는» 프레임 안 옛 글은 무변(가까운 칠 프레임 ≠ 뿌리)
 *   U1 [리뷰③] ⓐ 자동색 뒤 ⌘Z 한 번 = 칠·글자색·표식 같이 돌아옴 · redo = 같이 다시 */
const opa = (page, id, o) => page.evaluate(([id, o]) => window.updateFrameBlock(id, { bgOpacity: o }).ok, [id, o]);
test('O1 [리뷰①] 배경 불투명 90 어두운 칠 → 밝은 글(::before 칠을 읽음)', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await page.evaluate((id) => window.updateFrameBlock(id, { bg: '#111111', bgOpacity: 0.9 }).ok, s.f)).toBe(true);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('has-bg-opacity'), s.f), '[전제] ::before 길').toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed).toBe(WHITE);
  expect(await tone(page, s.ids[1])).toEqual({ inline: OFF, mark: OFF, computed: OFF });
  expect(errs, errs.join('\n')).toEqual([]);
});
test('O2 [리뷰①] 패널 배경 투명도 슬라이더 100→95→100 — 자동색·표식 그대로', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).computed).toBe(OFF);
  const want = await tone(page, s.ids[1]);
  await page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); window.showFrameProperties(f); }, s.f);
  for (const v of [95, 100]) {
    const ok = await page.evaluate((v) => { const sl = document.getElementById('ss-bgopa-num');   /* ★기대 바뀜(rpqa asks A2 · 지디 261128) — 늘 보이는 슬라이더 걷고 같은 값의 표준 숫자 칸(input·change 같은 길) */ if (!sl) return false; sl.value = String(v); sl.dispatchEvent(new Event('input', { bubbles: true })); sl.dispatchEvent(new Event('change', { bubbles: true })); return true; }, v);
    expect(ok, '[전제] 패널 배경 투명도 칸 있음').toBe(true);
    expect(await page.evaluate(([id, v]) => document.getElementById(id).classList.contains('has-bg-opacity') === (v < 100), [s.f, v]), `[전제] ${v} 반영`).toBe(true);
    expect(await tone(page, s.ids[1]), `불투명 ${v}`).toEqual(want);
  }
  expect(errs, errs.join('\n')).toEqual([]);
});
test('O3 [리뷰①·지킴] 밝은 칠 + 불투명 90 → 글 무변', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.ids[1]);
  expect(await page.evaluate((id) => window.updateFrameBlock(id, { bg: '#ffffff', bgOpacity: 0.9 }).ok, s.f)).toBe(true);
  expect(await tone(page, s.ids[1])).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('N4 [리뷰②] 바깥 프레임 칠 바꿈 — 안쪽 칠 프레임 안 옛 글 무변', async ({ page }) => {
  const { errs, s } = await scene(page);
  const inner = await page.evaluate(([f, t]) => {   // 옛 문서 꼴: 칠(#333) 있는 안쪽 프레임 B 안에 표식 없는 글
    const F = document.getElementById(f), B = document.createElement('div');
    B.className = 'frame-block'; B.id = 'frB_n4'; B.dataset.bg = '#333333'; B.style.backgroundColor = '#333333';
    F.appendChild(B); B.appendChild(document.getElementById(t)); return B.id;
  }, [s.f, s.ids[1]]);
  const before = await tone(page, s.ids[1]);
  expect(before.mark, '[전제] 옛 글 = 표식 없음').toBe(null);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[0])).computed, '[전제] 바깥 프레임 직속 글은 밝아짐').toBe(WHITE);
  expect(await tone(page, s.ids[1]), `안쪽 ${inner} 글`).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('U1 [리뷰③] ⓐ 자동색 뒤 ⌘Z 한 번 = 칠·글자색·표식 같이 · redo 같이', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.ids[1]);
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); });
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await page.evaluate(() => window.pushHistory?.());   // 끝 표본(패널 commit 과 같은 자리)
  const after = await tone(page, s.ids[1]);
  expect(after.mark, '[전제] 자동색 붙음').toBe(OFF);
  await page.evaluate(async () => { document.activeElement?.blur?.(); await window.undo(); });
  await expect.poll(async () => (await tone(page, s.ids[1]))).toEqual(before);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.bg || '', s.f), '칠도 같이').not.toBe('#111111');
  await page.evaluate(async () => { await window.redo(); });
  await expect.poll(async () => (await tone(page, s.ids[1]))).toEqual(after);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 0.9.14 294 후속(지디 리뷰 261128 · 빠뜨림 쪽) ════════════════════════════════════════════
 *   PM1 [276] 자동색 글 복사 → 칠 없는 둘째 섹션에 붙여넣기 → 옛 표식·밝은 색 걷힘(표식 든 글만 새 바탕에서 다시 잼) · 자 = 진짜 프레임 R + 제 글 프레임
 *   PM2 [276·지킴] 같은 어두운 프레임 안에 붙여넣기 → 자동색·표식 그대로
 *   LB1 [277] 자동색 본문 → 라벨 → 본문 되돌림 → 어두운 칠 위 다시 밝은 본문(라벨 색 걷힌 뒤 다시 잼)
 *   LB2 [277·지킴] 사용자 색 글 → 라벨 → 본문 → 사용자 색 그대로 */
/* 276 자 = 진짜 꼴(칠한 «진짜» 프레임 R 안 · 제 글 프레임에 든 글 하나) — scene() 의 f 는 «글 프레임 하나에 글 둘»이라
 *   복사가 글 프레임째(editor.js copySelected _flowTf · 칠까지) 담겨 둘이 붙었다(인텔 탐침 261129 · 시험 꼴 탓 · 앱 결함 아님). */
async function darkWithText(page) {
  const { errs, s } = await realFrameScene(page);
  expect(s.R && !s.tIn, '[전제] 진짜 프레임 · 글은 밖').toBe(true);
  const before = await tone(page, s.t);
  expect(await fill(page, s.R, '#111111')).toBe(true);
  expect(await dragTo(page, s.t, '#' + s.R), '[전제] 프레임 안으로 옮겨짐').toBe(true);
  await expect.poll(async () => (await tone(page, s.t)).mark, '[전제] 안에선 자동 밝은 글').toBe(OFF);
  return { errs, s, before };
}
async function pasteTextInto(page, srcId, where) {
  return page.evaluate(async ([id, where]) => {
    const c = document.getElementById('canvas'), tb = document.getElementById(id);
    let host;
    if (where === 'new-section') { const s0 = new Set(c.querySelectorAll('.section-block')); await window.addSection(); host = [...c.querySelectorAll('.section-block')].find((x) => !s0.has(x)); }
    else host = tb.closest('.frame-block:not([data-text-frame])');
    window.deselectAll(); tb.classList.add('selected'); window.copySelected();
    const seen = new Set(c.querySelectorAll('.text-block'));
    window.deselectAll(); window._activeFrame = null;
    if (where === 'new-section') window.selectSection(host); else tb.classList.add('selected');
    await window.pasteClipboard();
    const nu = [...c.querySelectorAll('.text-block')].filter((x) => !seen.has(x));
    return { n: nu.length, inHost: nu.map((x) => !!host && host.contains(x)), id: nu[0] && nu[0].id };
  }, [srcId, where]);
}
test('PM1 [0.9.14 276] 자동색 글 → 칠 없는 섹션에 붙여넣기 → 옛 표식·밝은 색 걷힘', async ({ page }) => {
  const { errs, s, before } = await darkWithText(page);
  const r = await pasteTextInto(page, s.t, 'new-section');
  await wait(page);
  expect([r.n, r.inHost], '[전제] 둘째 섹션에 하나 붙음').toEqual([1, [true]]);
  expect(await tone(page, r.id)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('PM2 [0.9.14 276·지킴] 같은 어두운 프레임 안에 붙여넣기 → 자동색·표식 그대로', async ({ page }) => {
  const { errs, s } = await darkWithText(page);
  const r = await pasteTextInto(page, s.t, 'same-frame');
  await wait(page);
  expect([r.n, r.inHost], '[전제] 같은 프레임에 하나 붙음').toEqual([1, [true]]);
  expect(await tone(page, r.id)).toEqual({ inline: OFF, mark: OFF, computed: OFF });
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ══ 0.9.14 278 — HTML5 dragend·자유배치 글 꺼냄 말고 «다른 끌기 길»이 문 ⓑ 를 안 지났다(지디 261129 길 셋)
 *   LP1 [③] 레이어 패널 끌어 넣기(섹션 목록 drop · insertIntoSec) — 어두운 프레임 안 글 → 섹션 흐름 → 자동 색 걷힘
 *   FD1 [①] 자유 프레임 안 «자식 프레임»째 마우스로 끌어 섹션으로 꺼냄(block-drag onUp _moveFrameIntoFlow) → 그 안 글 자동 색 걷힘
 *   FL1 [②] 떠 있는 글 마우스로 프레임 밖 섹션 직속(overlay-float _rehost) — 아래 LB 앞 */
test('LP1 [0.9.14 278 ③] 레이어 패널로 어두운 프레임 안 글을 섹션으로 → 자동 색 걷힘', async ({ page }) => {
  const { errs, s, before } = await darkWithText(page);
  const r = await page.evaluate((id) => {
    window.buildLayerPanel?.();
    const tb = document.getElementById(id), sec = tb.closest('.section-block');
    const kids = sec._layerEl?.querySelector('.layer-children');
    if (!kids) return { ok: false };
    const unit = tb.closest('.frame-block[data-text-frame]') || tb;
    window.layerDragSrc = { _dragTarget: unit }; window.layerMultiDragTargets = null;
    const ind = document.createElement('div'); ind.className = 'layer-drop-indicator'; kids.appendChild(ind);
    kids.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
    return { ok: true, out: !tb.closest('.frame-block:not([data-text-frame])') };
  }, s.t);
  expect(r, '[전제] 레이어 drop 으로 프레임 밖(섹션 흐름)').toEqual({ ok: true, out: true });
  expect(await tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('FD1 [0.9.14 278 ①] 어두운 자유 프레임 안 자식 프레임째 마우스로 꺼냄 → 그 안 글 자동 색 걷힘', async ({ page }) => {
  const { errs, s } = await realFrameScene(page);
  expect(s.R && !s.tIn, '[전제] 진짜 프레임 · 글은 밖').toBe(true);
  const before = await tone(page, s.t);
  expect(await fill(page, s.R, '#111111')).toBe(true);
  const F2 = await page.evaluate((R) => {
    const c = document.getElementById('canvas'), r = document.getElementById(R);
    const f0 = new Set(c.querySelectorAll('.frame-block'));
    window.deselectAll(); r.classList.add('selected'); window._activeFrame = r; window.addFrameBlock();
    const f = [...c.querySelectorAll('.frame-block')].find((x) => !f0.has(x) && !x.dataset.textFrame);
    window._activeFrame = null; window.deselectAll();
    if (!f) return null;
    if (!r.contains(f)) { r.appendChild(f); }
    f.style.position = 'absolute'; f.style.left = '20px'; f.style.top = '20px'; f.style.width = '160px'; f.style.height = '120px';
    f.dataset.offsetX = '20'; f.dataset.offsetY = '20'; delete f.dataset.freeLayout;
    f.style.background = 'transparent'; f.dataset.bg = 'transparent';   // 새 프레임 기본 칠 = 흰(block-factory makeFrameBlock) → 비춰야 R 의 어두운 칠 위
    return f.id;
  }, s.R);
  expect(F2, '[전제] R 안 자식 프레임').toBeTruthy();
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await _raf2(page);   // free-frame-dragout-into-frame scene 과 같이 다시 열어 바인딩
  expect(await dragTo(page, s.t, '#' + F2), '[전제] 글이 자식 프레임 안').toBe(true);
  await expect.poll(async () => (await tone(page, s.t)).mark, '[전제] 어두운 R 위 = 자동 밝은 글').toBe(OFF);
  await page.evaluate((R) => { window.deselectAll(); window._activeFrame = null; document.getElementById(R).scrollIntoView({ block: 'center' }); }, s.R); await _raf2(page);
  const tp = await page.evaluate((R) => { const r = document.getElementById(R).getBoundingClientRect();   // 섹션 안·프레임 밖 빈 자리(free-frame-dragout-into-frame «음성» 은 R 오른쪽 60)
    for (const [x, y] of [[r.right + 60, r.top + 40], [r.left + 40, r.bottom + 40], [r.right + 20, r.bottom - 20], [r.left - 40, r.top + 40]]) { const ch = document.elementsFromPoint(x, y); if (ch.some((e) => e.classList?.contains('section-block')) && !ch.some((e) => e.classList?.contains('frame-block'))) return { x, y }; }
    return null; }, s.R);
  expect(tp, '[전제] 섹션 안 프레임 밖 빈 자리').toBeTruthy();
  // F2 가운데(글은 위 23px) — 진입 전 자식 프레임은 pointer-events:none(실측) → 첫 더블클릭이 R 진입, 다음이 F2 고름
  const w = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, F2);
  for (let i = 0; i < 6 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), F2)); i++) { await page.mouse.dblclick(w.x, w.y); await _raf2(page); }   // B안(현빈 261107): 자식은 더블클릭으로 진입(free-frame-dragout-into-frame pick 과 같은 꼴)
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), F2), '[전제] F2 골라짐').toBe(true);
  await page.mouse.move(w.x, w.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(w.x + (tp.x - w.x) * i / 12, w.y + (tp.y - w.y) * i / 12); await _raf2(page); }
  await page.mouse.up(); await _raf2(page);
  expect(await page.evaluate(([R, F]) => !document.getElementById(R).contains(document.getElementById(F)) && !!document.getElementById(F).closest('.section-inner'), [s.R, F2]), '[전제] 자식 프레임이 R 밖 섹션 흐름으로').toBe(true);
  expect(await tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
const mouseDrag = async (page, a, b, n = 12) => {   // 한 손 끌기(n 걸음 · 걸음마다 raf2)
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  for (let i = 1; i <= n; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await _raf2(page); }
  await page.mouse.up(); await _raf2(page);
};
/* FL1 [278 ②] 떠 있는(IAL) 글이 어두운 프레임 안 → 마우스로 섹션 빈 자리에 놓음(overlay-float onUp _rehost → 섹션 직속) → 자동 색 걷힘 */
test('FL1 [0.9.14 278 ②] 어두운 프레임 안 떠 있는 글을 마우스로 섹션으로 → 자동 색 걷힘', async ({ page }) => {
  const { errs, s, before } = await darkWithText(page);
  const pre = await page.evaluate((id) => { const OF = window.OverlayFloat, tb = document.getElementById(id);
    const p = OF.posElOf(tb.closest('.frame-block[data-text-frame]') || tb) || tb; OF.enterFloat(p); window.deselectAll(); window._activeFrame = null;
    return { ov: p.dataset.overlayBlock ?? null, inDark: !!OF.floatHostOf(p)?.closest('.frame-block:not([data-text-frame])') }; }, s.t);
  expect(pre, '[전제] 떠 있음 · 어두운 프레임 안').toEqual({ ov: 'true', inDark: true });
  await expect.poll(async () => (await tone(page, s.t)).mark, '[전제] 떠도 자동 밝은 글').toBe(OFF);
  await page.evaluate((R) => document.getElementById(R).scrollIntoView({ block: 'center' }), s.R); await _raf2(page);
  const tp = await page.evaluate((R) => { const r = document.getElementById(R).getBoundingClientRect();
    for (const [x, y] of [[r.right + 60, r.top + 40], [r.left + 40, r.bottom + 40], [r.right + 20, r.bottom - 20], [r.left - 40, r.top + 40]]) { const ch = document.elementsFromPoint(x, y); if (ch.some((e) => e.classList?.contains('section-block')) && !ch.some((e) => e.classList?.contains('frame-block'))) return { x, y }; }
    return null; }, s.R);
  expect(tp, '[전제] 섹션 안 프레임 밖 빈 자리').toBeTruthy();
  const w = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s.t);
  const picked = () => page.evaluate((id) => { const tb = document.getElementById(id); const p = window.OverlayFloat.posElOf(tb.closest('.frame-block[data-text-frame]') || tb) || tb; return p.classList.contains('selected') || !!p.querySelector('.selected'); }, s.t);
  // 진입 전 떠 있는 글은 pointer-events:none · 누름이 R 로 샌다(인텔 탐침) → 더블 = R 진입 + 글 고름(편집 아님 · free-sibling S7 dragCircle 과 같은 손짓)
  for (let i = 0; i < 3 && !(await picked()); i++) { await page.mouse.dblclick(w.x, w.y); await _raf2(page); }
  expect(await picked(), '[전제] 떠 있는 글 단위 골라짐').toBe(true);
  await mouseDrag(page, w, tp);
  expect(await page.evaluate((id) => { const OF = window.OverlayFloat, tb = document.getElementById(id); const p = OF.posElOf(tb.closest('.frame-block[data-text-frame]') || tb) || tb;
    return { ov: p.dataset.overlayBlock ?? null, inFrame: !!OF.floatHostOf(p)?.closest('.frame-block:not([data-text-frame])') }; }, s.t), '[전제] 떠 있는 채 프레임 밖(섹션 직속)').toEqual({ ov: 'true', inFrame: false });
  expect(await tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
const setType = (page, id, cls) => page.evaluate(([id, cls, pk]) => { const tb = document.getElementById(id); window.deselectAll(); tb.classList.add('selected'); window.showTextProperties(tb); (0, eval)(`(${pk})`)(cls); return !!tb.querySelector('.' + cls); }, [id, cls, String(pickTextKindIn)]);   // #364 ⓑ
/* 278 ③ 프레임 줄 — 레이어 줄을 «프레임» 줄 가운데에 놓음(layer-panel-items _bindLayerInto → ss._acceptIntoFrame) · 미카사 27판 D278-3a·3f */
const layerDropOnFrameRow = (page, unitOf, frameId) => page.evaluate(([id, F]) => {
  window.buildLayerPanel?.();
  const tb = document.getElementById(id), fr = document.getElementById(F);
  const unit = tb.closest('.frame-block[data-text-frame]') || tb;
  const row = fr._layerItem || [...document.querySelectorAll('.layer-item')].find((w) => w._dragTarget === fr);
  if (!row) return { ok: false, why: 'row' };
  const r = row.getBoundingClientRect();
  window.layerDragSrc = { _dragTarget: unit }; window.layerMultiDragTargets = null;
  const ev = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  row.dispatchEvent(new DragEvent('dragover', ev));
  const into = row.classList.contains('layer-drop-into');
  row.dispatchEvent(new DragEvent('drop', ev));
  return { ok: true, into, inF: fr.contains(tb) };
}, [unitOf, frameId]);
test('LR1 [0.9.14 278 ③] 섹션 글을 레이어 «어두운 프레임» 줄 가운데에 놓음 → 밝은 글', async ({ page }) => {
  const { errs, s } = await realFrameScene(page);
  expect(s.R && !s.tIn, '[전제] 진짜 프레임 · 글은 밖').toBe(true);
  expect(await fill(page, s.R, '#111111')).toBe(true);
  expect(await layerDropOnFrameRow(page, s.t, s.R), '[전제] 프레임 줄 안으로 표시 · 들어감').toEqual({ ok: true, into: true, inF: true });
  await expect.poll(async () => (await tone(page, s.t)).mark, '어두운 프레임 안 = 자동 밝은 글').toBe(OFF);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('LR2 [0.9.14 278 ③] 어두운 프레임 안 자동색 글을 레이어 «흰 프레임» 줄 가운데에 놓음 → 자동 색 걷힘', async ({ page }) => {
  const { errs, s, before } = await darkWithText(page);
  const W = await page.evaluate(() => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const fs0 = new Set(c.querySelectorAll('.frame-block')); window.addFrameBlock(); window.deselectAll(); return [...c.querySelectorAll('.frame-block')].find((x) => !fs0.has(x) && !x.dataset.textFrame)?.id; });
  expect(W, '[전제] 흰 프레임').toBeTruthy();
  expect(await layerDropOnFrameRow(page, s.t, W), '[전제] 흰 프레임 줄 안으로 표시 · 들어감').toEqual({ ok: true, into: true, inF: true });
  await expect.poll(async () => tone(page, s.t), '흰 프레임 안 = 섹션에 있던 때 색').toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
/* 303 FLOW-TEXT-CANVAS-DROP-INTO-DARK-FRAME-01(미카사 29·31판) — 레이어로 자유 프레임에 넣었다 섹션으로 뺀 글은 draggable 이 안 돌아와 캔버스 HTML5 끌기가 안 선다(뺀 길 = layer-panel _dropFreeCoords 가 좌표만 걷음).
   캔버스 끌기로 넣은 글은 자동색이 dragend(기록 «뒤»)에 붙어 ⌘Z 가 두 칸. */
async function chainOut(page, s) {   // 레이어 Body → Frame 줄 가운데(받기 몸 _acceptIntoFrame) → 레이어 섹션 층 drop
  await page.evaluate(([t, R]) => { const tb = document.getElementById(t); const u = tb.closest('.frame-block[data-text-frame]') || tb; document.getElementById(R)._acceptIntoFrame(u, null); }, [s.t, s.R]);
  await page.evaluate((t) => { window.buildLayerPanel?.(); const tb = document.getElementById(t); const kids = tb.closest('.section-block')._layerEl?.querySelector('.layer-children');
    const u = tb.closest('.frame-block[data-text-frame]') || tb; window.layerDragSrc = { _dragTarget: u }; window.layerMultiDragTargets = null;
    const ind = document.createElement('div'); ind.className = 'layer-drop-indicator'; kids.insertBefore(ind, kids.children[1] || null); kids.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true })); }, s.t);
}
const unitSel = (page, t) => page.evaluate((t) => '#' + ((document.getElementById(t).closest('.frame-block[data-text-frame]') || document.getElementById(t)).id), t);
async function mouseDragInto(page, usel, R) {   // 고르기 한 번 → 다시 잰 자리에서 진짜 마우스로 끌어 프레임 가운데
  const ctr = (sel) => page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  let a = await ctr(usel); await page.mouse.click(a.x, a.y); await wait(page); a = await ctr(usel); const b = await ctr('#' + R);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  for (let i = 1; i <= 16; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 16, a.y + (b.y - a.y) * i / 16); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); }
  await page.mouse.up(); await wait(page);
}
test('LC1 [0.9.14 303 ①] 레이어로 어두운 자유 프레임에 넣었다 섹션으로 뺀 글 — 끌 수 있고(draggable) · 캔버스로 다시 넣으면 밝은 글', async ({ page }) => {
  const { errs, s } = await realFrameScene(page);
  expect(await fill(page, s.R, '#222222')).toBe(true);
  await page.evaluate((R) => { document.getElementById(R).dataset.freeLayout = 'true'; }, s.R);
  await chainOut(page, s);
  const usel = await unitSel(page, s.t);
  expect(await page.evaluate(([t, R]) => ({ out: !document.getElementById(R).contains(document.getElementById(t)), mark: document.getElementById(t).querySelector('[class^="tb-"]').dataset.toneAuto ?? null }), [s.t, s.R]), '[전제] 사슬 끝 = 섹션 · 표식 걷힘').toEqual({ out: true, mark: null });
  expect(await page.evaluate((sel) => document.querySelector(sel).getAttribute('draggable'), usel), '뺀 글 단위 = 흐름 HTML5 끌기 다시 섬').toBe('true');
  await mouseDragInto(page, usel, s.R);
  expect(await page.evaluate(([t, R]) => document.getElementById(R).contains(document.getElementById(t)), [s.t, s.R]), '캔버스 끌기로 들어감').toBe(true);
  await expect.poll(async () => (await tone(page, s.t)).mark, '들어간 뒤 자동 밝은 글').toBe(OFF);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('LC2 [0.9.14 303 곁] 섹션 흐름 글을 캔버스로 어두운 프레임에 넣고 ⌘Z 한 번 = 섹션으로 · 85(옮김과 자동색이 한 칸)', async ({ page }) => {
  const { errs, s } = await realFrameScene(page);
  const before = await tone(page, s.t);
  expect(await fill(page, s.R, '#222222')).toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  await mouseDragInto(page, await unitSel(page, s.t), s.R);
  await expect.poll(async () => (await tone(page, s.t)).mark, '[전제] 들어가 밝은 글').toBe(OFF);
  await page.mouse.click(5, 600); await page.keyboard.press('Meta+z'); await wait(page);
  expect(await page.evaluate(([t, R]) => !document.getElementById(R).contains(document.getElementById(t)), [s.t, s.R]), '⌘Z 한 번 = 섹션으로').toBe(true);
  expect(await tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('LB1 [0.9.14 277] 자동색 본문 → 라벨 → 본문 → 어두운 칠 위 다시 밝은 본문', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.ids[1])).mark).toBe(OFF);
  expect(await setType(page, s.ids[1], 'tb-label'), '[전제] 라벨').toBe(true);
  expect(await setType(page, s.ids[1], 'tb-body'), '[전제] 본문으로 되돌림').toBe(true);
  expect(await tone(page, s.ids[1])).toEqual({ inline: OFF, mark: OFF, computed: OFF });
  expect(errs, errs.join('\n')).toEqual([]);
});
test('LB2 [0.9.14 277·지킴] 사용자 색 글 → 라벨 → 본문 → 사용자 색 그대로', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.f, '#111111')).toBe(true);
  await page.evaluate((id) => { const e = document.getElementById(id).querySelector('.tb-body'); e.style.color = 'rgb(200, 0, 0)'; delete e.dataset.toneAuto; }, s.ids[1]);
  expect(await setType(page, s.ids[1], 'tb-label')).toBe(true);
  expect(await setType(page, s.ids[1], 'tb-body')).toBe(true);
  const t = await tone(page, s.ids[1]);
  expect([t.inline, t.mark]).toEqual(['rgb(200, 0, 0)', null]);
  expect(errs, errs.join('\n')).toEqual([]);
});
