/* frame-bg-crop.mjs — 0.9.13 288 FIGMA-FRAME-BG-IMAGE-POS-01 · 프레임 배경 그림을 «배경이미지 편집»으로 옮긴 위치·크기(내보내기 bgPos/bgSize) → Figma CROP 변환
 * 식 = 표 칸 그림(6b76bf785)·비교 그림 칸(cf6259959) 과 같은 꼴: 확대 s · 자리 p(0~1) → { CROP · scale 1/s · translate (1−1/s)·p }
 *   ① s = 그린 그림 폭 W ÷ 프레임 폭 fw — 기준(s=1) = cover(FILL 이 프레임을 꽉 채운 그림).
 *     shortcut: 그림 실비율·cover 원래 크기를 모름(플러그인 scale 도 한 값) → 그림 비율 = 프레임 비율로 보고 세로도 같은 s · 비율이 다르면 세로 자리가 조금 다름 — 맞추려면 내보내기에 naturalW/H 를 싣는다.
 *   ② p = CSS 배경 위치의 «넘친 몫 비율»: px 위치 X(그림 왼끝이 프레임 왼끝에서 X · 넘치면 음수) → p = −X / (W − fw) · % 위치 q% 는 CSS 정의(q% 점끼리 맞춤)가 곧 p = q/100.
 *     검산: 창 폭 = fw/W = 1/s · 창 왼끝 = −X/W = p·(W−fw)/W = p·(1−1/s) ✓(가로는 정확).
 *   ③ s < 1(그림이 프레임보다 작음)은 Figma FILL 이 못 그린다 → 1 로 묶음 · contain(FIT)·auto(원래 크기 모름)·편집 안 함 = 변환 0(명령 무변 = 옛 바이트).
 */
const _pair = (v) => String(v ?? '').trim().split(/\s+/);
const _num = (t, unit) => (new RegExp(`^(-?\\d+(?:\\.\\d+)?)${unit}$`).exec(t || '') || [])[1];
const _clamp01 = (x) => Math.max(0, Math.min(1, x));

/** @returns {{scaleMode:'CROP',scale:number,translateX:number,translateY:number}|null} null = 변환 없음 */
export function frameBgCrop(bgSize, bgPos, fw, fh) {
  if (!(fw > 0)) return null;
  const sz = String(bgSize ?? 'cover').trim();
  if (sz === 'contain' || sz === 'auto') return null;
  let W = fw, H = fh;   // cover = 프레임 크기(shortcut ①)
  const [sw, sh] = _pair(sz);
  if (_num(sw, 'px') != null) { W = +_num(sw, 'px'); H = _num(sh, 'px') != null ? +_num(sh, 'px') : W * (fh / fw); }
  else if (sz !== 'cover') return null;   // % 크기 등 모르는 꼴 = 손대지 않음
  const s = Math.max(1, W / fw);
  const p = (t, box, img) => {
    if (t === 'left' || t === 'top') return 0;
    if (t === 'right' || t === 'bottom') return 1;
    if (t === undefined || t === 'center') return 0.5;
    const pc = _num(t, '%'); if (pc != null) return _clamp01(+pc / 100);
    const px = _num(t, 'px'); if (px != null) return img - box > 0 ? _clamp01(-(+px) / (img - box)) : 0.5;
    return 0.5;
  };
  const [tx, ty] = _pair(bgPos === undefined || bgPos === null || bgPos === '' ? 'center' : bgPos);
  if (s === 1) return null;   // cover 와 같은 크기 = 넘친 몫 0 이라 자리도 의미 없음(shortcut ①)
  const px = p(tx, fw, W), py = p(ty ?? 'center', fh, H);
  return { scaleMode: 'CROP', scale: 1 / s, translateX: (1 - 1 / s) * px, translateY: (1 - 1 / s) * py };
}

/** 렌더러 frame 갈래 — set_image_fill(FILL) 뒤 한 번. 변환 없으면 명령 0. */
export function applyFrameBgCrop(nodeId, block, fw, fh, run) {
  if (!nodeId || !block || block.bgSize === 'contain') return;
  const c = frameBgCrop(block.bgSize, block.bgPos, fw, fh);
  if (c) run('apply_image_transform', { nodeId, ...c });
}
