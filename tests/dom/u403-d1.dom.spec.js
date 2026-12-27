/* u403-d1 — U403 T1 1파 빨강 시험(공용 자리 · 시험 손 S1 · 덩이 D1) · 자리 17 · 모두 root «다»(문서 쪽: rest 칸·비율·줄/머리 차례)
 * 자리 하나 = test 하나(제목 «U### <kind> <target>») · root 다 = 다 잰 뒤 test.fail()(«[M0 전 빨강=예상]» · 판정은 문서 판 합친 뒤) · 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나(ng/ngc = 82/83 같은 패널)
 * 기대값 = 앱 js/dstd/sections.js 를 시험이 돌 때 import(문서 rows·ends·rid) — 하드코딩 0 · 판정 함수·블럭 넣기 = tests/dom/_u403-S1.js
 * rest 자리 sig·subj = 감사(skel-tools compare «칸 더함(rest)»)가 본 덩이와 그 안 조작 — 6ffa1c85c 헤드리스에서 잰 «무엇»(기대값 아님): 문서 판 뒤 그 조작이 문서 줄 안·보임 · rest 에 그 덩이 0
 * 음성 대조(neg) = 같은 판정 함수를 문서대로 그려지는 칸에 걸어 초록 · test.fail 0
 * U403_NOFAIL=1 = test.fail 안 붙임(실패 글 읽기용) */
const { test } = require('@playwright/test');
const { expect } = require('@playwright/test');
const { runSpot, boot, openBlock, judgeRatio } = require('./_u403-S1.js');
const { pendingOf, PENDING_TAG } = require('./_u403-S3.js');

