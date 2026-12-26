/* u403-t2-d1 — U403 T2 2파 빨강(시험 손 H4 · 덩이 D1) · «칸 더함(rest)» 39 자리 · 모두 root «다» → test.fail()
 * 판정·블럭 넣기 = ./_u403-S1.js runSpot(1파) · 기대값 = 돌 때 앱 js/dstd/sections.js · sig/subj = 감사 덤프(ct-t d64eb749f)에서 읽은 «무엇»(기대값 아님)
 * U403_NOFAIL=1 = test.fail 안 붙임(실패 글 읽기용) */
const { test, expect } = require('@playwright/test');
const { runSpot } = require('./_u403-S1.js');

const SPOTS = [
  {"u": "V011", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout · 칸 1 · «전체 높이»", "blocks": ["09"], "sig": ["ui-layout", "전체 높이"], "subj": {"09": ["lg-all-height-number"]}},
  {"u": "V065", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 2 · «Image ratio»", "blocks": ["31"], "sig": ["prop-row", "Image ratio"], "subj": {"31": ["cvb-img-ratio", "cvb-img-ratio-reset"]}},
  {"u": "V066", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 2 · «Image background»", "blocks": ["31"], "sig": ["prop-row", "Image background"], "subj": {"31": ["cvb-imgbg-toggle"]}},
  {"u": "V067", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 3 · «Separate Overlay Hidden»", "blocks": ["31"], "sig": ["prop-row", "Separate Overlay Hidden"], "subj": {"31": ["BUTTON.prop-align-btn[Separate]", "BUTTON.prop-align-btn[Overlay]", "BUTTON.prop-align-btn[Hidden]"]}},
  {"u": "V068", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 3 · «Label position»", "blocks": ["31"], "sig": ["prop-row", "Label position"], "subj": {"31": []}},
  {"u": "V069", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 cvb-text-area-dim · 칸 4 · «Vertical position Text Align»", "blocks": ["31"], "sig": ["cvb-text-area-dim", "Vertical position Text Align"], "subj": {"31": ["cvb-tvoffset-number"]}},
  {"u": "V076", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «두께»", "blocks": ["32"], "sig": ["prop-row ui-lay-slot-num", "두께"], "subj": {"32": ["grb-bar-thickness-number"]}},
  {"u": "V077", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 1 · «경계 물결»", "blocks": ["32"], "sig": ["prop-row", "경계 물결"], "subj": {"32": ["grb-seg-wave-toggle"]}},
  {"u": "V090", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row prop-row--wide gap-preset-row · 칸 8 · «204080120160200240280»", "blocks": ["34"], "sig": ["prop-row prop-row--wide gap-preset-row", "204080120160200240280"], "subj": {"34": ["BUTTON.gap-preset-btn[20]", "BUTTON.gap-preset-btn[40]", "BUTTON.gap-preset-btn[80]", "BUTTON.gap-preset-btn[120]", "BUTTON.gap-preset-btn[160]", "BUTTON.gap-preset-btn[200]", "BUTTON.gap-preset-btn[240]", "BUTTON.gap-preset-btn[280]"]}},
  {"u": "V096", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout · 칸 1 · «Badge»", "blocks": ["35"], "sig": ["ui-layout", "Badge"], "subj": {"35": ["stb-num-size-number"]}},
  {"u": "V097", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout ui-lay-slot · 칸 1 · «Badge gap»", "blocks": ["35"], "sig": ["ui-layout ui-lay-slot", "Badge gap"], "subj": {"35": ["stb-badge-gap-number"]}},
  {"u": "V098", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 1 · «연결선»", "blocks": ["35"], "sig": ["prop-row", "연결선"], "subj": {"35": ["stb-connector"]}},
  {"u": "V099", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 stb-connector-style-row · 칸 1 · «스타일 선 화살표 가로 구분선»", "blocks": ["35"], "sig": ["stb-connector-style-row", "스타일 선 화살표 가로 구분선"], "subj": {"35": ["stb-connector-style-select"]}},
  {"u": "V100", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout ui-lay-slot · 칸 3 · «LR»", "blocks": ["35"], "sig": ["ui-layout ui-lay-slot", "LR"], "subj": {"35": ["stb-padl-number", "stb-padr-number", "stb-ph-chain"]}},
  {"u": "V108", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Max width»", "blocks": ["36"], "sig": ["prop-row ui-lay-slot-num", "Max width"], "subj": {"36": ["chb-bubble-maxw-val"]}},
  {"u": "V109", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Tail size»", "blocks": ["36"], "sig": ["prop-row ui-lay-slot-num", "Tail size"], "subj": {"36": ["chb-tail-val"]}},
  {"u": "V110", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Profile»", "blocks": ["36"], "sig": ["prop-row ui-lay-slot-num", "Profile"], "subj": {"36": ["chb-profile-size-num"]}},
  {"u": "V111", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Profile gap»", "blocks": ["36"], "sig": ["prop-row ui-lay-slot-num", "Profile gap"], "subj": {"36": ["chb-profile-gap-num"]}},
  {"u": "V112", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이  · 칸 1 · «Profile position»", "blocks": ["36"], "sig": ["", "Profile position"], "subj": {"36": ["chb-profile-y-num"]}},
  {"u": "V113", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Bubble padding»", "blocks": ["36"], "sig": ["prop-row ui-lay-slot-num", "Bubble padding"], "subj": {"36": ["chb-bubble-padding-val"]}},
  {"u": "V119", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-section · 칸 3 · «Grid pickerColumns ​Rows»", "blocks": ["37"], "sig": ["prop-section", "Grid pickerColumns ​Rows"], "subj": {"37": ["grd-cols-number", "grd-rows-number", "grd-size-toggle"]}},
  {"u": "V121", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout · 칸 5 · «WidthHeight FillFixedHugMin H»", "blocks": ["38"], "sig": ["ui-layout", "WidthHeight FillFixedHugMin H"], "subj": {"38": ["mdl-w-number", "mdl-h-number", "mdl-ratio", "mdl-wm", "mdl-hm"]}},
  {"u": "V133", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «용지 높이»", "blocks": ["41"], "sig": ["prop-row ui-lay-slot-num", "용지 높이"], "subj": {"41": ["crt-sheeth-number"]}},
  {"u": "V134", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 1 · «겹침 순서 오른쪽이 위왼쪽이 위»", "blocks": ["41"], "sig": ["prop-row", "겹침 순서 오른쪽이 위왼쪽이 위"], "subj": {"41": ["crt-overlap"]}},
  {"u": "V139", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout · 칸 1 · «Card width»", "blocks": ["42"], "sig": ["ui-layout", "Card width"], "subj": {"42": ["sld-cardw-number"]}},
  {"u": "V140", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout · 칸 1 · «Height»", "blocks": ["42"], "sig": ["ui-layout", "Height"], "subj": {"42": ["sld-h-number"]}},
  {"u": "V141", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 1 · «레이아웃 기본가운데 캐러셀단일 컷»", "blocks": ["42"], "sig": ["prop-row", "레이아웃 기본가운데 캐러셀단일 컷"], "subj": {"42": ["sld-mode"]}},
  {"u": "V142", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 1 · «점 표시 없음점진행바»", "blocks": ["42"], "sig": ["prop-row", "점 표시 없음점진행바"], "subj": {"42": ["sld-dots-kind"]}},
  {"u": "V143", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 1 · «스크롤 고정»", "blocks": ["42"], "sig": ["prop-row", "스크롤 고정"], "subj": {"42": ["sld-scroll-fix"]}},
  {"u": "V146", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Overlap»", "blocks": ["43"], "sig": ["prop-row ui-lay-slot-num", "Overlap"], "subj": {"43": ["cmp-ovl-num"]}},
  {"u": "V147", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «Row height»", "blocks": ["43"], "sig": ["prop-row ui-lay-slot-num", "Row height"], "subj": {"43": ["cmp-rowh-num"]}},
  {"u": "V152", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이  · 칸 1 · «All sizes»", "blocks": ["44"], "sig": ["", "All sizes"], "subj": {"44": ["lrl-all-height-num"]}},
  {"u": "V153", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이  · 칸 1 · «All gaps»", "blocks": ["44"], "sig": ["", "All gaps"], "subj": {"44": ["lrl-all-gap-num"]}},
  {"u": "V158", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «칸 크기»", "blocks": ["46"], "sig": ["prop-row ui-lay-slot-num", "칸 크기"], "subj": {"46": ["rdl-cell-number"]}},
  {"u": "V159", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «반지름»", "blocks": ["46"], "sig": ["prop-row ui-lay-slot-num", "반지름"], "subj": {"46": ["rdl-radius-number"]}},
  {"u": "V160", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row ui-lay-slot-num · 칸 1 · «시작 각도»", "blocks": ["46"], "sig": ["prop-row ui-lay-slot-num", "시작 각도"], "subj": {"46": ["rdl-start-number"]}},
  {"u": "V177", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 ui-layout · 칸 1 · «Text W»", "blocks": ["47"], "sig": ["ui-layout", "Text W"], "subj": {"47": ["bn2-tw"]}},
  {"u": "V247", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 3 · «Horizontal»", "blocks": ["x:showTableCellProperties"], "sig": ["prop-row", "Horizontal"], "subj": {"x:showTableCellProperties": ["BUTTON.prop-align-btn[Align left]", "BUTTON.prop-align-btn[Align center]", "BUTTON.prop-align-btn[Align right]"]}},
  {"u": "V248", "kind": "칸 더함(rest)", "target": "section-layout@main/rest", "detail": "문서 밖 앱 덩이 prop-row · 칸 3 · «Vertical»", "blocks": ["x:showTableCellProperties"], "sig": ["prop-row", "Vertical"], "subj": {"x:showTableCellProperties": ["BUTTON.prop-align-btn[Align top]", "BUTTON.prop-align-btn[Align middle]", "BUTTON.prop-align-btn[Align bottom]"]}},
  { u: '음성 rest', kind: '칸 더함(rest)', target: 'section-layout@main/rest', detail: '29 = 칸 grd-width-number 문서 줄 안 · Clip content 덩이 rest 에 없음', blocks: ['29'], sig: ['prop-row', 'Clip content'], subj: { 29: ['grd-width-number'] }, neg: true },
];
/* 이름 없는 아이콘 단추 = id·글이 없어 runSpot 의 subj 로 못 잡음 → 선택자로 «문서 줄 안·보임» */
const EXTRA = { V068: ['[data-pos="top"]', '[data-pos="bottom"]', '[data-pos="both"]'] };

test.describe('U403 T2 D1 (H4)', () => {
  for (const sp of SPOTS) {
    test(sp.neg ? `${sp.u} ${sp.target} — ${sp.detail}` : `${sp.u} ${sp.kind} ${sp.target} [M0 전 빨강=예상]`, async ({ page }) => {
      test.setTimeout(180000);
      await runSpot(test, page, sp);
      for (const q of EXTRA[sp.u] || []) {
        const ok = await page.evaluate((q) => [...document.querySelectorAll('#panel-right .panel-body ' + q)].some((e) => e.closest('.prop-section[data-std-doc] .prop-std [data-rid]') && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'), q);
        expect.soft(ok, `${sp.u} 블럭 ${sp.blocks[0]} · ${q} 가 문서 줄 안·보임`).toBe(true);
      }
    });
  }
});
