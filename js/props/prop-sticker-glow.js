/* prop-sticker-glow.js — 글로우 이펙트 스티커(shape:'glow')의 우측 패널 절.
 *   prop-sticker.js 가 shape==='glow' 일 때 이 절만 보이고 원·사각 기본 절·Shape 고르기는 숨긴다.
 *   조절 축(2026-10-06 지디 발주 FOUR 설계): 종류(프리셋) · 후광색 · 심 색 · 세기(진하기) · 퍼짐(반경) · 갈래 수 · 색수차 · 불투명도(fxOpacity) · [다시 뿌리기](seed).
 *   ⛔seed 는 여기서만 새로 뽑는다(js/fx/seeded-random.js FxSeed.newSeed) — 그림(glow-render.js)은 seed 를 «읽기만» 한다.
 *   ★「다시 뿌리기」의 0.2초 페이드는 «상태 전이 표시»다(지디 ②-1: 효과 애니메이션은 넣지 않는다 — 화면 == 내보낸 것).
 */
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { checkHTML, wireNumberScrub } from './_helpers.js';
import { layoutSlotNumberHTML } from './_layout-section.js';
import { effectRowHTML } from './_effects-section.js';   // 13320 C8 표준 Effects 줄

const KIND_LABEL = { star: '별 반짝이', flare: '렌즈 플레어', dot: '빛점' };

/* 후광 색 바닥값 — 정본(GlowFx.PRESETS, js/fx/glow-render.js)에서 «그 종류» 것을 읽는다(1013t2C5 · 글자 한 벌). 부품이 안 실렸을 때만 글자. */
const glowFloor = (kind) => window.GlowFx?.PRESETS?.[kind]?.glowColor || '#e0e0e0';

export function glowSectionHTML(block) {
  const d = block.dataset;
  const kind = d.fxKind || 'star';
  const I = parseInt(d.intensity, 10);
  const OP = parseInt(d.fxOpacity, 10);
  const SP = parseInt(d.spread, 10);
  const rays = parseInt(d.rays, 10);
  const raysOn = kind !== 'dot';
  const kinds = (window.GlowFx && window.GlowFx.KINDS) || ['star', 'flare', 'dot'];
  const L = (ko, en) => (window.dstdApply?.FAMILY?.sticker ? en : ko);   /* ko22 ㉰(지디·대성 261230 · 표 d373d886) — 깃발 켬만 영어 이름표 · 끔 = 옛 한글 바이트 · label 은 aria-label 로도 감 */
  /* 13320 C8 D(현빈 · 지디) — 표준 Effects 줄 = 공용 effectRowHTML 껍데기(이름 «글로우» · 몸 = 옛 칸 마크업·id 바이트 그대로 · 저장 키·배선 무변) */
  return effectRowHTML({ id: 'stk-fx-glow', label: '글로우', body: `
    <div id="stk-glow-section">
      <div class="prop-row">
        <div class="prop-align-group" id="stk-glow-kind">
          ${kinds.map(k => `<button class="prop-align-btn${k === kind ? ' active' : ''}" data-fx-kind="${k}" title="${KIND_LABEL[k] || k}">${KIND_LABEL[k] || k}</button>`).join('')}
        </div>
      </div>
      <div class="prop-row"><span class="prop-label">${L('후광', 'Halo')}</span>
        ${colorFieldHTML({ idPrefix: 'stk-glow-color', hex: d.glowColor || glowFloor(kind), alpha: parseAlphaFromColor(d.glowColor || glowFloor(kind)) })}
      </div>
      <div class="prop-row"><span class="prop-label">${L('심', 'Core')}</span>
        ${colorFieldHTML({ idPrefix: 'stk-glow-core', hex: d.coreColor || '#ffffff', alpha: parseAlphaFromColor(d.coreColor || '#ffffff') })}
      </div>
      ${layoutSlotNumberHTML({ id: 'stk-glow-int-num', label: L('세기', 'Strength'), min: 0, max: 100, value: Number.isFinite(I) ? I : 70 }).replace(`aria-label="${L('세기', 'Strength')}"></div>`, `aria-label="${L('세기', 'Strength')} %"><span class="prop-unit">%</span></div>`)}
      ${layoutSlotNumberHTML({ id: 'stk-glow-spread-num', label: L('퍼짐', 'Spread'), min: 0, max: 20, value: Number.isFinite(SP) ? SP : 6 })}
      ${layoutSlotNumberHTML({ id: 'stk-glow-op-num', label: L('불투명도', 'Opacity'), min: 0, max: 100, value: Number.isFinite(OP) ? OP : 100 }).replace(`aria-label="${L('불투명도', 'Opacity')}"></div>`, `aria-label="${L('불투명도', 'Opacity')} %"><span class="prop-unit">%</span></div>`)}
      ${layoutSlotNumberHTML({ id: 'stk-glow-rays-num', label: L('갈래', 'Rays'), min: kind === 'star' ? 2 : 0, max: kind === 'star' ? 8 : 12, value: Number.isFinite(rays) ? rays : 4 }).replace('class="prop-row ui-lay-slot-num"', `class="prop-row ui-lay-slot-num" id="stk-glow-rays-row" style="display:${raysOn ? 'flex' : 'none'};"`)}${/* rpqa g2#14 — 늘 보이는 슬라이더 넷 걷음(std128 W5 꼴 · 숫자 칸 id·범위·키 무변) · 세기·불투명도 = % 단위 칸 */ ''}
      <div class="prop-row">${checkHTML({ id: 'stk-glow-chroma', label: '색수차', checked: d.chroma === '1' })}   <!-- 현빈 261123 «온/오프 = 체크» -->
      </div>
      <div class="prop-row">
        <button class="prop-action-btn" id="stk-glow-reroll" style="width:100%;" title="모양만 새로 뿌린다(색·세기는 그대로)">다시 뿌리기</button>
      </div>
    </div>` });
}

