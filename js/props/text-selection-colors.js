/* text-selection-colors.js — «Selection Colors» 글 색 줄(섹션 패널에서 뺌 · #421 ② 그룹 패널 재사용)
 *   root 안 .text-block 전부(중첩 프레임 안 포함)를 종류(Heading/Body/Caption/Label)별로 모아 줄 하나씩 · 고치면 그 종류 글 전부 색(⌘Z = change 한 칸)
 *   shortcut: 글 색만(도형·칠·다른 블럭 색 0) · 한 종류 안 색이 섞이면 첫 색만 보이고 고치면 다 덮음 — Figma 꼴 전부가 필요하면 넓힌다 */
import { forgetLabelAutoColor } from './label-auto-color.js';
import { wireHexText, parseHex6, formatHex6, colorFieldHTML } from './color-picker.js';
import { rgbToHex } from '../editor.js';
import { selectionColorsSectionHTML } from './_panel-frame.js';

const typeMap = { heading: 'Heading', body: 'Body', caption: 'Caption', label: 'Label' };
const typeOrder = ['heading', 'body', 'caption', 'label'];

/** root 안 글 색 모음 → { rows(selectionColorsSectionHTML 줄), wire(), html(절 몸 · 글 없으면 '') } · prefix = 칸 id 머리(섹션 'sec-txt') */
export function textSelectionColors(root, prefix) {
  const found = {}; // type → { blocks: [], color: hex }
  root.querySelectorAll('.text-block').forEach(tb => {
    const type = tb.dataset.type;
    if (!typeMap[type]) return;
    const contentEl = tb.querySelector('[contenteditable]') || tb.querySelector('div');
    /* ⛔contentEl 이 «없을 수» 있다 — 그러면 getComputedStyle 이 던지고 ★패널이 통째로 안 열린다.
         (2026-09-09 현빈 실측: 「Failed to execute 'getComputedStyle' … parameter 1 is not of type 'Element'」
          → showSectionProperties 가 죽어 섹션 프로퍼티가 «아예» 안 뜬다.)
       속이 빈 텍스트블럭은 «색을 잴 것이 없다» ⇒ 세지 않고 넘긴다. 패널은 살아야 한다. */
    if (!contentEl) return;
    const computed = window.getComputedStyle(contentEl);
    const colorHex = contentEl.style.color
      ? (/^#/.test(contentEl.style.color) ? contentEl.style.color : rgbToHex(contentEl.style.color))
      : rgbToHex(computed.color);
    if (!found[type]) found[type] = { blocks: [], color: colorHex };
    found[type].blocks.push(tb);
  });
  const types = typeOrder.filter(t => found[t]);
  const rows = types.map(t => ({ label: typeMap[t], html: colorFieldHTML({ idPrefix: `${prefix}-${t}`, ids: { color: `${prefix}-${t}` }, hex: found[t].color, alpha: false }) }));
  const wire = () => types.forEach(t => {
    const blocks = found[t].blocks;
    const applyColor = (val) => {
      blocks.forEach(tb => {
        const contentEl = tb.querySelector('[contenteditable]') || tb.querySelector('div');
        // 0918r2 textgrad: 섹션 일괄 글자색 = 단색 — 글자 그라데이션 해제
        window.clearTextGradient?.(contentEl);
        contentEl.style.color = val;
        forgetLabelAutoColor(contentEl);   // 0920r6 labeltext: 사용자가 고른 색 — 라벨 표식 폐기(타입 전환 때 안 걷어내게)
      });
    };
    const p = document.getElementById(`${prefix}-${t}`);
    const h = document.getElementById(`${prefix}-${t}-hex`);
    if (!p || !h) return;   // 절이 접힘·안 그려짐
    const sw = p.closest('.prop-color-swatch');
    p.addEventListener('input', () => { applyColor(p.value); h.value = formatHex6(p.value); sw.style.background = p.value; });
    /* ★여긴 blur 핸들러가 «아예 없던» 자리다 — 무효값을 넣으면 영원히 칸에 남아
       「초록 화면 · 안 바뀐 값」이 됐다(2026-09-20 신고의 그 Heading 칸).
       값 포맷도 `#00FF00`(7자) → `00FF00`(다수결)으로 맞춘다. 배선은 공용 한 자리. */
    wireHexText(h, {
      parse: parseHex6,
      format: formatHex6,
      getCurrent: () => p.value || '#000000',
      onApply: (v) => { applyColor(v); p.value = v; sw.style.background = v; },
      onCommit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
    });
    // 커밋(change) 시 undo·autosave 반영 (input엔 미적용 — 드래그당 1히스토리)
    p.addEventListener('change', () => { window.pushHistory?.(); window.scheduleAutoSave?.(); });
  });
  return { rows, wire, html: rows.length ? selectionColorsSectionHTML(rows, { std: true }) : '' };
}
/* #421 ② — 그룹 패널(prop-frame.js)은 import 줄 없이 부른다(손 = sec 한 줄 · 배선 한 줄 · 탑 허락) */
if (typeof window !== 'undefined') window.textSelectionColors = textSelectionColors;
