/* u403-t2-f7 — U403 T2 2파 빨강(시험 손 H4 · 덩이 F7) · 27 자리 · 모두 root «나»(지금 빨강이어야)
 * 칸·줄·옛 몸 = ./_u403-S3.js · 머리 끝(Design) = ./_u403-s2.js · 머리 끝(Component 탭 V242) = ./_u403-S1.js openBlock+judgeEnds · 기대값 = 돌 때 앱 js/dstd/sections.js
 * V243 = annotation Component 절이라 탭만 component 로 바꿔 S3 slot 판정 */
const { test, expect } = require('@playwright/test');
const S1 = require('./_u403-S1.js');
const S2 = require('./_u403-s2.js');
const S3 = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "V070", "kind": "칸 빠짐", "target": "section-typography@main/text-alignment:0-0", "fix": ["31"], "root": "나"},
  {"spot": "V190", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/content", "fix": ["59"], "root": "나"},
  {"spot": "V191", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/special", "fix": ["59"], "root": "나"},
  {"spot": "V192", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-position@main/rotation", "fix": ["60"], "root": "나"},
  {"spot": "V193", "kind": "칸 빠짐", "target": "section-typography@main/text-alignment:0-0", "fix": ["60"], "root": "나"},
  {"spot": "V195", "kind": "줄 빠짐", "target": "section-fill@main/color", "fix": ["60"], "root": "나"},
  {"spot": "V199", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "fix": ["61"], "root": "나"},
  {"spot": "V200", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/content", "fix": ["61"], "root": "나"},
  {"spot": "V201", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-position@main/position", "fix": ["62"], "root": "나"},
  {"spot": "V202", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/special", "fix": ["62"], "root": "나"},
  {"spot": "V203", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "fix": ["63"], "root": "나"},
  {"spot": "V204", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/kind", "fix": ["63"], "root": "나"},
  {"spot": "V205", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/special", "fix": ["63"], "root": "나"},
  {"spot": "V206", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "fix": ["64"], "root": "나"},
  {"spot": "V207", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "fix": ["65"], "root": "나"},
  {"spot": "V208", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/special", "fix": ["65"], "root": "나"},
  {"spot": "V229", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/kind", "fix": ["73"], "root": "나"},
  {"spot": "V230", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/content", "fix": ["73"], "root": "나"},
  {"spot": "V231", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/special", "fix": ["73"], "root": "나"},
  {"spot": "V240", "e5": {"x:showAnnotationProperties": "닫힘(까닭) · e5 blk60 · 다리 state fill.color «현빈 261223 ② Color 줄 한 몸(바탕·글자색 한 덩이 annot-fill-box) · prop-annotation"}, "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "fix": ["x:showAnnotationProperties"], "root": "나"},
];
const HEADS = [
  {"spot": "V194", "kind": "머리 끝 빠짐/더함", "target": "section-fill@main#head", "root": "나", "blocks": ["60"]},
  {"spot": "V196", "kind": "머리 끝 빠짐/더함", "target": "section-appearance@main#head", "root": "나", "blocks": ["60"]},
  {"spot": "V197", "kind": "머리 끝 빠짐/더함", "target": "section-effects@main#head", "root": "나", "blocks": ["60"]},
  {"spot": "V209", "kind": "머리 끝 빠짐/더함", "target": "section-effects@main#head", "root": "나", "blocks": ["66"]},
  {"spot": "V241", "kind": "머리 끝 빠짐/더함", "target": "section-appearance@main#head", "root": "나", "blocks": ["x:showAnnotationProperties"]},
];
const NEG = {
  'section-typography@main/text-alignment:0-0': ['04'],
  'section-position@main/rotation': ['01'],
  'section-position@main/position': ['01'],
  'app:component/kind': ['x:showAnnotationProperties'],
  'app:component/content': ['x:showAnnotationProperties'],
  'app:component/special': ['x:showAnnotationProperties'],
};

test.describe('U403 T2 F7 (H4)', () => {
  S3.defineSpots(test, SPOTS, NEG);
  for (const h of HEADS) S2.defineSpot(h);

  test('V242 머리 끝 빠짐/더함 section-component-annotation@main#head', async ({ page }) => {
    test.setTimeout(120000);
    await S1.boot(page);
    const id = await S1.openBlock(page, 'x:showAnnotationProperties');
    expect(await S3.tab(page, 'component'), 'Component 탭').toBeTruthy();
    const r = await S1.judgeEnds(page, 'section-component-annotation@main');
    expect(r.got, `V242 ${id} · Component 탭 절 찾음`).not.toBeNull();
    expect(r.got, `V242 ${id} · 기대(sections.js) ${JSON.stringify(r.want)} · 실제 ${JSON.stringify(r.got)}`).toEqual(r.want);
  });

  test('V243 칸 빠짐 section-component-annotation@main/annot-label-mode-group:0-1', async ({ page }) => {
    test.setTimeout(120000);
    await S3.boot(page);
    const id = await S3.openBlock(page, 'x:showAnnotationProperties');
    expect(await S3.tab(page, 'component'), 'Component 탭').toBeTruthy();
    const r = await page.evaluate(S3.JUDGE, { ...S3.judgeOf('칸 빠짐', 'section-component-annotation@main/annot-label-mode-group:0-1'), tab: 'component' });
    if (r.moot) test.info().annotations.push({ type: '잴 것 없음', description: r.moot });
    else expect(r.ok, `V243 ${id} · 기대 = 문서 칸 0-1 · 실제 = ${r.msg}`).toBe(true);
  });

  S2.defineNegative({ spot: 'V197', kind: '머리 끝 빠짐/더함', target: 'section-effects@main#head' }, '01', '글 블럭 Effects 머리');
});
