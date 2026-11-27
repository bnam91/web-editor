/* fx-particles-anim — 파티클 «움직임»(v1.5 ⑴)을 ★앱에서 ★진짜 층을 놓고 잰다.
 *
 * ★★단위(tests/unit/fx-particles-animate)는 ★셈만 잰다 — ★「정말 움직이나」는 ★여기 몫이다.
 *
 * ★★⛔프레임을 ★기다리지 않는다 — ★`ParticlesAnim.step(tMs)` 에 ★시각을 ★손으로 넣는다.
 *   ★까닭: ★부하는 ★느리게만이 아니라 ★★«틀리게»도 만든다(고정 대기 위의 검사는 값을 잃는다).
 *
 * ★★안 재는 것(⛔「닫았다」로 적지 않는다):
 *   · ★`prefers-reduced-motion` ⇒ ★★v1.5 ⑵ ★미착수
 *   · ★뷰포트 컬링 ⇒ ★★v1.5 ⑶ ★미착수 — ★지금 루프는 ★안 보이는 섹션도 ★돈다
 *   · ★사람 눈에 ★자연스러운가 ⇒ ★QA 몫
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const VIEW_W = 1440, VIEW_H = 1000;

/** 섹션 하나를 만들고 ★파티클을 ★켠다. ⛔층을 손으로 만들지 않는다 — ★앱이 그리는 그 길이다.
 *  ★`cfg.play`(1017t1a6) — ★true 면 ★«사람이 ▶를 누른 뒤»로 옮긴다(★기본값=정지가 됐으므로).
 *    ⛔`play` 를 ★`writeParticles` 로 ★같이 넘기지 않는다 — ★그러면 ★저장 설정(JSON)에 ★엉뚱한
 *    키가 샌다(1017t1a6 의 ★«저장물 무접촉» 계약과 ★충돌). */
async function setup(page, cfg) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await bootApp(page);
  await page.evaluate((c) => {
    const { play, ...particleCfg } = c || {};
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div>'
      + '<div class="section-inner" style="padding-left:40px;padding-right:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, ...particleCfg });
    window.applySectionParticles?.(sec) ?? window.watchAllParticles?.(document);
    /* ★1017t1a6 — ★기본값이 ★정지라 ★손으로 step() 재는 수트는 ★먼저 ★눌러야 ★움직인다. */
    if (play) window.ParticlesAnim?.setPaused?.(sec, false);
    /* ★★살아 있는 ★rAF 루프를 ★세운다 — ⛔안 세우면 ★그 루프가 ★내 step() 사이에 ★덮어쓴다.
       ★2026-10-09 실측: ★V2 의 ★결정성 줄이 ★그래서 ★빨갰다(★제품 흠이 아니라 ★내 자의 흠).
       ⇒ ★이 수트는 ★시각을 ★손으로 넣어 잰다 ⇒ ★★«쓰는 자»가 ★하나여야 한다. */
    window.ParticlesAnim?.stop?.();
  }, cfg);
  await page.waitForTimeout(150);
  return errs;
}

/** ★★전제 — ★지금 ★쓰는 자가 ★나 하나인가. ⛔이걸 안 세우면 ★아래 수가 ★누구 것인지 모른다. */
async function assertOnlyWriter(page) {
  const a = await marks(page);
  await page.waitForTimeout(250);                 /* ★살아 있는 루프라면 ★이 사이에 ★여러 프레임이 돈다 */
  const b = await marks(page);
  expect(b.t, '★★전제: 내가 안 썼는데 ★자리가 바뀌었다 — ★루프가 ★아직 돌고 있다').toEqual(a.t);
}

/** 알맹이들의 transform 을 ★그대로 떠 온다 — ★비교는 ★글자로(⛔눈으로 안 본다). */
const marks = (page) => page.evaluate(() => {
  const els = [...document.querySelectorAll('.sec-fxpart-wrap [data-fxp]')];
  return { n: els.length, t: els.slice(0, 12).map((e) => e.getAttribute('transform') || '') };
});

