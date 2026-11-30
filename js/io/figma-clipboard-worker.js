/* figma-clipboard-worker.js — Figma 클립보드 해독을 메인 스레드 밖에서(141 셋째 리뷰). 부르는 곳 = figma-clipboard.js decodeFigmaInWorker.
 * 받음 {html} → 보냄 {ok:true, out:{frames, missingImages, skipped, framesDropped}} | {ok:false} · 시간 제한·끊기는 부르는 쪽. */
import { decodeFigmaClipboard, figmaClipToFrames } from './figma-clipboard.js';

self.onmessage = (e) => {
  let out = null;
  try { const r = decodeFigmaClipboard(e.data?.html); out = r && figmaClipToFrames(r.message); } catch { out = null; }
  self.postMessage(out && out.frames.length ? { ok: true, out } : { ok: false });
};
