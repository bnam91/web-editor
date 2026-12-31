/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* only 규약(지디 판 1 · 261227) — 절 문서 rows 의 한 줄에 `only: ['블럭', …]` = 그 블럭 패널에서만 그 줄을 그림(카탈로그)·기대(재대조)·붙임(앱 apply.js) · 셋이 같은 뜻
 *   필드 = only · 값 = 블럭 열쇠 글 배열(앱 패널 열쇠 꼴 «09» «69m» «ng» «ngc» «x:showAnnotationProperties» · ONLY_RE) · 빈 배열·다른 꼴 = 틀림(tools/check-only.mjs 빨강)
 *   only 없는 줄 = 모든 블럭 · sectionLook(app, rows, block) 에 block 줌 = only 줄은 block 이 그 안에 있을 때만 · block 없음 = 절 문서 통째 보기(카탈로그 절 탭·장부 지문 · only 줄도 그림 + data-only 표)
 *   절 머리 끝 칸은 only 대신 endOnly: { '끝 칸 id': ['블럭', …] } = 그 끝 칸만 그 블럭들에서(안 적은 끝 칸 = 모든 블럭 · 판정 = endsFor(row, block))
 *   예) { mol: 'mol-check', val: { '0-0': '@lbl-keep-ratio' }, rid: 'keep-ratio', only: ['16', '33'] } = 16·33 패널에서만 이 줄 */
/* 조립 탭(#asm · 현빈 261221 «조립탭을 카탈로그에 합쳐줘») — 8912 시안을 옮김 · 로우 여럿 · 절 로우 · 엔드 여럿 · 핸들 끌기 · ID 복사
 * 부품 = 카탈로그가 이미 읽은 앱 함수(A)를 그 자리에서 부름 · 칸 규칙 = model.js nearOf · 저장·불러오기 = serve.cjs /api/layouts(현빈 261221 ② 내부 서버 · 없으면 «서버 저장 없음») */
import { nearOf } from './model.js';
import { CHIP_ICONS, RDL_SAMPLES, RDL_CENTER_ONLY } from './chip-icons.js';
import { ICON_SETS, iconSvg, iconSrc } from './icons.js';
const $ = (id) => document.getElementById(id);
let A = null, ROOT = null;
const live = () => !!(ROOT && ROOT.isConnected && ROOT.querySelector('#asm-look'));   // 원자 탭도 .cat-asm 겉옷을 씀 → 조립 판(#asm-look) 있을 때만
const HTML = "<section class=\"card\" id=\"asm-builder\">\n    <header>새 로우 <span class=\"step\">1 스켈레톤 · <b>2 상세 입력(칸 누름)</b> · <span class=\"later\">저장·불러오기 = 아이맥 내부 서버(tailnet)</span></span></header>\n    <div class=\"split\">\n    <div class=\"pv col\">\n      <h3 class=\"colh\">① 실제 꼴 근사 <span class=\"hint\" style=\"color:var(--ui-accent-primary,#0d99ff)\">로우 눌러 고르기 · 칸 누르면 부품</span><label class=\"hint\" style=\"margin-left:auto;cursor:pointer\" title=\"칸 밑 부품 ID 줄 · 끄면 칸에 마우스 올릴 때만\"><input type=\"checkbox\" id=\"asm-showId\"> 부품 ID 보기</label></h3>\n      <div class=\"panel noid\" id=\"asm-look\"></div>\n      <div class=\"raddbar\"><button class=\"radd\" id=\"asm-radd\"><span aria-hidden=\"true\">＋</span> 로우 추가</button><button class=\"radd sec\" id=\"asm-sadd\"><span aria-hidden=\"true\">＋</span> 절 로우</button><span class=\"hint\">새 로우 = 고른 로우 바로 아래 · 새 절 = 지금 절 끝 다음 · 핸들 끌어 순서 바꾸기</span></div>\n      <div class=\"raddbar savebar\"><button class=\"radd\" id=\"asm-new\" title=\"빈 판으로 새로 시작(지금 판은 저장 안 했으면 사라짐 · 두 번 눌러 확인)\">새 판</button><button class=\"radd\" id=\"asm-copyAll\" title=\"모든 로우 id 를 줄마다 한 줄로 복사\">전체 id 복사</button><input id=\"asm-saveName\" class=\"savename\" spellcheck=\"false\" placeholder=\"저장 이름\" aria-label=\"저장 이름\" maxlength=\"64\"><button class=\"radd\" id=\"asm-save\">저장</button><button class=\"radd\" id=\"asm-saveSec\" title=\"고른 로우가 든 절(절 로우 + 그 아래 로우들)만 이 이름으로 저장\">이 절만 저장</button><select class=\"prop-select\" id=\"asm-secKey\" aria-label=\"올릴 절 열쇠\" style=\"width:auto\" title=\"절 ID = section-<열쇠>@<판> · 열쇠 = 앱 SECTION_ORDER\"></select><input id=\"asm-secVer\" class=\"savename\" style=\"width:56px\" spellcheck=\"false\" value=\"main\" aria-label=\"절 판\" maxlength=\"16\" title=\"판 꼬리(main · dev1 …)\"><button class=\"radd\" id=\"asm-pub\" title=\"고른 로우가 든 절을 카탈로그 절(sections/section-<열쇠>@<판>.json)로 올림 · 8910 이 이 ID 로 불러 그림 · 있으면 두 번 눌러 덮음\">절로 올리기</button><select class=\"prop-select\" id=\"asm-loadSel\" aria-label=\"불러올 저장\" style=\"width:auto\"></select><button class=\"radd\" id=\"asm-load\">불러오기</button><label class=\"hint\" style=\"cursor:pointer\" title=\"켜면 불러온 로우를 지금 판 끝에 덧붙임 · 끄면 판 통째 바꿈\"><input type=\"checkbox\" id=\"asm-append\"> 지금 판에 덧붙이기</label><span class=\"hint\" id=\"asm-toast\" role=\"status\"></span></div>\n          </div>\n    <div class=\"pv col\">\n      <h3 class=\"colh\">② 뼈대 프리뷰 <span class=\"hint\" id=\"asm-curRow\"></span> <label class=\"hint\" style=\"margin-left:auto;cursor:pointer\"><input type=\"checkbox\" id=\"asm-showNum\" checked> 숫자 보기</label></h3>\n      <div class=\"hint\">레이아웃 ID <code id=\"asm-lid\" class=\"clip\"></code></div><div class=\"hint clip\" id=\"asm-lidNote\"></div>\n      <div class=\"panel\" style=\"margin-top:6px\"><div class=\"skel\" id=\"asm-skel\"></div></div>\n    </div>\n    <div class=\"col\">\n      <h3 class=\"colh\" style=\"padding:14px 14px 0\">③ 컨트롤러 <span class=\"hint\">고른 로우만 바뀜</span></h3>\n    <div class=\"form\">\n      <label data-ctl=\"sec\" hidden>절 이름</label>\n      <div data-ctl=\"sec\" class=\"num\" style=\"margin-top:0\" hidden><input id=\"asm-secIn\" value=\"UNTITLED\" spellcheck=\"false\" aria-label=\"절 이름\"><span class=\"hint\">절 머리 = 아래 로우들을 묶음</span></div>\n\n\n\n      <label data-ctl=\"row\">라벨</label>\n      <div data-ctl=\"row\"><div class=\"seg\" id=\"asm-label\"><button data-v=\"short\" aria-pressed=\"true\">짧은 라벨</button><button data-v=\"top\" aria-pressed=\"false\">줄 위 라벨</button><button data-v=\"top2\" aria-pressed=\"false\" title=\"칸마다 줄 위 라벨 하나씩 — Label|Label · 칸 둘 꼴\">라벨 둘</button><button data-v=\"none\" aria-pressed=\"false\">라벨 없음</button></div><div class=\"num\" id=\"asm-labBox\"><input id=\"asm-labIn\" value=\"Label\" spellcheck=\"false\" aria-label=\"라벨 글\" placeholder=\"라벨 글\"><span class=\"hint\">치면 프리뷰 둘에 바로 · 한 로우 = 라벨 하나(카탈로그: 여러 줄 짧은 라벨도 첫 줄에만)</span></div></div>\n\n      <label data-ctl=\"row\">스켈레톤 타입</label>\n      <div data-ctl=\"row\">\n        <div class=\"seg\" id=\"asm-mode\"><button data-v=\"pick\" aria-pressed=\"true\">레이아웃 선택</button><button data-v=\"num\" aria-pressed=\"false\">숫자로 입력</button></div>\n        <div class=\"tiles\" id=\"asm-tiles\"></div>\n        <div class=\"num\" id=\"asm-numBox\" hidden>\n          <input id=\"asm-numIn\" value=\"2|1*1*1*1\" spellcheck=\"false\" aria-label=\"레이아웃 ID\">\n          <span class=\"hint\">카탈로그 레이아웃 ID 그대로: 칸 폭(u) <code>*</code> · 줄 <code>/</code> · 빈 칸 <code>_</code> · 앞 <code>2|</code> = 짧은 라벨 · 끝 <code>+1</code> = 엔드 · <code>~</code> = 모델 밖 &nbsp;예) <code>2|1*1*1*1</code> · <code>2|1*1*1</code>(단추 셋 → ~) · <code>2*2*2</code> · <code>3*3+1</code></span>\n        </div>\n        <div class=\"err\" id=\"asm-err\"></div>\n      </div>\n\n      <label data-ctl=\"row\">버튼 프리셋<br><span class=\"hint\">자주 쓰는 svg 세트</span></label>\n      <div data-ctl=\"row\"><div class=\"presets\" id=\"asm-presets\"></div><div class=\"hint\">고르면 이 로우 = 세트 단추 수만큼 같은 칸 + 칸마다 그 svg 단추(앱 아이콘 상수 그대로) · 짧은 라벨에 셋 = 4/3 u 라 «~»(pat-l-seg) · 여섯은 줄 위 라벨·라벨 없음 권</div></div>\n\n      <label data-ctl=\"row\">엔드 버튼<br><span class=\"hint\">svg 토글만</span></label>\n      <div data-ctl=\"row\"><div id=\"asm-endSel\" class=\"endch\" role=\"radiogroup\" aria-label=\"엔드 버튼 종류\"></div>\n        <div class=\"num\"><input id=\"asm-endId\" spellcheck=\"false\" placeholder=\"부품 ID 로: end-slot-ial@main\" aria-label=\"엔드 버튼 부품 ID\"><span class=\"hint\">끝 칸 = 카탈로그 끝 슬롯 중 svg 토글 버튼만(접기·IAL·Darken checker·사슬 · 더하기/빼기/↺ 같은 동작 단추·드롭다운·글칸 못 넣음) · 프리뷰 끝 칸 눌러도 같은 목록</span></div></div>\n      <label data-ctl=\"sec\" hidden>엔드 버튼<br><span class=\"hint\">svg 토글 · 여럿</span></label>\n      <div data-ctl=\"sec\" hidden><div id=\"asm-secEnds\"></div><button type=\"button\" id=\"asm-secEndAdd\" class=\"prop-action-btn secondary\">＋ 버튼 더하기</button><div class=\"hint\" id=\"asm-secEndHint\"></div></div>\n    </div>\n    </div>\n\n    </div>\n  </section>\n  <div id=\"asm-pick\" hidden role=\"menu\"></div>\n\n  ";

