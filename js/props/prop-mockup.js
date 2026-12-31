// prop-mockup.js — 디바이스 목업 블록 프로퍼티 패널

import { propPanel } from '../globals.js';
import { blockHeaderHTML, rotRowHTML, wireRotRow } from './_helpers.js';
import { positionSectionHTML, positionHeadToolsHTML, wirePositionSection } from './_position-section.js';   // 표준 Position P3
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { layoutSizeRowHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2 · C3)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // A4 Opacity
import { checkerBg } from '../checker-tokens.js';
import { captureSectionImage } from '../io/capture-safety.js';
import { effectRowHTML } from './_effects-section.js';   // 표준 Effects 줄(0.9.14 224)
import { fxAddOffHTML } from '../effects-registry.js';   // RPQA-G3 245 — Effects 머리 = 막힌 «효과 추가»(까닭 title · zoom·cert 꼴)

export function showMockupProperties(block) {
  const deviceKey = block.dataset.device || 'iphone';
  const shadow    = block.dataset.shadow || 'none';
  const imgSrc    = block.dataset.imgSrc || '';
  const sourceSec = block.dataset.sourceSec || '';

  const devices = window.MOCKUP_DEVICES || {};
  const std = compTabInScope(block);   // ★③ F3-c — COMP_TAB_FAMILY.f3 켜면 범위 안 = 표준 접기(에셋 꼴) · 끔 = 옛 바이트

  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.5">
            <rect x="5" y="2" width="14" height="20" rx="2"/>
            <rect x="8" y="6" width="8" height="10" rx="0.5" fill="#888" stroke="none"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Mockup',
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      // 디바이스 선택
      sec('kind', `
      <!-- std128 W1 Mockup kind(MATRIX ③ Mockup 35-40) — 라벨 자리 = 이름(«기기») · 값 = 글자 · 단추 = prop-action-btn(인라인 색·크기 걷음) · id 무변 -->
      <div class="prop-row">${/* A3(지디 261128 · g3#21) — 고르는 줄 = select 한 줄(Type 띠 맨 위) · 옛 «iPhone [변경]»(변경 = 새 목업 넣기 창이었다 → 이 블럭 기기를 바꾸는 길이 없었다) 걷음 · 키 dataset.device 그대로 */ ''}
        <select class="prop-select" id="mkp-device-select" aria-label="${window.dstdApply?.FAMILY?.asset ? 'Device' : '기기'}" title="${window.dstdApply?.FAMILY?.asset ? 'Device' : '기기'}" style="flex:1;min-width:0;">
          ${Object.entries(devices).map(([k, dv]) => `<option value="${k}"${k === deviceKey ? ' selected' : ''}>${dv.label}</option>`).join('')}
        </select>
      </div>`),
      // 너비
      /* ★표준 Layout(현빈 261124 L-4/7 · C3) — 옛 슬라이더 걷음 · 높이 = 기기 비율이 정함 → 너비 한 칸(사슬 없음) · id·범위 무변 */
      sec('size', layoutSizeRowHTML({ prefix: 'mkp', one: { id: 'mkp-width-number', label: 'Width', min: 100, max: 860, value: parseInt(block.style.width) || parseInt(block.dataset.width) || 360 } })),
      sec('position', positionSectionHTML({ prefix: 'mkp', flowAlign6: compTabInScope(block), posEl: block, rot: { p: 'mkp', numberId: 'mkp-rot-number', value: parseInt(block.dataset.rotation || '0'), flipH: block.dataset.flipH === '1', flipV: block.dataset.flipV === '1' } }),
        { headTools: positionHeadToolsHTML({ prefix: 'mkp', ialId: 'mkp-float-toggle', ialOn: block.dataset.overlayBlock === 'true' }) })   /* 표준 Position P3(0.9.14 73행) — 머리 [슬라이드 모드][IAL](234 · posElOf = 블럭 자신 · 떠 있으면 X/Y 줄 = 공용 floatPositionRowHTML) · 회전 = 옛 줄 + 슬라이드 모드 슬라이더 · id·키 무변 */,
      // 화면 이미지(옛 「Screen Image」)
      sec('content', `
      <!-- std128 W1 Mockup content(MATRIX ③ Mockup 47-67) — 세로 손짠 줄 → 라벨 + 값 한 줄(prop-row) · 입력칸 = prop-input · 단추 = prop-action-btn(인라인 색 걷음) · id 무변 -->
        <div class="prop-row">
          <span class="prop-label">${window.dstdApply?.FAMILY?.asset ? 'Section' : '섹션'}</span>
          <input type="text" class="prop-input" id="mkp-sec-id-input" placeholder="sec_xxx" aria-label="${window.dstdApply?.FAMILY?.asset ? 'Section ID' : '섹션 ID'}" value="${sourceSec}" style="flex:1;min-width:0;">
          <button class="prop-action-btn secondary" id="mkp-capture-btn" style="width:auto;flex:0 0 auto;padding:0 var(--ui-space-2);">${window.dstdApply?.FAMILY?.asset ? 'Import' : '가져오기'}</button>${/* g3#20 — 단추 width:100% 가 칸을 짜부라뜨림 → 글자 폭만 */ ''}
        </div>
        ${sourceSec ? `
          <div class="prop-row">
            <span class="prop-label">${window.dstdApply?.FAMILY?.asset ? 'Connected' : '연결됨'}</span>
            <button class="prop-action-btn secondary" id="mkp-toggle-sec-btn" style="flex:1;">${_isSecHidden(sourceSec) ? 'Show section' : 'Hide section'}</button>
          </div>
        ` : ''}
        <!-- 직접 이미지 업로드 -->
        <button class="prop-btn-full" id="mkp-upload-btn">${imgSrc ? (window.dstdApply?.FAMILY?.asset ? 'Replace image' : '이미지 바꾸기') : (window.dstdApply?.FAMILY?.asset ? 'Upload image' : '이미지 파일 업로드')}</button>   <!-- 옛 «이미지 등록됨 ✓» 날 글자 = 단추 낱말(에셋 «이미지 바꾸기» 꼴) -->`),
      sec('appearance', appearanceSectionHTML({ prefix: 'mkp', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: std }), { fold: std ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'mkp' }) }),   // std128 W1(MATRIX ③ Mockup 70) — 머리 눈 = 표준 보류 표식(다른 A4 블럭과 같게)   // A4 Opacity
      // 그림자
      sec('effects', effectRowHTML({ id: 'mkp-fx-shadow', label: window.dstdApply?.FAMILY?.asset ? 'Shadow' : '그림자', body: `
      <div class="prop-align-group" id="mkp-shadow-group">
        <button class="prop-align-btn${shadow === 'none'  ? ' active' : ''}" data-val="none">None</button>
        <button class="prop-align-btn${shadow === 'soft'  ? ' active' : ''}" data-val="soft">Soft</button>
        <button class="prop-align-btn${shadow === 'strong'? ' active' : ''}" data-val="strong">Strong</button>
      </div>` }), { fold: std ? 'open' : undefined, headTools: fxAddOffHTML('mkp', window.dstdApply?.FAMILY?.asset ? 'Shadow is always on — set the level in the row' : '효과(그림자)는 늘 있다 — 단계는 줄에서') }),
    ],
  });

  // 디바이스 변경
  propPanel.querySelector('#mkp-device-select')?.addEventListener('change', (e) => {   // A3 — 이 블럭 기기 바꿈(렌더러가 dataset.device 하나로 틀·비율을 다시 그린다) · ⌘Z 한 칸
    block.dataset.device = e.target.value;
    window.renderMockupBlock?.(block);
    window.pushHistory?.('목업 기기'); window.scheduleAutoSave?.();
    showMockupProperties(block);
  });

  // 너비
  const applyWidth = v => {
    block.dataset.width = v;
    block.style.width   = v + 'px';
    window.renderMockupBlock?.(block);
  };
  /* ★[2026-09-21] 순서를 뒤집었다 — 전엔 «찍고 나서» 바꿨다(push-before).
     그러면 앞 편집이 push-after 였을 때 이 pushHistory 가 꼭대기와 같은 상태를 찍어 «버려지고»,
     폭 변경이 자기 칸을 못 가져 ⌘Z 한 번에 «앞 편집과 같이» 사라졌다(실측 A).
     ⛔이웃들은 원래 맞았다 — 슬라이더(:117~:119)는 양쪽 끝, 회전(:130~:133)은 push-after.
        숫자칸 «하나»만 뒤집혀 있었다. */
  wireLayoutSection({ commit: () => window.pushHistory?.(), w: { numberId: 'mkp-width-number', min: 100, max: 860, apply: applyWidth } });   // 부품도 push-after(change 뒤 한 번)
  wireAppearanceSection({ op: { numberId: 'mkp-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });

  // 회전 — 공유 헬퍼(applyRotationDeg, dataset.rotation)로 핫존(asset-rotate.js)과 동기
  const mRotS = propPanel.querySelector('#mkp-rot-slider');
  const mRotN = propPanel.querySelector('#mkp-rot-number');
  const _mkpRot = (v, typing) => {
    v = Math.min(180, Math.max(-180, parseInt(v) || 0));
    window.applyRotationDeg?.(block, v);
    if (!typing) mRotN.value = v;
  };
  mRotN.addEventListener('input',  () => _mkpRot(mRotN.value, true));   // QA2 M4 — 치는 중엔 칸을 다시 안 쓴다(«-30» 을 칠 수 있게) · 끝낼 때(change) 범위로 정규화
  mRotN.addEventListener('change', () => { _mkpRot(mRotN.value); window.pushHistory?.(); });
  wireRotRow({ p: 'mkp', numberId: 'mkp-rot-number', host: () => block });   // Q17 · Q20(시안 v10 — 슬라이더 없음)
  wirePositionSection({ prefix: 'mkp', numberId: 'mkp-rot-number', rerender: () => window.showMockupProperties?.(block) });   // 슬라이드 모드 토글·슬라이더만
  /* IAL(0.9.13 234) — 공용 js/overlay-float.js · window 로 부른다(iconify 꼴 · 정적 import 를 늘리면 축소 복사 하네스가 깨진다) */
  window.wireFloatToggle?.({ block, buttonId: 'mkp-float-toggle', rerender: () => { showMockupProperties(block); window.showHandlesFor?.(block); } });
  window.wireFloatPosition?.({ block, xId: 'mkp-x-number', yId: 'mkp-y-number' });

  // 캡처 버튼
  const secIdInput = propPanel.querySelector('#mkp-sec-id-input');
  propPanel.querySelector('#mkp-capture-btn').addEventListener('click', async () => {
    const secId = secIdInput.value.trim();
    if (!secId) { window.showToast?.('섹션 ID를 입력하세요.'); return; }
    const sec = document.getElementById(secId);
    if (!sec || !sec.classList.contains('section-block')) { window.showToast?.('해당 ID의 섹션을 찾을 수 없습니다.'); return; }
    await _captureAndApply(block, sec);
  });

  // 섹션 토글
  const toggleBtn = propPanel.querySelector('#mkp-toggle-sec-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const secId = block.dataset.sourceSec;
      if (!secId) return;
      const sec = document.getElementById(secId);
      if (!sec) return;
      const hidden = sec.style.display === 'none';
      sec.style.display = hidden ? '' : 'none';
      sec.dataset.mockupHidden = hidden ? '' : 'true';
      toggleBtn.textContent = hidden ? 'Hide section' : 'Show section';
      window.pushHistory?.();
    });
  }

  // 이미지 업로드
  propPanel.querySelector('#mkp-upload-btn').addEventListener('click', () => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const file = inp.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async e => {
        const src = await window.grdAssetSrcFor(block, e.target.result); if (!src) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
        window.pushHistory?.();
        _applyScreenImage(block, src);
        block.dataset.imgSrc = src;
        block.dataset.sourceSec = '';
        /* ★[R1-업로드 · 2026-09-22] «끝 표본» — 바로 위 pushHistory 는 push-before 다(찍고 «나서» 바꾼다).
           ⚠️정정(2026-09-22): 이 자리를 한때 「찍고 → 비동기로 반영」(js/image-handling.js 꼴)으로
             분류했는데 «틀렸다» — 그 pushHistory 는 FileReader.onload «안»에 있어서 적용과 같은
             동기 구간이다. 곧 평범한 push-before 고, 고쳐야 하는 까닭도 평범한 그것이다:
           앞 동작이 push-after 였으면 이 push-before 가 꼭대기와 «같은 상태»를 찍어
           js/history.js 의 무변화 차단에 먹힌다 ⇒ 「업로드의 결과」가 스택에 한 번도 안 남는다.
           그러면 업로드 뒤에 편집이 하나만 더 와도 ⌘Z 한 번이 둘을 같이 먹는다.
           ⇒ 반영이 «끝난» 여기서 한 번 더 찍는다. ⛔옮기기가 아니라 더하기다.
           ★같은 «규칙»의 선례: js/image-handling.js · js/props/asset-video-trim.js (③).
             (규칙은 같다 — 「모든 동작이 끝 표본을 남긴다」. 기전이 같다는 뜻은 아니다.) */
        window.pushHistory?.('목업 화면 이미지');
        window.showMockupProperties?.(block);
      };
      reader.readAsDataURL(file);
    };
    inp.click();
  });

  // 그림자
  propPanel.querySelectorAll('#mkp-shadow-group .prop-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.val;
      block.dataset.shadow = val;
      _applyShadow(block, val);
      window.pushHistory?.();
      propPanel.querySelectorAll('#mkp-shadow-group .prop-align-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.val === val);
      });
    });
  });
}

