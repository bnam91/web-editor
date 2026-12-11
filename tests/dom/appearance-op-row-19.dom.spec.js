/* appearance-op-row-19.dom.spec.js — 0.9.13 현빈QA 16:42 ⑲ «Appearance 절 Opacity = 라벨과 값 입력란 한 줄로»
 *   FigCraft: 불투명도 = 숫자칸 안 앞글(Lead::Text «Opacity») 한 줄 — crates/ui-egui/src/panels/right/effects.rs:280 number_field(… Lead::Text(tr("Opacity")) … "%")
 *   옛: css/editor-props.css:1403 .ui-appearance .ui-s2-cell = flex-direction column(라벨 위 · 칸 아래 두 줄)
 *   잰다(에셋 · 텍스트 패널): Opacity 라벨과 칸의 세로 가운데 차 ≤ 4px(한 줄) · 칸이 안 잘림(폭 ≥ 40) · Corner radius 칸도 같은 줄 · 줄이 패널 밖으로 안 넘침
 * 빨강 기대: 9bfc8c903 = R1 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* ★기대 바뀜(12777 R3 · 지디·탑 «12777 로 ⑲ 갈음(범위 30)» · 근거 appearance_v1~v1.5 현빈 11848): 범위 30(에셋·글 등)은 표준 한 줄(칸 = 라벨 위 · appearance-std-12777 이 잼) →
 *   ⑲ 는 범위 밖 규칙으로 남음 = 잰 블럭을 범위 밖(22 사각형 · 38 모달 — 둘 다 Opacity + Corner radius 산 블럭)으로 옮김 · 잣대·값 그대로 */
/* ★기대 바뀜(FIXQ-0914 ⓐ · 지디 판가름 261210 · 현빈 11848 «표준 = 정본 꼴» + 8910 appearance_v1.6 그림 = Opacity·Corner radius 라벨이 칸 위 dy≈22
 *   · srv goditor-13251/appearance-v16-opacity-corner-4c61ad205.png): 깃발 f4(도형)·f6(모달) 켬 = 사각형·모달도 표준 꼴 → «라벨 위 · 칸 아래»
 *   잣대: 라벨 글 있는 칸 = 라벨 아래 칸(라벨 아래끝 ≤ 칸 위끝) · 라벨·칸 가로 겹침 · 칸 폭 ≥ 40 · 넘침 0 / 라벨 글 없는 모서리 칸(손잡이) = 옛 잣대 한 줄 그대로
 *   «한 줄» 인 블럭(에셋·글 등) 기대는 이 spec 밖 그대로(표준 어긋남 = 0.9.15 줄 · 지디 시트) */
for (const mk of ["addShapeBlock('rectangle')", 'addModalBlock()']) {
  test(`R1 ${mk} Appearance — Opacity·Corner radius 라벨이 칸 위(표준 v1.6) · 넘침 0`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (mk) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await (0, eval)('window.' + mk); }, mk);
    await page.waitForSelector('#panel-right .ui-appearance', { state: 'visible' });
    /* ★기대 바뀜(night-int 7-3 모서리 따로 caffbd6bc · 탑 261129): 모서리 넷 칸(Top left…)은 «Individual corners» 켜기 전엔 hidden 줄(ui-app-corners) — 숨은 칸(폭 0)은 재지 않고(보이는 칸만) ·
     *   단추가 산 블럭이면 켜서 넷 칸(두 줄 · 줄마다 둘)도 같은 잣대(한 줄 · 폭 ≥ 40 · 넘침 0)로 잰다 — 칸을 줄이지 않는다(현빈 «전 17곳» 판정) */
    const measure = () => page.evaluate(() => {
      const cells = [...document.querySelectorAll('#panel-right .ui-appearance .ui-s2-cell')].filter((c) => c.offsetParent);
      const panel = document.getElementById('panel-right').getBoundingClientRect();
      /* ★기대 바뀜(S0 362 · 현빈 11941·11958 · 079809ec6): 모서리 네 칸은 라벨 글(span) 0 — 이름은 입력 aria-label 로 읽고, 라벨 자리엔 끌기 손잡이(아이콘)를 대신 둔다(라벨 없는 칸의 dy 는 손잡이 대비 ≈ 0) */
      return cells.map((c) => { const sp = c.querySelector(':scope > span'), l = (sp || c.querySelector('.prop-xy-label')).getBoundingClientRect(), f = c.querySelector('.prop-icon-input').getBoundingClientRect();
        return { label: sp ? sp.textContent.trim() : c.querySelector('input').getAttribute('aria-label'), lab: !!sp, dy: Math.abs((l.top + l.height / 2) - (f.top + f.height / 2)), above: l.bottom <= f.top + 0.5,
          ovx: Math.min(l.right, f.right) - Math.max(l.left, f.left), fw: f.width, over: f.right > panel.right + 0.5 }; });
    });
    let g = await measure();
    const cb = await page.evaluate(() => { const b = document.querySelector('#panel-right .ui-appearance [data-part="end-slot"][id$="-corners"]'); if (!b || b.getAttribute('aria-disabled') === 'true') return false; b.click(); return true; });
    if (cb) { const g2 = await measure(); expect(g2.filter((c) => /^(Top|Bottom) (left|right)$/.test(c.label)).length, '[전제] 모서리 따로 켜면 넷 칸 보임').toBe(4); g = g2; }
    expect(g.length, '[전제] Appearance 칸 있음').toBeGreaterThan(0);
    expect(g.filter((c) => c.lab).map((c) => c.label), '[전제] 라벨 칸 = Opacity · Corner radius').toEqual(expect.arrayContaining(['Opacity', 'Corner radius']));   // 지디 리뷰 s0fill-2 ① — Corner radius 도 라벨 칸(_appearance-section.js:64 _appCell) · 그 span 이 빠지면 손잡이 갈래로 헛초
    for (const c of g) {
      if (c.lab) {
        expect(c.above, `★${c.label} 라벨이 칸 위(표준 v1.6 · 라벨 아래끝 ≤ 칸 위끝) ${JSON.stringify(g)}`).toBe(true);
        expect(c.ovx, `★${c.label} 라벨·칸 가로 겹침(라벨 바로 아래 칸) ${JSON.stringify(g)}`).toBeGreaterThan(0);
        expect(Math.abs(c.dy - 22), `★${c.label} 라벨→칸 세로 가운데 차 ≈22(appearance_v1.6 그림 · ±4 · 지디 리뷰 s0fill-2 ①) ${JSON.stringify(g)}`).toBeLessThanOrEqual(4);
      } else expect(c.dy, `★${c.label} 손잡이 칸 = 한 줄(세로 가운데 차) ${JSON.stringify(g)}`).toBeLessThanOrEqual(4);
      expect(c.fw, `${c.label} 칸 폭 안 잘림`).toBeGreaterThanOrEqual(40);
      expect(c.over, `${c.label} 패널 밖 넘침 0`).toBe(false);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