const SPOTS = [
  {"u":"U003","kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 ui-layout · 칸 1 · «Dimensions»","blocks":["01","08","48"],"sig":["ui-layout","Dimensions"],"subj":{"48":["ss-width-num","ss-height-num","ss-ratio"],"01":["txt-ratio"],"08":["txt-ratio"]}},
  {"u":"U022","kind":"비율","target":"section-layout@main/indiv-pad","detail":"카탈로그 [lab ; 1 / 7|3fr 3fr] · 앱 [lab ; 1 / 7|6fr]","blocks":["12","36","83","22","32"],"green":"지디 판 · mod-indiv-pad meta app = 앱 그대로 → 모듈 줄 덩이 통째 = 정답(test.fail 걷음)"},
  {"u":"U023","kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 ui-layout ui-lay-slot · 칸 3 · «»","blocks":["12","28","83","14","22","30","31"],"sig":["ui-layout ui-lay-slot",""],"subj":{"12":["qt-padx-number","qt-pady-number","BUTTON.prop-chain-btn[Individual padding]"],"14":["INPUT.prop-number[Horizontal padding]","INPUT.prop-number[Vertical padding]","BUTTON.prop-chain-btn[Individual padding]"],"22":["INPUT.prop-number[Horizontal padding]","INPUT.prop-number[Vertical padding]","BUTTON.prop-chain-btn[Individual padding]"],"28":["ss-padx-num","ss-pady-num","BUTTON.prop-chain-btn[Individual padding]"],"30":["tbl-padx-number"],"31":["cvb-padx-number"],"83":["ss-padx-num","ss-pady-num","BUTTON.prop-chain-btn[Individual padding]"]}},
  {"u":"U030","kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 ui-layout · 칸 1 · «WidthHeight»","blocks":["14","18","69","31","47"],"sig":["ui-layout","WidthHeight"],"subj":{"14":["asset-ratio"],"18":["asset-ratio"],"31":["cvb-w","cvb-h","cvb-ratio"],"47":["bn2-w","bn2-h","bn2-ratio"],"69":["vb-ratio"]}},
  {"u":"U069","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"줄 차례","target":"section-layout@main","detail":"카탈로그 dimensions>indiv-pad>gap>exclude-padding>clip-content · 앱 dimensions>gap>indiv-pad>exclude-padding>clip-content","blocks":["29","55"]},
  {"u":"U071","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이  · 칸 2 · «Cell padding (px)»","blocks":["29","37","55"],"sig":["","Cell padding (px)"],"subj":{"29":["grd-cellall-padding","grd-cellall-pad-chain"],"37":["grd-cellall-padding","grd-cellall-pad-chain"],"55":["grd-cellall-padding","grd-cellall-pad-chain"]}},
  {"u":"U072","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이  · 칸 1 · «Horizontal DefaultLeftCenterRight»","blocks":["29","37","55"],"sig":["","Horizontal DefaultLeftCenterRight"],"subj":{"29":["grd-cellall-align"],"37":["grd-cellall-align"],"55":["grd-cellall-align"]}},
  {"u":"U073","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이  · 칸 1 · «Vertical DefaultTopCenterBottom»","blocks":["29","37","55"],"sig":["","Vertical DefaultTopCenterBottom"],"subj":{"29":["grd-cellall-valign"],"37":["grd-cellall-valign"],"55":["grd-cellall-valign"]}},
  {"u":"U086","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 ui-layout · 칸 3 · «Grid pickerColumns​Rows»","blocks":["31","82"],"sig":["ui-layout","Grid pickerColumns​Rows"],"subj":{"31":["cvb-grid-cols","cvb-grid-rows","cvb-grid-fold"],"82":["ss-grid-cols","ss-grid-rows","ss-grid-fold"]}},
  {"u":"U097","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 prop-row · 칸 1 · «Exclude padding»","blocks":["41","47"],"sig":["prop-row","Exclude padding"],"subj":{"41":["crt-fullbleed"],"47":["bn2-fullbleed-toggle"]}},
  {"u":"U120","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 ui-layout · 칸 3 · «Dimensions 📌»","blocks":["70","74","83"],"sig":["ui-layout","Dimensions 📌"],"subj":{"70":["sec-width-value","sec-height-value","sec-pin-btn"],"74":["sec-width-value","sec-height-value","sec-pin-btn"],"83":["ss-width-num","ss-height-num","ss-pin-btn"]}},
  {"u":"U121","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 prop-row · 칸 1 · «Clip content»","blocks":["70","71","74"],"sig":["prop-row","Clip content"],"subj":{"70":["sec-clip-content"],"71":["sec-clip-content"],"74":["sec-clip-content"]}},
  {"u":"U132","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 prop-row · 칸 1 · «Column gap»","blocks":["82"],"sig":["prop-row","Column gap"],"subj":{"82":["ss-grid-colgap-slider"]}},
  {"u":"U133","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"문서 밖 앱 덩이 prop-row · 칸 1 · «Row gap»","blocks":["82"],"sig":["prop-row","Row gap"],"subj":{"82":["ss-grid-rowgap-slider"]}},
  {"u":"음성 rest","kind":"칸 더함(rest)","target":"section-layout@main/rest","detail":"29 Layout = 칸 grd-width-number 는 문서 줄 안 · Clip content 덩이 rest 에 없음","blocks":["29"],"sig":["prop-row","Clip content"],"subj":{"29":["grd-width-number"]},"neg":true},
  {"u":"음성 줄 차례","kind":"줄 차례","target":"section-layout@main","detail":"28 프레임 Layout 줄 차례 = 문서","blocks":["28"],"neg":true},
  {"u":"음성 비율","kind":"비율","target":"section-layout@main/dimensions","detail":"28 dimensions(분자 줄 · 모듈 아님) 칸 틀 = 문서 조립","blocks":["28"],"neg":true},
];

test.describe('U403 D1 (S1)', () => {
  for (const sp of SPOTS) {
    const tag = pendingOf(sp.target) ? PENDING_TAG + ' ' : '';   // 모듈 meta app = 시안 → 셈 안 함
    test(tag + (sp.neg ? `${sp.u} ${sp.target} — ${sp.detail}` : sp.green ? `${sp.u} ${sp.kind} ${sp.target} · 모듈 줄 덩이 통째 = 초록(${sp.green})` : (sp.closed ? `${sp.u} ${sp.kind} ${sp.target} [앱 고침으로 닫힘 · ${sp.closed}]` : `${sp.u} ${sp.kind} ${sp.target} [M0 전 빨강=예상]`)), async ({ page }) => {
      test.setTimeout(180000);
      await runSpot(test, page, sp);
    });
  }
  /* 양성대조(U022) — 같은 줄에서 앱 data-mod 를 걷으면 모듈 규칙 안 타고 옛 비율 대조(카탈로그 뼈대 틀 ≠ 앱 덩이 통째) = 빨강이어야 */
  test('양성대조 모듈 · U022 12 section-layout@main/indiv-pad · data-mod 걷은 줄 = 빨강이어야', async ({ page }) => {
    test.setTimeout(120000);
    const doc = 'section-layout@main', rid = 'indiv-pad';
    const errs = await boot(page);
    await openBlock(page, '12');
    const g = await judgeRatio(page, doc, rid);
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0(test.fail 앞 · 다른 까닭 빨강 막음)').toEqual([]);
    expect(g.mod?.msg, '전제 = 걷기 전엔 모듈 규칙이 가름').toContain('문서 모듈(');
    expect(g.mod?.ok, `전제 = 걷기 전 초록 · ${g.mod?.msg}`).toBe(true);
    const had = await page.evaluate(({ doc, rid }) => { const s = [...document.querySelectorAll('#panel-right .panel-body .prop-section[data-std-doc]')].find((x) => x.dataset.stdDoc === doc && x.getClientRects().length); const a = s && s.querySelector(`[data-rid="${CSS.escape(rid)}"]`); if (!a) return ''; const m = a.dataset.mod || ''; delete a.dataset.mod; return m; }, { doc, rid });
    expect(had, '전제 = 앱 줄에 data-mod 있었음').toBeTruthy();
    const r = await judgeRatio(page, doc, rid);
    expect(r.mod, '전제 = 모듈 규칙 안 탐').toBeNull();
    expect(r.got, '전제 = 옛 길이 잼(절·줄 찾음)').not.toBeNull();
    expect(r.want, '전제 = 카탈로그 틀 있음').not.toBeNull();
    test.fail(true, 'data-mod 없으면 모듈 줄도 칸 틀 대조 → 앱 덩이 통째 ≠ 카탈로그 뼈대 = 빨강');
    expect(r.got === r.want && !r.why, `data-mod 걷음 · got ${r.got} · want ${r.want} · why ${r.why}`).toBe(true);
  });
});