function _isSecHidden(secId) {
  const sec = document.getElementById(secId);
  return sec && sec.style.display === 'none';
}

async function _captureAndApply(block, sec) {
  if (typeof html2canvas === 'undefined') { window.showToast?.('html2canvas 없음'); return; }
  try {
    window.showToast?.('캡처 중...');
    /* «찍기»는 capture-safety.js captureSectionImage 한 자리(G11 ① · 2026-10-05) — 클론·가드 ㉠·중화기 넷·
       html2canvas·가드 ㉡·클론 치우기가 거기 있다. 여기는 «붙이기»만: 문구·순서는 옮기기 전 그대로. */
    const shot = await captureSectionImage(sec);
    if (!shot.ok) {
      if (shot.reason === 'no-h2c') { window.showToast?.('html2canvas 없음'); return; }
      window.showToast?.('캡처 실패: 섹션이 화면에 그려지지 않았습니다 — 이전 이미지를 그대로 둡니다.');
      return;   // ⛔dataset.imgSrc 를 «건드리지 않는다» — 가진 그림이 이긴다
    }
    const dataUrl = shot.dataUrl;

    block.dataset.imgSrc = dataUrl;
    block.dataset.sourceSec = sec.id;
    _applyScreenImage(block, dataUrl);
    // 섹션 숨기기
    sec.style.display = 'none';
    sec.dataset.mockupHidden = 'true';
    window.pushHistory?.();   // 붙이기·숨기기 «뒤» 한 번 = 캡처 한 번이 ⌘Z 한 칸(0.9.14 97행)
    window.showToast?.('캡처 완료! 섹션이 숨겨졌습니다.');
    window.showMockupProperties?.(block);
  } catch(err) {
    window.showToast?.('캡처 실패: ' + err.message);
  }
}