// 규칙 = 8910 카탈로그 model.js 그대로: 몸 6 u · 짧은 라벨 2 u(내용 4 u) · 칸 폭 u 정수 · 같은 크기 N 칸이 안 나눠지면 모델 밖 «~»(nearOf: 내용 u 의 약수 중 N 에 가까운 것 · 같으면 큰 쪽) · 엔드 = 7 열
// 타일 = 칸 개수·비율(모양)만. 라벨 꼴은 내용 폭(6 u / 4 u)만 바꾸고 칸 개수는 안 바꾼다(현빈 261220)
const TILES = ['1', '1*1', '1*1*1', '1*1*1*1', '2*1', '1*2', '3*1', '1*3', '2*1*1', '1*2*1', '1*1*2', '3*1*1*1', '1*1/1*1', '1*1*1/1*1*1', '1*1*1*1/1*1*1*1', '1*1*1/1*1*1/1*1*1'];
const PARTS = { '2|4': 'pat-b-4', '2|2*2': 'pat-b-22', '2|1*1*1*1': 'pat-b-1111', '2|3*1': 'pat-b-31', '2|1*3': 'pat-b-13', '2|2*1*1': 'pat-b-211', '2|1*2*1': 'pat-b-121', '2|1*1*2': 'pat-b-112', '2|1*1*1*1~': 'pat-l-seg', '2|2*2/2*2': 'pat-b-22x2', '2|1*1*1*1/1*1*1*1': 'pat-b-1111x2', '2|1*1*1*1/1*1*1*1~': 'pat-b-3x2 · dev1 제안', '2|1*1*1*1/1*1*1*1/1*1*1*1~': 'pat-b-3x3 · dev1 제안', '2*2*2/2*2*2/2*2*2': 'pat-t-222x3', '3*1*1*1': 'pat-a-3111(라벨 없음)', '2|2*2~': '짧은 라벨 부품 없음', '3*3/3*3': 'pat-t-33x2', '2*2*2/2*2*2': 'pat-t-222x2' };
const numCell = (ch, val) => { const h = A.layoutSlotNumberHTML({ id: uid(), label: 'Size', value: val == null || val === '' ? 24 : +val, max: 200 }), m = h.match(/<div class="prop-icon-input"[\s\S]*<\/div>(?=\s*<\/div>\s*$)/), c = m ? m[0] : strip(h); if (ch === null) return c.replace(/<span class="prop-xy-label[^>]*>[\s\S]*?<\/span>/, '');   // 앞 아이콘 없음 = 앱 슬라이더 줄 숫자 칸 꼴
  return ch ? c.replace(/(<span class="prop-xy-label[^>]*>)[\s\S]*?(<\/span>)/, `$1${ch}$2`) : c; };
// 앱 마크업 그대로 떼어 씀(지디 261222 ②③ · 닮은 꼴 새로 그리기 0) — Fill 색 줄의 눈·− · Typography 크기 칸
/* 값 «ico:키|값|단위»(시안 dev27) — 단위 = 앱 .ui-app-unit · 값이 글(Hug·Mixed)이면 자리글 · «_» = 빈 칸 · 옛 «ico:키|값» 그대로 */
const numIco = (v) => { const m = /^ico:([\w-]+)\|?([^|]*)(?:\|(.*))?$/.exec(String(v ?? '')); if (!m) return null; const num = m[2] === '' || Number.isFinite(+m[2]); let h = numCell(iconSvg(A, 'icon-num-prefix', m[1]) || null, num ? m[2] : 0);
  if (!num) h = h.replace(/(<input[^>]*?\bvalue=")[^"]*"/, `$1"${m[2] === '_' ? '' : ` placeholder="${esc(m[2].replace(/^ph:/, ''))}"`}`);   /* ph: = 숫자 자리글(47 «260»·«358») */
  return m[3] ? h.replace(/<\/div>\s*$/, `<span class="ui-app-unit">${esc(m[3])}</span></div>`) : h; };
const FILL_BTN = (k) => { const p = uid(), h = A.fillSectionHTML({ prefix: p, std: true, colorHtml: A.colorFieldHTML({ idPrefix: p + 'c', hex: '#000000', alpha: 100 }) }); return (h.match(new RegExp(`<button[^>]*id="${p}-${k === 'eye' ? 'eye' : 'remove'}"[^>]*>[\\s\\S]*?</button>`)) || [''])[0]; };
const FILL_ROW = (v) => { const p = uid(), [h, a] = String(v || '').split(/\s+/), x = A.fillSectionHTML({ prefix: p, colorHtml: A.colorFieldHTML({ idPrefix: p + 'c', hex: h ? '#' + h.replace(/^#/, '') : '#3B82F6', alpha: a ? +a : 80 }) }); return x; };   // .ui-fill 겉 째(앱 css «.ui-fill .ui-f-row > 색 칸 flex» 가 겉을 봄) · std 아님 = − 보임(실물 Card 줄 꼴)
/* 새 원자 ①②③(현빈 261222 ⑤ GO) — 앱 자리 마크업 그대로 · catalog.js 부품 표도 이것을 부름(한 원천) */
/* 단추 글 = 낱말 변수(EN «Choose image» · 한 = 앱 글 «이미지 선택» · 현빈 261222 «왜 한글») */
export const FILE_BTN = (v) => { const [t, del] = String(v || '@lbl-choose-image').split('|'); return `<button type="button" class="prop-action-btn secondary" style="flex:1 1 0;min-width:0;margin-top:0">${esc(labText(t))}</button>${del ? `<button type="button" class="prop-action-btn danger">${esc(labText(del))}</button>` : ''}<input type="file" accept="image/*" style="display:none">`; };   // prop-section 698 · prop-grid 3118(바꾸기)
export const GRAD_BAR = (v) => { const stops = String(v || '#3b82f6@0 #ec4899@1').trim().split(/\s+/).map((x) => { const [c, o] = x.split('@'), [h, a] = c.split('/'); return { color: h, alpha: a == null ? 1 : +a, offset: +o }; });
  const rgba = (h, a) => { const x = h.replace('#', ''); return `rgba(${parseInt(x.slice(0, 2), 16)},${parseInt(x.slice(2, 4), 16)},${parseInt(x.slice(4, 6), 16)},${Math.max(0, Math.min(1, a))})`; };
  const bg = 'linear-gradient(to right, ' + stops.map((s) => `${rgba(s.color, s.alpha)} ${Math.round(s.offset * 100)}%`).join(', ') + '), repeating-conic-gradient(var(--ui-check-swatch-a) 0% 25%, var(--ui-check-swatch-b) 0% 50%) 0/10px 10px';   // prop-gradient.js paintBar 191~201 꼴 · 체커 색 = 토큰(editor-base.css --ui-check-swatch-a/b = #666/#888 · census C2 · DEV-B0BC-UNIT-CENSUS-RED-01)
  return `<div class="grad-stops-bar" style="background: ${bg}">${stops.map((s, i) => `<div class="grad-stop-thumb" data-idx="${i}" style="left: ${s.offset * 100}%; --stop-color: ${s.color};"></div>`).join('')}</div>`; };
export const ICON_PICK = (v, app) => (v === 'end' ? `<button type="button" class="prop-chain-btn" data-part="end-slot" aria-label="Choose icon" title="Choose icon" style="margin-left:auto">${(app || A).SWAP_ICON_SVG}</button>` : '<button type="button" class="prop-action-btn secondary" style="width:100%;" title="Choose icon">Choose icon</button>');   // prop-text-template 95 · prop-sticker-count 154
export const PRESET_CHIPS = (v) => `<div class="prop-type-group">${String(v || 'Standard|Square|Tall|Wide').split('|').map((t) => `<button type="button" class="prop-preset-btn prop-type-btn">${esc(t)}</button>`).join('')}</div>`;   // prop-asset 222~226
export const STYLE_BTNS = (app, all = false, bis = false) => ((app || A).buildTypographySectionHtml({ p: uid(), weight: '400', size: 16, isBold: true, ...(all && { showUnderline: true, showDots: true, showGlow: true }), ...(bis && { showHighlight: false }) }).match(/<div class="prop-style-group"[\s\S]*?<\/div>/) || [''])[0];   // 앱 함수 출력 그대로(B 켬 = 상태 보기)
export const COUNT_PM = (v) => `<button type="button" class="prop-count-btn" aria-label="개수 줄이기">−</button><span class="prop-count-val">${esc(v || '3')}</span><button type="button" class="prop-count-btn" aria-label="개수 늘리기">+</button>`;   // prop-frame-buzz 130~132 · prop-radial 189~191
export const EXPORT_BTN = (v) => `<button type="button" class="prop-export-btn">${esc(labText(v || '@lbl-export-section'))}</button>`;   /* 단추 글 = 낱말 변수(261222) */   // prop-section 794 · prop-page 412
/* 아이콘 시안(현빈 261222 GO ②③ · 카탈로그에 먼저 · 앱 동기화 = 현빈 요청 뒤 지디/탑) — 앱 아이콘과 같은 12×12 · 선 1.2 */
export const PROP_ICONS = {
  alignParent: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="9" height="9"/></svg>',   // 끔 = 부모(이 블럭) □
  alignChild: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="9" height="9"/><rect x="4" y="4" width="4" height="4" fill="currentColor" stroke="none"/></svg>',   // 켬 = 자식 ▣(SIDES_ICON 의 옅은 안 네모와 다름)
  alignText: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M1.2 1.8h9.6M1.2 4.4h6.4M1.2 7h3.6M1.2 9.6h2.6"/><g transform="translate(5.6 5.6) scale(.56)" stroke-width="2.1" stroke-linejoin="round"><path d="M5 7 7 5M4.2 5.6 3 6.8a1.7 1.7 0 0 0 2.4 2.4L6.6 8M7.8 6.4 9 5.2A1.7 1.7 0 0 0 6.6 2.8L5.4 4"/></g></svg>' };   // 글 정렬 줄(왼쪽) + 작은 사슬(앱 ALIGN_TEXT_CHAIN_ICON 꼴 · 오른 아래)
export const ALIGN_TEXT_DEV = PROP_ICONS.alignText.replace('M1.2 1.8h9.6M1.2 4.4h6.4M1.2 7h3.6M1.2 9.6h2.6', 'M1.2 1.8h6M4.2 1.8v7.8');   /* dev1 시안 = 글 줄 넷 대신 «T» + 같은 작은 사슬(현빈 261223 «dev 로 다른 시안») */
export const ALIGN_TARGET2 = (v, app, prop = false) => { const X = app || A, ch = v === 'child', icon = prop ? (ch ? PROP_ICONS.alignChild : PROP_ICONS.alignParent) : X.SIDES_ICON;   // 현빈 261222 결정 = 토글 하나(앱 rc-5 #302 그대로 · 끄면 나) · _helpers _alignTargetEndHTML 452~456 · prop = 아이콘 시안
  return `<div class="prop-align-group" data-part="end-slot" data-align-target role="group" aria-label="Align" style="flex:0 0 auto;flex-wrap:nowrap"><button type="button" class="prop-chain-btn${ch ? ' active' : ''}" data-align-target-v="child" aria-pressed="${ch}" aria-label="Align child blocks inside" title="Align child blocks inside">${icon}</button></div>`; };
export const COUNT_BADGE = (v) => `<span class="tb-badge tb-badge--pill" title="Linked reference images">${esc(v || '0')}</span>`;   // prop-page 392
export const TAG_RECOS = (v) => `<div class="tpl-tag-recos">${String(v || 'specs*|faq|disclamer').split('|').map((t) => { const on = t.endsWith('*'), x = on ? t.slice(0, -1) : t; return `<button type="button" class="tpl-reco-chip${on ? ' on' : ''}" data-tag="${esc(x)}">${esc(x)}</button>`; }).join('')}</div>`;   // prop-section 1391~1392 · 태그 = template-roles.js foot · 앱 «추천 태그» 글(tpl-reco-label)은 뗌 = 로우 라벨 몫(현빈 261222 ④)
const BTN_KINDS = ['prop-btn', 'prop-btn-full', 'prop-btn-sm', 'prop-btn-danger'];   // 합친 꼴 ㉰ 버튼 넷(annotation·chat·graph·banner02 …)
/* #12 svg 버튼 묶음 넷(PARTS-SVG-BTN-GROUP-01 · 8910 표준 절 빈 것 STD-8910-GAP ⑥) — 앱 함수 출력·자리 마크업 그대로 */
export const ROT_BTNS = (app, one) => { const p = uid(), g = ((app || A).rotRowHTML({ p, numberId: uid(), value: 0 }).match(/<div class="prop-align-group prop-rot-btns">[\s\S]*?<\/div>/) || [''])[0];
  if (!one) return g; const id = { r90: 'rot-90', fh: 'flip-h', fv: 'flip-v' }[one]; const b = id && (g.match(new RegExp(`<button[^>]*id="${p}-${id}"[\\s\\S]*?</button>`)) || [''])[0]; return b ? `<div class="prop-align-group prop-rot-btns">${b}</div>` : g; };   // _helpers rotRowHTML 774 · 90° · 좌우 · 상하
export const JOIN_BTNS = (v, app) => ((app || A).strokeSectionHTML({ prefix: uid(), color: '#000000', alpha: 100, width: 1, pop: {} }).match(new RegExp(`<div class="prop-type-group ui-stroke-pop-btns" data-field="stroke-${v === 'cap' ? 'cap' : 'join'}"[\\s\\S]*?</div>`)) || [''])[0];   // _stroke-section 91·99~100 · Join = Miter·Bevel·Round · Cap = None·Square·Round
const LP_SEP = [['top', 'Above', '<rect x="2" y="2" width="12" height="3.5" fill="currentColor"/><rect x="2" y="6.5" width="12" height="7.5"/>'], ['bottom', 'Below', '<rect x="2" y="2" width="12" height="7.5"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor"/>'], ['both', 'Above and below', '<rect x="2" y="2" width="12" height="2.5" fill="currentColor"/><rect x="2" y="5.5" width="12" height="5"/><rect x="2" y="11.5" width="12" height="2.5" fill="currentColor"/>']], LP_OV = [['overlay-top', 'Overlay top', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="2" width="12" height="3.5" fill="currentColor" opacity="0.7"/>'], ['overlay-bottom', 'Overlay bottom', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="10.5" width="12" height="3.5" fill="currentColor" opacity="0.7"/>'], ['overlay-center', 'Overlay center', '<rect x="2" y="2" width="12" height="12"/><rect x="2" y="6.5" width="12" height="3" fill="currentColor" opacity="0.7"/>']];   // prop-simple-card 466~486 svg 그대로
export const LABEL_POS = (v) => { const L = v === 'overlay' ? LP_OV : LP_SEP, on = +/^at:(\d)$/.exec(v)?.[1] || 0; return `<div class="prop-align-group" data-mode="${v === 'overlay' ? 'overlay' : 'separate'}">${L.map(([k, t, svg], i) => `<button type="button" class="prop-align-btn${i === on ? ' active' : ''}" data-pos="${k}" title="${t}"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3">${svg}</svg></button>`).join('')}</div>`; };
/* 효과 줄 머리(pat-effect · 현빈 261222 GO) — 앱 effectRowHTML(_effects-section 22~31) 출력에서 그대로 떼어 씀 */
const FX_OPEN = () => ((A.effectRowHTML({ id: uid(), label: '', body: '' }).match(/<button[^>]*data-part="fx-open"[^>]*>[\s\S]*?<\/button>/) || [''])[0]);   // 설정 단추(접기 겸 · aria «Effect settings»)
export const LABEL_TEXT = (v) => `<span class="ui-fx-row-label" style="flex:1;min-width:0;">${esc(v || 'Label')}</span>`;   // 원자 기본 글 = 중립 «Label»(뜻 이름은 쓰는 분자·절 문서 값 · 현빈 261222)   // 이름 글 = 앱 효과 줄 이름 칸 그대로(눌림 0 · 글만)
const TSIZE = (v) => (A.buildTypographySectionHtml({ p: uid(), weight: '400', size: v == null || v === '' ? 16 : +v }).match(/<input[^>]*-size-number"[^>]*>/) || [''])[0].replace('style="', +v > 99 ? 'style="padding-left:6px;padding-right:16px;' : 'style="');   /* 세 자리(01 «104») 잘림 */
const rotCell = () => { const p = uid(), h = A.rotRowHTML({ p, numberId: p + '-n', value: 0 }), m = h.match(/<div class="prop-icon-input">[\s\S]*?<\/div>/); return m ? m[0] : strip(h); };
const strip = (h) => String(h).replace(/\s*\n\s*/g, ' ').replace(/<span class="prop-label">[^<]*<\/span>\s*/, '').trim();
const segT = (t) => t.replace(/^~[hv]:/, ''), segIco = (t) => (/^~[hv]:/.test(t) ? `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5"><line ${t[1] === 'h' ? 'x1="1" y1="7" x2="13" y2="7"' : 'x1="7" y1="1" x2="7" y2="13"'}/></svg> ` : '');
let SEQ = 0; const uid = () => 'asm-p' + (++SEQ);   // 칸마다 새 id(겹침 0)
// 칸 부품 = 카탈로그가 부르는 앱 함수를 그 자리에서 부름(사본·구운 글 0) · 버튼 넷 = catalog.js CTL 과 같은 마크업(앱 함수 없음) · 줄짜리 함수는 줄 라벨만 뗌
const SLOT_PARTS = [
  ['btn', '버튼', 'catalog CTL.button', (v) => (BTN_KINDS.includes(v) ? `<button type="button" class="${v}">Button</button>` : `<button type="button" class="prop-action-btn secondary" style="flex:1">${esc(labText(String(v || 'Button').replace(/^primary:/, '')))}</button>`)],   /* 기본 버튼 = 회색(현빈 261223 «파란색 쓰지 말고 · 파랑 = 특수 버튼») */
  ['sbtn', '특수 버튼', 'ctrl-special-btn · prop-export-btn(템플릿 저장 · 애니 GIF · 내보내기)', (v) => `<button type="button" class="prop-export-btn">${esc(labText(String(v || 'Button')))}</button>`],   /* 파랑 = 특수 기능 버튼(261223) */   // 값 = 글 · «primary:글»(Template 저장 단추 · _panel-frame 245) · 합친 꼴 넷   // 합친 꼴(현빈 261222 ㉰) 값 = prop-btn · prop-btn-full · prop-btn-sm · prop-btn-danger
  ['seg', '세그 단추', 'catalog CTL.btns', (v) => { const s = String(v || ''); if (s.startsWith('aux:')) return `<button type="button" class="prop-align-btn prop-align-btn--aux">${esc(s.slice(4) || 'Transparent')}</button>`;   // 합친 꼴 ㉰: 보조 정렬(prop-simple-card 405)
    const tn = /^type(\d)?:/.exec(s);   /* type3: = 한 줄 셋씩 줄바꿈(07·12·32) */
    if (tn) return `<div class="prop-type-group" role="group"${tn[1] ? ` style="display:grid;grid-template-columns:repeat(${tn[1]}, minmax(0, 1fr))"` : ''}>${(s.slice(tn[0].length) || 'Butt|Round|Square').split('|').map((t, i, a) => `<button type="button" class="prop-type-btn${(s.includes('*') ? t[0] === '*' : !i) ? ' active' : ''}">${esc(t.replace(/^\*/, ''))}</button>`).join('')}</div>`;   // 합친 꼴 ㉰: 붙은 세그(_stroke-section 91)
    const off = s.startsWith('off:'), t0 = off ? s.slice(4) : s;   // off: = 안 눌린 묶음(분자 칸 낱개 단추 · 261222)
    return `<div class="prop-align-group">${(t0 ? t0.split('|') : ['A', 'B']).map((t, i) => [t.replace(/^\*/, ''), t0.includes('*') ? t[0] === '*' : !i && !off]).map(([t, on]) => `<button type="button" class="prop-align-btn${on ? ' active' : ''}" title="${esc(segT(t))}">${segIco(t)}${esc(segT(t))}</button>`).join('')}</div>`; }],   // 값 = «글|글» · 첫 단추 눌림 · «~h:글»·«~v:글» = 앞 선 그림(prop-divider.js:61·65)
  ['select', '드롭다운', 'catalog CTL.select', (v) => v ? `<select class="prop-select" aria-label="${esc(v)}"><option selected>${esc(v)}</option></select>` : '<select class="prop-select" aria-label="Option"><option>Option</option><option>Option 2</option><option>Option 3</option></select>'],   // 샘플 셋 = 원자 탭에서 열어 볼 수 있게(현빈 261222 ④) · 닫힌 꼴은 그대로 «Option»
  ['text', '글 칸', 'catalog CTL.text', (v) => (String(v || '').startsWith('tpl:') ? `<input type="text" class="tpl-name-input" placeholder="${esc(v.slice(4))}">` : String(v || '').startsWith('ph:') ? `<input type="text" class="prop-input" value="" placeholder="${esc(v.slice(3))}" aria-label="Text">` : String(v || '').startsWith('txt:') ? `<input type="text" class="prop-input" value="${esc(v.slice(4))}" aria-label="Text">` : v === 'prop-text' ? '<input type="text" class="prop-text" placeholder="수치입력" style="flex:1;min-width:0">' : '<input type="text" class="prop-input" value="Text" aria-label="Text">')],   // 합친 꼴 ㉰: prop-text(prop-annotation 416)
  ['num', '숫자 칸', 'ctrl-number · layoutSlotNumberHTML', () => numCell('')],
  ['color', '색 칸', 'ctrl-color · colorFieldHTML', (v) => { if (v === 'none' || String(v || '').startsWith('none:')) return `<div class="prop-color-field" data-part="color"><div class="prop-color-swatch swatch-none"></div><input type="text" class="prop-color-hex" value="" placeholder="${esc(v.slice(5) || 'None')}" aria-label="Color"></div>`;   /* none:글 = 자리글만 다름(31 Top fill «Inherit» · prop-simple-card.js:583) */ if (String(v || '').startsWith('swatch:')) return `<div class="prop-color-swatch" style="width:16px;height:16px;border-radius:3px;flex-shrink:0;background:${esc(v.slice(7))}"><input type="color" value="${esc(v.slice(7))}" aria-label="Color"></div>`;   /* 견본만 = 앱 카드 칸 칠·테두리 색(prop-simple-card.js:304·:340) */   /* 칠 없음 = 앱 dimAllWhy·색 없음 꼴 */ if (v === 'linear') return A.colorFieldHTML({ idPrefix: uid(), hex: '#000000', alpha: 100, gradientCss: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)' }).replace(/(class="prop-color-hex"[^>]*?value=")[^"]*/, '$1Linear').replace('class="prop-color-hex"', 'class="prop-color-hex" data-fill-kind="linear" style="text-transform:none"');   /* 67 그라데이션 첫 줄(앱 끔 값 «Linear») */
    if (v === 'image') return A.colorFieldHTML({ idPrefix: uid(), hex: '#A0A0A0', alpha: 100, gradientCss: 'linear-gradient(135deg, #6b9eff, #ffe066)' }).replace(/(class="prop-color-hex"[^>]*?value=")[^"]*/, '$1Image').replace('class="prop-color-hex"', 'class="prop-color-hex" data-fill-kind="image" style="text-transform:none"');   /* 그림 칠(prop-asset.js imgFillRow 꼴 · 칸 글 «Image») */
    if (String(v || '').startsWith('blank:')) { const [h, a] = v.slice(6).split(/\s+/), no = h === 'none'; const x = A.colorFieldHTML({ idPrefix: uid(), hex: no ? '#FFFFFF' : '#' + h, alpha: a ? +a : 100 }).replace(/(class="prop-color-hex"[^>]*?value=")[^"]*"/, `$1"${no ? '' : ' placeholder="None"'}`); return no ? x.replace(/class="prop-color-swatch"( style="[^"]*")?/, 'class="prop-color-swatch swatch-none"') : x; }   /* 글은 비어도 견본·불투명도가 서는 칸(표 칸 prop-table-cell.js:71-73 · blank:none = 투명 견본 43 #cmp-imgbg-color) */
    if (String(v || '').startsWith('legacy:')) { const h = v.slice(7) || '#3b82f6'; return `<div class="prop-color-field"><div class="prop-color-swatch" style="background:${esc(h)}"><input type="color" value="${esc(h)}"></div><input type="text" class="prop-color-hex" value="${esc(h.replace('#', '').toUpperCase())}" maxlength="7" aria-label="Color"></div>`; }   // 합친 꼴 ㉰: effects 옛 색 줄(effects-glow 178~183 · 네이티브 색 + HEX)
    const [h, a] = String(v || '').split(/\s+/); return A.colorFieldHTML({ idPrefix: uid(), hex: h ? '#' + h.replace(/^#/, '') : '#3B82F6', alpha: a ? +a : 80 }); }],
  ['slider', '슬라이더', 'ctrl-slider · sliderRowHTML 안 range', (v) => (A.sliderRowHTML('label', uid(), uid(), { min: 0, max: 100, step: 1, value: /^\d+$/.test(v) ? +v : 40 }).match(/<input type="range"[^>]*>/) || [''])[0]],   // 현빈 261222 — 슬라이더만(숫자 = 숫자 칸 원자)
  ['check', '체크', 'ctrl-check · checkHTML', (v) => { const [l, on] = String(v || '').split('|');   // 기본 글 = 중립 «Check box»(Clip content 등 뜻 글은 절 문서 값 · 현빈 261222)
    return A.checkHTML({ id: uid(), label: l || 'Check box', checked: v ? on === 'on' : true }); }],   // 값 = «글» 또는 «글|on»(#15 절 · 261222)
  ['img', '이미지 피커', '앱 imgPickRowHTML · − 는 끝 칸(end-slot-img-del)', () => strip(A.imgPickRowHTML({ prefix: uid(), remove: false }))],   // 앱도 − 를 data-part=end-slot 으로 둠 → 칸엔 썸네일 + Choose 만
  // 숫자 칸 앞 아이콘(현빈 261221 Position ②③) — 회전 = 앱 rotRowHTML 의 숫자 칸 그대로 · X/Y/W/H = 같은 숫자 칸에 앱 글자 라벨(prop-xy-label) 꼴
  ['rot', '숫자 칸 · 회전 아이콘', 'ctrl-rot · rotRowHTML', () => rotCell()],
  ['numn', '숫자 칸 · 아이콘 없음', 'ctrl-number:plain · layoutSlotNumberHTML(앞 아이콘 뗌)', (v) => numIco(v) ?? (v === '_' || /^ph:/.test(v) ? numCell(null, '0').replace(/(<input[^>]*?\bvalue=")[^"]*"/, `$1"${v === '_' ? '' : ` placeholder="${esc(v.slice(3))}"`}`) : numCell(null, v))],   /* 값 «ico:pad-x|16» = 앞 아이콘(icon-num-prefix 세트 키) + 값(현빈 261222) */
  ['fillrow', 'Fill 색 줄(색 칸 · 눈 · −)', 'pat-a-fill · fillSectionHTML .prop-color-row', (v) => FILL_ROW(v)],   // 지디 261222 — 앱 줄 통째(flex 안 나눔 = 실물 폭) · 값 = «hex 알파»
  ['file', '파일 올리기', 'ctrl-file · 단추 + 숨은 input[type=file]', (v) => FILE_BTN(v)],   // 현빈 261222 ⑤ 새 원자 ① · 값 = «글» 또는 «글|지우기 글»
  ['gradbar', '그라데이션 막대', 'ctrl-grad-bar · prop-gradient paintBar', (v) => GRAD_BAR(v)],   // ② · 값 = «#색@위치 …»(알파 = #색/0.5)
  ['ipick', '아이콘 고르기', 'ctrl-icon-pick · Choose icon / 끝 칸 SWAP', (v) => ICON_PICK(v)],   // ③ · 값 «end» = 끝 칸 꼴
  ['preset', '프리셋 칩', 'ctrl-preset-chip · prop-type-group › prop-preset-btn', (v) => PRESET_CHIPS(v)],   // ④ · 값 = «글|글|…»(첫째 눌림 없음 = 앱 asset 꼴)
  ['bius', '글꼴 스타일 B/I/U', 'ctrl-style-btns · buildTypographySectionHtml .prop-style-group', (v0) => { const off = /:off$/.test(v0 || ''), v = off ? v0.slice(0, -4) : v0, h = v === 'bius' ? (A.buildTypographySectionHtml({ p: uid(), weight: '400', size: 16, isBold: true, showUnderline: true, showHighlight: false }).match(/<div class="prop-style-group"[\s\S]*?<\/div>/) || [''])[0] : STYLE_BTNS(null, v !== 'basic' && v !== 'bis', v === 'bis'); return off ? h.replace(/(prop-style-btn) active/g, '$1') : h; }],   /* «:off» = B 안 눌림(Regular 글) */   /* 기본 = 한 줄 통째(B I U S H · 점 · 글로우 · 현빈 261222 «원자보다 분자가 부실하면 안 됨») · 값 basic = 옛 B I S H 묶음 · 옛 값 all 도 같은 통째 */   // 값 all = 한 줄 통째(B I U S H · 점 · 글로우 · 현빈 261222 «같은 로우»)   // ⑤
  ['count', '카운트 ±', 'ctrl-count · prop-count-btn − 값 +', (v) => COUNT_PM(v)],   // ⑥ · 값 = 수
  ['export', '내보내기 버튼', 'ctrl-export-btn · prop-export-btn', (v) => EXPORT_BTN(v)],   // ⑦ · 값 = 글
  ['checkbadge', '체크 + 글 끝 배지', 'ctrl-check + ctrl-count-badge(한 칸 · 261223)', (v) => { const [l, on, n] = String(v || '').split('|'); return A.checkHTML({ id: uid(), label: labText(l || 'Check box'), checked: v ? on === 'on' : true }).replace(/(<\/span>)(\s*<\/label>)\s*$/, (m, a, b) => `${a}${COUNT_BADGE(n || '0').replace('class="', 'style="margin-left:var(--ui-space-1_5)" class="')}${b}`); }],   /* 값 «글|on|수» · 배지 = 체크 글 바로 뒤 */
  ['badge', '개수 배지', 'ctrl-count-badge · tb-badge tb-badge--pill', (v) => COUNT_BADGE(v)],   // ⑨ · 값 = 수
  ['recos', '추천 태그 칩', 'ctrl-tag-recos · tpl-tag-recos › tpl-reco-chip', (v) => TAG_RECOS(v)],   // ⑩ · 값 = «태그|태그*»(* = 넣은 것 · on)
  ['rotbtns', '회전·반전 단추', 'ctrl-rot-btns · rotRowHTML .prop-rot-btns', (v) => ROT_BTNS(null, v)],   // 값 r90 · fh · fv = 그 단추 하나만(분자 3+1+1+1 칸 · 261222)   // #12 svg 묶음 ① Position Rotation
  ['joinbtns', '꼭짓점·끝 모양 단추', 'ctrl-join-btns · strokeSectionHTML 팝오버 Join/Cap', (v) => JOIN_BTNS(v)],   // #12 ② Stroke · 값 «cap» = Cap 줄
  ['labelpos', '라벨 위치 단추', 'ctrl-label-pos · prop-simple-card Label position', (v) => LABEL_POS(v)],   // #12 ④ Component · 값 «overlay» = 덮기 셋
  ['ltext', '이름 글(텍스트 라벨)', 'ctrl-label-text · 효과 줄 이름 span.ui-fx-row-label', (v) => LABEL_TEXT(v)],   // 현빈 261222 GO — 값 = 글
  ['tsize', '크기 콤보', 'ctrl-size-combo · buildTypographySectionHtml 크기 칸', (v) => TSIZE(v)],   // 지디 261222 ③ 앱 Typography 크기 칸(숫자 + 펼침 ▾) 그대로
  ...['x', 'y', 'w', 'h'].map((c) => ['num' + c, `숫자 칸 · ${c.toUpperCase()}`, `ctrl-number:${c} · layoutSlotNumberHTML`, (v) => numIco(v) ?? (/^ph:/.test(v) ? numCell(c.toUpperCase(), '0').replace(/(<input[^>]*?\bvalue=")[^"]*"/, `$1" placeholder="${esc(v.slice(3))}"`) : /^n:-?\d+$/.test(v) ? numCell(c.toUpperCase(), v.slice(2)) : numCell(c.toUpperCase()))]),
  // 원자 재설계(현빈 261221 GO) — 조립 칸 종류 없던 원자 6 · 앱 함수 그대로 · 인자 = 카탈로그 부품 첫 상태 꼴 · 줄 라벨은 뗌
  ['salign', '정렬 세그', 'ctrl-seg-align · floatAlignRowHTML', () => A.floatAlignRowHTML({ active: 'c', chain: false }).replace(/^<span class="prop-field-label"[^>]*>[^<]*<\/span>/, '')],   // 줄 위 라벨 «Alignment» 뗌 · 사슬 = 끝 칸 원자(end-slot-chain)라 뺌
  ['lalign', '정렬 슬롯', 'ctrl-layout-align · layoutAlignHTML', (v) => { let i = -1; const on = String(v || '').split('+'), K = ['left', 'center', 'right', 'top', 'middle', 'bottom']; return strip(A.layoutAlignHTML({ six: { id: uid(), html: [['object-h', 'left', 'Align left'], ['object-h', 'center', 'Align center'], ['object-h', 'right', 'Align right'], ['object-v', 'top', 'Align top'], ['object-v', 'middle', 'Align middle'], ['object-v', 'bottom', 'Align bottom']].map(([f, k, l]) => A.alignBtn(f, k, { label: l, title: l })).join('') } })).replace(/class="prop-align-btn(?= |")/g, (m) => (on.includes(K[++i]) ? `${m} active` : m)); }],
  ['edge', '변 고르개', 'ctrl-edge · edgeSelectHTML(8칸 설계)', () => EDGE8()],
  ['chips', '범위 칩', 'ctrl-scope-chips · scopeChipsHTML', () => { const p = uid(); return A.scopeChipsHTML([{ scope: 'one', label: 'This card', id: p + '-one' }, { scope: 'all', label: 'All cards', id: p + '-all' }], 'one'); }],
  ['gif', 'GIF 단추', 'head-gif-btn · animGifBtnHTML', () => A.animGifBtnHTML().replace(/(<\/svg>\s*)([^<]+?)(\s*<\/button>)/, (m, a, t, b) => a + esc(labText('@lbl-create-gif')) + b)],   /* 단추 글 = 낱말 변수(한/영 · 261223 · 앱 글은 한글 고정) */
  ['chev', '셰브론', 'end-slot-chevron · disclosureChevronHtml', () => A.disclosureChevronHtml(false)],
  // 현빈 261221 ③ — 빠진 원자 중 꼭 필요한 셋(앱 마크업 그대로 · 함수 없음)
  ['font', '폰트 선택', 'ctrl-font · font-picker-trigger(_typo-section 마크업)', (v) => FONT_TRIGGER(v)],
  ['achip', '칩 단추 하나', 'prop-align-btn · 앱 단추 무리(prop-align-group) 낱개 꼴 · 값 = 이름', (v) => `<button type="button" class="prop-align-btn" title="${esc(v || '')}" aria-label="${esc(v || '')}">${esc(v || '')}</button>`],   /* 스티커 Shape 3x2(현빈 261228 ③ · pat-b-3x2) */
  ['chip3x2', '칩 덩이 3×2', 'prop-align-group · 앱 #stk-shape-group 꼴(칩 5 + ☆ · 3열 = 앱 css f8)', () => `<div class="prop-align-group" style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr))">${['Circle', 'Square', 'Burst', 'Text', 'Line'].map((t) => PART.achip[3](t)).join('')}${FAV_BTN}</div>`],
  /* 현빈 hy-19 (나) · 지디 261228 — 같은 패널 5칩 고르개 = Shape 와 같은 3×2 꼴(표준 일관) · ☆ 없음 = 여섯째 칸 빈 칸 · 63 Doodle = 글 칩 잘림(f8 셈 칸당 ≈37 · 탑-b u403mk) → 한 줄 그대로 */
  ['chip3x2-glyph', '칩 덩이 3×2(코인 기호)', 'prop-align-group · 앱 #stk-coin-glyphs(_coin-look.js:69 · :21 GLYPHS 5) · 여섯째 빈 칸', (v) => `<div class="prop-align-group" style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr))">${['$', '₩', 'P', '%', v === 'en' ? 'None' : '없음'].map((t) => PART.achip[3](t)).join('')}<span></span></div>`],
  ['favcell', '☆ 추가 칸', 'prop-chain-btn · 앱 켬 #stk-fav-add(탑-b 3f3d546e7)', () => FAV_BTN],
  ['ibtn', '아이콘 버튼', 'ctrl-icon-btn · prop-icon-btn', (v) => v === 'fx' ? FX_OPEN() : v === 'eye' || v === 'minus' ? FILL_BTN(v) : `<button type="button" class="prop-icon-btn" title="Remove" aria-label="Remove">${A.MINUS_ICON_SVG}</button>`],
  /* 효과 카드 원자(현빈 261222) — 한 줄 [아이콘 | 이름 | −] · 값 «아이콘|이름»(없으면 # · Label) · 펼친 꼴 = 분자 pat-fx-card(같은 FX_CARD + 몸) */
  ['fxcard', '효과 카드(한 줄)', 'ctrl-fx-card · prop-cell-card', (v) => { const [ico, label] = String(v || '').split('|'); return FX_CARD(null, { ico, label }); }],
  ['area', '여러 줄 글', 'ctrl-textarea · prop-textarea', (v) => (String(v || '').startsWith('ph:') ? `<textarea class="prop-textarea" rows="3" placeholder="${esc(v.slice(3))}" aria-label="Text"></textarea>` : '<textarea class="prop-textarea" rows="3" aria-label="Text">Text</textarea>')],
  ['cvar', '색 변수 칩', 'ctrl-color-var-chips · renderColorVarChips', () => CVAR()],
  /* R 넷 기본 등록(Component 절 문서 · PLAN-ctab-import ②-3 · 261225) — 카탈로그 보기(catalog.js addEnd)만 등록하던 것 → dstd-sync 앱 사본에도 · 그림 = 앱 함수 출력 */
  ['gpick', '그리드 피커', 'ctrl-grid-picker · 앱 gridPickerHeadHTML', (v) => { const m = /^(\d+)x(\d+)(\|open)?(?:\|label(\d+)x(\d+))?$/.exec(String(v || '')); if (m?.[4]) return `<div style="flex:1 1 0;min-width:0"><div class="grid-picker" style="grid-template-columns:repeat(${m[4]}, 1fr)">${Array.from({ length: m[4] * m[5] }, (_, i) => `<div class="grid-picker-cell${i % m[4] < m[1] && Math.floor(i / m[4]) < m[2] ? ' active' : ''}"></div>`).join('')}</div><div class="grid-picker-label">${m[1]} × ${m[2]}</div></div>`;   /* 열x행|label최대열x최대행 = 머리 숫자 없는 피커 + «4 × 1» 글(41 · prop-cert.js:61-63 · _helpers.js buildGridPicker) */ const h = A.gridPickerHeadHTML({ id: uid(), cols: m ? +m[1] : 3, rows: m ? +m[2] : 2, open: !!m?.[3] }); return m?.[3] ? h.replaceAll('접기', 'Collapse').replaceAll(' — 좌우로 끌면 바뀐다', ' · drag to change') : h; }],
  ['samples', '샘플 그림 단추 줄', 'rdl-samples · prop-radial.js _samplesHTML · editor-radial.css:185-205', (v) => { const b = (t, body, plain) => `<button type="button" class="rdl-sample-btn" title="${esc(t)}" aria-label="${esc(t)}" style="position:relative;aspect-ratio:1/1;padding:0;border:1px solid var(--ui-border-mid);border-radius:${plain ? 'var(--ui-radius-md)' : '50%'};background:${plain ? '#ffffff' : 'var(--ui-bg-input)'};color:var(--ui-text-dim);font-size:var(--ui-fs-base);overflow:hidden">${body}</button>`;
    return `<div class="rdl-samples" style="display:grid;grid-template-columns:repeat(5, 1fr);gap:6px;width:100%">${v === 'center' ? '' : b('Clear image', '✕')}${RDL_SAMPLES.map(([t, g]) => b(t, g)).join('')}${v === 'center' ? RDL_CENTER_ONLY.map(([t, g]) => b(t, g, true)).join('') : ''}</div>`; }],
  ['chips', '아이콘 칩 줄(앱 덤프 그대로)', 'prop-align-group · chip-icons.js', (v) => { const [k, on] = String(v || 'stk-shape').split('|'), L = CHIP_ICONS[k] || []; const fav = k.startsWith('stk-shape'), wrap = fav || L.length > 6;   /* 일곱 넘으면 셋씩 줄바꿈(주석 끝 모양 여덟) */ if (k === 'hlb-doodle') return `<div class="prop-type-group prop-preset-group" style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr))">${L.map(([t, svg]) => `<button type="button" class="prop-preset-btn" title="${esc(t)}">${svg}<span>${esc(t)}</span></button>`).join('')}</div>`;   /* 앱 #stk-hlb-doodle-group = 그림 + 이름 */ return `<div class="prop-align-group"${wrap ? ' style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr))"' : ''}>${L.map(([t, svg], i) => `<button type="button" class="prop-align-btn${i === (+on || 0) ? ' active' : ''}" title="${esc(t)}">${svg}</button>`).join('')}${fav ? FAV_BTN : ''}</div>`; }],
  ['cellrow', '슬라이드 칸 줄(W · H · ▲ ▼ −)', 'prop-slide.js:33-38', (v) => { const [w = '478', h = '360', at = ''] = String(v || '').split('|'), b = (cls, t, svg, off) => `<button type="button" class="${cls}" title="${t}" aria-label="${t}"${off ? ' disabled' : ''}>${svg}</button>`;
    return `<div class="prop-row sld-cell-row" style="flex-wrap:wrap"><input type="number" class="prop-number" value="${esc(w)}" aria-label="Width" title="This cell width (px)"><input type="number" class="prop-number" value="${esc(h)}" aria-label="Height" title="This cell height (px)"><span style="display:flex;gap:4px;margin-left:auto">${b('prop-btn', at === 'first' ? 'Already first' : 'Move up', A.TRI_UP_ICON_SVG, at === 'first')}${b('prop-btn', at === 'last' ? 'Already last' : 'Move down', A.TRI_DOWN_ICON_SVG, at === 'last')}${b('prop-icon-btn', 'Delete', '−')}</span></div>`; }],
  ['starrow', '별점 줄(체크 · 숫자 · ★)', 'prop-shape.js:240-244', () => `<div class="prop-row" style="gap:6px;white-space:nowrap">${A.checkHTML({ id: uid(), label: 'Rating', checked: false })}<input type="number" class="prop-number" min="0" max="5" value="5" readonly aria-disabled="true" title="Turn on Rating to edit" style="width:48px"><span style="color:#ff8a00;letter-spacing:1px;opacity:0.3">★★★★★</span></div>`],
  ['edge11', '변 고르개 11', 'ctrl-edge · 앱 edgeSelectHTML(표 · 위 5 + 아래 6)', () => A.edgeSelectHTML({ prefix: uid(), label: '', edges: ['top', 'right', 'bottom', 'left', 'inner-h', 'inner-v'], on: ['top', 'bottom', 'inner-h', 'inner-v'], extraPresets: ['outer-y'] })],
  ['disc', '접는 절 머리', 'head-disclosure · 앱 disclosureSectionHtml', (v) => A.disclosureSectionHtml(uid(), esc(labText(v || SEC_TITLE)), false)] ];   // 현빈 261222 A ② · 프론트엔드 #13
/* 색 변수 칩 — 앱은 window.DesignSystem 의 변수로 그림 · 카탈로그엔 그게 없어 그릴 때만 앱 기본 3색을 잠깐 빌려 줌(design-system.js DEFAULT_COLOR_VARS 와 같은 값) */
const CV_SAMPLE = { primary: '#6b9eff', secondary: '#333333', accent: '#ff6b6b' };
/* 현빈 261222 ② 결정 «칩만» — 카탈로그 기본 = VAR 글·왼쪽 바 뺀 꼴(앱은 아직 · 프론트엔드 APP-FILL-VAR-CHIPS-ONLY-01 · 지디 몫) · raw = 지금 앱 꼴 그대로 */
export const CVAR = (app, raw = false) => { A = A || app; const box = document.createElement('div'), had = 'DesignSystem' in window, keep = window.DesignSystem; box.className = 'cv-chips';
  window.DesignSystem = { getColorVars: () => ({ ...CV_SAMPLE }) };
  try { A.renderColorVarChips(box); } finally { if (had) window.DesignSystem = keep; else delete window.DesignSystem; }
  const h = box.outerHTML; return raw ? h : h.replace(/<span class="cv-chips-label"[^>]*>VAR<\/span>/, '').replace('class="cv-chips"', 'class="cv-chips cat-cv-only"'); };
/* 변 선택 8칸(현빈 261222 «8칸으로 · 앱 기능은 나중») — 1줄 All · None · 안쪽 가로 · 안쪽 세로 / 2줄 Top · Right · Bottom · Left
 * 버튼 = 앱 edgeSelectHTML 이 그린 그대로 떼어 씀(안쪽 둘은 앱 표 블럭의 그 버튼) · 앱 6형 블럭엔 아직 없는 안쪽 둘 = .cat-future(점선 · 미래 자리) */
function EDGE8() {
  const h = A.edgeSelectHTML({ prefix: uid(), label: '', edges: ['top', 'right', 'bottom', 'left', 'inner-h', 'inner-v'], on: ['top', 'bottom'] });
  const b = (attr, key) => (h.match(new RegExp(`<button[^>]*${attr}="${key}"[\\s\\S]*?</button>`)) || [''])[0];
  const fut = (x) => x.replace('class="prop-type-btn ui-edge-btn', 'class="prop-type-btn ui-edge-btn cat-future').replace('title="', 'title="앱에 아직 없음(이 블럭들) · 미래 자리 — ');
  return `<div class="ui-stroke-slot" data-slot-kind="edge-select"><div class="ui-edge-grid ui-edge8"><div class="ui-edge-row">${b('data-edge-preset', 'all')}${b('data-edge-preset', 'none')}${fut(b('data-stroke-edge', 'inner-h'))}${fut(b('data-stroke-edge', 'inner-v'))}</div><div class="ui-edge-row">${['top', 'right', 'bottom', 'left'].map((k) => b('data-stroke-edge', k)).join('')}</div></div></div>`;
}
function FONT_TRIGGER(v) { return '<div class="font-picker"><button class="font-picker-trigger" type="button" aria-label="Font"><span class="font-picker-current">Pretendard</span><svg width="10" height="6" viewBox="0 0 10 6" fill="none" style="flex-shrink:0"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg></button></div>'.replace('Pretendard', v ? esc(v) : 'Pretendard'); }   // 앱 _typo-section.js 210~214 줄 트리거 꼴 그대로(드롭다운 몸 뺌)
// 절 엔드 버튼 = 카탈로그 끝 슬롯 부품(kind: 'end')
const END_PARTS = [['', '없음', ''], ['end-slot-align-target', '자식/부모 정렬 (Position 머리)', ''], ['end-slot-pin', '높이 고정 📌 (Layout 크기 줄)', ''], ['end-slot-slide', '슬라이드 모드 (Layout 머리)', ''], ['end-slot-fill-add', '칠 더하기 ＋ (Fill 머리 · 칠 없음)', ''], ['end-slot-stroke-add', '테두리 더하기 ＋ (Stroke 머리 · 끔)', ''], ['end-slot-fx-add', '효과 더하기 ＋ (Effects 머리)', ''], ['end-slot-lorem', '더미 글 (Typography 머리)', ''], ['end-slot-style-code', '스타일 번호 # (Typography 머리)', ''], ['end-slot-fold', '접기 (aria-expanded)', ''], ['end-slot-ial', 'Ignore Auto Layout (aria-pressed)', ''], ['end-slot-checker', 'Darken checker (aria-pressed)', ''], ['end-slot-overlay', 'Dark overlay (Fill 머리 · 에셋)', ''], ['end-slot-chain', '사슬 · 비율 묶기 (aria-pressed)', ''], ['end-slot-app-eye', '블럭 보이기 (Appearance 머리)', ''], ['end-slot-fav', '즐겨찾기에 추가 ☆ (스티커 Type 머리)', '']];
// 뺀 것(토글 아님): end-slot-fill-head(＋ 더하기 = 동작) · end-slot-stroke-head(＋/− = 동작) · end-slot-reset(↺ = 동작 · 앱 빈틈) · end-slot-pos-head(«이전» 부품)
// 끝 칸 단추 = 앱 함수 그대로(foldToggleHTML · overlayToggleBtnHTML · checkerToneEndSlotHTML · layoutSizeRowHTML 사슬)
const END_HTML = {
  'end-slot-fold': (R) => A.foldToggleHTML({ forId: uid(), title: R?.title || 'Fill', open: !!R?.title }),   // 절 머리 = 제 절 이름 · 펼친 꼴(8910 «Collapse» · #15 261222) · 원자 탭(R 없음) = 옛 그대로
  'end-slot-ial': () => strip(A.overlayToggleBtnHTML({ id: uid() })),
  'end-slot-checker': () => A.checkerToneEndSlotHTML({ id: uid(), dark: false, title: 'Darken checker' }),
  'end-slot-img-del': () => (A.imgPickRowHTML({ prefix: uid() }).match(/<button[^>]*data-img-act="del"[\s\S]*?<\/button>/) || [''])[0],   // 이미지 지우기 − (앱 _end · 동작 단추라 끝 칸 메뉴엔 안 넣음)
  'end-slot-chain': () => { const p = uid(), h = A.layoutSizeRowHTML({ prefix: p, w: 100, h: 100, chain: { on: false } }); return (h.match(new RegExp(`<button[^>]*${p}-ratio[^>]*>[\\s\\S]*?</button>`)) || [''])[0].replace(/\b(title|aria-label)="[^"]*"/g, '$1="Lock aspect ratio — W and H change together"'); } };   /* 앱 켬 글(_layout-section.js:33 _LAY_EN) — 부품 함수는 깃발 끔이라 한글이 나옴 */
export const SLIDE_BTN = '<button type="button" class="prop-chain-btn ui-lay-slide" data-part="end-slot" aria-pressed="false" title="Slide mode — use sliders for size, padding and gap (click again for number fields)" aria-label="Slide mode"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M1.5 6h9"/><circle cx="7.5" cy="6" r="1.8" fill="currentColor"/></svg></button>';   // catalog.js 에서 옮김(261222 #15 · 8910 embed 도 같은 그림)
/* #15 절 문서가 쓰는 끝 칸 셋 — catalog.js 가 안 실린 8910 embed 에서도 그려지게 asm 기본 표에(메뉴 END_PARTS 엔 안 넣음 · catalog addEnd 는 있으면 안 덮음) */
export const OVERLAY_BTN = (on = false) => `<button type="button" class="prop-chain-btn${on ? ' active' : ''}" data-part="end-slot" aria-pressed="${on}" aria-label="Dark overlay" title="Overlay"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="9" height="9" rx="1"/><path d="M1.5 6.5h9v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z" fill="currentColor"/></svg></button>`;   // 앱 prop-asset.js 102 마크업 그대로(id 만 뗌) · 현빈 261222 PARTS-ENDSLOT-OVERLAY-01
const FAV_BTN = '<button type="button" class="prop-chain-btn" data-part="end-slot" title="Add to favorites" aria-label="Add to favorites">☆</button>';
export const DICE_BTN = (app) => `<button type="button" class="prop-icon-btn" data-part="end-slot" title="Reroll" aria-label="Reroll">${(app || A).DICE_ICON_SVG}</button>`;   // 8910 ICN.dice 자리 꼴(무늬 번호 줄 끝 칸 prop-icon-btn) · 그림 = 앱 _helpers DICE_ICON_SVG · PARTS-ENDSLOT-DICE-01
const endOfA = (html, key) => (String(html).match(new RegExp(`<button[^>]*(?:id="${key}"|aria-label="${key}")[^>]*>[\\s\\S]*?</button>`)) || [''])[0];   // catalog.js endOf 와 같은 떼기
/* 끝 칸 다섯 = 앱 함수 출력에서 떼기(catalog.js 부품 표 draw 와 같은 부름) — 8910 embed(catalog.js 안 실림)에서도 그려지게(차례 ③ · 261222) */
Object.assign(END_HTML, {
  'end-slot-pin': () => { const p = uid(); return endOfA(A.layoutSizeRowHTML({ prefix: p, w: { id: `${p}-w`, value: 1, max: 9 }, h: { id: `${p}-h`, value: 1, max: 9 }, end: { id: `${p}-pin`, on: false, title: '높이 고정', icon: '📌' }, dims: true }), `${p}-pin`); },
  'end-slot-corners': () => { const p = uid(); return endOfA(A.appearanceSectionHTML({ prefix: p, radius: { id: `${p}-r`, value: 4, max: 99 } }), `${p}-corners`); },
  'end-slot-stroke-more': () => { const p = uid(); return endOfA(A.strokeSectionHTML({ prefix: p, color: '#000000', alpha: 100, width: 1, pop: {} }), `${p}-more`); },
  'end-slot-sides': () => { const p = uid(); return endOfA(A.strokeSectionHTML({ prefix: p, color: '#000000', alpha: 100, width: 1, sides: { open: false } }), `${p}-sides-btn`); },
  'end-slot-remove': () => { const p = uid(); return endOfA(A.fillSectionHTML({ prefix: p, colorHtml: A.colorFieldHTML({ idPrefix: `${p}c`, hex: '#3B82F6', alpha: 100 }), std: true }), `${p}-remove`); },   /* 칠 − (둘째 끝 칸 end2 · A2 지디 261229) */
  'end-slot-eye': () => { const p = uid(); return endOfA(A.fillSectionHTML({ prefix: p, colorHtml: A.colorFieldHTML({ idPrefix: `${p}c`, hex: '#3B82F6', alpha: 100 }), std: true, hiddenWhy: '' }), `${p}-eye`); } });   // hiddenWhy '' = 산 눈(안 넘기면 앱 기본 «숨기기 — 곧 지원» = 막힌 눈 0.5 로 그려짐) · 막힌 눈 = 시안 dim
Object.assign(END_HTML, { 'end-slot-align-target': () => ALIGN_TARGET2(''), 'end-slot-overlay': () => OVERLAY_BTN(), 'end-slot-dice': () => DICE_BTN(),   // 현빈 261222 ⑤ — 자식 정렬 토글 = 끝 칸(앱 data-part=end-slot)
  'end-slot-pin': () => { const p = uid(); return endOfA(A.layoutSizeRowHTML({ prefix: p, w: { id: `${p}-w`, value: 1, max: 9 }, h: { id: `${p}-h`, value: 1, max: 9 }, end: { id: `${p}-pin`, on: false, title: 'Pin height', icon: '📌' }, dims: true }), `${p}-pin`); },   /* 8910 불러오기에도(261223) */
  'end-slot-color-none': () => '<div class="prop-color-swatch swatch-none" data-part="end-slot" title="Color" style="width:22px;height:22px"><input type="color" aria-label="Color" value="#ffffff"></div>',   /* 색 없음 견본(31 Image background 처음 꼴) */
  'end-slot-color': () => '<div class="prop-color-swatch" data-part="end-slot" title="Color" style="width:22px;height:22px;background:#FFFFFF"><input type="color" aria-label="Color" value="#ffffff"></div>',   /* 색만 있는 끝 칸(체크 + 색 줄 · 31 Image background — 반반 칸이면 라벨 잘림 · 지디 261229) — 앱 .prop-color-swatch 꼴 · 22 = 끝 칸 폭 */
  'end-slot-fav': () => FAV_BTN,   /* 스티커 켬 ④(탑-b u403lv 3f3d546e7 · 지디 261228) — 앱 켬 #stk-fav-add 꼴 그대로(prop-chain-btn ☆ · title/aria Add to favorites) */
  'end-slot-style-code': () => STYLE_CODE_BTN, 'end-slot-lorem': () => LOREM_BTN,
  'end-slot-app-eye': () => A.appearanceHeadToolsHTML({ prefix: uid() }),
  'end-slot-slide': () => SLIDE_BTN, 'end-slot-align-text': () => A._alignTextChainHTML().replace(/<svg[\s\S]*<\/svg>/, PROP_ICONS.alignText),   /* 텍스트 사슬(현빈 261223 정함) */
  'end-slot-indiv-pad': () => { const p = uid(); return (A.layoutPadSlotHTML({ xId: `${p}-x`, yId: `${p}-y`, x: 1, y: 1, max: 9, indiv: { id: `${p}-ind`, on: false } }).match(/<button[^>]*aria-label="Individual padding"[^>]*>[\s\S]*?<\/button>/) || [''])[0]; } });
/* Component 절 문서 끝 칸(261225) — ＋ 절 머리 도구 · ↺ 초기화 · ⋯ 머리 메뉴(새 부품 head-menu · CTGTB4 29#21) · 앱 함수 출력·앱 class 만
 * ↺ = catalog.js 부품 표 states[0](wh('e') · id e-reset) 그대로 + 템플릿 outerHTML 꼴(svg 빈 꼬리) → 카탈로그 main-ledger 지문 그대로 */
/* 끝 칸 더(시안 dev27 · 앱 끔 덤프 마크업) — 사슬 = 같은 그림 · 글만 앱대로 */
const chainAs = (t) => END_HTML['end-slot-chain']().replace(/\btitle="[^"]*"/, `title="${t}"`).replace(/\baria-label="[^"]*"/, `aria-label="${t}"`);
const pressOn = (h) => h.replace('class="prop-chain-btn', 'class="prop-chain-btn active').replace('aria-pressed="false"', 'aria-pressed="true"');   /* 눌린 꼴(앱 기본이 켬인 끝 칸 · C 2차 261231) */
Object.assign(END_HTML, { 'end-slot-remove-line': () => END_HTML['end-slot-remove']().replace(/\btitle="[^"]*"/, 'title="Remove"').replace(/\baria-label="[^"]*"/, 'aria-label="Remove"'),   /* prop-banner02.js:151 줄 − */
  'end-slot-chain-on': () => pressOn(END_HTML['end-slot-chain']()), 'end-slot-lock-on': () => pressOn(END_HTML['end-slot-lock']()), 'end-slot-pin-on': () => pressOn(END_HTML['end-slot-pin']()), 'end-slot-clear': () => END_HTML['end-slot-remove']().replace(/\btitle="[^"]*"/, 'title="Clear"').replace(/\baria-label="[^"]*"/, 'aria-label="Clear cell fill"') });   /* clear = 표 칸(prop-table #tblc-bg-clear) */
Object.assign(END_HTML, { 'end-slot-hug': () => chainAs('Hug contents'), 'end-slot-lock': () => chainAs('Link left and right'),   /* prop-step.js:166 */
  'end-slot-even': () => END_HTML['end-slot-reset']().replace(/\btitle="[^"]*"/, 'title="Even split"').replace(/\baria-label="[^"]*"/, 'aria-label="Even split"'),
  'end-slot-redraw': () => '<button type="button" class="prop-icon-btn" data-part="end-slot" title="Redraw with the same pattern" aria-label="Redraw">↻</button>',   /* prop-frame-buzz.js:152 */
  'end-slot-italic': () => '<button type="button" class="prop-style-btn" data-part="end-slot" title="Italic" aria-label="Italic"><i>I</i></button>',   /* prop-graph.js:391 grb-pie-*-it */
  'end-slot-swap': () => { const b = '<button type="button" class="prop-type-btn ui-ends-swap" data-part="end-slot" aria-label="Swap start and end" title="Swap">'; return `${b}${A.SWAP_ICON_SVG}</button>`; },
  'end-slot-fx-add': () => A.fillHeadToolsHTML({ prefix: uid(), on: false, std: true, addTitle: 'Add effect' }).replace('aria-label="Add fill"', 'aria-label="Add effect"'),
  'end-slot-stroke-add': () => A.fillHeadToolsHTML({ prefix: uid(), on: false, std: true, addTitle: 'Add stroke' }).replace('aria-label="Add fill"', 'aria-label="Add stroke"'),
  'end-slot-fill-add': (R) => A.fillHeadToolsHTML({ prefix: uid(), on: false, std: true, ...(R?.addTitle && { addTitle: R.addTitle }) }) });
Object.assign(END_HTML, { 'end-slot-fill-head': () => A.fillHeadToolsHTML({ prefix: uid(), on: true, std: true }),
  'end-slot-reset': () => endOfA(A.layoutSizeRowHTML({ prefix: 'e', w: { id: 'e-w', value: 320, max: 860 }, h: { id: 'e-h', value: 180, max: 860 }, dims: true, end: { title: '기본값으로', icon: A.RESET_ICON_SVG, id: 'e-reset' } }), 'e-reset').replace(/<(path|polyline|circle|rect|line)\b([^<>]*?)\/>/g, '<$1$2></$1>'),
  'head-menu': () => `<button type="button" class="prop-icon-btn" data-part="end-slot" title="More" aria-label="More">${A.MORE_ICON_SVG}</button>` });
/* Typography 머리 끝 칸 둘(현빈 261223 «해야지») — 앱 상수 export 0 → 마크업 베낌: «#» 스타일 번호 = text-style-code-fold.js:30 _CODE_ICON(#txt-code-fold-toggle) · 줄 넷 더미 = prop-text-wireup-lorem.js:110 _LOREM_ICON(#txt-lorem-toggle) */
export const STYLE_CODE_BTN = '<button type="button" class="prop-chain-btn" data-part="end-slot" aria-pressed="false" aria-label="Style codes" title="Show style codes"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5.5 2 4.5 12M9.5 2l-1 10M2.5 5h9.5M2 9h9.5"/></svg></button>';
export const LOREM_BTN = '<button type="button" class="prop-chain-btn" data-part="end-slot" aria-pressed="false" aria-label="Placeholder text" title="Fill with placeholder text"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M2.5 3.5h9M2.5 6h9M2.5 8.5h9M2.5 11h5.5"/></svg></button>';
const endSvg = (id) => (END_HTML[id] ? END_HTML[id]() : '').replace(/^<button[^>]*>|<\/button>$/g, '');   // 뼈대·메뉴용 = 단추 속 그림만
/* 분자 ID 로 로우 통째 넣기 — 시범 3(현빈 261222 «로우에 분자 ID 넣으면 반영?») · 분자 = «레이아웃 + 칸별 원자 ID + 라벨 + 끝» 한 줄(조립탭 로우 ID 꼴 그대로)
 * ③ «숫자로 입력» 칸에 분자 ID(예 pat-b-4@main)만 치면 그 줄로 로우가 바뀜 · 원자 그림은 원자 표 그대로라 원자를 고치면 분자도 같이 바뀜(= 임포트) */
export const MOL_SPEC = {
  /* 분자 탭 통일(현빈 261222) — 원자 탭 꼴(조립 칸 · 7칸 줄 · 라벨 모드)로 짤 수 있는 분자는 다 원자 줄로 · 칸 값 = «…» */
  'pat-t-field': '새 꼴 · 6 · 줄 위 라벨 «Label» + 1칸 · 칸 1.1=ctrl-size-combo@main«6»',
  'pat-a-222': '새 꼴 · 2*2*2 · 줄 위 라벨 «Label» + 3칸 · 칸 1.1=ctrl-seg@main«2» 1.2=ctrl-seg@main«off:2» 1.3=ctrl-seg@main«off:2»',
  'pat-seg6': '새 꼴 · 1*1*1*1*1*1+1 · 줄 위 라벨 «Alignment» + 6칸 · 칸 1.1=icon-align-h:left 1.2=icon-align-h:center 1.3=icon-align-h:right 1.4=icon-align-v:top 1.5=icon-align-v:middle 1.6=icon-align-v:bottom · 끝=end-slot-align-text@main',
  'pat-b-22': 'pat-b-22@main · 2|2*2 · 짧은 라벨 «Label» + 2칸 · 칸 1.1=ctrl-seg@main«2» 1.2=ctrl-seg@main«off:2»',
  'pat-b-1111': 'pat-b-1111@main · 2|1*1*1*1 · 짧은 라벨 «Label» + 4칸 · 칸 1.1=ctrl-seg@main«1» 1.2=ctrl-seg@main«off:1» 1.3=ctrl-seg@main«off:1» 1.4=ctrl-seg@main«off:1»',
  /* 분자 전수 검수(현빈 261222) */
  'pat-t-chips': 'pat-b-4@main · 2|4 · 짧은 라벨 «Label» + 1칸 · 칸 1.1=ctrl-edge@main',   // ① 현빈: pat-b-4 꼴 «8칸짜리» 변 고르개
  'pat-b-chipnum': 'pat-b-22@main · 2|2*2 · 짧은 라벨 «Columns» + 2칸 · 칸 1.1=ctrl-preset-chip@main«6|12» 1.2=ctrl-number:plain@main«12»',   // ② = Layout guide «Columns» 줄(prop-page 367~373 · 프리셋 6·12 + 칼럼 수)
  'pat-a-3111': 'pat-a-3111@main · 3*1*1*1 · 라벨 없음 + 4칸 · 칸 1.1=ctrl-rot@main 1.2=ctrl-rot-btns@main«r90» 1.3=ctrl-rot-btns@main«fh» 1.4=ctrl-rot-btns@main«fv»',
  'pat-effect': '새 꼴 · 1*5 · 라벨 없음 + 2칸 · 칸 1.1=ctrl-icon-btn@main«fx» 1.2=ctrl-label-text@main«Shadow»',   // 효과 줄 머리 = 설정 단추 1 + 이름 글 5(앱 effectRowHTML · 끝 칸은 부르는 자리마다 · 펼치는 몸 = 따로 줄)
  'pat-a-fill': '새 꼴 · 5*1 · 라벨 없음 + 2칸 · 칸 1.1=ctrl-color@main«3B82F6 80» 1.2=ctrl-icon-btn@main«eye»',   // Fill 색 줄 = 색 칸 5 + 눈 1(앱 Fill 눈 단추 그대로 · 표준 꼴은 − 숨김) · 카탈로그 완성(현빈 261222 차례 ①)
  'pat-l-seg': 'pat-l-seg@main · 2|1*1*1*1~ · 짧은 라벨 «Label» + 3칸 · 모델 밖 · 칸 1.1=ctrl-seg@main«1» 1.2=ctrl-seg@main«off:1» 1.3=ctrl-seg@main«off:1»',
};
/* ★라벨 중립 분자(파일럿 · 현빈 261222 ⓐ «분자 = 라벨 없는 줄 몸 · 라벨은 쓰는 자리에서») — 칸 원자 · 기본 값 · 끝 칸 · 몸 꼴 둘: w6 = 몸 6칸(라벨 없음·줄 위) · w4 = 짧은 라벨(몸 4칸 · 없으면 «짧은 라벨 불가») · was = 옛 분자 ID(라벨 박힌 꼴) → 별명으로 받음 */
export const MOLS = {
  'mol-wh': { name: 'W·H + 사슬', cells: ['numw', 'numh'], w6: '3*3', w4: '2*2', end: 'end-slot-chain', was: [['pat-t-s2', 'top', 'Dimensions']] },
  'mol-pad2': { name: '숫자 둘 + 개별 패딩', cells: ['numn', 'numn'], val: ['3', '3'], w6: '3*3', w4: '2*2', end: 'end-slot-indiv-pad', was: [['pat-n-s2', 'none', '']] },
  'mol-check': { name: '체크 줄', cells: ['check'], w6: '6', w4: '4', was: [['pat-check', 'none', '']] },
  'mol-slider': { name: '슬라이더 + 숫자', cells: ['slider', 'numn'], w6: '3*1', w4: '3*1', was: [['pat-l-slider', 'short', 'Opacity']] },   // 몸 6칸도 짧은 라벨과 같은 뼈대 3*1(비율 3:1 = 4.5·1.5 · ID «5*1~ 모델 밖» = 조립탭 타일과 같음 · 현빈 261222)
  'mol-select': { name: '고르기 한 칸', cells: ['select'], w6: '6', w4: '4', was: [['pat-b-4', 'short', 'Label']] },
  /* 넓힘(현빈 261222 «나머지도») — 옛 MOL_SPEC 11 → 중립 10(세그 3 = pat-a-222 줄 위 + pat-l-seg 짧은 라벨 · 라벨만 다른 같은 몸) · was = [옛 ID, 옛 라벨 모드, 옛 라벨 글, 옛 칸 값(기본과 다를 때만)] */
  'mol-size': { name: '크기 칸(글자 크기 콤보)', cells: ['tsize'], val: ['6'], w6: '6', w4: '4', was: [['pat-t-field', 'top', 'Label']] },
  'mol-seg2': { name: '세그 둘', cells: ['seg', 'seg'], val: ['2', 'off:2'], w6: '3*3', w4: '2*2', was: [['pat-b-22', 'short', 'Label']] },
  'mol-seg3': { name: '세그 셋', cells: ['seg', 'seg', 'seg'], val: ['2', 'off:2', 'off:2'], w6: '2*2*2', w4: '1*1*1', was: [['pat-a-222', 'top', 'Label'], ['pat-l-seg', 'short', 'Label', ['1', 'off:1', 'off:1']]] },   // 짧은 라벨 4칸에 셋 = 모델 밖(옛 pat-l-seg 꼴 그대로)
  'mol-seg4': { name: '세그 넷', cells: ['seg', 'seg', 'seg', 'seg'], val: ['1', 'off:1', 'off:1', 'off:1'], w6: '1*1*1*1', w4: '1*1*1*1', was: [['pat-b-1111', 'short', 'Label']] },   // 몸 6칸에 넷 = 모델 밖(같은 폭 넷)
  'mol-align6': { name: '정렬 여섯 + 글 정렬', cells: ['ico:icon-align-h:left', 'ico:icon-align-h:center', 'ico:icon-align-h:right', 'ico:icon-align-v:top', 'ico:icon-align-v:middle', 'ico:icon-align-v:bottom'], w6: '1*1*1*1*1*1', w4: '', s4: { w: '1*1*1/1*1*1', cells: [['ico:icon-align-h:left', 'ico:icon-align-h:center', 'ico:icon-align-h:right'], ['ico:icon-align-v:top', 'ico:icon-align-v:middle', 'ico:icon-align-v:bottom']] }, end: 'end-slot-align-text', was: [['pat-seg6', 'top', 'Alignment']] },   // 짧은 라벨 = 두 줄(가로 셋 / 세로 셋 · 현빈 261222 규칙)
  'mol-edge': { name: '변 고르기(8칸)', cells: ['edge'], w6: '6', w4: '4', was: [['pat-t-chips', 'short', 'Label']] },
  'mol-chipnum': { name: '프리셋 칩 둘 + 숫자', cells: ['preset', 'preset', 'numn'], val: ['6', '12', '12'], w6: '1*1*2', w4: '1*1*2',   /* 몸 6칸도 뼈대 1*1*2(비율 1:1:2 · 조립탭 타일과 같은 방식) */ was: [['pat-b-chipnum', 'short', 'Columns']] },
  'mol-rot': { name: '회전 + 돌림 단추 셋', cells: ['rot', 'rotbtns', 'rotbtns', 'rotbtns'], val: [null, 'r90', 'fh', 'fv'], w6: '3*1*1*1', w4: '', s4: { w: '4/1*1*1', cells: [['rot'], ['rotbtns', 'rotbtns', 'rotbtns']], val: [[null], ['r90', 'fh', 'fv']] }, was: [['pat-a-3111', 'none', '']] },
  'mol-fxrow': { name: '효과 줄 머리(설정 + 이름)', cells: ['ibtn', 'ltext'], val: ['fx', null], w6: '1*5', w4: '1*3', was: [['pat-effect', 'none', '', ['fx', 'Shadow']]] },   // 이름 기본 = Label(중립) · 옛 pat-effect = «Shadow»
  'mol-fill': { name: '색 칸 + 눈(끝 칸)', cells: ['color'], val: ['3B82F6 80'], w6: '6', w4: '4', end: 'end-slot-eye', was: [['pat-a-fill', 'none', '']] },   // 눈 = 엔드슬롯 원자 end-slot-eye(현빈 261222 «왜 몸 칸?» · 옛 = 몸 칸 아이콘 버튼)
  /* 절 줄에서 뽑은 분자(현빈 261222 «나머지도» · 표준 절 13 줄 꼴 전수) — 옛 분자 없음(was 빈칸) · 끝 칸은 쓰는 자리에서 고름(절 줄 end) */
  'mol-color': { name: '색 칸 한 줄', cells: ['color'], w6: '6', w4: '4', was: [] },
  'mol-select-size': { name: '고르기 + 크기 칸', cells: ['select', 'tsize'], w6: '4*2', w4: '', s4: { w: '4/4', cells: [['select'], ['tsize']] }, was: [] },
  'mol-color2': { name: '색 칸 둘', cells: ['color', 'color'], w6: '3*3', w4: '2*2', was: [] },   /* 30 칼럼마다 바탕·글자색(prop-table.js:537-546) */
  'mol-select2': { name: '고르기 둘', cells: ['select', 'select'], w6: '3*3', w4: '2*2', was: [] },
  'mol-select13': { name: '고르기 둘(좁게·넓게 1:3)', cells: ['select', 'select'], w6: '2*4', w4: '1*3', was: [] },   /* 현빈 261223 Export «2|1*3~ · 짧은 라벨 + 2칸» · 형식(좁게) + 너비(넓게) */
  'mol-cvar': { name: '색 변수 칩 한 줄', cells: ['cvar'], w6: '6', w4: '4', was: [] },   /* 원자 ctrl-color-var-chips · Fill(261223) */
  'mol-select-num': { name: '고르기 + 숫자', cells: ['select', 'numn'], w6: '3*3', w4: '2*2', was: [] },
  'mol-xy': { name: 'X·Y 숫자', cells: ['numx', 'numy'], w6: '3*3', w4: '2*2', was: [] },
  'mol-check-color': { name: '체크 + 색', cells: ['check', 'color'], w6: '3*3', w4: '', s4: { w: '4/4', cells: [['check'], ['color']] }, was: [] },
  'mol-check-badge1': { name: '체크 + 글 끝 배지(한 칸)', cells: ['checkbadge'], val: ['Check box|on|3'], w6: '6', w4: '4', was: [] },   /* 현빈 261223 «체크박스 글 끝에 라벨 배지» */
  'mol-check-badge': { name: '체크 + 개수 배지', cells: ['check', 'badge'], w6: '3*3', w4: '', s4: { w: '4/4', cells: [['check'], ['badge']] }, was: [] },
  'mol-lalign': { name: '정렬 고르개 한 줄', cells: ['lalign'], w6: '6', w4: '', s4: { w: '1*1*1/1*1*1', cells: [['ico:icon-align-h:left', 'ico:icon-align-h:center', 'ico:icon-align-h:right'], ['ico:icon-align-v:top', 'ico:icon-align-v:middle', 'ico:icon-align-v:bottom']] }, was: [] },
  'mol-seg1': { name: '세그 한 칸', cells: ['seg'], w6: '6', w4: '4', was: [] },
  'mol-text': { name: '글 칸 한 줄', cells: ['text'], w6: '6', w4: '4', was: [] },
  'mol-font': { name: '폰트 고르기 한 줄', cells: ['font'], w6: '6', w4: '4', was: [] },
  'mol-bius': { name: '글꼴 스타일 한 줄', cells: ['bius'], w6: '6', w4: '4', was: [] },
  'mol-btn': { name: '버튼 한 줄', cells: ['btn'], w6: '6', w4: '4', was: [] },
  'mol-sbtn': { name: '특수 버튼 한 줄', cells: ['sbtn'], w6: '6', w4: '4', was: [['mol-export', 'none', '', ['@lbl-export-section']], ['mol-gif', 'none', '', ['@lbl-create-gif']]] },   /* 파랑 특수 버튼(템플릿 저장·GIF·내보내기 · 261223) · 옛 mol-export·mol-gif = 별명 */   /* mol-export = 같은 꼴 → 별명(261223) */
  /* 덮임 조사(워커 261222 · 앱 우측 패널 줄 759 중 63% → 이 넷째 묶음) — 쓰인 수 차례 · 안내 글(hint)·썸네일 줄 = 원자 없음이라 뺌 */
  'mol-num': { name: '숫자 한 칸', cells: ['numn'], w6: '6', w4: '4', was: [] },
  /* Component 절 문서(261225 · PLAN-ctab-import) — 원자 한 칸 줄 넷(이미지 피커 · 안내 글 · 그리드 피커 · 아이콘 고르기) */
  'mol-img': { name: '이미지 피커 한 줄', cells: ['img'], w6: '6', w4: '4', end: 'end-slot-img-del', was: [] },
  'mol-hint': { name: '안내 글 한 줄', cells: ['hint'], w6: '6', w4: '4', was: [] },
  'mol-gpick': { name: '그리드 피커 한 줄', cells: ['gpick'], w6: '6', w4: '4', was: [] },
  'mol-chips': { name: '아이콘 칩 한 줄(값 = 칩 묶음|고른 차례)', cells: ['chips'], w6: '6', w4: '4', was: [] },
  'mol-cellrow': { name: '슬라이드 칸 줄(값 W|H|first·last)', cells: ['cellrow'], w6: '6', w4: '4', was: [] },
  'mol-starrow': { name: '별점 줄', cells: ['starrow'], w6: '6', w4: '4', was: [] },
  'mol-ipick3x2': { name: '아이콘 고르기 3×2(짧은 라벨 · 칸 하나 = 덩이 하나가 2줄 3·3 · pat-b-3x2@dev1 겉 · 칩 5 + ☆)', cells: ['chip3x2'], w6: '6', w4: '4', was: [] },   /* 현빈 261228 ③ · hy-18 지디: s4 2줄 여섯 칸이면 덩이(칸 1.1) 밖 빈 칸 셋이 한 줄(≈24) 더 먹음 → 칸 하나에 덩이째(앱 #stk-shape-group = 다리 :0-0 그대로) */
  'mol-ipick3x2-glyph': { name: '코인 기호 고르기 3×2(짧은 라벨 · 칸 하나 = 덩이 2줄 3·3 · 칩 5 + 빈 칸)', cells: ['chip3x2-glyph'], w6: '6', w4: '4', was: [] },   /* 현빈 hy-19 (나) 62 · mol-ipick3x2 꼴 */
  'mol-ipick': { name: '아이콘 고르기 한 줄', cells: ['ipick'], w6: '6', w4: '4', was: [] },   // 앱 207 줄(가장 많음) · 앱은 반 칸 폭일 때도 있음(판단 대기)
  'mol-btn2': { name: '버튼 둘', cells: ['btn', 'btn'], w6: '3*3', w4: '2*2', was: [] },
  'mol-ibtn': { name: '아이콘 버튼 한 칸', cells: ['ibtn'], w6: '6', w4: '4', was: [] },
  'mol-area': { name: '여러 줄 글', cells: ['area'], w6: '6', w4: '4', was: [] },
  'mol-file': { name: '파일 고르기', cells: ['file'], w6: '6', w4: '4', was: [] },
  'mol-count': { name: '카운트 ±', cells: ['count'], w6: '6', w4: '4', was: [] },
  'mol-select-btn': { name: '고르기 + 버튼', cells: ['select', 'btn'], w6: '4*2', w4: '3*1', was: [] },
  'mol-text-btn': { name: '글 칸 + 버튼', cells: ['text', 'btn'], w6: '4*2', w4: '3*1', was: [] },
  'mol-btn3': { name: '버튼 셋', cells: ['btn', 'btn', 'btn'], w6: '2*2*2', w4: '1*1*1', was: [] },
  'mol-num2': { name: '숫자 둘(끝 칸 없음)', cells: ['numn', 'numn'], w6: '3*3', w4: '2*2', was: [] },
  'mol-samples': { name: '샘플 그림 단추 줄(빈 값 = ✕ + 여덟 · center = 여덟 + 가운데 전용)', cells: ['samples'], w6: '6', w4: '4', was: [] },
  'mol-num-select': { name: '숫자 + 고르기', cells: ['numn', 'select'], w6: '3*3', w4: '2*2', was: [] },
  'mol-color-seg': { name: '색 칸 + 세그', cells: ['color', 'seg'], w6: '3*3', w4: '', s4: { w: '4/4', cells: [['color'], ['seg']] }, was: [] },
  'mol-slider1': { name: '슬라이더 한 칸', cells: ['slider'], w6: '6', w4: '4', was: [] },
  'mol-num-seg': { name: '숫자 + 세그', cells: ['numn', 'seg'], w6: '3*3', w4: '2*2', was: [] },
  'mol-holo-sw': { name: '홀로그램 견본 줄(★시안)', cells: ['holosw'], w6: '6', w4: '4', was: [] },   /* 원자 ctrl-holo-swatches · 이펙트 Hologram 카드(261223) */
  'mol-cap3': { name: '선 끝 셋(None · Square · Round)', cells: ['ico:icon-stroke-cap:none', 'ico:icon-stroke-cap:square', 'ico:icon-stroke-cap:round'], w6: '2*2*2', w4: '1*1*1', was: [] },   /* Stroke ⫶ 팝오버 Dash cap(261223) */
  'mol-join3': { name: '선 이음 셋(Miter · Bevel · Round)', cells: ['ico:icon-stroke-join:miter', 'ico:icon-stroke-join:bevel', 'ico:icon-stroke-join:round'], w6: '2*2*2', w4: '1*1*1', was: [] },   /* Stroke ⫶ 팝오버 Join(261223) */
  'mol-talign': { name: '글 정렬(가로 셋 + 세로 셋)', cells: ['talign'], w6: '6', w4: '', s4: { w: '4/4', cells: [['talign'], ['talign']], val: [['h'], ['v']] }, was: [] },   /* 앱 Typography «Text alignment» = 원자 ctrl-text-align · 짧은 라벨 = 가로 / 세로 두 줄(261223) */
  /* ★시안(현빈 261222 «짧은 라벨이면 줄 바꾸지 말고 [라벨1:칸1:라벨1:칸1]») — 한 줄 안에 칸 라벨 둘 · 라벨 칸 = 이름 글 원자(낱말 변수) · 라벨 모드 = 없음 고정(라벨이 몸 안) */
  'mol-lab-num2': { name: '(시안) 숫자 둘 · 짧은 라벨이면 한 줄 [라벨|칸|라벨|칸]', cells: ['numn', 'numn'], val: ['100', '8'], w6: '3*3', w4: '', cellLabs: 2,
    s4: { inline: true, w: '1*1*1*1', cells: [['rlabel', 'numn', 'rlabel', 'numn']], val: [['Label', '100', 'Label', '8']] }, was: [] } };   /* 중립 = 라벨 «Label» 둘 · 앞 아이콘 없음(아이콘은 쓰는 자리 값 «ico:키|값» · 뜻 이름·뜻 아이콘은 쓰는 자리 값 · 현빈 261222) · cellLabs = 줄 위 꼴에서 칸마다 라벨 */   /* 없음·줄 위 = mod-corners 꼴(칸 둘 · 줄 위면 칸 라벨 «A|B») · 짧은 = 왼 라벨 칸 없이 몸 안 라벨 둘(현빈 261222) */
const vObj = (a) => (a ? Object.fromEntries(a.map((x, i) => ['0-' + i, x]).filter(([, x]) => x != null)) : undefined);
export const MOL_ALIAS = Object.fromEntries(Object.entries(MOLS).flatMap(([id, m]) => m.was.map(([o, label, lab, val]) => [o, { id, label, lab, val: vObj(val) }])));   // 옛 ID → 중립 분자 + 옛 라벨 · 옛 칸 값
/** 중립 분자 → 로우(라벨 모드·글·값 = 쓰는 자리) · 짧은 라벨인데 w4 없으면 null(불가) */
export function molRow(id, label = 'none', lab, val, endO) { const m = MOLS[id]; if (!m) return null; const S = label === 'short' && m.s4, short = label === 'short' && !S?.inline, w = S ? S.w : short ? m.w4 : m.w6; if (!w) return null; if (S?.inline) label = 'none';   /* inline = 짧은 라벨 자리 대신 몸 안 라벨(왼 라벨 칸 없음 · 261222) */ const end = endO === undefined ? m.end || '' : endO;   // s4 = 짧은 라벨 두 줄 꼴(현빈 261222 «안 들어가면 2줄»)   // endO = 쓰는 자리가 고른 끝 칸('' = 없음)
  const fill = {}, v = {}; if (S) S.cells.forEach((line, r) => line.forEach((c, i) => { fill[r + '-' + i] = c; const x = S.val?.[r]?.[i]; if (x != null) v[r + '-' + i] = x; }));
  else { m.cells.forEach((c, i) => { fill['0-' + i] = c; if (m.val?.[i] != null) v['0-' + i] = m.val[i]; }); Object.assign(v, val || {}); }
  return { ...newRow(), mode: 'num', num: (short ? '2|' : '') + w + (end ? '+1' : ''), label, lab: label === 'none' ? '' : (lab || 'Label'), fill, val: v, end: !!end, endPart: end, mol: id }; }
const molKey = (v) => String(v).trim().replace(/@main$/, '');
/** 조립탭 «숫자로 입력»에 분자 ID — 중립 분자 = 지금 로우 라벨 모드로 · 옛 ID = 그 옛 라벨로 · 그 밖 = 옛 MOL_SPEC 줄 */
const molOf = (v) => { const k = molKey(v); if (MOLS[k]) { const r = molRow(k, S.label, S.lab); return r ? rowIdOf(r, 'm') : undefined; }
  if (MOL_ALIAS[k]) { const a = MOL_ALIAS[k]; return rowIdOf(molRow(a.id, a.label, a.lab, a.val), 'm'); } return MOL_SPEC[k]; };
export function molLook(app, id, label, lab) { A = A || app; const r = lblRow(molRow(id, label, lab)); return r ? `<div class="look">${rowRender(r, 'm').lk}</div>` : ''; }   /* 분자 탭 미리보기도 낱말 변수 풀기(261222) */
export function molLine(app, id, label, lab) { A = A || app; const r = molRow(id, label, lab); return r ? rowIdOf(r, 'm') : ''; }
const PICK_HIDE = new Set(['salign']);   // 현빈 261222 — 정렬 세그 = 정렬 슬롯과 같은 원자(고르기 메뉴엔 하나) · 옛 저장(salign) 은 그대로 그려짐
const ENDP = Object.fromEntries(END_PARTS.map((p) => [p[0], p]));
const PART = Object.fromEntries(SLOT_PARTS.map((p) => [p[0], p]));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 여러 로우(현빈 261220): 로우마다 제 상태 · S = 고른 로우(뼈대·컨트롤러가 이것만 만짐)
const newSec = () => ({ kind: 'sec', title: 'UNTITLED', end: false, endPart: '', ends: [], fill: {} });
// 절 머리 엔드 여럿(현빈 261221) — 카탈로그 끝 칸 = 1 u 하나(+1)뿐 → 둘째부터 왼쪽으로 1 u씩 제목 칸에서 떼어 씀(정수 u 지킴) · 제목 ≥ 2 u → 최대 5
const MAXE = 5, secT = (n) => 7 - Math.max(n - 1, 0);   // 제목 칸 끝(배타) 열
const newRow = () => ({ lab: 'Label', mode: 'pick', tile: '1*1', num: '2|1*1*1*1', label: 'short', end: false, endPart: '', fill: {} });
const ROWS = [newRow()]; let cur = 0; let S = ROWS[0];   // 탭 오가도 남음(모듈 상태 · 저장 0)

// 한 줄 → {w:[실제 칸 폭 u(소수 가능) | 0=빈 칸], id:[ID 칸 u], off}. 숫자 = 칸 비율 → 내용 N u 에 맞춤(칸 개수 그대로)
function line(src, N) {
  const parts = src.split('*');
  if (parts.some((p) => !/^(_|[1-9]\d*)$/.test(p))) return { err: `«${src}» — 숫자·_·* 만` };
  const v = parts.map((p) => (p === '_' ? 0 : +p)); const pr = v.map((x) => x || 1); const sum = pr.reduce((a, b) => a + b, 0);
  const w = pr.map((x) => x * N / sum); const blank = (k) => !v[k];
  if (w.every(Number.isInteger)) return { w: w.map((x, k) => (blank(k) ? 0 : x)), id: w.map((x, k) => (blank(k) ? 0 : x)), off: false };
  let at = 6 - N; const ln = []; w.forEach((x, k) => { if (!blank(k)) ln.push({ s: at, e: at + x }); at += x; });
  const id = nearOf(ln, 6 - N);   // 모델 밖 ID = 카탈로그 nearOf 와 같은 셈
  return { w: w.map((x, k) => (blank(k) ? 0 : x)), id, off: true };
}
// 새 ID 한 줄을 통째 붙여도 «구조 코드» 토막만 씀(현빈 261221 «그대로 갈아끼우기»)
const layoutPart = (s) => (s.includes(' · ') ? s.split(' · ').map((x) => x.trim()).find((x) => /^(2\|)?[\d_*/.]+(\+1)?~?$/.test(x)) || s : s);
function parse(src) {
  let t = layoutPart(src).replace(/\s/g, ''); const o = { short: false, end: false, tilde: false };
  if (t.startsWith('2|')) { o.short = true; t = t.slice(2); }
  if (t.endsWith('~')) { o.tilde = true; t = t.slice(0, -1); }
  if (t.endsWith('+1')) { o.end = true; t = t.slice(0, -2); }
  return { ...o, body: t };
}
function build(body, short) {
  if (!body) return { err: '비어 있음' };
  const N = short ? 4 : 6; const lines = [];
  for (const ln of body.split('/')) { const r = line(ln, N); if (r.err) return r; lines.push(r); }
  return { lines, off: lines.some((l) => l.off) };
}
const fmt = (a) => a.map((n) => (n || '_')).join('*');
const lidOf = (r, short, end) => (short ? '2|' : '') + r.lines.map((l) => fmt(l.id)).join('/') + (end ? '+1' : '') + (r.off ? '~' : '');
const u = (n) => (Number.isInteger(n) ? n : (Math.round(n * 100) / 100) + '');

function syncSeg(id, v) { for (const x of $('asm-' + id).children) x.setAttribute('aria-pressed', String(x.dataset.v === String(v))); }
/* 라벨 단추 = 값 셋(short·top·none) + «라벨 둘»(top2 = 줄 위 라벨 글이 «A|B» 인 것 · 저장 꼴은 그대로 top) */
const labSeg = () => (S.label === 'top' && String(S.lab).includes('|') ? 'top2' : S.label);
function tiles() {
  const short = S.label === 'short';
  $('asm-tiles').innerHTML = TILES.map((t) => { const r = build(t, short); if (r.err) return '';
    const id = lidOf(r, short, false); const ln = r.lines[0];
    const mini = ln.w.map((n) => `<i style="flex:${n || 1};${n ? '' : 'opacity:.15'}"></i>`).join('');
    return `<button class="tile" data-v="${t}" aria-pressed="${t === S.tile}"><div class="mini" style="display:flex">${mini}</div><code>${id}</code>${PARTS[id] ? `<div class="hint">${PARTS[id]}</div>` : ''}</button>`; }).join('');
}
// 로우 하나 → 그림(뼈대 sk · 실제 꼴 lk) · ri = 로우 번호(칸 키 «ri:줄-칸»)
function rowRender(R, ri) {
  if (R.kind === 'sec') {   // 절 로우 = 절 머리(이름 + 끝 칸 여럿 · 오른쪽부터)
    const E = R.ends || (R.ends = []), n = E.length, tE = secT(n), keys = n || String(ri)[0] === 's' ? E.map((_, j) => `${ri}:end-${j}`) : [`${ri}:end-new`];   /* 절 문서 그림(ri 's…')엔 편집용 빈칸 «e» 안 그림 */
    const T = `<span class="sech" style="grid-column:1 / ${tE}" title="${esc(R.title)}">${esc(R.title) || '&nbsp;'}</span>`;
    const btn = (k, id, col, cls) => { const ep = ENDP[id], on = !!(ep && ep[0]), g = !on ? 'e' : cls === 'eb secb' ? END_HTML[id](R) : endSvg(id);
      return `<span class="${cls}${on && cls === 'eb secb' ? ' real' : ''} slot" data-k="${k}" style="grid-column:${col}" title="${on ? ep[1] + ' · ' + ep[0] + '@main' : '눌러 버튼 넣기'}">${g}</span>`; };
    const cols = keys.map((_, j) => 7 - (keys.length - 1 - j));
    return { r: { lines: [], sec: true, ends: E.filter(Boolean) }, short: false,
      sk: `<span class="cell sechc" style="grid-column:1 / ${tE}">${esc(R.title) || '&nbsp;'}</span>` + keys.map((k, j) => btn(k, E[j], cols[j], 'cell end')).join(''),
      lk: T + keys.map((k, j) => btn(k, E[j], cols[j], 'eb secb')).join('') };
  }
  const short = R.label === 'short'; const end = R.end;
  const body = R.mode === 'pick' ? R.tile : parse(R.num).body;
  const r = build(body, short);
  if (r.err) return { r, short, sk: '', lk: `<span class="err" style="grid-column:1 / -1">⚠ ${esc(r.err)}</span>` };
  const LB = `<span class="labtxt" title="${esc(R.tip || R.lab)}">${esc(R.lab) || '&nbsp;'}</span>`;
  const cellLabs = R.label === 'top' && String(R.lab || '').includes('|') && !r.err && r.lines[0] ? String(R.lab).split('|') : null;   // 칸마다 줄 위 라벨(«Line Height|Letter Spacing» · 8910 표준 3+3 꼴 · 261222 차례 ③) — 첫 줄 칸 폭 그대로
  const lab = cellLabs ? `<div class="toplab cellabs" style="grid-column:1 / 7;display:grid;gap:4px;grid-template-columns:${r.lines[0].w.map((n) => (n || 1) + 'fr').join(' ')}">${r.lines[0].w.map((n, ci) => `<span class="labtxt">${esc(cellLabs[ci] || '')}</span>`).join('')}</div>` : R.label === 'top' ? `<span class="toplab">${LB}</span>` : '';
  let sk = lab, lk = lab;
  if (R.label === 'top' && r.lines.length === 1 && r.lines[0].w.every((n) => !n)) return { r, short, sk, lk: `<span class="toplab labonly">${LB}</span>` };   // 줄묶음 머리(앱 .prop-field-label 한 줄) · 지디 261222 ④
  r.lines.forEach((l, li) => {
    const labCell = short ? `<span class="toplab" style="grid-column:1 / span ${R.end2 ? 1 : 2};align-self:center">${li ? '' : LB}</span>` : '';
    const st = `grid-column:${short ? (R.end2 ? 2 : 3) : 1} / ${R.end2 ? 6 : 7};display:grid;gap:4px;grid-template-columns:${l.w.map((n, ci) => (/^numn?$/.test(R.fill?.[li + '-' + ci] || '') ? `minmax(60px, ${n || 1}fr)` : (n || 1) + 'fr')).join(' ')}`;   // 숫자 칸 바닥 60px(지디 261228 · 48 이면 단위 든 13 lnr-startangle(°) 아직 잘림 · 60 밑 칸 = 이 줄 쓰는 6 칸뿐(srv 덤프) · 8910 «숫자 보임» — mol-slider 3*1 짧은 라벨 칸 28px 에 손잡이 16 + 숫자 0 이던 것) · 넓은 칸 무변
    sk += labCell + `<div style="${st}">${l.w.map((n, ci) => { const k = `${ri}:${li}-${ci}`, f = partOf(R.fill[li + '-' + ci]);
      return n ? `<span class="cell slot" data-k="${k}" title="${li + 1}.${ci + 1} = ${f ? esc(slotId(R.fill[li + '-' + ci])) : '빈칸'}"><b>${u(n)}</b>${f ? `<i class="pn">${esc(slotId(R.fill[li + '-' + ci]).replace(/@main$/, ''))}</i>` : ''}</span>` : '<span class="cell" style="opacity:.5"><b>_</b></span>'; }).join('')}</div>`;
    lk += labCell + `<div style="${st}">${l.w.map((n, ci) => { const k = `${ri}:${li}-${ci}`, f = partOf(R.fill[li + '-' + ci]);
      return n ? `<span class="slot" data-k="${k}" title="${f ? esc(slotId(R.fill[li + '-' + ci])) + ' · 눌러 바꾸기' : '눌러 부품 넣기'}">${f ? f[3]((R.val || {})[li + '-' + ci]) : '<span class="in empty">＋</span>'}</span>` : '<span></span>'; }).join('')}</div>`;
    const idl = `<div class="idline" style="${st}">${l.w.map((n, ci) => { const id = n && R.fill[li + '-' + ci] ? slotId(R.fill[li + '-' + ci]) : ''; return `<i class="slotid" title="${esc(id)}">${esc(id.replace(/@main$/, ''))}</i>`; }).join('')}</div>`;   // ③ 칸 밑 부품 ID 줄(칸 안에 넣으면 컨트롤이 눌림) · 끝 칸 뒤에 붙임(앞이면 끝 칸이 다음 줄로 밀림)
    if (li === 0 && !end) lk += '<span class="eghost" style="grid-column:7" aria-hidden="true"></span>';   // S4 끝 칸 자리 = 늘 보임
    if (li === 0 && R.end2 && END_HTML[R.end2]) { const k2 = `${ri}:end2`;   /* 둘째 끝 칸(end2 · 6열 오른끝) — 칠 줄 눈·− 나란히(A2 · 지디 261229) · ★끝 칸(7열)보다 «먼저» 그림: 그리드 자동 놓기 커서가 7열 뒤라 6열이 다음 줄로 밀리던 것(e3c7 G4 y+28) */
      sk += `<span class="cell end slot" data-k="${k2}" style="grid-column:6;justify-self:end">${endSvg(R.end2)}</span>`; lk += `<span class="eb slot secb real" data-k="${k2}" style="grid-column:6;justify-self:end" title="${R.end2}">${END_HTML[R.end2]()}</span>`; }
    if (li === 0 && end) { const ep = ENDP[R.endPart] || (END_HTML[R.endPart] && [R.endPart, R.endPart]), on = !!(ep && ep[0]), k = `${ri}:end`;
      sk += `<span class="cell end slot" data-k="${k}" style="grid-column:7">${on ? endSvg(R.endPart) : 'e'}</span>`; lk += `<span class="eb slot secb${on ? ' real' : ''}" data-k="${k}" style="grid-column:7" title="${on ? ep[1] : '눌러 버튼 고르기'}">${on ? END_HTML[R.endPart]() : 'e'}</span>`; }
    if (labCell) lk += `<span style="grid-column:1 / span 2"></span>`; lk += idl;
  });
  return { r, short, sk, lk };
}
function draw() {
  if (S.kind !== 'sec' && S.mode === 'num') { const p = parse(S.num);   // 2| · +1 치면 컨트롤 따라감
    if (p.short && S.label !== 'short') { S.label = 'short'; syncSeg('label', 'short'); tiles(); }
    if (p.end && !S.end) { S.end = true; endCtl(); } }
  $('asm-pick').hidden = true;
  const out = ROWS.map((R, i) => rowRender(R, i)); const { r, short } = out[cur];
  $('asm-numIn').setAttribute('aria-invalid', String(!!r.err && S.mode === 'num'));
  $('asm-err').textContent = r.err ? '⚠ ' + r.err + (short ? ' (짧은 라벨 = 라벨 2 u + 내용 4 u)' : '') : '';
  $('asm-lid').textContent = rowId(cur) + (r.sec && r.ends.length > 1 ? ` (끝 ${r.ends.length} · 카탈로그 밖 새 꼴)` : ''); $('asm-lid').title = $('asm-lid').textContent;   // ② = 복사값과 같은 꼴(현빈 261221)
  $('asm-lidNote').textContent = !r.sec && !r.err && r.off ? `모델 밖: 실제 ${r.lines.filter((l) => l.off).map((l) => l.w.length + ' 칸 × ' + u(l.w[0]) + ' u').join(' · ')} → ID 는 가까운 나눔` : ''; $('asm-lidNote').title = $('asm-lidNote').textContent;
  $('asm-skel').innerHTML = out[cur].sk; if (S.kind !== 'sec') presetCtl();
  $('asm-curRow').textContent = `로우 ${cur + 1} / ${ROWS.length}`;
  $('asm-look').innerHTML = out.map((o, i) => `<div class="lrow${i === cur ? ' sel' : ''}${ROWS[i].kind === 'sec' ? ' issec' : ''}" data-row="${i}"><button class="rgrip" data-row="${i}" draggable="false" title="로우 ${i + 1} 고르기" aria-label="로우 ${i + 1} 고르기" aria-pressed="${i === cur}"><i></i></button><div class="look">${o.lk}</div><button class="rcopy" data-copy="${i}" title="이 로우 id 복사: ${esc(rowId(i))}">ID</button>${ROWS.length > 1 ? `<button class="rdel" data-del="${i}" title="로우 지우기">×</button>` : ''}</div>`).join('');
  narrowCheck();   // #asm-look 다 그린 뒤에 잼
  hintName();
}
// 로우 고르기 → 컨트롤러를 그 로우 값으로
let newArm = 0;
/* 절 끝 = i 다음부터 첫 절 로우 앞(없으면 판 끝) · i 가 절 로우 안 아무 로우여도 같은 절 끝 */
const secEnd = (i) => { let b = Math.max(i, 0) + 1; while (b < ROWS.length && ROWS[b].kind !== 'sec') b++; return b; };
const showRow = (i) => ROOT.querySelector(`#asm-look .lrow[data-row="${i}"]`)?.scrollIntoView({ block: 'nearest' });
function selectRow(i) {
  cur = i; S = ROWS[i];
  const isSec = S.kind === 'sec'; ROOT.querySelectorAll('[data-ctl]').forEach((el) => { el.hidden = el.dataset.ctl !== (isSec ? 'sec' : 'row'); });
  endCtl(); if (isSec) { $('asm-secIn').value = S.title; draw(); return; }
  syncSeg('mode', S.mode); syncSeg('label', labSeg());
  $('asm-tiles').hidden = S.mode !== 'pick'; $('asm-numBox').hidden = S.mode !== 'num'; $('asm-labBox').hidden = S.label === 'none';
  $('asm-numIn').value = S.num; $('asm-labIn').value = S.lab; tiles(); draw();
}
// 2단계: 칸(뼈대·실제 꼴 어느 쪽이든) 누름 → 부품 고르기 → 그 칸에 들어감
let pickK = null;
function openPick(el) {
  pickK = el.dataset.k; const m = $('asm-pick'); const [ri, rest] = pickK.split(':'); const isE = rest.startsWith('end'), sj = rest.slice(4), R0 = ROWS[ri]; const cur = rest === 'end' ? R0.endPart : isE ? (R0.ends[sj] || '') : R0.fill[rest];
  const [li, ci] = rest.split('-').map(Number);
  m.innerHTML = `<div class="hint" style="padding:2px 8px 4px">로우 ${+ri + 1} · ${isE ? '끝 칸' + (sj && sj !== 'new' ? ' ' + (+sj + 1) : '') : `${li + 1}줄 ${ci + 1}칸`} · ${isE ? '버튼 종류' : '부품 고르기'}</div>` + (isE ? '' : `<div style="padding:0 8px 6px"><input id="asm-val" class="savename" style="width:100%" spellcheck="false" maxlength="40" aria-label="칸 값 글" placeholder="값 글(비우면 샘플) · 세그 = 글|글 · 색 = 333333 100 · 눈·− = eye·minus" value="${esc((R0.val || {})[rest] || '')}"></div>`)
    + (isE ? END_PARTS.filter((p) => p[0]).map(([id, name, g]) => `<button data-e="${id}" ${cur === id ? 'style="font-weight:600"' : ''}><span class="mi">${endSvg(id)}</span><span>${name}</span><small>${id}</small></button>`).join('') + (R0.kind === 'sec' && R0.ends.length && R0.ends.length < MAXE ? '<hr><button data-eadd="1">＋ 왼쪽에 하나 더<small>제목 칸 1 u 줄어듦</small></button>' : '') + ((R0.kind === 'sec' ? R0.ends.length : R0.endPart) ? '<hr><button data-e="">' + (R0.kind === 'sec' ? '이 버튼 빼기' : '비우기') + '<small></small></button>' : '') : SLOT_PARTS.filter(([key]) => !PICK_HIDE.has(key)).map(([key, name, src, , isNew]) => `<button data-p="${key}" class="${isNew ? 'new' : ''}" title="${esc(name)} · ${esc(src)}" ${cur === key ? 'style="font-weight:600"' : ''}><span class="pnm">${name}</span><small>${src}</small></button>`).join('')
    + (cur ? '<hr><button data-p="">비우기<small></small></button>' : ''));
  const r = el.getBoundingClientRect(); m.style.left = Math.max(4, Math.min(r.left, innerWidth - 300)) + 'px'; m.style.top = (r.bottom + 6) + 'px'; m.hidden = false;
  ROOT.querySelectorAll('.slot.on').forEach((x) => x.classList.remove('on')); ROOT.querySelectorAll(`.slot[data-k="${pickK}"]`).forEach((x) => x.classList.add('on'));
}
document.addEventListener('change', (e) => { if (!live() || e.target.id !== 'asm-val') return; const [ri, rest] = pickK.split(':'), R0 = ROWS[ri], v = e.target.value.trim(); R0.val = R0.val || {}; if (v) R0.val[rest] = v; else delete R0.val[rest]; draw(); });   // 칸 값(지디 261222 ①) · 비우면 샘플
document.addEventListener('click', (e) => { if (!live()) return;
  const ea = e.target.closest('#asm-pick button[data-eadd]'); if (ea) { const [ri, rest] = pickK.split(':'), j = +rest.slice(4); ROWS[ri].ends.splice(j, 0, ''); endCtl(); draw(); openPick(ROOT.querySelector(`#asm-look .slot[data-k="${ri}:end-${j}"]`)); return; }
  const eb = e.target.closest('#asm-pick button[data-e]'); if (eb) { const [ri, rest] = pickK.split(':'); if (ROWS[ri].kind === 'sec') setSecEnd(+ri, rest.slice(4), eb.dataset.e); else setEnd(eb.dataset.e); return; }
  const pb = e.target.closest('#asm-pick button'); if (pb) { const [ri, rest] = pickK.split(':'); if (pb.dataset.p) ROWS[ri].fill[rest] = pb.dataset.p; else delete ROWS[ri].fill[rest]; draw(); return; }
  if (!e.target.closest('#asm-new')) newArm = 0;   // 새 판 두 번 누름 = 바로 잇따라만
  if (e.target.closest('#asm-radd')) { const at = ROWS[cur]?.kind === 'sec' ? secEnd(cur) : cur + 1; ROWS.splice(at, 0, newRow()); selectRow(at); showRow(at); return; }   // 현빈 261222 — 고른 로우 바로 아래(절 머리를 골랐으면 그 절 끝)
  if (e.target.closest('#asm-sadd')) { const at = secEnd(cur); ROWS.splice(at, 0, newSec()); selectRow(at); showRow(at); return; }   // 지금 절 끝 다음(절 없으면 판 끝)
  if (e.target.closest('#asm-new')) { if (ROWS.length > 1 || Object.keys(ROWS[0].fill || {}).length) { if (newArm !== 1) { newArm = 1; toast('새 판 — 한 번 더 누르면 지금 판을 비움(저장 안 한 것은 사라짐)'); return; } } newArm = 0; ROWS.splice(0, ROWS.length, newRow()); $('asm-saveName').value = ''; selectRow(0); toast('새 판 · 빈 로우 1 · 저장 이름 비움'); return; }
  const cp = e.target.closest('.rcopy'); if (cp) { copyText(rowId(+cp.dataset.copy), '로우 ' + (+cp.dataset.copy + 1)); return; }
  const del = e.target.closest('.rdel'); if (del) { ROWS.splice(+del.dataset.del, 1); selectRow(Math.min(cur, ROWS.length - 1)); return; }
  const sl = e.target.closest('.slot');
  if (sl) { e.preventDefault(); const ri = +sl.dataset.k.split(':')[0]; if (ri !== cur) selectRow(ri); openPick(ROOT.querySelector(`.slot[data-k="${sl.dataset.k}"]`)); return; }
  const lr = e.target.closest('.lrow'); if (lr) { if (+lr.dataset.row !== cur) selectRow(+lr.dataset.row); return; }
  if (!e.target.closest('#asm-pick')) { $('asm-pick').hidden = true; ROOT.querySelectorAll('.slot.on').forEach((x) => x.classList.remove('on')); }
});
function seg(id, key, cast = (v) => v) {
  $('asm-' + id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; syncSeg(id, b.dataset.v); S[key] = cast(b.dataset.v);
    if (key === 'label') { const two = S.label === 'top2', L = String(S.lab).split('|'); if (two) { S.label = 'top'; if (L.length < 2) S.lab = `${L[0] || 'Label'}|Label`; if (S.mode === 'pick' && S.tile.split('/')[0].split('*').length < 2) { S.tile = '3*3'; S.fill = {}; } } else if (S.label === 'top' || S.lab === 'Label|Label') S.lab = L[0]; $('asm-labIn').value = S.lab; }
    if (key === 'mode') { $('asm-tiles').hidden = S.mode !== 'pick'; $('asm-numBox').hidden = S.mode !== 'num'; }
    if (key === 'label') { $('asm-labBox').hidden = S.label === 'none'; tiles(); if (S.mode === 'num') { S.num = (S.label === 'short' ? '2|' : '') + S.num.replace(/^2\|/, ''); $('asm-numIn').value = S.num; } }   // 칸 그대로 · 2| 만 붙였다 뗌
    draw(); });
}
// 엔드 버튼 = 버튼 종류만(현빈 261220) · 일반 로우·절 로우 같은 고르개
function setEnd(id) { S.endPart = id; if (S.kind !== 'sec') { S.end = !!id; if (S.mode === 'num') { S.num = S.num.replace(/\+1(~?)$/, '$1') + (id ? '' : ''); $('asm-numIn').value = S.num; } } endCtl(); draw(); }
/* 복사·저장·② 표시 ID(현빈 261221 GO) — 한 로우 한 줄: «부품핸들@판 · 구조 코드 · 쉬운 말 구조 · 칸 줄.칸=부품 ID … · 끝=…»
 * 핸들 = 구조(PARTS) + 칸 부품으로 가름(같은 구조 둘: 2|3*1 슬라이더 = pat-l-slider) · 없으면 «새 꼴» · 칸 부품 ID = 카탈로그 ID(있으면 @main) · 아이콘 = 세트:열쇠(SVG 이름) · 빈칸 _ */
const SLOT_ID = { num: 'ctrl-number@main', color: 'ctrl-color@main', check: 'ctrl-check@main', btn: 'ctrl-button@main', sbtn: 'ctrl-special-btn@main', seg: 'ctrl-seg@main', select: 'ctrl-select@main', text: 'ctrl-text@main', slider: 'ctrl-slider@main', img: 'ctrl-img-pick@main', rot: 'ctrl-rot@main', numx: 'ctrl-number:x@main', numy: 'ctrl-number:y@main', numw: 'ctrl-number:w@main', numh: 'ctrl-number:h@main', salign: 'ctrl-seg-align@main', lalign: 'ctrl-layout-align@main', edge: 'ctrl-edge@main', chips: 'ctrl-scope-chips@main', gif: 'head-gif-btn@main', chev: 'end-slot-chevron@main', font: 'ctrl-font@main', ibtn: 'ctrl-icon-btn@main', fxcard: 'ctrl-fx-card@main', tsize: 'ctrl-size-combo@main', ltext: 'ctrl-label-text@main', file: 'ctrl-file@main', rotbtns: 'ctrl-rot-btns@main', joinbtns: 'ctrl-join-btns@main', labelpos: 'ctrl-label-pos@main', export: 'ctrl-export-btn@main', badge: 'ctrl-count-badge@main', recos: 'ctrl-tag-recos@main', preset: 'ctrl-preset-chip@main', bius: 'ctrl-style-btns@main', count: 'ctrl-count@main', gradbar: 'ctrl-grad-bar@main', ipick: 'ctrl-icon-pick@main', fillrow: 'pat-a-fill@main', area: 'ctrl-textarea@main', numn: 'ctrl-number:plain@main', cvar: 'ctrl-color-var-chips@main', gpick: 'ctrl-grid-picker@main', disc: 'head-disclosure@main' };   // 칸 부품 아홉 다 카탈로그 부품(현빈 261221)
const slotId = (v) => (!v ? '_' : v.startsWith('ico:') ? v.slice(4) : SLOT_ID[v] || v);
function handleOf(lid, R) {
  if (lid === '2|3*1' && R.fill['0-0'] === 'slider') return 'pat-l-slider@main';
  const p = PARTS[lid]; if (!p || !p.startsWith('pat-')) return '새 꼴';
  const id = p.split(/[ (]/)[0]; return id + (/dev1/.test(p) || DEV_ONLY.has(id) ? '@dev1' : '@main'); }
const DEV_ONLY = new Set(['pat-b-31', 'pat-b-13', 'pat-b-211', 'pat-b-121', 'pat-b-112', 'pat-b-22x2', 'pat-b-1111x2']);   // 카탈로그 «제안»(앱에 아직 없음) = dev1 판
// 붙인 새 ID 한 줄 → 구조 + 칸 부품 + 끝 + 라벨(«a 를 {이 줄}로» 되돌려 넣기) · 모르는 부품 ID 는 빈칸으로 둠
const fillOf = (x) => { if (x === '_') return null; const k = Object.keys(SLOT_ID).find((y) => SLOT_ID[y] === x); if (k) return k; if (PART[x]) return x; const [st, key] = x.split(':'); return ICON_SETS[st]?.keys.includes(key) ? `ico:${st}:${key}` : null; };
function applyLine(v) {
  S.num = layoutPart(v); S.fill = {}; S.val = {}; const cnt = [];
  for (const m of v.matchAll(/(\d+)\.(\d+)=([^\s«]+)(?:«([^»]*)»)?/g)) { cnt[m[1] - 1] = Math.max(cnt[m[1] - 1] || 0, +m[2]); const f = fillOf(m[3]), k = (m[1] - 1) + '-' + (m[2] - 1); if (f) S.fill[k] = f; if (f && m[4] != null) S.val[k] = m[4]; }   // 칸 값 «…» 도 읽음(lineToRow 와 같은 규칙 · 261222 워커가 찾은 빈 칸 버그)
  if (S.num.endsWith('~') && cnt.length) S.num = (S.num.startsWith('2|') ? '2|' : '') + cnt.map((c) => Array(c).fill(1).join('*')).join('/') + (/\+1~$/.test(S.num) ? '+1' : '');   // 모델 밖 = 같은 칸 N 개 · 구조 코드는 가까운 나눔이라 칸 수로 되살림
  const lk = Object.keys(LABEL_KO).find((k) => v.includes(LABEL_KO[k])); if (lk && lk !== S.label) { S.label = lk; syncSeg('label', lk); $('asm-labBox').hidden = lk === 'none'; tiles(); }
  const lt = v.match(/라벨 «([^»]*)»/); if (lt) { S.lab = lt[1]; $('asm-labIn').value = S.lab; syncSeg('label', labSeg()); }
  const e = v.match(/끝=([\w-]+)@main/); S.endPart = e && (ENDP[e[1]] || END_HTML[e[1]]) ? e[1] : ''; S.end = !!S.endPart || /\+1~?( |$)/.test(S.num); endCtl(); }
const LABEL_KO = { short: '짧은 라벨', top: '줄 위 라벨', none: '라벨 없음' };
/* SVG 단추 칸 폭 문(현빈 261221 «레이아웃 따라 깨짐») — 그림 14px + 안쪽 4×2 = 22px 밑이면 그 로우에 표지 + 고른 로우면 경고 글 */
const ICON_CELL_MIN = 22;
function narrowCheck() {
  ROOT.querySelectorAll('#asm-look .lrow').forEach((row) => { const w = [...row.querySelectorAll('.slot .icob')].map((b) => b.getBoundingClientRect().width).filter((x) => x > 0);
    const bad = w.length && Math.min(...w) < ICON_CELL_MIN; row.classList.toggle('narrow', !!bad); row.title = bad ? `SVG 단추 칸 ${Math.round(Math.min(...w))}px < ${ICON_CELL_MIN}px — 그림이 잘림 · 줄 위 라벨 · 라벨 없음 · 두 줄로` : ''; });
  const sel = ROOT.querySelector('#asm-look .lrow.sel.narrow'); if (sel) $('asm-lidNote').textContent = '⚠ ' + sel.title + ($('asm-lidNote').textContent ? ' · ' + $('asm-lidNote').textContent : ''); }
function rowId(i) { return rowIdOf(ROWS[i], i); }
function rowIdOf(R, i) { const o = rowRender(R, i);
  if (R.kind === 'sec') { const E = (R.ends || []).filter(Boolean); return `절 «${R.title || ''}»${E.length ? ' · 끝=' + E.map((x) => x + '@main').join(',') : ''}`; }
  if (o.r.err) return '—';
  const L = o.r.lines, lab = LABEL_KO[R.label] + (R.label === 'none' ? '' : ` «${R.lab || ''}»`);
  const shape = L.length === 1 ? `${L[0].w.filter(Boolean).length}칸` : `${L.length}줄(${L.map((l) => l.w.filter(Boolean).length).join('·')}칸)`;
  const cells = L.flatMap((l, li) => l.w.map((n, ci) => { const k = li + '-' + ci, val = (R.val || {})[k]; return n ? `${li + 1}.${ci + 1}=${slotId(R.fill[k])}${val && R.fill[k] ? `«${val}»` : ''}` : null; }).filter(Boolean));
  const end = R.end ? ' · 끝=' + (R.endPart ? R.endPart + '@main' : '_') : '';
  return `${handleOf(lidOf(o.r, o.short, false), R)} · ${lidOf(o.r, o.short, R.end)} · ${lab} + ${shape}${o.r.off ? ' · 모델 밖' : ''} · 칸 ${cells.join(' ')}${end}`; }
const allIds = () => ROWS.map((_, i) => rowId(i)).join('\n');
function copyText(t, what) {   // http(보안 아님) 자리라 navigator.clipboard 없을 수 있음 → textarea 로 갈음
  const done = () => { $('asm-toast').textContent = `복사됨 · ${what}: ${t.replace(/\n/g, ' ⏎ ')}`; };
  if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(t).then(done, () => fallback());
  fallback(); function fallback() { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); ok ? done() : ($('asm-toast').textContent = '복사 못 함 — 이 글을 직접 고르세요: ' + t); } }
// 엔드 종류 고르개 = 진짜 앱 단추를 그대로 보여 주고 고름(현빈 261221 «실제 svg 보며») · 이름 = 아래 작은 글 · 단추는 누름 막고 바깥 칸이 고름
const endName = (name) => name.replace(/\s*\(.*$/, '');
const endChoices = (curId, withNone, j) => END_PARTS.filter((p) => withNone || p[0]).map(([id, name]) => `<span class="endopt" role="radio" tabindex="0" data-v="${id}"${j == null ? '' : ` data-j="${j}"`} aria-checked="${curId === id}" title="${id ? name + ' · ' + id + '@main' : '없음'}">${id ? END_HTML[id]() : '<span class="endnone">—</span>'}<small>${id ? endName(name) : '없음'}</small></span>`).join('');
// 버튼 프리셋(현빈 261221 «자주 쓰는 svg 세트») — 그림 = 부품탭 «아이콘» 갈래(icons.js 표 → 앱 상수) 하나만 읽음(① 단일 원천) · 칸 값 = «ico:아이콘ID:열쇠»
const iconOf = (id, key) => iconSvg(A, id, key);
const all = (id) => ICON_SETS[id].keys.map((k) => [id, k]);
const PRESETS = [
  ['text-align', 'align', '글 정렬 좌·중·우', all('icon-align-text')],
  ['obj-h', 'align', '가로 정렬 좌·중·우', all('icon-align-h')],
  ['obj-v', 'align', '세로 정렬 위·가운데·아래', all('icon-align-v')],
  ['obj-hv', 'align', '가로·세로 정렬 여섯(Layout 정렬 꼴)', [...all('icon-align-h'), ...all('icon-align-v')]],
  ['edges', 'edge', '변 위·오른·아래·왼', ['top', 'right', 'bottom', 'left'].map((k) => ['icon-border', k])],
  ['edges8', 'edge', '변 8(ctrl-edge 기준 · 사방·없음·안쪽 둘·넷)', all('icon-border')],
  ['eye', 'act', '보임·숨김', all('icon-eye')],
  ['plusminus', 'act', '더하기·빼기', all('icon-plus-minus')],
  ['order', 'act', '위로·아래로', all('icon-order')] ];
const PS_GROUPS = [['align', '정렬'], ['edge', '변 · 테두리'], ['act', '켬끔 · 더하기 · 순서'], ['all', '모두']];   // 현빈 261221 «그룹별 드롭다운»
let PS_GROUP = 'align';
const icoBtn = (set, key) => `<button type="button" class="prop-align-btn icob" title="${esc(key)}" aria-label="${esc(key)}">${iconOf(set, key)}</button>`;
const partOf = (v) => { if (!v || !v.startsWith('ico:')) return PART[v]; const [, id, key, on] = v.split(':'); if (!ICON_SETS[id]) return undefined; return [v, key, `${id} · ${iconSrc(id)}`, () => (on ? icoBtn(id, key).replace('prop-align-btn icob"', 'prop-align-btn icob active" aria-pressed="true"') : icoBtn(id, key))]; };   /* «ico:세트:열쇠:on» = 눌린 꼴(앱 .active) */
// 적용 줄(현빈 261221 «2번째 줄에만») — 여러 줄 로우면 «로우 전체 / N줄» 고름 · 다른 줄 칸·부품은 그대로
let PS_LINE = 'all';
const curBody = () => (S.mode === 'pick' ? S.tile : parse(S.num).body) || '';
function presetCtl() { const n = S.kind === 'sec' ? 1 : curBody().split('/').length; if (PS_LINE !== 'all' && +PS_LINE >= n) PS_LINE = 'all';
  const sel = n > 1 ? `<div class="psline"><span class="hint">넣을 자리</span><div class="seg" id="asm-psLine">${['all', ...[...Array(n).keys()].map(String)].map((v) => `<button type="button" data-v="${v}" aria-pressed="${PS_LINE === v}">${v === 'all' ? '로우 전체' : (+v + 1) + '줄'}</button>`).join('')}</div></div>` : '';
  $('asm-presets').innerHTML = `<div class="psline"><span class="hint">그룹</span><select class="prop-select" id="asm-psGroup" aria-label="프리셋 그룹" style="width:auto">${PS_GROUPS.map(([v, t]) => `<option value="${v}" ${PS_GROUP === v ? 'selected' : ''}>${t} (${v === 'all' ? PRESETS.length : PRESETS.filter((x) => x[1] === v).length})</option>`).join('')}</select></div>` + sel + PRESETS.filter((x) => PS_GROUP === 'all' || x[1] === PS_GROUP).map(([id, , name, ic]) => `<button type="button" class="preset" data-ps="${id}" title="${esc(name)} · ${ic.length} 칸"><span class="pstrip">${ic.map(([st, k]) => `<i>${iconOf(st, k)}</i>`).join('')}</span><small>${esc(name)}</small></button>`).join(''); }
function applyPreset(id) { const ps = PRESETS.find((x) => x[0] === id); if (!ps || S.kind === 'sec') return; const ic = ps[3];
  const L = curBody().split('/'), seg = ic.map(() => '1').join('*'), k = PS_LINE === 'all' || L.length < 2 ? -1 : +PS_LINE;
  if (k < 0) { S.tile = seg; S.fill = {}; } else { L[k] = seg; S.tile = L.join('/'); Object.keys(S.fill).filter((x) => x.startsWith(k + '-')).forEach((x) => delete S.fill[x]); }
  S.mode = 'pick'; ic.forEach(([st, key], ci) => { S.fill[(k < 0 ? 0 : k) + '-' + ci] = `ico:${st}:${key}`; });
  selectRow(cur); $('asm-toast').textContent = `프리셋 · ${ps[2]} → 로우 ${cur + 1}${k < 0 ? '' : ' · ' + (k + 1) + '줄'}`; }
function setSecEnd(ri, j, id) { const E = ROWS[ri].ends; if (j === 'new') { if (id) E.push(id); } else if (id) E[+j] = id; else E.splice(+j, 1); endCtl(); draw(); }
function secEndCtl() { if (S.kind !== 'sec') return; const E = S.ends, n = E.length;
  $('asm-secEnds').innerHTML = E.map((id, j) => `<div class="seRow"><b>${j + 1}</b><span class="endch" role="radiogroup" aria-label="엔드 버튼 ${j + 1} 종류">${endChoices(id, false, j)}</span><button type="button" data-mv="-1" data-j="${j}" title="왼쪽으로" ${j ? '' : 'disabled'}>←</button><button type="button" data-mv="1" data-j="${j}" title="오른쪽으로" ${j < n - 1 ? '' : 'disabled'}>→</button><button type="button" data-rm="${j}" title="빼기">×</button></div>`).join('');
  $('asm-secEndAdd').disabled = n >= MAXE;
  $('asm-secEndHint').textContent = `${n} / ${MAXE} · 오른쪽 끝 = 끝 칸(1 u) · 둘째부터 왼쪽으로 1 u씩 제목 칸에서 뗌(제목 ≥ 2 u) · 카탈로그는 끝 칸 단추 하나(+1)뿐 → 둘 이상 = 새 꼴(OK 뒤 카탈로그 규칙 덧)`; }
function endCtl() { secEndCtl();
  $('asm-endSel').innerHTML = endChoices(S.endPart, true);
  $('asm-endId').value = S.endPart ? S.endPart + '@main' : ''; $('asm-endId').removeAttribute('aria-invalid');
}
// 핸들 끌기 = 로우 순서 바꾸기(포인터 · 놓일 자리 파란 선)
let drag = null;
document.addEventListener('pointerdown', (e) => { if (!live()) return; const g = e.target.closest('.rgrip'); if (!g) return; e.preventDefault();
  drag = { from: +g.dataset.row, to: +g.dataset.row, moved: false, y0: e.clientY }; g.setPointerCapture(e.pointerId); });
document.addEventListener('pointermove', (e) => { if (!live()) return; if (!drag) return; if (Math.abs(e.clientY - drag.y0) > 3) drag.moved = true; if (!drag.moved) return;
  const rows = [...ROOT.querySelectorAll('.lrow')]; let to = rows.length;
  for (let i = 0; i < rows.length; i++) { const r = rows[i].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { to = i; break; } }
  drag.to = to; rows.forEach((r, i) => { r.classList.toggle('dropb', i === to); r.classList.toggle('dropa', to === rows.length && i === rows.length - 1); r.classList.toggle('dragging', i === drag.from); }); });
document.addEventListener('pointerup', () => { if (!live()) return; if (!drag) return; const d = drag; drag = null;
  ROOT.querySelectorAll('.lrow').forEach((r) => r.classList.remove('dropb', 'dropa', 'dragging'));
  if (!d.moved) { selectRow(d.from); return; }
  let to = d.to > d.from ? d.to - 1 : d.to; if (to === d.from) return;
  const [m] = ROWS.splice(d.from, 1); ROWS.splice(to, 0, m); selectRow(to); });

// 셀프 체크(카탈로그 ID · 라벨 바꿔도 칸 개수 그대로)
const L = (src, short, end = false) => { const r = build(parse(src).body, short); return r.err ? 'ERR' : lidOf(r, short, end); };
const cnt = (src, short) => build(parse(src).body, short).lines.map((l) => l.w.length).join('/');
console.assert(L('1*1*1*1', true) === '2|1*1*1*1');
console.assert(L('1*1*1', true) === '2|1*1*1*1~');        // 단추 셋 = pat-l-seg
console.assert(L('1*1*1*1*1', true) === '2|1*1*1*1~');   // 단추 다섯 = pat-l-seg
console.assert(L('3*3', false, true) === '3*3+1');
console.assert(L('1*1', true) === '2|2*2' && L('1*1', false) === '3*3');   // 50:50 = 둘 그대로
console.assert(L('1*1*1/1*1*1/1*1*1', true) === '2|1*1*1*1/1*1*1*1/1*1*1*1~');   // pat-b-3x3
console.assert(L('3*1*1*1', true) === '2|2*2~' && L('3*1*1*1', false) === '3*1*1*1');   // 카탈로그 nearOf 실측 [2,2]
console.assert(L('1*2*1', false) === '2*3*1~');
console.assert(END_PARTS.filter((p) => p[0]).every((p) => END_HTML[p[0]]));   // 메뉴 끝 칸마다 앱 마크업 있음(옛 «넷» 셈 걷음 — 뒤 Object.assign 로 22 개 · 261227)
console.assert(secT(0) === 7 && secT(1) === 7 && secT(3) === 5 && secT(MAXE) === 3 && 7 - MAXE >= 2);   // 절 엔드 여럿: 제목 ≥ 2 u
console.assert(L('2*1', true) === '2|3*1~' && L('2*1', false) === '4*2');
for (const t of TILES) console.assert(cnt(t, true) === cnt(t, false), 'count ' + t);

function bind() {
  $('asm-tiles').addEventListener('click', (e) => { const b = e.target.closest('.tile'); if (!b) return; S.tile = b.dataset.v; syncSeg('tiles', S.tile); draw(); });
  seg('mode', 'mode'); seg('label', 'label');
  $('asm-showNum').addEventListener('change', (e) => { $('asm-skel').classList.toggle('nonum', !e.target.checked); });
  $('asm-secEndAdd').addEventListener('click', () => { if (S.ends.length < MAXE) { S.ends.push(END_PARTS[1][0]); endCtl(); draw(); } });
  $('asm-secEnds').addEventListener('change', (e) => { const sel = e.target.closest('select[data-j]'); if (sel && sel.value) { S.ends[+sel.dataset.j] = sel.value; endCtl(); draw(); } });
  $('asm-secEnds').addEventListener('click', (e) => { const o = e.target.closest('.endopt'); if (o) { S.ends[+o.dataset.j] = o.dataset.v; endCtl(); draw(); return; } const b = e.target.closest('button'); if (!b) return; const E = S.ends;
    if (b.dataset.rm != null) E.splice(+b.dataset.rm, 1); else { const j = +b.dataset.j, k = j + +b.dataset.mv; [E[j], E[k]] = [E[k], E[j]]; } endCtl(); draw(); });
  $('asm-endSel').addEventListener('click', (e) => { const o = e.target.closest('.endopt'); if (o) setEnd(o.dataset.v); });
  for (const box of [$('asm-endSel'), $('asm-secEnds')]) box.addEventListener('keydown', (e) => { const o = e.target.closest('.endopt'); if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); o.click(); } });
  $('asm-endId').addEventListener('input', (e) => { const id = e.target.value.trim().replace(/@main$/, '');
    if (!id || ENDP[id]) { e.target.removeAttribute('aria-invalid'); S.endPart = id; if (S.kind !== 'sec') S.end = !!id; $('asm-endSel').querySelectorAll('.endopt').forEach((o) => o.setAttribute('aria-checked', String(o.dataset.v === id))); draw(); } else e.target.setAttribute('aria-invalid', 'true'); });
  $('asm-secIn').addEventListener('input', (e) => { S.title = e.target.value; draw(); });
  $('asm-labIn').addEventListener('input', (e) => { S.lab = e.target.value; syncSeg('label', labSeg()); draw(); });
  $('asm-numIn').addEventListener('input', (e) => { const v = e.target.value, m = molOf(v); if (m) { applyLine(m); e.target.value = S.num; toast(`분자 ${v.trim()} 넣음 → ${S.num}`); } else if (v.includes(' · ')) { applyLine(v); e.target.value = S.num; } else S.num = v; draw(); });   // 분자 ID 만 쳐도 통째로
  presetCtl(); $('asm-presets').addEventListener('click', (e) => { const l = e.target.closest('#asm-psLine button'); if (l) { PS_LINE = l.dataset.v; presetCtl(); return; } const b = e.target.closest('.preset'); if (b) applyPreset(b.dataset.ps); });
  $('asm-presets').addEventListener('change', (e) => { if (e.target.id === 'asm-psGroup') { PS_GROUP = e.target.value; presetCtl(); } });
  $('asm-copyAll').addEventListener('click', () => copyText(allIds(), '전체 ' + ROWS.length + '줄'));
  $('asm-showId').addEventListener('change', (e) => { $('asm-look').classList.toggle('noid', !e.target.checked); narrowCheck(); });   // ① 기본 끔 · 칸 title 엔 늘 ID
  $('asm-saveSec').addEventListener('click', () => saveLayout(true)); $('asm-pub').addEventListener('click', pubSection); secKeys();
  $('asm-save').addEventListener('click', () => saveLayout(false)); $('asm-load').addEventListener('click', loadLayout); listLayouts();
}
// 저장·불러오기(현빈 261221 ② · 아이맥 내부 서버) — 한 장 = 로우 전부 + 전체 id 글 · 서버가 이름·크기 검사 · 덮을 때 옛 판 history 에 쌓음
const API = 'api/layouts', NAME_OK = /^(?![.\s])[^\/\\:*?"<>|\x00-\x1f]{1,64}(?<!\s)$/u;   // serve.cjs NAME 과 같은 규칙
const toast = (t) => { if (live()) $('asm-toast').textContent = t; };
async function listLayouts(pick) {
  const sel = $('asm-loadSel'); let list;
  try { const r = await fetch(API, { cache: 'no-store' }); if (!r.ok) throw 0; list = await r.json(); } catch { if (!live()) return; sel.innerHTML = '<option value="">서버 저장 없음</option>'; ['asm-save', 'asm-load', 'asm-saveName', 'asm-loadSel'].forEach((id) => { $(id).disabled = true; }); return; }
  if (!live()) return;
  sel.innerHTML = list.length ? list.map((x) => `<option value="${esc(x.name)}">${esc(x.name)} · ${x.rows}줄 · ${x.mtime.slice(5, 16).replace('T', ' ')}</option>`).join('') : '<option value="">저장 없음</option>';
  if (pick) sel.value = pick; $('asm-load').disabled = !list.length;
}
/* 저장 이름 추천(현빈 261222) — «첫 절 이름(없으면 판) · N줄 · 월-일 시분»(: 은 파일 이름에 못 써서 0130 꼴) · 이 절만 = 그 절 이름 · 칸이 비면 회색 추천 글로 보이고, 빈 채 저장하면 그 이름으로 */
const suggestName = (sec, rg = sec ? secRange(cur) : [0, ROWS.length]) => { const rows = ROWS.slice(...(rg || [0, ROWS.length])), t = rows.find((r) => r.kind === 'sec')?.title?.trim(), d = new Date(), p2 = (n) => String(n).padStart(2, '0');
  return `${t || '판'} · ${rows.length}줄 · ${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}${p2(d.getMinutes())}`.slice(0, 64); };
const hintName = () => { if (live() && $('asm-saveName')) $('asm-saveName').placeholder = '이름(비우면 «' + suggestName(false) + '»)'; };
// ④ 절 범위 = 고른 로우 위쪽 가까운 절 로우부터 다음 절 로우 앞까지(절 로우 없으면 null)
const secRange = (i) => { let a = i; while (a >= 0 && ROWS[a].kind !== 'sec') a--; if (a < 0) return null; let b = a + 1; while (b < ROWS.length && ROWS[b].kind !== 'sec') b++; return [a, b]; };
async function saveLayout(sec) {
  const rg = sec ? secRange(cur) : [0, ROWS.length]; if (!rg) return toast('절 로우(또는 그 아래 로우)를 먼저 고르세요');
  if (!$('asm-saveName').value.trim()) $('asm-saveName').value = suggestName(sec, rg);   // 비었으면 추천 이름을 그대로 씀(보이게 채움)
  const name = $('asm-saveName').value.trim(); if (!NAME_OK.test(name)) return toast('이름 64자까지 · / \\ : * ? " < > | 와 앞 점은 못 씀');
  if ([...$('asm-loadSel').options].some((o) => o.value === name) && !confirmOver(name)) return;
  const rows = ROWS.slice(...rg), ids = rows.map((_, k) => rowId(rg[0] + k)).join('\n');
  try { const r = await fetch(`${API}/${encodeURIComponent(name)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows, ids }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); toast(`저장됨: ${name} · ${sec ? '절 «' + ROWS[rg[0]].title + '» ' : ''}${rows.length}줄`); listLayouts(name); } catch (e) { toast('저장 못 함: ' + (e.message || '서버')); }
}
// 같은 이름 = 두 번 눌러야 덮음(브라우저 confirm 창 0) · 옛 판은 서버 history 에 남음
let overArm = '';
function confirmOver(name) { if (overArm === name) { overArm = ''; return true; } overArm = name; toast(`«${name}» 있음 — 한 번 더 누르면 덮음(옛 판은 서버 기록에 남음)`); return false; }
/* 라벨 낱말(현빈 261222 «한/영 · 짧은 꼴 = 변수») — 절 문서 lab·title 에 «@lbl-…» 면 사전(labels.json)에서 지금 언어 글 · 짧은 라벨이면 짧은 꼴 먼저 · 사전에 없으면 글 그대로 */
export const LBL = { dict: {}, lang: 'en' };
export function setLabels(dict, lang) { LBL.dict = dict || {}; if (lang) LBL.lang = lang; }
export const labText = (t, short = false) => String(t ?? '').replace(/@(lbl-[a-z0-9-]+)/g, (w, id) => { const e = LBL.dict[id]; if (!e) return w;   // 글 속 낱말 변수 다(«@lbl-size · @lbl-gap» 같은 한 라벨 두 낱말도)
  const ko = LBL.lang === 'ko', s = short && (ko ? e.short_ko : e.short_en); return s || (ko ? e.ko || e.ko_suggest || e.en : e.en); });
/* 앱 함수 출력 안 라벨 글(앱이 영어로 박음) = 한글일 때 사전 영어 → 한글(카탈로그 보기만 · 앱 손 0) — span·label·b 안 글이 사전 영어와 똑같을 때만 */
export const koAppText = (html) => { if (LBL.lang !== 'ko') return html; const M = {}; Object.values(LBL.dict).forEach((e) => { if (e.en && (e.ko || e.ko_suggest)) M[e.en] = e.ko || e.ko_suggest; });
  return String(html).replace(/(<(span|label|b)\b[^>]*>)([^<>]{1,40})(<\/\2>)/g, (m, o, tag, t, c) => (M[t.trim()] ? o + M[t.trim()] + c : m)); };
/* 짧은 꼴 = label 'short' + 칸 있는 'top' 줄(앱 라벨 칸 같은 48px · 지디 261227 (가)) — 라벨만 줄(num '_' · toplab labonly)·sub 머리·모듈 줄 빼고 */
const lblRow = (r) => (!r ? r : { ...r, ...(typeof r.lab === 'string' && /^@lbl-[a-z0-9-]+$/.test(r.lab) && LBL.dict[r.lab.slice(1)]?.tip && { tip: LBL.dict[r.lab.slice(1)].tip }),   /* tip = 라벨 title 뜻 풀이(labels.json · 62 «Header size» → «Header text size» · 탑-b u403ks) */
  ...(typeof r.lab === 'string' && r.lab.includes('@') && { lab: labText(r.lab, !r.full && (r.label === 'short' || (r.label === 'top' && !r.sub && !r.mod && r.num !== '_'))) }), ...(typeof r.title === 'string' && r.title.startsWith('@') && { title: labText(r.title) }),
  ...(r.val && Object.values(r.val).some((v) => String(v).includes('@lbl-')) && { val: Object.fromEntries(Object.entries(r.val).map(([k, v]) => [k, String(v).includes('@lbl-') ? labText(v) : v])) }) });   // 칸 값(체크 글 «@lbl-clip-content|on» 등)도 한/영
const normRow = (x) => lblRow(x.full ? { ...normRow0(x), full: true } : normRow0(x));   /* 줄 full:true = 이름표 온 글(짧은 꼴 안 씀 · 현빈 «글 줄임 ⛔» · 30 시안) */
const normRow0 = (x) => { if (x.mol && (MOLS[x.mol] || MOL_ALIAS[x.mol])) { const al = MOL_ALIAS[x.mol], id = MOLS[x.mol] ? x.mol : al.id;   // 중립 분자(파일럿) · 옛 ID = 별명(그 옛 라벨이 기본)
    const sl = x.shortLab && (x.label || al?.label) === 'short';   /* shortLab = 짧은 라벨일 때 칸 둘을 라벨 하나 한 줄로(쪼개지 않음 · 현빈 261223 Typography 간격 «pat-b-22») */
    const r = molRow(id, x.label || al?.label || 'none', sl ? x.shortLab : (x.lab ?? al?.lab), { ...(MOLS[x.mol] ? {} : al?.val || {}), ...(x.val || {}) }, typeof x.end === 'string' ? x.end : undefined); if (r) return { ...r, ...(sl && { one: true }), ...(x.end2 && { end2: x.end2 }) }; }   /* end2 = 둘째 끝 칸 그대로 넘김(A2) */
  if (x.mol && MOL_SPEC[x.mol]) { const R = lineToRow(MOL_SPEC[x.mol]);   // 분자 임포트 줄(현빈 261222 차례 ③) = 분자 ID + 덮어쓰기(라벨 글 · 라벨 모드 none↔top · 칸 값) — 분자를 고치면 그 분자를 쓰는 절이 다 따라옴
    return { ...R, ...(x.lab != null && { lab: x.lab }), ...(x.label && ['none', 'top'].includes(x.label) && R.label !== 'short' && { label: x.label }), val: { ...(R.val || {}), ...(x.val || {}) }, mol: x.mol }; }
  return { ...(x.kind === 'sec' ? newSec() : newRow()), ...x, fill: { ...(x.fill || {}) }, val: { ...(x.val || {}) }, ...(x.kind === 'sec' && { ends: [...(x.ends || [])] }) }; };
/* 8910 파일럿(현빈 261222 B GO) — 절로 올리기: 고른 절 → serve /api/sections/<id> → catalog/sections/<id>.json · 8910 = embed.js drawSection(el, id) */
const SID = /^section-[a-zA-Z0-9-]+@[a-z0-9]{1,16}$/;   // serve.cjs SID 와 같은 규칙
function secKeys() { const s = $('asm-secKey'); if (!s || s.options.length) return; s.innerHTML = (A.SECTION_ORDER || []).map((k) => `<option value="${k}">${k}</option>`).join(''); }
async function pubSection() {
  const rg = secRange(cur); if (!rg) return toast('절 로우(또는 그 아래 로우)를 먼저 고르세요');
  const id = `section-${$('asm-secKey').value}@${$('asm-secVer').value.trim()}`; if (!SID.test(id)) return toast('판 = 영어 소문자·숫자 16자까지(main · dev1 …)');
  const have = await fetch(`sections/${id}.json`, { method: 'HEAD', cache: 'no-store' }).then((r) => r.ok, () => false);
  if (have && !confirmOver(id)) return;
  const rows = ROWS.slice(...rg), ids = rows.map((_, k) => rowId(rg[0] + k)).join('\n');
  try { const r = await fetch(`api/sections/${encodeURIComponent(id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows, ids }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); toast(`절로 올림: ${id} · ${rows.length}줄${have ? ' (옛 판은 서버 기록에)' : ''}`); } catch (e) { toast('절로 못 올림: ' + (e.message || '서버')); }
}
async function loadLayout() {
  const name = $('asm-loadSel').value; if (!name) return;
  try { const r = await fetch(`${API}/${encodeURIComponent(name)}`, { cache: 'no-store' }); const j = await r.json(); if (!r.ok) throw new Error(j.error);
    if (!Array.isArray(j.rows) || !j.rows.length || !j.rows.every((x) => x && typeof x === 'object')) throw new Error('꼴 틀림');
    const add = j.rows.map(normRow), app = $('asm-append').checked, at = app ? ROWS.length : 0;
    ROWS.splice(at, app ? 0 : ROWS.length, ...add);   // ④ 덧붙이기 = 판 끝에 · 아니면 통째 바꿈
    if (!app) $('asm-saveName').value = name; selectRow(at); toast(`${app ? '덧붙임' : '불러옴'}: ${name} · ${add.length}줄${app ? ` → 판 ${ROWS.length}줄` : ''}`); } catch (e) { toast('불러오기 못 함: ' + (e.message || '서버')); }
}
/* 원자 탭(카탈로그)이 조립 칸 그림을 그대로 빌림 — 한 원천 · key = 칸 종류 · n 칸 모두 같은 원자 · end = 끝 칸 부품 */
export const ATOM_KEY = Object.fromEntries(Object.entries(SLOT_ID).map(([k, v]) => [v, k]));
/* 원자 꽂기(현빈 261222 «남은 원자 후보 하네스») — atomsx/<id>.js 하나 = 원자 하나 · 칸 부품·원자 ID 표에 더함(조립탭 칸 메뉴·분자·모듈이 key 로 씀) */
export function addSlotParts(list) { list.forEach((a) => { const p = [a.key, a.name, `${a.id} · ${a.cls || ''}`, (v) => a.draw(A, v)]; PART[a.key] = p; SLOT_PARTS.push(p); SLOT_ID[a.key] = `${a.id}@main`; ATOM_KEY[`${a.id}@main`] = a.key; }); }
export const SEC_TITLE = newSec().title;   // 절 로우 새로 만들 때 제목 글(원자 탭 머리 자리도 같은 글)
export const asmEnds = () => Object.keys(END_HTML);
export const addEnd = (id, fn, name) => { if (!END_HTML[id]) END_HTML[id] = fn; if (name && !ENDP[id]) { const p = [id, name, '']; END_PARTS.push(p); ENDP[id] = p; } };   // name 주면 조립탭 끝 칸 메뉴에도(A1 · 현빈 261222 «엔드슬롯 더»)   // 원자 탭 그림용 끝 버튼(조립 끝 칸 메뉴 END_PARTS 엔 안 넣음)
const atomR = ({ key = '', label = 'none', n = 1, end = '', lab = 'Label', tile = '', fill = null, val = '' }) => ({ ...newRow(), mode: 'pick', tile: tile || Array(n).fill(1).join('*'), label, lab, fill: fill ? { ...fill } : key ? Object.fromEntries([...Array(n).keys()].map((c) => ['0-' + c, key])) : {}, val: val ? Object.fromEntries([...Array(n).keys()].map((c) => ['0-' + c, val])) : {}, end: !!end, endPart: end });   // val = 합친 꼴 상태(현빈 261222 ㉰)   // tile·fill = 원자가 모드마다 다른 꼴일 때(정렬 짧은 라벨 = 2줄 3·3)
export function atomRow(app, o) { A = A || app; return `<div class="look">${rowRender(atomR(o), 'a').lk}</div>`; }
/* 원자 복사값 = 그 라벨 모드로 1칸 로우를 만든 조립탭 로우 ID 그대로(현빈 261221 ③) — 부품 ID 는 하나(칸 1.1=ctrl-text@main) · 라벨 모드는 로우 속성(«짧은 라벨 «Label»» 등) · 조립탭 붙여넣기로 되살아남 */
/* 로우 ID 한 줄 → 로우 객체(조립 판 S 손 0 · applyLine 과 같은 읽기) — 분자 시범이 같은 줄로 그림 */
function lineToRow(v) { const R = { ...newRow(), mode: 'num', num: layoutPart(v), fill: {} }, cnt = [];
  R.val = {}; for (const m of v.matchAll(/(\d+)\.(\d+)=([^\s«]+)(?:«([^»]*)»)?/g)) { cnt[m[1] - 1] = Math.max(cnt[m[1] - 1] || 0, +m[2]); const f = fillOf(m[3]), k = (m[1] - 1) + '-' + (m[2] - 1); if (f) R.fill[k] = f; if (f && m[4] != null) R.val[k] = m[4]; }   // 칸 값 «…»(분자 통일 · 현빈 261222)
  if (R.num.endsWith('~') && cnt.length) R.num = (R.num.startsWith('2|') ? '2|' : '') + cnt.map((c) => Array(c).fill(1).join('*')).join('/') + (/\+1~$/.test(R.num) ? '+1' : '');
  const lk = Object.keys(LABEL_KO).find((k) => v.includes(LABEL_KO[k])); if (lk) R.label = lk;
  const lt = v.match(/라벨 «([^»]*)»/); if (lt) R.lab = lt[1];
  const e = v.match(/끝=([\w-]+)@main/); R.endPart = e && (ENDP[e[1]] || END_HTML[e[1]]) ? e[1] : ''; R.end = !!R.endPart || /\+1~?( |$)/.test(R.num);
  if (R.label === 'short' && !R.num.startsWith('2|')) R.num = '2|' + R.num; return R; }
export function atomRowFromLine(app, line) { A = A || app; return `<div class="look">${rowRender(lineToRow(line), 'a').lk}</div>`; }
export const lineRoundTrip = (app, line) => { A = A || app; return rowIdOf(lineToRow(line), 'a'); };
export function atomId(app, o) { A = A || app; return rowIdOf(atomR(o), 'a'); }
/* 절 문서 rows → 조립탭과 같은 그림(읽기 전용 · embed.js 가 씀) */
/* 칸 부품 하나를 원자 그대로 그림(분자 그림이 원자를 참조할 때 · 261222 pat-fx-card −) */
/* 효과 카드 짓개(현빈 261222) — 원자 ctrl-fx-card(몸 없음) · 분자 pat-fx-card(= 이 원자 펼친 꼴 + 몸 줄) 가 같이 씀
 * 머리 = 아이콘(ibtn 값 · 없으면 #) + 이름 + −(ibtn 기본) · open 주면 머리 줄 누름 = 접기/펼치기 */
export function FX_CARD(app, { ico = '', label = '', body = '', open = null, p = '' } = {}) { A = A || app; const id = p || uid(), fold = open != null;
  const icon = ico ? PART.ibtn[3](ico) : FX_OPEN().replace(/<svg[\s\S]*?<\/svg>/, '#');
  const head = `<div class="prop-cell-card-header"${fold ? ` role="button" tabindex="0" aria-expanded="${open}" aria-controls="${id}-body" title="${open ? 'Collapse' : 'Expand'}" data-cat-fxfold` : ''}>${icon}<span class="prop-cell-card-title" style="flex:1;">${esc(labText(label || 'Label'))}</span>${PART.ibtn[3]()}</div>`;
  return `<div class="prop-cell-card${open ? ' expanded' : ''}">${head}${body ? `<div class="prop-cell-card-body" id="${id}-body"${open === false ? ' hidden' : ''}>${body}</div>` : ''}</div>`; }
export function slotHTML(app, key, val) { A = A || app; const f = PART[key]; return f ? f[3](val) : ''; }
/* 짧은 라벨인데 칸 라벨이 둘 이상(«A|B» · 칸 수와 같음) = 낱말마다 한 줄로 나눔(라벨 자리 2칸에 두 낱말 안 들어감 · 현빈 261222) · 끝 칸 = 첫 줄 */
const splitShort = (r) => { const L = typeof r.lab === 'string' ? r.lab.split('|') : [], ks = Object.keys(r.fill || {}).filter((k) => k.startsWith('0-')).sort((a, b) => +a.slice(2) - +b.slice(2));
  if (r.one || r.kind === 'sec' || r.label !== 'short' || L.length < 2 || L.length !== ks.length || String(r.num).includes('/')) return [r];
  return L.map((t, j) => ({ ...r, num: '2|4' + (j === 0 && r.end ? '+1' : ''), lab: t, fill: { '0-0': r.fill[ks[j]] }, val: r.val?.[ks[j]] != null ? { '0-0': r.val[ks[j]] } : {}, end: j === 0 && !!r.end, endPart: j === 0 ? r.endPart : '' })); };
/* 절 문서 줄 {mod:'mod-…', label, state} = 모듈 부름(현빈 261223 «절 = 원자·분자·모듈·라벨 임포트») — 그리는 손 = setModRender(카탈로그·8910 embed 가 등록) · 없으면 빈칸(스켈레톤) 줄 */
let MOD_RENDER = null; export const setModRender = (fn) => { MOD_RENDER = fn; };
/* 지문용 걷기 — 조립 칸 번호(asm-pN) · 모듈 id 난수 꼬리(mcr- mcp- mip- mss- mts-키- mfx-키- + 5자) = 그릴 때마다 바뀜 → 같은 그림 같은 지문(261223) */
export const printNorm = (h) => String(h).replace(/asm-p\d+/g, 'asm-p#').replace(/\b(m(?:cr|cp|ip|ss))-[a-z0-9]{5}(?=-|\b)/g, '$1-#').replace(/\b(m(?:ts|fx)-[a-z]+)-[a-z0-9]{5}(?=-|\b)/g, '$1-#');   /* 난수 = 앞머리 바로 뒤(mcr·mcp·mip·mss) 또는 앞머리-키 뒤(mts·mfx) · 뒤에 앱이 붙인 -style 등은 남김 */
const modRef = (x, i) => { let h = null; try { h = MOD_RENDER?.(x); } catch (e) { h = null; }
  return `<div class="cat-mod cat-mod-ref" data-mod="${esc(x.mod)}"${x.rid ? ` data-rid="${esc(x.rid)}"` : ''}${onlyAttr(x)}>${h ?? `<div class="lrow"><div class="look">${rowRender({ ...newRow(), mode: 'num', num: '6', label: x.label || 'none', lab: x.lab || '', fill: {} }, 's' + i).lk}</div></div>`}</div>`; };
export const ONLY_RE = /^(\d{2}m?|ngc?|x:[A-Za-z]\w*)$/;
/* 82 = ng · 83 = ngc(같은 블럭 두 이름 — 디자인 탭은 숫자 · 문서는 ng/ngc) · 짝은 여기 한 곳(지디 261231 R2) */
const KIN = { 82: 'ng', ng: '82', 83: 'ngc', ngc: '83' };
const hasBlk = (list, block) => list.includes(String(block)) || (KIN[block] != null && list.includes(KIN[block]));
export const onlyFor = (x, block) => block == null || !Array.isArray(x.only) || hasBlk(x.only, block);
/* 머리 endNot = { '끝 칸 id': ['블럭'] } (지디 261227 · 눈 43·67) — 그 블럭에서만 그 머리 끝 칸 뺌 · 줄 endNot(배열 · 끝 칸 하나 줄)과 같은 뜻 */
const headNot = (x, e, block) => block != null && x.endNot && !Array.isArray(x.endNot) && hasBlk(x.endNot[e] || [], block);
export const endsFor = (x, block) => (x.ends || []).filter((e) => onlyFor({ only: x.endOnly?.[e] }, block) && !headNot(x, e, block));
const onlyAttr = (x) => (Array.isArray(x.only) ? ` data-only="${esc(x.only.join(' '))}"` : '');
/* endNot(지디 261227 · 📌): 끝 칸 하나 줄(end:'…')에 endNot:['39',…] = 그 블럭에서만 그 끝 칸 안 그림 · 뺄 블럭만 적음 */
/* not(지디 261227 · 줄): not:['31',…] = 그 블럭에서만 그 줄 안 그림 · 뺄 블럭만 적음 · only 와 한 줄에 같이 0 · 근거 = CTGTB4 에 그 블럭 그 줄 없음 */
export const notFor = (x, block) => block != null && Array.isArray(x.not) && hasBlk(x.not, block);
export const endNotFor = (x, block) => block != null && typeof x.end === 'string' && Array.isArray(x.endNot) && hasBlk(x.endNot, block);
/* 줄 labs {블럭: 이름표} = 그 블럭에서만 다른 이름(앱이 블럭마다 다른 이름을 씀 · 시안 dev26) · '' = 이름표 없음 */
const labFor = (x, block) => { const t = block == null || !x.labs ? undefined : x.labs[block] ?? x.labs[KIN[block]]; return t == null ? x : { ...x, lab: t, full: true, label: t === '' ? 'none' : x.label === 'none' || !x.label ? 'top' : x.label }; };
/* 줄 by {블럭: {val·lab·mol·end·…}} = 그 블럭에서만 그 줄을 덮어씀(앱이 블럭마다 다른 값·아이콘·끝 칸을 씀 · 시안 dev27) · val = 칸마다 합침 · mod:null + mol = 모듈 줄을 분자 줄로 · end 를 적으면 endNot 보다 이김 */
const byFor = (x, block) => { const o = block == null || !x.by ? null : x.by[block] ?? x.by[KIN[block]]; if (!o) return x; const { by, ...b } = x, r = { ...b, ...o };
  if (o.val && !o.mol) r.val = { ...(x.val || {}), ...o.val }; if (typeof o.end === 'string' && Array.isArray(r.endNot)) delete r.endNot; if ('end2' in o) delete r.end2Only; if (o.ends) { delete r.endNot; delete r.endOnly; } return r; };
/* 문서엔 줄이 있는데 이 블럭에선 다 빠진 절 = 머리도 안 그림(표 칸 = 30 문서의 Cell 절만) · 본디 줄 0 인 절 머리 · 절 하나짜리 공용 절 문서(21 Effects 처럼 앱도 머리만 있음)는 그대로 */
const emptied = (rows, block) => { const out = new Set(); let h = null, had = 0, left = 0; const end = () => { if (h && had && !left) out.add(h); };
  for (const x of rows) { if (x.kind === 'sec') { end(); h = x; had = left = 0; } else { had++; if (onlyFor(x, block) && !notFor(x, block)) left++; } } end(); return out; };
export function sectionLook(app, rows, block) { A = A || app; const gone = block == null || rows.filter((x) => x.kind === 'sec').length < 2 ? new Set() : emptied(rows, block); return rows.filter((x) => !gone.has(x) && onlyFor(x, block) && !notFor(x, block)).map((x) => byFor(labFor(x, block), block)).map((x) => (x.endOnly || (x.endNot && !Array.isArray(x.endNot)) ? { ...x, ends: endsFor(x, block) } : x)).map((x) => (endNotFor(x, block) ? { ...x, end: '', end2: '' } : x)).map((x) => (x.end2 && Array.isArray(x.end2Only) && !(block != null && hasBlk(x.end2Only, block)) ? { ...x, end2: '' } : x)).map((x, i) => x.mod ? modRef(x, i) : splitShort(normRow(x)).map((r, j) => `<div class="lrow${x.kind === 'sec' ? ' issec' : ''}"${x.rid ? ` data-rid="${esc(x.rid)}${j ? '-' + j : ''}"` : ''}${onlyAttr(x)}><div class="look">${rowRender(r, 's' + i + (j ? '-' + j : '')).lk}</div></div>`).join('')).join(''); }
export function drawAsm(app, root, fail) {
  A = app; ROOT = root;
  const miss = ['colorFieldHTML', 'layoutSlotNumberHTML', 'sliderRowHTML', 'checkHTML', 'imgPickRowHTML', 'foldToggleHTML', 'overlayToggleBtnHTML', 'checkerToneEndSlotHTML', 'layoutSizeRowHTML', 'rotRowHTML', 'floatAlignRowHTML', 'layoutAlignHTML', 'alignBtn', 'edgeSelectHTML', 'scopeChipsHTML', 'animGifBtnHTML', 'disclosureChevronHtml', 'MINUS_ICON_SVG'].filter((f) => A[f] == null);   // 없음 = 정의 안 됨(함수·상수 둘 다) — 옛 «typeof !== function» 은 상수 MINUS_ICON_SVG 를 «없음»으로 잘못 띄웠다(261221 부터 · 261222 고침)
  if (miss.length) fail('조립: 앱 함수 없음 ' + miss.join(' · '));
  root.innerHTML = `<div class="cat-asm">${HTML}</div>`;
  bind(); selectRow(Math.min(cur, ROWS.length - 1));
}
console.assert(PRESETS.every(([, g, , ic]) => PS_GROUPS.some((x) => x[0] === g) && ic.length >= 2 && ic.length <= 8) && new Set(PRESETS.map((p) => p[0])).size === PRESETS.length);   // 프리셋 = 2~8 칸(edge 고르개 8 단추 = 앱 실물 · 지디 261227) · id 겹침 0
