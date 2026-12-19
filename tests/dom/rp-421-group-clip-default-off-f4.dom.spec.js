/* rp-421-group-clip-default-off-f4.dom.spec.js — #421 덧(지디 (가) 끝까지 · f7 옛 문서 잼 뒤 · 바탕 train c1514f008 · 고칠 손 f7)
 *   R1 키 없는 그룹(data-clip-content 없음) = 패널 Clip content(#ss-clip-toggle) 꺼짐 + 넘친 내용 안 자름(computed overflow 'visible')
 *      ⓘ 밖 점 누름 잡힘은 단언 0 — 그룹 자식은 들어가기 전 누름이 안 닿음(f7 머리에서도 hit false · 자름과 무관)
 *   K1 키 'true' 그룹 = 자름(패널 켜짐 · computed overflow clip·hidden · 그룹 밖 점 = 자식 아님)
 *   K0 키 'false' 그룹 = 안 자름(축 명부 끔 쪽 칸 · clipContent = 'false' · overflow visible)
 *   G  그룹 아닌 것 무변: 자유 프레임(키 없음) · 섹션 = 패널 Clip content·computed overflow·밖 점 잡힘이 train c1514f008 값 그대로
 *   기존 rp-421 K1(Clip content 켬 = 자름)·K2(둥근) = 그 파일 그대로. 고정 대기 0 · ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const OUT = 150;   // 자식을 왼쪽으로 내민 양(px · 캔버스 배율 0.4 면 화면 60)
async function scene(page, kind) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ kind, OUT }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sG'; window.deselectAll(); window.selectSection(sec);
    const pre = new Set(document.querySelectorAll('.asset-block'));
    window.addAssetBlock('standard');
    const a = [...document.querySelectorAll('.asset-block')].find((e) => !pre.has(e)); a.id = 'aG';
    let box = null;
    if (kind === 'group') {
      window.deselectAll(); window.toggleBlockSelect ? window.toggleBlockSelect(a) : a.classList.add('selected'); window.groupSelectedBlocks();
      box = a.closest('.frame-block[data-group="true"]');
    } else if (kind === 'frame') {
      const pf = new Set(sec.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(sec); window.addFrameBlock();
      box = [...sec.querySelectorAll('.frame-block')].find((e) => !pf.has(e) && !e.dataset.textFrame);
      if (box && box.dataset.freeLayout === 'true') { box.appendChild(a.closest('.row') && a.closest('.row') !== box ? a : a); a.style.position = 'absolute'; a.style.top = '20px'; }
    }
    if (box) { box.id = 'bG'; delete box.dataset.clipContent; }
    /* 자식을 상자 왼쪽 밖으로 OUT 만큼 내밂(그룹·자유 프레임 = 절대 자식) */
    if (box) {   // 상자를 섹션 왼쪽 변에서 200 들임(섹션 안 overflow-x clip 이 따로 자르지 않게) · 자식 = 상자 왼쪽 밖 OUT
      box.style.width = '400px'; box.style.marginLeft = '200px'; box.style.left = '0px';   // 상자를 좁혀 섹션 안쪽 가운데로(섹션 overflow-x clip 밖 0)
      a.style.left = `${-OUT}px`;
    }
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); sec.scrollIntoView({ block: 'center' });
    return { box: box ? box.id : null };
  }, { kind, OUT });
  await raf(page);
  return { errs, ...ids };
}
const probe = (page, id) => page.evaluate((id) => {
  const box = document.getElementById(id), a = document.getElementById('aG'), br = box.getBoundingClientRect(), ar = a.getBoundingClientRect();
  const p = { x: Math.round((ar.left + br.left) / 2), y: Math.round(ar.top + Math.min(ar.height, br.height) / 2) };   // 자식 중 상자 밖 쪽 가운데
  const si = box.closest('.section-block').querySelector('.section-inner').getBoundingClientRect();
  const hit = document.elementFromPoint(p.x, p.y);
  return { ov: getComputedStyle(box).overflow, out: Math.round(br.left - ar.left), inSec: p.x > si.left && p.x < si.right, hit: !!hit && (hit === a || a.contains(hit)) };
}, id);
const panelClip = (page, id) => page.evaluate((id) => { const el = document.getElementById(id); window.deselectAll(); el.classList.add('selected');
  if (el.classList.contains('section-block')) window.selectSection(el); else window.showFrameProperties(el);
  const t = document.getElementById('ss-clip-toggle') || document.querySelector('#panel-right [id$="clip-toggle"]'); return t ? { id: t.id, on: !!t.checked } : null; }, id);

