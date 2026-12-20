/* rp-433-conflict-mine-no-ui-f4.dom.spec.js — #433 ②(지디 · 탑 261220 · 바탕 train 7688f3c9e · 고칠 손 f7 · 시험만)
 *   충돌 «mine» 사본(collab/sync.js 지금 페이지 갈래 — :635 kept mineHtml = el.outerHTML · :644 replaced replacedMine = el.outerHTML)이
 *   살아 있는 섹션 바이트라 편집기 툴바(.section-toolbar · button[onclick])가 섞인다 → 되살리기·충돌 창이 그 글을 쓴다.
 *   기대: mineHtml 에 .section-toolbar 0 · on* 0 · 충돌 창 발췌(conflict-ui.js excerpt 와 같은 셈) = 섹션 글뿐(✨ 0).
 *   [전제] 살아 있는 섹션엔 툴바 + on* 있음(빨이 장면 탓 아님) · 충돌이 그 꼴(kept / replaced)로 남음.
 *   다른 페이지 갈래(:599)는 page.canvas(직렬화된 글)에서 떠 툴바 없음 = 이 시험 밖(collab-review T5 가 그 길).
 *   하네스 = collab-review.dom.spec.js boot 그대로(가짜 서버) · hasUnsavedChanges 만 false 로(미저장 보류 갈래를 안 타게 — 재는 건 충돌 사본). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
async function boot(page) {
  await bootApp(page);
  await page.evaluate((PNG) => {
    const M = window.marketMerge;
    window.__txt = (id, t, n = 1) => `<div class="section-block" id="${id}" data-section="${n}"><div class="section-hitzone"></div><div class="section-inner"><div class="tb">${t}</div></div></div>`;   // 앱이 틀을 붙인 꼴 — 보낸 쪽 글도 이 꼴이다
    window.__img = (id, pid, f = 'a.png') => `<div class="section-block" id="${id}"><div class="section-inner"><div data-img-src="goya-asset://${pid}/${f}"></div></div></div>`;
    window.__hash = (h) => M.hash(M.normSection(new DOMParser().parseFromString(h, 'text/html').querySelector('.section-block')));
    Object.assign(window, { __log: [], __pushes: [], __reads: [], __seqCalls: [], __errs: [], __seq: 5, __gate: {}, __pushGate: null, __files: { 'proj_a/a.png': PNG, 'proj_a/b.png': PNG + 'BB', 'proj_a/c.png': PNG + 'CC' } });
    window.addEventListener('unhandledrejection', (e) => window.__errs.push(String(e.reason)));
    window.saveProjectToFile = async () => ({ ok: true });
    window.electronAPI = Object.assign({}, window.electronAPI, {
      assetsReadAsDataUri: async ({ projectId, filename }) => {
        const k = projectId + '/' + filename; window.__reads.push(k);
        if (window.__gate[k]) await window.__gate[k];
        return window.__files[k] ? { ok: true, dataUri: window.__files[k] } : { ok: false, error: 'not found' };
      },
      collab: {
        ref: async () => ({ ok: true, ref: window.__ref || { collabId: 'cb_t', seq: 5, role: 'member' } }),
        pull: async (q) => ({ ok: true, seq: window.__seq, serverSeq: window.__seq, patches: window.__log.filter(p => p.seq > q.sinceSeq && p.actorId !== q.actorId), presence: [], sections: window.__sections || [] }),
        push: async (q) => {
          if (window.__pushGate) await window.__pushGate;
          const p = q.patches[0]; const seq = ++window.__seq;
          window.__log.push({ ...p, seq }); window.__pushes.push({ room: q.collabId, sectionId: p.sectionId, html: p.html, seq });
          return { ok: true, seq, accepted: [{ sectionId: p.sectionId, seq }], conflicts: [] };
        },
        seq: async (p) => { window.__seqCalls.push(p); return { ok: true, seq: p.seq }; },
        invites: async () => ({ ok: true, invites: [], projects: [] }),
      },
    });
    window.COLLAB_ENABLED = true;
    window.__canvas = (h) => { document.getElementById('canvas').innerHTML = h; window.rebindAll({ preserveHistory: true }); };
    window.__other = (id, t, pageId = window.state.currentPageId, html = window.__txt(id, t)) => { const seq = ++window.__seq; window.__log.push({ pageId, sectionId: id, html, hash: window.__hash(html), actorId: 'other', seq, baseSeq: seq - 1 }); return seq; };
    window.__snap = (over) => (over ? JSON.stringify(over) : window.serializeProject());   // 진짜 자동저장이 쏘는 글
    window.__saved = (over) => new Promise((res) => { const off = window.collabSync.onEvent((e) => { if (e.type === 'pushed') { off(); res(); } }); window.dispatchEvent(new CustomEvent('gd:project-saved', { detail: { snap: window.__snap(over) } })); });
    window.__hold = (k) => { let open; window.__gate[k] = new Promise(r => { open = r; }); return () => { delete window.__gate[k]; open(); }; };
    window.__waitRead = async (k) => { while (!window.__reads.includes(k)) await new Promise(r => requestAnimationFrame(r)); };
  }, PNG);
}
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
async function scene(page, id) {
  await boot(page);
  return page.evaluate((id) => {
    window.hasUnsavedChanges = () => false;
    window.__canvas(window.__txt(id, 'X0'));
    const s = document.getElementById(id);
    window._ensureMemoButton?.(s); window._ensureProtectionButton?.(s); window.bindVariationToolbarBtn?.(s);
    window.__excerpt = (html) => { const d = new DOMParser().parseFromString(html || '', 'text/html'); const t = (d.body.textContent || '').replace(/\s+/g, ' ').trim(); return t.length > 60 ? t.slice(0, 60) + '…' : t; };   // conflict-ui.js:14 excerpt 그대로
    window.__bad = (h) => ({ toolbar: (h.match(/section-toolbar/g) || []).length, on: [...h.matchAll(/\son[a-z]+\s*=/gi)].map((m) => m[0].trim()), sparkle: (h.match(/✨/g) || []).length });
    const tb = s.querySelector('.section-toolbar');
    return { tb: !!tb, on: [...s.querySelectorAll('*')].some((e) => [...e.attributes].some((a) => /^on/i.test(a.name))) };
  }, id);
}
test('R1 kept 충돌(sync.js:635) — mine 사본에 툴바·on* 0 · 발췌 = 섹션 글', async ({ page }) => {
  const L = await scene(page, 'secK');
  expect(L, '[전제] 살아 있는 섹션에 툴바 + on*').toEqual({ tb: true, on: true });
  const r = await page.evaluate(async () => {
    await window.collabSync.start('proj_a');
    await window.collabSync.tick();
    window.__other('secK', '상대옛글');            // seq 6 · 내가 아직 안 받음
    document.querySelector('#secK .tb').textContent = 'K1';
    await window.__saved();                          // 내 push seq 7 → mine 7
    await window.collabSync.tick();                  // seq 6 ≤ 7 → kept
    const c = window.collabSync.conflicts().find((x) => x.sectionId === 'secK');
    return c ? { mode: c.mode, bad: window.__bad(c.mineHtml), ex: window.__excerpt(c.mineHtml), live: document.querySelector('#secK .tb').textContent } : null;
  });
  console.log('[R1]', JSON.stringify(r));
  expect(r && r.mode, '[전제] kept 충돌이 남음').toBe('kept');
  expect(r.live, '[전제] 내 판 유지').toBe('K1');
  expect(r.bad, 'R1 ★kept mine 사본에 툴바·on*·✨').toEqual({ toolbar: 0, on: [], sparkle: 0 });
  expect(r.ex, 'R1 충돌 창 발췌 = 섹션 글뿐').toBe('K1');
});
test('R2 replaced 충돌(sync.js:644) — 덮인 내 판 사본에 툴바·on* 0 · 발췌 = 섹션 글', async ({ page }) => {
  const L = await scene(page, 'secR');
  expect(L, '[전제] 살아 있는 섹션에 툴바 + on*').toEqual({ tb: true, on: true });
  const r = await page.evaluate(async () => {
    await window.collabSync.start('proj_a');
    await window.collabSync.tick();
    document.querySelector('#secR .tb').textContent = 'R1';
    await window.__saved();                          // 내 push seq 6 → mine 6
    const html = window.__txt('secR', '상대새글'); const seq = ++window.__seq;
    window.__log.push({ pageId: window.state.currentPageId, sectionId: 'secR', html, hash: window.__hash(html), actorId: 'other', seq, baseSeq: 5 });   // 내 push 를 못 본 채(baseSeq 5 < 6) 더 늦게 올림
    await window.collabSync.tick();
    const c = window.collabSync.conflicts().find((x) => x.sectionId === 'secR');
    return c ? { mode: c.mode, bad: window.__bad(c.mineHtml), ex: window.__excerpt(c.mineHtml), live: document.querySelector('#secR .tb').textContent } : null;
  });
  console.log('[R2]', JSON.stringify(r));
  expect(r && r.mode, '[전제] replaced 충돌이 남음').toBe('replaced');
  expect(r.live, '[전제] 상대 판이 붙음').toBe('상대새글');
  expect(r.bad, 'R2 ★replaced mine 사본에 툴바·on*·✨').toEqual({ toolbar: 0, on: [], sparkle: 0 });
  expect(r.ex, 'R2 충돌 창 발췌 = 섹션 글뿐').toBe('R1');
});
