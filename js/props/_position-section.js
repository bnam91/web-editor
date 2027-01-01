/* _position-section.js — 표준 Position 절 부품(시트 0.9.14 73행 · 현빈 확정 261124 10:47·10:49·11:03·11:11 · 정본 시안 8910 #mkp-posstd gdragon 0f8d0ca · 계획 handoff/PLAN-position-std-261124)
 *
 * 꼴: 절 머리 엔드슬롯 = [슬라이드 모드][IAL ⊡](positionHeadToolsHTML) · 몸 = Alignment 6 → X/Y → Rotation(positionSectionHTML)
 *   · 떠 있음 = 지금 공용(floatPositionRowHTML = 정렬 6 + X/Y) 그대로
 *   · 흐름 안 = 정렬 6·X/Y 를 «disabled + 툴팁»으로 보인다(6-2 · 숨김 아님) — 같은 id(시험·배선이 그 id 로 찾는다) · 값 = 0 자리표시
 *   · 회전 = 지금 공용 rotRowHTML 그대로 · 슬라이드 모드(패널 설정 하나 · 6-4)면 그 위에 슬라이더 줄(같은 숫자 칸을 움직인다 = 회전·이력 길 무변)
 *   · 회전 없는 블럭 = rot 를 안 넘김 → 회전 줄 0 · 머리 슬라이드 토글 disabled + 툴팁
 * ⛔새 배선을 짓지 않는다 — 떠 있기·X/Y·정렬·회전은 지금 wireFloatToggle·wireFloatPosition·wireFloatAlign·wireRotRow 그대로. 이 파일은 슬라이드 토글·슬라이더만 잇는다.
 * ⛔저장 키·옛 id 무변(어댑터 = 블럭 패널이 지금 쓰는 id 를 그대로 넘긴다).
 */
import { overlayToggleBtnHTML, rotRowHTML, POS_FLOW_WHY, floatAlignRowHTML, flowAlignDisabledHTML, flowAlignLiveHTML, flowCrossAxis, alignTargetRowHTML } from './_helpers.js';
import { floatPositionRowHTML } from '../overlay-float.js';
export { POS_FLOW_WHY };



/** 머리 엔드슬롯 [슬라이드 모드][IAL ⊡] — ial 없으면(늘 떠 있는 블럭 등) 슬라이드만 · rotCan false = 토글 disabled + 툴팁 */
export function positionHeadToolsHTML({ ialId = '', ialOn = false } = {}) {   // C7 v1.6(13259) — 슬라이드 단추 0 · 머리 = IAL 만(부르는 30 곳 인자 그대로 받음)
  return ialId ? overlayToggleBtnHTML({ id: ialId, active: ialOn }) : '';
}

/**
 * @param {object} o
 * @param {string} o.prefix  블럭의 옛 접두(예: 'mdl') — X/Y = `${prefix}-x-number`·`-y-number` · 슬라이드 = `${prefix}-rot-slide`
 * @param {HTMLElement} o.posEl  자리 요소(posElOf) — 떠 있으면 floatPositionRowHTML
 * @param {boolean} [o.xy=true]  false = 정렬·X/Y 줄 없음(그 블럭엔 자리 칸이 없다)
 * @param {object} [o.rot]  rotRowHTML 인자(p·numberId·value·flipH·flipV·ids) — 없으면 회전 줄 0
 * @param {boolean} [o.flowAlign=true]  false = 흐름 안 정렬 6(disabled) 안 그림 — 제 흐름 정렬 칸이 따로 있는 블럭(에셋 3칸) · floatPositionRowHTML 로 그대로 넘김
 * @param {boolean} [o.flowAlign6=false]  S0-5 흐름 안 정렬 6 꼴(부모 축 flowCrossAxis 로 산 쪽 셋 · 다른 셋 흐림+까닭 POS_FLOW_V_WHY/H_WHY · 글 블럭은 넘기지 말 것 = 13259 가로 3) — 흐름 블럭만(떠 있음·그리드 안 = 옛 길) · flowAlign false 면 무시 · 안 넘기면 옛 바이트
 * @param {object} [o.rot]  …rot.why = S0-2 회전 줄 통째 흐림(까닭 title · rotRowHTML)
 * @param {object} [o.liveXY]  ★예외 = 흐름 안에서도 X/Y «씀» { xId, yId, x, y, xMixed?, yMixed? } — Mixed = 빈 값 + placeholder «Mixed» + data-empty=invalid(_appearance-section _appCell 꼴 · FigCraft number_field_mixed · 멀티셀렉) — 프레임만(현빈 261121 «흐름 프레임 X/Y = translate 덧 이동» · 261124 14:13 (나) 예외 유지 · 6-2 disabled 는 다른 블럭만). 값·배선은 블럭 쪽(떠 있으면 offset · 아니면 translate)
 */