test('V0 ★전제 — 움직이개가 앱에 실렸고 ★층이 났다', async ({ page }) => {
  const errs = await setup(page, { speed: 58, spin: 190 });
  const has = await page.evaluate(() => typeof window.ParticlesAnim?.step);
  expect(has, '★ParticlesAnim 이 앱에 없다 — index.html 에 스크립트가 빠졌다').toBe('function');
  const m = await marks(page);
  expect(m.n, '★꼬리표 붙은 알맹이가 0개다 — 그리개가 data-fxp 를 안 붙였다').toBeGreaterThan(0);
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

test('V1 ★★패닝 축이 ★전부 0 이면 ★루프가 ★건드리지 않는다 — ★옛 저장본 (★양·음 한 쌍)', async ({ page }) => {
  /* ⒜ ★음성 — ★축이 전부 0(= 옛 저장본이 받는 그 값) */
  const errs = await setup(page, { speed: 0, spin: 0, blur: 0 });
  const before = await marks(page);
  expect(before.n, '★전제: 축이 0 인데 ★꼬리표가 붙었다 — inert 가 깨졌다').toBe(0);

  /* ★★잡음대조 — ★★«움직임 0» 의 ★바닥을 ★먼저 잰다.
     ⛔없으면 ★★«1px 떨림»을 ★★«안 움직임»으로 ★읽는다. ★참 Δ 가 ★구조적으로 ★0 인 자리다:
       ★아무도 ★안 썼는데 ★두 번 읽으면 ★같아야 한다. ★여기서 ★0 이 안 나오면 ★아래 수는 ★못 쓴다. */
  const z0 = await marks(page);
  await page.waitForTimeout(300);
  const z1 = await marks(page);
  expect(z1.t, '★★잡음 바닥: ★아무도 안 썼는데 ★자리가 바뀐다 — ★아래 「0」은 ★뜻이 없다').toEqual(z0.t);

  const movedZero = await page.evaluate(() => window.ParticlesAnim.step(2000));
  expect(movedZero, '★★축이 전부 0 인데 ★루프가 ★알맹이를 건드렸다 — 옛 섹션이 움직인다').toBe(0);

  /* ★그림 자체도 ★그대로인가 — ★step 이 ★엉뚱한 것을 만졌을 수 있다 */
  const html0 = await page.evaluate(() => document.querySelector('.sec-fxpart-wrap').innerHTML);
  await page.evaluate(() => window.ParticlesAnim.step(9000));
  const html1 = await page.evaluate(() => document.querySelector('.sec-fxpart-wrap').innerHTML);
  expect(html1, '★축이 0 인데 ★층의 글자가 바뀌었다').toBe(html0);

  /* ⒝ ★★양성 — ★같은 자가 ★축이 있으면 ★움직여야 한다.
     ⛔이것이 없으면 ★「늘 0 을 내는 죽은 자」와 ★구분이 안 된다. */
  await setup(page, { speed: 58, spin: 190, play: true });
  const movedSome = await page.evaluate(() => window.ParticlesAnim.step(2000));
  expect(movedSome, '★★축을 줬는데도 ★루프가 ★0개를 움직였다 — 이 자는 아무것도 안 재고 있다')
    .toBeGreaterThan(0);

  /* ⒞ ★★«행위»가 ★«설정»과 ★갈리는 자리 — ★자리가 ★정말 바뀌었나(★수가 아니라 ★글자로).
     ★★P14c(unit)는 ★«PRESETS 기본»을 잰다 ⇒ ★★«설정이 0»까지다.
     ★이 줄이 ★★«행위가 0»을 잰다 — ★그 둘은 ★다른 것이다. */
  const after = await marks(page);
  expect(after.t.some((t) => /^translate\(0,[-0-9.]+\) rotate\(/.test(t)),
    '★움직였다는데 ★transform 꼴이 안 났다').toBe(true);
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

test('V2 ★★정말 움직인다 — ★시각이 다르면 ★자리가 다르고, ★같으면 ★같다(결정성)', async ({ page }) => {
  const errs = await setup(page, { speed: 58, spin: 190, play: true });
  await assertOnlyWriter(page);

  await page.evaluate(() => window.ParticlesAnim.step(0));
  const a = await marks(page);
  await page.evaluate(() => window.ParticlesAnim.step(2000));
  const b = await marks(page);
  await page.evaluate(() => window.ParticlesAnim.step(0));
  const a2 = await marks(page);

  expect(a.n, '★전제: 잴 알맹이가 없다').toBeGreaterThan(0);
  expect(b.t, '★★2초 뒤인데 ★자리가 그대로다 — 안 움직인다').not.toEqual(a.t);
  /* ★★결정성 — ★같은 시각이면 ★같은 자리. ⛔시계를 읽으면 ★이 줄이 ★빨개진다 */
  expect(a2.t, '★★같은 시각으로 돌아왔는데 ★자리가 다르다 — step 이 ★시계를 읽고 있다').toEqual(a.t);

  /* ★★꼴 — ★translate 와 ★rotate 가 ★둘 다 들어간다(떨어짐 ＋ 회전) */
  expect(b.t[0], `★transform 꼴이 다르다 (${b.t[0]})`).toMatch(/^translate\(0,[-0-9.]+\) rotate\(/);
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

test('V3 ★★회전만 켜면 ★돌고, ★떨어짐만 켜면 ★떨어진다 — 두 축이 ★따로 먹는다', async ({ page }) => {
  /* ⒜ ★회전만 */
  await setup(page, { speed: 0, spin: 300, play: true });
  await page.evaluate(() => window.ParticlesAnim.step(0));
  const s0 = await marks(page);
  await page.evaluate(() => window.ParticlesAnim.step(2000));
  const s1 = await marks(page);
  const dy = (t) => Number((t.match(/^translate\(0,([-0-9.]+)\)/) || [])[1]);
  expect(s1.t, '★spin 만 켰는데 ★아무 변화가 없다').not.toEqual(s0.t);
  expect(dy(s1.t[0]), `★spin 만 켰는데 ★세로로 움직였다 (dy=${dy(s1.t[0])})`).toBe(0);

  /* ⒝ ★떨어짐만 — ★각도가 ★안 바뀌어야 한다(처음 각 그대로) */
  await setup(page, { speed: 100, spin: 0, play: true });
  await page.evaluate(() => window.ParticlesAnim.step(0));
  const f0 = await marks(page);
  await page.evaluate(() => window.ParticlesAnim.step(2000));
  const f1 = await marks(page);
  const ang = (t) => Number((t.match(/rotate\(([-0-9.]+)/) || [])[1]);
  expect(dy(f1.t[0]), '★speed 만 켰는데 ★세로로 ★안 움직였다').not.toBe(0);
  expect(ang(f1.t[0]), '★speed 만 켰는데 ★각도가 ★바뀌었다').toBe(ang(f0.t[0]));
});

test('V4 ★★살아 있는 루프가 ★정말 돈다 — ★`step` 을 손으로 안 부른다 (★양·음 한 쌍)', async ({ page }) => {
  /* ★★위 셋은 ★루프를 ★세우고 ★시각을 ★손으로 넣는다 ⇒ ★★«루프가 도나»는 ★아무도 안 쟀다.
     ★이 칸이 ★그 구멍을 ★메운다 — ★여기서만 ★진짜 프레임을 ★쓴다.
     ⛔고정 대기로 ★재지 않는다 — ★`waitForFunction` 이 ★참이 될 때까지 ★«물어본다»
       (부하에서 ★느려도 ★값을 ★안 잃는다. ★거짓이면 ★타임아웃으로 ★빨개진다). */
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await bootApp(page);
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div>'
      + '<div class="section-inner" style="padding-left:40px;padding-right:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
    window.applySectionParticles(sec);           /* ⛔stop() 을 ★안 부른다 — ★루프가 ★살아 있어야 한다 */
    window.ParticlesAnim?.setPaused?.(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야(★여기서는 setPaused 로) 돈다 */
  });
  const first = await page.evaluate(() => {
    const e = document.querySelector('.sec-fxpart-wrap [data-fxp]');
    return e ? (e.getAttribute('transform') || '') : null;
  });
  expect(first, '★전제: 잴 알맹이가 없다').not.toBeNull();

  /* ⒜ ★양성 — ★손 안 대고 ★기다리면 ★자리가 ★바뀐다 */
  await page.waitForFunction((t0) => {
    const e = document.querySelector('.sec-fxpart-wrap [data-fxp]');
    return !!e && (e.getAttribute('transform') || '') !== t0;
  }, first, { timeout: 5000 }).catch(() => { throw new Error('★★루프가 ★5초 동안 ★한 번도 ★안 움직였다'); });

  /* ⒝ ★★음성 — ★`stop()` 하면 ★멈춘다. ⛔이게 없으면 ★「무언가가 흔든다」와 ★구분이 안 된다 */
  await page.evaluate(() => window.ParticlesAnim.stop());
  const s0 = await page.evaluate(() => document.querySelector('.sec-fxpart-wrap [data-fxp]').getAttribute('transform'));
  await page.waitForTimeout(400);
  const s1 = await page.evaluate(() => document.querySelector('.sec-fxpart-wrap [data-fxp]').getAttribute('transform'));
  expect(s1, '★★stop() 했는데도 ★계속 움직인다 — 루프를 ★못 세운다').toBe(s0);

  /* ⒞ ★`kick()` 으로 ★다시 깨어난다 — ★다시 그린 뒤의 그 길 */
  await page.evaluate(() => window.ParticlesAnim.kick());
  await page.waitForFunction((t0) => {
    const e = document.querySelector('.sec-fxpart-wrap [data-fxp]');
    return !!e && (e.getAttribute('transform') || '') !== t0;
  }, s1, { timeout: 5000 }).catch(() => { throw new Error('★★kick() 뒤에도 ★안 깨어난다'); });

  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

test('V1b ★★낡은 꼬리표 ＋ 축 0 — ★`scan` 의 ★0 판정이 ★홀로 막는 ★유일한 자리', async ({ page }) => {
  /* ★★왜 이 칸이 ★따로 있나 (2026-10-09 ★무력화 대조가 ★가르쳐 줬다):
     ★`scan` 의 ★`if (speed <= 0 && spin <= 0) continue;` ★한 줄을 ★죽였더니 ★★V1 이 ★그대로 ★초록이었다.
     ★까닭: ★축이 0 이면 ★그리개가 ★꼬리표를 ★안 붙이고, ★꼬리표가 없으면 ★`readLayer` 가 ★0개를 돌려줘
       ★`scan` 이 ★어차피 ★건너뛴다 ⇒ ★★방어가 ★둘이고 ★V1 은 ★뒤엣것만 재고 있었다.
     ⇒ ★★이 칸은 ★★«꼬리표는 있는데 축이 0 인» 판을 ★만들어 ★앞엣것을 ★홀로 세운다.
     ★그 판이 ★실제로 나는 자리 = ★★움직이던 섹션의 ★축을 ★0 으로 ★되돌렸는데 ★층이 ★아직 ★안 그려졌을 때
       (★저장본 왕복·undo·외부 쓰기). ⇒ ★그때 ★알맹이가 ★튀면 ★안 된다. */
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await bootApp(page);
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div>'
      + '<div class="section-inner" style="padding-left:40px;padding-right:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    /* ⑴ ★움직이는 판으로 ★그린다 ⇒ ★꼬리표가 ★붙는다 */
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
    window.applySectionParticles(sec);
    window.ParticlesAnim.stop();
    /* ⑵ ★축만 ★0 으로 ★되돌린다 — ⛔다시 ★안 그린다. ★그래서 ★꼬리표가 ★남는다 */
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 0, spin: 0 });
  });
  await page.waitForTimeout(120);

  const n = await page.evaluate(() => document.querySelectorAll('.sec-fxpart-wrap [data-fxp]').length);
  expect(n, '★전제: ★낡은 꼬리표가 ★안 남았다 — 이 칸이 재려는 판이 ★아니다').toBeGreaterThan(0);
  const cfg = await page.evaluate(() => window.readParticles(document.getElementById('pS').dataset));
  expect(cfg.speed, '★전제: 축이 0 으로 안 돌아갔다').toBe(0);
  expect(cfg.spin, '★전제: 축이 0 으로 안 돌아갔다').toBe(0);

  const before = await page.evaluate(() =>
    [...document.querySelectorAll('.sec-fxpart-wrap [data-fxp]')].slice(0, 8).map((e) => e.getAttribute('transform') || ''));
  const moved = await page.evaluate(() => window.ParticlesAnim.step(5000));
  const after = await page.evaluate(() =>
    [...document.querySelectorAll('.sec-fxpart-wrap [data-fxp]')].slice(0, 8).map((e) => e.getAttribute('transform') || ''));

  expect(moved, '★★꼬리표는 남았지만 ★축이 0 이다 — ★루프가 ★건드리면 ★알맹이가 튄다').toBe(0);
  expect(after, '★★축이 0 인데 ★자리가 바뀌었다 — ★낡은 꼬리표가 알맹이를 ★튀게 했다').toEqual(before);
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

test('V5 ★★저장본에 ★«시각»이 ★안 들어간다 — ★언제 저장해도 ★같은 글자 (★양·음 한 쌍)', async ({ page }) => {
  /* ★★2026-10-09 ★내가 ★낸 회귀를 ★잡는 자리다.
     ★움직이개가 ★매 프레임 `transform` 을 ★덮는데, ★그 `dy` 는 ★★«시각»이다.
     ★실측: 세척 전 `serializeSectionClone` 에 ★`translate(0,-N) rotate(…)` 가 ★그대로 있었다.
     ⇒ ⒜ 「같은 시드 = 같은 그림」이 깨지고 ⒝ 히스토리 스냅샷이 프레임마다 다르고
       ⒞ ★비교 채널이 ★「손도 안 댔는데 변경됨」 ★오탐을 낸다.
     ★처방 = `js/io/section-serialize.js` 의 ★`restParticleMotion`(세척 한 자리). */
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await bootApp(page);
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div><div class="section-inner" style="padding-left:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
    window.applySectionParticles(sec);
    window.ParticlesAnim.setPaused(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야 돈다 */
    window.ParticlesAnim.stop();
  });

  const save = (t) => page.evaluate((tt) => {
    window.ParticlesAnim.step(tt);
    return window.serializeSectionClone(document.getElementById('pS'));
  }, t);

  /* ★전제 — ★그 시각에 ★정말 움직였나(⛔안 움직이면 ★아래가 ★공짜로 초록이다) */
  const moved = await page.evaluate(() => {
    window.ParticlesAnim.step(4000);
    const e = document.querySelector('.sec-fxpart-wrap [data-fxp]');
    return e.getAttribute('transform') || '';
  });
  expect(moved, `★전제: ★step 뒤에도 ★안 움직였다 (${moved})`).toMatch(/^translate\(0,[-0-9.]+\) rotate\(/);

  /* ⒜ ★★본 단언 — ★다른 시각에 저장해도 ★★글자가 ★같다 */
  const s0 = await save(0);
  const s1 = await save(4000);
  const s2 = await save(97531);
  expect(s0.length, '★전제: 저장 글자가 비었다').toBeGreaterThan(500);
  expect(s1, '★★4초에 저장한 글자가 0초와 ★다르다 — ★저장본에 ★시각이 들어갔다').toBe(s0);
  expect(s2, '★★97초에 저장한 글자가 0초와 ★다르다 — ★저장본에 ★시각이 들어갔다').toBe(s0);

  /* ⒝ ★★«움직인 꼴»이 ★저장본에 ★없다 */
  expect(/translate\(0,[-0-9.]+\) rotate\(/.test(s1),
    '★★저장본에 ★translate(움직임)이 ★박혔다').toBe(false);

  /* ⒞ ★★그런데 ★화면은 ★그대로 움직이고 있어야 한다 — ⛔세척이 ★살아있는 DOM 을 ★건드리면 안 된다
     (★클론을 씻는 것이지 ★제자리를 ★멈추는 것이 ★아니다) */
  const live = await page.evaluate(() =>
    document.querySelector('.sec-fxpart-wrap [data-fxp]').getAttribute('transform') || '');
  expect(live, '★★세척이 ★살아있는 층을 ★멈췄다 — 클론만 씻어야 한다').toMatch(/^translate\(0,/);

  /* ⒟ ★★음성대조 — ★정지 섹션(축 0)의 저장본과 ★꼴이 같은가(★rotate 만) */
  const stillSave = await page.evaluate(() => {
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 0, spin: 0 });
    window.applySectionParticles(sec);
    return window.serializeSectionClone(sec);
  });
  expect(/translate\(0,/.test(stillSave), '★정지 섹션 저장본에 translate 가 있다').toBe(false);
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

/* ═══ V6 — ★자동저장 ════════════════════════════════════════════════════════
 *  ⚠️⛔이 칸은 ★위 수트와 ★다른 하네스를 쓴다. ★까닭:
 *    ★`bootApp` 판에는 ★`activeProjectId` 가 ★없어 ★`scheduleAutoSave` 가 ★첫 줄에서 ★물러난다
 *      (save-load.js: 「activeProjectId 없음, 저장 건너뜀」)
 *    ⇒ ★★거기서는 ★★«진짜 편집»도 ★자동저장을 ★안 건다 ⇒ ★★내 「0」이 ★공짜가 된다.
 *    ★실제로 ★첫 판이 ★그래서 ★양성대조에서 ★빨갰다(2026-10-09). ★그 자가 ★나를 ★막았다.
 *  ⇒ ★★`tests/dom/drag-move-autosave.dom.spec.js` 의 ★boot 를 ★같은 꼴로 쓴다(★실물에서 뽑은 이름). */
const fs = require('fs');
const path = require('path');
const { ROOT, ORIGIN } = require('./_root-harness.js');
const AS_PID = 'proj_1700000000778';
const AS_MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css',
                  '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };

async function bootWithProject(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(() => { window.electronAPI = new Proxy({}, { get: () => (() => Promise.resolve(null)) }); });
  await page.route(`${ORIGIN}/**`, async (r) => {
    const u = new URL(r.request().url());
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: AS_MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto(`${ORIGIN}/index.html?project=${AS_PID}`);
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.hasUnsavedChanges === 'function',
    null, { timeout: 20000 });
  await page.waitForTimeout(2500);
  return errs;
}

test('V6 ★★움직임이 ★자동저장을 ★깨우지 않는다 — ★★저장본이 ★바뀌나로 잰다 (★양·음 한 쌍)', async ({ page }) => {
  /* ★★실측(2026-10-09 · 고치기 전): 움직이는 ★1.5초에 ★«의미 있는» mutation ★21,724건 · 멈추면 ★0건.
     ⇒ ★문서가 ★영원히 dirty ⇒ ★자동저장이 ★1.5초마다 ★프로젝트를 ★통째로 다시 쓴다.
     ★처방 = `js/io/save-load.js` 의 ★`_isParticleMotionMutation`.

     ⚠️★★첫 판은 ★틀린 자였다 — ★그 규칙을 ★★검사 안에 ★베껴 두고 ★사본을 셌다
       ⇒ ★제품 줄을 ★죽여도 ★★초록이었다(무력화 rc 0). ★★「명부를 재는 자의 함정」.
     ⇒ ★★지금은 ★★제품이 ★실제로 ★쓰는 것을 본다 — ★localStorage 의 ★자동저장본.
       (★그 자는 ★drag-move-autosave 수트가 ★이미 쓰던 ★그 자다.) */
  const errs = await bootWithProject(page);
  const KEY = 'web-editor-autosave__' + AS_PID;
  const snap = () => page.evaluate((k) => localStorage.getItem(k) || '', KEY);

  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" data-name="pS" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div><div class="section-inner" style="padding-left:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
    window.applySectionParticles(sec);
    window.ParticlesAnim.setPaused(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야 돈다 */
  });
  /* ★다시그리기(진짜 편집)가 ★건 저장이 ★끝나게 둔다 — ⛔그것까지 세면 ★내 수가 아니다 */
  await page.waitForTimeout(3000);

  const before = await snap();
  /* ★★이 줄이 ★무력화에서 ★가장 먼저 빨개진다 — ★그리고 ★그 빨강이 ★이 결함의 ★참 얼굴이다.
     ★`scheduleAutoSave` 는 ★`clearTimeout` ＋ ★1500ms 디바운스다.
     ⇒ ★움직임이 ★편집으로 세어지면 ★매 프레임(≈8ms) ★타이머가 ★다시 걸린다
     ⇒ ★★타이머가 ★★영영 ★안 터진다 ⇒ ★★«자주 저장»이 아니라 ★★«아예 저장 안 됨»이다.
     ★★실측(2026-10-09 · 필터를 뺀 판): ★3초 뒤에도 ★저장본이 ★★0바이트.
     ⇒ ★★그래서 이것은 ★디스크 churn 이 아니라 ★★«저장 굶김(starvation)» = ★데이터 손실이다. */
  expect(before.length, '★★자동저장본이 ★0바이트다 — ★움직임이 ★편집으로 세어져'
    + ' ★디바운스가 ★매 프레임 ★다시 걸리고 ★타이머가 ★영영 ★안 터진다(★저장 굶김)').toBeGreaterThan(100);

  /* ★전제 — ★그 사이 ★루프가 ★정말 쓰고 있나 */
  const t0 = await page.evaluate(() => document.querySelector('.sec-fxpart-wrap [data-fxp]').getAttribute('transform'));
  await page.waitForTimeout(3000);                 /* ★debounce 1500ms 의 ★두 배 */
  const t1 = await page.evaluate(() => document.querySelector('.sec-fxpart-wrap [data-fxp]').getAttribute('transform'));
  expect(t1, '★전제: 3초 동안 ★루프가 ★안 썼다 — ★아래 「안 바뀌었다」가 ★공짜다').not.toBe(t0);

  /* ★★본 단언 — ★움직이기만 했는데 ★저장본이 ★다시 쓰였나 */
  const afterMove = await snap();
  expect(afterMove === before, '★★움직임만으로 ★자동저장본이 ★다시 쓰였다'
    + ' — ★문서가 ★영원히 dirty 가 되어 ★자동저장이 ★멈추지 않는다').toBe(true);

  /* ★★양성대조 — ★같은 자가 ★«진짜 편집»은 ★잡나. ⛔없으면 ★「늘 안 바뀜」과 ★구분이 안 된다 */
  await page.evaluate(() => { document.querySelector('#pS .gap-block').style.height = '301px'; });
  await expect.poll(async () => (await snap()) !== before, { timeout: 8000,
    message: '★★진짜 편집(높이 변경)인데 ★저장본이 ★안 바뀌었다 — 이 자는 아무것도 안 재고 있다' }).toBe(true);

  await page.evaluate(() => window.ParticlesAnim.stop());
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

/* ═══ V7 — ★모션 감소 (v1.5 ⑵) ═══════════════════════════════════════════════
 *  ★★★CSS `@media` 로는 ★못 멈춘다 — ★우리는 ★CSS animation 이 아니라 ★★«속성»을 쓴다.
 *    ★레포 선례 ★셋이 ★전부 CSS 라 ★베끼면 ★★조용히 ★안 먹는다 ⇒ ★JS 가 ★직접 본다.
 *  ★네 칸(지디 2026-10-09 ④):
 *    ⒜ reduce ⇒ ★두 프레임이 ★같다   ⒝ ★평소엔 ★다르다(⛔한쪽만 걸면 「애초에 안 움직인다」와 구분 안 됨)
 *    ⒞ ★중간 전환 — 켜면 멈추고 ★끄면 ★다시 돈다   ⒟ ★가드가 ★루프를 ★영구히 ★죽이지는 않나 */
async function mkMoving(page) {
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div><div class="section-inner" style="padding-left:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
    window.applySectionParticles(sec);
    window.ParticlesAnim.setPaused(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야 돈다 */
  });
  await page.waitForTimeout(150);
}
const tf = (page) => page.evaluate(() =>
  document.querySelector('.sec-fxpart-wrap [data-fxp]')?.getAttribute('transform') ?? null);
/** ★「안 움직인다」 — ★두 번 떠서 ★같나. ★«참 Δ 가 0 인 자리»가 ★이 칸의 바닥이다. */
async function assertStill(page, msg) {
  const a = await tf(page);
  await page.waitForTimeout(500);
  const b = await tf(page);
  expect(b, msg).toBe(a);
}
/** ★「움직인다」 — ⛔고정 대기가 아니라 ★★물어본다(부하에서 값을 안 잃는다). */
async function assertMoves(page, msg) {
  const a = await tf(page);
  await page.waitForFunction((t0) => {
    const e = document.querySelector('.sec-fxpart-wrap [data-fxp]');
    return !!e && e.getAttribute('transform') !== t0;
  }, a, { timeout: 5000 }).catch(() => { throw new Error(msg); });
}

test('V7 ★★모션 감소 — ★켜면 ★멈추고 ★끄면 ★다시 돈다 (★양·음 ＋ ★중간 전환 ＋ ★영구사망 아님)', async ({ page }) => {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });

  /* ⒝ ★★먼저 ★음성대조 — ★평소 판에서는 ★움직인다. ⛔이게 없으면 ★아래 「같다」가 ★공짜다 */
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await bootApp(page);
  await mkMoving(page);
  expect(await page.evaluate(() => window.ParticlesAnim.prefersReduced()), '★전제: 평소 판인데 reduce 로 읽힌다').toBe(false);
  await assertMoves(page, '★★평소 판인데 ★안 움직인다 — ★아래 「멈춘다」가 ★뜻이 없다');

  /* ⒞ ★★중간 전환 — ★켜면 ★멈춘다 */
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(400);                       /* change 고리가 돌 틈 */
  expect(await page.evaluate(() => window.ParticlesAnim.prefersReduced()), '★전제: reduce 로 안 바뀌었다').toBe(true);
  await assertStill(page, '★★모션 감소를 켰는데 ★계속 움직인다 — ★CSS @media 로는 ★안 멈춘다(그래서 JS 가 본다)');

  /* ★★멈출 때 ★제자리로 — ⛔떨어지던 ★한 프레임에 ★굳으면 ★시드의 그림과 ★다른 것이 ★남는다 */
  const resting = await tf(page);
  expect(resting, `★모션 감소인데 ★움직인 꼴이 ★남아 있다 (${resting})`).not.toMatch(/^translate\(0,/);

  /* ⒞-2 ★★끄면 ★다시 돈다 — ★★가드가 ★루프를 ★영구히 ★죽이지 ★않는다(⒟) */
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForTimeout(400);
  await assertMoves(page, '★★모션 감소를 ★껐는데 ★안 깨어난다 — ★가드가 ★루프를 ★영구히 죽였다');

  /* ⒜ ★★처음부터 ★켜진 판 — ★★한 번도 ★안 움직여야 한다(★위는 ★전환, ★이건 ★시작) */
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bootApp(page);
  await mkMoving(page);
  const started = await page.evaluate(() => window.ParticlesAnim.start());
  expect(started, '★★모션 감소인데 ★루프가 ★섰다').toBe(false);
  await assertStill(page, '★★처음부터 ★모션 감소인데 ★움직였다');

  /* ★★그래도 ★`step()` 은 ★돈다 — ★그것은 ★저수준 손잡이고, ★가드는 ★«루프»에 있다.
     ⇒ ★위 V2·V3 가 ★이 판에서도 ★뜻을 갖는다(⛔가드가 ★셈까지 ★죽이면 ★그 칸들이 ★거짓 초록이 된다) */
  const moved = await page.evaluate(() => window.ParticlesAnim.step(3000));
  expect(moved, '★★`step()` 까지 죽었다 — 가드는 ★«루프»에만 걸려야 한다').toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

/* ═══ V8 — ★뷰포트 컬링 (v1.5 ⑶) ═══════════════════════════════════════════
 *  ★왜 — ★실측(섹션 20 · 노드 5,060): ★전부 돌림 ★프레임중앙 ★16.7ms vs ★보이는 것만 ★8.3ms
 *    (★둘 다 ★같은 조건 ×3 에서 ★퍼짐 ★0ms). ★JS 는 ★2.1ms 였다 ⇒ ★값은 ★재렌더에 있다.
 *  ★칸 넷(지디 2026-10-09 ④⑶): ⒜켜고 끈 두 수 ⒝잡음대조 ⒞굴려 들어오면 돈다(양·음) ⒟제자리인가
 *    ⒜⒝(성능)는 ★앱에서 ★따로 잰다 — ★이 칸은 ★★«행위»다. */
async function twoSections(page) {
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    const mk = (id) => '<div class="section-block" id="' + id + '" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div><div class="section-inner" style="padding-left:40px">'
      + '<div class="gap-block" data-type="gap" style="height:4000px"></div></div></div>';
    /* ★★4000 인 까닭 — ★앱 기본 줌이 ★40% 라 ★1400 짜리는 ★560px 로 줄어 ★둘 다 ★화면에 들어온다
       (★실측 2026-10-09: secA 84~644 · secB 684~1244 · innerH 1000 · CULL_MARGIN 200 ⇒ ★둘 다 ★보임).
       ⇒ ★★전제 단언이 ★그것을 ★잡았다. ★수를 ★키워 ★장면을 ★세운다. */
    canvas.insertAdjacentHTML('beforeend', mk('secA') + mk('secB'));
    window.rebindAll?.();
    for (const id of ['secA', 'secB']) {
      const sec = document.getElementById(id);
      /* ★같은 씨값·같은 설정 — ★두 섹션이 ★같은 그림이어야 ⒟ 가 ★뜻을 갖는다 */
      window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
      window.applySectionParticles(sec);
      window.ParticlesAnim.setPaused(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야 돈다 */
    }
    window.ParticlesAnim.stop();                   /* ★쓰는 자를 ★나 하나로 */
    /* ★★굴리는 것은 ★`window` 가 ★아니라 ★`#canvas-wrap` 이다(실측: overflowY auto).
       ★★그리고 ★`scrollTop = 0` 으로는 ★안 된다 — ★캔버스가 ★아래로 치우쳐 있어
         ★실측(2026-10-09)에 ★secA.top 이 ★1996 이었다(★둘 다 ★화면 밖).
       ⇒ ★★첫 섹션을 ★«실제로 보이게» 굴린다 — ★그래야 ★A 는 보이고 ★B 는 안 보인다.
         ★그 둘을 ★아래 ★전제 단언이 ★다시 잰다(⛔여기서 ★믿고 넘어가지 않는다). */
    document.getElementById('secA').scrollIntoView({ block: 'start' });
  });
  await page.waitForTimeout(200);
}
const seen = (page, id) => page.evaluate((i) =>
  window.ParticlesAnim.onScreen(document.querySelector('#' + i + ' > .sec-fxpart-wrap')), id);
const tfOf = (page, id) => page.evaluate((i) =>
  document.querySelector('#' + i + ' .sec-fxpart-wrap [data-fxp]')?.getAttribute('transform') ?? null, id);

test('V8 ★★뷰포트 컬링 — ★화면 밖은 ★안 돌리고, ★굴려 들어오면 ★돈다 (★양·음 ＋ ★제자리)', async ({ page }) => {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await bootApp(page);
  await twoSections(page);

  /* ★★전제 — ★하나는 ★보이고 ★하나는 ★안 보인다. ⛔이게 안 서면 ★아래가 ★전부 뜻이 없다 */
  expect(await seen(page, 'secA'), '★전제: 첫 섹션이 ★화면 밖이다 — 장면이 안 섰다').toBe(true);
  expect(await seen(page, 'secB'), '★전제: 둘째 섹션이 ★화면 안이다 — ★컬링을 ★못 잰다').toBe(false);

  /* ⒞ ★★음성 — ★화면 밖 섹션은 ★안 움직인다 · ★★양성 — ★화면 안 섹션은 ★움직인다 */
  const a0 = await tfOf(page, 'secA'), b0 = await tfOf(page, 'secB');
  expect(b0, '★전제: 둘째 섹션에 ★잴 알맹이가 없다').not.toBeNull();
  const movedN = await page.evaluate(() => window.ParticlesAnim.step(5000));
  const a1 = await tfOf(page, 'secA'), b1 = await tfOf(page, 'secB');
  expect(a1, '★★화면 안 섹션이 ★안 움직였다 — ★컬링이 ★전부를 껐다').not.toBe(a0);
  expect(b1, '★★화면 밖 섹션을 ★돌렸다 — ★컬링이 ★안 먹는다').toBe(b0);
  expect(movedN, '★움직인 수가 0 이다').toBeGreaterThan(0);

  /* ★★그리고 ★움직인 수가 ★★«한 섹션 몫»이다 — ⛔둘 다 돌았으면 ★두 배다 */
  const bits = await page.evaluate(() =>
    document.querySelectorAll('#secA .sec-fxpart-wrap [data-fxp]').length);
  expect(movedN, `★움직인 수 ${movedN} 가 ★한 섹션 몫(${bits}) 이 아니다`).toBe(bits);

  /* ⒞-2 ★★굴려 들어오면 ★돈다 */
  await page.evaluate(() => document.getElementById('secB').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(250);
  expect(await seen(page, 'secB'), '★굴렸는데 ★여전히 ★화면 밖으로 읽힌다').toBe(true);
  await page.evaluate(() => window.ParticlesAnim.step(5000));
  const b2 = await tfOf(page, 'secB');
  expect(b2, '★★굴려 들어왔는데 ★안 움직인다 — ★컬링이 ★다시 안 켜 준다').not.toBe(b0);

  /* ⒟ ★★제자리인가 — ★★«건너뛴 프레임»이 ★어긋남을 ★안 남긴다.
     ★같은 씨값·같은 시각이면 ★한 번도 ★안 꺼진 섹션과 ★★같은 값이어야 한다
     (★`offsetY`·`angleAt` 가 ★★«절대 시각»의 함수라 ★누적이 ★아니다). */
  const aAt5000 = await tfOf(page, 'secA');
  expect(b2, `★★나갔다 들어온 섹션이 ★제자리가 ★아니다 — ★A=${aAt5000} · ★B=${b2}`).toBe(aAt5000);

  /* ⒟-2 ★★꼬리표가 ★안 지워졌다 — ★컬링은 ★«건너뛰기»지 ★«지우기»가 아니다 */
  const tags = await page.evaluate(() =>
    document.querySelectorAll('#secB .sec-fxpart-wrap [data-fxp]').length);
  expect(tags, '★컬링이 ★꼬리표를 ★지웠다').toBe(bits);

  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

/* ═══ V9 — ★산출물 셋의 ★계약 (2026-10-09 · 지디 ⑷ 판정) ════════════════════
 *  ★썸네일 = ★사람이 ★고른 적 없다 ⇒ ★쉬는 꼴  ·  ★HTML = ★문서 ⇒ ★쉬는 꼴
 *  ★PNG    = ★스냅샷 ⇒ ★★화면 그대로 (⛔세척하면 ★안 된다)
 *  ★이 칸은 ★★«HTML» 을 잰다 — ★썸네일·PNG 는 ★하네스에 ★네이티브 캡처가 ★없어 ★실앱 몫이다
 *    (★2026-10-09 실측: electronAPI 가 가짜라 captureTruth 가 ★ERR · 썸네일은 ★실앱에서 쟀다).
 *
 *  ★★⛔⛔«이 수트가 ★무엇을 ★안 잠그나» — ★★부풀리지 말고 ★줄여 적는다:
 *    ★★썸네일은 ★★이 수트가 ★★못 잠근다. ★`captureThumbnail` 은 ★`html2canvas` 를 쓰는데
 *      ★하네스에선 ★`electronAPI` 가 ★가짜라 ★제품의 ★저장 길(`saveProjectToFile`)이 ★안 돈다.
 *    ⇒ ★★썸네일은 ★★«실앱 수»로만 ★받친다. ★★그 수를 ★여기 ★박아 둔다(2026-10-09 · 실앱 9406 ·
 *      ★제품의 ★진짜 길 `saveProjectToFile → captureThumbnail → makeThumbDataUrl` 을 ★가로채 ★뜸):
 *
 *        ★★고치기 ★전                      ★★고친 뒤
 *        멈춘 판 ×3 : a84564fc/3547 ×3      멈춘 판 ×3 : 94d674ca/4223 ×3   ← ★바닥
 *        도는 판 ×3 : d23afaea/3723         도는 판 ×3 : ★★94d674ca/4223 ×3
 *                     49546356/3695                      ⇒ ★전부 같고 ★★바닥과도 ★같다
 *                     89b515b8/4023                        (= ★시드의 ★쉬는 프레임)
 *                     ⇒ ★★셋 다 ★달랐다
 *        ★전제(고친 뒤): 화면은 ★정말 움직였다 —
 *          translate(0,115.2) → translate(0,-5.6) → translate(0,252.7)
 *      ⚠️★두 판의 ★해시를 ★서로 ★견주지 ★마라 — ★장면(섹션 높이)이 ★달랐다. ★★«판 안에서» 보라.
 *
 *    ★★⒟(속도 연동 번짐)를 ★넣은 ★뒤 ★★또 쟀다 (2026-10-09 · ★같은 자 · speed 80 · blur 7 · spin 200):
 *        ★실앱 렌더값 : `stdDeviation="0 9.7"`  (= ★시안 식 7 × 80 / 58 = 9.7 ★정확히)
 *        ★멈춘 판 ×3 : 70d9a6bf/2895 ×3        ← ★바닥
 *        ★도는 판 ×3 : ★★70d9a6bf/2895 ×3     ⇒ ★전부 같고 ★바닥과도 같다
 *        ★전제: 화면은 ★움직였다 — translate(0,155.2) → (0,51.2) → (0,309.5)
 *      ⇒ ★★⒟ 가 ★썸네일을 ★다시 흔들지 ★않았다. ★까닭 = ★`stdDeviation` 이 ★★«설정당 한 값»이라
 *        ★런타임에 ★안 바뀐다 ⇒ ★세척이 ★그 값을 ★건드릴 ★필요가 ★없다(★한 겹을 ★안 넓혔다).
 *      ⛔`unit 3658 · anim 11/11` 을 보고 ★★«썸네일도 잠겼다»로 ★읽지 ★마라. ★★안 잠겼다.
 *    ★그래도 ★막는 자는 ★있다 — `tests/unit/artifact-clone-roster` ★A3(그 자리가 ★세척을 부르나)
 *      ＋ ★A5(★거울상보다 ★앞인가). ★★«부르나»는 잠기고 ★★«그려진 그림»은 ★안 잠긴다. */
test('V9 ★★HTML 내보내기는 ★언제 해도 ★같은 글자 — ★움직임이 ★안 박힌다 (★양·음 한 쌍)', async ({ page }) => {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await bootApp(page);
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    canvas.insertAdjacentHTML('beforeend',
      '<div class="section-block" id="pS" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div><div class="section-inner" style="padding-left:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>');
    window.rebindAll?.();
    const sec = document.getElementById('pS');
    window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
    window.applySectionParticles(sec);
    window.ParticlesAnim.setPaused(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야 돈다 */
    /* ⛔`stop()` 을 ★안 부른다 — ★사람이 쓰는 그 꼴(★루프가 ★돌고 있다)에서 내보낸다 */
    window.__blobs = [];
    const oc = URL.createObjectURL;
    URL.createObjectURL = function (b) { window.__blobs.push(b); return oc.call(URL, b); };
    HTMLAnchorElement.prototype.click = function () { /* ★받기만 막는다 */ };
  });
  const grab = () => page.evaluate(async () => {
    window.__blobs.length = 0;
    await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile());
    return window.__blobs.length ? await window.__blobs[window.__blobs.length - 1].text() : null;
  });
  const live = () => page.evaluate(() =>
    document.querySelector('.sec-fxpart-wrap [data-fxp]')?.getAttribute('transform') || '');

  const l1 = await live();
  const h1 = await grab();
  await page.waitForTimeout(1300);
  const l2 = await live();
  const h2 = await grab();

  /* ★★전제 — ★그 사이 ★화면이 ★정말 움직였나. ⛔안 움직였으면 ★「같다」가 ★공짜다 */
  expect(l2, `★전제: 1.3초 동안 ★화면이 ★안 움직였다 (${l1})`).not.toBe(l1);
  expect(h1, '★전제: 내보낸 글자를 ★못 떴다').not.toBeNull();
  expect(h1.length, '★전제: 내보낸 글자가 ★너무 짧다').toBeGreaterThan(1000);

  /* ⒜ ★★본 단언 — ★언제 내보내도 ★같은 글자 */
  expect(h2, `★★내보낸 글자가 ★다르다 (${h1.length}자 vs ${h2.length}자)`
    + ' — ★HTML 은 ★문서다. ★언제 내보냈냐가 ★그림을 정하면 안 된다').toBe(h1);

  /* ⒝ ★★움직인 꼴이 ★안 박혔다 */
  expect(/translate\(0,[-0-9.]+\) rotate\(/.test(h1), '★★내보낸 HTML 에 ★translate(움직임)이 ★박혔다').toBe(false);

  /* ⒞ ★★그런데 ★화면은 ★계속 움직인다 — ⛔세척이 ★라이브를 ★멈추면 안 된다(★클론만 씻는다) */
  const l3 = await live();
  expect(l3, '★★세척이 ★살아있는 층을 ★멈췄다').toMatch(/^translate\(0,/);

  /* ⒟ ★★음성대조 — ★파티클 층은 ★여전히 ★실린다(★세척이 ★층을 ★지운 것이 아니다) */
  expect(h1.includes('sec-fxpart-wrap'), '★세척이 ★파티클 층을 ★통째로 지웠다').toBe(true);
  expect(h1.includes('data-fxp'), '★세척이 ★꼬리표를 지웠다').toBe(true);

  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

/* ═══ V10 — ★사람 멈춤 (v1.5 ⑷ · 2026-10-09 현빈 발주) ══════════════════════
 *  ★현빈 「파티클 회전/속도 만지니 ★계속 움직이는데 ★★멈출 수 없나 ·
 *    ★작업하는 동안 ★계속 돌면 ★메모리 부담 아닌가」 ⇒ ★확정 「★★그냥 일시정지/재생 버튼만」
 *
 *  ★★이 칸이 ★«루프를 멈추는 셋째 조건»이다 — ⛔앞의 둘과 ★따로 선다:
 *    ㉠ ★컬링(V8)      = ★기계가 ★「안 보이니」 끈다
 *    ㉡ ★모션감소(V7)  = ★OS 가 ★문서 ★전체를 끈다
 *    ㉢ ★★사람 멈춤(여기) = ★사람이 ★★«섹션 ★하나»를 ★손으로 세운다
 *  ⇒ ★그래서 ★★«옆 섹션은 ★계속 돈다»가 ★이 칸의 ★음성대조다(⒞). ★㉡ 로 ★때우면 ★그 줄이 ★빨개진다.
 *
 *  ★★⑷ ★저장물 무접촉이 ★★이 칸의 ★계약이다(지디 ②) — ★「멈춤」은 ★작업 편의지 ★작품 속성이 ★아니다.
 *    ★자 = ★⑴ `sec.dataset` 에 ★`paus` 꼴 키 ★0개 · ★⑵ ★저장 글자에 ★★0건 ·
 *          ★⑶ ★★«같은 자가 ★정말 잡나»(★양성대조 — ★손으로 ★키를 넣으면 ★★빨개진다).
 *    ⛔⑶ 이 없으면 ★「0건」이 ★★«자가 죽은 것»과 ★구분이 안 된다.
 *
 *  ★★안 재는 것(⛔「닫았다」로 적지 않는다):
 *    · ★멈춘 동안 ★★메모리가 ★정말 줄나 — ★★안 쟀다(★현빈의 둘째 물음). ★프레임 수는 ★실앱에서 쟀다.
 *    · ★썸네일·PNG — ★V9 머리말의 ★그 한계 ★그대로(★하네스에 ★네이티브 캡처가 ★없다).
 */
/** ★`play`(1017t1a6) — ★true(기본) 면 ★둘 다 ★미리 켠다(V10 이 쓰는 꼴 — 「둘 다 돌다가 한쪽만 멈춘다」).
 *  ★false 면 ★★아무도 ★안 켠다(V11 이 쓰는 꼴 — 「기본값이 정지인가」를 ★그대로 잰다). */
async function twoVisible(page, { play = true } = {}) {
  await page.evaluate((playArg) => {
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    const mk = (id) => '<div class="section-block" id="' + id + '" data-section="1" style="background:#0A0A0C">'
      + '<div class="section-hitzone"></div><div class="section-inner" style="padding-left:40px">'
      + '<div class="gap-block" data-type="gap" style="height:300px"></div></div></div>';
    canvas.insertAdjacentHTML('beforeend', mk('pA') + mk('pB'));
    window.rebindAll?.();
    for (const id of ['pA', 'pB']) {
      const sec = document.getElementById(id);
      /* ★같은 씨값·설정 — ★두 섹션이 ★같은 그림이어야 ★「한쪽만 멈췄다」가 ★뜻을 갖는다 */
      window.writeParticles(sec.dataset, { preset: 'party', seed: 7, speed: 80, spin: 200 });
      window.applySectionParticles(sec);
      if (playArg) window.ParticlesAnim.setPaused(sec, false);  /* ★1017t1a6 — 기본값이 정지라 ★눌러야 돈다 */
    }
    document.getElementById('pA').scrollIntoView({ block: 'start' });
  }, play);
  await page.waitForTimeout(250);
}
/** 섹션 패널을 ★사람이 ★여는 그 길로 연다 — ⛔패널 HTML 을 ★손으로 만들지 않는다. */
async function openSecPanel(page, id) {
  await page.evaluate((i) => {
    window.deselectAll?.();
    const s = document.getElementById(i);
    s.classList.add('selected');
    return window.showSectionProperties(s);
  }, id);
  await page.waitForTimeout(300);
}
const tfIn = (page, id) => page.evaluate((i) =>
  document.querySelector('#' + i + ' .sec-fxpart-wrap [data-fxp]')?.getAttribute('transform') ?? null, id);
/** ★「안 움직인다」 — ★두 번 떠서 ★같나(섹션 지정판) */
async function stillIn(page, id, msg) {
  const a = await tfIn(page, id);
  await page.waitForTimeout(600);
  const b = await tfIn(page, id);
  expect(b, msg + ` (${a} → ${b})`).toBe(a);
}
/** ★「움직인다」 — ⛔고정 대기가 아니라 ★물어본다(부하에서 값을 안 잃는다) */
async function movesIn(page, id, msg) {
  const a = await tfIn(page, id);
  await page.waitForFunction(([i, t0]) => {
    const e = document.querySelector('#' + i + ' .sec-fxpart-wrap [data-fxp]');
    return !!e && e.getAttribute('transform') !== t0;
  }, [id, a], { timeout: 5000 }).catch(() => { throw new Error(msg + ` (멈춘 값=${a})`); });
}
/** ★저장 글자 ＋ ★dataset 에서 ★«멈춤 꼴»을 ★센다 — ★★자 하나다(⛔회차마다 손으로 적지 않는다). */
const pauseLeak = (page, id) => page.evaluate((i) => {
  const sec = document.getElementById(i);
  const html = String(window.getSerializedCanvas?.() || '');
  const clone = String(window.serializeSectionClone?.(sec) || '');
  const keys = Object.keys(sec.dataset);
  const RE = /paus|frozen|stopped/i;
  return {
    htmlLen: html.length,
    dsKeys: keys.filter((k) => RE.test(k)),
    /* ★저장 글자에서 ★`data-*="..."` 꼴의 ★이름만 떠 센다 — ⛔본문 글자를 ★안 훑는다 */
    htmlAttrs: (html.match(/data-[a-z0-9-]+/g) || []).filter((a) => RE.test(a)),
    cloneAttrs: (clone.match(/data-[a-z0-9-]+/g) || []).filter((a) => RE.test(a)),
    html, clone,
  };
}, id);

test('V10 ★★사람 멈춤 — ★누르면 ★멈추고 ★다시 누르면 ★돈다 · ★★옆 섹션은 ★그대로 · ★★저장물에 ★안 들어간다',
  async ({ page }) => {
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await bootApp(page);
    await twoVisible(page, { play: true });   /* ★V10 — 둘 다 ★미리 켠 뒤 ★한쪽만 멈춘다 */

    /* ═══ ⒜ ★★전제 ═════════════════════════════════════════════════════════
       ⛔이 넷이 안 서면 ★아래가 ★전부 뜻이 없다. */
    expect(await page.evaluate(() => typeof window.ParticlesAnim?.togglePaused),
      '★전제: 움직이개에 ★멈춤 손잡이가 ★없다 — ★앱에 ★안 실렸다').toBe('function');
    expect(await page.evaluate(() => window.ParticlesAnim.prefersReduced()),
      '★전제: ★모션 감소 판이다 — ★㉡ 가 ★이미 멈춰 ★㉢ 를 ★못 가린다').toBe(false);
    for (const id of ['pA', 'pB']) {
      expect(await page.evaluate((i) =>
        window.ParticlesAnim.onScreen(document.querySelector('#' + i + ' > .sec-fxpart-wrap')), id),
        `★전제: ${id} 가 ★화면 밖이다 — ★㉠(컬링)이 ★이미 멈춰 ★㉢ 를 ★못 가린다`).toBe(true);
      expect(await tfIn(page, id), `★전제: ${id} 에 ★잴 알맹이가 ★없다`).not.toBeNull();
    }
    /* ★★그리고 ★★둘 다 ★정말 움직인다 — ⛔안 움직이면 ★아래 「멈췄다」가 ★공짜다 */
    await movesIn(page, 'pA', '★★전제: pA 가 ★애초에 ★안 움직인다');
    await movesIn(page, 'pB', '★★전제: pB 가 ★애초에 ★안 움직인다');

    /* ═══ ⒝ ★★패널에 ★단추가 ★있고 ★닿는다 ══════════════════════════════ */
    await openSecPanel(page, 'pA');
    const btn = await page.evaluate(() => {
      const el = document.getElementById('sec-fxpart-pause');
      if (!el) return { found: false };
      const b = el.getBoundingClientRect();
      const cx = Math.round(b.left + b.width / 2), cy = Math.round(b.top + b.height / 2);
      const top = document.elementFromPoint(cx, cy);
      return { found: true, cx, cy, innerH: window.innerHeight, label: el.textContent.trim(),
               pressed: el.getAttribute('aria-pressed'),
               hits: !!(top && (top === el || el.contains(top) || top.contains(el))) };
    });
    expect(btn.found, '★★파티클 패널에 ★일시정지 단추(#sec-fxpart-pause)가 ★없다 — ★현빈이 ★멈출 길이 없다').toBe(true);
    expect(btn.hits, `★★단추가 ★안 닿는다 (y=${btn.cy}/${btn.innerH}) — ★있어도 ★못 누른다`).toBe(true);
    /* ★★글자는 ★제품에서 ★읽는다 — ⛔spec 에 ★박으면 ★명부가 ★둘이 된다
       (★`js/props/prop-section-particles.js` 의 ★`PAUSE_GLYPH`/`PLAY_GLYPH` · ★VS15 가 붙어 있다). */
    const G = await page.evaluate(() => window.SEC_PARTICLES_GLYPH);
    expect(G && G.pause && G.play, '★전제: 제품이 ★글자 정본을 ★창으로 ★안 냈다').toBeTruthy();
    expect(G.pause, '★전제: 두 글자가 ★같다 — ★아래 꼴 대조가 ★뜻이 없다').not.toBe(G.play);
    expect(btn.label, '★돌고 있는데 ★단추가 ★「일시정지」 꼴이 ★아니다').toBe(G.pause);
    expect(btn.pressed, '★돌고 있는데 ★aria-pressed 가 ★true 다').toBe('false');

    /* ═══ ⒞ ★★눌렀다 — ★★그 섹션만 ★멈춘다 (★양·음 한 쌍) ═══════════════ */
    await page.click('#sec-fxpart-pause', { timeout: 5000 });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() =>
      window.ParticlesAnim.isPaused(document.getElementById('pA'))), '★눌렀는데 ★멈춤으로 ★안 섰다').toBe(true);
    await stillIn(page, 'pA', '★★일시정지를 눌렀는데 ★계속 움직인다');
    /* ★★음성대조 — ★★«옆 섹션»은 ★그대로 돈다. ⛔전역으로 끄면 ★이 줄이 ★빨개진다 */
    await movesIn(page, 'pB', '★★한 섹션을 멈췄는데 ★★옆 섹션도 ★멈췄다 — ★㉢ 가 ★전역으로 끈다');

    /* ★★멈춘 ★그림이 ★«쉬는 꼴»인가 — ⛔떨어지던 ★한 프레임에 ★굳으면 ★시드의 그림이 ★아니다 */
    const restA = await tfIn(page, 'pA');
    expect(restA, `★★멈췄는데 ★움직인 꼴이 ★남아 있다 (${restA}) — ★restParticleMotion 을 ★안 탔다`)
      .not.toMatch(/^translate\(0,/);

    /* ★★단추 꼴이 ★따라왔나 — ⛔패널을 ★다시 안 그리고도 ★★참을 보여야 한다 */
    const after = await page.evaluate(() => {
      const el = document.getElementById('sec-fxpart-pause');
      return { label: el.textContent.trim(), pressed: el.getAttribute('aria-pressed') };
    });
    expect(after.label, '★멈췄는데 ★단추가 ★「재생」 꼴이 ★아니다').toBe(G.play);
    expect(after.pressed, '★멈췄는데 ★aria-pressed 가 ★false 다').toBe('true');

    /* ═══ ⒟ ★★`step()` 은 ★살아 있다 — ★★가드는 ★«그 섹션»에만 걸린다 ══════
       ⛔`step()` 까지 죽으면 ★위 V2·V3 가 ★거짓 초록이 된다(지디 지시 ②).
       ★자 = ★움직인 수가 ★★«안 멈춘 섹션 ★한 몫»이다(★V8 과 ★같은 결의 자). */
    const bitsB = await page.evaluate(() => document.querySelectorAll('#pB .sec-fxpart-wrap [data-fxp]').length);
    const movedN = await page.evaluate(() => window.ParticlesAnim.step(5000));
    expect(bitsB, '★전제: pB 의 알맹이 수가 0 이다').toBeGreaterThan(0);
    expect(movedN, `★★움직인 수 ${movedN} 가 ★★«안 멈춘 한 섹션 몫»(${bitsB}) 이 ★아니다`
      + ' — ⛔0 이면 ★step 까지 죽었고, ★두 배면 ★멈춤이 ★안 먹었다').toBe(bitsB);

    /* ═══ ⒠ ★★저장물 무접촉 — ★★이 칸의 ★계약 (★양성대조 ★한 쌍) ═════════ */
    const leak1 = await pauseLeak(page, 'pA');
    expect(leak1.htmlLen, '★전제: 저장 글자를 ★못 떴다').toBeGreaterThan(1000);
    expect(leak1.dsKeys, `★★멈춤이 ★dataset 에 ★샜다 (${leak1.dsKeys.join(',')})`).toEqual([]);
    expect(leak1.htmlAttrs, `★★멈춤이 ★저장 글자에 ★샜다 (${leak1.htmlAttrs.join(',')})`
      + ' — ★남이 열면 ★멈춘 채로 보인다').toEqual([]);
    expect(leak1.cloneAttrs, `★★멈춤이 ★섹션 클론에 ★샜다 (${leak1.cloneAttrs.join(',')})`).toEqual([]);

    /* ★★양성대조 — ★★«같은 자»가 ★정말 ★잡나. ⛔없으면 ★위 「0건」이 ★죽은 자와 ★구분이 안 된다 */
    await page.evaluate(() => { document.getElementById('pA').dataset.fxParticlesPaused = '1'; });
    const leak2 = await pauseLeak(page, 'pA');
    expect(leak2.dsKeys.length, '★★양성대조: ★손으로 넣은 키를 ★자가 ★못 잡는다 — ★위 「0건」은 ★뜻이 없다')
      .toBeGreaterThan(0);
    expect(leak2.htmlAttrs.length, '★★양성대조: ★손으로 넣은 키가 ★저장 글자에 ★안 나타난다'
      + ' — ★저장 자가 ★이 자리를 ★안 본다').toBeGreaterThan(0);
    await page.evaluate(() => { delete document.getElementById('pA').dataset.fxParticlesPaused; });
    const leak3 = await pauseLeak(page, 'pA');
    expect(leak3.dsKeys, '★양성대조를 ★치웠는데 ★자가 ★아직 잡는다').toEqual([]);

    /* ★★멈춘 동안 ★저장은 ★시각에 ★안 흔들린다 — ★두 번 떠서 ★같은 글자 */
    const s1 = (await pauseLeak(page, 'pA')).html;
    await page.waitForTimeout(1200);
    const s2 = (await pauseLeak(page, 'pA')).html;
    expect(s2.length, `★★멈춘 동안 ★저장 글자가 ★흔들린다 (${s1.length} vs ${s2.length})`).toBe(s1.length);
    expect(s2, '★★멈춘 동안 ★저장 글자가 ★바뀐다').toBe(s1);

    /* ═══ ⒡ ★★다시 누르면 ★돈다 — ⛔가드가 ★영구히 ★죽이지 ★않는다 ════════ */
    await page.click('#sec-fxpart-pause', { timeout: 5000 });
    await page.waitForTimeout(200);
    expect(await page.evaluate(() =>
      window.ParticlesAnim.isPaused(document.getElementById('pA'))), '★다시 눌렀는데 ★안 풀렸다').toBe(false);
    await movesIn(page, 'pA', '★★재생을 눌렀는데 ★안 깨어난다 — ★가드가 ★루프를 ★영구히 죽였다');
    const back = await page.evaluate(() =>
      document.getElementById('sec-fxpart-pause').textContent.trim());
    expect(back, '★풀었는데 ★단추가 ★「일시정지」로 ★안 돌아왔다').toBe(G.pause);

    expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
  });

/* ═══ V11 — ★★자동재생 금지 (1017t1a6 · 2026-10-17 현빈 발주) ═══════════════════
 *  현빈: 「파티클이 ★사람이 누르지 않았는데 ★자동재생된다 ⇒ ★자동재생 금지」.
 *  ★★위 V1~V10(8벌)은 ★setup({play:true})로 ★«사람이 ▶를 누른 뒤»로 ★옮겨 ★그대로 산다
 *    ⇒ ★★그 8벌이 ★★«안 꺼졌다»의 ★음성대조를 ★겸한다(명부 밖 0건) — ★여기선 ★다시 안 잰다.
 *  ★이 칸이 ★★새로 재는 것 = ★★«안 누르면 ★정지», ★«누르면 ★정말 돈다», ★«섹션별». */
test('V11 ★★자동재생 금지 — ★안 누르면 ★정지, ★누르면 ★정말 돈다(섹션별)', async ({ page }) => {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await bootApp(page);
  await twoVisible(page, { play: false });   /* ★V11 — ★아무도 ★안 켠다(기본값=정지를 그대로 잰다) */

  /* ★전제 — ★잴 알맹이가 있고, ★지금 쓰는 자가 ★나 하나다(루프가 ★따로 안 쓴다) */
  const pre = await marks(page);
  expect(pre.n, '★전제: 잴 알맹이가 없다').toBeGreaterThan(0);
  await assertOnlyWriter(page);

  /* ═══ ★양성 — ★안 누른 채로는 ★★정지다 ═══════════════════════════════════ */
  const scan0 = await page.evaluate(() => window.ParticlesAnim.scan(document).length);
  expect(scan0, `★★자동재생이다 — ★안 눌렀는데 ★scan() 이 ★${scan0}개를 ★돌 명부에 올렸다`).toBe(0);
  const moved0 = await page.evaluate(() => window.ParticlesAnim.step(5000));
  expect(moved0, '★★자동재생이다 — ★안 눌렀는데 ★step() 이 ★알맹이를 ★움직였다').toBe(0);
  /* ⛔250ms 고정대기 중복 금지(dom-fixed-wait-census 래칫) — ★위 `assertOnlyWriter(page)` 가
     ★★같은 자(250ms 동안 ★안 썼는데 ★자리가 ★바뀌나)를 ★이미 ★전제로 ★세웠다. ★여기선 ★재지 않는다. */
  await openSecPanel(page, 'pA');
  const btn0 = await page.evaluate(() => {
    const el = document.getElementById('sec-fxpart-pause');
    return { pressed: el?.getAttribute('aria-pressed'), label: el?.textContent.trim() };
  });
  const G = await page.evaluate(() => window.SEC_PARTICLES_GLYPH);
  expect(btn0.pressed, `★★기본값이 ★재생(aria-pressed=false)으로 뜬다 — 자동재생이다. 잰 값 ${JSON.stringify(btn0)}`).toBe('true');
  expect(btn0.label, `★★기본값 단추 글자가 ★「재생」(▶) 꼴이 ★아니다. 잰 값 ${JSON.stringify(btn0)}`).toBe(G.play);

  /* ═══ ★음성 — ★누르면 ★정말 돈다(⛔전부 꺼 버린 것이 아니다) ═══════════════ */
  await page.click('#sec-fxpart-pause', { timeout: 5000 });
  /* ★★무엇을 기다리는가 — ★클릭 핸들러(js/props/prop-section-particles.js:409)는 ★★동기로
     `aria-pressed` 를 ★뒤집는다(togglePaused 도 ★동기 — WeakSet 추가 ＋ kick() 호출뿐,
     ★rAF 가 ★돌기를 ★기다리지 않는다). ⇒ ★고정 150ms 대신 ★★그 뒤집힘 자체를 ★조건으로
     삼는다 — ★느린 판에서 ★150ms 로 ★안 끝나도 ★거짓이 되지 않고, ★빠른 판에서도 ★헛되이
     기다리지 않는다(1318→1326 래칫 적발분, W3). */
  await page.waitForFunction(
    () => document.getElementById('sec-fxpart-pause')?.getAttribute('aria-pressed') === 'false',
    null, { timeout: 5000 },
  ).catch(() => { throw new Error('★★눌렀는데 ★aria-pressed 가 ★false(재생)로 ★안 섰다 — 클릭 길이 죽었다'); });
  const scan1 = await page.evaluate(() => window.ParticlesAnim.scan(document).length);
  expect(scan1, `★★눌렀는데 ★scan() 이 ★1개(이 섹션)를 ★안 돌 명부에 올렸다. 잰 값 ${scan1}`).toBe(1);
  const moved1 = await page.evaluate(() => window.ParticlesAnim.step(5000));
  expect(moved1, '★★눌렀는데 ★step() 이 ★알맹이를 ★0개 움직였다 — 누르는 길이 죽었다').toBeGreaterThan(0);
  await movesIn(page, 'pA', '★★눌렀는데(재생) ★화면이 ★안 움직인다');
  const after = await page.evaluate(() => {
    const el = document.getElementById('sec-fxpart-pause');
    return { pressed: el.getAttribute('aria-pressed'), label: el.textContent.trim() };
  });
  expect(after.pressed, `★눌렀는데 ★aria-pressed 가 ★여전히 true(정지)다. 잰 값 ${JSON.stringify(after)}`).toBe('false');
  expect(after.label, `★눌렀는데 ★단추 글자가 ★「일시정지」(⏸) 꼴이 ★아니다. 잰 값 ${JSON.stringify(after)}`).toBe(G.pause);

  /* ═══ ★둘째 음성 — ★섹션별이다(옆 섹션 pB 는 ★여전히 ★정지) ═══════════════
     ★자 = ★V8/V10 과 ★같은 결 — ★움직인 수가 ★★«켠 한 섹션 몫»이다(⛔둘 다 켜지면 두 배). */
  const bitsA = await page.evaluate(() => document.querySelectorAll('#pA .sec-fxpart-wrap [data-fxp]').length);
  const movedN = await page.evaluate(() => window.ParticlesAnim.step(5000));
  expect(bitsA, '★전제: pA 의 알맹이 수가 0 이다').toBeGreaterThan(0);
  expect(movedN, `★움직인 수 ${movedN} 가 ★★«켠 한 섹션 몫»(${bitsA}) 이 ★아니다`
    + ' — ⛔두 배면 ★pB 도 ★같이 켜졌다(★명부가 전역이다)').toBe(bitsA);
  await stillIn(page, 'pB', '★★pA 만 눌렀는데 ★pB 도 ★같이 돈다 — ★명부가 전역이다');

  expect(errs, `★앱이 오류를 냈다: ${errs.join(' | ')}`).toEqual([]);
});