// asset-block과 동일한 체커보드 패턴
const _checkerBg = () => checkerBg('big');   // 값은 CSS --goya-checker-big-* 에서 «읽는다»(js/checker-tokens.js)

// backgroundSize 'cover'(디자인 규약 — asset/section/banner 등 전 블록 공용 기본값)로 화면을 꽉 채운다.
// 예전 '100% auto'는 원본 섹션이 폰 화면(세로로 긴 화면)보다 넓고 낮은 게 보통이라
// 상단 슬라이스만 채워지고 나머지가 체커보드로 비어 보이는 문제(2026-09-15 현빈 신고: "섹션 비율이 짜부라진다")가 있었다.
function _applyScreenImage(block, src) {
  const screen = block.querySelector('.mkp-screen');
  if (!screen) return;
  screen.style.backgroundImage    = `url('${src}')`;
  screen.style.backgroundSize     = 'cover';
  screen.style.backgroundPosition = 'top center';
  screen.style.backgroundRepeat   = 'no-repeat';
  screen.style.background         = `url('${src}') top center / cover no-repeat, ${_checkerBg()}`;
  screen.innerHTML = '';
}

function _applyShadow(block, val) {
  const shadows = {
    none:   'none',
    soft:   '0 20px 60px rgba(0,0,0,0.25)',
    strong: '0 30px 80px rgba(0,0,0,0.55)',
  };
  block.style.filter = val === 'none' ? '' : `drop-shadow(${shadows[val]})`;
  block.dataset.shadow = val;
}

// 외부에서 캡처 호출 가능하도록 노출
window._applyMockupScreenImage = _applyScreenImage;
window._applyMockupShadow = _applyShadow;
window.showMockupProperties = showMockupProperties;