/** @param {HTMLElement} panel  propPanel · @param {Function} rerender  renderStickerBlock + rememberStickerStyle */
export function wireGlowSection(panel, block, rerender) {
  const commit = (label) => { window.pushHistory?.(label); window.scheduleAutoSave?.(); };
  const $ = (id) => panel.querySelector('#' + id);

  panel.querySelectorAll('#stk-glow-kind [data-fx-kind]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.fxKind;
      const pre = window.GlowFx?.PRESETS?.[k];
      if (!pre || block.dataset.fxKind === k) return;
      /* 종류를 바꾸면 그 프리셋(색·세기·갈래·크기)을 «통째로» 깐다 — 현빈이 시안을 보고 고르게(지디 ②-2). seed 는 그대로. */
      Object.assign(block.dataset, { fxKind: k, glowColor: pre.glowColor, coreColor: pre.coreColor, intensity: pre.intensity, spread: pre.spread,
        rays: pre.rays, chroma: pre.chroma, fxOpacity: pre.fxOpacity, sizeW: pre.sizeW, sizeH: pre.sizeH });
      rerender(); commit('글로우 종류');
      window.showStickerProperties?.(block);   // 칸 값·갈래 범위를 새 종류로 다시 그린다
    });
  });

  wireColorField('stk-glow-color', {
    initialAlpha: parseAlphaFromColor(block.dataset.glowColor || glowFloor(block.dataset.fxKind || 'star')),
    onApply: (c) => { block.dataset.glowColor = c; rerender(); },
    onCommit: () => commit('글로우 후광색'),
  });
  wireColorField('stk-glow-core', {
    initialAlpha: parseAlphaFromColor(block.dataset.coreColor || '#ffffff'),
    onApply: (c) => { block.dataset.coreColor = c; rerender(); },
    onCommit: () => commit('글로우 심 색'),
  });

  const pair = (nid, key, label) => {
    const n = $(nid);
    if (!n) return;
    const apply = (v) => {
      v = Math.min(+n.max, Math.max(+n.min, Math.round(+v || 0)));
      block.dataset[key] = String(v); n.value = v; rerender();
    };
    n.addEventListener('input', () => apply(n.value));
    n.addEventListener('change', () => commit(label));
    wireNumberScrub($(nid + '-scrub'), n, { min: +n.min, max: +n.max });   // 라벨 끌기(표준 슬롯 숫자 · 옛 슬라이더 자리)
  };
  pair('stk-glow-int-num', 'intensity', '글로우 세기');
  pair('stk-glow-rays-num', 'rays', '글로우 갈래');
  pair('stk-glow-op-num', 'fxOpacity', '글로우 불투명도');
  pair('stk-glow-spread-num', 'spread', '글로우 퍼짐');

  $('stk-glow-chroma')?.addEventListener('change', (e) => {
    block.dataset.chroma = e.target.checked ? '1' : '0'; rerender(); commit('글로우 색수차');
  });

  $('stk-glow-reroll')?.addEventListener('click', () => {
    if (!window.FxSeed) return;
    block.dataset.seed = String(window.FxSeed.newSeed());
    rerender(); commit('글로우 다시 뿌리기');
    /* 0.2초 페이드 = «새로 뿌렸다»는 상태 표시(효과 아님). 인라인 style 이 아니라 Web Animations — 저장본에 안 남는다. */
    try { block.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); } catch (_) { /* 조용한 까닭: 표시용 — 못 해도 다시 뿌리기 자체는 끝났다 */ }
  });
}