export function positionSectionHTML({ prefix, posEl, xy = true, rot = null, liveXY = null, flowAlign, innerAlign = false, flowAlign6 = false }) {   // innerAlign = 담는 프레임 { id, noSelf } — 정렬 줄 하나 + «나/자식» 토글(0.9.14.1 · noSelf·흐름 밖 = 자기 정렬 없음 → 토글 0 · 자식 줄)
  const six = flowAlign6 && flowAlign !== false && (xy || liveXY) && posEl && posEl.dataset?.overlayBlock !== 'true';   // U10(지디) 그리드 담는 블럭도 옵트인이면 6 + X/Y · liveXY(프레임 · 대성 ①) 도 옵트인이면 6 + liveXY · 안 넘기면 옛 바이트
  /* 담는 블럭(프레임 innerAlign · 그리드) = 줄 끝 토글 + 사슬 · 그 밖 = 옛 줄(사슬) */
  const box = innerAlign || (posEl?.classList?.contains('grid-block') ? { id: posEl.id } : null), row = (end) => _flowAlign6HTML(flowAlign, flowCrossAxis(posEl), end, rot?.block || posEl);   // 넷째 = 까닭 글 영어 판정 블럭(0.9.17 24행 · 글·스티커 posEl 은 실물 아님 → rot.block 먼저)
  const align = box && (six || innerAlign) ? alignTargetRowHTML({ id: box.id, self: row, noSelf: box.noSelf || !six }) : six ? row(true) : '';
  const place = align + (liveXY ? _liveXYHTML(liveXY) : six ? floatPositionRowHTML({ prefix, posEl, flowAlign: false }) : xy ? floatPositionRowHTML(flowAlign === undefined ? { prefix, posEl } : { prefix, posEl, flowAlign }) : '');   // 떠 있음 = S1-4 · 흐름 = disabled(6-2) — 둘 다 공용 한 곳(overlay-float)
  if (!rot) return place;

  return `${place}
      <span class="prop-field-label">Rotation</span>${rotRowHTML({ block: posEl, ...rot })}`;   // 0.9.17 24행 — 회전 글 영어 = 그 블럭 제 묶음(stdEnFor) · rot.block 넘기면 그것
}

/** S0-5 — floatPositionRowHTML 흐름 갈래와 같은 flowAlign 뜻({ why } 막힘 · { key, id } 산 눌림 · 그 밖 = 기본 산) 그대로 · 6 꼴만 덧 */
function _flowAlign6HTML(fa, axis, chain = true, block = null) {
  if (fa && typeof fa === 'object') return fa.why ? flowAlignDisabledHTML(fa.why, { six: true, axis, chain, block }) : flowAlignLiveHTML(fa.key, fa.id, { six: true, axis, chain, block });
  return flowAlignDisabledHTML('', { six: true, axis, chain, block });
}

/** 흐름 안에서도 쓰는 X/Y 두 칸(텍스트 Position 절과 같은 prop-lhls-row 꼴 · .prop-number = 포커스 때 전체선택) — 옛 프레임 마크업 그대로 옮김 */
function _liveXYHTML({ xId, yId, x, y, xMixed = false, yMixed = false, xAttrs = '', yAttrs = '', title = '' }) {   // xAttrs/yAttrs·title = 13320 블럭 옵션(코인 범위·data-block-id·힌트) · 안 넘기면 옛 바이트
  const col = (l, id, v, mixed, attrs) => `
        <div class="prop-lhls-col">
          <div class="prop-icon-input"${title ? ` title="${title}"` : ''}>
            <span class="prop-xy-label">${l}</span>
            <input type="number" class="prop-number" id="${id}"${attrs} value="${mixed ? '' : v}"${mixed ? ' placeholder="Mixed" data-empty="invalid"' : ''} aria-label="${l} position">
          </div>
        </div>`;
  return `
      <div class="prop-lhls-row">${col('X', xId, x, xMixed, xAttrs)}${col('Y', yId, y, yMixed, yAttrs)}
      </div>`;
}

/** C7 v1.6(13259) — 슬라이드 단추·슬라이더 줄 걷음 → 이을 것 0 · 부르는 12 곳 손 0 위해 이름만 남김 */
export function wirePositionSection() {}