test('R1 #421 키 없는 그룹 = 패널 Clip content 꺼짐 + 넘친 내용 보임', async ({ page }) => {
  const s = await scene(page, 'group');
  expect(s.box, '[전제] 그룹 만듦').toBe('bG');
  expect(await page.evaluate(() => document.getElementById('bG').hasAttribute('data-clip-content')), '[전제] 키 없음').toBe(false);
  const p = await probe(page, 'bG');
  expect([p.out >= 40, p.inSec], `[전제] 자식이 그룹 왼쪽 밖으로 ≥ 40 나옴 · 잰 점 = 섹션 안 (${JSON.stringify(p)})`).toEqual([true, true]);
  const pc = await panelClip(page, 'bG');
  console.log('[R1]', JSON.stringify({ p, pc }));
  expect({ panelOn: pc?.on, ov: p.ov }, 'R1 ★키 없는 그룹 = 패널 꺼짐 · computed overflow visible(넘친 내용 안 자름)').toEqual({ panelOn: false, ov: 'visible' });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 키 true 그룹 = 자름', async ({ page }) => {
  const s = await scene(page, 'group');
  await page.evaluate(() => { document.getElementById('bG').dataset.clipContent = 'true'; }); await raf(page);
  const p = await probe(page, 'bG'); const pc = await panelClip(page, 'bG');
  console.log('[K1]', JSON.stringify({ p, pc }));
  expect(['clip', 'hidden'], `[전제] 키 true = computed overflow 자름 (${p.ov})`).toContain(p.ov);
  expect({ panelOn: pc?.on, hit: p.hit }, 'K1 키 true 그룹 = 패널 켜짐 · 밖 점 = 자식 아님').toEqual({ panelOn: true, hit: false });
  expect(s.errs).toEqual([]);
});
test('K0 [대조] 키 false 그룹 = 안 자름(끔 쪽 칸)', async ({ page }) => {
  const s = await scene(page, 'group');
  await page.evaluate(() => { document.getElementById('bG').dataset.clipContent = 'false'; }); await raf(page);
  const p = await probe(page, 'bG');
  expect(p.ov, '[전제] 키 false = computed overflow').toBe('visible');
  expect(s.errs).toEqual([]);
});
const G_NOW = { frame: { ov: 'clip', hit: false, panelOn: true }, section: { ov: 'visible', inner: 'clip visible', panelOn: null } };   // train c1514f008 · f7 4e1ce763d 둘 다 같은 값(첫 판에서 잼)
test('G 그룹 아닌 것 무변 — 자유 프레임(키 없음) · 섹션', async ({ page }) => {
  const s = await scene(page, 'frame');
  const fr = s.box ? { ...(await probe(page, 'bG')), panel: await panelClip(page, 'bG') } : null;
  const sec = await page.evaluate(() => { const e = document.getElementById('sG'); return { ov: getComputedStyle(e).overflow, inner: getComputedStyle(e.querySelector('.section-inner')).overflow }; });
  const secPanel = await panelClip(page, 'sG');
  const got = { frame: fr && { ov: fr.ov, hit: fr.hit, panelOn: fr.panel?.on ?? null }, section: { ...sec, panelOn: secPanel?.on ?? null } };
  console.log('[G]', JSON.stringify(got));
  expect(got, 'G 그룹 아닌 것 = train c1514f008 그대로').toEqual(G_NOW);
  expect(s.errs).toEqual([]);
});
